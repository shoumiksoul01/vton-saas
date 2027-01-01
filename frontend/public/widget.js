(function () {
  const scriptTag = document.currentScript;
  const API_KEY = scriptTag.getAttribute('data-api-key');
  const API_URL = scriptTag.getAttribute('data-api-url') || 'https://tryon-saas-backend.onrender.com';

  if (!API_KEY) {
    console.error('TryOn.ai widget: missing data-api-key attribute on script tag.');
    return;
  }

  // light is the default; shops opt in with data-theme="dark"
  const THEME = scriptTag.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';

  const style = document.createElement('style');
  style.textContent = `
    .tryon-modal-overlay {
      --t-bg: #fff; --t-text: #161316; --t-muted: #666; --t-line: #ddd; --t-soft: #f6f5f4;
      --t-btn: #161316; --t-btn-text: #fff; --t-accent: #ff6d29;
      position: fixed; inset: 0; background: rgba(0,0,0,0.6);
      backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
      z-index: 999999; display: flex; align-items: center; justify-content: center;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .tryon-modal-overlay.tryon-dark {
      --t-bg: rgba(22,19,22,0.92); --t-text: #fff; --t-muted: #bababa; --t-line: rgba(255,255,255,0.16);
      --t-soft: #453027; --t-btn: #ff6d29; --t-btn-text: #161316;
    }
    .tryon-modal {
      background: var(--t-bg); color: var(--t-text); border: 1px solid var(--t-line); border-radius: 24px;
      width: 90%; max-width: 420px; max-height: 90vh; overflow-y: auto; padding: 24px;
      position: relative; box-sizing: border-box; box-shadow: 0 24px 60px rgba(0,0,0,0.35);
    }
    .tryon-modal h3 { margin: 0 0 16px; font-size: 18px; color: var(--t-text); }
    .tryon-close {
      position: absolute; top: 16px; right: 16px; background: none; border: none;
      font-size: 22px; cursor: pointer; color: var(--t-muted);
    }
    .tryon-upload-box {
      border: 2px dashed var(--t-line); border-radius: 16px; padding: 24px; text-align: center;
      cursor: pointer; margin-bottom: 16px; color: var(--t-muted); font-size: 14px;
    }
    .tryon-upload-box:hover { border-color: var(--t-accent); }
    .tryon-upload-box img { max-width: 100%; max-height: 200px; border-radius: 10px; }
    .tryon-btn {
      width: 100%; background: var(--t-btn); color: var(--t-btn-text); border: none; padding: 13px;
      border-radius: 999px; font-size: 15px; cursor: pointer; font-weight: 600;
      transition: transform 0.2s, filter 0.2s;
    }
    .tryon-btn:hover:not(:disabled) { transform: translateY(-2px); filter: brightness(1.15); }
    .tryon-btn:active:not(:disabled) { transform: scale(0.97); }
    .tryon-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .tryon-modal button:focus-visible, .tryon-download:focus-visible { outline: 2px solid var(--t-accent); outline-offset: 3px; }
    .tryon-result img { width: 100%; border-radius: 16px; margin-top: 16px; }
    .tryon-palette { margin-top: 16px; padding: 14px; background: var(--t-soft); border-radius: 16px; text-align: center; }
    .tryon-palette-title { font-size: 12px; font-weight: 600; color: var(--t-text); margin-bottom: 4px; }
    .tryon-palette-sub, .tryon-swatch-name { font-size: 11px; color: var(--t-muted); }
    .tryon-palette-sub { margin-bottom: 12px; }
    .tryon-error { color: #f05252; font-size: 13px; margin-top: 8px; }
    .tryon-download {
      display: block; text-align: center; margin-top: 12px; background: transparent;
      border: 1px solid var(--t-line); padding: 11px; border-radius: 999px; color: var(--t-text);
      text-decoration: none; font-size: 14px;
    }
    @media (prefers-reduced-motion: reduce) { .tryon-btn { transition: none; transform: none !important; } }
  `;
  document.head.appendChild(style);

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function imageUrlToBase64(url) {
    return fetch(url)
      .then((res) => res.blob())
      .then(
        (blob) =>
          new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.split(',')[1]);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          })
      );
  }

  // the popup grows out of the button the shopper pressed
  function growFrom(overlay, trigger) {
    const modal = overlay.querySelector('.tryon-modal');
    if (!modal.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const from = trigger.getBoundingClientRect();
    const to = modal.getBoundingClientRect();
    modal.style.transformOrigin = `${from.left + from.width / 2 - to.left}px ${from.top + from.height / 2 - to.top}px`;

    const timing = { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' };
    overlay.animate([{ opacity: 0 }, { opacity: 1 }], timing);
    modal.animate([{ transform: 'scale(0.2)' }, { transform: 'scale(1)' }], timing);
  }

  function openModal(garmentImage, garmentDesc, trigger) {
    const overlay = document.createElement('div');
    overlay.className = `tryon-modal-overlay tryon-${THEME}`;

    overlay.innerHTML = `
      <div class="tryon-modal">
        <button class="tryon-close">&times;</button>
        <h3>Try It On</h3>
        <div class="tryon-upload-box" id="tryon-upload-box">
          Click to upload your photo
        </div>
        <input type="file" accept="image/*" id="tryon-file-input" style="display:none" />
        <button class="tryon-btn" id="tryon-submit-btn" disabled>Try it on</button>
        <div id="tryon-error-area"></div>
        <div id="tryon-result-area"></div>
      </div>
    `;

    document.body.appendChild(overlay);
    growFrom(overlay, trigger);

    const closeBtn = overlay.querySelector('.tryon-close');
    const uploadBox = overlay.querySelector('#tryon-upload-box');
    const fileInput = overlay.querySelector('#tryon-file-input');
    const submitBtn = overlay.querySelector('#tryon-submit-btn');
    const errorArea = overlay.querySelector('#tryon-error-area');
    const resultArea = overlay.querySelector('#tryon-result-area');

    let selectedFile = null;

    closeBtn.onclick = () => overlay.remove();
    overlay.onclick = (e) => {
      if (e.target === overlay) overlay.remove();
    };

    uploadBox.onclick = () => fileInput.click();

    fileInput.onchange = () => {
      const file = fileInput.files[0];
      if (!file) return;
      selectedFile = file;
      const previewUrl = URL.createObjectURL(file);
      uploadBox.innerHTML = `<img src="${previewUrl}" />`;
      submitBtn.disabled = false;
      errorArea.innerHTML = '';
      resultArea.innerHTML = '';
    };

    submitBtn.onclick = async () => {
      if (!selectedFile) return;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Generating... this may take up to 2 minutes';
      errorArea.innerHTML = '';
      resultArea.innerHTML = '';

      try {
        const personBase64 = await fileToBase64(selectedFile);
        const garmentBase64 = await imageUrlToBase64(garmentImage);

        const res = await fetch(`${API_URL}/tryon`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': API_KEY,
          },
          body: JSON.stringify({
            person_image: personBase64,
            garment_image: garmentBase64,
            garment_description: garmentDesc || 'a shirt',
          }),
        });

        const data = await res.json();

        if (data.result_image) {
          let swatchesHTML = '';
          if (data.skin_tone && data.skin_tone.suggested_palette) {
            const st = data.skin_tone;
            const swatches = st.suggested_palette.map(c =>
              `<div style="text-align:center">
                <div style="width:36px;height:36px;border-radius:50%;background:${c.hex};margin:0 auto 4px;border:1px solid #ddd"></div>
                <div class="tryon-swatch-name">${c.name}</div>
              </div>`
            ).join('');
            swatchesHTML = `
              <div class="tryon-palette">
                <div class="tryon-palette-title">🎨 Colors that complement your tone</div>
                <div class="tryon-palette-sub">Season: ${st.season} · Undertone: ${st.undertone}</div>
                <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">${swatches}</div>
              </div>
            `;
          }
          resultArea.innerHTML = `
            <div class="tryon-result">
              <img src="data:image/png;base64,${data.result_image}" />
              ${swatchesHTML}
              <a class="tryon-download" download="tryon-result.png" href="data:image/png;base64,${data.result_image}">Download</a>
            </div>
          `;
        } else {
          errorArea.innerHTML = `<div class="tryon-error">${data.detail || 'Something went wrong. Please try again.'}</div>`;
        }
      } catch (err) {
        errorArea.innerHTML = `<div class="tryon-error">Something went wrong. Please try again.</div>`;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Try it on';
      }
    };
  }

  function init() {
    document.querySelectorAll('.tryon-trigger').forEach((el) => {
      el.addEventListener('click', () => {
        const garmentImage = el.getAttribute('data-garment-image');
        const garmentDesc = el.getAttribute('data-garment-desc');
        if (!garmentImage) {
          console.error('TryOn.ai widget: trigger element missing data-garment-image attribute.');
          return;
        }
        openModal(garmentImage, garmentDesc, el);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();