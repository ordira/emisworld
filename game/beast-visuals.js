(function (global) {
  'use strict';

  const faceTextureCache = new Map();

  function getStylizedFaceTexture(THREE, variant = 'villager') {
    const key = String(variant || 'villager');
    if (faceTextureCache.has(key)) return faceTextureCache.get(key);

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 256);

    // Soft cheek blush
    const blushColor = key === 'fox_envoy'
      ? 'rgba(248, 134, 178, 0.72)'
      : 'rgba(255, 148, 142, 0.68)';
    for (const cx of [102, 154]) {
      const blush = ctx.createRadialGradient(cx, 138, 1, cx, 138, 14);
      blush.addColorStop(0, blushColor);
      blush.addColorStop(1, 'rgba(255, 148, 142, 0)');
      ctx.fillStyle = blush;
      ctx.beginPath();
      ctx.arc(cx, 138, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    if (key === 'blindfold') {
      // Crisp silk blindfold ribbon across eyes with subtle fabric sheen folds
      const bandGrad = ctx.createLinearGradient(0, 108, 0, 134);
      bandGrad.addColorStop(0, '#f4f7fb');
      bandGrad.addColorStop(0.5, '#ffffff');
      bandGrad.addColorStop(1, '#dce6ef');
      ctx.fillStyle = bandGrad;
      ctx.fillRect(42, 108, 172, 26);

      ctx.strokeStyle = 'rgba(130, 152, 172, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(42, 109);
      ctx.lineTo(214, 109);
      ctx.moveTo(42, 133);
      ctx.lineTo(214, 133);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(162, 184, 204, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(64, 117);
      ctx.quadraticCurveTo(128, 121, 192, 116);
      ctx.moveTo(70, 125);
      ctx.quadraticCurveTo(128, 129, 188, 124);
      ctx.stroke();
    } else {
      // Eyes
      const eyeW = key === 'child' || key === 'fairy' ? 6.0 : (key === 'fox_envoy' ? 6.4 : 5.3);
      const eyeH = key === 'child' || key === 'fairy' ? 7.6 : (key === 'fox_envoy' ? 5.6 : 6.7);
      const eyeFill = key === 'fox_envoy' ? '#b86814' : (key === 'fairy' ? '#2c1f2e' : '#261b17');

      for (const idx of [0, 1]) {
        const ex = idx === 0 ? 111 : 145;
        ctx.fillStyle = eyeFill;
        ctx.beginPath();
        ctx.ellipse(ex, 122, eyeW, eyeH, 0, 0, Math.PI * 2);
        ctx.fill();

        if (key === 'fox_envoy') {
          ctx.strokeStyle = '#c43e6a';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          const dir = idx === 0 ? -1 : 1;
          ctx.moveTo(ex, 117);
          ctx.lineTo(ex + dir * 10, 114);
          ctx.stroke();
        }

        // Specular catchlights
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 1.9, 119.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex + 1.6, 124.8, 1.0, 0, Math.PI * 2);
        ctx.fill();

        // Eyebrows
        ctx.strokeStyle = key === 'elder' ? '#e2e6ea' : (key === 'fox_envoy' ? '#9e7c8c' : '#4a3226');
        ctx.lineWidth = key === 'elder' ? 3.2 : 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - 6.5, 110);
        ctx.quadraticCurveTo(ex, 106.5, ex + 6.5, 110);
        ctx.stroke();
      }
    }

    // Fairy forehead blossom mark (huadian)
    if (key === 'fairy') {
      ctx.fillStyle = '#e64d84';
      ctx.beginPath();
      ctx.arc(128, 103, 3.0, 0, Math.PI * 2);
      ctx.fill();
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(a) * 3.8, 103 + Math.sin(a) * 3.8, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle nose
    ctx.strokeStyle = 'rgba(165, 102, 86, 0.5)';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(128, 130);
    ctx.lineTo(126, 135.5);
    ctx.stroke();

    // Mouth / Elder mustache & beard
    if (key === 'elder') {
      ctx.fillStyle = '#eef1f4';
      ctx.beginPath();
      ctx.ellipse(121, 141, 8.5, 3.8, -0.15, 0, Math.PI * 2);
      ctx.ellipse(135, 141, 8.5, 3.8, 0.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(116, 145);
      ctx.quadraticCurveTo(128, 168, 140, 145);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = key === 'fairy' || key === 'fox_envoy' ? '#c94c72' : '#9c4e46';
      ctx.lineWidth = key === 'child' ? 2.8 : 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(128, 141, key === 'child' ? 9.5 : 8.0, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    faceTextureCache.set(key, tex);
    return tex;
  }

  const CUSTOM_BEAST_IDS = new Set([
    'peach_mountain_ape',
    'petal_fox',
    'stream_water_spirit',
    'lotus_koi_fiend',
    'sylvan_guardian'
  ]);

  function hasCustomBeast(beastId) {
    return CUSTOM_BEAST_IDS.has(String(beastId || ''));
  }

  function makePetalBlossom(THREE, colorHex = 0xffb3d4, coreHex = 0xffe484, scale = 1) {
    const grp = new THREE.Group();
    const petalMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.22,
      roughness: 0.45,
      side: THREE.DoubleSide
    });
    const petalGeo = new THREE.SphereGeometry(0.11 * scale, 8, 6);
    petalGeo.scale(1.2, 0.45, 0.78);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const p = new THREE.Mesh(petalGeo, petalMat);
      p.position.set(Math.cos(a) * 0.12 * scale, 0, Math.sin(a) * 0.12 * scale);
      p.rotation.y = -a;
      grp.add(p);
    }
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.055 * scale, 8, 6),
      new THREE.MeshBasicMaterial({ color: coreHex })
    );
    grp.add(core);
    return grp;
  }

  function buildPeachMountainApe(THREE, def) {
    const g = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: def.bodyColor || 0x7c5442, roughness: 0.78 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfb89c, roughness: 0.65 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd56b, emissive: 0x8a5b14, emissiveIntensity: 0.3, metalness: 0.55, roughness: 0.32 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfff0b8 });

    const bodyPivot = new THREE.Group();
    g.add(bodyPivot);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 12), furMat);
    torso.scale.set(1.02, 1.15, 0.88);
    torso.position.set(0, 1.05, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), skinMat);
    belly.scale.set(0.92, 1.02, 0.55);
    belly.position.set(0, 1.02, 0.38);
    bodyPivot.add(belly);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.44, 14, 12), furMat);
    head.position.set(0, 1.82, 0.16);
    head.castShadow = true;
    bodyPivot.add(head);

    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), skinMat);
    muzzle.scale.set(1.05, 0.82, 0.9);
    muzzle.position.set(0, 1.72, 0.45);
    bodyPivot.add(muzzle);

    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), skinMat);
      ear.scale.set(0.55, 1, 0.75);
      ear.position.set(s * 0.44, 1.84, 0.12);
      bodyPivot.add(ear);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), eyeMat);
      eye.position.set(s * 0.15, 1.88, 0.52);
      bodyPivot.add(eye);
    }

    const headband = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.045, 8, 20), goldMat);
    headband.rotation.x = Math.PI * 0.46;
    headband.position.set(0, 2.02, 0.16);
    bodyPivot.add(headband);

    const blossom = makePetalBlossom(THREE, def.accentColor || 0xffb3d4, 0xffe484, 0.85);
    blossom.position.set(0, 2.1, 0.54);
    blossom.rotation.x = Math.PI * 0.45;
    bodyPivot.add(blossom);

    const armPivots = [];
    for (const s of [-1, 1]) {
      const armPiv = new THREE.Group();
      armPiv.position.set(s * 0.66, 1.38, 0.08);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.96, 9), furMat);
      arm.position.set(s * 0.08, -0.45, 0.12);
      arm.rotation.z = s * 0.22;
      arm.rotation.x = -0.25;
      arm.castShadow = true;
      const fist = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), skinMat);
      fist.position.set(s * 0.18, -0.92, 0.24);
      armPiv.add(arm, fist);
      bodyPivot.add(armPiv);
      armPivots.push(armPiv);

      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.66, 9), furMat);
      leg.position.set(s * 0.34, 0.35, -0.05);
      leg.castShadow = true;
      g.add(leg);
    }

    const tailPiv = new THREE.Group();
    tailPiv.position.set(0, 0.65, -0.5);
    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.065, 8, 16, Math.PI * 1.25), furMat);
    tail.rotation.y = Math.PI / 2;
    tail.position.set(0, 0.26, -0.34);
    tailPiv.add(tail);
    bodyPivot.add(tailPiv);

    const sc = def.scale || 1.08;
    g.scale.setScalar(sc);
    return {
      group: g,
      animate(_dt, elapsed) {
        bodyPivot.position.y = Math.abs(Math.sin(elapsed * 3.8)) * 0.1;
        bodyPivot.rotation.z = Math.sin(elapsed * 1.9) * 0.06;
        armPivots[0].rotation.x = Math.sin(elapsed * 3.8) * 0.38;
        armPivots[1].rotation.x = -Math.sin(elapsed * 3.8) * 0.38;
        tailPiv.rotation.y = Math.sin(elapsed * 3.2) * 0.28;
      }
    };
  }

  function buildPetalFox(THREE, def) {
    const g = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: def.bodyColor || 0xc95e82, roughness: 0.62 });
    const creamMat = new THREE.MeshStandardMaterial({ color: def.accentColor || 0xfff0c8, emissive: 0xffd0e4, emissiveIntensity: 0.18, roughness: 0.55 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffe47a });

    const bodyPivot = new THREE.Group();
    g.add(bodyPivot);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.54, 14, 12), furMat);
    torso.scale.set(0.88, 0.85, 1.55);
    torso.position.set(0, 0.78, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);

    const chestRuff = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), creamMat);
    chestRuff.scale.set(0.9, 0.95, 0.75);
    chestRuff.position.set(0, 0.84, 0.62);
    bodyPivot.add(chestRuff);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.24, 0.76);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 12), furMat);
    skull.scale.set(1.02, 0.9, 1.08);
    skull.castShadow = true;
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 10), creamMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, -0.05, 0.36);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0x3b1f2b }));
    nose.position.set(0, -0.04, 0.57);
    headGroup.add(skull, snout, nose);

    for (const s of [-1, 1]) {
      const earOut = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.38, 6), furMat);
      earOut.position.set(s * 0.21, 0.36, -0.02);
      earOut.rotation.z = -s * 0.22;
      const earIn = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 6), creamMat);
      earIn.position.set(s * 0.21, 0.35, 0.04);
      earIn.rotation.z = -s * 0.22;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
      eye.position.set(s * 0.14, 0.06, 0.3);
      headGroup.add(earOut, earIn, eye);
    }
    bodyPivot.add(headGroup);

    for (const lx of [-0.26, 0.26]) {
      for (const lz of [-0.46, 0.48]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.62, 8), furMat);
        leg.position.set(lx, 0.32, lz);
        leg.castShadow = true;
        bodyPivot.add(leg);
      }
    }

    // 5 fanned spirit tails
    const tailPivots = [];
    for (let t = 0; t < 5; t++) {
      const fan = (t - 2) * 0.34;
      const tp = new THREE.Group();
      tp.position.set(0, 0.88, -0.72);
      tp.rotation.y = fan;
      const tBody = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.92, 10), t % 2 === 0 ? furMat : creamMat);
      tBody.rotation.x = -Math.PI * 0.32;
      tBody.position.set(0, 0.32, -0.32);
      const tTip = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), creamMat);
      tTip.position.set(0, 0.56, -0.56);
      tp.add(tBody, tTip);
      bodyPivot.add(tp);
      tailPivots.push(tp);
    }

    const petalRing = new THREE.Group();
    petalRing.position.set(0, 1.25, 0);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      const bl = makePetalBlossom(THREE, 0xffbfd9, 0xfff0aa, 0.52);
      bl.position.set(Math.cos(a) * 1.05, Math.sin(a * 2) * 0.18, Math.sin(a) * 1.05);
      petalRing.add(bl);
    }
    g.add(petalRing);

    g.scale.setScalar(def.scale || 1.0);
    return {
      group: g,
      animate(dt, elapsed) {
        bodyPivot.position.y = Math.sin(elapsed * 4.2) * 0.06;
        headGroup.rotation.z = Math.sin(elapsed * 2.1) * 0.07;
        for (let i = 0; i < tailPivots.length; i++) {
          tailPivots[i].rotation.x = Math.sin(elapsed * 3.4 + i * 0.65) * 0.18;
        }
        petalRing.rotation.y += dt * 1.4;
      }
    };
  }

  function buildStreamWaterSpirit(THREE, def) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: def.bodyColor || 0x2e8cb8,
      emissive: 0x165a7a,
      emissiveIntensity: 0.42,
      roughness: 0.25,
      metalness: 0.15,
      transparent: true,
      opacity: 0.88
    });
    const glowMat = new THREE.MeshStandardMaterial({
      color: def.accentColor || 0x9ef8ff,
      emissive: def.accentColor || 0x9ef8ff,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      transparent: true,
      opacity: 0.82
    });

    const bodyPivot = new THREE.Group();
    g.add(bodyPivot);

    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.48, 16, 1, true), bodyMat);
    skirt.position.y = 0.95;
    skirt.material.side = THREE.DoubleSide;
    bodyPivot.add(skirt);

    const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 1), glowMat);
    innerCore.position.y = 1.25;
    bodyPivot.add(innerCore);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12), glowMat);
    head.position.y = 1.92;
    bodyPivot.add(head);

    const tiara = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshBasicMaterial({ color: 0xeaffff }));
    tiara.scale.set(0.7, 1.5, 0.7);
    tiara.position.y = 2.28;
    bodyPivot.add(tiara);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0b3a54 });
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), eyeMat);
      eye.position.set(s * 0.11, 1.94, 0.26);
      bodyPivot.add(eye);

      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.05, 8, 16, Math.PI), glowMat);
      ribbon.position.set(s * 0.44, 1.5, 0);
      ribbon.rotation.z = s * 0.55;
      bodyPivot.add(ribbon);
    }

    const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.045, 8, 28), glowMat);
    ringA.rotation.x = Math.PI * 0.38;
    ringA.position.y = 1.35;
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.035, 8, 24), bodyMat);
    ringB.rotation.x = -Math.PI * 0.34;
    ringB.position.y = 1.48;
    bodyPivot.add(ringA, ringB);

    const droplets = [];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), glowMat);
      drop.position.set(Math.cos(a) * 1.02, 1.25, Math.sin(a) * 1.02);
      bodyPivot.add(drop);
      droplets.push({ mesh: drop, baseA: a });
    }

    g.scale.setScalar(def.scale || 1.02);
    return {
      group: g,
      animate(dt, elapsed) {
        bodyPivot.position.y = Math.sin(elapsed * 2.8) * 0.18;
        skirt.rotation.y += dt * 0.8;
        ringA.rotation.z += dt * 1.5;
        ringB.rotation.z -= dt * 1.8;
        for (const d of droplets) {
          const a = d.baseA + elapsed * 1.6;
          d.mesh.position.set(Math.cos(a) * 1.02, 1.25 + Math.sin(elapsed * 3.5 + d.baseA) * 0.2, Math.sin(a) * 1.02);
        }
      }
    };
  }

  function buildLotusKoiFiend(THREE, def) {
    const g = new THREE.Group();
    const koiMat = new THREE.MeshStandardMaterial({
      color: def.bodyColor || 0xd94b5a,
      emissive: 0x5c141d,
      emissiveIntensity: 0.25,
      roughness: 0.32,
      metalness: 0.18
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: def.accentColor || 0xffd56b,
      emissive: 0xb57c16,
      emissiveIntensity: 0.32,
      roughness: 0.35
    });
    const finMat = new THREE.MeshStandardMaterial({
      color: 0xffb3c1,
      emissive: 0xff7896,
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide
    });

    const swimPivot = new THREE.Group();
    swimPivot.position.y = 0.82;
    g.add(swimPivot);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 12), koiMat);
    torso.scale.set(0.84, 0.94, 1.78);
    torso.castShadow = true;
    swimPivot.add(torso);

    const dorsalSpot = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), goldMat);
    dorsalSpot.scale.set(0.68, 0.45, 1.15);
    dorsalSpot.position.set(0, 0.36, 0.1);
    swimPivot.add(dorsalSpot);

    const dorsalFin = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.44), finMat);
    dorsalFin.rotation.y = Math.PI / 2;
    dorsalFin.position.set(0, 0.62, -0.08);
    swimPivot.add(dorsalFin);

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0, -0.94);
    for (const s of [-1, 1]) {
      const lobe = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.85, 6), finMat);
      lobe.rotation.x = Math.PI / 2;
      lobe.rotation.z = s * 0.38;
      lobe.scale.set(0.28, 1, 1);
      lobe.position.set(s * 0.16, s * 0.08, -0.38);
      tailPivot.add(lobe);
    }
    swimPivot.add(tailPivot);

    const pecFins = [];
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe46b }));
      eye.position.set(s * 0.34, 0.16, 0.72);
      swimPivot.add(eye);

      const whisker = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.01, 0.56, 6), goldMat);
      whisker.position.set(s * 0.28, -0.06, 1.02);
      whisker.rotation.z = s * 0.72;
      whisker.rotation.x = 0.65;
      swimPivot.add(whisker);

      const pec = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.34), finMat);
      pec.position.set(s * 0.56, -0.14, 0.26);
      pec.rotation.x = Math.PI * 0.42;
      pec.rotation.z = s * 0.32;
      swimPivot.add(pec);
      pecFins.push({ mesh: pec, sign: s });
    }

    const lotus = makePetalBlossom(THREE, 0xff9ec4, 0xffe484, 1.05);
    lotus.position.set(0, 0.54, 0.58);
    swimPivot.add(lotus);

    g.scale.setScalar(def.scale || 1.12);
    return {
      group: g,
      animate(_dt, elapsed) {
        swimPivot.position.y = 0.82 + Math.sin(elapsed * 2.6) * 0.12;
        swimPivot.rotation.y = Math.sin(elapsed * 3.8) * 0.12;
        tailPivot.rotation.y = Math.sin(elapsed * 6.5) * 0.42;
        for (const pf of pecFins) {
          pf.mesh.rotation.y = pf.sign * Math.sin(elapsed * 4.4) * 0.28;
        }
      }
    };
  }

  function buildSylvanGuardian(THREE, def) {
    const g = new THREE.Group();
    const emeraldMat = new THREE.MeshStandardMaterial({
      color: def.bodyColor || 0x2a7a52,
      emissive: 0x164a30,
      emissiveIntensity: 0.35,
      roughness: 0.42
    });
    const sakuraMat = new THREE.MeshStandardMaterial({
      color: def.accentColor || 0xffb8db,
      emissive: 0xff8dc4,
      emissiveIntensity: 0.42,
      roughness: 0.35
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: def.emissiveColor || 0x45e68e,
      emissive: def.emissiveColor || 0x45e68e,
      emissiveIntensity: 0.85,
      roughness: 0.2
    });
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xaef7d0,
      emissive: 0x45e68e,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide
    });
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x5c3e2c, roughness: 0.82 });

    const bodyPivot = new THREE.Group();
    g.add(bodyPivot);

    const mantle = new THREE.Mesh(new THREE.ConeGeometry(0.86, 2.05, 14), emeraldMat);
    mantle.position.y = 1.18;
    mantle.castShadow = true;
    bodyPivot.add(mantle);

    const shoulderShawl = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.92, 0.36, 12), sakuraMat);
    shoulderShawl.position.y = 1.98;
    bodyPivot.add(shoulderShawl);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), coreMat);
    core.position.set(0, 1.72, 0.56);
    bodyPivot.add(core);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), new THREE.MeshStandardMaterial({ color: 0xfff0f5, roughness: 0.45 }));
    head.position.y = 2.45;
    head.castShadow = true;
    bodyPivot.add(head);

    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshBasicMaterial({ color: 0x45e68e }));
      eye.position.set(s * 0.13, 2.47, 0.32);
      bodyPivot.add(eye);

      // Antler branch + blossom crown
      const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.72, 6), barkMat);
      antler.position.set(s * 0.28, 2.94, 0.02);
      antler.rotation.z = -s * 0.38;
      bodyPivot.add(antler);

      const crownFlower = makePetalBlossom(THREE, 0xffb8db, 0xffe484, 0.75);
      crownFlower.position.set(s * 0.42, 3.22, 0.08);
      bodyPivot.add(crownFlower);
    }

    // 4 Fairy butterfly wings
    const wingPivots = [];
    const wingSpecs = [
      { s: -1, y: 2.08, w: 1.45, h: 0.95, ry: -0.35 },
      { s: 1, y: 2.08, w: 1.45, h: 0.95, ry: 0.35 },
      { s: -1, y: 1.45, w: 1.05, h: 0.72, ry: -0.42 },
      { s: 1, y: 1.45, w: 1.05, h: 0.72, ry: 0.42 }
    ];
    for (const ws of wingSpecs) {
      const wp = new THREE.Group();
      wp.position.set(ws.s * 0.24, ws.y, -0.38);
      const wing = new THREE.Mesh(new THREE.PlaneGeometry(ws.w, ws.h), wingMat);
      wing.position.set(ws.s * ws.w * 0.48, 0.1, -0.15);
      wing.rotation.y = ws.ry;
      wp.add(wing);
      bodyPivot.add(wp);
      wingPivots.push({ grp: wp, s: ws.s });
    }

    // Spirit staff
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 2.4, 8), barkMat);
    staff.position.set(0.76, 1.38, 0.32);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), coreMat);
    orb.position.set(0.76, 2.66, 0.32);
    bodyPivot.add(staff, orb);

    const runeRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.04, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0x7effb2, transparent: true, opacity: 0.65 })
    );
    runeRing.rotation.x = Math.PI / 2;
    runeRing.position.y = 0.22;
    bodyPivot.add(runeRing);

    const sc = def.scale ? Math.min(def.scale, 1.65) : 1.55;
    g.scale.setScalar(sc);
    return {
      group: g,
      animate(dt, elapsed) {
        bodyPivot.position.y = Math.sin(elapsed * 2.1) * 0.14;
        core.rotation.y += dt * 1.8;
        orb.rotation.y -= dt * 2.2;
        runeRing.rotation.z += dt * 0.9;
        const flap = Math.sin(elapsed * 4.2) * 0.26;
        for (const wp of wingPivots) {
          wp.grp.rotation.y = wp.s * flap;
        }
      }
    };
  }

  function buildFallbackBeast(THREE, def, isBoss) {
    const g = new THREE.Group();
    const matBody = new THREE.MeshStandardMaterial({
      color: def.bodyColor || 0x7a4b38,
      emissive: def.emissiveColor ? new THREE.Color(def.emissiveColor) : new THREE.Color(0x000000),
      emissiveIntensity: def.emissiveColor ? 0.38 : 0,
      roughness: 0.48
    });
    const matAcc = new THREE.MeshStandardMaterial({
      color: def.accentColor || 0xffd56b,
      emissive: new THREE.Color(def.accentColor || 0xffd56b),
      emissiveIntensity: isBoss ? 0.48 : 0.25,
      metalness: 0.35
    });
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(isBoss ? 1.1 : 0.72, 0), matBody);
    body.position.y = isBoss ? 1.65 : 0.9;
    body.castShadow = true;
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(isBoss ? 0.55 : 0.34, 0), matAcc);
    crest.position.y = isBoss ? 2.85 : 1.75;
    g.add(body, crest);
    if (isBoss) {
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 1.85), matAcc);
      wingL.position.set(-0.35, 2.0, -1.25);
      wingL.rotation.y = -0.35;
      const wingR = wingL.clone();
      wingR.position.z = 1.25;
      wingR.rotation.y = 0.35;
      g.add(wingL, wingR);
    }
    return {
      group: g,
      animate(dt) {
        crest.rotation.y += dt * (isBoss ? 2.5 : 2.0);
      }
    };
  }

  function buildBeastVisual(THREE, def, isBoss) {
    const id = def && def.id;
    if (id === 'peach_mountain_ape') return buildPeachMountainApe(THREE, def);
    if (id === 'petal_fox') return buildPetalFox(THREE, def);
    if (id === 'stream_water_spirit') return buildStreamWaterSpirit(THREE, def);
    if (id === 'lotus_koi_fiend') return buildLotusKoiFiend(THREE, def);
    if (id === 'sylvan_guardian') return buildSylvanGuardian(THREE, def);
    return buildFallbackBeast(THREE, def || {}, Boolean(isBoss));
  }

  function buildHumanoidBase(THREE, coatColor, trimColor, faceVariant, skinHex = 0xfee4ce) {
    const g = new THREE.Group();
    const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.62 });
    const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.5 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.56 });
    const faceMat = new THREE.MeshStandardMaterial({
      color: skinHex,
      map: getStylizedFaceTexture(THREE, faceVariant),
      roughness: 0.52
    });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x261d24, roughness: 0.72 });

    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.54, 1.48, 16), coatMat);
    robe.position.y = 0.76;
    robe.castShadow = true;
    const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.22, 14), trimMat);
    sash.position.y = 1.1;
    const shoulders = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.44, 14), coatMat);
    shoulders.position.y = 1.36;
    shoulders.castShadow = true;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.33, 18, 14), faceMat);
    head.position.y = 1.78;
    head.rotation.y = -Math.PI * 0.5;
    head.castShadow = true;

    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.345, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hairBack.position.set(0, 1.81, -0.02);
    hairBack.rotation.x = -0.18;

    g.add(robe, sash, shoulders, head, hairBack);
    return { g, coatMat, trimMat, skinMat, hairMat, head, robe };
  }

  function buildNpcVisual(THREE, npcDef = {}) {
    const app = npcDef.appearance || 'villager';

    if (app === 'peach_fairy') {
      const base = buildHumanoidBase(THREE, npcDef.coatColor || 0xe66a9e, 0xfff0f6, 'fairy');
      const g = base.g;
      const silkMat = new THREE.MeshStandardMaterial({
        color: 0xffbfd9,
        emissive: 0xff80b4,
        emissiveIntensity: 0.22,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide
      });
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), base.hairMat);
      bun.position.set(0, 2.16, -0.06);
      const pinFlower = makePetalBlossom(THREE, 0xffd2e4, 0xffe484, 0.72);
      pinFlower.position.set(0.14, 2.14, 0.08);
      g.add(bun, pinFlower);

      const ribbons = [];
      for (const s of [-1, 1]) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 8, 18, Math.PI * 1.15), silkMat);
        rib.position.set(s * 0.36, 1.38, -0.12);
        rib.rotation.z = s * 0.5;
        g.add(rib);
        ribbons.push({ mesh: rib, s });
      }

      const staff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.035, 1.72, 8),
        new THREE.MeshStandardMaterial({ color: 0x6e4736, roughness: 0.78 })
      );
      staff.position.set(0.46, 0.96, 0.24);
      const staffBloom = makePetalBlossom(THREE, 0xffa6cb, 0xffe484, 0.95);
      staffBloom.position.set(0.46, 1.86, 0.24);
      g.add(staff, staffBloom);

      const petals = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const p = new THREE.Mesh(
          new THREE.CircleGeometry(0.065, 6),
          new THREE.MeshBasicMaterial({ color: 0xffc6df, side: THREE.DoubleSide })
        );
        p.position.set(Math.cos(a) * 0.78, 1.35 + (i % 3) * 0.22, Math.sin(a) * 0.78);
        petals.add(p);
      }
      g.add(petals);
      return {
        group: g,
        animate(dt, elapsed) {
          petals.rotation.y += dt * 1.1;
          for (const r of ribbons) {
            r.mesh.rotation.x = Math.sin(elapsed * 2.4 + r.s) * 0.14;
          }
        }
      };
    }

    if (app === 'valley_angler') {
      const base = buildHumanoidBase(THREE, npcDef.coatColor || 0x3b8a6b, 0x9b7e56, 'elder', 0xf6d6b8);
      const g = base.g;
      const strawMat = new THREE.MeshStandardMaterial({ color: npcDef.hatColor || 0xe2c478, roughness: 0.75 });
      const basketMat = new THREE.MeshStandardMaterial({ color: 0x8f6239, roughness: 0.85 });

      const douli = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.28, 16), strawMat);
      douli.position.set(0, 2.08, 0);
      douli.castShadow = true;
      g.add(douli);

      const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.48, 10), basketMat);
      basket.position.set(0, 1.24, -0.36);
      basket.rotation.x = -0.18;
      const sprig = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0x62cf84, emissive: 0x2a7a48, emissiveIntensity: 0.35 })
      );
      sprig.position.set(0, 1.52, -0.4);
      g.add(basket, sprig);

      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.032, 2.15, 7),
        new THREE.MeshStandardMaterial({ color: 0xa4854a, roughness: 0.7 })
      );
      rod.position.set(0.46, 1.18, 0.35);
      rod.rotation.x = 0.38;
      g.add(rod);

      const gourd = new THREE.Group();
      gourd.position.set(0.48, 1.88, 0.74);
      const gourdBot = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xe3b452, roughness: 0.42 })
      );
      const gourdTop = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xe3b452, roughness: 0.42 })
      );
      gourdTop.position.y = 0.14;
      gourd.add(gourdBot, gourdTop);
      g.add(gourd);

      return {
        group: g,
        animate(_dt, elapsed) {
          gourd.rotation.z = Math.sin(elapsed * 2.1) * 0.12;
        }
      };
    }

    if (app === 'blind_qin_master') {
      const base = buildHumanoidBase(THREE, npcDef.coatColor || 0x5ca88a, 0xf2f7f0, 'blindfold');
      const g = base.g;
      const topknot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.18, 10), base.hairMat);
      topknot.position.set(0, 2.14, -0.02);
      const jadePin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.32, 6),
        new THREE.MeshStandardMaterial({ color: 0x8ef5c4, emissive: 0x35a872, emissiveIntensity: 0.45 })
      );
      jadePin.rotation.z = Math.PI / 2;
      jadePin.position.set(0, 2.18, -0.02);
      g.add(topknot, jadePin);

      // Stone table + Carved 3D Guqin zither in front
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6f7c78, roughness: 0.85 });
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x4b2b1d, roughness: 0.55 });
      const table = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.86, 0.46), stoneMat);
      table.position.set(0, 0.43, 0.78);
      table.castShadow = true;
      const qin = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.09, 0.24), woodMat);
      qin.position.set(0, 0.91, 0.78);
      qin.castShadow = true;
      g.add(table, qin);

      const waveMat = new THREE.MeshBasicMaterial({ color: 0xffe49c, transparent: true, opacity: 0.65, side: THREE.DoubleSide });
      const waveRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.52, 24), waveMat);
      waveRing.rotation.x = -Math.PI / 2;
      waveRing.position.set(0, 0.98, 0.78);
      g.add(waveRing);

      return {
        group: g,
        animate(_dt, elapsed) {
          const cycle = (elapsed * 0.55) % 1;
          const sc = 0.75 + cycle * 1.15;
          waveRing.scale.setScalar(sc);
          waveMat.opacity = Math.max(0, 0.65 * (1 - cycle));
        }
      };
    }

    if (app === 'herb_apprentice') {
      const base = buildHumanoidBase(THREE, npcDef.coatColor || 0x4eb87d, 0xfff5ec, 'child');
      const g = base.g;
      g.scale.setScalar(0.88);
      const ribbonMat = new THREE.MeshStandardMaterial({ color: npcDef.hatColor || 0xff9ec4, roughness: 0.5 });
      for (const s of [-1, 1]) {
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), base.hairMat);
        bun.position.set(s * 0.28, 2.08, -0.02);
        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 6, 12), ribbonMat);
        tie.position.set(s * 0.28, 2.02, -0.02);
        tie.rotation.x = Math.PI / 2;
        g.add(bun, tie);
      }
      const lantern = new THREE.Group();
      lantern.position.set(-0.46, 1.32, 0.28);
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.16, 0),
        new THREE.MeshStandardMaterial({ color: 0xa2ffd0, emissive: 0x4be892, emissiveIntensity: 0.72, roughness: 0.25 })
      );
      lantern.add(orb);
      g.add(lantern);

      return {
        group: g,
        animate(dt, elapsed) {
          orb.rotation.y += dt * 1.6;
          lantern.position.y = 1.32 + Math.sin(elapsed * 2.8) * 0.06;
        }
      };
    }

    if (app === 'fox_envoy') {
      const base = buildHumanoidBase(THREE, npcDef.coatColor || 0xf4eef8, 0xe28ab4, 'fox_envoy');
      const g = base.g;
      const whiteHairMat = new THREE.MeshStandardMaterial({ color: 0xf0eaf4, roughness: 0.55 });
      base.hairMat.color.setHex(0xf0eaf4);

      const earOutMat = whiteHairMat;
      const earInMat = new THREE.MeshStandardMaterial({ color: 0xffb3cf, roughness: 0.5 });
      for (const s of [-1, 1]) {
        const earOut = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 6), earOutMat);
        earOut.position.set(s * 0.2, 2.15, 0.02);
        earOut.rotation.z = -s * 0.24;
        const earIn = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 6), earInMat);
        earIn.position.set(s * 0.2, 2.14, 0.07);
        earIn.rotation.z = -s * 0.24;
        g.add(earOut, earIn);
      }

      const tails = [];
      for (let t = -1; t <= 1; t++) {
        const tp = new THREE.Group();
        tp.position.set(0, 0.85, -0.34);
        tp.rotation.y = t * 0.42;
        const tCone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.86, 10), whiteHairMat);
        tCone.rotation.x = -Math.PI * 0.35;
        tCone.position.set(0, 0.22, -0.34);
        const tTip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), earInMat);
        tTip.position.set(0, 0.42, -0.58);
        tp.add(tCone, tTip);
        g.add(tp);
        tails.push({ grp: tp, idx: t });
      }

      const paperLantern = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xffe4f0, emissive: 0xffa6cb, emissiveIntensity: 0.65, roughness: 0.3 })
      );
      paperLantern.position.set(0.46, 1.46, 0.32);
      g.add(paperLantern);

      return {
        group: g,
        animate(_dt, elapsed) {
          paperLantern.position.y = 1.46 + Math.sin(elapsed * 2.5) * 0.06;
          for (const t of tails) {
            t.grp.rotation.x = Math.sin(elapsed * 2.8 + t.idx * 0.7) * 0.14;
          }
        }
      };
    }

    if (app === 'peach_merchant') {
      const g = new THREE.Group();
      const base = buildHumanoidBase(THREE, 0xc24878, 0xffd5e5, 'merchant');
      base.g.position.set(0, 0.62, -0.2);
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.35, 0.22, 12),
        new THREE.MeshStandardMaterial({ color: 0xffd875, roughness: 0.45 })
      );
      cap.position.set(0, 2.1, 0);
      base.g.add(cap);
      g.add(base.g);
      return { group: g, animate() {} };
    }

    // Default stylized villager upgrade for other worlds
    const base = buildHumanoidBase(THREE, npcDef.coatColor || 0x4b9c6e, npcDef.hatColor || 0xffe484, 'villager');
    const hat = new THREE.Mesh(
      new THREE.ConeGeometry(0.44, 0.35, 12),
      new THREE.MeshStandardMaterial({ color: npcDef.hatColor || 0xffe484, roughness: 0.5 })
    );
    hat.position.y = 2.1;
    base.g.add(hat);
    return { group: base.g, animate() {} };
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.BeastVisuals = {
    getStylizedFaceTexture,
    hasCustomBeast,
    buildBeastVisual,
    buildNpcVisual
  };
})(window);
