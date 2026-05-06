/** 结果页 - 手相分析结果展示 */
import { getResult } from '../../utils/api';

Page({
  data: {
    id: '',
    result: null,
    sections: [],
    overallScore: 0,
    stars: [],
    loaded: false
  },

  onLoad(options) {
    const id = options.id;
    const result = getResult(id);

    if (!result) {
      wx.showToast({ title: '未找到分析结果', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
      return;
    }

    const sections = this.buildSections(result);
    const overallScore = result.overallScore || this.calcOverall(result);
    const stars = this.scoreToStars(overallScore);

    this.setData({ id, result, sections, overallScore, stars, loaded: true });
  },

  /** 构建展示卡片 */
  buildSections(result) {
    const defs = [
      { key: 'lifeLine',     icon: '🔴', label: '生命线', subtitle: '活力与健康', color: '#ff6b6b' },
      { key: 'headLine',     icon: '🔵', label: '智慧线', subtitle: '才智与思维', color: '#4ecdc4' },
      { key: 'heartLine',    icon: '💜', label: '感情线', subtitle: '爱情与情感', color: '#a77bca' },
      { key: 'fateLine',     icon: '🟢', label: '事业线', subtitle: '事业与财运', color: '#51cf66' },
      { key: 'destinyLine',  icon: '🟡', label: '命运线', subtitle: '人生走向',   color: '#fcc419' },
      { key: 'handShape',    icon: '✋', label: '手型分析', subtitle: '性格特征', color: '#ff922b' }
    ];

    return defs.map(d => ({
      ...d,
      score: result[d.key]?.score || 0,
      summary: result[d.key]?.summary || '暂无分析',
      detail: result[d.key]?.detail || ''
    }));
  },

  /** 计算总分 */
  calcOverall(result) {
    const keys = ['lifeLine', 'headLine', 'heartLine', 'fateLine', 'destinyLine', 'handShape'];
    let sum = 0, count = 0;
    keys.forEach(k => {
      if (result[k]?.score) { sum += result[k].score; count++; }
    });
    return count > 0 ? Math.round(sum / count) : 0;
  },

  /** 分数转星星 */
  scoreToStars(score) {
    const full = Math.floor(score / 20);
    const half = (score % 20) >= 10 ? 1 : 0;
    const empty = 5 - full - half;
    return [
      ...Array(full).fill('★'),
      ...Array(half).fill('☆'),
      ...Array(empty).fill('☆')
    ];
  },

  /** 重新测试 */
  onRetake() {
    wx.navigateTo({ url: '/pages/camera/camera' });
  },

  /** 分享 */
  onShareAppMessage() {
    return {
      title: '我的AI手相解读结果，你也来试试！',
      path: '/pages/index/index',
      imageUrl: this.data.result?.imageUrl || ''
    };
  }
});
