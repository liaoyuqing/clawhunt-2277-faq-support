/**
 * 落地页（转人工 / 管家对话）对入口参数的解析，纯函数。
 *
 * 单独抽出来是为了让 AC4 能真的断言「参数正确」的最后一环：
 * 页面跳过去之后，桩页 onLoad 里能不能把原来那个搜索词原样取回来。
 * 只断言 navigateTo 收到的 url 是不够的——拼错一层编码同样会让 url 看起来「有 q」。
 */
import { readParam } from './query';

export interface HandoffEntry {
  faqId: string;
  from: string;
  query: string;
  /** 页面上展示的来源说明；没有来源时为空串 */
  sourceText: string;
  hasContext: boolean;
}

export function parseHandoffEntry(options: Record<string, unknown> | null | undefined): HandoffEntry {
  const faqId = readParam(options, 'faq_id');
  const from = readParam(options, 'from');
  const query = readParam(options, 'q');
  let sourceText = '';
  if (faqId !== '') {
    sourceText = '来自 FAQ ' + faqId;
  } else if (from === 'faq_search') {
    sourceText = '来自 FAQ 搜索';
  }
  return { faqId, from, query, sourceText, hasContext: faqId !== '' || query !== '' };
}

export interface ButlerEntry {
  query: string;
  opening: string;
  hasQuery: boolean;
}

export function parseButlerEntry(options: Record<string, unknown> | null | undefined): ButlerEntry {
  const query = readParam(options, 'q');
  return {
    query,
    opening: query === '' ? '你好，有什么可以帮你？' : '你想问的是「' + query + '」，我来帮你查一下。',
    hasQuery: query !== '',
  };
}

/**
 * 小程序把 url 上的 query 解析成 options 时就是做一次 decode；这里用同一套规则
 * （URLSearchParams 的解码行为与小程序一致：+ 按字面加号处理，%XX 按 UTF-8 解）反解，
 * 用来在单元测试里模拟「跳到桩页之后 options 长什么样」。
 */
export function optionsFromUrl(url: string): Record<string, string> {
  const at = url.indexOf('?');
  if (at < 0) {
    return {};
  }
  const out: Record<string, string> = {};
  for (const pair of url.slice(at + 1).split('&')) {
    if (pair === '') {
      continue;
    }
    const eq = pair.indexOf('=');
    const key = eq < 0 ? pair : pair.slice(0, eq);
    const value = eq < 0 ? '' : pair.slice(eq + 1);
    out[decodeURIComponent(key)] = decodeURIComponent(value);
  }
  return out;
}
