import { APIError, type CollectionConfig } from "payload";
import { revalidateHome } from "@/hooks/revalidate";

const MAX_BYTES = 50 * 1024 * 1024;

export const Videos: CollectionConfig = {
  slug: "videos",
  admin: {
    group: "Media",
    description:
      "MP4 or WebM, 50 MB at most. Give each file a new name: reusing one can overwrite the older video.",
  },
  access: {
    read: () => true,
  },
  fields: [{ name: "caption", type: "text" }],
  upload: {
    mimeTypes: ["video/mp4", "video/webm"],
  },
  hooks: {
    beforeOperation: [
      ({ req }) => {
        // Measure the bytes: in client uploads `file.size` is whatever the browser claimed.
        if (req.file && req.file.data.length > MAX_BYTES) {
          throw new APIError("Video is larger than 50 MB.", 400, null, true);
        }
      },
    ],
    afterChange: [revalidateHome],
    afterDelete: [revalidateHome],
  },
};
