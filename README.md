# the boring games

[打开游戏](https://ruiling-smartbear.github.io/the-boring-games/)

三个点开就能玩的小游戏，无需注册。

- **小鸟拆迁队**：点按飞，按住蓄力，松手炸柱子。
- **喷嚏恐龙**：一键跳跃，每第三次跳跃打喷嚏。
- **贪吃小鲨鱼**：按住上浮、松开下沉，自动吐泡泡。六种小鱼、三个 Boss，珊瑚浅海、蓝色遗迹与荧光深海循环推进。

按 P 暂停。切换到后台会自动暂停，最高分与游玩时间保存在当前浏览器。

## 本地运行

```sh
npm start
```

访问 http://127.0.0.1:4178/ 。无需安装依赖或构建。

```sh
npm test
```

## 修改与发布

游戏源文件在 `dist/`，美术素材在 `dist/art/`，图片配置在 `dist/assets.js`，海域和 Boss 配置在 `dist/sea.js`。图像使用内置 ImageGen 生成，提示词保存在 `art-prompts.json`。

推送到 `main` 后，GitHub Actions 自动检查并发布 `dist/` 到 GitHub Pages。
