import type { Metadata } from "next";
import localFont from "next/font/local";
import LayoutBase from "./components/LayoutBase";
import "./assets/sass/app.sass";
import "./assets/styles/globals.css";

const geistSans = localFont({
  src: "./assets/fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./assets/fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_BASE_URL!),
  title: "Music Box",
  icons: ["/favicon.ico"],
  keywords: "solana,nft,mint,music,videos",
  description: "Music Box by Mutants On SOL Crew",
  applicationName: "Music Box",
  authors: [{ name: "MOSC" }],
  creator: "Mohsin Uddin",
  publisher: "MOSC",
  openGraph: {
    title: "Music Box",
    images: ["/banner.png"],
    description: "Music Box by Mutants On SOL Crew",
  },
  twitter: {
    card: "summary_large_image",
    site: "@mutantsonsol",
    creator: "@MohsinU75216274",
    title: "Music Box",
    description: "Music Box by Mutants On SOL Crew",
    images: ["/banner.png"],
  },
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/en-US",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <LayoutBase>{children}</LayoutBase>
      </body>
    </html>
  );
}
