/** @type {import('next').NextConfig} */
module.exports = {
  // Dev proxy: browser calls /api/v1/... on port 3000, Next.js forwards to the backend on 8080
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: "http://localhost:8080/api/v1/:path*" }];
  },
};