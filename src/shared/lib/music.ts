export interface MelodyNote {
  m: number;
  d: number;
} // midi, длительность в долях
const n = (m: number, d: number): MelodyNote => ({ m, d });

export const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export const SOLFEGE: Record<number, string> = {
  60: "До",
  62: "Ре",
  64: "Ми",
  65: "Фа",
  67: "Соль",
  69: "Ля",
  71: "Си",
  72: "До",
  74: "Ре",
  76: "Ми",
  77: "Фа",
  79: "Соль",
  81: "Ля",
  84: "До",
};

const JINGLE_FULL: MelodyNote[] = [
  n(64, 1),
  n(64, 1),
  n(64, 2),
  n(64, 1),
  n(64, 1),
  n(64, 2),
  n(64, 1),
  n(67, 1),
  n(60, 1.5),
  n(62, 0.5),
  n(64, 4),
  n(65, 1),
  n(65, 1),
  n(65, 1.5),
  n(65, 0.5),
  n(65, 1),
  n(64, 1),
  n(64, 1),
  n(64, 0.5),
  n(64, 0.5),
  n(67, 1),
  n(67, 1),
  n(65, 1),
  n(62, 1),
  n(60, 4),
];

const SILENT: MelodyNote[] = [
  n(67, 1.5),
  n(69, 0.5),
  n(67, 1),
  n(64, 3),
  n(67, 1.5),
  n(69, 0.5),
  n(67, 1),
  n(64, 3),
  n(74, 2),
  n(74, 1),
  n(71, 3),
  n(72, 2),
  n(72, 1),
  n(67, 3),
];

const WISH_FULL: MelodyNote[] = [
  n(67, 1),
  n(72, 1),
  n(72, 0.5),
  n(74, 0.5),
  n(72, 0.5),
  n(71, 0.5),
  n(69, 1),
  n(69, 1),
  n(69, 1),
  n(74, 1),
  n(74, 0.5),
  n(76, 0.5),
  n(74, 0.5),
  n(72, 0.5),
  n(71, 1),
  n(67, 1),
  n(67, 1),
  n(76, 1),
  n(76, 0.5),
  n(77, 0.5),
  n(76, 0.5),
  n(74, 0.5),
  n(72, 1),
  n(69, 1),
  n(67, 0.5),
  n(67, 0.5),
  n(69, 1),
  n(74, 1),
  n(71, 1),
  n(72, 3),
];

export const MELODIES = {
  jingle: {
    title: "Бубенцы (Jingle Bells)",
    bpm: 150,
    full: JINGLE_FULL,
    snippet: JINGLE_FULL.slice(0, 11),
  },
  silent: { title: "Тихая ночь", bpm: 108, full: SILENT, snippet: SILENT },
  wish: {
    title: "We Wish You a Merry Christmas",
    bpm: 150,
    full: WISH_FULL,
    snippet: WISH_FULL.slice(0, 11),
  },
};

// Фрагмент «Бубенцов» для финальной головоломки: Ми Соль До Ре Ми Фа Фа Фа
export const CHIMES_TARGET = [76, 79, 72, 74, 76, 77, 77, 77];
export const CHIMES_FRAGMENT: MelodyNote[] = [
  n(76, 1),
  n(79, 1),
  n(72, 1.5),
  n(74, 0.5),
  n(76, 2),
  n(77, 1),
  n(77, 1),
  n(77, 2),
];
