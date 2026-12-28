import { CITY_GEO, COUNTRY_CODES, COUNTRY_CENTROIDS } from "./geo.js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

// ─── Vultr looking glasses ─────────────────────────────────────────────────────
// Each Vultr looking glass lives at https://<code>-ping.vultr.com/ajax.php,
// where <code> encodes the location (e.g. wa-us → Seattle, scl-cl → Santiago).
// The city/country below is derived automatically from that code.

const VULTR_LOCATIONS = {
  "hnd-jp":    { city: "Tokyo",       country: "Japan" },
  "ams-nl":    { city: "Amsterdam",   country: "Netherlands" },
  "blr-in":    { city: "Bangalore",   country: "India" },
  "bom-in":    { city: "Mumbai",      country: "India" },
  "del-in":    { city: "Delhi",       country: "India" },
  "fl-us":     { city: "Miami",       country: "United States" },
  "fra-de":    { city: "Frankfurt",   country: "Germany" },
  "ga-us":     { city: "Atlanta",     country: "United States" },
  "hon-hi-us": { city: "Honolulu",    country: "United States" },
  "il-us":     { city: "Chicago",     country: "United States" },
  "lax-ca-us": { city: "Los Angeles", country: "United States" },
  "lon-gb":    { city: "London",      country: "United Kingdom" },
  "mad-es":    { city: "Madrid",      country: "Spain" },
  "mel-au":    { city: "Melbourne",   country: "Australia" },
  "mex-mx":    { city: "Mexico City", country: "Mexico" },
  "nj-us":     { city: "New Jersey",  country: "United States" },
  "par-fr":    { city: "Paris",       country: "France" },
  "sao-br":    { city: "São Paulo",   country: "Brazil" },
  "sel-kor":   { city: "Seoul",       country: "South Korea" },
  "sgp":       { city: "Singapore",   country: "Singapore" },
  "sjo-ca-us": { city: "San Jose",    country: "United States" },
  "sto-se":    { city: "Stockholm",   country: "Sweden" },
  "syd-au":    { city: "Sydney",      country: "Australia" },
  "tor-ca":    { city: "Toronto",     country: "Canada" },
  "tx-us":     { city: "Dallas",      country: "United States" },
  "wa-us":     { city: "Seattle",     country: "United States" },
  "waw-pl":    { city: "Warsaw",      country: "Poland" },

  // Mentioned by name even though they were not in the original 27-URL list
  "scl-cl":    { city: "Santiago",    country: "Chile" },
  "man-uk":    { city: "Manchester",  country: "United Kingdom" },
};

const VULTR_SERVERS = Object.entries(VULTR_LOCATIONS).map(([code, loc], i) => ({
  // Follow on directly from the last server (id 139) so numbering stays contiguous
  id: 140 + i,
  city: loc.city,
  country: loc.country,
  provider: "Vultr",
  type: "vultr",
  code,
}));

// ─── EDIS Global looking glasses ──────────────────────────────────────────────
// EDIS answers one JSON probe per location: POST /api/v1/probes with
// { location, target, test: "ping", family: "4" | "6" }.
// The key is the location id used by https://ping.edisglobal.com.

const EDIS_LOCATIONS = {
  ae:     ["Dubai", "United Arab Emirates"],
  at:     ["Vienna (NDC2)", "Austria"],
  atgrz:  ["Graz", "Austria"],
  atvie:  ["Vienna (Interxion)", "Austria"],
  au:     ["Sydney", "Australia"],
  be:     ["Brussels", "Belgium"],
  bg:     ["Sofia", "Bulgaria"],
  ca:     ["Montréal", "Canada"],
  chzrh:  ["Zürich", "Switzerland"],
  cl:     ["Viña del Mar", "Chile"],
  co:     ["Bogotá", "Colombia"],
  cy:     ["Limassol", "Cyprus"],
  cz:     ["Prague", "Czech Republic"],
  de:     ["Frankfurt", "Germany"],
  defra:  ["Frankfurt (Karlstein)", "Germany"],
  dk:     ["Copenhagen", "Denmark"],
  ee:     ["Tallinn", "Estonia"],
  es:     ["Seville", "Spain"],
  fi:     ["Helsinki", "Finland"],
  fr:     ["Paris", "France"],
  frmrs:  ["Marseille", "France"],
  gr:     ["Thessaloniki", "Greece"],
  hk:     ["Kwai Chung", "Hong Kong"],
  hr:     ["Zagreb", "Croatia"],
  hu:     ["Budapest", "Hungary"],
  il:     ["Tel Aviv", "Israel"],
  is:     ["Hafnarfjörður", "Iceland"],
  it:     ["Milan", "Italy"],
  itpa:   ["Palermo", "Italy"],
  jp:     ["Tokyo", "Japan"],
  lt:     ["Vilnius", "Lithuania"],
  lv:     ["Riga", "Latvia"],
  md:     ["Chișinău", "Moldova"],
  mk:     ["Skopje", "North Macedonia"],
  nl:     ["Amsterdam", "Netherlands"],
  no:     ["Oslo", "Norway"],
  pl:     ["Warsaw", "Poland"],
  ro:     ["Bucharest", "Romania"],
  rs:     ["Belgrade", "Serbia"],
  ru:     ["Moscow", "Russia"],
  rusp:   ["St. Petersburg", "Russia"],
  se:     ["Stockholm", "Sweden"],
  sesto:  ["Stockholm (Interxion)", "Sweden"],
  sg:     ["Singapore", "Singapore"],
  si:     ["Ljubljana", "Slovenia"],
  uk:     ["London (City)", "United Kingdom"],
  uklnd:  ["London (Docklands)", "United Kingdom"],
  us:     ["New York", "United States"],
  uslax:  ["Los Angeles", "United States"],
  usmia:  ["Miami", "United States"],
};

const EDIS_SERVERS = Object.entries(EDIS_LOCATIONS).map(([id, [city, country]], i) => ({
  id: 1000 + i,
  city,
  country,
  provider: "EDIS Global",
  type: "edis",
  location: id,
}));

// ─── Globalping ───────────────────────────────────────────────────────────────
// Globalping runs community probes. One test is a POST, then a poll on the id.
// A location is a city name that Globalping resolves to one probe.

const GLOBALPING_CITIES = {
  Vienna: ["Vienna", "Austria"],
  Prague: ["Prague", "Czech Republic"],
  Zurich: ["Zurich", "Switzerland"],
  Athens: ["Athens", "Greece"],
  Oslo: ["Oslo", "Norway"],
  Dublin: ["Dublin", "Ireland"],
  Lisbon: ["Lisbon", "Portugal"],
  Bucharest: ["Bucharest", "Romania"],
  Helsinki: ["Helsinki", "Finland"],
  Sofia: ["Sofia", "Bulgaria"],
  Istanbul: ["Istanbul", "Turkey"],
  "Tel Aviv": ["Tel Aviv", "Israel"],
  Cairo: ["Cairo", "Egypt"],
  Lagos: ["Lagos", "Nigeria"],
  Nairobi: ["Nairobi", "Kenya"],
  "Cape Town": ["Cape Town", "South Africa"],
  Mumbai: ["Mumbai", "India"],
  Delhi: ["Delhi", "India"],
  Dubai: ["Dubai", "United Arab Emirates"],
  Bangkok: ["Bangkok", "Thailand"],
  Jakarta: ["Jakarta", "Indonesia"],
  "Hong Kong": ["Hong Kong", "Hong Kong"],
  Osaka: ["Osaka", "Japan"],
  Taipei: ["Taipei", "Taiwan"],
  Melbourne: ["Melbourne", "Australia"],
  Auckland: ["Auckland", "New Zealand"],
  Vancouver: ["Vancouver", "Canada"],
  Denver: ["Denver", "United States"],
  Miami: ["Miami", "United States"],
  Bogota: ["Bogotá", "Colombia"],
  Lima: ["Lima", "Peru"],
  Santiago: ["Santiago", "Chile"],
  "Buenos Aires": ["Buenos Aires", "Argentina"],
};

const GLOBALPING_SERVERS = Object.entries(GLOBALPING_CITIES).map(([magic, [city, country]], i) => ({
  id: 900 + i,
  city,
  country,
  provider: "Globalping",
  type: "globalping",
  magic,
}));

// ─── check-host.net nodes ─────────────────────────────────────────────────────
// One ping starts a world-wide report, then the report gives every node. The key
// is the node name used in the report, e.g. "FR-PAR-Datacamp".

const CHECKHOST_NODES = {
  "AL-TIR-Keminet":            ["Tirana", "Albania"],
  "AU-SYD-Onidel":             ["Sydney", "Australia"],
  "BA-NOV-Globalhost":         ["Novi Travnik", "Bosnia and Herzegovina"],
  "BG-SOF-Aluy":               ["Sofia", "Bulgaria"],
  "BR-SAO-ServerSP":           ["São Paulo", "Brazil"],
  "CA-MON-OVH":                ["Montreal", "Canada"],
  "CH-BER-Aluy":               ["Bern", "Switzerland"],
  "CH-ZUR-Privatelayer":       ["Zurich", "Switzerland"],
  "CN-HOH-Alibaba":            ["Hohhot", "China"],
  "CY-LAR-MVPS":               ["Larnaca", "Cyprus"],
  "DE-NBG-Hetzner":            ["Nuremberg", "Germany"],
  "DE-FFM-KRK":                ["Frankfurt", "Germany"],
  "DE-FRA-PacketsDecreaser":   ["Frankfurt", "Germany"],
  "DE-FRA-VMHEAVEN":           ["Frankfurt", "Germany"],
  "DE-FRA-PHYLEX":             ["Frankfurt", "Germany"],
  "DK-GLO-Glesys":             ["Glostrup", "Denmark"],
  "ES-BIL-24racks":            ["Bilbao", "Spain"],
  "ES-BCN-Coldhosting":        ["Barcelona", "Spain"],
  "FI-HEL-Aluy":               ["Helsinki", "Finland"],
  "FI-HEL-Flokinet":           ["Helsinki", "Finland"],
  "FR-PAR-Datacamp":           ["Paris", "France"],
  "GB-LON-ABR":                ["London", "United Kingdom"],
  "HU-BUD-M247":               ["Budapest", "Hungary"],
  "IL-PET-Cloudlease":         ["Petah Tikva", "Israel"],
  "IL-NET-Cloudlease":         ["Netanya", "Israel"],
  "IR-TEH-ParsAbr":            ["Tehran", "Iran"],
  "IR-TEH-ParsAbr2":           ["Tehran", "Iran"],
  "IS-REY-Flokinet":           ["Reykjavik", "Iceland"],
  "IT-COM-Lakenetworks":       ["Como", "Italy"],
  "JP-TOK-Pumpcloud":          ["Tokyo", "Japan"],
  "KR-SEL-Kdatacenter":        ["Seoul", "South Korea"],
  "LT-PIL-Informa":            ["Vilnius (Pilaite)", "Lithuania"],
  "LV-RIG-Fibergrid":          ["Riga", "Latvia"],
  "MD-CHI-Trabia":             ["Chisinau", "Moldova"],
  "NL-AMS-Aluy":               ["Amsterdam", "Netherlands"],
  "NL-AMS-Flokinet":           ["Amsterdam", "Netherlands"],
  "NL-AMS-Trivox":             ["Amsterdam", "Netherlands"],
  "NL-AMS-Hypernex":           ["Amsterdam", "Netherlands"],
  "NL-EYG-VMHEAVEN":           ["Eygelshoven", "Netherlands"],
  "NO-OSL-Servetheworldas":    ["Oslo", "Norway"],
  "RO-BAC-Ititanhosting":      ["Bacău", "Romania"],
  "RO-BUC-Flokinet":           ["Bucharest", "Romania"],
  "RS-BEL-DCX":                ["Belgrade", "Serbia"],
  "SG-SIN-FDCServers":         ["Singapore", "Singapore"],
  "TR-IST-Narhost":            ["Istanbul", "Turkey"],
  "UA-KHM-GMHOST":             ["Khmelnytskyi", "Ukraine"],
  "US-DAL-Privatebyte":        ["Dallas", "United States"],
  "US-LOS-DCX":                ["Los Angeles", "United States"],
  "US-HOU-Coldhosting":        ["Houston", "United States"],
  "US-MIA-Coldhosting":        ["Miami", "United States"],
  "ZA-JOH-Virtarix":           ["Johannesburg", "South Africa"],
  "DE-LIM-OVH":                ["Limburg", "Germany"],
  "T1-TOR-2":                  ["Toronto", "Canada"],
};

const CHECKHOST_SERVERS = Object.entries(CHECKHOST_NODES).map(([node, [city, country]], i) => ({
  id: 800 + i,
  city,
  country,
  provider: "check-host.net",
  type: "checkhost",
  node,
}));

// ─── Hurricane Electric looking glass ─────────────────────────────────────────
// lg.he.net needs a token from its page, then a form POST that returns a table
// with the average in the footer. Each key is one router, without ".he.net".

const HE_SITES = {
  "core1.lnk1": ["Lincoln", "United States"],
  "core2.tor6": ["Toronto", "Canada"],
  "core2.abq1": ["Albuquerque", "United States"],
  "core4.ash1": ["Ashburn", "United States"],
  "core2.ash3": ["Ashburn", "United States"],
  "core1.ash4": ["Ashburn", "United States"],
  "core2.atl1": ["Atlanta", "United States"],
  "core2.atl2": ["Atlanta", "United States"],
  "core1.dal7": ["Dallas", "United States"],
  "core1.den1": ["Denver", "United States"],
  "core5.lax2": ["Los Angeles", "United States"],
  "core2.msn1": ["Madison", "United States"],
  "core2.mnz1": ["Manassas", "United States"],
  "core2.ams2": ["Amsterdam", "Netherlands"],
  "core4.fra1": ["Frankfurt", "Germany"],
  "core2.par2": ["Paris", "France"],
  "core2.lon3": ["London", "United Kingdom"],
  "core2.mad1": ["Madrid", "Spain"],
  "core2.mil2": ["Milan", "Italy"],
  "core2.waw1": ["Warsaw", "Poland"],
  "core2.hkg2": ["Hong Kong", "Hong Kong"],
  "core1.sin2": ["Singapore", "Singapore"],
  "core1.tyo2": ["Tokyo", "Japan"],
  "core3.syd1": ["Sydney", "Australia"],
  "core2.jnb1": ["Johannesburg", "South Africa"],
  "core1.ist1": ["Istanbul", "Turkey"],
  "core2.qro1": ["Querétaro", "Mexico"],
  "core1.bue1": ["Buenos Aires", "Argentina"],
  "core1.scl1": ["Santiago", "Chile"],
  "core2.atl3": ["Atlanta", "United States"],
  "core1.aus1": ["Austin", "United States"],
  "core1.blp1": ["Belle Plaine", "United States"],
  "core1.bil1": ["Billings", "United States"],
  "core1.boi1": ["Boise", "United States"],
  "core1.bos1": ["Boston", "United States"],
  "core2.bos2": ["Boston", "United States"],
  "core1.buf1": ["Buffalo", "United States"],
  "core2.mht1": ["Manchester", "United States"],
  "core2.mfe1": ["McAllen", "United States"],
  "core1.mia2": ["Miami", "United States"],
  "core2.mia4": ["Miami", "United States"],
  "core1.msp1": ["Minneapolis", "United States"],
  "core2.mso1": ["Missoula", "United States"],
  "core2.yyc1": ["Calgary", "Canada"],
  "core1.dal5": ["Carrollton", "United States"],
  "core2.cmh1": ["Columbus", "United States"],
  "core4.dal1": ["Dallas", "United States"],
  "core2.yqm1": ["Moncton", "Canada"],
  "core2.mgm1": ["Montgomery", "United States"],
  "core2.ymq1": ["Montreal", "Canada"],
  "core2.bna1": ["Nashville", "United States"],
  "core2.nyc1": ["Garden City", "United States"],
  "core1.pah1": ["Paducah", "United States"],
  "core1.pao1": ["Palo Alto", "United States"],
  "core2.phl1": ["Philadelphia", "United States"],
  "core1.phl2": ["Philadelphia", "United States"],
  "core2.phx1": ["Phoenix", "United States"],
  "core2.phx2": ["Phoenix", "United States"],
  "core2.phx6": ["Phoenix", "United States"],
  "core1.ewr3": ["Piscataway", "United States"],
  "core2.pit1": ["Pittsburgh", "United States"],
  "core3.pdx1": ["Portland", "United States"],
  "core3.sjc1": ["San Jose", "United States"],
  "core2.snt1": ["Santa Clara", "United States"],
  "core2.yxe1": ["Saskatoon", "Canada"],
  "core1.sea1": ["Seattle", "United States"],
  "core2.sea2": ["Seattle", "United States"],
  "core2.ewr2": ["Secaucus", "United States"],
  "core2.ywg1": ["Winnipeg", "Canada"],
  "core1.muc3": ["Aschheim", "Germany"],
  "core3.ams1": ["Amsterdam", "Netherlands"],
  "core2.ams4": ["Amsterdam", "Netherlands"],
  "core1.ams5": ["Amsterdam", "Netherlands"],
  "core3.ams7": ["Haarlem", "Netherlands"],
  "core2.ams8": ["Amsterdam", "Netherlands"],
  "core2.ath1": ["Koropi", "Greece"],
  "core1.bri1": ["Bari", "Italy"],
  "core2.beg1": ["Belgrade", "Serbia"],
};

const HE_SERVERS = Object.entries(HE_SITES).map(([site, [city, country]], i) => ({
  id: 500 + i,
  city,
  country,
  provider: "Hurricane Electric",
  type: "he",
  router: `${site}.he.net`,
}));

// ─── Looking.House looking glasses ────────────────────────────────────────────
// Looking.House hosts looking glasses for hosting providers. One point is one
// probe: https://looking.house/companies/<company>/looking-glass/<item>.
// Each key is "company|item": [city, country, 1 when the point lists IPv6].

