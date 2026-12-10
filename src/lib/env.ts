import { z } from 'zod'

const optionalVapidPublicKey = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z.string().trim().min(1).optional(),
)

const appEnvironmentSchema = z.object({
  VITE_SUPABASE_URL: z.string().url(),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().trim().min(1),
  VITE_VAPID_PUBLIC_KEY: optionalVapidPublicKey,
})

export type AppEnvironment = z.infer<typeof appEnvironmentSchema>

export function readAppEnvironment(
  environment: unknown = import.meta.env,
): AppEnvironment {
  const parsed = appEnvironmentSchema.safeParse(environment)

  if (!parsed.success) {
    const invalidNames = parsed.error.issues
      .map((issue) => issue.path.join('.'))
      .filter((name) => name.length > 0)
      .join(', ')

    throw new Error(
      `Invalid HomeTeam browser environment configuration: ${invalidNames}. ` +
        'Set the values shown in .env.example and restart the development server.',
    )
  }

  return parsed.data
}

export function readVapidPublicKey(environment: unknown = import.meta.env) {
  return appEnvironmentSchema.parse(environment).VITE_VAPID_PUBLIC_KEY
}
