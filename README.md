# Sonnatt.ai website

Published free with GitHub Pages at https://sonnattai.com.

**Read this before changing anything (updated 28 December 2026)**

- Edit the HTML pages directly. The page builders in `tools/` are out of date and would put old prices back, so they refuse to run.
- `index.html` is the homepage and `privacy.html` the privacy policy. The team dashboard was taken off the site on 28 December 2026. Don't put it back.
- Every form sends through `assets/form-backup.js` to Netlify, which emails info@sonnattai.com. It also tries the `website_leads` table in Supabase.
- The enquiry form has `id="lf"` on landing pages and guides, and `id="pg-form"` on service and plan pages.
- These pages have no enquiry form on purpose: `/pricing/`, `/ai-house-rules/`, `/training/ai-safety/`, `/safety-check/`.
- `/safety-check/` is the form for AI Safety Check customers and their staff. It is left out of the menus, the sitemap and Google on purpose.
- Never put the owner's name, history or any personal details on any page, in the chatbot, in `llms.txt` or in the hidden page data. The owner had it all removed on 28 December 2026. Show the owner any wording about them and get a clear yes first. The same goes for the owner's other businesses: don't name them or link to them anywhere on the site. The owner asked for this on 28 December 2026.
- The history was cleared on 28 December 2026. Always start from a fresh copy. Never push or merge an older copy or branch, because that would bring back pages the owner had removed.
- Every push to `main` publishes the site (see `.github/workflows/`). Pull first, because more than one chat edits this repo.
