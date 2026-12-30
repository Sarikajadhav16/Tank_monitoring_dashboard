# React Ship Tank Monitoring Dashboard

## Setup
1. Create a Vite React project:
   `npm create vite@latest ship-tank-dashboard -- --template react`
2. `cd ship-tank-dashboard && npm install`
3. Replace `src/App.jsx` and `src/App.css` with the supplied files.
4. Run `npm run dev`.

## Features
- SCADA / ship IPMS-inspired dark dashboard
- Editable tank list and clickable schematic tank layout
- Automatic capacity, quantity, remaining-capacity and utilization totals
- Normal / High / Low / Over Limit status indicators
- Corrective action and remarks editor
- Save JSON report, export CSV, print / Save as PDF

The ship plan is a schematic illustration, not an accurate 3D vessel model. Sample data and alert thresholds are for demonstration only. Totals are inventory totals, not approved stability calculations.
