# ATLAS Facade Engineering

A Node.js website for a facade engineering practice — curtain wall, cladding, structural glass, and delegated design.

## Run locally

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

For auto-reload during development:

```bash
npm run dev
```

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Home |
| `/services` | Engineering services |
| `/projects` | Selected work (filterable) |
| `/about` | Practice |
| `/contact` | Inquiry form |

Contact submissions are stored in `data/inquiries.json` (gitignored).
