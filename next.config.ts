import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["voip-event-fraser-advertise.trycloudflare.com"],
  output: "standalone",
};

export default nextConfig;
