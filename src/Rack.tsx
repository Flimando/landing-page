import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { gsap } from 'gsap'
import {
  width,
  depth,
  height,
  navy,
  blue,
  orange,
  paper,
  front,
  top,
  side,
  levels,
  levelY,
  matrix,
  pitch,
  yaw,
  project,
} from './chassis'
import type { Product } from './products'

const Scene = lazy(() => import('./Scene'))
class Fallback extends Component<{ children: ReactNode; onError: () => void }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
function Print({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 640 600" className="print">
      {[...levels].reverse().map((i) => {
        const y = levelY(i) + height / 2
        return (
          <g key={i}>
            <g
              transform={matrix(-width / 2, y, -depth / 2, 'top')}
              dangerouslySetInnerHTML={{ __html: top }}
            />
            <g
              transform={matrix(width / 2, y, depth / 2, 'side')}
              dangerouslySetInnerHTML={{ __html: side }}
            />
            <g
              transform={matrix(-width / 2, y, depth / 2, 'front')}
              dangerouslySetInnerHTML={{ __html: front(i, name) }}
            />
          </g>
        )
      })}
    </svg>
  )
}

const outline =
  'M-65 -61C-113 -83 -139 -47 -150 17C-165 99 -128 110 -88 67L-64 42Q-57 39 -45 39H45Q57 39 64 42L88 67C128 110 165 99 150 17C139 -47 113 -83 65 -61Z'
function Controller() {
  return (
    <g
      transform="translate(317 121) rotate(14) skewX(-5) scale(1 .89)"
      stroke={navy}
      strokeWidth="3"
      fill={orange}
    >
      <path
        d="M-119 -42Q-114 -78 -64 -69L-55 -48M119 -42Q114 -78 64 -69L55 -48"
        fill={navy}
        stroke={orange}
      />
      {[22, 18, 14, 10, 6, 2, 0].map((y) => (
        <path key={y} d={outline} transform={'translate(0 ' + y + ')'} />
      ))}
      <path d="M-142 27Q-149 98 -108 67M142 27Q149 98 108 67" strokeWidth="1.5" fill="none" />
      <path d="M-96 -40h20v21h21V1h-21v21h-20V1h-21v-20h21z" fill={navy} />
      <path d="M-44 -52h88l-9 37h-70Z" fill="none" strokeWidth="2" />
      <path d="M-9 -32h18m-9 -9v18" strokeWidth="4" strokeLinecap="round" />
      {[
        [88, -36],
        [64, -12],
        [112, -12],
        [88, 12],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={11} fill={navy} />
          <circle cx={x} cy={y - 3} r={7.8} fill={navy} stroke={orange} strokeWidth="1.3" />
        </g>
      ))}
      {[-36, 36].map((x) => (
        <g key={x}>
          <circle cx={x} cy={21} r={21} />
          <circle cx={x} cy={18} r={16} fill={navy} />
          <circle cx={x} cy={13} r={13} stroke={orange} strokeWidth="1.3" fill={navy} />
        </g>
      ))}
      <path d="M-6 10h12m-12 8h12" strokeLinecap="round" />
    </g>
  )
}

function wires(index: number, angle = yaw, tilt = pitch, spread = 0) {
  const socket = (i: number) =>
    project(-width / 2 + 37 + 32 * i, levelY(1) * (1 + spread), depth / 2, angle, tilt)
  const [x, y] = socket(index % 5)
  const [a, b] = socket(6 + (index % 4))
  return {
    input:
      'M335 74V54Q335 20 295 20H188Q154 20 154 54V79Q154 107 124 107H78Q36 107 36 151V' +
      (y - 42) +
      'Q36 ' +
      y +
      ' 78 ' +
      y +
      'H' +
      x,
    output: 'M' + a + ' ' + b + 'v40q0 26 26 26H564Q605 ' + (b + 66) + ' 605 ' + (b + 107) + 'V600',
    x,
    y,
    a,
    b,
  }
}

