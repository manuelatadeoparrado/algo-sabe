// =============================================================
// LOS 4 JUEGOS DE LA CASA DE ALGO
// Cada juego tiene dos versiones:
//   · modo algoritmo: lo de Instagram (posts, reels, comentarios,
//     anuncios, avisos, números) te tapa y no te deja seguir.
//   · modo real: limpio y divertido.
// Cada juego recibe ctx = { modo, zona, capa, fin(resultado), decir(texto) }
// y devuelve una función para pararlo.
// Lo que haces se apunta en el resultado (solo en memoria).
// =============================================================

const azarJ = (l) => l[Math.floor(Math.random() * l.length)];
const entre = (a, b) => a + Math.random() * (b - a);

// ---------- lo de Instagram que tapa ----------
function crearRuido(capa, al = {}) {
  const paleta = ['#C6E35A', '#D8C4AC', '#B0704A', '#F6EEE4', '#E9B8A0', '#3B2418'];
  let cuenta = 0;
  const textos = Object.assign({}, RUIDO, al.textos || {});

  function tarjeta(tipo) {
    const d = document.createElement('div');
    const c = azarJ(textos.cuentas);
    if (tipo === 'post') {
      const bg = azarJ(paleta);
      d.className = 'ig ig-post';
      d.style.width = entre(140, 190) + 'px';
      d.innerHTML = `<div class="ig-cab">${c}</div><div class="ig-foto" style="background:${bg};color:${bg === '#3B2418' || bg === '#B0704A' ? '#fff' : '#3B2418'}">${azarJ(textos.posts)}</div><div class="ig-pie">♥ ${Math.floor(entre(1, 99))},${Math.floor(entre(1, 9))}k</div>`;
    } else if (tipo === 'reel') {
      d.className = 'ig ig-reel';
      d.style.width = entre(110, 140) + 'px';
      d.innerHTML = `<div class="ig-foto">${azarJ(textos.posts)}</div><div class="ig-pie">reel · ${c}</div>`;
    } else if (tipo === 'com') {
      d.className = 'ig ig-com';
      d.innerHTML = `<em>${c}</em>${azarJ(textos.comentarios)}`;
    } else if (tipo === 'ad') {
      d.className = 'ig ig-ad';
      d.style.width = entre(160, 200) + 'px';
      d.innerHTML = `<div class="ig-cab">${c}</div><div class="ig-foto" style="background:#F6EEE4">${azarJ(textos.anuncios)}</div><span class="ig-comprar">Comprar</span>`;
    } else {
      d.className = 'ig ig-aviso';
      d.textContent = azarJ(textos.avisos);
    }
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'x'; x.textContent = '×'; x.setAttribute('aria-label', 'Cerrar');
    d.appendChild(x);
    return d;
  }

  function soltar(tipo, px, py) {
    if (capa.querySelectorAll('.ig').length > 45) return null;
    tipo = tipo || azarJ(['post', 'post', 'reel', 'reel', 'com', 'com', 'com', 'ad', 'ad', 'aviso']);
    const d = tarjeta(tipo);
    capa.appendChild(d);
    Sonido.play(tipo === 'aviso' ? 'notif' : 'pop');
    const W = capa.clientWidth, H = capa.clientHeight;
    const w = d.offsetWidth, h = d.offsetHeight;
    const x = px != null ? px - w / 2 : entre(-20, W - w + 20);
    const y = py != null ? py - h / 2 : (tipo === 'aviso' ? entre(6, H * 0.3) : entre(-10, H - h + 10));
    d.style.left = Math.max(-30, Math.min(W - w + 30, x)) + 'px';
    d.style.top = Math.max(-10, Math.min(H - h + 10, y)) + 'px';
    d.style.rotate = entre(-6, 6) + 'deg';
    cuenta++;
    d.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (e.target.closest('.x')) {
        d.remove();
        al.cerrar && al.cerrar(d);
      } else {
        corazon(e.clientX, e.clientY);
        d.remove();
        al.tocar && al.tocar(d, tipo);
      }
    });
    return d;
  }

  function corazon(cx, cy) {
    const r = capa.getBoundingClientRect();
    const h = document.createElement('span');
    h.className = 'ig-like'; h.textContent = '♥';
    h.style.left = cx - r.left - 12 + 'px'; h.style.top = cy - r.top - 20 + 'px';
    capa.appendChild(h);
    setTimeout(() => h.remove(), 1200);
  }

  // lluvia de números y datos, tipo Matrix
  let lluvia = null, nivel = 0, raf = 0;
  function empezarLluvia() {
    lluvia = document.createElement('canvas');
    lluvia.className = 'lluvia';
    capa.prepend(lluvia);
    const ctx = lluvia.getContext('2d');
    const simbolos = '0123456789♥%.:likeseen'.split('');
    const datos = ['0.87', '22:47', '4h30', '1.204', '97%', 'like', 'seen', 'ad', '♥'];
    let cols = [];
    const tam = 16;
    function medir() {
      lluvia.width = capa.clientWidth; lluvia.height = capa.clientHeight;
      cols = Array.from({ length: Math.ceil(lluvia.width / tam) }, () => Math.random() * -40);
    }
    medir();
    let ultimo = 0;
    const paso = (t) => {
      raf = requestAnimationFrame(paso);
      if (t - ultimo < 60) return;
      ultimo = t;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(0, 0, lluvia.width, lluvia.height);
      ctx.globalCompositeOperation = 'source-over';
      ctx.font = `700 ${tam}px Anybody, monospace`;
      cols.forEach((y, i) => {
        if (Math.random() > nivel * 1.3) return;
        const s = Math.random() < 0.08 ? azarJ(datos) : azarJ(simbolos);
        ctx.fillStyle = Math.random() < 0.7 ? `rgba(150,180,40,${0.35 + nivel * 0.6})` : `rgba(59,36,24,${0.3 + nivel * 0.5})`;
        ctx.fillText(s, i * tam, y * tam);
        cols[i] = y * tam > lluvia.height && Math.random() > 0.95 ? 0 : y + 1;
      });
    };
    raf = requestAnimationFrame(paso);
  }

  return {
    soltar,
    corazon,
    lluvia: (n) => { if (!lluvia) empezarLluvia(); nivel = n; },
    get cuenta() { return cuenta; },
    parar: () => { cancelAnimationFrame(raf); }
  };
}

// ---------- utilidades de canvas ----------
function prepararCanvas(zona) {
  const cv = document.createElement('canvas');
  zona.appendChild(cv);
  const ctx = cv.getContext('2d');
  const tam = { W: 0, H: 0 };
  function medir() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    tam.W = zona.clientWidth; tam.H = zona.clientHeight;
    cv.width = tam.W * dpr; cv.height = tam.H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  medir();
  const ro = new ResizeObserver(medir);
  ro.observe(zona);
  return { cv, ctx, tam, parar: () => ro.disconnect() };
}
function rect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
// una manzana del Eixample: un rectángulo con las esquinas cortadas (chaflanes)
function manzana(ctx, x, y, w, h, c) {
  ctx.beginPath();
  ctx.moveTo(x + c, y); ctx.lineTo(x + w - c, y); ctx.lineTo(x + w, y + c); ctx.lineTo(x + w, y + h - c);
  ctx.lineTo(x + w - c, y + h); ctx.lineTo(x + c, y + h); ctx.lineTo(x, y + h - c); ctx.lineTo(x, y + c); ctx.closePath();
}

const Juegos = {};

