import type { Bay } from './bay.ts';

export const FORMAT_VERSION = 3;

export interface Saved {
  version: number;
  bays: Bay[];
}

export const serialize = (bays: Bay[]): string => JSON.stringify({ version: FORMAT_VERSION, bays });

export const deserialize = (text: string): Bay[] => {
  const data = JSON.parse(text) as Saved;
  if (data.version === FORMAT_VERSION) return data.bays;
  if (data.version === 2) return data.bays.map((b) => ({ ...b, uprightWidth: b.uprightWidth ?? (20000 as Bay['uprightWidth']) }));
  throw new Error(`Unknown format version ${data.version}`);
};
