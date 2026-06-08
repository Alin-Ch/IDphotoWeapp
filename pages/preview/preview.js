// pages/preview/preview.js
const { addBackground, generateLayoutPhoto } = require('../../utils/api')
const { getHistory, addHistory, removeHistory, getImageSrc, saveBase64ToFile } = require('../../utils/storage')
const { showToast } = require('../../utils/util')
const { BG_COLORS } = require('../../utils/constants')

Page({
  data: {
    // 显示用路径 — 全部是带背景的版本
    finalSrc: '',
    displaySrc: '',
    displayLabel: '标准照',

    // 原始透明底路径（用于换背景）
    rawStandardSrc: '',
    rawHdSrc: '',

    photoId: '',
    photoMeta: null,

    // 背景换装
    bgColors: BG_COLORS,
    bgColorStyles: BG_COLORS.map(c => ({
      style: c.hex ? 'background-color:#' + c.hex : 'background-color:#eee;border:2px dashed #ccc'
    })),
    selectedBgIdx: -1,
    renderMode: 0,
    renderModes: [
      { key: 0, name: '纯色' }, { key: 1, name: '上下渐变' }, { key: 2, name: '中心渐变' }
    ],
    changingBg: false,

    // 排版照
    layoutSrc: '',
    generatingLayout: false,

    activeTab: 0,
    saving: false
  },

  onLoad(options) {
    const photoId = options.photoId || ''
    const history = getHistory()
    const record = history.find(item => item.id === photoId)
    if (!record) {
      showToast('未找到照片数据')
      return setTimeout(() => wx.navigateBack(), 1500)
    }

    const p = record.params || {}
    const beauty = p.beauty || {}
    const parts = []
    if (beauty.whitening > 0) parts.push('美白' + beauty.whitening + '%')
    if (beauty.brightness > 0) parts.push('亮度' + beauty.brightness + '%')
    if (beauty.contrast > 0) parts.push('对比度' + beauty.contrast + '%')
    if (beauty.sharpen > 0) parts.push('锐化' + beauty.sharpen + '%')
    if (beauty.saturation > 0) parts.push('饱和度' + beauty.saturation + '%')

    // 原始透明底路径（用于换背景API调用）
    const rawStd = getImageSrc(record.standardPath)
    const rawHd = record.hdPath ? getImageSrc(record.hdPath) : ''

    // 最终显示用（如有背景就用带背景的，否则用透明底）
    const finalSrc = record.finalPath ? getImageSrc(record.finalPath) : rawStd

    this.setData({
      photoId,
      photoMeta: record,
      rawStandardSrc: rawStd,
      rawHdSrc: rawHd,
      finalSrc,
      displaySrc: finalSrc,
      displayLabel: '标准照',
      _sizeLabel: p.sizeName || (p.width && p.height ? p.width + '×' + p.height : ''),
      _bgLabel: p.bgColorName || (p.bgColor ? '#' + p.bgColor : '透明'),
      _beautyLabel: parts.length ? parts.join('、') : '未使用',
      _hasHd: !!record.hdPath
    })
  },

  // ========== 模式切换 ==========
  // 三个模式共用同一张带背景的图，避免透明底与带背景图视觉不一致
  switchMode(e) {
    const mode = e.currentTarget.dataset.mode
    // 始终显示 finalSrc (带背景)，保证背景一致
    const finalSrc = this.data.finalSrc
    const labels = { final: '最终效果', standard: '标准照', hd: '高清照' }
    if (labels[mode]) {
      this.setData({ displaySrc: finalSrc, displayLabel: labels[mode] })
    }
  },

  // ========== 换背景 ==========
  selectBgColor(e) {
    this.setData({ selectedBgIdx: parseInt(e.currentTarget.dataset.index) })
  },

  onRenderModeChange(e) {
    this.setData({ renderMode: parseInt(e.currentTarget.dataset.key) })
  },

  async applyBackground() {
    const { photoMeta, photoId, selectedBgIdx, renderMode } = this.data
    if (selectedBgIdx < 0) return showToast('请选择背景色')
    const color = this.data.bgColors[selectedBgIdx]
    if (!color.hex) return showToast('请选择有效颜色')

    this.setData({ changingBg: true })
    wx.showLoading({ title: '添加背景...', mask: true })

    try {
      if (!photoMeta || !photoMeta.standardPath) {
        throw new Error('照片文件路径不存在')
      }
      const fm = wx.getFileSystemManager()
      const b64 = fm.readFileSync(photoMeta.standardPath, 'base64')
      if (!b64) throw new Error('照片文件读取失败')
      const base64Str = 'data:image/png;base64,' + b64
      const res = await addBackground(base64Str, color.hex, photoMeta.params.dpi || 300, renderMode)
      if (!res || !res.image_base64) {
        throw new Error('后端返回数据异常')
      }

      const newFinalPath = saveBase64ToFile(res.image_base64, photoId + '_final.png')
      if (!newFinalPath) throw new Error('保存文件失败')

      // 更新历史
      removeHistory(photoId)
      const updated = { ...photoMeta, finalPath: newFinalPath, hasBg: true }
      updated.params = { ...photoMeta.params, bgColor: color.hex, bgColorName: color.name }
      addHistory(updated)

      this.setData({
        photoMeta: updated,
        finalSrc: newFinalPath,
        displaySrc: newFinalPath,
        displayLabel: '最终效果',
        changingBg: false
      })
      wx.hideLoading()
      showToast('背景已更换', 'success')
    } catch (err) {
      wx.hideLoading()
      this.setData({ changingBg: false })
      console.error('换背景失败:', err)
      showToast(err.message || '添加背景失败')
    }
  },

  // ========== 排版照 ==========
  async generateLayout() {
    const { photoMeta } = this.data
    if (!photoMeta || !photoMeta.standardPath) return showToast('无照片数据')

    this.setData({ generatingLayout: true })
    wx.showLoading({ title: '生成排版照...', mask: true })

    try {
      // 用带背景的图片（如果没有就用透明底）
      const srcPath = photoMeta.finalPath || photoMeta.standardPath
      const fm = wx.getFileSystemManager()
      const b64 = fm.readFileSync(srcPath, 'base64')
      const base64Str = 'data:image/png;base64,' + b64
      const res = await generateLayoutPhoto(
        base64Str,
        photoMeta.params.height || 413,
        photoMeta.params.width || 295,
        photoMeta.params.dpi || 300
      )

      const layoutPath = saveBase64ToFile(res.image_base64, photoMeta.id + '_layout.png')

      wx.hideLoading()
      this.setData({
        layoutSrc: layoutPath || res.image_base64,
        activeTab: 1,
        generatingLayout: false
      })
    } catch (err) {
      wx.hideLoading()
      this.setData({ generatingLayout: false })
      showToast(err.message || '生成排版照失败')
    }
  },

  // ========== 保存 ==========
  async saveCurrentImage() {
    const src = this.data.displaySrc
    if (!src) return
    this.setData({ saving: true })

    try {
      let savePath = src
      if (savePath.startsWith('data:')) {
        const fm = wx.getFileSystemManager()
        savePath = wx.env.USER_DATA_PATH + '/tmp_save_' + Date.now() + '.jpg'
        const raw = src.split(',')[1]
        fm.writeFileSync(savePath, wx.base64ToArrayBuffer(raw))
      }
      await wx.saveImageToPhotosAlbum({ filePath: savePath })
      showToast('已保存到相册', 'success')
    } catch (err) {
      if (err.errMsg && err.errMsg.indexOf('auth') > -1) {
        wx.showModal({
          title: '提示',
          content: '需要保存到相册的权限',
          success: (r) => { if (r.confirm) wx.openSetting() }
        })
      } else {
        showToast('保存失败: ' + (err.errMsg || ''))
      }
    }
    this.setData({ saving: false })
  },

  saveLayoutImage() {
    const src = this.data.layoutSrc
    if (!src) return showToast('暂无排版照')
    this.setData({ saving: true })

    try {
      let savePath = src
      if (savePath.startsWith('data:')) {
        const fm = wx.getFileSystemManager()
        savePath = wx.env.USER_DATA_PATH + '/tmp_layout_' + Date.now() + '.jpg'
        const raw = src.split(',')[1]
        fm.writeFileSync(savePath, wx.base64ToArrayBuffer(raw))
      }
      wx.saveImageToPhotosAlbum({
        filePath: savePath,
        success: () => showToast('已保存', 'success'),
        fail: (e) => showToast('保存失败'),
        complete: () => this.setData({ saving: false })
      })
    } catch (e) {
      showToast('保存失败')
      this.setData({ saving: false })
    }
  },

  // ========== 预览 ==========
  previewImage() {
    const src = this.data.displaySrc
    if (!src) return

    if (src.startsWith('data:')) {
      // base64 → 临时文件 → 预览
      const fm = wx.getFileSystemManager()
      const tmp = wx.env.USER_DATA_PATH + '/tmp_pv_' + Date.now() + '.png'
      const raw = src.split(',')[1]
      fm.writeFileSync(tmp, wx.base64ToArrayBuffer(raw))
      wx.previewImage({ current: tmp, urls: [tmp] })
    } else {
      wx.previewImage({ current: src, urls: [src] })
    }
  },

  // ========== Tab / 返回 ==========
  onTabTap(e) { this.setData({ activeTab: parseInt(e.currentTarget.dataset.index) }) },
  goBack() { wx.navigateBack() }
})
