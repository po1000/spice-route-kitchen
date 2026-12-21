// All game art is drawn here as small inline SVGs (flat, rounded, cartoon style).
// Each icon uses a 0 0 100 100 box with light from the top-left.

export const svg = (inner, vb = '0 0 100 100', cls = '') =>
  `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${inner}</svg>`;

const shadow = (cx = 50, cy = 92, rx = 30) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="5" fill="#000" opacity=".13"/>`;
const shine = (cx, cy, rx, ry, rot = -30) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".38" transform="rotate(${rot} ${cx} ${cy})"/>`;

function label(x, y, w, h, bg, text, fg = '#fff', fs = 11) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${bg}"/>` +
    `<text x="${x + w / 2}" y="${y + h / 2 + fs * 0.36}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${fs}" fill="${fg}">${text}</text>`;
}

const jar = (fill, top, lab, extra = '') => shadow(50, 93, 24) +
  `<rect x="27" y="30" width="46" height="60" rx="12" fill="#ffffffaa" stroke="#c9b8a6" stroke-width="2"/>` +
  `<rect x="30" y="44" width="40" height="43" rx="9" fill="${fill}"/>${extra}` +
  `<rect x="25" y="20" width="50" height="14" rx="5" fill="${top}"/><rect x="25" y="29" width="50" height="5" fill="#0002"/>` +
  label(32, 55, 36, 16, '#fff8ea', lab, '#3b2314', 9) + shine(36, 48, 3, 12, 0);

const bottle = (liquid, cap, lab) => shadow(50, 94, 20) +
  `<path d="M42 12h16v14c0 4 14 8 14 22v38a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6V48c0-14 14-18 14-22z" fill="#ffffffb0" stroke="#c9b8a6" stroke-width="2"/>` +
  `<path d="M30 52h40v34a4 4 0 0 1-4 4H34a4 4 0 0 1-4-4z" fill="${liquid}"/>` +
  `<rect x="40" y="6" width="20" height="10" rx="3" fill="${cap}"/>` +
  label(33, 60, 34, 16, '#fff8ea', lab, '#3b2314', 9) + shine(36, 62, 3, 16, 0);

const sack = (cloth, lab, labCol, grain) => shadow(50, 94, 30) +
  `<path d="M24 34c-6 16-8 36-4 50 2 6 8 8 30 8s28-2 30-8c4-14 2-34-4-50z" fill="${cloth}"/>` +
  `<path d="M64 36c5 16 6 34 3 48-1 5-5 7-12 8 14-2 20-5 22-10 4-14 2-32-4-46z" fill="#0001"/>` +
  `<path d="M26 36c6-6 42-6 48 0l-6-10c-2-4-34-4-36 0z" fill="${cloth}"/>` +
  `<ellipse cx="50" cy="27" rx="17" ry="5" fill="${grain}"/>` +
  `<path d="M30 35c8 3 32 3 40 0" stroke="#7b4a2d" stroke-width="3" fill="none" stroke-linecap="round"/>` +
  label(30, 54, 40, 20, labCol, lab, '#fff', 12);

