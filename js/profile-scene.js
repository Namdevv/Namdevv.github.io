import * as THREE from "three";

(function () {
  "use strict";

  const canvas = document.getElementById("profile-canvas");
  if (!canvas) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer, scene, camera, constellation;
  let raf = 0;
  let scrollTarget = 0, scroll = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const root = document.documentElement;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
  } catch (err) {
    canvas.style.display = "none";
    return;
  }

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(48, 1, 0.1, 80);
  camera.position.set(0, 0, 9);

  const accent = new THREE.Color(0x22d3ee);
  const violet = new THREE.Color(0xa78bfa);
  const pink = new THREE.Color(0xf472b6);

  function makeConstellation() {
    const count = 950;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const ring = Math.sqrt(Math.random());
      const angle = Math.random() * Math.PI * 2;
      positions[i3] = Math.cos(angle) * ring * 13 + (Math.random() - 0.5) * 2;
      positions[i3 + 1] = Math.sin(angle) * ring * 7 + (Math.random() - 0.5) * 2;
      positions[i3 + 2] = (Math.random() - 0.5) * 8;

      const mix = Math.random();
      const c = mix < 0.48 ? accent : mix < 0.82 ? violet : pink;
      colors[i3] = c.r; colors[i3 + 1] = c.g; colors[i3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.035,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    constellation = new THREE.Points(geo, mat);
    scene.add(constellation);
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function updateScroll() {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollTarget = Math.min(1, Math.max(0, window.scrollY / max));
    root.style.setProperty("--profile-scroll", scrollTarget.toFixed(4));
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const t = now * 0.001;
    scroll += (scrollTarget - scroll) * 0.075;
    pointer.x += (pointer.tx - pointer.x) * 0.055;
    pointer.y += (pointer.ty - pointer.y) * 0.055;

    constellation.rotation.y = t * 0.025 + scroll * 1.15 + pointer.x * 0.12;
    constellation.rotation.x = -0.15 + pointer.y * 0.08;
    constellation.position.y = scroll * -3.4;

    camera.position.x = pointer.x * 0.34;
    camera.position.y = pointer.y * 0.18 - scroll * 0.38;
    camera.lookAt(0, -scroll * 1.2, 0);

    renderer.render(scene, camera);
  }

  makeConstellation();
  resize();
  updateScroll();

  window.addEventListener("resize", resize);
  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("pointermove", function (e) {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
  }, { passive: true });

  if (reduceMotion) {
    renderer.render(scene, camera);
  } else {
    raf = requestAnimationFrame(loop);
  }

  window.addEventListener("pagehide", function () {
    if (raf) cancelAnimationFrame(raf);
  });
})();
