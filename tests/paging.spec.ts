import { describe, expect, it } from 'vitest';
import { isEmptyCategory, mergePage, shouldLoadMore } from '../miniprogram/utils/paging';
import type { FaqPage } from '../miniprogram/utils/paging';

interface Row {
  id: string;
  question: string;
}

function row(id: string): Row {
  return { id, question: '问题 ' + id };
}

function page(items: Row[], pageNo: number, hasMore: boolean): FaqPage<Row> {
  return { items, page: pageNo, hasMore };
}

describe('分类浏览的触底加载', () => {
  it('第一页 8 条 + 第二页 1 条：合并后 9 条，page=2，hasMore=false', () => {
    const first = page([row('a'), row('b'), row('c'), row('d'), row('e'), row('f'), row('g'), row('h')], 1, true);
    const merged = mergePage(first, page([row('i')], 2, false));
    expect(merged.items.length).toBe(9);
    expect(merged.page).toBe(2);
    expect(merged.hasMore).toBe(false);
    expect(merged.added).toBe(1);
    expect(merged.dropped).toBe(0);
  });

  it('两页出现重复 id 时只保留先出现的那一条（翻页抖动不渲染重复行）', () => {
    const first = page([row('a'), row('b'), row('c')], 1, true);
    const merged = mergePage(first, page([row('c'), row('d')], 2, false));
    expect(merged.items.map((item) => item.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(merged.dropped).toBe(1);
    expect(merged.added).toBe(1);
  });

  it('整页都是重复时不新增，但 page 与 hasMore 仍然前进', () => {
    const first = page([row('a'), row('b')], 1, true);
    const merged = mergePage(first, page([row('a'), row('b')], 2, false));
    expect(merged.items.length).toBe(2);
    expect(merged.added).toBe(0);
    expect(merged.dropped).toBe(2);
    expect(merged.page).toBe(2);
    expect(merged.hasMore).toBe(false);
  });

  it('hasMore=false 之后不再请求：shouldLoadMore 返回 false', () => {
    expect(shouldLoadMore({ loading: false, hasMore: true })).toBe(true);
    expect(shouldLoadMore({ loading: false, hasMore: false })).toBe(false);
  });

  it('加载中再触发不并发：loading=true 时 shouldLoadMore 返回 false', () => {
    expect(shouldLoadMore({ loading: true, hasMore: true })).toBe(false);
    expect(shouldLoadMore({ loading: true, hasMore: false })).toBe(false);
  });

  it('空分类判空', () => {
    expect(isEmptyCategory([])).toBe(true);
    expect(isEmptyCategory([row('a')])).toBe(false);
  });
});
