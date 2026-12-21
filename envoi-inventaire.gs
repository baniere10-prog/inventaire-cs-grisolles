// Inventaire CS Grisolles – envoi par e-mail + tableau Google
// À installer depuis le compte spgrisolles.materiels@gmail.com (voir LISEZ-MOI, étape 6).

var DEST = "spgrisolles.materiels@gmail.com";
var JETON = "grisolles-7e0a2ffad617583d"; // identique à ENVOI_JETON dans config.js

// À lancer une fois (bouton ▶ Exécuter) : autorise le script, crée le tableau et envoie un e-mail de test.
function installer() {
  var ss = classeur();
  MailApp.sendEmail(DEST, "Inventaire CS Grisolles – test d'installation",
    "L'envoi automatique fonctionne.\n\nTableau de suivi : " + ss.getUrl());
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.jeton !== JETON) return sortie("refusé");
    var ss = classeur();
    var sh = ss.getSheetByName("Inventaires");
    var n = sh.getLastRow();
    var ids = n > 1 ? sh.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return r[0]; }) : [];
    if (ids.indexOf(d.id) >= 0) return sortie("déjà reçu");

    if (!sh.getRange(1, 10).getValue()) sh.getRange(1, 10, 1, 2).setValues([["Type", "Motif"]]);
    sh.appendRow([d.id, d.dateFr, d.week, d.veh, d.by, d.nbad, d.nunch, d.general, d.rapport, d.type || "Hebdomadaire", d.motif || ""].map(sur));
    var det = ss.getSheetByName("Détail");
    if (d.rows && d.rows.length) {
      var lignes = d.rows.map(function (r) { return [d.dateFr, d.week, d.veh, d.by].concat(r).map(sur); });
      det.getRange(det.getLastRow() + 1, 1, lignes.length, 9).setValues(lignes);
    }
    if (!d.silent) {
      var sujet = d.type === "Casernement" ? "Nettoyage casernement – " + d.motif + " – " + d.dateFr + (d.nbad ? " – problème signalé" : "") : (d.type === "Inopiné" ? "Inventaire INOPINÉ " : d.type === "Approfondi" ? "Contrôle approfondi " : "Inventaire ") + d.veh + (d.motif ? " (" + d.motif + ")" : "") + " – " + d.dateFr + " – " +
        (d.nbad ? d.nbad + " anomalie(s)" : "RAS") + (d.nunch ? " – " + d.nunch + " non contrôlé(s)" : "");
      MailApp.sendEmail(DEST, sujet, d.rapport + "\n\nTableau de suivi : " + ss.getUrl());
    }
    return sortie("ok");
  } finally {
    lock.releaseLock();
  }
}

function classeur() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty("SHEET");
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  var ss = SpreadsheetApp.create("Inventaires CS Grisolles");
  var a = ss.getSheets()[0].setName("Inventaires");
  a.appendRow(["Id", "Date", "Semaine", "Engin", "Validé par", "Anomalies", "Non contrôlés", "Remarque", "Rapport"]);
  a.setFrozenRows(1);
  var b = ss.insertSheet("Détail");
  b.appendRow(["Date", "Semaine", "Engin", "Validé par", "Section", "Point", "État", "Précision", "Saisi par"]);
  b.setFrozenRows(1);
  p.setProperty("SHEET", ss.getId());
  return ss;
}

// Empêche qu'une saisie commençant par = + - @ soit interprétée comme une formule.
function sur(v) { return typeof v === "string" && /^[=+\-@]/.test(v) ? "'" + v : v; }
function sortie(t) { return ContentService.createTextOutput(t); }