export const ICONS = {
  tomato: () => shadow() +
    `<circle cx="50" cy="56" r="34" fill="#e53b2c"/>` +
    `<path d="M80 50a34 34 0 0 1-56 30 34 34 0 0 0 56-30z" fill="#b8231a"/>` +
    shine(36, 44, 9, 5) +
    `<path d="M50 24l6 8 10-2-6 8 6 6-11-1-5 8-5-8-11 1 6-6-6-8 10 2z" fill="#3e9b48"/><rect x="47" y="14" width="6" height="12" rx="3" fill="#2f7d39"/>`,
  redpepper: () => shadow() +
    `<path d="M24 40c0-10 10-14 18-12 4-3 12-3 16 0 8-2 18 2 18 12 0 22-6 46-26 46S24 62 24 40z" fill="#d7263d"/>` +
    `<path d="M62 30c8-1 14 4 14 10 0 22-6 46-26 46 14-6 18-30 12-56z" fill="#a51c2f"/>` +
    shine(36, 46, 5, 13, 0) +
    `<path d="M50 30c0-8 4-14 10-16" stroke="#2f7d39" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="31" rx="10" ry="4" fill="#3e9b48"/>`,
  scotch: () => shadow(50, 90, 26) +
    `<path d="M22 52c0-14 10-22 28-22s28 8 28 22c0 10-6 14-10 22-3 6-10 10-18 10s-15-4-18-10c-4-8-10-12-10-22z" fill="#ff8c1a"/>` +
    `<path d="M40 34c-4 12-4 30 2 48M60 34c4 12 4 30-2 48" stroke="#d96a00" stroke-width="3" fill="none"/>` +
    shine(32, 46, 5, 9, 10) +
    `<path d="M50 32c0-8 3-14 9-17" stroke="#2f7d39" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="32" rx="11" ry="4" fill="#3e9b48"/>`,
  onion: () => shadow() +
    `<path d="M50 18c4 10 30 22 30 44 0 16-14 26-30 26S20 78 20 62c0-22 26-34 30-44z" fill="#9b3d7a"/>` +
    `<path d="M50 22c2 10 12 26 12 42 0 12-4 20-12 24 18-1 30-10 30-26 0-22-26-30-30-40z" fill="#7a2c5f"/>` +
    `<path d="M38 40c-6 10-6 30 2 44M50 28v58" stroke="#c06aa0" stroke-width="2.5" fill="none" opacity=".7"/>` +
    shine(34, 54, 5, 11, 15) +
    `<path d="M50 20c-2-6 0-10 4-14M48 20c-4-4-8-6-12-6" stroke="#6b8f3a" stroke-width="4" fill="none" stroke-linecap="round"/>` +
    `<path d="M44 88l-4 5M50 88v6M56 88l4 5" stroke="#d9c3a0" stroke-width="2.5" stroke-linecap="round"/>`,
  garlic: () => shadow() +
    `<path d="M50 14c6 10 32 26 32 48 0 18-14 26-32 26S18 80 18 62c0-22 26-38 32-48z" fill="#f4eee2"/>` +
    `<path d="M50 26c-10 12-16 30-12 60M50 26c10 12 16 30 12 60M50 26v62" stroke="#d6c7b2" stroke-width="3" fill="none"/>` +
    `<path d="M62 86c12-4 20-12 20-24 0-14-10-26-20-36 8 16 10 40 0 60z" fill="#0000000d"/>` +
    `<path d="M30 70c4 8 10 12 20 14" stroke="#c9a1c8" stroke-width="3" fill="none" opacity=".7"/>` +
    `<path d="M48 16c0-6 2-9 4-11" stroke="#b9a586" stroke-width="4" stroke-linecap="round"/>`,
  ginger: () => shadow(50, 88, 36) +
    `<path d="M14 64c0-10 10-14 18-12 2-12 14-16 22-8 6-10 22-8 24 4 10 2 12 16 2 22-6 4-14 2-18 0-6 6-18 8-26 4-6 6-22 4-22-10z" fill="#d9a35b"/>` +
    `<path d="M20 74c10 4 18 2 24-2 8 4 20 2 26-4 6 2 12 2 14-2-2 10-14 12-20 8-8 6-20 8-28 4-6 4-14 2-16-4z" fill="#b5803d"/>` +
    `<path d="M34 54l2 6M56 46l-2 6M72 54l-3 4" stroke="#9c6a2d" stroke-width="2.5" stroke-linecap="round"/>` + shine(30, 58, 5, 3),
  plantain: () => shadow(50, 90, 34) +
    `<path d="M12 40c8 26 30 44 62 40 8-1 14-6 14-10-10 2-20 2-30-2C38 62 26 52 20 36c-2-4-8-2-8 4z" fill="#f7c948"/>` +
    `<path d="M20 52c12 18 30 28 54 28 8-1 14-6 14-10-8 8-32 12-52 0-8-6-12-12-16-18z" fill="#d9a72a"/>` +
    `<path d="M14 40c-2-6 0-10 4-10l4 6z" fill="#5b4a2a"/><path d="M86 68c4 0 6 2 4 6l-6-2z" fill="#3b2a14"/>` +
    `<circle cx="40" cy="58" r="3" fill="#3b2a14"/><circle cx="56" cy="66" r="2.5" fill="#3b2a14"/><circle cx="30" cy="48" r="2" fill="#3b2a14"/><ellipse cx="66" cy="72" rx="4" ry="2" fill="#3b2a14"/>` +
    `<path d="M24 42c6 10 14 18 26 22" stroke="#fff" stroke-width="3" opacity=".45" fill="none" stroke-linecap="round"/>`,
  chicken: () => shadow(50, 92, 30) +
    `<rect x="18" y="58" width="64" height="30" rx="10" fill="#dff3f7"/>` +
    `<path d="M30 58c-4-16 6-30 22-30s26 12 22 26c-2 6-6 10-12 12l12 10c4-2 8 0 8 4s-4 6-7 4c1 4-3 6-6 3-2-2-2-4 0-6l-12-9c-12 4-25-1-27-14z" fill="#f4b7a3"/>` +
    `<path d="M66 56c-3 6-8 9-14 10 10 0 18-6 20-14z" fill="#e08f78"/>` +
    shine(40, 40, 8, 5) +
    `<rect x="18" y="58" width="64" height="30" rx="10" fill="#bfe7f055"/>` +
    `<path d="M22 64h56" stroke="#fff" stroke-width="3" opacity=".8"/>` +
    `<path d="M26 74l4 4M40 72l2 6M70 74l3 4" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
  rice: () => sack('#e7cfa2', 'RICE', '#ef5b3b', '#fffdf5') +
    `<g fill="#fffdf5"><ellipse cx="72" cy="88" rx="3" ry="1.5"/><ellipse cx="80" cy="90" rx="3" ry="1.5" transform="rotate(30 80 90)"/><ellipse cx="22" cy="90" rx="3" ry="1.5"/></g>`,
  beans: () => shadow(50, 94, 30) +
    `<path d="M24 30h52l4 56a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6z" fill="#ffffffa8" stroke="#c9b8a6" stroke-width="2"/>` +
    `<path d="M23 46h54l3 40a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6z" fill="#f2e6cc"/>` +
    [[32, 54], [46, 52], [60, 56], [70, 64], [36, 68], [52, 66], [64, 78], [30, 80], [46, 82], [58, 88]].map(([x, y]) =>
      `<ellipse cx="${x}" cy="${y}" rx="6" ry="4" fill="#fbf4e3" stroke="#d9c6a0"/><circle cx="${x + 1}" cy="${y}" r="1.6" fill="#2b1a12"/>`).join('') +
    `<rect x="22" y="22" width="56" height="10" rx="3" fill="#2a9d8f"/>` + label(32, 34, 36, 12, '#2a9d8f', 'BEANS', '#fff', 9),
  gari: () => sack('#f3f0e8', 'GARI', '#2a9d8f', '#fffef9') +
    `<g fill="#fffef9" stroke="#e4ddc9"><circle cx="72" cy="89" r="2"/><circle cx="78" cy="90" r="1.6"/><circle cx="24" cy="90" r="1.8"/></g>`,
  tomatopaste: () => shadow(50, 92, 24) +
    `<rect x="26" y="28" width="48" height="60" rx="6" fill="#c9ccd1"/>` +
    `<rect x="26" y="36" width="48" height="44" fill="#d62839"/>` +
    `<circle cx="50" cy="58" r="12" fill="#ef5b3b"/><path d="M50 46l3 4 5-1-3 4 3 3-5 0-3 4-2-4-5 0 3-3-3-4 5 1z" fill="#3e9b48"/>` +
    `<ellipse cx="50" cy="28" rx="24" ry="6" fill="#e5e7ea"/><ellipse cx="50" cy="28" rx="18" ry="4" fill="#b8bcc2"/>` +
    `<rect x="62" y="36" width="12" height="44" fill="#0002"/>` + shine(33, 56, 3, 14, 0),
  vegoil: () => bottle('#f6c445', '#2a9d8f', 'OIL'),
  palmoil: () => bottle('#d9480f', '#ffb627', 'PALM'),
  stock: () => shadow(50, 90, 30) +
    `<path d="M20 44l30-12 30 12v34L50 90 20 78z" fill="#ffb627"/>` +
    `<path d="M50 56v34l30-12V44z" fill="#e3940c"/>` +
    `<path d="M20 44l30 12 30-12-30-12z" fill="#ffd166"/>` +
    `<path d="M26 54l20 8v14l-20-8z" fill="#d62839"/>` +
    `<text x="36" y="68" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="8" fill="#fff" transform="rotate(22 36 68)">STOCK</text>` +
    `<rect x="56" y="18" width="16" height="16" rx="3" fill="#ffd166" stroke="#d62839" stroke-width="2.5" transform="rotate(12 64 26)"/>`,
  curry: () => jar('#f2b705', '#d62839', 'CURRY',
    `<g fill="#d99a00"><circle cx="38" cy="80" r="1.5"/><circle cx="56" cy="78" r="1.5"/><circle cx="64" cy="84" r="1.5"/></g>`),
  thyme: () => jar('#7fae5a', '#2a9d8f', 'THYME',
    `<g fill="#4f7d33"><ellipse cx="38" cy="80" rx="3" ry="1.6"/><ellipse cx="54" cy="82" rx="3" ry="1.6"/><ellipse cx="62" cy="76" rx="3" ry="1.6"/></g>`) +
    `<path d="M60 22c4-10 8-14 14-16" stroke="#4f7d33" stroke-width="2.5" fill="none"/><g fill="#6ea34a"><ellipse cx="66" cy="12" rx="4" ry="2"/><ellipse cx="70" cy="9" rx="4" ry="2"/></g>`,
  bay: () => shadow(50, 88, 30) +
    `<path d="M20 78C24 44 50 22 82 18 80 50 58 76 20 78z" fill="#5f8f3e"/>` +
    `<path d="M20 78C40 64 60 44 82 18 80 50 58 76 20 78z" fill="#4a7530"/>` +
    `<path d="M22 76C40 60 60 40 80 20" stroke="#a9cc7a" stroke-width="2.5" fill="none"/>` +
    `<path d="M14 64C26 46 44 40 60 42 52 60 34 70 14 64z" fill="#7aab52"/>` +
    `<path d="M16 63C30 56 44 48 58 43" stroke="#c4e09a" stroke-width="2" fill="none"/>`,
  salt: () => shadow(50, 93, 20) +
    `<path d="M32 40c0-12 8-20 18-20s18 8 18 20v44a6 6 0 0 1-6 6H38a6 6 0 0 1-6-6z" fill="#fff" stroke="#c9b8a6" stroke-width="2"/>` +
    `<path d="M33 52h34v32a5 5 0 0 1-5 5H38a5 5 0 0 1-5-5z" fill="#f3f1ec"/>` +
    `<path d="M32 40c0-12 8-20 18-20s18 8 18 20z" fill="#9aa3ad"/>` +
    `<g fill="#3b2314"><circle cx="44" cy="30" r="2"/><circle cx="50" cy="26" r="2"/><circle cx="56" cy="30" r="2"/><circle cx="50" cy="34" r="2"/></g>` +
    label(36, 60, 28, 14, '#2a9d8f', 'SALT', '#fff', 9),
  flour: () => shadow(50, 94, 28) +
    `<path d="M26 26h48l4 62H22z" fill="#f7f3ea"/><path d="M26 26l6-8h36l6 8z" fill="#e8e1d1"/>` +
    `<path d="M62 26h12l4 62H66z" fill="#0000000c"/>` +
    `<path d="M50 42v28M50 48l-7-5M50 48l7-5M50 56l-7-5M50 56l7-5M50 64l-7-5M50 64l7-5" stroke="#e0a43a" stroke-width="3" stroke-linecap="round" fill="none"/>` +
    label(30, 72, 40, 13, '#ef5b3b', 'FLOUR', '#fff', 9),
  sugar: () => shadow(50, 93, 26) +
    `<rect x="24" y="30" width="52" height="58" rx="8" fill="#5fb3e0"/><rect x="64" y="30" width="12" height="58" rx="4" fill="#0002"/>` +
    `<rect x="32" y="44" width="36" height="22" rx="4" fill="#fff"/>` +
    `<text x="50" y="59" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="10" fill="#2b6f94">SUGAR</text>` +
    `<g fill="#fff" stroke="#cde6f2"><rect x="30" y="16" width="14" height="14" rx="2"/><rect x="48" y="12" width="14" height="14" rx="2" transform="rotate(10 55 19)"/></g>`,
  yeast: () => shadow(50, 90, 28) +
    `<rect x="22" y="26" width="56" height="60" rx="6" fill="#e9c46a"/>` +
    `<path d="M22 32l4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6" fill="none" stroke="#c99d2b" stroke-width="2"/>` +
    `<circle cx="50" cy="56" r="14" fill="#fff8ea"/><circle cx="46" cy="53" r="4" fill="#e3b04b"/><circle cx="55" cy="58" r="3" fill="#e3b04b"/><circle cx="48" cy="61" r="2" fill="#e3b04b"/>` +
    label(30, 72, 40, 11, '#7b4a2d', 'YEAST', '#fff', 8),
  nutmeg: () => shadow(50, 88, 30) +
    `<ellipse cx="38" cy="58" rx="20" ry="24" fill="#8a5a36"/><path d="M28 40c6 6 6 30 0 38M40 36c4 10 4 34 0 44M48 42c-2 10-2 26 0 34" stroke="#6b4226" stroke-width="2.5" fill="none"/>` +
    shine(32, 48, 4, 7) +
    `<ellipse cx="68" cy="64" rx="18" ry="20" fill="#c79a6b"/><ellipse cx="68" cy="64" rx="14" ry="16" fill="#e1bf94"/>` +
    `<path d="M58 60c6-4 14 4 20 0M60 70c6 4 12-2 16 2M62 54c4 2 8-2 12 0" stroke="#a0714a" stroke-width="2" fill="none"/>`,
  chickenstock: () => shadow(50, 93, 26) +
    `<path d="M26 30h44l-4 56a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6z" fill="#ffffffb0" stroke="#c9b8a6" stroke-width="2"/>` +
    `<path d="M28 48h40l-3 38a5 5 0 0 1-5 5H36a5 5 0 0 1-5-5z" fill="#f2c66d"/>` +
    `<path d="M70 40c14 0 16 30 0 34" stroke="#c9b8a6" stroke-width="5" fill="none"/><path d="M26 30l-8-4" stroke="#c9b8a6" stroke-width="4" stroke-linecap="round"/>` +
    `<g fill="#e0a54a"><circle cx="40" cy="60" r="2.5"/><circle cx="54" cy="70" r="2"/></g>` + label(32, 74, 32, 12, '#fff8ea', 'STOCK', '#3b2314', 8),
  water: () => shadow(50, 93, 26) +
    `<path d="M26 30h44l-4 56a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6z" fill="#ffffffb0" stroke="#c9b8a6" stroke-width="2"/>` +
    `<path d="M28 44h40l-3 42a5 5 0 0 1-5 5H36a5 5 0 0 1-5-5z" fill="#8fd6f5"/>` +
    `<path d="M70 40c14 0 16 30 0 34" stroke="#c9b8a6" stroke-width="5" fill="none"/>` + shine(36, 60, 3, 12, 0),
  cookedbeans: () => shadow(50, 90, 34) +
    `<ellipse cx="50" cy="52" rx="38" ry="12" fill="#e9dcc0"/>` +
    [[34, 50], [46, 47], [58, 50], [68, 54], [40, 56], [54, 57], [28, 55]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.5" fill="#f6ecd6" stroke="#cdb48a"/><circle cx="${x + 1}" cy="${y}" r="1.3" fill="#2b1a12"/>`).join('') +
    `<path d="M12 52c0 22 16 34 38 34s38-12 38-34c-8 8-22 12-38 12s-30-4-38-12z" fill="#2a9d8f"/>`,
};

