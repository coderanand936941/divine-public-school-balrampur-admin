/**
 * ============================================================================
 *  DIVINE PUBLIC SCHOOL, BALRAMPUR — REAL 3D WEBGL SCENES (THREE.JS)
 * ============================================================================
 *  Real-time interactive 3D scenes with mouse/touch drag orbit, PBR materials,
 *  3-point studio lighting, reduced-motion support, and WebGL fallback.
 *
 *  Exports:
 *    - mountHeroCampus3D(container)
 *    - mountCampusTour3D(container, onZoneChange)
 *    - mountTrophyShelf3D(container)
 *    - mountAdminEcosystem3D(container)
 *    - mountAmbientOrbs3D(container)
 * ============================================================================
 */

const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
let threePromise = null;

async function loadThree() {
  if (!threePromise) {
    threePromise = import(THREE_URL).catch((err) => {
      console.warn("[DPS 3D] Three.js failed to load:", err?.message || err);
      return null;
    });
  }
  return threePromise;
}

function renderFallback(container, label = "Divine Public School 3D") {
  container.innerHTML = `
    <div class="webgl-fallback">
      <div>
        <div class="webgl-fallback-emblem">DPS</div>
        <div style="font-weight:700;letter-spacing:0.06em;text-transform:uppercase;font-size:0.8rem;">${label}</div>
        <div style="font-size:0.78rem;opacity:0.7;margin-top:0.35rem;">Balrampur, Uttar Pradesh</div>
      </div>
    </div>
  `;
}

function createRenderer(THREE, container) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth || 400, container.clientHeight || 360);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  container.innerHTML = "";
  container.appendChild(renderer.domElement);
  return renderer;
}

