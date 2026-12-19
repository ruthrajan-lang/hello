// Twenty questions: the app keeps a card secret and answers yes/no questions; or you keep one and the app asks.
// TWENTY_KINDS files every card under a short code: kind (p person or character, e event, w work, i idea, s saying or word,
// l place, t thing), region (N North America, E Europe, A Asia, M Middle East & Africa, L Latin America, G none in particular),
// then flags: f from a story (fiction, myth, legend, scripture), n named after someone, c war or battle, w woman, q a famous line, a an animal in it.
const TWENTY_KINDS = {
  "eA":"The Meiji Restoration|The 47 Ronin|The Salt March|The Partition of India|The Great Leap Forward|The Cultural Revolution|The Tunguska event|Krakatoa",
  "eAc":"The Opium Wars|Hiroshima|The Tet Offensive|The Taiping Rebellion|The Boxer Rebellion|The Killing Fields|The Long March",
  "eAn":"Zheng He's treasure fleet",
  "eE":"The Black Death|The Irish Potato Famine|The fall of the Berlin Wall|Chernobyl|Tulip mania|South Sea Bubble|The Ides of March|The Spanish Inquisition|The Princes in the Tower|Bonfire of the vanities|The Gunpowder Plot|The Great Fire of London|The Lisbon earthquake|The first test-tube baby",
  "eEa":"Mad cow disease",
  "eEc":"The Spanish Armada|The storming of the Bastille|The Reign of Terror|The Charge of the Light Brigade|The Christmas truce|The Treaty of Versailles|D-Day|The Berlin Airlift|The 300 Spartans|The Siege of Vienna|1066|The Battle of Agincourt|The Wars of the Roses|The Easter Rising|The October Revolution|Nuremberg trials",
  "eEn":"The Marshall Plan|Socrates and the hemlock|John Snow's pump|Galileo's Leaning Tower experiment|Jesse Owens in Berlin",
  "eEnac":"Hannibal crossing the Alps",
  "eEnc":"Napoleon's retreat from Moscow|The assassination of Franz Ferdinand|The Zimmermann Telegram",
  "eEnf":"Alfred and the burnt cakes|King Canute and the tide|Mozart and Salieri",
  "eG":"The Spanish flu|Smallpox eradication|Pluto's demotion|Y2K|The Middle Passage|The Year Without a Summer|Live Aid|The dress",
  "eGa":"Cane toads",
  "eL":"Día de los Muertos",
  "eLc":"The Bay of Pigs|The Cuban Missile Crisis|The Haitian Revolution|The Mexican Revolution",
  "eLnc":"Atahualpa's ransom",
  "eM":"The Scramble for Africa|Apartheid|The Iran hostage crisis|The first heart transplant",
  "eMc":"The Crusades|The fall of Constantinople|The Suez Crisis|The Six-Day War|The Rwandan genocide|The Battle of Adwa",
  "eN":"Watergate|Woodstock|The Salem witch trials|The Boston Tea Party|The Louisiana Purchase|The Trail of Tears|The Gold Rush|The Gilded Age|Prohibition|The Dust Bowl|The New Deal|Kent State|War of the Worlds broadcast|Black Tuesday|War of the currents|Stanford prison experiment|Marshmallow test|Robbers Cave experiment|Bobo doll experiment|The Lost Colony of Roanoke|Manhattan for $24|The Seneca Falls Convention|Juneteenth|Reconstruction|The Triangle Shirtwaist fire|The Roaring Twenties|The Little Rock Nine|Bloody Sunday at Selma|Stonewall|9/11|The Tuskegee study|Ether Day|The discovery of insulin|Challenger disaster|SpaceX rocket landing|The birth of hip-hop|The Day the Music Died|The M*A*S*H finale|Miracle on Ice|The Shot Heard 'Round the World|The dot-com bubble|The Mother of All Demos|The McDonald's hot coffee case|Citizens United",
  "eNa":"The first computer bug|Rat Park|Colony collapse disorder|Starlings in Central Park",
  "eNc":"Fort Sumter|Appomattox",
  "eNn":"McCarthyism|The Milgram experiment|Seward's Folly|Asch conformity experiment|Little Albert|Rosenhan experiment|The Dred Scott decision|Jim Crow|The Lindbergh kidnapping|Brown v. Board of Education|Roe v. Wade|Franklin's kite|Dylan goes electric|Babe Ruth's called shot|Michael Jordan's flu game|Marbury v. Madison|The O.J. Simpson trial|Gideon v. Wainwright|Loving v. Virginia|Obergefell v. Hodges|Bush v. Gore|New York Times v. Sullivan",
  "eNna":"Harlow's monkeys|The Scopes Monkey Trial",
  "eNnc":"Paul Revere's midnight ride|Custer's Last Stand|Washington crossing the Delaware|John Brown's raid|Sherman's March to the Sea|Korematsu v. United States",
  "iA":"Karma|Nirvana|The Tao|Uncanny valley|Umami|Kaizen|Haiku|The Mandate of Heaven",
  "iAc":"The domino theory",
  "iAna":"Zhuangzi's butterfly dream",
  "iE":"Brutalism|Stockholm syndrome|The invisible hand|Tabula rasa|The noble savage|Categorical imperative|Hedonism|Nihilism|The absurd|Is–ought problem|Thesis, antithesis, synthesis|Golden mean|Panopticon|Id, ego and superego|The talking cure|Catharsis|The collective unconscious|The Enlightenment|The four humors|The metric system|Spaghetti western|Impressionism|The 80/20 rule|Short selling|IPO",
  "iEn":"Plato's cave|Occam's razor|Freudian slip|Copernican revolution|Newton's apple|Turing test|Gresham's law|Pascal's wager|Socratic method|Russell's teapot|Schopenhauer's pessimism|Higgs boson|Doppler effect|Mendel's peas|Semmelweis reflex|Fibonacci sequence|Fermat's Last Theorem|Baader–Meinhof phenomenon|Parkinson's law|Zeigarnik effect|Dunbar's number|McGurk effect|Goodhart's law|Napoleon complex|Piaget's stages|The Maillard reaction|Newton's third law|Avogadro's number|Fahrenheit vs. Celsius|Beaufort scale|Simpson's paradox|Bayes' theorem|Gödel's incompleteness theorems",
  "iEna":"Schrödinger's cat|Pavlov's dog|Buridan's ass",
  "iEnf":"Ship of Theseus|Oedipus complex",
  "iEnfa":"Achilles and the tortoise",
  "iG":"E = mc²|Big Bang|Placebo effect|Uncertainty principle|Quantum leap|Tragedy of the commons|Conspicuous consumption|Planned obsolescence|Sunk cost fallacy|Prisoner's dilemma|Brain in a vat|The trolley problem|The Golden Rule|Entropy|Half-life|The speed of light|Light-year|Black hole|Critical mass|The periodic table|The ozone hole|The double helix|Herd immunity|Superbugs|Left-brained vs. right-brained|Dark matter|Plate tectonics|The greenhouse effect|Pi|Golden ratio|Gambler's fallacy|The Singularity|Confirmation bias|Anchoring|Availability heuristic|Loss aversion|Bystander effect|Cognitive dissonance|Halo effect|IKEA effect|Spotlight effect|Impostor syndrome|Survivorship bias|Groupthink|Learned helplessness|Fundamental attribution error|Hindsight bias|The paradox of choice|Flow|Self-fulfilling prophecy|Framing effect|Endowment effect|Mere-exposure effect|Cocktail party effect|Power posing|Ego depletion|The magical number seven|Pratfall effect|Planning fallacy|Hot hand|Forgetting curve|Peak–end rule|Projection|Denial|Repressed memories|Introvert vs. extrovert|The Big Five|Type A personality|Cognitive behavioral therapy|The five stages of grief|Attachment styles|Love languages|Psychopath vs. sociopath|Hysteria|Codependency|Boundaries|Trauma bonding|Burnout|Seasonal affective disorder|Lobotomy|Intermittent reinforcement|Nature vs. nurture|IQ and the bell curve|Identity crisis|Midlife crisis|Theory of mind|Mirror neurons|Emotional intelligence|Growth mindset|The 10,000-hour rule|Inner child|Bloodletting|Gut microbiome|Circadian rhythm|REM sleep|Fight or flight|Photosynthesis|Keystone species|Coral bleaching|Epigenetics|Germ theory|Relativity|Time dilation|Twin paradox|Absolute zero|The multiverse|String theory|Punk rock|Dead Internet theory|Statute of limitations|Base rate fallacy|Regression to the mean|The birthday paradox|Law of large numbers|Exponential growth|Margin of error|False dichotomy|Mean vs. median|Creative destruction|Opportunity cost|Compound interest|Disruptive innovation",
  "iGa":"Butterfly effect|Black swan|The asteroid that killed the dinosaurs|The invisible gorilla|The sixth extinction|Infinite monkey theorem",
  "iGc":"Mutually assured destruction",
  "iGn":"Pygmalion effect|Matthew effect|Mitochondrial Eve",
  "iLna":"Darwin's finches",
  "iM":"Ubuntu",
  "iMn":"Mandela effect",
  "iN":"Manifest Destiny|Trickle-down economics|Civil disobedience|Cold fusion|Hawthorne effect|Hurricane names|Film noir|Method acting|Grunge|Eminent domain|Class action|Texas sharpshooter fallacy|Six Sigma|Brainstorming",
  "iNn":"Dunning–Kruger effect|Maslow's hierarchy|The Overton window|Murphy's law|Moore's law|Ponzi scheme|Laffer curve|Fermi paradox|Drake equation|Richter scale|Monty Hall problem|Barnum effect|Peter principle|Hanlon's razor|Ben Franklin effect|Yerkes–Dodson law|Kinsey scale|The Bechdel test|The Streisand effect|Hemingway's iceberg theory|Godwin's law|Poe's law|Miranda rights|Nash equilibrium|Brooks's law",
  "lA":"The Great Wall of China|The Taj Mahal|The Forbidden City|The Bodhi tree",
  "lAf":"Shangri-La|Xanadu",
  "lE":"Pompeii|Stonehenge",
  "lEc":"The Maginot Line",
  "lEf":"Utopia|Camelot",
  "lEn":"The Eiffel Tower",
  "lGf":"Atlantis",
  "lL":"Machu Picchu|The Panama Canal",
  "lLf":"El Dorado",
  "lM":"Timbuktu|The Great Pyramid|Great Zimbabwe|The House of Wisdom",
  "lMf":"The Tower of Babel",
  "lN":"Studio 54|Ellis Island|Haight-Ashbury|Route 66|Area 51|Silicon Valley|The Hollywood sign|Times Square|Madison Avenue|Mount Rushmore",
  "lNf":"The Bermuda Triangle",
  "pA":"Tank Man|Confucius|Akbar the Great|Ai Weiwei|Ashoka",
  "pAc":"Genghis Khan",
  "pAfa":"The Monkey King",
  "pAw":"Yayoi Kusama",
  "pE":"Salvador Dalí|Banksy|Hieronymus Bosch|Vermeer|Christo and Jeanne-Claude|Damien Hirst|Caravaggio|Nietzsche|The Medici|Jack the Ripper|Marco Polo|Captain Cook|Charlemagne|Leif Erikson|The Borgias|Ivan the Terrible|Peter the Great|Rasputin|Yuri Gagarin|Andrew Wakefield|Alfred Nobel and dynamite",
  "pEc":"Attila the Hun|Vlad the Impaler",
  "pEf":"Sisyphus|Icarus|Narcissus|Robin Hood|William Tell|Scrooge|Mr. Darcy|Heathcliff|Peter Pan|Sherlock Holmes",
  "pEfa":"The Cheshire Cat",
  "pEfw":"Cassandra|Lady Macbeth",
  "pEw":"Marie Antoinette|Marie Curie|Ada Lovelace|Lady Godiva|Bloody Mary|The Virgin Queen|Catherine the Great|Suffragettes|The People's Princess|Agatha Christie",
  "pEwa":"Jane Goodall",
  "pEwc":"Joan of Arc|The Lady with the Lamp",
  "pEwf":"Pope Joan",
  "pL":"Che Guevara",
  "pLc":"Simón Bolívar",
  "pLw":"Frida Kahlo|Mothers of the Plaza de Mayo",
  "pM":"King Tut|Suleiman the Magnificent|Nelson Mandela|Rumi|Cyrus the Great|Mansa Musa|Ibn Battuta",
  "pMc":"Saladin|Shaka Zulu",
  "pMfw":"Scheherazade",
  "pMw":"Cleopatra",
  "pN":"Jackson Pollock|Andy Warhol|Mark Rothko|Jeff Koons|Frank Lloyd Wright|Lewis and Clark|Bernie Madoff|Phineas Gage|H.M.|Jonas Salk|The Wright brothers|Basquiat|Keith Haring|Jackie Robinson|Rockefeller",
  "pNc":"Benedict Arnold",
  "pNf":"Atticus Finch",
  "pNfw":"Mrs. Robinson|Pollyanna",
  "pNfwc":"Rosie the Riveter",
  "pNw":"Georgia O'Keeffe|Ayn Rand|Pocahontas|Rosa Parks|Henrietta Lacks|Typhoid Mary|Amelia Earhart|Hedy Lamarr|Toni Morrison|Emily Dickinson|Julia Child",
  "sAa":"White elephant|Doge",
  "sAc":"Kamikaze",
  "sAqf":"All your base are belong to us",
  "sE":"Fiddling while Rome burns|Renaissance man|Divorced, beheaded, died|Sputnik moment|Bedlam|Survival of the fittest|First, do no harm|Laconic|Bread and circuses|Byzantine|Stoic|Cynic|Leap of faith|The banality of evil|Anal-retentive|Schadenfreude|Defenestration|Scurvy and limeys|Beatlemania|Rule of thumb|Steal someone's thunder|Serendipity|Hat trick|Quid pro quo|Deus ex machina|Zeitgeist|Persona non grata|Déjà vu|Doppelgänger|Habeas corpus|Reading the riot act|No true Scotsman|Burning platform|Bikeshedding",
  "sEa":"Lame duck|Red herring|Bull vs. bear market",
  "sEc":"Crossing the Rubicon|Meeting your Waterloo|No man's land|Blitzkrieg|Dunkirk spirit|The Iron Curtain|Keep Calm and Carry On|Fifth column|Marathon|Vandalism|Going berserk",
  "sEf":"Star-crossed lovers|The green-eyed monster|A pound of flesh|The madwoman in the attic|The mad tea party|Lilliputian|The circles of hell|Muggle|42|The world's my oyster|Salad days|Wearing your heart on your sleeve|Hoist with his own petard|Protesting too much",
  "sEfa":"Down the rabbit hole|Wild-goose chase",
  "sEn":"Kafkaesque|Orwellian|Proust's madeleine|Machiavellian|Potemkin village|Luddite|Victorian|Boycott|Sandwich|Chauvinism|Bowdlerize|Spoonerism|Pasteurized|Malthusian|Draconian|Epicurean|Platonic love|Dickensian|Hobson's choice",
  "sEnc":"Pyrrhic victory|Quisling",
  "sEnf":"Achilles' heel|Faustian bargain|The Midas touch|Sword of Damocles|Tantalize|Malapropism|Mentor|Panglossian|Paul is dead",
  "sEq":"Ich bin ein Berliner|Tear down this wall|Eureka!|“And yet it moves”|Standing on the shoulders of giants|In the long run we are all dead|Workers of the world, unite!|Opium of the people|I think, therefore I am|Nasty, brutish, and short|Man is born free|The greatest good for the greatest number|Whereof one cannot speak|The unexamined life|One is not born a woman|Will no one rid me of this turbulent priest?|Warts and all|L'état, c'est moi|Carpe diem",
  "sEqc":"Peace for our time|We shall fight on the beaches|Veni, vidi, vici",
  "sEqf":"“Hell is other people”|“To be, or not to be”|“Please, sir, I want some more”|“Happy families are all alike”|“My precious”|“Let's kill all the lawyers”|The winter of our discontent|All the world's a stage|Have you tried turning it off and on again?",
  "sEqn":"More popular than Jesus",
  "sG":"The powerhouse of the cell|I'm so OCD|Schizophrenic|Amygdala hijack|Dopamine hit|FOMO|Runner's high|Top of the food chain|The missing link|The five-second rule|MacGuffin|Eternal September|OK boomer|Doomscrolling|Enshittification|Distracted boyfriend|Correlation is not causation|P-hacking|Statistically significant|Zero-sum game|Straw man|Ad hominem|Begging the question|Slippery slope|Elevator pitch",
  "sGa":"Lizard brain|Pecking order|Dead cat bounce",
  "sGf":"Gaslighting",
  "sGn":"In 1492, Columbus sailed the ocean blue|Narcissist|Rickrolling",
  "sGq":"Spooky action at a distance",
  "sL":"Banana republic|The Hand of God",
  "sLc":"Burn the boats",
  "sM":"A mecca for",
  "sMa":"Dead as a dodo",
  "sMf":"Gordian knot|Shibboleth|The Good Samaritan|The prodigal son|Forbidden fruit|The writing on the wall|The Four Horsemen of the Apocalypse|Road to Damascus|Washing your hands of it|By the skin of my teeth|Casting the first stone|Armageddon",
  "sMfa":"Scapegoat|Wolf in sheep's clothing",
  "sMnf":"The patience of Job|A Judas kiss|Doubting Thomas|The judgment of Solomon",
  "sMnfc":"David and Goliath",
  "sMq":"An eye for an eye",
  "sMqf":"Am I my brother's keeper?|Let my people go|Turn the other cheek",
  "sMqn":"Dr. Livingstone, I presume?",
  "sN":"“Till the fat lady sings”|Filibuster|Smoke-filled room|Too big to fail|Patient zero|Passive-aggressive|Robber barons|Separate but equal|Famous for being famous|The Simpsons predicted it|Video killed the radio star|Farm to table|The whole nine yards|OK|Skid row|The 1 percent|Black Friday|Reality distortion field|The garage startup|Pleading the Fifth|Double jeopardy|Beyond a reasonable doubt|Fruit of the poisonous tree|The Twinkie defense|Golden parachute|Glass ceiling|Drinking the Kool-Aid|Blue chip|Poison pill",
  "sNa":"Dark horse|Forty acres and a mule|Jumbo|This is fine|Catfishing|Eating your own dog food|Cash cow",
  "sNf":"The man behind the curtain|Taking the red pill|Down at the crossroads|A show about nothing|Redshirt",
  "sNfa":"Jump the shark|Unicorn",
  "sNn":"Gerrymandering|Maverick|Elvis has left the building|Hooverville|Elvis the Pelvis|Hail Mary pass|Leeroy Jenkins",
  "sNnc":"Kilroy was here",
  "sNnf":"Who shot J.R.?|Keeping up with the Joneses|The Curse of the Bambino",
  "sNq":"No taxation without representation|Give me liberty or give me death|Four score and seven years ago|Nothing to fear but fear itself|I Have a Dream|One small step|Speak softly and carry a big stick|The buck stops here|Read my lips|Houston, we have a problem|Where's the beef?|We hold these truths to be self-evident|Oh, the humanity!|What hath God wrought|Put a ring on it|“I contain multitudes”|Move fast and break things|Don't be evil|Shouting fire in a crowded theater|I know it when I see it|Lies, damned lies, and statistics",
  "sNqa":"Float like a butterfly, sting like a bee|On the Internet, nobody knows you're a dog",
  "sNqc":"Remember the Alamo|A date which will live in infamy|Remember the Maine|Now I am become Death",
  "sNqf":"Greed is good|We're not in Kansas anymore|Frankly, my dear, I don't give a damn|I'll be back|More cowbell|“So it goes”",
  "sNqfa":"You're gonna need a bigger boat|“Nevermore”",
  "sNqfn":"Luke, I am your father|Beam me up, Scotty",
  "sNqn":"Other than that, Mrs. Lincoln, how was the play?|Mr. Watson, come here|Say it ain't so, Joe",
  "tA":"The Terracotta Army|The Silk Road|Tamagotchi",
  "tE":"Bauhaus|Helvetica|Magna Carta|Penicillin|The 95 Theses|The Domesday Book|The plague doctor|Thalidomide|Neanderthal|Velcro|Large Hadron Collider|Michelin star|IKEA|Lego|The little black dress|The bikini|The miniskirt",
  "tEa":"Dolly the sheep|Laika",
  "tEc":"The Knights Templar|The Lusitania|The Enigma machine",
  "tEf":"Piltdown Man",
  "tEfac":"Trojan horse",
  "tEn":"The Birkin bag|Chanel No. 5|Gutenberg's printing press|Rorschach test|Bunsen burner|Rubik's Cube|Peach Melba",
  "tEna":"Clever Hans",
  "tEnf":"Pandora's box",
  "tG":"The Titanic|CRISPR|The Human Genome Project|mRNA vaccines|The appendix|Quinine and the gin and tonic|X-rays|The World Wide Web|Bitcoin|The International Space Station|Total solar eclipse|The Northern Lights|Supernova|Neutron star|Quasar|El Niño|The jet stream|The 27 Club",
  "tGa":"Tardigrades|The immortal jellyfish|Lemmings",
  "tGn":"Halley's Comet|Kuiper belt",
  "tL":"The Inca road system|The Maya calendar",
  "tLn":"Caesar salad",
  "tM":"The Rosetta Stone|The Benin Bronzes",
  "tMn":"Lucy",
  "tMnfa":"Noah's ark",
  "tN":"The Mayflower|The Underground Railroad|The Emancipation Proclamation|Tammany Hall|Enron|The Voyager Golden Record|Deep Blue|The golden spike|The iron lung|The Pill|Prozac|Kudzu|The AIDS Quilt|Mars Climate Orbiter|The microwave oven|Teflon|Nylon|Kevlar|The transistor|ARPANET|The first iPhone|Opportunity rover|Motown|Spam|TV dinner|The Coca-Cola formula|Title IX|Monopoly|The Model T|The tuxedo|Theranos|Clippy|RICO|Skunk Works|Hedge fund",
  "tNa":"The Pony Express",
  "tNc":"The Pentagon Papers",
  "tNn":"The Eames chair|Hubble Space Telescope|Myers–Briggs|Skinner box|Listerine|Edison's light bulb|James Webb Space Telescope|The Hays Code|Barbie|Six Degrees of Kevin Bacon|Eggs Benedict|The Dow|Levi's jeans|The Rachel",
  "tNna":"Martha, the last passenger pigeon|Koko the gorilla",
  "wA":"The Kama Sutra",
  "wAc":"The Art of War",
  "wAf":"Rashomon|The Bhagavad Gita",
  "wAnf":"The Tale of Genji",
  "wE":"“The Scream”|Ride of the Valkyries|The Starry Night|The Sistine Chapel ceiling|The Last Supper|The Thinker",
  "wEc":"Guernica",
  "wEf":"Lord of the Flies|The Seventh Seal|La Dolce Vita|Brave New World|The Odyssey|Crime and Punishment|Les Misérables|Treasure Island|Paradise Lost|The Canterbury Tales|The Little Prince",
  "wEfa":"Animal Farm",
  "wEn":"Duchamp's “Fountain”|Beethoven's Fifth|Marcus Aurelius' “Meditations”|Mona Lisa|Michelangelo's David",
  "wEnf":"Don Quixote|Frankenstein|Jekyll and Hyde|Ulysses|Waiting for Godot|King Lear|The Count of Monte Cristo|Madame Bovary|Robinson Crusoe|Dracula|Beowulf|Pygmalion",
  "wLf":"One Hundred Years of Solitude|The Library of Babel",
  "wMa":"Gorillas in the Mist",
  "wMf":"Things Fall Apart",
  "wN":"4′33″|Walden|Self-Reliance|Pale Blue Dot|Silent Spring|Earthrise|Kind of Blue|Nighthawks|American Gothic|The road not taken|Apple's “1984” ad",
  "wNf":"Catch-22|Psycho|The Catcher in the Rye|On the Road|The Scarlet Letter|Casablanca|The Godfather|2001: A Space Odyssey|The Shining|Sunset Boulevard|The Twilight Zone|The Grapes of Wrath|Fahrenheit 451|The Handmaid's Tale|Invisible Man|The Old Man and the Sea|Infinite Jest",
  "wNfa":"Moby-Dick|Groundhog Day|Of Mice and Men",
  "wNn":"Whistler's Mother|Beeple's $69 million NFT",
  "wNnf":"Lolita|The Great Gatsby|Citizen Kane|The Truman Show|Dr. Strangelove|Huckleberry Finn"
};
const TWENTY_KIND_NAMES = { p: "a person or character", e: "an event", w: "a work", i: "an idea", s: "a saying, word or expression", l: "a place", t: "a thing" };
const TWENTY_REGIONS = { N: "North America", E: "Europe", A: "Asia", M: "the Middle East or Africa", L: "Latin America", G: "no one part of the world" };
const TWENTY_AREAS = [
  ["the arts and design", ["Art", "Music", "Design", "Style"]],
  ["stories, screens and pop culture", ["Books", "Film", "Pop Culture", "Myth"]],
  ["history, war and politics", ["History", "War", "Ancient World", "Politics"]],
  ["science, numbers and tech", ["Science", "Internet & Tech", "Numbers & Logic"]],
  ["the mind and big ideas", ["Psychology", "Philosophy"]],
  ["money, law and work", ["Money", "Law", "Work & Jargon"]],
  ["words and phrases", ["Word Origins", "Famous Phrases"]],
  ["places, faith, food and sports", ["Places", "Religion", "World Cultures", "Food", "Sports"]],
];
const TWENTY_GROUPS = ["What is it?", "When?", "Where?", "Topic?", "How well known?", "Other"];
const TWENTY_DEFAULT = { Books: "wG", Film: "wG", Art: "wG", Music: "wG", Places: "lG", History: "eG", War: "eGc", Politics: "eG", Sports: "eG", "Ancient World": "eG", Myth: "pEf",
  "Word Origins": "sG", "Famous Phrases": "sG", "Pop Culture": "sG", "Internet & Tech": "sG", "Work & Jargon": "sG", Food: "tG", Style: "tG", Design: "tG" };

