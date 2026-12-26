var e=(r,o)=>`
html[data-restyle="${r}"] {
  & #scene { background: ${o.paper}; color: ${o.ink}; --gold: ${o.glow}; --teal: ${o.teal}; --ink: ${o.line}; --paper: ${o.paper}; }
  & #scene .backs::after { background: linear-gradient(#0000 55%, ${o.paper}cc); }
  & #scene .who i { filter: drop-shadow(0 0 2px ${o.paper}) drop-shadow(0 0 2px ${o.paper}); }
  & #scene .who.quiet { filter: none; opacity: .45; }
  & #scene .say { background: ${o.paper}; border: 2.5px solid ${o.line}; border-radius: ${o.round}; box-shadow: ${o.shade}; }
  & #scene .say p { color: ${o.ink}; }
  & #scene .say.told { background: ${o.soft}; box-shadow: ${o.shade}; }
  & #scene .say b { background: ${o.line}; color: ${o.paper}; border-radius: ${o.round}; font: ${o.weight} 21px/1.25 ${o.font}; letter-spacing: 0; }
  & #scene .say.mine b { background: ${o.teal}; color: #fff; }
  & #scene .more { background: ${o.red}; }
  & #scene :is(.answers button, .skip) { background: ${o.glow}; color: ${o.onGlow}; border: 2.5px solid ${o.line}; border-radius: ${o.round}; }
  & #scene button.skip { background: ${o.paper}; color: ${o.ink}; }
  & #scene button:focus-visible { outline-color: ${o.red}; }
  & #scene .far { background: ${o.line}33; }
  & #scene .big { background: ${o.paper}; border-color: ${o.line}; color: ${o.ink}; }
  & #scene .big strong { color: ${o.red}; font: ${o.weight} clamp(38px, 11.5vw, 108px)/1 ${o.font}; text-shadow: none; }
  & #scene .big small { color: ${o.ink}; }
  & #scene .big q { background: ${o.soft}; color: ${o.ink}; }
  & #scene .who.phone i { border-color: ${o.line}; background: radial-gradient(circle at 50% 36%, ${o.paper} 0 22px, #0000 23px), ${o.glow}; }
  & #scene .who.phone::after { color: ${o.onGlow}; font: ${o.weight} 30px/1 ${o.font}; }

  & #goal small, & .chat dt, & .part { color: ${o.red}; }
  & :is(#goal i, .case-open summary em, .pin.goal) { background: ${o.red} !important; color: #fff !important; border-color: ${o.paper} !important; }
  & #goal-mark i { background: ${o.red}; } & #goal-mark::before { background: ${o.paper}; border-color: ${o.line}; }
  & :is(.chapter, .case-open details) { background: ${o.soft}; color: ${o.ink}; border: 1.5px solid ${o.line}; border-radius: ${o.round}; }
  & .chapter.done { background: color-mix(in srgb, ${o.teal} 22%, ${o.paper}); }
  & .label:not([aria-live]) { background: ${o.paper}; border-color: ${o.line}; color: ${o.ink}; } & .label i.found { border-color: ${o.line}; background: ${o.teal}; color: #fff; }

  &[data-game="finale"] {
    & :is(.patience, .boss b) { font: ${o.weight} 22px/1 ${o.font}; color: ${o.red}; letter-spacing: 0; }
    & .patience { font-size: 27px; } & .boss b { color: ${o.ink}; font-size: 18px; white-space: nowrap; } & .patience i { color: ${o.line}77; }
    & :is(.patience, .boss) { background: ${o.paper}; border: 2px solid ${o.line}; border-radius: ${o.round}; padding: 5px 8px 4px; } & .patience { align-self: start; }
    & :is(.patience, .boss) :is(b, i, small), & .patience { text-shadow: none; } & :is(.patience, .boss) small { color: ${o.ink}; }
    & .boss .bar i { background: ${o.red} !important; } & .boss .bar.label i { background: ${o.glow} !important; } & .boss .bar.rinse i { background: ${o.teal} !important; }
    & :is(#speech, #rule, .how li) { background: ${o.paper}; color: ${o.ink}; border: 2.5px solid ${o.line}; border-radius: ${o.round}; box-shadow: none; }
    & #speech.him, & .how .good { background: ${o.teal}; color: #fff; } & .how .good b { color: #fff !important; text-shadow: none !important; }
    & ul.how { background: none !important; border: 0 !important; box-shadow: none !important; padding: 0 !important; }
    & .how b { font: ${o.weight} 19px/1.1 ${o.font}; }
    & #big { background: linear-gradient(90deg, ${o.glow} var(--held, 100%), ${o.paper} var(--held, 100%)); color: ${o.onGlow}; border-color: ${o.line}; border-radius: ${o.round}; box-shadow: ${o.shade}; font: ${o.weight} 38px/1 ${o.font}; letter-spacing: 0; }
    & #arrival { border-color: ${o.line}; background: linear-gradient(100deg, ${o.glow}, ${o.soft}); }
    & #arrival :is(b, span, em) { color: ${o.ink}; font-family: ${o.font}; font-weight: ${o.weight}; text-shadow: 0 0 3px ${o.paper}, 0 0 3px ${o.paper}, 0 0 6px ${o.paper}; } & #arrival b { color: ${o.red}; }
    & .title:not(#_ #_ #_ #_) { background: linear-gradient(#0000 28%, ${o.paper} 52%) !important; } & .title::before, & .title::after { content: none !important; }
    & .title .card { background: none !important; border: 0 !important; box-shadow: none !important; padding-top: 34vh; }
    & .last, & .turn { color: ${o.red}; }
  }

  &[data-game="collection"] {
    & .parts a { color: ${o.ink}; border-color: ${o.line}55; } & .parts [aria-current="page"] { background: ${o.glow}; color: ${o.onGlow}; border-color: ${o.line}; }
    & :is(.note, .panel legend, .speaks span) { color: ${o.ink}; }
    & :is(.tools button:not(.go), .words button, .speaks button) { background: ${o.paper}; color: ${o.ink}; border: 2px solid ${o.line}; border-radius: ${o.round}; }
    & .tools button:disabled:not(.go) { opacity: 1; color: ${o.ink}aa; border-style: dashed; }
    & .chips button { color: ${o.ink}; background: none; } & .chips [aria-selected="true"] { background: ${o.line}; color: ${o.paper}; border-radius: ${o.round}; }
    & .words small, & .heads small { color: ${o.red}; }
    & .heads button { background: ${o.soft}; color: ${o.ink}; border-color: ${o.line}; border-radius: ${o.round}; }
    & :is(.prints button, .hung button:not(.bin)) { border-color: ${o.line}; border-radius: ${o.round}; background: ${o.soft}; color: ${o.ink}; } & .prints small { background: ${o.paper}e6; color: ${o.red}; }
    & .hung b { color: ${o.red}; } & .bin { color: #fff; }
    & :is(.words, .heads, .prints, .speaks) [aria-pressed="true"] { background-color: ${o.glow}; color: ${o.onGlow}; border-color: ${o.line}; box-shadow: 0 0 0 3px ${o.glow}, 0 0 0 5px ${o.line}; }
    & .dyes [aria-pressed="true"]::before, & .dyes .on::before { box-shadow: 0 0 0 2px ${o.paper}, 0 0 0 5px ${o.line}; } & .dyes .nil::before { background: linear-gradient(135deg, transparent 46%, ${o.red} 46% 54%, transparent 54%), ${o.paper}; }
  }
}
@media (max-width: 899px) { html[data-restyle="${r}"] body[data-room="wardrobe"] .stage { background: ${o.wall}; } }
`;export{e as a};
