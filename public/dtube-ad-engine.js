(() => {
  const app=document.querySelector('#port-app[data-ads-approved="true"]');
  const gate=document.getElementById("age-notice");
  if(!app||!gate)return;
  const sdk="https://cdn.tybacogytygogi.com/sdk/v1/dd.ms.js";
  const spots={header:"68b90fef7ac5493c84c140ff63db2156",native:"eb6a84516c254c2297d622c8050dfa9c",rectangle:"80145ad65c77449f840df93bf96c05cf",additional:"4bcd722c0cbf403f946d0a0a7afd2e94"};
  const debug=new URLSearchParams(location.search).has("addebug");
  const requested=new Set();
  const record=kind=>fetch("/api/stats",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,minimal:true}),keepalive:true}).catch(()=>{});
  function unit(key,cls="dtube-ad"){
    if(requested.has(key))return null;requested.add(key);
    const wrap=document.createElement("div");wrap.className=cls;wrap.dataset.adStatus="requested";wrap.setAttribute("aria-label","Advertisement");
    const label=document.createElement("small");label.textContent="Advertisement";wrap.append(label);
    const host=document.createElement("div");host.className="dtube-ad-creative";wrap.append(host);
    const script=document.createElement("script");script.src=sdk;script.async=true;script.defer=true;script.setAttribute("data-cfasync","false");script.dataset.tsSpot=spots[key];script.dataset.tsDomain="tybacogytygogi.com";script.dataset.tsNativeResponsive="true";
    script.addEventListener("load",()=>{wrap.dataset.adStatus="sdk-loaded";if(debug)console.info("[ads]",key,"sdk-loaded")},{once:true});
    script.addEventListener("error",()=>{wrap.dataset.adStatus="error";if(debug)console.warn("[ads]",key,"sdk-error")},{once:true});
    host.append(script);record("adRequest");return wrap;
  }
  function mount(){
    if(!gate.hidden||document.documentElement.dataset.adConsent==="denied")return;
    const top=document.getElementById("dtube-top-ad");
    if(top&&!requested.has("header")&&matchMedia("(min-width:800px) and (pointer:fine)").matches&&top.clientWidth>=728){const u=unit("header","dtube-ad dtube-ad-header");if(u)top.append(u)}
    const shelves=[...document.querySelectorAll("#content > section")];
    const grid=document.querySelector("#content .port-grid");
    if(shelves[0]&&!requested.has("native")){const u=unit("native");if(u)shelves[0].after(u)}
    if(shelves[1]&&!requested.has("rectangle")){const u=unit("rectangle");if(u)shelves[1].after(u)}
    if(grid&&!requested.has("native")){const u=unit("native");if(u)grid.before(u)}
    if((shelves[2]||grid)&&!requested.has("additional")){const u=unit("additional");if(u)(shelves[2]||grid).after(u)}
  }
  document.addEventListener("ytboob:acknowledged",mount);
  document.addEventListener("ytboob:dtube-rendered",()=>requestAnimationFrame(mount));
  window.addEventListener("resize",mount);
  mount();
})();