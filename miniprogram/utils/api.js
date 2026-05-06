/** API 工具 */
const app = getApp();

/** 上传手掌图片并获取分析结果 */
function analyzePalm(imagePath) {
  return new Promise((resolve, reject) => {
    wx.showLoading({ title: 'AI解读中...' });
    wx.uploadFile({
      url: app.globalData.apiBaseUrl + '/palm/analyze',
      filePath: imagePath,
      name: 'image',
      header: { 'Authorization': 'Bearer ' + wx.getStorageSync('token') },
      success: (res) => {
        wx.hideLoading();
        try {
          const data = JSON.parse(res.data);
          if (data.success) {
            resolve(data.data);
          } else {
            reject(new Error(data.error || '分析失败'));
          }
        } catch (e) {
          reject(new Error('服务器响应异常'));
        }
      },
      fail: (err) => {
        wx.hideLoading();
        reject(new Error('网络错误，请重试'));
      }
    });
  });
}

/** 获取分析历史 */
function getHistory() {
  return app.globalData.history;
}

/** 获取单条记录 */
function getResult(id) {
  return app.globalData.history.find(item => item.id == id);
}

module.exports = { analyzePalm, getHistory, getResult };
