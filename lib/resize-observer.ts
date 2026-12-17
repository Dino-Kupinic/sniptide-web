export function observeResize(
  targets: Element | readonly (Element | null | undefined)[],
  callback: () => void,
) {
  let frame = 0
  const observer = new ResizeObserver(() => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      callback()
    })
  })
  const list = targets instanceof Element ? [targets] : targets
  for (const target of list) {
    if (target) observer.observe(target)
  }
  return () => {
    observer.disconnect()
    if (frame) cancelAnimationFrame(frame)
  }
}
