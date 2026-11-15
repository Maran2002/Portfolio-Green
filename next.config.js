/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["mongoose"],
  experimental: { cpus: 1 },
  images: {
    minimumCacheTTL: 60,
    localPatterns: [
      { pathname: "/api/projects/*/image" }, // Project artwork uses a cache version in the query string.
      { pathname: "/**", search: "" },
    ],
  },
};

export default nextConfig;
