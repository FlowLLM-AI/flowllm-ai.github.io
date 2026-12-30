# FlowLLM-AI 官网

[中文站点](https://flowllm-ai.github.io/zh/) · [English site](https://flowllm-ai.github.io/) · [English guide](README.md)

本仓库发布 FlowLLM-AI 的组织官网。[GitHub 组织首页](https://github.com/FlowLLM-AI/.github/tree/main/profile)和三个项目的文档站分别发布。

## 本地预览

使用 Node.js 22 和静态 HTTP 服务。构建无需安装 npm 依赖。

```sh
node build.mjs
node --test
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

打开[简体中文](http://127.0.0.1:8000/zh/)或 [English](http://127.0.0.1:8000/)。`/AxonX/`、`/flowllm/` 和 `/finance-mcp/` 下的文档由线上共用域名提供。GitHub Actions 在构建时读取三个项目的星标和派生仓库数量，获取成功后在首屏展示合计值。

## 编辑与验证

- 在[页面模板](build.mjs)、[交互示例](src/examples.mjs)和[指南](src/guides.mjs)中同步修改两种语言。搜索在浏览器内筛选指南标题。
- [首屏插图](src/platform.svg)使用内联 SVG。检查整页 ID 唯一、动画暂停、减少动态效果、深浅色和手机布局。
- [净值曲线](src/a158.json)来自 [AxonX 的模拟回测](https://github.com/FlowLLM-AI/AxonX/blob/7cb64e362756dec28ee6c556fd52abc57f326ce1/docs/zh/workflow.md)。选择全市场股票池，分别读取 Top 5、10、20 的 `get_studio_data` 返回值中的 `daily`，保留 25 个交易日，净值四舍五入到小数点后六位。
- 问候示例展示 [FlowDemo 作业](https://flowllm-ai.github.io/flowllm/zh/start/flowdemo/)的预期回复。时间轴沿用[离线新闻回放](https://flowllm-ai.github.io/finance-mcp/docs/zh/replay/)的接收时间。浏览器不会向服务发送示例命令。
- 拉取请求会构建并测试中英文页面。推送到 `main` 且检查通过后，[发布流程](.github/workflows/pages.yml)只把 `dist/` 部署到 GitHub Pages。

## 资源

项目图标来自 [FlowLLM](https://github.com/FlowLLM-AI/flowllm)、[AxonX](https://github.com/FlowLLM-AI/AxonX) 和 [Finance MCP](https://github.com/FlowLLM-AI/finance-mcp)，适用 [Apache 2.0](public/assets/licenses/Apache-2.0.txt)。首屏插图根据 FlowLLM 标志绘制。随站点分发的 Geist 拉丁字体使用 [SIL 开放字体许可](public/assets/licenses/Geist.txt)。
