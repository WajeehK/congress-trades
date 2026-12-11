/* Liquid-glass controls for The Insider House.
   The app itself stays the plain-JS app in web/static/app.js (data, routing, push). Each glass control here
   is mounted in place of one of its native controls and drives that control: a choice clicks the native
   pill or sets the native <select>, so every existing handler, URL and setting keeps working, and the
   glass follows the native control when the app changes it (reset, deep links, saved settings). */
import './index.css'

import { useEffect, useState, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUpDownIcon, FilterResetIcon, Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'

import { GlassButton, GlassTabs } from '@/components/liquid-glass'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast'

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)

/** Re-reads `read()` whenever the observed element changes, and on a slow tick for values set from code. */
function useLive<T extends string | boolean | null>(target: Node, read: () => T, init: MutationObserverInit = { subtree: true, attributes: true, childList: true, characterData: true }): T {
  const [v, setV] = useState<T>(read)
  useEffect(() => {
    const sync = () => setV(read())
    const mo = new MutationObserver(sync)
    mo.observe(target, init)
    target.addEventListener('change', sync)
    const t = window.setInterval(sync, 600)
    sync()
    return () => { mo.disconnect(); target.removeEventListener('change', sync); clearInterval(t) }
  }, [target])
  return v
}

/** Puts a host element after `el`, hides `el`, and keeps the host hidden whenever the app hides `el`. */
function mountAfter(el: Element | null, cls: string, node: (el: HTMLElement) => ReactNode): Root | null {
  if (!el) return null
  const host = document.createElement('div')
  host.className = cls
  el.after(host)
  el.classList.add('lg-hide')
  const mirror = () => { host.hidden = (el as HTMLElement).hidden }
  new MutationObserver(mirror).observe(el, { attributes: true, attributeFilter: ['hidden'] })
  mirror()
  const root = createRoot(host)
  root.render(node(el as HTMLElement))
  return root
}

// ---------------------------------------------------------------- pill groups → GlassTabs / GlassSelect
const ALL = '__all'
const enc = (v: string | undefined) => (v ? v : ALL)
const pills = (g: HTMLElement) => [...g.querySelectorAll<HTMLButtonElement>(':scope > button')]
const pickedPill = (g: HTMLElement) => { const on = pills(g).find((b) => b.classList.contains('on')); return on ? enc(on.dataset.v) : null }
const choosePill = (g: HTMLElement, v: string | null) => { if (v !== null && v !== pickedPill(g)) pills(g).find((b) => enc(b.dataset.v) === v)?.click() }
const SHORT: Record<string, string> = { Everyone: 'All' }  // the category row has to fit a phone
const pillOptions = (g: HTMLElement) => pills(g).map((b) => { const t = (b.textContent || '').trim(); return { value: enc(b.dataset.v), label: SHORT[t] ?? t } })

const NARROW = '(max-width: 860px)'
function useNarrow() {
  const [n, setN] = useState(() => matchMedia(NARROW).matches)
  useEffect(() => { const q = matchMedia(NARROW); const f = () => setN(q.matches); q.addEventListener('change', f); return () => q.removeEventListener('change', f) }, [])
  return n
}

function PillTabs({ group, label, size }: { group: HTMLElement; label: string; size: 'sm' | 'md' | 'lg' }) {
  const value = useLive(group, () => pickedPill(group))
  const narrow = useNarrow()
  // six categories only fit a 390px phone at the small size
  const fit = narrow && pills(group).length > 5 ? 'sm' : size
  const options = fit === size ? pillOptions(group) : pillOptions(group).map((o) => ({ ...o, label: <span className="text-[11.5px] tracking-tight">{o.label}</span> }))
  return <GlassTabs aria-label={label} size={fit} value={value} onValueChange={(v) => choosePill(group, v)} options={options} />
}

function PillSelect({ group, label, className }: { group: HTMLElement; label: string; className: string }) {
  const value = useLive(group, () => pickedPill(group))
  return <GlassSelect label={label} className={className} value={value} onValueChange={(v) => choosePill(group, v)} options={pillOptions(group)} />
}

// ---------------------------------------------------------------- native <select> → GlassSelect
function NativeSelect({ select, label, className }: { select: HTMLSelectElement; label: string; className: string }) {
  const value = useLive(select, () => enc(select.value))
  const options = [...select.options].map((o) => ({ value: enc(o.value), label: o.textContent || '' }))
  return (
    <GlassSelect label={label} className={className} value={value} options={options}
      onValueChange={(v) => {
        if (v === null) return
        select.value = v === ALL ? '' : v
        select.dispatchEvent(new Event('change', { bubbles: true }))
      }} />
  )
}

// ---------------------------------------------------------------- buttons that stand for a native button
function MirrorButton({ button, icon, size, label }: { button: HTMLElement; icon: ReactNode; size: 'md' | 'lg'; label?: boolean }) {
  const text = useLive(button, () => (button.textContent || '').trim())
  return (
    <GlassButton material="tinted" size={size} icon={icon} iconPosition="start" aria-label={label ? undefined : button.getAttribute('aria-label') || text}
      className={`bg-white text-neutral-900 dark:bg-neutral-800 dark:text-white ${label ? '' : (size === 'md' ? 'w-10 !px-0' : 'w-12 !px-0')}`}
      onClick={() => button.click()}>
      {label ? text : null}
    </GlassButton>
  )
}

