// Усі прапорці функцій в одному місці: їх легко знайти, перевірити й потім прибрати.
// Увімкнути функцію може лише точне значення 'true'. Якщо змінну забули задати,
// зробили помилку в назві чи значенні, функція лишається вимкненою.
export function isFeatureEnabled(name) {
  const flags = {
    stationCompare: import.meta.env.VITE_FEATURE_STATION_COMPARE === 'true',
  }
  return Object.hasOwn(flags, name) ? flags[name] : false
}
