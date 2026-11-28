/**
 * 管家对话（桩页）：接收 q 参数，把搜索词直接作为开场问题。
 *
 * 真实对话页由另一工单实现；本单只需要证明两件事：「问问管家」带过来的 q 能被接住；
 * 以及需求里「从管家对话页可进入 FAQ 首页」这条入口真实存在（顶部帮助中心）。
 * 解析逻辑在 utils/entry.ts，跳转逻辑在 utils/navigation.ts。
 */
import { parseButlerEntry } from '../../../utils/entry';
import type { ButlerEntry } from '../../../utils/entry';
import { goFaqFromButler } from '../../../utils/navigation';

interface PageData extends ButlerEntry {
  faqEntry: string;
}

Page<PageData, WechatMiniprogram.Page.CustomOption>({
  data: {
    query: '',
    opening: '',
    hasQuery: false,
    faqEntry: '帮助中心',
  },

  onLoad(options: Record<string, unknown>) {
    this.setData(parseButlerEntry(options));
  },

  goFaq() {
    goFaqFromButler({ navigateTo: (url: string) => wx.navigateTo({ url }) });
  },
});