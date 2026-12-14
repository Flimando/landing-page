import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Factory,
  Headset,
  Radiation,
  Crosshair,
  LayoutGrid,
  Search,
  ChevronDown,
  Plus,
  SlidersHorizontal,
} from 'lucide-react'
import { products, lookup, type Product } from './products'
import { initial, link, read, monthly, specs, type Config } from './pricing'
import { Calculator } from './Calculator'
import { Help } from './Service'
import { Rack } from './Rack'

const quick = [Box, Factory, Headset, Radiation, Crosshair]
const featured = products.slice(0, quick.length)
const normalize = (text: string) => text.toLowerCase().replace(/[-\s]/g, '')

function Journey() {
  return (
    <section className="walk" id="ablauf">
      <div>
        <h2>
          Vom Klick
          <br />
          ins Spiel
        </h2>
        <a href="#server">Direkt zur Auswahl</a>
      </div>
      <ol>
        <li>
          <h3>Spiel aussuchen</h3>
          <p>
            Wähle euer Spiel. Du siehst sofort, was die vorgeschlagene Ausstattung im Monat kostet.
          </p>
        </li>
        <li>
          <h3>Server anfragen</h3>
          <p>
            Sag uns, wie viele ihr seid und welche Mods ihr braucht. Wir stimmen Leistung und Preis
            mit dir ab.
          </p>
        </li>
        <li>
          <h3>Crew einladen</h3>
          <p>
            Nach der Bestellung richten wir euren Server ein. Du verwaltest ihn im Panel und gibst
            die Adresse an deine Crew weiter.
          </p>
        </li>
      </ol>
      <span className="feed" aria-hidden="true" />
    </section>
  )
}

export function Storefront({ all = false }: { all?: boolean }) {
  const navigate = useNavigate()
  const [game, select] = useState<Product>(products[0])
  const [drafts, setDrafts] = useState<Record<string, Config>>({})
  const [editing, edit] = useState<Product>()
  const [query, filter] = useState('')
  const config = (item: Product) => drafts[item.id] ?? initial(item.id)
  const choice = config(game)
  const catalog = all ? products : featured
  const results = catalog.filter((item) => normalize(item.name).includes(normalize(query)))
  const full = link(game.id, choice, '/produkte')
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const item = lookup(params.get('product'))
    if (item) {
      select(item)
      setDrafts({ [item.id]: read(item.id, params) })
      if (all && !location.hash) {
        const row = document.getElementById(item.id) as HTMLDetailsElement
        row.open = true
      }
    }
    function open() {
      const target = lookup(location.hash.slice(1))
      if (!target) return
      const row = document.getElementById(target.id) as HTMLDetailsElement | null
      if (row) {
        row.open = true
        select(target)
        row.querySelector('summary')?.focus({ preventScroll: true })
        row.scrollIntoView()
      }
    }
    open()
    window.addEventListener('hashchange', open)
    return () => window.removeEventListener('hashchange', open)
  }, [])
  function choose(item: Product, next = config(item)) {
    select(item)
    navigate(link(item.id, next, location.pathname) + (all ? '#' + item.id : ''), {
      replace: true,
      preventScrollReset: true,
    })
  }
  const adjust = (item: Product) => (
    <button type="button" className="plain js-only" onClick={() => edit(item)}>
      <SlidersHorizontal />
      Preis anpassen
    </button>
  )
  return (
    <>
      {!all && (
        <>
          <div className="sheet">
            <div aria-hidden="true" className="coords">
              {[...'ABCDEFGHIJKL'].map((letter) => (
                <span key={letter}>{letter}</span>
              ))}
            </div>
            <section className="hero">
              <div className="copy">
                <h1>
                  Euer eigener
                  <br />
                  Gameserver
                </h1>
                <p>
                  Ihr bringt die Crew mit. Wir richten euren Server ein, passend zu eurer Gruppe und
                  euren Mods.
                </p>
                <div className="picker js-only">
                  <div className="choice" data-long={game.name.length > 13}>
                    <label>
                      <select
                        aria-label="Spiel oder Dienst auswählen"
                        value={game.id}
                        onChange={(e) => choose(lookup(e.target.value)!)}
                      >
                        {products.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown />
                    </label>
                    <output aria-label="Richtpreis">{monthly(choice)}</output>
                  </div>
                  <div className="specs">{specs(choice)}</div>
                  <div className="actions">
                    <a className="button" href={link(game.id, choice)}>
                      Server anfragen
                    </a>
                    {adjust(game)}
                  </div>
                </div>
                <noscript>
                  <a className="button" href="/produkte">
                    Alle Server ansehen
                  </a>
                </noscript>
              </div>
              <Rack product={game} index={products.indexOf(game)} />
            </section>
            <div className="quick js-only" role="group" aria-label="Schnellauswahl">
              {featured.map((item, i) => {
                const Icon = quick[i]
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      choose(item)
                      const picker = document.querySelector('.picker')!
                      if (picker.getBoundingClientRect().top < 0)
                        picker.scrollIntoView({
                          block: 'center',
                          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                            ? 'instant'
                            : 'smooth',
                        })
                    }}
                    aria-pressed={game === item}
                  >
                    <Icon />
                    {item.name}
                  </button>
                )
              })}
              <a href={full}>
                <LayoutGrid />
                Alle Server
              </a>
              <span className="patch" aria-hidden="true" />
            </div>
          </div>
          <Journey />
        </>
      )}
      <section className="catalog" id="server">
        {all ? (
          <>
            <h1>Alle Server</h1>
            <p>
              Die monatlichen Richtpreise beziehen sich auf die angezeigte Ausstattung. Passe sie
              für eure Gruppe an.
            </p>
            <label className="search js-only">
              <Search />
              <input
                type="search"
                aria-label="Spiel oder Dienst suchen"
                placeholder="Spiel oder Dienst suchen"
                value={query}
                onChange={(e) => filter(e.target.value)}
              />
            </label>
            <span role="status">
              {query &&
                (results.length
                  ? results.length + ' von ' + products.length + ' Angeboten'
                  : 'Kein Treffer. Probiere einen kürzeren Namen oder frag uns direkt.')}
            </span>
          </>
        ) : (
          <h2>Server wählen</h2>
        )}
        {results.map((item) => (
          <details key={item.id} id={item.id}>
            <summary>
              <span>{item.name}</span>
              <small>{monthly(config(item))}</small>
              <Plus />
            </summary>
            <div>
              <p>{item.description}</p>
              <p>{specs(config(item))}</p>
              <div className="actions">
                <a className="button" href={link(item.id, config(item))}>
                  {item.name} anfragen
                </a>
                {adjust(item)}
              </div>
            </div>
          </details>
        ))}
        <a className="more" href={all ? '/kontakt' : full}>
          {all ? 'Dein Spiel fehlt? Schreib uns' : 'Alle 12 Angebote ansehen'}
        </a>
      </section>
      {!all && <Help compact />}
      {editing && (
        <Calculator
          product={editing}
          config={config(editing)}
          close={(next) => {
            if (next) {
              setDrafts({ ...drafts, [editing.id]: next })
              choose(editing, next)
            }
            edit(undefined)
          }}
        />
      )}
    </>
  )
}
