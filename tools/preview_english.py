"""Generate an offline review page for the Grade 6 first-semester English packs."""

import json
from html import escape
from pathlib import Path


TV = Path(__file__).resolve().parents[1] / "tv"
ASSETS = TV / "src/main/assets"
OUTPUT = TV / "build/outputs/review/六上英语试读.html"

HEADER = """<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>续看票 · 六上英语试读</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background: #fff4df; color: #293e56; font: 17px/1.6 "PingFang SC", "Microsoft YaHei", sans-serif; }
    main { max-width: 800px; margin: auto; padding: 22px; }
    h1 { font-size: clamp(28px, 6vw, 43px); margin-bottom: 4px; line-height: 1.2; }
    h2 { font-size: 26px; }
    h3 { font-size: 19px; margin: 9px 0; }
    label { display: block; margin: 18px 0 6px; }
    select { font: inherit; max-width: 100%; padding: 8px; }
    article { background: #fffdf9; border: 1px solid #c7bbae; border-left: 6px solid #304663; border-radius: 6px; margin: 14px 0; padding: 16px; }
    small { color: #67594a; }
    ol { padding-left: 25px; }
    details { border-top: 1px dashed #d7c7b5; padding-top: 9px; }
    summary { color: #204965; cursor: pointer; }
    p { margin: 5px 0; }
    @media print { select, label { display: none; } article { break-inside: avoid; } }
  </style>
</head>
<body><main>
  <h1>续看票 · 六上英语试读</h1>
"""

FOOTER = """
</main>
<script>
  const select = document.querySelector('select');
  function filterUnits() {
    for (const section of document.querySelectorAll('section')) {
      section.hidden = select.value !== '' && section.id !== select.value;
    }
  }
  select.addEventListener('change', filterUnits);
  filterUnits();
</script>
</body></html>
"""


def question_card(question, position):
    options = question["options"]
    choices = "".join(f"<li>{escape(option)}</li>" for option in options)
    answer = escape(options[question["answer"]])
    return f"""
<article>
  <small>第 {position // 3 + 1} 组 · 第 {position % 3 + 1} 题　{escape(question["level"])} / {escape(question["skill"])}</small>
  <h3>{escape(question["prompt"])}</h3>
  <ol type="A">{choices}</ol>
  <details><summary>查看答案与解析</summary>
    <p><strong>{answer}</strong></p>
    <p>{escape(question["explanation"])}</p>
    <small>答错提示　{escape(question["hint"])}</small>
  </details>
</article>"""


def generate():
    paths = sorted(ASSETS.glob("pep6a-unit*.json")) + [ASSETS / "pep6a-revision.json"]
    packs = [json.loads(path.read_text(encoding="utf-8")) for path in paths]
    links, sections = [], []
    for pack in packs:
        unit = pack["unit"]
        prefix = f"Unit {unit}" if isinstance(unit, int) else unit
        title = escape(f'{prefix} · {pack["unitTitle"]}')
        pack_id = escape(pack["id"])
        links.append(f'<option value="{pack_id}">{title}</option>')
        # The TV also groups questions in ascending ID order.
        questions = sorted(pack["items"], key=lambda question: question["id"])
        cards = [question_card(q, i) for i, q in enumerate(questions)]
        sections.extend([f'<section id="{pack_id}"><h2>{title}</h2>', *cards, "</section>"])

    edition = escape(packs[0]["edition"])
    parts = [HEADER, f"<p>{edition} · 按单元主题自编，供家庭试读及教学复核。</p>",
             '<label for="units">选择单元</label><select id="units"><option value="">全部单元</option>',
             *links, "</select>", *sections, FOOTER]
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text("\n".join(parts), encoding="utf-8")
    return OUTPUT


if __name__ == "__main__":
    print(generate())
