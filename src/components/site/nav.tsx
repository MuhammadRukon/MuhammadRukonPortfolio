import type { Home } from "@payload-types";
import { Contact } from "@/components/sections/contact";
import { socialLinks } from "./footer";
import { Header } from "./header";

/** The fixed header with the two layers it opens. Only links go to the browser, not the record. */
export function Nav({ home }: { home: Home }) {
  return <Header links={socialLinks(home)} contact={<Contact home={home} />} />;
}
