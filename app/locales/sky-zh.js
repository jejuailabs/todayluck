// The map of today's people: abilities, grains (score steps) and interface strings.
export default {
  stats: ['开局运', '魅力运', '财运', '专注运', '直觉运'], tiers: ['微波', '浪波', '银波', '金波', '星波'], dirs: ['北', '东北', '东', '东南', '南', '西南', '西', '西北'],
  ui: {
    skyTitle: '今日气场地图', skyLead: '以我为中心，展开今天抽过的人的幸运能力值。', skyNear: '我周围的今天', skyTop: '今日高分', skyMore: '查看更多', skyCount: '今天 {n} 人',
    skyEmpty: '今天的地图上还没有人。要成为第一个吗？', skyAlone: '现在只有我。邀请朋友，地图就会热闹起来。', skyFail: '地图没有加载成功，请稍后再打开。',
    fillTitle: '填满今天', fillLead: '灰色的是还没试过的运势。点一下就能开始，完成后会显示在这里。', fillAll: '今天的都填满了！', fillTry: '试一试', fillBack: '回到地图看看',
    myLuck: '我今天的能力值', luckWait: '抽出今天的我，就能得到幸运能力值和专属符号。', luckPlay: '每完成一个小游戏加 1 分。', point: '{n} 分', myRank: '{m} 人中第 {n} 位', signHow: '符号怎么看',
    signA: ['外圈', '分数的阶段。依次为微波、浪波、银波、金波、星波，星波是金色的。'], signB: ['四个点', '从右上方顺时针依次是 E/I、N/S、F/T、P/J。实心是前一个字母，空心是后一个字母。'], signC: ['中间的星', '从上方顺时针依次是开局、魅力、财、专注、直觉。伸得越长，今天越强。'], signD: ['中央的珠子', '今天最强能力的五行颜色。'],
    here: '同一个地方', hereWide: '同一地区', away: '{d}方约 {n} 公里', placeSet: '选择我的地区', placeNeed: '选择地区后会显示方向和距离。', placeNow: '我的地区：{x}', placeChange: '更改', placeArea: '省份 / 国家', placeTown: '地区', placeWhole: '{x}（只显示大范围）',
    shareOn: '在地图上显示我', shareNote: '别人能看到：你选的地区、今天的气场、五行和符号、能力值、分数，以及“{x}”这样的别名。不会显示名字和准确位置，也不使用设备定位。每天抽取后自动更新，随时可以关闭。', shareLogin: '登录后会出现在地图上。', shareWait: '抽出今天的我后会出现在地图上。', shareLive: '正在地图上显示', shareOff: '我没有显示在地图上。', placeClear: '清除地区', placeSaved: '地区已保存。',
    tabMap: '地图', tabPlace: '按地区', tabType: '按类型', tabScore: '按分数', people: '{n} 人', average: '平均 {n} 分', mapNear: '我周围', mapAll: '全部', zoomIn: '放大', zoomOut: '缩小', mapNote: '标记在所选地区的中心，不是本人的位置。', meHere: '我', versus: '和我比较能力值', moreN: '再看 {n} 人', skyFun: '幸运能力值仅供娱乐。',
    skyPrivacy: '只有当你开启在“今日气场地图”上显示时，我们才会保存你自己选择的地区、今天的气场、能力值、分数和别名，并展示给其他用户。不使用设备定位（GPS）。关闭或删除账号后，保存的内容会立即删除，并在 20 分钟内从地图上消失。',
  },
};
