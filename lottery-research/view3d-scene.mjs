import {CHAMBER_CENTERS, CHAMBER_Y, CHAMBER_RADIUS, BALL_RADIUS, mapBall, outletDigit} from "./view3d-state.mjs";
import {createChamberPhysics} from "./chamber-physics.mjs?v=pi-motion";
import {createStudioEnvironment,createBrushedTexture,studioPalette} from "./studio-materials.mjs";

// Everything in this file is a read-only representation of the existing UI.
export function createMachineScene(T, mount, source, onFailure) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x14253e);
  const camera = new T.PerspectiveCamera(35,1,0.1,70);
  const renderer = new T.WebGLRenderer({antialias:true, alpha:false, powerPreference:"low-power"});
  const canvas = renderer.domElement;
  const resources = new Set();
  let closed = false;
  let pending = 0;
  let observer, resizeObserver;
  let physicsEngine=null, physical=null, physicalRun=null, physicsFailure=null;
  const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)");
  const track = value => (resources.add(value),value);
  const material = options => track(new T.MeshStandardMaterial(options));
  const mesh = (geometry, mat, parent, x=0,y=0,z=0) => {
    const object = new T.Mesh(geometry,mat);
    object.position.set(x,y,z);
    parent.add(object);
    return object;
  };
  const box = (w,h,d,mat,parent,x,y,z) =>
    mesh(track(new T.BoxGeometry(w,h,d)),mat,parent,x,y,z);
  const cylinder = (r1,r2,h,mat,parent,x,y,z) =>
    mesh(track(new T.CylinderGeometry(r1,r2,h,32)),mat,parent,x,y,z);
  const ring = (radius,tube,mat,parent,x,y,z) =>
    mesh(track(new T.TorusGeometry(radius,tube,10,48)),mat,parent,x,y,z);
  const views = {
    front:[0,3.3,13.5],
    left:[-8,4,11.5],
    right:[8,4,11.5],
    top:[5.5,8.5,12]
  };
  const colors = [0xef464b,0xf3bf34,0x399de7];
  const glassParts=[];
  let studioLights,environmentTarget,quality="balanced";
  const balls = [];
  const outlets = [];
  const airflowTrails = [];
  const airflowParticles = [];
  const fanAssemblies = [];
  const outletGates = [];
  const model = new T.Group();
  scene.add(model);

  function labelTexture(text, fg, bg=null) {
    const sheet = document.createElement("canvas");
    sheet.width=256;
    sheet.height=128;
    const ctx=sheet.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,256,128);}
    ctx.font="bold 78px sans-serif";
    ctx.fillStyle=fg;
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.fillText(text,128,64);
    const texture=track(new T.CanvasTexture(sheet));
    texture.colorSpace=T.SRGBColorSpace;
    return texture;
  }
  function plate(text,fg,bg,w,h,x,y,z,parent=model) {
    const mat=track(new T.MeshBasicMaterial({map:labelTexture(text,fg,bg),transparent:!bg,depthWrite:false}));
    const obj=mesh(track(new T.PlaneGeometry(w,h)),mat,parent,x,y,z);
    return obj;
  }
  function digitSprite(digit) {
    const mat=track(new T.SpriteMaterial({
      map:labelTexture(String(digit),"#102133","#f8faf5"),
      depthTest:true,transparent:false
    }));
    const sprite=new T.Sprite(mat);
    sprite.scale.set(.17,.085,1);
    return sprite;
  }
  function makeBall(colorMaterial,digit) {
    const group=new T.Group();
    const sphere=mesh(ballGeometry,colorMaterial,group);
    sphere.castShadow=false;
    const label=digitSprite(digit);
    group.add(label);
    label.position.z=BALL_RADIUS+.012;
    model.add(group);
    return group;
  }
  function updateLabels(group) {
    // Keep the numbered tag on the camera-facing side of the sphere.
    const direction=new T.Vector3().subVectors(camera.position,group.position).normalize();
    group.children[1].position.copy(direction.multiplyScalar(BALL_RADIUS+.012));
  }

  const brushed=track(createBrushedTexture(T));
  const steel=material({color:0xb5c5d0,metalness:.83,roughness:.56,roughnessMap:brushed,envMapIntensity:1.1});
  const dark=material({color:0x243849,metalness:.48,roughness:.43});
  const trim=material({color:0xd3e1e9,metalness:.88,roughness:.22,envMapIntensity:1.2});
  const rubber=material({color:0x101b25,roughness:.83});
  const glass=track(new T.MeshPhysicalMaterial({color:0xb7e8ff,transparent:true,opacity:.17,
    roughness:.16,metalness:0,clearcoat:.65,clearcoatRoughness:.1,depthWrite:false,side:T.FrontSide}));
  const opticalGlass=track(new T.MeshPhysicalMaterial({color:0xe6f5ff,transmission:.96,
    opacity:1,transparent:false,roughness:.085,metalness:0,ior:1.45,thickness:.025,
    envMapIntensity:.95,side:T.FrontSide}));
  function setQuality(mode){
    if(!["balanced","high"].includes(mode))throw RangeError("Invalid material quality");
    quality=mode;
    for(const part of glassParts)part.material=mode==="high"?opticalGlass:glass;
    mount.dataset.materialQuality=mode;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mode==="high"?1.25:1.5));
    schedule();
  }
  const ballGeometry=track(new T.SphereGeometry(BALL_RADIUS,24,16));

  function setupStage() {
    const floor=box(19,.15,15,material({color:0x1d3550,roughness:.65}),scene,0,-.32,0);
    floor.receiveShadow=false;
    const stripe=material({color:0x2d6685,metalness:.45,roughness:.28});
    box(8.9,.045,4.0,stripe,scene,0,-.20,0);
    box(8.5,.06,3.8,dark,scene,0,-.16,0);
    box(8.15,.30,3.6,dark,model,0,-.05,0);
    box(7.9,.14,3.3,trim,model,0,.13,0);
    box(7.5,.94,2.25,steel,model,0,.67,0);
    box(7.25,.12,2.42,trim,model,0,1.18,0);
    box(7.4,.15,1.9,steel,model,0,3.75,0);
    for(const x of [-3.58,3.58]) {
      box(.13,2.62,.18,steel,model,x,2.46,-.8);
      box(.13,2.62,.18,steel,model,x,2.46,.8);
    }
    for(const x of [-3.45,3.45]) {
      cylinder(.16,.20,.15,rubber,model,x,-.24,.85);
      cylinder(.16,.20,.15,rubber,model,x,-.24,-.85);
    }
    for(const x of [-2.45,2.45]) {
      box(1.60,.54,.09,dark,model,x,.68,1.16);
      for(let i=0;i<7;i++)box(1.4,.022,.03,trim,model,x,.48+i*.06,1.22);
    }
    box(1.45,.57,.09,rubber,model,0,.68,1.16);
    plate("3D","#a5f0de","#102e38",.88,.44,0,.72,1.22);
    for(let i=0;i<3;i++){
      cylinder(.045,.045,.035,material({color:colors[i],emissive:colors[i],emissiveIntensity:.18}),model,-.18+i*.18,.40,1.24).rotation.x=Math.PI/2;
    }
    plate("TOPAZE","#e8f6fc","#263d50",1.95,.32,0,3.76,1.02);
  }

  function setupFan(index) {
    const fan = new T.Group();
    fan.position.set(CHAMBER_CENTERS[index],1.43,0);
    model.add(fan);
    cylinder(.105,.105,.075,trim,fan,0,0,0);
    for(let blade=0;blade<5;blade++){
      const vane=box(.085,.028,.34,steel,fan,0,.045,.20);
      vane.rotation.y=blade*Math.PI*2/5;
    }
    const guard=ring(.43,.018,trim,model,CHAMBER_CENTERS[index],1.43,0);
    guard.rotation.x=Math.PI/2;
    fanAssemblies.push(fan);
  }

  function setupAirflow(index) {
    const x=CHAMBER_CENTERS[index];
    const trailMaterial=track(new T.MeshBasicMaterial({
      color:0x8cecff,transparent:true,opacity:.19,depthWrite:false,
      blending:T.AdditiveBlending
    }));
    const particleMaterial=material({
      color:0x9cecff,emissive:0x287fa8,emissiveIntensity:.9,
      roughness:.25,metalness:.05
    });
    const particleGeometry=track(new T.SphereGeometry(.026,8,6));
    for(let strand=0;strand<3;strand++){
      const points=[];
      for(let step=0;step<=64;step++){
        const t=step/64;
        const angle=t*Math.PI*3.4+strand*Math.PI*2/3;
        const radius=.40+.08*Math.sin(Math.PI*t);
        points.push(new T.Vector3(
          x+radius*Math.cos(angle),
          1.64+t*1.02,
          radius*Math.sin(angle)
        ));
      }
      const curve=new T.CatmullRomCurve3(points,false,"centripetal");
      const trail=mesh(track(new T.TubeGeometry(curve,72,.008,5,false)),
        trailMaterial,model);
      trail.visible=false;
      airflowTrails.push(trail);
      for(let particle=0;particle<4;particle++){
        const bead=mesh(particleGeometry,particleMaterial,model);
        bead.visible=false;
        airflowParticles.push({
          mesh:bead,curve,
          offset:particle/4+strand*.13+index*.07,
          speed:1.05+strand*.08+index*.025
        });
      }
    }
  }

  function setupChamber(index) {
    const x=CHAMBER_CENTERS[index];
    cylinder(.77,.88,.18,steel,model,x,1.31,0);
    cylinder(.43,.54,.22,dark,model,x,1.17,0);
    const shell=mesh(track(new T.SphereGeometry(CHAMBER_RADIUS,40,24)),glass,model,x,CHAMBER_Y,0);
    shell.renderOrder=5;
    glassParts.push(shell);
    ring(.97,.035,trim,model,x,CHAMBER_Y,0);
    const sideRing=ring(.97,.025,steel,model,x,CHAMBER_Y,0);
    sideRing.rotation.y=Math.PI/2;
    const channel=cylinder(.23,.23,.62,glass,model,x,3.34,0);
    channel.renderOrder=5;
    glassParts.push(channel);
    cylinder(.28,.28,.08,steel,model,x,3.04,0);
    cylinder(.28,.28,.08,trim,model,x,3.66,0);
    const ballMat=track(new T.MeshPhysicalMaterial({color:colors[index],roughness:.30,metalness:0,clearcoat:.50,clearcoatRoughness:.18}));
    const chamber=[];
    for(let digit=0;digit<10;digit++)chamber.push(makeBall(ballMat,digit));
    balls.push(chamber);
    const outlet=makeBall(ballMat,0);
    outlet.position.set(x,3.38,0);
    outlet.visible=false;
    outlets.push(outlet);
    const gate=ring(.30,.042,trim,model,x,3.08,0);
    gate.rotation.x=Math.PI/2;
    outletGates.push(gate);
    setupFan(index);
    setupAirflow(index);
    plate(String(index+1),"#eaf4fa","#254155",.48,.24,x,1.38,.81);
  }

  function setupLights() {
    const ambient=new T.HemisphereLight(0xe2f4ff,0x3e395b,1.6);
    scene.add(ambient);
    const light=(intensity,x,y,z)=>{
      const lamp=new T.DirectionalLight(0xffffff,intensity);
      lamp.position.set(x,y,z);scene.add(lamp);return lamp;
    };
    studioLights={ambient,key:light(2.5,-4,7,6),fill:light(1.7,-6,3,-4),
      rim:light(1.5,6,4,-3),warm:light(.75,2,5,8)};
    setLighting("studio");
    // Failed optional PMREM generation does not disable the base 3D view.
    try{
      environmentTarget=createStudioEnvironment(T,renderer);
      scene.environment=environmentTarget.texture;
      mount.dataset.environment="generated";
    }catch{
      mount.dataset.environment="direct-only";
    }
  }
  function setLighting(name){
    const p=studioPalette(name);
    scene.background.set(p.background);
    studioLights.ambient.color.set(p.ambient);
    studioLights.ambient.groundColor.set(p.ground);
    for(const key of ["key","fill","rim","warm"])studioLights[key].color.set(p[key]);
    renderer.toneMappingExposure=p.exposure;
    mount.dataset.studioLighting=name;
    schedule();
  }

  function releasePhysics(){
    physical?.dispose();physical=null;physicalRun=null;
    mount.dataset.physicsSteps="0";
  }
  function setPhysics(engine,onError){
    releasePhysics();
    physicsEngine=engine;
    physicsFailure=onError;
    mount.dataset.physicsEnabled=String(!!engine);
    schedule();
  }
  function physicalState(){
    const phase=source.dataset.visualPhase;
    if(!physicsEngine||reduceMotion.matches||!["mixing","paused"].includes(phase)){
      if(physical)releasePhysics();
      return null;
    }
    try{
      const run=source.dataset.visualRun;
      if(!physical||physicalRun!==run){
        releasePhysics();
        physical=createChamberPhysics(physicsEngine);
        physicalRun=run;
      }
      if(phase==="mixing")physical.advance(Number(source.dataset.visualElapsed));
      mount.dataset.physicsSteps=String(physical.steps);
      return physical.snapshot();
    }catch(error){
      const callback=physicsFailure;
      setPhysics(null,null);
      callback?.(error);
      return null;
    }
  }
  function updateAirflow(active,elapsed) {
    mount.dataset.airflowActive=String(active);
    for(const trail of airflowTrails)trail.visible=active;
    for(const particle of airflowParticles){
      particle.mesh.visible=active;
      if(!active)continue;
      const progress=((elapsed/1900)*particle.speed+particle.offset)%1;
      particle.mesh.position.copy(particle.curve.getPointAt(progress));
      const pulse=.68+.32*Math.sin(progress*Math.PI*2);
      particle.mesh.scale.setScalar(pulse);
    }
    fanAssemblies.forEach((fan,index)=>{
      fan.rotation.y=active?elapsed/1000*(10.5+index*.7):0;
    });
  }

  function sync() {
    const poses=physicalState();
    const phase=source.dataset.visualPhase;
    const active=!reduceMotion.matches&&(phase==="mixing"||phase==="paused");
    const elapsed=Math.max(0,Number(source.dataset.visualElapsed)||0);
    const chambers=source.querySelectorAll(".glass");
    const necks=source.querySelectorAll(".neck");
    for(let index=0;index<3;index++){
      const nodes=chambers[index].querySelectorAll(".ball");
      const revealed=outletDigit(necks[index].textContent);
      for(let digit=0;digit<10;digit++){
        const node=nodes[digit];
        const ball=balls[index][digit];
        ball.visible=node.style.visibility!=="hidden";
        const pose=revealed===null?poses?.[index]?.[digit]:null;
        ball.position.set(...(pose?pose.p:mapBall(index,digit,node.style.left,node.style.top)));
        if(pose)ball.children[0].quaternion.set(...pose.q);
        else if(active){
          const t=elapsed/1000;
          ball.children[0].rotation.set(
            t*(1.7+digit*.09),
            t*(2.1+index*.24),
            t*(1.1+digit*.035)
          );
        }else ball.children[0].quaternion.identity();
        if(ball.visible)updateLabels(ball);
      }
      const digit=outletDigit(necks[index].textContent);
      const outlet=outlets[index];
      outlet.visible=digit!==null;
      if(digit!==null){
        // Reuse the numbered texture of the selected chamber ball.
        outlet.children[1].material.map=balls[index][digit].children[1].material.map;
        updateLabels(outlet);
      }
      outletGates[index].position.y=digit===null?3.08:3.52;
    }
    updateAirflow(active,elapsed);
  }

  function schedule() {
    if(closed||pending)return;
    pending=requestAnimationFrame(()=>{
      pending=0;
      if(closed)return;
      try{
        sync();
        renderer.render(scene,camera);
      }catch(error){onFailure(error);}
    });
  }
  function resize() {
    if(closed)return;
    const w=mount.clientWidth,h=mount.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,quality==="high"?1.25:1.5));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    // Preserve all three chambers in a portrait/narrow viewport.
    camera.fov=camera.aspect<1.4?46:35;
    camera.updateProjectionMatrix();
    schedule();
  }
  function setView(name) {
    if(!Object.hasOwn(views,name))return;
    camera.position.set(...views[name]);
    camera.lookAt(0,1.85,0);
    schedule();
  }
  function lost(event) {
    event.preventDefault();
    onFailure(new Error("WebGL context lost"));
  }
  function dispose() {
    if(closed)return;
    closed=true;
    if(pending)cancelAnimationFrame(pending);
    observer?.disconnect();
    releasePhysics();
    physicsEngine=null;
    mount.dataset.physicsEnabled="false";
    resizeObserver?.disconnect();
    window.removeEventListener("resize",resize);
    canvas.removeEventListener("webglcontextlost",lost);
    scene.environment=null;
    environmentTarget?.dispose();
    for(const item of resources)item.dispose();
    renderer.dispose();
    canvas.remove();
  }

  try{
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.05;
    setupStage();
    for(let index=0;index<3;index++)setupChamber(index);
    mount.dataset.airflowTrails=String(airflowTrails.length);
    mount.dataset.airflowParticles=String(airflowParticles.length);
    setupLights();
    setQuality("balanced");
    mount.replaceChildren(canvas);
    setView("front");
    resize();
    // Render once synchronously before declaring the mode available.
    sync();
    renderer.render(scene,camera);
    observer=new MutationObserver(schedule);
    observer.observe(source,{subtree:true,attributes:true,attributeFilter:["style","data-visual-phase","data-visual-run","data-visual-elapsed"],childList:true,characterData:true});
    if(typeof ResizeObserver==="function"){
      resizeObserver=new ResizeObserver(resize);
      resizeObserver.observe(mount);
    }else window.addEventListener("resize",resize);
    canvas.addEventListener("webglcontextlost",lost);
    return {setView,setPhysics,setQuality,setLighting,dispose};
  }catch(error){
    dispose();
    throw error;
  }
}
