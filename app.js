// Inventaire CS Grisolles – logique de l'application.
// Fichiers : index.html (page), style.css (apparence), data.js (listes de matériel, photos),
// install.js (aide à l'installation), config.js (connexion Firebase + envoi e-mail), app.js (ce fichier).
// Données Firebase : archives (inventaires validés), archdet (détail), inv/*/pts (fiches en cours),
// resolus, casernement, config (points ajoutés, remise à zéro), admins, encadrement (codes).
var OP = {};
var db = null,
  cfg = {},
  cur = null,
  view = "home",
  items = {},
  meta = {},
  unsubs = [],
  hist = [],
  timers = {};
var by = "";
try {
  by = localStorage.getItem("inv-by") || ""
} catch (e) {}

function week(d) {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  var n = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - n);
  var y = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return d.getUTCFullYear() + "-S" + String(Math.ceil(((d - y) / 864e5 + 1) / 7)).padStart(2, "0")
}
var W = week(new Date()),
  pw = week(new Date(Date.now() - 7 * 864e5));
document.getElementById("wk").textContent = "S" + W.split("-S")[1];
var TH = ["auto", "light", "dark"],
  th = "auto";
try {
  th = localStorage.getItem("inv-th") || "auto"
} catch (e) {}

function applyTh() {
  if (th == "auto") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", th);
  document.getElementById("thm").textContent = th == "auto" ? "🌗 Auto" : th == "light" ? "☀️ Clair" : "🌙 Sombre"
}
document.getElementById("thm").onclick = function() {
  th = TH[(TH.indexOf(th) + 1) % 3];
  try {
    localStorage.setItem("inv-th", th)
  } catch (e) {}
  applyTh()
};
applyTh();

function buzz(p) {
  try {
    navigator.vibrate && navigator.vibrate(p)
  } catch (e) {}
}

function esc(t) {
  return String(t).replace(/[&<>"']/g, function(c) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    } [c]
  })
}

function veh() {
  return Object.keys(DEF)
}

function ms(t) {
  return t && t.toMillis ? t.toMillis() : t
}

function TS() {
  try {
    return firebase.firestore.FieldValue.serverTimestamp()
  } catch (e) {
    return Date.now()
  }
}

function fmt(t) {
  t = ms(t);
  return t ? new Date(t).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }) : "—"
}

function ents(v, md) {
  md = md || mode;
  var o = [],
    a = (md == "appro" ? DEFX[v] : DEF[v]) || {},
    k;
  for (k in a) a[k].forEach(function(x) {
    o.push({
      k: x[0],
      sec: k,
      l: x[1]
    })
  });
  if (md != "appro")(cfg[v] || []).forEach(function(x, i) {
    if (typeof x == "string") o.push({
      k: "p" + ((BASE[v] || 0) + i),
      sec: "Ajouts",
      l: x
    });
    else if (x && x.id) o.push({
      k: x.id,
      sec: "Ajouts",
      l: x.l
    })
  });
  return o
}

function secs(v, md) {
  var s = {};
  ents(v, md).forEach(function(e) {
    (s[e.sec] = s[e.sec] || []).push(e.l)
  });
  return s
}

function cfgLabel(x) {
  return typeof x == "string" ? x : (x && x.l) || ""
}

function newId() {
  return "a" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36)
}

function flat(v) {
  return ents(v).map(function(e) {
    return e.l
  })
}

function docId(v, w) {
  return v + "_" + w
}
var PARTS = {
    "FPTSR": {
      "A": {
        l: "Cabine / côté gauche",
        s: ["Mécanique", "Documents", "Cabine avant", "Cabine arrière", "Compartiment gauche côté cabine", "Compartiment gauche centre", "Compartiment gauche arrière", "Pompe", "Ajouts"]
      },
      "B": {
        l: "Côté droit, toit et arrière",
        s: ["Mécanique", "Documents", "Coffre de toit", "Toit", "Compartiment droit côté cabine", "Compartiment droit centre", "Compartiment droit arrière", "Arrière du véhicule", "Fonctionnement matériel", "Pompe", "Ajouts"]
      }
    }
  },
  part = null;

function inScope(sec, v, pa) {
  v = v || cur;
  pa = pa === undefined ? part : pa;
  if (!pa || !PARTS[v] || !PARTS[v][pa]) return true;
  return PARTS[v][pa].s.indexOf(sec) >= 0
}
var LVS = "Niveaux – avant de démarrer";

function isLvl(l) {
  return /^Niveau/.test(l) && !/tonne|émulseur/i.test(l)
}

function lvlFirst(E) {
  if (mode == "appro") return E;
  return E.map(function(e) {
    return isLvl(e.l) ? Object.assign({}, e, {
      sec: LVS
    }) : e
  }).sort(function(a, b) {
    return (a.sec == LVS ? 0 : 1) - (b.sec == LVS ? 0 : 1)
  })
}

function secOrder(v, pa, keys) {
  if (!pa || !PARTS[v] || !PARTS[v][pa]) return keys;
  var o = PARTS[v][pa].s.filter(function(k) {
    return keys.indexOf(k) >= 0
  });
  return o
}

function plan(w) {
  var n = parseInt(String(w).split("-S")[1], 10),
    b = Math.floor((n - 1) / 5),
    q = (n - 1) % 5;
  if (q == 0) return [{
    v: "VSAV",
    x: "Désinfection VSAV",
    xs: "désinfection"
  }];
  if (q == 1) return [{
    v: "FPTSR",
    p: b % 2 ? "B" : "A"
  }];
  if (q == 2) return [{
    v: "VLU"
  }, {
    v: ["MPR", "RMO", "ER"][b % 3]
  }];
  if (q == 3) return [{
    v: ["CCFM", "CCFM", "CCGC", "CCGC"][b % 4]
  }];
  return [{
    v: b % 2 ? "LOTS VTU" : "VTU"
  }]
}
var ZONES = ["Remise VSAV", "Remise incendie", "Vestiaires H et F – douches", "Couloirs – WC", "Foyer", "Salle de formation", "Standard et salle Ops"],
  CS = {};

function zone(w) {
  var n = parseInt(String(w).split("-S")[1], 10);
  return (n - 1) % 5 == 0 ? "Électroménager" : ZONES[(n - Math.floor((n + 4) / 5) - 1) % 7]
}

function plabel(t) {
  return t.v + (t.p ? " (" + PARTS.FPTSR[t.p].l + ")" : "") + (t.x ? " + " + (t.xs || t.x) : "")
}

function plannedOf(v, w) {
  var r = null;
  plan(w).forEach(function(t) {
    if (t.v == v) r = t
  });
  return r
}

function doneFor(v, w, t) {
  return AR.some(function(a) {
    return a.veh == v && a.week == w && a.type != "inopine" && a.type != "approfondi" && (!t || !t.p || !a.partie || a.partie == t.p)
  })
}

function wkDates(w) {
  var y = parseInt(w, 10),
    n = parseInt(w.split("-S")[1], 10),
    j4 = new Date(Date.UTC(y, 0, 4)),
    mon = new Date(j4.getTime() - ((j4.getUTCDay() || 7) - 1) * 864e5 + (n - 1) * 7 * 864e5);
  return {
    sat: new Date(mon.getTime() + 5 * 864e5),
    sun: new Date(mon.getTime() + 6 * 864e5)
  }
}

function dfr(d, o) {
  return d.toLocaleDateString("fr-FR", Object.assign({
    timeZone: "UTC"
  }, o))
}
var mode = "hebdo",
  MOTIFS = ["Retour d’intervention", "Matériel utilisé / remplacé", "Contrôle hiérarchique", "Autre"];

function did(v) {
  return mode == "inop" ? docId(v, "INOP") : mode == "appro" ? docId(v, "APPRO") : docId(v, W)
}
var lastSt = "Connexion à la base commune…",
  stLvl = "",
  stOpen = false;

function setSt(t, lvl) {
  lastSt = t;
  stLvl = lvl || (/⚠|Erreur|impossible|refus|manquante/i.test(t) ? "ko" : "ok");
  paintSt()
}

function paintSt() {
  var e = document.getElementById("st"),
    d = document.getElementById("dot"),
    off = navigator.onLine === false,
    l = off ? "wa" : stLvl,
    t = off ? "Hors réseau : vos saisies sont gardées et partiront au retour de la connexion." : lastSt;
  d.className = "dot " + l;
  d.title = t;
  e.textContent = t;
  e.className = (l == "ko" || l == "wa" || stOpen) ? "show" + (l == "ko" ? "" : " wa") : "";
  if (stOpen && l == "ok") e.style.color = "var(--ok)";
  else e.style.color = ""
}
document.getElementById("dot").onclick = function() {
  stOpen = !stOpen;
  paintSt()
};
window.addEventListener("online", paintSt);
window.addEventListener("offline", paintSt);
paintSt();

function tabs() {
  var n = plist().length,
    h = '<button class="' + (view == "home" ? "on" : "") + '" data-h="garde">🏠 Ce week-end</button><button class="' + (view == "check" && mode != "appro" ? "on" : "") + '" data-h="home">🚒 Véhicules</button><button class="' + (view == "prob" ? "on" : "") + '" data-h="prob">⚠ Problèmes<span id="pbadge">' + (n ? " (" + n + ")" : "") + '</span></button><button class="' + (view == "cas" ? "on" : "") + '" data-h="cas">🧹 Casernement</button><button class="' + (view == "plan" ? "on" : "") + '" data-h="plan">📅 Planning</button><button class="' + (view == "check" && mode == "appro" ? "on" : "") + '" data-h="appro">🔧 Approfondi</button><button class="' + (view == "hist" ? "on" : "") + '" data-h="hist">Historique</button>' + (isAdm || wantAdm ? '<button class="' + (view == "admin" ? "on" : "") + '" data-h="admin">⚙️ Admin</button>' : '');
  var t = document.getElementById("tabs");
  t.innerHTML = h;
  var on = t.querySelector(".on");
  if (on && on.scrollIntoView) try {
    on.scrollIntoView({
      block: "nearest",
      inline: "nearest"
    })
  } catch (e) {}
  t.onclick = function(e) {
    var b = e.target.closest("button");
    if (!b) return;
    flash = "";
    if (b.dataset.h == "garde") {
      view = "home";
      cur = null;
      stopVeh()
    } else if (b.dataset.h == "admin") {
      view = "admin";
      cur = null;
      stopVeh()
    } else if (b.dataset.h == "plan") {
      view = "plan";
      cur = null;
      stopVeh()
    } else if (b.dataset.h == "cas") {
      view = "cas";
      cur = null;
      stopVeh()
    } else if (b.dataset.h == "hist") {
      view = "hist";
      stopVeh()
    } else if (b.dataset.h == "prob") {
      view = "prob";
      stopVeh()
    } else if (b.dataset.h == "appro") {
      view = "check";
      mode = "appro";
      cur = null;
      stopVeh()
    } else {
      if (mode == "appro") mode = "hebdo";
      view = "check";
      cur = null;
      stopVeh()
    }
    render()
  }
}
var editName = false;

function nk(n) {
  return String(n || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "")
}

function names() {
  var c = {};

  function add(n) {
    n = String(n || "").trim();
    if (n.length < 2) return;
    var k = nk(n);
    if (!c[k]) c[k] = {
      n: n,
      c: 0
    };
    c[k].c++
  }
  AR.forEach(function(a) {
    add(a.by)
  });
  hist.forEach(function(a) {
    add(a.by)
  });
  for (var x in PB)
    for (var k in PB[x]) add(PB[x][k] && PB[x][k].by);
  return Object.keys(c).map(function(k) {
    return c[k]
  }).sort(function(a, b) {
    return b.c - a.c
  }).map(function(x) {
    return x.n
  })
}

function canon(n) {
  var k = nk(n),
    L = names();
  for (var i = 0; i < L.length; i++)
    if (nk(L[i]) == k) return L[i];
  return String(n).trim()
}

function setBy(n) {
  by = n;
  try {
    localStorage.setItem("inv-by", by)
  } catch (x) {}
}
var APPV = "34 · 20/12/2026",
  FMN = "Fait au manomètre",
  otherName = false,
  CHEF = ["CDC FERNANDEZ"];

