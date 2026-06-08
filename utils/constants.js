/**
 * 证件照尺寸预设
 * key: 标识符, name: 显示名称, width/height: 像素尺寸, desc: 描述
 */
const PHOTO_SIZES = [
  { key: '1inch', name: '一寸', width: 295, height: 413, desc: '25×35mm' },
  { key: '2inch', name: '二寸', width: 413, height: 579, desc: '35×49mm' },
  { key: 'small1inch', name: '小一寸', width: 260, height: 378, desc: '22×32mm' },
  { key: 'small2inch', name: '小二寸', width: 390, height: 567, desc: '33×48mm' },
  { key: 'visa', name: '签证 (美签)', width: 600, height: 600, desc: '51×51mm' },
  { key: 'passport', name: '护照', width: 354, height: 472, desc: '30×40mm' },
  { key: 'idcard', name: '身份证', width: 358, height: 441, desc: '26×32mm' },
  { key: 'custom', name: '自定义', width: 413, height: 579, desc: '' }
]

/**
 * 背景颜色预设
 * key: 标识符, name: 显示名称, hex: 十六进制颜色值(不含#), desc: 描述
 */
const BG_COLORS = [
  { key: 'blue', name: '蓝色', hex: '438edb', desc: '常用标准蓝' },
  { key: 'white', name: '白色', hex: 'ffffff', desc: '常用标准白' },
  { key: 'red', name: '红色', hex: 'e84646', desc: '常用标准红' },
  { key: 'darkBlue', name: '深蓝', hex: '1a4e8c', desc: '驾驶证专用' },
  { key: 'lightBlue', name: '浅蓝', hex: 'a0c4e8', desc: '渐变浅蓝' },
  { key: 'gray', name: '灰色', hex: 'cccccc', desc: '身份证备用' },
  { key: 'transparent', name: '透明底', hex: '', desc: '无背景' }
]

/**
 * 抠图模型选项
 */
const MATTING_MODELS = [
  { key: 'modnet_photographic_portrait_matting', name: 'MODNet(人像)' },
  { key: 'hivision_modnet', name: 'Hivision MODNet' },
  { key: 'rmbg-1.4', name: 'RMBG 1.4' },
  { key: 'birefnet-v1-lite', name: 'BirefNet Lite' }
]

/**
 * 人脸检测模型选项
 */
const FACE_MODELS = [
  { key: 'mtcnn', name: 'MTCNN' },
  { key: 'retinaface-resnet50', name: 'RetinaFace ResNet50' }
]

/**
 * 美颜参数范围
 */
const BEAUTY_RANGES = {
  whitening: { min: 0, max: 100, defaultValue: 0, step: 1 },
  brightness: { min: -100, max: 100, defaultValue: 0, step: 1 },
  contrast: { min: -100, max: 100, defaultValue: 0, step: 1 },
  sharpen: { min: 0, max: 100, defaultValue: 0, step: 1 },
  saturation: { min: 0, max: 100, defaultValue: 0, step: 1 }
}

/**
 * API 错误消息
 */
const API_ERRORS = {
  NETWORK: '网络连接失败，请检查网络配置',
  SERVER: '服务器处理出错，请重试',
  FACE: '未检测到人脸，请选择包含清晰正脸的照片',
  TIMEOUT: '请求超时，请检查服务器状态',
  SIZE: '照片尺寸不符合要求'
}

module.exports = {
  PHOTO_SIZES,
  BG_COLORS,
  MATTING_MODELS,
  FACE_MODELS,
  BEAUTY_RANGES,
  API_ERRORS
}
