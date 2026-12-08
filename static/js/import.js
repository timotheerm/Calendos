// =========================================================
// import.js – læser kalenderfiler (bruges af index.html)
// Ansvarlig: (skriv dit navn her)
// =========================================================

// ---------- .ics (Google, Apple og Outlook) ----------

// I en .ics-fil står hvert event mellem BEGIN:VEVENT og END:VEVENT
function laesIcs(tekst) {
  // Lange linjer er delt i to, og den næste linje starter med et mellemrum. Dem samler vi igen
  const linjer = tekst.replaceAll("\r", "").replaceAll("\n ", "").split("\n");

  let events = [];
  let event = null; // det event vi er i gang med at læse

  for (const linje of linjer) {
    if (linje === "BEGIN:VEVENT") {
      event = { titel: "", kategori: "andet", regel: "", aflyst: [] };
    } else if (event === null) {
      continue; // linjen hører ikke til et event
    } else if (linje.startsWith("SUMMARY") && event.titel === "") {
      event.titel = linje.slice(linje.indexOf(":") + 1).replaceAll("\\", "");
    } else if (linje.startsWith("DTSTART")) {
      const tid = laesIcsTid(linje);
      event.dato = tid.dato;
      event.start = tid.klokken;
    } else if (linje.startsWith("DTEND")) {
      const tid = laesIcsTid(linje);
      event.slutDato = tid.dato;
      event.slut = tid.klokken;
    } else if (linje.startsWith("RRULE")) {
      event.regel = linje.slice(linje.indexOf(":") + 1); // fx "FREQ=WEEKLY;BYDAY=MO"
    } else if (linje.startsWith("EXDATE")) {
      // Datoer hvor et gentaget event er aflyst
      const datoer = linje.slice(linje.lastIndexOf(":") + 1).split(",");
      for (const dato of datoer) {
        event.aflyst.push(laesIcsTid(dato).dato);
      }
    } else if (linje === "END:VEVENT") {
      // Slutter eventet en anden dag (eller varer hele dagen), stopper vi det ved midnat
      if (event.slutDato !== event.dato) {
        event.slut = "23:59";
      }
      if (event.regel.includes("FREQ=WEEKLY")) {
        events = events.concat(lavGentagelser(event));
      } else {
        events.push(event);
      }
      event = null;
    }
  }
  return events;
}

// Laver "DTSTART:20261208T140000" om til dato "2026-12-08" og klokken "14:00"
function laesIcsTid(linje) {
  const tekst = linje.slice(linje.lastIndexOf(":") + 1);
  const dato = tekst.slice(0, 4) + "-" + tekst.slice(4, 6) + "-" + tekst.slice(6, 8);

  if (tekst.length === 8) {
    return { dato: dato, klokken: "00:00" }; // kun en dato = hele dagen
  }

  const klokken = tekst.slice(9, 11) + ":" + tekst.slice(11, 13);

  // Z til sidst betyder UTC-tid, så den skal laves om til dansk tid
  if (tekst.endsWith("Z")) {
    const tid = new Date(dato + "T" + klokken + "Z");
    return { dato: lavDatoTekst(tid), klokken: tid.toTimeString().slice(0, 5) };
  }
  return { dato: dato, klokken: klokken };
}

// ---------- Events der gentages hver uge ----------

const ugekoder = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];

// Laver en kopi af eventet for hver gang, det gentages
function lavGentagelser(event) {
  let uge = findUge(event.dato);

  const ugerImellem = Number(findIRegel(event.regel, "INTERVAL")) || 1; // 2 = hver anden uge
  const maksAntal = Number(findIRegel(event.regel, "COUNT")) || Infinity;
  const ugedage = findIRegel(event.regel, "BYDAY") || ugekoder[uge.indexOf(event.dato)];
  const slutDato = findSlutDato(event.regel);

  const kopier = [];
  let antal = 0;
  const dag = new Date(event.dato);

  while (uge[0] <= slutDato) {
    for (let i = 0; i < 7; i++) {
      const rigtigUgedag = ugedage.includes(ugekoder[i]);
      const indenforPerioden = uge[i] >= event.dato && uge[i] <= slutDato;

      if (rigtigUgedag && indenforPerioden && antal < maksAntal) {
        antal++;
        if (!event.aflyst.includes(uge[i])) {
          kopier.push({
            titel: event.titel,
            kategori: event.kategori,
            dato: uge[i],
            start: event.start,
            slut: event.slut
          });
        }
      }
    }
    dag.setDate(dag.getDate() + 7 * ugerImellem); // gå videre til næste uge
    uge = findUge(dag);
  }
  return kopier;
}

// Finder fx "MO" i "FREQ=WEEKLY;BYDAY=MO", når navn er "BYDAY"
function findIRegel(regel, navn) {
  for (const del of regel.split(";")) {
    if (del.startsWith(navn + "=")) {
      return del.split("=")[1];
    }
  }
  return "";
}

// Vi stopper efter et halvt år, eller før hvis reglen har en slutdato (UNTIL)
function findSlutDato(regel) {
  const omEtHalvtAar = new Date();
  omEtHalvtAar.setMonth(omEtHalvtAar.getMonth() + 6);
  const senest = lavDatoTekst(omEtHalvtAar);

  const until = findIRegel(regel, "UNTIL");
  if (until !== "" && laesIcsTid(until).dato < senest) {
    return laesIcsTid(until).dato;
  }
  return senest;
}

// ---------- .csv (fx fra Excel) ----------

// Hver linje er ét event: titel;dato;start;slut
function laesCsv(tekst) {
  const linjer = tekst.replaceAll("\r", "").split("\n");
  const events = [];

  for (let i = 1; i < linjer.length; i++) { // linje 0 er overskrifterne
    const dele = linjer[i].split(";");
    if (dele.length === 4) {
      let dato = dele[1];
      if (dato.indexOf("-") === 2) {
        dato = dato.split("-").reverse().join("-"); // Excel skriver 08-12-2026
      }
      events.push({ titel: dele[0], dato: dato, start: dele[2], slut: dele[3], kategori: "andet" });
    }
  }
  return events;
}
