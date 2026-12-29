// @ts-check
// Reserve the dish in the prebuilt page, before the WebGL module arrives.
export default `
[data-signal-slot] {display:none}
[data-likely-world] [data-signal-slot] {
  display:block;
  width:100%;
  height:clamp(15rem, 35svh, 23rem);
  margin:0 auto 1.5rem;
  pointer-events:none;
  mask-image:radial-gradient(ellipse closest-side,black 80%,transparent 125%);
}
[data-likely-world] [data-contact] header {padding-bottom:1rem}
[data-likely-world] [data-contact] header h1 {font-size:clamp(2.75rem,4.3vw,4.6rem)}
@media(max-width:1023px){
  [data-likely-world] [data-contact] header {padding-top:5rem}
  [data-likely-world] [data-contact] {max-width:42rem;gap:1.5rem}
  [data-likely-world] [data-contact] form {padding:1.25rem}
}
`;
