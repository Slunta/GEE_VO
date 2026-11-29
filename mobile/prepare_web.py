"""Package the generated study guide and the native app's WebView styles."""
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

MOBILE = Path(__file__).resolve().parent
ROOT = MOBILE.parent
WEB = MOBILE / "web"


def copy_page(source, destination, prefix):
    markup = source.read_text(encoding="utf-8")
    viewport = 'content="width=device-width, initial-scale=1"'
    if viewport not in markup or "</head>" not in markup:
        raise ValueError(f"Missing head or viewport in {source.relative_to(ROOT)}")
    markup = markup.replace(viewport, 'content="width=device-width, initial-scale=1, viewport-fit=cover"', 1)
    head = (
        f'<link rel="stylesheet" href="{prefix}assets/mobile.css">\n'
        f'<script src="{prefix}assets/mobile.js" defer></script>\n'
    )
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(markup.replace("</head>", head + "</head>", 1), encoding="utf-8")


def main():
    subprocess.run([sys.executable, str(ROOT / "scripts" / "build.py")], check=True)
    with TemporaryDirectory(dir=MOBILE) as working:
        staged = Path(working) / "web"
        shutil.copytree(ROOT / "assets", staged / "assets")
        for filename in ("mobile.css", "mobile.js"):
            shutil.copy2(MOBILE / filename, staged / "assets" / filename)
        copy_page(ROOT / "index.html", staged / "index.html", "")
        chapters = sorted((ROOT / "inhalte").glob("kapitel-*.json"))
        for slug in ("fortschritt", "pruefung", *(chapter.stem for chapter in chapters)):
            relative = Path(slug) / "index.html"
            copy_page(ROOT / relative, staged / relative, "../")
        if WEB.exists():
            shutil.rmtree(WEB)
        staged.rename(WEB)


if __name__ == "__main__":
    main()
