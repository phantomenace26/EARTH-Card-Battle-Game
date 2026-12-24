# EARTH — Platform Release Plan

**Studio:** PHANTOM STUDIOS  
**Game:** EARTH — Card Battle Game  
**Current release line:** 0.1.0 web/PWA release candidate  
**Status:** Private testing; not approved for public store launch yet.

## Product direction

EARTH is an original Monster + Magic card battler. The first priority is a dependable, installable browser game that works on iPhone and can later be packaged for Android and desktop without splitting the game into incompatible versions.

Keep the core game fair and offline-friendly. Do not add pay-to-win purchases, paid stat boosts, paid card power, loot-box pressure, or ads that interrupt a duel.

## Release sequence

### 1. Stabilize the current web/PWA build

- Keep the existing production URL working while testing changes.
- Complete the release checklist in `docs/RELEASE_CHECKLIST.md`.
- Test fresh install, returning install, offline launch, service-worker update, storage persistence, and recovery after a browser restart.
- Test AI Rookie, Tactician, and Champion separately.
- Test local pass-and-play, including hand privacy at every handoff.
- Test core rules: normal summon, tribute summon, Monster/Magic activation, continuous effects, targeting, battle damage, life-point loss, deck-out timing, win/loss recording, and sound toggles.
- Verify the privacy policy still matches actual storage, network traffic, and room-service behavior.
- Keep private phone battles invite-only until the security items in `docs/PRIVATE_MULTIPLAYER_SECURITY_REVIEW.md` are addressed and tested.

### 2. Android

- First validate the PWA install and gameplay in current Android Chrome.
- Check safe-area/layout behavior, file/photo import, storage persistence, audio, offline caching, and private-room reconnect behavior.
- Only after browser validation, decide whether a Trusted Web Activity wrapper is sufficient. A wrapper must not be used to disguise a broken or incomplete web build.
- Store submission requires a developer-owned Play Console account, accurate data-safety declarations, app listing assets, and review.

### 3. Desktop

- Validate the responsive web build at desktop widths and with mouse/keyboard input.
- Confirm card creation, deck management, duel controls, and dialogs are usable without touch.
- Prefer the same web release initially. Consider a desktop wrapper only if users need native packaging or OS integration.

### 4. Native iPhone app

- Treat native iOS as a separate later milestone, not a claim about the current PWA.
- Reuse the established game rules and data model where practical.
- Implement native photo selection/camera import, local card/deck persistence, offline AI, audio controls, and safe local pass-and-play.
- Test on physical devices and supported iOS versions.
- App Store distribution requires the publisher's Apple Developer account, identity/business details as applicable, privacy disclosures, app review assets, and approval.

## Multiplayer launch gate

The current private-room service is a working two-device prototype, not a hardened public multiplayer backend. Before promoting it broadly:

1. Use cryptographically secure room codes.
2. Add create/join/message rate limits and request/message size caps.
3. Validate deck payloads and game-state structures before accepting or relaying them.
4. Enforce the official app origin on HTTP and WebSocket handshakes.
5. Review bearer-token handling and infrastructure logging.
6. Add abuse monitoring and a clear retention/expiry policy.
7. Test reconnects, duplicate/replayed messages, invalid tokens, guessed room codes, oversized payloads, two-client limits, and service restarts.
8. Re-run the two-device end-to-end test after each backend change.

Do not risk a working invite flow by making unverified backend changes directly in production. Develop and validate a compatible change before deployment.

## Ethical monetization principles

Potential future revenue should not compromise competitive fairness:

- Optional cosmetic card backs, board themes, avatars, sleeves, and visual effects.
- Optional supporter pack or one-time premium edition, with clear contents and no gameplay advantage.
- Optional expansion content only if it remains balanced and clearly disclosed.
- No paid random card packs, paid power, energy timers, or pay-to-win matchmaking.
- Keep the basic game playable offline without a recurring subscription.

Do not activate purchases until platform rules, tax obligations, refund handling, age suitability, privacy disclosures, and support processes are reviewed.

## What still requires the publisher

These steps cannot be completed safely or legitimately without the owner's direct participation:

- Creating/maintaining Apple and Google developer accounts and completing identity/payment verification.
- Accepting store agreements and paying any platform fees.
- Supplying legal publisher contact details where required.
- Testing on physical Android/desktop devices not available to the development process.
- Approving final store screenshots, age ratings, privacy/data-safety declarations, and release submission.

## Definition of public launch readiness

A platform is ready only when its release checklist is fully tested, privacy and support information is accurate, all shipped assets have commercial-use rights, crash/functional checks pass on real target devices, and any required store review is approved. A successful web deployment alone does not satisfy these conditions.
