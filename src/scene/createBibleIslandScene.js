import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { LANDMARKS, OVERVIEW_CAMERA, VIRTUE_LANTERNS, TV_SCREEN_SLIDES } from '../data/bibleWorldData';

const SKY_PRESETS = {
  day: {
    top: new THREE.Color('#47b2f5'),
    mid: new THREE.Color('#96ddff'),
    bottom: new THREE.Color('#fff4d9'),
    fog: new THREE.Color('#cdeeff'),
    sunColor: new THREE.Color('#fff4d6'),
    sunIntensity: 2.1,
    sunPos: new THREE.Vector3(14, 22, 14),
    hemiSky: new THREE.Color('#b6e8ff'),
    hemiGround: new THREE.Color('#8ec96a'),
    hemiIntensity: 1.05,
    ambientIntensity: 0.42,
    exposure: 1.08,
    starOpacity: 0.0,
    cloudColor: new THREE.Color('#ffffff'),
    glowFactor: 0.55,
  },
  sunset: {
    top: new THREE.Color('#5a58b5'),
    mid: new THREE.Color('#ef8e7d'),
    bottom: new THREE.Color('#ffda9c'),
    fog: new THREE.Color('#f7c5a1'),
    sunColor: new THREE.Color('#ffc47e'),
    sunIntensity: 1.95,
    sunPos: new THREE.Vector3(-18, 9, 10),
    hemiSky: new THREE.Color('#ffd0b3'),
    hemiGround: new THREE.Color('#7a6b6e'),
    hemiIntensity: 0.85,
    ambientIntensity: 0.36,
    exposure: 1.04,
    starOpacity: 0.25,
    cloudColor: new THREE.Color('#ffe1cc'),
    glowFactor: 1.2,
  },
  night: {
    top: new THREE.Color('#131b42'),
    mid: new THREE.Color('#27326b'),
    bottom: new THREE.Color('#495094'),
    fog: new THREE.Color('#242f61'),
    sunColor: new THREE.Color('#cddcff'),
    sunIntensity: 1.05,
    sunPos: new THREE.Vector3(11, 18, -10),
    hemiSky: new THREE.Color('#5d74c7'),
    hemiGround: new THREE.Color('#233246'),
    hemiIntensity: 0.72,
    ambientIntensity: 0.28,
    exposure: 1.12,
    starOpacity: 0.95,
    cloudColor: new THREE.Color('#6f7cae'),
    glowFactor: 2.35,
  },
};

function makeMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.68,
    metalness: opts.metalness ?? 0.04,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    flatShading: opts.flatShading ?? false,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide,
  });
}

function addShadow(obj, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
  return obj;
}

function createSkyDome() {
  const geo = new THREE.SphereGeometry(95, 32, 24);
  const uniforms = {
    topColor: { value: SKY_PRESETS.day.top.clone() },
    midColor: { value: SKY_PRESETS.day.mid.clone() },
    bottomColor: { value: SKY_PRESETS.day.bottom.clone() },
  };
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms,
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition).y;
        float t1 = smoothstep(-0.22, 0.16, h);
        float t2 = smoothstep(0.08, 0.78, h);
        vec3 col = mix(bottomColor, midColor, t1);
        col = mix(col, topColor, t2);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return { mesh: new THREE.Mesh(geo, mat), uniforms };
}

function createTvScreenCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  function draw(t) {
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#3ab0ff');
    grad.addColorStop(0.65, '#8ee3ff');
    grad.addColorStop(1, '#78cf69');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle animated sunburst
    ctx.save();
    ctx.translate(256, 175);
    ctx.rotate(t * 0.25);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-28, -320);
      ctx.lineTo(28, -320);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Rainbow arc
    const colors = ['#ff5f7e', '#ff9f43', '#ffd93d', '#4cd964', '#38bdf8'];
    colors.forEach((c, idx) => {
      ctx.beginPath();
      ctx.arc(256, 232, 130 - idx * 14, Math.PI, 0, false);
      ctx.strokeStyle = c;
      ctx.lineWidth = 12;
      ctx.stroke();
    });

    // Floating stars
    for (let i = 0; i < 6; i++) {
      const sx = 64 + i * 76;
      const sy = 56 + Math.sin(t * 2 + i * 1.4) * 10;
      ctx.fillStyle = '#fff59d';
      ctx.beginPath();
      ctx.arc(sx, sy, 5 + (i % 2) * 2, 0, Math.PI * 2);
      ctx.fill();
    }

    const slideIdx = Math.floor(t / 3.6) % TV_SCREEN_SLIDES.length;
    const slide = TV_SCREEN_SLIDES[slideIdx];

    // Center badge
    ctx.fillStyle = 'rgba(255,255,255,0.93)';
    ctx.beginPath();
    ctx.roundRect(40, 124, 432, 130, 28);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#ff6f8c';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#1e3a5f';
    ctx.font = 'bold 38px Fredoka, Arial, sans-serif';
    ctx.fillText(slide.title, 256, 180);

    ctx.fillStyle = '#e04f6e';
    ctx.font = 'bold 32px Fredoka, Arial, sans-serif';
    ctx.fillText(slide.subtitle, 256, 224);

    // Bottom pill
    const pulse = 1 + Math.sin(t * 3.5) * 0.04;
    ctx.save();
    ctx.translate(256, 294);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffcf40';
    ctx.beginPath();
    ctx.roundRect(-142, -21, 284, 42, 21);
    ctx.fill();
    ctx.fillStyle = '#4f2c00';
    ctx.font = 'bold 20px Nunito, Arial, sans-serif';
    ctx.fillText(slide.pill, 0, 7);
    ctx.restore();

    texture.needsUpdate = true;
  }

  draw(0);
  return { texture, draw };
}

function createBiblePageTexture(side = 'left') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fff9ec';
  ctx.fillRect(0, 0, 256, 320);

  // Soft page edge shading
  const edge = ctx.createLinearGradient(side === 'left' ? 200 : 0, 0, side === 'left' ? 256 : 56, 0);
  edge.addColorStop(0, 'rgba(180,145,95,0)');
  edge.addColorStop(1, 'rgba(180,145,95,0.22)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, 256, 320);

  // Decorative border
  ctx.strokeStyle = '#f2c15a';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 220, 284);

  if (side === 'left') {
    // Glowing golden heart & cross icon
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(128, 118, 52, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e69a28';
    ctx.fillRect(118, 76, 20, 82);
    ctx.fillRect(92, 102, 72, 20);

    ctx.fillStyle = '#7c5328';
    ctx.font = 'bold 22px Fredoka, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('God’s Word', 128, 208);
    ctx.fillStyle = '#a87d4c';
    ctx.font = 'bold 16px Nunito, Arial, sans-serif';
    ctx.fillText('Shines Bright', 128, 236);

    // Decorative stars
    ctx.fillStyle = '#fbbf24';
    ctx.font = '20px Arial';
    ctx.fillText('✦   ✦   ✦', 128, 272);
  } else {
    ctx.fillStyle = '#e17a2f';
    ctx.font = 'bold 21px Fredoka, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Psalm 119:105', 128, 66);

    ctx.fillStyle = '#735334';
    ctx.font = 'bold 18px Nunito, Arial, sans-serif';
    const lines = ['Your word is', 'a lamp for', 'my feet, a', 'light on', 'my path.'];
    lines.forEach((line, idx) => {
      ctx.fillText(line, 128, 118 + idx * 30);
    });

    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(58, 268, 140, 5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCuteFaceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f8cfa9';
  ctx.fillRect(0, 0, 256, 256);

  // Rosy cheeks
  ctx.fillStyle = 'rgba(244, 114, 132, 0.35)';
  ctx.beginPath();
  ctx.arc(82, 148, 18, 0, Math.PI * 2);
  ctx.arc(174, 148, 18, 0, Math.PI * 2);
  ctx.fill();

  // Happy eyes
  ctx.fillStyle = '#2d2320';
  ctx.beginPath();
  ctx.arc(98, 122, 11, 0, Math.PI * 2);
  ctx.arc(158, 122, 11, 0, Math.PI * 2);
  ctx.fill();

  // Eye sparkles
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(102, 117, 4, 0, Math.PI * 2);
  ctx.arc(162, 117, 4, 0, Math.PI * 2);
  ctx.fill();

  // Cheerful smile
  ctx.strokeStyle = '#6c3b2a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(128, 138, 26, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSheep(scale = 1) {
  const g = new THREE.Group();
  const wool = makeMat('#fffcf5', { roughness: 0.9 });
  const skin = makeMat('#423937', { roughness: 0.78 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), wool);
  body.scale.set(1.2, 0.9, 0.9);
  body.position.y = 0.45;
  g.add(body);

  // Fluffy bumps
  [
    [0.24, 0.62, 0.2],
    [-0.22, 0.62, -0.18],
    [0.0, 0.72, 0.05],
    [-0.26, 0.56, 0.22],
  ].forEach(([x, y, z]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), wool);
    puff.position.set(x, y, z);
    g.add(puff);
  });

  const head = new THREE.Group();
  head.position.set(0.52, 0.58, 0);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 12), skin);
  face.scale.set(1.1, 0.95, 0.9);
  head.add(face);
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), wool);
  hat.position.set(-0.04, 0.16, 0);
  head.add(hat);

  const earGeo = new THREE.SphereGeometry(0.08, 8, 8);
  earGeo.scale(0.6, 1.3, 0.6);
  const earL = new THREE.Mesh(earGeo, skin);
  earL.position.set(-0.04, 0.06, 0.2);
  earL.rotation.x = 0.7;
  const earR = earL.clone();
  earR.position.z = -0.2;
  earR.rotation.x = -0.7;
  head.add(earL, earR);

  // Little eyes
  const eyeMat = makeMat('#ffffff', { roughness: 0.2 });
  const pupilMat = makeMat('#111111', { roughness: 0.2 });
  [-0.08, 0.08].forEach((ez) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeMat);
    eye.position.set(0.2, 0.04, ez);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), pupilMat);
    pupil.position.set(0.23, 0.04, ez);
    head.add(eye, pupil);
  });
  g.add(head);
  g.userData.head = head;

  // 4 little legs
  const legGeo = new THREE.CylinderGeometry(0.06, 0.05, 0.34, 8);
  [
    [0.24, 0.17, 0.18],
    [0.24, 0.17, -0.18],
    [-0.24, 0.17, 0.18],
    [-0.24, 0.17, -0.18],
  ].forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, skin);
    leg.position.set(x, y, z);
    g.add(leg);
  });

  g.scale.setScalar(scale);
  return addShadow(g);
}

