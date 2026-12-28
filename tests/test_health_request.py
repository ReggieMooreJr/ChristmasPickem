import os
from playwright.sync_api import expect

BASE=os.getenv("BASE_URL","http://localhost:8000").rstrip("/")
def test_health_request(page):
    page.goto(BASE+"/index.html")
    page.locator("#site-health-check").click()
    expect(page).to_have_url(BASE+"/health-check.html")
    expect(page.locator("#request-health")).to_have_attribute("href","https://github.com/ReggieMooreJr/ChristmasPickem/actions/workflows/production-health.yml")
    expect(page.locator("#health-reports")).to_be_visible()
    page.get_by_role("link",name="Return home").click()
    expect(page).to_have_url(BASE+"/index.html")
