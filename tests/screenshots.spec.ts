/**
 * 截图取证的看门人：把 docs/screenshots/INDEX.md 与磁盘、与 demo 常量对起来。
 *
 * 这两条用例存在的理由是上一单踩过的坑：交付正文里写「截图见 docs/screenshots/xxx.jpg」，
 * 而那个文件在整理目录时被改名或漏提交，平台侧核对时看不到图，AC 就只能挂着。
 * 所以把「索引里写的文件名必须真的存在」和「索引里写的 demo 取值必须是代码里认识的」变成断言，
 * 让 `npm run verify` 在推送之前就红掉。
 */
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { ALL_DEMO_VALUES, DEMO_DETAIL, DEMO_FAQ, isDetailDemo, isFaqDemo } from '../miniprogram/utils/demo';

const SHOT_DIR = resolve(__dirname, '..', 'docs', 'screenshots');
const INDEX_PATH = join(SHOT_DIR, 'INDEX.md');
const indexText = readFileSync(INDEX_PATH, 'utf8');

/** 索引表格里的图片文件名：形如 | ac2-search-highlight.jpg | ... | */
function indexedFiles(): string[] {
  const names: string[] = [];
  for (const line of indexText.split(/\r?\n/)) {
    const cells = line.split('|').map((cell) => cell.trim());
    for (const cell of cells) {
      // 只认「整个单元格就是一个文件名」，避免把正文里用顿号并列的多个文件名当成一个
      if (/^[A-Za-z0-9._-]+\.(jpg|jpeg|png)$/i.test(cell)) {
        names.push(cell);
      }
    }
  }
  return names;
}

/** 索引里出现的 demo 入口参数：`demo=<值>` */
function indexedDemoValues(): string[] {
  const values: string[] = [];
  const pattern = /demo=([a-z-]+)/g;
  let hit = pattern.exec(indexText);
  while (hit !== null) {
    values.push(hit[1]);
    hit = pattern.exec(indexText);
  }
  return values;
}

describe('截图索引与磁盘文件一致', () => {
  it('索引里列出的每一张图都真实存在且不是空文件', () => {
    const files = indexedFiles();
    expect(files.length).toBeGreaterThanOrEqual(12);
    for (const name of files) {
      const full = join(SHOT_DIR, name);
      expect(existsSync(full)).toBe(true);
      const size = statSync(full).size;
      // 一张正常的模拟器 JPEG 至少十几 KB，过小说明是截歪了的空图
      expect(size).toBeGreaterThan(8 * 1024);
    }
  });

  it('索引里引用的 demo 取值都在 utils/demo.ts 的常量里，且四个 AC 都有图可指', () => {
    const values = indexedDemoValues();
    expect(values.length).toBeGreaterThanOrEqual(6);
    for (const value of values) {
      expect(ALL_DEMO_VALUES.indexOf(value)).toBeGreaterThanOrEqual(0);
    }

    // 每个 AC 在索引里都有对应的行，且都有分项取证日志
    for (const ac of ['AC1', 'AC2', 'AC3', 'AC4']) {
      expect(indexText.indexOf(ac)).toBeGreaterThan(0);
    }

    // 三条 AC 用到的具体取值确实在集合里，且分属两个页面
    expect(isFaqDemo(DEMO_FAQ.SEARCH_HIT)).toBe(true);
    expect(isFaqDemo(DEMO_FAQ.SEARCH_EMPTY)).toBe(true);
    expect(isDetailDemo(DEMO_DETAIL.SUBMITTED)).toBe(true);
    expect(isFaqDemo(DEMO_DETAIL.SUBMITTED)).toBe(false);
    expect(isDetailDemo(DEMO_FAQ.SEARCH_HIT)).toBe(false);
    expect(indexText).toContain(DEMO_FAQ.SEARCH_HIT);
    expect(indexText).toContain(DEMO_FAQ.SEARCH_EMPTY);
    expect(indexText).toContain(DEMO_DETAIL.SUBMITTED);
  });
});
