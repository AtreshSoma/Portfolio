import { FileText, Menu, Moon, Sun, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { links, nav, person } from '../data/site'
import { useActiveSection } from '../hooks/useActiveSection'
import { useTheme } from '../theme/context'
import { GitHubIcon, LinkedInIcon } from './ui/BrandIcons'
import { loadMotion } from '../motion/runtime'

const sectionIds = nav.flatMap((n) => [n.id, ...(n.also ?? [])])

export function Navbar() {
  const active = useActiveSection(sectionIds)
  const activeNav = nav.find((n) => n.id === active || n.also?.includes(active ?? ''))?.id
  const { toggle } = useTheme()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuButton.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    // The smooth-scroll engine drives wheel scrolling itself, so pause it while the sheet is open.
    loadMotion().then(({ lenis }) => lenis?.stop())
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      loadMotion().then(({ lenis }) => lenis?.start())
    }
  }, [open])

  const iconBtn =
    'inline-flex size-11 items-center justify-center rounded-full text-ink-2 transition-colors duration-200 hover:bg-ink/8 hover:text-ink'

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled ? 'border-b border-line bg-bg/75 backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <span data-progress aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-cobalt to-gold" />
      <nav aria-label="Primary" className="container-x flex h-16 items-center justify-between gap-4">
        <a href="#top" className="group flex min-h-11 items-center gap-2.5">
          <span aria-hidden="true" className="size-2 rounded-full bg-gold transition-transform duration-300 group-hover:scale-150" />
          <span translate="no" className="display text-[1.6rem] leading-none tracking-[-0.01em]">
            {person.displayName}
          </span>
          <span className="sr-only">, back to top</span>
        </a>

        <ul className="hidden items-center gap-1 rounded-full border border-line px-1.5 py-1 md:flex">
          {nav.map((item) => {
            const isActive = activeNav === item.id
            return (
              <li key={item.id} className="relative">
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative z-10 block rounded-full px-4 py-1.5 text-sm transition-colors duration-200 ${
                    isActive ? 'text-ink' : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  {item.label}
                </a>
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 rounded-full bg-ink/8 ring-1 ring-line-strong transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isActive ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}
                />
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-0.5">
          <a href={links.github} target="_blank" rel="noopener noreferrer" className={iconBtn} aria-label="GitHub profile (opens in a new tab)">
            <GitHubIcon />
          </a>
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className={iconBtn} aria-label="LinkedIn profile (opens in a new tab)">
            <LinkedInIcon />
          </a>
          <button type="button" onClick={toggle} className={iconBtn} aria-label="Toggle light and dark theme">
            {/* Both icons are always rendered and CSS picks one, so prerendered markup never
                depends on the visitor's theme (no hydration mismatch, no flash). */}
            <Sun className="light-hidden size-[18px]" aria-hidden="true" />
            <Moon className="dark-hidden size-[18px]" aria-hidden="true" />
          </button>
          {links.resume && (
            <a
              href={links.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 hidden items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm text-ink transition-colors hover:border-ink sm:inline-flex"
            >
              <FileText className="size-4" aria-hidden="true" /> Résumé
            </a>
          )}
          <button
            ref={menuButton}
            type="button"
            className={`${iconBtn} md:hidden`}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {open && (
          <div id="mobile-menu" className="panel-in fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto overscroll-contain bg-bg md:hidden">
            <ul className="container-x flex flex-col pt-6">
              {nav.map((item, i) => (
                <li key={item.id} className="rise border-b border-line" style={{ animationDelay: `${i * 0.04}s` }}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => setOpen(false)}
                    aria-current={activeNav === item.id ? 'location' : undefined}
                    className="display flex items-baseline justify-between py-5 text-5xl text-ink"
                  >
                    {item.label}
                    <span className="font-mono text-xs tracking-widest text-ink-3">0{i + 1}</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="container-x mt-8 flex gap-3">
              <a href={links.github} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line-strong px-5">
                <GitHubIcon /> GitHub
              </a>
              <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line-strong px-5">
                <LinkedInIcon /> LinkedIn
              </a>
              {links.resume && (
                <a href={links.resume} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line-strong px-5">
                  <FileText className="size-4" aria-hidden="true" /> Résumé
                </a>
              )}
            </div>
          </div>
        )}
    </header>
  )
}
