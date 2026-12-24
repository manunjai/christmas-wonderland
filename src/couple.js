import * as THREE from 'three';
import { makeHeartTexture, makeNamePillTexture } from './textures.js';

function createPerson({
  coatColor,
  scarfColor,
  hairColor,
  hairTipColor = null,
  isFemale = false,
  heightScale = 1,
}) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xffdfc8, // Fair porcelain skin
    roughness: 0.55,
    metalness: 0.02,
  });
  const blushMat = new THREE.MeshBasicMaterial({
    color: 0xf7a1ad,
    transparent: true,
    opacity: 0.6,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x2b1d1b });
  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.72 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: scarfColor, roughness: 0.82 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x3b261d, roughness: 0.68 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.65 });
  const pantMat = new THREE.MeshStandardMaterial({ color: isFemale ? 0x3d303c : 0x2a3142, roughness: 0.8 });

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.1, 0.42, 0);
  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.1, 0.42, 0);
  [leftLeg, rightLeg].forEach((leg) => {
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.34, 10), pantMat);
    calf.position.y = -0.17;
    calf.castShadow = true;
    leg.add(calf);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.2), bootMat);
    boot.position.set(0, -0.36, 0.03);
    boot.castShadow = true;
    leg.add(boot);
    g.add(leg);
  });

  // Coat torso
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(isFemale ? 0.19 : 0.22, isFemale ? 0.29 : 0.24, 0.56, 14),
    coatMat
  );
  torso.position.y = 0.7;
  torso.castShadow = true;
  g.add(torso);

  // Coat trim buttons
  for (let i = 0; i < 3; i++) {
    const btn = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xf4cf7c, roughness: 0.35, metalness: 0.5 })
    );
    btn.position.set(0, 0.6 + i * 0.11, 0.21);
    g.add(btn);
  }

  // Fluffy scarf
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.055, 10, 18), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.99;
  g.add(scarf);
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.03), scarfMat);
  scarfTail.position.set(isFemale ? -0.1 : 0.1, 0.86, 0.17);
  scarfTail.rotation.z = isFemale ? 0.18 : -0.18;
  g.add(scarfTail);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.23, 0.92, 0);
  const rightArm = new THREE.Group();
  rightArm.position.set(0.23, 0.92, 0);
  [leftArm, rightArm].forEach((arm) => {
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.36, 10), coatMat);
    sleeve.position.y = -0.16;
    sleeve.castShadow = true;
    arm.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), skinMat);
    hand.position.y = -0.36;
    arm.add(hand);
    g.add(arm);
  });

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.24;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 16), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Eyes + rosy cheeks
  [-0.072, 0.072].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
    eye.position.set(ex, 0.02, 0.19);
    headGroup.add(eye);
    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    sparkle.position.set(ex + 0.006, 0.028, 0.207);
    headGroup.add(sparkle);
    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.036, 12), blushMat);
    blush.position.set(ex * 1.45, -0.04, 0.184);
    blush.lookAt(ex * 2.2, -0.04, 0.5);
    headGroup.add(blush);
  });

  // Soft smile
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.035, 0.008, 6, 12, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0xb85c68 })
  );
  smile.position.set(0, -0.06, 0.196);
  smile.rotation.z = Math.PI;
  headGroup.add(smile);

  // Hair
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.222, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  crown.position.y = 0.025;
  crown.rotation.x = -0.15;
  headGroup.add(crown);

  if (isFemale) {
    // Soft ombre wavy locks
    const tipMat = new THREE.MeshStandardMaterial({ color: hairTipColor || 0x9b6b43, roughness: 0.65 });
    const backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.34, 14), hairMat);
    backHair.position.set(0, -0.12, -0.07);
    headGroup.add(backHair);
    const ombreTips = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.24, 0.14, 14), tipMat);
    ombreTips.position.set(0, -0.28, -0.08);
    headGroup.add(ombreTips);
    [-0.17, 0.17].forEach((hx) => {
      const side = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 6, 8), tipMat);
      side.position.set(hx, -0.1, 0.03);
      headGroup.add(side);
    });
    // Cozy knitted winter beanie with pom-pom
    const beanie = new THREE.Mesh(
      new THREE.SphereGeometry(0.228, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshStandardMaterial({ color: 0xf7e4cc, roughness: 0.85 })
    );
    beanie.position.y = 0.06;
    headGroup.add(beanie);
    const brim = new THREE.Mesh(
      new THREE.TorusGeometry(0.21, 0.035, 8, 18),
      new THREE.MeshStandardMaterial({ color: 0xe6c8a8, roughness: 0.9 })
    );
    brim.rotation.x = Math.PI / 2;
    brim.position.y = 0.085;
    headGroup.add(brim);
    const pom = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.95 })
    );
    pom.position.y = 0.31;
    headGroup.add(pom);
  } else {
    // Styled warm chestnut tuft
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), hairMat);
    tuft.position.set(0.03, 0.18, 0.12);
    tuft.scale.set(1.25, 0.7, 0.9);
    headGroup.add(tuft);
  }

  // Wedding attire accents (hidden unless inside Church)
  const weddingGroup = new THREE.Group();
  weddingGroup.visible = false;
  if (isFemale) {
    // Delicate translucent bridal veil
    const veilMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.62,
      roughness: 0.35,
      side: THREE.DoubleSide,
    });
    const veil = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.88, 14, 1, true), veilMat);
    veil.position.set(0, -0.18, -0.16);
    veil.rotation.x = 0.28;
    headGroup.add(veil);
    veil.visible = false;
    const crownBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.014, 6, 18, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xffdf7e, metalness: 0.8, roughness: 0.2 })
    );
    crownBand.position.set(0, 0.22, 0.04);
    crownBand.rotation.x = 0.3;
    headGroup.add(crownBand);
    crownBand.visible = false;

    // White rose bouquet in right hand
    const bouquet = new THREE.Group();
    const wrap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.18, 10), new THREE.MeshStandardMaterial({ color: 0xffeef2 }));
    wrap.rotation.x = Math.PI;
    bouquet.add(wrap);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const rose = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 8, 8),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xffffff : 0xffccd9 })
      );
      rose.position.set(Math.cos(a) * 0.06, 0.08, Math.sin(a) * 0.06);
      bouquet.add(rose);
    }
    bouquet.position.set(0.24, 0.68, 0.22);
    weddingGroup.add(bouquet);
    weddingGroup.userData.extra = [veil, crownBand];
  } else {
    // Festive bowtie + crimson boutonniere
    const bowL = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.07, 6), new THREE.MeshStandardMaterial({ color: 0xb8203c }));
    bowL.rotation.z = Math.PI / 2;
    bowL.position.set(-0.032, 0.99, 0.21);
    const bowR = bowL.clone();
    bowR.rotation.z = -Math.PI / 2;
    bowR.position.x = 0.032;
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), new THREE.MeshStandardMaterial({ color: 0xffd479 }));
    knot.position.set(0, 0.99, 0.22);
    const bouton = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), new THREE.MeshStandardMaterial({ color: 0xd12945 }));
    bouton.position.set(-0.11, 0.87, 0.225);
    weddingGroup.add(bowL, bowR, knot, bouton);
  }
  g.add(weddingGroup);

  g.add(headGroup);
  g.scale.setScalar(heightScale);

  return { group: g, leftLeg, rightLeg, leftArm, rightArm, headGroup, weddingGroup };
}

