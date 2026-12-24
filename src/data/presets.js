// Готові варіанти для «Додати прилад». minutesPerHour — скільки хвилин
// на годину прилад справді споживає вказану потужність.
export const OTHER_KIND = 'other'

export const presets = [
  { kind: 'coffee', name: 'Кавомашина', watts: 1300, minutesPerHour: 3 },
  { kind: 'microwave', name: 'Мікрохвильовка', watts: 1200, minutesPerHour: 3 },
  { kind: 'multicooker', name: 'Мультиварка', watts: 700, minutesPerHour: 20 },
  { kind: 'computer', name: 'Комп’ютер', watts: 200, minutesPerHour: 60 },
  { kind: 'phone', name: 'Зарядка телефона', watts: 15, minutesPerHour: 60 },
  { kind: OTHER_KIND, name: '', watts: '', minutesPerHour: '' },
]
