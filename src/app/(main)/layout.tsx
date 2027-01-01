import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import { Loader } from "@/components/site/loader";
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

// Runs before first paint. `js` stays for the life of the page; `motion` turns on the hidden
// starting states and is dropped if the reveal script is late.
// `loading` shows the loader, on the first page of a session only, until __lift() is called: by
// reveal.tsx once the page is ready, or here after 4s whatever happened to the other scripts.
const boot = `(function(){var w=window,d=document,c=d.documentElement.classList,up;c.add("js","motion");
w.__lifted=new Promise(function(r){up=r});
w.__lift=function(){if(c.contains("loading")){c.replace("loading","lifting");performance.mark("lift");try{sessionStorage.setItem("loaded","1")}catch(e){}setTimeout(function(){c.remove("lifting")},650)}up()};
try{if(!sessionStorage.getItem("loaded"))c.add("loading")}catch(e){}
if(!c.contains("loading"))up();
function f(){if(d.hidden&&(!w.__reveal||c.contains("loading")))return setTimeout(f,4000);w.__lift();if(!w.__reveal)c.remove("motion")}setTimeout(f,4000)})()`;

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
        <Loader />
        {children}
        <Reveal />
      </body>
    </html>
  );
}
