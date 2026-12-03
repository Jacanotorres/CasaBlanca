// Botellas dibujadas a línea (negro sobre blanco) para cuando no hay foto.
const ART = (() => {
  const svg = (cuerpo) =>
    `<svg viewBox="0 0 100 220" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${cuerpo}</svg>`;
  // pequeño techo del logo en la etiqueta
  const techo = (y) => `<path d="M38 ${y} L50 ${y - 7} L62 ${y}"/><path d="M40 ${y + 8}h20M44 ${y + 15}h12" stroke-width="1.6"/>`;

  const FORMAS = {
    aguardiente: svg(`<path d="M41 10h18v14H41z"/><path d="M43 24v34c0 8-17 14-17 32v112c0 5 3 8 8 8h32c5 0 8-3 8-8V90c0-18-17-24-17-32V24"/><path d="M26 114h48M26 172h48"/>${techo(137)}`),
    ron: svg(`<path d="M40 14h20v18H40z"/><path d="M43 32v26c0 6-20 10-20 28v116c0 5 3 8 8 8h38c5 0 8-3 8-8V86c0-18-20-22-20-28V32"/><ellipse cx="50" cy="143" rx="22" ry="30"/>${techo(142)}`),
    whisky: svg(`<path d="M39 20h22v20H39z"/><path d="M42 40v22L22 78c-3 3-4 5-4 9v115c0 5 3 8 8 8h48c5 0 8-3 8-8V87c0-4-1-6-4-9L58 62V40"/><path d="M18 112h64v62H18z"/>${techo(141)}`),
    tequila: svg(`<path d="M38 24h24v16H38z"/><path d="M43 40v50c0 6-24 14-24 40v68c0 8 6 12 14 12h34c8 0 14-4 14-12v-68c0-26-24-34-24-40V40"/><path d="M29 140h42v48H29z"/>${techo(163)}`),
    vodka: svg(`<path d="M42 8h16v18H42z"/><path d="M44 26v28c0 8-15 10-15 28v120c0 5 3 8 8 8h26c5 0 8-3 8-8V82c0-18-15-20-15-28V26"/>${techo(132)}`),
    ginebra: svg(`<path d="M40 26h20v18H40z"/><path d="M43 44v22c-12 3-21 9-21 20v116c0 5 3 8 8 8h40c5 0 8-3 8-8V86c0-11-9-17-21-20V44"/><circle cx="50" cy="141" r="23"/>${techo(140)}`),
    vino: svg(`<path d="M43 8h14v30H43z"/><path d="M44 38v32c0 14-18 18-18 40v92c0 5 3 8 8 8h32c5 0 8-3 8-8v-92c0-22-18-26-18-40V38"/><path d="M26 128h48v46H26z"/>${techo(150)}`),
    cerveza: svg(`<path d="M41 36h18v8H41z"/><path d="M43 44v38c0 14-14 18-14 34v86c0 5 3 8 8 8h26c5 0 8-3 8-8v-86c0-16-14-20-14-34V44"/><path d="M29 138h42v40H29z"/>${techo(157)}`)
  };

  return { botella: (cat) => FORMAS[cat] || FORMAS.ron };
})();
