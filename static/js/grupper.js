// =========================================================
// grupper.js grupper (grupper.html)
// ansvarlig: (skriv dit navn her)
// =========================================================

const tider = [10, 12, 14, 16, 18, 20]; // hvert tidsrum varer 2 timer

// tomme lister som bliver fyldt når siden starter
let alleEvents = [];
let venner = [];
// henter mine gemte events
const mineEvents = hentGemt("mineEvents", []);

const datoFelt = document.querySelector("#gruppe-dato");

// ---------- medlemmer ----------

// laver et felt til hver ven man kan vælge
function visMedlemmer() {
  const boks = document.querySelector("#medlemmer");
  boks.innerHTML = "";
  for (const ven of venner) {
    boks.innerHTML += `<label class="tag"><input type="checkbox" value="${ven.id}"> ${ven.navn}</label>`;
  }
}

// ---------- find fælles fritid ----------

// finder de tider hvor alle i gruppen har fri
function findTid() {
  const valgte = document.querySelectorAll("#medlemmer input:checked");
  // stopper hvis man mangler at vælge noget
  if (valgte.length === 0 || datoFelt.value === "") {
    alert("Vælg mindst én ven og en dato.");
    return;
  }

  // samler alles events i en liste og jeg er selv altid med
  let gruppensEvents = mineEvents;
  for (const felt of valgte) {
    const ven = venner.find(ven => ven.id === felt.value);
    gruppensEvents = gruppensEvents.concat(findVensKalender(ven, alleEvents));
  }

  visTabel(gruppensEvents);
}

// tjekker om ingen har noget på det tidspunkt
function erLedig(events, dato, start, slut) {
  for (const event of events) {
    // samme dag og tiderne rammer hinanden så er man optaget
    if (event.dato === dato && event.start < slut && event.slut > start) {
      return false;
    }
  }
  return true;
}

// ---------- vis tabellen ----------

// laver tabellen og gør de ledige tider grønne
function visTabel(events) {
  const uge = findUge(datoFelt.value);
  let raekker = "";

  // laver en række for hvert tidspunkt
  for (const tid of tider) {
    const start = tid + ":00";
    const slut = (tid + 2) + ":00";

    raekker += `<tr><th>${tid}–${tid + 2}</th>`;
    // laver et felt for hver dag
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

  // bruger navnet man skrev eller bare Gruppen
  const gruppenavn = document.querySelector("#gruppe-navn").value || "Gruppen";
  document.querySelector("#gruppe-tekst").textContent =
    gruppenavn + " · uge " + findUgenummer(uge) + " (" + visDato(uge[0]) + " – " + visDato(uge[6]) + ")";
}

// ---------- start siden ----------

// kører findTid når man trykker på knappen
document.querySelector("#find-tid").addEventListener("click", findTid);

// kører når siden åbner
async function startSiden() {
  datoFelt.value = lavDatoTekst(new Date()); // start med dags dato
  alleEvents = await hentEvents();
  venner = await hentVenner();
  visMedlemmer();
}

startSiden();
