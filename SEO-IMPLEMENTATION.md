# StartupDost SEO implementation notes

## Primary domain
Preferred domain: https://www.startupdost.online/. Canonical URLs and sitemap entries use the HTTPS www host. Confirm Vercel redirects the non-www host to www before launch.

## Google Search Console
1. Add a Domain property for `startupdost.online`.
2. In Vercel DNS, add a TXT record at host `@` with this exact value: `google-site-verification=bnP48XuZMCtj71aCvfIs9oxWMTJWLnfdtZnSSkoe-h8`.
3. Preserve existing Zoho MX and SPF records.
4. Wait for DNS propagation, then click Verify in Search Console.
5. Submit `https://www.startupdost.online/sitemap.xml`.
6. Request indexing for the homepage, services, about, work, contact and Ahmedabad landing page.
7. Monitor Page indexing, Core Web Vitals and Search results.

**Status:** This branch does not create or alter DNS records and does not verify Search Console ownership. Verification remains pending until Google confirms it.

## Page focus
- Homepage: StartupDost brand and business growth services.
- `marketing-agency-ahmedabad.html`: marketing agency in Ahmedabad.
- Services page: six capability groups with descriptive internal anchors.

## Structured data
Pages use Organization and WebSite references, page-level WebPage/ContactPage data, a services ItemList, and a Service entity for the Ahmedabad landing page. No street address, ratings, reviews or unverified client claims are fabricated.

## Google Ads
The existing account ID `AW-618114129` is loaded sitewide as a base tag. A conversion event is not configured because a conversion action label is required.

## Backlinks and rankings
This change does not create backlinks or guarantee rankings. Build relevant editorial links, local citations and useful content through genuine outreach. Avoid automated link schemes.
