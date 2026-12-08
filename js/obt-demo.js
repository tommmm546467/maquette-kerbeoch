/* Kerbeoc'h V1 : données de démonstration pour le panneau de réservation OBT.
 *
 * Le panneau est le vrai script de l'application (obt-gestion.com/blocks/obt-booking.js), le même que sur un site
 * livré. Kerbeoc'h n'a pas de compte dans l'application : ce fichier répond à sa place, dans le navigateur,
 * pour une adresse factice (DEMO_API). Rien n'est lu dans l'application, rien n'y est écrit ; la demande finale
 * n'est envoyée nulle part.
 *
 * Ce qu'on loue : trois gîtes indépendants (l'Étable pour 2, l'Écurie pour 4, la Fusée pour 6). Aucun ne contient
 * l'autre ; on peut en louer deux pour un groupe plus grand.
 *
 * Prix : ceux du site de l'hôte (relevés le 08/12/2026), pris au bas de chaque fourchette.
 *  - Étable : nuit 50 € (basse), 55 € (moyenne) ; semaine 320 €, 350 €, 550 € (haute) ;
 *  - Écurie : nuit 60 €, 70 € ; semaine 400 €, 450 €, 680 € (haute : son site écrit « 750 € à 680 € », fourchette à l'envers) ;
 *  - Fusée  : nuit 75 €, 90 € ; semaine 480 €, 550 €, 820 € (haute).
 *  Une semaine coûte exactement son prix ; les nuits au-delà d'une semaine entière et les séjours courts se paient à la nuit.
 * Forfaits ménage d'exemple : 85 € (Étable), 100 € (Écurie), 135 € (Fusée), repris de son site. Le site et l'office de tourisme
 * donnent des montants différents : à confirmer avec l'hôte.
 * HYPOTHÈSE DE DÉMONSTRATION : les dates des trois saisons (aucune date nulle part). Haute saison : juillet et août ; moyenne :
 * avril à juin et septembre à octobre ; basse : le reste de l'année. À remplacer par les vraies dates.
 */