export const icon = (id) => svg((ICONS[id] || ICONS.tomato)());

// --- small UI glyphs ---
export const star = (on = true) => svg(`<path d="M50 6l13 28 30 4-22 21 6 30-27-15-27 15 6-30L7 38l30-4z" fill="${on ? '#ffb627' : '#d9c7ae'}" stroke="${on ? '#e08a00' : '#bfae96'}" stroke-width="5" stroke-linejoin="round"/>${on ? '<ellipse cx="38" cy="36" rx="7" ry="4" fill="#fff" opacity=".6" transform="rotate(-30 38 36)"/>' : ''}`);
export const lock = () => svg(`<rect x="22" y="44" width="56" height="46" rx="10" fill="#ffb627"/><path d="M34 44V32a16 16 0 0 1 32 0v12" fill="none" stroke="#ffd166" stroke-width="9"/><circle cx="50" cy="64" r="6" fill="#7b4a2d"/><rect x="47" y="66" width="6" height="12" rx="3" fill="#7b4a2d"/>`);
export const backArrow = () => svg(`<path d="M60 22L32 50l28 28" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`);
export const speaker = (on) => svg(`<path d="M16 38h16l22-18v60L32 62H16z" fill="currentColor"/>${on ? '<path d="M66 34c8 8 8 24 0 32M76 26c14 14 14 34 0 48" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>' : '<path d="M66 36l24 28M90 36L66 64" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>'}`);
export const bookGlyph = () => svg(`<path d="M10 22c14-6 28-6 40 4v58c-12-10-26-10-40-4z" fill="#ef5b3b"/><path d="M90 22c-14-6-28-6-40 4v58c12-10 26-10 40-4z" fill="#2a9d8f"/>`);
export const potGlyph = () => svg(`<rect x="16" y="40" width="68" height="40" rx="12" fill="#3b2314"/><rect x="6" y="46" width="14" height="8" rx="4" fill="#3b2314"/><rect x="80" y="46" width="14" height="8" rx="4" fill="#3b2314"/><ellipse cx="50" cy="40" rx="34" ry="8" fill="#ef5b3b"/><path d="M38 28c4-6-4-8 0-14M56 28c4-6-4-8 0-14" stroke="#ffb627" stroke-width="5" fill="none" stroke-linecap="round"/>`);
export const downArrow = () => svg(`<path d="M50 92L20 56h18V10h24v46h18z" fill="#ffb627" stroke="#3b2314" stroke-width="5" stroke-linejoin="round"/>`);

