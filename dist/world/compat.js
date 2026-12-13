const oldJapanLink=()=>{const q=new URLSearchParams(location.hash.slice(1));return ['r','p','line','station','op','vs','mode','show','year','event','project','pastGinza','compare','japan'].some(k=>q.has(k))};
if(oldJapanLink())location.replace('./japan.html'+location.hash);
