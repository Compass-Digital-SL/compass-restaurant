---
name: Temper & Tide
kind: Compass Digital concept landing page (restaurant)
colors:
  ground: "#F4EEE1"        # linen, page background
  raised: "#FBF7EE"        # cards, menu band, tickets
  hairline: "#E1D5BD"
  hairline-strong: "#CDBB98"
  text-primary: "#2B1E12"
  text-secondary: "#5A4630"
  text-muted: "#7A6449"
  accent: "#E09A1F"        # turmeric; fills only, dark text on it
  accent-text: "#9A5A06"   # deeper saffron for accent words on linen
  accent-wash: "#F7E2B5"
  leaf: "#3E5B26"
  error: "#A63A22"         # chilli red
  dock: "#2B1E12"
typography:
  display: { family: "Yeseva One", weight: 400, sizes: { display: "clamp(2.6rem, 5.4vw, 5.25rem)", h2: "clamp(2.2rem, 4vw, 3.5rem)", h3: "1.4–3.25rem" }, line-height: 1.08, tracking: "-0.01em" }
  body: { family: "Manrope", weights: [400, 600], sizes: { lead: "1.0625–1.1875rem", body: "1.0625rem", caption: "0.8125–0.875rem" }, line-height: 1.65 }
spacing: 4px grid; section padding clamp(56px, 10vh, 140px); gutter clamp(20px, 4vw, 48px)
radius: { control: 10px, chip: 999px, card: 14px, panel: 20px, ticket: 4px }
elevation: warm brown shadows only (rgba(43,30,18,.45–.55)), large blur, negative spread
motion: { fast: 160ms, mid: 320ms, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scroll: GSAP ScrollTrigger scrub 0.5–0.6 }
breakpoints: { phone: "≤640px", tablet: "≤767px / ≤899px", narrow-form: "≤960px" }
---

# Temper & Tide design system

A rice-and-curry dining room on the Colombo coast. The page is built around one object: the plate.

## Hero, 3D and scroll story

- **Hero:** object-led. The 3D plate (three.js, drawn in code) sits large on the right on wide screens and on top on phones; copy sits beside or below it. Without WebGL the real plate photograph takes its place.
- **3D:** procedural PBR plate. Lathe clay plate with a speckle texture, extruded banana leaf, about 1,400 instanced red-rice grains, a clay bowl with a glossy curry surface, a tempering of extruded curry leaves, instanced mustard seeds and tube chillies, and about 650 instanced coconut flakes. RoomEnvironment lighting, ACES tone mapping, soft shadows on a transparent shadow floor.
- **Scroll story (pattern 3, exploded object):** the story is pinned; scrolling lifts the five parts of the plate apart into a stack and the camera rides up to each one while its chapter text and a photo postcard come in. Each postcard turns flat and comes forward while the photo inside keeps growing, so the scroll moves into the photo. The sixth chapter puts the plate back together.
- **Kitchen:** a pinned "pass" of seven order tickets hanging from a rail. Each scroll step flips the top ticket up and away; tap any ticket for a full-size viewer.
- **Reserve:** the room photo opens from an arched window to full screen, then the floor plan tilts down into a CSS 3D view.

## Navigation and form (must stay unlike the other showcase pages)

- **Nav:** a dark bottom dock (no top bar). Brand mark, three section links with a saffron dot for the current section, a saffron Reserve button and a thin scroll meter along the top edge of the dock. On phones it becomes an icon tab bar.
- **Form:** pick a table on a tilted top-down floor plan (counter, window twos, rounds of 4 and 6, a long table of 12), then day chips, time chips (lunch and dinner) and guest chips that disable what cannot fit. A paper reservation card fills in live and gets a "Request" stamp when complete; it sends to Compass Digital on WhatsApp or by email.

## Do

- Keep turmeric as a fill with dark text; use the deeper saffron for accent words on linen.
- Keep every chapter's text in the HTML so the page reads with JavaScript off.
- Label menus, times and tables as sample data.

## Don't

- No top navigation bar, no generic contact form, no reviews, ratings or testimonials.
- No violet or blue gradients, no glassy cards, no emoji.
- Don't present stock photos as the brand's own kitchen, food or guests.
