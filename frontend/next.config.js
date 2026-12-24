/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  output: "export", // plain files: no server that can fall over
  distDir: "dist",
  images: { unoptimized: true },
};
