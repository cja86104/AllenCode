// @ts-check
// Render the same layout before and after the lazy canvas mounts. Keep child combinators,
// quotes and apostrophes out of the CSS: the server escapes them in a style element and hydration then fails.
const studio = 'html:not([data-likely-world]) [data-studio]';
export default `
${studio} header {padding-top:clamp(9rem,12vw,12rem)}
${studio} header p[aria-hidden] {display:none}
${studio} header div.grid {margin-top:0}
${studio} header h1 {text-wrap:balance;letter-spacing:-.025em}
${studio} header h1 span {display:block;color:#d5cfc5}
${studio} header h1 + p {max-width:54ch;color:#ffffffc9;text-wrap:pretty}
${studio} header aside .mono {font-size:.7rem;letter-spacing:.1em;color:#ffffffbf}
${studio} [role=group] button {min-height:44px;font-size:.72rem;letter-spacing:.08em}
${studio} [role=group] button[aria-pressed=false] {color:#ffffffc9}
${studio} [data-designs] h2 {font-size:clamp(2rem,2.6vw,2.6rem);text-wrap:balance}
${studio} [data-designs] .mono {font-size:.7rem;letter-spacing:.08em}
${studio} [data-designs] span.rounded-full {color:#ffffffbf}
${studio} [data-designs] a {min-height:44px}
@media(max-width:767px){
  ${studio} [data-designs] {grid-template-columns:minmax(0,1fr);margin-top:3rem;row-gap:3.5rem}
  html:not([data-likely-world]) [data-studio] header {padding:6.5rem 0 3rem}
  html:not([data-likely-world]) [data-studio] header h1 {font-size:clamp(2.65rem,12vw,4.8rem)}
  html:not([data-likely-world]) [data-studio] header aside .mono {letter-spacing:.04em}
}
[data-likely-world] [data-studio] [data-designs],
[data-likely-world] [data-studio] header div.grid { grid-template-columns:minmax(0,1fr); gap:2rem }
[data-likely-world] [data-studio] header aside {grid-template-columns:1fr 1fr; gap:1rem; border:0; padding:0}
[data-likely-world] [data-studio] header aside div {border:0;padding:0}
[data-likely-world] [data-studio] header h1 {font-size:clamp(3rem,5.2vw,5.25rem)}
@media(min-width:960px){
  [data-likely-world] [data-studio] {width:min(46%,46rem);margin-left:2%}
  [data-likely-world] [data-studio] [data-designs] {gap:14vh}
}
@media(max-width:959px){
  [data-likely-world] [data-studio] {padding-top:40svh}
  /* The opening (header, browse heading, filters) is one panel, matching the cards. The closing section is another. */
  [data-likely-world] [data-studio] header,
  [data-likely-world] [data-studio] [data-browse],
  [data-likely-world] [data-studio] [role=group],
  [data-likely-world] [data-studio] section:last-child {
    margin:0;padding:0 1.25rem;background:#0f0c0af5;border:solid #deb48244;border-width:0 1px;
  }
  [data-likely-world] [data-studio] header {padding-top:1.5rem;border-top-width:1px;border-radius:.75rem .75rem 0 0}
  [data-likely-world] [data-studio] header div.grid {margin-top:1.5rem;padding-bottom:1.75rem}
  [data-likely-world] [data-studio] header h1 {font-size:clamp(2.6rem,12vw,4.5rem)}
  [data-likely-world] [data-studio] [data-browse] {padding-block:1.75rem 1.25rem}
  [data-likely-world] [data-studio] [role=group] {padding-bottom:1.5rem;border-bottom-width:1px;border-radius:0 0 .75rem .75rem}
  [data-likely-world] [data-studio] section:last-child {margin-top:43svh;padding-block:1.75rem;border-width:1px;border-radius:.75rem}
  [data-likely-world] [data-studio] [data-designs] {margin-top:43svh;gap:43svh}
}
`;
