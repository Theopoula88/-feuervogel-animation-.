const { seg, eo, eio, lerp, clamp } = kit;
// Rueckflug von rechts: schnell herein, dann sanft zum Schweben ueber dem Namen.
const ankE = (p) => 1 - (1 - p) * (1 - p);
const ankB = (t) => {
  if (t < 0) return { x: 2150 - 1093 * t, y: 520 };
  const p = Math.min(1, t / 2.8);
  return { x: lerp(2150, 640, ankE(p)), y: lerp(520, 300, eio(p)) - 70 * Math.sin(Math.PI * p) };
};
kit.scene('ankunft', {
  init(kit) {
    this.aur = W.aurora(kit, 4, 'ankunft-aurora');
    this.spark = W.sparkles(kit, 22, 'ankunft-sparks');
    kit.stage.append(kit.h('<div class="ground"><div class="sky ankunft-sky"></div>' +
      '<svg class="art ankunft-far" viewBox="0 0 1920 1080">' + this.aur.markup + W.clouds(kit, 3, 7, 830, 910, 0.8, 'ankunft-bank') + '</svg>' +
      '<svg class="art ankunft-near" viewBox="0 0 1920 1080">' + W.clouds(kit, 11, 5, 1085, 1120, 1.5, 'ankunft-puffs') + '</svg>' +
      '<div class="calm" style="left:20px;top:560px;width:1760px;height:460px"></div>' +
      '<svg class="art ankunft-mid" viewBox="0 0 1920 1080">' + this.spark.markup + '<path class="ankunft-thread" pathLength="1" style="fill:none;stroke:var(--main);stroke-width:7;stroke-linecap:round;stroke-dasharray:1 1"/>' + W.bird('ankunft-b') + '</svg>' +
      '<div class="words ankunft-words" style="left:160px;bottom:250px"><p class="line ankunft-line" style="font-size:132px;max-width:1600px">teas creative team</p></div>' +
      '<div class="edge"></div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.aur.bind(q('.ankunft-aurora'));
    this.spark.bind(q('.ankunft-sparks'));
    const box = q('.ankunft-words'), line = q('.ankunft-line');
    line.innerHTML = line.textContent.split(' ').map((w) => '<span class="ankunft-w" style="display:inline-block">' + kit.esc(w) + '</span>').join(' ');
    this.ws = Array.from(kit.stage.querySelectorAll('.ankunft-w'));
    const bl = box.offsetLeft, bt = box.offsetTop;
    this.fin = this.ws.map((el) => ({ x: bl + el.offsetLeft + el.offsetWidth / 2, y: bt + el.offsetTop + el.offsetHeight / 2 }));
    const first = this.ws[0], last = this.ws[this.ws.length - 1];
    const x0 = bl + first.offsetLeft, xr = bl + last.offsetLeft + last.offsetWidth, y = bt + last.offsetTop + last.offsetHeight + 14, w = xr - x0;
    this.thread = q('.ankunft-thread');
    this.thread.setAttribute('d', 'M' + x0 + ' ' + y + ' C' + (x0 + w * 0.3) + ' ' + (y + 18) + ' ' + (x0 + w * 0.62) + ' ' + (y - 12) + ' ' + xr + ' ' + (y + 6));
    this.b = W.birdParts(q('.ankunft-b'), 'ankunft-b');
    Object.assign(this, { box, sky: q('.ankunft-sky'), far: q('.ankunft-far'), bank: q('.ankunft-bank'), puffs: q('.ankunft-puffs') });
  },
  render(t) {
    W.sky(this.sky, lerp(0.45, 0.6, seg(t, 0, 5.5)));
    this.far.style.transform = 'scale(' + lerp(1.035, 1.05, eio(seg(t, 0, 5.5))).toFixed(4) + ')';
    this.bank.setAttribute('transform', 'translate(' + (-48 - 5 * t).toFixed(1) + ' 0)');
    this.puffs.setAttribute('transform', 'translate(' + (-228 - 24 * t).toFixed(1) + ' 0)');
    this.aur.render(t + 9.5);
    const B = ankB(t), flap = lerp(1, 0.35, seg(t, 2.2, 3.4));
    W.poseBird(this.b, t, B.x + 8 * Math.sin(t * 0.9), B.y, lerp(10, 0, seg(t, 1.2, 3)), 0.75, -1, flap);
    this.spark.render(t, (tt) => { const p = ankB(tt); return { x: p.x + 230, y: p.y + 15 }; }, lerp(1, 0.5, seg(t, 2.8, 3.6)));
    const D = [0.55, 1.0, 1.45], S = [1.0, 1.3, 1.6];
    this.ws.forEach((el, i) => {
      const tr = ankB(t - D[i]), p = eio(seg(t, S[i], S[i] + 0.9)), f = this.fin[i];
      const dx = (tr.x + 60 - f.x) * (1 - p), dy = (tr.y - 95 - f.y) * (1 - p);
      el.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) rotate(' + (-6 * (1 - p)).toFixed(2) + 'deg)';
    });
    this.box.style.transform = 'translateX(' + (-2 * t).toFixed(2) + 'px)';
    this.thread.style.strokeDashoffset = (1 - eio(seg(t, 2.6, 3.5))).toFixed(4);
  },
});
