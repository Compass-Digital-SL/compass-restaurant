# Project handover: Temper & Tide

Status: concept page, live at https://compass-restaurant.vercel.app/ (Compass Digital portfolio).

## What the page does

- Hero with a 3D plate drawn in three.js (falls back to a photograph without WebGL or with reduced motion).
- Pinned scroll story: the plate comes apart in five parts, each with a photo postcard you move into, then goes back together.
- Kitchen: a pinned stack of seven order tickets that flip away as you scroll; tap one to open the photo viewer.
- Sample menu of six dishes.
- Reserve: the room photo opens from an arched window, then a tilted floor plan. Guests pick a table, day, time and party size; the reservation card is sent to Compass Digital on WhatsApp (+94 76 365 1998) or by email (info@compassdigital.space). Nothing is booked or paid.
- Bottom dock navigation with a scroll meter.

## Replace before a real launch

- `index.html` hero, story, kitchen and room images: stock Unsplash photos hotlinked from images.unsplash.com. Replace with the restaurant's own photos, saved as WebP (800 and 1600 wide) in `assets/img/`. (This build hotlinks because the build sandbox could not download photos.)
- `index.html` brand name "Temper & Tide", favicon `assets/favicon.svg` and `assets/og.jpg`: replace with the real brand, logo and share image.
- `index.html` menu list (`.menu__list`, marked `data-sample`): sample dishes, no prices. Replace with the real menu.
- `index.html` time chips (`#times`) and the floor plan tables (`.tbl`): sample service hours and table layout.
- `script.js` `CONFIG`: Compass Digital's contacts. A real client's WhatsApp, email and phone go here and in the footer `#contact` list.
- `index.html` canonical, `og:url`, `og:image`, `sitemap.xml`, `robots.txt`: the vercel.app address. Change if a custom domain is used.
- JSON-LD `Organization` describes a fictional concept. A real business would need its own details.

## Known limits

- The 3D plate needs WebGL. The checking browser used for this build had WebGL switched off, so the 3D was not seen there; check on a real phone and laptop.
- No reviews, ratings or testimonials by design.
