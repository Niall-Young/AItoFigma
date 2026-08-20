# AI to Figma

[English README](README.md)

`ai-to-figma` 是一个以 Codex 为首要验证环境的 Agent Skill。它会把产品需求、参考图片或 Figma 参考画板整理成可捕获的静态 HTML，然后通过 Figma MCP code-to-canvas 直接写入 Figma Design 文件。

## 核心保证

- PC Web 画板固定宽 1440 px，最小高 900 px。
- Mobile 画板固定宽 375 px、最小高 812 px，并包含可编辑的 iOS Status Bar 和 Home Indicator。
- 先写 `design.md`，再实现 HTML。
- 已存在的品牌 Logo 只使用第一方原件，不调用生图。
- 需要透明的生成主体从纯白底或对比色纯色底开始，再在本地去底。
- HTML 必须先本地预览和检查，才能发送到 Figma。
- 必须回读 Figma 结构和截图后才能报告成功。

## 安装

仓库根目录就是 Skill 根目录。将它复制或链接到 Codex Skills 目录：

```bash
ln -s /AItoFigma/绝对路径 "${CODEX_HOME:-$HOME/.codex}/skills/ai-to-figma"
```

调用前需要连接 Figma MCP。只有透明图片处理依赖 Python 与 Pillow：

```bash
python3 -m pip install -r requirements-image.txt
```

HTML 脚手架与预览服务没有第三方 Node 依赖。

## 调用示例

```text
使用 $ai-to-figma 设计一个 1440 宽的数据分析落地页，并推送到这个 Figma 文件：<目标 URL>。
```

```text
使用 $ai-to-figma 把这张截图高保真还原成 375 宽的 iOS 页面，包含完整 Status Bar 和 Home Indicator，然后推送到 Figma。
```

```text
使用 $ai-to-figma 把这个 Figma 画板作为视觉语言参考，重新规划一个 onboarding 页面，并新建 Figma Design 文件承载结果。
```

更多示例见 [examples/prompts.md](examples/prompts.md)。

## 开发与验证

```bash
npm test
python3 "${CODEX_HOME:-$HOME/.codex}/skills/.system/skill-creator/scripts/quick_validate.py" .
```

端到端验证需要新建一个测试 Figma Design 文件，分别捕获一个 Web 页面和一个 iOS 长页面，再用 Figma 元数据与截图核对。Capture ID 只能使用一次，测试文件不会自动删除。

## 限制

- 仅支持 Figma Design，不支持 FigJam、Slides 和 Make。
- 找不到官方 Logo 时停止，不会臆造。
- 要求身份完全一致的产品、人物或包装必须提供原件或第一方资产。
- 玻璃、烟雾等真实半透明主体可能需要用户提供 alpha 原件，或另行确认原生透明生成路径。

使用 MIT License，详见 [LICENSE](LICENSE)。
