// Останній контроль перед відправленням у Sentry: що замаскувати, а що не надсилати взагалі.

// Відомий шум, який не залежить від нашого коду.
export const ignoreErrors = [
  'ResizeObserver loop limit exceeded',
  'ResizeObserver loop completed with undelivered notifications',
  /^Non-Error promise rejection captured/,
]
export const denyUrls = [/extensions\//i, /^chrome:\/\//i, /^(moz|safari-web)-extension:\/\//i]

// student@example.com -> st***@example.com
export function maskEmail(email) {
  const at = email.lastIndexOf('@')
  return at > 0 ? `${email.slice(0, Math.min(2, at))}***${email.slice(at)}` : '***'
}

const withoutQuery = (url) => url.split(/[?#]/)[0]

// Викликається для подій усіх видів, зокрема для запису екрана, який beforeSend оминає.
export function scrubEvent(event) {
  if (event.user) {
    delete event.user.ip_address
    if (event.user.email) event.user.email = maskEmail(event.user.email)
  }
  if (event.request) {
    delete event.request.cookies
    delete event.request.query_string
    if (event.request.url) event.request.url = withoutQuery(event.request.url)
    for (const name of Object.keys(event.request.headers ?? {})) {
      if (/^(authorization|cookie|referer)$/i.test(name)) delete event.request.headers[name]
    }
  }
  return event
}

// Помилки й повідомлення. null означає «подію не надсилати».
export function beforeSend(event) {
  return event.environment === 'development' ? null : scrubEvent(event)
}

// Виміри швидкодії також оминають beforeSend і несуть пошту в атрибутах.
export function beforeSendSpan(span) {
  const email = span.attributes?.['user.email']
  if (!email) return span
  const masked =
    typeof email === 'string' ? maskEmail(email) : { ...email, value: maskEmail(email.value) }
  return { ...span, attributes: { ...span.attributes, 'user.email': masked } }
}

// Те, що людина набирає в полях, не записуємо. Записи логера в консолі вже є в самій події.
export function beforeBreadcrumb(breadcrumb) {
  return ['ui.input', 'console'].includes(breadcrumb.category) ? null : breadcrumb
}
