(function (game) {
  'use strict';

  const visuals = game.BeastVisuals;
  const { buildBeastVisual, hasCustomBeast } = visuals;
  visuals.hasCustomBeast = id => Boolean(game.DATA.BEASTS[id]?.voyage) || hasCustomBeast(id);
  visuals.buildBeastVisual = (T, def, isBoss) => {
    if (!def.voyage) return buildBeastVisual(T, def, isBoss);
    const group = new T.Group();
    const body = new T.Group();
    group.add(body);
    const ball = new T.SphereGeometry(1, 16, 10);
    const shard = new T.OctahedronGeometry(1);
    const rock = new T.DodecahedronGeometry(1);
    const ring = new T.TorusGeometry(1, 0.055, 6, 32);
    const shell = new T.MeshStandardMaterial({ color: def.bodyColor, roughness: 0.32, metalness: 0.32 });
    const light = new T.MeshStandardMaterial({
      color: def.accentColor, emissive: def.accentColor, emissiveIntensity: 0.75, roughness: 0.28
    });
    const gold = new T.MeshStandardMaterial({ color: 0xffcd7b, roughness: 0.28, metalness: 0.65 });
    const dark = new T.MeshStandardMaterial({ color: 0x16273f });
    const bright = new T.MeshBasicMaterial({ color: 0xfff8cd });

    function add(geo, mat, x, y, z, w, h = w, d = w, parent = body) {
      const mesh = new T.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.scale.set(w, h, d);
      parent.add(mesh);
      return mesh;
    }
    const wings = [];
    const signals = [];
    const sides = [-1, 1];
    const ray = def.id === 'atlantis_wild_1';
    const jelly = def.id === 'atlantis_wild_2';
    const scarab = def.id === 'lava_wild_1';
    const bat = def.id === 'lava_wild_2';
    const moth = def.id === 'alpha_wild_1';
    const machine = def.id === 'boss_atlantis_echo';
    const warden = def.id === 'boss_lava_warden';
    const crown = def.id === 'boss_alpha_starcrown';
    const rooted = warden || crown || scarab;
    const y = isBoss ? 2.1 : (scarab ? 0.85 : 1.35);
    if (isBoss) {
      add(machine ? ball : rock, shell, 0, y, 0, 1, 1.04, 0.85);
      add(ring, gold, 0, y, 0.78, 0.6);
      add(shard, light, 0, y, 0.82, 0.34, 0.5, 0.28);
      if (crown) add(rock, shell, 0, 1.17, 0, 0.68, 1.22, 0.65);
      for (let i = -2; i <= 2; i++) {
        const h = 0.74 - 0.12 * Math.abs(i);
        add(shard, i % 2 ? gold : light, i * 0.36, y + 0.93, 0, 0.2, h, 0.24).rotation.z = -i * 0.32;
      }
      for (const s of sides) {
        if (machine) {
          for (let i = 0; i < 4; i++) {
            add(shard, i % 2 ? shell : gold, s * (1.52 - i * 0.12), 2.9 - i * 0.52, 0,
              0.44, 1.18 - i * 0.08, 0.22).rotation.z = -s * (0.96 + i * 0.35);
          }
        } else if (warden) {
          add(rock, shell, 0.56 * s, 0.64, 0, 0.54, 0.74, 0.64);
          add(rock, shell, 1.18 * s, 2.4, 0, 0.65);
          add(rock, shell, 1.36 * s, 1.42, 0.36, 0.54, 0.68, 0.54);
          add(ring, gold, 1.36 * s, 1.64, 0.36, 0.57).rotation.x = Math.PI / 2;
        } else {
          for (let i = 0; i < 3; i++) {
            const z = i - 1;
            add(shard, shell, 0.75 * s, 0.56, z * 0.52, 0.32, 1.22, 0.4).rotation.z = s * 1.14;
            add(rock, i === 1 ? light : shell, 1.34 * s, 2.8 + i * 0.16, z * 0.58, 0.78, 0.55, 0.7);
          }
          add(shard, gold, 1.04 * s, 2.2, 0, 0.24, 1.42, 0.24).rotation.z = -s * 0.84;
        }
        const marker = new T.Group();
        marker.position.set(s * 1.9, crown ? 0.91 : 2.23, 0.92);
        add(ring, gold, 0, 0, 0, 0.51, 0.51, 0.51, marker);
        add(shard, bright, 0, 0, 0, 0.32, 0.62, 0.32, marker);
        body.add(marker);
        signals.push(marker);
      }
    } else {
      add(scarab ? rock : ball, shell, 0, y, 0, ray ? 0.74 : 0.62, ray ? 0.3 : 0.6, ray ? 1.04 : 0.66);
      if (ray || bat || moth) {
        for (const s of sides) {
          const wing = new T.Group();
          wing.position.set(s * 0.32, y, 0);
          body.add(wing);
          wings.push(wing);
          if (ray) {
            add(shard, shell, s * 0.62, 0, -0.1, 1, 0.16, 0.85, wing);
            add(shard, light, s * 0.67, 0.06, 0.07, 0.85, 0.12, 0.31, wing);
          } else if (bat) {
            for (let i = 0; i < 3; i++) {
              add(shard, i === 1 ? light : shell, s * (0.4 + 0.37 * i), i * 0.14, 0,
                0.31, 0.5 + i * 0.09, 0.14, wing).rotation.z = -s * 0.68;
            }
            add(shard, shell, 0.41 * s, y + 0.57, 0, 0.22, 0.45, 0.2);
          } else {
            for (const v of sides) {
              add(ball, light, s * 0.72, v * 0.39, 0, 0.48, 0.85, 0.13, wing).rotation.z = -s * v * 0.83;
              add(ball, gold, s * 0.82, v * 0.57, 0.14, 0.23, 0.23, 0.06, wing);
            }
          }
        }
        if (ray) add(shard, light, 0, y, -1.25, 0.1, 0.09, 1.2);
      } else if (jelly) {
        add(ball, light, 0, y + 0.28, 0, 0.91, 0.58, 0.91);
        for (let i = -2; i <= 2; i++) {
          add(ball, i % 2 ? shell : light, i * 0.28, y - 0.56, 0, 0.09, 0.55, 0.09).rotation.z = i * 0.13;
        }
      } else if (scarab) {
        for (const s of sides) {
          for (let i = -1; i <= 1; i++) {
            add(shard, gold, 0.7 * s, 0.49, i * 0.42, 0.14, 0.71, 0.15).rotation.z = s * 0.84;
          }
          add(ball, light, 0.35 * s, y + 0.28, -0.1, 0.35, 0.5, 0.67);
        }
      } else {
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI / 6;
          add(shard, i % 2 ? gold : light, Math.cos(a) * 0.74, y + Math.sin(a) * 0.74, 0,
            0.46, 0.17, 0.17).rotation.z = a;
        }
      }
    }
    for (const s of sides) {
      const z = isBoss ? 0.83 : (ray ? 0.86 : 0.59);
      const x = s * (isBoss ? 0.41 : 0.24);
      const eyeY = y + (isBoss ? 0.57 : 0);
      add(ball, dark, x, eyeY, z, 0.13, 0.16, 0.1);
      add(ball, bright, x + 0.025, eyeY + 0.03, z + 0.08, 0.07);
    }
    const mirror = isBoss && !warden ? add(ring, bright, 0, y, 1.33, 1.8) : null;
    if (mirror) {
      add(new T.CircleGeometry(1, 32), new T.MeshBasicMaterial({
        color: 0xc0ffff, transparent: true, opacity: 0.5, side: T.DoubleSide
      }), 0, 0, 0, 1, 1, 1, mirror);
      mirror.visible = false;
    }
    if (isBoss) group.scale.setScalar(0.95);
    let facing = false;
    return {
      group,
      signal(state) {
        facing = true;
        if (mirror) mirror.visible = state.mirror;
        signals.forEach((m, i) => { m.visible = Boolean((state.nodes & (1 << i)) || state.wing === i + 1); });
      },
      animate(dt, t) {
        body.position.y = rooted ? 0 : Math.sin(t * 2.4) * 0.12;
        body.rotation.y = (facing ? 0.8 : 0) + Math.sin(t * 1.4) * 0.08;
        light.emissiveIntensity = 0.65 + 0.25 * Math.sin(t * 2);
        signals.forEach(m => m.scale.setScalar(1 + Math.sin(t * 5) * 0.12));
        wings.forEach((w, i) => { w.rotation.z = Math.sin(t * (bat ? 8 : 4)) * sides[i] * 0.46; });
      }
    };
  };
})(window.GHIBLI_RPG);
