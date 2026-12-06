/**
 * Selects the visible text and asks the browser to copy the selection.
 * If the browser refuses, the text stays selected, so the person can use
 * the system "Copy" menu instead.
 */
function copyBySelection(node: HTMLElement | null): boolean {
  if (!node) return false
  const selection = window.getSelection()
  if (!selection) return false
  const range = document.createRange()
  range.selectNodeContents(node)
  selection.removeAllRanges()
  selection.addRange(range)
  try {
    return document.execCommand("copy")
  } catch {
    return false
  }
}

export async function copyVisibleText(value: string, node: HTMLElement | null): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    return copyBySelection(node)
  }
}
