"""Build the static study guide with the Python standard library."""
import json
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def nav_label(icon, label):
    return f'<span class="nav-icon icon-{icon}" aria-hidden="true"></span><span>{label}</span>'


def navigation(chapters, prefix, current):
    def link(slug, label, css_class=""):
        active = ' aria-current="page"' if current == slug else ""
        style = f' class="{css_class}"' if css_class else ""
        return f'<a href="{prefix}{slug}/index.html"{active}{style}>{label}</a>'

    chapter_links = []
    for ch in chapters:
        label = f'<span class="nav-number">{ch["number"]:02d}</span><span>{escape(ch["title"])}</span>'
        chapter_links.append(f'<li>{link(ch["slug"], label)}</li>')
    active = ' class="nav-chapters-current"' if current.startswith("kapitel-") else ""
    home_current = ' aria-current="page"' if current == "" else ""
    return f"""
<header class="site-header"><div class="shell header-inner">
  <a class="brand" href="{prefix}index.html"{home_current} aria-label="GEE Lernskript · Startseite"><span class="brand-mark" aria-hidden="true">GEE</span><span>Lernskript</span></a>
  <nav class="site-nav" aria-label="Hauptnavigation">
    <details class="nav-chapters"{active}>
      <summary>{nav_label("chapters", "Kapitel")}</summary>
      <ul class="nav-chapter-list">{''.join(chapter_links)}</ul>
    </details>
    {link("fortschritt", nav_label("progress", "Fortschritt"), "nav-tab")}
    {link("pruefung", nav_label("exam", "Prüfung"), "nav-tab")}
  </nav>
  <label class="theme-picker" hidden>
    <span class="theme-icon" aria-hidden="true"></span>
    <select id="theme" aria-label="Farbschema">
      <option value="system">System</option>
      <option value="light">Hell</option>
      <option value="dark">Dunkel</option>
    </select>
  </label>
</div></header>"""


def page(title, description, prefix, content, kind, chapters, *, current=""):
    math_assets = (
        f'<link rel="stylesheet" href="{prefix}assets/katex/katex.min.css">\n'
        f'<script src="{prefix}assets/katex/katex.min.js" defer></script>\n'
        if kind == "chapter-page" else ""
    )
    markup = f"""<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="{escape(description)}">
<meta name="theme-color" content="#f3f6fb">
<script src="{prefix}assets/theme.js"></script>
<title>{escape(title)} · GEE Lernskript</title>
<link rel="preload" href="{prefix}assets/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin>
{math_assets}<link rel="stylesheet" href="{prefix}assets/site.css">
<script src="{prefix}assets/study.js" defer></script>
</head>
<body class="{kind}">
<a class="skip" href="#inhalt">Zum Inhalt</a>
{navigation(chapters, prefix, current)}
{content}
<footer class="site-footer"><div class="shell">Grundlagen der Elektrischen Energiesysteme · 432.000</div></footer>
</body>
</html>
"""
    return "\n".join(line.rstrip() for line in markup.splitlines()) + "\n"


def home(chapters):
    total = sum(len(ch["questions"]) for ch in chapters)
    cards = []
    for ch in chapters:
        n, slug, title = ch["number"], ch["slug"], escape(ch["title"])
        cards.append(f"""
        <a class="chapter-card" href="{slug}/index.html">
          <div class="chapter-num">{n:02d}</div>
          <div class="chapter-card-copy"><h3>{title}</h3><p>{escape(ch["summary"])}</p></div>
          <span class="question-count">{len(ch["questions"])} Fragen</span>
        </a>""")
    return page("Prüfungsvorbereitung", "Kontrollfragen mit Erklärungen zur Vorlesung 432.000.", "", f"""
<main id="inhalt">
  <section class="shell hero home-hero">
    <div class="home-hero-content">
      <p class="eyebrow">Vorlesung 432.000</p>
      <h1>Grundlagen der elektrischen Energiesysteme</h1>
      <p class="hero-description">Kontrollfragen aus dem Skript mit Antworten aus der Ausarbeitung und ergänzenden Erklärungen.</p>
      <div class="hero-actions">
        <a class="primary-button" href="#kapitel">Kapitel wählen</a>
        <a class="secondary-button" href="pruefung/index.html">Prüfung simulieren</a>
      </div>
    </div>
    <div class="home-hero-media">
      <img class="home-hero-photo" src="assets/stromlandschaft.webp" width="1856" height="1341" fetchpriority="high" alt="Solarmodule, Windräder und ein Hochspannungsmast im Abendlicht">
    </div>
  </section>
  <section class="shell directory" id="kapitel" aria-labelledby="kapitel-titel">
    <header class="directory-heading">
      <h2 id="kapitel-titel">Kapitel</h2>
      <p>{len(chapters)} Kapitel · {total} Kontrollfragen</p>
    </header>
    <div class="chapter-grid">{''.join(cards)}</div>
  </section>
</main>""", "home", chapters)


