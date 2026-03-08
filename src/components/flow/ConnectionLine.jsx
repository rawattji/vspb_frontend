import { getSmoothStepPath } from 'reactflow';
import { CONNECTION_LINE_STYLE } from '../../config/edgeConfig';

export function ConnectionLine({
  fromX,
  fromY,
  fromPosition,
  toX,
  toY,
  toPosition,
  connectionStatus,
}) {
  const [path] = getSmoothStepPath({
    sourceX: fromX,
    sourceY: fromY,
    sourcePosition: fromPosition,
    targetX: toX,
    targetY: toY,
    targetPosition: toPosition,
    borderRadius: 12,
  });

  const stroke =
    connectionStatus === 'invalid'
      ? '#ef4444'
      : connectionStatus === 'valid'
        ? '#22c55e'
        : CONNECTION_LINE_STYLE.stroke;

  return (
    <g>
      <path
        fill="none"
        stroke={stroke}
        strokeWidth={CONNECTION_LINE_STYLE.strokeWidth}
        strokeDasharray={CONNECTION_LINE_STYLE.strokeDasharray}
        d={path}
        style={{ animation: 'edgeFlow 0.6s linear infinite' }}
      />
      <circle
        cx={toX}
        cy={toY}
        r={6}
        fill={stroke}
        stroke="white"
        strokeWidth={2}
      />
    </g>
  );
}
