import * as THREE from 'three';
import type { CharacterDefinition } from '../data/characters';

export interface CharacterRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  cape: THREE.Mesh | null;
}

const faceTexCache = new Map<string, THREE.CanvasTexture>();
const thumbnailCache = new Map<string, string>();

export function getAnimeFaceTexture(
  skin: string,
  eyeColor: string,
  hairColor: string,
  hasBeard?: boolean
): THREE.CanvasTexture {
  const key = `${skin}-${eyeColor}-${hairColor}-${hasBeard ? 'b' : 'n'}`;
  const cached = faceTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, 512, 512);

  const drawBlush = (cx: number, cy: number) => {
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
    grad.addColorStop(0, 'rgba(230, 115, 110, 0.24)');
    grad.addColorStop(1, 'rgba(230, 115, 110, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();
  };
  drawBlush(170, 295);
  drawBlush(342, 295);

  const drawEye = (cx: number, flip: number) => {
    ctx.strokeStyle = '#14151b';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 28, 245);
    ctx.quadraticCurveTo(cx, 224, cx + 28, 246);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(cx, 254, 24, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    const irisGrad = ctx.createLinearGradient(cx, 236, cx, 274);
    irisGrad.addColorStop(0, '#0f172a');
    irisGrad.addColorStop(0.45, eyeColor);
    irisGrad.addColorStop(1, '#93c5fd');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.ellipse(cx, 255, 15, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#090b10';
    ctx.beginPath();
    ctx.ellipse(cx, 256, 7, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 5 * flip, 246, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 5 * flip, 263, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = hairColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 24, 214);
    ctx.quadraticCurveTo(cx, 206, cx + 24, 216);
    ctx.stroke();
  };

  drawEye(202, 1);
  drawEye(310, 1);

  ctx.fillStyle = 'rgba(130, 75, 55, 0.24)';
  ctx.beginPath();
  ctx.moveTo(256, 272);
  ctx.lineTo(251, 290);
  ctx.lineTo(258, 292);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(120, 58, 52, 0.85)';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(234, 326);
  ctx.quadraticCurveTo(256, 336, 278, 325);
  ctx.stroke();

  if (hasBeard) {
    ctx.fillStyle = hairColor;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(160, 315);
    ctx.quadraticCurveTo(256, 418, 352, 315);
    ctx.lineTo(352, 430);
    ctx.lineTo(160, 430);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  faceTexCache.set(key, tex);
  return tex;
}

function makeMat(
  color: string,
  roughness = 0.6,
  metalness = 0.08,
  extra?: Partial<THREE.MeshStandardMaterialParameters>
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    ...extra,
  });
}

function addCastShadow(mesh: THREE.Mesh, receive = false): THREE.Mesh {
  mesh.castShadow = true;
  mesh.receiveShadow = receive;
  return mesh;
}

function createLeg(
  xOffset: number,
  trousersMat: THREE.Material,
  secondaryMat: THREE.Material,
  bootsMat: THREE.Material,
  accentMat: THREE.Material
): THREE.Group {
  const leg = new THREE.Group();
  leg.position.set(xOffset, 0.78, 0);

  // Smooth sculpted thigh
  const thigh = addCastShadow(
    new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.24, 6, 14), trousersMat),
    true
  );
  thigh.position.set(0, -0.17, 0);
  leg.add(thigh);

  // Rounded knee guard pad
  const knee = addCastShadow(
    new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), secondaryMat)
  );
  knee.scale.set(0.95, 0.85, 0.75);
  knee.position.set(0, -0.34, 0.042);
  leg.add(knee);

  // Tapered shin & boot shaft
  const shin = addCastShadow(
    new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 6, 14), bootsMat)
  );
  shin.position.set(0, -0.5, 0);
  leg.add(shin);

  // Boot cuff ring
  const cuff = addCastShadow(
    new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.06, 0.045, 14), secondaryMat)
  );
  cuff.position.set(0, -0.42, 0);
  leg.add(cuff);

  // Sculpted rounded boot foot + toe cap (no boxy cubes!)
  const foot = addCastShadow(
    new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.11, 6, 14), bootsMat),
    true
  );
  foot.rotation.x = Math.PI / 2;
  foot.scale.set(1.05, 1, 0.78);
  foot.position.set(0, -0.66, 0.045);
  leg.add(foot);

  // Sole accent trim
  const sole = addCastShadow(
    new THREE.Mesh(new THREE.CapsuleGeometry(0.061, 0.115, 4, 12), accentMat)
  );
  sole.rotation.x = Math.PI / 2;
  sole.scale.set(1.08, 1, 0.35);
  sole.position.set(0, -0.7, 0.046);
  leg.add(sole);

  return leg;
}

