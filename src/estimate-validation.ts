import type { BudgetMetadata, Estimate } from './contracts.js';
function object(value: unknown): Record<string, unknown> | null {
 return typeof value === 'object' && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null;
}
function count(value: unknown): value is number { return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0; }
/** Validate structure and provenance fields, not the truth of a supplied budget. */
export function parseBudget(value: unknown): BudgetMetadata | null {
 const v = object(value);
 if (!v) return null;
 if (v.inputTokens === null && v.source === null && v.verifiedOn === null) return {inputTokens:null,source:null,verifiedOn:null};
 if (!count(v.inputTokens) || v.inputTokens === 0 || typeof v.source !== 'string' || typeof v.verifiedOn !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v.verifiedOn)) return null;
 try { if (new URL(v.source).protocol !== 'https:' || new Date(v.verifiedOn).toISOString().slice(0,10) !== v.verifiedOn) return null; } catch { return null; }
 return {inputTokens:v.inputTokens,source:v.source,verifiedOn:v.verifiedOn};
}
export function parseEstimate(value: unknown): Estimate | null {
 const v = object(value);
 if (!v || !count(v.observedTokens) || typeof v.encoding !== 'string' || !v.encoding.trim()) return null;
 const coverage = v.coverage;
 if (coverage !== 'unknown' && coverage !== 'partial' && coverage !== 'complete') return null;
 const budget = parseBudget(v.budget);
 if (!budget) return null;
 const pressure = v.pressure;
 if (pressure !== null && (typeof pressure !== 'number' || !Number.isFinite(pressure) || pressure < 0)) return null;
 return {observedTokens:v.observedTokens,encoding:v.encoding,coverage,budget,pressure};
}
