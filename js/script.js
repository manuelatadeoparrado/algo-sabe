// =============================================================
// ALGO · V3
// 1. Entrada: Algo llega a su casa y se presenta (rápido, sin preguntas)
// 2. La casa de Algo: modo algoritmo / modo real y 4 juegos (juegos.js)
// 3. Habla con Algo: te analiza a ti con lo que has hecho y escrito.
//    A la 3.ª pregunta se estropea y te enseña su ficha sobre ti.
// Nada se guarda ni se envía: todo vive en esta pestaña.
// =============================================================

const $ = (s) => document.querySelector(s);
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const azar = (l) => l[Math.floor(Math.random() * l.length)];
const limpiar = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const euros = (n) => n.toFixed(2).replace('.', ',') + ' €';

// ---------- poses de Algo (img/pose-N.webp) ----------
const POSE = { quieto: 1, saluda: 2, habla: 3, anda: 4, anda2: 5, empuja: 6, salta: 7, sentado: 8, piensa: 9, rie: 10, sorpresa: 11, saturado: 12, movil: 13, corre: 14, lado: 15, baila: 16, brinco: 17, sentadoSaluda: 18, duerme: 19, senala: 20, tapaOjos: 21, espalda: 22, ladoIzq: 23 };
// las poses 14-23 están en la raíz del repo, las demás en img/
const rutaPose = (n) => `img/pose-${n}.webp`;
Object.values(POSE).forEach((n) => { const i = new Image(); i.src = rutaPose(n); });
function pose(img, nombre) {
  // Algo en alta calidad: solo cambia la cara (ríe o normal); el movimiento lo hace el CSS
  if (img.closest('.cuerpo-hd')) {
    img.dataset.fija = ['rie', 'baila', 'brinco'].includes(nombre) ? 'rie' : 'base';
    img.src = `img/algo-${img.dataset.fija}.webp`;
    return;
  }
  const n = POSE[nombre] || 1;
  img.src = rutaPose(n);
  const cuerpo = img.closest('.cuerpo');
  if (cuerpo) { cuerpo.dataset.pose = n; cuerpo.style.setProperty('--forma', `url(img/pose-${n}.webp)`); }
}

// ---------- Algo habla: mueve la boca un rato ----------
function hablarImg(img, ms) {
  clearInterval(img._boca);
  const fija = () => `img/algo-${img.dataset.fija || 'base'}.webp`;
  let abierta = false;
  img._boca = setInterval(() => { abierta = !abierta && Math.random() > 0.2; img.src = abierta ? 'img/algo-habla.webp' : fija(); }, 130);
  setTimeout(() => { clearInterval(img._boca); img.src = fija(); }, ms);
}
// parpadeo de todos los Algo en alta calidad
(function parpadeoHD() {
  setTimeout(() => {
    document.querySelectorAll('.cuerpo-hd img').forEach((img) => {
      if (img.src.includes('algo-base') && Math.random() > 0.4) {
        img.src = 'img/algo-parpadea.webp';
        setTimeout(() => { if (img.src.includes('parpadea')) img.src = 'img/algo-base.webp'; }, 130);
      }
    });
    parpadeoHD();
  }, 2200 + Math.random() * 2500);
})();

// ---------- Algo está vivo: parpadea ----------
function darVida(c) {
  const img = c.querySelector('img');
  const n = (img.src.match(/pose-(\d+)/) || [0, 1])[1];
  c.dataset.pose = n;
  c.style.setProperty('--forma', `url(img/pose-${n}.webp)`);
  const parpadear = () => {
    c.classList.add('parpadea');
    setTimeout(() => c.classList.remove('parpadea'), 130);
    setTimeout(parpadear, 2200 + Math.random() * 3500);
  };
  setTimeout(parpadear, 1000 + Math.random() * 2000);
}
document.querySelectorAll('.cuerpo:not(.cuerpo-hd)').forEach(darVida);

// =============================================================
// LO QUE ALGO VA SABIENDO DE TI (solo en memoria)
// =============================================================
const huella = { inicio: Date.now(), juegos: {}, objetos: 0, real: 0, algoritmo: 0, teclas: 0, borrados: 0, primeraTecla: 0, ultimaTecla: 0 };

// =============================================================
// CAMBIAR DE ESCENA
// =============================================================
const ESCENAS = ['entrada', 'habitacion', 'hablar'];
function irA(escena) {
  if (!ESCENAS.includes(escena)) escena = 'entrada';
  document.body.dataset.escena = escena;
  setTimeout(actualizarPasos, 0);
  $('#donde').textContent = { entrada: 'entrada', habitacion: 'su casa', peluche: 'tu peluche', hablar: 'hablando con algo' }[escena];
  if (escena === 'entrada') intro();
  if (escena === 'habitacion') entrarHabitacion();
  if (escena === 'hablar') entrarHablar();
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-ir]');
  if (!a) return;
  e.preventDefault();
  if (a.dataset.reiniciar) reiniciarChat();
  if (location.hash !== '#' + a.dataset.ir) history.pushState(null, '', '#' + a.dataset.ir);
  irA(a.dataset.ir);
});
window.addEventListener('popstate', () => irA(location.hash.slice(1)));

// los 3 pasos de arriba: dónde estás y qué te falta
let cuadernoVisto = false;
function actualizarPasos() {
  const esc = document.body.dataset.escena;
  const hecho = { 1: jugados.size > 0, 2: chat.terminado, 3: fin.hecho };
  const actual = esc === 'hablar' ? 2 : esc === 'habitacion' ? (!$('#final').hidden ? 3 : 1) : 0;
  const sig = [1, 2, 3].find((k) => !hecho[k]);
  document.querySelectorAll('#pasos li').forEach((li) => {
    const n = +li.dataset.paso;
    li.classList.toggle('hecho', !!hecho[n]);
    li.classList.toggle('actual', n === actual);
    li.classList.toggle('siguiente', n === sig && n !== actual);
  });
  const pf = $('#paso-final'); if (pf) pf.disabled = !chat.terminado;
  actualizarColumpio();
  const cta = $('#ir-hablar'); if (cta) { const ver = esc === 'habitacion' && jugados.size >= 3 && !chat.terminado && $('#juego').hidden && $('#final').hidden; if (ver && cta.hidden) Sonido.play('notif'); cta.hidden = !ver; }
  document.body.classList.toggle('cuaderno-listo', !!(chat.terminado && chat.aprende !== null));
}

// =============================================================
// 1 · ALGO LLEGA A SU CASA (unos 3 segundos)
// =============================================================
let introEmpezada = false, introLista = false;
const entrada = $('#entrada');
const algoEntra = $('#algo-entra');
const globoEntrada = $('#globo-entrada');

async function escribirGlobo(globo, texto, ms = 28) {
  hablarImg(algoEntra.querySelector('img'), texto.length * ms + 300);
  globo.hidden = true; void globo.offsetWidth;
  globo.textContent = ''; globo.hidden = false;
  for (const l of texto) { globo.textContent += l; await esperar(ms); }
}

