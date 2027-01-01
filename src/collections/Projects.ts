import type { CollectionConfig } from "payload";
import { revalidateHome } from "@/hooks/revalidate";

export const Projects: CollectionConfig = {
  slug: "project",
  admin: {
    useAsTitle: "title",
  },
  hooks: {
    afterChange: [revalidateHome],
    afterDelete: [revalidateHome],
  },
  fields: [
    { name: "title", type: "text", required: true },
    { name: "subtitle", type: "text", required: true },
    { name: "link", type: "text", required: true },
    {
      name: "description",
      type: "array",
      required: true,
      fields: [{ name: "point", type: "text" }],
    },
    { name: "category", type: "text" },
    { name: "blurb", type: "textarea" },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      filterOptions: { mimeType: { contains: "image" } },
    },
    {
      name: "figure",
      type: "text",
      admin: { description: "Shown when there is no image" },
    },
    {
      name: "figureLabel",
      type: "text",
      admin: { description: "Shown when there is no image" },
    },
    { name: "tileColor", type: "text" },
    { name: "order", type: "number" },
    {
      name: "featured",
      type: "checkbox",
      admin: { description: "Show this card in the hero" },
    },
    {
      name: "hidden",
      type: "checkbox",
      admin: { description: "Keep this project off the page" },
    },
  ],
};
