// Square-free factors keep the three choices distinct.
export function solPuzzle(i,seed){
 const n=[2,3,5,6,7,10,11,13][(seed+i)%8],a=2+Math.floor(seed/8)%6,b=a+1
 const square=a*a*n
 const challenges=[
  ['Las terrazas','Cada toldo cuadrado del nuevo diseño cubrirá '+square+' m². ¿Cuánto debe medir su lado?',
   'El área es lado × lado. Extrae de la raíz el mayor factor cuadrado.',
   '√'+square+' = √('+a+'² × '+n+') = '+a+'√'+n,[a+'√'+n,(a+1)+'√'+n,a*n+'']],
  ['O Sireno','Se proyecta un cuadrado de luz de '+b+' m de lado junto a la estatua. ¿Cuántos metros de cable hacen falta para una diagonal?',
   'Aplica Pitágoras. Suma los cuadrados de los lados y saca la raíz.',
   '√('+b+'² + '+b+'²) = √(2 × '+b+'²) = '+b+'√2',[b+'√2',2*b+'',b*b+'√2']],
  ['Segunda República','Dos guías luminosas para la subida miden '+a+'√'+n+' m y '+b+'√'+n+' m. ¿Cuánto suman?',
   'Cuando el radical es el mismo, suma los coeficientes y conserva la raíz.',
   '('+a+' + '+b+')√'+n+' = '+(a+b)+'√'+n,[(a+b)+'√'+n,(a+b)+'√'+(2*n),a*b+'√'+n]]
 ]
 const [title,problem,hint,why,choices]=challenges[i]
 return {title,problem,hint,why,choices}
}
export function nextSeed(){
 let seed=Math.floor(Math.random()*48)
 try{
  const prev=localStorage.getItem('sol-round')
  if(prev!==null&&Math.floor(seed/8)===Math.floor(+prev/8))seed=(seed+8)%48
  localStorage.setItem('sol-round',seed)
 }catch{}
 return seed
}
