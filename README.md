# PHANTOM STUDIOS

![PHANTOM STUDIOS logo](studio/phantom-studios-logo.svg)

**Beyond Imagination. Beyond Reality.**

PHANTOM STUDIOS is an independent game studio creating original worlds, characters, and games.

## First title: EARTH — Card Battle Game

EARTH is an original, mobile-first monster card battle game. The current project is a browser-based HTML/CSS/JavaScript application with Progressive Web App (PWA) support.

**Play the current web build:** https://earth-card-battle-game-production.up.railway.app

### Current project foundation
- Responsive interface designed for phones and desktop browsers.
- PWA manifest and service worker for installability and an offline app shell.
- Custom Monster and Magic card creation and deck building.
- AI duels with selectable Rookie, Tactician, and Champion behavior; same-device local multiplayer; and private-room multiplayer foundations.
- Local browser persistence for player data, multiple decks, settings, and W/L records.

### Product direction
- Original EARTH identity; no Yu-Gi-Oh! branding or copied card art.
- Classic Monster and Magic card battles.
- 8,000 starting Life Points.
- 20–40 card decks.
- Win by reducing the opponent to 0 Life Points or exhausting their deck.
- Duel record tracks wins and losses only; no XP or player-level system.
- Hero/Villain alignment is a reputation path, not an XP-level grind.
- Offline AI is the primary play mode.
- Same-device multiplayer and private invitation battles are additional modes.

### Cross-platform release plan
1. Stabilize and test the responsive web/PWA build on iPhone Safari and desktop browsers.
2. Make the game reliably installable on iPhone and Android through supported browser installation flows.
3. Publish the web build to suitable browser-game portals, subject to each portal's review and distribution terms.
4. Package the shared game for native mobile stores and desktop distribution when the game is ready and the required developer accounts are available.

The PWA is the shared starting point; store releases may require platform-specific packaging, testing, privacy disclosures, and review. Publishing and monetization are not yet guaranteed or enabled.

## Release-candidate status
**Current web/PWA version:** 0.1.0 (release candidate). The current build has received a settings and battle-rules polish pass. JavaScript syntax has been checked, but the game has not yet completed real-device QA, private-room server verification, portal review, or app-store review. See [the release checklist](docs/RELEASE_CHECKLIST.md) before treating it as launch-ready.

## Development principles
- Build mobile-first and keep core gameplay usable offline.
- Keep game rules and data separate from presentation where practical.
- Preserve player-created cards and decks.
- Use original or properly licensed art, audio, fonts, and other assets.
- Do not add paid features, ads, analytics, or external services without a clear product and privacy decision.

## Repository
The main playable entry point is `index.html`. PWA configuration is in `manifest.webmanifest` and `sw.js`.

See [the EARTH privacy policy](privacy.html), the [support issue tracker](https://github.com/phantomenace26/EARTH-Card-Battle-Game/issues), `studio/BRAND_GUIDE.md` for the PHANTOM STUDIOS identity and logo assets, and `docs/EARTH_GAME_DESIGN.md` for the initial product specification.
