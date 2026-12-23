import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const siteRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const repositoryRoot = resolve(siteRoot, '../..')
const docsRoot = resolve(repositoryRoot, 'docs')
const contentRoot = resolve(docsRoot, 'content/components')
const apiRoot = resolve(docsRoot, 'api')
const manifestRoot = resolve(docsRoot, 'shared/src')
const output = resolve(siteRoot, 'src/generated/component-registry.ts')
const layers = ['primitive', 'ui']
// lit 尚在按组件灰度接入（当前仅 button）。等 lit 覆盖全部组件并在各
// api JSON 补齐 frameworks.lit 的 typeOverrides 后，再把 'lit' 加入本数组
// 参与 Framework* 占位符与 class/style 契约校验。
const frameworks = ['react', 'vue', 'solid', 'svelte', 'angular']

function fail(message) {
  throw new Error(`Component registry: ${message}`)
}

function toIdentifier(slug) {
  return slug.replace(/(^|-)([a-z])/g, (_, _separator, character) => character.toUpperCase())
}

function unwrapExpression(expression) {
  let current = expression
  while (
    ts.isAsExpression(current) ||
    ts.isParenthesizedExpression(current) ||
    ts.isSatisfiesExpression(current)
  ) {
    current = current.expression
  }
  return current
}

async function names(root, extension) {
  const entries = await readdir(root, { withFileTypes: true })
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(extension))
    .map((entry) => entry.name.slice(0, -extension.length))
    .sort()
}

async function validateFrameworkContracts(slug, layer) {
  const file = resolve(apiRoot, layer, `${slug}.json`)
  const api = JSON.parse(await readFile(file, 'utf8'))
  for (const component of [api, ...(api.components ?? [])]) {
    for (const framework of frameworks) {
      const shared = api.frameworks?.[framework] ?? {}
      const native = component.frameworks?.[framework] ?? {}
      // Component entries are allowed to omit props when they only describe
      // composition or slots. Treat that as an empty contract instead of
      // crashing the registry generator while validating framework parity.
      const properties = (native.props ?? component.props ?? []).filter(
        (property) => !native.omitProps?.includes(property.name),
      )
      const propertyNames = new Set(properties.map((property) => property.name))
      if (
        (propertyNames.has('class') || propertyNames.has('className')) &&
        !propertyNames.has('style')
      ) {
        fail(`${file} exposes class without style for ${framework}.${component.name}`)
      }
      const typeOverrides = { ...shared.typeOverrides, ...native.typeOverrides }
      for (const property of properties) {
        for (const placeholder of property.type.match(/Framework[A-Z][A-Za-z]+/g) ?? []) {
          if (!typeOverrides[placeholder]) {
            fail(
              `${file} leaves ${placeholder} unresolved for ${framework}.${component.name}.${property.name}`,
            )
          }
        }
      }
    }
  }
}

function parseManifest(sourceText, file) {
  const source = ts.createSourceFile(file, sourceText, ts.ScriptTarget.Latest, true)
  const localArrays = new Map()
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue
    for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.initializer) {
        localArrays.set(declaration.name.text, unwrapExpression(declaration.initializer))
      }
    }
  }
  const declarations = []
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue
    if (!statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword))
      continue
    for (const declaration of statement.declarationList.declarations) {
      if (!ts.isIdentifier(declaration.name) || !declaration.name.text.endsWith('Examples'))
        continue
      if (
        !declaration.initializer ||
        !ts.isObjectLiteralExpression(unwrapExpression(declaration.initializer))
      )
        continue
      declarations.push(declaration)
    }
  }
  if (declarations.length !== 1) fail(`${file} must export exactly one *Examples object`)
  const declaration = declarations[0]
  const scenes = new Map()
  const manifestObject = unwrapExpression(declaration.initializer)
  for (const property of manifestObject.properties) {
    if (!ts.isPropertyAssignment(property) || !ts.isIdentifier(property.name)) continue
    if (!layers.includes(property.name.text)) continue
    const resolved = unwrapExpression(property.initializer)
    const scenesArray = ts.isIdentifier(resolved) ? localArrays.get(resolved.text) : resolved
    if (!ts.isArrayLiteralExpression(scenesArray))
      fail(`${file} ${property.name.text} must reference an array of scenes`)
    const ids = []
    for (const item of scenesArray.elements) {
      if (!ts.isObjectLiteralExpression(item))
        fail(`${file} has an invalid ${property.name.text} scene`)
      const id = item.properties.find(
        (candidate) =>
          ts.isPropertyAssignment(candidate) &&
          ts.isIdentifier(candidate.name) &&
          candidate.name.text === 'id',
      )
      if (!id || !ts.isPropertyAssignment(id) || !ts.isStringLiteral(id.initializer)) {
        fail(`${file} has a scene without a string id`)
      }
      ids.push(id.initializer.text)
    }
    scenes.set(property.name.text, ids)
  }
  for (const layer of layers) if (!scenes.has(layer)) fail(`${file} is missing its ${layer} scenes`)
  return { exportName: declaration.name.text, scenes }
}

