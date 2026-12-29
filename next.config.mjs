/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_BUILD_INDEX:
      process.env.NEXT_PUBLIC_BUILD_INDEX ??
      process.env.NEXT_PUBLIC_APP_BUILD_INDEX ??
      "15",
  },
};

export default nextConfig;

