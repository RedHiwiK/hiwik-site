/**
 * 零依赖 QR Code（ISO/IEC 18004）SVG 生成器。
 * 仅在 Astro 构建期运行，用于把 App Store 链接编码为内联矢量二维码。
 * 支持 Version 1–10（Byte 模式，纠错等级 M / 15%），足以覆盖各类 App Store URL。
 */

interface VersionSpec {
  version: number;
  ecPerBlock: number;
  /** 每组的 [块数, 每块数据码字数] */
  groups: readonly (readonly [number, number])[];
  align: readonly number[];
}

// ISO/IEC 18004 Table 9（纠错等级 M）与 Annex E（校正图形坐标）
const SPECS_M: readonly VersionSpec[] = [
  { version: 1, ecPerBlock: 10, groups: [[1, 16]], align: [] },
  { version: 2, ecPerBlock: 16, groups: [[1, 28]], align: [6, 18] },
  { version: 3, ecPerBlock: 26, groups: [[1, 44]], align: [6, 22] },
  { version: 4, ecPerBlock: 18, groups: [[2, 32]], align: [6, 26] },
  { version: 5, ecPerBlock: 24, groups: [[2, 43]], align: [6, 30] },
  { version: 6, ecPerBlock: 16, groups: [[4, 27]], align: [6, 34] },
  { version: 7, ecPerBlock: 18, groups: [[4, 31]], align: [6, 22, 38] },
  { version: 8, ecPerBlock: 22, groups: [[2, 38], [2, 39]], align: [6, 24, 42] },
  { version: 9, ecPerBlock: 22, groups: [[3, 36], [2, 37]], align: [6, 26, 46] },
  { version: 10, ecPerBlock: 26, groups: [[4, 43], [1, 44]], align: [6, 28, 50] },
];

// GF(256) 指数/对数表（本原多项式 x^8 + x^4 + x^3 + x^2 + 1 = 0x11d）
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
{
  let v = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = v;
    GF_LOG[v] = i;
    v = v & 0x80 ? ((v << 1) ^ 0x11d) & 0xff : (v << 1) & 0xff;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
}

