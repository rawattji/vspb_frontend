import { useState } from 'react';
import { Handle } from 'reactflow';
import { HANDLE_CONFIG } from '../../../config/edgeConfig';

export function MagneticHandle({ type, position, id, tone, topPercent, isLeft }) {
  const [isHovered, setIsHovered] = useState(false);

  const size = isHovered ? HANDLE_CONFIG.sizeHover : HANDLE_CONFIG.size;
  const wrapperSize = HANDLE_CONFIG.hitArea;
  const edgeOffset = 10;
  const wrapperOffset = -(edgeOffset + wrapperSize / 2);

  return (
    <div
      className="absolute flex items-center justify-center nodrag nopan"
      style={{
        top: `${topPercent}%`,
        ...(isLeft
          ? { left: wrapperOffset, width: wrapperSize, height: wrapperSize }
          : { right: wrapperOffset, left: 'auto', width: wrapperSize, height: wrapperSize }),
        transform: 'translateY(-50%)',
        zIndex: 10,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Handle
        type={type}
        position={position}
        id={id}
        className="!border-2 !border-white dark:!border-slate-950 !transition-all !duration-150 !ease-out"
        style={{
          width: size,
          height: size,
          minWidth: size,
          minHeight: size,
          margin: 0,
          backgroundColor: tone,
          boxShadow: isHovered ? `0 0 0 4px ${tone}40` : undefined,
        }}
      />
    </div>
  );
}
