/* Halaman 2: botol 3D (model dari Blender) + carousel varian */
(() => {
  const V = window.VN_VARIANTS;
  const $ = s => document.querySelector(s);
  const section = $('#aroma'), host = $('#viewer'), wrap = host.parentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!window.gsap;
  let cur = 0, api = null;

  /* ---- teks, foto, dan warna ---- */
  $('#a-tabs').setAttribute('role', 'tablist');
  $('#a-tabs').innerHTML = V.map((v, i) => `<button role="tab" aria-selected="${!i}" data-i="${i}">${v.nama}</button>`).join('');
  function fill() {
    const v = V[cur];
    $('#a-name').textContent = v.nama;
    $('#a-lead').textContent = v.lead;
    $('#a-notes').innerHTML = v.notes.map(([k, t]) => `<div><dt>${k}</dt><dd>${t}</dd></div>`).join('');
    $('#a-wear').textContent = v.wear;
    $('#shot-spray').src = `assets/spray-${v.id}.webp`;
    $('#shot-base').src = `assets/base-${v.id}.webp`;
    $('#shot-logo').src = `assets/logo-${v.id}.webp`;
    $('#viewer-photo').src = `assets/bottle-${v.id}.webp`;
    document.querySelectorAll('#a-tabs button').forEach((b, i) => b.setAttribute('aria-selected', i === cur));
  }

  const colors = { c1: V[0].bg[0], c2: V[0].bg[1] };
  function paint() {
    section.style.setProperty('--c1', colors.c1);
    section.style.setProperty('--c2', colors.c2);
    section.style.backgroundColor = colors.c2;
    api?.background();
  }

  function go(next, dir) {
    next = (next + V.length) % V.length;
    if (next === cur) return;
    cur = next;
    const v = V[cur], parts = ['#info', '#shots'];
    if (!hasGsap || reduced) { colors.c1 = v.bg[0]; colors.c2 = v.bg[1]; fill(); paint(); api?.variant(cur); return; }
    gsap.killTweensOf([colors, ...parts.map($)]);
    gsap.to(colors, { c1: v.bg[0], c2: v.bg[1], duration: 1, ease: 'power2.inOut', onUpdate: paint });
    gsap.timeline()
      .to(parts, { opacity: 0, x: -40 * dir, duration: .3, ease: 'power2.in' })
      .add(fill)
      .fromTo(parts, { opacity: 0, x: 40 * dir }, { opacity: 1, x: 0, duration: .65, ease: 'power3.out', stagger: .08 });
    gsap.fromTo('#viewer-photo', { x: 70 * dir, filter: 'blur(10px) drop-shadow(0 30px 34px rgba(0,0,0,.5))' }, { x: 0, filter: 'blur(0px) drop-shadow(0 30px 34px rgba(0,0,0,.5))', duration: .9, delay: .3, ease: 'power3.out' });
    api?.spin(cur, dir);
  }
  $('#a-next').onclick = () => go(cur + 1, 1);
  $('#a-prev').onclick = () => go(cur - 1, -1);
  $('#a-tabs').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i, +b.dataset.i > cur ? 1 : -1); };
  addEventListener('keydown', e => {
    const r = section.getBoundingClientRect();
    if (r.top > innerHeight * .4 || r.bottom < innerHeight * .6 || /INPUT/.test(e.target.tagName) || e.target.id === 'stage') return;
    if (e.key === 'ArrowRight') go(cur + 1, 1);
    if (e.key === 'ArrowLeft') go(cur - 1, -1);
  });
  let sx = null;
  [$('#info'), $('#shots')].forEach(el => {
    el.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
    el.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 60) go(cur + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); });
  });

  function mode(photo) {
    wrap.classList.toggle('photo', photo);
    $('#mode-photo').setAttribute('aria-pressed', photo);
    $('#mode-3d').setAttribute('aria-pressed', !photo);
  }
  $('#mode-photo').onclick = () => mode(true);
  $('#mode-3d').onclick = () => mode(false);

  /* ---- 3D ---- */
  function init3d() {
    const T = window.THREE;
    const renderer = new T.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    host.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-label', 'Model 3D botol, tarik untuk memutar');
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(27, 1, .1, 100);
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new T.RoomEnvironment(), .02).texture;

    const bgC = document.createElement('canvas'); bgC.width = bgC.height = 512;
    const bx = bgC.getContext('2d');
    const bgT = new T.CanvasTexture(bgC); bgT.encoding = T.sRGBEncoding;
    scene.background = bgT;

    const key = new T.DirectionalLight(0xfff0d8, .9); key.position.set(-4, 6, 6); scene.add(key);
    const rim = new T.DirectionalLight(0xffc870, 1.4); rim.position.set(5, 3, -4); scene.add(rim);

    const gold = new T.MeshStandardMaterial({ color: 0xe0ad4c, metalness: 1, roughness: .2, envMapIntensity: 1.25 });
    const glassBase = { color: 0xffffff, metalness: 0, roughness: .03, transmission: 1, ior: 1.45, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.5, specularIntensity: 1 };
    const glass = new T.MeshPhysicalMaterial({ ...glassBase, thickness: .35 });
    const crystal = new T.MeshPhysicalMaterial({ ...glassBase, thickness: .7, ior: 1.6, envMapIntensity: 2.2, flatShading: true });
    const liquid = new T.MeshPhysicalMaterial({ color: V[0].liquid, roughness: .1, metalness: .25, clearcoat: 1, envMapIntensity: .9 });
    const paper = new T.MeshBasicMaterial({ color: 0xf2eadc });
    const white = new T.MeshStandardMaterial({ color: 0xf2f2f2, roughness: .3 });

    const loader = new T.TextureLoader();
    const labels = V.map(v => { const t = loader.load(window.VN_LABELS[v.id]); t.encoding = T.sRGBEncoding; t.flipY = true; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; });

    const turn = new T.Group(); scene.add(turn);
    const stand = new T.Group();
    const top = new T.Mesh(new T.CylinderGeometry(1.55, 1.62, .34, 96), new T.MeshStandardMaterial({ color: 0x140d04, metalness: .3, roughness: .42, envMapIntensity: .22 }));
    top.position.y = -.19; stand.add(top);
    [-.015, -.36].forEach(y => { const r = new T.Mesh(new T.TorusGeometry(y < -.1 ? 1.62 : 1.55, .022, 12, 120), gold); r.rotation.x = Math.PI / 2; r.position.y = y; stand.add(r); });
    scene.add(stand);

    const bin = Uint8Array.from(atob(window.VN_MODEL), c => c.charCodeAt(0)).buffer;
    new T.GLTFLoader().parse(bin, '', g => {
      g.scene.traverse(o => {
        if (!o.isMesh) return;
        const n = o.material.name;
        if (n === 'Glass') o.material = glass;
        else if (n === 'Crystal') o.material = crystal;
        else if (n === 'Liquid') o.material = liquid;
        else if (n === 'Gold') o.material = gold;
        else if (n === 'White') o.material = white;
        else if (n === 'Label') {
          o.material = paper;
          // UV glTF dimulai dari atas, sedangkan tekstur di-flip: balik V
          const uv = o.geometry.attributes.uv;
          for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
          paper.map = labels[cur]; paper.color.set(0xffffff); paper.needsUpdate = true;
        }
      });
      turn.add(g.scene);
    }, err => { console.warn(err); mode(true); });

    function background() {
      const g = bx.createRadialGradient(256, 235, 10, 256, 256, 256);
      g.addColorStop(0, colors.c1); g.addColorStop(1, colors.c2);
      bx.fillStyle = colors.c2; bx.fillRect(0, 0, 512, 512);
      bx.fillStyle = g; bx.fillRect(0, 0, 512, 512);
      bgT.needsUpdate = true;
    }
    function resize() {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const halfTan = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
      const dist = Math.max(3.05 / halfTan, 2.2 / (halfTan * camera.aspect));
      camera.position.set(0, 2.35, dist);
      camera.lookAt(0, 1.38, 0);
      camera.updateProjectionMatrix();
    }
    function variant(i) {
      liquid.color.set(V[i].liquid);
      if (paper.map) paper.map = labels[i];
    }
    let extra = 0, rot = -.35, vel = 0, drag = null, seen = false;
    function spin(i, dir) {
      const p = { t: 0 }; let swapped = false, last = 0;
      gsap.to(p, {
        t: 1, duration: 1.1, ease: 'power3.inOut',
        onUpdate: () => {
          extra += (p.t - last) * Math.PI * 2 * dir; last = p.t;
          if (!swapped && p.t > .5) { swapped = true; variant(i); }
          turn.position.y = Math.sin(Math.PI * p.t) * .28;
        }
      });
    }
    const el = renderer.domElement;
    el.addEventListener('pointerdown', e => { drag = e.clientX; vel = 0; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (drag === null) return; vel = (e.clientX - drag) * .01; rot += vel; drag = e.clientX; });
    el.addEventListener('pointerup', () => drag = null);
    el.addEventListener('pointercancel', () => drag = null);

    new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(host);
    new ResizeObserver(resize).observe(host);
    let idle = 0;
    renderer.setAnimationLoop(t => {
      if (!seen || wrap.classList.contains('photo')) return;
      if (drag === null) {
        rot += vel; vel *= .93;
        if (!reduced && Math.abs(vel) < .001) { idle += .006; rot += Math.cos(idle) * .0026; }
      }
      turn.rotation.y = rot + extra;
      renderer.render(scene, camera);
    });
    api = { background, variant, spin };
    background(); resize();
  }

  fill();
  try {
    if (!window.THREE || !window.THREE.GLTFLoader) throw new Error('three.js tidak termuat');
    init3d();
  } catch (err) {
    console.warn(err);
    mode(true);
    $('.view-toggle').hidden = true;
  }
  paint();
})();