const LOOKINGHOUSE_SITES = {
  "hosteroid-uk|185-75-243-29": ["Tirana", "Albania", 1],
  "navicosoft-com|31-171-155-171": ["Tirana", "Albania"],
  "navicosoft-com|193-57-33-130": ["Melbourne", "Australia"],
  "lookinghouse-net|209-38-29-55": ["Sydney", "Australia", 1],
  "psychz-net|103-126-137-120": ["Sydney", "Australia"],
  "shockhosting-com|203-96-177-151": ["Sydney", "Australia", 1],
  "1gbits-com|146-70-81-63": ["Vienna", "Austria", 1],
  "alwyzon-com|46-102-157-175": ["Vienna", "Austria", 1],
  "black-host|2-59-22-221": ["Vienna", "Austria", 1],
  "hosteroid-uk|212-69-167-70": ["Vienna", "Austria", 1],
  "hosthatch-com|45-91-94-146": ["Vienna", "Austria", 1],
  "x-zoneservers-com|169-40-47-16": ["Vienna", "Austria"],
  "jezahost-com|95-86-162-24": ["Baku", "Azerbaijan", 1],
  "hostingnow-com-br|191-96-156-42": ["Curitiba", "Brazil"],
  "psychz-net|108-181-69-248": ["Sao Paulo", "Brazil"],
  "serverwala-com|157-254-55-139": ["Sao Paulo", "Brazil"],
  "altushost-com|79-142-70-20": ["Sofia", "Bulgaria", 1],
  "darkvps-pro|150-40-98-34": ["Sofia", "Bulgaria"],
  "itldc-com|185-82-216-178": ["Sofia", "Bulgaria", 1],
  "ohost-bg|93-123-16-81": ["Sofia", "Bulgaria"],
  "profitserver-net|195-123-225-19": ["Sofia", "Bulgaria", 1],
  "virterion-com|185-162-10-193": ["Sofia", "Bulgaria"],
  "vpsbg-eu|87-120-37-39": ["Sofia", "Bulgaria"],
  "x-zoneservers-com|141-11-181-82": ["Sofia", "Bulgaria"],
  "xserver-cloud|176-103-62-121": ["Sofia", "Bulgaria"],
  "thomashost-com|198-27-110-93": ["Beauharnois", "Canada"],
  "freerangecloud-com|23-133-64-240": ["Calgary", "Canada", 1],
  "karashost-com|198-27-110-92": ["Montreal", "Canada"],
  "freerangecloud-com|103-144-177-38": ["North York", "Canada", 1],
  "freerangecloud-com|23-191-80-91": ["Sambro Creek", "Canada", 1],
  "bluevps-com|51-222-96-52": ["Toronto", "Canada", 1],
  "hostnamaste-com|66-63-188-9": ["Toronto", "Canada", 1],
  "hostzealot-com|79-141-167-48": ["Toronto", "Canada", 1],
  "freerangecloud-com|23-154-81-112": ["Vancouver", "Canada", 1],
  "navicosoft-com|134-195-197-215": ["Vancouver", "Canada"],
  "hyberhost-com|23-128-44-156": ["Waterloo", "Canada", 1],
  "freerangecloud-com|23-154-80-4": ["Winnipeg", "Canada", 1],
  "zappiehost-com|216-73-159-144": ["Valdivia", "Chile", 1],
  "bluevps-com|194-55-167-98": ["Agios Athanasios", "Cyprus", 1],
  "hostzealot-com|185-205-187-56": ["Limassol", "Cyprus", 1],
  "hosting-international|194-15-112-224": ["Brno", "Czech Republic", 1],
  "dcxv-com|178-23-189-63": ["Prague", "Czech Republic", 1],
  "finaltek-com|93-99-104-115": ["Prague", "Czech Republic", 1],
  "itldc-com|195-123-245-113": ["Prague", "Czech Republic", 1],
  "profitserver-net|62-233-57-131": ["Prague", "Czech Republic", 1],
  "serverio-io|194-87-28-13": ["Prague", "Czech Republic", 1],
  "webdock-io|89-28-236-16": ["Copenhagen", "Denmark", 1],
  "hostingsupremo-com|186-68-104-152": ["Guayaquil", "Ecuador"],
  "core-eu|5-253-176-16": ["Tallinn", "Estonia"],
  "gmhost-hosting|45-129-96-56": ["Tallinn", "Estonia"],
  "servinga-com|80-77-25-148": ["Tallinn", "Estonia", 1],
  "flokinet-is|37-228-129-22": ["Helsinki", "Finland"],
  "packetra-com|135-181-190-84": ["Tuusula", "Finland", 1],
  "radwebhosting-com|141-195-117-162": ["Aubervilliers", "France", 1],
  "rdp-monster|194-59-30-104": ["Aubervilliers", "France"],
  "lordhosting-com|141-11-165-201": ["Marseille", "France"],
  "ouiheberg-com|141-11-185-20": ["Marseille", "France", 1],
  "rdp-monster|217-217-97-86": ["Marseille", "France"],
  "hostnamaste-com|31-58-102-31": ["Paris", "France", 1],
  "iphoster-net|91-190-185-216": ["Roubaix", "France"],
  "karashost-com|54-37-188-195": ["Roubaix", "France"],
  "thomashost-com|178-32-250-46": ["Roubaix", "France"],
  "virtua-cloud|185-154-154-153": ["Sainghin-en-Melantois", "France", 1],
  "shockhosting-com|195-58-140-172": ["Saint-Denis", "France", 1],
  "bluevps-com|5-196-144-1": ["Strasbourg", "France", 1],
  "virtua-cloud|185-10-17-222": ["Vitry-sur-Seine", "France", 1],
  "itldc-com|46-28-65-154": ["Dusseldorf", "Germany", 1],
  "profitserver-net|82-118-19-126": ["Dusseldorf", "Germany", 1],
  "arct-cloud|201-78-140-118": ["Frankfurt", "Germany"],
  "freakhosting-com|191-96-94-157": ["Frankfurt", "Germany"],
  "fulltimehosting-net|103-153-157-26": ["Frankfurt", "Germany", 1],
  "gmhost-hosting|5-154-181-60": ["Frankfurt", "Germany"],
  "h2-nexus|185-125-50-42": ["Frankfurt", "Germany", 1],
  "hiddence-net|138-226-236-11": ["Frankfurt", "Germany"],
  "hostlife-net|185-74-254-165": ["Frankfurt", "Germany", 1],
  "leapswitch-com|89-37-101-11": ["Frankfurt", "Germany"],
  "nktele-com|213-108-198-13": ["Frankfurt", "Germany"],
  "ouiheberg-com|151-242-147-3": ["Frankfurt", "Germany", 1],
  "profitserver-net|154-222-8-29": ["Frankfurt", "Germany", 1],
  "sayob-com|5-254-8-24": ["Frankfurt", "Germany"],
  "serverio-io|194-87-11-36": ["Frankfurt", "Germany", 1],
  "servinga-com|91-241-93-121": ["Frankfurt", "Germany", 1],
  "shockhosting-com|213-139-205-53": ["Frankfurt", "Germany", 1],
  "spacecore-pro|94-156-122-160": ["Frankfurt", "Germany", 1],
  "virtarix-com|62-113-200-254": ["Frankfurt", "Germany"],
  "x-zoneservers-com|194-77-69-76": ["Frankfurt", "Germany", 1],
  "xserver-cloud|195-211-40-98": ["Frankfurt", "Germany"],
  "spacecore-pro|194-58-41-27": ["Langen", "Germany", 1],
  "virtua-cloud|45-157-116-124": ["Langen", "Germany", 1],
  "bluevps-com|132-243-169-20": ["Limburg", "Germany", 1],
  "iphoster-net|5-178-110-31": ["Limburg", "Germany"],
  "avoro-eu|194-9-6-78": ["Offenbach", "Germany"],
  "itldc-com|217-12-194-227": ["Thessaloniki", "Greece", 1],
  "profitserver-net|217-12-204-102": ["Thessaloniki", "Greece", 1],
  "bluevps-com|103-253-40-148": ["Fanling", "Hong Kong", 1],
  "cloudblast-io|178-83-121-94": ["Hong Kong", "Hong Kong", 1],
  "mlnl-host|45-123-191-69": ["Hong Kong", "Hong Kong"],
  "profitserver-net|154-84-154-15": ["Hong Kong", "Hong Kong", 1],
  "serverastra-com|91-219-236-201": ["Budapest", "Hungary", 1],
  "xethost-com|185-225-69-72": ["Budapest", "Hungary"],
  "flokinet-is|185-165-170-23": ["Reykjavik", "Iceland", 1],
  "leapswitch-com|103-26-207-153": ["Delhi", "India", 1],
  "serverwala-com|181-214-10-157": ["Delhi", "India"],
  "serverwala-com|151-243-98-57": ["Hyderabad", "India"],
  "hostgraber-com|160-187-68-167": ["Kolkata", "India", 1],
  "desivps-com|103-170-132-249": ["Mangalagiri", "India"],
  "leapswitch-com|103-13-113-134": ["Mumbai", "India", 1],
  "psychz-net|108-181-61-250": ["Mumbai", "India"],
  "serverwala-com|185-209-75-110": ["Mumbai", "India"],
  "hostnamaste-com|151-246-161-9": ["Navi Mumbai", "India", 1],
  "clubhosty-com|194-77-89-18": ["Noida", "India"],
  "leapswitch-com|103-250-184-104": ["Pune", "India", 1],
  "hostzop-com|157-20-172-210": ["Siruseri", "India"],
  "unpak-ac-id|103-169-192-148": ["Bogor", "Indonesia", 1],
  "atharva-co-id|103-87-68-234": ["Jakarta", "Indonesia", 1],
  "qwords-com|103-102-153-141": ["Jakarta", "Indonesia", 1],
  "btd-co-id|198-15-25-11": ["Lampung Timur", "Indonesia", 1],
  "atharva-co-id|222-167-229-12": ["Surabaya", "Indonesia", 1],
  "bluevps-com|45-150-108-156": ["Petah Tikva", "Israel", 1],
  "itldc-com|82-118-16-53": ["Milan", "Italy", 1],
  "profitserver-net|82-118-16-88": ["Milan", "Italy", 1],
  "black-host|45-12-60-50": ["Tokyo", "Japan", 1],
  "kuroit-com|45-67-86-138": ["Tokyo", "Japan", 1],
  "perlod-com|74-113-233-153": ["Tokyo", "Japan"],
  "psychz-net|108-181-73-34": ["Tokyo", "Japan"],
  "radwebhosting-com|131-143-94-14": ["Tokyo", "Japan", 1],
  "silicloud-com|103-214-168-128": ["Tokyo", "Japan", 1],
  "megahost-kz|45-136-59-80": ["Aktau", "Kazakhstan"],
  "megahost-kz|45-136-56-103": ["Almaty", "Kazakhstan"],
  "ps-kz|185-4-180-200": ["Almaty", "Kazakhstan", 1],
  "megahost-kz|31-56-240-15": ["Astana", "Kazakhstan", 1],
  "goodhost-kz|185-234-114-10": ["Karaganda", "Kazakhstan"],
  "garmtech-com|91-228-6-253": ["Riga", "Latvia"],
  "itldc-com|195-123-209-61": ["Riga", "Latvia", 1],
  "profitserver-net|195-123-211-190": ["Riga", "Latvia", 1],
  "veesp-com|216-173-70-42": ["Riga", "Latvia", 1],
  "yourserver-se|94-140-114-246": ["Riga", "Latvia", 1],
  "mlnl-host|45-125-65-209": ["Kaunas", "Lithuania"],
  "hosteroid-uk|162-254-86-3": ["Vilnius", "Lithuania", 1],
  "gbnetwork-my|103-72-162-91": ["Cyberjaya", "Malaysia", 1],
  "alexhost-com|176-125-242-138": ["Chisinau", "Moldova", 1],
  "cliqhost-com|87-76-200-205": ["Chisinau", "Moldova", 1],
  "foxcloud-net|194-156-67-67": ["Chisinau", "Moldova"],
  "iphost-online|185-181-228-254": ["Chisinau", "Moldova"],
  "mangohost-net|185-153-198-9": ["Chisinau", "Moldova"],
  "mivocloud-com|185-163-45-146": ["Chisinau", "Moldova", 1],
  "altushost-com|185-10-57-11": ["Amsterdam", "Netherlands", 1],
  "black-host|86-54-28-212": ["Amsterdam", "Netherlands", 1],
  "bluevps-com|91-221-191-12": ["Amsterdam", "Netherlands", 1],
  "c-servers-co-uk|201-3-127-69": ["Amsterdam", "Netherlands", 1],
  "chicagoservers-org|208-66-108-4": ["Amsterdam", "Netherlands", 1],
  "cloudblast-io|89-34-230-32": ["Amsterdam", "Netherlands"],
  "d4networks-com|66-85-95-27": ["Amsterdam", "Netherlands", 1],
  "flokinet-is|185-246-188-50": ["Amsterdam", "Netherlands"],
  "gozenhost-com|95-211-40-249": ["Amsterdam", "Netherlands"],
  "hosthatch-com|31-187-64-131": ["Amsterdam", "Netherlands", 1],
  "hostnamaste-com|91-124-237-9": ["Amsterdam", "Netherlands", 1],
  "hostzealot-com|79-141-164-62": ["Amsterdam", "Netherlands", 1],
  "incognet-io|23-137-249-109": ["Amsterdam", "Netherlands", 1],
  "nktele-com|46-243-3-133": ["Amsterdam", "Netherlands"],
  "profitserver-net|154-83-148-48": ["Amsterdam", "Netherlands"],
  "psychz-net|108-181-59-243": ["Amsterdam", "Netherlands"],
  "shockhosting-com|217-195-153-179": ["Amsterdam", "Netherlands", 1],
  "veesp-com|82-115-5-12": ["Amsterdam", "Netherlands", 1],
  "wasabihosting-com|82-39-186-92": ["Amsterdam", "Netherlands", 1],
  "x-zoneservers-com|82-152-141-86": ["Amsterdam", "Netherlands", 1],
  "zomro-com|80-89-228-67": ["Delft", "Netherlands"],
  "profitserver-net|154-83-140-17": ["Doetinchem", "Netherlands", 1],
  "virtua-cloud|45-157-118-134": ["Doetinchem", "Netherlands", 1],
  "foxcloud-net|185-92-74-66": ["Dronten", "Netherlands"],
  "hyperhost-ua|185-174-173-163": ["Dronten", "Netherlands"],
  "itldc-com|195-123-217-67": ["Dronten", "Netherlands", 1],
  "liteserver-nl|5-2-65-152": ["Dronten", "Netherlands", 1],
  "vps-one|45-129-140-94": ["Dronten", "Netherlands", 1],
  "hostealo-com|171-22-18-78": ["Eygelshoven", "Netherlands"],
  "mlnl-host|93-95-115-19": ["Eygelshoven", "Netherlands"],
  "arct-cloud|201-78-143-45": ["Haarlem", "Netherlands"],
  "kuroit-com|109-205-214-58": ["Haarlem", "Netherlands", 1],
  "servinga-com|31-214-157-119": ["Hague", "Netherlands", 1],
  "freerangecloud-com|206-83-40-36": ["Lelystad", "Netherlands", 1],
  "hostlife-net|185-43-222-150": ["Meppel", "Netherlands"],
  "profitserver-net|195-123-221-10": ["Meppel", "Netherlands", 1],
  "spacecore-pro|80-71-227-205": ["Meppel", "Netherlands", 1],
  "virterion-com|185-162-11-47": ["Naaldwijk", "Netherlands", 1],
  "3v-host-com|195-64-109-110": ["Oude Meer", "Netherlands"],
  "xserver-cloud|193-203-51-199": ["Oude Meer", "Netherlands"],
  "zomro-com|178-159-43-179": ["Oude Meer", "Netherlands", 1],
  "hostsailor-com|45-95-42-81": ["Roosendaal", "Netherlands"],
  "hosteroid-uk|185-75-242-78": ["Schiphol-Rijk", "Netherlands", 1],
  "ouiheberg-com|109-176-91-4": ["Schiphol-Rijk", "Netherlands", 1],
  "ua-hosting-company|185-197-162-82": ["Schiphol-Rijk", "Netherlands"],
  "hostmayo-com|169-239-130-2": ["Wormer", "Netherlands"],
  "zappiehost-com|103-208-85-96": ["Auckland", "New Zealand", 1],
  "sitehub-agency|167-88-51-253": ["Lagos", "Nigeria", 1],
  "hosthatch-com|185-175-56-105": ["Oslo", "Norway", 1],
  "freerangecloud-com|206-83-41-43": ["Sandefjord", "Norway", 1],
  "itldc-com|82-118-21-150": ["Gdansk", "Poland", 1],
  "profitserver-net|82-118-21-158": ["Gdansk", "Poland", 1],
  "xserver-cloud|91-207-60-188": ["Gdynia", "Poland"],
  "iphoster-net|212-119-43-56": ["Ozarow Mazowiecki", "Poland"],
  "zomro-com|45-66-11-170": ["Poznan", "Poland", 1],
  "bluevps-com|193-200-17-39": ["Warsaw", "Poland", 1],
  "host4-biz|185-151-245-48": ["Warsaw", "Poland", 1],
  "hostzealot-com|91-193-18-210": ["Warsaw", "Poland", 1],
  "shockhosting-com|195-58-137-104": ["Warsaw", "Poland", 1],
  "vpshive-net|185-62-1-14": ["Warsaw", "Poland"],
  "x-zoneservers-com|178-95-176-26": ["Warsaw", "Poland"],
  "freakhosting-com|92-62-251-235": ["Wyszkow", "Poland"],
  "vps-direct|109-65-2-253": ["Wyszkow", "Poland", 1],
  "dcxv-com|217-28-140-79": ["Covilha", "Portugal", 1],
  "africloud-com|103-63-29-33": ["Linda-a-Velha", "Portugal", 1],
  "leapswitch-com|188-208-143-252": ["Lisbon", "Portugal"],
  "freakhosting-com|45-13-151-195": ["Bacau", "Romania"],
  "flokinet-is|185-165-171-51": ["Bucharest", "Romania", 1],
  "hosteroid-uk|146-70-213-36": ["Bucharest", "Romania", 1],
  "itldc-com|82-117-255-29": ["Bucharest", "Romania", 1],
  "profitserver-net|82-117-255-202": ["Bucharest", "Romania", 1],
  "servinga-com|185-158-248-211": ["Bucharest", "Romania", 1],
  "shockhosting-com|185-93-221-249": ["Bucharest", "Romania", 1],
  "torchbyte-com|31-6-1-243": ["Bucharest", "Romania"],
  "x-zoneservers-com|152-237-230-78": ["Bucharest", "Romania", 1],
  "mivocloud-com|185-225-17-22": ["Iasi", "Romania", 1],
  "profitserver-net|80-85-152-36": ["Chelyabinsk", "Russia", 1],
  "foxcloud-net|94-103-12-105": ["Moscow", "Russia"],
  "isplevel-com|5-101-88-64": ["Moscow", "Russia"],
  "mivocloud-com|5-252-176-149": ["Moscow", "Russia", 1],
  "profitserver-net|80-85-155-93": ["Moscow", "Russia"],
  "psychz-net|108-181-60-130": ["Moscow", "Russia"],
  "serverwala-com|91-218-114-240": ["Moscow", "Russia"],
  "legionbox-com|185-133-42-15": ["Novosibirsk", "Russia"],
  "veesp-com|94-242-53-104": ["Saint Petersburg", "Russia", 1],
  "hosting-akton-rs|82-214-95-159": ["Belgrade", "Serbia"],
  "mcloud-rs|194-146-57-35": ["Belgrade", "Serbia"],
  "unlimited-rs|185-119-90-31": ["Belgrade", "Serbia"],
  "vps-one|176-98-184-95": ["Belgrade", "Serbia", 1],
  "itldc-com|5-34-176-223": ["Singapore", "Singapore", 1],
  "kuroit-com|157-20-104-3": ["Singapore", "Singapore", 1],
  "profitserver-net|154-196-139-27": ["Singapore", "Singapore", 1],
  "shockhosting-com|103-20-235-208": ["Singapore", "Singapore", 1],
  "soladrive-com|45-42-143-6": ["Singapore", "Singapore"],
  "hosteroid-uk|95-131-202-72": ["Bratislava", "Slovakia", 1],
  "serverio-io|195-133-51-85": ["Bratislava", "Slovakia", 1],
  "vps-one|45-129-141-29": ["Bratislava", "Slovakia", 1],
  "rackzar-com|102-222-22-159": ["Cape Town", "South Africa"],
  "serverwala-com|102-213-5-227": ["Cape Town", "South Africa"],
  "shockhosting-com|85-155-113-162": ["Isando", "South Africa", 1],
  "psychz-net|108-181-120-231": ["Johannesburg", "South Africa"],
  "virtarix-com|102-208-216-166": ["Johannesburg", "South Africa"],
  "zappiehost-com|169-239-128-160": ["Johannesburg", "South Africa", 1],
  "psychz-net|108-181-51-124": ["Seoul", "South Korea"],
  "itldc-com|193-238-154-40": ["Barcelona", "Spain", 1],
  "leapswitch-com|188-241-60-230": ["Barcelona", "Spain"],
  "profitserver-net|46-28-71-47": ["Barcelona", "Spain", 1],
  "psychz-net|108-181-70-237": ["Barcelona", "Spain"],
  "sered-net|46-175-128-169": ["Barcelona", "Spain"],
  "servinga-com|79-132-135-254": ["Barcelona", "Spain", 1],
  "hostealo-com|45-198-55-161": ["Madrid", "Spain"],
  "profitserver-net|45-192-9-22": ["Madrid", "Spain", 1],
  "yourserver-se|185-82-126-210": ["Gothenburg", "Sweden", 1],
  "bluevps-com|46-246-97-189": ["Hagersten", "Sweden", 1],
  "hosthatch-com|153-92-126-212": ["Hagersten", "Sweden", 1],
  "hammervm-com|82-39-155-131": ["Kista", "Sweden"],
  "skhron-eu|103-141-13-173": ["Kista", "Sweden", 1],
  "swedendedicated-com|193-105-134-3": ["Kista", "Sweden"],
  "altushost-com|128-127-105-10": ["Stockholm", "Sweden", 1],
  "hostzealot-com|79-141-174-17": ["Stockholm", "Sweden", 1],
  "servinga-com|45-155-250-149": ["Stockholm", "Sweden", 1],
  "itldc-com|45-90-57-21": ["Geneva", "Switzerland", 1],
  "profitserver-net|45-90-58-159": ["Geneva", "Switzerland", 1],
  "up-network-ch|82-21-4-55": ["Gland", "Switzerland", 1],
  "fsit-com|185-32-124-192": ["Zug", "Switzerland", 1],
  "servinga-com|94-247-42-80": ["Zug", "Switzerland", 1],
  "altushost-com|79-142-69-29": ["Zurich", "Switzerland", 1],
  "cloudarion-com|179-43-128-17": ["Zurich", "Switzerland"],
  "hosthatch-com|45-91-92-167": ["Zurich", "Switzerland", 1],
  "legionbox-com|179-43-152-140": ["Zurich", "Switzerland"],
  "packetra-com|31-7-56-135": ["Zurich", "Switzerland", 1],
  "hostinginside-com|103-150-37-223": ["Taipei", "Taiwan"],
  "psychz-net|103-59-110-241": ["Taipei", "Taiwan"],
  "serverwala-com|185-153-230-144": ["Bursa", "Turkey"],
  "thehost-ua|185-230-91-224": ["Boyarka", "Ukraine", 1],
  "ntup-net|194-38-20-223": ["Dnipro", "Ukraine"],
  "isplevel-com|45-128-148-25": ["Kharkiv", "Ukraine"],
  "gmhost-hosting|185-86-78-77": ["Khmelnytskyi", "Ukraine", 1],
  "hosting-international|194-15-114-9": ["Kyiv", "Ukraine", 1],
  "hostlife-net|195-16-88-166": ["Kyiv", "Ukraine"],
  "hyperhost-ua|195-54-163-164": ["Kyiv", "Ukraine"],
  "itldc-com|193-238-152-126": ["Kyiv", "Ukraine", 1],
  "vikhost-com|185-225-226-150": ["Kyiv", "Ukraine"],
  "vpshive-net|185-243-99-49": ["Kyiv", "Ukraine"],
  "xserver-cloud|176-103-54-191": ["Kyiv", "Ukraine"],
  "serverwala-com|143-14-172-211": ["Dubai", "United Arab Emirates"],
  "cloudblast-io|178-83-122-66": ["Birmingham", "United Kingdom"],
  "rhc-hosting-com|5-10-219-248": ["Bromley", "United Kingdom"],
  "hostworld-uk|5-181-124-254": ["Coventry", "United Kingdom", 1],
  "hyberhost-com|185-242-225-171": ["Coventry", "United Kingdom", 1],
  "hostworld-uk|191-96-110-143": ["Erith", "United Kingdom", 1],
  "iphoster-net|91-199-32-145": ["Erith", "United Kingdom"],
  "uapeer-eu|37-220-10-228": ["Gosport", "United Kingdom", 1],
  "black-host|213-254-179-140": ["London", "United Kingdom", 1],
  "bluevps-com|194-110-246-171": ["London", "United Kingdom", 1],
  "bluevps-com|194-110-246-172": ["London", "United Kingdom", 1],
  "freakhosting-com|109-176-229-59": ["London", "United Kingdom"],
  "hosteroid-uk|185-75-240-231": ["London", "United Kingdom", 1],
  "hostglobal-plus|78-153-140-48": ["London", "United Kingdom", 1],
  "hosthatch-com|45-91-93-241": ["London", "United Kingdom", 1],
  "hostzealot-com|188-119-149-118": ["London", "United Kingdom", 1],
  "kuroit-com|178-239-171-5": ["London", "United Kingdom", 1],
  "lookinghouse-net|165-22-117-153": ["London", "United Kingdom", 1],
  "mlnl-host|45-84-242-211": ["London", "United Kingdom"],
  "navicosoft-com|193-57-33-230": ["London", "United Kingdom"],
  "netcetera-uk|82-25-27-15": ["London", "United Kingdom", 1],
  "ouiheberg-com|94-118-109-6": ["London", "United Kingdom", 1],
  "profitserver-net|45-197-133-7": ["London", "United Kingdom"],
  "psychz-net|108-181-67-238": ["London", "United Kingdom"],
  "sadeemrdp-com|212-134-90-87": ["London", "United Kingdom"],
  "xserver-cloud|91-216-155-171": ["London", "United Kingdom"],
  "hostworld-uk|109-169-10-169": ["Maidenhead", "United Kingdom", 1],
  "soladrive-com|78-157-209-227": ["Maidenhead", "United Kingdom"],
  "servinga-com|45-11-180-129": ["Manchester", "United Kingdom", 1],
  "khanwebhost-com|46-37-124-103": ["Redditch", "United Kingdom", 1],
  "kuroit-com|46-37-124-2": ["Redditch", "United Kingdom", 1],
  "arct-cloud|51-146-56-184": ["Slough", "United Kingdom"],
  "itldc-com|195-211-98-148": ["Arlington Heights", "United States", 1],
  "bluevps-com|62-204-35-247": ["Ashburn", "United States", 1],
  "freerangecloud-com|23-152-224-14": ["Ashburn", "United States", 1],
  "hostzealot-com|79-141-162-45": ["Ashburn", "United States", 1],
  "misaka-io|170-39-224-171": ["Ashburn", "United States", 1],
  "qyrax-net|194-36-38-2": ["Ashburn", "United States"],
  "x-zoneservers-com|64-205-112-111": ["Ashburn", "United States"],
  "leapswitch-com|188-208-140-139": ["Asheville", "United States"],
  "qyrax-net|45-136-115-8": ["Atlanta", "United States"],
  "iwebfusion-net|155-254-19-16": ["Bend", "United States"],
  "mivocloud-com|94-158-244-10": ["Bend", "United States", 1],
  "dedirock-com|199-188-100-133": ["Buffalo", "United States", 1],
  "sadeemrdp-com|157-254-225-148": ["Buffalo", "United States"],
  "soladrive-com|66-248-241-252": ["Buffalo", "United States"],
  "rackgenius-com|163-123-236-141": ["Byron Center", "United States", 1],
  "iwebfusion-net|67-21-32-180": ["Charlotte", "United States"],
  "black-host|212-104-141-150": ["Chicago", "United States", 1],
  "hosthatch-com|45-45-216-45": ["Chicago", "United States", 1],
  "hostzealot-com|79-141-161-60": ["Chicago", "United States", 1],
  "profitserver-net|85-90-199-33": ["Chicago", "United States", 1],
  "psychz-net|108-181-140-247": ["Chicago", "United States"],
  "qyrax-net|45-149-112-8": ["Chicago", "United States"],
  "shockhosting-com|104-36-229-132": ["Chicago", "United States", 1],
  "catalysthost-com|23-163-216-109": ["Dallas", "United States", 1],
  "chicagoservers-org|199-119-139-23": ["Dallas", "United States", 1],
  "d4networks-com|66-85-92-50": ["Dallas", "United States", 1],
  "freakhosting-com|64-72-205-59": ["Dallas", "United States"],
  "hostnamaste-com|208-115-210-58": ["Dallas", "United States", 1],
  "kuroit-com|45-67-87-2": ["Dallas", "United States", 1],
  "plox-host|66-11-123-224": ["Dallas", "United States"],
  "psychz-net|108-181-89-247": ["Dallas", "United States"],
  "qyrax-net|45-66-164-2": ["Dallas", "United States"],
  "radwebhosting-com|208-115-240-214": ["Dallas", "United States", 1],
  "servinga-com|95-133-229-187": ["Dallas", "United States", 1],
  "virtarix-com|91-124-130-205": ["Dallas", "United States"],
  "qyrax-net|5-180-23-2": ["Denver", "United States"],
  "shockhosting-com|216-120-201-223": ["Denver", "United States", 1],
  "qyrax-net|139-28-234-2": ["Detroit", "United States"],
  "hostmayo-com|23-160-56-2": ["Draper", "United States"],
  "rdp-monster|31-57-147-244": ["Edison", "United States"],
  "ua-hosting-company|176-223-109-97": ["Edison", "United States"],
  "kuroit-com|2-58-202-86": ["El Segundo", "United States"],
  "foxcloud-net|38-135-104-39": ["Elk Grove Village", "United States"],
  "freerangecloud-com|103-144-176-201": ["Fremont", "United States", 1],
  "sitehub-agency|167-88-48-17": ["Fremont", "United States", 1],
  "virtua-cloud|194-147-71-155": ["Fremont", "United States", 1],
  "psychz-net|108-181-134-233": ["Herndon", "United States"],
  "khanwebhost-com|23-137-132-211": ["Houston", "United States", 1],
  "silicloud-com|154-19-185-4": ["Irvine", "United States", 1],
  "shockhosting-com|104-225-129-133": ["Jacksonville", "United States", 1],
  "freerangecloud-com|23-152-226-104": ["Kansas City", "United States", 1],
  "hostodo-com|158-51-124-164": ["Las Vegas", "United States", 1],
  "karashost-com|23-92-216-40": ["Lenoir", "United States"],
  "thomashost-com|23-92-210-62": ["Lenoir", "United States"],
  "incognet-io|23-184-48-148": ["Liberty Lake", "United States", 1],
  "chicagoservers-org|23-164-52-4": ["Los Angeles", "United States", 1],
  "cloudarion-com|108-181-0-241": ["Los Angeles", "United States"],
  "dedirock-com|107-174-123-100": ["Los Angeles", "United States", 1],
  "freakhosting-com|150-241-230-17": ["Los Angeles", "United States"],
  "hosthatch-com|31-220-30-5": ["Los Angeles", "United States", 1],
  "hostnamaste-com|148-135-47-77": ["Los Angeles", "United States", 1],
  "hostsailor-com|185-45-195-196": ["Los Angeles", "United States"],
  "itldc-com|107-181-187-112": ["Los Angeles", "United States", 1],
  "iwebfusion-net|70-33-250-68": ["Los Angeles", "United States"],
  "kuroit-com|2-58-201-60": ["Los Angeles", "United States"],
  "legionbox-com|108-181-115-167": ["Los Angeles", "United States"],
  "profitserver-net|156-229-27-15": ["Los Angeles", "United States", 1],
  "psychz-net|108-181-19-105": ["Los Angeles", "United States"],
  "serverwala-com|23-94-181-10": ["Los Angeles", "United States"],
  "shockhosting-com|208-123-119-248": ["Los Angeles", "United States", 1],
  "soladrive-com|66-248-240-56": ["Los Angeles", "United States"],
  "terranode-net|130-12-243-16": ["Los Angeles", "United States", 1],
  "chicagoservers-org|208-66-109-4": ["Miami", "United States", 1],
  "freakhosting-com|155-117-117-19": ["Miami", "United States"],
  "hostodo-com|158-51-125-205": ["Miami", "United States", 1],
  "itldc-com|5-34-179-107": ["Miami", "United States", 1],
  "profitserver-net|5-34-178-72": ["Miami", "United States", 1],
  "qyrax-net|171-22-111-6": ["Miami", "United States"],
  "xserver-cloud|193-203-49-97": ["Miami", "United States"],
  "iwebfusion-net|199-102-45-95": ["Monticello", "United States"],
  "xenspec-com|23-160-192-5": ["Mt Prospect", "United States", 1],
  "hostworld-uk|107-161-161-147": ["New York", "United States", 1],
  "lookinghouse-net|167-71-169-50": ["New York", "United States", 1],
  "radwebhosting-com|141-195-116-47": ["North Bergen", "United States", 1],
  "bluevps-com|146-19-49-185": ["Oak Brook", "United States", 1],
  "qyrax-net|2-56-117-2": ["Phoenix", "United States"],
  "freakhosting-com|151-243-93-26": ["Reston", "United States"],
  "kuroit-com|45-11-230-2": ["Reston", "United States"],
  "cloudblast-io|192-166-82-235": ["Salt Lake City", "United States", 1],
  "charityhost-org|154-56-121-70": ["San Francisco", "United States", 1],
  "qyrax-net|213-59-112-43": ["San Jose", "United States"],
  "desivps-com|45-15-124-218": ["Santa Clara", "United States", 1],
  "xenspec-com|208-86-32-7": ["Santa Clara", "United States", 1],
  "bluevps-com|45-66-249-37": ["Seattle", "United States", 1],
  "itldc-com|195-211-96-127": ["Seattle", "United States", 1],
  "profitserver-net|195-211-96-92": ["Seattle", "United States", 1],
  "qyrax-net|45-88-160-3": ["Seattle", "United States"],
  "shockhosting-com|209-182-225-169": ["Seattle", "United States", 1],
  "smarthost-net|45-14-115-166": ["Seattle", "United States", 1],
  "soladrive-com|69-5-55-9": ["Seattle", "United States"],
  "hosteroid-uk|162-254-85-201": ["Secaucus", "United States", 1],
  "hosthatch-com|185-213-26-112": ["Secaucus", "United States", 1],
  "itldc-com|195-123-233-22": ["Secaucus", "United States", 1],
  "misaka-io|170-39-226-138": ["Secaucus", "United States", 1],
  "nktele-com|45-8-157-215": ["Secaucus", "United States"],
  "ouiheberg-com|50-117-3-144": ["Secaucus", "United States", 1],
  "profitserver-net|195-123-233-187": ["Secaucus", "United States", 1],
  "rackgenius-com|198-134-20-74": ["Southfield", "United States", 1],
  "charityhost-org|23-128-116-251": ["Spring", "United States", 1],
  "d4networks-com|66-85-94-67": ["Staten Island", "United States", 1],
  "serverastra-com|217-28-130-48": ["Staten Island", "United States", 1],
  "serverio-io|166-88-170-20": ["Staten Island", "United States", 1],
  "shockhosting-com|144-208-126-12": ["Staten Island", "United States", 1],
  "monovm-com|23-227-203-151": ["Tampa", "United States", 1],
  "iphoster-net|104-234-50-224": ["Warrenton", "United States", 1],
  "gozenhost-com|207-58-174-9": ["Washington", "United States"],
  "sadeemrdp-com|104-234-94-64": ["Washington", "United States"],
  "chicagoservers-org|172-99-249-12": ["West Chicago", "United States", 1],
  "serverwala-com|103-232-122-158": ["Ho Chi Minh", "Vietnam"],
  "hosting-international|194-15-115-231": ["Singapore", "Singapore"],
  "qyrax-net|185-161-70-2": ["New York", "United States"],
};

