const battery=(x,y,tip,lead=21)=>({type:'battery',x,y,w:48,h:74,tip,lead});
const resistor=(x,y,vertical,label,tip)=>({type:'resistor',x,y,w:vertical?44:76,h:vertical?76:44,vertical,label,tip});
const meter=(x,y,label,tip)=>({type:'meter',x,y,w:42,h:42,label,tip});