/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'hebbkx1anhila5yf.public.blob.vercel-storage.com',
      },
      {
        protocol: 'https',
        hostname: 'img.youtube.com',
      },
      {
        protocol: 'https',
        hostname: 'campuseducativo.santafe.edu.ar',
      },
    ],
  },
  // Réplica estática del Campus actual (public/campus-actual, fuera de V3):
  // /campus-actual/<ruta> sirve /campus-actual/<ruta>/index.html. Va después
  // de los archivos, así el CSS, las fuentes y las imágenes se sirven tal cual.
  async rewrites() {
    return [{ source: '/campus-actual/:ruta*', destination: '/campus-actual/:ruta*/index.html' }]
  },
}

export default nextConfig
