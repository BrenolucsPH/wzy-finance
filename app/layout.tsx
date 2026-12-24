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
export const metadata: Metadata = {
  title: "WZY | Suas finanças, em perspectiva",
  manifest: "/manifest.webmanifest",
  description:
    "Receitas, despesas, contas recorrentes e assinaturas compartilhadas em um só lugar.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/wzy-horse.png",
  },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
// Aplica o tema escolhido antes da primeira pintura, para não piscar claro.
const themeScript = `try{if(localStorage.getItem("aurum-theme")==="dark")document.documentElement.classList.add("dark")}catch{}`;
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
