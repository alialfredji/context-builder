import { type Length, sub, scale } from './length.ts';

export interface Bay {
  width: Length;
  uprightWidth: Length;
}

// Space left inside the bay once both uprights are taken out.
export const clearGap = (bay: Bay): Length => sub(bay.width, scale(bay.uprightWidth, 2));
