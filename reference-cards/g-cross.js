// Mini crossword. The 30 puzzles below were generated offline (answers and clues written by hand, packed by a script).
// Each puzzle: [width, height, [[answer, row, col, direction (0 across, 1 down), clue, card title], ...]]
const CROSS_PUZZLES = [
  [8,8,[["RONIN",3,2,1,"Masterless samurai; 47 of them avenged their lord","The 47 Ronin"],["MENTOR",5,0,0,"Old friend who guided the son of Odysseus","Mentor"],["DUNKIRK",7,0,0,"Beach where little boats rescued an army in 1940","Dunkirk spirit"],["CHRISTIE",3,0,0,"Agatha, creator of Poirot and Miss Marple","Agatha Christie"],["OCCAM",1,0,1,"His razor says the simplest explanation is usually right","Occam's razor"],["CUSTER",0,5,1,"General who made his last stand at Little Bighorn","Custer's Last Stand"],["SELMA",2,7,1,"Alabama city of the 1965 march across the Edmund Pettus Bridge","Bloody Sunday at Selma"],["OEDIPUS",1,0,0,"Tragic king Freud named a complex after","Oedipus complex"]]],
  [7,8,[["MARATHON",0,5,1,"Battlefield about 26 miles from Athens","Marathon"],["HARLOW",6,1,0,"His baby monkeys chose the soft cloth mother","Harlow's monkeys"],["GOLIATH",0,1,1,"Giant felled by a shepherd boy's sling","David and Goliath"],["DUNBAR",1,3,1,"His number, about 150, caps your stable friendships","Dunbar's number"],["MACBETH",4,0,0,"Lady who can't wash the blood from her hands","Lady Macbeth"],["GORDIAN",1,0,0,"Kind of knot Alexander simply cut through","Gordian knot"]]],
  [8,8,[["PONZI",4,3,0,"Schemer who paid early investors with later investors' money","Ponzi scheme"],["UBUNTU",1,5,1,"\"I am because we are,\" in a word from southern Africa","Ubuntu"],["MONOPOLY",0,3,1,"Board game with Boardwalk and Park Place","Monopoly"],["SULEIMAN",0,7,1,"Ottoman sultan called \"the Magnificent\"","Suleiman the Magnificent"],["TAO",3,1,0,"\"The Way\" in Chinese philosophy","The Tao"],["PILTDOWN",0,1,1,"English village of the fake \"missing link\" skull","Piltdown Man"],["RICO",1,0,0,"U.S. law written to prosecute mob bosses, for short","RICO"],["DODO",5,0,0,"Flightless bird of Mauritius, proverbially dead","Dead as a dodo"],["NOBEL",2,3,0,"Dynamite inventor who funded the prizes","Alfred Nobel and dynamite"]]],
  [8,8,[["WARHOL",3,0,0,"Pop artist of soup cans and fifteen minutes of fame","Andy Warhol"],["RUBIK",3,2,1,"Hungarian professor with a colorful cube","Rubik's Cube"],["MOTOWN",2,4,1,"Detroit label of the Supremes and Stevie Wonder","Motown"],["BROOKS",5,2,0,"His law: adding people to a late project makes it later","Brooks's law"],["GATSBY",2,7,1,"Fitzgerald's party-throwing dreamer, staring at a green light","The Great Gatsby"],["BEOWULF",0,0,1,"Old English hero who slays Grendel","Beowulf"],["BOLIVAR",0,0,0,"\"The Liberator\" of much of South America","Simón Bolívar"],["KINSEY",7,2,0,"Researcher with a 0 to 6 scale of sexual orientation","Kinsey scale"]]],
  [8,8,[["VERMEER",1,3,1,"Dutch master of quiet rooms and a girl with a pearl earring","Vermeer"],["FERMAT",6,2,0,"His \"last theorem\" took more than 350 years to prove","Fermat's Last Theorem"],["DOGE",2,0,0,"Shiba Inu meme: \"much wow\"","Doge"],["LEMMINGS",4,0,0,"Rodents wrongly said to follow each other off cliffs","Lemmings"],["OWENS",0,7,1,"Jesse who won four golds at the 1936 Berlin Olympics","Jesse Owens in Berlin"],["LEAR",4,0,1,"Shakespeare's king who divides his realm among his daughters","King Lear"],["KOKO",0,4,0,"Gorilla who learned sign language","Koko the gorilla"],["PANAMA",2,5,1,"Canal joining the Atlantic and Pacific","The Panama Canal"],["MOORE",0,1,1,"His law: chips double in power every two years or so","Moore's law"]]],
  [8,8,[["CHESHIRE",5,0,0,"Kind of cat that fades to just a grin","The Cheshire Cat"],["BODHI",2,1,1,"Tree under which the Buddha reached enlightenment","The Bodhi tree"],["DOPAMINE",3,0,0,"Brain chemical people say they get a \"hit\" of","Dopamine hit"],["MAYA",0,3,1,"People whose calendar did not end the world in 2012","The Maya calendar"],["NIHILISM",0,5,1,"The belief that nothing has meaning","Nihilism"],["THESEUS",1,7,1,"His ship: replace every plank and is it the same ship?","Ship of Theseus"],["EAMES",7,3,0,"Couple behind a classic molded lounge chair","The Eames chair"],["TAMMANY",0,0,0,"New York hall that became a byword for machine politics","Tammany Hall"]]],
  [8,8,[["FOUNTAIN",0,5,1,"Duchamp's title for a urinal he signed and called art","Duchamp's “Fountain”"],["AKBAR",5,2,0,"Mughal emperor known as \"the Great\"","Akbar the Great"],["PANDORA",1,1,0,"She opened the box and let every trouble out","Pandora's box"],["KAIZEN",3,0,0,"Japanese for continuous small improvement","Kaizen"],["KAMIKAZE",0,2,1,"\"Divine wind\": a pilot on a one-way mission","Kamikaze"],["THERANOS",7,0,0,"Blood-testing startup that turned out to be a fraud","Theranos"],["KAHLO",0,7,1,"Mexican painter of unflinching self-portraits","Frida Kahlo"]]],
  [8,8,[["HANNIBAL",3,0,0,"General who took elephants over the Alps","Hannibal crossing the Alps"],["ROTHKO",0,0,1,"Painter of big, hazy, floating blocks of color","Mark Rothko"],["ROSETTA",0,0,0,"The ___ Stone, key that unlocked Egyptian hieroglyphs","The Rosetta Stone"],["MILGRAM",1,7,1,"Psychologist whose subjects obeyed orders to give \"shocks\"","The Milgram experiment"],["EIFFEL",2,4,1,"Engineer of the tower built for the 1889 Paris fair","The Eiffel Tower"],["NYLON",3,2,1,"Synthetic fiber that replaced silk in stockings","Nylon"],["ARNOLD",7,0,0,"Benedict whose name means traitor in America","Benedict Arnold"],["LAFFER",5,2,0,"Economist who drew his tax curve on a napkin","Laffer curve"]]],
  [8,8,[["AVOGADRO",0,3,1,"His number, about 6.022 x 10^23, counts particles in a mole","Avogadro's number"],["CURIE",6,1,0,"Marie, the only person with Nobels in two sciences","Marie Curie"],["CANUTE",1,5,1,"King who could not command the tide","King Canute and the tide"],["BOVARY",2,2,0,"Flaubert's restless Madame","Madame Bovary"],["PSYCHO",0,7,1,"Hitchcock thriller with the shower scene","Psycho"],["ASCH",4,1,1,"Psychologist whose subjects agreed with the group about line lengths","Asch conformity experiment"],["JUDAS",0,0,0,"Disciple whose kiss was a betrayal","A Judas kiss"],["XANADU",4,0,0,"Kubla Khan's pleasure palace in Coleridge's poem","Xanadu"],["JOB",0,0,1,"Biblical sufferer of proverbial patience","The patience of Job"]]],
  [8,8,[["PLUTO",1,3,0,"Demoted to dwarf planet in 2006","Pluto's demotion"],["GODIVA",0,7,1,"Lady who rode unclothed through Coventry","Lady Godiva"],["BURIDAN",0,5,1,"His donkey starves between two equal piles of hay","Buridan's ass"],["POMPEII",1,3,1,"Roman town buried by Vesuvius in AD 79","Pompeii"],["GUEVARA",5,1,0,"Che, revolutionary on a million T-shirts","Che Guevara"],["CYNIC",7,0,0,"Diogenes, who lived in a jar, was the original one","Cynic"],["TURING",0,1,1,"His test: can a machine pass for a human in conversation?","Turing test"],["MEIJI",3,3,0,"Emperor whose era remade Japan as a modern power","The Meiji Restoration"]]],
  [8,8,[["HOBSON",0,2,1,"His choice: take it or leave it","Hobson's choice"],["IPHONE",0,0,0,"Steve Jobs unveiled it in 2007","The first iPhone"],["UTOPIA",4,0,0,"Thomas More's perfect island; the name means \"no place\"","Utopia"],["BIKINI",2,2,0,"Swimsuit named after a nuclear test atoll","The bikini"],["TITANIC",1,7,1,"\"Unsinkable\" liner that met an iceberg in 1912","The Titanic"],["PYRRHIC",7,1,0,"Like a victory that costs more than it was worth","Pyrrhic victory"],["ICARUS",0,0,1,"He flew too close to the sun","Icarus"],["KUIPER",2,4,1,"Astronomer whose icy belt lies beyond Neptune","Kuiper belt"]]],
  [7,6,[["UNICORN",3,0,0,"Startup worth a billion dollars or more","Unicorn"],["CYRUS",0,0,1,"Persian king called \"the Great\" who let the exiles of Babylon go home","Cyrus the Great"],["CHANEL",0,0,0,"House behind the perfume called No. 5","Chanel No. 5"],["ATTILA",0,2,1,"\"Scourge of God\" who led the Huns","Attila the Hun"],["LEEROY",0,5,1,"Gamer Jenkins, who charged in yelling his own name","Leeroy Jenkins"],["DARCY",5,1,0,"Proud suitor in \"Pride and Prejudice\"","Mr. Darcy"]]],
  [8,8,[["GENJI",0,5,1,"\"Shining prince\" of what may be the first novel","The Tale of Genji"],["MAVERICK",4,0,0,"Texas rancher who left his cattle unbranded","Maverick"],["BUNSEN",2,0,0,"Chemist whose burner sits on every lab bench","Bunsen burner"],["LAIKA",1,7,1,"Moscow stray who became the first animal to orbit Earth","Laika"],["CRUSADES",0,1,1,"Medieval holy wars for Jerusalem","The Crusades"],["SUMTER",7,1,0,"Fort where the first shots of the Civil War were fired","Fort Sumter"],["SCROOGE",0,0,0,"Dickens's \"Bah! Humbug!\" miser","Scrooge"],["SUEZ",2,3,1,"Canal at the heart of a 1956 crisis","The Suez Crisis"]]],
  [8,8,[["ULYSSES",1,5,1,"Joyce's famously difficult novel about a single day in Dublin","Ulysses"],["BATTUTA",1,1,0,"Ibn ___, Moroccan who out-traveled Marco Polo","Ibn Battuta"],["WATERLOO",0,7,1,"Napoleon's last battle, now anyone's final defeat","Meeting your Waterloo"],["TUXEDO",6,2,0,"Dinner jacket named for a New York country club","The tuxedo"],["CLIPPY",3,0,0,"\"It looks like you're writing a letter\" paper clip","Clippy"],["MCGURK",2,0,1,"His effect: what you see changes what you hear","McGurk effect"],["MAGINOT",0,2,1,"French line of forts the Germans simply went around","The Maginot Line"]]],
  [8,8,[["TIMBUKTU",0,4,1,"Real Malian city that came to mean the middle of nowhere","Timbuktu"],["HARING",1,1,0,"Keith ___, who chalked dancing figures in the subway","Keith Haring"],["EUREKA",5,0,0,"\"I found it!\", shouted from the bath by Archimedes","Eureka!"],["EARHART",0,2,1,"Aviator who vanished over the Pacific in 1937","Amelia Earhart"],["REVERE",2,0,1,"Paul of the midnight ride","Paul Revere's midnight ride"],["JUMBO",7,3,0,"Barnum's elephant, whose name now means huge","Jumbo"],["HUBBLE",3,2,0,"Space telescope launched in 1990 with a flawed mirror","Hubble Space Telescope"],["VELCRO",2,7,1,"Fastener inspired by burrs stuck in a dog's fur","Velcro"]]],
  [8,8,[["GODEL",5,0,0,"Logician who proved some true statements can't be proved","Gödel's incompleteness theorems"],["RUBICON",0,1,1,"River Caesar crossed, past the point of no return","Crossing the Rubicon"],["HABEAS",2,3,1,"___ corpus, the right not to be jailed without cause","Habeas corpus"],["DRACULA",0,0,0,"Bram Stoker's count from Transylvania","Dracula"],["HIGGS",2,3,0,"Physicist whose boson was found at CERN in 2012","Higgs boson"],["SCREAM",2,7,1,"Munch's \"The ___,\" the face of modern dread","“The Scream”"],["LEGO",0,5,1,"Danish brick; the name means \"play well\"","Lego"],["GITA",3,0,0,"Bhagavad ___, Krishna's counsel before battle","The Bhagavad Gita"],["SALEM",7,3,0,"Massachusetts town of the 1692 witch trials","The Salem witch trials"]]],
  [8,8,[["SPUTNIK",1,1,1,"First satellite, whose beeps shocked America in 1957","Sputnik moment"],["SKINNER",7,0,0,"Behaviorist whose box trained rats to press levers","Skinner box"],["LOVELACE",0,5,1,"Ada, often called the first computer programmer","Ada Lovelace"],["GAGARIN",1,3,1,"First human in space","Yuri Gagarin"],["NIRVANA",5,1,0,"In Buddhism, release from the cycle of rebirth","Nirvana"],["MIDAS",2,7,1,"King whose touch turned everything to gold","The Midas touch"],["FLOW",0,4,0,"State of being so absorbed that time disappears","Flow"],["MUGGLE",3,0,0,"Person without magic, in the Harry Potter books","Muggle"]]],
  [7,7,[["OVERTON",3,0,0,"His \"window\" is the range of ideas the public will accept","The Overton window"],["RUMI",3,3,1,"Persian poet of love, beloved of the whirling dervishes","Rumi"],["MUSA",5,3,0,"Mansa ___, Mali emperor whose gold crashed Cairo's economy","Mansa Musa"],["KOONS",1,5,1,"Artist of giant, shiny balloon dogs","Jeff Koons"],["ENRON",0,0,1,"Houston energy giant that collapsed in a 2001 accounting fraud","Enron"],["ETHER",0,0,0,"Anesthetic first shown publicly in Boston in 1846","Ether Day"],["DALI",6,0,0,"Surrealist of melting clocks and a famous mustache","Salvador Dalí"],["HYDE",0,2,1,"Dr. Jekyll's monstrous other half","Jekyll and Hyde"]]],
  [8,7,[["DYLAN",4,0,0,"He was booed for going electric at Newport in 1965","Dylan goes electric"],["CAMELOT",0,2,1,"King Arthur's court; later a name for the Kennedy years","Camelot"],["WALDEN",1,0,1,"Pond where Thoreau went to live deliberately","Walden"],["CRUSOE",0,2,0,"Defoe's castaway, Robinson ___","Robinson Crusoe"],["ERIKSON",0,7,1,"Leif, Norseman who reached America around 1000","Leif Erikson"],["TROJAN",6,2,0,"Kind of horse that hides a nasty surprise inside","Trojan horse"],["SPAM",0,5,1,"Canned meat that gave junk email its name","Spam"],["ARMADA",2,0,0,"Spanish invasion fleet wrecked in 1588","The Spanish Armada"]]],
  [8,7,[["ALAMO",2,2,1,"Texas mission you are told to \"remember\"","Remember the Alamo"],["DRAKE",2,0,0,"His equation estimates how many alien civilizations exist","Drake equation"],["DENIAL",1,4,1,"Refusing to admit a painful truth","Denial"],["NASH",3,4,0,"\"A Beautiful Mind\" mathematician with an equilibrium","Nash equilibrium"],["CRISPR",0,6,1,"Gene-editing tool nicknamed molecular scissors","CRISPR"],["KUDZU",0,0,1,"\"The vine that ate the South\"","Kudzu"],["KANE",0,0,0,"Welles's Citizen ___, whose last word is \"Rosebud\"","Citizen Kane"],["DOLLY",6,1,0,"First mammal cloned from an adult cell","Dolly the sheep"],["UMAMI",4,0,0,"The savory fifth taste","Umami"]]],
  [8,8,[["SALIERI",0,0,0,"Mozart's supposedly envious rival","Mozart and Salieri"],["ASHOKA",0,1,1,"Indian emperor who turned to Buddhism after a bloody war","Ashoka"],["DAMASCUS",5,0,0,"City Saul was heading for when he saw the light","Road to Damascus"],["GOODHART",3,0,0,"His law: a measure that becomes a target stops being a good measure","Goodhart's law"],["TUT",1,7,1,"Boy king whose tomb was found nearly intact in 1922","King Tut"],["DOW",5,0,1,"Wall Street index of 30 big stocks, with \"the\"","The Dow"],["ADWA",2,3,1,"1896 battle where Ethiopia defeated Italy","The Battle of Adwa"],["WHISTLER",7,0,0,"Painter whose mother sits in profile in a famous portrait","Whistler's Mother"],["PASCAL",2,5,1,"His wager: betting on God costs little and could win everything","Pascal's wager"]]],
  [8,7,[["LOLITA",0,5,1,"Nabokov novel told by the unreliable Humbert Humbert","Lolita"],["HANLON",0,2,0,"His razor: don't blame malice for what stupidity explains","Hanlon's razor"],["ATTICUS",0,3,1,"Lawyer and father in \"To Kill a Mockingbird\"","Atticus Finch"],["TULIP",2,3,0,"Flower at the center of a 1630s Dutch bubble","Tulip mania"],["PARKS",2,7,1,"Rosa who would not give up her bus seat","Rosa Parks"],["RICHTER",4,1,0,"His scale measures earthquakes","Richter scale"],["KARMA",2,1,1,"What goes around comes around, in a word from India","Karma"],["HAYS",6,0,0,"His code kept Hollywood movies \"clean\" for decades","The Hays Code"]]],
  [8,8,[["BAUHAUS",1,2,1,"German design school of \"form follows function\"","Bauhaus"],["BARBIE",1,2,0,"Mattel doll who arrived in 1959","Barbie"],["BOYCOTT",1,5,1,"Shunned Irish land agent who became a verb","Boycott"],["BEAUFORT",5,0,0,"His scale rates wind from calm to hurricane","Beaufort scale"],["RASPUTIN",7,0,0,"Mystic who held sway over Russia's last tsarina","Rasputin"],["SCURVY",3,0,0,"Sailors' disease cured by citrus","Scurvy and limeys"],["TEAPOT",0,7,1,"What Russell imagined orbiting the sun, impossible to disprove","Russell's teapot"]]],
  [8,8,[["HEDONISM",0,4,1,"The view that pleasure is the highest good","Hedonism"],["ENIGMA",5,2,0,"German cipher machine cracked at Bletchley Park","The Enigma machine"],["MALTHUS",0,0,0,"Parson who warned population would outrun food","Malthusian"],["BECHDEL",2,0,0,"Her test: do two women talk about something besides a man?","The Bechdel test"],["GAGE",4,7,1,"Phineas, who survived an iron rod through his skull","Phineas Gage"],["RUSHMORE",7,0,0,"Mount with four presidents' faces","Mount Rushmore"],["NOIR",4,0,1,"Film genre of shadows, detectives and femmes fatales","Film noir"],["SALK",0,6,1,"He developed the polio vaccine and never patented it","Jonas Salk"],["LUCY",0,2,1,"3.2-million-year-old fossil named for a Beatles song","Lucy"]]],
  [8,8,[["PAVLOV",6,0,0,"His dogs drooled at the sound of a bell","Pavlov's dog"],["KRAKATOA",0,4,1,"Volcano whose 1883 blast was heard thousands of miles away","Krakatoa"],["BASQUIAT",0,1,1,"New York graffiti poet turned art star, known for his crowns","Basquiat"],["QUASAR",4,0,0,"Blazing galactic core powered by a giant black hole","Quasar"],["BIRKIN",0,1,0,"Hermes bag with a famous waiting list","The Birkin bag"],["SALADIN",2,1,0,"Sultan who retook Jerusalem from the Crusaders","Saladin"],["ENTROPY",1,7,1,"Physicists' measure of disorder; it only goes up","Entropy"]]],
  [8,8,[["DOPPLER",1,1,0,"His effect: a siren drops in pitch as it passes","Doppler effect"],["FOMO",0,2,1,"Dread that everyone else is having fun without you, for short","FOMO"],["HEMLOCK",0,6,1,"Poison Socrates drank rather than flee Athens","Socrates and the hemlock"],["PIAGET",1,4,1,"Swiss psychologist of the stages of child development","Piaget's stages"],["GOODALL",3,0,0,"Jane who lived among the chimpanzees of Gombe","Jane Goodall"],["MECCA",5,3,0,"Holiest city of Islam, or any place that draws crowds","A mecca for"],["GODOT",3,0,1,"He never shows up in Beckett's play","Waiting for Godot"],["TELL",7,0,0,"Swiss archer who shot an apple off his son's head","William Tell"]]],
  [8,8,[["TUNGUSKA",0,7,1,"Siberian site of a 1908 blast that flattened a forest","The Tunguska event"],["HIRST",0,3,0,"British artist who put a shark in a tank","Damien Hirst"],["SOLOMON",2,1,0,"King who proposed cutting a baby in two","The judgment of Solomon"],["BASTILLE",0,1,1,"Paris prison stormed on July 14, 1789","The storming of the Bastille"],["MELBA",7,3,0,"Opera star with a peach dessert named for her","Peach Melba"],["HOLMES",0,3,1,"Detective of 221B Baker Street","Sherlock Holmes"],["MENDEL",2,5,1,"Monk who found the laws of heredity in pea plants","Mendel's peas"],["GIDEON",4,0,0,"Drifter whose case won poor defendants the right to a lawyer","Gideon v. Wainwright"]]],
  [8,8,[["QUIXOTE",5,1,0,"Don who tilts at windmills","Don Quixote"],["ROANOKE",1,5,1,"English colony that vanished, leaving the word CROATOAN","The Lost Colony of Roanoke"],["FAUSTIAN",0,3,1,"Like a bargain that trades your soul for success","Faustian bargain"],["BAYES",2,7,1,"Reverend whose theorem updates belief with new evidence","Bayes' theorem"],["SHAKA",3,3,0,"Warrior king who built the Zulu nation","Shaka Zulu"],["GRUNGE",7,0,0,"Seattle sound of flannel shirts and loud guitars","Grunge"],["LAMARR",1,0,0,"Hedy, film star who co-invented frequency hopping","Hedy Lamarr"],["VLAD",0,0,1,"\"The Impaler\" behind the Dracula legend","Vlad the Impaler"]]],
  [8,8,[["BAMBINO",1,6,1,"Babe Ruth's nickname, and Boston's 86-year curse","The Curse of the Bambino"],["GRESHAM",3,0,0,"His law: bad money drives out good","Gresham's law"],["ATLANTIS",5,0,0,"Plato's island civilization that sank beneath the sea","Atlantis"],["BEDLAM",2,2,1,"London asylum whose nickname now means uproar","Bedlam"],["MASLOW",7,2,0,"Psychologist with a pyramid of human needs","Maslow's hierarchy"],["NOAH",0,4,1,"Builder of the ark","Noah's ark"],["BORGIAS",0,0,1,"Renaissance papal family with a name for poison and plots","The Borgias"],["BACON",0,0,0,"Kevin at the center of a six-degrees game","Six Degrees of Kevin Bacon"]]],
  [8,8,[["REDSHIRT",4,0,0,"Doomed extra, from the uniforms on \"Star Trek\"","Redshirt"],["EDISON",2,5,1,"\"Wizard of Menlo Park\" and his light bulb","Edison's light bulb"],["LACONIC",7,1,0,"Using very few words, as the Spartans did","Laconic"],["THINKER",2,0,0,"Rodin's bronze with chin on hand, \"The ___\"","The Thinker"],["PETARD",0,0,1,"Small bomb to be \"hoist with,\" in \"Hamlet\"","Hoist with his own petard"],["BANKSY",0,3,1,"Anonymous British street artist with a stencil","Banksy"],["BOSCH",0,3,0,"Painter of crowded nightmares, Hieronymus ___","Hieronymus Bosch"],["STOIC",3,7,1,"Calm under hardship, like Zeno's followers","Stoic"]]]
];

