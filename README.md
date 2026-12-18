# Ethan & Olivia — demo wedding invitation

A fictional demo invitation (all names, dates and contacts are made up). Static site, no build step.
Open `index.html` directly, or serve the folder:

    npx serve .        # or: python -m http.server 8080

## Demo details
- Couple: Ethan Alexander & Olivia Rose
- Groom's parents: Daniel Alexander & Sophia Alexander · Bride's parents: William Rose & Charlotte Rose
- Sunday, 14 February 2027 · Ceremony 11:00 AM · Reception 6:30 PM
- Royal Convention Centre, Malappuram, Kerala
- Demo phone numbers (fictional 555-01xx range): groom +1 (202) 555-0147, bride +1 (202) 555-0186

## Features
Opening screen with petals and `?guest=Name` personalisation, countdown to 14 Feb 2027 11:00 AM,
couple + families, photo gallery (swipe / arrows / dots / keyboard / autoplay), ceremony and reception
cards with Directions and Add-to-Calendar, RSVP, wishes wall, background music, admin mode (photo and
text editing, music upload, wish deletion), Save as PDF, and the RSVP dashboard.

- **Data:** RSVPs, wishes, admin text edits, admin photos and the admin music choice are stored in Firebase
  under `demo-ethan-olivia/…` — a separate area, so no other invitation's data appears here.
- **Music:** plays `assets/audio/demo-ambient.mp3` (synthesised, royalty-free) until a track is set with
  ADMIN → SET BGM.
- **Admin mode (hidden from visitors):** open the invitation with `#admin` at the end of the address
  (e.g. `index.html#admin`), then enter PIN `2027EO`. **Dashboard:** open `dashboard.html` directly;
  password `ethanolivia2027`.
- **Photos:** dummy photos hotlinked from images.unsplash.com (free licence). Each can be replaced in admin mode.
- **Calendar:** end times are not part of the demo details, so calendar entries default to one hour.

## Files
    index.html                      markup
    css/style.css                   styles (breakpoints 600 / 700 / 760 / 900 / 1100 px)
    js/app.js                       all behaviour
    dashboard.html                  RSVP dashboard
    og-thumb.jpg                    link-preview image
    assets/audio/demo-ambient.mp3   default music
