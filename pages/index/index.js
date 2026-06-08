// pages/index/index.js
const { generateIdPhoto, addBackground, testConnection } = require('../../utils/api')
const { addHistory } = require('../../utils/storage')
const { generateId, formatTime, showToast } = require('../../utils/util')
const { PHOTO_SIZES, BG_COLORS } = require('../../utils/constants')

Page({
  data: {
    hasImage: false,
    imagePath: '',

    // 尺寸
    photoSizes: PHOTO_SIZES,
    selectedSizeIndex: 0,
    selectedSize: PHOTO_SIZES[0],
    showCustomSize: false,
    customWidth: 413,
    customHeight: 579,

    // 背景色 (预计算颜色样式避免WXML解析#/特殊字符)
    bgColors: BG_COLORS,
    selectedBgIndex: 0,
    selectedBg: BG_COLORS[0],
    colorStyles: BG_COLORS.map(c => ({
      style: c.hex ? 'background-color:#' + c.hex : 'background-color:#eee;border:2px dashed #ccc'
    })),
    renderMode: 0,
    renderModes: [
      { key: 0, name: '纯色' },
      { key: 1, name: '上下渐变' },
      { key: 2, name: '中心渐变' }
    ],

    // 美颜
    beautyOpen: false,
    beauty: { whitening: 0, brightness: 0, contrast: 0, sharpen: 0, saturation: 0 },
    beautyItems: [
      { k: 'whitening', l: '美白' },
      { k: 'brightness', l: '亮度' },
      { k: 'contrast', l: '对比度' },
      { k: 'sharpen', l: '锐化' },
      { k: 'saturation', l: '饱和度' }
    ],

    dpi: 300,
    hd: true,

    serverConnected: false,
    showServerConfig: false,
    serverUrl: '',
    generating: false
  },

  onLoad() {
    const app = getApp()
    const u = app.globalData.baseUrl || 'http://localhost:8080'
    this.setData({ serverUrl: u })
    this.checkServer()
  },

  // ========== 服务器 ==========
  openServerConfig() { this.setData({ showServerConfig: true }) },
  closeServerConfig() { this.setData({ showServerConfig: false }) },

  checkServer() {
    if (!this.data.serverUrl) return
    testConnection().then(ok => this.setData({ serverConnected: ok }))
  },

  onServerUrlInput(e) {
    this.setData({ serverUrl: e.detail.value })
  },

  saveServerUrl() {
    getApp().globalData.baseUrl = this.data.serverUrl
    this.setData({ showServerConfig: false })
    this.checkServer()
    showToast('服务器地址已保存', 'success')
  },

  // ========== 图片 ==========
  chooseImage() {
    wx.chooseMedia({
      count: 1, mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: (res) => {
        const f = res.tempFiles[0]
        this.setData({ hasImage: true, imagePath: f.tempFilePath })
      },
      fail: (err) => {
        if (err.errMsg.indexOf('cancel') === -1) showToast('选择图片失败')
      }
    })
  },

  removeImage() { this.setData({ hasImage: false, imagePath: '' }) },

  // ========== 尺寸 ==========
  onSizeSelect(e) {
    const idx = parseInt(e.currentTarget.dataset.index)
    // 最后一项是"自定义"
    const sizes = this.data.photoSizes
    if (idx === sizes.length - 1) {
      this.setData({ showCustomSize: true })
      return
    }
    this.setData({ selectedSizeIndex: idx, selectedSize: sizes[idx] })
  },

  openCustomSize() { this.setData({ showCustomSize: true }) },
  closeCustomSize() {
    this.setData({ showCustomSize: false })
  },
  onCustomWidthInput(e) { this.setData({ customWidth: parseInt(e.detail.value) || 0 }) },
  onCustomHeightInput(e) { this.setData({ customHeight: parseInt(e.detail.value) || 0 }) },

  applyCustomSize() {
    const { customWidth: w, customHeight: h } = this.data
    if (w < 100 || h < 100 || w > 3000 || h > 3000) {
      showToast('尺寸范围：100~3000像素')
      return
    }
    if (w && h) {
      this.setData({
        selectedSizeIndex: -1,
        selectedSize: { key: 'custom', name: '自定义', width: w, height: h, desc: w + '×' + h }
      })
    }
  },

  // ========== 背景色 ==========
  onBgSelect(e) {
    const idx = parseInt(e.currentTarget.dataset.index)
    this.setData({ selectedBgIndex: idx, selectedBg: this.data.bgColors[idx] })
  },

  onRenderModeChange(e) {
    this.setData({ renderMode: parseInt(e.currentTarget.dataset.key) })
  },

  // ========== 美颜 ==========
  toggleBeauty() { this.setData({ beautyOpen: !this.data.beautyOpen }) },
  onBeautySliderChange(e) {
    this.setData({ ['beauty.' + e.currentTarget.dataset.field]: e.detail.value })
  },
  resetBeauty() {
    this.setData({ beauty: { whitening: 0, brightness: 0, contrast: 0, sharpen: 0, saturation: 0 } })
    showToast('美颜已重置')
  },

  // ========== 生成 ==========
  generate() {
    if (!this.data.hasImage) return showToast('请先选择一张照片')
    if (!getApp().globalData.baseUrl) return showToast('请先配置服务器地址')

    this.setData({ generating: true })
    wx.showLoading({ title: '正在生成...', mask: true })

    const { selectedSize, selectedBg, beauty, dpi, hd, imagePath, renderMode } = this.data
    const mapB = (v, max) => Math.round(v / 100 * max)

    const params = {
      height: selectedSize.height,
      width: selectedSize.width, dpi, hd,
      whiteningStrength: mapB(beauty.whitening, 1000),
      brightnessStrength: Math.round(beauty.brightness / 100 * 30),
      contrastStrength: Math.round(beauty.contrast / 100 * 30),
      sharpenStrength: mapB(beauty.sharpen, 100),
      saturationStrength: mapB(beauty.saturation, 100)
    }

    generateIdPhoto(imagePath, params)
      .then(res => {
        const now = Date.now()
        const photoData = {
          id: generateId(),
          standardBase64: res.image_base64_standard,
          hdBase64: res.image_base64_hd || '',
          createTime: now,
          createTimeStr: formatTime(now),
          params: {
            width: selectedSize.width,
            height: selectedSize.height,
            sizeName: selectedSize.name,
            bgColor: selectedBg.hex,
            bgColorName: selectedBg.name,
            beauty: { ...beauty },
            dpi
          },
          hasBg: false,
          finalBase64: ''
        }

        if (selectedBg.hex) {
          wx.showLoading({ title: '添加背景色...', mask: true })
          return addBackground(res.image_base64_standard, selectedBg.hex, dpi, renderMode)
            .then(bgRes => {
              photoData.finalBase64 = bgRes.image_base64
              photoData.hasBg = true
              return photoData
            })
        }
        photoData.finalBase64 = res.image_base64_standard
        return photoData
      })
      .then(photoData => {
        addHistory(photoData)
        wx.hideLoading()
        this.setData({ generating: false })
        wx.navigateTo({ url: '/pages/preview/preview?photoId=' + photoData.id })
      })
      .catch(err => {
        wx.hideLoading()
        this.setData({ generating: false })
        console.error('生成失败:', err)
        const msg = err.code === 'TIMEOUT' ? '处理超时，请稍后重试' :
          err.code === 'FACE_ERROR' ? '未检测到清晰人脸，请换一张照片' : (err.message || '生成失败')
        showToast(msg)
      })
  }
})
