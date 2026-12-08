// =========================================================
// anbefalinger.js anbefalinger (anbefalinger.html)
// ansvarlig: (skriv dit navn her)
// =========================================================

// tomme lister som bliver fyldt når siden starter
let alleEvents = [];
let venner = [];
// henter det jeg har gemt før
let mineEvents = hentGemt("mineEvents", []);
let mineInteresser = hentGemt("mineInteresser", []);
let minBy = hentGemt("minBy", "kobenhavn");

// finder felterne på siden
const interesseFelter = document.querySelectorAll("#interesser input");
const byFelter = document.querySelectorAll("#by input");

// ---------- point ----------

// giver et event point så vi ved hvad der passer bedst til mig
function beregnPoint(event) {
  let point = 0;
  // 10 point hvis det passer til en interesse
  if (mineInteresser.includes(event.kategori)) {
    point = point + 10;
  }
  // 1 point for hver ven der skal med
  point = point + findVennerTilEvent(venner, event.id).length;
  return point;
}

// ---------- vis events ----------

// viser events fra min by med flest point først
function visAnbefalinger() {
  // beholder kun events fra min by
  const events = alleEvents.filter(event => event.by === minBy);
  events.sort((a, b) => beregnPoint(b) - beregnPoint(a)); // flest point først

  const liste = document.querySelector("#anbefalet-liste");
  // tømmer listen før vi fylder den igen
  liste.innerHTML = "";
  for (const event of events) {
    liste.append(lavKort(event));
  }
}

// laver et kort med et event og en knap
function lavKort(event) {
  const antalVenner = findVennerTilEvent(venner, event.id).length;
  // finder den rigtige tekst til antal venner
  let vennerTekst = "";
  if (antalVenner === 1) {
    vennerTekst = "1 ven skal også med";
  } else if (antalVenner > 1) {
    vennerTekst = antalVenner + " venner skal også med";
  }

  const kort = document.createElement("article");
  kort.className = "event-kort";
  // laver html til kortet og sætter vores data ind med ${}
  kort.innerHTML = `
    <span class="kategori">${event.kategori}</span>
    <h3>${event.titel}</h3>
    <p class="meta">${event.sted} · ${visDato(event.dato)} kl. ${event.start}</p>
    <p class="match">${vennerTekst}</p>
    <button class="knap">Tilføj til kalender</button>
  `;

  const knap = kort.querySelector("button");
  // slår knappen fra hvis eventet allerede er i kalenderen
  if (mineEvents.some(mit => mit.id === event.id)) {
    knap.textContent = "Tilføjet";
    knap.disabled = true;
  }
  knap.addEventListener("click", () => tilfoejTilKalender(event));

  return kort;
}

// lægger eventet ind i min kalender
function tilfoejTilKalender(event) {
  mineEvents.push(event);
  gem("mineEvents", mineEvents);
  visAnbefalinger();
}

// ---------- interesser og by ----------

for (const felt of interesseFelter) {
  felt.checked = mineInteresser.includes(felt.value); // sæt de gemte flueben
  felt.addEventListener("change", gemInteresser);
}

// når man vælger en ny by gemmer vi den og viser nye events
for (const felt of byFelter) {
  felt.checked = felt.value === minBy;
  felt.addEventListener("change", () => {
    minBy = felt.value;
    gem("minBy", minBy);
    visAnbefalinger();
  });
}

// gemmer de interesser der er sat flueben ved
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

// ---------- start siden ----------

// kører når siden åbner
async function startSiden() {
  alleEvents = await hentEvents();
  venner = await hentVenner();
  visAnbefalinger();
}

startSiden();
