"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createInitialState = createInitialState;
exports.toSuggestRows = toSuggestRows;
exports.createFaqLogic = createFaqLogic;
const debounce_1 = require("../../../utils/debounce");
const highlight_1 = require("../../../utils/highlight");
const paging_1 = require("../../../utils/paging");
function createInitialState(categories) {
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
function toSuggestRows(items, keyword) {
    return items.map((item) => ({
        id: item.id,
        question: item.question,
        segments: (0, highlight_1.splitHighlight)(item.question, keyword),
    }));
}
function createFaqLogic(deps, options = {}) {
    let state = createInitialState(deps.categories);
    let searchCount = 0;
    const listeners = [];
    const emit = () => {
        for (const listener of listeners) {
            listener(state);
        }
        return state;
    };
    const runSearch = (keyword) => {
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
    const scheduler = (0, debounce_1.debounce)(runSearch, options.wait ?? 400, options.timers);
    return {
        scheduler,
        getState: () => state,
        attach(listener) {
            listeners.push(listener);
        },
        searchCalls: () => searchCount,
        onInput(keyword) {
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
        selectCategory(categoryId) {
            state = { ...state, activeCategory: categoryId, listItems: [], page: 0, hasMore: true };
            emit();
            return deps.listByCategory(categoryId, 1).then((next) => {
                const merged = (0, paging_1.mergePage)({ items: [], page: 0, hasMore: true }, next);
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
            if (!(0, paging_1.shouldLoadMore)(gate)) {
                return Promise.resolve(state);
            }
            state = { ...state, loading: true };
            emit();
            const nextPage = state.page + 1;
            return deps.listByCategory(state.activeCategory, nextPage).then((next) => {
                const merged = (0, paging_1.mergePage)({ items: state.listItems, page: state.page, hasMore: state.hasMore }, next);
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
