/**
 * three-hero.js : « la cote en relief ».
 * Chaque colonne est une société cotée : hauteur = capitalisation (échelle
 * logarithmique), couleur = variation du jour, regroupement par secteur.
 * Données réelles : window.BRVM_DATA_READY (Drive, ou instantané embarqué).
 */
import * as THREE from "./vendor/three.module.min.js";

const stage = document.getElementById("stage");
const tip = document.getElementById("stageTip");
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

function webglOK() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; }
}

if (stage && webglOK()) window.BRVM_DATA_READY.then(build).catch(e => console.warn("[hero]", e));
else if (stage) stage.classList.add("no-webgl");

function build(data) {
  const SECTORS = ["Services financiers", "Télécommunications", "Consommation de base", "Consommation discrétionnaire", "Industriels", "Énergie", "Services publics"];
  const SECT_COL = ["#7b6dff", "#ff8a3d", "#2fdc8f", "#ffb27a", "#a59cff", "#ff5a74", "#5ad1ff"];
  const list = BRVM.actionsAsArray(data).map(a => {
    const l = BRVM.last(a), s = BRVM.societe(a.code);
    return { code: a.code, nom: BRVM.niceName(a.nom), cours: l.cours, v: l.variation || 0, cap: l.capGlob || 1, sect: s ? s.secteur : "Autres" };
  });
  const logs = list.map(a => Math.log10(a.cap));
  const lmin = Math.min(...logs), lmax = Math.max(...logs);

  const W = () => stage.clientWidth, H = () => stage.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setSize(W(), H());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x07080f, 18, 34);
  const camera = new THREE.PerspectiveCamera(38, W() / H(), 0.1, 100);
  const camR = 15.5, camY = 8.2;
  camera.position.set(0, camY, camR);
  camera.lookAt(0, 1.4, 0);

  scene.add(new THREE.AmbientLight(0x8f88ff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(6, 12, 8); scene.add(key);
  const pk = new THREE.PointLight(0xff8a3d, 30, 20); pk.position.set(-5, 4, -3); scene.add(pk);
  const pi = new THREE.PointLight(0x7b6dff, 40, 22); pi.position.set(5, 5, 4); scene.add(pi);

  const world = new THREE.Group(); scene.add(world);

  // Socle : disque + anneaux + rayons
  const disc = new THREE.Mesh(new THREE.CircleGeometry(6.6, 96), new THREE.MeshStandardMaterial({ color: 0x0d1020, roughness: .9, metalness: .1, transparent: true, opacity: .92 }));
  disc.rotation.x = -Math.PI / 2; world.add(disc);
  const ringMat = new THREE.LineBasicMaterial({ color: 0x3a3f66, transparent: true, opacity: .55 });
  [2.1, 3.4, 4.7, 6.0, 6.6].forEach(r => {
    const pts = []; for (let i = 0; i <= 128; i++) { const t = i / 128 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t) * r, 0.01, Math.sin(t) * r)); }
    world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ringMat));
  });

  // Disposition par secteur (part d'angle proportionnelle au nombre de sociétés)
  const bySect = {};
  list.forEach(a => (bySect[a.sect] = bySect[a.sect] || []).push(a));
  const order = SECTORS.filter(s => bySect[s]).concat(Object.keys(bySect).filter(s => !SECTORS.includes(s)));
  const total = list.length, gap = 0.06;
  let ang = -Math.PI / 2;
  const placed = [];
  order.forEach((s, si) => {
    const arr = bySect[s].sort((a, b) => b.cap - a.cap);
    const wedge = (Math.PI * 2 - gap * order.length) * arr.length / total;
    const rows = arr.length > 6 ? 3 : arr.length > 2 ? 2 : 1;
    const perRow = Math.ceil(arr.length / rows);
    arr.forEach((a, j) => {
      const row = Math.floor(j / perRow), k = j % perRow, inRow = Math.min(perRow, arr.length - row * perRow);
      const t = ang + wedge * (k + .5) / inRow;
      const r = 2.6 + row * 1.3 + (rows === 1 ? .65 : 0);
      placed.push({ ...a, x: Math.cos(t) * r, z: Math.sin(t) * r, h: 0.35 + (Math.log10(a.cap) - lmin) / (lmax - lmin || 1) * 4.6, col: SECT_COL[SECTORS.indexOf(s)] || "#8a8ea8" });
    });
    // arc de secteur sur le bord
    const pts = []; for (let i = 0; i <= 24; i++) { const t = ang + wedge * i / 24; pts.push(new THREE.Vector3(Math.cos(t) * 6.3, 0.02, Math.sin(t) * 6.3)); }
    const arc = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: SECT_COL[si] || 0x8a8ea8 }));
    world.add(arc);
    ang += wedge + gap;
  });

  const UP = new THREE.Color("#2fdc8f"), DOWN = new THREE.Color("#ff5a74"), FLAT = new THREE.Color("#7b6dff");
  const geo = new THREE.BoxGeometry(0.42, 1, 0.42); geo.translate(0, .5, 0);
  const mat = new THREE.MeshStandardMaterial({ roughness: .35, metalness: .25 });
  const cols = new THREE.InstancedMesh(geo, mat, placed.length);
  const capGeo = new THREE.BoxGeometry(0.44, 0.06, 0.44);
  const capMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  const caps = new THREE.InstancedMesh(capGeo, capMat, placed.length);
  const dummy = new THREE.Object3D(), c = new THREE.Color();
  placed.forEach((p, i) => {
    const base = p.v > 0 ? UP : p.v < 0 ? DOWN : FLAT;
    c.copy(base).lerp(new THREE.Color("#161a2a"), .45); cols.setColorAt(i, c);
    caps.setColorAt(i, base);
  });
  world.add(cols, caps);

  // Monogramme flottant au centre : le X de Xofa
  const xo = new THREE.Group();
  const barGeo = new THREE.BoxGeometry(2.1, .3, .3);
  const b1 = new THREE.Mesh(barGeo, new THREE.MeshStandardMaterial({ color: 0xff8a3d, emissive: 0xff6a1a, emissiveIntensity: .55, roughness: .3 }));
  const b2 = new THREE.Mesh(barGeo, new THREE.MeshStandardMaterial({ color: 0x7b6dff, emissive: 0x4a3df0, emissiveIntensity: .6, roughness: .3 }));
  b1.rotation.z = Math.PI / 4; b2.rotation.z = -Math.PI / 4;
  const core = new THREE.Mesh(new THREE.SphereGeometry(.24, 24, 24), new THREE.MeshBasicMaterial({ color: 0xf3efe6 }));
  xo.add(b1, b2, core); xo.position.y = 2.2; xo.scale.setScalar(.8); world.add(xo);

  // Poussière lumineuse
  const N = 260, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const r = 2 + Math.random() * 7, t = Math.random() * Math.PI * 2; pos[i * 3] = Math.cos(t) * r; pos[i * 3 + 1] = Math.random() * 7; pos[i * 3 + 2] = Math.sin(t) * r; }
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: 0xa59cff, size: .05, transparent: true, opacity: .7 }));
  scene.add(dust);

  // Interaction : glisser pour tourner, survol pour lire, clic pour ouvrir la fiche
  let rotY = 0.35, velY = REDUCED ? 0 : 0.0016, dragging = false, lastX = 0, tilt = 0, hover = -1, downAt = 0;
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  const el = renderer.domElement;
  el.addEventListener("pointerdown", e => { dragging = true; lastX = e.clientX; downAt = performance.now(); el.setPointerCapture(e.pointerId); el.style.cursor = "grabbing"; });
  el.addEventListener("pointerup", e => {
    dragging = false; el.style.cursor = "grab";
    if (performance.now() - downAt < 220 && hover >= 0) location.href = "detail.html?type=action&code=" + placed[hover].code;
  });
  el.addEventListener("pointermove", e => {
    const r = el.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    tilt = mouse.y * .06;
    if (dragging) { const dx = e.clientX - lastX; lastX = e.clientX; rotY += dx * .006; velY = dx * .0004; }
    pick(e.clientX - r.left, e.clientY - r.top);
  });
  el.addEventListener("pointerleave", () => { hover = -1; tip.classList.remove("show"); });

  function pick(px, py) {
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObject(cols, false)[0];
    hover = hit ? hit.instanceId : -1;
    if (hover >= 0) {
      const p = placed[hover];
      tip.innerHTML = `<b>${p.code}</b> · ${BRVM.esc(p.nom)}<br><span class="num">${BRVM.fmtNum(p.cours)} FCFA</span> <span class="${BRVM.pctClass(p.v)}">${BRVM.arrow(p.v)} ${BRVM.fmtPct(p.v)}</span><br><span class="muted">${p.sect} · cap. ${BRVM.fmtCompact(p.cap)}</span>`;
      tip.style.left = px + "px"; tip.style.top = py + "px"; tip.classList.add("show");
      el.style.cursor = "pointer";
    } else { tip.classList.remove("show"); if (!dragging) el.style.cursor = "grab"; }
  }

  // Boucle de rendu (en pause hors écran ou onglet caché)
  let visible = true, t0 = performance.now(), raf = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) loop(); }, { threshold: 0 }).observe(stage);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && visible && !raf) loop(); });
  const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

  function frame(now) {
    const t = (now - t0) / 1000;
    if (!dragging) { rotY += velY; velY += ((REDUCED ? 0 : 0.0016) - velY) * .02; }
    world.rotation.y = rotY;
    world.rotation.x += (tilt - world.rotation.x) * .05;
    placed.forEach((p, i) => {
      const g = REDUCED ? 1 : ease((t - .2 - i * .018) / 1.1);
      const hh = Math.max(.001, p.h * g) * (i === hover ? 1.06 : 1);
      dummy.position.set(p.x, 0, p.z); dummy.scale.set(1, hh, 1); dummy.updateMatrix(); cols.setMatrixAt(i, dummy.matrix);
      dummy.position.set(p.x, hh + .03, p.z); dummy.scale.set(i === hover ? 1.25 : 1, 1, i === hover ? 1.25 : 1); dummy.updateMatrix(); caps.setMatrixAt(i, dummy.matrix);
    });
    cols.instanceMatrix.needsUpdate = true; caps.instanceMatrix.needsUpdate = true;
    xo.rotation.y = t * .6; xo.position.y = 2.2 + Math.sin(t * 1.4) * .18;
    dust.rotation.y = -t * .02;
    renderer.render(scene, camera);
  }
  function loop() {
    raf = requestAnimationFrame(now => { raf = 0; frame(now); if (visible && !document.hidden) loop(); });
  }
  loop();

  new ResizeObserver(() => { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); }).observe(stage);

  // Légende des couleurs
  const lg = document.getElementById("stageLegend");
  if (lg) lg.innerHTML = `<span><i style="background:#2fdc8f"></i>En hausse</span><span><i style="background:#ff5a74"></i>En baisse</span><span><i style="background:#7b6dff"></i>Stable</span><span>Hauteur = capitalisation</span>`;
}
