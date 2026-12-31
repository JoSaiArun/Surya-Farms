/* Optional ElevenLabs connection: the family's own key, kept only on this phone. Gives very natural Telugu voices (model eleven_v4) and
   sound effects made from a description. Every line is saved on the phone after the first time, so the same words never cost twice. */
window.Eleven = (() => {
  const API = 'https://api.elevenlabs.io/', KEY = 'sf-el-v1', get = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }, set = o => { try { localStorage.setItem(KEY, JSON.stringify(Object.assign(get(), o))); } catch (e) {} };
  const MOODS = [['', 'ఆటో'], ['[warmly]', 'ప్రేమగా'], ['[excited]', 'ఉత్సాహంగా'], ['[calm]', 'ప్రశాంతంగా'], ['[storytelling]', 'కథలా'], ['[proudly]', 'గర్వంగా'], ['[whispering]', 'గుసగుసగా']];
  /* saved audio */
  let dbp = null; const db = () => dbp || (dbp = new Promise((ok, no) => { const r = indexedDB.open('sf-eleven', 1); r.onupgradeneeded = () => { r.result.createObjectStore('tts'); r.result.createObjectStore('sfx'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); })), rq = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const load = async (st, k) => { try { return await rq((await db()).transaction(st).objectStore(st).get(k)); } catch (e) { return null; } }, keep = async (st, k, v) => { try { await rq((await db()).transaction(st, 'readwrite').objectStore(st).put(v, k)); } catch (e) {} }, drop = async (st, k) => { try { await rq((await db()).transaction(st, 'readwrite').objectStore(st).delete(k)); } catch (e) {} };
  const hash = s => { let a = 2166136261, b = 5381; for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 16777619); b = (Math.imul(b, 33) + s.charCodeAt(i)) | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length; };
  class Err extends Error { constructor(code, m) { super(m || code); this.code = code; } }
  const TEXT = { key: 'ElevenLabs కీ తప్పుగా ఉంది, లేదా దానికి Text to Speech / Voices అనుమతి లేదు.', quota: 'ఈ నెల ElevenLabs అక్షరాలు అయిపోయాయి. ఉచిత గొంతు వాడండి.', net: 'ElevenLabs కి కనెక్ట్ కాలేదు. ఇంటర్నెట్ చూడండి. (claude.ai లింక్ లో ఇది పనిచేయదు – GitHub లింక్ లో తెరవండి.)', plan: 'ఈ గొంతు మీ ప్లాన్ లో లేదు. వేరే గొంతు ఎంచుకోండి.', bad: 'ElevenLabs ఈ మాటను చదవలేకపోయింది.' };
  async function call(path, body, key) {
    let r; try { r = await fetch(API + path, { method: body ? 'POST' : 'GET', headers: Object.assign({ 'xi-api-key': key || get().key || '' }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined }); } catch (e) { throw new Err('net', TEXT.net); }
    if (r.ok) return r; let d = {}; try { d = await r.json(); } catch (e) {} const st = String((d.detail && (d.detail.status || d.detail.code || d.detail.message)) || d.detail || ''), code = /quota|credit/i.test(st) || r.status === 429 && /limit/.test(st) ? 'quota' : r.status === 401 ? 'key' : r.status === 402 || r.status === 403 ? 'plan' : 'bad'; const e = new Err(code, TEXT[code]); e.status = r.status; e.detail = st; throw e;
  }
  async function connect(key) {
    key = String(key || '').trim(); if (!key) throw new Err('key', TEXT.key); let j; try { j = await (await call('v2/voices?page_size=100', null, key)).json(); } catch (e) { if (e.code !== 'bad') throw e; j = await (await call('v1/voices', null, key)).json(); }
    const voices = (j.voices || []).map(v => ({ id: v.voice_id, n: String(v.name || '').split(/ [-–] /)[0].slice(0, 22), g: (v.labels && v.labels.gender) || '', own: /cloned|generated|professional/.test(v.category || '') ? 1 : 0, pv: v.preview_url || '' })).sort((a, b) => b.own - a.own); set({ key, voices }); await usage().catch(() => {}); return voices;
  }
  async function usage() { const j = await (await call('v1/user/subscription')).json(); set({ tier: j.tier || '', used: j.character_count || 0, limit: j.character_limit || 0, at: Date.now() }); return get(); }
  /* one line of speech as an MP3 blob, from the phone if it was made before */
  async function speak(text, voice, mood) {
    const g = get(), models = g.model ? [g.model] : ['eleven_v4', 'eleven_v3'], k = hash([voice, mood || '', text].join('|')), old = await load('tts', k); if (old) return old; let last = null;
    for (const model_id of models) for (const lang of [{ language_code: 'te' }, {}]) { try { const r = await call(`v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_128`, Object.assign({ text: (mood ? mood + ' ' : '') + text, model_id }, lang)); const b = await r.blob(); await keep('tts', k, b); set({ used: (get().used || 0) + text.length, model: model_id }); return b; } catch (e) { last = e; if (e.code !== 'bad') throw e; } } throw last;
  }
  const saved = async (text, voice, mood) => !!(await load('tts', hash([voice, mood || '', text].join('|'))));
  /* a sound effect from a description, kept in the family's own list */
  async function effect(desc, secs) { const r = await call('v1/sound-generation?output_format=mp3_44100_128', { text: desc, duration_seconds: Math.max(.5, Math.min(30, secs || 6)), prompt_influence: .4 }), b = await r.blob(), id = Date.now().toString(36); await keep('sfx', id, b); set({ sfx: [{ id, n: desc.slice(0, 40) }].concat(get().sfx || []).slice(0, 24) }); usage().catch(() => {}); return id; }
  return { MOODS, TEXT, get, set, on: () => !!get().key, connect, usage, speak, saved, effect, sound: id => load('sfx', id), dropSound: id => { set({ sfx: (get().sfx || []).filter(s => s.id !== id) }); return drop('sfx', id); }, off: () => { try { localStorage.removeItem(KEY); } catch (e) {} }, voice: id => (get().voices || []).find(v => v.id === id) };
})();
