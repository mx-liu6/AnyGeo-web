const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const previews=[...document.querySelectorAll('article video')];
let playClips=!reduce.matches, playStages=playClips, stage=0,elapsed=0,previous=0;
const stages=[...document.querySelectorAll('.stages button')];
const diagram=$('.diagram');
const titles=['Recover scale from one frame','Estimate the camera motion','Carry detail across frames','Bring the views together'];
const text=[
 'AnyGeo estimates metric depth for each keyframe. The inverse depth view shows the player against the more distant court.',
 'The player moves, but the court stays still. Bundle adjustment uses correspondences and metric depth to refine camera poses and intrinsics, keeping known parameters fixed.',
 'The same network processes the stream using the refined intrinsics. It aligns features across views and reuses details that remain visible.',
 'Each camera pose places a depth map in a shared coordinate system. Here, five moments of one rally appear together at the same scale.'
];
function choose(buttons,index){
 buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)));
}
function displayStage(n){
 stage=n;elapsed=0;
 choose(stages,n);$('#explain').textContent=text[n];
 $('#step').textContent='0'+(n+1)+' / 04';
 $('#stageTitle').textContent=titles[n];
 diagram.querySelectorAll('figure').forEach((fig,i)=>{
  fig.classList.toggle('current',i===n);fig.setAttribute('aria-hidden',String(i!==n));
 });
}
const visible=new Set();
function update(){
 const moving=visible.has($('#machine'))&&!document.hidden&&playStages;
 diagram.classList.toggle('running',moving);
 $("#cycle").classList.toggle("off",!playStages);$("#clips").classList.toggle("off",!playClips);
 $('#cycle').textContent=playStages?'Pause animation':'Play animation';
 $('#clips').textContent=playClips?'Pause previews':'Play previews';
 previews.forEach(v=>{
  if(playClips&&!document.hidden&&visible.has(v)){v.muted=true;v.play().catch(()=>{})}
  else v.pause();
 });
 previous=performance.now();
}
setInterval(()=>{
 const now=performance.now();
 if(diagram.classList.contains('running')){
  elapsed+=now-previous;
  if(elapsed>=6200)displayStage((stage+1)%4);
 }
 previous=now;
},120);
stages.forEach((btn,i)=>btn.onclick=()=>{diagram.classList.add('manual');playStages=false;displayStage(i);update()});
$('#cycle').onclick=()=>{diagram.classList.remove('manual');playStages=!playStages;update()};
$('#clips').onclick=()=>{playClips=!playClips;update()};
displayStage(0);update();
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries)entry.isIntersecting?visible.add(entry.target):visible.delete(entry.target);
 update();
},{threshold:.18});
[...previews,$('#machine')].forEach(el=>observer.observe(el));
document.addEventListener('visibilitychange',update);
reduce.addEventListener('change',()=>{playClips=playStages=!reduce.matches;update()});
const collections=[
 [[4,'Apartment'],[5,'Dining area'],[6,'Living room'],[9,'Room layout']],
 [[1,'Street network'],[3,'Forest road'],[2,'Valley']],
 [[7,'Indoor motion'],[8,'Outdoor motion']]
];
const filters=[...document.querySelectorAll('.filters button')];
function showScenes(n){
 choose(filters,n);
 const scenes=$('#scenes');scenes.dataset.group=n;
 scenes.innerHTML=collections[n].map(([id,label])=>'<button class="zoom"><img src="media/scene-'+id+'.webp" alt="'+label+' point cloud"><span>'+label+'</span></button>').join('');
}
filters.forEach((btn,i)=>btn.onclick=()=>showScenes(i));showScenes(0);
