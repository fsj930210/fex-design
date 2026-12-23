/**
 * Shadow DOM 样式第二层：用户覆盖样式。
 *
 * 与 static styles（包内预编译内置层）叠加 adopt 到每个 shadow root：
 * `adoptedStyleSheets = [内置 sheet, 用户覆盖 sheet]`，后者顺序在后，
 * 覆盖优先。覆盖层有两个来源，可并存：
 *
 * 1. 运行时精确过滤（默认，零配置）：消费方的 Tailwind 管线本来就编译了
 *    其源码里全部 class（含传给组件的任意值 / 变体 class）。这里读取
 *    document.styleSheets（同源合法），只把「shadow 内实际出现的 class」
 *    命中的规则克隆进一份 constructable sheet。sheet 是全局单例，
 *    replaceSync 原地更新，所有 shadow root 复用同一实例，不随组件数翻倍。
 * 2. 显式传入（可选）：defineShadowComponents({ styles }) 接收消费方
 *    构建期编译产物（如 Vite 插件输出），跳过运行时过滤成本。
 *
 * CSS 变量定义（token / 主题）不进覆盖层：它们在 document 上只定义一次，
 * 自定义属性继承穿透 shadow 边界，主题切换实时生效。
 */

const registeredClasses = new Set<string>()
let filteredSheet: CSSStyleSheet | null = null
let explicitCss = ''
let explicitSheet: CSSStyleSheet | null = null
let refilterQueued = false
const installedRoots = new WeakSet<ShadowRoot>()

/** 组件把内部语义元素的最终 class 登记进来，作为覆盖层过滤依据。 */
export function registerShadowClasses(classValue: string | null | undefined): void {
  if (!classValue) return
  let added = false
  for (const token of classValue.split(/\s+/)) {
    if (token && !registeredClasses.has(token)) {
      registeredClasses.add(token)
      added = true
    }
  }
  if (added) scheduleRefilter()
}

/** 显式覆盖层：消费方构建期编译好的 CSS（Vite 插件产物等）。 */
export function configureUserShadowStyles(css: string): void {
  if (css === explicitCss) return
  explicitCss = css
  explicitSheet = null
}

/** 把两层覆盖 sheet adopt 到 shadow root（排在 static styles 之后）。 */
export function installUserShadowStyles(root: ShadowRoot): void {
  if (explicitCss && explicitSheet === null) {
    explicitSheet = new CSSStyleSheet()
    explicitSheet.replaceSync(explicitCss)
  }
  if (filteredSheet === null) {
    filteredSheet = new CSSStyleSheet()
    refilter()
  }
  adoptOnce(root, explicitSheet)
  adoptOnce(root, filteredSheet)
}

function adoptOnce(root: ShadowRoot, sheet: CSSStyleSheet | null): void {
  if (!sheet || installedRoots.has(root)) return
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet]
}

function scheduleRefilter(): void {
  if (refilterQueued || filteredSheet === null) return
  refilterQueued = true
  queueMicrotask(() => {
    refilterQueued = false
    refilter()
  })
}

function refilter(): void {
  if (filteredSheet === null) return
  filteredSheet.replaceSync(collectUserRules())
}

/** 从选择器提取 class，并还原 Tailwind 的 CSS 转义（`hover\:x` → `hover:x`）。 */
function classesFromSelector(selector: string): string[] {
  const classes: string[] = []
  const pattern = /\.((?:\\.|[\w-])+)/g
  let match: RegExpExecArray | null
  while ((match = pattern.exec(selector)) !== null) {
    classes.push(match[1].replace(/\\(.)/g, '$1'))
  }
  return classes
}

function selectorMatches(selectorText: string): boolean {
  try {
    return classesFromSelector(selectorText).some((name) => registeredClasses.has(name))
  } catch {
    return false
  }
}

interface RuleSink {
  rules: string[]
  keyframes: string[]
}

function collectRuleList(list: CSSRuleList, sink: RuleSink, media: string | null): void {
  for (const rule of Array.from(list)) {
    if (rule instanceof CSSStyleRule) {
      if (selectorMatches(rule.selectorText)) {
        sink.rules.push(media ? `@media ${media} { ${rule.cssText} }` : rule.cssText)
      }
    } else if (rule instanceof CSSMediaRule) {
      collectRuleList(rule.cssRules, sink, rule.conditionText)
    } else if (typeof CSSSupportsRule !== 'undefined' && rule instanceof CSSSupportsRule) {
      collectRuleList(rule.cssRules, sink, media)
    } else if (rule instanceof CSSKeyframesRule) {
      // keyframes 没有 class 选择器、体积小，全量保留保证动画可用。
      sink.keyframes.push(rule.cssText)
    } else if (
      typeof CSSLayerBlockRule !== 'undefined' &&
      rule instanceof CSSLayerBlockRule
    ) {
      // @layer 壳展开：把块内规则按原位置克隆为 unlayered 规则，
      // 优先级高于内置层，正好落实「用户覆盖」语义。不展开的话
      // Tailwind v4 输出（全部包在 @layer 里）会被整块丢掉。
      collectRuleList(rule.cssRules, sink, media)
    }
  }
}

function collectUserRules(): string {
  const sink: RuleSink = { rules: [], keyframes: [] }
  for (const sheet of Array.from(document.styleSheets)) {
    let list: CSSRuleList
    try {
      list = sheet.cssRules
    } catch {
      continue // 跨域样式表不可读，跳过
    }
    collectRuleList(list, sink, null)
  }
  return [...sink.keyframes, ...sink.rules].join('\n')
}