export function createCouple(names = { partnerA: 'Kabir', partnerB: 'Aanya' }) {
  const root = new THREE.Group();

  const partnerA = createPerson({
    coatColor: 0x263859, // Deep navy winter coat
    scarfColor: 0xd9a86c, // Warm caramel scarf
    hairColor: 0x4f3322,
    isFemale: false,
    heightScale: 1.03,
  });
  partnerA.group.position.set(-0.34, 0, 0);

  const partnerB = createPerson({
    coatColor: 0xc44b63, // Rose-crimson winter coat
    scarfColor: 0xf7e7cf, // Cream knit scarf
    hairColor: 0x4c2d1f,
    hairTipColor: 0xb47c4f, // Ombre golden chestnut tips
    isFemale: true,
    heightScale: 0.97,
  });
  partnerB.group.position.set(0.34, 0, 0);

  // Holding-hands gentle clasp
  partnerA.rightArm.rotation.z = -0.38;
  partnerB.leftArm.rotation.z = 0.38;

  root.add(partnerA.group, partnerB.group);

  // Cleanly spaced non-overlapping floating name pills
  const labelMatA = new THREE.SpriteMaterial({
    map: makeNamePillTexture(names.partnerA, '#8fd3ff'),
    transparent: true,
    depthTest: false,
  });
  const labelA = new THREE.Sprite(labelMatA);
  labelA.scale.set(1.02, 0.27, 1);
  labelA.position.set(-0.76, 2.02, 0);
  labelA.renderOrder = 20;

  const labelMatB = new THREE.SpriteMaterial({
    map: makeNamePillTexture(names.partnerB, '#ff9bb4'),
    transparent: true,
    depthTest: false,
  });
  const labelB = new THREE.Sprite(labelMatB);
  labelB.scale.set(1.02, 0.27, 1);
  labelB.position.set(0.76, 1.88, 0);
  labelB.renderOrder = 20;

  root.add(labelA, labelB);

  // Ground soft shadow blob
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.75, 24),
    new THREE.MeshBasicMaterial({ color: 0x0b1224, transparent: true, opacity: 0.28 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  // Heart burst sprites pool
  const heartTex = makeHeartTexture('#ff6b93');
  const hearts = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.SpriteMaterial({ map: heartTex, transparent: true, opacity: 0, depthWrite: false });
    const s = new THREE.Sprite(m);
    s.visible = false;
    root.add(s);
    hearts.push({ sprite: s, vel: new THREE.Vector3(), life: 0, maxLife: 1.4 });
  }

  // Snow footprints ring buffer (added to active world externally via parent)
  const footprints = [];
  const fpGeo = new THREE.CircleGeometry(0.085, 8);
  const fpMat = new THREE.MeshBasicMaterial({ color: 0x9bb7d6, transparent: true, opacity: 0.42 });
  let fpTimer = 0;
  let hopTimer = 0;
  let walkPhase = 0;

  function triggerHeartHop() {
    hopTimer = 0.9;
    hearts.forEach((h, i) => {
      h.sprite.visible = true;
      h.sprite.position.set((Math.random() - 0.5) * 0.65, 1.15 + Math.random() * 0.25, (Math.random() - 0.5) * 0.35);
      const scale = 0.18 + Math.random() * 0.18;
      h.sprite.scale.set(scale, scale, 1);
      h.vel.set((Math.random() - 0.5) * 1.1, 1.4 + Math.random() * 1.3, (Math.random() - 0.5) * 0.7);
      h.life = 0.01 + i * 0.015;
      h.maxLife = 1.15 + Math.random() * 0.55;
      h.sprite.material.opacity = 1;
    });
  }

  function setNames(nextNames) {
    if (labelMatA.map) labelMatA.map.dispose();
    if (labelMatB.map) labelMatB.map.dispose();
    labelMatA.map = makeNamePillTexture(nextNames.partnerA, '#8fd3ff');
    labelMatB.map = makeNamePillTexture(nextNames.partnerB, '#ff9bb4');
    labelMatA.needsUpdate = true;
    labelMatB.needsUpdate = true;
  }

  function setWeddingAttire(enabled) {
    partnerA.weddingGroup.visible = enabled;
    partnerB.weddingGroup.visible = enabled;
    if (partnerB.weddingGroup.userData.extra) {
      partnerB.weddingGroup.userData.extra.forEach((obj) => {
        obj.visible = enabled;
      });
    }
  }

  function update(dt, elapsed, isMoving = false, speedFactor = 1, worldForFootprints = null) {
    if (isMoving) {
      walkPhase += dt * 7.2 * speedFactor;
      const swing = Math.sin(walkPhase) * 0.42;
      partnerA.leftLeg.rotation.x = swing;
      partnerA.rightLeg.rotation.x = -swing;
      partnerB.leftLeg.rotation.x = -swing;
      partnerB.rightLeg.rotation.x = swing;
      partnerA.leftArm.rotation.x = -swing * 0.55;
      partnerB.rightArm.rotation.x = swing * 0.55;

      // Snow footprints
      if (worldForFootprints) {
        fpTimer += dt * speedFactor;
        if (fpTimer > 0.24) {
          fpTimer = 0;
          const fp = new THREE.Mesh(fpGeo, fpMat.clone());
          fp.rotation.x = -Math.PI / 2;
          const offset = Math.sin(walkPhase) > 0 ? -0.34 : 0.34;
          fp.position.copy(root.position);
          fp.position.x += Math.cos(root.rotation.y) * offset;
          fp.position.z -= Math.sin(root.rotation.y) * offset;
          fp.position.y = 0.03;
          worldForFootprints.add(fp);
          footprints.push({ mesh: fp, age: 0 });
          if (footprints.length > 36) {
            const old = footprints.shift();
            if (old.mesh.parent) old.mesh.parent.remove(old.mesh);
            old.mesh.material.dispose();
          }
        }
      }
    } else {
      partnerA.leftLeg.rotation.x *= 0.85;
      partnerA.rightLeg.rotation.x *= 0.85;
      partnerB.leftLeg.rotation.x *= 0.85;
      partnerB.rightLeg.rotation.x *= 0.85;
      partnerA.leftArm.rotation.x *= 0.85;
      partnerB.rightArm.rotation.x *= 0.85;
    }

    // Gentle idle breathing
    const bob = Math.sin(elapsed * 2.2) * 0.015;
    let hopY = 0;
    if (hopTimer > 0) {
      hopTimer = Math.max(0, hopTimer - dt);
      const t = 1 - hopTimer / 0.9;
      hopY = Math.abs(Math.sin(t * Math.PI * 2)) * 0.42 * (1 - t * 0.4);
    }
    partnerA.group.position.y = bob + hopY;
    partnerB.group.position.y = bob * 0.9 + hopY;
    labelA.position.y = 1.98 + hopY * 0.85 + Math.sin(elapsed * 2.1) * 0.02;
    labelB.position.y = 1.9 + hopY * 0.85 + Math.sin(elapsed * 2.3 + 0.7) * 0.02;

    // Fade footprints
    for (let i = footprints.length - 1; i >= 0; i--) {
      const f = footprints[i];
      f.age += dt;
      f.mesh.material.opacity = Math.max(0, 0.42 * (1 - f.age / 7.5));
      if (f.age > 7.5) {
        if (f.mesh.parent) f.mesh.parent.remove(f.mesh);
        f.mesh.material.dispose();
        footprints.splice(i, 1);
      }
    }

    // Update heart particles
    for (const h of hearts) {
      if (!h.sprite.visible) continue;
      h.life += dt;
      const p = h.life / h.maxLife;
      if (p >= 1) {
        h.sprite.visible = false;
        continue;
      }
      h.sprite.position.addScaledVector(h.vel, dt);
      h.vel.y -= dt * 0.45;
      h.sprite.material.opacity = 1 - p * p;
    }
  }

  return {
    group: root,
    update,
    triggerHeartHop,
    setNames,
    setWeddingAttire,
    bounds: { x: 18, z: 18 },
  };
}
