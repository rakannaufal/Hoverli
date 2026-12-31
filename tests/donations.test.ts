import { describe, expect, it } from 'vitest'
import { donationProfile } from '../src/lib/donations.mjs'

describe('Voluntary support', () => {
  it.each([
    ['trakteer.id', 'Trakteer'],
    ['ko-fi.com', 'Ko-fi'],
    ['saweria.co', 'Saweria'],
  ])('accepts a direct HTTPS creator profile on %s', (host, provider) => {
    const url = 'https://' + host + '/test_creator'
    expect(donationProfile(url + '/')).toEqual({ url, provider })
  })
  it.each([
    undefined,
    '',
    '   ',
    'https://saweria.co/',
    'http://saweria.co/creator',
    'https://saweria.co.example.com/creator',
    'https://saweria.co@elsewhere.example/creator',
    'https://user:pass@ko-fi.com/creator',
    'https://ko-fi.com/creator?redirect=https://example.com',
    'https://ko-fi.com/../creator',
    'https://trakteer.id/%2e',
    'https://trakteer.id/creator#other',
    'javascript:alert(1)',
  ])('stays closed for missing or untrusted profile %s', (value) => {
    expect(donationProfile(value)).toBeNull()
  })
})
