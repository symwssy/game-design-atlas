# 司宇萌 · 游戏策划作品集
Node 24，Vite、ES Modules、Markdown、按需加载 Mermaid。使用 hash 路由，详情链接可直接刷新。

## 开发与验收
在仓库根目录执行 npm ci，再执行 npm run dev -- --port 4173。打开 http://127.0.0.1:4173/ 。npm run build 生成 dist，可部署于子目录。在开发服务运行时执行 npm test，使用本机 Edge 与 Playwright，在 evidence 中保存截图和运行记录。可设置 TEST_URL 和 BROWSER_CHANNEL。

## 发布
GitHub 仓库 Settings → Pages → Source 选择 GitHub Actions。推送 main 触发 .github/workflows/pages.yml，仅上传 dist。公开履历依据已提供信息编写，未附原始简历。研究文档由作者审定后再改为已完成。

参阅 CONTENT_GUIDE.md 和 ASSET_MANIFEST.md。
