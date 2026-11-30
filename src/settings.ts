import type { LocalSettings } from './contracts.js';
export const defaultSettings: Readonly<LocalSettings> = Object.freeze({schemaVersion:1,automaticHandoff:false,targetTokens:null,reserveTokens:0});
export function validateSettings(value: unknown): LocalSettings | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  if (v.schemaVersion !== 1 || typeof v.automaticHandoff !== 'boolean') return null;
  const target = v.targetTokens, reserve = v.reserveTokens;
  if (typeof reserve !== 'number' || !Number.isSafeInteger(reserve) || reserve < 0) return null;
  if (target !== null && (typeof target !== 'number' || !Number.isSafeInteger(target) || target <= reserve)) return null;
  if (v.automaticHandoff && target === null) return null;
  return {schemaVersion:1,automaticHandoff:v.automaticHandoff,targetTokens:target,reserveTokens:reserve};
}
export function loadSettings(value: unknown): LocalSettings {
  return validateSettings(value) ?? {...defaultSettings};
}
