// =============================================================
// SONIDO · todo sintetizado con Web Audio (no hay archivos de audio).
// Musiquita de fondo tipo juego "cozy" + efectos de cada interfaz.
// Empieza con el primer toque (los navegadores no dejan antes).
// =============================================================
window.Sonido = (() => {
  let ac = null, master, sfx, musica, ruidoBuf, activo = true, tocando = false, jugando = false;
  try { activo = localStorage.getItem('algo-sonido') !== 'off'; } catch (e) {}
  const ultimo = {};
  const nota = (n) => { const t = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }; return 440 * Math.pow(2, (t[n[0]] + 12 * (+n[1] - 4) - 9) / 12); };

  function init() {
    if (ac) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = activo ? 1 : 0; master.connect(ac.destination);
    sfx = ac.createGain(); sfx.gain.value = 0.55; sfx.connect(master);
    musica = ac.createGain(); musica.gain.value = 0.15; musica.connect(master);
    ruidoBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
    const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  // una nota: tipo de onda, frecuencia (con glissando opcional), duración y volumen
  function tono(f, dur, o = {}) {
    if (!ac) return;
    const t0 = ac.currentTime + (o.en || 0);
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = o.tipo || 'sine';
    osc.frequency.setValueAtTime(f, t0);
    if (o.hasta) osc.frequency.exponentialRampToValueAtTime(o.hasta, t0 + dur);
    const v = o.vol == null ? 0.3 : o.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + (o.a || 0.006));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(o.dest || sfx);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  function soplo(dur, f1, f2, o = {}) {
    if (!ac) return;
    const t0 = ac.currentTime + (o.en || 0);
    const s = ac.createBufferSource(); s.buffer = ruidoBuf;
    const fl = ac.createBiquadFilter(); fl.type = o.filtro || 'bandpass';
    fl.frequency.setValueAtTime(f1, t0); fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(o.vol == null ? 0.35 : o.vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(fl); fl.connect(g); g.connect(o.dest || sfx);
    s.start(t0); s.stop(t0 + dur + 0.05);
  }
  const arp = (notas, paso, o = {}) => notas.forEach((n, i) => tono(nota(n), o.dur || 0.22, { tipo: o.tipo || 'triangle', vol: o.vol || 0.28, en: i * paso }));

  const EFECTOS = {
    clic: () => tono(620, 0.07, { tipo: 'triangle', vol: 0.18, hasta: 520 }),
    toggle: () => { tono(420, 0.08, { tipo: 'square', vol: 0.1 }); tono(630, 0.1, { tipo: 'square', vol: 0.1, en: 0.07 }); },
    empezar: () => arp(['C5', 'E5', 'G5', 'C6'], 0.07, { dur: 0.18 }),
    fin: () => arp(['G5', 'E5', 'G5', 'C6'], 0.11, { dur: 0.3, vol: 0.26 }),
    record: () => arp(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], 0.09, { dur: 0.35, tipo: 'square', vol: 0.14 }),
    fanfarria: () => { arp(['C5', 'E5', 'G5', 'C6'], 0.12, { dur: 0.3 }); tono(nota('E6'), 0.7, { en: 0.5, tipo: 'triangle', vol: 0.25 }); tono(nota('G6'), 0.7, { en: 0.5, vol: 0.12 }); },
    hallazgo: () => arp(['E5', 'G5', 'B5', 'E6'], 0.08, { dur: 0.3 }),
    pieza: () => tono(520 + Math.random() * 380, 0.12, { tipo: 'sine', vol: 0.3, hasta: 900 }),
    pop: () => tono(700 + Math.random() * 300, 0.08, { tipo: 'sine', vol: 0.22, hasta: 1200 }),
    notif: () => { tono(nota('E6'), 0.12, { vol: 0.2 }); tono(nota('A6'), 0.2, { vol: 0.2, en: 0.09 }); },
    golpe: () => { tono(150, 0.22, { tipo: 'sine', vol: 0.45, hasta: 45 }); soplo(0.12, 900, 200, { vol: 0.3, filtro: 'lowpass' }); },
    moneda: () => { tono(nota('B5'), 0.07, { tipo: 'square', vol: 0.1 }); tono(nota('E6'), 0.25, { tipo: 'square', vol: 0.1, en: 0.07 }); },
    colocar: (n = 0) => { const f = 190 + Math.min(n, 20) * 12; tono(f, 0.16, { tipo: 'sine', vol: 0.5, hasta: f * 0.6 }); soplo(0.05, 2500, 800, { vol: 0.15 }); },
    cae: () => { tono(520, 0.7, { tipo: 'triangle', vol: 0.3, hasta: 70 }); soplo(0.5, 1500, 200, { vol: 0.12 }); },
    ropa: () => { tono(nota('G5'), 0.1, { tipo: 'triangle', vol: 0.25 }); tono(nota('C6'), 0.18, { tipo: 'triangle', vol: 0.25, en: 0.08 }); soplo(0.12, 3000, 6000, { vol: 0.08 }); },
    caja: () => { tono(nota('E6'), 0.5, { vol: 0.22 }); tono(nota('A6'), 0.7, { vol: 0.2, en: 0.09 }); tono(nota('E7'), 0.5, { vol: 0.06, en: 0.09 }); },
    whoosh: () => soplo(0.45, 400, 4000, { vol: 0.3 }),
    zap: () => { const f = 90 + Math.random() * 1600; tono(f, 0.07, { tipo: Math.random() < 0.5 ? 'sawtooth' : 'square', vol: 0.16, hasta: f * (Math.random() < 0.5 ? 0.4 : 2.2) }); if (Math.random() < 0.6) soplo(0.05, 4000, 300, { vol: 0.22 }); },
    apagon: () => { tono(700, 0.9, { tipo: 'sawtooth', vol: 0.22, hasta: 45 }); soplo(0.6, 3000, 80, { vol: 0.2, filtro: 'lowpass' }); tono(55, 1.1, { vol: 0.4, en: 0.2 }); },
    no: () => { tono(240, 0.1, { tipo: 'square', vol: 0.1 }); tono(180, 0.16, { tipo: 'square', vol: 0.1, en: 0.09 }); }
  };

  // voz de Algo: piiip-piiip suaves, tantas como silabas tiene el texto
  function oso(texto) {
    if (!ac || !activo) return;
    const n = Math.max(2, Math.min(8, Math.round(((texto || '').length) / 5)));
    for (let i = 0; i < n; i++) {
      const f = 330 + Math.random() * 230;
      tono(f, 0.09, { tipo: 'triangle', vol: 0.2, en: i * 0.085, hasta: f * (Math.random() < 0.5 ? 1.18 : 0.88) });
    }
  }

  function play(nombre, a) {
    if (!activo) return;
    init(); if (!ac) return;
    if (ac.state === 'suspended') ac.resume();
    const now = performance.now();
    if (now - (ultimo[nombre] || 0) < 70) return;   // que no se pisen
    ultimo[nombre] = now;
    if (nombre === 'oso') return oso(a);
    const f = EFECTOS[nombre]; if (f) f(a);
  }

  // ---- la musiquita: 8 compases (C · Am · F · G, dos veces) con marimba, bajo y un tic suave ----
  const MEL = [
    ['E5', 'G5', 'E5', 'C5', 'D5', 'E5', '', ''], ['C5', 'E5', 'A5', 'E5', 'C5', 'E5', 'D5', ''],
    ['A5', 'F5', 'A5', 'C6', 'A5', 'F5', 'G5', ''], ['B5', 'G5', 'D5', 'G5', 'B5', 'D6', 'C6', ''],
    ['G5', 'E5', 'C5', 'E5', 'G5', 'C6', 'B5', 'G5'], ['A5', 'C6', 'E6', 'C6', 'A5', 'E5', '', 'C5'],
    ['F5', 'A5', 'C6', 'A5', 'F5', 'A5', 'G5', 'F5'], ['D5', 'G5', 'B5', 'D6', 'B5', 'G5', '', '']
  ];
  const BAJO = [['C3', 'G3'], ['A2', 'E3'], ['F2', 'C3'], ['G2', 'D3']];
  const PASO = 60 / 104 / 2;   // corchea
  let siguiente = 0, paso = 0, reloj = 0;
  function programar() {
    if (!ac) return;
    while (siguiente < ac.currentTime + 0.35) {
      const compas = Math.floor(paso / 8) % 8, i = paso % 8, t = siguiente - ac.currentTime;
      const m = MEL[compas][i];
      if (m) { tono(nota(m), 0.28, { tipo: 'triangle', vol: 0.34, en: t, dest: musica }); tono(nota(m) * 2, 0.1, { tipo: 'sine', vol: 0.07, en: t, dest: musica }); }
      if (i % 2 === 0) { const b = BAJO[compas % 4][(i / 2) % 2]; tono(nota(b), 0.3, { tipo: 'sine', vol: 0.5, en: t, dest: musica }); }
      if (i % 2 === 1) soplo(0.03, 7000, 7000, { vol: 0.05, en: t, dest: musica, filtro: 'highpass' });
      siguiente += PASO; paso++;
    }
  }
  function empezarMusica() {
    if (tocando || !ac) return;
    tocando = true; siguiente = ac.currentTime + 0.1; paso = 0;
    reloj = setInterval(programar, 120);
  }
  function pararMusica() { tocando = false; clearInterval(reloj); }

  function poner(v) {
    activo = v;
    try { localStorage.setItem('algo-sonido', v ? 'on' : 'off'); } catch (e) {}
    if (ac) { master.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, 0.05); if (v && ac.state === 'suspended') ac.resume(); }
    const b = document.getElementById('sonido-btn');
    if (b) { b.setAttribute('aria-pressed', v ? 'true' : 'false'); b.setAttribute('aria-label', v ? 'Quitar el sonido' : 'Poner el sonido'); b.classList.toggle('mudo', !v); }
  }

  // el primer toque del usuario despierta el audio y arranca la musica
  function despertar() {
    init(); if (!ac) return;
    if (ac.state === 'suspended') ac.resume();
    if (activo) empezarMusica();
  }
  ['pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, despertar, { once: false, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (activo) ac.resume(); });
  // todos los botones y enlaces suenan un poquito
  document.addEventListener('click', (e) => {
    if (e.target.closest('#sonido-btn')) return;
    if (e.target.closest('.interruptor')) return play('toggle');
    if (e.target.closest('button, a')) play('clic');
  });
  document.addEventListener('DOMContentLoaded', () => {
    const b = document.getElementById('sonido-btn');
    if (b) b.addEventListener('click', () => { init(); poner(!activo); if (activo) { despertar(); play('clic'); } });
    poner(activo);
  });

  return {
    play, oso,
    // en los juegos la musica baja para que se oigan los efectos
    // Algo se estropea: la musica se apaga y todo suena a error durante `ms`
    glitch(ms) {
      if (!ac || !activo) return;
      musica.gain.setTargetAtTime(0.02, ac.currentTime, 0.05);
      const fin = performance.now() + ms;
      const t = setInterval(() => { if (performance.now() > fin) { clearInterval(t); return; } ultimo.zap = 0; play('zap'); }, 85);
    },
    volverMusica() { if (ac) { musica.gain.setTargetAtTime(0.15, ac.currentTime, 0.6); } },
    juego(v) { if (ac) musica.gain.setTargetAtTime(v ? 0.07 : 0.15, ac.currentTime, 0.2); }
  };
})();
