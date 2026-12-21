# PE Quest - setup

PE Quest is a 12-week study app for private equity. It works on a laptop and
on an iPhone Home Screen. All data lives in one Google Sheet in your Drive.

Without step 2, the app shows demo data (Friday 22 January 2027, week 4).

## 1. Google Drive (5 min)

1. In Google Drive, make a folder called **PE Quest**.
2. In it, make five folders: `01 Models`, `02 Memos`, `03 Notes`, `04 Proof`, `05 Prep packs`.
3. In it, make a new Google Sheet called **pe-quest-data**. Leave it empty.
   The script makes the six tabs by itself: quests, cards, proofs, xp_log, activity, checkins.
4. Start every file name with its week, for example `W04 three-statement model v2.xlsx`.

## 2. Google Sheet script (5 min)

1. Open pe-quest-data > Extensions > Apps Script.
2. Delete the old code. Paste all of `PeQuest.gs`.
3. Change `SECRET_KEY` to your own long text. Save.
4. Deploy > New deployment > type "Web app".
   Execute as: Me. Who has access: Anyone. Deploy. Allow access.
5. Copy the URL that ends in `/exec`.

The first time the app opens, it fills the sheet with the 12-week plan and the starter cards.

## 3. Put it online (Vercel, free)

1. Go to vercel.com/new and import the `pe-quest` GitHub repo. Press Deploy.
2. In Vercel: Project > Settings > Environment Variables. Add:
   - `SHEET_URL` = the /exec URL
   - `SHEET_KEY` = your SECRET_KEY
   - `APP_PIN` = a 4 to 6 digit PIN to open the app
   - `APP_SECRET` = any long random text
3. Deployments > Redeploy.

Every push to GitHub deploys again by itself.

## 4. Add to iPhone

Open the Vercel link in Safari > Share > Add to Home Screen > Add.

## 5. Run on the laptop (optional)

```
cp .env.example .env.local     (fill in the 4 values, or leave them empty for demo data)
npm install
npm run dev
```

Open http://localhost:3000.

## Tests

```
npm test                         rules: XP, streak, reviews, proof, check-in
npm run build && npm start
python3 tests/e2e.py http://localhost:3000     clicks through every screen (needs Playwright)
```

## How the rules work

- XP comes only from proof: a file name, a link or a one-line note for each task,
  and three confirmed checks for each project model. Reviews earn no XP.
- Daily review: "Try again" comes back tomorrow. "Got it" waits 3 days, then longer each time.
- Streak: each missed day can be covered by a freeze. You get two freezes each week.
- Each level needs 500 XP.

## What comes next (version 2)

- Claude opens each workbook and audits it (links, typed-in numbers, missing schedules).
- Claude writes new cards from your lessons each Sunday and plans the next week.
- Claude Duet reads the sheet and the folder, and nudges you when nothing moves.
