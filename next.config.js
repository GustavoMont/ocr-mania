/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["pdf-parse", "tesseract.js", "pdf-to-img"],
};

module.exports = nextConfig;
