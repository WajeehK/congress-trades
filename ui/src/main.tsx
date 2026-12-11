/* Liquid-glass controls for The Insider House.
   The app stays the plain-JS app in web/static/app.js (data, routing, push). Each glass control is mounted in
   place of one of its native controls and drives it (a choice clicks the native pill, sets the native select or
   types into the native field), so every handler, URL and saved setting keeps working, and the glass follows the
   native control when the app changes it. Glass exists only while its control is on screen: it mounts when its
   view opens and unmounts, canvases and all, when the view closes, synchronously, so nothing is ever mounted
   into a display:none view (no 0x0 measurements) and only the current screen holds live glass. */
import './index.css'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, type Root } from 'react-dom/client'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft01Icon, ArrowRight01Icon, ArrowUpDownIcon, Cancel01Icon, FilterResetIcon, Moon02Icon, Notification01Icon,
  RefreshIcon, Search01Icon, Share08Icon, StarIcon, Sun03Icon,
} from '@hugeicons/core-free-icons'

import { GlassBadge, GlassButton, GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator, GlassTabs } from '@/components/liquid-glass'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { Checkbox } from '@/components/liquid-glass/controls/Checkbox'
import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast'

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)
const TINT = 'bg-white text-neutral-900 dark:bg-neutral-800 dark:text-white'
const SOLID = 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'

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

const NARROW = '(max-width: 860px)'
function useNarrow() {
  const [n, setN] = useState(() => matchMedia(NARROW).matches)
  useEffect(() => { const q = matchMedia(NARROW); const f = () => setN(q.matches); q.addEventListener('change', f); return () => q.removeEventListener('change', f) }, [])
  return n
}
const text = (el: Element | null) => (el?.textContent || '').trim()

// ---------------------------------------------------------------- slots
type Rule = {
  sel: string
  cls: string
  render: (el: HTMLElement) => ReactNode
  /** The native element the glass replaces on screen (default: the matched element). `null`: hide nothing. */
  hide?: (el: HTMLElement) => HTMLElement | null
  place?: (host: HTMLElement, el: HTMLElement) => void
}
type Slot = { el: HTMLElement; rule: Rule; host?: HTMLElement; root?: Root; hidden?: HTMLElement | null }
const rules: Rule[] = []
const slots = new Map<HTMLElement, Slot>()
const rule = (r: Rule) => rules.push(r)
/** Visible to the user: its parent has a box (no display:none or hidden view above it). */
const onScreen = (el: HTMLElement) => el.isConnected && !el.hidden && !!el.parentElement?.getClientRects().length

function mount(s: Slot) {
  const host = document.createElement('div')
  host.className = `lg-host ${s.rule.cls}`
  const hide = s.rule.hide ? s.rule.hide(s.el) : s.el
  if (s.rule.place) s.rule.place(host, s.el)
  else (hide ?? s.el).after(host)
  const root = createRoot(host)
  flushSync(() => root.render(s.rule.render(s.el)))  // native and glass swap within one frame
  hide?.classList.add('lg-hide')
  Object.assign(s, { host, root, hidden: hide })
}
function unmount(s: Slot) {
  s.root?.unmount()
  s.host?.remove()
  s.hidden?.classList.remove('lg-hide')
  Object.assign(s, { host: undefined, root: undefined, hidden: undefined })
}
let busy = false
function sync() {
  if (busy) return
  busy = true
  try {
    for (const r of rules) document.querySelectorAll<HTMLElement>(r.sel).forEach((el) => {
      if (!slots.has(el) && !el.closest('.lg-host')) slots.set(el, { el, rule: r })
    })
    for (const s of [...slots.values()]) {
      if (!s.el.isConnected) { unmount(s); slots.delete(s.el); continue }
      // the matched element may be the one we hide: judge by the spot it stands in
      const want = !s.el.hidden && onScreen(s.hidden ?? s.el)
      if (want && !s.root) mount(s)
      else if (!want && s.root) unmount(s)
    }
  } finally { busy = false }
}

// ---------------------------------------------------------------- pill groups → GlassTabs / GlassSelect
const ALL = '__all'
const enc = (v: string | undefined) => (v ? v : ALL)
const pills = (g: HTMLElement) => [...g.querySelectorAll<HTMLButtonElement>(':scope > button')]
const pickedPill = (g: HTMLElement) => { const on = pills(g).find((b) => b.classList.contains('on')); return on ? enc(on.dataset.v) : null }
const choosePill = (g: HTMLElement, v: string | null) => { if (v !== null && v !== pickedPill(g)) pills(g).find((b) => enc(b.dataset.v) === v)?.click() }
const SHORT: Record<string, string> = { Everyone: 'All' }
const pillOptions = (g: HTMLElement) => pills(g).map((b) => { const t = text(b); return { value: enc(b.dataset.v), label: SHORT[t] ?? t } })