(function () {
  "use strict";
  var DEMO_API = "https://demo-kerbeoch.obt.invalid";
  var DEMO_ENVOI = "https://demo-kerbeoch.obt.invalid/envoi";

  var JOUR = 86400000;
  var iso = function (d) { return d.toISOString().slice(0, 10); };
  var date = function (s) { return new Date(s + "T00:00:00Z"); };
  var auj = new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));
  var an = auj.getUTCFullYear();
  var plus = function (n) { return iso(new Date(auj.getTime() + n * JOUR)); };

  function periode(s) {
    var md = s.slice(5);
    if (md >= "07-01" && md < "09-01") return "haute";
    if ((md >= "04-01" && md < "07-01") || (md >= "09-01" && md < "11-01")) return "moyenne";
    return "base";
  }

  var IMG = "assets/img/";
  var LOGEMENTS = [
    { id: "etable", name: "L'Étable", kind: "gite", capacity: 2, minNights: 4, contains: [], image: IMG + "etable-facade-parasol.jpg", menage: 8500,
      tarifs: { base: { nuit: 5000, semaine: 32000 }, moyenne: { nuit: 5500, semaine: 35000 }, haute: { nuit: 7857, semaine: 55000 } },
      note: "2 personnes, 59 m² : une chambre, un séjour avec cuisine ouverte, une terrasse privative plein ouest" },
    { id: "ecurie", name: "L'Écurie", kind: "gite", capacity: 4, minNights: 4, contains: [], image: IMG + "ecurie-facade.jpg", menage: 10000,
      tarifs: { base: { nuit: 6000, semaine: 40000 }, moyenne: { nuit: 7000, semaine: 45000 }, haute: { nuit: 9714, semaine: 68000 } },
      note: "4 personnes, 70 m² : deux chambres, un séjour avec cheminée, une terrasse privative plein ouest" },
    { id: "fusee", name: "La Fusée", kind: "gite", capacity: 6, minNights: 4, contains: [], image: IMG + "fusee-facade.jpg", menage: 13500,
      tarifs: { base: { nuit: 7500, semaine: 48000 }, moyenne: { nuit: 9000, semaine: 55000 }, haute: { nuit: 11714, semaine: 82000 } },
      note: "6 personnes, 95 m² : trois chambres dont une au rez-de-chaussée, un séjour avec cheminée, une terrasse plein sud" },
  ];
  var byId = function (id) { return LOGEMENTS.filter(function (l) { return l.id === id; })[0]; };

  // Dates prises : un exemple (le calendrier de François les remplacera à la mise en service)
  var PRIS = { etable: [{ start: plus(12), end: plus(16) }], ecurie: [{ start: plus(20), end: plus(27) }], fusee: [{ start: plus(16), end: plus(23) }] };
  [an, an + 1].forEach(function (a) {
    PRIS.fusee.push({ start: a + "-08-01", end: a + "-08-15" });
    PRIS.ecurie.push({ start: a + "-07-18", end: a + "-07-25" });
  });
  var occupe = function (id) { return PRIS[id]; };

  var OPTIONS = [
    { id: "lit-bebe", name: "Lit pour enfant", priceCents: 0, unit: "sejour", logementIds: [], mandatory: false },
    { id: "chaise-haute", name: "Chaise haute", priceCents: 0, unit: "sejour", logementIds: [], mandatory: false },
  ].concat(LOGEMENTS.map(function (l) {
    return { id: "menage-" + l.id, name: "Forfait ménage", priceCents: l.menage, unit: "sejour", logementIds: [l.id], mandatory: true };
  })).map(function (o) {
    return { id: o.id, name: o.name, priceCents: o.priceCents, unit: o.unit, logementIds: o.logementIds, appliesTo: "all",
      minGuests: null, minNights: null, included: false, mandatory: o.mandatory, maxGuests: null, maxNights: null,
      periodStart: null, periodEnd: null, includedGuests: null, adultsOnly: false };
  });

  var CONDITIONS = [
    { id: "sejour", title: "Durée du séjour", body: "Hors juillet et août, les séjours courts sont possibles à partir de 4 nuits. Pour un séjour de plus d’un mois, contactez-nous." },
    { id: "linge", title: "Draps et matériel enfants", body: "Draps fournis : couette, oreillers, traversin et couverture. Un lit, une chaise haute, des jouets et des livres pour les enfants sont prêtés sur demande." },
    { id: "menage", title: "Forfait ménage", body: "Un forfait ménage s’ajoute au prix du séjour. Les montants de cette démonstration sont des exemples." },
    { id: "taxe", title: "Taxe de séjour", body: "En plus du séjour : 1,21 € par jour et par personne." },
  ];
  var QUESTIONS = [
    { id: "heure", label: "À quelle heure pensez-vous arriver ?" },
    { id: "enfants", label: "Y a-t-il des enfants ? De quel âge ?" },
  ];

  var nuits = function (a, b) { return Math.round((date(b) - date(a)) / JOUR); };
  var chevauche = function (a, b, r) { return a < r.end && r.start < b; };
  var libre = function (l, a, b) { return !occupe(l.id).some(function (r) { return chevauche(a, b, r); }); };

  // prix de chaque nuit : les semaines entières d'un séjour font exactement le prix de la semaine, le reste se paie à la nuit
  function prixNuits(l, a, b) {
    var n = nuits(a, b), semaines = Math.floor(n / 7), t = [];
    for (var i = 0; i < n; i++) {
      var j = iso(new Date(date(a).getTime() + i * JOUR)), p = l.tarifs[periode(j)], c;
      if (i < semaines * 7) { var k = i % 7; c = Math.round(p.semaine * (k + 1) / 7) - Math.round(p.semaine * k / 7); }
      else c = p.nuit;
      t.push({ date: j, priceCents: c });
    }
    return t;
  }
  var somme = function (t) { return t.reduce(function (s, x) { return s + x.priceCents; }, 0); };

  function planning() {
    return { hidden: false, today: iso(auj), privacyUrl: null, questions: QUESTIONS, conditions: CONDITIONS, options: OPTIONS,
      logements: LOGEMENTS.map(function (l) {
        return { id: l.id, name: l.name, kind: l.kind, capacity: l.capacity, note: l.note, image: new URL(l.image, location.href).href,
          minNights: l.minNights, minStays: [], contains: l.contains, occupied: occupe(l.id) };
      }) };
  }

  function disponibilites(p) {
    var a = p.get("start"), b = p.get("end"), g = +p.get("guests") || 1, n = nuits(a, b);
    return { hidden: false, nights: n, guests: g, logements: LOGEMENTS.map(function (l) {
      var ok = libre(l, a, b), assez = n >= l.minNights;
      return { id: l.id, name: l.name, kind: l.kind, capacity: l.capacity, note: l.note, image: new URL(l.image, location.href).href,
        fits: g <= l.capacity, minNights: l.minNights, available: ok && assez,
        reason: !ok ? "occupe" : !assez ? "nuits_minimum" : g > l.capacity ? "places" : null,
        accommodationCents: ok && assez ? somme(prixNuits(l, a, b)) : null };
    }) };
  }

  function devis(p) {
    var ids = (p.get("logement") || "").split(",").filter(Boolean), a = p.get("start"), b = p.get("end");
    var g = +p.get("guests") || 1, enfants = +p.get("children") || 0, n = nuits(a, b);
    var choisis = ids.map(byId).filter(Boolean);
    var dispo = choisis.length > 0 && choisis.every(function (l) { return libre(l, a, b) && n >= l.minNights; });
    var places = choisis.reduce(function (s, l) { return s + l.capacity; }, 0);
    var lignes = [], nuitees = {};
    choisis.forEach(function (l) {
      var t = prixNuits(l, a, b);
      t.forEach(function (x) { nuitees[x.date] = (nuitees[x.date] || 0) + x.priceCents; });
      lignes.push({ id: l.id, name: l.name, accommodationCents: somme(t) });
    });
    var hebergement = lignes.reduce(function (s, x) { return s + x.accommodationCents; }, 0);
    var voulues = {};
    (p.get("options") || "").split(",").filter(Boolean).forEach(function (t) { var x = t.split(":"); voulues[x[0]] = +x[1] || 1; });
    var extras = choisis.map(function (l) {
      return { id: "menage-" + l.id, name: "Forfait ménage (" + l.name + ")", unit: "sejour", quantity: 1, unitPriceCents: l.menage, totalCents: l.menage };
    });
    OPTIONS.filter(function (o) { return voulues[o.id] && !o.mandatory; }).forEach(function (o) {
      extras.push({ id: o.id, name: o.name, unit: o.unit, quantity: 1, unitPriceCents: o.priceCents, totalCents: 0 });
    });
    var total = hebergement + extras.reduce(function (s, x) { return s + x.totalCents; }, 0);
    return { hidden: false, available: dispo && g <= places, nights: n, guests: g, children: enfants, minNights: 4, capacity: places,
      nightly: Object.keys(nuitees).sort().map(function (d) { return { date: d, priceCents: nuitees[d] }; }),
      lines: lignes, accommodationCents: hebergement, extras: extras, totalCents: total };
  }

  var repondre = function (corps) {
    return Promise.resolve(new Response(JSON.stringify(corps), { status: 200, headers: { "Content-Type": "application/json" } }));
  };
  var vraiFetch = window.fetch.bind(window);
  window.fetch = function (entree, init) {
    var url = typeof entree === "string" ? entree : entree && entree.url;
    if (!url || url.indexOf(DEMO_API) !== 0) return vraiFetch(entree, init);
    var u = new URL(url);
    if (url.indexOf(DEMO_ENVOI) === 0 || /\/requests$/.test(u.pathname)) return repondre({ success: true, demo: true });
    if (/\/image\//.test(u.pathname)) return vraiFetch(entree, init);
    if (/\/planning$/.test(u.pathname)) return repondre(planning());
    if (/\/availability$/.test(u.pathname)) return repondre(disponibilites(u.searchParams));
    if (/\/quote$/.test(u.pathname)) return repondre(devis(u.searchParams));
    return Promise.resolve(new Response("{}", { status: 404 }));
  };
})();
