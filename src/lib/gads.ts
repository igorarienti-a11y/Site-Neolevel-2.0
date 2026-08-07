// Ação de conversão "Lead Formulario Site" (id 7712573914) da conta Google Ads 568-905-2876.
// Tag base AW-18293573385 é carregada no layout; aqui só o evento.
export const GADS_LEAD_SEND_TO = "AW-18293573385/nTGaCNqT0t0cEImOh5NE";

export function reportGadsLead(eventId: string) {
  if (typeof window === "undefined") return;
  const gtag = (window as any).gtag;
  if (typeof gtag !== "function") return;
  gtag("event", "conversion", {
    send_to: GADS_LEAD_SEND_TO,
    transaction_id: eventId,
  });
}
