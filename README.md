<h1 align="center">三更茶</h1>

<p align="center">北宋汴京，半夜三更，你在橋頭賣茶。客人留下的話，由你決定說給誰聽。<br>A story game set at a midnight tea stall in Song dynasty Kaifeng.</p>

<p align="center">
  <a href="https://h789963321147-sys.github.io/sangeng/"><img alt="直接玩" src="https://img.shields.io/badge/%E7%9B%B4%E6%8E%A5%E7%8E%A9-%E6%89%93%E9%96%8B%E7%B6%B2%E9%A0%81%E5%B0%B1%E5%A5%BD-c8433f?style=flat-square"></a>
  <a href="https://github.com/h789963321147-sys/sangeng/actions/workflows/test.yml"><img alt="測試" src="https://img.shields.io/github/actions/workflow/status/h789963321147-sys/sangeng/test.yml?branch=main&style=flat-square&label=%E6%B8%AC%E8%A9%A6"></a>
  <a href="requirements.txt"><img alt="Python 3.11+" src="https://img.shields.io/badge/python-3.11%2B-3776ab?style=flat-square&logo=python&logoColor=white"></a>
  <img alt="JavaScript" src="https://img.shields.io/badge/javascript-%E6%B2%92%E6%9C%89%E7%94%A8%E6%A1%86%E6%9E%B6-f7df1e?style=flat-square&logo=javascript&logoColor=black">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-green?style=flat-square"></a>
  <img alt="最近更新" src="https://img.shields.io/github/last-commit/h789963321147-sys/sangeng?style=flat-square&label=%E6%9C%80%E8%BF%91%E6%9B%B4%E6%96%B0">
</p>

<p align="center">繁體中文 ｜ <a href="README.zh-CN.md">简体中文</a> ｜ <a href="README.en.md">English</a></p>

<p align="center"><a href="https://h789963321147-sys.github.io/sangeng/"><img alt="三更茶首頁" src=".github/images/cover.jpg" width="820"></a></p>

## 怎麼玩

打開 <https://h789963321147-sys.github.io/sangeng/>，手機和電腦都可以，不用登入也不用安裝。

<table>
  <tr>
    <td><img alt="聽客人說話，把要緊的事記在心裡" src=".github/images/talk.jpg"></td>
    <td><img alt="兩個人的事接起來，街坊圖上就多一條線" src=".github/images/map.jpg"></td>
  </tr>
  <tr>
    <td align="center">聽客人說話，把要緊的事記在心裡</td>
    <td align="center">兩個人的事接起來，街坊圖上就多一條線</td>
  </tr>
</table>

- 每晚來四、五個客人。話裡畫了底線的，可以記在心裡。
- 你只記得住幾件事，要決定記哪件、忘哪件。
- 一碗茶有三口。讓客人多說一點，或把一件事說給他聽，都會用掉一口。
- 說對人，兩個人的事就接起來，幾天後會看到結果。說錯人，祕密會傳出去，後果也會回來找你。
- 沒有結局。日子照著節氣一直輪，隨時可以關掉，下次接著擺攤。

有十四個有名字的人和一隻貓，各有自己的故事，另外有不停出現的路人：箍桶的、補鍋的、修帽子的、配鎖的。

習俗、行業和「見聞」裡的引文，照《東京夢華錄》等宋人的書。人物和對話是編的。

## 自己改

不用安裝任何東西。把專案抓下來，用瀏覽器打開 `docs/index.html`，改完存檔、重新整理就看得到。

```bash
git clone https://github.com/h789963321147-sys/sangeng.git
```

想改台詞就改 `docs/js/people.js`，想換顏色就改 `docs/css/style.css` 最上面的 `:root`。

### 專案結構

```
sangeng/
├── docs/                 網站本體，GitHub Pages 直接讀這裡
│   ├── index.html
│   ├── css/style.css
│   ├── js/
│   │   ├── people.js     人物、台詞、聽到每件事的反應
│   │   ├── world.js      日曆、節日、路人
│   │   ├── cards.js      見聞和引文
│   │   ├── face.js       半身像
│   │   ├── art.js        街景的零件
│   │   ├── sky.js        橋頭的背景、雪和燈
│   │   ├── map.js        街坊圖
│   │   ├── snd.js        聲音
│   │   ├── game.js       遊戲規則
│   │   ├── main.js       啟動、存檔、按鈕
│   │   └── zh.js         簡體對照（程式產生）
│   └── fonts/
├── tools/
│   ├── build.py          包成一個檔案，離線也能玩
│   └── font.py           重做字型和簡體對照
├── tests/                用瀏覽器自動檢查
└── requirements.txt      測試和工具用到的套件
```

### 工具

需要 **Python 3.11 以上**（用 3.13 測試過）。只跑 `build.py` 的話不用裝套件，其他的用到這些：

| 套件                                                                                                                                                   | 用在哪裡                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| [pytest](https://pytest.org)、[playwright](https://playwright.dev/python/)                                                                             | 測試                       |
| [fonttools](https://github.com/fonttools/fonttools)、[brotli](https://github.com/google/brotli)、[opencc](https://github.com/yichen0831/opencc-python) | 台詞加了新的字以後重做字型 |

```bash
pip install -r requirements.txt     # 安裝套件
playwright install chromium         # 測試用的瀏覽器
pytest                              # 自動擺攤四百多晚，抓錯
python tools/build.py               # 產生 dist/sangeng.html，單一檔案，離線可玩
```

用 VS Code 的話，打開專案時照提示裝推薦的擴充功能，之後按 <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> 就會排好格式。

## 安全

- 不收集資料，沒有帳號，進度只存在玩的人自己的瀏覽器。
- Content-Security-Policy 只准執行網站自己的程式，不准連到外面。
- 讀回來的存檔會先檢查，壞掉的就不用。

## 作者與授權

作者：**紫蓮樺**

程式碼和劇本用 [MIT](LICENSE) 授權，可以自由使用、修改，請保留作者名字。字型是[朱雀仿宋](https://github.com/TrionesType/zhuque)和[霞鶩文楷 TC](https://github.com/lxgw/LxgwWenkaiTC)（SIL OFL 1.1），其他用到的東西見 [THIRD_PARTY.md](THIRD_PARTY.md)。

發現錯字、史實不對，或遊戲卡住，歡迎開 [issue](https://github.com/h789963321147-sys/sangeng/issues)。
