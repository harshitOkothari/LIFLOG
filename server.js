// Optional local server: serves web/ and connects Oura (OAuth2). Run: node server.js  (Node 18+)
const http = require('http'), fs = require('fs'), path = require('path');
const ID = process.env.OURA_CLIENT_ID, SEC = process.env.OURA_CLIENT_SECRET, PORT = 3000;
const REDIR = `http://localhost:${PORT}/oura/callback`, TF = path.join(__dirname, '.oura-token.json');
let tok = fs.existsSync(TF) ? JSON.parse(fs.readFileSync(TF)) : null;
const iso = d => new Date(d).toISOString().slice(0, 10);
async function token(body) {
  const r = await fetch('https://api.ouraring.com/oauth/token', { method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ ...body, client_id: ID, client_secret: SEC }) });
  if (!r.ok) throw new Error('token ' + r.status);
  tok = await r.json(); fs.writeFileSync(TF, JSON.stringify(tok));
}
async function api(p, retry = true) {
  const r = await fetch('https://api.ouraring.com/v2/usercollection/' + p, { headers: { authorization: 'Bearer ' + tok.access_token } });
  if (r.status === 401 && retry && tok.refresh_token) { await token({ grant_type: 'refresh_token', refresh_token: tok.refresh_token }); return api(p, false); }
  if (!r.ok) throw new Error(p + ' ' + r.status);
  return (await r.json()).data;
}
async function data() {
  const q = `?start_date=${iso(Date.now() - 30 * 864e5)}&end_date=${iso(Date.now() + 864e5)}`;
  const [act, sl, wo] = await Promise.all([api('daily_activity' + q), api('sleep' + q), api('workout' + q)]);
  const days = {}, d = k => (days[k] = days[k] || { date: k });
  act.forEach(a => Object.assign(d(a.day), { steps: a.steps, kcal: a.active_calories, distKm: (a.equivalent_walking_distance || 0) / 1000 }));
  sl.filter(x => x.type === 'long_sleep').forEach(x => Object.assign(d(x.day), { sleepMin: Math.round(x.total_sleep_duration / 60), restHr: x.lowest_heart_rate }));
  return { pulled: new Date().toISOString(), source: 'Oura', days: Object.values(days).sort((a, b) => a.date.localeCompare(b.date)),
    workouts: wo.map(w => ({ date: w.day, title: w.activity, min: Math.round((new Date(w.end_datetime) - new Date(w.start_datetime)) / 6e4), distKm: w.distance ? w.distance / 1000 : null, run: /run/i.test(w.activity) })).reverse() };
}
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost'), json = (o, c = 200) => { res.writeHead(c, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
  try {
    if (u.pathname === '/oura/status') return json({ configured: !!(ID && SEC), connected: !!tok });
    if (u.pathname === '/oura/login') { res.writeHead(302, { location: 'https://cloud.ouraring.com/oauth/authorize?' + new URLSearchParams({ response_type: 'code', client_id: ID || '', redirect_uri: REDIR, scope: 'personal daily workout heartrate' }) }); return res.end(); }
    if (u.pathname === '/oura/callback') { await token({ grant_type: 'authorization_code', code: u.searchParams.get('code'), redirect_uri: REDIR }); res.writeHead(302, { location: '/' }); return res.end(); }
    if (u.pathname === '/oura/data') return tok ? json(await data()) : json({ error: 'not connected' }, 401);
    const f = path.join(__dirname, 'web', u.pathname === '/' ? 'index.html' : path.normalize(u.pathname).replace(/^(\.\.[\/\\])+/, ''));
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
  } catch (e) { json({ error: String(e.message) }, 500); }
}).listen(PORT, () => console.log('http://localhost:' + PORT));