function nameBox(id) {
  var el = document.getElementById(id);
  if (!el) return;
  var iid = id == "pnm" ? "pby" : "by";
  if (by.trim().length >= 2 && !editName) {
    el.innerHTML = '<div style="margin-top:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span>👤 <b>' + esc(by) + '</b></span><button class="ib" data-nm="edit">Changer</button></div>'
  } else {
    var ta = teamWE(W),
      tn = teamNow(),
      first = EQ[ta] ? ta : EQ[tn] ? tn : null,
      all = {},
      o = '<option value="">— Choisir votre nom —</option>';

    function grp(lbl, arr) {
      if (!arr.length) return;
      o += '<optgroup label="' + esc(lbl) + '">' + arr.map(function(x) {
        all[nk(x)] = 1;
        return '<option' + (nk(x) == nk(by) ? ' selected' : '') + '>' + esc(x) + '</option>'
      }).join("") + '</optgroup>'
    }
    if (first) grp("👥 Équipe " + first + " (d’astreinte)", EQ[first].slice().sort());
    grp("Chef de centre", CHEF);
    ["1", "2", "3", "4"].forEach(function(t) {
      if (t != first) grp("Équipe " + t, EQ[t].slice().sort())
    });

    o += '<option value="__autre"' + (otherName ? ' selected' : '') + '>✎ Autre nom (à saisir)…</option>';
    el.innerHTML = '<label style="margin-top:8px">Votre nom (obligatoire)</label><select id="' + iid + '">' + o + '</select>' + (otherName ? '<input id="' + iid + 'x" value="' + esc(by) + '" placeholder="Grade + nom, ex. Sap. Dupont" autocomplete="off" enterkeyhint="done" style="margin-top:6px"><button class="btn pri" data-nm="ok" style="margin-top:6px;padding:6px 14px">OK</button>' : '')
  }
  el.onclick = function(e) {
    var b = e.target.closest("[data-nm]");
    if (!b) return;
    e.stopPropagation();
    var v = b.dataset.nm;
    if (v == "edit") {
      editName = true;
      otherName = false
    } else if (v == "ok") {
      if (by.trim().length < 2) {
        nameWarn();
        return
      }
      setBy(canon(by));
      editName = false;
      otherName = false
    }
    nameBox(id);
    paintItems()
  };
  var sel = el.querySelector("select");
  if (sel) sel.onchange = function() {
    sel.style.borderColor = "";
    if (sel.value == "__autre") {
      otherName = true;
      setBy("");
      nameBox(id);
      var x = document.getElementById(iid + "x");
      if (x) x.focus();
      return
    }
    if (!sel.value) return;
    otherName = false;
    editName = false;
    setBy(sel.value);
    buzz(10);
    nameBox(id);
    paintItems()
  };
  var inp = el.querySelector("input");
  if (inp) {
    inp.oninput = function(e) {
      setBy(e.target.value);
      e.target.style.borderColor = ""
    };
    inp.onkeydown = function(e) {
      if (e.key == "Enter" && by.trim().length >= 2) {
        setBy(canon(by));
        editName = false;
        otherName = false;
        nameBox(id);
        paintItems()
      }
    }
  }
}

function nameWarn() {
  var bi = document.getElementById("byx") || document.getElementById("pbyx") || document.getElementById("by") || document.getElementById("pby");
  if (!bi) return;
  bi.style.borderColor = "var(--ko)";
  bi.scrollIntoView({
    block: "center"
  });
  bi.focus()
}

function stopVeh() {
  unsubs.forEach(function(u) {
    try {
      u()
    } catch (e) {}
  });
  unsubs = []
}

function open(v) {
  planFrom = null;
  stopVeh();
  cur = v;
  items = {};
  meta = {};
  var pt0 = plannedOf(v, W);
  part = (mode == "hebdo" && PARTS[v]) ? ((pt0 && pt0.p) || "A") : null;
  if (!db) return;
  var ref = db.doc("inv/" + did(v));
  unsubs.push(ref.onSnapshot(function(s) {
    meta = s.exists ? s.data() : {};
    if (view == "check" && cur == v) paintMeta()
  }, function() {}));
  unsubs.push(ref.collection("pts").onSnapshot(function(q) {
    items = {};
    q.docs.forEach(function(d) {
      var x = d.data();
      if (okRZ(ms(x.at))) items[d.id] = x
    });
    if (view == "check" && cur == v) paintItems()
  }, function() {
    setSt("Erreur de lecture des données.")
  }))
}
var PB = {},
  RS = {};
var AR = [],
  ARall = [],
  CSall = {},
  RZ = 0,
  RZby = "",
  flash = "";

function okRZ(t) {
  return !RZ || (t || 0) >= RZ
}
var PBraw = {};

function fRZ(a) {
  var o = {};
  for (var k in a)
    if (a[k] && okRZ(ms(a[k].at))) o[k] = a[k];
  return o
}

function applyRZ() {
  for (var pk in PBraw) PB[pk] = fRZ(PBraw[pk]);
  AR = ARall.filter(function(a) {
    return okRZ(rt(a))
  });
  CS = {};
  for (var k in CSall)
    if (okRZ(ms(CSall[k].at) || CSall[k].t)) CS[k] = CSall[k]
}

function rt(r) {
  return ms(r.at) || r.t || 0
}

function lastArch(v, t) {
  for (var i = 0; i < AR.length; i++)
    if (AR[i].veh == v && (t ? (AR[i].type || "hebdo") == t : AR[i].type != "approfondi")) return AR[i];
  return null
}

function plist() {
  var out = [];
  veh().forEach(function(v) {
    var E = ents(v, "hebdo").concat(ents(v, "appro")),
      EM = {};
    E.forEach(function(x) {
      EM[x.k] = x
    });
    var cw = PB[v + "|" + W] || {},
      pv = PB[v + "|" + pw] || {},
      ci = PB[v + "|INOP"] || {},
      cx = PB[v + "|APPRO"] || {},
      la = lastArch(v),
      lt = la ? rt(la) : 0,
      seen = {};
    [
      [W, cw],
      ["INOP", ci],
      ["APPRO", cx],
      [pw, pv]
    ].forEach(function(x) {
      var w = x[0],
        a = x[1];
      for (var k in a) {
        var r = a[k];
        if (!r || !r.s) continue;
        if (w == pw && lt > (ms(r.at) || 0)) continue;
        if (seen[k]) continue;
        seen[k] = 1;
        if (r.s != "manque" && r.s != "hs") continue;
        var id = v + "_" + w + "_" + k + "_" + (ms(r.at) || 0);
        if (RS[id] || (w != "INOP" && w != "APPRO" && RS[v + "_" + w + "_" + k])) continue;
        var e = EM[k];
        if (!e) continue;
        out.push({
          id: id,
          v: v,
          w: w,
          l: e.l.replace(/^=/, ""),
          sec: e.sec,
          r: r
        })
      }
    });
    var na = 0;
    for (var ai = 0; ai < AR.length && na < 12; ai++) {
      var A = AR[ai];
      if (A.veh != v) continue;
      na++;
      var an = A.anom || {};
      for (var k in an) {
        if (seen[k]) continue;
        var r = an[k],
          id = "a_" + A.id + "_" + k;
        seen[k] = 1;
        if (RS[id]) continue;
        out.push({
          id: id,
          v: v,
          w: A.week,
          l: r.l || k,
          sec: r.sec || "",
          r: r,
          inop: A.type == "inopine",
          appro: A.type == "approfondi"
        })
      }
      if (!A.vu) break;
      A.vu.forEach(function(k) {
        seen[k] = 1
      })
    }
  });
  out.sort(function(a, b) {
    var d = veh().indexOf(a.v) - veh().indexOf(b.v);
    return d || ((ms(b.r.at) || 0) - (ms(a.r.at) || 0))
  });
  return out
}

function probChanged() {
  var n = plist().length,
    b = document.getElementById("pbadge");
  if (b) b.textContent = n ? " (" + n + ")" : "";
  var ae = document.activeElement;
  if (ae && (ae.id == "pby" || (ae.closest && ae.closest(".rsf")))) return;
  if (resOpen && view == "prob") return;
  if (view == "prob") renderProb(document.getElementById("main"));
  else if (view == "home" || (view == "check" && !cur)) render()
}

function startProb() {
  if (!db) return;
  veh().forEach(function(v) {
    [W, pw].forEach(function(w) {
      db.doc("inv/" + docId(v, w)).collection("pts").onSnapshot(function(q) {
        var a = {};
        q.docs.forEach(function(d) {
          a[d.id] = d.data()
        });
        PBraw[v + "|" + w] = a;
        PB[v + "|" + w] = fRZ(a);
        probChanged()
      }, function() {})
    });
    ["INOP", "APPRO"].forEach(function(w) {
      if (w == "APPRO" && !DEFX[v]) return;
      db.doc("inv/" + docId(v, w)).collection("pts").onSnapshot(function(q) {
        var a = {};
        q.docs.forEach(function(d) {
          a[d.id] = d.data()
        });
        PBraw[v + "|" + w] = a;
        PB[v + "|" + w] = fRZ(a);
        probChanged()
      }, function() {})
    })
  });
  db.collection("casernement").onSnapshot(function(q) {
    CSall = {};
    q.docs.forEach(function(d) {
      CSall[d.id] = d.data({
        serverTimestamps: "estimate"
      })
    });
    applyRZ();
    if (view == "cas") renderCas(document.getElementById("main"));
    else if (view == "home") render();
    else if (view == "plan") renderPlan(document.getElementById("main"));
    else if (view == "check" && !cur) render()
  }, function() {});
  db.collection("resolus").onSnapshot(function(q) {
    RS = {};
    q.docs.forEach(function(d) {
      RS[d.id] = d.data()
    });
    probChanged()
  }, function() {});
  db.collection("archives").orderBy("t", "desc").limit(400).onSnapshot(function(q) {
    ARall = q.docs.map(function(d) {
      return Object.assign({
        id: d.id
      }, d.data({
        serverTimestamps: "estimate"
      }))
    });
    ARall.sort(function(a, b) {
      return rt(b) - rt(a)
    });
    applyRZ();
    if (view == "check" && cur && mode == "hebdo") {
      var d2 = archFor(cur, W, {
        v: cur,
        p: part
      });
      if ((d2 ? d2.id : "") !== doneKey) {
        var c0 = document.getElementById("cf");
        if (c0) c0.remove();
        render()
      }
    }
    probChanged();
    if (view == "hist") renderHist(document.getElementById("main"))
  }, function() {})
}
var resOpen = null,
  ACTS = ["Remplacé", "Réparé", "Retrouvé", "Envoyé en réparation"];

function renderProb(m) {
  m.onclick = null;
  m.oninput = null;
  var L = plist(),
    h = '<div class="card"><h2 style="margin-top:0">Problèmes signalés</h2><small>Manques et pannes relevés, tant qu’ils ne sont pas marqués résolus.<br>🔒 Seuls les administrateurs peuvent marquer un problème comme résolu.</small><div id="pnm"></div></div><div class="card">';
  if (!L.length) h += "<p>Aucun problème signalé ✔</p>";
  var lv = "";
  L.forEach(function(p) {
    if (p.v != lv) {
      lv = p.v;
      h += "<h2>" + esc(p.v) + "</h2>"
    }
    h += '<div class="h"><b>' + esc(p.l) + '</b> <span class="tag" style="background:' + (p.r.s == "hs" ? "var(--ko)" : "var(--wa)") + '">' + (p.r.s == "hs" ? "HS" : "MANQUE") + '</span>' + (p.inop || p.w == "INOP" ? ' <span class="tag" style="background:#5b4b8a">⚡</span>' : '') + (p.appro || p.w == "APPRO" ? ' <span class="tag" style="background:#2f6f73">🔧 Approfondi</span>' : '') + '<br><small>' + esc(p.sec) + " · semaine " + esc(p.w == "INOP" ? "inopiné en cours" : p.w == "APPRO" ? "contrôle approfondi en cours" : p.w.replace("-S", " – S")) + " · " + esc(p.r.by || "—") + " · " + esc(fmt(p.r.at)) + "</small>" + (p.r.n ? "<br><small>« " + esc(p.r.n) + " »</small>" : "") + (!isAdm ? '' : resOpen == p.id ? resForm(p) : '<br><button class="btn" data-id="' + esc(p.id) + '" style="padding:4px 10px;font-size:.8rem;margin-top:4px">✔ Marquer résolu</button>') + '</div>'
  });
  m.innerHTML = h + "</div>";
  nameBox("pnm");
  if (resOpen) nameBox("rnm");
  m.oninput = m.onchange = function(e) {
    if (e.target.closest && e.target.closest(".rsf")) {
      var x = m.querySelector("#rsm");
      if (x) x.textContent = ""
    }
  };
  m.onclick = function(e) {
    if (!db) return;
    var b = e.target.closest("button[data-id]");
    if (b) {
      resOpen = b.dataset.id;
      renderProb(m);
      var f = m.querySelector(".rsf");
      if (f) f.scrollIntoView({
        block: "center"
      });
      return
    }
    var ac = e.target.closest("[data-act]");
    if (ac) {
      var ai = m.querySelector("#rsa");
      if (ai) ai.value = ac.dataset.act;
      return
    }
    if (e.target.closest("#rsno")) {
      resOpen = null;
      renderProb(m);
      return
    }
    if (e.target.closest("#rsok")) {
      var p = L.filter(function(x) {
          return x.id == resOpen
        })[0],
        a = m.querySelector("#rsa").value.trim(),
        mg = m.querySelector("#rsm");
      if (!p) return;
      if (!isAdm) {
        mg.textContent = "Réservé aux administrateurs.";
        return
      }
      if (by.trim().length < 2) {
        nameWarn();
        mg.textContent = "Indiquez votre nom.";
        return
      }
      if (!a) {
        mg.textContent = "Indiquez l’action réalisée.";
        return
      }
      var bt = db.batch();
      bt.set(db.doc("resolus/" + p.id), {
        veh: p.v,
        week: p.w,
        label: p.l,
        sec: p.sec,
        etat: p.r.s,
        by: by,
        action: a,
        uid: uid,
        at: TS()
      });
      var okb = m.querySelector("#rsok");
      okb.disabled = true;
      okb.textContent = "Enregistrement…";
      mg.textContent = navigator.onLine === false ? "Hors réseau : la résolution partira au retour de la connexion." : "";
      bt.commit().then(function() {
        resOpen = null;
        buzz(25);
        renderProb(document.getElementById("main"))
      }).catch(function() {
        delete RS[p.id];
        okb.disabled = false;
        okb.textContent = "Valider la résolution";
        mg.textContent = "⚠ Refusé par la base : cet appareil n’est pas reconnu comme administrateur. Rien n’a été modifié.";
        buzz([30, 60, 30])
      })
    }
  }
}

