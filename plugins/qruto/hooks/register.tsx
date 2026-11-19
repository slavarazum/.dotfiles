import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Silver titanium. The site's titanium ink is zinc with its blue mixed in
// (QHeader, data-ink "titanium"); here the surfaces take only 2.5% of it, so
// they read as bright metal rather than blue-grey, and text 5%. Accent
// blue-500, and the signal lamp's yellow, green and red for warning, success
// and danger; violet takes `pro`.
//
// Three layers, light from the top left: the polished sheet in the backdrop
// at the bottom, the app's panels as frosted glass over it, and what is
// opaque (the input, cards, menus) on top, nearest the light.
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

// The scene is drawn to be seen through frosted glass, so it works in large
// shapes only: what is fine goes to mush under the blur.
//
// A sheet of polished titanium. The light from the top left lies on it in
// long diagonal reflections, bright and dark in turn as polished metal shows
// them, with a breath of anodised colour, the cool ascent from sky to violet.
// The left of the sheet lies in shade, under the sidebar, so the sidebar's
// glass reads a step lower than the conversation's. A glint crosses it now
// and then.
//
// The Q is not a badge here but part of the metal: a polished ring set into
// the sheet, larger than the window can hold, standing up out of it with a
// soft shadow down and right. In its notch the signal lamp sits in a socket
// pressed into the sheet, turning yellow, green, red as the site's does, only
// slower, and its light spills over the metal round it in its own colour.
// Through the glass the ring is a soft reflection and the lamp a glowing orb.
//
// The mark moves by @media on the scene's own box. With motion reduced it
// rests with the lamp yellow and the glint by the ring.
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
.g0 { stop-color: #51a2ff; stop-opacity: 0 }
.g1 { stop-color: #51a2ff; stop-opacity: 0.1 }
.g2 { stop-color: #ffffff; stop-opacity: 0.55 }
.ink { stop-color: #13161d }
.rshade { opacity: 0.3 }
.rimc { stroke: #ffffff; stroke-opacity: 0.9 }
.f0 { stop-color: #ffffff }
.fm { stop-color: #e3e7ee }
.f1 { stop-color: #b4bbc7 }
.t0 { stop-color: #ffffff; stop-opacity: 0 }
.t1 { stop-color: #ffffff; stop-opacity: 0.6 }
.t2 { stop-color: #13161d; stop-opacity: 0.12 }
.w0 { stop-color: #eef1f6 }
.w1 { stop-color: #cdd2db }
.w2 { stop-color: #a9b0bc }
.wrim { stop-color: #ffffff }
.off { fill: #545860 }
.spill { opacity: 0.32 }
.core { fill-opacity: 1 }
.bdrop { opacity: 0.55 }
.bring { opacity: 0.2 }
.mark { transform: translate(808px, -42px) }
.lamp { animation: lamp 12s ease-in-out infinite }
.lg { animation-delay: -8s }
.lr { animation-delay: -4s }
.glint { animation: glint 30s cubic-bezier(0.77, 0, 0.175, 1) infinite }
@keyframes lamp {
  0% { opacity: 0 }
  10% { opacity: 1 }
  33.3% { opacity: 1 }
  43.3% { opacity: 0 }
  100% { opacity: 0 }
}
@keyframes glint {
  0% { transform: translate(-900px, 0px) }
  50% { transform: translate(2500px, 0px) }
  100% { transform: translate(2500px, 0px) }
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
  .g1 { stop-color: #51a2ff; stop-opacity: 0.07 }
  .g2 { stop-color: #dbe8ff; stop-opacity: 0.09 }
  .ink { stop-color: #000000 }
  .rshade { opacity: 0.8 }
  .rimc { stroke: #ffffff; stroke-opacity: 0.16 }
  .f0 { stop-color: #4c535f }
  .fm { stop-color: #2a2e36 }
  .f1 { stop-color: #14171c }
  .t1 { stop-color: #dbe4f5; stop-opacity: 0.14 }
  .t2 { stop-color: #000000; stop-opacity: 0.4 }
  .w0 { stop-color: #262a31 }
  .w1 { stop-color: #111317 }
  .w2 { stop-color: #050608 }
  .wrim { stop-color: #8a93a6 }
  .off { fill: #26282c }
  .spill { opacity: 0.24 }
  .core { fill-opacity: 0.5 }
  .bdrop { opacity: 0.8 }
  .bring { opacity: 0.26 }
}
@media (prefers-reduced-motion: reduce) {
  .lamp, .glint { animation: none }
}
</style>
<defs>
<linearGradient id="base" x1="0" y1="0" x2="1" y2="1"><stop class="b0" offset="0"/><stop class="b1" offset="0.55"/><stop class="b2" offset="1"/></linearGradient>
<linearGradient id="streakl" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#ffffff" stop-opacity="0"/>
<stop offset="0.08" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="0.11" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.14" stop-color="#ffffff" stop-opacity="0.35"/>
<stop offset="0.22" stop-color="#6f7a8d" stop-opacity="0.36"/><stop offset="0.3" stop-color="#6f7a8d" stop-opacity="0.1"/>
<stop offset="0.36" stop-color="#ffffff" stop-opacity="0.25"/><stop offset="0.4" stop-color="#ffffff" stop-opacity="0.7"/><stop offset="0.43" stop-color="#ffffff" stop-opacity="0.2"/>
<stop offset="0.52" stop-color="#6f7a8d" stop-opacity="0.4"/><stop offset="0.6" stop-color="#6f7a8d" stop-opacity="0.12"/>
<stop offset="0.66" stop-color="#ffffff" stop-opacity="0.5"/><stop offset="0.685" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="0.71" stop-color="#ffffff" stop-opacity="0.3"/>
<stop offset="0.8" stop-color="#6f7a8d" stop-opacity="0.34"/><stop offset="0.9" stop-color="#ffffff" stop-opacity="0.3"/>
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
<linearGradient id="glintg" x1="0" y1="0" x2="1" y2="0">
<stop class="g0" offset="0"/><stop class="g1" offset="0.34"/><stop class="g2" offset="0.5"/><stop class="g1" offset="0.66"/><stop class="g0" offset="1"/>
</linearGradient>
<radialGradient id="ringshadow"><stop class="ink" offset="0.3" stop-opacity="0"/><stop class="ink" offset="0.44" stop-opacity="0.55"/><stop class="ink" offset="0.62" stop-opacity="0.7"/><stop class="ink" offset="0.8" stop-opacity="0.55"/><stop class="ink" offset="0.9" stop-opacity="0.18"/><stop class="ink" offset="1" stop-opacity="0"/></radialGradient>
<radialGradient id="notchfade"><stop offset="0" stop-color="#000000"/><stop offset="0.72" stop-color="#000000"/><stop offset="1" stop-color="#000000" stop-opacity="0"/></radialGradient>
<mask id="notchsoft" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><circle cx="584.2" cy="673.2" r="144" fill="url(#notchfade)"/></mask>
<mask id="notch" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1300"><rect x="-200" y="-200" width="1300" height="1300" fill="#ffffff"/><circle cx="584.2" cy="673.2" r="107.2" fill="#000000"/></mask>
<linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop class="f0" offset="0"/><stop class="fm" offset="0.5"/><stop class="f1" offset="1"/></linearGradient>
<radialGradient id="tube" gradientUnits="userSpaceOnUse" cx="372.4" cy="372" r="364.3"><stop class="t0" offset="0.5"/><stop class="t1" offset="0.63"/><stop class="t0" offset="0.78"/><stop class="t2" offset="0.97"/></radialGradient>
<radialGradient id="wellg" cx="0.62" cy="0.66" r="0.62" fx="0.64" fy="0.7"><stop class="w0" offset="0"/><stop class="w1" offset="0.72"/><stop class="w2" offset="1"/></radialGradient>
<linearGradient id="wellrim" x1="0" y1="0" x2="1" y2="1"><stop class="wrim" offset="0.55" stop-opacity="0"/><stop class="wrim" offset="1" stop-opacity="0.75"/></linearGradient>
<radialGradient id="sy"><stop offset="0" stop-color="#f0b100" stop-opacity="0.8"/><stop offset="0.3" stop-color="#f0b100" stop-opacity="0.35"/><stop offset="1" stop-color="#f0b100" stop-opacity="0"/></radialGradient>
<radialGradient id="sg"><stop offset="0" stop-color="#00c950" stop-opacity="0.8"/><stop offset="0.3" stop-color="#00c950" stop-opacity="0.35"/><stop offset="1" stop-color="#00c950" stop-opacity="0"/></radialGradient>
<radialGradient id="sr"><stop offset="0" stop-color="#fb2c36" stop-opacity="0.8"/><stop offset="0.3" stop-color="#fb2c36" stop-opacity="0.35"/><stop offset="1" stop-color="#fb2c36" stop-opacity="0"/></radialGradient>
<radialGradient id="dropy"><stop offset="0.55" stop-color="#d08700" stop-opacity="0.6"/><stop offset="1" stop-color="#d08700" stop-opacity="0"/></radialGradient>
<radialGradient id="dropg"><stop offset="0.55" stop-color="#00a63e" stop-opacity="0.6"/><stop offset="1" stop-color="#00a63e" stop-opacity="0"/></radialGradient>
<radialGradient id="dropr"><stop offset="0.55" stop-color="#e7000b" stop-opacity="0.6"/><stop offset="1" stop-color="#e7000b" stop-opacity="0"/></radialGradient>
<radialGradient id="shine" cx="0.36" cy="0.3" r="0.55"><stop offset="0" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="0.4" stop-color="#ffffff" stop-opacity="0.22"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
<radialGradient id="deepy" cx="0.42" cy="0.38" r="0.7"><stop offset="0.5" stop-color="#a65f00" stop-opacity="0"/><stop offset="1" stop-color="#a65f00" stop-opacity="0.7"/></radialGradient>
<radialGradient id="deepg" cx="0.42" cy="0.38" r="0.7"><stop offset="0.5" stop-color="#008236" stop-opacity="0"/><stop offset="1" stop-color="#008236" stop-opacity="0.7"/></radialGradient>
<radialGradient id="deepr" cx="0.42" cy="0.38" r="0.7"><stop offset="0.5" stop-color="#c10007" stop-opacity="0"/><stop offset="1" stop-color="#c10007" stop-opacity="0.7"/></radialGradient>
</defs>
<rect x="0" y="0" width="1600" height="1000" fill="url(#base)"/>
<g transform="rotate(-26 800 500)">
<rect class="light-only" x="-700" y="-700" width="3000" height="2400" fill="url(#streakl)"/>
<rect class="dark-only" x="-700" y="-700" width="3000" height="2400" fill="url(#streakd)"/>
</g>
<rect x="0" y="0" width="1600" height="1000" fill="url(#irid)"/>
<rect x="0" y="0" width="1600" height="1000" fill="url(#side)"/>
<g class="mark">
<g class="lamp ly" opacity="1"><circle class="spill" cx="586.3" cy="675.3" r="460" fill="url(#sy)"/></g>
<g class="lamp lg" opacity="0"><circle class="spill" cx="586.3" cy="675.3" r="460" fill="url(#sg)"/></g>
<g class="lamp lr" opacity="0"><circle class="spill" cx="586.3" cy="675.3" r="460" fill="url(#sr)"/></g>
<g transform="translate(24 34)"><circle class="rshade" cx="372.4" cy="372" r="438" fill="url(#ringshadow)" mask="url(#notchsoft)"/></g>
<g transform="translate(-3 -3)"><circle class="rimc" cx="372.4" cy="372" r="273.2" fill="none" stroke-width="182.2" mask="url(#notch)"/></g>
<circle cx="372.4" cy="372" r="273.2" fill="none" stroke="url(#face)" stroke-width="182.2" mask="url(#notch)"/>
<circle cx="372.4" cy="372" r="273.2" fill="none" stroke="url(#tube)" stroke-width="182.2" mask="url(#notch)"/>
<circle cx="586.3" cy="675.3" r="84" fill="url(#wellg)"/>
<circle cx="586.3" cy="675.3" r="82.5" fill="none" stroke="url(#wellrim)" stroke-width="3"/>
<g class="lamp ly" opacity="1"><circle class="bring" cx="586.3" cy="675.3" r="73.5" fill="#f0b100"/><circle class="bdrop" cx="593.8" cy="687.3" r="69" fill="url(#dropy)"/></g>
<g class="lamp lg" opacity="0"><circle class="bring" cx="586.3" cy="675.3" r="73.5" fill="#00c950"/><circle class="bdrop" cx="593.8" cy="687.3" r="69" fill="url(#dropg)"/></g>
<g class="lamp lr" opacity="0"><circle class="bring" cx="586.3" cy="675.3" r="73.5" fill="#fb2c36"/><circle class="bdrop" cx="593.8" cy="687.3" r="69" fill="url(#dropr)"/></g>
<circle class="off" cx="586.3" cy="675.3" r="56.6"/>
<g class="lamp ly" opacity="1"><circle class="core" cx="586.3" cy="675.3" r="56.6" fill="#f0b100"/><circle cx="586.3" cy="675.3" r="56.6" fill="url(#deepy)"/></g>
<g class="lamp lg" opacity="0"><circle class="core" cx="586.3" cy="675.3" r="56.6" fill="#00c950"/><circle cx="586.3" cy="675.3" r="56.6" fill="url(#deepg)"/></g>
<g class="lamp lr" opacity="0"><circle class="core" cx="586.3" cy="675.3" r="56.6" fill="#fb2c36"/><circle cx="586.3" cy="675.3" r="56.6" fill="url(#deepr)"/></g>
<circle cx="586.3" cy="675.3" r="56.6" fill="url(#shine)"/>
</g>
<g class="glint" transform="translate(300 0)"><rect x="-260" y="-500" width="520" height="2000" fill="url(#glintg)" transform="rotate(24)"/></g>
</svg>`

// Two ways the panels can sit over the scene, switched by /qruto-glass and
// kept across sessions. Frosted (the default): the panels are glass over the
// polished sheet, and the strips the app paints inside them dissolve into
// it. Solid: each panel takes its own flat surface, and the conversation
// shows the sheet bare, with the strips round the input lying on it.
type Glass = 'solid' | 'frosted'

const GLASS_KEY = 'glass'

const look = (glass: Glass): ThemeSetArgs => ({
  colors: theme,
  backdrop: {
    scene: 'qruto-silver',
    glass: glass === 'frosted' ? { blur: 16, opacity: 0.58 } : false,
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
        alt="Polished silver titanium with long reflections, the Qruto Q set into it as a ring, its signal lamp turning yellow, green and red"
        isInteractive
      />
    )
  })
}
