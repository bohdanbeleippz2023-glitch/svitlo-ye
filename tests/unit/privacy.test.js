import { describe, expect, it } from 'vitest'
import {
  beforeBreadcrumb,
  beforeSend,
  beforeSendSpan,
  maskEmail,
} from '../../src/monitoring/privacy.js'

describe('маскування даних перед відправленням', () => {
  it.each([
    ['student@example.com', 'st***@example.com'],
    ['a@example.com', 'a***@example.com'],
    ['не пошта', '***'],
  ])('%s стає %s', (email, masked) => {
    expect(maskEmail(email)).toBe(masked)
  })

  it('прибирає IP, маскує пошту й вирізає секрети із запиту', () => {
    const event = beforeSend({
      environment: 'production',
      user: { id: '12345', email: 'student@example.com', ip_address: '203.0.113.7' },
      request: {
        url: 'https://svitlo-ye.vercel.app/?token=secret#x',
        query_string: 'token=secret',
        cookies: { session: 'secret' },
        headers: { Authorization: 'secret', cookie: 'secret', 'User-Agent': 'Chrome' },
      },
    })

    expect(event.user).toEqual({ id: '12345', email: 'st***@example.com' })
    expect(event.request).toEqual({
      url: 'https://svitlo-ye.vercel.app/',
      headers: { 'User-Agent': 'Chrome' },
    })
  })

  it('не надсилає помилки з розробки', () => {
    expect(beforeSend({ environment: 'development' })).toBeNull()
    expect(beforeSend({ environment: 'preview' })).not.toBeNull()
  })

  it.each([
    ['student@example.com', 'st***@example.com'],
    [
      { value: 'student@example.com', type: 'string' },
      { value: 'st***@example.com', type: 'string' },
    ],
  ])('маскує пошту у вимірах швидкодії', (email, masked) => {
    const attributes = { 'user.id': '1', 'user.email': email }
    expect(beforeSendSpan({ name: 'x', attributes }).attributes).toEqual({
      'user.id': '1',
      'user.email': masked,
    })
    expect(beforeSendSpan({ name: 'x' })).toEqual({ name: 'x' })
  })

  it('не записує введений текст, але лишає натискання', () => {
    const click = { category: 'ui.click' }
    expect(beforeBreadcrumb({ category: 'ui.input' })).toBeNull()
    expect(beforeBreadcrumb(click)).toBe(click)
  })
})