def progress_page(chapters):
    total = sum(len(ch["questions"]) for ch in chapters)
    rows = []
    for ch in chapters:
        slug = ch["slug"]
        count = len(ch["questions"])
        rows.append(f"""
        <article class="progress-card" data-progress-chapter="{slug}">
          <h3><a href="../{slug}/index.html"><span>{ch["number"]:02d}</span> {escape(ch["title"])}</a></h3>
          <p class="progress-count" data-count>0 von {count} sicher</p>
          <progress value="0" max="{count}" aria-label="Fortschritt in {escape(ch["title"])}"></progress>
        </article>""")
    return page("Lernfortschritt", "Dein Lernstand über alle Kapitel.", "../", f"""
<main id="inhalt" data-progress-dashboard>
  <section class="shell hero utility-hero">
    <h1>Lernfortschritt</h1>
    <p class="hero-description">Deine „Kann ich“-Markierungen aus allen Kapiteln im Überblick.</p>
  </section>
  <div class="shell utility-content">
    <noscript><p class="utility-note">Aktiviere JavaScript, um deine gespeicherten Markierungen anzuzeigen.</p></noscript>
    <section class="progress-overview" aria-labelledby="gesamt-titel" hidden>
      <div class="progress-overview-header">
        <div><h2 id="gesamt-titel">Gesamtfortschritt</h2><p data-total-count>0 von {total} Fragen sicher</p></div>
        <strong class="progress-percent" data-percent>0 %</strong>
      </div>
      <progress value="0" max="{total}" aria-labelledby="gesamt-titel"></progress>
      <p class="utility-note" data-unmarked>{total} Fragen ohne Markierung</p>
    </section>
    <section aria-labelledby="pro-kapitel-titel" class="progress-chapters" hidden>
      <h2 id="pro-kapitel-titel">Fortschritt pro Kapitel</h2>
      <div class="progress-grid">{''.join(rows)}</div>
    </section>
  </div>
</main>""", "utility-page", chapters, current="fortschritt")


def exam_page(chapters):
    pool = [
        {"slug": ch["slug"], "number": ch["number"], "title": ch["title"],
         "questions": [{"n": q["n"], "prompts": q["prompts"]} for q in ch["questions"]]}
        for ch in chapters if ch["questions"]
    ]
    data = json.dumps(pool, ensure_ascii=False).replace("<", "\\u003c")
    return page("Prüfungssimulation", "Übe die mündliche Prüfung mit zwei zufälligen Kontrollfragen.", "../", f"""
<main id="inhalt" data-exam>
  <section class="shell hero utility-hero">
    <h1>Prüfungssimulation</h1>
    <p class="hero-description">Ziehe je eine Frage aus zwei verschiedenen Kapiteln und beantworte beide laut, bevor du die Lösungen öffnest.</p>
  </section>
  <div class="shell utility-content">
    <noscript><p class="utility-note">Aktiviere JavaScript, um Fragen zu ziehen.</p></noscript>
    <div class="exam-toolbar" hidden>
      <button class="primary-button" type="button" id="exam-draw">Fragen ziehen</button>
      <span id="exam-status" role="status"></span>
    </div>
    <div class="exam-grid" id="exam-questions"></div>
    <template id="exam-card">
      <article class="exam-card">
        <p class="exam-chapter"></p>
        <h2></h2>
        <ul class="exam-subquestions"></ul>
        <a class="exam-answer">Antwort im Kapitel ansehen</a>
      </article>
    </template>
    <script type="application/json" id="exam-pool">{data}</script>
  </div>
</main>""", "utility-page", chapters, current="pruefung")


