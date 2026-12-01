// 首页底纹用的枝条：构建时按种子长出来，输出成静态 SVG path，零客户端 JS。
// 画法学钢笔线描 / 植物版画 —— 主枝分段收细，叶子只勾轮廓加一根叶脉，
// 枝头偶尔一粒芽。同一个种子永远长成同一枝。

export interface Stroke { d: string; w: number }
export interface Sprig { strokes: Stroke[]; leaves: string[]; buds: { x: number; y: number; r: number }[] }

export interface SprigOptions {
  seed: number;
  /** 起点（viewBox 坐标） */
  x: number;
  y: number;
  /** 初始生长方向，度。0 = 向右，-90 = 向上 */
  angle: number;
  /** 第一段长度 */
  length: number;
  /** 根部线宽 */
  width?: number;
  /** 分叉层数 */
  depth?: number;
  /** 整体向一侧弯的趋势，度 / 段 */
  bend?: number;
}

function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const rad = (d: number) => (d * Math.PI) / 180;

export function growSprig(o: SprigOptions): Sprig {
  const rand = mulberry32(o.seed);
  const range = (a: number, b: number) => a + (b - a) * rand();
  const out: Sprig = { strokes: [], leaves: [], buds: [] };

  const leaf = (x: number, y: number, ang: number, size: number) => {
    // 柳叶形：两条二次曲线合成外轮廓，中间一根叶脉不到叶尖
    const l = size, w = size * range(0.22, 0.3);
    const c = Math.cos(rad(ang)), s = Math.sin(rad(ang));
    const p = (u: number, v: number) => `${r1(x + u * c - v * s)} ${r1(y + u * s + v * c)}`;
    out.leaves.push(
      `M${p(0, 0)}Q${p(l * 0.45, -w * 2)} ${p(l, 0)}Q${p(l * 0.5, w * 1.6)} ${p(0, 0)}` +
      `M${p(l * 0.08, 0)}Q${p(l * 0.5, -w * 0.15)} ${p(l * 0.82, 0)}`,
    );
  };

  const grow = (x: number, y: number, ang: number, len: number, w: number, depth: number) => {
    const segs = 3;
    for (let i = 0; i < segs; i++) {
      const a = ang + range(-9, 9) + (o.bend ?? 0);
      const l = len / segs;
      const nx = x + Math.cos(rad(a)) * l;
      const ny = y + Math.sin(rad(a)) * l;
      // 控制点往法线方向偏一点，线就不是直的
      const k = range(-0.22, 0.22) * l;
      const cx = (x + nx) / 2 - Math.sin(rad(a)) * k;
      const cy = (y + ny) / 2 + Math.cos(rad(a)) * k;
      const sw = Math.max(0.5, w * (1 - (i / segs) * 0.35));
      out.strokes.push({ d: `M${r1(x)} ${r1(y)}Q${r1(cx)} ${r1(cy)} ${r1(nx)} ${r1(ny)}`, w: r1(sw * 10) / 10 });

      // 沿途的叶子：交替在两侧，向前倾
      if (depth <= 1 && rand() < 0.5) {
        const side = (i % 2 ? 1 : -1) * (rand() < 0.85 ? 1 : -1);
        leaf(nx, ny, a + side * range(28, 58), len * range(0.32, 0.5));
      }
      x = nx; y = ny; ang = a;
      w = sw;
    }

    if (depth <= 0) {
      if (rand() < 0.6) leaf(x, y, ang + range(-12, 12), len * range(0.4, 0.55));
      else out.buds.push({ x: r1(x), y: r1(y), r: r1(range(1.6, 2.6)) });
      return;
    }

    // 主枝继续，侧枝从一边岔出去；偶尔两边都岔
    const spread = range(26, 44);
    const side = rand() < 0.5 ? 1 : -1;
    grow(x, y, ang - side * range(4, 12), len * range(0.72, 0.86), w * 0.78, depth - 1);
    grow(x, y, ang + side * spread, len * range(0.5, 0.68), w * 0.6, depth - 1 - (rand() < 0.35 ? 1 : 0));
    if (depth >= 3 && rand() < 0.3) {
      grow(x, y, ang - side * spread * 1.1, len * range(0.4, 0.55), w * 0.5, depth - 2);
    }
  };

  grow(o.x, o.y, o.angle, o.length, o.width ?? 2.4, o.depth ?? 4);
  return out;
}