const LOOKINGHOUSE_SERVERS = Object.entries(LOOKINGHOUSE_SITES).map(([key, [city, country, ipv6]], i) => {
  const [company, item] = key.split("|");
  return {
    id: 1100 + i,
    city,
    country,
    provider: "Looking.House",
    type: "lookinghouse",
    company,
    item,
    ipv6: ipv6 === 1,
  };
});

// ─── RackNerd looking glasses ─────────────────────────────────────────────────
// Each site runs network_tests.php, which answers an AJAX call with a small
// HTML page that holds the ping text.

const RACKNERD_SITES = {
  "lg-ams":   ["Amsterdam", "Netherlands"],
  "lg-ash":   ["Ashburn", "United States"],
  "lg-atl":   ["Atlanta", "United States"],
  "lg-chi":   ["Chicago", "United States"],
  "lg-dal":   ["Dallas", "United States"],
  "lg-dub":   ["Dublin", "Ireland"],
  "lg-fr":    ["Strasbourg", "France"],
  "lg-lax03": ["Los Angeles", "United States"],
  "lg-ny":    ["New York", "United States"],
  "lg-sea":   ["Seattle", "United States"],
  "lg-sj":    ["San Jose", "United States"],
  "lg-tor":   ["Toronto", "Canada"],
};

const RACKNERD_SERVERS = Object.entries(RACKNERD_SITES).map(([site, [city, country]], i) => ({
  id: 1600 + i,
  city,
  country,
  provider: "RackNerd",
  type: "racknerd",
  host: `${site}.racknerd.com`,
}));

// ─── More Hybula looking glasses ──────────────────────────────────────────────
// HostDzire, OrangeVPS and IpServerOne run hybula/lookingglass, the software
// behind AS20278 (type "hybula"). Each entry is [city, country, provider, URL].

const HYBULA_SITES = [
  ["Mumbai",          "India",         "HostDzire",   "https://lg-mum-india.hostdzire.com/"],
  ["Singapore",       "Singapore",     "HostDzire",   "https://lg-singapore.hostdzire.com/"],
  ["Tokyo",           "Japan",         "HostDzire",   "https://lg-tyo-japan.hostdzire.com/"],
  ["Washington, D.C.", "United States", "HostDzire",  "https://lg-wdc-usa.hostdzire.com/"],
  ["San Francisco",   "United States", "HostDzire",   "https://lg-sfo-usa.hostdzire.com/"],
  ["Los Angeles",     "United States", "HostDzire",   "https://lg-lax-usa.hostdzire.com/"],
  ["Montreal",        "Canada",        "HostDzire",   "https://lg-mtl-ca.hostdzire.com/"],
  ["Amsterdam",       "Netherlands",   "HostDzire",   "https://lg-ams-nl.hostdzire.com/"],
  ["Frankfurt",       "Germany",       "HostDzire",   "https://lg-fra-de.hostdzire.com/"],
  ["London",          "United Kingdom", "HostDzire",  "https://lg-lon-uk.hostdzire.com/"],
  ["Singapore",       "Singapore",     "OrangeVPS",   "https://sg-lg.orangevps.com/"],
  ["Kansas City",     "United States", "OrangeVPS",   "https://kcmo-lg.orangevps.com/"],
  ["Hong Kong",       "Hong Kong",     "OrangeVPS",   "https://hk-lg.orangevps.com/"],
  ["Los Angeles",     "United States", "OrangeVPS",   "https://la-lg.orangevps.com/"],
  ["Cyberjaya",       "Malaysia",      "IpServerOne", "https://lg2.ipserverone.com/"],
  ["Singapore",       "Singapore",     "IpServerOne", "https://lg3.ipserverone.com/"],
  ["Hong Kong",       "Hong Kong",     "IpServerOne", "https://lg5.ipserverone.com/"],
  ["Kuching",         "Malaysia",      "IpServerOne", "https://lg6.ipserverone.com/"],
  ["Oude Meer",       "Netherlands",   "NovoServe",   "https://lg.nl.novoserve.com/"],
  ["Edison",          "United States", "NovoServe",   "https://lg.us.novoserve.com/"],
  ["Tirana",          "Albania",       "Host.al",     "https://lg.host.al/"],
  ["Zaventem",        "Belgium",       "Unix-Solutions", "https://lg.unix-solutions.be/"],
  ["Rotterdam",       "Netherlands",   "servinga",    "https://lg-nl.servinga.cloud/"],
  ["Frankfurt",       "Germany",       "servinga",    "https://lg-de.servinga.cloud/"],
  ["Tallinn",         "Estonia",       "servinga",    "https://lg-ee.servinga.cloud/"],
  ["Dronten",         "Netherlands",   "LiteServer",  "https://lg-drn.liteserver.nl/"],
  ["Sandefjord",      "Norway",        "Gigahost",    "https://lg.gigahost.no/"],
  ["Hünenberg",       "Switzerland",   "SinaVPS",     "https://lg.zug.sinavps.ch/"],
  ["Moscow",          "Russia",        "eServer.ru",  "https://lg.ru.eserver.net/"],
  ["Frankfurt",       "Germany",       "ETH-Services", "https://lg.eth-services.de/"],
  ["Chisinau",        "Moldova",       "AlexHost",    "https://lg.alexhost.com/"],
  ["Frankfurt",       "Germany",       "level66.network", "https://lg.level66.services/"],
  ["Adelaide",        "Australia",     "KernWi-Fi",   "https://lg.kernwifi.com.au/"],
  ["Amsterdam",       "Netherlands",   "Hybula",      "https://lg-ams-nl.hybu.la/"],
  ["Rosh HaAyin",     "Israel",        "HQserv",      "https://lg.hqserv.co.il/"],
  ["Frankfurt",       "Germany",       "dataforest",  "https://lg.dataforest.net/"],
  ["Vienna",          "Austria",       "PipeHost",    "https://lg-vie.pipehost.net/"],
  ["New York",        "United States", "Shock Hosting", "https://ny-lg.shockhosting.com/"],
  ["Santiago",        "Chile",         "INFOFRACTAL", "https://lg.infofractal.io/"],
  ["Chicago",         "United States", "Tzulo",       "https://lg.tzulo.com/"],
  ["Nicosia",         "Cyprus",        "NetFlash",    "https://lg.netflash.com.cy/"],
  ["Jakarta",         "Indonesia",     "ZEUSS",       "https://lg.zeuss.id/"],
  ["Jakarta",         "Indonesia",     "BLiP",        "https://lg.blip.net.id/"],
  ["Kharkiv",         "Ukraine",       "WEARENET",    "https://lg.as51903.weare.net.ua/"],
  ["Amsterdam",       "Netherlands",   "HostPalace",  "https://lg.host-palace.com/"],
];

const HYBULA_EXTRA_SERVERS = HYBULA_SITES.map(([city, country, provider, lgUrl], i) => ({
  id: 1620 + i,
  city,
  country,
  provider,
  type: "hybula",
  lgUrl,
}));

// ─── Hyperglass looking glasses ───────────────────────────────────────────────
// A hyperglass site answers a POST to /api/query with JSON that carries the
// ping text in "output". The location and the ping directive belong to the
// site configuration, so each probe stores both. ASNs come from PeeringDB.
// Each entry is [provider, city, country, asn, API base, location, directive].

