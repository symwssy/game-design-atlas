# 内容维护
- 游戏唯一记录位于 public/games.json。复制记录并设置唯一 id、slug、中文标题及 categories。跨品类只增加标签；关注竞品填写 experienceStatus。
- 将获准使用的 WebP 放入 public/art，coverImage 和 backgroundImage 填相对于 public 的路径，同时维护 ASSET_MANIFEST.md。没有可用封面时填 null，仅在档案索引显示。
- 已核实时长填写 playTime，年限填写 playYears，同步更新显示用 experienceStatus。未提供的字段填 null。themeColor 使用六位 CSS 十六进制颜色。
- 新建 public/content/名称.md，在 public/studies.json 添加唯一 id、slug、gameIds、category、summary、status、contentPath。gameIds 决定详情页归属。正文支持 Markdown 表格、图片、引用、代码、mermaid 围栏和受信任的 HTML video 元素。仅发布作者审核过的内容。
- 横向专题 category 填“横向对比”，gameIds 填两至三款游戏。AI 方案填“AI 玩法”，status 填“设计提案”。
- 公开 PDF 放入 public/documents，文章 attachments 添加含 title、url 的对象，路径为 documents/文件名.pdf。先去除私人联系方式。
- status 可填“已完成”“研究初稿”“设计提案”“待补充”。updatedAt 仅记录真实修订日期。个人项目与教育资料在 public/profile.json。