function attachResize(container, camera, renderer) {
  const resize = () => {
    const w = container.clientWidth || 400;
    const h = container.clientHeight || 360;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  const ro = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
  ro?.observe(container);
  window.addEventListener("resize", resize);
  return () => {
    ro?.disconnect();
    window.removeEventListener("resize", resize);
  };
}

function attachPointerOrbit(el, state) {
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  const onDown = (e) => {
    dragging = true;
    lastX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    lastY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
  };
  const onMove = (e) => {
    const x = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    const y = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
    const rect = el.getBoundingClientRect();
    state.pointerX = ((x - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    state.pointerY = ((y - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    if (!dragging) return;
    state.targetRotY += (x - lastX) * 0.008;
    state.targetRotX = Math.max(-0.45, Math.min(0.55, state.targetRotX + (y - lastY) * 0.005));
    lastX = x;
    lastY = y;
  };
  const onUp = () => { dragging = false; };

  el.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  return () => {
    el.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
  };
}

/**
 * 1. HERO INTERACTIVE 3D ACADEMY CREST & FLOATING CAMPUS WORLD
 */
export async function mountHeroCampus3D(container) {
  if (!container) return null;
  const THREE = await loadThree();
  if (!THREE) { renderFallback(container, "Interactive 3D Crest"); return null; }
  const renderer = createRenderer(THREE, container);
  if (!renderer) { renderFallback(container, "Interactive 3D Crest"); return null; }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, (container.clientWidth || 480) / (container.clientHeight || 440), 0.1, 100);
  camera.position.set(0, 2.7, 9.2);
  camera.lookAt(0, 0.7, 0);

  // Studio 3-point + hemisphere lighting
  scene.add(new THREE.HemisphereLight(0xf6e6c3, 0x102042, 0.95));
  const key = new THREE.DirectionalLight(0xffe0a3, 2.1);
  key.position.set(6, 9, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x3ccbb9, 1.3);
  rim.position.set(-7, 4, -5);
  scene.add(rim);

  const warmGlow = new THREE.PointLight(0xd9a84e, 2.2, 16);
  warmGlow.position.set(0, 2.5, 2.2);
  scene.add(warmGlow);

  // Shared materials
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b960, metalness: 0.86, roughness: 0.22 });
  const navyMat = new THREE.MeshStandardMaterial({ color: 0x11264d, metalness: 0.3, roughness: 0.45 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf4eee0, metalness: 0.08, roughness: 0.36 });
  const tealGlass = new THREE.MeshStandardMaterial({ color: 0x3ccbb9, emissive: 0x1b7a70, emissiveIntensity: 0.45, metalness: 0.5, roughness: 0.18 });
  const winGlow = new THREE.MeshStandardMaterial({ color: 0xffe4a3, emissive: 0xd9a84e, emissiveIntensity: 0.9, roughness: 0.2 });

  const world = new THREE.Group();
  scene.add(world);

  // Stepped floating circular island plinth
  const plinthBase = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.1, 0.45, 48), navyMat);
  plinthBase.position.y = -0.55;
  plinthBase.receiveShadow = true;
  world.add(plinthBase);

  const plinthTop = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.65, 0.18, 48), marbleMat);
  plinthTop.position.y = -0.24;
  plinthTop.receiveShadow = true;
  world.add(plinthTop);

  const goldRim = new THREE.Mesh(new THREE.TorusGeometry(2.52, 0.055, 16, 80), goldMat);
  goldRim.rotation.x = Math.PI / 2;
  goldRim.position.y = -0.23;
  world.add(goldRim);

  // Stylized Classical School Building
  const building = new THREE.Group();
  world.add(building);

  const mainHall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 1.45), marbleMat);
  mainHall.position.y = 0.42;
  mainHall.castShadow = true;
  mainHall.receiveShadow = true;
  building.add(mainHall);

  // Side wings
  [-1.55, 1.55].forEach((x) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.86, 1.15), marbleMat);
    wing.position.set(x, 0.28, 0.05);
    wing.castShadow = true;
    building.add(wing);

    const wingRoof = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 1.25), navyMat);
    wingRoof.position.set(x, 0.74, 0.05);
    building.add(wingRoof);

    // Glowing wing windows
    for (let i = -1; i <= 1; i += 2) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.05), winGlow);
      w.position.set(x + i * 0.2, 0.3, 0.63);
      building.add(w);
    }
  });

  // Grand portico columns
  for (let i = -2; i <= 2; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.92, 16), goldMat);
    col.position.set(i * 0.42, 0.32, 0.82);
    col.castShadow = true;
    building.add(col);
  }

  // Front arch door & windows
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.08), navyMat);
  door.position.set(0, 0.14, 0.74);
  building.add(door);
  [-0.85, 0.85].forEach((x) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.06), winGlow);
    win.position.set(x, 0.48, 0.73);
    building.add(win);
  });

  // Cornice & Roof
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.14, 1.72), navyMat);
  cornice.position.y = 1.04;
  building.add(cornice);

  // Classical Gold Dome
  const domeDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.38, 32), marbleMat);
  domeDrum.position.y = 1.28;
  building.add(domeDrum);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.68, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), goldMat);
  dome.position.y = 1.46;
  dome.castShadow = true;
  building.add(dome);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.58, 12), goldMat);
  spire.position.y = 2.38;
  building.add(spire);

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), tealGlass);
  beacon.position.y = 2.7;
  building.add(beacon);

  // Armillary Golden Orbit Rings
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.032, 16, 96), goldMat);
  ring1.rotation.set(1.18, 0.25, 0);
  world.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.022, 16, 96), tealGlass);
  ring2.rotation.set(0.55, -0.5, 0.4);
  world.add(ring2);

  // Orbiting 3D Graduation Cap
  const capGroup = new THREE.Group();
  const capBoard = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.07, 0.95), navyMat);
  capBoard.rotation.y = Math.PI / 4;
  capGroup.add(capBoard);
  const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.24, 24), navyMat);
  capCrown.position.y = -0.14;
  capGroup.add(capCrown);
  const capBtn = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), goldMat);
  capBtn.position.y = 0.05;
  capGroup.add(capBtn);
  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.035, 0.42, 8), goldMat);
  tassel.position.set(0.36, -0.14, 0.26);
  tassel.rotation.z = -0.25;
  capGroup.add(tassel);
  world.add(capGroup);

  // Orbiting 3D Open Book
  const bookGroup = new THREE.Group();
  const coverMat = new THREE.MeshStandardMaterial({ color: 0xb8852b, metalness: 0.45, roughness: 0.35 });
  const leftPage = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.7), marbleMat);
  leftPage.position.set(-0.26, 0.04, 0);
  leftPage.rotation.z = 0.22;
  const rightPage = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.7), marbleMat);
  rightPage.position.set(0.26, 0.04, 0);
  rightPage.rotation.z = -0.22;
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.74), coverMat);
  bookGroup.add(leftPage, rightPage, spine);
  world.add(bookGroup);

  // Orbiting Knowledge Gems (polyhedra)
  const gems = [];
  const gemGeos = [
    new THREE.OctahedronGeometry(0.18),
    new THREE.IcosahedronGeometry(0.16),
    new THREE.DodecahedronGeometry(0.17)
  ];
  for (let i = 0; i < 6; i++) {
    const gem = new THREE.Mesh(gemGeos[i % gemGeos.length], i % 2 === 0 ? tealGlass : goldMat);
    gem.userData = { angle: (i / 6) * Math.PI * 2, radius: 3.15 + (i % 2) * 0.35, yOffset: (i % 3 - 1) * 0.75 };
    world.add(gem);
    gems.push(gem);
  }

  // Starfield Dust
  const dustCount = 220;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const r = 4.2 + Math.random() * 5.2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    dustPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    dustPos[i * 3 + 1] = r * Math.cos(phi) * 0.7 + 0.5;
    dustPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0xf6dc9b, size: 0.048, transparent: true, opacity: 0.78 })
  );
  scene.add(dust);

  const state = { pointerX: 0, pointerY: 0, targetRotX: 0.08, targetRotY: -0.35 };
  const cleanupOrbit = attachPointerOrbit(container, state);
  const cleanupResize = attachResize(container, camera, renderer);

  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let rafId = 0;
  let t = 0;

  const animate = () => {
    rafId = requestAnimationFrame(animate);
    if (document.hidden) return;
    t += reducedMotion ? 0.002 : 0.011;

    world.rotation.y += ((state.targetRotY + Math.sin(t * 0.45) * 0.25 + state.pointerX * 0.22) - world.rotation.y) * 0.05;
    world.rotation.x += ((state.targetRotX + state.pointerY * 0.1) - world.rotation.x) * 0.05;
    world.position.y = Math.sin(t * 1.1) * 0.1;

    ring1.rotation.z = t * 0.28;
    ring2.rotation.z = -t * 0.22;

    capGroup.position.set(Math.cos(t * 0.9) * 2.95, 1.55 + Math.sin(t * 1.8) * 0.22, Math.sin(t * 0.9) * 1.85);
    capGroup.rotation.y = t * 0.9;
    capGroup.rotation.z = Math.sin(t * 1.2) * 0.12;

    bookGroup.position.set(Math.cos(t * 0.75 + Math.PI) * 2.85, 0.75 + Math.cos(t * 1.5) * 0.2, Math.sin(t * 0.75 + Math.PI) * 1.9);
    bookGroup.rotation.y = -t * 0.6;
    bookGroup.rotation.x = 0.25 + Math.sin(t) * 0.1;

    gems.forEach((g, idx) => {
      const a = g.userData.angle + t * (idx % 2 === 0 ? 0.55 : -0.42);
      g.position.set(Math.cos(a) * g.userData.radius, 0.8 + g.userData.yOffset + Math.sin(t * 2 + idx) * 0.16, Math.sin(a) * g.userData.radius * 0.75);
      g.rotation.x += 0.015;
      g.rotation.y += 0.02;
    });

    dust.rotation.y = t * 0.03;
    beacon.scale.setScalar(1 + Math.sin(t * 3.5) * 0.18);

    renderer.render(scene, camera);
  };
  animate();

  return () => {
    cancelAnimationFrame(rafId);
    cleanupOrbit();
    cleanupResize();
    renderer.dispose();
  };
}

