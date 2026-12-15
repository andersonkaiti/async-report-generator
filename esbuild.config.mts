import type { BuildOptions } from 'esbuild'
import { swcPlugin } from 'esbuild-plugin-swc'

export default (): BuildOptions => ({
  bundle: true,
  minify: true,
  keepNames: true,
  sourcemap: false,
  plugins: [
    swcPlugin({
      jsc: {
        target: 'es2022',
        parser: {
          syntax: 'typescript',
          decorators: true,
        },
        transform: {
          legacyDecorator: true,
          decoratorMetadata: true,
        },
      },
    }),
  ],
})
