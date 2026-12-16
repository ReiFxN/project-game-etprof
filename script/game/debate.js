/* ==========================================================================
   GALAGAK — DEBAT KONFRONTASI (engine)
   Menggantikan scene tarung kartu dengan debat gaya Ace Attorney.

   Cara kerja:
   1. Membungkus gdjs.evtTools.runtimeScene.replaceScene / pushScene.
   2. Saat scene tarung dipanggil, game dipause dan overlay debat dibuka.
   3. Setelah menang, alur cerita asli dijalankan kembali persis seperti
      callback sukses pada scene tarung bawaan.
   ========================================================================== */
(function () {
  'use strict';

  if (window.__galagakDebateLoaded) return;
  window.__galagakDebateLoaded = true;

  var game = window.__galagakGame;
  var gdjs = window.gdjs;

  if (!game || !gdjs || !gdjs.evtTools || !gdjs.evtTools.runtimeScene) {
    console.warn('[GalagakDebate] Runtime game belum siap; debat tidak aktif.');
    return;
  }

  var DATA = window.GALAGAK_DEBATE_DATA || {};
  var BATTLE_SCENES = {
    'confront scene': true
  };

  var BG_MAP = {
    'Air Tawar 1': 'assets/images/background7.webp',
    'Air Tawar 2': 'assets/images/background6.webp',
    'Air Tawar 3': 'assets/images/background6.webp',
    'Air Tawar': 'assets/images/background6.webp',
    'Siteba': 'assets/images/background8.webp',
    // Peta kedua (Bazar) memakai latar kota yang sama seperti Siteba; tanpa
    // baris ini pun `pickBackground` jatuh ke background8.webp, tetapi
    // ditulis eksplisit supaya jelas bahwa debat di Bazar tetap punya latar.
    'Bazar': 'assets/images/background8.webp',
    'Pondok': 'assets/images/background9.webp',
    'Katib': 'assets/images/background10.webp',
    'Pasar Raya': 'assets/images/background11.webp',
    'Taplau 1': 'assets/images/background12.webp',
    'Taplau 2': 'assets/images/background12.webp',
    'Taplau': 'assets/images/background12.webp',
    'Rambatan': 'assets/images/background13.webp',
    'Baringin': 'assets/images/background14.webp',
    'Pagaruyung': 'assets/images/background15.webp',
    'Pariangan': 'assets/images/background16.webp',
    'Lima Kaum': 'assets/images/background17.webp',
    'Padang Ganting': 'assets/images/background19.webp'
  };

  var TYPE_COUNTER = {
    Konservator: 0,
    Humanis: 1,
    Cendekia: 2,
    Naturalis: 3
  };

  var START_TRUST = 20;
  var START_CARE = 20;
  var START_PATIENCE = 5;

  /* --------------------------------------------------------------- helpers */
  function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  }

  function safeNumber(variable, fallback) {
    try {
      if (!variable) return fallback;
      return variable.getAsNumber();
    } catch (e) {
      return fallback;
    }
  }

  function safeString(variable, fallback) {
    try {
      if (!variable) return fallback;
      return variable.getAsString();
    } catch (e) {
      return fallback;
    }
  }

  function getCurrentScene() {
    try {
      return game.getSceneStack().getCurrentScene();
    } catch (e) {
      return null;
    }
  }

  function releaseGameInput() {
    try {
      var im = game.getInputManager();
      if (im && im.releaseAllPressedKeys) im.releaseAllPressedKeys();
    } catch (e) {
      /* noop */
    }
  }

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function pickBackground(location) {
    var raw = String(location || '').trim();
    if (BG_MAP[raw]) return BG_MAP[raw];
    var keys = Object.keys(BG_MAP);
    for (var i = 0; i < keys.length; i++) {
      if (raw && raw.indexOf(keys[i]) === 0) return BG_MAP[keys[i]];
    }
    return 'assets/images/background8.webp';
  }

  function jumlahRonde() {
    return Array.isArray(S.data && S.data.rounds) ? S.data.rounds.length : 0;
  }

  // Debat tidak boleh dimenangkan hanya dengan jawaban netral. Pemain harus
  // meyakinkan lawan di separuh argumen (3 dari 5, atau 1 dari 2), di samping
  // memenuhi target meter kepercayaan dan kepedulian.
  function minimalTepat(jumlah) {
    var n = Math.round(Number(jumlah) || 0);
    if (n <= 0) return 1;
    return Math.max(1, Math.ceil(n / 2));
  }

  function effectiveThreshold(data) {
    var base = typeof data.threshold === 'number' ? data.threshold : 55;
    var rounds = Array.isArray(data.rounds) ? data.rounds.length : 0;
    if (rounds <= 2) return Math.min(base, 50);
    // Tiap ronde tambahan memberi kesempatan mengumpulkan poin, jadi targetnya
    // ikut naik supaya kemenangan tetap berarti (maksimal 88 dari 100).
    return Math.min(88, base + (rounds - 2) * 8);
  }

  function opponentDataFor(tipe, babak) {
    var n = Math.round(Number(babak) || 1);
    if (n < 1 || n > 13) n = 1;
    return DATA[String(n)] || DATA['1'] || null;
  }

  // Setiap lawan cerita harus punya lima argumen. `debate-data.js` menulis dua
  // sampai tiga ronde saja; sisanya ada di menu/debat-tambahan.js. Objek asli
  // TIDAK diubah (debate-data.js dipakai ulang tiap kali debat dibuka, dan
  // menempel ronde ke objek bersama akan membuat ronde itu berlipat), jadi
  // hasilnya salinan baru dengan daftar ronde yang sudah digabung.
  function lengkapiRonde(data, meta) {
    if (!data) return data;
    // Debat warga sudah ditulis lengkap lima ronde di menu/debat-warga.js.
    if (meta && meta.tipe === 'Warga') return data;
    var bank = window.GALAGAK_DEBAT_TAMBAHAN;
    if (!bank) return data;
    var kunci = String(meta ? meta.babak : 1);
    var tambahan = bank[kunci];
    if (!Array.isArray(tambahan) || !tambahan.length) return data;
    var asli = Array.isArray(data.rounds) ? data.rounds : [];
    var salinan = {};
    for (var k in data) {
      if (Object.prototype.hasOwnProperty.call(data, k)) salinan[k] = data[k];
    }
    salinan.rounds = asli.concat(tambahan);
    return salinan;
  }

  /* ----------------------------------------------------------------- audio */
  var audioCtx = null;
  var muted = false;
  try {
    muted = window.localStorage.getItem('galagak-debate-muted') === '1';
  } catch (e) {
    muted = false;
  }

  function ensureAudio() {
    if (!audioCtx) {
      try {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
      } catch (e) {
        return null;
      }
    }
    if (audioCtx.state === 'suspended') {
      try {
        audioCtx.resume();
      } catch (e) {
        /* noop */
      }
    }
    return audioCtx;
  }

  function tone(freq, dur, type, vol, delay, endFreq) {
    var ctx = ensureAudio();
    if (!ctx) return;
    try {
      var t0 = ctx.currentTime + (delay || 0);
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
      }
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    } catch (e) {
      /* noop */
    }
  }

  function sfx(name) {
    if (muted) return;
    if (name === 'tick') {
      tone(330, 0.018, 'square', 0.012);
    } else if (name === 'select') {
      tone(660, 0.08, 'triangle', 0.035, 0, 880);
    } else if (name === 'press') {
      tone(220, 0.07, 'square', 0.03, 0, 180);
    } else if (name === 'strong') {
      tone(523, 0.09, 'triangle', 0.04);
      tone(784, 0.12, 'triangle', 0.035, 0.07);
    } else if (name === 'okay') {
      tone(392, 0.08, 'triangle', 0.03);
    } else if (name === 'weak') {
      tone(220, 0.18, 'sawtooth', 0.035, 0, 110);
    } else if (name === 'win') {
      tone(523, 0.16, 'triangle', 0.05, 0);
      tone(659, 0.16, 'triangle', 0.05, 0.12);
      tone(784, 0.2, 'triangle', 0.05, 0.24);
      tone(1047, 0.34, 'triangle', 0.05, 0.36);
    } else if (name === 'fail') {
      tone(330, 0.2, 'sawtooth', 0.04, 0);
      tone(262, 0.2, 'sawtooth', 0.04, 0.16);
      tone(196, 0.35, 'sawtooth', 0.04, 0.32);
    }
  }

  /* ------------------------------------------------------------------- dom */
  var root = document.createElement('div');
  root.id = 'galagak-debate';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Debat konfrontasi iklim');
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = [
    '<div class="gd-frame">',
    '  <div class="gd-stage">',
    '    <img class="gd-bg" alt="">',
    '    <img class="gd-gala" alt="">',
    '    <img class="gd-opponent" alt="">',
    '    <div class="gd-vignette"></div>',
    '    <div class="gd-paper-grain"></div>',
    '  </div>',
    '',
    '  <div class="gd-location"></div>',
    '  <div class="gd-babak"></div>',
    '',
    '  <div class="gd-hud">',
    '    <div class="gd-brand">',
    '      <span class="gd-brand-mark">J</span>',
    '      <span>JEJAK<small>KONFRONTASI IKLIM</small></span>',
    '    </div>',
    '    <div class="gd-hud-spacer"></div>',
    '    <div class="gd-meter gd-trust">',
    '      <div class="gd-meter-label"><span>KEPERCAYAAN</span><b class="gd-trust-num">20</b></div>',
    '      <div class="gd-meter-track"><div class="gd-meter-fill"></div><div class="gd-meter-target"></div></div>',
    '    </div>',
    '    <div class="gd-meter gd-care">',
    '      <div class="gd-meter-label"><span>KEPEDULIAN</span><b class="gd-care-num">20</b></div>',
    '      <div class="gd-meter-track"><div class="gd-meter-fill"></div><div class="gd-meter-target"></div></div>',
    '    </div>',
    '    <div class="gd-pressure"><span>TEKANAN</span><span class="gd-pips"></span></div>',
    '    <button class="gd-mute" type="button" aria-label="Matikan efek suara">SFX</button>',
    '  </div>',
    '',
    '  <div class="gd-argumen-strip"></div>',
    '',
    '  <div class="gd-dialogue-wrap">',
    '    <div class="gd-speaker"></div>',
    '    <div class="gd-dialogue" aria-live="polite"></div>',
    '    <div class="gd-prompt">KLIK / SPASI</div>',
    '  </div>',
    '',
    '  <div class="gd-choices">',
    '    <div class="gd-choices-head">',
    '      <span class="gd-choices-title">PILIH JAWABAN</span>',
    '      <button type="button" class="gd-tekan">TEKAN</button>',
    '    </div>',
    '    <div class="gd-choice-list"></div>',
    '    <div class="gd-hint"></div>',
    '  </div>',
    '',
    '  <div class="gd-intro">',
    '    <div class="gd-intro-bg"><img class="gd-intro-portrait" alt=""></div>',
    '    <div class="gd-intro-marquee gd-marquee-top"><div class="gd-marquee-track"></div></div>',
    '    <div class="gd-intro-center">',
    '      <span class="gd-intro-kicker">KONFRONTASI IKLIM</span>',
    '      <h2 class="gd-intro-title">KONFRONTASI</h2>',
    '      <div class="gd-intro-sub">PERCAYA &middot; PEDULI &middot; BERUBAH</div>',
    '      <div class="gd-intro-card">',
    '        <div>',
    '          <div class="gd-intro-name"></div>',
    '          <div class="gd-intro-job"></div>',
    '          <span class="gd-intro-type"></span>',
    '        </div>',
    '        <div class="gd-intro-quote"></div>',
    '      </div>',
    '      <div class="gd-intro-actions">',
    '        <button type="button" class="gd-start">MULAI DEBAT</button>',
    '        <div class="gd-loading">TEKAN SPASI</div>',
    '      </div>',
    '    </div>',
    '    <div class="gd-intro-marquee gd-marquee-bottom"><div class="gd-marquee-track"></div></div>',
    '  </div>',
    '',
    '  <div class="gd-result">',
    '    <div class="gd-result-card">',
    '      <div class="gd-result-kicker"></div>',
    '      <div class="gd-result-title"></div>',
    '      <p class="gd-result-text"></p>',
    '      <div class="gd-result-stats">',
    '        <div class="gd-result-stat"><span>KEPERCAYAAN</span><b class="gd-rs-trust">0</b></div>',
    '        <div class="gd-result-stat"><span>KEPEDULIAN</span><b class="gd-rs-care">0</b></div>',
    '        <div class="gd-result-stat"><span>TARGET</span><b class="gd-rs-target">0</b></div>',
    '      </div>',
    '      <div class="gd-result-actions"><button type="button" class="gd-btn gd-btn-red gd-result-primary"></button></div>',
    '    </div>',
    '  </div>',
    '',
    '  <div class="gd-veil"><div class="gd-veil-inner">',
    '    <div class="gd-veil-title"></div>',
    '    <div class="gd-veil-sub"></div>',
    '  </div></div>',
    '',
    '  <div class="gd-impact"></div>',
    '  <div class="gd-flash"></div>',
    '  <div class="gd-delta-layer"></div>',
    '</div>'
  ].join('\n');
  document.body.appendChild(root);

  var frame = root.querySelector('.gd-frame');
  var stage = root.querySelector('.gd-stage');
  var bgImg = root.querySelector('.gd-bg');
  var galaImg = root.querySelector('.gd-gala');
  var opponentImg = root.querySelector('.gd-opponent');
  var locationChip = root.querySelector('.gd-location');
  var babakChip = root.querySelector('.gd-babak');
  var trustMeter = root.querySelector('.gd-trust');
  var careMeter = root.querySelector('.gd-care');
  var trustFill = root.querySelector('.gd-trust .gd-meter-fill');
  var careFill = root.querySelector('.gd-care .gd-meter-fill');
  var trustNum = root.querySelector('.gd-trust-num');
  var careNum = root.querySelector('.gd-care-num');
  var trustTarget = root.querySelector('.gd-trust .gd-meter-target');
  var careTarget = root.querySelector('.gd-care .gd-meter-target');
  var pipsWrap = root.querySelector('.gd-pips');
  var pressureBox = root.querySelector('.gd-pressure');
  var muteBtn = root.querySelector('.gd-mute');
  var dialogueWrap = root.querySelector('.gd-dialogue-wrap');
  var speakerEl = root.querySelector('.gd-speaker');
  var dialogueEl = root.querySelector('.gd-dialogue');
  var promptEl = root.querySelector('.gd-prompt');
  var argumentStrip = root.querySelector('.gd-argumen-strip');
  var choicesEl = root.querySelector('.gd-choices');
  var choiceList = root.querySelector('.gd-choice-list');
  var choicesTitle = root.querySelector('.gd-choices-title');
  var pressBtn = root.querySelector('.gd-tekan');
  var hintEl = root.querySelector('.gd-hint');
  var introEl = root.querySelector('.gd-intro');
  var introPortrait = root.querySelector('.gd-intro-portrait');
  var introName = root.querySelector('.gd-intro-name');
  var introJob = root.querySelector('.gd-intro-job');
  var introType = root.querySelector('.gd-intro-type');
  var introQuote = root.querySelector('.gd-intro-quote');
  var startBtn = root.querySelector('.gd-start');
  var resultEl = root.querySelector('.gd-result');
  var resultKicker = root.querySelector('.gd-result-kicker');
  var resultTitle = root.querySelector('.gd-result-title');
  var resultText = root.querySelector('.gd-result-text');
  var rsTrust = root.querySelector('.gd-rs-trust');
  var rsCare = root.querySelector('.gd-rs-care');
  var rsTarget = root.querySelector('.gd-rs-target');
  var resultBtn = root.querySelector('.gd-result-primary');
  var veilEl = root.querySelector('.gd-veil');
  var veilTitle = root.querySelector('.gd-veil-title');
  var veilSub = root.querySelector('.gd-veil-sub');
  var impactEl = root.querySelector('.gd-impact');
  var flashEl = root.querySelector('.gd-flash');
  var deltaLayer = root.querySelector('.gd-delta-layer');

  var marqueeWords = [
    'SAMPAH BUKAN HAL KECIL',
    'PILAH DARI RUMAH',
    'SATU PERCAYA, SATU LANGKAH',
    'BUMI RUMAH KITA'
  ];
  var marqueeHTML = '';
  for (var mw = 0; mw < 4; mw++) {
    for (var mi = 0; mi < marqueeWords.length; mi++) {
      marqueeHTML += '<span>' + marqueeWords[mi] + '</span>';
    }
  }
  Array.prototype.forEach.call(root.querySelectorAll('.gd-marquee-track'), function (track) {
    track.innerHTML = marqueeHTML;
  });

  var pipEls = [];
  for (var pi = 0; pi < START_PATIENCE; pi++) {
    var pip = document.createElement('i');
    pip.className = 'gd-pip gd-pip-on';
    pipsWrap.appendChild(pip);
    pipEls.push(pip);
  }

  muteBtn.textContent = muted ? 'OFF' : 'SFX';
  muteBtn.setAttribute('aria-label', muted ? 'Nyalakan efek suara' : 'Matikan efek suara');

  /* ----------------------------------------------------------------- state */
  var S = {
    active: false,
    opening: false,
    closing: false,
    phase: 'idle',
    data: null,
    meta: null,
    trust: START_TRUST,
    care: START_CARE,
    patience: START_PATIENCE,
    threshold: 55,
    round: 0,
    currentRound: null,
    typing: false,
    fullText: '',
    typeTimer: 0,
    finishTyping: null,
    advanceResolve: null,
    choiceResolve: null,
    choiceButtons: [],
    pressUsed: false,
    resultAction: null,
    meterAnim: 0,
    onWin: null,
    onFail: null,
    // ID lawan untuk pencatatan laporan dampak (diisi openDebate/openWarga).
    npcId: '',
    // Skor debat warga: jumlah jawaban "strong" dari jumlah argumen yang
    // dijawab. Dipakai untuk menghitung koin sebagian.
    benar: 0,
    jawab: 0
  };

  var runSeq = 0;

  /* --------------------------------------------------------------- visuals */
  function setImage(img, src) {
    var dicoba = 0;
    var alternatif = function (s) {
      if (/\.webp$/i.test(s)) return s.replace(/\.webp$/i, '.png');
      if (/\.png$/i.test(s)) return s.replace(/\.png$/i, '.webp');
      return null;
    };
    img.style.visibility = 'visible';
    img.onerror = function () {
      // Versi rilis menyimpan gambar sebagai .webp, sedangkan berkas sumber
      // masih .png (dan sebaliknya), jadi kedua ejaan dicoba bergantian.
      var lain = dicoba < 1 ? alternatif(src) : null;
      if (lain) {
        dicoba++;
        img.src = lain;
      } else {
        img.style.visibility = 'hidden';
      }
    };
    img.src = src;
  }

  function impact(text, kind) {
    impactEl.className = 'gd-impact' + (kind ? ' gd-impact-' + kind : '');
    impactEl.textContent = text;
    void impactEl.offsetWidth;
    impactEl.classList.add('gd-impact-on');
    window.setTimeout(function () {
      impactEl.classList.remove('gd-impact-on');
    }, 950);
  }

  function flash(color) {
    flashEl.className = 'gd-flash' + (color === 'red' ? ' gd-flash-red' : color === 'blue' ? ' gd-flash-blue' : '');
    void flashEl.offsetWidth;
    flashEl.classList.add('gd-flash-on');
    window.setTimeout(function () {
      flashEl.classList.remove('gd-flash-on');
    }, 300);
  }

  function shake() {
    stage.classList.remove('gd-shake');
    void stage.offsetWidth;
    stage.classList.add('gd-shake');
    window.setTimeout(function () {
      stage.classList.remove('gd-shake');
    }, 420);
  }

  function react(kind) {
    opponentImg.classList.remove('gd-react-happy', 'gd-react-angry');
    if (kind) {
      void opponentImg.offsetWidth;
      opponentImg.classList.add(kind === 'happy' ? 'gd-react-happy' : 'gd-react-angry');
    }
  }

  function setMeter(meter, fill, num, value) {
    var v = clamp(value, 0, 100);
    fill.style.width = v + '%';
    num.textContent = String(Math.round(v));
    if (meter) meter.classList.toggle('gd-danger', v < 25);
  }

  function updateMetersInstant() {
    setMeter(trustMeter, trustFill, trustNum, S.trust);
    setMeter(careMeter, careFill, careNum, S.care);
    updatePips();
  }

  function animateMeters(fromTrust, fromCare) {
    var token = ++S.meterAnim;
    var start = performance.now();
    var toTrust = S.trust;
    var toCare = S.care;
    var duration = 560;

    function step(now) {
      if (token !== S.meterAnim) return;
      var p = clamp((now - start) / duration, 0, 1);
      var e = 1 - Math.pow(1 - p, 3);
      setMeter(trustMeter, trustFill, trustNum, fromTrust + (toTrust - fromTrust) * e);
      setMeter(careMeter, careFill, careNum, fromCare + (toCare - fromCare) * e);
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  function updatePips() {
    for (var i = 0; i < pipEls.length; i++) {
      pipEls[i].classList.toggle('gd-pip-on', i < S.patience);
    }
    pressureBox.classList.toggle('gd-danger', S.patience <= 2);
  }

  function spawnDelta(kind, value) {
    if (!value) return;
    var meter = kind === 'trust' ? trustMeter : careMeter;
    var fr = frame.getBoundingClientRect();
    var mr = meter.getBoundingClientRect();
    var d = document.createElement('div');
    d.className = 'gd-delta ' + (value > 0 ? (kind === 'trust' ? 'gd-delta-trust' : 'gd-delta-care') : 'gd-delta-bad');
    var label = kind === 'trust' ? 'PERCAYA' : 'PEDULI';
    d.textContent = (value > 0 ? '+' : '') + value + ' ' + label;
    d.style.left = (mr.left - fr.left + mr.width * 0.5) + 'px';
    d.style.top = (mr.top - fr.top + mr.height * 0.75) + 'px';
    deltaLayer.appendChild(d);
    window.setTimeout(function () {
      if (d.parentNode) d.parentNode.removeChild(d);
    }, 1250);
  }

  function showArgument(text) {
    argumentStrip.textContent = '';
    var b = document.createElement('b');
    b.textContent = 'ARGUMEN';
    argumentStrip.appendChild(b);
    argumentStrip.appendChild(document.createTextNode(text));
  }

  function hideArgument() {
    argumentStrip.classList.remove('gd-show');
  }

  function showVeil(title, sub) {
    veilTitle.textContent = title;
    veilSub.textContent = sub;
    veilEl.classList.add('gd-show');
  }

  function clearVeil() {
    veilEl.classList.remove('gd-show');
  }

  /* ------------------------------------------------------------------ text */
  function speakerLabel(who) {
    if (who === 'gala') return 'KEVIN';
    if (who === 'narrator') return 'NARASI';
    return S.data ? String(S.data.name).toUpperCase() : 'LAWAN';
  }

  function waitAdvance(run) {
    return new Promise(function (resolve) {
      if (run !== runSeq) {
        resolve();
        return;
      }
      S.advanceResolve = function () {
        S.advanceResolve = null;
        resolve();
      };
    });
  }

  function advance() {
    if (!S.active || S.closing) return;
    // Layar hasil ("SEPAKAT!" / "BELUM TEMBUS") punya tombol sendiri. Tanpa
    // cabang ini, `advance()` berhenti di fase 'result' dan pemain (atau
    // pengujian) tidak bisa melanjutkan tanpa mengklik tombol.
    if (S.phase === 'result') {
      if (resultBtn && typeof S.resultAction === 'function') resultBtn.click();
      return;
    }
    if (S.phase === 'say' && S.typing) {
      if (S.finishTyping) S.finishTyping();
      return;
    }
    if (S.advanceResolve) S.advanceResolve();
  }

  function typeText(text) {
    return new Promise(function (resolve) {
      var full = String(text || '');
      var i = 0;
      var done = false;
      var timer = 0;
      dialogueEl.textContent = '';
      dialogueEl.classList.add('gd-typing');

      function finish() {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        S.typing = false;
        dialogueEl.textContent = full;
        dialogueEl.classList.remove('gd-typing');
        resolve();
      }

      S.typing = true;
      S.fullText = full;
      S.finishTyping = finish;

      function step() {
        if (done) return;
        if (i >= full.length) {
          finish();
          return;
        }
        i += 1;
        dialogueEl.textContent = full.slice(0, i);
        if (i % 3 === 0) sfx('tick');
        timer = window.setTimeout(step, 14);
      }
      step();
    });
  }

  async function say(text, who, run) {
    if (run !== runSeq) return;
    S.phase = 'say';
    speakerEl.textContent = speakerLabel(who);
    speakerEl.setAttribute('data-who', who === 'gala' ? 'gala' : 'opponent');
    promptEl.classList.remove('gd-show');
    await typeText(text);
    S.finishTyping = null;
    if (run !== runSeq) return;
    promptEl.classList.add('gd-show');
    await waitAdvance(run);
    promptEl.classList.remove('gd-show');
  }

  async function sayLines(lines, fallbackWho, run) {
    var list = Array.isArray(lines) ? lines : [];
    for (var i = 0; i < list.length; i++) {
      if (run !== runSeq) return;
      var entry = list[i];
      var text = typeof entry === 'string' ? entry : entry && entry.text;
      var who = entry && typeof entry === 'object' && entry.who ? entry.who : fallbackWho;
      if (!text) continue;
      await say(text, who, run);
    }
  }

  /* --------------------------------------------------------------- choices */
  function pressAction() {
    if (!S.active || S.phase !== 'choices' || S.pressUsed) return;
    var round = S.currentRound;
    if (!round || !round.press) return;
    S.pressUsed = true;
    pressBtn.disabled = true;
    hintEl.textContent = '';
    var b = document.createElement('b');
    b.textContent = 'TEKAN: ';
    hintEl.appendChild(b);
    hintEl.appendChild(document.createTextNode((round.press.text || '') + ' ' + (round.press.hint || '')));
    hintEl.classList.add('gd-show');
    sfx('press');
    react('angry');
    window.setTimeout(function () {
      react(null);
    }, 500);
  }

  function choose(choice, button) {
    if (!S.active || S.phase !== 'choices') return;
    S.phase = 'picking';
    for (var i = 0; i < S.choiceButtons.length; i++) {
      S.choiceButtons[i].disabled = true;
      if (S.choiceButtons[i] !== button) S.choiceButtons[i].classList.add('gd-dim');
    }
    if (button) button.classList.add('gd-picked');
    sfx('select');
    window.setTimeout(function () {
      choicesEl.classList.remove('gd-show');
      hideArgument();
      dialogueWrap.classList.remove('gd-hidden');
      S.phase = 'reply';
      var resolve = S.choiceResolve;
      S.choiceResolve = null;
      if (resolve) resolve(choice);
    }, 260);
  }

  function showChoices(round, run) {
    S.phase = 'choices';
    S.currentRound = round;
    S.pressUsed = false;
    S.pressUsed = false;
    pressBtn.disabled = false;
    pressBtn.textContent = 'TEKAN';
    hintEl.textContent = '';
    hintEl.classList.remove('gd-show');
    choiceList.textContent = '';
    S.choiceButtons = [];

    dialogueWrap.classList.add('gd-hidden');
    choicesEl.classList.add('gd-show');
    choicesTitle.textContent = 'ARGUMEN ' + (S.round + 1) + ' / ' + S.data.rounds.length + ' — PILIH JAWABAN';

    var lastStatement = '';
    if (Array.isArray(round.statement) && round.statement.length) {
      lastStatement = round.statement[round.statement.length - 1];
    }
    showArgument(' ' + lastStatement);
    argumentStrip.classList.add('gd-show');

    var options = shuffle(Array.isArray(round.choices) ? round.choices : []);
    options.forEach(function (choice, index) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'gd-choice';
      button.dataset.quality = choice.quality || 'okay';

      var num = document.createElement('span');
      num.className = 'gd-choice-num';
      num.textContent = String(index + 1);

      var label = document.createElement('span');
      label.className = 'gd-choice-text';
      label.textContent = choice.text || '';

      button.appendChild(num);
      button.appendChild(label);
      button.addEventListener('click', function (e) {
        e.stopPropagation();
        choose(choice, button);
      });
      choiceList.appendChild(button);
      S.choiceButtons.push(button);
    });

    window.setTimeout(function () {
      if (S.phase === 'choices' && S.choiceButtons.length) {
        try {
          S.choiceButtons[0].focus({ preventScroll: true });
        } catch (e) {
          /* noop */
        }
      }
    }, 60);

    return new Promise(function (resolve) {
      if (run !== runSeq) {
        resolve(null);
        return;
      }
      S.choiceResolve = resolve;
    });
  }

  /* ---------------------------------------------------------------- result */
  function resetBattleStats() {
    S.trust = START_TRUST;
    S.care = START_CARE;
    S.patience = START_PATIENCE;
    S.round = 0;
    S.pressUsed = false;
    S.currentRound = null;
    S.benar = 0;
    S.jawab = 0;
    S.meterAnim++;
    updateMetersInstant();
    hideArgument();
  }

  /* ------------------------------------------------------------ koin kota */
  // Koin hanya didapat dengan memenangkan debat cerita. Debat "Simulasi"
  // (LATIHAN DEBAT dari HUD kota) bisa diulang tanpa batas, jadi sengaja tidak
  // memberi koin supaya tidak bisa dipakai menambang koin. Penyimpanan dan
  // pembelanjaan koin ada di modul Papan Kota (menu/kota-papan.js).
  // "Warga" = debat warga pemberi quest (menu/debat-warga.js). Debat ini juga
  // debat cerita yang sesungguhnya, jadi tetap memberi koin.
  var TIPE_BERI_KOIN = { Real: true, Warga: true };

  function tambahKoin(jumlah) {
    var papan = window.__galagakPapan;
    if (!papan || !papan.tambahKoin) return 0;
    var n = Math.round(Number(jumlah));
    if (!isFinite(n) || n <= 0) return 0;
    try {
      var hasil = papan.tambahKoin(n);
      return hasil && hasil.tambah ? hasil.tambah : 0;
    } catch (e) {
      return 0;
    }
  }

  function koinPenuh() {
    var penuh = 20;
    try {
      var papan = window.__galagakPapan;
      if (papan && papan.koinMenang) penuh = papan.koinMenang();
    } catch (e) {}
    return penuh;
  }

  function hadiahKoin() {
    var tipe = S.meta && S.meta.tipe ? S.meta.tipe : 'Simulasi';
    if (!TIPE_BERI_KOIN[tipe]) return 0;
    return tambahKoin(koinPenuh());
  }

  // Debat warga memberi koin sesuai jumlah jawaban tepat, baik menang maupun
  // kalah. Contoh: 1 dari 2 jawaban tepat = separuh koin.
  function hadiahKoinWarga() {
    var total = Math.max(1, S.jawab);
    return tambahKoin(Math.round(koinPenuh() * S.benar / total));
  }

  function skorTeks() {
    return S.benar + '/' + Math.max(1, S.jawab) + ' jawaban tepat';
  }

  // Keterangan kenapa debat belum tembus. Hanya ditambahkan kalau meter sudah
  // lewat target tetapi jawaban tepatnya kurang, supaya pemain tahu apa yang
  // harus diperbaiki di percobaan berikutnya.
  function catatanTepat() {
    var butuh = minimalTepat(jumlahRonde());
    if (S.benar >= butuh) return '';
    return ' Butuh minimal ' + butuh + ' jawaban tepat dari ' + jumlahRonde() +
      ' argumen, dan meter kepercayaan serta kepedulian harus lewat target.';
  }

  function showResult(kind, run) {
    if (run !== runSeq) return;
    S.phase = 'result';
    resultEl.classList.toggle('gd-fail', kind === 'fail');
    resultEl.classList.toggle('gd-win', kind === 'win');
    resultEl.classList.add('gd-show');

    var tipe = S.meta && S.meta.tipe ? S.meta.tipe : 'Simulasi';

    if (kind === 'win') {
      impact('TERBANTAHKAN!', '');
      flash('white');
      sfx('win');
      resultKicker.textContent = 'KONFRONTASI BERHASIL';
      resultTitle.textContent = 'SEPAKAT!';
      var koin = tipe === 'Warga' ? hadiahKoinWarga() : hadiahKoin();
      var tambahan = koin > 0 ? ' +' + koin + ' koin untuk membangun kota.' : '';
      if (tipe === 'Warga') {
        resultText.textContent = S.data.name + ' mulai percaya dan peduli pada sampah di sekitarnya. Skor ' +
          skorTeks() + '.' + tambahan;
      } else {
        resultText.textContent = S.data.name + ' bukan cuma mendengar. Ia mulai percaya, dan mulai peduli pada sampah di sekitarnya.' +
          tambahan;
      }
      // Setelah menang pemain tidak diajak ke cutscene/ganti hari lagi, jadi
      // label tombolnya "LANJUT BERJALAN" — sama dengan teks tirai penutup.
      resultBtn.textContent = 'LANJUT BERJALAN';
      S.resultAction = function () {
        finishSuccess(run);
      };
    } else if (tipe === 'Warga') {
      // Debat warga tidak punya "COBA LAGI": warga yang gagal tidak bisa
      // diajak bicara lagi. Koinnya tetap dihitung dari jawaban yang tepat.
      impact('BELUM TEMBUS', 'bad');
      flash('red');
      sfx('fail');
      resultKicker.textContent = 'KONFRONTASI GAGAL';
      resultTitle.textContent = 'BELUM TEMBUS';
      var koinGagal = hadiahKoinWarga();
      resultText.textContent = (S.data.fail || 'Dengar dulu, lalu tawarkan langkah kecil yang nyata.') +
        ' Skor ' + skorTeks() + '.' + catatanTepat() +
        (koinGagal > 0 ? ' +' + koinGagal + ' koin dari jawaban yang tepat.' : ' Tidak ada koin.');
      resultBtn.textContent = 'LANJUT BERJALAN';
      S.resultAction = function () {
        finishFail(run);
      };
    } else {
      impact('BELUM TEMBUS', 'bad');
      flash('red');
      sfx('fail');
      resultKicker.textContent = 'KONFRONTASI GAGAL';
      resultTitle.textContent = 'BELUM TEMBUS';
      resultText.textContent = (S.data.fail || 'Dengar dulu, lalu tawarkan langkah kecil yang nyata. Jangan menyalahkan lawan.') +
        catatanTepat();
      resultBtn.textContent = 'COBA LAGI';
      S.resultAction = function () {
        retryDebate();
      };
    }

    rsTrust.textContent = String(Math.round(S.trust));
    rsCare.textContent = String(Math.round(S.care));
    rsTarget.textContent = String(S.threshold);

    window.setTimeout(function () {
      if (S.phase === 'result') {
        try {
          resultBtn.focus({ preventScroll: true });
        } catch (e) {
          /* noop */
        }
      }
    }, 80);
  }

  function retryDebate() {
    if (S.phase !== 'result') return;
    S.phase = 'retry';
    resultEl.classList.remove('gd-show');
    resetBattleStats();
    runDebate();
  }

  // Ringkasan hasil debat untuk pencatat quest. Dipakai Ending hari 3 untuk
  // menghitung berapa banyak argumen yang benar-benar dijawab tepat.
  function statistikDebat() {
    return {
      benar: S.benar,
      jawab: S.jawab,
      ronde: jumlahRonde(),
      skor: skorTeks()
    };
  }

  // Debat warga yang gagal: tidak ada "COBA LAGI". Overlay ditutup, pemain
  // kembali berjalan, dan warga itu tidak bisa diajak bicara lagi.
  function finishFail(run) {
    if (S.phase !== 'result' || run !== runSeq || S.closing) return;
    S.phase = 'closing';
    S.closing = true;
    resultEl.classList.remove('gd-show');
    showVeil('BELUM SEPAKAT', 'LANJUT BERJALAN');

    var onFail = S.onFail;
    var stat = statistikDebat();
    catatHasilDebatLaporan('fail', stat);
    S.onFail = null;
    if (onFail) {
      try {
        onFail(S.data, S.meta, stat);
      } catch (e) {
        console.warn('[GalagakDebate] Callback onFail gagal:', e);
      }
    }

    window.setTimeout(function () {
      try {
        game.pause(false);
      } catch (e) {
        /* noop */
      }
      releaseGameInput();
    }, 620);

    window.setTimeout(function () {
      hideOverlay();
    }, 1320);

    try {
      S.advanceResolve = null;
      S.choiceResolve = null;
    } catch (e) {
      /* noop */
    }
  }

  /* ------------------------------------------------------------- game flow */

  // Jenis debat untuk backend laporan: warga (quest), simulasi (latihan),
  // atau real (lawan cerita).
  function jenisDebatLaporan() {
    var tipe = S.meta ? S.meta.tipe : '';
    if (tipe === 'Warga') return 'warga';
    if (tipe === 'Simulasi') return 'simulasi';
    return 'real';
  }

  function idLawanLaporan() {
    if (S.npcId) return S.npcId;
    var nama = S.data && S.data.name ? String(S.data.name) : 'lawan';
    var slug = nama.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    if (!slug) slug = 'lawan';
    if (S.meta && S.meta.babak) slug += '-' + S.meta.babak;
    return slug;
  }

  function hariLaporan(api) {
    try {
      if (api && typeof api.hariSekarang === 'function') {
        var h = api.hariSekarang();
        if (h >= 1 && h <= 3) return h;
      }
    } catch (e) { /* noop */ }
    return 1;
  }

  // Catat argumen yang dipilih ke backend laporan dampak. Tidak memblokir
  // jalannya debat: kegagalan jaringan hanya menjadi console.warn.
  function catatKeputusanLaporan(choice) {
    try {
      var api = window.__jejakApi;
      if (!api || typeof api.catatKeputusan !== 'function') return;
      if (!S.data || !choice) return;
      var kind = jenisDebatLaporan();
      var hari = hariLaporan(api);
      var ronde = S.round + 1;
      var npcId = idLawanLaporan();
      var data = {
        npcId: npcId,
        npcName: S.data.name || 'Warga',
        gameDay: hari,
        kind: kind,
        roundNumber: ronde,
        argumentText: choice.text || '',
        quality: choice.quality || 'okay',
        trustDelta: Number(choice.trust) || 0,
        careDelta: Number(choice.care) || 0
      };
      // Debat warga hanya sekali per warga/hari; eventId tetap membuat
      // kiriman ulang (retry) idempoten.
      if (kind === 'warga') data.eventId = 'dec-' + npcId + '-d' + hari + '-r' + ronde;
      api.catatKeputusan(data);
    } catch (e) {
      console.warn('[GalagakDebate] Gagal mencatat keputusan ke server:', e);
    }
  }

  function catatHasilDebatLaporan(hasil, stat) {
    try {
      var api = window.__jejakApi;
      if (!api || typeof api.catatDebat !== 'function') return;
      if (!S.data) return;
      var kind = jenisDebatLaporan();
      var hari = hariLaporan(api);
      var npcId = idLawanLaporan();
      var data = {
        npcId: npcId,
        npcName: S.data.name || 'Warga',
        gameDay: hari,
        kind: kind,
        result: hasil === 'win' ? 'win' : 'fail',
        correctAnswers: Number(stat && stat.benar) || 0,
        totalAnswers: Number(stat && stat.jawab) || 0,
        rounds: Number(stat && stat.ronde) || 0
      };
      if (kind === 'warga') data.eventId = 'deb-' + npcId + '-d' + hari;
      api.catatDebat(data);
    } catch (e) {
      console.warn('[GalagakDebate] Gagal mencatat hasil debat ke server:', e);
    }
  }

  function applyChoice(choice) {
    var oldTrust = S.trust;
    var oldCare = S.care;
    var dTrust = Number(choice.trust) || 0;
    var dCare = Number(choice.care) || 0;

    // Skor debat warga: satu poin untuk tiap jawaban tepat ("strong").
    S.jawab++;
    if (choice.quality === 'strong') S.benar++;

    S.trust = clamp(S.trust + dTrust, 0, 100);
    S.care = clamp(S.care + dCare, 0, 100);

    var patienceDelta = choice.quality === 'strong' ? 1 : choice.quality === 'okay' ? -1 : -2;
    S.patience = clamp(S.patience + patienceDelta, 0, START_PATIENCE);

    animateMeters(oldTrust, oldCare);
    updatePips();
    spawnDelta('trust', dTrust);
    spawnDelta('care', dCare);

    catatKeputusanLaporan(choice);

    if (choice.quality === 'strong') {
      sfx('strong');
      flash('white');
      impact('TEPAT!', 'soft');
      react('happy');
    } else if (choice.quality === 'okay') {
      sfx('okay');
      impact('CUKUP', 'soft');
      react(null);
    } else {
      sfx('weak');
      flash('red');
      impact('DITOLAK!', 'bad');
      react('angry');
      shake();
    }
  }

  async function runDebate() {
    var run = ++runSeq;
    S.phase = 'opening';
    clearVeil();

    await sayLines(S.data.opening || [], 'opponent', run);
    if (run !== runSeq) return;

    var rounds = Array.isArray(S.data.rounds) ? S.data.rounds : [];
    for (var i = 0; i < rounds.length; i++) {
      if (run !== runSeq) return;
      S.round = i;
      S.phase = 'statement';
      var round = rounds[i];

      await sayLines(round.statement || [], 'opponent', run);
      if (run !== runSeq) return;

      var choice = await showChoices(round, run);
      if (run !== runSeq || !choice) return;

      applyChoice(choice);
      await sayLines(choice.reply || [], 'gala', run);
      await sayLines(choice.reaction || [], 'opponent', run);
      if (run !== runSeq) return;

      if (S.trust <= 0 || S.patience <= 0 || S.care <= 0) {
        showResult('fail', run);
        return;
      }
      window.clearTimeout(S.typeTimer);
      await new Promise(function (resolve) {
        window.setTimeout(resolve, 260);
      });
      if (run !== runSeq) return;
    }

    // Menang butuh tiga hal: meter kepercayaan dan kepedulian mencapai target,
    // dan cukup banyak argumen yang dijawab dengan tepat.
    if (S.trust >= S.threshold && S.care >= S.threshold &&
      S.benar >= minimalTepat(rounds.length)) {
      S.phase = 'win';
      await sayLines(S.data.win || [], 'opponent', run);
      if (run !== runSeq) return;
      showResult('win', run);
    } else {
      showResult('fail', run);
    }
  }

  /* --------------------------------------------------- original progression */
  function requestOriginalScene(name) {
    try {
      var stack = game.getSceneStack();
      if (!stack) return false;
      // Jangan pakai replaceScene di sini: requestChange di-set saat game
      // dipause, lalu di-reset oleh renderAndStep pada frame berikutnya.
      // SceneStack.replace langsung memuat scene baru tanpa lewat event frame.
      stack.replace({ sceneName: name, clear: true });
      return true;
    } catch (e) {
      console.warn('[GalagakDebate] Gagal pindah scene:', name, e);
      return false;
    }
  }

  function applySuccessProgress() {
    var meta = S.meta;
    if (!meta) return;
    var gv = game.getVariables();
    var tipe = meta.tipe;

    // Debat warga (tipe "Warga") bukan bagian dari 13 babak cerita, jadi ia
    // tidak boleh menambah penghitung tipe lawan maupun bendera Saiyo.
    var counter = tipe === 'Warga' ? undefined : TYPE_COUNTER[S.data.type];
    if (counter !== undefined) {
      try {
        gv.getFromIndex(counter).add(1);
      } catch (e) {
        /* noop */
      }
    }

    if (tipe === 'Real') {
      try {
        gv.getFromIndex(16).getChild(String(meta.babak - 1)).setBoolean(true);
      } catch (e) {
        console.warn('[GalagakDebate] Gagal menandai Saiyo:', e);
      }
      try {
        gv.getFromIndex(11).add(1);
      } catch (e) {
        /* noop */
      }
      // Dulu di sini alurnya diteruskan ke Cutscene_Sukses, yang lalu memanggil
      // Phase dan Ganti Hari: hari berganti jadi siang/malam dan pemain
      // dilempar kembali ke kamarnya. Atas permintaan, itu dihapus — setelah
      // debat selesai pemain tetap berdiri di tempat ia berdebat, di kota yang
      // sama, dengan hari yang sama.
      //
      // Catatan: scene debat memang tidak pernah dimuat (panggilan replaceScene
      // ke scene tarung dicegat di bawah), jadi Ingame Eksplor masih berjalan
      // dalam keadaan dijeda. Cukup lanjutkan, dan Kevin ada persis di posisi
      // terakhirnya.
    } else if (tipe === 'Simulasi') {
      // LATIHAN DEBAT: dulu Phase/Ganti Hari, sehingga hari ikut berganti dan
      // pemain terlempar ke kamar setiap kali selesai latihan. Sekarang cukup
      // kembali berjalan di tempat.
    } else if (tipe === 'Warga') {
      // Debat warga pemberi quest: sama seperti Real, pemain tetap berdiri di
      // tempat ia berdebat. Kemajuan quest diurus menu/npc-quest.js lewat
      // callback onWin.
    } else {
      requestOriginalScene('Phase');
    }
  }

  function finishSuccess(run) {
    if (S.phase !== 'result' || run !== runSeq || S.closing) return;
    S.phase = 'closing';
    S.closing = true;
    resultEl.classList.remove('gd-show');

    var tipe = S.meta ? S.meta.tipe : 'Simulasi';
    var veilTitleText = 'KONFRONTASI SELESAI';
    var veilSubText = 'MELANJUTKAN CERITA';
    if (tipe === 'Real') {
      veilTitleText = 'SEPAKAT';
      veilSubText = 'LANJUT BERJALAN';
    } else if (tipe === 'Simulasi') {
      veilTitleText = 'KONFRONTASI SELESAI';
      veilSubText = 'LANJUT BERJALAN';
    } else if (tipe === 'Warga') {
      veilTitleText = 'SEPAKAT';
      veilSubText = 'LANJUT BERJALAN';
    }
    showVeil(veilTitleText, veilSubText);

    try {
      applySuccessProgress();
    } catch (e) {
      console.warn('[GalagakDebate] Gagal menerapkan hasil debat:', e);
    }

    // Callback pemanggil (dipakai debat warga untuk menandai quest). Disimpan
    // dulu lalu dikosongkan supaya tidak terpanggil dua kali.
    var onWin = S.onWin;
    var stat = statistikDebat();
    catatHasilDebatLaporan('win', stat);
    S.onWin = null;
    if (onWin) {
      try {
        onWin(S.data, S.meta, stat);
      } catch (e) {
        console.warn('[GalagakDebate] Callback onWin gagal:', e);
      }
    }

    window.setTimeout(function () {
      try {
        game.pause(false);
      } catch (e) {
        /* noop */
      }
      releaseGameInput();
    }, 620);

    window.setTimeout(function () {
      hideOverlay();
    }, 1320);

    try {
      S.advanceResolve = null;
      S.choiceResolve = null;
    } catch (e) {
      /* noop */
    }
  }

  /* ------------------------------------------------------------ open/close */
  function readBattleMeta(sceneName, overrides) {
    var gv = game.getVariables();
    var tipe = overrides && overrides.tipe;
    if (!tipe) {
      tipe = safeString(gv.getFromIndex(15), '');
      if (!tipe) tipe = 'Simulasi';
    }
    var babak = overrides && overrides.babak;
    if (babak === undefined || babak === null) {
      babak = safeNumber(gv.getFromIndex(14), 1);
    }
    babak = Math.round(Number(babak) || 0);
    if (babak < 1 || babak > 13) babak = 1;

    var location = overrides && overrides.location;
    if (!location) location = safeString(gv.getFromIndex(9), 'Siteba');

    var sourceScene = getCurrentScene();
    return {
      scene: sceneName,
      tipe: tipe,
      babak: babak,
      location: location || 'Siteba',
      sourceScene: sourceScene
    };
  }

  function openDebate(sceneName, overrides) {
    if (S.active || S.opening) return false;
    S.opening = true;
    S.active = true;
    runSeq++;
    S.advanceResolve = null;
    S.choiceResolve = null;

    var meta;
    try {
      meta = readBattleMeta(sceneName, overrides);
    } catch (e) {
      S.opening = false;
      S.active = false;
      console.warn('[GalagakDebate] Gagal membaca data battle:', e);
      return false;
    }

    var data = (overrides && overrides.data) || opponentDataFor(meta.tipe, meta.babak);
    if (!(overrides && overrides.data)) data = lengkapiRonde(data, meta);
    if (!data || !Array.isArray(data.rounds) || !data.rounds.length) {
      S.opening = false;
      S.active = false;
      console.warn('[GalagakDebate] Data lawan tidak ditemukan:', meta);
      return false;
    }

    S.meta = meta;
    S.data = data;
    S.npcId = (overrides && overrides.npcId) || (data && data.id) || '';
    S.onWin = (overrides && overrides.onWin) || null;
    S.onFail = (overrides && overrides.onFail) || null;
    S.threshold = effectiveThreshold(data);
    S.trust = START_TRUST;
    S.care = START_CARE;
    S.patience = START_PATIENCE;
    S.round = 0;
    S.currentRound = null;
    S.closing = false;
    S.phase = 'intro';
    S.pressUsed = false;
    S.choiceButtons = [];

    try {
      game.pause(true);
    } catch (e) {
      /* noop */
    }
    releaseGameInput();

    setImage(bgImg, pickBackground(meta.location));
    setImage(galaImg, 'assets/images/Gala0.webp');
    setImage(opponentImg, data.portrait || 'assets/images/Jeffri Nirdaya2.webp');
    setImage(introPortrait, data.portrait || 'assets/images/Jeffri Nirdaya2.webp');

    locationChip.textContent = String(meta.location || 'PADANG').toUpperCase();
    var modeLabel = meta.tipe === 'Warga' ? 'WARGA · ' + String(meta.location || 'BAZAR').toUpperCase() :
      meta.tipe.toUpperCase() + ' · BABAK ' + meta.babak;
    babakChip.textContent = modeLabel;

    introName.textContent = data.name;
    introJob.textContent = data.job || '';
    introType.textContent = (data.type || 'WARGA').toUpperCase() +
      ' · TARGET ' + S.threshold +
      ' · MIN ' + minimalTepat(data.rounds.length) + '/' + data.rounds.length + ' TEPAT';
    introQuote.textContent = data.quote || '';

    trustTarget.style.left = S.threshold + '%';
    careTarget.style.left = S.threshold + '%';
    trustTarget.title = 'Target ' + S.threshold;
    careTarget.title = 'Target ' + S.threshold;

    resetBattleStats();
    hideArgument();
    choicesEl.classList.remove('gd-show');
    resultEl.classList.remove('gd-show');
    clearVeil();
    dialogueWrap.classList.add('gd-hidden');
    promptEl.classList.remove('gd-show');
    speakerEl.textContent = '';
    dialogueEl.textContent = '';
    introEl.classList.add('gd-show');
    root.classList.add('gd-on');
    root.setAttribute('aria-hidden', 'false');
    muteBtn.textContent = muted ? 'OFF' : 'SFX';

    window.setTimeout(function () {
      if (S.phase === 'intro') {
        try {
          startBtn.focus({ preventScroll: true });
        } catch (e) {
          /* noop */
        }
      }
    }, 80);

    S.opening = false;
    return true;
  }

  function hideOverlay() {
    root.classList.remove('gd-on');
    root.setAttribute('aria-hidden', 'true');
    introEl.classList.remove('gd-show');
    resultEl.classList.remove('gd-show');
    choicesEl.classList.remove('gd-show');
    dialogueWrap.classList.remove('gd-hidden');
    clearVeil();
    S.active = false;
    S.opening = false;
    S.closing = false;
    S.phase = 'idle';
    S.data = null;
    S.meta = null;
    S.npcId = '';
    S.advanceResolve = null;
    S.choiceResolve = null;
    S.choiceButtons = [];
    S.finishTyping = null;
    S.typing = false;
    S.onWin = null;
    S.onFail = null;
    window.clearTimeout(S.typeTimer);
    releaseGameInput();
  }

  /* --------------------------------------------------------------- actions */
  function startDebate() {
    if (!S.active || S.phase !== 'intro') return;
    ensureAudio();
    sfx('select');
    introEl.classList.remove('gd-show');
    dialogueWrap.classList.remove('gd-hidden');
    speakerEl.textContent = '';
    dialogueEl.textContent = '';
    promptEl.classList.remove('gd-show');
    runDebate();
  }

  function primaryAction() {
    if (!S.active || S.closing) return;
    if (S.phase === 'intro') {
      if (startBtn && !startBtn.disabled) startBtn.click();
      return;
    }
    if (S.phase === 'say') {
      advance();
      return;
    }
    if (S.phase === 'choices') {
      var active = document.activeElement;
      if (active && active.classList && active.classList.contains('gd-choice')) {
        active.click();
        return;
      }
      if (active === pressBtn) {
        pressBtn.click();
        return;
      }
      if (S.choiceButtons.length) {
        S.choiceButtons[0].focus();
        S.choiceButtons[0].click();
      }
      return;
    }
    if (S.phase === 'result') {
      resultBtn.click();
    }
  }

  function moveChoiceFocus(dir) {
    if (S.phase !== 'choices' || !S.choiceButtons.length) return;
    var enabled = S.choiceButtons.filter(function (b) {
      return !b.disabled;
    });
    if (!enabled.length) return;
    var index = enabled.indexOf(document.activeElement);
    index = (index + dir + enabled.length) % enabled.length;
    try {
      enabled[index].focus({ preventScroll: true });
    } catch (e) {
      /* noop */
    }
  }

  /* ---------------------------------------------------------------- events */
  function onKeyDown(e) {
    if (!S.active) return;
    var key = e.key;
    if (key === 'F5' || key === 'F12' || (e.ctrlKey && /^(r|R|w|W)$/.test(key))) return;
    if (key === 'Tab') {
      e.stopPropagation();
      return;
    }

    e.stopPropagation();
    if (e.repeat) {
      if (key === ' ' || key === 'Enter') e.preventDefault();
      return;
    }

    if (key === ' ' || key === 'Enter') {
      e.preventDefault();
      primaryAction();
    } else if (/^[1-3]$/.test(key)) {
      e.preventDefault();
      if (S.phase === 'choices') {
        var btn = S.choiceButtons[Number(key) - 1];
        if (btn) btn.click();
      }
    } else if (key === 'p' || key === 'P') {
      e.preventDefault();
      pressAction();
    } else if (key === 'ArrowDown' || key === 'ArrowRight') {
      if (S.phase === 'choices') {
        e.preventDefault();
        moveChoiceFocus(1);
      }
    } else if (key === 'ArrowUp' || key === 'ArrowLeft') {
      if (S.phase === 'choices') {
        e.preventDefault();
        moveChoiceFocus(-1);
      }
    } else if (key === 'Escape') {
      e.preventDefault();
    }
  }

  function onKeyUp(e) {
    if (!S.active) return;
    if (e.key === 'F5' || e.key === 'F12' || e.key === 'Tab') return;
    e.stopPropagation();
  }

  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, true);

  var stopEvents = ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'click', 'dblclick', 'wheel', 'touchstart', 'touchend', 'contextmenu'];
  stopEvents.forEach(function (name) {
    root.addEventListener(name, function (e) {
      e.stopPropagation();
    }, false);
  });

  root.addEventListener('click', function (e) {
    if (!S.active || S.closing) return;
    if (e.target.closest && e.target.closest('button')) return;
    if (S.phase === 'say') advance();
  }, false);

  startBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    startDebate();
  });

  pressBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    pressAction();
  });

  resultBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (S.phase === 'result' && typeof S.resultAction === 'function') {
      var action = S.resultAction;
      S.resultAction = null;
      action();
    }
  });

  muteBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    muted = !muted;
    muteBtn.textContent = muted ? 'OFF' : 'SFX';
    muteBtn.setAttribute('aria-label', muted ? 'Nyalakan efek suara' : 'Matikan efek suara');
    try {
      window.localStorage.setItem('galagak-debate-muted', muted ? '1' : '0');
    } catch (err) {
      /* noop */
    }
    if (!muted) {
      ensureAudio();
      sfx('select');
    }
  });

  /* -------------------------------------------- intercept original scenes */
  var runtimeSceneTools = gdjs.evtTools.runtimeScene;
  var origReplaceScene = runtimeSceneTools.replaceScene;
  var origPushScene = runtimeSceneTools.pushScene;

  runtimeSceneTools.replaceScene = function (runtimeScene, sceneName, clear) {
    if (sceneName && BATTLE_SCENES[sceneName]) {
      try {
        if (openDebate(sceneName)) return;
      } catch (e) {
        console.error('[GalagakDebate] Gagal membuka debat:', e);
        try {
          game.pause(false);
        } catch (err) {
          /* noop */
        }
        S.active = false;
        S.opening = false;
      }
    }
    return origReplaceScene.apply(runtimeSceneTools, arguments);
  };

  runtimeSceneTools.pushScene = function (runtimeScene, sceneName) {
    if (sceneName && BATTLE_SCENES[sceneName]) {
      try {
        if (openDebate(sceneName)) return;
      } catch (e) {
        console.error('[GalagakDebate] Gagal membuka debat:', e);
        try {
          game.pause(false);
        } catch (err) {
          /* noop */
        }
        S.active = false;
        S.opening = false;
      }
    }
    return origPushScene.apply(runtimeSceneTools, arguments);
  };

  /* ------------------------------------------------------------- test hooks */
  window.__galagakDebate = {
    openForTest: function (opts) {
      opts = opts || {};
      return openDebate(opts.scene || 'confront scene', {
        tipe: opts.tipe,
        babak: opts.babak,
        location: opts.location,
        npcId: opts.npcId,
        data: opts.data,
        onWin: opts.onWin,
        onFail: opts.onFail
      });
    },
    // Debat warga pemberi quest (menu/debat-warga.js). Isi lawan diambil dari
    // id warga: agus, remi, rian (hari 1); tatang, mamak, ilham (hari 2).
    openWarga: function (id, opts) {
      var bank = window.GALAGAK_DEBAT_WARGA || {};
      var data = bank[id];
      if (!data) return false;
      opts = opts || {};
      return openDebate(opts.scene || 'confront scene', {
        tipe: 'Warga',
        babak: 1,
        location: opts.location || 'Bazar',
        npcId: id,
        data: data,
        onWin: opts.onWin,
        onFail: opts.onFail
      });
    },
    state: function () {
      return {
        active: S.active,
        phase: S.phase,
        trust: S.trust,
        care: S.care,
        patience: S.patience,
        threshold: S.threshold,
        round: S.round,
        // Jumlah argumen lawan ini (5 untuk semua lawan cerita dan warga).
        ronde: jumlahRonde(),
        benar: S.benar,
        jawab: S.jawab,
        skor: skorTeks(),
        tipe: S.meta ? S.meta.tipe : null,
        babak: S.meta ? S.meta.babak : null,
        opponent: S.data
          ? {
              name: S.data.name,
              type: S.data.type,
              job: S.data.job,
              portrait: S.data.portrait
            }
          : null
      };
    },
    start: function () {
      if (S.phase === 'intro') startBtn.click();
    },
    advance: advance,
    press: pressAction,
    chooseQuality: function (quality) {
      if (S.phase !== 'choices') return false;
      for (var i = 0; i < S.choiceButtons.length; i++) {
        if (S.choiceButtons[i].dataset.quality === quality) {
          S.choiceButtons[i].click();
          return true;
        }
      }
      return false;
    },
    close: hideOverlay
  };

  console.info('[GalagakDebate] Debat konfrontasi aktif. Scene tarung dialihkan ke overlay.');
})();