const HYPERGLASS_SITES = [
  ["Actus-Info", "Warsaw", "Poland", 197790, "https://lg.actus-info.pl", "waw", "ping"],
  ["Actus-Info", "Wrocław", "Poland", 197790, "https://lg.actus-info.pl", "wro", "ping"],
  ["Astound", "Allentown", "United States", 6079, "http://lookingglass.astound.net", "allentown_pa_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Allentown", "United States", 6079, "http://lookingglass.astound.net", "allentown_pa_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Boston", "United States", 6079, "http://lookingglass.astound.net", "boston_ma_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Boston", "United States", 6079, "http://lookingglass.astound.net", "boston_ma_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Chicago", "United States", 6079, "http://lookingglass.astound.net", "chicago_il_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Chicago", "United States", 6079, "http://lookingglass.astound.net", "chicago_il_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Dallas", "United States", 11404, "http://lookingglass.astound.net", "dallas_tx_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Dallas", "United States", 7459, "http://lookingglass.astound.net", "dallas_tx_router_a_as7459", "__hyperglass_juniper_ping__"],
  ["Astound", "Dallas", "United States", 11404, "http://lookingglass.astound.net", "dallas_tx_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Dallas", "United States", 7459, "http://lookingglass.astound.net", "dallas_tx_router_b_as7459", "__hyperglass_juniper_ping__"],
  ["Astound", "Hillsboro", "United States", 11404, "http://lookingglass.astound.net", "hillsboro_or", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Lanham", "United States", 6079, "http://lookingglass.astound.net", "lanham_md_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Lanham", "United States", 6079, "http://lookingglass.astound.net", "lanham_md_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "New York City", "United States", 6079, "http://lookingglass.astound.net", "new_york_city_ny_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "New York City", "United States", 6079, "http://lookingglass.astound.net", "new_york_city_ny_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Philadelphia", "United States", 6079, "http://lookingglass.astound.net", "philadelphia_pa_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Philadelphia", "United States", 6079, "http://lookingglass.astound.net", "philadelphia_pa_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "San Jose", "United States", 11404, "http://lookingglass.astound.net", "san_jose_ca_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "San Jose", "United States", 11404, "http://lookingglass.astound.net", "san_jose_ca_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "San Marcos", "United States", 7459, "http://lookingglass.astound.net", "san_marcos_tx_router_a", "__hyperglass_juniper_ping__"],
  ["Astound", "San Marcos", "United States", 7459, "http://lookingglass.astound.net", "san_marcos_tx_router_b", "__hyperglass_juniper_ping__"],
  ["Astound", "Seattle", "United States", 11404, "http://lookingglass.astound.net", "seattle_wa_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Seattle", "United States", 11404, "http://lookingglass.astound.net", "seattle_wa_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Atomic Access", "Cape Town", "South Africa", 328266, "https://lg.atomic.co.za", "router_-_cpt-ter-r1", "__hyperglass_frr_ping__"],
  ["Atomic Access", "Cape Town", "South Africa", 328266, "https://lg.atomic.co.za", "router_-_cpt-ter-r2", "__hyperglass_frr_ping__"],
  ["Atomic Access", "Cape Town", "South Africa", 328266, "https://lg.atomic.co.za", "view_-_cpt-ter-ipt1", "__hyperglass_frr_ping__"],
  ["Atomic Access", "Cape Town", "South Africa", 328266, "https://lg.atomic.co.za", "view_-_cpt-ter-ipt2", "__hyperglass_frr_ping__"],
  ["Atomic Access", "Cape Town", "South Africa", 328266, "https://lg.atomic.co.za", "view_-_cpt-ter-view1", "__hyperglass_frr_ping__"],
  ["Certto Telecomunicações", "Tupãssi", "Brazil", 28130, "http://lg.certto.com.br", "certto_telecom", "__hyperglass_frr_ping__"],
  ["Conexão Bahia Sul", "Itagi", "Brazil", 268674, "https://lg.bahiasul.com.br", "borda_cidade_itagi_ba", "__hyperglass_huawei_ping__"],
  ["Datacenter Luxembourg", "Bettembourg", "Luxembourg", 24611, "https://lg.datacenter.eu", "bettembourg_lu", "__hyperglass_juniper_ping__"],
  ["Datacenter Luxembourg", "Windhof", "Luxembourg", 24611, "https://lg.datacenter.eu", "windhof_lu", "__hyperglass_juniper_ping__"],
  ["Dimensione", "Milan", "Italy", 202870, "https://lg.dimensione.com", "mix_primary", "__hyperglass_juniper_ping__"],
  ["Dimensione", "Milan", "Italy", 202870, "https://lg.dimensione.com", "mix_secondary", "__hyperglass_juniper_ping__"],
  ["Dimensione", "Rome", "Italy", 202870, "https://lg.dimensione.com", "namex_primary", "__hyperglass_juniper_ping__"],
  ["Dimensione", "Rome", "Italy", 202870, "https://lg.dimensione.com", "namex_secondary", "__hyperglass_juniper_ping__"],
  ["Home NOC Operators Group", "Fukuoka", "Japan", 59105, "https://weblg.homenoc.ad.jp", "fukuoka_jp", "__hyperglass_juniper_ping__"],
  ["Home NOC Operators Group", "Manila", "Philippines", 59105, "https://weblg.homenoc.ad.jp", "manila_ph", "__hyperglass_juniper_ping__"],
  ["Home NOC Operators Group", "Osaka", "Japan", 59105, "https://weblg.homenoc.ad.jp", "osaka_jp", "__hyperglass_juniper_ping__"],
  ["Home NOC Operators Group", "Taipei", "Taiwan", 59105, "https://weblg.homenoc.ad.jp", "taipei_tw", "__hyperglass_juniper_ping__"],
  ["Hosted Network", "Brisbane", "Australia", 133120, "https://lg.hostednetwork.com.au", "nextdc_b2", "__hyperglass_juniper_ping__"],
  ["Hosted Network", "Melbourne", "Australia", 133120, "https://lg.hostednetwork.com.au", "equinix_me1", "__hyperglass_juniper_ping__"],
  ["Hosted Network", "Perth", "Australia", 133120, "https://lg.hostednetwork.com.au", "nextdc_p1", "__hyperglass_juniper_ping__"],
  ["Hosted Network", "Sydney", "Australia", 133120, "https://lg.hostednetwork.com.au", "equinix_sy4", "__hyperglass_juniper_ping__"],
  ["ITS Telecomunicações", "Salvador", "Brazil", 28186, "https://lg.itsbrasil.net", "its_ssa_liz", "__hyperglass_juniper_ping__"],
  ["ITS Telecomunicações", "Salvador", "Brazil", 28186, "https://lg.itsbrasil.net", "its_ssa_red", "__hyperglass_juniper_ping__"],
  ["Jet Telecom", "Goiânia", "Brazil", 263558, "http://lg.grupojet.com.br", "rtr-bgp-gna-nm-01", "__hyperglass_huawei_ping__"],
  ["MegaLink", "Barreiras", "Brazil", 265269, "https://lg.megalinkpiaui.com.br", "barreiras", "__hyperglass_huawei_ping__"],
  ["MegaLink", "Belém", "Brazil", 265269, "https://lg.megalinkpiaui.com.br", "belm", "__hyperglass_huawei_ping__"],
  ["MegaLink", "Floriano", "Brazil", 265269, "https://lg.megalinkpiaui.com.br", "floriano", "__hyperglass_huawei_ping__"],
  ["MegaLink", "Fortaleza", "Brazil", 265269, "https://lg.megalinkpiaui.com.br", "fortaleza", "__hyperglass_huawei_ping__"],
  ["MegaLink", "Imperatriz", "Brazil", 265269, "https://lg.megalinkpiaui.com.br", "imperatriz", "__hyperglass_huawei_ping__"],
  ["MegaLink", "Picos", "Brazil", 265269, "https://lg.megalinkpiaui.com.br", "picos", "__hyperglass_huawei_ping__"],
  ["MegaLink", "São Luís", "Brazil", 265269, "https://lg.megalinkpiaui.com.br", "so_lus", "__hyperglass_huawei_ping__"],
  ["MegaLink", "São Paulo", "Brazil", 265269, "https://lg.megalinkpiaui.com.br", "so_paulo", "__hyperglass_juniper_ping__"],
  ["MegaLink", "Teresina", "Brazil", 265269, "https://lg.megalinkpiaui.com.br", "teresina", "__hyperglass_huawei_ping__"],
  ["Moji-Netrix", "Amsterdam", "Netherlands", 62000, "https://lg.as62000.net", "amsterdam_nikhef", "__hyperglass_arista_eos_ping__"],
  ["Moji-Netrix", "Marseille", "France", 62000, "https://lg.as62000.net", "marseille_elder", "__hyperglass_arista_eos_ping__"],
  ["Moji-Netrix", "Marseille", "France", 62000, "https://lg.as62000.net", "marseille_mrs2", "__hyperglass_arista_eos_ping__"],
  ["Moji-Netrix", "Paris", "France", 62000, "https://lg.as62000.net", "paris_elder", "__hyperglass_arista_eos_ping__"],
  ["Moji-Netrix", "Paris", "France", 62000, "https://lg.as62000.net", "paris_pa3", "__hyperglass_arista_eos_ping__"],
  ["Moji-Netrix", "Paris", "France", 62000, "https://lg.as62000.net", "paris_th2", "__hyperglass_arista_eos_ping__"],
  ["NetVip", "Cuiabá", "Brazil", 267059, "https://lg.netvipmt.com.br", "netvip_borda", "__hyperglass_huawei_ping__"],
  ["NovaNET", "Canguçu", "Brazil", 263442, "https://lg.nova.net.br", "canguu_rs", "ping"],
  ["NTT DATA South Africa", "Cape Town", "South Africa", 20011, "https://lg.as20011.net", "cape_town", "__hyperglass_frr_ping__"],
  ["NTT DATA South Africa", "Durban", "South Africa", 20011, "https://lg.as20011.net", "durban", "__hyperglass_frr_ping__"],
  ["NTT DATA South Africa", "Johannesburg", "South Africa", 20011, "https://lg.as20011.net", "johannesburg", "__hyperglass_frr_ping__"],
  ["O.P.T. New Caledonia", "Nouméa", "New Caledonia", 18200, "https://lookingglass.opt.nc", "noumea_nc", "__hyperglass_cisco_ios_ping__"],
  ["On Q Communications", "Brisbane", "Australia", 7594, "https://lg.as7594.net", "nextdc_b1", "__hyperglass_frr_ping__"],
  ["QuickHost", "Manchester", "United Kingdom", 209243, "https://lg.quickhost.uk", "quickhost_dc1", "__hyperglass_juniper_ping__"],
  ["Spadhausen", "Bologna", "Italy", 62166, "https://lg.spadhausen.com", "boix_bologna_it", "ping"],
  ["Spadhausen", "Ferrara", "Italy", 62166, "https://lg.spadhausen.com", "feix_ferrara_it", "ping"],
  ["Superloop", "Adelaide", "Australia", 38195, "https://lg.superloop.com", "nextdc_a1", "__hyperglass_cisco_xr_ping__"],
  ["Superloop", "Brisbane", "Australia", 38195, "https://lg.superloop.com", "next_dc_b2", "__hyperglass_cisco_xr_ping__"],
  ["Superloop", "Melbourne", "Australia", 38195, "https://lg.superloop.com", "vocus_dc3", "__hyperglass_cisco_xr_ping__"],
  ["Superloop", "Perth", "Australia", 38195, "https://lg.superloop.com", "nextdc_p2", "__hyperglass_cisco_xr_ping__"],
  ["Superloop", "Sydney", "Australia", 38195, "https://lg.superloop.com", "equinix_data_centre_sy1", "__hyperglass_cisco_xr_ping__"],
  ["Telstra", "Adelaide", "Australia", 1221, "https://lg.tools.telstra.net", "adelaide_-_flinders", "__hyperglass_bird_ping__"],
  ["Telstra", "Adelaide", "Australia", 1221, "https://lg.tools.telstra.net", "adelaide_-_waymouth", "__hyperglass_bird_ping__"],
  ["Telstra", "Brisbane", "Australia", 1221, "https://lg.tools.telstra.net", "brisbane_-_charlotte", "__hyperglass_bird_ping__"],
  ["Telstra", "Brisbane", "Australia", 1221, "https://lg.tools.telstra.net", "brisbane_-_woolloongabba", "__hyperglass_bird_ping__"],
  ["Telstra", "Melbourne", "Australia", 1221, "https://lg.tools.telstra.net", "melbourne_-_exhibition", "__hyperglass_bird_ping__"],
  ["Telstra", "Melbourne", "Australia", 1221, "https://lg.tools.telstra.net", "melbourne_-_windsor", "__hyperglass_bird_ping__"],
  ["Telstra", "Perth", "Australia", 1221, "https://lg.tools.telstra.net", "perth_-_pier", "__hyperglass_bird_ping__"],
  ["Telstra", "Perth", "Australia", 1221, "https://lg.tools.telstra.net", "perth_-_wellington", "__hyperglass_bird_ping__"],
  ["Telstra", "Sydney", "Australia", 1221, "https://lg.tools.telstra.net", "sydney_-_chatswood", "__hyperglass_bird_ping__"],
  ["Telstra", "Sydney", "Australia", 1221, "https://lg.tools.telstra.net", "sydney_-_kent", "__hyperglass_bird_ping__"],
  ["UPX", "Miami", "United States", 52863, "https://lg.upx.com", "miami", "show-ping"],
  ["UPX", "São Paulo", "Brazil", 52863, "https://lg.upx.com", "so_paulo", "show-ping"],
  ["Vocus Communications", "Perth", "Australia", 4826, "https://lg.vocus.network", "perth", "__hyperglass_juniper_ping__"],
  ["Vocus Communications", "Sydney", "Australia", 4826, "https://lg.vocus.network", "sydney", "__hyperglass_juniper_ping__"],
  ["WARIAN", "Amsterdam", "Netherlands", 56911, "https://lg.warian.net", "nlams1-xe004", "show-ping"],
  ["WARIAN", "Barcelona", "Spain", 56911, "https://lg.warian.net", "esbcn1-xe006", "show-ping"],
  ["WARIAN", "Bari", "Italy", 56911, "https://lg.warian.net", "itbri1-xe008", "show-ping"],
  ["WARIAN", "Dublin", "Ireland", 56911, "https://lg.warian.net", "iedub1-xe005", "show-ping"],
  ["WARIAN", "Milan", "Italy", 56911, "https://lg.warian.net", "itmil2-xe003", "show-ping"],
  ["WARIAN", "Naples", "Italy", 56911, "https://lg.warian.net", "itnap1-xe001", "show-ping"],
  ["WARIAN", "Naples", "Italy", 56911, "https://lg.warian.net", "itnap3-xe007", "show-ping"],
  ["WARIAN", "Querétaro", "Mexico", 56911, "https://lg.warian.net", "mxqro1-xe009", "show-ping"],
  ["WARIAN", "Rome", "Italy", 56911, "https://lg.warian.net", "itrom1-xe002", "show-ping"],
  ["Westman Communications Group", "Brandon", "Canada", 19016, "https://lg.westmancom.com", "brandon_1", "__hyperglass_arista_eos_ping__"],
  ["Westman Communications Group", "Brandon", "Canada", 19016, "https://lg.westmancom.com", "brandon_2", "__hyperglass_arista_eos_ping__"],
  ["Westman Communications Group", "Chicago", "United States", 19016, "https://lg.westmancom.com", "chicago", "__hyperglass_juniper_ping__"],
  ["Westman Communications Group", "Toronto", "Canada", 19016, "https://lg.westmancom.com", "toronto", "__hyperglass_juniper_ping__"],
  ["Westman Communications Group", "Winnipeg", "Canada", 19016, "https://lg.westmancom.com", "winnipeg_1", "__hyperglass_juniper_ping__"],
  ["Westman Communications Group", "Winnipeg", "Canada", 19016, "https://lg.westmancom.com", "winnipeg_4", "__hyperglass_juniper_ping__"],
  ["Rocket Network", "São Paulo", "Brazil", 268624, "https://lg.rocketnetwork.com.br", "rocketnetwork_-_sp", "__hyperglass_frr_ping__"],
  ["GNM", "Amsterdam", "Netherlands", 31500, "https://lg.gnm.net", "amsterdam_am6", "__hyperglass_cisco_xr_ping__"],
  ["GNM", "Amsterdam", "Netherlands", 31500, "https://lg.gnm.net", "amsterdam_am4", "__hyperglass_cisco_xr_ping__"],
  ["GNM", "Frankfurt", "Germany", 31500, "https://lg.gnm.net", "frankfurt", "__hyperglass_cisco_xr_ping__"],
  ["GNM", "Helsinki", "Finland", 31500, "https://lg.gnm.net", "helsinki", "__hyperglass_cisco_xr_ping__"],
  ["GNM", "Stockholm", "Sweden", 31500, "https://lg.gnm.net", "stockholm", "__hyperglass_cisco_xr_ping__"],
  ["OpenX", "São Paulo", "Brazil", 263444, "https://lg.openx.com.br", "sp-4", "__hyperglass_juniper_ping__"],
  ["OpenX", "São Paulo", "Brazil", 263444, "https://lg.openx.com.br", "sp-2", "__hyperglass_juniper_ping__"],
  ["OpenX", "Osasco", "Brazil", 263444, "https://lg.openx.com.br", "asc_osasco", "__hyperglass_juniper_ping__"],
  ["OpenX", "Fortaleza", "Brazil", 263444, "https://lg.openx.com.br", "for_vtal", "__hyperglass_juniper_ping__"],
  ["obe.net", "Amsterdam", "The Netherlands", 3399, "https://lg.as3399.net", "amsterdam_digital_realty_ams-dlr", "__hyperglass_juniper_ping__"],
  ["obe.net", "Amsterdam", "The Netherlands", 3399, "https://lg.as3399.net", "amsterdam_nikhef_ams-nkf", "__hyperglass_juniper_ping__"],
  ["obe.net", "Copenhagen", "Denmark", 3399, "https://lg.as3399.net", "copenhagen_digital_realty_cph-dlr", "__hyperglass_juniper_ping__"],
  ["obe.net", "Gothenburg", "Sweden", 3399, "https://lg.as3399.net", "gothenburg_gothnet_marieholm_got-shg5", "__hyperglass_juniper_ping__"],
  ["obe.net", "Helsinki", "Finland", 3399, "https://lg.as3399.net", "helsinki_telia_helsinki_hel-thdc", "__hyperglass_juniper_ping__"],
  ["obe.net", "Oslo", "Norway", 3399, "https://lg.as3399.net", "oslo_blix_bdc_osl-bdc", "__hyperglass_juniper_ping__"],
  ["obe.net", "Stockholm", "Sweden", 3399, "https://lg.as3399.net", "stockholm_digital_realty_kis-dlr", "__hyperglass_juniper_ping__"],
  ["obe.net", "Stockholm", "Sweden", 3399, "https://lg.as3399.net", "stockholm_equinix_sk1_bmm-sk1", "__hyperglass_juniper_ping__"],
  ["obe.net", "Stockholm", "Sweden", 3399, "https://lg.as3399.net", "stockholm_obenet_kista_gate_kis-kg", "__hyperglass_juniper_ping__"],
  ["obe.net", "Stockholm", "Sweden", 3399, "https://lg.as3399.net", "stockholm_obenet_riverlake_als-rl1", "__hyperglass_juniper_ping__"],
  ["obe.net", "Stockholm", "Sweden", 3399, "https://lg.as3399.net", "stockholm_stokab_kn7_sto-kn7", "__hyperglass_juniper_ping__"],
  ["Infortel Comunicações LTDA", "Eunápolis", "Brazil", 53180, "https://lg.infortel.net.br", "eunpolis_-_rt09", "__hyperglass_juniper_ping__"],
  ["Infortel Comunicações LTDA", "Eunápolis", "Brazil", 53180, "https://lg.infortel.net.br", "eunpolis_-_rt06", "__hyperglass_juniper_ping__"],
  ["Infortel Comunicações LTDA", "Almenara", "Brazil", 53180, "https://lg.infortel.net.br", "almenara_-_rt05", "__hyperglass_juniper_ping__"],
  ["Infortel Comunicações LTDA", "Vitória da Conquista", "Brazil", 53180, "https://lg.infortel.net.br", "vitria_da_conquista_-_rt08", "__hyperglass_juniper_ping__"],
  ["Infortel Comunicações LTDA", "Bom Jesus da Lapa", "Brazil", 53180, "https://lg.infortel.net.br", "bom_jesus_da_lapa_-_rt11", "__hyperglass_juniper_ping__"],
  ["Infortel Comunicações LTDA", "São Paulo", "Brazil", 53180, "https://lg.infortel.net.br", "equinix_sp4_-_rt10", "__hyperglass_juniper_ping__"],
  ["Joint Multimedia Cable Network", "Odesa", "Ukraine", 34187, "https://lg.odessa.tv", "odesa_ua_border", "__hyperglass_juniper_ping__"],
  ["Softdados", "Salvador", "Brazil", 52873, "https://lg.softdados.net", "ptx-ssa-01", "__hyperglass_juniper_ping__"],
  ["Ampernet Telecom", "Ampére", "Brazil", 28158, "https://lg.ampernet.com.br", "ampre", "__hyperglass_juniper_ping__"],
  ["Ampernet Telecom", "Francisco Beltrão", "Brazil", 28158, "https://lg.ampernet.com.br", "francisco_beltro", "__hyperglass_juniper_ping__"],
  ["Ampernet Telecom", "Ponta Grossa", "Brazil", 28158, "https://lg.ampernet.com.br", "ponta_grossa", "__hyperglass_juniper_ping__"],
  ["Ampernet Telecom", "Guaíra", "Brazil", 28158, "https://lg.ampernet.com.br", "guaira", "__hyperglass_juniper_ping__"],
  ["Thera Telecom", "Gna", "Chad", 14619, "https://lg.thera.net.br", "gna", "__hyperglass_juniper_ping__"],
  ["Eaí", "Barueri", "Brazil", 61599, "https://lg.as61599.net.br", "barueri_sp", "__hyperglass_juniper_ping__"],
  ["Eaí", "Osasco", "Brazil", 61599, "https://lg.as61599.net.br", "osasco_sp", "__hyperglass_juniper_ping__"],
  ["Eaí", "Curitiba", "Brazil", 61599, "https://lg.as61599.net.br", "curitiba_pr", "__hyperglass_juniper_ping__"],
  ["Viva Tecnologia", "Camaçari", "Brazil", 61618, "https://lg.vivatecnologia.com.br", "are01cambabr", "__hyperglass_huawei_ping__"],
  ["Viva Tecnologia", "Salvador", "Brazil", 61618, "https://lg.vivatecnologia.com.br", "ssadcesu01babr", "__hyperglass_huawei_ping__"],
  ["WorldWifi", "São Paulo", "Brazil", 263966, "https://lg.nocworldwifi.com.br", "bgp_sp3", "__hyperglass_huawei_ping__"],
  ["WorldWifi", "São Paulo", "Brazil", 263966, "https://lg.nocworldwifi.com.br", "bgp_sp4", "__hyperglass_huawei_ping__"],
  ["Webfoco", "Salvador", "Brazil", 52720, "https://lg.webfoco.net", "salvador", "__hyperglass_huawei_ping__"],
  ["Silva Telecom", "Guarulhos", "Brazil", 264577, "https://lg.silvatelecom.com.br", "guarulhos_central_silva", "silva-ping"],
  ["Nexthop", "Oslo", "Norway", 49788, "https://lg.nexthop.no", "vaultica_osl01", "__hyperglass_juniper_ping__"],
  ["Nexthop", "Oslo", "Norway", 49788, "https://lg.nexthop.no", "bulk_os-ix", "__hyperglass_juniper_ping__"],
  ["Proxxima Telecom", "Campina Grande", "Brazil", 262773, "https://lg.proxximatelecom.com.br", "campina_grande_pb", "__hyperglass_nokia_sros_ping__"],
  ["Proxxima Telecom", "Lajedo", "Brazil", 262773, "https://lg.proxximatelecom.com.br", "lajedo_pe", "__hyperglass_nokia_sros_ping__"],
  ["Proxxima Telecom", "Natal", "Brazil", 262773, "https://lg.proxximatelecom.com.br", "natal_rn", "__hyperglass_nokia_sros_ping__"],
  ["Proxxima Telecom", "Capim Grosso", "Brazil", 262773, "https://lg.proxximatelecom.com.br", "capim_grosso_ba", "__hyperglass_nokia_sros_ping__"],
  ["Managed Networks", "Sydney", "Australia", 38887, "https://lg.managednet.network", "sydney_equinix_sy1", "__hyperglass_arista_eos_ping__"],
  ["Managed Networks", "Melbourne", "Australia", 38887, "https://lg.managednet.network", "melbourne_equinix_me1", "__hyperglass_arista_eos_ping__"],
  ["Managed Networks", "Perth", "Australia", 38887, "https://lg.managednet.network", "perth_equinix_pe2", "__hyperglass_arista_eos_ping__"],
  ["Beloved Hyperglass User", "Warsaw", "Poland", 65001, "https://lg.24it.pl", "warsaw", "__hyperglass_bird_ping__"],
  ["oneCorp GmbH", "Düsseldorf", "Germany", 204035, "https://lg.onecorp.eu", "dsseldorf_de_debug", "ping"],
  ["oneCorp GmbH", "Dallas", "United States", 204035, "https://lg.onecorp.eu", "dallas_tx_debug", "ping"],
  ["DMC Telecom", "São Paulo", "Brazil", 268551, "https://lg.dmctelecom.com.br", "dmc_pop_gru", "__hyperglass_huawei_ping__"],
  ["TIG.com VOCÊ!", "Tianguá", "Brazil", 262393, "https://lg.tiangua.com.br", "tianguce_-_01", "__hyperglass_huawei_ping__"],
  ["PT Skyline Semesta", "Jakarta", "Indonesia", 55653, "https://lg.skyline.net.id", "id_-_jakarta_dc_1_cgk", "__hyperglass_vyos_ping__"],
  ["Beloved Hyperglass User", "Amsterdam", "The Netherlands", 65001, "https://lg.bgp.rodeo", "amsterdam", "__hyperglass_bird_ping__"],
  ["Beloved Hyperglass User", "Enschede", "The Netherlands", 65001, "https://lg.bgp.rodeo", "enschede", "__hyperglass_bird_ping__"],
  ["Tricetel", "Ashburn", "United States", 10761, "http://looking-glass.tricetel.net", "router1iad", "__hyperglass_juniper_ping__"],
  ["Tricetel", "Ashburn", "United States", 10761, "http://looking-glass.tricetel.net", "router2iad", "__hyperglass_juniper_ping__"],
  ["Tricetel", "Los Angeles", "United States", 10761, "http://looking-glass.tricetel.net", "router1lax", "__hyperglass_juniper_ping__"],
  ["Tricetel", "Los Angeles", "United States", 10761, "http://looking-glass.tricetel.net", "router2lax", "__hyperglass_juniper_ping__"],
  ["Tricetel", "Dallas", "United States", 10761, "http://looking-glass.tricetel.net", "router1dal", "__hyperglass_juniper_ping__"],
  ["Tricetel", "Dallas", "United States", 10761, "http://looking-glass.tricetel.net", "router2dal", "__hyperglass_juniper_ping__"],
  ["Tricetel", "New York", "United States", 10761, "http://looking-glass.tricetel.net", "router1nyc", "__hyperglass_juniper_ping__"],
  ["Tricetel", "New York", "United States", 10761, "http://looking-glass.tricetel.net", "router2nyc", "__hyperglass_juniper_ping__"],
  ["Tricetel", "London", "United Kingdom", 10761, "http://looking-glass.tricetel.net", "router1lon", "__hyperglass_juniper_ping__"],
  ["Tricetel", "London", "United Kingdom", 10761, "http://looking-glass.tricetel.net", "router2lon", "__hyperglass_juniper_ping__"],
  ["GNX", "Amsterdam", "Netherlands", 42156, "https://lg.gnx.net", "amsterdam_1_nl", "__hyperglass_juniper_ping__"],
  ["GNX", "Amsterdam", "Netherlands", 42156, "https://lg.gnx.net", "amsterdam_2_nl", "__hyperglass_juniper_ping__"],
  ["GNX", "London", "United Kingdom", 42156, "https://lg.gnx.net", "london_1_uk", "__hyperglass_juniper_ping__"],
  ["GNX", "London", "United Kingdom", 42156, "https://lg.gnx.net", "london_2_uk", "__hyperglass_juniper_ping__"],
  ["GNX", "Dubai", "United Arab Emirates", 42156, "https://lg.gnx.net", "dubai_1_uae", "__hyperglass_juniper_ping__"],
  ["GNX", "Dubai", "United Arab Emirates", 42156, "https://lg.gnx.net", "dubai_2_uae", "__hyperglass_juniper_ping__"],
  ["GNX", "Abu Dhabi", "United Arab Emirates", 42156, "https://lg.gnx.net", "abu_dhabi_1_uae", "__hyperglass_juniper_ping__"],
  ["GNX", "Abu Dhabi", "United Arab Emirates", 42156, "https://lg.gnx.net", "abu_dhabi_2_uae", "__hyperglass_juniper_ping__"],
  ["Vixel Telecom", "Itapecuru Mirim", "Brazil", 271609, "https://lg.vixel.com.br", "vixel_telecom_itapecuru", "__hyperglass_huawei_ping__"],
  ["Arcolink Telecomunicazioni S.r.l.", "Milan", "Italy", 51333, "https://lg.as51333.net", "milan_italy", "__hyperglass_huawei_ping__"],
  ["Arcolink Telecomunicazioni S.r.l.", "Rome", "Italy", 51333, "https://lg.as51333.net", "rome_italy", "__hyperglass_huawei_ping__"],
  ["Arcolink Telecomunicazioni S.r.l.", "Florence", "Italy", 51333, "https://lg.as51333.net", "firenze_italy", "__hyperglass_huawei_ping__"],
  ["JMJR Enterprises OPC", "Koronadal", "Philippines", 154267, "https://lg.jmjropc.com", "koronadal_core", "__hyperglass_bird_ping__"],
  ["Ibérica de Redes (REDI)", "Valencia", "Spain", 214286, "https://lg.ibericaderedes.es", "valencia_vlc", "__hyperglass_cisco_xr_ping__"],
  ["LightSpeed Technologies", "Canton", "United States", 55077, "http://lg.lsti.net", "canton", "__hyperglass_bird_ping__"],
  ["ziesel.network", "Amsterdam", "Netherlands", 205079, "https://lg.ziesel.network", "pve1nlams1", "ping"],
  ["ziesel.network", "Enschede", "Netherlands", 205079, "https://lg.ziesel.network", "rtr1nlens1", "ping"],
  ["ziesel.network", "Zwolle", "Netherlands", 205079, "https://lg.ziesel.network", "rtr1nlzwo1", "ping"],
  ["Mundivox Communications", "São Paulo", "Brazil", 17222, "https://as17222.mundivox.com", "so_paulo_04", "__hyperglass_juniper_ping__"],
  ["Mundivox Communications", "São Paulo", "Brazil", 17222, "https://as17222.mundivox.com", "so_paulo_02", "__hyperglass_juniper_ping__"],
  ["Mundivox Communications", "Fortaleza", "Brazil", 17222, "https://as17222.mundivox.com", "fortaleza_01", "__hyperglass_juniper_ping__"],
  ["Mundivox Communications", "Rio de Janeiro", "Brazil", 17222, "https://as17222.mundivox.com", "rio_de_janeiro_01", "__hyperglass_juniper_ping__"],
  ["Astound", "San Marcos", "United States", 6079, "http://lg.rcn.net", "san_marcos_tx_router_a", "__hyperglass_juniper_ping__"],
  ["Astound", "San Marcos", "United States", 6079, "http://lg.rcn.net", "san_marcos_tx_router_b", "__hyperglass_juniper_ping__"],
  ["Astound", "Dallas", "United States", 6079, "http://lg.rcn.net", "dallas_tx_router_a_as7459", "__hyperglass_juniper_ping__"],
  ["Astound", "Dallas", "United States", 6079, "http://lg.rcn.net", "dallas_tx_router_b_as7459", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londhx-sbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Leeds", "United Kingdom", 65001, "https://alice.ja.net", "leedbc-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Oxford", "United Kingdom", 65001, "https://alice.ja.net", "oxfoii-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Reading", "United Kingdom", 65001, "https://alice.ja.net", "readss-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Aberdeen", "United Kingdom", 65001, "https://alice.ja.net", "aber-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Aberdeen", "United Kingdom", 65001, "https://alice.ja.net", "aber-ban2janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Dundee", "United Kingdom", 65001, "https://alice.ja.net", "dund-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Bristol", "United Kingdom", 65001, "https://alice.ja.net", "briswe-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Dundee", "United Kingdom", 65001, "https://alice.ja.net", "dund-ban3janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londtw-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londpg-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Edinburgh", "United Kingdom", 65001, "https://alice.ja.net", "edinsc-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Manchester", "United Kingdom", 65001, "https://alice.ja.net", "manckh-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Bradford", "United Kingdom", 65001, "https://alice.ja.net", "bradjb-rbr2janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londpg-lar1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Dundee", "United Kingdom", 65001, "https://alice.ja.net", "dundpp-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Newcastle upon Tyne", "United Kingdom", 65001, "https://alice.ja.net", "newcct-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Lowestoft", "United Kingdom", 65001, "https://alice.ja.net", "lowdss-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Glasgow", "United Kingdom", 65001, "https://alice.ja.net", "glasss-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Leeds", "United Kingdom", 65001, "https://alice.ja.net", "leedlu-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Sheffield", "United Kingdom", 65001, "https://alice.ja.net", "shefcb-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "York", "United Kingdom", 65001, "https://alice.ja.net", "yorkbs-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Leeds", "United Kingdom", 65001, "https://alice.ja.net", "leedlm-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Reading", "United Kingdom", 65001, "https://alice.ja.net", "readdy-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Sheffield", "United Kingdom", 65001, "https://alice.ja.net", "shefhb-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Bradford", "United Kingdom", 65001, "https://alice.ja.net", "bradss-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Hull", "United Kingdom", 65001, "https://alice.ja.net", "hulldb-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Bradford", "United Kingdom", 65001, "https://alice.ja.net", "bradrb-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Bradford", "United Kingdom", 65001, "https://alice.ja.net", "bradjb-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Huddersfield", "United Kingdom", 65001, "https://alice.ja.net", "huddcs-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Hull", "United Kingdom", 65001, "https://alice.ja.net", "hullcc-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "York", "United Kingdom", 65001, "https://alice.ja.net", "yorktd-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Huddersfield", "United Kingdom", 65001, "https://alice.ja.net", "huddbs-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Slough", "United Kingdom", 65001, "https://alice.ja.net", "sloudc-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Slough", "United Kingdom", 65001, "https://alice.ja.net", "sloudc-ban2janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Leeds", "United Kingdom", 65001, "https://alice.ja.net", "leedhb-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Leeds", "United Kingdom", 65001, "https://alice.ja.net", "leedjg-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londhx-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Stirling", "United Kingdom", 65001, "https://alice.ja.net", "stirus-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Stirling", "United Kingdom", 65001, "https://alice.ja.net", "stirus-ban2janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Peterborough", "United Kingdom", 65001, "https://alice.ja.net", "petess-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londpg-sbr2janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londtw-lar1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londtw-sbr2janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Lowestoft", "United Kingdom", 65001, "https://alice.ja.net", "lowdss-sbr2janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londhx-ban3janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londtt-ban3janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londhx-ban2janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londtt-ban2janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Manchester", "United Kingdom", 65001, "https://alice.ja.net", "mancrh-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Manchester", "United Kingdom", 65001, "https://alice.ja.net", "mancwh-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Preston", "United Kingdom", 65001, "https://alice.ja.net", "presab-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Manchester", "United Kingdom", 65001, "https://alice.ja.net", "manckh-ban2janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Dundee", "United Kingdom", 65001, "https://alice.ja.net", "dundsf-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Leeds", "United Kingdom", 65001, "https://alice.ja.net", "leedbc-sbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Leeds", "United Kingdom", 65001, "https://alice.ja.net", "leeddc-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Leeds", "United Kingdom", 65001, "https://alice.ja.net", "leeddc-ban2janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londtt-sbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Manchester", "United Kingdom", 65001, "https://alice.ja.net", "manckh-sbr2janet", "__hyperglass_juniper_ping__"],
  ["SpainWISP", "Madrid", "Spain", 8637, "https://lg.spainwisp.net", "rt-mad-02", "bird_ping"],
  ["Net Express", "Brasília", "Brazil", 265482, "http://lg.netexpressbrasil.com", "bgp-bsb", "bsb-ping-vrf-internet"],
  ["Pentanet", "Perth", "Australia", 10214, "https://lg.pentanet.com.au", "per01_perth_wa", "pentanet-ping"],
  ["Pentanet", "Sydney", "Australia", 10214, "https://lg.pentanet.com.au", "syd01_sydney_nsw", "pentanet-ping"],
  ["Voanet Telecomunicações", "Salvador", "Brazil", 52872, "https://lg.voanet.net.br", "ssaba_-_rta-01", "Juniper_Ping_RT1"],
  ["Voanet Telecomunicações", "Salvador", "Brazil", 52872, "https://lg.voanet.net.br", "ssaba_-_rta-02", "Juniper_Ping_RT2"],
  ["Zamix Multiplay", "Rio de Janeiro", "Brazil", 65001, "http://lg.zamix.com.br", "gw1_rj", "NokiaPing"],
  ["Zamix Multiplay", "São Paulo", "Brazil", 65001, "http://lg.zamix.com.br", "gw2_sp", "NokiaPing"],
  ["Roll Tide Network", "Tuscaloosa", "United States", 401731, "https://lg.rolltide.network", "tuscaloosa_al_bgp1tcl", "vyos_ping"],
  ["Roll Tide Network", "Ashburn", "United States", 401731, "https://lg.rolltide.network", "ashburn_va_rtr1ash", "vyos_ping"],
  ["VERIXI", "Brussels", "Belgium", 6696, "https://lg.verixi.net", "bruxelles_intx1", "verixi_ping"],
  ["Lazco Cloud", "Taipei", "Taiwan", 131630, "https://lg.lazco.tw", "taiwan-taipei", "lazco-ping"],
  ["Lazco Cloud", "Taichung", "Taiwan", 131630, "https://lg.lazco.tw", "taiwan-taichung", "lazco-ping"],
  ["iFIBRA TELECOM", "Guarapuava", "Brazil", 52587, "https://lg.ifibratelecom.com.br", "ifibra_guarapuava_brasil", "JuniperPing"],
  ["G&G Telecom", "Saint Petersburg", "Russia", 207239, "https://lg.gigt.ru", "asbr1spbru", "junos_ping"],
  ["G&G Telecom", "Saint Petersburg", "Russia", 207239, "https://lg.gigt.ru", "asbr2spbru", "junos_ping"],
  ["Netcrawler Inc.", "Toronto", "Canada", 65001, "https://lg.netcrawler.ca", "toronto_on", "safe_ping"],
  ["SDN Communicaitons", "Minneapolis", "United States", 13576, "https://lookingglass.sdncommunications.com", "mstp_asn_393417_54r", "juniper-ping"],
  ["SDN Communicaitons", "Denver", "United States", 13576, "https://lookingglass.sdncommunications.com", "denver_310_telcom", "__hyperglass_nokia_sros_ping__"],
  ["SDN Communicaitons", "Sioux Falls", "United States", 13576, "https://lookingglass.sdncommunications.com", "sioux_falls_2900_58r", "__hyperglass_nokia_sros_ping__"],
  ["SDN Communicaitons", "Sioux Falls", "United States", 13576, "https://lookingglass.sdncommunications.com", "sioux_falls_mstp_52r", "__hyperglass_nokia_sros_ping__"],
  ["SDN Communicaitons", "Rapid City", "United States", 13576, "https://lookingglass.sdncommunications.com", "rapid_city_51r", "__hyperglass_nokia_sros_ping__"],
  ["SDN Communicaitons", "Minneapolis", "United States", 13576, "https://lookingglass.sdncommunications.com", "minneapolis_cologix", "__hyperglass_nokia_sros_ping__"],
  ["SDN Communicaitons", "Omaha", "United States", 13576, "https://lookingglass.sdncommunications.com", "omaha_farnam", "__hyperglass_nokia_sros_ping__"],
  ["inq. ZA", "Cape Town", "South Africa", 37314, "https://lg.inq.co.za", "za_cape_town_teraco_rondebosch", "vyos_ping"],
  ["inq. ZA", "Johannesburg", "South Africa", 37314, "https://lg.inq.co.za", "za_johannesburg_liquid_midrand", "vyos_ping"],
  ["inq. ZA", "Johannesburg", "South Africa", 37314, "https://lg.inq.co.za", "za_johannesburg_teraco_isando", "vyos_ping"],
  ["Astound", "Chicago", "United States", 6079, "http://lg.rcn.net", "chicago_il_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Chicago", "United States", 6079, "http://lg.rcn.net", "chicago_il_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Allentown", "United States", 6079, "http://lg.rcn.net", "allentown_pa_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Allentown", "United States", 6079, "http://lg.rcn.net", "allentown_pa_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Philadelphia", "United States", 6079, "http://lg.rcn.net", "philadelphia_pa_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Philadelphia", "United States", 6079, "http://lg.rcn.net", "philadelphia_pa_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Lanham", "United States", 6079, "http://lg.rcn.net", "lanham_md_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Lanham", "United States", 6079, "http://lg.rcn.net", "lanham_md_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "New York", "United States", 6079, "http://lg.rcn.net", "new_york_city_ny_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "New York", "United States", 6079, "http://lg.rcn.net", "new_york_city_ny_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Boston", "United States", 6079, "http://lg.rcn.net", "boston_ma_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Boston", "United States", 6079, "http://lg.rcn.net", "boston_ma_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Dallas", "United States", 6079, "http://lg.rcn.net", "dallas_tx_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Dallas", "United States", 6079, "http://lg.rcn.net", "dallas_tx_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Seattle", "United States", 6079, "http://lg.rcn.net", "seattle_wa_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Seattle", "United States", 6079, "http://lg.rcn.net", "seattle_wa_router_b", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "Hillsboro", "United States", 6079, "http://lg.rcn.net", "hillsboro_or", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "San Jose", "United States", 6079, "http://lg.rcn.net", "san_jose_ca_router_a", "__hyperglass_cisco_xr_ping__"],
  ["Astound", "San Jose", "United States", 6079, "http://lg.rcn.net", "san_jose_ca_router_b", "__hyperglass_cisco_xr_ping__"],
  ["VSX Networks", "Maringá", "Brazil", 262355, "https://lg.vsx.com.br", "maring_-_pr", "vsx-ping"],
  ["VSX Networks", "Barueri", "Brazil", 262355, "https://lg.vsx.com.br", "barueri_-_sp", "vsx-ping"],
  ["VSX Networks", "Curitiba", "Brazil", 262355, "https://lg.vsx.com.br", "curitiba_-_pr", "vsx-ping"],
  ["VSX Networks", "São Paulo", "Brazil", 262355, "https://lg.vsx.com.br", "so_paulo_-_sp", "vsx-ping"],
  ["Huge Networks", "Miami", "United States", 264409, "https://lg.huge-networks.com", "mi1_-_miami", "huge_juniper_ping"],
  ["Huge Networks", "São Paulo", "Brazil", 264409, "https://lg.huge-networks.com", "sp4_-_so_paulo", "huge_juniper_ping"],
  ["Huge Networks", "Porto Alegre", "Brazil", 264409, "https://lg.huge-networks.com", "poa_-_porto_alegre", "huge_juniper_ping"],
  ["Huge Networks", "Fortaleza", "Brazil", 264409, "https://lg.huge-networks.com", "for_-_fortaleza", "huge_nokia_classic_ping"],
  ["Huge Networks", "Rio de Janeiro", "Brazil", 264409, "https://lg.huge-networks.com", "rj2_-_rio_de_janeiro", "huge_nokia_mdcli_ping"],
  ["Grupo Telecom", "Palmas", "Brazil", 274757, "https://lg.grupotelecom.net.br", "palmas_to_plm", "tocantins_ping"],
  ["Grupo Telecom", "São Paulo", "Brazil", 274757, "https://lg.grupotelecom.net.br", "so_paulo_sp_spo", "saopaulo_ping"],
  ["AS218400", "Frankfurt", "Germany", 218400, "https://lg.comatit.de", "frankfurt", "as218400_ping"],
  ["AS218400", "Amsterdam", "The Netherlands", 218400, "https://lg.comatit.de", "amsterdam", "as218400_ping"],
  ["Acuity Technologies, LLC", "Atlanta", "United States", 22915, "https://lg.burn.net", "core1atl1", "frr-ping"],
  ["Acuity Technologies, LLC", "Chicago", "United States", 22915, "https://lg.burn.net", "core1ord1", "frr-ping"],
  ["Acuity Technologies, LLC", "Cincinnati", "United States", 22915, "https://lg.burn.net", "edge1cvg1", "frr-ping"],
  ["Acuity Technologies, LLC", "Cincinnati", "United States", 22915, "https://lg.burn.net", "edge2cvg1", "frr-ping"],
  ["Jisc", "Slough", "United Kingdom", 65001, "https://alice.ja.net", "slouba-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londtt-ban1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londtt-gw1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Manchester", "United Kingdom", 65001, "https://alice.ja.net", "manckh-gw1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londtt-gw2janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Middlesbrough", "United Kingdom", 65001, "https://alice.ja.net", "middpw-rbr2janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "London", "United Kingdom", 65001, "https://alice.ja.net", "londop-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Belfast", "United Kingdom", 65001, "https://alice.ja.net", "belfgr-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Belfast", "United Kingdom", 65001, "https://alice.ja.net", "belfms-rbr1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Manchester", "United Kingdom", 65001, "https://alice.ja.net", "mancwh-gw1janet", "__hyperglass_juniper_ping__"],
  ["Jisc", "Huddersfield", "United Kingdom", 65001, "https://alice.ja.net", "huddbs-rbr2janet", "__hyperglass_juniper_ping__"],
  ["Infomaniak Network SA", "Geneva", "Switzerland", 29222, "https://lg.as29222.net", "lgas29222net", "frr_ping"],
  ["Jisc", "Stoke-on-Trent", "United Kingdom", 65001, "https://alice.ja.net", "stonss-rbr1janet", "__hyperglass_juniper_ping__"],
];

const HYPERGLASS_SERVERS = HYPERGLASS_SITES.map(([provider, city, country, asn, api, location, directive], i) => ({
  id: 1700 + i,
  city,
  country,
  provider,
  type: "hyperglass",
  asn,
  api,
  location,
  directive,
}));

// ─── More Hybula looking glasses (second table) ───────────────────────────────
// Newer hybula/lookingglass sites, some of which need the terms checkbox.
// Each entry is [city, country, provider, URL].

const HYBULA2_SITES = [
  ["Chicago", "United States", "Shock Hosting", "https://il-lg.shockhosting.com/"],
  ["Miami", "United States", "Shock Hosting", "https://fl-lg.shockhosting.com/"],
  ["Dallas", "United States", "Shock Hosting", "https://tx-lg.shockhosting.com/"],
  ["Los Angeles", "United States", "Shock Hosting", "https://la-lg.shockhosting.com/"],
  ["Denver", "United States", "Shock Hosting", "https://co-lg.shockhosting.com/"],
  ["Seattle", "United States", "Shock Hosting", "https://wa-lg.shockhosting.com/"],
  ["London", "United Kingdom", "Shock Hosting", "https://uk-lg.shockhosting.com/"],
  ["Paris", "France", "Shock Hosting", "https://fr-lg.shockhosting.com/"],
  ["Amsterdam", "Netherlands", "Shock Hosting", "https://nl-lg.shockhosting.com/"],
  ["Frankfurt", "Germany", "Shock Hosting", "https://de-lg.shockhosting.com/"],
  ["Bucharest", "Romania", "Shock Hosting", "https://ro-lg.shockhosting.com/"],
  ["São Paulo", "Brazil", "Shock Hosting", "https://br-lg.shockhosting.com/"],
  ["Sydney", "Australia", "Shock Hosting", "https://au-lg.shockhosting.com/"],
  ["Singapore", "Singapore", "Shock Hosting", "https://sg-lg.shockhosting.com/"],
  ["Tokyo", "Japan", "Shock Hosting", "https://jp-lg.shockhosting.com/"],
  ["Warsaw", "Poland", "Shock Hosting", "https://pl-lg.shockhosting.com/"],
  ["Tokyo", "Japan", "OrangeVPS", "https://jp-lg.orangevps.com/"],
  ["Thessaloniki", "Greece", "Host.al", "https://gr.lg.host.al/"],
  ["Skopje", "North Macedonia", "Host.al", "https://mkd.lg.host.al/"],
  ["Zaventem", "Belgium", "Unix-Solutions", "https://lg-zav.unix-solutions.be/"],
  ["Leuven", "Belgium", "Unix-Solutions", "https://lg-leu.unix-solutions.be/"],
  ["Manchester", "United Kingdom", "servinga", "https://lg-uk.servinga.cloud/"],
  ["Stockholm", "Sweden", "servinga", "https://lg-se.servinga.cloud/"],
  ["Zug", "Switzerland", "servinga", "https://lg-ch.servinga.cloud/"],
  ["Bucharest", "Romania", "servinga", "https://lg-ro.servinga.cloud/"],
  ["Barcelona", "Spain", "servinga", "https://lg-es.servinga.cloud/"],
  ["Dallas", "United States", "servinga", "https://lg-us.servinga.cloud/"],
  ["Amsterdam", "Netherlands", "AlexHost", "https://lg-nl.alexhost.com/"],
  ["Tällberg", "Sweden", "AlexHost", "https://lg-se.alexhost.com/"],
  ["Sofia", "Bulgaria", "AlexHost", "https://lg-bg.alexhost.com/"],
  ["Zurich", "Switzerland", "AlexHost", "https://lg-ch.alexhost.com/"],
  ["Vélizy-Villacoublay", "France", "AlexHost", "https://lg-fr.alexhost.com/"],
  ["Bucharest", "Romania", "AlexHost", "https://lg-ro.alexhost.com/"],
  ["London", "United Kingdom", "AlexHost", "https://lg-uk.alexhost.com/"],
  ["Helsinki", "Finland", "AlexHost", "https://lg-fi.alexhost.com/"],
  ["Bratislava", "Slovakia", "eServer.ru", "https://lg.sk.eserver.net/"],
  ["Kwai Chung", "Hong Kong", "eServer.ru", "https://lg.hk.eserver.net/"],
  ["Belgrade", "Serbia", "eServer.ru", "https://lg.rs.eserver.net/"],
  ["Eygelshoven", "Netherlands", "PipeHost", "https://lg-eyg.pipehost.net/"],
  ["Podgorica", "Montenegro", "eServer.ru", "https://lg.me.eserver.net/"],
  ["Frankfurt", "Germany", "PipeHost", "https://lg-fra.pipehost.net/"],
  ["Maribor", "Slovenia", "PipeHost", "https://lg-mb.pipehost.net/"],
  ["Stockholm", "Sweden", "PipeHost", "https://lg-sto.pipehost.net/"],
  ["Kyiv", "Ukraine", "WEARENET", "https://lg.as41320.weare.net.ua/"],
  ["Vienna", "Austria", "Evolus-IX - Evolus IT Solutions GmbH, AT", "https://lg.as215120.net/"],
  ["Lviv", "Ukraine", "ACTPA-AS - PC &#34;Astra-net&#34;, UA", "https://lg.astra.in.ua/"],
  ["Salt Lake City", "United States", "FIBERSTATE - FiberState, LLC, US", "https://slc.lg.fiberstate.com/"],
  ["Paris", "France", "VIRTUO - 12651980 CANADA INC., CA", "https://cdg.lg.virtuo.host/"],
  ["Lutsk", "Ukraine", "INCOMPLAST-SERVICE - &#34;INCOMPLAST SERVICE&#34; LLC, UA", "https://lg.westnet.com.ua/"],
  ["Istanbul", "Turkey", "BRNCHOST - Baran Cirak, TR", "https://lg.brnchost.com/"],
  ["Frankfurt", "Germany", "SPACECORE - SPACECORE SOLUTION LTD, GB", "https://de.lg.spacecore.pro/"],
  ["Amsterdam", "Netherlands", "LSG - Lungu Stefan Gabriel, RO", "https://lg.as205941.org/"],
  ["Montreal", "Canada", "EDCC-1-23116 - Enovum Data Centers Corp., CA", "https://lg.as23116.net/"],
  ["Spokane", "United States", "ARDENT-NETWORKS - Ardent Wireless, LLC, US", "https://lg.ardentnetworks.net/"],
  ["Vienna", "Austria", "Alpenhost - Ronald Agorsah trading as Alpenhost e.U., AT", "https://lg.as208024.net/"],
  ["São Paulo", "Brazil", "HOSTING NOW NET LTDA, BR", "https://lg.hostingnow.com.br/"],
  ["Stockholm", "Sweden", "INTERNETPORT-AS - Internetport Sweden AB, SE", "https://lg.internetport.com/"],
  ["London", "United Kingdom", "AIRBYTES - AIRBYTES COMMUNICATIONS Limited, GB", "https://lg.as62172.net/"],
  ["Peterborough", "United Kingdom", "DSM - DSM (GB) Limited, GB", "https://lg.as48070.net/"],
  ["Moscow", "Russia", "T1CLOUD-AS - LLC &#34;T1Cloud&#34;, RU", "https://lg.t1-cloud.ru/"],
  ["Spring", "United States", "TXNET - TXNet Communications LLC, US", "https://lg.62467.net/"],
  ["Langen", "Germany", "Schleyer-EDV - Schleyer-EDV UG, DE", "https://lg.schleyer-edv.de/"],
  ["Dhaka", "Bangladesh", "WOLAST-AS-AP - Wolast Technologies, BD", "https://lg-bd1.gotmyhost.com/"],
  ["Mumbai", "India", "TIER4CLOU-AS - Tier 4 Cloud Services, IN", "https://lg-mumbai.advancedserverdns.com/"],
  ["Toronto", "Canada", "HOSTBILBY - HostBilby Inc., CA", "https://tor-lg.hostbilby.com/"],
  ["Jakarta", "Indonesia", "IDNIC-INDOTECHNO-AS-ID - PT Indotechno Digital Komputasi, ID", "https://lg-id.plasawebhost.com/"],
  ["Miami", "United States", "SERVERSP-AS - ServerSP LLC, US", "https://lg.serversp.com/"],
  ["Dhaka", "Bangladesh", "HOSTOMEGA-AS-AP - HOSTOMEGA, BD", "https://lg-bd1.hostomega.com/"],
  ["Jakarta", "Indonesia", "RAJASA-AS-ID-AP - PT. Raja Sepadan Abadi, ID", "https://lg.idroot.com/"],
  ["Hong Kong", "Hong Kong", "M2012LIMITED-AS - 2012 Limited, HK", "https://lookingglass.netfront.net/"],
  ["Los Angeles", "United States", "SOLIDNETWORK-AS-02 - SolidNetwork Technologies, Inc., US", "https://lg.lax.netops.me/"],
  ["Milan", "Italy", "Fibersix - Francesco Ascione trading as FIBERSIX, IT", "https://lg.fibersix.it/"],
  ["Gdańsk", "Poland", "PL-3K33 - 3K33 sp. z o.o., PL", "https://lg-pl.strike.bz/"],
  ["Amsterdam", "Netherlands", "WASABI-AS - Thomas Sebastiaan Viet trading as Wasabi Hosting, NL", "https://lg-ams.wasabihosting.com/"],
  ["Istanbul", "Turkey", "CLOUDBT - CloudBT Telekomunikasyon Anonim Sirketi, TR", "https://lg.cloudbt.com/"],
  ["Warsaw", "Poland", "PROCHAZKA-AS - Jakub Prochazka, CZ", "https://waw.lg.byte-a-lab.eu/"],
  ["Amsterdam", "Netherlands", "AS-KRUSESEC - Peter Kruse, DK", "https://lg.as215541.nl/"],
  ["Hong Kong", "Hong Kong", "hk-premium-lg.orangevps.com", "https://hk-premium-lg.orangevps.com/"],
  ["Ashburn", "United States", "Rackdog", "https://lg-ash.rackdog.com/"],
  ["Secaucus", "United States", "Rackdog", "https://lg-ny.rackdog.com/"],
  ["Chicago", "United States", "Rackdog", "https://lg-chi.rackdog.com/"],
  ["London", "United Kingdom", "Rackdog", "https://lg-uk.rackdog.com/"],
  ["Amsterdam", "Netherlands", "Rackdog", "https://lg-nl.rackdog.com/"],
  ["Redondo Beach", "United States", "Rackdog", "https://lg-la.rackdog.com/"],
  ["Seattle", "United States", "Rackdog", "https://lg-sea.rackdog.com/"],
  ["Sydney", "Australia", "Rackdog", "https://lg-au.rackdog.com/"],
  ["Frankfurt", "Germany", "Rackdog", "https://lg-de.rackdog.com/"],
  ["São Paulo", "Brazil", "Rackdog", "https://lg-br.rackdog.com/"],
  ["Hong Kong", "Hong Kong", "Rackdog", "https://lg-hk.rackdog.com/"],
  ["Salt Lake City", "United States", "Rackdog", "https://lg-slc.rackdog.com/"],
  ["Vienna", "Austria", "Alpenhost", "https://lg.at-vie-drl1.alpenhost.at/"],
  ["Amsterdam", "Netherlands", "Alpenhost", "https://lg.ams.alpenhost.at/"],
  ["Eygelshoven", "Netherlands", "Pfcloud", "https://nl-lg.pfcloud.io/"],
  ["Frankfurt", "Germany", "Pfcloud", "https://de-lg.pfcloud.io/"],
  ["Vienna", "Austria", "Pfcloud", "https://at-lg.pfcloud.io/"],
  ["New York", "United States", "PureVoltage", "https://lg.nyc.purevoltage.com/"],
  ["Maribor", "Slovenia", "Pfcloud", "https://si-lg.pfcloud.io/"],
  ["Los Angeles", "United States", "PureVoltage", "https://lg.lax.purevoltage.com/"],
  ["Seattle", "United States", "PureVoltage", "https://lg.sea.purevoltage.com/"],
  ["Rotterdam", "Netherlands", "DedicatedNodes", "https://looking-glass.dedicatednodes.io/"],
];

const HYBULA2_SERVERS = HYBULA2_SITES.map(([city, country, provider, lgUrl], i) => ({
  id: 3300 + i,
  city,
  country,
  provider,
  type: "hybula",
  lgUrl,
}));

// ─── Hyperglass v1 looking glasses ────────────────────────────────────────────
// Hyperglass 1.x answers a POST to /api/query/ with snake_case JSON that
// carries the ping text in "output". Each entry is
// [provider, city, country, asn, API base, location, vrf].

const HYPERGLASS1_SITES = [
  ["TELFO TELECOM", "Fortaleza", "Brazil", 265038, "https://lg.telfo.com.br", "FOR-ANGOLA", "global"],
  ["Wirelink", "Fortaleza", "Brazil", 61832, "http://lg.wirelink.com.br", "AS61832 Fortaleza", "global"],
  ["Wirelink", "São Paulo", "Brazil", 61832, "http://lg.wirelink.com.br", "AS61832 Sao Paulo", "global"],
  ["Unifique Telecomunicações SA", "Itajaí", "Brazil", 28343, "https://lg.unifique.com.br", "Itajaí", "global"],
  ["Unifique Telecomunicações SA", "Lages", "Brazil", 28343, "https://lg.unifique.com.br", "Lages", "global"],
  ["Unifique Telecomunicações SA", "Timbó", "Brazil", 28343, "https://lg.unifique.com.br", "Timbó", "global"],
  ["Unifique Telecomunicações SA", "Caxias do Sul", "Brazil", 28343, "https://lg.unifique.com.br", "Caxias do Sul", "global"],
  ["Unifique Telecomunicações SA", "Porto Alegre", "Brazil", 28343, "https://lg.unifique.com.br", "Porto Alegre", "global"],
  ["Unifique Telecomunicações SA", "Santa Maria", "Brazil", 28343, "https://lg.unifique.com.br", "Santa Maria", "global"],
  ["TGlobal Networks", "Miami", "United States", 53427, "https://lg.tglobalnetworks.com", "Miami - Equinix MI1", "global"],
  ["TGlobal Networks", "São Paulo", "Brazil", 53427, "https://lg.tglobalnetworks.com", "Sao Paulo - Ascenty SP2", "global"],
  ["UPIX Networks", "Manaus", "Brazil", 40850, "https://lg.upixnetworks.com", "Manaus, Brazil", "global"],
  ["UPIX Networks", "São Paulo", "Brazil", 40850, "https://lg.upixnetworks.com", "Sao Paulo, Brazil", "global"],
  ["AdylNET", "Curitiba", "Brazil", 28283, "https://lg.adyl.net.br", "Curitiba - 172.29.255.240", "vrf"],
  ["AdylNET", "Barueri", "Brazil", 28283, "https://lg.adyl.net.br", "Barueri - 172.29.255.100", "vrf"],
  ["AdylNET", "Cotia", "Brazil", 28283, "https://lg.adyl.net.br", "Cotia - 172.29.255.255", "vrf"],
  ["AdylNET", "Alegrete", "Brazil", 28283, "https://lg.adyl.net.br", "Alegrete - 172.29.255.56", "vrf"],
  ["AdylNET", "Caxias do Sul", "Brazil", 28283, "https://lg.adyl.net.br", "Caxias do Sul - 172.29.255.50", "vrf"],
  ["AdylNET", "Lajeado", "Brazil", 28283, "https://lg.adyl.net.br", "Lajeado - 172.29.255.53", "vrf"],
  ["AdylNET", "Nova Prata", "Brazil", 28283, "https://lg.adyl.net.br", "Nova Prata - 172.29.255.51", "vrf"],
  ["AdylNET", "Osório", "Brazil", 28283, "https://lg.adyl.net.br", "Osório - 172.29.255.59", "vrf"],
  ["AdylNET", "Passo Fundo", "Brazil", 28283, "https://lg.adyl.net.br", "Passo Fundo - 172.29.255.52", "vrf"],
  ["AdylNET", "Pelotas", "Brazil", 28283, "https://lg.adyl.net.br", "Pelotas - 172.29.255.58", "vrf"],
  ["AdylNET", "Porto Alegre", "Brazil", 28283, "https://lg.adyl.net.br", "Porto Alegre - 172.29.255.250", "vrf"],
  ["AdylNET", "Porto Alegre", "Brazil", 28283, "https://lg.adyl.net.br", "Porto Alegre - 172.29.255.54", "vrf"],
  ["AdylNET", "Porto Alegre", "Brazil", 28283, "https://lg.adyl.net.br", "Porto Alegre - 172.29.255.55", "vrf"],
  ["AdylNET", "Santa Maria", "Brazil", 28283, "https://lg.adyl.net.br", "Santa Maria - 172.29.255.57", "vrf"],
  ["Turbozone Internet", "Feira de Santana", "Brazil", 264479, "https://lg.as264479.net", "Feira de Santana, BR", "global"],
  ["Turbozone Internet", "São Paulo", "Brazil", 264479, "https://lg.as264479.net", "São Paulo, BR", "global"],
  ["Edgeuno", "Istanbul", "Republic of Türkiye", 7195, "https://lg.edgeuno.com", "Istanbul, Turkey", "global"],
  ["Edgeuno", "Bogotá", "Colombia", 7195, "https://lg.edgeuno.com", "Bogota, Colombia", "global"],
  ["Edgeuno", "Brasília", "Brazil", 7195, "https://lg.edgeuno.com", "Brasilia, Brazil", "global"],
  ["Edgeuno", "Buenos Aires", "Argentina", 7195, "https://lg.edgeuno.com", "Buenos Aires, Argentina", "global"],
  ["Edgeuno", "Curitiba", "Brazil", 7195, "https://lg.edgeuno.com", "Curitiba, Brazil", "global"],
  ["Edgeuno", "Fortaleza", "Brazil", 7195, "https://lg.edgeuno.com", "Fortaleza, Brazil", "global"],
  ["Edgeuno", "Frankfurt", "Germany", 7195, "https://lg.edgeuno.com", "Frankfurt, Germany", "global"],
  ["Edgeuno", "Guadalajara", "Mexico", 7195, "https://lg.edgeuno.com", "Guadalajara, Mexico", "global"],
  ["Edgeuno", "Lima", "Peru", 7195, "https://lg.edgeuno.com", "Lima, Peru", "global"],
  ["Edgeuno", "London", "United Kingdom", 7195, "https://lg.edgeuno.com", "London, United Kingdom", "global"],
  ["Edgeuno", "Los Angeles", "United States", 7195, "https://lg.edgeuno.com", "Los Angeles, USA", "global"],
  ["Edgeuno", "Mexico City", "Mexico", 7195, "https://lg.edgeuno.com", "Mexico DF, Mexico", "global"],
  ["Edgeuno", "Miami", "United States", 7195, "https://lg.edgeuno.com", "Miami, USA", "global"],
  ["Edgeuno", "New York", "United States", 7195, "https://lg.edgeuno.com", "New York, USA", "global"],
  ["Edgeuno", "Porto Alegre", "Brazil", 7195, "https://lg.edgeuno.com", "Porto Alegre, Brazil", "global"],
  ["Edgeuno", "Querétaro", "Mexico", 7195, "https://lg.edgeuno.com", "Querétaro, Mexico", "global"],
  ["Edgeuno", "Quito", "Ecuador", 7195, "https://lg.edgeuno.com", "Quito, Ecuador", "global"],
  ["Edgeuno", "Rio de Janeiro", "Brazil", 7195, "https://lg.edgeuno.com", "Rio de Janeiro, Brazil", "global"],
  ["Edgeuno", "San Juan", "Puerto Rico", 7195, "https://lg.edgeuno.com", "San Juan, Puerto Rico", "global"],
  ["Edgeuno", "Santiago", "Chile", 7195, "https://lg.edgeuno.com", "Santiago, Chile", "global"],
  ["Edgeuno", "São Paulo", "Brazil", 7195, "https://lg.edgeuno.com", "Sao Paulo, Brazil", "global"],
  ["Edgeuno", "Washington", "United States", 7195, "https://lg.edgeuno.com", "Washington, USA", "global"],
  ["Altarede Corporate", "Rio de Janeiro", "Brazil", 28260, "http://lg.altarede.com.br", "Rio de Janeiro, SCV01", "global"],
  ["Altarede Corporate", "São Paulo", "Brazil", 28260, "http://lg.altarede.com.br", "São Paulo, SP4", "global"],
  ["2degrees", "Auckland", "New Zealand", 65001, "https://lg.2degrees.nz", "Auckland - NTHC", "global"],
  ["2degrees", "Auckland", "New Zealand", 65001, "https://lg.2degrees.nz", "Auckland - PCR", "global"],
  ["Visual Link", "Olinda", "Brazil", 265442, "https://lg.visuallink.net.br", "Olinda", "global"],
  ["Online Telecom", "São Paulo", "Brazil", 263327, "https://lg.online.net.br", "São Paulo, Brazil", "global"],
  ["Online Telecom", "Castanhal", "Brazil", 263327, "https://lg.online.net.br", "Castanhal, Brazil", "global"],
  ["Ligga Telecomunições", "Curitiba", "Brazil", 14868, "https://lg.liggavc.com.br", "Curitiba-PR/BR", "global"],
  ["OSNET Wireless", "Ashburn", "United States", 21559, "https://lg.osnetpr.com", "Ashburn, USA - Equinix [DC3]", "global"],
  ["OSNET Wireless", "Jacksonville", "United States", 21559, "https://lg.osnetpr.com", "Jacksonville, USA - Cologix [JAX1]", "global"],
  ["OSNET Wireless", "Miami", "United States", 21559, "https://lg.osnetpr.com", "Miami, USA - Equinix [MIA1]", "global"],
  ["OSNET Wireless", "San Juan", "Puerto Rico", 21559, "https://lg.osnetpr.com", "San Juan, Puerto Rico - [LBDC]", "global"],
  ["OSNET Wireless", "Bogotá", "Colombia", 21559, "https://lg.osnetpr.com", "Bogota, CO - Equinix [BG1]", "global"],
  ["Grupo ClickIP", "Barueri", "Brazil", 264984, "https://lg.clickip.com.br", "Barueri, SP", "global"],
  ["Grupo ClickIP", "Macapá", "Brazil", 264984, "https://lg.clickip.com.br", "Macapá, AP", "global"],
  ["Grupo ClickIP", "Manaus", "Brazil", 264984, "https://lg.clickip.com.br", "Manaus, AM", "global"],
  ["Grupo ClickIP", "Santarém", "Brazil", 264984, "https://lg.clickip.com.br", "Santarém, PA", "global"],
  ["PT Trimitra Aditama Koneksindo", "Tulungagung", "Indonesia", 152377, "https://lg.trimitra.net.id", "Tulungagung, ID", "global"],
  ["Ilognet", "Itabaiana", "Brazil", 263321, "http://lg.ilognet.com.br", "Itabaiana, SE, Brasil", "global"],
  ["StarNet Moldova", "Bucharest", "Romania", 31252, "https://lg.starnet.md", "Bucharest(GRT)", "global_routing_table"],
  ["StarNet Moldova", "Chișinău", "Moldova", 31252, "https://lg.starnet.md", "Chisinau(GRT)", "global_routing_table"],
  ["Leonix Telecom", "Paris", "France", 50628, "https://lg.leonix.net", "PA3, Paris", "global"],
  ["Leonix Telecom", "Paris", "France", 50628, "https://lg.leonix.net", "TH2, Paris", "global"],
  ["Flō Networks", "Acuña", "Mexico", 32098, "https://lg.flo.net", "Acuña, Coahuila, México", "global"],
  ["Flō Networks", "Aguascalientes", "Mexico", 32098, "https://lg.flo.net", "Aguascalientes, México", "global"],
  ["Flō Networks", "Ashburn", "United States", 32098, "https://lg.flo.net", "Ashburn, Virginia, USA", "global"],
  ["Flō Networks", "Bogotá", "Colombia", 32098, "https://lg.flo.net", "Bogota, Colombia, Colombia", "global"],
  ["Flō Networks", "Buenos Aires", "Argentina", 32098, "https://lg.flo.net", "Buenos Aires, Argentina", "global"],
  ["Flō Networks", "Mexico City", "Mexico", 32098, "https://lg.flo.net", "Ciudad de México, México", "global"],
  ["Flō Networks", "Dallas", "United States", 32098, "https://lg.flo.net", "Dallas, Texas, USA", "global"],
  ["Flō Networks", "Escazú", "Costa Rica", 32098, "https://lg.flo.net", "Escazu, San José, Costa Rica", "global"],
  ["Flō Networks", "Guadalajara", "Mexico", 32098, "https://lg.flo.net", "Guadalajara, Jalisco, México", "global"],
  ["Flō Networks", "Lima", "Peru", 32098, "https://lg.flo.net", "Lima, Peru", "global"],
  ["Flō Networks", "Los Angeles", "United States", 32098, "https://lg.flo.net", "Los Angeles, California, USA", "global"],
  ["Flō Networks", "McAllen", "United States", 32098, "https://lg.flo.net", "McAllen, Texas, USA", "global"],
  ["Flō Networks", "Panama", "Panama", 32098, "https://lg.flo.net", "Panama, Panama", "global"],
  ["Flō Networks", "Piedras Negras", "Mexico", 32098, "https://lg.flo.net", "Piedras Negras, Coahuila, México", "global"],
  ["Flō Networks", "Puebla", "Mexico", 32098, "https://lg.flo.net", "Puebla, Puebla, México", "global"],
  ["Flō Networks", "Querétaro", "Mexico", 32098, "https://lg.flo.net", "Queretaro, Queretaro, México", "global"],
  ["Flō Networks", "Reynosa", "Mexico", 32098, "https://lg.flo.net", "Reynosa, Tamaulipas, México", "global"],
  ["Flō Networks", "Saltillo", "Mexico", 32098, "https://lg.flo.net", "Saltillo, Coahuila, México", "global"],
  ["Flō Networks", "São Paulo", "Brazil", 32098, "https://lg.flo.net", "Sao Paulo, Brazil, Brazil", "global"],
  ["Flō Networks", "Tijuana", "Mexico", 32098, "https://lg.flo.net", "Tijuana, Baja California, México", "global"],
  ["Flō Networks", "Toluca", "Mexico", 32098, "https://lg.flo.net", "Toluca, Toluca, México", "global"],
  ["Flō Networks", "Torreón", "Mexico", 32098, "https://lg.flo.net", "Torreon, Coahuila, México", "global"],
  ["New Tecnologia", "São Paulo", "Brazil", 263526, "https://lg.newtecnologia.net", "SP4-EQN-BGP", "global"],
  ["Stellar", "Greenville", "United States", 14525, "https://lg.stellar.tech", "Greenville, SC", "global"],
  ["Stellar", "Honolulu", "United States", 14525, "https://lg.stellar.tech", "Honolulu, HI", "global"],
  ["Stellar", "Phoenix", "United States", 14525, "https://lg.stellar.tech", "Phoenix, AZ", "global"],
  ["3XDATA TECNOLOGIA", "Concórdia", "Brazil", 271180, "https://lg.3xdatacloud.com.br", "3XDATA-CONCORDIA", "global"],
  ["3XDATA TECNOLOGIA", "São Paulo", "Brazil", 271180, "https://lg.3xdatacloud.com.br", "3XDATA-SAO_PAULO", "global"],
  ["CLOUDXCHANGE", "Jakarta", "Indonesia", 133339, "https://lg.cloudxchange.id", "CGK1 RC, Jakarta", "global"],
  ["CLOUDXCHANGE", "Denpasar", "Indonesia", 133339, "https://lg.cloudxchange.id", "DPS1 RC, Denpasar", "global"],
  ["IG Networks", "Querétaro", "Mexico", 16921, "https://lg.ignetworks.com", "Queretaro (QRO2)", "global"],
  ["IG Networks", "San Jose", "United States", 16921, "https://lg.ignetworks.com", "San Jose (SJO1)", "global"],
  ["IG Networks", "Santiago", "Chile", 16921, "https://lg.ignetworks.com", "Santiago de Chile (SCL1)", "global"],
  ["Flō Networks", "Santiago", "Chile", 32098, "https://lg.flo.net", "Huecharuba, Chile, Chile", "global"],
];

const HYPERGLASS1_SERVERS = HYPERGLASS1_SITES.map(([provider, city, country, asn, api, location, vrf], i) => ({
  id: 3000 + i,
  city,
  country,
  provider,
  type: "hyperglass1",
  asn,
  api,
  location,
  vrf,
}));

// ─── bird-lg looking glasses ──────────────────────────────────────────────────
// A bird-lg site answers GET /ping/<host>/ipv4?q=<ip> with an HTML page that
// holds the ping text. Each entry is [provider, city, country, base, host].

const BIRDLG_SITES = [
  ["EdgeCenter", "Khabarovsk", "Russia", "https://lg.edgecenter.ru", "Khabarovsk"],
  ["EdgeCenter", "Krasnoyarsk", "Russia", "https://lg.edgecenter.ru", "Krasnoyarsk"],
  ["EdgeCenter", "Moscow", "Russia", "https://lg.edgecenter.ru", "Moscow"],
  ["EdgeCenter", "Novosibirsk", "Russia", "https://lg.edgecenter.ru", "Novosibirsk"],
  ["EdgeCenter", "Rostov-on-Don", "Russia", "https://lg.edgecenter.ru", "RostovOnDon"],
  ["EdgeCenter", "Saint Petersburg", "Russia", "https://lg.edgecenter.ru", "SaintPetersburg"],
  ["EdgeCenter", "Samara", "Russia", "https://lg.edgecenter.ru", "Samara"],
  ["EdgeCenter", "Vladivostok", "Russia", "https://lg.edgecenter.ru", "Vladivostok"],
  ["EdgeCenter", "Yekaterinburg", "Russia", "https://lg.edgecenter.ru", "Yekaterinburg"],
];

const BIRDLG_SERVERS = BIRDLG_SITES.map(([provider, city, country, base, host], i) => ({
  id: 3200 + i,
  city,
  country,
  provider,
  type: "birdlg",
  base,
  host,
}));

// ─── Server list ──────────────────────────────────────────────────────────────

const SERVERS = [
  // Paris
  { id: 1,  city: "Paris",          country: "France",        provider: "Infrawire",         type: "paris_infrawire" },
  { id: 2,  city: "Paris",          country: "France",        provider: "Hosteons",          type: "paris_hosteons" },

  // Moscow
  { id: 3,  city: "Moscow",         country: "Russia",        provider: "Hosting-Russia",    type: "moscow_hostingrussia" },

  // GÉANT (European academic network)
  { id: 5,  city: "Athens",         country: "Greece",        provider: "GÉANT",             type: "geant", host: "rt0.ath2.gr.geant.net" },
  { id: 6,  city: "Belgrade",       country: "Serbia",        provider: "GÉANT",             type: "geant", host: "rt0.bel.rs.geant.net" },
  { id: 7,  city: "Bilbao",         country: "Spain",         provider: "GÉANT",             type: "geant", host: "rt0.bil.es.geant.net" },
  { id: 8,  city: "Bratislava",     country: "Slovakia",      provider: "GÉANT",             type: "geant", host: "rt0.bra.sk.geant.net" },
  { id: 9,  city: "Brussels",       country: "Belgium",       provider: "GÉANT",             type: "geant", host: "rt0.bru.be.geant.net" },
  { id: 10, city: "Bucharest",      country: "Romania",       provider: "GÉANT",             type: "geant", host: "rt0.buc.ro.geant.net" },
  { id: 11, city: "Budapest",       country: "Hungary",       provider: "GÉANT",             type: "geant", host: "rt0.bud.hu.geant.net" },
  { id: 12, city: "Cork",           country: "Ireland",       provider: "GÉANT",             type: "geant", host: "rt0.cor.ie.geant.net" },
  { id: 13, city: "Frankfurt",      country: "Germany",       provider: "GÉANT",             type: "geant", host: "rt0.fra.de.geant.net" },
  { id: 14, city: "Geneva",         country: "Switzerland",   provider: "GÉANT",             type: "geant", host: "rt0.gen.ch.geant.net" },
  { id: 15, city: "Hamburg",        country: "Germany",       provider: "GÉANT",             type: "geant", host: "rt0.ham.de.geant.net" },
  { id: 16, city: "Kaunas",         country: "Lithuania",     provider: "GÉANT",             type: "geant", host: "rt0.kau.lt.geant.net" },
  { id: 17, city: "Lisbon",         country: "Portugal",      provider: "GÉANT",             type: "geant", host: "rt0.lis.pt.geant.net" },
  { id: 18, city: "Ljubljana",      country: "Slovenia",      provider: "GÉANT",             type: "geant", host: "rt0.lju.si.geant.net" },
  { id: 19, city: "London",         country: "United Kingdom",provider: "GÉANT",             type: "geant", host: "rt0.lon.uk.geant.net" },
  { id: 22, city: "Luxembourg",     country: "Luxembourg",    provider: "GÉANT",             type: "geant", host: "rt0.lux.lu.geant.net" },
  { id: 23, city: "Madrid",         country: "Spain",         provider: "GÉANT",             type: "geant", host: "rt0.mad.es.geant.net" },
  { id: 24, city: "Marseille",      country: "France",        provider: "GÉANT",             type: "geant", host: "rt0.mar.fr.geant.net" },
  { id: 25, city: "Milan",          country: "Italy",         provider: "GÉANT",             type: "geant", host: "rt0.mil2.it.geant.net" },
  { id: 26, city: "Paris",          country: "France",        provider: "GÉANT",             type: "geant", host: "rt0.par.fr.geant.net" },
  { id: 27, city: "Porto",          country: "Portugal",      provider: "GÉANT",             type: "geant", host: "rt0.por.pt.geant.net" },
  { id: 28, city: "Poznan",         country: "Poland",        provider: "GÉANT",             type: "geant", host: "rt0.poz.pl.geant.net" },
  { id: 29, city: "Prague",         country: "Czech Republic",provider: "GÉANT",             type: "geant", host: "rt0.pra.cz.geant.net" },
  { id: 30, city: "Riga",           country: "Latvia",        provider: "GÉANT",             type: "geant", host: "rt0.rig.lv.geant.net" },
  { id: 31, city: "Sofia",          country: "Bulgaria",      provider: "GÉANT",             type: "geant", host: "rt0.sof.bg.geant.net" },
  { id: 32, city: "Tartu",          country: "Estonia",       provider: "GÉANT",             type: "geant", host: "rt0.tar.ee.geant.net" },
  { id: 33, city: "Thessaloniki",   country: "Greece",        provider: "GÉANT",             type: "geant", host: "rt0.the.gr.geant.net" },
  { id: 34, city: "Vienna",         country: "Austria",       provider: "GÉANT",             type: "geant", host: "rt0.vie.at.geant.net" },
  { id: 35, city: "Zagreb",         country: "Croatia",       provider: "GÉANT",             type: "geant", host: "rt0.zag.hr.geant.net" },

  // Webex / Cisco
  { id: 37, city: "Chicago",        country: "United States", provider: "Webex / Cisco",     type: "webex", router: "Chicago,+IL+-+US" },
  { id: 38, city: "Dallas",         country: "United States", provider: "Webex / Cisco",     type: "webex", router: "Dallas,+TX+-+US" },
  { id: 39, city: "Frankfurt",      country: "Germany",       provider: "Webex / Cisco",     type: "webex", router: "Frankfurt+-+DE" },
  { id: 40, city: "Jeddah",         country: "Saudi Arabia",  provider: "Webex / Cisco",     type: "webex", router: "Jeddah+-+SA" },
  { id: 41, city: "London",         country: "United Kingdom",provider: "Webex / Cisco",     type: "webex", router: "London+-+GB" },
  { id: 42, city: "Los Angeles",    country: "United States", provider: "Webex / Cisco",     type: "webex", router: "Los+Angeles,+CA+-+US" },
  { id: 43, city: "Montreal",       country: "Canada",        provider: "Webex / Cisco",     type: "webex", router: "Montreal+-+CA" },
  { id: 44, city: "New York",       country: "United States", provider: "Webex / Cisco",     type: "webex", router: "New+York+City,+NY+-+US" },
  { id: 45, city: "Riyadh",         country: "Saudi Arabia",  provider: "Webex / Cisco",     type: "webex", router: "Riyadh+-+SA" },
  { id: 46, city: "San Jose",       country: "United States", provider: "Webex / Cisco",     type: "webex", router: "San+Jose,+CA+-+US" },
  { id: 47, city: "Singapore",      country: "Singapore",     provider: "Webex / Cisco",     type: "webex", router: "Singapore+-+SG" },
  { id: 48, city: "Sydney",         country: "Australia",     provider: "Webex / Cisco",     type: "webex", router: "Sydney+-+AU" },
  { id: 49, city: "Tokyo",          country: "Japan",         provider: "Webex / Cisco",     type: "webex", router: "Tokyo+-+JP" },
  { id: 50, city: "Toronto",        country: "Canada",        provider: "Webex / Cisco",     type: "webex", router: "Toronto+-+CA" },

  // Angola Cables
  { id: 51, city: "Johannesburg",   country: "South Africa",  provider: "Angola Cables",     type: "angolacables", location: "johannesburgo_teracojhb1" },
  { id: 52, city: "Sao Paulo",      country: "Brazil",        provider: "Angola Cables",     type: "angolacables", location: "saopaulo1_equinixsp3" },
  { id: 55, city: "Singapore",      country: "Singapore",     provider: "Angola Cables",     type: "angolacables", location: "singapore_equinixsg1" },
  { id: 56, city: "Rio de Janeiro", country: "Brazil",        provider: "Angola Cables",     type: "angolacables", location: "riodejaneiro_equinixrj2" },
  { id: 57, city: "Lagos",          country: "Nigeria",       provider: "Angola Cables",     type: "angolacables", location: "lagos_equinixmainone" },
  { id: 59, city: "Cuiaba",         country: "Brazil",        provider: "Angola Cables",     type: "angolacables", location: "cuiaba_brasiltecpar" },
  { id: 60, city: "Accra",          country: "Ghana",         provider: "Angola Cables",     type: "angolacables", location: "accra_rackafrica" },
  { id: 61, city: "Miami",          country: "United States", provider: "Angola Cables",     type: "angolacables", location: "miami_equinixmi1" },
  { id: 62, city: "Sangano",        country: "Angola",        provider: "Angola Cables",     type: "angolacables", location: "sangano1_cls" },
  { id: 64, city: "New York",       country: "United States", provider: "Angola Cables",     type: "angolacables", location: "newyork_digitalrealtynyc1" },
  { id: 65, city: "Belo Horizonte", country: "Brazil",        provider: "Angola Cables",     type: "angolacables", location: "teleporto_belohorizonte" },
  { id: 66, city: "Goiania",        country: "Brazil",        provider: "Angola Cables",     type: "angolacables", location: "goiania_telgoaquariuscenter" },
  { id: 67, city: "Luanda",         country: "Angola",        provider: "Angola Cables",     type: "angolacables", location: "luanda1_angonap" },
  { id: 69, city: "Durban",         country: "South Africa",  provider: "Angola Cables",     type: "angolacables", location: "durban_teracodb1" },
  { id: 70, city: "Marseille",      country: "France",        provider: "Angola Cables",     type: "angolacables", location: "marseille_interxionmrs1" },
  { id: 71, city: "Fortaleza",      country: "Brazil",        provider: "Angola Cables",     type: "angolacables", location: "fortaleza1_angonap" },
  { id: 74, city: "Lisbon",         country: "Portugal",      provider: "Angola Cables",     type: "angolacables", location: "lisbon1_equinixlis1" },
  { id: 76, city: "Boca Raton",     country: "United States", provider: "Angola Cables",     type: "angolacables", location: "bocaraton_equinixmi3" },
  { id: 77, city: "London",         country: "United Kingdom",provider: "Angola Cables",     type: "angolacables", location: "london_equinixld8" },
  { id: 79, city: "Brasilia",       country: "Brazil",        provider: "Angola Cables",     type: "angolacables", location: "brasilia_eleabsb2" },
  { id: 80, city: "Cape Town",      country: "South Africa",  provider: "Angola Cables",     type: "angolacables", location: "capetown1_teracocpt1" },
  { id: 82, city: "Los Angeles",    country: "United States", provider: "Angola Cables",     type: "angolacables", location: "losangeles_coresitela1" },

  // SEACOM
  { id: 83, city: "Amsterdam",      country: "Netherlands",   provider: "SEACOM",            type: "seacom", router: "lg-01-ams.nl" },
  { id: 84, city: "Cape Town",      country: "South Africa",  provider: "SEACOM",            type: "seacom", router: "lg-01-cpt.za" },
  { id: 85, city: "Dar es Salaam",  country: "Tanzania",      provider: "SEACOM",            type: "seacom", router: "lg-01-dar.tz" },
  { id: 86, city: "Durban",         country: "South Africa",  provider: "SEACOM",            type: "seacom", router: "lg-01-dur.za" },
  { id: 87, city: "Frankfurt",      country: "Germany",       provider: "SEACOM",            type: "seacom", router: "lg-01-fra.de" },
  { id: 88, city: "Johannesburg",   country: "South Africa",  provider: "SEACOM",            type: "seacom", router: "lg-01-jnb.za" },
  { id: 89, city: "Kampala",        country: "Uganda",        provider: "SEACOM",            type: "seacom", router: "lg-01-ebb.ug" },
  { id: 90, city: "London",         country: "United Kingdom",provider: "SEACOM",            type: "seacom", router: "lg-01-lhr.uk" },
  { id: 91, city: "Slough",         country: "United Kingdom",provider: "SEACOM",            type: "seacom", router: "lg-02-lhr.uk" },
  { id: 92, city: "Maputo",         country: "Mozambique",    provider: "SEACOM",            type: "seacom", router: "lg-01-mpm.mz" },
  { id: 93, city: "Marseille",      country: "France",        provider: "SEACOM",            type: "seacom", router: "lg-01-mrs.fr" },
  { id: 94, city: "Mombasa",        country: "Kenya",         provider: "SEACOM",            type: "seacom", router: "lg-01-mba.ke" },
  { id: 95, city: "Mtunzini",       country: "South Africa",  provider: "SEACOM",            type: "seacom", router: "lg-01-emg.za" },
  { id: 96, city: "Nairobi",        country: "Kenya",         provider: "SEACOM",            type: "seacom", router: "lg-01-nbo.ke" },

  // GCore
  { id: 97,  city: "Almaty",                country: "Kazakhstan",           provider: "GCore", type: "gcore", location: "Almaty" },
  { id: 98,  city: "Amsterdam",             country: "Netherlands",          provider: "GCore", type: "gcore", location: "Amsterdam" },
  { id: 99,  city: "Ashburn",               country: "United States",        provider: "GCore", type: "gcore", location: "Ashburn" },
  { id: 100, city: "Atlanta",               country: "United States",        provider: "GCore", type: "gcore", location: "Atlanta" },
  { id: 101, city: "Baku",                  country: "Azerbaijan",           provider: "GCore", type: "gcore", location: "Baku" },
  { id: 102, city: "Bucharest",             country: "Romania",              provider: "GCore", type: "gcore", location: "Bucharest" },
  { id: 103, city: "Budapest",              country: "Hungary",              provider: "GCore", type: "gcore", location: "Budapest" },
  { id: 104, city: "Chicago",               country: "United States",        provider: "GCore", type: "gcore", location: "Chicago" },
  { id: 105, city: "Chisinau",              country: "Republic of Moldova",  provider: "GCore", type: "gcore", location: "Chisinau" },
  { id: 106, city: "Dubai",                 country: "United Arab Emirates", provider: "GCore", type: "gcore", location: "Dubai" },
  { id: 107, city: "Fortaleza",             country: "Brazil",               provider: "GCore", type: "gcore", location: "Fortaleza" },
  { id: 108, city: "Frankfurt",             country: "Germany",              provider: "GCore", type: "gcore", location: "Frankfurt" },
  { id: 109, city: "Helsinki",              country: "Finland",              provider: "GCore", type: "gcore", location: "Helsinki" },
  { id: 110, city: "Hong Kong",             country: "Hong Kong",            provider: "GCore", type: "gcore", location: "HongKong" },
  { id: 111, city: "Incheon",               country: "Republic of Korea",    provider: "GCore", type: "gcore", location: "Incheon" },
  { id: 112, city: "Istanbul",              country: "Turkey",               provider: "GCore", type: "gcore", location: "Istanbul" },
  { id: 113, city: "Johannesburg",          country: "South Africa",         provider: "GCore", type: "gcore", location: "Johannesburg" },
  { id: 114, city: "Kyiv",                  country: "Ukraine",              provider: "GCore", type: "gcore", location: "Kiev" },
  { id: 115, city: "Lima",                  country: "Peru",                 provider: "GCore", type: "gcore", location: "Lima" },
  { id: 116, city: "London",                country: "United Kingdom",       provider: "GCore", type: "gcore", location: "London" },
  { id: 117, city: "Los Angeles",           country: "United States",        provider: "GCore", type: "gcore", location: "LosAngeles" },
  { id: 118, city: "Luxembourg",            country: "Luxembourg",           provider: "GCore", type: "gcore", location: "Luxembourg" },
  { id: 119, city: "Madrid",                country: "Spain",                provider: "GCore", type: "gcore", location: "Madrid" },
  { id: 120, city: "Miami",                 country: "United States",        provider: "GCore", type: "gcore", location: "Miami" },
  { id: 121, city: "Milan",                 country: "Italy",                provider: "GCore", type: "gcore", location: "Milan" },
  { id: 122, city: "Mumbai",                country: "India",                provider: "GCore", type: "gcore", location: "Mumbai" },
  { id: 123, city: "New York",              country: "United States",        provider: "GCore", type: "gcore", location: "NewYork" },
  { id: 124, city: "Paris",                 country: "France",               provider: "GCore", type: "gcore", location: "Paris" },
  { id: 125, city: "Santa Clara",           country: "United States",        provider: "GCore", type: "gcore", location: "SantaClara" },
  { id: 126, city: "Santiago de Querétaro", country: "Mexico",               provider: "GCore", type: "gcore", location: "SantiagodeQueretaro" },
  { id: 127, city: "Sao Paulo",             country: "Brazil",               provider: "GCore", type: "gcore", location: "SaoPaulo" },
  { id: 128, city: "Seoul",                 country: "Republic of Korea",    provider: "GCore", type: "gcore", location: "Seoul" },
  { id: 129, city: "Singapore",             country: "Singapore",            provider: "GCore", type: "gcore", location: "Singapore" },
  { id: 130, city: "Sofia",                 country: "Bulgaria",             provider: "GCore", type: "gcore", location: "Sofia" },
  { id: 131, city: "Sydney",                country: "Australia",            provider: "GCore", type: "gcore", location: "Sydney" },
  { id: 132, city: "Tashkent",              country: "Uzbekistan",           provider: "GCore", type: "gcore", location: "Tashkent" },
  { id: 133, city: "Tel Aviv",              country: "Israel",               provider: "GCore", type: "gcore", location: "TelAviv" },
  { id: 134, city: "Tokyo",                 country: "Japan",                provider: "GCore", type: "gcore", location: "Tokyo" },
  { id: 135, city: "Warsaw",                country: "Poland",               provider: "GCore", type: "gcore", location: "Warsaw" },
  { id: 136, city: "Yerevan",               country: "Armenia",              provider: "GCore", type: "gcore", location: "Yerevan" },

  // AS20278 / QuickPacket
  { id: 137, city: "Buffalo",  country: "United States", provider: "AS20278",     type: "hybula", lgUrl: "https://lg.buf1.as20278.net/" },
  { id: 138, city: "Chicago",  country: "United States", provider: "AS20278",     type: "hybula", lgUrl: "https://lg.chi1.as20278.net/" },
  { id: 139, city: "Ashburn",  country: "United States", provider: "QuickPacket", type: "lg_ajax", lgUrl: "https://lg.iad.quickpacket.com/ajax.php" },

  ...VULTR_SERVERS,
  ...EDIS_SERVERS,
  ...GLOBALPING_SERVERS,
  ...CHECKHOST_SERVERS,
  ...HE_SERVERS,
  ...LOOKINGHOUSE_SERVERS,
  ...RACKNERD_SERVERS,
  ...HYBULA_EXTRA_SERVERS,
  ...HYPERGLASS_SERVERS,
  ...HYPERGLASS1_SERVERS,
  ...BIRDLG_SERVERS,
  ...HYBULA2_SERVERS,
];

// ─── Server metadata ──────────────────────────────────────────────────────────
// ipv6: the looking glass can ping an IPv6 target.
const IPV6_TYPES = new Set(["gcore", "edis", "globalping", "he", "hybula", "seacom"]);

// asn: the network that runs the looking glass, when it is known.
const PROVIDER_ASN = {
  "GÉANT": 20965,
  "GCore": 199524,
  "Vultr": 20473,
  "Hurricane Electric": 6939,
  "AS20278": 20278,
};

// "GÉANT" -> "geant", "check-host.net" -> "check-host-net".
function providerSlug(name) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Short names and older names that a caller may write in ?providers=.
const PROVIDER_ALIASES = {
  checkhost: "check-host-net",
  "check-host": "check-host-net",
  he: "hurricane-electric",
  hurricane: "hurricane-electric",
  webex: "webex-cisco",
  cisco: "webex-cisco",
  edis: "edis-global",
};

// Country code, ASN, IPv6 support and a map point for one server.
function serverMeta(server) {
  const code = COUNTRY_CODES[server.country] || null;
  const point =
    CITY_GEO[`${server.city}|${server.country}`] ||
    (code ? COUNTRY_CENTROIDS[code] : null) ||
    null;

  return {
    country_code: code,
    asn: server.asn ?? PROVIDER_ASN[server.provider] ?? null,
    ipv6: typeof server.ipv6 === "boolean" ? server.ipv6 : IPV6_TYPES.has(server.type),
    lat: point ? point[0] : null,
    lon: point ? point[1] : null,
  };
}

// ─── Servers that are down ────────────────────────────────────────────────────
// These servers keep their id, so old links still work, but the list marks
// them. A client that reads the list can skip them.

// One entry covers a whole provider that is down.
const DOWN_BY_TYPE = {
  angolacables: "TLS certificate expired on lg.angolacables.co.ao",
  webex: "Cisco login refused: exhausted authentication methods",
};

// One entry covers one server.
const DOWN_BY_ID = {
  3:   "looking glass does not answer",
  87:  "router refuses the connection",
  140: "ping page returns HTTP 500",
  141: "ping page returns HTTP 500",
  146: "ping page returns HTTP 500",
  147: "ping page returns HTTP 500",
  149: "ping page returns HTTP 500",
  150: "ping page returns HTTP 500",
  151: "ping page returns HTTP 500",
  156: "ping page returns HTTP 500",
  162: "ping page returns HTTP 500",
  164: "ping page returns HTTP 500",
  145: "ping page returns HTTP 500",
  165: "ping page returns HTTP 500",
  1039: "EDIS removed this location",
  1040: "EDIS removed this location",
};

// The reason a server is down, or null when it works.
function downReason(server) {
  return DOWN_BY_ID[server.id] || DOWN_BY_TYPE[server.type] || null;
}

// ─── Saved health status ──────────────────────────────────────────────────────
// A cron job pings every server and writes the result to KV. The list reads that
// record first, so a server that comes back shows up without a new deploy.

const STATUS_KEY = "server_status";

// Public targets tried in order. Some routers have no route to 1.1.1.1 but
// answer for 8.8.8.8 or 9.9.9.9, so one miss on the first target is not a fault.
const HEALTH_TARGETS = ["1.1.1.1", "8.8.8.8", "9.9.9.9"];
const HEALTH_TARGET = HEALTH_TARGETS[0];
const HEALTH_CONCURRENCY = 5;
const HEALTH_BATCH = 20;
const HEALTH_DOWN_AFTER = 3;         // hard failures in a row before down
const HEALTH_FALLBACK_MAX = 8;       // extra pings on other targets per run
const HEALTH_SUBREQUEST_BUDGET = 30; // stop starting checks above this count
const HEALTH_DEADLINE_MS = 240000;

async function loadStatus(env) {
  if (!env?.PINGIFY_STATUS) return null;
  try {
    return await env.PINGIFY_STATUS.get(STATUS_KEY, "json");
  } catch (_) {
    return null;
  }
}

// The saved result for one server, or the hard-coded table when there is none.
function serverStatus(server, status) {
  const saved = status?.servers?.[server.id];
  if (saved && typeof saved.up === "boolean") {
    return {
      up: saved.up,
      reason: saved.up ? null : saved.error || "health check failed",
      checked_at: saved.checked_at || null,
    };
  }

  const reason = downReason(server);
  return { up: reason === null, reason, checked_at: null };
}

// ─── HTTP helpers ─────────────────────────────────────────────────────────────

const USER_AGENT = "pingify/1.0 (+https://github.com/lucas76-max/pingify-worker)";
const UPSTREAM_TIMEOUT_MS = 8000;
const MAX_SERVERS_PER_REQUEST = 10;

const JSON_HEADERS = {
  ...corsHeaders,
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function fail(code, message, status) {
  return json({ error: message, code }, status);
}

// Single entry point for every upstream call: sets a User-Agent and a hard
// timeout, so a slow or silent looking glass cannot hold the request open.
// Counts the calls of the current cron run; reset at the start of each run.
let upstreamCalls = 0;

function upstream(url, init = {}) {
  upstreamCalls++;
  const { timeoutMs = UPSTREAM_TIMEOUT_MS, ...rest } = init;
  return fetch(url, {
    ...rest,
    headers: { "User-Agent": USER_AGENT, ...(rest.headers || {}) },
    signal: AbortSignal.timeout(timeoutMs),
  });
}

// ─── Request parsing ──────────────────────────────────────────────────────────

const IPV4_RE = /^\d{1,3}(\.\d{1,3}){3}$/;
const HOSTNAME_RE = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;

// { ip, family } for an IP literal, { host } for a hostname, null for junk.
function normalizeTarget(raw) {
  let t = String(raw).trim().toLowerCase();
  if (!t || t.length > 300) return null;

  // Bracketed IPv6 literal: [2606:4700::1111]
  if (t.startsWith("[") && t.endsWith("]")) {
    return { ip: t.slice(1, -1), family: "IPv6" };
  }

  t = t.replace(/^https?:\/\//, "");
  if (!t) return null;

  const hostPart = t.split("/")[0].split("?")[0];

  // Bare IPv6 literal: two or more colons, hex digits and dots only
  if ((hostPart.match(/:/g) || []).length >= 2 && /^[0-9a-f:.]+$/.test(hostPart)) {
    return { ip: hostPart, family: "IPv6" };
  }

  const host = hostPart.split(":")[0];
  if (!host || host.length > 253) return null;
  if (IPV4_RE.test(host)) return { ip: host, family: "IPv4" };
  if (HOSTNAME_RE.test(host)) return { host };
  return null;
}

// "auto" asks for A, then for AAAA. "4" and "6" force one family.
function parseFamily(value) {
  if (!value || value === "auto") return "auto";
  if (value === "4" || value === "ipv4") return "4";
  if (value === "6" || value === "ipv6") return "6";
  return null;
}

// Reads ?server=26 and ?servers=1,26,140. Returns unique ids in order.
function parseServerIds(url) {
  const raw = [url.searchParams.get("server"), url.searchParams.get("servers")]
    .filter(Boolean)
    .join(",");

  const ids = [];
  for (const part of raw.split(",")) {
    const value = part.trim();
    if (!value) continue;
    const id = Number(value);
    if (!Number.isInteger(id) || id <= 0) return { ids: [], error: value };
    if (!ids.includes(id)) ids.push(id);
  }
  return { ids };
}

// ─── Provider and country filters ─────────────────────────────────────────────

function csvParam(url, name) {
  return (url.searchParams.get(name) || "")
    .split(",")
    .map(value => value.trim().toLowerCase())
    .filter(Boolean);
}

function parseLimit(value) {
  if (value === null || value.trim() === "") return { value: 0 };
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > MAX_SERVERS_PER_REQUEST) return { error: true };
  return { value: n };
}

const plainText = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// providers=gcore, vultr, he, check-host, geant, edis...
function matchProvider(server, value) {
  const want = PROVIDER_ALIASES[value] || value;
  const slug = providerSlug(server.provider);
  return slug === want || slug.startsWith(`${want}-`) || slug.includes(`-${want}`);
}

// country=FR, France, CZ, "Czech Republic"...
function matchCountry(server, value) {
  const code = (COUNTRY_CODES[server.country] || "").toLowerCase();
  if (/^[a-z]{2}$/.test(value)) return code === value;
  const want = plainText(value).replace(/[^a-z]/g, "");
  return plainText(server.country).replace(/[^a-z]/g, "") === want;
}

// ─── DNS resolution ───────────────────────────────────────────────────────────

const SERVER_BY_ID = new Map(SERVERS.map(s => [s.id, s]));

async function queryDns(name, type) {
  const res = await upstream(
    `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
    { headers: { Accept: "application/dns-json" } }
  );
  if (!res.ok) throw new Error(`DNS ${type} query failed (${res.status})`);

  const data = await res.json();
  const want = type === "A" ? 1 : 28;
  return (data.Answer || []).filter(r => r.type === want).map(r => r.data);
}

async function resolveTarget(host, family) {
  const order = family === "6" ? ["AAAA"] : family === "4" ? ["A"] : ["A", "AAAA"];

  for (const type of order) {
    const ips = await queryDns(host, type);
    if (ips.length > 0) {
      return { ip: ips[0], ip_family: type === "A" ? "IPv4" : "IPv6" };
    }
  }

  const wanted = family === "auto" ? "A or AAAA record" : `IPv${family} record`;
  throw new Error(`no ${wanted} for ${host}`);
}

// ─── Ping functions ───────────────────────────────────────────────────────────

async function pingParisInfrawire(ip) {
  const r = await upstream(`https://infrawire.net/api/looking-glass?action=ping&target=${ip}`);
  return r.text();
}

async function pingParisHosteons(ip) {
  const r = await upstream(`https://lg.fr.hosteons.com/ajax.php?cmd=ping&host=${ip}`);
  return r.text();
}

async function pingMoscowHostingRussia(ip) {
  const r = await upstream(`https://lg.hosting-russia.ru/ajax.php?cmd=ping&host=${ip}`);
  return r.text();
}

function geantRequest(ip, routerHost) {
  return upstream("https://lg.geant.org/api/ssh/ping", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      router_host: routerHost,
      router_type: "nokia",
      command: "ping",
      arguments: { count: 5, size: null, timeout: null, interval: null, ip_version: "v4", target: ip },
    }),
    timeoutMs: 30000,
  });
}

const GEANT_BUSY_RE = /Service Unavailable|We(?:&rsquo;|')ll be back soon/i;
const GEANT_MAX_CONCURRENT = 10;
const GEANT_QUEUE_TIMEOUT_MS = 20000;

// GÉANT accepts about ten calls at the same time. Above that it answers a
// maintenance page. Calls wait here for a free slot instead of retrying.
let geantActive = 0;
const geantWaiters = [];

function geantAcquire() {
  if (geantActive < GEANT_MAX_CONCURRENT) {
    geantActive++;
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const waiter = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      const i = geantWaiters.indexOf(waiter);
      if (i !== -1) geantWaiters.splice(i, 1);
      reject(new Error("GÉANT queue is full, try again later"));
    }, GEANT_QUEUE_TIMEOUT_MS);
    geantWaiters.push(waiter);
  });
}

function geantRelease() {
  const next = geantWaiters.shift();
  if (next) next();
  else geantActive--;
}

async function withGeantSlot(fn) {
  await geantAcquire();
  try {
    return await fn();
  } finally {
    geantRelease();
  }
}

async function pingGeant(ip, routerHost) {
  return withGeantSlot(async () => {
    const res = await geantRequest(ip, routerHost);
    const text = await res.text();
    if (GEANT_BUSY_RE.test(text)) throw new Error("GÉANT is busy, try again in a minute");
    return text;
  });
}

async function tracerouteGcore(ip, location) {
  const family = ip.includes(":") ? "ipv6" : "ipv4";
  const r = await upstream(`https://lg.gcore.lu/traceroute/${encodeURIComponent(location)}/${family}?q=${ip}`, {
    timeoutMs: 20000,
  });
  if (!r.ok) throw new Error(`GCore refused the traceroute (${r.status})`);

  const data = await r.json();
  return data?.detail || JSON.stringify(data);
}

async function tracerouteGeant(ip, routerHost) {
  return withGeantSlot(async () => {
    const r = await upstream("https://lg.geant.org/api/ssh/traceroute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        router_host: routerHost,
        router_type: "nokia",
        command: "traceroute",
        arguments: { target: ip, ip_version: ip.includes(":") ? "v6" : "v4" },
      }),
      timeoutMs: 30000,
    });
    return r.text();
  });
}

