import { Progress, Tooltip } from 'antd';

function getScoreColor(score: number): string {
  if (score >= 70) return '#2D6A4F';
  if (score >= 40) return '#B08D57';
  return '#A44A3F';
}

export function ScoreBadge({ score, size = 80 }: { score: number; size?: number }) {
  return (
    <Tooltip title={`Скор: ${score.toFixed(1)}`}>
      <Progress
        type="circle"
        percent={score}
        size={size}
        strokeColor={getScoreColor(score)}
        trailColor="#E8E4DF"
        strokeWidth={6}
        format={(val) => Math.round(val || 0)}
      />
    </Tooltip>
  );
}

export function ScoreInline({ score }: { score: number }) {
  return (
    <span className="score-num" style={{ color: getScoreColor(score) }}>
      {Math.round(score)}
    </span>
  );
}
