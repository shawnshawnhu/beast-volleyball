// Renderer, lighting, post effects.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
// Everything behind the far side line (people, windows, equipment) is a step darker and greyer, so that the players stand out.
// Done once in the fog chunk every material shares; the world z comes back from view space.
const FC = THREE.ShaderChunk; FC.fog_pars_vertex += '\n#ifdef USE_FOG\n varying vec2 vFar;\n#endif'; FC.fog_vertex += '\n#ifdef USE_FOG\n { vec3 q = mvPosition.xyz - viewMatrix[3].xyz; vFar = vec2(dot(viewMatrix[2].xyz, q), dot(viewMatrix[1].xyz, q)); }\n#endif';
FC.fog_pars_fragment += '\n#ifdef USE_FOG\n varying vec2 vFar;\n#endif'; FC.fog_fragment += `\n#ifdef USE_FOG\n { float k = smoothstep(-5.15, -5.95, vFar.x), l = dot(gl_FragColor.rgb, vec3(.3, .59, .11)); vec3 d = mix(gl_FragColor.rgb, vec3(l) * vec3(.93, .98, 1.1), .5);\n #ifdef TONE_MAPPING\n d *= .67;\n #else\n d *= .5;\n #endif\n gl_FragColor.rgb = mix(gl_FragColor.rgb, d, k); }\n#endif`;
export const QUALITY = {
  high: { px:2, shadow:4096, shells:10, mirror:1024, bloom:true, msaa:4 },
  mid:  { px:1.25, shadow:2048, shells:6, mirror:512, bloom:true, msaa:2 },
  low:  { px:1, shadow:1024, shells:0, mirror:0, bloom:false, msaa:0 },
};
export class Stage {
  constructor(canvas, qn) {
    const Q = this.Q = QUALITY[qn]; this.qn = qn; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias:!Q.bloom, powerPreference:'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, Q.px)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .9; r.autoClear = false; r.info.autoReset = false;
    const s = this.scene = new THREE.Scene(); s.background = new THREE.Color('#9fb3c2'); s.fog = new THREE.Fog('#c3d0d8', 30, 74); const light = () => { const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; }; light(); s.environmentIntensity = .42;
    // phones take the graphics context away while the browser is in the background. three.js uploads everything again by itself except what was rendered once, which is the ambient light: without this the whole hall comes back dark
    canvas.addEventListener('webglcontextrestored', () => { light(); r.shadowMap.needsUpdate = true; this.size(this.w, this.h); this.onBack?.(); });
    this.cam = new THREE.PerspectiveCamera(32, 1, .2, 90); this.cam.layers.enable(1); s.add(this.cam);
    const k = this.key = new THREE.DirectionalLight('#fff1dc', 2.7); k.position.set(-6, 13, 7); k.castShadow = true; k.shadow.mapSize.set(Q.shadow, Q.shadow); Object.assign(k.shadow.camera, { left:-13, right:13, top:10, bottom:-9, near:2, far:34 }); k.shadow.bias = -.0004; k.shadow.normalBias = .025; k.shadow.radius = 3; s.add(k, k.target);
    const f = this.fill = new THREE.DirectionalLight('#cfe4ff', .95); f.position.set(5, 7, -14); s.add(f); this.hemi = new THREE.HemisphereLight('#eaf3fb', '#4a6a88', .5); s.add(this.hemi);
    if (Q.bloom) { const rt = new THREE.WebGLRenderTarget(4, 4, { type:THREE.HalfFloatType, samples:Q.msaa }); const c = this.comp = new EffectComposer(r, rt); c.addPass(this.rp = new RenderPass(s, this.cam)); c.addPass(this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .22, .5, 1.0));
      c.addPass(new OutputPass()); c.addPass(this.fx = new ShaderPass({ uniforms:{ tDiffuse:{ value:null }, uVig:{ value:.32 }, uDark:{ value:0 }, uBlur:{ value:0 }, uC:{ value:new THREE.Vector2(.5, .5) }, uSat:{ value:1.08 } }, vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader:`uniform sampler2D tDiffuse; uniform float uVig,uDark,uBlur,uSat; uniform vec2 uC; varying vec2 vUv; void main(){ vec3 c=vec3(0.); vec2 d=(vUv-uC)*uBlur; if(uBlur>.001){ for(int i=0;i<10;i++) c+=texture2D(tDiffuse,vUv-d*float(i)*.1).rgb; c*=.1; float a=texture2D(tDiffuse,vUv-d*.12).r; c.r=mix(c.r,a,.35);} else c=texture2D(tDiffuse,vUv).rgb; float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uSat); c=mix(c,c*c*(3.-2.*c),.34); c=mix(c*vec3(.95,.985,1.06),c*vec3(1.045,1.0,.95),smoothstep(.15,.8,l)); vec2 q=vUv-.5; c*=1.-uVig*smoothstep(.25,.85,length(q)*1.15); c*=1.-uDark; gl_FragColor=vec4(c,1.); }` })); }
  }
  get lost() { return this.r.getContext().isContextLost(); }
  size(w, h) { if (!(w > 1 && h > 1)) return; this.w = w; this.h = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (this.comp) { this.comp.setPixelRatio(this.r.getPixelRatio()); this.comp.setSize(w, h); } }
  render(gym) { const r = this.r; r.info.reset(); r.info.render.frame++; /* skeletons are refreshed once per frame number; without this they skip a turn whenever the shadow pass does */ r.setScissorTest(false); r.setViewport(0, 0, this.w, this.h); if (gym?.g.visible) { r.shadowMap.autoUpdate = false; if (gym.rt) { r.shadowMap.needsUpdate = true; gym.renderReflection(r, this.scene, this.cam); } r.shadowMap.autoUpdate = true; } if (this.qn === 'low' && gym?.g.visible) { r.shadowMap.autoUpdate = false; if (this.odd = !this.odd) r.shadowMap.needsUpdate = true; } else r.shadowMap.autoUpdate = true; if (this.comp) this.comp.render(); else { r.setRenderTarget(null); r.clear(); r.render(this.scene, this.cam); } }
}