export const PUZZLE_GLYPH = {
  match3: () => svg(`<circle cx="28" cy="28" r="16" fill="#fff"/><circle cx="72" cy="28" r="16" fill="#fff" opacity=".6"/><circle cx="28" cy="72" r="16" fill="#fff" opacity=".6"/><circle cx="72" cy="72" r="16" fill="#fff"/>`),
  sudoku: () => svg(`<rect x="10" y="10" width="80" height="80" rx="10" fill="none" stroke="#fff" stroke-width="8"/><path d="M37 10v80M63 10v80M10 50h80" stroke="#fff" stroke-width="6"/>`),
  riddle: () => svg(`<text x="50" y="80" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="84" fill="#fff">?</text>`),
  wordsearch: () => svg(`<circle cx="42" cy="42" r="26" fill="none" stroke="#fff" stroke-width="10"/><path d="M62 62l24 24" stroke="#fff" stroke-width="12" stroke-linecap="round"/>`),
  crossword: () => svg(`<g fill="#fff"><rect x="8" y="36" width="26" height="26" rx="4"/><rect x="37" y="36" width="26" height="26" rx="4"/><rect x="66" y="36" width="26" height="26" rx="4"/><rect x="37" y="7" width="26" height="26" rx="4"/><rect x="37" y="65" width="26" height="26" rx="4"/></g>`),
  wordmaker: () => svg(`<g font-family="Fredoka,sans-serif" font-weight="700" font-size="34" fill="#fff"><text x="8" y="44">A</text><text x="52" y="52">B</text><text x="26" y="88">C</text></g>`),
  mapquiz: () => svg(`<path d="M50 8c-18 0-30 13-30 29 0 22 30 55 30 55s30-33 30-55C80 21 68 8 50 8z" fill="#fff"/><circle cx="50" cy="37" r="11" fill="currentColor"/>`),
};

