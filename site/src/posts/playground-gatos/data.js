// Numbers of the cat wall playground plan. Everything is in cm. The text that goes with them
// is in copy.js; numbers are formatted per language (decimal comma in Portuguese).

// Cutting plan of the 220 x 160 cm sheet, the one sent to the cutting shop:
// [x, y, width, height, kind, label], measured from the sheet's top-left corner. Gaps of 0.4
// between pieces are the blade kerf. `label` is a key of copy.<lang>.diagrams.plan.pieces
// (null: small pieces left unlabeled).
export const SHEET = { width: 220, height: 160 };

export const sheetPieces = [
  // strip A, 30 cm: house backs and fronts, an M top and a side, both trimmed in step 4
  [0, 0, 39.5, 30, 'house', 'house30'],
  [39.9, 0, 39.5, 30, 'house', 'house30'],
  [79.8, 0, 39.5, 30, 'house', 'house30'],
  [119.7, 0, 39.5, 30, 'house', 'house30'],
  [159.6, 0, 30, 23, 'top', 'topM'],
  [159.6, 23.4, 30, 6.6, 'waste', null],
  [190, 0, 27, 27, 'house', 'side'],
  [190, 27.4, 27, 2.6, 'waste', null],
  [217.4, 0, 2.6, 30, 'waste', null],
  // strip B, 27 cm: house tops and bottoms, an M top (trimmed in step 4) and a side
  [0, 30.4, 39.5, 27, 'house', 'house27'],
  [39.9, 30.4, 39.5, 27, 'house', 'house27'],
  [79.8, 30.4, 39.5, 27, 'house', 'house27'],
  [119.7, 30.4, 39.5, 27, 'house', 'house27'],
  [159.6, 30.4, 30, 23, 'top', 'topM'],
  [159.6, 53.8, 30, 3.6, 'waste', null],
  [190, 30.4, 27, 27, 'house', 'side'],
  [217.4, 30.4, 2.6, 27, 'waste', null],
  // strip C, 28 cm: L tops and the block of spacers and spares
  [0, 57.8, 60, 28, 'top', 'topL'],
  [60.4, 57.8, 60, 28, 'top', 'topL'],
  [120.8, 57.8, 60, 28, 'top', 'topL'],
  [181.2, 57.8, 38, 3, 'house', 'spacer'],
  [181.2, 61.2, 38, 3, 'house', 'spacer'],
  [181.2, 64.6, 30, 7, 'back', 'spareM'],
  [211.6, 64.6, 7.6, 7, 'waste', null],
  [181.2, 72, 10, 7, 'back', 'spareS'],
  [191.6, 72, 10, 7, 'back', 'spareS'],
  [202, 72, 10, 7, 'back', 'spareS'],
  [212.4, 72, 6.8, 7, 'waste', null],
  [181.2, 79.4, 38, 3, 'house', 'spareSpacer'],
  [181.2, 82.8, 38, 3, 'waste', null],
  // strip D, 23 cm: M and S tops and the block of L backs
  [0, 86.2, 30, 23, 'top', 'topM'],
  [30.4, 86.2, 30, 23, 'top', 'topM'],
  [60.8, 86.2, 30, 23, 'top', 'topM'],
  [91.2, 86.2, 10, 23, 'top', 'S'],
  [101.6, 86.2, 10, 23, 'top', 'S'],
  [112, 86.2, 10, 23, 'top', 'S'],
  [122.4, 86.2, 10, 23, 'top', 'S'],
  [132.8, 86.2, 10, 23, 'top', 'S'],
  [143.2, 86.2, 10, 23, 'top', 'S'],
  [153.6, 86.2, 60, 7, 'back', 'backL'],
  [153.6, 93.6, 60, 7, 'back', 'backL'],
  [153.6, 101, 60, 7, 'back', 'backL'],
  // strip E, 7 cm: M and S backs
  [0, 109.6, 30, 7, 'back', 'backM'],
  [30.4, 109.6, 30, 7, 'back', 'backM'],
  [60.8, 109.6, 30, 7, 'back', 'backM'],
  [91.2, 109.6, 30, 7, 'back', 'backM'],
  [121.6, 109.6, 30, 7, 'back', 'backM'],
  [152, 109.6, 10, 7, 'back', 'S'],
  [162.4, 109.6, 10, 7, 'back', 'S'],
  [172.8, 109.6, 10, 7, 'back', 'S'],
  [183.2, 109.6, 10, 7, 'back', 'S'],
  [193.6, 109.6, 10, 7, 'back', 'S'],
  [204, 109.6, 10, 7, 'back', 'S'],
  // cleat strips, 3.5 cm each
  [0, 117, 60, 3.5, 'cleat', 'cleatL'],
  [60.4, 117, 60, 3.5, 'cleat', 'cleatL'],
  [120.8, 117, 60, 3.5, 'cleat', 'cleatL'],
  [181.2, 117, 30, 3.5, 'cleat', 'cleatM'],
  [0, 120.9, 39.5, 3.5, 'cleat', 'cleatHouse'],
  [39.9, 120.9, 39.5, 3.5, 'cleat', 'cleatHouse'],
  [79.8, 120.9, 30, 3.5, 'cleat', 'cleatM'],
  [110.2, 120.9, 30, 3.5, 'cleat', 'cleatM'],
  [140.6, 120.9, 30, 3.5, 'cleat', 'cleatM'],
  [171, 120.9, 30, 3.5, 'cleat', 'cleatM'],
  [0, 124.8, 10, 3.5, 'cleat', null],
  [10.4, 124.8, 10, 3.5, 'cleat', null],
  [20.8, 124.8, 10, 3.5, 'cleat', null],
  [31.2, 124.8, 10, 3.5, 'cleat', null],
  [41.6, 124.8, 10, 3.5, 'cleat', null],
  [52, 124.8, 10, 3.5, 'cleat', null],
  [62.4, 124.8, 60, 3.5, 'cleat', 'spareCleatL'],
  [122.8, 124.8, 30, 3.5, 'cleat', 'spareCleatM'],
  [153.2, 124.8, 39.5, 3.5, 'cleat', 'spareCleatHouse'],
  [193.1, 124.8, 10, 3.5, 'cleat', 'spareS'],
  [203.5, 124.8, 10, 3.5, 'cleat', 'spareS'],
  // rails, 5 cm each
  [0, 128.7, 220, 5, 'rail', 'rail'],
  [0, 134.1, 220, 5, 'rail', 'rail'],
  [0, 139.5, 220, 5, 'rail', 'rail'],
  [0, 144.9, 220, 5, 'rail', 'rail'],
  [0, 150.3, 220, 5, 'rail', 'rail'],
];