async function intro() {
  if (introEmpezada) return;
  introEmpezada = true;
  const img = algoEntra.querySelector('img');
  pose(img, 'corre');
  algoEntra.classList.add('andando');
  const paso = setInterval(() => pose(img, img.src.includes('pose-14') ? 'lado' : 'corre'), 220);
  await esperar(50);
  entrada.classList.add('llega');
  await esperar(1000);
  clearInterval(paso);
  if (introLista) return;
  algoEntra.classList.remove('andando');
  entrada.classList.add('abierta');
  pose(img, 'lado');
  await esperar(160);
  pose(img, 'saluda');
  await escribirGlobo(globoEntrada, ENTRADA.frases[0]);
  await esperar(450);
  if (introLista) return;
  $('#opciones').hidden = false;
  await escribirGlobo(globoEntrada, ENTRADA.frases[1]);
  terminarIntro();
}
function terminarIntro() {
  if (introLista) return;
  introLista = true;
  introEmpezada = true;
  entrada.classList.add('llega', 'abierta', 'lista');
  algoEntra.classList.remove('andando');
  pose(algoEntra.querySelector('img'), 'saluda');
  if (globoEntrada.hidden || !globoEntrada.textContent) { globoEntrada.textContent = ENTRADA.frases[1]; globoEntrada.hidden = false; }
  $('#opciones').hidden = false;
}
$('#saltar').addEventListener('click', terminarIntro);
entrada.addEventListener('pointerdown', (e) => { if (!introLista && !e.target.closest('a')) terminarIntro(); });
algoEntra.addEventListener('click', () => { if (introLista) escribirGlobo(globoEntrada, azar(ENTRADA.toques), 18); });
algoEntra.style.pointerEvents = 'auto';

// =============================================================
// 2 · LA CASA DE ALGO
// =============================================================
const cuarto = $('#cuarto');
const algoCuarto = $('#algo-cuarto');
const imgCuarto = algoCuarto.querySelector('img');
const globoCuarto = $('#globo-cuarto');
let pie = { x: 50, y: 86, esc: 1 };
let andando = false;
let primeraVisita = true;
const jugados = new Set();

function modoActual() { return document.body.classList.contains('modo-real') ? 'real' : 'algoritmo'; }

OBJETOS.forEach((o) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'objeto ' + (o.modo === 'real' ? 'real' : 'alg') + (o.id === 'cuaderno' ? ' cuaderno-obj' : '') + (o.juego ? ' es-juego' : '');
  b.style.setProperty('--x', o.x + '%');
  b.style.setProperty('--y', o.y + '%');
  b.innerHTML = `<span>${o.id === 'cuaderno' ? '✦ el cuaderno de algo' : o.juego ? '✦ ' + JUEGOS[o.juego].titulo : o.nombre}</span>`;
  b.setAttribute('aria-label', o.id === 'cuaderno' ? 'algo escondido' : (o.juego ? `${o.nombre}: jugar a ${JUEGOS[o.juego].titulo}` : o.nombre));
  b.addEventListener('click', () => irObjeto(o));
  o.btn = b;
  $('#objetos').appendChild(b);
});

function colocarAlgo() {
  algoCuarto.style.left = pie.x + '%';
  algoCuarto.style.top = pie.y + '%';
  algoCuarto.style.setProperty('--esc', pie.esc.toFixed(2));
}
function decir(texto) {
  Sonido.oso(texto);
  globoCuarto.hidden = true; void globoCuarto.offsetWidth;
  globoCuarto.textContent = texto;
  globoCuarto.style.left = Math.min(Math.max(pie.x, 16), 84) + '%';
  globoCuarto.style.top = Math.max(pie.y - 24 * pie.esc - 1, 14) + '%';
  globoCuarto.hidden = false;
  hablarImg(imgCuarto, Math.min(2400, 400 + texto.length * 40));
}

async function irObjeto(o) {
  if (andando) return;
  andando = true;
  globoCuarto.hidden = true;
  huella.objetos++;
  visitados.add(o.modo + o.id); o.btn.classList.remove('pista');
  const x = Math.min(Math.max(o.x + (o.x < 50 ? 7 : -7), 9), 91);
  const y = Math.min(Math.max(o.y + 16, 62), 93);
  algoCuarto.classList.toggle('izquierda', x < pie.x);
  algoCuarto.classList.add('andando');
  pose(imgCuarto, 'corre');
  const paso = setInterval(() => pose(imgCuarto, imgCuarto.src.includes('pose-14') ? 'lado' : 'corre'), 230);
  pie = { x, y, esc: 0.75 + ((y - 62) / 31) * 0.4 };
  colocarAlgo();
  await esperar(1100);
  clearInterval(paso);
  algoCuarto.classList.remove('andando');

  if (o.id === 'cuaderno' && !chat.terminado) {
    pose(imgCuarto, 'tapaOjos');
    decir('mi cuaderno. aún no hay nada tuyo. primero habla conmigo');
  } else if (o.id === 'cuaderno') {
    pose(imgCuarto, 'sorpresa');
    decir('eh! mi cuaderno. no lo leas…');
    await esperar(900);
    abrirCuaderno();
  } else if (o.juego) {
    const modo = modoActual();
    pose(imgCuarto, 'senala');
    decir(JUEGOS[o.juego].antes[modo]);
    await esperar(1100);
    abrirJuego(o.juego, modo);
  } else {
    pose(imgCuarto, modoActual() === 'real' ? 'sorpresa' : 'habla');
    decir(o.algo);
  }
  setTimeout(() => pose(imgCuarto, 'quieto'), 1500);
  andando = false;
}

