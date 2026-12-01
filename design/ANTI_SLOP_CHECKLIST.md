# Anti-slop checklist: pass before showing the owner anything

Run `npm run design:check` first. It covers everything marked **[auto]**. Then
walk the rest by eye on the 1440px and 390px screenshots.

## The 3-second questions
- [ ] Could this be any generic AI portfolio at a glance? If yes, redo it.
- [ ] Is the hierarchy clear in 3 seconds: who, what he does, how to reach him?
- [ ] Is the whitespace intentional rather than filler?
- [ ] Does the layout **differ** between desktop and mobile, rather than just scaling down?
- [ ] Is the copy specific and checkable, with every claim linking to proof?
- [ ] Is there one signature moment rather than motion sprinkled everywhere?
- [ ] Unconstrained-AI test: does the page have 3 or more of {indigo/purple primary, default font, gradient headline, exactly 3 equal cards, inconsistent shadows}? If so, it fails.

## Bans: colour and surface
- [ ] Purple → blue, cyan or pink gradients
- [ ] Gradient headline text **[auto]**
- [ ] Indigo or violet as the default primary
- [ ] Glow orbs and blur blobs
- [ ] Glassmorphism or neon without a brand reason **[auto: backdrop-filter budget]**
- [ ] The current default trios (cream + serif + terracotta; near-black + acid accent; broadsheet hairlines + italic serif + tracked mono labels) unless DESIGN.md chose them with a stated reason
- [ ] One grey 0.1-opacity shadow on everything
- [ ] Light or dark picked by category instead of by the viewing scene

## Bans: type
- [ ] Inter, Roboto, Open Sans or Space Grotesk as display **[auto]**, plus the convergence list in Impeccable's `new-work.md` (Fraunces, Playfair, Syne, DM Sans, Outfit, Plus Jakarta…)
- [ ] The default sans everywhere, in weights 400 and 600 only
- [ ] An all-caps eyebrow line over every heading
- [ ] One coloured or italic word in every headline
- [ ] `A · B · C` meta strings as decoration
- [ ] `01 / 02 / 03` numbering on things that are not a sequence
- [ ] An arrow on every button or link
- [ ] More than 8 font sizes on a page **[auto]**
- [ ] Monospace as a "technical" costume rather than for code or data

## Bans: layout
- [ ] Centred everything
- [ ] The universal skeleton (hero → 3 identical cards → CTA → 4-column footer)
- [ ] Bento grids or identical rounded-card grids as page structure
- [ ] Cards inside cards
- [ ] One corner radius on every element
- [ ] An icon tile above every heading
- [ ] Fake browser chrome around screenshots
- [ ] Chip or badge clouds standing in for content
- [ ] Fade-in-on-scroll on everything

## Bans: content
- [ ] Invented stats, logos or testimonials
- [ ] Emoji used as icons
- [ ] Vague copy: elevate, unlock, seamless, passionate, crafting, leverage
- [ ] Placeholder content **[auto]**

## The floor: never ship
- [ ] Contrast below 4.5:1 (text) or 3:1 (large text and UI) **[auto: axe]**
- [ ] Missing or invisible focus states **[auto]**
- [ ] No reduced-motion support **[auto: infinite animations]**
- [ ] Horizontal overflow at 360–1920px **[auto]**
- [ ] Tap targets under 24px **[auto]** (aim for 44px; warned)
- [ ] Missing empty, loading or error states, or states the screen does not signify
- [ ] Console errors or failed same-origin requests **[auto]**
- [ ] Screenshots at 1440px and 390px not opened and checked by eye
