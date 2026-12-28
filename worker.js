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
};

const HE_SERVERS = Object.entries(HE_SITES).map(([site, [city, country]], i) => ({
  id: 500 + i,
  city,
  country,
  provider: "Hurricane Electric",
  type: "he",
  router: `${site}.he.net`,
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
    asn: PROVIDER_ASN[server.provider] ?? null,
    ipv6: IPV6_TYPES.has(server.type),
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

  const cookieHeader = cookie ? { Cookie: cookie } : {};
  await upstream(lgUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", ...cookieHeader },
    body: form.toString(),
  });

  const out = await upstream(new URL("backend.php", lgUrl).toString(), { headers: cookieHeader });
  return out.text();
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
