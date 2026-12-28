"""Builds the Funi Spani website from jobs.csv into the dist folder."""
import base64, csv, datetime as dt, hashlib, html, io, json, os, re, shutil, tarfile, urllib.request
from pathlib import Path
from urllib.parse import quote

SITE = "https://www.funispani.co.za"
ROOT = Path(__file__).parent
OUT = ROOT / "dist"
TODAY = dt.datetime.now(dt.timezone(dt.timedelta(hours=2))).date()
e = html.escape
# Put your public contact details here. They appear on the Contact page.
CONTACT_EMAIL = "info@funispani.co.za"
CONTACT_PHONE = "061 441 9809"
CONTACT_ADDRESS = "Sontonga Street, Ekurhuleni, South Africa"
CONTACT_WHATSAPP = ""  # international format, digits only, e.g. 27821234567

GTM_ID = "GTM-52H4XW4N"
GTM_HEAD = """<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied"});
try{if(localStorage.getItem("cookies")==="yes")gtag("consent","update",{ad_storage:"granted",ad_user_data:"granted",ad_personalization:"granted",analytics_storage:"granted"})}catch(e){}</script>
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','%s');</script>
<!-- End Google Tag Manager -->""" % GTM_ID
GTM_BODY = f'<noscript><iframe src="https://www.googletagmanager.com/ns.html?id={GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>'

# Replace with the "Ask for reviews" link from your Google Business Profile.
GOOGLE_REVIEW_URL = "https://www.google.com/search?sca_esv=0d4a969c0788d035&sxsrf=AKL5yDi44w4P6e9L3-UyZaTPiWOjIGbNKA:1798325808035&kgmid=/g/11_1gsxs8c&q=Funispani&shem=dlvs1,epsd1,esd2e,ltae,rimspwouoe,sdpie&shndl=30&source=sh/x/loc/uni/m1/1&kgs=4960b6a1471c6331&utm_source=dlvs1,epsd1,esd2e,ltae,rimspwouoe,sdpie,sh/x/loc/uni/m1/1#"

