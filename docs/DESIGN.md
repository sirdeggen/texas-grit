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

I built `dist`, served it and played it at 1024x768 and 768x1024, and read `src/games/texas-grit/` (about 9,500 lines).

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

1. **Grit (chapter 1 onwards).** Pieces that do not fit are refused physically and she simply tries another. After the third job Audrey says "Some rails were too long. I tried again." and Daddy answers "That is how a fence gets built." That is the only time the idea is named.
2. **Keeping her word (chapter 2).** She promised Bella sixty bales. Only fifty-nine exist. The slip in her hand has two digit blocks. She may write 60 and hand it over: Bella counts aloud, says what she counts, and gives the slip back. Mending it, writing 59, is the way through, and Bella thanks her for it. Nothing is taken away either way.
3. **Telling the truth about a mistake (chapter 3).** She breaks Mommy's chime with a ball. A picture choice (Tell Mommy / Say nothing) decides which two to four lines play; both end at the same mending job. If she says nothing, Mommy asks, Audrey owns it, Mommy thanks her.
4. **Keeping a promise to a neighbour (chapter 4).** Tristan's pulley is due back on Saturday. A second picture choice (Ask Tristan for more time / Keep working, say nothing). Both end the same: Tristan lets her keep it two more days and thanks her for telling him.
5. **Owning a mistake and finishing the hard thing (chapter 5).** The calf is gone because the latch was loose. Audrey says so at once, plainly, and goes out into the cold night to put it right.

The choices save in the file (`choices.chime`, `choices.pulley`), so the ranch notes and the ending can mention them ("The chime she mended" always, never "the lie").

### 2.3 Structure of every chapter

`open` beats (illustrated, tap Next) -> optional **Notice** (three glowing things to tap, each says one true fact) -> the **job board** (all jobs of the chapter visible and open, a suggested first one glows softly; she chooses) -> each job has `intro`, then the work, then `done` -> `mid` beats (they play at a fixed moment, see each chapter) -> `close` beats -> the **Resting Scene**.
No chapter starts by itself. The Resting Scene is the ranch drawn at the chapter's hour, with equal-weight picture choices: **Stay and look** (the Ranch), **Next chapter**, **Free play**. After three chapters in one sitting (a counter in memory, not saved) a soft card appears once: it says the pause line (2.8) and offers **Rest** (title) and **Keep going**.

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
- **1.21** A "Some rails were too long. I tried again."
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
- **4.07** N "Water freezes at thirty-two degrees. Break the ice for the animals."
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

JOBLINES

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
| sky | a stick end is released on empty sky | "The stick points at empty sky." |
| sky | it is released on a wrong star | "That star is not the North Star." |
| trail | a cell with no hoofprints is touched | "No hoofprints here." |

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
| New game question (picture: her ranch beside a bare gate) | "Begin a new ranch? The old ranch will be erased." Buttons **Keep my ranch**, **New ranch** |
| Soft pause after three chapters | "That was a long day's work. The ranch will wait for you." Buttons **Rest**, **Keep going** |
| Job board | spoken "Pick a job." Each job carves its title; solved jobs show a carved brand mark |
| Hint 3 (Show me) | "Watch Biscuit. Then you try." |
| Resting Scene buttons | **Stay and look**, **Next chapter** (chapter 5: **Spring again**; after the epilogue: **Title**), **Free play** |
| Controls | icon plus word: **Home**, **Help**, **Take back**, **Again**, **Hear**, **Next** (Back and Next in talk scenes), **Try** only where a job needs one (Windlass, tackle, hoist pull, Give to Bella) |

### 2.9 Voice notes (additions to `RESPELL`)

Add, and check each by synthesising and transcribing before shipping (as the old file did): `cenizo: 'sen-ee-so'`, `windlass: 'wind lass'`, `fulcrum: 'full krum'`, `heeler: 'heel er'`, `Polaris: 'puh lair iss'`, `Orion: 'oh rye un'`, `cicadas: 'sih kay dahs'`, `mobile: 'mo beel'`, `chime: 'chime'` (unchanged), `bluebonnet: 'blue bonnet'`.
Keep the existing entries (`mesquite`, `pecan`, `pecans`, `hayloft`, `trough`, `almanac`) and drop `hatband`, `hearth`.
`CAST_LINES` is rebuilt from the speaker codes above: every line whose speaker is not N is a single part `{ text, who }`.
Lines with a `{name}` or `{brand}` are filled before they are given to the voice.

---

## 3. Core interaction

One verb runs the whole game: **pick up a real thing and put it where it belongs**, and the material answers. Nothing is submitted; a job ends when the thing itself is right.

### 3.1 The stage and the work panel

The game is one full-bleed stage (the printed scene) with a **work panel** laid on it: a flat printed plank in a deep ink (chapter colour, section 6.4) with a carved border, where the pieces live.
The scene shows through around the panel, so the place stays visible. Design space is 1024x768 (landscape) and 768x1024 (portrait); `layout(w,h)` scales and returns these rectangles, in CSS pixels, from the stage size (measured on a `ResizeObserver` of the stage, and after `whenStyled`):

