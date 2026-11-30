import type { NextConfig } from "next";

const cache = (value: string) => [{ key: "Cache-Control", value }];
const config: NextConfig = {
  async headers() {
    return [
      { source: "/(.*)", headers: [{ key: "Permissions-Policy", value: "camera=(self)" }] },
      { source: "/models/:path*", headers: cache("public, max-age=604800") },
      { source: "/mediapipe/:path*", headers: cache("public, max-age=604800") },
    ];
  },
};
export default config;
