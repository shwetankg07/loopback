import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8')

function luminance(hex: string): number {
  const channel = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/* The stylesheet declares each theme in its own block: the base :root is
   dark, then the light theme appears twice (media query + data-theme). */
function blocks(): { dark: string; light: string[] } {
  const media = css.indexOf('@media (prefers-color-scheme: light)')
  const lightAttr = css.indexOf(':root[data-theme="light"]')
  const darkAttr = css.indexOf(':root[data-theme="dark"]')
  assert.ok(media > 0 && lightAttr > media && darkAttr > lightAttr, 'theme blocks not found')
  return {
    dark: css.slice(0, media),
    light: [css.slice(media, lightAttr), css.slice(lightAttr, darkAttr)],
  }
}

function value(block: string, name: string): string {
  const match = block.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'))
  assert.ok(match, `${name} missing from theme block`)
  return match[1]
}

test('light editor colors reach 4.5:1 against their own --ink', () => {
  for (const block of blocks().light) {
    const ink = value(block, '--ink')
    for (const name of ['--syn-comment', '--syn-number', '--syn-type', '--syn-function', '--syn-string', '--gutter']) {
      const color = value(block, name)
      assert.ok(contrast(color, ink) >= 4.5, `${name} ${color} on ${ink} is ${contrast(color, ink).toFixed(2)}:1`)
    }
  }
})

test('dark gutter line numbers reach 4.5:1 against --ink', () => {
  const { dark } = blocks()
  const ink = value(dark, '--ink')
  const gutter = value(dark, '--gutter')
  assert.ok(contrast(gutter, ink) >= 4.5, `--gutter ${gutter} on ${ink} is ${contrast(gutter, ink).toFixed(2)}:1`)
})