/**
 * 2. INTERACTIVE 3D CAMPUS TOUR DIORAMA (Switchable Zones)
 */
const CAMPUS_ZONES = {
  overview: { label: "Full Campus Overview", cam: [11, 8.5, 12], look: [0, 0.4, 0], desc: "Complete 3D architectural layout of Divine Public School, Balrampur — smart academic wings, library dome, STEM lab, courtyard & sports ground." },
  "main-wing": { label: "Academic Main Wing", cam: [0, 4.2, 7.6], look: [0, 1.1, -1.6], desc: "Three-storey air-ventilated smart classroom block with digital boards, CCTV corridors, and wide staircases." },
  "library-dome": { label: "Digital Library Dome", cam: [-6.4, 3.8, 5.2], look: [-3.2, 1.1, -0.4], desc: "Central golden-domed knowledge library housing 8,500+ books, NCERT archives, e-readers, and silent study zones." },
  "science-lab": { label: "STEM & Computer Lab", cam: [6.5, 3.9, 5.4], look: [3.2, 1.0, -0.5], desc: "Dedicated composite Science, Robotics, Mathematics, and Computer Labs with modern workstations." },
  "sports-ground": { label: "Sports Arena & Track", cam: [4.2, 5.2, 9.2], look: [0.4, 0.2, 2.7], desc: "All-weather running track, badminton & volleyball courts, morning assembly ground, and safe play zone." },
  auditorium: { label: "Eco Courtyard & Stage", cam: [-5.5, 4.4, 8.2], look: [-0.8, 0.5, 1.2], desc: "Landscaped central courtyard with flagpole, amphitheatre stage, solar power roof array, and shaded trees." }
};

