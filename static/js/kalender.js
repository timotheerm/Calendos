// =========================================================
// kalender.js min kalender (index.html)
// ansvarlig: (skriv dit navn her)
// =========================================================

const ugedage = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"];

// henter mine gemte events eller en tom liste
let mineEvents = hentGemt("mineEvents", []);
let venner = [];
let valgtDato = new Date(); // vi viser den uge som denne dato ligger i

// ---------- vis ugen ----------

// viser hele ugen med alle mine events
function visUge() {
  const uge = findUge(valgtDato);
  document.querySelector("#uge-titel").textContent = "Uge " + findUgenummer(uge);

  // finder de 7 dage på siden
  const overskrifter = document.querySelectorAll(".dag h3");
  const lister = document.querySelectorAll(".dag-events");
  sorterEfterTid(mineEvents);

  // går igennem alle 7 dage
  for (let i = 0; i < 7; i++) {
    overskrifter[i].textContent = ugedage[i] + " " + visDato(uge[i]);
    lister[i].innerHTML = ""; // tøm dagen før vi fylder den igen

    // finder de events der er på den dag
    for (const event of mineEvents) {
      if (event.dato === uge[i]) {
        lister[i].append(lavEvent(event));
      }
    }
  }
}

// laver en boks med et event og en slet knap
function lavEvent(event) {
  // laver et nyt element til siden
  const li = document.createElement("li");
  li.className = "event";
  li.textContent = event.start + " " + event.titel;

  // gul farve hvis en ven også skal med
  if (findVennerTilEvent(venner, event.id).length > 0) {
    li.classList.add("event-faelles");
  }

  const sletKnap = document.createElement("button");
  sletKnap.className = "slet";
  sletKnap.textContent = "Slet";
  sletKnap.addEventListener("click", () => sletEvent(event.id));
  li.append(sletKnap);

  return li;
}

// ---------- tilføj og slet ----------

// laver et nyt event ud fra formularen og gemmer det
function tilfoejEvent(e) {
  e.preventDefault(); // siden skal ikke genindlæses

  // samler det man har skrevet i et event
  const nytEvent = {
    id: Date.now(), // bruger tiden lige nu så hvert event får sit eget id
    titel: document.querySelector("#event-titel").value,
    dato: document.querySelector("#event-dato").value,
    start: document.querySelector("#event-start").value,
    slut: document.querySelector("#event-slut").value,
    kategori: document.querySelector("#event-kategori").value
  };

  // stopper hvis slut er før start
  if (nytEvent.slut <= nytEvent.start) {
    alert("Sluttidspunktet skal være efter starttidspunktet.");
    return;
  }

  mineEvents.push(nytEvent);
  gem("mineEvents", mineEvents);

  document.querySelector("#nyt-event-form").reset();
  valgtDato = new Date(nytEvent.dato); // hop til den uge hvor eventet ligger
  visUge();
}

// sletter et event og viser ugen igen
function sletEvent(id) {
  mineEvents = mineEvents.filter(event => event.id !== id); // behold alle andre
  gem("mineEvents", mineEvents);
  visUge();
}

// ---------- importér en kalenderfil ----------

// læser en kalenderfil og lægger dens events ind i min kalender
async function importerKalender() {
  const felt = document.querySelector("#import-fil");
  const fil = felt.files[0];
  if (!fil) {
    return; // der blev ikke valgt en fil
  }
  // læser al teksten i filen
  const tekst = await fil.text();

  let filensEvents = [];
  // vælger hvordan filen skal læses
  if (fil.name.toLowerCase().endsWith(".csv")) {
    filensEvents = laesCsv(tekst);
  } else {
    filensEvents = laesIcs(tekst);
  }

  // tæller hvor mange nye events vi får
  let antalNye = 0;
  for (const event of filensEvents) {
    // samme event får samme id så det ikke kommer ind to gange
    event.id = event.titel + event.dato + event.start;
    if (!mineEvents.some(mit => mit.id === event.id)) {
      mineEvents.push(event);
      antalNye++;
    }
  }
  gem("mineEvents", mineEvents);
  visUge();

  // skriver hvor mange events der kom ind
  let besked = antalNye + " nye events tilføjet (" + filensEvents.length + " fundet).";
  // events der gentages hver måned eller år kan vi ikke endnu
  const antalAndre = filensEvents.filter(event => event.regel).length;
  if (antalAndre > 0) {
    besked += " " + antalAndre + " af dem gentages ikke ugentligt, så kun den første gang er med.";
  }
  document.querySelector("#import-tekst").textContent = besked;
  felt.value = ""; // så man kan vælge den samme fil igen
}

// ---------- knapper ----------

// går en uge frem eller tilbage
function skiftUge(antalDage) {
  valgtDato.setDate(valgtDato.getDate() + antalDage);
  visUge();
}

// siger hvad der skal ske når man trykker
document.querySelector("#forrige-uge").addEventListener("click", () => skiftUge(-7));
document.querySelector("#naeste-uge").addEventListener("click", () => skiftUge(7));
document.querySelector("#nyt-event-form").addEventListener("submit", tilfoejEvent);
document.querySelector("#import-fil").addEventListener("change", importerKalender);

// ---------- start siden ----------

// kører når siden åbner
async function startSiden() {
  venner = await hentVenner();
  visUge();
}

startSiden();
