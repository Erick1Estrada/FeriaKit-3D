// X y Z recorren el suelo. El pequeño margen evita tocar las lamas de pared.
function centroCasilla(i,lado){
  const paso=(lado-.16)/lado;
  return {x:(i%lado-(lado-1)/2)*paso+.075,z:(Math.floor(i/lado)-(lado-1)/2)*paso+.075};
}
function casillaEn(x,z,lado){
  if(Math.max(Math.abs(x),Math.abs(z))>lado/2)return null;
  const indice=v=>Math.max(0,Math.min(lado-1,Math.floor((v-.075)*lado/(lado-.16)+lado/2)));
  return indice(z)*lado+indice(x);
}

function crearVisor(contenedor,mover,ayuda) {
  let render;
  try {render=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}
  catch(e){render=crearRenderCPU();if(!render)return null}
  render.setPixelRatio(Math.min(window.devicePixelRatio,2));
  const lienzo=render.domElement;
  contenedor.appendChild(lienzo);
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-3,3,3,-3,.1,60);
  const grupo=new THREE.Group(),muebles=new Map();
  scene.add(grupo,new THREE.HemisphereLight(0xffffff,0xe2eafa,2.15));
  const sol=new THREE.DirectionalLight(0xfff3de,2.2);
  sol.position.set(3,7,4);scene.add(sol);
  render.shadowMap.enabled=true;
  render.shadowMap.type=THREE.PCFSoftShadowMap;
  sol.castShadow=true;
  sol.shadow.mapSize.set(1024,1024);
  Object.assign(sol.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:18});
  sol.shadow.camera.updateProjectionMatrix();
  sol.shadow.normalBias=.012;
  const piso=new THREE.Mesh(new THREE.PlaneGeometry(16,16),new THREE.ShadowMaterial({opacity:.16}));
  piso.rotation.x=-Math.PI/2;piso.position.y=-.16;piso.receiveShadow=true;scene.add(piso);

  let lado=5,angulo=.66,elevacion=.55,gesto,pendiente,marca,padre=grupo;
  function dibujar(){
    const w=contenedor.clientWidth,h=contenedor.clientHeight;
    if(!w||!h)return;
    const vertical=lado*(Math.abs(Math.sin(angulo))+Math.abs(Math.cos(angulo)))*Math.sin(elevacion)+2.55*Math.cos(elevacion);
    const alto=Math.max(lado===5?7.35:5.55,vertical*1.18,(lado*1.43+.48)*h/w);
    camera.top=alto/2;camera.bottom=-alto/2;
    camera.right=alto*w/h/2;camera.left=-camera.right;
    const y=lado===5?.79:1.02;
    camera.position.set(10*Math.sin(angulo)*Math.cos(elevacion),y+10*Math.sin(elevacion),10*Math.cos(angulo)*Math.cos(elevacion));
    camera.lookAt(0,y,0);camera.updateProjectionMatrix();
    render.render(scene,camera);
  }
  new ResizeObserver(()=>{
    render.setSize(contenedor.clientWidth,contenedor.clientHeight);
    dibujar();
  }).observe(contenedor);

  // Proyectar el puntero sobre el suelo. Conservamos el desfase inicial para
  // que el mueble siga al cursor aunque se sujete desde su parte superior.
  const rayo=new THREE.Raycaster(),suelo=new THREE.Plane(new THREE.Vector3(0,1,0),0);
  function proyectar(e){
    const r=lienzo.getBoundingClientRect();
    rayo.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},camera);
    return rayo.ray.intersectPlane(suelo,new THREE.Vector3());
  }
  function apuntar(e){
    proyectar(e);
    return rayo.intersectObjects(grupo.children,true)[0]?.object.parent.userData.casilla;
  }
  function destacar(i){
    const {x,z}=centroCasilla(i,lado);
    marca.position.set(x,.026,z);
    marca.material.color.setHex(muebles.has(i)&&i!==gesto.origen?0xffbb53:0x37cfa5);
    ayuda(i===gesto.origen?'Suelta en otra posición':muebles.has(i)?'Suelta para intercambiar los muebles':'Suelta para colocar aquí');
  }
  lienzo.onpointerdown=e=>{
    if(gesto||e.button!==0||!e.isPrimary)return;
    const origen=apuntar(e),obj=muebles.get(origen);
    gesto={id:e.pointerId,x:e.clientX,y:e.clientY,origen,obj,destino:origen};
    lienzo.setPointerCapture(e.pointerId);
    if(obj){
      gesto.desfase=proyectar(e).sub(obj.position);
      grupo.add(marca);destacar(origen);
      obj.position.y=.08;dibujar();
    }
    lienzo.style.cursor='grabbing';
  };
  function desplazar(e){
    const g=gesto;
    if(!g.obj){
      angulo-=(e.clientX-g.x)*.012;
      elevacion=Math.max(.15,Math.min(1.45,elevacion+(e.clientY-g.y)*.009));
      g.x=e.clientX;g.y=e.clientY;
    }else{
      const v=proyectar(e).sub(g.desfase);
      g.destino=casillaEn(v.x,v.z,lado);
      if(g.destino===null){
        grupo.remove(marca);ayuda('Fuera del stand · Suelta para cancelar');
      }else{
        g.obj.position.set(v.x,.08,v.z);
        grupo.add(marca);destacar(g.destino);
      }
    }
  }
  lienzo.onpointermove=e=>{
    if(!gesto){
      if(!e.buttons)lienzo.style.cursor=apuntar(e)!==undefined?'move':'grab';
      return;
    }
    if(gesto.id!==e.pointerId)return;
    desplazar(e);cancelAnimationFrame(pendiente);pendiente=requestAnimationFrame(dibujar);
  };
  function terminar(e,aceptar=false){
    const g=gesto;
    if(!g||e&&e.pointerId!==g.id)return;
    if(aceptar)desplazar(e);
    gesto=null;
    if(lienzo.hasPointerCapture(g.id))lienzo.releasePointerCapture(g.id);
    lienzo.style.cursor='grab';
    if(g.obj){
      grupo.remove(marca);
      const {x,z}=centroCasilla(g.origen,lado);
      g.obj.position.set(x,0,z);ayuda();
      if(aceptar&&g.destino!==null&&g.destino!==g.origen)return mover(g.origen,g.destino);
    }
    dibujar();
  }
  lienzo.onpointerup=e=>terminar(e,true);
  lienzo.onlostpointercapture=lienzo.onpointercancel=e=>terminar(e);
  window.addEventListener('keydown',e=>{if(e.key==='Escape')terminar()});
  window.addEventListener('blur',()=>terminar());

  // Cada mueble agrupa sus geometrías locales para moverlas juntas.
  function objeto(geometria,color,x,y,z){
    const m=new THREE.Mesh(geometria,new THREE.MeshStandardMaterial({color}));
    m.castShadow=true;m.receiveShadow=true;m.position.set(x,y,z);padre.add(m);return m;
  }
  function caja(x,y,z,w,h,d,c){return objeto(new THREE.BoxGeometry(w,h,d),c,x,y,z)}
  function cilindro(x,y,z,r,h,c){return objeto(new THREE.CylinderGeometry(r,r*.94,h,24),c,x,y,z)}
  marca=caja(0,0,0,.91,.018,.91,0x37cfa5);grupo.remove(marca);
  function mueble(p,t){
    const metal=0x243d4c,crema=0xffedc7,madera=t.madera,tela=t.frente;
    switch(p.modelo){
      case 'barra':{
        const s=p.id==='M02'?.72:1;
        caja(0,.095,0,s*.79,.16,.39,metal);
        caja(0,.55,0,s*.84,.85,.44,tela);
        caja(0,1.01,0,s*.92,.09,.53,madera);
        for(let k=-2;k<=2;k++)caja(k*.12*s,.55,.23,.025,.56,.02,crema);
        break;
      }
      case 'asiento':
        cilindro(0,.05,0,.19,.07,metal);cilindro(0,.38,0,.035,.7,metal);
        cilindro(0,.75,0,.24,.11,madera);break;
      case 'silla':
        for(const x of [-.2,.2])for(const z of [-.2,.2])caja(x,.24,z,.042,.46,.042,metal);
        caja(0,.48,0,.53,.085,.53,madera);
        caja(0,.7,-.225,.53,.45,.07,tela);break;
      case 'butaca':
        caja(0,.14,0,.68,.23,.63,metal);
        caja(0,.34,0,.74,.24,.72,crema);
        caja(0,.61,-.31,.86,.64,.17,tela);
        for(const x of [-.37,.37])caja(x,.44,0,.14,.46,.76,tela);
        break;
      case 'mesa':
        cilindro(0,.046,0,.27,.06,metal);cilindro(0,.4,0,.055,.75,metal);
        cilindro(0,.77,0,.44,.07,madera);break;
      case 'estante':
        for(const x of [-.39,.39])for(const z of [-.16,.16])caja(x,.91,z,.041,1.8,.041,metal);
        for(let i=0;i<5;i++)caja(0,.1+i*.42,0,.86,.055,.39,madera);
        for(let i=0;i<4;i++)for(let j=0;j<3;j++)caja((i%2?.13:-.29)+.09*j,.27+i*.42,0,.072,.28-j*.03,.23,[tela,crema,0xec8460][j]);
        break;
      case 'pantalla':
        caja(0,.045,0,.63,.065,.4,metal);caja(0,.71,0,.091,1.34,.08,metal);
        caja(0,1.45,0,.9,.56,.085,0x162832);
        caja(0,1.45,.046,.84,.49,.012,0x12436e);
        for(let i=0;i<5;i++)caja(-.28+i*.14,1.28+i*.03,.06,.08,.09+i*.06,.016,i===4?0xffad4a:0x60f1ce);
        break;
      case 'folletero':
        caja(0,.044,0,.5,.055,.41,metal);caja(0,.69,-.085,.07,1.33,.07,metal);
        for(let i=0;i<3;i++){
          caja(0,.5+.36*i,0,.46,.31,.045,crema).rotation.x=-.27;
          caja(0,.42+.36*i,.083,.5,.12,.041,i===1?madera:tela);
        }break;
      case 'lampara':
        cilindro(0,.04,0,.21,.05,metal);cilindro(0,.85,0,.026,1.65,metal);
        objeto(new THREE.CylinderGeometry(.17,.32,.45,24),0xffdaa0,0,1.68,0);
        cilindro(0,1.46,0,.319,.036,madera);break;
      case 'arbol':
        cilindro(0,.24,0,.26,.45,crema);cilindro(0,.97,0,.057,1.07,0x966540);
        for(const [x,y,r,c] of [[0,1.78,.34,0x559b49],[-.18,1.44,.26,0x267454],[.16,1.52,.26,0x75af52]])
          objeto(new THREE.SphereGeometry(r,12,9),c,x,y,0);
        break;
      case 'planta':
        cilindro(0,.22,0,.18,.44,0xe4a37d);
        for(let i=-2;i<=2;i++){
          const hoja=objeto(new THREE.SphereGeometry(.12,12,10),i%2?0x267454:0x589447,i*.09,.73,0);
          hoja.scale.set(.6,3.5,1);hoja.rotation.z=-i*.29;
        }
    }
  }
  function actualizar(piezas,t,orden,tamano){
    terminar();
    grupo.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}});
    grupo.clear();muebles.clear();lado=tamano;padre=grupo;
    caja(0,-.083,0,lado+.08,.14,lado+.08,0x1d3746);
    for(let i=0;i<4*lado;i++)caja(i*.25-lado/2+.125,0,0,.246,.028,lado,i%2?0xeddac0:0xe5cdaa);
    const productos=piezas.map(id=>catalogo.find(a=>a.id===id));
    const [fondo,lateral]=tramos(productos.filter(p=>p.modelo==='panel').length,lado);
    const borde=-lado/2+.035;
    for(let i=0;i<fondo;i++){
      const x=.5+i-lado/2,ancho=i===0?.86:.99;
      caja(x,1.19,borde,ancho,2.36,.065,t.pared);
      caja(x,2.4,borde,ancho+.012,.055,.077,t.madera);
      caja(x,.28,borde+.04,ancho-.01,.47,.04,t.frente);
    }
    for(let i=0;i<lateral;i++){
      const z=.5+i-lado/2;
      caja(borde,1.19,z,.065,2.36,.92,0xf0f4ef);
      caja(borde,2.4,z,.077,.055,.932,t.madera);
      for(let j=-3;j<=3;j++)caja(borde+.05,1.17,z+j*.124,.04,2.29,.043,t.madera);
    }
    if(fondo>=2){
      const rotulo=document.createElement('canvas');
      rotulo.width=768;rotulo.height=240;
      const ctx=rotulo.getContext('2d');
      ctx.fillStyle='white';ctx.font='bold 170px Arial';ctx.textAlign='center';
      ctx.fillText('FeriaKit',384,182);
      const tex=new THREE.CanvasTexture(rotulo);
      tex.colorSpace=THREE.SRGBColorSpace;
      const cartel=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.53),new THREE.MeshBasicMaterial({map:tex,transparent:true}));
      cartel.position.set((fondo-lado)/2,1.65,borde+.055);
      grupo.add(cartel);
    }
    let n=0;
    for(const p of productos){
      if(p.modelo==='panel')continue;
      const casilla=orden[n++],{x,z}=centroCasilla(casilla,lado);
      padre=new THREE.Group();padre.userData.casilla=casilla;
      padre.position.set(x,0,z);grupo.add(padre);muebles.set(casilla,padre);
      mueble(p,t);
    }
    padre=grupo;dibujar();
  }
  return {actualizar,cancelar:()=>terminar(),captura(){dibujar();return lienzo.toDataURL()},centrar(){terminar();angulo=.66;elevacion=.55;dibujar()}};
}
if(typeof module!=='undefined')module.exports={centroCasilla,casillaEn};
