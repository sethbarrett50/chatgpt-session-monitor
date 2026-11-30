import { encode } from 'gpt-tokenizer/encoding/o200k_base';
import { createTokenizer } from './tokenizer.js';
export const localTokenizer = createTokenizer({ encoding: 'o200k_base', encode: (text: string) => encode(text, { disallowedSpecial: new Set() }) });
