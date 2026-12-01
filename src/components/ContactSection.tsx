import { ArrowUpRight, FileText, Mail } from 'lucide-react'
import { contact, links } from '../data/site'
import { GitHubIcon, LinkedInIcon } from './ui/BrandIcons'
import { MagneticButton } from './ui/MagneticButton'

export function ContactSection() {
  // "Let's Build Something Meaningful." → the last word carries the italic emphasis.
  const words = contact.heading.replace("'", '’').replace(/\.$/, '').split(' ')
  const last = words.pop()
  const channels = [
    { label: 'LinkedIn', handle: 'in/atresh', href: links.linkedin, Icon: LinkedInIcon },
    { label: 'GitHub', handle: '@atreshsoma', href: links.github, Icon: GitHubIcon },
    ...(links.email ? [{ label: 'Email', handle: links.email, href: `mailto:${links.email}`, Icon: Mail }] : []),
    ...(links.resume ? [{ label: 'Résumé', handle: 'PDF', href: links.resume, Icon: FileText }] : []),
  ]

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden pt-16 pb-14 sm:pt-24 sm:pb-20">
      <div className="container-x">
        <p className="eyebrow mb-5 flex items-center gap-3 text-ink-3">
          <span className="text-gold-ink">06</span>
          <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
          Contact
        </p>
        <h2 id="contact-title" data-split="words" className="display max-w-[14ch] text-[clamp(2.9rem,7.6vw,7.5rem)] text-ink">
          {words.join(' ')} <em className="text-gold-ink">{last}.</em>
        </h2>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-lg leading-relaxed text-ink-2 sm:text-xl">{contact.body}</p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Topics I am open to discussing">
              {contact.topics.map((topic) => (
                <li key={topic} className="rounded-full border border-line bg-bg-raised px-3 py-1 font-mono text-[0.68rem] text-ink-2">
                  {topic}
                </li>
              ))}
            </ul>
            <div className="mt-7">
              <MagneticButton href={links.linkedin} external ariaLabel="Connect on LinkedIn (opens in a new tab)">
                Connect on LinkedIn <ArrowUpRight className="size-4" aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>

          <ul className="self-start border-t border-line lg:col-span-6 lg:col-start-7">
            {channels.map(({ label, handle, href, Icon }) => (
              <li key={label} className="border-b border-line">
                <a
                  href={href}
                  {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="group flex min-h-16 items-center gap-4 py-5"
                >
                  <Icon className="size-5 text-ink-3 transition-colors group-hover:text-gold-ink" aria-hidden="true" />
                  <span className="display text-[2rem] text-ink transition-transform duration-300 group-hover:translate-x-1">{label}</span>
                  <span className="ml-auto font-mono text-sm text-ink-3 transition-colors group-hover:text-ink">{handle}</span>
                  <ArrowUpRight className="size-5 text-ink-3 transition-[translate,color] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" aria-hidden="true" />
                  {href.startsWith('http') && <span className="sr-only">(opens in a new tab)</span>}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