def page(path, title, body, desc="Find jobs and apply yourself. Free, no login.", head=""):
    url = SITE + "/" + path.removesuffix("index.html")
    if path != "404.html":
        head += f'<link rel="canonical" href="{url}"><meta property="og:type" content="website"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/icon-512.png?v=2">'
    doc = f"""<!doctype html><html lang="en-ZA"><head>
{GTM_HEAD}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png?v=2"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2"><link rel="manifest" href="/site.webmanifest?v=2"><meta name="theme-color" content="#08402d"><link rel="stylesheet" href="/style.css">{head}</head><body>
{GTM_BODY}
<header><a class="logo" href="/"><img src="/logo.png" alt="Funi Spani" width="720" height="263"></a><nav><a href="/">Home</a><a href="/tools/">Free tools</a><a href="/tips/">Job tips</a><a href="/safety/">Stay safe</a><button type="button" id="rate" aria-haspopup="dialog"><img src="/rate-us.png" alt="Rate us" width="240" height="125"></button></nav></header>
<main{"" if path == "index.html" else ' class="center"'}>{body}</main>
<aside class="ads left" aria-label="Advertisements"><a class="ad" href="https://wa.me/27672840981" target="_blank" rel="sponsored noopener" aria-label="Munchie-Munchie puppet show on WhatsApp"><img src="/ad-puppet.jpg" alt="Munchie-Munchie puppet show"></a><a class="ad" href="https://wa.me/27834646989" target="_blank" rel="sponsored noopener" aria-label="XD Easy on WhatsApp"><img src="/ad-xdeasy.jpg" alt="XD Easy sales and marketing"></a><a class="ad" href="https://www.coverking.co.za" target="_blank" rel="sponsored noopener" aria-label="Cover King website"><img src="/ad-coverking.jpg" alt="Cover King custom seat covers"></a></aside>
<aside class="ads right" aria-label="Advertisement"><a class="ad" id="slides" href="https://www.beyondstars.co.za" target="_blank" rel="sponsored noopener" aria-label="Beyond Stars wedding photography"><img src="/ad-slide1.jpg" alt="Beyond Stars wedding special" class="on"><img src="/ad-slide2.jpg" alt="Beyond Stars wedding special"><img src="/ad-slide3.jpg" alt="Beyond Stars wedding special"></a></aside>
<script src="/ads.js"></script>
<footer>Applying is free. Never pay anyone for a job.<br><br><a href="/about/">About</a> · <a href="/contact/">Contact</a> · <a href="/privacy/">Privacy policy</a> · <a href="#" id="cookie-settings">Cookie settings</a> · <a href="/terms/">Terms of service</a><br><br>© 2026 funispani<br>Made in Ekurhuleni, South Africa</footer>
<dialog id="review" aria-labelledby="rtitle"><button type="button" class="x" aria-label="Close">&times;</button>
<p class="five" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</p><h2 id="rtitle">Rate us on Google</h2>
<a class="btn" id="greview" href="{e(GOOGLE_REVIEW_URL)}" target="_blank" rel="noopener">Continue to Google</a>
<p class="small">You’ll be redirected to Google in a new window to write your review. Funi Spani stays open.</p></dialog><script src="/rate.js"></script>
<div id="cookies" role="region" aria-label="Cookie notice" hidden><div><strong>Cookie Notification</strong>
<p>We use cookies to give you a better experience, analyse site traffic and better serve advertising. By clicking “Got it”, you consent to our use of cookies as set out in our <a href="/privacy/">Privacy Policy</a>.</p></div>
<div class="actions"><button type="button" class="no" data-choice="no">Decline</button><button type="button" data-choice="yes">Got it</button></div></div>
<style>#fs-pref{{position:fixed!important;left:12px;right:auto;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:2147483000;display:block!important;width:60px;height:60px;padding:0;margin:0;border:0;background:none;cursor:pointer}}#fs-pref img{{display:block;width:100%;height:100%;animation:fsspin 8s linear infinite}}@keyframes fsspin{{to{{transform:rotate(360deg)}}}}@media print{{#fs-pref{{display:none!important}}}}</style>
<button type="button" id="fs-pref" aria-label="Cookie settings" title="Cookie settings" onclick="var b=document.getElementById('cookies');b.hidden=!b.hidden"><img src="data:image/png;base64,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" alt="" width="60" height="60"></button>
<script src="/cookies.js"></script></body></html>"""
    target = OUT / path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(doc, encoding="utf-8")

def load():
    jobs, seen = [], set()
    with open(ROOT / "jobs.csv", newline="", encoding="utf-8-sig") as f:
        for n, row in enumerate(csv.DictReader(f), start=2):
            j = {k: (v or "").strip() for k, v in row.items()}
            try:
                for k in ("title", "company", "location", "province", "description", "email", "posted", "closes"):
                    if not j[k]: raise ValueError(f"missing {k}")
                if not re.fullmatch(r"[^@\s?&]+@[^@\s?&]+\.[^@\s?&]+|https://\S+", j["email"]): raise ValueError("bad email")
                j["sample"] = j["sample"].lower() == "yes"
                if not j["sample"] and j["source"] != "direct" and not j["source"].startswith("https://"): raise ValueError("source must be an https link to the advert")
                closes = dt.date.fromisoformat(j["closes"]); dt.date.fromisoformat(j["posted"])
            except (ValueError, KeyError) as err:
                print(f"Skipped row {n}: {err}"); continue
            if closes < TODAY: continue
            slug = re.sub(r"[^a-z0-9]+", "-", f'{j["title"]} {j["company"]} {j["location"]} {j["reference"]}'.lower()).strip("-")[:100]
            while slug in seen: slug += "-2"
            seen.add(slug); j["slug"] = slug; jobs.append(j)
    return sorted(jobs, key=lambda j: j["closes"])

