const { EMAIL_RE, insertRow, readBody, guard, clean } = require('./_lib/supabase');

const TYPES = ['Illustration', 'Graphic design', 'Web development', 'A mix of these'];

// POST /api/contact  { name, email, type, message }
module.exports = async (req, res) => {
  if (!guard(req, res)) return;

  const body = readBody(req);
  const name = clean(body.name, 100);
  const email = clean(body.email, 254).toLowerCase();
  const type = clean(body.type, 40);
  const message = clean(body.message, 5000);

  // Same rules as the form in script.js, enforced again on the server.
  const errors = {};
  if (!name) errors.name = 'Enter your name.';
  if (!EMAIL_RE.test(email)) errors.email = 'Enter an email address like name@example.com.';
  if (!TYPES.includes(type)) errors.type = 'Choose what you need.';
  if (message.length < 20) errors.message = 'Tell us a little more, in at least 20 characters.';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Check the form and try again.', errors });

  try {
    await insertRow('contact_messages', { name, email, project_type: type, message });
    return res.status(201).json({ ok: true });
  } catch (err) {
    console.error('contact failed:', err.message);
    return res.status(500).json({ error: 'We could not send your message. Try again in a minute.' });
  }
};