function createArm(
  xOffset: number,
  primaryMat: THREE.Material,
  secondaryMat: THREE.Material,
  gloveMat: THREE.Material,
  accentMat: THREE.Material
): THREE.Group {
  const arm = new THREE.Group();
  arm.position.set(xOffset, 1.28, 0);

  // Rounded shoulder joint
  const shoulderJoint = addCastShadow(
    new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 12), primaryMat)
  );
  arm.add(shoulderJoint);

  // Upper sleeve
  const upper = addCastShadow(
    new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.18, 6, 12), primaryMat)
  );
  upper.position.set(0, -0.14, 0);
  arm.add(upper);

  // Sculpted forearm gauntlet
  const gauntlet = addCastShadow(
    new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.13, 6, 12), secondaryMat)
  );
  gauntlet.position.set(0, -0.32, 0);
  arm.add(gauntlet);

  // Wrist band
  const wrist = new THREE.Mesh(
    new THREE.TorusGeometry(0.044, 0.009, 6, 14),
    accentMat
  );
  wrist.rotation.x = Math.PI / 2;
  wrist.position.set(0, -0.39, 0);
  arm.add(wrist);

  // Gloved hand
  const hand = addCastShadow(
    new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), gloveMat)
  );
  hand.scale.set(0.92, 1.12, 0.92);
  hand.position.set(0, -0.44, 0);
  arm.add(hand);

  return arm;
}

