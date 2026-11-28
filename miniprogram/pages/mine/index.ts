/**
 * 「我的」（桩页）：只提供一个进入 FAQ 首页的入口按钮。
 *
 * 需求原文要求「从『我的』页与管家对话页都可进入 FAQ 首页」，本页就是把这条入口落到一个真路由上，
 * 让截图与导航测试有地方断言（点了之后 wx.navigateTo 收到的是 /pages/support/faq/index）。
 */
import { ROUTE } from '../../utils/query';

interface PageData {
  faqEntry: string;
  orgName: string;
}

Page<PageData, WechatMiniprogram.Page.CustomOption>({
  data: {
    faqEntry: '帮助中心',
    orgName: '示例企业',
  },

  goFaq() {
    wx.navigateTo({ url: ROUTE.faq });
  },
});
