import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  azimuthRadToCompassDeg,
  computeResponsiveDistance,
  dampValue,
  ORBIT_PRESETS,
  type OrbitSphericalPreset,
  resolveShowcaseModelId,
  SHOWCASE_MODEL_IDS,
  type ShowcaseCameraModelId,
  sphericalToCartesian,
} from '../three/cameraMath';
import { buildCameraModelById, type BuiltCameraRig } from '../three/cameraModels';
import { createCameraTextureBundle } from '../three/cameraTextures';

export interface Camera3DShowcaseHandle {
  rotateByDegrees: (deltaDeg: number) => void;
  spinFull360: () => void;
  applyPreset: (presetId: OrbitSphericalPreset['id']) => void;
  resetView: () => void;
}

interface Camera3DShowcaseProps {
  productId: string;
  productName: string;
  fallbackImage: string;
  autoOrbit: boolean;
  reducedMotion: boolean;
  onAzimuthChange?: (deg: number) => void;
  onDragStateChange?: (dragging: boolean) => void;
}

function detectWebGLProfile(): {
  supported: boolean;
  isSoftwareGl: boolean;
} {
  try {
    const probe = document.createElement('canvas');
    const gl =
      (probe.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probe.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      return { supported: false, isSoftwareGl: false };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = ext
      ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? '')
      : String(gl.getParameter(gl.RENDERER) ?? '');
    const isSoftwareGl =
      /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

export const Camera3DShowcase = forwardRef<
  Camera3DShowcaseHandle,
  Camera3DShowcaseProps
>(function Camera3DShowcase(
  {
    productId,
    productName,
    fallbackImage,
    autoOrbit,
    reducedMotion,
    onAzimuthChange,
    onDragStateChange,
  },
  ref
) {
  const activeModelId = resolveShowcaseModelId(productId);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [compassDeg, setCompassDeg] = useState(() =>
    azimuthRadToCompassDeg(ORBIT_PRESETS.hero.azimuthRad)
  );
  const [softwareMode, setSoftwareMode] = useState(false);

  // Sync latest React props into refs so WebGL mounts ONCE without tearing down
  const propsRef = useRef({
    activeModelId,
    autoOrbit,
    reducedMotion,
    onAzimuthChange,
    onDragStateChange,
  });
  propsRef.current = {
    activeModelId,
    autoOrbit,
    reducedMotion,
    onAzimuthChange,
    onDragStateChange,
  };

  // Imperative scene bridge populated by the single mount effect
  const sceneBridgeRef = useRef<{
    selectModel: (id: ShowcaseCameraModelId) => void;
    rotateByDegrees: (deltaDeg: number) => void;
    spinFull360: () => void;
    applyPreset: (presetId: OrbitSphericalPreset['id']) => void;
    resetView: () => void;
  } | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      rotateByDegrees: (deltaDeg: number) =>
        sceneBridgeRef.current?.rotateByDegrees(deltaDeg),
      spinFull360: () => sceneBridgeRef.current?.spinFull360(),
      applyPreset: (presetId: OrbitSphericalPreset['id']) =>
        sceneBridgeRef.current?.applyPreset(presetId),
      resetView: () => sceneBridgeRef.current?.resetView(),
    }),
    []
  );

  // Switch active 3D model smoothly without touching WebGL context
  useEffect(() => {
    sceneBridgeRef.current?.selectModel(activeModelId);
  }, [activeModelId]);

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const profile = detectWebGLProfile();
    if (!profile.supported) {
      setWebglUnavailable(true);
      return;
    }

    const isSoftwareGl = profile.isSoftwareGl;
    setSoftwareMode(isSoftwareGl);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const initialW = Math.max(240, mountEl.clientWidth || 460);
    const initialH = Math.max(240, mountEl.clientHeight || 390);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(initialW, initialH, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;

    if (!isSoftwareGl) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    mountEl.innerHTML = '';
    mountEl.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      initialW / initialH,
      0.1,
      50
    );

    // Studio IBL Environment on ALL devices so matte white & glossy obsidian optics read realistically
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Lifelike 3-point commercial hardware studio lighting (sculpted highlight-to-shadow gradient)
    const hemiLight = new THREE.HemisphereLight('#E2ECFF', '#0F172A', 0.52);
    scene.add(hemiLight);

    // Warm crisp key light (front-right elevated) sculpting white bevels & lens barrel
    const keyLight = new THREE.DirectionalLight('#FFFBF2', 1.48);
    keyLight.position.set(4.4, 5.2, 5.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 18;
      keyLight.shadow.camera.left = -2.6;
      keyLight.shadow.camera.right = 2.6;
      keyLight.shadow.camera.top = 2.6;
      keyLight.shadow.camera.bottom = -2.6;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    // Cool sky fill light (front-left) bringing out shadow-side contour detail
    const fillLight = new THREE.DirectionalLight('#93C5FD', 0.68);
    fillLight.position.set(-4.8, 2.0, 3.6);
    scene.add(fillLight);

    // Cyan-tinted rim edge light (back-left) separating matte white shell cleanly from obsidian stage
    const rimLight = new THREE.DirectionalLight('#7DD3FC', 1.15);
    rimLight.position.set(-2.6, 3.6, -5.2);
    scene.add(rimLight);

    // Subtle warm rear-right kicker catching the mounting arm & antennas
    const kickerLight = new THREE.DirectionalLight('#CBD5E1', 0.5);
    kickerLight.position.set(3.4, -1.2, -4.0);
    scene.add(kickerLight);

    // Real studio softbox RectAreaLights on GPU for lifelike glossy optical reflections
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topSoftbox = new THREE.RectAreaLight('#FFFFFF', 2.0, 4.2, 2.2);
      topSoftbox.position.set(0.8, 3.8, 2.2);
      topSoftbox.lookAt(0, 0, 0);
      scene.add(topSoftbox);

      const sideStrip = new THREE.RectAreaLight('#BAE6FD', 1.4, 1.4, 3.8);
      sideStrip.position.set(-3.4, 0.8, 1.8);
      sideStrip.lookAt(0, 0, 0);
      scene.add(sideStrip);
    }

    // Build shared high-res PBR texture bundle & pre-build all 3 flagship camera rigs once
    const maxAniso = isSoftwareGl
      ? 1
      : Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const textureBundle = createCameraTextureBundle(maxAniso);

    const modelStage = new THREE.Group();
    scene.add(modelStage);

    const rigs = new Map<ShowcaseCameraModelId, BuiltCameraRig>();
    for (const modelId of SHOWCASE_MODEL_IDS) {
      const rig = buildCameraModelById(modelId, textureBundle, isSoftwareGl);
      rig.root.visible = modelId === propsRef.current.activeModelId;
      modelStage.add(rig.root);
      rigs.set(modelId, rig);
    }

    // Subtle studio floor shadow disc anchored cleanly beneath the camera
    const floorShadowGeo = new THREE.PlaneGeometry(3.3, 3.3);
    const floorShadowMat = new THREE.MeshBasicMaterial({
      map: textureBundle.floorShadow,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const floorShadowMesh = new THREE.Mesh(floorShadowGeo, floorShadowMat);
    floorShadowMesh.rotation.x = -Math.PI / 2;
    floorShadowMesh.position.y = -1.36;
    scene.add(floorShadowMesh);

    // Subtle brushed precision orbit ring inlaid on studio floor
    const floorRingGeo = new THREE.RingGeometry(1.18, 1.205, 72);
    const floorRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#7DD3FC'),
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const floorRingMesh = new THREE.Mesh(floorRingGeo, floorRingMat);
    floorRingMesh.rotation.x = -Math.PI / 2;
    floorRingMesh.position.y = -1.355;
    scene.add(floorRingMesh);

    // OrbitControls configured for effortless full 360° horizontal & smooth polar tilt drag
    const controls = new OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.enableRotate = true;
    controls.rotateSpeed = 0.85;
    controls.zoomSpeed = 0.72;
    controls.minDistance = 3.2;
    controls.maxDistance = 7.4;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI - 0.35;
    controls.target.set(0, 0.04, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.075;

    // Position camera at hero 3/4 framing
    const setCameraSpherical = (
      azimuthRad: number,
      polarRad: number,
      baseDistance: number
    ) => {
      const dist = computeResponsiveDistance(baseDistance, camera.aspect);
      const pos = sphericalToCartesian(
        dist,
        polarRad,
        azimuthRad,
        controls.target.y
      );
      camera.position.set(pos.x, pos.y, pos.z);
      controls.update();
    };

    setCameraSpherical(
      ORBIT_PRESETS.hero.azimuthRad,
      ORBIT_PRESETS.hero.polarRad,
      ORBIT_PRESETS.hero.distance
    );

    // Scratch math objects pre-allocated outside loops (zero GC per frame)
    const scratchOffset = new THREE.Vector3();
    const scratchSpherical = new THREE.Spherical();
    let lastReportedDeg = azimuthRadToCompassDeg(controls.getAzimuthalAngle());
    let currentVisibleId: ShowcaseCameraModelId = propsRef.current.activeModelId;
    let userDragging = false;
    let disposed = false;
    let contextLost = false;

    // Tween state for smooth button rotations, presets, and full 360° spin showcase
    let tweenActive = false;
    let tweenTargetAzimuth = ORBIT_PRESETS.hero.azimuthRad;
    let tweenTargetPolar = ORBIT_PRESETS.hero.polarRad;
    let tweenTargetRadius = computeResponsiveDistance(
      ORBIT_PRESETS.hero.distance,
      camera.aspect
    );

    // Software WebGL GPU-fence pacing (prevents frame queueing on SwiftShader)
    const glCtx = renderer.getContext();
    const gl2 =
      typeof WebGL2RenderingContext !== 'undefined' &&
      glCtx instanceof WebGL2RenderingContext
        ? glCtx
        : null;

    const afterDraw = (onReady: () => void) => {
      if (!isSoftwareGl || !gl2) {
        onReady();
        return;
      }
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        onReady();
        return;
      }
      gl2.flush();
      const poll = () => {
        if (disposed || contextLost) {
          gl2.deleteSync(sync);
          return;
        }
        const status = gl2.clientWaitSync(sync, 0, 0);
        if (
          status === gl2.ALREADY_SIGNALED ||
          status === gl2.CONDITION_SATISFIED
        ) {
          gl2.deleteSync(sync);
          onReady();
        } else {
          window.setTimeout(poll, 4);
        }
      };
      window.setTimeout(poll, 0);
    };

    let renderScheduled = false;
    let renderInFlight = false;
    let pendingAfterDraw = false;

    const syncAzimuthReadout = () => {
      const deg = azimuthRadToCompassDeg(controls.getAzimuthalAngle());
      if (deg !== lastReportedDeg) {
        lastReportedDeg = deg;
        setCompassDeg(deg);
        propsRef.current.onAzimuthChange?.(deg);
      }
    };

    const drawSoftwareFrame = () => {
      if (disposed || contextLost) return;
      renderScheduled = false;
      renderInFlight = true;
      controls.update();
      syncAzimuthReadout();
      renderer.render(scene, camera);
      afterDraw(() => {
        renderInFlight = false;
        if (pendingAfterDraw && !disposed) {
          pendingAfterDraw = false;
          requestSoftwareRender();
        }
      });
    };

    const requestSoftwareRender = () => {
      if (disposed || contextLost) return;
      if (renderInFlight) {
        pendingAfterDraw = true;
        return;
      }
      if (!renderScheduled) {
        renderScheduled = true;
        window.requestAnimationFrame(drawSoftwareFrame);
      }
    };

    const applyImmediateSpherical = (
      azimuth: number,
      polar: number,
      radius: number
    ) => {
      const clampedPolar = Math.max(
        controls.minPolarAngle,
        Math.min(controls.maxPolarAngle, polar)
      );
      const clampedRadius = Math.max(
        controls.minDistance,
        Math.min(controls.maxDistance, radius)
      );
      const pos = sphericalToCartesian(
        clampedRadius,
        clampedPolar,
        azimuth,
        controls.target.y
      );
      camera.position.set(pos.x, pos.y, pos.z);
      controls.update();
      syncAzimuthReadout();
      if (isSoftwareGl) requestSoftwareRender();
    };

    // Controls drag listeners
    const onControlStart = () => {
      userDragging = true;
      tweenActive = false;
      setIsDragging(true);
      propsRef.current.onDragStateChange?.(true);
    };

    const onControlEnd = () => {
      userDragging = false;
      setIsDragging(false);
      propsRef.current.onDragStateChange?.(false);
      if (isSoftwareGl) requestSoftwareRender();
    };

    const onControlChange = () => {
      syncAzimuthReadout();
      if (isSoftwareGl) requestSoftwareRender();
    };

    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);
    controls.addEventListener('change', onControlChange);

    // Imperative API bridge
    sceneBridgeRef.current = {
      selectModel(nextId: ShowcaseCameraModelId) {
        if (currentVisibleId === nextId) return;
        currentVisibleId = nextId;
        rigs.forEach((rig, id) => {
          rig.root.visible = id === nextId;
        });
        if (isSoftwareGl) {
          requestSoftwareRender();
        }
      },
      rotateByDegrees(deltaDeg: number) {
        scratchOffset.copy(camera.position).sub(controls.target);
        scratchSpherical.setFromVector3(scratchOffset);
        const targetAz = scratchSpherical.theta + (deltaDeg * Math.PI) / 180;
        if (isSoftwareGl || propsRef.current.reducedMotion) {
          applyImmediateSpherical(
            targetAz,
            scratchSpherical.phi,
            scratchSpherical.radius
          );
        } else {
          tweenTargetAzimuth = targetAz;
          tweenTargetPolar = scratchSpherical.phi;
          tweenTargetRadius = scratchSpherical.radius;
          tweenActive = true;
        }
      },
      spinFull360() {
        scratchOffset.copy(camera.position).sub(controls.target);
        scratchSpherical.setFromVector3(scratchOffset);
        if (isSoftwareGl || propsRef.current.reducedMotion) {
          applyImmediateSpherical(
            scratchSpherical.theta + Math.PI * 0.5,
            scratchSpherical.phi,
            scratchSpherical.radius
          );
        } else {
          tweenTargetAzimuth = scratchSpherical.theta + Math.PI * 2;
          tweenTargetPolar = ORBIT_PRESETS.hero.polarRad;
          tweenTargetRadius = computeResponsiveDistance(
            ORBIT_PRESETS.hero.distance,
            camera.aspect
          );
          tweenActive = true;
        }
      },
      applyPreset(presetId: OrbitSphericalPreset['id']) {
        const preset = ORBIT_PRESETS[presetId];
        const targetDist = computeResponsiveDistance(
          preset.distance,
          camera.aspect
        );
        if (isSoftwareGl || propsRef.current.reducedMotion) {
          applyImmediateSpherical(
            preset.azimuthRad,
            preset.polarRad,
            targetDist
          );
        } else {
          tweenTargetAzimuth = preset.azimuthRad;
          tweenTargetPolar = preset.polarRad;
          tweenTargetRadius = targetDist;
          tweenActive = true;
        }
      },
      resetView() {
        const preset = ORBIT_PRESETS.hero;
        const targetDist = computeResponsiveDistance(
          preset.distance,
          camera.aspect
        );
        if (isSoftwareGl || propsRef.current.reducedMotion) {
          applyImmediateSpherical(
            preset.azimuthRad,
            preset.polarRad,
            targetDist
          );
        } else {
          tweenTargetAzimuth = preset.azimuthRad;
          tweenTargetPolar = preset.polarRad;
          tweenTargetRadius = targetDist;
          tweenActive = true;
        }
      },
    };

    // Context lost/restored safety handlers
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
      if (isSoftwareGl) requestSoftwareRender();
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);
    canvas.addEventListener('webglcontextrestored', onContextRestored, false);

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const w = Math.max(200, Math.round(entry.contentRect.width));
      const h = Math.max(200, Math.round(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (isSoftwareGl) requestSoftwareRender();
    });
    resizeObserver.observe(mountEl);

    // GPU continuous 60fps loop OR software on-demand initial frame
    let rafId = 0;
    let lastTimeMs = performance.now();
    let elapsedSec = 0;

    if (isSoftwareGl) {
      requestSoftwareRender();
    } else {
      const tick = (nowMs: number) => {
        if (disposed) return;
        rafId = window.requestAnimationFrame(tick);
        if (contextLost) return;

        const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTimeMs) / 1000));
        lastTimeMs = nowMs;
        elapsedSec += dt;

        const activeRig = rigs.get(currentVisibleId);
        if (activeRig && !propsRef.current.reducedMotion) {
          // Subtle studio levitation & lifelike motorized PTZ micro-scan
          activeRig.root.position.y =
            activeRig.baseY + Math.sin(elapsedSec * 1.45) * 0.028;
          activeRig.turretGroup.rotation.y = Math.sin(elapsedSec * 0.72) * 0.14;
          activeRig.turretGroup.rotation.x =
            Math.sin(elapsedSec * 0.55 + 0.8) * 0.04;
          activeRig.statusLedMaterial.emissiveIntensity =
            1.15 + Math.sin(elapsedSec * 2.8) * 0.45;
        }

        if (tweenActive && !userDragging) {
          scratchOffset.copy(camera.position).sub(controls.target);
          scratchSpherical.setFromVector3(scratchOffset);

          const nextTheta = dampValue(
            scratchSpherical.theta,
            tweenTargetAzimuth,
            5.6,
            dt
          );
          const nextPhi = dampValue(
            scratchSpherical.phi,
            tweenTargetPolar,
            5.6,
            dt
          );
          const nextRadius = dampValue(
            scratchSpherical.radius,
            tweenTargetRadius,
            5.6,
            dt
          );

          scratchSpherical.theta = nextTheta;
          scratchSpherical.phi = nextPhi;
          scratchSpherical.radius = nextRadius;
          scratchOffset.setFromSpherical(scratchSpherical);
          camera.position.copy(controls.target).add(scratchOffset);

          if (
            Math.abs(nextTheta - tweenTargetAzimuth) < 0.004 &&
            Math.abs(nextPhi - tweenTargetPolar) < 0.004 &&
            Math.abs(nextRadius - tweenTargetRadius) < 0.006
          ) {
            tweenActive = false;
          }
        } else if (
          propsRef.current.autoOrbit &&
          !propsRef.current.reducedMotion &&
          !userDragging
        ) {
          // Smooth continuous 360° presentation rotation when user isn't dragging
          scratchOffset.copy(camera.position).sub(controls.target);
          scratchSpherical.setFromVector3(scratchOffset);
          scratchSpherical.theta += dt * 0.28;
          scratchOffset.setFromSpherical(scratchSpherical);
          camera.position.copy(controls.target).add(scratchOffset);
        }

        controls.update();
        syncAzimuthReadout();
        renderer.render(scene, camera);
      };

      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      sceneBridgeRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      rigs.forEach((rig) => rig.dispose());
      rigs.clear();
      floorShadowGeo.dispose();
      floorShadowMat.dispose();
      floorRingGeo.dispose();
      floorRingMat.dispose();
      textureBundle.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentElement === mountEl) {
        mountEl.removeChild(canvas);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        data-testid="camera-3d-stage"
        data-model-id={activeModelId}
        data-azimuth={compassDeg}
        className="relative flex h-full w-full items-center justify-center select-none"
      >
        <img
          src={fallbackImage}
          alt={productName}
          className="h-[88%] w-[88%] object-contain drop-shadow-[0_26px_38px_rgba(0,0,0,0.72)]"
        />
      </div>
    );
  }

  return (
    <div
      data-testid="camera-3d-stage"
      data-model-id={activeModelId}
      data-azimuth={compassDeg}
      data-software-gl={softwareMode ? 'true' : 'false'}
      role="region"
      aria-label={`Interactive 3D 360-degree showcase of ${productName}. Drag horizontally or vertically to inspect every angle.`}
      className={`relative h-full w-full select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Dedicated empty WebGL mount container — never shares children with React */}
      <div ref={canvasMountRef} className="h-full w-full" />
    </div>
  );
});
