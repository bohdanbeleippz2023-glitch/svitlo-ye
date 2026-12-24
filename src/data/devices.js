// Типові середні значення потужності для приблизної оцінки.
// Реальне споживання залежить від моделі та режиму роботи приладу.
// importance: що менше число, то раніше порада запропонує вимкнути прилад.
export const devices = [
  { id: 'router', name: 'Роутер', averageWatts: 10, importance: 6 },
  { id: 'led-lights', name: 'LED-освітлення', averageWatts: 30, importance: 3 },
  { id: 'laptop', name: 'Ноутбук', averageWatts: 60, importance: 2 },
  { id: 'fridge', name: 'Холодильник', averageWatts: 50, importance: 4 },
  { id: 'gas-boiler', name: 'Газовий котел', averageWatts: 120, importance: 5 },
  { id: 'tv', name: 'Телевізор', averageWatts: 80, importance: 1 },
]