function resForm(p) {
  return '<div class="rsf" style="margin-top:8px;padding:10px;border:2px solid var(--ok);border-radius:10px"><b>Résoudre : ' + esc(p.l) + '</b><div id="rnm"></div><label style="margin-top:6px">Action réalisée</label><div class="chips">' + ACTS.map(function(a) {
    return '<button data-act="' + esc(a) + '">' + esc(a) + '</button>'
  }).join("") + '</div><input id="rsa" placeholder="Ex. : remplacé par le n° 12" style="margin-top:6px"><div id="rsm" style="color:var(--ko);font-size:.9rem;margin-top:6px"></div><div class="row" style="margin-top:8px"><button class="btn" id="rsno">Annuler</button><button class="btn pri" id="rsok">Valider la résolution</button></div></div>'
}

function showPh(k) {
  var a = PHS[k] || [],
    h = '<small style="color:#fff;display:block;text-align:center;padding:10px">Touchez pour fermer</small>';
  a.forEach(function(x) {
    h += '<img src="' + x + '" alt="">'
  });
  var o = document.createElement("div");
  o.className = "ov";
  o.innerHTML = h;
  o.onclick = function() {
    o.remove()
  };
  document.body.appendChild(o)
}

function vstat(v) {
  var d = PB[v + "|" + (mode == "inop" ? "INOP" : mode == "appro" ? "APPRO" : W)] || {},
    n = 0;
  for (var k in d)
    if (d[k] && d[k].s) n++;
  var pt = plannedOf(v, W);
  if (mode == "appro") {
    var lx = lastArch(v, "approfondi");
    if (n) return {
      c: 0,
      t: "En cours " + n + "/" + flat(v).length,
      col: "var(--wa)"
    };
    return {
      c: 1,
      t: lx ? "Dernier " + fmt(rt(lx)).split(" ")[0] : "Jamais fait",
      col: lx ? "#2f6f73" : "#8a837c"
    }
  }
  if (mode == "inop") {
    var li = lastArch(v, "inopine");
    if (n) return {
      c: 0,
      t: "En cours " + n + "/" + flat(v).length,
      col: "var(--wa)"
    };
    return {
      c: 1,
      t: li ? "Dernier " + fmt(rt(li)).split(" ")[0] : "⚡ Inopiné",
      col: "#5b4b8a"
    }
  }
  if (n) return {
    c: 0,
    t: "En cours " + n + " pts",
    col: "var(--wa)"
  };
  if (doneFor(v, W, pt)) return {
    c: pt ? 2 : 4,
    t: "Fait ✔",
    col: "var(--ok)"
  };
  if (pt) return {
    c: 1,
    t: "Prévu ce week-end" + (pt.p ? " · " + PARTS.FPTSR[pt.p].l : ""),
    col: "var(--red)"
  };
  return {
    c: 3,
    t: "Hors planning",
    col: "#8a837c"
  }
}
var onlyLeft = false,
  adv = null,
  advAt = 0;

function render() {
  document.body.classList.toggle("veh", view == "check" && !!cur && !(mode == "hebdo" && archFor(cur, W, {
    v: cur,
    p: part
  })));
  tabs();
  var m = document.getElementById("main");
  m.onclick = null;
  m.oninput = null;
  if (view == "hist") {
    return renderHist(m)
  }
  if (view == "home") {
    return renderHome(m)
  }
  if (view == "plan") {
    return renderPlan(m)
  }
  if (view == "admin") {
    return renderAdmin(m)
  }
  if (view == "cas") {
    return renderCas(m)
  }
  if (view == "prob") {
    return renderProb(m)
  }
  if (!cur) {
    var pc = {};
    plist().forEach(function(p) {
      pc[p.v] = (pc[p.v] || 0) + 1
    });
    var VS = {},
      nf = 0;
    var PL = plan(W);
    veh().forEach(function(v) {
      VS[v] = vstat(v);
      if (VS[v].c == 2) nf++
    });
    var g = '<div class="grid">';
    (mode == "appro" ? veh().filter(function(v) {
      return DEFX[v]
    }) : veh()).slice().sort(function(a, b) {
      return VS[a].c - VS[b].c || veh().indexOf(a) - veh().indexOf(b)
    }).forEach(function(v) {
      var im = PH[v],
        st = VS[v];
      g += '<div class="vc" data-v="' + esc(v) + '">' + (im ? '<img src="' + im + '" alt="">' : '<div class="ph">🚒</div>') + '<span class="stt" style="background:' + st.col + '">' + esc(st.t) + '</span>' + '<b>' + esc(v) + (pc[v] ? ' <span class="tag" style="background:var(--ko)">⚠ ' + pc[v] + '</span>' : '') + '</b><small>' + esc(VD[v] || "") + '</small>' + (function(a) {
        return a ? '<small style="color:var(--ok)">✔ ' + esc(fmt(rt(a))) + ' · ' + esc(a.by || "—") + '</small>' : ''
      })(lastArch(v, mode == "inop" ? "inopine" : mode == "appro" ? "approfondi" : "hebdo")) + '</div>'
    });
    m.innerHTML = (flash ? '<div class="card" style="border-color:var(--ok)">' + flash + '</div>' : '') + (mode == "appro" ? '<div class="card" style="border:2px solid #2f6f73"><b>🔧 Contrôles approfondis</b><br><small>Réservés aux spécialistes véhicules, à faire quand vous le souhaitez : ils ne sont pas dans le planning et ne remplacent pas l’inventaire du week-end. Vous pouvez ne remplir qu’une partie ; les anomalies vont dans « Problèmes ».</small></div>' + g + '</div>' : '<div class="seg" id="mode" style="margin-bottom:10px"><button class="' + (mode == "hebdo" ? "ok on" : "") + '" data-m="hebdo">📅 Hebdomadaire</button><button class="' + (mode == "inop" ? "on" : "") + '" data-m="inop" style="' + (mode == "inop" ? "background:#5b4b8a;border-color:#5b4b8a;color:#fff" : "") + '">⚡ Inopiné</button></div>' + (mode == "inop" ? '<p><small>Retour d’intervention, matériel utilisé… : choisissez l’engin. Vous pouvez ne contrôler que les sections concernées.</small></p>' : '<p><small>Les engins prévus ce week-end apparaissent en premier. <button class="ib" data-h2="home">🏠 Ce qu’il y a à faire</button></small></p>') + g + '</div>');
    m.onclick = function(e) {
      if (goTo(e.target.closest(".go"))) return;
      var pb2 = e.target.closest("[data-h2]");
      if (pb2) {
        view = pb2.dataset.h2;
        flash = "";
        render();
        return
      }
      var mb = e.target.closest("[data-m]");
      if (mb) {
        mode = mb.dataset.m;
        flash = "";
        render();
        return
      }
      var c = e.target.closest(".vc");
      if (c) {
        flash = "";
        open(c.dataset.v);
        render()
      }
    };
    return
  }
  if (mode == "hebdo") {
    var dn = archFor(cur, W, {
      v: cur,
      p: part
    });
    doneKey = dn ? dn.id : "";
    if (dn) return renderDone(m, dn)
  }
  doneKey = "";
  var s = secs(cur),
    i = 0,
    h = '<div class="card"' + (mode == "inop" ? ' style="border:2px solid #5b4b8a"' : mode == "appro" ? ' style="border:2px solid #2f6f73"' : '') + '>' + (mode == "inop" ? '<span class="tag" style="background:#5b4b8a;font-size:.85rem">⚡ INVENTAIRE INOPINÉ</span><br>' : mode == "appro" ? '<span class="tag" style="background:#2f6f73;font-size:.85rem">🔧 CONTRÔLE APPROFONDI</span><br>' : '') + '<b style="font-size:1.1rem">' + esc(cur) + '</b> <small>' + esc(VD[cur] || "") + '</small>' + (mode == "inop" ? '<label style="margin-top:8px">Motif</label><div class="chips" id="motifs">' + MOTIFS.map(function(x) {
      return '<button data-mo="' + esc(x) + '">' + esc(x) + '</button>'
    }).join("") + '</div><label style="margin-top:8px">N° d’intervention / précision (facultatif)</label><input id="inter" placeholder="Ex. : 2026-1234, feu de broussailles">' : '') + (PARTS[cur] && mode == "hebdo" ? '<label style="margin-top:8px">Partie à contrôler</label><div class="chips" id="parts">' + Object.keys(PARTS[cur]).map(function(k) {
      var on = part == k;
      return '<button data-pa="' + k + '" style="' + (on ? "background:var(--red);color:#fff;border-color:var(--red)" : "") + '">' + esc(PARTS[cur][k].l) + (plannedOf(cur, W) && plannedOf(cur, W).p == k ? " · prévu" : "") + '</button>'
    }).join("") + '<button data-pa="" style="' + (!part ? "background:var(--red);color:#fff;border-color:var(--red)" : "") + '">Complet</button></div>' : '') + (planFrom ? '<div class="wa" style="background:rgba(217,119,6,.12);border-left:4px solid var(--wa);padding:6px 10px;border-radius:8px;margin-top:8px;font-size:.9rem">Ouvert depuis le planning de la S' + esc(planFrom.split("-S")[1]) + ' : l’inventaire sera enregistré pour <b>cette semaine (S' + esc(W.split("-S")[1]) + ')</b>.</div>' : '') + '<div id="nm"></div><div id="vd"></div><div id="ot" style="color:var(--wa);font-size:.85rem;margin-top:6px"></div><label class="sw"><input type="checkbox" id="left"' + (onlyLeft ? " checked" : "") + '> Afficher seulement les points restants</label></div><div class="card' + (onlyLeft ? " left" : "") + '" id="lst">';
  var G = {},
    SO = secOrder(cur, part, Object.keys(s));
  G[LVS] = [];
  SO.forEach(function(sc) {
    G[sc] = []
  });
  ents(cur).forEach(function(e) {
    if (G[e.sec])(isLvl(e.l) && mode != "appro" ? G[LVS] : G[e.sec]).push({
      k: e.k,
      l: e.l
    })
  });
  [LVS].concat(SO).filter(function(sc) {
    return G[sc].length
  }).forEach(function(sec) {
    var pk = PHS[cur + "|" + sec] ? cur + "|" + sec : sec.split(" – ")[0];
    h += '<details class="cp" data-sec="' + esc(sec) + '"' + (OP[cur + sec] ? " open" : "") + '><summary><span>' + esc(sec) + '</span><span class="cnt"></span></summary><div class="ao"><button class="btn allok">Tout OK</button>' + (PHS[pk] ? ' <button class="btn phb" data-ph="' + esc(pk) + '">📷 Photos et fiche</button>' : "") + '</div>';
    G[sec].forEach(function(e) {
      var k = e.k,
        l = e.l,
        vi = l.charAt(0) == "=",
        lb = vi ? l.slice(1) : l;
      h += '<div class="it" data-k="' + k + '"' + (vi ? ' data-v="1"' : "") + '><div class="l">' + (/ - DATE À CONTRÔLER$/.test(lb) ? esc(lb.replace(/ - DATE À CONTRÔLER$/, "")) + ' <span class="dt">📅 Péremption</span>' : esc(lb)) + '</div><small class="who"></small>' + (vi ? "" : '<div class="seg"><button class="ok" data-s="ok">OK</button><button class="manque" data-s="manque">Manque</button><button class="hs" data-s="hs">HS</button>' + '</div>') + '<div class="note' + (vi ? " show" : "") + '"><input' + (vi ? ' inputmode="decimal" placeholder="Valeur relevée"' : ' placeholder="Précisez (quantité, panne…)"') + '></div></div>'
    });
    h += '</details>'
  });
  h += (isAdm && mode != "appro" ? '<h2>Ajouter un point (pour tous) · admin</h2><div class="row"><input id="add" placeholder="Ex. : Lot brûlés"><button class="btn" id="addb" style="flex:0 0 auto">Ajouter</button></div>' : '') + '</div><div class="card"><label>Remarque générale</label><textarea id="gn" rows="2"></textarea></div><div id="foot"><div class="in"><div id="msg"></div><div class="bar" style="margin:0 0 8px"><i id="pb"></i></div><div class="row"><small id="pt" style="flex:1"></small><button class="btn pri" id="cp" style="flex:0 0 auto;font-weight:600">Valider l’inventaire</button></div></div></div>';
  m.innerHTML = h;
  var P = "inv/" + did(cur) + "/pts/";
  nameBox("nm");
  var pe = document.getElementById("parts");
  if (pe) pe.onclick = function(e) {
    var b = e.target.closest("[data-pa]");
    if (!b) return;
    e.stopPropagation();
    part = b.dataset.pa || null;
    render()
  };
  if (mode == "inop") {
    document.getElementById("motifs").onclick = function(e) {
      var b = e.target.closest("[data-mo]");
      if (!b || !db) return;
      e.stopPropagation();
      meta.motif = b.dataset.mo;
      paintMeta();
      var mg = document.getElementById("msg");
      if (mg) mg.innerHTML = "";
      db.doc("inv/" + did(cur)).set({
        veh: cur,
        week: W,
        motif: b.dataset.mo
      }, {
        merge: true
      }).catch(function() {})
    };
    document.getElementById("inter").oninput = function(e) {
      meta.inter = e.target.value;
      deb("in", function() {
        db && db.doc("inv/" + did(cur)).set({
          veh: cur,
          week: W,
          inter: e.target.value
        }, {
          merge: true
        }).catch(function() {})
      })
    }
  }
  document.getElementById("left").onchange = function(e) {
    onlyLeft = e.target.checked;
    document.getElementById("lst").classList.toggle("left", onlyLeft)
  };
  document.getElementById("gn").oninput = function(e) {
    deb("g", function() {
      db && db.doc("inv/" + did(cur)).set({
        veh: cur,
        week: W,
        brouillon: e.target.value
      }, {
        merge: true
      }).catch(function() {})
    })
  };
  m.onclick = function(e) {
    var sm = e.target.closest("summary");
    if (sm) {
      var d = sm.parentNode;
      setTimeout(function() {
        OP[cur + d.dataset.sec] = d.open
      }, 0);
      return
    }
    var pb = e.target.closest(".phb");
    if (pb) {
      showPh(pb.dataset.ph);
      return
    }
    var ao = e.target.closest(".allok");
    if (ao) {
      if (!db) return;
      if (by.trim().length < 2) {
        nameWarn();
        return
      }
      var bt = db.batch(),
        nw = 0;
      ao.closest("details").querySelectorAll(".it").forEach(function(it) {
        var k = it.dataset.k;
        if (it.dataset.v) return;
        if (!(items[k] && items[k].s)) {
          bt.set(db.doc(P + k), {
            s: "ok",
            n: "",
            by: by,
            at: TS()
          });
          nw++
        }
      });
      if (nw) {
        adv = ao.closest("details");
        advAt = Date.now();
        buzz(25);
        bt.commit().catch(function() {
          setSt("Écriture refusée : vérifiez vos droits d’accès.")
        })
      }
      return
    }
    var b = e.target.closest(".seg button");
    if (!b || !db) return;
    if (by.trim().length < 2) {
      nameWarn();
      return
    }
    var it = b.closest(".it"),
      k = it.dataset.k,
      inp = it.querySelector("input"),
      cu = items[k] || {},
      st = b.dataset.s,
      fn = b.dataset.n || "";
    if (cu.s == st && (fn ? cu.n == fn : cu.n != FMN)) {
      delete items[k];
      db.doc(P + k).delete();
      buzz(8);
      return
    }
    var nv = fn ? fn : (inp.value == FMN ? "" : inp.value);
    inp.value = nv;
    items[k] = Object.assign({}, cu, {
      s: st,
      n: nv,
      by: by,
      at: Date.now()
    });
    db.doc(P + k).set({
      s: st,
      n: nv,
      by: by,
      at: TS()
    }).catch(function() {
      setSt("Écriture refusée : vérifiez vos droits d’accès.")
    });
    if (st == "ok") {
      buzz(12);
      adv = it.closest("details");
      advAt = Date.now()
    } else {
      buzz([25, 40, 25]);
      adv = null;
      it.querySelector(".note").classList.add("show");
      inp.focus()
    }
  };
  m.oninput = function(e) {
    var it = e.target.closest(".it");
    if (!it || !db) return;
    var k = it.dataset.k,
      cu = items[k] || {},
      vi = it.dataset.v;
    if (vi && by.trim().length < 2) {
      nameWarn();
      return
    }
    var val = e.target.value;
    deb(k, function() {
      db.doc(P + k).set({
        s: vi ? (val ? "ok" : "") : ((items[k] || {}).s || ""),
        n: val,
        by: by,
        at: TS()
      })
    })
  };
  var ab = document.getElementById("addb");
  if (ab) ab.onclick = function() {
    var v = document.getElementById("add").value.trim();
    if (!v || !db) return;
    var o = Object.assign({}, cfg);
    o[cur] = (cfg[cur] || []).concat([{
      id: newId(),
      l: v
    }]);
    db.doc("config/points").set(o).then(function() {
      cfg = o;
      render();
      paintItems();
      paintMeta()
    })
  };
  document.getElementById("cp").onclick = function() {
    valider()
  };
  paintItems();
  paintMeta()
}

