// app.js - 看手相小程序入口
App({
  globalData: {
    apiBaseUrl: 'https://your-server.com/api',
    userInfo: null,
    history: []
  },

  onLaunch() {
    // 加载本地历史记录
    try {
      const history = wx.getStorageSync('palmHistory');
      if (history) {
        this.globalData.history = JSON.parse(history);
      }
    } catch (e) {
      console.error('加载历史失败', e);
    }
  },

  /**
   * 保存分析结果到历史
   */
  saveToHistory(result) {
    const history = this.globalData.history;
    history.unshift({
      id: Date.now(),
      ...result,
      timestamp: new Date().toISOString()
    });
    // 最多保留20条
    if (history.length > 20) history.pop();
    this.globalData.history = history;
    wx.setStorageSync('palmHistory', JSON.stringify(history));
  }
});
