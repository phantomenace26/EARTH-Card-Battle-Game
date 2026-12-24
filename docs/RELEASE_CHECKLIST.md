# EARTH — Release Checklist

**Studio:** PHANTOM STUDIOS  
**Status:** Release candidate in development; not yet launch-ready.

## Implemented in the current web build
- [x] Responsive HTML/CSS/JavaScript game shell.
- [x] Official PHANTOM STUDIOS wordmark and emblem SVG assets.
- [x] PWA manifest, service worker, and EARTH app icon.
- [x] Monster and Magic-only card system.
- [x] 8,000 starting LP and 20–40 card deck validation.
- [x] Custom card creator with local image import and card-image export.
- [x] Multiple saved decks and local W/L record.
- [x] Offline AI duel, campaign, tournaments, and world alignment.
- [x] Same-device pass-and-play.
- [x] Settings for battle mode, AI difficulty, and starting alignment.
- [x] No player XP or player-level progression.
- [x] Custom defense-battle damage rule and corrected deck-out timing.

## Required manual QA before public launch
- [x] Open the deployed HTTPS build in iPhone Safari (user-confirmed).
- [x] Add EARTH to the iPhone Home Screen and launch it in standalone mode (user-confirmed).
- [x] Confirm the app opens offline after a successful online load (user-confirmed; service-worker update behavior still needs a separate update-cycle check).
- [x] Create and save a custom card using a photo from the iPhone Photos library (user-confirmed).
- [ ] Save, edit, delete, and export a card image.
- [ ] Create, rename, switch, delete, and reload multiple decks.
- [ ] Confirm saved card images survive reloads without corrupting deck data.
- [x] Play a full AI duel and confirm W/L records update (user-confirmed; all three AI difficulty levels still need separate coverage).
- [ ] Verify 8,000 LP, summoning/tribute rules, Magic activation, effect targeting, and end-turn behavior.
- [ ] Verify custom DEF battle rule: a 2,000 ATK attacker hitting a 4,000 DEF defender causes 2,000 LP damage to the defending player.
- [ ] Verify deck-out only occurs when a player must draw but has no cards remaining.
- [ ] Test same-device pass-and-play and hand privacy.
- [ ] Verify music and SFX toggles persist and respect iOS audio interaction rules.
- [ ] Test on a desktop browser and an Android browser.

## Private phone-to-phone multiplayer
- [x] Confirm the Railway room-service deployment reports online.
- [ ] Verify its health endpoint, room creation/joining API, and WebSocket flow from two devices.
- [x] User-confirmed private room creation, joining, and a completed two-device battle. Invite-link, reconnect, turn-sync edge cases, and W/L persistence still need dedicated QA.
- [ ] Review room authorization, rate limits, abuse handling, and data retention before public launch.\n- [x] Prepare a hardened server candidate with secure randomness, request/message limits, origin checks, and bounded payload validation; JavaScript syntax/static checks pass.\n- [ ] Deploy the candidate to a separate staging service and run two-device compatibility/security regression tests before production replacement.

## Publishing and business readiness
- [ ] Confirm all card art, fonts, music, sound effects, and other assets are original or licensed for commercial use.
- [x] Publish a privacy policy explaining local storage, private-room networking, and the current absence of ads/analytics.
- [x] Add support/contact information and a clear game version (GitHub issue tracker; web/PWA version 0.1.0).
- [ ] Complete each browser portal's submission and monetization review.
- [ ] Prepare separate iOS, Android, and desktop packaging and store assets.
- [ ] Do not add ads, analytics, or paid features until their privacy disclosures and platform policies are reviewed.

## Release rule
Do not describe EARTH as fully tested, live multiplayer, or approved for monetization until the relevant checks above have passed.
