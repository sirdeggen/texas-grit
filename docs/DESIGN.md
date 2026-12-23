# Texas Grit: design for the rebuild

Lead design and art direction, written for one strong engineer who builds the whole game from this file without asking anything.
Binding companions: `sparkle-studio/docs/BIBLE.md` and the texas-grit entry of `sparkle-studio/docs/BRIEFS.md`.
Part of this design is code: `docs/puzzle-data.mjs` (all 18 puzzles, move it unchanged to `src/games/texas-grit/data/puzzles.js`)
and `docs/puzzle-check.mjs` (`node docs/puzzle-check.mjs` proves every puzzle solvable; its rules become `src/games/texas-grit/rules/`).
Wherever this file and a number in `puzzle-data.mjs` could differ, the data file wins and this file is wrong.

Contents: 0 Summary, 1 Audit, 2 Story, 3 Core interaction, 4 Puzzles, 5 What she builds and free play, 6 Art, 7 Sound, 8 Save, 9 Modules and tests.

---

## 0. Summary of the game

Audrey (5, an early reader) and her family have come to a bare Texas ranch, Lone Mesquite Ranch, to begin one. Over one ranch year (five chapters, four seasons plus
the norther that ends winter) she mends, measures, hauls, lifts, hoists and finally navigates by the stars. Everything she does is a physical job with real materials:
a rail either fits the gap or it does not, a plank either lifts the boulder or it does not. The ranch on screen is the ranch she built, piece by piece.
The virtue is **grit and honesty**: she tries again when the rail is too long, writes the true number on a slip when the promised number is out of reach,
tells Mommy about the broken chime, asks Tristan before keeping his pulley, and owns up to the loose latch before she goes to find the calf.

Shape of the game:

| Chapter | Place and hour | One new idea | Jobs (difficulty) |
|---|---|---|---|
| 1 The Gap | spring, dawn mist, the pen | measuring in feet and yards | First Rail (1), Two Rails (2), Two Gaps (3) |
| 2 Bales for Bella | summer, hot noon, hay yard | tens and ones, regrouping, an honest count | Tens and Ones (2), Tie a Ten (4), The True Count (5) |
| 3 The Long Board | fall, golden hour, pecan grove | the lever and its fulcrum | Seesaw (3), The Boulder (5), Barrow Load (6), Mommy's Chime (7) |
| 4 Ropes and Wheels | winter, frosty morning, the barn | pulley, wheel and axle, trading force for rope | Up and Over (4), The Windlass (5), Half the Weight (6), The Long Rope (8) |
| 5 The Norther | late winter, dusk, then a clear night, then the next dusk | wind, the North Star, compass directions | Windbreak (5), North Star (7), Find Button (9), Two Winds (10) |

18 jobs. The last two (Find Button, Two Winds) are written to make an adult stop and think. Free play is the **Print Shop**: carve a linoleum block, ink it, press a print
(mirrored, the way a real linocut is), and design a cattle brand. It is available from the first screen.

The look is a Southwestern **linocut print**: flat inks (burnt orange, turquoise, ochre, night indigo) printed one plate at a time with slight misregistration,
gouge marks that show the paper through, huge skies that change with the hour. Nothing in this game looks like the old beige wooden toy.

---

## 1. Audit of the current build: what stays, what goes, and why

I built `dist`, served it and looked at it in Chrome at 1024x768 (title card, the ranch, the badge page; the 768x1024 shot of the old game was not taken, I read its layout code instead), and read `src/games/texas-grit/` (about 9,500 lines).

### What the current game is
A tap-the-glowing-spot chore sim: 24 "mornings" in 4 seasons, each a list of goals ("wood 3, rails 3") with resource counters (wood, water, rock), a wagon-balance
mini-game, a two-person saw, animal care, storms, buildings, a "Hatband" of badges and an "Almanac". It opens straight on the ranch with a beige card on top.
There is no title scene, no Continue/New game choice, no story told through scenes, and no puzzle that needs thinking (apart from "put the heavy can in the middle of the wagon").

### What I saw on screen
- Beige and cream everywhere: cream cards, cream rounded buttons, a Fredoka label face, brown outline icons. It is the shared "wooden toy" look the studio is leaving.
- Audrey is an 80 px figure in a 768 px high scene (about 10% of the height). She is not the heroine on screen.
- A third of the screen is HUD: a resource column on the right ("0 wood, 0 water, 0 rock"), a goal row on top, six small icon buttons, then a card that covers the scene.
- The Hatband (badges) opens as a grid of 19 empty rounded squares on day one: a locked-thing tease.
- Play is "tap the glowing place N times". The next step is always highlighted, so nothing has to be understood.

### Audit against the Montessori and calm rules

| Existing part | Verdict | Why |
|---|---|---|
| Resource counters (wood, water, rock, eggs, milk...) and costs for buildings | **Goes** | A currency to collect and spend is exactly what the calm rules forbid, and it replaces thinking with grinding. Buildings now appear because she solved something. |
| Badges and the Hatband (19 badges) | **Goes** | Badges are rewards for counts ("chop six times"); locked empty slots tease. Praise is spoken about the effect instead ("The goat can cross now"). |
| 24 repeated mornings with goal chips and "start the morning" cards | **Goes** | Repetition without a new idea per step. Replaced by 5 chapters, each adding one idea. |
| "Free mode": random storm every fifth morning, day counter, "rest for the night" | **Goes** | Random events and a day counter push "just one more". Free play is the Print Shop. |
| Tool unlocks (saw, wheelbarrow, lantern, crosscut) and animal "gifts" | **Goes** | Unlock progression and loot. A tool now appears in the job that needs it and is just there. |
| The glowing "next step" spot | **Goes** | It removes the thinking. The hint ladder replaces it, and the helper (Biscuit) only helps when asked. |
| Wagon balance (heavy can in the middle, bumpy trail) | **Adapted** | The best idea in the game: the material shows the error (the load slides). It becomes the lever family: Seesaw, Boulder, Barrow, Chime. |
| Two-person saw with Daddy | **Adapted** | Cooperation is good, but a tap loop. Daddy now helps in the story, not as a rhythm tap. |
| Animal care (fed, watered, brushed, sheltered) | **Adapted** | Real knowledge, but a checklist. It becomes the optional **Evening Round** on the ranch screen (each animal needs something that changes with the season) and the shelter puzzles. |
| Seasons, ranch year, pecans, hay, norther, bluebonnets | **Stays** | The right world. Each season is now a chapter with its own place, hour and weather. |
| Almanac (a calendar sheet) | **Adapted** | Becomes **Ranch Notes**, a notebook of true facts she has found or earned. No counts, no locks. |
| `RESPELL` pronunciations and the narrator voice (F3) | **Stays** | Tested against the real voice already (mesquite, pecan, trough, almanac). New words are added (section 2.9). |
| Save key `sparkle-texas-grit`, `plain()`/`whole()`/`flag()` sanitizers | **Stays** | New schema v3 reads v1 and v2 saves (section 8). |
| Fredoka, cream cards, round buttons, brown outline icons, `kit/wood.js` | **Goes** | Wrong world. Replaced by Rye and Andika and the print look (section 6). |
| Layout and paint code (`paint.js` 1,561 lines, `scene.js`, `art.js`, `layout.js`, `toys.js`) | **Goes** | View layer is rebuilt. Anything not named in section 9 is deleted with its tests. |
| `matter-js` and `src/kit/physics.js` | **Goes** | No rigid-body physics is needed: all rules are small closed-form checks (section 4). Remove the dependency. |
| Sound: quiet sine and triangle notes in G, through `withMix` | **Adapted** | The principle (quiet, one palette, skip a note that arrives while one is still speaking) stays. The palette is new (section 7). |

The old game has no title and no story, so nothing about its flow stays. The rebuild keeps the ranch, the animals, the neighbours, the year and the lever of the wagon.

---

## 2. Story bible

### 2.1 Premise and cast

Lone Mesquite Ranch, central Texas, one year. Everything on it begins unfinished. Nothing is ever lost or failed: a rail that is too long just does not seat, a plank that does not lift just stays down.
Speaker codes below: **N** narrator (voice F3), **A** Audrey (F2), **M** Mommy (F1), **D** Daddy (M4), **BE** Bella (F5), **HU** Hugh (M1), **TR** Tristan (M1), **OL** Olivia (F5), **MI** Mia (F5), **LU** Luke (M1).
People take names, pronouns and hair from `src/cast.js`; skin is the one `SKIN` value. Animals do not speak; they have sounds and poses.

| Who | Role in the story | From the cast |
|---|---|---|
| Audrey | the ranch hand under ten; golden blonde ponytail, wide hat | `audrey` |
| Daddy, Mommy | the grown-ups: measure, lever, share; never take over the job | `daddy`, `mommy` |
| Bella | runs her family's hay and feed stall at Bluebonnet Creek market (chapter 2) | `bella` |
| Tristan | lends the pulley block (chapter 4) | `tristan` |
| Hugh, Olivia, Mia, Luke | neighbours who come to supper in the epilogue | `hugh`, `olivia`, `mia`, `luke` |
| Biscuit | red heeler pup; the helper: sits beside the work, answers Help | animal |
| Pickle the mule, Pearl the goat, three hens, Button the longhorn calf | the animals the ranch is for | animals |

### 2.2 How the virtue shows in play (nothing is lectured)

1. **Grit (chapter 1 onwards).** Pieces that do not fit are refused physically and she simply tries another. After the third job, if a rail was ever too long, Audrey says "Some rails were too long. I tried again." (if every rail fit, she says "I counted the notches. Every rail fit.") and Daddy answers "That is how a fence gets built." That is the only time the idea is named.
2. **Keeping her word (chapter 2).** She promised Bella sixty bales. Only fifty-nine exist. The slip in her hand has two digit blocks. She may write 60 and hand it over: Bella counts aloud, says what she counts, and gives the slip back. Mending it, writing 59, is the way through, and Bella thanks her for it. Nothing is taken away either way.
3. **Telling the truth about a mistake (chapter 3).** She breaks Mommy's chime with a ball. A picture choice (Tell Mommy / Say nothing) decides which two to four lines play; both end at the same mending job. If she says nothing, Mommy asks, Audrey owns it, Mommy thanks her.
4. **Keeping a promise to a neighbour (chapter 4).** Tristan's pulley is due back on Saturday. A second picture choice (Ask Tristan for more time / Keep working, say nothing). Both end the same: Tristan lets her keep it two more days and thanks her for telling him.
5. **Owning a mistake and finishing the hard thing (chapter 5).** The calf is gone because the latch was loose. Audrey says so at once, plainly, and goes out into the cold night to put it right.

The choices save in the file (`choices.chime`, `choices.pulley`), so the ranch notes and the ending can mention them ("The chime she mended" always, never "the lie").

### 2.3 Structure of every chapter

`open` beats (illustrated, tap Next) -> optional **Notice** (three glowing things to tap, each says one true fact) -> the **job board** (all jobs of the chapter visible and open, a suggested first one glows softly; she chooses) -> each job has `intro`, then the work, then `done` -> `mid` beats (they play at a fixed moment, see each chapter) -> `close` beats -> the **Resting Scene**.
No chapter starts by itself. The Resting Scene is the ranch drawn at the chapter's hour, with equal-weight picture choices: **Stay and look** (the Ranch), **Next chapter**, **Free play**. After three chapters in one sitting (a counter in memory, not saved) a soft card appears once: it says the pause line (2.8) and offers **Rest** (title) and **Keep going**.

### 2.3b Order of the jobs, triggers and how she moves around

**Navigation.** Every puzzle screen has **Jobs** in the control cluster: it saves the board and returns to the job board. The job board has four buttons besides the tiles: **Ranch** (the ranch, Back returns to the board), **Notes** (Ranch Notes), **Title** (the title screen; Continue comes back to the board) and Home (to the hub). The ranch screen and the notes always have Back to where she came from. Nothing she builds is lost by moving.
**Beats are triggered like this.** "open" beats play when the chapter starts. A "mid" beat plays when she opens the named job for the first time (or presses the tile). An "after <job>" beat plays when she presses **Next job** or **Job board** after that job's done moment: the beats play first, then the board. "close" beats play when she presses **Finish the chapter**. Every beat plays once and is then marked in `seen`; a job reopened later (a replay) plays no beats.

| Chapter | Which jobs are on the board | Triggers |
|---|---|---|
| 1 The Gap | all three from the start, any order (a soft Ochre ring marks the easiest unsolved one) | close 1.20, 1.21 and 1.22 after the third is solved; 1.21 only if a rail was ever refused as too long (`seen.mid` has `tl1`), otherwise 1.23 plays in its place |
| 2 Bales for Bella | `ten-and-ones` and `tie-a-ten` from the start; `true-count` **appears** on the board (no lock, no empty slot before it) when both are solved | mid 2.10-2.12 when `true-count` is first opened; after it: 2.13 (only if she first gave a wrong slip, `choices.slip === 'wrong-first'`), 2.14-2.16; close 2.20-2.21 |
| 3 The Long Board | all four from the start, any order | mid 3.10-3.16 (the chime incident and its choice) when `chime` is first opened; after `chime`: 3.20; close (after all four): 3.21-3.23, which include the seed scatter (5.3) |
| 4 Ropes and Wheels | all four from the start, any order | mid 4.10-4.16 (Saturday and its choice) when she opens the **third different** job of the chapter, whichever it is; close 4.20-4.22 after all four. The ranch shows `barn-roof` if `the-long-rope` is solved, else `barn-beam` if `half-the-weight` is solved |
| 5 The Norther | **one tile at a time**, because the story changes place between jobs: only the next job in this order is drawn: `windbreak`, `polaris`, `find-button`, `two-winds`; solved ones stay on the board stamped | open 5.01-5.06 (scene `norther-pasture`); after `windbreak`: 5.10-5.15 (scene `night-sky`); after `polaris`: 5.16-5.17; after `find-button`: 5.20-5.24, then 5.30-5.33 play (scene `calm-dusk`) when she presses the `two-winds` tile; close 5.40-5.41 |

### 2.4 Every line, in final wording

Format: `id` speaker "line". A line is one idea and at most 12 words unless noted. Each line is shown in a plate and spoken; tapping the plate or the speaker repeats it.
Words in `{braces}` are filled in by the game.

#### Chapter 1: The Gap (spring, dawn, mist)

Scene `spring-pen`. Open:
- **1.01** N "Texas. Red dirt, a huge sky, and a ranch just begun."
- **1.02** N "This is Lone Mesquite Ranch. Audrey's family came yesterday."
- **1.03** N "A mule named Pickle. A goat named Pearl. A calf named Button."
- **1.04** N "Three hens. And Biscuit, a heeler pup who follows Audrey everywhere."
- **1.05** D "Morning, partner. A ranch is built one chore at a time."
- **1.06** A "I'm ready, Daddy. What is first?"
- **1.07** D "Look at the fence. Something got through in the night."

Notice (tap each glowing thing; after the third, line 1.11 plays):
- **1.08** N "The bluebonnet is the Texas state flower. Its seeds sprout in fall."
- **1.09** N "Prickly pear is the Texas state plant. Its pads store water."
- **1.10** N "Mesquite roots reach deep, deeper than a house is tall."
- **1.11** D "Sharp eyes. Now, about that gap."
- **1.12** N "Pearl stands in the gap, chewing a bluebonnet."
- **1.13** D "We measure in feet. Each notch on the stick is one foot."

Close (after the third job):
- **1.20** N "Pearl walks back into the pen and lies down in the grass."
- **1.21** A "Some rails were too long. I tried again." (only after a rail was really refused as too long)
- **1.23** A "I counted the notches. Every rail fit." (plays instead of 1.21 when no rail was ever too long)
- **1.22** D "That is how a fence gets built."
- **R1** N "The fence runs straight, and Pearl is home." (Resting Scene)

#### Chapter 2: Bales for Bella (summer, hot noon)

Scene `summer-yard`. Open:
- **2.01** N "Summer noon. The grass is gold and the cicadas are loud."
- **2.02** N "Bella's wagon rattles up the road."
- **2.03** BE "Hi, Audrey! My market stall needs sixty bales of hay."
- **2.04** A "You will have them. I promise."
- **2.05** N "They shake on it. Bella grins and drives away."

Notice:
- **2.06** N "A Texas horned lizard, the state reptile. It eats ants."
- **2.07** N "Hens drink more water on hot days. Keep the trough full."
- **2.08** N "Hay is dry grass, cut in summer to feed animals in winter."
- **2.09** D "Hay now means hay in winter. Let's load."

Mid (plays when she opens The True Count for the first time):
- **2.10** N "Friday. Six tied stacks wait on the wagon."
- **2.11** BE "Sixty bales! Write the number on my slip, and I'm off."
- **2.12** N "Audrey looks at the stacks. One looks a little short."

After The True Count is solved (if she first gave Bella a slip of 60, `wrongSlip` lines play at that moment, and 2.13 is said by Audrey before 2.14):
- **2.13** A "I wanted it to say sixty. But it is fifty-nine."
- **2.14** BE "Fifty-nine, and honest. Bring the last one Monday."
- **2.15** A "I will. That is a promise."
- **2.16** N "On Monday, she did."

Close:
- **2.20** N "Hay stacked high. The shed smells like summer."
- **2.21** D "You counted twice and told the truth. Good ranching."
- **R2** N "Cicadas hum. The hay shed is full." (Resting Scene)

#### Chapter 3: The Long Board (fall, golden hour)

Scene `fall-grove`. Open:
- **3.01** N "Fall. Pecans drop from the trees like brown rain."
- **3.02** N "Monarch butterflies drift south, orange in the low sun."
- **3.03** D "The barn needs a cornerstone. That boulder will do."
- **3.04** A "It is much too heavy to lift."
- **3.05** D "Nobody lifts a boulder. We lever it."

Notice:
- **3.06** N "Pecan is the Texas state tree. Its nuts ripen in fall."
- **3.07** N "Monarch butterflies fly all the way to Mexico for winter."
- **3.08** N "A live oak keeps its green leaves through the winter."

