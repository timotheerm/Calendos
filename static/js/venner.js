// =========================================================
// venner.js – Venner (venner.html)
// Ansvarlig: (skriv dit navn her)
// =========================================================

let alleEvents = [];
let venner = [];
const mineEvents = hentGemt("mineEvents", []);
const mineInteresser = hentGemt("mineInteresser", []);

const soegefelt = document.querySelector("#soeg-ven");

// ---------- Vennelisten ----------

function visVenner() {
  const soegning = soegefelt.value.toLowerCase();
  const liste = document.querySelector("#venne-liste");
  liste.innerHTML = "";

  for (const ven of venner) {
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

// ---------- Den valgte ven ----------

function visVen(ven) {
  document.querySelector("#ven-navn").textContent = ven.navn;
  document.querySelector("#valgt-ven").textContent = ven.navn;

  visEvents("#ven-kalender", findVensKalender(ven, alleEvents));

  // Fælles = det som findes både hos mig og hos vennen
  const faellesEvents = mineEvents.filter(event => ven.events.includes(event.id));
  visEvents("#faelles-events", faellesEvents);

  const faellesInteresser = mineInteresser.filter(interesse => ven.interesser.includes(interesse));
  visInteresser(faellesInteresser);
}

function visEvents(listeId, events) {
  const liste = document.querySelector(listeId);
  liste.innerHTML = "";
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

function visInteresser(interesser) {
  const boks = document.querySelector("#faelles-interesser");
  boks.innerHTML = "";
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

// ---------- Start siden ----------

soegefelt.addEventListener("input", visVenner);

async function startSiden() {
  alleEvents = await hentEvents();
  venner = await hentVenner();
  visVenner();
  visVen(venner[0]); // vis den første ven fra start
}

startSiden();
