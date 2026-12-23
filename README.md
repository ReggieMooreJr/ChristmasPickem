# Moore-Ross Family Christmas — reconstructed edition
This is a newly authored approximation, not a recovered copy of the original site. The live Surge site was inaccessible. The five matchups and $5 fee come from the saved Pick’em workbook; the visual design and home page are new. No original images, other pages, existing entries or backend were recovered. Matchups are not independently verified as the official NBA schedule.

## Run on Mac
Unzip, open Terminal in this folder, run `python3 -m http.server 8000`, and visit http://localhost:8000. Keep using the same browser and URL to access local entries. No external dependencies.

## Deploy
From this folder run `npx surge . YOUR-NEW-SUBDOMAIN.surge.sh` (requires Node.js and a Surge account). Test on a new domain before replacing the existing site. No deployment was performed.

## Data
Entries, payment flags and results are stored in browser localStorage. This is a single-device offline-first tool, not a shared database or authenticated admin system. Export CSV for Excel/Google Sheets and JSON for full backup. Import replaces local data; do not import untrusted files. Clearing browser storage removes entries. Payment flags are manual, not payment processing. Ties split the collected pot; organizer must confirm paid entries and final results before settlement. Existing live-site data is not migrated.
