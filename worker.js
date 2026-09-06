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
  { id: 110, city: "Hong Kong",             country: "Hong Kong",            provider: "GCore", type: "gcore", location: "Hong Kong" },
  { id: 111, city: "Incheon",               country: "Republic of Korea",    provider: "GCore", type: "gcore", location: "Incheon" },
  { id: 112, city: "Istanbul",              country: "Turkey",               provider: "GCore", type: "gcore", location: "Istanbul" },
  { id: 113, city: "Johannesburg",          country: "South Africa",         provider: "GCore", type: "gcore", location: "Johannesburg" },
  { id: 114, city: "Kyiv",                  country: "Ukraine",              provider: "GCore", type: "gcore", location: "Kyiv" },
  { id: 115, city: "Lima",                  country: "Peru",                 provider: "GCore", type: "gcore", location: "Lima" },
  { id: 116, city: "London",                country: "United Kingdom",       provider: "GCore", type: "gcore", location: "London" },
  { id: 117, city: "Los Angeles",           country: "United States",        provider: "GCore", type: "gcore", location: "Los Angeles" },
  { id: 118, city: "Luxembourg",            country: "Luxembourg",           provider: "GCore", type: "gcore", location: "Luxembourg" },
  { id: 119, city: "Madrid",                country: "Spain",                provider: "GCore", type: "gcore", location: "Madrid" },
  { id: 120, city: "Miami",                 country: "United States",        provider: "GCore", type: "gcore", location: "Miami" },
  { id: 121, city: "Milan",                 country: "Italy",                provider: "GCore", type: "gcore", location: "Milan" },
  { id: 122, city: "Mumbai",                country: "India",                provider: "GCore", type: "gcore", location: "Mumbai" },
  { id: 123, city: "New York",              country: "United States",        provider: "GCore", type: "gcore", location: "New York" },
  { id: 124, city: "Paris",                 country: "France",               provider: "GCore", type: "gcore", location: "Paris" },
  { id: 125, city: "Santa Clara",           country: "United States",        provider: "GCore", type: "gcore", location: "Santa Clara" },
  { id: 126, city: "Santiago de Querétaro", country: "Mexico",               provider: "GCore", type: "gcore", location: "Santiago de Querétaro" },
  { id: 127, city: "Sao Paolo",             country: "Brazil",               provider: "GCore", type: "gcore", location: "Sao Paolo" },
  { id: 128, city: "Seoul",                 country: "Republic of Korea",    provider: "GCore", type: "gcore", location: "Seoul" },
  { id: 129, city: "Singapore",             country: "Singapore",            provider: "GCore", type: "gcore", location: "Singapore" },
  { id: 130, city: "Sofia",                 country: "Bulgaria",             provider: "GCore", type: "gcore", location: "Sofia" },
  { id: 131, city: "Sydney",                country: "Australia",            provider: "GCore", type: "gcore", location: "Sydney" },
  { id: 132, city: "Tashkent",              country: "Uzbekistan",           provider: "GCore", type: "gcore", location: "Tashkent" },
  { id: 133, city: "Tel Aviv",              country: "Israel",               provider: "GCore", type: "gcore", location: "Tel Aviv" },
  { id: 134, city: "Tokyo",                 country: "Japan",                provider: "GCore", type: "gcore", location: "Tokyo" },
  { id: 135, city: "Warsaw",                country: "Poland",               provider: "GCore", type: "gcore", location: "Warsaw" },
  { id: 136, city: "Yerevan",               country: "Armenia",              provider: "GCore", type: "gcore", location: "Yerevan" },

  // AS20278 / QuickPacket
  { id: 137, city: "Buffalo",  country: "United States", provider: "AS20278",     type: "lg_ajax", lgUrl: "https://lg.buf1.as20278.net/ajax.php" },
  { id: 138, city: "Chicago",  country: "United States", provider: "AS20278",     type: "lg_ajax", lgUrl: "https://lg.chi1.as20278.net/ajax.php" },
  { id: 139, city: "Ashburn",  country: "United States", provider: "QuickPacket", type: "lg_ajax", lgUrl: "https://lg.iad.quickpacket.com/ajax.php" },

  ...VULTR_SERVERS,
];

// ─── DNS resolution ───────────────────────────────────────────────────────────

async function resolveToIP(target) {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(target)) return target;
  target = target.replace(/^https?:\/\//i, "").split("/")[0].split(":")[0];

  const res = await fetch(
    `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(target)}&type=A`,
    { headers: { Accept: "application/dns-json" } }
  );
  if (!res.ok) throw new Error("DNS resolution failed");

  const data = await res.json();
  const answer = data.Answer?.find(r => r.type === 1);
  if (!answer) throw new Error(`Cannot resolve: ${target}`);
  return answer.data;
}

// ─── Ping functions ───────────────────────────────────────────────────────────

async function pingParisInfrawire(ip) {
  const r = await fetch(`https://infrawire.net/api/looking-glass?action=ping&target=${ip}`);
  return r.text();
}

async function pingParisHosteons(ip) {
  const r = await fetch(`https://lg.fr.hosteons.com/ajax.php?cmd=ping&host=${ip}`);
  return r.text();
}

