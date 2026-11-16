"use strict";
/* ---------- custom icon set ----------
   Every icon is drawn here on a 24-unit grid: a 1.7 rounded line plus one soft filled shape (the "glass" part).
   The app text still names icons with a symbol character; ICO() swaps each one for its drawing just before the screen is shown. */
const GF='fill="currentColor" fill-opacity=".2" stroke="none"';
const ICONS={
  today:`<rect ${GF} x="4" y="5" width="16" height="15.5" rx="4"/><rect x="4" y="5" width="16" height="15.5" rx="4"/><path d="M8.5 3v3.5M15.5 3v3.5M8.6 13.2l2.4 2.4 4.6-4.8"/>`,
  week:`<rect ${GF} x="3.5" y="9.5" width="17" height="5" rx="2"/><rect x="3.5" y="5" width="17" height="15.5" rx="4"/><path d="M8 3v3.5M16 3v3.5M3.5 9.5h17M7.5 14.5h9"/>`,
  month:`<rect ${GF} x="3.5" y="5" width="17" height="15.5" rx="4"/><rect x="3.5" y="5" width="17" height="15.5" rx="4"/><path d="M8 3v3.5M16 3v3.5M3.5 9.5h17"/><path d="M8 13.2h.01M12 13.2h.01M16 13.2h.01M8 16.8h.01M12 16.8h.01" stroke-width="2.4"/>`,
  focus:`<circle ${GF} cx="12" cy="13" r="7.5"/><circle cx="12" cy="13" r="7.5"/><path d="M12 9v4.2l2.6 1.6M9.5 2.8h5M12 2.8v2.7"/>`,
  target:`<circle ${GF} cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>`,
  repeat:`<path ${GF} d="M7 8h10a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-2a3 3 0 0 1 3-3z"/><path d="M4 11.5V11a3 3 0 0 1 3-3h11M15.5 5l3 3-3 3M20 12.5v.5a3 3 0 0 1-3 3H6M8.500 19l-3-3 3-3"/>`,
  bars:`<rect ${GF} x="10" y="4" width="4" height="16" rx="1.6"/><path d="M5.500 20v-6.500M12 20V5M18.500 20v-10M3 20.500h18"/>`,
  search:`<circle ${GF} cx="10.800" cy="10.800" r="6.500"/><circle cx="10.800" cy="10.800" r="6.500"/><path d="M15.700 15.700L20 20M10.800 8v3.300M10.800 13.600h.01"/>`,
  doubt:`<path ${GF} d="M4 6.500A3.500 3.500 0 0 1 7.500 3h9A3.500 3.500 0 0 1 20 6.500v6a3.500 3.500 0 0 1-3.500 3.500H12l-4.500 4v-4A3.500 3.500 0 0 1 4 12.500z"/><path d="M4 6.500A3.500 3.500 0 0 1 7.500 3h9A3.500 3.500 0 0 1 20 6.500v6a3.500 3.500 0 0 1-3.500 3.500H12l-4.500 4v-4A3.500 3.500 0 0 1 4 12.500z"/><path d="M10 7.800a2.100 2.100 0 1 1 3 1.900c-.600.300-1 .800-1 1.400M12 13.300h.01"/>`,
  book:`<path ${GF} d="M5 5.500A2.500 2.500 0 0 1 7.500 3H19v14H7.500A2.500 2.500 0 0 0 5 19.500z"/><path d="M5 19.500V5.500A2.500 2.500 0 0 1 7.500 3H19v14H7.500a2.500 2.500 0 0 0 0 5H19M9.500 7.500h5.500M9.500 11h3.500"/>`,
  gear:`<circle ${GF} cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2.800v2.400M12 18.800v2.400M21.200 12h-2.400M5.200 12H2.800M18.500 5.500l-1.700 1.700M7.200 16.800l-1.700 1.700M18.500 18.500l-1.700-1.700M7.200 7.200L5.500 5.500"/>`,
  more:`<circle ${GF} cx="12" cy="12" r="8.500"/><path d="M7.500 12h.01M12 12h.01M16.500 12h.01" stroke-width="2.600"/>`,
  phy:`<circle cx="12" cy="12" r="1.500" fill="currentColor"/><ellipse ${GF} cx="12" cy="12" rx="9" ry="3.600"/><ellipse cx="12" cy="12" rx="9" ry="3.600"/><ellipse cx="12" cy="12" rx="9" ry="3.600" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.600" transform="rotate(120 12 12)"/>`,
  chem:`<path ${GF} d="M7.300 15h9.400l1.600 3a2 2 0 0 1-1.800 3H7.500a2 2 0 0 1-1.800-3z"/><path d="M9.500 3h5M10 3v6.200L5.700 18a2 2 0 0 0 1.800 3h9a2 2 0 0 0 1.800-3L14 9.200V3M7.500 15h9"/>`,
  zoo:`<path ${GF} d="M12 20.500s-7.500-4.300-7.500-10A4.300 4.300 0 0 1 12 8a4.300 4.300 0 0 1 7.500 2.500c0 5.700-7.500 10-7.500 10z"/><path d="M12 20.500s-7.500-4.300-7.500-10A4.300 4.300 0 0 1 12 8a4.300 4.300 0 0 1 7.500 2.500c0 5.700-7.500 10-7.500 10z"/><path d="M4.800 12.500h3.400l1.400-2.500 2.300 5 1.500-2.500h5.800"/>`,
  bot:`<path ${GF} d="M5 19c0-8 5-13.500 14-14 .500 9-5 14-14 14z"/><path d="M5 19c0-8 5-13.500 14-14 .500 9-5 14-14 14zM5 19l8.500-8.500M3.500 20.500L5 19"/>`,
  brain:`<path ${GF} d="M12 4.500A3.500 3.500 0 0 0 5.500 6.300 3.500 3.500 0 0 0 4.500 12a3.500 3.500 0 0 0 2.500 5.500A3 3 0 0 0 12 18.500z"/><path d="M12 4.500A3.500 3.500 0 0 0 5.500 6.300 3.500 3.500 0 0 0 4.500 12a3.500 3.500 0 0 0 2.500 5.500A3 3 0 0 0 12 18.500v-14zM12 4.500a3.500 3.500 0 0 1 6.500 1.800A3.500 3.500 0 0 1 19.500 12a3.500 3.500 0 0 1-2.500 5.500A3 3 0 0 1 12 18.500M8.500 10.500H12M12 14h3.500"/>`,
  slip:`<circle ${GF} cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="8.500"/><path d="M8.500 15.800c1-1.200 2.200-1.800 3.500-1.800s2.500.600 3.500 1.800M8.800 9.500h.01M15.200 9.500h.01" stroke-width="2"/>`,
  bookx:`<path ${GF} d="M5 5.500A2.500 2.500 0 0 1 7.500 3H19v14H7.500A2.500 2.500 0 0 0 5 19.500z"/><path d="M5 19.500V5.500A2.500 2.500 0 0 1 7.500 3H19v14H7.500a2.500 2.500 0 0 0 0 5H19M10 7.500l4.500 4.500M14.500 7.500L10 12"/>`,
  hourglass:`<path ${GF} d="M7 3.500h10v3.200L12 12 7 6.700z"/><path d="M6 3.500h12M6 20.500h12M7 3.500v3.200L12 12l5-5.300V3.500M7 20.500v-3.200L12 12l5 5.300v3.200"/>`,
  offline:`<path ${GF} d="M7 18.500a4 4 0 0 1-.500-8A5.500 5.500 0 0 1 17 9a4.500 4.500 0 0 1 .500 9.500z"/><path d="M7 18.500a4 4 0 0 1-.500-8A5.500 5.500 0 0 1 17 9a4.500 4.500 0 0 1 .500 9.500zM4 4l16 16"/>`,
  cloud:`<path ${GF} d="M7 18.500a4 4 0 0 1-.500-8A5.500 5.500 0 0 1 17 9a4.500 4.500 0 0 1 .500 9.500z"/><path d="M7 18.500a4 4 0 0 1-.500-8A5.500 5.500 0 0 1 17 9a4.500 4.500 0 0 1 .500 9.500zM9.300 13.700l2 2 3.500-3.700"/>`,
  device:`<rect ${GF} x="7" y="2.500" width="10" height="19" rx="3"/><rect x="7" y="2.500" width="10" height="19" rx="3"/><path d="M11 18.200h2"/>`,
  warn:`<path ${GF} d="M12 3.500l9 16H3z"/><path d="M12 3.500l9 16H3zM12 10v4.500M12 17h.01" stroke-linejoin="round"/>`,
  save:`<path ${GF} d="M5 3.500h11l3.500 3.500V19a1.500 1.500 0 0 1-1.500 1.500H6A1.500 1.500 0 0 1 4.500 19V5A1.500 1.500 0 0 1 6 3.500z"/><path d="M6 3.500h10l3.500 3.500V19a1.500 1.500 0 0 1-1.500 1.500H6A1.500 1.500 0 0 1 4.500 19V5A1.500 1.500 0 0 1 6 3.500zM8 3.500v4.500h6.500V3.500M8 20.500V14h8v6.500"/>`,
  check:`<circle ${GF} cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="8.500"/><path d="M8.300 12.300l2.600 2.600 4.800-5.200"/>`,
  play:`<rect ${GF} x="3" y="5" width="18" height="14" rx="4"/><rect x="3" y="5" width="18" height="14" rx="4"/><path d="M10.300 9.200v5.600l4.700-2.800z" fill="currentColor"/>`,
  open:`<path ${GF} d="M12 6.500C10 5 7 4.500 3.500 5v13c3.500-.500 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500z"/><path d="M12 6.500C10 5 7 4.500 3.500 5v13c3.500-.500 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500v13"/>`,
  pencil:`<path ${GF} d="M4.500 19.500l1-4.500L16 4.500a2.100 2.100 0 0 1 3 3L8.500 18z"/><path d="M4.500 19.500l1-4.500L16 4.500a2.100 2.100 0 0 1 3 3L8.500 18zM14 6.500l3 3"/>`,
  question:`<circle ${GF} cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="8.500"/><path d="M9.600 9.600a2.500 2.500 0 1 1 3.700 2.200c-.800.400-1.300 1-1.300 1.900M12 16.600h.01"/>`,
  puzzle:`<path ${GF} d="M5 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 0 0 4v3.500H5z"/><path d="M5 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 0 0 4v3.500H5z" stroke-linejoin="round"/>`,
  flame:`<path ${GF} d="M12 21a6.500 6.500 0 0 1-6.500-6.500c0-3 2-4.500 3-7 .500 1.500 1.500 2.500 2.500 3 0-3 1-5.500 3-7.500 0 4 4.500 6 4.500 11.500A6.500 6.500 0 0 1 12 21z"/><path d="M12 21a6.500 6.500 0 0 1-6.500-6.500c0-3 2-4.500 3-7 .500 1.500 1.500 2.500 2.500 3 0-3 1-5.500 3-7.500 0 4 4.500 6 4.500 11.500A6.500 6.500 0 0 1 12 21z" stroke-linejoin="round"/>`,
  carry:`<path d="M4 5v6a4 4 0 0 0 4 4h11M15 11l4 4-4 4"/>`,
  school:`<path ${GF} d="M3 9.500L12 5l9 4.500-9 4.500z"/><path d="M3 9.500L12 5l9 4.500-9 4.500zM7 12v4.500c1.500 1.300 3.200 2 5 2s3.500-.700 5-2V12M21 9.500V15"/>`,
  sun:`<circle ${GF} cx="12" cy="12" r="4.200"/><circle cx="12" cy="12" r="4.200"/><path d="M12 2.800v2.200M12 19v2.200M21.200 12H19M5 12H2.800M18.500 5.500L17 7M7 17l-1.500 1.500M18.500 18.500L17 17M7 7L5.500 5.500"/>`,
  sunset:`<path ${GF} d="M7 16a5 5 0 0 1 10 0z"/><path d="M7 16a5 5 0 0 1 10 0M3 16h18M6 20h12M12 4v3.500M4.800 8.800l1.700 1.700M19.200 8.800l-1.700 1.700"/>`,
  moon:`<path ${GF} d="M19.500 14A8 8 0 0 1 10 4.500 8 8 0 1 0 19.500 14z"/><path d="M19.500 14A8 8 0 0 1 10 4.500 8 8 0 1 0 19.500 14z" stroke-linejoin="round"/>`,
  party:`<path ${GF} d="M4 20l4-11 7 7z"/><path d="M4 20l4-11 7 7zM14 4c1 1.500 1 3 0 4.500M17.500 9.500c1.200-.800 2.500-.800 3.500 0M19 3.500h.01M11 3.500h.01M20.500 14h.01" stroke-linejoin="round"/>`,
  clip:`<rect ${GF} x="5" y="4.500" width="14" height="16.500" rx="3"/><rect x="5" y="4.500" width="14" height="16.500" rx="3"/><path d="M9 4.500A1.500 1.500 0 0 1 10.500 3h3A1.500 1.500 0 0 1 15 4.500V6H9zM9 11h6M9 15h4"/>`,
  sheet:`<path ${GF} d="M6.500 3H14l4.500 4.500V19.500A1.500 1.500 0 0 1 17 21H6.500A1.500 1.500 0 0 1 5 19.500v-15A1.500 1.500 0 0 1 6.500 3z"/><path d="M6.500 3H14l4.500 4.500V19.500A1.500 1.500 0 0 1 17 21H6.500A1.500 1.500 0 0 1 5 19.500v-15A1.500 1.500 0 0 1 6.500 3zM14 3v4.500h4.500M8.500 12.500h7M8.500 16.500h5"/>`,
  flag:`<path ${GF} d="M6 4.500c4-2 6 2 12 0v9c-6 2-8-2-12 0z"/><path d="M6 21V4.500c4-2 6 2 12 0v9c-6 2-8-2-12 0" stroke-linejoin="round"/>`,
  pin:`<path ${GF} d="M9 3.500h6l-.800 6 3.300 3.500h-11l3.300-3.500z"/><path d="M9 3.500h6l-.800 6 3.300 3.500h-11l3.300-3.500zM12 13v8" stroke-linejoin="round"/>`,
  boxcheck:`<rect ${GF} x="4" y="4" width="16" height="16" rx="4.500"/><rect x="4" y="4" width="16" height="16" rx="4.500"/><path d="M8.300 12.300l2.600 2.600 4.800-5.200"/>`,
  lock:`<rect ${GF} x="5" y="10.500" width="14" height="10" rx="3"/><rect x="5" y="10.500" width="14" height="10" rx="3"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500M12 14.500v2"/>`,
  square:`<rect x="4.500" y="4.500" width="15" height="15" rx="4.500"/>`,
  hash:`<path d="M9.500 4L8 20M16 4l-1.500 16M4.500 9h15.500M4 15h15.500"/>`,
  trend:`<path ${GF} d="M3.500 17l5-5.500 4 3 7.500-8V20h-17z"/><path d="M3.500 17l5-5.500 4 3 7.500-8M15.500 6.500H20V11"/>`,
  grid:`<rect ${GF} x="4" y="4" width="7" height="7" rx="2"/><rect ${GF} x="13" y="13" width="7" height="7" rx="2"/><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>`,
  compass:`<circle ${GF} cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="8.500"/><path d="M15.500 8.500l-2 5-5 2 2-5z" stroke-linejoin="round"/>`,
  plus:`<circle ${GF} cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="8.500"/><path d="M12 8v8M8 12h8"/>`,
  up:`<path d="M12 20V5M6 10.500l6-6 6 6"/>`,
  down:`<path d="M12 4v15M6 13.500l6 6 6-6"/>`,
  monitor:`<rect ${GF} x="3" y="4.500" width="18" height="12" rx="3"/><rect x="3" y="4.500" width="18" height="12" rx="3"/><path d="M9 20.500h6M12 16.500v4"/>`,
  gem:`<path ${GF} d="M7 4h10l4 5.500L12 21 3 9.500z"/><path d="M7 4h10l4 5.500L12 21 3 9.500zM3 9.500h18M9.500 9.500L12 21l2.500-11.500M7 4l2.500 5.500M17 4l-2.500 5.500" stroke-linejoin="round"/>`,
  feather:`<path ${GF} d="M19.500 4.500c-6-1-12 3-12.500 12l5-.500c4.500-2 7.500-6 7.500-11.500z"/><path d="M4.500 19.500L7 17M19.500 4.500c-6-1-12 3-12.500 12l5-.500c4.500-2 7.500-6 7.500-11.500zM7 17l8-8" stroke-linejoin="round"/>`,
  vol:`<path ${GF} d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11" stroke-linejoin="round"/>`,
  mute:`<path ${GF} d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4zM16 9.500l5 5M21 9.500l-5 5" stroke-linejoin="round"/>`,
  trophy:`<path ${GF} d="M7.500 4h9v5.500a4.500 4.500 0 0 1-9 0z"/><path d="M7.500 4h9v5.500a4.500 4.500 0 0 1-9 0zM7.500 6H4.500v1.500a3 3 0 0 0 3 3M16.500 6h3v1.500a3 3 0 0 1-3 3M12 14v3.500M8.500 20.500h7M9.500 17.500h5" stroke-linejoin="round"/>`,
  trash:`<path ${GF} d="M6.500 7.500h11l-.800 11.500a2 2 0 0 1-2 2H9.300a2 2 0 0 1-2-2z"/><path d="M4.500 7.500h15M9.500 7.500V5a1.500 1.500 0 0 1 1.500-1.500h2A1.500 1.500 0 0 1 14.500 5v2.500M6.500 7.500l.800 11.500a2 2 0 0 0 2 2h5.400a2 2 0 0 0 2-2l.800-11.500M10.300 11.500v5.500M13.700 11.500v5.500"/>`,
  mail:`<rect ${GF} x="3" y="5.500" width="18" height="13" rx="3.500"/><rect x="3" y="5.500" width="18" height="13" rx="3.500"/><path d="M4.500 8l7.500 5.500L19.500 8"/>`,
  scale:`<path d="M12 4v16M7 20h10M5 7.500h14M5 7.500L2.800 13a2.600 2.600 0 0 0 4.500 0zM19 7.500L16.700 13a2.600 2.600 0 0 0 4.500 0z" stroke-linejoin="round"/>`,
  half:`<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500a8.500 8.500 0 0 1 0 17z" fill="currentColor" fill-opacity=".35" stroke="none"/>`,
  sparkle:`<path ${GF} d="M11 4l1.800 5.200L18 11l-5.200 1.800L11 18l-1.800-5.200L4 11l5.200-1.800z"/><path d="M11 4l1.800 5.200L18 11l-5.200 1.800L11 18l-1.800-5.200L4 11l5.200-1.800zM18.500 3.500v3M17 5h3M19 16.500v3M17.500 18h3" stroke-linejoin="round"/>`,
  bell:`<path ${GF} d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15z"/><path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4M12 3v2" stroke-linejoin="round"/>`,
  medal:`<circle ${GF} cx="12" cy="14.500" r="5.500"/><circle cx="12" cy="14.500" r="5.500"/><path d="M8.500 10L6 3.500h4l2 4.500 2-4.500h4L15.500 10M12 12.500v4" stroke-linejoin="round"/>`,
  clock:`<circle ${GF} cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>`,
  pause:`<circle ${GF} cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="8.500"/><path d="M10 9v6M14 9v6" stroke-width="2"/>`,
  stop:`<circle ${GF} cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="8.500"/><rect x="9.300" y="9.300" width="5.400" height="5.400" rx="1.200" fill="currentColor" stroke="none"/>`,
  zen:`<path ${GF} d="M4 9V6.500A2.500 2.500 0 0 1 6.500 4H9M15 4h2.500A2.500 2.500 0 0 1 20 6.500V9M20 15v2.500a2.500 2.500 0 0 1-2.500 2.500H15M9 20H6.500A2.500 2.500 0 0 1 4 17.500V15z"/><path d="M4 9V6.500A2.500 2.500 0 0 1 6.500 4H9M15 4h2.500A2.500 2.500 0 0 1 20 6.500V9M20 15v2.500a2.500 2.500 0 0 1-2.500 2.500H15M9 20H6.500A2.500 2.500 0 0 1 4 17.500V15"/><circle cx="12" cy="12" r="2.200"/>`,
  cup:`<path ${GF} d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.500h1.500a2.500 2.500 0 0 1 0 5H16M8.500 3v2.500M12 3v2.500" stroke-linejoin="round"/>`,
  idea:`<path ${GF} d="M12 3a6 6 0 0 0-3.500 10.900V16h7v-2.100A6 6 0 0 0 12 3z"/><path d="M12 3a6 6 0 0 0-3.500 10.900V16h7v-2.100A6 6 0 0 0 12 3zM9.500 19h5M10.500 21.500h3" stroke-linejoin="round"/>`,
  user:`<circle ${GF} cx="12" cy="8.500" r="4"/><circle cx="12" cy="8.500" r="4"/><path d="M4.500 20.500c1-3.500 4-5.500 7.500-5.500s6.500 2 7.500 5.500"/>`,
  timer:`<circle ${GF} cx="12" cy="13" r="7.500"/><circle cx="12" cy="13" r="7.500"/><path d="M12 13l3-3M9.500 2.800h5M19 6l1.500 1.500"/>`,
};
/* symbol character -> icon name */
const EMO={'⚛':'phy','🧪':'chem','🐸':'zoo','🌿':'bot','🧠':'brain','🤦':'slip','📕':'bookx','⏱':'timer','⏳':'hourglass','📴':'offline','☁':'cloud','📱':'device','⚠':'warn','💾':'save','✅':'check','🎬':'play','▶':'play',
  '📖':'open','📘':'book','📗':'book','📚':'book','📝':'pencil','✏':'pencil','❓':'question','🧩':'puzzle','🔥':'flame','↪':'carry','🏫':'school','☀':'sun','🌇':'sunset','🌙':'moon','🎯':'target','🎉':'party',
  '📋':'clip','🧾':'clip','🗒':'clip','📄':'sheet','🏁':'flag','🔁':'repeat','🔄':'repeat','📌':'pin','☑':'boxcheck','📆':'month','🗓':'week','📅':'today','🔒':'lock','⬜':'square','🔢':'hash','📈':'trend','📊':'bars',
  '🟪':'grid','🧭':'compass','🔍':'search','➕':'plus','⬆':'up','⬇':'down','🖥':'monitor','💎':'gem','🪶':'feather','🔊':'vol','📢':'vol','🔉':'vol','🔇':'mute','🏆':'trophy','🗑':'trash','📧':'mail','⚖':'scale',
  '🌓':'half','✨':'sparkle','⚙':'gear','🔔':'bell','🏅':'medal','🕒':'clock','⏸':'pause','⏹':'stop','🧘':'zen','☕':'cup','💡':'idea','👤':'user','💭':'doubt','⏲':'focus'};
const DOTS={'🟠':'o','🔵':'b','🔴':'r'};
const EMO_RE=new RegExp('('+[...Object.keys(EMO),...Object.keys(DOTS)].join('|')+')\\uFE0F?','gu');
const icon=(n,cls)=>`<svg class="ic${cls?' '+cls:''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const emoSwap=t=>t.replace(EMO_RE,(m,e)=>DOTS[e]?`<i class="cdot ${DOTS[e]}"></i>`:icon(EMO[e]));
/* Swap symbols for icons in the text between tags only (never inside a tag, a text box or a dropdown choice). */
function ICO(html){let skip=0;return String(html).replace(/(<[^>]*>)|([^<]+)/g,(m,tag,text)=>{
  if(tag){if(/^<(option|textarea|title)\b/i.test(tag))skip=1;else if(/^<\/(option|textarea|title)/i.test(tag))skip=0;return tag}
  return skip?ICO.strip(text):emoSwap(text)})}
ICO.strip=t=>String(t).replace(EMO_RE,'').replace(/^\s+/,'');
/* The drawings are placed once in the page; each use is then one tiny reference. */
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(ICONS).map(([k,v])=>`<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</defs></svg>`);
