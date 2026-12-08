// =========================================================
// grupper.js – Grupper (grupper.html)
// Ansvarlig: (skriv dit navn her)
// =========================================================

const tider = [10, 12, 14, 16, 18, 20]; // hvert tidsrum varer 2 timer

let alleEvents = [];
let venner = [];
const mineEvents = hentGemt("mineEvents", []);

const datoFelt = document.querySelector("#gruppe-dato");

// ---------- Medlemmer ----------

function visMedlemmer() {
  const boks = document.querySelector("#medlemmer");
  boks.innerHTML = "";
  for (const ven of venner) {
    boks.innerHTML += `<label class="tag"><input type="checkbox" value="${ven.id}"> ${ven.navn}</label>`;
  }
}

// ---------- Find fælles fritid ----------

function findTid() {
  const valgte = document.querySelectorAll("#medlemmer input:checked");
  if (valgte.length === 0 || datoFelt.value === "") {
    alert("Vælg mindst én ven og en dato.");
    return;
  }

  // Saml alles events i én liste. Jeg er selv altid med i gruppen.
  let gruppensEvents = mineEvents;
  for (const felt of valgte) {
    const ven = venner.find(ven => ven.id === felt.value);
    gruppensEvents = gruppensEvents.concat(findVensKalender(ven, alleEvents));
  }

  visTabel(gruppensEvents);
}

// Tiden er ledig, hvis ingen events i listen overlapper den
function erLedig(events, dato, start, slut) {
  for (const event of events) {
    if (event.dato === dato && event.start < slut && event.slut > start) {
      return false;
    }
  }
  return true;
}

// ---------- Vis tabellen ----------

function visTabel(events) {
  const uge = findUge(datoFelt.value);
  let raekker = "";

  for (const tid of tider) {
    const start = tid + ":00";
    const slut = (tid + 2) + ":00";

    raekker += `<tr><th>${tid}–${tid + 2}</th>`;
    for (const dato of uge) {
      if (erLedig(events, dato, start, slut)) {
        raekker += `<td class="ledig"></td>`;
      } else {
        raekker += `<td></td>`;
      }
    }
    raekker += `</tr>`;
  }
  document.querySelector("#ledig-tabel tbody").innerHTML = raekker;

  const gruppenavn = document.querySelector("#gruppe-navn").value || "Gruppen";
  document.querySelector("#gruppe-tekst").textContent =
    gruppenavn + " · uge " + findUgenummer(uge) + " (" + visDato(uge[0]) + " – " + visDato(uge[6]) + ")";
}

// ---------- Start siden ----------

document.querySelector("#find-tid").addEventListener("click", findTid);

async function startSiden() {
  datoFelt.value = lavDatoTekst(new Date()); // start med dags dato
  alleEvents = await hentEvents();
  venner = await hentVenner();
  visMedlemmer();
}

startSiden();