// =============================================================
// 1 · EL COCHE
// =============================================================
Juegos.coche = function (ctx) {
  const real = ctx.modo === 'real';
  const { ctx: g, tam, parar: pararCv } = prepararCanvas(ctx.zona);
  const r = { cerrados: 0, tocados: 0, choques: 0, gorros: 0, vistos: 0 };
  const ruido = real ? null : crearRuido(ctx.capa, {
    cerrar: () => { r.cerrados++; if (Math.random() < 0.4) ruido.soltar(); },
    tocar: () => { r.tocados++; frenazo = 1; ruido.soltar(); ruido.soltar(); }
  });

  // ---- la carretera (pseudo 3D, como los juegos de coches de antes) ----
  const SEG = 200, VISTA = 160, ANCHO = 2000, CAM_ALTO = 1000, PROF = 0.84, JUG_Z = CAM_ALTO * PROF;
  const tramos = [];
  const colorFachada = real ? ['#EADCC8', '#E2CDB2', '#F1E6D6', '#D9C2A4', '#EFDCC6'] : ['#D8CFC4', '#CFC6BB', '#E0D8CE'];
  let curva = 0;
  for (let i = 0; i < 900; i++) {
    if (i % 80 === 0) curva = i < 40 ? 0 : (Math.random() - 0.5) * 5;
    const t = (i % 80) / 80;
    const c = curva * Math.sin(t * Math.PI);
    const s = { curva: c, cosas: [] };
    if (i % 6 === 0) {
      [-1, 1].forEach((lado) => s.cosas.push({ tipo: 'casa', x: lado * entre(1.75, 1.9), alto: entre(1.9, 2.6), color: azarJ(colorFachada), lado }));
    }
    if (i % 4 === 1) [-1, 1].forEach((lado) => s.cosas.push({ tipo: 'arbol', x: lado * 1.35 }));
    if (real && i % 60 === 30) s.cosas.push({ tipo: 'calle', x: -1.32, nombre: CALLES[(i / 60 | 0) % CALLES.length] });
    tramos.push(s);
  }
  const N = tramos.length;
  // modo real: una meta al final del recorrido
  const META = 620;
  if (real) tramos[META].cosas.push({ tipo: 'meta', x: 0 });
  const objs = []; // cosas en la carretera: gorros, conos, y lo de instagram que cae
  let pos = 0, vel = 0, jx = 0, giro = 0, dir = 0, objetivo = null, t = 0, frenazo = 0, golpe = 0, proximo = 1, proximoCristal = 2;
  const VMAX = real ? 12500 : 8000;   // en la de verdad el coche acelera a medida que avanza hacia la meta

  const tecla = (e) => {
    if (e.key === 'ArrowLeft') { dir = e.type === 'keydown' ? -1 : 0; objetivo = null; }
    if (e.key === 'ArrowRight') { dir = e.type === 'keydown' ? 1 : 0; objetivo = null; }
  };
  const puntero = (e) => {
    if (e.type === 'pointermove' && !e.buttons && e.pointerType !== 'mouse') return;
    const b = ctx.zona.getBoundingClientRect();
    objetivo = ((e.clientX - b.left) / b.width - 0.5) * 2.2;
  };
  addEventListener('keydown', tecla); addEventListener('keyup', tecla);
  ctx.zona.addEventListener('pointermove', puntero); ctx.zona.addEventListener('pointerdown', puntero);

  function proyectar(wx, wy, wz, camX, camY, camZ, W, H) {
    const z = wz - camZ;
    const esc = PROF / Math.max(z, 1);
    return { x: Math.round(W / 2 + esc * (wx - camX) * W / 2), y: Math.round(H / 2 - esc * (wy - camY) * H / 2), w: Math.round(esc * ANCHO * W / 2), esc };
  }
  function trapecio(x1, y1, w1, x2, y2, w2, color) {
    g.fillStyle = color; g.beginPath();
    g.moveTo(x1 - w1, y1); g.lineTo(x2 - w2, y2); g.lineTo(x2 + w2, y2); g.lineTo(x1 + w1, y1); g.closePath(); g.fill();
  }

  function soltarCosa() {
    const z = pos + SEG * entre(55, 75);
    if (real) {
      const tipo = 'cono';
      objs.push({ tipo, z, x: entre(-0.75, 0.75), alto: 0, vy: 0 });
    } else {
      const tipo = azarJ(['corazon', 'post', 'reel', 'anuncio', 'corazon', 'post', 'com']);
      objs.push({ tipo, z, x: entre(-0.8, 0.8), alto: entre(2500, 4500), vy: 0, txt: azarJ(tipo === 'anuncio' ? RUIDO.anuncios : tipo === 'com' ? RUIDO.comentarios : RUIDO.posts), cuenta: azarJ(RUIDO.cuentas), color: azarJ(['#C6E35A', '#D8C4AC', '#B0704A', '#E9B8A0']) });
      r.vistos++;
    }
  }

  // ---- dibujar cada cosa ----
  function dibujarCosa(o, p, W, H) {
    const s = p.w / ANCHO; // píxeles por unidad
    const x = p.x, y = p.y;
    if (o.tipo === 'casa') {
      const w = 1.3 * ANCHO * s, h = o.alto * ANCHO * s;
      const izq = o.lado < 0 ? x - w : x;
      g.fillStyle = o.color; g.fillRect(izq, y - h, w, h);
      g.fillStyle = 'rgba(59,36,24,.08)'; g.fillRect(o.lado < 0 ? izq + w * 0.85 : izq, y - h, w * 0.15, h);
      if (w > 14) {
        const filas = 6, cols = 4;
        for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
          const vx = izq + w * (0.1 + c * 0.22), vy = y - h + h * (0.08 + f * 0.15);
          g.fillStyle = real ? '#5B4A3C' : '#6B625A'; g.fillRect(vx, vy, w * 0.11, h * 0.09);
          if (w > 60) { g.fillStyle = '#3B2418'; g.fillRect(vx - w * 0.02, vy + h * 0.09, w * 0.15, Math.max(1, h * 0.012)); }
        }
        g.fillStyle = real ? '#C9B394' : '#BDB3A8'; g.fillRect(izq, y - h * 0.12, w, h * 0.12);
      }
    } else if (o.tipo === 'arbol') {
      const h = 0.62 * ANCHO * s;
      g.fillStyle = '#6E5440'; g.fillRect(x - h * 0.03, y - h * 0.55, h * 0.06, h * 0.55);
      g.fillStyle = real ? '#9DBA3A' : '#A39C8C';
      g.beginPath(); g.arc(x, y - h * 0.72, h * 0.28, 0, 7); g.arc(x - h * 0.18, y - h * 0.6, h * 0.2, 0, 7); g.arc(x + h * 0.18, y - h * 0.6, h * 0.2, 0, 7); g.fill();
    } else if (o.tipo === 'meta') {
      const h = 1.1 * ANCHO * s, w = p.w * 1.2;
      g.fillStyle = '#3B2418'; g.fillRect(x - w, y - h, Math.max(3, w * 0.04), h); g.fillRect(x + w - Math.max(3, w * 0.04), y - h, Math.max(3, w * 0.04), h);
      // pancarta de cuadraditos blancos y negros
      const cols = 16, filas = 3, cw = (w * 2) / cols, ch = (h * 0.24) / filas;
      for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
        g.fillStyle = (f + c) % 2 ? '#111111' : '#FFFFFF';
        g.fillRect(x - w + c * cw, y - h + f * ch, cw + 0.5, ch + 0.5);
      }
      g.strokeStyle = '#111111'; g.lineWidth = Math.max(1, w * 0.01); g.strokeRect(x - w, y - h, w * 2, h * 0.24);
    } else if (o.tipo === 'calle') {
      const h = 0.7 * ANCHO * s;
      g.fillStyle = '#555'; g.fillRect(x - 2, y - h, 4, h);
      g.fillStyle = '#F4F1EA'; g.fillRect(x - h * 0.45, y - h, h * 0.9, h * 0.22);
      if (h > 50) { g.fillStyle = '#3B2418'; g.font = `700 ${Math.round(h * 0.09)}px Anybody, sans-serif`; g.textAlign = 'center'; g.fillText(o.nombre, x, y - h * 0.86); }
    } else if (o.tipo === 'gorro') {
      const w = 0.28 * ANCHO * s;
      g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(x, y, w * 0.6, w * 0.12, 0, 0, 7); g.fill();
      g.fillStyle = '#C6E35A'; g.beginPath(); g.ellipse(x, y - w * 0.25, w * 0.5, w * 0.55, 0, Math.PI, 0); g.fill();
      g.fillStyle = '#9DBA3A'; g.fillRect(x - w * 0.52, y - w * 0.28, w * 1.04, w * 0.22);
    } else if (o.tipo === 'cono') {
      const w = 0.22 * ANCHO * s;
      g.fillStyle = '#E8823A'; g.beginPath(); g.moveTo(x, y - w * 1.4); g.lineTo(x + w * 0.45, y); g.lineTo(x - w * 0.45, y); g.closePath(); g.fill();
      g.fillStyle = '#fff'; g.fillRect(x - w * 0.25, y - w * 0.8, w * 0.5, w * 0.18);
    } else {
      // lo de instagram que cae del cielo
      const w = 0.55 * ANCHO * s, alto = o.alto * s;
      const cy = y - alto;
      g.fillStyle = `rgba(0,0,0,${Math.max(0, 0.25 - o.alto / 20000)})`; g.beginPath(); g.ellipse(x, y, w * 0.5, w * 0.08, 0, 0, 7); g.fill();
      g.save(); g.translate(x, cy - w * 0.6); g.rotate(Math.sin(t * 3 + o.z) * 0.15);
      const f = Math.max(8, w * 0.1);
      if (o.tipo === 'corazon') {
        g.fillStyle = '#E2445C'; g.beginPath();
        g.moveTo(0, w * 0.35); g.bezierCurveTo(-w * 0.6, -w * 0.05, -w * 0.3, -w * 0.5, 0, -w * 0.2); g.bezierCurveTo(w * 0.3, -w * 0.5, w * 0.6, -w * 0.05, 0, w * 0.35); g.fill();
      } else if (o.tipo === 'com') {
        g.fillStyle = '#fff'; rect(g, -w * 0.6, -w * 0.2, w * 1.2, w * 0.4, w * 0.15); g.fill(); g.strokeStyle = '#3B2418'; g.lineWidth = Math.max(1, w * 0.02); g.stroke();
        g.fillStyle = '#3B2418'; g.font = `700 ${f}px Anybody, sans-serif`; g.textAlign = 'center'; g.fillText(o.txt.slice(0, 18), 0, f * 0.35);
      } else {
        const oscuro = o.tipo === 'reel';
        const hh = oscuro ? w * 1.5 : w * 1.25;
        g.fillStyle = oscuro ? '#2A1A10' : '#fff'; rect(g, -w / 2, -hh / 2, w, hh, w * 0.06); g.fill();
        g.strokeStyle = '#3B2418'; g.lineWidth = Math.max(1, w * 0.02); g.stroke();
        if (!oscuro) { g.fillStyle = o.tipo === 'anuncio' ? '#F6EEE4' : o.color; g.fillRect(-w * 0.44, -hh * 0.3, w * 0.88, w * 0.8); }
        g.fillStyle = oscuro ? '#fff' : '#3B2418'; g.font = `700 ${f}px Anybody, sans-serif`; g.textAlign = 'center';
        g.fillText(oscuro ? '▶' : o.cuenta, 0, oscuro ? f * 0.4 : -hh * 0.36);
        if (o.tipo === 'anuncio') { g.fillStyle = '#C6E35A'; g.fillRect(-w * 0.4, hh * 0.3, w * 0.8, hh * 0.13); g.fillStyle = '#3B2418'; g.fillText('Comprar', 0, hh * 0.4); g.fillText(o.txt.slice(0, 14), 0, 0); }
        else if (!oscuro) g.fillText('♥ ' + (o.z % 90 | 0) + ',' + (o.z % 9 | 0) + 'k', 0, hh * 0.45);
      }
      g.restore();
    }
  }

  let raf, antes = performance.now();
  function bucle(ahora) {
    raf = requestAnimationFrame(bucle);
    const dt = Math.min((ahora - antes) / 1000, 0.05); antes = ahora; t += dt;
    const { W, H } = tam;
    if (!W) return;
    // conducir
    frenazo = Math.max(0, frenazo - dt); golpe = Math.max(0, golpe - dt);
    const vTope = real ? 5500 + 7000 * Math.min(1, pos / (META * SEG)) : VMAX;
    const quiero = vTope * (frenazo > 0 || golpe > 0 ? 0.45 : 1) * Math.min(1, 0.5 + t / 3);
    vel += (quiero - vel) * Math.min(1, dt * 1.5);
    pos += vel * dt;
    const base = tramos[Math.floor(pos / SEG) % N];
    const fv = vel / VMAX;
    if (objetivo != null) giro = Math.max(-1, Math.min(1, (objetivo - jx) * 3));
    else giro += ((dir || 0) - giro) * Math.min(1, dt * 8);
    jx += giro * dt * 2.2 * fv;
    jx -= base.curva * fv * fv * dt * 0.55;
    if (real && !r.meta && pos + JUG_Z >= META * SEG) { r.meta = true; Sonido.play('fanfarria'); ctx.decir('meta!'); setTimeout(() => ctx.terminar(), 700); }
    if (Math.abs(jx) > 1) { jx = Math.sign(jx) * 1; vel *= 0.97; }
    // cosas
    proximo -= dt;
    if (proximo <= 0) { proximo = real ? entre(0.9, 1.4) * (1 - 0.45 * Math.min(1, pos / (META * SEG))) : Math.max(0.35, 0.9 - t * 0.025); soltarCosa(); }
    if (!real) {
      proximoCristal -= dt;
      if (proximoCristal <= 0) { proximoCristal = Math.max(0.5, 2.2 - t * 0.09); ruido.soltar(); }
      ruido.lluvia(Math.min(0.45, t / 35));
    }
    for (let k = objs.length - 1; k >= 0; k--) {
      const o = objs[k];
      if (o.alto > 0) { o.vy += 2600 * dt; o.alto = Math.max(0, o.alto - o.vy * dt); }
      const rel = o.z - pos;
      if (rel < JUG_Z - 300) { objs.splice(k, 1); continue; }
      if (Math.abs(rel - JUG_Z) < 160 && Math.abs(o.x - jx) < 0.32 && o.alto < 900) {
        objs.splice(k, 1);
        if (o.tipo === 'gorro') { Sonido.play('moneda'); r.gorros++; if (r.gorros % 5 === 0) ctx.decir(`${r.gorros} gorritos!`); }
        else {
          r.choques++; golpe = 0.5; ctx.temblor(); Sonido.play('golpe');
          if (!real) { const b = ctx.capa.getBoundingClientRect(); ruido.soltar(o.tipo === 'anuncio' ? 'ad' : o.tipo === 'reel' ? 'reel' : o.tipo === 'com' ? 'com' : 'post', b.width * entre(0.3, 0.7), b.height * entre(0.25, 0.6)); }
        }
      }
    }

    // ---- cielo y horizonte ----
    const bote = Math.sin(t * 18) * fv * 1.5 + (golpe > 0 ? Math.sin(t * 70) * 6 : 0);
    g.save(); g.translate(0, bote);
    const cielo = g.createLinearGradient(0, 0, 0, H * 0.55);
    if (real) { cielo.addColorStop(0, '#BFDDEB'); cielo.addColorStop(1, '#FFF1E2'); }
    else { cielo.addColorStop(0, '#CFC9C2'); cielo.addColorStop(1, '#F1ECE6'); }
    g.fillStyle = cielo; g.fillRect(0, -10, W, H * 0.6);
    if (real) { g.fillStyle = 'rgba(255,240,200,.9)'; g.beginPath(); g.arc(W * 0.78, H * 0.16, H * 0.06, 0, 7); g.fill(); }
    // skyline al fondo (con unas torres puntiagudas, como de templo)
    const off = (base.curva * 40 + pos * 0.0004) % W;
    g.fillStyle = real ? '#D8C4AC' : '#C4BDB4';
    for (let i = -1; i < 14; i++) {
      const bx = ((i * W) / 12 - off * 0.2 + W * 2) % (W * 1.2) - W * 0.1;
      const bh = H * (0.04 + ((i * 37) % 7) / 100);
      g.fillRect(bx, H * 0.5 - bh, W / 13, bh);
    }
    const tx = (W * 0.32 - off * 0.25 + W * 3) % (W * 1.3) - W * 0.15;
    g.fillStyle = real ? '#C9B394' : '#B8B0A6';
    [0, 1, 2, 3].forEach((i) => { const h = H * (0.13 + (i % 2) * 0.03); const x0 = tx + i * W * 0.018; g.beginPath(); g.moveTo(x0, H * 0.5); g.lineTo(x0 + W * 0.006, H * 0.5 - h); g.lineTo(x0 + W * 0.012, H * 0.5); g.fill(); });

    // ---- carretera ----
    const camZ = pos, camY = CAM_ALTO;
    const pct = (pos % SEG) / SEG;
    let x = 0, dx = -base.curva * pct;
    let maxy = H;
    const inicio = Math.floor(pos / SEG);
    const pintados = [];
    for (let n = 0; n < VISTA; n++) {
      const i = (inicio + n) % N;
      const s = tramos[i];
      const z1 = (inicio + n) * SEG, z2 = z1 + SEG;
      const camX = jx * ANCHO;
      const p1 = proyectar(0, 0, z1, camX - x, camY, camZ, W, H * 1.0);
      const p2 = proyectar(0, 0, z2, camX - x - dx, camY, camZ, W, H * 1.0);
      x += dx; dx += s.curva;
      if (z1 - camZ <= 0) continue;
      pintados.push({ s, p: p1, n });
      if (p2.y >= maxy) continue;
      const claro = Math.floor((inicio + n) / 3) % 2;
      g.fillStyle = real ? (claro ? '#E9DFD2' : '#E3D8CA') : (claro ? '#DCD5CC' : '#D6CFC6');
      g.fillRect(0, p2.y, W, p1.y - p2.y);
      trapecio(p1.x, p1.y, p1.w * 1.25, p2.x, p2.y, p2.w * 1.25, claro ? '#FFFFFF' : '#C9B394');
      trapecio(p1.x, p1.y, p1.w * 1.12, p2.x, p2.y, p2.w * 1.12, real ? '#D2C6B8' : '#C5BEB5');
      trapecio(p1.x, p1.y, p1.w, p2.x, p2.y, p2.w, claro ? '#8F8780' : '#8A827B');
      if (claro) {
        trapecio(p1.x - p1.w / 3, p1.y, p1.w * 0.02, p2.x - p2.w / 3, p2.y, p2.w * 0.02, '#F4F1EA');
        trapecio(p1.x + p1.w / 3, p1.y, p1.w * 0.02, p2.x + p2.w / 3, p2.y, p2.w * 0.02, '#F4F1EA');
      }
      if ((inicio + n) % 60 === 0) trapecio(p1.x, p1.y, p1.w, p2.x, p2.y, p2.w, '#F4F1EA');
      if (real && (inicio + n) % N === META) {
        // línea de meta a cuadros
        const ym = (p1.y + p2.y) / 2, xm = (p1.x + p2.x) / 2, wm = (p1.w + p2.w) / 2;
        for (let fila = 0; fila < 2; fila++) for (let c = 0; c < 16; c++) {
          const f1 = -1 + c / 8, f2 = f1 + 0.125;
          const [ax, ay, aw, bx, by, bw] = fila ? [xm, ym, wm, p2.x, p2.y, p2.w] : [p1.x, p1.y, p1.w, xm, ym, wm];
          g.fillStyle = (c + fila) % 2 ? '#111111' : '#FFFFFF';
          g.beginPath(); g.moveTo(ax + f1 * aw, ay); g.lineTo(bx + f1 * bw, by); g.lineTo(bx + f2 * bw, by); g.lineTo(ax + f2 * aw, ay); g.fill();
        }
      }
      maxy = p2.y;
    }
    // edificios, árboles y cosas, de lejos a cerca
    for (let k = pintados.length - 1; k >= 0; k--) {
      const { s, p } = pintados[k];
      s.cosas.forEach((c) => dibujarCosa(c, { x: p.x + c.x * p.w, y: p.y, w: p.w }, W, H));
      const zIni = (inicio + pintados[k].n) * SEG;
      objs.forEach((o) => { if (o.z >= zIni && o.z < zIni + SEG) dibujarCosa(o, { x: p.x + o.x * p.w, y: p.y, w: p.w }, W, H); });
    }
    g.restore();

    // ---- el salpicadero y el volante (primera persona) ----
    const dh = H * 0.2;
    g.fillStyle = real ? '#E86AA6' : '#2A2420';
    g.beginPath(); g.moveTo(0, H - dh); g.quadraticCurveTo(W / 2, H - dh * 1.35, W, H - dh); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    if (real) { g.fillStyle = '#F5A3C9'; for (let i = 0; i < 18; i++) { const sx = W * (i + 0.5) / 18; const sy = H - dh + Math.sin((i + 0.5) / 18 * Math.PI) * -dh * 0.17 + 14; g.beginPath(); g.ellipse(sx, sy, W * 0.012, W * 0.006, 0, 0, 7); g.fill(); } }
    else {
      // el móvil en el soporte, con el feed corriendo
      const mw = Math.min(W * 0.09, 90), mh = mw * 1.9, mx = W * 0.8, my = H - dh - mh * 0.55;
      g.fillStyle = '#111'; rect(g, mx, my, mw, mh, 8); g.fill();
      g.save(); g.beginPath(); g.rect(mx + 4, my + 6, mw - 8, mh - 12); g.clip();
      for (let i = 0; i < 6; i++) { const yy = my + 6 + ((i * mw * 0.75 - t * 90) % (mw * 4.5) + mw * 4.5) % (mw * 4.5) - mw * 0.5; g.fillStyle = ['#C6E35A', '#D8C4AC', '#B0704A', '#E9B8A0', '#F6EEE4', '#E2445C'][i]; g.fillRect(mx + 6, yy, mw - 12, mw * 0.6); }
      g.restore();
    }
    const vr = Math.min(W, H) * 0.28;
    g.save(); g.translate(W / 2, H + vr * 0.35); g.rotate(giro * 0.6);
    g.strokeStyle = real ? '#C2457F' : '#0E0B09'; g.lineWidth = vr * 0.16;
    g.beginPath(); g.arc(0, 0, vr, 0, 7); g.stroke();
    g.fillStyle = real ? '#C2457F' : '#0E0B09'; g.fillRect(-vr, -vr * 0.08, vr * 2, vr * 0.16); g.fillRect(-vr * 0.08, 0, vr * 0.16, vr);
    g.fillStyle = real ? '#F5A3C9' : '#3B2418'; g.beginPath(); g.arc(0, 0, vr * 0.22, 0, 7); g.fill();
    g.restore();
    // marcador
    g.fillStyle = real ? '#3B2418' : '#F6EEE4'; g.font = '900 22px Anybody, sans-serif'; g.textAlign = 'left';
    g.fillText(`${Math.round(vel / 160)} km/h`, 20, H - 18);
    if (real) {
      const falta = Math.max(0, Math.round((META * SEG - pos - JUG_Z) / 200));
      g.textAlign = 'center'; g.fillText(r.meta ? 'meta!' : `meta a ${falta} m`, W / 2, 30);
    }
  }
  raf = requestAnimationFrame(bucle);

  ctx.alAcabar(() => {
    if (real) return {
      frase: r.meta ? 'has llegado a la meta. nada te tapaba la carretera' : 'casi llegas a la meta',
      cifras: `${r.choques} ${r.choques === 1 ? 'cono' : 'conos'} · 0 anuncios`,
      huella: r
    };
    return {
      frase: r.choques > 1 ? `te has comido ${r.choques} cosas. normal, no se veía nada` : `has llegado. viendo ${ruido.cuenta + r.vistos} cosas q no pediste`,
      cifras: `${r.vistos} cosas han caido · ${ruido.cuenta} se te han pegado al cristal · has cerrado ${r.cerrados}`,
      huella: Object.assign(r, { vistos: ruido.cuenta + r.vistos })
    };
  });
  return () => {
    cancelAnimationFrame(raf); pararCv(); ruido && ruido.parar();
    removeEventListener('keydown', tecla); removeEventListener('keyup', tecla);
  };
};