// Everything the questions can ask about: each card's attributes, and the list of yes/no questions.
// A question's test returns true, false, or null ("no date") for the year questions on undated cards.
function twentyModel(cards) {
  const code = {};
  for (const k in TWENTY_KINDS) for (const t of TWENTY_KINDS[k].split("|")) code[t] = k;
  const A = new Map();
  for (const c of cards) {
    const k = code[c.t] || TWENTY_DEFAULT[c.cat] || "iG";
    const key = c.t.replace(/^[^A-Za-z0-9]+/, "").replace(/^(The|A|An)\s+/i, "");
    A.set(c, { kind: k[0], reg: k[1], fl: k.slice(2), first: (key[0] || "").toUpperCase(), words: c.t.trim().split(/\s+/).length });
  }
  const Q = [], add = (g, id, q, f, extra) => Q.push({ g, id, q, f, ...extra });
  const kind = k => (c, a) => a.kind === k, flag = x => (c, a) => a.fl.includes(x);
  add(0, "kp", "Is it a person or a character?", kind("p"));
  add(0, "real", "Is it a real person?", (c, a) => a.kind === "p" && !a.fl.includes("f"));
  add(0, "woman", "Is it a woman or a girl?", (c, a) => a.kind === "p" && a.fl.includes("w"));
  add(0, "ke", "Is it an event, something that happened?", kind("e"));
  add(0, "kw", "Is it a work: a book, film, artwork or piece of music?", kind("w"));
  add(0, "ki", "Is it an idea: a concept, theory, effect or law?", kind("i"));
  add(0, "ks", "Is it a saying, a word or an expression?", kind("s"));
  add(0, "quote", "Is it a famous line someone said or wrote?", flag("q"));
  add(0, "kl", "Is it a place, a building or a monument?", kind("l"));
  add(0, "kt", "Is it a thing: an object, invention, product, creature or group?", kind("t"));
  const yr = (id, q, f) => add(1, id, q, c => c.y == null ? null : f(c.y), { year: true });
  yr("bc", "Is it from BC?", y => y < 0);
  yr("b1000", "Is it from before the year 1000?", y => y < 1000);
  yr("b1500", "Is it from before 1500?", y => y < 1500);
  yr("b1800", "Is it from before 1800?", y => y < 1800);
  yr("b1900", "Is it from before 1900?", y => y < 1900);
  yr("c20", "Is it from the 20th century?", y => y >= 1900 && y < 2000);
  yr("a1950", "Is it from after 1950?", y => y > 1950);
  yr("a1980", "Is it from after 1980?", y => y > 1980);
  yr("a2000", "Is it from this century?", y => y >= 2000);
  for (const r of "NEAML") add(2, "r" + r, `Is it tied to ${TWENTY_REGIONS[r]}?`, (c, a) => a.reg === r);
  add(2, "rG", "Is it tied to no one part of the world?", (c, a) => a.reg === "G");
  TWENTY_AREAS.forEach(([name, cats], n) => add(3, "area" + n, `Is it about ${name}?`, c => cats.includes(c.cat), { sub: cats.join(", ") }));
  for (const cat of [...new Set(cards.map(c => c.cat))].sort()) add(3, "cat:" + cat, cat, c => c.cat === cat, { single: true, full: `Is the topic ${cat}?` });
  add(4, "d2", "Would most people know it?", c => c.d <= 2);
  add(4, "d1", "Does just about everyone know it?", c => c.d <= 1);
  add(4, "d4", "Is it a deep cut that few people know?", c => c.d >= 4);
  add(5, "story", "Does it come from a story: fiction, myth, legend or scripture?", flag("f"));
  add(5, "name", "Is the title someone’s name, or named after someone?", (c, a) => a.kind === "p" || a.fl.includes("n"));
  add(5, "war", "Does it involve a war or a battle?", flag("c"));
  add(5, "animal", "Is there an animal in it?", flag("a"));
  add(5, "w1", "Is the title a single word?", (c, a) => a.words === 1, { title: true });
  add(5, "w3", "Is the title three words or longer?", (c, a) => a.words >= 3, { title: true });
  add(5, "the", "Does the title start with “The”?", c => /^The\s/.test(c.t), { title: true });
  const span = (lo, hi) => (c, a) => a.first >= lo && a.first <= hi;
  add(5, "am", "Does the title start with A to M? (Skip a leading “The.”)", span("A", "M"), { title: true });
  add(5, "af", "Does the title start with A to F?", span("A", "F"), { title: true });
  add(5, "ns", "Does the title start with N to S?", span("N", "S"), { title: true });
  const ans = (q, c) => q.f(c, A.get(c));
  const splits = (q, list) => { const v = ans(q, list[0]); return list.some(c => ans(q, c) !== v); };
  const beforeYear = y => ({ g: 1, id: "by" + y, year: true, q: `Is it from before ${typeof fmtYear === "function" ? fmtYear(y) : y}?`, f: c => c.y == null ? null : c.y < y });
  return { A, Q, ans, splits, beforeYear };
}
const twentyWord = v => v === null ? "No date" : v ? "Yes" : "No";