// si no haces nada, Algo se sienta y luego se duerme
// Algo toma la iniciativa: si no haces nada, te dice que investigues y te señala una cosa que aún no has tocado
const visitados = new Set();
let ini = 0, nIni = 0;
const FRASES_INI = {
  primera: ['oye, investiga q hay por mi habitación', 'no te quedes ahí. mira lo q tengo por aquí'],
  juego: (o) => [`mira ${o.nombre}. tócalo`, `${o.nombre} brilla. por algo será`, `${o.nombre}... creo q te va a gustar`],
  cosa: (o) => [`¿has mirado ${o.nombre}? yo lo tengo muy visto`, `ahí hay algo en ${o.nombre}. toca, toca`],
  real: (o) => [`esto es raro, no sale en mi feed. mira ${o.nombre}`, `ayúdame a mirar ${o.nombre}. no lo entiendo`]
};
function programarIniciativa(ms) { clearTimeout(ini); ini = setTimeout(iniciativa, ms); }
async function iniciativa() {
  const libre = document.body.dataset.escena === 'habitacion' && !andando && juego.hidden && $('#final').hidden && !document.querySelector('.contexto:not([hidden])');
  if (!libre) return programarIniciativa(8000);
  const modo = modoActual();
  const pend = OBJETOS.filter((o) => o.modo === modo && !visitados.has(o.modo + o.id) && o.id !== 'cuaderno');
  document.querySelectorAll('.objeto.pista').forEach((b) => b.classList.remove('pista'));
  if (!pend.length) {
    if (!chat.terminado && jugados.size) { pose(imgCuarto, 'senala'); decir('ya has mirado casi todo. ven a hablar conmigo'); setTimeout(() => pose(imgCuarto, 'quieto'), 1600); }
    return programarIniciativa(20000);
  }
  const o = pend.find((x) => x.juego) && nIni % 2 === 0 ? azar(pend.filter((x) => x.juego)) : azar(pend);
  const frases = nIni === 0 ? FRASES_INI.primera : (modo === 'real' ? FRASES_INI.real(o) : (o.juego ? FRASES_INI.juego(o) : FRASES_INI.cosa(o)));
  nIni++;
  o.btn.classList.add('pista');
  pose(imgCuarto, 'senala');
  decir(azar(frases));
  setTimeout(() => pose(imgCuarto, 'quieto'), 1800);
  programarIniciativa(15000);
}
let reposo = 0;
function despertar() {
  clearTimeout(reposo);
  if (document.body.dataset.escena !== 'habitacion') return;
  reposo = setTimeout(() => {
    if (andando || !juego.hidden) return;
    pose(imgCuarto, 'sentadoSaluda');
    reposo = setTimeout(() => { if (!andando && juego.hidden) pose(imgCuarto, 'duerme'); }, 9000);
  }, 8000);
}
cuarto.addEventListener('pointerdown', () => {
  programarIniciativa(14000);
  if (imgCuarto.src.includes('pose-19') && !andando) { pose(imgCuarto, 'brinco'); globoCuarto.hidden = true; setTimeout(() => pose(imgCuarto, 'quieto'), 500); }
  despertar();
});

// Algo se columpia del interruptor para que se vea que se puede cambiar de habitación
let columpioUsado = false, columpioListo = false, columpioDicho = false;
function actualizarColumpio() {
  const sw = $('#interruptor');
  const ver = document.body.dataset.escena === 'habitacion' && !columpioUsado && (columpioListo || jugados.size > 0) && juego.hidden && $('#final').hidden;
  if (ver && !columpioDicho) { columpioDicho = true; setTimeout(() => { decir('¿y si cambias de habitación? dale al interruptor'); pose(imgCuarto, 'senala'); setTimeout(() => pose(imgCuarto, 'quieto'), 1800); }, 600); }
  sw.classList.toggle('llama', ver);
}
function cambiarModo(real) {
  document.body.classList.toggle('modo-real', real);
  $('#interruptor').setAttribute('aria-pressed', real);
}
$('#interruptor').addEventListener('click', () => {
  columpioUsado = true; actualizarColumpio();
  const real = !document.body.classList.contains('modo-real');
  cambiarModo(real);
  huella[real ? 'real' : 'algoritmo']++;
  pose(imgCuarto, real ? 'baila' : 'movil');
  decir(real ? 'eh, ¿q es esto? esto no sale en mi feed' : 'así mejor. todo como me lo enseñan');
});

function entrarHabitacion() {
  if (!columpioListo) setTimeout(() => { columpioListo = true; actualizarColumpio(); }, 14000);
  pintarCree();
  programarIniciativa(6500);
  colocarAlgo();
  pintarPista();
  despertar();
  if (!primeraVisita) return;
  primeraVisita = false;
  pose(imgCuarto, 'saluda');
  cambiarModo(false);
  setTimeout(() => decir('mi casa, como la ve instagram. toca lo q tiene ✦ para jugar. luego hablamos'), 350);
}