function deb(k, fn) {
  clearTimeout(timers[k]);
  timers[k] = setTimeout(fn, 600)
}

function others() {
  var me = by.trim().toLowerCase(),
    o = {},
    now = Date.now(),
    SC = {};
  ents(cur).forEach(function(e) {
    SC[e.k] = e.sec
  });
  for (var k in items) {
    var r = items[k];
    if (part && SC[k] && !inScope(SC[k])) continue;
    if (r && r.by && r.by.trim().toLowerCase() != me && now - (ms(r.at) || 0) < 20 * 60000) o[r.by] = 1
  }
  return Object.keys(o)
}

function paintItems() {
  var m = document.getElementById("main");
  if (!cur) return;
  var oe = document.getElementById("ot");
  if (oe) {
    var on = others();
    oe.textContent = on.length ? "👥 Aussi sur cet engin : " + on.join(", ") : ""
  }
  var f = ents(cur).filter(function(e) {
      return inScope(e.sec)
    }),
    n = 0;
  m.querySelectorAll(".it").forEach(function(d) {
    var r = items[d.dataset.k] || {},
      st = r.s || "",
      vi = d.dataset.v;
    if (st) n++;
    d.classList.toggle("done", st == "ok");
    d.querySelectorAll(".seg button").forEach(function(b) {
      b.classList.toggle("on", b.dataset.s == st && (b.dataset.n ? r.n == b.dataset.n : !(st == "ok" && r.n == FMN && d.querySelector(".fm"))))
    });
    d.querySelector(".note").classList.toggle("show", !!vi || (!!st && st != "ok"));
    d.querySelector(".who").textContent = st && r.by ? "par " + r.by + " · " + fmt(r.at) : "";
    var i = d.querySelector("input");
    if (document.activeElement !== i) i.value = r.n || ""
  });
  m.querySelectorAll("details.cp").forEach(function(d) {
    var a = d.querySelectorAll(".it"),
      c = 0,
      bad = 0;
    a.forEach(function(it) {
      var r = items[it.dataset.k] || {};
      if (r.s) c++;
      if (r.s && r.s != "ok") bad++
    });
    var x = d.querySelector(".cnt");
    x.textContent = (c == a.length ? "✔ " : "") + c + "/" + a.length + (bad ? " · " + bad + " ⚠" : "");
    x.style.color = c == a.length ? (bad ? "var(--ko)" : "var(--ok)") : "";
    d.classList.toggle("full", d.querySelectorAll(".it:not(.done)").length == 0);
    d.dataset.c = c == a.length ? "1" : ""
  });
  if (adv && Date.now() - advAt < 5000 && adv.dataset.c == "1") {
    var D = [].slice.call(m.querySelectorAll("details.cp")),
      ix = D.indexOf(adv),
      nx = null;
    for (var j = 1; j < D.length && !nx; j++) {
      var cand = D[(ix + j) % D.length];
      if (cand.dataset.c != "1") nx = cand
    }
    adv.open = false;
    OP[cur + adv.dataset.sec] = false;
    if (nx) {
      nx.open = true;
      OP[cur + nx.dataset.sec] = true;
      setTimeout(function() {
        nx.scrollIntoView({
          behavior: "smooth",
          block: "start"
        })
      }, 50)
    }
    adv = null
  }
  var p = f.length ? Math.round(n / f.length * 100) : 0,
    pb = document.getElementById("pb");
  if (pb) {
    pb.style.width = p + "%";
    document.getElementById("pt").innerHTML = n == f.length ? "<b style=\"color:var(--ok)\">✔ Tout est contrôlé</b>" : "<b>" + n + " / " + f.length + "</b> points"
  }
}

function paintMeta() {
  var mo = document.getElementById("motifs");
  if (mo) {
    mo.querySelectorAll("button").forEach(function(b) {
      var on = b.dataset.mo == (meta.motif || "");
      b.style.background = on ? "#5b4b8a" : "";
      b.style.color = on ? "#fff" : "";
      b.style.borderColor = on ? "#5b4b8a" : ""
    });
    var ie = document.getElementById("inter");
    if (ie && document.activeElement !== ie) ie.value = meta.inter || ""
  }
  var g = document.getElementById("gn");
  if (g && document.activeElement !== g) g.value = meta.brouillon || "";
  var v = document.getElementById("vd");
  if (v) v.innerHTML = meta.at ? '<small>✔ Validé par ' + esc(meta.by || "—") + " le " + esc(new Date(ms(meta.at)).toLocaleString("fr-FR")) + "</small>" : ""
}

function partic(E, its) {
  var c = {};
  E.forEach(function(e) {
    var r = its[e.k];
    if (r && r.s && r.by) c[r.by] = (c[r.by] || 0) + 1
  });
  return Object.keys(c).sort(function(a, b) {
    return c[b] - c[a]
  }).map(function(n) {
    return n + " (" + c[n] + " pt" + (c[n] > 1 ? "s" : "") + ")"
  })
}

function report(v, w, its, mt) {
  var md = mt.type == "approfondi" ? "appro" : "hebdo",
    m0 = mode;
  mode = md;
  try {
    return report0(v, w, its, mt)
  } finally {
    mode = m0
  }
}

function report0(v, w, its, mt) {
  var E = ents(v).filter(function(e) {
      return inScope(e.sec, v, mt.partie || null)
    }),
    EO = secOrder(v, mt.partie && PARTS[v] ? mt.partie : null, Object.keys(secs(v)));
  if (EO) E.sort(function(a, b) {
    return EO.indexOf(a.sec) - EO.indexOf(b.sec)
  });
  E = lvlFirst(E);
  var io = mt.type == "inopine",
    o = (mt.type == "approfondi" ? "CONTRÔLE APPROFONDI " : "INVENTAIRE " + (io ? "INOPINÉ " : "")) + v + (mt.partie && PARTS[v] ? " – " + PARTS[v][mt.partie].l : "") + " – CS Grisolles – " + w + (io ? "\nMotif : " + (mt.motif || "—") + (mt.inter ? " – " + mt.inter : "") : "") + (mt.equipe ? "\nÉquipe d’astreinte : " + teamLbl(mt.equipe) : "") + "\nValidé par : " + (mt.by || "—") + "\nDate : " + (mt.at ? new Date(ms(mt.at)).toLocaleString("fr-FR") : "—") + "\n",
    bad = "",
    un = "",
    det = "",
    last = "";
  E.forEach(function(e) {
    var r = its[e.k],
      lb = e.l.replace(/^=/, "");
    if (!r || !r.s) un += "  • " + lb + " (" + e.sec + ")\n";
    else if (r.s != "ok") bad += "  • " + lb + " (" + e.sec + ") : " + (r.s == "hs" ? "HS" : "MANQUE") + (r.n ? " – " + r.n : "") + (r.by ? " [" + r.by + "]" : "") + "\n"
  });
  var pp = partic(E, its);
  if (pp.length) o += "Participants : " + pp.join(", ") + "\n";
  o += "\nAnomalies :\n" + (bad || "  Aucune\n");
  if (un) o += "\nNon contrôlés :\n" + un;
  if (mt.general) o += "\nRemarque : " + mt.general + "\n";
  E.forEach(function(e) {
    if (e.sec != last) {
      last = e.sec;
      det += "\n" + e.sec + "\n"
    }
    var r = its[e.k],
      vi = e.l.charAt(0) == "=",
      lb = e.l.replace(/^=/, "");
    det += "  " + (!r || !r.s ? "○ " : r.s == "ok" ? "✔ " : r.s == "hs" ? "✖ HS – " : "✖ MANQUE – ") + lb + (vi ? (r && r.n ? " : " + r.n : "") : (r && r.n ? " (" + r.n + ")" : "")) + (r && r.s && r.by ? " · " + r.by + " · " + fmt(r.at) : "") + "\n"
  });
  return o + "\nDÉTAIL COMPLET\n" + det
}

