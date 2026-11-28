import { describe, expect, it, vi } from 'vitest';
import { createFakeClock } from '../miniprogram/utils/debounce';
import { createFaqLogic } from '../miniprogram/pages/support/faq/logic';
import { FAQ_CATEGORIES, SUGGEST_LIMIT } from '../miniprogram/mocks/faq-data';
import * as api from '../miniprogram/mocks/api';
import { DEMO_CATEGORY_ID, DEMO_EMPTY_KEYWORD, DEMO_HIT_KEYWORD } from '../miniprogram/utils/demo';
import type { SearchOutcome } from '../miniprogram/mocks/types';

/** 用真实 mock api + 假计时器装配一份逻辑层，计数由 search 的包装函数统计 */
function build() {
  const clock = createFakeClock();
  const searchSpy = vi.fn((keyword: string): Promise<SearchOutcome> => api.searchFaq(keyword));
  const logic = createFaqLogic(
    {
      search: searchSpy,
      listHot: api.listHot,
      listByCategory: api.listByCategory,
      categories: FAQ_CATEGORIES,
    },
    { wait: 400, timers: clock },
  );
  return { clock, searchSpy, logic };
}

describe('AC1 首页：连续输入只在停止 400ms 后发出一次搜索请求', () => {
  it('连打 5 次（间隔 0/100/200/300ms）：399ms 时 0 次，400ms 时恰好 1 次且用最后一次的输入', async () => {
    const { clock, searchSpy, logic } = build();
    logic.onInput('会');
    clock.advance(100);
    logic.onInput('会员');
    clock.advance(100);
    logic.onInput('会员 ');
    clock.advance(100);
    logic.onInput('会员 权');
    clock.advance(100);
    logic.onInput('会员 权益');
    clock.advance(399);
    expect(searchSpy).toHaveBeenCalledTimes(0);
    expect(logic.searchCalls()).toBe(0);
    clock.advance(1);
    expect(searchSpy).toHaveBeenCalledTimes(1);
    expect(searchSpy).toHaveBeenCalledWith('会员 权益');
    expect(logic.searchCalls()).toBe(1);
    // 让 mock 返回的 Promise 结算，确认下拉结果用的是最后一次关键词
    await Promise.resolve();
    await Promise.resolve();
    const state = logic.getState();
    expect(state.searchedKeyword).toBe('会员 权益');
    expect(state.suggestRows.length).toBe(0);
  });

  it('打完字 200ms 后又打一个字：总计仍是 1 次，参数是最新值', () => {
    const { clock, searchSpy, logic } = build();
    logic.onInput('会员');
    clock.advance(200);
    logic.onInput('会员权');
    clock.advance(399);
    expect(searchSpy).toHaveBeenCalledTimes(0);
    clock.advance(1);
    expect(searchSpy).toHaveBeenCalledTimes(1);
    expect(searchSpy.mock.calls[0][0]).toBe('会员权');
  });

  it('清空输入后 cancel()：推进 10 秒也不发请求、下拉收起', () => {
    const { clock, searchSpy, logic } = build();
    logic.onInput('会员');
    logic.onInput('');
    clock.advance(10000);
    expect(searchSpy).toHaveBeenCalledTimes(0);
    const state = logic.getState();
    expect(state.suggestOpen).toBe(false);
    expect(state.suggestRows.length).toBe(0);
  });

  it('搜索无结果时把 showEmpty 置真（供 AC4 的两个出口）', async () => {
    const { clock, logic } = build();
    logic.onInput(DEMO_EMPTY_KEYWORD);
    clock.advance(400);
    await Promise.resolve();
    await Promise.resolve();
    const state = logic.getState();
    expect(state.searched).toBe(true);
    expect(state.searchedKeyword).toBe(DEMO_EMPTY_KEYWORD);
    expect(state.showEmpty).toBe(true);
    expect(state.suggestRows.length).toBe(0);
  });
});

describe('AC2 首页：搜索结果带高亮段', () => {
  it('搜「会员」：下拉最多 10 条，每条都带分段，命中段 hit=true', async () => {
    const { clock, logic } = build();
    logic.onInput(DEMO_HIT_KEYWORD);
    clock.advance(400);
    await Promise.resolve();
    await Promise.resolve();
    const state = logic.getState();
    expect(state.suggestRows.length).toBe(SUGGEST_LIMIT);
    // 问题标题命中关键词的行排在前面，且每一处命中都切成了独立的高亮段
    const questionHitRows = state.suggestRows.filter((row) => row.question.indexOf(DEMO_HIT_KEYWORD) >= 0);
    expect(questionHitRows.length).toBeGreaterThanOrEqual(8);
    for (const row of questionHitRows) {
      const hits = row.segments.filter((seg) => seg.hit);
      expect(hits.length).toBeGreaterThan(0);
      expect(hits.every((seg) => seg.text === DEMO_HIT_KEYWORD)).toBe(true);
      expect(row.segments.map((seg) => seg.text).join('')).toBe(row.question);
    }
    // 第一行必须是标题命中，截图里才有高亮可看
    expect(state.suggestRows[0].question.indexOf(DEMO_HIT_KEYWORD)).toBeGreaterThanOrEqual(0);
    for (const row of state.suggestRows) {
      expect(row.segments.map((seg) => seg.text).join('')).toBe(row.question);
    }
  });

  it('切分不影响问题原文：每一行的分段拼回去都等于原问题', async () => {
    const { clock, logic } = build();
    logic.onInput('时');
    clock.advance(400);
    await Promise.resolve();
    await Promise.resolve();
    for (const row of logic.getState().suggestRows) {
      expect(row.segments.map((seg) => seg.text).join('')).toBe(row.question);
    }
  });
});

