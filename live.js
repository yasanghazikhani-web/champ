/* ======================================
   CHAMP MESSENGER V0.5.0
   LIVE STATUS SYSTEM
   CREATED BY YASI
   ====================================== */

(function(){

"use strict";

const get=id=>document.getElementById(id);

const style=document.createElement("style");

style.textContent=`

.champRead{
 color:#55c7ff!important;
 font-weight:bold;
}

.champOnline{
 color:#39d9a0!important;
}

.champTyping{
 color:#43b5ff!important;
 animation:champPulse 1.2s infinite;
}

@keyframes champPulse{
 0%,100%{opacity:1}
 50%{opacity:.55}
}

.champUnread{
 display:inline-flex;
 align-items:center;
 justify-content:center;
 min-width:23px;
 height:23px;
 padding:0 7px;
 border-radius:15px;
 background:#2797f5;
 color:white;
 font-size:12px;
 font-weight:bold;
 flex-shrink:0;
 margin-right:6px;
}

.champLiveBadge{
 font-size:11px;
 padding:5px 10px;
 border-radius:14px;
 background:#269aff20;
 color:#43b5ff;
}

.champReceiptButton{
 color:var(--blue);
}

.champPrivacy{
 color:var(--text);
}

.champOnlineDot{
 width:10px;
 height:10px;
 border-radius:50%;
 background:#33d89a;
 display:inline-block;
 margin-left:5px;
}

`;

document.head.appendChild(style);

let currentAccount=null;

let currentPeer=null;

let presenceEnabled=false;

let pending=false;

let lastRequest=0;

let lastTyping=0;

let lastTypedAt=0;

let lastHomeHeartbeat=0;

let lastInboxUpdate=0;

let updateTimer=null;

let typingStopTimer=null;

let pendingRetry=false;

const receipts=new Map();

const acknowledged=new Set();

function accountReady(){

 return (
  typeof me!=="undefined" &&
  me &&
  typeof db==="function"
 );

}

function activeChat(){

 return (
  accountReady() &&
  typeof peer!=="undefined" &&
  peer &&
  !get("chat").hidden &&
  peer.id!==me.id
 );

}

function isVisible(){

 return document.visibilityState==="visible";

}

function formatDate(value){

 if(!value)return "نامشخص";

 return new Date(value).toLocaleString(
  "fa-IR",{

   year:"numeric",
   month:"long",
   day:"numeric",
   hour:"2-digit",
   minute:"2-digit",
   second:"2-digit"

  }
 );

}

function formatTime(value){

 return new Date(value).toLocaleTimeString(
  "fa-IR",{

   hour:"2-digit",
   minute:"2-digit"

  }
 );

}

function lastSeenText(value,serverTime){

 if(!value)return null;

 const now=serverTime
  ?new Date(serverTime).getTime()
  :Date.now();

 const date=new Date(value);

 const difference=Math.max(
  0,now-date.getTime()
 );

 const minutes=Math.floor(
  difference/60000
 );

 if(minutes<2){
  return "آخرین بازدید لحظاتی پیش";
 }

 if(minutes<60){

  return "آخرین بازدید "+
   minutes.toLocaleString("fa-IR")+
   " دقیقه پیش";

 }

 const today=new Date(now);

 if(
  today.toDateString()===date.toDateString()
 ){

  return "آخرین بازدید امروز "+
   formatTime(value);

 }

 return "آخرین بازدید "+
  date.toLocaleDateString("fa-IR")+
  " "+formatTime(value);

}

function updatePeerStatus(result){

 if(!activeChat())return;

 const target=get("peerUsername");

 target.classList.remove(
  "champOnline",
  "champTyping"
 );

 if(result.typing){

  target.textContent="💬 در حال نوشتن...";

  target.classList.add("champTyping");

 }else if(result.online){

  target.textContent="● آنلاین";

  target.classList.add("champOnline");

 }else{

  target.textContent=
   lastSeenText(
    result.last_seen,
    result.server_time
   )||"@"+peer.username;

 }

}

function resetPeerStatus(){

 const target=get("peerUsername");

 if(!target)return;

 target.classList.remove(
  "champOnline",
  "champTyping"
 );

 if(typeof peer!=="undefined"&&peer){
  target.textContent="@"+peer.username;
 }

}

function visibleMessageIDs(){

 const ids=[];

 if(!activeChat()||!isVisible())return ids;

 const container=get("messages");

 if(!container)return ids;

 const bounds=container.getBoundingClientRect();

 const bubbles=container.querySelectorAll(
  ".bubble:not(.mine)"
 );

 for(const bubble of bubbles){

  const id=Number(
   bubble.id.replace("msg-","")
  );

  if(!id||acknowledged.has(id))continue;

  const rect=bubble.getBoundingClientRect();

  const visibleHeight=Math.min(
   rect.bottom,bounds.bottom
  )-Math.max(
   rect.top,bounds.top
  );

  if(
   visibleHeight>=Math.min(
    rect.height*.5,
    80
   )
  ){

   ids.push(id);

  }

  if(ids.length>=100)break;

 }

 return ids;

}

function sentMessageIDs(){

 if(!activeChat())return [];

 if(typeof messages==="undefined"){
  return [];
 }

 return messages

  .filter(item=>

   item.sender_id===me.id &&
   !receipts.has(item.id)

  )

  .slice(-100)

  .map(item=>item.id);

}

function applyTicks(){

 if(!activeChat())return;

 const bubbles=get("messages")
  .querySelectorAll(".bubble.mine");

 for(const bubble of bubbles){

  const id=Number(
   bubble.id.replace("msg-","")
  );

  const time=bubble.querySelector(
   ".time,.messageTime"
  );

  if(!time)continue;

  if(receipts.has(id)){

   if(
    !time.querySelector(".champRead")
   ){

    const base=time.textContent
     .replace(/[✓✔\s]+$/g,"");

    time.textContent=base+" ";

    const ticks=document.createElement("span");

    ticks.className="champRead";

    ticks.textContent="✓✓";

    ticks.title=
     "خوانده شده: "+
     formatDate(receipts.get(id));

    ticks.onclick=event=>{

     event.stopPropagation();

     if(typeof info==="function"){

      info(
       "اطلاعات پیام",
       "✓✓ خوانده شده\n\n"+
       formatDate(receipts.get(id))
      );

     }

    };

    time.appendChild(ticks);

   }

  }

 }

}

async function pulse(force=false){

 if(!accountReady()||!isVisible())return;

 if(pending){

  if(force)pendingRetry=true;

  return;

 }

 const chatting=!!activeChat();

 if(
  !chatting &&
  !presenceEnabled
 )return;

 const now=Date.now();

 if(!force){

  if(chatting&&now-lastRequest<6000){
   return;
  }

  if(
   !chatting&&
   now-lastHomeHeartbeat<30000
  ){
   return;
  }

 }

 const accountId=me.id;

 const peerId=chatting?peer.id:null;

 const readIDs=chatting
  ?visibleMessageIDs():[];

 const checkIDs=chatting
  ?sentMessageIDs():[];

 const typing=!!(

  chatting&&

  presenceEnabled&&

  get("message").value.trim()&&

  now-lastTypedAt<5000

 );

 pending=true;

 lastRequest=now;

 if(!chatting)lastHomeHeartbeat=now;

 try{

  const result=await db(
   "rpc/champ_live",
   {
    method:"POST",

    body:{

     p_peer:peerId,

     p_typing:typing,

     p_read_ids:readIDs,

     p_check_ids:checkIDs

    }
   }
  );

  if(
   !accountReady()||
   me.id!==accountId
  )return;

  if(!result)return;

  presenceEnabled=!!result.visible;

  refreshPrivacyLabel();

  if(
   chatting&&
   activeChat()&&
   peer.id===peerId
  ){

   for(const id of readIDs){
    acknowledged.add(id);
   }

   for(const receipt of result.receipts||[]){

    receipts.set(
     Number(receipt.id),
     receipt.read_at
    );

   }

   updatePeerStatus(result);

   applyTicks();

  }

 }catch(error){

  console.warn("Champ live sync failed");

  if(
   activeChat()&&
   peer.id===peerId
  ){

   resetPeerStatus();

  }

 }finally{

  pending=false;

  if(pendingRetry){

   pendingRetry=false;

   setTimeout(()=>pulse(true),500);

  }

 }

}

/* PRIVACY SETTINGS */

const privacy=document.createElement("button");

privacy.className="drawerItem champPrivacy";

privacy.id="champPrivacy";

const menu=get("drawer");

const aboutButton=get("about");

if(menu&&aboutButton){

 menu.insertBefore(
  privacy,
  aboutButton
 );

}

function refreshPrivacyLabel(){

 privacy.textContent=presenceEnabled

  ?"🟢　نمایش وضعیت فعالیت: روشن"

  :"⚪　نمایش وضعیت فعالیت: خاموش";

}

refreshPrivacyLabel();

async function loadPrivacy(){

 if(!accountReady())return;

 const id=me.id;

 try{

  const result=await db(
   "rpc/champ_presence_setting",
   {
    method:"POST",
    body:{p_visible:null}
   }
  );

  if(accountReady()&&me.id===id){

   presenceEnabled=!!result;

   refreshPrivacyLabel();

   pulse(true);

  }

 }catch(error){

  console.warn("Privacy settings unavailable");

 }

}

privacy.onclick=async()=>{

 if(!accountReady())return;

 const newValue=!presenceEnabled;

 const question=newValue

  ?"وضعیت آنلاین، آخرین بازدید و در حال نوشتن برای طرف‌های گفتگو که آن‌ها هم این گزینه را فعال کرده‌اند نمایش داده شود؟"

  :"نمایش وضعیت آنلاین، آخرین بازدید و در حال نوشتن خاموش شود؟";

 if(!confirm(question))return;

 privacy.disabled=true;

 try{

  presenceEnabled=await db(
   "rpc/champ_presence_setting",
   {

    method:"POST",

    body:{
     p_visible:newValue
    }

   }
  );

  refreshPrivacyLabel();

  resetPeerStatus();

  if(typeof toast==="function"){

   toast(
    presenceEnabled
     ?"نمایش وضعیت فعال شد."
     :"نمایش وضعیت غیرفعال شد."
   );

  }

  pulse(true);

 }catch(error){

  alert(
   error.message||
   "خطا در ذخیره تنظیمات"
  );

 }finally{

  privacy.disabled=false;

 }

};

/* TYPING */

const composer=get("message");

if(composer){

 composer.addEventListener("input",()=>{

  if(!activeChat()||!presenceEnabled)return;

  const now=Date.now();

  lastTypedAt=now;

  clearTimeout(typingStopTimer);

  if(
   now-lastTyping>5500 ||
   !composer.value.trim()
  ){

   lastTyping=now;

   pulse(true);

  }

  typingStopTimer=setTimeout(()=>{

   lastTypedAt=0;

   pulse(true);

  },5200);

 });

}

get("send")?.addEventListener("click",()=>{

 lastTypedAt=0;

 clearTimeout(typingStopTimer);

 setTimeout(()=>pulse(true),600);

});

/* MESSAGE INFORMATION */

const receiptButton=document.createElement("button");

receiptButton.className=
 "option champReceiptButton";

receiptButton.textContent=
 "🕒　اطلاعات و زمان خوانده شدن";

const actions=get("actions");

const closeButton=get("closeActions");

if(actions&&closeButton){

 actions.insertBefore(
  receiptButton,
  closeButton
 );

 const dialogObserver=new MutationObserver(()=>{

  if(!actions.open)return;

  receiptButton.hidden=!(

   accountReady()&&

   typeof selected!=="undefined"&&

   selected&&

   selected.sender_id===me.id&&

   activeChat()

  );

 });

 dialogObserver.observe(actions,{

  attributes:true,

  attributeFilter:["open"]

 });

}

receiptButton.onclick=async()=>{

 if(
  typeof selected==="undefined"||
  !selected||
  !activeChat()
 )return;

 const item=selected;

 const uid=me.id;

 const pid=peer.id;

 actions.close();

 try{

  const rows=await db(

   "cham_messages"+

   "?select=id,created_at,read_at"+

   "&id=eq."+item.id+

   "&sender_id=eq."+uid+

   "&receiver_id=eq."+pid+

   "&limit=1"

  );

  if(
   !activeChat()||
   me.id!==uid||
   peer.id!==pid
  )return;

  if(!rows?.length){

   toast("پیام پیدا نشد.");

   return;

  }

  const result=rows[0];

  if(result.read_at){

   receipts.set(item.id,result.read_at);

   applyTicks();

  }

  const text=

   "✓ ارسال شده\n"+

   formatDate(result.created_at)+

   "\n\n"+

   (

    result.read_at

     ?"✓✓ خوانده شده\n"+
      formatDate(result.read_at)

     :"هنوز خوانده نشده"

   );

  info("اطلاعات پیام",text);

 }catch(error){

  if(typeof report==="function"){
   report(error);
  }

 }

};

/* LIVE INBOX */

async function liveInbox(){

 if(
  !accountReady()||
  get("home").hidden||
  typeof peopleMode==="undefined"||
  peopleMode||
  !isVisible()
 )return;

 const id=me.id;

 const started=Date.now();

 lastInboxUpdate=started;

 try{

  const rows=await db(
   "rpc/champ_inbox_live",
   {
    method:"POST",
    body:{}
   }
  );

  if(
   !accountReady()||
   me.id!==id||
   peopleMode||
   get("home").hidden||
   !Array.isArray(rows)
  )return;

  const container=get("contacts");

  const buttons=Array.from(
   container.querySelectorAll(".contact")
  );

  const others=rows.filter(
   item=>item.peer_id!==me.id
  );

  let total=0;

  /*
   Match by actual username.
   Do not assume dialogue order.
  */

  for(const button of buttons){

   button.querySelectorAll(
    ".champUnread"
   ).forEach(item=>item.remove());

  }

  if(
   typeof contact!=="function"&&
   typeof createContact!=="function"
  )return;

  const makeContact=
   typeof contact==="function"
    ?contact:createContact;

  const fragment=document.createDocumentFragment();

  const savedItem=rows.find(
   item=>item.peer_id===me.id
  );

  fragment.append(
   makeContact(me,savedItem)
  );

  for(const item of others){

   const person={

    id:item.peer_id,

    username:item.username,

    display_name:item.display_name,

    is_verified:item.is_verified,

    is_founder:item.is_founder

   };

   const button=makeContact(person,item);

   const unread=Number(item.unread_count||0);

   total+=unread;

   if(unread>0){

    const badge=document.createElement("span");

    badge.className="champUnread";

    badge.textContent=unread>99

     ?"۹۹+"

     :unread.toLocaleString("fa-IR");

    button.appendChild(badge);

   }

   if(item.sent_by_me){

    const preview=button.querySelector(
     ".preview"
    );

    if(preview){

     const ticks=item.last_read_at
      ?"✓✓ ":"✓ ";

     preview.textContent=
      ticks+(item.last_message||"");

    }

   }

   fragment.appendChild(button);

  }

  if(!others.length){

   const empty=document.createElement("div");

   empty.className="empty";

   empty.textContent=
   "هنوز گفتگویی ندارید. برای شروع روی مداد بزنید.";

   fragment.appendChild(empty);

  }

  container.replaceChildren(fragment);

  const tab=get("allTab");

  if(tab){

   tab.textContent=total>0

    ?"گفتگوها ("+
     total.toLocaleString("fa-IR")+")"

    :"گفتگوها";

  }

  document.title=total>0

   ?"("+total+") Champ"

   :"Champ Messenger";

 }catch(error){

  console.warn("Live inbox unavailable");

 }

}

/* AUTOMATIC UPDATES */

function accountCheck(){

 if(!accountReady()){

  currentAccount=null;

  currentPeer=null;

  presenceEnabled=false;

  receipts.clear();

  acknowledged.clear();

  refreshPrivacyLabel();

  document.title="Champ Messenger";

  return;

 }

 if(currentAccount!==me.id){

  currentAccount=me.id;

  currentPeer=null;

  receipts.clear();

  acknowledged.clear();

  presenceEnabled=false;

  refreshPrivacyLabel();

  loadPrivacy();

  setTimeout(liveInbox,1000);

 }

 const nextPeer=activeChat()
  ?peer.id:null;

 if(currentPeer!==nextPeer){

  currentPeer=nextPeer;

  lastTypedAt=0;

  lastTyping=0;

  lastRequest=0;

  receipts.clear();

  acknowledged.clear();

  clearTimeout(typingStopTimer);

  resetPeerStatus();

  if(nextPeer){

   setTimeout(()=>pulse(true),500);

  }else{

   setTimeout(liveInbox,700);

   if(presenceEnabled){
    pulse(true);
   }

  }

 }

}

const messageArea=get("messages");

if(messageArea){

 const observer=new MutationObserver(()=>{

  if(!activeChat())return;

  clearTimeout(updateTimer);

  updateTimer=setTimeout(()=>{

   applyTicks();

   if(visibleMessageIDs().length){
    pulse(true);
   }

  },400);

 });

 observer.observe(messageArea,{
  childList:true
 });

 let scrollingTimer=null;

 messageArea.addEventListener(
  "scroll",
  ()=>{

   clearTimeout(scrollingTimer);

   scrollingTimer=setTimeout(()=>{

    if(visibleMessageIDs().length){
     pulse(true);
    }

   },650);

  },
  {passive:true}
 );

}

document.addEventListener(
 "visibilitychange",
 ()=>{

  if(isVisible()){

   accountCheck();

   pulse(true);

   setTimeout(liveInbox,700);

  }else{

   lastTypedAt=0;

  }

 }
);

get("refresh")?.addEventListener(
 "click",
 ()=>setTimeout(liveInbox,800)
);

get("refreshChat")?.addEventListener(
 "click",
 ()=>setTimeout(()=>pulse(true),700)
);

get("allTab")?.addEventListener(
 "click",
 ()=>setTimeout(liveInbox,900)
);

get("back")?.addEventListener(
 "click",
 ()=>setTimeout(liveInbox,900)
);

setInterval(()=>{

 if(!isVisible())return;

 accountCheck();

 if(!accountReady())return;

 if(activeChat()){

  pulse();

  applyTicks();

 }else if(!get("home").hidden){

  if(presenceEnabled){

   pulse();

  }

  if(
   !peopleMode&&
   Date.now()-lastInboxUpdate>30000
  ){

   liveInbox();

  }

 }

},2000);

/* VERSION */

document.querySelectorAll(
 "#auth .notice,#drawer .notice"
).forEach(item=>{

 item.replaceChildren();

 item.append(

  document.createTextNode(
   "Champ Messenger • 0.5.0"
  ),

  document.createElement("br"),

  document.createTextNode(
   "Created by Yasi"
  )

 );

});

const about=get("about");

if(about){

 about.onclick=()=>{

  get("drawer").hidden=true;

  get("overlay").hidden=true;

  if(typeof info==="function"){

   info(

    "Champ Messenger",

    "Version 0.5.0 Aurora\n\n"+

    "Created by Yasi 💙\n\n"+

    "نزدیک‌تر از همیشه\n\n"+

    "✓ پیام ثبت شده\n"+

    "✓✓ پیام خوانده شده\n\n"+

    "پیام‌های معمولی پس از ۳۰ روز "+
    "مشمول حذف خودکار هستند.\n\n"+

    "پیام‌های ذخیره‌شده بدون انقضای خودکار.\n\n"+

    "نسخه آزمایشی بدون رمزنگاری سرتاسری."

   );

  }

 };

}

accountCheck();

})();