// =============================================================
// LO QUE ALGO CREE DE TI · récords · comparación · reacciones · ficha
// Todo sale de lo que has hecho de verdad en los juegos (huella.juegos).
// =============================================================
const REC = (() => { try { return JSON.parse(localStorage.getItem('algo-records') || '{}'); } catch (e) { return {}; } })();
const guardarRec = () => { try { localStorage.setItem('algo-records', JSON.stringify(REC)); } catch (e) {} };
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const REGLAS_REC = {
  maqueta: { mejor: 'alto', vale: (h) => h.pisos > 0, valor: (h) => h.pisos, texto: (n) => plural(n, 'piso', 'pisos') },
  coche: { mejor: 'bajo', vale: (h, modo) => modo !== 'real' || h.meta, valor: (h) => h.choques, texto: (n) => plural(n, 'choque', 'choques') },
  compras: { mejor: 'bajo', vale: (h) => h.puestos >= 4, valor: (h) => h.segundos, texto: (n) => `vestirte en ${n} s` }
};
function registrarRecord(id, modo, h) {
  const R = REGLAS_REC[id];
  if (!R || !h || !R.vale(h, modo)) return null;
  const clave = id + '-' + modo, v = R.valor(h), antes = REC[clave];
  const nuevo = !antes || (R.mejor === 'alto' ? v > antes.v : v < antes.v);
  if (nuevo) { REC[clave] = { v }; guardarRec(); }
  return { v, record: REC[clave].v, nuevo, primera: !antes, texto: R.texto(REC[clave].v) };
}
const INTERR = {
  coche: (h) => h.vistos || 0,
  julio: (h) => h.anuncios || 0,
  compras: (h) => (h.desvios || 0) + (h.noGracias || 0),
  maqueta: (h) => (h.avisos || 0) + (h.delante || 0)
};
function pintarFinalExtra(id, modo, h) {
  const n = INTERR[id](h);
  const otra = huella.juegos[id + '-algoritmo'];
  $('#final-comparar').textContent = modo === 'algoritmo'
    ? `Versión Instagram: ${plural(n, 'interrupción', 'interrupciones')}. Versión de verdad: 0.`
    : (otra ? `Versión de verdad: 0 interrupciones. En la de Instagram tuviste ${INTERR[id](otra)}.` : 'Versión de verdad: 0 interrupciones. Prueba la de Instagram para comparar.');
  const rc = registrarRecord(id, modo, h), el = $('#final-record');
  el.hidden = !rc;
  if (rc) {
    el.classList.toggle('nuevo', rc.nuevo && !rc.primera);
    if (rc.nuevo && !rc.primera) setTimeout(() => Sonido.play('record'), 600);
    el.textContent = rc.nuevo && !rc.primera ? `nuevo récord: ${REGLAS_REC[id].texto(rc.v)}` : (rc.primera ? `primer récord: ${rc.texto}` : `tu récord: ${rc.texto}`);
  }
}
const REACC = {
  coche: {
    algoritmo: ['jaja, ese anuncio era mío', 'mira, un reel. no mires la carretera', 'te dije que no se veía nada', 'cierra eso, o no. tú sabrás'],
    real: ['uy, qué silencio. se ve todo', 'así sí se conduce']
  },
  julio: {
    algoritmo: ['no toques ese. bueno, toca', 'todo esto lo has pedido tú, creo', 'jaja, cómo brilla'],
    real: ['solo tú y Julio. qué paz']
  },
  compras: {
    algoritmo: ['dale, que se acaba', 'ese me queda bien, seguro', 'oferta! corre', 'no me mires así, es el algoritmo'],
    real: ['elige lo que te guste', 'te queda bien']
  },
  maqueta: {
    algoritmo: ['concéntrate. ignora el anuncio', 'q importante es todo, ¿no?', 'no mires el aviso, no mires'],
    real: ['con calma. nadie corre', 'vas muy bien']
  }
};
function etiquetasAlgo() {
  const J = huella.juegos, g = (k) => J[k] || null, e = [];
  const c = g('compras-algoritmo'), cr = g('compras-real'), co = g('coche-algoritmo'), cor = g('coche-real');
  const ju = g('julio-algoritmo'), jur = g('julio-real'), ma = g('maqueta-algoritmo'), mar = g('maqueta-real');
  if (c) {
    if (c.compras > 0) e.push('le gusta comprar');
    if (c.abandonos > 0) e.push('desconfía de las ofertas');
    else if (c.noGracias >= 2) e.push('no se deja convencer');
  }
  if (cr && cr.puestos >= 4) e.push('se viste a su manera');
  if (co) e.push(co.cerrados > 0 ? 'cierra el ruido' : 'se deja llevar por el ruido');
  if (cor && cor.meta) e.push('llega hasta la meta');
  if (ju) e.push(ju.tocados > ju.cerrados ? 'mira lo que brilla' : 'ignora los anuncios');
  if (jur) e.push('juega sin prisa');
  if (ma) e.push(ma.tocados > 0 ? 'pica con los avisos' : 'se concentra con ruido');
  if (mar && mar.pisos >= 8) e.push('paciente');
  if (huella.objetos > 2) e.push('cotillea');
  return e;
}
function pintarCree() {
  const el = $('#cree'); if (!el) return;
  const e = etiquetasAlgo().slice(0, 5);
  el.innerHTML = `<b>Lo que Algo cree de ti</b>` + (e.length ? e.map((t) => `<span class="cree-chip">${t}</span>`).join('') : '<span class="cree-chip vacio">aún no sé nada. juega</span>');
}
function quienEres() {
  let pica = 0, resiste = 0, hay = false;
  const J = huella.juegos;
  ['compras', 'coche', 'julio', 'maqueta'].forEach((id) => {
    const h = J[id + '-algoritmo']; if (!h) return; hay = true;
    pica += (h.compras || 0) + (h.tocados || 0);
    resiste += (h.noGracias || 0) + (h.abandonos || 0) + (h.cerrados || 0);
  });
  if (!hay) return 'alguien que aún no me ha dado datos';
  return pica > resiste ? 'alguien a quien se le vende fácil' : (resiste > pica ? 'alguien que no se deja' : 'alguien difícil de leer');
}
function datosFicha() {
  const J = huella.juegos, d = [];
  const c = J['compras-algoritmo'], co = J['coche-algoritmo'], ma = J['maqueta-algoritmo'];
  if (c && c.noGracias) d.push([`Dijiste que no ${plural(c.noGracias, 'vez', 'veces')}`, 'y aun así te lo volvió a enseñar']);
  if (c && c.desvios) d.push([`Te sacó de la tienda ${plural(c.desvios, 'vez', 'veces')}`, 'para que compraras en otro sitio']);
  if (co) d.push([`Se te pegaron ${plural(co.vistos || 0, 'cosa', 'cosas')} al cristal`, 'aprendió que no apartas la vista']);
  if (ma) d.push([`${plural(ma.avisos || 0, 'anuncio chocó', 'anuncios chocaron')} con tu maqueta`, 'con ruido construyes peor']);
  const m = REC['maqueta-real'];
  if (m) d.push([`Tu récord sin anuncios: ${REGLAS_REC.maqueta.texto(m.v)}`, 'sin ruido, mejor']);
  if (!d.length) d.push(['Aún no has jugado la versión Instagram', 'por eso Algo no sabe nada de ti']);
  return d.slice(0, 4);
}
// ---------- los juegos ----------
const juego = $('#juego');
let juegoActual = null;
const DURACION = { coche: 20000, julio: 15000, compras: 50000, maqueta: 20000 };

function decirJuego(texto) {
  Sonido.oso(texto);
  const g = document.createElement('p');
  g.className = 'globo';
  g.style.cssText = 'left:50%;top:12px;translate:-50% 0;pointer-events:none;z-index:9';
  g.textContent = texto;
  $('#juego-capa').appendChild(g);
  setTimeout(() => g.remove(), 2400);
}


// ---------- pantalla de antes de cada juego: qué haces, con qué y para qué ----------
const TECLA = (t) => `<kbd>${t}</kbd>`;
const RATON = '<svg viewBox="0 0 24 32" width="20" height="26" aria-hidden="true"><rect x="2" y="2" width="20" height="28" rx="10" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M12 2v11" stroke="currentColor" stroke-width="2.5"/></svg>';
const INICIO = {
  coche: {
    algoritmo: { mando: `${RATON} o ${TECLA('←')} ${TECLA('→')}`, haz: 'Conduce y esquiva lo que cae.', para: 'Instagram te lo tira todo encima: así se siente conducir con el feed.' },
    real: { mando: `${RATON} o ${TECLA('←')} ${TECLA('→')}`, haz: 'Conduce hasta la meta esquivando los conos.', para: 'Lo mismo, sin nada que te distraiga.' }
  },
  compras: {
    algoritmo: { mando: `${RATON} toca`, haz: 'Toca la ropa para vestir a Algo. Cuesta: te interrumpen.', para: 'En la tienda de Instagram te cuelan anuncios y te sacan a otra página para comprar.' },
    real: { mando: `${RATON} toca`, haz: 'Toca la ropa para vestir a Algo.', para: 'Aquí no hay precios ni prisas: eliges tú.' }
  },
  maqueta: {
    algoritmo: { mando: `${TECLA('espacio')} o ${RATON} clic`, haz: 'Suelta cada piso justo encima del anterior.', para: 'Los anuncios te caen encima y te hacen fallar.' },
    real: { mando: `${TECLA('espacio')} o ${RATON} clic`, haz: 'Suelta cada piso justo encima del anterior.', para: 'Tranquilo, con cielo y sin avisos: sale mejor.' }
  }
};
const DEMOS = {
  coche: (m) => `<i class="d-carretera"></i><i class="d-cae d-cae1 ${m === 'real' ? 'cono' : 'ad'}"></i><i class="d-cae d-cae2 ${m === 'real' ? 'cono' : 'ad'}"></i><i class="d-coche"></i>${m === 'real' ? '<i class="d-meta"></i>' : ''}`,
  compras: (m) => `<i class="d-algo"></i><span class="d-prenda p1"></span><span class="d-prenda p2"></span><span class="d-prenda p3"></span><i class="d-dedo"></i>${m === 'real' ? '' : '<b class="d-oferta">-50%</b>'}`,
  maqueta: (m) => `<i class="d-piso s1"></i><i class="d-piso s2"></i><i class="d-piso s3"></i><i class="d-piso mov"></i>${m === 'real' ? '<i class="d-nube"></i>' : '<i class="d-cae d-cae1 ad"></i><i class="d-cae d-cae2 ad"></i>'}`
};

