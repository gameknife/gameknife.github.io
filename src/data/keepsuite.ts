// 知系 · Keep Suite：三个各自有独立站点的桌面应用。首页「二 · 工具」与英文版共用这里。
// 口径取自各项目官网的 <meta description> 与 README，改动以那边为准。

export const keepSuite = {
  name: '知系 · Keep Suite',
  kit: 'https://github.com/gameknife/keep-suite-kit',
  apps: [
    {
      id: 'keepwise',
      zh: '知衡',
      en: 'KeepWise',
      role: '家庭财富账本',
      role_en: 'A private household wealth ledger',
      scope: '净资产 · 投资收益 · 日常收支 · 财务自由进度',
      platforms: '桌面 + Android',
      site: 'https://gameknife.github.io/KeepWise/',
      repo: 'https://github.com/gameknife/KeepWise',
    },
    {
      id: 'keeppace',
      zh: '知律',
      en: 'KeepPace',
      role: '健康手记',
      role_en: 'A quiet health journal fed by your fitness band',
      scope: '步数 · 睡眠 · 心率 · 跑步轨迹，从 Fitbit / Google Health 同步',
      platforms: '桌面 + Android',
      site: 'https://gameknife.github.io/KeepPace/',
      repo: 'https://github.com/gameknife/KeepPace',
    },
    {
      id: 'keepdesk',
      zh: '知序',
      en: 'KeepDesk',
      role: '每日桌面工作台',
      role_en: 'A one-screen daily dashboard for the desktop',
      scope: '项目进度 · 常用服务 · 自选行情 · 订阅资讯',
      platforms: '桌面',
      site: 'https://gameknife.github.io/KeepDesk/',
      repo: 'https://github.com/gameknife/KeepDesk',
    },
  ],
} as const;
