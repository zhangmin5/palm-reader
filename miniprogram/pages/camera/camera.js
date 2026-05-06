/** 拍照页 - 手掌拍摄 */
import { analyzePalm } from '../../utils/api';

Page({
  data: {
    devicePosition: 'back',     // front / back
    flash: 'off',               // on / off / auto
    previewSrc: '',             // 预览图路径
    previewing: false,          // 是否在预览模式
    analyzing: false            // 正在上传分析
  },

  cameraCtx: null,

  onLoad() {
    this.cameraCtx = wx.createCameraContext();
  },

  /** 拍照 */
  takePhoto() {
    this.cameraCtx.takePhoto({
      quality: 'high',
      success: (res) => {
        this.setData({
          previewSrc: res.tempImagePath,
          previewing: true
        });
      },
      fail: () => {
        wx.showToast({ title: '拍照失败，请重试', icon: 'none' });
      }
    });
  },

  /** 确认照片 - 上传分析 */
  async confirmPhoto() {
    if (this.data.analyzing) return;
    this.setData({ analyzing: true });

    try {
      const result = await analyzePalm(this.data.previewSrc);
      getApp().saveToHistory(result);
      wx.navigateTo({
        url: `/pages/result/result?id=${result.id}`
      });
    } catch (err) {
      console.error('分析失败:', err);
      wx.showToast({
        title: err.message || '分析失败，请重试',
        icon: 'none',
        duration: 2500
      });
    } finally {
      this.setData({ analyzing: false });
    }
  },

  /** 重拍 */
  retake() {
    this.setData({ previewSrc: '', previewing: false });
  },

  /** 切换前后摄像头 */
  toggleCamera() {
    const next = this.data.devicePosition === 'back' ? 'front' : 'back';
    this.setData({ devicePosition: next });
  },

  /** 切换闪光灯 */
  toggleFlash() {
    const modes = ['off', 'on', 'auto'];
    const idx = modes.indexOf(this.data.flash);
    this.setData({ flash: modes[(idx + 1) % 3] });
  },

  /** 相机错误 */
  onCameraError(err) {
    console.error('相机错误:', err.detail);
    wx.showModal({
      title: '相机不可用',
      content: '请检查相机权限是否开启',
      confirmText: '去设置',
      success: (res) => {
        if (res.confirm) wx.openSetting();
      }
    });
  }
});