// Marks on the long edge that gets the 45° bevel, one near each end of every cleat and rail
// (a single one on the 10 cm cleats): [x1, x2, y]
const round = (value) => Math.round(value * 10) / 10;
export const chamferMarks = sheetPieces
  .filter((piece) => piece[4] === 'cleat' || piece[4] === 'rail')
  .flatMap(([x, y, width]) => {
    const markY = round(y + 0.9);
    if (width <= 10) return [[round(x + 1), round(x + width - 1), markY]];
    const length = round(width * 0.155);
    return [
      [round(x + 1), round(x + 1 + length), markY],
      [round(x + width - 1 - length), round(x + width - 1), markY],
    ];
  });

// The rails: the first four are cut to RAIL_CUT, the last stays whole
export const railRows = sheetPieces.filter((piece) => piece[4] === 'rail');
export const RAIL_CUT = 170;

// Cutting sequence, cumulative marks from the same edge (kerf included)
export const ripCuts = [30, 57.4, 85.8, 109.2, 116.6, 120.5, 124.4, 128.3, 133.7, 139.1, 144.5,
  149.9, 155.3];

// Marks on the left edge of the cutting plan: the rips of the straight zone and the last one,
// plus the sheet edges
export const planTicks = [0, ...ripCuts.slice(0, 5), ripCuts[ripCuts.length - 1], SHEET.height];

export const stripCuts = [
  { strip: 'A', cuts: [39.5, 79.4, 119.3, 159.2, 189.6, 217] },
  { strip: 'B', cuts: [39.5, 79.4, 119.3, 159.2, 189.6, 217] },
  { strip: 'C', cuts: [60, 120.4, 180.8, 219.2] },
  { strip: 'D', cuts: [30, 60.4, 90.8, 101.2, 111.6, 122, 132.4, 142.8, 153.2] },
  { strip: 'E', cuts: [30, 60.4, 90.8, 121.2, 151.6, 162, 172.4, 182.8, 193.2, 203.6, 214] },
];

