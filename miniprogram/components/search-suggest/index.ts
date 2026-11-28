/**
 * 搜索联想下拉组件（components/search-suggest）。
 *
 * 只做展示与事件上抛：关键词切分由调用方（页面 logic）算好传进来，
 * 组件不做匹配、不发请求、不改数据。这样高亮逻辑只有一份，单元测试也只测一处。
 *
 * 为什么不用 rich-text 拼 HTML：关键词里可能出现 < > & 这类字符，拼字符串要么被转义、
 * 要么破坏结构；逐段 <text> 渲染天然免疫。
 */
interface Segment {
  text: string;
  hit: boolean;
}

interface Row {
  id: string;
  question: string;
  segments: Segment[];
}

Component({
  properties: {
    /** 下拉是否展开 */
    visible: { type: Boolean, value: false },
    /** 结果行（已切好段） */
    rows: { type: Array, value: [] },
    /** 底部说明文案，如「最多显示 10 条」 */
    limitText: { type: String, value: '' },
  },

  methods: {
    onPick(event: WechatMiniprogram.BaseEvent) {
      const id = String((event.currentTarget as unknown as { dataset: { id?: string } }).dataset.id || '');
      if (id === '') {
        return;
      }
      this.triggerEvent('pick', { id });
    },
  },
});

export type { Row as SuggestRow, Segment as HighlightSegment };
