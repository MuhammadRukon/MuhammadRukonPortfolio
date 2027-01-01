import { CollectionConfig } from "payload";
import { revalidateHome } from "@/hooks/revalidate";

export const Experience: CollectionConfig = {
  slug: "experience",
  admin: {
    useAsTitle: "title",
  },
  hooks: {
    afterChange: [revalidateHome],
    afterDelete: [revalidateHome],
  },
  fields: [
    { name: "title", type: "text", required: true },
    { name: "link", type: "text" },
    { name: "duration", type: "text", required: true },
    { name: "location", type: "text", required: true },
    {
      name: "responsibilities",
      type: "array",
      required: true,
      fields: [{ name: "point", type: "text" }],
    },
    { name: "company", type: "text" },
    {
      name: "highlights",
      type: "array",
      admin: {
        description: "Short bullets. Put **two asterisks** on each side of a key fact to show it in coffee.",
      },
      fields: [{ name: "point", type: "text" }],
    },
    { name: "order", type: "number" },
  ],
};
