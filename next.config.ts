import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  images: {
    remotePatterns: [],
  },
  async redirects() {
    return [
      { source: "/projects", destination: "/#work", permanent: true },
      { source: "/experience", destination: "/#experience", permanent: true },
      { source: "/education", destination: "/#experience", permanent: true },
      { source: "/skills", destination: "/#about", permanent: true },
      { source: "/achievements", destination: "/#about", permanent: true },
      // temporary: the blog is hidden for now but its posts stay in Payload
      { source: "/blogs", destination: "/", permanent: false },
      { source: "/blogs/:path*", destination: "/", permanent: false },
    ];
  },
};

export default withPayload(nextConfig);
