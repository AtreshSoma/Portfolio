import { AboutSection } from './components/AboutSection'
import { ContactSection } from './components/ContactSection'
import { ExperienceTimeline } from './components/ExperienceTimeline'
import { ExpertiseSection } from './components/ExpertiseSection'
import { Footer } from './components/Footer'
import { HeroSection } from './components/hero/HeroSection'
import { InterestsSection } from './components/interests/InterestsSection'
import { Navbar } from './components/Navbar'
import { PlatformSection } from './components/PlatformSection'
import { ProjectsSection } from './components/ProjectsSection'
import { MotionDirector } from './motion/MotionDirector'
import { ThemeProvider } from './theme/ThemeProvider'

export default function App() {
  return (
    <ThemeProvider>
      <div className="grain">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Navbar />
        <main id="main" tabIndex={-1} className="outline-none">
          <HeroSection />
          <AboutSection />
          <ExperienceTimeline />
          <ExpertiseSection />
          <PlatformSection />
          <ProjectsSection />
          <ContactSection />
          <InterestsSection />
        </main>
        <Footer />
      </div>
      {/* Loads GSAP, ScrollTrigger, SplitText and Lenis after hydration, then wires the scroll story. */}
      <MotionDirector />
    </ThemeProvider>
  )
}
