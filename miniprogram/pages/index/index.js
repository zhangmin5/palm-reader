/** 首页 - 看手相入口 */
import { analyzePalm } from '../../utils/api';

Page({
  data: {
    motto: 'AI手相解读',
    desc: '拍一张手掌照片，AI为你解读命运密码',
    loading: false,
    tips: [
      '🖐️ 张开五指，掌心朝上',
      '💡 光线充足，避免阴影',
      '📱 手掌居中，清晰可见',
      '✨ 保持手掌干净无遮挡'
    ]
  },

  /** 拍照按钮 */
  onTakePhoto() {
    wx.navigateTo({ url: '/pages/camera/camera' });
  },

  /** 从相册选择 */
  onChooseFromAlbum() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album'],
      sizeType: ['compressed'],
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath;
        this.uploadAndAnalyze(tempFilePath);
      }
    });
  },

  /** 上传并分析 */
  async uploadAndAnalyze(imagePath) {
    this.setData({ loading: true });

    try {
      const result = await analyzePalm(imagePath);
      // 保存到全局和本地
      getApp().saveToHistory(result);
      // 跳转结果页
      wx.navigateTo({
        url: `/pages/result/result?id=${result.id}`
      });
    } catch (err) {
      console.error('分析失败:', err);
      wx.showToast({
        title: err.message || '分析失败，请重试',
        icon: 'none',
        duration: 2000
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  onLoad() {
    // 检查相机权限
    wx.getSetting({
      success: (res) => {
        if (!res.authSetting['scope.camera']) {
          wx.authorize({ scope: 'scope.camera' });
        }
      }
    });
  }
});
