export const products = [
  {
    id: 'minecraft',
    name: 'Minecraft',
    description:
      'Unbegrenzte Slots und FTP-Zugang. Sag uns, welche Version und welche Mods ihr spielen wollt.',
  },
  {
    id: 'satisfactory',
    name: 'Satisfactory',
    description: 'Automatische Backups und Mod-Unterstützung für eure gemeinsame Fabrik.',
  },
  {
    id: 'teamspeak',
    name: 'TeamSpeak',
    description:
      'Ein eigener Sprachserver für eure Gruppe. Wie viele Leute sollen gleichzeitig im Channel sein?',
  },
  {
    id: 'rust-autowipe',
    name: 'Rust',
    description:
      'Automatische Backups für eure Welt. Gib bei der Anfrage euren gewünschten Wipe-Rhythmus an.',
  },
  {
    id: 'counter-strike-2',
    name: 'Counter-Strike 2',
    description: 'Integrierter Voicechat und automatische Backups für Trainings und Matches.',
  },
  {
    id: 'gta-server',
    name: 'GTA 5 RP',
    description: 'Automatische Backups für eure Rollenspiel-Community.',
  },
  {
    id: 'asseto-corsa',
    name: 'Assetto Corsa',
    description: 'Plane eure nächste Rennserie mit eigenen Strecken und Fahrzeugmods.',
  },
  {
    id: 'palworld',
    name: 'Palworld',
    description: 'Spielt gemeinsam auf eurer eigenen Insel und baut eure Basis aus.',
  },
  {
    id: 'redm',
    name: 'RedM',
    description: 'Automatische Backups für euren RP-Server.',
  },
  {
    id: 'sons-of-the-forest',
    name: 'Sons of the Forest',
    description: 'Automatische Backups für euren Koop-Spielstand.',
  },
  {
    id: 'the-forest',
    name: 'The Forest',
    description: 'Automatische Backups für eure Insel.',
  },
  {
    id: 'coding',
    name: 'Coding',
    description:
      'Hosting für eigene Projekte mit Python, JavaScript oder Java. Automatische Backups.',
  },
] as const

export type Product = (typeof products)[number]
export function lookup(slug: string | null) {
  return products.find((item) => item.id === slug)
}
