import type { ScoringBreakdown } from '../types';

export function FactorsList({ factors }: { factors: ScoringBreakdown[] }) {
  const positive = factors.filter((f) => f.weightedContribution >= 0);
  const risk = factors.filter((f) => f.weightedContribution < 0);

  return (
    <div>
      {positive.map((f, i) => (
        <div key={`p-${i}`} className="factor-row">
          <div className="factor-indicator" style={{ background: '#2D6A4F' }} />
          <div className="factor-name">{f.criterionName.replace(/_/g, ' ')}</div>
          <div className="factor-impact" style={{ color: '#2D6A4F' }}>+{Math.abs(f.weightedContribution).toFixed(1)}</div>
        </div>
      ))}
      {risk.map((f, i) => (
        <div key={`r-${i}`} className="factor-row">
          <div className="factor-indicator" style={{ background: '#A44A3F' }} />
          <div className="factor-name">{f.criterionName.replace(/_/g, ' ')}</div>
          <div className="factor-impact" style={{ color: '#A44A3F' }}>{f.weightedContribution.toFixed(1)}</div>
        </div>
      ))}
    </div>
  );
}
