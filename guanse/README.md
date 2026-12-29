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

直接由 GitHub Pages 在本目录提供静态页面，路径相对于当前目录。也可以在本目录启动任意本地静态 HTTP 服务。请用 HTTPS 或 localhost 测试离线缓存。应用不需要外部脚本、服务器密钥或构建步骤。

入口为 index.html，交互在 app.js，样式在 studio.css。data/studio.js 提供首页及内置作品，进入艺廊时再加载 data/works-*.json。a/ 存放 WebP 学习图。修改静态资源后需同时更新 sw.js 顶部的缓存版本，以便设备获取新版本。Service Worker 仅处理本应用路径内的静态资源。

## 数据来源

[作品、授权与算法说明](https://haoko0.github.io/Haoko/guanse/sources.html)

- [Cleveland Museum of Art](https://github.com/ClevelandMuseumArt/openaccess) 和 [National Gallery of Art](https://github.com/NationalGalleryOfArt/opendata) 的开放馆藏记录。
- [Metropolitan Museum of Art](https://github.com/metmuseum/openaccess) 的开放数据库及 [Collection API](https://metmuseum.github.io/)。文件名中的 m 加数字对应馆藏对象 ID。
- [MetBrewer](https://github.com/BlakeRMills/MetBrewer) 的灵感配色，CC0。颜色并非原作的直接取样。
- [Chinese Colors](https://github.com/zerosoul/chinese-colors) 的色名及数字色值，版权归 Tristan Yang，按 [MIT 许可](licenses/chinese-colors.txt) 使用。
