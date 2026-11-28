"use client";
import { useEffect, useRef } from "react";
import type { MarketData } from "@/lib/market";
import { SECTEURS, SECT_COL, societe } from "@/lib/societes";
import { arrow, fmtCompact, fmtNum, fmtPct, niceName, pctClass } from "@/lib/format";

/**
 * « La cote en relief » : une colonne par société cotée.
 * Hauteur = capitalisation (échelle log), couleur = variation du jour, regroupement par secteur.
 */
export default function Hero3D({ data, progress, story = false }: { data: MarketData | null; progress?: { current: number }; story?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!data || !stage.current) return;
    let dispose = () => {};
    let cancelled = false;
    import("three").then(THREE => {
      if (cancelled || !stage.current) return;
      const el0 = stage.current, tipEl = tip.current!;
      const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
      try { const t = document.createElement("canvas"); if (!(t.getContext("webgl2") || t.getContext("webgl"))) return; } catch { return; }
      const list = Object.entries(data.actions).map(([code, s]) => {
        const l = s.history[s.history.length - 1], so = societe(code);
        return { code, nom: niceName(s.nom), cours: l.cours, v: l.variation || 0, cap: l.capGlob || 1, sect: so ? so.secteur : "Autres" };
      });
      const logs = list.map(a => Math.log10(a.cap)), lmin = Math.min(...logs), lmax = Math.max(...logs);
      const W = () => el0.clientWidth, H = () => el0.clientHeight;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(W(), H());
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el0.prepend(renderer.domElement);
      const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x06120e, 16, 36);
      const camera = new THREE.PerspectiveCamera(38, W() / H(), 0.1, 100);
      camera.position.set(0, 9.4, 18); camera.lookAt(0, 1.7, 0);
      scene.add(new THREE.AmbientLight(0x9fd8c0, 0.55));
      const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(6, 12, 8); scene.add(key);
      const pk = new THREE.PointLight(0xd8b36a, 30, 20); pk.position.set(-5, 4, -3); scene.add(pk);
      const pi = new THREE.PointLight(0x1fa37a, 40, 22); pi.position.set(5, 5, 4); scene.add(pi);
      const world = new THREE.Group(); scene.add(world);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(6.6, 96), new THREE.MeshStandardMaterial({ color: 0x0b1d17, roughness: 0.9, metalness: 0.1, transparent: true, opacity: 0.92 }));
      disc.rotation.x = -Math.PI / 2; world.add(disc);
      const ringMat = new THREE.LineBasicMaterial({ color: 0x2c4a3e, transparent: true, opacity: 0.55 });
      [2.1, 3.4, 4.7, 6.0, 6.6].forEach(r => {
        const pts = []; for (let i = 0; i <= 128; i++) { const t = (i / 128) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t) * r, 0.01, Math.sin(t) * r)); }
        world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ringMat));
      });
      const bySect: Record<string, typeof list> = {};
      list.forEach(a => (bySect[a.sect] = bySect[a.sect] || []).push(a));
      const order = SECTEURS.filter(s => bySect[s]).concat(Object.keys(bySect).filter(s => !SECTEURS.includes(s)));
      const total = list.length, gap = 0.06;
      let ang = -Math.PI / 2;
      const placed: (typeof list[number] & { x: number; z: number; h: number; sc: InstanceType<typeof THREE.Color> })[] = [];
      order.forEach(s => {
        const arr = bySect[s].sort((a, b) => b.cap - a.cap);
        const wedge = ((Math.PI * 2 - gap * order.length) * arr.length) / total;
        const rows = arr.length > 6 ? 3 : arr.length > 2 ? 2 : 1, perRow = Math.ceil(arr.length / rows);
        arr.forEach((a, j) => {
          const row = Math.floor(j / perRow), k = j % perRow, inRow = Math.min(perRow, arr.length - row * perRow);
          const t = ang + (wedge * (k + 0.5)) / inRow, r = 2.6 + row * 1.3 + (rows === 1 ? 0.65 : 0);
          placed.push({ ...a, x: Math.cos(t) * r, z: Math.sin(t) * r, h: 0.35 + ((Math.log10(a.cap) - lmin) / (lmax - lmin || 1)) * 4.6, sc: new THREE.Color(SECT_COL[s] || "#8c9a93") });
        });
        const pts = []; for (let i = 0; i <= 24; i++) { const t = ang + (wedge * i) / 24; pts.push(new THREE.Vector3(Math.cos(t) * 6.3, 0.02, Math.sin(t) * 6.3)); }
        world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: SECT_COL[s] || 0x8a8ea8 })));
        ang += wedge + gap;
      });
      const UP = new THREE.Color("#3ddc97"), DOWN = new THREE.Color("#f2545b"), FLAT = new THREE.Color("#c9d2cc"), DARK = new THREE.Color("#142a22");
      const geo = new THREE.BoxGeometry(0.42, 1, 0.42); geo.translate(0, 0.5, 0);
      const cols = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.25 }), placed.length);
      const caps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.44, 0.06, 0.44), new THREE.MeshBasicMaterial({ toneMapped: false }), placed.length);
      const c = new THREE.Color(), tmpC = new THREE.Color(), dummy = new THREE.Object3D(); let lastK = -1;
      placed.forEach((p, i) => { const b = story ? p.sc : p.v > 0 ? UP : p.v < 0 ? DOWN : FLAT; c.copy(b).lerp(DARK, 0.45); cols.setColorAt(i, c); caps.setColorAt(i, b); });
      world.add(cols, caps);
      const xo = new THREE.Group();
      const bar = new THREE.BoxGeometry(2.1, 0.3, 0.3);
      const b1 = new THREE.Mesh(bar, new THREE.MeshStandardMaterial({ color: 0xd8b36a, emissive: 0xb8893a, emissiveIntensity: 0.55, roughness: 0.3 }));
      const b2 = new THREE.Mesh(bar, new THREE.MeshStandardMaterial({ color: 0x1fa37a, emissive: 0x0f6e52, emissiveIntensity: 0.6, roughness: 0.3 }));
      b1.rotation.z = Math.PI / 4; b2.rotation.z = -Math.PI / 4;
      xo.add(b1, b2, new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), new THREE.MeshBasicMaterial({ color: 0xf3efe6 })));
      xo.position.y = 5.6; xo.scale.setScalar(0.9); world.add(xo);
      const N = 260, pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { const r = 2 + Math.random() * 7, t = Math.random() * Math.PI * 2; pos[i * 3] = Math.cos(t) * r; pos[i * 3 + 1] = Math.random() * 7; pos[i * 3 + 2] = Math.sin(t) * r; }
      const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: 0x5cd6a6, size: 0.05, transparent: true, opacity: 0.7 }));
      scene.add(dust);

      let rotY = 0.35, velY = REDUCED ? 0 : 0.0016, dragging = false, lastX = 0, tilt = 0, hover = -1, downAt = 0;
      const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), el = renderer.domElement;
      const pick = (px: number, py: number) => {
        ray.setFromCamera(mouse, camera);
        const hit = ray.intersectObject(cols, false)[0];
        hover = hit && hit.instanceId !== undefined ? hit.instanceId : -1;
        if (hover >= 0) {
          const p = placed[hover];
          tipEl.innerHTML = `<b>${p.code}</b> · ${p.nom}<br><span class="num">${fmtNum(p.cours)} FCFA</span> <span class="${pctClass(p.v)}">${arrow(p.v)} ${fmtPct(p.v)}</span><br><span class="muted">${p.sect} · cap. ${fmtCompact(p.cap)}</span>`;
          tipEl.style.left = px + "px"; tipEl.style.top = py + "px"; tipEl.classList.add("show"); el.style.cursor = "pointer";
        } else { tipEl.classList.remove("show"); if (!dragging) el.style.cursor = "grab"; }
      };
      const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; downAt = performance.now(); el.setPointerCapture(e.pointerId); };
      const up = () => { dragging = false; if (performance.now() - downAt < 220 && hover >= 0) window.location.href = `/detail?type=action&code=${placed[hover].code}`; };
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        tilt = mouse.y * 0.06;
        if (dragging) { const dx = e.clientX - lastX; lastX = e.clientX; rotY += dx * 0.006; velY = dx * 0.0004; }
        pick(e.clientX - r.left, e.clientY - r.top);
      };
      const leave = () => { hover = -1; tipEl.classList.remove("show"); };
      el.addEventListener("pointerdown", down); el.addEventListener("pointerup", up); el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);

      let visible = true, raf = 0;
      const t0 = performance.now();
      const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
      const frame = (now: number) => {
        const t = (now - t0) / 1000;
        if (!dragging) { rotY += velY; velY += ((REDUCED ? 0 : 0.0016) - velY) * 0.02; }
        world.rotation.y = rotY; world.rotation.x += (tilt - world.rotation.x) * 0.05;
        const sp = progress ? progress.current : 1;
        const rise = story ? Math.min(1, Math.max(0.12, (sp - 0.08) / 0.25)) : 1;
        const colorK = story ? Math.min(1, Math.max(0, (sp - 0.4) / 0.15)) : 1;
        const dolly = story ? Math.min(1, Math.max(0, (sp - 0.68) / 0.3)) : 0;
        camera.position.set(Math.sin(t * 0.05) * 0.6 + (story ? 2.4 - dolly * 2.4 : 0), 9.4 - dolly * 4.2, 18 - dolly * 6.5);
        camera.lookAt(story ? -4.4 + dolly * 4.4 : 0, 1.7 + dolly * 0.6, 0);
        if (Math.abs(colorK - lastK) > 0.01) { lastK = colorK; placed.forEach((p, i) => { const b = p.v > 0 ? UP : p.v < 0 ? DOWN : FLAT; tmpC.copy(p.sc).lerp(b, colorK); c.copy(tmpC).lerp(DARK, 0.42); cols.setColorAt(i, c); caps.setColorAt(i, tmpC); }); cols.instanceColor!.needsUpdate = true; caps.instanceColor!.needsUpdate = true; }
        placed.forEach((p, i) => {
          const g = (REDUCED ? 1 : ease((t - 0.2 - i * 0.018) / 1.1)) * (story ? Math.min(1, Math.max(0.12, ((progress ? progress.current : 1) - 0.08) / 0.25)) : 1), hh = Math.max(0.001, p.h * g) * (i === hover ? 1.06 : 1);
          dummy.position.set(p.x, 0, p.z); dummy.scale.set(1, hh, 1); dummy.updateMatrix(); cols.setMatrixAt(i, dummy.matrix);
          dummy.position.set(p.x, hh + 0.03, p.z); dummy.scale.set(i === hover ? 1.25 : 1, 1, i === hover ? 1.25 : 1); dummy.updateMatrix(); caps.setMatrixAt(i, dummy.matrix);
        });
        cols.instanceMatrix.needsUpdate = true; caps.instanceMatrix.needsUpdate = true;
        xo.rotation.y = t * 0.6; xo.position.y = 5.6 + Math.sin(t * 1.4) * 0.22; dust.rotation.y = -t * 0.02;
        renderer.render(scene, camera);
      };
      const loop = () => { raf = requestAnimationFrame(now => { raf = 0; frame(now); if (visible && !document.hidden) loop(); }); };
      const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) loop(); }); io.observe(el0);
      const vis = () => { if (!document.hidden && visible && !raf) loop(); }; document.addEventListener("visibilitychange", vis);
      const ro = new ResizeObserver(() => { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); }); ro.observe(el0);
      loop();
      dispose = () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", vis); renderer.dispose(); el.remove(); };
    });
    return () => { cancelled = true; dispose(); };
  }, [data, story]);  // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={story ? "story-stage" : "hero-stage"} ref={stage} aria-label="Visualisation 3D des sociétés cotées : hauteur selon la capitalisation, couleur selon la variation du jour">
      <div className={story ? "story-tip" : "stage-tip"} ref={tip} />
      {!story && <div className="stage-legend"><span><i style={{ background: "#3ddc97" }} />En hausse</span><span><i style={{ background: "#f2545b" }} />En baisse</span><span><i style={{ background: "#1fa37a" }} />Stable</span><span>Hauteur = capitalisation · glissez pour tourner</span></div>}
    </div>
  );
}
