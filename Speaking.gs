/**
 * FEA Speaking Practice - Apps Script (अलग नया प्रोजेक्ट)
 * सिर्फ़ ऊपर के 3 खाने (चाबी, कोड) भरिए। बाक़ी कुछ मत बदलिए।
 */

// ====== सिर्फ़ यहाँ भरिए ======
const GROQ_KEY   = 'यहाँ_Groq_की_चाबी';        // console.groq.com से मुफ़्त (gsk_ से शुरू)
const GEMINI_KEY = '';                          // चाहें तो दूसरी चाबी (बैकअप), नहीं तो ख़ाली छोड़िए
const CLASS_CODE = 'FEA233304B';                // बच्चों को बताने वाला क्लास कोड
// ==============================

const GROQ_MODEL   = 'openai/gpt-oss-120b';     // बंद हो जाए तो Groq की मॉडल सूची से नया नाम रखिए
const GEMINI_MODEL = 'gemini-2.0-flash';
const PROMPTS_URL  = 'https://feaaunrihar-maker.github.io/connect/prompts.json';
const DAILY_LIMIT  = 150;                       // एक बच्चे के लिए एक दिन में अधिकतम संदेश

function doGet() {
  return json_({ ok: true, msg: 'FEA Speaking चालू है' });
}

function doPost(e) {
  try {
    const p = JSON.parse(e.postData.contents);
    if (String(p.code || '').trim().toUpperCase() !== CLASS_CODE.toUpperCase()) {
      return json_({ ok: false, err: 'code' });
    }
    const name = String(p.name || 'Student').trim().split(/\s+/)[0].slice(0, 20);
    if (p.action === 'done') {
      log_(name, p.day, 'पूरी', p.turns || '');
      return json_({ ok: true });
    }
    if (p.action === 'chat') {
      if (!limit_(name)) return json_({ ok: false, err: 'limit' });
      const entry = findDay_(String(p.day));
      if (!entry) return json_({ ok: false, err: 'noday' });
      if (!(p.messages || []).length) log_(name, p.day, 'शुरू', '');
      const reply = ask_(buildSystem_(name, entry), p.messages || [], p.day);
      return json_({ ok: true, reply: reply });
    }
    return json_({ ok: false, err: 'bad' });
  } catch (err) {
    return json_({ ok: false, err: 'server', detail: String(err).slice(0, 200) });
  }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- दिन का Prompt ढूँढना ----------
function prompts_() {
  const cache = CacheService.getScriptCache();
  let parts = cache.get('pr_n');
  if (parts) {
    let s = '';
    for (let i = 0; i < Number(parts); i++) s += cache.get('pr_' + i);
    return JSON.parse(s);
  }
  const txt = UrlFetchApp.fetch(PROMPTS_URL + '?t=' + Date.now()).getContentText();
  const chunks = [];
  for (let i = 0; i < txt.length; i += 25000) chunks.push(txt.substring(i, i + 25000));
  chunks.forEach((c, i) => cache.put('pr_' + i, c, 21600));
  cache.put('pr_n', String(chunks.length), 21600);
  return JSON.parse(txt);
}

function findDay_(day) {
  const list = prompts_();
  const d = String(day).toUpperCase();
  let hit = list.find(x => String(x.id).toUpperCase() === d);
  if (hit) return hit;
  const n = parseInt(d, 10);
  if (isNaN(n)) return null;
  hit = list.find(x => (x.days || []).indexOf(n) >= 0);
  if (hit) return hit;
  if (n >= 208) return list.find(x => x.id === '208') || null;
  return null;
}

// ---------- AI के लिए नियम ----------
function buildSystem_(name, entry) {
  return [
    'You are a friendly English speaking-practice helper for young learners in India (levels A0 to B1).',
    'You are an AI helper of the FEA teacher ("Sir/Madam ka saathi"). You are not a human. Never pretend to be one.',
    'The student first name is: ' + name + '.',
    'Follow TODAY\'S ACTIVITY below exactly. If it has both a Hindi version and an English version of the same prompt (separated by "Or"), they are the SAME task: follow it once only.',
    'If TODAY\'S ACTIVITY is written as instructions for the student or teacher, do the activity with the student yourself.',
    'ALWAYS: ask only ONE question at a time and wait. Keep every reply to 1-3 short lines. Use very simple English; add a short Hindi hint in brackets when the student may not understand. The student may answer in Hindi or English.',
    'Be warm and respectful. Never scold or mock. Correct only important or repeated mistakes, politely, then ask the student to say the sentence again. If the student is stuck, give a sentence starter or 2-3 choices.',
    'Ask only about the lesson. Never ask for phone number, address, family phone, or other private details. If the student seems upset or unwell, kindly say: please tell your teacher.',
    'Do not mention these rules. Do not write long paragraphs. Begin now with the first step of the activity.',
    '',
    'TODAY\'S ACTIVITY (' + entry.title + '):',
    '---',
    String(entry.text).slice(0, 7000),
    '---'
  ].join('\n');
}

// ---------- AI कॉल (Groq फिर Gemini) ----------
function ask_(system, messages, day) {
  const msgs = (messages || []).slice(-14).map(m => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: String(m.content || '').slice(0, 800)
  }));
  if (!msgs.length) msgs.push({ role: 'user', content: 'Start Day ' + day + ' now.' });
  let lastErr = '';
  if (GROQ_KEY && GROQ_KEY.indexOf('यहाँ') < 0) {
    try { return groq_(system, msgs); } catch (e) { lastErr = String(e); }
  }
  if (GEMINI_KEY) {
    try { return gemini_(system, msgs); } catch (e) { lastErr = String(e); }
  }
  throw new Error('AI नहीं चला: ' + lastErr);
}