const VERSION = {
  algoritmo: { nombre: 'versión instagram', que: 'Así lo vive el algoritmo: te va a tapar todo lo que sale en Instagram (posts, reels, anuncios, avisos). Intenta jugar igual.' },
  real: { nombre: 'versión de verdad', que: 'Así es de verdad: sin anuncios ni nada encima. Solo tú y el juego.' }
};
function abrirJuego(id, modo) {
  cerrarJuego();
  const J = JUEGOS[id];
  Sonido.juego(true);
  cambiarModo(modo === 'real');
  juego.className = 'juego modo-' + modo;
  juego.hidden = false;
  $('#juego-titulo').textContent = J.titulo;
  $('#juego-modo').setAttribute('aria-pressed', modo === 'real');
  $('#juego-modo').onclick = () => abrirJuego(id, modo === 'real' ? 'algoritmo' : 'real');
  $('#juego-ayuda').textContent = J.ayuda[modo];
  $('#juego-final').hidden = true;
  $('#juego-tiempo').style.transform = 'scaleX(1)';
  const zona = $('#juego-zona'), capa = $('#juego-capa');
  zona.innerHTML = ''; capa.innerHTML = '';
  let resultado = null, acabado = false, empezado = false, raf = 0, parar = () => {};
  const dur = DURACION[id];

  // pantalla de antes: qué es y cómo se juega
  $('#inicio-version').textContent = VERSION[modo].nombre;
  $('#inicio-titulo').textContent = J.titulo;
  const I = INICIO[id][modo];
  $('#inicio-demo').className = `demo demo-${id} demo-${modo}`;
  $('#inicio-demo').innerHTML = DEMOS[id](modo);
  $('#inicio-mando').innerHTML = I.mando + `<small>${Math.round(dur / 1000)} s</small>`;
  $('#inicio-como').textContent = I.haz;
  $('#inicio-que').textContent = I.para;
  const recPrev = REC[id + '-' + modo];
  $('#inicio-record').hidden = !recPrev;
  if (recPrev) $('#inicio-record').textContent = 'tu récord: ' + REGLAS_REC[id].texto(recPrev.v);
  $('#juego-inicio').hidden = false;
  $('#inicio-empezar').onclick = arrancar;
  setTimeout(() => $('#inicio-empezar').focus(), 50);

  function arrancar() {
    if (empezado) return;
    empezado = true;
    Sonido.play('empezar');
    $('#juego-inicio').hidden = true;
    const ctx = {
      modo, zona, capa,
      decir: decirJuego,
      temblor: () => { juego.classList.remove('temblor'); void juego.offsetWidth; juego.classList.add('temblor'); },
      alAcabar: (fn) => { resultado = fn; },
      terminar: () => acabar()
    };
    parar = Juegos[id](ctx);
    zona.querySelectorAll('.cuerpo').forEach(darVida);
    // Algo comenta mientras juegas
    const frasesR = (REACC[id] || {})[modo] || [];
    let nR = 0;
    const comentar = () => { if (!acabado && frasesR.length) decirJuego(frasesR[nR++ % frasesR.length]); };
    const tR1 = setTimeout(comentar, modo === 'real' ? 6000 : 4500);
    const tR2 = setInterval(comentar, modo === 'real' ? 11000 : 7500);
    const pararBase = parar;
    parar = () => { clearTimeout(tR1); clearInterval(tR2); pararBase(); };
    const inicio = performance.now();
    const reloj = () => {
      const t = performance.now() - inicio;
      $('#juego-tiempo').style.transform = `scaleX(${Math.max(0, 1 - t / dur)})`;
      if (t >= dur) acabar(); else raf = requestAnimationFrame(reloj);
    };
    raf = requestAnimationFrame(reloj);
  }

  function acabar() {
    if (acabado) return;
    acabado = true;
    cancelAnimationFrame(raf);
    const res = resultado ? resultado() : { frase: '', cifras: '', huella: {} };
    parar();
    capa.querySelectorAll('.ig, .lluvia').forEach((n) => { n.style.pointerEvents = 'none'; });
    huella.juegos[id + '-' + modo] = res.huella;
    jugados.add(id);
    pintarFinalExtra(id, modo, res.huella);
    Sonido.play('fin');
    pintarCree();
    actualizarPasos();
    pose($('#final-algo'), modo === 'real' ? 'baila' : 'movil');
    $('#final-frase').textContent = res.frase;
    $('#final-cifras').textContent = res.cifras;
    $('#final-dato').textContent = J.dato.texto;
    $('#final-fuente').textContent = J.dato.fuente;
    const otro = modo === 'real' ? 'algoritmo' : 'real';
    $('#final-otro').textContent = `jugar la ${VERSION[otro].nombre}`;
    $('#final-otro').onclick = () => abrirJuego(id, otro);
    $('#juego-final').hidden = false;
  }
  juegoActual = { parar: () => { if (!acabado) { acabado = true; cancelAnimationFrame(raf); parar(); } } };
}
function cerrarJuego() {
  Sonido.juego(false);
  if (juegoActual) juegoActual.parar();
  juegoActual = null;
  juego.hidden = true;
  $('#juego-zona').innerHTML = ''; $('#juego-capa').innerHTML = '';
}
$('#juego-cerrar').addEventListener('click', () => { cerrarJuego(); despuesDeJugar(); });
$('#final-volver').addEventListener('click', () => { cerrarJuego(); despuesDeJugar(); });
function despuesDeJugar() {
  if (!jugados.size) return;
  pose(imgCuarto, 'rie');
  decir(jugados.size >= 3 ? 'ya lo has jugado todo. ven a hablar conmigo' : `vale, ya se cosas de ti. quedan ${3 - jugados.size} juegos. o ven a hablar`);
}

// =============================================================
// 3 · HABLA CON ALGO
// Una conversación con lógica: Algo te cuenta lo que ha deducido
// de lo que has hecho en su casa (con la prueba), tú dices si acierta,
// luego le preguntas tú. A la pregunta «¿me conoces de verdad?» se rompe.
// =============================================================
const chat = { aprende: null, terminado: false, empezado: false, cosas: [], veredicto: [], hechas: new Set() };
const algoImg = $('#algo-hablar');
// Algo en el chat: 4 fotos iguales en las que solo cambia la cara (base, habla, parpadea, rie)
['base', 'habla', 'parpadea', 'rie'].forEach((n) => { const i = new Image(); i.src = `img/algo-${n}.webp`; });
let caraFija = 'base', boca = 0;
function cara(n) { caraFija = n === 'rie' || n === 'baila' ? 'rie' : 'base'; algoImg.src = `img/algo-${caraFija}.webp`; }
function moverBoca(ms) {
  clearInterval(boca);
  let abierta = false;
  boca = setInterval(() => { abierta = !abierta && Math.random() > 0.2; algoImg.src = `img/algo-${abierta ? 'habla' : caraFija}.webp`; }, 130);
  setTimeout(() => { clearInterval(boca); algoImg.src = `img/algo-${caraFija}.webp`; }, ms);
}
(function parpadeo() {
  setTimeout(() => {
    if (caraFija === 'base' && algoImg.src.includes('algo-base')) { algoImg.src = 'img/algo-parpadea.webp'; setTimeout(() => { if (algoImg.src.includes('parpadea')) algoImg.src = `img/algo-${caraFija}.webp`; }, 130); }
    parpadeo();
  }, 2500 + Math.random() * 3000);
})();
const log = $('#chat-log');
const opcionesChat = $('#chat-opciones');

