import * as THREE from 'three';
import { VILLAGE_STOPS, SECRET_GIFTS } from './config.js';
import { makeGlowTexture, makeHeartTexture, makeCandyStripeTexture, makeSnowTexture } from './textures.js';

function makeGiftBox(color = 0xd6324d, ribbonColor = 0xffd479, scale = 1) {
  const g = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.46, 0.56),
    new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.1 })
  );
  box.position.y = 0.23;
  box.castShadow = true;
  g.add(box);

  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.12, 0.62),
    new THREE.MeshStandardMaterial({ color, roughness: 0.42 })
  );
  lid.position.y = 0.48;
  g.add(lid);

  const rMat = new THREE.MeshStandardMaterial({ color: ribbonColor, roughness: 0.3, metalness: 0.5, emissive: ribbonColor, emissiveIntensity: 0.22 });
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.55, 0.1), rMat);
  r1.position.y = 0.27;
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.64), rMat);
  r2.position.y = 0.27;
  const bowL = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 6, 12), rMat);
  bowL.position.set(-0.09, 0.6, 0);
  bowL.rotation.z = 0.4;
  const bowR = bowL.clone();
  bowR.position.x = 0.09;
  bowR.rotation.z = -0.4;
  g.add(r1, r2, bowL, bowR);

  // Soft beacon halo
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture('rgba(255,235,175,0.9)', 'rgba(255,190,110,0.28)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.55,
    })
  );
  halo.position.y = 0.55;
  halo.scale.set(1.35, 1.35, 1);
  g.add(halo);
  g.scale.setScalar(scale);
  return { group: g, halo };
}

function makePineTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.22, 0.9, 8),
    new THREE.MeshStandardMaterial({ color: 0x4b2f1d, roughness: 0.9 })
  );
  trunk.position.y = 0.45;
  g.add(trunk);
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x164a38, roughness: 0.88 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xeef5fc, roughness: 0.78 });
  for (let i = 0; i < 3; i++) {
    const r = 1.15 - i * 0.26;
    const h = 1.45 - i * 0.16;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), pineMat);
    cone.position.y = 1.25 + i * 0.85;
    cone.castShadow = true;
    g.add(cone);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.72, h * 0.45, 8), snowMat);
    cap.position.y = 1.65 + i * 0.85;
    g.add(cap);
  }
  g.scale.setScalar(scale);
  return g;
}

function makeCottage(wallColor = 0xf2dfc8, roofColor = 0x5c2432) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 2.5, 2.8),
    new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.82 })
  );
  body.position.y = 1.25;
  body.castShadow = true;
  g.add(body);
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(2.8, 1.85, 4),
    new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.78 })
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 3.38;
  g.add(roof);
  const snowRoof = new THREE.Mesh(
    new THREE.ConeGeometry(2.55, 0.5, 4),
    new THREE.MeshStandardMaterial({ color: 0xf0f6fc, roughness: 0.8 })
  );
  snowRoof.rotation.y = Math.PI / 4;
  snowRoof.position.y = 4.1;
  g.add(snowRoof);

  // Warm glowing windows
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffd384 });
  [-0.85, 0.85].forEach((wx) => {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.76), winMat);
    win.position.set(wx, 1.38, 1.42);
    g.add(win);
  });
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 1.25, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x6b2732, roughness: 0.65 })
  );
  door.position.set(0, 0.62, 1.4);
  g.add(door);
  return g;
}

function makeLampPost() {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.085, 3.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x202736, metalness: 0.6, roughness: 0.45 })
  );
  pole.position.y = 1.6;
  g.add(pole);
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe4a0 })
  );
  globe.position.y = 3.25;
  g.add(globe);
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture('rgba(255,232,165,0.95)', 'rgba(255,190,95,0.3)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  glow.position.y = 3.25;
  glow.scale.set(1.9, 1.9, 1);
  g.add(glow);
  return g;
}

function makeNutcracker() {
  const g = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: 0xc92642, roughness: 0.45 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xf4c95d, metalness: 0.65, roughness: 0.3 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xffdfc6, roughness: 0.55 });
  const black = new THREE.MeshStandardMaterial({ color: 0x1a1a22, roughness: 0.7 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.16), black);
  leftLeg.position.set(-0.11, 0.26, 0);
  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.11;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.62, 10), red);
  torso.position.y = 0.8;
  const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.1, 10), gold);
  sash.position.y = 0.72;
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.34, 12), skin);
  head.position.y = 1.28;
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.48, 12), black);
  hat.position.y = 1.66;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 12), gold);
  band.position.y = 1.48;
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.24, 12), new THREE.MeshStandardMaterial({ color: 0xfdf5e6 }));
  drum.position.set(0, 0.72, 0.3);
  drum.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 14), gold);
  rim.position.set(0, 0.72, 0.41);
  g.add(leftLeg, rightLeg, torso, sash, head, hat, band, drum, rim);
  g.userData = { leftLeg, rightLeg, drum };
  return g;
}

function makeParadeSnowman() {
  const g = new THREE.Group();
  const snow = new THREE.MeshStandardMaterial({ color: 0xf7fbff, roughness: 0.7 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xffcf64, metalness: 0.75, roughness: 0.25 });
  const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), snow);
  b1.position.y = 0.3;
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), snow);
  b2.position.y = 0.74;
  const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), snow);
  b3.position.y = 1.09;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.2, 6), new THREE.MeshStandardMaterial({ color: 0xff7b29 }));
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.09, 0.22);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.26, 10), new THREE.MeshStandardMaterial({ color: 0x202230 }));
  hat.position.y = 1.35;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 10), new THREE.MeshStandardMaterial({ color: 0x202230 }));
  brim.position.y = 1.24;
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.042, 6, 14), new THREE.MeshStandardMaterial({ color: 0xd12945 }));
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.94;
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.36, 10), gold);
  horn.rotation.x = -Math.PI / 2;
  horn.position.set(0.2, 0.84, 0.28);
  g.add(b1, b2, b3, nose, hat, brim, scarf, horn);
  return g;
}

