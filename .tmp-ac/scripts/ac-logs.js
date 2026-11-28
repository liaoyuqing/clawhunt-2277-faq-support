"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * AC 取证的探针脚本：在 Node 里直接跑逻辑模块，把机器可读的过程行打到 stdout。
 *
 * 这些行不是手写的结论，是函数真实返回值的序列化，落进 docs/checks/*.log。
 * 编译方式见 README：tsc 到临时目录后 node 执行，避免在仓库里引第三方运行器。
 */
const debounce_1 = require("../miniprogram/utils/debounce");
const highlight_1 = require("../miniprogram/utils/highlight");
const faq_data_1 = require("../miniprogram/mocks/faq-data");
const feedback_1 = require("../miniprogram/utils/feedback");
const query_1 = require("../miniprogram/utils/query");
const entry_1 = require("../miniprogram/utils/entry");
const logic_1 = require("../miniprogram/pages/support/faq/logic");
const logic_2 = require("../miniprogram/pages/support/faq-detail/logic");
const api_1 = require("../miniprogram/mocks/api");
const line = (s) => {
    process.stdout.write(s + '\n');
};
// ---------- AC1 ----------
async function ac1() {
    const clock = (0, debounce_1.createFakeClock)();
    const events = [];
    const calls = [];
    const search = (kw) => {
        calls.push(kw);
    };
    const scheduler = (0, debounce_1.debounce)(search, 400, clock);
    const seq = [0, 100, 200, 300, 400];
    const keys = ['会', '会员', '会员 ', '会员 权', '会员 权益'];
    seq.forEach((at, i) => {
        clock.advance(at - (i === 0 ? 0 : seq[i - 1]));
        scheduler(keys[i]);
        events.push('i' + (i + 1) + '@' + at);
    });
    // 当前 t=400，最后一次输入也在 t=400，窗口在 t=800 关闭
    line('AC1 events=[' + events.join(',') + ']');
    clock.advance(399);
    line('AC1 t=799ms calls=' + calls.length);
    clock.advance(1);
    line('AC1 t=800ms calls=' + calls.length + ' query=' + JSON.stringify(calls[0] || ''));
    // cancel 之后不再触发
    const clock2 = (0, debounce_1.createFakeClock)();
    const calls2 = [];
    const s2 = (0, debounce_1.debounce)((kw) => calls2.push(kw), 400, clock2);
    s2('会员');
    s2.cancel();
    clock2.advance(10000);
    line('AC1 after_cancel calls=' + calls2.length);
    // 走一遍真实的页面逻辑：搜索 mock 的调用次数
    const clock3 = (0, debounce_1.createFakeClock)();
    const searchCalls = [];
    const logic = (0, logic_1.createFaqLogic)({
        search: (kw) => {
            searchCalls.push(kw);
            return (0, api_1.searchFaq)(kw);
        },
        listHot: () => Promise.resolve(faq_data_1.FAQ_ITEMS.filter((i) => i.hot)),
        listByCategory: api_1.listByCategory,
        categories: faq_data_1.FAQ_CATEGORIES,
    }, { wait: 400, timers: clock3 });
    '会员权益'.split('').forEach((ch, i) => {
        if (i > 0)
            clock3.advance(80);
        logic.onInput('会员权益'.slice(0, i + 1));
    });
    clock3.advance(399);
    line('AC1 page_logic t=399ms search_mock_calls=' + searchCalls.length);
    clock3.advance(1);
    await Promise.resolve();
    await Promise.resolve();
    line('AC1 page_logic t=400ms search_mock_calls=' + searchCalls.length + ' query=' + JSON.stringify(searchCalls[0] || ''));
    line('AC1 page_logic suggest_rows=' + logic.getState().suggestRows.length);
}
// ---------- AC2 ----------
function ac2() {
    const demo = (0, highlight_1.splitHighlight)('会员权益如何查看', '会员');
    line('AC2 splitHighlight("会员权益如何查看","会员") = ' + JSON.stringify(demo));
    const upper = (0, highlight_1.splitHighlight)('VIP 专属客服与 vip 通道', 'vip');
    line('AC2 case_insensitive("VIP 专属客服与 vip 通道","vip") = ' + JSON.stringify(upper));
    const special = (0, highlight_1.splitHighlight)('费用(含税)*2+服务费?', '(含税)*2+');
    line('AC2 regex_special("费用(含税)*2+服务费?","(含税)*2+") = ' + JSON.stringify(special));
    line('AC2 empty_keyword("会员权益","") = ' + JSON.stringify((0, highlight_1.splitHighlight)('会员权益', '')));
    line('AC2 null_text = ' + JSON.stringify((0, highlight_1.splitHighlight)(null, '会员')));
    const roundTrip = (0, highlight_1.splitHighlight)('会员权益如何查看', '会员').map((s) => s.text).join('');
    line('AC2 round_trip_equals_source = ' + String(roundTrip === '会员权益如何查看'));
}
// ---------- AC3 ----------
async function ac3() {
    api_1.feedbackCalls.reset();
    let s = feedback_1.IDLE;
    line('AC3 t0 state=' + s.status + ' label=' + JSON.stringify((0, feedback_1.feedbackLabel)(s)) + ' canTap=' + (0, feedback_1.canTap)(s));
    s = (0, feedback_1.tapUseful)(s);
    line('AC3 tap_useful state=' + s.status + ' reason=' + String(s.reason));
    s = (0, feedback_1.submitOk)(s, true);
    line('AC3 submit_ok state=' + s.status + ' label=' + JSON.stringify((0, feedback_1.feedbackLabel)(s)) + ' canTap=' + (0, feedback_1.canTap)(s));
    const before = s;
    const after1 = (0, feedback_1.tapNotUseful)(s);
    const after2 = (0, feedback_1.pickReason)(s, 'not_solved');
    const after3 = (0, feedback_1.submitStart)(s);
    const after4 = (0, feedback_1.submitFail)(s);
    line('AC3 idempotent_same_object=' + String(after1 === before && after2 === before && after3 === before && after4 === before));
    // 真实页面逻辑：点没用 → 选原因 → 提交 → 连点 3 次
    api_1.feedbackCalls.reset();
    const logic = (0, logic_2.createDetailLogic)({ getFaq: api_1.getFaq, listRelated: api_1.listRelated, submitFeedback: api_1.submitFeedback }, 'FAQ-1010');
    await logic.load();
    line('AC3 detail question=' + JSON.stringify(logic.getState().question) + ' related=' + logic.getState().related.length);
    logic.tapNotUsefulButton();
    line('AC3 after_not_useful sheet=' + logic.getState().reasonSheetOpen + ' draft=' + String(logic.getState().reasonDraft));
    logic.chooseReason('not_solved');
    line('AC3 after_pick draft=' + String(logic.getState().reasonDraft));
    await logic.submit();
    line('AC3 after_submit label=' + JSON.stringify(logic.getState().feedbackTitle) + ' tappable=' + logic.getState().tappable + ' mock_calls=' + api_1.feedbackCalls.count);
    for (let i = 0; i < 3; i += 1) {
        logic.tapNotUsefulButton();
        await logic.submit();
        await logic.tapUsefulButton();
    }
    line('AC3 taps_after_submit=3 mock_calls=' + api_1.feedbackCalls.count + ' state=' + logic.getState().feedback.status + ' reason=' + String(logic.getState().feedback.reason));
}
// ---------- AC4 ----------
function ac4() {
    const kw = 'zzz不存在';
    const handoff = (0, query_1.emptyHandoffUrl)(kw);
    const butler = (0, query_1.emptyButlerUrl)(kw);
    line('AC4 handoff_url=' + handoff);
    line('AC4 butler_url=' + butler);
    const hEntry = (0, entry_1.parseHandoffEntry)((0, entry_1.optionsFromUrl)(handoff));
    line('AC4 handoff_onload from=' + JSON.stringify(hEntry.from) + ' q=' + JSON.stringify(hEntry.query) + ' source=' + JSON.stringify(hEntry.sourceText));
    const bEntry = (0, entry_1.parseButlerEntry)((0, entry_1.optionsFromUrl)(butler));
    line('AC4 butler_onload q=' + JSON.stringify(bEntry.query) + ' hasQuery=' + bEntry.hasQuery);
    const tricky = '会员 & 权益 = 100% #tag';
    const url = (0, query_1.emptyHandoffUrl)(tricky);
    line('AC4 tricky_url=' + url);
    line('AC4 tricky_roundtrip=' + JSON.stringify((0, entry_1.parseHandoffEntry)((0, entry_1.optionsFromUrl)(url)).query));
    line('AC4 tricky_url_ampersand_count=' + url.split('&').length);
    const detailHandoff = '/pages/support/handoff/index?faq_id=FAQ-1010';
    line('AC4 detail_handoff_source=' + JSON.stringify((0, entry_1.parseHandoffEntry)((0, entry_1.optionsFromUrl)(detailHandoff)).sourceText));
}
// ---------- 非 AC：热门与分类 ----------
async function data() {
    const hot = faq_data_1.FAQ_ITEMS.filter((i) => i.hot);
    line('DATA total_items=' + faq_data_1.FAQ_ITEMS.length + ' hot_items=' + hot.length);
    const p1 = await (0, api_1.listByCategory)('member-benefit', 1);
    line('DATA category_page1 items=' + p1.items.length + ' page=' + p1.page + ' hasMore=' + p1.hasMore);
    const p2 = await (0, api_1.listByCategory)('member-benefit', 2);
    line('DATA category_page2 items=' + p2.items.length + ' page=' + p2.page + ' hasMore=' + p2.hasMore);
    line('DATA category_merged total=' + (p1.items.length + p2.items.length));
    const empty = await (0, api_1.searchFaq)('zzz不存在');
    line('DATA empty_search items=' + empty.items.length);
}
async function main() {
    await ac1();
    ac2();
    await ac3();
    ac4();
    await data();
}
main().catch((err) => {
    process.stderr.write(String(err) + '\n');
    process.exitCode = 1;
});
