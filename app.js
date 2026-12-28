/* FACE Clínica. Sem dependências, sem armazenamento, sem rastreamento. */
const WHATSAPP = '5587991750048'; // CONFIRMAR COM A CLÍNICA: número tirado da bio da Dra. Fernanda. Só muda aqui.
const zap = t => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const largo = () => innerWidth >= 900;
const f = n => n.toFixed(1);

/* ---------- a linha de luz ---------- */
const suave = p => { // Catmull-Rom para curvas de Bézier
  let d = '';
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i], b = p[i], c = p[i + 1], e = p[i + 2] ?? c;
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d;
};
// contorno traçado sobre a foto de perfil da base
const PERFIL = [[470, 62], [400, 95], [345, 135], [305, 190], [280, 250], [262, 308], [222, 350], [180, 384], [156, 408], [160, 437], [183, 453], [184, 472], [164, 493], [166, 512], [182, 533], [160, 550], [158, 570], [173, 590], [146, 624], [138, 656], [152, 680], [190, 691], [262, 696], [318, 714], [346, 744], [344, 788], [318, 838], [225, 868], [115, 900]];
const FORMAS = {
  arco(r) { const g = largo() ? 16 : 11, l = r.x - g, d = r.x + r.w + g, R = (d - l) / 2, t = r.y - g, b = r.y + r.h;
    return { ini: [l, b], dir: [0, -1], d: `V${f(t + R)}A${f(R)} ${f(R)} 0 0 1 ${f(d)} ${f(t + R)}V${f(b)}`, fim: [d, b], sai: [0, 1] }; },
  perfil(r) { const k = Math.min(r.w / 380, r.h / 880), ox = r.x + r.w - 480 * k, oy = r.y - 40 * k;
    const p = PERFIL.map(([x, y]) => [ox + x * k, oy + y * k]);
    return { ini: p[0], dir: [-.9, .42], d: suave(p), fim: p.at(-1), sai: [-.96, .28] }; },
  labio(r) { const X = v => f(r.x + v * r.w / 100), Y = v => f(r.y + v * r.w / 100), c = (...v) => 'C' + v.map((n, i) => i % 2 ? Y(n) : X(n)).join(' ');
    return { ini: [r.x, r.y + .24 * r.w], dir: [1, -.25], d: c(14, 19, 30, 2, 40, 2) + c(45, 2, 47, 7, 50, 7) + c(53, 7, 55, 2, 60, 2) + c(70, 2, 86, 19, 100, 24) + c(88, 41, 69, 52, 50, 52) + c(31, 52, 12, 41, 0, 24) + c(16, 27, 30, 25, 40, 23.5) + c(45, 22.7, 46, 26, 50, 26) + c(54, 26, 55, 22.7, 60, 23.5) + c(70, 25, 84, 27, 100, 24), fim: [r.x + r.w, r.y + .24 * r.w], sai: [1, -.15] }; },
  sorriso(r) { const { x, y, w, h } = r;
    return { ini: [x, y], dir: (q => [w * .1 / q, h * 1.32 / q])(Math.hypot(w * .1, h * 1.32)), d: `C${f(x + w * .1)} ${f(y + h * 1.32)} ${f(x + w * .84)} ${f(y + h * 1.38)} ${f(x + w * .955)} ${f(y + h * .1)}`, fim: [x + w * .955, y + h * .1], sai: (q => [w * .115 / q, -h * 1.28 / q])(Math.hypot(w * .115, h * 1.28)), volta: 1 }; },
  porta(r) { const l = r.x, d = r.x + r.w, b = r.y + r.h, R = r.w / 2, q = 26;
    return { ini: [d, r.y + R], dir: [0, 1], d: `V${f(b - q)}Q${f(d)} ${f(b)} ${f(d - q)} ${f(b)}H${f(l + q)}Q${f(l)} ${f(b)} ${f(l)} ${f(b - q)}V${f(r.y + R)}A${f(R)} ${f(R)} 0 0 1 ${f(d)} ${f(r.y + R)}`, fim: [d, r.y + R], sai: [0, 1] }; },
};
const liga = (a, forma, xl, passa) => { // caminho entre duas formas, descendo pela margem
  const [x0, y0] = a.fim, [x1, y1] = forma.ini, [dx, dy] = forma.dir, vao = y1 - y0, W = document.documentElement.clientWidth;
  if (a.volta) { const c = Math.min(80, W * .06), topo = y0 - c * 1.5; // o sorriso termina e a linha faz a curva de descida
    const lx = Math.min(xl, W - 9);
    return `C${f(x0 + a.sai[0] * c * 1.5)} ${f(y0 + a.sai[1] * c * 1.5)} ${f(lx)} ${f(topo)} ${f(lx)} ${f(y0 + c * .8)}V${f(y1 - vao * .45)}C${f(lx)} ${f(y1 - vao * .2)} ${f(x1)} ${f(y1 - vao * .25)} ${f(x1)} ${f(y1)}`; }
  if (passa) { // troca de margem num trecho sem texto e desce até o sorriso
    const [xe, ya, yb] = passa, c = Math.min(90, (y1 - yb) * .4), m = (yb - ya) * .62, s = Math.max(60, Math.abs(xl - x0) * 1.1);
    return `C${f(x0 + a.sai[0] * s * .5)} ${f(y0 + a.sai[1] * s * .5)} ${f(xl)} ${f(y0 + s * .4)} ${f(xl)} ${f(y0 + s)}V${f(ya)}C${f(xl)} ${f(ya + m)} ${f(xe)} ${f(yb - m)} ${f(xe)} ${f(yb)}V${f(y1 - c)}C${f(xe)} ${f(y1 - c * .5)} ${f(x1 - dx * c * .5)} ${f(y1 - dy * c * .5)} ${f(x1)} ${f(y1)}`; }
  const h = Math.min(vao * .4, Math.max(90, Math.abs(xl - x0) * 1.1)), k = Math.min(vao * .4, Math.max(110, Math.abs(xl - x1) * .9)), t = Math.min(k * .9, Math.max(30, Math.abs(xl - x1) * .55));
  return `C${f(x0 + a.sai[0] * h * .5)} ${f(y0 + a.sai[1] * h * .5)} ${f(xl)} ${f(y0 + h * .4)} ${f(xl)} ${f(y0 + h)}V${f(y1 - k)}C${f(xl)} ${f(y1 - k * .35)} ${f(x1 - dx * t)} ${f(y1 - dy * t)} ${f(x1)} ${f(y1)}`;
};
const NS = 'http://www.w3.org/2000/svg', casa = $('#casa');
const par = svg => ['h', 'n'].map(c => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', c); svg.append(p); return p; });
let trechos = [], feito = 0, alvo = 0, passo = 0, abrindo = !calmo, larg = 0, alt = 0;

const travessia = (topo, x) => { // no celular, por trás da foto do Dr. Wallid; no computador, entre as duas seções
  const fo = $('.q-w figure').getBoundingClientRect(), q = $('.q-w').getBoundingClientRect(), d = $('.depois').getBoundingClientRect();
  return largo() ? [x, q.bottom - topo - 20, d.top - topo - 10] : [x, fo.top - topo + 6, fo.bottom - topo - 6]; };
function montar() {
  const m = casa.getBoundingClientRect(), W = casa.clientWidth;
  if (Math.abs(m.height - alt) < 1 && W === larg) return;
  const fr = trechos.length ? feito / total() : 0;
  larg = W; alt = m.height;
  let ant = null;
  $$('[data-traco]').forEach((el, i) => {
    const b = el.getBoundingClientRect();
    const r = { x: b.left - m.left, y: b.top - m.top, w: b.width, h: b.height };
    const s = FORMAS[el.dataset.traco](r);
    const gut = largo() ? 30 : 11;
    let d = ant ? `M${f(ant.fim[0])} ${f(ant.fim[1])}` + liga(ant, s, ant.lado !== 'e' ? W - gut : largo() ? s.ini[0] - 130 : gut, el.dataset.traco === 'sorriso' && travessia(m.top, gut)) : `M${f(s.ini[0])} ${f(s.ini[1])}`;
    d += s.d;
    ant = { ...s, lado: el.dataset.lado };
    let t = trechos[i];
    if (!t) { const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'luz'); svg.setAttribute('aria-hidden', 'true'); casa.prepend(svg); t = trechos[i] = { svg, p: par(svg) }; }
    t.svg.setAttribute('width', W); t.svg.setAttribute('height', 10);
    t.p.forEach(p => p.setAttribute('d', d));
    const L = t.len = t.p[1].getTotalLength(), N = 90; t.tab = []; let my = -1e9;
    for (let j = 0; j <= N; j++) { my = Math.max(my, t.p[1].getPointAtLength(L * j / N).y); t.tab.push(my); }
    t.p.forEach(p => { p.style.strokeDasharray = `${L} ${L + 20}`; });
    t.visto = -1;
  });
  if (fr) feito = fr * total();
  mirar();
}
const total = () => trechos.reduce((a, t) => a + t.len, 0);
function mirar() { // até onde a linha deve ir para esta altura de rolagem
  const y = scrollY + innerHeight * .74; let ac = 0, a = 0;
  for (const t of trechos) { let j = 0; while (j < 90 && t.tab[j + 1] <= y) j++;
    if (t.tab[0] > y) break; a = ac + t.len * j / 90; if (j < 90) break; ac += t.len; }
  if (trechos[0]) a = Math.max(a, trechos[0].len);
  if (scrollY + innerHeight > document.documentElement.scrollHeight - 60) a = total();
  if ($('.carta').getBoundingClientRect().top < innerHeight * .5) a = total(); // a porta se fecha quando a carta está à vista
  alvo = Math.max(alvo > total() ? 0 : alvo, a);
  if (!passo) passo = requestAnimationFrame(andar);
}
function pintar() { let ac = 0;
  for (const t of trechos) { const v = Math.max(0, Math.min(t.len, feito - ac)); ac += t.len;
    if (v !== t.visto) { t.visto = v; t.p.forEach(p => { p.style.strokeDashoffset = t.len - v; p.style.visibility = v ? '' : 'hidden'; }); } } }
