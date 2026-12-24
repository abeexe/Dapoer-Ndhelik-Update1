// ===== MAKANAN 3D BERGERAK DI LATAR =====
(() => {
  if (!window.THREE) return;
  let r;
  try { r = new THREE.WebGLRenderer({ alpha: true, antialias: true }); } catch (e) { return; }
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  r.domElement.id = "latar3d";
  document.body.prepend(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, .1, 100);
  cam.position.z = 14;
  scene.add(new THREE.HemisphereLight(0xfff6e8, 0x8a5a35, .95));
  const sun = new THREE.DirectionalLight(0xffffff, .6); sun.position.set(4, 6, 8); scene.add(sun);

  const add = (g, geo, color, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: .55 }));
    m.position.set(x, y, z); g.add(m); return m;
  };
  const bola = s => new THREE.SphereGeometry(s, 24, 18);
  const tabung = (a, b, t) => new THREE.CylinderGeometry(a, b, t, 28);

  const paha = g => { // paha ayam goreng
    add(g, bola(.8), 0xc47a2c, 0, .45).scale.set(1, 1.2, .85);
    add(g, tabung(.2, .34, .9), 0xc47a2c, 0, -.45);
    add(g, tabung(.13, .13, .7), 0xfff3dc, 0, -1.1);
    [-.14, .14].forEach(x => add(g, bola(.18), 0xfff3dc, x, -1.48));
  };
  const tumpeng = g => { // nasi tumpeng di atas daun pisang
    add(g, new THREE.ConeGeometry(.9, 1.7, 32), 0xf2c230, 0, .4);
    add(g, tabung(1.4, 1.2, .18), 0x3f7a32, 0, -.55);
    for (let i = 0; i < 6; i++) add(g, bola(.2), i % 2 ? 0xc8432b : 0x6d9b3a, Math.cos(i * 1.05), -.35, Math.sin(i * 1.05));
  };
  const cabai = g => {
    add(g, new THREE.ConeGeometry(.35, 1.9, 20), 0xd3261c).rotation.z = Math.PI;
    add(g, bola(.35), 0xd3261c, 0, .95).scale.y = .6;
    add(g, tabung(.06, .1, .5), 0x4d8a2f, .08, 1.3).rotation.z = -.4;
  };
  const es = g => { // es jeruk
    add(g, tabung(.7, .52, 1.5), 0xf59a1f);
    add(g, tabung(.74, .7, .15), 0xfff3dc, 0, .8);
    add(g, tabung(.07, .07, 1.5), 0xd3261c, .3, 1.2).rotation.z = -.35;
    add(g, tabung(.45, .45, .14), 0xf7d23e, -.65, .85).rotation.x = Math.PI / 2;
  };

  // posisi: [jenis, x (-1..1), y (-1..1), ukuran]
  const items = [[paha,-.85,.6,1], [tumpeng,.82,.35,1], [cabai,.8,-.65,.9], [es,-.8,-.45,.9], [cabai,-.35,.88,.6], [paha,.4,-.92,.65]]
    .map(([buat, x, y, s], i) => {
      const g = new THREE.Group(); buat(g); scene.add(g);
      return { g, x, y, s, i };
    });

  const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function gambar(ms = 0) {
    const t = ms / 1000;
    items.forEach(({ g, i }) => {
      g.position.y = g.userData.y + Math.sin(t * .8 + i * 1.7) * .4;
      g.rotation.set(.25 + Math.sin(t * .5 + i) * .2, t * .45 + i, Math.sin(t * .35 + i) * .3);
    });
    r.render(scene, cam);
  }
  function ukur() {
    r.setSize(innerWidth, innerHeight);
    cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
    const h = Math.tan(Math.PI / 8) * cam.position.z, w = h * cam.aspect;
    const skala = Math.max(.55, Math.min(1, cam.aspect));
    items.forEach(({ g, x, y, s }) => { g.position.x = x * w; g.userData.y = y * h; g.scale.setScalar(s * skala); });
    gambar();
  }
  addEventListener("resize", ukur);
  ukur();
  if (!diam) r.setAnimationLoop(gambar);
})();