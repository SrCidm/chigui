/** Chigui, floating. Headphones from the logo, yuzu from every hot spring. */
export default function Capybara({ busy = false }: { busy?: boolean }) {
  return (
    <svg className={busy ? "capy busy" : "capy"} viewBox="0 0 204 118" role="img" aria-label="Chigui the capybara, floating in the water">
      <g className="bob">
        <path d="M96 140c0-34 22-48 50-48 30 0 50 18 50 48z" fill="#b4672d" />
        <ellipse cx="72" cy="36" rx="11" ry="10" fill="#8f4d1f" /><ellipse cx="132" cy="36" rx="11" ry="10" fill="#8f4d1f" />
        <path d="M58 60c0-20 18-30 44-30s44 10 44 30l5 38c2 20-20 32-49 32s-51-12-49-32z" fill="#cd7f3f" />
        <path d="M72 88c0-13 13-19 30-19s30 6 30 19v13c0 14-13 21-30 21s-30-7-30-21z" fill="#a65c28" />
        <ellipse cx="92" cy="84" rx="4.5" ry="3.4" fill="#3b1d0c" /><ellipse cx="112" cy="84" rx="4.5" ry="3.4" fill="#3b1d0c" />
        <path d="M102 92v9m0 0c-4 6-11 6-14 2m14-2c4 6 11 6 14 2" fill="none" stroke="#3b1d0c" strokeWidth="3" strokeLinecap="round" />
        <path d="M66 62c4 5 11 5 15 0M123 62c4 5 11 5 15 0" fill="none" stroke="#3b1d0c" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M54 66C52 14 152 14 150 66" fill="none" stroke="var(--phones)" strokeWidth="6" />
        <rect x="45" y="56" width="17" height="30" rx="8" fill="var(--phones)" /><rect x="142" y="56" width="17" height="30" rx="8" fill="var(--phones)" />
        <circle cx="102" cy="13" r="13" fill="#ffc93c" /><path d="M102 1c5-3 11-1 13 2-5 3-10 2-13-2z" fill="#3f8f5a" />
      </g>
    </svg>
  );
}