async function pingWebex(ip, router) {
  const r = await upstream(`https://lg.webex.com/lg/2?address=${encodeURIComponent(ip)}&router=${router}`);
  return r.text();
}

async function pingAngolaCables(ip, location) {
  const r = await upstream("https://lg.angolacables.co.ao/api/query/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query_location: location,
      query_target: ip,
      query_type: "ping",
      query_vrf: "global",
    }),
  });
  return r.text();
}

// SEACOM runs a JSON API: POST /api/query with a router, a protocol and a
// query type. The answer is { output: "...", executed_at: "..." }.
async function pingSeacom(ip, router) {
  // This API answers in 12 to 17 seconds, so it gets a longer timeout.
  const r = await upstream("https://lg.seacomnet.com/api/query", {
    timeoutMs: 25000,
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      router,
      protocol: ip.includes(":") ? "ipv6" : "ipv4",
      query: "ping",
      target: ip,
    }),
  });
  return r.text();
}

// The location must be the exact label of the site, e.g. HongKong or Kiev.
async function pingGcore(ip, location) {
  const family = ip.includes(":") ? "ipv6" : "ipv4";
  // The site needs about 5 seconds, and more when several pings run at once.
  const r = await upstream(`https://lg.gcore.lu/ping/${encodeURIComponent(location)}/${family}?q=${ip}`, {
    timeoutMs: 15000,
  });
  return r.text();
}

