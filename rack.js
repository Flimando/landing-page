// Orthographic projection. Each chassis has its own front, lid and side.
const scene = document.querySelector("#rack");
const repeat = (count, draw) =>
  Array.from({ length: count }, (_, i) => draw(i)).join("");
const rect = (x, y, w, h, fill = "var(--navy)", r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}"/>`;
const dot = (x, y, r, fill = "none") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const orange = "var(--signal)";
const blue = "var(--blue)";
const vent = (x, y, n) =>
  repeat(n, (i) => rect(x + i * 5, y, 2, 19, "currentColor", 1));
const drive = (x) => `<g transform="translate(${x} 8)">
  ${rect(0, 0, 58, 39, blue, 3)}${rect(4, 4, 50, 31, "var(--navy)", 2)}
  ${vent(10, 9, 6)}${rect(42, 9, 6, 13, blue)}<path d="M42 28h6" stroke="${orange}" stroke-width="3"/></g>`;
function unit(i) {
  const panel = [
    repeat(2, (k) => drive(10 + k * 63)) +
      vent(146, 18, 14) +
      rect(228, 17, 28, 21) +
      rect(232, 22, 20, 11, orange),
    repeat(
      8,
      (k) =>
        rect(12 + k * 30, 15, 25, 24) +
        rect(16 + k * 30, 21, 17, 12, blue) +
        rect(18 + k * 30, 10, 7, 2, orange),
    ),
    repeat(4, (k) => drive(10 + k * 63)),
    vent(14, 17, 20) +
      vent(126, 17, 18) +
      rect(228, 13, 28, 29) +
      dot(242, 27, 8, orange),
  ][i];
  return `<g class="unit" style="--i:${i}" transform="translate(70 ${195 + 69 * i})">
    <g transform="matrix(1 .31 1 -.55 0 0)">
      ${rect(0, 0, 316, 164, blue)}${rect(8, 8, 300, 148, "none")}
      ${repeat(2, (j) => repeat(19, (k) => rect(25 + k * 6, 27 + j * 59, 2, 38, "none", 1)))}
      ${[16, 300].map((x) => dot(x, 16, 3) + dot(x, 148, 3)).join("")}
      <path d="M152 19h144v126H152z M165 29h118v105H165z" stroke-dasharray="5 5"/>
    </g>
    <g transform="matrix(1 -.55 0 1 316 97.96)">
      ${rect(0, 0, 164, 56)}${rect(5, 5, 154, 46, "none")}
      ${repeat(2, (j) => vent(18 + j * 69, 17, 12))}${dot(10, 10, 2)}${dot(153, 45, 2)}
    </g>
    <g transform="skewY(17.223)">
      ${rect(0, 0, 316, 56, blue)}${rect(4, 4, 308, 48)}${panel}
      ${dot(287, 27, 14)}${dot(287, 27, 9, i === 0 ? orange : blue)}
      <path d="M287 20v7" stroke-width="3"/>
      ${[0, 306].map((x) => rect(x - 6, 9, 12, 38, blue, 2) + dot(x, 16, 2) + dot(x, 39, 2)).join("")}
    </g></g>`;
}

const pad =
  "M-46 -54 C-89 -78 -114 -43 -122 28 C-130 84 -98 92 -64 48 L-56 38 H56 L64 48 C98 92 130 84 122 28 C114 -43 89 -78 46 -54 Z";
const cable =
  "M127 279H57Q20 279 20 242V119Q20 83 56 83H125Q150 83 150 58V44Q150 15 179 15H274Q304 15 304 45V82";
const output = "M187 298v162q0 40 -40 40H62q-42 0 -42 42v60";
const lead = (d) =>
  `<path d="${d}" stroke="var(--navy)" stroke-width="11"/><path d="${d}" stroke="${orange}" stroke-width="6"/><path class="pulse" d="${d}" stroke="var(--navy)" stroke-width="7" pathLength="1000" stroke-dasharray="32 1100" stroke-dashoffset="32"/>`;
scene.innerHTML = `
  <g stroke-dasharray="5 6" opacity=".55"><path d="M70 132v339m316-249v361M550 145v350M234 78v154M24 443l395 122 162-89M42 171l192-106 340 105"/></g>
  <g opacity=".8"><path d="M57 460l-18 10m315 99 18-10M48 465l315 99m44-4 163-90m-170 86 13 8m150-98 14 8"/>
  <text transform="translate(160 515) rotate(17.22)" stroke="none" fill="currentColor">19 Zoll</text></g>
  ${[3, 2, 1, 0].map(unit).join("")}
  <g class="wires">${lead(cable)}${lead(output)}
    ${[127, 187].map((x, i) => `<g transform="translate(${x} ${279 + 19 * i}) skewY(17.223)">${rect(-9, -7, 19, 17, orange, 2)}${rect(-5, 9, 10, 6, orange)}</g>`).join("")}
  </g>
  <g class="pad">
  <g transform="translate(304 124) matrix(1 .31 -.32 .86 0 0)" stroke="var(--navy)" stroke-width="3">
    ${repeat(8, (k) => `<path d="${pad}" transform="translate(0 ${24 - 3 * k})" fill="${orange}"/>`)}
    <path d="${pad}" fill="${orange}"/>
    <path d="M-78 -33h17v18h18V2h-18v18h-17V2h-18v-17h18z" fill="var(--navy)"/>
    ${[
      [72, -28],
      [51, -8],
      [93, -8],
      [72, 12],
    ]
      .map(([x, y]) => dot(x, y, 9, "var(--navy)"))
      .join("")}
    ${[-31, 31].map((x) => dot(x, 20, 15) + dot(x, 17, 12, "var(--navy)")).join("")}
    <path d="M-14 -14h9m10 0h9" stroke-width="6" stroke-linecap="round"/>
  </g></g>`;
