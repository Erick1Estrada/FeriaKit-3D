// Tres ejes en metros. X es ancho, Y altura y Z profundidad.
// El orden de colocación define un conjunto de anclajes sin superposiciones.
function posiciones(piezas) {
  let pared=0, centro=0;
  // Las nueve posiciones dejan paso a las lamas del muro lateral.
  const lugares=[];
  for(const z of [.86,-.13,-1.02]) {
    for(const x of [1.025,.05]) lugares.push([x,z]);
  }
  for(const z of [.86,-.13,-1.02]) lugares.push([-.925,z]);
  return piezas.map(id=>{
    const p=catalogo.find(a=>a.id===id);
    if(p.modelo==='panel'){
      const i=pared++;
      return {p,x:i<3?i-1:-1.465,z:i<3?-1.465:i-4,giro:i>=3};
    }
    const [x,z]=lugares[centro++];
    return {p,x,z,giro:false};
  });
}

function crearVisor(contenedor) {
  // La planta SVG sigue funcionando si el equipo no dispone de WebGL.
  let render;
  try { render=new THREE.WebGLRenderer({antialias:true,alpha:true}); }
  catch(e) { return null; }
  render.setPixelRatio(Math.min(window.devicePixelRatio,2));
  contenedor.appendChild(render.domElement);
  const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera(-3,3,3,-3,0.1,60);
  const grupo=new THREE.Group();
  scene.add(grupo,new THREE.HemisphereLight(0xffffff,0xe2eafa,2.15));
  const sol=new THREE.DirectionalLight(0xfff3de,2.2);
  sol.position.set(3,7,4); scene.add(sol);
  // Una órbita mantiene la mirada en el centro del stand.
  let angulo=.66,elevacion=.48,anterior;
  function dibujar(){
    const w=contenedor.clientWidth,h=contenedor.clientHeight;
    if(!w||!h)return;
    const alto=Math.max(4.95,5.35*h/w);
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
    anterior=e;dibujar();
  };
  lienzo.onlostpointercapture=()=>anterior=null;

  // Las mismas geometrías elementales sirven para todos los acabados.
  function objeto(geometria,color,x,y,z){
    const m=new THREE.Mesh(geometria,new THREE.MeshStandardMaterial({color}));
    m.position.set(x,y,z);grupo.add(m);return m;
  }
  function caja(x,y,z,w,h,d,c){return objeto(new THREE.BoxGeometry(w,h,d),c,x,y,z)}
  function cilindro(x,y,z,r,h,c){return objeto(new THREE.CylinderGeometry(r,r*.94,h,32),c,x,y,z)}
  function actualizar(piezas,t){
    // Liberar la geometría anterior para que los cambios repetidos no acumulen memoria.
    grupo.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});
    grupo.clear();
    caja(0,-.083,0,3.08,.14,3.08,0x1d3746);
    for(let i=0;i<12;i++)caja(i*.25-1.375,0,0,.246,.028,3,i%2?0xeddac0:0xe5cdaa);
    for(const {p,x,z,giro} of posiciones(piezas)){
      if(p.modelo==='panel'){
        const ancho=giro ? .065 : (x===-1 ? .86 : .99), fondo=giro ? .92 : .065;
        caja(x,1.19,z,ancho,2.36,fondo,giro?0xf0f4ef:t.pared);
        caja(x,2.4,z,ancho+.012,.055,fondo+.012,t.madera);
        // Las lamas verticales dan relieve a los paneles laterales.
        if(giro) for(let i=-3;i<=3;i++)caja(x+.05,1.17,z+i*.124,.04,2.29,.043,t.madera);
        else{
          caja(x,.28,z+.04,ancho-.01,.47,.04,t.frente);
          if(x===0){
            for(let i=0;i<3;i++)caja(x+(i-1)*.19,1.49+i*.085,z+.06,.13,.42,.05,0xffffff);
          }
        }
      }else if(p.modelo==='barra'){
        caja(x,.095,z,.79,.16,.39,0x213642);
        caja(x,.55,z,.84,.85,.44,t.frente);
        caja(x,1.01,z,.92,.09,.53,t.madera);
        for(let k=-2;k<=2;k++)caja(x+k*.12,.55,z+.23,.025,.56,.02,0xf9e7be);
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
  return {actualizar,centrar(){angulo=.66;elevacion=.48;dibujar()}};
}

// Plano cenital alternativo. Las letras identifican el tipo de pieza.
function planta(piezas) {
  return '<svg viewBox="-170 -170 340 340" aria-label="Vista superior del stand"><rect x="-150" y="-150" width="300" height="300" fill="#efe3ca"/>'+
    posiciones(piezas).map(({p,x,z,giro})=>{
      const [w,d]=p.modelo==='panel'?(giro?[7,92]:[99,7]):p.modelo==='barra'?[92,53]:[48,48];
      return '<g transform="translate('+x*100+' '+z*100+')"><rect x="'+(-w/2)+'" y="'+(-d/2)+'" width="'+w+'" height="'+d+'" fill="'+(p.modelo==='panel'?'#12334b':'#097767')+'"/>'+
      (p.modelo==='panel'?'':'<text text-anchor="middle" y="5" font-size="14" fill="white">'+p.id+'</text>')+'</g>';
    }).join('')+'</svg>';
}
