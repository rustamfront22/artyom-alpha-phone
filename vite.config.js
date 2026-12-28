import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { shop, telHref } from './src/data/shop.js'

const pad = (time) => time.padStart(5, '0')
const openingHours = (dayOfWeek, { from, to }) => ({
  '@type': 'OpeningHoursSpecification',
  dayOfWeek,
  opens: pad(from),
  closes: pad(to),
})

// Разметка для поисковиков собирается из src/data/shop.js, чтобы контакты не расходились.
const localBusiness = (siteUrl) => ({
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: shop.name,
  address: { '@type': 'PostalAddress', streetAddress: shop.spot, addressLocality: shop.city, addressCountry: 'UZ' },
  geo: { '@type': 'GeoCoordinates', latitude: shop.geo.lat, longitude: shop.geo.lng },
  telephone: shop.phones.map(({ number }) => telHref(number).slice(4)),
  openingHoursSpecification: [
    openingHours(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Sunday'], shop.hours.daily),
    openingHours('Saturday', shop.hours.saturday),
  ],
  sameAs: [shop.instagramUrl, shop.telegramChannelUrl],
  ...(siteUrl && { url: siteUrl }),
})

const seo = (siteUrl) => ({
  name: 'alpha-seo',
  transformIndexHtml: () => [
    { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(localBusiness(siteUrl)), injectTo: 'head' },
    { tag: 'meta', attrs: { property: 'og:image', content: `${siteUrl}/img/p/${shop.signPhotoId}a.jpg` }, injectTo: 'head' },
    ...(siteUrl
      ? [
          { tag: 'meta', attrs: { property: 'og:url', content: siteUrl }, injectTo: 'head' },
          { tag: 'link', attrs: { rel: 'canonical', href: siteUrl }, injectTo: 'head' },
        ]
      : []),
  ],
})

export default defineConfig(({ mode }) => {
  const siteUrl = loadEnv(mode, process.cwd()).VITE_SITE_URL || ''
  return {
    plugins: [vue(), tailwindcss(), seo(siteUrl)],
    // Без этого сервер разработки подхватит index.html из tools/ и reference/
    optimizeDeps: { entries: ['index.html'] },
  }
})
