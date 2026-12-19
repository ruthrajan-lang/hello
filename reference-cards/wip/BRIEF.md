# Writing reference cards: brief

You are writing cards for a quiz app that teaches the cultural references people drop in conversation without explaining (art, books, history, myths, phrases). The reader is a smart American adult who may simply never have learned these. Write in plain, warm, precise American English (American spelling: color, favorite, center, organize, gray, theater...).

## Output
Write ONE file at the path you are given. It must be valid Node.js:

```js
module.exports = [
  { ...card }, { ...card },
];
```
Then run: `node /tmp/claude-0/s/334302294129/scratchpad/batches/validate.js <your file>` and fix everything until it prints `0 problems`. Do not edit any other file. Do not fetch from the web (Wikipedia is rate-limited from here); write from solid knowledge.

## Card format (copy this shape exactly; keys are short on purpose)
```js
{ t: "Crossing the Rubicon", m: "Julius Caesar · 49 BC", cat: "History", y: -49, w: "Crossing_the_Rubicon",
  gist: "Caesar illegally marched his army across the Rubicon river into Italy. Civil war followed, and there was no going back.",
  why: "“Crossing the Rubicon” means passing a point of no return.",
  quote: "Once we sign the lease, we've crossed the Rubicon.", means: "There's no turning back after that",
  decoys: ["They'll finally be safe", "They'll have broken the law", "They'll be moving far away"],
  qs: [["Who crossed the Rubicon?", "Julius Caesar", "Hannibal", "Alexander the Great", "Napoleon"],
       ["Which famous line goes with crossing the Rubicon?", "“The die is cast”", "“I came, I saw, I conquered”", "“Et tu, Brute?”", "“All roads lead to Rome”"]] },
```
- `t` title (the reference as people say it). `m` short subtitle: who/what · date. `cat` the category you are told to use.
- `y` integer year for a timeline (negative = BC). Use the year of the defining moment: the event, the publication, the speech, the coinage. For a person, the year of what they're famous for. Omit `y` only for undatable myths/legends.
- `w` exact English Wikipedia article slug (underscores, correct capitalization, e.g. `Battle_of_Waterloo`). Be sure the article exists under that name.
- `gist` 1–2 sentences: what actually happened / what it is. Concrete and vivid, under ~40 words. Flag legends as legends (“supposedly,” “probably exaggerated”).
- `why` 1–2 sentences: why people bring it up today, and what the phrase/adjective means.
- `quote` something a real person might say today that uses the reference (no surrounding quote marks; the app adds them). `means` what they mean (no final period). `decoys` 3 believable WRONG readings, the kind someone who doesn't know the reference would actually guess: same length and tone as `means`, plausible from the words alone, clearly wrong to someone who knows. Never absurd, never borrowed from another card, never partly true.
- `qs` 2 (or 3) multiple-choice questions: `[prompt, right answer, wrong, wrong, wrong]`. Vary the kind: who did/wrote/said it, when or where, what happened, what it's named after. Wrong options must be the same type as the answer (people for people, wars for wars, similar era/region), plausible, and definitely wrong. Never make the answer guessable from the prompt's wording. Don't ask the same thing the Overheard (`quote`) question already tests.
- Optional picture question: add a 6th element, a Wikipedia slug whose lead image is shown with the question, e.g. `["Who painted this?", "Edvard Munch", "Vincent van Gogh", "Gustav Klimt", "Egon Schiele", "The_Scream"]`. Only use when that article's lead image is surely a painting, portrait photo, building, or object that does NOT show the answer as text (no book covers, posters, or maps with labels). Use sparingly: at most one card in four.

## Quality bar
- Facts must be right. If unsure of a detail, leave it out or pick a different reference. Dates in `m` and `y` must agree.
- Inside any text, use curly quotes “ ” for quotations and titles, never straight double quotes. Apostrophes are fine.
- Grave events (genocides, atrocities, atomic bombings, slavery): treat with respect. The `quote` must be a serious, non-joking usage, or choose a different reference.
- No duplicates of these existing cards: Jackson Pollock, Andy Warhol, Salvador Dalí, Frida Kahlo, Mark Rothko, Duchamp's Fountain, Banksy, The Scream, Hieronymus Bosch, Yayoi Kusama, Lolita, Kafkaesque, Catch-22, Orwellian, Moby-Dick, Don Quixote, Frankenstein, Jekyll and Hyde, Lord of the Flies, The Great Gatsby, Proust's madeleine, Rashomon, Citizen Kane, Gaslighting, Psycho, The Seventh Seal, La Dolce Vita, Watergate, Marie Antoinette, Fiddling while Rome burns (Nero), Pyrrhic victory, Crossing the Rubicon, McCarthyism, Sisyphus, Pandora's box, Achilles' heel, Icarus, Trojan horse, Narcissus, Faustian bargain, Plato's cave, Occam's razor, Schrödinger's cat, Pavlov's dog, Freudian slip, Milgram experiment, Machiavellian, 4′33″, Ride of the Valkyries, Bauhaus, Brutalism, Vermeer, Georgia O'Keeffe, Christo and Jeanne-Claude, Damien Hirst, Jeff Koons, Caravaggio, Brave New World, Animal Farm, The Catcher in the Rye, Ulysses, Waiting for Godot, On the Road, The Scarlet Letter, Ayn Rand, Casablanca, The Godfather, 2001: A Space Odyssey, The Shining, Sunset Boulevard, Potemkin village, Waterloo, Luddite, Gordian knot, Rosetta Stone, Cassandra, Midas touch, Sword of Damocles, The Odyssey, Stockholm syndrome, Dunning–Kruger, Maslow's hierarchy, Overton window, Hell is other people (Sartre), Nietzsche, Till the fat lady sings, Beethoven's Fifth, Woodstock, Studio 54, Birkin bag, Chanel No. 5, Frank Lloyd Wright, Eames chair, Helvetica.
- Other writers are covering other topics at the same time; stay inside your assigned list and categories so you don't overlap.

When done, reply with: the file path, the card count, and any cards you dropped or were unsure about.
