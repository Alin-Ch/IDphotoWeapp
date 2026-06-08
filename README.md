# HivisionIDPhotos WeChat Mini Program 📸

> 基于 [HivisionIDPhotos](https://github.com/Zeyi-Lin/HivisionIDPhotos) 开源证件照生成引擎的微信小程序前端。

![license](https://img.shields.io/badge/license-MIT-blue)
![vant](https://img.shields.io/badge/UI-Vant_Weapp-07c160)

## ✨ 功能

| 功能 | 说明 |
|------|------|
| **证件照生成** | 上传照片 → 智能抠图 → 选择尺寸/底色 → 生成标准证件照 |
| **尺寸预设** | 一寸、二寸、小一寸、小二寸、签证、护照、身份证 + 自定义尺寸 |
| **背景颜色** | 蓝色 / 白色 / 红色 / 深蓝 / 浅蓝 / 灰色 / 透明底，支持纯色/渐变 |
| **美颜调节** | 美白、亮度、对比度、锐化、饱和度，实时滑动调节 |
| **高清/标准照** | 同时输出标准尺寸照和高清大图 |
| **六寸排版照** | 将证件照排版为六寸冲印照（默认8张/版） |
| **换背景** | 生成后随时更换背景色，无需重新生成 |
| **历史记录** | 自动保存每次生成记录，支持缩略图查看、删除、清空 |
| **保存到相册** | 一键保存到系统相册 |

## 🖼️ 截图



## 📁 项目结构

```
HivisionIDPhotos-weapp/
├── app.js                    # 小程序入口
├── app.json                  # 全局配置 + VantUI 组件注册
├── app.wxss                  # 全局样式
├── project.config.json       # 微信开发者工具配置
├── package.json              # 依赖: @vant/weapp
├── sitemap.json
│
├── assets/icons/             # TabBar 图标
│
├── pages/
│   ├── index/                # 📍 首页 — 制作证件照
│   │   ├── index.js          #  照片选择、尺寸/颜色参数、美颜面板、生成逻辑
│   │   ├── index.wxml        #  布局
│   │   ├── index.wxss        #  样式
│   │   └── index.json
│   │
│   ├── preview/              # 🎨 预览页 — 查看/编辑/保存
│   │   ├── preview.js        #  模式切换、换背景、排版照、保存到相册
│   │   ├── preview.wxml      #  布局（手写Tab）
│   │   ├── preview.wxss      #  样式
│   │   └── preview.json
│   │
│   └── history/              # 📋 历史记录
│       ├── history.js        #  增删查、清空
│       ├── history.wxml      #  卡片列表
│       ├── history.wxss      #  样式
│       └── history.json
│
└── utils/
    ├── api.js                # 🔌 HivisionIDPhotos API 封装
    ├── constants.js          # 📐 尺寸预设、颜色预设、参数常量
    ├── storage.js            # 💾 本地图片文件存储 + 元数据管理
    └── util.js               # 🛠️ 工具函数
```

## 🔌 后端 API 参考

小程序需要配合 [HivisionIDPhotos](https://github.com/Zeyi-Lin/HivisionIDPhotos) 后端使用。后端提供以下 API：

| 接口 | 方法 | 路由 | 用途 |
|------|------|------|------|
| 生成证件照 | `POST` | `/idphoto` | 上传照片 → 返回透明底标准照 + 高清照 |
| 添加背景色 | `POST` | `/add_background` | 透明底 + 颜色 → 合成带底色的证件照 |
| 排版照 | `POST` | `/generate_layout_photos` | 单张证件照 → 六寸排版照 |
| 人像抠图 | `POST` | `/human_matting` | 上传照片 → 返回抠图结果 |

> 详细 API 文档见 [HivisionIDPhotos API Docs](https://github.com/Zeyi-Lin/HivisionIDPhotos/blob/master/docs/api_CN.md)

## 🚀 快速开始

### 1️⃣ 启动后端

```bash
git clone https://github.com/Zeyi-Lin/HivisionIDPhotos.git
cd HivisionIDPhotos
pip install -r requirements.txt
python deploy_api.py
# 服务运行在 http://0.0.0.0:8080
```

### 2️⃣ 配置小程序

```bash
cd HivisionIDPhotos-weapp
npm install
```

然后打开 **微信开发者工具**：
1. 导入 `HivisionIDPhotos-weapp` 目录
2. **工具 → 构建 npm**
3. 修改 `app.js` 中的 `globalData.baseUrl` 为后端地址

### 3️⃣ 运行

- 确保手机/模拟器与后端在同一局域网
- 小程序内点击顶部服务器状态栏，配置后端地址
- 选择照片 → 选尺寸 → 选底色 → 调美颜 → **生成**

## ⚙️ 配置说明

### 服务器地址

在 `app.js` 中配置：

```js
globalData: {
  baseUrl: 'http://192.168.1.100:8080'   // 改为你的后端地址
}
```

也可以在应用内点击状态栏动态修改。

### 微信公众平台

开发阶段需在 **详情 → 本地设置** 中勾选 **「不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书」**。

## 📦 技术栈

- **语言**：JavaScript (ES6+)
- **框架**：微信小程序原生框架
- **UI 组件库**：[Vant Weapp](https://vant-ui.github.io/vant-weapp/) v1.11
- **后端**：[HivisionIDPhotos](https://github.com/Zeyi-Lin/HivisionIDPhotos) (FastAPI + OpenCV)

## 📄 许可证

[MIT License](LICENSE)

## 🙏 致谢

- [HivisionIDPhotos](https://github.com/Zeyi-Lin/HivisionIDPhotos) — 开源证件照生成引擎
- [Vant Weapp](https://vant-ui.github.io/vant-weapp/) — 轻量、可靠的微信小程序 UI 组件库
