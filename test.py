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
    for invalid in ("", "fly", "run," * 8 + "run"):
        page.fill("input", invalid)
        page.click("button:first-of-type")
        assert "Use" in page.inner_text("output")
    for move in "walk run duck idle jump wave".split():
        assert page.evaluate("""m => {
            draw([m],0)
            const before=canvas.toDataURL()
            draw([m],.38)
            return before!==canvas.toDataURL()
        }""", move)
    page.fill("input", "wave")
    with page.expect_download(timeout=10000) as event:
        page.click("#save")
    video = Path(tmp) / "test.webm"
    event.value.save_as(video)
    raw = video.read_bytes()
    assert raw.startswith(bytes.fromhex("1a45dfa3")) and len(raw)>1000
    assert not errors, errors
    print("Offline checks passed. WebM bytes", len(raw))
    browser.close()
