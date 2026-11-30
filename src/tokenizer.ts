import type { Tokenizer } from './contracts.js';
/** Injectable local encoder. No model-name inference or network access. */
export interface LocalEncoder {
  readonly encoding: string;
  encode(text: string): ArrayLike<number>;
}
export function createTokenizer(encoder: LocalEncoder): Tokenizer {
  const encoding = encoder.encoding;
  if (!encoding.trim()) throw new Error('Missing encoding identifier');
  return Object.freeze({
    encoding,
    count(text: string): number {
      const tokens = encoder.encode(text);
      if (!Number.isSafeInteger(tokens.length) || tokens.length < 0) throw new Error('Invalid token count');
      return tokens.length;
    }
  });
}
