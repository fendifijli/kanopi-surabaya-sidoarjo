export const CANOPY_TYPES = [
  "Kanopi Besi Minimalis",
  "Kanopi Kaca",
  "Kanopi Alderon",
  "Kanopi Polycarbonate",
  "Kanopi Carport",
  "Kanopi Komersial",
] as const;

export type CanopyType = (typeof CANOPY_TYPES)[number];
