await ba.session.reset({width:1024,height:1024,fps:24});
const S=C.scene;
for(const o of [...D.objects]) D.objects.remove(o);
S.render.engine='CYCLES'; S.cycles.samples=160; S.render.film_transparent=true;
S.view_settings.view_transform='Standard';
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA';
// rounded cursor outline
const P=[[-1.0,1.0,.16],[-.28,-1.15,.17],[.13,-.13,.14],[1.15,.28,.17]];
const pts=[];
for(let i=0;i<4;i++){const a=P[(i+3)%4],b=P[i],c=P[(i+1)%4];
  const u=(p,q)=>{const x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y);return[x/l,y/l]};
  const d1=u(b,a),d2=u(b,c),ang=Math.acos(d1[0]*d2[0]+d1[1]*d2[1]),t=b[2]/Math.tan(ang/2);
  const s=[b[0]+d1[0]*t,b[1]+d1[1]*t],e=[b[0]+d2[0]*t,b[1]+d2[1]*t];
  for(let k=0;k<=12;k++){const v=k/12,w=1-v;pts.push([w*w*s[0]+2*w*v*b[0]+v*v*e[0],w*w*s[1]+2*w*v*b[1]+v*v*e[1]])}}
const cu=D.curves.new('Cursor','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';
const sp=cu.splines.new('POLY');sp.points.add(pts.length-1);
pts.forEach((p,i)=>{sp.points[i].co=[p[0],p[1],0,1]});sp.use_cyclic_u=true;
cu.extrude=.27;cu.bevel_depth=.085;cu.bevel_resolution=10;cu.offset=-.05;
const cur=D.objects.new('Cursor',cu);S.collection.objects.link(cur);
cur.rotation_euler=[Math.PI/2-.42,.0,.52];
const mat=(name)=>{const m=D.materials.new(name);m.use_nodes=true;return m};
const m=mat('Iridescent'),n=m.node_tree.nodes,l=m.node_tree.links,b=n.get('Principled BSDF');
const tc=n.new('ShaderNodeTexCoord'),mp=n.new('ShaderNodeMapping'),r=n.new('ShaderNodeValToRGB'),sep=n.new('ShaderNodeSeparateXYZ');
mp.inputs.get('Rotation').default_value=[0,0,Math.PI/4];
l.new(tc.outputs.get('Object'),mp.inputs.get('Vector'));l.new(mp.outputs.get('Vector'),sep.inputs[0]);
// distance along tip -> tail, mapped 0..1
const mr=n.new('ShaderNodeMapRange');mr.inputs.get('From Min').default_value=-1.35;mr.inputs.get('From Max').default_value=.75;
l.new(sep.outputs.get('X'),mr.inputs.get('Value'));l.new(mr.outputs.get('Result'),r.inputs[0]);
const e=r.color_ramp.elements;
e[0].position=0;e[0].color=[1,.30,.02,1];e[1].position=1;e[1].color=[.0,.55,1,1];
let q=e.new(.36);q.color=[1,.03,.22,1];q=e.new(.68);q.color=[.28,.04,1,1];
const geo=n.new('ShaderNodeTexCoord'),ns=n.new('ShaderNodeSeparateXYZ'),mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';
l.new(geo.outputs.get('Normal'),ns.inputs[0]);const inv=n.new('ShaderNodeMapRange');inv.inputs.get('From Min').default_value=.55;inv.inputs.get('From Max').default_value=.05;l.new(ns.outputs.get('Z'),inv.inputs.get('Value'));
l.new(inv.outputs.get('Result'),mx.inputs[0]);l.new(r.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=[.62,.16,.60,1];
l.new(mx.outputs[2],b.inputs.get('Base Color'));l.new(mx.outputs[2],b.inputs.get('Emission Color'));
b.inputs.get('Emission Strength').default_value=.12;b.inputs.get('Metallic').default_value=.45;b.inputs.get('Roughness').default_value=.2;
b.inputs.get('Coat Weight').default_value=1;b.inputs.get('Coat Roughness').default_value=.04;
cu.materials.append(m);
// orbit ring
bpy.ops.mesh.primitive_torus_add({major_radius:1.2,minor_radius:.115,major_segments:160,minor_segments:32,location:[.02,0,-.02],rotation:[.42,-.5,0]});
const ring=C.object;ring.name='Ring';bpy.ops.object.shade_smooth();
const rm=mat('Ring'),rb=rm.node_tree.nodes.get('Principled BSDF');
rb.inputs.get('Base Color').default_value=[.0,.5,1,1];rb.inputs.get('Emission Color').default_value=[.0,.55,1,1];rb.inputs.get('Emission Strength').default_value=.45;rb.inputs.get('Roughness').default_value=.2;
ring.data.materials.append(rm);
// lights
const T=mathutils.Vector;
const area=(nm,loc,size,en,col)=>{const d=D.lights.new(nm,'AREA');d.energy=en;d.size=size;d.color=col;const o=D.objects.new(nm,d);o.location=loc;o.rotation_euler=new T([-loc[0],-loc[1],-loc[2]]).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)};
area('Strip',[1.2,-5,3.2],.7,160,[1,1,1]);area('Key',[-2.5,-4,4.5],2.5,330,[1,.97,.94]);area('Rim',[4,1.5,2],2,260,[.5,.7,1]);area('Low',[2,-3,-4],3,90,[.8,.4,1]);
if(!S.world)S.world=D.worlds.new('W');S.world.use_nodes=true;
const bg=S.world.node_tree.nodes.get('Background');if(bg){bg.inputs[0].default_value=[.35,.4,.6,1];bg.inputs[1].default_value=.5}
const cd=D.cameras.new('Cam');cd.lens=85;const cam=D.objects.new('Cam',cd);S.collection.objects.link(cam);S.camera=cam;
cam.location=[0,-9,1.6];cam.rotation_euler=new T([0,9,-1.6]).to_track_quat('-Z','Y').to_euler();
C.view_layer.update();
await ba.camera.fit({objects:['Cursor','Ring'],fill:.96,apply:true});
await ba.session.save({path:params.dir+'/icon.blend'});
await ba.render.frame({path:params.dir+'/full.png'});
ring.hide_render=true;
await ba.camera.fit({objects:['Cursor'],fill:.98,apply:true});
await ba.render.frame({path:params.dir+'/small.png'});
return 'ok';
