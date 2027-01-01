import sharp from "sharp";
import { FixedToolbarFeature, lexicalEditor } from "@payloadcms/richtext-lexical";
import { mongooseAdapter } from "@payloadcms/db-mongodb";
import { buildConfig } from "payload";
import { Users } from "./src/collections/Users";
import { Skills } from "./src/collections/Skills";
import { Education } from "./src/collections/Education";
import { Blogs } from "@/collections/Blogs";
import path from "path";
import { fileURLToPath } from "url";
import { bnBd } from "@payloadcms/translations/languages/bnBd";
import { en } from "@payloadcms/translations/languages/en";
import { Home } from "@/globals/Home";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";

import { Media } from "@/collections/Media";
import { Experience } from "@/collections/Experience";
import { Projects } from "@/collections/Projects";
import { Videos, videoUploadToken } from "@/collections/Videos";
import { Messages } from "@/collections/Messages";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  // If you'd like to use Rich Text, pass your editor here
  editor: lexicalEditor({
    features({ defaultFeatures }) {
      return [...defaultFeatures, FixedToolbarFeature()];
    },
  }),

  plugins: [
    vercelBlobStorage({
      collections: {
        media: true,
      },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
    // Separate instance: videos go straight from the browser to Blob (past Vercel's body limit)
    // and are served from the Blob address so seeking works. Images stay same-origin.
    vercelBlobStorage({
      collections: {
        videos: { disablePayloadAccessControl: true },
      },
      clientUploads: true,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
    // Put the size and type limits on the video upload token (see videoUploadToken).
    (config) => {
      if (!process.env.BLOB_READ_WRITE_TOKEN) return config; // local disk, no token route
      const route = config.endpoints?.find((e) => e.path === "/vercel-blob-client-upload-route");
      // Fail loudly rather than lose the limits after a plugin upgrade.
      if (!route) throw new Error("Video upload token route not found");
      route.handler = videoUploadToken;
      return config;
    },
  ],

  // Define and configure your collections in this array
  collections: [Users, Skills, Education, Blogs, Media, Videos, Experience, Projects, Messages],

  //Define and configure globals (single documents)
  globals: [Home],

  admin: {
    user: "users",
    components: {
      graphics: { Logo: { path: "./src/components/logo/logo#Logo" } },
    },
  },
  // Multi language for admin UI
  i18n: {
    fallbackLanguage: "en",
    supportedLanguages: { en, "bn-BD": bnBd },
  },

  // Multi language for content
  localization: {
    locales: [
      {
        label: "English",
        code: "en",
      },
      {
        label: "Bangla",
        code: "bn-BD",
      },
    ],
    defaultLocale: "en",
    fallback: true,
  },

  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },

  // white listed urls
  cors: ["http://localhost:3000", "https://rukon-swe.vercel.app"],

  // Your Payload secret - should be a complex and secure string, unguessable
  secret: process.env.PAYLOAD_SECRET || "",
  // Whichever Database Adapter you're using should go here
  // Mongoose is shown as an example, but you can also use Postgres
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || "",
  }),
  // If you want to resize images, crop, set focal point, etc.
  // make sure to install it and pass it to the config.
  // This is optional - if you don't need to do these things,
  // you don't need it!
  sharp,
});
