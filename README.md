# Retreat Partners • Cape Town

A seven-page static site for corporate offsites, villa partners and private wellness groups in Cape Town. The production hostname is `www.retreatpartners.co.za`.

## Website

The [site directory](site/) is the source of truth. It uses Node.js 20 or newer with no third-party runtime dependencies. Run these commands from the repository root.

```sh
cd site
npm run build
```

Serve `site/dist` with a static server. The standard build sets noindex. For an indexable production build, use `VERCEL_ENV=production npm run build` from the site directory.

Vercel can build from the repository root using [vercel.json](vercel.json), or from [site](site/) using its own configuration. Publish only the resulting dist directory. Keep the headers in both configurations aligned when editing them. Use a separate Vercel project for South Africa.

## Project files

- [Handover and launch checklist](START-HERE.md)
- [Business and SEO blueprint](Cape-Town-Blueprint.pdf)
- [Research workbook and illustrative financial model](Cape-Town-Research.xlsx)
- [Research, operating checklists and copy](research/)
- [Desktop screenshot](Desktop.jpg) and [mobile screenshot](Mobile.jpg)
- [Offline preview](preview/index.html) from the original handover. Download the repository and open the file locally. Rebuild from source for later revisions.

The research files are visible to anyone who can read this repository. Keep credentials, raw guest reviews, booking details and private business records outside Git. Change the temporary international enquiry line in [contact.json](site/contact.json) when the local number is ready.
