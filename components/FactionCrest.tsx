import React, { useId } from 'react';
import { FactionId } from '../types';

/**
 * Optional drop-in override URLs for custom raster faction icon packs
 * (e.g. user-supplied PNG/WebP emblems placed in /public/icons/).
 */
export const CUSTOM_FACTION_ICON_URLS: Partial<Record<FactionId, string>> = {};

interface FactionCrestProps {
  factionId: FactionId;
  className?: string;
}

export const FactionCrest: React.FC<FactionCrestProps> = ({
  factionId,
  className = 'w-6 h-6',
}) => {
  const uid = useId().replace(/:/g, '');
  const customUrl = CUSTOM_FACTION_ICON_URLS[factionId];

  if (customUrl) {
    return (
      <img
        src={customUrl}
        alt=""
        aria-hidden="true"
        className={`${className} object-contain shrink-0`}
      />
    );
  }

  switch (factionId) {
    case 'aethelgard':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`ag-gold-${uid}`} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F5E4B8" />
              <stop offset="48%" stopColor="#E5A93C" />
              <stop offset="100%" stopColor="#8A5810" />
            </linearGradient>
            <radialGradient id={`ag-bg-${uid}`} cx="50%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#232D42" />
              <stop offset="100%" stopColor="#0C1018" />
            </radialGradient>
          </defs>
          <path
            d="M24 3L42 13V35L24 45L6 35V13L24 3Z"
            fill={`url(#ag-bg-${uid})`}
            stroke={`url(#ag-gold-${uid})`}
            strokeWidth="2.4"
          />
          <path
            d="M24 8.5L37 16V32L24 39.5L11 32V16L24 8.5Z"
            stroke="#E5A93C"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <path
            d="M14 19L24 13L34 19M14 29L24 35L34 29M24 13V35"
            stroke={`url(#ag-gold-${uid})`}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon points="24,18 29,24 24,30 19,24" fill="#60A5FA" fillOpacity="0.22" stroke="#93C5FD" strokeWidth="1.4" />
          <circle cx="24" cy="24" r="2.8" fill="#F5E4B8" />
        </svg>
      );

    case 'veridian':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`vr-em-${uid}`} x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="52%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#065F46" />
            </linearGradient>
            <radialGradient id={`vr-bg-${uid}`} cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#132E27" />
              <stop offset="100%" stopColor="#081210" />
            </radialGradient>
          </defs>
          <circle cx="24" cy="24" r="20" fill={`url(#vr-bg-${uid})`} stroke={`url(#vr-em-${uid})`} strokeWidth="2.4" />
          <circle cx="24" cy="24" r="15.5" stroke="#34D399" strokeOpacity="0.35" strokeWidth="1.1" strokeDasharray="4 3" />
          <path
            d="M24 7C16.5 14 16 25.5 24 39.5C32 25.5 31.5 14 24 7Z"
            fill="#10B981"
            fillOpacity="0.16"
            stroke={`url(#vr-em-${uid})`}
            strokeWidth="2"
          />
          <path
            d="M24 12V38M24 21L30 16.5M24 26.5L18 22M24 31.5L29 28"
            stroke="#D1FAE5"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="24" cy="18" r="2.4" fill="#F5E4B8" />
        </svg>
      );

    case 'chronomach':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`cm-cy-${uid}`} x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0369A1" />
            </linearGradient>
            <radialGradient id={`cm-bg-${uid}`} cx="50%" cy="50%" r="58%">
              <stop offset="0%" stopColor="#13263A" />
              <stop offset="100%" stopColor="#091019" />
            </radialGradient>
          </defs>
          <circle cx="24" cy="24" r="20" fill={`url(#cm-bg-${uid})`} stroke={`url(#cm-cy-${uid})`} strokeWidth="2.4" />
          <circle cx="24" cy="24" r="13" stroke="#E5A93C" strokeWidth="1.6" strokeDasharray="5 3" />
          <path
            d="M24 4V9M24 39V44M4 24H9M39 24H44"
            stroke="#7DD3FC"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M17 15H31L24 24L31 33H17L24 24L17 15Z"
            fill="#38BDF8"
            fillOpacity="0.16"
            stroke="#BAE6FD"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M24 12V24L32 28.5" stroke="#F5E4B8" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="24" cy="24" r="2.8" fill="#E5A93C" />
        </svg>
      );

    case 'celestial':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`cl-iv-${uid}`} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#F3E8C8" />
              <stop offset="100%" stopColor="#B88A2E" />
            </linearGradient>
            <radialGradient id={`cl-bg-${uid}`} cx="50%" cy="50%" r="56%">
              <stop offset="0%" stopColor="#2A2825" />
              <stop offset="100%" stopColor="#0E0E13" />
            </radialGradient>
          </defs>
          <circle cx="24" cy="24" r="18" fill={`url(#cl-bg-${uid})`} stroke="#E5A93C" strokeOpacity="0.45" strokeWidth="1.2" />
          <path
            d="M24 3L29 19L45 24L29 29L24 45L19 29L3 24L19 19L24 3Z"
            fill="#1D1D24"
            stroke={`url(#cl-iv-${uid})`}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M13 13L21 21M35 13L27 21M35 35L27 27M13 35L21 27"
            stroke="#E5A93C"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="24" cy="24" r="6" fill="#0D0E14" stroke="#E5A93C" strokeWidth="1.8" />
          <circle cx="24" cy="24" r="2.5" fill="#F8FAFC" />
        </svg>
      );

    case 'weavers':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`wv-am-${uid}`} x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EDE9FE" />
              <stop offset="50%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#5B21B6" />
            </linearGradient>
            <radialGradient id={`wv-bg-${uid}`} cx="50%" cy="50%" r="58%">
              <stop offset="0%" stopColor="#241B42" />
              <stop offset="100%" stopColor="#0C0A17" />
            </radialGradient>
          </defs>
          <circle cx="24" cy="24" r="20" fill={`url(#wv-bg-${uid})`} stroke={`url(#wv-am-${uid})`} strokeWidth="2.2" />
          <ellipse
            cx="24"
            cy="24"
            rx="18.5"
            ry="7.5"
            transform="rotate(35 24 24)"
            stroke="#DDD6FE"
            strokeWidth="1.7"
          />
          <ellipse
            cx="24"
            cy="24"
            rx="18.5"
            ry="7.5"
            transform="rotate(-35 24 24)"
            stroke="#E5A93C"
            strokeWidth="1.7"
          />
          <ellipse
            cx="24"
            cy="24"
            rx="16"
            ry="5"
            transform="rotate(90 24 24)"
            stroke="#A78BFA"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
          <polygon points="24,17 29.5,24 24,31 18.5,24" fill="#A78BFA" fillOpacity="0.28" stroke="#F5E4B8" strokeWidth="1.4" />
          <circle cx="24" cy="24" r="2.8" fill="#F5E4B8" />
        </svg>
      );

    case 'pantheon':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`pt-br-${uid}`} x1="8" y1="4" x2="40" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="48%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#9A3412" />
            </linearGradient>
            <radialGradient id={`pt-bg-${uid}`} cx="50%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#382210" />
              <stop offset="100%" stopColor="#120C08" />
            </radialGradient>
          </defs>
          <path
            d="M24 3L40 11.5V28.5L24 45L8 28.5V11.5L24 3Z"
            fill={`url(#pt-bg-${uid})`}
            stroke={`url(#pt-br-${uid})`}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M14 14L24 8.5L34 14V26.5L24 37.5L14 26.5V14Z"
            stroke="#F59E0B"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <path
            d="M24 9V38M16 19.5L24 12.5L32 19.5M17.5 29H30.5"
            stroke="#FEF3C7"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M13 24L24 18.5L35 24" stroke="#F59E0B" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="24" cy="22" r="2.6" fill="#F59E0B" />
        </svg>
      );
  }
};

/** Étoile du titre d'Only Men, reprise telle quelle : les deux jeux partagent le même univers. */
export const VersefallEmblem: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <path
      d="M24 7 L28 16 L43 13 L33 23 L41 30 L28 28 L24 41 L20 28 L7 30 L15 23 L5 13 L20 16 Z"
      fill="#ebc060"
      stroke="#3d2608"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M24 11 L26.8 18.5 L35.5 17 L29.5 23 L34 27 L26.5 25.8 L24 34.5 L21.5 25.8 L14 27 L18.5 23 L12.5 17 L21.2 18.5 Z"
      fill="#fff0b4"
    />
    <polygon points="24,15 29.5,23 24,31 18.5,23" fill="#b47eff" stroke="#2c1252" strokeWidth="1.4" strokeLinejoin="round" />
    <polygon points="24,17.5 27,23 24,28.5 21,23" fill="#ebd8ff" />
  </svg>
);
