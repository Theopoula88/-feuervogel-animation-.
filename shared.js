// Der Himmel des Feuervogels. Szenen stellen diese Zeichnungen auf; keine zeichnet sie neu.
window.W = {
  // Himmelston: k 0 = heller Morgen, 1 = tiefer Abend. Nur Mischungen der vier Farben.
  sky(el, k) {
    const a = Math.round(6 + 26 * k), b = Math.round(30 + 30 * k);
    el.style.background = 'linear-gradient(color-mix(in srgb, var(--main) ' + a + '%, var(--ground)), color-mix(in srgb, var(--accent) ' + b + '%, var(--ground)) 78%, var(--ground))';
  },
  // Polarlicht: weiche Baender, deren Wellen sich allein aus t ergeben.
  aurora(kit, n, cls) {
    const r = kit.rng(7), list = Array.from({ length: n }, (_, i) => ({ y: 150 + i * 70 + r() * 30, a: 40 + r() * 40, f: 0.0022 + r() * 0.0014, sp: 0.35 + r() * 0.3, ph: r() * 6, w: 50 + r() * 50, mix: 40 + Math.round(r() * 45) }));
    return {
      markup: '<g class="' + cls + '">' + list.map((p) => '<path style="fill:none;stroke:color-mix(in srgb, var(--veil) ' + p.mix + '%, var(--ground));stroke-width:' + p.w.toFixed(0) + ';stroke-linecap:round;stroke-linejoin:round;opacity:.32"/>').join('') + '</g>',
      bind(g) { list.forEach((p, i) => { p.el = g.children[i]; }); },
      render(t) {
        for (const p of list) {
          let d = '';
          for (let x = -120; x <= 2040; x += 60) {
            const y = p.y + p.a * Math.sin(x * p.f + t * p.sp + p.ph) + 18 * Math.sin(x * 0.006 - t * 0.5 + p.ph);
            d += (d ? 'L' : 'M') + x + ' ' + y.toFixed(1);
          }
          p.el.setAttribute('d', d);
        }
      },
    };
  },
  // Wolkenbank aus gesaeten Bauschen: hell oben, Schatten unten.
  clouds(kit, seed, n, y0, y1, s, cls) {
    const r = kit.rng(seed); let m = '<g class="' + cls + '">';
    for (let i = 0; i < n; i++) {
      const x = -260 + (2500 / n) * i + r() * 120, y = y0 + r() * (y1 - y0), k = s * (0.7 + r() * 0.6);
      m += '<g transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ') scale(' + k.toFixed(2) + ')">' +
        '<ellipse cx="0" cy="26" rx="170" ry="40" style="fill:var(--puffshade)"/>' +
        '<ellipse cx="-70" cy="0" rx="80" ry="52" style="fill:var(--puff)"/><ellipse cx="30" cy="-20" rx="100" ry="70" style="fill:var(--puff)"/><ellipse cx="110" cy="6" rx="70" ry="44" style="fill:var(--puff)"/>' +
        '<ellipse cx="0" cy="18" rx="160" ry="30" style="fill:var(--puff)"/><path d="M-20 -78 q50 -6 84 22" style="fill:none;stroke:var(--ground);stroke-width:10;stroke-linecap:round;opacity:.9"/></g>';
    }
    return m + '</g>';
  },
  // Funken hinter dem Schweif. pos(u) liefert die Schweifspitze zur Zeit u; jeder Funke ergibt sich aus t allein.
  sparkles(kit, n, cls) {
    const r = kit.rng(n + 3), P = 1.8, L = 1.5;
    const list = Array.from({ length: n }, (_, k) => ({ off: k * P / n, jx: (r() - 0.5) * 60, jy: (r() - 0.5) * 50, dx: -30 - r() * 50, dy: 50 + r() * 70, s: 0.6 + r() * 0.9, tw: 3 + r() * 3 }));
    const star = 'M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3 Z';
    return {
      markup: '<g class="' + cls + '">' + list.map((p, i) => '<path d="' + star + '" style="fill:' + (i % 3 ? 'var(--glint)' : 'var(--main)') + '"/>').join('') + '</g>',
      bind(g) { list.forEach((p, i) => { p.el = g.children[i]; }); },
      render(t, pos, on) {
        for (const p of list) {
          const age = (((t - p.off) % P) + P) % P;
          if (age > L || on === 0) { p.el.style.opacity = 0; continue; }
          const q = pos(t - age), f = age / L, sc = p.s * (1 - f) * (0.8 + 0.2 * Math.sin(t * p.tw));
          p.el.setAttribute('transform', 'translate(' + (q.x + p.jx + p.dx * age).toFixed(1) + ' ' + (q.y + p.jy + p.dy * age).toFixed(1) + ') rotate(' + (age * 60).toFixed(1) + ') scale(' + Math.max(0.01, sc).toFixed(3) + ')');
          p.el.style.opacity = ((f < 0.1 ? f * 10 : 1 - f) * (on == null ? 1 : on)).toFixed(3);
        }
      },
    };
  },
};
