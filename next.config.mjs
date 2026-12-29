/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    const interviewOrigin = (
      process.env.INTERVIEW_API_ORIGIN || "http://localhost:8000"
    ).replace(/\/+$/, "");
    return [
      {
        source: "/interview-api/:path*",
        destination: `${interviewOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
