"""Build the review page from the same palace data as the 3D scene."""
import json
from html import escape
from pathlib import Path

folder = Path(__file__).resolve().parents[1] / "palaces" / "seven-objects"
page = folder / "generative-ai.html"
data = json.loads((folder / "palace.json").read_text())
plan = data["museStoryboard"]
beats = data["beats"]
if [beat["beat"] for beat in beats] != list(range(1, 8)):
    raise ValueError("Expected seven ordered beats")

rows = []
previous = ""
seconds = 0
for beat in beats:
    end = seconds + beat["durationSec"]
    label = f'{beat["emoji"]} {beat["word"]} · {seconds}–{end}s · {beat["location"]}'
    rows.append("<details open>" if beat["beat"] == 5 else "<details>")
    rows.append(f"<summary>{escape(label)}</summary>")
    for edge in ("start", "end"):
        frame = f'{beat["beat"]}-{edge}'
        reference = f"Reference {previous}" if previous else "Text to image"
        prompt = beat[edge + "FramePrompt"].strip()
        if not prompt:
            raise ValueError(f"Missing prompt for {frame}")
        parts = [plan["style"]]
        if previous:
            parts.append(plan["continuity"])
        parts.append(prompt)
        rows.append(f"<strong>{frame} · {reference}</strong>")
        rows.append(f'<blockquote>{escape(" ".join(parts))}</blockquote>')
        previous = frame
    rows.append(f'<p>Voice — {escape(beat["narration"])}</p>')
    rows.append("</details>")
    seconds = end

source = page.read_text()
start = source.index('<div id="shots"')
stop = source.index("</div>", start)
opening = f'<div id="shots" data-version="{escape(plan["version"])}">'
page.write_text(source[:start] + opening + "\n" + "\n".join(rows) + "\n" + source[stop:])
