const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const previews=[...document.querySelectorAll('article video')];
let playClips=!reduce.matches, playStages=playClips, stage=0,elapsed=0,previous=0;
const stages=[...document.querySelectorAll('.stages button')];
const diagram=$('.diagram');
const text=[
 'AnyGeo predicts metric depth for individual keyframes. These depth maps anchor the scale of the reconstruction.',
 'Bundle adjustment combines reprojection error with metric depth constraints. If intrinsics, depth or poses are known, the optimizer solves only for the unknowns.',
 'The same weights now process video with refined camera intrinsics. Correspondences align features, and visibility gates determine which details to reuse.',
 'The camera poses place each depth map in a common coordinate system. The result is a dense reconstruction at real-world scale.'
];
function choose(buttons,index){
 buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)));
}
function displayStage(n){
 stage=n;elapsed=0;
 choose(stages,n);$('#explain').textContent=text[n];
 [...diagram.querySelectorAll('g')].forEach((g,i)=>g.classList.toggle('active',i===n));
 diagram.style.setProperty('--focus',[2,36,71,98][n]+'%');
}
const visible=new Set();
function update(){
 const moving=visible.has($('#machine'))&&!document.hidden&&playStages;
 diagram.classList.toggle('running',moving);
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
stages.forEach((btn,i)=>btn.onclick=()=>{playStages=false;displayStage(i);update()});
$('#cycle').onclick=()=>{playStages=!playStages;update()};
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
