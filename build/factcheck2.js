// Second fact-check (Claude Duet review, 2026-12-13): applies the must-fix items to data.js.
// Run from the repo root after build2.py has written data.js:  node build/factcheck2.js [PART ...]
// With no arguments every part is applied; id:<photographer-id> applies one photographer. Each text edit must match exactly once.
// Not applied on purpose: the review's "Worth tightening" notes and everything under "Still uncertain".
const fs = require("fs");
const FILE = "data.js";
const src = fs.readFileSync(FILE, "utf8");
const S = JSON.parse(src.replace(/^window\.SM=/, "").replace(/;\s*$/, ""));
const byId = Object.fromEntries(S.people.map(p => [p.id, p]));
const want = process.argv.slice(2);

// ---- bio / impact text: [id, old, new, why] -------------------------------------------------
const TEXT = [
  ["atget", "Around 1888 he settled in Paris", "Around 1890 he settled in Paris", "He first moved to Paris in 1878 and settled there as a professional photographer around 1890."],
  ["strand", "the Hebrides, Ghana, Romania, and rural France", "the Hebrides, Ghana, Italy, and rural France", "Strand photographed in Romania but published no book on it; Un Paese (1955) is his Italian book."],
  ["hcb", "but around 1932 he adopted the Leica camera", "but in 1931-32 he adopted the Leica camera", "The Fondation HCB dates his first Leica to 1931."],
  ["lange", "Trained as a portrait photographer in San Francisco, she turned from studio commerce", "Trained as a portrait photographer in New York, she ran a studio in San Francisco and turned from studio commerce", "She trained in New York studios and with Clarence H. White, and opened her San Francisco studio in 1919."],
  ["doisneau", "at the Renault factory in the early 1930s", "at the Renault factory in the mid-to-late 1930s", "He was Renault's industrial photographer from 1934 to 1939."],
  ["doisneau", "After World War II he worked for magazines such as Le Point and later for Rapho Agency,", "After World War II he rejoined the Rapho agency (1946) and worked for magazines such as Le Point,", "He first joined Rapho in 1939 and rejoined it in 1946, alongside his magazine work."],
  ["levitt", "She learned photography in the mid-1930s while working briefly for commercial portrait studios", "She learned photography from 1931 while working for a Bronx portrait photographer", "She learned darkroom work from 1931 with a Bronx portrait photographer and bought her 35mm camera in 1936."],
  ["decarava", "DeCarava later founded the Kamoinge Workshop in 1963", "DeCarava later co-founded the Kamoinge Workshop in 1963 and was its first director", "Kamoinge was formed by a group of Black photographers; DeCarava co-founded it and was its first director."],
  ["erwitt", "spent his childhood moving between Italy, France, and the United States before the family moved to the United States in 1939", "spent his childhood in Milan before the family emigrated to the United States via France in 1939", "He grew up in Milan; the family reached the US via France in 1939."],
  ["erwitt", "He began photographing in the late 1940s while studying film at Los Angeles City College", "He began photographing as a teenager in Hollywood, studied photography at Los Angeles City College and film at the New School in New York from 1948", "He studied photography at LA City College; his film classes were at the New School from 1948."],
  ["erwitt", "Erwitt directed more than twenty documentary films from the 1960s onward", "Erwitt made documentaries from the 1970s and some 18 comedy films for HBO in the 1980s", "His documentaries date from 1970 onward, plus 18 comedy films for HBO."],
  ["tomatsu", "while studying economics and working as a press reporter", "while studying economics, then working for the publisher Iwanami Shoten", "After Aichi University he worked for Iwanami Shoten (1954-56), not as a press reporter."],
  ["arbus", "using flash only sparingly and relying on direct conversation", "using flash, often in daylight, and relying on direct conversation", "From 1964 she worked with a Mamiya and flash, often in daylight; flash became a signature."],
  ["winogrand", "to a family of Hungarian-Jewish immigrants", "to a family of Jewish immigrants from Hungary and Poland", "His parents came from Budapest and Warsaw."],
  ["winogrand", "His 1963–64 World’s Fair and", "His 1964 World’s Fair pictures and", "The World's Fair opened in 1964; his pictures of it are dated 1964."],
  ["heath", "He began photographing seriously after 1952 while serving in the Army in Korea and later", "He began photographing in the late 1940s, continued while serving in the Army in Korea (1953-54), and later", "He began in the late 1940s and photographed in Korea in 1953-54."],
  ["davidson", "began photographing in the early 1950s while studying at the Rochester Institute of Technology", "began photographing as a boy in Oak Park and studied at the Rochester Institute of Technology", "He began photographing at about ten in Oak Park; RIT and Yale came later."],
  ["freedman", "Later in life she photographed Irish and European streets", "From the 1970s she also photographed Irish streets, and European ones from the 1960s", "Her Irish work dates from the 1970s-80s and her European pictures from the 1960s."],
  ["sandler", "Roaming Manhattan from 1977 to 2001", "Photographing Boston and then Manhattan from 1977 to 2001", "He began in Boston in 1977 and moved back to New York around 1980."],
  ["sandler", "His book The Eyes of the City and the later film The Gods of Times Square (1999)", "His film The Gods of Times Square (1999) and the later book The Eyes of the City (2016)", "The film came first; the book appeared in 2016."],
  ["gilden", "He began photographing seriously around 1971", "He began photographing seriously in the late 1960s", "He decided to become a photographer in 1967; his Coney Island work began in 1969."],
  ["gilden", "psychological evidence Arbus later echoed in another key", "psychological evidence that Arbus had explored in another key", "Arbus died in 1971, before Gilden's major work."],
  ["rayjones", "he began photographing seriously after 1967 using", "he began his English work that year, using", "His English project began on his return in 1966."],
  ["free", "was born in 1945 in Los Angeles, U.S., and studied photography in the late 1960s before", "was born in 1945 in Tarrytown, New York, grew up in Old Saybrook, Connecticut, and started photographing in 1970 in Frankfurt before", "He was born in Tarrytown and raised in Connecticut; he began photographing in Frankfurt on Christmas Eve 1970."],
  ["weber", "worked as a taxi driver from 1978 onward while photographing Manhattan sidewalks in parallel life", "drove a New York taxi from 1978 to 1990, photographing Manhattan sidewalks from 1984 in parallel life", "He drove a cab from 1978 to 1990 and took up photography in 1984."],
  ["leiter", "in Kodachrome assignments after 1948", "in Kodachrome and Anscochrome slide film from about 1948", "His early color was personal work; magazine assignments began in 1958."],
  ["herzog", "was born in Stuttgart, Germany,", "was born in Germany,", "Sources disagree on his birthplace (Bad Friedrichshall or Stuttgart)."],
  ["bulmer", "while collaborating with British magazines such as Sunday Times and Daily Express from 1962 onward", "while working for the Daily Express and Town magazine, and from 1962 the Sunday Times color magazine", "The Express and Town came first; the Sunday Times colour section from its 1962 launch."],
  ["bulmer", "pioneering Kodachrome color after 1965", "pioneering Kodachrome color from 1962", "He shot color for the Sunday Times colour section from its 1962 launch."],
  ["maisel", "From the early 1960s he photographed Manhattan", "From the mid-1950s he photographed Manhattan", "He began his photography career in 1954."],
  ["larrain", "initially studied forestry and engineering in California after 1949", "initially studied forestry at the University of California, Berkeley, from 1949, then at the University of Michigan", "He studied forestry at Berkeley (1949-53), then at Michigan; no engineering course is documented."],
  ["larrain", "After meeting Henri Cartier-Bresson in 1959 he joined Magnum Photos in 1961", "Invited by Henri Cartier-Bresson, he became a Magnum associate in 1959 and a full member in 1961", "He became a Magnum associate in 1959 and a full member in 1961."],
  ["harvey", "began photographing seriously after 1962 while still a teenager roaming", "took up photography at eleven, photographing his family and neighborhood from 1956, and as a teenager roamed", "He took up photography at 11 and began photographing his neighborhood in 1956; by 1962 he was 18."],
  ["webb", "in Haiti, Mexico, Turkey, India, and the broader world after 1978", "in the Caribbean and Mexico from the late 1970s, and later in Turkey, India, and the broader world", "His color work began in the Caribbean and Mexico; he began photographing Istanbul in 1998."],
  ["manos", "He received his first camera at thirteen", "He joined his school camera club at thirteen", "At 13 (1947) he joined his school camera club; no source gives a first camera."],
  ["titarenko", "He began photographing seriously during the turbulent post-Soviet years after 1991,", "He was exhibiting from the late 1970s, and during the turbulent post-Soviet years after 1991 he turned to long exposures,", "He showed with the Zerkalo club in 1978-79; the City of Shadows work began in 1991."],
  ["eskenazi", "after studying sociology and literature on his own", "after studying psychology and American literature at Queens College", "He studied psychology and American literature at Queens College (CUNY)."],
  ["eskenazi", "books such as The Black Garden and Departure Lounge", "books such as Black Garden and Departure Lounge", "The book title is Black Garden."],
  ["black", "mapped more than a hundred U.S. towns whose median income fell below national thresholds", "mapped more than a hundred U.S. communities with poverty rates above 20 percent", "The project maps communities with poverty rates above 20 percent."],
  ["black", "Black joined Magnum Photos in 2015", "Black became a Magnum nominee in 2015 and a full member in 2019", "Nominee in 2015, full member in 2019."],
  ["mermelstein", "Twirl / Run (2009)", "Twirl/Run (2009)", "The title is styled Twirl/Run."],
  ["arnold", "began photographing seriously around 2011 using the iPhone as his primary tool", "began photographing seriously around 2011, mainly on 35mm film and on the iPhone in the subway", "He works mainly on 35mm film and uses the iPhone mostly on the subway."],
  ["arnold", "could be built from phone autonomy rather than", "could be built from everyday noticing rather than", "The phone was not his primary tool."],
  ["arnold", "Phone revolution normalized", "Instagram publishing normalized", "The phone was not his primary tool."],
  ["arnold", "inside one phone spectrum", "inside one body of work", "The phone was not his primary tool."],
  ["anderson", "grew up between British Columbia and later the United States, where", "grew up in West Texas, in the United States, where", "He was born in western Canada and raised in West Texas."],
  ["gibson", "Gibson works primarily in black and white with discreet color after 2010", "Gibson worked in black and white for about fifteen years and has worked in color since the 2000s", "His color work spans about 20 years (Talk on the Street)."],
  ["irby", "Steven John Irby was born in 1981 in Brooklyn, New York, and is part", "Steven John Irby was born around 1987 in Brooklyn, New York, grew up in Queens, and is part", "He was 33 in June 2020; the exact birth year is not published."],
  ["bacani", "began photographing seriously after 2012 using borrowed DSLRs", "began photographing street scenes around 2010-11 with a DSLR bought on a loan from her employer", "She bought her own DSLR with money borrowed from her employer, around 2010-11."],
  ["bacani", "decisive images in Hong Kong after 2012", "decisive images in Hong Kong from 2010", "She began photographing around 2010-11."],
  ["franqui", "and later based in New York City", "moved to the United States in her early teens and is based in New Jersey", "She is based in New Jersey and photographs New York often."],
  ["franqui", "Working largely with a small camera and later mobile-first publishing", "Starting on an iPhone through Instagram and later working with a dedicated camera", "She shot on a phone for nearly three years before buying a camera."],
  ["bhalotia", "New York after 2015 became", "New York from about 2011 became", "She has photographed on phones since 2006 and solely on phone from about 2011."],
  ["leuthard", "entered photography in the early 2000s through", "entered photography in 2008 through", "He took up photography in 2008."],
  ["leuthard", "he began photographing seriously after 2008 using", "he began photographing the street in 2009 using", "He began street photography in May 2009."],
  ["leuthard", "Collecting Souls (2012)", "Collecting Souls (2011)", "Collecting Souls was out by August 2011."],
  ["leuthard", "After 2015 he withdrew from public online life", "In 2017 he quit photography and withdrew from public online life", "He quit photography in June 2017."],
  ["dicamillo", "Di Camillo proved after 2012", "Di Camillo proved after 2011", "He was released in 2011."],
  ["dicamillo", "an Italian-American working-class family", "a family of Italian immigrants", "His parents were Italian immigrants; 'working-class' is not sourced."],
];
// ---- first-pass corrections that need changing: [id, old, new, why] (the log entry is rewritten too)
const FIRSTPASS = [
  ["atget", "about 1,300 glass negatives and several thousand prints", "about 1,400 glass negatives and some 8,000 prints", "Abbott acquired roughly 1,400 glass negatives and nearly 8,000 prints (now at MoMA), not ten thousand negatives."],
  ["winogrand", "about 2,500 rolls undeveloped and 6,500 more developed but never proofed", "about 2,500 rolls undeveloped and thousands more developed but never proofed", "About 2,500 rolls were undeveloped; counts of developed but unproofed rolls vary from about 4,100 to 7,000."],
  ["cooper", "before settling in New York in 1975", "before settling in New York", "The year she moved to New York could not be confirmed; she was a New York Post staff photographer from 1977 to 1980."],
  ["titarenko", "City of Shadows (1992-94)", "City of Shadows (1991-94)", "City of Shadows is a series made in 1991-94; the book followed in 2001."],
  ["dicamillo", "after his release in 2012", "after his release in 2011", "He was released in June 2011 (PetaPixel, Amateur Photographer)."],
  ["mcilvaney", "he won the LensCulture Street Photography Awards in 2020", "he took third place in the Series category of the LensCulture Street Photography Awards in 2020, with Subordinate,", "He was one of the 2020 winners (3rd place, Series, for Subordinate), not the outright winner."],
];
// ---- lede and fact fields: [id, field, old, new] -----------------------------------------------
const META = [
  ["sandler", "lede", "A social worker and musician who walked Manhattan from 1977 to 2001", "A natural-foods cook and acupuncturist who walked Boston and then Manhattan from 1977 to 2001"],
  ["sandler", "streets", "Manhattan, 1977 to 2001", "Boston and Manhattan, 1977 to 2001"],
  ["weber", "lede", "in a parallel life from 1978 onward.", "in a parallel life from 1984 onward."],
  ["arnold", "lede", "An iPhone-first New York photographer", "A New York photographer, on film and iPhone,"],
  ["mcilvaney", "lede", "and winner of the LensCulture Street Photography Awards in 2020.", "and a 2020 LensCulture Street Photography Awards winner (3rd place, Series)."],
  ["free", "place", "Los Angeles", "Tarrytown, New York"],
  ["herzog", "place", "Stuttgart, Germany", "Germany"],
  ["irby", "born", 1981, 1987],
];
// ---- key works: change {t,y,d,k} / add / remove -----------------------------------------------
// [id, matchTitle, {fields}] ; add: [id, null, {t,y,k,d,u?}] ; remove: [id, matchTitle, null]
const W = [
  ["atget", "Parc de Saint-Cloud", { y: "1904–26" }],
  ["riis", "Baxter Street Court", { t: "Court at No. 24 Baxter Street", y: "c. 1890" }],
  ["genthe", "Street of the Gamblers", { y: "c. 1896–1906" }],
  ["genthe", "Steps That Lead to Nowhere", { t: "Stairs That Lead to Nowhere (After the Fire), 821 Leavenworth Street, San Francisco" }],
  ["hcb", "Sunday on the Banks of the Marne", { t: "Sunday on the Banks of the Seine (Dimanche sur les bords de Seine), Juvisy" }],
  ["lange", "Ditched, Stalled and Stranded", { y: "1936" }],
  ["lange", "Pledge of Allegiance, Raphael Weill", { t: "One Nation Indivisible, San Francisco (Pledge of Allegiance at Rafael Weill Elementary School a Few Weeks Prior to Evacuation)", y: "20 April 1942" }],
  ["brassai", "Paris de nuit", { y: "1933" }],
  ["brassai", "Les Escaliers de Montmartre", { t: "Les Escaliers de Montmartre (Staircase in Montmartre)", y: "1932" }],
  ["weegee", "Heat Spell", { t: "Children on Fire Escape", y: "1938" }],
  ["eisenstaedt", "Nurses at Roosevelt Hospital", { t: "Student Nurses at Roosevelt Hospital, New York" }],
  ["doisneau", "Les Écoliers de la rue Damesme", null],
  ["doisneau", null, { t: "Les enfants de la place Hébert, Paris", y: "1957", k: "p", d: "In the collection of the Atelier Robert Doisneau." }],
  ["klein", "Gun 1, New York", { y: "1955" }],
  ["levitt", "New York (Button to Secret Passage)", { t: "New York (Button to a Secret Passage)", y: "c. 1939–40" }],
  ["levitt", "New York (Children with Masks)", { y: "c. 1939" }],
  ["levitt", "New York (Broken Mirror)", { y: "c. 1940–42" }],
  ["kattelson", "Carbro color prints, New York and Mexico", { t: "Carbro color prints" }],
  ["tomatsu", "Hibakusha Tsuyo Kataoka", { t: "Tsuyo Kataoka, Motohara Town, Nagasaki" }],
  ["tomatsu", "Prostitute, Nagoya", null],
  ["arbus", "Identical Twins, Roselle", { t: "Identical twins, Roselle, N.J.", y: "1966" }],
  ["friedlander", "The Little Screens", { y: "early 1960s" }],
  ["heath", "A Dialogue with Solitude", { y: "1952–63" }],
  ["feinstein", "125th Street from the Elevated Train", { t: "125th Street from Elevated Train" }],
  ["feinstein", "Boardwalk Sheet Music Montage", { t: "Boardwalk Sheet Music Montage", y: "1952" }],
  ["feinstein", "Draftees on the Train", { t: "Off to the Front, Korea", y: "1953", k: "p" }],
  ["feinstein", "Blanket Toss Under the Boardwalk", { t: "Blanket Toss, Coney Island" }],
  ["feinstein", "Man Smoking in a Diner", null],
  ["feinstein", null, { t: "Girl Riding the Cyclone, Coney Island", y: "1952", k: "p", d: "A rider on the Cyclone roller coaster." }],
  ["lepkoff", "Third Avenue El and 14th Street", { t: "Under the 3rd Ave L at Oak Street", y: "1947", k: "p" }],
  ["lepkoff", "Vermont", { t: "Almost Utopia: The Residents and Radicals of Pikes Falls, Vermont", y: "1950", d: "Residents of Pikes Falls, Vermont, around her summer home." }],
  ["lepkoff", null, { t: "Kick the Can", y: "1946", k: "p", d: "A children's street game, in the Jewish Museum's collection." }],
  ["lepkoff", null, { t: "Broken Window on South Street, New York", y: "1948", k: "p", d: "A broken window on South Street.", u: 1 }],
  ["freedman", "Love Kills, New York City", null],
  ["freedman", null, { t: "Surf 'n Turf, New York City", y: "1979", k: "p", d: "Listed by Steven Kasher Gallery." }],
  ["sandler", "CC Train, New York", { t: "CC Train, NYC", y: "1982" }],
  ["sandler", "Two Faces, Fifth Avenue", { t: "Two Faces, 5th Ave., NYC" }],
  ["sandler", "Subway Noir", null],
  ["sandler", null, { t: "Mortality and a Cherry Coke: 5th Ave and 57th St., NYC", y: "1984", k: "p", d: "In the Brooklyn Museum's collection." }],
  ["sandler", null, { t: "Woman in Next Car, NYC", y: "c. 1987", k: "p", d: "A woman seen through the window of the next subway car." }],
  ["cohen", "Boy in Yellow Shirt Smoking, Scranton", { t: "Boy in Yellow Shirt Smoking" }],
  ["cohen", "Upside Down Girl", null],
  ["cohen", "Karate Stance", null],
  ["cohen", null, { t: "Girl Flinching, Wilkes-Barre, PA", y: "1972", k: "p", d: "In MoMA's collection." }],
  ["cohen", null, { t: "Girl Holding Popsicle", y: "1972", k: "p", d: "In the Smithsonian American Art Museum's collection." }],
  ["gilden", "Two Members of the Yakuza", { t: "Yakuza, Ginza, Tokyo", d: "A member of the Yakuza at dinner, as Magnum captions it. From Go." }],
  ["levinstein", "Lower East Side, New York", { t: "Lower East Side", y: "c. 1952" }],
  ["levinstein", "Haiti", { y: "1973" }],
  ["weber", "Photographs from the taxi", { y: "1984–90" }],
  ["leiter", "Red Umbrella", { y: "1957" }],
  ["leiter", "Don't Walk", null],
  ["eggleston", "Sumner, Mississippi", { y: "c. 1969" }],
  ["eggleston", "Untitled (Devoe Money", null],
  ["herzog", "Curtains", { y: "1972" }],
  ["herzog", "Jackpot", null],
  ["herzog", null, { t: "Hub & Lux", y: "1958", k: "p", d: "Vancouver; listed by Equinox Gallery." }],
  ["herzog", null, { t: "Granville/Robson", y: "1959", k: "p", d: "Vancouver; listed by Equinox Gallery." }],
  ["herzog", null, { t: "Boys on Shed", y: "1962", k: "p", d: "Vancouver; reproduced by the Art Canada Institute." }],
  ["herzog", null, { t: "Main Barber", y: "1968", k: "p", d: "Vancouver; listed by Equinox Gallery." }],
  ["meyerowitz", "Dairyland, Provincetown", null],
  ["cunningham", "Evening Hours", { y: "1989–2016" }],
  ["bulmer", null, { t: "View over the Potteries", y: "1963", k: "p", d: "The Potteries, Stoke-on-Trent." }],
  ["maisel", "Miles Davis at the Apollo Theater", { y: "c. 1959" }],
  ["maisel", null, { t: "Light on America", y: "1986", k: "s", d: "Listed on his own site." }],
  ["maisel", null, { t: "The Most Beautiful Place in the World", y: "1988", k: "s", d: "Listed on his own site." }],
  ["moriyama", "Yokosuka", { y: "1971" }],
  ["larrain", "Children of the Mapocho", { t: "Vagabond Children, Santiago", y: "1955–57" }],
  ["larrain", "Corleone, Sicily", { t: "Sicily" }],
  ["larrain", "Chiloé", { y: "1957" }],
  ["economopoulos", "Turkey", { t: "Greece and Turkey", y: "1988–90" }],
  ["economopoulos", "Tirana, Albania", { t: "Albania", y: "1990–92" }],
  ["economopoulos", "Lignite Miners and Muslim Minority", { t: "Lignite Miners, Greece" }],
  ["economopoulos", "On the Road", null],
  ["economopoulos", null, { t: "Storytellers of the Aegean islands", y: "2000", k: "s", d: "Listed by Magnum." }],
  ["iturbide", "La Matanza, La Mixteca", { t: "La matanza de las cabras (The Slaughter of the Goats), La Mixteca, Oaxaca" }],
  ["mccullin", "Homeless Irishman", { t: "Tormented, Homeless Irishman, Spitalfields, London", y: "1969" }],
  ["mccullin", "Catholic Youths Escaping CS Gas", { t: "Gangs of Boys Escaping C.S. Gas Fired by British Soldiers, Londonderry, Northern Ireland" }],
  ["meiselas", "Prince Street Girls", { y: "1976–79" }],
  ["salgado", "Churchgate Station, Bombay", { t: "Church Gate Station, Bombay, India" }],
  ["webb", "San Ysidro, California", { d: "Mexicans arrested while trying to cross the border to the United States, as Magnum captions it." }],
  ["webb", "Bombardopolis, Haiti", { d: "School prayers, as Magnum captions it." }],
  ["webb", "León, Mexico", { d: "A boy looks out from a cardboard box, as Magnum captions it." }],
  ["webb", "Sancti Spíritus, Cuba", { d: "Baseball fans, as Magnum captions it." }],
  ["parr", "Jubilee Street Party", { d: "A rained-off party table. From Bad Weather." }],
  ["parr", "The Cost of Living", { y: "1987–89" }],
  ["turnley", "McClellan Street", { y: "1972–73" }],
  ["titarenko", "City of Shadows", { y: "1991–94" }],
  ["titarenko", "Untitled (Crowd 2)", { t: "Untitled (Crowd 2)" }],
  ["titarenko", "Time Standing Still", { y: "1997–2000" }],
  ["maysles", null, { t: "[Mail Boxes in Russian Apartment Building]", y: "1955", k: "p", d: "From his 1955 trip to the USSR, in the Met's collection." }],
  ["maysles", null, { t: "Little Girl with Donkey in Philippi, Turkey", y: "1958", k: "p", d: "Listed by Steven Kasher Gallery." }],
  ["maysles", null, { t: "Big and Little Edie, Yellow Flowers", y: "1975", k: "p", d: "The year of Grey Gardens." }],
  ["parke", "Moving Bus, Sydney", { t: "Moving bus", y: "2003" }],
  ["parke", "Coming Soon", null],
  ["parke", null, { t: "The Crimson Line", y: "2020", k: "s", d: "Book, 2020; listed by Magnum." }],
  ["eskenazi", "The Black Garden", { t: "Black Garden", y: "2009–18", d: "The second book of the trilogy, photographed mainly while he was based in Istanbul; 2019." }],
  ["eskenazi", "Departure Lounge", { y: "1991–2018" }],
  ["black", "American Geography", { y: "2014–20" }],
  ["boogie", "Sao Paulo", { y: "2008" }],
  ["boogie", "A Wah Do Dem", { y: "2015", d: "Kingston, Jamaica; book 2015." }],
  ["strauss", "Monique Showing Black Eye", { t: "Monique Showing Black Eye", y: "c. 2001–06" }],
  ["mermelstein", "Twirl / Run", { t: "Twirl/Run" }],
  ["arnold", "Pickpocket", { y: "c. 2008–20" }],
  ["arnold", null, { t: "You Are What You Do", y: "2025", k: "s", d: "His second monograph (Loose Joints, 2025)." }],
  ["anderson", "Haitian Refugees Aboard", { y: "2000" }],
  ["anderson", "Approximate Joy", { y: "2017–18" }],
  ["irby", null, { t: "New York protest photographs", y: "May–June 2020", k: "s", d: "Published with his Yahoo News piece, June 2020." }],
  ["penman", "Street", { t: "Street: Photographs by Phil Penman", y: "2019" }, true],
  ["penman", "Street Scenes", { y: "2025", d: "A thirty-year selection from New York and other cities; teNeues, 2025." }],
  ["bacani", "Hong Kong street photographs", { y: "c. 2010–15" }],
  ["bacani", null, { t: "Modern Slavery", y: "2016–17", k: "s", d: "Listed on her own site." }],
  ["franqui", null, { t: "Reflection Stories", y: "2010s", k: "s", d: "A series inspired by Vivian Maier's self-portraits." }],
  ["franqui", null, { t: "Momentos", y: "2021", k: "s", d: "Book, Setanta Books." }],
  ["bhalotia", null, { t: "Shoulder Birds", y: "n.d.", k: "p", d: "A single photograph; year not given." }],
  ["bhalotia", null, { t: "Headless Trees", y: "n.d.", k: "p", d: "A single photograph; year not given." }],
  ["bhalotia", null, { t: "Small Lens, Big World", y: "2026", k: "s", d: "Solo museum exhibition, Florida Museum of Photographic Arts, Tampa." }],
  ["schaller", "Metropolis", { y: "2019" }],
  ["schaller", null, { t: "Life Goes On", y: "2020", k: "s", d: "Listed by Leica." }],
  ["palha", "Street Photography", { y: "2011" }],
  ["leuthard", null, { t: "Going Candid (e-book)", y: "2011", k: "s", d: "His first free e-book." }],
  ["leuthard", null, { t: "Collecting Souls (e-book)", y: "2011", k: "s", d: "His second free e-book." }],
  ["kim", "Suits", { y: "2011–14" }],
  ["kim", null, { t: "Dark Skies Over Tokyo", y: "2011–12", k: "s", d: "Listed on his own site." }],
  ["kim", null, { t: "The City of Angels", y: "2011–16", k: "s", d: "Listed on his own site." }],
  ["dicamillo", "Cuba portraits", { t: "Havana, Cuba, photo essay", d: "Published in The Common Reader; the year rests on Wikipedia.", u: 1 }],
  ["dicamillo", "Beach Body Bingo", null],
  ["dicamillo", "Louisiana portraits", null],
  ["dicamillo", null, { t: "New York street portraits", y: "2011–16", k: "s", d: "Made after his release, as PetaPixel reports." }],
  ["dicamillo", null, { t: "Hair & Now", y: "n.d.", k: "s", d: "A photo essay of portraits about hairstyles, in The Common Reader." }],
  ["dicamillo", null, { t: "Little Russia, Brighton Beach, Brooklyn", y: "n.d.", k: "s", d: "A photo essay in The Common Reader." }],
  ["jeffries", "Lost Angels", { y: "2014", d: "Book published by Yellow Korner in 2014; shown at M&C Saatchi Gallery, London, in 2016." }],
  ["jeffries", null, { t: "Homeless (book)", y: "2014", k: "s", d: "Published by Punto Marte." }],
  ["mcilvaney", null, { t: "Subordinate", y: "c. 2020", k: "s", d: "Third place, Series category, LensCulture Street Photography Awards 2020." }],
  ["verdoliva", "What Is a Dream", { t: "What Is a Dream?", y: "2012" }],
  ["verdoliva", "Behind a Glass", { y: "2012–19" }],
  ["verdoliva", null, { t: "Street scene", y: "2006–22", k: "s", d: "Listed on his LensCulture profile." }],
  ["verdoliva", null, { t: "The Ongoing Moment", y: "2017", k: "s", d: "Listed on his LensCulture profile." }],
  ["ryczek", "Symbols", { y: "2013–15" }],
  ["ryczek", null, { t: "A Game of Chess", y: "2013", k: "p", d: "Listed by Galerie Sandhofer." }],
  ["ryczek", null, { t: "Liberation", y: "2014", k: "p", d: "", u: 1 }],
  ["ryczek", null, { t: "Space", y: "2015", k: "p", d: "", u: 1 }],
  ["trovatten", "365 Days in Mexico City", { t: "Mexico City street photographs, 365-day project", y: "2017–18" }],
  ["trovatten", "Day of the Dead", { y: "c. 2017–20" }],
  ["trovatten", null, { t: "Analog Translation", y: "2020", k: "s", d: "Exhibition at 35s & 45s, Mexico City." }],
];

