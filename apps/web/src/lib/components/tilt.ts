import type { Attachment } from 'svelte/attachments'

const MAX_TILT_DEG = 4.5

/**
 * Purely presentational 3D perspective tilt attachment.
 * Writes `--tilt-x`, `--tilt-y`, `--glare-x`, and `--glare-y` CSS custom properties
 * on fine pointers when reduced motion is not requested.
 */
export const pointerTilt: Attachment<HTMLElement> = node => {
  if (typeof window === 'undefined') return
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')

  if (reducedMotion.matches || !finePointer.matches) return

  let rafId = 0
  let pendingX = 0
  let pendingY = 0
  let glareX = 50
  let glareY = 50

  const flush = () => {
    rafId = 0
    node.style.setProperty('--tilt-x', `${pendingX.toFixed(2)}deg`)
    node.style.setProperty('--tilt-y', `${pendingY.toFixed(2)}deg`)
    node.style.setProperty('--glare-x', `${glareX.toFixed(1)}%`)
    node.style.setProperty('--glare-y', `${glareY.toFixed(1)}%`)
  }

  const handleMove = (event: PointerEvent) => {
    if (reducedMotion.matches) return
    const rect = node.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const nx = (event.clientX - rect.left) / rect.width
    const ny = (event.clientY - rect.top) / rect.height
    pendingY = (nx - 0.5) * 2 * MAX_TILT_DEG
    pendingX = -(ny - 0.5) * 2 * MAX_TILT_DEG
    glareX = nx * 100
    glareY = ny * 100
    if (!rafId) rafId = requestAnimationFrame(flush)
  }

  const handleLeave = () => {
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    node.style.removeProperty('--tilt-x')
    node.style.removeProperty('--tilt-y')
    node.style.removeProperty('--glare-x')
    node.style.removeProperty('--glare-y')
  }

  node.addEventListener('pointermove', handleMove)
  node.addEventListener('pointerleave', handleLeave)

  return () => {
    if (rafId) cancelAnimationFrame(rafId)
    node.removeEventListener('pointermove', handleMove)
    node.removeEventListener('pointerleave', handleLeave)
  }
}
