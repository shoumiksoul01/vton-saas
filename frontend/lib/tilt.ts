import type { PointerEvent } from 'react'

const MAX = 7 // degrees

// spread onto an element with the "tilt" class: it leans toward the mouse, with a glare
export const tilt = {
  onPointerMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== 'mouse') return
    const el = e.currentTarget
    const box = el.getBoundingClientRect()
    const x = (e.clientX - box.left) / box.width
    const y = (e.clientY - box.top) / box.height
    el.style.setProperty('--rx', `${(0.5 - y) * MAX}deg`)
    el.style.setProperty('--ry', `${(x - 0.5) * MAX}deg`)
    el.style.setProperty('--gx', `${x * 100}%`)
    el.style.setProperty('--gy', `${y * 100}%`)
  },
  onPointerLeave(e: PointerEvent<HTMLElement>) {
    for (const name of ['--rx', '--ry', '--gx', '--gy']) e.currentTarget.style.removeProperty(name)
  },
}
