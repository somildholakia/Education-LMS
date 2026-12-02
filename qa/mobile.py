"""Desktop and touch acceptance for the phone-first Fieldnote release."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base=os.getenv("DEMO_URL","http://127.0.0.1:4310")
proxy=os.getenv("BROWSER_PROXY")
screens=Path(os.getenv("SCREENSHOT_DIR","../lms-v3-artifacts"))
screens.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"),proxy={"server":proxy} if proxy else None)
    desktop=b.new_page(viewport={"width":1440,"height":900},ignore_https_errors=bool(proxy),accept_downloads=True)
    errors=[]
    desktop.on("pageerror",lambda e:errors.append(str(e)))
    desktop.goto(base)
    desktop.screenshot(path=screens/"fieldnote-dashboard.png")
    desktop.get_by_role("link",name="Explore courses").click()
    desktop.get_by_role("link",name="Find a specific lesson").click()
    lookup=desktop.locator("#study-lookup")
    lookup.fill("riskiest assumption")
    expect(desktop.locator("#lesson-hit-count")).to_have_text("0 lessons")
    lookup.fill("prototype paper")
    expect(desktop.locator("#lesson-hit-count")).to_have_text("1 lesson")
    desktop.get_by_role("link",name="Prototype the smallest idea").click()
    desktop.get_by_role("checkbox",name="I did this exercise").check()
    desktop.reload()
    expect(desktop.get_by_role("checkbox",name="I did this exercise")).to_be_checked()
    with desktop.expect_download() as artifact:
        desktop.get_by_role("button",name="Download study guide").click()
    contents=artifact.value.path().read_text()
    assert "Prototype the smallest idea (13 min)" in contents and contents.count("Exercise:") == 3
    desktop.get_by_role("link",name="Study studio").click()
    expect(desktop.get_by_text("1 exercise finished")).to_be_visible()

    for width,height in [(320,568),(390,844)]:
        phone=b.new_page(viewport={"width":width,"height":height},is_mobile=True,has_touch=True,ignore_https_errors=bool(proxy))
        phone.on("pageerror",lambda e:errors.append(str(e)))
        phone.goto(base)
        nav=phone.get_by_role("navigation",name="Learner navigation")
        expect(nav.get_by_role("link",name="Overview")).to_have_attribute("aria-current","page")
        nav_box=nav.bounding_box()
        assert nav_box["y"]>height*.75 and nav_box["y"]+nav_box["height"]<=height+1,nav_box
        resume=phone.get_by_role("link",name="Continue learning")
        assert resume.bounding_box()["y"]+resume.bounding_box()["height"]<nav_box["y"]
        assert phone.evaluate("document.documentElement.scrollWidth === innerWidth")
        phone.screenshot(path=screens/f"fieldnote-phone-{width}.png")
        resume.tap()
        expect(phone.get_by_role("heading",name="Map the decision")).to_be_visible()
        phone.get_by_role("checkbox",name="I did this exercise").tap()
        expect(phone.get_by_role("checkbox",name="I did this exercise")).to_be_checked()
        nav.get_by_role("link",name="Explore courses").tap()
        phone.get_by_role("link",name="Find a specific lesson").tap()
        phone.locator("#study-lookup").fill("chart axis")
        expect(phone.locator("#lesson-hit-count")).to_have_text("1 lesson")
        phone.get_by_role("link",name="Read a chart critically").tap()
        expect(phone.get_by_role("heading",name="Read a chart critically")).to_be_visible()
        assert phone.evaluate("document.documentElement.scrollWidth === innerWidth")
        assert nav.get_by_role("link",name="Achievements").bounding_box()["height"]>=44
    assert not errors,errors
    print("Passed desktop search, private exercise persistence, guide download, and 320/390px touch navigation/search/resume with no overflow.")
