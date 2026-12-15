/**
 * Homeverse — 360° Interactive 3D Transparent Villa Viewer
 * High-performance WebGL 3D architectural viewer featuring:
 * - Crystal transparent / glasshouse see-through walls into fully furnished rooms
 * - Detailed Ground Floor: L-shaped sofa, OLED TV, coffee table, kitchen island, bar stools, floating stairs
 * - Detailed Second Floor: Master suite with king platform bed, nightstands, and private balcony
 * - Animated real-time elements: Rotating ceiling fan, undulating pool water waves, pulsing ambient light
 * - Interactive camera glide to room hotspots, day/night lighting, and glass/solid view toggle.
 */

(function () {
  'use strict';

  let scene, camera, renderer, clock;
  let houseGroup, shadowPlane;
  let dirLight, hemiLight, ambientLight;
  let interiorLights = [];
  let poolLight;
  let isNight = false;
  let autoRotate = true;
  let autoRotateTimer = null;
  let isGlassMode = true;

  // Animated Objects
  let ceilingFan;
  let poolWaterMesh;
  let dustParticles;
  let tvScreen;

  // Interaction & Turntable State
  let isDragging = false;
  let prevMousePos = { x: 0, y: 0 };
  let targetRotation = { x: 0.28, y: -0.65 };
  let currentRotation = { x: 0.28, y: -0.65 };
  let velocity = { x: 0, y: 0 };
  let targetDistance = 14;
  let currentDistance = 14;
  let initialPinchDistance = null;

  // Smooth Camera Glide
  let isGliding = false;
  let glideStartRot = { x: 0, y: 0 };
  let glideTargetRot = { x: 0, y: 0 };
  let glideStartDist = 14;
  let glideTargetDist = 14;
  let glideProgress = 0;

  // Materials to toggle for Glasshouse View
  let transparentWallMats = [];

  // DOM Elements
  let container, viewport, canvas, fallbackImg;
  let autoRotateBtn, lightingBtn, resetBtn, viewModeBtn;
  let hotspotsContainer;

  // Hotspots definition in 3D model space with camera angles
  const HOTSPOTS = [
    {
      id: 'living',
      name: 'Designer Living Lounge',
      pos: new THREE.Vector3(-1.1, 1.2, 1.1),
      desc: 'Furnished lounge with L-shaped sofa, designer coffee table & OLED screen',
      targetRot: { x: 0.22, y: -0.5 },
      targetDist: 11
    },
    {
      id: 'kitchen',
      name: 'Gourmet Kitchen Island',
      pos: new THREE.Vector3(1.1, 1.0, -0.3),
      desc: 'Marble waterfall breakfast counter with modern bar stools',
      targetRot: { x: 0.26, y: -1.3 },
      targetDist: 11.5
    },
    {
      id: 'stairs',
      name: 'Floating Oak Staircase',
      pos: new THREE.Vector3(1.6, 1.7, 0.8),
      desc: 'Cantilevered architectural timber steps with glass balustrade',
      targetRot: { x: 0.24, y: -0.7 },
      targetDist: 11
    },
    {
      id: 'master',
      name: 'Primary Master Suite',
      pos: new THREE.Vector3(0.8, 3.6, 0.3),
      desc: 'King platform bed, bedside glow lamps & private glass balcony',
      targetRot: { x: 0.35, y: -0.6 },
      targetDist: 11.5
    },
    {
      id: 'pool',
      name: 'Heated Infinity Pool',
      pos: new THREE.Vector3(2.6, 0.4, 2.2),
      desc: 'Aquamarine water with real-time wave shimmer & underwater glow',
      targetRot: { x: 0.38, y: -0.85 },
      targetDist: 12
    }
  ];

  function init() {
    viewport = document.getElementById('hero360Viewport');
    canvas = document.getElementById('hero360Canvas');
    container = document.querySelector('[data-hero-360]');
    fallbackImg = document.getElementById('hero360Fallback');
    hotspotsContainer = document.getElementById('hero360Hotspots');

    if (!viewport || !canvas || typeof THREE === 'undefined') {
      return;
    }

    clock = new THREE.Clock();

    const width = viewport.clientWidth || 560;
    const height = viewport.clientHeight || 440;

    // 1. Scene
    scene = new THREE.Scene();

    // 2. Camera
    camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    updateCameraPosition();

    // 3. Renderer
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 4. Lighting Setup
    setupLighting();

    // 5. Build Transparent Modern Villa with Full Interior
    buildTransparentVilla();

    // 6. Build Soft Shadow Floor
    buildShadowPlane();

    // 7. Setup UI Hotspots
    buildHotspotsUI();

    // 8. Event Listeners
    setupControls();

    // 9. Buttons
    setupButtons();

    // 10. Start Animation Loop
    animate();

    // 11. Reveal 3D view smoothly
    setTimeout(() => {
      if (container) container.classList.add('is-loaded');
    }, 150);

    // Window Resize
    window.addEventListener('resize', onWindowResize, { passive: true });
  }

  function setupLighting() {
    hemiLight = new THREE.HemisphereLight(0xffffff, 0xcfd8dc, 0.85);
    scene.add(hemiLight);

    dirLight = new THREE.DirectionalLight(0xfff8ee, 1.4);
    dirLight.position.set(14, 20, 16);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 45;
    dirLight.shadow.camera.left = -9;
    dirLight.shadow.camera.right = 9;
    dirLight.shadow.camera.top = 9;
    dirLight.shadow.camera.bottom = -9;
    dirLight.shadow.bias = -0.0004;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.5);
    fillLight.position.set(-14, 12, -12);
    scene.add(fillLight);

    ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
    scene.add(ambientLight);
  }

  /**
   * Procedural High-Fidelity Transparent Architectural Villa
   * Complete with interior furnished living room, kitchen, master suite,
   * animated ceiling fan, and shimmering pool!
   */
  function buildTransparentVilla() {
    houseGroup = new THREE.Group();
    transparentWallMats = [];

    // --- High-End Materials ---
    const whiteStucco = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.35,
      metalness: 0.05
    });

    const darkSlate = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.45,
      metalness: 0.2
    });

    const charcoalTrim = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.4,
      metalness: 0.3
    });

    // Crystal See-Through Glass Wall Material (allows viewing interior!)
    const glassWallMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      roughness: 0.08,
      metalness: 0.15,
      transparent: true,
      opacity: 0.32,
      depthWrite: false
    });
    transparentWallMats.push(glassWallMat);

    const glassBalustradeMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.05,
      metalness: 0.8,
      transparent: true,
      opacity: 0.45
    });

    // Warm Oak Hardwood Parquet
    const woodFloorMat = new THREE.MeshStandardMaterial({
      color: 0xc89666,
      roughness: 0.45,
      metalness: 0.05
    });

    // Designer Sofa Fabric
    const sofaMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.8
    });

    const cushionOrange = new THREE.MeshStandardMaterial({
      color: 0xe76f51,
      roughness: 0.6
    });

    const cushionTeal = new THREE.MeshStandardMaterial({
      color: 0x2a9d8f,
      roughness: 0.6
    });

    const tableMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.25,
      metalness: 0.7
    });

    const rugMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.95
    });

    // Calacatta Marble Countertop
    const marbleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.15,
      metalness: 0.1
    });

    // Crisp White Bed Linen
    const bedLinenMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.7
    });

    const headboardMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.6
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.2,
      metalness: 0.85
    });

    const poolTileMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.25
    });

    const foliageMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.65
    });

    // ==========================================
    // 1. Concrete Foundation Plinth & Stepped Patio
    // ==========================================
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.3, 8.4), whiteStucco);
    plinth.position.y = 0.15;
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    houseGroup.add(plinth);

    // Stepped patio entry slab
    const patioSlab = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 2.8), charcoalTrim);
    patioSlab.position.set(-1.0, 0.24, 3.4);
    patioSlab.receiveShadow = true;
    houseGroup.add(patioSlab);

    // ==========================================
    // 2. Animated Luxury Infinity Reflection Pool
    // ==========================================
    const poolBasin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.32, 2.4), poolTileMat);
    poolBasin.position.set(2.6, 0.16, 2.4);
    houseGroup.add(poolBasin);

    // Timber pool deck rim
    const poolRim = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 2.6), woodFloorMat);
    poolRim.position.set(2.6, 0.32, 2.4);
    houseGroup.add(poolRim);

    // Pool water with wave ripples
    const poolWaterGeo = new THREE.PlaneGeometry(3.0, 2.2, 24, 24);
    poolWaterGeo.rotateX(-Math.PI / 2);
    const poolWaterMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      roughness: 0.05,
      metalness: 0.85,
      transparent: true,
      opacity: 0.78
    });
    poolWaterMesh = new THREE.Mesh(poolWaterGeo, poolWaterMat);
    poolWaterMesh.position.set(2.6, 0.3, 2.4);
    houseGroup.add(poolWaterMesh);

    // Underwater pool glow light
    poolLight = new THREE.PointLight(0x06b6d4, 2.2, 5.5);
    poolLight.position.set(2.6, 0.4, 2.4);
    houseGroup.add(poolLight);

    // ==========================================
    // 3. Ground Floor Interior (Fully Visible!)
    // ==========================================
    // Ground Floor Oak Hardwood Flooring
    const gfFloor = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.08, 5.0), woodFloorMat);
    gfFloor.position.set(-0.6, 0.34, 0);
    gfFloor.receiveShadow = true;
    houseGroup.add(gfFloor);

    // --- Living Room Furniture ---
    // Circular Area Rug
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.02, 24), rugMat);
    rug.position.set(-1.1, 0.39, 0.9);
    rug.receiveShadow = true;
    houseGroup.add(rug);

    // L-Shaped Sectional Sofa
    const sofaMain = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.38, 0.95), sofaMat);
    sofaMain.position.set(-1.0, 0.58, 0.4);
    sofaMain.castShadow = true;
    houseGroup.add(sofaMain);

    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.45, 0.22), sofaMat);
    sofaBack.position.set(-1.0, 0.85, -0.05);
    houseGroup.add(sofaBack);

    // Sofa Chaise section
    const sofaChaise = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.38, 1.3), sofaMat);
    sofaChaise.position.set(-1.72, 0.58, 1.1);
    sofaChaise.castShadow = true;
    houseGroup.add(sofaChaise);

    // Pillows on Sofa
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.28, 0.15), cushionOrange);
    p1.position.set(-0.5, 0.85, 0.15);
    p1.rotation.y = 0.2;
    houseGroup.add(p1);

    const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.28, 0.15), cushionTeal);
    p2.position.set(-1.5, 0.85, 0.45);
    p2.rotation.y = -0.3;
    houseGroup.add(p2);

    // Walnut Coffee Table
    const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.22, 0.7), tableMat);
    coffeeTable.position.set(-0.9, 0.5, 1.15);
    coffeeTable.castShadow = true;
    houseGroup.add(coffeeTable);

    // Glass Vase on table
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.18, 12), glassBalustradeMat);
    vase.position.set(-0.9, 0.68, 1.15);
    houseGroup.add(vase);

    // OLED TV & Media Console
    const tvConsole = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.22, 0.3), darkSlate);
    tvConsole.position.set(-0.9, 0.5, 2.15);
    houseGroup.add(tvConsole);

    const tvScreenMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.75,
      roughness: 0.1
    });
    tvScreen = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.03), tvScreenMat);
    tvScreen.position.set(-0.9, 1.15, 2.15);
    houseGroup.add(tvScreen);

    // Minimalist Arc Floor Lamp
    const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 8), brassMat);
    lampPole.position.set(-2.4, 1.15, 0.3);
    houseGroup.add(lampPole);

    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.25, 12, 1, true), brassMat);
    lampShade.position.set(-2.2, 1.85, 0.6);
    lampShade.rotation.z = -0.4;
    houseGroup.add(lampShade);

    // --- Gourmet Kitchen Island ---
    const island = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.82, 0.85), marbleMat);
    island.position.set(1.1, 0.78, -0.6);
    island.castShadow = true;
    houseGroup.add(island);

    // 2 Modern Bar Stools
    [-0.4, 0.4].forEach((offset) => {
      const stoolLegs = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 6), charcoalTrim);
      stoolLegs.position.set(1.1 + offset, 0.62, 0.05);
      houseGroup.add(stoolLegs);

      const stoolSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 12), woodFloorMat);
      stoolSeat.position.set(1.1 + offset, 0.88, 0.05);
      houseGroup.add(stoolSeat);
    });

    // Hanging Pendant Lights above Island
    [-0.4, 0.4].forEach((offset) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.8, 6), charcoalTrim);
      cord.position.set(1.1 + offset, 2.1, -0.6);
      houseGroup.add(cord);

      const shade = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), brassMat);
      shade.position.set(1.1 + offset, 1.7, -0.6);
      houseGroup.add(shade);
    });

    // --- Animated Modern Ceiling Fan ---
    ceilingFan = new THREE.Group();
    const fanRod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6), charcoalTrim);
    fanRod.position.set(-1.0, 2.3, 0.9);
    houseGroup.add(fanRod);

    ceilingFan.position.set(-1.0, 2.1, 0.9);
    const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12), charcoalTrim);
    ceilingFan.add(fanHub);

    for (let i = 0; i < 3; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.02, 0.12), woodFloorMat);
      blade.position.x = 0.4;
      const bladePivot = new THREE.Group();
      bladePivot.rotation.y = (i * Math.PI * 2) / 3;
      bladePivot.add(blade);
      ceilingFan.add(bladePivot);
    }
    houseGroup.add(ceilingFan);

    // --- Floating Cantilever Staircase ---
    const stairGroup = new THREE.Group();
    const numSteps = 7;
    for (let i = 0; i < numSteps; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.28), woodFloorMat);
      step.position.set(1.65, 0.5 + i * 0.32, 0.3 + i * 0.28);
      step.castShadow = true;
      stairGroup.add(step);
    }
    // Glass stair railing
    const stairRail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.2, 2.4), glassBalustradeMat);
    stairRail.position.set(1.2, 1.6, 1.1);
    stairRail.rotation.x = 0.55;
    stairGroup.add(stairRail);
    houseGroup.add(stairGroup);

    // ==========================================
    // 4. Ground Floor Transparent Glass Walls & Pillars
    // ==========================================
    // Transparent front living glass facade
    const gfFrontGlass = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.38, 0.06), glassWallMat);
    gfFrontGlass.position.set(-0.6, 1.48, 2.5);
    houseGroup.add(gfFrontGlass);

    // Transparent rear & side glass walls
    const gfBackGlass = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.38, 0.06), glassWallMat);
    gfBackGlass.position.set(-0.6, 1.48, -2.5);
    houseGroup.add(gfBackGlass);

    const gfLeftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.38, 5.0), glassWallMat);
    gfLeftGlass.position.set(-3.3, 1.48, 0);
    houseGroup.add(gfLeftGlass);

    // Architectural Corner Accent Frame (Dark Slate)
    const gfCornerPillar = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.4, 0.35), darkSlate);
    gfCornerPillar.position.set(-3.25, 1.48, 2.45);
    houseGroup.add(gfCornerPillar);

    // Front Sliding Door Aluminum Frames
    const doorFrame1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.1, 0.08), charcoalTrim);
    doorFrame1.position.set(0.4, 1.35, 2.52);
    houseGroup.add(doorFrame1);

    // Front Left Window Frame & Louvers
    const winFrame1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 0.06), charcoalTrim);
    winFrame1.position.set(-2.0, 1.5, 2.52);
    houseGroup.add(winFrame1);

    // Ground Floor Right Covered Portico (Open Patio Columns)
    const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 4.4), whiteStucco);
    porticoRoof.position.set(2.4, 2.7, 0.6);
    porticoRoof.castShadow = true;
    houseGroup.add(porticoRoof);

    // Two Architectural Slender Columns
    const col1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.4, 0.3), whiteStucco);
    col1.position.set(3.8, 1.48, 2.6);
    col1.castShadow = true;
    houseGroup.add(col1);

    const col2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.4, 0.3), whiteStucco);
    col2.position.set(3.8, 1.48, -1.2);
    col2.castShadow = true;
    houseGroup.add(col2);

    // ==========================================
    // 5. Second Floor Interior (Primary Master Suite)
    // ==========================================
    // Second Floor Cantilevered Slab & Oak Floor
    const sfSlab = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.22, 5.4), whiteStucco);
    sfSlab.position.set(-0.4, 2.75, 0.1);
    sfSlab.castShadow = true;
    houseGroup.add(sfSlab);

    const sfFloor = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.05, 5.2), woodFloorMat);
    sfFloor.position.set(-0.4, 2.88, 0.1);
    houseGroup.add(sfFloor);

    // --- King-Size Platform Bed ---
    const bedBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.32, 1.9), darkSlate);
    bedBase.position.set(0.6, 3.08, -0.4);
    houseGroup.add(bedBase);

    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.25, 1.8), bedLinenMat);
    mattress.position.set(0.6, 3.32, -0.4);
    houseGroup.add(mattress);

    const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 0.15), headboardMat);
    headboard.position.set(0.6, 3.65, -1.35);
    houseGroup.add(headboard);

    // Dual Pillows
    [-0.45, 0.45].forEach((offset) => {
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 0.4), bedLinenMat);
      pillow.position.set(0.6 + offset, 3.48, -1.05);
      houseGroup.add(pillow);
    });

    // Dual Nightstands & Glowing Bedside Lamps
    [-0.95, 0.95].forEach((offset) => {
      const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.4), woodFloorMat);
      nightstand.position.set(0.6 + offset, 3.12, -1.25);
      houseGroup.add(nightstand);

      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.22, 8), brassMat);
      lampBase.position.set(0.6 + offset, 3.42, -1.25);
      houseGroup.add(lampBase);

      const lampGlow = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      lampGlow.position.set(0.6 + offset, 3.58, -1.25);
      houseGroup.add(lampGlow);
    });

    // Feature Slatted Wood Partition Wall
    for (let i = 0; i < 9; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.2, 0.06), woodFloorMat);
      slat.position.set(-1.8, 3.95, -1.2 + i * 0.28);
      houseGroup.add(slat);
    }

    // ==========================================
    // 6. Second Floor Transparent Glass Walls & Balcony
    // ==========================================
    // Second Floor Transparent Glass Facade (Front)
    const sfFrontGlass = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.38, 0.06), glassWallMat);
    sfFrontGlass.position.set(-0.4, 3.95, 2.7);
    houseGroup.add(sfFrontGlass);

    // Second Floor Rear & Side Glass
    const sfBackGlass = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.38, 0.06), glassWallMat);
    sfBackGlass.position.set(-0.4, 3.95, -2.5);
    houseGroup.add(sfBackGlass);

    const sfLeftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.38, 5.2), glassWallMat);
    sfLeftGlass.position.set(-3.3, 3.95, 0.1);
    houseGroup.add(sfLeftGlass);

    // Left Wing Dark Accent Column
    const sfWingPillar = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.4, 0.35), darkSlate);
    sfWingPillar.position.set(-3.25, 3.95, 2.65);
    houseGroup.add(sfWingPillar);

    // Iconic Louver Window Box (Front Left)
    const louverBox = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.9, 0.15), charcoalTrim);
    louverBox.position.set(-1.4, 3.9, 2.72);
    houseGroup.add(louverBox);

    // Horizontal Louver Slats
    for (let i = 0; i < 7; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.07, 0.12), whiteStucco);
      slat.position.set(-1.4, 3.25 + i * 0.22, 2.76);
      houseGroup.add(slat);
    }

    // Sky Balcony Deck over portico
    const balconyDeck = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 2.6), whiteStucco);
    balconyDeck.position.set(2.4, 2.78, 1.4);
    balconyDeck.castShadow = true;
    houseGroup.add(balconyDeck);

    // Balcony Glass Balustrade & Metallic Handrail
    const balustradeFront = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.8, 0.05), glassBalustradeMat);
    balustradeFront.position.set(2.4, 3.25, 2.68);
    houseGroup.add(balustradeFront);

    const railTopFront = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.05, 0.08), charcoalTrim);
    railTopFront.position.set(2.4, 3.66, 2.68);
    houseGroup.add(railTopFront);

    const balustradeSide = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.8, 2.5), glassBalustradeMat);
    balustradeSide.position.set(3.78, 3.25, 1.4);
    houseGroup.add(balustradeSide);

    const railTopSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 2.55), charcoalTrim);
    railTopSide.position.set(3.78, 3.66, 1.4);
    houseGroup.add(railTopSide);

    // Outdoor Balcony Lounge Chair
    const loungeChair = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, 1.4), darkSlate);
    loungeChair.position.set(2.5, 3.02, 1.2);
    houseGroup.add(loungeChair);

    // ==========================================
    // 7. Cantilevered Roof Architecture
    // ==========================================
    // Dark Fascia Trim
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.18, 7.0), darkSlate);
    fascia.position.set(-0.2, 5.18, 0.1);
    fascia.castShadow = true;
    houseGroup.add(fascia);

    // Crisp White Cantilevered Roof Slab
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.22, 7.4), whiteStucco);
    roofCap.position.set(-0.2, 5.36, 0.1);
    roofCap.castShadow = true;
    roofCap.receiveShadow = true;
    houseGroup.add(roofCap);

    // Modern Roof Parapet Feature
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 2.8), charcoalTrim);
    parapet.position.set(-0.8, 5.62, -0.4);
    houseGroup.add(parapet);

    // ==========================================
    // 8. Warm Glowing Interior Point Lights
    // ==========================================
    // Living Room Warm Ambient Light
    const lightLiving = new THREE.PointLight(0xffedd5, 1.9, 7.5);
    lightLiving.position.set(-1.0, 1.7, 1.0);
    houseGroup.add(lightLiving);
    interiorLights.push(lightLiving);

    // Kitchen Warm Ambient Light
    const lightKitchen = new THREE.PointLight(0xffe4b5, 1.6, 6.5);
    lightKitchen.position.set(1.1, 1.8, -0.6);
    houseGroup.add(lightKitchen);
    interiorLights.push(lightKitchen);

    // Master Bedroom Amber Glow
    const lightMaster = new THREE.PointLight(0xfef08a, 1.8, 7.0);
    lightMaster.position.set(0.6, 4.2, 0.2);
    houseGroup.add(lightMaster);
    interiorLights.push(lightMaster);

    // Louver Room Soft Glow
    const lightLouvers = new THREE.PointLight(0xffedd5, 1.4, 6.0);
    lightLouvers.position.set(-1.4, 4.1, 1.5);
    houseGroup.add(lightLouvers);
    interiorLights.push(lightLouvers);

    // ==========================================
    // 9. Minimalist Landscaping & Foliage
    // ==========================================
    const bushPositions = [
      [-3.6, 0.35, 3.2],
      [-3.1, 0.3, 3.7],
      [-2.5, 0.26, 3.5],
      [4.2, 0.32, 0.2],
      [4.2, 0.36, -0.7]
    ];
    bushPositions.forEach(([x, y, z]) => {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.35 + Math.random() * 0.12, 10, 10), foliageMat);
      bush.scale.set(1.1, 0.85, 1);
      bush.position.set(x, y, z);
      bush.castShadow = true;
      houseGroup.add(bush);
    });

    // ==========================================
    // 10. Ambient Floating Atmospheric Dust Particles
    // ==========================================
    const particleCount = 45;
    const particleGeo = new THREE.BufferGeometry();
    const particlePos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePos[i] = (Math.random() - 0.5) * 12;
      particlePos[i + 1] = Math.random() * 6;
      particlePos[i + 2] = (Math.random() - 0.5) * 12;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xffedd5,
      size: 0.12,
      transparent: true,
      opacity: 0.55
    });
    dustParticles = new THREE.Points(particleGeo, particleMat);
    houseGroup.add(dustParticles);

    // Center and position entire villa
    houseGroup.position.set(0, -1.8, 0);
    scene.add(houseGroup);
  }

  /**
   * Soft Radial Ground Ambient Shadow Disc
   */
  function buildShadowPlane() {
    const canvasShadow = document.createElement('canvas');
    canvasShadow.width = 256;
    canvasShadow.height = 256;
    const ctx = canvasShadow.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 120);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.48)');
    grad.addColorStop(0.5, 'rgba(15, 23, 42, 0.22)');
    grad.addColorStop(0.85, 'rgba(15, 23, 42, 0.05)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const shadowTex = new THREE.CanvasTexture(canvasShadow);
    const shadowGeo = new THREE.PlaneGeometry(15, 15);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false
    });

    shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.78;
    scene.add(shadowPlane);
  }

  /**
   * UI Hotspot Elements overlaying the 3D canvas
   */
  function buildHotspotsUI() {
    if (!hotspotsContainer) return;
    hotspotsContainer.innerHTML = '';

    HOTSPOTS.forEach((spot) => {
      const el = document.createElement('div');
      el.className = 'hero-360-hotspot';
      el.id = `hotspot-${spot.id}`;
      el.innerHTML = `
        <div class="hero-360-pin" title="Click to view ${escapeHtml(spot.name)}">
          <ion-icon name="pin"></ion-icon>
        </div>
        <div class="hero-360-tooltip">
          <strong>${escapeHtml(spot.name)}</strong>
          <p style="margin:2px 0 0; font-size:11px; opacity:0.85;">${escapeHtml(spot.desc)}</p>
          <span style="display:inline-block; margin-top:4px; font-size:10px; color:var(--orange-soda); font-weight:700;">Click to focus camera</span>
        </div>
      `;

      // Click on hotspot to fly camera into that room
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        flyToRoom(spot);
      });

      hotspotsContainer.appendChild(el);
    });
  }

  /**
   * Smooth Camera Fly-To Animation on Hotspot Click
   */
  function flyToRoom(spot) {
    if (!spot.targetRot) return;
    autoRotate = false;
    clearTimeout(autoRotateTimer);
    if (autoRotateBtn) {
      autoRotateBtn.querySelector('ion-icon').setAttribute('name', 'play-outline');
      autoRotateBtn.querySelector('.ctrl-label').textContent = 'Play';
    }

    isGliding = true;
    glideProgress = 0;
    glideStartRot = { x: currentRotation.x, y: currentRotation.y };
    glideTargetRot = { x: spot.targetRot.x, y: spot.targetRot.y };
    glideStartDist = currentDistance;
    glideTargetDist = spot.targetDist || 11.5;
  }

  function updateHotspotsPosition() {
    if (!hotspotsContainer || !camera) return;

    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    const halfW = width / 2;
    const halfH = height / 2;

    HOTSPOTS.forEach((spot) => {
      const el = document.getElementById(`hotspot-${spot.id}`);
      if (!el) return;

      const worldPos = spot.pos.clone();
      if (houseGroup) {
        worldPos.applyEuler(houseGroup.rotation);
        worldPos.add(houseGroup.position);
      }

      const toCam = camera.position.clone().sub(worldPos).normalize();
      const dot = toCam.dot(new THREE.Vector3(0, 0, 1).applyEuler(houseGroup.rotation));

      const screenPos = worldPos.clone().project(camera);

      if (screenPos.z > 1.0) {
        el.style.display = 'none';
        return;
      }

      const x = screenPos.x * halfW + halfW;
      const y = -(screenPos.y * halfH) + halfH;

      el.style.display = 'block';
      el.style.left = `${x.toFixed(1)}px`;
      el.style.top = `${y.toFixed(1)}px`;
      el.style.opacity = dot < -0.4 ? '0.25' : '1';
    });
  }

  /**
   * Touch & Mouse Turntable Controls with Inertia
   */
  function setupControls() {
    viewport.addEventListener('mousedown', (e) => {
      isDragging = true;
      isGliding = false;
      autoRotate = false;
      prevMousePos = { x: e.clientX, y: e.clientY };
      viewport.classList.add('is-dragging');
      clearTimeout(autoRotateTimer);
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMousePos.x;
      const deltaY = e.clientY - prevMousePos.y;

      velocity.y = deltaX * 0.0055;
      velocity.x = deltaY * 0.0035;

      targetRotation.y += velocity.y;
      targetRotation.x += velocity.x;

      targetRotation.x = Math.max(0.08, Math.min(0.85, targetRotation.x));
      prevMousePos = { x: e.clientX, y: e.clientY };
    }, { passive: true });

    window.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      viewport.classList.remove('is-dragging');
      scheduleAutoRotateResume();
    });

    // Touch Support
    viewport.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        isDragging = true;
        isGliding = false;
        autoRotate = false;
        prevMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        viewport.classList.add('is-dragging');
        clearTimeout(autoRotateTimer);
      } else if (e.touches.length === 2) {
        initialPinchDistance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1 && isDragging) {
        const deltaX = e.touches[0].clientX - prevMousePos.x;
        const deltaY = e.touches[0].clientY - prevMousePos.y;

        velocity.y = deltaX * 0.006;
        velocity.x = deltaY * 0.004;

        targetRotation.y += velocity.y;
        targetRotation.x += velocity.x;
        targetRotation.x = Math.max(0.08, Math.min(0.85, targetRotation.x));

        prevMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      } else if (e.touches.length === 2 && initialPinchDistance) {
        const currentPinch = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const pinchDelta = initialPinchDistance - currentPinch;
        targetDistance += pinchDelta * 0.02;
        targetDistance = Math.max(8.5, Math.min(22, targetDistance));
        initialPinchDistance = currentPinch;
      }
    }, { passive: true });

    window.addEventListener('touchend', () => {
      isDragging = false;
      initialPinchDistance = null;
      viewport.classList.remove('is-dragging');
      scheduleAutoRotateResume();
    });

    viewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      targetDistance += e.deltaY * 0.008;
      targetDistance = Math.max(8.5, Math.min(22, targetDistance));
    }, { passive: false });
  }

  function scheduleAutoRotateResume() {
    clearTimeout(autoRotateTimer);
    autoRotateTimer = setTimeout(() => {
      autoRotate = true;
      if (autoRotateBtn) {
        autoRotateBtn.querySelector('ion-icon').setAttribute('name', 'pause-outline');
        autoRotateBtn.querySelector('.ctrl-label').textContent = 'Pause';
      }
    }, 4000);
  }

  function setupButtons() {
    autoRotateBtn = document.querySelector('[data-360-action="autorotate"]');
    lightingBtn = document.querySelector('[data-360-action="lighting"]');
    resetBtn = document.querySelector('[data-360-action="reset"]');
    viewModeBtn = document.querySelector('[data-360-action="view-mode"]');
    const zoomInBtn = document.querySelector('[data-360-action="zoom-in"]');
    const zoomOutBtn = document.querySelector('[data-360-action="zoom-out"]');

    autoRotateBtn?.addEventListener('click', () => {
      autoRotate = !autoRotate;
      const icon = autoRotateBtn.querySelector('ion-icon');
      const label = autoRotateBtn.querySelector('.ctrl-label');
      if (autoRotate) {
        icon.setAttribute('name', 'pause-outline');
        label.textContent = 'Pause';
      } else {
        icon.setAttribute('name', 'play-outline');
        label.textContent = 'Play';
        clearTimeout(autoRotateTimer);
      }
    });

    viewModeBtn?.addEventListener('click', () => {
      toggleGlassMode();
    });

    resetBtn?.addEventListener('click', () => {
      isGliding = false;
      targetRotation.x = 0.28;
      targetRotation.y = -0.65;
      targetDistance = 14;
      velocity.x = 0;
      velocity.y = 0;
      autoRotate = true;
    });

    lightingBtn?.addEventListener('click', () => {
      toggleLighting();
    });

    zoomInBtn?.addEventListener('click', () => {
      targetDistance = Math.max(8.5, targetDistance - 2);
    });

    zoomOutBtn?.addEventListener('click', () => {
      targetDistance = Math.min(22, targetDistance + 2);
    });

    // Site theme sync
    const observer = new MutationObserver(() => {
      const isSiteDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isSiteDark !== isNight) {
        toggleLighting(isSiteDark);
      }
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    if (document.documentElement.getAttribute('data-theme') === 'dark') {
      toggleLighting(true);
    }
  }

  /**
   * Toggle between Crystal Glasshouse (Interior visible) and Solid Exterior
   */
  function toggleGlassMode() {
    isGlassMode = !isGlassMode;
    if (viewModeBtn) {
      const icon = viewModeBtn.querySelector('ion-icon');
      const label = viewModeBtn.querySelector('.ctrl-label');
      if (isGlassMode) {
        icon.setAttribute('name', 'eye-outline');
        label.textContent = 'Glass View';
      } else {
        icon.setAttribute('name', 'cube-outline');
        label.textContent = 'Solid View';
      }
    }

    transparentWallMats.forEach((mat) => {
      if (isGlassMode) {
        mat.opacity = 0.32;
        mat.transparent = true;
        mat.color.setHex(0xbae6fd);
        mat.depthWrite = false;
      } else {
        mat.opacity = 1.0;
        mat.transparent = false;
        mat.color.setHex(0xf8fafc);
        mat.depthWrite = true;
      }
      mat.needsUpdate = true;
    });
  }

  function toggleLighting(forceNightState) {
    isNight = forceNightState !== undefined ? forceNightState : !isNight;

    if (!lightingBtn) return;
    const icon = lightingBtn.querySelector('ion-icon');
    const label = lightingBtn.querySelector('.ctrl-label');

    if (isNight) {
      icon.setAttribute('name', 'moon-outline');
      label.textContent = 'Night';

      hemiLight.color.setHex(0x1e293b);
      hemiLight.groundColor.setHex(0x0f172a);
      hemiLight.intensity = 0.45;

      dirLight.color.setHex(0x38bdf8);
      dirLight.intensity = 0.5;

      ambientLight.color.setHex(0x1e1b4b);
      ambientLight.intensity = 0.3;

      // Warm golden glow pouring through transparent walls
      interiorLights.forEach((light) => {
        light.intensity = 3.6;
        light.color.setHex(0xf59e0b);
      });

      if (poolLight) {
        poolLight.intensity = 3.2;
        poolLight.color.setHex(0x00f5d4);
      }
    } else {
      icon.setAttribute('name', 'sunny-outline');
      label.textContent = 'Day';

      hemiLight.color.setHex(0xffffff);
      hemiLight.groundColor.setHex(0xcfd8dc);
      hemiLight.intensity = 0.85;

      dirLight.color.setHex(0xfff8ee);
      dirLight.intensity = 1.4;

      ambientLight.color.setHex(0xffffff);
      ambientLight.intensity = 0.25;

      interiorLights.forEach((light) => {
        light.intensity = 1.8;
        light.color.setHex(0xffedd5);
      });

      if (poolLight) {
        poolLight.intensity = 2.0;
        poolLight.color.setHex(0x06b6d4);
      }
    }
  }

  function updateCameraPosition() {
    const phi = currentRotation.x;
    const theta = currentRotation.y;

    camera.position.x = currentDistance * Math.cos(phi) * Math.sin(theta);
    camera.position.y = currentDistance * Math.sin(phi);
    camera.position.z = currentDistance * Math.cos(phi) * Math.cos(theta);

    camera.lookAt(0, 0, 0);
  }

  function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const elapsedTime = clock.getElapsedTime();

    // 1. Animated Modern Ceiling Fan Rotation
    if (ceilingFan) {
      ceilingFan.rotation.y += delta * 3.8;
    }

    // 2. Animated Pool Water Wave Shimmer
    if (poolWaterMesh && poolWaterMesh.geometry) {
      const pos = poolWaterMesh.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i);
        const w = pos.getZ(i);
        const wave = Math.sin(u * 4 + elapsedTime * 3.5) * 0.02 + Math.cos(w * 3 + elapsedTime * 2.8) * 0.018;
        pos.setY(i, wave);
      }
      pos.needsUpdate = true;
    }

    // 3. Subtle Organic Breathing of Interior Lights
    const breathe = Math.sin(elapsedTime * 2.5) * 0.18;
    interiorLights.forEach((light) => {
      light.intensity = (isNight ? 3.4 : 1.7) + breathe;
    });

    // 4. Subtle Floating Dust Drift
    if (dustParticles) {
      dustParticles.rotation.y = elapsedTime * 0.02;
    }

    // 5. Hotspot Camera Glide Interpolation
    if (isGliding) {
      glideProgress += delta * 1.8;
      if (glideProgress >= 1.0) {
        glideProgress = 1.0;
        isGliding = false;
      }
      // Smooth cubic ease-in-out
      const ease = glideProgress < 0.5
        ? 4 * glideProgress * glideProgress * glideProgress
        : 1 - Math.pow(-2 * glideProgress + 2, 3) / 2;

      targetRotation.x = glideStartRot.x + (glideTargetRot.x - glideStartRot.x) * ease;
      targetRotation.y = glideStartRot.y + (glideTargetRot.y - glideStartRot.y) * ease;
      targetDistance = glideStartDist + (glideTargetDist - glideStartDist) * ease;
    } else {
      // Auto-rotation when idle
      if (autoRotate && !isDragging) {
        targetRotation.y += 0.0035;
      }

      // Inertia & Damping
      if (!isDragging) {
        velocity.x *= 0.92;
        velocity.y *= 0.92;
        targetRotation.x += velocity.x;
        targetRotation.y += velocity.y;
      }
    }

    // Smooth LERP camera interpolation
    currentRotation.x += (targetRotation.x - currentRotation.x) * 0.1;
    currentRotation.y += (targetRotation.y - currentRotation.y) * 0.1;
    currentDistance += (targetDistance - currentDistance) * 0.1;

    updateCameraPosition();
    updateHotspotsPosition();

    renderer.render(scene, camera);
  }

  function onWindowResize() {
    if (!viewport || !camera || !renderer) return;
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m]));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
