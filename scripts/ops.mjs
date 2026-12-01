// 工作台入口：npm run ops / ops:print 走这里，转发给 content-ops/dashboard/build.mjs。
// content-ops 是指向私有仓库 ../SecondBrain/content-ops 的符号链接，不进 git（见 .gitignore）。
// 新克隆没有它是正常的 —— 那时只打一句说明，正常退出。

import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const target = fileURLToPath(new URL('../content-ops/dashboard/build.mjs', import.meta.url));

if (!existsSync(target)) {
  console.log('工作台在私有仓库 SecondBrain 的 content-ops/ 里，站点里的 content-ops 是指向它的符号链接。当前克隆没有它，所以没有可汇总的东西。');
  process.exit(0);
}

// build.mjs 的真实路径在 SecondBrain，Node 会按真实路径定位它，所以站点根目录要显式传过去。
const run = spawnSync(process.execPath, [target, ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: { ...process.env, SITE_ROOT: root },
});
process.exit(run.status ?? 1);
