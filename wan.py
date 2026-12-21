"""Optional local text-to-video runner. Only the setup command uses the network."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import platform
import subprocess
import tempfile
import time
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parent
CACHE = ROOT / "models" / "wan"
RELEASE = "master-1281-b76a6c3"
RUNTIMES = {
    "Windows": ("win-cpu-x64", 20730796, "6d75bcbf49bb20bd265e6e7d70a47d8a728f3e1544045e16b5ef02b46905828c"),
    "Linux": ("Linux-Ubuntu-24.04-x86_64", 35502597, "6aaa026ca1f3e472b66bb427d4cddb08014313e91ba4184e7613cb9188f8b17c"),
}
WEIGHTS = {
    "wan.gguf": ("calcuis/wan-1.3b-gguf", "0652f175f44055eb60cca26dd7cd89c14abe22ce",
                 "wan2.1_t2v_1.3b-q4_k_m.gguf", 1034031328,
                 "f3c1a3fb984d49d3963cc4a93d4f5103deef5909eb5e948513fb6c6d582a350e"),
    "t5.gguf": ("city96/umt5-xxl-encoder-gguf", "b535255bee98c2b0a59ea7c0ae2dcd0c6657b3b7",
                "umt5-xxl-encoder-Q3_K_S.gguf", 2858489696,
                "f64f8d6dc4d8a24276df69d0ccea789aae686f7417950a41e6568c30cb478a5c"),
    "vae.safetensors": ("Comfy-Org/Wan_2.1_ComfyUI_repackaged", "d6258323e18f14c60d37899da97ca555f3118259",
                        "split_files/vae/wan_2.1_vae.safetensors", 253815318,
                        "2fc39d31359a4b0a64f55876d8ff7fa8d780956ae2cb13463b0223e15148976b"),
}
PRESETS = {"probe": (160, 96, 5, 4), "draft": (256, 144, 9, 14), "shot": (432, 240, 17, 24)}
PROMPT = ("Hand-drawn cinematic anime close-up of an adult swordswoman with short black hair "
          "and a red scarf. She slowly turns her head toward the camera. Wind blows her hair "
          "and scarf. Snow falls against a blue mountain sky. Clean ink outlines, stable camera.")


def valid(path, size, digest):
    if not path.is_file() or path.stat().st_size != size:
        return False
    h = hashlib.sha256()
    with path.open('rb') as src:
        for block in iter(lambda: src.read(2**20), b''):
            h.update(block)
    return h.hexdigest() == digest


def obtain(path, url, size, digest, online):
    if valid(path, size, digest):
        return
    if not online:
        raise SystemExit(f"Missing or damaged {path.name}. Run python wan.py setup.")
    partial = path.with_suffix(path.suffix + ".partial")
    print("Downloading", path.name, flush=True)
    with urllib.request.urlopen(url, timeout=180) as response, partial.open("wb") as out:
        total = 0
        for block in iter(lambda: response.read(2**20), b''):
            total += len(block)
            if total > size:
                raise SystemExit(f"Unexpected size for {path.name}")
            out.write(block)
            if total % (128*2**20) == 0:
                print(f"{total*100/size:.0f}%", flush=True)
    if not valid(partial, size, digest):
        raise SystemExit(f"Integrity check failed for {path.name}")
    partial.replace(path)


def prepare(online):
    system = platform.system()
    if system not in RUNTIMES or platform.machine().lower() not in ('amd64', 'x86_64'):
        raise SystemExit('This experiment currently targets x64 Windows and Linux.')
    CACHE.mkdir(parents=True, exist_ok=True)
    suffix, size, digest = RUNTIMES[system]
    archive = CACHE / (suffix + '.zip')
    obtain(archive, f"https://github.com/leejet/stable-diffusion.cpp/releases/download/{RELEASE}/sd-master-b76a6c3-bin-{suffix}.zip",
           size, digest, online)
    for name, (repo, rev, remote, size, digest) in WEIGHTS.items():
        obtain(CACHE / name, f"https://huggingface.co/{repo}/resolve/{rev}/{remote}", size, digest, online)
    return archive


def command(cli, prompt, output, preset, seed, threads):
    w, h, frames, steps = PRESETS[preset]
    return [str(cli), '-M', 'vid_gen', '--backend', 'cpu', '--mmap',
            '--diffusion-model', str(CACHE/'wan.gguf'), '--t5xxl', str(CACHE/'t5.gguf'),
            '--vae', str(CACHE/'vae.safetensors'), '--prompt-file', str(prompt),
            '-n', 'static image, still frame, blurry, distorted face, extra limbs, text, watermark',
            '--cfg-scale', '6', '--sampling-method', 'euler', '--flow-shift', '3',
            '--steps', str(steps), '-W', str(w), '-H', str(h), '--video-frames', str(frames),
            '--fps', '16', '-s', str(seed), '-t', str(threads), '--disable-image-metadata',
            '-o', str(output)]


def render(archive, prompt, preset, seed, threads):
    output = ROOT / 'takes'
    output.mkdir(exist_ok=True)
    take = Path(tempfile.mkdtemp(prefix=preset+'-', dir=output))
    source = take / 'prompt.txt'
    source.write_text(prompt, encoding='utf-8')
    clip = take / 'clip.webm'
    w, h, frames, steps = PRESETS[preset]
    print("Output folder", take, flush=True)
    print(f"Generating {frames} frames at {w} x {h} on CPU. See runtime.log for progress.", flush=True)
    with tempfile.TemporaryDirectory(dir=CACHE) as tmp:
        # Fresh extraction from the verified archive on each run.
        with zipfile.ZipFile(archive) as bundle:
            bundle.extractall(tmp)
        cli = Path(tmp) / ('sd-cli.exe' if os.name == 'nt' else 'sd-cli')
        cli.chmod(0o755)
        args = command(cli, source, clip, preset, seed, threads)
        started = time.monotonic()
        with (take/'runtime.log').open('wb') as log:
            code = subprocess.call(args, cwd=tmp, stdout=log, stderr=subprocess.STDOUT)
        seconds = time.monotonic()-started
    ok = code == 0 and clip.is_file() and clip.stat().st_size > 100
    if ok:
        with clip.open('rb') as stream:
            ok = stream.read(4) == bytes.fromhex('1a45dfa3')
    report = dict(model='Wan2.1-T2V-1.3B Q4_K_M', runtime=RELEASE, system=platform.platform(),
                  seed=seed, threads=threads, requested_frames=frames, width=w, height=h, fps=16,
                  steps=steps, elapsed_seconds=round(seconds, 2), exit_code=code, webm_header=ok)
    (take/'run.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    if not ok:
        raise SystemExit(f"Generation failed. Check {take/'runtime.log'}.")
    print(f"{seconds:.1f} seconds. Open {clip}")
    return clip


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', choices=['setup','check','render','benchmark'])
    parser.add_argument('prompt', nargs='?')
    parser.add_argument('--preset', choices=PRESETS, default='draft')
    parser.add_argument('--seed', type=int, default=42)
    parser.add_argument('--threads', type=int, default=min(4, os.cpu_count() or 1))
    args = parser.parse_args()
    if not 1 <= args.threads <= 64 or not 0 <= args.seed <= 2147483647:
        parser.error('Use 1–64 threads and a seed from 0 to 2147483647.')
    archive = prepare(args.mode=='setup')
    print('Verified the CPU runtime and all three weight files.', flush=True)
    if args.mode in ('render','benchmark'):
        text = PROMPT if args.mode=='benchmark' else (args.prompt or input('Describe your shot: ')).strip()
        if not text:
            parser.error('Enter a prompt.')
        render(archive, text, args.preset, args.seed, args.threads)