// --- characters ---
export const aunty = (mood = 'happy') => svg(
  `<ellipse cx="50" cy="104" rx="38" ry="22" fill="#2a9d8f"/>` +
  `<path d="M22 100c6-10 16-14 28-14s22 4 28 14" fill="#ffb627"/>` +
  `<circle cx="50" cy="58" r="26" fill="#8b5a3c"/>` +
  `<ellipse cx="25" cy="60" rx="5" ry="7" fill="#7a4c31"/><ellipse cx="75" cy="60" rx="5" ry="7" fill="#7a4c31"/>` +
  `<circle cx="25" cy="70" r="3.5" fill="#ffb627"/><circle cx="75" cy="70" r="3.5" fill="#ffb627"/>` +
  `<path d="M18 44c-6-16 8-34 32-34 26 0 40 16 34 32-6-6-14-8-20-6-6-6-22-8-30 0-6-2-12 2-16 8z" fill="#ef5b3b"/>` +
  `<path d="M30 20c8 6 10 14 8 22M50 12c4 8 4 18 0 26M70 18c-6 8-8 16-4 24" stroke="#ffb627" stroke-width="4" fill="none"/>` +
  `<path d="M78 30c10-8 18-6 20 0-8 0-12 4-14 10z" fill="#c8402a"/>` +
  (mood === 'wow'
    ? `<circle cx="41" cy="58" r="4" fill="#2b1a12"/><circle cx="59" cy="58" r="4" fill="#2b1a12"/><ellipse cx="50" cy="72" rx="5" ry="6" fill="#5a2a1a"/>`
    : `<path d="M36 58q5-6 10 0M54 58q5-6 10 0" stroke="#2b1a12" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M40 68q10 10 20 0" fill="#fff" stroke="#5a2a1a" stroke-width="3" stroke-linejoin="round"/>`) +
  `<ellipse cx="34" cy="66" rx="5" ry="3" fill="#ef5b3b" opacity=".35"/><ellipse cx="66" cy="66" rx="5" ry="3" fill="#ef5b3b" opacity=".35"/>`,
  '0 0 100 110');

