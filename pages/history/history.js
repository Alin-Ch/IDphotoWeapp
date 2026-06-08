// pages/history/history.js
const { getHistory, removeHistory, clearHistory } = require('../../utils/storage')
const { showToast } = require('../../utils/util')

Page({
  data: { records: [], isEmpty: true },

  onShow() { this.load() },

  load() {
    const records = getHistory()
    const list = records.map(r => {
      const p = r.params || {}
      const thumbSrc = r.standardPath || ''
      return {
        ...r,
        thumbSrc: thumbSrc,
        _sizeLabel: p.sizeName || (p.width && p.height ? p.width + '×' + p.height : ''),
        _bgLabel: p.bgColorName || '',
        _hasHd: !!r.hdPath
      }
    })
    this.setData({ records: list, isEmpty: list.length === 0 })
  },

  viewDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/preview/preview?photoId=' + id })
  },

  deleteRecord(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '删除记录',
      content: '确定要删除吗？',
      success: (r) => {
        if (r.confirm) {
          removeHistory(id)
          this.load()
          showToast('已删除')
        }
      }
    })
  },

  clearAll() {
    wx.showModal({
      title: '清空全部',
      content: '确定清空所有历史吗？不可恢复。',
      success: (r) => {
        if (r.confirm) {
          clearHistory()
          this.load()
          showToast('已清空')
        }
      }
    })
  },

  goToMake() { wx.switchTab({ url: '/pages/index/index' }) }
})
