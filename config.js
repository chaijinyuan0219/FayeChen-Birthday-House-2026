window.HOUSE_CONFIG = {
  // 【素材替换点】开头 you 不区分大小写，末尾英文句号可选，其余内容按原文匹配。
  spell: 'you can change the script anytime you want.',
  // 【素材替换点】图片路径；留空时使用程序生成纹理。建议使用 assets/ 内本地文件。
  textures: { wood: '', rug: '' },
  // 【素材替换点】黑胶名称、封面及网易云链接见 records-data.js。
  records: window.HOUSE_RECORDS || [],
  // 【素材替换点】胶卷标题、分组及B站播放地址见 films-data.js。
  films: window.HOUSE_FILMS || [],
  // 【素材替换点】开门、物件、吹蜡烛音效；留空使用轻量合成音
  sounds: { door: '', click: '', blow: '' },
  // 【素材替换点】近一年演出行程原文。未提供真实行程，不虚构演出。
  itinerary: '陈婧霏 · 近一年演出行程\n\n演出安排待补充。\n\n可按以下格式填写：\n日期 ｜ 城市 ｜ 场馆 ｜ 演出名称\n\n这里的文字可直接编辑；刷新后恢复 config.js 中的内容。'
};
