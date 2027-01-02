'use client'

import { useEffect, useRef } from 'react'

const vertex = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'

// a twisting strip of cloth that weaves down the page; "wave" grows with scroll speed
const fragment = `
precision mediump float;
uniform vec2 size;
uniform float scroll, time, wave, fade;
void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float y = (1.0 - uv.y) + scroll;
  float swing = sin(y * 1.7);
  // lingers at the edges and crosses quickly, to keep clear of the text
  float centre = 0.5 + 0.46 * sign(swing) * pow(abs(swing), 0.35) + (0.012 + wave * 0.05) * sin(y * 13.0 - time * 2.5);
  float twist = cos(y * 4.0 + time * 0.5 + wave * sin(y * 6.0));
  float half_width = min(0.09, 90.0 / size.x) * (0.25 + 0.75 * abs(twist));
  float across = (uv.x - centre) / half_width;
  float inside = 1.0 - smoothstep(0.92, 1.0, abs(across));
  float fold = 0.5 + 0.5 * sin(across * 4.0 + y * 9.0 - time);
  vec3 front = vec3(1.0, 0.43, 0.16), back = vec3(0.54, 0.23, 0.1);
  vec3 colour = mix(back, front, step(0.0, twist)) * (0.7 + 0.5 * fold);
  colour += pow(fold, 8.0) * 0.25;
  float alpha = inside * fade * 0.38;
  gl_FragColor = vec4(colour * alpha, alpha);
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
