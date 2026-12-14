import { readdir, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { Hono } from 'hono'
import type { Handler } from 'hono/types'
import updatedFetch from '../src/__create/fetch'

const API_BASENAME = '/api'
const api = new Hono()

// Resolve api directory
const __dirname = join(
  fileURLToPath(new URL('.', import.meta.url)),
  '../src/app/api'
)

// Patch fetch for server environment
if (globalThis.fetch) {
  globalThis.fetch = updatedFetch
}

// Recursively find all route.ts / route.js files
async function findRouteFiles(dir: string): Promise<string[]> {
  const files = await readdir(dir)
  let routes: string[] = []

  for (const file of files) {
    const filePath = join(dir, file)
    const statResult = await stat(filePath)

    if (statResult.isDirectory()) {
      routes.push(...(await findRouteFiles(filePath)))
    } else if (file === 'route.ts' || file === 'route.js') {
      // Root route first
      if (
        filePath === join(__dirname, 'route.ts') ||
        filePath === join(__dirname, 'route.js')
      ) {
        routes.unshift(filePath)
      } else {
        routes.push(filePath)
      }
    }
  }

  return routes
}

// Convert file path to Hono route path
function getHonoPath(routeFile: string): string {
  const relativePath = routeFile.replace(__dirname, '')
  const parts = relativePath.split(/[\\/]/).filter(Boolean)

  // Remove route.ts / route.js
  const routeParts = parts.slice(0, -1)

  if (routeParts.length === 0) return '/'

  return (
    '/' +
    routeParts
      .map((segment) => {
        const match = segment.match(/^\[(\.{3})?(.+)\]$/)
        if (match) {
          const [, dots, param] = match
          return dots ? `:${param}{.+}` : `:${param}`
        }
        return segment
      })
      .join('/')
  )
}

// Import and register all routes
async function registerRoutes() {
  const routeFiles = (await findRouteFiles(__dirname)).sort(
    (a, b) => b.length - a.length
  )

  // Reset routes
  api.routes = []

  for (const routeFile of routeFiles) {
    try {
      const routeModulePath = pathToFileURL(routeFile).href
      const route = await import(/* @vite-ignore */ routeModulePath)

      const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'] as const

      for (const method of methods) {
        if (!route[method]) continue

        const honoPath = getHonoPath(routeFile)

        const handler: Handler = async (c) => {
          const params = c.req.param()

          if (import.meta.env.DEV) {
            const freshRoute = await import(/* @vite-ignore */ routeModulePath)
            return await freshRoute[method](c.req.raw, { params })
          }

          return await route[method](c.req.raw, { params })
        }

        api[method.toLowerCase() as 'get'](honoPath, handler)
      }
    } catch (error) {
      console.error(`Error loading route ${routeFile}:`, error)
    }
  }
}

// Initial registration
await registerRoutes()

// Hot reload in dev
if (import.meta.env.DEV) {
  import.meta.glob('../src/app/api/**/route.{ts,js}', { eager: true })

  if (import.meta.hot) {
    import.meta.hot.accept(() => {
      registerRoutes().catch((err) =>
        console.error('Error reloading routes:', err)
      )
    })
  }
}

export { api, API_BASENAME }
