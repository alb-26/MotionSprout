"""Run with Python, Playwright and Chromium installed."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

with sync_playwright() as p, TemporaryDirectory() as tmp:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME_BIN"))
    page = browser.new_page(offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(Path("index.html").resolve().as_uri())
    assert page.evaluate("parse('Jump then RUN')") == ["jump", "run"]
    assert page.evaluate("parse('run, then kick and then punch')") == ['run','kick','punch']
    page.select_option("#speed", "2")
    assert page.inner_text("time").endswith("3.00 s")
    page.select_option("#skin", "Explorer")
    page.select_option("#speed", "1")
    page.select_option("#skin", "Courier")
    page.select_option("#skin", "Ronin 3D")
    cinema = page.evaluate("canvas.toDataURL()")
    page.select_option("#shot", "Steady")
    assert cinema != page.evaluate("canvas.toDataURL()")
    page.select_option("#shot", "Cinema")
    page.fill("#story", "portrait in a moonlit temple")
    page.click("#build")
    assert page.input_value("#shot") == "Portrait"
    portrait = page.evaluate("canvas.toDataURL()")
    page.select_option("#skin", "Armored 3D")
    assert page.evaluate("canvas.toDataURL()") != portrait
    page.select_option("#skin", "Ronin 3D")
    page.select_option("#shot", "Bust")
    assert page.evaluate("canvas.toDataURL()") != portrait
    page.select_option("#shot", "Cinema")
    initial = page.evaluate("canvas.toDataURL()")
    page.locator("#orbit").press("Home")
    assert page.evaluate("canvas.toDataURL()") != initial
    page.locator("#orbit").press("End")
    shots = set()
    for index, expected in enumerate(("Temple", "Forest", "City")):
        page.locator("#presets button").nth(index).click()
        assert expected in page.inner_text("#summary")
        shots.add(page.evaluate("canvas.toDataURL()"))
    assert len(shots) == 3
    page.fill("#story", "At night in a forest with seven trees and two lanterns, run then kick")
    page.click("#build")
    assert "7 pines" in page.inner_text("#summary")
    assert "2 lanterns" in page.inner_text("#summary")
    assert page.input_value("#cmd") == "run, kick"
    page.evaluate("show(0)")
    terrain = page.evaluate("scenery.slice().join()")
    page.locator("#orbit").press("Home")
    assert page.evaluate("scenery.slice().join()") != terrain
    for invalid in ("", "fly", "run," * 8 + "run"):
        page.fill("#cmd", invalid)
        page.click("#play")
        assert "Use" in page.inner_text("output")
    for move in "walk run duck idle jump wave kick punch".split():
        assert page.evaluate("""m => {
            draw([m],0)
            const before=canvas.toDataURL()
            draw([m],.38)
            return before!==canvas.toDataURL()
        }""", move)
    page.click("#clear")
    page.click("#choices button")
    page.click("#play")
    page.click("#play")
    assert page.inner_text("output") == "Paused"
    page.locator("#seek").press("End")
    assert page.input_value("#seek") == "1"
    page.set_viewport_size({"width": 360, "height": 800})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.fill("#cmd", "wave")
    with page.expect_download(timeout=10000) as event:
        page.click("#save")
    video = Path(tmp) / "test.webm"
    event.value.save_as(video)
    raw = video.read_bytes()
    assert raw.startswith(bytes.fromhex("1a45dfa3")) and len(raw)>1000
    assert not errors, errors
    print("Offline checks passed. WebM bytes", len(raw))
    browser.close()
