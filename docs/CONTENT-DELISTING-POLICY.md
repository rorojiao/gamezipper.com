# 内容下架执行规范（Content Delisting Policy）

> 版本：2026-12-14（ops P3-11）。单文件唯一版本，历史走 git。
> 背景：2026-12-01 reskin P3 一次性下架 564→227 款，GSC 周点击从 11-20 跌到 1-4，
> 直接造成 12 月流量断崖（-90%）。本规范防止同类事故重演。

## 铁律

1. **禁止一次性大批量下架**。单次下架（含 301 重定向、noindex、删页面、从 games-data 移除）
   每批 ≤ 20 款，每批间隔 ≥ 7 天，观察 GSC 点击/展示无异常再继续。
2. **下架必须先做 URL 处置，再改 games-data / sitemap**。顺序：
   a. 决定每款 URL 的去向（见下）→ b. 写 stub → c. 改 games-data/footer/sitemap → d. IndexNow 提交。
3. **GitHub Pages 无服务器 301，等效实现只有这一种标准 stub**（有替代内容时）：

   ```html
   <!doctype html><html lang="en"><head><meta charset="utf-8">
   <title>Game moved — gamezipper.com</title>
   <link rel="canonical" href="https://gamezipper.com/<TARGET>/">
   <meta http-equiv="refresh" content="0; url=/<TARGET>/">
   <script>location.replace("/<TARGET>/");</script></head>
   <body><p>This game has moved. <a href="/<TARGET>/">Play the new version</a>.</p></body></html>
   ```

   - **不得加 `noindex`**：noindex 会让 Google 把页面踢出索引后停止跟进 refresh，
     链接权重无法传递给目标页（2026-12-14 已批量修复 566 个带 noindex 的 stub）。
   - **无替代内容时才用 noindex**：保留原页 + `<meta name="robots" content="noindex">`，
     不做 refresh；或恢复为软 410 文案页。
4. **stub 目标必须有效**：目标页必须 live（在 sitemap-games.xml 内），禁止链式跳转
   （stub → stub）。每次下架后跑目标有效性校验（参考 ops-rebuild-20261214 的审计方法）。
5. **embed 页同步**：embed-games.html / publisher-partner.html 的 iframe 引用必须同步替换，
   否则第三方站点嵌入了会跳转的 stub（2026-12-14 发现 97/100 嵌入已失效）。
6. **首页/分类页/blog 文案同步**：description、FAQ、title 中提到的游戏名若被下架必须同步改，
   禁止出现"页面推荐 Snake 但 Snake 已下架"的不实文案。

## 每次下架的检查清单

- [ ] 批量 ≤ 20 款且距上批 ≥ 7 天
- [ ] 每款 URL 有明确去向（替代目标 / noindex）
- [ ] stub 符合第 3 条标准格式、无 noindex（有替代时）
- [ ] 目标有效性校验通过（0 死链 0 链式）
- [ ] games-data / game-footer / sitemap 同步
- [ ] embed 页、首页文案、相关 blog 内链同步
- [ ] IndexNow 提交（变更 URL + 重定向 URL）
- [ ] 7 天后核对 GSC（点击、展示、覆盖报告）无异常再开下一批

## 反面案例（2026-12 事故）

- 一次下架 337 款 → Google 重排，周点击 6→1
- 566 个 stub 带 noindex → 权重传递被阻断
- sitemap 1058→577 但旧 URL 仍 200 → 软 404 稀释权重
- embed 页 97 个 iframe 指向 stub → 第三方渠道体验崩坏
