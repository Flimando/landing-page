// Orthographic drawing units shared by the printed plan and the WebGL model.
export const width = 406,
  depth = 270,
  height = 54,
  pitch = 0.385,
  yaw = -0.58,
  spacing = 65
export const navy = '#092047',
  blue = '#143664',
  paper = '#e0edff',
  orange = '#ff802e'
export const levels = [0, 1, 2, 3]
export const levelY = (i: number) => (1.5 - i) * spacing
export function project(x: number, y: number, z: number, angle = yaw, tilt = pitch) {
  const side = Math.sin(angle) * x - Math.cos(angle) * z
  return [
    320 + x * Math.cos(angle) + z * Math.sin(angle),
    344 - y * Math.cos(tilt) - side * Math.sin(tilt),
  ]
}
export function matrix(x: number, y: number, z: number, face: 'top' | 'front' | 'side') {
  const [u, v] = project(x, y, z)
  const [a, b] = face === 'side' ? project(x, y, z - 1) : project(x + 1, y, z)
  const [c, d] = face === 'top' ? project(x, y, z + 1) : project(x, y - 1, z)
  return 'matrix(' + [a - u, b - v, c - u, d - v, u, v].map((n) => n.toFixed(5)).join(' ') + ')'
}

// Only fixed drawing data and catalog names are interpolated in these plates.
const repeat = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join('')
const rect = (x: number, y: number, w: number, h: number, fill = navy, r = 1) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  fill +
  '"/>'
const circle = (x: number, y: number, r: number, fill = navy) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>'
const screw = (x: number, y: number) =>
  circle(x, y, 3.2) + '<path d="M' + (x - 1.6) + ' ' + (y + 1.6) + 'l3.2 -3.2"/>'
const vents = (x: number, y: number, n: number, h: number) =>
  repeat(n, (i) => rect(x + i * 5.5, y, 2, h, paper))
const drive = (x: number) =>
  rect(x, 8, 77, 38, blue, 3) +
  rect(x + 4, 12, 69, 30) +
  vents(x + 10, 18, 8, 18) +
  rect(x + 59, 18, 8, 11, blue) +
  rect(x + 59, 34, 8, 2, orange)
const port = (i: number) =>
  '<g transform="translate(' +
  (24 + 32 * i) +
  ' 0)">' +
  rect(0, 17, 27, 22) +
  rect(4, 21, 19, 13, blue) +
  rect(2, 10, 7, 2, orange) +
  repeat(5, (k) => rect(6 + k * 3, 23, 1, 3, paper)) +
  '</g>'
const plate = (w: number, h: number, fill: string, content: string) =>
  '<g fill="none" stroke="' +
  paper +
  '" stroke-width="1.25">' +
  rect(0, 0, w, h, fill, 0) +
  content +
  '</g>'
export const top = plate(
  width,
  depth,
  blue,
  rect(9, 9, width - 18, depth - 18, 'none') +
    [20, 386].map((x) => screw(x, 20) + screw(x, 250)).join('') +
    repeat(3, (i) => vents(42, 35 + i * 72, 26, 54)) +
    '<path stroke-dasharray="6 6" d="M210 32h158v206H210z M221 43h136v184H221z"/>' +
    rect(253, 143, 84, 38) +
    repeat(14, (i) => rect(260 + 5 * i, 150, i % 2 ? 1 : 2, 24, paper)),
)
export const side = plate(
  depth,
  height,
  navy,
  rect(6, 5, 258, 44, 'none') +
    repeat(3, (i) => vents(21 + i * 80, 14, 13, 26)) +
    screw(13, 11) +
    screw(256, 43),
)
export function front(i: number, name: string) {
  const label = name.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  const slots = [
    drive(24) +
      drive(106) +
      rect(192, 8, 150, 38, orange, 3) +
      '<text stroke="none" fill="' +
      navy +
      '" font-size="' +
      (name.length > 13 ? 14 : 18) +
      '" font-weight="bold" font-family="sans-serif" text-anchor="middle" x="267" y="33">' +
      label +
      '</text>',
    repeat(10, port),
    repeat(4, (k) => drive(24 + k * 82)),
    vents(24, 14, 25, 26) +
      vents(172, 14, 22, 26) +
      rect(306, 12, 34, 30) +
      circle(323, 27, 8, orange),
  ]
  return plate(
    width,
    height,
    blue,
    rect(5, 4, 396, 46) +
      slots[i] +
      [0, 391]
        .map((x) => rect(x, 7, 15, 40, blue, 2) + screw(x + 7.5, 15) + screw(x + 7.5, 39))
        .join('') +
      circle(367, 27, 15) +
      circle(367, 27, 10, i === 0 ? orange : blue) +
      '<path d="M367 18v9" stroke-width="3"/>',
  )
}