export async function mountCampusTour3D(container, onZoneChange) {
  if (!container) return null;
  const THREE = await loadThree();
  if (!THREE) { renderFallback(container, "3D Campus Tour"); return null; }
  const renderer = createRenderer(THREE, container);
  if (!renderer) { renderFallback(container, "3D Campus Tour"); return null; }

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x071429, 0.025);

  const camera = new THREE.PerspectiveCamera(42, (container.clientWidth || 720) / (container.clientHeight || 420), 0.1, 100);
  camera.position.set(...CAMPUS_ZONES.overview.cam);

  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x102546, 0.92));
  const sun = new THREE.DirectionalLight(0xffe2a8, 1.9);
  sun.position.set(10, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -12;
  scene.add(sun);

  const cool = new THREE.DirectionalLight(0x3ccbb9, 0.85);
  cool.position.set(-9, 6, -8);
  scene.add(cool);

  // Materials
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x123244, roughness: 0.9 });
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x1d5b4c, roughness: 0.88 });
  const trackMat = new THREE.MeshStandardMaterial({ color: 0x9b4f3d, roughness: 0.78 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf4ede0, roughness: 0.45 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x102344, roughness: 0.4, metalness: 0.2 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b960, metalness: 0.84, roughness: 0.24 });
  const solarMat = new THREE.MeshStandardMaterial({ color: 0x1d4f8c, metalness: 0.7, roughness: 0.2 });
  const winMat = new THREE.MeshStandardMaterial({ color: 0xffe4a3, emissive: 0xd9a84e, emissiveIntensity: 0.6 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f8a66, roughness: 0.72 });

  // Base platform
  const base = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.5, 11.2), trimMat);
  base.position.y = -0.26;
  base.receiveShadow = true;
  scene.add(base);

  const ground = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.08, 10.5), groundMat);
  ground.position.y = 0.01;
  ground.receiveShadow = true;
  scene.add(ground);

  const goldEdge = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.07, 11.3), goldMat);
  goldEdge.position.y = -0.02;
  scene.add(goldEdge);

  // Main Academic Wing (back center)
  const mainWing = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.2, 2.2), wallMat);
  mainWing.position.set(0, 1.15, -2.2);
  mainWing.castShadow = true;
  mainWing.receiveShadow = true;
  scene.add(mainWing);

  const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.2, 2.5), trimMat);
  mainRoof.position.set(0, 2.35, -2.2);
  scene.add(mainRoof);

  // Solar panel array on main wing
  for (let i = -2; i <= 2; i++) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.95), solarMat);
    panel.position.set(i * 1.05, 2.52, -2.2);
    panel.rotation.x = 0.28;
    scene.add(panel);
  }

  // Windows grid on Main Wing
  for (let row = 0; row < 2; row++) {
    for (let col = -4; col <= 4; col++) {
      if (col === 0 && row === 0) continue;
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.06), winMat);
      win.position.set(col * 0.56, 0.8 + row * 0.8, -1.08);
      scene.add(win);
    }
  }
  const entranceArch = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.55), goldMat);
  entranceArch.position.set(0, 0.6, -1.05);
  scene.add(entranceArch);

  // Library Dome Wing (left)
  const libBase = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.65, 1.45, 28), wallMat);
  libBase.position.set(-3.9, 0.78, -0.4);
  libBase.castShadow = true;
  scene.add(libBase);
  const libBand = new THREE.Mesh(new THREE.CylinderGeometry(1.68, 1.68, 0.16, 28), trimMat);
  libBand.position.set(-3.9, 1.54, -0.4);
  scene.add(libBand);
  const libDome = new THREE.Mesh(new THREE.SphereGeometry(1.42, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), goldMat);
  libDome.position.set(-3.9, 1.58, -0.4);
  libDome.castShadow = true;
  scene.add(libDome);
  const libSpire = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.7, 10), goldMat);
  libSpire.position.set(-3.9, 3.25, -0.4);
  scene.add(libSpire);

  // STEM & Computer Lab Wing (right)
  const lab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.65, 2.4), wallMat);
  lab.position.set(3.9, 0.88, -0.5);
  lab.castShadow = true;
  scene.add(lab);
  const labGlass = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.85, 0.08), new THREE.MeshStandardMaterial({ color: 0x3ccbb9, emissive: 0x166b62, emissiveIntensity: 0.45, metalness: 0.55, roughness: 0.12 }));
  labGlass.position.set(3.9, 0.95, 0.72);
  scene.add(labGlass);
  const labRoof = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.18, 2.65), trimMat);
  labRoof.position.set(3.9, 1.78, -0.5);
  scene.add(labRoof);

  // Courtyard Lawn & Fountain
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.06, 2.2), lawnMat);
  lawn.position.set(0, 0.08, 0.35);
  scene.add(lawn);
  const fountainRim = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.78, 0.25, 24), wallMat);
  fountainRim.position.set(0, 0.2, 0.35);
  scene.add(fountainRim);
  const fountainWater = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.27, 24), new THREE.MeshStandardMaterial({ color: 0x3ccbb9, metalness: 0.4, roughness: 0.1 }));
  fountainWater.position.set(0, 0.21, 0.35);
  scene.add(fountainWater);

  // Flagpole
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 3.0, 12), goldMat);
  pole.position.set(-1.6, 1.5, 1.1);
  scene.add(pole);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.46, 0.04), new THREE.MeshStandardMaterial({ color: 0xff8c2b, emissive: 0x552200, emissiveIntensity: 0.25 }));
  flag.position.set(-1.18, 2.75, 1.1);
  scene.add(flag);

  // Sports Track & Turf (front)
  const sportsTrack = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.07, 2.8), trackMat);
  sportsTrack.position.set(0.3, 0.07, 3.1);
  scene.add(sportsTrack);
  const turf = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, 1.75), lawnMat);
  turf.position.set(0.3, 0.08, 3.1);
  scene.add(turf);
  const centerLine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 1.75), wallMat);
  centerLine.position.set(0.3, 0.085, 3.1);
  scene.add(centerLine);

  // Campus Trees
  const treeCoords = [
    [-5.8, 1.8], [-5.9, 3.4], [-5.4, -2.5], [5.8, 2.1], [5.8, 3.7], [5.5, -2.4], [2.1, 0.9], [-2.1, -0.3]
  ];
  treeCoords.forEach(([tx, tz]) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.72, 8), trunkMat);
    trunk.position.set(tx, 0.4, tz);
    scene.add(trunk);
    const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46), leafMat);
    canopy.position.set(tx, 0.96, tz);
    canopy.castShadow = true;
    scene.add(canopy);
  });

  // Camera transition targets
  const targetCam = new THREE.Vector3(...CAMPUS_ZONES.overview.cam);
  const targetLook = new THREE.Vector3(...CAMPUS_ZONES.overview.look);
  const currentLook = new THREE.Vector3(...CAMPUS_ZONES.overview.look);
  let activeZone = "overview";
  const orbit = { pointerX: 0, pointerY: 0, targetRotX: 0, targetRotY: 0 };
  const cleanupOrbit = attachPointerOrbit(container, orbit);
  const cleanupResize = attachResize(container, camera, renderer);

  const setZone = (zoneId) => {
    const z = CAMPUS_ZONES[zoneId] || CAMPUS_ZONES.overview;
    activeZone = zoneId;
    targetCam.set(...z.cam);
    targetLook.set(...z.look);
    orbit.targetRotY = 0;
    onZoneChange?.(zoneId, z);
  };

  let rafId = 0;
  let t = 0;
  const animate = () => {
    rafId = requestAnimationFrame(animate);
    if (document.hidden) return;
    t += 0.01;

    const sway = activeZone === "overview" ? Math.sin(t * 0.25) * 1.4 : Math.sin(t * 0.35) * 0.35;
    camera.position.x += (targetCam.x + sway + orbit.targetRotY * 3.2 - camera.position.x) * 0.05;
    camera.position.y += (targetCam.y + orbit.targetRotX * 1.5 - camera.position.y) * 0.05;
    camera.position.z += (targetCam.z - camera.position.z) * 0.05;
    currentLook.lerp(targetLook, 0.06);
    camera.lookAt(currentLook);

    flag.rotation.y = Math.sin(t * 3.5) * 0.16;
    fountainWater.scale.y = 1 + Math.sin(t * 4) * 0.08;
    renderer.render(scene, camera);
  };
  animate();

  return {
    setZone,
    zones: CAMPUS_ZONES,
    dispose: () => {
      cancelAnimationFrame(rafId);
      cleanupOrbit();
      cleanupResize();
      renderer.dispose();
    }
  };
}