| Part | Landscape (w >= h) | Portrait (h > w) |
|---|---|---|
| Home | 80x80 at (16,16) + safe-area; the same corner on every screen | same |
| Instruction plate | x 112 .. w-112, y 16, height 84..110 (2 lines of 26 px Andika 600), Hear is part of the plate (a 64x64 speaker at its right end) | x 112 .. w-16, y 16, same height |
| Work panel | (24, 120) to (w-24, h-136): 976x512 at 1024x768 | (24, 124) to (w-24, h-150): 720x750 at 768x1024 |
| Control cluster | bottom right, y = h-24-96: Help, Take back, Again (each 84x96 = 84 square button + 17 px label inside the plate), 12 px gaps; **Next** (84x96, appears only when a job is solved) at the left of the cluster | bottom, centred as a row |
| Biscuit | sits at the panel's lower-left corner outside the panel: (24, h-24-120), 150x120 | above the cluster at the left: (24, h-150-120) |
| Safe area | every rectangle is inset by `env(safe-area-inset-*)` | same |

At 1366x1024 the same rectangles scale; at 744x1133 portrait the panel is taller, not wider; at 390x844 (phone portrait) the instruction plate drops to 22 px with the Hear button under it, the control cluster becomes a 4-across row of 72 px buttons, and the panel is 366x560.
Every control is at least 64 px (84 px for Next, Try, Pull, Turn, Give, Begin, Continue). No page scrolls. A job lays out in the panel's **work space**, a coordinate box 1000 wide by a height set by the kind (section 4.0), scaled to fit inside the panel with 16 px margins, so a job composes the same way at every size.

### 3.2 Pointer model (drag and tap-tap)

Everything uses Pointer Events with `touch-action: none` on the panel; ignore a second finger that lands while a piece is held (it may press a control). Use `src/press.js` for buttons.

- **Drag.** `pointerdown` on a piece within its 12 px slop **lifts** it: scale 1.07, a hard 6 px print shadow appears, a soft "tok" plays, the piece's former place shows a faint ghost outline. The piece follows the finger with a short spring (stiffness 220, damping 22) so it trails by about one frame. While held, every legal target glows a thin turquoise outline; the nearest legal target within **48 px** (design space, scaled) brightens and shows where the piece will sit.
- **Drop.** On release near a legal target the piece snaps with a 180 ms ease and 6% overshoot and plays the target's sound. Released anywhere else (no target within snap), the piece **stays where it was let go** if the spot is inside the panel and free space (it is a tray), otherwise it slides back (260 ms). Nothing is ever refused with a sound of failure: an illegal drop shows the material's own answer (3.4) and the piece returns.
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
| wind | Carved wind streamlines run across the panel and stop at a bale. Behind a bale (two cells) the streamlines are gone and a hatch pattern shows calm. An animal in the wind hunches and its fur, feathers or hat brim flutter. Each animal has one **lamp per wind**, lit when calm. |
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

1. Pieces settle; the panel's carved border lights up in ochre for 600 ms. 2. A **job mark** (a small linocut brand: a different simple mark for each of the 18 jobs, drawn in `art/marks.js`) is pressed onto the panel with a thump and a print-press sound (60 ms squash, 140 ms recover). 3. The `done` line is spoken and shown. 4. The ranch thing she made appears in the scene behind the panel (the new fence, the hoist) with its own small animation (section 5.1). 5. Two equal buttons slide in: **Next job** and **Job board** (84 px). After the chapter's last job the single button is **Finish the chapter**.
Nothing else happens until she presses one. Her Ranch Note (the job's `fact`) has been added to the notebook; the note is not announced.

### 3.8 Talk scenes and Notice

A talk scene is a full-bleed picture with the speaker(s) drawn large, one plate at the bottom (26 px Andika, up to two lines, max 62% of the width in landscape), a **Back** and a **Next** button (84 px; Next is the primary, at the right; Back at the left), and Hear. Lines never advance by themselves.
**Notice**: the scene shows three things with a soft pulsing ochre ring (64+ px targets, drawn as part of the picture). Tapping one plays its line and marks it with a small carved check; the lines play in any order; after the third the next beat plays on a Next press. Notice can be skipped with Next at any time (the notes are then added silently).
A **choice card** is a scene with the prompt plate and two big picture buttons (each 200x200 min with a caption of 17 px+ under it); no button is highlighted or pre-selected.

### 3.9 Text rules

Story and instruction text is Andika 26 px (never below 24 px), body weight 600; labels on buttons and chips 17 px Andika 700 (never below 15 px); numbers on pieces 28 px Andika 700; Rye is for titles, chapter names and big numerals only (a Rye numeral is always at least 40 px). Every text holder is measured with the longest line of its set at every test viewport (section 9.4) and grows before the type shrinks. No ellipsis, no clipping, no text over art without a plate.

---