// ---- helpers ---------------------------------------------------------------------------------
function numYear(y) { // same rule as build2.py num_year
  const m = (y || "").match(/(early|mid|late)?[\s-]*(\d{4})(s)?/);
  if (!m) return null;
  let base = +m[2];
  if (m[3]) base += { early: 2, mid: 5, late: 8 }[m[1]] ?? 5;
  return base;
}
const inPart = id => !want.length || want.includes(byId[id].part) || want.includes("id:" + id);
function replaceOnce(p, old, nw) {
  let n = 0;
  const rep = s => { if (s.includes(old)) { n += s.split(old).length - 1; s = s.split(old).join(nw); } return s; };
  p.bio = p.bio.map(rep); p.impactIntro = p.impactIntro.map(rep); p.impact = p.impact.map(([a, b]) => [rep(a), rep(b)]);
  if (n !== 1) throw new Error(`${p.id}: "${old.slice(0, 60)}" matched ${n} times`);
}
const counts = { fact: 0, firstpass: 0, meta: 0, changed: 0, added: 0, removed: 0 };
for (const [id, old, nw, why] of TEXT) {
  if (!inPart(id)) continue;
  replaceOnce(byId[id], old, nw);
  S.log.push({ id, old, new: nw, why }); counts.fact++;
}
for (const [id, old, nw, why] of FIRSTPASS) {
  if (!inPart(id)) continue;
  replaceOnce(byId[id], old, nw); counts.firstpass++;
  const l = S.log.find(l => l.id === id && l.new.includes(old));
  if (l) { l.new = l.new.replace(old, nw); if (why) l.why = why; }
  else S.log.push({ id, old, new: nw, why: why || "Corrected." });
}
for (const [id, field, old, nw] of META) {
  if (!inPart(id)) continue;
  const p = byId[id];
  if (typeof old === "number") { if (p[field] !== old) throw new Error(`${id}.${field}`); p[field] = nw; }
  else { if (p[field].split(old).length !== 2) throw new Error(`${id}.${field}: ${old}`); p[field] = p[field].replace(old, nw); }
  counts.meta++;
}
for (const [id, match, f, exact] of W) {
  if (!inPart(id)) continue;
  const p = byId[id];
  if (match === null) {
    const w = { t: f.t, y: f.y, yn: numYear(f.y), k: f.k, d: f.d };
    if (f.u) w.u = 1;
    if (w.yn != null && w.yn < p.born + 8) throw new Error(`${id} ${w.t}: year before career`);
    let at = p.works.findIndex(x => w.yn != null && x.yn != null && x.yn > w.yn);
    if (at < 0) at = p.works.length;
    p.works.splice(at, 0, w); counts.added++;
    continue;
  }
  const hits = p.works.filter(w => exact ? w.t === match : w.t.startsWith(match));
  if (hits.length !== 1) throw new Error(`${id}: work "${match}" matched ${hits.length}`);
  const w = hits[0];
  if (f === null) { p.works.splice(p.works.indexOf(w), 1); counts.removed++; continue; }
  Object.assign(w, f);
  if (f.y) w.yn = numYear(f.y);
  if (!f.u) delete w.u; // now sourced by the review
  counts.changed++;
}
// keep the log in book order, then refresh the stats the pages print
const ord = Object.fromEntries(S.people.map((p, i) => [p.id, i]));
S.log = S.log.map((l, i) => [l, i]).sort((a, b) => ord[a[0].id] - ord[b[0].id] || a[1] - b[1]).map(x => x[0]);
const all = S.people.flatMap(p => p.works);
Object.assign(S.stats, { photos: all.filter(w => w.k === "p").length, series: all.filter(w => w.k === "s").length,
  pd: all.filter(w => w.c).length, fixes: S.log.length, fixedChapters: new Set(S.log.map(l => l.id)).size });
fs.writeFileSync(FILE, "window.SM=" + JSON.stringify(S).replace(/<\//g, "<\\/") + ";\n");
console.log(want.join(" ") || "all parts", counts, S.stats);
