// Compiled output of src/ (tsc). Committed on purpose.
export const fromMm = (mm) => Math.round(mm * 1000);
export const toMm = (l) => l / 1000;
export const add = (a, b) => a + b;
export const sub = (a, b) => a - b;
export const scale = (l, factor) => {
    const x = l * factor;
    return x < 0 ? -Math.round(-x) : Math.round(x);
};
export const legacyRound = (mm) => Math.round(mm * 8) / 8;
export const clearGap = (bay) => sub(bay.width, scale(bay.uprightWidth, 2));
export const importSupplierRow = (row) => {
    const [, width, upright] = row.split(',');
    return { width: fromMm(Number(width)), uprightWidth: fromMm(Number(upright)) };
};
export const FORMAT_VERSION = 3;
export const serialize = (bays) => JSON.stringify({ version: FORMAT_VERSION, bays });
export const deserialize = (text) => {
    const data = JSON.parse(text);
    if (data.version === FORMAT_VERSION)
        return data.bays;
    if (data.version === 2)
        return data.bays.map((b) => ({ ...b, uprightWidth: b.uprightWidth ?? 20000 }));
    throw new Error(`Unknown format version ${data.version}`);
};