// =============================================================
// 2 · EL PERRO
// =============================================================
Juegos.julio = function (ctx) {
  const real = ctx.modo === 'real';
  const r = { lanzamientos: 0, anuncios: 0, tocados: 0, cerrados: 0 };
  const parque = document.createElement('div');
  parque.className = 'parque';
  parque.innerHTML = `<div class="perro${real ? '' : ' bloqueado'}"><img src="img/julio.png" alt="Un jack russell"></div>`;
  ctx.zona.appendChild(parque);
  const perro = parque.querySelector('.perro');
  const casa = { x: 72, y: 84 };
  const mano = { x: 12, y: 88 };
  perro.style.left = casa.x + '%'; perro.style.top = casa.y + '%';
  let ocupado = false;
  const ruido = real ? null : crearRuido(ctx.capa, {
    textos: {
      anuncios: ['pienso premium -20%', 'arnés reflectante 19,99 €', 'seguro para mascotas', 'adopta un gatito', 'cama ortopédica para perros', 'snacks dentales x3'],
      posts: ['el perro más gracioso de internet', 'pov: tu perro te ve llegar', 'raza de moda en 2026', 'perrito haciendo yoga', 'top 10 perros famosos'],
      cuentas: ['@perros.graciosos', '@pet.shop.oficial', '@mascotas.virales', '@pienso.top', '@doggo.daily']
    },
    cerrar: () => { r.cerrados++; },
    tocar: () => { r.tocados++; }
  });
  if (!real) {
    const aviso = document.createElement('p');
    aviso.className = 'perro-aviso';
    aviso.textContent = 'contenido no recomendado para ti';
    aviso.style.left = casa.x + '%'; aviso.style.top = '64%';
    parque.appendChild(aviso);
  }
  const frasesReal = { 1: '¿eso es un perro?', 3: 'no tengo ni un like de esto', 5: 'vale. igual me he equivocado', 8: 'me cae bien' };

  function pelotaA(px, py) {
    const p = document.createElement('div');
    p.className = 'pelota';
    p.style.left = mano.x + '%'; p.style.top = mano.y + '%';
    parque.appendChild(p);
    const W = parque.clientWidth, H = parque.clientHeight;
    const dx = (px - mano.x) / 100 * W, dy = (py - mano.y) / 100 * H;
    const anim = p.animate([
      { transform: 'translate(0,0)' },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 140}px)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px)` }
    ], { duration: 650, easing: 'ease-out', fill: 'forwards' });
    return { p, anim };
  }

  parque.addEventListener('pointerdown', async (e) => {
    if (ocupado) return;
    const b = parque.getBoundingClientRect();
    const px = Math.max(20, Math.min(92, (e.clientX - b.left) / b.width * 100));
    const py = Math.max(62, Math.min(92, (e.clientY - b.top) / b.height * 100));
    ocupado = true;
    r.lanzamientos++;
    if (!real) {
      // la pelota choca con un anuncio
      setTimeout(() => {
        const d = ruido.soltar('ad', e.clientX - b.left, e.clientY - b.top - 52);
        if (d) r.anuncios++;
        if (Math.random() < 0.6) { ruido.soltar(); r.anuncios++; }
      }, 300);
      const { p } = pelotaA(px, Math.min(py, 70));
      setTimeout(() => p.remove(), 380);
      setTimeout(() => { ocupado = false; }, 450);
      if (r.lanzamientos === 2) ctx.decir('¿un perro? q va. mira estos anuncios');
      if (r.lanzamientos === 5) ctx.decir('si no le das like, no existe');
      return;
    }
    const { p } = pelotaA(px, py);
    await new Promise((s) => setTimeout(s, 650));
    p.remove();
    const bola = document.createElement('div'); bola.className = 'pelota';
    bola.style.left = px + '%'; bola.style.top = py + '%';
    parque.appendChild(bola);
    perro.classList.toggle('izq', px < parseFloat(perro.style.left));
    perro.classList.add('corre');
    perro.style.left = px + '%'; perro.style.top = py + '%';
    await new Promise((s) => setTimeout(s, 700));
    bola.remove();
    perro.classList.toggle('izq', true);
    perro.style.left = mano.x + 10 + '%'; perro.style.top = mano.y + '%';
    await new Promise((s) => setTimeout(s, 700));
    perro.classList.remove('corre');
    perro.classList.add('contento');
    if (frasesReal[r.lanzamientos]) ctx.decir(frasesReal[r.lanzamientos]);
    setTimeout(() => perro.classList.remove('contento'), 900);
    ocupado = false;
  });

  // en modo algoritmo, salen perros de internet solos
  let int = 0;
  if (!real) int = setInterval(() => { ruido.soltar(azarJ(['post', 'reel', 'com', 'ad'])); r.anuncios++; }, 1300);
  if (!real) ruido.lluvia(0.12);

  ctx.alAcabar(() => {
    if (real) return {
      frase: r.lanzamientos ? `${r.lanzamientos} pelotas. este perro no sale en ningún dato` : '¿ni una pelota? el perro te esperaba',
      cifras: `${r.lanzamientos} lanzamientos · 0 likes · 1 perro de verdad`,
      huella: r
    };
    return {
      frase: `has intentado jugar ${r.lanzamientos} veces. te he dado ${r.anuncios} anuncios de perros`,
      cifras: `el perro no lo has visto · has tocado ${r.tocados} anuncios`,
      huella: r
    };
  });
  return () => { clearInterval(int); ruido && ruido.parar(); };
};

// =============================================================
// 3 · VÍSTETE
// =============================================================
function iconoRopa(p) {
  const s = '#3B2418';
  const c = p.color;
  const sombra = '<ellipse cx="50" cy="96" rx="30" ry="3" fill="rgba(0,0,0,.08)"/>';
  if (p.id === 'gafas') return `<svg viewBox="0 0 100 100">${sombra}<circle cx="32" cy="52" r="15" fill="${c}" stroke="${s}" stroke-width="1.5"/><circle cx="68" cy="52" r="15" fill="${c}" stroke="${s}" stroke-width="1.5"/><path d="M47 50h6M17 48 8 44M83 48l9-4" stroke="${s}" stroke-width="2"/><path d="M24 46q6-5 12 0M60 46q6-5 12 0" stroke="rgba(255,255,255,.4)" stroke-width="2" fill="none"/></svg>`;
  if (p.id === 'gorra') return `<svg viewBox="0 0 100 100">${sombra}<path d="M18 64 Q20 30 50 30 Q78 30 80 64 Z" fill="${c}" stroke="${s}" stroke-width="1.5"/><path d="M50 64 H94 Q94 72 82 72 H50 Z" fill="${c}" stroke="${s}" stroke-width="1.5"/><path d="M50 30 V64" stroke="rgba(255,255,255,.25)" stroke-width="1.5"/></svg>`;
  if (p.zona === 'cabeza') return `<svg viewBox="0 0 100 100">${sombra}<path d="M20 66 Q20 26 50 26 Q80 26 80 66 Z" fill="${c}" stroke="${s}" stroke-width="1.5"/><path d="M30 34 V64 M40 29 V64 M50 27 V64 M60 29 V64 M70 34 V64" stroke="rgba(0,0,0,.12)" stroke-width="2"/><rect x="16" y="62" width="68" height="16" rx="4" fill="${c}" stroke="${s}" stroke-width="1.5"/></svg>`;
  if (p.zona === 'arriba') return `<svg viewBox="0 0 100 100">${sombra}<path d="M36 14 L20 20 L8 54 L20 58 L26 40 L26 90 H74 L74 40 L80 58 L92 54 L80 20 L64 14 Q50 24 36 14 Z" fill="${c}" stroke="${s}" stroke-width="1.5" stroke-linejoin="round"/><path d="M26 84 H74 M50 22 V90" stroke="rgba(0,0,0,.1)" stroke-width="2"/></svg>`;
  if (p.id === 'falda') return `<svg viewBox="0 0 100 100">${sombra}<path d="M32 16 H68 L84 90 H16 Z" fill="${c}" stroke="${s}" stroke-width="1.5" stroke-linejoin="round"/><path d="M32 22 H68 M42 22 L36 90 M58 22 L64 90" stroke="rgba(0,0,0,.1)" stroke-width="2"/></svg>`;
  if (p.zona === 'abajo') return `<svg viewBox="0 0 100 100">${sombra}<path d="M28 10 H72 L76 92 H56 L50 36 L44 92 H24 Z" fill="${c}" stroke="${s}" stroke-width="1.5" stroke-linejoin="round"/><path d="M28 18 H72 M50 18 V36" stroke="rgba(0,0,0,.12)" stroke-width="2"/></svg>`;
  return `<svg viewBox="0 0 100 100">${sombra}<path d="M10 80 V56 Q10 46 22 50 L44 56 Q56 62 74 64 Q92 66 92 78 V86 H10 Z" fill="${c}" stroke="${s}" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 80 H92" stroke="${s}" stroke-width="1.5"/><path d="M40 58 l6 8 M48 60 l6 8" stroke="rgba(0,0,0,.2)" stroke-width="2"/></svg>`;
}

