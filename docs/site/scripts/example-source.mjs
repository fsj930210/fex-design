import { selectExampleDeclarations, importedExampleNames } from './example-source-selection.mjs'
import { readFile } from 'node:fs/promises'
import { basename, dirname, relative, resolve, sep } from 'node:path'

export const frameworkExtensions = {
  angular: 'ts',
  lit: 'ts',
  react: 'tsx',
  solid: 'tsx',
  svelte: 'svelte',
  vue: 'vue',
}

const toPosix = (value) => value.split(sep).join('/')

function languageForFile(name, framework, extension) {
  if (name.endsWith('.html')) return 'html'
  if (name.endsWith('.vue')) return 'vue'
  if (name.endsWith('.svelte')) return 'svelte'
  if (name.endsWith('.tsx')) return 'tsx'
  if (name.endsWith('.ts')) return framework === 'angular' ? 'typescript' : 'ts'
  return framework === 'angular' ? 'typescript' : extension
}

export async function readExampleSource({ componentRoot, framework, layer, component, example }) {
  const extension = frameworkExtensions[framework]
  let file = resolve(
    componentRoot,
    framework,
    'src',
    layer,
    component,
    'examples',
    `${example}.${extension}`,
  )
  let source = await readFile(file, 'utf8')
  const visited = new Set([file])

  // Expand forwarding modules to the code they run, without changing its imports.
  while (true) {
    const forwarded = source.match(
      /^\s*export\s*\{\s*\w+(?:\s+as\s+\w+)?\s*\}\s*from\s*['"]([^'"]+)['"];?\s*$/,
    )
    if (!forwarded) break
    const specifier = forwarded[1]
    const publicPath = specifier.match(
      /^@fex-design\/([^/]+)\/(primitive|ui)\/([^/]+)\/examples\/([^/]+)$/,
    )
    if (publicPath && publicPath[1] === framework) {
      file = resolve(
        componentRoot,
        framework,
        'src',
        publicPath[2],
        publicPath[3],
        'examples',
        `${publicPath[4]}.${extension}`,
      )
    } else if (specifier.startsWith('.')) {
      file = resolve(
        dirname(file),
        specifier.endsWith(`.${extension}`) ? specifier : `${specifier}.${extension}`,
      )
    } else break
    if (visited.has(file)) throw new Error(`Circular example re-export: ${file}`)
    visited.add(file)
    source = await readFile(file, 'utf8')
  }

  const files = []
  const labels = []
  async function addFile({ name, label, source: text, file: sourceFile }) {
    const index = files.length
    files.push({
      name,
      label,
      source: text,
      rawSource: text,
      language: languageForFile(name, framework, extension),
    })
    labels[index] = label
    if (framework !== 'angular' || !sourceFile?.endsWith('.ts')) return
    const template = sourceFile.replace(/\.ts$/, '.html')
    try {
      const templateSource = await readFile(template, 'utf8')
      files.push({
        name: toPosix(relative(dirname(sourceFile), template)),
        label: `<!-- ${basename(template)} -->`,
        source: templateSource,
        rawSource: templateSource,
        language: 'html',
      })
      labels.push(`<!-- ${basename(template)} -->`)
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
  }

  await addFile({ name: basename(file), label: '', source, file })

  const requests = new Map()
  async function collectParts(contents, parent) {
    // Include local demo helpers such as basic.vue as well as _parts modules.
    // Keep their original imports intact in the per-file source shown in tabs.
    for (const [, imported] of contents.matchAll(
      /from\s*['"](\.\/[^'"]+|@fex-design\/docs-shared\/[a-z0-9-]+)['"]/g,
    )) {
      if (
        imported
          .split('/')
          .some((segment) => segment === '..' || segment.toLowerCase().includes('trash'))
      )
        continue
      const shared = imported.startsWith('@fex-design/docs-shared/')
      const filenames = shared
        ? [resolve(componentRoot, '../../../docs/shared/src', `${imported.split('/').at(-1)}.ts`)]
        : /\.(tsx?|vue|svelte|svg)$/.test(imported)
          ? [imported]
          : [`${imported}.${extension}`, `${imported}.ts`, `${imported}.tsx`]
      let partFile, part
      for (const candidate of filenames) {
        try {
          const candidateFile = resolve(dirname(parent), candidate)
          part = await readFile(candidateFile, 'utf8')
          partFile = candidateFile
          break
        } catch (error) {
          if (error.code !== 'ENOENT') throw error
        }
      }
      if (!partFile) throw new Error(`Missing local example helper: ${imported} in ${parent}`)
      const requested = importedExampleNames(contents, imported)
      const selection = component === 'tree' && partFile.endsWith('.ts') && requested.size > 0
      const previous = requests.get(partFile)
      if (selection && previous) {
        const merged = new Set([...previous.names, ...requested])
        for (const name of requested) previous.names.add(name)
        const record = files[previous.index]
        if (record) record.source = selectExampleDeclarations(record.rawSource, merged)
        continue
      }
      if (visited.has(partFile)) continue
      const name = shared
        ? imported
        : `./${toPosix(relative(dirname(parent), partFile))}`
      const label = shared
        ? ''
        : framework === 'vue' || framework === 'svelte'
          ? `<!-- ${name} -->`
          : `// ${name}`
      const index = files.length
      const record = previous ?? { names: requested, index }
      requests.set(partFile, record)
      visited.add(partFile)
      const partSource = selection ? selectExampleDeclarations(part, record.names) : part
      await addFile({ name, label, source: partSource, file: partFile })
      await collectParts(part, partFile)
    }
  }

  await collectParts(source, file)

  // Keep the historical concatenated payload for callers that still expect one snippet.
  let combined = files
    .map((file, index) => (index === 0 ? file.source : `\n\n${labels[index]}\n${file.source}`))
    .join('')
  combined = combined.replace(
    /^\s*import\s+(?:(?:type\s+)?[^;\n]*?\s+from\s+)?['"](?:@fex-design\/docs-shared\/[^'"]+|\.\/[^'"]+)['"]\s*;?\s*$/gm,
    '',
  )
  combined = combined.replace(
    /import\s+(?:(?:type\s+)?[^;\n]*?\s+from\s+)?['"](?:@fex-design\/docs-shared\/[^'"]+|\.\/[^'"]+)['"]\s*;?/g,
    '',
  )
  const fileResults = files.map((file) => ({
    name: file.name,
    source: file.source,
    language: file.language,
  }))
  return { source: combined, files: fileResults }
}
