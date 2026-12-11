"use strict";
/* Adresse fixe du carnet. Elle n'est jamais lue depuis l'URL : impossible de détourner ce site vers une autre adresse. */
const CARNET = "https://claude.ai/artifact/QLGKFWMo5YBSNUHTwmafYe";

(function () {
  const $ = id => document.getElementById(id);
  const show = id => { for (const s of document.querySelectorAll("main > section")) s.hidden = s.id !== id; };
  const fromIcon = new URLSearchParams(location.search).has("app");
  let posing = false;
  try { posing = sessionStorage.getItem("carnet.pose") === "1"; } catch (e) {}

  for (const a of [$("go-link"), $("open-now")]) a.href = CARNET;

  function launch() {
    if (navigator.onLine === false) {
      show("v-off");
      window.addEventListener("online", launch, { once: true });
      return;
    }
    show("v-go");
    document.body.classList.add("leaving");
    /* replace : le bouton Retour ne ramène pas sur cette page */
    setTimeout(() => location.replace(CARNET), 120);
  }

  if (fromIcon && !posing) { launch(); return; }

  if (fromIcon && posing) {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const android = /Android/.test(ua);
    $(ios ? "steps-ios" : android ? "steps-android" : "steps-other").hidden = false;
    show("v-pose");
    /* repère effacé tout de suite : la prochaine ouverture de cette adresse, depuis l'icône, lance le carnet */
    try { sessionStorage.removeItem("carnet.pose"); } catch (e) {}
    return;
  }

  show("v-intro");
  $("pose").addEventListener("click", () => { try { sessionStorage.setItem("carnet.pose", "1"); } catch (e) {} });
})();