Juegos.compras = function (ctx) {
  const real = ctx.modo === 'real';
  const r = { cesta: 0, compras: 0, noGracias: 0, colado: 0, puestos: 0, segundos: 0, articulos: 0, desvios: 0, abandonos: 0 };
  const inicio = performance.now();
  const lista = ROPA[ctx.modo].slice().sort(() => Math.random() - 0.5);
  const zonas = ['cabeza', 'arriba', 'abajo', 'pies'];
  const eur = (n) => n.toFixed(2).replace('.', ',') + ' EUR';
  const v = document.createElement('div');
  v.className = real ? 'vestir armario-real' : 'vestir tienda';
  const ETI = { cabeza: 'cabeza', arriba: 'arriba', abajo: 'abajo', pies: 'pies' };
  const prod = (p, i) => real
    ? `<button type="button" class="producto" data-i="${i}"><span class="producto-foto">${iconoRopa(p)}</span><span class="producto-nombre">${p.nombre}</span></button>`
    : `<button type="button" class="producto" data-i="${i}"><span class="producto-foto">${iconoRopa(p)}<em class="producto-dto">-40%</em></span><span class="producto-nombre">${p.nombre.toUpperCase()}</span><span class="producto-precio"><s>${eur(p.precio / 0.6)}</s> <b>${eur(p.precio)}</b></span></button>`;
  const cuerpo2 = `
    <div class="v2-barra"><p class="v2-reto">${real ? 'Viste a Algo lo más rápido que puedas' : 'Viste a Algo antes de que se acabe el tiempo'}</p><p class="v2-marcador"><b id="v2-faltan">0 / 4</b><span id="v2-seg">0 s</span></p></div>
    <div class="rejilla v2-ropa">${lista.map(prod).join('')}</div>
    <div class="look v2-algo"><div class="look-foto"><span class="cuerpo"><span class="sombra"></span><img src="img/pose-1.webp" alt="Algo"></span></div></div>
    <div class="huecos v2-huecos">${zonas.map((z) => `<div class="hueco" data-zona="${z}"><i>?</i><span>${ETI[z]}</span></div>`).join('')}</div>`;
  v.classList.add('v2');
  if (real) {
    v.innerHTML = cuerpo2;
  } else {
    v.innerHTML = `
      <header class="tienda-cab"><span class="tienda-menu">MUJER · HOMBRE · NUEVO</span><b class="tienda-logo">ALGO STORE</b><span class="tienda-cesta" id="cesta">CESTA (0)</span></header>
      <p class="tienda-patro">Patrocinado · @algo.store · <b>Ver tienda</b></p>
      <div class="v2-cuerpo">${cuerpo2}</div>`;
  }
  ctx.zona.appendChild(v);
  const cesta = v.querySelector('#cesta');
  const crono = setInterval(() => { const e = v.querySelector('#v2-seg'); if (e) e.textContent = Math.round((performance.now() - inicio) / 1000) + ' s'; }, 500);

  function poner(p) {
    Sonido.play('ropa');
    const h = v.querySelector(`.hueco[data-zona="${p.zona}"]`);
    if (!h.classList.contains('lleno')) r.puestos++;
    h.classList.add('lleno');
    h.innerHTML = `${iconoRopa(p)}<span>${real ? p.nombre : p.nombre.toUpperCase()}</span>`;
    v.querySelector('#v2-faltan').textContent = `${r.puestos} / 4`;
    const reac = real ? ['te queda bien', 'me gusta', 'ese sí'] : ['uy, te queda genial', 'ese lo tiene todo el mundo', 'ya casi eres influencer', 'lo sabía, tienes estilo'];
    ctx.decir(reac[Math.floor(Math.random() * reac.length)]);
    const look = v.querySelector('.look-foto'); if (look) { look.classList.remove('pop'); void look.offsetWidth; look.classList.add('pop'); }
    if (r.puestos >= 4) setTimeout(() => ctx.terminar(), real ? 900 : 1500);
  }
  function sumar(n) {
    r.cesta += n; r.articulos++;
    if (cesta) { cesta.textContent = `CESTA (${r.articulos}) · ${eur(r.cesta)}`; cesta.classList.remove('salta'); void cesta.offsetWidth; cesta.classList.add('salta'); }
  }
  // al comprar (o tocar un anuncio) te sacan de la tienda a "otra pagina"
  let pagina = null;
  // cada vez te llevan a una pagina distinta (la primera es la de crear cuenta)
  const TRAMPAS = [
    { url: 'https://comprar-ya.shop/checkout?ref=ig_ad_4482', paso: (c, seguir, atras, t) => {
      c.innerHTML = `<p class="op-paso">PASO 1 DE 2</p><h3>Casi es tuyo: ${t}</h3><p>Crea una cuenta para continuar. Solo te llevará un momento.</p><div class="op-campo"></div><div class="op-campo"></div><button type="button" class="op-boton">CREAR CUENTA Y SEGUIR</button><button type="button" class="op-no op-atras">← volver a la tienda</button>`;
      c.querySelector('.op-boton').onclick = () => {
        c.innerHTML = `<p class="op-paso">PASO 2 DE 2</p><h3>¿Quieres un 10% extra?</h3><p>Suscríbete a nuestra newsletter y recibe ofertas todos los días.</p><button type="button" class="op-boton">SÍ, QUIERO MI 10%</button><button type="button" class="op-no">no, gracias</button>`;
        c.querySelectorAll('button').forEach((x) => { x.onclick = seguir; });
      };
      c.querySelector('.op-atras').onclick = atras;
    } },
    { url: 'https://envios-flash.shop/elige-envio', paso: (c, seguir, atras, t) => {
      c.innerHTML = `<p class="op-paso">ELIGE TU ENVÍO</p><h3>${t}</h3><button type="button" class="op-opcion op-top"><b>EXPRESS · 24 h</b><span>+ 7,99 EUR · el más elegido</span></button><button type="button" class="op-opcion"><b>PREMIUM · MAÑANA</b><span>+ 12,99 EUR</span></button><button type="button" class="op-no op-atras">envío estándar (3-5 semanas) · volver a la tienda</button>`;
      c.querySelectorAll('.op-opcion').forEach((x) => { x.onclick = seguir; });
      c.querySelector('.op-atras').onclick = atras;
    } },
    { url: 'https://app.algostore.shop/descarga', paso: (c, seguir, atras, t) => {
      c.innerHTML = `<p class="op-paso">MEJOR EN LA APP</p><h3>${t}</h3><p>Compra con un 15% menos solo desde nuestra app. Más de 2 millones de descargas.</p><div class="op-icono">A</div><button type="button" class="op-boton">ABRIR EN LA APP</button><button type="button" class="op-no op-atras">continuar en el navegador</button>`;
      c.querySelector('.op-boton').onclick = () => { c.innerHTML = '<p class="op-redir">Abriendo la app…</p><span class="op-carga"></span><button type="button" class="op-no">no se ha abierto · seguir</button>'; c.querySelector('.op-no').onclick = seguir; };
      c.querySelector('.op-atras').onclick = () => { c.innerHTML = '<p class="op-paso">UN MOMENTO</p><h3>¿Seguro? Tu 15% caduca en 02:00</h3><button type="button" class="op-boton">VALE, USAR EL 15%</button><button type="button" class="op-no">sí, seguro</button>'; c.querySelectorAll('button').forEach((x) => { x.onclick = seguir; }); };
    } },
    { url: 'https://cookies.consent-hub.net/preferencias', paso: (c, seguir, atras, t) => {
      c.innerHTML = `<p class="op-paso">TU PRIVACIDAD</p><h3>Nosotros y 128 socios usamos cookies</h3><p>Para personalizar anuncios, medir y mejorar tu experiencia en ${t}.</p><button type="button" class="op-boton">ACEPTAR TODO</button><button type="button" class="op-no op-atras">gestionar preferencias</button>`;
      c.querySelector('.op-boton').onclick = seguir;
      c.querySelector('.op-atras').onclick = () => { c.innerHTML = '<p class="op-paso">128 SOCIOS</p><h3>Interés legítimo</h3><p>Anuncios · medición · perfiles · ubicación · dispositivos · … (124 más)</p><button type="button" class="op-boton">ACEPTAR TODO Y SEGUIR</button><button type="button" class="op-no">rechazar 128 · tarda unos 4 minutos</button>'; c.querySelectorAll('button').forEach((x) => { x.onclick = seguir; }); };
    } },
    { url: 'https://premios-hoy.win/ruleta', paso: (c, seguir, atras, t) => {
      c.innerHTML = `<p class="op-paso">¡ENHORABUENA!</p><h3>Eres el visitante 1.000.000</h3><p>Gira la ruleta para llevarte un descuento en ${t}.</p><div class="op-ruleta"></div><button type="button" class="op-boton">GIRAR RULETA</button><button type="button" class="op-no op-atras">no me interesa</button>`;
      c.querySelector('.op-boton').onclick = () => { c.querySelector('.op-ruleta').classList.add('gira'); setTimeout(() => { c.innerHTML = '<p class="op-paso">HAS GANADO</p><h3>-3% en tu próxima compra</h3><p>Válido solo si compras otros 3 artículos.</p><button type="button" class="op-boton">RECLAMAR</button><button type="button" class="op-no">no, gracias</button>'; c.querySelectorAll('button').forEach((x) => { x.onclick = seguir; }); }, 1500); };
      c.querySelector('.op-atras').onclick = atras;
    } },
    { url: 'https://pago-seguro.shop/reserva', paso: (c, seguir, atras, t) => {
      c.innerHTML = `<p class="op-paso">RESERVA 10:00</p><h3>${t}</h3><p>Hay 14 personas con esto en la cesta. Lo reservamos 10 minutos, no más.</p><button type="button" class="op-boton">PAGAR CON 1 CLIC</button><button type="button" class="op-no op-atras">← volver a la tienda y perderlo</button>`;
      c.querySelector('.op-boton').onclick = seguir;
      c.querySelector('.op-atras').onclick = atras;
    } }
  ];
  let ordenTrampa = TRAMPAS.slice(1).sort(() => Math.random() - 0.5);
  function irAOtraPagina(url, titulo, alAcabarCompra) {
    if (pagina) return;
    Sonido.play('whoosh');
    const T = r.desvios === 0 ? TRAMPAS[0] : ordenTrampa[(r.desvios - 1) % ordenTrampa.length];
    r.desvios++;
    pagina = document.createElement('div');
    pagina.className = 'otra-pagina';
    pagina.innerHTML = `
      <div class="op-barra"><i></i><i></i><i></i><span class="op-url">${T.url}</span></div>
      <div class="op-cuerpo"><p class="op-redir">Redirigiendo…</p><span class="op-carga"></span></div>`;
    v.appendChild(pagina);
    const cuerpo = pagina.querySelector('.op-cuerpo');
    const volver = (ok) => { pagina.remove(); pagina = null; if (ok) alAcabarCompra && alAcabarCompra(); else r.abandonos++; };
    const seguir = () => { cuerpo.innerHTML = '<p class="op-redir">Volviendo a Algo Store…</p><span class="op-carga"></span>'; setTimeout(() => volver(true), 900); };
    const atras = () => volver(false);
    const nombre = titulo.replace(/^Casi es tuyo: /, '').toLowerCase();
    setTimeout(() => { if (pagina) T.paso(cuerpo, seguir, atras, nombre); }, 1100);
  }
  let hoja = null;
  function preguntarCompra(p, segunda) {
    hoja?.remove();
    const precio = segunda ? p.precio * 0.85 : p.precio;
    let quedan = Math.floor(entre(5, 9));
    hoja = document.createElement('div');
    hoja.className = 'hoja-compra';
    hoja.innerHTML = `
      <div class="hoja-foto">${iconoRopa(p)}</div>
      <div class="hoja-info">
        <p class="hoja-nombre">${p.nombre.toUpperCase()}</p>
        <p class="hoja-precio">${eur(precio)}</p>
        <p class="hoja-urgente">${segunda ? 'ESPERA: -15% EXTRA SOLO PARA TI' : 'SOLO QUEDAN 2'} · TERMINA EN <span class="cuenta">00:0${quedan}</span></p>
        <p class="hoja-gente">${Math.floor(entre(18, 64))} personas lo están viendo ahora</p>
        <button type="button" class="hoja-si">AÑADIR A LA CESTA</button>
        <button type="button" class="hoja-no">no gracias, prefiero ir sin estilo</button>
      </div>`;
    v.appendChild(hoja);
    const reloj = setInterval(() => { quedan = Math.max(0, quedan - 1); const c = hoja?.querySelector('.cuenta'); if (c) c.textContent = '00:0' + quedan; }, 1000);
    hoja.querySelector('.hoja-si').onclick = () => {
      clearInterval(reloj); hoja.remove(); hoja = null; Sonido.play('caja');
      irAOtraPagina('https://comprar-ya.shop/checkout?ref=ig_ad_4482', 'Casi es tuyo: ' + p.nombre.toLowerCase(), () => { r.compras++; sumar(precio); poner(p); });
    };
    hoja.querySelector('.hoja-no').onclick = () => {
      clearInterval(reloj); hoja.remove(); hoja = null; r.noGracias++; Sonido.play('no');
      if (!segunda) setTimeout(() => preguntarCompra(p, true), 350);
    };
  }
  v.querySelectorAll('.producto').forEach((b) => b.addEventListener('click', () => {
    const p = lista[b.dataset.i];
    if (real) poner(p); else preguntarCompra(p, false);
  }));

  // en modo algoritmo: algo se cuela en la cesta solo y llegan avisos arriba
  const ruido = real ? null : crearRuido(ctx.capa, {
    textos: { avisos: ['@algo.store ha subido 12 productos', 'alguien en barcelona acaba de comprar esto', 'alguien se lo ha puesto ahora mismo', 'tu talla se está agotando', 'vuelve: lo dejaste en la cesta', 'envío gratis solo hoy', 'mariona y 31 personas más lo han guardado'] },
    cerrar: () => {}, tocar: (d, tipo) => { if (tipo === 'ad') irAOtraPagina('https://moda-ya.shop/oferta-flash', 'OFERTA FLASH: -70% solo hoy', () => {}); }
  });
  const ts = [];
  if (!real) {
    ts.push(setTimeout(() => { r.colado++; sumar(9.99); ctx.decir('te he metido unos calcetines en la cesta. de nada'); }, 6000));
    ts.push(setInterval(() => ruido.soltar('aviso', ctx.capa.clientWidth * entre(0.3, 0.7), entre(20, 50)), 2600));
    // anuncios grandes justo por en medio
    const enMedio = () => { if (!pagina && !hoja) ruido.soltar('ad', ctx.capa.clientWidth * entre(0.38, 0.62), ctx.capa.clientHeight * entre(0.35, 0.6)); };
    ts.push(setTimeout(enMedio, 3200));
    ts.push(setInterval(enMedio, 5200));
    // la tienda no para: se agotan cosas, se mueven de sitio y todo parpadea
    const prods = [...v.querySelectorAll('.producto')];
    prods.forEach((b, i) => {
      b.style.order = i;
      const s = document.createElement('em'); s.className = 'producto-stock'; s.textContent = 'quedan ' + Math.floor(entre(3, 9));
      b.querySelector('.producto-foto').appendChild(s);
    });
    const libre = () => !pagina && !hoja;
    ts.push(setInterval(() => {
      if (!libre()) return;
      const b = prods[Math.floor(Math.random() * prods.length)], s = b.querySelector('.producto-stock');
      const n = Math.max(1, parseInt(s.textContent.replace(/\D/g, ''), 10) - 1);
      s.textContent = n === 1 ? 'ÚLTIMA' : 'quedan ' + n;
      b.classList.remove('late'); void b.offsetWidth; b.classList.add('late');
    }, 1500));
    ts.push(setInterval(() => {
      if (!libre()) return;
      const a = prods[Math.floor(Math.random() * prods.length)], c = prods[Math.floor(Math.random() * prods.length)];
      if (a === c) return;
      const t = a.style.order; a.style.order = c.style.order; c.style.order = t;
      [a, c].forEach((b) => { b.classList.remove('cambia'); void b.offsetWidth; b.classList.add('cambia'); });
    }, 6500));
  }

  ctx.alAcabar(() => {
    r.segundos = Math.round((performance.now() - inicio) / 1000);
    if (real) return {
      frase: r.puestos >= 4 ? `te has vestido en ${r.segundos} s. gratis` : 'se acabó el tiempo',
      cifras: `${r.puestos} prendas · 0 € · 0 anuncios`,
      huella: r
    };
    return {
      frase: `llevas ${euros(r.cesta)} en la cesta`,
      cifras: `${r.compras} compras · te han sacado de la tienda ${plural(r.desvios, 'vez', 'veces')} · has dicho q no ${plural(r.noGracias, 'vez', 'veces')}`,
      huella: r
    };
  });
  return () => { clearInterval(crono); ts.forEach((t) => { clearTimeout(t); clearInterval(t); }); ruido && ruido.parar(); };
};

