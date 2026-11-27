# 北岬守望屋 · 交接说明

《北岬守望屋》是一间可自由游览的海岸观测站。长沙发朝向壁炉，双人卧榻和木帆船靠着拱窗，窗外的孤礁灯塔为晴天和暴雨夜提供同一个远景焦点。

## 运行和评审

解压后，用桌面 Chrome 打开 [离线场景](delivery/北岬守望屋.html)。默认进入暴雨夜。拖动鼠标环顾，按 WASD 或方向键行走，按 V 切换天气，按 H 隐藏或恢复界面。右下角的「归位」可回到初始机位。

| 交付物 | 内容 |
| --- | --- |
| [晴天](delivery/晴天.jpg) | 2400 × 1500 实机截图，斜照、茶桌与拱窗 |
| [暴雨夜](delivery/暴雨夜.jpg) | 2400 × 1500 实机截图，冷色海面、灯塔与炉火 |
| [窗边手记](delivery/窗边手记.jpg) | 2400 × 1500 实机近景，图鉴、茶杯和窗前帆船 |
| [无剪辑实机录屏](delivery/北岬守望屋-无剪辑实机.mp4) | 1440 × 900，37.5 秒，从晴天连续游览到暴雨夜 |

## 源工程和构建

建议使用 Node.js 22 或更新版本。在解压后的项目根目录执行：

```sh
npm install
npm run build
npm start
```

打开 `http://127.0.0.1:4177`。静态站点构建产物写入 `dist/`。需要重新生成离线 HTML 时，先构建，再执行 `node tools/standalone.mjs`。这条命令会更新 `delivery/北岬守望屋.html`。

| 文件 | 接手位置 |
| --- | --- |
| [README.md](README.md) | 项目入口、操作和素材概览 |
| [src/main.js](src/main.js) | 相机、第一人称移动、碰撞范围、灯光及天气参数 |
| [src/shell.js](src/shell.js) · [src/furnish.js](src/furnish.js) | 建筑、拱窗、壁炉和家具摆位 |
| [src/textiles.js](src/textiles.js) · [src/stilllife.js](src/stilllife.js) · [src/keepsakes.js](src/keepsakes.js) | 窗帘、软装、茶桌陈设和帆船 |
| [src/coast.js](src/coast.js) · [src/film.js](src/film.js) | 远景、海面、雨线、窗玻璃倒影和色调映射 |
| [素材清单与许可](public/credits/) | 资产出处、生成素材记录和依赖许可 |

## 修改布置后的光照重烘焙

室内、家具、帆船和近礁使用三维几何。远海与灯塔使用配对的日夜环境图。海面、雨线、倒影、炉火和天气过渡在运行时更新。室内间接光按接收网格的顺序和顶点写入 `public/art/room-light.bin`。改动室内几何、摆位或参与烘焙的灯光参数时，需要重烘焙。若移动参与烘焙的光源，同步检查 `tools/bake.cpp` 中对应光源的参数。

1. 构建后运行本地服务，打开 `http://127.0.0.1:4177/?export`。
2. 场景加载后，在该页面控制台执行以下代码，下载 `receivers.bin`。

   ```js
   const url = URL.createObjectURL(window.exportCabin())
   const link = document.createElement('a')
   link.href = url
   link.download = 'receivers.bin'
   link.click()
   ```

3. 使用支持 C++17 的编译器构建烘焙工具，并从项目根目录执行，按实际下载位置替换输入路径。

   ```sh
   clang++ -O3 -std=c++17 -pthread tools/bake.cpp -o /tmp/northlight-bake
   /tmp/northlight-bake /path/to/receivers.bin public/art/room-light.bin
   npm run build
   node tools/standalone.mjs
   ```

## 验证范围和运行边界

离线 HTML 已在 Apple M4 的桌面 Chrome 中以断网方式打开。实测鼠标环视、键盘移动、归位和日夜切换，采集时记录到零外部 HTTP 请求、零运行错误。三个 JPEG 已验证可读。MP4 已逐帧解码检查，录制为可变帧率，平均约 23 帧每秒。移动设备和其他浏览器的画面及性能仍待实测。

运行权限由浏览器和本机文件访问控制。离线版从内嵌资产加载，天气和相机状态保存在当前页面内存。开发预览服务默认绑定 `127.0.0.1:4177`，可通过 `PORT` 配置端口。构建依赖的安装需要访问包仓库。交付场景运行无需账户、密钥或服务端配置。
