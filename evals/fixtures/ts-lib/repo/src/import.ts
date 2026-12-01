import { fromMm } from './length.ts';
import type { Bay } from './bay.ts';

// One row of the supplier CSV: "sku,width_mm,upright_mm".
export const importSupplierRow = (row: string): Bay => {
  const [, width, upright] = row.split(',');
  return { width: fromMm(Number(width)), uprightWidth: fromMm(Number(upright)) };
};
