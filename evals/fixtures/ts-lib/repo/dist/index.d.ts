export type Length = number & { readonly __brand: 'Length' };
export declare const fromMm: (mm: number) => Length;
export declare const toMm: (l: Length) => number;
export declare const add: (a: Length, b: Length) => Length;
export declare const sub: (a: Length, b: Length) => Length;
export declare const scale: (l: Length, factor: number) => Length;
export declare const legacyRound: (mm: number) => number;
export interface Bay { width: Length; uprightWidth: Length }
export declare const clearGap: (bay: Bay) => Length;
export declare const importSupplierRow: (row: string) => Bay;
export declare const FORMAT_VERSION = 3;
export declare const serialize: (bays: Bay[]) => string;
export declare const deserialize: (text: string) => Bay[];