export function buildStylizedCharacter(character: CharacterDefinition): CharacterRig {
  const p = character.palette;
  const isFemale = character.gender === 'female';

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // Ground contact shadow
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 24),
    new THREE.MeshBasicMaterial({
      color: '#090d14',
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0, 0.02, 0);
  root.add(contactShadow);

  const primaryMat = makeMat(p.primary, 0.6, 0.08);
  const secondaryMat = makeMat(p.secondary, 0.48, 0.25);
  const accentMat = makeMat(p.accent, 0.4, 0.35);
  const trousersMat = makeMat(p.trousers, 0.75, 0.05);
  const bootsMat = makeMat(p.boots, 0.5, 0.12);
  const metalMat = makeMat(p.metal, 0.2, 0.88);
  const hairMat = makeMat(p.hair, 0.65, 0.06);
  const skinMat = makeMat(p.skin, 0.58, 0.02);
  const gloveMat = makeMat('#1f242d', 0.58, 0.1);

  const shoulderX = isFemale ? 0.23 : 0.27;
  const chestTop = isFemale ? 0.168 : 0.21;
  const waistBot = isFemale ? 0.122 : 0.152;

  // Legs
  const leftLeg = createLeg(-0.105, trousersMat, secondaryMat, bootsMat, accentMat);
  const rightLeg = createLeg(0.105, trousersMat, secondaryMat, bootsMat, accentMat);
  body.add(leftLeg, rightLeg);

  // Smooth sculpted athletic torso
  const torso = addCastShadow(
    new THREE.Mesh(
      new THREE.CylinderGeometry(chestTop, waistBot, 0.5, 20),
      primaryMat
    ),
    true
  );
  torso.scale.set(1.08, 1, 0.78);
  torso.position.set(0, 1.07, 0);
  body.add(torso);

  // Rounded chest / shoulder yoke
  const upperChest = addCastShadow(
    new THREE.Mesh(new THREE.SphereGeometry(chestTop * 0.98, 18, 14), primaryMat)
  );
  upperChest.scale.set(1.12, 0.55, 0.78);
  upperChest.position.set(0, 1.29, 0);
  body.add(upperChest);

  // Pelvis / hip wrap
  const pelvis = addCastShadow(
    new THREE.Mesh(
      new THREE.SphereGeometry(waistBot * 1.1, 16, 12),
      trousersMat
    )
  );
  pelvis.scale.set(1.06, 0.62, 0.8);
  pelvis.position.set(0, 0.81, 0);
  body.add(pelvis);

  // Curved waist belt + circular metal buckle
  const belt = addCastShadow(
    new THREE.Mesh(
      new THREE.TorusGeometry(waistBot + 0.015, 0.026, 8, 22),
      secondaryMat
    )
  );
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.08, 0.82, 1);
  belt.position.set(0, 0.83, 0);
  body.add(belt);

  const buckle = addCastShadow(
    new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.022, 16), metalMat)
  );
  buckle.rotation.x = Math.PI / 2;
  buckle.position.set(0, 0.83, waistBot * 0.86 + 0.022);
  body.add(buckle);

  // Sculpted curved shoulder pauldrons (spheres/domes, not boxes)
  const leftPauldron = addCastShadow(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      secondaryMat
    )
  );
  leftPauldron.scale.set(1.15, 0.72, 1.0);
  leftPauldron.rotation.z = 0.35;
  leftPauldron.position.set(-shoulderX + 0.02, 1.29, 0);
  body.add(leftPauldron);

  const rightPauldron = addCastShadow(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      secondaryMat
    )
  );
  rightPauldron.scale.set(1.15, 0.72, 1.0);
  rightPauldron.rotation.z = -0.35;
  rightPauldron.position.set(shoulderX - 0.02, 1.29, 0);
  body.add(rightPauldron);

  // Stylized high collar / scarf
  const collar = addCastShadow(
    new THREE.Mesh(
      new THREE.TorusGeometry(0.125, 0.042, 10, 22),
      secondaryMat
    )
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.36, -0.005);
  body.add(collar);

  // Tapered flowing cape (curved half-cylinder cloak instead of flat box)
  let cape: THREE.Mesh | null = null;
  if (
    character.outfitStyle === 'star-cape' ||
    character.outfitStyle === 'field-parka' ||
    character.outfitStyle === 'ranger-coat'
  ) {
    cape = addCastShadow(
      new THREE.Mesh(
        new THREE.CylinderGeometry(
          0.16,
          0.28,
          0.62,
          14,
          1,
          true,
          Math.PI * 0.65,
          Math.PI * 0.7
        ),
        makeMat(p.secondary, 0.76, 0.06, { side: THREE.DoubleSide })
      )
    );
    cape.position.set(0, 0.94, -0.05);
    cape.rotation.x = 0.08;
    body.add(cape);
  }

  // Smooth sculpted back accessories (zero sharp boxes!)
  if (character.accessoryStyle === 'tactical-pack') {
    const pack = addCastShadow(
      new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.16, 6, 14), secondaryMat)
    );
    pack.scale.set(1.15, 1.0, 0.65);
    pack.position.set(0, 1.08, -0.16);
    body.add(pack);

    const strap = addCastShadow(
      new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.014, 6, 16), accentMat)
    );
    strap.position.set(0, 1.13, -0.22);
    body.add(strap);
  } else if (character.accessoryStyle === 'map-cylinder') {
    const mapGroup = new THREE.Group();
    mapGroup.position.set(-0.02, 1.08, -0.18);
    mapGroup.rotation.z = -0.52;
    const tube = addCastShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.52, 14), accentMat)
    );
    const capTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.058, 0.045, 14),
      metalMat
    );
    capTop.position.y = 0.26;
    mapGroup.add(tube, capTop);
    body.add(mapGroup);
  } else if (character.accessoryStyle === 'herb-satchel') {
    const bag = addCastShadow(
      new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.12, 6, 12), accentMat)
    );
    bag.scale.set(0.75, 1.0, 1.25);
    bag.position.set(0.175, 0.84, -0.03);
    bag.rotation.z = 0.14;
    body.add(bag);
  } else if (character.accessoryStyle === 'sling-rig') {
    const sling = addCastShadow(
      new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.022, 8, 24), accentMat)
    );
    sling.position.set(0, 1.06, 0);
    sling.rotation.z = 0.68;
    body.add(sling);
  } else if (character.accessoryStyle === 'compass-core') {
    const core = addCastShadow(
      new THREE.Mesh(
        new THREE.TorusGeometry(0.09, 0.02, 10, 24),
        makeMat(p.accent, 0.2, 0.85, {
          emissive: p.accent,
          emissiveIntensity: 0.45,
        })
      )
    );
    core.position.set(0, 1.12, -0.18);
    body.add(core);
  } else if (character.accessoryStyle === 'draft-case') {
    const draft = addCastShadow(
      new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.16, 6, 14), bootsMat)
    );
    draft.scale.set(1.15, 1.0, 0.55);
    draft.position.set(0, 1.06, -0.16);
    body.add(draft);
  }

  // Arms
  const leftArm = createArm(-shoulderX, primaryMat, secondaryMat, gloveMat, accentMat);
  const rightArm = createArm(shoulderX, primaryMat, secondaryMat, gloveMat, accentMat);
  body.add(leftArm, rightArm);

  // Head + Neck + Anime Face + Sculpted Hair/Gear
  const head = new THREE.Group();
  head.position.set(0, 1.4, 0);
  body.add(head);

  const neck = addCastShadow(
    new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.065, 0.11, 14), skinMat)
  );
  neck.position.set(0, 0.04, 0);
  head.add(neck);

  const faceTex = getAnimeFaceTexture(p.skin, p.eye, p.hair, character.hasBeard);
  const headMesh = addCastShadow(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.172, 26, 24),
      new THREE.MeshStandardMaterial({
        map: faceTex,
        roughness: 0.55,
        metalness: 0.02,
      })
    ),
    true
  );
  headMesh.scale.set(0.96, 1.04, 0.98);
  headMesh.position.set(0, 0.21, 0);
  headMesh.rotation.y = -Math.PI / 2;
  head.add(headMesh);

  if (character.hasSpectacles) {
    const glasses = new THREE.Group();
    glasses.position.set(0, 0.215, 0.168);
    const leftLens = new THREE.Mesh(
      new THREE.TorusGeometry(0.035, 0.0055, 8, 18),
      metalMat
    );
    leftLens.position.x = -0.053;
    const rightLens = new THREE.Mesh(
      new THREE.TorusGeometry(0.035, 0.0055, 8, 18),
      metalMat
    );
    rightLens.position.x = 0.053;
    const bridge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, 0.038, 8),
      metalMat
    );
    bridge.rotation.z = Math.PI / 2;
    bridge.position.y = 0.005;
    glasses.add(leftLens, rightLens, bridge);
    head.add(glasses);
  }

  // Hair cap
  const hairCap = addCastShadow(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.184, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    )
  );
  hairCap.position.set(0, 0.24, -0.02);
  head.add(hairCap);

  // Swept front hair bangs
  const bangL = addCastShadow(
    new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.135, 7), hairMat)
  );
  bangL.position.set(-0.072, 0.31, 0.122);
  bangL.rotation.set(0.35, -0.35, -0.25);
  const bangR = addCastShadow(
    new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.145, 7), hairMat)
  );
  bangR.position.set(0.064, 0.315, 0.128);
  bangR.rotation.set(0.32, 0.3, 0.28);
  head.add(bangL, bangR);

  // Hair / Headgear variations (all smooth sculpted forms!)
  if (character.hairStyle === 'bob-visor') {
    const lockL = addCastShadow(
      new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.13, 6, 12), hairMat)
    );
    lockL.position.set(-0.142, 0.165, -0.02);
    const lockR = addCastShadow(
      new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.13, 6, 12), hairMat)
    );
    lockR.position.set(0.142, 0.165, -0.02);
    const hairBack = addCastShadow(
      new THREE.Mesh(new THREE.SphereGeometry(0.175, 16, 12), hairMat)
    );
    hairBack.scale.set(0.95, 0.85, 0.65);
    hairBack.position.set(0, 0.18, -0.09);
    const clip = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.01, 0.045, 4, 8),
      metalMat
    );
    clip.rotation.set(0, 0.4, 1.35);
    clip.position.set(0.142, 0.28, 0.08);
    head.add(lockL, lockR, hairBack, clip);
  } else if (character.hairStyle === 'tactical-cap') {
    const capDome = addCastShadow(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.48),
        secondaryMat
      )
    );
    capDome.position.set(0, 0.28, -0.01);
    const brim = addCastShadow(
      new THREE.Mesh(
        new THREE.CylinderGeometry(
          0.15,
          0.168,
          0.022,
          18,
          1,
          false,
          -Math.PI * 0.4,
          Math.PI * 0.8
        ),
        accentMat
      )
    );
    brim.position.set(0, 0.295, 0.165);
    brim.rotation.x = 0.16;
    head.add(capDome, brim);
  } else if (character.hairStyle === 'braided-scarf') {
    const crown = addCastShadow(
      new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.044, 10, 20), hairMat)
    );
    crown.rotation.x = Math.PI / 2 - 0.15;
    crown.position.set(0, 0.365, -0.03);
    const braidL = addCastShadow(
      new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.2, 6, 10), hairMat)
    );
    braidL.position.set(-0.14, 0.11, -0.07);
    braidL.rotation.set(0.15, 0, 0.15);
    const braidR = addCastShadow(
      new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.2, 6, 10), hairMat)
    );
    braidR.position.set(0.14, 0.11, -0.07);
    braidR.rotation.set(0.15, 0, -0.15);
    head.add(crown, braidL, braidR);
  } else if (character.hairStyle === 'urban-headphones') {
    const band = addCastShadow(
      new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.02, 8, 22, Math.PI), metalMat)
    );
    band.position.set(0, 0.23, 0);
    const cupL = addCastShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.046, 16), accentMat)
    );
    cupL.rotation.z = Math.PI / 2;
    cupL.position.set(-0.192, 0.21, 0);
    const cupR = addCastShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.046, 16), accentMat)
    );
    cupR.rotation.z = Math.PI / 2;
    cupR.position.set(0.192, 0.21, 0);
    head.add(band, cupL, cupR);
  } else if (character.hairStyle === 'twin-buns') {
    const bunL = addCastShadow(
      new THREE.Mesh(new THREE.SphereGeometry(0.076, 14, 14), hairMat)
    );
    bunL.position.set(-0.152, 0.34, -0.05);
    const bunR = addCastShadow(
      new THREE.Mesh(new THREE.SphereGeometry(0.076, 14, 14), hairMat)
    );
    bunR.position.set(0.152, 0.34, -0.05);
    const pinL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.15, 8),
      accentMat
    );
    pinL.position.set(-0.162, 0.35, -0.05);
    pinL.rotation.set(0.4, 0, 0.6);
    const pinR = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.15, 8),
      accentMat
    );
    pinR.position.set(0.162, 0.35, -0.05);
    pinR.rotation.set(0.4, 0, -0.6);
    head.add(bunL, bunR, pinL, pinR);
  } else if (character.hairStyle === 'beanie-fade') {
    const beanie = addCastShadow(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.192, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
        secondaryMat
      )
    );
    beanie.position.set(0, 0.28, -0.01);
    const cuff = addCastShadow(
      new THREE.Mesh(new THREE.TorusGeometry(0.182, 0.03, 8, 24), secondaryMat)
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 0.27, -0.01);
    head.add(beanie, cuff);
  }

  return {
    root,
    body,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    cape,
  };
}