/**
 * 3. STUDENT PORTAL — 3D GOLDEN TROPHY & ACHIEVEMENT PEDESTAL
 */
export async function mountTrophyShelf3D(container) {
  if (!container) return null;
  const THREE = await loadThree();
  if (!THREE) { renderFallback(container, "Achievement Trophy 3D"); return null; }
  const renderer = createRenderer(THREE, container);
  if (!renderer) { renderFallback(container, "Achievement Trophy 3D"); return null; }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, (container.clientWidth || 320) / (container.clientHeight || 280), 0.1, 60);
  camera.position.set(0, 1.55, 5.4);
  camera.lookAt(0, 0.65, 0);

  scene.add(new THREE.HemisphereLight(0xffeec8, 0x102242, 0.9));
  const key = new THREE.DirectionalLight(0xffe3a8, 2.2);
  key.position.set(4, 6, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x3ccbb9, 1.5);
  rim.position.set(-4, 2, -4);
  scene.add(rim);

  const gold = new THREE.MeshStandardMaterial({ color: 0xefc261, metalness: 0.9, roughness: 0.18 });
  const obsidian = new THREE.MeshStandardMaterial({ color: 0x0d1c38, metalness: 0.45, roughness: 0.25 });
  const teal = new THREE.MeshStandardMaterial({ color: 0x3ccbb9, emissive: 0x177c72, emissiveIntensity: 0.5, metalness: 0.5, roughness: 0.16 });

  const grp = new THREE.Group();
  scene.add(grp);

  // Pedestal
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 0.4, 32), obsidian);
  ped.position.y = -0.35;
  grp.add(ped);
  const pedRing = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.04, 14, 64), gold);
  pedRing.rotation.x = Math.PI / 2;
  pedRing.position.y = -0.15;
  grp.add(pedRing);

  // Trophy cup constructed from LatheGeometry
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.45, 0.0),
    new THREE.Vector2(0.42, 0.18),
    new THREE.Vector2(0.14, 0.28),
    new THREE.Vector2(0.1, 0.65),
    new THREE.Vector2(0.22, 0.78),
    new THREE.Vector2(0.58, 1.15),
    new THREE.Vector2(0.66, 1.62),
    new THREE.Vector2(0.58, 1.65),
    new THREE.Vector2(0.5, 1.2),
    new THREE.Vector2(0.0, 0.92)
  ];
  const cup = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), gold);
  cup.position.y = -0.12;
  grp.add(cup);

  // Handles
  [-1, 1].forEach((dir) => {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 12, 28, Math.PI * 1.15), gold);
    handle.position.set(dir * 0.56, 1.18, 0);
    handle.rotation.z = dir * -1.4;
    grp.add(handle);
  });

  // Floating star crystals orbiting
  const stars = [];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.15), i % 2 === 0 ? teal : gold);
    s.userData = { a: (i / 4) * Math.PI * 2 };
    grp.add(s);
    stars.push(s);
  }

  const cleanupResize = attachResize(container, camera, renderer);
  let rafId = 0;
  let t = 0;
  const animate = () => {
    rafId = requestAnimationFrame(animate);
    if (document.hidden) return;
    t += 0.015;
    grp.rotation.y = t * 0.55;
    grp.position.y = Math.sin(t * 1.2) * 0.06;
    stars.forEach((s, i) => {
      const a = s.userData.a + t * 0.8;
      s.position.set(Math.cos(a) * 1.25, 0.85 + Math.sin(t * 2 + i) * 0.2, Math.sin(a) * 1.25);
      s.rotation.x += 0.03;
    });
    renderer.render(scene, camera);
  };
  animate();
  return () => { cancelAnimationFrame(rafId); cleanupResize(); renderer.dispose(); };
}

