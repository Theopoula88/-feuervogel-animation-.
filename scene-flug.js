const { seg, eo, eio, lerp, clamp } = kit;
Object.assign(W, {
  // Der blaue Feuervogel im Profil, Blick nach rechts. Koerpermitte bei (0,0); Fluegel und Schweif drehen um eigene Gelenke.
  bird(cls) {
    const cs = [-70, -30, 10, 50, 90];
    return '<g class="' + cls + '">' +
      '<g class="' + cls + '-wingfar" transform="translate(24 -30)"><path d="M0 0 Q-40 -120 -150 -170 Q-120 -110 -112 -62 Q-70 -18 0 0 Z" style="fill:var(--plume)"/></g>' +
      '<g class="' + cls + '-tail" transform="translate(-62 12)">' + cs.map((c, i) => '<g class="' + cls + '-f"><path d="M0 0 C-110 ' + (c * 0.3) + ' -210 ' + (c * 0.8) + ' -330 ' + c + '" style="fill:none;stroke:' + (i % 2 ? 'var(--feather)' : 'var(--plume)') + ';stroke-width:' + (14 - i * 1.5) + ';stroke-linecap:round"/><circle cx="-330" cy="' + c + '" r="17" style="fill:var(--accent)"/><circle cx="-330" cy="' + c + '" r="7" style="fill:var(--main)"/></g>').join('') + '</g>' +
      '<path d="M-72 12 Q-62 -40 8 -42 Q58 -44 86 -70 Q102 -92 128 -90 Q150 -86 156 -68 L188 -58 L155 -50 Q148 -36 130 -34 Q108 -30 98 -8 Q78 40 8 44 Q-52 46 -72 12 Z" style="fill:var(--feather)"/>' +
      '<path d="M-72 12 Q-20 30 40 22 Q86 14 98 -8 Q78 40 8 44 Q-52 46 -72 12 Z" style="fill:var(--plume);opacity:.75"/>' +
      '<path d="M-34 -28 Q20 -40 72 -58" style="fill:none;stroke:var(--glint);stroke-width:8;stroke-linecap:round;opacity:.85"/>' +
      '<path d="M118 -88 q-8 -44 -46 -62 M126 -90 q0 -50 -30 -78 M110 -84 q-20 -30 -60 -36" style="fill:none;stroke:var(--main);stroke-width:6;stroke-linecap:round"/>' +
      '<circle cx="72" cy="-150" r="7" style="fill:var(--accent)"/><circle cx="96" cy="-168" r="7" style="fill:var(--accent)"/><circle cx="50" cy="-120" r="6" style="fill:var(--accent)"/>' +
      '<path d="M154 -68 L190 -59 L154 -52 Z" style="fill:var(--second)"/>' +
      '<circle cx="138" cy="-70" r="7" style="fill:var(--second)"/><circle cx="140" cy="-72" r="2.2" style="fill:var(--ground)"/>' +
      '<g class="' + cls + '-wing" transform="translate(10 -22)"><path d="M0 0 Q-28 -140 -186 -206 Q-150 -156 -152 -112 Q-176 -102 -154 -72 Q-112 -30 -60 -20 Q-20 -6 0 0 Z" style="fill:var(--main)"/>' +
      '<path d="M-30 -30 Q-80 -110 -150 -160 M-50 -24 Q-100 -70 -140 -96 M-70 -22 Q-110 -40 -140 -60" style="fill:none;stroke:var(--glint);stroke-width:5;stroke-linecap:round;opacity:.7"/></g>' +
      '</g>';
  },
  birdParts(root, cls) {
    return { root, wing: root.querySelector('.' + cls + '-wing'), far: root.querySelector('.' + cls + '-wingfar'), fs: Array.from(root.querySelectorAll('.' + cls + '-f')) };
  },
  // Pose aus t allein. flip -1 = Blick nach links; flap 0 = Gleiten.
  poseBird(b, t, x, y, rot, s, flip, flap) {
    const w = 2 * Math.PI * 1.3, ph = 0.5 + 0.5 * Math.sin(t * w), ph2 = 0.5 + 0.5 * Math.sin(t * w - 0.5);
    b.wing.setAttribute('transform', 'translate(10 -22) rotate(' + (lerp(12, -70, ph) * flap - 22 * (1 - flap)).toFixed(2) + ')');
    b.far.setAttribute('transform', 'translate(24 -30) rotate(' + (lerp(8, -50, ph2) * flap - 14 * (1 - flap)).toFixed(2) + ')');
    b.fs.forEach((f, i) => f.setAttribute('transform', 'rotate(' + (Math.sin(t * 2.4 - i * 0.6) * 5 + (ph - 0.5) * 4 * flap).toFixed(2) + ')'));
    const bob = Math.sin(t * w + 1.2) * 8 * flap + Math.sin(t * 1.6) * 6 * (1 - flap);
    b.root.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (y + bob).toFixed(1) + ') rotate(' + rot.toFixed(2) + ') scale(' + (flip * s).toFixed(3) + ' ' + s.toFixed(3) + ')');
  },
});
// Flugbahn: u in Sekunden, der Vogel zieht von links unten nach rechts oben.
const flugX = (u) => 165 + 330 * u, flugY = (u) => 700 - 40 * u + 120 * Math.sin(0.9 * u + 0.3);
const flugSlope = (u) => Math.atan2(-40 + 108 * Math.cos(0.9 * u + 0.3), 330) * 180 / Math.PI;
kit.scene('flug', {
  init(kit) {
    this.aur = W.aurora(kit, 4, 'flug-aurora');
    this.spark = W.sparkles(kit, 26, 'flug-sparks');
    kit.stage.append(kit.h('<div class="ground"><div class="sky flug-sky"></div>' +
      '<svg class="art flug-far" viewBox="0 0 1920 1080">' + this.aur.markup + W.clouds(kit, 3, 7, 830, 910, 0.8, 'flug-bank') + '</svg>' +
      '<svg class="art flug-mid" viewBox="0 0 1920 1080">' + this.spark.markup + W.bird('flug-b') + '</svg>' +
      '<div class="words flug-train" style="left:0;top:0"><p class="flug-name">teas creative team</p></div>' +
      '<svg class="art flug-near" viewBox="0 0 1920 1080">' + W.clouds(kit, 11, 5, 1010, 1070, 1.5, 'flug-puffs') + '</svg><div class="edge"></div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.aur.bind(q('.flug-aurora'));
    this.spark.bind(q('.flug-sparks'));
    const p = q('.flug-name');
    p.innerHTML = p.textContent.split(' ').map((w) => '<span class="word flug-w">' + kit.esc(w) + '</span>').join('');
    this.ws = Array.from(kit.stage.querySelectorAll('.flug-w'));
    this.b = W.birdParts(q('.flug-b'), 'flug-b');
    Object.assign(this, { sky: q('.flug-sky'), far: q('.flug-far'), bank: q('.flug-bank'), puffs: q('.flug-puffs') });
  },
  render(t) {
    W.sky(this.sky, lerp(0.1, 0.45, seg(t, 0, 9.5)));
    this.far.style.transform = 'scale(' + lerp(1.01, 1.035, eio(seg(t, 0, 9.5))).toFixed(4) + ')';
    this.bank.setAttribute('transform', 'translate(' + (-5 * t).toFixed(1) + ' 0)');
    this.puffs.setAttribute('transform', 'translate(' + (-24 * t).toFixed(1) + ' 0)');
    this.aur.render(t);
    const u = t + 0.5;
    W.poseBird(this.b, t, flugX(u), flugY(u), clamp(flugSlope(u), -25, 20), 0.75, 1, 1);
    this.spark.render(t, (tt) => ({ x: flugX(tt + 0.5) - 230, y: flugY(tt + 0.5) + 15 }));
    const D = [1.35, 2.45, 3.55];
    this.ws.forEach((el, i) => {
      const uu = u - D[i];
      el.style.transform = 'translate(' + flugX(uu).toFixed(1) + 'px,' + (flugY(uu) - 95).toFixed(1) + 'px) translate(-50%,-50%) rotate(' + (clamp(flugSlope(uu), -12, 12) * 0.8).toFixed(2) + 'deg)';
      el.style.opacity = eo(seg(t, 0.4 + i * 0.3, 1.0 + i * 0.3)).toFixed(3);
    });
  },
});
