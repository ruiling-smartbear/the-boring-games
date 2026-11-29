# 弹琴猫

独立 Mac 桌宠，12 只 Moyu 换装小猫，6 种琴音，9 首曲子、自由乱弹及 4 种伴奏。透明悬浮窗、拖动小猫或顶部横条、菜单栏显示/隐藏。点击小猫后随便按键，或直接点琴键；不监听其他窗口的键盘。伴奏支持 4536251、1645、1564、251，数字 1–7 直接弹三和弦；可换调、齐奏或分解。弹完一曲自动评分，可再弹一遍。菜单栏可继续缩小。无需联网、无需麦克风或辅助功能权限，不自动开机启动。

下载包：网站 `piano-pet/` 的「下载 Mac 桌宠」。解压后打开「弹琴猫.app」，可自行拖入应用程序。支持 Apple Silicon 与 Intel，macOS 12 起。当前为 ad-hoc 签名的开发版本，尚未通过 Apple 公证；若系统拦截，可用「系统设置 → 隐私与安全性 → 仍要打开」。

构建：在 macOS 安装 Xcode Command Line Tools 后执行 `node scripts/build-piano-pet.mjs /tmp/piano-cat-build`。生成通用 `.app` 与 zip。网页和桌宠共用 `dist/piano-cats.js`、乐谱与钢琴音源；更新网页后重新构建下载包。

© 2026 Ruilin Gao and Lin Zhong
