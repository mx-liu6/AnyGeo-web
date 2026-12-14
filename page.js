const $=s=>document.querySelector(s);
document.querySelectorAll('[data-link]').forEach(a=>{
 const url=links[a.dataset.link];
 if(url)a.href=url;
 else {a.setAttribute('aria-disabled','true');a.setAttribute('role','link');a.tabIndex=0;a.setAttribute('aria-label',a.textContent+' coming soon')}
});
const film=$('video'),times=[0,6,26,74,86,96];
const buttons=['Intro','Any Scene','Any Horizon','Any Prior','Method','Results'].map((name,i)=>{
 const t=times[i],btn=document.createElement('button');
 btn.innerHTML='<span>0'+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'</span>'+name;
 btn.onclick=()=>{film.currentTime=t;film.play().catch(()=>{})};
 $('.chapters').append(btn);return btn;
});
(film.ontimeupdate=()=>buttons.forEach((b,i)=>{if(film.currentTime>=times[i]&&film.currentTime<(times[i+1]||Infinity))b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')}))();
const modal=$('dialog');
document.querySelectorAll('.zoom').forEach(btn=>btn.onclick=()=>{
 const pic=$('dialog img');pic.src=btn.firstChild.src;pic.alt=btn.firstChild.alt;modal.showModal();modal.scrollTo(0,0)
});
$('dialog button').onclick=()=>modal.close();
const tasks=[[['VGGT-Omega','MapAnything','AnyGeo'],[14.12,12.99,10.53],'Sequence-level affine alignment'],[['MoGe-2','FoundationGeo','AnyGeo'],[15.27,13.73,12.25],'No alignment']];
const tabs=document.querySelectorAll('.switch button');
tabs.forEach((btn,j)=>btn.onclick=()=>{
 tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===btn)));
 const [models,errors,mode]=tasks[j];
 $('#chart').innerHTML='<p class="note">Mean AbsRel across five benchmarks · Lower is better · '+mode+'</p>'+models.map((m,i)=>'<div>'+m+'<i style="width:'+errors[i]/16*100+'%"></i>'+errors[i].toFixed(2)+'%</div>').join('')
});tabs[0].click();
