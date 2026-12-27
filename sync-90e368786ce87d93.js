;(function(){
 'use strict'
 const endpoint='https://meow-bakery-d5gpwb4zpd0f76d72-1582887495.ap-shanghai.app.tcloudbase.com/bakery-v1'
 window.meowSend=async data=>{
  const body=JSON.stringify(data)
  const controller=new AbortController()
  const stop=setTimeout(()=>controller.abort(),21000)
  try{
   const response=await fetch(endpoint,{
    method:'POST',mode:'cors',credentials:'omit',redirect:'error',cache:'no-store',
    headers:{'Content-Type':'text/plain;charset=UTF-8'},body,signal:controller.signal,
    keepalive:data.action==='push'&&new Blob([body]).size<60000
   })
   if(response.status===403)return {ok:false,code:'ORIGIN'}
   if(!response.ok)throw Error('NETWORK')
   return await response.json()
  }finally{clearTimeout(stop)}
 }
})()
