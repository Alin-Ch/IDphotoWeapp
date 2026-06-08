/**
 * 通用工具函数
 */

/**
 * 生成唯一ID
 */
function generateId() {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substring(2, 8)
  return `${timestamp}-${random}`
}

/**
 * 格式化时间戳
 * @param {number} timestamp - 时间戳（毫秒）
 * @param {string} format - 格式模板，默认 'YYYY-MM-DD HH:mm'
 * @returns {string}
 */
function formatTime(timestamp, format = 'YYYY-MM-DD HH:mm') {
  const date = new Date(timestamp)
  const pad = (n) => n.toString().padStart(2, '0')
  const map = {
    YYYY: date.getFullYear(),
    MM: pad(date.getMonth() + 1),
    DD: pad(date.getDate()),
    HH: pad(date.getHours()),
    mm: pad(date.getMinutes()),
    ss: pad(date.getSeconds())
  }
  let result = format
  Object.keys(map).forEach(key => {
    result = result.replace(key, map[key])
  })
  return result
}

/**
 * 格式化文件大小
 * @param {number} bytes
 * @returns {string}
 */
function formatSize(bytes) {
  if (!bytes) return '未知'
  if (bytes < 1024) return bytes + 'B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + 'KB'
  return (bytes / (1024 * 1024)).toFixed(1) + 'MB'
}

/**
 * 获取尺寸名称
 * @param {number} width
 * @param {number} height
 * @returns {string}
 */
function getSizeName(width, height) {
  const { PHOTO_SIZES } = require('./constants')
  const matched = PHOTO_SIZES.find(s => s.width === width && s.height === height)
  return matched ? matched.name : `${width}×${height}`
}

/**
 * 获取颜色名称
 * @param {string} hex - 十六进制颜色值（不含#）
 * @returns {string}
 */
function getColorName(hex) {
  const { BG_COLORS } = require('./constants')
  const matched = BG_COLORS.find(c => c.hex === hex)
  return matched ? matched.name : (hex ? `#${hex}` : '透明')
}

/**
 * 防抖
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
function debounce(fn, delay = 500) {
  let timer = null
  return function (...args) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      fn.apply(this, args)
      timer = null
    }, delay)
  }
}

/**
 * wx.showToast 封装
 */
function showToast(title, icon = 'none') {
  wx.showToast({
    title: title,
    icon: icon,
    duration: 2000
  })
}

/**
 * wx.showModal 封装
 */
function showConfirm(title, content) {
  return new Promise((resolve) => {
    wx.showModal({
      title: title || '提示',
      content: content || '',
      success(res) {
        resolve(res.confirm)
      }
    })
  })
}

module.exports = {
  generateId,
  formatTime,
  formatSize,
  getSizeName,
  getColorName,
  debounce,
  showToast,
  showConfirm
}
