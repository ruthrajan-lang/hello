// Two truths and a lie.
window.TRUTHS = [
  { topic: "Abraham Lincoln", wiki: "Abraham_Lincoln",
    truths: ["He was born on the very same day as Charles Darwin", "He is the only president ever to hold a patent"],
    lie: "He was the first president ever to be photographed",
    ex: "The lie: John Quincy Adams sat for a photograph in 1843, years before Lincoln was famous. Lincoln and Darwin were both born on February 12, 1809, and Lincoln patented a device for lifting riverboats over shoals in 1849." },

  { topic: "Cleopatra", wiki: "Cleopatra",
    truths: ["She lived closer in time to the Moon landing than to the building of the Great Pyramid", "She was reportedly the first in her Greek-speaking dynasty to learn Egyptian"],
    lie: "Her tomb was discovered nearly intact in the Valley of the Kings",
    ex: "The lie: Cleopatra's tomb has never been found; the famous intact tomb found in the Valley of the Kings, in 1922, was Tutankhamun's. The Great Pyramid was built around 2560 BC, about 2,500 years before her birth in 69 BC. Her family, the Ptolemies, were Macedonian Greeks, and Plutarch says she was the first of them to learn Egyptian." },

  { topic: "Napoleon Bonaparte", wiki: "Napoleon",
    truths: ["He was born in Corsica just a year after France acquired the island", "He was roughly average height for a Frenchman of his time"],
    lie: "The pope placed the imperial crown on his head at his coronation",
    ex: "The lie: at his 1804 coronation in Notre-Dame, Pope Pius VII was present, but Napoleon crowned himself. Genoa ceded Corsica to France in 1768, and he was born there in 1769. He stood about 5 feet 7 inches; the “short” myth comes partly from confusion between French and English inches and from British cartoons." },

  { topic: "Queen Elizabeth I", wiki: "Elizabeth_I",
    truths: ["Her mother was executed before Elizabeth turned three", "Her own sister had her imprisoned in the Tower of London"],
    lie: "She married her sister's widower, King Philip II of Spain",
    ex: "The lie: Philip II did propose after Mary I died, but Elizabeth refused him and never married. Her mother, Anne Boleyn, was beheaded in 1536, when Elizabeth was two. Mary I sent her to the Tower in 1554 on suspicion of plotting against her." },

  { topic: "The Titanic", wiki: "Titanic",
    truths: ["It carried lifeboats for only about half the people on board", "Its wreck wasn't found until 1985, more than seventy years later"],
    lie: "It sank on its return voyage from New York to England",
    ex: "The lie: the Titanic sank on its maiden voyage, westbound from Southampton toward New York, in April 1912. Its 20 lifeboats held about 1,178 people, with about 2,224 aboard. A French-American expedition led by Jean-Louis Michel and Robert Ballard found the wreck in 1985." },

  { topic: "The Roman Colosseum", wiki: "Colosseum",
    truths: ["Its official name was the Flavian Amphitheater", "It had a huge retractable awning to shade the spectators"],
    lie: "Julius Caesar built it to celebrate his conquest of Gaul",
    ex: "The lie: the Colosseum was begun under Emperor Vespasian around AD 70 and opened under his son Titus in AD 80, more than a century after Caesar's death. It's named the Flavian Amphitheater after their family, and sailors rigged a canvas awning called the velarium over the seats." },

  { topic: "Benjamin Franklin", wiki: "Benjamin_Franklin",
    truths: ["He is in the International Swimming Hall of Fame", "He invented a musical instrument that Mozart wrote music for"],
    lie: "He formally asked Congress to make the turkey the national bird",
    ex: "The lie: Franklin praised the turkey and criticized the bald eagle in a private 1784 letter to his daughter, but he never proposed the turkey to Congress. He was an avid swimmer and was inducted into the Swimming Hall of Fame in 1968. Mozart composed a piece for his glass armonica." },

  { topic: "Marie Curie", wiki: "Marie_Curie",
    truths: ["She is the only person to win Nobel Prizes in two different sciences", "Her notebooks are still so radioactive they are stored in lead-lined boxes"],
    lie: "She discovered radium and named it after her native Poland",
    ex: "The lie: the element she named after Poland was polonium; radium's name comes from the Latin word for “ray.” She won the Nobel in physics in 1903 and in chemistry in 1911. Her papers in Paris are still radioactive, and readers must sign a waiver to see them." },

  { topic: "Genghis Khan", wiki: "Genghis_Khan",
    truths: ["His birth name was Temüjin", "No one knows for certain where he is buried"],
    lie: "He personally led the Mongol invasions of Japan",
    ex: "The lie: the failed Mongol invasions of Japan in 1274 and 1281 were launched by his grandson Kublai Khan, decades after Genghis died in 1227. He was born Temüjin and took the title Genghis Khan in 1206. His burial site was kept secret and has never been found." },

  { topic: "The Wright brothers", wiki: "Wright_brothers",
    truths: ["Their first powered flight lasted about twelve seconds", "A piece of their 1903 airplane went to the Moon on Apollo 11"],
    lie: "Orville and Wilbur were twins born just minutes apart",
    ex: "The lie: Wilbur was born in 1867 and Orville in 1871. Orville's first flight on December 17, 1903, lasted about 12 seconds and covered 120 feet. Neil Armstrong carried a piece of the Flyer's fabric and wood to the Moon in 1969." },

  { topic: "Theodore Roosevelt", wiki: "Theodore_Roosevelt",
    truths: ["He finished a long campaign speech after being shot in the chest", "He was the first American to win a Nobel Prize in any category"],
    lie: "The teddy bear is named for him because he shot a bear cub on a hunt",
    ex: "The lie: it was the opposite. On a 1902 hunt in Mississippi he refused to shoot a bear that had been tied to a tree, and a cartoon of the scene inspired the “Teddy's bear.” In 1912 he spoke for about an hour and a half in Milwaukee with a bullet in his chest. He won the 1906 Nobel Peace Prize for mediating the end of the Russo-Japanese War." },

  { topic: "Joan of Arc", wiki: "Joan_of_Arc",
    truths: ["She was only about nineteen when she was executed", "The Catholic Church did not make her a saint until 1920"],
    lie: "She was burned at the stake by the French king she had helped crown",
    ex: "The lie: Joan was captured by Burgundians, handed to the English, and tried by a pro-English church court; she was burned in English-held Rouen in 1431. Charles VII, whom she helped crown, did little to save her but later backed a retrial that cleared her name. Born around 1412, she was canonized in 1920." },

  { topic: "The Statue of Liberty", wiki: "Statue_of_Liberty",
    truths: ["Gustave Eiffel designed its internal iron framework", "Its copper skin was originally a shiny reddish brown"],
    lie: "It stands on Ellis Island, next to the old immigration station",
    ex: "The lie: the statue stands on Liberty Island (once called Bedloe's Island); Ellis Island is a separate island nearby. Eiffel, of the later Eiffel Tower, engineered its skeleton. The copper turned green over a few decades as it weathered." },

  { topic: "Albert Einstein", wiki: "Albert_Einstein",
    truths: ["He was offered the presidency of Israel", "He won his Nobel Prize for the photoelectric effect, not relativity"],
    lie: "He failed math as a schoolboy",
    ex: "The lie: Einstein excelled at math and had mastered calculus by about 15; the myth may come from a confusing grading scale. Israel offered him its largely ceremonial presidency in 1952, and he declined. His 1921 Nobel Prize cited his work on the photoelectric effect." },

  { topic: "Winston Churchill", wiki: "Winston_Churchill",
    truths: ["He won the Nobel Prize in Literature", "He was the first person made an honorary citizen of the United States"],
    lie: "He was Britain's prime minister for all of World War II",
    ex: "The lie: Neville Chamberlain led Britain when the war began in 1939; Churchill took over in May 1940 and was voted out in July 1945, before Japan surrendered. He won the 1953 Nobel in Literature, largely for his histories and speeches, and Congress made him an honorary citizen in 1963." },

  { topic: "Harriet Tubman", wiki: "Harriet_Tubman",
    truths: ["She helped lead an armed Union raid that freed more than 700 people", "A head injury from an overseer caused her lifelong seizures and visions"],
    lie: "She was born free in Philadelphia and went south to help others escape",
    ex: "The lie: Tubman was born enslaved in Dorchester County, Maryland, and escaped to Philadelphia in 1849. In 1863 she helped guide the Combahee River Raid in South Carolina. As a girl she was struck by a heavy weight thrown by an overseer, and suffered its effects for the rest of her life." },

  { topic: "The Great Wall of China", wiki: "Great_Wall_of_China",
    truths: ["It is not visible to the naked eye from the Moon", "Most of what tourists visit today was built under the Ming dynasty"],
    lie: "It was built as one continuous wall under a single emperor",
    ex: "The lie: the Great Wall is many walls built and rebuilt by different states and dynasties over some 2,000 years. Qin Shi Huang linked earlier walls, but the brick sections near Beijing are mostly Ming, from the 1400s to 1600s. It is far too narrow to be seen from the Moon." },

  { topic: "The Moon landing", wiki: "Apollo_11",
    truths: ["Buzz Aldrin used a felt-tip pen to fix a broken switch so they could leave", "The astronauts filled out a customs declaration after returning to Earth"],
    lie: "Michael Collins became the third man to walk on the Moon",
    ex: "The lie: Collins stayed in lunar orbit aboard Columbia while Armstrong and Aldrin walked on the surface; the third moonwalker was Pete Conrad on Apollo 12. Aldrin pushed in a broken circuit breaker with a felt-tip pen. The crew signed a customs form in Honolulu declaring “Moon rock and Moon dust samples.”" },

  { topic: "Leonardo da Vinci", wiki: "Leonardo_da_Vinci",
    truths: ["He wrote many of his notes in mirror-image script", "He was left-handed"],
    lie: "He completed well over a hundred paintings in his lifetime",
    ex: "The lie: fewer than twenty surviving paintings are generally attributed to Leonardo, and he left many works unfinished. He was left-handed and filled thousands of notebook pages in writing that reads right to left." },

  { topic: "William Shakespeare", wiki: "William_Shakespeare",
    truths: ["In his will he left his wife his “second-best bed”", "Half of his plays might be lost if friends hadn't collected them after his death"],
    lie: "He was knighted by Queen Elizabeth I for his plays",
    ex: "The lie: Shakespeare was never knighted, though his father was granted a coat of arms. His will famously leaves Anne Hathaway the “second-best bed.” About 18 of his plays first appeared in print in the 1623 First Folio, assembled by fellow actors seven years after his death." },

  { topic: "George Washington", wiki: "George_Washington",
    truths: ["His dentures were made partly of human and animal teeth, not wood", "He is the only president who never lived in the White House"],
    lie: "He was the first president inaugurated in Washington, D.C.",
    ex: "The lie: Washington was inaugurated in New York in 1789 and Philadelphia in 1793; Jefferson, in 1801, was the first inaugurated in Washington. His dentures used ivory, metal, and human and animal teeth. The White House wasn't finished until 1800, after his presidency." },

  { topic: "Thomas Jefferson", wiki: "Thomas_Jefferson",
    truths: ["He died on the same day as John Adams, July 4, 1826", "His tombstone does not mention that he was president"],
    lie: "He signed the Constitution as one of Virginia's delegates",
    ex: "The lie: Jefferson was in Paris as minister to France during the 1787 Constitutional Convention and did not sign. He and Adams both died on the 50th anniversary of the Declaration. He wrote his own epitaph, listing the Declaration, Virginia's religious freedom statute, and the University of Virginia." },

  { topic: "Pompeii", wiki: "Pompeii",
    truths: ["Plaster casts of victims were made by filling hollows their bodies left in the ash", "Its walls are covered in ancient graffiti, including election slogans"],
    lie: "It was destroyed when lava flows swept through the city",
    ex: "The lie: Pompeii was buried by falling ash and pumice and killed by superheated pyroclastic surges in AD 79, not by lava. In 1863 archaeologist Giuseppe Fiorelli began pouring plaster into the voids left by decayed bodies. Painted campaign notices and scrawled graffiti survive by the thousands." },

  { topic: "Alexander the Great", wiki: "Alexander_the_Great",
    truths: ["Aristotle was his tutor", "He named a city after his favorite horse"],
    lie: "His armies conquered India all the way to the Ganges River",
    ex: "The lie: Alexander's exhausted troops refused to go farther at the Hyphasis (Beas) River in the Punjab, well short of the Ganges, and he turned back. Aristotle tutored him as a teenager, and he founded Bucephala in honor of his horse Bucephalus." },

  { topic: "The Great Pyramid of Giza", wiki: "Great_Pyramid_of_Giza",
    truths: ["It was the tallest human-made structure on Earth for about 3,800 years", "Evidence suggests it was built by paid, organized laborers, not slaves"],
    lie: "It was built as the tomb of the boy king Tutankhamun",
    ex: "The lie: the Great Pyramid was built for the pharaoh Khufu around 2560 BC; Tutankhamun lived over a thousand years later and was buried in the Valley of the Kings. It held the height record until England's Lincoln Cathedral spire around 1311. Workers' villages and cemeteries found nearby point to organized, fed and housed labor crews." },

  { topic: "Paul Revere", wiki: "Paul_Revere",
    truths: ["Besides being a silversmith, he made and fitted false teeth", "He identified a fallen friend's body by the dental work he had done"],
    lie: "He was the only rider who spread the alarm that night",
    ex: "The lie: William Dawes rode a separate route, Samuel Prescott joined them, and other riders spread the word; Revere was captured before reaching Concord, and Prescott got through. Revere did dental work, and in 1776 he identified Dr. Joseph Warren, killed at Bunker Hill, by a wire he had fitted." },

  { topic: "Henry VIII", wiki: "Henry_VIII",
    truths: ["He was never meant to be king, until his older brother died", "The pope once named him “Defender of the Faith” for a book defending the Church"],
    lie: "He composed the song “Greensleeves” for Anne Boleyn",
    ex: "The lie: “Greensleeves” first appears in records after Henry's death and is in a style that came to England later; the link to Henry is a legend. His older brother Arthur died in 1502. Pope Leo X gave him the title in 1521, and British monarchs still use it." },

  { topic: "The Mayflower Pilgrims", wiki: "Mayflower",
    truths: ["They were aiming for the area near the Hudson River, in today's New York", "A baby born during the crossing was named Oceanus"],
    lie: "Their very first landing in America was at Plymouth Rock",
    ex: "The lie: the Mayflower first anchored at the tip of Cape Cod, near today's Provincetown, in November 1620, and the Pilgrims explored there before settling at Plymouth; the Plymouth Rock story was first recorded over a century later. Storms and dangerous shoals turned them away from the Hudson region. Oceanus Hopkins was born at sea." },

  { topic: "Mahatma Gandhi", wiki: "Mahatma_Gandhi",
    truths: ["He trained as a lawyer in London", "He was nominated for the Nobel Peace Prize five times but never won"],
    lie: "He became independent India's first prime minister",
    ex: "The lie: Jawaharlal Nehru was India's first prime minister; Gandhi held no government office and was assassinated in January 1948. He studied law at the Inner Temple in London and was called to the bar in 1891. He was nominated for the Nobel in 1937, 1938, 1939, 1947 and 1948." },

  { topic: "Nelson Mandela", wiki: "Nelson_Mandela",
    truths: ["He stayed on a US terrorism watch list until 2008", "He completed a law degree while in prison"],
    lie: "He won the 1993 Nobel Peace Prize on his own",
    ex: "The lie: Mandela shared the 1993 Nobel Peace Prize with F. W. de Klerk, the white South African president who negotiated the end of apartheid with him. He earned his law degree by correspondence in 1989, near the end of 27 years behind bars. Congress removed him from the watch list in 2008." },

  { topic: "Martin Luther King Jr.", wiki: "Martin_Luther_King_Jr.",
    truths: ["He was born Michael King and his name was later changed", "He was the youngest person to win the Nobel Peace Prize up to that time"],
    lie: "He was assassinated in Selma, Alabama",
    ex: "The lie: King was killed in Memphis, Tennessee, on April 4, 1968, where he was supporting striking sanitation workers. His father changed both their names to honor Martin Luther. King won the Nobel Peace Prize in 1964 at age 35." },

  { topic: "The Vikings", wiki: "Vikings",
    truths: ["They reached North America about 500 years before Columbus", "There's no evidence they wore horned helmets"],
    lie: "They never traveled as far as Constantinople",
    ex: "The lie: Norse traders and warriors sailed down Russian rivers to Constantinople, and Scandinavians served the Byzantine emperor in the Varangian Guard. The Norse site at L'Anse aux Meadows in Newfoundland dates to around AD 1000. Horned helmets came from 19th-century art and costume design, especially for Wagner's operas." },

  { topic: "Galileo Galilei", wiki: "Galileo_Galilei",
    truths: ["He spent the last years of his life under house arrest", "The Catholic Church formally admitted it had wronged him in 1992"],
    lie: "He invented the telescope",
    ex: "The lie: the telescope was first developed in the Netherlands around 1608; Galileo built much better versions and was the first to publish major astronomical discoveries made with one. After his 1633 trial he was confined to his villa near Florence until his death in 1642. Pope John Paul II acknowledged the Church's error in 1992." },

  { topic: "Tutankhamun", wiki: "Tutankhamun",
    truths: ["He became pharaoh at about nine years old", "His tomb was found nearly intact in 1922"],
    lie: "He was one of Egypt's longest-reigning pharaohs",
    ex: "The lie: Tutankhamun ruled for only about ten years and died around age 19; he's famous because his tomb was found largely unplundered, not for his reign. The long-reigning pharaoh was Ramesses II, at about 66 years. Howard Carter's team found the tomb in the Valley of the Kings." },

  { topic: "Machu Picchu", wiki: "Machu_Picchu",
    truths: ["It was built in the 1400s, only about a century before the Spanish arrived", "There's no record that the Spanish conquistadors ever found it"],
    lie: "It was the capital city of the Inca Empire",
    ex: "The lie: the Inca capital was Cusco; Machu Picchu was most likely a royal estate built for the emperor Pachacuti around 1450. The Spanish arrived in the 1530s and left no record of it. It became world-famous after Hiram Bingham publicized it in 1911." },

  { topic: "Amelia Earhart", wiki: "Amelia_Earhart",
    truths: ["She was the first woman to fly solo across the Atlantic", "She was the first person to fly solo from Hawaii to the US mainland"],
    lie: "She was the first woman in the world to earn a pilot's license",
    ex: "The lie: France's Raymonde de Laroche earned a license in 1910, and Harriet Quimby became the first licensed American woman pilot in 1911; Earhart got hers in the 1920s. She flew the Atlantic solo in 1932 and from Honolulu to Oakland in 1935, two years before she disappeared over the Pacific." },

  { topic: "Ellis Island", wiki: "Ellis_Island",
    truths: ["About 98 percent of the immigrants who arrived there were allowed in", "Its original main building burned down five years after it opened"],
    lie: "Inspectors there routinely shortened or changed immigrants' last names",
    ex: "The lie: inspectors checked names against ship passenger lists made at the port of departure; most name changes happened later, often chosen by the immigrants themselves. Ellis Island opened in 1892, its wooden buildings burned in 1897, and the brick main building opened in 1900. Only about 2 percent were turned away." },

  { topic: "The Panama Canal", wiki: "Panama_Canal",
    truths: ["France tried to build it first and gave up", "Disease killed thousands of workers during the French attempt"],
    lie: "Ships cross it at sea level, with no locks needed",
    ex: "The lie: the canal uses locks to lift ships about 85 feet up to Gatun Lake and back down. The French, led by Ferdinand de Lesseps of Suez fame, tried to dig a sea-level canal in the 1880s and failed, with yellow fever and malaria killing many thousands. The US finished a lock canal in 1914." },

  { topic: "Pocahontas", wiki: "Pocahontas",
    truths: ["Her given names were Amonute and Matoaka", "She traveled to England, where she died"],
    lie: "She married the English captain John Smith",
    ex: "The lie: Pocahontas married the tobacco planter John Rolfe in 1614; her romance with John Smith is a legend. “Pocahontas” was a nickname. She sailed to England in 1616 and died at Gravesend in 1617 as she was setting out for home." },

  { topic: "Julius Caesar", wiki: "Julius_Caesar",
    truths: ["As a young man he was kidnapped by pirates and later had them executed", "The month of July is named after him"],
    lie: "He was the first emperor of Rome",
    ex: "The lie: Caesar was named dictator for life but never emperor; his great-nephew and adopted heir Augustus became the first emperor in 27 BC. Plutarch tells how pirates held Caesar for ransom, and he later hunted them down and had them crucified. The month Quintilis was renamed Julius in his honor." },

  { topic: "Lewis and Clark", wiki: "Lewis_and_Clark_Expedition",
    truths: ["Only one member of the expedition died, probably of appendicitis", "Sacagawea made the journey carrying her infant son"],
    lie: "They made the first recorded crossing of North America north of Mexico",
    ex: "The lie: Scottish explorer Alexander Mackenzie crossed Canada to the Pacific in 1793, a dozen years earlier. Sergeant Charles Floyd died in 1804, most likely of a burst appendix. Sacagawea's son Jean Baptiste was born in early 1805 and traveled with her to the Pacific and back." },

  { topic: "The Gettysburg Address", wiki: "Gettysburg_Address",
    truths: ["It lasted only about two minutes", "The main speaker that day talked for about two hours before Lincoln"],
    lie: "Lincoln wrote it on the back of an envelope on the train",
    ex: "The lie: the envelope story is a legend; Lincoln worked on drafts in Washington and revised them in Gettysburg. The speech is only about 270 words. Edward Everett, a famous orator, gave the day's main address, about two hours long." },

  { topic: "The Berlin Wall", wiki: "Berlin_Wall",
    truths: ["It was opened partly because of a botched announcement at a press conference", "It stood for just over 28 years"],
    lie: "It was built by West Germany to keep out communist spies",
    ex: "The lie: communist East Germany built the wall in August 1961 to stop its own citizens from fleeing west. On November 9, 1989, spokesman Günter Schabowski mistakenly announced that new travel rules took effect “immediately,” and crowds forced the border open that night." },
];
