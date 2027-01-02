'use client'

import { useEffect, useRef } from 'react'

const vertex = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'

// a twisting strip of satin that weaves down the page; "wave" grows with scroll speed
const fragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 size;
uniform float scroll, time, wave, fade;

float centreAt(float y) {
  float swing = sin(y * 1.7);
  // lingers at the edges and crosses quickly, to keep clear of the text
  return 0.5 + 0.49 * sign(swing) * pow(abs(swing), 0.35) + (0.012 + wave * 0.05) * sin(y * 13.0 - time * 2.5);
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float y = (1.0 - uv.y) + scroll;
  float widest = min(0.065, 80.0 / size.x);
  float angle = y * 4.0 + time * 0.5 + wave * sin(y * 6.0);
  float turn = cos(angle); // which face shows, and how much of it
  float half_width = widest * (0.18 + 0.82 * abs(turn));
  float across = (uv.x - centreAt(y)) / half_width;
  float edge = 1.5 / (half_width * size.x);
  float inside = 1.0 - smoothstep(1.0 - edge, 1.0, abs(across));

  // soft shadow the cloth throws on the page behind it
  float thrown = (uv.x - 0.025 - centreAt(y - 0.03)) / (half_width * 1.25);
  float shadow = (1.0 - smoothstep(0.4, 1.4, abs(thrown))) * 0.35;

  // surface direction: the twist, a curl across the width, and running creases
  float crease = sin(y * 23.0 + across * 2.5 - time * 1.3) * 0.22 + sin(y * 9.0 - across * 4.0 + time) * 0.18;
  float lean = sin(angle) * sign(turn) * 0.8 + across * 0.55 + crease;
  vec3 normal = normalize(vec3(sin(lean), crease * 0.8, cos(lean)));
  vec3 light = normalize(vec3(-0.45, 0.35, 0.82));
  float diffuse = max(dot(normal, light), 0.0);
  float glint = max(dot(normal, normalize(light + vec3(0.0, 0.0, 1.0))), 0.0);

  // weave, pinned to the cloth so it squashes and turns with it
  vec2 thread = vec2(across * widest * size.x, y * size.y) * 1.25;
  float warp = sin(thread.x) * 0.5 + 0.5;
  float weft = sin(thread.y) * 0.5 + 0.5;
  float over = step(0.0, sin(thread.x * 0.5) * sin(thread.y * 0.5));
  float weave = 0.82 + 0.3 * mix(warp, weft, over);
  float twill = 0.95 + 0.07 * sin((thread.x + thread.y) * 0.22);

  vec3 base = turn > 0.0 ? vec3(1.0, 0.43, 0.16) : vec3(0.6, 0.25, 0.11);
  vec3 colour = base * (0.28 + 0.85 * diffuse) * weave * twill;
  colour += vec3(1.0, 0.75, 0.55) * (pow(glint, 28.0) * 0.6 + pow(glint, 6.0) * 0.14) * weave;
  // stitched hem along both sides
  float hem = 1.0 - smoothstep(0.015, 0.04, abs(abs(across) - 0.86));
  colour = mix(colour, colour * 1.7 + 0.08, hem * step(0.35, fract(y * size.y / 11.0)));
  colour *= 1.0 - 0.3 * smoothstep(0.7, 1.0, abs(across));

  // fainter when it passes over the middle of the page
  float solid = mix(0.3, 0.88, smoothstep(0.43, 0.48, abs(uv.x - 0.5)));
  float cloth = inside * solid;
  float alpha = cloth + shadow * (1.0 - cloth);
  gl_FragColor = vec4(clamp(colour, 0.0, 1.0) * cloth, alpha) * fade;
}`

export default function Ribbon() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = canvas.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const gl = el.getContext('webgl', { antialias: false })
    if (!gl) return

    const program = gl.createProgram()!
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    const u = (name: string) => gl.getUniformLocation(program, name)
    const [size, scroll, time, wave, fade] = ['size', 'scroll', 'time', 'wave', 'fade'].map(u)

    let frame = 0
    let speed = 0
    let last = window.scrollY
    const hero = document.querySelector<HTMLElement>('section[data-settled]')

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      const y = window.scrollY
      speed += (Math.min(1, Math.abs(y - last) / 40) - speed) * 0.06
      last = y
      // stays out of the way until the hero has gone by
      const start = hero ? hero.offsetTop + hero.offsetHeight - window.innerHeight : 0
      const shown = Math.min(1, Math.max(0, (y - start) / window.innerHeight))
      const ratio = Math.min(window.devicePixelRatio, 1.5)
      const w = Math.round(el.clientWidth * ratio)
      const h = Math.round(el.clientHeight * ratio)
      if (el.width !== w || el.height !== h) {
        el.width = w
        el.height = h
        gl.viewport(0, 0, w, h)
      }
      gl.clear(gl.COLOR_BUFFER_BIT)
      if (!shown) return
      gl.uniform2f(size, w, h)
      gl.uniform1f(scroll, y / window.innerHeight)
      gl.uniform1f(time, (now / 1000) % 600)
      gl.uniform1f(wave, speed)
      gl.uniform1f(fade, shown)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])

  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-30 h-full w-full motion-reduce:hidden" />
}