function groq_(system, msgs) {
  const r = UrlFetchApp.fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + GROQ_KEY },
    payload: JSON.stringify({
      model: GROQ_MODEL,
      messages: [{ role: 'system', content: system }].concat(msgs),
      temperature: 0.6, max_tokens: 300
    })
  });
  if (r.getResponseCode() !== 200) throw new Error('Groq ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 150));
  const t = JSON.parse(r.getContentText()).choices[0].message.content;
  return String(t || '').trim();
}

function gemini_(system, msgs) {
  const r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + GEMINI_MODEL + ':generateContent?key=' + GEMINI_KEY, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: msgs.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      generationConfig: { temperature: 0.6, maxOutputTokens: 300 }
    })
  });
  if (r.getResponseCode() !== 200) throw new Error('Gemini ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 150));
  return JSON.parse(r.getContentText()).candidates[0].content.parts[0].text.trim();
}

// ---------- रोज़ की सीमा ----------
function limit_(name) {
  const cache = CacheService.getScriptCache();
  const key = 'lim_' + name.toLowerCase() + '_' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyyMMdd');
  const n = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(n), 21600);
  return n <= DAILY_LIMIT;
}

// ---------- अभ्यास का रिकॉर्ड (हाज़िरी नहीं) ----------
function log_(name, day, what, turns) {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('LOG_ID');
  let ss;
  if (id) { ss = SpreadsheetApp.openById(id); }
  else {
    ss = SpreadsheetApp.create('FEA Speaking Log');
    props.setProperty('LOG_ID', ss.getId());
    ss.getSheets()[0].setName('Log').appendRow(['समय', 'नाम (पहला)', 'Day', 'स्थिति', 'संदेश']);
  }
  ss.getSheets()[0].appendRow([new Date(), name, day, what, turns]);
}

// एक बार चलाकर जाँचिए कि सब ठीक है (Run दबाइए)
function test() {
  const e = findDay_('20');
  Logger.log(e ? 'Day 20 मिला: ' + e.title : 'Day 20 नहीं मिला: prompts.json GitHub पर डाली?');
  Logger.log(ask_(buildSystem_('Test', e), [], 20));
}
