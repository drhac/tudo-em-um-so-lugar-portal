/**
 * Script inline mínimo, executado antes da pintura da home.
 * Evita que o painel "pisque" por trás da intro. Sem JS (ou em caso de erro),
 * nada é ocultado. Um timeout de 6s remove a classe se o motor não montar.
 */
export const INTRO_BOOT_SCRIPT = `(function(){try{
  var p=location.pathname;
  if(p!=="/"&&p!=="")return;
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var forced=/[?&]intro(?:[=&]|$)/.test(location.search);
  if(!forced){
    try{if(sessionStorage.getItem("introSeen")==="1")return;}catch(e){return;}
  }
  document.documentElement.classList.add("intro-boot");
  window.__introBootTimer=setTimeout(function(){
    if(!window.__introMounted)document.documentElement.classList.remove("intro-boot");
  },6000);
}catch(e){}})();`;
