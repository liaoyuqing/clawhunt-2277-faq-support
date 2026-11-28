/**
 * 转人工（桩页）：接收 faq_id / from / q 三个参数并把它们显示出来。
 *
 * 真实提交表单由另一工单（转人工页）实现；本单只需要一个能落地、能证明「跳转参数确实传到了」的页面，
 * 所以这里只做参数回显。解析逻辑在 utils/entry.ts，单测直接驱动，不在页面里重复一遍。
 */
import { parseHandoffEntry } from '../../../utils/entry';
import type { HandoffEntry } from '../../../utils/entry';

Page<HandoffEntry, WechatMiniprogram.Page.CustomOption>({
  data: {
    faqId: '',
    from: '',
    query: '',
    sourceText: '',
    hasContext: false,
  },

  onLoad(options: Record<string, unknown>) {
    this.setData(parseHandoffEntry(options));
  },
});
