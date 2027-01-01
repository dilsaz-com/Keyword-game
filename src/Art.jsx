import React from "react";

export default function WorldArt({
  world = "forest",
  id = "art",
  className = "",
}) {
  if (world === "space")
    return (
      <svg
        className={`world-art ${className}`}
        viewBox="0 0 700 360"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={`${id}-sky`}
            x2="700"
            y2="360"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#181e35" />
            <stop offset="1" stopColor="#443773" />
          </linearGradient>
          <radialGradient id={`${id}-planet`}>
            <stop stopColor="#b5a2ed" />
            <stop offset="1" stopColor="#7560ba" />
          </radialGradient>
        </defs>
        <path fill={`url(#${id}-sky)`} d="M0 0h700v360H0z" />
        {Array.from({ length: 45 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 137 + 45) % 700}
            cy={(i * 89 + 19) % 320}
            r={i % 4 === 0 ? 2 : 1}
            fill="#e3dcff"
            opacity={0.25 + (i % 4) * 0.15}
          />
        ))}
        <circle cx="480" cy="147" r="83" fill={`url(#${id}-planet)`} />
        <path
          d="M371 183c-27 36 31 43 122 13s146-69 114-74"
          stroke="#ccc0ff"
          strokeWidth="10"
          opacity=".75"
        />
        <path
          d="M0 329l95-58 90 35 111-81 93 81 102-36 89 45 120-50v95H0Z"
          fill="#191c33"
        />
        <path
          d="M0 350l181-20 99 13 138-33 134 39 148-23v34H0Z"
          fill="#101723"
        />
        <path d="M552 270l13-36 15 36-14-5Z" fill="#f2ebd6" />
        <path d="M561 267l5 17 5-17" fill="#d8f36a" />
        <circle cx="566" cy="251" r="4" fill="#6961a2" />
      </svg>
    );
  if (world === "ocean")
    return (
      <svg
        className={`world-art ${className}`}
        viewBox="0 0 700 360"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={`${id}-sea`}
            x2="0"
            y2="360"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#245461" />
            <stop offset="1" stopColor="#102c44" />
          </linearGradient>
        </defs>
        <path fill={`url(#${id}-sea)`} d="M0 0h700v360H0z" />
        <circle cx="518" cy="61" r="41" fill="#deebc0" opacity=".8" />
        <path
          d="M353 0l38 360h57L441 0m61 0 70 360h75L575 0"
          fill="#79b4aa"
          opacity=".08"
        />
        <path
          d="M0 102q80-19 175 0t175 0 175 0 175 0v18q-80-19-175 0t-175 0-175 0-175 0Z"
          fill="#83b4aa"
          opacity=".23"
        />
        {[0, 1, 2, 3, 4].map((i) => (
          <g
            key={i}
            transform={`translate(${370 + i * 54} ${165 + (i % 2) * 25})`}
          >
            <path
              d="M0 0q17-13 33 0-17 13-33 0Zm31 0 10-9v18Z"
              fill="#9ec2b3"
              opacity=".7"
            />
          </g>
        ))}
        <path d="M0 304q129-65 268 9t432-28v75H0Z" fill="#142c38" />
        <path d="M0 339q170-47 320 3t380-24v42H0Z" fill="#10232e" />
        {[90, 135, 593, 635, 660].map((x, i) => (
          <path
            key={x}
            d={`M${x} 360q-25-45 0-75t2-${35 + i * 7}`}
            stroke={i % 2 ? "#3f786e" : "#28534e"}
            strokeWidth={8 + i * 2}
            strokeLinecap="round"
          />
        ))}
        <path d="M453 297q12-32 26-15 15-35 28-10 15-7 24 25Z" fill="#c88c74" />
        <circle cx="616" cy="180" r="4" stroke="#91c2bb" opacity=".45" />
        <circle cx="628" cy="153" r="7" stroke="#91c2bb" opacity=".35" />
      </svg>
    );
  const trees = [
    { x: 322, y: 190, s: 0.9 },
    { x: 390, y: 190, s: 1.1 },
    { x: 460, y: 163, s: 0.75 },
    { x: 574, y: 195, s: 1.5 },
    { x: 662, y: 180, s: 1.1 },
    { x: 245, y: 233, s: 1.4 },
    { x: 71, y: 212, s: 1.5 },
    { x: 534, y: 230, s: 0.9 },
    { x: 621, y: 253, s: 1.25 },
    { x: 342, y: 265, s: 0.75 },
  ];
  return (
    <svg
      className={`world-art ${className}`}
      viewBox="0 0 700 360"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`${id}-forest`}
          x2="700"
          y2="360"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#1e3931" />
          <stop offset="1" stopColor="#487268" />
        </linearGradient>
        <linearGradient
          id={`${id}-path`}
          x2="0"
          y2="360"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#a5bc83" />
          <stop offset="1" stopColor="#5c9274" />
        </linearGradient>
      </defs>
      <path fill={`url(#${id}-forest)`} d="M0 0h700v360H0z" />
      <circle cx="514" cy="83" r="33" fill="#dce7bc" opacity=".9" />
      <circle cx="514" cy="83" r="51" fill="#dce7bc" opacity=".035" />
      <path
        d="M0 187 104 133l75 34 109-85 103 94 88-52 114 53 107-64v247H0Z"
        fill="#557c70"
        opacity=".65"
      />
      <path
        d="m0 223 130-68 147 68 124-91 155 100 144-79v207H0Z"
        fill="#315b50"
      />
      <path d="M0 267q161-59 333-2t367-13v108H0Z" fill="#254a3d" />
      {trees.map(({ x, y, s }, i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M-4 0h8v61h-8Z" fill="#233e32" />
          <path
            d="M0-85 30-35H19l22 40H-41l22-40h-11Z"
            fill={i % 2 ? "#264b3e" : "#1c4034"}
          />
          <path d="M0-75v69h-29l17-30h-8Z" fill="#47705a" opacity=".2" />
        </g>
      ))}
      <path
        d="M449 250c-23 19-1 23 28 42s-38 25-62 68h-127c26-39 137-52 123-72s5-31 38-38Z"
        fill={`url(#${id}-path)`}
        opacity=".8"
      />
      <path
        d="M0 319q116-48 239 9l61 32H0Zm525 41 64-52 111-15v67Z"
        fill="#193a2d"
      />
      <g transform="translate(446 239)">
        <path d="M-2 0h16v25H-2Z" fill="#e6ddae" />
        <path d="M-6 2 6-10 19 2Z" fill="#d8f36a" />
        <path d="M3 11h5v14H3Z" fill="#355843" />
        <path d="M8-9v-14m0 0 15 4-15 5" stroke="#d8f36a" strokeWidth="2" />
      </g>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle
          key={i}
          cx={380 + i * 43}
          cy={143 + ((i * 29) % 160)}
          r={i % 2 ? 1.7 : 1.2}
          fill="#d9ef9c"
          opacity=".65"
        />
      ))}
      <path
        d="m460 60 5-3 5 3m-25 57 4-2 4 2"
        stroke="#bdd2ad"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
