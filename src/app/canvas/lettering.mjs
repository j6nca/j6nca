// Rounded stroke lettering for the words on the main line. Each glyph is [width, path] with
// capitals from y=6 to the baseline at y=54. Add a glyph here before using a new letter.
const BOWL='M0 39A13 15 0 1 0 26 39A13 15 0 1 0 0 39';
const GLYPHS={
 C:[36,'M36 15.6A20 24 0 1 0 36 44.4'],
 H:[22,'M0 6V54M0 30H22M22 6V54'],
 P:[24,'M0 54V6H11A13 13 0 0 1 11 32H0'],
 W:[44,'M0 6L11 54L22 20L33 54L44 6'],
 a:[26,BOWL+'M26 24V54'],
 b:[26,'M0 6V54'+BOWL],
 c:[22,'M22 28.2A13 15 0 1 0 22 49.8'],
 e:[26,'M0 39H26A13 15 0 1 0 22 50'],
 i:[0,'M0 24V54M0 9V9.1'],
 j:[8,'M8 24V60Q8 68 0 68M8 9V9.1'],
 k:[20,'M0 6V54M18 24L0 43M7 36L20 54'],
 l:[0,'M0 6V54'],
 n:[21,'M0 24V54M0 38C0 29 4 24 11 24C18 24 21 29 21 37V54'],
 o:[26,BOWL],
 r:[14,'M0 24V54M0 38C0 28 6 23 14 25'],
 s:[19,'M18 28C14 23 1 22 1 31C1 40 19 37 19 46C19 56 4 56 0 49'],
 t:[16,'M7 10V46Q7 54 16 54M0 24H16'],
};
const GAP=13;
export const STROKE=9.5,LETTER_HEIGHT=60;
// Places a word's glyphs in a box as wide as the ink, LETTER_HEIGHT tall.
export function lettering(text){
 let x=STROKE/2;
 const glyphs=[...text].map(letter=>{
  const glyph=GLYPHS[letter];if(!glyph)throw Error('No lettering for "'+letter+'"');
  const placed={x,path:glyph[1]};x+=glyph[0]+GAP;return placed;
 });
 return {glyphs,width:x-GAP+STROKE/2};
}
