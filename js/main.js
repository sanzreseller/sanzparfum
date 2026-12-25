(() => {
  const V = window.VN_VARIANTS, S = window.VN_STORE;
  const $ = (s, el = document) => el.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = () => innerWidth <= 920;
  const hasGsap = !!window.gsap;

  /* ================= Halaman 1: panggung botol ================= */
  const hero = $('#beranda'), stage = $('#stage'), svg = $('#leaders');
  const ratios = { vanilla: 761 / 1320, fresh: 774 / 1342, wood: 743 / 1350 };
  let active = 0, busy = false;

  const flacons = V.map((v, i) => {
    const el = document.createElement('div');
    el.className = 'flacon';
    el.innerHTML = `<div class="stand"></div><img class="bottle" src="assets/bottle-${v.id}.webp" alt="Botol Vanillora ${v.nama}" draggable="false">`;
    el.dataset.i = i;
    stage.appendChild(el);
    return el;
  });

  // posisi tiap urutan: 0 = paling depan, makin jauh makin kecil dan buram
  function slot(pos) {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (mobile()) {
      const h = H * .80;
      return [
        { cx: W * .40, base: H * .90, h, blur: 0, bright: 1, z: 3 },
        { cx: W * .72, base: H * .76, h: h * .60, blur: 2.5, bright: .8, z: 2 },
        { cx: W * .89, base: H * .64, h: h * .43, blur: 5, bright: .62, z: 1 }
      ][pos];
    }
    const h = Math.min(H * .63, W * .40);
    return [
      { cx: W * .590, base: H * .815, h, blur: 0, bright: 1, z: 3 },
      { cx: W * .787, base: H * .745, h: h * .62, blur: 3, bright: .8, z: 2 },
      { cx: W * .912, base: H * .685, h: h * .44, blur: 6.5, bright: .62, z: 1 }
    ][pos];
  }
  const posOf = i => (i - active + V.length) % V.length;
  const BASE_H = 600;

  function place(el, i, st) {
    const w = BASE_H * ratios[V[i].id];
    el.style.width = w + 'px';
    el.style.height = BASE_H + 'px';
    const s = st.h / BASE_H;
    el.style.transformOrigin = '50% 100%';
    el.style.transform = `translate(${st.cx - w / 2}px, ${st.base - BASE_H}px) scale(${s})`;
    el.style.filter = `blur(${st.blur / s}px) brightness(${st.bright})`;
    el._st = { ...st };
  }
  function layout() {
    flacons.forEach((el, i) => {
      const st = slot(posOf(i));
      place(el, i, st);
      el.style.zIndex = st.z;
      el.classList.toggle('front', posOf(i) === 0);
    });
  }

  /* ---- leader line + label ---- */
  const callouts = {};
  document.querySelectorAll('.callout').forEach(c => callouts[c.dataset.key] = c);
  const titles = { tutup: 'Tutup', varian: 'Varian', botol: 'Bahan botol' };

  function fillCallouts() {
    const v = V[active];
    for (const k in callouts) {
      $('strong', callouts[k]).textContent = k === 'varian' ? `Varian ${v.nama}` : titles[k];
      $('span', callouts[k]).textContent = v.callout[k];
    }
    $('#now-name').textContent = v.nama;
  }

  function drawLeaders(animate) {
    svg.innerHTML = '';
    if (mobile()) { Object.values(callouts).forEach(c => { c.style.left = c.style.top = ''; c.style.opacity = 1; }); return; }
    const W = hero.clientWidth, H = hero.clientHeight;
    const v = V[active], st = slot(0), bw = st.h * ratios[v.id];
    const x0 = st.cx - bw / 2, y0 = st.base - st.h;
    const LW = Math.min(210, W * .16);
    // label: [posisi x tepi garis, y garis, arah]
    const spec = {
      tutup:  { x: Math.min(x0 + bw + W * .035, W - LW - 30), y: Math.max(H * .17, 118), dir: 1 },
      varian: { x: x0 - W * .025, y: Math.max(H * .19, 128), dir: -1 },
      botol:  { x: x0 - W * .025, y: H * .815, dir: -1 }
    };
    let n = 0;
    for (const k in spec) {
      const { x, y, dir } = spec[k];
      const [ax, ay] = v.anchor[k];
      const px = x0 + ax * bw, py = y0 + ay * st.h;
      const endX = x + dir * LW;
      const elbow = x - dir * Math.min(26, Math.abs(px - x) * .4);
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.innerHTML = `<circle class="ring" cx="${px}" cy="${py}" r="9"/><circle cx="${px}" cy="${py}" r="3.2"/>
        <path d="M${px} ${py} L${elbow} ${y} L${endX} ${y}"/><circle cx="${endX}" cy="${y}" r="2"/>`;
      svg.appendChild(g);
      const c = callouts[k];
      c.style.width = LW + 'px';
      c.style.left = (dir > 0 ? x : endX) + 'px';
      c.classList.toggle('right-align', dir < 0);
      c.style.top = (y - $('strong', c).offsetHeight) + 'px';
      const path = $('path', g), len = path.getTotalLength();
      if (animate && hasGsap && !reduced) {
        const d = .12 * n++;
        gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: .8, delay: d, ease: 'power2.inOut' });
        gsap.fromTo(g.querySelectorAll('circle'), { opacity: 0 }, { opacity: 1, duration: .3, delay: d });
        gsap.fromTo(c, { opacity: 0, x: -dir * 14 }, { opacity: 1, x: 0, duration: .6, delay: d + .45, ease: 'power2.out' });
      } else { c.style.opacity = 1; }
    }
  }

  /* ---- ganti botol (sinematik) ---- */
  function show(next) {
    next = (next + V.length) % V.length;
    if (next === active || busy) return;
    if (!hasGsap || reduced) { active = next; layout(); fillCallouts(); drawLeaders(false); return; }
    busy = true;
    const from = flacons.map(f => ({ ...f._st }));
    const oldPos = flacons.map((_, i) => posOf(i));
    active = next;
    const tl = gsap.timeline({ onComplete: () => { busy = false; layout(); drawLeaders(true); } });
    const fade = mobile() ? [] : Object.values(callouts);
    tl.to([svg, ...fade], { opacity: 0, duration: .25 }, 0)
      .to('.bar', { scaleY: 1, duration: .45, ease: 'power2.out' }, 0)
      .add(() => { fillCallouts(); }, .3);
    flacons.forEach((el, i) => {
      const a = from[i], b = slot(posOf(i)), p = { t: 0 };
      const leaving = oldPos[i] === 0, arriving = posOf(i) === 0;
      tl.to(p, {
        t: 1, duration: 1.25, ease: 'power3.inOut',
        onUpdate: () => {
          const t = p.t, arc = Math.sin(Math.PI * t), mix = k => a[k] + (b[k] - a[k]) * t;
          place(el, i, {
            cx: mix('cx') + (leaving ? -arc * stage.clientWidth * .06 : 0),
            base: mix('base') + (arriving ? arc * 34 : -arc * 26),
            h: mix('h') * (arriving ? 1 + arc * .06 : 1),
            blur: mix('blur') + (leaving ? arc * 3 : 0),
            bright: mix('bright'), z: b.z
          });
          if (t > .45) { el.style.zIndex = b.z; el.classList.toggle('front', arriving); }
        }
      }, .05);
    });
    tl.fromTo('#sweep', { x: -hero.clientWidth * .3, opacity: 1, skewX: -16 }, { x: hero.clientWidth * 1.05, duration: 1.2, ease: 'power2.inOut' }, .1)
      .set('#sweep', { opacity: 0 })
      .fromTo(stage, { scale: 1 }, { scale: 1.045, duration: .65, ease: 'sine.inOut', yoyo: true, repeat: 1 }, .05)
      .to('.bar', { scaleY: 0, duration: .5, ease: 'power2.in' }, .9)
      .set(svg, { opacity: 1 }, 1.3);
    if (!mobile()) tl.set(Object.values(callouts), { opacity: 0 }, 1.29);
  }

  $('#next').onclick = () => show(active + 1);
  $('#prev').onclick = () => show(active - 1);
  let downX = null, swiped = false;
  stage.addEventListener('pointerdown', e => { downX = e.clientX; swiped = false; });
  addEventListener('pointerup', e => {
    if (downX === null) return;
    const d = e.clientX - downX; downX = null;
    if (Math.abs(d) > 45) { swiped = true; show(active + (d < 0 ? 1 : -1)); }
  });
  addEventListener('pointercancel', () => downX = null);
  stage.addEventListener('click', e => {
    const f = e.target.closest('.flacon');
    if (f && !swiped) show(+f.dataset.i);
  });
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); show(active + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(active - 1); }
  });

  /* ---- debu emas ---- */
  const dust = $('#dust'), dx = dust.getContext('2d');
  let motes = [], heroSeen = true;
  function sizeDust() {
    dust.width = hero.clientWidth; dust.height = hero.clientHeight;
    motes = Array.from({ length: Math.round(dust.width / 24) }, () => ({ x: Math.random() * dust.width, y: Math.random() * dust.height, r: Math.random() * 1.5 + .3, s: Math.random() * .22 + .05, p: Math.random() * 6.3 }));
  }
  function tickDust(t) {
    if (heroSeen) {
      dx.clearRect(0, 0, dust.width, dust.height);
      for (const m of motes) {
        m.y -= m.s; m.x += Math.sin(t / 2400 + m.p) * .12;
        if (m.y < -4) m.y = dust.height + 4;
        dx.fillStyle = `rgba(235,196,110,${.18 + .3 * Math.abs(Math.sin(t / 1600 + m.p))})`;
        dx.beginPath(); dx.arc(m.x, m.y, m.r, 0, 7); dx.fill();
      }
    }
    requestAnimationFrame(tickDust);
  }
  new IntersectionObserver(([e]) => heroSeen = e.isIntersecting).observe(hero);

  /* ================= Halaman 3: kemasan ================= */
  $('#box-grid').innerHTML = window.VN_BOXES.map(b => `
    <article class="pack ${b.id}">
      <img class="tint" src="assets/box-${b.id}.webp" alt="">
      <div class="glass">
        <div class="pop"><img src="assets/box-${b.id}.webp" alt="Kotak parfum Vanillora ${b.nama}" loading="lazy"></div>
        <div>
          <h3>${b.nama}</h3>
          <h4>Bahan</h4><p>${b.bahan}</p>
          <h4>Cara pengemasan</h4><ol>${b.cara.map(c => `<li>${c}</li>`).join('')}</ol>
        </div>
      </div>
    </article>`).join('');
  const packIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('out', e.isIntersecting)), { threshold: .45 });
  document.querySelectorAll('.pack').forEach(p => {
    packIO.observe(p);
    $('.pop', p).addEventListener('click', () => p.classList.toggle('big'));
  });

  /* ================= Halaman 4 dan 5 ================= */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wa = msg => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`;

  $('#address').textContent = S.alamat || 'Alamat toko belum diisi';
  $('#hours').textContent = S.jam || 'Jam buka belum diisi';
  if (S.mapsUrl) $('#maps-link').href = S.mapsUrl;
  else { $('#maps-link').setAttribute('aria-disabled', 'true'); $('#maps-hint').textContent = 'Tombol aktif setelah link Maps diisi di js/config.js.'; }

  $('#review-list').innerHTML = window.VN_REVIEWS.map(r => r.teks
    ? `<li><blockquote>${esc(r.teks)}</blockquote><cite>${esc(r.nama)}, pembeli ${esc(r.varian)}</cite></li>`
    : `<li class="sample"><blockquote>Tempat ulasan asli dari pembeli ${esc(r.varian)}.</blockquote><cite>Contoh slot, belum ada ulasan</cite></li>`).join('');
  const rl = $('#review-link');
  if (S.whatsapp) rl.href = wa('Halo Vanillora, ini ulasan saya: ');
  else { rl.href = '#lokasi'; rl.onclick = e => { e.preventDefault(); $('#review-hint').textContent = 'Nomor WhatsApp toko belum diisi.'; }; }

  $('#contacts').innerHTML = [['WhatsApp', S.whatsapp && '+' + S.whatsapp], ['Instagram', S.instagram && '@' + S.instagram], ['Email', S.email]]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v ? esc(v) : 'Belum diisi'}</dd></div>`).join('');

  $('#picks').innerHTML = V.map((v, i) => `<label><input type="radio" id="pick-${v.id}" name="varian" value="${v.nama}" ${i ? '' : 'checked'}>
    <img src="assets/bottle-${v.id}.webp" alt=""><span>${v.nama}</span></label>`).join('');
  let qty = 1;
  const setQty = n => { qty = Math.max(1, Math.min(99, n)); $('#qty').textContent = qty; };
  $('#minus').onclick = () => setQty(qty - 1);
  $('#plus').onclick = () => setQty(qty + 1);
  $('#order-form').addEventListener('submit', async e => {
    e.preventDefault();
    const nama = $('#nama').value.trim(), alamat = $('#kota').value.trim(), hint = $('#order-hint');
    if (!nama || !alamat) { hint.textContent = 'Isi nama dan alamat pengiriman dulu.'; (nama ? $('#kota') : $('#nama')).focus(); return; }
    const varian = $('input[name=varian]:checked').value;
    const msg = `Halo Vanillora, saya mau pesan:\nVarian: ${varian}\nJumlah: ${qty}\nNama: ${nama}\nAlamat: ${alamat}`;
    if (S.whatsapp) {
      hint.innerHTML = `<a class="link" target="_blank" rel="noopener" href="${wa(msg)}">Buka WhatsApp untuk mengirim pesanan</a>`;
      $('a', hint).click();
    } else {
      try { await navigator.clipboard.writeText(msg); hint.textContent = 'Nomor WhatsApp toko belum diisi. Pesananmu sudah disalin.'; }
      catch { hint.textContent = 'Nomor WhatsApp toko belum diisi di js/config.js.'; }
    }
  });

  /* ================= navigasi ================= */
  const nav = $('#nav'), links = [...nav.querySelectorAll('nav a')], sections = [...document.querySelectorAll('main section')];
  function onScroll() {
    const line = nav.offsetHeight / 2;
    const under = sections.find(s => { const r = s.getBoundingClientRect(); return r.top <= line && r.bottom > line; });
    nav.classList.toggle('light', under?.dataset.nav === 'light');
    const mid = sections.find(s => { const r = s.getBoundingClientRect(); return r.top <= innerHeight * .4 && r.bottom > innerHeight * .4; });
    links.forEach(a => a.classList.toggle('on', mid && a.hash === '#' + mid.id));
    // di halaman dengan warna gelap, nav diberi latar saat konten lewat di bawahnya
    nav.style.backgroundColor = under && under.dataset.nav === 'dark' && under.getBoundingClientRect().top < -40 ? 'rgba(18,13,5,.6)' : '';
    nav.style.backdropFilter = nav.style.backgroundColor ? 'blur(12px)' : '';
  }
  addEventListener('scroll', onScroll, { passive: true });

  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); drawLeaders(false); sizeDust(); }, 120); });

  layout(); fillCallouts(); sizeDust(); onScroll();
  if (!reduced) requestAnimationFrame(tickDust);
  (document.fonts?.ready || Promise.resolve()).then(() => drawLeaders(true));
})();
