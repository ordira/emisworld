(function (global) {
  'use strict';

  const RPG = (global.GHIBLI_RPG = global.GHIBLI_RPG || {});
  const MG = RPG.MiniGames;

  const COLS = 4;
  const ROWS = 5;
  const DIRS = [
    { dr: -1, dc: 0, key: 'up', arrow: '↑', zh: '向上', en: 'up' },
    { dr: 1, dc: 0, key: 'down', arrow: '↓', zh: '向下', en: 'down' },
    { dr: 0, dc: -1, key: 'left', arrow: '←', zh: '向左', en: 'left' },
    { dr: 0, dc: 1, key: 'right', arrow: '→', zh: '向右', en: 'right' }
  ];

  const PUZZLES = {
    1: {
      titleZh: '初阶华容道 · 药箱出库（参考 13 步）',
      titleEn: 'Beginner Klotski · Herb Crate Exit (Par 13)',
      par: 13,
      tipZh: '把红色 2×2 主箱滑到底部中央「出口」即可通关！先观察下方两格空位，给阻挡的竖块腾出挪移空间。',
      tipEn: 'Slide the red 2×2 block down to the bottom-center EXIT! Use the 2 empty cells to clear its path.',
      pieces: [
        { id: 'hero', r: 1, c: 1, w: 2, h: 2, labelZh: '主箱', labelEn: 'Core' },
        { id: 'v1', r: 0, c: 0, w: 1, h: 2 },
        { id: 'v2', r: 1, c: 3, w: 1, h: 2 },
        { id: 'v3', r: 3, c: 0, w: 1, h: 2 },
        { id: 'v4', r: 3, c: 3, w: 1, h: 2 },
        { id: 'w1', r: 0, c: 2, w: 2, h: 1 },
        { id: 's1', r: 2, c: 0, w: 1, h: 1 },
        { id: 's2', r: 0, c: 1, w: 1, h: 1 },
        { id: 's3', r: 4, c: 2, w: 1, h: 1 },
        { id: 's4', r: 4, c: 1, w: 1, h: 1 }
      ]
    },
    2: {
      titleZh: '中阶华容道 · 榫卯木匣（参考 25 步）',
      titleEn: 'Intermediate Klotski · Mortise Box (Par 25)',
      par: 25,
      tipZh: '红色主块起初靠右上角，需巧妙利用两格空位把横梁与小块向右侧倒换，让主块滑入中路通道！',
      tipEn: 'The red 2×2 block starts top-right—rotate pieces around the 2 empty cells to open the center lane!',
      pieces: [
        { id: 'hero', r: 0, c: 2, w: 2, h: 2, labelZh: '主榫', labelEn: 'Core' },
        { id: 'v1', r: 1, c: 0, w: 1, h: 2 },
        { id: 'v2', r: 3, c: 3, w: 1, h: 2 },
        { id: 'v3', r: 3, c: 0, w: 1, h: 2 },
        { id: 'v4', r: 3, c: 2, w: 1, h: 2 },
        { id: 'w1', r: 0, c: 0, w: 2, h: 1 },
        { id: 's1', r: 2, c: 1, w: 1, h: 1 },
        { id: 's2', r: 1, c: 1, w: 1, h: 1 },
        { id: 's3', r: 4, c: 1, w: 1, h: 1 },
        { id: 's4', r: 3, c: 1, w: 1, h: 1 }
      ]
    },
    3: {
      titleZh: '进阶华容道 · 密室巨石（参考 28 步）',
      titleEn: 'Advanced Klotski · Chamber Stones (Par 28)',
      par: 28,
      tipZh: '两根横石与三根立柱交错卡位，试着用“先让横石并排、再腾空列”的策略推进红色主石！',
      tipEn: 'Two horizontal bars and three pillars interlock—pair up empty spaces to swing bars out of the lane!',
      pieces: [
        { id: 'hero', r: 0, c: 0, w: 2, h: 2, labelZh: '主石', labelEn: 'Core' },
        { id: 'v1', r: 2, c: 0, w: 1, h: 2 },
        { id: 'v2', r: 2, c: 3, w: 1, h: 2 },
        { id: 'v3', r: 3, c: 1, w: 1, h: 2 },
        { id: 'w1', r: 0, c: 2, w: 2, h: 1 },
        { id: 'w2', r: 1, c: 2, w: 2, h: 1 },
        { id: 's1', r: 4, c: 3, w: 1, h: 1 },
        { id: 's2', r: 2, c: 2, w: 1, h: 1 },
        { id: 's3', r: 3, c: 2, w: 1, h: 1 },
        { id: 's4', r: 4, c: 2, w: 1, h: 1 }
      ]
    },
    4: {
      titleZh: '大师华容道 · 藏宝天机锁（参考 41 步）',
      titleEn: 'Master Klotski · Celestial Vault Lock (Par 41)',
      par: 41,
      tipZh: '四根立柱全盘联动！别急着往下硬挤，先把左右两侧与底部的小块组合成“双格滑槽”。',
      tipEn: 'Four vertical pillars interlock across the board—create paired 2-cell gaps to maneuver pillars aside!',
      pieces: [
        { id: 'hero', r: 0, c: 2, w: 2, h: 2, labelZh: '天印', labelEn: 'Seal' },
        { id: 'v1', r: 2, c: 0, w: 1, h: 2 },
        { id: 'v2', r: 2, c: 3, w: 1, h: 2 },
        { id: 'v3', r: 1, c: 1, w: 1, h: 2 },
        { id: 'v4', r: 3, c: 2, w: 1, h: 2 },
        { id: 'w1', r: 0, c: 0, w: 2, h: 1 },
        { id: 's1', r: 2, c: 2, w: 1, h: 1 },
        { id: 's2', r: 1, c: 0, w: 1, h: 1 },
        { id: 's3', r: 4, c: 1, w: 1, h: 1 },
        { id: 's4', r: 3, c: 1, w: 1, h: 1 }
      ]
    }
  };

  const LEVELS_30 = [
    {
      "level": 1,
      "diff": "easy",
      "par": 5,
      "titleZh": "第 1 关 · 华容道（参考 5 步）",
      "titleEn": "Level 1 · Klotski (Par 5)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 3,
          "c": 0,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 1,
          "c": 3,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 0,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 3,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 2,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 2,
          "c": 1,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 2,
      "diff": "easy",
      "par": 6,
      "titleZh": "第 2 关 · 华容道（参考 6 步）",
      "titleEn": "Level 2 · Klotski (Par 6)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 3,
          "c": 0,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 1,
          "c": 3,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 1,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 3,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 2,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 2,
          "c": 1,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 3,
      "diff": "easy",
      "par": 8,
      "titleZh": "第 3 关 · 华容道（参考 8 步）",
      "titleEn": "Level 3 · Klotski (Par 8)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 3,
          "c": 0,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 1,
          "c": 3,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 0,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 1,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 3,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 2,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 2,
          "c": 2,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 4,
      "diff": "easy",
      "par": 9,
      "titleZh": "第 4 关 · 华容道（参考 9 步）",
      "titleEn": "Level 4 · Klotski (Par 9)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 3,
          "c": 0,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 1,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 1,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 3,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 2,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 2,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 5,
      "diff": "easy",
      "par": 11,
      "titleZh": "第 5 关 · 华容道（参考 11 步）",
      "titleEn": "Level 5 · Klotski (Par 11)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 2,
          "c": 0,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 0,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 3,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 2,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 2,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 6,
      "diff": "easy",
      "par": 12,
      "titleZh": "第 6 关 · 华容道（参考 12 步）",
      "titleEn": "Level 6 · Klotski (Par 12)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 2,
          "c": 0,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 0,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 3,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 2,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 2,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 7,
      "diff": "easy",
      "par": 13,
      "titleZh": "第 7 关 · 华容道（参考 13 步）",
      "titleEn": "Level 7 · Klotski (Par 13)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 2,
          "c": 0,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 0,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 3,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 2,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 2,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 8,
      "diff": "easy",
      "par": 15,
      "titleZh": "第 8 关 · 华容道（参考 15 步）",
      "titleEn": "Level 8 · Klotski (Par 15)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 2,
          "c": 0,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 0,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 4,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 3,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 2,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 9,
      "diff": "easy",
      "par": 16,
      "titleZh": "第 9 关 · 华容道（参考 16 步）",
      "titleEn": "Level 9 · Klotski (Par 16)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 2,
          "c": 0,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 1,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 4,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 3,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 2,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 10,
      "diff": "easy",
      "par": 18,
      "titleZh": "第 10 关 · 华容道（参考 18 步）",
      "titleEn": "Level 10 · Klotski (Par 18)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 2,
          "c": 0,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 2,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 4,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 3,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 2,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 11,
      "diff": "medium",
      "par": 20,
      "titleZh": "第 11 关 · 华容道（参考 20 步）",
      "titleEn": "Level 11 · Klotski (Par 20)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 2,
          "c": 0,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 2,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 4,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 3,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 1,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 12,
      "diff": "medium",
      "par": 22,
      "titleZh": "第 12 关 · 华容道（参考 22 步）",
      "titleEn": "Level 12 · Klotski (Par 22)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 2,
          "c": 0,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 2,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 4,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 2,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 13,
      "diff": "medium",
      "par": 24,
      "titleZh": "第 13 关 · 华容道（参考 24 步）",
      "titleEn": "Level 13 · Klotski (Par 24)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 2,
          "c": 1,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 2,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 4,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 2,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 1,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 14,
      "diff": "medium",
      "par": 26,
      "titleZh": "第 14 关 · 华容道（参考 26 步）",
      "titleEn": "Level 14 · Klotski (Par 26)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 2,
          "c": 1,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 2,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 4,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 1,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 15,
      "diff": "medium",
      "par": 28,
      "titleZh": "第 15 关 · 华容道（参考 28 步）",
      "titleEn": "Level 15 · Klotski (Par 28)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 2,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 1,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 2,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 4,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 1,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 16,
      "diff": "medium",
      "par": 30,
      "titleZh": "第 16 关 · 华容道（参考 30 步）",
      "titleEn": "Level 16 · Klotski (Par 30)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 2,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 2,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 2,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 4,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 1,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 17,
      "diff": "medium",
      "par": 32,
      "titleZh": "第 17 关 · 华容道（参考 32 步）",
      "titleEn": "Level 17 · Klotski (Par 32)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 2,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 2,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 2,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 4,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 0,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 18,
      "diff": "medium",
      "par": 34,
      "titleZh": "第 18 关 · 华容道（参考 34 步）",
      "titleEn": "Level 18 · Klotski (Par 34)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 1,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 2,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 2,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 3,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 0,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 19,
      "diff": "medium",
      "par": 36,
      "titleZh": "第 19 关 · 华容道（参考 36 步）",
      "titleEn": "Level 19 · Klotski (Par 36)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 1,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 3,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 2,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 3,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 0,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 20,
      "diff": "medium",
      "par": 38,
      "titleZh": "第 20 关 · 华容道（参考 38 步）",
      "titleEn": "Level 20 · Klotski (Par 38)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 1,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 1,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 3,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 2,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 3,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 21,
      "diff": "hard",
      "par": 41,
      "titleZh": "第 21 关 · 华容道（参考 41 步）",
      "titleEn": "Level 21 · Klotski (Par 41)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 1,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 3,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 1,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 3,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 3,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 0,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 22,
      "diff": "hard",
      "par": 44,
      "titleZh": "第 22 关 · 华容道（参考 44 步）",
      "titleEn": "Level 22 · Klotski (Par 44)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 1,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 1,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 3,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 1,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 3,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 3,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 23,
      "diff": "hard",
      "par": 48,
      "titleZh": "第 23 关 · 华容道（参考 48 步）",
      "titleEn": "Level 23 · Klotski (Par 48)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 1,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 2,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 1,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 3,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 3,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 0,
          "c": 3,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 24,
      "diff": "hard",
      "par": 52,
      "titleZh": "第 24 关 · 华容道（参考 52 步）",
      "titleEn": "Level 24 · Klotski (Par 52)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 0,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 2,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 3,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 1,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 3,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 2,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 3,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 25,
      "diff": "hard",
      "par": 56,
      "titleZh": "第 25 关 · 华容道（参考 56 步）",
      "titleEn": "Level 25 · Klotski (Par 56)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 0,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 3,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 3,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 1,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 3,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 2,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 2,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 3,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 26,
      "diff": "hard",
      "par": 60,
      "titleZh": "第 26 关 · 华容道（参考 60 步）",
      "titleEn": "Level 26 · Klotski (Par 60)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 0,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 2,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 3,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 3,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 2,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 2,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 3,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 1,
          "c": 0,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 27,
      "diff": "hard",
      "par": 65,
      "titleZh": "第 27 关 · 华容道（参考 65 步）",
      "titleEn": "Level 27 · Klotski (Par 65)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 0,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 3,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 3,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 1,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 2,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 2,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 2,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 28,
      "diff": "hard",
      "par": 70,
      "titleZh": "第 28 关 · 华容道（参考 70 步）",
      "titleEn": "Level 28 · Klotski (Par 70)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 0,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 3,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 2,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 1,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 3,
          "c": 2,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 2,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 4,
          "c": 1,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 4,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 29,
      "diff": "hard",
      "par": 75,
      "titleZh": "第 29 关 · 华容道（参考 75 步）",
      "titleEn": "Level 29 · Klotski (Par 75)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 0,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 2,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 3,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 3,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 2,
          "c": 1,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 4,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 2,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 3,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 1,
          "c": 1,
          "w": 1,
          "h": 1
        }
      ]
    },
    {
      "level": 30,
      "diff": "hard",
      "par": 81,
      "titleZh": "第 30 关 · 华容道（参考 81 步）",
      "titleEn": "Level 30 · Klotski (Par 81)",
      "tipZh": "把红色 2×2 主箱滑到底部中央「出口」即可通关！",
      "tipEn": "Slide the red 2×2 block down to the bottom-center EXIT!",
      "pieces": [
        {
          "id": "hero",
          "r": 0,
          "c": 2,
          "w": 2,
          "h": 2,
          "labelZh": "主箱",
          "labelEn": "Core"
        },
        {
          "id": "v1",
          "r": 0,
          "c": 0,
          "w": 1,
          "h": 2
        },
        {
          "id": "v2",
          "r": 3,
          "c": 2,
          "w": 1,
          "h": 2
        },
        {
          "id": "v3",
          "r": 3,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "v4",
          "r": 0,
          "c": 1,
          "w": 1,
          "h": 2
        },
        {
          "id": "w1",
          "r": 2,
          "c": 1,
          "w": 2,
          "h": 1
        },
        {
          "id": "s1",
          "r": 3,
          "c": 0,
          "w": 1,
          "h": 1
        },
        {
          "id": "s2",
          "r": 2,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s3",
          "r": 3,
          "c": 3,
          "w": 1,
          "h": 1
        },
        {
          "id": "s4",
          "r": 2,
          "c": 0,
          "w": 1,
          "h": 1
        }
      ]
    }
  ];

  function clonePieces(ps) {
    return ps.map((p) => ({ ...p }));
  }

  function buildGrid(pieces) {
    const grid = Array(ROWS * COLS).fill(-1);
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      for (let dr = 0; dr < p.h; dr++) {
        for (let dc = 0; dc < p.w; dc++) {
          grid[(p.r + dr) * COLS + (p.c + dc)] = i;
        }
      }
    }
    return grid;
  }

  function canMove(pieces, idx, dr, dc, dist = 1) {
    const p = pieces[idx];
    if (!p || dist <= 0) return false;
    const grid = buildGrid(pieces);
    for (let step = 1; step <= dist; step++) {
      const nr = p.r + dr * step;
      const nc = p.c + dc * step;
      if (nr < 0 || nc < 0 || nr + p.h > ROWS || nc + p.w > COLS) return false;
      for (let r2 = 0; r2 < p.h; r2++) {
        for (let c2 = 0; c2 < p.w; c2++) {
          const occ = grid[(nr + r2) * COLS + (nc + c2)];
          if (occ !== -1 && occ !== idx) return false;
        }
      }
    }
    return true;
  }

  function movePiece(pieces, idx, dr, dc, dist = 1) {
    if (!canMove(pieces, idx, dr, dc, dist)) return null;
    const next = clonePieces(pieces);
    next[idx].r += dr * dist;
    next[idx].c += dc * dist;
    return next;
  }

  function isWon(pieces) {
    const hero = pieces.find((p) => p.id === 'hero');
    return Boolean(hero && hero.r === 3 && hero.c === 1);
  }

  function encodeCanon(pieces) {
    const g = Array(ROWS * COLS).fill('.');
    for (const p of pieces) {
      const ch = (p.w === 2 && p.h === 2) ? 'H'
        : ((p.w === 1 && p.h === 2) ? 'V'
          : ((p.w === 2 && p.h === 1) ? 'W' : 'S'));
      for (let dr = 0; dr < p.h; dr++) {
        for (let dc = 0; dc < p.w; dc++) {
          g[(p.r + dr) * COLS + (p.c + dc)] = ch;
        }
      }
    }
    return g.join('');
  }

  function solveBfs(initPieces, maxNodes = 35000) {
    if (isWon(initPieces)) return { solved: true, moves: 0, firstMove: null };
    const visited = new Set([encodeCanon(initPieces)]);
    const queue = [{ pieces: clonePieces(initPieces), steps: 0, firstMove: null }];
    let head = 0;

    while (head < queue.length && visited.size < maxNodes) {
      const cur = queue[head++];
      const grid = buildGrid(cur.pieces);
      for (let i = 0; i < cur.pieces.length; i++) {
        const p = cur.pieces[i];
        for (const d of DIRS) {
          const nr = p.r + d.dr;
          const nc = p.c + d.dc;
          if (nr < 0 || nc < 0 || nr + p.h > ROWS || nc + p.w > COLS) continue;
          let ok = true;
          for (let r2 = 0; r2 < p.h && ok; r2++) {
            for (let c2 = 0; c2 < p.w; c2++) {
              const occ = grid[(nr + r2) * COLS + (nc + c2)];
              if (occ !== -1 && occ !== i) { ok = false; break; }
            }
          }
          if (!ok) continue;

          const np = clonePieces(cur.pieces);
          np[i].r = nr;
          np[i].c = nc;
          const fm = cur.firstMove || { pieceId: p.id, dr: d.dr, dc: d.dc, dist: 1, dir: d };
          if (isWon(np)) {
            return { solved: true, moves: cur.steps + 1, firstMove: fm };
          }
          const k = encodeCanon(np);
          if (!visited.has(k)) {
            visited.add(k);
            queue.push({ pieces: np, steps: cur.steps + 1, firstMove: fm });
          }
        }
      }
    }
    return { solved: false, moves: -1, firstMove: null };
  }

  function getPieceStyle(p, selected, hinted) {
    let bg = 'linear-gradient(145deg, #64748b, #475569)';
    let bd = '#334155';
    let textCol = '#f8fafc';
    if (p.id === 'hero') {
      bg = 'linear-gradient(145deg, #ef4444, #b91c1c)';
      bd = '#7f1d1d';
    } else if (p.w === 1 && p.h === 2) {
      bg = 'linear-gradient(145deg, #f59e0b, #d97706)';
      bd = '#92400e';
    } else if (p.w === 2 && p.h === 1) {
      bg = 'linear-gradient(145deg, #10b981, #047857)';
      bd = '#065f46';
    } else {
      bg = 'linear-gradient(145deg, #3b82f6, #1d4ed8)';
      bd = '#1e3a8a';
    }
    const outline = hinted
      ? '0 0 0 3px #facc15, 0 0 14px rgba(250,204,21,0.75)'
      : (selected ? '0 0 0 2.5px #fef08a, 0 4px 12px rgba(0,0,0,0.3)' : '0 3px 6px rgba(0,0,0,0.25)');
    return { bg, bd, textCol, outline };
  }

  function injectKlotskiStyles() {
    if (typeof document === 'undefined' || document.getElementById('mg-klotski-styles')) return;
    const s = document.createElement('style');
    s.id = 'mg-klotski-styles';
    s.textContent = `
      .mg-kl-wrap {
        display: flex;
        flex-wrap: wrap;
        gap: 14px;
        align-items: center;
        justify-content: center;
      }
      .mg-kl-board {
        position: relative;
        width: 244px;
        height: 304px;
        padding: 6px;
        border-radius: 12px;
        background: linear-gradient(160deg, #8b5a2b, #5c3a1a);
        border: 3px solid #3f2610;
        box-shadow: inset 0 4px 12px rgba(0,0,0,0.45), 0 8px 22px rgba(0,0,0,0.28);
        touch-action: none;
      }
      .mg-kl-inner {
        position: relative;
        width: 100%;
        height: 100%;
        border-radius: 7px;
        background: repeating-linear-gradient(0deg, rgba(255,244,214,0.06) 0 58px, rgba(0,0,0,0.12) 58px 59px),
                    repeating-linear-gradient(90deg, rgba(255,244,214,0.06) 0 57px, rgba(0,0,0,0.12) 57px 58px),
                    #2d1d0e;
      }
      .mg-kl-exit {
        position: absolute;
        left: 25%;
        width: 50%;
        bottom: -9px;
        height: 12px;
        border-radius: 0 0 8px 8px;
        background: linear-gradient(180deg, #facc15, #ea580c);
        color: #1c1004;
        font-size: 9.5px;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        letter-spacing: 0.5px;
        box-shadow: 0 3px 10px rgba(250, 204, 21, 0.55);
      }
      .mg-kl-piece {
        position: absolute;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 900;
        font-size: 12.5px;
        cursor: grab;
        transition: left 0.11s ease, top 0.11s ease;
        user-select: none;
      }
      .mg-kl-piece:active { cursor: grabbing; }
      .mg-kl-dpad {
        display: grid;
        grid-template-columns: repeat(3, 38px);
        grid-template-rows: repeat(3, 36px);
        gap: 4px;
        justify-items: center;
        align-items: center;
      }
      .mg-kl-dir {
        width: 36px;
        height: 34px;
        border-radius: 8px;
        border: 1px solid var(--mg-btn-border);
        background: var(--mg-surface);
        color: var(--mg-text);
        font-size: 16px;
        font-weight: 900;
        cursor: pointer;
      }
      .mg-kl-dir:hover:not(:disabled) { background: var(--mg-btn-hover); }
      .mg-kl-dir:disabled { opacity: 0.35; cursor: not-allowed; }
    `;
    document.head.appendChild(s);
  }

  function mount(container, ctx) {
    injectKlotskiStyles();
    const isEn = ctx.isEn;
    const reqLevel = Math.max(0, Math.min(LEVELS_30.length, Math.floor(Number(ctx.config.level) || 0)));
    const tier = Math.max(1, Math.min(4, Number(ctx.config.tier) || 1));
    const puz = reqLevel > 0 ? LEVELS_30[reqLevel - 1] : (PUZZLES[tier] || PUZZLES[1]);

    let pieces = clonePieces(puz.pieces);
    let history = [];
    let selectedId = 'hero';
    let hintMove = null;
    let won = false;
    let tipZh = puz.tipZh;
    let tipEn = puz.tipEn;

    const root = document.createElement('div');
    root.className = `mg-root ${ctx.theme === 'dark' ? 'mg-theme-dark' : 'mg-theme-light'}`;
    container.appendChild(root);

    function trySlide(pieceId, dr, dc, dist = 1) {
      if (won) return false;
      const idx = pieces.findIndex((p) => p.id === pieceId);
      if (idx < 0) return false;
      // Slide as far as dist (or fallback to 1 if dist > 1 partially blocked)
      let appliedDist = 0;
      for (let d = dist; d >= 1; d--) {
        if (canMove(pieces, idx, dr, dc, d)) {
          appliedDist = d;
          break;
        }
      }
      if (!appliedDist) return false;

      history.push(clonePieces(pieces));
      pieces = movePiece(pieces, idx, dr, dc, appliedDist);
      selectedId = pieceId;
      hintMove = null;

      if (isWon(pieces)) {
        won = true;
        tipZh = `🎉 妙手脱困！共用了 ${history.length} 步将主箱送达出口（参考最优 ${puz.par} 步）！`;
        tipEn = `🎉 Escaped in ${history.length} moves (Par ${puz.par})!`;
        render();
        if (!ctx.freePlay) {
          setTimeout(() => {
            ctx.onWin({
              gameId: 'klotski-slide',
              tier,
              level: reqLevel || undefined,
              moves: history.length,
              summaryZh: `用 ${history.length} 步完成华容道（${reqLevel ? `Lv.${reqLevel}` : `Tier ${tier}`}）空间规划试炼！`,
              summaryEn: `Solved Klotski (${reqLevel ? `Lv.${reqLevel}` : `Tier ${tier}`}) in ${history.length} moves!`
            });
          }, 420);
        }
        return true;
      }

      render();
      return true;
    }

    function onKeyDown(e) {
      if (won) return;
      const map = {
        ArrowUp: [-1, 0], w: [-1, 0], W: [-1, 0],
        ArrowDown: [1, 0], s: [1, 0], S: [1, 0],
        ArrowLeft: [0, -1], a: [0, -1], A: [0, -1],
        ArrowRight: [0, 1], d: [0, 1], D: [0, 1]
      };
      const vec = map[e.key];
      if (!vec) return;
      e.preventDefault();
      e.stopPropagation();
      trySlide(selectedId, vec[0], vec[1], 1);
    }

    global.addEventListener('keydown', onKeyDown, true);

    function render() {
      const selIdx = pieces.findIndex((p) => p.id === selectedId);
      const canUp = selIdx >= 0 && canMove(pieces, selIdx, -1, 0, 1);
      const canDown = selIdx >= 0 && canMove(pieces, selIdx, 1, 0, 1);
      const canLeft = selIdx >= 0 && canMove(pieces, selIdx, 0, -1, 1);
      const canRight = selIdx >= 0 && canMove(pieces, selIdx, 0, 1, 1);

      const cellW = 228 / COLS; // 57px inside inner (244 - 16 = 228)
      const cellH = 288 / ROWS; // 57.6px inside inner (304 - 16 = 288)
      const gap = 3;

      const blocksHtml = pieces.map((p) => {
        const isSel = p.id === selectedId;
        const isHint = Boolean(hintMove && hintMove.pieceId === p.id);
        const st = getPieceStyle(p, isSel, isHint);
        const left = p.c * cellW + gap;
        const top = p.r * cellH + gap;
        const w = p.w * cellW - gap * 2;
        const h = p.h * cellH - gap * 2;
        const lbl = p.id === 'hero'
          ? (isEn ? p.labelEn : p.labelZh)
          : (isHint ? hintMove.dir.arrow : (p.w === 2 ? '══' : (p.h === 2 ? '║' : '◆')));
        return `
          <div class="mg-kl-piece" data-kl-piece="${p.id}" style="left:${left.toFixed(1)}px;top:${top.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;background:${st.bg};border:1.5px solid ${st.bd};color:${st.textCol};box-shadow:${st.outline};">
            ${lbl}
          </div>
        `;
      }).join('');

      root.innerHTML = `
        <div class="mg-header">
          <div class="mg-title">🧱 ${isEn ? puz.titleEn : puz.titleZh}</div>
          <div class="mg-badges">
            <span class="mg-badge ${won ? 'success' : ''}">${isEn ? 'Moves' : '步数'}: ${history.length} / ${puz.par}</span>
          </div>
        </div>
        <div class="mg-mentor-tip">💬 ${isEn ? tipEn : tipZh}</div>
        <div class="mg-kl-wrap">
          <div class="mg-kl-board">
            <div class="mg-kl-inner" id="mg-kl-inner">
              ${blocksHtml}
              <div class="mg-kl-exit">⬇ ${isEn ? 'EXIT' : '出口'}</div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
            <div style="font-size:11.5px;font-weight:700;color:var(--mg-muted);">${isEn ? 'Drag block or tap arrows' : '拖动滑块 或 点方向键'}</div>
            <div class="mg-kl-dpad">
              <span></span>
              <button type="button" class="mg-kl-dir" id="mg-kl-up" ${!canUp || won ? 'disabled' : ''}>↑</button>
              <span></span>
              <button type="button" class="mg-kl-dir" id="mg-kl-left" ${!canLeft || won ? 'disabled' : ''}>←</button>
              <span style="font-size:11px;font-weight:800;color:var(--mg-muted);">${selectedId === 'hero' ? '★' : '■'}</span>
              <button type="button" class="mg-kl-dir" id="mg-kl-right" ${!canRight || won ? 'disabled' : ''}>→</button>
              <span></span>
              <button type="button" class="mg-kl-dir" id="mg-kl-down" ${!canDown || won ? 'disabled' : ''}>↓</button>
              <span></span>
            </div>
          </div>
        </div>
        <div class="mg-toolbar">
          <button type="button" class="mg-btn" id="mg-kl-hint" ${won ? 'disabled' : ''}>💡 ${isEn ? 'Optimal Hint' : '最优提示'}</button>
          <button type="button" class="mg-btn" id="mg-kl-undo" ${!history.length || won ? 'disabled' : ''}>↩ ${isEn ? 'Undo' : '悔棋'}</button>
          <button type="button" class="mg-btn" id="mg-kl-reset">🔄 ${isEn ? 'Reset' : '重置'}</button>
        </div>
      `;

      // Pointer drag & click selection
      const innerEl = root.querySelector('#mg-kl-inner');
      let drag = null;
      root.querySelectorAll('[data-kl-piece]').forEach((el) => {
        el.addEventListener('pointerdown', (e) => {
          if (won) return;
          e.preventDefault();
          const pid = el.dataset.klPiece;
          if (selectedId !== pid) {
            selectedId = pid;
          }
          drag = { pid, startX: e.clientX, startY: e.clientY, slid: false };
          try { el.setPointerCapture(e.pointerId); } catch (_) {}
        });

        el.addEventListener('pointermove', (e) => {
          if (!drag || drag.pid !== el.dataset.klPiece || drag.slid || won) return;
          const dx = e.clientX - drag.startX;
          const dy = e.clientY - drag.startY;
          const thresh = 22;
          if (Math.abs(dx) < thresh && Math.abs(dy) < thresh) return;
          drag.slid = true;
          if (Math.abs(dx) >= Math.abs(dy)) {
            trySlide(drag.pid, 0, dx > 0 ? 1 : -1, 1);
          } else {
            trySlide(drag.pid, dy > 0 ? 1 : -1, 0, 1);
          }
        });

        const endDrag = (e) => {
          if (!drag) return;
          const wasSlid = drag.slid;
          const pid = drag.pid;
          try { el.releasePointerCapture(e.pointerId); } catch (_) {}
          drag = null;
          if (!wasSlid) {
            selectedId = pid;
            render();
          }
        };
        el.addEventListener('pointerup', endDrag);
        el.addEventListener('pointercancel', endDrag);
      });

      root.querySelector('#mg-kl-up')?.addEventListener('click', () => trySlide(selectedId, -1, 0, 1));
      root.querySelector('#mg-kl-down')?.addEventListener('click', () => trySlide(selectedId, 1, 0, 1));
      root.querySelector('#mg-kl-left')?.addEventListener('click', () => trySlide(selectedId, 0, -1, 1));
      root.querySelector('#mg-kl-right')?.addEventListener('click', () => trySlide(selectedId, 0, 1, 1));

      root.querySelector('#mg-kl-hint')?.addEventListener('click', () => {
        const res = solveBfs(pieces, 80000);
        if (res.solved && res.firstMove) {
          hintMove = res.firstMove;
          selectedId = res.firstMove.pieceId;
          const stepTxtZh = res.firstMove.dist > 1 ? ` ${res.firstMove.dist} 格` : '';
          const stepTxtEn = res.firstMove.dist > 1 ? ` ${res.firstMove.dist} cells` : '';
          tipZh = `💡 最优解还需 ${res.moves} 步：先把黄色高亮块${res.firstMove.dir.zh}滑动${stepTxtZh}！`;
          tipEn = `💡 ${res.moves} move(s) to exit: slide the highlighted block ${res.firstMove.dir.en}${stepTxtEn}!`;
          ctx.onHint(tipZh, tipEn);
          render();
        } else {
          tipZh = '提示：当前局面步数较深，试试先悔棋几步或点“重置”重新打开通路！';
          tipEn = 'Tip: Deep branch—try Undo a couple moves or Reset to reopen a lane!';
          render();
        }
      });

      root.querySelector('#mg-kl-undo')?.addEventListener('click', () => {
        if (!history.length || won) return;
        pieces = history.pop();
        hintMove = null;
        tipZh = '已退回上一步！';
        tipEn = 'Reverted one move!';
        render();
      });

      root.querySelector('#mg-kl-reset')?.addEventListener('click', () => {
        pieces = clonePieces(puz.pieces);
        history = [];
        selectedId = 'hero';
        hintMove = null;
        won = false;
        tipZh = puz.tipZh;
        tipEn = puz.tipEn;
        render();
      });

      if (innerEl) innerEl.dataset.ready = '1';
    }

    render();

    return {
      destroy() {
        global.removeEventListener('keydown', onKeyDown, true);
        container.innerHTML = '';
      }
    };
  }

  if (MG && typeof MG.register === 'function') {
    MG.register('klotski-slide', {
      title: '华容道 · 空间推演',
      titleEn: 'Klotski · Spatial Sliding Puzzle',
      mount,
      _engine: {
        PUZZLES,
        LEVELS_30,
        canMove,
        movePiece,
        isWon,
        solveBfs
      }
    });
  }
})(window);
