"""Regression coverage for the 2026 Pick'em release. Synthetic isolated browser data."""
import os
from pathlib import Path
import subprocess
import unittest
import pytest
from datetime import datetime

URL = os.getenv("BASE_URL", "http://localhost:8000").rstrip("/") + "/pickem.html"
KEY = "mooreRossChristmas2026"
FIRST = ["Spurs","Heat","76ers","Thunder","Nuggets"]
SECOND = ["Knicks","Celtics","Lakers","Timberwolves","Warriors"]

class PickemRelease(unittest.TestCase):
    @pytest.fixture(autouse=True)
    def browser_page(self, page):
        self.page = page
        self.page.clock.install(time=datetime.fromisoformat("2026-12-25T16:59:00+00:00"))
        self.page.goto(URL)

    def state(self):
        return self.page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",KEY)

    def submit(self,name,margin):
        p=self.page
        p.locator('input[name=name]').fill(name)
        p.locator('input[name=family]').fill("Test Family")
        for i in range(5):
            p.locator(f'select[name=m{i}]').select_option(str(margin))
        p.locator("#save-picks").click()

    def test_homepage_theme_on_mobile(self):
        self.page.set_viewport_size({"width":390,"height":844})
        self.assertEqual(self.page.locator("body").evaluate("(el)=>getComputedStyle(el).backgroundColor"),"rgb(245, 241, 229)")
        self.assertEqual(self.page.locator(".page-hero").evaluate("(el)=>getComputedStyle(el).backgroundColor"),"rgb(20, 40, 30)")
        self.assertTrue(self.page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"))
        self.page.get_by_role("link",name="View official rules").click()
        self.assertEqual(self.page.locator("body").evaluate("(el)=>getComputedStyle(el).backgroundColor"),"rgb(245, 241, 229)")
        self.assertEqual(self.page.locator(".page-hero").evaluate("(el)=>getComputedStyle(el).backgroundColor"),"rgb(20, 40, 30)")

    def test_edit_without_saved_picks(self):
        p=self.page
        p.locator("#load").click()
        self.assertEqual(p.locator("#edit-error").inner_text(),"You have not saved your picks")
        p.locator('[name=name]').fill("Another player")
        self.assertEqual(p.locator("#edit-error").inner_text(),"")
        self.assertIsNone(self.state())

    def test_edit_preservation_and_reload(self):
        self.submit("Synthetic A",-10); self.submit("Synthetic B",20)
        p=self.page
        p.locator("#drafts > summary").click()
        p.get_by_role("checkbox",name="Paid: Synthetic A").check()
        original=self.state()
        p.locator('input[name=name]').fill("synthetic a")
        p.locator('input[name=family]').fill("test family")
        p.locator("#load").click()
        self.assertEqual(p.locator('select[name=m0]').input_value(),"-10")
        for i in range(5):
            p.locator(f'select[name=m{i}]').select_option("30")
        p.locator("#save-picks").click()
        p.reload()
        changed=self.state()
        self.assertEqual(len(changed["entries"]),2)
        self.assertEqual(changed["entries"][0]["picks"],SECOND)
        self.assertEqual(changed["entries"][0]["margins"],[30]*5)
        self.assertTrue(changed["entries"][0]["paid"])
        self.assertEqual(changed["entries"][0]["at"],original["entries"][0]["at"])
        self.assertEqual(changed["entries"][1],original["entries"][1])

    def test_scoring_and_ties(self):
        for name,m in [("A",-10),("B",-20),("C",-20),("D",10),("E",-40)]:
            self.submit(name,m)
        p=self.page
        p.locator("#drafts > summary").click()
        p.get_by_text("Record game results", exact=True).click()
        p.locator("#winner0").select_option("Spurs")
        p.locator("#actual0").fill("10")
        p.locator("#actual0").press("Tab")
        rows={r.locator("td").nth(0).inner_text():[r.locator("td").nth(i).inner_text() for i in (3,4,5)] for r in p.locator("#entries tr").all()}
        self.assertEqual(rows,{"A":["5","2","7"],"B":["5","1","6"],"C":["5","1","6"],"D":["0","0","0"],"E":["5","0","5"]})
        p.locator("#winner1").select_option("Celtics")
        p.locator("#actual1").fill("10")
        p.locator("#actual1").press("Tab")
        self.assertEqual(p.locator("#entries tr").filter(has=p.get_by_role("cell",name="D",exact=True)).locator("td").nth(5).inner_text(),"7")

    def test_cutoff_and_rules_link(self):
        self.submit("Synthetic A",-10)
        p=self.page
        option_values=p.locator('select[name=m0] option').evaluate_all("(els)=>els.map(e=>e.value)")
        self.assertEqual(option_values,['','-40','-30','-20','-10','10','20','30','40'])
        self.assertIn("-40",option_values);self.assertIn("40",option_values);self.assertNotIn("0",option_values)
        p.clock.fast_forward(61000)
        self.assertTrue(p.locator("#save-picks").is_disabled())
        self.assertTrue(p.locator("#load").is_disabled())
        before=self.state()
        p.locator("#entry").evaluate("(f)=>f.dispatchEvent(new Event('submit',{cancelable:true}))")
        self.assertEqual(self.state(),before)
        p.get_by_role("link",name="View official rules").click()
        self.assertIn("Official Christmas Pick",p.title())
        p.get_by_role("link",name="Return to Pick’em").first.click()
        self.assertTrue(p.locator("#save-picks").is_disabled())

    def test_subpage_theme_and_functionality(self):
        base=URL.rsplit("/",1)[0]
        for filename,key,values in [("santa.html","letters",{"Name":"Synthetic child","Letter":"Synthetic wish"}),("deals.html","deals",{"Item":"Synthetic deal","Link":"https://example.com/"})]:
            self.page.goto(base+"/"+filename)
            self.assertEqual(self.page.locator("body").evaluate("(el)=>getComputedStyle(el).backgroundColor"),"rgb(245, 241, 229)")
            for field,value in values.items():
                self.page.locator(f'[name="{field}"]').fill(value)
            self.page.locator("form button").click()
            self.assertIn("Saved",self.page.locator(".form-status").inner_text())
            self.page.reload()
            self.assertIn(next(iter(values.values())),self.page.locator(f'[data-list="{key}"]').inner_text())
        self.assertEqual(self.page.locator('a[href*="secret-santa"]').count(),0)

    def test_shared_calendar(self):
        events=[]
        def handle(route):
            if route.request.method=="POST":
                events.append(route.request.post_data_json)
            route.fulfill(json=events,headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"GET,POST,OPTIONS"})
        p=self.page
        p.route("**/rest/v1/events*",handle)
        p.goto(URL.rsplit("/",1)[0]+"/calendar.html")
        p.locator("#next").click()
        p.locator("#grid button").first.click()
        self.assertTrue(p.locator("#cd").input_value())
        p.locator("#ct").fill("Synthetic dinner")
        p.locator("#cw").fill("Test")
        p.locator("#addf button[type=submit]").click()
        p.locator("#up").get_by_text("Synthetic dinner").wait_for()
        p.reload()
        p.locator("#up").get_by_text("Synthetic dinner").wait_for()

    def test_legacy_data_is_preserved(self):
        d={"entries":[{"name":"Legacy","family":"Test Family","paid":True,"at":"2026-12-24T12:00:00Z","picks":FIRST}],"winners":["Spurs","","","",""]}
        self.page.evaluate("([key,d])=>localStorage.setItem(key,JSON.stringify(d))",[KEY,d])
        self.page.reload()
        self.assertEqual(self.page.locator("#confirmed tr").count(),0)
        self.page.locator("#drafts > summary").click()
        self.assertEqual(self.page.get_by_role("row").filter(has_text="Legacy").locator("td").nth(5).inner_text(),"5")
        self.assertEqual(self.state(),d)
        self.page.locator('input[name=name]').fill("Legacy")
        self.page.locator('input[name=family]').fill("Test Family")
        self.page.locator("#load").click()
        self.assertEqual(self.page.locator('select[name=m0]').input_value(),"")
        self.assertTrue(self.page.locator('input[name=g0][value=Spurs]').is_checked())

