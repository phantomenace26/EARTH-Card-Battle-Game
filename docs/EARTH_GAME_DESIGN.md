# EARTH — Initial Game Design Direction

**Studio:** PHANTOM STUDIOS  
**Product:** EARTH — Card Battle Game  
**Release approach:** Mobile-first web/PWA, then platform-specific packages.

## Core game
A classic monster card battler built around custom cards, deck construction, tactical summoning, and AI duels.

## Core rules
- Starting Life Points: 8,000 per player.
- Deck size: 20–40 cards.
- Card types: Monster and Magic only.
- Normal Summon and Tribute Summon.
- Five Monster zones and five Magic zones per side.
- Win when the opposing player reaches 0 Life Points or cannot draw because their deck is empty.
- No Synchro, Xyz, Pendulum, or Link mechanics.

## Modes
- Offline AI duel is the primary mode.
- Same-device local multiplayer.
- Private invitation multiplayer between separate devices; no public player search in the initial plan.
- Campaign / side missions can use Hero and Villain alignment paths.

## Progress and records
- Duel history records wins and losses only.
- No XP system and no player-level system.
- Hero/Villain represents a reputation/alignment path, not an XP level grind.

## Card creation and collection
- Create cards using images from the device's photo library, camera, or files where supported.
- Save multiple decks and allow deck creation, editing, deletion, and selection.
- Preserve player-created cards and decks locally in the first release.
- Support exporting card images to the device where browser capabilities permit.

## Cross-platform approach
- Keep the web app responsive and touch-friendly.
- Treat the PWA as the shared first release for iPhone, Android, and desktop browsers.
- Test file/photo access, persistence, audio, offline behavior, and private-room networking separately on each target platform.
- Consider native wrappers or native apps only after the web/PWA core is stable.

## Release gates
1. Audit the existing implementation against this design.
2. Fix gameplay and persistence issues before adding monetization.
3. Test on iPhone Safari and desktop browsers.
4. Add accessibility, privacy, and asset-license checks.
5. Prepare portal submissions and store packages separately.

## Known implementation audit item
The current codebase contains older reputation XP/level logic in its world/mission code. That implementation must be reconciled with the current product direction above before release. Do not treat the old XP/level behavior as the intended design.