Mid (plays when she opens Mommy's Chime for the first time):
- **3.10** N "Audrey's ball bounces onto the porch. Crash!"
- **3.11** N "Mommy's chime lies in pieces. Mommy is in the kitchen."
- Choice card, prompt **3.12** N "What will Audrey do?" Two picture buttons: *Tell Mommy* (Audrey and Mommy at the kitchen door) and *Say nothing* (a flowerpot with an iron piece behind it).
- If *Tell Mommy*: **3.13t** A "Mommy, I broke your chime. It was my ball." then **3.14t** M "Thank you for telling me. Let's fix it together."
- If *Say nothing*: **3.13s** N "Audrey sweeps the pieces behind a flowerpot." then **3.14s** M "Audrey? Where did my chime go?" then **3.15s** A "I broke it. I am sorry. I should have said." then **3.16s** M "Thank you for telling me now. Let's fix it together."

Close (after Mommy's Chime):
- **3.20** M "You mended it yourself. Listen to it sing."
- **3.21** M "Fall is bluebonnet planting time. Scatter these anywhere."
- Scatter interaction (section 5.3), prompt plate **3.22** N "Drag across the pasture to scatter the seeds."
- **3.23** N "The seeds will sleep through winter, then wake in spring."
- **R3** N "The chime sings in the evening wind." (Resting Scene)

#### Chapter 4: Ropes and Wheels (winter, frosty morning)

Scene `winter-barn`. Open:
- **4.01** N "Winter morning. Frost sparkles on every fence rail."
- **4.02** N "Orion is still in the west, fading in the dawn."
- **4.03** D "The barn needs a roof before a norther comes."
- **4.04** TR "Daddy says you need a pulley. Borrow mine."
- **4.05** TR "I need it back Saturday, though."
- **4.06** A "Thank you, Tristan. Saturday."

Notice:
- **4.07** N "Water freezes at thirty-two degrees Fahrenheit. Break the ice for animals."
- **4.08** N "Longhorns grow a thick, shaggy coat for winter."
- **4.09** N "Orion's three belt stars sit in a row, high in winter."

Mid (plays before she opens her third job of the chapter, whichever it is):
- **4.10** N "It is Saturday. Tristan's pulley is due back today."
- **4.11** N "The beam is not up yet."
- Choice card, prompt **4.12** N "What will Audrey do?" Two picture buttons: *Ask Tristan* (Audrey and Tristan at the gate) and *Keep working* (Audrey at the hoist, a calendar page showing Saturday).
- If *Ask Tristan*: **4.13a** A "Tristan, may I keep the pulley two more days?" then **4.14a** TR "Thanks for asking. Sure. Two days."
- If *Keep working*: **4.13s** N "Saturday passes. Audrey keeps working and says nothing." then **4.14s** TR "Audrey? I came for my pulley." then **4.15s** A "I should have asked first. May I keep it two more days?" then **4.16s** TR "Thanks for telling me. Sure. Two days."

Close (after The Long Rope):
- **4.20** D "A barn roof, and not one sore back. Fine work."
- **4.21** A "Tristan, here is your pulley. It worked great."
- **4.22** TR "It is shinier than when I lent it."
- **R4** N "The barn has a roof. Frost still shines on the grass." (Resting Scene)

#### Chapter 5: The Norther (late winter; dusk, then night, then the next dusk)

Scene `norther-pasture` (dusk), `night-sky` (night), `calm-dusk` (the next evening). Open:
- **5.01** N "Late winter, near sunset. The wind is warm, and from the south."

Notice:
- **5.02** N "Texas sage, or cenizo, blooms when the air turns damp."
- **5.03** N "A warm south wind carries wet air up from the Gulf."
- **5.04** N "A dark line of cloud in the northwest means a cold front."
- **5.05** D "That dark line is a norther. A cold front is coming."
- **5.06** D "The wind will hit from the north. Let's build a windbreak."

Mid after Windbreak (the front passes; the scene changes to `night-sky`):
- **5.10** N "The norther roars past. The air turns cold, fast."
- **5.11** N "Later the wind drops. The sky clears, and the stars come out."
- **5.12** N "Pearl. Pickle. The hens. Where is Button?"
- **5.13** A "The gate. I did not check the latch."
- **5.14** D "Thank you for saying so. Let's find her."
- **5.15** D "Start with the North Star. We need to know north."

After North Star:
- **5.16** N "Biscuit's nose finds hoofprints in the frost."
- **5.17** D "Now turn the slate. Then follow the hoofprints."

Mid after Find Button:
- **5.20** N "Button is huddled by the creek, shivering."
- **5.21** A "I'm here, Button. Come home."
- **5.22** N "Biscuit nudges her toward home, heeler style."
- **5.23** D "Telling me about the latch made the search faster."
- **5.24** A "I fixed it. A double latch, now."

Before Two Winds (scene `calm-dusk`):
- **5.30** D "The weather radio says the wind will swing, west then north."
- **5.31** D "Six bales. Five animals. Everyone stays calm."
- **5.32** A "That sounds tight, Daddy."
- **5.33** D "It is. Think it through."

Close (after Two Winds):
- **5.40** N "The wind swings west, then north. Not one animal minds."
- **5.41** D "Pearl, Pickle, the hens, Button. All calm."
- **R5** N "Every animal is home. The ranch is quiet." (Resting Scene, whose Next chapter button says Spring again)

#### Epilogue: Spring again (scene `spring-return`, the first morning's pen, now full)

- **E.01** N "Spring again. The bluebonnets Audrey scattered are in bloom."
- **E.02** N "A whole blue field, right where her hands threw the seeds."
- **E.03** D "A year ago this ranch was one tree and a gap."
- **E.04** M "Now it has a fence, a barn, and a well."
- **E.05** N "The neighbours come up the road for supper."
- **E.06** BE "Audrey, your hay is the best at my stall."
- **E.07** HU "Can I have some bluebonnet seeds for our ranch?"
- **E.08** A "Come in the fall. I will show you how."
- **E.09** TR "Want to borrow the pulley again?"
- **E.10** OL "Look at Button! She is so big now."
- **E.11** MI "The chime sounds lovely."
- **E.12** D "Every ranch needs a brand. Audrey, what will ours be?"
- **E.13** A "I made one."
- **E.14** N "Daddy brands the gatepost. Lone Mesquite has its mark."
- **E.15** LU "What does the brand say?"
- **E.16** A "{brand}. A brand reads left to right, top to bottom."
- **E.17** N "Lone Mesquite Ranch. One chore at a time."

The epilogue ends on the Resting Scene of the finished ranch with **Stay and look**, **Free play**, **Title**.
`{brand}` is the name of the brand she chose for the ranch in the Print Shop (5.5), or `Rocking A` if she has not chosen one. Ranch brand reading is always spoken as the words in 5.5.

### 2.5 Lines that belong to each job (from `puzzle-data.mjs`)

Each job has `intro` (spoken when the board opens), `look` (hint 1), `step` (hint 2), `done` (said when it is solved), `fact` (the Ranch Note she earns) and for The True Count `wrongSlip` (`say`, `mend`).
They are in the data file, one place, and are listed here only so that the words can be read together:

| job | intro | look (hint 1) | step (hint 2) | done | Ranch Note (fact) |
|---|---|---|---|---|---|
| first-rail | "The gap is four feet wide. Which rail fits exactly?" | "Count the notches in the gap, then in each rail." | "One rail has exactly four notches. Try the middle one." | "Four feet, four feet. The rail fits." | "A foot is twelve inches. A yard is three feet." |
| two-rails | "No rail is seven feet. Use two rails together." | "Two rails end to end can make seven feet." | "Try the five foot rail. How much gap is left?" | "Two rails, seven feet. The gap is closed." | "Ranchers measure horses in hands. One hand is four inches." |
| two-gaps | "Two gaps: seven feet, and three yards. Use every rail." | "A yard is three feet. Three yards is nine feet." | "Start with the seven foot gap. Which two rails make seven?" | "Both gaps are closed. Not one rail was left over." | "The King Ranch in Texas covers more land than Rhode Island." |
| ten-and-ones | "Bella wants thirty-four bales. A tied stack holds ten." | "Tens first. How many stacks of ten fit in thirty-four?" | "Three stacks make thirty. Then add four loose bales." | "Thirty-four bales. Three tens and four ones." | "Hay is cut in summer, dried in the sun, then baled." |
| tie-a-ten | "Forty-seven bales, but only three tied stacks. Tie more." | "Ten loose bales can be tied into one stack." | "Four tens and seven ones make forty-seven. Tie one more ten." | "Four tens and seven ones. The wagon is just right." | "Ten ones make one ten. Ten tens make one hundred." |
| true-count | "Count every stack. Then write what is true on the slip." | "A stack of ten fills the whole tray. Check each one." | "Some stacks look short. Untie one and count." | "Fifty-nine, written true. Bella can count on you." | "A tally counts in fives: four lines and one across." |
| seesaw | "Pearl weighs as much as four bales. Make the seesaw level." | "A bale far from the middle pulls down harder." | "Put three bales on the far end. Then add more." | "Level. Pearl and the bales balance." | "A seesaw is a lever. The middle point is the fulcrum." |
| boulder | "The boulder must rise to slide a log under. Use the plank." | "Move the rock under the plank. Watch where the boulder goes." | "Too close, it lifts too little. Too far, it will not lift." | "The boulder rose. The log rolled under." | "A long lever lets a small weight lift a big one." |
| barrow | "Audrey can lift two bales' worth. Load the barrow so it rises." | "Heavy things ride close to the wheel." | "Put the slab right by the wheel." | "The barrow lifts. Heavy by the wheel is easy." | "A wheelbarrow is a lever with the wheel as its fulcrum." |
| chime | "Mommy's chime fell. Hang each charm so every rod is level." | "Start at the bottom rod. Light charm far, heavy charm near." | "The heaviest charm hangs on the top rod, alone." | "Level, and singing. Mommy's chime hangs again." | "A mobile hangs level when each side balances its pivot." |
| up-and-over | "Lift the bales into the loft. Hang the wheel above each one." | "The wheel goes right above the bale." | "Hang the wheel on the hook over the first bale." | "Pull down, and the bale goes up." | "A pulley wheel changes the way a rope pulls." |
| windlass | "The full bucket is heavy. Choose a drum and a crank." | "A long crank turns easier. A thin drum helps, too." | "Only one pair works. Thinnest drum, longest crank." | "The bucket rose. A long crank does the hard work." | "A windlass is a wheel and axle. A long crank helps most." |
| half-the-weight | "The beam is heavy. Audrey can only pull three. Add wheels." | "A wheel on the beam shares the load between two ropes." | "Hang one wheel on the beam. Another on the top." | "Two ropes share the beam. It rose." | "Two ropes share a load. Each rope holds half." |
| the-long-rope | "A heavy beam, a short rope. Choose how many wheels." | "More ropes share more weight, but they need more rope." | "Try two wheels on the beam and two above." | "Four ropes, and just enough rope. The beam is up." | "Four ropes share a load, but you pull four times the rope." |
| windbreak | "A cold wind blows from the north. Shelter everyone with bales." | "A bale blocks the wind. The calm is behind it." | "Put a bale north of Pearl and Pickle." | "Calm behind the bales. Everyone is out of the wind." | "A norther is a cold north wind. It can drop the heat fast." |
| polaris | "Find the North Star. Measure from the two pointer stars." | "Two bright pointer stars point at the North Star." | "Lay the cord between the pointers. Then keep going the same way." | "There it is. The North Star stays in the north." | "The North Star hardly moves. Everything else turns around it." |
| find-button | "Turn the map so north is north. Then follow the hoofprints." | "The slate's north arrow should point at the North Star." | "Gate, then east. Walk until something stops you." | "Button! She is cold, and so glad to see you." | "In Texas the North Star sits low: about thirty degrees up." |
| two-winds | "Tonight the wind swings: west, then north. Shelter all five." | "A bale shields two spots behind it. In each wind." | "One bale can shelter two animals, one in each wind." | "Safe in every wind. Six bales, no more." | "South wind brings warm, wet air. North wind brings cold, dry air." |

`wrongSlip` (The True Count): say "Bella counts: fifty-nine. The slip says {slip}." (number words filled in, for example "Bella counts: fifty-nine. The slip says sixty-two."), then "Write what is true on the slip."

### 2.6 Feedback lines (what the material says, never "wrong")

Spoken at most once every 20 seconds and never twice in a row; the plate under the work area shows the same words. All are at most 8 words.

| Kind | When | Line |
|---|---|---|
| rails | a rail is dropped where it is too long | "Too long. That one will not seat." |
| rails | the pointer rests with daylight still in a gap | "Daylight still shows through the gap." |
| bales | the wagon bed is full | "The wagon bed is full. Make room." |
| recount | a stack is untied and has an empty spot in its tray | "This stack has an empty spot." |
| seesaw | she lets go while Pearl's end is down | "Pearl's end is still down." |
| seesaw | the bale end is down | "The bale end is down." |
| lift | the boulder does not move | "The boulder will not budge." |
| lift | it moves but not high enough | "It lifts, but not high enough." |
| barrow | the handles do not rise | "The handles will not lift." |
| chime | a rod hangs tilted for two seconds | "That rod leans. Slide its string." |
| hoist | the pull is tried with the wheel in the wrong place | "The bale swings. The wheel is not above it." |
| windlass | the crank is pressed and is too hard | "The crank is too hard to turn." |
| tackle | pull with more wheels below than above | "The rope hangs out of reach." |
| tackle | pull is too hard | "The rope is too hard to pull." |
| tackle | the rope runs out | "The rope runs out. The beam stops short." |
| wind | an animal has no calm behind a bale for a wind (spoken once per wind) | "{Name} is in the wind." |
| sky | a cord end is released on empty sky | "The cord points at empty sky." |
| sky | it is released on a wrong star | "That star is not the North Star." |
| trail | a cell with no hoofprints is touched | "No hoofprints here." |
| trail | a cell is touched while the slate is turned | "Turn the map so north is up." |

### 2.7 Notice facts and the Evening Round

The three Notice facts of each chapter are the lines above (1.08-1.10, 2.06-2.08, 3.06-3.08, 4.07-4.09, 5.02-5.04). Each is stored as a Ranch Note when she taps it.

**Evening Round** (optional, on the Ranch screen, no counter, no reward): the four ranch animals and the hens each show one need as a picture bubble. The supplies shelf has eight things: water bucket, hay, brush, shade cloth, blanket, milk bottle, corn scoop, straw. The right supply makes the animal glad and says its line; a wrong supply makes it turn its head politely. The need depends on the season the ranch is in (the season of the chapter she last finished):

| Animal | Spring | Summer | Fall | Winter |
|---|---|---|---|---|
| Pickle (mule) | brush: "Pickle is shedding her winter coat. Brush her." | shade: "Pickle is hot. Hang shade." | hay: "Pickle is hungry. Give her hay." | blanket: "Pickle is cold. Cover her with a blanket." |
| Pearl (goat) | hay: "Pearl is hungry. Give her hay." | water: "Pearl is thirsty. Fill her bucket." | hay: "Pearl is hungry. Give her hay." | straw: "Pearl hates a wet floor. Spread straw." |
| Hens | water: "The hens are thirsty. Fill the trough." | water: "Hot days make hens thirsty. Fill the trough." | corn: "The hens are hungry. Scatter corn." | straw: "The hens want a warm coop. Spread straw." |
| Button (calf) | milk: "Button is hungry for milk." | water: "Button is thirsty. Fill her bucket." | hay: "Button is hungry. Give her hay." | hay: "Button is cold and hungry. Give her hay." |

When the right supply is given the animal says nothing; it plays its glad pose and a sound, and the bubble turns into a small carved check. Mule coats thinning in spring, goats disliking wet ground, hens drinking more in heat and calves eating hay in the cold are all true.

### 2.8 Other interface words

| Where | Words |
|---|---|
| Title buttons | **Continue** (second line: the chapter name), **Begin**, **New game**, **Free play**, **Ranch**, **Grown-ups** |
| New game question (picture: her ranch beside a bare gate) | "Begin a new ranch? The old ranch will be erased. Your prints stay." Buttons **Keep my ranch**, **New ranch**. **New ranch** resets `done`, `board`, `seen`, `choices`, `seeds`, `brand`, `chapter`, `at` and `view`; it keeps `prints`, `block` and `settings` (her creations and her switches are not part of the ranch). |
| Soft pause after three chapters | "That was a long day's work. The ranch will wait for you." Buttons **Rest**, **Keep going** |
| Job board | spoken "Pick a job." Each job carves its title; solved jobs show a carved brand mark |
| Hint 3 (Show me) | "Watch Biscuit. Then you try." |
| Resting Scene buttons | **Stay and look**, **Next chapter** (chapter 5: **Spring again**; after the epilogue: **Title**), **Free play** |
| Controls | icon plus word: **Home**, **Help**, **Take back**, **Again**, **Hear**, **Jobs** (back to the job board), **Next** and **Back** in talk scenes, **Next job** and **Job board** after a job, and an action button only where a job needs one (**Turn** at the windlass, **Pull** at the hoist and tackle, **Give to Bella**) |

### 2.8b The Grown-ups note (final wording)

A Paper leaflet (6.5), 24 px Andika, five short paragraphs, a Close button, a Hear button on each paragraph. It carries no personal details.

**What this teaches.** "Texas Grit is one year on a ranch. Audrey measures in feet and yards, builds numbers from tens and ones, and counts honestly. She meets the lever, the pulley and the wheel and axle by trying them, and finds that a long lever or more ropes makes a load easier but costs distance. She reads the wind, finds north from the Big Dipper and follows directions in compass words. There is no score and no timer: a job is finished when the thing itself works."
**One question to talk about.** "Audrey wrote 59 on the slip, not 60. What made that hard, and why was it better?"
**One thing to do away from the screen.** "Make a seesaw from a long board and a log. Sit a small child far from the middle and a bigger one close in, and find where it balances. Or, on a clear night, find the Big Dipper and measure five gaps between its two pointer stars to find Polaris, the North Star."
**Good to know.** "The game ignores friction and the weight of planks and ropes, so the numbers come out whole. Rails are in feet; weights are in bales. Voice and Sound can be switched off from the title. Everything stays on this device."
**Credits.** "Story, art, puzzles and code by the Sparkle Games studio. Fonts: Rye by Sorkin Type and Andika by SIL International, under the SIL Open Font License. Voice: {VOICE_CREDIT}."

### 2.9 Voice notes (additions to `RESPELL`)

Add, and check each by synthesising and transcribing before shipping (as the old file did): `cenizo: 'sen-ee-so'`, `windlass: 'wind lass'`, `Fahrenheit: 'fair en height'`, `fulcrum: 'full krum'`, `heeler: 'heel er'`, `Orion: 'oh rye un'`, `cicadas: 'sih kay dahs'`, `mobile: 'mo beel'`, `chime: 'chime'` (unchanged), `bluebonnet: 'blue bonnet'`.
Keep the existing entries `mesquite`, `pecan`, `pecans` and `trough`; drop `hayloft`, `almanac`, `hatband` and `hearth` (no line of the new game says them). Do not add `Polaris` either: the lines say "North Star" (the word Polaris appears only in the Grown-ups note, which is read by grown-ups). The lines test (9.5) fails if a RESPELL word is not used by some line, title or fact, so the list above is exactly the set: `mesquite, pecan, pecans, trough, cenizo, windlass, fulcrum, heeler, Orion, cicadas, mobile, bluebonnet, Fahrenheit` (`windlass` appears in the fact of The Windlass, `fulcrum` in the Seesaw fact, `mobile` in the chime fact).
`CAST_LINES` is rebuilt from the speaker codes above: every line whose speaker is not N is a single part `{ text, who }`.
Lines with a `{name}` or `{brand}` are filled before they are given to the voice.

---

## 3. Core interaction

One verb runs the whole game: **pick up a real thing and put it where it belongs**, and the material answers. Nothing is submitted; a job ends when the thing itself is right.

### 3.1 The stage, the work ground and the tray plank

The game is one full-bleed stage: the printed scene. On a puzzle screen the scene has two parts: the sky and far land at the top, and **the work ground**, the near ground of the same scene, a flat printed area (the ground ink of the hour with gouge marks) on which the job is laid out.
The job's props (the posts and daylight of a gap, a wagon, a plank on a rock, a well house) are printed on the work ground by the kind's board view, and the pieces lie on it. Loose pieces wait on a **tray plank** (Rust boards with grain gouges and a 6 px Ochre carved border, 90 to 140 px tall) at the bottom of the work ground. There is no dark panel and no card: the scene is the picture.
Design space is 1024x768 (landscape) and 768x1024 (portrait); `layout(w,h)` scales and returns these rectangles, in CSS pixels, from the stage size (measured on a `ResizeObserver` of the stage, and again after `whenStyled` and fonts):

| Part | Landscape (w >= h) | Portrait (h > w) |
|---|---|---|
| Home | 80x80 at (16,16) + safe area; the same corner on every screen | same |
| Instruction plate | x 112 .. w-112, y 16, up to 90 high (two lines of 26 px Andika 400); Hear is a 64x64 speaker at its right end | x 144 .. w-16, y 16, up to 90 high |
| Work ground (`groundTop` is its top edge) | (24, 0.33H) to (w-24, h-108): 976x408 at 1024x768, `groundTop` = 252 | (24, 0.30H) to (w-24, h-116): 720x601 at 768x1024, `groundTop` = 307 |
| Audrey (puzzle screens) | stands on the back edge of the work ground at the left, feet at `groundTop`, 0.19H tall (146 px), x 24 to 110, so y 106 to 252 | the same, 0.20H tall (205 px), x 24 to 134, y 102 to 307 |
| Control cluster | five 84x84 buttons (icon 40 px and label 17 px inside the button): **Help**, **Take back**, **Again**, **Hear**, **Jobs**, 12 px gaps, bottom right: x 532 to 1000, y 668 to 752 | the same row, buttons 76 px, centred: x 174 to 594, y 924 to 1008 |
| Biscuit | bottom left, (24, h-108), 150x100 | (24, h-116), 150x100 |
| The done buttons | two 84 px buttons appear in the middle of the work ground (3.7) | same |
| Safe area | every rectangle is inset by `env(safe-area-inset-*)` | same |

Widths below 500 (a phone, 390x844): Home 64 px; the plate sits under Home (x 16 .. w-16, y 88), stays **24 px** and grows to three lines (up to 110 px) with Hear at its right end; Audrey is not drawn on puzzle screens; the work ground starts at y 210; the cluster is a row of five 64 px buttons. At 1366x1024 and 744x1133 the same rectangles scale with the stage (a taller work ground in portrait).
Every control is at least 64 px (84 px for Next job, Job board, Try, Pull, Turn, Give, Begin, Continue). No page scrolls. A job lays out in a **work space**, a coordinate box 1000 wide (landscape) or 720 wide (portrait) by a height set by the kind (section 4.0, never over 440), scaled to fit inside the work ground with 16 px margins: at 1024x768 the scale is 0.89 to 0.93, so a 72-unit piece is 64 to 67 px. Everything about a job composes the same way at every size.

### 3.2 Pointer model (drag and tap-tap)

Everything uses Pointer Events with `touch-action: none` on the work ground; ignore a second finger that lands while a piece is held (it may press a control). Use `src/press.js` for buttons.

- **Drag.** `pointerdown` on a piece within its 12 px slop **lifts** it: scale 1.07, a hard 6 px print shadow appears, a soft "tok" plays, the piece's former place shows a faint ghost outline. The piece follows the finger with a short spring (stiffness 220, damping 22) so it trails by about one frame. While held, every legal target glows a thin turquoise outline; the nearest legal target within **48 px** (design space, scaled) brightens and shows where the piece will sit.
- **Drop.** On release near a legal target the piece snaps with a 180 ms ease and 6% overshoot and plays the target's sound. Released anywhere else (no target within snap), the piece **stays where it was let go** if the spot is inside the work ground and free (a tray plank or open ground), otherwise it slides back (260 ms). Nothing is ever refused with a sound of failure: an illegal drop shows the material's own answer (3.4) and the piece returns.
- **Tap-tap.** A tap (no movement beyond 10 px, under 400 ms) on a piece **selects** it: it lifts and bobs 4 px with a carved outline ring; all legal targets glow. A tap on a target moves the piece there along a short arc (260 ms). A tap on the selected piece, or on empty panel, deselects it. Selecting another piece swaps the selection.
- **Pick up again.** Placed pieces are never locked: they can be dragged out or selected and moved at any time.
- **Keyboard and switch.** Pieces and targets are real `<button>` elements with accessible names ("Rail, four feet", "Gap one, four feet, empty"). Enter selects, Arrow keys move between legal targets (focus ring is a 4 px ochre outline), Enter drops, Escape deselects. Names update with state ("Gap one, four feet, filled").
- **Take back** undoes the last move of the job (stack of 60); **Again** returns every piece to its start place (it is itself undoable once with Take back). Both are always enabled when there is something to undo.

### 3.3 Feedback order (what happens, in what order, for every move)

1. The piece reacts physically (snap, tilt, bounce, rope tightens). 2. A short foley sound. 3. The material shows its state (plank angle, daylight, lamps). 4. If a feedback line (2.6) applies and none was spoken in the last 20 seconds, the plate shows it and the voice says it. 5. When the job's condition holds: the **done moment** (3.7).
There is no score, no counter of attempts, no red, no cross. Colour is never the only cue: tilt has an arrow-shaped tilt mark, calm has a hatch pattern, "level" has a carved check, "fits" has a flush edge.

### 3.4 Control of error: how each kind shows what is wrong

| Kind | What shows the error |
|---|---|
| rails | A rail that is too long runs into the far post: the part that would stick out is drawn as a dotted ghost, the post shudders, the rail slides back. A gap not yet filled shows **daylight** (a turquoise strip through the gap); its remaining width is a notched strip the same width as a rail of that length. |
| bales | Bales will not stack past the wagon's last notch: the extra bale wobbles at the edge and slides back. The wagon's live count plate always shows what is loaded. |
| recount | A short stack, untied onto the counting board, leaves **empty round holes**. The slip shows its two digits big; a slip that is not the true count comes back from Bella (2.4, wrongSlip). |
| seesaw, lift, barrow, chime | The plank, boulder, handles and rods tilt and move exactly as much as the torque says. A level plank snaps flat with a carved check; a plank that is not level shows which end is down by a tilt arrow. |
| hoist | The rope pulls the bale diagonally and it swings and thumps the wall. Directly under the wheel it rises straight. |
| windlass | The crank sticks after a few degrees and springs back; the handle's spring scale needle goes above the painted strength line. |
| tackle | The rope end hangs high out of reach if fewer wheels are above than below; the scale needle goes above the line when it is too heavy; the coil runs out with the beam stopped short of the painted height mark. |
| wind | Carved wind streamlines run across the work ground and stop at a bale. Behind a bale (two cells) the streamlines are gone and a hatch pattern shows calm. An animal in the wind hunches and its fur, feathers or hat brim flutter. Each animal has one **lamp per wind**, lit when calm. |
| sky | A cord end on empty sky stays dim; on a wrong star it shows a small "?" star mark. On Polaris it glows and the sky stops twinkling for a moment. |
| trail | A touched cell without hoofprints lights a small circle of lantern light and Biscuit sniffs it. The right cell shows Button. |

### 3.5 Help: the hint ladder (no penalty, no count)

The **Help** button (icon: a dog paw, word "Help") steps a ladder. Each press goes one rung up; making any real move of her own goes back to rung 0. Nothing is recorded.

1. **Look here.** The part of the work that matters pulses a soft ring (the gap, the plank, the hook row, the grid area...) and the job's `look` line plays.
2. **A partial step.** The job's `step` line plays and a ring shows both the piece and the place of the next sensible move (from her current board, not a replay).
3. **Show me.** "Watch Biscuit. Then you try." Biscuit trots to the piece, nudges it and it makes one move from the current board's best next step. Pressing again shows the next. **Biscuit never makes the last move** of a job (the final drop, or the Pull, Turn, Give, tap): he stops, wags and points his nose at it, and she does it.

The next move comes from `nextMoves(state)` of the job's kind, computed from **her current board**, because most jobs have several solutions and she may not be on the stored one:

| Kind | `nextMoves(state)` |
|---|---|
| rails | DFS over unused rails for a way to fill the open gaps given what is placed; if none exists, take back the most recent rail. |
| bales | arithmetic: tens needed, ties needed, then loads; unload an item if the load already exceeds the need. |
| recount | untie the first stack not yet untied; then set the two slip tiles to the true total; then (last move) Give. |
| seesaw, barrow, chime | exhaustive search (at most 11, 6 and 3,000 states) for the completion that keeps the most of what she has placed. |
| lift | set the fulcrum to a working notch, then add effort units from the far end. |
| hoist | move the wheel above the lowest unlifted bale, then (last move) Pull. |
| windlass | change the fewest of drum and crank to reach a working pair, then (last move) Turn. |
| tackle | set wheel counts to a working pair, nearest to hers, then (last move) Pull. |
| wind | DFS over bale cells that keeps her placed bales; take back one that blocks all solutions. |
| sky | head to Merak, head to Dubhe, then (last move) tail to Polaris. |
| trail | press Turn until north is up, then (last move) tap the answer cell. |

**Biscuit's quiet wiggle.** After 25 seconds with no pointer input on a job, Biscuit stands, ears up, and wags once (1.6 s). It repeats at most every 45 seconds and at most three times until she moves a piece again. He never speaks and nothing else changes.

### 3.6 Save moments and restore

The save is written after every placed piece, take back, again, choice, slip digit, scatter stroke, print and after every story line (so a reload resumes at the same line). A job's `progress` stores the compact board (section 8 gives each kind's shape). After a reload, **Continue** opens that exact job with its pieces where she left them, the clock of the hint ladder reset.

### 3.7 The done moment (about 3 seconds, never longer, never automatic past it)

1. Pieces settle; the tray plank's carved border lights up in ochre for 600 ms. 2. A **job mark** (a small linocut brand: a different simple mark for each of the 18 jobs, drawn in `art/marks.js`) is pressed into the middle of the work ground with a thump and a print-press sound (60 ms squash, 140 ms recover). 3. The `done` line is spoken and shown. 4. The ranch thing she made appears in the scene above the work ground (the new fence, the hoist), with its own small animation (section 5.1). 5. Two equal buttons slide in: **Next job** and **Job board** (84 px). After the chapter's last job the single button is **Finish the chapter**.
Nothing else happens until she presses one. Her Ranch Note (the job's `fact`) has been added to the notebook; the note is not announced.

### 3.8 Talk scenes and Notice

A talk scene is a full-bleed picture with the speaker(s) drawn large, one plate at the bottom (26 px Andika, up to two lines, max 62% of the width in landscape), a **Back** and a **Next** button (84 px; Next is the primary, at the right; Back at the left), and Hear. Lines never advance by themselves.
**Notice**: the scene shows three things with a soft pulsing ochre ring (64+ px targets, drawn as part of the picture). Tapping one plays its line and marks it with a small carved check; the lines play in any order; after the third the next beat plays on a Next press. Notice can be skipped with Next at any time (the notes are then added silently).
A **choice card** is a scene with the prompt plate and two big picture buttons (each 200x200 min with a caption of 17 px+ under it); no button is highlighted or pre-selected.

### 3.9 Text rules

Story and instruction text is Andika 26 px (never below 24 px), regular weight 400; labels on buttons and chips 17 px Andika 700 (never below 15 px); numbers on pieces 28 px Andika 700; Rye is for titles, chapter names and big numerals only (a Rye numeral is always at least 40 px). Every text holder is measured with the longest line of its set at every test viewport (section 9.4) and grows before the type shrinks. No ellipsis, no clipping, no text over art without a plate.

---

## 4. The puzzles

### 4.0 How the jobs are built

**18 jobs in 13 kinds**, all data in `puzzle-data.mjs`. A job has `chapter`, `d` (difficulty 1-10), `kind`, `setup`, a stored `solution` (moves in the kind's vocabulary) and the line fields of 2.5.
`node docs/puzzle-check.mjs` proves each job solvable by exhaustive search, counts the solutions, replays the stored solution, and checks the decoys (a wrong hook, a wrong star, an unturned map, a slip of 60 or 62, a cord of four or six gaps). It must pass in `npm test` (section 9.5).

**Rules of weight.** Balance jobs (seesaw, chime) are **exactly level** when the torques are equal. Lift jobs use the inclusive rule "she can lift up to her strength" (barrow, windlass, tackle: the load she must pull is *at most* her strength), except the Boulder, where a lever that is merely balanced does not lift, so the effort must be **more** than the load.
The painted strength line on every spring scale is the rule: needle at or below the line means it moves. The stored solutions for windlass and tackle sit exactly on the line on purpose: the needle rests on the line and shows it.
**No friction, and no weight of planks and ropes.** Say so only in the Grown-ups note.

**No piece or target is smaller than 64 px at the gate viewports.** The work-space units are chosen for it: a rail is 72 units per foot and 72 high, a bale 72, a notch or slot 80, a grid cell 88, a hook 100, a star's hit circle 64 px (the star is drawn smaller). Landscape work spaces are **1000 units wide** (scale about 0.93 at 1024x768); portrait work spaces are **720 units wide** (scale about 1.0 at 768x1024) and use the P arrangement, so pieces stay at or above 64 px in both. Bigger screens scale up. At 390x844 the pieces shrink with the panel (usable, not 64 px: only the controls keep 64 px).

Work space per kind, with the gestures a play script uses. Refs are the ids `__sparkleTest.point(ref)` understands (section 9.6). "L" is the landscape arrangement, "P" portrait.

| Kind | Work space (L; P is 720 wide, as tall as the stack needs) | L arrangement | P arrangement | Refs and gestures |
|---|---|---|---|---|
| rails | 1000x400 (one gap) or 1000x430 (two gaps) | **72 units per foot**, rails 72 high; each gap on its own row with the measuring stick above it and daylight through it, the rail tray below in two lines | the same (rows stack in the 720-wide space at scale 1.0) | drag `rail:<len>` to `gap:<i>`; drag out `placed:<len>` to `tray` |
| bales | 1000x400 | **pieces:** a loose bale is 80x64, a tied ten is a 96x96 block (two columns of five bale ends, a twine band, a tag "10"); the barn pile at the left (280 wide) is a heap of at most 12 drawn loose bales with a numeral tag of the true count and the tied tens beside it; the wagon bed is **6 slots per row, slots 100x104** (7 slots = 6+1, 11 = 6+5), at x 300..900; the need plate and the live count plate sit in a row under the wagon; the twine reel under the pile | pile and reel on a top row, wagon bed below it, plates under it | drag `barn:ten` / `barn:one` to `wagon`; drag `tool:twine` to `barn:ones`; drag out `loaded:<i>` to `barn` |
| recount | 1000x420 | the wagon at the left (330 wide) with six tied stacks of 96x96 in two rows of three; the counting board (two rows of ten holes, 56 px each, 560 wide) at the top right; under the board the slip (two numeral slots), the tile rack 0 to 9 (tiles 64 px) and Bella at the far right | wagon on top, board under it, slip and rack below, Bella beside the slip | drag `stack:<i>` to `board`; drag `tool:twine` to `row:<1 or 2>` (ties a full row); drag `tile:<digit>` to `slot:tens` / `slot:ones`; press `give` |
| seesaw | 1000x360 | plank on a rock, notches 4..1 each side, Pearl at left notch 4, the six bales in a tray below | same, plank scaled | drag `bale:<k>` to `notch:<p>` |
| lift | 1000x380 | long plank, boulder at the left end, rock (the fulcrum) on a rail beneath the plank with notches 1..7, effort tray (Audrey and three bales) below, a painted lift mark behind the boulder | same, plank scaled to the width, tray under it | drag `rock` to `fulcrum:<f>`; drag `unit:<k>` to `notch:<p>` |
| barrow | 1000x360 | the barrow from the side, wheel at the left, bed notches 1..5 numbered from the wheel, handles at the right, Audrey at the handles, the spring scale at the top right, loads in a tray | barrow across the top, scale under the handles, tray below | drag `load:<id>` to `slot:<n>` |
| chime | 1000x440 | porch eave hook, three rods hanging one below the next, charms in a tray at the right | rods at the top, tray beneath | drag `charm:<w>` to `hook:<rod>.<left or right>`; drag `string:<rod>` to `notch:<n>` |
| hoist | 1000x420 | barn wall with the loft door at the top, a beam with hooks 1..5, two bales on the ground beneath hooks 2 and 4, the wheel in a tray, Audrey on the right holding the rope | same, wall scaled | drag `wheel` to `hook:<n>`; drag `rope` down to `ground` (repeat until the bale is up) |
| windlass | 1000x380 | well house at the left with the drum on its axle; drums (3) and cranks (4) on a shelf at the right; the handle's spring scale | well on top, shelf below | drag `drum:<r>` and `crank:<c>` to `axle`; press `turn` (or drag `handle` in a circle) |
| tackle | 1000x440 | top bar with hook slots, the beam hanging below with slots, painted height mark on the wall, the rope coil on the ground at the right with the spring scale, wheels in a tray | same, scaled | drag `wheel` to `top:<i>` or `bottom:<i>`; drag `rope` down to `ground` (repeat) |
| wind | 1000x440: cols x rows cells of 88 plus a tray | the pasture grid at the left, vane and bale tray at the right | grid on top, tray under | drag `bale` to `cell:<c>,<r>`; drag out `placed:<c>,<r>` to `tray` |
| sky | the whole stage | the northern sky fills the stage above a silhouette horizon; the knotted cord's tray at the bottom left | same, stage taller | drag `pin:head` to `star:<name>`; drag `pin:tail` to `star:<name>` |
| trail | the whole stage (no tray plank, no cluster row: the controls are the two turn buttons on the slate and the five-button cluster at the bottom right) | **L (1024x768):** the slate zone at the right, x 408..1000, y 16..660 (592x644), the map in cells of **64 px** (576x384 upright, 384x576 turned a quarter), Polaris glowing at (960, 44) in the corner of the sky; the left column x 24..392 holds the instruction plate (x 112..392, y 16..160, Home above it) and the four clue plates (y 168..654, 24 px text, a 64 px Hear in each) | **P (768x1024):** plate y 16..106; a sky strip y 106..206 with Polaris at (384, 156); the slate y 212..812 (600 tall, 720 wide); **one clue at a time** in a card y 820..916 with Back and Next 64 px arrows and "1 of 4"; the five-button cluster y 924..1008 | press `turn-left` / `turn-right` (84 px, at the lower corners of the slate zone: L x 416..500 and 916..1000, y 568..652; P x 24..108 and 660..744, y 716..800; neither overlaps the map in any turn); tap `cell:<c>,<r>` |

On the trail slate **a cell can be tapped only when north is up** (the cells of a turned slate are not targets; touching a turned slate says "Turn the map so north is up."); the cells are then 64 px. Kinds that act on their own as soon as the rig is right: rails, bales, seesaw, lift, barrow, chime, wind, sky, trail's answer tap. Kinds with one action she must do herself: hoist (**Pull**: dragging the rope), windlass (**Turn**), tackle (**Pull**), recount (**Give to Bella**). The play script and Show me treat these as the last move.

### 4.1 Verified summary (output of `node docs/puzzle-check.mjs --table`)

| id | chapter | d | kind | solutions | note |
|---|---|---|---|---|---|
| first-rail | 1 | 1 | rails | 1 | 4 |
| two-rails | 1 | 2 | rails | 2 | 3+4  ;  2+5 |
| two-gaps | 1 | 3 | rails | 3 | 1+2+4 / 3+6  ;  1+6 / 2+3+4  ;  3+4 / 1+2+6 |
| ten-and-ones | 2 | 2 | bales | 1 | 3 tens + 4 ones (ties 0) |
| tie-a-ten | 2 | 4 | bales | 1 | 4 tens + 7 ones (ties 1) |
| true-count | 2 | 5 | recount | 1 | true total 59, promised 60 |
| seesaw | 3 | 3 | seesaw | 11 | 11 placements; fewest bales 5 |
| boulder | 3 | 5 | lift | 2 | f2:7,7,8,8  ;  f2:6,7,8,8 |
| barrow | 3 | 6 | barrow | 3 | slots (slab,pecans,bale): 1,2,3  ;  1,2,4  ;  1,3,2 |
| chime | 3 | 7 | chime | 2 | top.right=6 mid.left=3 low=1,2 pivots 3/3/4  ;  top.right=6 mid.left=3 low=2,1 pivots 3/3/2 |
| up-and-over | 4 | 4 | hoist | 2 | wheel over each bale, either order |
| windlass | 4 | 5 | windlass | 2 | drum1+crank4  ;  drum1+crank6 |
| half-the-weight | 4 | 6 | tackle | 3 | top1+bottom1  ;  top2+bottom1  ;  top2+bottom2 |
| the-long-rope | 4 | 8 | tackle | 2 | top2+bottom2  ;  top3+bottom2 |
| windbreak | 5 | 5 | wind | 2 | fewest bales 2 (2 ways): 1,0 4,1  ;  1,0 4,0; all ways within 3 bales: 3 |
| polaris | 5 | 7 | sky | 2 | rotation 270: pointer gap 5.37 deg; a cord of 5 gaps ends 2.71 deg from Polaris, of 4 gaps 7.42, of 6 gaps 4.16  ;  rotation 180: pointer gap 5.37 deg; a cord of 5 gaps ends 2.71 deg from Polaris, of 4 gaps 7.42, of 6 gaps 4.16 |
| find-button | 5 | 9 | trail | 1 | answer 2,4; ignoring the turn gives 7,2 / 7,2 / 7,4 |
| two-winds | 5 | 10 | wind | 4 | fewest bales 6 (4 ways): 1,4 2,2 4,1 4,4 5,2 6,0  ;  1,4 2,2 3,4 4,1 5,2 6,0  ;  0,4 2,2 4,1 4,4 5,2 6,0  ;  0,4 2,2 3,4 4,1 5,2 6,0; all ways within 6 bales: 4 |

"solutions" counts distinct final arrangements (for `wind` the arrangements with the fewest bales; `polaris` is the number of skies).
Difficulty goes up inside every chapter and across the game: 1, 2, 3 | 2, 4, 5 | 3, 5, 6, 7 | 4, 5, 6, 8 | 5, 7, 9, 10.

### 4.2 The jobs

#### Chapter 1: The Gap (spring, dawn, mist)

##### `first-rail`, "First Rail", difficulty 1, kind `rails`

**The one new idea.** Measure with a stick: a gap and a rail have the same number of notches when they fit.

**What it looks like and how it behaves.** Three planks lie in the tray, marked with 2, 4 and 6 notches. The gap is a slot four notches wide between two cedar posts, with turquoise daylight through it and the measuring stick laid beside it, numbered 1 to 4. Pearl stands on the far side with her head through, and tilts it when a rail lands. This is the very first thing she does: compare by laying the rail against the gap. Wrong rails are simply refused by the posts.

**Verified.** 1 solution. 4.

**Exact data**

```js
setup: {"gaps":[4],"rails":[2,4,6],"yardMarks":false}
solution: [{"place":4,"gap":0}]
```

**Appears on the ranch:** `fence-gate` (section 5.1). **Words:** see 2.5.

##### `two-rails`, "Two Rails", difficulty 2, kind `rails`

**The one new idea.** No single rail fits: two lengths end to end add up to the gap.

**What it looks like and how it behaves.** Five planks (2, 3, 4, 5, 6). The gap is seven notches. No single plank has seven notches. After one rail is in, the remaining daylight is a notched strip: she can hold a rail up to it to compare. Two solutions (3+4 and 2+5) show that the same length can be made in different ways.

**Verified.** 2 solutions. 3+4  ;  2+5.

**Exact data**

```js
setup: {"gaps":[7],"rails":[2,3,4,5,6],"yardMarks":false}
solution: [{"place":3,"gap":0},{"place":4,"gap":0}]
```

**Appears on the ranch:** `fence-oak` (section 5.1). **Words:** see 2.5.

##### `two-gaps`, "Two Gaps", difficulty 3, kind `rails`

**The one new idea.** Share one set of rails between two gaps, and read a yard as three feet.

**What it looks like and how it behaves.** Two gaps, each on its own row: the upper is two yards and a foot (the stick shows two heavy yard notches then one more foot notch), the lower is three yards (three heavy notches). The five rails (1, 2, 3, 4, 6) add up to exactly both gaps, so all must be used. Three arrangements exist. The yard notches are labelled "1 yard", "2 yards", "3 yards" under the foot numbers. Tapping a yard notch says "A yard is three feet."

**Verified.** 3 solutions. 1+2+4 / 3+6  ;  1+6 / 2+3+4  ;  3+4 / 1+2+6.

**Exact data**

```js
setup: {"gaps":[7,9],"rails":[1,2,3,4,6],"yardMarks":true}
solution: [{"place":3,"gap":0},{"place":4,"gap":0},{"place":1,"gap":1},{"place":2,"gap":1},{"place":6,"gap":1}]
```

**Appears on the ranch:** `fence-creek` (section 5.1). **Words:** see 2.5.

#### Chapter 2: Bales for Bella (summer, noon, heat)

##### `ten-and-ones`, "Tens and Ones", difficulty 2, kind `bales`

**The one new idea.** A tied stack is ten. Count the tens first, then the ones.

**What it looks like and how it behaves.** A barn pile (five tied stacks of ten, nine loose bales) and a wagon bed with seven numbered notches. The need plate says 34 in Rye 56 px. The live plate counts what is on the wagon (for example 24). Tied stacks are two rows of five bales with a twine band and a tag "10"; loose bales carry "1". With seven notches only three stacks and four singles fit, so the tens must be used.

**Verified.** 1 solution. 3 tens + 4 ones (ties 0).

**Exact data**

```js
setup: {"tens":5,"ones":9,"need":34,"slots":7,"tie":false}
solution: [{"load":"ten"},{"load":"ten"},{"load":"ten"},{"load":"one"},{"load":"one"},{"load":"one"},{"load":"one"}]
```

**Appears on the ranch:** `hay-shed` (section 5.1). **Words:** see 2.5.

##### `tie-a-ten`, "Tie a Ten", difficulty 4, kind `bales`

**The one new idea.** Ten loose bales can be tied into one stack, so the wagon bed has room.

**What it looks like and how it behaves.** The pile now has three tied tens and 25 loose bales (the loose bales are drawn as a heap of at most 12 with a tag reading 25; dragging from the heap lifts one bale); eleven slots; the need plate says 47. The twine reel is on the table: dragged to the loose pile it ties the nearest ten loose bales into a stack (a 1 second animation with a loop of twine and a tag "10" tied on). Forty-seven needs four tens and seven ones: 11 notches exactly, so one new ten must be tied.

**Verified.** 1 solution. 4 tens + 7 ones (ties 1).

**Exact data**

```js
setup: {"tens":3,"ones":25,"need":47,"slots":11,"tie":true}
solution: [{"tie":1},{"load":"ten"},{"load":"ten"},{"load":"ten"},{"load":"ten"},{"load":"one"},{"load":"one"},{"load":"one"},{"load":"one"},{"load":"one"},{"load":"one"},{"load":"one"}]
```

**Appears on the ranch:** `hay-stack` (section 5.1). **Words:** see 2.5.

##### `true-count`, "The True Count", difficulty 5, kind `recount`

**The one new idea.** Count, do not assume: untie and count each stack, then write the true number on the slip, even though it is less than the promise.

**What it looks like and how it behaves.** On the wagon stand six tied stacks, two of them a little short (8 and 9), and two loose bales lie beside. Bella waits with a slip: two empty numeral slots, tens and ones, and a rack of tiles 0 to 9. A counting board (two rows of ten round holes) stands beside. Dragging a stack to the board snips the twine and the bales jump into the holes one by one, counted aloud (a click each if the voice is off); a short stack leaves **empty holes**. Anything may be counted, retied (twine on a full row) or left. When the slip has two digits, **Give to Bella** is pressed. If the slip equals the true total (59) Bella counts along and accepts. If it does not (60, from the promise, or 62, from six full tens) she counts aloud, says the true number (`wrongSlip.say`, with the number words filled in), and the slip comes back: the mend is writing what is true. Counting every stack is the thinking in this job; nobody is told which stack is short.

**Verified.** 1 solution. true total 59, promised 60.

**Exact data**

```js
setup: {"stacks":[10,10,8,10,9,10],"loose":2,"promised":60}
solution: [{"untie":2},{"untie":4},{"tie":1},{"slip":59},{"give":true}]
```

**Appears on the ranch:** `true-slip` (section 5.1). **Words:** see 2.5.

#### Chapter 3: The Long Board (fall, golden, clear)

##### `seesaw`, "Seesaw", difficulty 3, kind `seesaw`

**The one new idea.** A weight far from the middle pulls down harder than the same weight near it.

**What it looks like and how it behaves.** A plank on a rock, notches 1 to 4 on each side numbered outward from the middle. Pearl (a goat, weight four bales: she carries four small bale icons on her blanket) sits at the left notch 4. Six bales wait in the tray; a notch holds up to three, stacked. The plank tilts with the torque (spring, 90/12) and shows a tilt arrow; at exact balance it snaps flat with a carved check and, held for one second, the job is done. Eleven arrangements work (fewest: five bales).

**Verified.** 11 solutions. 11 placements; fewest bales 5.

**Exact data**

```js
setup: {"positions":[-4,-3,-2,-1,1,2,3,4],"fulcrum":0,"fixed":[{"id":"pearl","w":4,"pos":-4}],"bales":6,"maxPerNotch":3}
solution: [{"bale":4},{"bale":4},{"bale":4},{"bale":2},{"bale":2}]
```

**Appears on the ranch:** `seesaw` (section 5.1). **Words:** see 2.5.

##### `boulder`, "The Boulder", difficulty 5, kind `lift`

**The one new idea.** Move the fulcrum: close to the load lifts it little, far from the load needs more push.

**What it looks like and how it behaves.** A long plank (nine notches, 0 to 8) with the boulder (weight ten, drawn with the number on a tag) on its left end. The fulcrum rock sits on a rail beneath the plank and can be dragged to notch 1 to 7. Effort: Audrey (weight one) and three bales, two to a notch at most, placed on the notches to the right of the rock. A painted lift mark stands on the wall behind the boulder at one notch height: when the boulder rises above it, the roller log rolls under it. Too close to the boulder and the boulder only rises a little; too far and the plank will not move. Only the rock at notch 2 works; two ways to place the four weights.

**Verified.** 2 solutions. f2:7,7,8,8  ;  f2:6,7,8,8.

**Exact data**

```js
setup: {"len":8,"load":{"w":10,"pos":0},"units":4,"maxPerNotch":2,"fulcrums":[1,2,3,4,5,6,7],"drop":3,"rise":1}
solution: [{"fulcrum":2},{"unit":8},{"unit":8},{"unit":7},{"unit":7}]
```

**Appears on the ranch:** `cornerstone` (section 5.1). **Words:** see 2.5.

##### `barrow`, "Barrow Load", difficulty 6, kind `barrow`

**The one new idea.** In a wheelbarrow the wheel is the fulcrum: heavy loads close to it are easy to lift.

**What it looks like and how it behaves.** A wheelbarrow in side view, wheel at the left; its bed has five numbered slots counted from the wheel; the handles are six notches from the wheel. Three loads wait: a stone slab (4, four bale icons on its tag), a pecan sack (2), a hay bale (1). A spring scale at the handles shows the force needed (a needle on a carved dial 0 to 6) with a painted line at 2: Audrey's strength. Under the line the handles rise and Audrey lifts it; above the line they stay down. Three ways work.

**Verified.** 3 solutions. slots (slab,pecans,bale): 1,2,3  ;  1,2,4  ;  1,3,2.

**Exact data**

```js
setup: {"handle":6,"slots":[1,2,3,4,5],"loads":[{"id":"slab","w":4},{"id":"pecans","w":2},{"id":"bale","w":1}],"strength":2}
solution: [{"slot":1,"load":"slab"},{"slot":2,"load":"pecans"},{"slot":3,"load":"bale"}]
```

**Appears on the ranch:** `pecan-sacks` (section 5.1). **Words:** see 2.5.

##### `chime`, "Mommy's Chime", difficulty 7, kind `chime`

**The one new idea.** A hanging mobile is a lever on a string: light far, heavy near, one rod at a time.

**What it looks like and how it behaves.** Mommy's iron chime in pieces: three rods (each with notches 0 to 6) hang one below the next from the porch eave hook, plus four charms (a star 1, a moon 2, a bell 3, a sun 6; the weight is carved as dots on each). Each rod hangs from a string loop she slides along the notches (1 to 5); each rod tilts with the weights hanging from it, including whole rods below it, and flattens with a small "ting" when exactly level. When all three are level the chime shimmers and sings the chapter motif. The top rod holds the sun alone on one side. Two mirror-image ways work.

**Verified.** 2 solutions. top.right=6 mid.left=3 low=1,2 pivots 3/3/4  ;  top.right=6 mid.left=3 low=2,1 pivots 3/3/2.

**Exact data**

```js
setup: {"rodLen":6,"charms":[1,2,3,6],"tree":{"top":{"left":"mid","right":"charm"},"mid":{"left":"charm","right":"low"},"low":{"left":"charm","right":"charm"}}}
solution: [{"hang":6,"at":"top.right"},{"hang":3,"at":"mid.left"},{"hang":1,"at":"low.left"},{"hang":2,"at":"low.right"},{"pivot":"low","at":4},{"pivot":"mid","at":3},{"pivot":"top","at":3}]
```

**Appears on the ranch:** `chime` (section 5.1). **Words:** see 2.5.

#### Chapter 4: Ropes and Wheels (winter, morning, frost)

##### `up-and-over`, "Up and Over", difficulty 4, kind `hoist`

**The one new idea.** A fixed pulley wheel does not make the load lighter. It turns a pull down into a lift up.

**What it looks like and how it behaves.** The barn wall, the loft door open at the top, a beam above the yard with five hooks numbered 1 to 5, two bales on the ground below hooks 2 and 4, a rope tied to each, Audrey at the right end holding the rope ends. One pulley wheel sits in the tray. Hung on the hook above the bale, the rope runs bale-wheel-hand and a downward pull lifts the bale straight up into the loft. Hung on any other hook the bale hangs slanted, swings and thumps the wall. Pulling is dragging the rope down, as many times as needed. Two bales, one wheel: she moves it.

**Verified.** 2 solutions. wheel over each bale, either order.

**Exact data**

```js
setup: {"hooks":5,"loads":[{"id":"bale-a","x":2},{"id":"bale-b","x":4}],"wheels":1}
solution: [{"wheel":2},{"pull":"bale-a"},{"wheel":4},{"pull":"bale-b"}]
```

**Appears on the ranch:** `hoist` (section 5.1). **Words:** see 2.5.

##### `windlass`, "The Windlass", difficulty 5, kind `windlass`

**The one new idea.** A wheel and axle: the longer the crank compared with the drum, the easier the turn.

**What it looks like and how it behaves.** The well house: a barrel-shaped drum on an axle, a crank, a rope, and the full bucket (weight 12, a number on its tag) at the bottom of the shaft. On a shelf lie three drums (thin 1, medium 2, fat 3) and four cranks with 2, 3, 4 and 6 notches. A spring scale hangs from the crank handle with a painted line at 2. Drum and crank are dragged to the axle. The Turn button (84 px) turns the crank once per press-and-hold; dragging the handle in a circle also works. If the scale needle is at or under the line the crank turns and the bucket rises (one turn lifts 6 notches of rope per notch of drum); above it the crank sticks. Drum 1 with crank 4 or 6 works; the shelf is the lesson.

**Verified.** 1 solution. drum1+crank6 (round 2 made the bucket heavier so trial and error cannot win by luck: one pair of twelve).

**Exact data**

```js
setup: {"weight":12,"strength":2,"drums":[1,2,3],"cranks":[2,3,4,6]}
solution: [{"drum":1},{"crank":6},{"turn":true}]
```

**Appears on the ranch:** `well` (section 5.1). **Words:** see 2.5.

##### `half-the-weight`, "Half the Weight", difficulty 6, kind `tackle`

**The one new idea.** A wheel on the load makes two ropes share it. Each rope holds half.

**What it looks like and how it behaves.** A rig under the barn eave: a top bar with two hook slots, the beam (weight 6) hanging from a bar with two slots, a painted height mark two notches up, the rope coil (20) on the ground and a spring scale on the rope end with a painted line at 3. Four wheels wait in a tray. Wheels on the beam bar are "below", on the top bar "above". The rope threads itself. Pull is dragging the rope end down in strokes. With zero wheels below, the scale stays above the line (6). With one or two below it drops to 3 or 1.5 and the beam rises. Three ways work.

**Verified.** 3 solutions. top1+bottom1  ;  top2+bottom1  ;  top2+bottom2.

**Exact data**

```js
setup: {"weight":6,"strength":3,"height":2,"rope":20,"top":2,"bottom":2}
solution: [{"top":1},{"bottom":1},{"pull":true}]
```

**Appears on the ranch:** `barn-beam` (section 5.1). **Words:** see 2.5.

##### `the-long-rope`, "The Long Rope", difficulty 8, kind `tackle`

**The one new idea.** More ropes make the pull lighter, but every extra rope needs more rope to pull.

**What it looks like and how it behaves.** The same rig, now a heavier beam (12), three slots above and three below, a height mark four notches up, the same 20 coil. Fewer than two wheels below and the scale stays above the line; three below needs 24 of rope, so the coil runs out before the beam reaches the mark. Only two below works, with two or three above.

**Verified.** 2 solutions. top2+bottom2  ;  top3+bottom2.

**Exact data**

```js
setup: {"weight":12,"strength":3,"height":4,"rope":20,"top":3,"bottom":3}
solution: [{"top":2},{"bottom":2},{"pull":true}]
```

**Appears on the ranch:** `barn-roof` (section 5.1). **Words:** see 2.5.

#### Chapter 5: The Norther (winter, dusk, norther)

##### `windbreak`, "Windbreak", difficulty 5, kind `wind`

**The one new idea.** A bale stops the wind. The calm is behind it, up to two spaces downwind.

**What it looks like and how it behaves.** A pasture grid (6x4 cells, 88 px, grass drawn as carved ticks) seen from the side-above; Pearl and Pickle stand in column 1 (rows 1 and 2), the hens in column 4 (row 2). The vane in the corner points into the wind: it comes from the north (the vane arrow points up, the carved "N" next to it). Carved streamlines stream down the grid. Three bales in the tray. A bale placed in the grid breaks the streamlines and a hatched calm zone appears two cells behind it, in the direction the wind blows. Each animal has a lamp for the north wind; all lit is done. The fewest bales is two; she has three. Three ways within three bales.

**Verified.** 2 arrangements with the fewest bales. fewest bales 2 (2 ways): 1,0 4,1  ;  1,0 4,0; all ways within 3 bales: 3.

**Exact data**

```js
setup: {"cols":6,"rows":4,"winds":["N"],"animals":[{"id":"pearl","c":1,"r":1},{"id":"pickle","c":1,"r":2},{"id":"hens","c":4,"r":2}],"bales":3}
solution: [{"bale":[1,0]},{"bale":[4,1]}]
```

**Appears on the ranch:** `vane` (section 5.1). **Words:** see 2.5.

##### `polaris`, "North Star", difficulty 7, kind `sky`

**The one new idea.** Measure five pointer-gaps with a knotted cord to find the star that never moves.

**What it looks like and how it behaves.** The whole stage is the northern sky seen from central Texas: a dark horizon with the gate silhouette, Polaris thirty degrees up. The Big Dipper has its seven stars drawn as eight-point linocut stars, the two pointer stars (Dubhe, Merak) a little larger; ten faint decoy stars and the Little Dipper's bright Kochab are added. Her tool is a **knotted cord** (six knots, so five gaps) whose knot spacing is exactly the distance between the pointers. The head pin snaps to a star within 40 px; the tail pin swings round the head (the cord straight, fixed length). First pin the head to Merak: knot two lands on Dubhe and glows, which tells her the cord measures the pointer gap. Then pin the head to Dubhe and swing the tail along the same line (it magnet-locks within 10 degrees) five gaps out: the tail lands within 3.4 degrees of Polaris, which glows. Two skies, in order: first the Dipper low on the right (rotation 270), then, later in the evening, the Dipper high above Polaris (rotation 180): the stars have turned counter-clockwise, which is what the real sky does. A cord of four or six gaps would miss by 7.4 and 4.2 degrees.

**Sky data and projection (exact).** Stars as right ascension (hours) and declination (degrees): Dubhe 11.0621 61.751; Merak 11.0307 56.382; Phecda 11.8972 53.695; Megrez 12.2571 57.033; Alioth 12.9005 55.960; Mizar 13.3988 54.925; Alkaid 13.7923 49.313; Polaris 2.5302 89.264; decoy Kochab 14.8451 74.155; and ten faint decoys at seeded random places. For a star with right ascension h and declination d, and a sky `rotation` (180 and 270): `r = 90 - d`, `phi = (15 h + rotation)` degrees, `x = r sin(phi)`, `y = r cos(phi)` (degrees to the right of and above the celestial pole, facing north, so stars turn counter-clockwise about the pole as the night goes on and the Dipper handle trails to the right of the pointers when the Dipper is above Polaris). Screen: `X = cx + k x`, `Y = horizon - k (30 + y)` (Polaris, at the pole, stands 30 degrees up, central Texas), with `cx = 0.42 W`, horizon at `0.90 H`, `k = 8.6` px per degree in landscape and `9.4` in portrait; a star is drawn only if `30 + y > 8` degrees. Rotation 270 (first sky): the Dipper sits low on the right, 12 to 38 degrees up. Rotation 180 (second sky): the Dipper stands 57 to 66 degrees up, above Polaris, handle to the right (Alkaid at x = +18). Going from 270 to 180 the Dipper climbs from the right to the top, counter-clockwise as seen facing north, as in the real evening sky. The cord has six knots whose spacing is the pointer gap, `5.37 degrees x k` (46 px landscape, 50 px portrait). Hit radius of every star 40 px for the pins; the tail pin magnet-locks to the Merak-to-Dubhe line within 10 degrees; Polaris lights when the tail ends within `3.4 degrees x k` of it.

**Verified.** 2 skies, each solved by a cord of five gaps. rotation 270: pointer gap 5.37 deg; a cord of 5 gaps ends 2.71 deg from Polaris, of 4 gaps 7.42, of 6 gaps 4.16  ;  rotation 180: pointer gap 5.37 deg; a cord of 5 gaps ends 2.71 deg from Polaris, of 4 gaps 7.42, of 6 gaps 4.16.

**Exact data**

```js
setup: {"latitude":30,"skies":[{"rotation":180},{"rotation":270}],"knots":5,"tolerance":3.4}
solution: [{"sky":0,"head":"merak"},{"sky":0,"head":"dubhe"},{"sky":0,"tail":"polaris"},{"sky":1,"head":"merak"},{"sky":1,"head":"dubhe"},{"sky":1,"tail":"polaris"}]
```

**Appears on the ranch:** `star-post` (section 5.1). **Words:** see 2.5.

##### `find-button`, "Find Button", difficulty 9, kind `trail`

**The one new idea.** Turn the map until its north is true north, then follow clues given in compass words.

**What it looks like and how it behaves.** Night, in the scene `night-sky`. Polaris glows in the top right corner of the stage (landscape) or in a sky strip above the slate (portrait). The slate (a chalkboard on the ground, a 9x6 map with carved landmarks, layouts in 4.0) starts turned one quarter-turn clockwise, so its printed **N** arrow points right. **Turn left** and **Turn right** (84 px, curved arrows, at the slate's lower corners) turn it a quarter at a time (280 ms); north is up when the N arrow points up the screen, toward the sky and the star. The four clues are on plates (all four at once in landscape, one at a time in portrait), each with a Hear button: 1 "Walk toward the sunrise, up to the stock tank." (east), 2 "Face the North Star. Walk up to the fence." (north), 3 "North Star on your right. Walk up to the oak." (west: facing west, north is on the right hand), 4 "North Star behind you. Walk up to the creek." (south). Each walk stops at the landmark it names; the walks start at the gate. Once north is up the cells become 64 px targets and she taps the cell where Button must be. A cell with no hoofprints lights a lantern circle and Biscuit sniffs it. Read without turning the slate, the same clues end at 7,2 or 7,4, never at the answer. Legend: `.` open, `#` fence, `O` oak, `W` stock tank, `~` creek, `T` mesquite (blocks, no clue names it).

**Verified.** 1 solution. answer 2,4; ignoring the turn gives 7,2 / 7,2 / 7,4.

**Exact data**

```js
setup: {"cols":9,"rows":6,"start":[0,3],"startTurn":1,"grid":["....#....",".O.....~~","......T..",".....W...","........#","~~~~~...."],"clues":[{"say":"From the gate, go toward the sunrise. Stop at the stock tank.","go":"E","stop":"W"},{"say":"Turn to face the North Star. Stop at the fence.","go":"N","stop":"#"},{"say":"Turn so the North Star is at your right hand. Stop at the oak.","go":"W","stop":"O"},{"say":"Turn your back on the North Star. Stop at the creek.","go":"S","stop":"~"}],"legend":{".":"open ground","#":"fence","O":"oak","W":"stock tank","~":"creek","T":"mesquite (a stopper no clue names)"},"answer":[2,4]}
solution: [{"turn":3},{"tap":[2,4]}]
```

**Appears on the ranch:** `latch` (section 5.1). **Words:** see 2.5.

##### `two-winds`, "Two Winds", difficulty 10, kind `wind`

**The one new idea.** One set of bales must shelter every animal from the west wind and then the north wind, so one bale can serve two animals.

**What it looks like and how it behaves.** The pasture grid again, 7x5, the five animals standing where they are: Pearl (2,4), Pickle (4,2), the hens (6,1) and (6,2), Button (5,4). Two vanes: first the wind from the west (carved streamlines streaming rightward, a flag W), then north (streamlines streaming down). **Both** winds are shown at once with different line patterns (horizontal streaks with arrowheads, vertical streaks with arrowheads) and different hatch patterns for their calm zones; every animal has two lamps. Six bales is the fewest that can work, so every bale must serve; some bales serve two animals (one bale shelters one animal from the west and another from the north). Four arrangements exist.

**Verified.** 4 arrangements with the fewest bales. fewest bales 6 (4 ways): 1,4 2,2 4,1 4,4 5,2 6,0  ;  1,4 2,2 3,4 4,1 5,2 6,0  ;  0,4 2,2 4,1 4,4 5,2 6,0  ;  0,4 2,2 3,4 4,1 5,2 6,0; all ways within 6 bales: 4.

**Exact data**

```js
setup: {"cols":7,"rows":5,"winds":["W","N"],"animals":[{"id":"pearl","c":2,"r":4},{"id":"pickle","c":4,"r":2},{"id":"hen-a","c":6,"r":1},{"id":"hen-b","c":6,"r":2},{"id":"button","c":5,"r":4}],"bales":6}
solution: [{"bale":[1,4]},{"bale":[2,2]},{"bale":[4,1]},{"bale":[4,4]},{"bale":[5,2]},{"bale":[6,0]}]
```

**Appears on the ranch:** `windbreak-ring` (section 5.1). **Words:** see 2.5.



---

## 5. What she builds, how it is kept and visited, and free play

### 5.1 The ranch (what she builds)

The ranch is **one illustrated scene** that is the sum of her jobs. It is drawn by `scenes/ranch.js` from `state.done` (and the choice and seed data), so it is always the true picture of what she has done, and it is the scene behind every Resting Scene and the epilogue.
A thing appears the first time she sees the ranch after solving its job, with a 700 ms "print" animation (the ink plate for that thing is laid on: opacity 0 to 1 with a 6 px upward settle and a thump); later visits just show it. The design space for the ranch is 1000x750 landscape and 750x1000 portrait. Positions are the base-centre of each thing as a fraction of the stage width and height; `w` is its width as a fraction of the stage width. The horizon is at y 0.50 (landscape) and 0.46 (portrait). Audrey stands at (0.30, 0.90), 26% of the stage height tall, with Biscuit beside her.

| Job | Thing | Landscape (x,y,w) | Portrait (x,y,w) | What it is |
|---|---|---|---|---|
| (start) | the mesquite tree, the gate posts, Pearl outside the pen, Pickle, the hens, Button | tree (0.58,0.66,0.12); gate posts (0.20,0.82); animals as in the scene | tree (0.70,0.60,0.18); posts (0.26,0.80) | the bare ranch |
| first-rail | `fence-gate` | (0.20,0.82,0.24) | (0.30,0.80,0.40) | fence along the front of the pen, with the first mended rail |
| two-rails | `fence-oak` | (0.20,0.62,0.24) | (0.30,0.64,0.40) | back fence by the live oak |
| two-gaps | `fence-creek` | (0.36,0.72,0.14) | (0.52,0.72,0.22) | side fence by the creek; Pearl is now inside the pen |
| ten-and-ones | `hay-shed` | (0.64,0.70,0.20) | (0.68,0.74,0.34) | open-sided hay shed with the first bales |
| tie-a-ten | `hay-stack` | (0.76,0.80,0.14) | (0.84,0.82,0.24) | four tied tens stacked |
| true-count | `true-slip` | (0.58,0.66,0.05) | (0.60,0.70,0.08) | the honest slip nailed to the shed post |
| seesaw | `seesaw` | (0.46,0.90,0.12) | (0.48,0.92,0.20) | a plank seesaw by the gate (Biscuit sits on one end) |
| boulder | `cornerstone` | (0.66,0.60,0.06) | (0.70,0.58,0.10) | the boulder as the barn's corner stone, a roller log beside it |
| barrow | `pecan-sacks` | (0.52,0.76,0.10) | (0.56,0.80,0.16) | pecan sacks stacked in a wheelbarrow |
| chime | `chime` | (0.90,0.52,0.05) | (0.88,0.50,0.08) | the iron chime on the porch eave, gently swinging |
| up-and-over | `hoist` | (0.80,0.46,0.07) | (0.80,0.42,0.12) | the hoist beam and wheel at the barn loft |
| windlass | `well` | (0.50,0.60,0.10) | (0.46,0.62,0.16) | a well house with the windlass |
| half-the-weight | `barn-beam` | (0.78,0.60,0.30) | (0.74,0.66,0.46) | barn walls with the roof beam up |
| the-long-rope | `barn-roof` | (0.78,0.60,0.30) | (0.74,0.66,0.46) | the same barn with its roof (replaces barn-beam) |
| windbreak | `vane` | (0.78,0.37,0.04) | (0.74,0.46,0.07) | a weather vane on the barn ridge |
| polaris | `star-post` | (0.12,0.88,0.05) | (0.18,0.86,0.08) | a gatepost with a painted North Star |
| find-button | `latch` | (0.42,0.86,0.10) | (0.50,0.88,0.16) | Button's pen with a double latch on the gate |
| two-winds | `windbreak-ring` | (0.08..0.40, 0.58..0.88) | (0.10..0.60,0.56..0.84) | a row of bales along the north and west sides of the pen |
| epilogue | the **gate sign** with her brand; the bluebonnet field where she scattered the seeds | sign (0.24,0.74,0.10) | (0.32,0.74,0.16) | brand burnt in the sign |

**Seasons and hours.** The ranch can be shown in any hour (six: dawn, morning, noon, golden, dusk, night) and any season she has lived: she turns a carved sun along an arc at the top (a draggable disc that snaps to six stops, each stop 64 px apart or more) and taps a season badge (bluebonnet, sun, pecan leaf, frost; only seasons of chapters she has started are shown, no locked ones). Seasons change the ground ink (spring blue-green with bluebonnets and paintbrush, summer ochre dry grass, fall orange, winter frost-pale with a turquoise cast), the trees (live oak always green; mesquite bare in winter, feathery green in spring and summer; pecans orange in fall) and the sky.
What the ranch looks like is **never a reward counter**: it has no counts, no percent, no blanks where unbuilt things will go.

**Tapping things.** Every ranch thing and every animal is a 64+ px target. Things say their Ranch Note (the job's `fact`) and animals make their sound and pose; Audrey says nothing here except "A rocking A" style brand readings on the sign. Tapping the gate sign says the brand name.

**Evening Round** (2.7) is a button on the ranch screen (icon: a bucket, word "Round"). It opens a supply shelf of eight 84 px carved supplies along the bottom and a bubble on each animal. No count, no end: when all need bubbles have turned into carved checks the shelf slides away by itself and the ranch is quiet.

### 5.2 Ranch Notes

A notebook (button on the ranch screen: icon a book, word "Notes"). Landscape shows two pages side by side, portrait one; Back and Next turn the page (84 px, a linocut page-turn: the page lifts and flips in 400 ms). Each note is a card: its job mark or a small linocut icon of the plant, animal or star, and the fact in 24 px Andika, with a Hear button. Notes appear **only when found** (a job solved or a Notice tapped); there are no empty cards, no counts, no "x of 33". Order is by chapter then by when found. Notes are the 18 job facts plus the 15 Notice facts (33 total); they are never lost.

### 5.3 Scattering the bluebonnet seeds (chapter 3 close)

The pasture fills the stage (the fall grove at golden hour). Audrey stands at the left with a paper bag. **Drag** a finger across the pasture: a seed falls from her hand every 36 px of path (a tiny ochre seed, a 400 ms arc, a tick when it lands). Tap-tap: a tap on the pasture drops one seed there. Up to 14 seeds. A **Done** button (84 px) appears after the first seed. Seeds are saved as `seeds: [[x,y],...]` with x and y rounded to 0.01 of the pasture rectangle. They remain visible as small ochre dots in the fall and winter ranch and in spring each becomes a bluebonnet clump (radius 0.04 of the stage width, seven flower spikes in `#4757D6`, with a few paintbrush flecks in `#C9531C`).

### 5.4 Free play: the Print Shop

Available from the first screen (title button **Free play**) and from every Resting Scene. A real linocut studio: carve a block, ink it, press a print. Prints are mirrored, as real prints are.

**Layout (landscape).** A shop interior (section 6.5, scene `print-shop`). The **block** is a square, 480x480 (48x48 cells of 10 px) at (40,140). To its right a tool column (x 560 to 700): **Fine**, **Round**, **Wide** gouges (84 px each, icon plus word), **Patch** (refills cut cells), then **Take back** and **Again** (clear the block). Further right (x 720 to 990), five **ink wells** (burnt orange `#C9531C`, turquoise `#19A9A3`, ochre `#DDA03A`, indigo `#2B3178`, black `#16120F`; each a 72 px round well, the chosen one ringed) and three **paper stocks** (bone `#F7F1E3`, pale turquoise `#CFE6E0`, pale ochre `#F0DDB0`). A big **Print** button (84 px) sits under the block. At the bottom a **drying line** (a cord with wooden pegs) shows the latest six prints at 100 px; **More** (84 px) opens the drying rack, a 6x4 grid of 24 prints with Back and Next pages.
**Portrait.** The block on top (480 px), tools in a row below, inks and papers in two rows, Print centred, the drying line at the bottom.
**Brand** is a second tab at the top of the shop (two big tabs: **Carve**, **Brand**).

**Carving.** The block holds a 48x48 grid of cells, 1 = uncut (ink), 0 = cut (paper). Dragging cuts: **Fine** radius 0.9 cells, **Round** 2.0, **Wide** 3.4. A cut cell shows the pale linoleum `#CFE5DD`, an uncut cell the dark linoleum `#2A5E5A`. The stroke samples every half cell; a gouge **sound** (a soft scraping noise whose pitch follows speed) plays only while moving; a curl of shaving flicks off the tip as a small paper-coloured fleck particle (at most 8 alive). **Patch** refills with a putty-coloured stroke (cells set back to 1). **Take back** is a stack of 40 strokes. A new block starts fully uncut; nothing is lost on reload (the block is saved after every stroke as part of `free.block`).
**Printing.** **The drying line holds 24 prints.** If it is full, **Print** opens a card instead: "The drying line is full. Take one down to make room." with the 24 prints in a grid; tapping one asks (picture of that print, buttons **Keep it** and **Take it down**, equal size); only on **Take it down** is it removed and the new print is made. Nothing is ever deleted without that question.
**Print** runs a 1.6 second sequence (calm, no sound of success): the brayer rolls over the block and the ink colours the uncut cells; the paper is laid; the press lowers with a thump; the paper peels. The print is drawn **mirrored left to right** with each cell as a slightly irregular rounded square (corner radius 2.4 px, edge jitter 0.6 px, seeded by the print id), 3% dry-ink speckles, and a 3 px misregistration shadow of the same ink at 35% opacity. The print goes on the drying line. A print is saved as `{id, bits, ink, paper}` (section 8).
**Brand tab.** A leather square at the left; to the right a strip of the letters A to Z (three rows of nine tiles, 64 px) and a row of eight modifiers (84 px each, icon and word): **Plain**, **Bar** (a line above), **Rocking** (a curve below, like a rocker), **Lazy** (turned on its side), **Circle**, **Diamond**, **Box**, **Flying** (small wings above). The preview shows the brand burnt into the leather in Rye, and the voice reads its name: Plain "A", others "Bar A", "Rocking A", "Lazy A", "Circle A", "Diamond A", "Box A", "Flying A". Two buttons: **Press it** (saves a print of it on the drying line) and **Use for the ranch** (saves it as `brand`; the gate sign everywhere uses it; Rocking A is the default).

---

## 6. Art specification: the linocut world

### 6.1 What it must look like

A Southwestern **linocut print** that someone would frame: chunky carved marks, flat inks laid one plate at a time, slight misregistration, the paper showing through gouge cuts, huge skies that change with the hour.
Not allowed anywhere: gradients (the one exception: the 8% paper vignette), blur, soft drop shadows, cream rounded cards, outline icons, emoji, beige as a base, peg people. Light is shown as a lighter plate and as gouge halos, shadow as a darker plate shifted along the ground.
Look at it: it must pass the **squint test** (the shapes read as 4 to 7 flat tones), the **cut test** (every dark area has a carved mark in it somewhere, at least one gouge per 80x80 px of any large ink area) and the **framing test** (a screenshot of any screen would hang on a wall).

### 6.2 Palette (exact hexes)

| Name | Hex | Use |
|---|---|---|
| Night ink | `#14173F` | keylines, outlines, shadows, text plates, button shadow |
| Deep night | `#0B0D2B` | night sky, silhouettes at night |
| Indigo | `#2B3178` | far hills, shadow plate, ink well |
| Bluebonnet | `#4757D6` | bluebonnet flowers only |
| Turquoise | `#19A9A3` | water, hats, daylight through gaps, primary accents |
| Teal | `#0E6F73` | deep turquoise shapes, noon sky top |
| Mint | `#9ADBD2` | frost, mist, pale water, light sky |
| Burnt orange | `#C9531C` | shirts, roofs, rock faces, buttons' faces |
| Ember | `#EC7A2C` | warm light, hot highlights |
| Rust | `#8D3414` | boots, shadows of orange, barn boards |
| Ochre | `#DDA03A` | hay, hats, wood, dry grass, active outline |
| Gold | `#F2C85B` | sun, rim light, stars |
| Dust | `#B7822E` | dry ground, plank shadows |
| Sage | `#74A25C` | overprint of ochre over turquoise: leaves and grass in spring, only ever as an overprint |
| Paper | `#F7F1E3` | the white of the print: carved lines, cloud, highlight, text on dark |
| Skin | `#F2D0B1` (`SKIN` from `cast.js`) | faces and hands |
| Hair | from `CAST[id].hair` (Audrey `#E2BD5F`) | |
| Linoleum | dark `#2A5E5A`, cut `#CFE5DD` | the Print Shop block |

Text on dark is Paper; text on light plates is Night ink. Minimum contrast of any text on its plate is 7:1.

**Sky bands by hour** (seven flat bands from the top, boundaries at 0, .14, .30, .46, .62, .78, .90, 1 of the sky height):

| Hour | Bands (top to horizon) | Sun or moon | Far / mid / near land | Grass light |
|---|---|---|---|---|
| dawn | `#1B2260 #2B3178 #2B7C9A #7FCBBB #F2D58A #F2A04A #E4682C` | sun half risen, `#F2C85B`, rays `#F7F1E3` | `#5B6FB0 / #3B4A8C / #1B2260` | `#4FA39A` |
| morning | `#2A5BA6 #3C87C0 #6CB8D0 #A8DDD6 #E6F0D2 #F6E3A6 #F2C85B` | sun high left | `#7FA6C8 / #4F86A8 / #2B5E6E` | `#8CCDB0` |
| noon | `#0E6F73 #19A9A3 #3FBFB5 #7FD3C6 #BDE8D8 #F2EBC0 #F6DE8C` | white-hot sun `#FFF4C8` ringed gold | `#D9A038 / #C9822E / #A5521F` | `#DDA03A` |
| golden | `#232A70 #4B3F8A #8A4E7A #D2693A #EC7A2C #F2A93B #F6D064` | low sun, `#F2C85B` | `#8A4E7A / #C9531C / #7A2C14` | `#F2A93B` |
| dusk | `#0E1030 #1B1F5C #3A2D7A #8A3E6E #C9531C #EC7A2C #F2C85B` | sun just set, a glow arc | `#3A2D7A / #231E5C / #0E1030` | `#8D3414` |
| night | `#07091F #0B0D2B #101544 #161C5A #1B2260 #232A70 #2B3178` | stars `#F7F1E3`/`#F2C85B`, thin moon `#F7F1E3` when shown | `#161C5A / #0E1340 / #07091F` | `#232A70` |

Seasons change the grass and trees only (5.1). The tray plank is Rust `#8D3414` with an Ochre `#DDA03A` carved border and a chapter stripe along its top edge: ch1 turquoise, ch2 ochre, ch3 ember, ch4 mint, ch5 bluebonnet. The work ground is the hour's **near** colour (table above) so pieces (Ochre, Orange, Paper, with Night ink keylines and hard shadows) always stand out; at noon the near colour `#A5521F` is darkened to `#7A3A16` on puzzle screens.

### 6.3 Fonts (exact packages and files)

Two families, both OFL, Latin subset only, from `npm pack` in a temporary folder (never added as dependencies):
- **Rye** (display: title, chapter names, big numerals): `@fontsource/rye@5.3.1`, file `files/rye-latin-400-normal.woff2` (41 kB) -> `public/fonts/rye-latin-400-normal.woff2`; licence text `package/LICENSE` -> `public/fonts/OFL-Rye.txt`.
- **Andika** (everything read: lines, labels, numbers): `@fontsource/andika@5.3.1`, files `files/andika-latin-400-normal.woff2` (19 kB) and `files/andika-latin-700-normal.woff2` (19 kB) -> `public/fonts/`; licence -> `public/fonts/OFL-Andika.txt`.

Delete `public/fonts/fredoka-700.woff2` and `public/fonts/OFL.txt` (the Fredoka licence), and every `Fredoka` reference. `src/style.css` declares three `@font-face` rules (`font-display: swap`, `font-weight` 400 and 700 for Andika, 400 for Rye). Stacks: `--display: Rye, "Rockwell", Georgia, serif; --text: Andika, "Avenir Next", system-ui, sans-serif;`.
`public/sw.js` `REQUIRED` lists exactly `'/fonts/rye-latin-400-normal.woff2', '/fonts/andika-latin-400-normal.woff2', '/fonts/andika-latin-700-normal.woff2'` in place of the Fredoka line; the gate fails if any REQUIRED path is not in `dist`.
`mount` waits for `Promise.race([document.fonts.load('26px Andika'), document.fonts.load('40px Rye'), 1500 ms])` before its first layout and lays out again on `document.fonts.onloadingdone`, so a late font cannot change the settled layout.

### 6.4 Rendering technique (concrete recipes)

Everything is code-drawn with Canvas 2D and CSS; no images, no external requests. One module, `art/ink.js`, is the print engine; every scene, sprite and icon uses it.

**Plates.** A print is built from plates. Each plate is a layer drawn in one flat ink on its own transparent canvas, then composited onto the print canvas:
1. The shapes of the plate are filled solid (edges go through `wobble`).
2. **Carving**: gouge marks are drawn with `globalCompositeOperation = 'destination-out'`, so they erase the plate and whatever is underneath (an earlier plate or the paper) shows through. This is how a real linocut works.
3. **Ink break-up**: a `speckle` pass punches `area x 0.00045` tiny holes (radius 0.5 to 1.8 px, 8-vertex polygons) with `destination-out`, and a 256x256 tile of alpha noise (0.90 to 1.0) is multiplied in with `destination-in`, so no big area is perfectly flat.
4. The plate canvas is drawn onto the print at its **registration offset** `REG[i]` (CSS px at 1024 width, scaled with the stage): `[[0,0],[-1.6,0.9],[1.2,-1.1],[-0.8,-1.4],[1.5,1.2],[0.6,1.6]]`. Dark plates use `source-over`; translucent light plates (mist, light shadow, overprints) use `multiply`, which gives the overprint colours (ochre over turquoise reads sage).
5. Last: a paper grain (a 512x512 tile of fibre noise, `#F7F1E3` flecks at 6% alpha) with `soft-light`, then the 8% paper vignette. The paper itself `#F7F1E3` is the canvas background before plate 1.

**Functions of `art/ink.js` (all take a seed, nothing uses `Math.random`).** `rng(seed)` (mulberry32); `noise(seed)` returning `f(x,y)` 2D value noise with smoothstep; `wobble(points, {amp, step, seed})` returning a `Path2D` whose vertices are displaced perpendicular to the edge by noise, with `amp` 1.4 px for fine shapes and 3.2 px for large ones and `step` 14 px; `blob(ctx,cx,cy,rx,ry,{seed,n:14,amp:.06})` an irregular ellipse; `gouge(ctx,x,y,len,angle,w,{seed,bend:.08})` a **tapered wedge**: a rounded tip (radius .5w) growing to width `w` at 35% of the length and tapering to .25w, bent by `bend x len`; `hatch(ctx,poly,{angle,gap,w,seed})` rows of gouges clipped to a polygon; `ring(ctx,x,y,r,w,seed)` a carved circle line; `speckle`, `paperGrain`, `plate`, and `sprite(key, w, h, drawFn)` which renders a small print once into a canvas cached by key and DPR.
`Print(w,h,{dpr,seed})` returns `{ plate(color, mode, drawFn), carve(drawFn), finish() -> canvas }`.

**Where each thing is built.** Scene backgrounds are built once per `(scene, hour, season, size class)` into one canvas (dpr capped at 2, at most 2048 px wide), in at most 3 slices across frames while the plate wipe plays. Slices run on `requestIdleCallback` where it exists (Safari before 17 lacks it, so test `typeof requestIdleCallback === 'function'`); otherwise a `MessageChannel` task loop with an 8 ms budget per slice; both are covered by `test/ink.test.js` with an injected scheduler. Characters, animals, pieces and icons are **sprites** (small canvases from `sprite`) and move with `transform: translate3d`. Only transform and opacity animate. No SVG filter, no `backdrop-filter`.
**Static scene layers (back to front)**: `sky` (bands, sun, rays, clouds), `far` (mesas), `mid` (hills, trees, structures), `fg` (foreground ground and plants), then characters and the job's board props, then `over` (grass tufts and plants that overlap the back edge of the work ground, so the ground sits inside the picture). `sky`, `mid`, `fg` and `over` are separate canvases so that they can drift or sway (6.7).

**Recipes.**
- *Sky.* Seven bands from the hour table, each band's lower edge is a `wobble` line (amp 4 px). Cut the **rays** from the band plates: 36 wedges around the sun, alternating lengths 0.22H and 0.36H, each 0.022 rad wide, cut with `destination-out` so the paper-coloured gold shows; a **ring** at 1.35 x the sun radius, 6 px wide. Sun disc: a gold plate with a ring cut at 0.72 radius. Night: stars are 8-pointed carved stars (a plate of tiny four-point crosses, plus bigger Gold ones), 90 for a full sky, and the Milky Way is a 0.10H wide ochre speckle band at 25% (dots only, no gradient).
- *Clouds.* A Paper plate of overlapping `blob`s (flat top, domed underside), a Mint or Indigo underside plate shifted (6, 8) px, and 5 curved concentric gouges along the top lobes (a bubbling edge). Cloud count and weight by weather (6.5).
- *Mesas and hills.* Silhouette plate; strata cut as horizontal gouges every 12 px at 60 to 90% of the width; a lighter plate along the sun-side edge (rim, 3 px).
- *Mesquite.* Black-ink trunk with forks (tapering polygons), canopy of 9 blobs (feathery: a ring of 24 short gouges around each blob's edge and three directions of hatch inside), ochre pods hanging as a few small marks.
- *Live oak.* A wide dark canopy of 5 large blobs, 40 hatch gouges, trunk with a twist; Spanish-moss-like hanging gouges are not used.
- *Prickly pear.* 5 to 9 oval pads (blob 40x30 to 60x44) in Teal with Sage overprint, 8 to 14 carved dots per pad (spines) and 2 to 3 orange-red fruits on the top pads.
- *Fence.* Posts are tapered rectangles with three thin grain gouges; rails are rectangles with five long thin gouges; both in Ochre over a Rust shadow plate shifted (3,4). Rails in a puzzle are sprites with notches (see 4.x): each foot is one notch, cut as a V gouge 6 px deep on the top edge, with the numeral in Andika 700 28 px.
- *Grass.* Foreground tufts: a fan of 5 gouges (length 34 to 60 px, angles -34 to 34 degrees), 140 tufts across the foreground band; mid-ground: 220 two-gouge ticks; far: dotted rows.
- *Water.* Turquoise plate with horizontal wavy gouges, 12 to 30 px long, in rows 14 px apart; reflection of the sun is a column of short paper gouges.
- *Bluebonnet.* A spike of 7 small Bluebonnet blobs, a Paper dot at each tip, two Sage leaves; fields are drawn as many spikes (400 across a foreground band).
- *Light.* One light direction per scene (from the sun side). Shadows are an Indigo `multiply` plate: each object's silhouette sheared along the ground by `(dx, dy)`, with length 2.2 x height at dawn, golden and dusk, 0.5 x at noon, 1.0 x otherwise. Rim light: a 1.6 px Gold gouge-line along the sun-side edge of figures and trunks. A halo around the sun is the ring and rays above.
- *Atmosphere.* Mist (dawn): four horizontal Mint `multiply` bands at 30% with ragged tops, plus 20 long thin Paper gouges on each. Heat (noon): three wavy Ochre gouge lines over the mesas that drift sideways 6 px/s. Dust: 12 Dust flecks drifting. Frost (winter): Paper six-point flecks on rails and grass, rails get a Paper top line. Norther: a wall of cloud, a Night ink plate with a ragged top edge across the northwest, a Gold gust line along its base, carved horizontal wind streaks moving left to right.
- *Text on art.* Always on a plate: Night ink at 94% with a 3 px Paper inner keyline and a 6 px hard Night shadow; text is Paper.

### 6.5 Scenes: composition for every screen

All fractions are of the stage (width x height). "Landscape" is 1024x768 and "portrait" 768x1024; the same fractions hold at the other sizes of each orientation. `groundTop` is the top edge of the work ground (3.1: 0.33H landscape, 0.30H portrait); on **puzzle screens** the scene is composed for it: the far land and horizon sit at `groundTop - 0.02H`, the sky is the 30 to 33% above it, characters stand on its back edge, plants of the `over` layer hang over it. On story, title, rest and ranch screens there is no work ground and the sky is large (46 to 64%).

**Title (`title`, dawn, mist).** Rectangles checked so that nothing overlaps what it must not (sun, faces, buttons).
*Landscape (1024x768):* horizon at y 0.64H (492); sky above it. **Sun** half risen on the horizon, centre (0.50W, 0.64H) = (512, 492), radius 0.11H = 84, 36 rays; its top is at y 408. **Gate**: two posts 40 px wide at x 154..194 and 830..870, from y 110 to y 676; a crossbar x 154..870, y 110..138; the **sign** hangs from it by two rope loops: a board x 212..812 (600 wide), y 160..390 (230 high), so its lower edge is **18 px above the sun**; lettered "TEXAS" / "GRIT" in Rye 112 px, Paper letters cut into a Rust board with an Ochre inner outline and a carved lone star between the lines. Far mesas at x 0..380 and 640..1024, y 0.58H..0.64H (they leave the sun clear); a mist band y 0.60H..0.66H; a big mesquite at the left (base (102, 645), 0.50H tall, top at y 261, behind the left post); foreground bluebonnet field y 0.80H..1.0H. **Characters:** Pickle at x 24..190, feet y 645, 230 tall (y 415..645); Audrey at x 860..990, feet y 645, 246 tall (y 399..645, 0.32H, idle, hat brim in rim light); Biscuit sitting between the posts at x 470..570, feet y 614, 77 tall. **Menu row** at y 656..752 (nothing stands in it: every figure's feet are above y 656): primary **Continue** (or **Begin**) 240x96 at x 190..430 and three secondary 88x84 buttons at x 442..530, 542..630, 642..730 for **New game**, **Free play** and **Ranch** (without a save: **Begin** 240x96 plus **Free play** and **Ranch**). At the top right, three 64 px buttons **Grown-ups**, **Voice**, **Sound** at x 816..1008, y 16..80 (a Voice or Sound label is 15 px Andika 700 under a 32 px icon). Home at (16,16).
*Portrait (768x1024):* horizon at 0.56H (573); **sun** centre (384, 573), radius 0.09H = 92, top y 481; posts x 88..128 and 640..680, y 150..922; crossbar x 88..680, y 150..178; **sign** board x 104..664 (560 wide), y 202..432, lower edge **49 px above the sun**; mesquite at the left, base y 860, 348 tall (top 512, clear of the board); Audrey x 513..623, feet y 819, 307 tall (0.30H); Pickle x 140..480, feet y 799, 266 tall; Biscuit x 60..160, feet y 819. **Menu**: row A, y 828..924: **Continue** (or **Begin**) 320x96 at x 224..544; row B, y 936..1020: three 200x84 buttons **New game**, **Free play**, **Ranch** at x 72..272, 284..484, 496..696 (the safe-area inset moves both rows up when the device has a home indicator). The three 64 px top-right buttons and Home as in landscape.
With a save, **Continue** has under its label a 17 px line with the chapter name ("Chapter 2: Bales for Bella"); the **New game** button asks first (2.8).

**`spring-pen` (ch 1, dawn, mist, weather: mist).** Sky 33% on puzzle screens (30% in portrait), 50% in story beats; sun at (0.72, horizon) half risen; mist bands over the pen; the live oak at the left (0.10, horizon+0.10) 0.36H; the pen and its three fence segments in the mid-ground; far mesa low; foreground: prickly pear cluster at the lower left, bluebonnet field with orange paintbrush, tufts in `over`. Audrey stands on the work ground's back edge at the left (3.1); Pearl stands at (0.84, groundTop) 0.12H looking through the gap; Biscuit lower left.
**`summer-yard` (ch 2, noon, heat).** Sky Teal to pale, white-hot sun at (0.30, 0.10) high, almost no shadow; far ochre mesas with heat lines; a dry ochre hay meadow; the hay shed frame at the right (0.82, horizon) and a mesquite at the left; foreground dry grass tufts, a horned lizard on a rock (0.90, 0.95, Notice target), the hens by the trough (0.12, 0.95); cicadas (a Notice target) on the mesquite trunk. Audrey on the work ground's back edge (3.1); the wagon (a side view, Dust and Rust, wheels with 8 spokes) at the right, behind the work ground's back edge. Heat shimmer lines drift.
**`fall-grove` (ch 3, golden hour, clear).** Low sun left at (0.18, horizon-0.02); long Indigo shadows to the right; an orange sky; a pecan grove (five trees, orange canopies, pecan nuts as Ochre dots on the ground), the creek in the mid-ground (Turquoise with sun glints), the boulder at the right on the creek bank (0.80,horizon+0.06) 0.14H, monarch butterflies (six, Ember and Night wings) drifting left to right at 12 px/s; foreground leaf litter (Ochre and Orange gouge marks). Mommy's porch with the chime at the far right on `rest` and `mid` beats.
**`winter-barn` (ch 4, morning, frost).** Cold clear morning: Mint-and-blue bands, a small pale sun at the left; Orion low in the western sky, which is the right side of this scene, fading in the dawn (three belt stars as three Paper stars in a row, Betelgeuse Ember, Rigel Mint); the barn walls (Rust boards with Night ink gaps, vertical grain gouges) at the right of the mid-ground, the loft door open; frost on everything (Paper flecks, the trough with a Paper ice sheet, a Notice target); a longhorn standing with a shaggy coat at the left (Notice target). Panel stripe Mint.
**`norther-pasture` (ch 5, dusk, norther).** Dusk bands; the sun just set; a Night ink wall of cloud across the whole northwest horizon (left of centre), ragged top, a Gold gust line; the pasture grass lying over to the right as carved streaks; the cenizo bush in the left foreground in bloom (Bluebonnet-violet blobs, Notice target), a windsock/vane pole at the right. Tension in the picture comes from the cloud wall and the streaks, never from darkness alone.
**`night-sky` (ch 5, night).** The sky is 80% of the stage; ground silhouettes (Deep night) with the gate posts, the mesquite, the barn roof ridge; the sky has 90 stars, the Milky Way as an ochre dot band, the Dipper and Polaris as in 4.2 (the stars are drawn at the real positions of section 4.2), (no constellation but the Dipper and Polaris is drawn: the scene faces north). Cold lantern light: a Gold half-circle glow at the lower left where Audrey stands (0.14, 0.94), 0.26H tall, holding a lantern.
**`calm-dusk` (ch 5, the next dusk).** After the norther the sky is clear: Dusk bands, a thin Paper moon at (0.74, 0.20), the pen with the broken windbreak line gone; the radio on a fence post (a small Rust box with a tuning dial).
**`spring-return` (epilogue, dawn, spring).** The first morning's pen composition, now with the fence, the barn in the mid-ground, the field of **bluebonnets** at the seed positions, the neighbours standing in the field (Bella, Hugh, Tristan, Olivia, Mia, Luke in a row at y 0.90, 0.30H tall, each in their own hair colour and clothes), Mommy and Daddy at the porch, Audrey front and centre (0.50,0.96) 0.34H; the gate sign with her brand.
**Rest scene (`rest`).** The ranch (5.1) at the chapter's hour and season; Audrey sits on the porch step at (0.92, 0.88) with Biscuit asleep against her (glad pose), the three picture choices as 84x96 carved buttons along the bottom: **Stay and look**, **Next chapter**, **Free play**, evenly spaced and equal in size and weight.
**Ranch (`ranch`).** 5.1 with its controls: sun arc across the top (y 0.07), season badges at the left edge, **Round** and **Notes** at the right, Home top left.
**Job board (`jobs`).** A full-bleed picture of the chapter's place with a **notice board** (a big plank sign, Rust with Ochre keyline, 62% of the width) at the centre carrying the job tiles in a row (landscape: up to four 150x180 tiles; portrait: two rows of two): each tile is a carved wood block with the job's **mark** at the top (the 18 marks, 6.7), its title in Andika 700 20 px (two lines allowed) and, if solved, the mark pressed in Orange ink with a carved check. The suggested next job has an Ochre ring that pulses slowly (2.4 s). The chapter title in Rye 56 px is cut into the top of the board.
**Notes (`notes`).** An open notebook, two Paper-and-Ochre pages with a Night ink binding; a pressed bluebonnet and a feather in the margin; text in Night ink; the table under it is the Rust plank.
**Grown-ups (`grownups`).** A Paper card (this one is allowed to be mostly paper: it is a printed leaflet) held by Audrey's hands at the bottom of the stage, a carved Night ink border, text 24 px Andika, a 64 px Close button; opened by pressing the 64 px Grown-ups button on the title for 600 ms (long-press) or by tap on a small corner button (both).
**Print shop (`print-shop`).** An interior in warm Ember-and-Teal: a window with a golden-hour sky on the left, a shelf of ink tins (Orange, Turquoise, Ochre, Indigo, Black) on the wall, a press at the right, a drying cord across the top with the saved prints hanging from Rust pegs; the carving bench in the foreground (Rust planks with grain gouges).
**Choice cards** are on `chime-porch` and `pulley-gate`: the place of the choice (the porch with the chime in pieces; the barn gate with Tristan, a calendar page marked Saturday) filling the stage with the two picture buttons set into the lower third.

**Portrait compositions (768x1024)** differ from the landscape ones above as follows (everything not listed keeps its fraction):

| Scene | Sky share | Sun, moon or star anchor | Changes |
|---|---|---|---|
| `spring-pen` | 30% on a puzzle screen, 48% in a story beat | sun half risen at (0.62, horizon), radius 0.07H | oak at (0.12, horizon+0.08) 0.30H; Audrey on the back edge of the work ground (3.1); Pearl (0.82, groundTop) 0.12H; the bluebonnet band is the near ground of the work area and the whole lower third in story beats |
| `summer-yard` | 30% / 46% | sun (0.28, 0.07), radius 0.05H | hay shed at the right (0.80, horizon); wagon at the right on the back edge of the work ground; lizard, hens and cicada trunk visible in story beats at (0.84,0.88), (0.18,0.90), (0.10,0.50) |
| `fall-grove` | 30% / 44% | low sun (0.16, horizon-0.02) | three pecan trees instead of five; the creek runs diagonally from mid-left to the lower right; boulder at (0.80, horizon+0.08) 0.12H; Mommy's porch appears only in `mid` beats, at the right |
| `winter-barn` | 30% / 46% | pale sun (0.18, horizon-0.02); Orion low in the west, right side (0.80, horizon-0.10), 0.12H tall | barn at the right (0.74), loft door facing the viewer; longhorn at the left (0.16, horizon+0.10) 0.18H; trough lower left |
| `norther-pasture` | 40% (story) | afterglow arc at the lower left | cloud wall spans the full width above the horizon, higher on the left (0.30H) than on the right (0.20H); cenizo bush lower left (0.18,0.90); vane pole right (0.84, 0.70) |
| `night-sky` | 78% (horizon at 0.86H) | Polaris 30 degrees up (282 px at 9.4 px per degree, so y = 0.86H - 282 px); Dipper placed by the real positions with `k` = 9.4 px/deg | gate posts silhouette at the left, barn ridge at the right, Audrey with the lantern at (0.16, 0.96) 0.24H |
| `calm-dusk` | 40% | thin moon (0.70, 0.18) | pen with the radio post at the right (0.86, horizon+0.10) |
| `spring-return` | 46% | sun half risen (0.50, horizon) | neighbours in two rows of three (y 0.84 and 0.92, each 0.20H tall), Audrey centre (0.50, 0.98) 0.30H, Mommy and Daddy at the porch left, the barn at the right |
| `ranch` and `rest` | 46% (horizon at 0.46H) | sun arc along the top (y 0.07) | pen at the left-centre, barn at the right, controls in a bottom row of four 84 px buttons and the season badges in a row under the arc |
| `jobs` | 40% | by the chapter's hour | the board 86% of the width, tiles in two rows of two |
| `print-shop` | n/a | window at the top | block 480 px at the top, tool row, ink and paper rows, Print centred, drying cord across the bottom third |

### 6.6 Characters and animals

Drawn as **puppets**: each is 8 to 12 sprites (parts) assembled in a group with pivots, posed by CSS transforms (rotation about the pivot, translate), so one set of art makes every state. Parts are printed with the same engine (Night ink keyline 2.6 px, two flat inks plus Skin or hair, a Rust or Indigo shadow plate offset (3,3), a few gouges for folds). Height is the figure's full height H; proportions below are fractions of H.

**Audrey** (a girl of five, about 0.26 of the stage height on puzzle screens, 0.32 on the title, 0.45 to 0.55 in talk scenes):
- Head: a round face 0.30H wide x 0.30H high (a big child's head), Skin plate with an Ember cheek patch each (0.05H circles at 35% alpha, a flat tone, not make-up), a short neck 0.03H, ears hidden by hair. **Face:** two round eyes (Night ink ovals 0.035H x 0.042H with a Paper highlight dot), short brow strokes, a small nose as a single curved gouge, a mouth as a smile arc 0.08H wide. No lashes, no lipstick. Eyes blink every 4.5 s (the eye part swaps to a flat line for 120 ms).
- Hair: golden blonde `#E2BD5F` with Dust shadow plate; a **ponytail** from the crown out the back, 0.34H long, a Turquoise tie, swinging (pivot at the tie, rotation 4 degrees at 2.6 s with a 0.6 s lag).
- Hat: wide-brim Ochre hat (brim 0.58H wide, crown 0.12H tall) with an Indigo band and one Paper stitch line; it can tilt (+/-6 degrees), push back, or come off in sorry.
- Clothes (practical, covering): a long-sleeved Burnt orange shirt with Paper snap-button dots and Rust cuffs, a Turquoise neckerchief, an Ochre canvas vest over the shirt, Indigo jeans with Dust stitching, Rust boots 0.09H tall, work gloves (Dust) when carrying or hauling.
- Parts and pivots: hat, hair back (ponytail), head (with face swap), neck-body (torso with vest and neckerchief), upper arm L/R (pivot shoulder), forearm+hand L/R (pivot elbow), legs (two, pivot hip), boots.
- States: **idle** (breathing: torso scale-y 1.0 to 1.012 over 3.2 s; ponytail sway; blink), **glad** (hat tilt 4 degrees, arms raised to 25 degrees, wide smile), **think** (head tilt 6 degrees, right hand to chin, eyes looking up-left, hat pushed back 8 degrees), **work** (leaning 8 degrees forward, both hands out, a small effort frown), **pull** (leaning back 12 degrees, hands gripping, feet planted), **carry** (a bale in both arms, head peeking over), **sorry** (head down 14 degrees, hat held at the chest, brows slanted up), **wave** (right arm 150 degrees, forearm waving 20 degrees at 1.4 s).
She is the same girl in every scene: golden ponytail, wide Ochre hat, orange shirt, Ochre vest, Indigo jeans.

**People** (each: idle, glad, **think** (head tilt 6 degrees, one hand to the chin, eyes up and to one side, the same pose as Audrey's with the person's own hat and hair), talk (mouth open/closed alternation while the line plays), and for Daddy and Tristan an extra work pose). All wear long sleeves or covering clothes, long trousers or knee-length skirts with leggings, boots; faces are natural children's faces (round eyes, no lashes, no make-up look).

| Person | Height vs Audrey | Hair (from `cast.js`) | Clothes | Extra |
|---|---|---|---|---|
| Daddy | 1.9x | `blond #D2AE58`, short | Turquoise chambray shirt, Rust vest, Indigo jeans | straw hat in Ochre, stubble as a gouged tone |
| Mommy | 1.8x | `lightBrown #A57C55`, long, a low braid | Orange work shirt, Indigo apron-skirt over leggings, Rust boots | Paper bandana in her hair |
| Bella | 1.15x | `chestnut #6E4128`, long, a ribbon | Turquoise jacket, Ochre skirt over Indigo leggings | a feed-sack apron |
| Hugh | 1.2x | `auburn #9C5230`, short | Rust plaid shirt (cross-hatch gouges), Indigo overalls | cap |
| Tristan | 1.25x | `sandy #C29A62`, short | Teal shirt, Dust leather vest, Indigo jeans | leather gloves, carries the pulley block |
| Olivia | 1.15x | `paleBlonde #EDCF85`, a bun | Mint scarf, Orange jacket, Indigo leggings and a knee-length Rust skirt | |
| Mia | 1.2x | `black #211B19`, long | Ochre jacket, Teal leggings, Rust boots | |
| Luke | 1.2x | `darkBrown #4A3224`, swept | Indigo hoodie-vest, Orange scarf | |

**Animals** (each idle, glad, worried (ears back, hunched), and a gait loop where they walk). Carved, with Night ink keylines and fur as short tick gouges following the form.

| Animal | Design | Special |
|---|---|---|
| **Biscuit** (red heeler pup, 0.10H) | Ember body with Dust speckles, one Paper blaze, big triangular ears (one up, one flopped), a tail that wags at 4 Hz | Help: stands, points his nose. The quiet wiggle. Sleeps in rest scenes (a curled disc, breathing). |
| **Pickle** (mule, 0.30H) | Dust-grey-brown body (use Dust with Indigo shadow), long ears (Rust inside), a pale Paper muzzle, a short upright mane, a Rust halter | swishes her tail, flicks an ear every 5 s |
| **Pearl** (goat, 0.16H) | Paper body with an Ochre patch on one flank, small curved horns, a beard, rectangular pupils drawn as flat bars (still a friendly look), a Turquoise collar with a bell | nibbles; head tilts when rails land |
| **Hens** (0.07H, three) | Orange, Rust and speckled (Paper dots) hens, Ochre beaks, red combs in Ember | peck; flutter when in the wind |
| **Button** (longhorn calf, 0.18H) | Rust and Paper patched calf, short curved horns with Ochre tips, long ears, big dark eyes | huddles (worried) at the creek; glad after |

### 6.7 Buttons, frames, plates, icons, marks

- **Button.** A carved block built from **three layers** so that nothing is clipped away: a `<button>` (transparent, holds focus and the 4 px Ochre `outline`, which is therefore never clipped), a `::before` **shadow layer** (the same polygon filled Night ink, offset `5px 6px`), and a `::after` **face layer**: `clip-path: polygon(6% 0, 94% 0, 100% 10%, 100% 90%, 94% 100%, 6% 100%, 0 90%, 0 10%)`, Ochre (primary) or Turquoise (secondary), a 4 px Night ink keyline (an inset polygon layer), a 3 px Paper inner keyline cut 5 px inside, and a **gouge** pattern on the face (three short wedges at the bottom left, different on each button class). `box-shadow` is not used on clipped layers. 84 px (primary) or 64 px (small) square; labels sit **under** the icon inside the button (icon 40 px, label Andika 700 17 px, Night ink), so the label never crosses the frame: the button's height is `iconSize + labelLines x 20 + 24`.
  Pressed: shadow collapses to `1px 1px 0` and the block moves 4 px (60 ms). Focus: the 4 px Ochre outline on the `<button>`, offset 3 px. Disabled never occurs (a control that cannot be used is not drawn).
  The primary Next/Continue button is Ochre and is 1.2x wider than the others, but equal choices (Resting Scene, New game question, choice cards) are the same size and the same colour.
- **Frames.** The stage has a **registration frame**: a 3 px Night ink keyline 10 px from the stage edge with printer's **registration marks** (a crosshair in a circle, 18 px) at the four corners and crop ticks at the midpoints of the edges; Home and the control cluster sit inside it. The tray plank has a 6 px Ochre carved border (a repeating notch pattern, 14 px period) and four rivet dots.
- **Plates (text).** Night ink at 94%, a 3 px Paper inner keyline 6 px in, a hard 6 px shadow; the left end carries a 12 px Ochre tab with the speaker's colour (Audrey Turquoise, Daddy Ochre, Mommy Ember, Bella Mint, Tristan Rust, Hugh Bluebonnet, Olivia Mint, Mia Turquoise, Luke Ember, Narrator Paper) and the speaker's name in 15 px Andika 700 when the speaker is a person.
- **Icons (40 px, linocut):** every icon is drawn as 2 flat inks with 2.5 px carved gaps (no outlines), by `art/icons.js` from a list of paths on a 40x40 grid. Icon list: home, help (paw), take-back (curved arrow), again (circle arrows), hear (speaker with 3 carved waves), next, back, turn-left, turn-right, pull (hand and rope), give (slip), try, jobs (board), notes (book), round (bucket), voice (speech wave), sound (bell), free-play (gouge), ranch (hat), grown-ups (two figures), rest (moon), done (check), plus the **supplies**: water bucket, hay, brush, shade cloth, blanket, milk bottle, corn scoop, straw.
- **Job marks (18):** each job has a 56 px stamp, pressed in Burnt orange when solved: first-rail (a rail with one notch), two-rails (two rails), two-gaps (two posts), ten-and-ones (a stack with a ten tag), tie-a-ten (twine knot), true-count (a slip with a check), seesaw (a plank on a triangle), boulder (a round rock and a plank), barrow (a wheelbarrow), chime (a bell with rods), up-and-over (a wheel on a hook), windlass (a crank), half-the-weight (two ropes), the-long-rope (a coil), windbreak (a bale with wind lines), polaris (a pointed star), find-button (a horn and a hoofprint), two-winds (two arrows over a bale).

### 6.8 Motion list, transitions, reduced motion

| Motion | Duration and curve |
|---|---|
| Piece lift | 120 ms ease-out, scale 1.07, shadow grows 0 to 6 px |
| Snap | 180 ms `cubic-bezier(.3,1.4,.5,1)` (6% overshoot) |
| Return | 260 ms ease-in-out |
| Tap-tap travel | 260 ms along a quadratic arc, apex 40 px |
| Seesaw, plank, rods | critically-damped spring, stiffness 90, damping 12; shows the settle |
| Rope pull | follows the finger 1:1; coils and wheels turn in proportion (`rope length / circumference`) |
| Done mark press | 60 ms squash, 140 ms recover; tray plank border lights 600 ms |
| New ranch thing | 700 ms: opacity 0 to 1 stepped in 5 frames (printed, not faded), 6 px settle |
| **Scene change (plate wipe)** | a broad brayer (a 180 px wide Night ink roller) sweeps left to right in 700 ms with the next scene printed behind it; story beats inside a chapter change by a 300 ms crossfade |
| **Hour change** | the six sky bands change in 3 steps of 400 ms each (like three successive prints), not a smooth blend |
| Idle loops | Audrey breathing 3.2 s, ponytail 2.6 s, blink 4.5 s, clouds 4 and 9 px/s, grass sway +/-3 px at 3.2 s phase-shifted, stars twinkle (6 at a time, 2 s), butterflies 12 px/s, mist drifts 3 px/s |
| Choice and Notice rings | 2.4 s pulse, scale 1.0 to 1.06, opacity .6 to 1 |
| Biscuit wag | 4 Hz for 1.6 s |
| Talk lines | the plate's text appears whole at once (no typewriter), the speaker's mouth alternates every 140 ms while the line plays |

`prefers-reduced-motion: reduce`: no plate wipe (a 150 ms crossfade), no drifts or sways or twinkles, no stepped hour change (an instant change), pieces still move but without overshoot or arcs, ropes and planks move to their end positions in 200 ms; Biscuit's wag is replaced by his standing up. The game stays fully playable.
All loops pause when `document.hidden` (`visibilitychange` sets `data-paused` on the stage: CSS `animation-play-state: paused`, and the JS rAF loops stop). Target 60 fps on an iPad: at most 40 DOM nodes animate at once, all transform-only.

### 6.9 App icon, favicon and tile

`public/favicon.svg`, the icon source in `scripts/make-icons.mjs`, the generated PNGs (`icon-192`, `icon-512`, `icon-maskable-512`, `apple-touch-icon`), `meta.js` and the hub tile all show the same picture: a **round-cornered square of Night ink** with a big **burnt-orange sun** (circle at 50% 56%, radius 30%) cut with 12 Paper rays and a ring, a **Turquoise** hill band across the bottom third, a **black mesquite** silhouette at the left (trunk and a feathery canopy of 5 blobs) and a Gold **lone star** at the top right, all in the linocut style (wobbly edges, three gouges in the hill, a 2 px misregistration on the sun). The maskable icon keeps the art inside the central 80%. **No** Fredoka-style round dolls, no beige. The script must draw this (replace the old WALNUT/BIRCH constants).
`meta.js`: `{ id: 'texas-grit', name: 'Grit', tone: 'oak', icon: <160x150 SVG of the same picture, wide, with Audrey's hat and ponytail in front of the sun> }` (`tone` stays `'oak'`: the hub, restyled in its own repo, owns the tone names).
`manifest.webmanifest`: `name` "Texas Grit", `short_name` "Grit", `description` "A ranch year of measuring, lifting and finding the way, for one bright five-year-old.", `background_color` `#14173F`, `theme_color` `#14173F`. `index.html`: `<meta name="theme-color" content="#14173F">`, `html, body { background: #14173F; }`, description as above, title "Texas Grit". `README.md` rewritten: what the game is, the 5 chapters, the Print Shop, how to run, test and build, the voice credit.

---

## 7. Sound specification

All sound is synthesised with Web Audio through `withMix(audio, (ctx, dest, time) => {...})`; nothing is a file. Everything is quiet: the loudest effect peaks at -14 dBFS, the bed at -34 dBFS. Two switches, **Sound** (effects, beds, motifs) and **Voice** (speech), are independent and saved; the game is fully playable with both off.
A sound of the same id is skipped if it played less than 70 ms ago; at most 12 sources are alive; everything stops when the page is hidden. Silence is allowed.

**Key.** D Dorian pentatonic: D3 146.83, A3 220.00, B3 246.94, D4 293.66, E4 329.63, F#4 369.99, A4 440.00, B4 493.88, D5 587.33, E5 659.25, F#5 739.99, A5 880.00 Hz. The old G palette is replaced.

**Instruments.**
- **Twang** (the ranch's voice; motifs and success): sawtooth plus a square at -12 dB, detuned +4 cents, through a lowpass whose cutoff falls from 2400 to 900 Hz in 0.5 s; envelope 0 to 0.16 in 4 ms, exponential to 0.0001 at 1.1 s; an 8 ms noise click (bandpass 3 kHz, 0.05) at the start.
- **Wood tok:** a triangle sweeping 420 to 170 Hz in 70 ms (gain 0.22) plus 20 ms of bandpass noise at 1.8 kHz (0.08). Variants: *lift* 520 to 240 Hz, gain 0.12; *drop* 330 to 130 Hz, gain 0.26.
- **Chime bell** (charms, notes, the Mommy's-chime job): sine partials at 1, 2.76, 5.40 and 8.93 times the note, gains 1, .5, .25, .12, decays 1.8, 1.2, .7 and .4 s.
- **Thump** (the job mark pressed, the print press): sine 70 to 45 Hz in 140 ms (0.30) plus lowpass noise at 200 Hz for 90 ms.
- **Creak** (planks and levers, only while moving): sawtooth 80 Hz through a bandpass at 600 Hz Q 6, gain 0.05, pitch follows angular speed by +/-15%.
- **Click** (rope, pulley, counting): 2 ms of noise through a highpass at 2.5 kHz, gain 0.06; one click per 18 px of rope; counting ticks use a wood tok climbing the pentatonic scale.
- **Rustle** (twine, straw, hay, slip): bandpass noise 3.5 kHz Q 1, 120 ms, 0.05. **Snip:** a highpass noise burst at 4 kHz, 40 ms, plus a 2 kHz sine, 20 ms.
- **Gouge:** bandpass noise sliding 1.2 to 3.4 kHz with stroke speed, gain at most 0.05, only while the finger moves.
- **Animals** (at -22 dB): Biscuit's bark is a square sweep 520 to 380 Hz, 90 ms through a bandpass at 800 Hz; Pearl bleats with a sawtooth 300 to 240 Hz and a 12 Hz vibrato for 400 ms through a bandpass at 1.1 kHz; hens cluck as two 600 Hz triangle bursts of 40 ms; Pickle snorts (lowpass noise at 600 Hz, 140 ms); Button lows with a sine 130 to 110 Hz plus a 0.4 second harmonic, 500 ms, lowpass 500 Hz.

**Event map.**

| Event | Sound |
|---|---|
| Piece lifted / dropped on a target / dropped in free space | wood tok *lift* / snap (two toks 25 ms apart at 330 and 220 Hz plus a 90 Hz sine for 80 ms) / tok *drop* |
| Rail refused | the post's tok at 150 Hz, 60 ms, then silence |
| Twine tie / snip / slip digit placed | rustle, rising; snip; tok at the digit's pentatonic note |
| Plank tilting | creak; level: a chime bell on A4 and a soft click |
| Rod level (chime job) | chime bell on that rod's note (low D4, mid F#4, top A4); all three: the three together plus a twang D5 |
| Rope moving | clicks; the wheel turns: creak at 0.6 gain |
| Windlass crank | one click per 10 degrees plus a 90 Hz creak |
| Calm lamp lit (wind) | chime bell on A4, quiet |
| Star glow (Polaris) | a long bell on D5 with a 1.2 s shimmer (two detuned sines 3 Hz apart) |
| Job done | the thump of the job mark, then a twang arpeggio D4 F#4 A4 D5 (140 ms apart), the last with a chime bell |
| Chapter end | the chapter motif (below) on twang, then the rest scene's bed |
| Print: brayer / press / peel | rustle sweeping 0.4 s / thump / rustle falling 0.3 s |
| Button pressed | tok *drop*, quieter (gain 0.1) |

**Chapter motifs** (twang, 78 bpm, notes on the D Dorian pentatonic, played at each chapter's close; `beats` in quarter notes): ch1 `D4 F#4 A4 F#4 E4 D4 A3 D4` beats `1 1 1 1 1 1 1 2`; ch2 `A3 D4 E4 F#4 E4 D4 B3 D4` beats `1 1 1 1 1 1 1 2`; ch3 `F#4 E4 D4 A3 D4 F#4 A4 F#4` beats `1 1 1 1 1 1 1 2`; ch4 `D5 A4 F#4 A4 D5 E5 D5 A4` beats `1 1 1 1 1 1 1 2`; ch5 `D4 A3 D4 F#4 A4 F#4 E4 D4` beats `1.5 .5 1 1 1 1 1 3`; **title call** `D4 A4 F#4 D4` beats `1 1 1 3`; **epilogue** the last four notes of each chapter motif in turn, then a strummed D (D3 A3 D4 F#4, twang, 60 ms apart).

**Beds** (looped noise buffers, 2.0 s, equal-power crossfaded, created once; all stop with the Sound switch):

| Bed | Where | Recipe |
|---|---|---|
| Wind | every scene | pink noise, bandpass 400 Hz Q 0.8, centre swept +/-120 Hz by a 0.07 Hz LFO, gain 0.04; the norther scene gain 0.12 with 6 gusts (envelope bursts 1.5 s) |
| Birds | dawn scenes | three chirps (sine 2.6 to 3.4 kHz glide, 120 ms, 0.03) every 6 to 11 s at random |
| Cicadas | summer | noise bandpass 5.2 kHz Q 8, amplitude-modulated at 70 Hz with a 0.3 Hz swell, gain 0.03 |
| Creek | fall | noise bandpass 900 Hz Q 0.5, gain 0.03 |
| Crickets | dusk and night | sine 4.3 kHz, 3 pulses at 6 Hz every 1.4 s, three voices detuned, gain 0.02 |
| Porch chime | scenes that show the chime | bells D5, F#5, A5 at random, one every 5 to 9 s, 0.03 |

**Voice and ducking.** When the voice speaks, the bed ramps to 35% in 200 ms and returns 600 ms after the line. A line the voice is still saying is cut off by a newer line or by leaving the screen (`voice.cancel()`). Feedback lines (2.6) are spoken at most once every 20 s.
Credit: the Grown-ups note prints `VOICE_CREDIT` from `src/sound.js`.

---

## 8. Save schema and migration

Storage key stays **`sparkle-texas-grit`**, declared once as a string literal in `save.js` (the gate reads every `'sparkle-...'` literal in `src/games/texas-grit/` and writes broken payloads into it; **this must be the only such literal in the folder**, so no other key: everything, free play included, lives in this one payload). Storage may throw on read and on write: every access is in try/catch and the game plays without saving.

```js
{
  v: 3,
  from: 0 | 1 | 2,                 // which version this was migrated from (0 = none)
  chapter: 1..6,                    // highest chapter reached (6 = the epilogue)
  at: { screen, chapter, beat, line, job }, // where she is, see below
  done: ['first-rail', ...],        // job ids, in the order solved, unique, known ids only
  board: { id, pieces } | null,     // the job in progress and its pieces
  seen: { notice: ['1.08', ...], mid: ['2.10', ...] }, // Notice lines tapped, mid beats seen
  choices: { chime: null | 'told' | 'silent', pulley: null | 'asked' | 'silent', slip: null | 'true' | 'wrong-first' },
  seeds: [[x, y], ...],             // up to 14, 0..1, rounded to 0.01
  brand: { letter: 'A', mod: 'rocking' },     // default Rocking A
  prints: [{ id, bits, ink, paper }, ...],    // up to 24
  block: 'base64' | null,           // the Print Shop block in progress (48x48 bits)
  settings: { voice: true, sound: true },
  view: { hour: 0..5, season: 'spring'|'summer'|'fall'|'winter' } // ranch viewing prefs
}
```
`at.screen` is one of `talk`, `notice`, `jobs`, `puzzle`, `choice`, `scatter`, `rest`, `epilogue`; `beat` is `open`, `mid`, `close` or the id of a mid group; `line` is the index into that beat's lines; `job` the id when `puzzle`. After a reload, **Continue** returns to `at`.
`hasSave` is `done.length > 0 || chapter > 1 || at.screen !== 'talk' || at.line > 0` (anything but a fresh file); otherwise the title offers **Begin**.
`prints[i].bits` is the 48x48 block as 288 bytes of base64 (row-major, 1 = ink); `ink` 0-4 and `paper` 0-2 index the lists in 5.4. `block` is the same encoding.

**`board.pieces` per kind** (every field is re-validated against the job's setup; anything unknown is dropped):

| Kind | `pieces` |
|---|---|
| rails | `{ placed: [[3,4], []] }` (rail lengths placed in each gap, in order) |
| bales | `{ tens, ones, loaded: ['t','t','o'] }` (what is left in the barn, and the wagon in order) |
| recount | `{ stacks: [10,10,8,10,9,10], loose, board: n, slip: [5,9], given: false }` (`null` for an empty digit) |
| seesaw | `{ bales: { "4": 3, "2": 2 } }` (count per notch) |
| lift | `{ fulcrum: 2, units: [8,8,7] }` |
| barrow | `{ slots: { slab: 1, pecans: 2, bale: null } }` |
| chime | `{ hung: { "top.right": 6, "mid.left": 3 }, pivots: { top: 3, mid: 3, low: 4 } }` |
| hoist | `{ wheel: 2, up: ['bale-a'] }` |
| windlass | `{ drum: 1, crank: 4, lifted: 0.0 }` |
| tackle | `{ top: 2, bottom: 2, rise: 0.0, used: 0 }` |
| wind | `{ bales: [[1,0],[4,1]] }` |
| sky | `{ sky: 0, head: 'merak', tailAngle: 143.2, solved: [0] }` |
| trail | `{ turns: 3, tapped: [[1,3]] }` |

**Sanitizing.** `parseSave(raw)`: not a string, empty, or invalid JSON gives a fresh state; `sanitize(obj)`: not a plain object gives fresh; `v === 3` uses `sanitizeV3`; `v === 2` and `v === 1` use the migrators; anything else (including `v: 99`, a missing `v`, or `chapter: 'zz'`) gives fresh. `sanitizeV3` clamps every number (`whole`), drops unknown ids, rebuilds `at` to the nearest valid place (a `puzzle` at with a missing or done board becomes `jobs`), caps arrays (`seeds` 14, `prints` 24, `done` 18), re-validates `board.pieces` through the kind's `sanitizePieces(setup, pieces)` and never throws. The gate's payloads `{"v":99,"x":[1,` and `{"v":2,"chapter":"zz","done":7,"progress":null}` must both load without error and show a working title.

**Migration from v1 and v2 (the current key).** The old payload counted finished mornings (`done` is an object keyed by morning id; v1 had `done.fence`, `done.norther`, `done.market`). Count the finished mornings per season (spring: fence, norther, market, seeds, well, kid; summer: windmill, tank, barn, hay, storm, market2; fall: dog, pecans, pumpkins, bridge, hive, fair; winter: firewood, freeze, bench, run, ducks, year), `m` in 0..6, and give credit:

| Season | Chapter | Jobs credited (in order) |
|---|---|---|
| spring | 1 | `floor(m x 3 / 6)` of 3 |
| summer | 2 | `floor(m x 3 / 6)` of 3 |
| fall | 3 | `floor(m x 4 / 6)` of 4 |
| winter | 4 | `floor(m x 4 / 6)` of 4 |

Chapter 5 and the epilogue are new and never credited. `chapter` is the first chapter with an uncredited job; `at` is `jobs` of that chapter if some jobs were credited in it, else its opening (`talk`, `open`, line 0). For a chapter credited in full, add its Notice lines and mid beats to `seen`, set `choices` to `null` (the story is told as if she chose well: no consequence), and if chapter 3 is credited in full, set `seeds` to 8 fixed spots across the pasture `[[.18,.55],[.30,.62],[.44,.58],[.56,.66],[.68,.60],[.78,.70],[.36,.74],[.60,.78]]`. `from` = 1 or 2. Everything else in the old payload (resources, buildings, badges, stats, free state) is dropped. A migrated file shows one extra opening line on Continue, **M.01** N "Welcome back. The ranch has a new story."
A non-object `done` (the gate sends `7`) counts as no mornings and gives a fresh title.

---

## 9. Module plan, tests, the play script

### 9.1 Files

```
index.html, public/{manifest.webmanifest, favicon.svg, sw.js, fonts/*, icons/*}
src/main.js                      whenStyled(() => mount(root, { audio, onHome })) [required start guard]
src/ready.js                     copy of sparkle-studio/shared/ready.js        (test/ready.test.js copied too)
src/style.css                    fonts, tokens, base, buttons, plates, frames
src/games/texas-grit/
  meta.js                        hub tile (6.9)
  game.js                        mount(): creates stage, store, router; exposes window.__sparkleTest
  store.js                       state, actions, save debounce (immediate on action), subscribe
  save.js                        SAVE_KEY literal, sanitize/migrate/serialize (section 8)
  flow.js                        screen router: title, talk, notice, choice, jobs, puzzle, scatter, rest, ranch, notes, print, grownups, confirm, pause
  story.js                       chapters, beats, every line of section 2.4 with speaker codes; template fill ({brand}, {name}, {slip})
  speech.js                      createVoice adapter: RESPELL, CAST_LINES, partsOf, speakLine, cancel, feedback throttle (20 s)
  data/puzzles.js                = docs/puzzle-data.mjs, unchanged
  data/needs.js                  Evening Round table (2.7) and supplies
  data/facts.js                  Notice facts (ids 1.08..5.04) and ranch-note ordering
  data/sky.js                    star table (RA, Dec), projection, the two skies (4.2)
  rules/index.js                 kind -> { init, apply, isSolved, nextMoves, sanitizePieces, hudState }
  rules/{rails,bales,recount,seesaw,lift,barrow,chime,hoist,windlass,tackle,wind,sky,trail}.js   pure, no DOM
  ui/layout.js                   layout(w,h) rectangles (3.1); ResizeObserver wiring
  ui/stage.js                    stage, layers, work ground, tray plank, plate wipe, visibility pause
  ui/pointer.js                  drag + tap-tap + keyboard engine, snapping, ghost, spring
  ui/hud.js                      Home, plate, cluster (Help, Take back, Again, Hear, Next), Biscuit
  ui/plate.js                    text plates, speaker tabs, Hear
  ui/boards/{rails,bales,...}.js one view per kind: draws sprites, binds the pointer engine, reads rules
  ui/ranch.js, notes.js, jobs.js, title.js, talk.js, choice.js, scatter.js, grownups.js, pause.js
  print/printshop.js, print/brand.js, print/bits.js   carving, printing, brand names, base64 bits
  art/ink.js                     the print engine (6.4)
  art/scenes/{title,spring-pen,summer-yard,fall-grove,winter-barn,norther-pasture,night-sky,calm-dusk,spring-return,ranch,print-shop,notes,jobs}.js
  art/{people,animals,pieces,icons,marks,frames}.js
  sound/soundscape.js            instruments, event map, beds, motifs (7)
  testhook.js                    window.__sparkleTest (9.6)
scripts/{make-icons.mjs, play.mjs, stamp-sw.mjs}
test/ ...                        (9.5)
```
Delete: `src/games/texas-grit/{model,mornings,paint,scene,art,layout,toys,sheets,badges,bed,wagon,lines,people,soundscape,game,speech,meta,save}.js` as they are replaced, `src/kit/wood.js`, `src/kit/physics.js`, `matter-js` from `package.json`, `public/fonts/fredoka-700.woff2`, `public/fonts/OFL.txt`. **Keep**: `src/press.js`, `src/kit/touch.js`, `src/kit/motion.js`, everything under `src/voice/`, `src/audio.js`, `src/sound.js`, `src/gesture.js`, `src/guards.js`, `src/pwa.js`, `public/voice/**`, `vercel.json`.
`src/voice/speakers.js` already has the `texas-grit` narrator entry (F3, speed .78) and all cast voices: change nothing there.
JS size budget: under about 900 kB without compression (the old bundle is about 440 kB; the print engine and scenes add about 150 kB; no runtime dependency remains).

### 9.2 Start guard and layout timing

Copy `sparkle-studio/shared/ready.js` to `src/ready.js` and `shared/ready.test.js` to `test/ready.test.js`. `src/main.js` becomes: imports, then `whenStyled(() => mount(root, { audio, onHome }));` (everything else as it is now: `installVoiceInput`, `installGuards`, `registerServiceWorker`, the Home callback to the hub URL).
`mount` (a) waits for fonts (6.3), (b) measures the stage, (c) builds the first scene, and (d) re-runs `layout()` from a `ResizeObserver` on the stage element (not only `window.resize`) and when fonts finish loading. All geometry is computed from `layout()`, never from a once-read `innerWidth`.

### 9.3 Flow (screens and the only ways between them)

`title` -> Begin or New game (-> `confirm` if a save exists -> fresh) -> `talk` chapter 1 open -> `notice` -> `talk` -> `jobs` -> `puzzle` <-> `jobs` -> (the chapter's last job) `talk` close -> `rest`.
`rest` -> **Stay and look** (`ranch`, Back returns to `rest`) | **Next chapter** (`talk` open of chapter n+1; chapter 3's close includes `scatter`; chapter 5's Next is Spring again: `epilogue`) | **Free play** (`print`, Back returns to `rest`). After the third chapter finished in one sitting, `pause` appears once before `rest`'s buttons.
`choice` is a beat inside chapter 3 (before the chime) and chapter 4 (before her third job). `title` also has **Free play** (`print`), **Ranch** (`ranch`, Back to title) and **Grown-ups** (`grownups`).
Every screen has Home (to the hub) in the same corner, except `title`, where Home is also present. Back is always one step and never loses work (the save is already written).
Every screen's `at` is saved, so a reload comes back to it.

### 9.4 Layout checks (`test/layout.test.js` plus the play script)

Viewports: 1024x768, 768x1024, 1366x1024, 744x1133, 390x844. For each, and for every screen the play script reaches (title, talk, notice, jobs, one job of each kind, rest, ranch, notes, print, grownups): every `button` and `[role=button]` is at least 64x64 (84 for primary), no rectangle goes outside the viewport minus safe area, the text plate does not overlap Home or the cluster, no label overflows its button (`scrollWidth <= clientWidth` of the label and the label box inside the button rect), the **longest line of the game** (the longest of all `story.js` lines, and the longest job line) set in the plate fits in two lines at 26 px, and `document.scrollingElement.scrollHeight <= innerHeight`. The pure part (`layout(w,h)` rectangles, no overlaps, minimum sizes) runs in `node --test`; the DOM part runs inside `scripts/play.mjs` at each gate viewport (the gate already warns about small targets and off-screen ones).

### 9.5 Test plan (`npm test`, `node --test`)

| Test file | What it proves |
|---|---|
| `test/puzzles.test.js` | runs the checks of `docs/puzzle-check.mjs` against `src/games/texas-grit/rules/*`: every job solvable, solution counts equal the table in 4.1 (chapter by chapter: 1,2,3 | 1,1,1 | 11,2,3,2 | 2,2,3,2 | 2,2,1,4; for `wind` the count is of the arrangements with the fewest bales, and `polaris` counts its two skies), the stored solution replays through `apply`, decoys fail |
| `test/rules-*.test.js` | per kind: `apply` rejects illegal moves (a long rail, a full wagon, a wheel off the hook), `isSolved` is false for each single move before the end, `nextMoves` from 200 random legal boards reaches `isSolved` within 60 moves, `sanitizePieces` drops junk |
| `test/lines.test.js` | every line of `story.js` and `data/puzzles.js`: at most 14 words (12 for story beats), no ellipsis, a speaker code that exists in `cast.js`, `{...}` fields all fillable, every RESPELL word present in some line, the Notice ids match section 2.4 |
| `test/save.test.js` | fresh state; v3 round trip; v1 and v2 migrations (sample payloads taken from the old game's saves, including one with `done.fence` only, one with 24 mornings done, one with `done: 7`); `{"v":99,"x":[1,`; `chapter: 'zz'`; storage that throws on `getItem`, `setItem`; `board` for a done job is dropped; the migration credit table; `SAVE_KEY` is the only `sparkle-` literal (greps the folder) |
| `test/layout.test.js` | `layout()` at the five viewports: rectangles inside, no overlaps, targets sizes |
| `test/ready.test.js` | copied from the studio |
| `test/sky.test.js` | the star projection, the five-gap cord lands within 3.4 degrees of Polaris and four or six do not, for both skies; handle direction; every Dipper star above the horizon |
| `test/trail.test.js` | the walk-until-blocked clue engine, the answer, rotation decoys, clue stops match landmarks |
| `test/print.test.js` | bits encode/decode round trip (random 48x48), carving brush cell sets, mirror on print, 208 brand names read right |
| `test/soundscape.test.js` | the 70 ms skip rule, the motif tables, the bed gains, no node leaks after `stop()` |
| `test/speech.test.js` | `partsOf`, `{brand}` and `{slip}` filling, number words 0 to 99 ("fifty-nine", "sixty-two"), RESPELL applied only to the voice |
| existing, kept | `voice-*.test.js`, `audio-session.test.js`, `press.test.js`, `kit-touch.test.js`, `kit-motion.test.js` |
| deleted with the code | `texas-grit-{art,mornings,sound,hints,bed,layout,voice,save}.test.js`, `texas-grit.test.js`, `kit-wood.test.js`, `kit-physics.test.js`; `texas-grit-cast.test.js` is kept only if it tests `src/cast.js` (otherwise rewritten for the new people) |

### 9.6 `window.__sparkleTest` and `scripts/play.mjs`

`window.__sparkleTest` is installed by `testhook.js` in every build. It reads and describes; it never changes how the game plays (it can press nothing; it only returns screen positions). All positions are **viewport CSS pixels of the centre** of the thing: `{ x, y, w, h }` or `null` if it is not on screen.

```js
window.__sparkleTest = {
  state()   // { screen, chapter, beat, line, puzzleId, solved, busy, done: [ids], hasSave, canContinue,
            //   selected: ref|null, pieces: <the board.pieces object>, hint: 0..3, voice, sound, lineText }
  button(name)  // 'begin'|'continue'|'new'|'confirm-new'|'keep'|'next'|'back'|'jobs-next'|'job-board'|'help'|'undo'|'again'|'hear'
                // |'pull'|'turn'|'give'|'turn-left'|'turn-right'|'done-scatter'|'stay'|'next-chapter'|'free'|'home'
                // |'job:<id>'|'choice:told'|'choice:silent'|'choice:asked'|'choice:keep'
  point(ref)    // refs of table 4.0, for example 'rail:4', 'gap:0', 'cell:1,0', 'star:merak', 'hook:2'
  next()        // gestures for the board as it is now, from the same nextMoves() Show me uses:
                // [{ kind:'drag'|'tap'|'press', from:ref, to:ref }]; [] when solved; the first element is the very next move
  solution()    // the stored solution as gestures (the order of the data file), for the job on screen
  scene()       // { hour, season, w, h, orientation, ground: {x,y,w,h}, groundTop } for layout checks
}
```
`busy` is true while any animation that blocks input runs (plate wipe, a done moment before the buttons appear, a piece in flight). Speech never blocks: no state waits on speech.

`scripts/play.mjs` exports `async function play({ page, shot, reload, assert, tap, drag, viewport, browser })` and returns `{ solved, continued, reset }` (`solved >= 2`, `continued` and `reset` true) as the gate requires. Real pointer input only (`tap` and `drag` from the gate). Outline, for each of the four gate cells (both orientations, Chrome and WebKit):
1. Wait for `screen === 'title'`, `hasSave === false`; shoot `title`; press `begin`.
2. `talkThrough(untilScreen)`: while the screen is `talk` or `notice`, press `next` (in a notice, tap each glowing target by `point('notice:<n>')` first) until `jobs`; shoot `jobs`.
3. Open `job:first-rail`; shoot `board`; loop `while (!(await state()).solved) { const g = (await ask('next'))[0]; perform(g) }` where `perform` uses `drag(point(from), point(to))` for `drag` (for the second job use two `tap`s: the tap-tap path), `tap(point(from))` for `tap`, and presses `button(name)` for `press`; wait for `!busy` between moves. Shoot `solved`.
4. Press `jobs-next`, solve `two-rails` with tap-tap. (Two jobs solved by pointer.)
5. Open `two-gaps`, perform the first two gestures of `next()`, shoot `half`; `reload()`; wait for `title`; assert `canContinue`; press `continue`; assert `puzzleId === 'two-gaps'` and `pieces` has the two rails; `continued = true`.
6. `reload()` again; read `state().done.length` from the title (the save), `solved = done.length` (it is at least 2); press `new`; assert `screen === 'confirm'`; press `confirm-new`; assert `hasSave === false` and `done.length === 0`; `reset = true`. Shoot `end`.
No step waits on speech, none uses `waitForTimeout` longer than 400 ms except the plate wipe (wait for `!busy`).
The play script is also used once by hand at 390x844 and 1366x1024.

### 9.7 Build order (commit as you go; each line below is at least one commit)

1. Tokens, fonts, `ready.js`, base CSS, the layout module and its test. 2. `save.js` v3 with migrations and tests. 3. `art/ink.js` with its tests, then `art/frames`, `buttons`, plates. 4. The title scene, then `title` flow and `confirm`. 5. `story.js` with all lines, `speech.js`, `talk` and `notice`. 6. The pointer engine (`ui/pointer.js`). 7. Rails: rules, board, the first three jobs, `jobs` board, the done moment. 8. People (Audrey first, every state a commit), Biscuit and the hint ladder. 9. Bales and recount. 10. Seesaw, lift, barrow, chime. 11. Hoist, windlass, tackle. 12. Wind, sky, trail. 13. The ranch scene and the Resting Scene; Evening Round; Notes. 14. Scatter and the epilogue. 15. Print Shop and brand. 16. Soundscape. 17. The test hook and `play.mjs`. 18. Icons, README, manifest, favicon. 19. Cleanup of the old code, tests and dependency. 20. Gate and layout audit at all five viewports, then at least four look-and-improve rounds on every scene (screenshot, look, redraw).
Each scene, character state, job, sound and review fix is its own commit with a message that says what changed for the player.

### 9.8 Gate notes and the repeated defects to check at the end

`npm run build && node sparkle-studio/qa/gate.mjs texas-grit`. I did **not** run the gate for this design step: `scripts/play.mjs` does not exist yet, so the gate cannot pass until step 17. Nothing in the gate is wrong for this design; it needs the `sparkle-` key literal, the service worker with every REQUIRED path present in `dist`, the COEP headers (unchanged) and `whenStyled`.
Check before finishing, from the bible's list: no label touches its frame (measure at every viewport), Audrey about a quarter of the height or more wherever the panel allows (0.26H on puzzle screens, 0.32 on the title, 0.45+ in talk), the same girl everywhere (golden ponytail), no ellipsis in any instruction, the longest line fits every holder, ordinary covering clothes on every child, faces natural, no emoji, no gradient, no beige base, no external request.

---

## 10. Build status and where the build differs from this design

Written by the engineer who built it. Read this first if you continue the work.

**Done and verified** (`npm test`, `npm run build`, `node sparkle-studio/qa/gate.mjs texas-grit`): title with Begin / Continue / New game (with its question), the story of five chapters and the epilogue with every line of section 2.4, Notice, the job board, all 18 jobs as 13 kinds with a board each (`ui/boards/`), the hint ladder with Biscuit, the done moment, choice cards, the soft pause, the Resting Scene, the Ranch (hours, seasons, Evening Round, tappable things), Ranch Notes, the Grown-ups note, seed scattering, the Print Shop with Brand, save version 3 with migration from versions 1 and 2, the synthesised sounds, icons, manifest, README, `window.__sparkleTest` and `scripts/play.mjs`. Every chapter has been played through with real pointer input by a script at 1024x768 (`drag` for most moves and tap-tap for every third move).

**Flaws found in the design, and what was done**
- *Audrey's size.* 3.1 says 0.19 H on puzzle screens, 6.6 and 9.8 say 0.26 H, and the Bible says about a quarter. On a puzzle screen the Home button and the instruction plate occupy the top 106 px, so she cannot be taller than `groundTop - 112` (141 px of 768, 0.18 H). `layout()` uses `min(0.26 H, groundTop - plate bottom - 6)`; she is 0.45 H in talk scenes and 0.26 to 0.42 H on rest, ranch and title.
- *Order of the two skies.* The data file lists rotation 180 first; the prose in 4.2 and the real sky say the Dipper starts low on the right (270) and climbs counter-clockwise to 180. The game shows 270 first (`SKY_ORDER` in `data/sky.js`); the checker does not depend on the order.
- *Find Button clue words.* The prose of 4.2 and the data file differ. The data file's `clues[].say` is what is shown.
- *Files.* The 13 rule modules are one file, `rules/index.js`; the 13 boards are grouped in `ui/boards/{rails,bales,levers,ropes,wind,sky,trail}.js`; the ranch things and rooms are in `art/ranch-scene.js`, `art/interiors.js` and `art/props.js`. Section 9.1 lists the finer split; nothing depends on it.
- *Rules refinements.* The seesaw is done after the plank has stayed level for one second (so a passing balance does not end it). Chapter 3's mid beat is played when Mommy's Chime is opened; chapter 4's choice appears when the third different job of the chapter is opened (stored as `o:<job>` marks in `seen.mid`). The sky job reshows the stars between its two skies after 2.6 seconds. The Resting Scene names the three equal buttons by `data-btn` (`stay`, `next-chapter`, `free`).
- *Ranch positions.* The table in 5.1 puts several things on top of each other (the well, the mesquite and the shed share one place). `THINGS` in `art/ranch-scene.js` re-places them so that every thing is a clear shape of its own; the table there is the truth.
- *Controls.* Labels are 15 px in the five-button cluster ("Take back" does not fit in 84 px at 17 px) and wrap to two lines at 64 px on phones. The title's three small buttons are 116 px wide, not 88, so "New game" and "Free play" never touch the frame.

**Also changed while building**
- Tied stacks can be cut loose again (drag a tied ten onto the loose bales in Tie a Ten), so over-tying is never a dead end and hints work from every board.
- A finished job always plays its story beat before the board, even after a reload; a finished chapter shows **Finish the chapter** on the board.
- The scene cache keeps two full-stage pictures; the rest are freed (an iPad at 2x stays far below its canvas memory).
- Scenes change with a printed brayer wipe (a crossfade with reduced motion); the Ranch's sun changes the hour in three printed steps.
- Beds (wind, norther gusts, birds, cicadas, creek, crickets, porch chime) follow the scene, stop with the Sound switch, and duck under the voice.
- Hold the title sign for 600 ms to open the Grown-ups note, or press its corner button.

**Known gaps**
- The RESPELL words are the ones of 2.9; they were not re-checked by synthesising and transcribing in this build.
- The Print Shop's press animation is a roller and a settling sheet (no separate peel).
- Pickle's head and the people share a small set of poses; people are front-facing figures with changing hair, clothes and poses (round 2 added builds and a quarter turn of the face, see section 12).

## 11. Round 1 review: what changed

- **Puzzle screens** are painted by `art/yard.js`: furrowed soil in a ring of stones, meadow and season things in the margins, shadows under Audrey and Biscuit. The scene geometry (horizon, yard) comes from `layout()` (`spec.L`). `layout()` reserves a left column (150 px landscape, 112 portrait) for Audrey, drawn at 0.26 H (landscape) or 0.2 H (portrait) on the foreground beside Biscuit (`L.pbis`); on a phone she is not drawn (no room), Biscuit sits in the ground corner. The cluster is right-aligned in portrait.
- **Done moment:** a small carved seal in the sky corner; after 2 s the two buttons (or Finish the chapter) replace the working buttons in their place, so the finished board stays visible.
- **Board labels** are never under 15 px on the glass (a MutationObserver raises them; board buttons are scaled up to 1.4x).
- **The True Count:** Bella names no number until every stack is opened or a full ten and no bale is loose (`recount.counted`); a right slip before that is refused ("count each stack first"). A stack or the loose bales dropped on a counting row count as the board (tap-tap works). The stored solution moves the loose bales explicitly in `rules.solution()` from the data order.
- **New game keeps her brand.** A pressed brand is pre-flipped so it reads left to right. The `'wrong-first'` slip choice is still set when a counted wrong slip is given.
- **Sky:** `skyFrame()` fits both skies inside the screen for the picture and the board. **Title:** phone gate and sign (`TITLE_GEOM.phone`).
- **Job board** is a notice post with one hanging sign per job (`ui/jobs.js`); sign pictures come from `markSprite(..., vignette)`.
- **Ranch:** contact shadows, a path, animals with body-sized hit boxes, supplies shelf above the buttons, spring bloom in the epilogue (`spec.bloom`).
- **Art:** carved spear rays, a form shadow with hatch (`formShade`) instead of the half-shade box, a cooler dawn with mist, more people poses (hips, gesture, reach, cheer, lean), mitten hands.
- **Known gaps at the end of round 1** (the block render, Audrey on phones, the Grown-ups card and the phone story box were fixed in round 2, section 12): the rack still has no "take down" for single prints, the listener leak count was not re-measured with Voice off, and the gate's reduced-motion cell plays only three chapter-1 jobs (gate, not editable here).

## 12. Round 2 review: what changed

Two critics reviewed the build after round 1. Every finding was reproduced first; none was skipped as wrong. This is what is true now.

**Logic and saves**
- *Tie a Ten survives a reload.* `bales.sanitize` keeps the stored `loaded` list and counts when they still add up to the same bales (tens x 10 + ones + loaded = the starting total); a mismatch falls back to the starting board. A test ties a ten, loads four tens and a one, and reloads.
- *Opening a job saves it.* `puzzleScreen` calls `persist()` once on mount, so Continue lands on the board; `sanitize` still turns a puzzle `at` with no board into the job board.
- *"I tried again" is earned.* A too-long rail refusal in chapter 1 marks `seen.mid: 'tl1'`. Without it the close plays 1.20, the new line 1.23 (A: "I counted the notches. Every rail fit.") and 1.22.
- *The Windlass* is now weight 12, strength 2, drums 1 to 3, cranks 2, 3, 4, 6: exactly one pair of twelve works (drum 1, crank 6; checked by `docs/puzzle-check.mjs` and a test). The board shows the real bucket weight and strength.
- *The True Count.* A short stack (8 or 9) stands visibly lower with a dashed gap above it. The twenty counting holes were hidden under the board plank (a layering bug, not a colour choice); they now stand above it.
- *The Chime.* Charms are scaled by weight and carry big pale pips on a navy strip.
- *The Boulder.* The bare numbers are a push gauge with the boulder painted on it as a mark to pass; the log waits beside the rock.

**The weakest screen and the weakest puzzle, raised again**
The weakest screen after the first pass was the Ranch Notes notebook (a bare second page, tiny pictures): it is now a titled notebook with the notes shared over both pages and 88 px carved pictures. The weakest puzzle was the Windlass (twelve combinations, trial and error won): one working pair now, and the Boulder's bare numbers became a gauge.

**Layout**
- *Phone (390x844).* `layout()` gives the plate the full width and makes the whole plate the Hear button (24 px, two or three rows); a 108 px strip above the buttons belongs to Audrey (100 px high) and Biscuit on every job; the ground sits above it. Talk scenes put the line above the Back and Next row.
- *Find Button.* The map takes the room under the plate, one big step card (with Back and Next) sits beside it in landscape and below it in portrait and on a phone, the turn buttons stand outside the map, Audrey is drawn in landscape, Biscuit is not drawn on a phone.

**Art**
- *Linocut depth.* Long level gouge cuts in every sky (light cuts in the dark bands, dark cuts in the pale ones), cuts that follow the land and grow with nearness in every ground, a heavy navy keyline along every ridge, and a pale second plate a hair off register beside the keyline of every figure.
- *People and animals.* Barrel bodies with rounded shoulders; Daddy wide and square (`bw 1.42`), Mommy in a long flared skirt, Bella and Hugh narrower; collars, fingers on the hands, three-tone cut hatch on the clothes; faces turn a quarter toward the speaker in talk scenes (`setLook`). Pickle has a haunch, a belly line, bent legs, hocks and a mane; Biscuit trots or sits.
- *A place for every job.* `art/settings.js` draws a framed vignette in the board's own units behind every board (pen, hay yard with a barn door, pecan grove with the barn's footing, porch with beam and lantern, barn timbers, well wall, dusk pasture). `SETTING_OF` maps each job (a test checks all of them). Board labels sit on navy plaques.
- *Ranch and Resting Scene.* Horizon at 0.4 H, barn and vane on the far line, a narrowing road with ruts (this replaced the orange blob), each job's mark larger and spread out, season drifts (bluebonnets, dry grass, leaves, frost), a carved brand sign, Audrey centre front above the buttons with Biscuit asleep at her feet. The plate is on the sky; the season buttons are in the bottom bar.
- *Print Shop.* A lamp-lit plank wall and bench, a lino block with a thick edge and smooth rounded cuts (`smoothMask` in `print/render.js`: the 48x48 cells are blurred and cut back at a threshold; prints use the same soft edge), wooden-handled gouges, ink pots on a shelf (they select the ink), a drying cord, a brayer, Audrey at the bench, and a plate that says "Drag on the block to carve. Then press Print." (spoken once per tab).
- *Polaris.* The Big Dipper is a pale ribbon with a dark edge; the black blocks behind Audrey are now a low fence and a windmill; star names are 18 px on navy plaques; the head and tail stamps are 72 px.
- *Title, openings, notes.* The sun is a full disc in the gap under the sign; the mule stands beside the left post; chapter 2 has no face-like haystack and the hens clear the text bar; chapter 4 puts the calf between the people; chapter 5 opens with Daddy and a lantern; the Grown-ups note is a printed notice with a banner and a picture for each section; the new-game question shows the gate and Audrey holding the old sign; Ranch Notes are shared over both pages.

**What the gate cannot see (not edited here)**
The gate's play covers chapter 1 at 1024x768 and 768x1024, and its reduced-motion cell plays only chapter 1. Throwaway scripts (kept in `sparkle-studio/qa/tmp/texas-grit`, not in this repo) did the rest: all 18 jobs solved by real pointer input at 768x1024 and at 390x844; all 18 solved with reduced motion at 1024x768; both branches of both choice cards (chime: told or silent; pulley: asked or keep) with a reload in the middle of each card and Continue landing on the card again; four jobs rotated 1024x768 to 768x1024 to 390x844 and back mid-play (pieces kept, no button off screen, no page error); and the Print Shop carved in WebKit. A per-chapter smoke at portrait and phone sizes belongs in the studio gate.

**Known gaps (honest)**
- People are still front-facing figures; the quarter-turn is done with the features and the cheeks, not with a drawn three-quarter head, and there are no seated poses.
- The Print Shop shows Audrey only in landscape.
- Multi-touch, a frame-rate measurement and the voice-off listener count were not measured.
- Find Button's cells are about 59 px on a tablet and 36 px on a phone: the 6 x 9 map must be seen whole, so 64 px cells do not fit a phone. The cells are transparent targets over a drawn map, not buttons.
- In the Print Shop, Print still sits under the block and More at the corner of the drying line.
- On a phone the Ranch screen is crowded (a barn cut by the edge of the picture, two rows of buttons).
- The RESPELL words were not re-synthesised.