function importPath(from, target) {
  const path = relative(dirname(from), target).split(sep).join('/').replace(/\.ts$/, '')
  return path.startsWith('.') ? path : `./${path}`
}

const documentSlugs = await names(contentRoot, '.mdx')
const apiSlugs = new Map(
  await Promise.all(
    layers.map(async (layer) => [layer, await names(resolve(apiRoot, layer), '.json')]),
  ),
)
const manifestSlugs = (await names(manifestRoot, '-manifest.ts')).sort()

for (const layer of layers) {
  for (const slug of apiSlugs.get(layer))
    if (!documentSlugs.includes(slug)) fail(`${layer} API ${slug} has no document`)
}
for (const slug of documentSlugs)
  if (!layers.some((layer) => apiSlugs.get(layer).includes(slug)))
    fail(`${slug} has no API in any layer`)
if (documentSlugs.join(',') !== manifestSlugs.join(',')) {
  fail(
    `manifest slugs (${manifestSlugs.join(',')}) do not match documents (${documentSlugs.join(',')})`,
  )
}

const registry = []
for (const slug of documentSlugs) {
  const available = layers.filter((layer) => apiSlugs.get(layer).includes(slug))
  await Promise.all(available.map((layer) => validateFrameworkContracts(slug, layer)))
  const manifestFile = resolve(manifestRoot, `${slug}-manifest.ts`)
  const manifest = parseManifest(await readFile(manifestFile, 'utf8'), manifestFile)
  for (const layer of layers)
    if (!available.includes(layer) && manifest.scenes.get(layer).length)
      fail(`${slug} has ${layer} examples without a matching API`)
  registry.push({ slug, manifestFile, available, ...manifest })
}

const lines = [
  '// Generated by scripts/generate-component-registry.mjs. Do not edit.',
  "import type { ComponentApi, ComponentDocumentModule } from '../types'",
]
for (const item of registry) {
  const name = toIdentifier(item.slug)
  lines.push(
    `import * as ${item.slug.replace(/-/g, '')}Document from '${importPath(output, resolve(contentRoot, `${item.slug}.mdx`))}'`,
  )
  for (const layer of item.available) {
    lines.push(
      `import ${layer}${name}Api from '${importPath(output, resolve(apiRoot, layer, `${item.slug}.json`))}'`,
    )
  }
  lines.push(
    `import * as ${item.slug.replace(/-/g, '')}Manifest from '${importPath(output, item.manifestFile)}'`,
  )
}
lines.push('', 'export const componentApis = {')
for (const item of registry) {
  const name = toIdentifier(item.slug)
  lines.push(
    `  '${item.slug}': { ${layers.map((layer) => `${layer}: ${item.available.includes(layer) ? `${layer}${name}Api as ComponentApi` : 'undefined'}`).join(', ')} },`,
  )
}
lines.push(
  "} as const satisfies Record<string, Record<'primitive' | 'ui', ComponentApi | undefined>>",
  '',
  'export const componentDocuments = {',
)
for (const item of registry) lines.push(`  '${item.slug}': ${item.slug.replace(/-/g, '')}Document,`)
lines.push(
  '} as const satisfies Record<keyof typeof componentApis, ComponentDocumentModule>',
  '',
  'export const componentExamples = {',
)
for (const item of registry)
  lines.push(`  '${item.slug}': ${item.slug.replace(/-/g, '')}Manifest.${item.exportName},`)
lines.push(
  '} as const',
  '',
  'export type DocumentedComponent = keyof typeof componentApis',
  '',
  'export function isDocumentedComponent(slug: string): slug is DocumentedComponent {',
  '  return slug in componentApis',
  '}',
  '',
)

await mkdir(dirname(output), { recursive: true })
await writeFile(output, lines.join('\n'))
