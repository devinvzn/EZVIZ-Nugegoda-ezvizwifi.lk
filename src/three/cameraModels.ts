import * as THREE from 'three';
import type { ShowcaseCameraModelId } from './cameraMath';
import type { CameraTextureBundle } from './cameraTextures';

export interface BuiltCameraRig {
  id: ShowcaseCameraModelId;
  root: THREE.Group;
  turretGroup: THREE.Group;
  statusLedMaterial: THREE.MeshStandardMaterial;
  baseY: number;
  dispose: () => void;
}

interface SharedMaterials {
  matteWhite: THREE.MeshPhysicalMaterial;
  satinWhite: THREE.MeshPhysicalMaterial;
  seamDark: THREE.MeshStandardMaterial;
  matteBlack: THREE.MeshStandardMaterial;
  glossBlack: THREE.MeshPhysicalMaterial;
  anodizedMetal: THREE.MeshStandardMaterial;
  brushedChrome: THREE.MeshStandardMaterial;
  glassOptic: THREE.MeshPhysicalMaterial;
  logoDecal: THREE.MeshStandardMaterial;
  spotlightFace: THREE.MeshStandardMaterial;
  pirDiffuser: THREE.MeshPhysicalMaterial;
  specPlate: THREE.MeshStandardMaterial;
  statusLed: THREE.MeshStandardMaterial;
  rubberSeal: THREE.MeshStandardMaterial;
}

function createSharedMaterials(
  textures: CameraTextureBundle,
  isSoftwareGl: boolean
): SharedMaterials {
  const matteWhite = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E6EBF1'),
    roughness: 0.48,
    metalness: 0.02,
    clearcoat: 0.12,
    clearcoatRoughness: 0.46,
    bumpMap: textures.polymerBump,
    bumpScale: 0.0024,
    roughnessMap: textures.polymerRoughness,
    envMapIntensity: 0.78,
  });

  const satinWhite = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#DCE3EC'),
    roughness: 0.4,
    metalness: 0.03,
    clearcoat: 0.2,
    clearcoatRoughness: 0.34,
    bumpMap: textures.polymerBump,
    bumpScale: 0.0016,
    envMapIntensity: 0.85,
  });

  const seamDark = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1B2028'),
    roughness: 0.72,
    metalness: 0.08,
  });

  const matteBlack = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#171B22'),
    roughness: 0.38,
    metalness: 0.08,
    bumpMap: textures.polymerBump,
    bumpScale: 0.0016,
    envMapIntensity: 1.05,
  });

  const glossBlack = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#0E1117'),
    roughness: 0.12,
    metalness: 0.08,
    clearcoat: 0.95,
    clearcoatRoughness: 0.07,
    envMapIntensity: 1.35,
  });

  const anodizedMetal = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#272D38'),
    roughness: 0.32,
    metalness: 0.78,
    envMapIntensity: 1.25,
  });

  const brushedChrome = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#CBD5E1'),
    roughness: 0.24,
    metalness: 0.85,
    envMapIntensity: 1.3,
  });

  // Per threejs/SKILL.md: skip heavy transmission pass on software WebGL, use crisp translucent physical glass
  const glassOptic = isSoftwareGl
    ? new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#BFD9FF'),
        roughness: 0.06,
        metalness: 0.05,
        transparent: true,
        opacity: 0.28,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.6,
        depthWrite: false,
      })
    : new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#E0F2FE'),
        roughness: 0.04,
        metalness: 0,
        transmission: 0.92,
        thickness: 0.16,
        ior: 1.52,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        envMapIntensity: 1.65,
      });

  const logoDecal = new THREE.MeshStandardMaterial({
    map: textures.ezvizLogoDecal,
    transparent: true,
    roughness: 0.52,
    metalness: 0.04,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });

  const spotlightFace = new THREE.MeshStandardMaterial({
    map: textures.spotlightReflector,
    roughness: 0.26,
    metalness: 0.45,
    emissive: new THREE.Color('#FEF9C3'),
    emissiveIntensity: 0.08,
    envMapIntensity: 1.15,
  });

  const pirDiffuser = new THREE.MeshPhysicalMaterial({
    map: textures.pirFresnel,
    color: new THREE.Color('#D5DBE5'),
    roughness: 0.34,
    metalness: 0.05,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
    emissive: new THREE.Color('#FEF3C7'),
    emissiveIntensity: 0.06,
    envMapIntensity: 1.1,
  });

  const specPlate = new THREE.MeshStandardMaterial({
    map: textures.rearSpecPlate,
    roughness: 0.58,
    metalness: 0.04,
  });

  const statusLed = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#38BDF8'),
    emissive: new THREE.Color('#38BDF8'),
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.1,
  });

  const rubberSeal = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#232730'),
    roughness: 0.82,
    metalness: 0.02,
  });

  return {
    matteWhite,
    satinWhite,
    seamDark,
    matteBlack,
    glossBlack,
    anodizedMetal,
    brushedChrome,
    glassOptic,
    logoDecal,
    spotlightFace,
    pirDiffuser,
    specPlate,
    statusLed,
    rubberSeal,
  };
}

