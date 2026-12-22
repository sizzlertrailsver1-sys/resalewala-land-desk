# Resalewala portal

Public land portal, partner and vendor workspace, and Land Desk in one Node app. It has no packages to install. Data is stored in SQLite and uploaded files, both inside `DATA_DIR`.

## Run it on a computer

1. Install Node 22.13 or newer.
2. Copy `.env.example` to `.env`. Set `ADMIN_PASSWORD` and `SAMPLE_PASSWORD` (10 characters or more).
3. Run `npm start` and open http://localhost:8790. Run `npm test` for the tests.

To start again with fresh sample data, stop the app and delete the `data` folder. This deletes every enquiry in it.

## Put it live on Railway

1. Create a new service from this folder. Railway builds it from the `Dockerfile`.
2. **Add a volume mounted at `/data`.** Without it, every enquiry is lost at the next deploy.
3. Add these variables: `SITE_URL=https://resalewala.com`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `SEED_SAMPLE` (`1` for a demo, `0` for a clean start). Leave `SAMPLE_PASSWORD` out so that the sample partner logins stay closed.
4. Optional: set `LEAD_WEBHOOK_URL` to a Zoho Flow, Make or n8n webhook. Each new enquiry is sent there.
5. Test it on the Railway address, then open Settings > Networking > Custom Domain and add `resalewala.com` and `www.resalewala.com`.
6. Copy the CNAME and TXT records that Railway shows into the domain's DNS. A root domain needs CNAME flattening or ALIAS. If the DNS provider has neither, move the DNS to Cloudflare.

Run one instance only, because SQLite is a single file. Turn on volume backups. For several instances, move to PostgreSQL first.

## Before the public launch

- Land Desk > Settings: add WhatsApp, phone, email, address and MahaRERA number.
- Add real land with real photos, then use Settings > Remove sample data.
- Land Desk > Market rates: enter registered sales and Ready Reckoner rates from documents. They feed the price check on the Sell land page.
- Confirm the house sizes and building costs (`HOUSES` in `public/js/data.js`) with a builder.
- Ask a lawyer to review the NDA (`public/js/data.js`), and the Privacy and Terms pages (`public/js/app.js`).
- Map tiles: OpenStreetMap's public tiles and Esri imagery suit a demo. Get a paid map key before heavy traffic.
- Enquiries do not send SMS, email or WhatsApp messages by themselves. Staff see them in the Land Desk, or through the webhook.

## Where things are

| Path | What it does |
| --- | --- |
| `server.js` | API, permissions and pages |
| `lib/db.js`, `lib/seed.js` | Database, callback times and sample data |
| `public/js/app.js` | Public pages |
| `public/js/partner.js` | Channel partner, vendor and developer workspace |
| `public/js/desk.js` | Land Desk |
| `public/js/i18n.js` | Hindi and Marathi text |