function gfMul(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGenerator(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: Uint8Array, ecLen: number): Uint8Array {
  const gen = rsGenerator(ecLen);
  const rem = new Uint8Array(ecLen);
  for (const byte of data) {
    const factor = byte ^ rem[0];
    rem.copyWithin(0, 1);
    rem[ecLen - 1] = 0;
    if (factor !== 0) {
      for (let i = 0; i < ecLen; i++) {
        rem[i] ^= gfMul(gen[i + 1], factor);
      }
    }
  }
  return rem;
}

function totalDataCodewords(spec: VersionSpec): number {
  return spec.groups.reduce((sum, [count, size]) => sum + count * size, 0);
}

function chooseSpec(byteLength: number): VersionSpec {
  for (const spec of SPECS_M) {
    const countBits = spec.version <= 9 ? 8 : 16;
    const capacityBits = totalDataCodewords(spec) * 8;
    if (4 + countBits + byteLength * 8 <= capacityBits) return spec;
  }
  throw new Error(`QR payload too long (${byteLength} bytes, max supported is Version 10-M)`);
}

function encodeData(bytes: Uint8Array, spec: VersionSpec): Uint8Array {
  const totalBytes = totalDataCodewords(spec);
  const totalBits = totalBytes * 8;
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  // Byte 模式指示符 (0100) + 字符计数 + 数据字节
  pushBits(0b0100, 4);
  pushBits(bytes.length, spec.version <= 9 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);

  // 终止符（最多 4 个 0）与字节对齐补 0
  const termLen = Math.min(4, totalBits - bits.length);
  for (let i = 0; i < termLen; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const out = new Uint8Array(totalBytes);
  for (let i = 0; i < bits.length / 8; i++) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
    out[i] = b;
  }

  // 交替填充码字 0xEC、0x11
  let idx = bits.length / 8;
  let padToggle = 0;
  while (idx < totalBytes) {
    out[idx++] = padToggle === 0 ? 0xec : 0x11;
    padToggle ^= 1;
  }
  return out;
}

function interleaveCodewords(data: Uint8Array, spec: VersionSpec): Uint8Array {
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;
  let maxDataLen = 0;

  for (const [count, len] of spec.groups) {
    maxDataLen = Math.max(maxDataLen, len);
    for (let i = 0; i < count; i++) {
      const slice = data.subarray(offset, offset + len);
      offset += len;
      dataBlocks.push(slice);
      ecBlocks.push(rsRemainder(slice, spec.ecPerBlock));
    }
  }

  const result: number[] = [];
  for (let i = 0; i < maxDataLen; i++) {
    for (const block of dataBlocks) {
      if (i < block.length) result.push(block[i]);
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (const block of ecBlocks) result.push(block[i]);
  }
  return new Uint8Array(result);
}

const MASKS: readonly ((r: number, c: number) => boolean)[] = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function formatBitsM(mask: number): number {
  // ECC Level M 的 2-bit 编码为 00
  const data = mask & 0b111;
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((rem >>> i) & 1) rem ^= 0x537 << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function versionBits(version: number): number {
  let rem = version << 12;
  for (let i = 17; i >= 12; i--) {
    if ((rem >>> i) & 1) rem ^= 0x1f25 << (i - 12);
  }
  return (version << 12) | rem;
}

function buildMatrix(spec: VersionSpec, codewords: Uint8Array): boolean[][] {
  const size = spec.version * 4 + 17;
  const modules = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const isFunc = Array.from({ length: size }, () => Array<boolean>(size).fill(false));

  const setFunc = (r: number, c: number, dark: boolean) => {
    modules[r][c] = dark;
    isFunc[r][c] = true;
  };

  // 三个定位图形（Finder Pattern）及其 1 模块分隔白边
  const drawFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunc(r, c, inOuter && (onBorder || inCore));
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // 时序图形（Timing Pattern）
  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  // 校正图形（Alignment Pattern）
  for (const r of spec.align) {
    for (const c of spec.align) {
      if (isFunc[r][c]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFunc(r + dr, c + dc, dist !== 1);
        }
      }
    }
  }

  // 预留格式信息区域与固定暗模块
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      setFunc(8, i, false);
      setFunc(i, 8, false);
    }
  }
  for (let i = size - 8; i < size; i++) {
    setFunc(8, i, false);
    setFunc(i, 8, false);
  }
  setFunc(size - 8, 8, true);

  // Version >= 7 写入 18-bit 版本信息
  if (spec.version >= 7) {
    const bits = versionBits(spec.version);
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) === 1;
      const r = Math.floor(i / 3);
      const c = size - 11 + (i % 3);
      setFunc(r, c, dark);
      setFunc(c, r, dark);
    }
  }

  // 按蛇形顺序填入数据与纠错码字
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    const upward = ((right + 1) & 2) === 0;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = right - dx;
        if (isFunc[r][c]) continue;
        let dark = false;
        if (bitIdx < totalBits) {
          dark = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
        }
        modules[r][c] = dark;
        bitIdx++;
      }
    }
  }

  // 评估 8 种掩码并挑选罚分最低者
  let bestMask = 0;
  let bestScore = Infinity;
  let bestGrid = modules;

  for (let m = 0; m < 8; m++) {
    const grid = modules.map((row) => row.slice());
    const fn = MASKS[m];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunc[r][c] && fn(r, c)) grid[r][c] = !grid[r][c];
      }
    }
    writeFormat(grid, m);
    const score = penaltyScore(grid);
    if (score < bestScore) {
      bestScore = score;
      bestMask = m;
      bestGrid = grid;
    }
  }
  void bestMask;
  return bestGrid;
}

