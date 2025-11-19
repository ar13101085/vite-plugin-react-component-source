import * as t from '@babel/types'

export interface ComponentSourceOptions {
  /**
   * Custom attribute name (default: 'data-component')
   */
  attributeName?: string
  /**
   * Enable/disable the plugin (default: true in development, false in production)
   */
  enabled?: boolean
}

/**
 * Vite plugin that adds source file location as data attributes to React JSX elements
 *
 * @example
 * ```ts
 * import { defineConfig } from 'vite'
 * import react from '@vitejs/plugin-react'
 * import { componentSource } from 'vite-plugin-react-component-source'
 *
 * export default defineConfig({
 *   plugins: [
 *     react({
 *       babel: {
 *         plugins: [componentSource()]
 *       }
 *     })
 *   ]
 * })
 * ```
 */
export function componentSource(options: ComponentSourceOptions = {}) {
  const {
    attributeName = 'data-component',
    enabled = process.env.NODE_ENV !== 'production'
  } = options

  const projectRoot = process.cwd()

  return function (this: any) {
    return {
      name: 'vite-plugin-react-component-source',
      visitor: {
        JSXOpeningElement(this: any, path: any) {
          // Skip if disabled
          if (!enabled) return

          const { node } = path
          const filename = this.file?.opts?.filename || ''

          // Get relative path from project root
          const relativePath = filename.replace(projectRoot + '/', '')

          // Get line and column number
          const line = node.loc?.start.line || 0
          const column = node.loc?.start.column || 0

          // Format: src/components/Button.tsx:42:8
          const sourceLocation = `${relativePath}:${line}:${column}`

          // Check if attribute already exists
          const hasAttribute = node.attributes.some(
            (attr: any) =>
              attr.type === 'JSXAttribute' &&
              attr.name?.name === attributeName
          )

          if (!hasAttribute && relativePath) {
            // Add source location attribute
            const attribute = t.jsxAttribute(
              t.jsxIdentifier(attributeName),
              t.stringLiteral(sourceLocation)
            )
            node.attributes.push(attribute)
          }
        }
      }
    }
  }
}

export default componentSource
