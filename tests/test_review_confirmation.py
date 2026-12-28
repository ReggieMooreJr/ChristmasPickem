import os
from playwright.sync_api import expect
def test_review_confirmation(page):
    base=os.getenv("BASE_URL","http://localhost:8000").rstrip("/")
    page.route("https://christmas-pickem-dev.onrender.com/**",lambda r:r.fulfill(json=[],headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization"}))
    page.goto(base+"/pickem.html")
    expect(page.locator("#ai-review [name=endpoint]")).to_have_value("https://christmas-pickem-dev.onrender.com")
    expect(page.locator("#ai-review [name=token]")).to_have_value("")
    expect(page.get_by_role("button",name="Confirm connection")).to_be_visible()
