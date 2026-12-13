// Tres ejes en metros. X es ancho, Y altura y Z profundidad.
// El orden de colocación define un conjunto de anclajes sin superposiciones.
function posiciones(piezas,orden) {
  let pared=0, centro=0;
  // Las nueve posiciones dejan paso a las lamas del muro lateral.
  const lugares=[];
  for(const z of [-1.02,-.13,.86]){
    for(const x of [-.925,.05,1.025]) lugares.push([x,z]);
  }
  return piezas.map(id=>{
    const p=catalogo.find(a=>a.id===id);
    if(p.modelo==='panel'){
      const i=pared++;
      return {p,x:i<3?i-1:-1.465,z:i<3?-1.465:i-4,giro:i>=3};
    }
    const [x,z]=lugares[orden[centro++]];
    return {p,x,z,giro:false};
  });
}

function crearVisor(contenedor) {
  // Si falla WebGL, dibujar la misma geometría con la CPU.
  let render;
  try { render=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}); }
  catch(e) { render=crearRenderCPU();if(!render)return null; }
  render.setPixelRatio(Math.min(window.devicePixelRatio,2));
  contenedor.appendChild(render.domElement);
  const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera(-3,3,3,-3,0.1,60);
  const grupo=new THREE.Group();
  scene.add(grupo,new THREE.HemisphereLight(0xffffff,0xe2eafa,2.15));
  const sol=new THREE.DirectionalLight(0xfff3de,2.2);
  sol.position.set(3,7,4); scene.add(sol);
  // Una luz dirigida dibuja sombras del mobiliario sobre el suelo.
  render.shadowMap.enabled=true;
  render.shadowMap.type=THREE.PCFSoftShadowMap;
  sol.castShadow=true;
  sol.shadow.mapSize.set(1024,1024);
  Object.assign(sol.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.1,far:18});
  sol.shadow.camera.updateProjectionMatrix();
  sol.shadow.normalBias=.012;
  const piso=new THREE.Mesh(new THREE.PlaneGeometry(16,16),new THREE.ShadowMaterial({opacity:.16}));
  piso.rotation.x=-Math.PI/2;piso.position.y=-.16;piso.receiveShadow=true;scene.add(piso);
  // Una órbita mantiene la mirada en el centro del stand.
  let angulo=.66,elevacion=.48,anterior,pendiente;
  function dibujar(){
    const w=contenedor.clientWidth,h=contenedor.clientHeight;
    if(!w||!h)return;
    const alto=Math.max(5.45,5.1*h/w);
    camera.top=alto/2;camera.bottom=-alto/2;
    camera.right=alto*w/h/2;camera.left=-camera.right;
    camera.position.set(10*Math.sin(angulo)*Math.cos(elevacion),1.05+10*Math.sin(elevacion),10*Math.cos(angulo)*Math.cos(elevacion));
    camera.lookAt(0,1.05,0);camera.updateProjectionMatrix();
    render.render(scene,camera);
  }
  new ResizeObserver(()=>{
    render.setSize(contenedor.clientWidth,contenedor.clientHeight);
    dibujar();
  }).observe(contenedor);
  const lienzo=render.domElement;
  lienzo.onpointerdown=e=>{anterior=e;lienzo.setPointerCapture(e.pointerId)};
  lienzo.onpointermove=e=>{
    if(!anterior)return;
    angulo-=(e.clientX-anterior.clientX)*.012;
    elevacion=Math.max(.1,Math.min(1.45,elevacion+(e.clientY-anterior.clientY)*.009));
    anterior=e;cancelAnimationFrame(pendiente);pendiente=requestAnimationFrame(dibujar);
  };
  lienzo.onlostpointercapture=()=>anterior=null;

  // Las mismas geometrías elementales sirven para todos los acabados.
  function objeto(geometria,color,x,y,z){
    const m=new THREE.Mesh(geometria,new THREE.MeshStandardMaterial({color}));
    m.castShadow=true;m.receiveShadow=true;m.position.set(x,y,z);grupo.add(m);return m;
  }
  function caja(x,y,z,w,h,d,c){return objeto(new THREE.BoxGeometry(w,h,d),c,x,y,z)}
  function cilindro(x,y,z,r,h,c){return objeto(new THREE.CylinderGeometry(r,r*.94,h,32),c,x,y,z)}
  function actualizar(piezas,t,orden){
    // Liberar la geometría anterior para que los cambios repetidos no acumulen memoria.
    grupo.children.forEach(m=>{m.geometry.dispose();m.material.map?.dispose();m.material.dispose()});
    grupo.clear();
    caja(0,-.083,0,3.08,.14,3.08,0x1d3746);
    for(let i=0;i<12;i++)caja(i*.25-1.375,0,0,.246,.028,3,i%2?0xeddac0:0xe5cdaa);
    for(const {p,x,z,giro} of posiciones(piezas,orden)){
      if(p.modelo==='panel'){
        const ancho=giro ? .065 : (x===-1 ? .86 : .99), fondo=giro ? .92 : .065;
        caja(x,1.19,z,ancho,2.36,fondo,giro?0xf0f4ef:t.pared);
        caja(x,2.4,z,ancho+.012,.055,fondo+.012,t.madera);
        // Las lamas verticales dan relieve a los paneles laterales.
        if(giro) for(let i=-3;i<=3;i++)caja(x+.05,1.17,z+i*.124,.04,2.29,.043,t.madera);
        else{
          caja(x,.28,z+.04,ancho-.01,.47,.04,t.frente);
          if(x===0){
            // El letrero se genera localmente como una textura de alta resolución.
            const rotulo=document.createElement('canvas');
            rotulo.width=768;rotulo.height=240;
            const ctx=rotulo.getContext('2d');
            ctx.fillStyle='white';ctx.font='bold 170px Arial';ctx.textAlign='center';
            ctx.fillText('FeriaKit',384,182);
            const tex=new THREE.CanvasTexture(rotulo);
            tex.colorSpace=THREE.SRGBColorSpace;
            const cartel=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.53),new THREE.MeshBasicMaterial({map:tex,transparent:true}));
            cartel.position.set(0,1.65,z+.055);
            grupo.add(cartel);
          }
        }
      }else if(p.modelo==='barra'){
        const escala=p.id==='M02' ? .72 : 1;
        caja(x,.095,z,escala*.79,.16,.39,0x213642);
        caja(x,.55,z,escala*.84,.85,.44,t.frente);
        caja(x,1.01,z,escala*.92,.09,.53,t.madera);
        for(let k=-2;k<=2;k++)caja(x+k*.12*escala,.55,z+.23,.025,.56,.02,0xf9e7be);
      }else if(p.modelo==='asiento'){
        cilindro(x,.05,z,.19,.07,0x263f52);cilindro(x,.38,z,.035,.70,0x435769);
        cilindro(x,.75,z,.24,.11,t.madera);
      }else{
        cilindro(x,.22,z,.18,.44,0xe4a37d);
        for(let i=-2;i<=2;i++){
          const hoja=objeto(new THREE.SphereGeometry(.12,12,10),i%2?0x267454:0x589447,x+i*.09,.73,z);
          hoja.scale.set(.6,3.5,1);hoja.rotation.z=-i*.29;
        }
      }
    }
    dibujar();
  }
  return {actualizar,captura(){dibujar();return lienzo.toDataURL()},centrar(){angulo=.66;elevacion=.48;dibujar()}};
}