function valider() {
  if (!db) return;
  var msg = document.getElementById("msg"),
    btn = document.getElementById("cp");
  if (by.trim().length < 2) {
    var bi = document.getElementById("by");
    bi.style.borderColor = "var(--ko)";
    bi.scrollIntoView({
      block: "center"
    });
    bi.focus();
    msg.innerHTML = "<p><small>Indiquez votre nom avant de valider.</small></p>";
    return
  }
  var v = cur,
    EO2 = secOrder(cur, part, Object.keys(secs(cur))),
    E = lvlFirst(ents(v).filter(function(e) {
      return inScope(e.sec)
    }).sort(function(a, b) {
      return EO2.indexOf(a.sec) - EO2.indexOf(b.sec)
    })),
    nb = 0,
    nc = 0,
    full = {},
    anom = {};
  E.forEach(function(e) {
    var r = items[e.k] || {},
      o = {
        l: e.l.replace(/^=/, ""),
        sec: e.sec,
        s: r.s || "",
        n: r.n || "",
        by: r.by || "",
        at: ms(r.at) || null
      };
    full[e.k] = o;
    if (!r.s) nc++;
    else if (r.s != "ok") {
      nb++;
      anom[e.k] = o
    }
  });
  if (mode == "inop" && !meta.motif) {
    msg.innerHTML = "<p><small>⚠ Choisissez le motif de l’inventaire inopiné (en haut de la fiche).</small></p>";
    var mo = document.getElementById("motifs");
    if (mo) mo.scrollIntoView({
      block: "center"
    });
    return
  }
  var on = others(),
    nok = E.length - nb - nc,
    A = E.filter(function(e) {
      return anom[e.k]
    }),
    U = E.filter(function(e) {
      return !full[e.k].s
    }),
    sansP = A.filter(function(e) {
      return !full[e.k].n
    }).length,
    lbl = function(e) {
      return esc(e.l.replace(/^=/, ""))
    };
  var h = '<div class="sh" role="dialog" aria-modal="true"><h2>' + (mode == "appro" ? "Valider le contrôle ?" : "Valider l’inventaire ?") + '</h2><div><b>' + esc(v) + '</b>' + (part && PARTS[v] ? ' · ' + esc(PARTS[v][part].l) : '') + (mode == "inop" ? ' · <span style="color:#5b4b8a;font-weight:700">⚡ Inopiné</span> – ' + esc(meta.motif || "") + (meta.inter ? ' – ' + esc(meta.inter) : '') : mode == "appro" ? ' · <span style="color:#2f6f73;font-weight:700">🔧 Contrôle approfondi</span>' : ' · semaine ' + esc(W.split("-S")[1])) + '<br><small>Validé par : <b>' + esc(by) + '</b></small>' + (function(pp) {
    return pp.length ? '<br><small>Participants : ' + esc(pp.join(", ")) + '</small>' : ''
  })(partic(E, items)) + '</div>';
  h += '<div class="k"><span style="background:var(--ok)">✔ ' + nok + ' OK</span><span style="background:' + (nb ? "var(--ko)" : "#8a837c") + '">⚠ ' + nb + ' anomalie' + (nb > 1 ? "s" : "") + '</span><span style="background:' + (nc ? (mode == "inop" ? "#8a837c" : "var(--wa)") : "#8a837c") + '">○ ' + nc + ' non contrôlé' + (nc > 1 ? "s" : "") + '</span></div>';
  if (on.length) h += '<div class="wa">👥 <b>' + esc(on.join(", ")) + '</b> a saisi des points sur cet engin il y a moins de 20 min. '+(part?'Valider vide uniquement les points propres à votre partie ; les sections communes (niveaux, mécanique, documents, pompe) restent pour la suite.':'Vérifiez que c’est terminé : valider vide la fiche pour tout le monde.')+'</div>';
  if (nc && mode != "inop") h += '<div class="wa">○ ' + nc + ' point' + (nc > 1 ? "s" : "") + ' n’' + (nc > 1 ? "ont" : "a") + ' pas été contrôlé' + (nc > 1 ? "s" : "") + '. ' + (nc > 1 ? "Ils seront notés" : "Il sera noté") + ' « non contrôlé » dans le rapport.</div>';
  if (nc && mode != "hebdo") h += '<div class="wa">Contrôle partiel : ' + (nok + nb) + ' / ' + E.length + ' points vus. Les autres ne sont pas comptés comme anomalies.</div>';
  if (sansP) h += '<div class="wa">✎ ' + sansP + ' anomalie' + (sansP > 1 ? "s" : "") + ' sans précision. Vous pouvez revenir ajouter la quantité ou la panne.</div>';
  if (nb) {
    h += '<b style="color:var(--ko)">Anomalies</b><ul>';
    A.forEach(function(e) {
      var o = full[e.k];
      h += '<li><b style="color:' + (o.s == "hs" ? "var(--ko)" : "var(--wa)") + '">' + (o.s == "hs" ? "HS" : "MANQUE") + '</b> – ' + lbl(e) + ' <small>(' + esc(e.sec) + ')</small>' + (o.n ? '<br><small>« ' + esc(o.n) + ' »</small>' : '') + '</li>'
    });
    h += '</ul>'
  } else h += '<p style="color:var(--ok);margin:6px 0"><b>Aucune anomalie (RAS).</b></p>';
  if (nc) {
    var bySec = {};
    U.forEach(function(e) {
      (bySec[e.sec] = bySec[e.sec] || []).push(e)
    });
    h += '<details' + (nc <= 8 ? " open" : "") + '><summary><b>Non contrôlés (' + nc + ')</b></summary><ul>';
    Object.keys(bySec).forEach(function(sc) {
      h += '<li><small><b>' + esc(sc) + '</b> : ' + bySec[sc].map(lbl).join(", ") + '</small></li>'
    });
    h += '</ul></details>'
  }
  if (meta.brouillon) h += '<p style="margin:6px 0"><small>Remarque : « ' + esc(meta.brouillon) + ' »</small></p>';
  h += '<p style="margin:8px 0 0"><small>🔒 Une fois validé, l’inventaire ne pourra plus être modifié.</small></p><div class="bt"><button class="btn" id="cfno">← Revenir à la fiche</button><button class="btn pri" id="cfok" style="font-weight:700">Confirmer et valider</button></div></div>';
  var ov = document.createElement("div");
  ov.id = "cf";
  ov.innerHTML = h;
  var old = document.getElementById("cf");
  if (old) old.remove();
  document.body.appendChild(ov);
  msg.innerHTML = "";

  function close() {
    ov.remove();
    document.removeEventListener("keydown", esck)
  }

  function esck(e) {
    if (e.key == "Escape") close()
  }
  document.addEventListener("keydown", esck);
  ov.onclick = function(e) {
    if (e.target === ov) close()
  };
  document.getElementById("cfno").onclick = close;
  document.getElementById("cfok").onclick = function() {
    close();
    commitVal(v, E, nb, nc, full, anom)
  }
}

function commitVal(v, E, nb, nc, full, anom) {
  if (!db || cur !== v) return;
  var now = Date.now(),
    mt = {
      veh: v,
      week: W,
      by: by,
      t: now,
      nbad: nb,
      nunch: nc,
      general: meta.brouillon || "",
      type: mode == "inop" ? "inopine" : mode == "appro" ? "approfondi" : "hebdo"
    };
  if (part) mt.partie = part;
  var eq0 = teamNow();
  if (eq0) mt.equipe = eq0;
  if (mode == "inop") {
    mt.motif = meta.motif || "";
    mt.inter = meta.inter || ""
  }
  var vu = Object.keys(full).filter(function(k) {
    return full[k].s
  });
  mt.rapport = report(v, W, items, Object.assign({}, mt, {
    at: now
  }));
  var mailed = !!ENV;
  var b = db.batch(),
    ar = db.collection("archives").doc();
  b.set(ar, Object.assign({}, mt, {
    at: TS(),
    anom: anom,
    vu: vu
  }));
  b.set(db.collection("archdet").doc(ar.id), {
    items: full
  });

  // only the points of what was validated are cleared: with the FPTSR split in two parts,
  // a colleague working on the other part keeps his entries
  // sections shared by both parts (mechanics, documents, pump) stay for the colleague
  var KS = {},
    OS = [];
  if (part && PARTS[v]) Object.keys(PARTS[v]).forEach(function(p) {
    if (p != part) OS = OS.concat(PARTS[v][p].s)
  });
  var RS0 = {};
  ents(v).forEach(function(e) {
    RS0[e.k] = e.sec
  });
  E.forEach(function(e) {
    if (OS.indexOf(RS0[e.k] || e.sec) < 0) KS[e.k] = 1
  });
  Object.keys(items).forEach(function(k) {
    if (!part || KS[k]) b.delete(db.doc("inv/" + did(v) + "/pts/" + k))
  });
  b.set(db.doc("inv/" + did(v)), part ? {
    veh: v,
    week: W
  } : {
    veh: v,
    week: W,
    brouillon: "",
    motif: "",
    inter: ""
  }, {
    merge: true
  });
  b.commit().catch(function() {
    setSt("⚠ Archivage refusé par la base : prévenez le responsable.")
  });
  enqueue(payload(Object.assign({
    id: ar.id,
    items: full
  }, mt), false));
  try {
    navigator.clipboard.writeText(mt.rapport).catch(function() {})
  } catch (e) {}
  flash = (mode == "appro" ? "✔ Contrôle approfondi " : "✔ Inventaire " + (mode == "inop" ? "inopiné " : "")) + "<b>" + esc(v) + "</b> validé et archivé (" + (nb ? nb + " anomalie(s)" : "RAS") + (nc ? (mode != "hebdo" ? ", " + (E.length - nc) + "/" + E.length + " points contrôlés" : ", " + nc + " non contrôlé(s)") : "") + "). Rapport copié, consultable dans Historique." + (mailed ? "<br><small>📧 Copie par e-mail à " + esc(window.ENVOI_DEST || "l’adresse du centre") + " et au tableau Google.</small>" : "") + (navigator.onLine === false ? "<br><small>Hors réseau : il sera envoyé au retour de la connexion.</small>" : "");
  stopVeh();
  cur = null;
  items = {};
  meta = {};
  view = "home";
  mode = "hebdo";
  render();
  window.scrollTo(0, 0)
}
var hf = "";
var ENV = window.ENVOI_URL || "",
  sending = false;

function qget() {
  try {
    return JSON.parse(localStorage.getItem("inv-q") || "[]")
  } catch (e) {
    return []
  }
}

function qput(a) {
  try {
    localStorage.setItem("inv-q", JSON.stringify(a))
  } catch (e) {}
}

function etat(x) {
  return x == "ok" ? "OK" : x == "hs" ? "HS" : x == "manque" ? "MANQUE" : "Non contrôlé"
}

function ordKeys(v, its) {
  var o = ents(v, "hebdo").concat(ents(v, "appro")).map(function(e) {
      return e.k
    }),
    K = Object.keys(its);
  return K.sort(function(x, y) {
    var a = o.indexOf(x),
      b = o.indexOf(y);
    return (a < 0 ? 1e6 : a) - (b < 0 ? 1e6 : b)
  })
}

function payload(a, silent) {
  var t = rt(a) || Date.now(),
    rows = [];
  if (a.items) ordKeys(a.veh, a.items).forEach(function(k) {
    var it = a.items[k];
    rows.push([it.sec, it.l, etat(it.s), it.n || "", it.by || ""])
  });
  return {
    jeton: window.ENVOI_JETON || "",
    id: a.id || (a.veh + "_" + a.week + "_" + t),
    veh: a.veh,
    week: a.week,
    by: a.by || "",
    date: new Date(t).toISOString(),
    dateFr: new Date(t).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }),
    nbad: a.nbad || 0,
    nunch: a.nunch || 0,
    general: a.general || "",
    rapport: a.rapport || "",
    rows: rows,
    silent: !!silent,
    type: a.type == "inopine" ? "Inopiné" : a.type == "approfondi" ? "Approfondi" : "Hebdomadaire",
    motif: [a.partie && PARTS[a.veh] ? PARTS[a.veh][a.partie].l : "", a.motif, a.inter].filter(Boolean).join(" – ")
  }
}

function enqueue(p) {
  if (!ENV) return;
  var a = qget();
  if (!a.some(function(x) {
      return x.id == p.id
    })) a.push(p);
  qput(a);
  qstat();
  flushQ()
}

function qstat() {
  var n = qget().length,
    e = document.getElementById("qst");
  if (e) e.textContent = ENV && n ? "📧 " + n + " envoi(s) en attente, partira au retour du réseau" : ""
}

function flushQ() {
  if (!ENV || sending) return;
  var a = qget();
  if (!a.length) return qstat();
  sending = true;
  var p = a[0];
  fetch(ENV, {
    method: "POST",
    mode: "no-cors",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify(p)
  }).then(function() {
    qput(qget().filter(function(x) {
      return x.id != p.id
    }));
    sending = false;
    qstat();
    setTimeout(flushQ, 300)
  }).catch(function() {
    sending = false;
    qstat()
  })
}
window.addEventListener("online", flushQ);
setInterval(flushQ, 60000);
setTimeout(flushQ, 3000);

