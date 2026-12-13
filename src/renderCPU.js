// Alternativa para equipos sin WebGL. Usamos los vértices de la misma escena
// Three.js y resolvemos qué triángulo tapa a otro con un búfer de profundidad.
function crearRenderCPU(){
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  let imagen,zBuffer,escala=1,rotulo;
  const matriz=new THREE.Matrix4(),proyeccion=new THREE.Matrix4();
  const luz=new THREE.Vector3(3,7,4).normalize();
  function setSize(w,h){
    if(!w||!h)return;
    // Limitar los píxeles procesados para que el arrastre siga respondiendo.
    const s=Math.min(escala,Math.sqrt(1450000/(w*h)));
    canvas.style.width=w+'px';canvas.style.height=h+'px';
    canvas.width=Math.round(w*s);canvas.height=Math.round(h*s);
    imagen=ctx.createImageData(canvas.width,canvas.height);
    zBuffer=new Float32Array(canvas.width*canvas.height);
  }
  function render(scene,camara){
    if(!imagen)return;
    const w=canvas.width,h=canvas.height,bytes=imagen.data;
    bytes.fill(0);zBuffer.fill(Infinity);
    scene.updateMatrixWorld();camara.updateMatrixWorld();
    proyeccion.multiplyMatrices(camara.projectionMatrix,camara.matrixWorldInverse);
    scene.traverse(m=>{
      if(!m.isMesh||m.material.isShadowMaterial)return;
      const geo=m.geometry,xyz=geo.attributes.position,idx=geo.index?.array;
      if(!idx)return;
      matriz.multiplyMatrices(proyeccion,m.matrixWorld);
      const puntos=[];
      for(let i=0;i<xyz.count;i++){
        const v=new THREE.Vector3().fromBufferAttribute(xyz,i).applyMatrix4(matriz);
        v.x=(1+v.x)*w*.5;v.y=(1-v.y)*h*.5;
        puntos.push(v);
      }
      // El único mapa de textura es el rótulo generado localmente.
      const mapa=m.material.map?.image;
      if(mapa && rotulo?.origen!==mapa)rotulo={origen:mapa,p:mapa.getContext('2d').getImageData(0,0,mapa.width,mapa.height).data};
      const uv=geo.attributes.uv;
      for(let j=0;j<idx.length;j+=3){
        const ia=idx[j],ib=idx[j+1],ic=idx[j+2];
        const a=puntos[ia],b=puntos[ib],c=puntos[ic];
        const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y;
        const det=bx*cy-by*cx;
        if(det>=-.0001)continue;
        const normal=new THREE.Vector3().fromBufferAttribute(geo.attributes.normal,ia).transformDirection(m.matrixWorld);
        const color=m.material.color.clone().multiplyScalar(.57+.56*Math.max(0,normal.dot(luz))).getHex();
        const x0=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),x1=Math.min(w-1,Math.ceil(Math.max(a.x,b.x,c.x)));
        const y0=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y))),y1=Math.min(h-1,Math.ceil(Math.max(a.y,b.y,c.y)));
        // Coordenadas baricéntricas para interpolar profundidad y textura.
        for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
          const dx=x+.5-a.x,dy=y+.5-a.y;
          const u=(dx*cy-dy*cx)/det,v=(dy*bx-dx*by)/det;
          if(u<0||v<0||u+v>1)continue;
          const z=a.z+u*(b.z-a.z)+v*(c.z-a.z),i=x+y*w;
          if(z>=zBuffer[i])continue;
          if(mapa){
            const tx=Math.floor((uv.getX(ia)*(1-u-v)+uv.getX(ib)*u+uv.getX(ic)*v)*(mapa.width-1));
            const ty=Math.floor((1-uv.getY(ia)*(1-u-v)-uv.getY(ib)*u-uv.getY(ic)*v)*(mapa.height-1));
            if(rotulo.p[4*(ty*mapa.width+tx)+3]<128)continue;
          }
          zBuffer[i]=z;
          bytes[4*i]=color>>16;bytes[4*i+1]=(color>>8)&255;bytes[4*i+2]=color&255;bytes[4*i+3]=255;
        }
      }
    });
    ctx.putImageData(imagen,0,0);
  }
  return {domElement:canvas,setSize,render,shadowMap:{},setPixelRatio(n){escala=Math.min(n,1.5)}};
}
