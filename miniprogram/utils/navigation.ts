/**
 * 页面里所有跳转的出口都收在这里。
 *
 * 页面本身只写 `nav.emptyHandoff(keyword, wxNavigator)` 这一行，不碰字符串拼接，
 * 于是「跳到哪里、带什么参数」变成一个可以在 node 里直接调用与断言的纯逻辑，
 * 单元测试用假 navigator 记下 url 就能逐字比对。
 */
import { ROUTE, detailHandoffUrl, detailUrl, emptyButlerUrl, emptyHandoffUrl } from './query';

export interface Navigator {
  navigateTo(url: string): void;
  redirectTo?(url: string): void;
}

/** 搜索结果无结果 → 转人工（带 from=faq_search 与搜索词） */
export function goEmptyHandoff(keyword: string, nav: Navigator): string {
  const url = emptyHandoffUrl(keyword);
  nav.navigateTo(url);
  return url;
}

/** 搜索结果无结果 → 问问管家（只带搜索词） */
export function goEmptyButler(keyword: string, nav: Navigator): string {
  const url = emptyButlerUrl(keyword);
  nav.navigateTo(url);
  return url;
}

/** 任意入口 → FAQ 详情 */
export function goFaqDetail(faqId: string, nav: Navigator): string {
  const url = detailUrl(faqId);
  nav.navigateTo(url);
  return url;
}

/** 详情页底部固定按钮 → 转人工（带 faq_id） */
export function goDetailHandoff(faqId: string, nav: Navigator): string {
  const url = detailHandoffUrl(faqId);
  nav.navigateTo(url);
  return url;
}

/** 「我的」→ FAQ 首页 */
export function goFaqFromMine(nav: Navigator): string {
  nav.navigateTo(ROUTE.faq);
  return ROUTE.faq;
}

/** 管家对话 → FAQ 首页（对话页顶部的「帮助中心」入口） */
export function goFaqFromButler(nav: Navigator): string {
  nav.navigateTo(ROUTE.faq);
  return ROUTE.faq;
}

/** 详情页「相关问题」用 redirectTo，避免同类页面无限堆栈 */
export function goRelatedDetail(faqId: string, nav: Navigator): string {
  const url = detailUrl(faqId);
  if (nav.redirectTo) {
    nav.redirectTo(url);
    return url;
  }
  nav.navigateTo(url);
  return url;
}
