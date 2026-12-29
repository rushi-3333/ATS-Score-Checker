"""Run with Python Playwright and Chromium. Set BASE_URL to test a local build."""
import os
from playwright.sync_api import sync_playwright, expect

url = os.environ.get("BASE_URL", "https://ats-score-checker-peach.vercel.app").rstrip("/") + "/"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.set_default_timeout(10000)
    page.goto(url, wait_until="domcontentloaded", timeout=90000)
    zone = page.locator(".upload-zone, .upload-pdf").first
    zone.wait_for()
    assert "4 MB" in zone.inner_text()
    assert zone.get_attribute("tabindex") == "0"
    with page.expect_file_chooser() as chooser:
        zone.press("Enter")
    chooser.value.set_files({"name":"notes.txt", "mimeType":"text/plain", "buffer":b"bad"})
    expect(page.get_by_role("alert")).to_contain_text("PDF")
    # Deterministic fixture, no data goes to a provider.
    sample = {"name": "example.pdf", "mimeType": "application/pdf", "buffer": b"%PDF-"}
    page.route("**/api/analyze", lambda route: route.fulfill(json={"data": {"overall_score": 81, "summary": "Test summary"}}))
    page.locator("input[type=file]").set_input_files(sample)
    expect(page.locator(".score-value")).to_have_text("81")
    page.evaluate("window.print = () => window.printRequested = true")
    page.get_by_text("Print or save PDF").click()
    assert page.evaluate("window.printRequested")
    page.get_by_text("Clear results").click()
    expect(page.locator(".score-card")).to_have_count(0)
    page.locator("input[type=file]").set_input_files(sample)
    expect(page.locator(".score-value")).to_have_text("81")
    browser.close()
