window.MARKETS_DB = {
  IT: {
    code: "IT",
    label: "Italy & Islands",
    phonePrefix: "+39",
    cities: [
      "Milano", "Roma", "Torino", "Napoli", "Bologna", "Firenze", "Bari", "Venezia", "Verona", "Padova",
      "Brescia", "Bergamo", "Modena", "Parma", "Reggio Emilia", "Ravenna", "Faenza", "Rimini", "Genova", "Trieste",
      "Udine", "Treviso", "Vicenza", "Trento", "Bolzano", "Perugia", "Ancona", "Pesaro", "Pescara", "L'Aquila",
      "Salerno", "Caserta", "Lecce", "Taranto", "Foggia", "Catanzaro", "Reggio Calabria", "Cosenza",
      // Sicilia (Tutte le province)
      "Palermo", "Catania", "Messina", "Siracusa", "Ragusa", "Trapani", "Agrigento", "Caltanissetta", "Enna",
      // Sardegna (Tutte le province)
      "Cagliari", "Sassari", "Olbia", "Nuoro", "Oristano", "Carbonia"
    ],
    waves: [
      "showroom serramenti finestre pvc alluminio rivenditore",
      "vendita installazione infissi pvc porte interne portoncini",
      "portoni sezionali garage tapparelle frangisole zanzariere",
      "serramentista posa infissi pergole bioclimatiche showroom",
      "rivenditore finestre legno alluminio sistemi scorrevoli"
    ],
    contactPaths: ["/contatti", "/chi-siamo", "/privacy-policy", "/note-legali"],
    vatRegex: /(?:P\.?\s*IVA|Partita\s*IVA|C\.?F\.?|IT)\s*[:.\-]?\s*(IT\s*\d{11}|\b\d{11}\b)/i,
    vatFormat: (m) => m[1].replace(/\s+/g, '').startsWith('IT') ? m[1].replace(/\s+/g, '') : 'IT' + m[1].replace(/\s+/g, ''),
    entityRegex: /\b(S\.?R\.?L\.?S?|S\.?P\.?A\.?|S\.?N\.?C\.?|S\.?A\.?S\.?)\b/i,
    productTags: [
      { rx: /pvc/i, tag: "PVC Windows" },
      { rx: /allumini/i, tag: "Aluminum Joinery" },
      { rx: /legno/i, tag: "Timber Windows" },
      { rx: /portoncini|porte|ingresso/i, tag: "Doors/Entrance" },
      { rx: /garage|sezionali|basculanti/i, tag: "Garage Doors" },
      { rx: /frangisole|oscuranti|tapparelle|persiane/i, tag: "Shutters/Sunscreens" },
      { rx: /zanzarier/i, tag: "Mosquito Nets" },
      { rx: /pergol/i, tag: "Pergolas" }
    ]
  },

  DE: {
    code: "DE",
    label: "Germany (All 16 States)",
    phonePrefix: "+49",
    cities: [
      "Berlin", "München", "Hamburg", "Köln", "Frankfurt am Main", "Stuttgart", "Düsseldorf", "Leipzig",
      "Dortmund", "Essen", "Bremen", "Dresden", "Hannover", "Nürnberg", "Duisburg", "Bochum", "Wuppertal",
      "Bielefeld", "Bonn", "Münster", "Karlsruhe", "Mannheim", "Augsburg", "Wiesbaden", "Mönchengladbach",
      "Gelsenkirchen", "Aachen", "Braunschweig", "Kiel", "Chemnitz", "Halle", "Magdeburg", "Freiburg",
      "Krefeld", "Mainz", "Lübeck", "Erfurt", "Rostock", "Kassel", "Saarbrücken", "Potsdam", "Würzburg", "Regensburg"
    ],
    waves: [
      "Fensterbau Ausstellung Kunststofffenster Aluminiumfenster Fachhändler",
      "Bauelemente Haustüren Fenster Montage Fachbetrieb GmbH",
      "Garagentore Sektionaltore Rollläden Raffstoren Fachhandel",
      "Fenster und Türen Showroom Insektenschutz Terrassenüberdachung Pergola",
      "Holzfenster Hebeschiebetüren Bauelemente Vertrieb"
    ],
    contactPaths: ["/impressum", "/kontakt", "/datenschutz"],
    vatRegex: /(?:USt-IdNr\.?|Umsatzsteuer-ID|DE\s*\d{9}|HRB\s*\d{3,7}|HRA\s*\d{3,7})\s*[:.\-]?\s*(DE\s*\d{9}|HR[BA]\s*\d{3,7})?/i,
    vatFormat: (m) => (m[0] || "").replace(/\s+/g, ' ').trim().toUpperCase(),
    entityRegex: /\b(GmbH\s*&\s*Co\.?\s*KG|GmbH|AG|UG|e\.?K\.?|OHG|KG)\b/i,
    productTags: [
      { rx: /kunststoff|pvc/i, tag: "PVC Windows" },
      { rx: /alu/i, tag: "Aluminum Joinery" },
      { rx: /holz/i, tag: "Timber Windows" },
      { rx: /haustür|türen/i, tag: "Entrance Doors" },
      { rx: /garagentor|sektionaltor/i, tag: "Garage Doors" },
      { rx: /rollläden|rollladen|raffstor/i, tag: "Shutters/Raffstore" },
      { rx: /insektenschutz/i, tag: "Mosquito Nets" },
      { rx: /pergola|terrassendach/i, tag: "Pergolas" }
    ]
  },

  FR_CLUSTER: {
    code: "FR+BE+CH",
    label: "France + Belgium + Switzerland",
    phonePrefix: "+33/+32/+41",
    cities: [
      // France (Metropole complete)
      "Paris", "Lyon", "Marseille", "Toulouse", "Nice", "Nantes", "Montpellier", "Strasbourg", "Bordeaux",
      "Lille", "Rennes", "Reims", "Toulon", "Saint-Étienne", "Le Havre", "Grenoble", "Dijon", "Angers",
      "Nîmes", "Villeurbanne", "Clermont-Ferrand", "Aix-en-Provence", "Brest", "Tours", "Amiens", "Annecy", "Metz", "Nancy", "Rouen", "Caen", "Orléans",
      // Belgique (Wallonie, Bruxelles, Flandre)
      "Bruxelles", "Liège", "Charleroi", "Namur", "Mons", "Tournai", "Wavre", "Antwerpen", "Gent", "Brugge", "Leuven", "Hasselt",
      // Suisse (Romandie, Suisse alémanique, Ticino)
      "Genève", "Lausanne", "Fribourg", "Neuchâtel", "Sion", "Zürich", "Basel", "Bern", "Luzern", "St. Gallen", "Lugano", "Bellinzona"
    ],
    waves: [
      "menuiserie pvc alu showroom fenêtres portes revendeur installateur",
      "vente pose fenêtres portes d'entrée volets roulants brise-soleil",
      "portes de garage sectionnelles pergolas bioclimatiques moustiquaires",
      "schrijnwerkerij ramen en deuren pvc aluminium toonzaal",
      "Fensterbau Türen Showroom Schweiz Montage"
    ],
    contactPaths: ["/mentions-legales", "/contact", "/a-propos", "/impressum", "/legal"],
    vatRegex: /(?:SIRET\s*[:.\-]?\s*\d[\d\s]{12,16}|SIREN\s*[:.\-]?\s*\d[\d\s]{8,11}|FR\s*[A-Z0-9]{2}\s*\d{9}|BE\s*0?\d{3}[.\s]?\d{3}[.\s]?\d{3}|CHE[-\s]?\d{3}\.\d{3}\.\d{3})/i,
    vatFormat: (m) => (m[0] || "").replace(/\s+/g, ' ').trim().toUpperCase(),
    entityRegex: /\b(S\.?A\.?S\.?U?|S\.?A\.?R\.?L\.?|E\.?U\.?R\.?L\.?|S\.?A\.?|S\.?R\.?L\.?|B\.?V\.?|N\.?V\.?|GmbH|AG)\b/i,
    productTags: [
      { rx: /pvc/i, tag: "PVC Windows" },
      { rx: /alu/i, tag: "Aluminum Joinery" },
      { rx: /bois|hout|holz/i, tag: "Timber Windows" },
      { rx: /porte|deur|tür/i, tag: "Entrance Doors" },
      { rx: /garage/i, tag: "Garage Doors" },
      { rx: /volet|brise-soleil|bso|rolluik/i, tag: "Shutters/BSO" },
      { rx: /moustiquaire|vliegenraam/i, tag: "Mosquito Nets" },
      { rx: /pergola/i, tag: "Pergolas" }
    ]
  },

  GB: {
    code: "GB",
    label: "United Kingdom",
    phonePrefix: "+44",
    cities: [
      "London", "Birmingham", "Manchester", "Leeds", "Glasgow", "Sheffield", "Bradford", "Liverpool",
      "Edinburgh", "Bristol", "Cardiff", "Belfast", "Nottingham", "Leicester", "Coventry", "Newcastle upon Tyne",
      "Southampton", "Portsmouth", "Brighton", "Reading", "Derby", "Plymouth", "Wolverhampton", "Stoke-on-Trent",
      "Swansea", "Aberdeen", "Norwich", "Oxford", "Cambridge", "York", "Milton Keynes", "Exeter"
    ],
    waves: [
      "uPVC aluminium windows and doors showroom installer Ltd",
      "double glazing bifold sliding patio doors trade supplier installer",
      "composite entrance doors sectional roller garage doors showroom",
      "architectural glazing timber windows blinds shutters company",
      "fenestration windows doors trade counter showroom"
    ],
    contactPaths: ["/contact", "/contact-us", "/about-us", "/terms", "/privacy-policy"],
    vatRegex: /(?:VAT\s*(?:Reg(?:istration)?|No\.?|Number)?\s*[:.\-]?\s*(?:GB)?\s*\d{9}|Company\s*(?:Reg(?:istration)?|No\.?|Number)\s*[:.\-]?\s*[A-Z0-9]{8})/i,
    vatFormat: (m) => (m[0] || "").replace(/\s+/g, ' ').trim().toUpperCase(),
    entityRegex: /\b(Ltd\.?|Limited|PLC|LLP)\b/i,
    productTags: [
      { rx: /upvc|pvc/i, tag: "uPVC Windows" },
      { rx: /aluminium|aluminum|bifold/i, tag: "Aluminum/Bifolds" },
      { rx: /timber|sash/i, tag: "Timber Windows" },
      { rx: /composite|entrance|door/i, tag: "Doors" },
      { rx: /garage|roller/i, tag: "Garage Doors" },
      { rx: /shutter|blind/i, tag: "Shutters/Shading" }
    ]
  },

  US: {
    code: "US",
    label: "United States (All 50 States)",
    phonePrefix: "+1",
    cities: [
      "New York NY", "Los Angeles CA", "Chicago IL", "Houston TX", "Phoenix AZ", "Philadelphia PA",
      "San Antonio TX", "San Diego CA", "Dallas TX", "Austin TX", "Jacksonville FL", "Miami FL", "Tampa FL",
      "Orlando FL", "Atlanta GA", "Charlotte NC", "Raleigh NC", "Boston MA", "Detroit MI", "Seattle WA",
      "Denver CO", "Washington DC", "Nashville TN", "Indianapolis IN", "Columbus OH", "Cleveland OH",
      "Cincinnati OH", "Pittsburgh PA", "Minneapolis MN", "St. Louis MO", "Kansas City MO", "Las Vegas NV",
      "Salt Lake City UT", "Portland OR", "Baltimore MD", "Milwaukee WI", "Newark NJ", "Hartford CT",
      "Virginia Beach VA", "New Orleans LA", "Birmingham AL", "Oklahoma City OK", "Omaha NE", "Boise ID",
      "Albuquerque NM", "Honolulu HI", "Anchorage AK", "Des Moines IA", "Little Rock AR", "Charleston SC"
    ],
    waves: [
      "European tilt and turn windows doors dealer showroom installer",
      "custom vinyl aluminum windows patio doors contractor showroom",
      "fenestration window and door replacement company showroom LLC",
      "overhead sectional garage doors exterior shutters dealer",
      "architectural luxury windows sliding glass doors dealer Inc"
    ],
    contactPaths: ["/contact", "/contact-us", "/about", "/about-us", "/terms-of-service"],
    vatRegex: /(?:EIN\s*[:.\-]?\s*\d{2}-\d{7}|(?:License|Lic\.?|ROC|CSLB|HIC)\s*#?\s*[:.\-]?\s*[A-Z0-9\-]{5,12}|(?:[A-Z][a-zA-Z0-9&\s]{2,28}\s+(?:LLC|Inc\.|Corp\.|Corporation|Co\.)))/,
    vatFormat: (m) => (m[0] || "").replace(/\s+/g, ' ').trim(),
    entityRegex: /\b(LLC|L\.?L\.?C\.?|Inc\.?|Incorporated|Corp\.?|Corporation|Ltd\.?)\b/i,
    productTags: [
      { rx: /vinyl|upvc|pvc|tilt/i, tag: "Vinyl/European PVC" },
      { rx: /aluminum|aluminium/i, tag: "Aluminum Systems" },
      { rx: /wood|clad|timber/i, tag: "Wood/Clad Windows" },
      { rx: /entry|patio|sliding|door/i, tag: "Entry/Patio Doors" },
      { rx: /garage|overhead/i, tag: "Garage Doors" },
      { rx: /shutter|shade|screen/i, tag: "Shutters/Screens" },
      { rx: /pergola/i, tag: "Pergolas" }
    ]
  }
};