function PillTabs({ group, label, size }: { group: HTMLElement; label: string; size: 'sm' | 'md' | 'lg' }) {
  const value = useLive(group, () => pickedPill(group))
  const narrow = useNarrow()
  const ref = useRef<HTMLSpanElement>(null)
  // in a scroll strip, keep the chosen tab in view
  useEffect(() => {
    const strip = ref.current?.closest('.lg-strip') as HTMLElement | null
    const on = strip?.querySelector<HTMLElement>('[aria-checked="true"]')
    if (!strip || !on) return
    const a = on.offsetLeft - 16, b = on.offsetLeft + on.offsetWidth + 16
    if (a < strip.scrollLeft) strip.scrollLeft = a
    else if (b > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = b - strip.clientWidth
  }, [value])
  const fit = narrow && pills(group).length > 4 ? 'sm' : size
  return (
    <>
      <span ref={ref} hidden />
      <GlassTabs aria-label={label} size={fit} value={value} onValueChange={(v) => choosePill(group, v)} options={pillOptions(group)} />
    </>
  )
}

function PillSelect({ group, label, className }: { group: HTMLElement; label: string; className: string }) {
  const value = useLive(group, () => pickedPill(group))
  return <GlassSelect label={label} className={className} value={value} onValueChange={(v) => choosePill(group, v)} options={pillOptions(group)} />
}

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

// ---------------------------------------------------------------- search fields → GlassInput
function SearchField({ label }: { label: HTMLElement }) {
  const input = label.querySelector('input') as HTMLInputElement
  const [v, setV] = useState(input.value)
  const typed = useRef(v)
  // the app clears or fills the field itself (Reset, deep links): follow it
  useEffect(() => {
    const t = setInterval(() => { if (input.value !== typed.current) { typed.current = input.value; setV(input.value) } }, 400)
    return () => clearInterval(t)
  }, [input])
  return (
    <GlassInput size="lg" className="w-full" type="text" inputMode="search" enterKeyHint="search" autoComplete="off"
      aria-label={input.placeholder} placeholder={input.placeholder} clearLabel="Clear search"
      start={<HugeiconsIcon icon={Search01Icon} />} value={v}
      onValueChange={(next: string) => {
        typed.current = next
        setV(next)
        input.value = next
        input.dispatchEvent(new Event('input', { bubbles: true }))
      }} />
  )
}

// ---------------------------------------------------------------- buttons
function MirrorButton({ button, icon, solid, full, size = 'lg' }: { button: HTMLElement; icon?: ReactNode; solid?: boolean; full?: boolean; size?: 'md' | 'lg' }) {
  const label = useLive(button, () => text(button))
  const disabled = useLive(button, () => (button as HTMLButtonElement).disabled === true, { attributes: true })
  return (
    <GlassButton material="tinted" size={size} icon={icon} iconPosition="start" disabled={disabled}
      className={`${solid ? SOLID : TINT} ${full ? 'w-full' : ''}`} onClick={() => button.click()}>
      {label}
    </GlassButton>
  )
}

function IconButton({ button, icon, label }: { button: HTMLElement; icon: ReactNode; label: string }) {
  return <GlassButton material="tinted" aria-label={label} className={`w-10 !px-0 ${TINT}`} icon={icon} onClick={() => button.click()} />
}

function MoreLink({ a }: { a: HTMLAnchorElement }) {
  const label = useLive(a, () => text(a))
  return (
    <GlassButton asChild material="tinted" size="lg" className={`w-full ${TINT}`} icon={<HugeiconsIcon icon={ArrowRight01Icon} />}>
      <a href={a.getAttribute('href') || '#'}>{label}</a>
    </GlassButton>
  )
}

function TopBar({ bar }: { bar: HTMLElement }) {
  const live = $('#live', bar) as HTMLElement
  const theme = $('#themeBtn', bar) as HTMLElement
  const narrow = useNarrow()
  const isBusy = useLive(live, () => live.classList.contains('busy'))
  const status = useLive(live, () => text($('#liveTxt', live)) || 'Live')
  const dark = useLive(document.documentElement, () => document.documentElement.dataset.theme === 'dark', { attributes: true, attributeFilter: ['data-theme'] })
  return (
    <GlassButtonGroup aria-label="Status and theme" className={TINT}>
      <GlassButtonGroupItem title={live.title} aria-label={narrow ? `${status}. ${live.title}` : undefined} className="gap-2" onClick={() => live.click()}>
        <span aria-hidden className={`block size-2 rounded-full ${isBusy ? 'animate-pulse bg-amber-500' : 'bg-emerald-500'}`} />
        {!narrow && <span className="font-mono text-xs uppercase tracking-wide">{status}</span>}
      </GlassButtonGroupItem>
      <GlassButtonGroupSeparator />
      <GlassButtonGroupItem aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => theme.click()}>
        <HugeiconsIcon icon={dark ? Sun03Icon : Moon02Icon} />
      </GlassButtonGroupItem>
    </GlassButtonGroup>
  )
}

