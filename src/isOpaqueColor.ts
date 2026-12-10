/**
 * Whether a color string is fully opaque. Handles the forms people write by
 * hand (`transparent`, `#rgb(a)`, `#rrggbb(aa)`, `rgb()/rgba()`, `hsl()/hsla()`)
 * and treats anything else, like named colors, as opaque.
 */
export function isOpaqueColor(color: string): boolean {
  const value = color.trim().toLowerCase();
  if (value === 'transparent') {
    return false;
  }
  if (value.startsWith('#')) {
    const hex = value.slice(1);
    if (hex.length === 4) {
      return hex[3] === 'f';
    }
    if (hex.length === 8) {
      return hex.slice(6) === 'ff';
    }
    return true;
  }
  const match = value.match(/^(?:rgba?|hsla?)\((.*)\)$/);
  if (match?.[1]) {
    // Comma (`rgba(0, 0, 0, 0.5)`) or slash (`rgb(0 0 0 / 50%)`) syntax.
    const parts = match[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length < 4) {
      return true;
    }
    const alpha = parts[3]!;
    const amount = alpha.endsWith('%')
      ? parseFloat(alpha) / 100
      : parseFloat(alpha);
    return !(amount < 1);
  }
  return true;
}