# Paste your reCAPTCHA v2 "I'm not a robot" SITE key between the quotes. Never put the secret key here.
RECAPTCHA_SITE_KEY = "6LfpzFEuAAAAAPYtj8ZApPZZm2B9j_E3ejXKbZIu"
CAPTCHA = f'<script src="/captcha.js" data-key="{e(RECAPTCHA_SITE_KEY)}"></script>' if RECAPTCHA_SITE_KEY else ""

def apply_box(j, mail, subject, message, z83):
    if j["email"].startswith("https://"):  # online applications only: an https link sits in the email column
        return f'<div id="apply"><a class="btn" href="{e(j["email"])}" target="_blank" rel="noopener">Apply online</a><p>This employer only accepts online applications. You may need to create a free account on their site.</p></div>'
    need = 'your CV and a completed, signed <a href="/Z83-form.pdf" download>Z83 form (download PDF)</a>' if z83 else "your CV"
    gmail = f'https://mail.google.com/mail/?view=cm&fs=1&to={quote(j["email"])}&su={quote(subject)}&body={quote(message)}'
    android = f'intent:{mail[len("mailto:"):]}#Intent;scheme=mailto;package=com.google.android.gm;end'
    ios = f'googlegmail:///co?to={quote(j["email"])}&subject={quote(subject)}&body={quote(message)}'
    app = f'data-android="{e(android)}" data-ios="{e(ios)}" target="_blank" rel="noopener"'
    inner = f"""<a class="btn" href="{e(gmail)}" {app}>Apply</a>
<p><b>Your email opens with everything filled in.</b> Attach {need}, then press Send.</p>
<p>Nothing opened? <a id="gmail" href="{e(gmail)}" {app}>Apply with Gmail</a>, <a href="{e(mail)}">use another email app</a>, or email <b>{e(j["email"])}</b> with the subject <b>{e(subject)}</b>.</p>"""
    if RECAPTCHA_SITE_KEY:
        hidden = base64.b64encode(inner.replace(">Apply</a>", ">Open my email</a>", 1).encode()).decode()
        inner = f'<button type="button" class="btn" id="gate">Apply</button><div id="ways" data-h="{hidden}" hidden></div>'
    return f"""<div id="apply">
{inner}
</div>
<script>(window.fixGmail=function(){{
const u=navigator.userAgent;
document.querySelectorAll("#apply a[data-android]").forEach(a=>{{
const app=/Android/i.test(u)?a.dataset.android:/iPhone|iPad|iPod/i.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)?a.dataset.ios:"";
if(app){{a.href=app;a.removeAttribute("target")}}
}})}})();</script>{CAPTCHA}"""

def closing(j):
    if j.get("open_ended") == "yes": return "No closing date given"
    d = dt.date.fromisoformat(j["closes"])  # shown in words, e.g. 4 January 2027
    return f'Closes {d.day} {d:%B %Y}' + (f' at {e(j["closes_time"])}' if j.get("closes_time") else "")