// --- dishes (0 0 200 150 box) ---
const plate = (rim = '#fff', inner = '#f1ebe0') => `<ellipse cx="100" cy="128" rx="88" ry="12" fill="#000" opacity=".14"/>` +
  `<ellipse cx="100" cy="100" rx="92" ry="38" fill="${rim}"/><ellipse cx="100" cy="100" rx="70" ry="27" fill="${inner}"/>`;
const bowl = (col, food) => `<ellipse cx="100" cy="136" rx="70" ry="9" fill="#000" opacity=".14"/>` +
  `<ellipse cx="100" cy="72" rx="80" ry="26" fill="${food}"/>` +
  `<path d="M20 72c0 40 36 62 80 62s80-22 80-62c-14 14-46 22-80 22S34 86 20 72z" fill="${col}"/>` +
  `<path d="M150 108c-10 14-28 22-50 24 34 0 64-18 74-50-6 10-14 18-24 26z" fill="#0002"/>`;
const grains = (n, x0, x1, y0, y1, col, seed = 1) => {
  let s = seed, out = '';
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
    out += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.2" ry="1.5" fill="${col}" transform="rotate(${(r() * 180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  return out;
};
export const drumstick = (x, y, rot = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
  `<path d="M-26 -4c0-14 12-22 26-20s22 14 18 26c-2 6-8 10-14 10l10 10c4-2 8 0 8 4s-4 6-7 4c1 4-3 6-6 3-2-2-2-4 0-6l-12-10c-12 2-23-6-23-21z" fill="#a8521f"/>` +
  `<path d="M-20 4c6 10 18 12 28 8-6 6-16 8-24 4z" fill="#7d3a12"/><ellipse cx="-10" cy="-12" rx="7" ry="4" fill="#d9803f"/>` +
  `<path d="M14 18l8 8" stroke="#f7eedd" stroke-width="5" stroke-linecap="round"/></g>`;
const plantainSlice = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="13" ry="8" fill="#e8892c"/><ellipse rx="9" ry="5" fill="#f6b04a"/><ellipse cx="-3" cy="-2" rx="3" ry="1.5" fill="#fff" opacity=".4"/></g>`;
const ball = (x, y, r = 14) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#c9731f"/><circle cx="${-r * .25}" cy="${-r * .25}" r="${r * .75}" fill="#e39a3c"/><ellipse cx="${-r * .35}" cy="${-r * .4}" rx="${r * .3}" ry="${r * .18}" fill="#fff" opacity=".5"/></g>`;

export const DISHES = {
  jollof: () => plate() +
    `<path d="M40 100c0-26 26-40 56-40s58 12 58 36c0 14-30 18-58 18s-56-2-56-14z" fill="#e8562a"/>` +
    `<path d="M150 92c2 14-28 22-54 22-24 0-50-2-56-12 10 4 30 6 56 6 30 0 50-8 54-16z" fill="#b83c17"/>` +
    grains(70, 48, 148, 66, 108, '#ff8a4c', 3) + grains(10, 60, 140, 70, 104, '#3e9b48', 7) +
    `<g fill="#d7263d"><rect x="70" y="80" width="6" height="4" rx="1"/><rect x="118" y="88" width="6" height="4" rx="1"/></g>` +
    drumstick(150, 76, -25, 1.05) + drumstick(56, 96, 200, .95),
  redred: () => plate() +
    `<path d="M36 98c0-18 18-30 44-30s40 10 40 26-18 22-42 22-42-4-42-18z" fill="#c2410c"/>` +
    [[56, 86], [70, 80], [84, 84], [98, 90], [64, 98], [80, 100], [94, 102], [50, 100], [104, 96], [74, 90], [88, 94]].map(([x, y]) =>
      `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.4" fill="#f1dfbf"/><circle cx="${x + 1}" cy="${y}" r="1.2" fill="#2b1a12"/>`).join('') +
    `<g fill="#fffef6">${grains(26, 54, 104, 76, 100, '#fffef6', 5)}</g>` +
    plantainSlice(134, 86, -20) + plantainSlice(150, 98, 10) + plantainSlice(128, 104, 30) + plantainSlice(146, 112, -10) + plantainSlice(160, 84, 40),
  puffpuff: () => plate() +
    ball(70, 98, 17) + ball(104, 102, 18) + ball(136, 96, 16) + ball(86, 80, 16) + ball(120, 78, 16) + ball(103, 62, 15) +
    `<g fill="#fff" opacity=".85"><circle cx="80" cy="90" r="1.4"/><circle cx="98" cy="96" r="1.4"/><circle cx="114" cy="70" r="1.4"/><circle cx="128" cy="88" r="1.4"/><circle cx="96" cy="58" r="1.4"/><circle cx="66" cy="92" r="1.4"/></g>`,
  kelewele: () => plate('#fff', '#f6efe2') +
    [[60, 96], [74, 88], [88, 98], [102, 86], [116, 96], [130, 90], [80, 106], [110, 106], [94, 78], [124, 104], [70, 104], [140, 100]].map(([x, y], i) =>
      `<rect x="${x - 8}" y="${y - 7}" width="16" height="14" rx="4" fill="${i % 2 ? '#d9701e' : '#c45a12'}" transform="rotate(${i * 23} ${x} ${y})"/><rect x="${x - 5}" y="${y - 5}" width="8" height="4" rx="2" fill="#f4a64a" transform="rotate(${i * 23} ${x} ${y})"/>`).join('') +
    `<g fill="#b07a3e">${grains(14, 60, 140, 78, 108, '#c48a4a', 4)}</g>`,
  egusi: () => `<ellipse cx="100" cy="132" rx="90" ry="10" fill="#000" opacity=".14"/>` +
    `<ellipse cx="56" cy="114" rx="44" ry="16" fill="#fff"/><path d="M24 110c0-22 14-36 32-36s32 14 32 36c-10 6-54 6-64 0z" fill="#fbf6ea"/><ellipse cx="46" cy="90" rx="8" ry="5" fill="#fff"/>` +
    `<ellipse cx="134" cy="84" rx="58" ry="20" fill="#e0a23b"/>` +
    `<path d="M76 84c0 30 26 46 58 46s58-16 58-46c-12 12-34 18-58 18s-46-6-58-18z" fill="#7b4a2d"/>` +
    grains(16, 96, 170, 72, 94, '#3e7d2c', 9).replace(/rx="3.2" ry="1.5"/g, 'rx="7" ry="3.5"') + grains(30, 96, 172, 72, 94, '#f6e7b8', 2),
  suya: () => plate('#7b4a2d', '#93603a') +
    [0, 1, 2].map(i => `<g transform="rotate(${-14 + i * 4} 100 100) translate(0 ${i * 14 - 14})"><path d="M24 98h150" stroke="#e9d3a6" stroke-width="4" stroke-linecap="round"/>` +
      [50, 74, 98, 122, 146].map((x, j) => `<rect x="${x - 10}" y="88" width="20" height="18" rx="5" fill="${j % 2 ? '#7d3a12' : '#8e4416'}"/><g fill="#d9a35b"><circle cx="${x - 4}" cy="93" r="1.5"/><circle cx="${x + 3}" cy="99" r="1.5"/></g>`).join('') + `</g>`).join('') +
    `<g fill="none" stroke="#c06aa0" stroke-width="3"><ellipse cx="150" cy="70" rx="10" ry="5"/><ellipse cx="160" cy="76" rx="9" ry="4"/></g><circle cx="40" cy="72" r="7" fill="#e53b2c"/>`,
  biryani: () => plate('#fff', '#efe4d0') +
    `<path d="M40 100c0-26 26-42 60-42s60 14 60 38c0 14-30 18-60 18s-60-2-60-14z" fill="#f7e7b6"/>` +
    grains(60, 48, 152, 64, 108, '#fffaf0', 6) + grains(28, 60, 140, 66, 104, '#f2a516', 8) +
    drumstick(122, 80, -30, .9) + `<g fill="#7b3b10"><path d="M64 78c6-4 12-2 14 2-6 2-10 2-14-2z"/><path d="M92 70c6-4 12-2 14 2-6 2-10 2-14-2z"/></g><g fill="#3e9b48"><circle cx="76" cy="94" r="3"/><circle cx="140" cy="98" r="3"/></g>`,
  pho: () => bowl('#fff', '#d9a066') +
    `<ellipse cx="100" cy="72" rx="72" ry="21" fill="#c98a4b"/>` +
    `<path d="M44 74c12-8 24 8 36 0s24 8 36 0 24 8 36 0" stroke="#fff6e0" stroke-width="5" fill="none"/><path d="M50 82c12-8 24 8 36 0s24 8 36 0 22 6 32 0" stroke="#fff6e0" stroke-width="5" fill="none"/>` +
    `<g fill="#a0522d"><ellipse cx="84" cy="66" rx="14" ry="6"/><ellipse cx="112" cy="64" rx="13" ry="6"/></g>` +
    `<g fill="#3e9b48"><ellipse cx="130" cy="72" rx="8" ry="4" transform="rotate(30 130 72)"/><ellipse cx="66" cy="66" rx="8" ry="4" transform="rotate(-20 66 66)"/></g>` +
    `<circle cx="146" cy="66" r="9" fill="#a3d65c"/><circle cx="146" cy="66" r="6" fill="#d9f0a3"/>` +
    `<path d="M150 20l-40 46M162 24l-44 44" stroke="#c9a46c" stroke-width="5" stroke-linecap="round"/>`,
  nasilemak: () => `<ellipse cx="100" cy="126" rx="88" ry="12" fill="#000" opacity=".14"/><path d="M12 100c20-40 156-40 176 0-20 30-156 30-176 0z" fill="#3e9b48"/><path d="M20 100c30-10 130-10 160 0" stroke="#2f7d39" stroke-width="3" fill="none"/>` +
    `<path d="M70 96c0-20 10-34 30-34s30 14 30 34c-10 6-50 6-60 0z" fill="#fffdf5"/>` +
    `<ellipse cx="146" cy="92" rx="18" ry="11" fill="#c8102e"/><ellipse cx="142" cy="88" rx="6" ry="3" fill="#ff6b5a"/>` +
    `<ellipse cx="56" cy="96" rx="16" ry="11" fill="#fff"/><circle cx="56" cy="96" r="7" fill="#ffb627"/>` +
    `<g fill="#9ccf6a"><ellipse cx="114" cy="108" rx="9" ry="5"/><ellipse cx="132" cy="110" rx="9" ry="5"/></g><g fill="#c48a4a"><ellipse cx="80" cy="110" rx="4" ry="3"/><ellipse cx="88" cy="112" rx="4" ry="3"/><ellipse cx="72" cy="114" rx="4" ry="3"/></g>`,
};
export const dish = (id) => svg((DISHES[id] || DISHES.jollof)(), '0 0 200 150');

// --- tools used in cooking mini-games (0 0 400 300 arena) ---
export const TOOLS = {
  board: () => `<rect x="60" y="120" width="280" height="140" rx="26" fill="#e0b075"/><rect x="60" y="232" width="280" height="28" rx="14" fill="#c48f52"/><circle cx="316" cy="146" r="9" fill="#c48f52"/>`,
  pot: (sauce = '#e8562a') => `<ellipse cx="200" cy="270" rx="150" ry="14" fill="#000" opacity=".15"/>` +
    `<rect x="30" y="128" width="40" height="18" rx="9" fill="#3b2314"/><rect x="330" y="128" width="40" height="18" rx="9" fill="#3b2314"/>` +
    `<path d="M60 120h280v110a36 36 0 0 1-36 36H96a36 36 0 0 1-36-36z" fill="#4a5560"/><path d="M290 120h50v110a36 36 0 0 1-36 36h-30c20-6 16-90 16-146z" fill="#3a434c"/>` +
    `<ellipse cx="200" cy="120" rx="140" ry="34" fill="#5f6b77"/><ellipse class="sauce" cx="200" cy="124" rx="126" ry="28" fill="${sauce}"/>` +
    `<path d="M80 150c4 30 6 60 10 80" stroke="#fff" stroke-width="6" opacity=".2" stroke-linecap="round"/>`,
  bowl: (water = '#bfe8f5') => `<ellipse cx="200" cy="272" rx="140" ry="14" fill="#000" opacity=".15"/>` +
    `<path d="M50 120c0 90 64 150 150 150s150-60 150-150z" fill="#f4f1ea"/><path d="M300 120c0 80-40 140-110 150 90 0 160-60 160-150z" fill="#0000000f"/>` +
    `<ellipse cx="200" cy="120" rx="150" ry="36" fill="#e9e2d4"/><ellipse class="water" cx="200" cy="124" rx="136" ry="30" fill="${water}"/>`,
  pan: () => `<ellipse cx="190" cy="270" rx="140" ry="14" fill="#000" opacity=".15"/>` +
    `<rect x="300" y="180" width="100" height="22" rx="11" fill="#3b2314" transform="rotate(-8 300 190)"/>` +
    `<ellipse cx="180" cy="200" rx="150" ry="62" fill="#2f3740"/><ellipse cx="180" cy="190" rx="136" ry="52" fill="#4a5560"/><ellipse class="oil" cx="180" cy="192" rx="120" ry="44" fill="#f6c445" opacity=".8"/>`,
  blender: () => `<ellipse cx="200" cy="284" rx="90" ry="10" fill="#000" opacity=".15"/>` +
    `<path d="M120 236h160l-14 48H134z" fill="#ef5b3b"/><rect x="150" y="250" width="100" height="16" rx="8" fill="#c8402a"/>` +
    `<path d="M124 40h152l-14 196H138z" fill="#dff3f7" opacity=".85" stroke="#9fc6cf" stroke-width="5"/>` +
    `<rect x="116" y="26" width="168" height="22" rx="8" fill="#3b2314"/><rect x="186" y="12" width="28" height="18" rx="6" fill="#3b2314"/>` +
    `<path d="M276 70h24c10 0 14 6 14 14v80c0 8-4 14-14 14h-30" fill="none" stroke="#9fc6cf" stroke-width="10"/>`,
  plate: () => `<ellipse cx="200" cy="250" rx="170" ry="22" fill="#000" opacity=".13"/><ellipse cx="200" cy="200" rx="176" ry="70" fill="#fff"/><ellipse cx="200" cy="200" rx="134" ry="50" fill="#f1ebe0"/>`,
  flame: (h = 1) => `<g transform="translate(200 292) scale(${0.8 + h * .5} ${0.3 + h * 1.1})"><path d="M-60 0c-10-30 20-40 10-70 30 20 30 40 30 50 10-20 30-30 20-60 30 30 40 60 30 80z" fill="#ffb627"/><path d="M-30 0c-6-18 10-24 6-40 18 12 18 24 18 30 6-12 18-18 12-36 18 18 24 36 18 46z" fill="#ef5b3b"/></g>`,
};
