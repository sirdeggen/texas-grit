import { CAST, SKIN } from '../../cast.js';

/** The hub tile: Audrey in her wide hat, golden ponytail out the back, at work on her ranch. */
export const meta = {
  id: 'texas-grit',
  name: 'Grit',
  tone: 'oak',
  icon: `
    <svg viewBox="0 0 160 150" aria-hidden="true">
      <ellipse cx="80" cy="128" rx="62" ry="12" fill="#9DB08F"/>
      <circle cx="128" cy="32" r="12" fill="#D4A857" stroke="#5E4632" stroke-width="3"/>
      <path d="M22 108 V78" stroke="#5E4632" stroke-width="3" stroke-linecap="round"/>
      <circle cx="18" cy="70" r="12" fill="#9DB08F" stroke="#5E4632" stroke-width="3"/>
      <circle cx="32" cy="74" r="10" fill="#9DB08F" stroke="#5E4632" stroke-width="3"/>
      <path d="M48 96 V124 M78 96 V124" stroke="#C9A77C" stroke-width="6" stroke-linecap="round"/>
      <path d="M44 104 H82" stroke="#C9A77C" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="112" cy="108" rx="16" ry="8" fill="#C9A77C" stroke="#5E4632" stroke-width="3"/>
      <path d="M96 100 L86 78" stroke="#5E4632" stroke-width="3" stroke-linecap="round"/>
      <path d="M100 92 L92 74" stroke="#5E4632" stroke-width="3" stroke-linecap="round"/>
      <circle cx="84" cy="74" r="7" fill="#E6D5B8" stroke="#5E4632" stroke-width="3"/>
      <path d="M58 118 H66 V132 H54 Z" fill="#5E4632"/>
      <path d="M70 118 H78 V132 H66 Z" fill="#5E4632"/>
      <path d="M56 100 H80 L76 118 H60 Z" fill="#C9A77C" stroke="#5E4632" stroke-width="3" stroke-linejoin="round"/>
      <path d="M58 92 H78 L74 102 H62 Z" fill="#9DB08F" stroke="#5E4632" stroke-width="3"/>
      <path d="M62 74 Q49 73 48.5 85 Q48.5 93 53 97 Q53.5 89 57 83 Q60 79 63.5 77.5 Z" fill="${CAST.audrey.hair}" stroke="#5E4632" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="68" cy="78" r="8" fill="${SKIN}" stroke="#5E4632" stroke-width="3"/>
      <circle cx="58.5" cy="76.5" r="2.2" fill="#C98A6A" stroke="#5E4632" stroke-width="1.2"/>
      <ellipse cx="68" cy="70" rx="16" ry="4" fill="#C9A77C" stroke="#5E4632" stroke-width="3"/>
      <path d="M56 70 H80 V64 H56 Z" fill="#C9A77C" stroke="#5E4632" stroke-width="3"/>
      <rect x="56" y="70" width="24" height="3" fill="#5E4632"/>
    </svg>
  `,
};
