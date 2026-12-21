"""Click-through test of the running app (demo mode).

Run the app first (npm run build && npm start), then:
    python3 tests/e2e.py http://localhost:3000
"""
import sys
from playwright.sync_api import sync_playwright, expect

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000"
SHOTS = sys.argv[2] if len(sys.argv) > 2 else "/tmp"

with sync_playwright() as p:
    browser = p.chromium.launch()
    errors = []
    for name, size in [("desktop", {"width": 1440, "height": 1000}), ("phone", {"width": 390, "height": 844})]:
        page = browser.new_page(viewport=size)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: m.type == "error" and "status of 409" not in m.text and errors.append(m.text))  # 409 = a rule said no, which the test expects
        page.request.post(BASE + "/api/reset")
        page.goto(BASE + "/#today")
        expect(page.get_by_role("heading", name="Good")).to_be_visible()
        expect(page.get_by_text("5 cards due")).to_be_visible()
        expect(page.get_by_text("8-day streak")).to_be_visible()
        page.screenshot(path=f"{SHOTS}/peq-{name}-today.png", full_page=True)

        # Practice task: needs proof, then pays XP
        page.get_by_role("button", name="Build a cash flow bridge").click()
        page.get_by_role("button", name="Mark as done").click()
        expect(page.locator("dialog .error")).to_contain_text("Add your proof")
        page.locator("dialog input").fill("W04 cash flow bridge.xlsx")
        page.get_by_role("button", name="Mark as done").click()
        expect(page.locator(".toast")).to_contain_text("+40 XP")

        # Daily review: 5 cards
        page.goto(BASE + "/#review")
        for i in range(5):
            page.get_by_role("button", name="Show answer").click()
            page.get_by_role("button", name="Got it" if i % 2 == 0 else "Try again").click()
        expect(page.get_by_role("heading", name="Review complete.")).to_be_visible()
        expect(page.get_by_text("3 recalled out of 5")).to_be_visible()

        # Quest map: pick week 7
        page.goto(BASE + "/#map")
        page.get_by_role("button", name="Project finance").click()
        expect(page.locator("#weekdetail h2")).to_have_text("Project finance")
        page.screenshot(path=f"{SHOTS}/peq-{name}-map.png", full_page=True)

        # Proof: checks are required
        page.goto(BASE + "/#proof")
        page.locator("input[type=text]").fill("W04 three-statement model v1.xlsx")
        page.get_by_role("button", name="Submit proof").click()
        expect(page.locator(".error")).to_contain_text("Confirm all three checks")
        for box in page.locator("input[type=checkbox]").all():
            box.check()
        page.get_by_role("button", name="Submit proof").click()
        expect(page.get_by_role("heading", name="Proof accepted.")).to_be_visible()
        page.screenshot(path=f"{SHOTS}/peq-{name}-proof.png", full_page=True)

        # Weekly check-in
        page.goto(BASE + "/#week")
        page.get_by_role("button", name="Save plan").click()
        expect(page.get_by_role("button", name="Plan saved")).to_be_visible()
        page.screenshot(path=f"{SHOTS}/peq-{name}-week.png", full_page=True)

        # Today reflects it all: weekly goal 5 of 5, XP 640 + 40 + 120 = 800
        page.goto(BASE + "/#today")
        expect(page.locator(".stats")).to_contain_text("5 / 5 tasks")
        expect(page.locator(".stats")).to_contain_text("300 / 500 XP")
        page.goto(BASE + "/#connections")
        expect(page.get_by_role("heading", name="Connections")).to_be_visible()
        print("ok -", name)
        page.close()
    browser.close()
    if errors:
        print("Browser errors:", errors)
        sys.exit(1)
    print("all click-through tests passed")
