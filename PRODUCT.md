# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Students and young professionals in and around Jaipur deciding whether to attend TEDxLNMIIT and booking a ticket.
- Students at other colleges considering the Campus Ambassador programme for the 2027 edition.
- Prospective partners and sponsors evaluating the event (brochure at `public/Brochure/`).
- The LNMIIT organising team, who maintain content through `src/data/`.

## Product Purpose

The official website of TEDxLNMIIT, an independently organized TED event at The LNM Institute of Information Technology, Jaipur. It presents the current edition (speakers, theme, tickets, team, sponsors), archives past editions and talks, and recruits campus ambassadors. Success is ticket registrations, ambassador applications and partner enquiries.

## Positioning

The 2027 edition, on 10 January 2027 at LNMIIT Jaipur, is built around the theme "Inventing North": "Some follow a direction. Others invent one." The site carries that theme throughout rather than presenting a generic event page.

## Operating Context

- Static Astro site deployed at https://tedxlnmiit.in, with React islands for interactive pieces.
- Tickets are booked on the home page (`/#ticket-prices`); LNMIIT students have a native ₹499 pass.
- Campus Ambassador applications for 2027 are not open yet; the page must show that state instead of an application link.

## Capabilities and Constraints

- Content lives in `src/data/` (speakers, team, faculty, navigation).
- Every page shares `MainLayout` (loader, star background, glass navigation, footer); motion respects `prefers-reduced-motion` and a device-based light motion tier.
- TEDx licensing rules apply: the event must be described as independently organized and use the TEDx name correctly.

## Brand Commitments

- Name: TEDxLNMIIT. Theme for 2027: "Inventing North", with the supplied wordmark at `public/images/inventing-north.webp`.
- Contact: tedxlnmiit@lnmiit.ac.in. Socials: Instagram, LinkedIn and YouTube (@tedxlnmiit).

## Evidence on Hand

- 2027 speaker line-up in `src/data/currentSpeakers.js`; past editions in `src/data/pastSpeakers.js`.
- Event photography in `public/Gallery/`; partner logos in `public/CurrentPartners/` and `public/PrevPartners/`.
- Campus Ambassador benefits (confirmed for 2027): free event ticket, exclusive merchandise and goodies, official certificate, networking with speakers, leadership and organisational experience.
- Campus Ambassador responsibilities (confirmed for 2027): promote the event, help organise TEDx-related campus events, engage the community, share ideas worth spreading, represent TEDxLNMIIT at their institution.
- No ambassador testimonials, numbers or past-ambassador stories exist; do not invent them.

## Product Principles

- One theme, carried everywhere: each page should feel part of "Inventing North".
- Say only what is true: no invented numbers, quotes or claims.
- The next step is always obvious: tickets, applications or contact.
