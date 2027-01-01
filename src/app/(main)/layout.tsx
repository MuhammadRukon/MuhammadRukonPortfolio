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
// reveal.tsx once the page is ready, or here in time to be gone by 4s whatever happened to the
// other scripts. `out` is its name leaving first, timed from the frame it starts in.
// __lifted, which starts the hero's text, resolves there too: the text's own delay then ends as
// the columns clear. `drawn` stays: the loader has drawn the hero's lines. `to-contact`: see globals.css.
const boot = `(function(){var w=window,d=document,c=d.documentElement.classList,up;c.add("js","motion");
function late(){if(!w.__reveal)c.remove("motion")}
function lift(){performance.mark("lift");c.remove("out");c.replace("loading","lifting");setTimeout(function(){c.remove("lifting")},700);try{sessionStorage.setItem("loaded","1")}catch(e){}late()}
w.__lifted=new Promise(function(r){up=r});
w.__lift=function(){if(!c.contains("loading")||c.contains("out"))return;c.add("out");requestAnimationFrame(function(){requestAnimationFrame(function(){up();setTimeout(lift,matchMedia("(prefers-reduced-motion: reduce)").matches?0:200)})})};
try{if(!sessionStorage.getItem("loaded"))c.add("loading","drawn")}catch(e){}
var on=c.contains("loading");if(!on)up();else d.documentElement.style.setProperty("--full",innerWidth+"px");if(location.hash=="#contact")c.add("to-contact");
function f(){if(d.hidden&&(!w.__reveal||c.contains("loading")))return setTimeout(f,4000);if(c.contains("loading"))w.__lift();else late()}setTimeout(f,on?3600:4000)})()`;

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