def render_figure(ch, number, *, hero=False):
    num = f'{ch["number"]}.{number}'
    page_num, caption = ch["figures"][str(number)]
    path = f'../assets/{ch["slug"]}/abb-{ch["number"]}-{number}.webp'
    assert (ROOT / ch["slug"] / path).is_file(), path
    label = f"Abb. {num} · {caption} · Skript S. {page_num}"
    figure_class = ' class="hero-figure"' if hero else ""
    loading = 'fetchpriority="high"' if hero else 'loading="lazy"'
    hint = "" if hero else ' <span class="zoom-hint">· Zum Vergrößern öffnen</span>'
    return f"""<figure{figure_class}>
  <a class="figure-link" href="{path}" target="_blank" rel="noopener" aria-label="{escape(f'Abb. {num} in voller Größe öffnen')}">
    <img src="{path}" {loading} alt="{escape(caption)}">
  </a>
  <figcaption>{escape(label)}{hint}</figcaption>
</figure>"""


def block(text):
    return text if text.startswith(("<p>", "<ul>", "<ol>", "<div")) else f"<p>{text}</p>"


def render_original(sources, refs, number):
    if not refs:
        return '<p class="source-note">Für diese Frage gibt es keinen passenden Antwortabschnitt in der Ausarbeitung.</p>'
    excerpts = []
    for ref in refs:
        source = sources[ref]
        chapter_number, original = ref.split("-")
        pages = []
        for item in source["pages"]:
            path = f'../assets/ausarbeitung/{item["file"]}'
            if not (ROOT / "assets" / "ausarbeitung" / item["file"]).is_file():
                raise FileNotFoundError(path)
            label = f'Ausarbeitung · Kapitel {chapter_number}, Frage {original} · S. {item["page"]}'
            pages.append(f"""
      <figure class="source-page">
        <a class="figure-link" href="{escape(path)}" target="_blank" rel="noopener" aria-label="{escape(label)} vergrößern">
          <img src="{escape(path)}" width="{item["width"]}" height="{item["height"]}" loading="lazy" alt="{escape(label)}">
        </a>
        <figcaption>{escape(label)} <span class="zoom-hint">· Zum Vergrößern öffnen</span></figcaption>
      </figure>""")
        excerpts.append(f"""
    <div class="source-excerpt">
      {''.join(pages)}
      <details class="source-transcription">
        <summary>Text zum Kopieren</summary>
        <p>Aus dem PDF extrahiert. Formeln, Abbildungen und Layout stehen im Ausschnitt oben.</p>
        <pre>{escape(source["text"])}</pre>
      </details>
    </div>""")
    return f"""<section class="original-answer">
      <div class="answer-heading">
        <h4>Antwort aus der Ausarbeitung</h4>
        <a href="#erklaerung-{number}">Zur Erklärung</a>
      </div>
      {"".join(excerpts)}
    </section>"""


def render_explanation(q):
    heading = "Ergänzung zum Skript" if q["original"] else "Antwort zum Skript"
    difference = q.get("difference")
    note = f'<p class="difference"><strong>Hinweis zur Skriptfassung</strong> {difference}</p>' if difference else ""
    if "explanation" in q:
        answer = block(q["explanation"])
    else:
        answer = f"""<p class="lead-answer">{q["short"]}</p>
        <h5>Hintergrund</h5>{block(q["why"])}
        <h5>{escape(q["applyTitle"])}</h5>{block(q["apply"])}"""
    return f'<section class="script-answer" id="erklaerung-{q["n"]}"><h4>{heading}</h4>{note}{answer}</section>'


def question(ch, q, sources):
    n, prompts = q["n"], q["prompts"]
    subquestions = ("<ul class='subquestions'>" + "".join(f"<li>{escape(p)}</li>" for p in prompts[1:]) + "</ul>") if len(prompts) > 1 else ""
    figures = "".join(render_figure(ch, f) for f in q.get("fig", []))
    links = "".join(f'<a href="{escape(url)}">{escape(label)}</a>' for label, url in q.get("links", []))
    return f"""
<article class="question" id="frage-{n}">
  <h3><a class="q-number" href="#frage-{n}" aria-label="Direktlink zu Frage {n}">{n:02d}</a><span>{escape(prompts[0])}</span></h3>
  {subquestions}
  <details id="antwort-{n}">
    <summary><span class="when-closed">Antwort anzeigen</span><span class="when-open">Antwort ausblenden</span></summary>
    <div class="answer">
      {render_original(sources, q["original"], n)}
      {render_explanation(q)}
      {figures}
      <div class="answer-footer"><span>Skript S. {escape(q["pages"])}</span>{links}</div>
    </div>
  </details>
  <label class="review" hidden><input type="checkbox" aria-label="Frage {n} als sicher markieren"> Kann ich</label>
</article>
"""


