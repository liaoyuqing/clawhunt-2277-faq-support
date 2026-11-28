import { describe, expect, it } from 'vitest';
import { countHits, joinSegments, normalizeKeyword, splitHighlight } from '../miniprogram/utils/highlight';

describe('AC2 关键词高亮切分', () => {
  it('单次命中：把「会员」切成 命中 + 剩余 两段', () => {
    const segments = splitHighlight('会员权益如何查看', '会员');
    expect(segments).toEqual([
      { text: '会员', hit: true },
      { text: '权益如何查看', hit: false },
    ]);
    expect(countHits(segments)).toBe(1);
    expect(joinSegments(segments)).toBe('会员权益如何查看');
  });

  it('多次出现时每一处都单独成段且全部命中', () => {
    const segments = splitHighlight('会员权益与会员活动', '会员');
    expect(countHits(segments)).toBe(2);
    expect(joinSegments(segments)).toBe('会员权益与会员活动');
    expect(segments.filter((s) => s.hit).map((s) => s.text)).toEqual(['会员', '会员']);
  });

  it('大小写不敏感：小写 vip 能命中大写 VIP，返回的仍是原文大小写', () => {
    const segments = splitHighlight('VIP 休息室与 vip 通道', 'vip');
    expect(countHits(segments)).toBe(2);
    expect(segments.filter((s) => s.hit).map((s) => s.text)).toEqual(['VIP', 'vip']);
    expect(joinSegments(segments)).toBe('VIP 休息室与 vip 通道');
  });

  it('关键词含正则特殊字符时按字面匹配且不抛错（10 个字符各测一次）', () => {
    const specials = ['(', ')', '[', ']', '*', '+', '?', '.', '|', '\\'];
    for (const ch of specials) {
      const text = '价格' + ch + '说明' + ch + '补充';
      const segments = splitHighlight(text, ch);
      expect(countHits(segments)).toBe(2);
      expect(joinSegments(segments)).toBe(text);
    }
  });

  it('关键词为空串：整段一段、hit 全为 false，不抛错', () => {
    const segments = splitHighlight('会员权益如何查看', '');
    expect(segments).toEqual([{ text: '会员权益如何查看', hit: false }]);
    expect(countHits(segments)).toBe(0);
  });

  it('关键词只有空白：按空关键词处理（normalizeKeyword 先压空）', () => {
    expect(normalizeKeyword('   ')).toBe('');
    expect(splitHighlight('会员权益如何查看', '   ')).toEqual([{ text: '会员权益如何查看', hit: false }]);
  });

  it('关键词比原文长：原样返回一段、不命中', () => {
    const segments = splitHighlight('会员', '会员权益如何查看');
    expect(segments).toEqual([{ text: '会员', hit: false }]);
  });

  it('原文为 null / 空串：返回空数组', () => {
    expect(splitHighlight('', '会员')).toEqual([]);
    expect(splitHighlight(null, '会员')).toEqual([]);
    expect(splitHighlight(undefined, '会员')).toEqual([]);
  });

  it('关键词为 null / undefined：整段不命中', () => {
    expect(splitHighlight('会员权益', null)).toEqual([{ text: '会员权益', hit: false }]);
    expect(splitHighlight('会员权益', undefined)).toEqual([{ text: '会员权益', hit: false }]);
  });

  it('全角半角混排不丢字符：切分前后逐字相等', () => {
    const text = 'ＶＩＰ会员（含全角括号）与 VIP 通道';
    const segments = splitHighlight(text, '会员');
    expect(joinSegments(segments)).toBe(text);
    expect(countHits(segments)).toBe(1);
  });

  it('关键词内部连续空白被压成一个空格：「会员   权益」能命中「会员 权益」', () => {
    expect(normalizeKeyword('  会员   权益  ')).toBe('会员 权益');
    const segments = splitHighlight('会员 权益怎么用', '会员   权益');
    expect(countHits(segments)).toBe(1);
    expect(segments[0]).toEqual({ text: '会员 权益', hit: true });
  });

  it('命中在开头与结尾时不多切出空段', () => {
    expect(splitHighlight('会员权益', '会员')).toEqual([
      { text: '会员', hit: true },
      { text: '权益', hit: false },
    ]);
    expect(splitHighlight('会员权益', '权益')).toEqual([
      { text: '会员', hit: false },
      { text: '权益', hit: true },
    ]);
    expect(splitHighlight('会员', '会员')).toEqual([{ text: '会员', hit: true }]);
  });

  it('切分不增字符：任意文本与关键词组合下拼接结果恒等于原文', () => {
    const cases: Array<[string, string]> = [
      ['会员权益如何查看', '会员'],
      ['如何对接其他会员企业', '企业'],
      ['发票抬头填错了能重开吗', '填错'],
      ['会议室免费时长怎么计算', '时长'],
      ['zzz不存在', '会员'],
    ];
    for (const pair of cases) {
      expect(joinSegments(splitHighlight(pair[0], pair[1]))).toBe(pair[0]);
    }
  });
});
