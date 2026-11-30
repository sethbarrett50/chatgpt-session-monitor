/** Parse only supported top-level ChatGPT conversation routes. No network access. */
export function conversationIdentity(href: string): string | null {
  let url: URL;
  try { url = new URL(href); } catch { return null; }
  if (url.origin !== 'https://chatgpt.com' || url.username || url.password) return null;
  const match = /^\/c\/([A-Za-z0-9_-]{1,128})\/?$/.exec(url.pathname);
  return match?.[1] ?? null;
}
export interface NavigationSnapshot {
  readonly identity: string | null;
  readonly epoch: number;
}
export class NavigationTracker {
  #href: string | null = null;
  #state: NavigationSnapshot = { identity: null, epoch: 0 };
  update(href: string): NavigationSnapshot {
    let route: string;
    try {
      const url = new URL(href);
      route = url.origin + url.pathname + (url.username || url.password ? '|credentials' : '');
    } catch { route = href; }
    if (route !== this.#href) {
      this.#href = route;
      this.#state = { identity: conversationIdentity(href), epoch: this.#state.epoch + 1 };
    }
    return { ...this.#state };
  }
}
