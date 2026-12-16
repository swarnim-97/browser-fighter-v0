# Command and damage audit

The local workspace brief supplies the controls, timing, collision, round rules and single-button defaults. These are prototype values. Commands were checked against [Tadahi Qudo’s GameFAQs guide, entry 1059](https://gamefaqs.gamespot.com/arcade/563192-tekken-3/faqs/1059) and hit data against the [Tekken Wiki movelist](https://tekken.fandom.com/wiki/Paul_Phoenix/Tekken_3_Movelist). The direct links returned access challenges. The canonical GameFAQs page and indexed text of the Wiki tables were readable through search. Their contents may differ from the latest live pages.

The [executable catalog](site/combat.js) and in-game M list contain the 46 enabled rows including alternate directions and reversal chords. Prefixes are playable. Sway and the four-button charge are additional non-damaging actions. In code, digits in a token are simultaneous and spaces separate inputs. In the UI, + joins buttons and commas separate inputs. The list marks fallback damage with an asterisk.

## Disabled by review

| Input or branch | Evidence and handling |
| --- | --- |
| B/F+1+2 versus d/b+1+2 | GameFAQs gives B/F for the tackle, the Wiki gives down-back, 5 damage and 1+2 escape. No directional reinterpretation was made. The tackle and its entire mounted tree are unavailable. |
| Mounted strikes and arm lock | The Wiki has alternating 2,1,2,1,2 or 1,2,1,2,1 at 5 each, and either three alternating punches then 1+2 at 5/5/5/25. Escape is 1 or 2. GameFAQs uses plus signs for one repeated sequence. The direct mounted 1+2 is 25 with an escape shown as 1+2,2,2,2,2. All depend on the disabled tackle. |
| Mounted punishment | GameFAQs separates Down from 1. The Wiki has 2,d+1,1,N,4,1,1+2 with 5/8/8/35 and escape 1. The mapping to four damaging contacts is unresolved. |
| qcb,N,2 versus d,d/b,N,2 | The first source includes Back before neutral. The second omits it and gives mid/18. Both variants are disabled, including that move’s conditional knockdown. |
| qcb,N,3,2,1 | The last level is mid in GameFAQs and high in the Wiki. The latter lists 12/18/25, changing the elbow from 21 in other branches to 18. The disputed ending is disabled. Its legal prefix still works. |
| qcf+1 | GameFAQs marks U, the Wiki high/15. Disabled pending clarification. |
| b+1+2 | Both indicate unblockable. The Wiki lists 100 but supplies no normal height or timing. Disabled pending clarification. |

## Ambiguous damage

High, mid and low fallback values are 10, 15 and 8. The known 1,2 prefix keeps 5/15. No total has been divided across hits. The figures below are sums assuming every listed hit connects. Pushback, guard, range and interruption may prevent that.

| String | Wiki information | Prototype per-hit values | Prototype sum |
| --- | --- | --- | --- |
| 1,2,3,2,1,2,1,4,2,1 | 98 total | 5/15/15/10/15/10/10/8/15/15 | 118 |
| 1,2,3,1,4,2,1,4,2,1 | 106 total | 5/15/15/15/8/15/10/15/8/15 | 121 |
| 1,2,3,1,2 | 68 total | 5/15/15/15/15 | 65 |
| f,f+3,4,4 | Single figure 25, allocation unknown | 15/15/10 | 40 |
| f,f+3,4,f+4 | Single figure 15, allocation unknown | 15/15/15 | 45 |
| f,f+3,4,d+4 | Single figure 15, allocation unknown | 15/15/8 | 38 |

For **qcb,N,3**, the Wiki lists 15 alone and 12 when chained. The prototype checks the queue at the first contact. If 2 is already recognized, the sweep uses 12. A later follow-up leaves 15 in place. The late version therefore deals **3 more** if that sweep hit. The surviving two- and three-hit branches use 12/21 and 12/21/21 when queued early. This timing rule is a user-approved prototype assumption.

## Other implementation choices and limits

- The four standalone buttons use the brief’s high/5, high/12, high/15 and mid/18. Wiki-only additions such as f+2,d+3, d/f+1, d/b+3 and alternate up directions for the paired kicks are enabled. The crouching entries are represented by the Wiki’s Down or full-crouch notation. The extra somersault uses the more specific two-second hold from GameFAQs.
- The 60 Hz frame tuples are startup, active and recovery. High uses 10/3/15, mid 14/3/18, low 16/3/19 and throw 12/2/20. A buffered continuation starts on the tick after the active window. Late legal continuations start when recognized. Each hit can connect once. Attack boxes are tested against the capsule surface. A 1.2-unit strike can graze a standing target at center distance 1.55. A single 0.6 step can evade a corner but will not always clear the box plus the capsule radius.
- Neutral and back guard high and mid. Down-back guards low. Stun, movement and attack timing are generic. The launcher marker on FC,d/f+2,2 triggers on its last hit. The conditional launch marker on f,f+4 is interpreted as contact during enemy startup. Both use a 30-tick aerial state that accepts additional contacts. Ground-only d+2 requires a downed enemy. The state tests inject airborne and downed targets as well as testing launch and knockdown transitions. The default recoveries leave very little time for practical follow-ups. No guaranteed juggle or ground route is claimed.
- Front, side and back throw selection uses the target’s facing at contact. The default front pair changes to a side throw between 45 and 135 degrees and a rear throw beyond that. Left is 45 damage with escape 1, right is 40 with escape 2, and rear is 50 with no supplied escape. Free targets turn rapidly, so these angles generally need a committed target. Simultaneous throws break, while a simultaneous strike interrupts a grab. The break test accepts the contact tick through contact +12. Successful throws hold the attacker during the escape window and then apply recovery.
- Back+1+3 and Back+2+4 use a throw-timed reversal window against incoming strikes and return 10 damage. Charge is a 28-tick pose with no invented damage bonus. Sway changes posture. The special property abbreviations GB, RC, SLDc, KSco and MS have no separate combat systems in this build. The brief’s guard, stun and movement rules apply. These timing, tie-break and angle choices are prototype behavior, not verified measurements.