function ThemeButton({ button }: { button: HTMLElement }) {
  const dark = useLive(document.documentElement, () => document.documentElement.dataset.theme === 'dark', { attributes: true, attributeFilter: ['data-theme'] })
  return (
    <GlassButton material="tinted" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="w-10 !px-0 bg-white text-neutral-900 dark:bg-neutral-800 dark:text-white"
      icon={<HugeiconsIcon icon={dark ? Sun03Icon : Moon02Icon} />} onClick={() => button.click()} />
  )
}

function LiveButton({ button }: { button: HTMLElement }) {
  const busy = useLive(button, () => button.classList.contains('busy'))
  const text = useLive(button, () => ($('#liveTxt', button)?.textContent || 'Live').trim())
  const narrow = useNarrow()  // on a phone the app shows only the status dot
  return (
    <GlassButton material="tinted" title={button.title} iconPosition="start" aria-label={narrow ? `${text}. ${button.title}` : undefined}
      className={`bg-white font-mono text-xs uppercase tracking-wide text-neutral-900 dark:bg-neutral-800 dark:text-white ${narrow ? 'w-10 !px-0' : ''}`}
      icon={<span aria-hidden className={`block size-2 rounded-full ${busy ? 'animate-pulse bg-amber-500' : 'bg-emerald-500'}`} />}
      onClick={() => button.click()}>
      {narrow ? null : text}
    </GlassButton>
  )
}

// ---------------------------------------------------------------- settings checkboxes → Switch
function CheckSwitch({ input }: { input: HTMLInputElement }) {
  const on = useLive(input, () => input.checked, { attributes: true })
  return <Switch label="" checked={on} onChange={() => input.click()} />
}

const switches = new Map<HTMLInputElement, Root>()
function mountSwitches() {
  for (const [input, root] of switches) if (!input.isConnected) { root.unmount(); switches.delete(input) }
  document.querySelectorAll<HTMLInputElement>('#v-alerts label.pc-row > input[type=checkbox], #sheetBody label.pc-row > input[type=checkbox]').forEach((input) => {
    if (switches.has(input)) return
    const host = document.createElement('span')
    host.className = 'lg-switch'
    input.after(host)
    input.classList.add('lg-hide')
    const root = createRoot(host)
    root.render(<CheckSwitch input={input} />)
    switches.set(input, root)
  })
}

// ---------------------------------------------------------------- toasts
declare global { interface Window { InsiderGlass?: { toast: (msg: string) => void } } }

function boot() {
  const toastHost = document.createElement('div')
  document.body.append(toastHost)
  createRoot(toastHost).render(<GlassToaster title="Notifications" />)
  window.InsiderGlass = { toast: (msg: string) => { toast(msg) } }

  const tabs: [string, string, 'sm' | 'md'][] = [
    ['chamberSeg', 'Category', 'md'], ['polChamber', 'Category', 'md'], ['sideSeg', 'Buys or sells', 'md'],
    ['mbPills', 'Most bought window', 'sm'], ['mbPills2', 'Most bought window', 'md'], ['perfPills', 'Top performers period', 'sm'],
    ['lbPills', 'Scoreboard period', 'sm'], ['polPeriod', 'Return period', 'md'], ['unWin', 'Unusual activity window', 'md'],
  ]
  for (const [id, label, size] of tabs) mountAfter(document.getElementById(id), 'lg-tabs', (g) => <PillTabs group={g} label={label} size={size} />)
  mountAfter(document.getElementById('rangeSeg'), 'lg-sel', (g) => <PillSelect group={g} label="Date range" className="!w-36" />)
  mountAfter(document.getElementById('polSort'), 'lg-sel', (g) => <PillSelect group={g} label="Sort people by" className="!w-44" />)

  const selects: [string, string, string][] = [['sort', 'Sort', '!w-52'], ['dateField', 'Dates', '!w-36'], ['assetSel', 'Assets', '!w-44'], ['party', 'Party', '!w-36']]
  for (const [id, label, w] of selects) {
    const s = document.getElementById(id) as HTMLSelectElement | null
    if (s) mountAfter(s.closest('label.sel'), 'lg-sel', () => <NativeSelect select={s} label={label} className={w} />)
  }
  mountAfter(document.getElementById('reset'), 'lg-top', (b) => <MirrorButton button={b} size="lg" label icon={<HugeiconsIcon icon={FilterResetIcon} />} />)
  mountAfter(document.getElementById('polDir'), 'lg-top', (b) => <MirrorButton button={b} size="lg" label icon={<HugeiconsIcon icon={ArrowUpDownIcon} />} />)
  mountAfter(document.getElementById('themeBtn'), 'lg-top', (b) => <ThemeButton button={b} />)
  mountAfter(document.getElementById('live'), 'lg-top', (b) => <LiveButton button={b} />)

  mountSwitches()
  const mo = new MutationObserver(mountSwitches)
  for (const id of ['v-alerts', 'sheetBody']) { const el = document.getElementById(id); if (el) mo.observe(el, { childList: true, subtree: true }) }
  document.documentElement.dataset.glass = '1'
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
else boot()