class PickemDeterministicRegression(unittest.TestCase):
    def test_node_regression(self):
        script = Path(__file__).with_name("pickem_regression.cjs")
        subprocess.run(["node", "--test", str(script),str(script.with_name("sheets.cjs"))], check=True)



def test_final_submit(page):
    page.clock.install(time=datetime.fromisoformat("2026-12-25T16:50:00+00:00"))
    script=(Path(__file__).parents[1]/'js/submissions.js').read_text()
    page.route('**/js/submissions.js*',lambda r:r.fulfill(content_type='application/javascript',body="const sheetEndpoint='/test-sheet';"+script.split(';',2)[2]))
    rows=[]
    def handle(route):
        if route.request.method=='GET':
            return route.fulfill(json={'entries':rows})
        body=route.request.post_data_json
        assert len(body['picks'])==len(body['margins'])==5
        if not rows and not getattr(handle,'retry',False):
            handle.retry=True
            return route.fulfill(json={'error':'Not saved'})
        rows[:]=[dict(name=body['name'],family=body['family'],paid=False,id='verified')]
        route.fulfill(json={'id':'verified'})
    page.route('**/test-sheet*',handle)
    page.goto(URL)
    page.locator('[name=name]').fill('Jane')
    page.locator('[name=family]').fill('Moore')
    for i in range(5):
        page.locator(f'select[name=m{i}]').select_option('-10')
    page.locator('#save-picks').click()
    assert page.locator('#confirmed tr').count()==0
    page.locator('#final-submit').click()
    page.get_by_text('Not saved',exact=True).wait_for()
    assert page.locator('#confirmed tr').count()==0
    page.locator('#final-submit').click()
    page.locator('#confirmed').get_by_text('Jane').wait_for()
    page.evaluate("localStorage.clear()")
    page.reload()
    page.locator('#confirmed').get_by_text('Jane').wait_for()
    page.locator('[name=name]').fill('Jane')
    page.locator('[name=family]').fill('Moore')
    page.locator('#load').click()
    assert 'submitted' in page.locator('#edit-error').inner_text()
    rows.clear()
    page.reload()
    page.get_by_text('0 confirmed',exact=False).wait_for()
    page.locator('#load').click()
    assert page.locator('#edit-error').inner_text()=='You have not saved your picks'
    assert page.locator('#confirmed tr').count()==0
def test_calendar_google_handoff(page):
    page.route("**/rest/v1/events*",lambda r:r.abort())
    page.goto(URL.rsplit("/",1)[0]+"/calendar.html")
    page.evaluate("window.open=url=>window.calendarLink=url")
    page.fill("#ct","Dinner & games")
    page.fill("#cd","2026-12-31")
    page.click("#google-event")
    assert "dates=20261231%2F20270101" in page.evaluate("calendarLink")
    page.fill("#cti","6:30 PM")
    page.click("#google-event")
    link=page.evaluate("calendarLink")
    assert "dates=20261231T183000%2F20261231T193000" in link
    assert "Dinner+%26+games" in link