// =============================================================
// 4 · LA MAQUETA
// =============================================================
Juegos.maqueta = function (ctx) {
  const real = ctx.modo === 'real';
  const { ctx: g, tam, parar: pararCv } = prepararCanvas(ctx.zona);
  const r = { pisos: 0, avisos: 0, tocados: 0, cerrados: 0, delante: 0 };
  const ruido = real ? null : crearRuido(ctx.capa, {
    cerrar: () => { r.cerrados++; },
    tocar: () => { r.tocados++; prisa = 1.5; }
  });
  const ALTO = 30;
  const colores = ['#F6EEE4', '#D8C4AC', '#EADCCB', '#B0704A'];
  let pila = [], movil = null, cayendo = [], camara = 0, vel = 150, prisa = 0, acabado = false, t = 0;

  function nueva() {
    const ult = pila[pila.length - 1];
    const lado = pila.length % 2 ? -1 : 1;
    movil = { x: lado < 0 ? Math.max(0, ult.x - ult.w * 0.9) : Math.min(tam.W - ult.w, ult.x + ult.w * 0.9), y: ult.y - ALTO, w: ult.w, dir: -lado, c: colores[pila.length % colores.length] };
  }
  function empezar() {
    const w = Math.min(tam.W * 0.42, 320);
    pila = [{ x: (tam.W - w) / 2, y: tam.H * 0.8 - ALTO, w, c: '#3B2418' }];
    nueva();
  }
  empezar();

  function soltar() {
    if (acabado || !movil || bloqueado) return;
    const ult = pila[pila.length - 1];
    const izq = Math.max(movil.x, ult.x), der = Math.min(movil.x + movil.w, ult.x + ult.w);
    const solape = der - izq;
    if (solape <= 4) {
      cayendo.push({ ...movil, vy: 0 });
      movil = null;
      r.caida = true; Sonido.play('cae');
      ctx.decir(real ? 'se ha caido' : 'se ha caido. pq mirabas el movil');
      setTimeout(() => ctx.terminar(), 1200);
      return;
    }
    if (movil.x < izq) cayendo.push({ x: movil.x, y: movil.y, w: izq - movil.x, c: movil.c, vy: 0 });
    if (movil.x + movil.w > der) cayendo.push({ x: der, y: movil.y, w: movil.x + movil.w - der, c: movil.c, vy: 0 });
    pila.push({ x: izq, y: movil.y, w: solape, c: movil.c });
    r.pisos++; Sonido.play('colocar', r.pisos);
    if (!real) {
      const b = ctx.zona.getBoundingClientRect();
      ruido.corazon(b.left + izq + solape / 2, b.top + movil.y + camara + 40);
      if (r.pisos % 2 === 0) { ruido.soltar('aviso'); r.avisos++; }
    } else if (r.pisos === 5) ctx.decir('esto lleva tiempo. y no da likes');
    nueva();
  }
  const tecla = (e) => { if (e.code === 'Space') { e.preventDefault(); soltar(); } };
  addEventListener('keydown', tecla);
  ctx.zona.addEventListener('pointerdown', soltar);

  let int = 0;
  // modo instagram: los anuncios caen del cielo y chocan con la maqueta (no te tapan, solo estorban)
  let bloqueado = false, anuncios = [], sacudida = 0, frente = [];
  const TEXTOS_AD = ['OFERTA', '-50%', 'COMPRA YA', 'NUEVO', 'SOLO HOY', 'SIGUEME'];
  function anuncioCae() {
    if (acabado) return;
    const base = pila[pila.length - 1];
    const w = 92 + Math.random() * 30;
    const cx = base.x + base.w / 2 + (Math.random() - 0.5) * 360;
    anuncios.push({ x: Math.max(0, Math.min(tam.W - w, cx - w / 2)), y: -camara - 90, w, h: 64, vy: 40, vx: 0, rot: 0, vr: 0, t: azarJ(TEXTOS_AD), c: azarJ(['#C6E35A', '#E9B8A0', '#D8C4AC', '#F6EEE4']), choco: false });
  }
  // por delante: cosas grandes q pasan por encima de la torre y tapan la vista (no chocan)
  const FRENTE = [['@algo.store', 'NUEVO DROP'], ['3 personas', 'te han etiquetado'], ['ANUNCIO', '-50% SOLO HOY'], ['alguien', 'ha comentado'], ['COMPRA YA', 'envío gratis'], ['te sigue', 'otra cuenta mas']];
  function cosaPorDelante() {
    if (acabado || !pila.length) return;
    const cima = pila[pila.length - 1];
    const w = 150 + Math.random() * 70, h = 84 + Math.random() * 34;
    const cx = cima.x + cima.w / 2 + (Math.random() - 0.5) * Math.min(tam.W * 0.7, 520);
    const [a, b] = azarJ(FRENTE); r.delante++;
    frente.push({ x: Math.max(-20, Math.min(tam.W - w + 20, cx - w / 2)), y: -h - 10, w, h, vy: 200 + Math.random() * 190, rot: (Math.random() - 0.5) * 0.3, a, b, c: azarJ(['#C6E35A', '#FFFFFF', '#E9B8A0', '#F6EEE4']) });
  }
  if (!real) int = setInterval(() => { anuncioCae(); if (Math.random() < 0.4) anuncioCae(); }, 1300);
  let int2 = 0;
  if (!real) int2 = setInterval(() => { cosaPorDelante(); if (Math.random() < 0.5) setTimeout(cosaPorDelante, 350); }, 1900);
  if (!real) setTimeout(anuncioCae, 500);

  let raf, antes = performance.now();
  function bucle(ahora) {
    raf = requestAnimationFrame(bucle);
    const dt = Math.min((ahora - antes) / 1000, 0.05); antes = ahora; t += dt;
    const { W, H } = tam;
    prisa = Math.max(0, prisa - dt);
    vel = (real ? Math.min(150 + r.pisos * 30, 760) : 130 + r.pisos * 12) * (prisa > 0 ? 2.2 : 1);   // en la de verdad cada piso va más rápido
    if (movil) {
      movil.x += movil.dir * vel * dt;
      const base = pila[pila.length - 1];
      if (movil.x > Math.min(W - movil.w, base.x + base.w)) movil.dir = -1;
      if (movil.x < Math.max(0, base.x - movil.w)) movil.dir = 1;
    }
    const cima = pila[pila.length - 1].y;
    const quiero = Math.max(0, H * 0.45 - cima);
    camara += (quiero - camara) * Math.min(1, dt * 4);
    cayendo.forEach((c) => { c.vy += 900 * dt; c.y += c.vy * dt; });
    cayendo = cayendo.filter((c) => c.y + camara < H + 100);
    sacudida = Math.max(0, sacudida - dt * 6);
    anuncios.forEach((a) => {
      a.vy += 600 * dt; a.y += a.vy * dt; a.x += a.vx * dt; a.rot += a.vr * dt;
      if (!a.choco) {
        const bloques = movil ? pila.concat([movil]) : pila;
        const b = bloques.find((q) => a.x + a.w > q.x && a.x < q.x + q.w && a.y + a.h >= q.y && a.y + a.h <= q.y + ALTO + a.vy * dt + 4);
        if (b) { a.choco = true; a.vy = -220; a.vx = (a.x + a.w / 2 < b.x + b.w / 2 ? -1 : 1) * (140 + Math.random() * 120); a.vr = a.vx / 60; r.avisos++; sacudida = 1; Sonido.play('golpe'); }
      }
    });
    anuncios = anuncios.filter((a) => a.y + camara < H + 150);
    frente.forEach((f) => { f.y += f.vy * dt; });
    frente = frente.filter((f) => f.y < H + 40);
    if (!real) ruido.lluvia(Math.min(0.4, t / 40));

    g.clearRect(0, 0, W, H);
    if (real) {
      // cielo tranquilo con nubes que pasan despacio
      const cielo = g.createLinearGradient(0, 0, 0, H);
      cielo.addColorStop(0, '#BFDDEB'); cielo.addColorStop(1, '#FFF4E8');
      g.fillStyle = cielo; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.9)';
      [[0.1, 0.18, 1], [0.55, 0.1, 1.4], [0.35, 0.38, 0.8], [0.8, 0.3, 1.1], [0.05, 0.55, 0.9]].forEach(([fx, fy, e], i) => {
        const x = ((fx * W + t * (8 + i * 3)) % (W + 300)) - 150;
        const y = fy * H + camara * 0.3;
        const r = 26 * e;
        g.beginPath(); g.arc(x, y, r, 0, 7); g.arc(x + r * 1.1, y - r * 0.4, r * 1.2, 0, 7); g.arc(x + r * 2.2, y, r * 0.9, 0, 7); g.rect(x, y, r * 2.2, r * 0.9); g.fill();
      });
    } else { g.fillStyle = '#FFFDF9'; g.fillRect(0, 0, W, H); }
    // mesa de trabajo
    g.fillStyle = '#E6D2B5'; g.fillRect(0, H * 0.8 + camara, W, H);
    g.save(); g.translate(Math.sin(t * 60) * 5 * sacudida, camara);
    const pinta = (b) => {
      g.fillStyle = b.c; g.fillRect(b.x, b.y, b.w, ALTO);
      g.strokeStyle = '#3B2418'; g.lineWidth = 2; g.strokeRect(b.x, b.y, b.w, ALTO);
      if (b.c !== '#3B2418') {
        g.fillStyle = 'rgba(59,36,24,.35)';
        for (let v = b.x + 10; v < b.x + b.w - 14; v += 22) g.fillRect(v, b.y + 9, 10, 12);
      }
    };
    pila.forEach(pinta);
    cayendo.forEach(pinta);
    if (movil) pinta(movil);
    anuncios.forEach((a) => {
      g.save(); g.translate(a.x + a.w / 2, a.y + a.h / 2); g.rotate(a.rot);
      g.fillStyle = a.c; g.fillRect(-a.w / 2, -a.h / 2, a.w, a.h);
      g.strokeStyle = '#3B2418'; g.lineWidth = 2; g.strokeRect(-a.w / 2, -a.h / 2, a.w, a.h);
      g.fillStyle = '#3B2418'; g.font = '900 15px Anybody, sans-serif'; g.textAlign = 'center'; g.fillText(a.t, 0, 5);
      g.font = '700 9px Anybody, sans-serif'; g.fillText('PUBLICIDAD', 0, -a.h / 2 + 12);
      g.restore();
    });
    g.restore();
    // lo que cae por delante (encima de todo, fijo a la pantalla)
    frente.forEach((f) => {
      g.save(); g.translate(f.x + f.w / 2, f.y + f.h / 2); g.rotate(f.rot);
      g.shadowColor = 'rgba(59,36,24,.28)'; g.shadowBlur = 14; g.shadowOffsetY = 6;
      g.fillStyle = f.c; g.fillRect(-f.w / 2, -f.h / 2, f.w, f.h);
      g.shadowColor = 'transparent';
      g.strokeStyle = '#3B2418'; g.lineWidth = 2; g.strokeRect(-f.w / 2, -f.h / 2, f.w, f.h);
      g.fillStyle = '#3B2418'; g.textAlign = 'center';
      g.font = '700 11px Anybody, sans-serif'; g.fillText(f.a.toUpperCase(), 0, -f.h / 2 + 18);
      g.font = '900 19px Anybody, sans-serif'; g.fillText(f.b.toUpperCase(), 0, 8);
      g.font = '700 10px Anybody, sans-serif'; g.fillText('PUBLICIDAD', 0, f.h / 2 - 10);
      g.restore();
    });
    g.textAlign = 'right';
    g.fillStyle = '#3B2418'; g.font = '900 20px Anybody, sans-serif'; g.textAlign = 'right';
    g.fillText(`${r.pisos} pisos`, W - 20, 34);
    const rec = (typeof REC !== 'undefined' && REC['maqueta-' + ctx.modo]) ? REC['maqueta-' + ctx.modo].v : 0;
    if (rec) { g.font = '700 14px Anybody, sans-serif'; g.fillStyle = r.pisos > rec ? '#5E7A12' : '#B0704A'; g.fillText(r.pisos > rec ? 'récord nuevo!' : `récord: ${rec}`, W - 20, 56); }
  }
  raf = requestAnimationFrame(bucle);

  ctx.alAcabar(() => {
    acabado = true;
    if (real) return { frase: r.caida ? `se cayó en el piso ${r.pisos + 1}. pero lo has hecho tú` : `${r.pisos} pisos. a tu ritmo`, cifras: `${r.pisos} pisos · 0 avisos · nadie mirando`, huella: r };
    return {
      frase: `${r.pisos} pisos y ${r.avisos} avisos. q importante era todo, ¿no?`,
      cifras: `${r.avisos} anuncios chocaron con tu maqueta · y ${r.delante} te taparon la vista`,
      huella: r
    };
  });
  return () => { cancelAnimationFrame(raf); clearInterval(int); clearInterval(int2); pararCv(); ruido && ruido.parar(); removeEventListener('keydown', tecla); };
};