function createStylizedTree(height = 1.6, foliageColor = '#4dbd66', trunkColor = '#93623e') {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.2, height * 0.55, 8),
    makeMat(trunkColor, { roughness: 0.85 })
  );
  trunk.position.y = height * 0.27;
  g.add(trunk);

  const fMat = makeMat(foliageColor, { roughness: 0.72 });
  const c1 = new THREE.Mesh(new THREE.SphereGeometry(height * 0.38, 12, 12), fMat);
  c1.position.y = height * 0.72;
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(height * 0.28, 12, 12), fMat);
  c2.position.set(height * 0.24, height * 0.62, height * 0.08);
  const c3 = new THREE.Mesh(new THREE.SphereGeometry(height * 0.26, 12, 12), fMat);
  c3.position.set(-height * 0.22, height * 0.64, -height * 0.12);
  g.add(c1, c2, c3);
  return addShadow(g);
}

function createFlower(color = '#ff8fab', pos = [0, 0, 0]) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.22, 5),
    makeMat('#3c9e4e', { roughness: 0.8 })
  );
  stem.position.y = 0.11;
  g.add(stem);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), makeMat(color, { roughness: 0.55 }));
  head.scale.y = 0.55;
  head.position.y = 0.22;
  g.add(head);

  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 7, 7),
    makeMat('#ffd54f', { roughness: 0.45 })
  );
  center.position.y = 0.25;
  g.add(center);

  g.position.set(...pos);
  return g;
}

function createCloud(scale = 1) {
  const g = new THREE.Group();
  const mat = makeMat('#ffffff', { roughness: 0.9, transparent: true, opacity: 0.94 });
  const parts = [
    [0, 0, 0, 1.05],
    [0.85, -0.1, 0.1, 0.78],
    [-0.88, -0.14, -0.08, 0.82],
    [0.38, 0.42, -0.1, 0.68],
    [-0.36, 0.34, 0.12, 0.62],
  ];
  parts.forEach(([x, y, z, r]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat);
    p.scale.y = 0.74;
    p.position.set(x, y, z);
    g.add(p);
  });
  g.scale.setScalar(scale);
  return { group: g, mat };
}

function createChloe() {
  const g = new THREE.Group();
  // Cute wooden-doll / toy-box character
  const dressMat = makeMat('#ff6f7d', { roughness: 0.55 });
  const skinMat = makeMat('#f8cfa9', { roughness: 0.6 });
  const hairMat = makeMat('#5a3927', { roughness: 0.7 });
  const bowMat = makeMat('#ffcf3d', { roughness: 0.42 });

  // Shoes
  const shoeMat = makeMat('#ffffff', { roughness: 0.5 });
  [-0.14, 0.14].forEach((x) => {
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), shoeMat);
    shoe.scale.set(0.9, 0.6, 1.3);
    shoe.position.set(x, 0.08, 0.04);
    g.add(shoe);
  });

  // Dress / torso
  const dress = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.86, 16), dressMat);
  dress.position.y = 0.55;
  g.add(dress);

  // Little white collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 18), makeMat('#fff9f0'));
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.94;
  g.add(collar);

  // Arms
  const armGeo = new THREE.CapsuleGeometry(0.068, 0.28, 6, 10);
  const armL = new THREE.Mesh(armGeo, skinMat);
  armL.position.set(-0.32, 0.82, 0.05);
  armL.rotation.z = 0.55;
  g.add(armL);

  const armRPivot = new THREE.Group();
  armRPivot.position.set(0.24, 0.9, 0.02);
  const armR = new THREE.Mesh(armGeo, skinMat);
  armR.position.set(0.12, 0.12, 0.06);
  armR.rotation.z = -0.65;
  armRPivot.add(armR);
  g.add(armRPivot);
  g.userData.waveArm = armRPivot;

  // Head with smiling face texture
  const faceTex = createCuteFaceTexture();
  const headMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.55,
    metalness: 0.02,
  });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 20), headMat);
  head.position.y = 1.26;
  head.rotation.y = -Math.PI / 2;
  g.add(head);

  // Hair bob cap
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.position.set(0, 1.3, -0.04);
  hairCap.rotation.x = -0.25;
  g.add(hairCap);

  // Side puffs
  [-0.28, 0.28].forEach((hx) => {
    const sideHair = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), hairMat);
    sideHair.position.set(hx, 1.18, -0.08);
    g.add(sideHair);
  });

  // Yellow bow on top
  const bowL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), bowMat);
  bowL.scale.set(1.2, 0.8, 0.6);
  bowL.position.set(0.13, 1.56, 0.1);
  bowL.rotation.z = 0.3;
  const bowR = bowL.clone();
  bowR.position.x = 0.27;
  bowR.rotation.z = -0.3;
  g.add(bowL, bowR);

  return addShadow(g);
}

