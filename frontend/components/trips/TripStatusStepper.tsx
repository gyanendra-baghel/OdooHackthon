import type { TripStatus } from '@/lib/types';

const STEPS: TripStatus[] = ['DRAFT', 'DISPATCHED', 'COMPLETED'];

export default function TripStatusStepper({ currentStatus }: { currentStatus: TripStatus }) {
  if (currentStatus === 'CANCELLED') {
    return <span className="status-badge status-badge--red">Cancelled</span>;
  }
  const currentIdx = STEPS.indexOf(currentStatus);
  return (
    <div className="status-stepper">
      {STEPS.map((step, i) => {
        const cls =
          i < currentIdx ? 'status-stepper__step--done' : i === currentIdx ? 'status-stepper__step--active' : '';
        return (
          <div key={step} className="flex items-center">
            <span className={`status-stepper__step ${cls}`}>
              {i < currentIdx ? '✓' : i + 1}. {step.charAt(0) + step.slice(1).toLowerCase()}
            </span>
            {i < STEPS.length - 1 && <span className="status-stepper__divider" />}
          </div>
        );
      })}
    </div>
  );
}