/**
 * 4. ADMIN PORTAL — 3D LIVE ECOSYSTEM NETWORK ORB
 */
export async function mountAdminEcosystem3D(container) {
  if (!container) return null;
  const THREE = await loadThree();
  if (!THREE) { renderFallback(container, "Live Ecosystem 3D"); return null; }
  const renderer = createRenderer(THREE, container);
  if (!renderer) { renderFallback(container, "Live Ecosystem 3D"); return null; }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, (container.clientWidth || 320) / (container.clientHeight || 260), 0.1, 60);
  camera.position.set(0, 0.2, 5.1);

  scene.add(new THREE.HemisphereLight(0xffe6b0, 0x0b1f3f, 1.0));
  const pt = new THREE.PointLight(0x3ccbb9, 2.2, 16);
  pt.position.set(3, 3, 4);
  scene.add(pt);

  const grp = new THREE.Group();
  scene.add(grp);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.38, 1),
    new THREE.MeshStandardMaterial({ color: 0xe6b960, wireframe: true, emissive: 0x6b4b12, emissiveIntensity: 0.45 })
  );
  grp.add(wire);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.62, 2),
    new THREE.MeshStandardMaterial({ color: 0x3ccbb9, emissive: 0x1a7f74, emissiveIntensity: 0.65, metalness: 0.6, roughness: 0.2 })
  );
  grp.add(core);

  const nodeColors = [0xf2c97d, 0x3ccbb9, 0x4d8df5, 0x34b87e];
  const nodes = [];
  for (let i = 0; i < 12; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 12);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const n = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 16),
      new THREE.MeshStandardMaterial({ color: nodeColors[i % 4], emissive: nodeColors[i % 4], emissiveIntensity: 0.5 })
    );
    n.position.set(1.8 * Math.sin(phi) * Math.cos(theta), 1.8 * Math.cos(phi), 1.8 * Math.sin(phi) * Math.sin(theta));
    grp.add(n);
    nodes.push(n);
  }

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.92, 0.025, 12, 80),
    new THREE.MeshStandardMaterial({ color: 0xe6b960, metalness: 0.85, roughness: 0.2 })
  );
  ring.rotation.x = 1.1;
  grp.add(ring);

  const cleanupResize = attachResize(container, camera, renderer);
  let rafId = 0;
  let t = 0;
  const animate = () => {
    rafId = requestAnimationFrame(animate);
    if (document.hidden) return;
    t += 0.012;
    grp.rotation.y = t * 0.45;
    grp.rotation.x = Math.sin(t * 0.35) * 0.2;
    core.scale.setScalar(1 + Math.sin(t * 2.5) * 0.07);
    ring.rotation.z = t * 0.5;
    renderer.render(scene, camera);
  };
  animate();
  return () => { cancelAnimationFrame(rafId); cleanupResize(); renderer.dispose(); };
}

