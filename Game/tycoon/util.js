export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function formatInt(value) {
  return Math.floor(value).toLocaleString('pl-PL');
}

export function formatMoney(value) {
  const n = Math.floor(value);
  return `$${n.toLocaleString('pl-PL')}`;
}

export function nowMs() {
  return Date.now();
}

export function safeParseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function pick(obj, keys) {
  const out = {};
  for (const key of keys) out[key] = obj[key];
  return out;
}
