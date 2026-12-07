# EARTH — Core Battle Rules v1.0

**Status:** Foundational design specification  
**Platform target:** iPhone / Safari first  
**Primary mode:** Offline AI  
**Other modes:** Same-device pass-and-play; private invitation battles between phones

This document defines the first balanced rules foundation for EARTH. It deliberately uses original EARTH terminology and avoids Yu-Gi-Oh branding, card names, artwork, and proprietary summoning categories.

## 1. Core match rules

- Each player begins with **8,000 Life Points**.
- Decks contain **20–40 cards**.
- A card may appear at most **3 times** in a deck unless a future card-specific rule says otherwise.
- A player loses when their Life Points reach 0 or they must draw from an empty deck.
- Each player has up to **5 Monster spaces** and **5 Magic spaces**.
- Only two card families exist: **Monster** and **Magic**. Trap cards are not part of EARTH.
- A Monster's printed ATK + DEF total may not exceed **12,000**. Temporary battle effects may modify combat stats; they do not change the card's printed stat budget.

## 2. Six elements

| Element | Strength | Weakness | Identity |
|---|---|---|---|
| Fire | Wind | Water | Pressure, damage over time, burst attacks |
| Water | Fire | Earth | Recovery, control, redirection |
| Earth | Water | Wind | Guarding, durability, formation bonuses |
| Wind | Earth | Fire | Evasion, speed, repositioning |
| Light | Dark | Dark | Protection, cleansing, restoration |
| Dark | Light | Light | Sacrifice, curses, risky power |

When a Monster attacks an opposing Monster whose element is its listed weakness, the attacker gets **+300 ATK for that battle**. Light and Dark grant the same reciprocal advantage against each other. Element bonuses do not apply to direct attacks or to a Monster defending from an attack. Neutral matchups have no bonus.

## 3. Summoning and Monster development

### Normal Summon

- Each player may perform **one Normal Summon per turn**.
- Level 1–4 Monsters require no tribute.
- Level 5–6 Monsters require one Monster tribute.
- Level 7–12 Monsters require two Monster tributes.
- A player may instead set a Monster face-down in Defense Position, using the same summon allowance and tribute requirements.

### Three original growth paths

1. **Evolution** — A Monster transforms after a stated in-battle condition is met, such as surviving an attack, defeating an opposing Monster, or receiving a specified element effect. Evolution is represented by the Monster's own evolution data, not by a separate card family.
2. **Convergence Summon** — A special Monster enters play when its printed combination condition is met, such as controlling two named allies or two different elements. The required Monsters are used as the stated cost.
3. **Awakening** — A Monster unlocks a dormant ability through a specific event, campaign milestone, or Bond level. In a duel, awakening must still meet its printed condition.

These are EARTH systems and will not use Synchro, Xyz, Pendulum, Link, or other borrowed category names.

## 4. Magic and Energy

EARTH Magic has two activation families:

### Free Magic

- Costs **0 Energy**.
- A player may activate **one Free Magic card per turn** during their Main Phase unless the card explicitly has a reaction condition.
- A Magic card with a reaction condition may be activated outside the player's turn only when that exact condition occurs.

### Energy Magic

- Costs the amount printed on the card, normally **1–5 Energy**.
- Each player starts with **1 Energy**.
- At the start of each of their turns, they gain **1 Energy**, up to a maximum of **10**.
- Card effects may grant or remove Energy, but cannot raise a player's Energy above 10 or below 0.
- Energy Magic may be activated during the player's Main Phase unless its text specifies a reaction window.

Energy is a resource, not a second Life Point pool. Players should be able to make meaningful plays with low-cost Magic while saving Energy for powerful effects.

## 5. Living battlefields

Each duel uses one battlefield. The initial six battlefields are:

- **Volcanic Reach** — Fire-aligned environment.
- **Tidal Expanse** — Water-aligned environment.
- **Stoneheart Range** — Earth-aligned environment.
- **Skybreak Highlands** — Wind-aligned environment.
- **Radiant Sanctum** — Light-aligned environment.
- **Umbral Ruins** — Dark-aligned environment.

A Monster matching the battlefield element receives **+200 ATK while attacking** and **+200 DEF while defending**. The bonus is temporary and applies only while that battlefield is active. Magic cards with Field effects may change the battlefield. A battlefield cannot be changed more than once per player turn unless a card explicitly overrides this limit.

Future updates may add weather and terrain events, but the first implementation should use this stable, readable rule set.

## 6. Monster bonds and progression

- Monsters can earn Bond progress in story and offline progression modes.
- Bond milestones unlock alternate animations, cosmetic forms, lore, and optional ability branches.
- Permanent progression must not create a competitive stat advantage in private PvP or any future ranked mode. Competitive matches use normalized card values and approved card text.
- Players can build teams around named Monster partnerships. A partnership bonus must be printed on a card or defined by a clear, testable pair condition.

## 7. AI behavior

AI opponents should have distinct styles:

- **Aggressive:** prioritizes attacks and pressure.
- **Defensive:** protects Life Points and valuable Monsters.
- **Strategic:** saves Energy and Magic for high-value moments.
- **Adaptive:** tracks repeated player patterns within a match and changes target priorities.
- **Master:** evaluates card advantage, Energy, battlefield, element matchups, and likely responses.

AI must obey the same rules and resource limits as the player.

## 8. Multiplayer and fairness

- Offline AI and same-device play must work without internet.
- Private phone battles use invite codes/links; no public matchmaking is required for the first release.
- The server must eventually validate turn ownership, legal actions, Energy costs, card movement, and match results. A client must not be trusted to declare its own victory or modify opponent state.
- Player artwork remains local unless both players explicitly opt into a future art-sharing feature.
- Reconnects should restore the latest server-validated match snapshot.

## 9. Implementation order

1. Preserve and publish the current prototype and verify its existing modes.
2. Add the deterministic battle-rules layer: elements, Energy, Free Magic, Energy Magic, and battlefields.
3. Add Evolution, Convergence Summons, and Awakening with explicit card conditions.
4. Add Monster Bonds and story progression rewards.
5. Upgrade AI to evaluate the new mechanics.
6. Move private-match authority and durable state to the server before treating multiplayer as competitive or production-ready.

## 10. Balance and testing requirements

Every new mechanic needs automated tests for valid use, invalid use, turn boundaries, resource limits, and both player perspectives. Test offline AI, same-device play, and private phone play separately. A feature is not considered complete because its button appears; it must resolve correctly, be logged, survive reconnect where applicable, and be tested on iPhone Safari before release.
