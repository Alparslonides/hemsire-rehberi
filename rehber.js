'use strict';
const $=id=>document.getElementById(id);
const icons={
 hospital:'M6 21V3h12v18M6 8H2v13h20V8h-4M10 7h4m-2-2v4m-2 12v-5h4v5M9 12h1m4 0h1',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 history:'M3 11a9 9 0 1 1 2.7 7.4M3 4v7h6m3-4v5l3 2',
 mark:'M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4-7 4Z',
 book:'M12 5c-3-2-7-2-10-1v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1v15',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5',
 scale:'M4 19V9m6 10V5m6 14v-7m5 7H2',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v5m0-9v.4',
 sort:'M3 6h18M3 12h13M3 18h8',close:'M6 6l12 12M6 18 18 6',
 copy:'M9 9h12v12H9zM15 6V3H3v12h3',
 download:'M4 16v5h16v-5M12 3v12m-5-5 5 5 5-5',
 up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',check:'M4 12l5 5L20 6'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const degreeUrls={
 '2026/3':'https://dokuman.osym.gov.tr/web/2026/12/tablo-3-9q439x-29124654.pdf',
 '2025/5':'https://dokuman.osym.gov.tr/pdfdokuman/2025/KPSS/TERCIH5/minmax_lisanssb5d14052025.pdf',
 '2025/4':'https://dokuman.osym.gov.tr/pdfdokuman/2025/KPSS/TERCIH4/minmaxlisans_sb4d14052025.pdf',
 '2024/5':'https://dokuman.osym.gov.tr/pdfdokuman/2024/KPSS/TERCIH5/minmax_lisansdt04032024.pdf',
 '2023/5':'https://dokuman.osym.gov.tr/pdfdokuman/2023/KPSS/TERCIH5/minmaxlisans11042023.pdf'
};
const degreeGuides={
 '2025/5':'https://dokuman.osym.gov.tr/pdfdokuman/2025/KPSS/TERCIH5/tablo3_sbpd29092025.pdf',
 '2025/4':'https://dokuman.osym.gov.tr/pdfdokuman/2025/KPSS/TERCIH4/tablo3_sb4d02052025.pdf',
 '2024/5':'https://dokuman.osym.gov.tr/pdfdokuman/2024/KPSS/TERCIH5/tablo3_ssd21022024.pdf',
 '2023/5':'https://dokuman.osym.gov.tr/pdfdokuman/2023/KPSS/TERCIH5/tablo3_28032023.pdf'
};
const clean=v=>v.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim();
const fmt=v=>v.toLocaleString('tr-TR');
const num=v=>Math.round(Number(v.replace(',','.'))*100000);
const sum=arr=>arr.reduce((t,r)=>t+r.n,0);
const cities=arr=>Array.from(new Set(arr.map(r=>r.city))).sort((a,b)=>a.localeCompare(b,'tr'));
const link=(href,label)=>'<a rel="noopener noreferrer" target="_blank" href="'+href+'">'+label+'</a>';
const pdf=(p,n)=>link(urls[p]+'#page='+n,'ÖSYM · s. '+n);
const levels={
 lisans:{label:'Lisans',score:'P3',table:3,key:'hemsire-rehberi-2026-3-v1',data:'VERI'},
 onlisans:{label:'Ön lisans',score:'P93',table:2,key:'tercih-defteri-2026-3-onlisans',data:'ONLISANS'},
 ortaogretim:{label:'Ortaöğretim',score:'P94',table:1,key:'tercih-defteri-2026-3-ortaogretim',data:'ORTAOGRETIM'}
};
const optionList=entries=>entries.map(([value,label])=>new Option(label,value));
const alpha=(a,b)=>a[1].localeCompare(b[1],'tr');
const periods=Object.keys(degreeGuides);
const pending=new Map();
let level,education,urls,guides,jobs,quals,engineering,allPast,allRows,places,storeKey;
let rows,past,totals,largest,titles,role,branch,caption;
let list=[],local=true;
let view='all',page=1,points=null,timer,lastFocus,revision=0;
const state={all:{},past:{},city:{},list:{}};
function readList(){
 local=true;list=[];
 try{
  const raw=JSON.parse(localStorage.getItem(storeKey)||'[]');
  if(Array.isArray(raw))list=[...new Set(raw.filter(c=>places.has(c)))].slice(0,30);
 }catch{local=false}
}
function activateLevel(id){
 level=id;
 education=levels[id];storeKey=education.key;
 const data=window[education.data];
 jobs=data.jobs;quals=data.quals;
 engineering=Object.keys(quals).filter(q=>quals[q][0]==='muhendis');
 urls=degreeUrls;guides=degreeGuides;
 if(data.sources){
  urls={'2026/3':data.table};guides={};
  for(const per of periods){urls[per]=data.sources[per].scores;guides[per]=data.sources[per].guide}
 }
 buildRows(data);
 const first=id==='lisans'?[['hemsire',jobs.hemsire]]:[];
 const rest=Object.entries(jobs).filter(([job])=>id!=='lisans'||job!=='hemsire').sort(alpha);
 $('job').replaceChildren(...optionList([...first,['tum','Tüm unvanlar'],...rest]));
 $('branch').replaceChildren(new Option('Tüm branşlar',''),...optionList(engineering.map(q=>[q,q+' · '+quals[q][2]])));
 $('score').value='';points=null;
 $('score').placeholder=education.score+' puanım';
 $('score').setAttribute('aria-label','KPSS'+education.score+' puanım, isteğe bağlı');
 for(const button of document.querySelectorAll('[data-level]'))button.setAttribute('aria-pressed',String(id===button.dataset.level));
 readList();
}
function readRoute(){
 const parts=location.hash.slice(1).split('/');
 const id=Object.hasOwn(levels,parts[0])?parts.shift():'lisans';
 return {id,job:parts[0],code:parts[1]};
}
function updateRoute(){
 const parts=level==='lisans'?[]:[level];
 if(role!==(level==='lisans'?'hemsire':'tum'))parts.push(role);
 if(branch)parts.push(branch);
 const fragment=parts.length?'#'+parts.join('/'):'';
 try{history.replaceState(null,'',location.pathname+location.search+fragment)}catch{}
}
// Only fetch the catalogue for the selected level, including on direct links.
function loadData(id){
 if(!pending.has(id)){
  pending.set(id,new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src=id==='lisans'?'veri.js?v=4':id+'.js?v=5';
   script.onload=()=>window[levels[id].data]?resolve():reject();
   script.onerror=reject;
   document.head.append(script);
  }).finally(()=>pending.delete(id)));
 }
 return pending.get(id);
}
function loading(message='',failed=false){
 $('loadStatus').hidden=!message;
 $('loadStatus').textContent=message;
 $('loadStatus').classList.toggle('error',failed);
 $('hero').setAttribute('aria-busy',String(!!message&&!failed));
}
async function openLevel({id,job,code}){
 const ticket=++revision;
 if(!Object.hasOwn(levels,id))return;
 if(!level){
  $('tag').textContent='KPSS 2026/3';
  $('title').textContent=levels[id].label+' tercih rehberi';
  for(const button of document.querySelectorAll('[data-level]'))button.setAttribute('aria-pressed',String(id===button.dataset.level));
 }
 if(!window[levels[id].data]){
  loading(levels[id].label+' verileri yükleniyor…');
  try{await loadData(id)}
  catch{
   if(ticket!==revision)return;
   loading('Veriler yüklenemedi. Bağlantınızı kontrol edip düzeyi yeniden seçin.',true);
   if(level)updateRoute();return;
  }
 }
 if(ticket!==revision)return;
 loading();
 if($('dialog').open)$('dialog').close();
 if(level!==id){
  clearTimeout(timer);$('toast').hidden=true;
  activateLevel(id);
 }
 setScope(job,code);
 updateRoute();
 resetScope(view);
 document.body.classList.remove('initial');
}
function resetScope(next){
 for(const k in state)state[k]={};
 const previous=view;
 go(next,'',true,false);
 state[previous]={};
}
function switchScope(){
 revision++;loading();
 setScope($('job').value,$('branch').value);
 updateRoute();resetScope(view==='list'?'all':view);
}
const kindNames={station:'Acil sağlık istasyonu',dh:'Devlet hastanesi',eah:'Eğitim ve araştırma',sh:'Şehir hastanesi',tsm:'Toplum sağlığı merkezi',ahb:'Aile hekimliği birimi',district:'İlçe sağlık müdürlüğü',province:'İl sağlık müdürlüğü',central:'Genel müdürlük',tooth:'Ağız ve diş sağlığı',lab:'Laboratuvar',ambulance:'Ambulans servisi',other:'Diğer kurumlar'};
const qualifier=q=>[q,...quals[q][1].split(' ')].filter(Boolean).join(' · ');
const roleName=q=>quals[q][3]||jobs[quals[q][0]]+(quals[q][2]?' · '+quals[q][2]:'');
const roleInfo=q=>({q,job:quals[q][0],role:roleName(q),codes:qualifier(q)});
const requirements='https://dokuman.osym.gov.tr/web/2026/12/nitelikler-aha8fi-29124722.pdf';
const rules='https://dokuman.osym.gov.tr/web/2026/12/genel-bilgiler-6aqtc2-29124432.pdf';
function buildRows(data){
 allPast=data.past.map(([period,code,sb,city,name,min,max,n,placed,page,match,q,area,guidePage],id)=>{
 const publishable=placed>1&&typeof min==='string'&&typeof max==='string';
 return {period,code,sb,city,name,min:publishable?min:null,max:publishable?max:null,n,placed,page,match,id,area,guidePage,...roleInfo(q),
  points:publishable?num(min):null,search:clean([name,city,code,sb,roleName(q),qualifier(q),area].join(' '))};
});
// Only validated matches have a current code. Never use a hospital name alone.
const byCode=new Map();
for(const x of allPast){
 if(!x.match)continue;
 if(!byCode.has(x.match))byCode.set(x.match,[]);
 byCode.get(x.match).push(x);
}
allRows=data.current.map(([code,sb,city,name,n,cat,page,later,q])=>{
 const history=(byCode.get(code)||[]).filter(x=>x.q===q&&x.sb===sb&&x.city===city).sort((a,b)=>b.period.localeCompare(a.period));
 const scores=history.filter(x=>x.points!=null);
 const area=city==='Merkez'?'Merkez':'Taşra';
 return {code,sb,city,name,n,cat,page,later,area,...roleInfo(q),history,scores,points:scores[0]?.points,
  search:clean([city,name,code,sb,later,cat,kindNames[cat],roleName(q),qualifier(q),cat==='eah'?'eğitim ve araştırma hastanesi':cat==='station'?(q==='3005'?'paramedik ambulans':'att ambulans'):''].join(' '))};
});
places=new Map(allRows.map(r=>[r.code,r]));
}
function setScope(job,code){
 role=job==='tum'||Object.hasOwn(jobs,job)?job:(level==='lisans'?'hemsire':'tum');
 branch=role==='muhendis'&&engineering.includes(code)?code:'';
 $('job').value=role;$('branch').value=branch;
 $('branchField').hidden=role!=='muhendis';
 const belongs=x=>(role==='tum'||x.job===role)&&(!branch||branch===x.q);
 rows=allRows.filter(belongs);past=allPast.filter(belongs);
 const sums=new Map(),kinds=new Set();
 for(const r of rows){
  kinds.add(r.cat);
  if(!sums.has(r.city))sums.set(r.city,{city:r.city,name:r.city,n:0,count:0,search:clean(r.city)});
  const entry=sums.get(r.city);entry.count++;entry.n+=r.n;
 }
 totals=[...sums.values()];
 largest=Math.max(...totals.map(r=>r.n));
 $('kind').replaceChildren(new Option('Kurum türü',''),...optionList(Object.entries(kindNames).filter(([k])=>kinds.has(k))));
 const q=role==='tum'?'':role==='muhendis'?branch:rows[0].q;
 const shortName=role==='is-ve-ugrasi-terapisti'?'Ergoterapist':jobs[role];
 caption=role==='tum'?'Tüm unvanlar':shortName+(branch?' · '+quals[branch][2]:'');
 const degree=education.label.toLocaleUpperCase('tr');
 const tag='KPSS 2026/3 · '+degree+(q?' · '+qualifier(q):role==='tum'?' · '+Object.keys(jobs).length+(level==='lisans'?' UNVAN':' BRANŞ'):' · '+engineering.length+' BRANŞ');
 const centre=sums.has('Merkez'),towns=sums.size-Number(centre);
 const locationText=centre?(towns?towns+' il ve merkez teşkilatında':'Merkez teşkilatında'):towns+' ilde';
 const title=(role==='tum'?education.label:shortName)+' tercih rehberi';
 const pastText=past.length?fmt(past.length)+' geçmiş kayıt · '+fmt(past.filter(r=>r.points!=null).length)+' karşılaştırılabilir puan':'Bu seçim için dört dönemde aynı nitelik koduyla kayıt bulunamadı.';
 titles={
  all:[tag,title,locationText+' '+fmt(rows.length)+' tercih kodu ve '+fmt(sum(rows))+' kontenjan'],
  past:[degree+' · '+education.score,'Geçmiş taban puanları',pastText],
  city:[tag,centre&&!towns?'Merkez kontenjanları':'İllere göre kontenjanlar',centre?(towns?'Kurumlar için bir il veya merkez teşkilatını seçin.':'Kurumu görmek için Merkez satırını seçin.'):'Kurumları görmek için bir il seçin.'],
  list:['KPSS 2026/3 · '+degree,'Tercih listem','Sıralamanız bu tarayıcıda saklanır.']
 };
 document.title=caption+' · KPSS 2026/3 '+education.label+' | Tercih Defteri';
}

