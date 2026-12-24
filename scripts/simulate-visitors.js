// Створює вигаданих відвідувачів для навчальної демонстрації воронки, утримання та A/B-тесту.
// Це не дані справжніх людей: усі ймовірності нижче задано вручну, тому результат показує лише
// роботу інструментів. Кожна подія має traffic = simulated і environment = simulation.
// Без --send скрипт лише рахує підсумок і нічого не надсилає.
import process from 'node:process'

const HOST = 'https://us.i.posthog.com'
const FLAG = 'quick-add-devices-simulated'
const SEED = 20261224
const VISITORS = 1000
const DAYS = 14
const DAY_MS = 24 * 60 * 60 * 1000
const BATCH_SIZE = 500

// Припущення моделі.
const MOBILE_SHARE = 0.62
const OPEN_DIALOG = { Mobile: 0.45, Desktop: 0.55 }
const FINISH_DIALOG = { Mobile: 0.55, Desktop: 0.75 }
const USE_QUICK_ADD = 0.14
const REMOVE_AFTER = { dialog: 0.06, quick_add: 0.12 }
const APPLY_ADVICE = 0.35
// Хто додав прилад, повертається частіше. Частка зменшується й виходить на сталий рівень.
const returnChance = (day, hasDevice) =>
  hasDevice ? 0.17 + 0.3 * Math.exp(-day / 2) : 0.03 + 0.17 * Math.exp(-day / 1.5)

// Генератор mulberry32: з тим самим SEED виходять ті самі відвідувачі.
function createRandom(seed) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function createEvents(now, random = createRandom(SEED)) {
  const events = []
  const chance = (probability) => random() < probability
  const pick = (list) => list[Math.floor(random() * list.length)]
  const firstDay = now - DAYS * DAY_MS

  for (let index = 0; index < VISITORS; index += 1) {
    const device = chance(MOBILE_SHARE) ? 'Mobile' : 'Desktop'
    const variant = chance(0.5) ? 'test' : 'control'
    const common = {
      $device_type: device,
      $browser:
        device === 'Mobile' ? pick(['Mobile Safari', 'Chrome']) : pick(['Chrome', 'Safari']),
      $current_url: 'https://svitlo-ye.vercel.app/',
      $pathname: '/',
      $host: 'svitlo-ye.vercel.app',
      $lib: 'simulate-visitors',
      $geoip_disable: true,
      $process_person_profile: false,
      [`$feature/${FLAG}`]: variant,
      traffic: 'simulated',
      environment: 'simulation',
    }
    let time = firstDay + random() * DAYS * DAY_MS
    const start = time
    const send = (event, properties = {}) => {
      time += 3000 + random() * 40000
      if (time > now) return false
      events.push({
        event,
        timestamp: new Date(time).toISOString(),
        properties: { distinct_id: `sim-${SEED}-${index}`, ...common, ...properties },
      })
      return true
    }

    const visit = () => {
      send('$pageview')
      send('$feature_flag_called', { $feature_flag: FLAG, $feature_flag_response: variant })
    }
    const add = (source) => {
      const kind = pick(['coffee', 'microwave', 'computer'])
      const added = send('device_added', { device_kind: kind, is_custom: true, source })
      if (added && chance(REMOVE_AFTER[source])) {
        send('device_removed', { device_kind: kind, is_custom: true })
      }
      return added
    }

    visit()
    let hasDevice = false
    if (variant === 'test' && chance(USE_QUICK_ADD)) {
      hasDevice = add('quick_add')
    } else if (chance(OPEN_DIALOG[device])) {
      send('add_device_dialog_opened')
      if (chance(FINISH_DIALOG[device])) hasDevice = add('dialog')
      else if (chance(0.5)) send('device_add_failed', { source: 'dialog' })
    }
    if (chance(APPLY_ADVICE)) send('advice_applied')

    for (let day = 1; day < DAYS; day += 1) {
      if (!chance(returnChance(day, hasDevice))) continue
      time = start + day * DAY_MS
      if (time > now) break
      send('$pageview')
      send('device_toggled', { device_kind: 'router', is_custom: false })
    }
  }
  return events
}

const countPeople = (events, matches) =>
  new Set(events.filter(matches).map((event) => event.properties.distinct_id)).size

async function main() {
  const events = createEvents(Date.now())
  for (const variant of ['control', 'test']) {
    const own = events.filter((item) => item.properties[`$feature/${FLAG}`] === variant)
    const visitors = countPeople(own, (item) => item.event === '$pageview')
    const added = countPeople(own, (item) => item.event === 'device_added')
    console.log(`${variant}: відвідувачів ${visitors}, додали прилад ${added}`)
  }
  console.log(`Усього подій: ${events.length}`)
  if (!process.argv.includes('--send')) return

  const key = process.env.VITE_POSTHOG_KEY
  if (!key) throw new Error('Немає VITE_POSTHOG_KEY')
  for (let from = 0; from < events.length; from += BATCH_SIZE) {
    const response = await fetch(`${HOST}/batch/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: key, batch: events.slice(from, from + BATCH_SIZE) }),
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
  }
  console.log('Надіслано')
}

await main()