/**
 * Helper to create a rounded rectangle Shape centered at (0, 0).
 */
function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const cr = Math.min(r, hw, hh);
  s.moveTo(-hw + cr, -hh);
  s.lineTo(hw - cr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  s.lineTo(hw, hh - cr);
  s.quadraticCurveTo(hw, hh, hw - cr, hh);
  s.lineTo(-hw + cr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  s.lineTo(-hw, -hh + cr);
  s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return s;
}

/**
 * Builds a multi-element optical camera lens assembly (bezel ring, stepped metallic barrel,
 * printed concentric optic face, and domed anti-reflective glass lens).
 */
function buildLensAssembly(
  outerRadius: number,
  lensTexture: THREE.CanvasTexture,
  mats: SharedMaterials,
  depth = 0.09
): THREE.Group {
  const g = new THREE.Group();

  // Outer sculpted matte-black collar
  const outerBezel = new THREE.Mesh(
    new THREE.TorusGeometry(outerRadius, outerRadius * 0.12, 20, 48),
    mats.glossBlack
  );
  outerBezel.position.z = depth * 0.28;
  g.add(outerBezel);

  // Machined anodized inner ring
  const innerRing = new THREE.Mesh(
    new THREE.CylinderGeometry(
      outerRadius * 0.92,
      outerRadius * 0.98,
      depth,
      44,
      1,
      true
    ),
    mats.anodizedMetal
  );
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.z = depth * 0.45;
  g.add(innerRing);

  // Subtle machined metallic trim lip
  const trimRing = new THREE.Mesh(
    new THREE.TorusGeometry(outerRadius * 0.84, outerRadius * 0.035, 14, 44),
    mats.anodizedMetal
  );
  trimRing.position.z = depth * 0.82;
  g.add(trimRing);

  // High-res optical baffle & iris disc
  const opticMat = new THREE.MeshStandardMaterial({
    map: lensTexture,
    roughness: 0.18,
    metalness: 0.22,
    envMapIntensity: 1.35,
  });
  const opticFace = new THREE.Mesh(
    new THREE.CircleGeometry(outerRadius * 0.84, 44),
    opticMat
  );
  opticFace.position.z = depth * 0.56;
  g.add(opticFace);

  // Domed curved clear optical glass cover
  const glassDome = new THREE.Mesh(
    new THREE.SphereGeometry(
      outerRadius * 0.85,
      36,
      18,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.36
    ),
    mats.glassOptic
  );
  glassDome.rotation.x = Math.PI / 2;
  glassDome.position.z = depth * 0.24;
  g.add(glassDome);

  return g;
}

/**
 * Builds one recessed circular spotlight / IR LED emitter dome.
 */
function buildSpotlightEmitter(
  radius: number,
  mats: SharedMaterials
): THREE.Group {
  const g = new THREE.Group();

  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.05, radius * 0.16, 12, 28),
    mats.anodizedMetal
  );
  g.add(bezel);

  const cup = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.96, 28),
    mats.spotlightFace
  );
  cup.position.z = 0.005;
  g.add(cup);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(
      radius * 0.98,
      20,
      12,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.42
    ),
    mats.glassOptic
  );
  dome.rotation.x = Math.PI / 2;
  dome.position.z = -radius * 0.34;
  g.add(dome);

  return g;
}

/**
 * Builds the iconic EZVIZ curved cylindrical cheek-shroud body (used on H8c Pro and H9c lower body)
 * with a clean smooth front arch cutout exposing the motorized pan-tilt sphere.
 */