def job_page(j):
    ref = f' (Ref: {j["reference"]})' if j["reference"] else ""
    subject = j.get("subject") or f'Application: {j["title"]}{ref}'
    z83 = j.get("z83", "").lower() == "yes"
    attached = "My completed Z83 form and CV are attached" if z83 else "My CV is attached"
    time = j.get("closes_time") or "23:59"
    message = f'Good day,\r\n\r\nI am applying for the {j["title"]} position{ref}. {attached}.\r\n\r\nKind regards,\r\n'
    mail = f'mailto:{quote(j["email"], safe="@")}?subject={quote(subject)}&body={quote(message)}'
    head, notice = "", ""
    if j["sample"]:
        head = '<meta name="robots" content="noindex">'
        notice = '<p class="warn">SAMPLE ONLY. This is not a real job.</p>'
    else:
        data = {"@context": "https://schema.org", "@type": "JobPosting", "title": j["title"],
                "description": e(j["description"]).replace("\n", "<br>"), "datePosted": j["posted"], **({} if j.get("open_ended") == "yes" else {"validThrough": f'{j["closes"]}T{time}:00+02:00'}),
                "hiringOrganization": {"@type": "Organization", "name": j["company"]},
                "jobLocation": {"@type": "Place", "address": {"@type": "PostalAddress", "addressLocality": j["location"], "addressRegion": j["province"], "addressCountry": "ZA"}}}
        head = '<script type="application/ld+json">' + json.dumps(data).replace("<", "\\u003c") + "</script>"
    source = f'<p><a href="{e(j["source"])}" rel="nofollow noopener">Read the original advert</a></p>' if j["source"].startswith("https://") else ""
    top = '<p style="text-align:center;margin-top:28px"><a href="#top" class="btn" style="display:inline-block;width:auto;padding:10px 22px">&#8593; Back to top</a></p>' if len(j["description"]) > 900 else ""
    apply = apply_box(j, mail, subject, message, z83)
    body = f"""{notice}<h1>{e(j["title"])}</h1><p><b>{e(j["company"])}</b><br>{e(j["location"])}, {e(j["province"])}<br>{closing(j)}{e(ref)}</p>
{apply}
<p class="pre">{e(j["description"])}</p>{source}
{top}
<script>if(new Date()>new Date("{j["closes"]}T{time}:00+02:00"))document.getElementById("apply").textContent="This job has closed."</script>"""
    page(f'jobs/{j["slug"]}/index.html', f'{j["title"]} in {j["location"]} | Funi Spani', body, f'{j["title"]} at {j["company"]} in {j["location"]}, {j["province"]}. {closing(j)}. Apply yourself, free.', head)

CDN = "https://cdnjs.cloudflare.com/ajax/libs/"
TOOLS = [("jpg-to-pdf", "jpg", "JPG to PDF", "Turn photos of your documents into one PDF.", ".jpg,.jpeg,.png", "pdf-lib/1.17.1/pdf-lib.min.js"),
         ("pdf-to-docx", "pdf", "PDF to Word", "Copies the text into a Word file. Layout and pictures are not kept, and scans will not work.", ".pdf", "pdf.js/3.11.174/pdf.min.js jszip/3.10.1/jszip.min.js"),
         ("docx-to-pdf", "docx", "Word to PDF", "For .docx files. The layout may differ from Word, so check the preview.", ".docx", "mammoth/1.8.0/mammoth.browser.min.js")]

PHOTO = """<div class="center"><p><a href="/">&larr; Back home</a> &nbsp;·&nbsp; <a href="/tools/">All tools</a></p><h1>Photo editor</h1><p>Edit a photo and add your logo. Nothing is uploaded to us.</p>
<div id="drop"><h2>Select your photo</h2><p>or drop it here.</p><button type="button" class="btn" id="pick">Select Photo</button></div>
<input type="file" id="file" accept="image/*" hidden><input type="file" id="logofile" accept="image/*" hidden>
<div id="edit" hidden><div id="stage"><canvas id="view"></canvas><p id="busy" role="status"></p></div>
<div class="row"><button class="btn" id="bg">AI: remove background</button><button class="btn" id="rotate">Rotate</button><button class="btn" id="addlogo">Add logo</button><button class="btn" id="nologo">Remove logo</button></div>
<div class="row"><button class="btn" id="erase" aria-pressed="false">Erase</button><button class="btn" id="restore" aria-pressed="false">Restore</button></div>
<label>Brush size<input type="range" id="brush" min="2" max="20" value="6"></label>
<label><input type="checkbox" id="auto"> Auto enhance</label> <label><input type="checkbox" id="white"> White background</label>
<label>Brightness<input type="range" id="bright" min="-80" max="80" value="0"></label><label>Contrast<input type="range" id="contrast" min="-50" max="80" value="0"></label><label>Colour<input type="range" id="sat" min="0" max="200" value="100"></label><label>Logo size<input type="range" id="size" min="5" max="90" value="25"></label><label>Logo strength<input type="range" id="fade" min="10" max="100" value="100"></label>
<button class="btn" id="save">Save to my device</button><div class="row"><button class="btn" id="reset">Reset</button><button class="btn" id="new">New photo</button></div></div>
<p id="msg" role="status"></p></div><script src="/editor.js"></script>"""

