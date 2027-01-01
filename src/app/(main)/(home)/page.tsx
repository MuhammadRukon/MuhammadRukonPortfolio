import { About } from "@/components/sections/about";
import { ContactFallback } from "@/components/sections/contact";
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
      {/* switched off while the menu or the contact panel is open; isolated so that nothing in
          it can rise above the header */}
      <div id="page" className="isolate">
        <Hero home={home} projects={shownProjects} />
        <main>
          <About home={home} skills={skills.docs} />
          <Work projects={shownProjects} />
          <Experience
            experiences={byOrder(experiences.docs)}
            // records without an order stay off the page
            educations={byOrder(
              educations.docs.filter((item) => typeof item.order === "number")
            )}
          />
          <OffWork home={home} />
          <ContactFallback home={home} />
        </main>
        <Footer home={home} />
      </div>
    </>
  );
}