let antes = 0;
function andar(agora) {
  const dt = Math.min(50, agora - (antes || agora - 16)); antes = agora;
  if (calmo) feito = alvo;
  else { const falta = alvo - feito; feito += abrindo ? Math.min(falta, falta * dt / 420 + dt * .12) : Math.min(falta, falta * (1 - Math.exp(-dt / 190)) + dt * .05); }
  pintar();
  if (abrindo && feito > trechos[0].len * .42) $('.arco').classList.add('acesa');
  if (abrindo && feito > trechos[0].len * .95) abrindo = false;
  if (alvo - feito > .5) passo = requestAnimationFrame(andar); else { passo = 0; antes = 0; }
}

/* ---------- figuras das visões ---------- */
const FIGURAS = {
  camadas() { let d = 'M46 92', y = 92; // quatro profundidades, uma linha só
    for (let i = 0; i < 4; i++) { const v = i % 2, a = v ? 354 : 46, b = v ? 46 : 354, s = v ? -1 : 1, q = 34 - i * 9;
      d += `C${a + s * 110} ${y - q} ${b - s * 130} ${y + q} ${b} ${y}`;
      if (i < 3) { const n = y + 98; d += `C${b + s * 52} ${y - q * .35} ${b + s * 52} ${n + 6} ${b} ${n}`; y = n; } }
    return d; },
  dente() { const p = [], T = 4.25, base = -Math.PI / 2; // contorno de um incisivo em espiral
    for (let i = 0; i <= 330; i++) { const u = i / 330, a = base + u * T * 2 * Math.PI, k = 1 - u * .74, c = Math.cos(a), s = Math.sin(a), e = 2 / 3.1;
      const X = Math.sign(c) * Math.abs(c) ** e, Y = Math.sign(s) * Math.abs(s) ** e;
      p.push([200 + X * k * (118 + 26 * Y), 240 + Y * k * 205]); }
    return `M${p[0].map(f).join(' ')}` + suave(p); },
  arcada() { const p = [], N = 14, C = t => { const a = Math.PI * (1 - t); return [200 + 158 * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .8, 415 - 340 * Math.sin(a) ** .72]; };
    const pts = Array.from({ length: 1401 }, (_, i) => C(i / 1400)), L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const W = Array.from({ length: N }, (_, i) => [1.35, 1.35, 1.05, 1, .95, .9, 1.12][i < 7 ? i : 13 - i]), S = W.reduce((a, b) => a + b), em = v => { let j = L.findIndex(l => l >= v * L.at(-1)); j = Math.max(1, j < 0 ? 1399 : Math.min(j, 1399)); const [x, y] = pts[j], a = pts[j - 1], b = pts[j + 1], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x, y, (b[1] - a[1]) / h, -(b[0] - a[0]) / h]; };
    let ac = 0, d = ''; W.forEach((w, i) => { const [x, y] = em(ac / S), m = em((ac + w / 2) / S); ac += w; const g = em(ac / S), k = 40; if (!i) d = `M${f(x)} ${f(y)}`;
      const ax = x + (m[2] * .8 + 0) * k, ay = y + m[3] * .8 * k; d += `C${f(ax)} ${f(ay)} ${f(g[0] + m[2] * .8 * k)} ${f(g[1] + m[3] * .8 * k)} ${f(g[0])} ${f(g[1])}`; });
    return d; },
  alinho() { // a mesma linha, três vezes: irregular, mais calma, no lugar
    const j = [-20, 26, -34, 14, -10, 36, -28, 18, -22], x = i => 58 + i * 35.5; let d = '';
    [[96, 1], [236, .4], [376, 0]].forEach(([y, k], n) => { const lado = n === 1 ? 1 : -1;
      const fila = j.map((v, i) => [x(i), y + v * k * -lado + (n > 1 ? (1 - ((i - 4) / 4) ** 2) * 14 : 0)]); if (n === 1) fila.reverse();
      const [a, b] = fila[0]; d += n ? `C${a + lado * 56} ${y - 140} ${a + lado * 56} ${b + 4} ${a} ${b}` : `M${a} ${b}`; d += suave(fila); });
    return d;
  },
};
$$('[data-figura]').forEach(s => { const d = FIGURAS[s.dataset.figura](); par(s).forEach(p => p.setAttribute('d', d)); });
const tracar = s => $$('path', s).forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L;
  if (!calmo) p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 3400, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'backwards' }); });