def tool_pages():
    page("tools/photo-editor/index.html", "Photo editor | Funi Spani", PHOTO, "Edit photos and add your logo on your own phone.")
    cards = ""
    for slug, key, name, info, accept, libs in TOOLS:
        cards += f'<a class="btn tool" href="/tools/{slug}/">{name}</a>'
        many = " multiple" if key == "jpg" else ""
        preview = '<div id="doc"></div>' if key == "docx" else ""
        scripts = "".join(f'<script src="{CDN}{x}"></script>' for x in libs.split())
        page(f"tools/{slug}/index.html", f"{name} | Funi Spani", f'''<div data-tool="{key}" class="center noprint"><p><a href="/">&larr; Back home</a> &nbsp;·&nbsp; <a href="/tools/">All tools</a></p><h1>{name}</h1><p>{info} Your file stays on your device.</p>
<div id="drop"><svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18a5 5 0 0 1-.5-10A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9M12 20v-9m-4 4 4-4 4 4"/></svg>
<h2>Select your file to convert</h2><p>or drop your file here.</p>
<div class="split"><button type="button" class="btn" id="pick">Select File</button><details id="more"><summary class="btn" aria-label="More ways to add a file">&#9662;</summary>
<div class="menu"><button type="button" id="local">From my device</button><button type="button" id="url">By URL</button></div></details></div>
<p id="name"></p></div>
<input id="file" type="file" accept="{accept}" hidden{many}><button class="btn" id="go" type="button" hidden>Convert</button><p id="msg" role="status"></p><div id="out"></div></div>{preview}
{scripts}{CAPTCHA}<script src="/tools.js"></script>''', info)
    page("tools/index.html", "Free tools | Funi Spani", f'<div class="center"><p><a href="/">&larr; Back home</a></p><h1>Free tools</h1><a class="btn tool" href="/tools/photo-editor/">Photo editor</a>{cards}</div>')

