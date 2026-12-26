/* Gaibon Pins – kleine Helfer für alle Seiten.
   1) Alte Canva-Links (gaibon.de/#page-3 usw.) auf die neuen Seiten umleiten.
   2) Anfrageformulare: öffnen eine fertig ausgefüllte E-Mail oder WhatsApp-Nachricht.
      Es wird nichts an einen Server geschickt. */
{
  const MAIL = "servus.gaibon@gmail.com";
  const WHATSAPP = "4916095336707";

  // 1) Alte Canva-Hashes umleiten
  const alt = {"page-0":"index.html","page-1":"fuer-di.html","page-2":"fuer-vereine.html","page-3":"kontakt.html","page-4":"impressum.html","page-5":"versand.html","page-6":"widerruf.html","page-7":"anfrage.html"};
  const h = location.hash.slice(1);
  if (alt[h] && alt[h] !== "index.html") location.replace(alt[h]);

  // 2) Formulare
  for (const form of document.querySelectorAll("form[data-anfrage]")) {
    const fehler = form.querySelector(".fehler");
    const vorschau = form.querySelector(".vorschau");
    const text = () => {
      const zeilen = [];
      for (const el of form.querySelectorAll("[data-label]")) {
        const v = el.value.trim();
        if (v) zeilen.push(el.dataset.label + ": " + v);
      }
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
      const weg = e.submitter && e.submitter.value;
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
  const res = document.getElementById("reservierung");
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
    const auflage = document.querySelector('.pinkarte[href$="/product/' + zelle.dataset.weg + '"] .pin-auflage');
    const zahl = auflage && auflage.textContent.match(/^\d+/);
    if (zahl) zelle.textContent = zahl[0];
  }
}
