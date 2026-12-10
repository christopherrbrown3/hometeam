import { describe, expect, it } from 'vitest'
import { readAppEnvironment, readVapidPublicKey } from './env'

const supabaseEnvironment = {
  VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example',
  VITE_SUPABASE_URL: 'https://example.supabase.co',
}

describe('readAppEnvironment', () => {
  it('returns valid browser-safe Supabase configuration', () => {
    expect(
      readAppEnvironment({
        VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example',
        VITE_SUPABASE_URL: 'https://example.supabase.co',
      }),
    ).toEqual({
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example',
      VITE_SUPABASE_URL: 'https://example.supabase.co',
    })
  })

  it('rejects missing configuration without exposing values', () => {
    expect(() => readAppEnvironment({})).toThrow(
      'Invalid HomeTeam browser environment configuration: VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY.',
    )
  })

  it('treats an empty push key as unconfigured', () => {
    expect(
      readAppEnvironment({ ...supabaseEnvironment, VITE_VAPID_PUBLIC_KEY: '' }),
    ).toEqual(supabaseEnvironment)
    expect(
      readAppEnvironment({ ...supabaseEnvironment, VITE_VAPID_PUBLIC_KEY: '   ' }),
    ).toEqual(supabaseEnvironment)
  })

  it('keeps a configured push key and trims surrounding whitespace', () => {
    expect(
      readAppEnvironment({ ...supabaseEnvironment, VITE_VAPID_PUBLIC_KEY: '  configured-key  ' }),
    ).toEqual({ ...supabaseEnvironment, VITE_VAPID_PUBLIC_KEY: 'configured-key' })
  })

  it('reports no push key when the deployment does not configure push', () => {
    expect(readVapidPublicKey({ ...supabaseEnvironment, VITE_VAPID_PUBLIC_KEY: '' })).toBeUndefined()
    expect(readVapidPublicKey(supabaseEnvironment)).toBeUndefined()
    expect(
      readVapidPublicKey({ ...supabaseEnvironment, VITE_VAPID_PUBLIC_KEY: 'configured-key' }),
    ).toBe('configured-key')
  })
})