def info_pages():
    cookies = "We use Google Tag Manager to load Google and other measurement tools. These may set cookies and collect your IP address, device details and pages visited. You can block or delete cookies in your browser."
    if RECAPTCHA_SITE_KEY:
        cookies += ' When you press Apply or Convert, we load Google reCAPTCHA to block bots. Google may set cookies and collect device and usage data under its <a href="https://policies.google.com/privacy">Privacy Policy</a> and <a href="https://policies.google.com/terms">Terms</a>.'
    def add(slug, title, desc, body):
        page(f"{slug}/index.html", f"{title} | Funi Spani", f'<p><a href="/">&larr; Back home</a></p><h1>{title}</h1>{body}', desc)
    add("about", "About us", "Funi Spani lists jobs in South Africa that you apply for yourself, for free.", """
<p>Funi Spani is a free job site made in Ekurhuleni, South Africa. We list job adverts so you can apply by email using the address in the advert, with no login or fee.</p>
<p>We do not employ people or choose who is hired. Always check the original advert before you apply.</p>
<p>We also offer free tools for your documents and photos. The site is paid for by adverts.</p>""")
    ways = ""
    if CONTACT_PHONE: ways += f'<p>Call: <a href="tel:+27{CONTACT_PHONE.replace(" ", "")[1:]}">{e(CONTACT_PHONE)}</a></p>'
    if CONTACT_EMAIL: ways += f'<p>Email: <a href="mailto:{e(CONTACT_EMAIL)}">{e(CONTACT_EMAIL)}</a></p>'
    if CONTACT_WHATSAPP: ways += f'<p>WhatsApp: <a href="https://wa.me/{e(CONTACT_WHATSAPP)}">+{e(CONTACT_WHATSAPP)}</a></p>'
    if CONTACT_ADDRESS: ways += f"<p>Address: {e(CONTACT_ADDRESS)}</p>"
    add("contact", "Contact us", "Contact Funi Spani about a job advert, advertising or your privacy.", (ways or "<p>Our contact details are coming soon.</p>") + """
<p>Contact us to report a suspicious or incorrect advert, to advertise, or with a privacy question.</p>
<p>We cannot tell you the status of an application. Ask the employer named in the advert.</p>""")
    add("privacy", "Privacy policy", "How Funi Spani handles your information.", f"""
<p>Last updated: 27 December 2026. Funi Spani, Ekurhuleni, South Africa, runs this website.</p>
<h2>What we collect</h2><p>There are no accounts or sign-up forms. {cookies} Our hosting company may log technical details such as your IP address, browser and pages visited, to run and protect the site.</p>
<h2>Job applications</h2><p>Applications go from your own email to the employer. We do not receive them. The employer decides how your information is used.</p>
<h2>Free tools</h2><p>Your files are processed on your own device and are not uploaded to us. The tools download software from cdnjs and jsDelivr, and the background remover downloads its AI model from Hugging Face. These services can see your IP address. If you add a file by URL, your browser contacts that website.</p>
<h2>Adverts and links</h2><p>Adverts and links open other websites, Gmail or WhatsApp. Their own privacy policies apply. If we add an advertising service that uses cookies, we will update this page first.</p>
<h2>Cookie notice</h2><p>We use Google Tag Manager to count visits. Google can receive your IP address and device details. Google's tags are told not to use cookies unless you press Got it. Your choice is saved in your browser, and you can change it with Cookie settings at the bottom of any page.</p>
<h2>If you contact us</h2><p>We use your message and contact details only to reply and deal with your request.</p>
<h2>Your rights</h2><p>Under the Protection of Personal Information Act (POPIA) you may ask what information we hold about you, and ask us to correct or delete it. Use our <a href="/contact/">contact page</a>. You may also complain to the <a href="https://inforegulator.org.za/complaints/">Information Regulator</a>.</p>""")
    add("terms", "Terms of service", "The rules for using Funi Spani.", """
<p>Last updated: 26 December 2026. By using this website you accept these terms.</p>
<h2>Our service</h2><p>Funi Spani lists job adverts and offers free tools. We are not the employer and we do not choose who is hired. We do not promise that you will get an interview or a job.</p>
<h2>Job information</h2><p>We take adverts from other sources. They may contain mistakes, change or close early. Check the original advert. Never pay anyone for a job.</p>
<h2>Free tools</h2><p>The tools are provided as they are. Keep your original files and check the results before you use them. Only edit files and logos that you have the right to use.</p>
<h2>Adverts</h2><p>Advertisers are responsible for their own offers. An advert on this site is not our recommendation.</p>
<h2>Fair use</h2><p>Do not misuse, attack or copy the site in bulk, or use it to mislead others.</p>
<h2>Liability</h2><p>As far as the law allows, we are not liable for loss caused by using this site. Nothing here removes rights that the law gives you.</p>
<h2>Changes and law</h2><p>We may update these terms. South African law applies. Questions: <a href="/contact/">contact us</a>.</p>""")

CATEGORIES = [("Creative & advertising", r"design|creative|account (manager|director)|paid media"), ("Health & nursing", r"nurs|clinical|health|medical"), ("Education", r"lecturer|teacher|educat|tutor"),
    ("Human resources", r"human resource|\bhr|\bhrm"), ("Finance & supply chain", r"financ|account|supply chain|procurement|provisioning|asset"),
    ("Marketing & events", r"marketing|communication|events|customer"), ("IT", r"\bit\b|software|developer|data|systems")]

def category(title):
    return next((name for name, words in CATEGORIES if re.search(words, title, re.I)), "Management & other")

def choices(values, first):
    return f'<option value="">{first}</option>' + "".join(f'<option value="{e(v)}">{e(v)} ({values.count(v)})</option>' for v in sorted(set(values)))

# The photo editor's AI engine is served from our own site, so blocked outside servers cannot stop it.
AI_URL = "https://registry.npmjs.org/@huggingface/transformers/-/transformers-3.8.1.tgz"
AI_HASH = "tsTk4zVjImqdqjS8/AOZg2yNLd1z9S5v+7oUPpXaasDRwEDhB+xnglK1k5cad26lL5/ZIaeREgWWy0bs9y9pPA=="