// Blocks opened in step 3: rips across the block, then the cross-cuts on each strip, measured
// from the block's left edge (`crossCuts` groups are separate strips; `eachStrip`: the same cut
// on every strip)
export const blockCuts = [
  { rips: [7, 14.4, 21.8], crossCuts: [[60]], eachStrip: true },
  { rips: [3, 6.4], crossCuts: [[38]], eachStrip: true },
  { rips: [13.8, 21.2, 24.6], crossCuts: [[30], [10, 20.4, 30.8], [38]] },
];

export const bevelZoneCuts = [
  [60, 120.4, 180.8, 211.2],
  [39.5, 79.4, 109.8, 140.2, 170.6, 201],
  [10, 20.4, 30.8, 41.2, 51.6, 62, 122.4, 152.8, 192.7, 203.1, 213.5],
];

// Wall elevation: heights from the floor, x from the wall's left edge. A rail's `height` is
// its lower edge, where the tops of its platforms sit; their backs rise BACK_HEIGHT above it.
export const WALL = { width: 270, height: 260 };
export const DOOR = { x: 170, width: 100, height: 217 };
// the desk in the left corner and the light switch band left of the door
export const DESK = { width: 70, height: 75 };
export const SWITCH = { from: 105, to: 117 };
export const RAIL_WIDTH = 5;
export const BACK_HEIGHT = 7;
export const THICKNESS = 1.5;
export const rails = [
  { height: 117, length: 170 },
  { height: 152, length: 170 },
  { height: 187, length: 170 },
  { height: 222, length: 270 },
];
export const PLATFORM_WIDTH = { L: 60, M: 30, S: 10 };
// [rail height, x, size]
export const platforms = [
  [117, 5, 'L'], [117, 80, 'M'], [117, 125, 'S'], [117, 150, 'S'],
  [152, 5, 'L'], [152, 70, 'S'], [152, 140, 'M'],
  [187, 60, 'M'], [187, 145, 'S'],
  [222, 70, 'M'], [222, 115, 'M'], [222, 160, 'L'], [222, 230, 'S'], [222, 251, 'S'],
];
// Box 39.5 x 30 with its cleat on top and the spacer at the base. It hangs like a back, so
// its top sits BACK_HEIGHT above the rail's lower edge.
export const HOUSE = {
  width: 39.5, height: 30, cleat: 3.5, spacer: 3,
};
// [rail height, x]
export const houses = [[222, 15], [187, 95]];

// What the build cost, in BRL. `key` names the item in copy.<lang>.costs.items, and `href`
// is where it was bought online (null: bought in person).
export const costs = [
  { key: 'sheet', value: 314, href: null },
  { key: 'cuts', value: 336, href: null },
  {
    key: 'stain',
    value: 110.9,
    href: 'https://shopee.com.br/Stain-Osmocolor-Montana-Madeira-Pronto-Para-Uso-900ml-Em-Cores-i.885651698.22497472329',
  },
  {
    key: 'hinges',
    value: 83.85,
    href: 'https://shopee.com.br/Kit-com-24-Dobradi%C3%A7as-Solufer-3.1-2-Simples-para-Porta-e-Janelas-i.1567058629.23298839286',
  },
  {
    key: 'scratcher',
    value: 97.7,
    href: 'https://shopee.com.br/Arranhador-Adesivo-Protetor-Sof%C3%A1-Cama-Carpete-Premium-Fixa%C3%A7%C3%A3o-Gold-i.849700235.21899567991',
  },
];

// Example of a countersink bit set, linked from the notes (not part of the costs)
export const COUNTERSINK_HREF = 'https://shopee.com.br/Jogo-6-Brocas-Escareadoras-Chanfrar-Madeira-Aluminio-6-19mm-i.349219205.20165742459';

// Videos the design is based on, from the janklabs TikTok channel. `key` names each one in
// copy.<lang>.references.videos.
export const REFERENCE_CHANNEL = 'https://www.tiktok.com/@janklabs';
export const referenceVideos = [
  { key: 'first', href: 'https://www.tiktok.com/@janklabs/video/7053438830640401710' },
  { key: 'second', href: 'https://www.tiktok.com/@janklabs/video/7054953679065058607' },
];
