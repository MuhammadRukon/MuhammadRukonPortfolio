import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import { Reveal } from "@/components/site/reveal";
import "./globals.css";

// optional: never swapped in after text is already on screen
const font = Host_Grotesk({ subsets: ["latin"], display: "optional" });

const title = "Muhammad Sheikh Rukon, software engineer";
const description =
  "I build production web apps that thousands of brands and millions of players use";

export const metadata: Metadata = {
  metadataBase: new URL("https://rukon-swe.vercel.app"),
  title,
  description,
  openGraph: { title, description, type: "website", url: "/" },
  twitter: { card: "summary_large_image", title, description },
};

// Runs before first paint. `js` stays for the life of the page; `motion` turns on the hidden
// starting states and is dropped if the reveal script is late.
const boot = `(function(){var d=document.documentElement;d.classList.add("js","motion");function f(){if(window.__reveal)return;if(document.hidden)return setTimeout(f,4000);d.classList.remove("motion")}setTimeout(f,4000)})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body className={`${font.className} antialiased`}>
        {children}
        <Reveal />
      </body>
    </html>
  );
}
