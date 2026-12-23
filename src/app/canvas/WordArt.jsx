import {LETTER_HEIGHT,STROKE,lettering} from './lettering.mjs';

// Decorative: the heading around it carries the readable text.
export default function WordArt({text,scale,className}){
 const {glyphs,width}=lettering(text);
 return <svg className={className} width={width*scale} height={LETTER_HEIGHT*scale} viewBox={'0 0 '+width+' '+LETTER_HEIGHT} strokeWidth={STROKE} aria-hidden="true">
 {glyphs.map((glyph,i)=><path key={i} d={glyph.path} transform={'translate('+glyph.x+' 0)'}/>)}
 </svg>;
}
