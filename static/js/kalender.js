// =========================================================
// kalender.js – Min kalender (index.html)
// Ansvarlig: (skriv dit navn her)
// =========================================================

const ugedage = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"];

let mineEvents = hentGemt("mineEvents", []);
let venner = [];
let valgtDato = new Date(); // vi viser den uge, som denne dato ligger i

// ---------- Vis ugen ----------

function visUge() {
  const uge = findUge(valgtDato);
  document.querySelector("#uge-titel").textContent = "Uge " + findUgenummer(uge);

  const overskrifter = document.querySelectorAll(".dag h3");
  const lister = document.querySelectorAll(".dag-events");
  sorterEfterTid(mineEvents);

  for (let i = 0; i < 7; i++) {
    overskrifter[i].textContent = ugedage[i] + " " + visDato(uge[i]);
    lister[i].innerHTML = ""; // tøm dagen, før vi fylder den igen

    for (const event of mineEvents) {
      if (event.dato === uge[i]) {
        lister[i].append(lavEvent(event));
      }
    }
  }
}

// Laver ét event til kalenderen med en slet-knap
function lavEvent(event) {
  const li = document.createElement("li");
  li.className = "event";
  li.textContent = event.start + " " + event.titel;

  // Gul farve, hvis en ven også skal med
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

// ---------- Tilføj og slet ----------

function tilfoejEvent(e) {
  e.preventDefault(); // siden skal ikke genindlæses

  const nytEvent = {
    id: Date.now(), // tiden lige nu, så hvert event får sit eget id
    titel: document.querySelector("#event-titel").value,
    dato: document.querySelector("#event-dato").value,
    start: document.querySelector("#event-start").value,
    slut: document.querySelector("#event-slut").value,
    kategori: document.querySelector("#event-kategori").value
  };

  if (nytEvent.slut <= nytEvent.start) {
    alert("Sluttidspunktet skal være efter starttidspunktet.");
    return;
  }

  mineEvents.push(nytEvent);
  gem("mineEvents", mineEvents);

  document.querySelector("#nyt-event-form").reset();
  valgtDato = new Date(nytEvent.dato); // hop til den uge, hvor eventet ligger
  visUge();
}

function sletEvent(id) {
  mineEvents = mineEvents.filter(event => event.id !== id); // behold alle andre
  gem("mineEvents", mineEvents);
  visUge();
}

// ---------- Importér en kalenderfil ----------

async function importerKalender() {
  const felt = document.querySelector("#import-fil");
  const fil = felt.files[0];
  if (!fil) {
    return; // der blev ikke valgt en fil
  }
  const tekst = await fil.text();

  let filensEvents = [];
  if (fil.name.toLowerCase().endsWith(".csv")) {
    filensEvents = laesCsv(tekst);
  } else {
    filensEvents = laesIcs(tekst);
  }

  let antalNye = 0;
  for (const event of filensEvents) {
    // Samme event får altid samme id, så det ikke kommer ind to gange
    event.id = event.titel + event.dato + event.start;
    if (!mineEvents.some(mit => mit.id === event.id)) {
      mineEvents.push(event);
      antalNye++;
    }
  }
  gem("mineEvents", mineEvents);
  visUge();

  let besked = antalNye + " nye events tilføjet (" + filensEvents.length + " fundet).";
  // Events med en regel her gentages fx hver måned eller hvert år. Det kan vi ikke endnu
  const antalAndre = filensEvents.filter(event => event.regel).length;
  if (antalAndre > 0) {
    besked += " " + antalAndre + " af dem gentages ikke ugentligt, så kun den første gang er med.";
  }
  document.querySelector("#import-tekst").textContent = besked;
  felt.value = ""; // så man kan vælge den samme fil igen
}

// ---------- Knapper ----------

function skiftUge(antalDage) {
  valgtDato.setDate(valgtDato.getDate() + antalDage);
  visUge();
}

document.querySelector("#forrige-uge").addEventListener("click", () => skiftUge(-7));
document.querySelector("#naeste-uge").addEventListener("click", () => skiftUge(7));
document.querySelector("#nyt-event-form").addEventListener("submit", tilfoejEvent);
document.querySelector("#import-fil").addEventListener("change", importerKalender);

// ---------- Start siden ----------

async function startSiden() {
  venner = await hentVenner();
  visUge();
}

startSiden();
