"""Run with a short, single-person test clip after setup."""
import os
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright
from motion import match

names = "walk run jump wave duck idle kick punch".split()
assert match(", ".join(names))["moves"] == names
assert match("run, then kick and then punch")["moves"] == ["run","kick","punch"]
try:
    match("do not punch")
except SystemExit as exc:
    assert "negation" in str(exc)
else:
    raise AssertionError("Negation must not trigger a punch")
with sync_playwright() as p, TemporaryDirectory() as tmp:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME_BIN"))
    page = browser.new_page(offline=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    for mode, source in [("text", "sprint forward then leap into the air then wave hello"),
                         ("video", sys.argv[1])]:
        subprocess.run([sys.executable, "motion.py", mode, source, "--no-open"], check=True)
        page.goto(Path("studio-local.html").resolve().as_uri())
        assert page.input_value("#cmd") == ("run, jump, wave" if mode == "text" else "Captured motion")
        page.locator("#seek").press("End")
        with page.expect_download(timeout=20000) as event:
            page.click("#save")
        dest = Path(tmp) / (mode + ".webm")
        event.value.save_as(dest)
        assert dest.read_bytes().startswith(bytes.fromhex("1a45dfa3"))
        page.click("#clear")
        page.click("#choices button")
        assert page.input_value("#cmd") == "walk"
        assert not errors, errors
        print(mode, "export passed", dest.stat().st_size)
    browser.close()