// hybula/lookingglass (AS20278) needs three steps:
// 1. GET the page for a session cookie and a CSRF token.
// 2. POST the form, which only queues the command.
// 3. GET backend.php, which streams the ping output.
function sessionCookies(res) {
  const list =
    typeof res.headers.getSetCookie === "function"
      ? res.headers.getSetCookie()
      : [res.headers.get("set-cookie") || ""];

  return list
    .filter(Boolean)
    .map(c => c.split(";")[0].trim())
    .filter(Boolean)
    .join("; ");
}

async function pingHybula(ip, lgUrl) {
  const page = await upstream(lgUrl);
  const cookie = sessionCookies(page);
  if (!page.ok) throw new Error(`Looking glass page failed (${page.status})`);

  const html = await page.text();
  const token = html.match(/name="csrfToken"[^>]*value="([^"]+)"/);
  if (!token) throw new Error("CSRF token not found");

  const form = new URLSearchParams({
    csrfToken: token[1],
    targetHost: ip,
    backendMethod: ip.includes(":") ? "ping6" : "ping",
    submitForm: "Execute",
  });
  if (/name="checkTerms"/.test(html)) form.set("checkTerms", "on");

  const cookieHeader = cookie ? { Cookie: cookie } : {};
  await upstream(lgUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", ...cookieHeader },
    body: form.toString(),
  });

  // Newer hybula sites fill backend.php a moment after the form POST.
  let text = "";
  for (let i = 0; i < 4; i++) {
    if (i) await new Promise(r => setTimeout(r, 900));
    const out = await upstream(new URL("backend.php", lgUrl).toString(), { headers: cookieHeader });
    text = await out.text();
    if (text.trim()) break;
  }
  return text;
}

