// =========================================================
// import.js læser kalenderfiler (bruges af index.html)
// ansvarlig: (skriv dit navn her)
// =========================================================

// ---------- .ics ----------

// læser en ics fil og laver den om til events
function laesIcs(tekst) {
  // lange linjer er delt i to så dem samler vi igen
  const linjer = tekst.replaceAll("\r", "").replaceAll("\n ", "").split("\n");

  let events = [];
  let event = null; // det event vi er i gang med at læse

  // går igennem filen en linje ad gangen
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
      event.regel = linje.slice(linje.indexOf(":") + 1); // fx FREQ=WEEKLY;BYDAY=MO som er hver mandag
    } else if (linje.startsWith("EXDATE")) {
      // de datoer hvor eventet er aflyst
      const datoer = linje.slice(linje.lastIndexOf(":") + 1).split(",");
      for (const dato of datoer) {
        event.aflyst.push(laesIcsTid(dato).dato);
      }
    } else if (linje === "END:VEVENT") {
      // hvis det slutter en anden dag stopper vi det ved midnat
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

// laver tiden i filen om til en dato og et klokkeslæt
function laesIcsTid(linje) {
  const tekst = linje.slice(linje.lastIndexOf(":") + 1);
  const dato = tekst.slice(0, 4) + "-" + tekst.slice(4, 6) + "-" + tekst.slice(6, 8);

  if (tekst.length === 8) {
    return { dato: dato, klokken: "00:00" }; // kun en dato betyder hele dagen
  }

  const klokken = tekst.slice(9, 11) + ":" + tekst.slice(11, 13);

  // Z betyder at det ikke er dansk tid så vi laver den om
  if (tekst.endsWith("Z")) {
    const tid = new Date(dato + "T" + klokken + "Z");
    return { dato: lavDatoTekst(tid), klokken: tid.toTimeString().slice(0, 5) };
  }
  return { dato: dato, klokken: klokken };
}

// ---------- events der gentages hver uge ----------

// ugedagene hedder sådan her i ics filer
const ugekoder = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];

// laver en kopi af eventet for hver gang det gentages
function lavGentagelser(event) {
  let uge = findUge(event.dato);

  const ugerImellem = Number(findIRegel(event.regel, "INTERVAL")) || 1; // 2 betyder hver anden uge
  const maksAntal = Number(findIRegel(event.regel, "COUNT")) || Infinity;
  const ugedage = findIRegel(event.regel, "BYDAY") || ugekoder[uge.indexOf(event.dato)];
  const slutDato = findSlutDato(event.regel);

  // her samler vi alle kopierne
  const kopier = [];
  let antal = 0;
  const dag = new Date(event.dato);

  // bliver ved uge for uge indtil slutdatoen
  while (uge[0] <= slutDato) {
    for (let i = 0; i < 7; i++) {
      const rigtigUgedag = ugedage.includes(ugekoder[i]);
      const indenforPerioden = uge[i] >= event.dato && uge[i] <= slutDato;

      if (rigtigUgedag && indenforPerioden && antal < maksAntal) {
        antal++;
        // springer over hvis den dag er aflyst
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

// finder en del af reglen fx hvilke ugedage
function findIRegel(regel, navn) {
  // deler reglen op og kigger på en del ad gangen
  for (const del of regel.split(";")) {
    if (del.startsWith(navn + "=")) {
      return del.split("=")[1];
    }
  }
  return "";
}

// finder ud af hvornår gentagelserne skal stoppe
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

// ---------- .csv ----------

// læser en csv fil hvor hver linje er et event
function laesCsv(tekst) {
  const linjer = tekst.replaceAll("\r", "").split("\n");
  const events = [];

  for (let i = 1; i < linjer.length; i++) { // vi starter på 1 fordi linje 0 er overskrifter
    // deler linjen op ved hvert semikolon
    const dele = linjer[i].split(";");
    if (dele.length === 4) {
      let dato = dele[1];
      if (dato.indexOf("-") === 2) {
        dato = dato.split("-").reverse().join("-"); // excel skriver datoen omvendt så vi vender den
      }
      events.push({ titel: dele[0], dato: dato, start: dele[2], slut: dele[3], kategori: "andet" });
    }
  }
  return events;
}
