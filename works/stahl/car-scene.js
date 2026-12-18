import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const LOCAL_GLB_URL = './assets/car-concept.glb';
const FALLBACK_GLB_URL =
  'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/CarConcept/glTF-Binary/CarConcept.glb';

const PAINT_PRESETS = {
  carmine: {
    primary: new THREE.Color('#c81020'),
    secondary: new THREE.Color('#9e0b18'),
    metalness: 0.72,
    roughness: 0.22,
    clearcoat: 1.0
  },
  graphite: {
    primary: new THREE.Color('#272b36'),
    secondary: new THREE.Color('#181a21'),
    metalness: 0.78,
    roughness: 0.24,
    clearcoat: 0.95
  },
  titanium: {
    primary: new THREE.Color('#d4d8e0'),
    secondary: new THREE.Color('#aeb4c0'),
    metalness: 0.85,
    roughness: 0.18,
    clearcoat: 1.0
  }
};

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothWindow(t, start, end) {
  const x = clamp01((t - start) / (end - start));
  return x * x * (3 - 2 * x);
}

function lerpVec3(out, a, b, alpha) {
  out.set(
    THREE.MathUtils.lerp(a.x, b.x, alpha),
    THREE.MathUtils.lerp(a.y, b.y, alpha),
    THREE.MathUtils.lerp(a.z, b.z, alpha)
  );
  return out;
}

function getWorldCenter(obj) {
  const box = new THREE.Box3().setFromObject(obj);
  if (box.isEmpty()) {
    const pos = new THREE.Vector3();
    obj.getWorldPosition(pos);
    return pos;
  }
  return box.getCenter(new THREE.Vector3());
}

function createStudioFloorTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, size * 0.48);
  grad.addColorStop(0, 'rgba(225, 29, 42, 0.20)');
  grad.addColorStop(0.45, 'rgba(40, 12, 18, 0.26)');
  grad.addColorStop(0.75, 'rgba(12, 12, 16, 0.12)');
  grad.addColorStop(1, 'rgba(9, 9, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Внешнее кольцо стенда
  ctx.strokeStyle = 'rgba(225, 29, 42, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.41, 0, Math.PI * 2);
  ctx.stroke();

  // Внутреннее техническое кольцо
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.34, 0, Math.PI * 2);
  ctx.stroke();

  // Градусные риски
  for (let i = 0; i < 72; i++) {
    const ang = (i / 72) * Math.PI * 2;
    const isMajor = i % 6 === 0;
    const r1 = size * 0.41;
    const r2 = r1 + (isMajor ? 10 : 5);
    ctx.strokeStyle = isMajor ? 'rgba(225, 29, 42, 0.55)' : 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = isMajor ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function initCarScene({ canvas, onProgress, onReady, onError }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.88;

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
  camera.position.set(4.7, 1.55, 6.0);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.enabled = false;
  controls.target.set(0, 1.48, 0);

  // Студийный свет: белый ключевой + два красных контурных
  const hemiLight = new THREE.HemisphereLight(0xf2f4ff, 0x1a0b0e, 0.65);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
  keyLight.position.set(4.5, 7.2, 5.4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.camera.left = -4;
  keyLight.shadow.camera.right = 4;
  keyLight.shadow.camera.top = 4;
  keyLight.shadow.camera.bottom = -4;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const crimsonRim = new THREE.SpotLight(0xff1e2d, 18, 18, Math.PI * 0.38, 0.7, 1.2);
  crimsonRim.position.set(-4.8, 3.2, -4.4);
  scene.add(crimsonRim);

  const crimsonSide = new THREE.PointLight(0xe11d2a, 6.5, 12, 1.6);
  crimsonSide.position.set(3.6, 0.85, -3.4);
  scene.add(crimsonSide);

  const coolFill = new THREE.DirectionalLight(0xdbeafe, 0.75);
  coolFill.position.set(-5.0, 2.5, 4.0);
  scene.add(coolFill);

  // Студийный подиум + плоскость для мягких теней
  const podiumGroup = new THREE.Group();
  const floorTex = createStudioFloorTexture();
  const podiumDisk = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 7.2),
    new THREE.MeshBasicMaterial({
      map: floorTex,
      transparent: true,
      depthWrite: false
    })
  );
  podiumDisk.rotation.x = -Math.PI / 2;
  podiumDisk.position.y = 0.004;
  podiumGroup.add(podiumDisk);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.ShadowMaterial({ opacity: 0.42 })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.receiveShadow = true;
  podiumGroup.add(shadowPlane);
  scene.add(podiumGroup);

  const carRoot = new THREE.Group();
  scene.add(carRoot);

  // Состояние сцены
  let targetProgress = 0;
  let currentProgress = 0;
  let orbitEnabled = false;
  let isVisible = true;
  let modelReady = false;
  let pointerX = 0;
  let pointerY = 0;

  const paintPrimaryMats = [];
  const paintSecondaryMats = [];
  const explodedParts = [];

  // Удобная функция для регистрации детали с мировым смещением, пересчитанным в локальные координаты родителя
  function registerPart(node, { worldOffset, rotAxis = null, rotAngle = 0, winStart, winEnd }) {
    if (!node || !node.parent) return;

    const basePos = node.position.clone();
    const baseQuat = node.quaternion.clone();

    const parentWorldQuat = new THREE.Quaternion();
    const parentWorldScale = new THREE.Vector3();
    node.parent.getWorldQuaternion(parentWorldQuat);
    node.parent.getWorldScale(parentWorldScale);

    const invParentQuat = parentWorldQuat.clone().invert();
    const localDelta = worldOffset
      .clone()
      .applyQuaternion(invParentQuat)
      .divide(parentWorldScale);

    let localAxis = null;
    if (rotAxis && rotAngle !== 0) {
      localAxis = rotAxis.clone().applyQuaternion(invParentQuat).normalize();
    }

    explodedParts.push({
      node,
      basePos,
      baseQuat,
      localDelta,
      localAxis,
      rotAngle,
      winStart,
      winEnd
    });
  }

  function applyPaint(presetKey) {
    const preset = PAINT_PRESETS[presetKey] || PAINT_PRESETS.carmine;
    for (const mat of paintPrimaryMats) {
      mat.color.copy(preset.primary);
      mat.metalness = preset.metalness;
      mat.roughness = preset.roughness;
      if ('clearcoat' in mat) {
        mat.clearcoat = preset.clearcoat;
        mat.clearcoatRoughness = 0.06;
      }
      mat.needsUpdate = true;
    }
    for (const mat of paintSecondaryMats) {
      mat.color.copy(preset.secondary);
      mat.metalness = preset.metalness * 0.9;
      mat.roughness = Math.min(1, preset.roughness + 0.06);
      mat.needsUpdate = true;
    }
  }

  function setupCarModel(gltfScene) {
    carRoot.add(gltfScene);
    carRoot.updateMatrixWorld(true);

    // Масштабируем и ставим колёсами ровно на y = 0
    const rawBox = new THREE.Box3().setFromObject(carRoot);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const maxHoriz = Math.max(rawSize.x, rawSize.z);
    const scale = 4.35 / maxHoriz;
    carRoot.scale.setScalar(scale);
    carRoot.updateMatrixWorld(true);

    const scaledBox = new THREE.Box3().setFromObject(carRoot);
    const center = scaledBox.getCenter(new THREE.Vector3());
    carRoot.position.set(-center.x, -scaledBox.min.y, -center.z);
    carRoot.updateMatrixWorld(true);

    // Определяем реальные мировые направления по ключевым узлам
    const hoodNode = carRoot.getObjectByName('BodyHood');
    const rearNode = carRoot.getObjectByName('BodyRearPanelsColor1');
    const doorLNode = carRoot.getObjectByName('BodyDoorLColor1');
    const doorRNode = carRoot.getObjectByName('BodyDoorRColor1');

    let frontDir = new THREE.Vector3(0, 0, 1);
    if (hoodNode && rearNode) {
      frontDir = getWorldCenter(hoodNode).sub(getWorldCenter(rearNode));
      frontDir.y = 0;
      if (frontDir.lengthSq() > 0.001) frontDir.normalize();
    }

    let leftDir = new THREE.Vector3(1, 0, 0);
    if (doorLNode && doorRNode) {
      leftDir = getWorldCenter(doorLNode).sub(getWorldCenter(doorRNode));
      leftDir.y = 0;
      if (leftDir.lengthSq() > 0.001) leftDir.normalize();
    }

    const upDir = new THREE.Vector3(0, 1, 0);

    // Разворачиваем машину на подиуме так, чтобы нос смотрел под красивым углом к камере
    const desiredForward = new THREE.Vector3(0.45, 0, 0.89).normalize();
    const angle = Math.atan2(
      frontDir.x * desiredForward.z - frontDir.z * desiredForward.x,
      frontDir.x * desiredForward.x + frontDir.z * desiredForward.z
    );
    carRoot.rotateY(angle);
    carRoot.updateMatrixWorld(true);

    // Пересчитываем векторы уже после поворота carRoot
    if (hoodNode && rearNode) {
      frontDir = getWorldCenter(hoodNode).sub(getWorldCenter(rearNode));
      frontDir.y = 0;
      frontDir.normalize();
    }
    if (doorLNode && doorRNode) {
      leftDir = getWorldCenter(doorLNode).sub(getWorldCenter(doorRNode));
      leftDir.y = 0;
      leftDir.normalize();
    }

    // Собираем материалы кузова и суппортов, включаем тени
    const seenMats = new Set();
    carRoot.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = true;

      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m || seenMats.has(m)) continue;
        seenMats.add(m);
        const name = (m.name || '').toLowerCase();
        if (name.includes('paint 1')) {
          paintPrimaryMats.push(m);
        } else if (name.includes('paint 2') || name.includes('panel sides')) {
          paintSecondaryMats.push(m);
        } else if (name === 'brake') {
          m.color.set('#e11d2a');
          m.metalness = 0.5;
          m.roughness = 0.35;
          m.needsUpdate = true;
        }
      }
    });
    applyPaint('carmine');

    // Помощник сборки векторов
    const vec = (f, l, u) =>
      new THREE.Vector3()
        .addScaledVector(frontDir, f)
        .addScaledVector(leftDir, l)
        .addScaledVector(upDir, u);

    const byName = (n) => carRoot.getObjectByName(n);

    // === ОКНО 1 (0.12 — 0.45): КАПОТ, ДВИГАТЕЛЬ, ОПТИКА ===
    registerPart(byName('BodyHood'), {
      worldOffset: vec(0.72, 0, 1.05),
      rotAxis: leftDir,
      rotAngle: -0.26,
      winStart: 0.10,
      winEnd: 0.44
    });
    registerPart(byName('Engine'), {
      worldOffset: vec(0.18, 0, 0.56),
      winStart: 0.16,
      winEnd: 0.48
    });
    registerPart(byName('BodyHeadlights'), {
      worldOffset: vec(0.55, 0, 0.14),
      winStart: 0.15,
      winEnd: 0.46
    });
    registerPart(byName('License Plate'), {
      worldOffset: vec(0.65, 0, -0.05),
      winStart: 0.15,
      winEnd: 0.44
    });

    // === ОКНО 2 (0.36 — 0.72): КОЛЁСА, ДИСКИ, ТОРМОЗНЫЕ СУППОРТЫ И ОСИ ===
    const wheelConfigs = [
      { prefix: 'WheelFrontL', f: 0.22, side: 1 },
      { prefix: 'WheelFrontR', f: 0.22, side: -1 },
      { prefix: 'WheelRearL', f: -0.22, side: 1 },
      { prefix: 'WheelRearR', f: -0.22, side: -1 }
    ];

    for (const w of wheelConfigs) {
      const wheelGroup = byName(w.prefix);
      if (wheelGroup) {
        registerPart(wheelGroup, {
          worldOffset: vec(w.f, w.side * 0.76, 0.04),
          winStart: 0.36,
          winEnd: 0.68
        });
      }
      const rim = byName(`${w.prefix}Rim`);
      if (rim) {
        registerPart(rim, {
          worldOffset: vec(0, w.side * 0.42, 0),
          winStart: 0.44,
          winEnd: 0.74
        });
      }
      const disc = byName(`${w.prefix}BrakeDisc`);
      if (disc) {
        registerPart(disc, {
          worldOffset: vec(0, w.side * 0.18, 0),
          winStart: 0.44,
          winEnd: 0.74
        });
      }
      const pad = byName(`${w.prefix}BrakePad`);
      if (pad) {
        registerPart(pad, {
          worldOffset: vec(0.08, w.side * 0.26, 0.24),
          winStart: 0.44,
          winEnd: 0.74
        });
      }
    }

    registerPart(byName('Axles'), {
      worldOffset: vec(0, 0, -0.32),
      winStart: 0.40,
      winEnd: 0.72
    });

    // === ОКНО 3 (0.60 — 0.96): ПОЛНЫЙ РАЗБОР КУЗОВА, КРЫШИ, СТЁКОЛ И САЛОНА ===
    registerPart(doorLNode, {
      worldOffset: vec(0.05, 1.12, 0.14),
      rotAxis: upDir,
      rotAngle: 0.28,
      winStart: 0.58,
      winEnd: 0.92
    });
    registerPart(doorRNode, {
      worldOffset: vec(0.05, -1.12, 0.14),
      rotAxis: upDir,
      rotAngle: -0.28,
      winStart: 0.58,
      winEnd: 0.92
    });
    registerPart(byName('BodyRoofPanel'), {
      worldOffset: vec(-0.08, 0, 1.18),
      winStart: 0.62,
      winEnd: 0.94
    });

    for (const glassName of [
      'BodyWindshield',
      'BodyWindshieldGasket',
      'BodyWindshieldWipers',
      'BodyWindshieldWipersBase'
    ]) {
      registerPart(byName(glassName), {
        worldOffset: vec(0.46, 0, 0.84),
        winStart: 0.60,
        winEnd: 0.94
      });
    }

    registerPart(byName('BodyPillars'), {
      worldOffset: vec(0, 0, 0.64),
      winStart: 0.64,
      winEnd: 0.96
    });
    registerPart(byName('BodyPanelsColor2'), {
      worldOffset: vec(0, 0, 0.52),
      winStart: 0.64,
      winEnd: 0.96
    });
    registerPart(rearNode, {
      worldOffset: vec(-0.92, 0, 0.48),
      rotAxis: leftDir,
      rotAngle: 0.18,
      winStart: 0.62,
      winEnd: 0.96
    });

    for (const intName of [
      'InteriorSeatsColor1',
      'InteriorSeatsColor2',
      'InteriorSeatsFrame1',
      'InteriorSeatsFrame2',
      'InteriorDashMid',
      'InteriorDashSides',
      'InteriorSteeringCylinder',
      'InteriorCage'
    ]) {
      registerPart(byName(intName), {
        worldOffset: vec(0, 0, 0.34),
        winStart: 0.66,
        winEnd: 0.96
      });
    }

    modelReady = true;
    updateExplodedParts(currentProgress);
    updateCamera(currentProgress, true);
    if (onReady) onReady();
  }

  function loadModel(url, isFallback = false) {
    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        setupCarModel(gltf.scene);
      },
      (evt) => {
        if (!onProgress) return;
        const pct = evt.total > 0 ? Math.min(99, Math.round((evt.loaded / evt.total) * 100)) : 45;
        onProgress(pct);
      },
      (err) => {
        if (!isFallback) {
          loadModel(FALLBACK_GLB_URL, true);
        } else if (onError) {
          onError(err);
        }
      }
    );
  }
  loadModel(LOCAL_GLB_URL, false);

  // Ресайз с учётом мобильного и десктопного аспекта
  function handleResize() {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(1, height);
    camera.fov = width < 760 ? 45 : 35;
    camera.updateProjectionMatrix();
  }
  handleResize();
  window.addEventListener('resize', handleResize);

  // Параллакс от курсора
  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  });

  // Ключевые ракурсы камеры для фаз скролла
  const camPos0 = new THREE.Vector3(4.7, 1.55, 6.0);
  const camTgt0 = new THREE.Vector3(0, 1.48, 0); // Машина в нижней половине под текстом Hero

  const camPos1 = new THREE.Vector3(4.4, 2.35, 5.4);
  const camTgt1 = new THREE.Vector3(0.65, 0.90, -0.45); // Акцент на капот и ДВС справа от HUD

  const camPos2 = new THREE.Vector3(6.2, 1.65, 3.6);
  const camTgt2 = new THREE.Vector3(0.45, 0.65, -0.78); // Колёса, роторы и суппорты целиком в кадре справа от HUD

  const camPos3 = new THREE.Vector3(6.4, 3.25, 6.5);
  const camTgt3 = new THREE.Vector3(0.75, 0.95, -0.75); // Полный инженерный 3/4 exploded view справа от HUD

  const tmpCamPos = new THREE.Vector3();
  const tmpCamTgt = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpVec = new THREE.Vector3();

  function updateExplodedParts(t) {
    for (let i = 0; i < explodedParts.length; i++) {
      const p = explodedParts[i];
      const w = smoothWindow(t, p.winStart, p.winEnd);
      p.node.position.copy(p.basePos).addScaledVector(p.localDelta, w);
      if (p.localAxis && rotAngleValid(p)) {
        tmpQuat.setFromAxisAngle(p.localAxis, p.rotAngle * w);
        p.node.quaternion.copy(p.baseQuat).multiply(tmpQuat);
      }
    }
  }

  function rotAngleValid(p) {
    return p.localAxis && p.rotAngle !== 0;
  }

  function updateCamera(t, snap = false) {
    const isMobile = window.innerWidth < 820;
    const distScale = isMobile ? 1.46 : 1.0;

    if (t < 0.35) {
      const a = smoothWindow(t, 0, 0.35);
      lerpVec3(tmpCamPos, camPos0, camPos1, a);
      lerpVec3(tmpCamTgt, camTgt0, camTgt1, a);
    } else if (t < 0.68) {
      const a = smoothWindow(t, 0.35, 0.68);
      lerpVec3(tmpCamPos, camPos1, camPos2, a);
      lerpVec3(tmpCamTgt, camTgt1, camTgt2, a);
    } else {
      const a = smoothWindow(t, 0.68, 1.0);
      lerpVec3(tmpCamPos, camPos2, camPos3, a);
      lerpVec3(tmpCamTgt, camTgt2, camTgt3, a);
    }

    tmpCamPos.multiplyScalar(distScale);
    if (isMobile) {
      tmpCamTgt.x = 0;
      tmpCamTgt.z = 0;
      if (t < 0.2) tmpCamTgt.y = 1.68;
    }

    tmpCamPos.x += pointerX * 0.14;
    tmpCamPos.y += -pointerY * 0.08;

    if (snap) {
      camera.position.copy(tmpCamPos);
      controls.target.copy(tmpCamTgt);
    } else {
      camera.position.lerp(tmpCamPos, 0.1);
      controls.target.lerp(tmpCamTgt, 0.1);
    }
    camera.lookAt(controls.target);
  }

  // Экономим GPU, когда сцена вне экрана
  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.01 }
  );
  observer.observe(canvas);

  let rafId = 0;
  function animate() {
    rafId = requestAnimationFrame(animate);
    if (!isVisible) return;

    currentProgress += (targetProgress - currentProgress) * 0.1;

    if (modelReady) {
      updateExplodedParts(currentProgress);
      if (orbitEnabled) {
        controls.update();
      } else {
        updateCamera(currentProgress);
      }
      // Тонкая пульсация красной подсветки при разборе
      crimsonSide.intensity = 6.0 + currentProgress * 5.0;
    }

    renderer.render(scene, camera);
  }
  animate();

  return {
    setScrollProgress(p) {
      targetProgress = clamp01(p);
    },
    setOrbitEnabled(enabled) {
      orbitEnabled = Boolean(enabled);
      controls.enabled = orbitEnabled;
      canvas.classList.toggle('is-orbit', orbitEnabled);
      if (!orbitEnabled) {
        tmpVec.copy(camTgt3);
        controls.target.copy(tmpVec);
      }
    },
    setCarPaint(presetKey) {
      applyPaint(presetKey);
    },
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
      pmrem.dispose();
      envTex.dispose();
      floorTex.dispose();
      renderer.dispose();
    }
  };
}
