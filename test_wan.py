"""Fast offline checks for the model boundary. No model weights required."""
import hashlib
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import wan


class WanTests(unittest.TestCase):
    def test_offline_refuses_corruption(self):
        with tempfile.TemporaryDirectory() as folder, patch("urllib.request.urlopen") as fetch:
            path = Path(folder)/"model"
            path.write_bytes(b"wrong")
            with self.assertRaises(SystemExit):
                wan.obtain(path, "unused", 5, hashlib.sha256(b"right").hexdigest(), False)
            fetch.assert_not_called()

    def test_input_reaches_runner_and_failures_do_not_pass(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            archive = root/"runtime.zip"
            with wan.zipfile.ZipFile(archive,"w") as z:
                z.writestr("sd-cli.exe" if wan.os.name == "nt" else "sd-cli", b"fake")
            prompt = "A dancer unfurls a paper fan, then bows. 雪"
            with patch.object(wan,"ROOT",root), patch.object(wan,"CACHE",root), \
                    patch("subprocess.call",return_value=0) as call:
                with self.assertRaises(SystemExit):
                    wan.render(archive,prompt,"probe",7,2)
                cmd = call.call_args.args[0]
                self.assertEqual(Path(cmd[cmd.index("--prompt-file")+1]).read_text(encoding="utf8"),prompt)
                self.assertIn("vid_gen", cmd)
                self.assertEqual(cmd[cmd.index("--video-frames")+1], "5")
                self.assertFalse(call.call_args.kwargs.get("shell"))

    def test_shapes(self):
        for width,height,frames,steps in wan.PRESETS.values():
            self.assertEqual((width%16,height%16,(frames-1)%4),(0,0,0))
            self.assertGreater(steps,0)


if __name__ == "__main__":
    unittest.main()
