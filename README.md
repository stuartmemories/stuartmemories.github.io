# Stuart Memories
A private family site: photo puzzles and a message board. Free to host.

- The site's files live here and are public. **Never put family photos, names or email addresses in this repository.**
- Pictures, messages, times and the family list live in Firebase, behind `firestore.rules`. Only people on the family list can read them, and only managers can see email addresses or change the list. Everyone can see the names.
- `config.js` connects the site to Firebase. While it is `null`, the site runs as a tryout with sample pictures.
- After changing `firestore.rules`, paste it into Firebase > Firestore > Rules > Publish.
- The owner is added by hand in Firebase: collection `members`, document id = their email in lower case, fields `name` and `role` = `owner`.

`lake.js` is the Fedahage Schedule. Only the Owners group can read it; the `stays` rule enforces that. The Owners message board (`#owners`) works the same way with the `ownerposts` rule.

`dates.js` is Birthdays (and anniversaries), open to everyone on the list.

Planned, one at a time: albums and stories, games link, house notes, recipes, "download everything" backup.

When a script or stylesheet changes, raise the `?v=` number in `index.html` so everyone gets the new version right away.

`visits/<email>` holds one time per person, their last visit, shown to the owner on the Family list. The rules let nobody else read it.

## Moving puzzles

Short clips are listed in `clips.js`, with the files in `clips/`. Unlike family photos, these files are public, so only add clips that are already public elsewhere. H.264 MP4, about 10 seconds and under 6 MB works well.

## Games

`arcade.js` holds the solo games, `games.js` the Games page, high scores and the screen that runs them. To add a game, add an object with the same fields to the list at the end of `arcade.js`; scores need no change to the rules.

## Puzzles together

`together.js` holds the shared tables: one document in `tables` per puzzle in progress, changed in transactions and watched live. `player.js` draws them on the same board as solo puzzles.

`arcade2.js` adds Dock Stacker and Word Lake. `words.js` is the word list for Word Lake and only loads when that game opens.

`arcade3.js` adds Free Throws and Lakeside Putting. Putting holes are listed near the middle of that file.

`arcade4.js` adds Word Search. Its themes and words are listed at the top of that file.

`arcade5.js` adds Canoe Jam. Its boards were made and solved ahead of time; each one lists its fewest possible moves.

`arcade6.js` adds Loony Logic, six kinds of brain teasers. To add another kind, write a maker like the others and list it in `KINDS` and `order`.

`arcade7.js` adds Stained Glass. Windows are listed near the top of that file; each one is cut into pieces at random when a game starts.

Solo puzzles can be paused. Each person has at most one unfinished puzzle, kept in `saves/<uid>` (only they can read it) with a copy in the browser; the newest copy counts.

`recipes.js` is the recipe box. Cards live in `recipes`, their full photos in `images`. The handwriting font is Patrick Hand (SIL Open Font License 1.1). `made` holds the "I made this" posts and `lists/<uid>` each person's shopping list.

`schedulepdf.js` draws the Fedahage Schedule as a landscape PDF in the browser.

`ranks.js` is the power rankings page. The rating is worked out in the browser from `scores` and `solves`; `ranks/<date>` only remembers each day's standings for the arrows.
