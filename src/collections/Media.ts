import { type CollectionConfig } from "payload";
import { revalidateHome } from "@/hooks/revalidate";

export const Media: CollectionConfig = {
  slug: "media",
  admin: { group: "Media" },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [revalidateHome],
    afterDelete: [revalidateHome],
  },
  fields: [
    {
      name: "alt",
      type: "text",
      label: "Alt Text",
    },
  ],
  upload: {
    mimeTypes: ["application/pdf", "image/png", "image/jpg", "image/jpeg", "image/webp"],
  },
};
