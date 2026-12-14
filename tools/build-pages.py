"""
Builds the multi-page yavkrit.in "studio tour" from shared templates.

    py -3 tools/build-pages.py

Every page shares <head>, nav, footer, the case-study dialog and scripts, so
edit those here (not in the generated .html files) and re-run.
Content itself is rendered by js/v2.js from data/portfolio-data.js.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://www.yavkrit.in"
EMAIL = "yvashishtha04@gmail.com"

# Rooms on the studio scene (positions are % of the 16:9 frame).
ROOMS = [
    dict(key="journey", n="01", obj="The frame", name="Journey", x=34, y=46, href="/journey",
         blurb="Who I am and how I got here: SMT lines, camera firmware, the lab."),
    dict(key="work", n="02", obj="The laptop", name="Work", x=29, y=76, href="/work",
         blurb="Case studies: THz imaging, a self-built Li-Fi system, IP-camera firmware."),
    dict(key="research", n="03", obj="The bookshelf", name="Research", x=86, y=26, href="/research",
         blurb="AI-assisted terahertz imaging, from a video of the sole to a hydration map."),
    dict(key="skills", n="04", obj="The mug", name="Skills", x=83, y=86, href="/skills",
         blurb="The toolkit, from register maps to model weights, plus certificates."),
    dict(key="contact", n="05", obj="The lamp", name="Contact", x=20, y=30, href="/contact",
         blurb="Collaborations, roles or a question about THz imaging."),
]
BY = {r["key"]: r for r in ROOMS}


def head(title, desc, path, preload="images/v2/studio-1920.webp"):
    url = SITE + path
    return f"""<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="author" content="Yavkrit Vashishtha">
<meta name="theme-color" content="#08090b">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{SITE}/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{SITE}/og-image.jpg">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="/{preload}" fetchpriority="high">
<script>
  (function () {{
    try {{
      var t = localStorage.getItem('yv-theme');
      if (!t) t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', t);
    }} catch (e) {{}}
    document.documentElement.classList.add('js');
  }})();
</script>
<link rel="stylesheet" href="/css/v2.css">
<link rel="stylesheet" href="/css/tour.css">
</head>
<body data-page="{path.strip('/') or 'home'}">

<a class="skip" href="#main">Skip to content</a>
<div class="progress" aria-hidden="true"><span id="progress-bar"></span></div>
"""


def nav():
    links = "\n".join(f'    <a href="{r["href"]}"><i>{r["n"]}</i>{r["name"]}</a>' for r in ROOMS)
    mlinks = "\n".join(f'    <a href="{r["href"]}" data-walk><i>{r["n"]}</i>{r["name"]}</a>' for r in ROOMS)
    return f"""
<header class="nav" id="nav">
  <a href="/" class="brand" aria-label="Yavkrit Vashishtha, home">
    <svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="8" fill="none" stroke="currentColor" stroke-opacity=".25"/>
      <path d="M6 18 Q 9 18 10.5 13 T 15 13 T 19.5 18 T 26 14" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/>
    </svg>
    <span class="brand-name">Yavkrit<span class="brand-dim"> Vashishtha</span></span>
  </a>
  <nav class="nav-links tour-links" aria-label="Rooms">
{links}
  </nav>
  <div class="nav-actions">
    <button class="icon-btn" id="theme-toggle" aria-label="Switch colour theme">
      <svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>
      <svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.8 6.8 0 0 0 10.7 10.7z"/></svg>
    </button>
    <a href="/assets/resume.pdf" target="_blank" rel="noopener" class="btn btn-sm">Résumé</a>
    <button class="menu-btn" id="menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="menu">
      <span></span><span></span>
    </button>
  </div>
</header>

<div class="menu" id="menu" aria-hidden="true">
  <nav aria-label="Mobile">
    <a href="/"><i>00</i>Studio</a>
{mlinks}
  </nav>
  <div class="menu-foot">
    <a href="mailto:{EMAIL}">{EMAIL}</a>
    <a href="/assets/resume.pdf" target="_blank" rel="noopener">Download résumé ↗</a>
  </div>
</div>
"""


def scene_img(cls="scene-img", eager=True):
    load = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
    return (f'<img class="{cls}" src="/images/v2/studio-1920.webp" '
            f'srcset="/images/v2/studio-1280.webp 1280w, /images/v2/studio-1920.webp 1920w" '
            f'sizes="(max-width: 1000px) 100vw, 62vw" width="1920" height="1080" alt="Illustration of Yavkrit at his desk: lamp, frame, laptop, bookshelf and mug" {load}>')


def room_hero(key, title_html, lede, spec, kicker=None):
    r = BY[key]
    i = ROOMS.index(r)
    nxt = ROOMS[(i + 1) % len(ROOMS)]
    rows = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in spec)
    return f"""
