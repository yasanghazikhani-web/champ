/* CHAMP PWA 0.4.0 */

(function(){

 let deferredPrompt=null;

 const installButton=document.createElement("button");

 installButton.className="drawerItem";

 installButton.textContent="📱　نصب برنامه Champ";

 const drawer=document.getElementById("drawer");

 const about=document.getElementById("about");

 if(drawer&&about){

  drawer.insertBefore(installButton,about);

 }

 const standalone=
 window.matchMedia(
  "(display-mode: standalone)"
 ).matches ||
 window.navigator.standalone===true;

 if(standalone){
  installButton.hidden=true;
 }

 window.addEventListener(
  "beforeinstallprompt",
  event=>{

   event.preventDefault();

   deferredPrompt=event;

   if(!standalone){
    installButton.hidden=false;
   }

  }
 );

 installButton.onclick=async()=>{

  if(deferredPrompt){

   try{

    await deferredPrompt.prompt();

    const result=await deferredPrompt.userChoice;

    if(result.outcome==="accepted"){

     installButton.hidden=true;

    }

   }catch{

    alert("امکان نصب در این لحظه وجود ندارد.");

   }finally{

    deferredPrompt=null;

   }

  }else{

   alert(
    "برای نصب Champ از منوی سه‌نقطه Chrome، "+
    "گزینه Install app یا Add to Home screen "+
    "را انتخاب کنید. اگر گزینه نصب وجود ندارد، "+
    "ممکن است برنامه هنوز شرایط نصب را نداشته باشد."
   );

  }

 };

 window.addEventListener("appinstalled",()=>{

  installButton.hidden=true;

  if(typeof toast==="function"){
   toast("Champ با موفقیت نصب شد.");
  }

 });

 /* SERVICE WORKER */

 if("serviceWorker" in navigator){

  navigator.serviceWorker.register(
   "./service-worker.js",
   {scope:"./"}
  ).catch(error=>{

   console.warn(
    "Service worker registration failed",
    error
   );

  });

 }

 /* CONNECTION STATUS */

 const banner=document.createElement("div");

 banner.style.cssText=`
  position:fixed;
  top:0;
  left:0;
  right:0;
  z-index:500;
  color:white;
  padding:10px;
  text-align:center;
  font-size:13px;
  background:#bb4055;
  font-family:Tahoma,Arial,sans-serif;
  pointer-events:none;
 `;

 banner.hidden=true;

 document.body.appendChild(banner);

 let bannerTimer=null;

 function offline(){

  clearTimeout(bannerTimer);

  banner.hidden=false;

  banner.style.background="#bb4055";

  banner.textContent=
  "⚠ اتصال اینترنت قطع شده است.";

 }

 function online(){

  clearTimeout(bannerTimer);

  banner.hidden=false;

  banner.style.background="#168b67";

  banner.textContent=
  "✓ اتصال شبکه برقرار شد.";

  bannerTimer=setTimeout(()=>{

   banner.hidden=true;

  },3000);

 }

 window.addEventListener("offline",offline);

 window.addEventListener("online",online);

 if(!navigator.onLine){
  offline();
 }

 /* RETENTION NOTICE */

 const notice=document.getElementById(
  "retentionNotice"
 );

 const chat=document.getElementById("chat");

 function updateNotice(){

  if(!notice||!chat||chat.hidden)return;

  if(
   typeof me==="undefined"||
   typeof peer==="undefined"||
   !me||!peer
  )return;

  const self=me.id===peer.id;

  notice.textContent=self
   ?"🔖 پیام‌های ذخیره‌شده بدون حذف زمان‌بندی‌شده"
   :"🕒 پیام‌های معمولی پس از ۳۰ روز مشمول حذف خودکار می‌شوند. نسخه آزمایشی بدون رمزنگاری سرتاسری.";

 }

 if(chat){

  const observer=new MutationObserver(
   updateNotice
  );

  observer.observe(chat,{
   attributes:true,
   attributeFilter:["hidden"]
  });

  updateNotice();

 }

 /* VERSION LABELS */

 document.querySelectorAll(
  "#auth .notice,#drawer .notice"
 ).forEach(item=>{

  item.replaceChildren();

  item.append(
   document.createTextNode(
    "Champ Messenger • 0.4.0"
   ),
   document.createElement("br"),
   document.createTextNode(
    "Created by Yasi"
   )
  );

 });

 const aboutButton=document.getElementById(
  "about"
 );

 if(aboutButton){

  aboutButton.onclick=()=>{

   if(typeof drawerClose==="function"){
    drawerClose();
   }

   const menu=document.getElementById("drawer");

   const overlay=document.getElementById("overlay");

   if(menu)menu.hidden=true;

   if(overlay)overlay.hidden=true;

   if(typeof info==="function"){

    info(
     "Champ Messenger",
     "Version 0.4.0 Aurora\n\n"+
     "Created by Yasi 💙\n\n"+
     "نزدیک‌تر از همیشه\n\n"+
     "پیام‌های معمولی پس از ۳۰ روز "+
     "مشمول حذف خودکار می‌شوند.\n\n"+
     "پیام‌های ذخیره‌شده از این قانون "+
     "مستثنا هستند.\n\n"+
     "نسخه آزمایشی بدون رمزنگاری سرتاسری."
    );

   }

  };

 }

})();
