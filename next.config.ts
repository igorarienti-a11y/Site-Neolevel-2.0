import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // LP Jornada de Ingresso 2027 (Ivonete, aprovada 08/12): página estática em public/lp2
  async rewrites() {
    return [{ source: "/lp2", destination: "/lp2/index.html" }];
  },
};

export default nextConfig;
