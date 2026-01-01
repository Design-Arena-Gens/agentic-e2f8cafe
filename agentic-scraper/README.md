## Agentic Wild Web Scraper

This project is a full-stack Next.js application that unleashes a configurable web crawler directly from the browser. Provide a set of seed URLs, tune depth, breadth, concurrency, and user-agent, then harvest structured summaries for every page the crawler touches.

### Features

- Multi-seed crawling with adjustable depth and hard page limits so you stay in control.
- Adjustable concurrency, custom user-agent, and request timeouts for tuning the scrape profile.
- Server-side scraping pipeline powered by `cheerio` with HTML metadata extraction and outbound link discovery.
- Rich client UI with live stats, result table, and error breakdowns to triage problematic links.
- Built to deploy on Vercel with zero configuration.

### Quick Start

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

The app is available at [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm start
```

### Deploy

Deploy straight to Vercel:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-e2f8cafe
```

### Environment Notes

- All scraping executes server-side through Next.js API routes; no browser CORS issues.
- The crawler respects global caps but does not enforce robots.txt parsing—direct access only.
- Adjust concurrency carefully to avoid overwhelming remote hosts.
