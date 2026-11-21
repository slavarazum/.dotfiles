import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Silver titanium. The site's titanium ink is zinc with its blue mixed in
// (QHeader, data-ink "titanium"); here the surfaces take only 2.5% of it, so
// they read as bright metal rather than blue-grey, and text 5%. Accent
// blue-500, and the signal lamp's yellow, green and red for warning, success
// and danger; violet takes `pro`.
//
// Three layers, light from straight above: the polished sheet in the
// backdrop at the bottom, the app's panels as frosted glass over it, and
// what is opaque (the input, cards, menus) on top, nearest the light.
const { theme, problems } = makeColors({
  label: 'Qruto Silver',
  roles: {
    accent: '#2b7fff', // blue-500
    danger: '#fb2c36', // red-500, the lamp
    success: '#00c950', // green-500, the lamp
    warning: '#f0b100', // yellow-500, the lamp
    pro: '#8e51ff', // violet-500
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#dcdee4', // the floor
        'surface-1': '#eaedf3', // cards, and the glass's tint
        'surface-2': '#f9fbff', // panels, the input and menus, nearest the light
        'text-primary': '#13161d', // and the ink of every border and shadow
        'text-secondary': '#383c44',
        'text-muted': '#545860',
      },
    },
    git: {
      added: '#008236', // green-700
      removed: '#c10007', // red-700
      modified: '#a65f00', // yellow-700
      merged: '#7008e7', // violet-700
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0b0c10', // the floor
        'surface-1': '#131518', // cards
        'surface-2': '#1d1e22', // panels
        'surface-3': '#26282c', // menus and popovers, the highest
        'text-primary': '#eef2fa',
        'text-secondary': '#cfd3db',
        'text-muted': '#9b9ea6',
      },
      // Borders in dark are gray-0 at 10%: pure white makes them read as an
      // edge catching the light, the site's rim, not a grey line.
      stops: { 0: '#ffffff' },
    },
    git: {
      added: '#05df72', // green-400
      removed: '#ff6467', // red-400
      modified: '#fdc700', // yellow-400
      merged: '#a684ff', // violet-400
    },
  },
})