/* ---------- visões com endereço próprio e botão voltar ---------- */
const visoes = Object.fromEntries($$('.visao').map(v => [v.id, v]));
const titulo = document.title; let aberta = null, origem = null, daCasa = false;
if ('scrollRestoration' in history && visoes[location.hash.slice(1)]) document.documentElement.style.scrollBehavior = 'auto';
function rota() {
  const id = decodeURIComponent(location.hash.slice(1)), v = visoes[id] ?? null;
  if (v === aberta) return;
  if (aberta) aberta.classList.remove('aberta');
  const veio = aberta; aberta = v;
  document.body.classList.toggle('preso', !!v); casa.inert = !!v; $('.convite-fixo').inert = !!v;
  document.title = v ? `${v.dataset.nome} | FACE Clínica` : titulo;
  if (v) { v.classList.add('aberta'); v.scrollTop = 0; const s = $('.figura', v); if (s) tracar(s); v.focus({ preventScroll: true }); }
  else if (veio) (origem ?? $(`.cui-listas a[href="#${veio.id}"]`))?.focus({ preventScroll: !!origem });
}
addEventListener('hashchange', rota);
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="#"]'); if (!a) return;
  const id = a.hash.slice(1);
  if (a.closest('.cui-listas') && visoes[id]) { origem = a; daCasa = true; }
  if (a.classList.contains('v-proximo')) { e.preventDefault(); location.replace(a.hash); } // o voltar leva à lista, não a cada serviço
  if (a.classList.contains('v-fechar')) { if (daCasa) { e.preventDefault(); daCasa = false; history.back(); } else origem = null; }
});
addEventListener('popstate', () => { if (!visoes[location.hash.slice(1)]) daCasa = false; });
addEventListener('keydown', e => { if (e.key === 'Escape' && aberta) $('.v-fechar', aberta).click(); });
Object.values(visoes).forEach(v => { v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true');
  v.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const q = $$('a', v), i = q.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); q.at(-1).focus(); } else if (!e.shiftKey && i === q.length - 1) { e.preventDefault(); q[0].focus(); } }); });
