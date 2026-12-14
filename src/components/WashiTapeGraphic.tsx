import React from 'react';
import { StickerDefinition } from '../types/diary';

interface WashiTapeGraphicProps {
  style: NonNullable<StickerDefinition['washiStyle']>;
  className?: string;
}

export const WashiTapeGraphic: React.FC<WashiTapeGraphicProps> = ({
  style,
  className = 'w-28 h-7',
}) => {
  const patternId = `washi-${style.pattern}-${style.bg.replace('#', '')}`;

  return (
    <svg
      viewBox="0 0 140 34"
      className={`${className} drop-shadow-[0_2px_3px_rgba(0,0,0,0.12)] select-none`}
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={patternId}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <rect width="16" height="16" fill={style.bg} fillOpacity="0.92" />
          {style.pattern === 'check' && (
            <>
              <rect
                x="0"
                y="0"
                width="8"
                height="8"
                fill={style.accent}
                fillOpacity="0.35"
              />
              <rect
                x="8"
                y="8"
                width="8"
                height="8"
                fill={style.accent}
                fillOpacity="0.35"
              />
            </>
          )}
          {style.pattern === 'dots' && (
            <>
              <circle
                cx="4"
                cy="4"
                r="1.8"
                fill={style.accent}
                fillOpacity="0.65"
              />
              <circle
                cx="12"
                cy="12"
                r="1.8"
                fill={style.accent}
                fillOpacity="0.65"
              />
            </>
          )}
          {style.pattern === 'stripes' && (
            <path
              d="M0 16 L16 0 M-4 4 L4 -4 M12 20 L20 12"
              stroke={style.accent}
              strokeWidth="3"
              strokeOpacity="0.45"
            />
          )}
          {style.pattern === 'hearts' && (
            <path
              d="M8 12.5 C8 12.5 3.5 9.2 3.5 6.4 C3.5 5 4.6 4 5.9 4 C6.8 4 7.6 4.5 8 5.2 C8.4 4.5 9.2 4 10.1 4 C11.4 4 12.5 5 12.5 6.4 C12.5 9.2 8 12.5 8 12.5 Z"
              fill={style.accent}
              fillOpacity="0.6"
            />
          )}
          {style.pattern === 'stars' && (
            <polygon
              points="8,2.5 9.5,6 13.3,6.3 10.4,8.8 11.3,12.5 8,10.5 4.7,12.5 5.6,8.8 2.7,6.3 6.5,6"
              fill={style.accent}
              fillOpacity="0.7"
            />
          )}
        </pattern>
      </defs>

      {/* Torn-edge washi tape silhouette */}
      <path
        d="M3,2 L137,2 L135,7 L138,13 L135,19 L139,25 L136,32 L3,32 L6,26 L2,20 L5,13 L2,7 Z"
        fill={`url(#${patternId})`}
      />
      <path
        d="M3,2 L137,2 L135,7 L138,13 L135,19 L139,25 L136,32 L3,32 L6,26 L2,20 L5,13 L2,7 Z"
        fill="none"
        stroke="rgba(58,58,54,0.12)"
        strokeWidth="0.8"
      />
    </svg>
  );
};
