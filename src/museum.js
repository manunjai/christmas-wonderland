import * as THREE from 'three';
import { MUSEUM_MEMORIES } from './config.js';
import { makeGlowTexture, makeMonogramTexture } from './textures.js';

export function createMuseum(names = { partnerA: 'Kabir', partnerB: 'Aanya' }) {
  const group = new THREE.Group();
  const loader = new THREE.TextureLoader();

  // Warm indoor lighting
  const hemi = new THREE.HemisphereLight(0xfff1dc, 0x3b1a22, 0.95);
  group.add(hemi);
  const key = new THREE.PointLight(0xffdfb0, 2.4, 30, 1.3);
  key.position.set(0, 6.2, 0);
  group.add(key);

  // Room dimensions
  const width = 14;
  const depth = 18;
  const height = 6.2;

  // Polished dark wood floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshStandardMaterial({ color: 0x3c251c, roughness: 0.42, metalness: 0.08 })
  );
  floor.rotation.x = -Math.PI / 2;
  group.add(floor);

  // Velvet crimson carpet runner
  const carpet = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, depth - 1.2),
    new THREE.MeshStandardMaterial({ color: 0x8a1830, roughness: 0.88 })
  );
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.y = 0.02;
  group.add(carpet);

  // Gold carpet trim
  [-2.05, 2.05].forEach((x) => {
    const trim = new THREE.Mesh(
      new THREE.PlaneGeometry(0.14, depth - 1.2),
      new THREE.MeshStandardMaterial({ color: 0xe6be68, roughness: 0.35, metalness: 0.7 })
    );
    trim.rotation.x = -Math.PI / 2;
    trim.position.set(x, 0.025, 0);
    group.add(trim);
  });

  // Cream-ivory walls with deep mahogany wainscoting
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x4b1b29, roughness: 0.84 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.4), wallMat);
  backWall.position.set(0, height / 2, -depth / 2);
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.4), wallMat);
  frontWall.position.set(0, height / 2, depth / 2);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, height, depth), wallMat);
  leftWall.position.set(-width / 2, height / 2, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, height, depth), wallMat);
  rightWall.position.set(width / 2, height / 2, 0);
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshStandardMaterial({ color: 0x26121b, roughness: 0.9 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = height;
  group.add(backWall, frontWall, leftWall, rightWall, ceiling);

  // Exit crimson door on front wall
  const exitDoor = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 3.8, 0.25),
    new THREE.MeshStandardMaterial({ color: 0xb82942, roughness: 0.48 })
  );
  exitDoor.position.set(0, 1.9, depth / 2 - 0.25);
  group.add(exitDoor);
  const doorGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 3.2),
    new THREE.MeshBasicMaterial({ color: 0xffd584, transparent: true, opacity: 0.35 })
  );
  doorGlow.rotation.y = Math.PI;
  doorGlow.position.set(0, 1.85, depth / 2 - 0.39);
  group.add(doorGlow);

  // Monogram centerpiece frame on back wall
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xe6be68, roughness: 0.28, metalness: 0.82 });
  const monogramMat = new THREE.MeshBasicMaterial({ map: makeMonogramTexture(names.partnerA, names.partnerB) });
  const monogramFrame = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.3, 0.22), frameMat);
  monogramFrame.position.set(0, 3.25, -depth / 2 + 0.32);
  const monogramCanvas = new THREE.Mesh(new THREE.PlaneGeometry(4.35, 2.85), monogramMat);
  monogramCanvas.position.set(0, 3.25, -depth / 2 + 0.45);
  group.add(monogramFrame, monogramCanvas);

  // Wreaths flanking the monogram
  [-3.8, 3.8].forEach((wx) => {
    const wreath = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.14, 8, 18),
      new THREE.MeshStandardMaterial({ color: 0x1f5a3f, roughness: 0.85 })
    );
    wreath.position.set(wx, 3.4, -depth / 2 + 0.32);
    const bow = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.18, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xd12945, roughness: 0.5 })
    );
    bow.position.set(wx, 2.85, -depth / 2 + 0.42);
    group.add(wreath, bow);
  });

  // 6 Framed watercolor couple illustrations along left & right walls
  const paintingMaterials = [];
  const zPositions = [-4.8, 0, 4.8];
  MUSEUM_MEMORIES.forEach((mem, idx) => {
    const isLeft = idx < 3;
    const zi = idx % 3;
    const x = isLeft ? -width / 2 + 0.32 : width / 2 - 0.32;
    const z = zPositions[zi];
    const rotY = isLeft ? Math.PI / 2 : -Math.PI / 2;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.65, 0.18), frameMat);
    frame.position.set(x, 2.9, z);
    frame.rotation.y = rotY;
    group.add(frame);

    const tex = loader.load(mem.src);
    tex.colorSpace = THREE.SRGBColorSpace;
    const pMat = new THREE.MeshBasicMaterial({ map: tex });
    paintingMaterials.push(pMat);

    const art = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 2.28), pMat);
    art.position.set(isLeft ? x + 0.11 : x - 0.11, 2.9, z);
    art.rotation.y = rotY;
    group.add(art);

    // Warm gallery spotlight above each painting
    const spot = new THREE.PointLight(0xffe1b5, 0.85, 8, 1.5);
    spot.position.set(isLeft ? x + 1.1 : x - 1.1, 4.8, z);
    group.add(spot);

    // Brass stanchions & velvet rope in front of painting
    const sx = isLeft ? -3.4 : 3.4;
    [-1.4, 1.4].forEach((dz) => {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.05, 0.92, 10),
        frameMat
      );
      post.position.set(sx, 0.46, z + dz);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 12), frameMat);
      base.position.set(sx, 0.025, z + dz);
      group.add(post, base);
    });
    const rope = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(sx, 0.78, z - 1.4),
          new THREE.Vector3(sx, 0.56, z),
          new THREE.Vector3(sx, 0.78, z + 1.4)
        ),
        14,
        0.032,
        8,
        false
      ),
      new THREE.MeshStandardMaterial({ color: 0xb8203c, roughness: 0.7 })
    );
    group.add(rope);
  });

  // Soft bokeh golden stars floating gently in the gallery
  const bokehTex = makeGlowTexture('rgba(255,244,200,0.95)', 'rgba(255,204,110,0.35)', 128);
  const bokehStars = [];
  for (let i = 0; i < 42; i++) {
    const mat = new THREE.SpriteMaterial({
      map: bokehTex,
      transparent: true,
      opacity: 0.25 + Math.random() * 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const s = new THREE.Sprite(mat);
    s.position.set((Math.random() - 0.5) * 11, 1.5 + Math.random() * 3.8, (Math.random() - 0.5) * 14);
    const sz = 0.22 + Math.random() * 0.36;
    s.scale.set(sz, sz, 1);
    group.add(s);
    bokehStars.push({ sprite: s, baseY: s.position.y, phase: Math.random() * Math.PI * 2, baseOpacity: mat.opacity });
  }

  function updatePainting(index, dataUrl) {
    if (!paintingMaterials[index]) return;
    loader.load(dataUrl, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      if (paintingMaterials[index].map) paintingMaterials[index].map.dispose();
      paintingMaterials[index].map = tex;
      paintingMaterials[index].needsUpdate = true;
    });
  }

  function setNames(nextNames) {
    if (monogramMat.map) monogramMat.map.dispose();
    monogramMat.map = makeMonogramTexture(nextNames.partnerA, nextNames.partnerB);
    monogramMat.needsUpdate = true;
  }

  function update(dt, elapsed) {
    for (const b of bokehStars) {
      b.sprite.position.y = b.baseY + Math.sin(elapsed * 0.7 + b.phase) * 0.25;
      b.sprite.material.opacity = b.baseOpacity * (0.65 + 0.35 * Math.sin(elapsed * 1.4 + b.phase));
    }
  }

  return {
    group,
    update,
    updatePainting,
    setNames,
    spawnPos: new THREE.Vector3(0, 0, 1.8),
    exitDoorPos: new THREE.Vector3(0, 0, depth / 2 - 1.2),
    bounds: { x: 5.5, z: 7.2 },
    camBounds: { x: 5.9, zMin: -7.8, zMax: 7.6, yMax: 5.2 },
  };
}
