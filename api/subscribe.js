const { EMAIL_RE, insertRow, readBody, guard, clean } = require('./_lib/supabase');

// POST /api/subscribe  { email }
module.exports = async (req, res) => {
  if (!guard(req, res)) return;

  const email = clean(readBody(req).email, 254).toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Enter an email address like name@example.com.' });
  }

  try {
    // Already subscribed? Skip quietly, and give the same answer so the list can't be probed.
    await insertRow('subscribers', { email }, { onConflict: 'email', ignoreDuplicates: true });
    return res.status(201).json({ ok: true });
  } catch (err) {
    console.error('subscribe failed:', err.message);
    return res.status(500).json({ error: 'We could not subscribe you. Try again in a minute.' });
  }
};
