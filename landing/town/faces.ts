/** Reaction faces drawn for this page. Like the engine's own faces, each is one flat picture, 512 wide. */
const INK = '#0b0908';

const line = (path: string, width = 11) => `<path d="${path}" fill="none" stroke="${INK}" stroke-width="${width}"/>`;
const solid = (path: string, fill = INK) => `<path d="${path}" fill="${fill}"/>`;
const outlined = (path: string, fill = '#fff', width = 11) => `<path d="${path}" fill="${fill}" stroke="${INK}" stroke-width="${width}"/>`;
const oval = (x: number, y: number, width: number, height: number, fill = INK) => `<ellipse cx="${x}" cy="${y}" rx="${width}" ry="${height}" fill="${fill}"/>`;

const picture = (...marks: string[]) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 512 512" stroke-linecap="round" stroke-linejoin="round">${marks.join('')}</svg>`,
)}`;

const faces = {
  /** Heavy lids and no patience. */
  stern: picture(
    outlined('M112 176L234 190Q232 248 178 250Q120 246 112 176Z'), outlined('M400 176L278 190Q280 248 334 250Q392 246 400 176Z'),
    oval(186, 212, 15, 18), oval(326, 212, 15, 18),
    line('M100 160L240 184', 19), line('M412 160L272 184', 19), line('M136 270q34 14 70 2', 7), line('M376 270q-34 14-70 2', 7),
    line('M212 372q44-14 88 0', 12),
  ),
  /** Pinprick eyes and gritted teeth. */
  furious: picture(
    outlined('M84 150Q118 104 236 178Q240 262 172 266Q92 258 84 150Z', '#fff', 13), outlined('M428 150Q394 104 276 178Q272 262 340 266Q420 258 428 150Z', '#fff', 13),
    oval(186, 208, 8, 9), oval(326, 208, 8, 9), line('M74 120L240 188', 22), line('M438 120L272 188', 22),
    line('M106 280q36 22 80 10', 7), line('M406 280q-36 22-80 10', 7),
    outlined('M168 340Q256 312 344 340Q358 392 326 416Q256 398 186 416Q154 392 168 340Z', '#fff', 12), line('M160 376Q256 356 352 376M212 330V404M256 326V402M300 330V404', 7),
  ),
  /** Awake since March. */
  drained: picture(
    outlined('M96 180H236Q236 262 166 264Q98 260 96 180Z'), outlined('M276 180H416Q414 260 346 264Q276 262 276 180Z'),
    oval(168, 214, 12, 14), oval(344, 214, 12, 14), line('M88 178H244', 17), line('M268 178H424', 17),
    line('M112 282q50 32 108 2M130 304q36 18 74 2', 7), line('M400 282q-50 32-108 2M382 304q-36 18-74 2', 7),
    line('M96 124q48-22 92-14', 11), line('M416 124q-48-22-92-14', 11), line('M196 372q16-22 32-4t32 0t32-2t26-2', 12),
  ),
  /** Knows something, and won't say it. */
  sideEye: picture(
    outlined('M88 196Q92 124 164 122Q236 126 238 196Q234 262 164 264Q94 262 88 196Z', '#fff', 12), outlined('M274 196Q276 126 348 122Q420 124 424 196Q418 262 348 264Q278 262 274 196Z', '#fff', 12),
    oval(204, 200, 21, 25), oval(390, 200, 21, 25), oval(212, 191, 6, 7, '#fff'), oval(398, 191, 6, 7, '#fff'),
    line('M104 88q50-26 104-6', 12), line('M306 74q54-16 100 16', 12), line('M242 356q24-18 46-2q18 12 34-4', 12),
  ),
  /** The best day of their life. */
  delighted: picture(
    line('M124 214Q172 126 224 210', 19), line('M288 210Q340 126 388 214', 19), line('M124 118q44-32 86-16', 10), line('M388 118q-44-32-86-16', 10),
    solid('M150 274Q256 304 362 274Q366 372 316 410Q256 440 196 410Q146 372 150 274Z'), solid('M166 288Q256 312 346 288L342 318Q256 342 170 318Z', '#fff'),
    solid('M196 398Q212 352 256 368Q300 352 316 398Q256 430 196 398Z', '#e8788a'),
  ),
  /** One eyebrow up, very pleased. */
  scheming: picture(
    solid('M142 190H226Q224 242 184 242Q144 242 142 190Z'), line('M132 190H238', 13), line('M128 158q50-14 106 8', 14),
    outlined('M282 188Q284 134 334 132Q388 134 390 188Q386 244 336 246Q286 242 282 188Z', '#fff', 11), oval(334, 194, 17, 21), oval(341, 185, 5, 6, '#fff'),
    line('M284 104q52-42 112 0', 14), line('M178 344q96 40 154-34', 14), line('M318 296q22 4 28 24', 10),
  ),
};

export default faces;
