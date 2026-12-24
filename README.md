# Girls Iceless Hockey website: preview build

A static site (plain HTML, CSS and JavaScript) built to deploy on Netlify.
No build step: drag this folder onto Netlify's deploy page.

## Pages
index (home), schedule, standings, faq, register, coaches, about, and portal (a design preview of the coach and board portal).

## Where board members make updates without redeploying
Everything that changes during the year comes from one Google Sheet with three tabs:

| Tab | Columns (row 1, exactly) |
| --- | --- |
| Games | Grade, Date, Time, Gym, Home, Away, HomeScore, AwayScore |
| Announcements | Message, Start, End |
| Dates | Event, Date, Notes |

- Grade must match one of: 1st/2nd, 3rd/4th, 5th/6th, 7th/8th, High School
- Dates as YYYY-MM-DD (e.g. 2027-09-10). Time like 6:00 PM
- Gym must match a gym name in js/config.js so directions and calendar locations work
- Leave scores blank until the game is played. Standings calculate automatically.

To connect: in Google Sheets, File > Share > Publish to web, choose each tab, choose CSV, and paste each link into `sheets` in js/config.js. Until then the site shows sample data.

## Settings that change once a season: js/config.js
phase (offseason / registration / season / complete), next season year, fees, payment link, team colors, gyms.

## Forms
Interest list, player registration and coach volunteer forms use Netlify Forms. Submissions appear in Netlify under Forms, and Netlify can email them to a board address. Check your plan's monthly submission limit before registration opens.

Payment: create a Stripe or Square Payment Link for the registration fee and paste it into `paymentLink`. Families are sent there after the form, so card numbers never touch the site.

Privacy: anyone with access to the Netlify account can read form submissions, including health notes. Keep account access limited to the president, vice president and site admin until the portal is built.

## The portal (next phase)
portal.html shows the intended design with made-up players. Making it real needs sign-in and a small database that limits each coach to their own roster. Options: a hosted auth and database service with a free tier (e.g. Supabase or Firebase) wired to this same site.

## SEO included
Unique titles and descriptions per page naming Lake Villa Township and nearby towns, schema.org SportsOrganization and FAQPage data, sitemap.xml, robots.txt, and canonical links to girlsicelesshockey.org.
