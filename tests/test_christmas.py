
import os
from datetime import datetime
import pytest

from playwright.sync_api import Page, expect


BASE_URL = os.getenv(
    "BASE_URL",
    "http://localhost:8080"
).rstrip("/")

STORAGE_KEY = "mooreRossChristmas2026"

TEST_NAME = "QA Automation"
TEST_FAMILY = "Test Family"

ORIGINAL_PICKS = [
    "Knicks",
    "Heat",
    "Lakers",
    "Thunder",
    "Nuggets",
]

OPPOSITE_PICKS = [
    "Spurs",
    "Celtics",
    "76ers",
    "Timberwolves",
    "Warriors",
]

PAGES = [
    "index.html",
    "santa.html",
    "deals.html",
    "pickem.html",
    "calendar.html",
]


@pytest.mark.parametrize("filename", PAGES + ["rules.html"])
def test_page_available(page: Page, filename):

    response = page.goto(
        f"{BASE_URL}/{filename}"
    )

    assert response is not None
    assert response.ok

    expect(page.locator("h1")).to_be_visible()


def test_homepage_navigation(page: Page):

    page.goto(f"{BASE_URL}/index.html")

    for filename in PAGES:
        link = page.locator(
            f'nav a[href$="{filename}"]'
        )

        assert link.count() > 0, (
            f"Missing navigation: {filename}"
        )


def test_family_images(page: Page):

    page.goto(f"{BASE_URL}/index.html")

    expect(
        page.locator("#photo-status")
    ).to_have_text(
        "12 family photos loaded",
        timeout=60000
    )

    slides = page.locator("#slideshow img.slide")

    expect(slides).to_have_count(12)

    for image in slides.all():

        src = image.get_attribute("src")

        assert "/Images/" in src, (
            f"Incorrect image path: {src}"
        )

        assert image.evaluate(
            "(img) => img.complete && img.naturalWidth > 0"
        ), f"Broken image: {src}"

    expect(
        page.locator(".slide.active")
    ).to_have_count(1)


def test_all_homepage_images(page: Page):

    page.goto(f"{BASE_URL}/index.html")

    expect(
        page.locator("#photo-status")
    ).to_have_text(
        "12 family photos loaded",
        timeout=60000
    )

    for image in page.locator("img").all():

        assert image.evaluate(
            "(img) => img.complete && img.naturalWidth > 0"
        ), f"Broken image: {image.get_attribute('src')}"


def test_slideshow_controls(page: Page):

    page.emulate_media(reduced_motion="reduce")

    page.goto(f"{BASE_URL}/index.html")

    expect(
        page.locator("#counter")
    ).to_have_text("1 / 12", timeout=60000)

    page.get_by_role(
        "button",
        name="Next photo"
    ).click()

    expect(
        page.locator("#counter")
    ).to_have_text("2 / 12")

    page.get_by_role(
        "button",
        name="Previous photo"
    ).click()

    expect(
        page.locator("#counter")
    ).to_have_text("1 / 12")


def test_automatic_slideshow(page: Page):

    page.goto(f"{BASE_URL}/index.html")

    expect(
        page.locator("#photo-status")
    ).to_have_text(
        "12 family photos loaded",
        timeout=60000
    )

    first_image = page.locator(
        ".slide.active"
    ).get_attribute("src")

    page.wait_for_function(
        """first => document.querySelector(
            '.slide.active'
        )?.getAttribute('src') !== first""",
        arg=first_image,
        timeout=10000
    )


def submit_picks(page: Page, picks):

    page.locator(
        'input[name="name"]'
    ).fill(TEST_NAME)

    page.locator(
        'input[name="family"]'
    ).fill(TEST_FAMILY)

    for index, team in enumerate(picks):

        page.locator(
            f'input[name="g{index}"][value="{team}"]'
        ).check()
        first_team = team in OPPOSITE_PICKS if index in (0, 2) else team in ORIGINAL_PICKS
        page.locator(f'select[name="m{index}"]').select_option("-10" if first_team else "10")

    page.get_by_role(
        "button",
        name="Save picks"
    ).click()

    expect(
        page.locator("#status")
    ).to_contain_text("saved")


def get_entries(page: Page):

    return page.evaluate(
        """key => JSON.parse(
            localStorage.getItem(key)
        ).entries""",
        STORAGE_KEY
    )


def verify_picks(page: Page, expected):

    entries = get_entries(page)

    matching = [
        entry for entry in entries
        if entry["name"] == TEST_NAME
        and entry["family"] == TEST_FAMILY
    ]

    assert len(matching) == 1, (
        "Duplicate test participant detected"
    )

    assert matching[0]["picks"] == expected
    assert matching[0]["paid"] is False
    assert len(matching[0]["margins"]) == 5
    assert all(abs(m) == 10 for m in matching[0]["margins"])


def test_create_and_update_pickem(page: Page):

    page.clock.install(time=datetime.fromisoformat("2026-12-25T16:50:00+00:00"))
    page.goto(f"{BASE_URL}/pickem.html")

    expect(
        page.locator("#games fieldset")
    ).to_have_count(5)

    # Create test participant.
    submit_picks(page, ORIGINAL_PICKS)
    verify_picks(page, ORIGINAL_PICKS)

    # Confirm persistence after refresh.
    page.reload()
    verify_picks(page, ORIGINAL_PICKS)

    # Update to opposite selections.
    submit_picks(page, OPPOSITE_PICKS)
    verify_picks(page, OPPOSITE_PICKS)

    page.reload()
    verify_picks(page, OPPOSITE_PICKS)

    # Switch back to original selections.
    submit_picks(page, ORIGINAL_PICKS)
    verify_picks(page, ORIGINAL_PICKS)

    page.reload()
    verify_picks(page, ORIGINAL_PICKS)

    expect(
        page.locator("#entries tr")
    ).to_have_count(1)


def test_pickem_required_fields(page: Page):

    page.clock.install(time=datetime.fromisoformat("2026-12-25T16:50:00+00:00"))
    page.goto(f"{BASE_URL}/pickem.html")

    page.get_by_role(
        "button",
        name="Save picks"
    ).click()

    assert page.locator("#entry").evaluate(
        "(form) => !form.checkValidity()"
    )

    expect(
        page.locator("#entries tr")
    ).to_have_count(0)


def test_mobile_homepage(page: Page):

    page.set_viewport_size({
        "width": 390,
        "height": 844
    })

    page.goto(f"{BASE_URL}/index.html")

    expect(
        page.locator("h1")
    ).to_be_visible()

    expect(
        page.locator(".cards .card")
    ).to_have_count(4)

    assert page.evaluate(
        """() => document.documentElement.scrollWidth
        <= window.innerWidth"""
    ), "Mobile horizontal overflow detected"


def test_pickem_csv_export(page: Page):

    page.clock.install(time=datetime.fromisoformat("2026-12-25T16:50:00+00:00"))
    page.goto(f"{BASE_URL}/pickem.html")

    submit_picks(page, ORIGINAL_PICKS)

    page.locator("#drafts > summary").click()
    page.get_by_text("Export or restore picks", exact=True).click()
    with page.expect_download() as download:
        page.get_by_role(
            "button",
            name="Export CSV"
        ).click()

    file = download.value

    assert file.suggested_filename.endswith(".csv")

    content = file.path().read_text(
        encoding="utf-8"
    )

    assert TEST_NAME in content

    for team in ORIGINAL_PICKS:
        assert team in content
