// Client for the registration API (infra/api). VITE_API_URL is the API Gateway URL; without it the
// dev/preview server's mock answers on /api.
const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '') || '/api'

export type SignupSource = 'inicio' | 'piloto'

export interface Registration {
  email: string
  source: SignupSource
  consent: true
  /** Honeypot: people never see this field, so anything in it means a bot. */
  website: string
  /** Time from first render to submit; bots tend to submit instantly. */
  elapsedMs: number
}

export async function submitRegistration(data: Registration): Promise<void> {
  const res = await fetch(`${API_URL}/registros`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`registration failed: ${res.status}`)
}
