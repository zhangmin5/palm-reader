/** 历史页 - 分析记录列表 */
const app = getApp();

Page({
  data: {
    historyList: [],
    isEmpty: false,
    refreshing: false
  },

  onShow() {
    this.loadHistory();
  },

  /** 加载历史 */
  loadHistory() {
    const list = app.globalData.history || [];
    this.setData({
      historyList: list.map(item => ({
        ...item,
        dateStr: this.formatDate(item.timestamp),
        scoreText: (item.overallScore || '--') + '分'
      })),
      isEmpty: list.length === 0
    });
  },

  /** 格式化日期 */
  formatDate(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  },

  /** 下拉刷新 */
  onPullDownRefresh() {
    this.loadHistory();
    wx.stopPullDownRefresh();
  },

  /** 查看详情 */
  onTapItem(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/result/result?id=${id}` });
  },

  /** 长按删除 */
  onLongPressItem(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '删除记录',
      content: '确定删除这条分析记录吗？',
      confirmColor: '#e6b422',
      success: (res) => {
        if (res.confirm) {
          const history = app.globalData.history.filter(item => item.id !== id);
          app.globalData.history = history;
          wx.setStorageSync('palmHistory', JSON.stringify(history));
          this.loadHistory();
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  },

  /** 去测试 */
  onGoTest() {
    wx.switchTab({ url: '/pages/index/index' });
  }
});
