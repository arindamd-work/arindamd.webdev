// Shared helpers for the API routes. Files starting with "_" are not exposed as routes by Vercel.
// Talks to Supabase through its REST API (PostgREST) with the service role key,
// which lives only in Vercel environment variables and never reaches the browser.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function config() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  return { url: url.replace(/\/+$/, ''), key };
}

// Insert one row. With ignoreDuplicates, a row that violates the unique key is silently skipped.
async function insertRow(table, row, { onConflict, ignoreDuplicates = false } = {}) {
  const { url, key } = config();
  const query = onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : '';
  const res = await fetch(`${url}/rest/v1/${table}${query}`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: ignoreDuplicates ? 'resolution=ignore-duplicates,return=minimal' : 'return=minimal'
    },
    body: JSON.stringify(row)
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Supabase ${res.status}: ${detail}`);
  }
}

// Parse the JSON body safely (Vercel parses it already when Content-Type is JSON).
function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch { return {}; }
}

// Allow only POST, answer in JSON.
function guard(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return false;
  }
  return true;
}

const clean = (v, max) => String(v ?? '').trim().slice(0, max);

module.exports = { EMAIL_RE, insertRow, readBody, guard, clean };