$$('[data-zap]').forEach(a => { a.href = zap(`Olá, FACE. Vim pelo link de vocês e gostaria de conversar sobre ${a.textContent.replace('Conversar sobre ', '')}.`); });

/* ---------- a carta ---------- */
const juntar = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
const ficha = $('#convite'), msg = $('#mensagem');
function escrever() {
  const nome = ficha.nome.value.trim().replace(/\s+/g, ' ');
  const c = $$('[name=cuidar]:checked', ficha).map(i => i.value), r = $('[name=receber]:checked', ficha)?.value;
  const t = ['Olá, FACE.', nome && `Meu nome é ${nome}.`,
    !c.length ? 'Vim pelo link de vocês.' : c[0] === '?' ? 'Vim pelo link de vocês e ainda quero descobrir por onde começar.' : `Vim pelo link de vocês e gostaria de cuidar ${juntar(c)}.`,
    r && `Na visita, ${r}.`, 'Podemos combinar a minha visita?'].filter(Boolean).join(' ');
  msg.textContent = t; $('#enviar').href = zap(t);
}
ficha.addEventListener('input', e => {
  if (e.target.name === 'cuidar' && e.target.checked) $$('[name=cuidar]', ficha).forEach(i => { if ((i.value === '?') !== (e.target.value === '?')) i.checked = false; });
  escrever(); });
