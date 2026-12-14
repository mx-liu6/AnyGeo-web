const $=s=>document.querySelector(s);
document.querySelectorAll('[data-link]').forEach(a=>{
 const url=links[a.dataset.link];
 if(url)a.href=url;
 else {a.setAttribute('aria-disabled','true');a.setAttribute('role','link');a.tabIndex=0;a.setAttribute('aria-label',a.textContent+' coming soon')}
});
const film=$('video'),times=[0,6,21,74,86,96];
const buttons=['Intro','Any Scene','Any Horizon','Any Prior','Method','Results'].map((name,i)=>{
 const t=times[i],btn=document.createElement('button');
 btn.innerHTML='<span>0'+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'</span>'+name;
 btn.onclick=()=>{film.currentTime=t;film.play().catch(()=>{})};
 $('.chapters').append(btn);return btn;
});
(film.ontimeupdate=()=>buttons.forEach((b,i)=>{if(film.currentTime>=times[i]&&film.currentTime<(times[i+1]||Infinity))b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')}))();
const modal=$('dialog');
document.addEventListener('click',e=>{
 const btn=e.target.closest('.zoom');if(!btn)return;
 const pic=$('dialog img');pic.src=btn.dataset.src||btn.querySelector('img').src;
 pic.alt=btn.querySelector('img')?.alt||btn.getAttribute('aria-label');
 modal.classList.remove('large');$('#size').textContent='Zoom in';
 modal.showModal();modal.scrollTo(0,0)
});
$('#size').onclick=()=>{$('#size').textContent=modal.classList.toggle('large')?'Fit figure':'Zoom in'};
$('dialog button').onclick=()=>modal.close();
// Main paper, Tables 1–4. Baselines are ordered by AbsRel or ATE for the selected task.
const depthData=[
 ['Monocular metric depth','No alignment · Table 1a',[['AnyGeo',12.25,88.9],['FoundationGeo',13.73,84.3],['MoGe-2',15.27,79.7],['MoGe-3',15.79,78.3]]],
 ['Video depth','Sequence-level affine alignment · Table 1b',[['AnyGeo',10.53,92.4],['TTT3R',12.42,88.9],['MapAnything',12.99,88.8],['CUT3R',13.42,87.4]]]
];
const poseData=[
 ['SE(3)','TUM RGB-D','Sitting and walking · Average over eight sequences · Table 2',[['AnyGeo',.019],['ViPE',.024],['MapAnything',.037],['TTT3R',.045]]],
 ['SE(3)','7Scenes','Table 3',[['AnyGeo',.101,25.12],['ViPE',.106,24.34],['Pi3X',.126,14.17],['Point3R',.318,1.53]]],
 ['SE(3)','NRGBD','Table 3',[['AnyGeo',.273,90.45],['ViPE',.362,90.53],['Pi3X',.364,51.20],['MapAnything',.430,25.40]]],
 ['Sim(3)','7Scenes','Table 4',[['AnyGeo',.064,61.88],['LingBot-Map',.083,54.39],['VGGT-Ω',.107,54.00],['MapAnything',.135,36.29]]],
 ['Sim(3)','NRGBD','Table 4',[['AnyGeo',.012,96.75],['LingBot-Map',.058,77.65],['VGGT-Ω',.184,76.37],['MapAnything',.257,59.81]]],
 ['Sim(3)','Sintel','Native scene units · Table 4',[['AnyGeo',.061,67.23],['VGGT-Ω',.065,61.40],['Pi3',.077,43.16],['LingBot-Map',.119,30.26]]]
];
function comparison(title,rows,metric,secondary,depth=false){
 const max=depth?16:Math.max(...rows.map(r=>r[1]));
 const best=Math.max(...rows.map(r=>r[2]));
 return '<table aria-label="'+title+'"><thead><tr><th>Method</th><th>'+metric+' ↓</th>'+(secondary?'<th>'+secondary+' ↑</th>':'')+'</tr></thead><tbody>'+
 rows.map(([m,v,a])=>'<tr><th scope="row">'+m+'</th><td><div><i style="width:'+v/max*100+'%"></i></div>'+v.toFixed(depth?2:3)+'</td>'+(secondary?'<td class="'+(a===best?'best':'')+'">'+a.toFixed(depth?1:2)+'</td>':'')+'</tr>').join('')+'</tbody></table>';
}
$('#depth').innerHTML=depthData.map(([name,note,rows])=>'<div><h3>'+name+'</h3><p>'+note+'</p>'+comparison(name,rows,'AbsRel (%)','δ₁ (%)',true)+'</div>').join('');
const pose=$('#pose');
const choices=document.createElement('div');choices.className='choices';
const panel=document.createElement('div');panel.setAttribute('aria-live','polite');
pose.append(choices,panel);
for (const [alignment,name,note,rows] of poseData){
 const btn=document.createElement('button');
 btn.innerHTML='<span>'+alignment+'</span>'+name;
 btn.onclick=()=>{
  for(const other of choices.children)other.setAttribute('aria-pressed',String(other===btn));
  panel.innerHTML='<p>'+name+' · '+alignment+' · '+note+'</p>'+comparison(alignment+' '+name,rows,name==='Sintel'?'ATE RMSE':'ATE RMSE (m)',rows[0].length===2?'':alignment==='SE(3)'?'AUC@5 (%)':'AUC@15 (%)');
 };
 choices.append(btn);
}
choices.firstChild.click();
const start=$('#start');
start.hidden=false;
start.onclick=()=>film.play().catch(()=>{start.hidden=true});
film.addEventListener('play',()=>start.hidden=true);
film.addEventListener('ended',()=>start.hidden=false);
