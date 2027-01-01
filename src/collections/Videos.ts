import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { APIError, Forbidden, type CollectionConfig, type PayloadHandler } from "payload";
import { revalidateHome } from "@/hooks/revalidate";

const MAX_BYTES = 50 * 1024 * 1024;
const MIME_TYPES = ["video/mp4", "video/webm"];

/**
 * Replaces the storage plugin's upload-token route, which sets no limits. Blob itself then
 * refuses a file that is too large or of another type, before it is stored.
 */
export const videoUploadToken: PayloadHandler = async (req) => {
  const body = (await req.json!()) as HandleUploadBody;
  const result = await handleUpload({
    body,
    request: req as Request,
    token: process.env.BLOB_READ_WRITE_TOKEN,
    onBeforeGenerateToken: async (pathname, collection) => {
      if (!req.user || collection !== "videos") throw new Forbidden(req.t);
      // The browser writes to Blob under this name before Payload can rename the file.
      const { totalDocs } = await req.payload.count({
        collection: "videos",
        where: { filename: { equals: pathname } },
      });
      if (totalDocs) {
        throw new APIError("A video with this file name exists. Rename the file.", 400, null, true);
      }
      // The plugin's browser code expects the name unchanged; the old SDK adds a suffix by default.
      return {
        addRandomSuffix: false,
        maximumSizeInBytes: MAX_BYTES,
        allowedContentTypes: MIME_TYPES,
      };
    },
  });
  return Response.json(result);
};

export const Videos: CollectionConfig = {
  slug: "videos",
  admin: {
    group: "Media",
    description:
      "MP4 or WebM, 50 MB at most. Give each file a new name.",
  },
  access: {
    read: () => true,
  },
  fields: [{ name: "caption", type: "text" }],
  upload: {
    mimeTypes: MIME_TYPES,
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
