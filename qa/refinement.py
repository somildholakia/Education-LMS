"""Fieldnote 12-pass regression, including the projected 3D lab at phone sizes."""
import os
from datetime import date, timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base=os.getenv("DEMO_URL","http://127.0.0.1:4324").rstrip("/")
proxy=os.getenv("BROWSER_PROXY")
dest=Path(os.getenv("SCREENSHOT_DIR","../lms-refine-artifacts"));dest.mkdir(parents=True,exist_ok=True)
routes=("desktop","320","390")
with sync_playwright() as p:
    opts={"executable_path":os.getenv("CHROMIUM_BIN"),"args":["--no-sandbox"]}
    if proxy:opts["proxy"]={"server":proxy}
    browser=p.chromium.launch(**opts)
    desk=browser.new_page(viewport={"width":1440,"height":900},ignore_https_errors=bool(proxy),accept_downloads=True)
    errors=[];desk.on("pageerror",lambda error:errors.append(str(error)))
    desk.add_init_script("""window.fieldnoteMainWrites=0;const d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(Element.prototype,'innerHTML',{get:d.get,set:function(v){if(this.id==='main')window.fieldnoteMainWrites++;return d.set.call(this,v);}});""")
    desk.goto(base,wait_until="domcontentloaded");expect(desk.get_by_role("heading",name="Make time to learn.")).to_be_visible()
    assert desk.evaluate("window.fieldnoteMainWrites")==1
    desk.screenshot(path=str(dest/"fieldnote-home.jpg"),type="jpeg",quality=86)
    desk.goto(base+"/#course/customer/1",wait_until="domcontentloaded")
    expect(desk.locator(".chapter [aria-current='step']")).to_have_count(1)
    assert desk.locator(".chapter [aria-current='step']").get_attribute("href")=="#course/customer/1"
    note=desk.get_by_label("Private lesson note")
    note.fill("Route-local draft")
    expect(desk.get_by_text("Unsaved draft in this tab.")).to_be_visible()
    desk.goto(base+"/#studio");desk.goto(base+"/#course/customer/1")
    expect(note).to_have_value("Route-local draft")
    assert not desk.evaluate("""JSON.parse(localStorage.getItem('dyvona.fieldnote.studio.v2')).notes['customer/1']""")
    desk.get_by_role("button",name="Save note").click()
    expect(desk.get_by_text("Lesson note saved.")).to_be_visible()
    desk.goto(base+"/#catalog")
    query=desk.get_by_label("Search by title or topic")
    query.fill("interviéw customers")
    expect(desk.locator("#result-count")).to_have_text("1 course")
    desk.evaluate("window.recordedCourse=document.querySelector('#results .card')")
    query.fill("INTERVIEW CUSTOMERS")
    expect(desk.locator("#result-count")).to_have_text("1 course")
    desk.evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))")
    assert desk.evaluate("document.querySelector('#results .card')===window.recordedCourse")
    desk.evaluate("""() => {
      window.searchChanges=0;window.searchObserver=new MutationObserver(()=>window.searchChanges++);
      window.searchObserver.observe(document.querySelector('#results'),{childList:true});
      const el=document.querySelector('#query');
      for(const q of ['o','op','ope','open','']){el.value=q;el.dispatchEvent(new Event('input',{bubbles:true}));}
    }""")
    expect(desk.locator("#result-count")).to_have_text("8 courses")
    assert desk.evaluate("window.searchChanges")==1
    desk.get_by_label("Sort courses").select_option("short")
    desk.wait_for_function(r"""() => {const m=[...document.querySelectorAll('#results article')].map(a=>Number(a.querySelector('.meta').textContent.match(/(\d+) min/)[1]));return m.length===8&&m.every((v,i)=>!i||v>=m[i-1]);}""")
    desk.goto(base+"/#studio")
    desk.goto(base+"/#catalog")
    expect(desk.get_by_label("Sort courses")).to_have_value("short")
    desk.goto(base+"/#lesson-search")
    expect(desk.locator("#lesson-hit-count")).to_have_text("23 lessons")
    expect(desk.locator("#lesson-hits li")).to_have_count(10)
    desk.get_by_role("button",name="Show more lessons").click()
    expect(desk.locator("#lesson-hits li")).to_have_count(20)
    desk.get_by_label("Search lesson library").fill("kêyboard focus")
    expect(desk.locator("#lesson-hit-count")).not_to_have_text("0 lessons")
    desk.goto(base+"/#studio")
    desk.get_by_label("Lesson",exact=True).select_option("web/1")
    desk.get_by_label("Study date").fill((date.today()+timedelta(days=1)).isoformat())
    desk.get_by_role("button",name="Schedule lesson").click()
    expect(desk.get_by_text("Next scheduled session")).to_be_visible()
    desk.evaluate("""() => {const key='dyvona.fieldnote.studio.v2',raw=JSON.parse(localStorage.getItem(key));raw.plan=[{id:'bad',lesson:'web/1',date:'2031-02-30'}];localStorage.setItem(key,JSON.stringify(raw));}""")
    desk.reload();expect(desk.get_by_text("Next scheduled session")).to_have_count(0)
    desk.get_by_role("link",name="Open the 3D accessibility lab").click()
    expect(desk.get_by_role("heading",name="3D accessibility lab")).to_be_visible()
    assert desk.locator("#lab-visual polygon").count()==18
    expect(desk.get_by_label("Model rotation")).to_have_value("32")
    before=desk.locator("#lab-visual polygon").first.get_attribute("points")
    desk.get_by_role("button",name="Turn right").click()
    expect(desk.get_by_label("Model rotation")).to_have_value("77")
    assert desk.locator("#lab-visual polygon").first.get_attribute("points")!=before
    visual=desk.locator("#lab-visual").bounding_box()
    desk.mouse.move(visual["x"]+visual["width"]*.43,visual["y"]+visual["height"]*.49)
    desk.mouse.down()
    desk.mouse.move(visual["x"]+visual["width"]*.63,visual["y"]+visual["height"]*.49,steps=7)
    desk.mouse.up()
    expect(desk.get_by_label("Model rotation")).not_to_have_value("77")
    desk.get_by_role("button",name="Feedback").click()
    expect(desk.get_by_text("Show where focus is",exact=False)).to_be_visible()
    desk.get_by_role("button",name="Separate layers").click()
    expect(desk.get_by_role("button",name="Separate layers")).to_have_attribute("aria-pressed","false")
    desk.get_by_role("button",name="Reset view").click()
    expect(desk.get_by_label("Model rotation")).to_have_value("32")
    desk.screenshot(path=str(dest/"fieldnote-lab.jpg"),type="jpeg",quality=88)
    for width,height in [(320,700),(390,844)]:
        m=browser.new_page(viewport={"width":width,"height":height},is_mobile=True,has_touch=True,reduced_motion="reduce",ignore_https_errors=bool(proxy))
        m.goto(base+"/#lab",wait_until="domcontentloaded")
        expect(m.get_by_role("heading",name="3D accessibility lab")).to_be_visible()
        m.get_by_role("button",name="Turn left").tap()
        expect(m.get_by_label("Model rotation")).to_have_value("-13")
        m.get_by_role("button",name="Controls",exact=True).tap()
        expect(m.get_by_role("button",name="Controls",exact=True)).to_have_attribute("aria-pressed","true")
        assert m.evaluate("document.documentElement.scrollWidth")==width
        m.screenshot(path=str(dest/f"fieldnote-lab-{width}.jpg"),type="jpeg",quality=85)
        m.goto(base+"/#course/access/0");m.get_by_role("button",name="Jump to lesson outline").tap()
        expect(m.locator("#lesson-outline")).to_be_focused()
        assert m.evaluate("document.documentElement.scrollWidth")==width
        m.close()
    assert not errors, errors
    browser.close()
print("Fieldnote 12-pass refinement: browser acceptance passed on desktop and 320/390 touch.")
