// The iPhone script opens the app as /#d=<grade page in Base64>. A fragment never
// reaches the server. public/index.html takes it off the address before the router starts.
declare global {
  interface Window {
    sharedPage?: string;
  }
}

const decode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

/** Calls back with a page that came in the address, now or while the app is open. */
export function onSharedPage(use: (page: string) => void): () => void {
  const take = () => {
    if (location.hash.startsWith('#d=')) {
      window.sharedPage = location.hash.slice(3);
      history.replaceState(history.state, '', location.pathname);
    }
    const page = window.sharedPage;
    if (!page) return;
    window.sharedPage = undefined;
    use(decode(page));
  };
  take();
  window.addEventListener('hashchange', take);
  return () => window.removeEventListener('hashchange', take);
}
