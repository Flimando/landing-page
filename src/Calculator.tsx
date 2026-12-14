import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import {
  packages,
  resources,
  priorityFee,
  total,
  valid,
  euro,
  initial,
  type Config,
} from './pricing'
import type { Product } from './products'

type Props = { product: Product; config: Config; close: (next?: Config) => void }

export function Calculator({ product, config, close }: Props) {
  const [draft, set] = useState(config)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog aria-labelledby="calc" ref={dialog} onCancel={() => close()} data-lenis-prevent>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (valid(draft)) close(draft)
        }}
      >
        <div className="row">
          <h2 id="calc">{product.name} konfigurieren</h2>
          <button type="button" aria-label="Schließen" onClick={() => close()}>
            <X />
          </button>
        </div>
        <p>Wähle ein Paket oder passe die Werte an. Panel und 1 TB Traffic sind inklusive.</p>
        <div className="plans">
          {Object.entries(packages).map(([name, value]) => (
            <button
              key={name}
              type="button"
              aria-pressed={resources.every((r) => value[r.key] === draft[r.key])}
              onClick={() => set({ ...value, priority: draft.priority })}
            >
              {name}
              <small>{euro(total(value))}</small>
            </button>
          ))}
        </div>
        {resources.map(({ key, label, cents, unit, max, step }) => (
          <label key={key} className="resource">
            <span>
              {label}
              <small>
                {euro(cents)} je {unit}
              </small>
            </span>
            <input
              aria-label={label}
              required
              name={key}
              type="number"
              inputMode="numeric"
              min={step}
              step={step}
              max={max}
              value={Number.isNaN(draft[key]) ? '' : draft[key]}
              onChange={(e) => set({ ...draft, [key]: e.target.valueAsNumber })}
            />
            <span>
              {draft[key] >= step && draft[key] <= max && draft[key] % step === 0
                ? euro(cents * draft[key])
                : '–'}
            </span>
          </label>
        ))}
        <label className="priority">
          <input
            type="checkbox"
            checked={draft.priority}
            onChange={(e) => set({ ...draft, priority: e.target.checked })}
          />
          Prioritäts-Support <span>+ {euro(priorityFee)}</span>
        </label>
        <div className="row total">
          Richtpreis pro Monat <output>{valid(draft) ? euro(total(draft)) : 'Werte prüfen'}</output>
        </div>
        <div className="actions">
          <button className="button">Auswahl übernehmen</button>
          <button type="button" className="plain" onClick={() => set(initial(product.id))}>
            Zurücksetzen
          </button>
        </div>
      </form>
    </dialog>
  )
}