function gatherAll() {
  return Promise.all([db.collection("archives").get(), db.collection("archdet").get()]).then(function(r) {
    var det = {};
    r[1].docs.forEach(function(d) {
      det[d.id] = (d.data() || {}).items
    });
    var A = r[0].docs.map(function(d) {
      return Object.assign({
        id: d.id
      }, d.data({
        serverTimestamps: "estimate"
      }), {
        items: det[d.id] || null
      })
    });
    return Promise.all(A.map(function(a) {
      if (a.items || a.legacy) return a;
      return db.doc("archives/" + a.id + "/d/items").get().then(function(s) {
        if (s.exists) a.items = (s.data() || {}).items;
        return a
      }).catch(function() {
        return a
      })
    }))
  }).then(function(A) {
    hist.forEach(function(x) {
      if (x.at && x.rapport) A.push(x)
    });
    A.sort(function(a, b) {
      return rt(a) - rt(b)
    });
    return A
  })
}

function allHist() {
  var o = AR.slice();
  hist.forEach(function(r) {
    if (r.at && r.rapport && okRZ(ms(r.at))) o.push(r)
  });
  return o
}

function dl(name, txt, type) {
  var a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([txt], {
    type: type
  }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function() {
    URL.revokeObjectURL(a.href);
    a.remove()
  }, 1000)
}

function cq(x) {
  x = String(x == null ? "" : x);
  return /[;"\n\r]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x
}

function backup(kind, b) {
  if (!db) return;
  b.textContent = "Préparation…";
  gatherAll().then(function(A) {
    if (kind == "sync") {
      A.forEach(function(x) {
        enqueue(payload(x, true))
      });
      b.textContent = "Envoi lancé ✔ (" + A.length + " inventaires, sans e-mail)";
      return
    }
    var day = new Date().toISOString().slice(0, 10);
    if (kind == "json") {
      dl("inventaires-grisolles-" + day + ".json", JSON.stringify(A.map(function(a) {
        var o = Object.assign({}, a);
        o.date = new Date(rt(a)).toISOString();
        delete o.at;
        return o
      }), null, 1), "application/json")
    } else {
      var rows = [
        ["Date validation", "Semaine", "Engin", "Validé par", "Section", "Point", "État", "Précision", "Saisi par", "Type", "Motif"]
      ];
      var TY = function(a) {
        return [a.type == "inopine" ? "Inopiné" : a.type == "approfondi" ? "Approfondi" : "Hebdomadaire", [a.partie && PARTS[a.veh] ? PARTS[a.veh][a.partie].l : "", a.motif, a.inter].filter(Boolean).join(" – ")]
      };
      A.forEach(function(a) {
        var d = new Date(rt(a)).toLocaleString("fr-FR");
        if (a.items) {
          ordKeys(a.veh, a.items).forEach(function(k) {
            var it = a.items[k];
            rows.push([d, a.week, a.veh, a.by, it.sec, it.l, it.s == "ok" ? "OK" : it.s == "hs" ? "HS" : it.s == "manque" ? "MANQUE" : "Non contrôlé", it.n, it.by].concat(TY(a)))
          })
        } else rows.push([d, a.week, a.veh, a.by, "", "(ancien format : voir rapport)", "", "", ""]);
        if (a.general) rows.push([d, a.week, a.veh, a.by, "Remarque générale", a.general, "", "", ""])
      });
      dl("inventaires-grisolles-" + day + ".csv", "\ufeff" + rows.map(function(r) {
        return r.map(cq).join(";")
      }).join("\r\n"), "text/csv;charset=utf-8")
    }
    b.textContent = "Téléchargé ✔ (" + A.length + " inventaires)"
  }).catch(function() {
    b.textContent = "Échec : réseau indisponible"
  })
}

function renderCas(m) {
  m.onclick = null;
  m.oninput = null;
  var z = zone(W),
    d = CS[W],
    D = wkDates(W),
    h = '<div class="card" style="border-left:5px solid #3f7d4e"><h2 style="margin-top:0">🧹 Nettoyage du casernement</h2><small>Ce week-end · S' + W.split("-S")[1] + ' (' + dfr(D.sat, {
      day: "numeric"
    }) + '–' + dfr(D.sun, {
      day: "numeric",
      month: "short"
    }) + ')</small><div style="font-size:1.35rem;font-weight:700;margin:6px 0">' + esc(z) + '</div>';
  if (d) {
    h += '<div style="color:var(--ok)">✔ Fait par <b>' + esc(d.by || "—") + '</b> le ' + esc(fmt(ms(d.at) || d.t)) + '</div>' + (d.pb ? '<div style="color:var(--ko)">⚠ ' + esc(d.pb) + '</div>' : '') + (d.rem ? '<small>« ' + esc(d.rem) + ' »</small>' : '') + '<br><small>🔒 Validé : ne peut plus être modifié.</small>'
  } else {
    h += '<div id="cnm"></div><label style="margin-top:10px">Problème à signaler (facultatif)</label><input id="cpb" placeholder="Ex. : plus de produit sol, ampoule HS…"><label style="margin-top:8px">Remarque (facultatif)</label><textarea id="crem" rows="2"></textarea><div id="cmsg"></div><button class="btn pri" id="cval" style="width:100%;margin-top:10px">Nettoyage fait – valider</button>'
  }
  h += '</div><div class="card"><h2 style="margin-top:0">Prochains week-ends</h2>';
  for (var j = 1; j <= 6; j++) {
    var w = week(new Date(D.sat.getTime() + j * 7 * 864e5));
    h += '<div class="h"><b>S' + w.split("-S")[1] + '</b> <small>' + dfr(wkDates(w).sat, {
      day: "numeric",
      month: "short"
    }) + '</small> · ' + esc(zone(w)) + '</div>'
  }
  var past = Object.keys(CS).filter(function(k) {
    return k != W
  }).sort().reverse();
  h += '</div><div class="card"><h2 style="margin-top:0">Nettoyages faits</h2>' + (past.length ? '' : '<small>Aucun pour le moment.</small>');
  past.forEach(function(k) {
    var x = CS[k];
    h += '<div class="h"><b>S' + k.split("-S")[1] + ' ' + k.split("-S")[0] + '</b> · ' + esc(x.zone || zone(k)) + '<br><small>' + esc(x.by || "—") + ' · ' + esc(fmt(ms(x.at) || x.t)) + '</small>' + (x.pb ? '<br><small style="color:var(--ko)">⚠ ' + esc(x.pb) + '</small>' : '') + (x.rem ? '<br><small>« ' + esc(x.rem) + ' »</small>' : '') + '</div>'
  });
  m.innerHTML = h + '</div>';
  nameBox("cnm");
  var bv = document.getElementById("cval");
  if (bv) bv.onclick = function() {
    if (!db) return;
    if (by.trim().length < 2) {
      nameWarn();
      return
    }
    var rec = {
      zone: z,
      week: W,
      by: by,
      t: Date.now(),
      at: TS(),
      pb: document.getElementById("cpb").value.trim(),
      rem: document.getElementById("crem").value.trim()
    };
    bv.disabled = true;
    db.doc("casernement/" + W).set(rec).catch(function() {
      var c = document.getElementById("cmsg");
      if (c) c.innerHTML = '<p><small style="color:var(--ko)">⚠ Déjà validé par quelqu’un d’autre, ou refusé par la base.</small></p>';
      bv.disabled = false
    });
    buzz(25);
    var txt = "NETTOYAGE CASERNEMENT – CS Grisolles – " + W + "\nZone : " + z + "\nFait par : " + by + "\nDate : " + new Date().toLocaleString("fr-FR") + (rec.pb ? "\n\nProblème signalé : " + rec.pb : "") + (rec.rem ? "\nRemarque : " + rec.rem : "");
    enqueue({
      jeton: window.ENVOI_JETON || "",
      id: "CAS_" + W,
      veh: "Casernement – " + z,
      week: W,
      by: by,
      date: new Date().toISOString(),
      dateFr: new Date().toLocaleString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }),
      nbad: rec.pb ? 1 : 0,
      nunch: 0,
      general: rec.rem,
      rapport: txt,
      rows: [],
      silent: false,
      type: "Casernement",
      motif: z
    })
  }
}
var planFrom = null,
  isAdm = false,
  admBy = "",
  uid = null,
  wantAdm = /[?&#]admin\b/i.test(location.search + location.hash),
  cfDel = null;

function goTo(el) {
  if (!el) return false;
  if (el.dataset.cas !== undefined) {
    view = "cas";
    cur = null;
    stopVeh();
    render();
    window.scrollTo(0, 0);
    return true
  }
  var v = el.dataset.go;
  if (!v) return false;
  var w = el.dataset.w || W;
  flash = "";
  view = "check";
  mode = "hebdo";
  open(v);
  if (PARTS[v]) part = el.dataset.p || null;
  planFrom = w != W ? w : null;
  render();
  window.scrollTo(0, 0);
  return true
}

function bub(t, w, ok, col) {
  return '<button class="go" data-go="' + esc(t.v) + '"' + (t.p ? ' data-p="' + t.p + '"' : '') + ' data-w="' + esc(w) + '" style="background:' + col + '">' + (ok ? "✔ " : "") + esc(plabel(t)) + '</button>'
}

function cbub(w) {
  return '<button class="go" data-cas="" data-w="' + esc(w) + '" style="background:' + (CS[w] ? "var(--ok)" : "#3f7d4e") + '">🧹 ' + (CS[w] ? "✔ " : "") + esc(zone(w)) + '</button>'
}

function renderAdmin(m) {
  m.onclick = null;
  m.oninput = null;
  var base = location.origin + location.pathname,
    h = '';
  if (!isAdm) {
    h = '<div class="card" style="border-left:5px solid var(--red)"><h2 style="margin-top:0">⚙️ Mode administrateur</h2><small>Réservé aux responsables. Le code administrateur est vérifié par la base ; une fois accepté, <b>cet appareil</b> reste administrateur.</small><div id="anm"></div><label style="margin-top:8px">Code administrateur</label><input id="acode" type="password" autocomplete="off"><div id="amsg" style="color:var(--ko);font-size:.9rem;margin-top:6px"></div><button class="btn pri" id="ago" style="width:100%;margin-top:10px">Activer sur cet appareil</button></div>';
    m.innerHTML = h;
    nameBox("anm");
    document.getElementById("ago").onclick = function() {
      var c = document.getElementById("acode").value,
        mg = document.getElementById("amsg");
      if (by.trim().length < 2) {
        nameWarn();
        mg.textContent = "Indiquez votre nom.";
        return
      }
      if (!c || !db || !uid) {
        mg.textContent = !uid ? "Connexion à la base en cours…" : "Saisissez le code.";
        return
      }
      var b = this;
      b.disabled = true;
      b.textContent = "Vérification…";
      db.doc("admins/" + uid).set({
        cle: c,
        by: by,
        at: TS()
      }).then(function() {
        buzz(25)
      }).catch(function() {
        b.disabled = false;
        b.textContent = "Activer sur cet appareil";
        mg.textContent = "⚠ Code administrateur incorrect."
      })
    };
    return
  }
  h = '<div class="card" style="border-left:5px solid var(--ok)"><h2 style="margin-top:0">⚙️ Administration</h2><small>Mode administrateur actif sur cet appareil' + (admBy ? ' (' + esc(admBy) + ')' : '') + '. Version de l’application : <b>' + APPV + '</b>.</small>';
  h += '<label style="margin-top:10px">Lien à donner aux sapeurs (utilisateurs)</label><div class="row"><input readonly value="' + esc(base) + '"><button class="btn" data-cp="' + esc(base) + '" style="flex:0 0 auto">Copier</button></div>';
  h += '<label style="margin-top:8px">Lien administrateur (à garder pour les responsables)</label><div class="row"><input readonly value="' + esc(base + '?admin') + '"><button class="btn" data-cp="' + esc(base + '?admin') + '" style="flex:0 0 auto">Copier</button></div></div>';
  h += '<div class="card"><h2 style="margin-top:0">Sauvegardes</h2><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn" data-b="csv">⬇ Tableau Excel (.csv)</button><button class="btn" data-b="json">⬇ Sauvegarde complète (.json)</button>' + (ENV ? '<button class="btn" data-b="sync">📊 Recopier tout dans le tableau Google</button>' : '') + '</div></div>';
  h += '<div class="card"><h2 style="margin-top:0">Points ajoutés aux listes</h2><small>Ajoutés à la section « Ajouts » de l’engin, pour tous.</small><div class="row" style="margin-top:8px"><select id="aveh">' + veh().map(function(v) {
    return '<option>' + esc(v) + '</option>'
  }).join("") + '</select></div><div class="row" style="margin-top:6px"><input id="apt" placeholder="Ex. : Lot brûlés"><button class="btn" id="aadd" style="flex:0 0 auto">Ajouter</button></div>';
  var any = false;
  veh().forEach(function(v) {
    var c = cfg[v] || [];
    if (!c.length) return;
    any = true;
    h += '<h2>' + esc(v) + '</h2>';
    c.forEach(function(x, i) {
      var k = v + "|" + i;
      h += '<div class="h" style="display:flex;align-items:center;gap:8px"><span style="flex:1">' + esc(cfgLabel(x)) + '</span><button class="btn" data-del="' + esc(k) + '" style="padding:4px 10px;font-size:.8rem' + (cfDel == k ? ';background:var(--ko);color:#fff' : '') + '">' + (cfDel == k ? "Confirmer" : "🗑 Retirer") + '</button></div>'
    })
  });
  if (!any) h += '<p><small>Aucun point ajouté.</small></p>';
  h += '</div><div class="card"><h2 style="margin-top:0">Remise à zéro des compteurs</h2><small>Repart de zéro pour les tâches faites, les inventaires en cours, les problèmes, le nettoyage, le planning et l’historique. <b>Rien n’est effacé</b> : ce qui précède la remise à zéro est seulement mis de côté, et reste dans la base, les e-mails et le tableau Google.</small>' + (RZ ? '<p style="margin:8px 0"><small>Dernière remise à zéro : <b>' + esc(new Date(RZ).toLocaleString("fr-FR")) + '</b>' + (RZby ? ' par ' + esc(RZby) : '') + '</small></p>' : '') + '<button class="btn" id="arz" style="width:100%;margin-top:8px' + (cfDel == "RZ" ? ';background:var(--ko);color:#fff' : '') + '">' + (cfDel == "RZ" ? "Confirmer la remise à zéro" : "↺ Remettre les compteurs à zéro") + '</button>' + (RZ ? '<button class="btn" id="arz0" style="width:100%;margin-top:6px">Annuler la remise à zéro (tout réafficher)</button>' : '') + '</div><div class="card"><button class="btn" id="aout">Quitter le mode administrateur sur cet appareil</button></div>';
  m.innerHTML = h;
  m.onclick = function(e) {
    var c = e.target.closest("[data-cp]");
    if (c) {
      try {
        navigator.clipboard.writeText(c.dataset.cp).then(function() {
          c.textContent = "Copié ✔"
        }, function() {})
      } catch (x) {}
      return
    }
    var bk = e.target.closest("button[data-b]");
    if (bk) {
      backup(bk.dataset.b, bk);
      return
    }
    if (e.target.closest("#aadd")) {
      var v = document.getElementById("aveh").value,
        t = document.getElementById("apt").value.trim();
      if (!t) return;
      var o = Object.assign({}, cfg);
      o[v] = (cfg[v] || []).concat([{
        id: newId(),
        l: t
      }]);
      db.doc("config/points").set(o).then(function() {
        cfg = o;
        renderAdmin(m)
      }).catch(function() {
        alertMsg("Refusé : mode administrateur non reconnu par la base.")
      });
      return
    }
    var d = e.target.closest("[data-del]");
    if (d) {
      var k = d.dataset.del;
      if (cfDel != k) {
        cfDel = k;
        renderAdmin(m);
        return
      }
      cfDel = null;
      var v2 = k.split("|")[0],
        ix = +k.split("|")[1],
        o2 = Object.assign({}, cfg);
      o2[v2] = (cfg[v2] || []).map(function(x, i) {
        return typeof x == "string" ? {
          id: "p" + ((BASE[v2] || 0) + i),
          l: x
        } : x
      }).filter(function(_, i) {
        return i != ix
      });
      db.doc("config/points").set(o2).then(function() {
        cfg = o2;
        renderAdmin(m)
      }).catch(function() {
        alertMsg("Refusé par la base.")
      });
      return
    }
    if (e.target.closest("#arz")) {
      if (cfDel != "RZ") {
        cfDel = "RZ";
        renderAdmin(m);
        return
      }
      cfDel = null;
      db.doc("config/rz").set({
        t: Date.now(),
        by: by
      }).then(function() {
        view = "home";
        flash = "↺ Compteurs remis à zéro.";
        render()
      }).catch(function() {
        alertMsg("Refusé : mode administrateur non reconnu par la base.")
      });
      return
    }
    if (e.target.closest("#arz0")) {
      db.doc("config/rz").set({
        t: 0,
        by: by
      }).then(function() {
        renderAdmin(m)
      }).catch(function() {
        alertMsg("Refusé par la base.")
      });
      return
    }
    if (e.target.closest("#aout")) {
      db.doc("admins/" + uid).delete().then(function() {
        isAdm = false;
        wantAdm = false;
        view = "home";
        render()
      })
    }
  }
}

function alertMsg(t) {
  setSt("⚠ " + t)
}
var ASTR27 = "FFF23411113412222412333312344442341111341222241233331234444234111134122224123333123444443422224123333123444423411113412222413333GGGGGGGGGGGG111341222241233331234444234111134122224123333123444421111113423333423444423411113412222412333312344442341111341222241233331234444234111134122224123333123444423411111412222414444413411113412222412333312344442341111341222241233",
  EQ = {
    "1": ["GAUBERT", "MARC S", "BORDES P", "LOUBIES", "PACHERE", "MARTINEAU", "PHILIPPE", "BOSSOT", "BANIERE"],
    "2": ["CARBONNEAUX", "AUGERE", "TERISSE", "ROBIN", "LACHETER", "MARIE G", "LE TEMPLIER", "WEBER", "SORIA"],
    "3": ["MARTY C", "GANO", "GARATE", "FLOCH", "BORDES C", "ALTIPARMAK", "GUEDJ COYCO", "POUCET", "MARTY L"],
    "4": ["BORELLO", "MARC JS", "PENA", "BABOULENE", "CABIRAN", "VAN ENGELANDT", "MONTIEL", "ROMA", "MARIE M"]
  },
  EQC = {
    "1": "#f2d600",
    "2": "#62c3e8",
    "3": "#8fd14f",
    "4": "#f0506e"
  };


function teamOn(d) {
  var u = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  if (u.getUTCFullYear() != 2027) return null;
  var i = Math.round((u - Date.UTC(2027, 0, 1)) / 864e5);
  return ASTR27.charAt(i) || null
}

function teamNow() {
  var n = new Date(Date.now() - 5 * 36e5);
  return teamOn(new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())))
}

