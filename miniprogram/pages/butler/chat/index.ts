/**
 * 管家对话（桩页）：接收 q 参数，把搜索词直接作为开场问题。
 *
 * 真实对话页由另一工单实现；本单只需要证明「问问管家」带过来的 q 能被接住。
 * 解析逻辑在 utils/entry.ts。
 */
import { parseButlerEntry } from '../../../utils/entry';
import type { ButlerEntry } from '../../../utils/entry';

Page<ButlerEntry, WechatMiniprogram.Page.CustomOption>({
  data: {
    query: '',
    opening: '',
    hasQuery: false,
  },

  onLoad(options: Record<string, unknown>) {
    this.setData(parseButlerEntry(options));
  },
});
