# Retreat Partners South Africa

## Start here

1. Read **Cape-Town-Blueprint.pdf** for the decision, location analysis, supplier and regulatory checks, sales plan, SEO, launch process and sources. The last page has clickable references. The research folder has an HTML edition.
2. Open **Cape-Town-Research.xlsx**. The Economics tab uses illustrative inputs. Replace the gold cells before quoting. Use the Keywords and Rankings tabs to collect actual Google measurements. The rankings are intentionally blank.
3. Open **preview/index.html** in a browser after extracting the entire archive. It works locally, including the enquiry preview. Opening WhatsApp passes the message to the international service. Nothing is sent automatically.
4. Give the agency the **site** directory only, plus this guide privately. The production target is https://www.retreatpartners.co.za/. The project is independent of Bali. There is no evidence that this build is deployed. Use the publication checks in the report.

## Agency build

From site, use Node.js 20 or newer. No runtime dependencies or package installation are required.

~~~sh
npm run build
VERCEL_ENV=production npm run build
~~~

The first build is for preview and sends a noindex directive. The second writes the indexable output to dist. Vercel sets VERCEL_ENV automatically. Use a separate project with the site folder as root. Serve the contents of dist for a static production server with trailing slashes and the headers in vercel.json. Rebuild from a clean output directory. Never deploy the parent archive or preview copy.

- contact.json is the single source of truth for the international WhatsApp and telephone number. Set the approved South African number with +27, omit the domestic trunk zero and update the label. Review the international desk wording in render.mjs and content.json and reapprove the privacy notice.
- content.json controls copy, headings, FAQ and CTA text. Keep the route and content order. The headline array joins with a space to make the H1. Body links use Markdown and the renderer supports the existing paragraph, list and heading types. The corporate day tabs and activity timelines use the current time and heading patterns. Recheck them after editorial changes.
- photography.json maps the 22 image placements and 6 alternate phone crops. Replace generated scenes with approved local images and update alt text and dimensions. Keep the file size limits. Change the footer disclosure when appropriate. The examples show possible programmes and illustrative spaces. They do not establish staff appointments or property relationships.
- render.mjs assembles HTML and schema, web/assets holds the CSS, JavaScript, mark, locally hosted fonts, licences and images. The research directory includes the full site copy as Markdown and the screening scripts. No account keys, contact lists or raw guest reviews are required.
- Before launch, confirm the domain, terms, privacy notice, operating entity, data handling, local suppliers and venue permissions. The website does not process payments, store messages on a server, automatically send WhatsApp messages, or claim a local registered office.
