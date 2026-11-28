import { describe, expect, it } from 'vitest';
import {
  ROUTE,
  buildQuery,
  buildUrl,
  detailHandoffUrl,
  detailUrl,
  emptyButlerUrl,
  emptyHandoffUrl,
  readParam,
} from '../miniprogram/utils/query';

describe('AC4 跳转参数拼接', () => {
  it('普通参数按 key=value 拼，多个用 & 连接', () => {
    expect(buildQuery({ a: '1', b: '2' })).toBe('a=1&b=2');
    expect(buildUrl('/pages/x', { a: '1', b: '2' })).toBe('/pages/x?a=1&b=2');
  });

  it('undefined / null / 空串一律丢弃（不出现 q=）', () => {
    expect(buildQuery({ q: undefined, r: null, s: '' })).toBe('');
    expect(buildUrl('/pages/x', { q: undefined })).toBe('/pages/x');
    expect(buildUrl('/pages/x', { q: '' })).toBe('/pages/x');
  });

  it('中文、空格、& = # 都做整体转义，往返后与原值完全一致', () => {
    const values = ['会员 权益', 'a&b=c#d', '100%', '没找到答案', 'a+b'];
    for (const value of values) {
      const url = emptyButlerUrl(value);
      const query = url.slice(url.indexOf('?') + 1);
      const decoded = decodeURIComponent(query.slice(query.indexOf('=') + 1));
      expect(decoded).toBe(value);
    }
  });

  it('无结果页「转人工」带上来源与搜索词，「问问管家」只带搜索词', () => {
    expect(emptyHandoffUrl('zzz不存在')).toBe('/pages/support/handoff/index?from=faq_search&q=zzz%E4%B8%8D%E5%AD%98%E5%9C%A8');
    expect(emptyButlerUrl('zzz不存在')).toBe('/pages/butler/chat/index?q=zzz%E4%B8%8D%E5%AD%98%E5%9C%A8');
    expect(emptyHandoffUrl('会员 权益')).toBe('/pages/support/handoff/index?from=faq_search&q=%E4%BC%9A%E5%91%98%20%E6%9D%83%E7%9B%8A');
  });

  it('详情页底部按钮只带 faq_id', () => {
    expect(detailHandoffUrl('FAQ-1010')).toBe('/pages/support/handoff/index?faq_id=FAQ-1010');
    expect(detailUrl('FAQ-1010')).toBe('/pages/support/faq-detail/index?id=FAQ-1010');
  });

  it('路径本身已带问号时改用 & 续接', () => {
    expect(buildUrl('/pages/x?a=1', { b: '2' })).toBe('/pages/x?a=1&b=2');
  });

  it('路由常量与 app.json 里登记的页面一一对应', () => {
    expect(ROUTE.faq).toBe('/pages/support/faq/index');
    expect(ROUTE.faqDetail).toBe('/pages/support/faq-detail/index');
    expect(ROUTE.handoff).toBe('/pages/support/handoff/index');
    expect(ROUTE.butlerChat).toBe('/pages/butler/chat/index');
    expect(ROUTE.mine).toBe('/pages/mine/index');
  });

  it('readParam 只认字符串与数字，缺失给空串', () => {
    expect(readParam({ id: 'FAQ-1' }, 'id')).toBe('FAQ-1');
    expect(readParam({ id: 12 }, 'id')).toBe('12');
    expect(readParam({}, 'id')).toBe('');
    expect(readParam(null, 'id')).toBe('');
    expect(readParam({ id: true }, 'id')).toBe('');
  });
});
