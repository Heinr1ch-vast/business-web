# Revenue Launch Studio

A publish-ready monetization website for selling a service, capturing leads, and starting a real revenue funnel.

## What this app now includes

- Premium landing page with a clear sales offer
- Pricing tiers for a revenue-focused business model
- Lead capture form with browser storage and serverless submission support
- Deploy-ready API endpoints for Netlify and Vercel
- Simple local dashboard to review saved inquiries

## Files

- `index.html` — landing page with sales copy, pricing, and lead form
- `styles.css` — responsive layout and monetization-focused visual design
- `script.js` — browser interactions, lead persistence, and API submission
- `api/submitLead.js` — Vercel-style serverless endpoint
- `api/submitBankAccount.js` — Vercel-style database-backed bank account submission endpoint
- `netlify/functions/submitLead.js` — Netlify serverless endpoint
- `netlify/functions/submitBankAccount.js` — Netlify database-backed bank account submission endpoint
- `database/schema.sql` — Supabase table and policy definition
- `vercel.json` — Vercel routing configuration
- `netlify.toml` — Netlify routing configuration

## Monetization flow

1. Visitors land on the page and view the offer
2. They submit an audit or lead request
3. The app stores the inquiry locally and sends the lead to the API endpoint
4. You can connect the endpoint to a real CRM, email workflow, Stripe checkout, or a Supabase database later

## Bank account persistence

1. Create a Supabase project and run the SQL in `database/schema.sql`.
2. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to your hosting environment variables.
3. Submit the bank-account form on the checkout page to persist a record through the serverless endpoint.
4. If the database is not configured, the page will save the record locally in browser storage as a fallback for development.

## Run locally

1. Open `index.html` directly in a browser, or serve the folder with a local web server.
2. Example:
   - `python -m http.server`
   - `npx http-server .`

## Publish options

- GitHub Pages already has a deployment workflow in `.github/workflows/deploy-pages.yml`
- Netlify: use `netlify.toml` and the `netlify/functions` folder
- Vercel: use `vercel.json` and the `api` folder

## Next commercial upgrade

To fully turn this into a money-making product, connect:

- Stripe checkout for monthly plans
- a real email or CRM provider for inbound leads
- a database such as Supabase or Firebase
- analytics and conversion tracking
