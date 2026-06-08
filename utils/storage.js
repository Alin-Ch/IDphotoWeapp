/**
 * 本地存储工具 - 使用文件系统存储图片，storage只存元数据
 * 解决 base64 图片过大导致 setStorageSync exceed max size 问题
 */

const STORAGE_KEYS = {
  HISTORY: 'idphoto_history',
  SETTINGS: 'idphoto_settings'
}

const MAX_RECORDS = 20
const PHOTO_DIR = 'idphoto_images'

/**
 * 获取图片存储目录
 */
function getPhotoDir() {
  return `${wx.env.USER_DATA_PATH}/${PHOTO_DIR}`
}

/**
 * 确保图片目录存在
 */
function ensureDir() {
  try {
    const fm = wx.getFileSystemManager()
    const dir = getPhotoDir()
    try {
      fm.accessSync(dir)
    } catch (e) {
      fm.mkdirSync(dir, true)
    }
  } catch (e) {
    console.error('创建图片目录失败', e)
  }
}

/**
 * 将 base64 保存为本地文件
 * @param {string} base64Str - 后端返回的完整 base64 (含 data:image/ 前缀)
 * @param {string} fileName - 文件名 (不含路径)
 * @returns {string|null} 保存后的文件路径
 */
function saveBase64ToFile(base64Str, fileName) {
  try {
    ensureDir()
    const fm = wx.getFileSystemManager()
    const filePath = `${getPhotoDir()}/${fileName}`

    // 提取纯 base64 数据
    const raw = base64Str.indexOf(',') > -1
      ? base64Str.split(',')[1]
      : base64Str

    const buffer = wx.base64ToArrayBuffer(raw)
    fm.writeFileSync(filePath, buffer)
    return filePath
  } catch (e) {
    console.error('保存图片文件失败', e)
    return null
  }
}

/**
 * 读取本地图片文件为临时路径（用于 image 标签展示）
 * @param {string} filePath
 * @returns {string}
 */
function getImageSrc(filePath) {
  if (!filePath) return ''
  // 如果是 base64 直接返回
  if (filePath.startsWith('data:')) return filePath
  // 如果是文件路径，直接返回（微信小程序支持本地文件路径）
  return filePath
}

/**
 * 删除本地图片文件
 */
function removeImageFile(filePath) {
  try {
    if (filePath && !filePath.startsWith('data:')) {
      const fm = wx.getFileSystemManager()
      fm.unlinkSync(filePath)
    }
  } catch (e) {
    // 忽略删除失败
  }
}

/**
 * 获取所有历史记录
 * @returns {Array}
 */
function getHistory() {
  try {
    const history = wx.getStorageSync(STORAGE_KEYS.HISTORY) || []
    return history
  } catch (e) {
    return []
  }
}

/**
 * 保存一条生成记录
 * 将 base64 图片写入文件系统，storage 只存文件路径+元数据
 */
function addHistory(record) {
  try {
    // 先保存图片到文件系统
    const photoId = record.id

    // 保存标准照
    let standardPath = ''
    if (record.standardBase64) {
      standardPath = saveBase64ToFile(record.standardBase64, `${photoId}_standard.png`)
    }

    // 保存高清照
    let hdPath = ''
    if (record.hdBase64) {
      hdPath = saveBase64ToFile(record.hdBase64, `${photoId}_hd.png`)
    }

    // 保存最终照（带背景）
    let finalPath = ''
    if (record.finalBase64) {
      finalPath = saveBase64ToFile(record.finalBase64, `${photoId}_final.png`)
    }

    // 只存元数据到 storage
    const metaRecord = {
      id: photoId,
      standardPath: standardPath,
      hdPath: hdPath,
      finalPath: finalPath,
      createTime: record.createTime,
      createTimeStr: record.createTimeStr,
      params: record.params || {},
      hasBg: !!finalPath
    }

    const history = getHistory()
    history.unshift(metaRecord)
    const trimmed = history.slice(0, MAX_RECORDS)

    // 删除超出数量的旧图片文件
    if (history.length > MAX_RECORDS) {
      history.slice(MAX_RECORDS).forEach(oldRecord => {
        removeImageFile(oldRecord.standardPath)
        removeImageFile(oldRecord.hdPath)
        removeImageFile(oldRecord.finalPath)
      })
    }

    wx.setStorageSync(STORAGE_KEYS.HISTORY, trimmed)
    return true
  } catch (e) {
    console.error('保存历史记录失败', e)
    return false
  }
}

/**
 * 删除一条历史记录（连带图片文件）
 */
function removeHistory(id) {
  try {
    let history = getHistory()
    const record = history.find(item => item.id === id)
    if (record) {
      removeImageFile(record.standardPath)
      removeImageFile(record.hdPath)
      removeImageFile(record.finalPath)
    }
    history = history.filter(item => item.id !== id)
    wx.setStorageSync(STORAGE_KEYS.HISTORY, history)
    return true
  } catch (e) {
    return false
  }
}

/**
 * 清空所有历史记录（图片文件 + storage）
 */
function clearHistory() {
  try {
    const history = getHistory()
    history.forEach(record => {
      removeImageFile(record.standardPath)
      removeImageFile(record.hdPath)
      removeImageFile(record.finalPath)
    })
    wx.setStorageSync(STORAGE_KEYS.HISTORY, [])
    return true
  } catch (e) {
    return false
  }
}

/**
 * 保存用户设置
 */
function saveSettings(settings) {
  try {
    const oldSettings = getSettings()
    const newSettings = { ...oldSettings, ...settings }
    wx.setStorageSync(STORAGE_KEYS.SETTINGS, newSettings)
    return true
  } catch (e) {
    return false
  }
}

/**
 * 获取用户设置
 */
function getSettings() {
  try {
    return wx.getStorageSync(STORAGE_KEYS.SETTINGS) || {}
  } catch (e) {
    return {}
  }
}

module.exports = {
  STORAGE_KEYS,
  getHistory,
  addHistory,
  removeHistory,
  clearHistory,
  saveSettings,
  getSettings,
  getImageSrc,
  saveBase64ToFile
}
