# Ink & Art

Static front end (`index.html`, `styles.css`, `script.js`) plus two Vercel serverless routes that save to Supabase.

| Route | Used by | Saves to table |
|---|---|---|
| `POST /api/contact` | "Tell us what you're making" form | `contact_messages` |
| `POST /api/subscribe` | "Get new posts by email" form | `subscribers` |

## Set up

1. **Supabase:** create a free project, open SQL Editor, paste `supabase/schema.sql` and run it.
2. **Keys:** in Supabase go to Project Settings > API and copy the Project URL and the `service_role` key.
3. **Vercel:** import the repo, then add two environment variables (Project > Settings > Environment Variables):
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Deploy. No build command or framework preset is needed (choose "Other").

View messages and subscribers in Supabase under Table Editor.

## Local testing

`npm i -g vercel`, copy `.env.example` to `.env.local`, fill it in, then run `vercel dev`.