export function createVillage() {
  const group = new THREE.Group();
  const glowTex = makeGlowTexture();
  const heartTex = makeHeartTexture('#ff6b93');
  const candyTex = makeCandyStripeTexture();

  // Lighting
  const hemi = new THREE.HemisphereLight(0x88b4e8, 0x2b3650, 0.72);
  group.add(hemi);
  const moonLight = new THREE.DirectionalLight(0xd9ecff, 0.95);
  moonLight.position.set(16, 28, 12);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(1024, 1024);
  moonLight.shadow.camera.left = -26;
  moonLight.shadow.camera.right = 26;
  moonLight.shadow.camera.top = 26;
  moonLight.shadow.camera.bottom = -26;
  group.add(moonLight);

  // Night Sky Dome
  const skyGeo = new THREE.SphereGeometry(95, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x071226) },
      midColor: { value: new THREE.Color(0x112545) },
      bottomColor: { value: new THREE.Color(0x1f365a) },
    },
    vertexShader: `
      varying vec3 vWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 bottomColor;
      varying vec3 vWorld;
      void main() {
        float h = normalize(vWorld).y;
        vec3 col = mix(bottomColor, midColor, smoothstep(-0.1, 0.25, h));
        col = mix(col, topColor, smoothstep(0.25, 0.85, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  group.add(new THREE.Mesh(skyGeo, skyMat));

  // Twinkling Stars
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(700 * 3);
  for (let i = 0; i < 700; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.46;
    const r = 74;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = Math.max(4, r * Math.cos(phi));
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xfff8e6, size: 0.45, transparent: true, opacity: 0.85 })
  );
  group.add(stars);

  // Full Moon
  const moon = new THREE.Mesh(new THREE.SphereGeometry(2.8, 20, 20), new THREE.MeshBasicMaterial({ color: 0xfff6d8 }));
  moon.position.set(26, 26, -42);
  group.add(moon);
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeGlowTexture('rgba(255,244,210,0.8)', 'rgba(180,220,255,0.2)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  moonHalo.position.copy(moon.position);
  moonHalo.scale.set(14, 14, 1);
  group.add(moonHalo);

  // Emerald-Teal-Rose Aurora Ribbons lowered cleanly into camera sightline above tree star
  const auroraGroup = new THREE.Group();
  const auroraUniforms = {
    uTime: { value: 0 },
    uIntensity: { value: 0.72 },
  };
  const ribbonColors = [
    [0x2be6a8, 0x3ec8e8, -28, 12.2, 62],
    [0xff75a0, 0x56f0c8, -32, 15.2, 72],
    [0xffd67a, 0x39d9be, -24, 13.6, 54],
  ];
  ribbonColors.forEach(([c1, c2, z, y, w], idx) => {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: auroraUniforms.uTime,
        uIntensity: auroraUniforms.uIntensity,
        uColA: { value: new THREE.Color(c1) },
        uColB: { value: new THREE.Color(c2) },
        uOffset: { value: idx * 2.1 },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uOffset;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.z += sin(p.x * 0.14 + uTime * 0.55 + uOffset) * 3.8;
          p.y += cos(p.x * 0.1 + uTime * 0.4 + uOffset) * 1.1;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColA;
        uniform vec3 uColB;
        uniform float uIntensity;
        uniform float uTime;
        uniform float uOffset;
        varying vec2 vUv;
        void main() {
          float fadeX = sin(vUv.x * 3.14159);
          float fadeY = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
          float shimmer = 0.65 + 0.35 * sin(vUv.x * 18.0 + uTime * 1.2 + uOffset);
          vec3 col = mix(uColA, uColB, vUv.x + 0.2 * sin(uTime * 0.5));
          float alpha = fadeX * fadeY * shimmer * uIntensity * 0.62;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(w, 7.2, 42, 6), mat);
    ribbon.position.set(0, y, z);
    auroraGroup.add(ribbon);
  });
  group.add(auroraGroup);

  // Snow Ground + Plaza Circle
  const snowTex = makeSnowTexture();
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(42, 48),
    new THREE.MeshStandardMaterial({ map: snowTex, color: 0xe6f0fa, roughness: 0.92 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Parade cobblestone circular lane
  const plazaTrack = new THREE.Mesh(
    new THREE.RingGeometry(8.5, 11.4, 48),
    new THREE.MeshStandardMaterial({ color: 0x99a9be, roughness: 0.85 })
  );
  plazaTrack.rotation.x = -Math.PI / 2;
  plazaTrack.position.y = 0.015;
  group.add(plazaTrack);

  // Warm inner plaza center stone
  const centerPad = new THREE.Mesh(
    new THREE.CircleGeometry(4.5, 36),
    new THREE.MeshStandardMaterial({ color: 0xcfdbe9, roughness: 0.88 })
  );
  centerPad.rotation.x = -Math.PI / 2;
  centerPad.position.y = 0.02;
  group.add(centerPad);

  // Grand Central Christmas Tree (at 0, 0, -2.5)
  const treeGroup = new THREE.Group();
  treeGroup.position.set(0, 0, -2.5);
  const tTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.58, 1.4, 10),
    new THREE.MeshStandardMaterial({ color: 0x4b2f1d, roughness: 0.9 })
  );
  tTrunk.position.y = 0.7;
  treeGroup.add(tTrunk);

  const treeGreen = new THREE.MeshStandardMaterial({ color: 0x0f5138, roughness: 0.82 });
  const tiers = [
    [3.1, 3.0, 2.2],
    [2.5, 2.7, 3.8],
    [1.85, 2.35, 5.25],
    [1.2, 2.0, 6.55],
    [0.62, 1.35, 7.6],
  ];
  tiers.forEach(([r, h, y]) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), treeGreen);
    c.position.y = y;
    c.castShadow = true;
    treeGroup.add(c);
  });

  // Spiraling warm fairy lights & ornaments on the tree
  const ornamentColors = [0xffd166, 0xff5e7e, 0x62e3ff, 0xffffff, 0xff9f52];
  const treeLights = [];
  for (let i = 0; i < 64; i++) {
    const t = i / 63;
    const angle = t * Math.PI * 10;
    const y = 1.4 + t * 6.5;
    const r = (1 - t * 0.86) * 2.95 + 0.12;
    const col = ornamentColors[i % ornamentColors.length];
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(i % 3 === 0 ? 0.12 : 0.08, 8, 8),
      new THREE.MeshBasicMaterial({ color: col })
    );
    bulb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    treeGroup.add(bulb);
    treeLights.push(bulb);
  }

  // Radiant Tree Topper Star
  const treeStar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.52, 0),
    new THREE.MeshBasicMaterial({ color: 0xffe999 })
  );
  treeStar.position.y = 8.45;
  treeGroup.add(treeStar);
  const starHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture('rgba(255,245,190,1)', 'rgba(255,200,90,0.45)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  starHalo.position.y = 8.45;
  starHalo.scale.set(3.2, 3.2, 1);
  treeGroup.add(starHalo);
  const treeGlow = new THREE.PointLight(0xffd782, 2.2, 18, 1.4);
  treeGlow.position.set(0, 4.5, 1.6);
  treeGroup.add(treeGlow);
  group.add(treeGroup);

  // Hot Cocoa Bonfire (-7.4, 0, 5.2)
  const bonfireGroup = new THREE.Group();
  bonfireGroup.position.set(-7.4, 0, 5.2);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.28, 0),
      new THREE.MeshStandardMaterial({ color: 0x6f7482, roughness: 0.9 })
    );
    stone.position.set(Math.cos(a) * 0.92, 0.16, Math.sin(a) * 0.92);
    bonfireGroup.add(stone);
  }
  const flames = [];
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(
      new THREE.ConeGeometry(0.32 - i * 0.05, 1.15 - i * 0.15, 7),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xff9436 : 0xffe066, transparent: true, opacity: 0.88 })
    );
    f.position.set((Math.random() - 0.5) * 0.25, 0.55, (Math.random() - 0.5) * 0.25);
    bonfireGroup.add(f);
    flames.push(f);
  }
  const fireLight = new THREE.PointLight(0xff9a44, 2.0, 12, 1.5);
  fireLight.position.y = 1.2;
  bonfireGroup.add(fireLight);

  // Log benches + steaming cocoa mugs
  [-1.95, 1.95].forEach((bx) => {
    const log = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 1.9, 10),
      new THREE.MeshStandardMaterial({ color: 0x5c3823, roughness: 0.9 })
    );
    log.rotation.x = Math.PI / 2;
    log.position.set(bx, 0.24, 0);
    bonfireGroup.add(log);
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.14, 10),
      new THREE.MeshStandardMaterial({ color: 0xc92c46, roughness: 0.4 })
    );
    mug.position.set(bx, 0.52, 0.35);
    bonfireGroup.add(mug);
  });
  group.add(bonfireGroup);

  // Wish Lantern Bridge (-8.5, 0, -6.5)
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(-8.5, 0, -6.5);
  bridgeGroup.rotation.y = 0.55;
  const stream = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 8.8),
    new THREE.MeshStandardMaterial({ color: 0x3b86b5, roughness: 0.25, metalness: 0.4, emissive: 0x164266, emissiveIntensity: 0.4 })
  );
  stream.rotation.x = -Math.PI / 2;
  stream.position.y = 0.03;
  bridgeGroup.add(stream);
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.18, 4.8),
    new THREE.MeshStandardMaterial({ color: 0x6f4328, roughness: 0.8 })
  );
  deck.position.y = 0.42;
  bridgeGroup.add(deck);
  [-1.18, 1.18].forEach((rx) => {
    [-2.1, 0, 2.1].forEach((rz) => {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.95, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x56321d })
      );
      post.position.set(rx, 0.9, rz);
      bridgeGroup.add(post);
      if (rz !== 0) {
        const lantern = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0xffd578 })
        );
        lantern.position.set(rx, 1.48, rz);
        bridgeGroup.add(lantern);
      }
    });
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.1, 4.3),
      new THREE.MeshStandardMaterial({ color: 0x5c361f })
    );
    rail.position.set(rx, 1.18, 0);
    bridgeGroup.add(rail);
  });
  group.add(bridgeGroup);

  // Golden Bell Tower (-12.2, 0, -1.5) — NEW!
  const bellTower = new THREE.Group();
  bellTower.position.set(-12.2, 0, -1.5);
  const towerBase = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 4.6, 2.4),
    new THREE.MeshStandardMaterial({ color: 0xd9cfc1, roughness: 0.85 })
  );
  towerBase.position.y = 2.3;
  bellTower.add(towerBase);
  const belfryPillars = [[-0.95, -0.95], [0.95, -0.95], [-0.95, 0.95], [0.95, 0.95]];
  belfryPillars.forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.0, 0.28), new THREE.MeshStandardMaterial({ color: 0xc2b4a1 }));
    col.position.set(px, 5.5, pz);
    bellTower.add(col);
  });
  const steeple = new THREE.Mesh(
    new THREE.ConeGeometry(1.9, 2.8, 4),
    new THREE.MeshStandardMaterial({ color: 0x522230, roughness: 0.7 })
  );
  steeple.rotation.y = Math.PI / 4;
  steeple.position.y = 7.8;
  bellTower.add(steeple);
  const bellPivot = new THREE.Group();
  bellPivot.position.y = 6.2;
  const bellMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.56, 0.92, 16, 1, false),
    new THREE.MeshStandardMaterial({ color: 0xf4c95d, metalness: 0.85, roughness: 0.22, emissive: 0x6b4810, emissiveIntensity: 0.25 })
  );
  bellMesh.position.y = -0.5;
  bellPivot.add(bellMesh);
  bellTower.add(bellPivot);
  const bellLight = new THREE.PointLight(0xffd782, 1.5, 10);
  bellLight.position.y = 5.4;
  bellTower.add(bellLight);
  group.add(bellTower);

  // Crystal Ice Fountain (12.0, 0, 9.2) — NEW!
  const fountain = new THREE.Group();
  fountain.position.set(12.0, 0, 9.2);
  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(1.9, 1.65, 0.65, 20),
    new THREE.MeshStandardMaterial({ color: 0xdbeeff, roughness: 0.3, metalness: 0.2 })
  );
  basin.position.y = 0.32;
  const iceWater = new THREE.Mesh(
    new THREE.CylinderGeometry(1.65, 1.65, 0.1, 20),
    new THREE.MeshBasicMaterial({ color: 0x7ce6ff, transparent: true, opacity: 0.78 })
  );
  iceWater.position.y = 0.62;
  const spire = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.75, 0),
    new THREE.MeshStandardMaterial({ color: 0xbff4ff, emissive: 0x3ecbe8, emissiveIntensity: 0.5, roughness: 0.15, metalness: 0.4 })
  );
  spire.position.y = 1.65;
  spire.scale.set(0.6, 1.5, 0.6);
  fountain.add(basin, iceWater, spire);
  group.add(fountain);

  // Starlight Ferris Wheel (-13.4, 0, 9.8)
  const ferrisGroup = new THREE.Group();
  ferrisGroup.position.set(-13.4, 0, 9.8);
  ferrisGroup.rotation.y = 0.8;
  const legMat = new THREE.MeshStandardMaterial({ color: 0x31405e, metalness: 0.5, roughness: 0.45 });
  [-1.2, 1.2].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 0.24), legMat);
    leg.position.set(lx, 2.5, 0);
    leg.rotation.z = lx > 0 ? 0.22 : -0.22;
    ferrisGroup.add(leg);
  });
  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(0, 4.8, 0);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.12, 8, 28),
    new THREE.MeshStandardMaterial({ color: 0xffd479, emissive: 0x755015, emissiveIntensity: 0.5, metalness: 0.7 })
  );
  wheelPivot.add(rim);
  const gColors = [0xff84a3, 0x7fe6ff, 0xffe07d, 0x7df0c4];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 6.4, 6), legMat);
    spoke.rotation.z = a;
    wheelPivot.add(spoke);
    const car = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.65, 0.65),
      new THREE.MeshStandardMaterial({ color: gColors[i % gColors.length], roughness: 0.4, emissive: gColors[i % gColors.length], emissiveIntensity: 0.25 })
    );
    car.position.set(Math.cos(a) * 3.2, Math.sin(a) * 3.2, 0);
    wheelPivot.add(car);
  }
  ferrisGroup.add(wheelPivot);
  group.add(ferrisGroup);

  // Toy Train Express (centered around 4.2, 0, 9.2)
  const trainGroup = new THREE.Group();
  trainGroup.position.set(4.2, 0, 9.2);
  const rail = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.08, 6, 36),
    new THREE.MeshStandardMaterial({ color: 0x5c6472, metalness: 0.65, roughness: 0.4 })
  );
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 0.08;
  trainGroup.add(rail);
  const trainPivot = new THREE.Group();
  const loco = new THREE.Group();
  const lBody = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 1.05), new THREE.MeshStandardMaterial({ color: 0xc92642 }));
  lBody.position.y = 0.36;
  const lCab = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.45, 0.48), new THREE.MeshStandardMaterial({ color: 0xf4c95d }));
  lCab.position.set(0, 0.72, -0.25);
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.32, 8), new THREE.MeshStandardMaterial({ color: 0x222634 }));
  chimney.position.set(0, 0.76, 0.3);
  loco.add(lBody, lCab, chimney);
  loco.position.set(2.6, 0, 0);
  trainPivot.add(loco);
  [0.42, 0.84].forEach((offset, idx) => {
    const car = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.45, 0.78),
      new THREE.MeshStandardMaterial({ color: idx === 0 ? 0x1e6b52 : 0x3b6cb8 })
    );
    car.position.set(Math.cos(offset) * 2.6, 0.32, Math.sin(offset) * 2.6);
    car.rotation.y = -offset;
    trainPivot.add(car);
  });
  trainGroup.add(trainPivot);
  group.add(trainGroup);

  // Museum of Us Pavilion (at 0, 0, -14.2)
  const pavilion = new THREE.Group();
  pavilion.position.set(0, 0, -14.2);
  const pBody = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 4.4, 4.2),
    new THREE.MeshStandardMaterial({ color: 0x6f1930, roughness: 0.68 })
  );
  pBody.position.y = 2.2;
  const pRoof = new THREE.Mesh(
    new THREE.ConeGeometry(4.9, 2.2, 4),
    new THREE.MeshStandardMaterial({ color: 0x2d1420, roughness: 0.6 })
  );
  pRoof.rotation.y = Math.PI / 4;
  pRoof.position.y = 5.45;
  const pDoor = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 2.9, 0.25),
    new THREE.MeshBasicMaterial({ color: 0xffd788 })
  );
  pDoor.position.set(0, 1.45, 2.15);
  const pTrim = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 3.2, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xf0c766, metalness: 0.75, roughness: 0.28 })
  );
  pTrim.position.set(0, 1.6, 2.1);
  pavilion.add(pBody, pRoof, pTrim, pDoor);
  const pLight = new THREE.PointLight(0xffd27d, 2.4, 14, 1.3);
  pLight.position.set(0, 2.4, 3.8);
  pavilion.add(pLight);
  group.add(pavilion);

  // Golden Church Portal (revealed & glowing warmly once all events complete!)
  const churchPortal = new THREE.Group();
  churchPortal.position.set(0, 0, -8.5);
  const portalArch = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.16, 12, 32, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xffe084, emissive: 0xd99b38, emissiveIntensity: 0.9, metalness: 0.8, roughness: 0.2 })
  );
  portalArch.position.y = 1.65;
  const portalCurtain = new THREE.Mesh(
    new THREE.CircleGeometry(1.72, 24, 0, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0xfff0c4, transparent: true, opacity: 0.52, side: THREE.DoubleSide })
  );
  portalCurtain.position.y = 1.65;
  churchPortal.add(portalArch, portalCurtain);
  churchPortal.visible = false;
  group.add(churchPortal);

  // ------------------------------------------------------------------
  // GRAND CHRISTMAS PARADE (circling r = 10.0m around the village plaza)
  // ------------------------------------------------------------------
  const paradePivot = new THREE.Group();
  let paradeActive = false;
  let paradeSpeed = 0.22; // gentle loop normally, faster + confetti during Parade event
  let paradeTimer = 0;

  const paradeAngles = [0, 0.42, 0.84, 1.4, 2.08, 2.75, 3.35, 3.8, 4.35];
  const nutcrackers = [];
  const snowmen = [];

  // 3 Marching Nutcracker Drummers
  for (let i = 0; i < 3; i++) {
    const nc = makeNutcracker();
    const a = paradeAngles[i];
    nc.position.set(Math.cos(a) * 10.0, 0, Math.sin(a) * 10.0);
    nc.rotation.y = -a;
    paradePivot.add(nc);
    nutcrackers.push({ mesh: nc, offset: i * 1.1 });
  }

  // Candy-Cane Sleigh Float (big showstopper!)
  const candyFloat = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xc92642, roughness: 0.42 });
  const floatDeck = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.55, 3.1), baseMat);
  floatDeck.position.y = 0.58;
  candyFloat.add(floatDeck);
  const wheelMat = new THREE.MeshStandardMaterial({ map: candyTex, roughness: 0.35 });
  [[-0.98, 1.0], [0.98, 1.0], [-0.98, -1.0], [0.98, -1.0]].forEach(([wx, wz]) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 16), wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 0.42, wz);
    candyFloat.add(wheel);
  });
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.12, 8, 20, Math.PI),
    new THREE.MeshStandardMaterial({ map: candyTex, roughness: 0.35 })
  );
  arch.position.set(0, 0.85, 0.5);
  const fGift = makeGiftBox(0x2fb38a, 0xffe084, 1.45).group;
  fGift.position.set(0, 0.85, -0.55);
  candyFloat.add(arch, fGift);
  const cfA = paradeAngles[3];
  candyFloat.position.set(Math.cos(cfA) * 10.0, 0, Math.sin(cfA) * 10.0);
  candyFloat.rotation.y = -cfA;
  paradePivot.add(candyFloat);

  // Golden Star Mini Tree Float
  const treeFloat = new THREE.Group();
  const tfDeck = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.5, 2.5), new THREE.MeshStandardMaterial({ color: 0x1b4f3d }));
  tfDeck.position.y = 0.52;
  const miniTree = makePineTree(0.72);
  miniTree.position.y = 0.72;
  const spinStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), new THREE.MeshBasicMaterial({ color: 0xffe885 }));
  spinStar.position.y = 3.5;
  treeFloat.add(tfDeck, miniTree, spinStar);
  const tfA = paradeAngles[4];
  treeFloat.position.set(Math.cos(tfA) * 10.0, 0, Math.sin(tfA) * 10.0);
  treeFloat.rotation.y = -tfA;
  paradePivot.add(treeFloat);

  // 3 Snowman Brass Musicians
  for (let i = 0; i < 3; i++) {
    const sm = makeParadeSnowman();
    const a = paradeAngles[5 + i];
    sm.position.set(Math.cos(a) * 10.0, 0, Math.sin(a) * 10.0);
    sm.rotation.y = -a;
    paradePivot.add(sm);
    snowmen.push({ mesh: sm, offset: i * 1.4 });
  }

  // Giant Gift Cart Float
  const giftFloat = new THREE.Group();
  const gfDeck = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.48, 2.2), new THREE.MeshStandardMaterial({ color: 0xe6be68, metalness: 0.55, roughness: 0.35 }));
  gfDeck.position.y = 0.46;
  const g1 = makeGiftBox(0xff6b93, 0xffffff, 1.1).group;
  g1.position.set(-0.32, 0.7, 0.25);
  const g2 = makeGiftBox(0x3f8de0, 0xffd479, 0.95).group;
  g2.position.set(0.35, 0.7, -0.35);
  giftFloat.add(gfDeck, g1, g2);
  const gfA = paradeAngles[8];
  giftFloat.position.set(Math.cos(gfA) * 10.0, 0, Math.sin(gfA) * 10.0);
  giftFloat.rotation.y = -gfA;
  paradePivot.add(giftFloat);

  group.add(paradePivot);

  // ------------------------------------------------------------------
  // FLYING SANTA CLAUS & 4 GALLOPING REINDEER (with Rudolph red nose!)
  // ------------------------------------------------------------------
  const santaGroup = new THREE.Group();
  const sleighBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.75, 2.1),
    new THREE.MeshStandardMaterial({ color: 0xd12642, roughness: 0.4 })
  );
  sleighBody.position.y = 0.45;
  const sleighTrim = new THREE.Mesh(
    new THREE.BoxGeometry(1.28, 0.14, 2.22),
    new THREE.MeshStandardMaterial({ color: 0xffcf64, metalness: 0.7, roughness: 0.25 })
  );
  sleighTrim.position.y = 0.85;
  const santaHat = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 10), new THREE.MeshStandardMaterial({ color: 0xd12642 }));
  santaHat.position.set(0, 1.65, -0.2);
  santaHat.rotation.x = -0.35;
  const santaBody = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 10), new THREE.MeshStandardMaterial({ color: 0xc9203a }));
  santaBody.position.set(0, 1.15, -0.15);
  const santaHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshStandardMaterial({ color: 0xffdfc8 }));
  santaHead.position.set(0, 1.48, -0.12);
  santaGroup.add(sleighBody, sleighTrim, santaBody, santaHead, santaHat);

  const reindeer = [];
  for (let i = 0; i < 4; i++) {
    const rd = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 0.95), new THREE.MeshStandardMaterial({ color: 0x8d5836 }));
    body.position.y = 0.65;
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 0.22), new THREE.MeshStandardMaterial({ color: 0x8d5836 }));
    neck.position.set(0, 0.98, 0.36);
    const isRudolph = i === 3;
    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(isRudolph ? 0.1 : 0.055, 8, 8),
      new THREE.MeshBasicMaterial({ color: isRudolph ? 0xff2f4a : 0x3b2418 })
    );
    nose.position.set(0, 1.05, 0.56);
    if (isRudolph) {
      const rGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: makeGlowTexture('rgba(255,60,90,1)', 'rgba(255,40,70,0.35)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      rGlow.position.copy(nose.position);
      rGlow.scale.set(0.95, 0.95, 1);
      rd.add(rGlow);
    }
    rd.add(body, neck, nose);
    rd.position.set((i % 2 === 0 ? -0.45 : 0.45), 0.1, 2.2 + Math.floor(i / 2) * 1.5);
    santaGroup.add(rd);
    reindeer.push(rd);
  }
  const santaHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeGlowTexture('rgba(255,235,175,0.8)', 'rgba(255,190,100,0.2)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  santaHalo.scale.set(5.5, 3.5, 1);
  santaHalo.position.set(0, 0.8, 1.2);
  santaGroup.add(santaHalo);
  santaGroup.position.set(-28, 12.2, -9);
  santaGroup.visible = true;
  group.add(santaGroup);

  let santaFlight = 0.25; // start mid-swoop so Santa is visible right away
  let santaActive = true;
  const stardust = [];
  for (let i = 0; i < 65; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })
    );
    s.visible = false;
    group.add(s);
    stardust.push({ sprite: s, life: 0, maxLife: 1.5 });
  }
  let dustIdx = 0;
  let dustTimer = 0;

  // Village Cottages & Pine Forest perimeter (carefully clear of front spawn sightline z > 10, |x| < 6)
  const cottageSpots = [
    [-16, -2, 0.85, 0xf2dfc8, 0x6b2434],
    [15.5, -1.5, -0.9, 0xede3d2, 0x264b3e],
    [-11.5, -14.5, 0.4, 0xf5e5d4, 0x5c2c38],
    [11.5, -14.5, -0.4, 0xe8dfd5, 0x3b4968],
  ];
  cottageSpots.forEach(([x, z, rot, wc, rc]) => {
    const c = makeCottage(wc, rc);
    c.position.set(x, 0, z);
    c.rotation.y = rot;
    group.add(c);
  });

  const pineCoords = [
    [-19, -8], [-20, 4], [-18, 16], [-11, 18], [11, 18], [18, 16],
    [20, 4], [19, -8], [15, -17], [-15, -17], [7, -18], [-7, -18],
    [-22, -14], [22, -14], [22, 11], [-22, 11],
  ];
  pineCoords.forEach(([x, z], i) => {
    const p = makePineTree(0.95 + (i % 3) * 0.28);
    p.position.set(x, 0, z);
    group.add(p);
  });

  // Victorian Street Lamps (placed away from spawn camera sightline!)
  const lampCoords = [[-5.2, 2.2], [5.2, 2.2], [-4.8, -8.5], [4.8, -8.5], [-10.5, 4.5], [10.5, -3.5]];
  lampCoords.forEach(([x, z]) => {
    const l = makeLampPost();
    l.position.set(x, 0, z);
    group.add(l);
  });

  // 14 Gift Boxes (10 Village Stops + 4 Secret Outskirts Gifts)
  const giftItems = [];
  VILLAGE_STOPS.forEach((stop, idx) => {
    const colors = [0xd6324d, 0x269973, 0x3a6ec4, 0xc95296, 0xe08d2f];
    const g = makeGiftBox(colors[idx % colors.length], 0xffe084, 0.95);
    g.group.position.set(stop.giftPos[0], stop.giftPos[1], stop.giftPos[2]);
    group.add(g.group);
    giftItems.push({
      ...stop,
      isSecret: false,
      opened: false,
      mesh: g.group,
      halo: g.halo,
      baseY: stop.giftPos[1],
    });
  });

  SECRET_GIFTS.forEach((sg) => {
    const g = makeGiftBox(0xffc95e, 0xd6324d, 0.85);
    g.group.position.set(sg.position[0], sg.position[1], sg.position[2]);
    group.add(g.group);
    giftItems.push({
      ...sg,
      isSecret: true,
      opened: false,
      mesh: g.group,
      halo: g.halo,
      baseY: sg.position[1],
    });
  });

  // ------------------------------------------------------------------
  // DYNAMIC EVENT PARTICLE SYSTEMS
  // ------------------------------------------------------------------

  // Ambient Snowfall
  const snowCount = 520;
  const sPos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 46;
    sPos[i * 3 + 1] = Math.random() * 24;
    sPos[i * 3 + 2] = (Math.random() - 0.5) * 46;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const snowPoints = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.22, transparent: true, opacity: 0.85 })
  );
  group.add(snowPoints);

  // Golden Snow Flurry Vortex around couple
  const flurryCount = 140;
  const flurrySprites = [];
  for (let i = 0; i < flurryCount; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })
    );
    s.scale.set(0.28, 0.28, 1);
    s.visible = false;
    group.add(s);
    flurrySprites.push({ sprite: s, angle: (i / flurryCount) * Math.PI * 8, r: 0.8 + Math.random() * 2.4, y: Math.random() * 3.8 });
  }
  let flurryTimer = 0;

  // Wish Lanterns
  const lanterns = [];
  const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffc766 });
  for (let i = 0; i < 24; i++) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.34, 8), lanternMat);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: makeGlowTexture('rgba(255,215,120,0.9)', 'rgba(255,140,60,0.28)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    halo.scale.set(1.2, 1.2, 1);
    l.add(halo);
    l.visible = false;
    group.add(l);
    lanterns.push({ mesh: l, active: false, velY: 0, drift: 0, life: 0 });
  }

  // Meteor Shower
  const meteors = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.12, 3.6),
      new THREE.MeshBasicMaterial({ color: 0xc2f2ff, transparent: true, opacity: 0.9 })
    );
    m.visible = false;
    group.add(m);
    meteors.push({ mesh: m, active: false, vel: new THREE.Vector3(), life: 0 });
  }
  let meteorShowerTimer = 0;

  // Crystal Ice Bubbles (NEW event!)
  const bubbles = [];
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: 0xbaf2ff,
    emissive: 0x52c8ff,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.56,
    roughness: 0.08,
    metalness: 0.5,
  });
  for (let i = 0; i < 36; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.18 + Math.random() * 0.24, 14, 12), bubbleMat);
    b.visible = false;
    group.add(b);
    bubbles.push({ mesh: b, active: false, velY: 0, phase: Math.random() * Math.PI * 2, life: 0 });
  }
  let bubblesTimer = 0;

  // Bell chime floating note orbs
  const chimeOrbs = [];
  for (let i = 0; i < 20; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: i % 2 === 0 ? glowTex : heartTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })
    );
    s.visible = false;
    group.add(s);
    chimeOrbs.push({ sprite: s, vel: new THREE.Vector3(), life: 0 });
  }
  let bellTimer = 0;

  // Parade Confetti
  const confettiColors = [0xff6b93, 0xffd166, 0x62e3ff, 0x6ee7c0, 0xffffff];
  const confetti = [];
  for (let i = 0; i < 90; i++) {
    const c = new THREE.Mesh(
      new THREE.PlaneGeometry(0.16, 0.24),
      new THREE.MeshBasicMaterial({ color: confettiColors[i % confettiColors.length], side: THREE.DoubleSide })
    );
    c.visible = false;
    group.add(c);
    confetti.push({ mesh: c, velY: 0, spin: 0 });
  }

  // Fireworks / Crackers System
  const fwParticles = [];
  let fireworkQueue = [];
  const fwPalette = [0xff6fa5, 0xffd966, 0x66e8ff, 0xffffff, 0x7effc6];

  function spawnFireworkBurst(origin) {
    const color = new THREE.Color(fwPalette[Math.floor(Math.random() * fwPalette.length)]);
    const count = 42;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: glowTex,
        color,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 1,
      });
      const s = new THREE.Sprite(mat);
      s.position.copy(origin);
      const sz = 0.55 + Math.random() * 0.45;
      s.scale.set(sz, sz, 1);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const spd = 3.2 + Math.random() * 5.2;
      const vel = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * spd,
        Math.cos(phi) * spd + 1.1,
        Math.sin(phi) * Math.sin(theta) * spd
      );
      group.add(s);
      fwParticles.push({ sprite: s, vel, life: 0, maxLife: 1.15 + Math.random() * 0.55 });
    }
    // Bright flash core
    const core = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTex, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 1 })
    );
    core.position.copy(origin);
    core.scale.set(5.2, 5.2, 1);
    group.add(core);
    fwParticles.push({ sprite: core, vel: new THREE.Vector3(), life: 0, maxLife: 0.28 });
  }

  let bonfireBoost = 0;
  let auroraBoost = 0;

  // Event triggers
  function triggerFireworksShow(waveCount = 5, onFlash = null) {
    for (let i = 0; i < waveCount; i++) {
      fireworkQueue.push({
        delay: i * 0.48,
        origin: new THREE.Vector3((Math.random() - 0.5) * 14, 10.5 + Math.random() * 5.0, -4.5 + (Math.random() - 0.5) * 5.5),
        onFlash,
      });
    }
  }

  function triggerBonfire() {
    bonfireBoost = 9.0;
  }

  function triggerSanta() {
    santaActive = true;
    santaFlight = 0;
    santaGroup.visible = true;
  }

  function triggerParade() {
    paradeActive = true;
    paradeTimer = 14.0;
    paradeSpeed = 0.52;
    confetti.forEach((c) => {
      c.mesh.visible = true;
      const a = Math.random() * Math.PI * 2;
      const r = 6 + Math.random() * 8;
      c.mesh.position.set(Math.cos(a) * r, 8 + Math.random() * 7, Math.sin(a) * r);
      c.velY = 1.6 + Math.random() * 1.4;
      c.spin = 2 + Math.random() * 4;
    });
  }

  function triggerLanterns() {
    lanterns.forEach((l, i) => {
      l.active = true;
      l.mesh.visible = true;
      l.mesh.position.set(-8.5 + (Math.random() - 0.5) * 8, 1.4 + (i % 5) * 0.6, -6.5 + (Math.random() - 0.5) * 8);
      l.velY = 0.85 + Math.random() * 0.9;
      l.drift = Math.random() * Math.PI * 2;
      l.life = 0;
    });
  }

  function triggerFlurry() {
    flurryTimer = 9.0;
    flurrySprites.forEach((f) => {
      f.sprite.visible = true;
    });
  }

  function triggerMeteors() {
    meteorShowerTimer = 8.5;
  }

  function triggerAuroraDance() {
    auroraBoost = 11.0;
  }

  function triggerBells() {
    bellTimer = 7.0;
    chimeOrbs.forEach((o, i) => {
      o.sprite.visible = true;
      o.sprite.position.set(-12.2 + (Math.random() - 0.5) * 1.4, 5.6, -1.5 + (Math.random() - 0.5) * 1.4);
      o.sprite.scale.set(0.55, 0.55, 1);
      o.vel.set((Math.random() - 0.5) * 2.2, 1.2 + Math.random() * 1.4, (Math.random() - 0.5) * 2.2);
      o.life = -i * 0.1;
    });
  }

  function triggerBubbles() {
    bubblesTimer = 11.0;
    bubbles.forEach((b, i) => {
      b.active = true;
      b.mesh.visible = true;
      b.mesh.position.set(12.0 + (Math.random() - 0.5) * 6, 1.0 + (i % 4) * 0.5, 9.2 + (Math.random() - 0.5) * 6);
      b.velY = 0.7 + Math.random() * 1.1;
      b.life = 0;
    });
  }

  function revealChurchPortal() {
    churchPortal.visible = true;
  }

  function update(dt, elapsed, couplePos) {
    // Aurora shader dance
    auroraUniforms.uTime.value = elapsed;
    if (auroraBoost > 0) {
      auroraBoost = Math.max(0, auroraBoost - dt);
      auroraUniforms.uIntensity.value = 0.72 + 0.85 * Math.sin(Math.min(1, auroraBoost) * Math.PI * 0.5);
    } else {
      auroraUniforms.uIntensity.value += (0.72 - auroraUniforms.uIntensity.value) * dt * 2;
    }

    // Tree twinkling
    treeStar.rotation.y = elapsed * 1.1;
    treeLights.forEach((b, i) => {
      const s = 0.88 + 0.24 * Math.sin(elapsed * 3.1 + i * 0.7);
      b.scale.setScalar(s);
    });

    // Bonfire animation
    if (bonfireBoost > 0) bonfireBoost = Math.max(0, bonfireBoost - dt);
    const boostScale = 1 + (bonfireBoost > 0 ? 0.55 : 0);
    flames.forEach((f, i) => {
      f.scale.y = (0.85 + Math.sin(elapsed * 9 + i * 1.7) * 0.25) * boostScale;
      f.scale.x = (0.9 + Math.cos(elapsed * 8 + i) * 0.14) * boostScale;
    });
    fireLight.intensity = (2.0 + Math.sin(elapsed * 10) * 0.35) * boostScale;

    // Ferris wheel & Train
    wheelPivot.rotation.z = elapsed * 0.26;
    trainPivot.rotation.y = elapsed * 0.65;
    spire.rotation.y = elapsed * 0.9;

    // Bell Tower swinging
    if (bellTimer > 0) {
      bellTimer = Math.max(0, bellTimer - dt);
      bellPivot.rotation.z = Math.sin(elapsed * 9.5) * 0.42;
    } else {
      bellPivot.rotation.z = Math.sin(elapsed * 1.4) * 0.06;
    }
    chimeOrbs.forEach((o) => {
      if (!o.sprite.visible) return;
      o.life += dt;
      if (o.life < 0) return;
      o.sprite.position.addScaledVector(o.vel, dt);
      o.sprite.material.opacity = Math.max(0, 1 - o.life / 2.6);
      if (o.life > 2.6) o.sprite.visible = false;
    });

    // Parade motion
    if (paradeTimer > 0) {
      paradeTimer = Math.max(0, paradeTimer - dt);
      if (paradeTimer === 0) paradeSpeed = 0.22;
    }
    paradePivot.rotation.y += dt * paradeSpeed;
    nutcrackers.forEach(({ mesh, offset }) => {
      const m = Math.sin(elapsed * 8 + offset);
      mesh.userData.leftLeg.rotation.x = m * 0.35;
      mesh.userData.rightLeg.rotation.x = -m * 0.35;
      mesh.position.y = Math.abs(m) * 0.09;
    });
    snowmen.forEach(({ mesh, offset }) => {
      mesh.position.y = Math.abs(Math.sin(elapsed * 5.2 + offset)) * 0.14;
      mesh.rotation.z = Math.sin(elapsed * 3.8 + offset) * 0.08;
    });
    spinStar.rotation.y = elapsed * 2.1;

    // Parade confetti
    confetti.forEach((c) => {
      if (!c.mesh.visible) return;
      c.mesh.position.y -= dt * c.velY;
      c.mesh.rotation.x += dt * c.spin;
      c.mesh.rotation.y += dt * c.spin * 0.8;
      if (c.mesh.position.y < 0.05) {
        if (paradeTimer > 0) {
          c.mesh.position.y = 11 + Math.random() * 4;
        } else {
          c.mesh.visible = false;
        }
      }
    });

    // Flying Santa across the aurora right above the tree!
    if (santaActive) {
      santaFlight += dt * 0.075;
      if (santaFlight > 1.15) {
        santaFlight = 0; // loop gently so the sky stays magical
      }
      const x = -28 + santaFlight * 56;
      const y = 10.6 + Math.sin(santaFlight * Math.PI) * 3.2;
      const z = -9 + Math.cos(santaFlight * Math.PI * 1.4) * 4.5;
      santaGroup.position.set(x, y, z);
      santaGroup.rotation.y = Math.PI / 2;
      santaGroup.rotation.z = Math.sin(elapsed * 2.2) * 0.05;
      reindeer.forEach((rd, i) => {
        rd.position.y = 0.1 + Math.sin(elapsed * 9 + i * 0.9) * 0.18;
      });

      dustTimer += dt;
      if (dustTimer > 0.04) {
        dustTimer = 0;
        const p = stardust[dustIdx % stardust.length];
        dustIdx++;
        p.sprite.visible = true;
        p.sprite.position.set(x - 0.8 + (Math.random() - 0.5) * 0.8, y + (Math.random() - 0.5) * 0.6, z + (Math.random() - 0.5) * 0.6);
        const sz = 0.45 + Math.random() * 0.45;
        p.sprite.scale.set(sz, sz, 1);
        p.life = 0;
      }
    }
    stardust.forEach((p) => {
      if (!p.sprite.visible) return;
      p.life += dt;
      p.sprite.position.y -= dt * 0.35;
      p.sprite.material.opacity = Math.max(0, 0.9 * (1 - p.life / p.maxLife));
      if (p.life > p.maxLife) p.sprite.visible = false;
    });

    // Gifts gentle hover
    giftItems.forEach((g, idx) => {
      g.mesh.rotation.y = elapsed * (g.opened ? 0.25 : 0.75) + idx;
      if (g.isSecret || !g.opened) {
        g.mesh.position.y = g.baseY + Math.sin(elapsed * 2.2 + idx) * (g.isSecret ? 0.22 : 0.08);
      }
      g.halo.material.opacity = g.opened ? 0.12 : 0.45 + Math.sin(elapsed * 3 + idx) * 0.18;
    });

    // Church Portal shimmer
    if (churchPortal.visible) {
      portalCurtain.material.opacity = 0.42 + Math.sin(elapsed * 3.0) * 0.18;
    }

    // Ambient snowfall
    const sp = snowGeo.attributes.position.array;
    for (let i = 0; i < snowCount; i++) {
      sp[i * 3 + 1] -= dt * (0.9 + (i % 5) * 0.18);
      sp[i * 3] += Math.sin(elapsed + i) * dt * 0.18;
      if (sp[i * 3 + 1] < 0) sp[i * 3 + 1] = 22 + Math.random() * 3;
    }
    snowGeo.attributes.position.needsUpdate = true;

    // Golden Snow Flurry vortex
    if (flurryTimer > 0) {
      flurryTimer = Math.max(0, flurryTimer - dt);
      const alpha = Math.min(1, flurryTimer);
      flurrySprites.forEach((f) => {
        f.angle += dt * 2.1;
        f.y = (f.y + dt * 1.1) % 4.0;
        f.sprite.position.set(
          couplePos.x + Math.cos(f.angle) * f.r,
          f.y,
          couplePos.z + Math.sin(f.angle) * f.r
        );
        f.sprite.material.opacity = alpha * 0.85;
      });
    } else {
      flurrySprites.forEach((f) => {
        if (f.sprite.visible) f.sprite.visible = false;
      });
    }

    // Wish Lanterns rising
    lanterns.forEach((l) => {
      if (!l.active) return;
      l.life += dt;
      l.mesh.position.y += dt * l.velY;
      l.mesh.position.x += Math.sin(elapsed + l.drift) * dt * 0.45;
      if (l.life > 14 || l.mesh.position.y > 26) {
        l.active = false;
        l.mesh.visible = false;
      }
    });

    // Meteor Shower
    if (meteorShowerTimer > 0) {
      meteorShowerTimer = Math.max(0, meteorShowerTimer - dt);
      if (Math.random() < dt * 2.8) {
        const free = meteors.find((m) => !m.active);
        if (free) {
          free.active = true;
          free.mesh.visible = true;
          free.mesh.position.set(-22 + Math.random() * 44, 18 + Math.random() * 9, -24 - Math.random() * 12);
          free.vel.set(16 + Math.random() * 10, -8 - Math.random() * 5, 4);
          free.mesh.lookAt(free.mesh.position.clone().add(free.vel));
          free.life = 0;
        }
      }
    }
    meteors.forEach((m) => {
      if (!m.active) return;
      m.life += dt;
      m.mesh.position.addScaledVector(m.vel, dt);
      if (m.life > 1.6) {
        m.active = false;
        m.mesh.visible = false;
      }
    });

    // Crystal Ice Bubbles
    bubbles.forEach((b) => {
      if (!b.active) return;
      b.life += dt;
      b.mesh.position.y += dt * b.velY;
      b.mesh.position.x += Math.sin(elapsed * 1.5 + b.phase) * dt * 0.55;
      if (b.life > 11 || b.mesh.position.y > 14) {
        if (bubblesTimer > 0) {
          b.mesh.position.y = 1.0;
          b.life = 0;
        } else {
          b.active = false;
          b.mesh.visible = false;
        }
      }
    });
    if (bubblesTimer > 0) bubblesTimer = Math.max(0, bubblesTimer - dt);

    // Firework queue
    for (let i = fireworkQueue.length - 1; i >= 0; i--) {
      fireworkQueue[i].delay -= dt;
      if (fireworkQueue[i].delay <= 0) {
        const item = fireworkQueue.splice(i, 1)[0];
        spawnFireworkBurst(item.origin);
        if (item.onFlash) item.onFlash();
      }
    }

    // Update firework particles
    for (let i = fwParticles.length - 1; i >= 0; i--) {
      const p = fwParticles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        group.remove(p.sprite);
        p.sprite.material.dispose();
        fwParticles.splice(i, 1);
        continue;
      }
      p.sprite.position.addScaledVector(p.vel, dt);
      p.vel.y -= dt * 3.8;
      p.sprite.material.opacity = 1 - p.life / p.maxLife;
    }
  }

  return {
    group,
    update,
    giftItems,
    spawnPos: new THREE.Vector3(0, 0, 7.6),
    museumDoorPos: new THREE.Vector3(0, 0, -11.4),
    churchPortalPos: new THREE.Vector3(0, 0, -8.5),
    isChurchPortalOpen: () => churchPortal.visible,
    revealChurchPortal,
    triggerFireworksShow,
    triggerBonfire,
    triggerSanta,
    triggerParade,
    triggerLanterns,
    triggerFlurry,
    triggerMeteors,
    triggerAuroraDance,
    triggerBells,
    triggerBubbles,
    bounds: { x: 18, z: 18 },
  };
}