export function Rack({ product, index }: { product: Product; index: number }) {
  const frame = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [ready, setReady] = useState(false)
  const selected = useRef(index)
  const last = useRef([yaw, pitch, 0])
  const draw = useCallback((angle: number, tilt: number, spread: number) => {
    const el = frame.current
    if (!el) return
    last.current = [angle, tilt, spread]
    const { input, output, x, y, a, b } = wires(selected.current, angle, tilt, spread)
    el.querySelector('#lead-in')?.setAttribute('d', input)
    el.querySelector('#lead-out')?.setAttribute('d', output)
    el.querySelector('#plug-in')?.setAttribute('transform', 'translate(' + x + ' ' + y + ')')
    el.querySelector('#plug-out')?.setAttribute('transform', 'translate(' + a + ' ' + b + ')')
  }, [])
  const onDraw = useCallback(
    (angle: number, tilt: number, spread: number) => {
      draw(angle, tilt, spread)
      setReady(true)
    },
    [draw],
  )
  const lost = useCallback(() => {
    setEnabled(false)
    setReady(false)
    draw(yaw, pitch, 0)
  }, [draw])
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    function enable() {
      if (media.matches) {
        lost()
        return
      }
      const context = document.createElement('canvas').getContext('webgl2')
      if (context && context.getExtension('EXT_color_buffer_float')) setEnabled(true)
      context?.getExtension('WEBGL_lose_context')?.loseContext()
    }
    enable()
    media.addEventListener('change', enable)
    return () => media.removeEventListener('change', enable)
  }, [lost])
  useEffect(() => {
    selected.current = index
    draw(last.current[0], last.current[1], last.current[2])
    const media = gsap.matchMedia()
    media.add(
      '(prefers-reduced-motion: no-preference)',
      () => {
        const timeline = gsap.timeline()
        timeline
          .fromTo(
            '.in-pulse',
            { strokeDashoffset: 40 },
            { strokeDashoffset: -1000, duration: 0.64, ease: 'none' },
          )
          .fromTo(
            '.out-pulse',
            { strokeDashoffset: 40 },
            { strokeDashoffset: -1000, duration: 0.48, ease: 'none' },
          )
      },
      frame,
    )
    return () => media.revert()
  }, [draw, index])
  const { input, output, x, y, a, b } = wires(index)
  return (
    <div ref={frame} className="rack" aria-hidden="true">
      <svg viewBox="0 0 640 600" fill="none" stroke={paper} opacity=".58">
        <path
          strokeDasharray="5 6"
          d="M77 155V526M416 201V583M563 127V501M50 222L263 92L593 174M48 474L417 564L588 466"
        />
        <path d="M68 481l-12 9m341 72 12-10M62 485l138 33m78 19 125 20m32 3 143-84m-150 79 15 10m129-95 12 10" />
        <text
          x="0"
          y="0"
          transform="translate(208 527) rotate(12)"
          stroke="none"
          fill={paper}
          fontSize="16"
        >
          19 Zoll
        </text>
      </svg>
      {!ready && <Print name={product.name} />}
      {enabled && (
        <Fallback onError={lost}>
          <Suspense fallback={null}>
            <Scene name={product.name} frame={frame} onDraw={onDraw} onLost={lost} />
          </Suspense>
        </Fallback>
      )}
      <svg viewBox="0 0 640 600" fill="none" strokeLinejoin="round">
        <defs>
          <path id="lead-in" d={input} pathLength="1000" />
          <path id="lead-out" d={output} pathLength="1000" />
        </defs>
        {['in', 'out'].map((id) => (
          <g key={id}>
            <use href={'#lead-' + id} stroke={navy} strokeWidth="12" />
            <use href={'#lead-' + id} stroke={orange} strokeWidth="7" />
            <use
              href={'#lead-' + id}
              className={id + '-pulse'}
              stroke={paper}
              strokeDasharray="40 1100"
              strokeDashoffset="40"
              strokeWidth="7"
            />
          </g>
        ))}
        <g fill={orange} stroke={navy} strokeWidth="2">
          {[
            [x, y],
            [a, b],
          ].map(([u, v], i) => (
            <g id={i ? 'plug-out' : 'plug-in'} key={i} transform={'translate(' + u + ' ' + v + ')'}>
              <path d="M-12 -11l24 5v17l-24 -5z" />
              <path d="M-6 -5l12 3v6l-12 -3z" fill={blue} />
            </g>
          ))}
        </g>
        <Controller />
      </svg>
    </div>
  )
}
