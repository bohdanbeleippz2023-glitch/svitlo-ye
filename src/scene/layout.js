// Координати в будинку, система viewBox 800 × 500.
export const WIDE_VIEW = { x: 0, y: 0, width: 800, height: 500 }
export const NARROW_VIEW = { x: 160, y: 8, width: 480, height: 480 }

export const devicePins = {
  router: { x: 565, y: 186 },
  'led-lights': { x: 300, y: 192 },
  fridge: { x: 241, y: 392 },
  'gas-boiler': { x: 376, y: 314 },
  laptop: { x: 355, y: 206 },
  tv: { x: 456, y: 358 },
}

// Місця для доданих приладів: x, y — де стоїть прилад, pin — де його кнопка.
export const slots = [
  { x: 309, y: 378, pin: { x: 327, y: 340 } },
  { x: 241, y: 330, pin: { x: 227, y: 304 } },
  { x: 556, y: 286, pin: { x: 574, y: 248 } },
  { x: 566, y: 352, pin: { x: 584, y: 314 }, hasShelf: true },
  { x: 326, y: 148, pin: { x: 344, y: 110 } },
  { x: 474, y: 148, pin: { x: 492, y: 110 } },
]
