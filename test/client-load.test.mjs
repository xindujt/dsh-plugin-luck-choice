import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const pluginDir = path.resolve(import.meta.dirname, '..')
let definition
globalThis.window = {
  __ModuleLoader__: {
    load(value) {
      definition = value
    },
  },
}

await import(pathToFileURL(path.join(pluginDir, 'client.js')).href)
assert.ok(definition, 'client must register with window.__ModuleLoader__.load')
assert.equal(definition.id, 'dsh-plugin-luck-choice')
assert.equal(typeof definition.factory, 'function')

const react = {
  Fragment: Symbol('Fragment'),
  createElement(...args) { return { args } },
  useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
  useEffect() {},
  useCallback(fn) { return fn },
  useRef(initial) { return { current: initial } },
}

const moduleExports = definition.factory((name) => {
  assert.equal(name, 'react')
  return react
})
assert.deepEqual(moduleExports.inject, ['slots', 'locale'])
assert.equal(typeof moduleExports.apply, 'function')

const dictionaries = {}
const slots = []
const disposers = []
const ctx = {
  effect(fn) {
    const dispose = fn()
    if (typeof dispose === 'function') disposers.push(dispose)
  },
  locale: {
    register(namespace, language, dictionary) {
      assert.equal(namespace, 'luck-choice')
      dictionaries[language] = dictionary
      return () => {}
    },
    bind() {
      return (key, params = {}) => {
        const dictionary = dictionaries.zh || {}
        let text = dictionary[key]
        if (typeof text !== 'string') return key
        for (const [name, value] of Object.entries(params)) {
          text = text.replaceAll(`{${name}}`, String(value))
        }
        return text
      }
    },
    subscribe() { return () => {} },
  },
  slots: {
    inject(name, callback) {
      assert.ok(name === 'sidebar.footer.action' || name === 'shell.overlay', `unexpected slot ${name}`)
      callback()
    },
    register(meta) {
      slots.push(meta)
      return () => {}
    },
  },
}

moduleExports.apply(ctx)

assert.equal(disposers.length, 1)
assert.deepEqual(slots.map((slot) => [slot.name, slot.id]), [
  ['sidebar.footer.action', 'luck-choice.launcher'],
  ['shell.overlay', 'luck-choice.overlay'],
])
assert.equal(slots[0].label, '运气选择')
assert.equal(slots[1].order, 80)

const zhKeys = Object.keys(dictionaries.zh).sort()
const enKeys = Object.keys(dictionaries.en).sort()
assert.deepEqual(zhKeys, enKeys, 'zh and en dictionaries must have the same keys')
for (const language of ['zh', 'en']) {
  for (const [key, value] of Object.entries(dictionaries[language])) {
    assert.equal(typeof value, 'string', `${language}.${key} must be a string`)
    assert.ok(value.trim().length > 0, `${language}.${key} must not be empty`)
  }
}

const source = fs.readFileSync(path.join(pluginDir, 'client.js'), 'utf8')
const literalKeys = new Set()
for (const match of source.matchAll(/\bt\('([^']+)'/g)) literalKeys.add(match[1])
for (const meta of moduleExports.inject) assert.ok(meta)
for (const key of literalKeys) {
  assert.ok(key in dictionaries.zh, `missing zh key for t('${key}')`)
  assert.ok(key in dictionaries.en, `missing en key for t('${key}')`)
}
assert.ok(literalKeys.size > 35, 'expected to discover UI translation keys')

const packageJson = JSON.parse(fs.readFileSync(path.join(pluginDir, 'package.json'), 'utf8'))
assert.equal(packageJson.name, definition.id)
assert.equal(packageJson.license, 'MIT')
assert.ok(packageJson.engines.dsh, 'package must declare the supported DSH range')
const patch = fs.readFileSync(path.join(pluginDir, 'cordis.patch.yml'), 'utf8')
assert.ok(patch.includes(`name: '${packageJson.name}'`), 'cordis patch must reference the public package name')
assert.equal(packageJson.type, 'module')
assert.ok(packageJson.files.includes('client.js'))
assert.ok(packageJson.files.includes('index.js'))
assert.ok(packageJson.files.includes('locale/zh.json'))
assert.ok(packageJson.files.includes('icon.svg'))
assert.equal(packageJson.exports['./client'], './client.js')
assert.equal(packageJson.dsh.bundle.patch, './cordis.patch.yml')
assert.equal(packageJson.dsh.client.platform, 'web')

for (const dispose of disposers) dispose()
console.log(`client load test passed: ${literalKeys.size} literal keys, ${zhKeys.length} total keys per language, ${slots.length} slots registered`)
