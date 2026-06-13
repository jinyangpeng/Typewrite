# 贡献指南

感谢你考虑为 **Typewrite** 做出贡献！🎉

无论是修复 Bug、添加新功能、改进文档，还是补充词库，我们都热烈欢迎。

## 📋 目录

- [行为准则](#-行为准则)
- [如何贡献](#-如何贡献)
- [开发流程](#-开发流程)
- [代码规范](#-代码规范)
- [提交规范](#-提交规范)
- [Issue 指南](#-issue-指南)
- [PR 指南](#-pr-指南)

---

## 🌟 行为准则

- 保持友善与尊重
- 欢迎新手，耐心解答
- 接受建设性意见
- 关注问题本身，避免人身攻击

---

## 🛠 如何贡献

### 我能做什么？

| 类型 | 说明 |
| --- | --- |
| 🐛 报告 Bug | 在 [Issues](../../issues) 中提交 Bug 报告 |
| 💡 提出新功能 | 在 [Issues](../../issues) 中提交 Feature Request |
| 📝 完善文档 | 改进 README、注释、示例 |
| 🎨 优化 UI/UX | 改进界面、动画、交互 |
| ⌨️ 添加新模式 | 实现新的游戏或练习模式 |
| 📚 补充词库 | 添加古诗词、英文短句、词组 |
| 🌐 翻译 | 将项目翻译为其他语言 |

---

## 💻 开发流程

### 1. Fork 仓库

点击右上角 **Fork** 按钮，将项目复制到你的账号下。

### 2. 克隆到本地

```bash
git clone https://github.com/your-username/Typewrite.git
cd Typewrite
```

### 3. 创建分支

```bash
git checkout -b feature/your-feature-name
# 或
git checkout -b fix/your-bug-fix
```

### 4. 启动本地服务器

由于使用纯前端开发，建议通过 HTTP 服务器访问：

```bash
# Python 3
python -m http.server 8000

# 或使用 Node.js
npx http-server -p 8000
```

打开浏览器访问 `http://localhost:8000`。

### 5. 开发与测试

- 修改代码后 **手动测试** 受影响的功能
- 确认没有破坏现有功能
- 兼容主流浏览器（Chrome / Edge / Firefox / Safari）

### 6. 提交与推送

```bash
git add .
git commit -m "feat: 添加 XXX 功能"
git push origin feature/your-feature-name
```

### 7. 创建 Pull Request

回到 GitHub，点击 **Compare & pull request**，填写 PR 模板，提交。

---

## 📏 代码规范

### JavaScript

- 使用 **2 空格** 缩进
- 使用 **单引号** 字符串
- 函数与变量使用 **驼峰命名**（`camelCase`）
- 类使用 **大驼峰命名**（`PascalCase`）
- 常量使用 **全大写 + 下划线**（`UPPER_SNAKE_CASE`）
- 避免全局变量，必要时使用命名空间
- 添加必要的注释，特别是复杂逻辑

### HTML / CSS

- HTML 标签小写，属性使用双引号
- CSS 类名使用 **短横线**（kebab-case）`game-container`
- 避免使用 `!important`
- 优先使用 CSS 变量定义主题色

### 文件组织

- 每个功能独立 HTML 文件
- 通用样式集中在 `styles.css`
- 工具类脚本（如 `particles.js`）单独成文件

---

## 📝 提交规范

使用 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/) 规范：

```
<type>(<scope>): <subject>

<body>

<footer>
```

### 常用 type

| type | 说明 |
| --- | --- |
| `feat` | 新功能 |
| `fix` | 修复 Bug |
| `docs` | 文档变更 |
| `style` | 代码格式（不影响功能） |
| `refactor` | 重构（既不是新功能也不是 Bug 修复） |
| `perf` | 性能优化 |
| `test` | 添加测试 |
| `chore` | 构建/工具变更 |

### 示例

```bash
git commit -m "feat(game): 添加键盘射击游戏暴击特效"
git commit -m "fix(battle): 修复 1v5 模式英雄 AI 卡顿问题"
git commit -m "docs: 更新 README 使用说明"
```

---

## 🐛 Issue 指南

提交 Issue 前，请：

1. 🔍 **搜索已有 Issue**，避免重复
2. 📌 **使用合适的模板**（Bug 报告 / 功能建议）
3. 📝 **提供完整信息**：
   - 浏览器版本、操作系统
   - 复现步骤
   - 期望行为 vs 实际行为
   - 截图或录屏（如适用）

---

## 🔀 PR 指南

提交 PR 前，请确认：

- [ ] 代码已通过自测
- [ ] 提交信息遵循规范
- [ ] 相关文档已更新
- [ ] 没有引入新的 Lint 错误
- [ ] 解决了对应的 Issue（如有）
- [ ] 截图 / 录屏展示改动效果（如涉及 UI）

PR 标题建议格式：

```
[类型] 简短描述
```

例如：
- `[Feature] 添加成语接龙游戏模式`
- `[Fix] 修复诗词飞花令加载失败问题`
- `[Docs] 完善 README 截图说明`

---

## 📦 添加词库

如果你想贡献新的练习文本：

1. **古诗词**：遵循 `chinese_poems.txt` 现有格式
2. **英文短句**：每行一句，避免过长
3. **指法练习**：按照键位分区，难度递进

格式示例：

```
静夜思
李白
床前明月光，
疑是地上霜。
举头望明月，
低头思故乡。
```

---

## ❓ 遇到问题？

- 在 [Discussions](../../discussions) 中提问
- 查阅已有的 [Issues](../../issues)
- 阅读 [README.md](./README.md) 了解项目

---

再次感谢你的贡献！ 🙌
