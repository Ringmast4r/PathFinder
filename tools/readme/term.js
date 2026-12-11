// Plays a recording of PathFinder's screen (run-*.cast.gz: asciinema's format, version 2, gzipped) and paints the screen as it was at a
// given moment. The recording is fed to xterm.js (vendor/xterm), which works out what is in every cell, as a terminal does.
// The painting is done here, on a canvas: the letters in DM Mono, the box lines drawn as lines, so they meet from cell to cell.
// Nothing is added or left out: every character and colour on the canvas is one the program put there.

import { Terminal } from './vendor/xterm/xterm.mjs';

// the sixteen named colours as Windows' console has them (the "Campbell" scheme); PathFinder sets nearly all of its colours itself
const NAMED = ['#0c0c0c', '#c50f1f', '#13a10e', '#c19c00', '#0037da', '#881798', '#3a96dd', '#cccccc',
  '#767676', '#e74856', '#16c60c', '#f9f1a5', '#3b78ff', '#b4009e', '#61d6d6', '#f2f2f2'];
const hex = n => '#' + n.toString(16).padStart(6, '0');
function palette(i) {
  if (i < 16) return NAMED[i];
  if (i < 232) { const c = i - 16, v = x => [0, 95, 135, 175, 215, 255][x]; return hex(v(Math.floor(c / 36)) << 16 | v(Math.floor(c / 6) % 6) << 8 | v(c % 6)); }
  const g = 8 + (i - 232) * 10; return hex(g << 16 | g << 8 | g);
}
export const INK = '#d7dccb', PAPER = '#06080a';

export async function loadCast(url) {
  const got = await fetch(url), text = await (url.endsWith('.gz') ? new Response(got.body.pipeThrough(new DecompressionStream('gzip'))) : got).text();
  const rows = text.trim().split('\n').map(l => JSON.parse(l)), head = rows.shift(), marks = {};
  for (const [t, kind, what] of rows) if (kind === 'm') marks[what] = t;
  return { head, marks, pieces: rows.filter(e => e[1] === 'o'), length: rows[rows.length - 1][0] };
}

export class Player {
  constructor(cast) { this.cast = cast; this.rewind(); }
  rewind() {
    if (this.term) this.term.dispose();
    this.term = new Terminal({ cols: this.cast.head.width, rows: this.cast.head.height, scrollback: 2000, allowProposedApi: true });
    this.next = 0; this.t = -1;
  }
  async seek(t) {                                                   // the screen as it was t seconds after the program started
    if (t < this.t) this.rewind();
    let data = '';
    while (this.next < this.cast.pieces.length && this.cast.pieces[this.next][0] <= t) data += this.cast.pieces[this.next++][2];
    if (data) await new Promise(done => this.term.write(data, done));
    this.t = t;
  }
  get top() { return this.term.buffer.active.viewportY; }
  line(y) { return this.term.buffer.active.getLine(this.top + y); }
  text() {                                                          // the screen as lines of text
    return Array.from({ length: this.term.rows }, (_, y) => { const l = this.line(y); return l ? l.translateToString(true) : ''; });
  }
  // Paints columns c0..c1 and rows r0..r1 (the last ones not included) into a canvas. w, h: the size of one cell in CSS pixels.
  paint(canvas, { c0 = 0, c1 = this.term.cols, r0 = 0, r1 = this.term.rows, w = 9, h = 17, dpr = 1 } = {}) {
    const W = (c1 - c0) * w, H = (r1 - r0) * h, size = w / 0.6;          // a DM Mono letter is 0.6 of its size wide
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.lineCap = 'butt'; g.lineJoin = 'miter';
    const cell = this.term.buffer.active.getNullCell();
    for (let r = r0; r < r1; r++) {
      const line = this.line(r); if (!line) continue;
      for (let c = c0; c < c1; c++) {
        line.getCell(c, cell);
        const ch = cell.getChars(), x = (c - c0) * w, y = (r - r0) * h;
        let fg = cell.isFgRGB() ? hex(cell.getFgColor()) : cell.isFgPalette() ? palette(cell.getFgColor()) : INK;
        let bg = cell.isBgRGB() ? hex(cell.getBgColor()) : cell.isBgPalette() ? palette(cell.getBgColor()) : null;
        if (cell.isInverse()) [fg, bg] = [bg || PAPER, fg];
        if (bg && bg !== '#000000' && bg !== NAMED[0]) { g.fillStyle = bg; g.fillRect(x, y, w + 0.5, h + 0.5); }
        if (!ch || ch === ' ') continue;
        g.globalAlpha = cell.isDim() ? 0.6 : 1; g.fillStyle = g.strokeStyle = fg;
        if (!box(g, ch, x, y, w, h)) {
          g.font = `${cell.isItalic() ? 'italic ' : ''}${cell.isBold() ? 500 : 400} ${size}px 'DM Mono', monospace`;
          g.fillText(ch === '⚡' ? '⚡︎' : ch, x + w / 2, y + h * 0.5 + size * 0.34);
        }
        g.globalAlpha = 1;
      }
    }
  }
}

// Box lines, drawn from edge to edge of the cell. Single: U+2500.. ; double: U+2550..
function box(g, ch, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2, L = x, R = x + w, T = y, B = y + h, d = Math.max(1.2, w * 0.17), lw = Math.max(1, w * 0.12);
  const lines = (...paths) => { g.lineWidth = lw; for (const p of paths) { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); } return true; };
  switch (ch) {
    case '─': return lines([L, cy, R, cy]);
    case '│': return lines([cx, T, cx, B]);
    case '┌': return lines([R, cy, cx, cy, cx, B]);
    case '┐': return lines([L, cy, cx, cy, cx, B]);
    case '└': return lines([R, cy, cx, cy, cx, T]);
    case '┘': return lines([L, cy, cx, cy, cx, T]);
    case '═': return lines([L, cy - d, R, cy - d], [L, cy + d, R, cy + d]);
    case '║': return lines([cx - d, T, cx - d, B], [cx + d, T, cx + d, B]);
    case '╔': return lines([R, cy - d, cx - d, cy - d, cx - d, B], [R, cy + d, cx + d, cy + d, cx + d, B]);
    case '╗': return lines([L, cy - d, cx + d, cy - d, cx + d, B], [L, cy + d, cx - d, cy + d, cx - d, B]);
    case '╚': return lines([R, cy + d, cx - d, cy + d, cx - d, T], [R, cy - d, cx + d, cy - d, cx + d, T]);
    case '╝': return lines([L, cy + d, cx + d, cy + d, cx + d, T], [L, cy - d, cx - d, cy - d, cx - d, T]);
  }
  return false;
}

// Paints lines of plain text (a file PathFinder wrote) on the same grid, with the same letters and box lines.
// colour(line, row) may give a colour for a whole line.
export function paintText(canvas, lines, { w = 9, h = 17, dpr = 1, cols = 80, colour = () => INK } = {}) {
  const W = cols * w, H = lines.length * h, size = w / 0.6;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.font = `400 ${size}px 'DM Mono', monospace`;
  lines.forEach((line, r) => {
    g.fillStyle = g.strokeStyle = colour(line, r);
    [...line].slice(0, cols).forEach((ch, c) => {
      if (ch !== ' ' && !box(g, ch, c * w, r * h, w, h)) g.fillText(ch, c * w + w / 2, r * h + h * 0.5 + size * 0.34);
    });
  });
}
