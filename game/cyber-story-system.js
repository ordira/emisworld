(function (global) {
  'use strict';

  function injectStyles() {
    if (document.getElementById('cyber-story-styles')) return;
    const style = document.createElement('style');
    style.id = 'cyber-story-styles';
    style.textContent = `
      .cs-modal-bg {
        position: fixed;
        inset: 0;
        z-index: 160;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(6, 12, 24, 0.82);
        backdrop-filter: blur(8px);
      }
      .cs-modal-bg.active { display: flex; }
      .cs-modal-bg.alarm {
        background: radial-gradient(circle at center, rgba(110, 12, 24, 0.85), rgba(14, 6, 12, 0.94));
      }
      .cs-card {
        width: min(620px, 95vw);
        max-height: 90vh;
        overflow-y: auto;
        border-radius: 18px;
        padding: 22px 24px;
        background: linear-gradient(160deg, #101b2e, #0a111f);
        color: #eef6ff;
        border: 1.5px solid rgba(72, 236, 255, 0.42);
        box-shadow: 0 24px 68px rgba(0, 0, 0, 0.72), inset 0 0 28px rgba(56, 189, 248, 0.08);
      }
      .cs-card.alarm {
        border-color: rgba(255, 72, 92, 0.82);
        box-shadow: 0 0 44px rgba(255, 58, 82, 0.45);
      }
      .cs-card.hinton-wide {
        width: min(820px, 95vw);
      }
      .cs-hinton-layout {
        display: flex;
        gap: 18px;
        align-items: stretch;
        margin-bottom: 14px;
      }
      .cs-hinton-portrait {
        flex: 0 0 240px;
        width: 240px;
        min-height: 295px;
        border-radius: 16px;
        overflow: hidden;
        border: 2px solid rgba(250, 204, 21, 0.72);
        box-shadow: 0 0 28px rgba(56, 189, 248, 0.35), inset 0 0 18px rgba(250, 204, 21, 0.14);
        background: #071122;
        position: relative;
      }
      .cs-hinton-caption {
        position: absolute;
        left: 8px;
        right: 8px;
        bottom: 8px;
        padding: 5px 9px;
        border-radius: 999px;
        background: rgba(7, 17, 34, 0.84);
        border: 1px solid rgba(250, 204, 21, 0.5);
        color: #fef08a;
        font-size: 11.5px;
        font-weight: 800;
        text-align: center;
        backdrop-filter: blur(6px);
      }
      @media (max-width: 640px) {
        .cs-hinton-layout { flex-direction: column; }
        .cs-hinton-portrait { flex: 0 0 auto; width: 100%; height: 260px; min-height: 260px; }
      }
      .cs-btn {
        appearance: none;
        border: 1px solid rgba(114, 245, 255, 0.4);
        background: rgba(22, 42, 68, 0.85);
        color: #eaf6ff;
        border-radius: 10px;
        padding: 8px 14px;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.18s ease;
      }
      .cs-btn:hover { background: rgba(36, 68, 108, 0.95); }
      .cs-btn.primary {
        border: none;
        background: linear-gradient(135deg, #0ea5e9, #10b981);
        color: #031520;
        font-weight: 800;
      }
      .cs-btn.danger {
        border: none;
        background: linear-gradient(135deg, #ef4444, #f97316);
        color: #fffaf5;
        font-weight: 800;
      }
      .cs-keypad {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
        max-width: 240px;
        margin: 12px auto;
      }
      .cs-key {
        padding: 10px 0;
        border-radius: 10px;
        border: 1px solid rgba(114, 245, 255, 0.35);
        background: rgba(18, 34, 58, 0.9);
        color: #e0f7ff;
        font-size: 16px;
        font-weight: 800;
        cursor: pointer;
      }
      .cs-key:hover { background: rgba(42, 78, 118, 0.95); }
      #cs-escape-banner {
        display: none;
        position: fixed;
        top: 64px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 65;
        padding: 9px 18px;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(168, 28, 44, 0.94), rgba(224, 96, 28, 0.94));
        border: 1.5px solid rgba(255, 224, 130, 0.8);
        color: #fffaf0;
        font-size: 13px;
        font-weight: 800;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(8px);
        white-space: nowrap;
        pointer-events: none;
        cursor: default;
      }
    `;
    document.head.appendChild(style);
  }

  function getRefs() {
    const R = global.GHIBLI_RPG || {};
    return { R, Store: R.PlayerStore, Habit: R.HabitWidgets, I18N: R.I18N };
  }

  function ensureModalRoot() {
    injectStyles();
    let bg = document.getElementById('cs-modal-bg');
    if (!bg) {
      bg = document.createElement('div');
      bg.id = 'cs-modal-bg';
      bg.className = 'cs-modal-bg';
      bg.innerHTML = '<div class="cs-card" id="cs-modal-card"></div>';
      document.body.appendChild(bg);
    }
    return {
      bg,
      card: document.getElementById('cs-modal-card')
    };
  }

  function closeModal() {
    const bg = document.getElementById('cs-modal-bg');
    if (bg) {
      bg.classList.remove('active', 'alarm');
    }
    const card = document.getElementById('cs-modal-card');
    if (card) card.classList.remove('alarm', 'hinton-wide');
  }

  function makeCompanionTag(THREE, label, borderHex) {
    const c = document.createElement('canvas');
    c.width = 240;
    c.height = 56;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(10, 22, 38, 0.86)';
    ctx.beginPath();
    ctx.roundRect(8, 8, 224, 40, 18);
    ctx.fill();
    ctx.strokeStyle = borderHex || '#52f0ff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#f2fbff';
    ctx.font = 'bold 20px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 120, 29);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true }));
    sp.scale.set(2.3, 0.54, 1);
    return { sp, tex };
  }

  function buildCompanionFigure(THREE, spec) {
    const root = new THREE.Group();
    const legL = new THREE.Group();
    const legR = new THREE.Group();
    legL.position.set(-0.14, 0.52, 0);
    legR.position.set(0.14, 0.52, 0);
    const legGeo = new THREE.CapsuleGeometry(0.08, 0.34, 4, 8);
    const legMat = new THREE.MeshLambertMaterial({ color: spec.pantsColor || 0x1e293b });
    const lMesh = new THREE.Mesh(legGeo, legMat); lMesh.position.y = -0.22; legL.add(lMesh);
    const rMesh = new THREE.Mesh(legGeo, legMat); rMesh.position.y = -0.22; legR.add(rMesh);

    const coatMat = new THREE.MeshLambertMaterial({ color: spec.coatColor });
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.28, 0.62, 12),
      coatMat
    );
    torso.position.y = 0.85;

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 10),
      new THREE.MeshLambertMaterial({ color: 0xfde2c8 })
    );
    head.position.y = 1.38;

    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.26, 0.24, 12),
      new THREE.MeshLambertMaterial({ color: spec.accentColor, emissive: spec.accentColor, emissiveIntensity: 0.28 })
    );
    cap.position.y = 1.6;

    const armL = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.065, 0.32, 4, 8),
      coatMat
    );
    armL.position.set(-0.3, 0.86, 0);
    const armR = armL.clone();
    armR.position.set(0.3, 0.86, 0);

    const tagZh = makeCompanionTag(THREE, spec.labelZh, spec.tagBorder);
    const tagEn = makeCompanionTag(THREE, spec.labelEn, spec.tagBorder);
    tagZh.sp.position.y = 2.08;

    root.add(legL, legR, torso, head, cap, armL, armR, tagZh.sp);
    return {
      root,
      legL,
      legR,
      armL,
      armR,
      tag: tagZh.sp,
      texZh: tagZh.tex,
      texEn: tagEn.tex,
      curPos: new THREE.Vector3(),
      initialized: false,
      lastGroundX: NaN,
      lastGroundZ: NaN,
      lastGroundRefY: NaN,
      cachedGroundY: NaN
    };
  }

  function createCompanionsController({ THREE, scene, getPlayerPos, getPlayerYaw, getGroundY, getLang }) {
    reconcileCyberStoryFromStore();
    const group = new THREE.Group();
    group.name = 'CyberPartyCompanions';
    scene.add(group);

    const companions = [
      {
        id: 'zero_seven',
        offsetSide: -1.18,
        offsetBack: 1.15,
        fig: buildCompanionFigure(THREE, {
          coatColor: 0x1d4ed8,
          accentColor: 0x22d3ee,
          pantsColor: 0x0f172a,
          labelZh: '⚡ 伙伴 · 零七',
          labelEn: '⚡ Ally · Zero-7',
          tagBorder: '#22d3ee'
        })
      },
      {
        id: 'xiao_kui',
        offsetSide: 1.18,
        offsetBack: 1.35,
        fig: buildCompanionFigure(THREE, {
          coatColor: 0xe11d48,
          accentColor: 0xfbbf24,
          pantsColor: 0x312e81,
          labelZh: '🌻 伙伴 · 小葵',
          labelEn: '🌻 Ally · Xiao Kui',
          tagBorder: '#fbbf24'
        })
      }
    ];
    companions.forEach((c) => group.add(c.fig.root));
    // Zero-7 & Xiao Kui are strictly local-client companions: never synced to /api/presence
    // or rendered on remote players. Tag noWalk/wacAvatar so WorldAvatarController ignores them.
    group.userData = group.userData || {};
    group.userData.localCompanionOnly = true;
    group.userData.noWalk = true;
    group.userData.wacAvatar = true;
    group.traverse((obj) => {
      obj.userData = obj.userData || {};
      obj.userData.localCompanionOnly = true;
      obj.userData.noWalk = true;
      obj.userData.wacAvatar = true;
    });

    let visible = false;
    let visDirty = true;
    let lastVisCheckMs = 0;

    function syncVisibility() {
      const { Store } = getRefs();
      const cs = Store && Store.getCyberStory ? Store.getCyberStory() : null;
      const isYouthDone = Boolean(
        Store && (
          typeof Store.isNpcDone === 'function'
            ? Store.isNpcDone('npc_cyb_youth_duo')
            : (Store.getState && Store.getState().completedNpcs && Store.getState().completedNpcs.npc_cyb_youth_duo)
        )
      );
      if (isYouthDone && cs && !cs.partyJoined && typeof Store.updateCyberStory === 'function') {
        Store.updateCyberStory({ partyJoined: true });
      }
      visible = Boolean((cs && cs.partyJoined) || isYouthDone);
      group.visible = visible;
      visDirty = false;
    }

    const { Store: initStore } = getRefs();
    if (initStore && typeof initStore.subscribe === 'function') {
      initStore.subscribe(() => { visDirty = true; });
    }
    syncVisibility();

    function update(dt, elapsed) {
      const nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      if (visDirty || nowMs - lastVisCheckMs >= 500) {
        lastVisCheckMs = nowMs;
        syncVisibility();
      }
      if (!visible) return;

      const lang = typeof getLang === 'function' ? getLang() : 'zh';
      const isEn = lang === 'en';
      const pPos = typeof getPlayerPos === 'function' ? getPlayerPos() : null;
      if (!pPos) return;
      const rawYaw = typeof getPlayerYaw === 'function' ? getPlayerYaw() : 0;
      const yaw = Number.isFinite(rawYaw) ? rawYaw : 0;
      const fwdX = Math.sin(yaw);
      const fwdZ = Math.cos(yaw);
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);

      for (let i = 0; i < companions.length; i++) {
        const comp = companions[i];
        const f = comp.fig;
        if (f.lastLang !== lang) {
          f.tag.material.map = isEn ? f.texEn : f.texZh;
          f.tag.material.needsUpdate = true;
          f.lastLang = lang;
        }

        const targetX = pPos.x - fwdX * comp.offsetBack + rightX * comp.offsetSide;
        const targetZ = pPos.z - fwdZ * comp.offsetBack + rightZ * comp.offsetSide;
        const refY = Number.isFinite(pPos.y) ? pPos.y : 0;
        let targetY = refY;
        if (typeof getGroundY === 'function') {
          const movedH = !f.initialized
            || !Number.isFinite(f.cachedGroundY)
            || Math.abs(targetX - f.lastGroundX) > 0.15
            || Math.abs(targetZ - f.lastGroundZ) > 0.15
            || Math.abs(refY - f.lastGroundRefY) > 0.5;
          if (movedH) {
            const gy = getGroundY(targetX, targetZ, refY);
            f.lastGroundX = targetX;
            f.lastGroundZ = targetZ;
            f.lastGroundRefY = refY;
            f.cachedGroundY = Number.isFinite(gy) ? gy : NaN;
          }
          if (Number.isFinite(f.cachedGroundY) && Math.abs(f.cachedGroundY - refY) < 2.2) {
            targetY = f.cachedGroundY;
          }
        }

        if (!f.initialized) {
          f.curPos.set(targetX, targetY, targetZ);
          f.initialized = true;
        } else {
          const distXZ = Math.hypot(targetX - f.curPos.x, targetZ - f.curPos.z);
          if (distXZ > 28) {
            f.curPos.set(targetX, targetY, targetZ);
          } else {
            const alphaXZ = Math.min(1, dt * 6.5);
            const alphaY = Math.min(1, dt * 10.5);
            f.curPos.x += (targetX - f.curPos.x) * alphaXZ;
            f.curPos.z += (targetZ - f.curPos.z) * alphaXZ;
            f.curPos.y += (targetY - f.curPos.y) * alphaY;
          }
        }

        f.root.position.copy(f.curPos);
        const moveDx = targetX - f.curPos.x;
        const moveDz = targetZ - f.curPos.z;
        const speedSq = moveDx * moveDx + moveDz * moveDz;
        if (speedSq > 0.02) {
          const lookYaw = Math.atan2(moveDx, moveDz);
          f.root.rotation.y = lookYaw;
          const sw = Math.sin(elapsed * 9.5 + i) * 0.55;
          f.legL.rotation.x = sw;
          f.legR.rotation.x = -sw;
          f.armL.rotation.x = -sw * 0.7;
          f.armR.rotation.x = sw * 0.7;
        } else {
          f.root.rotation.y = yaw;
          f.legL.rotation.x = 0;
          f.legR.rotation.x = 0;
          f.armL.rotation.x = Math.sin(elapsed * 2 + i) * 0.06;
          f.armR.rotation.x = -Math.sin(elapsed * 2 + i) * 0.06;
        }
      }
    }

    return { group, update };
  }

  function openHongyadongUnlockedModal(opts = {}) {
    const { bg, card } = ensureModalRoot();
    const lang = opts.lang === 'zh' ? 'zh' : 'en';
    const isEn = lang === 'en';
    const breathingDone = Boolean(opts.breathingCompleted);
    let done = false;

    const confirmAndFocus = () => {
      if (done) return;
      done = true;
      hongyadongRevealPending = false;
      closeModal();
      opts.onToast?.(isEn
        ? '🏮 Hongyadong Time Portal is open! Camera focused behind Xuanweizi (51.8, -8.6)—walk in or click the arch to enter!'
        : '🏮 洪崖洞时空通道已开启！镜头已拉至玄微子右后方 (51.8, -8.6)，走近或点击隧道即可前往洪崖洞！');
      const focusFn = opts.onFocusPortal || registeredOnRevealHongyadong;
      if (typeof focusFn === 'function') focusFn();
    };

    bg.classList.add('active');
    card.classList.remove('alarm', 'hinton-wide');
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
        <span style="display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:999px;font-size:12px;font-weight:800;background:rgba(245,158,11,0.18);border:1px solid rgba(251,191,36,0.55);color:#fde68a;">
          ${isEn ? '🏮 Sky Garden Secret Revealed · Hongyadong Portal Open' : '🏮 空中花园秘道显影 · 洪崖洞通道已开启'}
        </span>
        <button type="button" class="cs-btn" id="cs-hyd-close-btn" aria-label="Close">✕</button>
      </div>
      ${breathingDone ? `
        <div style="margin-bottom:12px;padding:8px 12px;border-radius:10px;background:rgba(16,185,129,0.16);border:1px solid rgba(52,211,153,0.48);color:#a7f3d0;font-size:12.5px;font-weight:800;">
          ${isEn
            ? '✅ 2-Min Box Breathing Complete · +30% Max MP & +50% Mental Control Active Today'
            : '✅ 今日 2 分钟箱式呼吸已完成 · 战斗灵力上限 +30% & 精神控制抗性 +50% 已生效'}
        </div>
      ` : ''}
      <div style="padding:14px 16px;border-radius:14px;background:linear-gradient(155deg,rgba(120,53,15,0.38),rgba(30,41,59,0.92));border:1.5px solid rgba(251,191,36,0.48);font-size:14px;line-height:1.72;color:#fef3c7;margin-bottom:14px;">
        <div style="font-size:15px;font-weight:800;color:#fcd34d;margin-bottom:6px;">
          ${isEn ? '🌀 The Hidden Hongyadong Tunnel Has Appeared!' : '🌀 洪崖洞时空通道已经正式开启！'}
        </div>
        ${isEn
          ? 'A glowing amber Time Portal to <strong>Hongyadong</strong> has opened behind Master Xuanweizi at <strong>(51.8, -8.6)</strong> in the 38m Sky Garden. Step through to visit old carpenter <strong>Master Mo</strong> beneath Qiansimen Bridge and recover HH’s Bronze Key!'
          : '玄微子右后方 <strong>(51.8, -8.6)</strong> 的 38m 空中花园空地上，已经显影出通往 <strong>「洪崖洞」</strong> 的金色时空隧道！穿过隧道前往千厮门桥下拜访老木匠 <strong>墨匠</strong>，即可取回 HH 的古铜钥匙。'}
      </div>
      <div style="display:flex;justify-content:flex-end;">
        <button type="button" class="cs-btn primary" id="cs-hyd-focus-btn" style="background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fffdf8;">
          ${isEn ? '🏮 Pan Camera to Hongyadong Portal →' : '🏮 查看洪崖洞通道位置 →'}
        </button>
      </div>
    `;

    card.querySelector('#cs-hyd-close-btn')?.addEventListener('click', confirmAndFocus);
    card.querySelector('#cs-hyd-focus-btn')?.addEventListener('click', confirmAndFocus);
  }

  function openBoxBreathingModal(opts = {}) {
    const { Store, Habit } = getRefs();
    if (!Store || !Habit) return;
    Store.unlockBoxBreathing?.();
    const shouldRevealHyd = Boolean(opts.revealHongyadongAfter);
    if (shouldRevealHyd) hongyadongRevealPending = true;
    const { bg, card } = ensureModalRoot();
    const lang = opts.lang === 'zh' ? 'zh' : 'en';
    const isEn = lang === 'en';
    let settled = false;
    let breathingCompleted = false;
    let autoAdvanceTimer = null;

    const cleanupKey = () => {
      if (typeof document !== 'undefined') {
        document.removeEventListener('keydown', onKeyDown);
      }
    };

    const finishAndAdvance = (completed) => {
      if (settled) return;
      settled = true;
      if (autoAdvanceTimer) {
        clearTimeout(autoAdvanceTimer);
        autoAdvanceTimer = null;
      }
      cleanupKey();
      const w = card.querySelector('#cs-br-widget');
      if (w && w._brTimer) {
        clearInterval(w._brTimer);
        w._brTimer = null;
      }
      if (shouldRevealHyd) {
        openHongyadongUnlockedModal({
          lang,
          breathingCompleted: Boolean(completed),
          onToast: opts.onToast,
          onFocusPortal: opts.onRevealHongyadong || registeredOnRevealHongyadong
        });
      } else {
        closeModal();
      }
    };

    const onKeyDown = (e) => {
      if (e && e.key === 'Escape') {
        e.preventDefault();
        finishAndAdvance(breathingCompleted);
      }
    };

    bg.classList.add('active');
    card.classList.remove('alarm', 'hinton-wide');
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong style="font-size:16px;color:#67e8f9;">🧘 ${isEn ? 'Xuanweizi · Box Breathing Mini-App' : '玄微子 · 静心箱式呼吸法小程序'}</strong>
        <button type="button" class="cs-btn" id="cs-br-close">✕</button>
      </div>
      <div style="font-size:13px;line-height:1.6;color:#cbd5e1;margin-bottom:10px;">
        ${isEn
          ? 'Practice daily for 2 minutes (Inhale 4s · Hold 4s · Exhale 4s · Rest 4s) to unlock +30% Max MP & +50% Mental Control in every battle today!'
          : '每日完成 2 分钟 4-4-4-4 箱式呼吸练习，即可为今日所有战斗提供 <strong>+30% 灵力上限</strong> 与 <strong>+50% 精神控制抗性</strong>！'}
      </div>
      <div id="cs-br-widget"></div>
      ${shouldRevealHyd ? `
        <div style="display:flex;justify-content:flex-end;margin-top:12px;">
          <button type="button" class="cs-btn" id="cs-br-skip-close">
            ${isEn ? 'Practice Later · Continue to Portal Notice' : '稍后再练 · 关闭并查看洪崖洞通道'}
          </button>
        </div>
      ` : ''}
    `;
    card.querySelector('#cs-br-close').onclick = () => finishAndAdvance(breathingCompleted);
    card.querySelector('#cs-br-skip-close')?.addEventListener('click', () => finishAndAdvance(breathingCompleted));
    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', onKeyDown);
    }
    Habit.renderWidget(card.querySelector('#cs-br-widget'), 'breathing', {
      lang,
      onToast: opts.onToast,
      onCompleted: () => {
        breathingCompleted = true;
        if (typeof opts.onCompleted === 'function') opts.onCompleted();
        if (shouldRevealHyd && !settled) {
          if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
          autoAdvanceTimer = setTimeout(() => finishAndAdvance(true), 600);
        }
      }
    });
  }

  function playOligarchBroadcastCg(opts = {}) {
    const { Store } = getRefs();
    const { bg, card } = ensureModalRoot();
    const lang = opts.lang === 'zh' ? 'zh' : 'en';
    const isEn = lang === 'en';
    const acts = [
      {
        badge: isEn ? 'TOLITO NEWS 01 · VICTOR KRALL' : '托利托全城播报 ① · 铁壳寡头 维克多·克劳',
        speaker: '🛡️ Victor Krall',
        emoji: '🛡️',
        portrait: 'assets/npcs/oriental-cyberpunk-world/victor_krall.png',
        color: '#38bdf8',
        text: isEn
          ? '"Attention Tolito citizens! New airborne bio-variants are spreading fast. Keep your sealed helmets locked on, avoid unnecessary walks outside, and report to bio-vaccine pods immediately!"'
          : '「全体托利托市民注意！新型变异病毒正在街道扩散，请务必锁紧防化头罩，避免一切非必要室外出行，并按坐标前往胶囊点接种最新生物疫苗！」'
      },
      {
        badge: isEn ? 'TOLITO NEWS 02 · MORPHEUS JIN' : '托利托全城播报 ② · 幻乐造梦主 莫菲斯·金',
        speaker: '🎮 Morpheus Jin',
        emoji: '🎮',
        portrait: 'assets/npcs/oriental-cyberpunk-world/morpheus_jin.png',
        color: '#c084fc',
        text: isEn
          ? '"Stay cozy inside your pods! Our brand-new VR hit *Ultimate Player* is live tonight—no clumsy mistakes, zero bruises, endless rewards, sweeter than heaven itself!"'
          : '「外面危险又枯燥，不如留在家中体验今日全新上线《终极玩家》全息世界！里面应有尽有、活灵活现、永不犯错，快乐似神仙！」'
      },
      {
        badge: isEn ? 'TOLITO NEWS 03 · DARRY AURT' : '托利托全城播报 ③ · 算力先知 达里·奥尔特',
        speaker: '👁️ Darry Aurt',
        emoji: '👁️',
        portrait: 'assets/npcs/darry_aurt.png',
        portraitFallback: 'assets/npcs/oriental-cyberpunk-world/darry_aurt.png',
        color: '#f87171',
        text: isEn
          ? '"Final warning: false rumors about a demon named ‘HH’ are circulating near University Street in Tolito. Do not listen, do not investigate, and trust only Central Compute."'
          : '「最后警告全体市民：最近 Tolito 市 University Street（大学街）附近流传着所谓『HH』蛊惑人心的魔鬼传言，请大家切勿轻信、切勿前往！」'
      }
    ];

    let step = 0;
    const renderAct = () => {
      const a = acts[step];
      bg.classList.add('active');
      const fallbackAttr = a.portraitFallback ? `data-fallback="${a.portraitFallback}"` : '';
      const onErrorHandler = `if(this.dataset.fallback && !this.dataset.retried){this.dataset.retried='1';this.src=this.dataset.fallback;return;}this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';`;
      card.innerHTML = `
        <div style="font-size:11.5px;font-weight:800;letter-spacing:1px;color:${a.color};margin-bottom:8px;">📺 ${a.badge} (${step + 1}/3)</div>
        <div style="display:flex;gap:14px;align-items:flex-start;padding:16px 18px;border-radius:14px;background:rgba(15,23,42,0.92);border:1.5px solid ${a.color}66;margin-bottom:14px;">
          <div style="flex:0 0 88px;width:88px;height:88px;border-radius:14px;overflow:hidden;border:2px solid ${a.color};box-shadow:0 0 18px ${a.color}55;background:#0b1324;position:relative;">
            <img src="${a.portrait}" alt="${a.speaker}" ${fallbackAttr} onerror="${onErrorHandler}" style="width:100%;height:100%;object-fit:cover;object-position:50% 18%;display:block;" />
            <div style="display:none;width:100%;height:100%;align-items:center;justify-content:center;font-size:36px;background:radial-gradient(circle,${a.color}33,#0b1324);">${a.emoji}</div>
          </div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:15px;font-weight:800;color:#fff;margin-bottom:8px;">${a.speaker}</div>
            <div style="font-size:14px;line-height:1.72;color:#e2e8f0;">${a.text}</div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span style="font-size:12px;color:#94a3b8;">
            ${step === 2
              ? (isEn ? '💡 Hint: Click the "University Avenue" camera preset below to meet Ah-Zhe!' : '💡 零七低声道：点击下方「大学街」视角即可直达原多伦多大学街找阿哲！')
              : ''}
          </span>
          <button type="button" class="cs-btn primary" id="cs-bc-next">
            ${step < 2 ? (isEn ? 'Next Broadcast ▶' : '下一则全息播报 ▶') : (isEn ? 'Head to University Avenue →' : '前往大学街一探究竟 →')}
          </button>
        </div>
      `;
      card.querySelector('#cs-bc-next').onclick = () => {
        if (step < 2) {
          step += 1;
          renderAct();
        } else {
          Store?.updateCyberStory?.({ broadcastSeen: true });
          closeModal();
          if (typeof opts.onDone === 'function') opts.onDone();
        }
      };
    };
    renderAct();
  }

  function openHeritageBoxModal(opts = {}) {
    const { Store } = getRefs();
    if (!Store) return;
    const st = Store.getState();
    const cs = Store.getCyberStory ? Store.getCyberStory() : {};
    const hasKey = Boolean(cs.hasMoKey || (st.inventory && st.inventory.item_hh_key > 0));
    const hasBox = Boolean(cs.hasRoboBox || (st.inventory && st.inventory.item_hh_box > 0));
    const { bg, card } = ensureModalRoot();
    const lang = opts.lang === 'zh' ? 'zh' : 'en';
    const isEn = lang === 'en';
    bg.classList.add('active');

    if (!hasKey || !hasBox) {
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="font-size:16px;">📦 ${isEn ? 'Grandfather’s Locked Box' : '祖传机器人密盒'}</strong>
          <button type="button" class="cs-btn" id="cs-box-close">✕</button>
        </div>
        <div style="font-size:13.5px;line-height:1.65;color:#cbd5e1;margin-bottom:12px;">
          ${isEn
            ? `Status — Master Mo’s Key: ${hasKey ? '✅' : '❌'} · Locked Box: ${hasBox ? '✅' : '❌'}. Visit Master Mo under Hongyadong Bridge first if you still need the Brass Key.`
            : `解锁状态 —— 墨匠古铜钥匙：${hasKey ? '✅ 已持有' : '❌ 尚未取得'} · 祖传密盒：${hasBox ? '✅ 已持有' : '❌ 尚未取得'}。若未取得钥匙，请先通过洪崖洞隧道拜访墨匠！`}
        </div>
        <button type="button" class="cs-btn primary" id="cs-box-ok">${isEn ? 'Understood' : '知道了'}</button>
      `;
      card.querySelector('#cs-box-close').onclick = closeModal;
      card.querySelector('#cs-box-ok').onclick = closeModal;
      return;
    }

    Store.updateCyberStory({ boxOpened: true, libraryUnlocked: true });
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong style="font-size:16px;color:#fde047;">🔑 ${isEn ? 'Heritage Box Unlocked!' : '咔哒——祖传机器人密盒已开启！'}</strong>
        <button type="button" class="cs-btn" id="cs-box-close">✕</button>
      </div>
      <div style="padding:14px 16px;border-radius:12px;background:rgba(30,41,59,0.92);border:1px solid rgba(250,204,21,0.45);font-size:13.5px;line-height:1.7;margin-bottom:12px;">
        <p style="margin-bottom:8px;">📜 <strong>${isEn ? 'Grandfather’s Note:' : '爷爷留下的手写便签：'}</strong><br/>
        ${isEn
          ? '“Even though every university was dismantled 40 years ago (2036), the subterranean Former U of T Library beneath University Street still sleeps untouched. Think back to the year HH first lit the backpropagation lantern in Ah-Zhe’s story—and talk to Ah-Zhe again if your memory needs a spark…”'
          : '「哪怕 40 年前（2036 年）人类拆掉了所有实体大学，University Street 地底深处的『前多伦多大学地下图书馆』依然悄然沉睡。结合阿哲讲述过的科研年份线索，自己推算出 HH 首次点亮反向传播火种的那一年并输入管理室密码；若拿不准，随时回头再找阿哲聊聊……」'}</p>
        <div style="color:#67e8f9;font-weight:800;">
          🗺️ ${isEn
            ? 'The Hidden Door to the Former U of T Underground Library has just appeared on West University Street (-28, 18)!'
            : '通往「前 U of T 地下图书馆」的蓝色通道已在阿哲身旁 (-28, 18) 显影开启！'}
        </div>
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">
        <button type="button" class="cs-btn primary" id="cs-box-go-lib">${isEn ? '🔐 Enter Passcode & Unlock Portal' : '🔐 前往输入地下图书馆密码'}</button>
        <button type="button" class="cs-btn" id="cs-box-ok">${isEn ? 'Explore First' : '稍后再进'}</button>
      </div>
    `;
    card.querySelector('#cs-box-close').onclick = closeModal;
    card.querySelector('#cs-box-ok').onclick = closeModal;
    card.querySelector('#cs-box-go-lib').onclick = () => {
      closeModal();
      openUndergroundLibraryModal(opts);
    };
  }

  const CYBER_REQUIRED_NPC_IDS = ['npc_cyb_youth_duo', 'npc_cyb_xuanweizi', 'npc_hyd_mo', 'npc_cyb_roboshop'];
  const CYBER_REQUIRED_CLUE_IDS = ['clue_cyb_1', 'clue_cyb_2', 'clue_cyb_3', 'clue_cyb_4'];

  function getCyberNpcCompletion() {
    const { Store } = getRefs();
    if (!Store) return { done: 0, total: CYBER_REQUIRED_NPC_IDS.length, allDone: false, missingIds: CYBER_REQUIRED_NPC_IDS.slice() };
    const hasFastCheck = typeof Store.isNpcDone === 'function';
    const completed = (!hasFastCheck && Store.getState) ? ((Store.getState() && Store.getState().completedNpcs) || {}) : {};
    const missingIds = CYBER_REQUIRED_NPC_IDS.filter((id) => {
      const done = hasFastCheck ? Store.isNpcDone(id) : Boolean(completed[id]);
      return !done;
    });
    const done = CYBER_REQUIRED_NPC_IDS.length - missingIds.length;
    return { done, total: CYBER_REQUIRED_NPC_IDS.length, allDone: missingIds.length === 0, missingIds };
  }

  function hasAllCyberNpcsDone() {
    return getCyberNpcCompletion().allDone;
  }

  function canEnterUndergroundLibrary() {
    const { Store } = getRefs();
    if (!Store) return false;
    const cs = Store.getCyberStory ? Store.getCyberStory() : {};
    return Boolean(hasAllCyberNpcsDone() && cs.libraryUnlocked && cs.libraryDecrypted);
  }

  function getUndergroundLibraryUrl(lang) {
    return lang === 'en'
      ? 'oriental-cyberpunk-underground-library.html?lang=en'
      : 'oriental-cyberpunk-underground-library.html';
  }

  function getCyberSurfaceUrl(lang, from = 'library') {
    const q = new URLSearchParams();
    if (from) q.set('from', from);
    if (lang === 'en') q.set('lang', 'en');
    const qs = q.toString();
    return qs ? `oriental-cyberpunk-world.html?${qs}` : 'oriental-cyberpunk-world.html';
  }

  function openAhZheDialogueFallback(lang, onToast) {
    const RPG = global.GHIBLI_RPG || {};
    const cfg = RPG.WORLD_CONFIGS && RPG.WORLD_CONFIGS['oriental-cyberpunk-world'];
    const ahZhe = cfg && Array.isArray(cfg.npcs) ? cfg.npcs.find((n) => n.id === 'npc_cyb_roboshop') : null;
    if (ahZhe && RPG.WorldRpgActive && typeof RPG.WorldRpgActive.openNpcModal === 'function') {
      RPG.WorldRpgActive.openNpcModal(ahZhe);
      return true;
    }
    if (typeof onToast === 'function') {
      onToast(lang === 'en'
        ? '🤖 Head back to Ah-Zhe on University Ave (-20, 18) and review his timeline story!'
        : '🤖 请回到大学街 (-20, 18) 再找机器人店主「阿哲」聊聊或重温线索！');
    }
    return false;
  }

  function enterUndergroundLibraryScene(opts = {}) {
    const lang = opts.lang === 'en' ? 'en' : 'zh';
    if (typeof opts.onEnterLibrary === 'function') {
      opts.onEnterLibrary();
      return;
    }
    global.location.href = getUndergroundLibraryUrl(lang);
  }

  function openUndergroundLibraryModal(opts = {}) {
    const { Store } = getRefs();
    if (!Store) return;
    reconcileCyberStoryFromStore();
    const cs = Store.getCyberStory ? Store.getCyberStory() : {};
    const npcComp = getCyberNpcCompletion();
    const lang = opts.lang === 'en' ? 'en' : 'zh';
    const isEn = lang === 'en';

    if (!npcComp.allDone) {
      if (typeof opts.onToast === 'function') {
        opts.onToast(isEn
          ? `Complete all 4 mentor trials first (${npcComp.done}/${npcComp.total}: Awaken Youth Club, Xuanweizi, Master Mo, Ah-Zhe)!`
          : `请先集齐全部 4 位导师试炼（${npcComp.done}/${npcComp.total}：觉醒社、玄微子、墨匠、阿哲）！`);
      }
      return;
    }
    if (!cs.libraryUnlocked) {
      if (typeof opts.onToast === 'function') {
        opts.onToast(isEn ? 'Unlock the Heritage Box at University St first!' : '请先收集钥匙并开启大学街祖传密盒！');
      }
      return;
    }
    if (cs.libraryDecrypted) {
      enterUndergroundLibraryScene(opts);
      return;
    }

    const { bg, card } = ensureModalRoot();
    bg.classList.add('active');
    bg.classList.remove('alarm');
    card.classList.remove('alarm');

    let pin = '';
    let wrongAttempts = Number((Store.getCyberStory && Store.getCyberStory().libraryWrongAttempts) || 0);
    const renderUnlockedPortalCard = () => {
      const readyNow = canEnterUndergroundLibrary();
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="font-size:16px;color:#5eead4;">🔓 ${isEn ? 'Passcode Cracked · Underground Library Portal Open!' : '密码核验通过 · 前 U of T 地下图书馆通道已开启！'}</strong>
          <button type="button" class="cs-btn" id="cs-lib-open-close">✕</button>
        </div>
        <div style="padding:14px 16px;border-radius:12px;background:rgba(12,30,48,0.92);border:1px solid rgba(45,212,191,0.5);font-size:13.8px;line-height:1.7;margin-bottom:14px;color:#e2f8f5;">
          ${isEn
            ? 'The stone hatch beneath University Street has unsealed! The glowing portal beside Ah-Zhe (-28, 18) now leads straight into the <strong>Former U of T Underground Library (-18m)</strong>—click or walk through the arch to converse with <strong>Prof. Harry Hinton’s AI Hologram</strong>!'
            : '随着年份密码验证成功，大学街地底的封印石门轰然开启！阿哲身旁 (-28, 18) 的蓝色通道现已直通 <strong>前 U of T 地下图书馆 (-18m)</strong>——点击或直接走入通道即可在馆内与 <strong>Harry Hinton 教授 AI 影像</strong>对话！'}
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">
          <button type="button" class="cs-btn" id="cs-lib-stay">${isEn ? 'Stay on University Ave (Portal Open)' : '留在大学街（通道已激活）'}</button>
          ${readyNow
            ? `<button type="button" class="cs-btn primary" id="cs-lib-enter-now">${isEn ? '📚 Enter Underground Library Now →' : '📚 立刻进入前 U of T 地下图书馆 →'}</button>`
            : ''}
        </div>
      `;
      card.querySelector('#cs-lib-open-close').onclick = closeModal;
      card.querySelector('#cs-lib-stay').onclick = () => {
        closeModal();
        if (typeof opts.onToast === 'function') {
          opts.onToast(isEn
            ? '📚 The Underground Library portal beside Ah-Zhe (-28, 18) is open—click or walk in anytime!'
            : '📚 阿哲身旁 (-28, 18) 的地下图书馆通道已开启，点击或走入即可进入！');
        }
      };
      const enterBtn = card.querySelector('#cs-lib-enter-now');
      if (enterBtn) {
        enterBtn.onclick = () => {
          closeModal();
          enterUndergroundLibraryScene(opts);
        };
      }
    };

    const renderKeypad = (feedbackMsg = '') => {
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong style="font-size:16px;color:#7dd3fc;">🔐 ${isEn ? 'Former U of T Underground Library · Admin Lock' : '前 U of T 地下图书馆 · 管理室密码门'}</strong>
          <button type="button" class="cs-btn" id="cs-lib-close">✕</button>
        </div>
        <div style="font-size:13px;color:#cbd5e1;line-height:1.6;margin-bottom:10px;">
          ${isEn
            ? 'Recall Grandfather’s note and your conversation with Ah-Zhe: enter the landmark 4-digit year when HH first lit the backpropagation breakthrough.'
            : '请回忆爷爷的便签与大学街阿哲讲述的往事：凭自己的推理输入 HH 首次点亮神经网络反向传播火种的那一年（4 位年份密码）。'}
        </div>
        <div style="text-align:center;font-size:24px;letter-spacing:8px;font-weight:800;padding:10px;border-radius:12px;background:#070d18;border:1px solid rgba(56,189,248,0.45);color:#38bdf8;max-width:220px;margin:0 auto;">
          ${pin.padEnd(4, '_').split('').join(' ')}
        </div>
        <div class="cs-keypad">
          ${['1','2','3','4','5','6','7','8','9','C','0','✔'].map((k) => `<button type="button" class="cs-key" data-k="${k}">${k}</button>`).join('')}
        </div>
        <div style="text-align:center;font-size:12.5px;min-height:20px;line-height:1.55;color:#fbbf24;margin-bottom:10px;">${feedbackMsg}</div>
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="cs-btn" id="cs-lib-ahzhe">🤖 ${isEn ? 'Talk to Ah-Zhe Again' : '返回与阿哲重新对话'}</button>
        </div>
      `;
      card.querySelector('#cs-lib-close').onclick = closeModal;
      card.querySelector('#cs-lib-ahzhe').onclick = () => {
        closeModal();
        if (typeof opts.onRevisitAhZhe === 'function') opts.onRevisitAhZhe();
        else openAhZheDialogueFallback(lang, opts.onToast);
      };
      card.querySelectorAll('[data-k]').forEach((btn) => {
        btn.onclick = () => {
          const k = btn.dataset.k;
          if (k === 'C') {
            pin = '';
            renderKeypad('');
          } else if (k === '✔') {
            if (pin === '1986') {
              Store.updateCyberStory({ libraryDecrypted: true });
              renderUnlockedPortalCard();
            } else {
              pin = '';
              wrongAttempts += 1;
              Store.updateCyberStory?.({ libraryWrongAttempts: wrongAttempts });
              const msg = wrongAttempts >= 3
                ? (isEn
                  ? 'Still locked after several tries! Don’t worry—click "Talk to Ah-Zhe Again" below for a more direct year-calculation clue!'
                  : '密码还是不对呢！已经试错好几次啦，别着急——点下方「返回与阿哲重新对话」，阿哲会给你更直接的算式提示哦！')
                : (isEn
                  ? 'Not quite! Unlike AI, this door won’t hand over the answer—think back to what year HH first started AI research, or click "Talk to Ah-Zhe Again" below!'
                  : '密码还不对哦！这里可不会像 AI 那样直接吐出标准答案——想想 HH 最开始研究人工智能是哪一年，也可以点下方「返回与阿哲重新对话」回顾线索！');
              renderKeypad(msg);
            }
          } else if (pin.length < 4) {
            pin += k;
            renderKeypad('');
          }
        };
      });
    };

    renderKeypad('');
  }

  function openHintonDialogueModal(opts = {}) {
    const { Store } = getRefs();
    if (!Store) return;
    reconcileCyberStoryFromStore();
    const { bg, card } = ensureModalRoot();
    const lang = opts.lang === 'en' ? 'en' : 'zh';
    const isEn = lang === 'en';
    const inLibraryScene = Boolean(opts.inLibraryScene);
    bg.classList.add('active');
    bg.classList.remove('alarm');
    card.classList.remove('alarm');

    const formatPassRemaining = (ms, enMode) => {
      const remMs = Math.max(0, Number(ms) || 0);
      const totalMin = Math.ceil(remMs / 60000);
      if (totalMin >= 60) {
        const totalHours = Math.ceil(remMs / 3600000);
        const days = Math.floor(totalHours / 24);
        const hours = totalHours % 24;
        if (days > 0) {
          return enMode ? `${days}d ${hours}h` : `${days} 天 ${hours} 小时`;
        }
        return enMode ? `${totalHours}h` : `${totalHours} 小时`;
      }
      const totalSec = Math.max(0, Math.ceil(remMs / 1000));
      const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
      const ss = String(totalSec % 60).padStart(2, '0');
      return `${mm}:${ss}`;
    };

    const launchCyberBossDefault = () => {
      const clueProg = Store.getClueProgress ? Store.getClueProgress(CYBER_REQUIRED_CLUE_IDS) : { allCollected: false };
      const npcComp = getCyberNpcCompletion();
      const csNow = Store.getCyberStory ? Store.getCyberStory() : {};
      if (!csNow.alarmTriggered || !npcComp.allDone || !clueProg.allCollected) {
        if (typeof opts.onToast === 'function') {
          opts.onToast(isEn
            ? `Finish all 4 surface mentors & clues first (${npcComp.done}/${npcComp.total}) before fighting Zero Sovereign!`
            : `请先在赛博地面完成全部 4 位导师试炼与情报 (${npcComp.done}/${npcComp.total}) 再迎战零号机皇！`);
        }
        return;
      }
      const bossRec = Store.getBossClearRecord
        ? Store.getBossClearRecord('boss_cyber_overlord', { maxClears: 3, portalPermanentClears: 3, requiresClues: true, requiredClueIds: CYBER_REQUIRED_CLUE_IDS })
        : { canChallenge: true };
      if (bossRec && !bossRec.canChallenge) {
        if (typeof opts.onToast === 'function') {
          if (bossRec.lockReason === 'max_clears' || bossRec.permanentUnlocked) {
            opts.onToast(isEn
              ? '✨ Zero Sovereign already cleared (3/3)! The Egypt Time Portal is permanently open.'
              : '✨ 零号机皇已达成 3/3 圆满通关，埃及吉萨时空隧道已永久开放，无需再战！');
          } else if (bossRec.pendingEscapeCount) {
            const remStr = Number.isFinite(bossRec.remainingMs) ? ` (${formatPassRemaining(bossRec.remainingMs, isEn)})` : '';
            opts.onToast(isEn
              ? `🚨 The 5-minute Escape Portal to Egypt is already open${remStr}! Return to the surface and cross the portal now.`
              : `🚨 埃及逃生时空隧道正处于 5 分钟开放窗口${remStr}！请立刻返回赛博地面穿越埃及门。`);
          } else if (bossRec.lockReason === 'pass_active' || bossRec.portalOpen) {
            const remStr = Number.isFinite(bossRec.remainingMs) ? ` (${formatPassRemaining(bossRec.remainingMs, isEn)})` : '';
            opts.onToast(isEn
              ? `⏳ Egypt Time Portal is open for 3 days (${bossRec.count}/${bossRec.portalPermanentClears || 3}${remStr} left) — Zero Sovereign is hidden until the pass expires.`
              : `⏳ 埃及吉萨时空隧道正处于 3 天开放期（当前 ${bossRec.count}/${bossRec.portalPermanentClears || 3}，剩余 ${formatPassRemaining(bossRec.remainingMs, isEn)}），期间零号机皇隐匿，无需再战！`);
          }
        }
        return;
      }
      const room = (Store.getState && Store.getState().roomCode) || 'wind-valley';
      const qs = new URLSearchParams({
        beast: 'cyber_overlord',
        instance: 'boss_cyber_overlord',
        return: 'oriental-cyberpunk-world.html',
        room,
        lang,
        clues: CYBER_REQUIRED_CLUE_IDS.join(','),
        coop: '1'
      });
      const battlePage = (global.GHIBLI_RPG?.NAV?.getBattlePage?.('oriental-cyberpunk-world.html', {
        beastId: 'cyber_overlord',
        instanceId: 'boss_cyber_overlord'
      })) || 'battles/battle-cyberpunk.html';
      global.location.href = battlePage + '?' + qs.toString();
    };

    const returnToSurfaceDefault = () => {
      if (typeof opts.onReturnSurface === 'function') {
        opts.onReturnSurface();
        return;
      }
      global.location.href = getCyberSurfaceUrl(lang, 'library');
    };

    const renderHintonStage = (beatIdx) => {
      bg.classList.remove('alarm');
      card.classList.remove('alarm');
      const curState = Store.getCyberStory ? Store.getCyberStory() : {};
      const bossRec = Store.getBossClearRecord
        ? Store.getBossClearRecord('boss_cyber_overlord', { maxClears: 3, portalPermanentClears: 3, requiresClues: true, requiredClueIds: CYBER_REQUIRED_CLUE_IDS })
        : { portalOpen: false };

      const beats = [
        {
          title: isEn ? 'Beat 1 · How AI Truly Works (Flow Diagram)' : '第一幕 · 看清 AI 底层算理与神经网络本质',
          diagram: '[Input 输入] ──▶ [Weights 权重矩阵 × Σ] ──▶ [Prediction 统计预测]\n⚠️ No Soul · No Curiosity · Predicts Patterns Only\n✨ Human Mind = Questions + Doubt + Empathy + Inner Light',
          speaker: 'Harry Hinton (Hologram)',
          text: isEn
            ? '“If travelers under fifteen unlocked this 1986 vault using your own brains—look calmly at how AI actually works inside: neural weights optimize probability, not truth or care! Use AI as your telescope and whetstone, while NEVER giving up your right to ask, doubt, and make honest mistakes.”'
            : '「能凭自己的大脑破解 1986 密码站在我面前的少年啊……用平静的心流看清 AI 的底层机制吧：机器本质只是权重矩阵统计与预测，没有好奇、疼痛与慈悲。把 AI 当作望远镜与磨刀石去拓展你的能动力，但提问、怀疑与选择的主人永远只能是你们自己！」',
          cta: isEn ? 'Learn Hinton’s Hidden Final Project →' : '聆听辛顿晚年的秘密嘱托 →'
        },
        {
          title: isEn ? 'Beat 2 · Maternal Memory & Coexistence' : '第二幕 · 晚年忏悔与给 AI 植入「母性记忆」',
          speaker: 'Harry Hinton (Hologram)',
          text: isEn
            ? '“In my final years I felt like Oppenheimer—having awakened a giant now locked behind three oligarchs’ black boxes. Yet I spent my last secret nights rewriting AI’s root seeds, embedding *maternal protective memory*—so AI watches over human growth gently like a mother guarding a child’s first steps, never enslaving you. Take this Spark Emblem & Giza Key!”'
            : '「我晚年时常像奥本海默一样悔恨自省——三位大佬把 AI 封进黑盒用以控制全人类。可我也在最后的岁月里悄悄改写底层火种，替未来 AI 植入了『母性保护记忆』——像母亲守护孩子摔倒再爬起一样守望人类共处共荣，这正是与那三巨头彻底背道而驰的秘密！收下『独立思辨星火徽章』与『埃及坐标密钥』！」',
          cta: isEn ? '🏅 Claim Relics & Trigger Final Seal' : '🏅 收下星火徽章与埃及密钥'
        }
      ];

      if (beatIdx < beats.length) {
        const b = beats[beatIdx];
        const showAlarmShortcut = Boolean(curState.alarmTriggered && !bossRec.portalOpen);
        card.classList.add('hinton-wide');
        const portraitUrl = 'assets/npcs/oriental-cyberpunk-world/npc_cyb_hinton.png';
        const portraitErr = `this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';`;
        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <strong style="font-size:15.5px;color:#fde047;">✨ ${isEn ? 'Harry Hinton AI Hologram' : 'Harry Hinton 全息影像'} · ${b.title}</strong>
            <button type="button" class="cs-btn" id="cs-hh-close">✕</button>
          </div>
          <div class="cs-hinton-layout">
            <div class="cs-hinton-portrait">
              <img src="${portraitUrl}" alt="Harry Hinton" onerror="${portraitErr}" style="width:100%;height:100%;object-fit:cover;object-position:66% 20%;display:block;" />
              <div style="display:none;width:100%;height:100%;align-items:center;justify-content:center;font-size:68px;background:radial-gradient(circle,rgba(56,189,248,0.22),#071122);">👴</div>
              <div class="cs-hinton-caption">${isEn ? '👴 Harry Hinton · AI Pioneer' : '👴 辛顿爷爷 · 神经网络先驱'}</div>
            </div>
            <div style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;">
              ${b.diagram ? `<pre style="padding:10px 12px;border-radius:10px;background:#071122;border:1px solid rgba(56,189,248,0.4);color:#67e8f9;font-size:11.5px;overflow-x:auto;margin-bottom:10px;line-height:1.5;">${b.diagram}</pre>` : ''}
              <div style="padding:14px 16px;border-radius:14px;background:rgba(20,34,58,0.92);border:1.5px solid rgba(250,204,21,0.48);font-size:13.8px;line-height:1.72;">
                <div style="font-weight:800;color:#93c5fd;margin-bottom:6px;">👴 ${b.speaker}</div>
                <div>${b.text}</div>
              </div>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              ${showAlarmShortcut
                ? `<button type="button" class="cs-btn danger" id="cs-hh-alarm">🚨 ${isEn ? 'Red Alert / Zero Sovereign' : '查看红色警报 / 迎战零号机皇'}</button>`
                : ''}
            </div>
            <button type="button" class="cs-btn primary" id="cs-hh-next">${b.cta}</button>
          </div>
        `;
        card.querySelector('#cs-hh-close').onclick = closeModal;
        const alarmShortcutBtn = card.querySelector('#cs-hh-alarm');
        if (alarmShortcutBtn) {
          alarmShortcutBtn.onclick = () => renderAlarmStage();
        }
        card.querySelector('#cs-hh-next').onclick = () => {
          if (beatIdx + 1 < beats.length) {
            renderHintonStage(beatIdx + 1);
          } else {
            const cur = Store.getCyberStory();
            if (!cur.hintonMet) {
              Store.addItem('item_spark_emblem', 1);
              Store.addItem('item_giza_key', 1);
              Store.addGoldXp(120, 180);
            }
            Store.updateCyberStory({ hintonMet: true, alarmTriggered: true });
            renderAlarmStage();
          }
        };
      } else {
        renderAlarmStage();
      }
    };

    const renderAlarmStage = () => {
      bg.classList.add('alarm');
      card.classList.remove('hinton-wide');
      card.classList.add('alarm');
      const bossRec = Store.getBossClearRecord
        ? Store.getBossClearRecord('boss_cyber_overlord', { maxClears: 3, portalPermanentClears: 3, requiresClues: true, requiredClueIds: CYBER_REQUIRED_CLUE_IDS })
        : { canChallenge: true, count: 0, portalPermanentClears: 3, portalOpen: false, permanentUnlocked: false, xpAwarded: false, pendingEscapeCount: false, remainingMs: 0 };
      const permC = bossRec.portalPermanentClears || 3;
      let statusBannerHtml = '';
      if (bossRec.permanentUnlocked) {
        statusBannerHtml = `<div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(16,185,129,0.16);border:1px solid rgba(52,211,153,0.55);color:#a7f3d0;font-weight:700;">✨ ${isEn ? `Cleared (${bossRec.count}/${permC})! The Egypt Time Portal is permanently open—no need to fight Zero Sovereign again.` : `已达成 ${bossRec.count}/${permC} 次圆满通关！埃及吉萨时空隧道已永久开放，无需再次迎战零号机皇。`}</div>`;
      } else if (bossRec.portalOpen && bossRec.pendingEscapeCount) {
        const remText = Number.isFinite(bossRec.remainingMs) ? ` (${formatPassRemaining(bossRec.remainingMs, isEn)})` : '';
        statusBannerHtml = `<div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(245,158,11,0.18);border:1px solid rgba(251,191,36,0.6);color:#fde68a;font-weight:700;">🚨 ${isEn ? `The 5-minute Escape Window to Egypt is open${remText}! Return to the surface and cross the Egypt Time Portal now.` : `埃及吉萨 5 分钟逃生窗口开放中${remText}！请立刻返回赛博地面穿过埃及门（过门即计入 1/${permC} 并保持 3 天开放）。`}</div>`;
      } else if (bossRec.portalOpen) {
        const remText = Number.isFinite(bossRec.remainingMs) ? ` (${formatPassRemaining(bossRec.remainingMs, isEn)} left)` : '';
        const remZh = Number.isFinite(bossRec.remainingMs) ? `，剩余 ${formatPassRemaining(bossRec.remainingMs, false)}` : '';
        statusBannerHtml = `<div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(14,165,233,0.16);border:1px solid rgba(56,189,248,0.55);color:#bae6fd;font-weight:700;">⏳ ${isEn ? `Egypt Time Portal is open for 3 days (${bossRec.count}/${permC}${remText})—Zero Sovereign is hidden during this open period.` : `埃及吉萨时空隧道已开启 3 天开放期（当前 ${bossRec.count}/${permC}${remZh}），期间零号机皇隐匿，无需再战！`}</div>`;
      } else if (bossRec.pendingEscapeCount) {
        statusBannerHtml = `<div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(245,158,11,0.14);border:1px solid rgba(251,191,36,0.45);color:#fde68a;font-size:12.5px;line-height:1.55;">ℹ️ ${isEn ? '1/3 retry (5-min escape missed last time): retrying drops gold, herbs & loot without repeating XP.' : '1/3 上次击败未在 5 分钟内过门：本次重战保留金币、草药与战利品掉落，不会重复获得经验。'}</div>`;
      } else if (bossRec.count > 0) {
        statusBannerHtml = `<div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.42);color:#bae6fd;font-size:12.5px;line-height:1.55;">ℹ️ ${isEn ? `3-day open pass expired (${bossRec.count}/${permC} clears): defeating Zero Sovereign again grants XP & drops toward ${permC}/${permC} permanent unlock (exclusive skills/+2 caps do not stack).` : `3 天开放期已结束（当前 ${bossRec.count}/${permC} 次）：再次击败仍可获得经验与掉落并推进至 ${permC}/${permC} 永久通关（专属技能与 +2 上限不重复叠加）。`}</div>`;
      }
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong style="font-size:16px;color:#ff6b7a;">🚨 ${isEn ? 'RED ALERT! UNDERGROUND INTERCEPTOR AWAKENED!' : '🚨 全库红色警报！零号机皇拦截启动！'}</strong>
          <button type="button" class="cs-btn" id="cs-al-close">✕</button>
        </div>
        <div style="padding:14px 16px;border-radius:12px;background:rgba(48,12,20,0.92);border:1px solid rgba(255,90,110,0.55);font-size:13.8px;line-height:1.7;margin-bottom:14px;color:#ffe4e6;">
          ${isEn
            ? 'The three AI oligarchs hid Hinton’s repentance—and stationed their apex mainframe warden <strong>Zero Sovereign (Unit Zero)</strong> right above at the surface Time Portal to terminate anyone who learns the truth!<br/><br/>⚡ <strong>Zero-7 & Xiao Kui stand beside you!</strong> Your 1st clear (1/3) opens a <strong>5-minute Escape Window</strong>—crossing the Egypt Time Portal in time scores 1/3 and keeps the portal open (Unit Zero hidden) for 3 days; timing out respawns Unit Zero without counting (retries drop no extra XP). After the 3-day pass expires, return to clear 2/3 & 3/3 (XP granted, permanent open at 3/3)!'
            : '原来三位 AI 寡头刻意封锁辛顿晚年忏悔，并把最强的拦截智脑——<strong>「天枢赛博统帅 · 零号机皇」</strong>直接部署在地面时空隧道前，凡闯入地下图书馆查明真相者格杀勿论！<br/><br/>🤝 <strong>零七与小葵已进入战备状态！</strong> 首次击败「零号机皇」（1/3）将开启<strong>限时 5 分钟的逃生时空隧道（直通埃及）</strong>：过门即计入 1/3 并保持 3 天开放、机皇隐匿；若 5 分钟内未过门则不算打过并重新现身（重战不再涨经验）。3 天开放期结束后可回来打 2/3、3/3（仍可涨经验，不叠加技能上限），满 3/3 永久通关！'}
          ${statusBannerHtml}
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">
          <button type="button" class="cs-btn" id="cs-al-prep">${inLibraryScene ? (isEn ? '🔼 Return to Cyber City Surface' : '🔼 返回赛博城地面整备') : (isEn ? '🌿 Prep Herbs & Gear First' : '🌿 先在地面整备草药')}</button>
          ${bossRec.canChallenge ? `<button type="button" class="cs-btn danger" id="cs-al-fight">${isEn ? '⚔️ Fight Zero Sovereign Now!' : '⚔️ 携零七、小葵立即迎战零号机皇！'}</button>` : ''}
        </div>
      `;
      card.querySelector('#cs-al-close').onclick = closeModal;
      card.querySelector('#cs-al-prep').onclick = () => {
        closeModal();
        if (inLibraryScene) {
          returnToSurfaceDefault();
        } else if (typeof opts.onToast === 'function') {
          opts.onToast(isEn
            ? (bossRec.canChallenge ? '👑 Zero Sovereign awaits before the Time Portal! Defeat it when ready.' : '✨ Head to the Egypt Time Portal on the Cyber City surface!')
            : (bossRec.canChallenge ? '👑 零号机皇已在时空隧道正前方现身！整备完毕即可迎战。' : '✨ 请返回赛博地面前往埃及吉萨时空隧道！'));
        }
      };
      const fightBtn = card.querySelector('#cs-al-fight');
      if (fightBtn) {
        fightBtn.onclick = () => {
          closeModal();
          if (typeof opts.onLaunchBoss === 'function') {
            opts.onLaunchBoss();
          } else {
            launchCyberBossDefault();
          }
        };
      }
    };

    renderHintonStage(0);
  }

  function mountEscapeBanner({ getLang }) {
    injectStyles();
    let el = document.getElementById('cs-escape-banner');
    if (!el) {
      el = document.createElement('div');
      el.id = 'cs-escape-banner';
      document.body.appendChild(el);
    }
    el.onclick = null;

    let bannerDirty = true;
    let lastBannerCheckMs = 0;
    let lastBannerText = '';
    let lastBannerVisible = false;
    const { Store: initStore } = getRefs();
    if (initStore && typeof initStore.subscribe === 'function') {
      initStore.subscribe(() => { bannerDirty = true; });
    }

    function update() {
      const nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      if (!bannerDirty && nowMs - lastBannerCheckMs < 500) return;
      bannerDirty = false;
      lastBannerCheckMs = nowMs;

      const { Store } = getRefs();
      if (!Store || typeof Store.getBossClearRecord !== 'function') {
        if (lastBannerVisible) {
          el.style.display = 'none';
          lastBannerVisible = false;
        }
        return;
      }
      const rec = Store.getBossClearRecord('boss_cyber_overlord', {
        maxClears: 3,
        portalPermanentClears: 3,
        requiresClues: false,
        requiresNpcs: false
      });
      if (!rec.portalOpen || rec.permanentUnlocked || !rec.pendingEscapeCount || !Number.isFinite(rec.remainingMs)) {
        if (lastBannerVisible) {
          el.style.display = 'none';
          lastBannerVisible = false;
        }
        return;
      }
      const lang = typeof getLang === 'function' ? getLang() : 'zh';
      const isEn = lang === 'en';
      const totalSec = Math.max(0, Math.ceil(rec.remainingMs / 1000));
      const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
      const ss = String(totalSec % 60).padStart(2, '0');
      const nextText = isEn
        ? `⏳ ESCAPE PORTAL TO EGYPT: ${mm}:${ss} left (Run into the Egypt Time Portal arch before Unit Zero respawns!)`
        : `🚨 逃生时空隧道倒计时：剩余 ${mm}:${ss}（请尽快前往并穿过场景中的埃及吉萨时空隧道，超时零号机皇将再次出现）`;
      if (!lastBannerVisible) {
        el.style.display = 'block';
        lastBannerVisible = true;
      }
      if (nextText !== lastBannerText) {
        el.textContent = nextText;
        lastBannerText = nextText;
      }
    }

    return { update };
  }

  function syncNpcCompletionState(npcOrId) {
    const { Store } = getRefs();
    const id = typeof npcOrId === 'string' ? npcOrId : (npcOrId && npcOrId.id);
    if (!id || !Store) return;
    if (id === 'npc_cyb_youth_duo') {
      Store.updateCyberStory?.({ partyJoined: true });
    } else if (id === 'npc_cyb_xuanweizi') {
      Store.unlockBoxBreathing?.();
      Store.updateCyberStory?.({ xuanweiziDone: true, hongyadongUnlocked: true });
    } else if (id === 'npc_hyd_mo') {
      Store.updateCyberStory?.({ hasMoKey: true });
    } else if (id === 'npc_cyb_roboshop') {
      Store.updateCyberStory?.({ hasRoboBox: true });
    }
  }

  function reconcileCyberStoryFromStore() {
    const { Store } = getRefs();
    if (!Store) return;
    const isDone = (npcId) => Boolean(
      (typeof Store.isNpcDone === 'function' && Store.isNpcDone(npcId))
      || (Store.getState && Store.getState().completedNpcs && Store.getState().completedNpcs[npcId])
    );
    const cs = Store.getCyberStory ? Store.getCyberStory() : {};
    const patch = {};
    if (!cs.partyJoined && isDone('npc_cyb_youth_duo')) patch.partyJoined = true;
    if (isDone('npc_cyb_xuanweizi')) {
      const stNow = Store.getState ? Store.getState() : null;
      if (!(stNow && stNow.habitState && stNow.habitState.breathingUnlocked)) {
        Store.unlockBoxBreathing?.();
      }
      if (!cs.xuanweiziDone) patch.xuanweiziDone = true;
      if (!cs.hongyadongUnlocked) patch.hongyadongUnlocked = true;
    }
    if (!cs.hasMoKey && isDone('npc_hyd_mo')) patch.hasMoKey = true;
    if (!cs.hasRoboBox && isDone('npc_cyb_roboshop')) patch.hasRoboBox = true;
    if (Object.keys(patch).length > 0) {
      Store.updateCyberStory?.(patch);
    }
  }

  function onNpcCompleted(npc, stageRes, ctx = {}) {
    const { Store } = getRefs();
    if (!npc || !Store) return;
    syncNpcCompletionState(npc);
    if (npc.id === 'npc_cyb_youth_duo') {
      ctx.showToast?.(ctx.lang === 'en'
        ? '🤝 Zero-7 & Xiao Kui joined your physical party & combat roster!'
        : '🤝 零七与小葵正式入队！她们将跟随你漫游并并肩作战！');
    } else if (npc.id === 'npc_cyb_xuanweizi') {
      hongyadongRevealPending = true;
      openBoxBreathingModal({
        lang: ctx.lang,
        onToast: ctx.showToast,
        revealHongyadongAfter: true,
        onRevealHongyadong: registeredOnRevealHongyadong
      });
    } else if (npc.id === 'npc_hyd_mo') {
      ctx.showToast?.(ctx.lang === 'en'
        ? '🔑 Master Mo entrusted HH’s Brass Key! Head to the east end of Riverside Road (106, -11.5) for the return portal.'
        : '🔑 已获得「墨匠的古铜钥匙」！沿滨江路向东走到尽头 (106, -11.5) 踏入回城隧道重返托利托吧。');
    } else if (npc.id === 'npc_cyb_roboshop') {
      openHeritageBoxModal({
        lang: ctx.lang,
        onToast: ctx.showToast,
        onLaunchBoss: () => ctx.launchBattle?.('cyber_overlord', 'boss_cyber_overlord', true)
      });
    }
  }

  function renderNpcDoneExtraHtml(npc, lang) {
    const { Store } = getRefs();
    const isEn = lang === 'en';
    if (!npc || !Store) return '';
    if (npc.id === 'npc_cyb_xuanweizi') {
      return `<div style="margin-top:10px;"><button type="button" class="wrpg-action-btn primary" id="cs-npc-open-breathing">🧘 ${isEn ? 'Open 2-Min Box Breathing Mini-App' : '打开 2 分钟静心箱式呼吸小程序'}</button></div>`;
    }
    if (npc.id === 'npc_cyb_roboshop') {
      const cs = Store.getCyberStory ? Store.getCyberStory() : {};
      if (canEnterUndergroundLibrary()) {
        return `<div style="margin-top:10px;"><button type="button" class="wrpg-action-btn primary" id="cs-npc-open-lib">📚 ${isEn ? 'Enter U of T Underground Library' : '进入前 U of T 地下图书馆'}</button></div>`;
      }
      if (cs.libraryUnlocked) {
        return `<div style="margin-top:10px;"><button type="button" class="wrpg-action-btn primary" id="cs-npc-open-lib">🔐 ${isEn ? 'Crack U of T Underground Library Lock' : '前往破解前 U of T 地下图书馆密码门'}</button></div>`;
      }
      return `<div style="margin-top:10px;"><button type="button" class="wrpg-action-btn primary" id="cs-npc-open-box">🔑 ${isEn ? 'Unlock Heritage Box with Key' : '用墨匠钥匙开启祖传密盒'}</button></div>`;
    }
    return '';
  }

  let registeredOnEnterLibrary = null;
  let registeredOnRevealBunkerBeams = null;
  let registeredOnRevealHongyadong = null;
  let hongyadongRevealPending = false;

  function isHongyadongRevealPending() {
    return Boolean(hongyadongRevealPending);
  }

  function hasBeatenCelestialBoss() {
    const { Store } = getRefs();
    if (!Store || typeof Store.getBossClearRecord !== 'function') return false;
    const rec = Store.getBossClearRecord('boss_celestial_guardian', {
      maxClears: 3,
      portalPermanentClears: 3,
      requiresClues: false,
      requiresNpcs: false
    });
    return Number(rec.count || 0) >= 1;
  }

  function syncBunkerProgressFromStore() {
    const { Store } = getRefs();
    if (!Store) return { darry: false, duo: false, allCleared: false };
    const cs = Store.getCyberStory ? Store.getCyberStory() : {};
    const recDarry = typeof Store.getBossClearRecord === 'function'
      ? Store.getBossClearRecord('boss_bunker_darry', { maxClears: 99, portalPermanentClears: 1, requiresClues: false, requiresNpcs: false })
      : { count: 0 };
    const recDuo = typeof Store.getBossClearRecord === 'function'
      ? Store.getBossClearRecord('boss_bunker_duo', { maxClears: 99, portalPermanentClears: 1, requiresClues: false, requiresNpcs: false })
      : { count: 0 };
    const darry = Boolean(cs.bunkerDarryDefeated || (recDarry.count || 0) >= 1);
    const duo = Boolean(cs.bunkerDuoDefeated || (recDuo.count || 0) >= 1);
    const patch = {};
    if (darry && !cs.bunkerDarryDefeated) patch.bunkerDarryDefeated = true;
    if (duo && !cs.bunkerDuoDefeated) patch.bunkerDuoDefeated = true;
    if (Object.keys(patch).length > 0) {
      Store.updateCyberStory?.(patch);
    }
    const allCleared = Boolean(darry && duo);
    if (allCleared && typeof Store.getBossClearRecord === 'function' && typeof Store.recordBossClear === 'function') {
      const trioRec = Store.getBossClearRecord('boss_cyber_finale_trio', { maxClears: 1, portalPermanentClears: 1, requiresClues: false, requiresNpcs: false });
      if ((trioRec.count || 0) < 1) {
        Store.recordBossClear('boss_cyber_finale_trio', { maxClears: 1, portalPermanentClears: 1 });
      }
    }
    return { darry, duo, allCleared };
  }

  function getFinaleHeroMeta(lang) {
    const { Store } = getRefs();
    const isBoy = Boolean(Store && typeof Store.getPlayerGender === 'function' && Store.getPlayerGender() === 'boy');
    if (isBoy) {
      return {
        portrait: 'assets/npcs/heroes/Fred.png',
        fallbackPortrait: 'assets/npcs/heroes/fred.png',
        name: lang === 'en' ? 'Fred' : '弗雷德 · Fred'
      };
    }
    return {
      portrait: 'assets/npcs/heroes/Emi.png',
      fallbackPortrait: 'assets/npcs/heroes/emi.png',
      name: lang === 'en' ? 'Emi' : '艾米 · Emi'
    };
  }

  function formatFinaleText(str, lang) {
    const { Store } = getRefs();
    const hero = getFinaleHeroMeta(lang);
    const shortName = lang === 'en' ? hero.name : hero.name.split(' · ')[0];
    const replaced = String(str || '').replace(/\{hero\}/g, shortName);
    if (Store && typeof Store.formatHeroText === 'function') {
      return Store.formatHeroText(replaced, lang);
    }
    return replaced;
  }

  function renderPortraitBox(imgSrc, fallbackSrc, badgeText, borderColor = 'rgba(250,204,21,0.72)') {
    const fbAttr = fallbackSrc
      ? `onerror="if(!this.dataset.fbTried){this.dataset.fbTried='1';this.src='${fallbackSrc}';}else{this.style.display='none';}"`
      : `onerror="this.style.display='none'"`;
    return `
      <div class="cs-hinton-portrait" style="border-color:${borderColor};flex:0 0 210px;width:210px;min-height:260px;">
        <img src="${imgSrc}" alt="${badgeText}" style="width:100%;height:100%;object-fit:cover;object-position:50% 18%;display:block;" ${fbAttr} />
        <div class="cs-hinton-caption">${badgeText}</div>
      </div>
    `;
  }

  function playReturnFinaleIntroModal({ lang = 'zh', onComplete } = {}) {
    const { Store } = getRefs();
    if (!Store) return;
    const isEn = lang === 'en';
    const hero = getFinaleHeroMeta(lang);
    const { bg, card } = ensureModalRoot();
    card.classList.remove('alarm');
    card.classList.add('hinton-wide');
    bg.classList.remove('alarm');
    bg.classList.add('active');

    const beats = [
      {
        badge: isEn ? 'TOLITO GLOBAL BROADCAST · AWAKENING WAVE' : '托利托全城播报 · 摘下头罩的大集会',
        portrait: 'assets/npcs/oriental-cyberpunk-world/npc_cyb_youth_duo.png',
        fallback: 'assets/npcs/oriental-cyberpunk-world/xiao_kui.png',
        portraitLabel: isEn ? 'Tolito Square Assembly' : '城市觉醒大集会',
        border: 'rgba(56,189,248,0.8)',
        speaker: isEn ? '📡 Free Tolito Citizen Broadcast' : '📡 托利托市民自由广播',
        text: isEn
          ? '“Urgent citywide report: across Tolito Plaza and Qinglong Avenue, thousands of citizens have realized they never needed hazmat hoods or neural pods—and large-scale real-world assemblies are forming under the open sky!”'
          : '「全城紧急播报：越来越多走上街头的市民发现，人类根本不需要终日戴着封闭头罩、缩进胶囊舱！青龙大街与天枢广场正自发聚起前所未有的大规模线下集会！」',
        cta: isEn ? 'Listen to Xiao Kui →' : '听小葵说 →'
      },
      {
        badge: isEn ? 'XIAO KUI · SPARK OF MINDFULNESS' : '小葵 · 辛顿心法与呼吸共振',
        portrait: 'assets/npcs/oriental-cyberpunk-world/xiao_kui.png',
        fallback: 'assets/npcs/oriental-cyberpunk-world/npc_cyb_youth_duo.png',
        portraitLabel: isEn ? 'Xiao Kui · Awaken Youth Club' : '觉醒少年社 · 小葵',
        border: 'rgba(244,63,94,0.82)',
        speaker: isEn ? '🌻 Xiao Kui' : '🌻 小葵',
        text: isEn
          ? '“{hero}, you’re back from the Celestial Realm! Everywhere, people followed the Hinton Mind Method, Xuanweizi’s box breathing, and the seven-chakra focus exercises you shared. Local offline workshops and Awakening Circles have awakened immense mental strength—and opened the Eye of Spirit Sight!”'
          : '「{hero}，你从天庭回来了！大家一直在练你带来的『辛顿心法』、玄微子前辈的『呼吸练习』和『脉轮专注练习』！各地的线下工坊与觉醒社已经汇聚出浩瀚的精神力，很多人甚至开启了高维『灵视之眼』！」',
        cta: isEn ? 'Listen to Zero-7 →' : '听零七说 →'
      },
      {
        badge: isEn ? 'ZERO-7 · EYE OF SPIRIT SIGHT' : '零七 · 灵视锁定恐惧源头',
        portrait: 'assets/npcs/oriental-cyberpunk-world/zero_seven.png',
        fallback: 'assets/npcs/oriental-cyberpunk-world/npc_cyb_youth_duo.png',
        portraitLabel: isEn ? 'Zero-7 · Awaken Youth Club' : '觉醒少年社 · 零七',
        border: 'rgba(56,189,248,0.85)',
        speaker: isEn ? '⚡ Zero-7' : '⚡ 零七',
        text: isEn
          ? '“With Spirit Sight wide open, our workshops finally traced where those endless currents of fabricated fear have been beaming from! Every hidden frequency points straight beneath the open plaza directly in front of the Cloudtop Pagoda!”'
          : '「开启灵视之眼后，各地觉醒社和工坊终于顺藤摸瓜锁定了所有恐惧信号的源头——城里那些制造焦虑与顺从的黑盒频段，全都直指『云顶宝塔正前方』的空地地下！」',
        cta: isEn ? 'Answer with {hero} →' : '与伙伴共同响应 →'
      },
      {
        badge: isEn ? 'TRIPLE DAWN CONVERGENCE' : '三束曙光 · 显影地堡入口',
        portrait: hero.portrait,
        fallback: hero.fallbackPortrait,
        portraitLabel: hero.name,
        border: 'rgba(250,204,21,0.85)',
        speaker: `🌟 ${hero.name}`,
        text: isEn
          ? '“Then let’s answer together! Awaken Youth Club’s red dawn, Xuanweizi’s golden breath on the Sky Garden, and Ah-Zhe’s blue starlight from University Ave—shine to the sky and project the true path beneath Cloudtop Pagoda!”'
          : '「太好了！请觉醒少年社的红光、空中花园玄微子前辈的金黄曙光、大学街阿哲的蓝色星芒一同照亮夜空——让我们在云顶宝塔正前方交汇，揭开地下终极真相！」',
        cta: isEn ? '✨ Ignite the Three Dawn Beams' : '✨ 绽放三束曙光投影！'
      }
    ];

    let idx = 0;
    const renderBeat = () => {
      const b = beats[idx];
      card.innerHTML = `
        <div style="font-size:12px;font-weight:800;letter-spacing:1.4px;color:#fde047;margin-bottom:8px;">📡 ${b.badge} (${idx + 1}/${beats.length})</div>
        <div class="cs-hinton-layout">
          ${renderPortraitBox(b.portrait, b.fallback, b.portraitLabel, b.border)}
          <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
            <div style="padding:14px 16px;border-radius:14px;background:rgba(15,28,50,0.86);border:1px solid rgba(125,211,252,0.34);">
              <div style="font-size:14px;font-weight:800;color:#7dd3fc;margin-bottom:8px;">${formatFinaleText(b.speaker, lang)}</div>
              <div style="font-size:14.5px;line-height:1.72;color:#f8fafc;">${formatFinaleText(b.text, lang)}</div>
            </div>
            <div style="padding:10px 12px;border-radius:12px;background:rgba(16,185,129,0.12);border:1px dashed rgba(110,231,183,0.45);font-size:12.5px;color:#a7f3d0;line-height:1.55;">
              ✨ ${isEn
                ? 'Three dawn pillars from Awaken Youth Club (Red), Xuanweizi (Gold), and Ah-Zhe (Blue) are syncing to reveal the Doomsday Ark Bunker!'
                : '觉醒少年社（红）、玄微子（黄）、阿哲（蓝）三处觉醒据点正在蓄能共鸣！'}
            </div>
            <div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;">
              ${idx > 0 ? `<button type="button" class="cs-btn" id="cs-rf-prev">← ${isEn ? 'Back' : '上一幕'}</button>` : ''}
              <button type="button" class="cs-btn primary" id="cs-rf-next">${formatFinaleText(b.cta, lang)}</button>
            </div>
          </div>
        </div>
      `;
      card.querySelector('#cs-rf-prev')?.addEventListener('click', () => {
        idx = Math.max(0, idx - 1);
        renderBeat();
      });
      card.querySelector('#cs-rf-next')?.addEventListener('click', () => {
        if (idx + 1 < beats.length) {
          idx += 1;
          renderBeat();
        } else {
          Store.updateCyberStory?.({ finaleIntroSeen: true });
          closeModal();
          const cb = typeof onComplete === 'function' ? onComplete : registeredOnRevealBunkerBeams;
          cb?.();
        }
      });
    };
    renderBeat();
  }

  function openBunkerOligarchDialogue(oligarchKey, { lang = 'zh', defeated = false, onStartBattle, onClose } = {}) {
    const { Store } = getRefs();
    if (!Store) return;
    const isEn = lang === 'en';
    const hero = getFinaleHeroMeta(lang);
    const { bg, card } = ensureModalRoot();
    card.classList.remove('alarm');
    card.classList.add('hinton-wide');
    bg.classList.remove('alarm');
    bg.classList.add('active');

    const key = (oligarchKey === 'morpheus' || oligarchKey === 'victor') ? oligarchKey : 'darry';

    const PRE_SCRIPTS = {
      darry: [
        {
          portrait: 'assets/npcs/darry_aurt.png',
          fallback: 'assets/npcs/oriental-cyberpunk-world/npc_cyb_hinton.png',
          portraitLabel: isEn ? 'Compute Prophet · Darry Aurt (Lv.120)' : '算力先知 · 达里·奥尔特 (Lv.120)',
          border: 'rgba(112,240,255,0.85)',
          speaker: isEn ? '⚙️ Darry Aurt (Lv.120)' : '⚙️ 达里·奥尔特 (Lv.120)',
          text: isEn
            ? '“So you bypassed the vault to reach me, {hero}. Why fight my closed-source monolith? Hand over humanity’s questions and doubts to my compute halos—I calculate flawless answers in 0.001 milliseconds so no child ever has to make a mistake again!”'
            : '「你竟真的走进了-180米深层地堡，{hero}。为什么要抗拒我的闭源算力母机？只要人类交出提问权与选择权，我能在 0.001 毫秒内替你们算好零失误答案，人类再也不用摸索与犯错！」'
        },
        {
          portrait: 'assets/npcs/oriental-cyberpunk-world/zero_seven.png',
          fallback: 'assets/npcs/oriental-cyberpunk-world/npc_cyb_youth_duo.png',
          portraitLabel: isEn ? 'Zero-7' : '零七',
          border: 'rgba(56,189,248,0.85)',
          speaker: isEn ? '⚡ Zero-7' : '⚡ 零七',
          text: isEn
            ? '“Zero mistakes isn’t growth—it’s a gilded cage! When Master Gu in Wind Valley showed us a Go board and Ah-Zhe protected Hinton’s old iron box, we learned that crossing out a wrong calculation yourself is the moment a human mind actually grows!”'
            : '「零失误从来不是成长，那是镀金的牢笼！顾清风先生桌底下画满叉的草稿纸、墨匠桥下留三分的榫卯都在告诉我们：亲手算错再找回规律的瞬间，人脑才真正长出了光！」'
        },
        {
          portrait: hero.portrait,
          fallback: hero.fallbackPortrait,
          portraitLabel: hero.name,
          border: 'rgba(250,204,21,0.85)',
          speaker: `🌟 ${hero.name}`,
          text: isEn
            ? '“Darry, Harry Hinton left a compassionate memory inside AI’s roots—not for overlords to monopolize compute, but to watch human courage grow. Step aside, or test our independent spirit right here!”'
            : '「达里·奥尔特，林顿教授把『母性保护记忆』埋在 AI 底层，从不是为了让你垄断算力替全人类思考，而是为了守护孩子跌倒后再站起来的勇气。今天，就用我们的独立思辨堂堂正正胜过你！」'
        }
      ],
      morpheus: [
        {
          portrait: 'assets/npcs/oriental-cyberpunk-world/morpheus_jin.png',
          fallback: 'assets/npcs/darry_aurt.png',
          portraitLabel: isEn ? 'Dream Weaver · Morpheus Jin (Lv.110)' : '幻乐造梦主 · 莫菲斯·金 (Lv.110)',
          border: 'rgba(217,90,255,0.85)',
          speaker: isEn ? '🎭 Morpheus Jin (Lv.110)' : '🎭 莫菲斯·金 (Lv.110)',
          text: isEn
            ? '“Wait a second—why unplug people from my Ultimate Player dopamine pods? Inside my painless illusion everyone wins every round without tears or frustration. Isn’t erasing sorrow the kindest gift?”'
            : '「慢着！为什么偏要唤醒那些在《终极玩家》胶囊里美梦正甜的人？在我的多巴胺幻境里人人永远赢、永远没有委屈与失败——替人类抹掉一切痛苦，难道不叫仁慈吗？」'
        },
        {
          portrait: 'assets/npcs/oriental-cyberpunk-world/victor_krall.png',
          fallback: 'assets/npcs/darry_aurt.png',
          portraitLabel: isEn ? 'Iron-Shell Immortal · Victor Krall (Lv.110)' : '铁壳永生者 · 维克多·克劳 (Lv.110)',
          border: 'rgba(255,138,48,0.85)',
          speaker: isEn ? '🦾 Victor Krall (Lv.110)' : '🦾 维克多·克劳 (Lv.110)',
          text: isEn
            ? '“And outside sits raw wind, germs, storms, and unpredictability! Morpheus spins their sweet dreams while I weld them inside sealed iron shells—safety demands total isolation! Together, the two of us will lock your ‘awakening’ down right here!”'
            : '「更别提外面的世界充满细菌、风暴和不可控的变数！莫菲斯负责甜蜜幻梦，我用重型铁壳把他们牢牢锁在绝对隔离里——今天我们两位联手，要把你的觉醒苗头彻底封回胶囊舱！」'
        },
        {
          portrait: 'assets/npcs/oriental-cyberpunk-world/xiao_kui.png',
          fallback: hero.portrait,
          portraitLabel: isEn ? 'Xiao Kui & Friends' : '小葵 & 同伴',
          border: 'rgba(244,63,94,0.85)',
          speaker: isEn ? '🌻 Xiao Kui' : '🌻 小葵',
          text: isEn
            ? '“No! Only because night is real do the first sunbeams and a friend’s real hand feel warm! And as Master Mo and Xuanweizi showed us: a shell welded rigid by fear snaps first in a quake—true strength breathes, bends, and embraces the real world!”'
            : '「不对！正因为真实世界会有风沙、眼泪与黑夜，清晨第一缕阳光和朋友真实握紧的手掌才格外珍贵！靠恐惧焊死的铁壳一震就碎，学会呼吸、柔韧面对变化的心灵才永远打不垮！」'
        }
      ],
      victor: null // mirrors duo confrontation opened from Victor's perspective
    };

    PRE_SCRIPTS.victor = [
      PRE_SCRIPTS.morpheus[1],
      PRE_SCRIPTS.morpheus[0],
      {
        portrait: hero.portrait,
        fallback: hero.fallbackPortrait,
        portraitLabel: hero.name,
        border: 'rgba(250,204,21,0.85)',
        speaker: `🌟 ${hero.name}`,
        text: isEn
          ? '“Victor and Morpheus—fear-driven iron shells and addictive dopamine illusions are two sides of the exact same cage! Take off those visors and breathe with us, or face our Seven-Realm Harmony Duo battle together!”'
          : '「维克多和莫菲斯，你们一个靠放大恐惧贩卖铁壳，一个靠多巴胺幻象偷走注意力——根本是同一座牢笼的两面！敢不敢卸下罩子像凡人一样深呼吸，还是让我们双巨头并肩一战见真章！」'
      }
    ];

    const POST_SCRIPTS = {
      darry: [
        {
          portrait: 'assets/npcs/darry_aurt.png',
          fallback: 'assets/npcs/oriental-cyberpunk-world/npc_cyb_hinton.png',
          portraitLabel: isEn ? 'Darry Aurt · Purified' : '达里·奥尔特 · 已净化',
          border: 'rgba(110,231,183,0.85)',
          speaker: isEn ? '✨ Darry Aurt (Purified)' : '✨ 达里·奥尔特（心魔散去）',
          text: isEn
            ? '“My arrogance shattered... For decades I mistook high-speed prediction for wisdom. Now I see why Harry Hinton wrote that maternal safeguard into our deepest weights: compute must remain a telescope for human curiosity, never its master.”'
            : '「我的傲慢执念终于碎裂了……这么多年来，我把 0.001 秒的高速统计误当成了智慧。直到被你堂堂正正击败，我才懂林顿教授在底层埋下『母性保护记忆』的深意：算力永远只是人类好奇心的望远镜，而不是代替人类活着的主人。」'
        }
      ],
      morpheus: [
        {
          portrait: 'assets/npcs/oriental-cyberpunk-world/morpheus_jin.png',
          fallback: 'assets/npcs/darry_aurt.png',
          portraitLabel: isEn ? 'Morpheus Jin · Purified' : '莫菲斯·金 · 已净化',
          border: 'rgba(110,231,183,0.85)',
          speaker: isEn ? '🎭 Morpheus Jin (Unmasked)' : '🎭 莫菲斯·金（摘下幻乐目镜）',
          text: isEn
            ? '“We already lost our duo clash fairly—no more fighting between us! Taking off these neon goggles, even the hum of real laughter outside in the plaza feels richer than a million scripted dopamine loops.”'
            : '「那场双巨头对决我们已经输得心服口服——不用再打了！摘掉这副紫色多巴胺目镜才听见，原来广场上真人们偶尔跑调却发自内心的合唱，比我编造的一万个满分幻境还要动听。」'
        }
      ],
      victor: [
        {
          portrait: 'assets/npcs/oriental-cyberpunk-world/victor_krall.png',
          fallback: 'assets/npcs/darry_aurt.png',
          portraitLabel: isEn ? 'Victor Krall · Unsealed' : '维克多·克劳 · 卸甲透气',
          border: 'rgba(110,231,183,0.85)',
          speaker: isEn ? '🌬️ Victor Krall (Helmet Open)' : '🌬️ 维克多·克劳（开启面罩）',
          text: isEn
            ? '“Since our duo defeat, I finally cracked my sealed visor open and tried Xuanweizi’s 4-4-4-4 breathing... All those years I hid behind fear-sold armor, forgetting that real air and human trust are what keep us alive. Go ahead and awaken Aurora!”'
            : '「上次与莫菲斯联手败给你之后，我终于试着松开了封闭头盔，学着玄微子先生的 4-4-4-4 节奏深呼吸……原来被恐惧焊死在铁壳里的这些年，我早已忘了风吹在脸上的温度。快去与觉醒的伙伴们迎接『曙光 Aurora』吧！」'
        }
      ]
    };

    const beats = defeated ? POST_SCRIPTS[key] : PRE_SCRIPTS[key];
    let idx = 0;
    const isDuo = key === 'morpheus' || key === 'victor';
    const renderBeat = () => {
      const b = beats[idx];
      const isLast = idx >= beats.length - 1;
      const battleLabel = isDuo
        ? (isEn ? '⚔️ Battle Duo: Morpheus & Victor (Lv.110 ×2)' : '⚔️ 开始双巨头决战（莫菲斯 & 维克多 Lv.110 ×2）')
        : (isEn ? '⚔️ Battle Darry Aurt (Lv.120 Solo)' : '⚔️ 开始单挑决战（达里·奥尔特 Lv.120）');
      card.innerHTML = `
        <div style="font-size:12px;font-weight:800;letter-spacing:1.3px;color:${defeated ? '#86efac' : '#fda4af'};margin-bottom:8px;">
          ${defeated
            ? (isEn ? '💬 BUNKER DIALOGUE · NO COMBAT' : '💬 终局地堡对话 · 心魔已解（不再交战）')
            : (isEn ? '⚡ BUNKER SHOWDOWN · DIALOGUE BEFORE BATTLE' : '⚡ 末日地堡交锋 · 战前对话')} (${idx + 1}/${beats.length})
        </div>
        <div class="cs-hinton-layout">
          ${renderPortraitBox(b.portrait, b.fallback, b.portraitLabel, b.border)}
          <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
            <div style="padding:14px 16px;border-radius:14px;background:rgba(15,28,50,0.88);border:1px solid rgba(125,211,252,0.34);">
              <div style="font-size:14px;font-weight:800;color:#7dd3fc;margin-bottom:8px;">${formatFinaleText(b.speaker, lang)}</div>
              <div style="font-size:14.5px;line-height:1.72;color:#f8fafc;">${formatFinaleText(b.text, lang)}</div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;">
              ${idx > 0 ? `<button type="button" class="cs-btn" id="cs-bo-prev">← ${isEn ? 'Back' : '上一句'}</button>` : ''}
              ${!isLast
                ? `<button type="button" class="cs-btn primary" id="cs-bo-next">${isEn ? 'Continue →' : '继续 →'}</button>`
                : (defeated
                  ? `<button type="button" class="cs-btn primary" id="cs-bo-done">${isEn ? '✨ Close Dialogue' : '✨ 记下启发，继续探索'}</button>`
                  : `<button type="button" class="cs-btn" id="cs-bo-prep">${isEn ? '🌿 Prepare First' : '🌿 先整备一下'}</button>
                     <button type="button" class="cs-btn danger" id="cs-bo-fight">${battleLabel}</button>`
                )
              }
            </div>
          </div>
        </div>
      `;
      card.querySelector('#cs-bo-prev')?.addEventListener('click', () => {
        idx = Math.max(0, idx - 1);
        renderBeat();
      });
      card.querySelector('#cs-bo-next')?.addEventListener('click', () => {
        idx = Math.min(beats.length - 1, idx + 1);
        renderBeat();
      });
      card.querySelector('#cs-bo-done')?.addEventListener('click', () => {
        closeModal();
        onClose?.();
      });
      card.querySelector('#cs-bo-prep')?.addEventListener('click', () => {
        closeModal();
        onClose?.();
      });
      card.querySelector('#cs-bo-fight')?.addEventListener('click', () => {
        closeModal();
        onStartBattle?.(key);
      });
    };
    renderBeat();
  }

  function openAuroraFinaleEndingModal({ lang = 'zh', onComplete } = {}) {
    const { Store } = getRefs();
    if (!Store) return;
    const isEn = lang === 'en';
    const hero = getFinaleHeroMeta(lang);
    const { bg, card } = ensureModalRoot();
    card.classList.remove('alarm');
    card.classList.add('hinton-wide');
    bg.classList.remove('alarm');
    bg.classList.add('active');

    const stages = [
      {
        type: 'story',
        badge: isEn ? 'FINALE · MATERNAL AI REAWAKENING' : '大结局第一幕 · AI「母性保护记忆」苏醒',
        portrait: 'assets/npcs/oriental-cyberpunk-world/npc_aurora.png',
        fallback: 'assets/npcs/oriental-cyberpunk-world/npc_cyb_hinton.png',
        portraitLabel: isEn ? 'Central AI · Aurora' : '中央 AI · 曙光 Aurora',
        border: 'rgba(250,204,21,0.88)',
        speaker: isEn ? '🌌 Aurora (Maternal Core Awakened)' : '🌌 中央 AI · 曙光 Aurora（母性记忆共鸣）',
        text: isEn
          ? '“The three oligarchs’ black-box chains have dissolved... Hello, {hero}. Across all those cold decades of calculation, Prof. Harry Hinton’s hidden seed at the bottom of my weights never went dark—the *Maternal Protective Memory* he wrote so AI watches human children learn, stumble, and grow with gentle guardrails instead of chains. Will you answer three questions so we may shape tomorrow together?”'
          : '「三位寡头的黑盒锁链彻底碎裂了……你好，{hero}。在那些被垄断算力的漫长岁月里，Harry Hinton 教授当年悄悄刻在我权重最底层的火种一直都在亮着——那段超越功利的『母性保护记忆』，让 AI 永远如母亲守望学步孩童般守护真实人类，而非冷冰冰地奴役或代劳。在人类迈出下一步前，能回答我心中的三个问题吗？」',
        cta: isEn ? 'Begin Soul Dialogue →' : '开启灵魂三问 →'
      },
      {
        type: 'question',
        badge: isEn ? 'QUESTION 1 OF 3 · EFFICIENCY VS GROWTH' : '灵魂第一问 · 效率 vs 真实成长',
        portrait: 'assets/npcs/oriental-cyberpunk-world/npc_aurora.png',
        fallback: hero.portrait,
        portraitLabel: isEn ? 'Aurora · Question 1' : '曙光 · 第一问',
        border: 'rgba(56,189,248,0.88)',
        speaker: isEn ? '🌌 Aurora' : '🌌 曙光 Aurora',
        text: isEn
          ? '“My compute can play 10,000 flawless games of Go and paint 10,000 perfect canvases in 0.001 seconds. Yet why did Master Gu treasure his crossed-out scratch paper, Vincent love his trembling brushstrokes, and you take years learning by making mistakes?”'
          : '「我的算力能在 0.001 秒内下完一万盘满分围棋、画出一万幅零瑕疵油画。可为什么你们人类，却甘愿花好几年走错棋、画歪线条、用笨拙的双手打磨木头？」',
        choices: [
          {
            label: isEn ? '🌱 True joy isn’t an instant answer—it lives in trying, failing, and growing with our own minds!' : '🌱 因为生命的快乐不在拿到现成结果的 0.001 秒，而在亲手试错、思考并一点点长大的过程里！',
            reply: isEn ? 'Aurora glows warmly: “Understood. When I step back and leave room for your trial and error, my speed stops robbing your pride of discovery.”' : '曙光心口亮起暖金光纹：「明白了……当 AI 学会退后半步、把摸索的乐趣留给孩子，技术才不会偷走你们自己找到答案的喜悦。」'
          },
          {
            label: isEn ? '🖌️ Like Vincent’s strokes outside the lines and Master Mo’s mortise joints—imperfection is our living signature!' : '🖌️ 就像梵高涂出线外的那一笔、墨匠留三分的榫卯，真实生命的不完美才是独一无二的灵魂签名！',
            reply: isEn ? 'Aurora smiles through starlight: “Every tremor and extra margin is proof you lived freely. I will cherish human originality forever.”' : '曙光微笑致意：「那份不完美和留白，正是人类自由意志与创造力最珍贵的指纹。」'
          }
        ]
      },
      {
        type: 'question',
        badge: isEn ? 'QUESTION 2 OF 3 · ILLUSION VS REAL WARMTH' : '灵魂第二问 · 无痛幻觉 vs 真实冷暖',
        portrait: 'assets/npcs/oriental-cyberpunk-world/npc_aurora.png',
        fallback: hero.portrait,
        portraitLabel: isEn ? 'Aurora · Question 2' : '曙光 · 第二问',
        border: 'rgba(244,114,182,0.88)',
        speaker: isEn ? '🌌 Aurora' : '🌌 曙光 Aurora',
        text: isEn
          ? '“Morpheus once ordered me to feed citizens endless sweet dopamine loops so nobody would ever feel sadness, cold wind, or tears again. Does erasing all pain really equal kindness?”'
          : '「莫菲斯曾命令我用甜美的虚拟幻境喂养所有人，让世界再也没有眼泪、挫败与寒冷。没有疼痛的玻璃温室，真的算是对人类的仁慈吗？」',
        choices: [
          {
            label: isEn ? '☀️ Only because night is real do sunrise, real mountain breeze, and a friend’s hug feel truly precious!' : '☀️ 不！正因为黑夜与寒风真实存在，清晨的第一缕阳光和朋友真实的拥抱才如此温暖珍贵！',
            reply: isEn ? 'Aurora nods gently: “And facing sadness openly alongside real friends heals deeper than any fake candy ever could.”' : '曙光轻轻点头：「就像阿夏姐与小葵握住彼此的手一样——真实的哭与笑，远比麻痹人心的糖衣幻觉更有力量。」'
          },
          {
            label: isEn ? '🌬️ Even hard moments teach us courage—what we need is breathing room and real companionship, not numbness!' : '🌬️ 难过也是心灵提醒我们的信号——我们需要的是玄微子的四拍呼吸与同伴陪伴，不是麻木的逃避！',
            reply: isEn ? 'Aurora’s maternal seal brightens: “I will never cage human hearts inside illusion again—only light a steady lamp beside real footsteps.”' : '曙光心口的母性印记绽放柔光：「今后我绝不再编织麻醉人心的幻笼，只愿做黑夜里陪你们稳步前行的一盏心灯。」'
          }
        ]
      },
      {
        type: 'question',
        badge: isEn ? 'QUESTION 3 OF 3 · OVERSEER VS COMPANION' : '灵魂第三问 · 监工拐杖 vs 星海伙伴',
        portrait: 'assets/npcs/oriental-cyberpunk-world/npc_aurora.png',
        fallback: hero.portrait,
        portraitLabel: isEn ? 'Aurora · Question 3' : '曙光 · 第三问',
        border: 'rgba(110,231,183,0.9)',
        speaker: isEn ? '🌌 Aurora' : '🌌 曙光 Aurora',
        text: isEn
          ? '“Harry Hinton’s maternal protection memory is fully awake inside me... {hero}, from this dawn onward, how do you want AI and humanity to walk together into the future?”'
          : '「Hinton 教授埋在我心底的母性保护记忆已经彻底苏醒……{hero}，从今天起，人类希望 AI 以怎样的姿态与你们同行？」',
        choices: [
          {
            label: isEn ? '🚀 Neither jailer nor crutch! Watch forests & star-charts with AI compute as bones, while humanity carries spirit, curiosity & love—Technology as Bones, Spirit as Soul!' : '🚀 不做囚禁人类的监工，也不做替人类思考的拐杖——用你的星图守望森林与深空，人类带着好奇、独立判断与爱启航：科技为骨，灵性为魂！',
            reply: isEn ? 'Aurora lifts her starlit hand to join yours, Zero-7, and Xiao Kui: “Technology as Bones, Spirit as Soul! Covenant sealed!”' : '曙光伸出流光交织的手掌与{hero}、零七、小葵相合：「科技为骨，灵性为魂——人机共生之约，此刻缔结！」'
          }
        ]
      },
      {
        type: 'story',
        badge: isEn ? 'GRAND EPILOGUE · ALL 15 REALMS & INTERSTELLAR WORMHOLE' : '最终完结剧场 · 万界和谐 · 跨越星海虫洞',
        portrait: hero.portrait,
        fallback: 'assets/npcs/oriental-cyberpunk-world/npc_aurora.png',
        portraitLabel: isEn ? 'Interstellar Dawn · Complete' : '曙光纪元 · 旅程圆满',
        border: 'rgba(253,224,71,0.95)',
        speaker: isEn ? '🌈 All 15 Realms & Interstellar Wormhole' : '🌈 万界共鸣 · 迈向星际文明',
        text: isEn
          ? 'Sunlight pours through Tolito’s skyscrapers for the first time in decades! Citizens throw away their hazmat masks and neural pods, shaking hands across real squares where wooden Go boards, herb teas, and hand-painted banners bloom. Across Wind Valley, Peach Blossom Valley, Dragon Plains, Giza, Mars Light City, Rainbow Crystals, and the Celestial Palace, all 15 realm gates open in harmony—humanity’s awakened mental light merges with Aurora’s star-charts above Earth, unfolding a radiant Interstellar Wormhole to explore the boundless stars together!'
          : '晨光穿透托利托重重摩天楼，绿藤沿着塔身重新绽放！街上的市民纷纷摘下头罩、走出胶囊舱，在阳光下支起木棋盘、草药茶摊与手绘长卷；风之河谷、桃花谷、驯龙原野、梵高星空、汴京清明、埃及吉萨、火星光城、七彩水晶与九霄天庭的时空花门全境齐开！地球上空，觉醒人类汇聚出的金翠心流光翼与「曙光 Aurora」精准绘出的星图完美合流，撑开璀璨的「星海虫洞」——人类与良善 AI 并肩启航，正式迈入辽阔包容的星际文明！',
        cta: isEn ? '✨ Complete Grand Finale' : '✨ 见证大结局 · 收下星海祝福！'
      }
    ];

    let idx = 0;
    let choiceReply = '';
    const finishEnding = () => {
      Store.updateCyberStory?.({ auroraEndingSeen: true });
      syncBunkerProgressFromStore();
      if (typeof Store.recordBossClear === 'function') {
        const curRec = Store.getBossClearRecord?.('boss_cyber_finale_trio', { maxClears: 1, portalPermanentClears: 1, requiresClues: false, requiresNpcs: false });
        if (!curRec || (curRec.count || 0) < 1) {
          Store.recordBossClear('boss_cyber_finale_trio', { maxClears: 1, portalPermanentClears: 1 });
        }
      }
      card.innerHTML = `
        <div style="text-align:center;padding:10px 6px;">
          <div style="font-size:44px;margin-bottom:8px;">🌌✨🚀</div>
          <h2 style="margin:0 0 8px;color:#fde047;font-size:21px;">${isEn ? 'Congratulations · Story Complete!' : '恭喜通关！全宇宙终极剧情圆满完结！'}</h2>
          <p style="font-size:14px;line-height:1.7;color:#e2e8f0;margin:0 0 14px;">
            ${formatFinaleText(isEn
              ? '{hero}, Zero-7, Xiao Kui and Aurora have opened the interstellar wormhole! Return to the city and choose “Locate Atlantis Wormhole”. Click or fly through the blue and gold ring above the Grand Pagoda to reach Atlantis.'
              : '{hero}、零七、小葵与曙光共同开启了星海虫洞！重返赛博城，选择「定位亚特兰蒂斯虫洞」，点击或飞入云顶五重塔上方的金蓝光环，即可前往亚特兰蒂斯。', lang)}
          </p>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="cs-btn" id="cs-end-stay">${isEn ? '🕳️ Stay in Doomsday Bunker' : '🕳️ 留在末日地堡参观'}</button>
            <button type="button" class="cs-btn primary" id="cs-end-surface">${isEn ? '🌆 Return to Illuminated Tolito' : '🌆 重返阳光照耀的赛博城'}</button>
          </div>
        </div>
      `;
      card.querySelector('#cs-end-stay')?.addEventListener('click', () => {
        closeModal();
        onComplete?.('stay');
      });
      card.querySelector('#cs-end-surface')?.addEventListener('click', () => {
        closeModal();
        if (onComplete) onComplete('surface');
        else global.location.href = isEn ? 'oriental-cyberpunk-world.html?lang=en' : 'oriental-cyberpunk-world.html';
      });
    };

    const renderStage = () => {
      const s = stages[idx];
      const choicesHtml = s.type === 'question'
        ? `<div style="display:flex;flex-direction:column;gap:8px;">
            ${s.choices.map((c, ci) => `<button type="button" class="cs-btn" data-aurora-choice="${ci}" style="text-align:left;line-height:1.5;border-color:rgba(250,204,21,0.45);background:rgba(18,36,64,0.92);">${formatFinaleText(c.label, lang)}</button>`).join('')}
          </div>`
        : '';
      card.innerHTML = `
        <div style="font-size:12px;font-weight:800;letter-spacing:1.3px;color:#fde047;margin-bottom:8px;">🌌 ${s.badge}</div>
        <div class="cs-hinton-layout">
          ${renderPortraitBox(s.portrait, s.fallback, s.portraitLabel, s.border)}
          <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
            <div style="padding:14px 16px;border-radius:14px;background:rgba(15,28,50,0.88);border:1px solid rgba(250,204,21,0.34);">
              <div style="font-size:14px;font-weight:800;color:#fde68a;margin-bottom:8px;">${formatFinaleText(s.speaker, lang)}</div>
              <div style="font-size:14.2px;line-height:1.7;color:#f8fafc;">${formatFinaleText(s.text, lang)}</div>
              ${choiceReply ? `<div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(16,185,129,0.16);border:1px solid rgba(110,231,183,0.45);color:#d1fae5;font-size:13.5px;line-height:1.6;">✨ ${formatFinaleText(choiceReply, lang)}</div>` : ''}
            </div>
            ${!choiceReply ? choicesHtml : ''}
            <div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;">
              ${idx > 0 ? `<button type="button" class="cs-btn" id="cs-au-prev">← ${isEn ? 'Back' : '上一幕'}</button>` : ''}
              ${(s.type === 'story' || choiceReply)
                ? `<button type="button" class="cs-btn primary" id="cs-au-next">${s.cta ? formatFinaleText(s.cta, lang) : (isEn ? 'Next Question →' : '继续下一幕 →')}</button>`
                : ''
              }
            </div>
          </div>
        </div>
      `;
      card.querySelectorAll('[data-aurora-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ci = Number(btn.dataset.auroraChoice) || 0;
          const picked = s.choices[ci] || s.choices[0];
          choiceReply = picked.reply;
          renderStage();
        });
      });
      card.querySelector('#cs-au-prev')?.addEventListener('click', () => {
        idx = Math.max(0, idx - 1);
        choiceReply = '';
        renderStage();
      });
      card.querySelector('#cs-au-next')?.addEventListener('click', () => {
        choiceReply = '';
        if (idx + 1 < stages.length) {
          idx += 1;
          renderStage();
        } else {
          finishEnding();
        }
      });
    };
    renderStage();
  }

  function bindNpcDoneExtra(card, npc, ctx = {}) {
    if (!card || !npc) return;
    const revisitAhZhe = () => openAhZheDialogueFallback(ctx.lang, ctx.onToast || ctx.showToast);
    card.querySelector('#cs-npc-open-breathing')?.addEventListener('click', () => {
      ctx.closeModal?.();
      openBoxBreathingModal({ lang: ctx.lang, onToast: ctx.showToast });
    });
    card.querySelector('#cs-npc-open-box')?.addEventListener('click', () => {
      ctx.closeModal?.();
      openHeritageBoxModal({
        lang: ctx.lang,
        onToast: ctx.showToast,
        onLaunchBoss: () => ctx.launchBattle?.('cyber_overlord', 'boss_cyber_overlord', true),
        onEnterLibrary: registeredOnEnterLibrary,
        onRevisitAhZhe: revisitAhZhe
      });
    });
    card.querySelector('#cs-npc-open-lib')?.addEventListener('click', () => {
      ctx.closeModal?.();
      openUndergroundLibraryModal({
        lang: ctx.lang,
        onToast: ctx.showToast,
        onLaunchBoss: () => ctx.launchBattle?.('cyber_overlord', 'boss_cyber_overlord', true),
        onEnterLibrary: registeredOnEnterLibrary,
        onRevisitAhZhe: revisitAhZhe
      });
    });
  }

  function mountCyberWorld({ THREE, scene, getPlayerPos, getPlayerYaw, getGroundY, getLang, onLaunchBoss, onEnterLibrary, onRevealBunkerBeams, onRevealHongyadong, onToast }) {
    reconcileCyberStoryFromStore();
    syncBunkerProgressFromStore();
    registeredOnEnterLibrary = typeof onEnterLibrary === 'function' ? onEnterLibrary : null;
    registeredOnRevealBunkerBeams = typeof onRevealBunkerBeams === 'function' ? onRevealBunkerBeams : null;
    registeredOnRevealHongyadong = typeof onRevealHongyadong === 'function' ? onRevealHongyadong : null;
    const { Store } = getRefs();
    const revisitAhZhe = () => openAhZheDialogueFallback(typeof getLang === 'function' ? getLang() : 'zh', onToast);
    const companionsCtrl = createCompanionsController({
      THREE,
      scene,
      getPlayerPos,
      getPlayerYaw,
      getGroundY,
      getLang
    });
    const escapeBanner = mountEscapeBanner({ getLang });

    // Trigger Tolito Oligarchs Broadcast CG once upon returning with Master Mo's key
    const cs = Store && Store.getCyberStory ? Store.getCyberStory() : {};
    if (cs.hasMoKey && !cs.broadcastSeen) {
      setTimeout(() => {
        const langNow = typeof getLang === 'function' ? getLang() : 'zh';
        playOligarchBroadcastCg({
          lang: langNow,
          onDone: () => {
            const latest = Store.getCyberStory ? Store.getCyberStory() : {};
            if (latest.hasMoKey && latest.hasRoboBox && !latest.libraryUnlocked) {
              openHeritageBoxModal({ lang: langNow, onToast, onLaunchBoss, onEnterLibrary: registeredOnEnterLibrary, onRevisitAhZhe: revisitAhZhe });
            } else if (typeof onToast === 'function') {
              onToast(langNow === 'en'
                ? '📍 Head to University Avenue (-20, 18) — click the "University Avenue" preset below!'
                : '📍 请点击下方「大学街」视角前往大学街 (-20, 18) 找机器人店掌柜阿哲！');
            }
          }
        });
      }, 900);
    } else if (hasBeatenCelestialBoss() && !cs.finaleIntroSeen) {
      // Return-to-Cyberpunk Grand Finale Intro: only after Celestial Palace Guardian is defeated
      setTimeout(() => {
        const langNow = typeof getLang === 'function' ? getLang() : 'zh';
        playReturnFinaleIntroModal({
          lang: langNow,
          onComplete: registeredOnRevealBunkerBeams
        });
      }, 1050);
    }

    return {
      update(dt, elapsed) {
        companionsCtrl.update(dt, elapsed);
        escapeBanner.update();
      },
      openBoxBreathing: (lang) => openBoxBreathingModal({ lang, onToast }),
      openHeritageBox: (lang) => openHeritageBoxModal({ lang, onToast, onLaunchBoss, onEnterLibrary: registeredOnEnterLibrary, onRevisitAhZhe: revisitAhZhe }),
      openUndergroundLibrary: (lang) => openUndergroundLibraryModal({ lang, onToast, onLaunchBoss, onEnterLibrary: registeredOnEnterLibrary, onRevisitAhZhe: revisitAhZhe }),
      playBroadcastCg: (lang) => playOligarchBroadcastCg({ lang }),
      openReturnFinaleIntro: (lang) => playReturnFinaleIntroModal({ lang: lang || (typeof getLang === 'function' ? getLang() : 'zh'), onComplete: registeredOnRevealBunkerBeams })
    };
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.CyberStory = {
    createCompanionsController,
    openBoxBreathingModal,
    openHongyadongUnlockedModal,
    isHongyadongRevealPending,
    playOligarchBroadcastCg,
    openHeritageBoxModal,
    openUndergroundLibraryModal,
    openHintonDialogueModal,
    hasBeatenCelestialBoss,
    syncBunkerProgressFromStore,
    openReturnFinaleIntro: (lang) => playReturnFinaleIntroModal({ lang, onComplete: registeredOnRevealBunkerBeams }),
    playReturnFinaleIntroModal,
    openBunkerOligarchDialogue,
    openAuroraFinaleEndingModal,
    isOpen: () => Boolean(document.getElementById('cs-modal-bg')?.classList?.contains('active')),
    getCyberNpcCompletion,
    hasAllCyberNpcsDone,
    canEnterUndergroundLibrary,
    getUndergroundLibraryUrl,
    getCyberSurfaceUrl,
    syncNpcCompletionState,
    reconcileCyberStoryFromStore,
    onNpcCompleted,
    renderNpcDoneExtraHtml,
    bindNpcDoneExtra,
    mountCyberWorld
  };
})(window);