/* ---------- Mini crossword: a small daily criss-cross grid clued from the cards ---------- */
const CROSS_COST = { check: 10, letter: 20, word: 45 }; // seconds added to the clock
const crossIcon = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const CROSS_ICONS = {
  prev: crossIcon('<path d="m15 18-6-6 6-6" />'), next: crossIcon('<path d="m9 18 6-6-6-6" />'),
  clock: crossIcon('<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />'),
};
const crossLive = { off: null }; // cleanup for the previous run's listeners and timer
const crossTime = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function startCross() {
  const root = document.getElementById("cross");
  crossLive.off?.(); crossLive.off = null;
  const all = CROSS_PUZZLES.filter(p => p[2].every(x => BY_TITLE[x[5]]));
  if (!all.length) { root.innerHTML = `<p class="hint" style="text-align:center;margin-top:40px">No puzzles yet.</p>`; return; }

  // Forget daily saves older than 30 days.
  if (stats.cross) {
    const d = new Date(); d.setDate(d.getDate() - 30);
    const cut = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    let cut1 = false;
    for (const k of Object.keys(stats.cross)) if (/^\d{4}-\d\d-\d\d$/.test(k) && k < cut) { delete stats.cross[k]; cut1 = true; }
    if (cut1) saveStats();
  }

  const dayN = Math.floor((new Date(dayKey()) - new Date("2026-01-01")) / 864e5);
  let idx = ((dayN % all.length) + all.length) % all.length, daily = true;
  let W, H, words, cells, letters, sel, dir, secs, started, done, help, helped, timer = 0, inp, hideT = !!stats.cross?.hide;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = s => root.querySelector(s);

  function load() {
    const P = all[idx]; W = P[0]; H = P[1];
    cells = Array(W * H).fill(null);
    words = P[2].map(([a, r, c, d, clue, t]) => ({ a, r, c, d, clue, t, cells: [...a].map((_, k) => (r + (d ? k : 0)) * W + c + (d ? 0 : k)) }));
    words.forEach(w => w.cells.forEach((i, k) => { cells[i] ||= { i, r: Math.floor(i / W), c: i % W, sol: w.a[k], val: "", rev: false, bad: false, num: 0, w: [-1, -1] }; }));
    let n = 0;
    cells.forEach(cl => { if (cl && words.some(w => w.cells[0] === cl.i)) cl.num = ++n; });
    words.forEach(w => w.num = cells[w.cells[0]].num);
    words.sort((a, b) => a.d - b.d || a.num - b.num);
    words.forEach((w, wi) => w.cells.forEach(i => cells[i].w[w.d] = wi));
    letters = cells.filter(Boolean);
    secs = 0; started = false; done = false; help = [0, 0, 0]; helped = new Set();
    const s = daily && stats.cross?.[dayKey()];
    let restored = false;
    if (s && s.p === idx && typeof s.g === "string" && s.g.length === letters.length) {
      letters.forEach((cl, k) => { const ch = s.g[k]; if (/[a-z]/i.test(ch)) { cl.val = ch.toUpperCase(); cl.rev = ch !== cl.val; } });
      secs = s.t | 0; help = [0, 1, 2].map(k => s.h?.[k] | 0); helped = new Set(s.x || []); done = !!s.d; started = secs > 0 || letters.some(cl => cl.val);
      restored = true;
    }
    dir = words[0].d; sel = words[0].cells[0];
    const firstOpen = words.find(w => w.cells.some(i => !cells[i].val));
    if (firstOpen) { dir = firstOpen.d; sel = firstOpen.cells.find(i => !cells[i].val); }
    draw();
    if (done) end(false); else if (restored && started) say("Welcome back. Your letters are where you left them.");
  }

  function save() {
    if (!daily) return;
    (stats.cross ||= {})[dayKey()] = { p: idx, g: letters.map(cl => !cl.val ? "." : cl.rev ? cl.val.toLowerCase() : cl.val).join(""), t: secs, h: help, x: [...helped], d: done ? 1 : 0 };
    saveStats();
  }

  const label = w => `${w.num} ${w.d ? "Down" : "Across"}`;
  function draw() {
    const list = d => `<div><h3 class="label">${d ? "Down" : "Across"}</h3><ol>${words.map((w, wi) => w.d === d ? `<li><button class="cx-li" data-w="${wi}"><b>${w.num}</b><span>${esc(w.clue)} <small>(${w.a.length})</small></span></button></li>` : "").join("")}</ol></div>`;
    root.innerHTML = `<div class="tl-game cx">
      <div class="bar"><span>${daily ? `Today's puzzle · ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric" })}` : `Puzzle ${idx + 1} of ${all.length}`}</span>
        <button class="cx-time" aria-pressed="${!hideT}" title="Show or hide the timer">${CROSS_ICONS.clock}<span></span></button></div>
      <p class="hint cx-hint">Every answer is a word from a card. Tap a square and type; tap it again to switch between across and down.</p>
      <div class="cx-main">
        <div class="cx-left">
          <div class="cx-clue"><button class="cx-nav" data-a="prev" aria-label="Previous clue">${CROSS_ICONS.prev}</button><div class="cx-cur" aria-live="polite"><b></b><span></span></div><button class="cx-nav" data-a="next" aria-label="Next clue">${CROSS_ICONS.next}</button></div>
          <div class="cx-board"><div class="cx-grid" style="--w:${W};--h:${H}">${letters.map(cl => `<div class="cx-c" data-i="${cl.i}" style="grid-area:${cl.r + 1}/${cl.c + 1};--d:${cl.r + cl.c}">${cl.num ? `<small>${cl.num}</small>` : ""}<b></b></div>`).join("")}
            <input class="cx-in" type="text" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="next" aria-label="Crossword entry"></div></div>
          <p class="cx-say" aria-live="polite"></p>
          <div class="cx-help">
            <button class="btn" data-a="check">Check <small>+${CROSS_COST.check}s</small></button>
            <button class="btn" data-a="letter">Reveal letter <small>+${CROSS_COST.letter}s</small></button>
            <button class="btn" data-a="word">Reveal word <small>+${CROSS_COST.word}s</small></button>
          </div>
        </div>
        <div class="cx-lists">${list(0)}${list(1)}</div>
        <div class="cx-end"></div>
      </div></div>`;
    inp = $(".cx-in"); inp.value = ".";
    letters.forEach(cl => { cl.el = root.querySelector(`.cx-c[data-i="${cl.i}"]`); paintCell(cl); });
    const keep = e => e.preventDefault(); // keep focus in the entry field so the phone keyboard stays up
    const grid = $(".cx-grid");
    grid.addEventListener("mousedown", e => { if (e.target.closest(".cx-c")) keep(e); });
    grid.addEventListener("click", e => { const el = e.target.closest(".cx-c"); if (el) { pickCell(+el.dataset.i); focus(); } });
    root.querySelectorAll(".cx-nav, .cx-help .btn, .cx-li").forEach(b => b.addEventListener("mousedown", keep));
    $('[data-a="prev"]').onclick = () => { step(-1); focus(); };
    $('[data-a="next"]').onclick = () => { step(1); focus(); };
    $(".cx-cur").onclick = () => { flip(); focus(); };
    root.querySelectorAll(".cx-li").forEach(b => b.onclick = () => { goWord(+b.dataset.w); focus(); });
    $('[data-a="check"]').onclick = () => { check(); focus(); };
    $('[data-a="letter"]').onclick = () => { reveal(false); focus(); };
    $('[data-a="word"]').onclick = () => { reveal(true); focus(); };
    $(".cx-time").onclick = () => { hideT = !hideT; (stats.cross ||= {}).hide = hideT ? 1 : 0; if (!hideT) delete stats.cross.hide; saveStats(); $(".cx-time").setAttribute("aria-pressed", !hideT); clock(); };
    inp.addEventListener("input", () => {
      const v = inp.value; inp.value = "."; try { inp.setSelectionRange(1, 1); } catch {}
      if (!v.length) back(); else for (const ch of v.normalize("NFD").replace(/[^a-zA-Z]/g, "")) type(ch.toUpperCase());
    });
    inp.addEventListener("focus", () => grid.classList.add("typing"));
    inp.addEventListener("blur", () => grid.classList.remove("typing"));
    fit(); paint(); clock();
    if (fine && !done) inp.focus({ preventScroll: true });
  }

  // Size the squares from the room there is: the panel's width, and the height left above an open keyboard.
  function fit() {
    const board = $(".cx-board"); if (!board) return;
    const vh = window.visualViewport?.height || innerHeight;
    const room = vh - 57 - ($(".cx-clue")?.offsetHeight || 60) - 20, gap = 3;
    let size = Math.min(54, (board.clientWidth - gap * (W - 1)) / W);
    const byH = (room - gap * (H - 1)) / H;
    if (byH < size) size = Math.max(30, byH);
    $(".cx-grid").style.setProperty("--cell", Math.floor(size) + "px");
  }

  function paintCell(cl) {
    cl.el.lastElementChild.textContent = cl.val;
    cl.el.classList.toggle("rev", cl.rev); cl.el.classList.toggle("bad", cl.bad);
  }
  function paint() {
    const w = words[cells[sel].w[dir]], inWord = new Set(w.cells);
    letters.forEach(cl => { cl.el.classList.toggle("in", inWord.has(cl.i) && !done); cl.el.classList.toggle("sel", cl.i === sel && !done); });
    const cur = $(".cx-cur"); cur.firstElementChild.textContent = label(w); cur.lastElementChild.textContent = `${w.clue} (${w.a.length})`;
    root.querySelectorAll(".cx-li").forEach(b => {
      const lw = words[+b.dataset.w], on = lw === w && !done;
      b.classList.toggle("on", on); b.classList.toggle("full", lw.cells.every(i => cells[i].val));
      if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    const cl = cells[sel]; inp.style.gridArea = `${cl.r + 1}/${cl.c + 1}`;
    inp.setAttribute("aria-label", `${label(w)}: ${w.clue}. Letter ${w.cells.indexOf(sel) + 1} of ${w.a.length}.`);
  }
  function say(msg) { const el = $(".cx-say"); if (el) el.textContent = msg || ""; }
  function clock() {
    const b = $(".cx-time"); if (!b) return;
    b.lastElementChild.textContent = hideT ? "Timer hidden" : crossTime(secs);
    b.setAttribute("aria-label", hideT ? "Show the timer" : `Time ${crossTime(secs)}. Hide the timer`);
  }
  function focus() { if (!done && inp && document.activeElement !== inp) inp.focus({ preventScroll: true }); if (!done) cells[sel].el.scrollIntoView?.({ block: "nearest" }); }
  function begin() {
    if (started && timer) return;
    started = true;
    if (!timer) timer = setInterval(() => {
      if (mode !== "cross" || !root.contains(inp)) { clearInterval(timer); timer = 0; return; }
      if (done || document.hidden) return;
      secs++; clock(); if (secs % 15 === 0) save();
    }, 1000);
  }

  function pickCell(i) {
    if (i === sel) { flip(); return; }
    sel = i; if (cells[i].w[dir] < 0) dir = 1 - dir; paint();
  }
  function flip() { if (cells[sel].w[1 - dir] >= 0) { dir = 1 - dir; paint(); } }
  function goWord(wi) { const w = words[wi]; dir = w.d; sel = w.cells.find(i => !cells[i].val) ?? w.cells[0]; paint(); }
  function step(by) { const wi = cells[sel].w[dir]; goWord((wi + by + words.length) % words.length); }
  function move(dr, dc) {
    const d = dr ? 1 : 0; let r = cells[sel].r + dr, c = cells[sel].c + dc;
    while (r >= 0 && c >= 0 && r < H && c < W && !cells[r * W + c]) { r += dr; c += dc; }
    if (r >= 0 && c >= 0 && r < H && c < W) sel = r * W + c;
    if (cells[sel].w[d] >= 0) dir = d; else if (cells[sel].w[dir] < 0) dir = 1 - dir;
    paint();
  }

  function type(ch) {
    if (done) return;
    begin(); say("");
    const cl = cells[sel], w = words[cl.w[dir]], k = w.cells.indexOf(sel), was = cl.val;
    if (!cl.rev) {
      cl.val = ch; cl.bad = false; paintCell(cl);
      cl.el.classList.remove("pop"); void cl.el.offsetWidth; cl.el.classList.add("pop");
    }
    // On to the next empty square: later in this word, then earlier, then the next unfinished word.
    const open = w.cells.filter(i => !cells[i].val);
    const nxt = open.find(i => w.cells.indexOf(i) > k) ?? open[0];
    if (nxt != null) sel = nxt;
    else if (was && k < w.cells.length - 1) sel = w.cells[k + 1];
    else {
      const wi = cells[sel].w[dir];
      for (let n = 1; n < words.length; n++) { const o = words[(wi + n) % words.length]; if (o.cells.some(i => !cells[i].val)) { dir = o.d; sel = o.cells.find(i => !cells[i].val); break; } }
    }
    paint(); solvedYet(); if (!done) save();
  }
  function back() {
    if (done) return;
    const w = words[cells[sel].w[dir]], k = w.cells.indexOf(sel); let cl = cells[sel];
    if ((!cl.val || cl.rev) && k > 0) { sel = w.cells[k - 1]; cl = cells[sel]; }
    if (cl.val && !cl.rev) { cl.val = ""; cl.bad = false; paintCell(cl); save(); }
    say(""); paint();
  }
  function solvedYet() {
    if (letters.some(cl => !cl.val)) return;
    if (letters.every(cl => cl.val === cl.sol)) finish();
    else { say("Every square is filled, but something is off. Check will find it."); $(".cx-grid").classList.remove("nope"); void $(".cx-grid").offsetWidth; $(".cx-grid").classList.add("nope"); }
  }

  function check() {
    if (done) return;
    const filled = letters.filter(cl => cl.val && !cl.rev);
    if (!filled.length) { say("Nothing to check yet."); return; }
    begin(); help[0]++; secs += CROSS_COST.check;
    let wrong = 0;
    filled.forEach(cl => { cl.bad = cl.val !== cl.sol; if (cl.bad) wrong++; paintCell(cl); });
    say(wrong ? `${wrong} letter${wrong === 1 ? " is" : "s are"} off. They are marked in red.` : "All good so far.");
    clock(); save();
  }
  function reveal(whole) {
    if (done) return;
    const wi = cells[sel].w[dir], w = words[wi];
    const todo = (whole ? w.cells : [sel]).map(i => cells[i]).filter(cl => !cl.rev);
    if (!todo.length) { say(whole ? "That word is already revealed." : "That letter is already revealed."); return; }
    begin(); help[whole ? 2 : 1]++; secs += whole ? CROSS_COST.word : CROSS_COST.letter; helped.add(wi);
    todo.forEach((cl, n) => { cl.val = cl.sol; cl.rev = true; cl.bad = false; paintCell(cl); cl.el.style.animationDelay = n * 50 + "ms"; cl.el.classList.remove("pop", "turn"); void cl.el.offsetWidth; cl.el.classList.add("turn"); });
    setTimeout(() => todo.forEach(cl => { cl.el.style.animationDelay = ""; }), 900);
    say(whole ? `From the card: ${w.t}` : "");
    if (whole) { const o = words.find(x => x.cells.some(i => !cells[i].val)); if (o) { dir = o.d; sel = o.cells.find(i => !cells[i].val); } }
    else { const nxt = w.cells.find(i => !cells[i].val); if (nxt != null) sel = nxt; }
    clock(); paint(); solvedYet(); if (!done) save();
  }

  function finish() {
    done = true; clearInterval(timer); timer = 0;
    words.forEach((w, wi) => helped.has(wi) ? logGame(false) : logGame(true, BY_TITLE[w.t]));
    save();
    inp.blur();
    $(".cx-grid").classList.add("won");
    if (!help[1] && !help[2]) party();
    end(true);
  }
  function end(fresh) {
    const cost = help[0] * CROSS_COST.check + help[1] * CROSS_COST.letter + help[2] * CROSS_COST.word;
    const pl = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
    const used = [help[0] && pl(help[0], "check"), help[1] && pl(help[1], "revealed letter"), help[2] && pl(help[2], "revealed word")].filter(Boolean);
    const clean = !cost;
    root.querySelector(".cx").classList.add("over");
    $(".cx-grid").classList.add("solved"); paint();
    say(""); $(".cx-hint").textContent = "Solved. Every answer below opens its card.";
    const f = $(".cx-end");
    f.innerHTML = `<div class="cx-res${fresh ? " fresh" : ""}">
      <div class="cx-score"><span class="big">${crossTime(secs)}</span><span><b>${clean ? "Clean solve." : helped.size ? "Solved, with a little help." : "Solved."}</b><br>${clean ? "No checks, no reveals." : `${esc(used.join(", "))} · +${cost}s on the clock`}</span></div>
      <div class="done-btns"><button class="btn primary" data-a="more">${daily ? "Play another puzzle" : "Another puzzle"}</button><button class="btn" data-a="share">Share</button></div><p class="hint share-note" hidden></p>
      <div class="label">The answers</div>
      <ul class="cx-ans">${words.map((w, wi) => `<li class="${helped.has(wi) ? "helped" : ""}"><span><b>${w.a}</b><small>${w.t}${helped.has(wi) ? " · revealed" : ""}</small></span><button class="btn" data-w="${wi}">Open the card</button></li>`).join("")}</ul></div>`;
    f.querySelector('[data-a="more"]').onclick = () => { daily = false; let n; do n = Math.floor(Math.random() * all.length); while (all.length > 1 && n === idx); idx = n; load(); scrollTo(0, 0); };
    f.querySelectorAll(".cx-ans .btn").forEach(b => b.onclick = () => openCard(BY_TITLE[words[+b.dataset.w].t]));
    f.querySelector('[data-a="share"]').onclick = async () => {
      const rows = []; for (let r = 0; r < H; r++) { let s = ""; for (let c = 0; c < W; c++) { const cl = cells[r * W + c]; s += !cl ? "⬜" : cl.rev ? "🟨" : "🟩"; } rows.push(s); }
      const text = `Reference Cards · Mini crossword${daily ? `, ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : ""}\nSolved in ${crossTime(secs)}${clean ? ", no help" : helped.size ? ", with a little help" : ""}\n${rows.join("\n")}\n`;
      const url = `${location.origin}${location.pathname}#/go/cross`, note = f.querySelector(".share-note");
      try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(text + url); note.textContent = "Copied. Paste it to a friend."; note.hidden = false; } } catch { note.textContent = url; note.hidden = false; }
    };
  }

  gameKeys.cross = e => {
    if (done || sheetOpen || e.isComposing || !inp || !root.contains(inp)) return;
    const onBtn = e.target.closest?.("button, a"), k = e.key;
    if (/^[a-zA-Z]$/.test(k)) { e.preventDefault(); type(k.toUpperCase()); }
    else if (k === "Backspace" || k === "Delete") { e.preventDefault(); back(); }
    else if (k === "ArrowLeft") { e.preventDefault(); move(0, -1); }
    else if (k === "ArrowRight") { e.preventDefault(); move(0, 1); }
    else if (k === "ArrowUp") { e.preventDefault(); move(-1, 0); }
    else if (k === "ArrowDown") { e.preventDefault(); move(1, 0); }
    else if (k === "Tab") {
      // Tab walks the clues; at either end (or from a button) it behaves normally, so the keyboard is never trapped.
      const wi = cells[sel].w[dir];
      if (onBtn || (e.shiftKey ? wi === 0 : wi === words.length - 1)) return;
      e.preventDefault(); step(e.shiftKey ? -1 : 1); focus();
    }
    else if ((k === "Enter" || k === " ") && !onBtn) { e.preventDefault(); flip(); }
  };

  const onSize = () => { if (mode !== "cross") { crossLive.off?.(); crossLive.off = null; return; } fit(); };
  addEventListener("resize", onSize); window.visualViewport?.addEventListener("resize", onSize);
  crossLive.off = () => { removeEventListener("resize", onSize); window.visualViewport?.removeEventListener("resize", onSize); clearInterval(timer); timer = 0; };
  load();
}
