(function (game) {
  'use strict';

  // Story order is shared by the quest log, the radar and the four mentor trials.
  const maps = [
    {
      mapId: 'atlantis-world', title: '亚特兰蒂斯海沟', titleEn: 'Atlantis Trench',
      accentColor: '#64e7ef', spawnPos: { x: 0, z: 14.5 },
      mentors: [[-15, 1, 2.4], [15, 5, 3.2], [-3, -37, 2], [3, -2, 2]],
      herb: 'herb_moonwake', beds: [[-16, 5], [-13, -2], [-19, 3], [-9, 8], [12, 9], [4, -35]],
      patrols: [[-10, 15, 2], [13, 16, 3], [-17, -10, 4], [18, -9, 4],
        [-9, -20, 3], [9, -19, 3], [12, -32, 4], [-12, -31, 3]],
      bossId: 'boss_atlantis_echo', bossPos: [0, 2, 3],
      bossHint: ['白玉神门前', 'In front of the Jade Gate'],
      portal: [0, 5.5, -5], next: 'lava-crystal-world',
      locked: ['完成曙光终章后开启灵体远航', 'Finish Aurora’s epilogue to begin spirit travel'],
      ending: ['双岸星图', 'Chart of Two Banks',
        '两岸的钟声终于各自响完。小汐：“西岸说，橘子熟啦！”澜音将星图翻过来，三条线伸向地心。“请把这句问候带给阿尔法。”',
        'Both bells finish ringing. “The oranges are ripe!” says Xiaoxi. Lanyin turns the chart over. Three lines meet inside Earth. “Take our greeting to Alpha.”']
    },
    {
      mapId: 'lava-crystal-world', title: '熔岩晶洞', titleEn: 'Lava Crystal Cavern',
      accentColor: '#ffa367', spawnPos: { x: 0, z: 38.5 },
      mentors: [[1.63, 16.9, 1, 'sprite'], [-33, -12, 1, 'snail'], [27.4, 2, 3, 'newt'], [-4, -12, 4, 'bat']],
      herb: 'herb_emberheart', beds: [[25, -17], [31, -17], [28, -28], [23, 2], [-26, 7], [-2, 20]],
      patrols: [[-23, 5, 2], [-31, .4, 2], [-13, -4, 3], [25, -2, 3],
        [28, -10, 3], [21, -23, 2], [-4, -35, 6], [4, -36, 6]],
      bossId: 'boss_lava_warden', bossPos: [0, 6, -37],
      bossHint: ['黑曜王座台阶前', 'Steps of the Onyx Throne'],
      portal: [0, 6.1, -8], next: 'alpha-world',
      locked: ['解除亚特兰蒂斯双岸战械的反击命令', 'Silence the war engine in Atlantis first'],
      ending: ['晶皇通行印', 'Sovereign’s Pass',
        '双岸星图与晶皇通行印重叠，三道晶环对齐。第三拍后，门中浮现一片倒悬的绿叶。慢山说：“回来的时候，能告诉我风吹过脸是什么感觉吗？”',
        'The chart meets the seal. Three rings align and a green leaf appears upside down. “When you come back,” asks Slowhill, “tell me what wind feels like.”']
    },
    {
      mapId: 'alpha-world', title: '阿尔法星球', titleEn: 'Planet Alpha',
      accentColor: '#91ffd0', spawnPos: { x: -5, z: 33 },
      mentors: [[19, -10, 15], [-12, 8, 4], [-16, -22, 27], [3.4, -1, 32]],
      herb: 'herb_starbreath', beds: [[-16, 9, 4], [-11, 6, 4], [-18, 4, 4], [6, 15], [16, 23], [-20, -21, 27]],
      patrols: [[-22, 15], [26, 14], [-27, -12], [9, 6], [27, -18, 16],
        [-24, -23, 27], [11, -3, 28], [-10, -1, 29]],
      bossId: 'boss_alpha_starcrown', bossPos: [0, 32, -.7],
      bossHint: ['长老议会 · 世界树心', 'Council · Heartwood'],
      portal: [0, 35.3, -5], next: 'lava-crystal-world',
      locked: ['先通过地心晶皇的试炼', 'Pass the Crystal Sovereign’s trial first'],
      ending: ['森林的回信', 'The forest replies',
        '叶笛里传来铃果的声音：“东岸，你们的橘子是什么味道？”小汐捧着双手比画起来。曙光写道：“双方都说完了。”世界树上方亮起星际之门。带上风叶回矿镇找慢山，或循着风车的声音回家吧。',
        'Bellfruit asks, “What do your oranges taste like?” Xiaoxi cups her hands. “Both sides finished speaking,” writes Aurora. The Star Gate shines above the World Tree. Bring the wind to Slowhill or follow the windmills home.']
    }
  ];

  for (const map of maps) {
    const { mapId, bossId, bossPos, bossHint, mentors, beds, patrols } = map;
    const area = mapId.split('-')[0];
    const npcs = game.VoyageTrials[mapId].map((npc, i) => {
      const [x, z, fixedY, resident] = mentors[i];
      return { ...npc, x, z, fixedY, resident };
    });
    const clues = npcs.map(npc => npc.rewards.clue);
    for (const clue of clues) game.WORLD_CLUES[clue.id] = clue;
    const next = maps.find(entry => entry.mapId === map.next);
    game.WORLD_CONFIGS[mapId] = {
      ...map, pageFile: `${mapId}.html`, spawnSafeRadius: 4,
      npcs, clueIds: clues.map(clue => clue.id),
      nextPortalFile: `${map.next}.html`, nextPortalZh: next.title, nextPortalEn: next.titleEn,
      herbs: beds.map(([x, z, fixedY], i) => ({ id: `${area}_bed_${i}`, itemId: map.herb, x, z, fixedY })),
      beasts: patrols.map(([x, z, y], i) => ({
        instanceId: `${area}_patrol_${i + 1}`, beastId: `${area}_wild_${1 + i % 2}`,
        x, z, placement: y == null ? 'ground' : 'water', waterY: y,
        patrolRadius: area === 'lava' ? .86 : 2, speed: .52, aggroRadius: 2.2
      })),
      boss: {
        instanceId: bossId, beastId: bossId, requiresAllNpcs: true, requiresClues: true,
        x: bossPos[0], fixedY: bossPos[1], z: bossPos[2], patrolRadius: .6, aggroRadius: 2.5,
        locationHint: bossHint[0], locationHintEn: bossHint[1]
      }
    };
  }
})(window.GHIBLI_RPG);