/**
 * 5. PARENTS PAGE — SUBTLE 3D FLOATING ACADEMIC POLYHEDRA
 */
export async function mountAmbientOrbs3D(container) {
  if (!container) return null;
  const THREE = await loadThree();
  if (!THREE) return null;
  const renderer = createRenderer(THREE, container);
  if (!renderer) return null;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, (container.clientWidth || 600) / (container.clientHeight || 360), 0.1, 60);
  camera.position.set(0, 0, 6.2);

  scene.add(new THREE.HemisphereLight(0xffe7b8, 0x0b1f3f, 0.9));
  const dl = new THREE.DirectionalLight(0xe6b960, 1.8);
  dl.position.set(5, 6, 5);
  scene.add(dl);

  const meshes = [];
  const mats = [
    new THREE.MeshStandardMaterial({ color: 0xe6b960, metalness: 0.82, roughness: 0.24 }),
    new THREE.MeshStandardMaterial({ color: 0x3ccbb9, metalness: 0.5, roughness: 0.28, wireframe: true }),
    new THREE.MeshStandardMaterial({ color: 0xf4eee0, metalness: 0.18, roughness: 0.35 })
  ];
  const geos = [
    new THREE.TorusKnotGeometry(0.65, 0.19, 80, 16),
    new THREE.IcosahedronGeometry(0.85, 0),
    new THREE.OctahedronGeometry(0.65, 0)
  ];
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(geos[i], mats[i]);
    m.position.set((i - 1) * 2.1, (i === 1 ? 0.45 : -0.35), (i === 1 ? -0.4 : 0.3));
    scene.add(m);
    meshes.push(m);
  }

  const cleanupResize = attachResize(container, camera, renderer);
  let rafId = 0;
  let t = 0;
  const animate = () => {
    rafId = requestAnimationFrame(animate);
    if (document.hidden) return;
    t += 0.01;
    meshes.forEach((m, i) => {
      m.rotation.x += 0.006 + i * 0.002;
      m.rotation.y += 0.009 + i * 0.002;
      m.position.y += Math.sin(t * 1.4 + i * 2) * 0.0025;
    });
    renderer.render(scene, camera);
  };
  animate();
  return () => { cancelAnimationFrame(rafId); cleanupResize(); renderer.dispose(); };
}
