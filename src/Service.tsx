import { useEffect, useState, type FormEvent } from 'react'
import { Plus, ArrowUpRight } from 'lucide-react'
import { lookup } from './products'
import { read, specs, monthly, link } from './pricing'

const panel = 'https://panel.flimando.com/'
const discord = <a href="https://discord.gg/kgJV8tK932">Discord</a>
const email = <a href="mailto:support@flimando.com">support@flimando.com</a>
const questions = [
  [
    'Wie komme ich an meinen Server?',
    <>
      Wähle dein Spiel aus und schick uns eine Anfrage. Wir klären die Ausstattung und den Preis mit
      dir. Nach der Bestellung richten wir deinen Zugang ein.
    </>,
  ],
  [
    'Kann ich meine Welt mitbringen?',
    <>
      Schreib uns, welches Spiel, welche Version und welche Mods du nutzt. Wir klären mit dir, wie
      du deinen Spielstand übertragen kannst.
    </>,
  ],
  [
    'Wie erreiche ich den Support?',
    <>
      Nutze das <a href="/kontakt">Kontaktformular</a> oder erstelle ein Ticket auf {discord}. Der
      reguläre Support ist kostenlos. Prioritäts-Support kostet zusätzlich 5,00 € pro Monat.
    </>,
  ],
  [
    'Wie melde ich mich an?',
    <>
      Mit deinen Zugangsdaten im <a href={panel}>Server-Panel</a>. Für ein neues Konto wende dich
      bitte an uns.
    </>,
  ],
  [
    'Ich habe mein Passwort vergessen. Was jetzt?',
    <>
      Nutze „Passwort vergessen“ auf der <a href={panel}>Anmeldeseite</a>. Wenn das nicht klappt,
      schreib dem Support.
    </>,
  ],
  [
    'Wie lösche ich mein Konto?',
    <>Schreib uns über das Kontaktformular von deiner hinterlegten E-Mail-Adresse.</>,
  ],
  [
    'Wie kann ich bezahlen?',
    <>
      Über PayPal oder Stripe. Deine Zahlungsart kannst du im Konto ändern. Eine Rechnung erhältst
      du auf Anfrage.
    </>,
  ],
  [
    'Wie kann ich euch sonst erreichen?',
    <>
      Du erreichst uns auch per <a href="https://wa.me/491624399190">WhatsApp</a> oder per E-Mail an{' '}
      {email}.
    </>,
  ],
] as const

export function Help({ compact = false }) {
  return (
    <section className="page help">
      <div>
        {compact ? <h2>Fragen?</h2> : <h1>Support</h1>}
        <p>
          Schreib uns über <a href="/kontakt">das Formular</a> oder komm auf {discord}.
        </p>
      </div>
      <div>
        {questions.slice(0, compact ? 3 : questions.length).map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Plus />
            </summary>
            <p>{a}</p>
          </details>
        ))}
        {compact && (
          <a className="more" href="/support">
            Alle Fragen und Antworten
          </a>
        )}
      </div>
    </section>
  )
}

export function Account() {
  useEffect(() => {
    const item = lookup(new URLSearchParams(location.search).get('product'))
    if (item) location.replace('/produkte' + location.search + '#' + item.id)
  }, [])
  return (
    <section className="page">
      <h1>Dein Server</h1>
      <p>Deine bestehenden Server verwaltest du im Panel.</p>
      <div className="actions">
        <a className="button" href={panel}>
          Panel öffnen <ArrowUpRight />
        </a>
        <a href="/produkte">Neuen Server auswählen</a>
      </div>
    </section>
  )
}

export function Contact() {
  const [params, setParams] = useState(new URLSearchParams())
  const [state, status] = useState<'ready' | 'sending' | 'sent' | 'error'>('ready')
  useEffect(() => setParams(new URLSearchParams(location.search)), [])
  const item = lookup(params.get('product'))
  const configuration = item && read(item.id, params)
  const offer = configuration && specs(configuration) + ' für ' + monthly(configuration)
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    status('sending')
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(15000),
      })
      if (!res.ok || (await res.json()).sent !== true) throw new Error()
      status('sent')
      form.reset()
    } catch {
      status('error')
    }
  }
  return (
    <section className="page contact">
      <div>
        <h1>{item ? item.name + ' anfragen' : 'Kontakt'}</h1>
        {item && configuration ? (
          <>
            <p>Richtpreis für {offer}. Deine Anfrage ist unverbindlich.</p>
            <a href={link(item.id, configuration, '/produkte') + '#' + item.id}>
              Ausstattung ändern
            </a>
          </>
        ) : (
          <p>Was möchtest du über deinen Server wissen?</p>
        )}
        <p>
          Du erreichst uns auch per E-Mail an {email} oder auf {discord}.
        </p>
      </div>
      <form key={item?.id} action="/send_message.php" method="post" onSubmit={send}>
        <label>
          Name
          <input name="name" autoComplete="name" required maxLength={100} pattern=".*\S.*" />
        </label>
        <label>
          E-Mail
          <input type="email" name="email" autoComplete="email" required maxLength={254} />
        </label>
        <label>
          Nachricht
          <textarea
            name="message"
            rows={8}
            required
            maxLength={5000}
            defaultValue={
              item
                ? 'Hallo Flimando,\n\nbitte schickt mir ein Angebot für ' +
                  item.name +
                  ' mit ' +
                  offer +
                  '.\n\nWeitere Angaben zu unserer Gruppe und den Mods:\n'
                : ''
            }
          />
        </label>
        <p>
          Wie wir deine Daten verarbeiten, steht im <a href="/datenschutz">Datenschutz</a>.
        </p>
        <button className="button" disabled={state === 'sending'}>
          {item ? 'Anfrage senden' : 'Nachricht senden'}
        </button>
        <div role="status">
          {state === 'sending'
            ? 'Wird gesendet …'
            : state === 'sent'
              ? 'Danke, deine Nachricht wurde versendet.'
              : state === 'error'
                ? 'Versand nicht bestätigt. Deine Eingaben bleiben erhalten. Bitte schreib an support@flimando.com.'
                : ''}
        </div>
      </form>
    </section>
  )
}
