<h1 align="center">三更茶</h1>

<p align="center">北宋汴京，半夜三更，你在桥头卖茶。客人留下的话，由你决定说给谁听。</p>

<p align="center">
  <a href="https://h789963321147-sys.github.io/sangeng/"><img alt="直接玩" src="https://img.shields.io/badge/%E7%9B%B4%E6%8E%A5%E7%8E%A9-%E6%89%93%E5%BC%80%E7%BD%91%E9%A1%B5%E5%B0%B1%E5%A5%BD-c8433f?style=flat-square"></a>
  <a href="https://github.com/h789963321147-sys/sangeng/actions/workflows/test.yml"><img alt="测试" src="https://img.shields.io/github/actions/workflow/status/h789963321147-sys/sangeng/test.yml?branch=main&style=flat-square&label=%E6%B5%8B%E8%AF%95"></a>
  <a href="requirements.txt"><img alt="Python 3.11+" src="https://img.shields.io/badge/python-3.11%2B-3776ab?style=flat-square&logo=python&logoColor=white"></a>
  <img alt="JavaScript" src="https://img.shields.io/badge/javascript-%E6%B2%A1%E6%9C%89%E7%94%A8%E6%A1%86%E6%9E%B6-f7df1e?style=flat-square&logo=javascript&logoColor=black">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-green?style=flat-square"></a>
  <img alt="最近更新" src="https://img.shields.io/github/last-commit/h789963321147-sys/sangeng?style=flat-square&label=%E6%9C%80%E8%BF%91%E6%9B%B4%E6%96%B0">
</p>

<p align="center"><a href="README.md">繁體中文</a> ｜ 简体中文 ｜ <a href="README.en.md">English</a></p>

<p align="center"><a href="https://h789963321147-sys.github.io/sangeng/"><img alt="三更茶首页" src=".github/images/cover.jpg" width="820"></a></p>

## 怎么玩

打开 <https://h789963321147-sys.github.io/sangeng/>，手机和电脑都可以，不用登录也不用安装。浏览器语言是简体中文时会自动显示简体，首页也有切换按钮。

<table>
  <tr>
    <td><img alt="听客人说话，把要紧的事记在心里" src=".github/images/talk.jpg"></td>
    <td><img alt="两个人的事接起来，街坊图上就多一条线" src=".github/images/map.jpg"></td>
  </tr>
  <tr>
    <td align="center">听客人说话，把要紧的事记在心里</td>
    <td align="center">两个人的事接起来，街坊图上就多一条线</td>
  </tr>
</table>

- 每晚来四、五个客人。话里画了底线的，可以记在心里。
- 你只记得住几件事，要决定记哪件、忘哪件。
- 一碗茶有三口。让客人多说一点，或把一件事说给他听，都会用掉一口。
- 说对人，两个人的事就接起来，几天后会看到结果。说错人，秘密会传出去，后果也会回来找你。
- 没有结局。日子照着节气一直轮，随时可以关掉，下次接着摆摊。

习俗、行业和「见闻」里的引文，照《东京梦华录》等宋人的书。人物和对话是编的。

## 自己改

不用安装任何东西。把项目下载下来，用浏览器打开 `docs/index.html`，改完存盘、刷新就看得到。

### 项目结构

```
sangeng/
├── docs/                 网站本体，GitHub Pages 直接读这里
│   ├── index.html
│   ├── css/style.css
│   ├── js/
│   │   ├── people.js     人物、台词、听到每件事的反应
│   │   ├── world.js      日历、节日、路人
│   │   ├── cards.js      见闻和引文
│   │   ├── face.js       半身像
│   │   ├── art.js        街景的零件
│   │   ├── sky.js        桥头的背景、雪和灯
│   │   ├── map.js        街坊图
│   │   ├── snd.js        声音
│   │   ├── game.js       游戏规则
│   │   ├── main.js       启动、存档、按钮
│   │   └── zh.js         简体对照（程序生成）
│   └── fonts/
├── tools/
│   ├── build.py          打包成一个文件，离线也能玩
│   └── font.py           重做字体和简体对照
├── tests/                用浏览器自动检查
└── requirements.txt      测试和工具用到的包
```

### 工具

需要 **Python 3.11 以上**（用 3.13 测试过）。只运行 `build.py` 的话不用装包。

```bash
pip install -r requirements.txt     # 安装依赖
playwright install chromium         # 测试用的浏览器
pytest                              # 自动摆摊四百多晚，抓错
python tools/build.py               # 生成 dist/sangeng.html，单一文件，离线可玩
```

## 安全

不收集数据，没有账号，进度只存在玩家自己的浏览器。Content-Security-Policy 只允许运行网站自己的程序，不允许连到外面。

## 作者与许可

作者：**紫蓮樺**

代码和剧本以 [MIT](LICENSE) 许可公开，可以自由使用、修改，请保留作者名字。字体和其他用到的东西见 [THIRD_PARTY.md](THIRD_PARTY.md)。
