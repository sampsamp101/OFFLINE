import { useState } from 'react'
import { howItWorksSteps } from '../../data/mock'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { Icon } from '../Icon'
import { HowBrowser } from './HowBrowser'
import { HowPhone } from './HowPhone'

export function HowItWorks() {
  const [index, setIndex] = useState(0)
  const isDesktop = useIsDesktop()
  const last = howItWorksSteps.length - 1
  const go = (i: number) => setIndex(Math.max(0, Math.min(last, i)))
  const step = index + 1

  return (
    <section id="how" className="how" aria-labelledby="how-title">
      <div className="how__inner">
        <div className="how__intro">
          <span className="eyebrow">How it works</span>
          <h2 id="how-title" className="section-title">Set it up once, then relax</h2>

          <ol className="how__steps">
            {howItWorksSteps.map((title, i) => (
              <li key={title}>
                <button
                  type="button"
                  className={i === index ? 'how__step how__step--active' : 'how__step'}
                  aria-current={i === index ? 'step' : undefined}
                  onClick={() => go(i)}
                >
                  <span className="how__num">{i + 1}</span>
                  {title}
                </button>
              </li>
            ))}
          </ol>

          <div className="how__caption">
            <span className="how__num how__num--on">{step}</span>
            {howItWorksSteps[index]}
          </div>
        </div>

        <div className="how__device">
          <div className="how__frame">{isDesktop ? <HowBrowser step={step} /> : <HowPhone step={step} />}</div>
          <div className="how__controls">
            <button type="button" className="icon-btn icon-btn--raised" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous step">
              <Icon name="back" size={18} />
            </button>
            <span className="how__dots" aria-label={`Step ${step} of ${howItWorksSteps.length}`}>
              {howItWorksSteps.map((t, i) => (
                <span key={t} className={i === index ? 'how__dot how__dot--on' : 'how__dot'} />
              ))}
            </span>
            <button type="button" className="icon-btn icon-btn--raised" onClick={() => go(index + 1)} disabled={index === last} aria-label="Next step">
              <Icon name="next" size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