<section class="room" id="top" style="--fx:{r['x']}%;--fy:{r['y']}%">
  <div class="wrap room-grid">
  <div class="room-col">
  <div class="room-inner">
    <p class="room-kicker mono"><a href="/" data-walk-home>Studio</a><span>/</span>Room {r['n']} · {kicker or r['obj']}</p>
    <h1 class="room-title">{title_html}</h1>
    <p class="room-lede">{lede}</p>
  </div>
  <aside class="room-spec" aria-label="At a glance">
    <dl>{rows}</dl>
    <a class="room-walk" href="{nxt['href']}" data-walk data-fx="{nxt['x']}" data-fy="{nxt['y']}">Walk to {nxt['obj'].lower()} <span aria-hidden="true">→</span></a>
  </aside>
  </div>
  <div class="scene-window" aria-hidden="true">
    <div class="scene">{scene_img()}
      <span class="here{' here--up' if r['y'] > 60 else ''}" style="left:{r['x']}%;top:{r['y']}%"><span class="pin-dot">{r['n']}</span><span class="here-label mono">You are here · {r['obj']}</span></span>
    </div>
  </div>
  </div>
</section>
"""


def next_room(key):
    r = BY[key]
    i = ROOMS.index(r)
    nxt = ROOMS[(i + 1) % len(ROOMS)]
    return f"""
<section class="next-room">
  <a class="wrap next-room-link" href="{nxt['href']}" data-walk data-fx="{nxt['x']}" data-fy="{nxt['y']}">
    <span class="next-thumb" style="--fx:{nxt['x']}%;--fy:{nxt['y']}%" aria-hidden="true"></span>
    <span class="next-text">
      <span class="mono dim">Next room · {nxt['n']} · {nxt['obj']}</span>
      <span class="next-name">{nxt['name']} <span aria-hidden="true">→</span></span>
    </span>
  </a>
</section>
"""


def foot():
    return f"""
</main>

<footer class="footer">
  <div class="wrap footer-inner">
    <span class="footer-name">Yavkrit Vashishtha</span>
    <span class="mono dim"><a href="https://www.linkedin.com/in/yavkrit-vashishtha-50819b286" target="_blank" rel="noopener">LinkedIn</a> · <a href="https://github.com/Yavkrit" target="_blank" rel="noopener">GitHub</a> · <a href="mailto:{EMAIL}">Email</a></span>
    <span class="mono dim">© <span id="year">2026</span> · Designed &amp; engineered with care</span>
    <a href="#top" class="mono to-top">Back to top ↑</a>
  </div>
</footer>

<dialog class="sheet" id="sheet" aria-labelledby="sheet-title">
  <div class="sheet-inner">
    <button class="sheet-close icon-btn" id="sheet-close" aria-label="Close case study">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
    <div id="sheet-body"></div>
  </div>
</dialog>

<div class="walk-veil" aria-hidden="true"><span class="mono" id="walk-label"></span></div>

<script src="/data/portfolio-data.js"></script>
<script src="/js/v2.js" defer></script>
<script src="/js/tour.js" defer></script>
</body>
</html>
"""


def sec_head(num, title, sub=""):
    s = f'\n      <p class="sec-sub">{sub}</p>' if sub else ""
    return f"""    <header class="sec-head" data-reveal>
      <span class="sec-num mono">({num})</span>
      <h2 class="sec-title">{title}</h2>{s}
    </header>"""


# ---------------------------------------------------------------- pages ----

def home():
    pins = "\n".join(
        f'      <a class="pin{" pin--left" if r["x"] > 60 else ""}" href="{r["href"]}" data-walk data-fx="{r["x"]}" data-fy="{r["y"]}" style="left:{r["x"]}%;top:{r["y"]}%" aria-label="Room {r["n"]}: {r["name"]}, {r["obj"].lower()}">'
        f'<span class="pin-dot">{r["n"]}</span><span class="pin-card"><b>{r["name"]}</b><i>{r["obj"]}</i></span></a>'
        for r in ROOMS)
    cards = "\n".join(
        f'      <a class="room-card" href="{r["href"]}" data-walk data-fx="{r["x"]}" data-fy="{r["y"]}" data-reveal style="--d:{i * 0.07:.2f}s">'
        f'<span class="room-card-img" style="--fx:{r["x"]}%;--fy:{r["y"]}%" aria-hidden="true"></span>'
        f'<span class="room-card-n mono">Room {r["n"]} · {r["obj"]}</span><b>{r["name"]}</b><span class="room-card-d">{r["blurb"]}</span></a>'
        for i, r in enumerate(ROOMS))
    body = f"""