function buildCurvedShroudShell(
  radius: number,
  topY: number,
  bottomY: number,
  cutoutTopY: number,
  cutoutHalfAngle: number,
  wallThickness: number,
  material: THREE.Material
): THREE.Group {
  const group = new THREE.Group();

  // Upper closed cylinder section above the front arch cutout
  const upperHeight = topY - cutoutTopY;
  const upperCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, upperHeight, 64, 1, false),
    material
  );
  upperCyl.position.y = cutoutTopY + upperHeight / 2;
  group.add(upperCyl);

  // Lower sculpted wrap-around cradle with smooth arched front opening
  // Built as a clean procedural thick parametric shell wrapping from +cutoutHalfAngle around the back to 2PI - cutoutHalfAngle
  const radialSegs = 56;
  const heightSegs = 28;
  const outerGeo = new THREE.BufferGeometry();
  const innerGeo = new THREE.BufferGeometry();

  const buildArcSurface = (
    rScale: number,
    flipNormals: boolean
  ): THREE.BufferGeometry => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let iy = 0; iy <= heightSegs; iy++) {
      const v = iy / heightSegs; // 0 = cutoutTopY, 1 = bottomY
      const y = THREE.MathUtils.lerp(cutoutTopY, bottomY, v);

      // Gentle rounded inward taper near bottom edge like real H8c/H9c cheeks
      const taper =
        v < 0.35
          ? 1
          : Math.cos(((v - 0.35) / 0.65) * Math.PI * 0.38) * 0.9 + 0.1;
      const r = radius * rScale * taper;

      // Arched opening widens gently from top of arch into the cheeks
      const archProgress = Math.sin(Math.min(1, v * 1.45) * (Math.PI / 2));
      const openHalf =
        v < 0.04
          ? 0.02
          : THREE.MathUtils.lerp(0.12, cutoutHalfAngle, archProgress);

      // Theta=0 is +Z (front). We wrap from +openHalf around PI (-Z back) to 2PI - openHalf
      const startTheta = openHalf;
      const endTheta = Math.PI * 2 - openHalf;

      for (let ix = 0; ix <= radialSegs; ix++) {
        const u = ix / radialSegs;
        const theta = THREE.MathUtils.lerp(startTheta, endTheta, u);
        const x = Math.sin(theta) * r;
        const z = Math.cos(theta) * r;
        positions.push(x, y, z);
        uvs.push(u, 1 - v);
      }
    }

    const row = radialSegs + 1;
    for (let iy = 0; iy < heightSegs; iy++) {
      for (let ix = 0; ix < radialSegs; ix++) {
        const a = iy * row + ix;
        const b = a + 1;
        const c = a + row;
        const d = c + 1;
        if (!flipNormals) {
          indices.push(a, c, b);
          indices.push(b, c, d);
        } else {
          indices.push(a, b, c);
          indices.push(b, d, c);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3)
    );
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  outerGeo.copy(buildArcSurface(1.0, false));
  innerGeo.copy(buildArcSurface(1.0 - wallThickness / radius, true));

  const outerMesh = new THREE.Mesh(outerGeo, material);
  const innerMesh = new THREE.Mesh(innerGeo, material);
  group.add(outerMesh, innerMesh);

  // Smooth rounded bevel rim along the front arch opening so edge thickness looks authentically molded
  const rimPtsLeft: THREE.Vector3[] = [];
  const rimPtsRight: THREE.Vector3[] = [];
  const midR = radius - wallThickness * 0.45;

  for (let iy = 0; iy <= 22; iy++) {
    const v = iy / 22;
    const y = THREE.MathUtils.lerp(cutoutTopY, bottomY, v);
    const taper =
      v < 0.35
        ? 1
        : Math.cos(((v - 0.35) / 0.65) * Math.PI * 0.38) * 0.9 + 0.1;
    const r = midR * taper;
    const archProgress = Math.sin(Math.min(1, v * 1.45) * (Math.PI / 2));
    const openHalf =
      v < 0.04
        ? 0.02
        : THREE.MathUtils.lerp(0.12, cutoutHalfAngle, archProgress);

    rimPtsRight.push(
      new THREE.Vector3(Math.sin(openHalf) * r, y, Math.cos(openHalf) * r)
    );
    rimPtsLeft.push(
      new THREE.Vector3(-Math.sin(openHalf) * r, y, Math.cos(openHalf) * r)
    );
  }

  const archCurve = new THREE.CatmullRomCurve3([
    ...rimPtsLeft.slice().reverse(),
    ...rimPtsRight.slice(1),
  ]);
  const rimMesh = new THREE.Mesh(
    new THREE.TubeGeometry(archCurve, 44, wallThickness * 0.56, 12, false),
    material
  );
  group.add(rimMesh);

  return group;
}

/**
 * Builds the characteristic sculpted L-shaped rear mounting arm + chamfered wall plate
 * with sliding release slot (shared architectural DNA of EZVIZ H8c Pro & H9c Dual).
 */
