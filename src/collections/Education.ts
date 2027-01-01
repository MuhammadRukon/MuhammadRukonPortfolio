import { CollectionConfig } from "payload";
import { revalidateHome } from "@/hooks/revalidate";

export const Education: CollectionConfig = {
  slug: "education",
  admin: { useAsTitle: "title" },
  hooks: {
    afterChange: [revalidateHome],
    afterDelete: [revalidateHome],
  },
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    { name: "subtitle", type: "text", required: true },
    {
      name: "description",
      type: "array",
      required: true,
      fields: [{ name: "point", type: "text" }],
    },
    { name: "school", type: "text" },
    { name: "years", type: "text" },
    {
      name: "order",
      type: "number",
      admin: { description: "Records without an order stay off the page" },
    },
  ],
};
