# haifeng 的技术博客

[访问博客](https://lehaifeng000.github.io/) · FPGA 布局布线、网络配置、服务器运维和机器学习实践。

- [FPGA 布局布线中如何为多接收端信号构建路由树](https://lehaifeng000.github.io/posts/fpga-multi-sink-routing/index.html)
- [用双 WAN 路由器把内网和上网分开](https://lehaifeng000.github.io/posts/dual-wan-policy-routing/index.html)
- [用 NumPy 手写一个 BP 神经网络](https://lehaifeng000.github.io/posts/numpy-bp/index.html)

[魔兽专栏](https://lehaifeng000.github.io/wow/index.html) · 从乌鸦岭到塞拉摩，三辑共 16 篇

专栏目录在 `docs/wow/index.html`，配图在 `docs/wow/images/`。故事沿用博客文章模板，放在 `docs/posts/wow-主题/index.html`，以便共用阅读量和评论。新增故事时在专栏目录加入指向 `../posts/wow-主题/index.html` 的相对链接，并更新上一篇的导航。

[博客访问计数和评论](counter/README.md)

## 搜索收录

新增或修改文章后，在仓库根目录运行 `python -B tools/sync_search.py`。脚本从首页和魔兽专栏已列出的文章生成 `sitemap.xml`、`sitemap.txt`、`robots.txt`、规范网址和结构化数据。`python -B tools/sync_search.py --check` 可以检查这些文件是否已同步。

在 Google Search Console 提交 [纯文本地图](https://lehaifeng000.github.io/sitemap.txt)，在 Bing Webmaster Tools 提交 [XML 地图](https://lehaifeng000.github.io/sitemap.xml)。两份地图由同一批规范网址生成。GitHub Pages 用现有网址的 URL 前缀资源，验证文件放在发布目录 `docs/` 中。

GitHub Pages 部署完成后，用 `python -B tools/submit_indexnow.py <文章规范网址>` 通知支持 IndexNow 的搜索引擎。一次可以传入多个新增或更新的网址。首次接入时，用 `--all` 提交站点地图中的所有网址。
