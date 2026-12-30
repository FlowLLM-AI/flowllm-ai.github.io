# FlowLLM-AI website

[English site](https://flowllm-ai.github.io/) · [中文站点](https://flowllm-ai.github.io/zh/) · [中文说明](README_ZH.md)

This repository publishes the FlowLLM-AI organization site. The [GitHub profile](https://github.com/FlowLLM-AI/.github/tree/main/profile) and the three project documentation sites have their own publishing workflows.

## Preview

Use Node.js 22 and a static HTTP server. The build has no npm dependencies.

```sh
node build.mjs
node --test
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [English](http://127.0.0.1:8000/) or [简体中文](http://127.0.0.1:8000/zh/). Links under `/AxonX/`, `/flowllm/`, and `/finance-mcp/` resolve on the shared production domain. GitHub Actions adds the three repositories’ combined star and fork counts at build time when GitHub returns the data.

## Edit and verify

- Keep both languages together in [the page template](build.mjs), [examples](src/examples.mjs) and [guides](src/guides.mjs). The browser filters the guide titles locally.
- The [illustration](src/platform.svg) uses inline SVG. Keep IDs unique across the page and test animation pause, reduced motion, both color schemes and mobile widths.
- The [account curves](src/a158.json) come from [AxonX’s synthetic walkthrough](https://github.com/FlowLLM-AI/AxonX/blob/7cb64e362756dec28ee6c556fd52abc57f326ce1/docs/en/workflow.md). Use the all-stock pool and read `daily` from `get_studio_data` for Top 5, 10 and 20. Keep the 25 session dates and round net values to six decimal places.
- The greeting previews the [FlowDemo job](https://flowllm-ai.github.io/flowllm/start/flowdemo/). The timeline follows the [offline news replay](https://flowllm-ai.github.io/finance-mcp/docs/en/replay/). The browser never sends sample commands to a service.
- Pull requests build and test both pages. A successful push to `main` [publishes](.github/workflows/pages.yml) only `dist/` through GitHub Pages.

## Assets

The project marks are from [FlowLLM](https://github.com/FlowLLM-AI/flowllm), [AxonX](https://github.com/FlowLLM-AI/AxonX) and [Finance MCP](https://github.com/FlowLLM-AI/finance-mcp) under [Apache 2.0](public/assets/licenses/Apache-2.0.txt). The illustration adapts the FlowLLM mark. The local Geist Latin font is distributed under the [SIL Open Font License](public/assets/licenses/Geist.txt).
