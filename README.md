# Retreat Partners • Cape Town

A 41-page static site for corporate teams, retreat hosts, travel partners and villas in Cape Town. The production hostname is `www.retreatpartners.co.za`.

## Website

The [site directory](site/) is the source of truth. It uses Node.js 20 or newer with no third-party runtime dependencies. Run these commands from the repository root.

```sh
cd site
npm run build
```

Serve `site/dist` with a static server. The standard build sets noindex. For an indexable production build, use `VERCEL_ENV=production npm run build` from the site directory.

Vercel can build from the repository root using [vercel.json](vercel.json), or from [site](site/) using its own configuration. Publish only the resulting dist directory. Keep the headers in both configurations aligned when editing them. Use a separate Vercel project for South Africa.

## Release source

The [public templates](site/studio/pages/) and [static assets](site/studio/static/) are a curated export of the design system. The build reads the established route list from the existing renderer and the public phone number from site/contact.json. It validates metadata, link reachability and the route count before publication. Private planning data is excluded. Assets in site/web are retained for old URLs and the error page.

Only the production build serves the sitemap and machine-readable catalogue. The contact page prepares a draft entirely in the browser. Test the generated link without sending it. The site accepts no contact form submissions.

## Project files

- [Handover and launch checklist](START-HERE.md)
- [Business and SEO blueprint](Cape-Town-Blueprint.pdf)
- [Research workbook and illustrative financial model](Cape-Town-Research.xlsx)
- [Research, operating checklists and copy](research/)
- [Desktop screenshot](Desktop.jpg) and [mobile screenshot](Mobile.jpg)
- [Offline preview](preview/index.html) from the original handover. Download the repository and open the file locally. Rebuild from source for later revisions.

The research files are visible to anyone who can read this repository. Keep credentials, raw guest reviews, booking details and private business records outside Git. Change the temporary international enquiry line in [contact.json](site/contact.json) when the local number is ready.

### Planning content and quality checks

Edit the page-specific examples in [fieldwork.mjs](site/studio/fieldwork.mjs) and printable chapters in [guide-chapters.mjs](site/studio/guide-chapters.mjs). The build renders each at its template’s `{{fieldwork}}` slot and derives the asset version from the stylesheet and script. Run `npm test` from `site/` after building. The tests check the route inventory, guide schema, checklist markup and local images.

The department portraits are based on the individuals’ photographs. The group, planning, kitchen and lunch scenes are illustrative. The two home films and the terrace film use existing Kling footage. The portrait exports reduce transfer size on small screens. Keep the original paths for older links. The chat prepares drafts on the visitor’s device.