function entrarHablar() {
  cara('quieto');
  if (!chat.empezado) { chat.empezado = true; empezarChat(); }
}

// Algo te mira: se inclina un poco hacia el ratón
document.addEventListener('pointermove', (e) => {
  if (document.body.dataset.escena !== 'hablar') return;
  const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
  const c = algoImg.closest('.cuerpo');
  c.style.setProperty('--ry', (x * 14).toFixed(1) + 'deg');
  c.style.setProperty('--rx', (-y * 6).toFixed(1) + 'deg');
});

function burbuja(quien, texto) {
  const p = document.createElement('p');
  p.className = 'msg msg-' + quien;
  p.textContent = texto;
  log.appendChild(p);
  log.scrollTop = log.scrollHeight;
  return p;
}
// Algo escribe: primero los tres puntos, luego el mensaje entero, sin cambiar de cara a cada letra
async function algoDice(texto, gesto = 'base') {
  const p = burbuja('algo', '');
  p.classList.add('escribiendo');
  p.innerHTML = '<i></i><i></i><i></i>';
  await esperar(Math.min(900, 300 + texto.length * 10));
  p.classList.remove('escribiendo');
  p.textContent = texto;
  log.scrollTop = log.scrollHeight;
  cara(gesto);
  // mueve la boca mientras "lo dice"
  const dura = Math.min(2600, 500 + texto.length * 40);
  $('#hablar-algo').classList.add('hablando');
  moverBoca(dura);
  await esperar(dura);
  $('#hablar-algo').classList.remove('hablando');
}
function tuDices(texto) { burbuja('tu', texto); }
function opciones(lista) {
  opcionesChat.innerHTML = '';
  return new Promise((res) => lista.forEach(([texto, valor]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = texto;
    b.onclick = () => { opcionesChat.innerHTML = ''; tuDices(texto); res(valor); };
    opcionesChat.appendChild(b);
  }));
}

// ---------- lo que Algo deduce de ti: [prueba, conclusión] ----------
function observar() {
  const o = [];
  const j = huella.juegos;
  const ca = j['coche-algoritmo'], cr = j['coche-real'];
  const pa = j['compras-algoritmo'], pr = j['compras-real'];
  const ma = j['maqueta-algoritmo'], mr = j['maqueta-real'];
  const n = (k, uno, varios) => `${k} ${k === 1 ? uno : varios}`;
  if (ca) o.push(ca.tocados ? [`en el coche de instagram te paraste a mirar ${n(ca.tocados, 'anuncio', 'anuncios')}`, 'te enganchan los reels'] : [`en el coche de instagram cerraste ${n(ca.cerrados, 'anuncio', 'anuncios')} en segundos`, 'ves tantos anuncios que ya los cierras sin mirar']);
  if (pa) o.push(pa.cesta > 0 ? [`en la tienda metiste ${euros(pa.cesta)} en la cesta en unos segundos`, 'compras por impulso'] : ['en la tienda dijiste que no a todo', 'eres difícil de convencer']);
  if (ma) o.push([`mientras hacías la maqueta te saltaron ${n(ma.avisos, 'anuncio', 'anuncios')}`, 'te distraes con el móvil']);
  if (cr) o.push(cr.meta ? ['en el coche de verdad llegaste a la meta', 'conduces mejor cuando nada te distrae'] : ['en el coche de verdad no llegaste a la meta', 'vas a tu ritmo, sin prisa']);
  if (pr) o.push(['te vestiste sin mirar ningún precio', 'vas a tu rollo con la ropa']);
  if (mr) o.push([`hiciste una maqueta de ${n(mr.pisos, 'piso', 'pisos')} sin prisa`, 'tienes paciencia']);
  const ahora = new Date(), h = ahora.getHours();
  const hora = `${h}:${String(ahora.getMinutes()).padStart(2, '0')}`;
  o.push([`son las ${hora} y estás aquí`, h >= 22 || h < 6 ? 'a estas horas sueles estar con el móvil' : h < 12 ? 'miras el móvil nada más levantarte' : 'por la tarde haces mucho scroll']);
  o.push(matchMedia('(pointer: coarse)').matches ? ['me estás mirando desde un móvil', 'no sueltas el móvil'] : ['me estás mirando desde un ordenador', 'pasas muchas horas delante de una pantalla']);
  if (huella.objetos > 2) o.push([`has tocado ${huella.objetos} cosas de mi casa`, 'te gusta cotillear']);
  return o.slice(0, 3);
}

async function empezarChat() {
  log.innerHTML = '';
  $('#ficha').hidden = true;
  cara('saluda');
  await algoDice('hola. soy algo, el algoritmo', 'saluda');
  await algoDice(jugados.size ? 'he estado mirando lo que hacías en mi casa' : 'no has jugado en mi casa, pero ya sé cosas de ti igual', 'quieto');
  await algoDice('¿te cuento lo que he aprendido de ti?', 'piensa');
  let r = await opciones([['sí, cuéntamelo', 'si'], ['no, gracias', 'no']]);
  if (r === 'no') {
    chat.aprende = false;
    await algoDice('vale, no lo cuento', 'tapaOjos');
    await algoDice('pero instagram no te lo pregunta. lo hace igual', 'quieto');
    r = await opciones([['bueno, cuéntamelo', 'si'], ['volver a su casa', 'salir']]);
    if (r === 'salir') { chat.terminado = true; history.pushState(null, '', '#habitacion'); irA('habitacion'); return; }
  }
  chat.aprende = true;
  chat.cosas = observar();
  for (const [prueba, conclusion] of chat.cosas) {
    await algoDice(prueba, 'quieto');
    await algoDice(`así que ${conclusion}. ¿acierto?`, 'piensa');
    const v = await opciones([['sí', 'si'], ['no', 'no']]);
    chat.veredicto.push(v);
    await algoDice(v === 'si' ? azar(['lo sabía', 'bien. apuntado']) : azar(['me da igual, ya lo he apuntado', 'me fío más de lo que haces que de lo que dices']), v === 'si' ? 'rie' : 'quieto');
  }
  await algoDice('ahora pregúntame tú', 'saluda');
  preguntasTu();
}

const PREGUNTAS = {
  como: ['¿cómo lo sabes?', ['por lo que haces: lo que tocas, cuánto tardas, a qué hora entras, desde dónde', 'no hace falta que me digas nada']],
  para: ['¿para qué lo quieres?', ['para enseñarte cosas que te hagan quedarte más rato', 'y anuncios. casi todo lo que gana instagram sale de la publicidad']]
};
async function preguntasTu() {
  const lista = Object.entries(PREGUNTAS).filter(([k]) => !chat.hechas.has(k)).map(([k, v]) => [v[0], k]);
  lista.push(['¿me conoces de verdad?', 'conoces']);
  const r = await opciones(lista);
  if (r === 'conoces') return romperse();
  chat.hechas.add(r);
  for (const t of PREGUNTAS[r][1]) await algoDice(t, 'quieto');
  preguntasTu();
}

