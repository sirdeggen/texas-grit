// The Print Shop block is a 48x48 grid of bits (1 = uncut ink), kept as 288 bytes of base64.
export const N = 48;
export const BYTES = (N * N) / 8;
export function encode(bits) { const bytes = new Uint8Array(BYTES); for (let i = 0; i < N * N; i++) if (bits[i]) bytes[i >> 3] |= 1 << (i & 7); let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); }
export function decode(str) { const bits = new Uint8Array(N * N); try { const s = atob(str); for (let i = 0; i < N * N; i++) bits[i] = (s.charCodeAt(i >> 3) >> (i & 7)) & 1; } catch { bits.fill(1); } return bits; }
export function b64ok(str) { if (typeof str !== 'string' || str.length !== 384) return false; try { return atob(str).length === BYTES; } catch { return false; } }
export const blank = () => new Uint8Array(N * N).fill(1);
