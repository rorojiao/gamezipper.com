# Bing 渠道运营（Bing Webmaster Tools 接入与基线）

> 2026-12-14（ops P3-13）。单文件唯一版本。

## 为什么 Bing 是当前的优先级渠道

- 12 月 Google 周点击崩至 1-4 的同时，**Bing 周 UV 仅回落 ~35%**（W46=112 → W49=69），
  是最稳定的搜索渠道；BI 近 30 天 referrer 口径 Bing 已超 Google 成为第一搜索来源。
- IndexNow（Bing 系）一直健康，提交即被 Bing 快速重新抓取——这是我们当前对 Bing 的
  主要杠杆，必须保持每次内容变更后提交。

## Bing 流量基线（BI analytics.db，2026-12-14 提取）

周 UV：W41=79 → W43=182（峰值）→ W46=112 → W48=68 → W49=69。
近 30 天 Bing 落地页 Top：首页 87 PV、embed-games.html 29、blog/games-like-krunker 29、
blog/minefun-io-wiki 24、blog/games-like-valorant-free 23、blog/free-antistress-online 22、
blog/best-free-sandbox-games-browser 16。
**结论：blog 长尾 + embed 页是 Bing 流量主入口**，内容运营应优先保证这两类页面的
Bing 友好（真实 lastmod、IndexNow 即时提交、无死链）。

## Bing Webmaster Tools 接入（待人工一步）

BWT API 需要站点所有权验证，当前仓库无验证文件、无 API key，无法自动接入。
人工步骤（约 5 分钟）：
1. 登录 https://www.bing.com/webmasters （用站点持有者的 Microsoft 账户）
2. 添加 gamezipper.com，选「HTML 文件验证」下载 BingSiteAuth.xml 放到仓库根目录，
   或选「XML sitemap 导入」直接从 GSC 导入已有验证（最快，GSC 已验证）
3. 在 BWT 设置里生成 API key，存入 vault 凭据区（只记路径，不写明文）
4. 之后可在 daily SEO 报告中加入 BWT 数据（关键词、抓取错误、IndexNow 状态）

## 常规动作（每次内容变更后执行）

```bash
cd /home/junze/gamezipper.com
node scripts/indexnow-submit-all.mjs   # 幂等，提交全部有效 URL
```