<main id="main">
<section class="studio" id="top">
  <div class="wrap studio-grid">
  <div class="studio-copy">
    <p class="studio-kicker"><span class="status"><span class="pulse"></span>Open to research collaborations</span></p>
    <h1 class="studio-title" aria-label="Yavkrit Vashishtha">
      <span class="line"><span>Yavkrit</span></span>
      <span class="line"><span>Vashishtha<em class="accent-dot">.</em></span></span>
    </h1>
    <p class="studio-lede">Embedded engineer turned doctoral researcher. Step into the studio, then tap a pin to walk into a room.</p>

  <aside class="studio-spec" aria-label="At a glance">
    <dl>
      <div><dt>Now</dt><dd>Ph.D. · in progress</dd></div>
      <div><dt>M.Tech</dt><dd>Completed ✓</dd></div>
      <div><dt>Base</dt><dd>CSIR-CSIO, Chandigarh</dd></div>
    </dl>
    <a class="room-walk" href="/journey" data-walk data-fx="{BY['journey']['x']}" data-fy="{BY['journey']['y']}">Start the tour <span aria-hidden="true">→</span></a>
  </aside>
  </div>
  <div class="scene-window">
    <div class="scene" id="scene">
      {scene_img()}
{pins}
    </div>
    <p class="studio-hint mono" aria-hidden="true"><i></i>Tap a pin to walk in</p>
  </div>
  </div>
</section>

<div class="marquee" aria-label="Organisations I have worked with">
  <div class="marquee-track">
    <span>eInfochips</span><i>✦</i><span>Arrow Electronics</span><i>✦</i><span>CSIR-CSIO</span><i>✦</i><span>AcSIR</span><i>✦</i><span>Hanwha Vision</span><i>✦</i><span>Honeywell</span><i>✦</i><span>vivo / DBG</span><i>✦</i><span>CHARUSAT</span><i>✦</i>
    <span aria-hidden="true">eInfochips</span><i>✦</i><span aria-hidden="true">Arrow Electronics</span><i>✦</i><span aria-hidden="true">CSIR-CSIO</span><i>✦</i><span aria-hidden="true">AcSIR</span><i>✦</i><span aria-hidden="true">Hanwha Vision</span><i>✦</i><span aria-hidden="true">Honeywell</span><i>✦</i><span aria-hidden="true">vivo / DBG</span><i>✦</i><span aria-hidden="true">CHARUSAT</span><i>✦</i>
  </div>
</div>

<section class="section" id="statement">
  <div class="wrap">
    <p class="statement" data-reveal>
      I spent two years writing production firmware for IP cameras used by
      <span class="hl">tier&#8209;1 security brands</span>. Now, with my M.Tech in Advanced Instrumentation
      complete, I’m applying that discipline to <span class="serif">terahertz imaging</span> in my Ph.D.
    </p>
    <div class="stats" data-reveal>
      <div class="stat"><b data-count="2" data-suffix="+">2+</b><span>Years in industry</span></div>
      <div class="stat"><b>M.Tech</b><span>Advanced Instrumentation · completed</span></div>
      <div class="stat"><b data-count="4">4</b><span>ONVIF profiles implemented</span></div>
      <div class="stat"><b>Ph.D.</b><span>In progress · Compre cleared</span></div>
    </div>
  </div>
</section>

<section class="section section-tight" id="intro">
  <div class="wrap">
    <div class="film" data-reveal>
      <video id="film-video" playsinline preload="metadata" src="/assets/Video.mp4" poster="/images/v2/film-poster.webp" aria-label="Video introduction by Yavkrit"></video>
      <div class="film-veil"></div>
      <button class="film-play" id="film-play" aria-label="Play introduction video">
        <span class="film-play-ring"></span>
        <svg class="i-play" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>
        <svg class="i-pause" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
      </button>
      <div class="film-label">
        <span class="mono">Intro video</span>
        <span class="film-title">In my own <span class="serif">words.</span></span>
      </div>
    </div>
  </div>
</section>

<section class="section" id="rooms">
  <div class="wrap">
{sec_head('01', 'The rooms', 'Five rooms in one studio. Pick where to walk.')}
    <nav class="room-cards" aria-label="Rooms">
{cards}
    </nav>
  </div>
