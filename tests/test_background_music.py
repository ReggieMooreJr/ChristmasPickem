import os
from playwright.sync_api import expect
def test_music_start_and_pause(page):
    base=os.getenv("BASE_URL","http://localhost:8000").rstrip("/")
    page.goto(base+"/index.html")
    page.locator("h1").click()
    toggle=page.locator("#christmas-music-toggle")
    expect(toggle).to_have_attribute("aria-pressed","true")
    toggle.click()
    expect(toggle).to_have_attribute("aria-pressed","false")
    page.reload()
    page.locator("h1").click()
    expect(toggle).to_have_attribute("aria-pressed","false")
