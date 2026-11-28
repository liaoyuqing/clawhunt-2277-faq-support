/**
 * AC 取证的探针脚本：在 Node 里直接跑逻辑模块，把机器可读的过程行打到 stdout。
 *
 * 这些行不是手写的结论，是函数真实返回值的序列化，落进 docs/checks/*.log。
 * 编译方式见 README：tsc 到临时目录后 node 执行，避免在仓库里引第三方运行器。
 */
import { createFakeClock, debounce } from '../miniprogram/utils/debounce';
import { splitHighlight } from '../miniprogram/utils/highlight';
import { FAQ_CATEGORIES, FAQ_ITEMS } from '../miniprogram/mocks/faq-data';
import { IDLE, canTap, feedbackLabel, pickReason, submitFail, submitOk, submitStart, tapNotUseful, tapUseful } from '../miniprogram/utils/feedback';
import { emptyButlerUrl, emptyHandoffUrl } from '../miniprogram/utils/query';
import { parseButlerEntry, parseHandoffEntry, optionsFromUrl } from '../miniprogram/utils/entry';
import { createFaqLogic } from '../miniprogram/pages/support/faq/logic';
import { createDetailLogic } from '../miniprogram/pages/support/faq-detail/logic';
import { searchFaq, listByCategory, getFaq, listRelated, feedbackCalls, submitFeedback } from '../miniprogram/mocks/api';

const line = (s: string): void => {
  process.stdout.write(s + '\n');
};

