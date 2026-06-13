# ⌨️ Typewrite 打字练习软件

一款基于纯前端（HTML + CSS + JavaScript）开发的多模式打字练习与游戏化学习工具，集成了传统打字练习、键盘射击、王者荣耀风格 1v5 对战以及诗词飞花令等多种玩法，零依赖、零安装、打开即用。

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)
![No Dependencies](https://img.shields.io/badge/dependencies-zero-brightgreen?style=flat-square)

---

## ✨ 项目特色

- 🎯 **零依赖**：纯原生前端实现，无需 npm/node/构建工具
- 🚀 **即开即用**：直接双击 `index.html` 即可在浏览器中运行
- 🎮 **多模式融合**：练习、射击、对战、诗词一应俱全
- 🇨🇳 **中英文混排**：支持英文单词、短句、古诗文、指法练习
- 🎨 **精美特效**：粒子、动画、音效、护眼配色一应俱全
- 📱 **响应式设计**：兼容桌面与平板浏览器

---

## 📑 目录

- [功能介绍](#-功能介绍)
- [项目结构](#-项目结构)
- [快速开始](#-快速开始)
- [模式说明](#-模式说明)
- [技术栈](#-技术栈)
- [路线图](#-路线图)
- [贡献指南](#-贡献指南)
- [许可证](#-许可证)

---

## 🚀 功能介绍

### 1. 📝 基础打字练习（`index.html`）

经典的打字练习模式，支持多种文本模板：

| 模板 | 说明 |
| --- | --- |
| 英语单词 | 小学英语词汇、星期、月份、颜色、数字 |
| 古诗 | 一年级至六年级的精选古诗词 |
| 英文短句 | 日常英文短句练习 |
| 指法练习 | 分 8 个关卡，从基础键位到大师级 |
| 自定义文件 | 支持上传本地 `.txt` / `.md` 文件 |

特色功能：
- 实时统计 **准确率**、**WPM 速度**、**进度**
- 一键 **全屏模式**，自动显示工具栏
- **斑马纹** 排版，专注当前行
- 支持 **自定义背景图/背景色**

### 2. 🎮 键盘指法大冒险（`game_mode.html`）

类似《王者荣耀》段位设计的打字射击游戏：

- **8 个段位**：倔强青铜 → 秩序白银 → 荣耀黄金 → 尊贵铂金 → 永恒钻石 → 至尊星耀 → 最强王者 → 巅峰王者
- 段位越高，**键位范围越广**、**字母越多**、**掉落速度越快**
- **20 级速度调节**（龟速 → 量子）
- **粒子爆炸**、**子弹轨迹**、**等级提升** 特效
- **生命上限成长** 系统（最高 400）

### 3. ⚔️ 1v5 王者荣耀对战（`battle_mode.html`）

- 玩家 vs 5 名随机英雄（刺客/战士/法师/射手/坦克/辅助）
- 输入指定字母进行攻击
- **连击系统**、**暴击系统**、**残血保护** 机制
- 8 种 **动态天气特效**：下雪、打雷、流星、樱花、极光……
- 内置 **Web Audio** 背景音乐合成
- 段位等级（青铜到王者）难度递增

### 4. 📜 诗词飞花令（`poetry_game.html`）

- 在线加载 **中华古诗词** 题库（基于 [chinese-poetry](https://github.com/chinese-poetry/chinese-poetry) 开源项目）
- 三档难度：简单 / 中等 / 困难
- 输入诗句下联，挑战 **10 道题** 通关
- **连击加分**、**生命系统**（共 12 条命）
- 浮动诗词背景，沉浸式氛围

---

## 📁 项目结构

```
Typewrite/
├── index.html              # 主页 - 基础打字练习入口
├── game_mode.html          # 键盘指法大冒险
├── battle_mode.html        # 1v5 王者荣耀对战
├── poetry_game.html        # 诗词飞花令
├── script.js               # 主页核心逻辑
├── particles.js            # 粒子特效库
├── styles.css              # 全局样式
│
├── default_words.txt       # 默认英语单词词库
├── english_sentences.txt   # 英文短句词库
├── chinese_poems.txt       # 古诗词库
├── finger_exercise.txt     # 指法练习文本
├── example.txt             # 自定义文件示例
│
├── LICENSE                 # MIT 许可证
├── README.md               # 本文件
├── CHANGELOG.md            # 更新日志
├── CONTRIBUTING.md         # 贡献指南
└── .gitignore              # Git 忽略规则
```

---

## 🏁 快速开始

### 方式一：直接打开（最简单）

1. 克隆或下载本仓库
   ```bash
   git clone https://github.com/your-username/Typewrite.git
   ```
2. 进入项目目录
3. 双击 `index.html` 即可在默认浏览器中打开

> 💡 **小贴士**：推荐使用 Chrome / Edge / Firefox 等现代浏览器，体验更佳。

### 方式二：本地服务器（推荐）

部分功能（如诗词飞花令的在线题库）需要通过 HTTP 协议访问，建议启动本地服务器：

```bash
# Python 3
python -m http.server 8000

# Node.js (需安装 http-server)
npx http-server -p 8000

# PHP
php -S localhost:8000
```

随后在浏览器访问 `http://localhost:8000`。

---

## 🎮 模式说明

| 模式 | 入口文件 | 难度 | 推荐人群 |
| --- | --- | --- | --- |
| 基础练习 | `index.html` | ⭐ | 初学者、日常练习 |
| 键盘射击 | `game_mode.html` | ⭐⭐⭐ | 想在游戏中提升速度 |
| 1v5 对战 | `battle_mode.html` | ⭐⭐⭐⭐ | 喜欢 MOBA 和挑战 |
| 诗词飞花令 | `poetry_game.html` | ⭐⭐ | 古诗词爱好者 |

---

## 🛠 技术栈

- **HTML5**：语义化结构
- **CSS3**：动画、过渡、Flex/Grid 布局
- **Vanilla JavaScript**：原生 JS，零依赖
- **Canvas API**：粒子特效绘制
- **Web Audio API**：背景音乐合成
- **Fetch API**：在线诗词题库加载
- **LocalStorage**（可选扩展）：保存历史成绩

---

## 🗺 路线图

- [ ] 添加用户系统与成绩统计
- [ ] 接入云端排行榜
- [ ] 支持自定义词库上传与切换
- [ ] PWA 支持（离线可用）
- [ ] 多语言切换（中/英）
- [ ] 更多游戏模式（成语接龙、代码练习等）

---

## 🤝 贡献指南

欢迎任何形式的贡献！无论是提交 Issue、改进代码、补充词库，还是完善文档。

请阅读 [CONTRIBUTING.md](./CONTRIBUTING.md) 了解详细流程。

### 贡献方向

- 🐛 报告 Bug 或提出功能建议
- 📝 补充古诗词、英文词库
- 🎨 优化 UI/UX、动画效果
- 🌐 翻译文档为其他语言
- ⌨️ 实现新的游戏模式

---

## 📄 许可证

本项目基于 **MIT License** 开源 - 详见 [LICENSE](./LICENSE) 文件。

---

## 🙏 致谢

- 古诗词数据：[chinese-poetry/chinese-poetry](https://github.com/chinese-poetry/chinese-poetry)
- 灵感来源：打字练习类工具、王者荣耀
- 感谢所有贡献者

---

## 📮 联系方式

- 提交 [Issue](../../issues)
- 发起 [Discussion](../../discussions)

---

<p align="center">
  ⭐ 如果这个项目对你有帮助，欢迎 Star 支持！⭐
</p>
