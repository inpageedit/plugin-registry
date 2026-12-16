type Setting = string | boolean
type Settings = Record<string, Setting>
type Validator = (value: unknown) => value is Setting

const isString: Validator = (value): value is string => typeof value === 'string'
const isBoolean: Validator = (value): value is boolean => typeof value === 'boolean'
const oneOf = (...options: string[]): Validator =>
  (value): value is string => typeof value === 'string' && options.includes(value)

// Only built-in settings that do not load code, enable plugins or change sources.
const supported = new Map<string, Validator>([
  ['theme.theme', oneOf('auto', 'light', 'dark', 'site')],
  ['quickEdit.summary', isString],
  ['quickEdit.summaryOldRevision', isString],
  ['quickEdit.minor', isBoolean],
  ['quickEdit.watchlist', oneOf('nochange', 'preferences', 'watch', 'unwatch')],
  ['quickEditUI.floatingWindow', isBoolean],
  ['quickEditUI.outSideClose', isBoolean],
  ['quickEditUI.editFont', isString],
  ['quickDiffUI.layout', oneOf('preferences', 'table', 'inline')],
  ['quickMove.reason', isString],
  ['quickMove.movetalk', isBoolean],
  ['quickMove.movesubpages', isBoolean],
])

const MAX_BYTES = 256 * 1024
export const TTL = 15 * 60 * 1000

export function parseSource(source: string) {
  const url = new URL(source)
  if (url.protocol !== 'https:' || url.username || url.password || url.hash) {
    throw new TypeError('Expected a direct HTTPS URL without credentials or a fragment')
  }
  return url
}

export function parseSettings(input: unknown): Settings {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('Expected a JSON object')
  }
  const settings: Settings = {}
  for (const [key, value] of Object.entries(input)) {
    const validate = supported.get(key)
    if (!validate) continue
    if (!validate(value)) throw new TypeError('Invalid value for a supported preference')
    settings[key] = value
  }
  return settings
}

export function groupSettings(settings: Settings) {
  const groups = new Map<string, Settings>()
  for (const [key, value] of Object.entries(settings)) {
    const dot = key.indexOf('.')
    const namespace = key.slice(0, dot)
    const values = groups.get(namespace) ?? {}
    values[key.slice(dot + 1)] = value
    groups.set(namespace, values)
  }
  return groups
}

export async function fetchSettings(url: URL, signal: AbortSignal) {
  const response = await fetch(url.href, {
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    cache: 'no-cache',
    signal: AbortSignal.any([signal, AbortSignal.timeout(2500)]),
  })
  if (!response.ok) throw new Error('Remote preferences request failed')
  const reader = response.body?.getReader()
  if (!reader) throw new TypeError('Missing response body')
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let count = 0
  const parts: string[] = []
  try {
    for (;;) {
      const chunk = await reader.read()
      if (chunk.done) break
      count += chunk.value.byteLength
      if (count > MAX_BYTES) throw new RangeError('Remote preferences response is too large')
      parts.push(decoder.decode(chunk.value, { stream: true }))
    }
    parts.push(decoder.decode())
    return parseSettings(JSON.parse(parts.join('')))
  } catch (error) {
    void reader.cancel().catch(() => {})
    throw error
  } finally {
    reader.releaseLock()
  }
}
