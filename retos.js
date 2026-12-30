const sup=n=>[...String(n)].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]||'⁻').join('')
const fmt=n=>n.toLocaleString('es-ES',{maximumFractionDigits:5})
export function retos(id){
 let seed=id%2147483646+1
 const rand=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
 const mix=a=>{for(let i=a.length-1;i;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 const build=(title,rule,question,yes,no,hint,why)=>({title,rule,question,yes,options:mix([yes,...no]),hint,why})
 const k=3+id%18,r=k*k+1+rand(2*k),f=rand(8)+2
 const rational=['√'+k*k,'−'+k+'/'+f,k+','+f+''+f+''+f+'…']
 const ir=['√'+r,k+'π','−√'+(k*k+2*k)]
 const target=id%2===0, pool=target?ir:rational,others=target?rational:ir
 const i=target?0:id%3
 const base=2+id%7,a=3+rand(6),b=2+rand(4),e=1+rand(4),c=a+b+(id%2?e:-e),exp=a+b-c
 const x=12+id%83,n=3+rand(3),weight=x*10**(n-1),kg=v=>fmt(v)+' kg'
 return [
 build('El filtro de señales','Los racionales son fracciones de enteros con denominador distinto de cero. Incluyen enteros y decimales finitos o periódicos. Los demás reales son irracionales. La raíz de un entero positivo es racional solo si es un cuadrado perfecto.','Elige la señal '+(target?'irracional':'racional')+'.',pool[i],others.slice(0,2),'Busca cuadrados perfectos y fracciones. Un múltiplo entero no nulo de π es irracional.',target?k+'² < '+r+' < '+(k+1)+'². No hay un cuadrado perfecto entre los dos.':['√'+k*k+' = '+k+', que es entero.',pool[i]+' ya es una fracción de enteros.','El bloque '+f+' se repite. El número equivale a '+k+' + '+f+'/9.'][i]),
 build('El lector del muelle','Con la misma base, suma exponentes al multiplicar y réstalos al dividir. Un exponente negativo indica el inverso. Por ejemplo, 2⁻³ = 1/8.','Calcula ('+base+sup(a)+' × '+base+sup(b)+') ÷ '+base+sup(c),base+sup(exp),[base+sup(-exp),base+sup(a+b+c)],'Conserva la base '+base+' y calcula '+a+' + '+b+' − '+c+'.','El exponente es '+a+' + '+b+' − '+c+' = '+exp+'. Resultado '+base+sup(exp)+' = '+(exp<0?'1/'+base**-exp:base**exp)+'.'),
 build('El contenedor perdido','En notación científica, el coeficiente está entre 1 incluido y 10 excluido para cantidades positivas. Multiplicar por 10ⁿ desplaza la coma n posiciones a la derecha si n es positivo.','¿Qué etiqueta corresponde a '+fmt(x/10)+' × 10'+sup(n)+' kg?',kg(weight),[kg(weight/10),kg(weight*10)],'Desplaza la coma '+n+' posiciones. Añade ceros cuando sea necesario.',fmt(x/10)+' × '+fmt(10**n)+' = '+kg(weight)+'.')
 ]
}
