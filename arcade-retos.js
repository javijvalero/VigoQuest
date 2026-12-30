import {retos} from './retos.js'
const sup=n=>String(n).split('').map(v=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[v]||'⁻').join('')
export function variaciones(lessons,id){
 const q=retos(id)
 const k=3+id%27, f=2+id%8, n=2+id%4, a=2+id%7,b=2+(id+3)%7
 const decimal=v=>String(v).replace('.',',')
 const notation=(v,p)=>decimal(v)+' × 10'+sup(p)
 function set(i,question,options,hint,why){
 let correct=options[0],j=(id+i)%3
 ;[options[0],options[j]]=[options[j],options[0]]
 lessons[i].splice(3,5,question,options,options.indexOf(correct),hint,why)
 }
 set(0,'¿Cuál es racional?',[k+','+f+''+f+''+f+'…','√'+(k*k+1),f+'π'],'Busca el decimal con un bloque que se repite.', 'El decimal periódico equivale a '+k+' + '+f+'/9. Los otros dos valores son irracionales.')
 set(1,'¿Qué señal es irracional?',['√'+(k*k+2),'√'+k*k,'−'+k+'/'+f],'Compara los radicandos con '+k+'² y '+(k+1)+'².',k*k+' < '+(k*k+2)+' < '+(k+1)**2+'. El radicando intermedio no es un cuadrado perfecto.')
 set(2,q[1].question,[q[1].yes,...q[1].options.filter(v=>v!==q[1].yes)],q[1].hint,q[1].why)
 const m=12+id%82
 set(3,'Escribe 0,'+'0'.repeat(n-1)+m+' en notación científica',[notation(m/10,-n),notation(m/10,n),notation(m/10,-n-1)],'Cuenta los desplazamientos hasta obtener '+decimal(m/10)+'.','Hay '+n+' saltos. El número es menor que uno y el exponente es −'+n+'.')
 const prod=a*b,coef=prod>=10?prod/10:prod,exp=n+(prod>=10?1:0)
 set(4,'Calcula ('+notation(a,n+2)+') × ('+notation(b,-2)+')',[notation(coef,exp),notation(coef,exp-1),notation(coef,exp+1)],'Multiplica '+a+' por '+b+' y suma los exponentes. Normaliza si hace falta.',notation(prod,n)+' = '+notation(coef,exp)+'.')
 const sum=(10*a+f)/10
 set(5,'Calcula '+notation(a,n)+' + '+notation(f,n-1),[notation(sum,n),notation(sum,n-1),notation(sum,2*n-1)],'Convierte el segundo término a una potencia de exponente '+n+'.','(' +a+' + 0,'+f+') × 10'+sup(n)+' = '+notation(sum,n)+'.')
}