function buildRearLBracket(
  capRadius: number,
  capTopY: number,
  capHeight: number,
  mats: SharedMaterials
): THREE.Group {
  const g = new THREE.Group();

  // Seamless cylindrical top cap
  const topCap = new THREE.Mesh(
    new THREE.CylinderGeometry(capRadius, capRadius, capHeight, 64),
    mats.matteWhite
  );
  topCap.position.y = capTopY - capHeight / 2;
  g.add(topCap);

  // Subtle beveled top edge ring on cap
  const capBevel = new THREE.Mesh(
    new THREE.TorusGeometry(capRadius - 0.028, 0.028, 12, 64),
    mats.matteWhite
  );
  capBevel.rotation.x = Math.PI / 2;
  capBevel.position.y = capTopY - 0.022;
  g.add(capBevel);

  // Horizontal beveled arm extending straight rearward (-Z) from top cap
  const armWidth = capRadius * 0.88;
  const armLength = 0.72;
  const armShape = roundedRectShape(armWidth, capHeight * 0.96, 0.045);
  const armGeo = new THREE.ExtrudeGeometry(armShape, {
    depth: armLength,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.016,
    bevelSegments: 3,
  });
  armGeo.translate(0, 0, -armLength);
  const armMesh = new THREE.Mesh(armGeo, mats.matteWhite);
  armMesh.position.set(0, capTopY - capHeight * 0.52, -capRadius * 0.56);
  g.add(armMesh);

  // Side recessed release clip groove on both sides of the arm
  for (const side of [-1, 1]) {
    const slot = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.024, 0.34),
      mats.seamDark
    );
    slot.position.set(
      side * (armWidth / 2 + 0.01),
      capTopY - capHeight * 0.48,
      -capRadius * 0.56 - armLength * 0.55
    );
    g.add(slot);

    const clipTab = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, 0.09, 0.12),
      mats.satinWhite
    );
    clipTab.position.set(
      side * (armWidth / 2 + 0.012),
      capTopY - capHeight * 0.54,
      -capRadius * 0.56 - armLength * 0.82
    );
    g.add(clipTab);
  }

  // Vertical chamfered wall-mount bracket plate
  const plateW = capRadius * 0.94;
  const plateH = 0.76;
  const plateShape = roundedRectShape(plateW, plateH, 0.07);
  const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  const plateMesh = new THREE.Mesh(plateGeo, mats.matteWhite);
  plateMesh.position.set(
    0,
    capTopY - plateH * 0.52,
    -capRadius * 0.56 - armLength - 0.12
  );
  g.add(plateMesh);

  // Structural gusset rib under the L-junction
  const gussetShape = new THREE.Shape();
  gussetShape.moveTo(0, 0);
  gussetShape.lineTo(0.42, 0);
  gussetShape.lineTo(0.42, -0.44);
  gussetShape.lineTo(0.08, -0.14);
  gussetShape.closePath();

  const gussetGeo = new THREE.ExtrudeGeometry(gussetShape, {
    depth: armWidth * 0.78,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  gussetGeo.rotateY(Math.PI / 2);
  gussetGeo.translate(-(armWidth * 0.78) / 2, 0, 0);
  const gusset = new THREE.Mesh(gussetGeo, mats.satinWhite);
  gusset.position.set(
    0,
    capTopY - capHeight + 0.02,
    -capRadius * 0.56 - armLength + 0.42
  );
  g.add(gusset);

  // Rear mounting screw bosses & compliance label (visible when rotating 180°)
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(plateW * 0.72, plateH * 0.44),
    mats.specPlate
  );
  label.rotation.y = Math.PI;
  label.position.set(
    0,
    capTopY - plateH * 0.54,
    -capRadius * 0.56 - armLength - 0.145
  );
  g.add(label);

  // 4 stainless wall-mount screw head details in corners of rear plate
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const screw = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, 0.02, 16),
        mats.brushedChrome
      );
      screw.rotation.x = Math.PI / 2;
      screw.position.set(
        sx * (plateW * 0.35),
        capTopY - plateH * 0.52 + sy * (plateH * 0.36),
        -capRadius * 0.56 - armLength - 0.135
      );
      g.add(screw);
    }
  }

  return g;
}

/**
 * Helper to wrap a curved transparent EZVIZ logo decal onto a cylindrical surface.
 */
function createCylinderDecal(
  radius: number,
  height: number,
  arcAngle: number,
  yPos: number,
  mats: SharedMaterials,
  centerTheta = 0
): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(
    radius,
    radius,
    height,
    24,
    1,
    true,
    centerTheta - arcAngle / 2,
    arcAngle
  );
  const mesh = new THREE.Mesh(geo, mats.logoDecal);
  mesh.position.y = yPos;
  return mesh;
}

/**
 * Builds the motorized obsidian PTZ camera sphere shared by H8c Pro & H9c Dual (4 symmetric spotlights + center lens)
 * using a true flattened-front Lathe profile so the recessed optical faceplate, multi-element lens barrel,
 * and all 4 glass-domed spotlight emitters sit crisply on the front face with zero sphere clipping.
 */
