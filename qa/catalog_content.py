"""Verify the expanded Fieldnote course library on desktop and small touch devices."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base=os.getenv("DEMO_URL","http://127.0.0.1:4320")
proxy=os.getenv("BROWSER_PROXY")
dest=Path(os.getenv("SCREENSHOT_DIR","../lms-content-artifacts"))
dest.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"),proxy={"server":proxy} if proxy else None)
    page=b.new_page(viewport={"width":1440,"height":900},accept_downloads=True,ignore_https_errors=bool(proxy))
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(base)
    expect(page.get_by_text("Four new courses are waiting in your learning library.")).to_be_visible()
    page.screenshot(path=dest/"fieldnote-dashboard.png")
    page.goto(base+"/#catalog")
    expect(page.locator("#result-count")).to_have_text("8 courses")
    page.get_by_label("Collection").select_option("new")
    expect(page.locator("#result-count")).to_have_text("4 courses")
    page.screenshot(path=dest/"fieldnote-catalog.png")
    for name in ["Make digital content accessible","Interview customers with curiosity","Plan a low-risk launch","Build a faster web page"]:
        expect(page.get_by_role("heading",name=name)).to_be_visible()
    page.get_by_label("Category").select_option("Research")
    expect(page.locator("#result-count")).to_have_text("1 course")
    page.get_by_role("link",name="Preview course: Interview customers with curiosity").click()
    expect(page.get_by_role("heading",name="Ask for one real story")).to_be_visible()
    expect(page.get_by_role("complementary",name="Course outline")).to_contain_text("3 lessons · 32 min")
    page.get_by_role("button",name="Enroll in course").click()
    page.get_by_label("Private lesson note").fill("Ask for the previous invoice story before explaining the product.")
    page.get_by_role("button",name="Save note").click()
    page.get_by_role("radio",name="Tell me about the last time you sent an invoice.").check()
    page.get_by_role("button",name="Check answer").click()
    page.get_by_role("button",name="Mark lesson complete").click()
    page.reload()
    expect(page.get_by_label("Private lesson note")).to_have_value("Ask for the previous invoice story before explaining the product.")
    expect(page.get_by_text("Lesson completed")).to_be_visible()
    with page.expect_download() as guide:
        page.get_by_role("button",name="Download study guide").click()
    text=guide.value.path().read_text()
    assert "Interview customers with curiosity" in text and "Choose the next thing to learn (11 min)" in text and text.count("Exercise:")==3
    page.get_by_role("link",name="Study studio").click()
    page.get_by_label("Lesson",exact=True).select_option("web/1")
    page.get_by_role("button",name="Schedule lesson").click()
    expect(page.locator("#study-planned")).to_contain_text("Send an appropriately sized image")
    for width,height in [(320,568),(390,844)]:
        mobile=b.new_page(viewport={"width":width,"height":height},is_mobile=True,has_touch=True,ignore_https_errors=bool(proxy))
        mobile.on("pageerror",lambda e:errors.append(str(e)))
        mobile.goto(base+"/#catalog")
        mobile.get_by_role("link",name="Find a specific lesson").tap()
        mobile.locator("#study-lookup").fill("release gate inbox")
        # Search indexes prose and exercise, not quiz answers.
        expect(mobile.locator("#lesson-hit-count")).to_have_text("0 lessons")
        mobile.locator("#study-lookup").fill("enquiry form release gate")
        expect(mobile.locator("#lesson-hit-count")).to_have_text("1 lesson")
        mobile.get_by_role("link",name="Define a release gate").tap()
        expect(mobile.get_by_role("heading",name="Define a release gate")).to_be_visible()
        assert mobile.evaluate("document.documentElement.scrollWidth===innerWidth")
        mobile.screenshot(path=dest/f"fieldnote-content-{width}.png")
    assert not errors,errors
    print("Expanded catalog passed: eight courses, four additions, category/collection filters, content search and touch routing at 320/390, enrollment, note persistence, quiz progress, guide, and planner.")
