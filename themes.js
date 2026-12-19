/* =====================================
   CHAMP MESSENGER
   THEME ENGINE 0.7.0
   CREATED BY YASI
   ===================================== */

(function(){

"use strict";

const el=id=>document.getElementById(id);

const themes=[

 {
  id:"classic",
  title:"Champ Classic",
  icon:"💙",
  bg:"#0e1621",
  panel:"#17212b",
  card:"#212f3d",
  text:"#f5f8ff",
  muted:"#9bb0c4",
  mine:"#28567a",
  other:"#182533",
  blue:"#53b3ff",
  sky:"#0c1725",
  horizon:"#172b40",
  art:"classic"
 },

 {
  id:"galaxy",
  title:"Midnight Galaxy",
  icon:"🌌",
  bg:"#0a0b19",
  panel:"#17182e",
  card:"#252540",
  text:"#f8f5ff",
  muted:"#b4afcf",
  mine:"#51409b",
  other:"#242540",
  blue:"#ac9cff",
  sky:"#070a20",
  horizon:"#40256a",
  art:"galaxy"
 },

 {
  id:"ocean",
  title:"Deep Ocean",
  icon:"🌊",
  bg:"#071b27",
  panel:"#0b2b3b",
  card:"#133c4e",
  text:"#edffff",
  muted:"#9fc9d8",
  mine:"#006b83",
  other:"#11394b",
  blue:"#49e0e8",
  sky:"#07384e",
  horizon:"#051929",
  art:"ocean"
 },

 {
  id:"forest",
  title:"Emerald Forest",
  icon:"🌲",
  bg:"#081d19",
  panel:"#102e26",
  card:"#194037",
  text:"#effff7",
  muted:"#a8c8b9",
  mine:"#146447",
  other:"#1a3b31",
  blue:"#5ee6ad",
  sky:"#154b48",
  horizon:"#071e1b",
  art:"forest"
 },

 {
  id:"sunset",
  title:"Sunset",
  icon:"🌅",
  bg:"#241729",
  panel:"#352139",
  card:"#482d49",
  text:"#fff6fa",
  muted:"#d7b4ce",
  mine:"#944060",
  other:"#432d48",
  blue:"#ffab8b",
  sky:"#422452",
  horizon:"#d87264",
  art:"sunset"
 },

 {
  id:"amoled",
  title:"AMOLED Black",
  icon:"🖤",
  bg:"#000000",
  panel:"#090909",
  card:"#181818",
  text:"#ffffff",
  muted:"#a1a1a1",
  mine:"#143f70",
  other:"#171717",
  blue:"#54aaff",
  sky:"#000000",
  horizon:"#000000",
  art:"black"
 },

 {
  id:"sakura",
  title:"Sakura",
  icon:"🌸",
  bg:"#fff2f7",
  panel:"#fffafd",
  card:"#f5e2ec",
  text:"#492b41",
  muted:"#795b70",
  mine:"#f6c9df",
  other:"#fffafd",
  blue:"#a62970",
  sky:"#fff4fa",
  horizon:"#f0c8de",
  art:"sakura"
 },

 {
  id:"arctic",
  title:"Arctic",
  icon:"❄️",
  bg:"#eef6fc",
  panel:"#ffffff",
  card:"#deedf8",
  text:"#16334a",
  muted:"#527087",
  mine:"#c4e5ff",
  other:"#ffffff",
  blue:"#1269ae",
  sky:"#9fc8e1",
  horizon:"#edf7ff",
  art:"arctic"
 },

 {
  id:"saturn",
  title:"Saturn",
  icon:"🪐",
  bg:"#10101d",
  panel:"#19192c",
  card:"#28273e",
  text:"#f6f4ff",
  muted:"#b0accb",
  mine:"#594a8c",
  other:"#282741",
  blue:"#c2a8ff",
  sky:"#0b0c22",
  horizon:"#261a47",
  art:"saturn"
 },

 {
  id:"gold",
  title:"Royal Gold",
  icon:"👑",
  bg:"#110f0c",
  panel:"#201c15",
  card:"#30291f",
  text:"#fff5dd",
  muted:"#c5b18d",
  mine:"#6c4c1d",
  other:"#30291e",
  blue:"#ffd06d",
  sky:"#100e0b",
  horizon:"#241c10",
  art:"gold"
 }

];

let currentTheme="classic";

const style=document.createElement("style");

style.textContent=`

#champThemeDialog{
 width:min(94%,500px);
 border-radius:26px;
 padding:20px;
 background:var(--panel);
 color:var(--text);
 max-height:88dvh;
 overflow:auto;
}

.champThemeGrid{
 display:grid;
 grid-template-columns:
 repeat(2,minmax(0,1fr));
 gap:13px;
 margin:20px 0;
}

.champThemeButton{
 padding:7px;
 border:2px solid transparent;
 border-radius:20px;
 background:var(--card);
 color:var(--text);
 overflow:hidden;
}

.champThemeButton.chosen{
 border-color:var(--blue);
}

.champThemePreview{
 height:130px;
 border-radius:15px;
 display:flex;
 flex-direction:column;
 justify-content:center;
 gap:12px;
 padding:11px;
 background-position:center;
 background-size:cover;
}

.champSampleBubble{
 border-radius:13px;
 height:22px;
 width:69%;
 box-shadow:0 2px 8px #0002;
}

.champSampleBubble:nth-child(2){
 align-self:flex-end;
 width:80%;
}

.champThemeTitle{
 padding:12px 2px 7px;
 font-size:12px;
 font-weight:bold;
}

#messages{
 background-repeat:no-repeat;
 background-position:center;
 background-size:cover;
}

body.champ-custom .bubble{
 box-shadow:0 2px 7px #00000015;
}

body.champ-custom .send,
body.champ-custom .fab{
 background:var(--champ-action);
}

body.champ-custom .primary{
 background:var(--champ-action);
}

body.champ-custom .drawerTop{
 background:var(--champ-action);
}

body.champ-custom .tabs .active{
 background:var(--champ-action);
}

`;

document.head.appendChild(style);

function artwork(theme){

 let seed=1567;

 function random(){

  seed=(seed*16807)%2147483647;

  return seed/2147483647;

 }

 let art="";

 function circle(x,y,r,color,opacity=1){

  return `
   <circle
    cx="${x}"
    cy="${y}"
    r="${r}"
    fill="${color}"
    opacity="${opacity}"
   />
  `;

 }

 function stars(count){

  let result="";

  for(let i=0;i<count;i++){

   result+=circle(
    Math.round(random()*1080),
    Math.round(random()*1920),
    1+random()*3,
    "#ffffff",
    .15+random()*.55
   );

  }

  return result;

 }

 function mountains(
  base,
  amplitude,
  color,
  opacity
 ){

  let points="0,1920 ";

  for(let x=0;x<=1200;x+=100){

   const y=base-random()*amplitude;

   points+=`${x},${Math.round(y)} `;

  }

  points+="1080,1920";

  return `
   <polygon
    points="${points}"
    fill="${color}"
    opacity="${opacity}"
   />
  `;

 }

 if(theme.art==="classic"){

  for(let y=0;y<2000;y+=105){

   for(let x=0;x<1200;x+=105){

    art+=`
     <path
      d="M${x+20} ${y+20}
      q35 -30 55 5
      q10 35 -30 36
      l-15 13 3 -16
      q-25 -8 -13 -38"
      stroke="#7aa9d4"
      stroke-width="2"
      opacity=".08"
      fill="none"
     />
    `;

   }

  }

 }

 if(theme.art==="galaxy"){

  art+=`
   <ellipse
    cx="520" cy="750"
    rx="380" ry="850"
    transform="rotate(38 520 750)"
    fill="url(#galaxyGlow)"
   />
  `;

  art+=stars(330);

  art+=mountains(
   1810,250,"#100e28",.85
  );

 }

 if(theme.art==="ocean"){

  for(let i=0;i<15;i++){

   const y=430+i*110;

   art+=`
    <path
     d="M-50 ${y}
     Q200 ${y-100} 500 ${y}
     T1150 ${y}
     L1150 2000 L-50 2000Z"
     fill="${i%2?"#005778":"#168ba0"}"
     opacity=".14"
    />
   `;

  }

  for(let i=0;i<75;i++){

   const x=random()*1080;
   const y=random()*1920;
   const r=random()*15+2;

   art+=`
    <circle cx="${x}" cy="${y}"
     r="${r}"
     fill="none"
     stroke="#89edff"
     stroke-width="2"
     opacity=".13"
    />
   `;

  }

 }

 if(theme.art==="forest"){

  art+=circle(
   760,350,180,"#d1ffdf",.13
  );

  art+=mountains(
   1300,550,"#236454",.50
  );

  art+=mountains(
   1540,500,"#103c32",.90
  );

  for(let i=0;i<65;i++){

   const x=random()*1080;
   const y=1400+random()*500;
   const h=110+random()*350;

   art+=`
    <path
     d="M${x} ${y-h}
     L${x-55} ${y}
     L${x+55} ${y} Z"
     fill="#061f1b"
     opacity=".55"
    />
   `;

  }

 }

 if(theme.art==="sunset"){

  art+=circle(
   700,700,260,"#ffbe93",.14
  );

  art+=circle(
   700,700,180,"#ffd3a2",.65
  );

  art+=mountains(
   1200,350,"#713758",.55
  );

  art+=mountains(
   1500,440,"#492848",.85
  );

  art+=mountains(
   1800,360,"#291a31",.95
  );

 }

 if(theme.art==="sakura"){

  art+=`
   <path
    d="M1100 20
    Q680 120 520 740
    M850 200 Q600 180 250 420
    M720 360 Q800 560 1040 690"
    fill="none"
    stroke="#976578"
    stroke-width="17"
    opacity=".5"
   />
  `;

  for(let i=0;i<110;i++){

   const x=random()*1080;

   const y=random()*1920;

   const size=6+random()*16;

   art+=`
    <ellipse
     cx="${x}"
     cy="${y}"
     rx="${size}"
     ry="${size/2}"
     transform="rotate(
      ${random()*180} ${x} ${y}
     )"
     fill="#ed8fbd"
     opacity=".35"
    />
   `;

  }

 }

 if(theme.art==="arctic"){

  art+=circle(
   270,350,150,"#ffffff",.6
  );

  art+=mountains(
   1250,630,"#dcebf5",.8
  );

  art+=mountains(
   1440,520,"#b7d1e6",.8
  );

  art+=mountains(
   1700,450,"#e8f6ff",1
  );

  art+=stars(170);

 }

 if(theme.art==="saturn"){

  art+=stars(230);

  art+=`
   <g transform="rotate(-23 560 600)">

    <circle
     cx="560"
     cy="600"
     r="220"
     fill="url(#planet)"
    />

    <ellipse
     cx="560"
     cy="600"
     rx="390"
     ry="90"
     fill="none"
     stroke="#c9a6ff"
     stroke-width="23"
     opacity=".45"
    />

    <ellipse
     cx="560"
     cy="600"
     rx="430"
     ry="110"
     fill="none"
     stroke="#dbc9ff"
     stroke-width="5"
     opacity=".6"
    />

   </g>
  `;

 }

 if(theme.art==="gold"){

  for(let i=0;i<22;i++){

   art+=`
    <circle
     cx="540"
     cy="960"
     r="${90+i*75}"
     fill="none"
     stroke="#e5b857"
     stroke-width="2"
     opacity=".09"
    />
   `;

  }

  for(let i=0;i<90;i++){

   art+=circle(
    random()*1080,
    random()*1920,
    1+random()*3,
    "#ffd66f",
    .3
   );

  }

 }

 const svg=`
 <svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 1080 1920"
  preserveAspectRatio="xMidYMid slice"
 >

  <defs>

   <linearGradient
    id="sky"
    x1="0%" y1="0%"
    x2="0%" y2="100%"
   >

    <stop
     offset="0%"
     stop-color="${theme.sky}"
    />

    <stop
     offset="100%"
     stop-color="${theme.horizon}"
    />

   </linearGradient>

   <radialGradient id="galaxyGlow">

    <stop
     offset="0%"
     stop-color="#9961ff"
     stop-opacity=".45"
    />

    <stop
     offset="100%"
     stop-color="#6730ef"
     stop-opacity="0"
    />

   </radialGradient>

   <linearGradient id="planet">

    <stop
     offset="0%"
     stop-color="#a690df"
    />

    <stop
     offset="100%"
     stop-color="#33205d"
    />

   </linearGradient>

  </defs>

  <rect
   width="1080"
   height="1920"
   fill="url(#sky)"
  />

  ${art}

 </svg>
 `;

 return 'url("data:image/svg+xml,'+
  encodeURIComponent(svg)+'")';

}

const backgrounds=new Map();

function background(theme){

 if(!backgrounds.has(theme.id)){

  backgrounds.set(
   theme.id,
   artwork(theme)
  );

 }

 return backgrounds.get(theme.id);

}

function applyTheme(id){

 const theme=themes.find(
  item=>item.id===id
 )||themes[0];

 currentTheme=theme.id;

 document.body.classList.remove(
  "light"
 );

 document.body.classList.add(
  "champ-custom"
 );

 const vars={

  "--bg":theme.bg,

  "--panel":theme.panel,

  "--card":theme.card,

  "--text":theme.text,

  "--muted":theme.muted,

  "--mine":theme.mine,

  "--other":theme.other,

  "--blue":theme.blue,

  "--border":theme.card,

  "--chat":theme.sky,

  "--champ-action":
   theme.id==="sakura"
    ?"#ad467b"
    :theme.id==="arctic"
     ?"#176ab3"
     :theme.id==="gold"
      ?"#825c21"
      :theme.id==="forest"
       ?"#147854"
       :theme.id==="sunset"
        ?"#a44167"
        :theme.id==="galaxy"||
         theme.id==="saturn"
         ?"#6852ce"
         :"#217de6"

 };

 for(const [name,value] of Object.entries(vars)){

  document.body.style.setProperty(
   name,value
  );

 }

 const messages=el("messages");

 if(messages){

  messages.style.backgroundImage=
   background(theme);

  messages.style.backgroundSize="cover";

  messages.style.backgroundPosition="center";

  messages.style.backgroundRepeat="no-repeat";

 }

 const meta=document.querySelector(
  'meta[name="theme-color"]'
 );

 if(meta){
  meta.content=theme.panel;
 }

 try{

  localStorage.setItem(
   "champ_selected_theme",
   theme.id
  );

 }catch{}

}

const dialog=document.createElement("dialog");

dialog.id="champThemeDialog";

const heading=document.createElement("h3");

heading.textContent="🎨 انتخاب تم Champ";

const description=document.createElement("div");

description.className="notice";

description.textContent=
 "تم و پس‌زمینه موردعلاقه‌ات رو انتخاب کن.";

const grid=document.createElement("div");

grid.className="champThemeGrid";

const close=document.createElement("button");

close.className="primary";

close.textContent="بستن";

close.onclick=()=>dialog.close();

dialog.append(
 heading,
 description,
 grid,
 close
);

document.body.appendChild(dialog);

function openThemes(){

 grid.replaceChildren();

 for(const theme of themes){

  const button=document.createElement("button");

  button.className=
   "champThemeButton"+
   (theme.id===currentTheme
    ?" chosen":"");

  const preview=document.createElement("div");

  preview.className="champThemePreview";

  preview.style.backgroundImage=
   background(theme);

  const first=document.createElement("div");

  first.className="champSampleBubble";

  first.style.background=theme.mine;

  const second=document.createElement("div");

  second.className="champSampleBubble";

  second.style.background=theme.other;

  const third=document.createElement("div");

  third.className="champSampleBubble";

  third.style.background=theme.mine;

  preview.append(first,second,third);

  const title=document.createElement("div");

  title.className="champThemeTitle";

  title.textContent=
   theme.icon+" "+theme.title+
   (theme.id===currentTheme?" ✓":"");

  button.append(preview,title);

  button.onclick=()=>{

   applyTheme(theme.id);

   dialog.close();

   if(typeof toast==="function"){

    toast("تم "+theme.title+" فعال شد.");

   }

  };

  grid.appendChild(button);

 }

 if(!dialog.open){

  dialog.showModal();

 }

}

const themeButton=el("theme");

if(themeButton){

 themeButton.textContent=
 "🎨　تم‌ها و پس‌زمینه‌ها";

 themeButton.onclick=()=>{

  const menu=el("drawer");

  const overlay=el("overlay");

  if(menu)menu.hidden=true;

  if(overlay)overlay.hidden=true;

  openThemes();

 };

}

let saved="classic";

try{

 saved=localStorage.getItem(
  "champ_selected_theme"
 )||"classic";

}catch{}

applyTheme(saved);

/* USERNAME FORM */

const username=el("username");

if(username){

 username.minLength=6;

 username.maxLength=15;

 username.placeholder="Username — 6 تا 15";

}

const profileNotice=document.querySelector(
 "#profile .notice"
);

if(profileNotice){

 profileNotice.textContent=
 "آیدی باید بین ۶ تا ۱۵ حرف انگلیسی، عدد یا زیرخط باشد.";

}

const saveProfile=el("saveProfile");

if(saveProfile&&username){

 saveProfile.addEventListener(
  "click",
  function(event){

   const value=username.value
    .trim()
    .replace(/^@/,"")
    .toLowerCase();

   if(!/^[a-z0-9_]{6,15}$/.test(value)){

    event.preventDefault();

    event.stopImmediatePropagation();

    const message=el("profileMessage");

    if(message){

     message.textContent=
     "نام کاربری باید بین ۶ تا ۱۵ کاراکتر باشد.";

    }

   }

  },
  true
 );

}

})();