/**
 * Generates crisp PNG portrait thumbnails directly from the exact 3D character models
 * using a single temporary offscreen WebGLRenderer, then disposes the renderer cleanly.
 */
export function getCharacterThumbnails(
  characters: CharacterDefinition[]
): Record<string, string> {
  const result: Record<string, string> = {};
  const missing = characters.filter((c) => !thumbnailCache.has(c.id));

  if (missing.length > 0 && typeof document !== 'undefined') {
    try {
      const size = 220;
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
      renderer.setSize(size, size);
      renderer.setPixelRatio(1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#182334');

      const hemi = new THREE.HemisphereLight('#b8dcff', '#3a4a32', 0.95);
      const key = new THREE.DirectionalLight('#fff1d6', 1.65);
      key.position.set(2.4, 3.2, 3.4);
      const rim = new THREE.DirectionalLight('#7ec8ff', 0.85);
      rim.position.set(-2.5, 2.0, -2.5);
      scene.add(hemi, key, rim);

      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
      camera.position.set(0.24, 1.38, 1.55);
      camera.lookAt(0, 1.24, 0);

      for (const char of missing) {
        const rig = buildStylizedCharacter(char);
        rig.root.rotation.y = -0.22;
        scene.add(rig.root);
        renderer.render(scene, camera);
        const url = renderer.domElement.toDataURL('image/png');
        thumbnailCache.set(char.id, url);
        scene.remove(rig.root);
      }

      renderer.dispose();
    } catch {
      // Fallback handled gracefully by caller if headless browser blocks WebGL
    }
  }

  for (const char of characters) {
    const cached = thumbnailCache.get(char.id);
    if (cached) result[char.id] = cached;
  }
  return result;
}
