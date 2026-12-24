import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Usado só no navegador; no servidor, o pacote cita um SDK opcional da AWS.
  serverExternalPackages: ["exceljs"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "same-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};
export default nextConfig;
