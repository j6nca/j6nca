// Hand-placed continents for the Hello World globe. Each entry is one horizontal pill:
// [center latitude, west longitude, east longitude], in degrees, round ends included.
// Rows PILL_HEIGHT apart touch. East may pass 180. Dots fill whatever the pills cover.
export const PILL_HEIGHT=7.5;
export const DOT_SPACING=1.25; // Degrees between dots; smaller means more dots.
export const CONTINENTS={
 northAmerica:[
  [75,-61,-21],
  [67.5,-168,-78],[67.5,-82,-56],[67.5,-58,-30],
  [60,-137,-101],
  [52.5,-132,-54],
  [45,-119,-67],
  [37.5,-123,-73],
  [30,-109,-93],
  [22.5,-109,-95],
  [15,-102,-84],
 ],
 southAmerica:[
  [7.5,-85,-58],
  [0,-78,-52],
  [-7.5,-80,-34],
  [-15,-72,-42],
  [-22.5,-73,-39],
  [-30,-67,-55],
  [-37.5,-75,-57],
  [-45,-77,-62],
  [-52.5,-79,-63],
 ],
 eurasia:[
  [67.5,8,186],
  [60,13,145],
  [52.5,-2,144],
  [45,3,25],[45,43,133],
  [37.5,-10,2],[37.5,2,14],[37.5,27,121],[37.5,122,134],
  [30,-5,117], // Also covers North Africa.
  [22.5,67,117],
  [15,98,108],
  [7.5,121,131],
 ],
 africa:[
  [22.5,-19,61], // Also covers Arabia.
  [15,-14,36],
  [7.5,-14,50],
  [0,12,40],
  [-7.5,12,40],
  [-15,16,36],
  [-22.5,13,37],
  [-30,16,32],
 ],
 oceania:[
  [-7.5,137,147],
  [-22.5,113,151],
  [-30,119,149],
  [-37.5,140,152],
 ],
};
