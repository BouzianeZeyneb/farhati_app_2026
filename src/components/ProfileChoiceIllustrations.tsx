import React from "react";

/** Back-view bridal party illustration for the member profile card. */
export function MemberGroupIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 420" className={className} role="img" aria-label="Trois femmes en robes pudiques accompagnent une mariée dans la préparation de son mariage" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="groupBlush" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#F6D9D9"/><stop offset="1" stopColor="#DDAEB2"/></linearGradient>
        <linearGradient id="groupOlive" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#8B9681"/><stop offset="1" stopColor="#515E50"/></linearGradient>
        <linearGradient id="groupTaupe" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#D7C3AE"/><stop offset="1" stopColor="#A99179"/></linearGradient>
        <linearGradient id="groupIvory" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#FFFDF9"/><stop offset="1" stopColor="#E8DAD0"/></linearGradient>
        <linearGradient id="groupHijabPink" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#FFF0EE"/><stop offset="1" stopColor="#DDAEB2"/></linearGradient>
        <linearGradient id="groupHijabOlive" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#A4AD98"/><stop offset="1" stopColor="#596655"/></linearGradient>
        <linearGradient id="groupHijabTaupe" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#E3D1BC"/><stop offset="1" stopColor="#AA927C"/></linearGradient>
        <filter id="groupShadow" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="8"/></filter>
      </defs>
      <ellipse cx="210" cy="386" rx="178" ry="17" fill="#8E756A" opacity=".14" filter="url(#groupShadow)"/>
      {/* Left companion: rose dress and draped hijab */}
      <path d="M37 402c8-82 19-138 48-169 17-18 37-20 58-2 28 25 39 93 45 171Z" fill="url(#groupBlush)" stroke="#C89FA0" strokeWidth="2"/>
      <path d="M82 239c-6 35-6 88-3 156m39-158c17 47 26 101 31 159m-58-116 23 18 23-18" fill="none" stroke="#FBE9E7" strokeWidth="3" opacity=".75"/>
      <path d="M85 222c-14-10-24-28-22-54 2-28 19-47 43-48 27-1 46 20 45 50-1 29-17 51-44 59-9 3-17 0-22-7Z" fill="url(#groupHijabPink)" stroke="#D6B5B3" strokeWidth="2"/>
      <path d="M66 175c-4-31 13-59 41-60 33-2 52 24 45 59-10-21-23-33-41-36-13 19-26 28-45 37Z" fill="#F7E2E0" stroke="#D6B5B3" strokeWidth="2"/>
      <path d="M80 213c7 24 20 39 40 48l-7 17c-27-8-45-27-52-53Z" fill="#E7C8C7" opacity=".8"/>
      {/* Center companion: muted sage dress */}
      <path d="M124 402c9-96 21-167 47-197 20-23 48-23 70 0 28 31 38 105 47 197Z" fill="url(#groupOlive)" stroke="#596653" strokeWidth="2"/>
      <path d="M174 211c-5 51-8 113-8 191m35-192c12 61 19 125 21 192m-39-138 22 19 22-19" fill="none" stroke="#C1C7B7" strokeWidth="3" opacity=".55"/>
      <path d="M174 190c-9-11-14-28-11-49 4-29 22-48 46-47 27 1 43 23 39 52-3 27-20 48-47 53-11 2-20-1-27-9Z" fill="url(#groupHijabOlive)" stroke="#727D6C" strokeWidth="2"/>
      <path d="M163 143c0-31 18-52 47-51 30 0 47 24 39 57-11-19-27-30-47-32-12 16-24 25-39 26Z" fill="#899480" stroke="#727D6C" strokeWidth="2"/>
      <path d="M167 186c8 25 22 40 43 49l-8 18c-28-8-47-28-57-54Z" fill="#76816F" opacity=".85"/>
      {/* Right companion: warm taupe dress */}
      <path d="M248 402c8-87 20-147 45-177 18-21 44-22 64 0 27 29 38 95 46 177Z" fill="url(#groupTaupe)" stroke="#A9917D" strokeWidth="2"/>
      <path d="M291 222c-4 49-6 109-6 180m38-181c12 57 19 116 22 181m-40-132 20 17 23-18" fill="none" stroke="#F0E3D5" strokeWidth="3" opacity=".7"/>
      <path d="M292 200c-8-10-13-27-10-47 4-28 20-45 43-44 26 1 41 22 37 50-4 27-19 45-44 51-10 2-19-1-26-10Z" fill="url(#groupHijabTaupe)" stroke="#B7A18C" strokeWidth="2"/>
      <path d="M281 155c0-29 18-49 44-48 28 1 44 23 36 54-10-18-25-28-44-30-11 15-22 23-36 24Z" fill="#D2BEA8" stroke="#B7A18C" strokeWidth="2"/>
      <path d="M284 195c8 23 21 38 40 46l-7 17c-27-8-44-26-53-51Z" fill="#C3AE98" opacity=".85"/>
      {/* Joined hands to convey support */}
      <path d="M151 286c16 1 24 9 32 19l14 12c5 5 0 12-6 9l-21-12c-12-7-21-11-32-10Zm116 3c-13 1-21 9-29 18l-14 11c-5 5 0 12 6 9l21-12c11-7 20-10 31-9Z" fill="#E8BFAE" stroke="#C99F90" strokeWidth="1.5"/>
    </svg>
  );
}