def ai_files():
    try:
        data = urllib.request.urlopen(AI_URL, timeout=120).read()
        if base64.b64encode(hashlib.sha512(data).digest()).decode() != AI_HASH: raise ValueError("wrong checksum")
        (OUT / "ai").mkdir(exist_ok=True)
        with tarfile.open(fileobj=io.BytesIO(data)) as t:
            for name in ("transformers.min.js", "ort-wasm-simd-threaded.jsep.mjs", "ort-wasm-simd-threaded.jsep.wasm"):
                (OUT / "ai" / name).write_bytes(t.extractfile("package/dist/" + name).read())
        print("AI files added")
    except (OSError, ValueError, KeyError, tarfile.TarError) as err:
        print(f"AI files not added, the editor will use outside servers: {err}")

# Job tips: every .txt file in posts/ is one post. Line 1 is the title, line 2 the date (YYYY-MM-DD).
def rich(text):
    return re.sub(r"(https://[^\s<]*[^\s<.,)])", r'<a href="\1">\1</a>', e(text))

def block(b):
    if b.startswith("## "): return f"<h2>{e(b[3:])}</h2>"
    if b.startswith("image:"):
        name, _, alt = b[6:].partition("|")
        if not (ROOT / "posts" / "images" / name.strip()).is_file():
            print(f"Picture not found: {name.strip()}"); return ""
        return f'<img class="post-img" src="/blog-img/{quote(name.strip())}" alt="{e(alt.strip())}" loading="lazy" decoding="async">'
    if b.startswith("- "): return "<ul>" + "".join(f"<li>{rich(x.lstrip('- '))}</li>" for x in b.splitlines()) + "</ul>"
    return f"<p>{rich(b)}</p>"

def tips_pages():
    if (ROOT / "posts" / "images").is_dir(): shutil.copytree(ROOT / "posts" / "images", OUT / "blog-img")
    posts = []
    for f in (ROOT / "posts").glob("*.txt"):
        try:
            title, date, body = f.read_text(encoding="utf-8-sig").replace("\r\n", "\n").split("\n", 2)
            d = dt.date.fromisoformat(date.strip())
        except ValueError:
            print(f"Post skipped, check its first two lines: {f.name}"); continue
        slug = re.sub(r"[^a-z0-9]+", "-", f.stem.lower()).strip("-")
        blocks = [b.strip() for b in re.split(r"\n\s*\n", body) if b.strip()]
        posts.append((d, slug, title.strip(), blocks))
    items = ""
    for d, slug, title, blocks in sorted(posts, reverse=True):
        when = f"{d.day} {d:%B %Y}"
        intro = next((b for b in blocks if not b.startswith(("## ", "- ", "image:"))), title)
        pic = next((block(b) for b in blocks if b.startswith("image:")), "")
        items += f'<li>{pic}<a href="/tips/{slug}/">{e(title)}</a><br><small>{when}</small></li>'
        page(f"tips/{slug}/index.html", f"{title} | Funi Spani", f'<h1>{e(title)}</h1><p><small>{when}</small></p>' + "".join(map(block, blocks)) + '<a class="btn" href="/tips/">MORE POSTS</a>', intro[:155])
    page("tips/index.html", "Job tips | Funi Spani", f'<h1>Job tips</h1><ul class="tips">{items}</ul>', "Simple guides on applying for jobs in South Africa.")
    return ["/tips/"] + [f"/tips/{p[1]}/" for p in posts]

