import os, json, uuid, smtplib, ssl
from email.message import EmailMessage
from pathlib import Path
from urllib.parse import urljoin, urlparse
from playwright.sync_api import sync_playwright, expect

BASE=os.environ.get("SITE_URL","https://moore-ross-family-christmas.surge.sh/").rstrip("/")+"/"
results=[]
errors=[]
def check(name, fn):
    try:
        fn()
        results.append({"test":name,"status":"PASS"})
    except Exception as e:
        results.append({"test":name,"status":"FAIL","detail":str(e)[:1000]})
def require(value, message):
    if not value: raise AssertionError(message)
with sync_playwright() as p:
    browser=p.chromium.launch()
    context=browser.new_context(accept_downloads=True)
    page=context.new_page()
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("response",lambda r:errors.append(f"HTTP {r.status}: {r.url}") if r.status>=400 else None)
    page.on("requestfailed",lambda r:errors.append(f"Request failed: {r.url} {r.failure}") if r.failure!="net::ERR_ABORTED" else None)
    def visit(path=""):
        r=page.goto(urljoin(BASE,path),wait_until="load")
        require(r and r.ok,"Page did not return success")
    check("PHC-001 Homepage",visit)
    def music():
        visit()
        if page.locator("#christmas-music-toggle").get_attribute("aria-pressed") != "true":
            page.locator("#christmas-music-toggle").click()
        page.wait_for_function("document.querySelector('#christmas-music-toggle').getAttribute('aria-pressed') === 'true'")
        # Observe actual media time via a separate audio probe using the same generated WAV.
        page.evaluate("""async () => { const a=new Audio(document.querySelector('#christmas-music-download').href); window.__phcAudio=a; await a.play(); }""")
        page.wait_for_function("window.__phcAudio.currentTime > 0.2")
        page.evaluate("window.__phcAudio.pause()")
    check("PHC-008 Music playback",music)
    def pause():
        page.locator("#christmas-music-toggle").click()
        expect(page.locator("#christmas-music-toggle")).to_have_attribute("aria-pressed","false")
    check("PHC-009 Pause",pause)
    def download():
        with page.expect_download() as d: page.locator("#christmas-music-download").click()
        data=Path(d.value.path()).read_bytes()
        require(data[:4]==b"RIFF" and data[8:12]==b"WAVE" and len(data)>44,"Invalid WAV")
    check("PHC-010 Download WAV",download)
    def images():
        visit()
        page.wait_for_function("document.querySelectorAll('#slideshow img, #thumbnails img').length > 0")
        urls=page.locator("img").evaluate_all("(els)=>els.map(e=>e.currentSrc||e.src)")
        require(urls,"No images found")
        for url in set(urls):
            r=context.request.get(url)
            require(r.ok and r.headers.get("content-type","").startswith("image/"),"Broken image: "+url)
        require(page.locator("img").evaluate_all("(els)=>els.every(e=>e.complete&&e.naturalWidth>0)"),"Image failed to decode")
    check("PHC-011 Images",images)
    def slideshow():
        before=page.locator("#counter").inner_text()
        page.locator("[data-slide-direction='1']").click()
        expect(page.locator("#counter")).not_to_have_text(before)
    check("PHC-012 Slideshow",slideshow)
    def navigation():
        visit()
        links=page.locator("a[href]").evaluate_all("(els)=>els.map(e=>e.href)")
        for url in set(links):
            if urlparse(url).netloc==urlparse(BASE).netloc:
                require(context.request.get(url).ok,"Broken link: "+url)
    check("PHC-013 Navigation",navigation)
    for filename in ("santa.html","deals.html","calendar.html","rules.html","health-check.html"):
        check("Page available: "+filename,lambda filename=filename:visit(filename))
    def health_request():
        visit("health-check.html")
        expect(page.locator("#request-health")).to_have_attribute("href","https://github.com/ReggieMooreJr/ChristmasPickem/actions/workflows/production-health.yml")
        expect(page.locator("#health-reports")).to_be_visible()
    check("Health request and reports",health_request)
    check("PHC-002 Pickem page",lambda:visit("pickem.html"))
    def review_panel():
        expect(page.locator("#ai-review")).to_be_visible()
        expect(page.locator("#nba-games")).to_be_visible()
    check("AI review and NBA results panels",review_panel)
    def locked():
        expect(page.locator("#save-picks")).to_be_disabled()
    check("PHC-002b Actual deadline enforcement",locked)
    # Isolated browser only: no real data, payment, or server writes.
    # Freeze time before deadline to exercise historical entry lifecycle.
    context.close()
    context=browser.new_context()
    page=context.new_page()
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.route("**/*",lambda route: route.abort() if route.request.method not in ("GET","HEAD") else route.continue_())
    page.clock.install(time=__import__("datetime").datetime(2026,12,24,12))
    name="PHC-"+uuid.uuid4().hex
    family="Synthetic QA"
    def fill(margin):
        page.locator("[name=name]").fill(name)
        page.locator("[name=family]").fill(family)
        for i in range(5): page.locator(f"[name=m{i}]").select_option(str(margin))
        page.locator("#save-picks").click()
    def row(): return page.locator("#entries tr").filter(has_text=name)
    def create():
        visit("pickem.html")
        require("Entries are saved in this browser only" in page.locator("body").inner_text(),"Storage contract changed; refusing synthetic write")
        fill(10)
        expect(row()).to_have_count(1)
    def persist():
        visit()
        visit("pickem.html")
        expect(row()).to_have_count(1)
    def edit():
        row().get_by_role("button",name="Edit").click()
        fill(-10)
        row().get_by_role("button",name="Edit").click()
        for i in range(5): expect(page.locator(f"[name=m{i}]")).to_have_value("-10")
    def remove():
        expect(row()).to_have_count(1)
        page.once("dialog",lambda d:d.accept())
        row().get_by_role("button",name="Remove").click()
        expect(row()).to_have_count(0)
    def entries():
        return page.evaluate("()=>JSON.parse(localStorage.getItem('mooreRossChristmas2026')||'{\"entries\":[]}').entries")
    baseline=[]
    try:
        visit("pickem.html")
        baseline=entries()
        require(not baseline,"Fresh synthetic browser unexpectedly contains entries")
        check("PHC-003 CREATE",create)
        check("PHC-004 READ after navigation",persist)
        check("PHC-005 UPDATE opposite picks",edit)
    except Exception as e:
        results.append({"test":"CRUD setup","status":"FAIL","detail":str(e)})
    finally:
        check("PHC-006 DELETE synthetic entry",remove)
        check("PHC-007 READ after delete",lambda:(page.reload(),expect(row()).to_have_count(0)))
        check("PHC-015 Verify original data restored",lambda:require(entries()==baseline,"Original entry data not restored"))
        # Destroy the isolated browser context even when a CRUD assertion fails.
        context.close()
    browser.close()
check("PHC-014 Browser and HTTP errors",lambda:require(not errors,"; ".join(errors)))
Path("phc-results.json").write_text(json.dumps(results,indent=2))
failed=any(r["status"]!="PASS" for r in results)
print(json.dumps(results,indent=2))
raise SystemExit(1 if failed else 0)