// Looking.House allows about 60 calls a minute, so calls wait in line here and
// start at least 1.2 seconds apart.
const LOOKINGHOUSE_GAP_MS = 2500;
let lookingHouseNext = 0;

async function withLookingHouseSlot(fn) {
  const now = Date.now();
  const at = Math.max(now, lookingHouseNext);
  lookingHouseNext = at + LOOKINGHOUSE_GAP_MS;
  if (at > now) await new Promise(r => setTimeout(r, at - now));
  return fn();
}

function decodeEntities(text) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

// Looking.House answers one JSON template per probe. The ping text lives in a
// <pre> block. A rate limit comes back as HTTP 200 with an Error message.
async function pingLookingHouse(ip, company, item) {
  return withLookingHouseSlot(async () => {
    const body = new URLSearchParams({
      url: company,
      item,
      network: ip.includes(":") ? "ping6" : "ping4",
      input: ip,
    });
    const r = await upstream("https://looking.house/action/looking-glass/network", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        "X-Requested-With": "XMLHttpRequest",
        Referer: `https://looking.house/companies/${company}/looking-glass/${item}`,
      },
      body: body.toString(),
      timeoutMs: 30000,
    });
    if (!r.ok) throw new Error(`Looking.House refused the test (${r.status})`);

    const data = await r.json().catch(() => null);
    const template = typeof data?.Template === "string" ? data.Template : "";
    const pre = template.match(/<pre[^>]*>([\s\S]*?)<\/pre>/);
    const text = decodeEntities((pre ? pre[1] : template).replace(/<[^>]+>/g, " ")).replace(/\r/g, "").trim();
    if (!pre || (data?.Error !== 0 && data?.Error !== "0")) {
      const message = text.replace(/\s+/g, " ").slice(0, 160) || `error ${data?.Error ?? "unknown"}`;
      throw new Error(`Looking.House: ${message}`);
    }
    return text;
  });
}

// RackNerd answers an AJAX call with an HTML fragment that holds the ping text.
async function pingRackNerd(ip, host) {
  const base = `https://${host}/`;
  const r = await upstream(`${base}network_tests.php?destination=${encodeURIComponent(ip)}&test=ping`, {
    headers: { "X-Requested-With": "XMLHttpRequest", Referer: base },
    timeoutMs: 20000,
  });
  if (!r.ok) throw new Error(`RackNerd refused the test (${r.status})`);
  return r.text();
}

// Some sites sit behind a bot filter that refuses non-browser clients.
const HYPERGLASS_USER_AGENT = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

// Hyperglass answers POST /api/query with JSON that holds the ping text.
async function pingHyperglass(ip, api, location, directive) {
  const r = await upstream(`${api}/api/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": HYPERGLASS_USER_AGENT,
    },
    body: JSON.stringify({ queryLocation: location, queryTarget: ip, queryType: directive }),
    timeoutMs: 30000,
  });
  const text = await r.text();
  let data = null;
  try { data = JSON.parse(text); } catch (_) {}
  const output = typeof data?.output === "string" ? data.output : "";
  if (r.status !== 200 && r.status !== 201) {
    throw new Error(`Hyperglass refused the query (${r.status}): ${output.replace(/\s+/g, " ").slice(0, 120)}`);
  }
  if (!output) throw new Error("Hyperglass returned no output");
  return output;
}

// Hyperglass 1.x answers POST /api/query/ with snake_case JSON.
async function pingHyperglass1(ip, api, location, vrf) {
  const body = { query_location: location, query_target: ip, query_type: "ping" };
  if (vrf) body.query_vrf = vrf;
  const r = await upstream(api + "/api/query/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": HYPERGLASS_USER_AGENT,
    },
    body: JSON.stringify(body),
    timeoutMs: 30000,
  });
  const text = await r.text();
  let data = null;
  try { data = JSON.parse(text); } catch (_) {}
  const output = typeof data?.output === "string" ? data.output : "";
  if (r.status !== 200 && r.status !== 201) {
    throw new Error("Hyperglass refused the query (" + r.status + "): " + output.replace(/\s+/g, " ").slice(0, 120));
  }
  if (!output) throw new Error("Hyperglass returned no output");
  return output;
}

// bird-lg answers GET /ping/<host>/ipv4?q=<ip> with an HTML page.
async function pingBirdLg(ip, base, host) {
  const r = await upstream(base.replace(/\/+$/, "") + "/ping/" + encodeURIComponent(host) + "/ipv4?q=" + encodeURIComponent(ip), {
    timeoutMs: 30000,
  });
  if (!r.ok) throw new Error("bird-lg refused the test (" + r.status + ")");
  const html = await r.text();
  return decodeEntities(html.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " "));
}

async function pingLgAjax(ip, lgUrl) {
  const r = await upstream(`${lgUrl}?cmd=ping&host=${ip}`);
  return r.text();
}

async function pingVultr(ip, code) {
  const r = await upstream(`https://${code}-ping.vultr.com/ajax.php?cmd=ping&host=${ip}`);
  return r.text();
}

// EDIS Global answers one probe per request. The average is in the JSON.
async function pingEdis(ip, location) {
  const r = await upstream("https://ping.edisglobal.com/api/v1/probes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      location,
      target: ip,
      test: "ping",
      family: ip.includes(":") ? "6" : "4",
    }),
  });
  if (!r.ok) throw new Error(`EDIS probe failed (${r.status})`);

  const data = await r.json();
  const summary = data?.summary || {};
  if (typeof summary.averageMs !== "number") {
    throw new Error(`EDIS gave no average (${data?.status || "unknown status"})`);
  }

  return {
    avg_ms: summary.averageMs,
    min_ms: typeof summary.minimumMs === "number" ? summary.minimumMs : null,
    max_ms: typeof summary.maximumMs === "number" ? summary.maximumMs : null,
    loss_pct: typeof summary.loss === "number" ? summary.loss : null,
    raw: typeof data.raw === "string" ? data.raw : null,
  };
}

// Globalping accepts a test, then answers an id. We poll until it is finished.
async function pingGlobalping(ip, magic) {
  const created = await upstream("https://api.globalping.io/v1/measurements", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "ping",
      target: ip,
      locations: [{ magic }],
      limit: 1,
      measurementOptions: { packets: 3 },
    }),
  });
  if (created.status !== 202) throw new Error(`Globalping refused the test (${created.status})`);

  const { id } = await created.json();

  for (let attempt = 0; attempt < 15; attempt++) {
    await new Promise(r => setTimeout(r, 1000));
    const res = await upstream(`https://api.globalping.io/v1/measurements/${id}`);
    if (!res.ok) continue;

    const data = await res.json();
    if (data.status !== "finished") continue;

    const probe = data.results?.[0]?.result;
    const stats = probe?.stats || {};
    if (typeof stats.avg !== "number") {
      throw new Error(`Globalping probe failed (${probe?.status || "no result"})`);
    }

    return {
      avg_ms: stats.avg,
      min_ms: typeof stats.min === "number" ? stats.min : null,
      max_ms: typeof stats.max === "number" ? stats.max : null,
      loss_pct: typeof stats.loss === "number" ? stats.loss : null,
      raw: typeof probe.rawOutput === "string" ? probe.rawOutput : null,
    };
  }

  throw new Error("Globalping did not finish in time");
}

