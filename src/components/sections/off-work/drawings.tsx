/* The concept's drawings, one per card. */

export const Camera = (
  <svg viewBox="0 0 400 440" aria-hidden="true">
    <path fill="#c4956a" d="M0 0h400v440H0z" />
    <path fill="#8a5937" d="M0 330h400v110H0z" />
    <path fill="#0a0a0a" d="M70 160h70l22-36h76l22 36h70v170H70z" />
    <circle cx="200" cy="244" r="68" fill="#f5f5f5" />
    <circle cx="200" cy="244" r="48" fill="#0a0a0a" />
    <circle cx="200" cy="244" r="26" fill="#c99a6e" />
    <circle cx="186" cy="230" r="8" fill="#fff" />
    <path fill="#f5f5f5" d="M288 180h26v14h-26z" />
  </svg>
);

export const Ball = (
  <svg viewBox="0 0 400 440" aria-hidden="true">
    <path fill="#e3c7a6" d="M0 0h400v440H0z" />
    <path fill="#96633e" d="M0 330h400v110H0z" />
    <ellipse cx="206" cy="352" rx="104" ry="12" fill="#5e3a22" />
    <circle cx="200" cy="232" r="118" fill="#fff" />
    <clipPath id="ball">
      <circle cx="200" cy="232" r="118" />
    </clipPath>
    <g clipPath="url(#ball)" fill="#0a0a0a">
      <path d="m200 188 42 30-16 49h-52l-16-49z" />
      <path d="m200 134-38-26h76zM296 214l34-32v78zM104 214l-34-32v78zM262 306l44 0-40 48-22-14zM138 306l-44 0 40 48 22-14z" />
      <path
        d="M200 188v-54M242 218l54-4M158 218l-54-4M226 267l36 39M174 267l-36 39"
        stroke="#0a0a0a"
        strokeWidth="5"
      />
    </g>
  </svg>
);

export const Gamepad = (
  <svg viewBox="0 0 400 440" aria-hidden="true">
    <path fill="#8a5937" d="M0 0h400v440H0z" />
    <path fill="#c4956a" d="M0 330h400v110H0z" />
    <path
      fill="#0a0a0a"
      d="M118 150h164c54 0 78 62 88 128 8 54-44 70-74 30l-28-36H132l-28 36c-30 40-82 24-74-30 10-66 34-128 88-128z"
    />
    <path fill="#c99a6e" d="M112 184h22v22h22v22h-22v22h-22v-22H90v-22h22z" />
    <g fill="#fff">
      <circle cx="276" cy="190" r="12" />
      <circle cx="276" cy="242" r="12" />
      <circle cx="250" cy="216" r="12" />
      <circle cx="302" cy="216" r="12" />
    </g>
    <path fill="#c99a6e" d="M184 210h32v10h-32z" />
  </svg>
);
