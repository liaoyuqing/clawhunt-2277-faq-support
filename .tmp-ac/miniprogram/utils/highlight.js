"use strict";
/**
 * 关键词高亮的切分（AC2 的核心）。
 *
 * 只做「把一段文字按命中的关键词切成若干段、每段标记是否命中」这一件事，不拼 HTML 字符串：
 * 模板层用 <text class="{{item.hit ? 'kw-hit' : ''}}">{{item.text}}</text> 逐段渲染，
 * 因此不存在转义问题，也不会因为关键词里带标签字符而破坏结构。
 *
 * 关键词一律按**字面**匹配，不走正则，所以 ( ) [ ] * + ? . | \ 这些字符都不会被当成语法。
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeKeyword = normalizeKeyword;
exports.splitHighlight = splitHighlight;
exports.countHits = countHits;
exports.joinSegments = joinSegments;
/** 去首尾空白，并把内部连续空白压成一个半角空格 */
function normalizeKeyword(raw) {
    if (typeof raw !== 'string') {
        return '';
    }
    return raw.trim().replace(/\s+/g, ' ');
}
/**
 * 把 text 按 keyword 切段。规则：
 *   - keyword 为空（含 null / 空串 / 全空白）→ 整段一段、hit=false，不抛错；
 *   - text 为 null / 空串 → 返回空数组；
 *   - keyword 比 text 长 → 原样返回一段；
 *   - 大小写不敏感（vip 命中 VIP），但返回的仍是原文的大小写；
 *   - 每次出现都单独成段，全部命中。
 */
function splitHighlight(text, keyword) {
    if (typeof text !== 'string' || text === '') {
        return [];
    }
    const needle = normalizeKeyword(keyword);
    if (needle === '') {
        return [{ text, hit: false }];
    }
    const haystack = text.toLowerCase();
    const lowerNeedle = needle.toLowerCase();
    const segments = [];
    let cursor = 0;
    for (;;) {
        const found = haystack.indexOf(lowerNeedle, cursor);
        if (found < 0) {
            break;
        }
        if (found > cursor) {
            segments.push({ text: text.slice(cursor, found), hit: false });
        }
        segments.push({ text: text.slice(found, found + needle.length), hit: true });
        cursor = found + needle.length;
    }
    if (cursor < text.length) {
        segments.push({ text: text.slice(cursor), hit: false });
    }
    if (segments.length === 0) {
        return [{ text, hit: false }];
    }
    return segments;
}
/** 命中次数（截图与日志里用来说明「高亮了几处」） */
function countHits(segments) {
    return segments.filter((item) => item.hit).length;
}
/** 逐段的纯文本拼接，用来断言「切分不丢字符、不增字符」 */
function joinSegments(segments) {
    return segments.map((item) => item.text).join('');
}
