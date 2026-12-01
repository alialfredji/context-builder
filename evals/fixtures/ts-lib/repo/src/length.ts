// A Length is a whole number of micrometres.
export type Length = number & { readonly __brand: 'Length' };

export const fromMm = (mm: number): Length => Math.round(mm * 1000) as Length;
export const toMm = (l: Length): number => l / 1000;
export const add = (a: Length, b: Length): Length => (a + b) as Length;
export const sub = (a: Length, b: Length): Length => (a - b) as Length;

export const scale = (l: Length, factor: number): Length => {
  const x = l * factor;
  return (x < 0 ? -Math.round(-x) : Math.round(x)) as Length;
};

export const legacyRound = (mm: number): number => Math.round(mm * 8) / 8;