def chapter(ch, chapters, sources):
    title, num, slug = escape(ch["title"]), ch["number"], ch["slug"]
    questions = ch["questions"]
    assert [q["n"] for q in questions] == list(range(1, len(questions) + 1))
    sections = [*ch["sections"], [len(questions) + 1, ""]]
    nav = []
    sections_html = []
    for (start, name), (end, _) in zip(sections, sections[1:]):
        heading = escape(name)
        section_id = f"thema-{start}"
        span = str(start) if end == start + 1 else f"{start}–{end-1}"
        nav.append(f'<a href="#{section_id}"><span>{heading}</span><span class="topic-range">{span}</span></a>')
        cards = "".join(question(ch, q, sources) for q in questions[start-1:end-1])
        sections_html.append(f'<section class="topic" id="{section_id}"><h2>{heading}</h2>{cards}</section>')
    hero_number = ch.get("heroFigure")
    hero_figure = render_figure(ch, hero_number, hero=True) if hero_number is not None else ""
    hero_class = " hero-with-figure" if hero_figure else ""
    search_example = escape(ch.get("searchExample", "z. B. Kolben, Wirkungsgrad, 23"))
    return page(ch["title"], ch["summary"], "../", f"""
<main id="inhalt" data-chapter="{slug}">
  <section class="shell hero chapter-hero{hero_class}"><div class="chapter-hero-layout">
    <div>
      <p class="eyebrow">Kapitel {num:02d} <span aria-hidden="true">·</span> {len(questions)} Kontrollfragen</p>
      <h1>{title}</h1>
      <p class="hero-description">{escape(ch["summary"])}</p>
    </div>
    {hero_figure}
  </div></section>
  <div class="shell study-layout">
    <aside class="sidebar">
      <details class="topic-menu" open>
        <summary>Themen im Kapitel</summary>
        <nav aria-label="Themen im Kapitel">{''.join(nav)}</nav>
      </details>
      <div class="progress-panel" hidden>
        <label for="progress">Lernfortschritt</label>
        <progress id="progress" value="0" max="{len(questions)}"></progress>
        <span id="progress-label" aria-live="polite">0 von {len(questions)} sicher</span>
      </div>
    </aside>
    <div class="study">
      <div class="controls" hidden>
        <label class="search-label" for="search">Kontrollfragen durchsuchen</label>
        <input id="search" type="search" placeholder="{search_example}" autocomplete="off">
        <div class="control-row">
          <label class="filter"><input type="checkbox" id="remaining"> Nur unmarkierte Fragen</label>
          <button type="button" id="random">Zufallsfrage</button>
          <button type="button" id="answers-toggle" aria-pressed="false">Antworten öffnen</button>
        </div>
        <p class="search-status" id="search-status" role="status"></p>
      </div>
      {''.join(sections_html)}
      <section class="chapter-source">
        <h2>Quellen</h2>
        <p>{escape(ch["source"])}. Kontrollfragen auf S. {escape(ch["questionPages"])}. Skriptabbildungen sind mit Abbildungsnummer und Seite gekennzeichnet.</p>
        <p><cite>Grundlagen der elektrischen Energiesysteme (Ausarbeitung)</cite>, Mai 2026. Die Ausschnitte behalten Wortlaut, Formeln, Abbildungen und die Fragennummern der Ausarbeitung bei. Die Kapitelübersicht und die Fragen auf dieser Seite folgen dem Vorlesungsskript.</p>
      </section>
    </div>
  </div>
</main>""", "chapter-page", chapters, current=slug)


def build():
    chapters = [json.loads(p.read_text(encoding="utf-8")) for p in sorted((ROOT / "inhalte").glob("kapitel-*.json"))]
    assert chapters, "No chapter data"
    sources = json.loads((ROOT / "inhalte" / "ausarbeitung.json").read_text(encoding="utf-8"))
    (ROOT / "index.html").write_text(home(chapters), encoding="utf-8")
    pages = {"fortschritt": progress_page(chapters), "pruefung": exam_page(chapters)}
    pages.update((ch["slug"], chapter(ch, chapters, sources)) for ch in chapters)
    for slug, markup in pages.items():
        folder = ROOT / slug
        folder.mkdir(exist_ok=True)
        (folder / "index.html").write_text(markup, encoding="utf-8")


if __name__ == "__main__":
    build()
