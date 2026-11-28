"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseHandoffEntry = parseHandoffEntry;
exports.parseButlerEntry = parseButlerEntry;
exports.optionsFromUrl = optionsFromUrl;
/**
 * 落地页（转人工 / 管家对话）对入口参数的解析，纯函数。
 *
 * 单独抽出来是为了让 AC4 能真的断言「参数正确」的最后一环：
 * 页面跳过去之后，桩页 onLoad 里能不能把原来那个搜索词原样取回来。
 * 只断言 navigateTo 收到的 url 是不够的——拼错一层编码同样会让 url 看起来「有 q」。
 */
const query_1 = require("./query");
function parseHandoffEntry(options) {
    const faqId = (0, query_1.readParam)(options, 'faq_id');
    const from = (0, query_1.readParam)(options, 'from');
    const query = (0, query_1.readParam)(options, 'q');
    let sourceText = '';
    if (faqId !== '') {
        sourceText = '来自 FAQ ' + faqId;
    }
    else if (from === 'faq_search') {
        sourceText = '来自 FAQ 搜索';
    }
    return { faqId, from, query, sourceText, hasContext: faqId !== '' || query !== '' };
}
function parseButlerEntry(options) {
    const query = (0, query_1.readParam)(options, 'q');
    return {
        query,
        opening: query === '' ? '你好，有什么可以帮你？' : '你想问的是「' + query + '」，我来帮你查一下。',
        hasQuery: query !== '',
    };
}
/**
 * 小程序把 url 上的 query 解析成 options 时就是做一次 decode；这里用同一套规则
 * （URLSearchParams 的解码行为与小程序一致：+ 按字面加号处理，%XX 按 UTF-8 解）反解，
 * 用来在单元测试里模拟「跳到桩页之后 options 长什么样」。
 */
function optionsFromUrl(url) {
    const at = url.indexOf('?');
    if (at < 0) {
        return {};
    }
    const out = {};
    for (const pair of url.slice(at + 1).split('&')) {
        if (pair === '') {
            continue;
        }
        const eq = pair.indexOf('=');
        const key = eq < 0 ? pair : pair.slice(0, eq);
        const value = eq < 0 ? '' : pair.slice(eq + 1);
        out[decodeURIComponent(key)] = decodeURIComponent(value);
    }
    return out;
}
