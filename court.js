(async()=>{
const canvas=$('canvas'),gl=canvas.getContext('webgl',{alpha:false,antialias:false});
if(!gl)return;
const program=gl.createProgram();
function shader(type,source){
 const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
 gl.attachShader(program,s)
}
shader(gl.VERTEX_SHADER,`
attribute vec3 pos,col;
uniform vec3 view;
varying lowp vec3 color;
void main(){
 vec3 center=vec3(2.25,-0.25,10.);
 vec3 q=pos*.001-center;
 vec2 c=cos(view.xy),s=sin(view.xy);
 q.xz=mat2(c.x,-s.x,s.x,c.x)*q.xz;
 q.yz=mat2(c.y,-s.y,s.y,c.y)*q.yz;
 vec3 p=q+center;
 vec2 xy=1640.*p.xy/p.z+vec2(535.,371.);
 gl_Position=vec4(xy.x/960.-1.,1.-xy.y/330.,(p.z-15.)/20.,1.);
 gl_PointSize=max(1.8,view.z);
 color=col;
}`);
shader(gl.FRAGMENT_SHADER,`varying lowp vec3 color;void main(){gl_FragColor=vec4(color,1.);}`);
gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
gl.useProgram(program);
const data=await (await fetch('media/court.bin')).arrayBuffer();
if(data.byteLength<4800000||data.byteLength%10)return;
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
function attrib(name,type,norm,offset){
 const id=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,3,type,norm,10,offset)
}
attrib('pos',gl.SHORT,false,0);attrib('col',gl.UNSIGNED_BYTE,true,6);
gl.enable(gl.DEPTH_TEST);gl.clearColor(1,1,1,1);
const view=gl.getUniformLocation(program,'view'),pause=$('#pause');
let yaw=0,pitch=0,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,drag,frame,prev=0,phase=0;
function draw(){
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform3f(view,yaw,pitch,canvas.width*4.2/1920);
 gl.drawArrays(gl.POINTS,0,data.byteLength/10)
}
function loop(now){
 if(!auto||!visible)return;
 frame=requestAnimationFrame(loop);
 if(now-prev<40)return;
 const d=Math.min(60,now-prev)*.00055;prev=now;
 yaw+=.042*(Math.sin(phase+d)-Math.sin(phase));phase+=d;
 yaw=Math.max(-.082,Math.min(.082,yaw));draw()
}
function run(on){auto=on;pause.textContent=on?'Pause':'Play';cancelAnimationFrame(frame);if(on&&visible)frame=requestAnimationFrame(loop)}
function move(x,y){run(false);yaw=Math.max(-.082,Math.min(.082,x));pitch=Math.max(-.032,Math.min(.032,y));draw()}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch];run(false)};
canvas.onpointermove=e=>{if(drag)move(drag[2]+(e.clientX-drag[0])*.00065,drag[3]+(e.clientY-drag[1])*.00055)};
canvas.onlostpointercapture=()=>drag=null;
canvas.onkeydown=e=>{const delta={ArrowLeft:[-.02,0],ArrowRight:[.02,0],ArrowUp:[0,-.01],ArrowDown:[0,.01],Home:[-yaw,-pitch]}[e.key];if(delta){e.preventDefault();move(yaw+delta[0],pitch+delta[1])}};
pause.onclick=()=>run(!auto);$('#reset').onclick=()=>{phase=0;move(0,0)};
canvas.onwebglcontextlost=()=>{run(false);canvas.hidden=$('#controls').hidden=true};
function resize(){canvas.width=Math.min(2560,Math.round($('#viewer').clientWidth*devicePixelRatio));canvas.height=Math.round(canvas.width*660/1920);gl.viewport(0,0,canvas.width,canvas.height);draw()}
resize();canvas.hidden=$('#controls').hidden=false;
new ResizeObserver(resize).observe($('#viewer img'));
new IntersectionObserver(([e])=>{visible=e.isIntersecting;run(auto)}).observe(canvas);
run(auto)
})().catch(()=>{document.querySelector('canvas').hidden=true});
