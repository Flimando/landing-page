type Hardware = { cores: number; ram: number; ssd: number }
export type Config = Hardware & { priority: boolean }
// Monthly rates in cents. Customer links carry resources, never a trusted total.

export const resources = [
  {
    key: 'cores',
    label: 'vCores',
    unit: 'vCore',
    cents: 200,
    max: 128,
    step: 1,
  },
  {
    key: 'ram',
    label: 'RAM in GB',
    unit: 'GB RAM',
    cents: 90,
    max: 1024,
    step: 1,
  },
  {
    key: 'ssd',
    label: 'SSD in GB',
    unit: 'GB SSD',
    cents: 10,
    max: 10000,
    step: 10,
  },
] as const
export const priorityFee = 500
export const packages = {
  Starter: { cores: 2, ram: 4, ssd: 20 },
  Standard: { cores: 4, ram: 8, ssd: 50 },
  Premium: { cores: 8, ram: 16, ssd: 100 },
}
const presets: Record<string, Hardware> = {
  minecraft: packages.Standard,
  satisfactory: packages.Standard,
  teamspeak: packages.Starter,
  coding: packages.Starter,
  'gta-server': { ...packages.Standard, ssd: 40 },
  // No game-specific preset in the former catalog.
  'asseto-corsa': packages.Standard,
  'the-forest': packages.Standard,
}
const defaultGame = { ...packages.Standard, ssd: 20 }
export const initial = (id: string): Config => ({
  ...(presets[id] ?? defaultGame),
  priority: false,
})
export const valid = (config: Hardware) =>
  resources.every(
    ({ key, max, step }) =>
      Number.isInteger(config[key]) &&
      config[key] >= step &&
      config[key] <= max &&
      config[key] % step === 0,
  )
export const total = (config: Hardware & { priority?: boolean }) =>
  resources.reduce((sum, r) => sum + config[r.key] * r.cents, config.priority ? priorityFee : 0)
const currency = new Intl.NumberFormat('de-DE', {
  style: 'currency',
  currency: 'EUR',
})
export const euro = (cents: number) => currency.format(cents / 100)
export const monthly = (config: Config) => euro(total(config)) + ' / Monat'
export const specs = (c: Config) =>
  [
    c.cores + (c.cores === 1 ? ' vCore' : ' vCores'),
    c.ram + ' GB RAM',
    c.ssd + ' GB SSD',
    ...(c.priority ? ['Prioritäts-Support'] : []),
  ].join(', ')
export function read(id: string, params: URLSearchParams) {
  const config = { ...initial(id), priority: params.get('priority') === '1' }
  for (const { key } of resources) config[key] = Number(params.get(key))
  return valid(config) ? config : initial(id)
}
export function link(id: string, c: Config, path = '/kontakt') {
  return (
    path +
    '?' +
    new URLSearchParams({
      product: id,
      cores: String(c.cores),
      ram: String(c.ram),
      ssd: String(c.ssd),
      priority: c.priority ? '1' : '0',
    })
  )
}