</section>
"""
    return (head("Yavkrit Vashishtha — Embedded Systems & THz Research",
                 "Yavkrit Vashishtha: embedded software engineer, M.Tech (Advanced Instrumentation) and Ph.D. scholar at CSIR-CSIO. Firmware, ONVIF/SUNAPI, Linux/RTOS and AI-driven sub-THz imaging.",
                 "/") + nav() + body + foot())


def journey():
    body = "\n<main id=\"main\">" + room_hero(
        "journey", 'The <span class="serif">journey.</span>',
        "From the SMT line, to production firmware, to the research lab.",
        [("Industry", "2+ years"), ("M.Tech", "Completed ✓"), ("Ph.D.", "In progress")]) + f"""
<section class="section" id="about">
  <div class="wrap">
{sec_head('01', 'About')}
    <div class="about-grid">
      <figure class="about-photo" data-reveal>
        <img src="/images/v2/portrait-desk-1000.webp"
             srcset="/images/v2/portrait-desk-600.webp 600w, /images/v2/portrait-desk-1000.webp 1000w"
             sizes="(max-width: 900px) 90vw, 34vw" width="1000" height="1250"
             alt="Illustration of Yavkrit Vashishtha working at his desk" loading="lazy" decoding="async">
        <figcaption class="mono"><span>Research Engineer</span><span>Chandigarh, IN</span></figcaption>
      </figure>
      <div class="about-body">
        <div class="prose" data-reveal>
          <p>At <strong>eInfochips (an Arrow Electronics company)</strong> I implemented ONVIF Profiles S, G, T and M and SUNAPI-compliant stacks for PTZ and multi-sensor cameras in C++ on Linux, wrote STM32 peripheral drivers inside Yocto-built BSPs, and integrated REST APIs with video-management systems.</p>
          <p>I’ve completed my <strong>M.Tech in Advanced Instrumentation</strong> and am now pursuing a <strong>Ph.D. (IDDP) at AcSIR, CSIR-CSIO</strong> under Dr. Naveen Sharma, designing AI-assisted computational terahertz imaging with deep-learning enhancement for biomedical skin analysis.</p>
        </div>
        <ol class="path" id="timeline" data-reveal aria-label="Career timeline"></ol>
      </div>
    </div>
  </div>
</section>

<section class="section section-ink" id="experience">
  <div class="wrap">
{sec_head('02', 'Experience', 'Every role, unpacked: what I built, with what, and for whom.')}
    <div class="xp" id="xp-list"></div>
  </div>
</section>

<section class="section" id="education">
  <div class="wrap">
{sec_head('03', 'Education', 'M.Tech complete; the Ph.D. continues.')}
    <div class="edu" id="edu-list"></div>
  </div>
</section>
""" + next_room("journey")
    return head("Journey — Yavkrit Vashishtha", "Experience, education and the path from manufacturing to firmware to THz research.", "/journey") + nav() + body + foot()


def work():
    body = "\n<main id=\"main\">" + room_hero(
        "work", 'Selected <span class="serif">work.</span>',
        "Each project is a full case study: problem, approach, architecture, outcome.",
        [("Case studies", "3"), ("Capstones", "3"), ("Span", "2022 – now")]) + f"""
<section class="section" id="work">
  <div class="wrap">
    <div class="work" id="work-list"></div>
    <h3 class="sub-head mono" data-reveal>Data science capstones</h3>
    <div class="caps" id="caps-list"></div>
  </div>
</section>
""" + next_room("work")
    return head("Work — Yavkrit Vashishtha", "Case studies: AI-assisted sub-THz imaging, the LIME Li-Fi system, ONVIF IP-camera firmware and data-science capstones.", "/work") + nav() + body + foot()


PIPE = [
    ('Acquire', 'Video of the sole', 'A compact real-time terahertz camera with a small field of view records the foot as a video of overlapping strips. No contact, non-ionising.'),
    ('Screen', 'AI scan-quality check', 'Every scan in the 55-volunteer repository is verified and screened automatically by an AI quality check before it is used.'),
    ('Reconstruct', 'Forward-model fusion', 'A forward-model reconstruction combines all overlapping video frames into one complete plantar image.'),
    ('Segment', 'AI foot outline', 'AI-based segmentation finds the foot region; manual and automatic outlines can be compared side by side.'),
    ('Map', 'Relative hydration', 'A 106-foot reference map and a physics-based model turn the image into a map of relative skin hydration.'),
    ('Benchmark', 'Corneometer agreement', 'A benchmark study tests agreement with the corneometer and differences across age groups and genders.'),
]


def research():
    steps = "\n".join(
        f'      <li data-reveal style="--d:{i * 0.07:.2f}s"><span class="chain-n">{i + 1:02d}</span><span class="mono dim">{k}</span><h4>{t}</h4><p>{d}</p></li>'
        for i, (k, t, d) in enumerate(PIPE))
    body = "\n<main id=\"main\">" + room_hero(
        "research", 'Research <span class="serif">at the edge.</span>',
        "AI-assisted computational terahertz imaging that maps skin hydration across the whole sole, without contact.",
        [("Volunteers", "55"), ("SSIM gain", "20 / 20"), ("Status", "Compre cleared")]) + f"""