function writeFormat(grid: boolean[][], mask: number): void {
  const size = grid.length;
  const bits = formatBitsM(mask);
  const bit = (i: number) => ((bits >>> i) & 1) === 1;

  // 第一份（左上）
  for (let i = 0; i < 6; i++) grid[8][i] = bit(14 - i);
  grid[8][7] = bit(8);
  grid[8][8] = bit(7);
  grid[7][8] = bit(6);
  for (let i = 0; i < 6; i++) grid[5 - i][8] = bit(5 - i);

  // 第二份（左下 + 右上）
  for (let i = 0; i < 7; i++) grid[size - 1 - i][8] = bit(14 - i);
  for (let i = 0; i < 8; i++) grid[8][size - 8 + i] = bit(7 - i);
}

function penaltyScore(grid: boolean[][]): number {
  const n = grid.length;
  let score = 0;

  // 规则 1：同行/同列连续 5 个及以上同色模块
  for (let i = 0; i < n; i++) {
    let runH = 1;
    let runV = 1;
    for (let j = 1; j < n; j++) {
      if (grid[i][j] === grid[i][j - 1]) {
        runH++;
        if (runH === 5) score += 3;
        else if (runH > 5) score += 1;
      } else {
        runH = 1;
      }
      if (grid[j][i] === grid[j - 1][i]) {
        runV++;
        if (runV === 5) score += 3;
        else if (runV > 5) score += 1;
      } else {
        runV = 1;
      }
    }
  }

  // 规则 2：2×2 同色块
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = grid[r][c];
      if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) score += 3;
    }
  }

  // 规则 3：类似定位图形的 1:1:3:1:1 序列
  const checkLine = (get: (k: number) => boolean) => {
    for (let k = 0; k <= n - 11; k++) {
      const a = get(k) && !get(k + 1) && get(k + 2) && get(k + 3) && get(k + 4) && !get(k + 5) && get(k + 6)
        && !get(k + 7) && !get(k + 8) && !get(k + 9) && !get(k + 10);
      const b = !get(k) && !get(k + 1) && !get(k + 2) && !get(k + 3) && get(k + 4) && !get(k + 5) && get(k + 6)
        && get(k + 7) && get(k + 8) && !get(k + 9) && get(k + 10);
      if (a || b) score += 40;
    }
  };
  for (let i = 0; i < n; i++) {
    checkLine((k) => grid[i][k]);
    checkLine((k) => grid[k][i]);
  }

  // 规则 4：暗模块占比偏离 50%
  let dark = 0;
  for (const row of grid) for (const cell of row) if (cell) dark++;
  const ratio = Math.abs((dark * 100) / (n * n) - 50);
  score += Math.floor(ratio / 5) * 10;

  return score;
}

/**
 * 将文本编码为内联 SVG 二维码。
 * 默认包含 2 模块静区，配合外层白底容器可保证各种光线与深浅色模式下的高识别率。
 */
export function qrSvg(text: string, margin = 2): string {
  const bytes = new TextEncoder().encode(text);
  const spec = chooseSpec(bytes.length);
  const data = encodeData(bytes, spec);
  const codewords = interleaveCodewords(data, spec);
  const grid = buildMatrix(spec, codewords);

  const n = grid.length;
  const viewSize = n + margin * 2;
  const parts: string[] = [];

  // 同行连续暗模块合并为一条水平子路径，减小 SVG 体积并避免子像素缝隙
  for (let r = 0; r < n; r++) {
    let c = 0;
    while (c < n) {
      if (!grid[r][c]) {
        c++;
        continue;
      }
      const start = c;
      while (c < n && grid[r][c]) c++;
      parts.push(`M${start + margin} ${r + margin}h${c - start}v1h-${c - start}z`);
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewSize} ${viewSize}" shape-rendering="crispEdges" role="img" aria-hidden="true"><rect width="${viewSize}" height="${viewSize}" fill="var(--qr-bg)"/><path d="${parts.join('')}" fill="var(--qr-fg)"/></svg>`;
}
