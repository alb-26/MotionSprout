"""Offline checks for WebGL rendering and the fallback path."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

with sync_playwright() as p, TemporaryDirectory() as temp:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME_BIN"),
        args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    page = browser.new_page(offline=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(Path("V2.html").resolve().as_uri())
    page.wait_for_url("**/index.html#v2")
    assert page.input_value("#engine") == "gl"
    assert page.evaluate("backend.renderer.info.render.triangles > 1000")
    assert page.input_value("#skin") == "Ember 3D"
    assert page.evaluate("backend.rig.mesh.skeleton.bones.length") == 46
    assert page.evaluate("backend.rig.mesh.geometry.index.count") == 18268*3
    for name in ["Jade 3D", "Ember 3D"]:
        page.select_option("#skin", name)
        page.fill("#cmd", "walk,run,jump,duck,wave,idle,kick,punch")
        assert page.evaluate("""() => {
          const rig=backend.rig.mesh.skeleton
          const poses=new Set()
          for(let i=0;i<8;i++){
            show(i+.45)
            rig.update()
            if(!rig.boneMatrices.every(Number.isFinite))return false
            poses.add(rig.boneMatrices.join())
          }
          return poses.size===8
        }""")
        page.check("#bones")
        assert page.evaluate("backend.rig.helper.visible")
        page.uncheck("#bones")
    for index in range(3):
        page.locator("#presets button").nth(index).click()
        assert page.evaluate("backend.renderer.info.render.triangles > 1000")
    for name in ["Armored 3D", "Ronin 3D"]:
        page.select_option("#skin", name)
        for lens in ["Portrait", "Bust", "Cinema"]:
            page.select_option("#shot", lens)
            assert page.evaluate("backend.renderer.getContext().getError()") == 0
    page.select_option("#skin", "Jade 3D")
    page.fill("#cmd", "kick")
    with page.expect_download(timeout=15000) as request:
        page.click("#save")
    target = Path(temp) / "sample.webm"
    request.value.save_as(target)
    assert target.read_bytes().startswith(bytes.fromhex("1a45dfa3"))
    print("WebGL export", target.stat().st_size, "bytes")
    page.select_option("#engine", "cpu")
    assert page.input_value("#skin") == "Ronin 3D"
    page.select_option("#engine", "gl")
    assert page.evaluate("backend !== null")
    assert not errors, errors
    browser.close()

    browser = p.chromium.launch(executable_path=os.getenv("CHROME_BIN"), args=["--disable-webgl"])
    page = browser.new_page(offline=True)
    page.goto(Path("index.html").resolve().as_uri()+"#v2")
    assert page.input_value("#engine") == "cpu"
    assert "unavailable" in page.inner_text("output")
    assert page.evaluate("canvas.toDataURL().length > 10000")
    print("CPU fallback passed")
    browser.close()
