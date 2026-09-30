import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import weatherHandler from './api/weather.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiKey =
    env.OPENWEATHER_API_KEY ||
    env.VITE_OPENWEATHER_API_KEY ||
    env.VITE_API_KEY

  return {
    plugins: [
      react(),
      {
        name: 'local-weather-api',
        configureServer(server) {
          server.middlewares.use(async (request, response, next) => {
            const url = new URL(request.url || '/', 'http://localhost')
            if (url.pathname !== '/api/weather') return next()

            const apiResponse = {
              statusCode: 200,
              setHeader(name, value) {
                response.setHeader(name, value)
              },
              status(code) {
                this.statusCode = code
                return this
              },
              json(body) {
                response.statusCode = this.statusCode
                response.setHeader('Content-Type', 'application/json; charset=utf-8')
                response.end(JSON.stringify(body))
                return this
              },
            }

            await weatherHandler(
              {
                method: request.method,
                query: Object.fromEntries(url.searchParams.entries()),
              },
              apiResponse,
              apiKey,
            )
          })
        },
      },
    ],
  }
})
