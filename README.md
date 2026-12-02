# AyurChain — Ayurvedic Supply Chain Traceability

A React and TypeScript frontend prototype demonstrating how farmers, quality testers and customers could interact with herb provenance records.

[Live demo](https://ayur-chain-blond.vercel.app/)

## Implemented workflows

| Portal | Source-based capabilities |
| --- | --- |
| Farmer | Harvest form, browser geolocation, draggable map marker, image upload, Gemini-assisted image matching, generated batch record |
| Quality tester | Mock batch lookup, moisture and pesticide threshold checks, approval/rejection and downloadable QR generation |
| Customer | Mock batch lookup, camera QR scanning and product details |
| Shared | English, Tamil and Hindi interface; signup/sign-in and password recovery demonstration |

A product-context chatbot uses the Google GenAI SDK and streamed responses.

## Architecture

App.tsx manages portal navigation and view state. FarmerDashboard, TesterDashboard and CustomerPortal implement role-specific interactions. LanguageContext and lib/translations.ts provide localization. QR generation uses qrcode; scanning uses html5-qrcode.

## Local setup

```bash
git clone https://github.com/Mohxnrxy/ayur-chain.git
cd ayur-chain
npm install
npm run dev
```

Build with npm run build and preview with npm run preview. Camera and geolocation require browser permission and a secure context (HTTPS or localhost).

## AI configuration and limitations

AI components reference process.env.API_KEY. A working Gemini configuration is required for those features; the current frontend should not be treated as a secure place for a private API key. Use a server-side proxy before deploying AI functionality with real credentials.

This is a frontend prototype, not a production traceability platform. Batch lookups use mock data, and the generated record is not evidence of a blockchain transaction. Authentication, persistent storage and real cross-portal synchronization are not established by the current implementation. Quality thresholds and AI image matching are demonstration logic, not certified laboratory or botanical verification. QR payloads alone do not establish authenticity.

## Related repository

[AyurHerb-Traceability](https://github.com/Mohxnrxy/AyurHerb-Traceability) describes the broader project concept.

**Author:** [Mohan Raj](https://github.com/Mohxnrxy)
