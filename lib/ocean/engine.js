/* The ocean behind the portfolio: the canvases, the jellyfish simulation and its 3D rendering, the intro dive,
   the trail through the dive, ocean sound and the small page behaviours (reveals, the fanned deck, copy buttons).
   It drives the markup rendered by the React components, so the ids and class names there are its contract.
   three.js is loaded on demand; until it arrives, or where WebGL is unavailable, the jellyfish are drawn in 2D. */

let started = false;

/** Start everything once. React may mount the caller twice in development; the second call is ignored. */
export function startOcean() {
  if (started) return;
  started = true;
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const narrowMq = matchMedia("(max-width: 859px)");
  const root = document.documentElement;
  const hex2rgb = (h) => {
    h = (h || "#a9b6ff").trim().replace("#", "");
    if (h.length === 3) h = [...h].map((c) => c + c).join("");
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const rgba = (c, a) =>
    "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + Math.max(0, Math.min(1, a)).toFixed(3) + ")";
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  for (const w of $$(".name .w")) {
    const t = w.textContent;
    w.textContent = "";
    [...t].forEach((ch, i) => {
      const s = document.createElement("span");
      s.textContent = ch;
      s.setAttribute("aria-hidden", "true");
      s.style.setProperty("--i", i);
      w.append(s);
    });
  }

  /* ---------- sound ---------- */
  const Sound = {
    ac: null,
    on: false,
    master: null,
    fx: null,
    init() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      const c = (this.ac = new AC());
      this.master = c.createGain();
      this.master.gain.value = 0;
      this.master.connect(c.destination);
      const len = c.sampleRate * 4,
        buf = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        let last = 0;
        for (let i = 0; i < len; i++) {
          last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
          d[i] = last * 3.2;
        }
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 380;
      lp.Q.value = 0.6;
      const lfo = c.createOscillator();
      lfo.frequency.value = 0.06;
      const lg = c.createGain();
      lg.gain.value = 150;
      lfo.connect(lg);
      lg.connect(lp.frequency);
      const ng = c.createGain();
      ng.gain.value = 0.38;
      src.connect(lp);
      lp.connect(ng);
      ng.connect(this.master);
      const dg = c.createGain();
      dg.gain.value = 0.035;
      [55, 82.4, 110.3].forEach((f) => {
        const o = c.createOscillator();
        o.frequency.value = f;
        o.connect(dg);
        o.start();
      });
      const sw = c.createOscillator();
      sw.frequency.value = 0.045;
      const sg = c.createGain();
      sg.gain.value = 0.022;
      sw.connect(sg);
      sg.connect(dg.gain);
      dg.connect(this.master);
      const irl = c.sampleRate * 3.2,
        ir = c.createBuffer(2, irl, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < irl; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irl, 3.2);
      }
      const conv = c.createConvolver();
      conv.buffer = ir;
      const wet = c.createGain();
      wet.gain.value = 0.55;
      this.fx = c.createGain();
      this.fx.connect(this.master);
      this.fx.connect(conv);
      conv.connect(wet);
      wet.connect(this.master);
      const nl = c.sampleRate * 1.5;
      this.nb = c.createBuffer(1, nl, c.sampleRate);
      const nd = this.nb.getChannelData(0);
      for (let i = 0; i < nl; i++) nd[i] = Math.random() * 2 - 1;
      src.start();
      lfo.start();
      sw.start();
      this.loop();
      this.call();
      return true;
    },
    thump() {
      if (!this.on) return;
      const c = this.ac,
        t = c.currentTime,
        o = c.createOscillator();
      o.frequency.setValueAtTime(80, t);
      o.frequency.exponentialRampToValueAtTime(44, t + 0.4);
      this.env(o, t, 0.13, 0.05, 0.5);
      o.start(t);
      o.stop(t + 0.65);
    },
    splash() {
      if (!this.on) return;
      const c = this.ac,
        t = c.currentTime,
        n = c.createBufferSource(),
        hp = c.createBiquadFilter();
      n.buffer = this.nb;
      hp.type = "highpass";
      hp.frequency.setValueAtTime(1100, t);
      hp.frequency.exponentialRampToValueAtTime(260, t + 0.7);
      n.connect(hp);
      this.env(hp, t, 0.4, 0.008, 0.75);
      n.start(t);
      n.stop(t + 1.1);
      const o = c.createOscillator();
      o.frequency.setValueAtTime(115, t);
      o.frequency.exponentialRampToValueAtTime(40, t + 0.5);
      this.env(o, t, 0.26, 0.01, 0.55);
      o.start(t);
      o.stop(t + 0.7);
      this.bubble(12, 0.7);
    },
    whoosh(dir) {
      if (!this.on) return;
      const c = this.ac,
        t = c.currentTime,
        n = c.createBufferSource(),
        bp = c.createBiquadFilter();
      n.buffer = this.nb;
      bp.type = "bandpass";
      bp.Q.value = 1.1;
      bp.frequency.setValueAtTime(dir > 0 ? 280 : 1900, t);
      bp.frequency.exponentialRampToValueAtTime(dir > 0 ? 2100 : 240, t + 0.9);
      n.connect(bp);
      this.env(bp, t, 0.3, 0.22, 0.85);
      n.start(t);
      n.stop(t + 1.3);
      if (dir > 0) {
        const o = c.createOscillator();
        o.frequency.setValueAtTime(180, t + 0.05);
        o.frequency.exponentialRampToValueAtTime(60, t + 0.45);
        this.env(o, t + 0.05, 0.16, 0.02, 0.45);
        o.start(t + 0.05);
        o.stop(t + 0.6);
        this.bubble(7, 0.6);
      }
    },
    toggle() {
      if (!this.ac && !this.init()) return;
      const c = this.ac;
      this.on = !this.on;
      if (c.resume) c.resume();
      const g = this.master.gain;
      g.cancelScheduledValues(c.currentTime);
      g.setTargetAtTime(this.on ? 0.55 : 0, c.currentTime, 0.8);
      if (this.on) this.bubble(5, 0.6);
    },
    env(node, t, peak, a, d) {
      const g = this.ac.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(peak, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
      node.connect(g);
      g.connect(this.fx);
      return g;
    },
    bubble(n, vol) {
      if (!this.on) return;
      const c = this.ac;
      for (let k = 0; k < n; k++) {
        const t = c.currentTime + k * 0.06 + Math.random() * 0.09,
          o = c.createOscillator(),
          f = 260 + Math.random() * 520;
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * 2.7, t + 0.08);
        this.env(o, t, 0.1 * (vol || 1), 0.004, 0.12);
        o.start(t);
        o.stop(t + 0.18);
      }
    },
    chime(i) {
      if (!this.on) return;
      const c = this.ac,
        sc = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26],
        f = 987.8 * Math.pow(2, -sc[i % sc.length] / 12),
        t = c.currentTime;
      [
        [1, 0.045],
        [2.01, 0.018],
        [3.02, 0.008],
      ].forEach(([m, v]) => {
        const o = c.createOscillator();
        o.frequency.value = f * m;
        this.env(o, t, v, 0.01, 2.4);
        o.start(t);
        o.stop(t + 2.6);
      });
    },
    startle() {
      if (!this.on) return;
      const c = this.ac,
        t = c.currentTime,
        o = c.createOscillator();
      o.frequency.setValueAtTime(120, t);
      o.frequency.exponentialRampToValueAtTime(48, t + 0.5);
      this.env(o, t, 0.22, 0.02, 0.6);
      o.start(t);
      o.stop(t + 0.7);
      [0, 4, 7, 11].forEach((s, k) => {
        const q = c.createOscillator();
        q.frequency.value = 1174.7 * Math.pow(2, s / 12);
        this.env(q, t + 0.08 + k * 0.07, 0.02, 0.01, 1.6);
        q.start(t + 0.08 + k * 0.07);
        q.stop(t + 2);
      });
      this.bubble(6, 0.7);
    },
    loop() {
      setTimeout(
        () => {
          if (this.on && !document.hidden) this.bubble(2 + ((Math.random() * 4) | 0), 0.35);
          this.loop();
        },
        3500 + Math.random() * 6000,
      );
    },
    call() {
      setTimeout(
        () => {
          if (this.on && !document.hidden) {
            const c = this.ac,
              t = c.currentTime,
              o = c.createOscillator(),
              v = c.createOscillator(),
              vg = c.createGain();
            o.frequency.setValueAtTime(170, t);
            o.frequency.linearRampToValueAtTime(205, t + 1.2);
            o.frequency.linearRampToValueAtTime(118, t + 3.2);
            v.frequency.value = 5;
            vg.gain.value = 3;
            v.connect(vg);
            vg.connect(o.frequency);
            this.env(o, t, 0.028, 1, 2.6);
            o.start(t);
            v.start(t);
            o.stop(t + 4);
            v.stop(t + 4);
          }
          this.call();
        },
        26000 + Math.random() * 22000,
      );
    },
  };
  const sndBtns = $$(".snd");
  function syncSnd() {
    for (const b of sndBtns) {
      b.setAttribute("aria-pressed", String(Sound.on));
      const l = $(".lbl", b);
      if (l)
        l.textContent = Sound.on
          ? b.closest(".cta")
            ? "Ocean sound on"
            : "Sound on"
          : b.closest(".cta")
            ? "Turn on ocean sound"
            : "Sound off";
    }
  }
  for (const b of sndBtns)
    b.addEventListener("click", () => {
      Sound.toggle();
      syncSnd();
    });

  /* ---------- canvas ---------- */
  const TINTS = [
    ["#8fd3fb", [40, 166, 244]],
    ["#b7aef5", [118, 116, 240]],
    ["#f0a6d6", [226, 104, 186]],
    ["#93e6c0", [64, 206, 150]],
  ];
  let tIdx = 0;
  const col = TINTS[0][1].slice();
  let colT = col.slice();
  const HI = [226, 227, 246],
    PINK = [214, 170, 226];
  const cv = $("#sea"),
    ctx = cv.getContext("2d"),
    deep = $("#deep"),
    dctx = deep.getContext("2d"),
    far = document.createElement("canvas"),
    fctx = far.getContext("2d");
  const QD = 0.5,
    QF = 0.25;
  let W = 0,
    H = 0,
    DPR = 1;
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    W = innerWidth;
    H = innerHeight;
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    deep.width = Math.max(1, Math.round(W * QD));
    deep.height = Math.max(1, Math.round(H * QD));
    far.width = Math.max(1, Math.round(W * QF));
    far.height = Math.max(1, Math.round(H * QF));
  }
  size();
  const mk = (n) => Array.from({ length: n }, () => ({ x: 0, y: 0, px: 0, py: 0 }));

  class Jelly {
    /* Motion model taken from the reference video:
   - pulse is asymmetric: a quick contraction (about a third of the beat) then a slow relaxation
   - contracted bell: narrower, taller, more peaked; relaxed bell: wider, flatter, margin flared out
   - each contraction pushes the bell up a little (thrust), then it sinks back while relaxing
   - when travelling, the bell leans into the direction of travel and flattens as it pitches forward; tentacles stream behind
   - at rest it settles upright and keeps pulsing */
    constructor(R, o) {
      o = o || {};
      this.x = 0;
      this.y = 0;
      this.vx = 0;
      this.vy = 0;
      this.R = R;
      this.tR = R;
      this.c = o.c || col;
      this.hi = o.hi || HI;
      this.pk = o.pk || PINK;
      this.a = o.a == null ? 1 : o.a;
      this.ta = this.a;
      this.period = o.period || 2;
      this.sk = o.sk || 0.014;
      this.sd = o.sd || 0.885;
      this.cyc = rnd();
      this.cc = 0;
      this.sq = 0;
      this.sqv = 0;
      this.tm = 0;
      this.lift = 0;
      this.pitch = 0;
      this._s = null;
      this.hx = [];
      this.hy = [];
      this.tilt = 0;
      this.ph = rnd() * 6;
      this.boost = 0;
      this.flash = 0;
      this.wave = 0;
      this.bias = 0;
      this.tb = 0;
      this.cur = 0;
      this.tc = 0;
      this.init = false;
      this.style = o.style || "";
      if (this.style === "v") {
        const nT = o.nT || 13;
        this.tents = Array.from({ length: nT }, (_, i) => ({
          u: Math.max(-0.97, Math.min(0.97, (i / (nT - 1)) * 2 - 1 + (rnd() - 0.5) * 0.1)),
          side: i % 2 ? 1 : -1,
          len: 3 + rnd() * 1.3,
          w: 0.7 + rnd() * 0.5,
          pink: false,
          ph: rnd() * 6,
          pts: mk(28),
        }));
        const AU = [-0.17, -0.06, 0.06, 0.17];
        this.arms = AU.map((u, i) => ({
          u,
          len: 2 + rnd() * 1,
          w: 0.5 + rnd() * 0.12,
          tw: 3.5 + rnd() * 2.5,
          ph: i * 1.6 + rnd() * 2,
          pts: mk(34),
        }));
      } else {
        this.tents = Array.from({ length: o.nT || 36 }, () => ({
          u: rnd() * 2 - 1,
          len: 2.4 + rnd() * 2.8,
          w: 0.45 + rnd() * 0.8,
          pink: rnd() < 0.3,
          ph: rnd() * 6,
          pts: mk(26),
        }));
        const nA = o.nA || 5;
        this.arms = Array.from({ length: nA }, (_, i) => ({
          u: (i / (nA - 1) - 0.5) * 0.5,
          len: 2.2 + rnd() * 1.4,
          w: 0.36 + rnd() * 0.16,
          ph: rnd() * 6,
          pts: mk(30),
        }));
      }
      this.speck = [];
      while (this.speck.length < 60) {
        const u = rnd() * 1.7 - 0.85,
          v = -(0.3 + rnd() * 0.62);
        if (v > -0.9 * Math.sqrt(1 - u * u) + 0.05) this.speck.push([u, v, 0.5 + rnd()]);
      }
    }
    place(x, y) {
      const dx = x - this.x,
        dy = y - this.y;
      this.x = x;
      this.y = y;
      for (const s of this.tents.concat(this.arms))
        s.pts.forEach((p, j) => {
          if (!this.init) {
            p.x = p.px = x;
            p.y = p.py = y + j * this.R * 0.15;
          } else {
            p.x += dx;
            p.px += dx;
            p.y += dy;
            p.py += dy;
          }
        });
      this.init = true;
      this._s = null;
      this.hx = [];
      this.hy = [];
    }
    shape() {
      if (!this._s) {
        const cc = Math.min(1, this.cc + this.boost * 0.5),
          fl = 1 - cc,
          p = this.pitch,
          v = this.style === "v";
        if (v) {
          const q = this.cc + this.sq + this.boost * 0.5,
            bw = this.R * (0.86 - 0.1 * q) * (1 + 0.04 * p),
            bh = this.R * (1.2 + 0.25 * q) * (1 - 0.12 * p),
            tk = 0.1 + 0.08 * Math.max(0, Math.min(1.2, q));
          this._s = {
            bw,
            bh,
            tk,
            rw: bw * (1 - tk) * (1 - 0.08 * q),
            yr: bh * 0.3,
            e: bw * (0.085 - 0.02 * p),
            pw: Math.max(0.6, Math.min(1, 0.9 - 0.12 * q)),
            oy: this.by || 0,
            cc: q,
            fl: 1 - q,
            wb: 0.012 + Math.min(0.035, Math.abs(this.sqv) * 0.5),
            tm: this.tm,
            ph: this.ph,
          };
          return this._s;
        }
        this._s = {
          bw: this.R * (1 + 0.03 * fl - 0.06 * cc) * (1 + 0.04 * p),
          bh: this.R * (v ? 0.7 + 0.1 * cc : 0.8 + 0.08 * cc) * (1 - 0.15 * p),
          oy: -this.lift * this.R * 0.03,
          cc,
          fl,
        };
      }
      return this._s;
    }
    rim(u, b, dy) {
      const lx = u * b.bw * (0.84 + 0.06 * b.fl),
        ly = b.bh * dy - Math.abs(u) * b.bh * 0.05 + b.oy,
        s = Math.sin(this.tilt),
        c = Math.cos(this.tilt);
      return [this.x + lx * c - ly * s, this.y + lx * s + ly * c];
    }
    rimV(u, side, b) {
      const rw = b.rw || b.bw * 0.8,
        lx = u * rw,
        ly = b.yr + side * b.e * Math.sqrt(Math.max(0, 1 - u * u)) + b.oy,
        s = Math.sin(this.tilt),
        c = Math.cos(this.tilt);
      return [this.x + lx * c - ly * s, this.y + lx * s + ly * c];
    }
    dome(b, k) {
      const P = new Path2D(),
        N = 44,
        H = b.bh * k,
        bw = b.bw * k,
        yr = b.yr,
        A = reduce ? 0 : b.wb,
        tm = b.tm,
        ph = b.ph;
      for (let i = 0; i <= N; i++) {
        const th = -Math.PI / 2 + (Math.PI * i) / N,
          cs = Math.max(0, Math.cos(th)),
          x =
            bw * Math.sin(th) * (1 - b.tk * Math.pow(1 - cs, 3)) * (1 - 0.08 * b.cc * (1 - Math.sqrt(cs))) +
            bw * A * Math.sin(th * 3 + tm * 0.9 + ph) * cs * 0.6,
          y = yr - H * Math.pow(cs, b.pw) + H * A * Math.sin(th * 2 - tm * 0.7 + ph) * cs * 0.5;
        if (i) P.lineTo(x, y);
        else P.moveTo(x, y);
      }
      return P;
    }
    hang(s, ax, ay, L, t, lag, amp, cu, wv) {
      const p = s.pts,
        n = p.length,
        N = this.hx.length,
        cd = Math.sin(s.ph * 7.3),
        ca = cu * cd * (reduce ? 1 : 0.8 + 0.2 * Math.sin(t * 0.18 + s.ph));
      for (let j = 0; j < n; j++) {
        const m = Math.min(N - 1, Math.round(j * lag)),
          dx = N ? this.hx[m] - this.x : 0,
          dy = N ? this.hy[m] - this.y - (this.by || 0) : 0,
          f = j / (n - 1),
          sw =
            (reduce ? 0 : Math.sin(t * 0.3 - j * 0.16 + s.ph) * amp * (j / n)) +
            (wv
              ? (Math.sin(f * 2.6 + s.ph * 1.3 + (reduce ? 0 : t * 0.08)) +
                  0.4 * Math.sin(f * 6.5 + s.ph * 2.1 - (reduce ? 0 : t * 0.12))) *
                wv *
                Math.min(1, f * 2)
              : 0),
          cx = ca * f * f * f,
          cy = Math.abs(ca) * 0.45 * f * f * f * f;
        p[j].x = ax + dx + sw + cx;
        p[j].y = ay + dy + j * L - cy;
      }
      for (let j = 1; j < n; j++) {
        const a = p[j - 1],
          q = p[j],
          dx = q.x - a.x,
          dy = q.y - a.y,
          d = Math.hypot(dx, dy) || 1;
        q.x = a.x + (dx / d) * L;
        q.y = a.y + (dy / d) * L;
      }
    }
    chain(s, ax, ay, L, g, sw, cur, t, stiff) {
      const p = s.pts,
        dm = stiff ? 0.84 : 0.9;
      p[0].x = p[0].px = ax;
      p[0].y = p[0].py = ay;
      for (let j = 1; j < p.length; j++) {
        const q = p[j],
          vx = (q.x - q.px) * dm,
          vy = (q.y - q.py) * dm;
        q.px = q.x;
        q.py = q.y;
        q.x += vx + cur + (reduce ? 0 : Math.sin(t * 0.35 + j * 0.33 + s.ph) * sw);
        q.y += vy + g;
      }
      for (let k = 0; k < 2; k++)
        for (let j = 1; j < p.length; j++) {
          const a = p[j - 1],
            q = p[j],
            dx = q.x - a.x,
            dy = q.y - a.y,
            d = Math.hypot(dx, dy) || 1,
            f = (d - L) / d;
          q.x -= dx * f;
          q.y -= dy * f;
        }
      if (stiff)
        for (let k = 0; k < 2; k++)
          for (let j = 2; j < p.length; j++) {
            const a = p[j - 2],
              b = p[j - 1],
              q = p[j],
              dx = b.x - a.x,
              dy = b.y - a.y,
              d = Math.hypot(dx, dy) || 1,
              tx = b.x + (dx / d) * L,
              ty = b.y + (dy / d) * L;
            q.x += (tx - q.x) * stiff;
            q.y += (ty - q.y) * stiff;
          }
    }
    step(tx, ty, t, spring, dt) {
      dt = Math.min(0.05, dt || 1 / 60);
      const f60 = dt * 60;
      if (!reduce) this.cyc = (this.cyc + (dt / this.period) * (1 + this.boost * 0.25)) % 1;
      const u = this.cyc,
        c = reduce
          ? 0
          : u < 0.38
            ? Math.sin(((u / 0.38) * Math.PI) / 2)
            : u < 0.47
              ? 1
              : u < 0.94
                ? 0.5 + 0.5 * Math.cos(((u - 0.47) / 0.47) * Math.PI)
                : 0;
      this.cc = c;
      this.lift += (c - this.lift) * Math.min(1, dt * 3.5);
      /* swimming bob: the body shoots up while the bell squeezes and sinks back slowly while it opens */
      this.bob = u < 0.4 ? Math.sin(((u / 0.4) * Math.PI) / 2) : 0.5 + 0.5 * Math.cos(((u - 0.4) / 0.6) * Math.PI);
      this.by = reduce ? 0 : -this.R * (this.bobK == null ? 0.18 : this.bobK) * (this.bob - 0.5);
      /* jelly wobble: a damped spring kicked as each contraction starts and again as the bell lets go, so the body overshoots and settles */
      if (reduce) {
        this.sq = 0;
        this.sqv = 0;
      } else {
        const pu = this.pu == null ? u : this.pu;
        if (pu > 0.85 && u < 0.15) this.sqv -= 0.05;
        if (pu < 0.47 && u >= 0.47) this.sqv += 0.065;
        this.pu = u;
        this.sqv = (this.sqv - this.sq * 0.05 * f60) * Math.pow(0.955, f60);
        this.sq += this.sqv * f60;
      }
      this.tm = t;
      if (spring) {
        const kk = this.sk * f60,
          dd = Math.pow(this.sd, f60);
        this.vx = (this.vx + (tx - this.x) * kk) * dd;
        this.vy = (this.vy + (ty - this.y) * kk) * dd;
        this.x += this.vx * f60;
        this.y += this.vy * f60;
      } else {
        this.vx = (tx - this.x) / f60;
        this.vy = (ty - this.y) / f60;
        this.x = tx;
        this.y = ty;
      }
      this.R += (this.tR - this.R) * Math.min(1, 0.06 * f60);
      this.a += (this.ta - this.a) * Math.min(1, 0.05 * f60);
      this.bias += (this.tb - this.bias) * 0.03 * f60;
      this.cur += (this.tc - this.cur) * 0.03 * f60;
      const sp = Math.min(30, Math.hypot(this.vx, this.vy));
      this.boost *= Math.pow(0.975, f60);
      this.flash *= Math.pow(0.988, f60);
      if (this.flash > 0.01) this.wave = (this.wave + 0.007 * f60) % 1;
      this.pitch += (Math.max(0, Math.min(0.3, (sp - 0.8) * 0.03)) - this.pitch) * Math.min(1, 0.02 * f60);
      this.tilt +=
        (Math.max(-0.3, Math.min(0.3, this.vx * 0.06)) +
          this.bias +
          (this.sway && !reduce ? Math.sin(t * 0.35 + this.ph) * this.sway : 0) -
          this.tilt) *
        Math.min(1, 0.02 * f60);
      this._s = null;
      const b = this.shape(),
        k = this.R / 40;
      const v = this.style === "v";
      if (v) {
        /* recent positions, sampled 60 times a second whatever the frame rate, so the trailing lag is the same on every device */ this.hac =
          (this.hac || 0) + dt;
        let pushes = 0;
        while (this.hac >= 1 / 60 && pushes < 6) {
          this.hx.unshift(this.x);
          this.hy.unshift(this.y + (this.by || 0));
          this.hac -= 1 / 60;
          pushes++;
        }
        if (pushes >= 6) this.hac = 0;
        while (this.hx.length > 48) {
          this.hx.pop();
          this.hy.pop();
        }
        for (const s of this.tents) {
          const r = this.rimV(s.u, s.side, b);
          this.hang(
            s,
            r[0],
            r[1],
            (this.R * s.len) / (s.pts.length - 1),
            t,
            1.2,
            this.R * 0.045,
            this.R * 0.17,
            this.R * 0.05,
          );
        }
        for (const s of this.arms) {
          const r = this.rimV(s.u, 0.15, b);
          this.hang(
            s,
            r[0],
            r[1],
            (this.R * s.len) / (s.pts.length - 1),
            t,
            1.5,
            this.R * 0.035,
            this.R * 0.06,
            this.R * 0.09,
          );
        }
      } else {
        for (const s of this.tents) {
          const r = this.rim(s.u, b, 0.14 + 0.04 * b.fl);
          this.chain(s, r[0], r[1], (this.R * s.len) / (s.pts.length - 1), 0.12 * k, 0.02 * k, this.cur * k, t, 0);
        }
        for (const s of this.arms) {
          const r = this.rim(s.u, b, 0.1);
          this.chain(
            s,
            r[0],
            r[1],
            (this.R * s.len) / (s.pts.length - 1),
            0.1 * k,
            0.045 * k,
            this.cur * k * 0.8,
            t,
            0,
          );
        }
      }
    }
    smooth(X, P, move) {
      if (move) X.moveTo(P[0][0], P[0][1]);
      else X.lineTo(P[0][0], P[0][1]);
      for (let j = 1; j < P.length - 1; j++)
        X.quadraticCurveTo(P[j][0], P[j][1], (P[j][0] + P[j + 1][0]) / 2, (P[j][1] + P[j + 1][1]) / 2);
      X.lineTo(P[P.length - 1][0], P[P.length - 1][1]);
    }
    ribbon(X, a, t) {
      const p = a.pts,
        n = p.length,
        R = this.R,
        c = this.c,
        hi = this.hi,
        Lf = [],
        Rt = [],
        Md = [];
      for (let j = 0; j < n; j++) {
        const q = p[j],
          q0 = p[Math.max(0, j - 1)],
          q1 = p[Math.min(n - 1, j + 1)],
          tx = q1.x - q0.x,
          ty = q1.y - q0.y,
          d = Math.hypot(tx, ty) || 1,
          nx = -ty / d,
          ny = tx / d,
          f = j / (n - 1);
        const w = R * a.w * Math.pow(1 - f, 0.7) * (0.55 + 0.45 * Math.sin(f * 7 + t * 1.1 + a.ph)),
          r1 = Math.sin(j * 1.9 + t * 2.1 + a.ph) * w * 0.36,
          r2 = Math.sin(j * 2.4 - t * 1.8 + a.ph * 1.7) * w * 0.36;
        Lf.push([q.x + nx * (w * 0.5 + r1), q.y + ny * (w * 0.5 + r1)]);
        Rt.push([q.x - nx * (w * 0.5 + r2), q.y - ny * (w * 0.5 + r2)]);
        Md.push([q.x + nx * (r1 - r2) * 0.3, q.y + ny * (r1 - r2) * 0.3]);
      }
      const g = X.createLinearGradient(p[0].x, p[0].y, p[n - 1].x, p[n - 1].y);
      g.addColorStop(0, rgba(mix(this.pk, c, 0.35), 0.26));
      g.addColorStop(0.55, rgba(c, 0.12));
      g.addColorStop(1, rgba(c, 0));
      X.fillStyle = g;
      X.beginPath();
      this.smooth(X, Lf, true);
      this.smooth(X, Rt.slice().reverse(), false);
      X.closePath();
      X.fill();
      const e = X.createLinearGradient(p[0].x, p[0].y, p[n - 1].x, p[n - 1].y);
      e.addColorStop(0, rgba(hi, 0.2));
      e.addColorStop(0.12, rgba(hi, 0.55));
      e.addColorStop(0.65, rgba(mix(hi, c, 0.4), 0.18));
      e.addColorStop(1, rgba(c, 0));
      X.strokeStyle = e;
      X.lineWidth = Math.max(0.6, R / 170);
      X.beginPath();
      this.smooth(X, Lf, true);
      X.stroke();
      X.beginPath();
      this.smooth(X, Rt, true);
      X.stroke();
      X.lineWidth = Math.max(0.4, R / 300);
      X.globalAlpha = this.a * 0.45;
      X.beginPath();
      this.smooth(X, Md, true);
      X.stroke();
      X.globalAlpha = this.a;
    }
    /* Look taken from the reference video (a 3D-rendered crystal-blue jellyfish):
   - a rounded, satin-lit dome seen slightly from below: light cyan on top with a soft rim light, deeper blue low in the bell
     where the inner bowl shows through, a soft seam above a lighter margin, and a rounded lip that tucks under
   - four ruffled oral arms hang from under the bell, folding and turning slowly; a fold turned edge-on looks lighter
   - thin pale tentacles from the rim, some behind the bell and some in front, with only a gentle wave */
    armV(X, a, t, hi, lt, c, dk) {
      const p = a.pts,
        n = p.length,
        R = this.R,
        A = this.a,
        C = [],
        NN = [],
        WL = [],
        WR = [],
        tt = reduce ? 0 : t,
        sub = R > 60 ? 3 : 1;
      for (let j = 0; j < n; j++) {
        const q = p[j],
          q0 = p[Math.max(0, j - 1)],
          q1 = p[Math.min(n - 1, j + 1)],
          tx = q1.x - q0.x,
          ty = q1.y - q0.y,
          d = Math.hypot(tx, ty) || 1,
          f = j / (n - 1);
        const W = R * a.w * 0.28 * (0.5 + 0.8 * Math.sin(Math.PI * Math.pow(f, 0.7))) * (1 - Math.pow(f, 4)),
          ph = f * a.tw + 0.9 * Math.sin(f * 5.3 + a.ph) + tt * 0.1 + a.ph;
        C.push([q.x, q.y]);
        NN.push([-ty / d, tx / d]);
        WL.push(W * (0.62 + 0.38 * Math.cos(ph)));
        WR.push(W * (0.62 + 0.38 * Math.cos(ph + 1.9)));
      }
      /* a path across the arm: off runs from -1 (right edge) to 1 (left edge); amp/fr add the ruffles */
      const S = (off, amp, fr, ph) => {
        const P = [];
        for (let j = 0; j < n - 1; j++)
          for (let k = 0; k < sub; k++) {
            const u = k / sub,
              i = j + 1,
              f = (j + u) / (n - 1),
              o0 = off(f),
              w = o0 >= 0 ? WL[j] + (WL[i] - WL[j]) * u : WR[j] + (WR[i] - WR[j]) * u,
              s = j + u,
              r = amp
                ? (Math.sin(s * fr + tt * 0.6 + ph) + 0.4 * Math.sin(s * fr * 1.37 - tt * 0.4 + ph * 2.3)) *
                  R *
                  amp *
                  (0.25 + f) *
                  (0.35 + 0.65 * Math.pow(Math.sin(s * 0.45 + ph * 1.7), 2))
                : 0,
              o = o0 * w + (o0 >= 0 ? r : -r),
              nx = NN[j][0] + (NN[i][0] - NN[j][0]) * u,
              ny = NN[j][1] + (NN[i][1] - NN[j][1]) * u;
            P.push([C[j][0] + (C[i][0] - C[j][0]) * u + nx * o, C[j][1] + (C[i][1] - C[j][1]) * u + ny * o]);
          }
        P.push(C[n - 1].slice());
        return P;
      };
      const poly = (P) => {
        X.beginPath();
        X.moveTo(P[0][0], P[0][1]);
        for (let i = 1; i < P.length; i++) X.lineTo(P[i][0], P[i][1]);
      };
      const El = S(() => 1, 0.026, 3.1, a.ph * 3),
        Er = S(() => -1, 0.026, 3.4, a.ph * 2 + 1);
      const x0 = p[0].x,
        y0 = p[0].y,
        x1 = p[n - 1].x,
        y1 = p[n - 1].y,
        gf = X.createLinearGradient(x0, y0, x1, y1);
      gf.addColorStop(0, rgba(lt, 0.95));
      gf.addColorStop(0.6, rgba(mix(lt, c, 0.3), 0.6));
      gf.addColorStop(1, rgba(c, 0));
      X.globalAlpha = A * 0.5;
      X.fillStyle = gf;
      poly(El);
      for (let i = Er.length - 1; i >= 0; i--) X.lineTo(Er[i][0], Er[i][1]);
      X.closePath();
      X.fill();
      /* folds: soft darker troughs and light ridges that drift across the arm as it twists */
      const gs = X.createLinearGradient(x0, y0, x1, y1);
      gs.addColorStop(0, rgba(dk, 0.5));
      gs.addColorStop(0.7, rgba(dk, 0.25));
      gs.addColorStop(1, rgba(dk, 0));
      const gr = X.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, rgba(hi, 0.9));
      gr.addColorStop(0.6, rgba(hi, 0.4));
      gr.addColorStop(1, rgba(hi, 0));
      X.strokeStyle = gs;
      X.lineWidth = Math.max(1, R * 0.03);
      X.globalAlpha = A * 0.28;
      for (const k of [0.8, 2.9]) {
        poly(S((f) => 0.6 * Math.sin(f * a.tw * 0.7 + k + a.ph + tt * 0.08), 0.012, 2.4, k));
        X.stroke();
      }
      X.strokeStyle = gr;
      X.lineWidth = Math.max(0.5, R / 240);
      for (const [k, al] of [
        [0, 0.34],
        [1.6, 0.26],
        [3.4, 0.3],
        [4.7, 0.22],
      ]) {
        X.globalAlpha = A * al;
        poly(S((f) => 0.75 * Math.sin(f * a.tw * 0.8 + k + a.ph + tt * 0.1), 0.016, 2.6, k));
        X.stroke();
      }
      X.globalAlpha = A * 0.85;
      X.lineWidth = Math.max(0.5, R / 200);
      poly(El);
      X.stroke();
      poly(Er);
      X.stroke();
      X.globalAlpha = A;
    }
    drawV(X, t) {
      const c = this.c,
        R = this.R,
        A = this.a,
        b = this.shape(),
        bw = b.bw,
        bh = b.bh,
        yr = b.yr,
        e = b.e,
        rw = b.rw,
        top = yr - bh;
      const hi = mix(c, [236, 250, 255], 0.65),
        lt = mix(c, [196, 236, 255], 0.42),
        dk = mix(c, [6, 28, 92], 0.45);
      const sn = Math.sin(this.tilt),
        cs = Math.cos(this.tilt),
        ox = this.x,
        oy = this.y + b.oy,
        W2 = (lx, ly) => [ox + lx * cs - ly * sn, oy + lx * sn + ly * cs];
      const cy = yr + e * 0.1,
        crx = rw * 0.85,
        cry = e * 0.74;
      X.lineCap = "round";
      X.lineJoin = "round";
      const hc = W2(0, yr - bh * 0.45),
        hr = R * 2.3;
      X.globalCompositeOperation = "lighter";
      X.globalAlpha = A;
      const h = X.createRadialGradient(hc[0], hc[1], R * 0.3, hc[0], hc[1], hr);
      h.addColorStop(0, rgba(c, 0.26 * (1 + this.flash)));
      h.addColorStop(0.45, rgba(c, 0.08));
      h.addColorStop(1, rgba(c, 0));
      X.fillStyle = h;
      X.beginPath();
      X.arc(hc[0], hc[1], hr, 0, 7);
      X.fill();
      X.globalCompositeOperation = "source-over";
      const tent = (s, al) => {
        const p = s.pts,
          n = p.length,
          g = X.createLinearGradient(p[0].x, p[0].y, p[n - 1].x, p[n - 1].y);
        g.addColorStop(0, rgba(hi, 0.8 * al));
        g.addColorStop(0.45, rgba(lt, 0.42 * al));
        g.addColorStop(1, rgba(lt, 0));
        X.strokeStyle = g;
        X.lineWidth = Math.max(0.5, (s.w * R) / 175);
        X.beginPath();
        X.moveTo(p[0].x, p[0].y);
        for (let j = 1; j < n - 1; j++)
          X.quadraticCurveTo(p[j].x, p[j].y, (p[j].x + p[j + 1].x) / 2, (p[j].y + p[j + 1].y) / 2);
        X.lineTo(p[n - 1].x, p[n - 1].y);
        X.stroke();
      };
      for (const s of this.tents) if (s.side < 0) tent(s, 0.6);
      X.save();
      X.translate(ox, oy);
      X.rotate(this.tilt);
      const T = this.dome(b, 1),
        D = this.dome(b, 1);
      D.ellipse(0, yr, rw, e, 0, 0, Math.PI, true);
      D.closePath();
      const g1 = X.createRadialGradient(-bw * 0.12, top + bh * 0.3, 0, 0, top + bh * 0.45, bw * 1.25);
      g1.addColorStop(0, rgba(mix(lt, hi, 0.55), 0.96));
      g1.addColorStop(0.4, rgba(mix(lt, hi, 0.15), 0.95));
      g1.addColorStop(0.75, rgba(mix(lt, c, 0.45), 0.94));
      g1.addColorStop(1, rgba(mix(c, dk, 0.3), 0.93));
      X.fillStyle = g1;
      X.fill(D);
      X.save();
      X.clip(D);
      X.save();
      X.translate(0, yr);
      X.scale(1, 0.55);
      const g2 = X.createRadialGradient(0, 0, 0, 0, 0, bw * 1.02);
      g2.addColorStop(0, rgba(dk, 0.3));
      g2.addColorStop(0.6, rgba(dk, 0.16));
      g2.addColorStop(1, rgba(dk, 0));
      X.fillStyle = g2;
      X.fillRect(-bw * 1.2, -bw * 1.2, bw * 2.4, bw * 2.4);
      X.restore();
      const sy = yr - bh * 0.36,
        sr = bh * 0.26,
        sx = bw * 1.02;
      X.beginPath();
      X.ellipse(0, sy, sx, sr, 0, 0, Math.PI);
      X.lineTo(-sx, yr + e * 2);
      X.lineTo(sx, yr + e * 2);
      X.closePath();
      const g4 = X.createLinearGradient(0, sy, 0, yr);
      g4.addColorStop(0, rgba(lt, 0));
      g4.addColorStop(0.4, rgba(lt, 0.14));
      g4.addColorStop(1, rgba(mix(lt, hi, 0.4), 0.3));
      X.fillStyle = g4;
      X.fill();
      X.beginPath();
      X.ellipse(0, sy, sx, sr, 0, 0.08, Math.PI - 0.08);
      X.strokeStyle = rgba(hi, 0.18);
      X.lineWidth = Math.max(0.8, R * 0.014);
      X.stroke();
      X.beginPath();
      X.ellipse(0, sy - R * 0.022, sx, sr, 0, 0.08, Math.PI - 0.08);
      X.strokeStyle = rgba(dk, 0.12);
      X.lineWidth = Math.max(0.8, R * 0.026);
      X.stroke();
      for (const u of [-0.7, -0.28, 0.28, 0.7]) {
        X.beginPath();
        X.moveTo(u * bw * 0.2, top + bh * 0.1);
        X.quadraticCurveTo(u * bw * 1.04, top + bh * 0.4, u * rw, yr);
        X.strokeStyle = rgba(dk, 0.06);
        X.lineWidth = bw * 0.12;
        X.stroke();
        X.beginPath();
        X.moveTo(u * bw * 0.2 + bw * 0.03, top + bh * 0.1);
        X.quadraticCurveTo(u * bw * 1.04 + bw * 0.03, top + bh * 0.4, u * rw + bw * 0.03, yr);
        X.strokeStyle = rgba(hi, 0.05);
        X.lineWidth = bw * 0.05;
        X.stroke();
      }
      const gd = X.createLinearGradient(-bw * 0.7, top, bw * 0.75, yr);
      gd.addColorStop(0, rgba(hi, 0.14));
      gd.addColorStop(0.5, rgba(hi, 0));
      gd.addColorStop(1, rgba(dk, 0.24));
      X.fillStyle = gd;
      X.fillRect(-bw * 1.2, top - bh * 0.2, bw * 2.4, bh * 1.5);
      X.strokeStyle = rgba(hi, 0.12);
      X.lineWidth = bw * 0.2;
      X.stroke(T);
      X.strokeStyle = rgba(hi, 0.18);
      X.lineWidth = bw * 0.07;
      X.stroke(T);
      const gL = X.createRadialGradient(-bw * 0.38, top + bh * 0.3, 0, -bw * 0.38, top + bh * 0.3, bw * 0.75);
      gL.addColorStop(0, rgba(hi, 0.22));
      gL.addColorStop(1, rgba(hi, 0));
      X.fillStyle = gL;
      X.fillRect(-bw * 1.2, top - bh * 0.2, bw * 1.6, bh * 1.3);
      X.save();
      X.translate(-bw * 0.34, top + bh * 0.2);
      X.rotate(-0.5);
      X.scale(1, 0.34);
      const g3 = X.createRadialGradient(0, 0, 0, 0, 0, bw * 0.36);
      g3.addColorStop(0, "rgba(255,255,255,.5)");
      g3.addColorStop(1, "rgba(255,255,255,0)");
      X.fillStyle = g3;
      X.beginPath();
      X.arc(0, 0, bw * 0.36, 0, 7);
      X.fill();
      X.restore();
      X.save();
      X.translate(bw * 0.44, top + bh * 0.42);
      X.rotate(0.75);
      X.scale(1, 0.35);
      const g5 = X.createRadialGradient(0, 0, 0, 0, 0, bw * 0.3);
      g5.addColorStop(0, "rgba(255,255,255,.12)");
      g5.addColorStop(1, "rgba(255,255,255,0)");
      X.fillStyle = g5;
      X.beginPath();
      X.arc(0, 0, bw * 0.3, 0, 7);
      X.fill();
      X.restore();
      X.restore();
      X.strokeStyle = rgba(hi, 0.35);
      X.lineWidth = Math.max(0.8, R * 0.011);
      X.stroke(T);
      X.strokeStyle = rgba(hi, 0.1);
      X.lineWidth = Math.max(0.6, R * 0.01);
      X.stroke(this.dome(b, 0.93));
      X.beginPath();
      X.ellipse(0, cy, crx, cry, 0, 0, 7);
      const g6 = X.createLinearGradient(0, cy - cry, 0, cy + cry);
      g6.addColorStop(0, rgba(mix(c, dk, 0.25), 0.6));
      g6.addColorStop(1, rgba(lt, 0.6));
      X.fillStyle = g6;
      X.fill();
      const g7 = X.createRadialGradient(0, cy, 0, 0, cy, crx * 0.6);
      g7.addColorStop(0, rgba(hi, 0.45));
      g7.addColorStop(1, rgba(lt, 0));
      X.fillStyle = g7;
      X.fill();
      X.restore();
      for (const a of this.arms) this.armV(X, a, t, hi, lt, c, dk);
      X.save();
      X.translate(ox, oy);
      X.rotate(this.tilt);
      const RG = new Path2D();
      RG.ellipse(0, yr, rw, e, 0, 0, Math.PI * 2);
      RG.moveTo(crx, cy);
      RG.ellipse(0, cy, crx, cry, 0, 0, Math.PI * 2);
      const g8 = X.createLinearGradient(0, yr - e, 0, yr + e);
      g8.addColorStop(0, rgba(mix(lt, c, 0.55), 0.92));
      g8.addColorStop(0.55, rgba(mix(lt, c, 0.3), 0.93));
      g8.addColorStop(1, rgba(lt, 0.94));
      X.fillStyle = g8;
      X.fill(RG, "evenodd");
      X.beginPath();
      X.ellipse(0, yr, rw, e, 0, 0.05, Math.PI - 0.05);
      X.strokeStyle = rgba(hi, 0.42);
      X.lineWidth = Math.max(0.8, R * 0.012);
      X.stroke();
      X.beginPath();
      X.ellipse(0, cy, crx, cry, 0, Math.PI, Math.PI * 2);
      X.strokeStyle = rgba(dk, 0.12);
      X.lineWidth = Math.max(0.6, R * 0.008);
      X.stroke();
      if (this.flash > 0.02)
        for (let i = 0; i <= 40; i++) {
          const s = i / 40,
            an = Math.PI * (1 - s),
            x = Math.cos(an) * rw,
            y = yr + Math.sin(an) * e,
            w = ((s - this.wave + 1.5) % 1) - 0.5,
            f = Math.exp((-w * w) / 0.003) * this.flash;
          if (f < 0.03) continue;
          X.fillStyle = rgba(hi, f);
          X.beginPath();
          X.arc(x, y, Math.max(1, R * 0.012) * (1 + f * 3), 0, 7);
          X.fill();
        }
      X.restore();
      for (const s of this.tents) if (s.side > 0) tent(s, 1);
      X.globalAlpha = 1;
      X.globalCompositeOperation = "source-over";
    }
    draw(X, t) {
      if (this.style === "v") {
        if (G.on) {
          glow(X, this);
          return draw3D(X, this, t);
        }
        return this.drawV(X, t);
      }
      const c = this.c,
        hi = this.hi,
        pk = this.pk,
        R = this.R,
        b = this.shape(),
        bw = b.bw,
        bh = b.bh,
        y0 = bh * (0.12 + 0.05 * b.fl),
        mf = 1 + 0.06 * b.fl,
        pkx = 0.72 - 0.16 * b.cc;
      X.globalAlpha = this.a;
      X.globalCompositeOperation = "lighter";
      X.lineCap = "round";
      X.lineJoin = "round";
      const hy = this.y - bh * 0.35,
        hr = R * 2.4,
        h = X.createRadialGradient(this.x, hy, 0, this.x, hy, hr);
      h.addColorStop(0, rgba(c, 0.1 * (1 + this.flash + 0.4 * b.cc)));
      h.addColorStop(0.5, rgba(c, 0.03));
      h.addColorStop(1, rgba(c, 0));
      X.fillStyle = h;
      X.beginPath();
      X.arc(this.x, hy, hr, 0, 7);
      X.fill();
      for (const s of this.tents) {
        const p = s.pts,
          n = p.length,
          g = X.createLinearGradient(p[0].x, p[0].y, p[n - 1].x, p[n - 1].y);
        g.addColorStop(0, rgba(s.pink ? pk : mix(hi, c, 0.5), 0.42));
        g.addColorStop(0.55, rgba(c, 0.15));
        g.addColorStop(1, rgba(c, 0));
        X.strokeStyle = g;
        X.lineWidth = Math.max(0.45, (s.w * R) / 150);
        X.beginPath();
        X.moveTo(p[0].x, p[0].y);
        for (let j = 1; j < n - 1; j++)
          X.quadraticCurveTo(p[j].x, p[j].y, (p[j].x + p[j + 1].x) / 2, (p[j].y + p[j + 1].y) / 2);
        X.lineTo(p[n - 1].x, p[n - 1].y);
        X.stroke();
      }
      for (const a of this.arms) this.ribbon(X, a, t);
      X.save();
      X.translate(this.x, this.y + b.oy);
      X.rotate(this.tilt);
      const top = (s) => {
        X.moveTo(-bw * s * mf, y0);
        X.bezierCurveTo(-bw * s * 1.03, -bh * s * 0.36, -bw * s * pkx, -bh * s * 0.96, 0, -bh * s * 0.96);
        X.bezierCurveTo(bw * s * pkx, -bh * s * 0.96, bw * s * 1.03, -bh * s * 0.36, bw * s * mf, y0);
      };
      const marg = (s) => {
        const n = 10,
          W2 = bw * s * mf;
        for (let i = 1; i <= n; i++) {
          const xe = W2 - (2 * W2 * i) / n,
            xc = W2 - (2 * W2 * (i - 0.5)) / n,
            ye = y0 - bh * 0.06 * (1 - (xe / W2) ** 2);
          X.quadraticCurveTo(xc, y0 + bh * (0.04 + 0.03 * b.fl), xe, ye);
        }
      };
      const rg = X.createRadialGradient(0, -bh * 0.32, 0, 0, -bh * 0.32, bw * 1.08);
      rg.addColorStop(0, rgba(mix(c, hi, 0.3), 0.13 + 0.05 * b.cc));
      rg.addColorStop(0.55, rgba(c, 0.13));
      rg.addColorStop(0.82, rgba(c, 0.26));
      rg.addColorStop(0.95, rgba(hi, 0.38));
      rg.addColorStop(1, rgba(hi, 0.44));
      X.beginPath();
      top(1);
      marg(1);
      X.closePath();
      X.fillStyle = rg;
      X.fill();
      const cg = X.createRadialGradient(0, y0 - bh * 0.14, 0, 0, y0 - bh * 0.14, bw * 0.58);
      cg.addColorStop(0, rgba(pk, 0.32));
      cg.addColorStop(0.5, rgba(pk, 0.1));
      cg.addColorStop(1, rgba(pk, 0));
      X.fillStyle = cg;
      X.beginPath();
      X.arc(0, y0 - bh * 0.14, bw * 0.58, 0, 7);
      X.fill();
      X.strokeStyle = rgba(hi, 0.075);
      X.lineWidth = 0.7;
      X.beginPath();
      for (let i = 0; i < 46; i++) {
        const u = (i / 45) * 2 - 1;
        X.moveTo(u * bw * 0.08, -bh * 0.9);
        X.quadraticCurveTo(u * bw * 0.98, -bh * 0.72, u * bw * mf * 0.97, y0 - bh * 0.03 * (1 - u * u));
      }
      X.stroke();
      X.save();
      X.translate(0, bh * 0.02);
      X.beginPath();
      top(0.8);
      X.restore();
      const ig = X.createLinearGradient(0, -bh * 0.6, 0, y0);
      ig.addColorStop(0, rgba(c, 0));
      ig.addColorStop(0.7, rgba(mix(c, hi, 0.4), 0.1));
      ig.addColorStop(1, rgba(hi, 0.2));
      X.fillStyle = ig;
      X.fill();
      X.strokeStyle = rgba(hi, 0.14);
      X.lineWidth = 1;
      X.stroke();
      X.beginPath();
      top(1);
      X.strokeStyle = rgba(c, 0.12);
      X.lineWidth = R * 0.05;
      X.stroke();
      X.strokeStyle = rgba(hi, 0.5);
      X.lineWidth = Math.max(0.8, R / 110);
      X.stroke();
      const sh = X.createRadialGradient(-bw * 0.18, -bh * 0.8, 0, -bw * 0.18, -bh * 0.8, bw * 0.55);
      sh.addColorStop(0, rgba(hi, 0.2 + 0.1 * this.pitch));
      sh.addColorStop(1, rgba(hi, 0));
      X.fillStyle = sh;
      X.beginPath();
      X.ellipse(-bw * 0.18, -bh * 0.8, bw * 0.55, bh * (0.16 + 0.08 * this.pitch), -0.08, 0, 7);
      X.fill();
      if (!this.hideSpeck) {
        X.fillStyle = rgba(hi, 0.4);
        X.beginPath();
        for (const [u, v, s] of this.speck) {
          const r = s * R * 0.007;
          X.moveTo(u * bw + r, v * bh);
          X.arc(u * bw, v * bh, r, 0, 7);
        }
        X.fill();
      }
      X.beginPath();
      X.moveTo(bw * mf, y0);
      marg(1);
      X.strokeStyle = rgba(c, 0.14);
      X.lineWidth = R * 0.08;
      X.stroke();
      X.strokeStyle = rgba(hi, 0.55);
      X.lineWidth = Math.max(1, R * 0.026);
      X.stroke();
      for (let i = 0; i <= 40; i++) {
        const s = i / 40,
          x = (-bw + 2 * bw * s) * mf,
          y = y0 - bh * 0.06 * (1 - (x / (bw * mf)) ** 2) + bh * 0.02,
          d = ((s - this.wave + 1.5) % 1) - 0.5,
          f = Math.exp((-d * d) / 0.003) * this.flash;
        X.fillStyle = rgba(f > 0.05 ? mix(hi, c, 0.3) : hi, 0.3 + f * 0.7);
        X.beginPath();
        X.arc(x, y, Math.max(0.7, R * 0.008) * (1 + f * 3), 0, 7);
        X.fill();
      }
      X.restore();
      X.globalAlpha = 1;
    }
  }

  /* ---------- the main jellyfish: it swims from section to section like the reference ---------- */
  const STAR = new Jelly(200, { style: "v", c: [40, 166, 244], a: 1, period: 2.4, sk: 0.0018, sd: 0.95, nT: 18 });
  STAR.sway = 0.12;
  let sAnch = [],
    lastT = 0;
  function starAnchors() {
    const top = (el) => el.getBoundingClientRect().top + scrollY - introLen,
      zones = items.filter((li) => li.classList.contains("zone")),
      last = items[items.length - 1],
      hd = $(".sec-head", route),
      gear = $("#gear"),
      con = $("#contact");
    const A = [{ y: H * 0.5, x: 0.64, yy: 0.4, r: 0.2, a: 1 }];
    const fe = $("#featured");
    A.push({ y: top(fe) + Math.min(fe.offsetHeight / 2, 300), x: 0.86, yy: 0.26, r: 0.14, a: 0.7 });
    A.push({ y: top(hd) + hd.offsetHeight / 2, x: 0.8, yy: 0.45, r: 0.19, a: 0.9 });
    const side = [
      [0.9, 0.5, 0.13, 0.55],
      [0.1, 0.5, 0.13, 0.55],
      [0.9, 0.45, 0.14, 0.58],
    ];
    zones.forEach((z, i) => {
      const s = side[i % 3];
      A.push({ y: top(z) + z.offsetHeight / 2, x: s[0], yy: s[1], r: s[2], a: s[3] });
    });
    A.push({ y: top(last) + last.offsetHeight / 2, x: 0.1, yy: 0.5, r: 0.12, a: 0.4 });
    A.push({ y: top(gear) + Math.min(gear.offsetHeight / 2, 260), x: 0.82, yy: 0.36, r: 0.17, a: 0.5 });
    A.push({ y: top(con) + Math.min(con.offsetHeight / 2, 280), x: 0.5, yy: 0.2, r: 0.11, a: 0.38 });
    A.sort((a, b) => a.y - b.y);
    sAnch = A;
  }
  function starTarget(t) {
    if (!sAnch.length) return { x: 0.64 * W, y: 0.4 * H, r: 0.2, a: 0.62 };
    const cy = SY + H * 0.5;
    let k = 0;
    while (k < sAnch.length - 1 && sAnch[k + 1].y <= cy) k++;
    const A = sAnch[k],
      B = sAnch[Math.min(k + 1, sAnch.length - 1)];
    let u = B === A ? 0 : (cy - A.y) / Math.max(1, B.y - A.y);
    u = Math.max(0, Math.min(1, u));
    const e = sm(0.18, 0.82, u);
    let x = (A.x + (B.x - A.x) * e) * W,
      y = (A.yy + (B.yy - A.yy) * e) * H;
    const r = A.r + (B.r - A.r) * e,
      a = A.a + (B.a - A.a) * e;
    if (!reduce) {
      x += Math.sin(t * 0.19) * W * 0.024 + Math.sin(t * 0.06) * W * 0.006;
      y += Math.sin(t * 0.38 + 1) * H * 0.014 + Math.sin(t * 0.05 + 1) * H * 0.01;
    }
    if (k === 0 && e < 0.05) {
      const dx = mx - x,
        dy = my - y,
        d = Math.hypot(dx, dy);
      if (mx > -900 && d < 320 && d > 1) {
        const p = 0;
        x += (dx / d) * p;
        y += (dy / d) * p;
      }
    }
    return { x, y, r, a };
  }

  /* ---------- light from the surface: soft shafts drawn once, then drifted and faded as the dive goes deeper ---------- */
  let rayCv = null,
    rayW = 0;
  function makeRays() {
    const w = Math.round(deep.width * 1.3),
      h = deep.height;
    rayCv = document.createElement("canvas");
    rayCv.width = w;
    rayCv.height = h;
    rayW = deep.width;
    const x = rayCv.getContext("2d");
    x.filter = "blur(" + Math.round(h * 0.02) + "px)";
    x.globalCompositeOperation = "lighter";
    const rs = [
      [0.12, 0.05, 0.11],
      [0.27, 0.09, 0.08],
      [0.42, 0.04, 0.12],
      [0.55, 0.11, 0.07],
      [0.7, 0.06, 0.11],
      [0.86, 0.08, 0.08],
      [1.02, 0.05, 0.09],
      [0.34, 0.02, 0.1],
      [0.78, 0.025, 0.09],
    ];
    for (const [cx, wd, al] of rs) {
      const x0 = cx * w,
        ww = wd * w,
        dx = -h * 0.32,
        g = x.createLinearGradient(x0, 0, x0 + dx, h);
      g.addColorStop(0, "rgba(130,220,240," + al + ")");
      g.addColorStop(0.55, "rgba(110,200,235," + al * 0.35 + ")");
      g.addColorStop(1, "rgba(110,200,235,0)");
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(x0, -10);
      x.lineTo(x0 + ww, -10);
      x.lineTo(x0 + ww * 2.2 + dx, h);
      x.lineTo(x0 - ww * 0.6 + dx, h);
      x.closePath();
      x.fill();
    }
  }
  function drawRays(t) {
    if (!rayCv || rayW !== deep.width) makeRays();
    const fade = Math.max(0, 1 - SY / (H * 3));
    if (fade <= 0) return;
    dctx.setTransform(1, 0, 0, 1, 0, 0);
    dctx.globalCompositeOperation = "lighter";
    dctx.globalAlpha = fade * (reduce ? 0.8 : 0.8 + 0.2 * Math.sin(t * 0.4));
    dctx.drawImage(rayCv, -(rayCv.width - deep.width) / 2 + (reduce ? 0 : Math.sin(t * 0.05) * deep.width * 0.04), 0);
    dctx.globalAlpha = 1;
    dctx.globalCompositeOperation = "source-over";
  }

  /* ---------- background jellyfish (rendered at half and quarter resolution, so they sit softly out of focus) ---------- */
  const bgDefs = [
    [null, 0.86, 0.97, 0.1, 0.42, 0.5, 1, [30, 120, 230]],
    [0.2, null, 0.1, 0.11, 0.5, 0.42, 1, [40, 140, 236]],
    [0.34, null, 0.9, 0.13, 0.6, 0.36, 0, [36, 150, 240]],
    [0.48, null, 0.08, 0.12, 0.55, 0.34, 0, [30, 130, 232]],
    [0.6, null, 0.92, 0.09, 0.45, 0.45, 1, [44, 150, 238]],
    [0.75, null, 0.12, 0.12, 0.6, 0.42, 1, [30, 124, 230]],
    [0.88, null, 0.86, 0.1, 0.5, 0.34, 0, [38, 146, 240]],
  ];
  const bgs = bgDefs.map(([f, hy, x, r, par, a, isFar, c]) => {
    const j = new Jelly(100, { style: "v", sk: 0.012, sd: 0.88, c, a, period: 2.5 + rnd() * 0.7, nT: 14 });
    j.f = f;
    j.hy0 = hy;
    j.x0 = x;
    j.r = r;
    j.par = par;
    j.isFar = !!isFar;
    j.ph2 = rnd() * 6;
    j.vis = false;
    return j;
  });
  function drawBg(t, dt) {
    const D = document.documentElement.scrollHeight,
      base = Math.max(W, 620);
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    fctx.clearRect(0, 0, far.width, far.height);
    dctx.setTransform(1, 0, 0, 1, 0, 0);
    dctx.clearRect(0, 0, deep.width, deep.height);
    drawRays(t);
    for (const j of bgs) {
      const R = j.r * base;
      j.tR = R;
      let y = j.hy0 != null ? H * j.hy0 - SY * j.par : H * 0.5 + (j.f * D - introLen - SY) * j.par;
      if (!reduce) y += Math.sin(t * 0.09 + j.ph2) * R * 0.3;
      const x = j.x0 * W + (reduce ? 0 : Math.sin(t * 0.06 + j.ph2) * W * 0.03);
      j.vis = y - R * 1.3 < H && y + R * 5.5 > 0;
      if (!j.vis) {
        j.was = false;
        continue;
      }
      if (!j.was || !j.init || Math.abs(y - j.y) > H * 0.6) {
        j.R = R;
        j.place(x, y);
        for (let k = 0; k < 60; k++) j.step(x, y, t - k * 0.03, false, 1 / 60);
      }
      j.was = true;
      j.tb = reduce ? 0 : Math.sin(t * 0.05 + j.ph2) * 0.22;
      j.tc = -0.025;
      j.step(x, y, t, !reduce, dt);
    }
    const st = starTarget(t);
    STAR.tR = st.r * base;
    STAR.ta = st.a;
    if (!STAR.init) {
      STAR.R = STAR.tR;
      STAR.a = st.a;
      STAR.place(st.x, st.y);
      for (let k = 0; k < 80; k++) STAR.step(st.x, st.y, t - k * 0.03, false, 1 / 60);
    }
    STAR.tb = reduce ? 0 : 0.2;
    STAR.tc = -0.02;
    STAR.step(st.x, st.y, t, !reduce, dt);
    fctx.setTransform(QF, 0, 0, QF, 0, 0);
    for (const j of bgs) if (j.vis && j.isFar) j.draw(fctx, t);
    dctx.setTransform(1, 0, 0, 1, 0, 0);
    dctx.globalCompositeOperation = "source-over";
    dctx.drawImage(far, 0, 0, deep.width, deep.height);
    dctx.setTransform(QD, 0, 0, QD, 0, 0);
    for (const j of bgs) if (j.vis && !j.isFar) j.draw(dctx, t);
  }

  /* ---------- water: specks, near bokeh, bubbles ---------- */
  function soft(r, a) {
    const o = document.createElement("canvas");
    o.width = o.height = r * 2;
    const X = o.getContext("2d"),
      g = X.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, "rgba(220,224,250," + a + ")");
    g.addColorStop(0.45, "rgba(200,206,245," + a * 0.4 + ")");
    g.addColorStop(1, "rgba(200,206,245,0)");
    X.fillStyle = g;
    X.fillRect(0, 0, r * 2, r * 2);
    return o;
  }
  const disc = soft(64, 0.5);
  const snow = Array.from({ length: matchMedia("(max-width:700px)").matches ? 55 : 110 }, () => ({
    x: rnd(),
    y: rnd(),
    z: 0.15 + rnd() * 0.85,
    r: 0.35 + rnd() * 1.1,
    s: rnd() * 9,
    b: 0,
  }));
  const near = Array.from({ length: 12 }, () => ({
    x: rnd(),
    y: rnd(),
    r: 8 + rnd() * 30,
    a: 0.03 + rnd() * 0.06,
    s: rnd() * 9,
  }));
  let mx = -999,
    my = -999;
  addEventListener(
    "pointermove",
    (e) => {
      mx = e.clientX;
      my = e.clientY;
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", () => {
    mx = my = -999;
  });
  function drawSnow(t) {
    ctx.globalCompositeOperation = "lighter";
    const span = H + 40;
    for (const p of snow) {
      let y = (p.y * span * 4 - SY * p.z * 0.4 + (reduce ? 0 : t * 5 * p.z)) % span;
      if (y < 0) y += span;
      y -= 20;
      const x = p.x * W + (reduce ? 0 : Math.sin(t * 0.3 + p.s) * 8 * p.z);
      const d = Math.hypot(x - mx, y - my);
      p.b = d < 130 ? Math.min(0.35, p.b + 0.02) : p.b * 0.97;
      ctx.fillStyle =
        p.b > 0.05
          ? rgba(mix([200, 205, 240], col, 0.5), 0.1 + 0.25 * p.z + p.b * 0.45)
          : rgba([200, 205, 240], 0.05 + 0.22 * p.z);
      ctx.beginPath();
      ctx.arc(x, y, p.r * (1 + p.b), 0, 7);
      ctx.fill();
    }
  }
  function drawNear(t) {
    ctx.globalCompositeOperation = "lighter";
    const span = H + 160;
    for (const p of near) {
      let y = (p.y * span * 3 - SY * 1.35 + (reduce ? 0 : t * 9)) % span;
      if (y < 0) y += span;
      y -= 80;
      const x = p.x * W + (reduce ? 0 : Math.sin(t * 0.2 + p.s) * 20);
      ctx.globalAlpha = p.a;
      ctx.drawImage(disc, x - p.r, y - p.r, p.r * 2, p.r * 2);
    }
    ctx.globalAlpha = 1;
  }
  const bubbles = [];
  function spawn(x, y, n) {
    for (let i = 0; i < n; i++)
      bubbles.push({
        x: x + (rnd() - 0.5) * 24,
        y: y + (rnd() - 0.5) * 10,
        r: 1.5 + rnd() * 5,
        vy: -(0.5 + rnd() * 1.3),
        ph: rnd() * 6,
        life: 1,
      });
  }
  function drawBubbles(t) {
    ctx.globalCompositeOperation = "source-over";
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.y += b.vy;
      b.vy *= 1.012;
      b.x += Math.sin(t * 4 + b.ph) * 0.45;
      b.life -= 0.007;
      if (b.life <= 0 || b.y < -20) {
        bubbles.splice(i, 1);
        continue;
      }
      const g = ctx.createRadialGradient(b.x, b.y, b.r * 0.6, b.x, b.y, b.r);
      g.addColorStop(0, "rgba(200,210,245,0)");
      g.addColorStop(1, rgba([210, 218, 248], 0.45 * b.life));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, 7);
      ctx.fill();
      ctx.fillStyle = rgba([255, 255, 255], 0.55 * b.life);
      ctx.beginPath();
      ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.22, 0, 7);
      ctx.fill();
    }
  }

  /* ---------- the guide jellyfish on the trail ---------- */
  const J = new Jelly(44, { style: "v", period: 2.3, sk: 0.005, sd: 0.91 });
  const route = $("#dive"),
    grid = $("#grid"),
    mp = $("#mp"),
    spot2 = $("#spot2");
  const items = $$("#grid > li");
  const STEP = 5;
  let len = 0,
    ys = [],
    P2 = null,
    nodes = [],
    pathEnd = 0,
    trailL = 0,
    narrow = false,
    anchors = [],
    ready = false;
  function lenAtY(y) {
    let lo = 0,
      hi = ys.length - 1;
    if (hi < 0) return 0;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (ys[m] < y) lo = m + 1;
      else hi = m;
    }
    return Math.min(len, lo * STEP);
  }
  (function stagger() {
    let r = 1,
      run = 0,
      last = 0;
    for (const li of items) {
      if (li.classList.contains("zone")) {
        if (run) r = last + 2;
        li.style.setProperty("--r", r + " / span 1");
        r += 1;
        run = 0;
      } else {
        const s = r + run;
        li.style.setProperty("--r", s + " / span 2");
        last = s;
        run++;
      }
    }
  })();
  function layout() {
    introLayout();
    narrow = narrowMq.matches;
    const rr = route.getBoundingClientRect(),
      gr = grid.getBoundingClientRect();
    const cx = narrow ? gr.left - rr.left + 20 : gr.left - rr.left + gr.width / 2,
      A = narrow ? 5 : Math.min(30, gr.width * 0.025 + 6);
    const hd = $(".sec-head", route).getBoundingClientRect(),
      pts = [[cx, hd.bottom - rr.top + 24]],
      old = nodes;
    nodes = [];
    let k = 0;
    for (const li of items) {
      const r = li.getBoundingClientRect();
      if (li.classList.contains("zone")) {
        pts.push([cx, r.top - rr.top + r.height / 2]);
        continue;
      }
      const y = r.top - rr.top + (narrow ? 30 : 38),
        isL = li.classList.contains("L"),
        x = narrow ? cx + (k % 2 ? A : -A) : cx + (isL ? -A : A),
        prev = old[k];
      pts.push([x, y]);
      nodes.push({
        x,
        y,
        i: k,
        ex: narrow ? r.left - rr.left : isL ? r.right - rr.left : r.left - rr.left,
        el: li,
        c: hex2rgb(getComputedStyle(li).getPropertyValue("--c")),
        k: prev ? prev.k : 0,
        on: prev ? prev.on : false,
      });
      k++;
    }
    pathEnd = pts[pts.length - 1][1] + 70;
    pts.push([cx, pathEnd]);
    let d = "M" + pts[0][0].toFixed(1) + "," + pts[0][1].toFixed(1);
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1],
        [x1, y1] = pts[i],
        m = ((y0 + y1) / 2).toFixed(1);
      d += " C" + x0.toFixed(1) + "," + m + " " + x1.toFixed(1) + "," + m + " " + x1.toFixed(1) + "," + y1.toFixed(1);
    }
    mp.setAttribute("d", d);
    P2 = new Path2D(d);
    len = mp.getTotalLength();
    ys = [];
    for (let l = 0; l <= len; l += STEP) ys.push(mp.getPointAtLength(l).y);
    nodes.forEach((n) => (n.l = lenAtY(n.y)));
    anchors = $$("[data-depth]")
      .map((el) => [el.getBoundingClientRect().top + scrollY, +el.dataset.depth])
      .sort((a, b) => a[0] - b[0]);
    starAnchors();
    chipLayout();
    ready = true;
  }

  function target() {
    const c = H * 0.55,
      rr = route.getBoundingClientRect();
    if (!len) return { x: W * 0.5, y: H * 2, R: 44, m: 1 };
    if (c - rr.top <= pathEnd) {
      const p = mp.getPointAtLength(lenAtY(c - rr.top));
      return { x: rr.left + p.x, y: rr.top + p.y, R: narrow ? 22 : 44, m: 1 };
    }
    const s = spot2.getBoundingClientRect();
    return {
      x: s.left + s.width / 2,
      y: Math.min(H - 170, Math.max(150, s.top + s.height * 0.3)),
      R: Math.max(50, Math.min(118, s.width * 0.3)),
      m: 2,
    };
  }

  function drawRoute(m) {
    if (!P2) return;
    const rr = route.getBoundingClientRect();
    if (rr.bottom < -60 || rr.top > H + 60) return;
    const tl = m === 2 ? len : Math.max(0, Math.min(len, lenAtY(J.y - rr.top)));
    trailL += (tl - trailL) * 0.2;
    ctx.save();
    ctx.translate(rr.left, rr.top);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.setLineDash([]);
    ctx.strokeStyle = rgba(col, 0.035);
    ctx.lineWidth = 9;
    ctx.stroke(P2);
    ctx.strokeStyle = "rgba(200,205,240,.12)";
    ctx.lineWidth = 1;
    ctx.stroke(P2);
    if (trailL > 1) {
      ctx.setLineDash([trailL, len + 100]);
      ctx.strokeStyle = rgba(col, 0.09);
      ctx.lineWidth = 7;
      ctx.stroke(P2);
      ctx.strokeStyle = rgba(mix(HI, col, 0.3), 0.55);
      ctx.lineWidth = 1.3;
      ctx.stroke(P2);
      ctx.setLineDash([]);
    }
    for (const n of nodes) {
      const on = trailL >= n.l - 4;
      n.k += ((on ? 1 : 0) - n.k) * 0.06;
      if (on !== n.on) {
        n.on = on;
        n.el.classList.toggle("lit", on);
        if (on && ready) Sound.chime(n.i);
      }
      if (n.y + rr.top < -80 || n.y + rr.top > H + 80) continue;
      ctx.strokeStyle = rgba(n.c, 0.06 + 0.18 * n.k);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(n.x, n.y);
      ctx.lineTo(n.ex, n.y);
      ctx.stroke();
      const r = 12 + n.k * 10,
        g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r * 2);
      g.addColorStop(0, rgba(n.c, 0.24 + 0.28 * n.k));
      g.addColorStop(0.3, rgba(n.c, 0.07 + 0.1 * n.k));
      g.addColorStop(1, rgba(n.c, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r * 2, 0, 7);
      ctx.fill();
      ctx.fillStyle = rgba(HI, 0.4 + 0.5 * n.k);
      ctx.beginPath();
      ctx.arc(n.x, n.y, 2.2 + n.k * 1.3, 0, 7);
      ctx.fill();
      ctx.strokeStyle = rgba(n.c, 0.18 + 0.35 * n.k);
      ctx.beginPath();
      ctx.arc(n.x, n.y, 6 + n.k * 2.5, 0, 7);
      ctx.stroke();
    }
    ctx.restore();
  }

  const gd = $("#gd"),
    gz = $("#gz"),
    gLinks = $$("#gidx a"),
    gTargets = gLinks.map((a) => (a.dataset.go === "top" ? null : $(a.getAttribute("href"))));
  let gdT = "",
    gzT = "",
    gOn = -1;
  function gauge() {
    if (anchors.length < 2) return;
    const y = scrollY + H * 0.5;
    let d = anchors[0][1];
    for (let i = 1; i < anchors.length; i++) {
      const [a0, d0] = anchors[i - 1],
        [a1, d1] = anchors[i];
      if (y <= a0) {
        d = d0;
        break;
      }
      if (y <= a1) {
        d = d0 + ((d1 - d0) * (y - a0)) / Math.max(1, a1 - a0);
        break;
      }
      d = d1;
    }
    const z = d < 200 ? "Sunlight zone" : d < 1000 ? "Twilight zone" : d < 4000 ? "Midnight zone" : "The abyss",
      txt = Math.round(d).toLocaleString("en-IN") + " m";
    if (txt !== gdT) {
      gdT = txt;
      gd.textContent = txt;
    }
    if (z !== gzT) {
      gzT = z;
      gz.textContent = z;
    }
    let on = 0;
    gTargets.forEach((el, i) => {
      if (el && el.getBoundingClientRect().top <= H * 0.5) on = i;
    });
    if (scrollY < introLen * 0.9) on = 0;
    if (on !== gOn) {
      gOn = on;
      gLinks.forEach((a, i) => {
        a.classList.toggle("on", i === on);
        if (i === on) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }
  }

  function startle(j, x, y) {
    tIdx = (tIdx + 1) % TINTS.length;
    colT = TINTS[tIdx][1].slice();
    root.style.setProperty("--acc", TINTS[tIdx][0]);
    j.boost = 0.25;
    j.flash = 0.6;
    if (!reduce) j.sqv = (j.sqv || 0) - 0.09;
    j.wave = 0;
    Sound.startle();
    if (!reduce) spawn(x, y, 10);
  }
  function hit(x, y) {
    let best = null,
      bd = 1e9;
    for (const j of [J, STAR].concat(bgs)) {
      if (j !== J && j !== STAR && !j.vis) continue;
      const b = j.shape(),
        d = Math.hypot(x - j.x, y - (j.y + (b.yr != null ? b.yr - b.bh * 0.5 : -b.bh * 0.35))) / j.R;
      if (d < 1.15 && d < bd) {
        bd = d;
        best = j;
      }
    }
    return best;
  }
  $("#tapBtn").addEventListener("click", () => startle(STAR, STAR.x, STAR.y));
  addEventListener("click", (e) => {
    if (e.target.closest("a,button,input,label,summary,code")) return;
    if (e.target.closest("#intro")) {
      diveIn();
      return;
    }
    const j = hit(e.clientX, e.clientY);
    if (j) startle(j, e.clientX, e.clientY);
    else {
      if (!reduce) spawn(e.clientX, e.clientY, 7);
      Sound.bubble(4, 0.8);
    }
  });
  for (const b of $$("[data-copy]"))
    b.addEventListener("click", async () => {
      const old = b.textContent;
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        b.textContent = "Copied!";
      } catch {
        b.textContent = "Select it to copy";
      }
      setTimeout(() => (b.textContent = old), 1600);
    });

  /* film grain */
  (function () {
    const g = document.createElement("canvas");
    g.width = g.height = 180;
    const X = g.getContext("2d"),
      im = X.createImageData(180, 180);
    for (let i = 0; i < im.data.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
      im.data[i + 3] = (Math.random() * 34) | 0;
    }
    X.putImageData(im, 0, 0);
    $(".grain").style.backgroundImage = "url(" + g.toDataURL() + ")";
  })();

  /* seafloor fans */
  (function fans() {
    const fg = $("#fans"),
      gl = $("#glints");
    let out = [],
      tips = [];
    function br(x, y, a, l, d) {
      const x2 = x + Math.cos(a) * l,
        y2 = y + Math.sin(a) * l,
        cx = (x + x2) / 2 + Math.cos(a + 1.57) * l * 0.12,
        cy = (y + y2) / 2 + Math.sin(a + 1.57) * l * 0.12;
      out.push([
        d,
        "M" +
          x.toFixed(1) +
          " " +
          y.toFixed(1) +
          " Q" +
          cx.toFixed(1) +
          " " +
          cy.toFixed(1) +
          " " +
          x2.toFixed(1) +
          " " +
          y2.toFixed(1),
      ]);
      if (d >= 6) {
        tips.push([x2, y2]);
        return;
      }
      const n = d === 0 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const sp = d === 0 ? 0.62 : 0.34;
        let na = a + (i - (n - 1) / 2) * sp + (rnd() - 0.5) * 0.18;
        na += (-1.5708 - na) * 0.18;
        br(x2, y2, na, l * (0.8 + rnd() * 0.1), d + 1);
      }
    }
    [
      [170, 184, 16, 30],
      [400, 172, 12, 24],
      [1060, 166, 17, 32],
      [1310, 176, 13, 26],
      [760, 196, 10, 20],
    ].forEach(([x, y, st, l]) => {
      out.push([0, "M" + x + " " + y + " L" + x + " " + (y - st)]);
      br(x, y - st, -1.5708 + (rnd() - 0.5) * 0.15, l, 0);
    });
    const by = [[], [], [], [], [], [], []];
    out.forEach(([d, p]) => by[d].push(p));
    fg.innerHTML = by
      .map(
        (ps, d) =>
          '<path d="' +
          ps.join(" ") +
          '" fill="none" stroke="rgba(150,155,215,' +
          (0.2 - d * 0.02).toFixed(2) +
          ')" stroke-width="' +
          (3.2 - d * 0.42).toFixed(2) +
          '" stroke-linecap="round"/>',
      )
      .join("");
    gl.innerHTML = tips
      .filter((_, i) => i % 3 === 0)
      .map(
        ([x, y], i) =>
          '<circle class="gl" cx="' +
          x.toFixed(1) +
          '" cy="' +
          y.toFixed(1) +
          '" r="1.8" fill="#c9cbef" style="--d:' +
          (-(i * 0.37) % 3.6).toFixed(2) +
          's"/>',
      )
      .join("");
  })();

  /* ---------- intro: swim through the jellyfish ---------- */
  const intro = $("#intro"),
    run = $("#run"),
    heroEl = $("#top"),
    icv = $("#introCv"),
    ix = icv.getContext("2d"),
    iName = $("#iName"),
    iHint = $("#diveIn"),
    iUi = $$(".i-top,.i-btns");
  let introLen = 0,
    SY = 0,
    pS = -1,
    lastQ = -1,
    through = false,
    IDPR = 1,
    pulsedAt = 0,
    wasLow = true;
  const sm = (a, b, x) => {
    x = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  const IJC = [40, 166, 244],
    IJ = new Jelly(100, { style: "v", c: IJC, a: 1, period: 2.4, nT: 20, sk: 0.008, sd: 0.92 });
  const flow = Array.from({ length: 150 }, () => ({
    x: Math.random() * 2 - 1,
    y: Math.random() * 2 - 1,
    z: 0.05 + Math.random(),
  }));
  function introLayout() {
    if (reduce) {
      introLen = 0;
      intro.classList.add("gone");
      run.style.height = "";
      return;
    }
    introLen = Math.round(H * 1.8);
    const want = heroEl.offsetHeight + introLen + "px";
    if (run.style.height !== want) run.style.height = want;
    IDPR = Math.min(window.devicePixelRatio || 1, 1.25);
    icv.width = Math.round(W * IDPR);
    icv.height = Math.round(H * IDPR);
  }
  function diveIn() {
    scrollTo({ top: introLen + 2, behavior: reduce ? "auto" : "smooth" });
  }
  $("#skipIntro").addEventListener("click", () => scrollTo({ top: introLen + 2, behavior: "auto" }));
  iHint.addEventListener("click", diveIn);
  function introFrame(t, dt) {
    if (reduce || !introLen) return;
    const p = Math.max(0, Math.min(1, scrollY / introLen));
    if (pS < 0) pS = p;
    pS += (p - pS) * 0.12;
    if (Math.abs(p - pS) < 0.0004) pS = p;
    const q = pS,
      dq = lastQ < 0 ? 0 : Math.abs(q - lastQ);
    lastQ = q;
    if (q > 0.8 && !through) {
      through = true;
      Sound.whoosh(1);
    } else if (q < 0.7 && through) {
      through = false;
      Sound.whoosh(-1);
    }
    if (q >= 0.999) {
      if (!intro.classList.contains("gone")) intro.classList.add("gone");
      return;
    }
    if (intro.classList.contains("gone")) intro.classList.remove("gone");
    /* every bit of scrolling drives a pulse: about seven beats across the whole intro */
    if (!IJ.init) {
      IJ.place(0, 0);
      for (let k = 0; k < 90; k++) IJ.step(0, 0, t - k * 0.03, false, 1 / 60);
    }
    IJ.cyc = (IJ.cyc + dq * 1.8) % 1;
    IJ.bobK = 0.18 * (1 - sm(0.05, 0.3, Math.pow(sm(0.04, 0.92, q), 1.7)));
    IJ.tb = 0;
    IJ.tc = -0.012;
    IJ.step(0, 0, t, true, dt);
    if (IJ.cc < 0.12) wasLow = true;
    else if (IJ.cc > 0.55 && wasLow) {
      wasLow = false;
      if (t - pulsedAt > 0.35) {
        pulsedAt = t;
        Sound.thump();
      }
    }
    /* zoom: from the whole animal in view to the middle of its bell, then through it */
    const e = Math.pow(sm(0.04, 0.92, q), 1.7),
      S0 = Math.min(W, H) * 0.0016,
      S1 = Math.max(W, H) * 0.075,
      S = S0 * Math.exp(Math.log(S1 / S0) * e);
    const fx = 0,
      fy = 120 + (-40 - 120) * sm(0, 0.16, e),
      cx = W / 2,
      cy = H * (0.4 + 0.1 * sm(0, 0.3, e));
    const bgA = 1 - sm(0.7, 0.95, q);
    IJ.a = 1 - sm(0.5, 0.76, q);
    IJ.hideSpeck = S > S0 * 5;
    ix.setTransform(IDPR, 0, 0, IDPR, 0, 0);
    ix.clearRect(0, 0, W, H);
    if (bgA > 0) {
      const g = ix.createRadialGradient(W * 0.5, H * 0.38, 0, W * 0.5, H * 0.45, Math.max(W, H) * 0.8);
      g.addColorStop(0, "rgba(34,40,92," + bgA.toFixed(3) + ")");
      g.addColorStop(0.45, "rgba(13,16,38," + bgA.toFixed(3) + ")");
      g.addColorStop(1, "rgba(4,5,12," + bgA.toFixed(3) + ")");
      ix.fillStyle = g;
      ix.fillRect(0, 0, W, H);
    }
    /* water specks streaming past: the faster you scroll, the faster you swim */
    const spd = reduce ? 0 : 0.05 * dt + dq * 2.6;
    ix.globalCompositeOperation = "lighter";
    for (const f of flow) {
      f.z -= spd;
      if (f.z < 0.04) {
        f.z = 1;
        f.x = Math.random() * 2 - 1;
        f.y = Math.random() * 2 - 1;
      }
      const k = 1 / f.z,
        sx = cx + f.x * k * W * 0.22,
        sy = cy + f.y * k * H * 0.22;
      if (sx < -20 || sx > W + 20 || sy < -20 || sy > H + 20) {
        f.z = 0.9 + Math.random() * 0.1;
        continue;
      }
      const near = Math.max(0, 1 - f.z);
      if (near < 0.02) continue;
      ix.fillStyle = "rgba(205,210,245," + Math.min(0.75, near * 0.7).toFixed(3) + ")";
      ix.beginPath();
      ix.arc(sx, sy, 0.3 + near * 2.4, 0, 7);
      ix.fill();
    }
    ix.globalCompositeOperation = "source-over";
    ix.setTransform(IDPR * S, 0, 0, IDPR * S, IDPR * (cx - fx * S), IDPR * (cy - fy * S));
    IJ.draw(ix, t);
    ix.setTransform(IDPR, 0, 0, IDPR, 0, 0);
    const nh = iName.offsetHeight,
      nk = sm(0.02, 0.3, q);
    iName.style.transform =
      "translateY(" + (H * 0.7 - nh / 2 - nk * H * 0.05).toFixed(1) + "px) scale(" + (1 + nk * 0.35).toFixed(3) + ")";
    iName.style.opacity = (1 - nk).toFixed(3);
    iHint.style.opacity = (1 - sm(0, 0.08, q)).toFixed(3);
    iUi.forEach((el) => (el.style.opacity = (1 - sm(0.45, 0.7, q)).toFixed(3)));
    intro.style.opacity = (1 - sm(0.94, 1, q)).toFixed(3);
  }

  /* ---------- borrowed from the reference: fanned deck, reveals, drifting chips, hero title parallax ---------- */
  for (const a of $$('a[href="#top"]'))
    a.addEventListener("click", (e) => {
      e.preventDefault();
      scrollTo({ top: introLen + 2, behavior: reduce ? "auto" : "smooth" });
    });
  const deck = $("#deck"),
    fcs = $$(".fc", deck),
    FAN = [
      [-13, -2, 30],
      [-6.5, -1, 7],
      [0, 0, 0],
      [6.5, 1, 7],
      [13, 2, 30],
    ],
    PILE = [-4, 3, -1, 2, -3];
  let fanKey = "";
  function fan() {
    if (narrowMq.matches) {
      if (fanKey !== "n") {
        fanKey = "n";
        fcs.forEach((c) => {
          c.style.removeProperty("--tx");
          c.style.removeProperty("--ty");
          c.style.removeProperty("--rot");
        });
      }
      return;
    }
    const r = deck.getBoundingClientRect();
    if (r.bottom < -80 || r.top > H + 80) return;
    const s0 = Math.max(0, Math.min(1, (H * 0.92 - r.top) / (H * 0.55))),
      s = reduce ? 1 : s0 * s0 * (3 - 2 * s0),
      dx = Math.min(192, (r.width - 300) / 4),
      key = s.toFixed(3) + "|" + dx.toFixed(0);
    if (key === fanKey) return;
    fanKey = key;
    fcs.forEach((c, i) => {
      const [a, k, y] = FAN[i];
      c.style.setProperty("--tx", (k * dx * s).toFixed(1) + "px");
      c.style.setProperty("--ty", (y * s + (1 - s) * 10).toFixed(1) + "px");
      c.style.setProperty("--rot", (a * s + (1 - s) * PILE[i]).toFixed(2) + "deg");
    });
  }
  const nameEl = $(".name"),
    heroIn = $(".hero-in");
  function heroPar() {
    if (reduce) return;
    const k = Math.min(1, SY / (H * 0.9));
    nameEl.style.transform =
      k > 0 ? "translateY(" + (-SY * 0.22).toFixed(1) + "px) scale(" + (1 - k * 0.08).toFixed(3) + ")" : "";
    nameEl.style.transformOrigin = "0 100%";
    heroIn.style.opacity = (1 - k * 0.55).toFixed(3);
  }
  const chips = $$("#gear .tags li"),
    gearEl = $("#gear");
  let chipBase = [];
  function chipLayout() {
    const g = gearEl.getBoundingClientRect();
    chipBase = chips.map((c, i) => {
      const r = c.getBoundingClientRect();
      return {
        x: r.left - g.left + r.width / 2 - (c._ox || 0),
        y: r.top - g.top + r.height / 2 - (c._oy || 0),
        ph: i * 1.7,
        ox: 0,
        oy: 0,
      };
    });
  }
  function chipFrame(t) {
    if (reduce || !chipBase.length) return;
    const g = gearEl.getBoundingClientRect();
    if (g.bottom < 0 || g.top > H) return;
    chips.forEach((c, i) => {
      const b = chipBase[i];
      let tx = Math.sin(t * 0.7 + b.ph) * 3,
        ty = Math.cos(t * 0.55 + b.ph * 1.3) * 4;
      const dx = g.left + b.x - mx,
        dy = g.top + b.y - my,
        d = Math.hypot(dx, dy);
      if (mx > -900 && d < 110 && d > 1) {
        const f = (1 - d / 110) * 16;
        tx += (dx / d) * f;
        ty += (dy / d) * f;
      }
      b.ox += (tx - b.ox) * 0.15;
      b.oy += (ty - b.oy) * 0.15;
      c._ox = b.ox;
      c._oy = b.oy;
      c.style.transform = "translate(" + b.ox.toFixed(1) + "px," + b.oy.toFixed(1) + "px)";
    });
  }
  (function reveal() {
    const els = $$(".sec-head h2,.sec-head p,.card,.rack,.contact h2,.contact .lead,.fc .fb");
    if (reduce || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es)
          if (e.isIntersecting) {
            e.target.classList.remove("rv-wait");
            io.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((el) => {
      el.classList.add("rv");
      if (el.getBoundingClientRect().top > innerHeight + introLen) {
        el.classList.add("rv-wait");
        io.observe(el);
      }
    });
  })();

  /* ---------- every jellyfish in real 3D (WebGL through three.js) ----------
   A natural, photographic look, written from scratch: a clear, faintly milky bell with fine warts, radial grooves and
   muscle rings, scalloped lappets, frilly mauve gonads seen through it, four long ruffled oral arms, and a few dozen
   thin tentacles of different thickness, lit softly from above with only a faint halo.
   The 2D simulation still moves each jellyfish; this only renders it. One offscreen WebGL canvas draws each animal in turn
   and the picture is copied into whichever 2D layer that jellyfish belongs to (intro, deep background, page), so layering,
   size and softness stay as they were. Until three.js has loaded, or where WebGL is unavailable, the 2D drawing is used. */
  const G = { on: false, tried: false },
    CAP = 2048;
  function initGL() {
    if (G.tried) return;
    G.tried = true;
    import("three")
      .then((T) => {
        try {
          buildGL(T);
        } catch {
          G.on = false;
        }
      })
      .catch(() => {
        G.on = false;
      });
  }
  function markings() {
    /* the bell's surface: u runs around the bell, v from the top (0) to the rim (1).
   Milky clouding, sixteen faint radial grooves, fine muscle rings near the margin, and many small warts */
    let sd = 11;
    const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      cv = () => {
        const c = document.createElement("canvas");
        c.width = 1024;
        c.height = 512;
        return c;
      };
    const P = cv(),
      p = P.getContext("2d");
    for (let i = 0; i < 30; i++) {
      const x = rn() * 1024,
        y = (0.05 + rn() * 0.85) * 512,
        r = 50 + rn() * 120;
      for (const dx of [-1024, 0, 1024]) {
        const gr = p.createRadialGradient(x + dx, y, 0, x + dx, y, r);
        gr.addColorStop(0, "rgba(232,240,255," + (0.05 + rn() * 0.08).toFixed(3) + ")");
        gr.addColorStop(1, "rgba(232,240,255,0)");
        p.fillStyle = gr;
        p.fillRect(x + dx - r, y - r, r * 2, r * 2);
      }
    }
    let gr = p.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "rgba(235,242,255,.12)");
    gr.addColorStop(0.35, "rgba(235,242,255,.02)");
    gr.addColorStop(0.85, "rgba(235,242,255,.03)");
    gr.addColorStop(1, "rgba(240,246,255,.14)");
    p.fillStyle = gr;
    p.fillRect(0, 0, 1024, 512);
    for (let k = 0; k < 16; k++) {
      const x = k * 64 + 32;
      for (const dx of [-1024, 0, 1024]) {
        const g2 = p.createLinearGradient(x + dx - 14, 0, x + dx + 14, 0);
        g2.addColorStop(0, "rgba(230,240,255,0)");
        g2.addColorStop(0.5, "rgba(230,240,255,.07)");
        g2.addColorStop(1, "rgba(230,240,255,0)");
        p.fillStyle = g2;
        p.fillRect(x + dx - 14, 40, 28, 460);
      }
    }
    const D = cv(),
      d = D.getContext("2d");
    d.lineCap = "round";
    for (let k = 0; k < 16; k++) {
      const u0 = k * 64 + 32;
      d.beginPath();
      for (let y = 36; y <= 500; y += 8) {
        const x = u0 + Math.sin(y * 0.021 + k * 1.3) * 2.5;
        if (y === 36) d.moveTo(x, y);
        else d.lineTo(x, y);
      }
      d.strokeStyle = "rgba(236,244,255," + (0.1 + rn() * 0.06).toFixed(3) + ")";
      d.lineWidth = 1.1;
      d.stroke();
    }
    for (let y = 392; y <= 496; y += 4.5) {
      d.beginPath();
      d.moveTo(0, y);
      for (let x = 0; x <= 1024; x += 16) d.lineTo(x, y + Math.sin(x * 0.024 + y) * 1.2);
      d.strokeStyle = "rgba(232,242,255," + (0.035 + ((y - 392) / 104) * 0.05).toFixed(3) + ")";
      d.lineWidth = 0.9;
      d.stroke();
    }
    for (let i = 0; i < 1400; i++) {
      const y = Math.pow(rn(), 1.5) * 0.9 * 512,
        x = rn() * 1024,
        r = 0.6 + rn() * 1.7,
        pk = rn() < 0.45;
      d.fillStyle = pk
        ? "rgba(232,186,232," + (0.16 + rn() * 0.26).toFixed(3) + ")"
        : "rgba(244,248,255," + (0.14 + rn() * 0.3).toFixed(3) + ")";
      d.beginPath();
      d.arc(x, y, r, 0, 7);
      d.fill();
    }
    const B = cv(),
      b = B.getContext("2d");
    b.filter = "blur(9px)";
    b.drawImage(P, 0, 0);
    b.filter = "blur(.7px)";
    b.drawImage(D, 0, 0);
    return B;
  }
  function buildGL(T) {
    if (!T) return;
    const cv = document.createElement("canvas");
    cv.width = cv.height = 512;
    let r;
    try {
      r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, premultipliedAlpha: true });
    } catch {
      return;
    }
    if (!r.getContext()) return;
    r.setPixelRatio(1);
    r.setClearColor(0, 0);
    r.setScissorTest(true);
    G.T = T;
    G.r = r;
    G.cv = cv;
    G.cam = new T.OrthographicCamera(-1, 1, 1, -1, -5000, 5000);
    G.cam.position.z = 1000;
    G.tex = new T.CanvasTexture(markings());
    G.tex.flipY = false;
    G.tex.wrapS = T.RepeatWrapping;
    G.tex.anisotropy = 4;
    const vs =
      "varying vec3 vN;varying float vY;varying vec2 vU;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vY=position.y;vU=uv;gl_Position=projectionMatrix*mv;}";
    /* soft light from above: a wide dull sheen plus a small wet glint, light scattered in the thin edges, no neon */
    const fs =
      "uniform vec3 cD,cM,cL,cR;uniform float uA,uTop,uBot,uSpec,uFr,aLo,aHi,uFl,uPat,uEnv;uniform sampler2D uTex;varying vec3 vN;varying float vY;varying vec2 vU;" +
      "void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=vec3(0.,0.,1.);float nv=abs(dot(N,V)),fr=pow(1.-nv,2.2);" +
      "vec3 L=normalize(vec3(-.3,.9,.35));float d=dot(N,L)*.5+.5;float h=clamp((vY-uBot)/(uTop-uBot),0.,1.);" +
      "vec3 c=mix(cD,cM,d*d);c=mix(c,cL,h*h*.45);vec4 m=uPat>0.?texture2D(uTex,vU):vec4(0.);c=mix(c,m.rgb,clamp(m.a*uPat*1.6,0.,1.));c=mix(c,cR,clamp(fr*uFr+uFl,0.,1.));" +
      "vec3 H=normalize(L+V);float nh=max(dot(N,H),0.);c+=(pow(nh,9.)*.3+pow(nh,70.))*uSpec;" +
      "vec3 Rf=reflect(-V,N);float e=uEnv*(smoothstep(.55,.9,Rf.y)*smoothstep(.7,.15,abs(Rf.x))*.8+pow(nh,200.)*1.2);c+=e;" +
      "float a=(mix(aLo,aHi,fr)+m.a*.5*uPat+e*.5+pow(nh,70.)*uSpec*.6)*uA;gl_FragColor=vec4(c,clamp(a,0.,1.));}";
    const mat = (o) => {
      const M = new T.ShaderMaterial({
        vertexShader: vs,
        fragmentShader: fs,
        transparent: true,
        depthWrite: false,
        side: o.side,
        uniforms: {
          uTex: { value: G.tex },
          uPat: { value: o.pat || 0 },
          uEnv: { value: o.env || 0 },
          cD: { value: new T.Color() },
          cM: { value: new T.Color() },
          cL: { value: new T.Color() },
          cR: { value: new T.Color() },
          uA: { value: 1 },
          uTop: { value: 1 },
          uBot: { value: 0 },
          uSpec: { value: o.spec },
          uFr: { value: o.fr },
          aLo: { value: o.lo },
          aHi: { value: o.hi },
          uFl: { value: 0 },
        },
      });
      M.pal = o.pal || 0;
      return M;
    };
    G.M = {
      o: mat({ spec: 0.22, fr: 0.75, lo: 0.07, hi: 0.62, pat: 0.9, side: T.FrontSide }),
      b: mat({ spec: 0.08, fr: 0.6, lo: 0.04, hi: 0.34, pat: 0.45, side: T.BackSide }),
      i: mat({ spec: 0.08, fr: 0.6, lo: 0.02, hi: 0.2, pat: 0.3, side: T.DoubleSide }),
      core: mat({ spec: 0.1, fr: 0.5, lo: 0.04, hi: 0.18, side: T.DoubleSide, pal: 3 }),
      g: mat({ spec: 0.3, fr: 0.5, lo: 0, hi: 0.12, env: 0.16, side: T.FrontSide }),
      gb: mat({ spec: 0.1, fr: 0.5, lo: 0, hi: 0.08, env: 0.06, side: T.BackSide }),
    };
    G.flat = new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: T.DoubleSide,
    });
    G.line = new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, depthTest: false });
    /* two levels of detail: fine for big jellyfish, light for small and far ones */
    G.HI = {
      NA: 144,
      NO: 40,
      NL: 8,
      NI: 22,
      NC: 10,
      nl: 16,
      nt: 24,
      tm: 36,
      nf: 56,
      fm: 26,
      ns: 120,
      nw: 9,
      gc: 176,
      gr: 8,
    };
    G.LO = {
      NA: 72,
      NO: 22,
      NL: 5,
      NI: 12,
      NC: 6,
      nl: 12,
      nt: 12,
      tm: 18,
      nf: 14,
      fm: 14,
      ns: 48,
      nw: 5,
      gc: 88,
      gr: 5,
      lite: true,
    };
    G.on = true;
  }
  function makeSet(T, o) {
    const S = Object.assign({}, o),
      M = G.M,
      add = (m, k) => {
        m.renderOrder = k;
        m.frustumCulled = false;
        return m;
      },
      NA = o.NA,
      TAU = Math.PI * 2;
    S.scene = new T.Scene();
    S.grp = new T.Group();
    S.grp.rotation.order = "ZXY";
    S.scene.add(S.grp);
    S.rel = new T.Group();
    S.scene.add(S.rel);
    S.k = 0;
    let sd = o.nf * 7 + o.nt * 13 + 3;
    const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    /* per-column tables, so the per-frame work is mostly multiply-adds. Lappets are rounded tongues with a notch between each */
    const nl = o.nl,
      lv = Array.from({ length: nl }, () => 0.85 + rn() * 0.3);
    S.CA = [];
    S.SA = [];
    S.S3 = [];
    S.C3 = [];
    S.S2 = [];
    S.C2 = [];
    S.C4 = [];
    S.LB = [];
    S.FR = [];
    S.FR2 = [];
    for (let n = 0; n <= NA; n++) {
      const ph = (n / NA) * TAU,
        lb = Math.pow(Math.abs(Math.sin((ph * nl) / 2)), 0.55) * lv[Math.floor((n / NA) * nl) % nl];
      S.CA.push(Math.cos(ph));
      S.SA.push(Math.sin(ph));
      S.S3.push(Math.sin(ph * 3));
      S.C3.push(Math.cos(ph * 3));
      S.S2.push(Math.sin(ph * 2));
      S.C2.push(Math.cos(ph * 2));
      S.C4.push(Math.cos(ph * 4));
      S.LB.push(lb);
      S.FR.push(Math.sin(ph * 26));
      S.FR2.push(Math.cos(ph * 26 + 1));
    }
    const lathe = (np, nrm) => {
      const g = new T.BufferGeometry(),
        idx = [];
      for (let i = 0; i < np - 1; i++)
        for (let a = 0; a < NA; a++) {
          const p = i * (NA + 1) + a,
            q = p + NA + 1;
          idx.push(p, p + 1, q, p + 1, q + 1, q);
        }
      const uv = new Float32Array(np * (NA + 1) * 2);
      for (let i = 0, k = 0; i < np; i++)
        for (let a = 0; a <= NA; a++) {
          uv[k++] = a / NA;
          uv[k++] = Math.min(1, i / o.NO);
        }
      g.setAttribute("uv", new T.BufferAttribute(uv, 2));
      g.setAttribute("position", new T.BufferAttribute(new Float32Array(np * (NA + 1) * 3), 3));
      g.setAttribute("normal", nrm || new T.BufferAttribute(new Float32Array(np * (NA + 1) * 3), 3));
      g.setIndex(idx);
      return g;
    };
    S.oG = lathe(o.NO + 1 + o.NL);
    S.iG = lathe(o.NI);
    S.sG = lathe(o.NO + 1 + o.NL, S.oG.attributes.normal);
    S.cG = lathe(o.NC);
    const strip = (nv, nq) => {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.BufferAttribute(new Float32Array(nv * 3), 3));
      g.setAttribute("color", new T.BufferAttribute(new Float32Array(nv * 4), 4));
      g.setIndex(nq);
      return g;
    };
    /* four ruffled oral arms, each a grid along its length (ns) and across its width (nw) */
    const Ar = { n: 4, ns: o.ns, nw: o.nw, th: [], len: [], wd: [], ph: [] },
      ai = [];
    for (let k = 0; k < 4; k++) {
      Ar.th.push(Math.PI / 4 + (k * Math.PI) / 2 + (rn() - 0.5) * 0.3);
      Ar.len.push(1.5 + rn() * 0.8);
      Ar.wd.push(0.27 + rn() * 0.08);
      Ar.ph.push(rn() * 6.28);
      for (let s = 0; s < o.ns - 1; s++)
        for (let w = 0; w < o.nw - 1; w++) {
          const p = (k * o.ns + s) * o.nw + w,
            q = p + o.nw;
          ai.push(p, p + 1, q, p + 1, q + 1, q);
        }
    }
    Ar.g = strip(4 * o.ns * o.nw, ai);
    S.arm = Ar;
    /* tentacles: ribbons that taper, hung from the notches between lappets, a few pinkish, slightly beaded */
    const Tn = { n: o.nt, M: o.tm, a: [], len: [], ph: [], k1: [], k2: [], th: [], br: [], tc: [] },
      ti = [];
    for (let i = 0; i < o.nt; i++) {
      Tn.a.push(((Math.floor((i * nl) / o.nt) + (i % 2 && o.nt > nl ? 0.18 : 0)) / nl) * TAU);
      Tn.len.push(1.8 + rn() * 1.8);
      Tn.ph.push(rn() * 6.28);
      Tn.k1.push(3 + rn() * 3);
      Tn.k2.push(10 + rn() * 8);
      Tn.th.push(0.6 + rn() * 0.8);
      Tn.br.push(0.32 + rn() * 0.3);
      Tn.tc.push(rn() < 0.3 ? [232, 196, 232] : [212, 228, 248]);
      for (let m = 0; m < o.tm - 1; m++) {
        const p = (i * o.tm + m) * 2;
        ti.push(p, p + 1, p + 2, p + 1, p + 3, p + 2);
      }
    }
    Tn.g = strip(o.nt * o.tm * 2, ti);
    S.ten = Tn;
    /* gonads: four frilly horseshoes lying on the inside of the bell */
    const Go = { nc: o.gc, nr: o.gr },
      gi = [];
    for (let r = 0; r < o.gr - 1; r++)
      for (let c = 0; c < o.gc; c++) {
        const p = r * (o.gc + 1) + c,
          q = p + o.gc + 1;
        gi.push(p, p + 1, q, p + 1, q + 1, q);
      }
    Go.g = strip((o.gc + 1) * o.gr, gi);
    S.gon = Go;
    /* fine short marginal threads for detail */
    const F = { n: o.nf, M: o.fm, a: [], len: [], ph: [], k1: [], k2: [], br: [] };
    for (let i = 0; i < o.nf; i++) {
      F.a.push(rn() * TAU);
      F.len.push(0.7 + rn() * 1.5);
      F.ph.push(rn() * 6.28);
      F.k1.push(3 + rn() * 4);
      F.k2.push(12 + rn() * 10);
      F.br.push(0.1 + rn() * 0.2);
    }
    F.g = new T.BufferGeometry();
    F.g.setAttribute("position", new T.BufferAttribute(new Float32Array(o.nf * (o.fm - 1) * 6), 3));
    F.g.setAttribute("color", new T.BufferAttribute(new Float32Array(o.nf * (o.fm - 1) * 8), 4));
    S.fil = F;
    S.grp.add(add(new T.Mesh(S.sG, M.gb), 1.5));
    S.grp.add(add(new T.Mesh(S.oG, M.b), 2));
    S.rel.add(add(new T.Mesh(Ar.g, G.flat), 2.5));
    S.grp.add(add(new T.Mesh(S.iG, M.i), 3));
    S.grp.add(add(new T.Mesh(Go.g, G.flat), 3.3));
    S.grp.add(add(new T.Mesh(S.cG, M.core), 3.5));
    S.rel.add(add(new T.LineSegments(F.g, G.line), 3.8));
    S.rel.add(add(new T.Mesh(Tn.g, G.flat), 4));
    S.grp.add(add(new T.Mesh(S.oG, M.o), 5));
    S.grp.add(add(new T.Mesh(S.sG, M.g), 5.5));
    S.cx = new Float32Array(Math.max(o.tm, o.fm, o.ns));
    S.cy = new Float32Array(S.cx.length);
    S.cz = new Float32Array(S.cx.length);
    return S;
  }
  function glow(X, j) {
    const b = j.shape(),
      s = Math.sin(j.tilt),
      c2 = Math.cos(j.tilt),
      ly = b.yr - b.bh * 0.4,
      x = j.x - ly * s,
      y = j.y + b.oy + ly * c2,
      hr = j.R * 1.9,
      h = X.createRadialGradient(x, y, j.R * 0.3, x, y, hr);
    h.addColorStop(0, rgba(j.c, 0.07 * (1 + j.flash) * j.a));
    h.addColorStop(0.5, rgba(j.c, 0.02 * j.a));
    h.addColorStop(1, rgba(j.c, 0));
    X.globalCompositeOperation = "lighter";
    X.fillStyle = h;
    X.beginPath();
    X.arc(x, y, hr, 0, 7);
    X.fill();
    X.globalCompositeOperation = "source-over";
  }
  /* colours and flash for one jellyfish (the materials are shared, so this runs right before each render).
   Colours are kept pale and muted, the way a real bell looks in dark water */
  function setLook(j) {
    const b = j.shape(),
      bh = b.bh * 0.74,
      yr = b.yr,
      c = j.c,
      M = G.M,
      C = (u, k) => u.value.setRGB(k[0] / 255, k[1] / 255, k[2] / 255),
      mu = mix(c, [196, 212, 232], 0.58);
    for (const k in M) {
      const U = M[k].uniforms,
        pl = M[k].pal;
      if (pl === 3) {
        const PK = [206, 148, 190];
        C(U.cD, mix(PK, [60, 30, 60], 0.45));
        C(U.cM, PK);
        C(U.cL, mix(PK, [248, 222, 238], 0.45));
        C(U.cR, [238, 212, 232]);
      } else {
        C(U.cD, mix(mu, [8, 16, 34], 0.62));
        C(U.cM, mix(mu, [150, 168, 196], 0.25));
        C(U.cL, mix(mu, [244, 248, 255], 0.6));
        C(U.cR, mix(mu, [232, 240, 252], 0.72));
      }
      U.uA.value = j.a;
      U.uFl.value = j.flash * 0.35;
      U.uTop.value = bh - yr;
      U.uBot.value = -yr;
    }
    M.core.uniforms.uTop.value = bh * 0.75 - yr;
    M.core.uniforms.uBot.value = bh * 0.4 - yr;
  }
  /* shape one jellyfish's meshes from its 2D state. The bell lives in a group at the jellyfish; arms and tentacles are stored
   relative to it too, in a second group, so a frame that skips reshaping still moves everything together */
  function fillSet(S, j, t) {
    const b = j.shape(),
      R = j.R,
      bw = b.bw,
      bh = b.bh * 0.74,
      yr = b.yr,
      rw = b.rw,
      A = reduce ? 0 : b.wb,
      NA = S.NA,
      tt = reduce ? 0 : t,
      X0 = j.x,
      Y0 = j.y,
      yaw = tt * 0.07 + j.ph;
    S.grp.position.set(X0, -(Y0 + b.oy), 0);
    S.grp.rotation.set(-0.16, yaw, -j.tilt);
    S.rel.position.set(X0, -Y0, 0);
    if (S.lite && S.k++ & 1 && S.done) return;
    S.done = true;
    const pr = [],
      pw = b.pw,
      q = b.cc;
    for (let i = 0; i <= S.NO; i++) {
      const th = ((Math.PI / 2) * i) / S.NO,
        cs = Math.cos(th);
      pr.push([
        bw * Math.sin(th) * (1 - b.tk * Math.pow(1 - cs, 3)) * (1 - 0.08 * q * (1 - Math.sqrt(cs))),
        bh * Math.pow(cs, pw) - yr,
        cs,
        Math.max(0, 1 - cs / 0.25),
        0,
      ]);
    }
    const lw = rw * 0.14,
      lh = bh * 0.05;
    for (let i = 1; i <= S.NL; i++) {
      const al = (Math.PI * i) / S.NL;
      pr.push([rw - (lw * (1 - Math.cos(al))) / 2, -yr - lh * Math.sin(al), 0, 1, 0]);
    }
    const ri = rw - lw,
      ip = [];
    for (let i = 0; i < S.NI; i++) {
      const th = (Math.PI / 2) * (1 - i / (S.NI - 1)),
        cs = Math.cos(th);
      ip.push([
        (ri * 0.97 * Math.sin(th) * (1 - 0.1 * Math.pow(1 - cs, 3))) / 0.9,
        bh * 0.82 * Math.pow(cs, pw) - yr,
        cs * 0.6,
        Math.max(0, 1 - i / 3) * 0.6,
        0,
      ]);
    }
    const t1 = b.tm * 0.9 + b.ph,
      t2 = -b.tm * 0.7 + b.ph,
      c1 = Math.cos(t1),
      s1 = Math.sin(t1),
      c2 = Math.cos(t2),
      s2 = Math.sin(t2);
    /* P rows: [radius, height, how much the row wobbles, how much it is lappet, how much it is gonad frill] */
    const fill = (g, P, nrm) => {
      const a = g.attributes.position.array,
        nm = nrm ? g.attributes.normal.array : null,
        np = P.length;
      let k = 0;
      for (let i = 0; i < np; i++) {
        const [rr, yy, cs, rim, gf] = P[i];
        let nr = 0,
          ny = 1;
        if (nm) {
          const p0 = P[Math.max(0, i - 1)],
            p1 = P[Math.min(np - 1, i + 1)],
            dr = p1[0] - p0[0],
            dy = p1[1] - p0[1],
            l = Math.hypot(dr, dy) || 1;
          nr = -dy / l;
          ny = dr / l;
        }
        for (let n = 0; n <= NA; n++) {
          const w =
              (1 + A * (S.S3[n] * c1 + S.C3[n] * s1) * cs * 1.2) *
              (1 + 0.03 * rim * S.LB[n]) *
              (gf ? 1 + gf * (0.42 * S.C4[n] + 0.09 * S.FR[n]) : 1),
            wy =
              bh * A * (S.S2[n] * c2 + S.C2[n] * s2) * cs * 0.5 -
              bh * 0.065 * rim * S.LB[n] +
              (gf ? bh * 0.035 * gf * S.FR2[n] : 0),
            r = rr * w;
          if (nm) {
            nm[k] = nr * S.CA[n];
            nm[k + 1] = ny;
            nm[k + 2] = nr * S.SA[n];
          }
          a[k++] = r * S.CA[n];
          a[k++] = yy + wy;
          a[k++] = r * S.SA[n];
        }
      }
      g.attributes.position.needsUpdate = true;
      if (nm) g.attributes.normal.needsUpdate = true;
    };
    /* the stalk the arms hang from, a soft see-through tube */
    const cp = [],
      nc = S.NC;
    for (let i = 0; i < nc; i++) {
      const v = i / (nc - 1);
      cp.push([bw * (0.06 + 0.05 * v + 0.04 * v * v * v), bh * (0.5 - 0.47 * v) - yr, 0, 0, 0]);
    }
    fill(S.cG, cp, true);
    /* gonads: on the inner surface of the bell, each lobe an arch with gaps between, its folds catching the light */
    {
      const Go = S.gon,
        GC = Go.nc,
        GR = Go.nr,
        GP = Go.g.attributes.position.array,
        GCc = Go.g.attributes.color.array,
        PK = mix([214, 150, 198], j.c, 0.08),
        al = j.a;
      let k = 0,
        kc = 0;
      for (let r = 0; r < GR; r++) {
        const v = r / (GR - 1);
        for (let c = 0; c <= GC; c++) {
          const ph = (c / GC) * Math.PI * 2,
            fl = (((ph + Math.PI / 4) * 2) / Math.PI) % 1,
            arc = Math.sin(fl * Math.PI),
            th = Math.max(0.05, 0.74 - 0.22 * arc + (v - 0.5) * 2 * (0.08 + 0.05 * arc)),
            cs = Math.cos(th),
            fp = ph * 26 + v * 3 + tt * 0.4 + Math.sin(ph * 7 + v * 2) * 0.9,
            rr = ((ri * 0.86 * Math.sin(th) * (1 - 0.1 * Math.pow(1 - cs, 3))) / 0.9) * (1 - 0.012 * Math.sin(fp)),
            yy = bh * 0.8 * Math.pow(cs, pw) - yr - bh * 0.04 * v * v * (0.6 + 0.4 * Math.sin(fp * 0.5 + 1.3));
          GP[k++] = rr * Math.cos(ph);
          GP[k++] = yy;
          GP[k++] = rr * Math.sin(ph);
          const lit = 0.5 + 0.5 * Math.sin(fp + 0.8),
            env = Math.min(1, fl / 0.1) * Math.min(1, (1 - fl) / 0.1),
            a = al * (0.18 + 0.3 * lit) * env * Math.pow(Math.sin(v * Math.PI), 0.7);
          GCc[kc] = (PK[0] / 255) * (0.78 + 0.22 * lit);
          GCc[kc + 1] = (PK[1] / 255) * (0.78 + 0.22 * lit);
          GCc[kc + 2] = (PK[2] / 255) * (0.8 + 0.2 * lit);
          GCc[kc + 3] = Math.min(1, a);
          kc += 4;
        }
      }
      Go.g.attributes.position.needsUpdate = true;
      Go.g.attributes.color.needsUpdate = true;
    }
    fill(
      S.oG,
      pr.map(([r0, y0, c0, m0]) => [r0 * 0.97, (y0 + yr) * 0.97 - yr + bh * 0.01, c0, m0, 0]),
      true,
    );
    fill(S.iG, ip, true);
    fill(
      S.sG,
      pr.map(([r0, y0, c0]) => [r0 * 1.02, (y0 + yr) * 1.02 - yr - bh * 0.008, c0, 0, 0]),
      false,
    );
    /* everything that hangs: each point samples older positions of the bell the farther it is from the bell, so a turn or a beat
   reaches the tips late; the lag is softly limited so fast moves never stretch them into a broom */
    const N = j.hx.length,
      lagF = Math.min(N - 1, 40),
      cP = Math.cos(-0.16),
      sP = Math.sin(-0.16),
      cT = Math.cos(-j.tilt),
      sT = Math.sin(-j.tilt),
      flare = R * 0.1 * (0.4 + 0.9 * (1 - j.lift)),
      cy2 = (j.cyc || 0) * Math.PI * 2,
      by = j.by || 0,
      al = j.a,
      cx = S.cx,
      cy = S.cy,
      cz = S.cz,
      lean = Math.sin(tt * 0.13 + 1) * 0.22 - j.tilt * 1.3;
    let mnx = -R,
      mxx = R,
      mny = -R,
      mxy = R;
    const anchor = (ang, rad, ly) => {
      const lx = rad * Math.cos(ang),
        lz = rad * Math.sin(ang),
        y1 = ly * cP - lz * sP,
        z1 = ly * sP + lz * cP;
      return [lx * cT - y1 * sT, lx * sT + y1 * cT - b.oy, z1];
    };
    const hang = (ang, rad, ly, L, ph, k1, k2, M, fk, sp) => {
      const ca = Math.cos(ang),
        sa = Math.sin(ang),
        [ax, ay, az] = anchor(ang, rad, ly);
      for (let m = 0; m < M; m++) {
        const s = m / (M - 1),
          hi2 = N ? Math.min(N - 1, Math.round(s * lagF)) : 0;
        let ox = N ? j.hx[hi2] - X0 : 0,
          oy = N ? Y0 + by - j.hy[hi2] : 0;
        const od = Math.hypot(ox, oy),
          lim = R * (0.15 + 1.6 * s);
        if (od > 1e-6) {
          const f = (lim * Math.tanh(od / lim)) / od;
          ox *= f;
          oy *= f;
        }
        const fl = flare * fk * (1 - Math.exp(-s * 4)),
          bd = (Math.sin(tt * 0.18 + ph * 2.3) * 0.4 + Math.sin(tt * 0.21) * 0.3) * R * s * s,
          w =
            (Math.sin(s * k1 * 0.6 - tt * 0.45 + ph) * 0.1 +
              Math.sin(s * 9 - cy2 + ph) * 0.05 +
              Math.sin(s * k2 - tt * 1.1 + ph * 3) * 0.02) *
            R *
            s,
          wz = (Math.cos(s * k1 * 0.5 + tt * 0.35 + ph * 1.7) * 0.12 + Math.sin(tt * 0.15 + ph) * 0.18 * s) * R * s;
        const x = ax + ox + ca * (fl + w + sp * s) - sa * bd + lean * R * Math.pow(s, 1.6),
          y = ay + oy - s * L + fl * 0.15,
          z = az + sa * (fl + w + sp * s) + ca * bd + wz;
        cx[m] = x;
        cy[m] = y;
        cz[m] = z;
        if (x < mnx) mnx = x;
        if (x > mxx) mxx = x;
        if (y < mny) mny = y;
        if (y > mxy) mxy = y;
      }
    };
    /* tentacles */
    const Tn = S.ten,
      TM = Tn.M,
      TP = Tn.g.attributes.position.array,
      TC = Tn.g.attributes.color.array,
      upp = S.upp || 1,
      tint = mix(j.c, [220, 232, 248], 0.7);
    let kp = 0,
      kc = 0;
    for (let i = 0; i < Tn.n; i++) {
      hang(Tn.a[i] + yaw, rw * 0.95, -yr - bh * 0.03, R * Tn.len[i], Tn.ph[i], Tn.k1[i], Tn.k2[i], TM, 1, 0);
      const tc = mix(Tn.tc[i], tint, 0.35),
        br = Tn.br[i] * al,
        th = Tn.th[i];
      for (let m = 0; m < TM; m++) {
        const s = m / (TM - 1),
          m0 = Math.max(0, m - 1),
          m1 = Math.min(TM - 1, m + 1);
        let dx = cx[m1] - cx[m0],
          dy = cy[m1] - cy[m0];
        const l = Math.hypot(dx, dy) || 1,
          hw = Math.max(upp * 0.55, R * 0.009 * th * (1 - 0.78 * s));
        dx /= l;
        dy /= l;
        TP[kp] = cx[m] - dy * hw;
        TP[kp + 1] = cy[m] + dx * hw;
        TP[kp + 2] = cz[m];
        TP[kp + 3] = cx[m] + dy * hw;
        TP[kp + 4] = cy[m] - dx * hw;
        TP[kp + 5] = cz[m];
        kp += 6;
        const a = Math.min(
          1,
          br *
            Math.pow(1 - s, 1.15) *
            (s < 0.03 ? s / 0.03 : 1) *
            (0.8 + 0.2 * Math.sin(s * 58 + i)) *
            Math.min(1, ((R * 0.009 * th * (1 - 0.78 * s)) / hw) * 1.3 + 0.25),
        );
        for (let e = 0; e < 2; e++) {
          TC[kc] = tc[0] / 255;
          TC[kc + 1] = tc[1] / 255;
          TC[kc + 2] = tc[2] / 255;
          TC[kc + 3] = a;
          kc += 4;
        }
      }
    }
    Tn.g.attributes.position.needsUpdate = true;
    Tn.g.attributes.color.needsUpdate = true;
    /* fine threads */
    const F = S.fil,
      FM = F.M,
      P = F.g.attributes.position.array,
      Cc = F.g.attributes.color.array;
    let k = 0;
    kc = 0;
    for (let i = 0; i < F.n; i++) {
      hang(
        F.a[i] + yaw,
        rw * (0.93 + (0.05 * ((i * 7) % 3)) / 2),
        -yr - bh * 0.02,
        R * F.len[i],
        F.ph[i],
        F.k1[i],
        F.k2[i],
        FM,
        1.1,
        0,
      );
      const br = F.br[i] * al;
      for (let m = 1; m < FM; m++) {
        const s0 = (m - 1) / (FM - 1),
          s = m / (FM - 1),
          a0 = br * Math.pow(1 - s0, 1.3),
          a1 = br * Math.pow(1 - s, 1.3);
        P[k] = cx[m - 1];
        P[k + 1] = cy[m - 1];
        P[k + 2] = cz[m - 1];
        P[k + 3] = cx[m];
        P[k + 4] = cy[m];
        P[k + 5] = cz[m];
        k += 6;
        Cc[kc] = Cc[kc + 4] = tint[0] / 255;
        Cc[kc + 1] = Cc[kc + 5] = tint[1] / 255;
        Cc[kc + 2] = Cc[kc + 6] = tint[2] / 255;
        Cc[kc + 3] = a0;
        Cc[kc + 7] = a1;
        kc += 8;
      }
    }
    F.g.attributes.position.needsUpdate = true;
    F.g.attributes.color.needsUpdate = true;
    /* oral arms: a curtain hanging from the stalk, turning slowly, with ruffled folds that grow toward its outer edge.
   Folds facing the light and the frilly edge read brighter, and overlapping folds build up, as in a photo */
    const Ar = S.arm,
      AS = Ar.ns,
      AW = Ar.nw,
      AP = Ar.g.attributes.position.array,
      AC = Ar.g.attributes.color.array,
      ac = mix(mix([236, 212, 232], j.c, 0.1), [240, 236, 246], 0.25);
    kp = 0;
    kc = 0;
    for (let i = 0; i < 4; i++) {
      const th0 = Ar.th[i] + yaw,
        L = R * Ar.len[i],
        ph = Ar.ph[i],
        Wm = R * Ar.wd[i];
      hang(th0, bw * 0.08, -yr + bh * 0.04, L, ph, 2.5, 7, AS, 0.45, R * 0.14);
      for (let si = 0; si < AS; si++) {
        const s = si / (AS - 1),
          tw = th0 + s * 0.7 + Math.sin(tt * 0.2 + ph) * 0.3,
          dxw = Math.cos(tw),
          dzw = Math.sin(tw),
          W = Wm * 0.62 * (0.35 + 0.65 * Math.sin((Math.min(1, s * 5) * Math.PI) / 2)) * (1 - 0.55 * s),
          fa = Math.min(1, s / 0.06) * Math.pow(1 - s, 0.75);
        for (let wi = 0; wi < AW; wi++) {
          const w = (wi / (AW - 1)) * 2 - 1,
            aw = Math.abs(w),
            sd2 = w < 0 ? 2.1 : 0,
            fp = s * (w < 0 ? 30 : 34) + aw * 3.2 + Math.sin(s * 9 + ph + sd2) * 1.4 - tt * 1.0 + ph + sd2,
            fo = W * 0.34 * Math.pow(aw, 1.6) * Math.sin(fp),
            x = cx[si] + dxw * W * w - dzw * fo,
            y = cy[si] - W * 0.12 * w * w,
            z = cz[si] + dzw * W * w + dxw * fo;
          AP[kp] = x;
          AP[kp + 1] = y;
          AP[kp + 2] = z;
          kp += 3;
          if (x < mnx) mnx = x;
          if (x > mxx) mxx = x;
          if (y < mny) mny = y;
          const lit = 0.5 + 0.5 * Math.cos(fp),
            a = al * fa * (0.07 + 0.27 * Math.pow(aw, 2.2) + 0.12 * lit * aw);
          AC[kc] = (ac[0] / 255) * (0.82 + 0.18 * lit);
          AC[kc + 1] = (ac[1] / 255) * (0.82 + 0.18 * lit);
          AC[kc + 2] = (ac[2] / 255) * (0.85 + 0.15 * lit);
          AC[kc + 3] = Math.min(1, a);
          kc += 4;
        }
      }
    }
    Ar.g.attributes.position.needsUpdate = true;
    Ar.g.attributes.color.needsUpdate = true;
    S.bb = [mnx, mxx, mny, mxy];
  }
  /* render one jellyfish into the offscreen canvas, just the part of it that lands on the target layer, and copy it there */
  function draw3D(X, j, t) {
    const R = j.R,
      Mx = X.getTransform(),
      cw = X.canvas.width,
      ch = X.canvas.height;
    if (!j._S) {
      j._S = makeSet(G.T, R * Math.abs(Mx.a) > 75 ? G.HI : G.LO);
    }
    const S = j._S;
    S.upp = 1 / Math.abs(Mx.a || 1);
    setLook(j);
    fillSet(S, j, t);
    /* the box hugs everything drawn this frame (bell, arms, tentacles, halo), so nothing hanging is ever cut off */
    const bb = S.bb,
      pd = R * 0.2 + 10 / Math.abs(Mx.a || 1),
      bx0 = j.x + Math.min(-R * 1.3, bb[0]) - pd,
      bx1 = j.x + Math.max(R * 1.3, bb[1]) + pd,
      by0 = Math.min(j.y - R * 1.6, j.y - bb[3] - pd),
      by1 = Math.max(j.y + R * 0.8, j.y - bb[2] + pd);
    const dx0 = Math.max(0, Math.floor(Math.min(Mx.a * bx0, Mx.a * bx1) + Mx.e)),
      dx1 = Math.min(cw, Math.ceil(Math.max(Mx.a * bx0, Mx.a * bx1) + Mx.e)),
      dy0 = Math.max(0, Math.floor(Math.min(Mx.d * by0, Mx.d * by1) + Mx.f)),
      dy1 = Math.min(ch, Math.ceil(Math.max(Mx.d * by0, Mx.d * by1) + Mx.f));
    if (dx1 - dx0 < 2 || dy1 - dy0 < 2) return;
    const vx0 = (dx0 - Mx.e) / Mx.a,
      vx1 = (dx1 - Mx.e) / Mx.a,
      vy0 = (dy0 - Mx.f) / Mx.d,
      vy1 = (dy1 - Mx.f) / Mx.d,
      k = Math.min(1, CAP / Math.max(dx1 - dx0, dy1 - dy0)),
      pw = Math.max(2, Math.round((dx1 - dx0) * k)),
      ph = Math.max(2, Math.round((dy1 - dy0) * k));
    const r = G.r,
      cv = G.cv;
    if (cv.width < pw || cv.height < ph) {
      r.setSize(Math.min(CAP, Math.max(cv.width, pw)), Math.min(CAP, Math.max(cv.height, ph)), false);
    }
    const cam = G.cam;
    cam.left = vx0;
    cam.right = vx1;
    cam.top = -vy0;
    cam.bottom = -vy1;
    cam.updateProjectionMatrix();
    const oy = cv.height - ph;
    r.setViewport(0, oy, pw, ph);
    r.setScissor(0, oy, pw, ph);
    r.clear();
    r.render(S.scene, cam);
    /* a faint soft halo, like light scattering in water, not a neon glow */
    if (!G.bc) {
      G.bc = document.createElement("canvas");
      G.bx = G.bc.getContext("2d");
    }
    const gw = Math.max(2, Math.round(pw / 6)),
      gh = Math.max(2, Math.round(ph / 6));
    if (G.bc.width < gw || G.bc.height < gh) {
      G.bc.width = Math.max(G.bc.width, gw);
      G.bc.height = Math.max(G.bc.height, gh);
    }
    const bx = G.bx;
    bx.globalCompositeOperation = "copy";
    bx.filter = "blur(2px)";
    bx.drawImage(cv, 0, 0, pw, ph, 0, 0, gw, gh);
    bx.filter = "none";
    X.save();
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.globalCompositeOperation = "source-over";
    X.drawImage(cv, 0, 0, pw, ph, dx0, dy0, dx1 - dx0, dy1 - dy0);
    X.globalCompositeOperation = "lighter";
    X.globalAlpha = 0.26;
    X.drawImage(G.bc, 0, 0, gw, gh, dx0, dy0, dx1 - dx0, dy1 - dy0);
    X.restore();
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) {
      lastT = 0;
      return;
    }
    const t = now / 1000,
      dt = lastT ? Math.min(0.05, t - lastT) : 1 / 60;
    lastT = t;
    SY = Math.max(0, scrollY - introLen);
    introFrame(t, dt);
    for (let i = 0; i < 3; i++) col[i] += (colT[i] - col[i]) * 0.05;
    J.c = col;
    if (!(introLen && pS >= 0 && pS < 0.7)) drawBg(t, dt);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    drawSnow(t);
    if (STAR.init) STAR.draw(ctx, t);
    const tg = target();
    if (!J.init) {
      J.R = J.tR = tg.R;
      J.place(tg.x, tg.y);
    }
    J.tR = tg.R;
    J.tb = 0;
    J.tc = 0;
    J.step(tg.x, tg.y, t, !reduce, dt);
    fan();
    heroPar();
    chipFrame(t);
    drawRoute(tg.m);
    if (J.y - J.R * 1.5 < H && J.y + J.R * 6 > 0) J.draw(ctx, t);
    drawNear(t);
    drawBubbles(t);
    gauge();
  }

  const seaRo = new ResizeObserver(() => layout());
  seaRo.observe(route);
  seaRo.observe(document.body);
  addEventListener("resize", () => {
    size();
    layout();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout();
  requestAnimationFrame(frame);
  setTimeout(initGL, 300);
}
