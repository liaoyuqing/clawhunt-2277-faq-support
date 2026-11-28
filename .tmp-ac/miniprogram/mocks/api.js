"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.feedbackCalls = exports.MOCK_LATENCY_MS = void 0;
exports.searchFaq = searchFaq;
exports.listHot = listHot;
exports.listByCategory = listByCategory;
exports.getFaq = getFaq;
exports.listRelated = listRelated;
exports.submitFeedback = submitFeedback;
/**
 * 接口层（全部 mock，无网络请求）。
 *
 * 页面只调这里，不直接读 mocks/faq-data。接真实后端时把每个函数体换成 wx.request 即可，
 * 函数签名与返回的 Promise 形状保持不变，页面与纯函数模块都不用改。
 *
 * 对接点（真实接口就挂在这五个函数上）：
 *   searchFaq       GET  /api/v1/faq/search?keyword=&limit=10
 *   listHot         GET  /api/v1/faq/hot
 *   listByCategory  GET  /api/v1/faq/list?category_id=&page=&page_size=
 *   getFaq          GET  /api/v1/faq/{id}
 *   submitFeedback  POST /api/v1/faq/{id}/feedback  { useful, reason }
 */
const faq_data_1 = require("../mocks/faq-data");
/** 请求延迟的模拟值：0 表示同步返回，单元测试里不需要等待 */
exports.MOCK_LATENCY_MS = 0;
/**
 * 搜索：按问题 + 答案做包含匹配（大小写不敏感），返回前 10 条。
 * 关键词为空时返回空数组（页面不该在空关键词时展示下拉）。
 */
function searchFaq(keyword) {
    const needle = keyword.trim().toLowerCase();
    if (needle === '') {
        return Promise.resolve({ keyword: '', items: [] });
    }
    // 命中的判定看「问题 + 答案」，但排序时问题命中优先：
    // 下拉每行展示的是问题标题，标题里没命中的行即使答案命中，看起来也会「为什么它在结果里」。
    const questionHits = [];
    const answerOnlyHits = [];
    for (const item of faq_data_1.FAQ_ITEMS) {
        if (item.question.toLowerCase().indexOf(needle) >= 0) {
            questionHits.push(item);
        }
        else if (item.answerHtml.toLowerCase().indexOf(needle) >= 0) {
            answerOnlyHits.push(item);
        }
    }
    const items = questionHits.concat(answerOnlyHits).slice(0, faq_data_1.SUGGEST_LIMIT);
    return Promise.resolve({ keyword, items });
}
/** 热门问题：固定 10 条 */
function listHot() {
    return Promise.resolve(faq_data_1.HOT_ITEMS.slice());
}
/** 分类浏览：按分类分页，page 从 1 开始 */
function listByCategory(categoryId, page) {
    const all = faq_data_1.FAQ_ITEMS.filter((item) => item.categoryId === categoryId);
    const start = (page - 1) * faq_data_1.PAGE_SIZE;
    const items = all.slice(start, start + faq_data_1.PAGE_SIZE);
    const hasMore = start + faq_data_1.PAGE_SIZE < all.length;
    return Promise.resolve({ items, page, hasMore });
}
/** 详情：取不到返回 null，页面据此显示「问题不存在」而不是白屏 */
function getFaq(id) {
    const hit = faq_data_1.FAQ_ITEMS.find((item) => item.id === id);
    return Promise.resolve(hit ?? null);
}
/** 相关问题：同分类下除自己以外的 3 条 */
function listRelated(faqId) {
    const target = faq_data_1.FAQ_ITEMS.find((item) => item.id === faqId);
    if (!target) {
        return Promise.resolve([]);
    }
    const sameCategory = faq_data_1.FAQ_ITEMS.filter((item) => item.categoryId === target.categoryId && item.id !== target.id);
    return Promise.resolve(sameCategory.slice(0, 3));
}
/** 每次反馈提交的调用次数，供测试断言「连点 3 次只发 1 次」 */
exports.feedbackCalls = {
    count: 0,
    reset() {
        exports.feedbackCalls.count = 0;
    },
};
/** 提交有用 / 没用反馈：mock 只记录调用次数，真实实现是 POST */
function submitFeedback(payload) {
    exports.feedbackCalls.count += 1;
    void payload;
    return Promise.resolve({ ok: true });
}
