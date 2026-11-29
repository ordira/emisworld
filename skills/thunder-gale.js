(function (global) {
  'use strict';

  function playThunderSfx(audioCtx) {
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.35);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } catch (_) {}
  }

  const skill = {
    id: 'thunder-gale',
    name: '风雷怒击',
    nameEn: 'Thunder Gale',
    icon: '⚡',
    mpCost: 25,
    cooldownSec: 12,
    type: 'attack',
    targetMode: 'single',
    order: 4,
    desc: '单体高攻雷爆：消耗 25 MP 汇聚天雷重劈单个目标，造成极高爆发伤害（基础冷却 12 秒，升级大幅增伤并缩减冷却）',
    descEn: 'High-ATK Single Burst: Focuses a devastating sky thunderbolt onto ONE enemy for 25 MP (12s base CD).',

    getCooldown(playerState) {
      const lv = (playerState && playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      return Math.max(6, Math.round((this.cooldownSec - (lv - 1) * 1.2) * 10) / 10);
    },

    canUse(ctx) {
      const isEn = (ctx.lang || 'en') === 'en';
      const cd = this.getCooldown(ctx.playerState);
      if (ctx.playerState.mp < this.mpCost) {
        return {
          ok: false,
          reason: isEn ? 'Not enough MP (requires 25 MP)' : '灵力不足（需要 25 MP）',
          badge: isEn ? `MP 25 · Single Burst · ${cd}s` : `MP 25 · 单体高攻 · ${cd}秒`
        };
      }
      return { ok: true, badge: isEn ? `MP 25 · Single Burst · ${cd}s` : `MP 25 · 单体高攻 · ${cd}秒` };
    },

    execute(ctx) {
      const { THREE, scene, enemyPos, playerState, audioCtx, spawnBurst } = ctx;
      const isEn = (ctx.lang || 'en') === 'en';
      playThunderSfx(audioCtx);

      const pos = (enemyPos ? enemyPos.clone() : new THREE.Vector3(5.2, 0, 0));
      const skLv = (playerState.skillLevels && playerState.skillLevels[this.id]) || 1;
      const lvMult = 1 + (skLv - 1) * 0.18;
      const hasWindScroll = Boolean(playerState.inventory && playerState.inventory.wind_scroll > 0);
      const raw = (64 + Math.random() * 16 + (playerState.level - 1) * 7.5) * lvMult;
      const dmg = Math.round(raw * (hasWindScroll ? 1.15 : 1.0));

      const boltGroup = new THREE.Group();
      const sideOffsets = [
        { ox: 0, oz: 0, rTop: 0.18, rBot: 0.22, color: 0xbef6ff },
        { ox: -0.65, oz: 0.45, rTop: 0.08, rBot: 0.09, color: 0xffe680 },
        { ox: 0.62, oz: -0.42, rTop: 0.08, rBot: 0.09, color: 0x70f3ff }
      ];
      const disposables = [];
      sideOffsets.forEach((arc) => {
        const segments = 5;
        let lastX = pos.x + arc.ox;
        let lastZ = pos.z + arc.oz;
        for (let i = 0; i < segments; i++) {
          const yTop = 10.5 - i * 1.85;
          const nx = pos.x + (i === segments - 1 ? 0 : arc.ox * (1 - i / segments) + (Math.random() - 0.5) * 0.9);
          const nz = pos.z + (i === segments - 1 ? 0 : arc.oz * (1 - i / segments) + (Math.random() - 0.5) * 0.6);
          const geo = new THREE.CylinderGeometry(arc.rTop, arc.rBot, 2.1, 8);
          const mat = new THREE.MeshBasicMaterial({ color: arc.color });
          disposables.push(geo, mat);
          const rod = new THREE.Mesh(geo, mat);
          rod.position.set((lastX + nx) * 0.5, yTop - 0.92, (lastZ + nz) * 0.5);
          rod.rotation.z = (nx - lastX) * 0.35;
          boltGroup.add(rod);
          lastX = nx;
          lastZ = nz;
        }
      });

      const ringGeo1 = new THREE.RingGeometry(0.55, 1.15, 28);
      const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x70f3ff, side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
      const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
      ring1.rotation.x = -Math.PI / 2;
      ring1.position.set(pos.x, 0.12, pos.z);

      const ringGeo2 = new THREE.RingGeometry(0.32, 0.72, 24);
      const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xffe680, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
      const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
      ring2.rotation.x = -Math.PI / 2;
      ring2.position.set(pos.x, 0.14, pos.z);
      disposables.push(ringGeo1, ringMat1, ringGeo2, ringMat2);

      scene.add(boltGroup, ring1, ring2);
      const selId = ctx.targetId || (Array.isArray(ctx.targets) && ctx.targets[0] ? ctx.targets[0].id : null);
      if (selId) ctx.onTargetImpact?.(selId);
      spawnBurst?.(pos.clone().add(new THREE.Vector3(0, 1.3, 0)), 0x99f3ff, 24);
      spawnBurst?.(pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xffe680, 14);

      return new Promise((resolve) => {
        let elapsed = 0;
        const duration = 0.68;

        ctx.registerFx((dt) => {
          elapsed += dt;
          const u = Math.min(1, elapsed / duration);
          ring1.scale.setScalar(1 + u * 3.8);
          ring1.material.opacity = Math.max(0, 0.95 * (1 - u));
          ring2.scale.setScalar(0.8 + u * 2.6);
          ring2.material.opacity = Math.max(0, 0.9 * (1 - u));
          boltGroup.visible = Math.floor(elapsed * 30) % 2 === 0 && u < 0.75;

          if (elapsed >= duration) {
            scene.remove(boltGroup);
            scene.remove(ring1);
            scene.remove(ring2);
            disposables.forEach((d) => { try { d.dispose?.(); } catch (_) {} });
            resolve({
              targetMode: 'single',
              damage: dmg,
              heal: 0,
              mpRestore: 0,
              log: isEn
                ? `⚡ Thunder Gale focused a devastating lightning pillar${hasWindScroll ? ' (Scroll Resonance)' : ''} for ${dmg} high single-target damage!`
                : `⚡ 「风雷怒击」天雷聚顶重劈目标${hasWindScroll ? '（风铃秘卷共鸣）' : ''}，造成 ${dmg} 点高额单体爆发伤害！`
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
