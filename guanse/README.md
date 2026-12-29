# 观色 · 日常美学练习

[打开手机与电脑网页版](https://haoko0.github.io/Haoko/guanse/)

以馆藏图像练色彩、取景、光影和视觉表达。应用运行在浏览器，无需注册。上传的照片不会发给服务器。手记和收藏保存在当前浏览器，可导出备份。

## 练习入口

- 今日练习包含观察、调色、取景和视觉表达。页面底部可缓存七天练习。
- 世界艺廊提供 105,854 条馆藏记录。1,138 张学习图直接由本站提供，其他记录的图像按需访问馆方。年代按创作起始年份筛选，主题按题名和媒介近似归类。
- 名作色卡收录 MetBrewer 的 56 组设计配色，38 组提供对应开放图像。中国传统色提供 161 个色名和参考色值。
- 影像实验室分析图片的调色板、直方图、视觉重心和相近作品。视觉重心根据图像反差、边缘和色彩估算。
- 技巧手册收录 41 个对照练习。构图图谱提供 24 种可叠加到照片上的构图示意。

## 运行与维护

直接由 GitHub Pages 在本目录提供静态页面，路径相对于当前目录。也可以在本目录启动任意本地静态 HTTP 服务。请用 HTTPS 或 localhost 测试离线缓存。仓库已包含生成好的页面，部署不需要安装依赖。

首页按显示顺序发送首日图像、练习功能和站内馆藏。收到前一部分即可开始练习。世界艺廊默认检索站内作品，点「载入全部馆藏」或切换到「联网扩展」后才加载 data/extra.json 和 data/works-*.json。原始学习图在 a/，列表缩略图在 preview/。

修改 template.html、intro.js、app.js、studio.css、data/studio.js 或首页封面后，从本目录用 Node.js 运行 `node build.cjs`，同步生成 index.html 和 quick.html，自动更新页面缓存版本。若替换同路径的图像或扩展索引，需同时修改 sw.js 和 app.js 中的媒体缓存版本。

## 数据来源

[作品、授权与算法说明](https://haoko0.github.io/Haoko/guanse/sources.html)

- [Cleveland Museum of Art](https://github.com/ClevelandMuseumArt/openaccess) 和 [National Gallery of Art](https://github.com/NationalGalleryOfArt/opendata) 的开放馆藏记录。
- [Metropolitan Museum of Art](https://github.com/metmuseum/openaccess) 的开放数据库及 [Collection API](https://metmuseum.github.io/)。文件名中的 m 加数字对应馆藏对象 ID。
- [MetBrewer](https://github.com/BlakeRMills/MetBrewer) 的灵感配色，CC0。颜色并非原作的直接取样。
- [Chinese Colors](https://github.com/zerosoul/chinese-colors) 的色名及数字色值，版权归 Tristan Yang，按 [MIT 许可](licenses/chinese-colors.txt) 使用。
