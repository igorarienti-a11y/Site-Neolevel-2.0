import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // LP Jornada de Ingresso 2027 (Ivonete, aprovada 08/12): página estática em public/lp2
  async rewrites() {
    return [
      { source: "/lp2", destination: "/lp2/index.html" },
      // Link direto do chatbot, para campanha (17/12/2026): página estática em public/chat
      { source: "/chat", destination: "/chat/index.html" },
    ];
  },
};

export default nextConfig;
