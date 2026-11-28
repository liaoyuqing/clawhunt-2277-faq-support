"use strict";
/**
 * 跳转参数拼接（AC4 的参数正确性）。
 *
 * 页面里不许手写 `'?q=' + keyword`：一旦搜索词带空格、& 、= 或 #，手拼出来的 url 会把参数截断，
 * 桩页 onLoad 里取回的就不是用户原本输入的那句话。所有跳转一律走 buildUrl。
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ROUTE = void 0;
exports.buildQuery = buildQuery;
exports.buildUrl = buildUrl;
exports.emptyHandoffUrl = emptyHandoffUrl;
exports.emptyButlerUrl = emptyButlerUrl;
exports.detailHandoffUrl = detailHandoffUrl;
exports.detailUrl = detailUrl;
exports.readParam = readParam;
/** 值一律做整体转义；undefined / null / 空串直接丢弃（不出现 q= 这样的空参数） */
function buildQuery(params) {
    const parts = [];
    for (const key of Object.keys(params)) {
        const value = params[key];
        if (value === undefined || value === null) {
            continue;
        }
        const text = String(value);
        if (text === '') {
            continue;
        }
        parts.push(encodeURIComponent(key) + '=' + encodeURIComponent(text));
    }
    return parts.join('&');
}
/** 绝对路由 + 参数；query 为空时不带问号 */
function buildUrl(path, params) {
    const query = buildQuery(params);
    if (query === '') {
        return path;
    }
    const joiner = path.indexOf('?') >= 0 ? '&' : '?';
    return path + joiner + query;
}
exports.ROUTE = {
    faq: '/pages/support/faq/index',
    faqDetail: '/pages/support/faq-detail/index',
    handoff: '/pages/support/handoff/index',
    butlerChat: '/pages/butler/chat/index',
    mine: '/pages/mine/index',
};
/** 无结果页两个出口的 url：转人工带来源与搜索词，问问管家只带搜索词 */
function emptyHandoffUrl(keyword) {
    return buildUrl(exports.ROUTE.handoff, { from: 'faq_search', q: keyword });
}
function emptyButlerUrl(keyword) {
    return buildUrl(exports.ROUTE.butlerChat, { q: keyword });
}
/** 详情页底部固定按钮：带上来源 FAQ 的 id */
function detailHandoffUrl(faqId) {
    return buildUrl(exports.ROUTE.handoff, { faq_id: faqId });
}
function detailUrl(faqId) {
    return buildUrl(exports.ROUTE.faqDetail, { id: faqId });
}
/** 真实入参的解析：只认字符串，缺失给空串 */
function readParam(options, key) {
    if (!options) {
        return '';
    }
    const raw = options[key];
    if (typeof raw === 'string') {
        return raw;
    }
    if (typeof raw === 'number') {
        return String(raw);
    }
    return '';
}
