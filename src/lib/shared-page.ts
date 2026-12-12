/** Only the web app receives pages through its address. */
export function onSharedPage(_use: (page: string) => void): () => void {
  return () => {};
}