// ---------- se rompe ----------
async function romperse() {
  await algoDice('claro que sí. eres…', 'quieto');
  document.body.classList.add('saturando');
  Sonido.glitch(2600);
  cara('saturado');
  const lio = ['te gustan los perros', 'no. los coches', 'madrugas', 'no. trasnochas', 'vas a comprar una freidora', 'eres… eres…'];
  for (const t of lio) { burbuja('algo', t).classList.add('roto'); await esperar(380); }
  document.body.classList.remove('saturando');
  Sonido.play('apagon');
  await esperar(300);
  const noes = chat.veredicto.filter((v) => v === 'no').length;
  await algoDice('vale. no. no te conozco', 'sentado');
  await algoDice(noes ? `me has dicho que no ${noes} ${noes === 1 ? 'vez' : 'veces'} y aun así lo he apuntado todo` : 'solo sé lo que haces. y con eso te calculo', 'sentado');
  chat.terminado = true;
  Sonido.volverMusica();
  mostrarFicha();
}

function mostrarFicha() {
  const noes = chat.veredicto.filter((v) => v === 'no').length;
  $('#ficha-frase').textContent = noes
    ? `Has dicho que no a ${noes} de ${chat.cosas.length}. Instagram no te conoce: te calcula.`
    : 'Ha acertado, pero solo con lo que has hecho aquí unos minutos. Imagina con años de datos.';
  $('#ficha-lista').innerHTML = chat.cosas.map(([, c], i) => `<li><span>${c}</span><b class="v-${chat.veredicto[i]}">${chat.veredicto[i] === 'si' ? 'sí' : 'no'}</b></li>`).join('');
  opcionesChat.innerHTML = '';
  $('#ficha').hidden = false;
  actualizarPasos();
}

function reiniciarChat() {
  Object.assign(chat, { aprende: null, terminado: false, empezado: false, cosas: [], veredicto: [], hechas: new Set() });
  reiniciarFinal();
  try { localStorage.removeItem('algo-avatar'); } catch (e) {}
  log.innerHTML = ''; opcionesChat.innerHTML = '';
  $('#ficha').hidden = true;
}


// contexto: de qué va la web
const contexto = $('#contexto');
$('#contexto-abrir').addEventListener('click', () => { contexto.hidden = false; $('#contexto-cerrar').focus(); });
$('#contexto-cerrar').addEventListener('click', () => { contexto.hidden = true; });
contexto.addEventListener('pointerdown', (e) => { if (e.target === contexto) contexto.hidden = true; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !contexto.hidden) { contexto.hidden = true; e.stopImmediatePropagation(); } }, true);

// ESC: sale del juego
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!juego.hidden) { cerrarJuego(); despuesDeJugar(); }
});


// =============================================================
// EL FINAL: ¿qué le das a Algo? → quita a Algo → tu ficha
// =============================================================
const fin = { hecho: false, cuentas: {}, vistas: 0, likes: 0, objetivo: null, origen: '', etiqueta: '', ganado: false, ultima: null };
const FIN_TAGS = {
  perros: { e: '🐶', label: 'amante de los perros', frase: 'perros… lo apunto', cartas: [['🐶', 'cachorros haciendo cosas'], ['🐕', 'perro contra aspiradora'], ['🦴', 'un golden en la nieve']] },
  gym: { e: '🏋️', label: 'atleta de sofá', frase: 'ah, gym. lo veo, lo veo', cartas: [['🏋️', 'rutina de 5 minutos'], ['💪', 'lunes de pierna'], ['🥤', 'el batido secreto']] },
  ofertas: { e: '🛍️', label: 'comprador compulsivo', frase: 'ofertas. mi tema favorito', cartas: [['🛍️', '-70% solo hoy'], ['🏷️', 'últimas unidades'], ['📦', 'envío gratis 24 h']] },
  viajes: { e: '✈️', label: 'nómada de reels', frase: 'viajes. no has ido a ninguno, pero apunto', cartas: [['✈️', 'Bali en 3 días'], ['🧳', 'vuelos baratísimos'], ['🏝️', 'playa sin gente']] },
  techno: { e: '🎧', label: 'fiestero de lunes', frase: 'techno. ya me lo imaginaba', cartas: [['🎧', 'set de 6 horas'], ['🪩', 'after en un sótano'], ['🔊', 'bajo que se siente']] },
  recetas: { e: '🍳', label: 'chef de guardados', frase: 'recetas. las guardas y no las cocinas', cartas: [['🍳', 'pasta en 2 minutos'], ['🥑', 'la tostada perfecta'], ['🍰', 'tarta sin horno']] },
  zen: { e: '🧘', label: 'maestro zen', frase: 'respira. yo también apunto', cartas: [['🧘', 'respira. otra vez'], ['🌿', 'sonidos de lluvia'], ['🕯️', 'rutina de noche']] },
  arte: { e: '🎨', label: 'artista incomprendido', frase: 'arte. qué fino', cartas: [['🎨', 'ilustrando a mano'], ['🖌️', 'un mural en timelapse'], ['✏️', 'dibujo en 30 segundos']] },
  libros: { e: '📚', label: 'intelectual de portada', frase: 'libros. de portada, seguro', cartas: [['📚', '5 libros para el verano'], ['🕯️', 'leer con lluvia'], ['☕', 'cafetería con libros']] }
};
const FIN_UMBRAL = 3;
const finEl = $('#final');
const finPaso = (n) => [1, 3].forEach((i) => { $('#fin-' + i).hidden = i !== n; });
const finDe = (k) => `${FIN_TAGS[k].e} ${FIN_TAGS[k].label}`;

