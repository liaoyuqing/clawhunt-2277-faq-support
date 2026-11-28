/**
 * FAQ 首页的页面逻辑（纯逻辑，不依赖 Page() 全局、不依赖 wx）。
 *
 * 页面（index.ts）只做三件事：把 onLoad / onInput / onReachBottom 转发进来、
 * 把逻辑产出的 state 转成 WXML 能读的 data、调用 wx.navigateTo。
 * 这样 AC1（防抖只发一次）、AC2（高亮切分）、分类触底加载都能在 vitest 里直接驱动，
 * 不需要模拟器。
 */
import type { FaqCategory, FaqItem, SearchOutcome } from '../../../mocks/types';
import { debounce } from '../../../utils/debounce';
import type { Debounced, Timers } from '../../../utils/debounce';
import { splitHighlight } from '../../../utils/highlight';
import type { Segment } from '../../../utils/highlight';
import { mergePage, shouldLoadMore } from '../../../utils/paging';
import type { FaqPage } from '../../../utils/paging';

export interface SuggestRow {
  id: string;
  question: string;
  /** 问题标题按关键词切好的段，模板逐段渲染，命中段加 kw-hit */
  segments: Segment[];
}

export interface FaqLogicState {
  /** 输入框当前值（每次按键都变） */
  keyword: string;
  /** 下拉是否展开 */
  suggestOpen: boolean;
  suggestRows: SuggestRow[];
  /** 已生效的搜索词（发出请求时用的那次输入） */
  searchedKeyword: string;
  /** 搜索无结果 */
  showEmpty: boolean;
  /** 是否已发生过一次搜索（用于区分「还没搜」与「搜了没结果」） */
  searched: boolean;
  hotItems: FaqItem[];
  categories: FaqCategory[];
  activeCategory: string;
  listItems: FaqItem[];
  page: number;
  hasMore: boolean;
  loading: boolean;
}

export interface FaqLogicDeps {
  search: (keyword: string) => Promise<SearchOutcome>;
  listHot: () => Promise<FaqItem[]>;
  listByCategory: (categoryId: string, page: number) => Promise<FaqPage<FaqItem>>;
  categories: FaqCategory[];
}

export interface FaqLogicOptions {
  /** 防抖等待，默认 400ms（验收标准写死 400ms，页面不传则用它） */
  wait?: number;
  timers?: Timers;
}

export function createInitialState(categories: FaqCategory[]): FaqLogicState {
  return {
    keyword: '',
    suggestOpen: false,
    suggestRows: [],
    searchedKeyword: '',
    showEmpty: false,
    searched: false,
    hotItems: [],
    categories,
    activeCategory: categories.length > 0 ? categories[0].id : '',
    listItems: [],
    page: 0,
    hasMore: true,
    loading: false,
  };
}

export function toSuggestRows(items: FaqItem[], keyword: string): SuggestRow[] {
  return items.map((item) => ({
    id: item.id,
    question: item.question,
    segments: splitHighlight(item.question, keyword),
  }));
}

export interface FaqLogic {
  getState(): FaqLogicState;
  /** 订阅状态变化（页面在这里 setData） */
  attach(listener: (state: FaqLogicState) => void): void;
  /** 输入框每次变化都调它；真正的请求由防抖调度器决定何时发 */
  onInput(keyword: string): void;
  /** 输入框清空：取消挂起的请求并收起下拉 */
  onClear(): void;
  /** 点下拉条目：收起下拉 */
  closeSuggest(): void;
  /** 首次进页面：拉热门问题 */
  loadHot(): Promise<FaqLogicState>;
  /** 切分类：重置分页并拉第一页 */
  selectCategory(categoryId: string): Promise<FaqLogicState>;
  /** 触底：加载中不并发、没有下一页不再请求 */
  onReachBottom(): Promise<FaqLogicState>;
  /** 防抖调度器的直通引用（测试用来断言 pending / flush） */
  scheduler: Debounced<[string]>;
  /** 实际发出的搜索请求次数（AC1 的数字来源） */
  searchCalls(): number;
}

export function createFaqLogic(deps: FaqLogicDeps, options: FaqLogicOptions = {}): FaqLogic {
  let state = createInitialState(deps.categories);
  let searchCount = 0;
  const listeners: Array<(s: FaqLogicState) => void> = [];

  const emit = (): FaqLogicState => {
    for (const listener of listeners) {
      listener(state);
    }
    return state;
  };

  const runSearch = (keyword: string): void => {
    searchCount += 1;
    deps.search(keyword).then((outcome) => {
      state = {
        ...state,
        searched: true,
        searchedKeyword: outcome.keyword,
        suggestRows: toSuggestRows(outcome.items, outcome.keyword),
        suggestOpen: true,
        showEmpty: outcome.items.length === 0,
      };
      emit();
    });
  };

  const scheduler = debounce(runSearch, options.wait ?? 400, options.timers);

  return {
    scheduler,
    getState: () => state,
    attach(listener) {
      listeners.push(listener);
    },
    searchCalls: () => searchCount,

    onInput(keyword: string) {
      state = { ...state, keyword, searched: keyword.trim() === '' ? false : state.searched };
      emit();
      if (keyword.trim() === '') {
        // 清空输入立刻收起下拉并取消挂起的请求，避免「清空后 400ms 又弹出来」
        scheduler.cancel();
        state = { ...state, suggestOpen: false, suggestRows: [], showEmpty: false, searched: false };
        emit();
        return;
      }
      scheduler(keyword);
    },

    onClear() {
      scheduler.cancel();
      state = { ...state, keyword: '', suggestOpen: false, suggestRows: [], showEmpty: false, searched: false };
      emit();
    },

    closeSuggest() {
      state = { ...state, suggestOpen: false };
      emit();
    },

    loadHot() {
      return deps.listHot().then((items) => {
        state = { ...state, hotItems: items };
        return emit();
      });
    },

    selectCategory(categoryId: string) {
      state = { ...state, activeCategory: categoryId, listItems: [], page: 0, hasMore: true };
      emit();
      return deps.listByCategory(categoryId, 1).then((next) => {
        const merged = mergePage<FaqItem>({ items: [], page: 0, hasMore: true }, next);
        state = {
          ...state,
          listItems: merged.items,
          page: merged.page,
          hasMore: merged.hasMore,
          loading: false,
        };
        return emit();
      });
    },

    onReachBottom() {
      const gate = { loading: state.loading, hasMore: state.hasMore };
      if (!shouldLoadMore(gate)) {
        return Promise.resolve(state);
      }
      state = { ...state, loading: true };
      emit();
      const nextPage = state.page + 1;
      return deps.listByCategory(state.activeCategory, nextPage).then((next) => {
        const merged = mergePage<FaqItem>({ items: state.listItems, page: state.page, hasMore: state.hasMore }, next);
        state = {
          ...state,
          listItems: merged.items,
          page: merged.page,
          hasMore: merged.hasMore,
          loading: false,
        };
        return emit();
      });
    },
  };
}
