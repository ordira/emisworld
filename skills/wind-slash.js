(function (global) {
  'use strict';

  function playWindSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.28);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.31);
    } catch (_) {}
  }

  const skill = {
    id: 'wind-slash',
    name: '疾风斩',
    nameEn: 'Wind Slash',
    icon: '🌪️',
    mpCost: 0,
    cooldownSec: 0,
    type: 'attack',
    targetMode: 'single',
    order: 1,
    desc: '零消耗挥出三道青风月刃斩击敌人（伤害随等级成长）',
    descEn: 'Slashes with three emerald wind crescents at 0 MP cost (scales with level).',

    canUse() {
      return { ok: true, badge: 'MP 0' };
    },

    execute(ctx) {
      const { THREE, scene, playerPos, enemyPos, playerState, audioCtx, spawnBurst } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      playWindSfx(audioCtx);

      const skLv = (playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      const lvMult = 1 + (skLv - 1) * 0.15;
      const dmg = Math.round((18 + Math.random() * 7 + (playerState.level - 1) * 3) * lvMult);
      const slashes = [];
      for (let i = 0; i < 3; i++) {
        const mesh = new THREE.Mesh(
          new THREE.TorusGeometry(0.85 + i * 0.16, 0.09, 8, 22, Math.PI * 1.15),
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0x7ef7c2 : 0xd8fff0,
            transparent: true,
            opacity: 0.92,
            side: THREE.DoubleSide
          })
        );
        mesh.position.copy(playerPos).add(new THREE.Vector3(0.4, 1.3 + i * 0.25, (i - 1) * 0.45));
        mesh.rotation.z = (i - 1) * 0.45 - Math.PI * 0.3;
        scene.add(mesh);
        slashes.push({ mesh, delay: i * 0.08, t: 0, hit: false });
      }

      return new Promise((resolve) => {
        let elapsed = 0;
        const duration = 0.62;
        const startPos = playerPos.clone().add(new THREE.Vector3(0.4, 1.3, 0));
        const targetPos = enemyPos.clone().add(new THREE.Vector3(0, 1.2, 0));

        ctx.registerFx((dt) => {
          elapsed += dt;
          for (const s of slashes) {
            s.t += dt;
            const localT = Math.max(0, (s.t - s.delay) / 0.36);
            const u = Math.min(1, localT);
            s.mesh.position.lerpVectors(startPos, targetPos, u);
            s.mesh.rotation.y += dt * 11;
            s.mesh.material.opacity = u < 0.8 ? 0.92 : Math.max(0, (1 - u) * 4.5);
            if (!s.hit && u >= 0.85) {
              s.hit = true;
              spawnBurst?.(targetPos, 0x7ef7c2, 10);
            }
          }
          if (elapsed >= duration) {
            slashes.forEach((s) => scene.remove(s.mesh));
            resolve({
              damage: dmg,
              heal: 0,
              mpRestore: 0,
              log: isEn
                ? `🌪️ You cast Wind Slash! Three emerald blades deal ${dmg} damage!`
                : `🌪️ 你施展「疾风斩」，青风月刃对敌造成 ${dmg} 点伤害！`
            });
            return false;
          }
          return true;
        });
      });
    }
  };

  global.GHIBLI_SKILLS = global.GHIBLI_SKILLS || [];
  global.GHIBLI_SKILLS.push(skill);
})(window);
