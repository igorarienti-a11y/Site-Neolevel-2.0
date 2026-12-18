"use client";

import { useEffect } from "react";

// 17/12/2026 (velocidade no celular): o Typebot (~190 KB) não entra mais junto com a página.
// Carrega no primeiro gesto do visitante (rolar, tocar, mexer o mouse, teclar)
// ou 4 s depois que a página terminou de abrir, o que vier primeiro.
const GESTOS = ["scroll", "wheel", "pointerdown", "touchstart", "mousemove", "keydown"] as const;
const ESPERA_APOS_ABRIR_MS = 4000;

export function TypebotBubble() {
  useEffect(() => {
    let script: HTMLScriptElement | null = null;
    let fix: HTMLScriptElement | null = null;
    let timer: number | undefined;
    let carregado = false;

    function getCookie(name: string): string {
      const m = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
      return m ? decodeURIComponent(m[2]) : "";
    }

    function getUtm(key: string): string {
      const stored = localStorage.getItem("_utms");
      if (stored) return JSON.parse(stored)[key] || "";
      return new URLSearchParams(window.location.search).get(key) || "";
    }

    function getClickId(key: string): string {
      const params = new URLSearchParams(window.location.search);
      const utmKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
      const currentUtms: Record<string, string> = {};
      utmKeys.forEach((k) => { if (params.get(k)) currentUtms[k] = params.get(k)!; });
      if (!localStorage.getItem("_utms") && Object.keys(currentUtms).length) {
        localStorage.setItem("_utms", JSON.stringify(currentUtms));
      }
      const clickKeys = ["fbclid", "gclid", "gbraid", "wbraid", "ttclid", "msclkid"];
      const currentClicks: Record<string, string> = {};
      clickKeys.forEach((k) => { if (params.get(k)) currentClicks[k] = params.get(k)!; });
      if (Object.keys(currentClicks).length) {
        localStorage.setItem("_clickids", JSON.stringify(currentClicks));
      }
      const stored = localStorage.getItem("_clickids");
      return stored ? JSON.parse(stored)[key] || "" : "";
    }

    function pararDeEsperar() {
      GESTOS.forEach((g) => window.removeEventListener(g, carregar));
      window.removeEventListener("load", aoAbrir);
      if (timer !== undefined) window.clearTimeout(timer);
    }

    function carregar() {
      if (carregado) return;
      carregado = true;
      pararDeEsperar();

      const fbclid = getClickId("fbclid");
      const fbc = getCookie("_fbc") || (fbclid ? "fb.1." + Date.now() + "." + fbclid : "");

      const prefilledVariables = {
        utm_source: getUtm("utm_source"),
        utm_medium: getUtm("utm_medium"),
        utm_campaign: getUtm("utm_campaign"),
        utm_term: getUtm("utm_term"),
        utm_content: getUtm("utm_content"),
        FBCLID: fbclid,
        GCLID: getClickId("gclid"),
        GBRAID: getClickId("gbraid"),
        WBRAID: getClickId("wbraid"),
        TTCLID: getClickId("ttclid"),
        MSCLKID: getClickId("msclkid"),
        FBP: getCookie("_fbp"),
        FBC: fbc,
        Pagina: window.location.href,
        Referencia: document.referrer,
        Idioma: navigator.language,
        Resolucao: window.screen.width + "x" + window.screen.height,
        "Fuso Horario": Intl.DateTimeFormat().resolvedOptions().timeZone,
        Navegador: navigator.userAgent,
      };

      script = document.createElement("script");
      script.type = "module";
      script.innerHTML = `
        import Typebot from 'https://cdn.jsdelivr.net/npm/@typebot.io/js@0/dist/web.js';
        Typebot.initBubble({
          typebot: "neolevel-inscricao", // 14/12: bot recriado no Typebot da Digitha (o antigo era neolevel-inscri-o-2026-rnem254)
          prefilledVariables: ${JSON.stringify(prefilledVariables)},
          theme: {
            button: {
              backgroundColor: "#29a71a",
              customIconSrc: "${window.location.origin}/chat/botao.png" /* 14/12: ícone servido pelo próprio site */,
              size: "large",
            },
            chatWindow: { backgroundColor: "#FFFFFF" },
          },
        });
      `;
      document.body.appendChild(script);

      // 14/12/2026: troca as imagens do chat (servidor do Typebot falha em algumas conexões)
      fix = document.createElement("script");
      fix.src = "/chat/fix-imagens.js";
      document.body.appendChild(fix);
    }

    function aoAbrir() {
      timer = window.setTimeout(carregar, ESPERA_APOS_ABRIR_MS);
    }

    GESTOS.forEach((g) => window.addEventListener(g, carregar, { passive: true }));
    if (document.readyState === "complete") aoAbrir();
    else window.addEventListener("load", aoAbrir);

    return () => {
      pararDeEsperar();
      if (script?.parentNode) script.parentNode.removeChild(script);
      if (fix?.parentNode) fix.parentNode.removeChild(fix);
    };
  }, []);

  return null;
}