// The scene lies under frosted glass, so what is drawn in it is drawn a
// little broader than the site would: a wall of a few units reads as the
// edge of a cut once the glass has softened it, a hairline would not.
//
// A sheet of polished titanium. The light lies on it in long diagonal
// reflections, bright and dark in turn as polished metal shows them, with a
// breath of anodised colour, the cool ascent from sky to violet. The left of
// the sheet lies in shade, under the sidebar, so the sidebar's glass reads a
// step lower than the conversation's.
//
// The Q is engraved in it as the site engraves a word (text-engraved): a
// shallow cut, lit from straight above. Each wall that faces down throws a
// crisp line of shade into the cut, 2.5 units, and under it a falloff in
// three steps, each fainter and further (6, 11, 17), which the glass blends
// into one soft shadow; each wall that faces up catches a crisp line of light
// with a fainter one under it, and the sheet just under the cut a line of
// its own. The floor of the cut is a shade duller than the polish round it.
//
// In the Q's notch the lamp sits in a round socket cut the same way, and is
// the one raised thing there: a bead in the socket,
// shaded in its own colour as the site shades the lamp (a reflection along
// its top, its colour deepened toward its foot, a crisp drop under it and a
// soft one falling off in the same three steps onto the socket's floor, all
// in that colour, never
// black), turning yellow, green, red as the site's does, only slower, with
// its light spilling over the metal round it.
//
// What moves: now and then a gleam runs round the Q along its lit walls, as
// a light passing over the sheet would catch the cut, and is gone again. It
// lights a band a little wider than the wall, so it shows on the light sheet
// too, where the wall is already white. It
// turns as an element on its own; the walls it shows on hold still.
//
// The mark moves by @media on the scene's own box. With motion reduced the
// lamp rests yellow and no gleam runs.
const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>
.b0 { stop-color: #f3f5f9 }
.b1 { stop-color: #d7dce4 }
.b2 { stop-color: #e8ebf1 }
.dark-only { display: none }
.side0 { stop-color: #3b4250; stop-opacity: 0.2 }
.side1 { stop-color: #3b4250; stop-opacity: 0 }
.ir0 { stop-color: #00bcff; stop-opacity: 0.07 }
.ir1 { stop-color: #7c86ff; stop-opacity: 0 }
.ir2 { stop-color: #8e51ff; stop-opacity: 0.06 }
.floor { fill: #13161d; opacity: 0.06 }
.fall { fill: #13161d; opacity: 0.05 }
.shade { fill: #13161d; opacity: 0.34 }
.lit { fill: #ffffff; opacity: 0.9 }
.litfall { fill: #ffffff; opacity: 0.25 }
.catch { fill: #ffffff; opacity: 0.8 }
.k0 { stop-color: #ffffff; stop-opacity: 0 }
.k1 { stop-color: #bfdbfe; stop-opacity: 0.5 }
.k2 { stop-color: #ffffff; stop-opacity: 1 }
.off { fill: #a1a5ad }
.spill { opacity: 0.3 }
.core { fill-opacity: 1 }
.foot { opacity: 0.6 }
.drop { opacity: 0.5 }
.glowfall { opacity: 0.09 }
.top { fill: #ffffff; opacity: 0.7 }
.mark { transform: translate(808px, -42px) }
.lamp { animation: lamp 12s ease-in-out infinite }
.lg { animation-delay: -8s }
.lr { animation-delay: -4s }
.sweep { opacity: 0; animation: sweep 22s cubic-bezier(0.77, 0, 0.175, 1) infinite }
@keyframes lamp {
  0% { opacity: 0 }
  10% { opacity: 1 }
  33.3% { opacity: 1 }
  43.3% { opacity: 0 }
  100% { opacity: 0 }
}
@keyframes sweep {
  0% { transform: rotate(-120deg); opacity: 0 }
  6% { opacity: 1 }
  34% { opacity: 1 }
  40% { transform: rotate(240deg); opacity: 0 }
  100% { transform: rotate(240deg); opacity: 0 }
}
@media (max-aspect-ratio: 3/2) {
  .mark { transform: translate(760px, -42px) }
}
@media (max-aspect-ratio: 13/10) {
  .mark { transform: translate(700px, -42px) }
}
@media (max-aspect-ratio: 1/1) {
  .mark { transform: translate(428px, -150px) }
}
@media (prefers-color-scheme: dark) {
  .b0 { stop-color: #262a32 }
  .b1 { stop-color: #101216 }
  .b2 { stop-color: #171a1f }
  .light-only { display: none }
  .dark-only { display: inline }
  .side0 { stop-color: #000000; stop-opacity: 0.5 }
  .side1 { stop-color: #000000; stop-opacity: 0 }
  .ir0 { stop-color: #00bcff; stop-opacity: 0.06 }
  .ir2 { stop-color: #8e51ff; stop-opacity: 0.06 }
  .floor { fill: #000000; opacity: 0.28 }
  .fall { fill: #000000; opacity: 0.12 }
  .shade { fill: #000000; opacity: 0.6 }
  .lit { fill: #d4dcec; opacity: 0.3 }
  .litfall { fill: #d4dcec; opacity: 0.06 }
  .catch { fill: #d4dcec; opacity: 0.18 }
  .k1 { stop-color: #93c5fd; stop-opacity: 0.25 }
  .k2 { stop-color: #eff6ff; stop-opacity: 0.6 }
  .off { fill: #3a3d44 }
  .spill { opacity: 0.24 }
  .core { fill-opacity: 0.8 }
  .foot { opacity: 0.7 }
  .drop { opacity: 0.6 }
  .glowfall { opacity: 0.12 }
  .top { fill: #ffffff; opacity: 0.35 }
}
@media (prefers-reduced-motion: reduce) {
  .lamp, .sweep { animation: none }
}
</style>
<defs>
<linearGradient id="base" x1="0" y1="0" x2="1" y2="1"><stop class="b0" offset="0"/><stop class="b1" offset="0.55"/><stop class="b2" offset="1"/></linearGradient>
<linearGradient id="streakl" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>
<stop offset="0.08" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="0.11" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.14" stop-color="#ffffff" stop-opacity="0.35"/>
<stop offset="0.22" stop-color="#6f7a8d" stop-opacity="0.28"/><stop offset="0.3" stop-color="#6f7a8d" stop-opacity="0.1"/>
<stop offset="0.36" stop-color="#ffffff" stop-opacity="0.25"/><stop offset="0.4" stop-color="#ffffff" stop-opacity="0.7"/><stop offset="0.43" stop-color="#ffffff" stop-opacity="0.2"/>
<stop offset="0.52" stop-color="#6f7a8d" stop-opacity="0.3"/><stop offset="0.6" stop-color="#6f7a8d" stop-opacity="0.12"/>
<stop offset="0.66" stop-color="#ffffff" stop-opacity="0.5"/><stop offset="0.685" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="0.71" stop-color="#ffffff" stop-opacity="0.3"/>
<stop offset="0.8" stop-color="#6f7a8d" stop-opacity="0.26"/><stop offset="0.9" stop-color="#ffffff" stop-opacity="0.3"/>
<stop offset="1" stop-color="#6f7a8d" stop-opacity="0.16"/>
</linearGradient>
<linearGradient id="streakd" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#c8d2e6" stop-opacity="0"/>
<stop offset="0.08" stop-color="#c8d2e6" stop-opacity="0.07"/><stop offset="0.11" stop-color="#c8d2e6" stop-opacity="0.15"/><stop offset="0.14" stop-color="#c8d2e6" stop-opacity="0.05"/>
<stop offset="0.22" stop-color="#000000" stop-opacity="0.35"/><stop offset="0.3" stop-color="#000000" stop-opacity="0.1"/>
<stop offset="0.36" stop-color="#c8d2e6" stop-opacity="0.04"/><stop offset="0.4" stop-color="#c8d2e6" stop-opacity="0.11"/><stop offset="0.43" stop-color="#c8d2e6" stop-opacity="0.03"/>
<stop offset="0.52" stop-color="#000000" stop-opacity="0.38"/><stop offset="0.6" stop-color="#000000" stop-opacity="0.12"/>
<stop offset="0.66" stop-color="#c8d2e6" stop-opacity="0.07"/><stop offset="0.685" stop-color="#c8d2e6" stop-opacity="0.14"/><stop offset="0.71" stop-color="#c8d2e6" stop-opacity="0.04"/>
<stop offset="0.8" stop-color="#000000" stop-opacity="0.32"/><stop offset="0.9" stop-color="#c8d2e6" stop-opacity="0.05"/>
<stop offset="1" stop-color="#000000" stop-opacity="0.25"/>
</linearGradient>
<linearGradient id="irid" x1="0" y1="0" x2="1" y2="1"><stop class="ir0" offset="0"/><stop class="ir1" offset="0.5"/><stop class="ir2" offset="1"/></linearGradient>
<linearGradient id="side" x1="0" y1="0" x2="1" y2="0"><stop class="side0" offset="0"/><stop class="side0" offset="0.19"/><stop class="side1" offset="0.29"/></linearGradient>
<linearGradient id="gleam" gradientUnits="userSpaceOnUse" x1="0" y1="-150" x2="0" y2="150"><stop class="k0" offset="0"/><stop class="k1" offset="0.36"/><stop class="k2" offset="0.5"/><stop class="k1" offset="0.64"/><stop class="k0" offset="1"/></linearGradient>
<radialGradient id="sy"><stop offset="0" stop-color="#f0b100" stop-opacity="0.8"/><stop offset="0.3" stop-color="#f0b100" stop-opacity="0.3"/><stop offset="1" stop-color="#f0b100" stop-opacity="0"/></radialGradient>
<radialGradient id="sg"><stop offset="0" stop-color="#00c950" stop-opacity="0.8"/><stop offset="0.3" stop-color="#00c950" stop-opacity="0.3"/><stop offset="1" stop-color="#00c950" stop-opacity="0"/></radialGradient>
<radialGradient id="sr"><stop offset="0" stop-color="#fb2c36" stop-opacity="0.8"/><stop offset="0.3" stop-color="#fb2c36" stop-opacity="0.3"/><stop offset="1" stop-color="#fb2c36" stop-opacity="0"/></radialGradient>
<linearGradient id="dy" x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stop-color="#a65f00" stop-opacity="0"/><stop offset="1" stop-color="#a65f00" stop-opacity="0.55"/></linearGradient>
<linearGradient id="dg" x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stop-color="#008236" stop-opacity="0"/><stop offset="1" stop-color="#008236" stop-opacity="0.55"/></linearGradient>
<linearGradient id="dr" x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stop-color="#c10007" stop-opacity="0"/><stop offset="1" stop-color="#c10007" stop-opacity="0.55"/></linearGradient>
<radialGradient id="sheen" cx="0.5" cy="0.22" r="0.5" fx="0.5" fy="0.14"><stop offset="0" stop-color="#ffffff" stop-opacity="0.45"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
<mask id="qs" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" fill="#000000" transform="translate(0 2.5)"/></mask>
<mask id="qf0" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" fill="#000000" transform="translate(0 6)"/></mask>
<mask id="qf1" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" fill="#000000" transform="translate(0 11)"/></mask>
<mask id="qf2" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" fill="#000000" transform="translate(0 17)"/></mask>
<mask id="ql" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" fill="#000000" transform="translate(0 -1.5)"/></mask>
<mask id="qlf" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" fill="#000000" transform="translate(0 -5)"/></mask>
<mask id="qwall" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" fill="#ffffff"/><path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" fill="#000000" transform="translate(0 -18)"/></mask>
<mask id="qout" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" fill="#000000"/></mask>
<mask id="ss" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><circle cx="584.2" cy="675.7" r="84" fill="#000000"/></mask>
<mask id="sf0" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><circle cx="584.2" cy="679.2" r="84" fill="#000000"/></mask>
<mask id="sf1" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><circle cx="584.2" cy="684.2" r="84" fill="#000000"/></mask>
<mask id="sf2" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><circle cx="584.2" cy="690.2" r="84" fill="#000000"/></mask>
<mask id="sl" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><circle cx="584.2" cy="671.7" r="84" fill="#000000"/></mask>
<mask id="slf" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><circle cx="584.2" cy="668.2" r="84" fill="#000000"/></mask>
<mask id="sout" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><circle cx="584.2" cy="673.2" r="84" fill="#000000"/></mask>
<mask id="btop" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><circle cx="584.2" cy="675.7" r="62" fill="#000000"/></mask>
<mask id="bfoot" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><circle cx="584.2" cy="670.2" r="62" fill="#000000"/></mask>
<mask id="bout" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><circle cx="584.2" cy="673.2" r="62" fill="#000000"/></mask>
</defs>
<rect x="0" y="0" width="1600" height="1000" fill="url(#base)"/>
<g transform="rotate(-26 800 500)">
<rect class="light-only" x="-700" y="-700" width="3000" height="2400" fill="url(#streakl)"/>
<rect class="dark-only" x="-700" y="-700" width="3000" height="2400" fill="url(#streakd)"/>
</g>
<rect x="0" y="0" width="1600" height="1000" fill="url(#irid)"/>
<rect x="0" y="0" width="1600" height="1000" fill="url(#side)"/>
<g class="mark">
<g class="lamp ly" opacity="1"><circle cx="584.2" cy="673.2" r="230" class="spill" fill="url(#sy)"/></g>
<g class="lamp lg" opacity="0"><circle cx="584.2" cy="673.2" r="230" class="spill" fill="url(#sg)"/></g>
<g class="lamp lr" opacity="0"><circle cx="584.2" cy="673.2" r="230" class="spill" fill="url(#sr)"/></g>
<path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" class="floor"/>
<path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" class="fall" mask="url(#qf0)"/><path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" class="fall" mask="url(#qf1)"/><path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" class="fall" mask="url(#qf2)"/>
<path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" class="shade" mask="url(#qs)"/>
<path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" class="litfall" mask="url(#qlf)"/>
<path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" class="lit" mask="url(#ql)"/>
<path fill-rule="evenodd" d="M659.21 596.62A364.3 364.3 0 1 0 486.76 717.89A107.2 107.2 0 0 1 659.21 596.62ZM554.5 372A182.1 182.1 0 1 0 190.3 372A182.1 182.1 0 1 0 554.5 372Z" class="catch" transform="translate(0 1.5)" mask="url(#qout)"/>
<g mask="url(#qwall)"><g transform="translate(372.4 372)"><g class="sweep"><path d="M0 0L400 -170L400 170Z" fill="url(#gleam)"/></g></g></g>
<circle cx="584.2" cy="673.2" r="84" class="floor"/><circle cx="584.2" cy="673.2" r="84" class="fall" mask="url(#sf0)"/><circle cx="584.2" cy="673.2" r="84" class="fall" mask="url(#sf1)"/><circle cx="584.2" cy="673.2" r="84" class="fall" mask="url(#sf2)"/><circle cx="584.2" cy="673.2" r="84" class="shade" mask="url(#ss)"/><circle cx="584.2" cy="673.2" r="84" class="litfall" mask="url(#slf)"/><circle cx="584.2" cy="673.2" r="84" class="lit" mask="url(#sl)"/><circle cx="584.2" cy="674.7" r="84" class="catch" mask="url(#sout)"/>
<circle cx="584.2" cy="673.2" r="62" class="off"/>
<g class="lamp ly" opacity="1"><circle cx="584.2" cy="678.2" r="62" class="glowfall" fill="#a65f00" mask="url(#bout)"/><circle cx="584.2" cy="682.2" r="62" class="glowfall" fill="#a65f00" mask="url(#bout)"/><circle cx="584.2" cy="687.2" r="62" class="glowfall" fill="#a65f00" mask="url(#bout)"/><circle cx="584.2" cy="675.2" r="62" class="drop" fill="#a65f00" mask="url(#bout)"/><circle cx="584.2" cy="673.2" r="62" class="core" fill="#f0b100"/><circle cx="584.2" cy="673.2" r="62" fill="url(#dy)"/><circle cx="584.2" cy="673.2" r="62" class="foot" fill="#a65f00" mask="url(#bfoot)"/></g>
<g class="lamp lg" opacity="0"><circle cx="584.2" cy="678.2" r="62" class="glowfall" fill="#008236" mask="url(#bout)"/><circle cx="584.2" cy="682.2" r="62" class="glowfall" fill="#008236" mask="url(#bout)"/><circle cx="584.2" cy="687.2" r="62" class="glowfall" fill="#008236" mask="url(#bout)"/><circle cx="584.2" cy="675.2" r="62" class="drop" fill="#008236" mask="url(#bout)"/><circle cx="584.2" cy="673.2" r="62" class="core" fill="#00c950"/><circle cx="584.2" cy="673.2" r="62" fill="url(#dg)"/><circle cx="584.2" cy="673.2" r="62" class="foot" fill="#008236" mask="url(#bfoot)"/></g>
<g class="lamp lr" opacity="0"><circle cx="584.2" cy="678.2" r="62" class="glowfall" fill="#c10007" mask="url(#bout)"/><circle cx="584.2" cy="682.2" r="62" class="glowfall" fill="#c10007" mask="url(#bout)"/><circle cx="584.2" cy="687.2" r="62" class="glowfall" fill="#c10007" mask="url(#bout)"/><circle cx="584.2" cy="675.2" r="62" class="drop" fill="#c10007" mask="url(#bout)"/><circle cx="584.2" cy="673.2" r="62" class="core" fill="#fb2c36"/><circle cx="584.2" cy="673.2" r="62" fill="url(#dr)"/><circle cx="584.2" cy="673.2" r="62" class="foot" fill="#c10007" mask="url(#bfoot)"/></g>
<circle cx="584.2" cy="673.2" r="62" class="top" mask="url(#btop)"/><circle cx="584.2" cy="673.2" r="62" fill="url(#sheen)"/>
</g>
</svg>`

// Two ways the panels can sit over the scene, switched by /qruto-glass and
// kept across sessions. Frosted (the default): the panels are glass over the
// polished sheet, and the strips the app paints inside them dissolve into
// it. The glass is only lightly frosted, so the engraving still reads as a
// cut through it: at a blur of 8 its walls were gone. Solid: each panel takes its own flat surface, and the conversation
// shows the sheet bare, with the strips round the input lying on it.
type Glass = 'solid' | 'frosted'

const GLASS_KEY = 'glass'

const look = (glass: Glass): ThemeSetArgs => ({
  colors: theme,
  backdrop: {
    scene: 'qruto-silver',
    glass: glass === 'frosted' ? { blur: 3, opacity: 0.5 } : false,
  },
})

const glassOf = (stored: unknown): Glass => (stored === 'solid' ? 'solid' : 'frosted')

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'qruto-glass',
      description: 'Qruto theme: switch panels between frosted glass and solid silver',
    })

    // While building: the line that would stop Desktop painting this look.
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(look(glassOf(await $.store.get(GLASS_KEY))))

    if (!set.isDrawn) {
      $.ui.toast(`Qruto theme: ${set.reason}`)
    }

    return next(e)
  })

  on('command.run', { command: 'qruto-glass' }, async $ => {
    const glass: Glass = glassOf(await $.store.get(GLASS_KEY)) === 'frosted' ? 'solid' : 'frosted'
    await $.store.set(GLASS_KEY, glass)
    await $.theme.set(look(glass))

    return {
      text:
        glass === 'frosted'
          ? 'Qruto: frosted glass over polished silver.'
          : 'Qruto: solid silver panels, the sheet bare under the conversation.',
    }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'qruto-silver') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return (
      <Svg
        source={SCENE}
        alt="Polished silver titanium with the Qruto Q engraved in it, its signal lamp turning yellow, green and red"
        isInteractive
      />
    )
  })
}