function buildMotorizedPtzBall(
  ballRadius: number,
  lensTexture: THREE.CanvasTexture,
  mats: SharedMaterials
): THREE.Group {
  const turret = new THREE.Group();

  // Flattened-front sphere LatheGeometry rotated so flat circular faceplate faces +Z
  const flatZ = ballRadius * 0.82;
  const maxTheta = Math.acos(flatZ / ballRadius); // angle from +Z pole where flat face meets sphere
  const profilePts: THREE.Vector2[] = [new THREE.Vector2(0, flatZ)];
  const steps = 36;
  for (let i = 0; i <= steps; i++) {
    const theta = THREE.MathUtils.lerp(maxTheta, Math.PI, i / steps);
    profilePts.push(
      new THREE.Vector2(
        Math.sin(theta) * ballRadius,
        Math.cos(theta) * ballRadius
      )
    );
  }
  const ballGeo = new THREE.LatheGeometry(profilePts, 56);
  ballGeo.rotateX(Math.PI / 2); // +Y axis of Lathe -> +Z front face
  const sphere = new THREE.Mesh(ballGeo, mats.matteBlack);
  turret.add(sphere);

  // Subtle glossy outer chamfer bezel ring framing the flat front optical face
  const faceRadius = Math.sin(maxTheta) * ballRadius;
  const faceBezel = new THREE.Mesh(
    new THREE.TorusGeometry(faceRadius * 0.99, 0.014, 14, 52),
    mats.glossBlack
  );
  faceBezel.position.z = flatZ;
  turret.add(faceBezel);

  // Slight satin-black front optical plate disc
  const facePlate = new THREE.Mesh(
    new THREE.CircleGeometry(faceRadius * 0.985, 52),
    mats.matteBlack
  );
  facePlate.position.z = flatZ + 0.002;
  turret.add(facePlate);

  // Central protruding multi-element optical lens barrel
  const lens = buildLensAssembly(ballRadius * 0.34, lensTexture, mats, 0.085);
  lens.position.z = flatZ + 0.004;
  turret.add(lens);

  // 4 symmetric circular spotlight/IR emitters arranged cleanly in a 2×2 square around the lens
  const offset = faceRadius * 0.56;
  const corners: Array<[number, number]> = [
    [-offset, offset],
    [offset, offset],
    [-offset, -offset],
    [offset, -offset],
  ];
  for (const [cx, cy] of corners) {
    const emitter = buildSpotlightEmitter(ballRadius * 0.122, mats);
    emitter.position.set(cx, cy, flatZ + 0.012);
    turret.add(emitter);
  }

  // Tiny top status LED & bottom microphone pinhole
  const statusLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.017, 12, 12),
    mats.statusLed
  );
  statusLed.position.set(0, faceRadius * 0.78, flatZ + 0.006);
  turret.add(statusLed);

  const micHole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.02, 14),
    mats.seamDark
  );
  micHole.rotation.x = Math.PI / 2;
  micHole.position.set(0, -faceRadius * 0.76, flatZ + 0.004);
  turret.add(micHole);

  // Underside rubberized MicroSD / Reset slot cover
  const sdCover = new THREE.Mesh(
    new THREE.CylinderGeometry(ballRadius * 0.3, ballRadius * 0.28, 0.03, 24),
    mats.rubberSeal
  );
  sdCover.position.set(0, -ballRadius * 0.96, 0.08);
  turret.add(sdCover);

  return turret;
}

/**
 * 1. EZVIZ H8c Pro 4K Outdoor Pan & Tilt
 * Faithful to /src/assets/images/official/h8c-pro-4k.png
 */
function buildH8cPro4K(
  textures: CameraTextureBundle,
  isSoftwareGl: boolean
): BuiltCameraRig {
  const mats = createSharedMaterials(textures, isSoftwareGl);
  const root = new THREE.Group();
  root.name = 'ezviz-h8c-pro-4k';

  const bodyR = 0.72;
  const topY = 0.92;
  const capH = 0.18;

  // Rear L-shaped wall mount & top cap
  const bracket = buildRearLBracket(bodyR, topY, capH, mats);
  root.add(bracket);

  // Crisp dark horizontal pan seam under top cap
  const panSeam = new THREE.Mesh(
    new THREE.CylinderGeometry(bodyR + 0.002, bodyR + 0.002, 0.018, 64),
    mats.seamDark
  );
  panSeam.position.y = topY - capH - 0.006;
  root.add(panSeam);

  // Sculpted matte-white cylindrical body with arched front cutout & cheek shroud
  const shroud = buildCurvedShroudShell(
    bodyR,
    topY - capH - 0.015,
    -0.88,
    0.05,
    0.72,
    0.068,
    mats.matteWhite
  );
  root.add(shroud);

  // Crisp curved EZVIZ branding decal centered on front cylinder
  const logo = createCylinderDecal(bodyR + 0.004, 0.16, 0.84, 0.42, mats, 0);
  root.add(logo);

  // Subtle rear speaker perforation grille on back of cylinder
  for (let row = 0; row < 3; row++) {
    for (let col = -3; col <= 3; col++) {
      const ang = Math.PI + col * 0.065;
      const dot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.02, 8),
        mats.seamDark
      );
      dot.position.set(
        Math.sin(ang) * (bodyR + 0.002),
        -0.18 - row * 0.065,
        Math.cos(ang) * (bodyR + 0.002)
      );
      dot.lookAt(0, dot.position.y, 0);
      dot.rotateX(Math.PI / 2);
      root.add(dot);
    }
  }

  // Motorized obsidian pan-tilt sphere nested cleanly inside cheeks
  const turretGroup = buildMotorizedPtzBall(0.555, textures.lens4K, mats);
  turretGroup.position.set(0, -0.44, 0.05);
  root.add(turretGroup);

  // Slight horizontal centering shift so camera + rear bracket balance around origin
  root.position.set(0, 0.02, 0.22);

  return createRigHandle('ezviz-h8c-pro-4k', root, turretGroup, mats);
}

/**
 * 2. EZVIZ H9c Dual-Lens 3K Outdoor PTZ
 * Faithful to /src/assets/images/official/h9c-dual-3k.png
 */
