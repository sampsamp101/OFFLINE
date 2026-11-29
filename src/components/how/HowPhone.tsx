import { Icon } from '../Icon'
import { StepScreen } from './StepScreen'
import { stepTitles } from './stepData'

/** Realistic phone mockup showing one "How it works" step. */
export function HowPhone({ step }: { step: number }) {
  return (
    <div className="how-phone" role="img" aria-label={`Phone showing step ${step}: ${stepTitles[step - 1]}`}>
      <span className="how-phone__btn how-phone__btn--vol1" />
      <span className="how-phone__btn how-phone__btn--vol2" />
      <span className="how-phone__btn how-phone__btn--power" />
      <div className="how-phone__body">
        <div className="how-phone__screen">
          <span className="how-phone__camera" />
          <div className="how-phone__title">{stepTitles[step - 1]}</div>
          <div className="how-phone__content">
            <StepScreen step={step} />
          </div>
          <div className="how-phone__nav">
            <Icon name="back" size={14} strokeWidth={2.4} />
            <span className="how-phone__home" />
            <span className="how-phone__recents" />
          </div>
        </div>
      </div>
    </div>
  )
}
