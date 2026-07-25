# 妈祖掷圣杯 (Mazu Shengbei) 🏮

基于 React、TypeScript 与 Tailwind CSS 构建的妈祖掷杯问卜与闽台民俗文化 H5 应用。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18.x-blue)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.x-38bdf8)

---

## ✨ 项目特色

### 1. 双模式体验
* **通用版（随心求问）：** 
  * 无每日次数限制，适合日常随心问吉求卜。
  * 支持「心中默念」与「文字输入（20字以内）」两种祈愿方式。
  * 包含标准的概率掷杯（圣杯 50%、笑杯 25%、阴杯 25%）与 3 秒抛物线滚落动画。
* **严肃版（传统规制）：** 
  * 严格遵照闽台传统寺庙规制，每日限额 3 次。
  * **燃香问允：** 必须先向妈祖燃香三拜，并通过「问允阶段（最多 3 次试掷）」获得圣杯，才可进入撰写疏文流程。
  * **拒绝锁定：** 若连续 3 次问允未果，今日将被锁定，需次日方可再次问卜。
  * **多轮追问：** 支持最多 3 轮连续追问，涵盖 9 种综合组合解卦。

### 2. 筊杯皮肤收集系统
* 内置 8 款不同稀有度（普通、稀有、史诗、传说）的特色筊杯皮肤。
* 支持动态穿戴与排序（穿戴中的皮肤固定置顶）。
* *注：通用版可自由切换皮肤，严肃版遵循传统固定使用原木筊杯。*

### 3. 24小时历史记录与解卦报告
* 严肃版记录自动附带传统农历干支历法时辰（如：丙午年 六月初八 午时三刻）。
* 记录本地保留 24 小时，过期自动清理，保护隐私与诚心。

### 4. 纯 Web Audio 音效与分享长图
* 使用 Web Audio API 原生合成掷木撞击声、燃香微响与寺庙磬音。
* 支持生成带妈祖印章、金边框与解卦评语的高清分享长图。

---

## 🛠️ 技术栈

* **前端框架：** React 18 / TypeScript
* **构建工具：** Vite
* **UI 样式：** Tailwind CSS / Lucide React 图标库
* **音频处理：** Native Web Audio API
* **图像生成：** HTML5 Canvas

---

## 🚀 快速开始

### 本地开发

```bash
# 克隆仓库
git clone [https://github.com/jue/mazu-shengbei.git](https://github.com/jue/mazu-shengbei.git)

# 进入目录
cd mazu-shengbei

# 安装依赖
npm install

# 启动开发服务器
npm run dev
