import { Link } from 'react-router-dom'
import heroUrl from '../assets/hero-sleeping.jpg'
import appStoreUrl from '../assets/badges/app-store.svg'
import googlePlayUrl from '../assets/badges/google-play.svg'
import linuxUrl from '../assets/badges/linux.png'
import macUrl from '../assets/badges/mac-app-store.svg'
import windowsUrl from '../assets/badges/windows.png'
import { Icon, type IconName } from '../components/Icon'
import { Logo } from '../components/Logo'
import { ThemeToggle } from '../components/ThemeToggle'
import { HowItWorks } from '../components/how/HowItWorks'

const features: { icon: IconName; title: string; text: string }[] = [
  { icon: 'bolt', title: 'Instant replies', text: 'Your AI answers friends right away, using the notes you leave for it.' },
  { icon: 'file', title: 'Share while away', text: 'Upload files and info so people get what they need without waiting.' },
  { icon: 'globe', title: 'Chat worldwide', text: 'Talk to anyone, anywhere. Catch up on everything when you’re back.' },
]

const badges = [
  { src: appStoreUrl, alt: 'Download on the App Store', className: '' },
  { src: googlePlayUrl, alt: 'Get it on Google Play', className: '' },
  { src: windowsUrl, alt: 'Get it for Windows', className: 'badge--crop' },
  { src: macUrl, alt: 'Download on the Mac App Store', className: 'badge--invert' },
  { src: linuxUrl, alt: 'Get it for Linux', className: 'badge--crop' },
]

export function Landing() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <div className="landing-nav__inner">
          <Logo />
          <nav className="landing-nav__links" aria-label="Sections">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#download">Download</a>
          </nav>
          <div className="landing-nav__actions">
            <ThemeToggle />
            <Link to="/login" className="btn btn--ghost btn--sm landing-nav__login">
              Log in
            </Link>
            <Link to="/signup" className="btn btn--primary btn--sm btn--pill">
              Sign up
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero__text">
            <span className="pill pill--soft">✦ AI replies while you’re away</span>
            <h1 className="hero__title">Stay in touch, even when you’re offline</h1>
            <p className="hero__lead">
              Offreply replies to your friends for you, shares the files they need, and gives you a simple catch-up when you’re back.
            </p>
            <div className="hero__cta">
              <Link to="/signup" className="btn btn--primary btn--pill">
                Get started free
              </Link>
              <a href="#how" className="btn btn--secondary btn--pill">
                See how it works
              </a>
            </div>
          </div>

          <div className="hero__visual">
            <img className="hero__photo" src={heroUrl} alt="A person asleep at their desk while their phone keeps chatting" />
            <div className="hero__chat card card--raised" aria-hidden="true">
              <span className="hero__chat-head">
                <span className="dot" /> Tim · AI is replying
              </span>
              <span className="bubble bubble--them">Free to catch up later?</span>
              <span className="bubble bubble--ai">I’m at work until 6pm. Talk then? ✦</span>
            </div>
          </div>
        </section>

        <section id="features" className="features" aria-label="Features">
          {features.map((f) => (
            <article key={f.title} className="feature card">
              <span className="feature__icon">
                <Icon name={f.icon} size={22} />
              </span>
              <h3>{f.title}</h3>
              <p className="muted">{f.text}</p>
            </article>
          ))}
        </section>

        <HowItWorks />

        <section id="download" className="download">
          <div className="download__card card card--raised">
            <span className="eyebrow">Download</span>
            <h2 className="section-title">Get Offreply on every device</h2>
            <p className="muted">Phone, tablet or computer. Your chats and offline notes stay in sync.</p>
            <div className="download__badges">
              {badges.map((b) => (
                <a key={b.alt} href="#download" className={`badge ${b.className}`}>
                  <img src={b.src} alt={b.alt} height={44} />
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <Logo size={24} />
        <span className="muted">© 2026 Offreply</span>
      </footer>
    </div>
  )
}
