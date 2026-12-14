import Script from "next/script";

/**
 * The Chatbase chat bubble. It loads after the page has finished loading (and the browser is idle), so it never
 * delays the page. On phones the bubble is lifted above the sticky bottom bar of the trip page (see globals.css).
 */
export function ChatWidget() {
  return (
    <Script id="chatbase-init" strategy="lazyOnload">{`
(function(){
  if(document.querySelector(".adl"))return; // the ad landing page has the chat built in
  if(!window.chatbase||window.chatbase("getState")!=="initialized"){
    window.chatbase=(...args)=>{if(!window.chatbase.q){window.chatbase.q=[]}window.chatbase.q.push(args)};
    window.chatbase=new Proxy(window.chatbase,{get(target,prop){if(prop==="q"){return target.q}return(...args)=>target(prop,...args)}});
  }
  var s=document.createElement("script");
  s.src="https://www.chatbase.co/embed.min.js";
  s.id="ZdMKTd-0oSmp6BpYzeMZn";
  s.domain="www.chatbase.co";
  document.body.appendChild(s);
})();
`}</Script>
  );
}
