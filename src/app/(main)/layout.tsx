import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import { Reveal } from "@/components/site/reveal";
import "./globals.css";

const font = Host_Grotesk({ subsets: ["latin"] });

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

// Runs before first paint. Dark unless the visitor picked light. `js` turns on the hidden
// starting states; it is dropped again if the reveal script never arrives.
const boot = `(function(){var d=document.documentElement,t;try{t=localStorage.getItem("rukon-look")}catch(e){}d.dataset.theme=t==="light"?"light":"dark";d.classList.add("js");function f(){if(window.__reveal)return;if(document.hidden)return setTimeout(f,4000);d.classList.remove("js")}setTimeout(f,4000)})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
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
