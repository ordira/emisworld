(function (global) {
  'use strict';

  const DEFAULT_TOOLS = [
    { id: 'caliper', slot: 'measure', icon: '📐', name: '铜卡尺', nameEn: 'Brass Caliper', slotName: '📏 测量槽', slotNameEn: '📏 Measure Slot' },
    { id: 'mallet', slot: 'strike', icon: '🔨', name: '橡木槌', nameEn: 'Oak Mallet', slotName: '🔨 敲击槽', slotNameEn: '🔨 Strike Slot' },
    { id: 'compass', slot: 'nav', icon: '🧭', name: '寻风罗盘', nameEn: 'Wind Compass', slotName: '🧭 定向槽', slotNameEn: '🧭 Nav Slot' },
    { id: 'shears', slot: 'prune', icon: '✂️', name: '采药花剪', nameEn: 'Herb Shears', slotName: '🌿 修剪槽', slotNameEn: '🌿 Prune Slot' }
  ];

  const DEFAULT_COMPARTMENTS = [
    { id: 'herb', icon: '🌿', name: '急救草药袋', nameEn: 'Herb & Remedy Pouch', desc: '战斗与疗伤随手取用', descEn: 'Quick combat & field healing' },
    { id: 'essence', icon: '✨', name: '五行精魄匣', nameEn: 'Five-Element Box', desc: '用于装备五行炼化', descEn: 'Used in Pentagram refinement' },
    { id: 'crystal', icon: '💎', name: '晶核锻造匣', nameEn: 'Crystal & Core Case', desc: '炼化晶石与龙核重器', descEn: 'Crystals & boss cores' },
    { id: 'relic', icon: '📜', name: '秘卷战利品夹', nameEn: 'Scroll & Relic Binder', desc: '秘籍卷轴与冒险战利品', descEn: 'Scrolls, emblems & loot' }
  ];

  function getToolsCatalog() {
    const data = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA;
    return (data && Array.isArray(data.WORKSHOP_TOOLS) && data.WORKSHOP_TOOLS.length) ? data.WORKSHOP_TOOLS : DEFAULT_TOOLS;
  }

  function getCompartmentsCatalog() {
    const data = global.GHIBLI_RPG && global.GHIBLI_RPG.DATA;
    return (data && Array.isArray(data.ITEM_COMPARTMENTS) && data.ITEM_COMPARTMENTS.length) ? data.ITEM_COMPARTMENTS : DEFAULT_COMPARTMENTS;
  }

  function renderWidget(container, habitType, opts = {}) {
    if (!container) return;
    const Store = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
    if (!Store) return;
    const lang = opts.lang === 'zh' ? 'zh' : 'en';
    const isEn = lang === 'en';
    const st = Store.getState();
    const hs = st.habitState || {};
    const summary = Store.getHabitSummary ? Store.getHabitSummary() : {
      dailyClaimed: {},
      potentialBuffs: { speedPct: 5, atk: 4, mp: 15, hp: 20 },
      buffs: { speedPct: 0, atk: 0, mp: 0, hp: 0 }
    };
    const pot = summary.potentialBuffs || { speedPct: 5, atk: 4, mp: 15, hp: 20 };
    const claimedMap = summary.dailyClaimed || {};
    const notify = (msg) => {
      if (typeof opts.onToast === 'function') opts.onToast(msg);
    };
    const doneCallback = (res) => {
      if (typeof opts.onCompleted === 'function') opts.onCompleted(res, habitType);
    };

    if (habitType === 'tools') {
      const tools = getToolsCatalog();
      const draftSlots = Object.assign({ measure: null, strike: null, nav: null, prune: null }, hs.toolsSlots || {});
      let selectedTool = null;

      const drawTools = () => {
        const curSnap = Store.getState().habitState || {};
        const toolsDoneToday = Boolean(curSnap.toolsTidy || (curSnap.dailyClaimed && curSnap.dailyClaimed.tools));
        const placedIds = new Set(Object.values(draftSlots).filter(Boolean));

        container.innerHTML = `
          <div class="hw-card" style="padding:12px;border-radius:12px;background:#fffbf0;border:1.5px solid rgba(182,126,58,0.34);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
              <strong style="font-size:13.5px;color:#3d2b16;">🧰 ${isEn ? 'Workshop Tool Pegboard (Return Tools to Place)' : '工坊四器归位台（每日工具归位 · 零点清零）'}</strong>
              <span style="font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:999px;background:${toolsDoneToday ? '#dff5e7' : '#f4e6c8'};color:${toolsDoneToday ? '#1d6639' : '#6c4d24'};">
                ${toolsDoneToday ? (isEn ? `✅ Active Today (+${pot.atk} ATK)` : `✅ 今日已加成 (+${pot.atk} 攻击)`) : (isEn ? `Daily (+${pot.atk} ATK)` : `待归位 (+${pot.atk} 攻击)`)}
              </span>
            </div>
            <div style="font-size:12px;color:#685136;margin-bottom:8px;">
              ${toolsDoneToday
                ? (isEn ? `Today's +${pot.atk} ATK blessing is active (1 claim per day, resets tomorrow).` : `今日「工具归位 +${pot.atk} 攻击」已激活（每日限加成一次，明日零点清零）。`)
                : (isEn
                  ? 'Click a scattered tool below, then click its matching pegboard slot.'
                  : '点选下方散落的工具，再点击木架上对应的轮廓槽位即可归位：')}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px;" id="hw-tool-tray">
              ${tools.map((t) => {
                const used = placedIds.has(t.id) || toolsDoneToday;
                const active = selectedTool === t.id;
                return `<button type="button" class="rpg-action-btn" data-hwtool="${t.id}" ${used ? 'disabled' : ''} style="opacity:${used ? '0.45' : '1'};border:${active ? '2px solid #c95d3d' : '1px solid rgba(154,118,66,0.35)'};">${t.icon} ${isEn ? t.nameEn : t.name}${used ? ' ✓' : ''}</button>`;
              }).join('')}
            </div>
            <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-bottom:9px;">
              ${tools.map((t) => {
                const assigned = tools.find((x) => x.id === draftSlots[t.slot]);
                const right = draftSlots[t.slot] === t.id;
                return `<button type="button" class="rpg-action-btn" data-hwslot="${t.slot}" ${toolsDoneToday ? 'disabled' : ''} style="text-align:left;padding:7px 9px;background:${right ? '#e7f8ed' : '#fffdf7'};border:1.5px dashed ${right ? '#449e67' : '#b79768'};">
                  <div style="font-size:11px;color:#725a3d;font-weight:700;">${isEn ? t.slotNameEn : t.slotName}</div>
                  <div style="font-size:12.5px;margin-top:2px;font-weight:700;">${assigned ? `${assigned.icon} ${isEn ? assigned.nameEn : assigned.name}` : (isEn ? 'Empty Slot' : '空置槽位')}</div>
                </button>`;
              }).join('')}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="rpg-action-btn primary" id="hw-tools-submit" ${toolsDoneToday ? 'disabled style="opacity:0.55;cursor:not-allowed;"' : ''}>${isEn ? `✔ Lock All 4 Tools (+${pot.atk} ATK)` : `✔ 确认归位 (+${pot.atk} 攻击)`}</button>
              <button type="button" class="rpg-action-btn" id="hw-tools-reset" ${toolsDoneToday ? 'disabled style="opacity:0.55;cursor:not-allowed;"' : ''}>${isEn ? '🔀 Scatter Again' : '🔀 打乱重摆'}</button>
            </div>
            <div id="hw-tools-msg" style="font-size:12px;margin-top:6px;color:#824f27;"></div>
          </div>
        `;

        container.querySelectorAll('[data-hwtool]').forEach((btn) => {
          btn.addEventListener('click', () => {
            selectedTool = btn.dataset.hwtool;
            drawTools();
          });
        });

        container.querySelectorAll('[data-hwslot]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (toolsDoneToday) return;
            const slotKey = btn.dataset.hwslot;
            if (!selectedTool) {
              const unplaced = tools.find((t) => !placedIds.has(t.id));
              if (unplaced) selectedTool = unplaced.id;
            }
            if (selectedTool) {
              for (const k of Object.keys(draftSlots)) {
                if (draftSlots[k] === selectedTool) draftSlots[k] = null;
              }
              draftSlots[slotKey] = selectedTool;
              selectedTool = null;
              drawTools();
            }
          });
        });

        container.querySelector('#hw-tools-reset').addEventListener('click', () => {
          for (const k of Object.keys(draftSlots)) draftSlots[k] = null;
          selectedTool = null;
          Store.scatterToolsForPractice();
          drawTools();
        });

        container.querySelector('#hw-tools-submit').addEventListener('click', () => {
          const res = Store.returnToolsToRack(draftSlots);
          const msgEl = container.querySelector('#hw-tools-msg');
          if (!res.ok) {
            msgEl.style.color = '#a33224';
            msgEl.textContent = res.reason;
            return;
          }
          const msg = isEn
            ? `🧰 Tools neatly hung on rack! +${pot.atk} ATK active${res.firstTime ? ' (+15 Gold, +10 XP)' : ''}`
            : `🧰 工具全部准确归位！已激活「工具归位 +${pot.atk} 攻击」${res.firstTime ? '（+15 金币 / +10 XP）' : ''}`;
          notify(msg);
          drawTools();
          doneCallback(res);
        });
      };

      drawTools();
      return;
    }

    if (habitType === 'backpack') {
      const pouches = getCompartmentsCatalog();
      const grouped = Store.getGroupedInventory();
      const sortBuckets = Store.getItemSortBuckets ? Store.getItemSortBuckets() : { unsorted: [] };
      const unsortedQty = (sortBuckets.unsorted || []).reduce((sum, [, q]) => sum + q, 0);
      const bagClaimedToday = Boolean(claimedMap.backpack || hs.bagOrganized);
      const fullySortedToday = bagClaimedToday && unsortedQty === 0;
      const canJump = typeof opts.onNavigateCompartment === 'function';
      container.innerHTML = `
        <div class="hw-card" style="padding:12px;border-radius:12px;background:#f4fbf6;border:1.5px solid rgba(68,158,103,0.34);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <strong style="font-size:13.5px;color:#1f4b31;">🎒 ${isEn ? '4-Pouch Backpack Organizer (Resets Daily)' : '背包四象限整理术（每日清零 · 点击隔层直达）'}</strong>
            <span style="font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:999px;background:${bagClaimedToday ? '#d5f2df' : '#ece7d8'};color:${bagClaimedToday ? '#1c6338' : '#65573c'};">
              ${bagClaimedToday ? (isEn ? `✅ Active Today (+${pot.speedPct}% SPD)` : `✅ 今日已激活 (+${pot.speedPct}% 移速)`) : (isEn ? `Needs Sorting (+${pot.speedPct}% SPD)` : `待分类整理 (+${pot.speedPct}% 移速)`)}
            </span>
          </div>
          <div style="font-size:12px;color:#3f5e4b;margin-bottom:8px;">
            ${isEn
              ? 'Click any pouch below to jump straight to its compartment, or drag new items into their matching zones!'
              : '点击下方任意隔层即可直接跳转至对应背包分区；新获得物品可在「物品」栏拖拽整理归位！'}
            ${unsortedQty > 0 ? `<span style="color:#a1481b;font-weight:700;">（${isEn ? `${unsortedQty} unsorted` : `当前 ${unsortedQty} 件未整理`}）</span>` : ''}
          </div>
          <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-bottom:9px;">
            ${pouches.map((p) => {
              const cnt = (grouped[p.id] || []).reduce((sum, [, q]) => sum + q, 0);
              return `<button type="button" data-navcomp="${p.id}" style="text-align:left;padding:8px 10px;border-radius:9px;background:#fff;border:1.5px solid rgba(68,158,103,0.3);cursor:${canJump ? 'pointer' : 'default'};transition:transform 0.14s ease,border-color 0.14s ease;">
                <div style="font-weight:800;font-size:12px;color:#214a32;display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <span>${p.icon} ${isEn ? p.nameEn : p.name}</span>
                  <span style="color:#4a8a63;">×${cnt}${canJump ? ' ↗' : ''}</span>
                </div>
                <div style="font-size:11px;color:#5e7868;margin-top:2px;">${isEn ? p.descEn : p.desc}</div>
              </button>`;
            }).join('')}
          </div>
          <button type="button" class="rpg-action-btn primary" id="hw-bag-sort" ${fullySortedToday ? 'disabled style="opacity:0.55;cursor:not-allowed;"' : ''}>
            ${fullySortedToday
              ? (isEn ? `✅ Sorted Today (+${pot.speedPct}% SPD · Resets Tomorrow)` : `✅ 今日已全部整理 (+${pot.speedPct}% 移速 · 明日清零)`)
              : (bagClaimedToday
                ? (isEn ? `🧹 Tidy ${unsortedQty} New Item(s)` : `🧹 整理新增物品（已获今日加成）`)
                : (isEn ? `🧹 Sort Backpack into 4 Pouches (+${pot.speedPct}% SPD)` : `🧹 立即按四象限整理背包 (+${pot.speedPct}% 移速)`))}
          </button>
        </div>
      `;
      container.querySelectorAll('[data-navcomp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (typeof opts.onNavigateCompartment === 'function') {
            opts.onNavigateCompartment(btn.dataset.navcomp);
          }
        });
      });
      container.querySelector('#hw-bag-sort')?.addEventListener('click', () => {
        const res = Store.organizeBackpack();
        if (res.ok) {
          notify(isEn
            ? `🎒 Backpack sorted into 4 pouches! +${pot.speedPct}% SPD active${res.firstTime ? ' (+15 Gold, +10 XP)' : ''}`
            : `🎒 背包已按四象限整齐归类！已激活「整洁行囊 +${pot.speedPct}% 移速」${res.firstTime ? '（+15 金币 / +10 XP）' : ''}`);
          renderWidget(container, habitType, opts);
          doneCallback(res);
        }
      });
      return;
    }

    if (habitType === 'schedule') {
      const savedBlocks = hs.scheduleBlocks || {};
      const parseInitVal = (v) => (v === null || v === undefined || v === '') ? '' : String(v);
      const draft = {
        sleep: parseInitVal(savedBlocks.sleep),
        study: parseInitVal(savedBlocks.study),
        outdoor: parseInitVal(savedBlocks.outdoor),
        creative: parseInitVal(savedBlocks.creative)
      };
      const claimedToday = Boolean(claimedMap.schedule || hs.scheduleActive);
      const numOrZero = (s) => (s === '' || s === null || s === undefined) ? 0 : (Number.isFinite(Number(s)) ? Math.max(0, Number(s)) : 0);
      const allFilled = () => ['sleep', 'study', 'outdoor', 'creative'].every((k) => draft[k] !== '' && Number.isFinite(Number(draft[k])) && Number(draft[k]) >= 0);

      container.innerHTML = `
        <div class="hw-card" style="padding:12px;border-radius:12px;background:#f7f4ff;border:1.5px solid rgba(114,92,188,0.34);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <strong style="font-size:13.5px;color:#33265d;">📅 ${isEn ? '24-Hour Daily Schedule Compass (Resets Daily)' : '24 小时时间表罗盘（每日清零 · 需手动填写）'}</strong>
            <span style="font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:999px;background:${claimedToday ? '#e3dcff' : '#eee9f7'};color:${claimedToday ? '#472b96' : '#5e5378'};">
              ${claimedToday ? (isEn ? `✅ Active Today (+${pot.mp} Max MP)` : `✅ 今日已激活 (+${pot.mp} 灵力上限)`) : (isEn ? `Daily (+${pot.mp} Max MP)` : `待手动规划 (+${pot.mp} 灵力上限)`)}
            </span>
          </div>
          <div style="font-size:11.5px;color:#52447d;margin-bottom:8px;">
            ${claimedToday
              ? (isEn ? `Today's +${pot.mp} Max MP schedule bonus is active (1 claim per day, resets tomorrow).` : `今日「时间规划 +${pot.mp} 灵力上限」已激活（每日限加成一次，明日零点清零）。`)
              : (isEn ? 'Resets daily to blank. Enter your actual planned hours for today (must sum to 24h) to activate once.' : '每日零点清零为空白，请手动输入今日实际时间分配（四项合计 24 小时），激活后当日生效一次：')}
          </div>
          <div style="height:12px;border-radius:999px;overflow:hidden;display:flex;background:#e4dff2;margin-bottom:8px;">
            <div id="hw-bar-sleep" style="width:0%;background:#5c7cfa;" title="Sleep"></div>
            <div id="hw-bar-study" style="width:0%;background:#9b5de5;" title="Study"></div>
            <div id="hw-bar-outdoor" style="width:0%;background:#2ec4b6;" title="Outdoor"></div>
            <div id="hw-bar-creative" style="width:0%;background:#ff9f1c;" title="Creative"></div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:8px;font-size:12px;">
            <label style="display:flex;flex-direction:column;gap:3px;color:#312554;font-weight:700;">
              <span id="hw-lbl-sleep">😴 ${isEn ? 'Sleep' : '充足睡眠'}</span>
              <input type="number" step="0.5" min="0" max="24" id="hw-sc-sleep" value="${draft.sleep}" ${claimedToday ? 'disabled' : ''} placeholder="${isEn ? 'Hours (e.g. 9)' : '手动输入小时'}" style="padding:5px 8px;border-radius:8px;border:1px solid #b9addb;" />
            </label>
            <label style="display:flex;flex-direction:column;gap:3px;color:#312554;font-weight:700;">
              <span id="hw-lbl-study">🧮 ${isEn ? 'Math & Study' : '数理学习'}</span>
              <input type="number" step="0.5" min="0" max="24" id="hw-sc-study" value="${draft.study}" ${claimedToday ? 'disabled' : ''} placeholder="${isEn ? 'Hours (e.g. 6)' : '手动输入小时'}" style="padding:5px 8px;border-radius:8px;border:1px solid #b9addb;" />
            </label>
            <label style="display:flex;flex-direction:column;gap:3px;color:#312554;font-weight:700;">
              <span id="hw-lbl-outdoor">🏃 ${isEn ? 'Outdoor & Tidy' : '运动与整理'}</span>
              <input type="number" step="0.5" min="0" max="24" id="hw-sc-outdoor" value="${draft.outdoor}" ${claimedToday ? 'disabled' : ''} placeholder="${isEn ? 'Hours (e.g. 4)' : '手动输入小时'}" style="padding:5px 8px;border-radius:8px;border:1px solid #b9addb;" />
            </label>
            <label style="display:flex;flex-direction:column;gap:3px;color:#312554;font-weight:700;">
              <span id="hw-lbl-creative">🎨 ${isEn ? 'Craft & Free Space' : '手作与留白'}</span>
              <input type="number" step="0.5" min="0" max="24" id="hw-sc-creative" value="${draft.creative}" ${claimedToday ? 'disabled' : ''} placeholder="${isEn ? 'Hours (e.g. 5)' : '手动输入小时'}" style="padding:5px 8px;border-radius:8px;border:1px solid #b9addb;" />
            </label>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span id="hw-sc-total" style="font-size:12px;font-weight:800;color:#a33224;"></span>
            <button type="button" class="rpg-action-btn primary" id="hw-sc-save">${isEn ? `✔ Activate Schedule (+${pot.mp} Max MP)` : `✔ 保存今日时间表 (+${pot.mp} 灵力上限)`}</button>
          </div>
          <div id="hw-sc-msg" style="font-size:12px;margin-top:6px;color:#a33224;"></div>
        </div>
      `;

      const updateScheduleVisuals = () => {
        const s = numOrZero(draft.sleep);
        const stv = numOrZero(draft.study);
        const o = numOrZero(draft.outdoor);
        const c = numOrZero(draft.creative);
        const total = Math.round((s + stv + o + c) * 10) / 10;
        const pct = (v) => Math.round((v / 24) * 100);
        const filled = allFilled();
        const validSum = filled && Math.abs(total - 24) <= 0.05;

        container.querySelector('#hw-bar-sleep').style.width = `${Math.min(100, pct(s))}%`;
        container.querySelector('#hw-bar-study').style.width = `${Math.min(100, pct(stv))}%`;
        container.querySelector('#hw-bar-outdoor').style.width = `${Math.min(100, pct(o))}%`;
        container.querySelector('#hw-bar-creative').style.width = `${Math.min(100, pct(c))}%`;

        container.querySelector('#hw-lbl-sleep').textContent = `😴 ${isEn ? `Sleep (${pct(s)}%)` : `充足睡眠 (${pct(s)}%)`}`;
        container.querySelector('#hw-lbl-study').textContent = `🧮 ${isEn ? `Math & Study (${pct(stv)}%)` : `数理学习 (${pct(stv)}%)`}`;
        container.querySelector('#hw-lbl-outdoor').textContent = `🏃 ${isEn ? `Outdoor & Tidy (${pct(o)}%)` : `运动与整理 (${pct(o)}%)`}`;
        container.querySelector('#hw-lbl-creative').textContent = `🎨 ${isEn ? `Craft & Free Space (${pct(c)}%)` : `手作与留白 (${pct(c)}%)`}`;

        const totalEl = container.querySelector('#hw-sc-total');
        totalEl.style.color = validSum ? '#1f6c40' : '#a33224';
        totalEl.textContent = filled
          ? (isEn ? `Total: ${total} / 24 h` : `合计：${total} / 24 小时`)
          : (isEn ? `Entered: ${total} / 24 h (fill all 4)` : `已填：${total} / 24 小时（请填满 4 项）`);

        const saveBtn = container.querySelector('#hw-sc-save');
        const disableSave = claimedToday || !validSum;
        saveBtn.disabled = disableSave;
        saveBtn.style.opacity = disableSave ? '0.55' : '1';
        saveBtn.style.cursor = disableSave ? 'not-allowed' : 'pointer';
      };

      const bindNum = (id, key) => {
        container.querySelector(id).addEventListener('input', (e) => {
          draft[key] = e.target.value.trim();
          const msgEl = container.querySelector('#hw-sc-msg');
          if (msgEl) msgEl.textContent = '';
          updateScheduleVisuals();
        });
      };
      bindNum('#hw-sc-sleep', 'sleep');
      bindNum('#hw-sc-study', 'study');
      bindNum('#hw-sc-outdoor', 'outdoor');
      bindNum('#hw-sc-creative', 'creative');
      updateScheduleVisuals();

      container.querySelector('#hw-sc-save').addEventListener('click', () => {
        const res = Store.saveDailySchedule({
          sleep: draft.sleep === '' ? null : Number(draft.sleep),
          study: draft.study === '' ? null : Number(draft.study),
          outdoor: draft.outdoor === '' ? null : Number(draft.outdoor),
          creative: draft.creative === '' ? null : Number(draft.creative)
        });
        const msgEl = container.querySelector('#hw-sc-msg');
        if (!res.ok) {
          msgEl.textContent = res.reason;
          return;
        }
        notify(isEn
          ? `📅 Daily 24h schedule locked! +${pot.mp} Max MP active${res.firstTime ? ' (+15 Gold, +10 XP)' : ''}`
          : `📅 24 小时时间表已生效！激活「时间规划 +${pot.mp} 灵力上限」${res.firstTime ? '（+15 金币 / +10 XP）' : ''}`);
        renderWidget(container, habitType, opts);
        doneCallback(res);
      });
      return;
    }

    if (habitType === 'routine') {
      const savedRt = hs.routineConfig || {};
      const cfg = {
        wakeTime: String(savedRt.wakeTime || ''),
        sleepTime: String(savedRt.sleepTime || ''),
        moodKey: String(savedRt.moodKey || 'morning')
      };
      const curSnap = Store.getState().habitState || {};
      const routineDoneToday = Boolean(curSnap.routineAligned || (curSnap.dailyClaimed && curSnap.dailyClaimed.routine));
      const timeRe = /^([01]?\d|2[0-3]):[0-5]\d$/;

      container.innerHTML = `
        <div class="hw-card" style="padding:12px;border-radius:12px;background:#eef7fc;border:1.5px solid rgba(58,136,196,0.34);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <strong style="font-size:13.5px;color:#173d59;">🌙 ${isEn ? 'Circadian Sleep-Wake Clock (Resets Daily)' : '晨昏规律作息钟（每日清零 · 选填时间）'}</strong>
            <span style="font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:999px;background:${routineDoneToday ? '#d4eefb' : '#e4eef4'};color:${routineDoneToday ? '#135785' : '#4a6477'};">
              ${routineDoneToday ? (isEn ? `✅ Active Today (+${pot.hp} Max HP)` : `✅ 今日已打卡 (+${pot.hp} 气血上限)`) : (isEn ? `Not Logged (+${pot.hp} Max HP)` : `待选填 (+${pot.hp} 气血上限)`)}
            </span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:8px;font-size:12px;">
            <label style="display:flex;flex-direction:column;gap:3px;color:#1b4563;font-weight:700;">
              🌙 ${isEn ? 'Lights-Out Bedtime' : '每晚熄灯休息'}
              <input type="time" id="hw-rt-sleep" value="${cfg.sleepTime}" ${routineDoneToday ? 'disabled' : ''} style="padding:5px 8px;border-radius:8px;border:1px solid #9cc4df;" />
            </label>
            <label style="display:flex;flex-direction:column;gap:3px;color:#1b4563;font-weight:700;">
              🌅 ${isEn ? 'Morning Wake-Up' : '清晨迎风起床'}
              <input type="time" id="hw-rt-wake" value="${cfg.wakeTime}" ${routineDoneToday ? 'disabled' : ''} style="padding:5px 8px;border-radius:8px;border:1px solid #9cc4df;" />
            </label>
          </div>
          <div id="hw-rt-info" style="font-size:12px;color:#235275;font-weight:700;margin-bottom:8px;"></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
            <button type="button" class="rpg-action-btn" data-hwmood="morning">🌅 ${isEn ? 'Morning Sky' : '清晨朝阳'}</button>
            <button type="button" class="rpg-action-btn" data-hwmood="summer">☀️ ${isEn ? 'Midday Sun' : '盛夏晴空'}</button>
            <button type="button" class="rpg-action-btn" data-hwmood="golden">🌇 ${isEn ? 'Evening Wind-Down' : '黄昏收工'}</button>
          </div>
          <button type="button" class="rpg-action-btn primary" id="hw-rt-save">
            ${routineDoneToday
              ? (isEn ? `✅ Claimed Today (+${pot.hp} Max HP)` : `✅ 今日已打卡 (+${pot.hp} 气血上限 · 明日清零)`)
              : (isEn ? `✔ Commit Steady Rhythm (+${pot.hp} Max HP)` : `✔ 确认规律作息 (+${pot.hp} 气血上限)`)}
          </button>
          <div id="hw-rt-msg" style="font-size:12px;margin-top:6px;color:#a33224;"></div>
        </div>
      `;

      const updateRoutineVisuals = () => {
        const bothValid = timeRe.test(cfg.sleepTime) && timeRe.test(cfg.wakeTime);
        const infoEl = container.querySelector('#hw-rt-info');
        if (bothValid) {
          const info = Store.calcSleepCycleInfo(cfg.wakeTime, cfg.sleepTime);
          infoEl.style.color = '#235275';
          infoEl.textContent = isEn
            ? `Calculated Rest: ${info.durationHours}h (${info.cycles} × 90-min brain recovery cycles)`
            : `预计休息：${info.durationHours} 小时（约 ${info.cycles} 个 90 分钟深睡记忆巩固周期）`;
        } else {
          infoEl.style.color = '#7a5228';
          infoEl.textContent = isEn
            ? 'Select both bedtime and wake-up time (resets daily).'
            : '请先手动选择熄灯与起床时间（每日零点清零，选填后可确认）。';
        }
        const saveBtn = container.querySelector('#hw-rt-save');
        const disableSave = routineDoneToday || !bothValid;
        saveBtn.disabled = disableSave;
        saveBtn.style.opacity = disableSave ? '0.55' : '1';
        saveBtn.style.cursor = disableSave ? 'not-allowed' : 'pointer';
      };

      const onTimeEdit = () => {
        cfg.sleepTime = (container.querySelector('#hw-rt-sleep').value || '').trim();
        cfg.wakeTime = (container.querySelector('#hw-rt-wake').value || '').trim();
        const msgEl = container.querySelector('#hw-rt-msg');
        if (msgEl) msgEl.textContent = '';
        updateRoutineVisuals();
      };
      container.querySelector('#hw-rt-sleep').addEventListener('input', onTimeEdit);
      container.querySelector('#hw-rt-sleep').addEventListener('change', onTimeEdit);
      container.querySelector('#hw-rt-wake').addEventListener('input', onTimeEdit);
      container.querySelector('#hw-rt-wake').addEventListener('change', onTimeEdit);

      container.querySelectorAll('[data-hwmood]').forEach((btn) => {
        btn.addEventListener('click', () => {
          cfg.moodKey = btn.dataset.hwmood;
          if (typeof opts.onMoodSelect === 'function') opts.onMoodSelect(cfg.moodKey);
        });
      });

      updateRoutineVisuals();

      container.querySelector('#hw-rt-save').addEventListener('click', () => {
        const res = Store.recordRestRoutine(cfg);
        const msgEl = container.querySelector('#hw-rt-msg');
        if (!res.ok) {
          msgEl.textContent = res.reason;
          return;
        }
        if (typeof opts.onMoodSelect === 'function') opts.onMoodSelect(cfg.moodKey);
        notify(isEn
          ? `🌙 Steady rhythm logged (${res.durationHours}h)! +${pot.hp} Max HP active${res.firstTime ? ' (+15 Gold, +10 XP)' : ''}`
          : `🌙 规律作息已打卡（${res.durationHours} 小时）！激活「规律作息 +${pot.hp} 气血上限」${res.firstTime ? '（+15 金币 / +10 XP）' : ''}`);
        renderWidget(container, habitType, opts);
        doneCallback(res);
      });
    }
  }

  function renderDashboard(container, opts = {}) {
    if (!container) return;
    const Store = global.GHIBLI_RPG && global.GHIBLI_RPG.PlayerStore;
    if (!Store) return;
    const lang = opts.lang === 'zh' ? 'zh' : 'en';
    const isEn = lang === 'en';
    const st = Store.getState();
    const summary = Store.getHabitSummary();

    container.innerHTML = `
      <div style="padding:11px 13px;border-radius:12px;background:linear-gradient(135deg,#fff9e6,#eaf7ee);border:1px solid rgba(90,148,96,0.34);margin-bottom:11px;">
        <div style="font-weight:800;font-size:13.5px;color:#264631;">
          🌱 ${isEn
            ? `Daily Order & Growth Habits (${summary.habitDate || ''}): ${summary.activeCount} / ${summary.totalCount} Active`
            : `艾米的秩序与成长手账（${summary.habitDate || '今日'}）：已激活 ${summary.activeCount} / ${summary.totalCount} 项日常习惯`}
        </div>
        <div style="font-size:12px;color:#4a6350;margin-top:4px;line-height:1.5;">
          ${isEn
            ? `Active Today — Speed +${summary.buffs.speedPct}% · ATK +${summary.buffs.atk} · Max MP +${summary.buffs.mp} · Max HP +${summary.buffs.hp}`
            : `今日实际加成：移速 +${summary.buffs.speedPct}% · 攻击 +${summary.buffs.atk} · 灵力上限 +${summary.buffs.mp} · 气血上限 +${summary.buffs.hp}`}
        </div>
        <div style="font-size:11px;color:#687f6e;margin-top:3px;">
          ${isEn
            ? `Resets daily at midnight · Each habit grants 1 bonus per day (values scale with Lv.${st.level}).`
            : `每日零点清零 · 每项好习惯每日限加成一次（加成数值随当前 Lv.${st.level} 按比例成长）`}
        </div>
      </div>
      <div id="hw-dash-grid" style="display:grid;grid-template-columns:1fr;gap:10px;">
        <div id="hw-slot-tools"></div>
        <div id="hw-slot-backpack"></div>
        <div id="hw-slot-schedule"></div>
        <div id="hw-slot-routine"></div>
      </div>
    `;

    const childOpts = {
      lang,
      onToast: opts.onToast,
      onMoodSelect: opts.onMoodSelect,
      onNavigateCompartment: opts.onNavigateCompartment,
      onCompleted: () => renderDashboard(container, opts)
    };
    renderWidget(container.querySelector('#hw-slot-tools'), 'tools', childOpts);
    renderWidget(container.querySelector('#hw-slot-backpack'), 'backpack', childOpts);
    renderWidget(container.querySelector('#hw-slot-schedule'), 'schedule', childOpts);
    renderWidget(container.querySelector('#hw-slot-routine'), 'routine', childOpts);
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.HabitWidgets = {
    renderWidget,
    renderDashboard
  };
})(window);
