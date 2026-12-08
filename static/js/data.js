// =========================================================
// data.js fælles funktioner (bruges af alle sider)
// ansvarlig: (skriv dit navn her)
// =========================================================

// ---------- hent data fra json-filerne ----------

// henter alle events fra json filen
async function hentEvents() {
  // await betyder at vi venter til filen er hentet
  const svar = await fetch("data/events.json");
  return await svar.json();
}

// henter alle venner fra json filen
async function hentVenner() {
  const svar = await fetch("data/users.json");
  return await svar.json();
}

// ---------- gem og hent i browseren ----------

// gemmer noget i browseren så det stadig er der næste gang
function gem(navn, data) {
  // browseren kan kun gemme tekst så vi laver data om til tekst
  localStorage.setItem(navn, JSON.stringify(data));
}

// henter det vi har gemt eller standard hvis der ikke er gemt noget
function hentGemt(navn, standard) {
  const tekst = localStorage.getItem(navn);
  if (tekst === null) {
    return standard;
  }
  // laver teksten om til data igen
  return JSON.parse(tekst);
}

// ---------- venner ----------

// finder de venner der skal med til et event
function findVennerTilEvent(venner, eventId) {
  // filter beholder kun dem der passer
  return venner.filter(ven => ven.events.includes(eventId));
}

// samler alle events en ven har i en liste
function findVensKalender(ven, alleEvents) {
  const vensEvents = alleEvents.filter(event => ven.events.includes(event.id));
  // concat sætter to lister sammen
  return vensEvents.concat(ven.egneEvents);
}

// ---------- datoer ----------

// giver de 7 datoer i ugen fra mandag til søndag
function findUge(dato) {
  const dag = new Date(dato);
  let ugedag = dag.getDay(); // mandag er 1 men søndag er 0
  if (ugedag === 0) {
    ugedag = 7;
  }
  dag.setDate(dag.getDate() - ugedag + 1); // gå tilbage til mandag

  const uge = [];
  // kører 7 gange en gang for hver dag
  for (let i = 0; i < 7; i++) {
    uge.push(lavDatoTekst(dag));
    dag.setDate(dag.getDate() + 1);
  }
  return uge;
}

// regner ud hvilket ugenummer det er
function findUgenummer(uge) {
  // torsdag bestemmer ugenummeret og den er nummer 3 fordi vi tæller fra 0
  const torsdag = new Date(uge[3]);
  const aar = uge[3].slice(0, 4);
  const nytaar = new Date(aar + "-01-01");
  const antalDage = (torsdag - nytaar) / (1000 * 60 * 60 * 24); // fra millisekunder til dage
  return Math.floor(antalDage / 7) + 1;
}

// laver en dato om til tekst fx 2026-12-07
function lavDatoTekst(dato) {
  // svensk dato ser ud ligesom i vores json filer
  return dato.toLocaleDateString("sv-SE");
}

// laver 2026-12-07 om til 7/12 så det er nemmere at læse
function visDato(datoTekst) {
  // split deler teksten op ved hver streg
  const dele = datoTekst.split("-");
  return Number(dele[2]) + "/" + Number(dele[1]);
}

// sorterer events så det tidligste kommer først
function sorterEfterTid(events) {
  events.sort((a, b) => (a.dato + a.start).localeCompare(b.dato + b.start));
}
