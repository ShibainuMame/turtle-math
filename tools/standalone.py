"""Bundle the game and all available voice clips into a portable HTML file."""
import argparse
import csv
import base64
import json
from pathlib import Path
import re

parser = argparse.ArgumentParser()
parser.add_argument("--pages", action="store_true", help="Build docs/index.html for GitHub Pages")
parser.add_argument("--check", action="store_true", help="Verify output without writing")
parser.add_argument("--wonder-trial", action="store_true", help="Preview all events in a separate local save")
parser.add_argument("--lesson-trial", action="store_true", help="Try all lesson levels in a separate save")
parser.add_argument("--secret-trial", action="store_true", help="Play any secret with temporary display items")
args = parser.parse_args()
if args.secret_trial and (args.pages or args.lesson_trial or args.wonder_trial):
    parser.error("Use --secret-trial on its own")
if args.lesson_trial and (args.pages or args.wonder_trial):
    parser.error("Use --lesson-trial on its own")
if args.pages and args.wonder_trial:
    parser.error("The trial cannot be published to Pages")

root = Path(__file__).resolve().parents[1]
html = (root / "index.html").read_text(encoding="utf-8")
icon = base64.b64encode((root / "assets/icon.png").read_bytes()).decode()
html = html.replace('href="assets/icon.png"', 'href="data:image/png;base64,' + icon + '"')
voice_dir = root / "assets/audio/voice"
with (voice_dir / "lines.csv").open(encoding="utf-8-sig") as f:
    names = [row["ファイル"] for row in csv.DictReader(f)]
if len(set(names)) != len(names) or not all(re.fullmatch(r"[a-z]+_[0-9]+\.mp3", n) for n in names):
    raise ValueError("Invalid voice catalog")
html = re.sub(r"\?v=[0-9.]+", "", html)
css = (root / "style.css").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="style.css" />', f"<style>{css}</style>")


def include(match):
    script = (root / match[1]).read_text(encoding="utf-8")
    if match[1] == "voice.js":
        names.extend(f"story/{i:02}.mp3" for i in range(1,72))
        clips = {
            name: "data:audio/mpeg;base64," + base64.b64encode((voice_dir / name).read_bytes()).decode()
            for name in names
        }
        marker = "const embeddedVoices = {};"
        if marker not in script:
            raise ValueError("Missing embeddedVoices declaration")
        script = script.replace(marker, "const embeddedVoices = " + json.dumps(clips) + ";")
    return "<script>" + script + "</script>"


html = re.sub('<script src="(.*?)"></script>', include, html)
if re.search(r'<(?:script|img|link)\b[^>]*(?:href|src)="(?!data:)', html):
    raise ValueError("Unbundled HTML resource")
output = root / ("docs/index.html" if args.pages else "turtle-math.html")
if args.lesson_trial:
    output = root.parent / "turtle-lessons-trial.html"
    start = "let state = load();"
    if start not in html:
        raise ValueError("Missing startup hook")
    html = html.replace("turtleMath", "turtleLessonsTrial").replace(start, start + """
if (!locked && !state.lessons) {
  const demo = lessonData(state);
  demo.limit = 1;
  demo.minutes = 1;
  for (const path of [...state.routes,...demo.puzzles]) path.open = path.stats.length-1;
}
""").replace("Ver.0.6.1</small>", "おためし版</small>")
if args.wonder_trial:
    output = root.parent / "turtle-wonders-trial.html"
    html = html.replace("const wonderTrial = false;", "const wonderTrial = true;").replace("turtleMath","turtleWonderTrial")
    if "const wonderTrial = true;" not in html:
        raise ValueError("Trial flag missing")
if args.secret_trial:
    output = root.parent / "turtle-secrets-trial.html"
    if "const secretTrial = false;" not in html:
        raise ValueError("Missing secret preview flag")
    html = (html.replace("const secretTrial = false;", "const secretTrial = true;")
            .replace("turtleMath", "turtleSecretsTrial")
            .replace("</body>", "<script>secretBook()</script></body>"))
if args.pages:
    extras = {p.name for p in output.parent.glob("*")} - {"index.html", ".nojekyll"}
    if extras:
        raise ValueError(f"Unexpected Pages files: {extras}")
if args.check:
    if output.read_bytes() != html.encode() or (args.pages and (output.parent / ".nojekyll").read_bytes()):
        raise ValueError("Stale release. Rebuild before publishing.")
else:
    output.parent.mkdir(exist_ok=True)
    if args.pages:
        (output.parent / ".nojekyll").write_bytes(b"")
    output.write_text(html, encoding="utf-8")
print(f"{output.name}: {len(names)} clips, {len(html.encode())} bytes")
