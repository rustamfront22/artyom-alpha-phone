// Рисует изображения телефонов и кладёт их в public/img/{id}.webp.
//   npm install            один раз, в этой папке
//   npm run render         все модели
//   npm run render 151 154 только эти
// Нужен Microsoft Edge или Chrome (другой путь можно задать в переменной BROWSER_PATH).
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import puppeteer from 'puppeteer-core'

const here = import.meta.dirname
const outDir = process.env.OUT_DIR ?? path.join(here, '../../public/img')
const fontFile = path.join(here, '../../src/assets/fonts/onest-latin-wght-normal.woff2')
const browserPath = process.env.BROWSER_PATH ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const types = { '.js': 'text/javascript', '.html': 'text/html', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }

const server = http.createServer((request, response) => {
  const url = decodeURIComponent(request.url.split('?')[0])
  const file = url === '/font.woff2' ? fontFile : path.join(here, url === '/' ? 'index.html' : url)
  fs.readFile(file, (error, data) => {
    response.writeHead(error ? 404 : 200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' })
    response.end(data)
  })
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))

const browser = await puppeteer.launch({ executablePath: browserPath, headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist'] })
const page = await browser.newPage()
page.on('pageerror', (error) => console.error(error.message))
await page.goto(`http://127.0.0.1:${server.address().port}/`)
await page.waitForFunction('window.ready')

const requested = process.argv.slice(2)
for (const id of requested.length ? requested : await page.evaluate(() => window.ids)) {
  const url = await page.evaluate((phoneId) => window.make(phoneId, { samples: 72 }), id)
  const data = Buffer.from(url.split(',')[1], 'base64')
  fs.writeFileSync(path.join(outDir, `${id}.webp`), data)
  console.log(`${id}.webp`, `${Math.round(data.length / 1024)} КБ`)
}
await browser.close()
server.close()
