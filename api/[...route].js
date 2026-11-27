const crypto = require('crypto');

const secret = process.env.SESSION_SECRET || 'development-only-secret-replace-in-vercel';
const demoUsername = process.env.DEMO_USERNAME || 'Romefitnessgym';
const demoPassword = process.env.DEMO_PASSWORD || 'Romefitness2026';
const demo = { id: 'MBR-DEMO', username: demoUsername, email: 'demo@romefitnessgym.com', name: 'Rome Fitness Member', session: 'Morning', role: 'member', status: 'Pending Membership Confirmation', createdAt: '2026-01-01T00:00:00.000Z' };

function cookie(req) { return Object.fromEntries((req.headers.cookie || '').split(';').filter(Boolean).map(v => v.trim().split('='))); }
function sign(user) { const data = Buffer.from(JSON.stringify(user)).toString('base64url'); const mac = crypto.createHmac('sha256', secret).update(data).digest('base64url'); return `${data}.${mac}`; }
function session(req) { const token = cookie(req).rome_session; if (!token) return null; const [data, mac] = token.split('.'); if (!data || !mac) return null; const expected = crypto.createHmac('sha256', secret).update(data).digest('base64url'); if (mac.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null; try { return JSON.parse(Buffer.from(data, 'base64url').toString()); } catch { return null; } }
function json(res, status, value, headers = {}) { res.status(status).setHeader('Cache-Control', 'no-store').setHeader('Content-Type', 'application/json').setHeader('Access-Control-Allow-Origin', process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '*'); Object.entries(headers).forEach(([k,v]) => res.setHeader(k,v)); return res.send(value); }
function clear(res) { res.setHeader('Set-Cookie', 'rome_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0'); return res.status(204).end(); }

module.exports = (req, res) => {
  // Vercel rewrites may omit the catch-all query parameter. The original URL is
  // always available, so prefer it for stable API routing in production.
  const fromUrl = new URL(req.url, 'https://rome-fitness.local').pathname.replace(/^\/api\//, '');
  const route = fromUrl || (Array.isArray(req.query.route) ? req.query.route.join('/') : req.query.route || '');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (route === 'me' && req.method === 'GET') return json(res, 200, { user: session(req) });
  if (route === 'logout' && req.method === 'POST') return clear(res);
  if (route === 'login' && req.method === 'POST') {
    const { identity = '', password = '' } = req.body || {};
    const allowedIdentity = String(identity).toLowerCase() === demoUsername.toLowerCase() || String(identity).toLowerCase() === demo.email;
    if (!allowedIdentity || String(password) !== demoPassword) return json(res, 401, { error: 'Incorrect username/email or password.' });
    const token = sign(demo);
    return json(res, 200, { user: demo, redirect: '/dashboard' }, { 'Set-Cookie': `rome_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400` });
  }
  if (route === 'register' && req.method === 'POST') return json(res, 503, { error: 'Online registration will be available once the production member database is connected.' });
  if (route === 'profile' && req.method === 'PATCH') { const user = session(req); if (!user) return json(res, 401, { error: 'Please sign in first.' }); return json(res, 200, { user, message: 'Profile updates require the production member database.' }); }
  return json(res, 404, { error: 'API route not found.' });
};
