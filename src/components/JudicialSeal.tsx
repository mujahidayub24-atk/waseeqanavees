import React, { useId } from 'react';

/**
 * Official Deed Writer (وثیقہ نویس) Ceremonial Seal:
 * Custom scalloped metallic gold notary rim, royal emerald medallion,
 * curved Mujahid Ayub Enterprises / Deed Writer inscriptions,
 * and central Qalam Nib + Balanced Scales of Justice + Legal Deed Scroll emblem.
 */
export const JudicialSeal: React.FC<{ className?: string }> = ({ className = 'w-48 h-48' }) => {
  const uid = useId().replace(/:/g, '');
  const goldMetallic = `js-gm-${uid}`;
  const goldDeep = `js-gd-${uid}`;
  const emeraldCore = `js-ec-${uid}`;
  const upperArcId = `js-ua-${uid}`;
  const lowerArcId = `js-la-${uid}`;

  // 28-point crisp notary starburst / scalloped perimeter points
  const scallopPath = (() => {
    const cx = 150;
    const cy = 150;
    const points = 32;
    const outerR = 146;
    const innerR = 140;
    let d = '';
    for (let i = 0; i < points * 2; i++) {
      const angle = (i * Math.PI) / points - Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      d += `${i === 0 ? 'M' : 'L'} ${x.toFixed(2)},${y.toFixed(2)} `;
    }
    return `${d}Z`;
  })();

  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg
        viewBox="0 0 300 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_10px_22px_rgba(2,44,34,0.45)]"
        role="img"
        aria-label="Deed Writer — Waseeqa Navees Official Seal"
      >
        <defs>
          <linearGradient id={goldMetallic} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="25%" stopColor="#F59E0B" />
            <stop offset="50%" stopColor="#FEF08A" />
            <stop offset="76%" stopColor="#B45309" />
            <stop offset="100%" stopColor="#FDE68A" />
          </linearGradient>

          <linearGradient id={goldDeep} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>

          <radialGradient id={emeraldCore} cx="46%" cy="38%" r="60%">
            <stop offset="0%" stopColor="#065F46" />
            <stop offset="55%" stopColor="#033A2C" />
            <stop offset="100%" stopColor="#011B14" />
          </radialGradient>
        </defs>

        {/* Outer Scalloped Gold Notary Rim */}
        <path
          d={scallopPath}
          fill={`url(#${goldMetallic})`}
          stroke="#78350F"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Royal Emerald Outer Medallion */}
        <circle
          cx="150"
          cy="150"
          r="134"
          fill={`url(#${emeraldCore})`}
          stroke={`url(#${goldMetallic})`}
          strokeWidth="3.2"
        />

        {/* Fine Beaded Inner Filigree Ring */}
        <circle
          cx="150"
          cy="150"
          r="126"
          fill="none"
          stroke={`url(#${goldMetallic})`}
          strokeWidth="1.8"
          strokeDasharray="3.5 3.5"
        />

        {/* Circular Inscription Tracks */}
        <path id={upperArcId} d="M 41,150 A 109,109 0 0,1 259,150" fill="none" />
        <path id={lowerArcId} d="M 40,152 A 110,110 0 0,0 260,152" fill="none" />

        <text
          fill={`url(#${goldMetallic})`}
          fontSize="10.8"
          fontWeight="800"
          letterSpacing="2.4"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          <textPath href={`#${upperArcId}`} startOffset="50%" textAnchor="middle">
            ★ DEED WRITER · LEGAL &amp; REVENUE ★
          </textPath>
        </text>

        <text
          fill={`url(#${goldMetallic})`}
          fontSize="9.8"
          fontWeight="800"
          letterSpacing="2.1"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          <textPath href={`#${lowerArcId}`} startOffset="50%" textAnchor="middle">
            MUJAHID AYUB ENTERPRISES · PAKISTAN
          </textPath>
        </text>

        {/* Side Accent Stars */}
        <polygon
          points="33,144 34.8,147.8 39,148.2 35.8,150.9 36.8,155 33,152.8 29.2,155 30.2,150.9 27,148.2 31.2,147.8"
          fill={`url(#${goldMetallic})`}
        />
        <polygon
          points="267,144 268.8,147.8 273,148.2 269.8,150.9 270.8,155 267,152.8 263.2,155 264.2,150.9 261,148.2 265.2,147.8"
          fill={`url(#${goldMetallic})`}
        />

        {/* Inner Ceremonial Ring */}
        <circle
          cx="150"
          cy="150"
          r="94"
          fill="#02261D"
          stroke={`url(#${goldMetallic})`}
          strokeWidth="3"
        />
        <circle
          cx="150"
          cy="150"
          r="87"
          fill="none"
          stroke={`url(#${goldMetallic})`}
          strokeWidth="1"
          strokeOpacity="0.7"
        />

        {/* Sculpted Golden Laurel Wreath Branches */}
        <path
          d="M 80,152 C 74,122 89,93 116,78 C 110,94 98,116 99,144 C 100,162 110,183 125,198 C 98,189 84,174 80,152 Z"
          fill={`url(#${goldMetallic})`}
          opacity="0.88"
        />
        <path
          d="M 220,152 C 226,122 211,93 184,78 C 190,94 202,116 201,144 C 200,162 190,183 175,198 C 202,189 216,174 220,152 Z"
          fill={`url(#${goldMetallic})`}
          opacity="0.88"
        />

        {/* Crown Star Above Emblem */}
        <polygon
          points="150,67 152.6,73.5 159.5,73.9 154.1,78.2 155.9,84.8 150,81.1 144.1,84.8 145.9,78.2 140.5,73.9 147.4,73.5"
          fill={`url(#${goldMetallic})`}
        />

        {/* Arched Balance Crossbeam of Justice */}
        <path
          d="M 97,112 C 115,101 132,100 150,104 C 168,100 185,101 203,112"
          stroke={`url(#${goldMetallic})`}
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="97" cy="112" r="4.2" fill={`url(#${goldMetallic})`} />
        <circle cx="203" cy="112" r="4.2" fill={`url(#${goldMetallic})`} />

        {/* Left Scale Chains & Pan */}
        <line x1="97" y1="115" x2="84" y2="146" stroke={`url(#${goldMetallic})`} strokeWidth="2" />
        <line x1="97" y1="115" x2="110" y2="146" stroke={`url(#${goldMetallic})`} strokeWidth="2" />
        <path
          d="M 79,146 C 82,158 112,158 115,146 Z"
          fill={`url(#${goldDeep})`}
          stroke={`url(#${goldMetallic})`}
          strokeWidth="1.2"
        />

        {/* Right Scale Chains & Pan */}
        <line x1="203" y1="115" x2="190" y2="146" stroke={`url(#${goldMetallic})`} strokeWidth="2" />
        <line x1="203" y1="115" x2="216" y2="146" stroke={`url(#${goldMetallic})`} strokeWidth="2" />
        <path
          d="M 185,146 C 188,158 218,158 221,146 Z"
          fill={`url(#${goldDeep})`}
          stroke={`url(#${goldMetallic})`}
          strokeWidth="1.2"
        />

        {/* Central Signature Calligraphic Fountain Pen Nib (Qalam) */}
        <path
          d="M 150,86 L 173,126 L 162,163 H 138 L 127,126 Z"
          fill={`url(#${goldMetallic})`}
          stroke="#02231B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Nib Center Slit & Breather Hole */}
        <line
          x1="150"
          y1="89"
          x2="150"
          y2="127"
          stroke="#02261D"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="150" cy="130" r="5.4" fill="#02261D" />
        {/* Nib Collar */}
        <rect x="135" y="160" width="30" height="7" rx="2.5" fill="#FEF3C7" stroke="#92400E" strokeWidth="1" />

        {/* Unfurled Legal Deed Scroll & Ribbon Banner */}
        <path
          d="M 102,179 C 118,172 134,173 150,176 C 166,173 182,172 198,179 L 194,202 C 178,196 164,197 150,201 C 136,197 122,196 106,202 Z"
          fill="#02231B"
          stroke={`url(#${goldMetallic})`}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <text
          x="150"
          y="194"
          textAnchor="middle"
          fill={`url(#${goldMetallic})`}
          fontSize="14"
          fontWeight="bold"
          fontFamily="Jameel Noori Nastaleeq, Plus Jakarta Sans, sans-serif"
        >
          وثیقہ نویس
        </text>

        {/* Bottom Integrity Subtitle */}
        <text
          x="150"
          y="218"
          textAnchor="middle"
          fill="#FDE68A"
          fontSize="7.2"
          fontWeight="700"
          letterSpacing="1.6"
          fontFamily="Plus Jakarta Sans, sans-serif"
          opacity="0.92"
        >
          TRUST · PRECISION · LAW
        </text>
      </svg>
    </div>
  );
};
