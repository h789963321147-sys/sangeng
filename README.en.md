<h1 align="center">三更茶</h1>

<p align="center"><b>Midnight Tea</b>: a story game set at a midnight tea stall in Song dynasty Kaifeng.</p>

<p align="center">
  <a href="https://h789963321147-sys.github.io/sangeng/"><img alt="Play" src="https://img.shields.io/badge/play-in%20your%20browser-c8433f?style=flat-square"></a>
  <a href="https://github.com/h789963321147-sys/sangeng/actions/workflows/test.yml"><img alt="tests" src="https://img.shields.io/github/actions/workflow/status/h789963321147-sys/sangeng/test.yml?branch=main&style=flat-square&label=tests"></a>
  <a href="requirements.txt"><img alt="Python 3.11+" src="https://img.shields.io/badge/python-3.11%2B-3776ab?style=flat-square&logo=python&logoColor=white"></a>
  <img alt="JavaScript" src="https://img.shields.io/badge/javascript-no%20framework-f7df1e?style=flat-square&logo=javascript&logoColor=black">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-green?style=flat-square"></a>
  <img alt="last commit" src="https://img.shields.io/github/last-commit/h789963321147-sys/sangeng?style=flat-square&label=last%20commit">
</p>

<p align="center"><a href="README.md">繁體中文</a> ｜ <a href="README.zh-CN.md">简体中文</a> ｜ English</p>

<p align="center"><a href="https://h789963321147-sys.github.io/sangeng/"><img alt="Title screen" src=".github/images/cover.jpg" width="820"></a></p>

You sell tea by a bridge after midnight. Your guests leave things behind: a letter nobody can read, a debt, a secret. You choose which ones to remember and who gets to hear them.

The game is in Chinese (Traditional and Simplified).

## Play

Open <https://h789963321147-sys.github.io/sangeng/> on a phone or a computer. There is nothing to install and no account.

<table>
  <tr>
    <td><img alt="Listen, and remember what matters" src=".github/images/talk.jpg"></td>
    <td><img alt="Every pair you connect becomes a line on the map" src=".github/images/map.jpg"></td>
  </tr>
  <tr>
    <td align="center">Listen, and remember what matters</td>
    <td align="center">Every pair you connect becomes a line on the map</td>
  </tr>
</table>

- Four or five guests come each night. Underlined words can be remembered.
- You can only hold a few things in mind, so you also have to forget.
- A bowl of tea is three sips. Asking for more, or telling a guest something, costs one sip.
- Tell the right person and two lives become connected. Tell the wrong one and the secret gets out.
- There is no ending. The calendar keeps turning, and your progress is saved in your browser.

Customs, trades and quotations follow Song dynasty sources such as _Dongjing Meng Hua Lu_. The characters are fictional.

## Development

You don't need a build step. Clone the repository, open `docs/index.html` in a browser, edit, and reload.

```bash
git clone https://github.com/h789963321147-sys/sangeng.git
```

```
sangeng/
├── docs/                 the website, served by GitHub Pages
│   ├── index.html
│   ├── css/style.css
│   ├── js/
│   │   ├── people.js     characters, lines and reactions
│   │   ├── world.js      calendar, festivals, passers-by
│   │   ├── cards.js      notes and quotations
│   │   ├── face.js       portraits
│   │   ├── art.js        street scenery
│   │   ├── sky.js        bridge, snow and lanterns
│   │   ├── map.js        the neighbourhood map
│   │   ├── snd.js        sound
│   │   ├── game.js       game rules
│   │   ├── main.js       start-up, saves, buttons
│   │   └── zh.js         Traditional to Simplified table (generated)
│   └── fonts/
├── tools/
│   ├── build.py          bundles everything into one offline file
│   └── font.py           rebuilds the font subset and the table
├── tests/                automated browser tests
└── requirements.txt      packages used by the tests and tools
```

The tools need **Python 3.11 or later** (tested with 3.13). `build.py` uses the standard library only.

```bash
pip install -r requirements.txt     # test and font tools
playwright install chromium         # browser for the tests
pytest                              # plays more than 400 nights and looks for errors
python tools/build.py               # writes dist/sangeng.html, a single offline file
```

In VS Code, install the recommended extensions when prompted. <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> then formats any file the same way.

## Privacy and security

Nothing is collected. The Content-Security-Policy only allows the site's own scripts and blocks outside connections. Saved games are validated before they are loaded.

## License

Written by **紫蓮樺**. Code and script are released under the [MIT License](LICENSE). Fonts and other third-party material are listed in [THIRD_PARTY.md](THIRD_PARTY.md).
