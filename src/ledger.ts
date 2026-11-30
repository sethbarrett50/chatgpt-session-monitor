export interface LedgerMessage { readonly id: string; readonly text: string }
export interface LedgerTokenizer { readonly encoding: string; count(text: string): number }
export class TokenLedger {
  #cache = new Map<string, { text: string; tokens: number }>();
  #scope: string | null = null;
  #tokenizer: LedgerTokenizer | null = null;
  clear(): void { this.#cache.clear(); this.#scope = null; this.#tokenizer = null; }
  reconcile(scope: string | null, messages: readonly LedgerMessage[], tokenizer: LedgerTokenizer): number | null {
    if (!scope) { this.clear(); return null; }
    const previous = this.#scope === scope && this.#tokenizer === tokenizer ? this.#cache : new Map<string, { text: string; tokens: number }>();
    const next = new Map<string, { text: string; tokens: number }>();
    let total = 0;
    try {
      for (const message of messages) {
        if (!message.id || next.has(message.id)) { this.clear(); return null; }
        const cached = previous.get(message.id);
        const tokens = cached?.text === message.text ? cached.tokens : tokenizer.count(message.text);
        if (!Number.isSafeInteger(tokens) || tokens < 0 || !Number.isSafeInteger(total + tokens)) { this.clear(); return null; }
        next.set(message.id, { text: message.text, tokens });
        total += tokens;
      }
    } catch { this.clear(); return null; }
    this.#scope = scope;
    this.#tokenizer = tokenizer;
    this.#cache = next;
    return total;
  }
}
