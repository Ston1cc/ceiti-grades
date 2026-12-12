/** Must be called straight from a tap: iOS then shows its "Paste" bubble. */
export async function takeClipboard(): Promise<string> {
  const text = await navigator.clipboard.readText();
  return text;
}

/** The page holds personal data, so it does not stay on the clipboard. */
export function emptyClipboard() {
  navigator.clipboard.writeText(' ').catch(() => {});
}
