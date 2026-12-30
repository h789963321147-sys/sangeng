"""用真的瀏覽器檢查遊戲。

    pip install -r requirements.txt
    playwright install chromium
    pytest

已經裝了 Chrome 的話可以直接用它：CHROME=/usr/bin/google-chrome pytest
"""

import functools
import http.server
import json
import os
import sys
import threading
from pathlib import Path

import pytest
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import build  # noqa: E402

SIMULATE = (ROOT / "tests" / "simulate.js").read_text(encoding="utf-8").rstrip().rstrip(";")
HACK = '<img src=x onerror="window.HACK=1">'


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@pytest.fixture(scope="session")
def site():
    """在本機開一個網站，內容就是 docs/。"""
    handler = functools.partial(QuietHandler, directory=str(ROOT / "docs"))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}/"
    server.shutdown()


@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(
            executable_path=os.environ.get("CHROME"), args=["--no-sandbox"]
        )
        yield chrome
        chrome.close()


@pytest.fixture
def open_page(browser, site):
    """打開遊戲。測試結束時，只要網頁報過錯就算失敗。"""
    contexts, errors = [], []

    def open_(url=None, save=None, locale="zh-TW", **options):
        context = browser.new_context(locale=locale, **options)
        contexts.append(context)
        if save is not None:
            context.add_init_script(
                "if(!sessionStorage.ready){sessionStorage.ready=1;"
                f"localStorage.setItem('sangeng',{json.dumps(save)})}}"
            )
        page = context.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.goto(url or site)
        page.wait_for_timeout(400)
        return page

    open_.errors = errors
    yield open_
    for context in contexts:
        context.close()
    assert not errors


@pytest.mark.parametrize("seed", range(6))
def test_seventy_nights(open_page, seed):
    result = open_page().evaluate(SIMULATE, seed)
    assert result["errors"] == []
    assert result["nights"] == 70
    if seed % 3:
        assert result["ties"] > 20, "會挑對人說的玩法，應該牽得到很多線"


def test_first_night_by_hand(open_page):
    page = open_page(viewport={"width": 390, "height": 844})
    page.click("#go")
    page.click("#acts button")
    page.click(".say", timeout=8000)
    page.click("#acts .q")
    expect(page.locator("#place")).to_have_text("沈書工")
    page.click(".tellb", timeout=8000)
    page.click("#slips .st")
    page.click("[data-tell]")
    page.wait_for_selector(".tie", timeout=8000)

    page.reload()
    page.click("#cont")
    expect(page.locator("#place")).to_have_text("沈書工")
    page.wait_for_timeout(500)
    page.click("#webb")
    page.click("#webd .x")
    page.click("#bookb")
    page.click("#bookd .x")
    assert page.evaluate("document.documentElement.scrollWidth") <= 390, "手機不能左右捲"


def test_simplified_chinese(open_page):
    assert "摆摊" in open_page(locale="zh-CN").inner_text("#go")


BROKEN_SAVE = {
    "v": 1, "night": 5, "name": HACK, "i": 0, "q": ["han", HACK, "f9"],
    "ties": [["han", "shen", HACK, HACK], [HACK] * 4, 5],
    "folk": [{"id": HACK, "k": HACK}, {"id": 1, "k": "tong", "s": 0, "r": 1, "q": HACK}],
    "slips": [HACK, "s_su"], "cards": [HACK, "huo"],
    "last": {}, "seen": {}, "heard": {}, "gifts": [], "quiltby": [],
}  # fmt: skip


@pytest.mark.parametrize("save", ["{", "null", "[]", '{"v":1,"night":3}', json.dumps(BROKEN_SAVE)])
def test_broken_save(open_page, save):
    page = open_page(save=save)
    if page.is_visible("#cont"):
        page.click("#cont")
        page.wait_for_timeout(600)
        page.click("#webb")
    assert page.evaluate("window.HACK") is None
    assert page.query_selector("img") is None


@pytest.mark.parametrize("version", ["網站版", "單一檔案版", "直接打開檔案"])
def test_security(open_page, tmp_path, version):
    url = None
    if version == "單一檔案版":
        (tmp_path / "sangeng.html").write_text(build.build(), encoding="utf-8")
        url = (tmp_path / "sangeng.html").as_uri()
    if version == "直接打開檔案":
        url = (ROOT / "docs" / "index.html").as_uri()
    page = open_page(url)
    page.click("#go")
    page.wait_for_selector("#acts button")
    assert page.evaluate("document.fonts.load('20px Zq', '茶').then((f) => f.length)") == 1

    page.evaluate(
        "() => { const s = document.createElement('script');"
        "s.textContent = 'window.HACK = 2'; document.body.append(s); }"
    )
    assert page.evaluate("window.HACK") is None, "硬插進去的程式不能執行"
    assert page.evaluate("fetch('https://example.com/').then(() => 1, () => 0)") == 0
    open_page.errors.clear()  # 上面兩次被擋下，瀏覽器本來就會報錯