function buildH9cDual3K(
  textures: CameraTextureBundle,
  isSoftwareGl: boolean
): BuiltCameraRig {
  const mats = createSharedMaterials(textures, isSoftwareGl);
  const root = new THREE.Group();
  root.name = 'ezviz-h9c-dual-lens';

  const bodyR = 0.69;
  const topY = 1.08;
  const capH = 0.16;

  // Rear L-shaped wall mount & top cap
  const bracket = buildRearLBracket(bodyR, topY, capH, mats);
  root.add(bracket);

  // Upper fixed wide-angle collar cylinder
  const upperCollarTop = topY - capH - 0.008;
  const upperCollarH = 0.48;
  const upperCollarCenterY = upperCollarTop - upperCollarH / 2;
  const upperCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(bodyR, bodyR, upperCollarH, 64),
    mats.matteWhite
  );
  upperCollar.position.y = upperCollarCenterY;
  root.add(upperCollar);

  // Upper glossy piano-black curved pill visor inset across front face
  const visorGroup = new THREE.Group();
  visorGroup.position.y = upperCollarCenterY + 0.01;
  const visorR = bodyR + 0.018;
  const visorH = 0.31;
  const visorArc = 1.24;

  // Curved glossy visor faceplate
  const visorBand = new THREE.Mesh(
    new THREE.CylinderGeometry(
      visorR,
      visorR,
      visorH,
      40,
      1,
      true,
      -visorArc / 2,
      visorArc
    ),
    mats.glossBlack
  );
  visorGroup.add(visorBand);

  // Rounded capsule end-caps on left & right of the glossy visor
  for (const side of [-1, 1]) {
    const endTheta = side * (visorArc / 2);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(visorH / 2, visorH / 2, 0.06, 24),
      mats.glossBlack
    );
    cap.rotation.x = Math.PI / 2;
    cap.rotation.z = -endTheta;
    cap.position.set(
      Math.sin(endTheta) * (visorR - 0.025),
      0,
      Math.cos(endTheta) * (visorR - 0.025)
    );
    visorGroup.add(cap);
  }

  // Upper fixed wide-angle lens centered inside visor
  const upperLens = buildLensAssembly(0.145, textures.lens3K, mats, 0.065);
  upperLens.position.set(0, 0, visorR - 0.015);
  visorGroup.add(upperLens);

  // Flanking dual spotlight/IR domes inside the upper visor
  for (const side of [-1, 1]) {
    const theta = side * 0.42;
    const spot = buildSpotlightEmitter(0.068, mats);
    spot.position.set(
      Math.sin(theta) * (visorR + 0.006),
      0,
      Math.cos(theta) * (visorR + 0.006)
    );
    spot.rotation.y = theta;
    visorGroup.add(spot);
  }
  root.add(visorGroup);

  // Crisp mid-body pan separation seam below upper fixed lens collar
  const midSeamY = upperCollarTop - upperCollarH - 0.008;
  const midSeam = new THREE.Mesh(
    new THREE.CylinderGeometry(bodyR + 0.003, bodyR + 0.003, 0.018, 64),
    mats.seamDark
  );
  midSeam.position.y = midSeamY;
  root.add(midSeam);

  // Dual iconic tall white hinged Wi-Fi paddle antennas mounted left & right
  const paddleShape = roundedRectShape(0.135, 1.02, 0.065);
  const paddleGeo = new THREE.ExtrudeGeometry(paddleShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.016,
    bevelSegments: 3,
  });
  paddleGeo.center();

  for (const side of [-1, 1]) {
    const antGroup = new THREE.Group();
    antGroup.position.set(side * (bodyR + 0.058), midSeamY + 0.16, -0.02);

    // Articulated side knuckle hinge
    const hinge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.12, 24),
      mats.satinWhite
    );
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(-side * 0.045, 0.36, 0);
    antGroup.add(hinge);

    // Tall vertical rounded white Wi-Fi paddle hanging cleanly along side
    const paddle = new THREE.Mesh(paddleGeo, mats.matteWhite);
    paddle.rotation.y = Math.PI / 2;
    paddle.position.set(side * 0.025, -0.06, 0);
    antGroup.add(paddle);

    root.add(antGroup);
  }

  // Lower sculpted cylindrical body with arched front cutout
  const lowerShroud = buildCurvedShroudShell(
    bodyR,
    midSeamY - 0.009,
    -0.98,
    -0.06,
    0.72,
    0.065,
    mats.matteWhite
  );
  root.add(lowerShroud);

  // EZVIZ logo printed below the mid seam above lower arch
  const logo = createCylinderDecal(bodyR + 0.004, 0.15, 0.82, 0.2, mats, 0);
  root.add(logo);

  // Lower motorized telephoto PTZ sphere
  const turretGroup = buildMotorizedPtzBall(0.53, textures.lens3K, mats);
  turretGroup.position.set(0, -0.54, 0.05);
  root.add(turretGroup);

  root.position.set(0, -0.02, 0.2);

  return createRigHandle('ezviz-h9c-dual-lens', root, turretGroup, mats);
}

/**
 * 3. EZVIZ HB8 / H8B 2K+ Battery Pan & Tilt
 * Faithful to /src/assets/images/official/hb8.png
 * Uses a mathematically exact polar-aligned SphereGeometry shell rotated toward the front
 * cutout direction so the circular opening has ZERO jagged grid artifacts.
 */
