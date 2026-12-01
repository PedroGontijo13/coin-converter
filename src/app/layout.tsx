import type { Metadata } from "next";
import { Bodoni_Moda, Hanken_Grotesk } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const display = Bodoni_Moda({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const body = Hanken_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-DTXECVXZT7";

export const metadata: Metadata = {
  title: "Conversor de Moedas Online | Cotação Atualizada",
  description: "Converta entre mais de 150 moedas com a cotação do dia. Dólar, euro, libra, real e outras, com gráfico dos últimos 30 dias. Gratuito e sem cadastro.",
  keywords: ["conversor de moedas", "câmbio monetário", "taxa de câmbio", "conversor dólar real", "conversor euro", "conversor libra esterlina", "usd", "brl", "usd/brl"],
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable}`}>
      <head>
        <Script
          strategy="afterInteractive"
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_ID}');
          `}
        </Script>

        {/* Google AdSense */}
        <meta
          name="google-adsense-account"
          content="ca-pub-1090803132810319"
        />
        <Script
          strategy="lazyOnload"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1090803132810319`}
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