async function pingMoscowHostingRussia(ip) {
  const r = await fetch(`https://lg.hosting-russia.ru/ajax.php?cmd=ping&host=${ip}`);
  return r.text();
}

async function pingGeant(ip, routerHost) {
  const r = await fetch("https://lg.geant.org/api/ssh/ping", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      router_host: routerHost,
      router_type: "nokia",
      command: "ping",
      arguments: { count: 5, size: null, timeout: null, interval: null, ip_version: "v4", target: ip },
    }),
  });
  return r.text();
}

async function pingWebex(ip, router) {
  const r = await fetch(`https://lg.webex.com/lg/2?address=${encodeURIComponent(ip)}&router=${router}`);
  return r.text();
}

async function pingAngolaCables(ip, location) {
  const r = await fetch("https://lg.angolacables.co.ao/api/query/", {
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

async function pingSeacom(ip, router) {
  const params = new URLSearchParams({
    query: "ping",
    protocol: "IPv4",
    addr: ip,
    router: router,
  });
  const r = await fetch("https://lg.seacomnet.com/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
  });
  return r.text();
}

async function pingGcore(ip, location) {
  const r = await fetch(`https://lg.gcore.lu/ping/${encodeURIComponent(location)}/ipv4?q=${ip}`);
  return r.text();
}

async function pingLgAjax(ip, lgUrl) {
  const r = await fetch(`${lgUrl}?cmd=ping&host=${ip}`);
  return r.text();
}

async function pingVultr(ip, code) {
  const r = await fetch(`https://${code}-ping.vultr.com/ajax.php?cmd=ping&host=${ip}`);
  return r.text();
}

// ─── Extract average latency in ms ───────────────────────────────────────────

function extractAverageMs(raw) {
  let text = "";

  // Parse JSON wrapper if needed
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

  // Strip HTML tags
  text = text
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#?\w+;/g, " ");

  // Pattern 1: rtt/round-trip min/avg/max[/...] = X/AVG/Z
  let m = text.match(/min\/avg\/max(?:\/\w+)?\s*=\s*[\d.]+\/([\d.]+)/i);
  if (m) return parseFloat(m[1]);

  // Pattern 2: "avg = Y ms" (comma-separated format, GÉANT Nokia)
  m = text.match(/,\s*avg\s*=\s*([\d.]+)/i);
  if (m) return parseFloat(m[1]);

  // Pattern 3: standalone "avg = Y" without comma (edge case)
  m = text.match(/\bavg\s*=\s*([\d.]+)/i);
  if (m) return parseFloat(m[1]);

  // Fallback: compute mean of all individual time= values
  const times = [...text.matchAll(/time[=<]([\d.]+)\s*ms/gi)].map(x => parseFloat(x[1]));
  if (times.length > 0) {
    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    return Math.round(avg * 100) / 100;
  }

  return null;
}

// ─── Main handler ─────────────────────────────────────────────────────────────

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // ── Rate limiting: 60 requests / minute / IP ────────────────────────────
    const clientIp =
      request.headers.get("CF-Connecting-IP") ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    const { success } = await env.RATE_LIMITER.limit({ key: clientIp });
    if (!success) {
      return new Response(
        "Rate limit exceeded: 60 requests per minute per IP",
        { status: 429, headers: { ...corsHeaders, "Retry-After": "60" } }
      );
    }

    const url = new URL(request.url);
    const action      = url.searchParams.get("action");
    const serverParam = url.searchParams.get("server");
    const target      = url.searchParams.get("url") ?? url.searchParams.get("host");

    // ── List servers ─────────────────────────────────────────────────────────
    if (action === "list") {
      const list = SERVERS.map(s => `${s.id}: ${s.city}, ${s.country} — ${s.provider}`).join("\n");
      return new Response(list, {
        headers: { ...corsHeaders, "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    // ── Ping ─────────────────────────────────────────────────────────────────
    if (!serverParam) {
      return new Response(
        "Usage:\n  ?action=list              → list servers\n  ?server=N&url=example.com → ping from server N",
        { status: 400, headers: corsHeaders }
      );
    }

    const serverId = parseInt(serverParam, 10);
    const server   = SERVERS.find(s => s.id === serverId);
    if (!server) {
      return new Response(`Unknown server: ${serverParam}`, { status: 404, headers: corsHeaders });
    }
    if (!target) {
      return new Response("Missing url or host parameter", { status: 400, headers: corsHeaders });
    }

    let ip;
    try {
      ip = await resolveToIP(target);
    } catch (e) {
      return new Response(`DNS error: ${e.message}`, { status: 502, headers: corsHeaders });
    }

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
        case "lg_ajax":              raw = await pingLgAjax(ip, server.lgUrl);          break;
        case "vultr":                raw = await pingVultr(ip, server.code);            break;
        default:                     raw = "Server type not implemented";
      }
    } catch (e) {
      return new Response(`Ping error: ${e.message}`, { status: 502, headers: corsHeaders });
    }

    const avg_ms = extractAverageMs(raw);

    return new Response(
      JSON.stringify({
        server: {
          id:       server.id,
          city:     server.city,
          country:  server.country,
          provider: server.provider,
        },
        target_input: target,
        resolved_ip:  ip,
        avg_ms,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" } }
    );
  },
};