function buildHB8WireFree(
  textures: CameraTextureBundle,
  isSoftwareGl: boolean
): BuiltCameraRig {
  const mats = createSharedMaterials(textures, isSoftwareGl);
  const root = new THREE.Group();
  root.name = 'ezviz-hb8-wirefree';

  const sphereR = 0.88;
  const sphereCenterY = -0.28;
  const openingAngle = 0.76; // circular front aperture half-angle

  // Mathematically smooth spherical outer shell aligned along front-lower cutout axis
  const shellGroup = new THREE.Group();
  shellGroup.position.y = sphereCenterY;

  const orientedShell = new THREE.Group();
  // Rotate standard sphere (+Y pole) down to point toward (0, -0.16, +1) front-lower opening
  orientedShell.rotation.x = Math.PI / 2 + 0.16;

  // Outer shell: phi starts at openingAngle (smooth circular front opening) to PI (solid back)
  const outerGeo = new THREE.SphereGeometry(
    sphereR,
    64,
    44,
    0,
    Math.PI * 2,
    openingAngle,
    Math.PI - openingAngle
  );
  const outerMesh = new THREE.Mesh(outerGeo, mats.matteWhite);
  orientedShell.add(outerMesh);

  // Inner wall of shell (BackSide) giving real injection-molded plastic wall thickness
  const innerGeo = new THREE.SphereGeometry(
    sphereR - 0.06,
    64,
    36,
    0,
    Math.PI * 2,
    openingAngle,
    Math.PI - openingAngle
  );
  const innerMat = mats.satinWhite.clone();
  innerMat.side = THREE.BackSide;
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  orientedShell.add(innerMesh);

  // Razor-smooth molded torus lip joining outer & inner shell around the front opening
  const rimTorus = new THREE.Mesh(
    new THREE.TorusGeometry(
      (sphereR - 0.03) * Math.sin(openingAngle),
      0.034,
      18,
      64
    ),
    mats.matteWhite
  );
  rimTorus.rotation.x = Math.PI / 2;
  rimTorus.position.y = (sphereR - 0.03) * Math.cos(openingAngle);
  orientedShell.add(rimTorus);

  // Subtle recessed dark interior shadow gasket behind lip
  const gasket = new THREE.Mesh(
    new THREE.TorusGeometry(
      (sphereR - 0.068) * Math.sin(openingAngle),
      0.02,
      12,
      56
    ),
    mats.seamDark
  );
  gasket.rotation.x = Math.PI / 2;
  gasket.position.y = (sphereR - 0.068) * Math.cos(openingAngle) - 0.01;
  orientedShell.add(gasket);

  shellGroup.add(orientedShell);

  // Crisp side-cheek EZVIZ logo decal positioned on the right cheek of the white sphere (signature HB8 look)
  const cheekDecalGeo = new THREE.SphereGeometry(
    sphereR + 0.005,
    24,
    12,
    Math.PI * 0.06,
    0.52,
    Math.PI * 0.44,
    0.17
  );
  const cheekDecal = new THREE.Mesh(cheekDecalGeo, mats.logoDecal);
  cheekDecal.rotation.y = Math.PI * 0.04;
  shellGroup.add(cheekDecal);

  root.add(shellGroup);

  // Inner High-Gloss Piano-Black Motorized Pan-Tilt Sphere
  const turretGroup = new THREE.Group();
  turretGroup.position.set(0, sphereCenterY - 0.05, 0.07);
  const innerBallR = 0.72;

  const blackBall = new THREE.Mesh(
    new THREE.SphereGeometry(innerBallR, 52, 40),
    mats.glossBlack
  );
  turretGroup.add(blackBall);

  // Subtle horizontal contour seam across glossy black dome
  const visorLine = new THREE.Mesh(
    new THREE.TorusGeometry(innerBallR + 0.002, 0.006, 8, 56),
    mats.seamDark
  );
  visorLine.rotation.x = Math.PI / 2 - 0.14;
  visorLine.position.y = 0.08;
  turretGroup.add(visorLine);

  // Recessed central multi-element optical lens protruding cleanly at front of black dome
  const mainLens = buildLensAssembly(0.21, textures.lens2K, mats, 0.085);
  mainLens.position.set(0, -0.05, innerBallR * 0.92);
  mainLens.rotation.x = 0.06;
  turretGroup.add(mainLens);

  // Top status LED & flanking IR sensor windows
  const hb8Led = new THREE.Mesh(
    new THREE.SphereGeometry(0.017, 12, 12),
    mats.statusLed
  );
  hb8Led.position.set(0, 0.23, innerBallR * 0.945);
  turretGroup.add(hb8Led);

  for (const side of [-1, 1]) {
    const irDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.038, 20),
      mats.anodizedMetal
    );
    irDot.position.set(side * 0.31, -0.05, innerBallR * 0.91);
    irDot.rotation.y = side * 0.36;
    turretGroup.add(irDot);
  }

  // Distinctive curved lower frosted PIR & dual-spotlight diffuser crescent window
  const pirGeo = new THREE.SphereGeometry(
    innerBallR + 0.01,
    32,
    14,
    -0.52 + Math.PI / 2,
    1.04,
    Math.PI * 0.64,
    0.25
  );
  const pirMesh = new THREE.Mesh(pirGeo, mats.pirDiffuser);
  pirMesh.rotation.y = -Math.PI / 2;
  turretGroup.add(pirMesh);

  root.add(turretGroup);

  // Top Swivel Collar + Sleek Cantilevered Horizontal Arm + Rectangular Rear Wall-Mount Bracket
  const neckY = sphereCenterY + sphereR * 0.92;

  // Dark pan bearing gap ring between sphere and top swivel cap
  const bearingRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.44, 0.05, 48),
    mats.seamDark
  );
  bearingRing.position.y = neckY + 0.015;
  root.add(bearingRing);

  // Sculpted cylindrical swivel head disc atop the white sphere
  const swivelDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.54, 0.19, 56),
    mats.matteWhite
  );
  swivelDisc.position.y = neckY + 0.125;
  root.add(swivelDisc);

  // Soft domed top cap on swivel disc
  const swivelDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 48, 16, 0, Math.PI * 2, 0, Math.PI * 0.24),
    mats.matteWhite
  );
  swivelDome.scale.y = 0.28;
  swivelDome.position.y = neckY + 0.105;
  root.add(swivelDome);

  // Cantilevered white arm extending cleanly rearward from swivel disc to rear wall mount
  const armW = 0.78;
  const armH = 0.18;
  const armLen = 0.94;
  const armShape = roundedRectShape(armW, armH, 0.07);
  const armGeo = new THREE.ExtrudeGeometry(armShape, {
    depth: armLen,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  armGeo.translate(0, 0, -armLen);
  const arm = new THREE.Mesh(armGeo, mats.matteWhite);
  arm.position.set(0, neckY + 0.135, -0.08);
  root.add(arm);

  // Underside weatherproof USB-C charging port cover under the arm
  const usbCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.025, 0.14),
    mats.rubberSeal
  );
  usbCover.position.set(0, neckY + 0.03, -0.76);
  root.add(usbCover);

  // Chamfered rectangular rear wall-mount & quick-release base
  const mountW = 1.04;
  const mountH = 0.54;
  const mountD = 0.42;
  const mountShape = roundedRectShape(mountW, mountH, 0.08);
  const mountGeo = new THREE.ExtrudeGeometry(mountShape, {
    depth: mountD,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.024,
    bevelSegments: 3,
  });
  const mountBlock = new THREE.Mesh(mountGeo, mats.matteWhite);
  mountBlock.position.set(0, neckY + 0.32, -armLen - 0.16);
  root.add(mountBlock);

  // Top removable wall-plate cap seam + sliding latch tab
  const topPlate = new THREE.Mesh(
    new THREE.BoxGeometry(mountW + 0.02, 0.085, mountD + 0.04),
    mats.satinWhite
  );
  topPlate.position.set(0, neckY + 0.59, -armLen + 0.05);
  root.add(topPlate);

  const latchTab = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.035, 0.08),
    mats.matteWhite
  );
  latchTab.position.set(0, neckY + 0.56, -armLen + 0.27);
  root.add(latchTab);

  // Rear compliance spec label
  const rearLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.34),
    mats.specPlate
  );
  rearLabel.rotation.y = Math.PI;
  rearLabel.position.set(0, neckY + 0.32, -armLen - 0.188);
  root.add(rearLabel);

  // Center overall silhouette cleanly inside the 3D stage
  root.position.set(0, -0.08, 0.32);

  return createRigHandle('ezviz-hb8-wirefree', root, turretGroup, mats);
}

function createRigHandle(
  id: ShowcaseCameraModelId,
  root: THREE.Group,
  turretGroup: THREE.Group,
  mats: SharedMaterials
): BuiltCameraRig {
  const baseY = root.position.y;
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return {
    id,
    root,
    turretGroup,
    statusLedMaterial: mats.statusLed,
    baseY,
    dispose() {
      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();

      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (obj.geometry && !disposedGeos.has(obj.geometry)) {
            disposedGeos.add(obj.geometry);
            obj.geometry.dispose();
          }
          const matList = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];
          for (const m of matList) {
            if (m && !disposedMats.has(m)) {
              disposedMats.add(m);
              m.dispose();
            }
          }
        }
      });
    },
  };
}

export function buildCameraModelById(
  id: ShowcaseCameraModelId,
  textures: CameraTextureBundle,
  isSoftwareGl: boolean
): BuiltCameraRig {
  switch (id) {
    case 'ezviz-h9c-dual-lens':
      return buildH9cDual3K(textures, isSoftwareGl);
    case 'ezviz-hb8-wirefree':
      return buildHB8WireFree(textures, isSoftwareGl);
    case 'ezviz-h8c-pro-4k':
    default:
      return buildH8cPro4K(textures, isSoftwareGl);
  }
}
