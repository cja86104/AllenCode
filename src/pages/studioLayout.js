// @ts-check
// Render the same layout before and after the lazy canvas mounts.
export default `
@media(max-width:767px){
  html:not([data-likely-world]) [data-studio] [data-designs] {margin-top:3rem;row-gap:3.5rem}
  html:not([data-likely-world]) [data-studio] header {padding-bottom:4.5rem}
}
[data-likely-world] [data-studio] [data-designs],
[data-likely-world] [data-studio] header div.grid { grid-template-columns:1fr; gap:2rem }
[data-likely-world] [data-studio] header aside {grid-template-columns:1fr 1fr; gap:1rem; border:0; padding:0}
[data-likely-world] [data-studio] header aside div {border:0;padding:0}
[data-likely-world] [data-studio] header h1 {font-size:clamp(3rem,5.2vw,5.25rem)}
@media(min-width:960px){
  [data-likely-world] [data-studio] {width:min(46%,46rem);margin-left:2%}
  [data-likely-world] [data-studio] [data-designs] {gap:14vh}
}
@media(max-width:959px){
  [data-likely-world] [data-studio] {padding-top:40svh}
  [data-likely-world] [data-studio] header {padding-top:1.2rem}
  [data-likely-world] [data-studio] [data-designs] {margin-top:43svh;gap:43svh}
}
`;
