/**
 * HivisionIDPhotos 后端 API 封装
 */
const app = getApp()

function getBaseUrl() {
  const g = app.globalData || {}
  return g.baseUrl || ''
}

/** 生成证件照(底透明) - 上传文件 */
function generateIdPhoto(filePath, params = {}) {
  return new Promise((resolve, reject) => {
    const baseUrl = getBaseUrl()
    if (!baseUrl) return reject({ code: 'NETWORK', message: '请先配置服务器地址' })

    const fd = {}
    const set = (k, v) => { fd[k] = String(v) }
    set('height', params.height || 413)
    set('width', params.width || 295)
    set('human_matting_model', params.humanMattingModel || 'modnet_photographic_portrait_matting')
    set('face_detect_model', params.faceDetectModel || 'mtcnn')
    set('hd', params.hd !== false)
    set('dpi', params.dpi || 300)
    set('face_align', params.faceAlign || false)
    set('head_measure_ratio', params.headMeasureRatio || 0.2)
    set('head_height_ratio', params.headHeightRatio || 0.45)
    set('top_distance_max', params.topDistanceMax || 0.12)
    set('top_distance_min', params.topDistanceMin || 0.10)
    set('whitening_strength', params.whiteningStrength || 0)
    set('brightness_strength', params.brightnessStrength || 0)
    set('contrast_strength', params.contrastStrength || 0)
    set('sharpen_strength', params.sharpenStrength || 0)
    set('saturation_strength', params.saturationStrength || 0)

    wx.uploadFile({
      url: `${baseUrl}/idphoto`,
      filePath,
      name: 'input_image',
      formData: fd,
      timeout: 120000,
      success(res) {
        try {
          const data = JSON.parse(res.data)
          data.status === true ? resolve(data) : reject({ code: 'FACE_ERROR', message: '未检测到清晰人脸或处理失败' })
        } catch (e) {
          reject({ code: 'PARSE_ERROR', message: '响应解析失败' })
        }
      },
      fail(err) {
        reject({
          code: err.errMsg && err.errMsg.indexOf('timeout') > -1 ? 'TIMEOUT' : 'NETWORK',
          message: err.errMsg && err.errMsg.indexOf('timeout') > -1 ? '处理超时' : '网络请求失败'
        })
      }
    })
  })
}

/** 添加背景色 - 用 wx.request 发送 base64 */
function addBackground(rawBase64, color, dpi = 300, render = 0) {
  return new Promise((resolve, reject) => {
    const baseUrl = getBaseUrl()
    if (!baseUrl) return reject({ code: 'NETWORK', message: '请先配置服务器地址' })
    // 去掉 data:image/... 前缀
    const b64 = rawBase64.indexOf(',') > -1 ? rawBase64.split(',')[1] : rawBase64

    wx.request({
      url: `${baseUrl}/add_background`,
      method: 'POST',
      header: { 'content-type': 'application/x-www-form-urlencoded' },
      data: { input_image_base64: b64, color: color, dpi: dpi, render: render },
      timeout: 60000,
      success(res) {
        if (res.data && res.data.status === true) {
          resolve(res.data)
        } else {
          reject({ code: 'BG_ERROR', message: '添加背景色失败', raw: res.data })
        }
      },
      fail(err) {
        reject({ code: 'NETWORK', message: '网络请求失败' })
      }
    })
  })
}

/** 生成六寸排版照 - 用 wx.request 发送 base64 */
function generateLayoutPhoto(rawBase64, height = 413, width = 295, dpi = 300) {
  return new Promise((resolve, reject) => {
    const baseUrl = getBaseUrl()
    if (!baseUrl) return reject({ code: 'NETWORK', message: '请先配置服务器地址' })
    const b64 = rawBase64.indexOf(',') > -1 ? rawBase64.split(',')[1] : rawBase64

    wx.request({
      url: `${baseUrl}/generate_layout_photos`,
      method: 'POST',
      header: { 'content-type': 'application/x-www-form-urlencoded' },
      data: { input_image_base64: b64, height: height, width: width, dpi: dpi },
      timeout: 60000,
      success(res) {
        res.data && res.data.status === true ? resolve(res.data) : reject({ code: 'LAYOUT_ERROR', message: '生成排版照失败' })
      },
      fail(err) {
        reject({ code: 'NETWORK', message: '网络请求失败' })
      }
    })
  })
}

/** 测试连接: 直接用 GET 请求根路径检查服务器是否可达 */
function testConnection() {
  return new Promise((resolve) => {
    const baseUrl = getBaseUrl()
    if (!baseUrl) return resolve(false)
    wx.request({
      url: baseUrl,
      method: 'GET',
      timeout: 5000,
      complete(res) {
        resolve(res.statusCode && res.statusCode > 0)
      }
    })
  })
}

module.exports = { getBaseUrl, generateIdPhoto, addBackground, generateLayoutPhoto, testConnection }
