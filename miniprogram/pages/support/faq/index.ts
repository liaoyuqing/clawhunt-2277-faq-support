/**
 * FAQ 首页（pages/support/faq/index）：搜索联想、热门问题、分类浏览。
 *
 * 这一层刻意写得很薄：所有判定都在 logic.ts 与 utils/*.ts 里，这里只做三件事——
 *   1. 把生命周期（onLoad / onReachBottom）与交互（onInput / onCategoryTap）转发给逻辑层；
 *   2. 把逻辑层产出的 state 摊平成 WXML 能直接读的 data 字段；
 *   3. 调 wx.navigateTo 做跳转（url 一律由 utils/query.ts 的 buildUrl 生成）。
 */
import { listByCategory, listHot, searchFaq } from '../../../mocks/api';
import { FAQ_CATEGORIES } from '../../../mocks/faq-data';
import { DEMO_CATEGORY_ID, DEMO_EMPTY_KEYWORD, DEMO_FAQ, DEMO_HIT_KEYWORD } from '../../../utils/demo';
import { detailUrl, emptyButlerUrl, emptyHandoffUrl, readParam } from '../../../utils/query';
import type { FaqLogicState } from './logic';
import { createFaqLogic } from './logic';
import { suggestLimitText } from './text';

const logic = createFaqLogic({
  search: searchFaq,
  listHot,
  listByCategory,
  categories: FAQ_CATEGORIES,
});

interface PageData {
  keyword: string;
  suggestOpen: boolean;
  suggestRows: Array<{ id: string; question: string; segments: Array<{ text: string; hit: boolean }> }>;
  showEmpty: boolean;
  emptyTip: string;
  hotItems: Array<{ id: string; question: string }>;
  categories: Array<{ id: string; name: string; count: number }>;
  activeCategory: string;
  listItems: Array<{ id: string; question: string }>;
  hasMore: boolean;
  loading: boolean;
  suggestLimit: string;
  demo: string;
}

function toData(state: FaqLogicState, demo: string): PageData {
  return {
    keyword: state.keyword,
    // 有结果才展开下拉；无结果时切换到 showEmpty 区块
    suggestOpen: state.suggestOpen && !state.showEmpty && state.suggestRows.length > 0,
    suggestRows: state.suggestRows,
    showEmpty: state.suggestOpen && state.showEmpty,
    emptyTip: '没找到答案',
    hotItems: state.hotItems.map((item) => ({ id: item.id, question: item.question })),
    categories: state.categories.map((item) => ({ id: item.id, name: item.name, count: item.count })),
    activeCategory: state.activeCategory,
    listItems: state.listItems.map((item) => ({ id: item.id, question: item.question })),
    hasMore: state.hasMore,
    loading: state.loading,
    suggestLimit: suggestLimitText(),
    demo,
  };
}

Page<PageData, WechatMiniprogram.Page.CustomOption>({
  data: {
    keyword: '',
    suggestOpen: false,
    suggestRows: [],
    showEmpty: false,
    emptyTip: '没找到答案',
    hotItems: [],
    categories: [],
    activeCategory: '',
    listItems: [],
    hasMore: true,
    loading: false,
    suggestLimit: suggestLimitText(),
    demo: '',
  },

  onLoad(options: Record<string, unknown>) {
    const demo = readParam(options, 'demo');
    logic.attach((state) => {
      this.setData(toData(state, demo));
    });
    this.setData(toData(logic.getState(), demo));

    // 热门问题 + 首个分类的第一页：首次进页面就要有内容，不能等用户操作
    const boot = logic.loadHot().then(() => {
      const first = logic.getState().activeCategory;
      return first ? logic.selectCategory(first) : Promise.resolve(logic.getState());
    });

    if (demo === DEMO_FAQ.SEARCH_HIT || demo === DEMO_FAQ.SEARCH_EMPTY) {
      // 取证入口：预置关键词后照常走防抖调度器，画面由同一套逻辑算出
      const keyword = demo === DEMO_FAQ.SEARCH_HIT ? DEMO_HIT_KEYWORD : DEMO_EMPTY_KEYWORD;
      boot.then(() => {
        logic.onInput(keyword);
        logic.scheduler.flush();
      });
      return;
    }

    if (demo === DEMO_FAQ.CATEGORY_MORE) {
      // 第二页：该分类第一页 8 条，触底再取剩余 1 条，合并后共 9 条
      boot.then(() => logic.selectCategory(DEMO_CATEGORY_ID)).then(() => logic.onReachBottom());
      return;
    }

    if (demo === DEMO_FAQ.CATEGORY) {
      boot.then(() => logic.selectCategory(DEMO_CATEGORY_ID));
    }
  },

  onInput(event: WechatMiniprogram.CustomEvent<{ value: string }>) {
    logic.onInput(event.detail.value);
  },

  onClear() {
    logic.onClear();
  },

  onReachBottom() {
    logic.onReachBottom();
  },

  onHotTap(event: WechatMiniprogram.BaseEvent) {
    const id = String(event.currentTarget.dataset.id || '');
    if (id === '') {
      return;
    }
    wx.navigateTo({ url: detailUrl(id) });
  },

  /** 搜索联想组件上抛的选中事件 */
  onSuggestPick(event: WechatMiniprogram.CustomEvent<{ id: string }>) {
    const id = String(event.detail.id || '');
    logic.closeSuggest();
    if (id === '') {
      return;
    }
    wx.navigateTo({ url: detailUrl(id) });
  },

  onCategoryTap(event: WechatMiniprogram.BaseEvent) {
    const id = String(event.currentTarget.dataset.id || '');
    if (id === '') {
      return;
    }
    logic.selectCategory(id);
  },

  onListItemTap(event: WechatMiniprogram.BaseEvent) {
    const id = String(event.currentTarget.dataset.id || '');
    if (id === '') {
      return;
    }
    wx.navigateTo({ url: detailUrl(id) });
  },

  /** 无结果页两个出口：参数由 buildUrl 生成，页面不手拼 url */
  onEmptyHandoff() {
    wx.navigateTo({ url: emptyHandoffUrl(logic.getState().searchedKeyword) });
  },

  onEmptyButler() {
    wx.navigateTo({ url: emptyButlerUrl(logic.getState().searchedKeyword) });
  },
});
