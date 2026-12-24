import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { headers } from "next/headers";
import "./globals.css";
const geist = localFont({
  src: "./fonts/geist.woff2",
  weight: "100 900",
  variable: "--font-geist",
  display: "swap",
});
const title = "WZY | Suas finanças, em perspectiva",
  description =
    "Receitas, despesas, contas recorrentes e assinaturas compartilhadas em um só lugar.";
/** Endereço público, usado nos links de compartilhamento. */
function publicOrigin() {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  try {
    return new URL(
      process.env.APP_ORIGIN ||
        (host ? "https://" + host : "http://localhost:3000"),
    );
  } catch {
    return new URL("http://localhost:3000");
  }
}
export const metadata: Metadata = {
  metadataBase: publicOrigin(),
  title,
  description,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "WZY",
    title,
    description,
    images: [{ url: "/icons/compartilhar.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ecf6f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1518" },
  ],
};
// Decide o tema antes da primeira pintura, para não piscar: vale a escolha
// salva e, na primeira visita, a preferência do aparelho.
const themeScript = `try{const t=localStorage.getItem("aurum-theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch{}`;
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="pt-BR" className={geist.variable} suppressHydrationWarning>
      <head>
        <script
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