describe('热门问题与分类浏览', () => {
  it('热门问题恰好 10 条（需求原文的数量）', async () => {
    const { logic } = build();
    await logic.loadHot();
    expect(logic.getState().hotItems.length).toBe(10);
  });

  it('分类共 6 个，每个都有条目数，总数 54 条', () => {
    const { logic } = build();
    const categories = logic.getState().categories;
    expect(categories.length).toBe(6);
    const total = categories.reduce((sum, c) => sum + c.count, 0);
    expect(total).toBe(54);
    expect(categories.map((c) => c.name)).toEqual(['账号与登录', '会员权益', '资源对接', '商机流转', '发票与结算', '小程序使用']);
  });

  it('切换分类拉第一页 8 条、hasMore=true；触底再取 1 条后合并 9 条、hasMore=false', async () => {
    const { logic } = build();
    await logic.selectCategory(DEMO_CATEGORY_ID);
    let state = logic.getState();
    expect(state.listItems.length).toBe(8);
    expect(state.page).toBe(1);
    expect(state.hasMore).toBe(true);
    await logic.onReachBottom();
    state = logic.getState();
    expect(state.listItems.length).toBe(9);
    expect(state.page).toBe(2);
    expect(state.hasMore).toBe(false);
    expect(new Set(state.listItems.map((i) => i.id)).size).toBe(9);
  });

  it('hasMore=false 之后触底不再发请求（listByCategory 调用次数不增加）', async () => {
    const clock = createFakeClock();
    const listSpy = vi.fn(api.listByCategory);
    const logic = createFaqLogic(
      { search: api.searchFaq, listHot: api.listHot, listByCategory: listSpy, categories: FAQ_CATEGORIES },
      { wait: 400, timers: clock },
    );
    await logic.selectCategory(DEMO_CATEGORY_ID);
    await logic.onReachBottom();
    const callsAfterSecondPage = listSpy.mock.calls.length;
    await logic.onReachBottom();
    await logic.onReachBottom();
    expect(listSpy.mock.calls.length).toBe(callsAfterSecondPage);
  });

  it('加载中再触发触底不并发（loading 期间不重复请求）', async () => {
    const clock = createFakeClock();
    let inFlight = 0;
    let maxInFlight = 0;
    const slow = vi.fn((categoryId: string, pageNo: number) => {
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      return api.listByCategory(categoryId, pageNo).then((result) => {
        inFlight -= 1;
        return result;
      });
    });
    const logic = createFaqLogic(
      { search: api.searchFaq, listHot: api.listHot, listByCategory: slow, categories: FAQ_CATEGORIES },
      { wait: 400, timers: clock },
    );
    await logic.selectCategory(DEMO_CATEGORY_ID);
    const first = logic.onReachBottom();
    // 同一轮里再触发两次：此时 loading=true，应当直接被挡掉
    logic.onReachBottom();
    logic.onReachBottom();
    await first;
    expect(maxInFlight).toBe(1);
  });
});

describe('demo 入口参数造出的状态与真实交互同源', () => {
  it('demo=search-hit 的预置关键词经同一套防抖与搜索逻辑，产出 10 条高亮结果', async () => {
    const { clock, logic } = build();
    logic.onInput(DEMO_HIT_KEYWORD);
    logic.scheduler.flush();
    await Promise.resolve();
    await Promise.resolve();
    expect(logic.searchCalls()).toBe(1);
    const state = logic.getState();
    expect(state.suggestOpen).toBe(true);
    expect(state.suggestRows.length).toBe(SUGGEST_LIMIT);
    expect(state.showEmpty).toBe(false);
    clock.advance(10000);
    expect(logic.searchCalls()).toBe(1);
  });

  it('demo=search-empty 的预置关键词产出空结果且 showEmpty=true', async () => {
    const { logic } = build();
    logic.onInput(DEMO_EMPTY_KEYWORD);
    logic.scheduler.flush();
    await Promise.resolve();
    await Promise.resolve();
    const state = logic.getState();
    expect(state.suggestRows.length).toBe(0);
    expect(state.showEmpty).toBe(true);
  });

  it('demo=category-more 走的是 selectCategory + onReachBottom，合并后 9 条', async () => {
    const { logic } = build();
    await logic.selectCategory(DEMO_CATEGORY_ID);
    await logic.onReachBottom();
    const state = logic.getState();
    expect(state.listItems.length).toBe(9);
    expect(state.hasMore).toBe(false);
    expect(state.listItems.map((i) => i.id).length).toBe(new Set(state.listItems.map((i) => i.id)).size);
  });
});
