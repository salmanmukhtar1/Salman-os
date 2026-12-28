const isApple = /Mac|iPhone|iPad/.test(navigator.userAgent)

/** How the main shortcut modifier is written on this device. */
export const shortcutModifier = isApple ? '⌘' : 'Ctrl+'

/** Ctrl+K, or Command+K on Apple devices, where Ctrl+K edits text. */
export function isPaletteShortcut(event: KeyboardEvent) {
  const modifier = isApple ? event.metaKey : event.ctrlKey
  return modifier && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'k'
}

/**
 * Ctrl+' or Ctrl+` on every platform. The two look alike on screen and sit on
 * different keys across layouts, so either works, by position or by character.
 */
export function isNextWindowShortcut(event: KeyboardEvent) {
  if (!event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return false
  if (event.code === 'Quote' || event.code === 'Backquote') return true
  // On layouts with ' on the number row, Ctrl+number belongs to the browser
  return (event.key === "'" || event.key === '`') && !event.code.startsWith('Digit')
}
