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
const urls={
 '2026/3':'https://dokuman.osym.gov.tr/web/2026/12/tablo-3-9q439x-29124654.pdf',
 '2025/5':'https://dokuman.osym.gov.tr/pdfdokuman/2025/KPSS/TERCIH5/minmax_lisanssb5d14052025.pdf',
 '2025/4':'https://dokuman.osym.gov.tr/pdfdokuman/2025/KPSS/TERCIH4/minmaxlisans_sb4d14052025.pdf',
 '2024/5':'https://dokuman.osym.gov.tr/pdfdokuman/2024/KPSS/TERCIH5/minmax_lisansdt04032024.pdf',
 '2023/5':'https://dokuman.osym.gov.tr/pdfdokuman/2023/KPSS/TERCIH5/minmaxlisans11042023.pdf'
};
const guides={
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
const past=window.VERI.past.map(([period,code,sb,city,name,min,max,n,placed,page,match],id)=>({
 period,code,sb,city,name,min,max,n,placed,page,match,id,points:num(min),search:clean([name,city,code,sb].join(' '))
}));
const rows=window.VERI.current.map(([code,sb,city,name,n,cat,page,later,note,original])=>{
 const scores=past.filter(x=>x.match===code).sort((a,b)=>b.period.localeCompare(a.period));
 return {code,sb,city,name,n,cat,page,later,note,original,scores,points:scores[0]?.points,search:clean([city,original,code,sb,later,cat,cat==='eah'?'eğitim ve araştırma hastanesi':''].join(' '))};
});
const places=new Map(rows.map(r=>[r.code,r]));
const totals=cities(rows).map(city=>{const a=rows.filter(x=>x.city===city);return {city,n:sum(a),count:a.length,search:clean(city),name:city}});
const periods=Object.keys(guides);
const titles={
 all:['KPSS 2026/3 · LİSANS · 4605','Hemşire tercih rehberi','60 ilde 380 tercih kodu ve 11.263 kontenjan'],
 past:['LİSANS · HEMŞİRE','Geçmiş taban puanları','Dört yerleştirme döneminden 2.585 kayıt'],
 city:['KPSS 2026/3 · LİSANS','İllere göre kontenjanlar','Kurumları görmek için bir il seçin.'],
 list:['KPSS 2026/3 · LİSANS','Tercih listem','Sıralamanız bu tarayıcıda saklanır.']
};
const storeKey='hemsire-rehberi-2026-3-v1';
let list=[],local=true;
try{const raw=JSON.parse(localStorage.getItem(storeKey)||'[]');if(Array.isArray(raw))list=[...new Set(raw.filter(c=>places.has(c)))].slice(0,30)}catch{local=false}
let view='all',page=1,points=null,timer,activeModal='',lastFocus;
const state={all:{},past:{},city:{},list:{}};
const pressed=id=>$(id).getAttribute('aria-pressed')==='true';
const press=(id,value)=>$(id).setAttribute('aria-pressed',String(value));
const chosen=()=>list.map(c=>places.get(c));
function toast(msg){
 clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;
 timer=setTimeout(()=>$('toast').hidden=true,3400);
}
function save(msg){
 try{localStorage.setItem(storeKey,JSON.stringify(list));local=true}catch{local=false}
 render();toast(msg+(local?'':' · Tarayıcı kaydetmeye izin vermedi.'));
}
function remember(){
 state[view]={page,q:$('query').value,city:$('city').value,kind:$('kind').value,period:$('period').value,sort:$('sort').value,
 scored:pressed('scored'),special:pressed('special'),lower:pressed('lower')};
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
 $('scored').hidden=$('special').hidden=!all;
 $('query').value=s.q||'';$('query').placeholder=town?'İl ara':'İl, kurum veya ÖSYM kodu';
 $('city').replaceChildren(new Option('Tüm iller',''),...cities(archive?past:rows).map(c=>new Option(c,c)));
 $('city').value=city||s.city||'';$('kind').value=s.kind||'';$('period').value=s.period||'';
 for(const k of ['scored','special','lower'])press(k,!!s[k]);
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
 view==='past'?'Her satır ayrı bir geçmiş tercihtir. Dönemler farklı sınavlara dayanabilir. Geçmiş puanlar tahmin amacı taşımaz.':
 'Karşılaştırmada her kurumun en son eşleşen taban puanı kullanılır. Puan farkı yerleşme olasılığını göstermez.';
}
function results(){
 if(view==='list')return chosen();
 const q=clean($('query').value).split(' '),city=$('city').value,cat=$('kind').value,period=$('period').value;
 const arr=view==='past'?past:view==='city'?totals:rows;
 const filtered=arr.filter(r=>q.every(t=>r.search.split(' ').some(word=>word.startsWith(t))||(/^\d+$/.test(t)&&r.search.includes(t)))&&(view==='city'||(
 (!city||city===r.city)&&(!pressed('lower')||r.points<=points)&&
 (view==='past'?(!period||period===r.period):
 ((!cat||cat===r.cat)&&(!pressed('scored')||r.scores.length)&&(!pressed('special')||r.note))))));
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
 return '<div class="item head '+(archive?'hist':saved?'saved':'')+'">'+(saved?'<span>Sıra</span>':'')+'<span>Kurum ve tercih kodu</span><span class="center">Kontenjan</span><span class="center">'+(archive?'Taban puan':'Son taban puanı')+'</span><span class="center">'+(archive?'Tavan puan':saved?'Sırala':'Liste')+'</span></div>';
}
function item(r,i){
 if(view==='city')return '<button class="village" data-city="'+r.city+'"><span>'+r.city+'</span><span class="track"><i style="width:'+100*r.n/3825+'%"></i></span><span class="secondary">'+r.count+' kod</span><strong>'+fmt(r.n)+' kontenjan</strong></button>';
 const archive=view==='past',saved=view==='list',on=list.includes(r.code);
 const latest=archive?r:r.scores[0],id=archive?'p'+r.id:r.code;
 const metric=(label,val)=>'<div class="metric"><span class="sm">'+label+'</span>'+val+'</div>';
 const op=(k,label,svg,disabled=false)=>'<button type="button" class="square '+(on&&k==='save'?'selected':'')+'" data-op="'+k+'" data-code="'+r.code+'" aria-label="'+label+' · '+r.name+'" title="'+label+'" '+(disabled?'disabled':'')+'>'+icon(svg)+'</button>';
 let right=archive?metric('Tavan','<b>'+r.max+'</b>'):saved?'<div class="actions">'+op('up','Yukarı taşı','up',i===0)+op('down','Aşağı taşı','down',i===list.length-1)+op('remove','Listeden çıkar','close')+'</div>':op('save',on?'Listeden çıkar':'Listeye ekle','mark');
 return '<article class="item '+(archive?'hist':saved?'saved':'')+'">'+(saved?'<span class="rank">'+(i+1)+'</span>':'')+
 '<div class="txt"><button class="place" data-detail="'+id+'">'+r.name+'</button>'+
 '<div class="meta"><span class="location">'+icon('pin')+r.city+'</span>'+(archive?'<span>KPSS '+r.period+'</span>':'')+'<span>ÖSYM '+r.code+'</span></div>'+
 (r.later?'<div class="note">'+icon('info')+'Açılış sonrası görev yeri · '+r.later+'</div>':'')+'</div>'+
 metric('Kontenjan','<b>'+fmt(r.n)+'</b>')+
 metric(archive?'Taban':'Son taban puanı',latest?'<b class="number">'+latest.min+'</b>'+(archive?'':'<small>KPSS '+latest.period+'</small>')+diff(r):'<span class="missing">Eşleşme yok</span>')+right+'</article>';
}
function render(){
 readScore();
 const arr=results(),n=arr.length,limit=view==='list'?30:12,amount=Math.max(1,Math.ceil(n/limit));
 page=Math.min(amount,Math.max(1,page));
 const start=(page-1)*limit;
 $('count').textContent=list.length;
 $('listActions').hidden=view!=='list'||!list.length;
 if(view==='list')$('subtitle').textContent=local?'Sıralamanız bu tarayıcıda saklanır. Resmî başvuru için ÖSYM AİS’i kullanın.':'Tarayıcı kaydetmeye izin vermiyor. Sayfayı kapatmadan listeyi kopyalayın.';
 $('total').innerHTML=view==='list'?n+' / 30 tercih':fmt(n)+(view==='city'?' il':view==='past'?' kayıt':' tercih kodu')+'<span>'+fmt(sum(arr))+' kontenjan</span>';
 $('clear').hidden=!($('city').value||$('query').value||$('kind').value||$('period').value||pressed('special')||pressed('scored')||pressed('lower')||$('score').value);
 $('tools').hidden=view==='city'||(view==='past'&&$('clear').hidden&&points===null);
 $('results').innerHTML=n?((view==='city'?'':header())+arr.slice(start,start+limit).map((r,i)=>item(r,start+i)).join('')):
 '<div class="empty">'+icon(view==='list'?'mark':'search')+(view==='list'?'<h3>Listeniz henüz boş</h3><p>Kurumun yanındaki ayraç simgesiyle listenize ekleyin.</p><button data-op="browse" class="primary">Kurumlara göz at</button>':'<h3>Eşleşen kayıt bulunamadı</h3><p>Farklı bir il, kurum adı veya kod deneyin.</p><button class="primary" data-op="reset">Aramayı temizle</button>')+'</div>';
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
}
function detail(id){
 const isPast=id.startsWith('p'),r=isPast?past[Number(id.slice(1))]:places.get(id);
 if(!r)return;
 const info='<div class="eyebrow">'+r.city+' · '+(isPast?r.period:'2026/3')+'</div><h2>'+r.name+'</h2><p>ÖSYM '+r.code+' · SB '+r.sb+' · '+r.n+' kontenjan</p>';
 if(isPast){
  dialog('Geçmiş yerleştirme',info+'<div class="detailsRow"><div class="scoreText"><small>Taban puan</small><b>'+r.min+'</b></div><div class="scoreText"><small>Tavan puan</small><b>'+r.max+'</b></div><div class="scoreText"><small>Yerleşen</small><b>'+r.placed+'</b></div></div><p>'+pdf(r.period,r.page)+'</p>'+(r.match?'<button class="primary" data-detail="'+r.match+'">2026/3 kurumunu incele</button>':'<p>Bu kaydın 2026/3 listesinde doğrulanmış eşleşmesi bulunmuyor.</p>'));return;
 }
 const scores=r.scores.map(x=>'<div class="detailsRow"><div class="scoreText"><b>'+x.period+'</b><small>'+x.placed+' yerleşen</small></div><div class="scoreText"><b>'+x.min+'</b><small>Taban</small></div><div class="scoreText"><b>'+x.max+'</b><small>Tavan</small></div>'+pdf(x.period,x.page)+'</div>').join('');
 const on=list.includes(id);
 dialog('Kurum ayrıntıları',info+'<p>Nitelik 4605 · Lisans · Taşra · '+pdf('2026/3',r.page)+'</p>'+
 (r.note?'<p class="notice"><strong>Açılış sonrası görev yeri</strong><br>'+r.later+'<br>Geçmiş puanlar ilk kuruma aittir.</p><details><summary>Tablodaki açıklama</summary><p>'+r.note+'</p></details>':'')+
 '<h3>Geçmiş yerleştirme puanları</h3>'+(scores||'<p>Bu kurum için incelenen dört dönemde doğrulanmış bir puan eşleşmesi yok.</p>')+
 '<p>Yerleştirme dönemleri farklı sınavlara dayanabilir. Önceki puanlar gelecek yerleştirmeyi garanti etmez.</p>'+
 '<div class="lineActions"><button data-code="'+id+'" data-op="save" class="primary">'+icon(on?'check':'mark')+(on?'Listeden çıkar':'Listeme ekle')+'</button><button data-op="archive" data-town="'+r.city+'" class="outline">İldeki geçmiş puanlar</button></div>');
}
function sources(){
 dialog('Kaynaklar ve yöntem','<h2>ÖSYM lisans tabloları</h2><p>Yalnızca Sağlık Bakanlığı lisans düzeyindeki hemşire pozisyonları dahildir. Bu bağımsız rehber başvuru almaz.</p><h3>KPSS 2026/3</h3><ul><li>'+link(urls['2026/3'],'Tablo 3 · Sözleşmeli personel pozisyonları')+'</li><li>'+link('https://dokuman.osym.gov.tr/web/2026/12/genel-bilgiler-6aqtc2-29124432.pdf','Genel bilgiler ve tercih kuralları')+'</li><li>'+link('https://dokuman.osym.gov.tr/web/2026/12/nitelikler-aha8fi-29124722.pdf','Aranan nitelikler · 4605')+'</li></ul><h3>Geçmiş sonuçlar</h3><ul>'+
 periods.map(p=>'<li><b>'+p+'</b> · '+link(urls[p],'Taban ve tavan puanları')+' · '+link(guides[p],'Kurum kodları')+'</li>').join('')+'</ul>'+
 '<h3>Kurumlar nasıl eşleştirildi?</h3><p>İl, Sağlık Bakanlığı kodu ve kurum adı birlikte karşılaştırıldı. Rize, Harakani ve İstinye için doğrulanmış kısa adlar da kullanıldı. Geçmişte başka görev yerine ayrılmış satırlar ve aile hekimliği birimleri güncel hastane puanlarına katılmadı.</p><p>Kurum türleri ilk kurumun adına göre gruplandı. Son taban puanı, eşleşen en yeni dönemde yerleşen adayların en düşük puanıdır. 380 kodun 327’si için en az bir eşleşme var. Kalan 53 kod için il ortalaması kullanılmadı.</p><h3>Gizlilik</h3><p>Puanınız yalnızca bu sayfada karşılaştırılır. Tercih kodlarınız bu cihazın tarayıcısında saklanır. Bu veriler site tarafından bir sunucuya gönderilmez. Tarayıcı verilerini temizlerseniz listeniz silinir.</p>');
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
  const fields=[['Sıra','ÖSYM kodu','İl','İlk kurum','Kontenjan','Açılış sonrası','Son dönem','Taban puan','PDF sayfası'],...a.map((r,i)=>[i+1,r.code,r.city,r.name,r.n,r.later,r.scores[0]?.period||'',r.scores[0]?.min||'',r.page])];
  const s=fields.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(';')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF',s],{type:'text/csv;charset=utf-8'})),anchor=document.createElement('a');
  anchor.href=url;anchor.download='hemsire-tercihlerim-2026-3.csv';document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
 }else{
  const text='KPSS 2026/3 · Hemşire tercih taslağı\n'+a.map((r,i)=>(i+1)+'. '+r.code+' · '+r.city+' · '+r.name+(r.later?' (Açılış sonrası '+r.later+')':'')).join('\n');
  const manual=()=>{dialog('Tercih listeniz','<textarea readonly id="copyArea" aria-label="Liste metni"></textarea>');$('copyArea').value=text;$('copyArea').select()};
  if(!navigator.clipboard)return manual();
  navigator.clipboard.writeText(text).then(()=>toast('Liste kopyalandı')).catch(manual);
 }
}
$('dialog').addEventListener('close',()=>{if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})});
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog')&&!e.target.contains(e.composedPath()[0]?.parentElement))$('dialog').close()});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const {view:v,op,code,city,detail:id,page:p,town}=b.dataset;
 if(v)return go(v);
 if(city)return go('all',city,true);
 if(id)return detail(id);
 if(p){page=Number(p);render();$('resultTop').scrollIntoView({block:'start'});return}
 if(['scored','special','lower'].includes(b.id)){press(b.id,!pressed(b.id));page=1;render();return}
 if(op==='reset'||b.id==='clear')return reset();
 if(op==='sources')return sources();
 if(op==='close')return $('dialog').close();
 if(op==='archive'){$('dialog').close();return go('past',town,true)}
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
window.addEventListener('storage',e=>{if(e.key===storeKey||e.key===null){try{const l=JSON.parse(e.newValue||'[]');if(Array.isArray(l)){list=[...new Set(l.filter(c=>places.has(c)))].slice(0,30);render()}}catch{}}});
go('all','',true,false);
