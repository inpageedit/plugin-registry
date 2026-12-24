import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import type { Plugin } from 'vite'
import { README_PAGE, README_SOURCE, renderReadme } from './render'

/** Serve every README as `/packages/<id>/`, rendered as in the build, and reload it on save. */
export function readmePreview(packagesDir: string): Plugin {
  return {
    name: 'ipe-plugin-registry-readme',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const id = req.url?.match(/^\/packages\/([\w-]+)\/(?:index\.html)?(?:\?.*)?$/)?.[1]
        if (!id || !existsSync(join(packagesDir, id, README_SOURCE))) return next()
        try {
          const [pkg, markdown] = await Promise.all(
            ['package.json', README_SOURCE].map((f) => readFile(join(packagesDir, id, f), 'utf-8')),
          )
          const { html } = renderReadme(id, JSON.parse(pkg!), markdown!)
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.setHeader('Cache-Control', 'no-cache')
          // Adds Vite's client, which the reload below needs
          res.end(await server.transformIndexHtml(`/packages/${id}/${README_PAGE}`, html))
        } catch (error) {
          next(error)
        }
      })
      server.watcher.on('change', (file) => {
        const inPackage = dirname(dirname(file)) === packagesDir
        if (inPackage && [README_SOURCE, 'package.json'].includes(basename(file)))
          server.ws.send({ type: 'full-reload' })
      })
    },
  }
}