def main():
    shutil.rmtree(OUT, ignore_errors=True)
    shutil.copytree(ROOT / "static", OUT)
    ai_files()
    jobs = load()
    items = ""
    for j in jobs:
        job_page(j)
        tag = '<em>SAMPLE</em> ' if j["sample"] else ""
        items += f'<li data-p="{e(j["province"])}" data-t="{e(j["location"])}" data-g="{e(category(j["title"]))}" data-d="{j["posted"]}" data-c="{j["closes"]}" data-s="{e(" ".join(j["description"].lower().split()))}">{tag}<a href="/jobs/{j["slug"]}/">{e(j["title"])}</a><br>{e(j["company"])} · {e(j["location"])} · {closing(j).replace("Closes", "closes")}</li>'
    provinces = choices([j["province"] for j in jobs], "All provinces")
    towns = choices([j["location"] for j in jobs], "All towns")
    cats = choices([category(j["title"]) for j in jobs], "All categories")
    page("index.html", "No Login, No Fees | Find a Job & Apply Yourself", f"""<div id="stick"><div id="banner" data-slides><div class="hero on"><h1>Find a job. Apply yourself.</h1>
<p>No login, no fees.</p></div>
<a class="bn" href="https://www.beyondstars.co.za" target="_blank" rel="sponsored noopener"><img src="/bn-wedding.jpg" alt="Beyond Stars wedding photography"></a><a class="bn" href="https://wa.me/27834646989" target="_blank" rel="sponsored noopener"><img src="/bn-xdeasy.jpg" alt="XD Easy on WhatsApp"></a><a class="bn" href="https://wa.me/27672840981" target="_blank" rel="sponsored noopener"><img src="/bn-puppet.jpg" alt="Munchie-Munchie puppet show on WhatsApp"></a><a class="bn" href="https://www.coverking.co.za" target="_blank" rel="sponsored noopener"><img src="/bn-coverking.jpg" alt="Cover King custom seat covers"></a></div>
<input id="q" type="search" placeholder="Job title, skill, company or town" aria-label="Search jobs">
<details id="refine"><summary>Refine your search</summary><div class="filters">
<select id="p" aria-label="Province">{provinces}</select><select id="t" aria-label="Town">{towns}</select>
<select id="g" aria-label="Category">{cats}</select>
<select id="d" aria-label="Date posted"><option value="">Posted any time</option><option value="1">Last 24 hours</option><option value="7">Last 7 days</option><option value="14">Last 14 days</option><option value="30">Last 30 days</option></select>
<select id="o" aria-label="Sort by"><option value="">Closing soonest</option><option value="new">Newest first</option></select>
<button type="button" id="clear" class="btn">Clear filters</button></div></details></div>
<p id="count" role="status"></p>
<ul id="list">{items}</ul><p id="none" hidden>No jobs match. Try another word or clear the filters.</p><script src="/search.js"></script>""",
        "New job posts daily across South Africa. Apply yourself, free. Plus a free photo editor and PDF & Word converters to get your documents ready.",
        '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "WebSite", "name": "Funi Spani", "url": SITE + "/"}) + '</script>')
    page("safety/index.html", "Stay safe | Funi Spani", """<div class="center"><p><a href="/">&larr; Back home</a></p><h1>Stay safe</h1>
<img src="/safety.jpg" width="720" height="480" alt="Cartoon of a masked thief with a laptop holding a bank card" style="display:block;width:100%;max-width:420px;height:auto;margin:0 auto 16px;border-radius:14px"><ul>
<li>Never pay to apply, to be interviewed or to get a job.</li>
<li>Check the advert on the employer's own website.</li>
<li>Do not send bank details or your PIN with a CV.</li></ul>
<h2>Your privacy</h2><p>The free tools run on your phone or computer. We do not receive or store your files. Applications go from your email straight to the employer.</p></div>""")
    tool_pages()
    info_pages()
    urls = ["/about/", "/contact/", "/privacy/", "/terms/", "/", "/safety/", "/tools/", "/tools/photo-editor/"] + tips_pages() + [f"/tools/{t[0]}/" for t in TOOLS] + [f'/jobs/{j["slug"]}/' for j in jobs if not j["sample"]]
    (OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(f"<url><loc>{SITE}{u}</loc></url>" for u in urls) + "</urlset>")
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
    page("404.html", "Not found | Funi Spani", '<h1>That job may have closed</h1><p><a href="/">See open jobs</a></p>')
    print(f"Built {len(jobs)} open jobs")

main()
