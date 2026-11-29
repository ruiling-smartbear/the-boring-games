# 弹琴猫

独立 Mac 桌宠，12 只 Moyu 小猫，4 种钢琴玩法。透明悬浮窗、顶部拖动、菜单栏显示/隐藏。点击小猫后随便按键，或直接点琴键；不监听其他窗口的键盘。无需联网、无需麦克风或辅助功能权限，不自动开机启动。

下载包：网站 `piano-pet/` 的「下载 Mac 桌宠」。解压后打开「弹琴猫.app」，可自行拖入应用程序。支持 Apple Silicon 与 Intel，macOS 12 起。当前为 ad-hoc 签名的开发版本，尚未通过 Apple 公证；若系统拦截，可用「系统设置 → 隐私与安全性 → 仍要打开」。

构建：在 macOS 安装 Xcode Command Line Tools 后执行 `node scripts/build-piano-pet.mjs /tmp/piano-cat-build`。生成通用 `.app` 与 zip。网页和桌宠共用 `dist/piano-cats.js`、乐谱与钢琴音源；更新网页后重新构建下载包。

© 2026 Ruilin Gao and Lin Zhong
