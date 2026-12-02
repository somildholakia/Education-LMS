"""Public or local visual release: actual live 3D in the opening Fieldnote hero."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
base=os.getenv("DEMO_URL","http://127.0.0.1:4333")
proxy=os.getenv("BROWSER_PROXY")
out=Path(os.getenv("SCREENSHOT_DIR","../lms-visual-artifacts"))
out.mkdir(exist_ok=True,parents=True)

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"),proxy={"server":proxy} if proxy else None)
    for w,h in [(1440,900),(320,568),(390,844)]:
        touch=w<500
        page=b.new_page(viewport={"width":w,"height":h},has_touch=touch,is_mobile=touch,ignore_https_errors=bool(proxy),reduced_motion="reduce")
        page.set_default_timeout(45000 if proxy else 7000)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(base)
        hero=page.get_by_role("region",name="Welcome")
        model=hero.get_by_role("region",name="Interactive accessibility model")
        canvas=model.locator("#lab-visual")
        expect(canvas.locator("polygon")).to_have_count(18)
        first=canvas.locator("polygon").first
        original=first.get_attribute("points")
        expect(first).to_have_attribute("points",original)
        page.wait_for_timeout(280)
        expect(first).to_have_attribute("points",original)
        assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
        if touch:
            nav=page.get_by_role("navigation",name="Learner navigation")
            y=nav.bounding_box()["y"];box=canvas.bounding_box()
            assert box["y"]+box["height"]<=y+1, (w,box,y)
            turn=model.get_by_role("button",name="Turn right")
            assert turn.bounding_box()["height"]>=44
            assert turn.bounding_box()["y"]+turn.bounding_box()["height"]<=y+1,(w,turn.bounding_box(),y)
        page.screenshot(path=out/f"fieldnote-{w}.png")
        turn=model.get_by_role("button",name="Turn right")
        turn.tap() if touch else turn.click()
        expect(first).not_to_have_attribute("points",original)
        feedback=model.get_by_role("button",name="Feedback")
        feedback.tap() if touch else feedback.click()
        expect(feedback).to_have_attribute("aria-pressed","true")
        expect(model.get_by_role("status")).to_contain_text("Show where focus is")
        link=model.get_by_role("link",name="Open the full accessibility lab")
        link.tap() if touch else link.click()
        expect(page.get_by_role("heading",name="3D accessibility lab")).to_be_visible()
        expect(page.get_by_label("Model rotation")).to_have_value("32")
        trigger=page.get_by_role("button",name="Separate layers")
        trigger.tap() if touch else trigger.click()
        expect(trigger).to_have_attribute("aria-pressed","false")
        assert not errors,errors
    print("Passed direct hero and #lab: stable 18 polygon model, no autoplay, accessible feedback, rotation and separate layers on desktop and true 320/390 touch; 44px first-fold controls.")