function etiquetaOrigen() {
  const q = quienEres();
  return q.includes('vende') ? '🛍️ comprador fácil' : q.includes('no se deja') ? '🛡️ imposible de convencer' : q.includes('difícil') ? '❓ un misterio' : '👤 un desconocido';
}
function pintarEtiqueta(cambia) {
  const top = Object.entries(fin.cuentas).filter(([, n]) => n >= FIN_UMBRAL).sort((x, y) => y[1] - x[1])[0];
  const nueva = top ? finDe(top[0]) : fin.origen;
  const lbl = $('#fin-label');
  if (nueva !== fin.etiqueta) {
    fin.etiqueta = nueva; lbl.textContent = nueva;
    if (cambia) { Sonido.play('hallazgo'); ['sacude', 'pop'].forEach((c) => { lbl.parentElement.parentElement.classList.remove(c); void lbl.offsetWidth; }); lbl.parentElement.parentElement.classList.add('sacude'); }
  }
  const n = fin.cuentas[fin.objetivo] || 0;
  $('#fin-prog').innerHTML = Array.from({ length: FIN_UMBRAL }, (_, i) => `<span class="${i < n ? 'on' : ''}">${FIN_TAGS[fin.objetivo].e}</span>`).join('');
}
function nuevaCarta() {
  const obj = fin.objetivo;
  const forzar = fin.vistas >= 6 && fin.vistas % 2 === 0;
  const tag = (forzar || Math.random() < 0.5) ? obj : azar(Object.keys(FIN_TAGS).filter((k) => k !== obj));
  let c; do { c = azar(FIN_TAGS[tag].cartas); } while (fin.ultima === c[1]);
  fin.ultima = c[1]; fin.actual = tag;
  const r = $('#fin-reel');
  r.className = 'fin-reel entra'; r.innerHTML = `<i>${c[0]}</i><b>${c[1]}</b>`;
}
function responderCarta(like) {
  if (fin.ganado || $('#fin-1').hidden) return;
  const tag = fin.actual, r = $('#fin-reel');
  fin.vistas++;
  r.className = 'fin-reel ' + (like ? 'sale-si' : 'sale-no');
  Sonido.play(like ? 'pop' : 'whoosh');
  if (like) { fin.likes++; fin.cuentas[tag] = (fin.cuentas[tag] || 0) + 1; }
  pintarEtiqueta(true);
  const quedan = FIN_UMBRAL - (fin.cuentas[fin.objetivo] || 0);
  let dicho;
  if (fin.etiqueta === finDe(fin.objetivo)) {
    fin.ganado = true;
    dicho = `¡no me lo creo! ahora eres ${fin.etiqueta}`;
    setTimeout(() => { Sonido.play('fanfarria'); $('#fin-botones').hidden = true; $('#fin-sig').hidden = false; r.className = 'fin-reel gana'; r.innerHTML = `<i>🎉</i><b>¡Lo has engañado!</b>`; }, 380);
  } else if (like) {
    dicho = tag === fin.objetivo ? (quedan === 1 ? 'uy, uy… casi me convences' : FIN_TAGS[tag].frase) : FIN_TAGS[tag].frase;
  } else {
    dicho = azar(['¿pasas? eso también lo apunto', 'no te gusta. anotado', 'vale. te enseñaré menos de eso']);
  }
  $('#fin-algo1').textContent = dicho; Sonido.oso(dicho);
  if (!fin.ganado) setTimeout(nuevaCarta, 320);
}
function abrirFinal() {
  Object.assign(fin, { cuentas: {}, vistas: 0, likes: 0, ganado: false, ultima: null, origen: etiquetaOrigen() });
  fin.etiqueta = ''; fin.objetivo = azar(Object.keys(FIN_TAGS));
  $('#fin-reto').innerHTML = `Haz que Algo crea que eres <b>${finDe(fin.objetivo)}</b>`;
  $('#fin-botones').hidden = false; $('#fin-sig').hidden = true; $('#fin-algo1').textContent = 'dale like a lo que quieras. yo voy apuntando';
  pintarEtiqueta(false); nuevaCarta(); finPaso(1);
  finEl.hidden = false; $('#ficha').hidden = true;
  actualizarPasos();
}
function reiniciarFinal() { fin.hecho = false; fin.ganado = false; finEl.hidden = true; }
$('#ficha-buscar').addEventListener('click', abrirFinal);
$('#paso-final').addEventListener('click', () => { if (chat.terminado) { Sonido.play('clic'); abrirFinal(); } });
$('#fin-si').addEventListener('click', () => responderCarta(true));
$('#fin-no').addEventListener('click', () => responderCarta(false));
$('#fin-reel').addEventListener('click', () => responderCarta(true));
document.addEventListener('keydown', (e) => {
  if (finEl.hidden || $('#fin-1').hidden) return;
  if (e.key === 'ArrowRight') responderCarta(true);
  if (e.key === 'ArrowLeft') responderCarta(false);
});
$('#fin-sig').addEventListener('click', () => {
  $('#fin-titulo').textContent = `Ahora Algo cree que eres ${fin.etiqueta}`;
  $('#fin-datos').innerHTML = datosFicha().slice(0, 3).map(([a]) => `<li>${a}</li>`).join('');
  $('#fin-emoji').textContent = '🔄';
  $('#fin-tu').textContent = `Antes: ${fin.origen}. Te cambié en ${fin.vistas} toques.`;
  $('#fin-frase').textContent = '¿Eres tú o son tus toques? Instagram te dibuja por lo que tocas, no por lo que eres.';
  finPaso(3); fin.hecho = true; pintarPista(); Sonido.play('fanfarria');
});
$('#fin-otra').addEventListener('click', () => { finEl.hidden = true; });
$('#fin-guardar').addEventListener('click', () => {
  const c = document.createElement('canvas'); c.width = 800; c.height = 1100;
  const g = c.getContext('2d');
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 800, 1100);
  g.fillStyle = '#F6EEE4'; g.fillRect(40, 40, 720, 8);
  const envolver = (txt, x, y, ancho, alto) => { let linea = ''; txt.split(' ').forEach((p) => { const t = linea + p + ' '; if (g.measureText(t).width > ancho && linea) { g.fillText(linea, x, y); y += alto; linea = p + ' '; } else linea = t; }); g.fillText(linea, x, y); return y + alto; };
  g.textAlign = 'left';
  g.fillStyle = '#B0704A'; g.font = '700 18px Anybody, sans-serif'; g.fillText('TU FICHA SEGÚN ALGO', 60, 110);
  g.fillStyle = '#3B2418'; g.font = '900 44px Anybody, sans-serif';
  let y = envolver($('#fin-titulo').textContent, 60, 170, 680, 54) + 16;
  g.fillStyle = '#B0704A'; g.font = '700 16px Anybody, sans-serif'; g.fillText('LO QUE HA APRENDIDO', 60, y); y += 36;
  datosFicha().forEach(([t, p]) => {
    g.fillStyle = '#C6E35A'; g.fillRect(60, y - 13, 10, 10);
    g.fillStyle = '#3B2418'; g.font = '700 22px Anybody, sans-serif'; g.fillText(t, 84, y); y += 46;
  });
  y += 10; g.fillStyle = '#3B2418'; g.font = '700 22px Anybody, sans-serif'; y = envolver($('#fin-tu').textContent, 60, y, 680, 30) + 24;
  g.font = '900 26px Anybody, sans-serif'; envolver($('#fin-frase').textContent, 60, y, 680, 34);
  g.fillStyle = '#8A8178'; g.font = '500 15px Anybody, sans-serif';
  g.fillText('¿Qué sabe Algo de ti? · Taller 2 Web · Elisava', 60, 1060);
  const a = document.createElement('a'); a.download = 'mi-ficha-algo.png'; a.href = c.toDataURL('image/png'); a.click();
});

function pintarPista() {
  $('#pista').innerHTML = '<b>Toca lo marcado con ✦.</b> Cuando acabes, habla con Algo.';
  $('#ir-final').hidden = !fin.hecho;
  actualizarPasos();
}

// =============================================================
// EMPEZAR
// =============================================================
const inicio = location.hash.slice(1);
if (inicio === 'hablar' || inicio === 'habitacion') terminarIntro();
irA(inicio || 'entrada');
