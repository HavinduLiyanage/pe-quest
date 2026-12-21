/**
 * PE Quest data script for the "pe-quest-data" Google Sheet.
 *
 * The app reads and writes the sheet through this script. It makes the six
 * tabs by itself the first time: quests, cards, proofs, xp_log, activity, checkins.
 *
 * SETUP (one time, on a laptop):
 * 1. Open the pe-quest-data Google Sheet > Extensions > Apps Script.
 * 2. Delete the old code. Paste this whole file. Change SECRET_KEY. Save.
 * 3. Deploy > New deployment > type "Web app".
 *    Execute as: Me.  Who has access: Anyone.  Deploy. Allow access.
 * 4. Copy the Web app URL (ends in /exec). Put it in Vercel as SHEET_URL,
 *    and put SECRET_KEY in Vercel as SHEET_KEY.
 *
 * UPDATING: replace the code, keep your SECRET_KEY line, then
 * Deploy > Manage deployments > pencil icon > Version: New version > Deploy.
 */

const SCRIPT_VERSION = 1;

// Secret key. The app must send the same key. Change it to your own long text.
const SECRET_KEY = 'PUT_YOUR_SECRET_KEY_HERE';

// Leave empty if this script is inside the Google Sheet. If it is a separate
// script, put the Sheet ID here (the long text in the Sheet link between /d/ and /edit).
const SHEET_ID = '';

const TABS = {
  quests:   ['id', 'week', 'type', 'title', 'xp', 'status', 'doneAt', 'proof'],
  cards:    ['id', 'topic', 'q', 'a', 'why', 'next', 'interval', 'reviews'],
  proofs:   ['date', 'week', 'questId', 'file', 'checks', 'result', 'feedback'],
  xp_log:   ['date', 'what', 'proof', 'xp'],
  activity: ['date', 'time', 'kind', 'detail'],
  checkins: ['week', 'date', 'studyDays', 'cardsRight', 'plan', 'duet', 'note'],
};

/* ---------------- Web app entry points ---------------- */

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'list') {
    if (p.key !== SECRET_KEY) return reply_({ ok: false, error: 'bad key' });
    const tabs = {};
    Object.keys(TABS).forEach(function (name) { tabs[name] = readTab_(name); });
    return reply_({ ok: true, version: SCRIPT_VERSION, tabs: tabs });
  }
  return reply_({ ok: true, message: 'PE Quest data script is running' });
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (body.key !== SECRET_KEY) return reply_({ ok: false, error: 'bad key' });
    if (body.action === 'write') return reply_(withLock_(function () { return write_(body.writes || []); }));
    return reply_({ ok: false, error: 'unknown action' });
  } catch (err) {
    return reply_({ ok: false, error: String(err) });
  }
}

/* ---------------- Tabs ---------------- */

function book_() {
  return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

function tab_(name) {
  if (!TABS[name]) throw new Error('unknown tab ' + name);
  const ss = book_();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, TABS[name].length).setValues([TABS[name]]).setFontWeight('bold');
    sh.setFrozenRows(1);
    // Keep everything as plain text, so dates stay as 2027-01-22.
    sh.getRange(1, 1, sh.getMaxRows(), TABS[name].length).setNumberFormat('@');
  }
  return sh;
}

function readTab_(name) {
  const sh = tab_(name);
  const last = sh.getLastRow();
  if (last < 2) return [];
  const head = TABS[name];
  return sh.getRange(2, 1, last - 1, head.length).getDisplayValues()
    .filter(function (r) { return r.join('') !== ''; })
    .map(function (r) {
      const o = {};
      head.forEach(function (h, i) { o[h] = r[i]; });
      return o;
    });
}

function rowOf_(name, row) {
  return TABS[name].map(function (h) {
    const v = row[h];
    return v === undefined || v === null ? '' : String(v);
  });
}

function write_(writes) {
  if (!Array.isArray(writes) || writes.length > 400) return { ok: false, error: 'too many writes' };
  writes.forEach(function (w) {
    const sh = tab_(w.tab);
    const values = rowOf_(w.tab, w.row || {});
    if (w.op === 'append') {
      sh.appendRow(values);
      return;
    }
    if (w.op === 'upsert') {
      const col = TABS[w.tab].indexOf(w.key) + 1;
      if (col < 1) throw new Error('bad key column ' + w.key);
      const last = sh.getLastRow();
      let found = -1;
      if (last >= 2) {
        const keys = sh.getRange(2, col, last - 1, 1).getDisplayValues();
        for (let i = 0; i < keys.length; i++) {
          if (String(keys[i][0]) === String(w.row[w.key])) { found = i + 2; break; }
        }
      }
      if (found > 0) sh.getRange(found, 1, 1, values.length).setValues([values]);
      else sh.appendRow(values);
      return;
    }
    throw new Error('bad op ' + w.op);
  });
  return { ok: true };
}

/* ---------------- Helpers ---------------- */

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
