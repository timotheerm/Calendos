// =========================================================
// data.js – fælles funktioner (bruges af alle sider)
// Ansvarlig: (skriv dit navn her)
// =========================================================

// ---------- Hent data fra JSON-filerne ----------

async function hentEvents() {
  const svar = await fetch("data/events.json");
  return await svar.json();
}

async function hentVenner() {
  const svar = await fetch("data/users.json");
  return await svar.json();
}

// ---------- Gem og hent i browseren (localStorage) ----------

// localStorage kan kun gemme tekst, så vi laver data om til tekst og tilbage igen
function gem(navn, data) {
  localStorage.setItem(navn, JSON.stringify(data));
}

// Hvis der ikke er gemt noget endnu, får man standard tilbage
function hentGemt(navn, standard) {
  const tekst = localStorage.getItem(navn);
  if (tekst === null) {
    return standard;
  }
  return JSON.parse(tekst);
}

// ---------- Venner ----------

// Finder de venner, der skal til et bestemt event
function findVennerTilEvent(venner, eventId) {
  return venner.filter(ven => ven.events.includes(eventId));
}

// En vens kalender = events fra events.json + vennens egne events
function findVensKalender(ven, alleEvents) {
  const vensEvents = alleEvents.filter(event => ven.events.includes(event.id));
  return vensEvents.concat(ven.egneEvents);
}

// ---------- Datoer (skrives som tekst, fx "2026-12-07") ----------

// Giver de 7 datoer (mandag til søndag) i den uge, som datoen ligger i
function findUge(dato) {
  const dag = new Date(dato);
  let ugedag = dag.getDay(); // 1 = mandag, 2 = tirsdag ... men søndag = 0
  if (ugedag === 0) {
    ugedag = 7;
  }
  dag.setDate(dag.getDate() - ugedag + 1); // gå tilbage til mandag

  const uge = [];
  for (let i = 0; i < 7; i++) {
    uge.push(lavDatoTekst(dag));
    dag.setDate(dag.getDate() + 1);
  }
  return uge;
}

// Ugens torsdag bestemmer, hvilket ugenummer det er
function findUgenummer(uge) {
  const torsdag = new Date(uge[3]);
  const aar = uge[3].slice(0, 4);
  const nytaar = new Date(aar + "-01-01");
  const antalDage = (torsdag - nytaar) / (1000 * 60 * 60 * 24); // fra millisekunder til dage
  return Math.floor(antalDage / 7) + 1;
}

// Svensk datoformat er "2026-12-07", ligesom i vores JSON-filer
function lavDatoTekst(dato) {
  return dato.toLocaleDateString("sv-SE");
}

// Laver "2026-12-07" om til "7/12"
function visDato(datoTekst) {
  const dele = datoTekst.split("-");
  return Number(dele[2]) + "/" + Number(dele[1]);
}

// Sorterer events, så det tidligste kommer først
function sorterEfterTid(events) {
  events.sort((a, b) => (a.dato + a.start).localeCompare(b.dato + b.start));
}
