主要升级内容

分辨率、MSAA 抗锯齿与画质档位开关

在 SCENE_CONFIG.qualityPresets 中新增三档画质：高清 (high，默认)、极清 (ultra)、均衡 (balanced)，并在右下角 HUD 新增 #btn-quality 按钮可随时切换：
高清 (默认)：上限 1.75x DPR、EffectComposer 开启 4x MSAA（samples: 4）与半浮点渲染目标、2048×2048 柔和阴影（每 2 帧更新）、Bloom 分辨率 0.5x。
极清：上限 2.0x DPR、4x MSAA、4096×4096 阴影（逐帧更新）、Bloom 0.6x。
均衡：上限 1.25x DPR、2x MSAA、2048×2048 阴影（每 4 帧更新）。
重写 installAdaptivePerfGovernor 为双向智能稳帧策略：预留 3.2s 加载缓冲期，仅在连续 2 个窗口（共 3s）低于 27 FPS 时渐进降档（最低保持 1.0x 或 0.85x 清晰度），且连续 3 个窗口 >= 38 FPS 时自动恢复画质。

角色细节清晰度、专属补光与「角色特写」机位

近距防裁剪与近景跟拍：将相机近裁剪面 near 从 0.5 降至 0.1，第三人称默认跟拍距离拉近至 4.4m（高度 +2.25m），controls.minDistance 在第三人称下设为 0.85，可直接滚轮放大看清角色五官与装备。
角色材质与局部三点补光：createGhibliThirdPersonController 新增 enhanceAvatarDetails()，自动为主角及穿戴装备开启阴影投射/接收、同步硬件最大各向异性过滤（maxAnisotropy 上限 16），并提高物理材质/金属装备的环境反射权重；新增随视角朝向自动对齐的柔和面部补光灯与轮廓光（avatarFillLight / avatarRimLight）。
角色特写预设：在右下角新增 角色特写 / Character Close-Up（data-preset="character"）按钮，一键拉近至主角正面 3/4 肖像机位（第一人称下则定位至最近向导 NPC）。

程序化 PMREM 环境反射与动态聚焦软阴影

在 createSkyAtmosphereComponent 中利用 THREE.PMREMGenerator 按当前天气氛围（夏日晴空 / 黄金暮光 / 清风晨雾）生成 scene.environment（environmentIntensity = 0.50），让角色眼部高光与金属道具呈现细腻光泽。
阴影类型从 PCFShadowMap 升级为 PCFSoftShadowMap，默认 2048×2048；新增 updateShadowFocus()，在第三人称近距浏览时将阴影范围收束至角色周围 ±44m（0.5m 网格对齐防边缘闪烁），大幅提升角色与周边建筑的阴影锐度。

NPC、人群、野兽与场景纹理全面精修

互动 RPG NPC（4 位）：从原本的圆锥+球体升级为带立体双眸与高光点、眉毛、腮红、微笑、分层披风、腰带铜扣、靴子以及专属帽饰/道具的吉卜力风人物（向导手提暖光灯笼、采药婆婆背草药篮、书生持书卷、工匠戴护目镜与扳手），并加入呼吸微动。
集市行人 / 茶座客人 / 垂钓者：通过 TextureFactory.getStylizedFaceTexture 绘制带神采眼睛、红晕与微笑的脸部贴图，提升头身几何分段并新增肩巾领圈层。
程序化贴图与自然细节：TextureFactory 的草地（1024×1024）、石砖/半木白墙/屋顶瓦片/木板/遮阳篷（512×512）、店铺招牌（768×256）、碎花簇（512×256）全部倍增分辨率并启用硬件各向异性过滤；同步提高地形分段（270）、河道网格（260×18）与三层水波着色器、Icosahedron detail-2 圆润树冠与草花数量，以及圆润胶囊体巡游野兽造型。
验证结果
浏览器实测（在最终 2 行统计修复前通过无头浏览器访问 http://localhost:8799/ghibli-valley.html）：
页面完整加载、#loading-screen 正常隐藏，控制台与 WebGL 错误均为 0（仅无后端时 /api/player 404 与 /api/presence 501 的常规静态提示）。
验证了默认全景视图、点击 Character Close-Up 后的主角正面特写（清晰可见眼睛高光、眉眼唇妆、发丝光泽、服饰纹样与手持武器，以及前景路人五官细节），并实测 #btn-quality 在 Quality: High → Quality: Ultra → Quality: Balanced 间切换均正常渲染无黑屏。
语法与静态检查（最终编辑 renderer.info.autoReset = false 与 renderer.info.reset() 统计修正后运行）：
提取 <script type="module">（347,725 字节）执行 node --check 通过，退出码 0，无语法错误。