// ---------- AC1 ----------
async function ac1(): Promise<void> {
  const clock = createFakeClock();
  const events: string[] = [];
  const calls: string[] = [];
  const search = (kw: string): void => {
    calls.push(kw);
  };
  const scheduler = debounce(search, 400, clock);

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
  const clock2 = createFakeClock();
  const calls2: string[] = [];
  const s2 = debounce((kw: string) => calls2.push(kw), 400, clock2);
  s2('会员');
  s2.cancel();
  clock2.advance(10000);
  line('AC1 after_cancel calls=' + calls2.length);

  // 走一遍真实的页面逻辑：搜索 mock 的调用次数
  const clock3 = createFakeClock();
  const searchCalls: string[] = [];
  const logic = createFaqLogic(
    {
      search: (kw: string) => {
        searchCalls.push(kw);
        return searchFaq(kw);
      },
      listHot: () => Promise.resolve(FAQ_ITEMS.filter((i) => i.hot)),
      listByCategory,
      categories: FAQ_CATEGORIES,
    },
    { wait: 400, timers: clock3 },
  );
  '会员权益'.split('').forEach((ch, i) => {
    if (i > 0) clock3.advance(80);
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
function ac2(): void {
  const demo = splitHighlight('会员权益如何查看', '会员');
  line('AC2 splitHighlight("会员权益如何查看","会员") = ' + JSON.stringify(demo));
  const upper = splitHighlight('VIP 专属客服与 vip 通道', 'vip');
  line('AC2 case_insensitive("VIP 专属客服与 vip 通道","vip") = ' + JSON.stringify(upper));
  const special = splitHighlight('费用(含税)*2+服务费?', '(含税)*2+');
  line('AC2 regex_special("费用(含税)*2+服务费?","(含税)*2+") = ' + JSON.stringify(special));
  line('AC2 empty_keyword("会员权益","") = ' + JSON.stringify(splitHighlight('会员权益', '')));
  line('AC2 null_text = ' + JSON.stringify(splitHighlight(null as unknown as string, '会员')));
  const roundTrip = splitHighlight('会员权益如何查看', '会员').map((s) => s.text).join('');
  line('AC2 round_trip_equals_source = ' + String(roundTrip === '会员权益如何查看'));
}

// ---------- AC3 ----------
async function ac3(): Promise<void> {
  feedbackCalls.reset();
  let s = IDLE;
  line('AC3 t0 state=' + s.status + ' label=' + JSON.stringify(feedbackLabel(s)) + ' canTap=' + canTap(s));
  s = tapUseful(s);
  line('AC3 tap_useful state=' + s.status + ' reason=' + String((s as { reason: unknown }).reason));
  s = submitOk(s, true);
  line('AC3 submit_ok state=' + s.status + ' label=' + JSON.stringify(feedbackLabel(s)) + ' canTap=' + canTap(s));
  const before = s;
  const after1 = tapNotUseful(s);
  const after2 = pickReason(s, 'not_solved');
  const after3 = submitStart(s);
  const after4 = submitFail(s);
  line('AC3 idempotent_same_object=' + String(after1 === before && after2 === before && after3 === before && after4 === before));

  // 真实页面逻辑：点没用 → 选原因 → 提交 → 连点 3 次
  feedbackCalls.reset();
  const logic = createDetailLogic(
    { getFaq, listRelated, submitFeedback: submitFeedback as never },
    'FAQ-1010',
  );
  await logic.load();
  line('AC3 detail question=' + JSON.stringify(logic.getState().question) + ' related=' + logic.getState().related.length);
  logic.tapNotUsefulButton();
  line('AC3 after_not_useful sheet=' + logic.getState().reasonSheetOpen + ' draft=' + String(logic.getState().reasonDraft));
  logic.chooseReason('not_solved');
  line('AC3 after_pick draft=' + String(logic.getState().reasonDraft));
  await logic.submit();
  line('AC3 after_submit label=' + JSON.stringify(logic.getState().feedbackTitle) + ' tappable=' + logic.getState().tappable + ' mock_calls=' + feedbackCalls.count);
  for (let i = 0; i < 3; i += 1) {
    logic.tapNotUsefulButton();
    await logic.submit();
    await logic.tapUsefulButton();
  }
  line('AC3 taps_after_submit=3 mock_calls=' + feedbackCalls.count + ' state=' + logic.getState().feedback.status + ' reason=' + String((logic.getState().feedback as { reason: unknown }).reason));
}

// ---------- AC4 ----------
function ac4(): void {
  const kw = 'zzz不存在';
  const handoff = emptyHandoffUrl(kw);
  const butler = emptyButlerUrl(kw);
  line('AC4 handoff_url=' + handoff);
  line('AC4 butler_url=' + butler);
  const hEntry = parseHandoffEntry(optionsFromUrl(handoff));
  line('AC4 handoff_onload from=' + JSON.stringify(hEntry.from) + ' q=' + JSON.stringify(hEntry.query) + ' source=' + JSON.stringify(hEntry.sourceText));
  const bEntry = parseButlerEntry(optionsFromUrl(butler));
  line('AC4 butler_onload q=' + JSON.stringify(bEntry.query) + ' hasQuery=' + bEntry.hasQuery);

  const tricky = '会员 & 权益 = 100% #tag';
  const url = emptyHandoffUrl(tricky);
  line('AC4 tricky_url=' + url);
  line('AC4 tricky_roundtrip=' + JSON.stringify(parseHandoffEntry(optionsFromUrl(url)).query));
  line('AC4 tricky_url_ampersand_count=' + url.split('&').length);

  const detailHandoff = '/pages/support/handoff/index?faq_id=FAQ-1010';
  line('AC4 detail_handoff_source=' + JSON.stringify(parseHandoffEntry(optionsFromUrl(detailHandoff)).sourceText));
}

// ---------- 非 AC：热门与分类 ----------
async function data(): Promise<void> {
  const hot = FAQ_ITEMS.filter((i) => i.hot);
  line('DATA total_items=' + FAQ_ITEMS.length + ' hot_items=' + hot.length);
  const p1 = await listByCategory('member-benefit', 1);
  line('DATA category_page1 items=' + p1.items.length + ' page=' + p1.page + ' hasMore=' + p1.hasMore);
  const p2 = await listByCategory('member-benefit', 2);
  line('DATA category_page2 items=' + p2.items.length + ' page=' + p2.page + ' hasMore=' + p2.hasMore);
  line('DATA category_merged total=' + (p1.items.length + p2.items.length));
  const empty = await searchFaq('zzz不存在');
  line('DATA empty_search items=' + empty.items.length);
}

async function main(): Promise<void> {
  await ac1();
  ac2();
  await ac3();
  ac4();
  await data();
}

main().catch((err: unknown) => {
  process.stderr.write(String(err) + '\n');
  process.exitCode = 1;
});