// check-host.net starts a world-wide report, then the report holds every node.
// One report gives the time of every node that answers, usually within four
// seconds; a few nodes never answer and stay at 0.
async function startCheckhostReport(ip) {
  const started = await upstream(`https://api.check-host.cc/ping/${encodeURIComponent(ip)}`, { timeoutMs: 12000 });
  if (!started.ok) throw new Error(`check-host refused the test (${started.status})`);
  const { apiURL } = await started.json();
  return apiURL;
}

async function checkhostData(ip) {
  const apiURL = await startCheckhostReport(ip);
  await new Promise(r => setTimeout(r, 4000));
  const res = await upstream(apiURL, { timeoutMs: 10000 });
  if (!res.ok) throw new Error(`check-host report failed (${res.status})`);
  const report = await res.json();
  return report?.data || {};
}

// One node, polled until it has a time or the deadline is over.
async function pingCheckHost(ip, node) {
  const apiURL = await startCheckhostReport(ip);
  const deadline = Date.now() + 20000;

  while (Date.now() < deadline) {
    await new Promise(r => setTimeout(r, 1500));
    const res = await upstream(apiURL, { timeoutMs: 10000 });
    if (!res.ok) continue;

    const report = await res.json();
    const check = report?.data?.[node]?.checks?.[0];
    if (!check) continue;

    const ms = check.connectiontime;
    if (ms > 0) return ms;
    if (check.errortext) throw new Error(`check-host node error: ${check.errortext}`);
    // The check exists but has no time yet: keep polling until the deadline.
  }

  throw new Error("check-host did not finish in time");
}

// Hurricane Electric needs a token from its page. The token lives ten minutes.
let heToken = { value: null, at: 0 };

async function heNetToken() {
  if (heToken.value && Date.now() - heToken.at < 600000) return heToken.value;

  const page = await upstream("https://lg.he.net/", { timeoutMs: 12000 });
  if (!page.ok) throw new Error(`Hurricane Electric page failed (${page.status})`);

  const html = await page.text();
  const match = html.match(/name="token"\s+value="([^"]+)"/);
  if (!match) throw new Error("Hurricane Electric token not found");

  heToken = { value: match[1], at: Date.now() };
  return heToken.value;
}

async function pingHeNet(ip, router) {
  const token = await heNetToken();
  const form = new URLSearchParams({
    token,
    command: "ping",
    ip,
    afPref: ip.includes(":") ? "preferV6" : "preferV4",
  });
  form.append("routers[]", router);

  const res = await upstream("https://lg.he.net/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Referer: "https://lg.he.net/" },
    body: form.toString(),
    timeoutMs: 15000,
  });
  if (!res.ok) throw new Error(`Hurricane Electric failed (${res.status})`);

  // The footer holds: received percent, received count, fastest, average, slowest.
  const html = await res.text();
  const footer = html.match(/<tfoot>[\s\S]*?<\/tfoot>/);
  if (!footer) throw new Error("Hurricane Electric returned no result table");

  const cells = [...footer[0].matchAll(/<td>([^<]*)<\/td>/g)].map(m => m[1].trim());
  const avg = parseFloat(cells[3] ?? "");
  if (!Number.isFinite(avg)) throw new Error("Hurricane Electric returned no average");

  const received = parseFloat(cells[0] ?? "");
  const fastest = parseFloat(cells[2] ?? "");
  const slowest = parseFloat(cells[4] ?? "");
  return {
    avg_ms: avg,
    min_ms: Number.isFinite(fastest) ? fastest : null,
    max_ms: Number.isFinite(slowest) ? slowest : null,
    loss_pct: Number.isFinite(received) ? round2(Math.max(0, 100 - received)) : null,
    raw: html,
  };
}

// ─── Extract latency statistics ───────────────────────────────────────────────

// A looking glass answers text, JSON with text, or HTML. This reduces every
// shape to plain text with one line per packet or hop.
function toText(raw) {
  let text = "";

  try {
    const obj = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (obj && Array.isArray(obj.output))           text = obj.output.join("\n");
    else if (obj && typeof obj.output === "string") text = obj.output;
    else if (obj && typeof obj.result === "string") text = obj.result;
    else if (obj && typeof obj.detail === "string") text = obj.detail;
    else if (obj && typeof obj.data === "string")   text = obj.data;
    else text = JSON.stringify(obj);
  } catch (_) {
    text = typeof raw === "string" ? raw : String(raw);
  }

  return text
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#?\w+;/g, " ");
}

const round2 = n => Math.round(n * 100) / 100;
const numOrNull = v => (typeof v === "number" && Number.isFinite(v) ? v : null);
const RAW_MAX_CHARS = 4000;

// Reads min, average, max and packet loss from a ping output.
function extractStats(raw) {
  const stats = { avg_ms: null, min_ms: null, max_ms: null, loss_pct: null };
  const text = toText(raw);

  // Linux and most Cisco/FRR output: rtt min/avg/max/mdev = 1/2/3/0.
  const triple = text.match(/min\/avg\/max(?:\/\w+)?\s*=\s*([\d.]+)\/([\d.]+)\/([\d.]+)/i);
  if (triple) {
    stats.min_ms = parseFloat(triple[1]);
    stats.avg_ms = parseFloat(triple[2]);
    stats.max_ms = parseFloat(triple[3]);
  } else {
    // Nokia and some other formats: min = 1 ms, avg = 2 ms, max = 3 ms.
    const avg = text.match(/\bavg\s*=\s*([\d.]+)/i);
    const min = text.match(/\bmin\s*=\s*([\d.]+)/i);
    const max = text.match(/\bmax\s*=\s*([\d.]+)/i);
    if (avg) stats.avg_ms = parseFloat(avg[1]);
    if (min) stats.min_ms = parseFloat(min[1]);
    if (max) stats.max_ms = parseFloat(max[1]);
  }

  const loss = text.match(/([\d.]+)\s*%\s*packet\s*loss/i);
  const rate = text.match(/success\s+rate\s+is\s+(\d+)\s+percent/i);
  if (loss) {
    stats.loss_pct = parseFloat(loss[1]);
  } else if (rate) {
    // Cisco style: "Success rate is 0 percent (0/5)".
    stats.loss_pct = round2(Math.max(0, 100 - parseFloat(rate[1])));
  } else {
    const counts = text.match(/(\d+)\s+packets?\s+transmitted,\s*(\d+)\s+(?:packets\s+)?received/i);
    if (counts && Number(counts[1]) > 0) {
      stats.loss_pct = round2((1 - Number(counts[2]) / Number(counts[1])) * 100);
    }
  }

  // Last resort: the individual round trips.
  if (stats.avg_ms === null) {
    const times = [...text.matchAll(/time[=<]([\d.]+)\s*ms/gi)].map(x => parseFloat(x[1]));
    if (times.length > 0) {
      stats.avg_ms = round2(times.reduce((a, b) => a + b, 0) / times.length);
      if (stats.min_ms === null) stats.min_ms = Math.min(...times);
      if (stats.max_ms === null) stats.max_ms = Math.max(...times);
    }
  }

  for (const key of Object.keys(stats)) {
    if (!Number.isFinite(stats[key])) stats[key] = null;
  }
  return stats;
}

// ─── One ping to one looking glass ────────────────────────────────────────────

function summarize(server) {
  return {
    id: server.id,
    city: server.city,
    country: server.country,
    provider: server.provider,
  };
}

async function pingServer(server, ip, wantRaw = false) {
  const started = Date.now();
  let raw;

  try {
    switch (server.type) {
      case "paris_infrawire":      raw = await pingParisInfrawire(ip);                break;
      case "paris_hosteons":       raw = await pingParisHosteons(ip);                 break;
      case "moscow_hostingrussia": raw = await pingMoscowHostingRussia(ip);           break;
      case "geant":                raw = await pingGeant(ip, server.host);            break;
      case "webex":                raw = await pingWebex(ip, server.router);          break;
      case "angolacables":         raw = await pingAngolaCables(ip, server.location); break;
      case "seacom":               raw = await pingSeacom(ip, server.router);         break;
      case "gcore":                raw = await pingGcore(ip, server.location);        break;
      case "hybula":               raw = await pingHybula(ip, server.lgUrl);           break;
      case "lg_ajax":              raw = await pingLgAjax(ip, server.lgUrl);          break;
      case "vultr":                raw = await pingVultr(ip, server.code);            break;
      case "edis":                 raw = await pingEdis(ip, server.location);        break;
      case "globalping":           raw = await pingGlobalping(ip, server.magic);      break;
      case "checkhost":            raw = await pingCheckHost(ip, server.node);        break;
      case "he":                   raw = await pingHeNet(ip, server.router);          break;
      case "lookinghouse":         raw = await pingLookingHouse(ip, server.company, server.item); break;
      case "racknerd":             raw = await pingRackNerd(ip, server.host);           break;
      case "hyperglass":           raw = await pingHyperglass(ip, server.api, server.location, server.directive); break;
      case "hyperglass1":          raw = await pingHyperglass1(ip, server.api, server.location, server.vrf); break;
      case "birdlg":               raw = await pingBirdLg(ip, server.base, server.host); break;
      default:                     throw new Error(`Server type not implemented: ${server.type}`);
    }
  } catch (e) {
    return {
      server: summarize(server),
      avg_ms: null,
      min_ms: null,
      max_ms: null,
      loss_pct: null,
      status: e?.name === "TimeoutError" ? "timeout" : "upstream_error",
      error: e.message,
      duration_ms: Date.now() - started,
    };
  }

  // A ping function may give a number, a stats object, or a body to read.
  let stats;
  let rawText = null;

  if (typeof raw === "number") {
    stats = { avg_ms: raw, min_ms: null, max_ms: null, loss_pct: null };
  } else if (raw && typeof raw === "object") {
    stats = {
      avg_ms: numOrNull(raw.avg_ms),
      min_ms: numOrNull(raw.min_ms),
      max_ms: numOrNull(raw.max_ms),
      loss_pct: numOrNull(raw.loss_pct),
    };
    rawText = typeof raw.raw === "string" ? raw.raw : null;
  } else {
    stats = extractStats(raw);
    rawText = toText(raw);
  }

  // The provider edge answered with a gateway error, for example
  // "error code: 523". The looking glass is unreachable, for now.
  const edge = stats.avg_ms === null && rawText && rawText.trim().match(/^error code:\s*(\d+)/i);

  const result = {
    server: summarize(server),
    ...stats,
    status: edge ? "upstream_error" : stats.avg_ms === null ? "parse_failed" : "ok",
    ...(edge ? { error: `upstream edge error ${edge[1]}` } : {}),
    duration_ms: Date.now() - started,
  };
  if (wantRaw && rawText) result.raw = rawText.slice(0, RAW_MAX_CHARS);
  return result;
}

// ─── One traceroute from one looking glass ────────────────────────────────────

async function tracerouteServer(server, ip) {
  const started = Date.now();

  try {
    const raw =
      server.type === "gcore"
        ? await tracerouteGcore(ip, server.location)
        : await tracerouteGeant(ip, server.host);

    return {
      server: summarize(server),
      status: "ok",
      output: toText(raw).replace(/\r/g, "").trim(),
      duration_ms: Date.now() - started,
    };
  } catch (e) {
    return {
      server: summarize(server),
      status: e?.name === "TimeoutError" ? "timeout" : "upstream_error",
      error: e.message,
      duration_ms: Date.now() - started,
    };
  }
}

// ─── Health check (cron) ──────────────────────────────────────────────────────

// Errors that do not mean the server is dead. A check with one of these errors
// keeps the previous status.
//
// Provider limit: the provider or the platform refused the call for now (rate
// limit, busy, empty answer, subrequest limit). The rest of that provider is
// skipped for this run, so one limit cannot mark a whole group down.
const PROVIDER_LIMIT_RE = /\((403|429)\)|busy|queue is full|too many requests|rate limit|too many subrequests|no result table|refused the test|token not found|upstream edge error/i;

// Slow answer or unfinished report: only this server is set aside.
const TIMEOUT_RE = /aborted due to timeout|timed out|did not finish in time/i;

function limitsProvider(result) {
  return PROVIDER_LIMIT_RE.test(result.error || "");
}

function isTransient(result) {
  return result.status === "timeout" || limitsProvider(result) || TIMEOUT_RE.test(result.error || "");
}

// The looking glass answered but the target did not reply (a router with no
// route to 1.1.1.1, or a check-host node that ignores it).
function noTargetReply(result) {
  return (
    (result.status === "parse_failed" && result.loss_pct === 100) ||
    /node got no reply/i.test(result.error || "")
  );
}

// Ping a slice of the servers, a few at a time, then save the result as one KV
// value. A server goes down only after HEALTH_DOWN_AFTER hard failures in a
// row, and comes back on the first good check. A timeout, a provider limit or
// an empty answer keeps the previous status.
async function runHealthCheck(env) {
  const started = Date.now();
  const saved = await loadStatus(env);
  const previous = saved?.servers || {};
  const fresh = {};
  const quietProviders = new Set();
  let fallbacksLeft = HEALTH_FALLBACK_MAX;

  upstreamCalls = 0;

  // Cloudflare allows about 50 subrequests per cron run, so one run checks one
  // slice. The cursor moves on, and every server is checked in turn.
  const start = (saved?.cursor || 0) % SERVERS.length;
  const slice = [];
  for (let i = 0; i < Math.min(HEALTH_BATCH, SERVERS.length); i++) {
    slice.push(SERVERS[(start + i) % SERVERS.length]);
  }

  // Saved state first, hard-coded table second.
  function currentState(server) {
    const prev = previous[server.id];
    if (prev && typeof prev.up === "boolean") return prev;
    const reason = downReason(server);
    return { up: reason === null, fails: 0, ...(reason ? { error: reason } : {}) };
  }

  // check-host.net: one report per target gives every node, so a run starts at
  // most three reports for all its check-host servers.
  const checkhostReports = new Map();
  function checkhostEntry(target) {
    if (!checkhostReports.has(target)) {
      checkhostReports.set(
        target,
        checkhostData(target).then(
          data => ({ data }),
          error => ({ error })
        )
      );
    }
    return checkhostReports.get(target);
  }

  async function checkCheckhost(server) {
    const at = Date.now();
    let lastError = "check-host node got no reply";

    for (const target of HEALTH_TARGETS) {
      const entry = await checkhostEntry(target);
      if (entry.error) {
        lastError = entry.error.message;
        if (limitsProvider({ error: lastError })) break;
        continue;
      }

      const check = entry.data?.[server.node]?.checks?.[0];
      const ms = check?.connectiontime;
      if (ms > 0) {
        return {
          server: summarize(server),
          avg_ms: ms,
          min_ms: null,
          max_ms: null,
          loss_pct: 0,
          status: "ok",
          duration_ms: Date.now() - at,
        };
      }
      lastError = check?.errortext ? `check-host node error: ${check.errortext}` : "check-host node got no reply";
    }

    return {
      server: summarize(server),
      avg_ms: null,
      min_ms: null,
      max_ms: null,
      loss_pct: null,
      status: "upstream_error",
      error: lastError,
      duration_ms: Date.now() - at,
    };
  }

  // One ping, then other targets when the looking glass answered but the
  // target did not. A reply from one of them counts as up.
  async function checkServer(server) {
    if (server.type === "checkhost") return checkCheckhost(server);

    const first = await pingServer(server, HEALTH_TARGETS[0]);
    if (!noTargetReply(first)) return first;

    for (const target of HEALTH_TARGETS.slice(1)) {
      if (fallbacksLeft <= 0) break;
      fallbacksLeft--;
      const alt = await pingServer(server, target);
      if (alt.status === "ok") return alt;
      if (!noTargetReply(alt)) return alt;
    }
    return first;
  }

  let next = 0;

  async function worker() {
    while (next < slice.length) {
      if (Date.now() - started > HEALTH_DEADLINE_MS) return;
      if (upstreamCalls > HEALTH_SUBREQUEST_BUDGET) return;

      const server = slice[next++];
      if (quietProviders.has(server.provider)) continue;

      const result = await checkServer(server);
      const checked_at = new Date().toISOString();
      const prev = currentState(server);

      if (result.status === "ok") {
        fresh[server.id] = { up: true, fails: 0, avg_ms: result.avg_ms, checked_at };
      } else if (isTransient(result)) {
        if (limitsProvider(result)) quietProviders.add(server.provider);
        fresh[server.id] = { ...prev, checked_at, last_error: result.error || result.status };
      } else {
        const fails = (prev.fails || 0) + 1;
        fresh[server.id] = {
          up: fails < HEALTH_DOWN_AFTER ? prev.up : false,
          fails,
          error: result.error || result.status,
          checked_at,
        };
      }
    }
  }

  await Promise.all(Array.from({ length: HEALTH_CONCURRENCY }, worker));

  const data = {
    updated_at: new Date().toISOString(),
    target: HEALTH_TARGET,
    checked_count: Object.keys(fresh).length,
    cursor: (start + slice.length) % SERVERS.length,
    servers: { ...previous, ...fresh },
  };

  if (env?.PINGIFY_STATUS) await env.PINGIFY_STATUS.put(STATUS_KEY, JSON.stringify(data));
  return data;
}

// ─── Main handler ─────────────────────────────────────────────────────────────

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return fail("method_not_allowed", "Only GET and OPTIONS are supported.", 405);
    }

    // ── Rate limiting: 240 requests / second / IP ───────────────────────────
    const clientIp =
      request.headers.get("CF-Connecting-IP") ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    // The binding is optional so the Worker still answers without it (local dev).
    if (env.RATE_LIMITER) {
      const { success } = await env.RATE_LIMITER.limit({ key: clientIp });
      if (!success) {
        return new Response(
          JSON.stringify({
            error: "Rate limit exceeded: 240 requests per second per IP.",
            code: "rate_limited",
          }),
          { status: 429, headers: { ...JSON_HEADERS, "Retry-After": "10" } }
        );
      }
    }

    const url = new URL(request.url);
    const action = url.searchParams.get("action");
    const target = url.searchParams.get("url") ?? url.searchParams.get("host");

    // ── List servers ─────────────────────────────────────────────────────────
    if (action === "list") {
      const status = await loadStatus(env);
      const rows = SERVERS.map(server => ({ server, state: serverStatus(server, status) }));
      const down = rows.filter(row => !row.state.up);

      if (url.searchParams.get("format") === "json") {
        return json({
          count: SERVERS.length,
          up_count: rows.length - down.length,
          down_count: down.length,
          down_servers: down.map(row => row.server.id),
          status_source: status ? "kv" : "builtin",
          status_updated_at: status?.updated_at || null,
          servers: rows.map(({ server, state }) => ({
            id: server.id,
            city: server.city,
            country: server.country,
            provider: server.provider,
            provider_slug: providerSlug(server.provider),
            type: server.type,
            ...serverMeta(server),
            up: state.up,
            checked_at: state.checked_at,
            ...(state.reason ? { reason: state.reason } : {}),
          })),
        });
      }

      const header = [
        `# pingify — ${SERVERS.length} servers: ${SERVERS.length - down.length} up, ${down.length} down`,
        status?.updated_at
          ? `# Last health check: ${status.updated_at} (ping to ${HEALTH_TARGET})`
          : "# Health: built-in table. The cron job updates it every 15 minutes.",
        "# [DOWN] = the server does not answer. The reason is in brackets. Do not use these ids.",
        "",
      ].join("\n");

      const lines = rows.map(({ server, state }) => {
        const line = `${server.id}: ${server.city}, ${server.country} — ${server.provider}`;
        return state.up ? line : `[DOWN] ${line} (${state.reason})`;
      });

      return new Response(header + lines.join("\n"), {
        headers: {
          ...corsHeaders,
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
        },
      });
    }

    if (action && action !== "ping" && action !== "traceroute") {
      return fail("unknown_action", `Unknown action: ${action}. Use action=list, action=ping or action=traceroute.`, 400);
    }

    // ── Server ids ───────────────────────────────────────────────────────────
    const parsed = parseServerIds(url);

    if (parsed.error) {
      return fail("invalid_server", `Invalid server id: ${parsed.error}. Use integers, e.g. servers=1,26,140.`, 400);
    }

    // ── Server selection ─────────────────────────────────────────────────────
    const providers = csvParam(url, "providers");
    const countries = csvParam(url, "country");
    const limit = parseLimit(url.searchParams.get("limit"));

    if (limit.error) {
      return fail("invalid_limit", `limit must be a whole number from 1 to ${MAX_SERVERS_PER_REQUEST}.`, 400);
    }

    if (parsed.ids.length === 0 && providers.length === 0 && countries.length === 0 && !target) {
      return json({
        usage: {
          list: "?action=list[&format=json]",
          ping: "?server=N&url=example.com[&family=auto|4|6][&raw=1]",
          multi: "?servers=1,26,140&url=example.com",
          provider: "?providers=gcore,vultr&url=example.com",
          country: "?country=FR&url=example.com",
          traceroute: "?action=traceroute&server=97&url=example.com",
        },
        docs: "https://github.com/lucas76-max/pingify-worker",
      });
    }

    let servers;

    if (parsed.ids.length > 0) {
      if (parsed.ids.length > MAX_SERVERS_PER_REQUEST) {
        return fail("too_many_servers", `At most ${MAX_SERVERS_PER_REQUEST} servers per request.`, 400);
      }

      servers = [];
      for (const id of parsed.ids) {
        const server = SERVER_BY_ID.get(id);
        if (!server) {
          return fail("unknown_server", `Unknown server: ${id}. Call ?action=list to get the ids.`, 404);
        }
        servers.push(server);
      }

      if (providers.length > 0) servers = servers.filter(s => providers.some(p => matchProvider(s, p)));
      if (countries.length > 0) servers = servers.filter(s => countries.some(c => matchCountry(s, c)));

      if (servers.length === 0) {
        return fail("no_server_match", "No server matches the filters.", 404);
      }
    } else {
      if (providers.length === 0 && countries.length === 0) {
        return fail(
          "missing_server",
          "Missing server, servers, providers or country parameter. Call ?action=list to get the ids.",
          400
        );
      }

      servers = SERVERS.filter(
        s =>
          (providers.length === 0 || providers.some(p => matchProvider(s, p))) &&
          (countries.length === 0 || countries.some(c => matchCountry(s, c)))
      );

      if (servers.length === 0) {
        return fail("no_server_match", "No server matches the filters.", 404);
      }
      if (limit.value > 0) servers = servers.slice(0, limit.value);
      if (servers.length > MAX_SERVERS_PER_REQUEST) {
        return fail(
          "too_many_servers",
          `The filters match ${servers.length} servers. Add country or providers, or set limit=1..${MAX_SERVERS_PER_REQUEST}.`,
          400
        );
      }
    }

    // ── Target ───────────────────────────────────────────────────────────────
    if (!target) {
      return fail("missing_target", "Missing url or host parameter.", 400);
    }

    const family = parseFamily(url.searchParams.get("family") ?? url.searchParams.get("type"));
    if (!family) {
      return fail("invalid_family", "family must be auto, 4 or 6.", 400);
    }

    const normalized = normalizeTarget(target);
    if (!normalized) {
      return fail("invalid_target", "url or host must be a hostname, an IPv4 address or an IPv6 address.", 400);
    }

    let ip = normalized.ip;
    let ipFamily = normalized.family;

    if (!ip) {
      try {
        const resolved = await resolveTarget(normalized.host, family);
        ip = resolved.ip;
        ipFamily = resolved.ip_family;
      } catch (e) {
        return fail("dns_error", `DNS error: ${e.message}`, 502);
      }
    }

    const wantRaw = url.searchParams.get("raw") === "1";

    // ── Traceroute ───────────────────────────────────────────────────────────
    if (action === "traceroute") {
      const supported = servers.filter(s => s.type === "gcore" || s.type === "geant");
      if (supported.length === 0) {
        return fail("traceroute_unsupported", "Traceroute works on GCore and GÉANT only. Use ?providers=gcore.", 400);
      }

      const results = await Promise.all(supported.map(server => tracerouteServer(server, ip)));
      const anyOk = results.some(r => r.status === "ok");

      return json(
        {
          action: "traceroute",
          target_input: target,
          resolved_ip: ip,
          ip_family: ipFamily,
          server_count: results.length,
          results,
        },
        anyOk ? 200 : 502
      );
    }

    // ── Ping every server at the same time ───────────────────────────────────
    const results = await Promise.all(servers.map(server => pingServer(server, ip, wantRaw)));

    const body = {
      target_input: target,
      resolved_ip: ip,
      ip_family: ipFamily,
      server_count: results.length,
      results,
    };

    // One server keeps the top-level fields of the first version.
    if (results.length === 1) {
      body.server = results[0].server;
      body.avg_ms = results[0].avg_ms;
      body.min_ms = results[0].min_ms;
      body.max_ms = results[0].max_ms;
      body.loss_pct = results[0].loss_pct;
      body.status = results[0].status;
    }

    const anyOk = results.some(r => r.status === "ok");
    return json(body, anyOk ? 200 : 502);
  },

  // Cron every 15 minutes: ping every server and save the result in KV.
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runHealthCheck(env));
  },
};