export function createBibleIslandScene(container, callbacks = {}) {
  const { onSelectLandmark, onHoverLandmark, onUpdateLabels } = callbacks;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(SKY_PRESETS.day.fog.getHex(), 32, 86);

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 180);
  camera.position.set(...OVERVIEW_CAMERA.position);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = SKY_PRESETS.day.exposure;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...OVERVIEW_CAMERA.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.minDistance = 7.5;
  controls.maxDistance = 48;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minPolarAngle = Math.PI * 0.16;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.28;

  // Cancel camera fly-to when user manually interacts
  let cameraTransition = null;
  let userDragged = false;
  controls.addEventListener('start', () => {
    cameraTransition = null;
    userDragged = true;
    controls.autoRotate = false;
  });

  // --- SKY & CELESTIAL ---
  const sky = createSkyDome();
  scene.add(sky.mesh);

  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 24, 24),
    new THREE.MeshBasicMaterial({ color: '#fff3be' })
  );
  sunOrb.position.set(22, 24, -26);
  scene.add(sunOrb);

  const moonGroup = new THREE.Group();
  const moonSphere = new THREE.Mesh(
    new THREE.SphereGeometry(2.3, 22, 22),
    new THREE.MeshBasicMaterial({ color: '#eef4ff' })
  );
  moonGroup.add(moonSphere);
  moonGroup.position.set(-22, 22, -28);
  moonGroup.visible = false;
  scene.add(moonGroup);

  // Twinkling stars
  const starCount = 260;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 52 + Math.random() * 24;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.46;
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.cos(phi) + 4;
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: '#fff9d6',
    size: 0.72,
    transparent: true,
    opacity: 0,
    sizeAttenuation: true,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // --- LIGHTING ---
  const ambientLight = new THREE.AmbientLight('#ffffff', SKY_PRESETS.day.ambientIntensity);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(
    SKY_PRESETS.day.hemiSky,
    SKY_PRESETS.day.hemiGround,
    SKY_PRESETS.day.hemiIntensity
  );
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(SKY_PRESETS.day.sunColor, SKY_PRESETS.day.sunIntensity);
  sunLight.position.copy(SKY_PRESETS.day.sunPos);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 85;
  sunLight.shadow.camera.left = -28;
  sunLight.shadow.camera.right = 28;
  sunLight.shadow.camera.top = 20;
  sunLight.shadow.camera.bottom = -20;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.03;
  scene.add(sunLight);

  // --- FLOATING ISLAND BASE ---
  const islandGroup = new THREE.Group();
  scene.add(islandGroup);

  // Lush grassy top surface
  const grassMat = makeMat('#76cf5c', { roughness: 0.82 });
  const grassRim = new THREE.Mesh(new THREE.CylinderGeometry(11.3, 10.6, 1.1, 40), grassMat);
  grassRim.position.y = -0.1;
  islandGroup.add(addShadow(grassRim, false, true));

  // Soft mound center
  const centerMound = new THREE.Mesh(new THREE.SphereGeometry(5.2, 28, 16), makeMat('#82d965', { roughness: 0.82 }));
  centerMound.scale.set(1.15, 0.22, 1.0);
  centerMound.position.set(0.2, 0.06, -0.4);
  islandGroup.add(addShadow(centerMound, false, true));

  // Shepherd hill mound
  const hillMound = new THREE.Mesh(new THREE.SphereGeometry(3.8, 24, 14), makeMat('#89de6b', { roughness: 0.85 }));
  hillMound.scale.set(1.15, 0.34, 1.05);
  hillMound.position.set(-4.2, 0.0, -4.4);
  islandGroup.add(addShadow(hillMound, false, true));

  // Tapered sandstone/rock island underside layers
  const soilTop = new THREE.Mesh(
    new THREE.CylinderGeometry(10.5, 8.6, 1.5, 32),
    makeMat('#b88154', { roughness: 0.9, flatShading: true })
  );
  soilTop.position.y = -1.3;
  islandGroup.add(addShadow(soilTop));

  const rockMid = new THREE.Mesh(
    new THREE.CylinderGeometry(8.5, 5.1, 2.5, 16),
    makeMat('#9c6e4b', { roughness: 0.92, flatShading: true })
  );
  rockMid.position.y = -3.1;
  islandGroup.add(addShadow(rockMid));

  const rockTip = new THREE.Mesh(
    new THREE.ConeGeometry(5.0, 3.6, 12),
    makeMat('#7c5a44', { roughness: 0.95, flatShading: true })
  );
  rockTip.rotation.x = Math.PI;
  rockTip.position.y = -6.0;
  islandGroup.add(addShadow(rockTip));

  // Little hanging floating pebbles under the island
  [
    [-6.2, -4.8, 3.4, 0.65],
    [6.5, -5.2, 1.8, 0.55],
    [1.2, -7.2, -4.2, 0.48],
    [-2.5, -6.5, -5.8, 0.42],
  ].forEach(([x, y, z, r]) => {
    const pebble = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r, 0),
      makeMat('#997050', { roughness: 0.92, flatShading: true })
    );
    pebble.position.set(x, y, z);
    islandGroup.add(pebble);
  });

  // Stepping stone paths connecting the center to landmarks
  const stoneMat = makeMat('#f2e3c6', { roughness: 0.85 });
  const pathPoints = [
    // Center to TV
    [1.1, 0.5, 1.2], [1.9, 0.48, 2.1], [2.7, 0.46, 2.9], [3.5, 0.46, 3.5],
    // Center to Tree
    [1.4, 0.5, -1.0], [2.4, 0.5, -1.5], [3.4, 0.5, -2.0],
    // Center to Harp Hill
    [-1.4, 0.52, -1.6], [-2.2, 0.6, -2.5], [-3.0, 0.68, -3.2],
    // Center to Ark cove
    [-1.5, 0.48, 0.9], [-2.4, 0.47, 1.4], [-3.2, 0.46, 1.9],
  ];
  pathPoints.forEach(([x, y, z], i) => {
    const stone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42 - (i % 3) * 0.05, 0.46, 0.14, 10),
      stoneMat
    );
    stone.position.set(x, y, z);
    stone.rotation.y = i * 0.7;
    islandGroup.add(addShadow(stone, false, true));
  });

  // Decorative framing trees & shrubs around outer rim
  [
    [8.2, 0.42, -5.2, 1.9, '#48ba67'],
    [9.2, 0.42, 0.4, 1.5, '#5cc969'],
    [-8.6, 0.42, -3.8, 1.75, '#4bb961'],
    [-1.8, 0.42, -8.5, 2.0, '#3da85b'],
    [1.8, 0.42, -8.8, 1.65, '#5ac664'],
    [7.8, 0.42, 6.2, 1.35, '#4dbd66'],
    [-8.2, 0.42, 6.2, 1.45, '#5bc86b'],
    [-0.5, 0.42, 8.6, 1.25, '#48b865'],
  ].forEach(([x, y, z, h, c]) => {
    const t = createStylizedTree(h, c);
    t.position.set(x, y, z);
    islandGroup.add(t);
  });

  // Scatter cheerful wildflowers
  const flowerColors = ['#ff8fab', '#ffd54f', '#ffffff', '#c084fc', '#ff9f43'];
  for (let i = 0; i < 28; i++) {
    const angle = (i / 28) * Math.PI * 2 + (i % 3) * 0.18;
    const rad = 3.2 + (i % 5) * 1.42;
    const fx = Math.cos(angle) * rad;
    const fz = Math.sin(angle) * rad;
    // Skip pond area
    if (fx < -3.2 && fz > -0.2 && fz < 5.0) continue;
    const fy = fx < -2.2 && fz < -2.2 ? 0.68 : 0.44;
    islandGroup.add(createFlower(flowerColors[i % flowerColors.length], [fx, fy, fz]));
  }

  // --- INTERACTIVE LANDMARKS REGISTRY ---
  const interactiveGroups = {};
  const interactiveMeshes = [];

  function registerLandmark(id, group) {
    group.userData.landmarkId = id;
    group.userData.baseScale = 1;
    group.userData.targetScale = 1;
    group.traverse((child) => {
      if (child.isMesh) {
        child.userData.landmarkId = id;
        interactiveMeshes.push(child);
      }
    });
    interactiveGroups[id] = group;
    islandGroup.add(group);
  }

  // === 1. NOAH'S ARK & RAINBOW COVE ===
  const arkGroup = new THREE.Group();
  arkGroup.position.set(-5.8, 0.46, 2.2);

  // Turquoise cove water pool
  const waterMat = makeMat('#38b6dc', {
    roughness: 0.18,
    metalness: 0.12,
    transparent: true,
    opacity: 0.88,
  });
  const pond = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.3, 0.16, 30), waterMat);
  pond.position.y = 0.02;
  arkGroup.add(pond);

  // Sandy shore rim
  const sandRim = new THREE.Mesh(
    new THREE.TorusGeometry(3.38, 0.28, 10, 32),
    makeMat('#f5d79c', { roughness: 0.88 })
  );
  sandRim.rotation.x = Math.PI / 2;
  sandRim.position.y = 0.04;
  arkGroup.add(addShadow(sandRim, false, true));

  // Animated water ripple ring
  const rippleMat = new THREE.MeshBasicMaterial({
    color: '#d9f6ff',
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
  });
  const ripple = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.92, 28), rippleMat);
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.y = 0.12;
  arkGroup.add(ripple);

  // Floating Ark vessel
  const arkBoat = new THREE.Group();
  arkBoat.position.set(-0.15, 0.35, 0.15);
  arkBoat.rotation.y = 0.42;

  const hullMat = makeMat('#9c5f32', { roughness: 0.72 });
  const hullDarkMat = makeMat('#7a4520', { roughness: 0.78 });
  const roofMat = makeMat('#d17f3a', { roughness: 0.68 });
  const windowGlowMat = makeMat('#ffe484', {
    emissive: '#ffbc3b',
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });

  // Main rounded wooden hull
  const hullBody = new THREE.Mesh(new RoundedBoxGeometry(3.4, 1.15, 1.75, 4, 0.32), hullMat);
  hullBody.position.y = 0.48;
  arkBoat.add(hullBody);

  // Curved bow & stern accents
  [-1.55, 1.55].forEach((bx) => {
    const end = new THREE.Mesh(new RoundedBoxGeometry(0.65, 1.25, 1.55, 3, 0.28), hullDarkMat);
    end.position.set(bx, 0.72, 0);
    end.rotation.z = bx < 0 ? 0.32 : -0.32;
    arkBoat.add(end);
  });

  // Deck plank trim
  const deck = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.18, 1.82, 3, 0.08), hullDarkMat);
  deck.position.y = 1.02;
  arkBoat.add(deck);

  // Cozy cabin house
  const cabin = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.96, 1.32, 3, 0.12), makeMat('#c9864e', { roughness: 0.72 }));
  cabin.position.y = 1.52;
  arkBoat.add(cabin);

  // Pitched roof
  const roofL = new THREE.Mesh(new RoundedBoxGeometry(2.45, 0.16, 0.96, 2, 0.06), roofMat);
  roofL.position.set(0, 2.12, 0.36);
  roofL.rotation.x = 0.42;
  const roofR = roofL.clone();
  roofR.position.z = -0.36;
  roofR.rotation.x = -0.42;
  arkBoat.add(roofL, roofR);

  // Glowing porthole windows on both sides
  [-0.6, 0, 0.6].forEach((wx) => {
    [0.68, -0.68].forEach((wz) => {
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 16), hullDarkMat);
      frame.position.set(wx, 1.56, wz);
      const glass = new THREE.Mesh(new THREE.CircleGeometry(0.14, 14), windowGlowMat);
      glass.position.set(wx, 1.56, wz + (wz > 0 ? 0.01 : -0.01));
      if (wz < 0) glass.rotation.y = Math.PI;
      arkBoat.add(frame, glass);
    });
  });

  // Cute giraffe peeking out of the ark roof!
  const giraffe = new THREE.Group();
  giraffe.position.set(0.75, 2.02, 0.0);
  const gMat = makeMat('#f2b646', { roughness: 0.65 });
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.78, 10), gMat);
  neck.position.y = 0.34;
  neck.rotation.z = -0.18;
  giraffe.add(neck);
  const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), gMat);
  gHead.scale.set(1.3, 0.85, 0.85);
  gHead.position.set(0.12, 0.76, 0);
  giraffe.add(gHead);
  const spotMat = makeMat('#7f4922', { roughness: 0.8 });
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), makeMat('#f9d68b'));
  snout.position.set(0.28, 0.72, 0);
  giraffe.add(snout);
  [-0.06, 0.06].forEach((hz) => {
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 6), spotMat);
    horn.position.set(0.06, 0.9, hz);
    giraffe.add(horn);
  });
  arkBoat.add(giraffe);

  arkGroup.add(addShadow(arkBoat));

  // Orbiting little white dove with olive leaf
  const dovePivot = new THREE.Group();
  dovePivot.position.set(0, 3.6, 0);
  const dove = new THREE.Group();
  dove.position.set(2.1, 0, 0);
  const doveMat = makeMat('#ffffff', { roughness: 0.45 });
  const dBody = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), doveMat);
  dBody.scale.set(1.0, 0.82, 1.35);
  dove.add(dBody);
  const wingGeo = new THREE.BoxGeometry(0.42, 0.04, 0.22);
  const wingL = new THREE.Mesh(wingGeo, doveMat);
  wingL.position.set(0.22, 0.05, 0);
  const wingR = new THREE.Mesh(wingGeo, doveMat);
  wingR.position.set(-0.22, 0.05, 0);
  dove.add(wingL, wingR);
  // Little green olive twig
  const twig = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), makeMat('#38b000'));
  twig.position.set(0, -0.02, 0.28);
  dove.add(twig);
  dovePivot.add(dove);
  arkGroup.add(dovePivot);

  // Cute 3D Rainbow arching gracefully over the ark!
  const rainbowColors = ['#ff595e', '#ff924c', '#ffca3a', '#4cc95e', '#38a3f1', '#9b5de5'];
  const rainbowGroup = new THREE.Group();
  rainbowGroup.position.set(-0.2, 0.15, -0.4);
  rainbowGroup.rotation.y = 0.55;
  rainbowColors.forEach((col, i) => {
    const r = 3.85 - i * 0.2;
    const mat = makeMat(col, {
      roughness: 0.35,
      emissive: col,
      emissiveIntensity: 0.32,
      transparent: true,
      opacity: 0.86,
    });
    const arc = new THREE.Mesh(new THREE.TorusGeometry(r, 0.105, 10, 48, Math.PI), mat);
    rainbowGroup.add(arc);
  });
  arkGroup.add(rainbowGroup);

  registerLandmark('ark', arkGroup);

  // === 2. GOLDEN STORY BIBLE & CHLOE ===
  const bibleGroup = new THREE.Group();
  bibleGroup.position.set(0, 0.82, -0.4);

  // Warm stone platform plaza
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(2.65, 2.9, 0.32, 28),
    makeMat('#f7edd6', { roughness: 0.78 })
  );
  plaza.position.y = 0.12;
  bibleGroup.add(addShadow(plaza, false, true));

  const goldRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.58, 0.08, 10, 36),
    makeMat('#f5b82e', { roughness: 0.35, metalness: 0.55 })
  );
  goldRing.rotation.x = Math.PI / 2;
  goldRing.position.y = 0.29;
  bibleGroup.add(goldRing);

  // Carved wooden lectern
  const lecternBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.82, 0.34, 16),
    makeMat('#9c6334', { roughness: 0.72 })
  );
  lecternBase.position.y = 0.42;
  const lecternPillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.38, 1.35, 14),
    makeMat('#b0723c', { roughness: 0.7 })
  );
  lecternPillar.position.y = 1.16;
  bibleGroup.add(addShadow(lecternBase), addShadow(lecternPillar));

  // Open glowing Story Bible
  const bookPivot = new THREE.Group();
  bookPivot.position.set(0, 2.02, 0);
  bookPivot.rotation.x = 0.46;

  const coverMat = makeMat('#8d2e28', { roughness: 0.55 });
  const spine = new THREE.Mesh(new RoundedBoxGeometry(0.45, 0.22, 2.15, 2, 0.06), makeMat('#f2b632', { metalness: 0.5, roughness: 0.3 }));
  bookPivot.add(spine);

  const leftCover = new THREE.Mesh(new RoundedBoxGeometry(1.45, 0.12, 2.12, 2, 0.04), coverMat);
  leftCover.position.set(-0.8, 0.08, 0);
  leftCover.rotation.z = -0.14;
  const rightCover = new THREE.Mesh(new RoundedBoxGeometry(1.45, 0.12, 2.12, 2, 0.04), coverMat);
  rightCover.position.set(0.8, 0.08, 0);
  rightCover.rotation.z = 0.14;
  bookPivot.add(leftCover, rightCover);

  const leftPageTex = createBiblePageTexture('left');
  const rightPageTex = createBiblePageTexture('right');
  const pageSideMat = makeMat('#f7eed6', { roughness: 0.78 });
  const leftPage = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.18, 1.92),
    [pageSideMat, pageSideMat, new THREE.MeshStandardMaterial({ map: leftPageTex, roughness: 0.65 }), pageSideMat, pageSideMat, pageSideMat]
  );
  leftPage.position.set(-0.75, 0.2, 0);
  leftPage.rotation.z = -0.16;

  const rightPage = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.18, 1.92),
    [pageSideMat, pageSideMat, new THREE.MeshStandardMaterial({ map: rightPageTex, roughness: 0.65 }), pageSideMat, pageSideMat, pageSideMat]
  );
  rightPage.position.set(0.75, 0.2, 0);
  rightPage.rotation.z = 0.16;
  bookPivot.add(leftPage, rightPage);

  // Golden bookmark ribbon
  const ribbon = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.04, 1.1),
    makeMat('#f7c948', { emissive: '#f59e0b', emissiveIntensity: 0.25, roughness: 0.4 })
  );
  ribbon.position.set(0, 0.18, 1.25);
  ribbon.rotation.x = 0.48;
  bookPivot.add(ribbon);

  bibleGroup.add(addShadow(bookPivot));

  // Warm bible glow light
  const bibleGlow = new THREE.PointLight('#ffd66b', 1.4, 8.5);
  bibleGlow.position.set(0, 2.8, 0.6);
  bibleGroup.add(bibleGlow);

  // Meet Chloe waving next to the Story Bible!
  const chloe = createChloe();
  chloe.position.set(1.55, 0.28, 0.85);
  chloe.rotation.y = -0.35;
  bibleGroup.add(chloe);

  // Soft rising golden sparkle stars above the Bible
  const bibleSparkles = [];
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.09, 0),
      makeMat('#ffe57f', { emissive: '#ffbe0b', emissiveIntensity: 1.0, roughness: 0.2 })
    );
    sp.userData.phase = (i / 8) * Math.PI * 2;
    sp.userData.radius = 0.65 + (i % 3) * 0.35;
    sp.userData.speed = 0.6 + (i % 4) * 0.15;
    bibleGroup.add(sp);
    bibleSparkles.push(sp);
  }

  registerLandmark('bible', bibleGroup);

  // === 3. VIRTUE & PRAYER TREE ===
  const treeGroup = new THREE.Group();
  treeGroup.position.set(4.8, 0.48, -2.5);

  const bigTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.72, 3.0, 12),
    makeMat('#8f5a34', { roughness: 0.86 })
  );
  bigTrunk.position.y = 1.45;
  treeGroup.add(addShadow(bigTrunk));

  // Cozy root mound
  const rootMound = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 16, 10),
    makeMat('#63c155', { roughness: 0.86 })
  );
  rootMound.scale.set(1, 0.32, 1);
  rootMound.position.y = 0.08;
  treeGroup.add(addShadow(rootMound, false, true));

  // Lush layered foliage canopy
  const foliageSpecs = [
    [0, 3.85, 0, 1.85, '#3cb55e'],
    [-1.25, 3.35, 0.65, 1.25, '#50c969'],
    [1.3, 3.3, 0.45, 1.28, '#46be62'],
    [0.2, 3.4, -1.2, 1.32, '#34a353'],
    [-0.4, 4.7, -0.1, 1.15, '#68d673'],
  ];
  foliageSpecs.forEach(([x, y, z, r, col]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 16), makeMat(col, { roughness: 0.76 }));
    puff.scale.y = 0.84;
    puff.position.set(x, y, z);
    treeGroup.add(addShadow(puff));
  });

  // Hanging glowing Virtue Lanterns
  const lanternObjects = {};
  const lanternAnchors = [
    [-1.65, 2.45, 1.15],
    [1.65, 2.38, 1.05],
    [-0.95, 2.25, -1.5],
    [1.35, 2.55, -1.25],
    [0.05, 2.35, 1.85],
  ];
  VIRTUE_LANTERNS.forEach((v, idx) => {
    const [lx, ly, lz] = lanternAnchors[idx];
    const pivot = new THREE.Group();
    pivot.position.set(lx, ly + 0.72, lz);

    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.72, 6),
      makeMat('#6e4a2d')
    );
    cord.position.y = -0.36;
    pivot.add(cord);

    const bulbMat = makeMat(v.color, {
      emissive: v.color,
      emissiveIntensity: 0.65,
      roughness: 0.25,
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), bulbMat);
    bulb.scale.y = 1.22;
    bulb.position.y = -0.78;
    pivot.add(bulb);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.2, 0.1, 10),
      makeMat('#5a3d28')
    );
    cap.position.y = -0.5;
    pivot.add(cap);

    const bottomCap = cap.clone();
    bottomCap.position.y = -1.06;
    pivot.add(bottomCap);

    treeGroup.add(pivot);
    lanternObjects[v.id] = { pivot, bulbMat, phase: idx * 1.2, lit: false };
  });

  const treeGlow = new THREE.PointLight('#ffe08a', 1.1, 9);
  treeGlow.position.set(0, 2.8, 0.6);
  treeGroup.add(treeGlow);

  registerLandmark('tree', treeGroup);

  // === 4. WORSHIP HILL & GOLDEN HARP ===
  const harpGroup = new THREE.Group();
  harpGroup.position.set(-4.2, 0.92, -4.4);

  // Low circular wooden stage
  const stage = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.6, 0.26, 22),
    makeMat('#dfaf72', { roughness: 0.74 })
  );
  stage.position.y = 0.06;
  harpGroup.add(addShadow(stage, false, true));

  // Ornate Golden Harp
  const harpMesh = new THREE.Group();
  harpMesh.position.set(0, 0.2, 0);
  const goldMat = makeMat('#f5bc2e', { roughness: 0.28, metalness: 0.72, emissive: '#e09f00', emissiveIntensity: 0.18 });

  const hBase = new THREE.Mesh(new RoundedBoxGeometry(1.45, 0.22, 0.56, 3, 0.08), goldMat);
  hBase.position.y = 0.11;
  harpMesh.add(hBase);

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.15, 12), goldMat);
  pillar.position.set(-0.56, 1.18, 0);
  harpMesh.add(pillar);

  const soundboard = new THREE.Mesh(new RoundedBoxGeometry(0.24, 2.0, 0.36, 3, 0.08), goldMat);
  soundboard.position.set(0.45, 1.0, 0);
  soundboard.rotation.z = 0.28;
  harpMesh.add(soundboard);

  const topArch = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.085, 10, 26, Math.PI * 0.92), goldMat);
  topArch.position.set(0.04, 2.0, 0);
  topArch.rotation.z = 0.12;
  harpMesh.add(topArch);

  // Shimmering harp strings
  const harpStrings = [];
  for (let i = 0; i < 6; i++) {
    const sx = -0.38 + i * 0.14;
    const sh = 1.98 - i * 0.15;
    const sMat = makeMat('#fff8dc', { emissive: '#ffe082', emissiveIntensity: 0.45, roughness: 0.15 });
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, sh, 6), sMat);
    str.position.set(sx, 0.2 + sh / 2, 0);
    harpMesh.add(str);
    harpStrings.push({ mesh: str, mat: sMat });
  }
  harpGroup.add(addShadow(harpMesh));

  // Two fluffy sheep grazing nearby
  const sheep1 = createSheep(0.92);
  sheep1.position.set(-1.95, 0.0, 1.25);
  sheep1.rotation.y = 0.85;
  harpGroup.add(sheep1);

  const sheep2 = createSheep(0.76);
  sheep2.position.set(1.85, -0.05, 1.1);
  sheep2.rotation.y = -2.25;
  harpGroup.add(sheep2);

  // Floating pastel music orbs
  const noteOrbs = [];
  ['#ff8fab', '#c084fc', '#38bdf8', '#fbbf24'].forEach((c, i) => {
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 1),
      makeMat(c, { emissive: c, emissiveIntensity: 0.55, roughness: 0.25 })
    );
    orb.userData.phase = i * 1.5;
    harpGroup.add(orb);
    noteOrbs.push(orb);
  });

  registerLandmark('harp', harpGroup);

  // === 5. BIBLE LEARNERS KIDS TV STAGE ===
  const tvGroup = new THREE.Group();
  tvGroup.position.set(4.6, 0.48, 4.2);
  tvGroup.rotation.y = -0.32;

  const tvFrameMat = makeMat('#ff6b81', { roughness: 0.48 });
  const tvCreamMat = makeMat('#fff7e8', { roughness: 0.6 });

  // Splayed cute wooden legs
  const legGeo = new THREE.CylinderGeometry(0.11, 0.075, 0.72, 10);
  const legMat = makeMat('#9c6334', { roughness: 0.75 });
  [
    [-0.95, 0.34, 0.38, 0.22],
    [0.95, 0.34, 0.38, -0.22],
    [-0.95, 0.34, -0.38, 0.22],
    [0.95, 0.34, -0.38, -0.22],
  ].forEach(([lx, ly, lz, rz]) => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, ly, lz);
    leg.rotation.z = rz;
    tvGroup.add(addShadow(leg));
  });

  // Main rounded TV cabinet
  const tvBody = new THREE.Mesh(new RoundedBoxGeometry(3.2, 2.05, 1.35, 5, 0.28), tvFrameMat);
  tvBody.position.y = 1.62;
  tvGroup.add(addShadow(tvBody));

  // Cream bezel
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(2.68, 1.62, 0.16, 4, 0.16), tvCreamMat);
  bezel.position.set(-0.18, 1.62, 0.66);
  tvGroup.add(bezel);

  // Live animated CanvasTexture screen
  const tvScreen = createTvScreenCanvas();
  const screenMat = new THREE.MeshStandardMaterial({
    map: tvScreen.texture,
    emissiveMap: tvScreen.texture,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.48,
    roughness: 0.22,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 1.38), screenMat);
  screenMesh.position.set(-0.18, 1.62, 0.75);
  tvGroup.add(screenMesh);

  // Rotary dials
  const dialMat = makeMat('#ffd54f', { roughness: 0.38 });
  [1.92, 1.54].forEach((dy) => {
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.1, 14), dialMat);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(1.26, dy, 0.68);
    tvGroup.add(dial);
  });

  // V-shaped rabbit-ear antennas with glowing golden balls
  [-0.36, 0.36].forEach((ax, idx) => {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8), makeMat('#f8fafc', { metalness: 0.6, roughness: 0.25 }));
    ant.position.set(ax, 2.95, 0);
    ant.rotation.z = idx === 0 ? 0.55 : -0.55;
    tvGroup.add(ant);
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 10, 10),
      makeMat('#ffd54f', { emissive: '#ffab00', emissiveIntensity: 0.7, roughness: 0.25 })
    );
    tip.position.set(idx === 0 ? -0.62 : 0.62, 3.35, 0);
    tvGroup.add(tip);
  });

  // Cozy painted wooden stump seats in front of TV
  [
    [-1.15, 0.2, 2.15, '#38bdf8'],
    [0.0, 0.2, 2.52, '#fbbf24'],
    [1.15, 0.2, 2.15, '#34d399'],
  ].forEach(([sx, sy, sz, capColor]) => {
    const stump = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.4, 0.42, 14),
      makeMat('#a36c3e', { roughness: 0.85 })
    );
    stump.position.set(sx, sy, sz);
    const cushion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.33, 0.33, 0.1, 14),
      makeMat(capColor, { roughness: 0.6 })
    );
    cushion.position.set(sx, sy + 0.22, sz);
    tvGroup.add(addShadow(stump), addShadow(cushion));
  });

  const tvGlow = new THREE.PointLight('#ff9eb5', 1.0, 7.5);
  tvGlow.position.set(-0.2, 1.7, 1.75);
  tvGroup.add(tvGlow);

  registerLandmark('tv', tvGroup);

  // --- DRIFTING CLOUDS ---
  const clouds = [];
  const cloudConfigs = [
    [-14, 7.5, -10, 1.25, 0.25],
    [15, 9.0, -12, 1.4, -0.18],
    [13, 6.8, 12, 1.05, 0.22],
    [-15, 8.2, 10, 1.15, -0.2],
    [2, 11.2, -16, 1.6, 0.15],
  ];
  cloudConfigs.forEach(([x, y, z, s, spd]) => {
    const c = createCloud(s);
    c.group.position.set(x, y, z);
    scene.add(c.group);
    clouds.push({ ...c, baseX: x, baseY: y, speed: spd, phase: x });
  });

  // --- CELEBRATION CONFETTI / SPARKLE PARTICLES ---
  const celebrationParticles = [];
  const celebColors = ['#ffd93d', '#ff6b81', '#38bdf8', '#34d399', '#c084fc', '#fb923c'];
  function triggerCelebration(landmarkId = 'bible') {
    const target = interactiveGroups[landmarkId];
    const origin = target
      ? target.position.clone().add(new THREE.Vector3(0, 2.8, 0))
      : new THREE.Vector3(0, 3.2, 0);

    for (let i = 0; i < 24; i++) {
      const col = celebColors[i % celebColors.length];
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.14, 0),
        makeMat(col, { emissive: col, emissiveIntensity: 0.7, roughness: 0.2 })
      );
      mesh.position.copy(origin);
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 2.8;
      scene.add(mesh);
      celebrationParticles.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(angle) * speed, 3.2 + Math.random() * 3.0, Math.sin(angle) * speed),
        life: 1.0,
      });
    }
  }

  // --- CASCADING WATERFALL (flows off island edge from Noah's Ark cove) ---
  const waterfallGroup = new THREE.Group();
  waterfallGroup.position.set(-9.45, 0.34, 4.95);
  waterfallGroup.rotation.y = Math.atan2(-9.45, 4.95);

  const fallMat = makeMat('#4cc9f0', {
    roughness: 0.18,
    emissive: '#38bdf8',
    emissiveIntensity: 0.2,
    transparent: true,
    opacity: 0.85,
  });
  const lipStream = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.18, 2.3, 2, 0.08), fallMat);
  lipStream.position.set(0, 0.04, -0.75);
  waterfallGroup.add(lipStream);

  const fallCurtain = new THREE.Mesh(new RoundedBoxGeometry(1.9, 6.8, 0.36, 3, 0.14), fallMat);
  fallCurtain.position.set(0, -3.28, 0.32);
  fallCurtain.rotation.x = 0.08;
  waterfallGroup.add(fallCurtain);

  // Animated falling foam droplets
  const foamDrops = [];
  const foamMat = makeMat('#e9faff', {
    roughness: 0.3,
    emissive: '#ffffff',
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.82,
  });
  for (let i = 0; i < 10; i++) {
    const drop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.65, 0.18), foamMat);
    drop.userData.x = (Math.random() - 0.5) * 1.4;
    drop.userData.speed = 2.6 + Math.random() * 1.4;
    drop.userData.offset = Math.random() * 6.4;
    waterfallGroup.add(drop);
    foamDrops.push(drop);
  }

  // Bubbling mist puffs at waterfall rim and bottom
  const mistPuffs = [];
  [
    [-0.55, 0.05, 0.35, 0.38],
    [0.0, 0.08, 0.42, 0.44],
    [0.55, 0.05, 0.32, 0.36],
    [-0.65, -6.5, 0.6, 0.72],
    [0.0, -6.65, 0.68, 0.92],
    [0.7, -6.48, 0.56, 0.7],
  ].forEach(([mx, my, mz, r], idx) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), foamMat);
    puff.position.set(mx, my, mz);
    puff.userData.baseR = r;
    puff.userData.phase = idx * 0.9;
    waterfallGroup.add(puff);
    mistPuffs.push(puff);
  });
  islandGroup.add(waterfallGroup);

  // --- GLOWING BEDTIME FIREFLIES ---
  const fireflies = [];
  const fireflyGeo = new THREE.SphereGeometry(0.065, 8, 8);
  for (let i = 0; i < 24; i++) {
    const ffMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? '#ffe66d' : '#fff3b0',
      transparent: true,
      opacity: 0,
    });
    const ff = new THREE.Mesh(fireflyGeo, ffMat);
    const angle = (i / 24) * Math.PI * 2;
    const rad = 2.4 + (i % 5) * 1.65;
    ff.userData = {
      baseX: Math.cos(angle) * rad,
      baseY: 1.4 + (i % 4) * 0.85,
      baseZ: Math.sin(angle) * rad,
      phase: i * 1.13,
      speed: 0.7 + (i % 3) * 0.32,
      mat: ffMat,
    };
    islandGroup.add(ff);
    fireflies.push(ff);
  }

  // --- FLUTTERING COLORFUL BUTTERFLIES (Day & Golden Hour) ---
  const butterflies = [];
  const bColors = ['#ff8fab', '#ffd166', '#a855f7', '#38bdf8', '#fb923c'];
  bColors.forEach((col, i) => {
    const bGroup = new THREE.Group();
    const wMat = makeMat(col, {
      roughness: 0.35,
      emissive: col,
      emissiveIntensity: 0.25,
      side: THREE.DoubleSide,
    });
    const wingGeo = new THREE.CircleGeometry(0.14, 10);
    wingGeo.scale(1.15, 0.82, 1);
    const wL = new THREE.Mesh(wingGeo, wMat);
    wL.position.x = -0.11;
    const wR = new THREE.Mesh(wingGeo, wMat);
    wR.position.x = 0.11;
    bGroup.add(wL, wR);
    bGroup.userData = {
      wL,
      wR,
      centerX: (i - 2) * 2.4,
      centerZ: i % 2 === 0 ? 1.8 : -2.1,
      radius: 1.4 + (i % 3) * 0.55,
      baseY: 2.0 + (i % 3) * 0.45,
      phase: i * 1.4,
      speed: 0.55 + (i % 3) * 0.18,
    };
    islandGroup.add(bGroup);
    butterflies.push(bGroup);
  });

  // --- ACTIVE LANDMARK GLOW HALO RING ---
  const haloMat = new THREE.MeshBasicMaterial({
    color: '#ffe066',
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const haloRing = new THREE.Mesh(new THREE.RingGeometry(2.55, 2.95, 40), haloMat);
  haloRing.rotation.x = -Math.PI / 2;
  haloRing.position.y = 0.62;
  islandGroup.add(haloRing);
  let selectedId = null;

  function setSelectedLandmark(landmarkId) {
    selectedId = landmarkId || null;
  }

  // === 6. SISTER ISLAND: NATIVITY HILL (Baby Jesus & Star of Bethlehem) ===
  const nativityIsland = new THREE.Group();
  nativityIsland.position.set(17.4, 0.5, -2.5);

  // Floating sandy/golden mini island base
  const natGrass = new THREE.Mesh(
    new THREE.CylinderGeometry(4.3, 3.9, 0.85, 28),
    makeMat('#ead3a1', { roughness: 0.88 })
  );
  natGrass.position.y = 0;
  nativityIsland.add(addShadow(natGrass, false, true));

  const natRock = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 1.9, 2.2, 14),
    makeMat('#b28257', { roughness: 0.92, flatShading: true })
  );
  natRock.position.y = -1.5;
  nativityIsland.add(addShadow(natRock));

  const natTip = new THREE.Mesh(
    new THREE.ConeGeometry(1.9, 1.8, 10),
    makeMat('#856042', { roughness: 0.95, flatShading: true })
  );
  natTip.rotation.x = Math.PI;
  natTip.position.y = -3.45;
  nativityIsland.add(addShadow(natTip));

  // Cozy wooden Bethlehem stable
  const stableMat = makeMat('#8d5832', { roughness: 0.82 });
  const stableRoofMat = makeMat('#d4a357', { roughness: 0.86 });
  [
    [-1.4, 1.25, -0.8],
    [1.4, 1.25, -0.8],
    [-1.4, 1.25, 0.8],
    [1.4, 1.25, 0.8],
  ].forEach(([px, py, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.1, 8), stableMat);
    post.position.set(px, py, pz);
    nativityIsland.add(addShadow(post));
  });
  const backWall = new THREE.Mesh(new RoundedBoxGeometry(3.1, 1.85, 0.2, 2, 0.05), makeMat('#a86e42', { roughness: 0.84 }));
  backWall.position.set(0, 1.25, -0.88);
  nativityIsland.add(addShadow(backWall));

  // Warm sloped thatched roof
  const nRoofL = new THREE.Mesh(new RoundedBoxGeometry(2.1, 0.2, 2.45, 2, 0.07), stableRoofMat);
  nRoofL.position.set(-0.92, 2.48, 0);
  nRoofL.rotation.z = 0.34;
  const nRoofR = nRoofL.clone();
  nRoofR.position.x = 0.92;
  nRoofR.rotation.z = -0.34;
  nativityIsland.add(addShadow(nRoofL), addShadow(nRoofR));

  // Glowing Wooden Manger with Swaddled Baby Jesus
  const manger = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.44, 0.72, 2, 0.08), makeMat('#9c6334', { roughness: 0.75 }));
  manger.position.set(0, 0.64, 0.12);
  const hay = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 8), makeMat('#f8d66d', { roughness: 0.88 }));
  hay.scale.set(1.25, 0.36, 0.75);
  hay.position.set(0, 0.84, 0.12);
  const swaddle = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.38, 6, 12), makeMat('#ffffff', { emissive: '#fff4c2', emissiveIntensity: 0.55, roughness: 0.45 }));
  swaddle.rotation.z = Math.PI / 2;
  swaddle.position.set(0, 0.98, 0.12);
  const babyHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), makeMat('#f6cfa8', { roughness: 0.55 }));
  babyHead.position.set(-0.28, 1.04, 0.12);
  const babyHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.032, 8, 22),
    makeMat('#ffe066', { emissive: '#ffbe0b', emissiveIntensity: 1.4, roughness: 0.2 })
  );
  babyHalo.position.set(-0.28, 1.08, 0.06);
  nativityIsland.add(addShadow(manger), hay, swaddle, babyHead, babyHalo);

  // Cute lamb resting beside the manger
  const natLamb = createSheep(0.74);
  natLamb.position.set(-1.55, 0.42, 1.25);
  natLamb.rotation.y = 0.7;
  nativityIsland.add(natLamb);

  // Mini palm tree on Nativity Hill
  const palm = new THREE.Group();
  palm.position.set(2.45, 0.42, -0.5);
  const pTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 2.3, 8), makeMat('#8b5a2b', { roughness: 0.88 }));
  pTrunk.position.y = 1.1;
  pTrunk.rotation.z = -0.14;
  palm.add(pTrunk);
  for (let i = 0; i < 5; i++) {
    const frond = new THREE.Mesh(new THREE.SphereGeometry(0.62, 8, 6), makeMat('#42a659', { roughness: 0.72 }));
    frond.scale.set(1.5, 0.18, 0.45);
    const a = (i / 5) * Math.PI * 2;
    frond.position.set(0.16 + Math.cos(a) * 0.65, 2.2, Math.sin(a) * 0.65);
    frond.rotation.y = -a;
    frond.rotation.z = -0.25;
    palm.add(frond);
  }
  nativityIsland.add(addShadow(palm));

  // Glowing Star of Bethlehem hovering high above!
  const bethlehemStar = new THREE.Group();
  bethlehemStar.position.set(0, 4.95, 0);
  const starMatCore = makeMat('#fff59d', { emissive: '#ffd166', emissiveIntensity: 1.9, roughness: 0.1 });
  const s1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), starMatCore);
  s1.scale.set(0.55, 1.65, 0.45);
  const s2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), starMatCore);
  s2.scale.set(1.65, 0.55, 0.45);
  bethlehemStar.add(s1, s2);
  nativityIsland.add(bethlehemStar);

  // Soft vertical golden light beam from the Star down to the manger
  const beamMat = new THREE.MeshBasicMaterial({
    color: '#ffe899',
    transparent: true,
    opacity: 0.18,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const starBeam = new THREE.Mesh(new THREE.ConeGeometry(1.75, 4.5, 20, 1, true), beamMat);
  starBeam.position.set(0, 2.65, 0);
  nativityIsland.add(starBeam);

  const natLight = new THREE.PointLight('#ffd970', 1.8, 10);
  natLight.position.set(0, 2.8, 0.8);
  nativityIsland.add(natLight);

  // Tiny connecting cloud puffs between main island & Nativity Hill
  [
    [11.9, 0.1, -1.2, 0.62],
    [13.1, 0.35, -1.8, 0.52],
  ].forEach(([cx, cy, cz, cs]) => {
    const stepCloud = createCloud(cs);
    stepCloud.group.position.set(cx, cy, cz);
    scene.add(stepCloud.group);
    clouds.push({ ...stepCloud, baseX: cx, baseY: cy, speed: 0.08, phase: cx });
  });

  // Register Nativity Island as interactive landmark
  nativityIsland.userData.landmarkId = 'nativity';
  nativityIsland.traverse((child) => {
    if (child.isMesh) {
      child.userData.landmarkId = 'nativity';
      interactiveMeshes.push(child);
    }
  });
  interactiveGroups['nativity'] = nativityIsland;
  scene.add(nativityIsland);

  // === 7. SISTER ISLAND: JONAH'S OCEAN COVE (Friendly Big Fish & Lighthouse) ===
  const jonahIsland = new THREE.Group();
  jonahIsland.position.set(-17.2, 0.25, -3.2);

  // Floating ocean water disc
  const jWater = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.1, 0.82, 30),
    makeMat('#2ea8df', { roughness: 0.2, metalness: 0.14, transparent: true, opacity: 0.92 })
  );
  jWater.position.y = 0;
  jonahIsland.add(jWater);

  // Rocky reef underside
  const jRock = new THREE.Mesh(
    new THREE.CylinderGeometry(4.0, 2.1, 2.0, 14),
    makeMat('#6e8296', { roughness: 0.9, flatShading: true })
  );
  jRock.position.y = -1.35;
  jonahIsland.add(addShadow(jRock));

  const jTip = new THREE.Mesh(
    new THREE.ConeGeometry(2.0, 1.85, 10),
    makeMat('#506173', { roughness: 0.95, flatShading: true })
  );
  jTip.rotation.x = Math.PI;
  jTip.position.y = -3.22;
  jonahIsland.add(addShadow(jTip));

  // Sandy shore island bump for Nineveh beach
  const jSand = new THREE.Mesh(
    new THREE.SphereGeometry(1.75, 18, 12),
    makeMat('#f7dca3', { roughness: 0.88 })
  );
  jSand.scale.set(1.25, 0.48, 1.15);
  jSand.position.set(-1.95, 0.36, -1.0);
  jonahIsland.add(addShadow(jSand, false, true));

  // Cute striped beacon lighthouse on the beach
  const lhBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 1.55, 14), makeMat('#ffffff', { roughness: 0.6 }));
  lhBase.position.set(-2.15, 1.52, -1.0);
  const lhStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.51, 0.45, 14), makeMat('#e04f6e', { roughness: 0.55 }));
  lhStripe.position.set(-2.15, 1.52, -1.0);
  const lhTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.4, 12), makeMat('#ffe066', { emissive: '#ffbe0b', emissiveIntensity: 1.25, roughness: 0.2 }));
  lhTop.position.set(-2.15, 2.48, -1.0);
  const lhRoof = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.48, 12), makeMat('#e04f6e', { roughness: 0.55 }));
  lhRoof.position.set(-2.15, 2.9, -1.0);
  jonahIsland.add(addShadow(lhBase), lhStripe, lhTop, addShadow(lhRoof));

  // Adorable smiling Blue Whale / Big Fish!
  const whale = new THREE.Group();
  whale.position.set(0.85, 0.62, 0.65);
  whale.rotation.y = -0.65;
  const wBlue = makeMat('#2b7de9', { roughness: 0.42 });
  const wBelly = makeMat('#d9f2ff', { roughness: 0.62 });

  const wBody = new THREE.Mesh(new THREE.SphereGeometry(1.18, 22, 18), wBlue);
  wBody.scale.set(1.48, 0.96, 1.0);
  whale.add(wBody);

  const wUnder = new THREE.Mesh(new THREE.SphereGeometry(1.02, 18, 12), wBelly);
  wUnder.scale.set(1.38, 0.48, 0.88);
  wUnder.position.set(0.12, -0.36, 0);
  whale.add(wUnder);

  // Tail fluke
  const tailStem = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.25, 12), wBlue);
  tailStem.rotation.z = Math.PI / 2 - 0.32;
  tailStem.position.set(-1.68, 0.32, 0);
  whale.add(tailStem);
  [-0.36, 0.36].forEach((tz) => {
    const fluke = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), wBlue);
    fluke.scale.set(1.2, 0.25, 0.82);
    fluke.position.set(-2.22, 0.66, tz);
    fluke.rotation.x = tz > 0 ? 0.28 : -0.28;
    whale.add(fluke);
  });

  // Side flippers
  [-0.95, 0.95].forEach((fz) => {
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), wBlue);
    fin.scale.set(1.1, 0.22, 0.65);
    fin.position.set(0.38, -0.24, fz);
    fin.rotation.x = fz > 0 ? 0.42 : -0.42;
    whale.add(fin);
  });

  // Happy eyes on both sides
  [-0.68, 0.68].forEach((ez) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), makeMat('#ffffff', { roughness: 0.2 }));
    eye.position.set(1.28, 0.16, ez);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), makeMat('#111827'));
    pupil.position.set(1.36, 0.16, ez + (ez > 0 ? 0.04 : -0.04));
    whale.add(eye, pupil);
  });

  // Playful animated water spout!
  const spoutDrops = [];
  for (let i = 0; i < 6; i++) {
    const drop = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 10),
      makeMat('#e0f7ff', { emissive: '#b3e5fc', emissiveIntensity: 0.35, transparent: true, opacity: 0.9 })
    );
    drop.userData.phase = (i / 6) * Math.PI * 2;
    drop.userData.side = i % 2 === 0 ? 1 : -1;
    whale.add(drop);
    spoutDrops.push(drop);
  }
  jonahIsland.add(addShadow(whale));

  // Connecting puff clouds between main island & Jonah's Cove
  [
    [-11.8, 0.0, -1.5, 0.62],
    [-13.0, 0.25, -2.2, 0.5],
  ].forEach(([cx, cy, cz, cs]) => {
    const stepCloud = createCloud(cs);
    stepCloud.group.position.set(cx, cy, cz);
    scene.add(stepCloud.group);
    clouds.push({ ...stepCloud, baseX: cx, baseY: cy, speed: -0.08, phase: cx });
  });

  // Register Jonah's Cove as interactive landmark
  jonahIsland.userData.landmarkId = 'jonah';
  jonahIsland.traverse((child) => {
    if (child.isMesh) {
      child.userData.landmarkId = 'jonah';
      interactiveMeshes.push(child);
    }
  });
  interactiveGroups['jonah'] = jonahIsland;
  scene.add(jonahIsland);

  // --- HARP STRING PULSE ---
  let harpPulse = 0;
  function pulseHarp(noteIndex = 0) {
    harpPulse = 1.0;
    const target = harpStrings[noteIndex % harpStrings.length];
    if (target) {
      target.mat.emissiveIntensity = 2.6;
      target.mesh.scale.set(2.2, 1.05, 2.2);
    }
  }

  // --- LIT VIRTUE LANTERNS ---
  function setLitLanterns(litIds = []) {
    const set = new Set(litIds);
    Object.entries(lanternObjects).forEach(([id, obj]) => {
      obj.lit = set.has(id);
    });
  }

  // --- SKY MODE SMOOTH TRANSITION ---
  let activeSky = 'day';
  function setSkyMode(mode) {
    if (SKY_PRESETS[mode]) {
      activeSky = mode;
      moonGroup.visible = mode === 'night';
      sunOrb.visible = mode !== 'night';
    }
  }

  // --- CAMERA FLY-TO ---
  function focusLandmark(landmarkId) {
    if (!landmarkId || landmarkId === 'overview') {
      cameraTransition = {
        toPos: new THREE.Vector3(...OVERVIEW_CAMERA.position),
        toTarget: new THREE.Vector3(...OVERVIEW_CAMERA.target),
      };
      return;
    }
    const lm = LANDMARKS.find((l) => l.id === landmarkId);
    if (!lm) return;
    controls.autoRotate = false;
    cameraTransition = {
      toPos: new THREE.Vector3(...lm.cameraPos),
      toTarget: new THREE.Vector3(...lm.cameraTarget),
    };
  }

  // --- POINTER RAYCASTING (click & hover) ---
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = { x: 0, y: 0 };
  let hoveredId = null;

  function pickLandmark(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    return hits.length > 0 ? hits[0].object.userData.landmarkId : null;
  }

  function onPointerMove(e) {
    const hitId = pickLandmark(e);
    if (hitId !== hoveredId) {
      hoveredId = hitId;
      renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      onHoverLandmark?.(hitId);
    }
  }

  function onPointerDown(e) {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  }

  function onPointerUp(e) {
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    if (Math.hypot(dx, dy) > 7) return; // Was a drag, not a click
    const hitId = pickLandmark(e);
    if (hitId) {
      focusLandmark(hitId);
      onSelectLandmark?.(hitId);
    }
  }

  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  // --- RESIZE ---
  function onResize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  // --- ANIMATION LOOP ---
  const clock = new THREE.Clock();
  const tempVec = new THREE.Vector3();
  let lastTvDraw = -1;
  let rafId = 0;

  function animate() {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    // Gentle island floating bob
    islandGroup.position.y = Math.sin(elapsed * 0.65) * 0.16;

    // Sky mode interpolation
    const preset = SKY_PRESETS[activeSky];
    const lerpRate = Math.min(dt * 3.0, 1);
    sky.uniforms.topColor.value.lerp(preset.top, lerpRate);
    sky.uniforms.midColor.value.lerp(preset.mid, lerpRate);
    sky.uniforms.bottomColor.value.lerp(preset.bottom, lerpRate);
    scene.fog.color.lerp(preset.fog, lerpRate);
    sunLight.color.lerp(preset.sunColor, lerpRate);
    sunLight.intensity += (preset.sunIntensity - sunLight.intensity) * lerpRate;
    sunLight.position.lerp(preset.sunPos, lerpRate);
    hemiLight.color.lerp(preset.hemiSky, lerpRate);
    hemiLight.groundColor.lerp(preset.hemiGround, lerpRate);
    hemiLight.intensity += (preset.hemiIntensity - hemiLight.intensity) * lerpRate;
    ambientLight.intensity += (preset.ambientIntensity - ambientLight.intensity) * lerpRate;
    renderer.toneMappingExposure += (preset.exposure - renderer.toneMappingExposure) * lerpRate;
    starMat.opacity += (preset.starOpacity - starMat.opacity) * lerpRate;

    // Landmark hover gentle scale
    Object.entries(interactiveGroups).forEach(([id, group]) => {
      const targetScale = id === hoveredId ? 1.045 : 1.0;
      const cur = group.scale.x;
      const next = cur + (targetScale - cur) * Math.min(dt * 10, 1);
      group.scale.setScalar(next);
    });

    // Noah's Ark gentle bobbing & dove orbit
    arkBoat.position.y = 0.35 + Math.sin(elapsed * 1.45) * 0.075;
    arkBoat.rotation.z = Math.sin(elapsed * 1.05) * 0.04;
    ripple.scale.setScalar(0.95 + ((elapsed * 0.45) % 0.72));
    rippleMat.opacity = Math.max(0, 0.55 - ((elapsed * 0.45) % 0.72) * 0.75);
    dovePivot.rotation.y = elapsed * 0.72;
    dovePivot.position.y = 3.55 + Math.sin(elapsed * 2.2) * 0.22;
    wingL.rotation.z = Math.sin(elapsed * 11) * 0.45;
    wingR.rotation.z = -Math.sin(elapsed * 11) * 0.45;
    windowGlowMat.emissiveIntensity = 0.65 * preset.glowFactor;

    // Chloe friendly wave & bounce
    chloe.position.y = 0.28 + Math.abs(Math.sin(elapsed * 2.1)) * 0.05;
    chloe.userData.waveArm.rotation.z = -0.35 + Math.sin(elapsed * 5.0) * 0.38;

    // Rising golden sparkles above Story Bible
    bibleSparkles.forEach((sp) => {
      const ph = (elapsed * sp.userData.speed + sp.userData.phase) % (Math.PI * 2);
      const lift = (ph / (Math.PI * 2));
      sp.position.set(
        Math.cos(elapsed * 0.6 + sp.userData.phase) * sp.userData.radius,
        2.1 + lift * 2.1,
        Math.sin(elapsed * 0.6 + sp.userData.phase) * sp.userData.radius
      );
      sp.scale.setScalar(Math.sin(lift * Math.PI) * 1.15);
      sp.rotation.y += dt * 2.2;
    });
    bibleGlow.intensity = 1.05 * preset.glowFactor;

    // Virtue Tree swaying lanterns
    Object.values(lanternObjects).forEach((l) => {
      l.pivot.rotation.z = Math.sin(elapsed * 1.3 + l.phase) * 0.08;
      const targetEmissive = (l.lit ? 2.15 : 0.48) * (activeSky === 'night' ? 1.35 : 1.0);
      l.bulbMat.emissiveIntensity += (targetEmissive - l.bulbMat.emissiveIntensity) * Math.min(dt * 6, 1);
    });
    const litCount = Object.values(lanternObjects).filter((l) => l.lit).length;
    treeGlow.intensity = (0.7 + litCount * 0.42) * preset.glowFactor;

    // Worship Hill sheep bobbing & harp shimmer
    [sheep1, sheep2].forEach((sh, i) => {
      sh.userData.head.rotation.z = Math.sin(elapsed * 1.6 + i * 2) * 0.14;
      sh.position.y = (i === 0 ? 0.0 : -0.05) + Math.abs(Math.sin(elapsed * 1.1 + i)) * 0.035;
    });
    noteOrbs.forEach((orb) => {
      const t = (elapsed * 0.6 + orb.userData.phase) % 3.0;
      orb.position.set(
        Math.sin(elapsed * 1.2 + orb.userData.phase) * 0.9,
        1.1 + t * 0.95,
        Math.cos(elapsed * 1.0 + orb.userData.phase) * 0.6
      );
      orb.scale.setScalar(Math.sin((t / 3.0) * Math.PI) * (1 + harpPulse * 0.6));
      orb.rotation.y += dt * 2.0;
    });
    harpPulse = Math.max(0, harpPulse - dt * 1.6);
    harpStrings.forEach((s) => {
      s.mat.emissiveIntensity += (0.42 - s.mat.emissiveIntensity) * Math.min(dt * 5, 1);
      s.mesh.scale.x += (1 - s.mesh.scale.x) * Math.min(dt * 8, 1);
      s.mesh.scale.z += (1 - s.mesh.scale.z) * Math.min(dt * 8, 1);
    });

    // TV Screen animation (throttled ~12fps to stay super light)
    if (elapsed - lastTvDraw > 0.085) {
      tvScreen.draw(elapsed);
      lastTvDraw = elapsed;
    }
    tvGlow.intensity = 0.8 * preset.glowFactor;
    screenMat.emissiveIntensity = activeSky === 'night' ? 0.92 : 0.45;

    // Drifting clouds
    clouds.forEach((c) => {
      c.group.position.y = c.baseY + Math.sin(elapsed * 0.4 + c.phase) * 0.35;
      c.group.position.x = c.baseX + Math.sin(elapsed * 0.14 + c.phase) * 1.8;
      c.mat.color.lerp(preset.cloudColor, lerpRate);
    });

    // Waterfall droplets & mist puff breathing
    foamDrops.forEach((drop) => {
      const yCycle = ((elapsed * drop.userData.speed + drop.userData.offset) % 6.4);
      drop.position.set(drop.userData.x, -yCycle - 0.1, 0.56 + yCycle * 0.06);
      drop.scale.y = 0.7 + Math.sin(yCycle * 1.4) * 0.35;
    });
    mistPuffs.forEach((puff) => {
      const s = 0.92 + Math.sin(elapsed * 2.2 + puff.userData.phase) * 0.14;
      puff.scale.setScalar(s);
    });

    // Fireflies (glow warmly at Golden Hour & Bedtime Night!)
    const ffVisibility = activeSky === 'night' ? 0.92 : activeSky === 'sunset' ? 0.45 : 0.0;
    fireflies.forEach((ff) => {
      const d = ff.userData;
      ff.position.set(
        d.baseX + Math.sin(elapsed * d.speed + d.phase) * 0.95,
        d.baseY + Math.sin(elapsed * d.speed * 1.3 + d.phase) * 0.55,
        d.baseZ + Math.cos(elapsed * d.speed * 0.9 + d.phase) * 0.95
      );
      const twinkle = 0.45 + 0.55 * Math.sin(elapsed * 3.8 + d.phase * 2);
      d.mat.opacity += (ffVisibility * twinkle - d.mat.opacity) * Math.min(dt * 4, 1);
      ff.visible = d.mat.opacity > 0.03;
    });

    // Butterflies (flutter happily during Day & Golden Hour!)
    const bActive = activeSky !== 'night';
    butterflies.forEach((bf) => {
      bf.visible = bActive;
      if (!bActive) return;
      const d = bf.userData;
      const ang = elapsed * d.speed + d.phase;
      const nx = d.centerX + Math.cos(ang) * d.radius;
      const nz = d.centerZ + Math.sin(ang * 2) * (d.radius * 0.55);
      bf.position.set(nx, d.baseY + Math.sin(elapsed * 2.4 + d.phase) * 0.32, nz);
      bf.rotation.y = Math.atan2(-Math.sin(ang) * d.radius, Math.cos(ang * 2) * d.radius * 1.1);
      const flap = Math.sin(elapsed * 18 + d.phase) * 0.85;
      d.wL.rotation.y = flap;
      d.wR.rotation.y = -flap;
    });

    // Active landmark glowing halo ring
    const focusId = selectedId || hoveredId;
    if (focusId && interactiveGroups[focusId]) {
      const g = interactiveGroups[focusId];
      const lm = LANDMARKS.find((l) => l.id === focusId);
      const isOuter = focusId === 'nativity' || focusId === 'jonah';
      if (isOuter) {
        haloMat.opacity += (0 - haloMat.opacity) * Math.min(dt * 6, 1);
      } else {
        haloRing.position.x += (g.position.x - haloRing.position.x) * Math.min(dt * 8, 1);
        haloRing.position.z += (g.position.z - haloRing.position.z) * Math.min(dt * 8, 1);
        haloRing.position.y = Math.max(0.56, g.position.y + 0.14);
        if (lm) haloMat.color.lerp(new THREE.Color(lm.accent || '#ffe066'), Math.min(dt * 6, 1));
        const pulse = 1 + Math.sin(elapsed * 3.2) * 0.06;
        haloRing.scale.setScalar(pulse);
        haloMat.opacity += (0.52 - haloMat.opacity) * Math.min(dt * 6, 1);
      }
    } else {
      haloMat.opacity += (0 - haloMat.opacity) * Math.min(dt * 6, 1);
    }

    // Nativity Hill gentle float & Star of Bethlehem spin/glow
    nativityIsland.position.y = 0.5 + Math.sin(elapsed * 0.55 + 1.4) * 0.22;
    bethlehemStar.rotation.y = elapsed * 0.85;
    bethlehemStar.scale.setScalar(1 + Math.sin(elapsed * 2.8) * 0.09);
    beamMat.opacity = (activeSky === 'night' ? 0.34 : activeSky === 'sunset' ? 0.24 : 0.14) + Math.sin(elapsed * 2.0) * 0.03;
    natLight.intensity = 1.4 * preset.glowFactor;

    // Jonah's Cove gentle float, whale bob & playful water spout
    jonahIsland.position.y = 0.25 + Math.sin(elapsed * 0.6 + 2.6) * 0.2;
    whale.position.y = 0.62 + Math.sin(elapsed * 1.6) * 0.11;
    whale.rotation.z = Math.sin(elapsed * 1.2) * 0.055;
    spoutDrops.forEach((d) => {
      const t = (elapsed * 1.8 + d.userData.phase) % (Math.PI * 2);
      const lift = t / (Math.PI * 2);
      d.position.set(
        0.55 + d.userData.side * lift * 0.58,
        1.1 + Math.sin(lift * Math.PI) * 1.65,
        Math.sin(t * 2) * 0.18
      );
      d.scale.setScalar(Math.max(0.15, (1 - lift * 0.6) * 1.1));
    });

    // Celebration particles
    for (let i = celebrationParticles.length - 1; i >= 0; i--) {
      const p = celebrationParticles[i];
      p.life -= dt * 0.72;
      if (p.life <= 0) {
        scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        celebrationParticles.splice(i, 1);
        continue;
      }
      p.vel.y -= 7.2 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += dt * 4;
      p.mesh.rotation.y += dt * 5;
      p.mesh.scale.setScalar(Math.max(0.01, p.life));
    }

    // Smooth camera fly-to
    if (cameraTransition) {
      camera.position.lerp(cameraTransition.toPos, Math.min(dt * 4.2, 1));
      controls.target.lerp(cameraTransition.toTarget, Math.min(dt * 4.2, 1));
      if (
        camera.position.distanceTo(cameraTransition.toPos) < 0.08 &&
        controls.target.distanceTo(cameraTransition.toTarget) < 0.08
      ) {
        cameraTransition = null;
      }
    }

    controls.update();
    renderer.render(scene, camera);

    // Update projected 2D landmark label positions without React state churn
    if (onUpdateLabels) {
      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      const projected = {};
      for (const lm of LANDMARKS) {
        const yOffset =
          lm.id === 'nativity' || lm.id === 'jonah' ? 0 : islandGroup.position.y;
        tempVec.set(lm.anchor[0], lm.anchor[1] + yOffset, lm.anchor[2]);
        tempVec.project(camera);
        projected[lm.id] = {
          x: (tempVec.x * 0.5 + 0.5) * cw,
          y: (-tempVec.y * 0.5 + 0.5) * ch,
          visible: tempVec.z < 1 && tempVec.z > -1,
        };
      }
      onUpdateLabels(projected);
    }
  }

  animate();

  return {
    focusLandmark,
    setSkyMode,
    setLitLanterns,
    setSelectedLandmark,
    triggerCelebration,
    pulseHarp,
    dispose() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
    hasUserDragged: () => userDragged,
  };
}
