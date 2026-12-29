// @ts-check
// Reserve the portrait and workbench before the WebGL chunk loads.
export default `
[data-likely-world] [data-about] { width: min(49%, 43rem); margin-left: max(0px, (100% - 90rem)/2); }
[data-likely-world] [data-portrait] { display: block; }
[data-likely-world] [data-portrait] figure {
  width: clamp(9rem, 15vw, 13rem);
  margin-bottom: 2rem;
  border-radius: 50%;
  aspect-ratio: 1;
  border: 1px solid #f9731699;
}
[data-likely-world] [data-portrait] img { height:100%; object-position: center 23%; }
[data-likely-world] [data-portrait] figure p { display:none; }
@media(max-width:959px) {
  [data-likely-world] [data-about] { width:100%; margin:auto; }
  [data-likely-world] [data-portrait] { padding-top: 5rem; }
  [data-likely-world] [data-portrait] figure { margin-bottom: clamp(15rem,52svh,30rem); }
  [data-likely-world] [data-portrait] .portrait-story { padding:1.2rem; }
}
`;
