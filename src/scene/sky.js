// Кольори неба за годинами: [година, верх, низ].
const skyStops = [
  [0, '#071d26', '#12393f'],
  [6, '#0f3340', '#2f5f62'],
  [8, '#5f9aa3', '#f0c9a0'],
  [11, '#86bcc4', '#d9e8e2'],
  [14, '#86bcc4', '#e6e3cf'],
  [16, '#4a7a86', '#f2a77c'],
  [17.5, '#17404b', '#6b5a5c'],
  [19, '#0a2630', '#17454a'],
  [24, '#071d26', '#12393f'],
]
const SUNRISE = 7.5
const SUNSET = 16.6

function mixColors(from, to, ratio) {
  const channels = [1, 3, 5].map((start) => {
    const a = parseInt(from.slice(start, start + 2), 16)
    const b = parseInt(to.slice(start, start + 2), 16)
    return Math.round(a + (b - a) * ratio)
      .toString(16)
      .padStart(2, '0')
  })
  return `#${channels.join('')}`
}

export function getSky(hour) {
  const next = Math.max(
    1,
    skyStops.findIndex(([stopHour]) => hour <= stopHour),
  )
  const [fromHour, fromTop, fromBottom] = skyStops[next - 1]
  const [toHour, toTop, toBottom] = skyStops[next]
  const ratio = (hour - fromHour) / (toHour - fromHour)
  return { top: mixColors(fromTop, toTop, ratio), bottom: mixColors(fromBottom, toBottom, ratio) }
}

export function isDark(hour) {
  return hour < SUNRISE || hour > SUNSET
}

export function getSunPosition(hour) {
  return { x: 120 + (hour - 7) * 56, y: 150 - Math.sin(((hour - 7) / 10) * Math.PI) * 90 }
}
