import { APIError, type GlobalBeforeValidateHook, type GlobalConfig } from "payload";
import { revalidateHome } from "@/hooks/revalidate";

// The two portraits are revealed on top of each other, so their shapes must match.
const checkPortraits: GlobalBeforeValidateHook = async ({ data, originalDoc, req }) => {
  const sizes = await Promise.all(
    ["portraitCartoon", "portraitPhoto"].map(async (field) => {
      // `undefined` means unchanged; `null` means cleared.
      const value = data?.[field] === undefined ? originalDoc?.[field] : data[field];
      const id = value?.id ?? value;
      if (!id) return null;
      // A deleted media record is left to the upload field's own validation.
      const media = await req.payload.findByID({
        collection: "media",
        id,
        depth: 0,
        disableErrors: true,
        req,
      });
      return media?.width && media.height
        ? { width: media.width, height: media.height }
        : null;
    })
  );
  const [cartoon, photo] = sizes;
  if (!cartoon || !photo) return data;
  const difference = cartoon.width / cartoon.height / (photo.width / photo.height) - 1;
  if (Math.abs(difference) > 0.01) {
    throw new APIError(
      `Portrait shapes do not match: cartoon is ${cartoon.width}×${cartoon.height}, photo is ${photo.width}×${photo.height}.`,
      400,
      null,
      true
    );
  }
  return data;
};

const portraitField = (name: "portraitCartoon" | "portraitPhoto") => ({
  name,
  type: "upload" as const,
  relationTo: "media" as const,
  filterOptions: { mimeType: { contains: "image" } },
  admin: { description: "Transparent background, same frame size, faces lined up." },
});

export const Home: GlobalConfig = {
  slug: "home",
  hooks: {
    beforeValidate: [checkPortraits],
    afterChange: [revalidateHome],
  },

  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      label: "Title",
    },
    {
      name: "summary",
      type: "text",
      label: "Summary",
    },
    {
      name: "designations",
      type: "array",
      required: true,
      fields: [{ name: "designation", type: "text", required: true }],
    },
    {
      name: "socials",
      type: "array",
      fields: [
        { name: "link", type: "text", required: true },
        { name: "icon", type: "text" },
      ],
    },
    {
      name: "resume",
      type: "relationship",
      relationTo: "media",
    },
    { name: "intro", type: "textarea" },
    { name: "about", type: "textarea" },
    portraitField("portraitCartoon"),
    portraitField("portraitPhoto"),
    {
      name: "stats",
      type: "array",
      fields: [
        { name: "number", type: "number" },
        { name: "suffix", type: "text" },
        { name: "label", type: "text" },
        { name: "note", type: "text" },
      ],
    },
    { name: "videoPhotos", type: "upload", relationTo: "videos" },
    { name: "videoFootball", type: "upload", relationTo: "videos" },
    { name: "videoGames", type: "upload", relationTo: "videos" },
  ],
};
