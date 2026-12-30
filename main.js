/* Gaibon Pins – kleine Helfer für alle Seiten.
   1) Alte Canva-Links (gaibon.de/#page-3 usw.) auf die neuen Seiten umleiten.
   2) Anfrageformulare: öffnen eine fertig ausgefüllte E-Mail oder WhatsApp-Nachricht.
      Dabei wird nichts an einen Server geschickt. Ausnahmen: die Vereinsanfrage mit
      Bildern (2a) und die Reservierung (3). */
{
  const MAIL = "servus.gaibon@gmail.com";
  const WHATSAPP = "4916095336707";

  // 1) Alte Canva-Hashes umleiten
  //    Angehängte Angaben wie ?utm_source=… bleiben dabei erhalten.
  const alt = {"page-1":"fuer-di","page-2":"fuer-vereine","page-3":"kontakt","page-4":"impressum","page-5":"versand","page-6":"widerruf","page-7":"fuer-vereine#anfrage"};
  const h = location.hash.slice(1);
  if (alt[h]) {
    const [seite, anker] = alt[h].split("#");
    location.replace(seite + location.search + (anker ? "#" + anker : ""));
  }

  // Herkunft aus einer Anzeige: steht nur in der aufgerufenen Adresse (utm_source/utm_medium),
  // wird nirgends gespeichert und beim Absenden als lesbare Zeile mitgeschickt.
  const utm = new URLSearchParams(location.search);
  const herkunft = { "google/cpc": "Google-Anzeige", "meta/paid": "Meta-Anzeige" }[utm.get("utm_source") + "/" + utm.get("utm_medium")] || "";
  // Wer über Google kommt, bekommt beim WhatsApp-Knopf einen eigenen Kurzlink (eigene Zählung, eigener Text)
  if (herkunft === "Google-Anzeige") {
    for (const a of document.querySelectorAll('a[href="https://dere.gaibon.de/web-wa-vereine"]')) a.href = "https://dere.gaibon.de/web-wa-google";
  }

  // 2a) Vereinsanfrage mit Bildern: geht an unser Google-Skript (Adresse in data-direkt),
  //     das Bilder in Drive ablegt, das Sheet füllt und uns eine Mail schickt.
  const MB = 1024 * 1024;
  const DATEIARTEN = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
  const dateiFehler = (dateien) => {
    if (dateien.length > 3) return "Bitte höchstens 3 Dateien auswählen.";
    for (const d of dateien) {
      if (!DATEIARTEN.includes(d.type)) return "„" + d.name + "“ geht leider nicht. Bitte JPG, PNG, WebP oder PDF nehmen.";
      if (d.size > 10 * MB) return "„" + d.name + "“ ist größer als 10 MB.";
    }
    if (dateien.reduce((summe, d) => summe + d.size, 0) > 20 * MB) return "Zusammen dürfen die Dateien höchstens 20 MB haben.";
    return "";
  };
  const alsBase64 = (datei) => new Promise((ok, nein) => {
    const leser = new FileReader();
    leser.onload = () => ok(leser.result.slice(leser.result.indexOf(",") + 1));
    leser.onerror = () => nein(leser.error);
    leser.readAsDataURL(datei);
  });
  const GRUENDE = {
    angaben: "Bitte prüf noch mal, ob alles ausgefüllt ist.",
    email: "Die E-Mail-Adresse sieht noch nicht ganz richtig aus.",
    datei: "Eine der Dateien konnten wir nicht annehmen. Bitte JPG, PNG, WebP oder PDF nehmen.",
    voll: "Gerade kommen sehr viele Anfragen an. Bitte schick sie uns unten per E-Mail oder WhatsApp."
  };
  const direktSenden = async (form, fehler) => {
    const knopf = form.querySelector("[value=direkt]");
    if (knopf.disabled) return;
    const mail = document.getElementById("a-email");
    const wahl = document.getElementById("a-dateien");
    const freigabe = document.getElementById("a-freigabe");
    const dateien = [...wahl.files];
    const problem = dateiFehler(dateien);
    const stopp = (text, el) => { fehler.textContent = text; el.focus(); };
    if (!mail.value.trim()) return stopp("Bitte noch „E-Mail“ ausfüllen, damit wir antworten können.", mail);
    if (problem) return stopp(problem, wahl);
    if (!freigabe.checked) return stopp("Bitte noch bestätigen, dass ihr das Motiv verwenden dürft.", freigabe);
    fehler.textContent = "";
    knopf.disabled = true;
    knopf.textContent = dateien.length ? "Wird hochgeladen …" : "Wird gesendet …";
    try {
      const daten = { freigabe: true, website: document.getElementById("a-website").value, dateien: [] };
      for (const el of form.querySelectorAll("[data-label]")) daten[el.id.slice(2)] = el.value.trim();
      if (herkunft) daten.anlass = (daten.anlass + "\n\nGefunden über: " + herkunft).trim();
      for (const d of dateien) daten.dateien.push({ name: d.name, inhalt: await alsBase64(d) });
      // Ohne Content-Type-Angabe bleibt es eine einfache Anfrage, die das Google-Skript annimmt
      const res = await fetch(form.dataset.direkt, { method: "POST", body: JSON.stringify(daten) });
      const erg = await res.json();
      if (erg.ok) {
        const danke = form.parentElement.querySelector(".danke");
        danke.querySelector(".mitdatei").textContent = dateien.length ? ", samt " + (dateien.length === 1 ? "Datei" : dateien.length + " Dateien") : "";
        form.reset();
        form.hidden = true;
        danke.hidden = false;
        danke.focus();
        danke.scrollIntoView({ block: "center" });
      } else {
        fehler.textContent = GRUENDE[erg.grund] || "Das hat nicht geklappt. Bitte schick uns die Anfrage unten per E-Mail oder WhatsApp.";
      }
    } catch (err) {
      fehler.textContent = "Das hat nicht geklappt. Bitte prüf deine Internetverbindung oder nimm unten E-Mail oder WhatsApp.";
    }
    knopf.disabled = false;
    knopf.textContent = "Anfrage absenden";
  };
  const dateiwahl = document.getElementById("a-dateien");
  if (dateiwahl) dateiwahl.addEventListener("change", () => {
    const liste = dateiwahl.closest(".datei").querySelector(".dateiliste");
    liste.replaceChildren(...[...dateiwahl.files].map((d) => {
      const li = document.createElement("li");
      if (d.type.startsWith("image/")) {
        const bild = new Image();
        bild.alt = "";
        bild.onload = () => URL.revokeObjectURL(bild.src);
        bild.src = URL.createObjectURL(d);
        li.append(bild);
      }
      const text = document.createElement("span");
      text.textContent = d.name + " (" + Math.max(0.1, d.size / MB).toLocaleString("de-DE", { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + " MB)";
      li.append(text);
      return li;
    }));
    dateiwahl.closest("form").querySelector(".fehler").textContent = dateiFehler([...dateiwahl.files]);
  });

  // 2b) Formulare
  for (const form of document.querySelectorAll("form[data-anfrage]")) {
    const fehler = form.querySelector(".fehler");
    const vorschau = form.querySelector(".vorschau");
    const text = () => {
      const zeilen = [];
      for (const el of form.querySelectorAll("[data-label]")) {
        const v = el.value.trim();
        if (v) zeilen.push(el.dataset.label + ": " + v);
      }
      if (herkunft) zeilen.push("Gefunden über: " + herkunft);
      return "Servus Gaibon,\n\n" + form.dataset.anfrage + "\n\n" + zeilen.join("\n") +
        (form.dataset.zusatz ? "\n\n" + form.dataset.zusatz : "") + "\n\nVielen Dank!";
    };
    const pruefen = () => {
      for (const el of form.querySelectorAll("[required]")) {
        if (!el.value.trim()) {
          fehler.textContent = "Bitte noch „" + el.dataset.label + "“ ausfüllen.";
          el.focus();
          return false;
        }
      }
      const mail = form.querySelector("input[type=email]");
      if (mail && mail.value && !mail.checkValidity()) {
        fehler.textContent = "Die E-Mail-Adresse sieht noch nicht ganz richtig aus.";
        mail.focus();
        return false;
      }
      fehler.textContent = "";
      return true;
    };
    const zeigen = (t) => {
      if (!vorschau) return;
      vorschau.hidden = false;
      vorschau.querySelector("pre").textContent = t;
    };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!pruefen()) return;
      const t = text();
      const weg = e.submitter ? e.submitter.value : form.hasAttribute("data-direkt") ? "direkt" : "mail";
      if (weg === "direkt") return direktSenden(form, fehler);
      zeigen(t);
      if (weg === "whatsapp") {
        location.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(t);
      } else {
        location.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent(form.dataset.betreff || "Anfrage zu Pins") + "&body=" + encodeURIComponent(t);
      }
    });
    const kopieren = vorschau && vorschau.querySelector("button");
    if (kopieren) kopieren.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(vorschau.querySelector("pre").textContent);
        kopieren.textContent = "Kopiert ✓";
      } catch (err) {
        kopieren.textContent = "Bitte Text markieren und kopieren";
      }
    });
  }

  // 3) Reservierung (Für di): schickt die Auswahl beim Absenden an das Google-Formular,
  //    die Antworten landen im Reservierungssheet. Pins oder Fragen im Google-Formular
  //    geändert? Dann die entry-Nummern und Werte in fuer-di.html nachziehen.
  const res = document.querySelector("form#reservierung");
  if (res) {
    const box = res.closest(".reserv");
    const auf = box.querySelector(".auf");
    const danke = box.querySelector(".danke");
    const fehler = res.querySelector(".fehler");
    const senden = res.querySelector("[type=submit]");
    const gewaehlt = () => [...res.querySelectorAll(".wahl input:checked")].map((el) => el.parentElement.textContent.trim());
    const zaehlen = () => {
      const n = gewaehlt().length;
      res.querySelector(".anzahl").textContent = n === 0 ? "Noch kein Pin ausgewählt" : n === 1 ? "1 Pin ausgewählt" : n + " Pins ausgewählt";
    };
    const oeffnen = () => {
      res.hidden = false;
      danke.hidden = true;
      auf.hidden = true;
      auf.querySelector("button").setAttribute("aria-expanded", "true");
      res.scrollIntoView({ block: "start" });
    };
    const melden = (text, el) => {
      fehler.textContent = text;
      if (el) el.focus();
    };
    auf.addEventListener("click", oeffnen);
    box.querySelector(".collage").addEventListener("click", (e) => {
      const knopf = e.target.closest("button");
      if (!knopf) return;
      if (knopf.dataset.pin) document.getElementById("pin-" + knopf.dataset.pin).checked = true;
      zaehlen();
      oeffnen();
    });
    res.addEventListener("change", zaehlen);
    res.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (senden.disabled) return;
      const pins = gewaehlt();
      const insta = document.getElementById("r-insta");
      const mail = document.getElementById("r-mail");
      const ok = document.getElementById("r-ok");
      if (!pins.length) return melden("Bitte such dir oben mindestens einen Pin aus.", res.querySelector(".wahl input"));
      if (!insta.value.trim()) return melden("Bitte noch deinen Instagram-Namen eintragen.", insta);
      if (!mail.value.trim() || !mail.checkValidity()) return melden("Bitte eine gültige E-Mail-Adresse eintragen.", mail);
      if (!ok.checked) return melden("Bitte noch zustimmen, sonst dürfen wir uns nicht bei dir melden.", ok);
      melden("");
      senden.disabled = true;
      senden.textContent = "Wird gesendet …";
      try {
        // no-cors: Google verrät uns das Ergebnis nicht, nur Netzwerkfehler landen im catch
        await fetch(res.action, { method: "POST", mode: "no-cors", body: new URLSearchParams(new FormData(res)) });
        danke.querySelector(".gewaehlt").textContent = pins.join(", ");
        res.reset();
        zaehlen();
        res.hidden = true;
        auf.hidden = false;
        auf.querySelector("button").setAttribute("aria-expanded", "false");
        danke.hidden = false;
        danke.focus();
      } catch (err) {
        melden("Das hat nicht geklappt. Bitte prüf deine Internetverbindung oder nimm das Formular bei Google.");
      }
      senden.disabled = false;
      senden.textContent = "Unverbindlich reservieren";
    });
  }

  // Auflagen-Tabelle: „Schon weg“ kommt aus den Pin-Karten, damit nur dort gepflegt werden muss
  for (const zelle of document.querySelectorAll("[data-weg]")) {
    const auflage = document.querySelector('.pinkarte[data-produkt="' + zelle.dataset.weg + '"] .pin-auflage');
    const zahl = auflage && auflage.textContent.match(/^\d+/);
    if (zahl) zelle.textContent = zahl[0];
  }
}
