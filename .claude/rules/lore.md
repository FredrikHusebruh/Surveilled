---
paths:
  - "frontend/src/game/**"
  - "frontend/src/components/**"
  - "frontend/public/**"
  - "videos/**"
---

# Lore: the world of Surveilled

The story behind the game, as told by its letters, its screens and the TikTok films. Everything that tells the story (orders, reports, training words, posters, flyers, film scripts) follows this file. When a film or a letter needs a fact that isn't here, the owner decides it first; then it goes into **Canon** with its source, in the same change that uses it.

## Writing the lore

- **Our own words and world, never Orwell's.** The game already uses "the Party" and "the Ministry of Truth"; take nothing more from *Nineteen Eighty-Four*: no Big Brother, Ingsoc, Oceania, Airstrip One, Winston, Julia, O'Brien, Goldstein, the Brotherhood, telescreens, thoughtcrime, Newspeak, doublethink, Thought Police, Room 101, the Two Minutes Hate, nor its quoted lines.
- **Fiction stays fiction.** The Party, the Ministry and the city never stand in for a real party, country or living person. True history appears only as history (a film's hook: Bentham's panopticon, the coin puzzle), told as fact and checkable, and the turn to the fiction is plain.
- **In the films it is just "the Ministry"** (owner's decision, film 0007): never "the Ministry of Truth" in a film's voice or on screen, so the story doesn't point straight at Orwell. The game's own screens (the poster, the crest's banner, the letters) keep the full name for now.
- **Only cameras see.** A number counts the cameras that can see its cell; it never "sees".
- **K-7 is never gendered in words** (only the film voice is a woman's). The resistance's sender is never a named person: letters are signed "The Resistance".
- **Red is the Party's.** The Party prints in red and its records lie in red; the resistance works in black ink, chalk and spray paint, never red.
- **Canon wins over a film.** `frontend/src/game/briefings.ts` is the game's own telling; a film may add to it, never contradict it. Where films disagree, see **Known contradictions**.
- The fixed vocabulary in [design.md](design.md#copy) (cameras, records, filing, Rectified, Toppled, Seen, insiders) holds in the lore too.

## Canon

### The regime
- **How it came to power** (owner's decision, film 0007): the Party was voted in after a crisis, a winter of bombings in the city whose culprits were never found. It brought the cameras in "for your safety", as a temporary measure, and the emergency was never lifted. Every year the elections were put off, for safety, until nobody asked any more. Never say who set the bombs, and never show the bombing itself.
- **It planned the cameras before the bombs** (owner's decision, film 0007): the Party's plan of the central tram station (the city works department's public copy, with the Party's star stamped on it and its own camera counts typed in; owner's decision), dated a year before the bombings, already counted the station's cameras when there weren't any, and its counts match today's plan in every room still standing. **Why the counts can't be later** (owner's decision): the stamp is the plain star the Party used before power, and the plan counts two cameras in the old waiting room, which burned in the bombing and was bricked up that winter. That the Party set the bombs is K-7's conviction, never proven: "I couldn't prove who set the bombs. But I stopped wondering."
- **Its mark** (owner's decision, film 0007): before power, a plain star. The camera crest (the star over a camera on a shield) went up with the Ministry.
- **The Party** rules. Its arm in the story is **the Ministry of Truth**, whose headquarters is the building the resistance takes. The Party has no other name yet. (briefings.ts, design.md)
- **The watched city.** The Ministry built a panopticon "out of a whole city": cameras on every street, the Party's voice on the public address: *"Citizens are reminded. You are never alone."* (films 0002, 0003) People stop doing anything that makes a camera look twice (stopping, bending down, talking too long); if one does, an inspector comes to the door, and not everyone comes back from those talks. (film 0007)
- **Its face:** the propaganda poster in every corridor, "SURVEILLED", *"You are never alone. The Ministry is watching."*, and the crest: a CCTV camera staring down from a red shield in a laurel, a star above, a red banner lettered "Ministry of Truth". (Poster.tsx, MinistryCrest.tsx)
- **It lies in its records.** The Party alters the camera counts in its own registers, printed in red, to mislead anyone who reads them: in every row of red figures exactly one was changed, by one, up or down. (briefings.ts, level 3)
- **Its voice:** tannoy horns on the city's squares and corners, each with an amber pilot lamp, humming day and night; Ministry newsreels in black and white. The trams still run. (film 0007)
- **The world is analogue:** typewriters, paper floor plans, manila folders and wax seals, tannoys, tube lights, CCTV with red recording lights and banks of monitors. So far no film or screen has shown a computer in the Ministry; keep it that way unless the owner decides otherwise.

### The Ministry building
- **The Planning Office** draws every floor plan in the building, but never its cameras. **The Surveillance Office** draws the cameras and files them apart; only their counts reach the plans. (briefings.ts, level 1) **Why the counts** (owner's decision, film 0007): on purpose. Whoever uses a plan knows how watched each spot is, never from where. The Ministry knew the counts held the cameras; it never thought anyone could work them back (not that nobody would dare: nobody could, it believed).
- **The clerks' hall**, on the ground floor: three hundred desks, hardly a wall; the team's way in. (level 1, film 0004)
- **The service corridors** run behind every department. One stretch has been missing from the recordings for years. (level 2, film 0005)
- **The Inner Archive**, where the corridors end. Its plans are kept by the Party with its own camera registers. A nave of bound registers under red lamps; the correction desk where the counts are altered, watched by its own camera. (level 3, film 0006)
- **The surveillance centre**, where every camera in the Ministry is watched: the most watched room in the building, and the target. (level 4) Long and curved like a lecture theatre facing a wall of two hundred monitors; night operators at tiered desks, watched by their own camera. Every hour a man reads the screens out room by room over the Ministry's speakers ("Clerks' hall. All quiet."). (film 0007)
- **The junction cabinet**, in the service corridor behind the centre's wall: the Party wanted every screen in the Ministry and every speaker in the city run from one room, so they all ran through one cabinet. (film 0007)
- **The Planning Office's basement store** holds older plans of the city, in steel plan chests by district and year. (film 0007)
- **The main gate**, held by Ministry guards. (toppled report)

### Operative K-7
- An insider who has drawn the Ministry's floor plans for **eleven years** in the Planning Office, from plans that showed the walls and only counts of the cameras. (briefings.ts, films 0002–0006) K-7 was the one who could. (film 0007)
- **Backstory** (owner's decisions, film 0007): K-7 believed in the Party, like everyone K-7 knew, and went to work at the Ministry proud of it. K-7 was nine the winter of the bombings; K-7's father was on the number four tram and didn't come home; K-7's mother said she slept better with the cameras. K-7 lives in a fourth-floor flat. The personnel card reads "Planning Office · Drawing clerk · Eleven years' service · Conduct: exemplary", one of forty clerks at drafting tables.
- **Why K-7 said yes** (film 0007): last autumn, sent down to the basement store for an old plan, K-7 found the Party's station plan (see The regime). After that K-7 started working out cameras from the counts at lunch, on scrap paper, and tore the scraps up.
  - **Why the scraps** (owner's decision, film 0007): to check the suspicion. A count says how many cameras, never where, so K-7 worked the old station plan's counts back to exact cameras, then stood in the station one evening and found every camera where the pencil had put it. That is when K-7 stopped wondering.
- Every morning on the way to the Ministry, K-7 passed **a wall where someone painted the resistance's mark again every night**. (film 0003)
- **How the resistance found K-7** (owner's decision, film 0007): the night staff read every bin they empty. A cleaner found K-7's scraps and, for months before the note, taped them back together.
- **The note's first lines** (owner's decision, film 0007): *"Your father was on the number four tram. We know what happened to him."* It never says what they know. K-7 had never told anyone about the father, and never found out how they knew, or how they knew the scraps were K-7's. They wanted K-7 for the plans and for working them back to the cameras.
- **Recruited by a note** in K-7's desk drawer, bearing the mark: *"You have the walls. You have the numbers. That's enough to find every camera. Mark them. We'll do the rest."* K-7 burned the note and said yes. The contact: *"Welcome, K-7. Here are your orders."* The code name is the resistance's. (film 0003) The note ended *"If yes, leave tomorrow's scrap in one piece"*, and the next day K-7 did; one of K-7's taped scraps was pinned to it. (film 0007)
- **The work:** marking each plan's cameras from the counts, checking doubtful spots in person on rounds. A pass explains being on the floor, not lingering where a camera can see: one sighting passes for an errand, three bring an inspector. Each finished plan goes into the agreed drawer, is copied and is back on the desk before the shift ends. (briefings.ts)
- What K-7 checks on the floor is always true. (level 3)

### The resistance
- **How it began** (owner's decision, film 0007): among the people the cameras stopped noticing, the Ministry's cleaners, night porters and maintenance crew. The cameras recorded them like everyone else, but the people watching the screens had stopped looking at them. Their first act was the stretch of service corridor missing from the recordings for years (level 2).
  - **How** (owner's decision, film 0007): an electrician fixing a camera on a corner put it back facing the wrong way, round the corner, **by mistake**, so no camera was in line with the stretch. He waited to be called in; nobody called.
  - **Why nobody caught it:** the night operators noticed but said nothing. When the clerks redrew the plans from the screens, they marked the stretch unwatched (its count zero). The old plan went down to the basement store, where nobody goes. The operators knew; the plans forgot.
  - **Fear made the Ministry blind:** catching an intruder makes you a hero, but report a fault and the first question is why it happened on your shift. (Owner's decision, film 0007.)
  - **What the night staff learned:** the Ministry was afraid of its own mistakes. After that, they made a few on purpose.
  - **How it grew** (owner's decision, film 0007): word spread. The electrician told a cleaner, she told a porter, and within a year there were forty of them. They carried messages in the laundry carts and listed every camera they walked past, but most cameras were hidden and their files locked, so they could never find them all. In the end there were hundreds across the city, painting the mark, even some of the guards on the Ministry's own gate.
  - **How the painters got away with it** (owner's decision, film 0007): the crews who serviced the city's cameras left one turned a few degrees here and there, and that's where the mark went up. Some painters were caught anyway; the next morning there were more marks.
- **Why it needed K-7** (owner's decision, film 0007): most cameras are hidden (grilles, domes, housings), and their files are locked in the Surveillance Office. Its people see the screens and the cameras they walk past; K-7's plans show the rest.
- **The mark:** a CCTV camera struck through, sprayed in pale paint with runs under it (film 0003; the Safe hint's symbol). On the Ministry's posters it sprays a black X over the crest's camera and tapes up its recruiting flyer: *"Wanted. Eyes inside the Ministry. Mark the cameras. Join us."*, with tear-off tabs to call 555-0137 (the fictional range). (ResistanceFlyer.tsx, copy.ts)
- **The contact:** a man, never named, the voice of The Resistance: wrote the note, gives the orders, makes the call to join. (tiktok-videos.md, Cast)
- **Its people inside and around the Ministry:** the maintenance crew; a contact in the Surveillance Office who checked the Party's alterations and knew its trick, one lie in every row; Ministry guards who open the main gate on the night; the team that goes in; and a safe house, a warehouse where the team chalked each plan full size on the floor and walked it until they knew every view. (briefings.ts, toppled report, film 0005)
- **It asks, never the Ministry.** Every call to join comes from the resistance. (tiktok-videos.md)

### Operation Blind Spot
- **Four plans, one working day:** the clerks' hall, the service corridors, the Inner Archive, the surveillance centre. Nobody moves until K-7 finishes the last. (briefings.ts, film 0004)
- **The night, 14 March.** At two the team came in through the clerks' hall and crossed the corridors and the archive; no camera they passed was anywhere the plans did not show it. Not one camera saw them. (toppled report, film 0005)
  - Every camera is watched and taped, so the team stepped around every one. They heard the hourly roll call over the speakers above them all the way in. (film 0007)
  - **The near miss:** every hour the man reading the roll call passed the turned camera's screen and said nothing. That night, with the team in the corridor beside it, he stopped, his pencil over the FAULTS column; one word would have sent a guard down that corridor. Then he said "All quiet." Nobody knows why he stopped, or why he went on. (owner's decision, film 0007)
  - **The archive:** its cameras are hidden among the registers, and under the red lamps their red lights can't be seen. The Party lies in its own plans on purpose, to trap anyone who steals them. The near aisle's red count said 0; K-7's pencil said 1 and sent the team down the far aisle. If K-7 had picked the wrong lie, the camera was elsewhere in that row, maybe where the team was sent. They trusted the pencil. (film 0007)
  - K-7 sat in the dark flat listening to the speaker on the corner hum. (film 0007)
- **At ten past two** they reached the surveillance centre and cut every screen in the Ministry. The guards opened the main gate. By dawn the directors had surrendered the building. (toppled report)
- **How it fell** (owner's decision, film 0007): blind and deaf.
  - The team cut the junction cabinet behind the centre's wall, which carries every screen and speaker in the Ministry, so it could neither see its corridors nor talk to its guards. They never entered the staffed room.
  - The roll call was cut mid-word: "Citizens are reminded, you are never al—". Every screen died and the city's speakers fell silent, and the hum never came back.
  - **The silence was the signal** for the hundreds who had painted the mark. K-7 wasn't told: what K-7 didn't know, K-7 couldn't give away.
  - Guards who had joined the resistance opened the gate, and hundreds of the people who had painted the mark for years came in. Inside, they couldn't see how many came, couldn't call for help, and their own guards had gone over: by dawn the men who ran the Ministry had surrendered, and the contact spoke over the city's speakers: "This is the resistance. The Ministry is ours." It looked easy that night; it had taken years.
- **After:** the Ministry's headquarters and its communications belong to the resistance. Its offices in other cities do not: the Party still holds the other cities (film 0007), and they will come for the building. K-7 is told to hold their post; new orders come at midnight. In the game, filing level IV is "Toppled", "REGIME TOPPLED". (toppled report, CLAUDE.md)

## Known contradictions
- **When the note came:** film 0002 says "one morning", film 0003 "one night". 0003 is the later telling and wins.
- **When K-7 was interviewed:** film 0005's interview is years after the night; film 0007's is a few days after, in the dead surveillance centre. Both stand: they are two sittings.
- **How far the fall went:** the share card says "REGIME TOPPLED", while the report says only the headquarters and communications fell and the other cities' offices will strike back. Until the owner decides otherwise, the night topples the Ministry's headquarters and with it the Party's voice; the fight goes on elsewhere.

## Open (decide with the owner before writing it)
- When the Party came to power, and how many years it has ruled.
- Who first chalked the mark, and why that sign.
- The contact's own story, and whether the resistance has any named members (its letters stay unsigned either way).
- What the resistance knows about the bombings and K-7's father, and how it knows (film 0007's note says only "We know what happened to him.").
- The city's name, the country, the era; the Party's name, if it ever needs one.
- What happens after dawn on 14 March, beyond the contact's broadcast and the head turned at the wall.
