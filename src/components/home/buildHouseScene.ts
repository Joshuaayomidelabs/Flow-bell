import * as THREE from 'three';

export interface HouseSceneUpdateParams {
  scrollProgress: number; // 0..1 across 5 story screens
  lightProgress: number; // 0..1 overall light switch progression
  elapsed: number; // seconds
  aspect: number; // viewport width / height
  reducedMotion: boolean;
}

export interface HouseSceneController {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update: (params: HouseSceneUpdateParams) => { sunriseMix: number };
  dispose: () => void;
}

interface CameraKeyframe {
  pos: THREE.Vector3;
  lookDesktop: THREE.Vector3;
  lookMobile: THREE.Vector3;
  fovDesktop: number;
  fovMobile: number;
}

function makePlasterTexture(baseHex: string, speckHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = speckHex;
    for (let i = 0; i < 1800; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 19341.123) % 1;
      const px = Math.abs(x) * 256;
      const py = Math.abs(y) * 256;
      ctx.globalAlpha = 0.04 + (i % 5) * 0.012;
      ctx.fillRect(px, py, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGrassTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#264422';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const rx = Math.abs((Math.sin(i * 19.31) * 41231.11) % 1) * 256;
      const ry = Math.abs((Math.sin(i * 43.17) * 27183.73) % 1) * 256;
      ctx.fillStyle = i % 2 === 0 ? '#32562c' : '#1b3319';
      ctx.globalAlpha = 0.25;
      ctx.fillRect(rx, ry, 2, 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSolarGridTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f203b';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#3b649c';
    ctx.lineWidth = 2;
    const cols = 6;
    const rows = 8;
    for (let c = 0; c <= cols; c++) {
      const x = (c / cols) * 256;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    for (let r = 0; r <= rows; r++) {
      const y = (r / rows) * 256;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePowerTankDisplayTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Silver brushed front face
    const grad = ctx.createLinearGradient(0, 0, 256, 384);
    grad.addColorStop(0, '#e3e7ed');
    grad.addColorStop(1, '#c3c9d2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 384);

    // Dark screen bezel
    ctx.fillStyle = '#14171c';
    ctx.beginPath();
    ctx.roundRect(72, 62, 112, 86, 18);
    ctx.fill();

    // Digital readout "98%"
    ctx.fillStyle = '#FFD60A';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('98%', 128, 114);

    // Yellow lightning badge
    ctx.fillStyle = '#0A0A0A';
    ctx.beginPath();
    ctx.arc(128, 248, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFD60A';
    ctx.beginPath();
    ctx.moveTo(136, 222);
    ctx.lineTo(110, 252);
    ctx.lineTo(126, 252);
    ctx.lineTo(120, 276);
    ctx.lineTo(146, 244);
    ctx.lineTo(130, 244);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCurtainTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    for (let x = 0; x < 128; x += 16) {
      const g = ctx.createLinearGradient(x, 0, x + 16, 0);
      g.addColorStop(0, '#c3b5a0');
      g.addColorStop(0.5, '#eae0cf');
      g.addColorStop(1, '#b8a994');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 16, 128);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildHouseScene(options: { lowPower: boolean }): HouseSceneController {
  const { lowPower } = options;

  const scene = new THREE.Scene();
  const nightSkyColor = new THREE.Color('#071022');
  const dawnSkyColor = new THREE.Color('#8f5446');
  const morningSkyColor = new THREE.Color('#bfe0fb');
  const currentSkyColor = nightSkyColor.clone();

  scene.background = currentSkyColor.clone();
  const fog = new THREE.Fog(currentSkyColor.getHex(), 18, 52);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 120);
  camera.position.set(1.5, 3.1, 16.5);

  const texturesToDispose: THREE.Texture[] = [];
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    texturesToDispose.push(t);
    return t;
  };

  const creamWallTex = trackTex(makePlasterTexture('#ebe1cf', '#cfc1aa'));
  const compoundWallTex = trackTex(makePlasterTexture('#ddd3bf', '#c2b59f'));
  const grassTex = trackTex(makeGrassTexture());
  const solarGridTex = trackTex(makeSolarGridTexture());
  const powerTankTex = trackTex(makePowerTankDisplayTexture());
  const curtainTex = trackTex(makeCurtainTexture());

  // Shared Architectural Materials
  const creamMat = new THREE.MeshStandardMaterial({
    map: creamWallTex,
    roughness: 0.84,
    metalness: 0.04,
  });
  const compoundMat = new THREE.MeshStandardMaterial({
    map: compoundWallTex,
    roughness: 0.88,
    metalness: 0.02,
  });
  const blackSlabMat = new THREE.MeshStandardMaterial({
    color: '#181b21',
    roughness: 0.65,
    metalness: 0.25,
  });
  const blackFrameMat = new THREE.MeshStandardMaterial({
    color: '#12151a',
    roughness: 0.42,
    metalness: 0.62,
  });
  const yellowPillarMat = new THREE.MeshStandardMaterial({
    color: '#FFD60A',
    roughness: 0.36,
    metalness: 0.12,
  });
  const brownDoorMat = new THREE.MeshStandardMaterial({
    color: '#522f1c',
    roughness: 0.56,
    metalness: 0.08,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d9b54a',
    roughness: 0.3,
    metalness: 0.85,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#b8d7eb',
    transparent: true,
    opacity: 0.34,
    roughness: 0.1,
    metalness: 0.05,
    reflectivity: 0.85,
  });
  const railGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#cde3f2',
    transparent: true,
    opacity: 0.36,
    roughness: 0.12,
    metalness: 0.08,
  });
  const drivewayMat = new THREE.MeshStandardMaterial({
    color: '#585652',
    roughness: 0.9,
    metalness: 0.05,
  });
  const roadMat = new THREE.MeshStandardMaterial({
    color: '#1c2028',
    roughness: 0.94,
    metalness: 0.04,
  });
  const lawnMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    roughness: 0.94,
    metalness: 0.02,
  });
  const neighborMat = new THREE.MeshStandardMaterial({
    color: '#121826',
    roughness: 0.9,
    metalness: 0.05,
  });

  // Interior room materials per window group for sequential flicker
  const windowGroups: Array<{
    interiorMat: THREE.MeshStandardMaterial;
    lampShadeMat: THREE.MeshStandardMaterial;
    curtainMat: THREE.MeshStandardMaterial;
    windowPointLight?: THREE.PointLight;
    baseLightIntensity: number;
    delayOffset: number;
  }> = [];

  function addBox(
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    castShadow = true,
    receiveShadow = true,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = !lowPower && castShadow;
    mesh.receiveShadow = receiveShadow;
    parent.add(mesh);
    return mesh;
  }

  // ---------------- GROUND, LAWN & ROAD ----------------
  const groundPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 90),
    new THREE.MeshStandardMaterial({ color: '#141c18', roughness: 0.98 }),
  );
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = -0.02;
  groundPlane.receiveShadow = true;
  scene.add(groundPlane);

  // Compound grass yard
  addBox(scene, 14.4, 0.08, 12.2, lawnMat, 0.2, 0.04, -0.4, false, true);

  // Driveway & front walkway inside compound
  addBox(scene, 3.8, 0.1, 6.2, drivewayMat, 0.0, 0.05, 3.2, false, true);
  addBox(scene, 8.8, 0.08, 1.5, drivewayMat, 0.6, 0.045, 2.25, false, true);

  // Road in front + curbs + dashed center lines
  addBox(scene, 56, 0.07, 5.4, roadMat, 0, 0.02, 8.5, false, true);
  addBox(scene, 56, 0.12, 0.28, drivewayMat, 0, 0.06, 5.75, false, true);
  addBox(scene, 56, 0.12, 0.28, drivewayMat, 0, 0.06, 11.25, false, true);
  const laneMarkerMat = new THREE.MeshStandardMaterial({ color: '#787e8a', roughness: 0.85 });
  for (let i = -20; i <= 20; i += 4.5) {
    addBox(scene, 2.0, 0.02, 0.14, laneMarkerMat, i, 0.06, 8.5, false, true);
  }

  // Dark Neighboring Houses Behind
  const neighborsGroup = new THREE.Group();
  addBox(neighborsGroup, 7.0, 5.4, 4.6, neighborMat, -12.5, 2.7, -10.5, false, true);
  addBox(neighborsGroup, 7.4, 0.35, 5.0, blackSlabMat, -12.5, 5.55, -10.5, false, false);
  addBox(neighborsGroup, 6.4, 4.2, 4.2, neighborMat, 12.2, 2.1, -9.8, false, true);
  addBox(neighborsGroup, 6.8, 0.35, 4.6, blackSlabMat, 12.2, 4.35, -9.8, false, false);
  addBox(neighborsGroup, 8.2, 6.0, 4.4, neighborMat, 1.8, 3.0, -14.2, false, true);
  addBox(neighborsGroup, 8.6, 0.35, 4.8, blackSlabMat, 1.8, 6.15, -14.2, false, false);
  scene.add(neighborsGroup);

  // ---------------- COMPOUND PERIMETER WALL & GATE ----------------
  const compoundWallGroup = new THREE.Group();
  // Back wall
  addBox(compoundWallGroup, 14.6, 2.0, 0.28, compoundMat, 0.2, 1.0, -6.5);
  addBox(compoundWallGroup, 14.7, 0.12, 0.36, blackSlabMat, 0.2, 2.05, -6.5);
  // Left wall
  addBox(compoundWallGroup, 0.28, 2.0, 12.2, compoundMat, -7.0, 1.0, -0.4);
  addBox(compoundWallGroup, 0.36, 0.12, 12.3, blackSlabMat, -7.0, 2.05, -0.4);
  // Right wall
  addBox(compoundWallGroup, 0.28, 2.0, 12.2, compoundMat, 7.4, 1.0, -0.4);
  addBox(compoundWallGroup, 0.36, 0.12, 12.3, blackSlabMat, 7.4, 2.05, -0.4);
  // Front wall left of gate (-7.0 to -2.1)
  addBox(compoundWallGroup, 5.0, 1.85, 0.28, compoundMat, -4.55, 0.925, 5.55);
  addBox(compoundWallGroup, 5.1, 0.12, 0.36, blackSlabMat, -4.55, 1.9, 5.55);
  // Front wall right of gate (2.1 to 7.4)
  addBox(compoundWallGroup, 5.3, 1.85, 0.28, compoundMat, 4.75, 0.925, 5.55);
  addBox(compoundWallGroup, 5.4, 0.12, 0.36, blackSlabMat, 4.75, 1.9, 5.55);

  // Two Gate Posts + Gate Lamps
  const gateLampMat = new THREE.MeshStandardMaterial({
    color: '#ffe8ad',
    emissive: '#ffb845',
    emissiveIntensity: 0,
    roughness: 0.3,
  });
  const gateLightLeft = new THREE.PointLight('#ffca70', 0, 8.5, 1.6);
  gateLightLeft.position.set(-2.15, 2.65, 5.65);
  const gateLightRight = new THREE.PointLight('#ffca70', 0, 8.5, 1.6);
  gateLightRight.position.set(2.15, 2.65, 5.65);
  compoundWallGroup.add(gateLightLeft, gateLightRight);

  for (const postX of [-2.15, 2.15]) {
    addBox(compoundWallGroup, 0.56, 2.35, 0.56, compoundMat, postX, 1.175, 5.55);
    addBox(compoundWallGroup, 0.64, 0.12, 0.64, blackSlabMat, postX, 2.4, 5.55);
    // Lamp pedestal + lantern cage + glowing bulb
    addBox(compoundWallGroup, 0.28, 0.08, 0.28, blackFrameMat, postX, 2.5, 5.55, false, false);
    const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.22), gateLampMat);
    lantern.position.set(postX, 2.66, 5.55);
    compoundWallGroup.add(lantern);
    addBox(compoundWallGroup, 0.28, 0.06, 0.28, blackFrameMat, postX, 2.82, 5.55, false, false);
  }

  // Black Gate between posts (-1.87 to +1.87)
  const gateGroup = new THREE.Group();
  addBox(gateGroup, 3.74, 0.09, 0.08, blackFrameMat, 0, 0.25, 5.55);
  addBox(gateGroup, 3.74, 0.09, 0.08, blackFrameMat, 0, 2.02, 5.55);
  addBox(gateGroup, 3.74, 0.07, 0.07, blackFrameMat, 0, 1.12, 5.55);
  const barCount = lowPower ? 10 : 15;
  for (let b = 0; b < barCount; b++) {
    const bx = -1.72 + (b / (barCount - 1)) * 3.44;
    addBox(gateGroup, 0.055, 1.76, 0.055, blackFrameMat, bx, 1.13, 5.55, true, false);
  }
  compoundWallGroup.add(gateGroup);
  scene.add(compoundWallGroup);

  // ---------------- TWO-STOREY NIGERIAN HOME ----------------
  const houseGroup = new THREE.Group();

  // Raised plinth step
  addBox(houseGroup, 9.8, 0.26, 5.4, new THREE.MeshStandardMaterial({ color: '#33363d', roughness: 0.85 }), 0.65, 0.13, -0.75);

  // Front entrance steps
  addBox(houseGroup, 1.9, 0.14, 0.6, drivewayMat, 0.35, 0.07, 2.1, false, true);

  // Main two-storey shell (walls segmented so front windows recess cleanly into real interior boxes!)
  // Left wall & back wall of main block (centered at x = -0.85, z = -0.85; width 6.3, depth 4.7)
  // Using recessed rooms on front facade: build solid core behind z = 0.6, and exterior facade piers + spandrels around windows!
  addBox(houseGroup, 6.3, 6.15, 3.7, creamMat, -0.85, 3.335, -1.35);

  // Front solid wall sections around recessed window bays (z = 0.5..1.52)
  // Ground floor front piers
  addBox(houseGroup, 0.9, 2.95, 1.02, creamMat, -3.55, 1.735, 1.01); // far left pier
  addBox(houseGroup, 1.1, 2.95, 1.02, creamMat, -0.45, 1.735, 1.01); // middle pier left of door
  addBox(houseGroup, 1.4, 2.95, 1.02, creamMat, 1.6, 1.735, 1.01); // door bay wall (solid back behind door)
  // Under-window apron & lintel above living-room window (x = -3.1 to -1.0)
  addBox(houseGroup, 2.1, 0.62, 1.02, creamMat, -2.05, 0.57, 1.01);
  addBox(houseGroup, 2.1, 0.48, 1.02, creamMat, -2.05, 2.97, 1.01);

  // Upper floor front piers
  addBox(houseGroup, 0.72, 3.2, 1.02, creamMat, -3.64, 4.81, 1.01); // far left
  addBox(houseGroup, 0.68, 3.2, 1.02, creamMat, -1.48, 4.81, 1.01); // center divider
  addBox(houseGroup, 0.76, 3.2, 1.02, creamMat, 1.92, 4.81, 1.01); // right pier next to yellow pillar
  // Upper window spandrels/headers
  addBox(houseGroup, 1.48, 0.55, 1.02, creamMat, -2.56, 3.55, 1.01); // under upper-left window
  addBox(houseGroup, 1.48, 0.46, 1.02, creamMat, -2.56, 6.18, 1.01); // above upper-left window
  addBox(houseGroup, 2.68, 0.35, 1.02, creamMat, 0.2, 3.45, 1.01); // under balcony sliding window
  addBox(houseGroup, 2.68, 0.46, 1.02, creamMat, 0.2, 6.18, 1.01); // above balcony sliding window

  // Right Wing (x = 2.3 to 5.4, z = -2.8 to 1.0, height 3.45)
  addBox(houseGroup, 3.1, 3.45, 2.8, creamMat, 3.85, 1.985, -1.4);
  addBox(houseGroup, 0.65, 3.45, 1.02, creamMat, 2.62, 1.985, 0.5);
  addBox(houseGroup, 0.65, 3.45, 1.02, creamMat, 5.08, 1.985, 0.5);
  addBox(houseGroup, 1.82, 0.65, 1.02, creamMat, 3.85, 0.585, 0.5);
  addBox(houseGroup, 1.82, 0.52, 1.02, creamMat, 3.85, 3.45, 0.5);

  // Flat Black Roof Slabs + Parapets
  addBox(houseGroup, 6.85, 0.32, 5.45, blackSlabMat, -0.85, 6.56, -0.78);
  addBox(houseGroup, 6.95, 0.14, 5.55, blackFrameMat, -0.85, 6.76, -0.78);
  // Wing roof slab
  addBox(houseGroup, 3.48, 0.28, 4.35, blackSlabMat, 3.9, 3.82, -0.85);
  // Entrance canopy slab
  addBox(houseGroup, 2.1, 0.16, 1.15, blackSlabMat, 0.45, 2.88, 1.95);

  // One Tall Yellow Pillar (#FFD60A) on the front right of door
  addBox(houseGroup, 0.42, 6.32, 0.42, yellowPillarMat, 1.82, 3.42, 1.78);

  // Brown Front Door (centered under entrance canopy at x = 0.45, z = 1.54)
  addBox(houseGroup, 1.24, 2.34, 0.12, blackFrameMat, 0.45, 1.43, 1.52);
  addBox(houseGroup, 1.08, 2.22, 0.1, brownDoorMat, 0.45, 1.4, 1.56);
  // Door grooves + brass handle
  addBox(houseGroup, 0.84, 0.04, 0.03, blackFrameMat, 0.45, 1.9, 1.61, false, false);
  addBox(houseGroup, 0.84, 0.04, 0.03, blackFrameMat, 0.45, 1.0, 1.61, false, false);
  addBox(houseGroup, 0.04, 0.28, 0.06, brassMat, 0.86, 1.38, 1.63, false, false);

  // Front Balcony with Glass Rail (upper floor front x = -1.2 to 1.62, z = 1.52..2.35)
  addBox(houseGroup, 2.95, 0.2, 0.92, blackSlabMat, 0.22, 3.24, 1.92);
  // Glass rail panels
  const frontRail = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.84, 0.04), railGlassMat);
  frontRail.position.set(0.22, 3.76, 2.33);
  houseGroup.add(frontRail);
  const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.84, 0.82), railGlassMat);
  sideRail.position.set(-1.2, 3.76, 1.92);
  houseGroup.add(sideRail);
  // Slim black rail handrail + posts
  addBox(houseGroup, 2.92, 0.05, 0.06, blackFrameMat, 0.22, 4.19, 2.33, false, false);
  addBox(houseGroup, 0.06, 0.05, 0.86, blackFrameMat, -1.2, 4.19, 1.92, false, false);
  for (const px of [-1.2, -0.25, 0.7, 1.64]) {
    addBox(houseGroup, 0.05, 0.88, 0.05, blackFrameMat, px, 3.76, 2.33, false, false);
  }

  // Helper to build recessed lit windows with curtains, interior lamp & black mullions
  function buildRecessedWindow(
    cx: number,
    cy: number,
    cz: number,
    w: number,
    h: number,
    depth: number,
    delayOffset: number,
    withPointLight: boolean,
    lightIntensity = 3.2,
  ) {
    const winGroup = new THREE.Group();
    winGroup.position.set(cx, cy, cz);

    const interiorMat = new THREE.MeshStandardMaterial({
      color: '#1b1d24',
      emissive: '#ff9a2e',
      emissiveIntensity: 0,
      roughness: 0.75,
    });
    const curtainMat = new THREE.MeshStandardMaterial({
      map: curtainTex,
      color: '#736c63',
      emissive: '#ff9a2e',
      emissiveIntensity: 0,
      roughness: 0.9,
    });
    const lampShadeMat = new THREE.MeshStandardMaterial({
      color: '#e8dfc9',
      emissive: '#ffdf9e',
      emissiveIntensity: 0,
      roughness: 0.4,
    });

    // Recessed room shell
    addBox(winGroup, w - 0.1, h - 0.1, 0.08, interiorMat, 0, 0, -depth * 0.5, false, false);
    addBox(winGroup, 0.08, h - 0.1, depth, interiorMat, -w * 0.5 + 0.06, 0, -depth * 0.25, false, false);
    addBox(winGroup, 0.08, h - 0.1, depth, interiorMat, w * 0.5 - 0.06, 0, -depth * 0.25, false, false);
    addBox(winGroup, w - 0.1, 0.08, depth, interiorMat, 0, h * 0.5 - 0.06, -depth * 0.25, false, false);

    // Side pleated curtains
    const curtainW = Math.min(0.32, w * 0.22);
    addBox(winGroup, curtainW, h - 0.16, 0.1, curtainMat, -w * 0.5 + curtainW * 0.55, 0, -0.18, false, false);
    addBox(winGroup, curtainW, h - 0.16, 0.1, curtainMat, w * 0.5 - curtainW * 0.55, 0, -0.18, false, false);

    // Interior ceiling panel lamp / hanging pendant inside the room
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.14, 12), lampShadeMat);
    lamp.position.set(0, h * 0.28, -depth * 0.35);
    winGroup.add(lamp);

    // Outer black frame + center mullion + sill
    const ft = 0.08;
    addBox(winGroup, w, ft, 0.14, blackFrameMat, 0, h * 0.5, 0.02, false, false);
    addBox(winGroup, w + 0.08, ft, 0.18, blackFrameMat, 0, -h * 0.5, 0.04, false, false);
    addBox(winGroup, ft, h, 0.14, blackFrameMat, -w * 0.5, 0, 0.02, false, false);
    addBox(winGroup, ft, h, 0.14, blackFrameMat, w * 0.5, 0, 0.02, false, false);
    addBox(winGroup, 0.05, h - ft, 0.1, blackFrameMat, 0, 0, 0.02, false, false);
    if (w > 2.0) {
      addBox(winGroup, 0.05, h - ft, 0.1, blackFrameMat, -w * 0.25, 0, 0.02, false, false);
      addBox(winGroup, 0.05, h - ft, 0.1, blackFrameMat, w * 0.25, 0, 0.02, false, false);
    }

    // Translucent outer glass pane
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, h - 0.08), glassMat);
    pane.position.set(0, 0, 0.01);
    winGroup.add(pane);

    let pt: THREE.PointLight | undefined;
    if (withPointLight) {
      pt = new THREE.PointLight('#ffc46b', 0, 6.2, 1.5);
      pt.position.set(0, 0.1, 0.45);
      winGroup.add(pt);
    }

    houseGroup.add(winGroup);
    windowGroups.push({
      interiorMat,
      lampShadeMat,
      curtainMat,
      windowPointLight: pt,
      baseLightIntensity: lightIntensity,
      delayOffset,
    });
  }

  // 4 Hero Windows with progressive flicker offsets:
  // 1. Living room wide front-left window
  buildRecessedWindow(-2.05, 1.78, 1.48, 2.04, 1.76, 0.85, 0.0, true, 3.6);
  // 2. Right wing front window
  buildRecessedWindow(3.85, 1.98, 0.96, 1.78, 1.96, 0.8, 0.18, true, 3.0);
  // 3. Upper-left bedroom window
  buildRecessedWindow(-2.56, 4.86, 1.48, 1.44, 1.98, 0.8, 0.36, false, 0);
  // 4. Upper balcony glass doors/window
  buildRecessedWindow(0.2, 4.78, 1.48, 2.62, 2.28, 0.85, 0.52, true, 3.8);

  // Decorative side window on right wing (dark framed glass)
  buildRecessedWindow(5.41, 2.0, -0.7, 1.4, 1.6, 0.4, 0.65, false, 0);
  const sideWin = houseGroup.children[houseGroup.children.length - 1];
  sideWin.rotation.y = Math.PI / 2;

  scene.add(houseGroup);

  // ---------------- FLOWBELL PRODUCT 1: THREE-LENS SECURITY CAMERA ----------------
  // Mounted on top-left corner of main house (x = -4.05, y = 5.62, z = 1.65)
  const cameraAnchor = new THREE.Group();
  cameraAnchor.position.set(-4.04, 5.62, 1.65);

  const camWhiteMat = new THREE.MeshStandardMaterial({
    color: '#f4f6f9',
    roughness: 0.32,
    metalness: 0.12,
  });
  const camBlackLensMat = new THREE.MeshStandardMaterial({
    color: '#0e1118',
    roughness: 0.15,
    metalness: 0.8,
  });
  const camBlueRingMat = new THREE.MeshStandardMaterial({
    color: '#3aa0ff',
    emissive: '#1e88ff',
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });

  // Wall bracket + upper housing with two fixed side lenses
  addBox(cameraAnchor, 0.22, 0.26, 0.16, camWhiteMat, 0.06, 0, -0.14);
  addBox(cameraAnchor, 0.18, 0.14, 0.34, camWhiteMat, -0.02, 0.02, 0.02);

  // Fixed left & right wide lenses on upper pod
  const upperPod = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.22), camWhiteMat);
  upperPod.position.set(-0.04, 0.06, 0.18);
  cameraAnchor.add(upperPod);

  for (const lx of [-0.18, 0.1]) {
    const lensRing = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 16), camBlackLensMat);
    lensRing.rotation.x = Math.PI / 2;
    lensRing.position.set(lx, 0.06, 0.28);
    cameraAnchor.add(lensRing);
  }

  // Rotating lower PTZ turret + 3rd main center lens + volumetric blue cone
  const securityCamHead = new THREE.Group();
  securityCamHead.position.set(-0.04, -0.12, 0.18);

  const domeSphere = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), camWhiteMat);
  securityCamHead.add(domeSphere);

  const mainLensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.09, 18), camBlackLensMat);
  mainLensBarrel.rotation.x = Math.PI / 2;
  mainLensBarrel.position.set(0, -0.02, 0.12);
  securityCamHead.add(mainLensBarrel);

  const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), camBlueRingMat);
  statusLed.position.set(0.05, 0.04, 0.14);
  securityCamHead.add(statusLed);

  // Translucent soft blue scanning beam cone
  const camBeamGeo = new THREE.ConeGeometry(1.55, 5.2, 24, 1, true);
  camBeamGeo.translate(0, -2.6, 0);
  camBeamGeo.rotateX(-Math.PI / 2);
  const camBeamMat = new THREE.MeshBasicMaterial({
    color: '#3aa8ff',
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const camBeamMesh = new THREE.Mesh(camBeamGeo, camBeamMat);
  camBeamMesh.position.set(0, -0.02, 0.18);
  camBeamMesh.rotation.x = 0.28; // tilted gently downward toward gate
  securityCamHead.add(camBeamMesh);

  cameraAnchor.add(securityCamHead);
  scene.add(cameraAnchor);

  // ---------------- FLOWBELL PRODUCT 2: SILVER POWER TANK + CABLE ----------------
  // Mounted beside right wing on concrete pad (x = 5.95, y = 0, z = 0.25)
  const powerTankGroup = new THREE.Group();
  powerTankGroup.position.set(5.95, 0.08, 0.25);

  // Concrete equipment pad
  addBox(powerTankGroup, 1.35, 0.12, 0.95, drivewayMat, 0, 0.06, 0);

  // Silver enclosure body (brushed aluminum + textured front display face)
  const silverSideMat = new THREE.MeshStandardMaterial({
    color: '#cfd5dd',
    roughness: 0.28,
    metalness: 0.72,
  });
  const silverFrontMat = new THREE.MeshStandardMaterial({
    map: powerTankTex,
    roughness: 0.28,
    metalness: 0.55,
  });
  const tankBodyMats = [
    silverSideMat, // +x
    silverSideMat, // -x
    silverSideMat, // +y
    silverSideMat, // -y
    silverFrontMat, // +z front face with digital screen & yellow lightning bolt
    silverSideMat, // -z
  ];
  const tankMesh = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.18, 0.44), tankBodyMats);
  tankMesh.position.set(0, 0.71, 0);
  tankMesh.castShadow = !lowPower;
  tankMesh.receiveShadow = true;
  powerTankGroup.add(tankMesh);

  // Top chrome handle
  addBox(powerTankGroup, 0.05, 0.12, 0.05, brassMat, -0.22, 1.35, 0, false, false);
  addBox(powerTankGroup, 0.05, 0.12, 0.05, brassMat, 0.22, 1.35, 0, false, false);
  addBox(powerTankGroup, 0.5, 0.045, 0.05, silverSideMat, 0, 1.42, 0, false, false);

  // Wall junction box on right wing wall
  addBox(scene, 0.14, 0.28, 0.24, blackFrameMat, 5.42, 1.25, 0.25, false, false);

  // Power cable from Power Tank top-left side to right wing wall junction box
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(5.49, 1.06, 0.25),
    new THREE.Vector3(5.6, 0.85, 0.27),
    new THREE.Vector3(5.74, 0.92, 0.26),
    new THREE.Vector3(5.44, 1.25, 0.25),
  ]);
  const cableGeo = new THREE.TubeGeometry(cableCurve, 24, 0.026, 8, false);
  const cableMat = new THREE.MeshStandardMaterial({
    color: '#17191f',
    emissive: '#332800',
    emissiveIntensity: 0,
    roughness: 0.5,
  });
  const cableMesh = new THREE.Mesh(cableGeo, cableMat);
  scene.add(cableMesh);

  // Traveling yellow pulse orb along cable
  const cablePulseMat = new THREE.MeshBasicMaterial({
    color: '#FFD60A',
    transparent: true,
    opacity: 0,
  });
  const cablePulseOrb = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 12), cablePulseMat);
  const cablePulseLight = new THREE.PointLight('#FFD60A', 0, 2.4, 2);
  scene.add(cablePulseOrb, cablePulseLight);

  scene.add(powerTankGroup);

  // ---------------- FLOWBELL PRODUCT 3: SOLAR FLOOD LIGHT ON POLE ----------------
  // Positioned left side of compound (x = -5.55, y = 0, z = 1.65)
  const solarPoleGroup = new THREE.Group();
  solarPoleGroup.position.set(-5.55, 0.04, 1.65);

  const poleMat = new THREE.MeshStandardMaterial({
    color: '#252930',
    roughness: 0.48,
    metalness: 0.72,
  });
  const poleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.22, 14), poleMat);
  poleBase.position.y = 0.11;
  solarPoleGroup.add(poleBase);

  const poleShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 4.1, 14), poleMat);
  poleShaft.position.y = 2.15;
  poleShaft.castShadow = !lowPower;
  solarPoleGroup.add(poleShaft);

  // Angled mounting arm toward house/yard
  const floodArm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.68, 10), poleMat);
  floodArm.rotation.z = -Math.PI / 3;
  floodArm.position.set(0.28, 3.85, 0);
  solarPoleGroup.add(floodArm);

  // Solar panel frame tilted skyward on top of pole
  const panelMount = new THREE.Group();
  panelMount.position.set(-0.08, 4.28, 0);
  panelMount.rotation.z = -0.32;
  panelMount.rotation.x = 0.24;

  const panelFrameMat = new THREE.MeshStandardMaterial({ color: '#cfd6df', roughness: 0.35, metalness: 0.8 });
  addBox(panelMount, 1.04, 0.05, 0.74, panelFrameMat, 0, 0, 0, !lowPower, true);
  const solarCellMat = new THREE.MeshStandardMaterial({
    map: solarGridTex,
    roughness: 0.18,
    metalness: 0.45,
  });
  const panelFace = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.02, 0.66), solarCellMat);
  panelFace.position.y = 0.025;
  panelMount.add(panelFace);
  solarPoleGroup.add(panelMount);

  // 200W LED Floodlight housing facing yard
  const floodHeadGroup = new THREE.Group();
  floodHeadGroup.position.set(0.56, 3.96, 0);
  floodHeadGroup.rotation.z = -0.45;
  floodHeadGroup.rotation.y = 0.35;
  addBox(floodHeadGroup, 0.62, 0.44, 0.1, poleMat, 0, 0, 0, !lowPower, false);
  const floodEmitterMat = new THREE.MeshStandardMaterial({
    color: '#e5e9f0',
    emissive: '#fff6d8',
    emissiveIntensity: 0.2,
    roughness: 0.22,
  });
  const floodFace = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.34), floodEmitterMat);
  floodFace.position.set(0, 0, 0.055);
  floodHeadGroup.add(floodFace);
  solarPoleGroup.add(floodHeadGroup);

  const solarFloodSpot = new THREE.SpotLight('#fff4d6', 0, 14, Math.PI / 4, 0.55, 1.5);
  solarFloodSpot.position.set(-4.95, 3.92, 1.68);
  solarFloodSpot.target.position.set(-1.5, 0.2, 2.2);
  scene.add(solarFloodSpot, solarFloodSpot.target);

  scene.add(solarPoleGroup);

  // ---------------- PALM TREE & BUSHES ----------------
  const foliageGroup = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#6b5240', roughness: 0.92 });
  const frondMat = new THREE.MeshStandardMaterial({
    color: '#295328',
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  const bushMat = new THREE.MeshStandardMaterial({ color: '#244723', roughness: 0.9 });

  // Multi-segment gently curved palm trunk at (7.4, 0.08, -2.8)
  const palmGroup = new THREE.Group();
  palmGroup.position.set(7.4, 0.08, -2.8);
  let curY = 0;
  let curX = 0;
  for (let s = 0; s < 6; s++) {
    const segH = 0.72;
    const rBottom = 0.19 - s * 0.016;
    const rTop = rBottom - 0.014;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, segH, 9), trunkMat);
    seg.position.set(curX, curY + segH * 0.5, 0);
    seg.rotation.z = -0.05 - s * 0.015;
    seg.castShadow = !lowPower;
    palmGroup.add(seg);
    curY += segH * 0.96;
    curX += 0.055;
  }

  const palmCrown = new THREE.Group();
  palmCrown.position.set(curX, curY, 0);
  const frondCount = lowPower ? 8 : 11;
  for (let f = 0; f < frondCount; f++) {
    const angle = (f / frondCount) * Math.PI * 2;
    const frondPivot = new THREE.Group();
    frondPivot.rotation.y = angle;

    const innerLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 1.35), frondMat);
    innerLeaf.position.set(0, 0.12, 0.65);
    innerLeaf.rotation.x = -0.22;
    frondPivot.add(innerLeaf);

    const outerLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 1.25), frondMat);
    outerLeaf.position.set(0, -0.08, 1.65);
    outerLeaf.rotation.x = 0.48;
    frondPivot.add(outerLeaf);

    palmCrown.add(frondPivot);
  }
  palmGroup.add(palmCrown);
  foliageGroup.add(palmGroup);

  // Decorative compound bushes along front & side beds
  const bushCoords: Array<[number, number, number, number]> = [
    [-3.6, 0.36, 4.9, 0.55],
    [-4.3, 0.32, 4.85, 0.42],
    [3.5, 0.35, 4.95, 0.5],
    [4.2, 0.3, 4.9, 0.38],
    [4.95, 0.38, 4.8, 0.48],
    [-3.3, 0.34, 2.35, 0.42],
    [2.7, 0.32, 1.65, 0.38],
  ];
  for (const [bx, by, bz, r] of bushCoords) {
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), bushMat);
    bush.position.set(bx, by, bz);
    bush.scale.set(1.15, 0.82, 1.0);
    bush.castShadow = !lowPower;
    bush.receiveShadow = true;
    foliageGroup.add(bush);
  }
  scene.add(foliageGroup);

  // ---------------- NIGHT STARS & RISING SUN ----------------
  const starCount = lowPower ? 120 : 260;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.abs((Math.sin(i * 17.3) * 4321.1) % 1) * Math.PI * 2;
    const phi = 0.25 + Math.abs((Math.sin(i * 91.7) * 1923.7) % 1) * 1.05;
    const radius = 44;
    starPositions[i * 3] = Math.cos(theta) * Math.cos(phi) * radius;
    starPositions[i * 3 + 1] = Math.sin(phi) * radius + 4;
    starPositions[i * 3 + 2] = -Math.abs(Math.sin(theta) * Math.cos(phi) * radius) - 6;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: '#dce9ff',
    size: 0.24,
    transparent: true,
    opacity: 0.85,
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // Sun disc rising at Screen 5
  const sunMat = new THREE.MeshBasicMaterial({
    color: '#ffd46b',
    transparent: true,
    opacity: 0,
  });
  const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 20), sunMat);
  sunOrb.position.set(11, -3, -26);
  scene.add(sunOrb);

  // ---------------- ATMOSPHERE & LIGHTING ----------------
  const hemiLight = new THREE.HemisphereLight('#1e335c', '#0b121c', 0.34);
  scene.add(hemiLight);

  // Moon light for gentle night silhouette definition
  const moonLight = new THREE.DirectionalLight('#6d92cf', 0.42);
  moonLight.position.set(-10, 14, 12);
  scene.add(moonLight);

  // Main Sun / Key DirectionalLight (casts shadows onto compound & house)
  const sunLight = new THREE.DirectionalLight('#ffd38a', 0.0);
  sunLight.position.set(12, 4, -8);
  if (!lowPower) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 48;
    sunLight.shadow.camera.left = -12;
    sunLight.shadow.camera.right = 12;
    sunLight.shadow.camera.top = 12;
    sunLight.shadow.camera.bottom = -12;
    sunLight.shadow.bias = -0.0005;
  }
  scene.add(sunLight);

  // Soft porch warm downlight when house lights turn on
  const porchLight = new THREE.PointLight('#ffca72', 0, 5.5, 1.5);
  porchLight.position.set(0.45, 2.65, 2.05);
  scene.add(porchLight);

  // ---------------- 5 CAMERA KEYFRAMES ----------------
  const keyframes: CameraKeyframe[] = [
    // Screen 1: Full dark house behind gate
    {
      pos: new THREE.Vector3(1.6, 3.15, 16.2),
      lookDesktop: new THREE.Vector3(-2.3, 2.55, -0.4),
      lookMobile: new THREE.Vector3(-0.1, 1.35, -0.3),
      fovDesktop: 41,
      fovMobile: 56,
    },
    // Screen 2: Front of house closer view, warm lit windows & curtains
    {
      pos: new THREE.Vector3(0.55, 2.95, 8.2),
      lookDesktop: new THREE.Vector3(-1.95, 2.95, 0.9),
      lookMobile: new THREE.Vector3(-0.25, 1.95, 0.9),
      fovDesktop: 42,
      fovMobile: 48,
    },
    // Screen 3: Security camera close-up (top-left corner)
    {
      pos: new THREE.Vector3(-2.15, 5.42, 4.95),
      lookDesktop: new THREE.Vector3(-4.58, 5.4, 1.65),
      lookMobile: new THREE.Vector3(-3.95, 4.88, 1.65),
      fovDesktop: 38,
      fovMobile: 44,
    },
    // Screen 4: Power tank close-up (beside right wing)
    {
      pos: new THREE.Vector3(7.35, 1.92, 4.0),
      lookDesktop: new THREE.Vector3(4.85, 1.0, 0.25),
      lookMobile: new THREE.Vector3(5.78, 0.42, 0.25),
      fovDesktop: 39,
      fovMobile: 46,
    },
    // Screen 5: Sunrise + Solar flood light on pole
    {
      pos: new THREE.Vector3(-8.4, 3.1, 7.6),
      lookDesktop: new THREE.Vector3(-6.2, 3.0, 0.8),
      lookMobile: new THREE.Vector3(-4.75, 1.75, 0.95),
      fovDesktop: 43,
      fovMobile: 49,
    },
  ];

  // Pre-allocated scratch math objects (zero GC per frame)
  const _pos = new THREE.Vector3();
  const _look = new THREE.Vector3();
  const _cablePt = new THREE.Vector3();
  const _hemiNightSky = new THREE.Color('#1e335c');
  const _hemiDaySky = new THREE.Color('#cde6ff');
  const _hemiNightGround = new THREE.Color('#0b121c');
  const _hemiDayGround = new THREE.Color('#5a5646');
  const _sunWarmColor = new THREE.Color('#ffaa52');
  const _sunMorningColor = new THREE.Color('#fff1d4');
  const _winColorOff = new THREE.Color('#1b1d24');
  const _winColorOn = new THREE.Color('#8a5a22');
  const _curtainOff = new THREE.Color('#59524a');
  const _curtainOn = new THREE.Color('#c98a3c');

  function smooth01(t: number): number {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  }

  function update(params: HouseSceneUpdateParams): { sunriseMix: number } {
    const { scrollProgress, lightProgress, elapsed, aspect, reducedMotion } = params;
    const clampedScroll = Math.max(0, Math.min(1, scrollProgress));
    const isMobile = aspect < 1.0;

    // 1. Camera keyframe interpolation (smoothstep piecewise over 4 segments)
    const scaled = clampedScroll * (keyframes.length - 1);
    const segIdx = Math.min(keyframes.length - 2, Math.floor(scaled));
    const localT = smooth01(scaled - segIdx);
    const kfA = keyframes[segIdx];
    const kfB = keyframes[segIdx + 1];

    _pos.lerpVectors(kfA.pos, kfB.pos, localT);
    const lookA = isMobile ? kfA.lookMobile : kfA.lookDesktop;
    const lookB = isMobile ? kfB.lookMobile : kfB.lookDesktop;
    _look.lerpVectors(lookA, lookB, localT);

    // Subtle organic handheld breath when not reduced motion
    if (!reducedMotion) {
      _pos.x += Math.sin(elapsed * 0.45) * 0.04;
      _pos.y += Math.cos(elapsed * 0.35) * 0.03;
    }

    camera.position.copy(_pos);
    camera.lookAt(_look);

    const targetFov = THREE.MathUtils.lerp(
      isMobile ? kfA.fovMobile : kfA.fovDesktop,
      isMobile ? kfB.fovMobile : kfB.fovDesktop,
      localT,
    );
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }

    // 2. Palm frond gentle breeze
    if (!reducedMotion) {
      palmCrown.rotation.z = Math.sin(elapsed * 0.85) * 0.035;
      palmCrown.rotation.x = Math.cos(elapsed * 0.65) * 0.025;
    }

    // 3. Sunrise progression (transitions across Screen 4 -> Screen 5: scroll 0.78..0.98)
    const sunriseMix = smooth01((clampedScroll - 0.78) / 0.2);

    // Sky color + fog interpolation (Night blue -> Golden dawn -> Morning sky)
    if (sunriseMix < 0.45) {
      currentSkyColor.lerpColors(nightSkyColor, dawnSkyColor, sunriseMix / 0.45);
    } else {
      currentSkyColor.lerpColors(dawnSkyColor, morningSkyColor, (sunriseMix - 0.45) / 0.55);
    }
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(currentSkyColor);
    }
    fog.color.copy(currentSkyColor);

    // Stars fade out & Sun rises
    starMat.opacity = Math.max(0, 0.85 * (1 - sunriseMix * 2.2));
    starField.visible = starMat.opacity > 0.01;

    sunOrb.position.set(11 - sunriseMix * 3.5, -2.5 + sunriseMix * 13.5, -26);
    sunMat.opacity = smooth01((sunriseMix - 0.1) / 0.5);

    // Sun light + Moon light + Hemisphere + Environment intensity
    moonLight.intensity = 0.44 * (1 - sunriseMix * 0.75);
    sunLight.position.set(13 - sunriseMix * 7, 2.5 + sunriseMix * 12, -10 + sunriseMix * 18);
    sunLight.color.lerpColors(_sunWarmColor, _sunMorningColor, sunriseMix);
    sunLight.intensity = sunriseMix * 2.35;

    hemiLight.color.lerpColors(_hemiNightSky, _hemiDaySky, sunriseMix);
    hemiLight.groundColor.lerpColors(_hemiNightGround, _hemiDayGround, sunriseMix);
    hemiLight.intensity = THREE.MathUtils.lerp(0.36, 0.88, sunriseMix);
    scene.environmentIntensity = THREE.MathUtils.lerp(
      lightProgress > 0.1 ? 0.2 : 0.09,
      0.62,
      sunriseMix,
    );

    // 4. Sequential House Window Lighting + Gate Lamps
    const windowNightFactor = 1 - sunriseMix * 0.58;
    for (let i = 0; i < windowGroups.length; i++) {
      const wg = windowGroups[i];
      // Stagger each room so windows flicker on sequentially
      const localLight = smooth01((lightProgress - wg.delayOffset * 0.55) / 0.35);
      // Tiny electrical relay flicker during transition
      const flickerWave =
        localLight > 0.04 && localLight < 0.75 && !reducedMotion
          ? 0.65 + 0.35 * Math.sin(elapsed * 28 + i * 3.1)
          : 1;
      const roomGlow = localLight * flickerWave;

      wg.interiorMat.color.lerpColors(_winColorOff, _winColorOn, roomGlow);
      wg.interiorMat.emissiveIntensity = roomGlow * 1.15 * windowNightFactor;
      wg.curtainMat.color.lerpColors(_curtainOff, _curtainOn, roomGlow);
      wg.curtainMat.emissiveIntensity = roomGlow * 0.42 * windowNightFactor;
      wg.lampShadeMat.emissiveIntensity = roomGlow * 2.2;
      if (wg.windowPointLight) {
        wg.windowPointLight.intensity = roomGlow * wg.baseLightIntensity * 2 * windowNightFactor;
      }
    }

    const porchGlow = smooth01((lightProgress - 0.32) / 0.35);
    porchLight.intensity = porchGlow * 6 * windowNightFactor;

    const gateGlow = smooth01((lightProgress - 0.42) / 0.38);
    gateLampMat.emissiveIntensity = gateGlow * 2.3 * (1 - sunriseMix * 0.65);
    gateLightLeft.intensity = gateGlow * 2.8 * (1 - sunriseMix * 0.7);
    gateLightRight.intensity = gateGlow * 2.8 * (1 - sunriseMix * 0.7);

    // 5. Security Camera Panning + Soft Blue Volumetric Beam (Screen 3: scroll ~0.35..0.68)
    const camFocus =
      smooth01((clampedScroll - 0.32) / 0.14) *
      (1 - smooth01((clampedScroll - 0.62) / 0.14));
    const camYaw = reducedMotion
      ? 0.25
      : Math.sin(elapsed * 1.05) * 0.48 + 0.08;
    securityCamHead.rotation.y = camYaw;
    camBeamMat.opacity = (0.04 * lightProgress + 0.15 * camFocus) * (1 - sunriseMix * 0.75);
    camBeamMesh.visible = camBeamMat.opacity > 0.005;

    // 6. Silver Power Tank Cable Yellow Pulse (Screen 4: scroll ~0.58..0.88 or while lit)
    const tankFocus =
      smooth01((clampedScroll - 0.56) / 0.12) *
      (1 - smooth01((clampedScroll - 0.85) / 0.12));
    const pulseActive = Math.max(tankFocus, lightProgress * 0.35);
    if (pulseActive > 0.02) {
      const cableU = reducedMotion ? 0.55 : (elapsed * 0.72) % 1;
      cableCurve.getPointAt(cableU, _cablePt);
      cablePulseOrb.position.copy(_cablePt);
      cablePulseLight.position.copy(_cablePt);
      cablePulseMat.opacity = pulseActive * 0.95;
      cablePulseLight.intensity = pulseActive * 1.9;
      cableMat.emissiveIntensity = 0.25 * tankFocus;
    } else {
      cablePulseMat.opacity = 0;
      cablePulseLight.intensity = 0;
      cableMat.emissiveIntensity = 0;
    }

    // 7. Solar Floodlight subtle night security standby vs sunrise gleam
    const floodActive = lightProgress * (1 - sunriseMix * 0.85);
    floodEmitterMat.emissiveIntensity = 0.18 + floodActive * 1.4;
    solarFloodSpot.intensity = floodActive * 2.2;

    return { sunriseMix };
  }

  function dispose() {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else if (obj.material) {
          obj.material.dispose();
        }
      }
    });
    texturesToDispose.forEach((t) => t.dispose());
  }

  return {
    scene,
    camera,
    update,
    dispose,
  };
}