function teamWE(w) {
  return teamOn(wkDates(w).sat)
}

function teamLbl(c) {
  return c && EQ[c] ? "Équipe " + c : c == "G" ? "Équipe mixte – voyage de l’amicale" : c == "F" ? "Pas d’équipe désignée" : "calendrier 2027 seulement"
}

function teamSub(c) {
  return c == "G" ? "Personnel de plusieurs équipes : choisissez votre nom dans la liste complète." : c == "F" ? "Pas d’équipe désignée sur le calendrier." : ""
}

function weNote(w) {
  var D = wkDates(w),
    a = teamOn(D.sat),
    b = teamOn(D.sun);
  return a && b && a != b ? "Dimanche " + dfr(D.sun, {
    day: "numeric",
    month: "long"
  }) + " : " + teamLbl(b) + "." : ""
}

function teamChip(c, small) {
  var col = EQ[c] ? EQC[c] : "#8a837c";
  return '<span class="tag" style="background:' + col + ';color:' + (c == "1" || c == "2" || c == "3" ? "#1d2a10" : "#fff") + ';' + (small ? '' : 'font-size:.9rem;padding:3px 10px') + '">👥 ' + esc(teamLbl(c)) + '</span>'
}
var doneKey = "";

function renderDone(m, a) {
  m.oninput = null;
  var an = a.anom || {},
    ks = Object.keys(an),
    pt = PARTS[cur] ? Object.keys(PARTS[cur]) : [];
  var h = '<div class="card" style="border-left:5px solid var(--ok)"><b style="font-size:1.1rem">' + esc(cur) + '</b> <small>' + esc(VD[cur] || "") + '</small>';
  if (pt.length) h += '<label style="margin-top:8px">Partie</label><div class="chips" id="parts">' + pt.map(function(k) {
    var on = part == k;
    return '<button data-pa="' + k + '" style="' + (on ? "background:var(--red);color:#fff;border-color:var(--red)" : "") + '">' + esc(PARTS[cur][k].l) + '</button>'
  }).join("") + '<button data-pa="" style="' + (!part ? "background:var(--red);color:#fff;border-color:var(--red)" : "") + '">Complet</button></div>';
  h += '<div style="margin-top:10px;font-size:1.15rem;font-weight:700;color:var(--ok)">✔ Inventaire déjà fait cette semaine</div><small>' + (a.partie && PARTS[cur] ? esc(PARTS[cur][a.partie].l) + ' · ' : '') + 'par <b>' + esc(a.by || "—") + '</b> le ' + esc(new Date(rt(a)).toLocaleString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit"
  })) + (a.equipe ? ' · ' + esc(teamLbl(a.equipe)) : '') + '</small>';
  h += '<div class="k" style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0"><span class="tag" style="background:' + (a.nbad ? "var(--ko)" : "var(--ok)") + ';font-size:.9rem;padding:3px 10px">' + (a.nbad ? "⚠ " + a.nbad + " anomalie" + (a.nbad > 1 ? "s" : "") : "RAS") + '</span>' + (a.nunch ? '<span class="tag" style="background:var(--wa);font-size:.9rem;padding:3px 10px">○ ' + a.nunch + ' non contrôlé' + (a.nunch > 1 ? "s" : "") + '</span>' : '') + '</div>';
  if (ks.length) h += '<ul style="margin:0 0 8px;padding-left:18px">' + ks.map(function(k) {
    var o = an[k];
    return '<li><b style="color:' + (o.s == "hs" ? "var(--ko)" : "var(--wa)") + '">' + (o.s == "hs" ? "HS" : "MANQUE") + '</b> – ' + esc(o.l) + ' <small>(' + esc(o.sec || "") + ')</small>' + (o.n ? '<br><small>« ' + esc(o.n) + ' »</small>' : '') + '</li>'
  }).join("") + '</ul>';
  h += '<small>🔒 Il a été validé et ne peut plus être modifié. Le bouton « Valider » n’est donc plus proposé.</small><br><button class="btn" id="dnr" style="margin-top:10px">📄 Voir le rapport complet</button><pre id="dnp" hidden style="margin-top:8px">' + esc(a.rapport || "") + '</pre></div>';
  h += '<div class="card"><b>Besoin de contrôler à nouveau ?</b><br><small>Après une intervention ou un doute : faites un inventaire inopiné, il sera enregistré à part.</small><button class="btn" id="dni" style="width:100%;margin-top:8px;background:#5b4b8a;color:#fff;border-color:#5b4b8a;font-weight:700">⚡ Inventaire inopiné sur ' + esc(cur) + '</button></div>';
  m.innerHTML = h;
  var pe = document.getElementById("parts");
  if (pe) pe.onclick = function(e) {
    var b = e.target.closest("[data-pa]");
    if (!b) return;
    part = b.dataset.pa || null;
    render()
  };
  document.getElementById("dnr").onclick = function() {
    var x = document.getElementById("dnp");
    x.hidden = !x.hidden;
    this.textContent = x.hidden ? "📄 Voir le rapport complet" : "Masquer le rapport"
  };
  document.getElementById("dni").onclick = function() {
    var v = cur;
    mode = "inop";
    open(v);
    render();
    window.scrollTo(0, 0)
  }
}

function archFor(v, w, t) {
  for (var i = 0; i < AR.length; i++) {
    var a = AR[i];
    if (a.veh == v && a.week == w && a.type != "inopine" && a.type != "approfondi" && (!t || (t.p ? (!a.partie || a.partie == t.p) : (!PARTS[v] || !a.partie)))) return a
  }
  return null
}

