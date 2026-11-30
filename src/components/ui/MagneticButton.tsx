import { useRef, type PointerEvent, type ReactNode } from 'react'

interface MagneticProps {
  href: string
  children: ReactNode
  variant?: 'primary' | 'ghost'
  external?: boolean
  className?: string
  ariaLabel?: string
  /** Notified when a mouse starts or stops hovering (the hero uses it to cue the wink). */
  onHoverChange?: (hovering: boolean) => void
}

/**
 * A link that leans up to 5px toward a fine pointer and eases back; it steps up on hover and
 * presses on click. Performance: the box is measured once on enter (no read per move), the lean is
 * written straight to `transform`, and hover/press use the independent `translate` and `scale`
 * properties, so the three compose without animating CSS variables.
 */
export function MagneticButton({ href, children, variant = 'primary', external, className = '', ariaLabel, onHoverChange }: MagneticProps) {
  const ref = useRef<HTMLAnchorElement>(null)
  const box = useRef<DOMRect | null>(null)

  const onEnter = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== 'mouse') return
    box.current = ref.current?.getBoundingClientRect() ?? null
    onHoverChange?.(true)
  }
  const onMove = (e: PointerEvent<HTMLAnchorElement>) => {
    const r = box.current
    if (!r || !ref.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const x = ((e.clientX - r.left) / r.width - 0.5) * 10
    const y = ((e.clientY - r.top) / r.height - 0.5) * 10
    ref.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
  }
  const reset = () => {
    box.current = null
    if (ref.current) ref.current.style.transform = ''
    onHoverChange?.(false)
  }

  const base =
    'group relative inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-6 text-[0.95rem] font-medium tracking-tight transition-[transform,translate,scale,background-color,border-color,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-px active:scale-[0.97]'
  const styles =
    variant === 'primary'
      ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)] hover:bg-gold hover:text-[#0e0d0c]'
      : 'border border-line-strong text-ink hover:border-ink'

  return (
    <a
      ref={ref}
      href={href}
      aria-label={ariaLabel}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      onPointerEnter={onEnter}
      onPointerMove={onMove}
      onPointerLeave={reset}
      onFocus={() => onHoverChange?.(true)}
      onBlur={reset}
      className={`${base} ${styles} ${className}`}
    >
      {children}
    </a>
  )
}
