import type { NextConfig } from "next";
import { REDIRECTS } from "./src/data/redirects.mjs";

// STATIC_EXPORT=1 (scripts/build-static.mjs) writes the whole site to out/ as
// plain files, for a host with no server. Redirects and image resizing need
// one, so that build leaves them out; the script writes the redirects itself.
const isStatic = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = isStatic
  ? { output: "export", images: { unoptimized: true } }
  : {
      // The share cards read their fonts with readFile (app/_lib/og.tsx), and
      // file tracing cannot follow a path built at runtime.
      outputFileTracingIncludes: {
        "/**/opengraph-image": ["./src/app/_lib/fonts/*.ttf"],
      },
      // `permanent: true` sends a 308, which search engines treat like a 301:
      // the old URL's ranking passes to the new one.
      async redirects() {
        return REDIRECTS.map(([source, destination]) => ({ source, destination, permanent: true }));
      },
    };

export default nextConfig;
