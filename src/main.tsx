import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { ViteReactSSG, Head, type RouteRecord } from 'vite-react-ssg'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Storefront } from './Storefront'
import { Contact, Help, Account } from './Service'
import { useMotion } from './motion'
import './styles.css'

function Brand() {
  return (
    <a className="brand" href="/" aria-label="Flimando Startseite">
      <svg viewBox="0 0 50 46" aria-hidden="true" fill="currentColor">
        <circle cx="10" cy="10" r="8" />
        <circle cx="40" cy="10" r="8" />
        <path d="M5 24C5 -3 45 -3 45 24Q45 33 25 33T5 24" />
        <g fill="var(--navy)">
          <ellipse cx="16" cy="20" rx="5" ry="6" />
          <ellipse cx="34" cy="20" rx="5" ry="6" />
          <path d="M21 25h8l-4 4z" />
        </g>
        <circle cx="17" cy="19" r="1.6" />
        <circle cx="33" cy="19" r="1.6" />
        <path fillRule="evenodd" d="M3 34h44v10H3zM7 38v2h20v-2zm31 0v3h4v-3z" />
      </svg>
      flimando
    </a>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const menu = useRef<HTMLButtonElement>(null)
  const { pathname, search } = useLocation()
  const atHome = ['/', '/index', '/index.html'].includes(pathname)
  function destination(url: string) {
    if (atHome && url === '/#ablauf') return '#ablauf'
    if (atHome && url === '/produkte' && new URLSearchParams(search).has('product'))
      return url + search
    return url
  }
  useEffect(() => {
    if (!open) return
    function close(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        menu.current?.focus()
      }
    }
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
    }
  }, [open])
  return (
    <header ref={header}>
      <Brand />
      <button
        ref={menu}
        className="menu js-only"
        aria-expanded={open}
        aria-controls="nav"
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Menü schließen' : 'Menü öffnen'}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav id="nav" aria-label="Hauptnavigation" onClick={() => setOpen(false)}>
        {Object.entries({
          '/produkte': 'Gameserver',
          '/#ablauf': 'So geht’s',
          '/support': 'Support',
          '/kontakt': 'Kontakt',
        }).map(([url, label]) => (
          <a
            key={url}
            href={destination(url)}
            aria-current={pathname.replace('.html', '') === url ? 'page' : undefined}
          >
            {label}
          </a>
        ))}
      </nav>
      <a className="panel" href="https://panel.flimando.com/">
        Panel <ArrowUpRight />
      </a>
    </header>
  )
}

function Footer() {
  return (
    <footer>
      <div>
        <Brand />
        <p>
          Flimando Gamehosting ist eine Marke von <a href="https://mndo.dev/">Mando Developing</a>.
        </p>
      </div>
      <div>
        <a href="/produkte">Alle Server</a>
        <a href="/dashboard">Benutzerbereich</a>
        <a href="/support">Support & FAQ</a>
        <a href="/kontakt">Kontakt</a>
      </div>
      <div>
        <a href="https://discord.gg/kgJV8tK932">Discord</a>
        <a href="https://de.trustpilot.com/review/flimando.com">Trustpilot</a>
        <a href="https://twitter.com/flimando_dach">X / Twitter</a>
      </div>
      <div>
        <a href="/impressum">Impressum</a>
        <a href="/datenschutz">Datenschutz</a>
        <a href="/agb">AGB</a>
        <a href="/security-acknowledgements">Security</a>
      </div>
    </footer>
  )
}

function Page({
  path,
  title,
  description,
  children,
}: {
  path: string
  title: string
  description: string
  children: ReactNode
}) {
  useMotion()
  return (
    <>
      <Head>
        <title>{title} | Flimando Gamehosting</title>
        <meta name="description" content={description} />
        {path === '404' || path === 'dashboard' ? (
          <meta name="robots" content="noindex" />
        ) : (
          <link rel="canonical" href={'https://www.flimando.com/' + path} />
        )}
      </Head>
      <a className="skip" href="#main">
        Zum Inhalt
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  )
}

const pages: RouteRecord[] = []
function add(path: string, title: string, description: string, children: ReactNode) {
  const element = <Page {...{ path, title, description }}>{children}</Page>
  for (const alias of path ? [path, path + '.html'] : ['', 'index', 'index.html'])
    pages.push({ path: '/' + alias, element })
}
add(
  '',
  'Gameserver für deine Crew',
  'Spiel wählen, Leistung anpassen und den monatlichen Richtpreis für euren Gameserver berechnen.',
  <Storefront />,
)
add(
  'produkte',
  'Alle Server',
  'Vergleiche die Ausstattung unserer Gameserver, Sprachserver und Hosting-Angebote.',
  <Storefront all />,
)
add(
  'kontakt',
  'Kontakt',
  'Fragen zu eurem Server oder ein Angebot für eure Gruppe? Schreib dem Team von Flimando.',
  <Contact />,
)
add('support', 'Support & FAQ', 'Hilfe zu Spielständen, Panel, Konto und Zahlung.', <Help />)
add('dashboard', 'Benutzerbereich', 'Verwalte deine Server im Panel.', <Account />)
const files = import.meta.glob<string>('./legal/*.html', {
  eager: true,
  query: '?raw',
  import: 'default',
})
for (const [path, title] of Object.entries({
  agb: 'Allgemeine Geschäftsbedingungen',
  impressum: 'Impressum',
  datenschutz: 'Datenschutz',
  'security-acknowledgements': 'Sicherheitsdanksagungen',
})) {
  add(
    path,
    title,
    title + ' von Flimando Gamehosting.',
    <article
      className="document"
      dangerouslySetInnerHTML={{ __html: files['./legal/' + path + '.html'] }}
    />,
  )
}
add(
  '404',
  'Seite nicht gefunden',
  'Diese Seite wurde nicht gefunden.',
  <section className="page missing">
    <h1>404</h1>
    <p>Diese Seite ist nicht erreichbar. Hier geht’s zurück zu den Servern.</p>
    <a className="button" href="/">
      Zur Startseite
    </a>
  </section>,
)
pages.push({ path: '*', element: pages.find((p) => p.path === '/404')!.element })
export const createRoot = ViteReactSSG({ routes: pages })