<section class="section" id="research">
  <div class="wrap">
    <div class="research" id="research-block"></div>
  </div>
</section>

<section class="section section-ink" id="pipeline">
  <div class="wrap">
{sec_head('01', 'The pipeline', 'Six stages, from a terahertz video of the sole to a relative hydration map.')}
    <ol class="chain">
{steps}
    </ol>
  </div>
</section>
""" + next_room("research")
    return head("Research — Yavkrit Vashishtha", "Doctoral research at AcSIR / CSIR-CSIO: an AI-assisted sub-THz imaging pipeline for biomedical skin analysis.", "/research") + nav() + body + foot()


def skills():
    body = "\n<main id=\"main\">" + room_hero(
        "skills", 'Skills <span class="serif">& craft.</span>',
        "Comfortable from the register map up to the model weights.",
        [("Core", "C · C++ · Python"), ("Platforms", "STM32 · Linux · RTOS"), ("ML", "TensorFlow · CNN · ViT")]) + f"""
<section class="section" id="skills">
  <div class="wrap">
{sec_head('01', 'Toolkit')}
    <div class="skills" id="skills-grid"></div>
  </div>
</section>

<section class="section section-ink" id="certificates">
  <div class="wrap">
{sec_head('02', 'Certifications', 'Each one opens in full.')}
    <ul class="certs" id="certs-list"></ul>
  </div>
</section>
""" + next_room("skills")
    return head("Skills — Yavkrit Vashishtha", "Technical toolkit and certifications: embedded C/C++, STM32, Linux/RTOS, ONVIF, Python and deep learning.", "/skills") + nav() + body + foot()


def contact():
    src = (ROOT / "tools" / "_legacy-onepage.html").read_text(encoding="utf-8")
    a = src.index('    <div class="contact-grid">')
    b = src.index("</section>", a)
    grid = src[a:b].replace('href="assets/resume.pdf"', 'href="/assets/resume.pdf"')
    body = "\n<main id=\"main\">" + room_hero(
        "contact", 'Let’s <span class="serif">talk.</span>',
        "Research collaborations, embedded-systems roles, or a conversation about THz imaging. My inbox is open.",
        [("Reply", "Usually within 48 h"), ("Based", "Chandigarh, IN"), ("Open to", "Research · Embedded")]) + f"""
<section class="section contact" id="contact">
  <div class="wrap">
    <div class="id-card" data-reveal>
      <img src="/images/v2/official-429.webp" width="429" height="429" alt="Yavkrit Vashishtha, official portrait" loading="lazy" decoding="async">
      <div>
        <span class="mono dim">Research scholar · AcSIR / CSIR-CSIO</span>
        <b>Yavkrit Vashishtha</b>
        <span>M.Tech, Advanced Instrumentation ✓ · Ph.D. in progress</span>
      </div>
    </div>
{grid}  </div>
</section>
""" + next_room("contact")
    return head("Contact — Yavkrit Vashishtha", "Get in touch with Yavkrit Vashishtha about research collaborations or embedded-systems roles.", "/contact") + nav() + body + foot()


def not_found():
    body = """
<main id="main">
<section class="room" id="top" style="--fx:50%;--fy:50%">
  <div class="scene-frame" aria-hidden="true"><div class="scene">""" + scene_img() + """</div></div>
  <div class="room-veil" aria-hidden="true"></div>
  <div class="wrap room-inner">
    <p class="room-kicker mono">Error 404 · wrong door</p>
    <h1 class="room-title">This room <span class="serif">doesn’t exist.</span></h1>
    <p class="room-lede">It may have moved when the site became a studio tour.</p>
    <div class="hero-cta"><a class="btn btn-accent" href="/">Back to the studio <span aria-hidden="true">→</span></a></div>
  </div>
</section>
"""
    return head("Not found — Yavkrit Vashishtha", "Page not found.", "/404") + nav() + body + foot()


PAGES = {"index.html": home, "journey.html": journey, "work.html": work, "research.html": research,
         "skills.html": skills, "contact.html": contact, "404.html": not_found}

if __name__ == "__main__":
    for name, fn in PAGES.items():
        (ROOT / name).write_text(fn(), encoding="utf-8")
        print("wrote", name)
