import React from 'react';
import type { LumiMood } from '@/src/types/signova';

interface LumiMascotProps {
  mood: LumiMood;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
}

const SIZE_MAP = {
  sm: 56,
  md: 96,
  lg: 140,
};

export const LumiMascot: React.FC<LumiMascotProps> = ({
  mood,
  size = 'md',
  className = '',
  label,
}) => {
  const px = SIZE_MAP[size];

  const animationClass =
    mood === 'celebratory' || mood === 'excited'
      ? 'animate-lumi-celebrate'
      : mood === 'sleepy'
        ? 'animate-lumi-sleep'
        : mood === 'encouraging' || mood === 'proud'
          ? 'animate-lumi-nod'
          : 'animate-lumi-float';

  const moodLabel =
    label ??
    {
      happy: 'Lumi mascot smiling happily',
      excited: 'Lumi mascot cheering excitedly',
      proud: 'Lumi mascot smiling proudly',
      sleepy: 'Lumi mascot resting peacefully',
      gentle_disappointed: 'Lumi mascot offering a gentle encouraging look',
      encouraging: 'Lumi mascot giving a supportive nod',
      celebratory: 'Lumi mascot celebrating your achievement',
    }[mood];

  return (
    <div
      className={`inline-flex items-center justify-center select-none ${animationClass} ${className}`}
      style={{ width: px, height: px }}
      role="img"
      aria-label={moodLabel}
    >
      <svg
        viewBox="0 0 120 120"
        width={px}
        height={px}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible"
      >
        {/* Celebratory Sparkles */}
        {(mood === 'celebratory' || mood === 'excited') && (
          <g>
            <path
              d="M18 26 L21 19 L24 26 L31 29 L24 32 L21 39 L18 32 L11 29 Z"
              fill="#D97706"
            />
            <path
              d="M98 20 L100 15 L102 20 L107 22 L102 24 L100 29 L98 24 L93 22 Z"
              fill="#F06449"
            />
            {mood === 'celebratory' && (
              <>
                <circle cx="24" cy="54" r="3" fill="#10B981" />
                <circle cx="99" cy="48" r="3.5" fill="#D97706" />
              </>
            )}
          </g>
        )}

        {/* Sleepy Zzz */}
        {mood === 'sleepy' && (
          <g fill="#565B56" className="dark:fill-[#A7B0A8]">
            <text x="86" y="28" fontSize="12" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              z
            </text>
            <text x="96" y="18" fontSize="15" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              Z
            </text>
          </g>
        )}

        {/* Soft ground shadow */}
        <ellipse cx="60" cy="110" rx="28" ry="5" fill="#181A18" fillOpacity="0.1" />

        {/* Organic outer emerald hood / body */}
        <path
          d="M24 64 C24 34, 40 20, 60 20 C80 20, 96 34, 96 64 C96 89, 82 104, 60 104 C38 104, 24 89, 24 64 Z"
          fill="#059669"
        />

        {/* Little leaf/lantern sprout on top */}
        <path
          d="M60 21 C60 13, 66 9, 72 11 C70 17, 65 21, 60 21 Z"
          fill="#10B981"
        />
        <path
          d="M60 21 C57 14, 51 12, 47 15 C50 19, 55 21, 60 21 Z"
          fill="#34D399"
        />

        {/* Warm cream face mask */}
        <path
          d="M34 61 C34 43, 45 34, 60 34 C75 34, 86 43, 86 61 C86 76, 76 86, 60 86 C44 86, 34 76, 34 61 Z"
          fill="#FAF8F4"
        />

        {/* Belly crest */}
        <path
          d="M46 90 C49 84, 71 84, 74 90 C71 97, 49 97, 46 90 Z"
          fill="#F2EDE3"
        />

        {/* Blush cheeks */}
        <ellipse
          cx="43"
          cy="66"
          rx="5"
          ry="3"
          fill={mood === 'gentle_disappointed' ? '#D97706' : '#F06449'}
          fillOpacity={mood === 'sleepy' ? '0.2' : '0.32'}
        />
        <ellipse
          cx="77"
          cy="66"
          rx="5"
          ry="3"
          fill={mood === 'gentle_disappointed' ? '#D97706' : '#F06449'}
          fillOpacity={mood === 'sleepy' ? '0.2' : '0.32'}
        />

        {/* Eyes by Mood */}
        {mood === 'sleepy' ? (
          <g stroke="#181A18" strokeWidth="3" strokeLinecap="round">
            <path d="M43 56 Q48 60 53 56" />
            <path d="M67 56 Q72 60 77 56" />
          </g>
        ) : mood === 'celebratory' || mood === 'excited' ? (
          <g stroke="#181A18" strokeWidth="3.2" strokeLinecap="round">
            <path d="M43 58 Q48 51 53 58" />
            <path d="M67 58 Q72 51 77 58" />
          </g>
        ) : mood === 'proud' ? (
          <g>
            <path d="M42 50 L53 48" stroke="#181A18" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M67 48 L78 50" stroke="#181A18" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="48" cy="56" r="4.2" fill="#181A18" />
            <circle cx="72" cy="56" r="4.2" fill="#181A18" />
            <circle cx="49.5" cy="54.5" r="1.4" fill="#FFFFFF" />
            <circle cx="73.5" cy="54.5" r="1.4" fill="#FFFFFF" />
          </g>
        ) : mood === 'gentle_disappointed' ? (
          <g>
            <path d="M42 49 Q47 47 52 51" stroke="#181A18" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M78 49 Q73 47 68 51" stroke="#181A18" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="48" cy="57" r="4" fill="#181A18" />
            <circle cx="72" cy="57" r="4" fill="#181A18" />
            <circle cx="49.2" cy="55.8" r="1.3" fill="#FFFFFF" />
            <circle cx="73.2" cy="55.8" r="1.3" fill="#FFFFFF" />
          </g>
        ) : (
          /* happy & encouraging */
          <g>
            {mood === 'encouraging' && (
              <>
                <path d="M43 48 Q48 45 53 48" stroke="#181A18" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M67 48 Q72 45 77 48" stroke="#181A18" strokeWidth="2.2" strokeLinecap="round" />
              </>
            )}
            <circle cx="48" cy="56" r="4.4" fill="#181A18" />
            <circle cx="72" cy="56" r="4.4" fill="#181A18" />
            <circle cx="49.6" cy="54.4" r="1.5" fill="#FFFFFF" />
            <circle cx="73.6" cy="54.4" r="1.5" fill="#FFFFFF" />
          </g>
        )}

        {/* Mouth by Mood */}
        {mood === 'celebratory' || mood === 'excited' ? (
          <path
            d="M52 67 Q60 77 68 67 Z"
            fill="#F06449"
            stroke="#181A18"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        ) : mood === 'gentle_disappointed' ? (
          <path
            d="M54 71 Q60 68 66 71"
            stroke="#181A18"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        ) : mood === 'sleepy' ? (
          <circle cx="60" cy="70" r="2.6" fill="#181A18" fillOpacity="0.7" />
        ) : (
          <path
            d="M53 67 Q60 74 67 67"
            stroke="#181A18"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        )}

        {/* Expressive Signing Hands */}
        {mood === 'celebratory' || mood === 'excited' ? (
          <g>
            {/* Raised cheering hands */}
            <g transform="translate(13, 44) rotate(-18)">
              <rect x="0" y="6" width="12" height="14" rx="6" fill="#FAF8F4" stroke="#047857" strokeWidth="2" />
              <rect x="1" y="0" width="3" height="8" rx="1.5" fill="#FAF8F4" stroke="#047857" strokeWidth="1.5" />
              <rect x="5" y="-2" width="3" height="9" rx="1.5" fill="#FAF8F4" stroke="#047857" strokeWidth="1.5" />
              <rect x="9" y="1" width="3" height="7" rx="1.5" fill="#FAF8F4" stroke="#047857" strokeWidth="1.5" />
            </g>
            <g transform="translate(95, 40) rotate(18)">
              <rect x="0" y="6" width="12" height="14" rx="6" fill="#FAF8F4" stroke="#047857" strokeWidth="2" />
              <rect x="0" y="1" width="3" height="7" rx="1.5" fill="#FAF8F4" stroke="#047857" strokeWidth="1.5" />
              <rect x="4" y="-2" width="3" height="9" rx="1.5" fill="#FAF8F4" stroke="#047857" strokeWidth="1.5" />
              <rect x="8" y="0" width="3" height="8" rx="1.5" fill="#FAF8F4" stroke="#047857" strokeWidth="1.5" />
            </g>
          </g>
        ) : mood === 'encouraging' || mood === 'proud' ? (
          <g>
            {/* Friendly waving/thumbs-up/open signing hand */}
            <ellipse cx="22" cy="74" rx="7" ry="9" fill="#FAF8F4" stroke="#047857" strokeWidth="2" />
            <g transform="translate(91, 56) rotate(10)">
              <rect x="0" y="6" width="12" height="14" rx="6" fill="#FAF8F4" stroke="#047857" strokeWidth="2" />
              <rect x="2" y="-1" width="3.5" height="9" rx="1.75" fill="#FAF8F4" stroke="#047857" strokeWidth="1.5" />
              <rect x="6.5" y="0" width="3.5" height="8" rx="1.75" fill="#FAF8F4" stroke="#047857" strokeWidth="1.5" />
            </g>
          </g>
        ) : (
          <g>
            <ellipse cx="22" cy="73" rx="6.5" ry="9" fill="#FAF8F4" stroke="#047857" strokeWidth="2" />
            <ellipse cx="98" cy="73" rx="6.5" ry="9" fill="#FAF8F4" stroke="#047857" strokeWidth="2" />
          </g>
        )}
      </svg>
    </div>
  );
};