ficha.addEventListener('submit', e => e.preventDefault());
ficha.reset(); escrever();

/* ---------- entrada dos textos e convite fixo ---------- */
if ('IntersectionObserver' in window) {
  if (!calmo) { const o = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.remove('espera'); o.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.surge').forEach(e => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('espera'); o.observe(e); } }); }
}
const fixo = $('.convite-fixo'); let yAntes = scrollY, subindo = false;
function convite() {
  const h = innerHeight, y = h - 44, d = $('.depois').getBoundingClientRect(), v = $('.visita').getBoundingClientRect();
  if (Math.abs(scrollY - yAntes) > 6) { subindo = scrollY < yAntes; yAntes = scrollY; } // só aparece quando a pessoa volta
  fixo.classList.toggle('vem', subindo && $('.escuta').getBoundingClientRect().top < h * .5 && v.top > h * .8);
  fixo.classList.toggle('claro', d.top < y && d.bottom > y);
}
addEventListener('scroll', () => { mirar(); convite(); }, { passive: true });
new ResizeObserver(montar).observe(casa);
document.fonts?.ready.then(() => { montar(); convite(); });
if (calmo) $('.arco').classList.add('acesa');
setTimeout(() => $('.arco').classList.add('acesa'), 2500); // garantia: a foto sempre aparece
montar(); convite(); rota();