const pressed=id=>$(id).getAttribute('aria-pressed')==='true';
const press=(id,value)=>$(id).setAttribute('aria-pressed',String(value));
const chosen=()=>list.map(c=>places.get(c));
function toast(msg){
 clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;
 timer=setTimeout(()=>$('toast').hidden=true,3400);
}
function save(msg){
 try{if(list.length)localStorage.setItem(storeKey,JSON.stringify(list));else localStorage.removeItem(storeKey);local=true}catch{local=false}
 render();toast(msg+(local?'':' · Tarayıcı kaydetmeye izin vermedi.'));
}
function remember(){
 state[view]={page,q:$('query').value,city:$('city').value,kind:$('kind').value,period:$('period').value,sort:$('sort').value,
 scored:pressed('scored'),special:pressed('special'),family:pressed('family'),lower:pressed('lower')};
}
function go(v,city='',clear=false,scroll=true){
 if(!titles[v])return;
 remember();view=v;
 const s=clear?{}:state[v];page=s.page||1;
 document.querySelectorAll('[data-view]').forEach(b=>{if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 const [tag,title,sub]=titles[v];
 $('tag').textContent=tag;$('title').textContent=title;$('subtitle').textContent=sub;
 const all=v==='all',archive=v==='past',town=v==='city',saved=v==='list';
 $('filters').hidden=saved;$('tools').hidden=town;$('kindField').hidden=!all;
 $('periodField').hidden=!archive;$('scoreField').hidden=town;
 $('city').parentElement.hidden=town;
 document.querySelector('.row').classList.toggle('only',town);
 $('jobField').hidden=saved;$('branchField').hidden=saved||role!=='muhendis';
 $('special').hidden=!all||!rows.some(r=>r.later);
 $('family').hidden=!all||!rows.some(r=>r.cat==='ahb');
 $('scored').hidden=!all||!rows.some(r=>r.scores.length);
 $('query').value=s.q||'';$('query').placeholder=town?'İl ara':role==='tum'?'Unvan, il, kurum veya kod':'İl, kurum veya ÖSYM kodu';
 $('query').setAttribute('aria-label',$('query').placeholder);
 $('city').replaceChildren(new Option('Tüm iller',''),...cities(archive?past:rows).map(c=>new Option(c==='Merkez'?'Merkez teşkilatı':c,c)));
 $('city').value=city||s.city||'';if($('city').selectedIndex<0)$('city').value='';$('kind').value=s.kind||'';$('period').value=s.period||'';
 for(const k of ['scored','special','family','lower'])press(k,!!s[k]);
 $('sortField').hidden=saved;
 const sorts={quota:'En çok kontenjan',name:town?'İl adı A–Z':'Kurum adı A–Z',...(town?{codes:'En çok kod'}:{low:'En düşük puan',high:'En yüksek puan'}),...(archive?{recent:'Yeni dönem önce'}:{})};
 $('sort').replaceChildren(...Object.entries(sorts).map(([key,text])=>new Option(text,key)));
 $('sort').value=s.sort||(archive?'recent':'quota');
 render();if(scroll)window.scrollTo(0,0);
}
function readScore(){
 const text=$('score').value.trim();
 points=/^\d{1,3}([.,]\d{0,5})?$/.test(text)&&num(text)<=10000000?num(text):null;
 if(points===null)press('lower',false);
 $('lower').hidden=points===null;
 $('score').setAttribute('aria-invalid',String(!!text&&points===null));
 const warn=!!text&&points===null;
 $('explain').hidden=view==='city'||(!text&&view!=='past'&&!pressed('scored'));
 $('explain').classList.toggle('error',warn);
 $('explain').textContent=warn?'0 ile 100 arasında, en çok beş ondalık basamaklı bir puan girin.':
 view==='past'?'Tek kişinin yerleştiği kayıtlarda puan gösterilmez. Puanınızı yalnızca bu sayfada karşılaştırırız. Dönemler farklı sınavlara dayanabilir.':
 'Karşılaştırmada en az iki kişinin yerleştiği son eşleşme kullanılır. Puanınız bu sayfada kalır. Fark, yerleşme olasılığını göstermez.';
}
function results(){
 if(view==='list')return chosen();
 const q=clean($('query').value).split(' '),city=$('city').value,cat=$('kind').value,period=$('period').value;
 const arr=view==='past'?past:view==='city'?totals:rows;
 const filtered=arr.filter(r=>q.every(t=>r.search.split(' ').some(word=>word.startsWith(t))||(/^\d+$/.test(t)&&r.search.includes(t)))&&(view==='city'||(
 (!city||city===r.city)&&(!pressed('lower')||(r.points!=null&&r.points<=points))&&
 (view==='past'?(!period||period===r.period):
 ((!cat||cat===r.cat)&&(!pressed('scored')||r.scores.length)&&(!pressed('special')||r.later)&&(!pressed('family')||r.cat==='ahb'))))));
 const sort=$('sort').value;
 filtered.sort((a,b)=>{
  if(sort==='low'||sort==='high'){
   if(a.points==null||b.points==null)return Number(a.points==null)-Number(b.points==null);
   return (a.points-b.points)*(sort==='low'?1:-1);
  }
  if(sort==='name')return a.name.localeCompare(b.name,'tr');
  if(sort==='codes')return b.count-a.count;
  if(sort==='recent')return b.period.localeCompare(a.period)||b.n-a.n;
  return b.n-a.n;
 });
 return filtered;
}
const diff=r=>{
 if(points===null||r.points==null)return '';
 const v=points-r.points;
 return '<small class="diff"><span class="'+(v<0?'down':'up')+'">'+(v>0?'+':'')+(v/1e5).toFixed(5).replace('.',',')+' puan</span></small>';
};
function header(){
 const archive=view==='past',saved=view==='list';
 return '<div class="item head '+(archive?'hist':saved?'saved':'')+'">'+(saved?'<span>Sıra</span>':'')+'<span>Kurum ve tercih kodu</span><span class="center">Kontenjan</span><span class="center">Taban puan</span><span class="center">'+(archive?'Tavan puan':saved?'Sırala':'Liste')+'</span></div>';
}
function item(r,i){
 if(view==='city')return '<button class="village" data-city="'+r.city+'"><span>'+r.city+'</span><span class="track"><i style="width:'+100*r.n/largest+'%"></i></span><span class="secondary">'+r.count+' kod</span><strong>'+fmt(r.n)+' kontenjan</strong></button>';
 const archive=view==='past',saved=view==='list',on=list.includes(r.code);
 const latest=archive?r:r.scores[0],id=archive?'p'+r.id:r.code;
 const metric=(label,val)=>'<div class="metric"><span class="sm">'+label+'</span>'+val+'</div>';
 const op=(k,label,svg,disabled=false)=>'<button type="button" class="square '+(on&&k==='save'?'selected':'')+'" data-op="'+k+'" data-code="'+r.code+'" aria-label="'+label+' · '+r.name+'" title="'+label+'" '+(disabled?'disabled':'')+'>'+icon(svg)+'</button>';
 const right=archive?metric('Tavan','<b>'+r.max+'</b>'):saved?'<div class="actions">'+op('up','Yukarı taşı','up',i===0)+op('down','Aşağı taşı','down',i===list.length-1)+op('remove','Listeden çıkar','close')+'</div>':op('save',on?'Listeden çıkar':'Listeye ekle','mark');
 const scoreCells=archive&&r.points==null?'<div class="metric suppressed"><span class="missing">Tek yerleşen · Puan gösterilmez</span></div>':
 metric('Taban puan',latest?'<b class="number">'+latest.min+'</b>'+(archive?'':'<small>KPSS '+latest.period+'</small>')+diff(r):'<span class="missing">'+(r.history.length?'Tek yerleşen':'Eşleşme yok')+'</span>')+right;
 return '<article class="item '+(archive?'hist':saved?'saved':'')+'">'+(saved?'<span class="rank">'+(i+1)+'</span>':'')+
 '<div class="txt">'+((role==='tum'||saved||r.job==='muhendis')?'<div class="position">'+r.role+' · '+r.codes+'</div>':'')+'<button class="place" data-detail="'+id+'">'+r.name+'</button>'+
 '<div class="meta"><span class="location">'+icon('pin')+r.city+'</span>'+(archive?'<span>KPSS '+r.period+'</span>':'')+'<span>ÖSYM '+r.code+'</span></div>'+
 (r.later?'<div class="note">'+icon('info')+'Açılış sonrası görev yeri · '+r.later+'</div>':r.cat==='station'?'<div class="note">'+icon('info')+'Ambulans sürücülüğü görevi</div>':r.cat==='ahb'?'<div class="note">'+icon('info')+'Aile hekimliği biriminde görevlendirme</div>':'')+'</div>'+
 metric('Kontenjan','<b>'+fmt(r.n)+'</b>')+
 scoreCells+'</article>';
}
function render(){
 readScore();
 const arr=results(),n=arr.length,limit=view==='list'?30:12,amount=Math.max(1,Math.ceil(n/limit));
 page=Math.min(amount,Math.max(1,page));
 const start=(page-1)*limit;
 $('count').textContent=list.length;
 $('listActions').hidden=view!=='list'||!list.length;
 if(view==='list')$('subtitle').textContent=!local?'Tarayıcı kaydetmeye izin vermiyor. Sayfayı kapatmadan listeyi kopyalayın.':new Set(arr.map(r=>r.q)).size>1?'Listede farklı nitelik kodları var. Her tercih için mezuniyet koşullarını kontrol edin.':'Bu düzeydeki listeniz tarayıcıda saklanır. Resmî başvuru için ÖSYM AİS’i kullanın.';
 let label=fmt(n)+(view==='past'?' kayıt':' tercih kodu');
 if(view==='city')label=arr.some(r=>r.city==='Merkez')?(n===1?'Merkez teşkilatı':(n-1)+' il ve merkez'):n+' il';
 $('total').innerHTML=view==='list'?n+' / 30 tercih':label+'<span>'+fmt(sum(arr))+' kontenjan</span>';
 $('clear').hidden=!($('city').value||$('query').value||$('kind').value||$('period').value||pressed('special')||pressed('family')||pressed('scored')||pressed('lower')||$('score').value);
 $('tools').hidden=view==='city'||(view==='past'&&$('clear').hidden&&points===null);
 $('results').innerHTML=n?((view==='city'?'':header())+arr.slice(start,start+limit).map((r,i)=>item(r,start+i)).join('')):
 '<div class="empty">'+icon(view==='list'?'mark':'search')+(view==='past'&&!past.length?'<h3>Bu branşta geçmiş kayıt yok</h3><p>İncelenen dönemlerde aynı nitelik kodu bulunamadı.</p>':view==='list'?'<h3>Listeniz henüz boş</h3><p>Kurumun yanındaki ayraç simgesiyle listenize ekleyin.</p><button data-op="browse" class="primary">Kurumlara göz at</button>':'<h3>Eşleşen kayıt bulunamadı</h3><p>Farklı bir il, kurum adı veya kod deneyin.</p><button class="primary" data-op="reset">Aramayı temizle</button>')+'</div>';
 let links='';
 if(amount>1){
  const first=Math.max(1,Math.min(page-1,amount-2));
  const btn=(p,t)=>'<button data-page="'+p+'" class="'+(t?'flank':'')+'" '+(p===page?'aria-current="page"':'')+(p<1||p>amount?' disabled':'')+'>'+(t||p)+'</button>';
  links=btn(page-1,'Önceki');
  for(let p=first;p<=Math.min(first+2,amount);p++)links+=btn(p);
  links+=btn(page+1,'Sonraki');
 }
 $('pages').innerHTML=links;
}
function dialog(title,content){
 $('dialogTitle').textContent=title;$('details').innerHTML=content;
 if(!$('dialog').open){lastFocus=document.activeElement;$('dialog').showModal()}
 $('dialog').scrollTop=0;
 $('dialog').querySelector('[data-op=close]').focus({preventScroll:true});
}
function detail(id){
 const isPast=id.startsWith('p'),r=isPast?allPast[Number(id.slice(1))]:places.get(id);
 if(!r)return;
 const info='<div class="eyebrow">'+r.city+' · '+(isPast?r.period:'2026/3')+'</div><h2>'+r.name+'</h2><p><strong>'+r.role+'</strong> · '+education.label+' · '+r.area+'</p><p>ÖSYM '+r.code+' · SB '+r.sb+' · '+r.n+' kontenjan</p>';
 const correction='<button class="link reportLink" data-op="report" data-entry="'+id+'">Bu kayıtta hata bildir</button>';
 if(isPast){
  dialog('Geçmiş yerleştirme',info+'<p>Nitelik kodu · '+r.codes+' · '+link(guides[r.period]+'#page='+r.guidePage,'Geçmiş kılavuz')+'</p>'+periodRow(r)+(r.match?'<div class="lineActions"><button class="primary" data-detail="'+r.match+'">2026/3 kurumunu incele</button></div>':'<p>Bu kaydın 2026/3 listesinde doğrulanmış eşleşmesi bulunmuyor.</p>')+correction);return;
 }
 const scores=r.history.map(periodRow).join('');
 const on=list.includes(id);
 const special=level==='lisans'&&(r.q.startsWith('73')||quals[r.q][1]);
 const note=r.later?'<strong>Açılış sonrası görev yeri · '+r.later+'</strong><br>İlk atama yukarıdaki kuruma yapılır. Açılış tamamlandığında il sağlık müdürlüğü yeni kuruma atamayı planlar. Geçmiş puanlar ilk kuruma aittir.':
  r.cat==='station'?'<strong>Ambulans sürücülüğü</strong><br>Bu pozisyonda ambulans sürücüsü olarak da görev yapılır. '+link(rules+'#page=10','Görev koşullarını inceleyin.') :
  r.cat==='ahb'?'<strong>Aile hekimliği görevlendirmesi</strong><br>İlk atama ilçe sağlık müdürlüğüne veya toplum sağlığı merkezine yapılır. Göreve listelenen aile hekimliği biriminde başlanır.':'';
 dialog('Kurum ayrıntıları',info+
 '<p>'+link(requirements,'Nitelik kodu · '+r.codes)+' · '+pdf('2026/3',r.page)+'</p>'+
 (r.job==='muhendis'||r.job.startsWith('teknik')?'<p>Branş adları kısaltılmıştır. Mezuniyet programınızı nitelik belgesinden doğrulayın.</p>':'')+
 (special?'<p class="notice">Bu unvan için '+link(rules+'#page=9','özel başvuru şartlarını')+' ve kabul edilen eğitim programlarını kontrol edin.</p>':'')+
 (note?'<p class="notice">'+note+' '+pdf('2026/3',r.page)+'</p>':'')+
 '<h3>Geçmiş yerleştirme puanları</h3>'+(scores||'<p>Bu kurum için incelenen dört dönemde doğrulanmış bir puan eşleşmesi yok.</p>')+
 '<p>Yerleştirme dönemleri farklı sınavlara dayanabilir. Önceki puanlar gelecek yerleştirmeyi garanti etmez.</p>'+
 '<div class="lineActions"><button data-code="'+id+'" data-op="save" class="primary">'+icon(on?'check':'mark')+(on?'Listeden çıkar':'Listeme ekle')+'</button><button data-op="archive" data-code="'+r.code+'" class="outline">Bu unvanın geçmiş puanları</button></div>'+correction);
}
function periodRow(x){
 const fields=x.points==null?'<span class="protected">Tek kişi yerleştiği için puan gösterilmiyor.</span>':
 '<div class="scoreText"><b>'+x.min+'</b><small>Taban</small></div><div class="scoreText"><b>'+x.max+'</b><small>Tavan</small></div>';
 return '<div class="detailsRow"><div class="scoreText"><b>'+x.period+'</b><small>'+x.placed+' yerleşen</small></div>'+fields+pdf(x.period,x.page)+'</div>';
}
function sources(){
 const matches=rows.filter(r=>r.history.length).length,shown=rows.filter(r=>r.scores.length).length;
 dialog('Kaynaklar ve yöntem','<h2>ÖSYM · '+education.label+' tabloları</h2><p><strong>Veri tarihi · '+$('dataDate').textContent+'</strong></p><p>Bu görünümde Sağlık Bakanlığı KPSS 2026/3 Tablo '+education.table+' kapsamındaki '+fmt(allRows.length)+' tercih kodu ve '+fmt(sum(allRows))+' kontenjan bulunuyor. Karşılaştırmalarda KPSS'+education.score+' kullanılır. Düzeyler için ayrı listeler tutulur. Aşağıdaki resmî belgeler sonradan güncellenmiş olabilir. Tercihinizi göndermeden önce kodları, koşulları ve görev yerini kontrol edin.</p><h3>KPSS 2026/3</h3><ul><li>'+link(urls['2026/3'],'Tablo '+education.table+' · Sözleşmeli personel pozisyonları')+'</li><li>'+link(rules,'Genel bilgiler ve tercih kuralları')+'</li><li>'+link(requirements,'Aranan nitelikler ve mezuniyet koşulları')+'</li></ul><h3>Geçmiş sonuçlar</h3><ul>'+
 periods.map(p=>'<li><b>'+p+'</b> · '+link(urls[p],'Taban ve tavan puanları')+' · '+link(guides[p],'Kurum kodları')+'</li>').join('')+'</ul>'+
 '<h3>Kurumlar nasıl eşleştirildi?</h3><p>Geçmiş puanlarda seçili öğrenim düzeyindeki güncel unvanlara ve nitelik kodlarına karşılık gelen kayıtlar yer alır. Eşleştirme için ayrıca il, teşkilat, Sağlık Bakanlığı kodu ve kurum adı kontrol edildi. '+(level==='lisans'?'Rize, Harakani ve İstinye için doğrulanmış kısa adlar da kullanıldı. Aile hekimliği görevlendirmeleri ayrı gösterilir.':'Teknik alanlar için kısa branş adları kullandık. Tam mezuniyet koşullarını nitelik belgesinden kontrol edin.')+' Başka görev yerlerine ayrılan geçmiş tercihler güncel hastane puanlarına katılmadı. Diğer kurum türlerini ilk atamanın yapıldığı kurumun adına göre belirledik.</p>'+
 '<h3>Hangi puan gösteriliyor?</h3><p>Taban puan, ilgili tercihe yerleşenler arasındaki en düşük puandır. Güncel kurumlarda ve CSV dosyasında, en az iki kişinin yerleştiği en yeni eşleşmeyi ve dönemini gösteriyoruz. Tek kişinin yerleştiği dönemlerin puanları karşılaştırmaya girmez.</p>'+
 '<h3>'+caption+'</h3><p>'+fmt(rows.length)+' güncel kodun '+shown+' tanesinde karşılaştırılabilir puan var. '+(matches-shown)+' kodda yalnızca tek kişilik sonuçlar var. '+(rows.length-matches)+' kodda geçmiş eşleşme bulunamadı. Eksik puanlar için tahmin yapılmadı.</p>'+
 '<div class="lineActions"><button class="outline" data-op="privacy">Gizlilik</button><button class="outline" data-op="report">Hata bildir</button></div>');
}
function privacy(){
 dialog('Gizlilik ve kayıtlı veriler',
 '<h2>Bilgileriniz nerede kalır?</h2>'+
 '<p><strong>Puan ve arama.</strong> Rehber puanınızı ve aramalarınızı yalnızca açık sayfada işler. Bunları sunucuya göndermez veya kalıcı olarak kaydetmez. Rehberde üyelik, reklam ya da ziyaretçi analiz aracı yoktur.</p>'+
 '<p><strong>Tercih listesi.</strong> ÖSYM tercih kodlarını bu tarayıcıda her öğrenim düzeyi için ayrı saklarız. Aynı tarayıcı profilini kullananlar listenizi görebilir. Listeyi veya site verilerini silene kadar kodlar tarayıcıda kalabilir.</p>'+
 '<p class="secondaryNote">Paylaşılan bir cihaz kullanıyorsanız çıkmadan önce kayıtları temizleyin. İndirdiğiniz CSV dosyaları ve panoya kopyaladığınız bilgiler ayrıca kalabilir.</p>'+
 '<button class="outline danger" data-op="confirmClear">Bu tarayıcıdaki verilerimi temizle</button>'+
 '<h3>Barındırma ve dış bağlantılar</h3>'+
 '<p>Rehberi GitHub Pages barındırır. GitHub, güvenlik amacıyla ziyaretçilerin IP adreslerini kaydeder. '+link('https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages','GitHub Pages hakkında')+' · '+link('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement','GitHub gizlilik bildirimi')+'</p>'+
 '<p>ÖSYM ve GitHub bağlantılarını açtığınızda ilgili sitenin gizlilik kuralları geçerlidir. GitHub üzerinden gönderdiğiniz hata bildirimleri herkese açıktır.</p>'+
 '<h3>Geçmiş puanlar</h3><p>Bir kişinin yerleştiği kayıtlarda o kişinin puanı ortaya çıkabileceği için bu sürümün veri dosyasına taban ve tavan puanlarını dahil etmedik.</p>');
}
function clearLocal(){
 try{for(const entry of Object.values(levels))localStorage.removeItem(entry.key)}catch{
  dialog('Temizleme tamamlanamadı','<p>Tarayıcınız kayıtlı verilere erişim izni vermedi. Tarayıcı ayarlarından bu sitenin verilerini temizleyin.</p>');return;
 }
 list=[];local=true;
 $('score').value='';$('query').value='';points=null;
 $('dialog').close();$('details').replaceChildren();
 go('all','',true);
 for(const k of Object.keys(state))state[k]={};
 toast('Tüm düzeylerdeki listeleriniz, puanınız ve aramalarınız temizlendi.');
}
function report(id){
 const r=id?.startsWith('p')?allPast[Number(id.slice(1))]:places.get(id);
 const tag=r?'KPSS '+(r.period||'2026/3')+' · ÖSYM '+r.code:'';
 const url=new URL('https://github.com/Alparslonides/hemsire-rehberi/issues/new');
 url.searchParams.set('title',tag||'Rehberde veri düzeltmesi');
 url.searchParams.set('body',(tag||'Dönem ve ÖSYM kodu')+'\n\nHatalı bilgi ve önerilen düzeltme\n\nÖSYM kaynak bağlantısı ve sayfa numarası\n\nLütfen kişisel bilgi eklemeyin.');
 dialog('Hata bildir','<h2>Veri düzeltmesi bildir</h2>'+
 (r?'<p class="secondaryNote">'+tag+'</p>':'')+
 '<p>Hatalı bilgiyi, doğru değeri ve mümkünse ÖSYM belgesinin sayfasını belirtin. Buradan resmî başvuru veya itiraz yapılamaz.</p>'+
 '<p class="notice"><strong>GitHub bildirimleri herkese açıktır.</strong> Adınızı, kimlik numaranızı, iletişim bilgilerinizi, puanınızı, tercih listenizi veya sonuç belgenizi eklemeyin.</p>'+
 '<p>GitHub hesabı gerekir. '+(r?'Taslağa yalnızca yukarıdaki dönem ve kurum kodu eklenir. ':'')+'Bildirimi açtığınızda GitHub’a yönlendirilirsiniz. Göndermeden önce taslağı inceleyebilirsiniz. Gönderirseniz GitHub kullanıcı adınız da görünür.</p>'+
 '<div class="lineActions"><a class="primary outlink" href="'+url.href.replaceAll('&','&amp;')+'" rel="noopener noreferrer" target="_blank">GitHub’da taslak aç</a><button class="outline" data-op="close">Vazgeç</button></div>');
}
function reset(){
 $('score').value='';go(view,'',true,false);
}
function toggle(code){
 if(!places.has(code))return;
 const remove=list.includes(code);
 if(!remove&&list.length>=30){toast('30 tercih doldu. Bir kurumu çıkararak yer açabilirsiniz.');return}
 list=remove?list.filter(c=>c!==code):[...list,code];
 save(remove?'Listeden çıkarıldı':'Listeye eklendi · '+list.length+' / 30');
}
function exportList(csv){
 const a=chosen();
 if(!a.length)return;
 if(csv){
  const fields=[['Sıra','ÖSYM kodu','İl','İlk kurum','Kontenjan','Açılış sonrası','Karşılaştırma dönemi','Taban puan','PDF sayfası','Veri tarihi','Puan durumu','Unvan','Nitelik kodları','Teşkilat','Görevlendirme','Öğrenim düzeyi','Puan türü'],...a.map((r,i)=>[i+1,r.code,r.city,r.name,r.n,r.later,r.scores[0]?.period||'',r.scores[0]?.min||'',r.page,$('dataDate').dateTime,r.scores.length?'En az iki yerleşen':r.history.length?'Tek yerleşen':'Eşleşme yok',r.role,r.codes,r.area,r.cat==='ahb'?'Aile hekimliği birimi':r.cat==='station'?'Ambulans sürücülüğü':'',education.label,'KPSS'+education.score])];
  const s=fields.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(';')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF',s],{type:'text/csv;charset=utf-8'})),anchor=document.createElement('a');
  anchor.href=url;anchor.download=level+'-tercihlerim-2026-3.csv';document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
 }else{
  const text='KPSS 2026/3 · '+education.label+' tercih taslağı\n'+a.map((r,i)=>(i+1)+'. '+r.code+' · '+r.role+' ('+r.codes+') · '+r.city+' · '+r.name+(r.later?' (Açılış sonrası '+r.later+')':'')).join('\n');
  const manual=()=>{dialog('Tercih listeniz','<textarea readonly id="copyArea" aria-label="Liste metni"></textarea>');$('copyArea').value=text;$('copyArea').select()};
  if(!navigator.clipboard)return manual();
  navigator.clipboard.writeText(text).then(()=>toast('Liste kopyalandı')).catch(manual);
 }
}
$('dialog').addEventListener('close',()=>{if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})});
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog')&&!e.target.contains(e.composedPath()[0]?.parentElement))$('dialog').close()});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const {view:v,op,code,city,detail:id,page:p}=b.dataset;
 if(b.dataset.level){
  if(b.dataset.level===level){revision++;loading();updateRoute();return}
  return openLevel({id:b.dataset.level});
 }
 if(v)return go(v);
 if(city)return go('all',city,true);
 if(id)return detail(id);
 if(p){page=Number(p);render();$('resultTop').scrollIntoView({block:'start'});return}
 if(['scored','special','family','lower'].includes(b.id)){press(b.id,!pressed(b.id));
  if(pressed(b.id)&&['special','family'].includes(b.id))press(b.id==='special'?'family':'special',false);
  page=1;render();return;}
 if(op==='reset'||b.id==='clear')return reset();
 if(op==='sources')return sources();
 if(op==='privacy')return privacy();
 if(op==='report')return report(b.dataset.entry);
 if(op==='confirmClear')return dialog('Verileri temizle','<h2>Tüm tercih listeleriniz silinsin mi?</h2><p>Bu tarayıcıda kayıtlı lisans, ön lisans ve ortaöğretim tercihleri, bu sayfadaki puanınız ve aramalarınız silinecek. Bu işlem geri alınamaz. İndirilmiş dosyalar ve ÖSYM AİS üzerindeki tercihler etkilenmez.</p><div class="lineActions"><button class="outline" data-op="privacy">Vazgeç</button><button class="primary dangerConfirm" data-op="clearLocal">Evet, temizle</button></div>');
 if(op==='clearLocal')return clearLocal();
 if(op==='close')return $('dialog').close();
 if(op==='archive'){
  const r=places.get(code);$('dialog').close();
  $('job').value=r.job;$('branch').value=r.job==='muhendis'?r.q:'';
  switchScope();
  const hasCity=past.some(x=>x.city===r.city);
  go('past',hasCity?r.city:'',true);
  if(!hasCity&&past.length)toast('Bu ilde geçmiş kayıt yok. Tüm iller gösteriliyor.');
  return;
 }
 if(op==='browse')return go('all','',true);
 if(op==='csv'||op==='copy')return exportList(op==='csv');
 if(op==='save'||op==='remove'){
  if($('dialog').open)$('dialog').close();
  toggle(code);
  document.querySelector('[data-op="save"][data-code="'+code+'"]')?.focus({preventScroll:true});return;
 }
 if(op==='up'||op==='down'){
  const i=list.indexOf(code),j=i+(op==='up'?-1:1);
  if(i<0||j<0||j>=list.length)return;
  [list[i],list[j]]=[list[j],list[i]];save('Yeni sıra · '+(j+1));
  const button=document.querySelector('[data-op="'+op+'"][data-code="'+code+'"]');
  button?.scrollIntoView({block:'nearest'});button?.focus({preventScroll:true});
 }
});
for(const k of ['city','kind','period','sort','query','score'])$(k).addEventListener(k==='query'||k==='score'?'input':'change',()=>{page=1;render()});
for(const id of ['job','branch'])$(id).addEventListener('change',()=>switchScope());
window.addEventListener('hashchange',()=>openLevel(readRoute()));
window.addEventListener('storage',e=>{if(level&&(e.key===storeKey||e.key===null)){readList();render()}});
openLevel(readRoute());
