// 给自己加 500 金币和 100 经验（会自动升级）
GHIBLI_RPG.PlayerStore.addGoldXp(500, 100);

// 给背包加 5 株风铃草、1 个烈焰火球卷轴
GHIBLI_RPG.PlayerStore.addItem('herb_bell', 5);
GHIBLI_RPG.PlayerStore.addItem('flame_scroll', 1);

// 回满血和蓝
GHIBLI_RPG.PlayerStore.setHpMp(999, 999);