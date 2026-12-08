// =========================================================
// anbefalinger.js – Anbefalinger (anbefalinger.html)
// Ansvarlig: (skriv dit navn her)
// =========================================================

let alleEvents = [];
let venner = [];
let mineEvents = hentGemt("mineEvents", []);
let mineInteresser = hentGemt("mineInteresser", []);
let minBy = hentGemt("minBy", "kobenhavn");

const interesseFelter = document.querySelectorAll("#interesser input");
const byFelter = document.querySelectorAll("#by input");

// ---------- Point ----------

// 10 point hvis eventet passer til en interesse, og 1 point for hver ven der skal med
function beregnPoint(event) {
  let point = 0;
  if (mineInteresser.includes(event.kategori)) {
    point = point + 10;
  }
  point = point + findVennerTilEvent(venner, event.id).length;
  return point;
}

// ---------- Vis events ----------

function visAnbefalinger() {
  const events = alleEvents.filter(event => event.by === minBy);
  events.sort((a, b) => beregnPoint(b) - beregnPoint(a)); // flest point først

  const liste = document.querySelector("#anbefalet-liste");
  liste.innerHTML = "";
  for (const event of events) {
    liste.append(lavKort(event));
  }
}

function lavKort(event) {
  const antalVenner = findVennerTilEvent(venner, event.id).length;
  let vennerTekst = "";
  if (antalVenner === 1) {
    vennerTekst = "1 ven skal også med";
  } else if (antalVenner > 1) {
    vennerTekst = antalVenner + " venner skal også med";
  }

  const kort = document.createElement("article");
  kort.className = "event-kort";
  kort.innerHTML = `
    <span class="kategori">${event.kategori}</span>
    <h3>${event.titel}</h3>
    <p class="meta">${event.sted} · ${visDato(event.dato)} kl. ${event.start}</p>
    <p class="match">${vennerTekst}</p>
    <button class="knap">Tilføj til kalender</button>
  `;

  const knap = kort.querySelector("button");
  if (mineEvents.some(mit => mit.id === event.id)) {
    knap.textContent = "Tilføjet";
    knap.disabled = true;
  }
  knap.addEventListener("click", () => tilfoejTilKalender(event));

  return kort;
}

function tilfoejTilKalender(event) {
  mineEvents.push(event);
  gem("mineEvents", mineEvents);
  visAnbefalinger();
}

// ---------- Interesser og by ----------

for (const felt of interesseFelter) {
  felt.checked = mineInteresser.includes(felt.value); // sæt de gemte flueben
  felt.addEventListener("change", gemInteresser);
}

for (const felt of byFelter) {
  felt.checked = felt.value === minBy;
  felt.addEventListener("change", () => {
    minBy = felt.value;
    gem("minBy", minBy);
    visAnbefalinger();
  });
}

function gemInteresser() {
  mineInteresser = [];
  for (const felt of interesseFelter) {
    if (felt.checked) {
      mineInteresser.push(felt.value);
    }
  }
  gem("mineInteresser", mineInteresser);
  visAnbefalinger();
}

// ---------- Start siden ----------

async function startSiden() {
  alleEvents = await hentEvents();
  venner = await hentVenner();
  visAnbefalinger();
}

startSiden();
