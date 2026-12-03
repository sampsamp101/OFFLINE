import { LogoMark } from '../Logo'
import { StepScreen } from './StepScreen'
import { demoMenu, demoMenuActive, stepTitles } from './stepData'

/** Browser-window mockup of the desktop app showing one "How it works" step. */
export function HowBrowser({ step }: { step: number }) {
  const active = demoMenuActive(step)
  return (
    <div className="how-browser" role="img" aria-label={`Web app showing step ${step}: ${stepTitles[step - 1]}`}>
      <div className="how-browser__chrome">
        <span className="how-browser__lights">
          <span />
          <span />
          <span />
        </span>
        <span className="how-browser__tab">Offreply · {stepTitles[step - 1]}</span>
      </div>
      <div className="how-browser__body">
        <div className="how-browser__side">
          <span className="how-browser__brand">
            <LogoMark size={20} />
            Offreply
          </span>
          {demoMenu.map((m) => (
            <span key={m} className={m === active ? 'how-browser__item how-browser__item--active' : 'how-browser__item'}>
              {m}
            </span>
          ))}
        </div>
        <div className="how-browser__main">
          <span className="how-browser__heading">{stepTitles[step - 1]}</span>
          <StepScreen step={step} wide />
        </div>
      </div>
    </div>
  )
}