function ProfileBar({ bar }: { bar: HTMLElement }) {
  const back = $('[data-back]', bar) as HTMLElement | null
  const fav = $('#favBtn', bar) as HTMLElement | null
  const bell = $('#bellBtn', bar) as HTMLElement | null
  const share = $('#shareBtn', bar) as HTMLElement | null
  const favOn = useLive(bar, () => !!fav?.classList.contains('on'))
  const bellOn = useLive(bar, () => !!bell?.classList.contains('on'))
  return (
    <div className="flex w-full items-center justify-between gap-2">
      {back && <IconButton button={back} label="Back" icon={<HugeiconsIcon icon={ArrowLeft01Icon} />} />}
      {(fav || bell || share) && (
        <GlassButtonGroup aria-label="Profile actions" className={TINT}>
          {fav && <GlassButtonGroupItem aria-label={fav.getAttribute('aria-label') || 'Star'} aria-pressed={favOn} className={favOn ? 'text-amber-500' : ''} onClick={() => fav.click()}><HugeiconsIcon icon={StarIcon} /></GlassButtonGroupItem>}
          {bell && <GlassButtonGroupItem aria-label={bellOn ? 'Following' : 'Follow'} aria-pressed={bellOn} className={bellOn ? 'text-(--brand-ink)' : ''} onClick={() => bell.click()}><HugeiconsIcon icon={Notification01Icon} /></GlassButtonGroupItem>}
          {share && <GlassButtonGroupItem aria-label="Share" onClick={() => share.click()}><HugeiconsIcon icon={Share08Icon} /></GlassButtonGroupItem>}
        </GlassButtonGroup>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- filter panels
function TradeFilters() {
  const sel = (id: string) => document.getElementById(id) as HTMLSelectElement
  const reset = document.getElementById('reset') as HTMLElement
  return (
    <div className="grid grid-cols-2 items-end gap-3 md:flex md:flex-wrap">
      <NativeSelect select={sel('sort')} label="Sort" className="col-span-2 !w-full md:!w-56" />
      <NativeSelect select={sel('dateField')} label="Dates" className="!w-full md:!w-40" />
      <NativeSelect select={sel('party')} label="Party" className="!w-full md:!w-44" />
      <NativeSelect select={sel('assetSel')} label="Assets" className="!w-full md:!w-52" />
      <GlassButton material="tinted" size="lg" className={`w-full md:w-auto ${TINT}`} icon={<HugeiconsIcon icon={FilterResetIcon} />} iconPosition="start" onClick={() => reset.click()}>
        Reset
      </GlassButton>
    </div>
  )
}

function PeopleSort() {
  const group = document.getElementById('polSort') as HTMLElement
  const dir = document.getElementById('polDir') as HTMLElement
  return (
    <div className="flex items-end gap-2">
      <PillSelect group={group} label="Sort by" className="!w-auto min-w-0 flex-1 md:max-w-64" />
      <MirrorButton button={dir} icon={<HugeiconsIcon icon={ArrowUpDownIcon} />} />
    </div>
  )
}

// ---------------------------------------------------------------- settings
function CheckSwitch({ input }: { input: HTMLInputElement }) {
  const on = useLive(input, () => input.checked, { attributes: true })
  return <Switch label="" checked={on} onChange={() => input.click()} />
}
function CheckBox({ input }: { input: HTMLInputElement }) {
  const on = useLive(input, () => input.checked, { attributes: true })
  return <Checkbox label="" checked={on} onChange={() => input.click()} />
}

declare global { interface Window { InsiderGlass?: { toast: (msg: string) => void } } }

function boot() {
  const toastHost = document.createElement('div')
  document.body.append(toastHost)
  // gather={false}: toasts here follow taps (star, watch, copy), so the page does not lean in for each one
  createRoot(toastHost).render(<GlassToaster title="Notifications" gather={false} />)
  window.InsiderGlass = { toast: (msg: string) => { toast(msg) } }

  // top bar: live status + theme, one toolbar
  rule({ sel: '#top .top-r', cls: 'top-r', render: (el) => <TopBar bar={el} /> })

  // search fields
  rule({ sel: '#v-trades label.search, #v-people label.search', cls: 'lg-block', render: (el) => <SearchField label={el} /> })

  // tab groups: category and date range scroll in a bounded strip on phones; the rest sit in their row
  const strips: [string, string][] = [['rangeSeg', 'Date range'], ['chamberSeg', 'Category'], ['polChamber', 'Category']]
  for (const [id, label] of strips) rule({ sel: `#${id}`, cls: 'lg-strip', render: (g) => <PillTabs group={g} label={label} size="md" /> })
  const tabs: [string, string, 'sm' | 'md'][] = [
    ['mbPills', 'Most bought window', 'sm'], ['mbPills2', 'Most bought window', 'md'], ['perfPills', 'Top performers period', 'sm'],
    ['lbPills', 'Scoreboard period', 'sm'], ['polPeriod', 'Return period', 'md'], ['unWin', 'Unusual activity window', 'md'], ['rtabs', 'Period', 'md'],
  ]
  for (const [id, label, size] of tabs) rule({ sel: `#${id}`, cls: 'lg-tabs', render: (g) => <PillTabs group={g} label={label} size={size} /> })
  // buys / sells: lifted out of its scroller so the lens is never clipped
  rule({ sel: '#sideSeg', cls: 'lg-tabs', hide: (el) => el.closest('.scroller') as HTMLElement, render: (g) => <PillTabs group={g} label="Buys or sells" size="md" /> })

  // filter panels
  rule({ sel: '#v-trades .controls > .scroller:has(#sort)', cls: 'lg-block', render: () => <TradeFilters /> })
  rule({ sel: '#v-people .controls > .scroller:has(#polSort)', cls: 'lg-block', render: () => <PeopleSort /> })

  // buttons and links
  rule({ sel: '#more', cls: 'lg-block lg-gap', render: (b) => <MirrorButton button={b} full /> })
  rule({ sel: 'a.more-btn', cls: 'lg-block lg-gap', render: (a) => <MoreLink a={a as HTMLAnchorElement} /> })
  rule({ sel: '#newsRefresh', cls: 'lg-inline', render: (b) => <MirrorButton button={b} size="md" icon={<HugeiconsIcon icon={RefreshIcon} />} /> })
  rule({ sel: '#newsNote', cls: 'lg-inline', hide: () => null, place: (h, el) => el.before(h), render: () => <GlassBadge className="bg-emerald-600 text-white">Live</GlassBadge> })
  rule({ sel: '.mbp-top', cls: 'mbp-top', render: (el) => <IconButton button={$('[data-back]', el) as HTMLElement} label="Back" icon={<HugeiconsIcon icon={ArrowLeft01Icon} />} /> })
  rule({ sel: '.pbar', cls: 'pbar', render: (el) => <ProfileBar bar={el} /> })
  rule({ sel: '#sheetX', cls: 'lg-close', render: (b) => <IconButton button={b} label="Close" icon={<HugeiconsIcon icon={Cancel01Icon} />} /> })
  rule({ sel: '#v-alerts .btn, #v-alerts .sbtn, #sheetBody .btn, #sheetBody .sbtn', cls: 'lg-inline', render: (b) => <MirrorButton button={b} solid={!b.classList.contains('ghost')} full={b.classList.contains('full')} /> })

  // settings: segmented choices, switches for settings that act at once, checkboxes for the Home sections list
  rule({ sel: '#v-alerts .pills[data-set]', cls: 'lg-tabs', render: (g) => <PillTabs group={g} label={text(g.closest('.set-row')?.querySelector('span') ?? null) || 'Setting'} size="sm" /> })
  rule({ sel: '#v-alerts label.pc-row > input[type=checkbox]:not([data-sec-tog]), #sheetBody label.pc-row > input[type=checkbox]', cls: 'lg-inline', render: (i) => <CheckSwitch input={i as HTMLInputElement} /> })
  rule({ sel: '#v-alerts label.pc-row > input[data-sec-tog]', cls: 'lg-inline', render: (i) => <CheckBox input={i as HTMLInputElement} /> })

  sync()
  const mo = new MutationObserver(sync)
  mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] })
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-hide'] })
  addEventListener('resize', sync)
  document.documentElement.dataset.glass = '1'
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
else boot()
