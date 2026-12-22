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
}
