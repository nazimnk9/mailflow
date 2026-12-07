const apiBase =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'https://mailer-backend.metrovps.art/api'
const backendOrigin = apiBase.replace(/\/api\/?$/, '').replace(/\/$/, '')

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: '/t/:kind/:token',
        destination: `${backendOrigin}/t/:kind/:token`,
      },
      {
        source: '/unsubscribe/:token',
        destination: `${backendOrigin}/unsubscribe/:token`,
      },
    ]
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    }]
  },
}

export default nextConfig
