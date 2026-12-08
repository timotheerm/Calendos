// =========================================================
// venner.js venner (venner.html)
// ansvarlig: (skriv dit navn her)
// =========================================================

// tomme lister som bliver fyldt når siden starter
let alleEvents = [];
let venner = [];
// henter det jeg har gemt før
const mineEvents = hentGemt("mineEvents", []);
const mineInteresser = hentGemt("mineInteresser", []);

const soegefelt = document.querySelector("#soeg-ven");

// ---------- vennelisten ----------

// viser listen med venner og passer den til søgningen
function visVenner() {
  // laver alt til små bogstaver så søgningen er nemmere
  const soegning = soegefelt.value.toLowerCase();
  const liste = document.querySelector("#venne-liste");
  liste.innerHTML = "";

  for (const ven of venner) {
    // viser kun venner der passer til søgningen
    if (ven.navn.toLowerCase().includes(soegning)) {
      const li = document.createElement("li");
      li.className = "person";
      li.innerHTML = `
        <span class="avatar">${ven.navn[0]}</span>
        <span class="navn">${ven.navn}</span>
        <button class="knap knap-lys">Vis kalender</button>
      `;
      li.querySelector("button").addEventListener("click", () => visVen(ven));
      liste.append(li);
    }
  }
}

// ---------- den valgte ven ----------

// viser en vens kalender og det vi har til fælles
function visVen(ven) {
  document.querySelector("#ven-navn").textContent = ven.navn;
  document.querySelector("#valgt-ven").textContent = ven.navn;

  visEvents("#ven-kalender", findVensKalender(ven, alleEvents));

  // fælles er det vi begge to har
  const faellesEvents = mineEvents.filter(event => ven.events.includes(event.id));
  visEvents("#faelles-events", faellesEvents);

  const faellesInteresser = mineInteresser.filter(interesse => ven.interesser.includes(interesse));
  visInteresser(faellesInteresser);
}

// skriver events ind i en liste på siden
function visEvents(listeId, events) {
  const liste = document.querySelector(listeId);
  liste.innerHTML = "";
  // hvis listen er tom skriver vi det
  if (events.length === 0) {
    liste.textContent = "Ingen endnu";
  }

  sorterEfterTid(events);
  for (const event of events) {
    const li = document.createElement("li");
    li.textContent = visDato(event.dato) + " kl. " + event.start + " · " + event.titel;
    liste.append(li);
  }
}

// viser de interesser vi har til fælles
function visInteresser(interesser) {
  const boks = document.querySelector("#faelles-interesser");
  boks.innerHTML = "";
  // hvis der ikke er nogen skriver vi det
  if (interesser.length === 0) {
    boks.textContent = "Ingen endnu";
  }

  for (const interesse of interesser) {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = interesse;
    boks.append(tag);
  }
}

// ---------- start siden ----------

// viser listen igen hver gang man skriver i søgefeltet
soegefelt.addEventListener("input", visVenner);

// kører når siden åbner
async function startSiden() {
  alleEvents = await hentEvents();
  venner = await hentVenner();
  visVenner();
  visVen(venner[0]); // vis den første ven fra start
}

startSiden();
