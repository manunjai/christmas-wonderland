import * as THREE from 'three';
import { makeGlowTexture, makeHeartTexture, makeStainedGlassTexture } from './textures.js';

function makeGuest(coatColor, skinColor = 0xffdfc8) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.24, 0.72, 10),
    new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.75 })
  );
  body.position.y = 0.56;
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 12),
    new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.55 })
  );
  head.position.y = 1.08;
  g.add(body, head);
  return g;
}

export function createChurch() {
  const group = new THREE.Group();
  const glowTex = makeGlowTexture('rgba(255,244,200,1)', 'rgba(255,198,108,0.38)', 128);
  const heartTex = makeHeartTexture('#ff6b93');

  // Warm candlelit atmosphere
  const hemi = new THREE.HemisphereLight(0xffe9c2, 0x3f242c, 0.9);
  group.add(hemi);
  const altarLight = new THREE.PointLight(0xffdfb0, 2.9, 28, 1.15);
  altarLight.position.set(0, 5.2, -5.8);
  group.add(altarLight);
  const naveLight = new THREE.PointLight(0xffd296, 1.8, 22, 1.3);
  naveLight.position.set(0, 5.8, 3.2);
  group.add(naveLight);

  const width = 13;
  const depth = 20;
  const height = 8.4;

  // Warm stone floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshStandardMaterial({ color: 0x5c4c42, roughness: 0.65 })
  );
  floor.rotation.x = -Math.PI / 2;
  group.add(floor);

  // Crimson & gold floral aisle runner
  const aisle = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 14.5),
    new THREE.MeshStandardMaterial({ color: 0x8e1f35, roughness: 0.85 })
  );
  aisle.rotation.x = -Math.PI / 2;
  aisle.position.set(0, 0.02, 1.2);
  group.add(aisle);
  [-1.25, 1.25].forEach((tx) => {
    const trim = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 14.5),
      new THREE.MeshStandardMaterial({ color: 0xf0c96c, roughness: 0.3, metalness: 0.7 })
    );
    trim.rotation.x = -Math.PI / 2;
    trim.position.set(tx, 0.025, 1.2);
    group.add(trim);
  });

  // Stone walls & vaulted oak roof
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xc2b29f, roughness: 0.88 });
  const oakMat = new THREE.MeshStandardMaterial({ color: 0x4b2e1e, roughness: 0.78 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.45), stoneMat);
  backWall.position.set(0, height / 2, -depth / 2);
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.45), stoneMat);
  frontWall.position.set(0, height / 2, depth / 2);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, height, depth), stoneMat);
  leftWall.position.set(-width / 2, height / 2, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, height, depth), stoneMat);
  rightWall.position.set(width / 2, height / 2, 0);
  group.add(backWall, frontWall, leftWall, rightWall);

  // Sloped timber roof
  [-3.6, 3.6].forEach((rx) => {
    const slope = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.35, depth), oakMat);
    slope.position.set(rx, 8.6, 0);
    slope.rotation.z = rx > 0 ? -0.34 : 0.34;
    group.add(slope);
  });
  // Timber beams & stone arch pillars
  for (let z = -7; z <= 7; z += 3.5) {
    [-width / 2 + 0.55, width / 2 - 0.55].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, height - 1, 10), stoneMat);
      col.position.set(px, (height - 1) / 2, z);
      group.add(col);
      // Pine garland & red bow draped along side pillars
      const wreath = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.11, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0x1d583c, roughness: 0.85 })
      );
      wreath.position.set(px + (px > 0 ? -0.25 : 0.25), 3.6, z);
      wreath.rotation.y = Math.PI / 2;
      group.add(wreath);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(width - 0.8, 0.32, 0.32), oakMat);
    beam.position.set(0, 7.1, z);
    group.add(beam);
  }

  // Giant Glowing Stained-Glass Rose Window behind altar
  const roseTex = makeStainedGlassTexture(512);
  const roseWindow = new THREE.Mesh(
    new THREE.CircleGeometry(2.65, 36),
    new THREE.MeshBasicMaterial({ map: roseTex })
  );
  roseWindow.position.set(0, 4.95, -depth / 2 + 0.32);
  group.add(roseWindow);
  const roseHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture('rgba(255,232,165,0.68)', 'rgba(255,158,195,0.22)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  roseHalo.position.set(0, 4.95, -depth / 2 + 0.6);
  roseHalo.scale.set(7.8, 7.8, 1);
  group.add(roseHalo);

  // Soft volumetric light beam cone pouring down from rose window
  const beamCone = new THREE.Mesh(
    new THREE.ConeGeometry(4.2, 9.5, 24, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffe4ad,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beamCone.position.set(0, 3.2, -5.8);
  beamCone.rotation.x = 0.58;
  group.add(beamCone);

  // Raised Altar Platform & Lace Table
  const dais = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.42, 3.8),
    new THREE.MeshStandardMaterial({ color: 0xded2c3, roughness: 0.7 })
  );
  dais.position.set(0, 0.21, -7.2);
  group.add(dais);
  const altarTable = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 1.05, 1.15),
    new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.65 })
  );
  altarTable.position.set(0, 0.94, -7.9);
  group.add(altarTable);

  // Golden Cross
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4c95d, metalness: 0.85, roughness: 0.22 });
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 0.11), goldMat);
  crossV.position.set(0, 1.95, -7.9);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.11), goldMat);
  crossH.position.set(0, 2.1, -7.9);
  group.add(crossV, crossH);

  // Floral Wedding Arch with Fairy Lights & White Roses
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.16, 10, 32, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x1e5c40, roughness: 0.8 })
  );
  arch.position.set(0, 2.15, -5.9);
  group.add(arch);
  [-2.55, 2.55].forEach((ax) => {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.18, 2.2, 10),
      new THREE.MeshStandardMaterial({ color: 0x1e5c40, roughness: 0.8 })
    );
    post.position.set(ax, 1.1, -5.9);
    group.add(post);
  });
  for (let i = 0; i < 18; i++) {
    const a = (i / 17) * Math.PI;
    const rx = Math.cos(a) * 2.55;
    const ry = 2.15 + Math.sin(a) * 2.55;
    const rose = new THREE.Mesh(
      new THREE.SphereGeometry(i % 2 === 0 ? 0.16 : 0.12, 8, 8),
      new THREE.MeshStandardMaterial({ color: i % 3 === 0 ? 0xffc6d6 : 0xffffff, roughness: 0.5 })
    );
    rose.position.set(rx, ry, -5.75);
    group.add(rose);
    const fairy = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffe9a3 })
    );
    fairy.position.set(rx * 0.94, ry, -5.65);
    group.add(fairy);
  }

  // Flickering tall altar candles
  const flames = [];
  [-1.9, -1.25, 1.25, 1.9, -3.1, 3.1].forEach((cx, i) => {
    const h = 0.8 + (i % 2) * 0.35;
    const candle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, h, 8),
      new THREE.MeshStandardMaterial({ color: 0xfff3dc, roughness: 0.6 })
    );
    candle.position.set(cx, 0.42 + h / 2, -6.9);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.22, 6),
      new THREE.MeshBasicMaterial({ color: 0xffd066 })
    );
    flame.position.set(cx, 0.42 + h + 0.12, -6.9);
    group.add(candle, flame);
    flames.push(flame);
  });

  // Two Hanging Golden Chandeliers
  [-2.4, 3.2].forEach((cz) => {
    const ch = new THREE.Group();
    ch.position.set(0, 6.2, cz);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), goldMat);
    chain.position.y = 0.8;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.055, 8, 22), goldMat);
    ring.rotation.x = Math.PI / 2;
    ch.add(chain, ring);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe4a0 }));
      bulb.position.set(Math.cos(a) * 1.15, 0.16, Math.sin(a) * 1.15);
      ch.add(bulb);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.45 }));
      glow.position.copy(bulb.position);
      glow.scale.set(0.85, 0.85, 1);
      ch.add(glow);
    }
    group.add(ch);
  });

  // Celebrant / Minister standing behind lectern
  const minister = new THREE.Group();
  minister.position.set(0, 0.42, -6.8);
  const robe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.34, 1.25, 12),
    new THREE.MeshStandardMaterial({ color: 0xf7eee0, roughness: 0.72 })
  );
  robe.position.y = 0.62;
  const stole = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.95, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x9e213b, roughness: 0.6 })
  );
  stole.position.set(0, 0.72, 0.25);
  const mHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xffdfc8, roughness: 0.55 })
  );
  mHead.position.y = 1.44;
  const book = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.22, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xe6be68, roughness: 0.35, metalness: 0.45 })
  );
  book.position.set(0, 0.95, 0.36);
  book.rotation.x = -0.55;
  minister.add(robe, stole, mHead, book);
  group.add(minister);

  // Carved Wooden Pews & Smiling Wedding Guests
  const guestColors = [0xc94b63, 0x2e6c8e, 0x2a6b52, 0xb8763e, 0x7b4c7a, 0x4b5c8a];
  const guests = [];
  const pewZ = [-2.4, -0.2, 2.0, 4.2, 6.4];
  pewZ.forEach((pz, row) => {
    [-3.5, 3.5].forEach((px, side) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.48, 0.62), oakMat);
      seat.position.set(px, 0.24, pz);
      const back = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.68, 0.14), oakMat);
      back.position.set(px, 0.72, pz + 0.28);
      group.add(seat, back);

      // Aisle bow ornament
      const bow = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xd12945, roughness: 0.45 })
      );
      bow.position.set(px > 0 ? px - 1.65 : px + 1.65, 0.76, pz);
      group.add(bow);

      // Guests seated in the pews
      const g1 = makeGuest(guestColors[(row * 2 + side) % guestColors.length]);
      g1.position.set(px + (side === 0 ? -0.55 : 0.55), 0.18, pz);
      const g2 = makeGuest(guestColors[(row * 2 + side + 3) % guestColors.length]);
      g2.position.set(px + (side === 0 ? 0.55 : -0.55), 0.18, pz);
      group.add(g1, g2);
      guests.push({ mesh: g1, phase: row + side * 0.7 }, { mesh: g2, phase: row * 1.3 + 0.4 });
    });
  });

  // Intertwined Twin Golden Wedding Rings (revealed during Exchange Rings!)
  const ringsGroup = new THREE.Group();
  ringsGroup.position.set(0, 1.85, -4.6);
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.048, 12, 28), goldMat);
  ringA.position.x = -0.14;
  ringA.rotation.y = 0.45;
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.048, 12, 28), goldMat);
  ringB.position.x = 0.14;
  ringB.rotation.y = -0.45;
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.1, 0),
    new THREE.MeshBasicMaterial({ color: 0xfff8ff })
  );
  gem.position.set(0.14, 0.3, 0);
  ringB.add(gem);
  const rHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.75 })
  );
  rHalo.scale.set(2.2, 2.2, 1);
  ringsGroup.add(ringA, ringB, rHalo);
  ringsGroup.visible = false;
  group.add(ringsGroup);

  // Softly drifting oval rose petals & golden fairy dust
  const petalColors = [0xffb7ca, 0xffeef2, 0xffdf8c];
  const petalGeo = new THREE.CircleGeometry(0.085, 7);
  const petals = [];
  for (let i = 0; i < 85; i++) {
    const p = new THREE.Mesh(
      petalGeo,
      new THREE.MeshBasicMaterial({ color: petalColors[i % petalColors.length], side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    p.scale.set(1.25, 0.78, 1);
    p.position.set((Math.random() - 0.5) * 9.5, Math.random() * 7.5, -7 + Math.random() * 15);
    group.add(p);
    petals.push({ mesh: p, velY: 0.45 + Math.random() * 0.45, phase: Math.random() * Math.PI * 2 });
  }

  // Celebratory Heart Fountain (bursts on "Yes, I Do!")
  const hearts = [];
  for (let i = 0; i < 40; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: i % 3 === 0 ? glowTex : heartTex, transparent: true, opacity: 0, depthWrite: false })
    );
    s.visible = false;
    group.add(s);
    hearts.push({ sprite: s, vel: new THREE.Vector3(), life: 0, maxLife: 2.2 });
  }
  let celebrateMode = false;

  function showRings(show) {
    ringsGroup.visible = show;
  }

  function triggerCelebration() {
    celebrateMode = true;
    ringsGroup.visible = true;
    hearts.forEach((h, i) => {
      h.sprite.visible = true;
      h.sprite.position.set((Math.random() - 0.5) * 3.2, 1.3, -4.6 + (Math.random() - 0.5) * 1.4);
      const sz = 0.28 + Math.random() * 0.34;
      h.sprite.scale.set(sz, sz, 1);
      h.vel.set((Math.random() - 0.5) * 2.4, 2.2 + Math.random() * 2.6, (Math.random() - 0.5) * 1.8);
      h.life = -i * 0.04;
      h.maxLife = 2.6 + Math.random() * 0.8;
    });
  }

  function resetCeremony() {
    celebrateMode = false;
    ringsGroup.visible = false;
  }

  function update(dt, elapsed) {
    // Flicker candles
    flames.forEach((f, i) => {
      f.scale.y = 0.88 + Math.sin(elapsed * 9 + i * 2.1) * 0.2;
    });
    altarLight.intensity = 2.7 + Math.sin(elapsed * 4.5) * 0.25 + (celebrateMode ? 0.9 : 0);

    // Gentle guest cheer/sway
    guests.forEach((g) => {
      if (celebrateMode) {
        g.mesh.position.y = 0.18 + Math.abs(Math.sin(elapsed * 6.5 + g.phase)) * 0.16;
      } else {
        g.mesh.position.y = 0.18;
        g.mesh.rotation.z = Math.sin(elapsed * 1.5 + g.phase) * 0.03;
      }
    });

    // Spin floating wedding rings
    if (ringsGroup.visible) {
      ringsGroup.rotation.y = elapsed * 1.4;
      ringsGroup.position.y = 1.9 + Math.sin(elapsed * 2.4) * 0.14;
    }

    // Drift rose petals
    petals.forEach((p) => {
      p.mesh.position.y -= dt * p.velY * (celebrateMode ? 2.1 : 1);
      p.mesh.position.x += Math.sin(elapsed * 1.2 + p.phase) * dt * 0.35;
      p.mesh.rotation.x += dt * 1.4;
      p.mesh.rotation.y += dt * 1.1;
      if (p.mesh.position.y < 0.05) {
        p.mesh.position.y = 7.4;
      }
    });

    // Celebrate heart fountain
    hearts.forEach((h) => {
      if (!h.sprite.visible) return;
      h.life += dt;
      if (h.life < 0) return;
      const p = h.life / h.maxLife;
      if (p >= 1) {
        if (celebrateMode) {
          h.sprite.position.set((Math.random() - 0.5) * 3.0, 1.3, -4.6 + (Math.random() - 0.5) * 1.2);
          h.life = 0;
        } else {
          h.sprite.visible = false;
        }
        return;
      }
      h.sprite.position.addScaledVector(h.vel, dt);
      h.sprite.material.opacity = 1 - p * p;
    });
  }

  return {
    group,
    update,
    showRings,
    triggerCelebration,
    resetCeremony,
    spawnPos: new THREE.Vector3(0, 0, 4.2),
    altarPos: new THREE.Vector3(0, 0, -4.4),
    bounds: { x: 4.5, z: 7.4 },
    camBounds: { x: 5.3, zMin: -7.8, zMax: 8.6, yMax: 6.4 },
  };
}
