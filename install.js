(function() {
  var ua = navigator.userAgent || "",
    el = document.getElementById("inst");
  var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform == "MacIntel" && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|Snapchat|WhatsApp|LinkedInApp|GSA\//.test(ua) || (android && /; wv\)/.test(ua)) || (ios && !/Safari\//.test(ua));
  var dp = null,
    K = "inv-inst-later";

  function later() {
    try {
      return Date.now() - (+localStorage.getItem(K) || 0) < 3 * 864e5
    } catch (e) {
      return false
    }
  }

  function hide() {
    el.innerHTML = "";
    el.style.display = "none"
  }

  function show(h) {
    el.style.display = "block";
    el.innerHTML = '<div class="card" style="border:2px solid var(--red)">' + h + '<div style="margin-top:8px;text-align:right"><button class="btn" id="instno" style="padding:4px 10px;font-size:.8rem">Plus tard</button></div></div>';
    var n = document.getElementById("instno");
    if (n) n.onclick = function() {
      try {
        localStorage.setItem(K, Date.now())
      } catch (e) {}
      hide()
    }
  }
  var url = location.href.split("#")[0];

  function copyBtn() {
    return '<button class="btn" id="instcp" style="margin-top:6px">📋 Copier le lien</button>'
  }

  function bindCopy() {
    var b = document.getElementById("instcp");
    if (b) b.onclick = function() {
      try {
        navigator.clipboard.writeText(url).then(function() {
          b.textContent = "Lien copié ✔"
        }, function() {
          prompt("Copiez ce lien :", url)
        })
      } catch (e) {
        prompt("Copiez ce lien :", url)
      }
    }
  }
  var T = '<b style="font-size:1.05rem">📲 Installer l’application sur ce téléphone</b><br>';

  function render() {
    if (standalone) {
      hide();
      return
    }
    if (inApp) {
      if (android) {
        var i = "intent://" + url.replace(/^https?:\/\//, "") + "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(url) + ";end";
        show(T + '<small>Ce lien est ouvert dans une autre application (WhatsApp, SMS, Messenger…). Pour l’installer, ouvrez-le dans Chrome :</small><br><a class="btn pri" href="' + i + '" style="display:inline-block;margin-top:8px;text-decoration:none">Ouvrir dans Chrome</a>')
      } else {
        show(T + '<small>Ce lien est ouvert dans une autre application. Pour l’installer, il faut l’ouvrir dans <b>Safari</b> :<br>touchez <b>⋯</b> ou <b>⬆</b> puis « <b>Ouvrir dans Safari</b> ».<br>Sinon : copiez le lien, ouvrez Safari et collez-le dans la barre d’adresse.</small><br>' + copyBtn());
        bindCopy()
      }
      return
    }
    if (later()) return hide();
    if (dp) {
      show(T + '<small>Une icône sera ajoutée sur l’écran d’accueil, comme une vraie application.</small><br><button class="btn pri" id="instgo" style="width:100%;margin-top:8px;font-size:1.1rem">Installer</button>');
      document.getElementById("instgo").onclick = function() {
        var p = dp;
        dp = null;
        p.prompt();
        (p.userChoice || Promise.resolve({})).then(function(c) {
          if (c.outcome == "accepted") done();
          else render()
        })
      };
      return
    }
    if (ios) {
      show(T + '<div style="font-size:.95rem;line-height:1.7">1. Touchez <b>Partager</b> <span style="display:inline-block;border:1px solid var(--bd);border-radius:6px;padding:0 6px">⬆︎</span> (en bas de l’écran, ou en haut sur iPad)<br>2. Faites défiler et touchez <b>« Sur l’écran d’accueil »</b> <span style="display:inline-block;border:1px solid var(--bd);border-radius:6px;padding:0 6px">⊞</span><br>3. Touchez <b>Ajouter</b> en haut à droite</div>' + (/iPhone|iPod/.test(ua) ? '<div id="instarrow" style="position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 6px);transform:translateX(-50%);font-size:2.4rem;z-index:60;animation:bob 1s ease-in-out infinite;pointer-events:none">⬇︎</div>' : ''));
      return
    }
    if (android) {
      show(T + '<small>Dans Chrome : menu <b>⋮</b> en haut à droite, puis « <b>Installer l’application</b> » ou « <b>Ajouter à l’écran d’accueil</b> ».</small>');
      return
    }
    hide()
  }

  function done() {
    standalone = true;
    el.style.display = "block";
    el.innerHTML = '<div class="card" style="border-color:var(--ok)">✔ Application installée : retrouvez l’icône « Inventaire » sur l’écran d’accueil.</div>';
    setTimeout(hide, 8000)
  }
  window.addEventListener("beforeinstallprompt", function(e) {
    e.preventDefault();
    dp = e;
    render()
  });
  window.addEventListener("appinstalled", done);
  render();
  // Chrome peut mettre quelques secondes à proposer l'installation : on n'affiche les consignes manuelles Android qu'après ce délai
  if (android && !inApp && !standalone && !dp) {
    el.style.display = "none";
    setTimeout(function() {
      if (!dp) render()
    }, 3500)
  }
})();
