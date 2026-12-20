# HostelLink — SIT Tumkur

Hostel maintenance and complaint tracking web app for Siddaganga Institute of Technology, Tumkur (Engineering IDT Project).

## Project Files
- `index.html` — Page structure and theme colors (`tailwind.config`).
- `styles.css` — Custom layout styles, fonts, and hero grid background.
- `data.js` — Easy-to-edit `HOSTELS`, `CATEGORIES`, logo SVG (`getCrestSvg`), QR SVG (`getQrSvg`), and initial sample data (`INITIAL_DATA`).
- `app.js` — State management (`localStorage`), routing, student portal, tracking, and all 7 management views.

## Quick Edits
- **Change colors:** Edit the hex codes inside `tailwind.config` in `index.html`.
- **Change logo:** Replace the `<svg>...</svg>` inside `getCrestSvg()` in `data.js` with an `<img src="YOUR_LOGO_URL" ... />`.
- **Add/edit hostels or categories:** Update `HOSTELS` or `CATEGORIES` in `data.js`.

## Hosting on GitHub Pages
1. Upload all files in this folder to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Branch**, select `main` and `/ (root)`, then click **Save**.