function startTwenty() {
  const root = document.getElementById("twenty");
  const MAXQ = 20, SHOW_AT = 40, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const M = twentyModel(ALL), easySet = ALL.filter(c => c.d <= 2);
  const saved = stats.twenty ||= {};
  let easy = saved.easy !== false, timers = [];
  const later = (fn, ms) => timers.push(setTimeout(() => { if (mode === "twenty") fn(); }, ms));
  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "");
  const find = (list, text, max = 8) => { const t = norm(text).trim(); if (!t) return []; const a = [], b = []; for (const c of list) { const n = norm(c.t), i = n.indexOf(t); if (i === 0 || (i > 0 && n[i - 1] === " ")) a.push(c); else if (i > 0) b.push(c); } return [...a, ...b].slice(0, max); };
  // Counts glide to their new value.
  function tween(el, from, to) {
    if (calm || from === to) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 500 + Math.min(500, Math.abs(from - to));
    (function step(t) { if (mode !== "twenty" || !el.isConnected) return; const p = Math.min(1, (t - t0) / dur), e = 1 - (1 - p) ** 3; el.textContent = Math.round(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); })(t0);
  }
  // A name box with suggestions, used for guessing and for telling the app what you had in mind.
  function nameBox(wrap, getList, onPick) {
    const input = wrap.querySelector("input"), list = wrap.querySelector(".tw-sug"); let hits = [], at = 0, chosen = null;
    const draw = () => {
      list.innerHTML = hits.map((c, n) => `<li role="option" aria-selected="${n === at}"><button type="button" tabindex="-1" data-n="${n}">${c.t}<small>${esc(c.cat)}</small></button></li>`).join("");
      list.hidden = !hits.length;
      list.querySelectorAll("button").forEach(b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => choose(hits[b.dataset.n]); });
    };
    const choose = c => { chosen = c; input.value = c.t.replace(/[“”]/g, ""); hits = []; draw(); onPick(c); };
    input.oninput = () => { chosen = null; hits = find(getList(), input.value); at = 0; draw(); onPick(null); };
    input.onblur = () => later(() => { hits = []; draw(); }, 120);
    input.onkeydown = e => {
      if (e.key === "Escape") { e.stopPropagation(); if (hits.length) { hits = []; draw(); } else input.blur(); }
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (hits.length) { e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length; draw(); } }
      else if (e.key === "Enter") { e.preventDefault(); if (hits.length) choose(hits[at]); else if (chosen) wrap.querySelector("[data-go]")?.click(); }
    };
    return { set: c => choose(c), clear: () => { input.value = ""; chosen = null; hits = []; draw(); onPick(null); }, get: () => chosen, input };
  }
  const cardFace = c => `<div class="tw-card"><div class="tw-pic" style="background-color:${tint(c.cat)}">${svg(emo(c.cat))}</div>
    <div class="tw-ct"><div class="label">${esc(c.cat)}</div><h2>${c.t}</h2><p class="tw-m">${esc(c.m)}</p><p>${c.gist}</p></div></div>`;

  /* ---------- Start screen ---------- */
  function home() {
    stop(); gameKeys.twenty = null;
    const best = stats.best?.twenty || 0;
    root.innerHTML = `<div class="tl-game tw tw-home"><div class="mf-card">
      <div class="tw-mark" aria-hidden="true"><span>?</span></div>
      <h2 class="tw-h">Twenty questions</h2>
      <p class="tw-how">I pick a card and keep it secret. Ask yes or no questions to narrow it down, then name it.<br>The fewer questions you use, the higher your score. A wrong guess costs two.</p>
      <div class="tw-set" role="radiogroup" aria-label="Which cards">
        <button role="radio" data-e="1"><b>Well-known cards</b><small>${easySet.length} cards most people have heard of</small></button>
        <button role="radio" data-e="0"><b>Every card</b><small>All ${ALL.length}, deep cuts included</small></button></div>
      <div class="done-btns"><button class="btn primary" data-go>I’ll ask the questions</button><button class="btn" data-rev>You ask, I’ll think of one</button></div>
      <p class="hint tw-best">${best ? `Your best: solved with ${plural(best, "question")} to spare.` : "Solve it in ten questions or fewer for confetti."}</p></div></div>`;
    const sets = root.querySelectorAll(".tw-set button");
    const mark = () => sets.forEach(b => { const on = (b.dataset.e === "1") === easy; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; });
    sets.forEach(b => { b.onclick = () => { easy = b.dataset.e === "1"; saved.easy = easy; saveStats(); mark(); b.focus(); };
      b.onkeydown = e => { if (/^Arrow/.test(e.key)) { e.preventDefault(); [...sets].find(x => x !== b).click(); } }; });
    mark();
    root.querySelector("[data-go]").onclick = play;
    root.querySelector("[data-rev]").onclick = reverse;
  }

  /* ---------- You ask: the app keeps a secret card ---------- */
  function play() {
    stop();
    const set = easy ? easySet : ALL, secret = pick(set);
    let left = MAXQ, remaining = set.slice(), tab = 0, busy = false, over = false, guess = null;
    const asked = new Set(), log = [];
    try { if (localStorage.getItem("twenty.debug")) window.twentyDebug = { secret: secret.t, remaining: () => remaining.map(c => c.t) }; } catch (e) {}
    const order = shuffle(set.map((c, n) => n)), dotOf = new Map(set.map((c, n) => [c, order[n]]));
    root.innerHTML = `<div class="tl-game tw tw-play">
      <div class="tw-top">
        <div class="tw-count" aria-live="polite"><b>${set.length}</b><span>cards fit</span></div>
        <div class="tw-left"><div class="tw-pips" aria-hidden="true">${"<i></i>".repeat(MAXQ)}</div><span class="tw-ql">${MAXQ} questions left</span></div></div>
      <div class="tw-dots${set.length > 700 ? " many" : ""}" aria-hidden="true">${"<i></i>".repeat(set.length)}</div>
      <div class="tw-cols">
        <div class="tw-ask">
          <div class="tw-answer" aria-live="polite"><p class="tw-idle">I have a card in mind. Ask away.</p></div>
          <div class="tw-tabs" role="tablist" aria-label="Kinds of question">${TWENTY_GROUPS.map((g, n) => `<button role="tab" data-g="${n}"><kbd>${n + 1}</kbd>${g}</button>`).join("")}</div>
          <div class="tw-qs" role="tabpanel"></div></div>
        <div class="tw-side">
          <div class="tw-guess"><div class="label">Think you know?</div>
            <div class="tw-box"><input type="text" placeholder="Name the card" aria-label="Name the card" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn primary" data-go disabled>Guess</button><ul class="tw-sug" role="listbox" hidden></ul></div>
            <div class="tw-gfoot"><button class="tw-link" data-fits disabled>Show what fits</button><span class="hint tw-fh">Unlocks at ${SHOW_AT} cards or fewer</span><button class="tw-link tw-quit" data-quit>Give up</button></div></div>
          <div class="label tw-ll">Your questions</div>
          <ol class="tw-log"><li class="tw-none">Nothing asked yet.</li></ol></div></div>
      <div class="tl-keys"><kbd>1</kbd>–<kbd>6</kbd> switch question kinds · <kbd>/</kbd> to guess</div></div>`;
    const $ = s => root.querySelector(s), dots = $(".tw-dots").children, pips = $(".tw-pips").children, nEl = $(".tw-count b");
    const box = nameBox($(".tw-box"), () => remaining.length <= SHOW_AT ? remaining : set, c => { guess = c; $("[data-go]").disabled = !c || over; });
    $("[data-go]").onclick = () => guess && tryGuess(guess);
    $("[data-fits]").onclick = showFits;
    $("[data-quit]").onclick = () => { if (!over && !busy) end(false); };
    root.querySelectorAll(".tw-tabs button").forEach(b => b.onclick = () => { tab = +b.dataset.g; menu(); });

    const open = q => !asked.has(q.id) && M.splits(q, remaining);
    function menu() {
      const counts = TWENTY_GROUPS.map((g, n) => M.Q.filter(q => q.g === n && open(q)).length);
      if (remaining.some(c => c.y != null) && new Set(remaining.map(c => c.y)).size > 1) counts[1]++; // the "pick a year" question
      if (!counts[tab] && counts.some(Boolean)) tab = counts.findIndex(Boolean);
      root.querySelectorAll(".tw-tabs button").forEach((b, n) => { b.setAttribute("aria-selected", n === tab); b.disabled = !counts[n]; });
      const qs = M.Q.filter(q => q.g === tab && open(q)), main = qs.filter(q => !q.single), single = qs.filter(q => q.single), el = $(".tw-qs");
      const lock = left <= 0 || over;
      $(".tw-tabs").hidden = lock || !counts.some(Boolean);
      el.innerHTML = (lock ? `<p class="tw-last">${over ? "" : "Out of questions. One last guess: name the card."}</p>` : !counts.some(Boolean) ? `<p class="tw-last">No question splits these cards any further. Time to guess.</p>` :
        main.map(q => `<button class="tw-q" data-q="${esc(q.id)}"><span>${q.q}</span>${q.sub ? `<small>${esc(q.sub)}</small>` : ""}</button>`).join("") +
        (tab === 1 && counts[1] ? `<form class="tw-year"><label for="tw-y">Or pick a year: before</label><input id="tw-y" type="number" inputmode="numeric" min="1" max="2030" placeholder="1789"><select aria-label="Era"><option>AD</option><option>BC</option></select><button class="btn" type="submit">Ask</button></form>` : "") +
        (single.length ? `<div class="tw-single"><div class="label">Or one topic exactly</div><div>${single.map(q => `<button class="tw-chip" data-q="${esc(q.id)}">${esc(q.q)}</button>`).join("")}</div></div>` : ""));
      el.querySelectorAll("[data-q]").forEach(b => b.onclick = () => ask(M.Q.find(q => q.id === b.dataset.q)));
      const form = el.querySelector(".tw-year");
      if (form) form.onsubmit = e => {
        e.preventDefault(); const v = Math.round(+form.querySelector("input").value); if (!v || v < 1 || v > 2030) return form.querySelector("input").focus();
        const q = M.beforeYear(form.querySelector("select").value === "BC" ? -v : v);
        if (asked.has(q.id) || !M.splits(q, remaining)) { toast("That year would not narrow anything down.", "hourglass"); return; }
        ask(q);
      };
    }
    function status() {
      for (let n = 0; n < MAXQ; n++) pips[n].className = n < MAXQ - Math.max(0, left) ? "used" : "";
      $(".tw-ql").textContent = left > 0 ? `${plural(left, "question")} left` : "No questions left";
      const can = remaining.length <= SHOW_AT;
      $("[data-fits]").disabled = !can; $(".tw-fh").hidden = can;
      $(".tw-count span").textContent = remaining.length === 1 ? "card fits" : "cards fit";
    }
    function narrow(next) {
      const from = remaining.length, gone = remaining.filter(c => !next.includes(c));
      remaining = next;
      gone.forEach(c => { const d = dots[dotOf.get(c)]; d.style.transitionDelay = calm ? "0s" : Math.random() * .5 + "s"; d.classList.add("out"); });
      tween(nEl, from, next.length);
      if (from !== next.length) { nEl.classList.remove("drop"); void nEl.offsetWidth; nEl.classList.add("drop"); }
    }
    function addLog(html, cls) {
      const ol = $(".tw-log"); ol.querySelector(".tw-none")?.remove();
      const li = h(`<li class="${cls || ""}">${html}</li>`); ol.prepend(li);
    }
    function ask(q) {
      if (busy || over || left <= 0 || asked.has(q.id)) return;
      busy = true; asked.add(q.id); left--;
      const v = M.ans(q, secret), text = q.full || q.q, from = remaining.length, next = remaining.filter(c => M.ans(q, c) === v);
      const box = $(".tw-answer");
      box.innerHTML = `<p class="tw-asked">${text}</p><div class="tw-think"><i></i><i></i><i></i></div>`;
      root.querySelectorAll(".tw-qs button").forEach(b => b.disabled = true);
      status();
      later(() => {
        box.innerHTML = `<p class="tw-asked">${text}</p><div class="tw-stamp ${v === null ? "na" : v ? "yes" : "no"}">${twentyWord(v)}</div>
          <p class="tw-cut">${from === next.length ? "That did not rule anything out." : `${from} → <b>${next.length}</b> ${next.length === 1 ? "card fits" : "cards fit"}`}</p>`;
        log.push({ text, v, from, to: next.length });
        addLog(`<span class="tw-lq"><i>${log.length}</i>${text}</span><span class="tw-la ${v === null ? "na" : v ? "yes" : "no"}">${twentyWord(v)}</span><span class="tw-lc">${from} → ${next.length}</span>`);
        narrow(next); busy = false; status(); menu(); showAnswer();
        if (remaining.length <= SHOW_AT && from > SHOW_AT) toast(`Down to ${remaining.length}. You can now see what fits.`, "sparkles");
      }, calm ? 0 : 520);
    }
    // Keep the count and the answer on screen after a tap further down the page.
    function showAnswer() {
      const r = $(".tw-answer").getBoundingClientRect();
      if (r.top < 64 || r.bottom > innerHeight) $(".tw-top").scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    }
    function tryGuess(c) {
      if (busy || over) return;
      if (c === secret) return end(true);
      const last = left <= 0;
      left -= 2;
      addLog(`<span class="tw-lq"><i>×</i>Is it ${c.t}?</span><span class="tw-la no">No</span><span class="tw-lc">−2 questions</span>`, "miss");
      $(".tw-answer").innerHTML = `<p class="tw-asked">Is it ${c.t}?</p><div class="tw-stamp no">No</div><p class="tw-cut">That guess cost two questions.</p>`;
      const b = $(".tw-box"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
      narrow(remaining.filter(x => x !== c));
      box.clear(); showAnswer();
      if (last || left < 0) return later(() => end(false), calm ? 0 : 900);
      status(); menu();
    }
    function showFits() {
      if (remaining.length > SHOW_AT) return;
      const list = remaining.slice().sort((a, b) => norm(a.t) < norm(b.t) ? -1 : 1);
      const sh = openSheet(`<div class="sheet-head"><h2>What still fits</h2><small>${plural(list.length, "card")}. Tap one to put it in the guess box.</small></div>
        <label class="search tw-fsearch"><input type="search" placeholder="Search these cards" aria-label="Search these cards"></label>
        <ul class="tw-fits">${list.map((c, n) => `<li><button data-n="${n}"><span class="tw-fi" style="background:${tint(c.cat)}">${svg(emo(c.cat))}</span><b>${c.t}</b><small>${esc(c.cat)}</small></button></li>`).join("")}</ul>`);
      const items = [...sh.querySelectorAll(".tw-fits li")];
      sh.querySelector("input").oninput = e => { const t = norm(e.target.value).trim(); items.forEach((li, n) => li.hidden = !!t && !norm(list[n].t).includes(t)); };
      items.forEach((li, n) => li.querySelector("button").onclick = () => { closeSheet(); box.set(list[n]); $("[data-go]").focus({ preventScroll: true }); });
    }
    function end(won) {
      if (over) return; over = true; stop(); closeSheet(true);
      const used = MAXQ - Math.max(0, left), score = won ? Math.max(0, left) : 0;
      logGame(won, secret);
      const record = won && bestOf("twenty", score), best = stats.best?.twenty || 0;
      if (won && used <= 10) party();
      const cuts = log.map((l, n) => ({ ...l, n, cut: l.from ? 1 - l.to / l.from : 0 }));
      const top = new Set(cuts.slice().sort((a, b) => b.cut - a.cut).slice(0, 3).filter(l => l.cut > 0).map(l => l.n));
      const line = won ? (used === 0 ? "Named it without asking a thing." : used <= 6 ? "Sharp. That was quick work." : used <= 10 ? "Nicely reasoned." : used <= 16 ? "Got there with room to spare." : "Just in time.")
        : "It slipped away this time. Here is the card I had in mind.";
      root.innerHTML = `<div class="tl-game tw tw-end">
        <div class="tw-verdict ${won ? "good" : "bad"}">${won ? "You got it" : "Not this time"}</div>
        <div class="tw-flip"><div class="tw-back" aria-hidden="true"><span>?</span></div>${cardFace(secret)}</div>
        <div class="tw-score">${won ? `<div class="big">${score}</div><div><b>${plural(score, "question")} left</b> · ${used ? `solved in ${used}` : "a pure guess"}<br>${record && score ? "A new personal best." : best ? `Your best is ${best}.` : ""} ${line}</div>` : `<div>${line}</div>`}</div>
        <div class="done-btns"><button class="btn primary" data-again>Play again</button><button class="btn" data-card>Open the card</button><button class="btn" data-home>Change the game</button></div>
        ${cuts.length ? `<div class="tw-recap"><div class="label">How the field narrowed</div><ol>${cuts.map(l => `<li class="${top.has(l.n) ? "top" : ""}"><span class="tw-rq">${l.text}</span><span class="tw-la ${l.v === null ? "na" : l.v ? "yes" : "no"}">${twentyWord(l.v)}</span>
          <span class="tw-rb"><i style="width:${Math.max(2, Math.round(l.cut * 100))}%"></i></span><span class="tw-rc">${l.from} → ${l.to}${top.has(l.n) ? `<em>big cut</em>` : ""}</span></li>`).join("")}</ol></div>` : ""}</div>`;
      paint(root.querySelector(".tw-pic"), cardImg(secret));
      root.querySelector("[data-again]").onclick = play;
      root.querySelector("[data-card]").onclick = () => openCard(secret);
      root.querySelector("[data-home]").onclick = home;
      gameKeys.twenty = null; scrollTo(0, 0);
      later(() => root.querySelector("[data-again]")?.focus({ preventScroll: true }), calm ? 0 : 900);
    }
    gameKeys.twenty = e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest("input, select, textarea")) return;
      const n = +e.key;
      if (n >= 1 && n <= TWENTY_GROUPS.length) { const b = root.querySelectorAll(".tw-tabs button")[n - 1]; if (b && !b.disabled) { b.click(); root.querySelector(".tw-qs button")?.focus({ preventScroll: true }); } }
      else if (e.key === "/" || e.key === "g") { e.preventDefault(); box.input.focus(); }
    };
    status(); menu(); scrollTo(0, 0);
  }

  /* ---------- I ask: you keep a card in mind and the app works it out ---------- */
  function reverse() {
    stop();
    const set = easy ? easySet : ALL, miss = new Map(set.map(c => [c, 0])), out = new Set(), asked = new Set(), log = [];
    let n = 0, cur = null, guessing = null, done = false;
    const w = c => out.has(c) ? 0 : .15 ** miss.get(c);
    const live = () => { const m = Math.min(...set.filter(c => !out.has(c)).map(c => miss.get(c))); return set.filter(c => !out.has(c) && miss.get(c) === m); };
    function nextQuestion() {
      const alive = live(); let best = null, bs = 0;
      for (const q of M.Q) {
        if (asked.has(q.id) || q.g === 4) continue;
        let y = 0, no = 0;
        for (const c of set) { const x = w(c); if (!x) continue; const v = M.ans(q, c); if (v === null) { y += x / 2; no += x / 2; } else if (v) y += x; else no += x; }
        let s = Math.min(y, no) / (y + no || 1);
        if (q.title && alive.length > 12) s *= .7; if (q.single) s *= .8;
        if (s > bs) { bs = s; best = q; }
      }
      return bs > .04 ? best : null;
    }
    function top() { let b = null, tot = 0; for (const c of set) { const x = w(c); tot += x; if (x && (!b || x > w(b))) b = c; } return { c: b, share: b ? w(b) / tot : 0 }; }
    function step() {
      if (done) return;
      const t = top(), q = n < MAXQ ? nextQuestion() : null;
      if (!t.c || n >= MAXQ) return finish(false);
      const alive = live().length;
      if (t.share > .6 || (alive === 1 && t.share > .25) || (alive <= MAXQ - n && n >= MAXQ - 3) || !q || n === MAXQ - 1) { guessing = t.c; cur = null; } else { cur = q; guessing = null; }
      draw();
    }
    function draw() {
      const fit = live().length;
      root.innerHTML = `<div class="tl-game tw tw-rev">
        <div class="tw-top"><div class="tw-count"><b>${fit}</b><span>${fit === 1 ? "card fits" : "cards fit"} your answers</span></div>
          <div class="tw-left"><div class="tw-pips" aria-hidden="true">${Array.from({ length: MAXQ }, (_, k) => `<i class="${k < n ? "used" : ""}"></i>`).join("")}</div><span class="tw-ql">Question ${Math.min(n + 1, MAXQ)} of ${MAXQ}</span></div></div>
        <div class="mf-card tw-rq-card"><div class="label">${guessing ? "My guess" : n ? "Next question" : "Got a card in mind? First question"}</div>
          <div class="mf-s tw-big">${guessing ? `Is it <b>${guessing.t}</b>?` : cur.full || cur.q}</div>
          <div class="tw-yn"><button class="btn primary" data-a="y"><kbd>Y</kbd>Yes</button><button class="btn primary" data-a="n"><kbd>N</kbd>No</button>${guessing ? "" : `<button class="btn" data-a="s"><kbd>S</kbd>Not sure</button>`}</div></div>
        ${n ? "" : `<p class="hint tw-rhint">Think of any card in the app and answer honestly. Stuck for one? <button class="tw-link" data-deal>Deal me a card</button></p>`}
        <ol class="tw-log tw-rlog">${log.slice().reverse().map((l, k) => `<li><span class="tw-lq"><i>${log.length - k}</i>${l.text}</span><span class="tw-la ${l.a === "y" ? "yes" : l.a === "n" ? "no" : "na"}">${l.a === "y" ? "Yes" : l.a === "n" ? "No" : "Not sure"}</span></li>`).join("")}</ol>
        <div class="tl-keys"><kbd>Y</kbd> yes · <kbd>N</kbd> no${guessing ? "" : " · <kbd>S</kbd> not sure"}</div></div>`;
      root.querySelectorAll("[data-a]").forEach(b => b.onclick = () => answer(b.dataset.a));
      const deal = root.querySelector("[data-deal]");
      if (deal) deal.onclick = () => { const c = pick(set); const sh = openSheet(`<div class="sheet-head"><h2>Keep this one in mind</h2><small>Do not tell me. Close this and answer my questions.</small></div>${cardFace(c)}`); paint(sh.querySelector(".tw-pic"), cardImg(c)); };
    }
    function answer(a) {
      if (done || (!cur && !guessing)) return;
      n++;
      if (guessing) {
        log.push({ text: `Is it ${guessing.t}?`, a });
        if (a === "y") return finish(true, guessing);
        out.add(guessing);
      } else {
        asked.add(cur.id); log.push({ text: cur.full || cur.q, a, q: cur });
        if (a !== "s") for (const c of set) { const v = M.ans(cur, c); if (v !== null && v !== (a === "y")) miss.set(c, miss.get(c) + 1); }
      }
      step();
    }
    function finish(won, c) {
      done = true; gameKeys.twenty = null;
      root.innerHTML = `<div class="tl-game tw tw-end">${won ? `
        <div class="tw-verdict good">Got it in ${n}</div>
        <div class="tw-flip"><div class="tw-back" aria-hidden="true"><span>?</span></div>${cardFace(c)}</div>
        <div class="done-btns"><button class="btn primary" data-again>Think of another</button><button class="btn" data-card>Open the card</button><button class="btn" data-home>Change the game</button></div>` : `
        <div class="tw-verdict bad">You stumped me</div>
        <div class="mf-card tw-stump"><p class="tw-how">Twenty questions and I could not pin it down. Which card was it?</p>
          <div class="tw-box"><input type="text" placeholder="Name your card" aria-label="Name your card" autocomplete="off" spellcheck="false"><ul class="tw-sug" role="listbox" hidden></ul></div>
          <div class="tw-why"></div></div>
        <div class="done-btns"><button class="btn primary" data-again>Think of another</button><button class="btn" data-home>Change the game</button></div>`}</div>`;
      root.querySelector("[data-again]").onclick = reverse;
      root.querySelector("[data-home]").onclick = home;
      if (won) { paint(root.querySelector(".tw-pic"), cardImg(c)); root.querySelector("[data-card]").onclick = () => openCard(c); }
      else nameBox(root.querySelector(".tw-box"), () => ALL, card => {
        const el = root.querySelector(".tw-why"); if (!card) { el.innerHTML = ""; return; }
        const diff = log.filter(l => l.q && l.a !== "s" && M.ans(l.q, card) !== null && M.ans(l.q, card) !== (l.a === "y"));
        el.innerHTML = !set.includes(card) ? `<p>Ah. <b>${card.t}</b> is not among the well-known cards I was choosing from. Try “Every card” next time.</p>`
          : diff.length ? `<p>Here is where we parted ways on <b>${card.t}</b>:</p><ul>${diff.map(l => `<li>${l.text} You said <b>${l.a === "y" ? "yes" : "no"}</b>; I had it filed as <b>${l.a === "y" ? "no" : "yes"}</b>.</li>`).join("")}</ul><p class="hint">Some of these are judgment calls, so you may well be right.</p>`
          : `<p><b>${card.t}</b> fit everything you said. I simply ran out of questions. Well played.</p>`;
        if (card) { const b = h(`<button class="btn">Open the card</button>`); b.onclick = () => openCard(card); el.append(b); }
      });
      scrollTo(0, 0);
    }
    gameKeys.twenty = e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest("input, select, textarea")) return;
      const k = e.key.toLowerCase();
      if (k === "y" || k === "n" || (k === "s" && !guessing)) { e.preventDefault(); answer(k); }
    };
    step(); scrollTo(0, 0);
  }
  home();
}
