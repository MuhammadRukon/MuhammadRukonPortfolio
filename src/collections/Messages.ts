import type { Access, CollectionConfig } from "payload";

const signedIn: Access = ({ req }) => Boolean(req.user);

/** Written only by /api/contact through the Local API, which skips these access rules. */
export const Messages: CollectionConfig = {
  slug: "messages",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "email", "emailed", "createdAt"],
  },
  access: {
    create: () => false,
    update: () => false,
    read: signedIn,
    delete: signedIn,
  },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "email", type: "text", required: true },
    { name: "message", type: "textarea", required: true },
    { name: "emailed", type: "checkbox", defaultValue: false, index: true },
    {
      name: "senderHash",
      type: "text",
      required: true,
      index: true,
      admin: { hidden: true },
    },
  ],
};
