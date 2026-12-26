const $=s=>document.querySelector(s);
const money=n=>n.toLocaleString("en-US")+" د.ع";
const src=f=>!f?"":f.includes("/")?f:"https://commons.wikimedia.org/wiki/Special:FilePath/"+encodeURIComponent(f)+"?width=900";
const all=[...MENU,...OFFERS];
let cart={};
try{cart=JSON.parse(localStorage.getItem("faqma"))||{}}catch{}
Object.keys(cart).forEach(k=>{if(!all.some(i=>i.id===k))delete cart[k]});

const addBtn=i=>`<button class="btn add" data-add="${i.id}" aria-label="أضف ${i.name} إلى السلة">أضف</button>`;
function showMenu(cat){
 $("#dishes").innerHTML=MENU.filter(i=>i.cat===cat).map((i,n)=>`
 <article style="--n:${n}"><div class="pic" data-name="${i.name}">${i.img?`<img src="${src(i.img)}" alt="${i.name}" loading="lazy" onerror="this.remove()">`:""}</div>
 <div><h3>${i.name}</h3><p>${i.desc}</p><div class="row"><b>${money(i.price)}</b>${addBtn(i)}</div></div></article>`).join("");
 document.querySelectorAll("#tabs button").forEach(b=>b.setAttribute("aria-pressed",b.textContent===cat));
}
const cats=[...new Set(MENU.map(i=>i.cat))];
$("#tabs").innerHTML=cats.map(c=>`<button>${c}</button>`).join("");
$("#tabs").onclick=e=>e.target.matches("button")&&showMenu(e.target.textContent);
showMenu(cats[0]);
$("#offerList").innerHTML=OFFERS.map(i=>`<article><h3>${i.name}</h3><p>${i.desc}</p><div class="row"><b>${money(i.price)}</b>${addBtn(i)}</div></article>`).join("");

function render(){
 const rows=Object.entries(cart).map(([id,q])=>({...all.find(i=>i.id===id),q}));
 $("#count").textContent=rows.reduce((s,r)=>s+r.q,0);
 $("#total").textContent=money(rows.reduce((s,r)=>s+r.q*r.price,0));
 $("#lines").innerHTML=rows.map(r=>`<div class="line"><span>${r.name}<small>${money(r.price*r.q)}</small></span>
 <button data-add="${r.id}" aria-label="زيادة">+</button><b>${r.q}</b><button data-sub="${r.id}" aria-label="إنقاص">−</button></div>`).join("")||"<p>السلة فارغة. أضف أكلة من القائمة.</p>";
 try{localStorage.setItem("faqma",JSON.stringify(cart))}catch{}
 return rows;
}
let timer;
document.addEventListener("click",e=>{
 const a=e.target.dataset.add,s=e.target.dataset.sub;
 if(a){cart[a]=(cart[a]||0)+1;
  $("#toast").textContent="أضيف "+all.find(i=>i.id===a).name+" إلى السلة";
  $("#toast").classList.add("on");clearTimeout(timer);timer=setTimeout(()=>$("#toast").classList.remove("on"),1800)}
 if(s&&--cart[s]<1)delete cart[s];
 if(a||s)render();
});
$("#openCart").onclick=()=>$("#cart").showModal();
$("#closeCart").onclick=()=>$("#cart").close();
const wa=t=>`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(t)}`;
$("#order").onsubmit=e=>{
 e.preventDefault();
 const rows=render(),f=Object.fromEntries(new FormData(e.target));
 if(!rows.length){alert("أضف أكلة إلى السلة أولاً");return}
 if(f.type==="توصيل"&&!f.address.trim()){alert("اكتب عنوان التوصيل");return}
 const text=["طلب جديد من موقع الفقمة",...rows.map(r=>`${r.q} × ${r.name}: ${money(r.q*r.price)}`),
 "المجموع: "+$("#total").textContent,"الاسم: "+f.name,"الطريقة: "+f.type,f.address&&"العنوان: "+f.address,f.notes&&"ملاحظات: "+f.notes].filter(Boolean).join("\n");
 window.open(wa(text),"_blank");
};
document.querySelectorAll(".wa").forEach(a=>a.href=wa("مرحباً مطعم الفقمة"));
$("#heroImg").src=src(SITE.hero);
const t=h=>String(h%24).padStart(2,"0")+":00",{days,friday}=SITE.hours;
const now=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Baghdad"}));
const [o,c]=now.getDay()===5?friday:days,open=now.getHours()>=o&&now.getHours()<c;
$("#status").textContent=open?"مفتوح الآن":"مغلق الآن";$("#status").className=open?"open":"";
$("#info").innerHTML=`<h3>العنوان</h3><p>${SITE.address}</p><h3>ساعات العمل</h3>
<p>السبت إلى الخميس: ${t(days[0])} – ${t(days[1])}<br>الجمعة: ${t(friday[0])} – ${t(friday[1])}</p>
<h3>الهاتف</h3><p><a href="tel:${SITE.phone.replace(/\s/g,"")}" dir="ltr">${SITE.phone}</a></p>`;
$("#map").src="https://www.google.com/maps?hl=ar&output=embed&q="+encodeURIComponent(SITE.mapQuery);
$("#credits").innerHTML=[SITE.hero,...MENU.map(i=>i.img)].filter(f=>f&&!f.includes("/")).map(f=>`<li><a target="_blank" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f)}">${f}</a></li>`).join("");
render();
