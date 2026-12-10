const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const FILE = path.join(DATA_DIR, 'events.json');
const PASSWORD = process.env.EDIT_PASSWORD || '';

fs.mkdirSync(DATA_DIR, { recursive: true });
let events = [];
try { events = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { events = []; }
const save = () => {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(events, null, 2));
  fs.renameSync(tmp, FILE);
};

const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const ok = (req) => {
  if (!PASSWORD) return false;
  const given = String(req.get('x-edit-password') || '');
  const a = Buffer.from(given), b = Buffer.from(PASSWORD);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
const guard = (req, res, next) => ok(req) ? next() : res.status(401).json({ error: 'unauthorized' });
const clean = (b) => {
  const s = (v, n) => String(v || '').slice(0, n);
  const date = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
  const start = date(b.start), end = date(b.end) || start;
  if (!s(b.title, 200).trim() || !start) return null;
  return {
    title: s(b.title, 200).trim(), type: s(b.type, 30) || 'other',
    start, end: end < start ? start : end,
    time: s(b.time, 40), place: s(b.place, 200), notes: s(b.notes, 2000)
  };
};

app.get('/api/events', (req, res) => res.json(events));
app.post('/api/login', (req, res) => ok({ get: () => req.body && req.body.password })
  ? res.json({ ok: true }) : res.status(401).json({ error: 'unauthorized' }));
app.post('/api/events', guard, (req, res) => {
  const e = clean(req.body); if (!e) return res.status(400).json({ error: 'invalid' });
  e.id = crypto.randomUUID(); events.push(e); save(); res.json(e);
});
app.put('/api/events/:id', guard, (req, res) => {
  const i = events.findIndex(x => x.id === req.params.id);
  const e = clean(req.body);
  if (i < 0 || !e) return res.status(400).json({ error: 'invalid' });
  events[i] = { ...e, id: req.params.id }; save(); res.json(events[i]);
});
app.delete('/api/events/:id', guard, (req, res) => {
  events = events.filter(x => x.id !== req.params.id); save(); res.json({ ok: true });
});
app.post('/api/import', guard, (req, res) => {
  if (!Array.isArray(req.body)) return res.status(400).json({ error: 'invalid' });
  events = req.body.map(b => { const e = clean(b); if (e) e.id = crypto.randomUUID(); return e; }).filter(Boolean);
  save(); res.json({ count: events.length });
});

app.listen(PORT, () => console.log('Listening on ' + PORT));
