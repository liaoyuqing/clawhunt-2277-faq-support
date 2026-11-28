import { describe, expect, it } from 'vitest';
import {
  goDetailHandoff,
  goEmptyButler,
  goEmptyHandoff,
  goFaqDetail,
  goFaqFromButler,
  goFaqFromMine,
  goRelatedDetail,
} from '../miniprogram/utils/navigation';
import { optionsFromUrl, parseButlerEntry, parseHandoffEntry } from '../miniprogram/utils/entry';
import { ROUTE } from '../miniprogram/utils/query';

function recorder() {
  const urls: string[] = [];
  const redirected: string[] = [];
  return {
    urls,
    redirected,
    nav: {
      navigateTo(url: string) {
        urls.push(url);
      },
      redirectTo(url: string) {
        redirected.push(url);
      },
    },
  };
}

describe('AC4 搜索无结果的两个出口，跳转参数正确', () => {
  it('点「转人工」：url 是 handoff?from=faq_search&q=<搜索词>', () => {
    const { urls, nav } = recorder();
    const url = goEmptyHandoff('zzz不存在', nav);
    expect(urls.length).toBe(1);
    expect(url).toBe('/pages/support/handoff/index?from=faq_search&q=zzz%E4%B8%8D%E5%AD%98%E5%9C%A8');
    expect(url.indexOf(ROUTE.handoff)).toBe(0);
  });

  it('点「问问管家」：url 是 butler/chat?q=<搜索词>，不带 from', () => {
    const { urls, nav } = recorder();
    const url = goEmptyButler('zzz不存在', nav);
    expect(urls.length).toBe(1);
    expect(url).toBe('/pages/butler/chat/index?q=zzz%E4%B8%8D%E5%AD%98%E5%9C%A8');
    expect(url.indexOf('from=')).toBe(-1);
  });

  it('桩页 onLoad 能把原搜索词原样取回（含中文与空格）', () => {
    const { nav } = recorder();
    const keyword = '会员 权益';
    const handoffUrl = goEmptyHandoff(keyword, nav);
    const butlerUrl = goEmptyButler(keyword, nav);
    const handoffEntry = parseHandoffEntry(optionsFromUrl(handoffUrl));
    const butlerEntry = parseButlerEntry(optionsFromUrl(butlerUrl));
    expect(handoffEntry.query).toBe(keyword);
    expect(handoffEntry.from).toBe('faq_search');
    expect(handoffEntry.sourceText).toBe('来自 FAQ 搜索');
    expect(handoffEntry.hasContext).toBe(true);
    expect(butlerEntry.query).toBe(keyword);
    expect(butlerEntry.opening).toBe('你想问的是「会员 权益」，我来帮你查一下。');
  });

  it('搜索词含 & = # 时参数不被截断（转义正确）', () => {
    const { nav } = recorder();
    const keyword = 'a&b=c#d';
    const url = goEmptyButler(keyword, nav);
    const entry = parseButlerEntry(optionsFromUrl(url));
    expect(entry.query).toBe(keyword);
    // url 里不能出现第二个 & ：值里的 & 必须已经被转义成 %26
    expect(url.split('&').length).toBe(1);
    expect(url.indexOf('%26')).toBeGreaterThan(0);
    expect(url.indexOf('%3D')).toBeGreaterThan(0);
    expect(url.indexOf('%23')).toBeGreaterThan(0);
  });
});

describe('详情页与入口页的跳转', () => {
  it('详情页底部「仍未解决？转人工」带 faq_id', () => {
    const { nav } = recorder();
    const url = goDetailHandoff('FAQ-1010', nav);
    expect(url).toBe('/pages/support/handoff/index?faq_id=FAQ-1010');
    const entry = parseHandoffEntry(optionsFromUrl(url));
    expect(entry.faqId).toBe('FAQ-1010');
    expect(entry.sourceText).toBe('来自 FAQ FAQ-1010');
  });

  it('点搜索结果进详情页带 id', () => {
    const { nav } = recorder();
    const url = goFaqDetail('FAQ-1011', nav);
    expect(url).toBe('/pages/support/faq-detail/index?id=FAQ-1011');
    expect(optionsFromUrl(url).id).toBe('FAQ-1011');
  });

  it('相关问题用 redirectTo，不堆栈', () => {
    const { urls, redirected, nav } = recorder();
    goRelatedDetail('FAQ-1012', nav);
    expect(urls.length).toBe(0);
    expect(redirected).toEqual(['/pages/support/faq-detail/index?id=FAQ-1012']);
  });

  it('「我的」与管家对话两个入口都指向 FAQ 首页', () => {
    const fromMine = recorder();
    const fromButler = recorder();
    expect(goFaqFromMine(fromMine.nav)).toBe('/pages/support/faq/index');
    expect(goFaqFromButler(fromButler.nav)).toBe('/pages/support/faq/index');
    expect(fromMine.urls).toEqual(['/pages/support/faq/index']);
    expect(fromButler.urls).toEqual(['/pages/support/faq/index']);
  });
});

describe('桩页参数解析的边界', () => {
  it('没有任何参数时不编造来源', () => {
    const entry = parseHandoffEntry({});
    expect(entry.sourceText).toBe('');
    expect(entry.hasContext).toBe(false);
  });

  it('只带 faq_id 时也认作来自 FAQ', () => {
    const entry = parseHandoffEntry({ faq_id: 'FAQ-1010' });
    expect(entry.sourceText).toBe('来自 FAQ FAQ-1010');
    expect(entry.hasContext).toBe(true);
  });

  it('管家页无 q 时给默认开场白', () => {
    const entry = parseButlerEntry({});
    expect(entry.query).toBe('');
    expect(entry.hasQuery).toBe(false);
    expect(entry.opening).toBe('你好，有什么可以帮你？');
  });
});
