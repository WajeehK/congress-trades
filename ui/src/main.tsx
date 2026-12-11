/* Liquid-glass controls for The Insider House.
   The app itself stays the plain-JS app in web/static/app.js (data, routing, push). Each glass control here
   is mounted in place of one of its native controls and drives that control: a choice clicks the native
   pill or sets the native <select>, so every existing handler, URL and setting keeps working, and the
   glass follows the native control when the app changes it (reset, deep links, saved settings). */
import './index.css'

import { useEffect, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, type Root } from 'react-dom/client'
import { HugeiconsIcon } from '@hugeicons/react'
import { Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'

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

/* Glass only exists while the user can see it. Each slot stands for one native control: while the control
   is on screen (its view is open and the app has not hidden it) the glass is mounted and the native control
   is hidden; when the view closes, the glass is unmounted and its canvases go with it. This keeps the
   number of live glass canvases to the handful on the current screen, and a control is never mounted into a
   display:none view, where it would measure 0x0. */
type Slot = {
  el: HTMLElement
  cls: string
  render: (el: HTMLElement) => ReactNode
  when?: () => boolean
  place?: (host: HTMLElement, el: HTMLElement) => void
  host?: HTMLElement
  root?: Root
}
const slots: Slot[] = []
function slot(el: Element | null, cls: string, render: (el: HTMLElement) => ReactNode, opts: Pick<Slot, 'when' | 'place'> = {}) {
  if (el) slots.push({ el: el as HTMLElement, cls, render, ...opts })
}
const onScreen = (el: HTMLElement) => el.isConnected && !el.hidden && !el.parentElement?.closest('[hidden]')

function syncSlots() {
  for (const s of slots) {
    const want = onScreen(s.el) && (s.when ? s.when() : true)
    if (want && !s.root) {
      const host = document.createElement('div')
      host.className = s.cls
      if (s.place) s.place(host, s.el)
      else s.el.after(host)
      const root = createRoot(host)
      // synchronous, so the native control and its glass swap within one frame (no flash, no layout shift)
      flushSync(() => root.render(s.render(s.el)))
      s.el.classList.add('lg-hide')
      s.host = host
      s.root = root
    } else if (!want && s.root) {
      s.root.unmount()
      s.host?.remove()
      s.el.classList.remove('lg-hide')
      s.root = undefined
      s.host = undefined
    }
  }
  syncSwitches()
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

// ---------------------------------------------------------------- top bar buttons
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
function syncSwitches() {
  for (const [input, root] of switches) {
    if (input.isConnected && onScreen(input.closest('label') as HTMLElement)) continue
    root.unmount()
    input.nextElementSibling?.classList.contains('lg-switch') && input.nextElementSibling.remove()
    input.classList.remove('lg-hide')
    switches.delete(input)
  }
  document.querySelectorAll<HTMLInputElement>('#v-alerts label.pc-row > input[type=checkbox], #sheetBody label.pc-row > input[type=checkbox]').forEach((input) => {
    if (switches.has(input) || !onScreen(input.closest('label') as HTMLElement)) return
    const host = document.createElement('span')
    host.className = 'lg-switch'
    input.after(host)
    input.classList.add('lg-hide')
    const root = createRoot(host)
    flushSync(() => root.render(<CheckSwitch input={input} />))
    switches.set(input, root)
  })
}

// ---------------------------------------------------------------- toasts
declare global { interface Window { InsiderGlass?: { toast: (msg: string) => void } } }

const WIDE_ENOUGH = '(min-width: 440px)'  // six categories fit as one glass row from here; below, the app's own wrapping pills stay

function boot() {
  const toastHost = document.createElement('div')
  document.body.append(toastHost)
  // gather={false}: toasts here follow taps (star, watch, copy), so the page does not lean in for each one
  createRoot(toastHost).render(<GlassToaster title="Notifications" gather={false} />)
  window.InsiderGlass = { toast: (msg: string) => { toast(msg) } }

  const wide = () => matchMedia(WIDE_ENOUGH).matches
  const tabs: [string, string, 'sm' | 'md', (() => boolean)?][] = [
    ['chamberSeg', 'Category', 'md', wide], ['polChamber', 'Category', 'md', wide], ['sideSeg', 'Buys or sells', 'md'],
    ['mbPills', 'Most bought window', 'sm'], ['mbPills2', 'Most bought window', 'md'], ['perfPills', 'Top performers period', 'sm'],
    ['lbPills', 'Scoreboard period', 'sm'], ['polPeriod', 'Return period', 'md'], ['unWin', 'Unusual activity window', 'md'],
  ]
  for (const [id, label, size, when] of tabs) slot(document.getElementById(id), 'lg-tabs', (g) => <PillTabs group={g} label={label} size={size} />, { when })

  // Sort gets its own 48px row above the other filters, which stay the app's compact native selects.
  const sort = document.getElementById('sort') as HTMLSelectElement | null
  if (sort) slot(sort.closest('label.sel'), 'lg-sel', () => <NativeSelect select={sort} label="Sort" className="!w-56" />,
    { place: (host, el) => (el.closest('.scroller') ?? el).before(host) })

  slot(document.getElementById('themeBtn'), 'lg-top', (b) => <ThemeButton button={b} />)
  slot(document.getElementById('live'), 'lg-top', (b) => <LiveButton button={b} />)

  syncSlots()
  new MutationObserver(syncSlots).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'], childList: true })
  matchMedia(WIDE_ENOUGH).addEventListener('change', syncSlots)
  document.documentElement.dataset.glass = '1'
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
else boot()