function renderHome(m) {
  m.oninput = null;
  var D = wkDates(W),
    PL = plan(W),
    tot = 0,
    done = 0,
    rows = '',
    nx = week(new Date(D.sat.getTime() + 7 * 864e5)),
    L = plist();
  PL.forEach(function(t) {
    tot++;
    var a = archFor(t.v, W, t),
      d = PB[t.v + "|" + W] || {},
      n = 0,
      k;
    for (k in d)
      if (d[k] && d[k].s) n++;
    if (a) done++;
    var st = a ? '<span class="stt" style="background:var(--ok)">✔ Fait</span><small>' + esc(a.by || "—") + ' · ' + esc(fmt(rt(a))) + ' · ' + (a.nbad ? '⚠ ' + a.nbad + ' anomalie' + (a.nbad > 1 ? "s" : "") : 'RAS') + '</small>' : n ? '<span class="stt" style="background:var(--wa)">En cours · ' + n + ' point' + (n > 1 ? "s" : "") + '</span>' : '<span class="stt" style="background:var(--red)">À faire</span>';
    rows += '<button class="task" data-go="' + esc(t.v) + '"' + (t.p ? ' data-p="' + t.p + '"' : '') + ' data-w="' + esc(W) + '">' + (PH[t.v] ? '<img src="' + PH[t.v] + '" alt="">' : '<span class="ic">🚒</span>') + '<span class="tx"><b>' + esc(t.v) + '</b><small>' + esc(t.p ? PARTS[t.v][t.p].l : (VD[t.v] || "")) + '</small>' + st + '</span><span class="chev">›</span></button>';
    if (t.x) rows += '<div class="task off"><span class="ic" style="background:rgba(0,0,0,.06)">🧴</span><span class="tx"><b>' + esc(t.x) + '</b><small>À consigner dans le cahier de suivi désinfection du VSAV.</small></span></div>'
  });
  tot++;
  var c = CS[W];
  if (c) done++;
  rows += '<button class="task" data-cas="" data-w="' + esc(W) + '"><span class="ic">🧹</span><span class="tx"><b>Nettoyage : ' + esc(zone(W)) + '</b><small>Casernement</small>' + (c ? '<span class="stt" style="background:var(--ok)">✔ Fait</span><small>' + esc(c.by || "—") + ' · ' + esc(fmt(ms(c.at) || c.t)) + (c.pb ? ' · ⚠ ' + esc(c.pb) : '') + '</small>' : '<span class="stt" style="background:#3f7d4e">À faire</span>') + '</span><span class="chev">›</span></button>';
  var h = (flash ? '<div class="card" style="border-color:var(--ok)">' + flash + '</div>' : ''),
    tw = teamWE(W);
  h += '<div class="card hero" style="border-left:5px solid var(--red)"><small>Ce week-end · semaine ' + esc(W.split("-S")[1]) + '</small><div class="ttl">' + esc(dfr(D.sat, {
    weekday: "long",
    day: "numeric"
  }) + ' – ' + dfr(D.sun, {
    weekday: "long",
    day: "numeric",
    month: "long"
  })) + '</div><div style="margin:0 0 8px">' + teamChip(tw) + (EQ[tw] ? '<br><small>' + EQ[tw].map(esc).join(" · ") + '</small>' : '') + (weNote(W) ? '<br><small style="color:var(--wa)">⚠ ' + esc(weNote(W)) + '</small>' : '') + (teamSub(tw) ? '<br><small>' + esc(teamSub(tw)) + '</small>' : '') + '<br><small>Astreinte du vendredi 20 h au lundi 5 h.</small></div><div class="bar" style="margin:0 0 4px"><i style="width:' + Math.round(100 * done / tot) + '%;background:' + (done == tot ? "var(--ok)" : "var(--red)") + '"></i></div><small>Tâches faites : <b>' + done + ' / ' + tot + '</b>' + (done == tot ? ' – tout est fait ✔' : '') + '</small>' + rows + '</div>';
  h += '<div class="card"><h2 style="margin-top:0">⚠ Problèmes ouverts</h2>' + (L.length ? L.slice(0, 3).map(function(p) {
    return '<div class="h"><b>' + esc(p.v) + '</b> · ' + esc(p.l) + ' <span class="tag" style="background:' + (p.r.s == "hs" ? "var(--ko)" : "var(--wa)") + '">' + (p.r.s == "hs" ? "HS" : "MANQUE") + '</span></div>'
  }).join("") + (L.length > 3 ? '<small>… et ' + (L.length - 3) + ' autre' + (L.length - 3 > 1 ? "s" : "") + '</small><br>' : '') : '<small>Aucun problème ouvert ✔</small><br>') + '<button class="ib" data-h2="prob" style="margin-top:8px">Voir les problèmes ›</button></div>';
  h += '<div class="card"><h2 style="margin-top:0">Astreinte de ce soir</h2>' + teamChip(teamNow()) + (EQ[teamNow()] ? '<br><small>' + EQ[teamNow()].map(esc).join(" · ") + '</small>' : '') + '<br><small>Semaine : 20 h – 5 h · jour férié : 5 h – 5 h le lendemain.</small></div>';
  h += '<div class="card"><h2 style="margin-top:0">Le week-end prochain</h2><small>S' + esc(nx.split("-S")[1]) + ' · ' + esc(dfr(wkDates(nx).sat, {
    day: "numeric"
  }) + '–' + dfr(wkDates(nx).sun, {
    day: "numeric",
    month: "short"
  })) + '</small> ' + teamChip(teamWE(nx), 1) + '<br>' + cbub(nx) + plan(nx).map(function(t) {
    return bub(t, nx, false, "#8a837c")
  }).join("") + '<br><button class="ib" data-h2="plan" style="margin-top:8px">📅 Tout le planning ›</button></div>';
  h += '<div class="card"><button class="btn" data-inop="1" style="width:100%;background:#5b4b8a;color:#fff;border-color:#5b4b8a;font-weight:700">⚡ Faire un inventaire inopiné</button><small style="display:block;margin-top:6px">Retour d’intervention, matériel utilisé… : en dehors du planning.</small></div><p style="text-align:center;margin:14px 0 4px"><small>Version ' + APPV + '</small></p>';
  m.innerHTML = h;
  m.onclick = function(e) {
    if (goTo(e.target.closest("[data-go],[data-cas]"))) return;
    var t = e.target.closest("[data-h2]");
    if (t) {
      view = t.dataset.h2;
      flash = "";
      render();
      window.scrollTo(0, 0);
      return
    }
    if (e.target.closest("[data-inop]")) {
      mode = "inop";
      view = "check";
      flash = "";
      render();
      window.scrollTo(0, 0)
    }
  }
}

function renderPlan(m) {
  var h = '<div class="card"><h2 style="margin-top:0">Planning des inventaires du week-end</h2><small>Matériel à vérifier (rouge) et zone de casernement à nettoyer (vert 🧹) chaque week-end, jusqu’à fin 2027. ✔ = fait. Touchez une bulle pour ouvrir la vérification. Les inventaires inopinés ne comptent pas.</small></div><div class="card">',
    d = wkDates(W).sat,
    mon = new Date(d.getTime() - 5 * 864e5),
    lm = "";
  for (var j = 0; j < 80; j++) {
    var dd = new Date(mon.getTime() + j * 7 * 864e5 + 3 * 864e5),
      w = week(new Date(dd.getUTCFullYear(), dd.getUTCMonth(), dd.getUTCDate()));
    if (w > "2027-S52") break;
    var D = wkDates(w),
      mm = dfr(D.sat, {
        month: "long",
        year: "numeric"
      });
    if (mm != lm) {
      lm = mm;
      h += '<h2>' + esc(mm) + '</h2>'
    }
    var past = w < W,
      curw = w == W;
    h += '<div class="h"' + (curw ? ' id="plnow" style="background:rgba(200,16,46,.08);border-radius:10px;padding:8px"' : '') + '><b>S' + w.split("-S")[1] + '</b> <small>' + dfr(D.sat, {
      weekday: "short",
      day: "numeric"
    }) + ' – ' + dfr(D.sun, {
      weekday: "short",
      day: "numeric",
      month: "short"
    }) + (curw ? ' · <b style="color:var(--red)">ce week-end</b>' : '') + '</small> ' + teamChip(teamWE(w), 1) + (weNote(w) ? ' <small style="color:var(--wa)">' + esc(weNote(w)) + '</small>' : '') + '<br>' + cbub(w) + plan(w).map(function(t) {
      var ok = doneFor(t.v, w, t),
        col = ok ? "var(--ok)" : past || curw ? "var(--red)" : "#8a837c";
      return bub(t, w, ok, col)
    }).join("") + '</div>'
  }
  m.innerHTML = h + '</div>';
  m.onclick = function(e) {
    goTo(e.target.closest(".go"))
  };
  setTimeout(function() {
    var x = document.getElementById("plnow");
    if (x) x.scrollIntoView({
      block: "center"
    })
  }, 50)
}

function renderHist(m) {
  var rows = allHist().filter(function(r) {
    return !hf || r.veh == hf
  }).sort(function(a, b) {
    var d = veh().indexOf(a.veh) - veh().indexOf(b.veh);
    return d || (rt(b) - rt(a))
  });
  var h = !isAdm ? '' : '<div class="card"><h2 style="margin-top:0">Sauvegarde de tous les inventaires</h2><small>Télécharge sur ce téléphone l’ensemble des inventaires validés, point par point. 🔒 Un inventaire validé ne peut plus être modifié ni supprimé.</small><div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn" data-b="csv">⬇ Tableau Excel (.csv)</button><button class="btn" data-b="json">⬇ Sauvegarde complète (.json)</button>' + (ENV ? '<button class="btn" data-b="sync">📊 Recopier tout dans le tableau Google</button>' : '') + '</div><small style="display:block;margin-top:6px">' + (ENV ? "Chaque inventaire validé est aussi envoyé automatiquement par e-mail et ajouté au tableau Google." : "Envoi automatique par e-mail non configuré (voir LISEZ-MOI).") + '</small></div>';
  h += '<div class="card"><div class="tabs"><button class="' + (hf ? "" : "on") + '" data-f="">Tous</button>';
  veh().forEach(function(v) {
    h += '<button class="' + (hf == v ? "on" : "") + '" data-f="' + esc(v) + '">' + esc(v) + '</button>'
  });
  h += '</div>';
  if (!rows.length) h += "<small>Aucun inventaire validé pour le moment.</small>";
  var lw = "";
  rows.forEach(function(r, i) {
    if (r.veh != lw) {
      lw = r.veh;
      h += "<h2>" + esc(r.veh) + "</h2>"
    }
    h += '<div class="h"><b>' + esc(new Date(rt(r)).toLocaleString("fr-FR", {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    })) + '</b> <small>S' + esc(String(r.week).split("-S")[1] || "") + '</small> ' + (r.type == "inopine" ? '<span class="tag" style="background:#5b4b8a">⚡ Inopiné</span> ' : '') + (r.type == "approfondi" ? '<span class="tag" style="background:#2f6f73">🔧 Approfondi</span> ' : '') + '<span class="tag" style="background:' + (r.nbad ? "var(--ko)" : "var(--ok)") + '">' + (r.nbad ? r.nbad + " anomalie(s)" : "RAS") + "</span>" + (r.nunch ? (r.type == "inopine" || r.type == "approfondi" ? ' <span class="tag" style="background:var(--mu)">contrôle partiel</span>' : ' <span class="tag" style="background:var(--wa)">' + r.nunch + " non contrôlé(s)</span>") : "") + "<br><small>" + esc(r.by || "—") + (r.motif ? " · " + esc(r.motif) + (r.inter ? " – " + esc(r.inter) : "") : "") + (r.partie && PARTS[r.veh] ? " · " + esc(PARTS[r.veh][r.partie].l) : "") + '</small><br><button class="btn" data-i="' + i + '" data-a="v" style="padding:4px 10px;font-size:.8rem">Voir le détail</button> <button class="btn" data-i="' + i + '" data-a="c" style="padding:4px 10px;font-size:.8rem">Copier</button><pre hidden></pre></div>'
  });
  m.innerHTML = h + "</div>";
  m.onclick = function(e) {
    var bk = e.target.closest("button[data-b]");
    if (bk) {
      backup(bk.dataset.b, bk);
      return
    }
    var f = e.target.closest("button[data-f]");
    if (f) {
      hf = f.dataset.f;
      renderHist(m);
      return
    }
    var b = e.target.closest("button[data-i]");
    if (!b) return;
    var r = rows[b.dataset.i];
    if (b.dataset.a == "c") {
      try {
        navigator.clipboard.writeText(r.rapport || "")
      } catch (x) {}
      b.textContent = "Copié ✔";
      return
    }
    var p = b.parentNode.querySelector("pre");
    p.textContent = r.rapport || "";
    p.hidden = !p.hidden
  }
}
render();
(function() {
  var C = window.FIREBASE_CONFIG;
  if (!C || String(C.apiKey).indexOf("COLLER") == 0) {
    setSt("Configuration Firebase manquante : voir LISEZ-MOI.txt");
    return
  }
  firebase.initializeApp(C);
  firebase.auth().signInAnonymously().then(function() {
    db = firebase.firestore();
    try {
      db.enablePersistence({
        synchronizeTabs: true
      }).catch(function() {})
    } catch (e) {}
    setSt("Données partagées en temps réel ✔ (les saisies hors réseau sont envoyées au retour de la connexion)");
    db.doc("config/rz").onSnapshot(function(s) {
      var d = s.exists ? s.data() : {};
      RZ = d.t || 0;
      RZby = d.by || "";
      applyRZ();
      if (cur && view == "check") open(cur);
      render()
    }, function() {});
    db.doc("config/points").onSnapshot(function(s) {
      cfg = s.exists ? s.data() : {};
      if (view == "check" && cur) {
        render()
      }
    }, function() {});
    db.collection("inv").onSnapshot(function(q) {
      hist = q.docs.map(function(d) {
        return d.data()
      });
      if (view == "hist") renderHist(document.getElementById("main"))
    }, function() {});
    uid = (firebase.auth().currentUser || {}).uid || null;
    if (uid) db.doc("admins/" + uid).onSnapshot(function(s) {
      isAdm = s.exists;
      admBy = s.exists ? (s.data() || {}).by || "" : "";
      tabs();
      if (view == "admin" || view == "hist" || view == "prob") render()
    }, function() {
      isAdm = false
    });
    if (wantAdm && !cur) {
      view = "admin";
      render()
    }
    startProb();
    if (cur) open(cur)
  }).catch(function() {
    setSt("Connexion impossible : vérifiez le réseau et la configuration.")
  });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function() {});
})();
