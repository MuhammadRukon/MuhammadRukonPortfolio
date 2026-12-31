import type { Metadata, ResolvingMetadata } from "next";
import { About } from "@/components/sections/about";
import { Contact } from "@/components/sections/contact";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { OffWork } from "@/components/sections/off-work";
import { Work } from "@/components/sections/work";
import { Footer } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { payload } from "@/lib/payload";

export const revalidate = 604800; // 1 week in seconds

const byOrder = <T extends { order?: number | null }>(docs: T[]) =>
  [...docs].sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity));

export async function generateMetadata(_props: object, parent: ResolvingMetadata): Promise<Metadata> {
  const { portraitCartoon } = await payload.findGlobal({ slug: "home" });
  const image = typeof portraitCartoon === "object" ? portraitCartoon : null;
  if (!image?.url) return {};
  const { openGraph, twitter } = await parent;
  const images = [{ url: image.url, alt: "Cartoon portrait of Rukon" }];
  return {
    openGraph: { ...openGraph, images },
    twitter: { ...twitter, card: "summary_large_image", images },
  } as Metadata;
}

export default async function Page() {
  const [home, projects, experiences, educations, skills] = await Promise.all([
    payload.findGlobal({ slug: "home" }),
    payload.find({ collection: "project", pagination: false }),
    payload.find({ collection: "experience", pagination: false }),
    payload.find({ collection: "education", pagination: false }),
    payload.find({ collection: "skills", pagination: false }),
  ]);
  const shownProjects = byOrder(projects.docs.filter((project) => !project.hidden));

  return (
    <>
      <Nav home={home} />
      <Hero home={home} projects={shownProjects} />
      <main>
        <About home={home} skills={skills.docs} />
        <Work projects={shownProjects} />
        <Experience
          experiences={byOrder(experiences.docs)}
          // records without an order stay off the page
          educations={byOrder(educations.docs.filter((item) => typeof item.order === "number"))}
        />
        <OffWork home={home} />
        <Contact home={home} />
      </main>
      <Footer home={home} />
    </>
  );
}
