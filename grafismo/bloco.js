(function(){
const D = window.MALHA, NX = D.nx, NT = D.nt, W = D.W; 
const NC = NX-1; 


let semT = 7349 >>> 0;
function rndT(){ semT = (Math.imul(semT, 1664525) + 1013904223) >>> 0; return semT/4294967296*2 - 1; }
const RT = new Float32Array(64*64); for(let i=0;i<RT.length;i++) RT[i] = rndT();
const qn = f => f*f*f*(f*(f*6-15)+10);

function vnoise(u, v, px, o){ const i = Math.floor(u), j = Math.floor(v), fu = qn(u-i), fv = qn(v-j);
const i0 = ((i % px)+px)%px, i1 = (i0+1)%px, j0 = (j+o) & 63, j1 = (j+1+o) & 63;
const a = RT[j0*64+i0], b = RT[j0*64+i1], c = RT[j1*64+i0], d = RT[j1*64+i1];
return (a*(1-fu)+b*fu)*(1-fv) + (c*(1-fu)+d*fu)*fv; }

function fbm(xd, zd, base, oit, sem0){ let s = 0, a = 1, n = 0;
for(let k=0;k<oit;k++){ const px = base<<k, cel = W/px;
s += a*vnoise(xd/cel, zd/cel + k*7.3, px, sem0 + k*11); n += a; a *= 0.5; } return s/n; }
const DEPT = 110;

let T = null;
function terrenoT(){ if(!T){ T = new Float32Array(NT*NX);
for(let t=0;t<NT;t++){ const zd = t/(NT-1)*DEPT; for(let i=0;i<NX;i++) T[t*NX+i] = fbm(i*0.5, zd, 5, 4, 40); } } return T; }


const G = new Float32Array(NT*NX), F = new Float32Array(NT*NX), NUC = D.NUC, hmin = D.hmin, hmax = D.hmax, tmin = D.tmin, tmax = D.tmax, h0min = D.h0min;
(function(){ const u = D.bytes, n = NT*NC, q = new Int32Array(NT*NX);
[[G, D.G, 0], [F, D.F, 2*n]].forEach(([A, m, o]) => { let k = o;
for(let t=0;t<NT;t++){ const r = t*NX; for(let i=0;i<NC;i++,k++){ const p = r + i, z = u[k] | (u[k+n]<<8), d = (z >>> 1) ^ -(z & 1);
q[p] = d + (i ? q[p-1] : 0) + (t ? q[p-NX] : 0) - (i && t ? q[p-NX-1] : 0); A[p] = m.min + q[p]*m.k; }
q[r+NC] = q[r]; A[r+NC] = A[r]; } });
})();
const H = G;

const DEP = 110, HS = 1.4; 
const L0 = 230, LMAX = 600; 
let L = L0;
const DX = 1.0; 
const VEL = 8.5; 
const YAW0 = -36, PITCH0 = 31;

const CORES = { escuro: { linha: "#f2f0eb", fundo: "#030303" }, claro: { linha: "#111111", fundo: "#ffffff" } };
let LINHA = CORES.escuro.linha, FUNDO = CORES.escuro.fundo, LQ = LINHA; 

function mistura(a, b, t){ const p = s => [1,3,5].map(i => parseInt(s.slice(i, i+2), 16));
const x = p(a), y = p(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v)*t).toString(16).padStart(2, "0")).join(""); }

function rgba(c, a){ return "rgba(" + [1,3,5].map(i => parseInt(c.slice(i, i+2), 16)).join(",") + "," + a + ")"; }
const NOMES = ["mercado financeiro","imobiliário","hospitalidade","recursos naturais","comunicação","tecnologia","infraestrutura"];

const TAMP = 4, TMAXK = 2;
const YBASE0 = h0min*HS - 22; 
let YBASE = YBASE0; 














const PADRAO = { giro: YAW0, relevo: 1, terreno: 1, vel: 1, esp: 1, linhas: null, ruido: 0, incl: PITCH0, zoom: 1, comp: L0, cont: 1,
trans: 1, dist: 1, base: 1, malha: false, ntrans: null, claro: false, rotulo: true,
onda: false, ondaF: 1.5, ondaV: 1, ondaC: 60,
vista: "linhas", ncurvas: 40, cima: false, ponto: 2, vazado: false, cubo: true,
persp: 0, mouse: 1, px: 0, py: 0,
vales: 0.4, 
relevos: 3, 
opac: 1, 
borda: 0, 
rolar: 1, 
saida: 1 };
const A = Object.assign({}, PADRAO);
A.arrasto = "girar"; 

const GD = NUC.map((n, i) => (i < 6 ? NUC[i+1][0] : NUC[0][0] + W) - n[1]), GM = GD.reduce((p, c) => p + c, 0)/7;
const A0 = NUC[0][0], VA = new Float64Array(7), VB = new Float64Array(7), GV = new Float64Array(7), CV = new Float64Array(7);
let DD = 0, WV = W; 


const GMIN = 0.3, RH = new Float64Array(7), RM = new Float64Array(7);
function vaos(k){ DD = (k-1)*GM; let v = A0;
for(let i=0;i<7;i++){ VA[i] = v; v += NUC[i][1] - NUC[i][0]; VB[i] = v; GV[i] = Math.max(GD[i]*GMIN, GD[i] + DD);
RH[i] = Math.min(GV[i], GD[i])/2; RM[i] = 1 + (GD[i] - GV[i])/(GV[i] - RH[i]); v += GV[i]; }
WV = v - A0;
for(let i=0;i<7;i++) CV[i] = DD === 0 ? (i+0.5)*W/7 : d2v((i+0.5)*W/7); } 

const P4 = x => x*x*x - x*x*x*x/2;
function noVao(i, u){ const g = GV[i], r = RH[i];
const I = u <= r ? r*P4(u/r) : u <= g - r ? r/2 + (u - r) : (g - r) - r*P4((g - u)/r);
return u + (RM[i] - 1)*I; }





let XB = 0, WB = 0;
const JB = 14; 
const sst = s => s <= 0 ? 0 : s >= 1 ? 1 : s*s*s*(s*(6*s - 15) + 10);
function v2d(v){ let u = v - A0; u -= Math.floor(u/WV)*WV; u += A0; WB = 0;
let i = 6; while(i > 0 && u < VA[i]) i--;
if(DD >= 0){ if(u <= VB[i]) return NUC[i][0] + (u - VA[i]); return NUC[i][1] + noVao(i, Math.min(GV[i], u - VB[i])); }

let j = i, uu = u;
if(u <= VB[i] && u - VA[i] < VB[i] - u){ j = i - 1; if(j < 0){ j = 6; uu = u + WV; } }
const xL = NUC[j][1] + (uu - VB[j]); 
const xR = (j < 6 ? NUC[j+1][0] : NUC[0][0] + W) - ((j < 6 ? VA[j+1] : VA[0] + WV) - uu); 
const bw = Math.max(GV[j]/2, JB), w = sst((uu - (VB[j] + GV[j]/2 - bw))/(2*bw));
if(w <= 0) return xL; if(w >= 1) return xR;
WB = w; XB = xR; return xL; }
function d2v(x){ let u = x - A0; u -= Math.floor(u/W)*W; u += A0;
let i = 6; while(i > 0 && u < NUC[i][0]) i--;
if(u <= NUC[i][1]) return VA[i] + (u - NUC[i][0]);
const y = Math.min(GD[i], u - NUC[i][1]); let a = 0, b = GV[i]; 
for(let k=0;k<50;k++){ const m = (a+b)/2; if(noVao(i, m) < y) a = m; else b = m; }
return VB[i] + (a+b)/2; }
const xdDe = v => { if(DD === 0){ WB = 0; return v; } return v2d(v); };

const xtDe = v => DD === 0 ? v : A0 + (v - A0)*W/WV;
vaos(A.dist);
let ROWS = [], NR = 0, NS = Math.round(L/DX)+1;
function linhasPadrao(){ return Wc < 600 ? 19 : 31; }


function linhas(n){ n = Math.max(2, Math.min(NT, Math.round(n))); ROWS = [];
for(let i=0;i<n;i++) ROWS.push(i*(NT-1)/(n-1)); NR = n; }

function ntrans(){ return A.ntrans === null ? Math.max(2, Math.round(L*(NR-1)/DEP) + 1) : A.ntrans; }

function zDe(t, f){ const tn = t/(NT-1), base = tn*42, w = Math.min(1, 5*Math.min(tn, 1-tn)); return (base + (f-base)*w)*DEP/42 - DEP/2; }
let cp = 1, sp = 0;
function inclinar(g){ const p = g*Math.PI/180; cp = Math.cos(p); sp = Math.sin(p); }
inclinar(A.incl);
function aplicarIncl(){ inclinar(A.vista === "curvas" && A.cima ? 90 : A.incl); }
let ca = 1, sa = 0;
function girar(g){ const y = g*Math.PI/180; ca = Math.cos(y); sa = Math.sin(y); }
girar(A.giro);



let KP = 0; 
function perspectiva(){ KP = A.persp > 0 ? A.persp/(3.2*Math.hypot(L/2, DEP/2)) : 0; }
function proj(x, y, z){ const x1 = x*ca + z*sa, z1 = -x*sa + z*ca, sy = -(y*cp - z1*sp);
if(!KP) return [x1, sy];
const f = 1/Math.max(0.15, 1 - (y*sp + z1*cp)*KP); return [x1*f, sy*f]; }

let QX = 0, QY = 0;
function projQ(x, y, z){ const x1 = x*ca + z*sa, z1 = -x*sa + z*ca, sy = -(y*cp - z1*sp);
if(!KP){ QX = x1; QY = sy; return; }
const f = 1/Math.max(0.15, 1 - (y*sp + z1*cp)*KP); QX = x1*f; QY = sy*f; }
const cv = document.getElementById("tela");
let ctx = cv.getContext("2d"); 
const rot = document.getElementById("rot");
let esc = 1, ox = 0, oy = 0, DPR = 1, Wc = 0, Hc = 0;
let ab = 0, abAlvo = 0, livre = 0; 
function medir(){
DPR = Math.min(window.devicePixelRatio||1, 2); 

const de = document.documentElement;
Wc = Math.min(innerWidth, de.clientWidth || innerWidth); Hc = Math.min(innerHeight, de.clientHeight || innerHeight); linhas(A.linhas === null ? linhasPadrao() : A.linhas);
cv.width = Math.round(Wc*DPR); cv.height = Math.round(Hc*DPR);
cv.style.width = Wc + "px"; cv.style.height = Hc + "px";
enquadrar();
}
function enquadrar(){
perspectiva();


const topo = Math.max(26, (hmin + (hmax-hmin)*A.relevo + A.terreno*TAMP*Math.max(0, tmax))*HS + A.ruido*0.05 + 4);
const g = [ca, sa]; girar(YAW0);
let a=1e9,b=-1e9,c=1e9,d=-1e9;
for(const x of [-L/2,L/2]) for(const z of [-DEP/2-6,DEP/2+6]) for(const y of [YBASE, topo]){ const p = proj(x,y,z);
a=Math.min(a,p[0]); b=Math.max(b,p[0]); c=Math.min(c,p[1]); d=Math.max(d,p[1]); }
ca = g[0]; sa = g[1];

if(Wc < 600){ const R = Math.hypot(L/2, DEP/2+6); a = Math.min(a, -R); b = Math.max(b, R); }

const ae = ab*ab*(3-2*ab), Hu = Hc - ae*livre;
const fw = Wc < 600 ? 0.84 : 0.56, fh = Wc < 600 ? 0.62 + ae*0.26 : 0.66;
esc = Math.min(Wc*fw/(b-a), Hu*fh/(d-c))*A.zoom*RZ*SZ; 
ox = Wc/2 - esc*(a+b)/2 + (A.px + SOX)*Wc; oy = Hu/2 - esc*(c+d)/2 - (Wc<600 ? 10*(1-ae) : 0) + (A.py + SOY)*Hc;
}

const NSMAX = Math.round(LMAX/DX)+1; 
const NZMAX = 2*NT, MMAX = 240; 
const SX = new Float32Array(NZMAX*NSMAX), SY = new Float32Array(NZMAX*NSMAX), BX = new Float32Array(NZMAX*NSMAX), BY = new Float32Array(NZMAX*NSMAX);
const YW = new Float32Array(NZMAX*NSMAX); 
const TX = new Float32Array(MMAX*NZMAX), TY = new Float32Array(MMAX*NZMAX);
function amostra(A, t, xd){ 
let u = xd/0.5; u = ((u % NC) + NC) % NC; const i = Math.floor(u), f = u - i, j = (i+1) % NC;
const r = t*NX; return A[r+i]*(1-f) + A[r+j]*f;
}
function amostraT(A, tf, xd){ 
const t = Math.floor(tf), f = tf - t;
return f === 0 ? amostra(A, t, xd) : amostra(A, t, xd)*(1-f) + amostra(A, t+1, xd)*f;
}

const NZ1 = 700, NZ2 = 140; 
let sem = 20261126 >>> 0;
function rnd(){ sem = (Math.imul(sem, 1664525) + 1013904223) >>> 0; return sem/4294967296*2 - 1; }
const R1 = new Float32Array(NT*NZ1), R2 = new Float32Array(NT*NZ2);
let temRuido = false;
function prepRuido(){ if(temRuido) return; temRuido = true; for(let i=0;i<R1.length;i++) R1[i] = rnd(); for(let i=0;i<R2.length;i++) R2[i] = rnd(); }
function ruido(t, xd){
const u = ((xd % W) + W) % W; let i = Math.floor(u), f = u - i; f = f*f*(3-2*f);
const a = R1[t*NZ1 + i]*(1-f) + R1[t*NZ1 + (i+1)%NZ1]*f;
const v = u/5; let j = Math.floor(v), g = v - j; g = g*g*(3-2*g);
const b = R2[t*NZ2 + j%NZ2]*(1-g) + R2[t*NZ2 + (j+1)%NZ2]*g;
return a*0.65 + b*0.35;
}
function ruidoT(tf, xd){ prepRuido(); const t = Math.floor(tf), f = tf - t; return f === 0 ? ruido(t, xd) : ruido(t, xd)*(1-f) + ruido(t+1, xd)*f; }



const OD = [[1, 0, 1, 0.55], [Math.cos(0.9), Math.sin(0.9), 0.63, 0.3], [Math.cos(-0.6), Math.sin(-0.6), 1.41, 0.15]];
const OK = new Float64Array(3), OX = new Float64Array(3), OZ = new Float64Array(3), OP = new Float64Array(3);
let WA = 0, tOnda = 0;






const FORMAS = [ 
[0, 0, 1, 1], [0, 6, 1.12, 0.6], [1, -5, 0.94, 1.6], [1, 8, 1.2, 1.0], [1, 3, 1.05, 0.55], [0, -4, 1.15, 1.3], [0, 6, 0.97, 0.8] ];
let SA = 0, RS = 0, RZ = 1, RO = 1, RD = 0;



let TA = 0, TR = 0, SZ = 1, SOX = 0, SOY = 0, SOP = 1, SLW = 1;
function formaSaida(){
const k = A.saida, t = TR, c01 = v => Math.min(1, Math.max(0, v));
const u1 = suave(c01(t)), u2 = suave(c01(t - 1)), fim = suave(c01((t - 1.5)/0.45)), cel = Wc < 600;

SZ = 1 + k*(0.3*u1 + 0.2*u2);
SOX = k*(-(cel ? 0.12 : 0.2)*u1 - 0.06*u2); SOY = k*(-(cel ? 0.32 : 0.5)*u1 - 0.14*u2);
SOP = (1 - k*0.5*u1)*(1 - k*0.3*u2)*(1 - k*fim); SLW = 1 - k*0.25*u1;
}
const suave = t => t*t*(3 - 2*t);
function formaEm(s){ 

const u = Math.max(0, s - 0.5), i = Math.min(FORMAS.length - 1, Math.floor(u)), j = Math.min(FORMAS.length - 1, i + 1),
t = suave(Math.min(1, Math.max(0, (u - i - 0.2)/0.6)));
return FORMAS[i].map((v, k) => v + (FORMAS[j][k] - v)*t);
}
function passoRolagem(dt){ 
if(Math.abs(SA - RS) > 1e-4) RS += (SA - RS)*(1 - Math.exp(-dt*2.2)); else RS = SA;
if(Math.abs(TA - TR) > 1e-4) TR += (TA - TR)*(1 - Math.exp(-dt*7)); else TR = TA;
formaSaida();
const r = A.rolar, f = formaEm(RS);
const g0 = ((A.giro + 180) % 360 + 360) % 360 - 180, perfil = g0 < 0 ? -90 : 90, giro = A.giro + r*f[0]*2*(perfil - g0), incl = lim(A.incl + r*f[1], INC);
RZ = 1 + r*(f[2] - 1); RO = 1 + r*(f[3] - 1);
const dfr = Math.abs(RS - Math.round(RS)); 
RD = RS < 0.6 ? 0 : r*0.5*(1 - suave(Math.min(1, dfr/0.17)));
girar(giro); if(!(A.vista === "curvas" && A.cima)) inclinar(incl); enquadrar();
return RS !== SA || TR !== TA;
}
function prepOnda(){ 
WA = A.onda ? A.ondaF*RO : 0; if(!WA) return;
for(let i=0;i<3;i++){ const lam = A.ondaC*OD[i][2], k = 2*Math.PI/lam, c = 9*A.ondaV*Math.sqrt(lam/60);
OK[i] = k; OX[i] = k*OD[i][0]; OZ[i] = k*OD[i][1]; OP[i] = k*c*tOnda; } }
function onda(x, tf){ const z = tf*DEP/(NT-1);
return OD[0][3]*Math.sin(OX[0]*x + OZ[0]*z - OP[0]) + OD[1][3]*Math.sin(OX[1]*x + OZ[1]*z - OP[1])
+ OD[2][3]*Math.sin(OX[2]*x + OZ[2]*z - OP[2]); }
let KR = 1, AMP = 0, KT = 0, PY = 0, PZ = 0, RELV = false, CVAL = 0; 


const RMAX = 8, REL = [];
(function(){ let s = 9127;
const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s/4294967296; };
for(let p=0;p<7;p++){ const a = NUC[p][0], b = NUC[p][1], w = Math.max(8, b - a);
for(let i=0;i<RMAX-1;i++){ const rr = 7 + 6*r();
REL.push({ i, x: a + w*(0.12 + 0.76*r()), z: DEP*(0.22 + 0.56*r()), k: 1/(2*rr*rr), h: (i % 2 ? -1 : 1)*(0.35 + 0.3*r()) }); } }
})();


const RZE = new Float64Array(REL.length), RZX = new Float64Array(REL.length), RZK = new Float64Array(REL.length); let RZtf = NaN, RZn = -1, RZN = 0;
function relevos(xd, tf){ const n = Math.round(A.relevos) - 1; if(n <= 0) return 0;
if(tf !== RZtf || n !== RZn){ RZtf = tf; RZn = n; RZN = 0; const z = tf*DEP/(NT-1); 
for(let j=0;j<REL.length;j++){ const q = REL[j]; if(q.i >= n) continue; const dz = z - q.z, e = q.h*Math.exp(-dz*dz*q.k);
if(Math.abs(e) < 1e-9) continue; RZE[RZN] = e; RZX[RZN] = q.x; RZK[RZN++] = q.k; } }
let s = 0;
for(let j=0;j<RZN;j++){
let dx = xd - RZX[j]; if(dx > W/2) dx -= W; else if(dx < -W/2) dx += W;
if(dx > 40 || dx < -40) continue;
s += RZE[j]*Math.exp(-dx*dx*RZK[j]); }
return s*hmax*HS; }

let MI = 0, MX = 0, MT = 0, MK = 0, MP = null, MAlvo = null, QNB = 0;
const MR = 1/(30*30), BT = new Float32Array(2*NT);


function ponto(tf, xd, x, xt){
const wb = WB, xb = XB;
const h = wb > 0 ? amostraT(H, tf, xd)*(1 - wb) + amostraT(H, tf, xb)*wb : amostraT(H, tf, xd);
let y = (KR === 1 ? h : hmin + (h-hmin)*KR)*HS;
if(KT > 0) y += KT*amostraT(terrenoT(), tf, xt)*HS;
if(AMP > 0) y += AMP*ruidoT(tf, xt);
if(WA > 0) y += WA*onda(x, tf);
if(RELV) y += wb > 0 ? relevos(xd, tf)*(1 - wb) + relevos(xb, tf)*wb : relevos(xd, tf);

if(y < 0){ const C = CVAL; y = C > 0.01 ? -C*Math.tanh(-y/C) : 0; }
if(MI > 0.002){ const dx = x - MX, dz = (tf - MT)*DEP/(NT-1); y += MI*MK*Math.exp(-(dx*dx + dz*dz)*MR); }
if(y < YBASE + 2) y = YBASE + 2;
PY = y; PZ = zDe(tf, wb > 0 ? amostraT(F, tf, xd)*(1 - wb) + amostraT(F, tf, xb)*wb : amostraT(F, tf, xd));
}




let CS0 = 0, CS1 = 0;
function faixaVisivel(){
CS0 = 0; CS1 = NS - 1;
if(A.vista !== "linhas" || A.malha || A.cubo || A.borda > 0 || KP || RD > 0.01) return;


const Z = DEP/2 + 8, M = 24 + 4*ctx.lineWidth;
const yhi = (Math.max(hmax, hmin + (hmax - hmin)*A.relevo) + A.terreno*TAMP*Math.max(0, tmax) + 1.4*hmax)*HS + A.ruido*0.05 + 1.5*WA*1.2 + MK + 12;
let lo = -1e9, hi = 1e9;
const corta = (k, c0, c1, a, b) => { 
if(Math.abs(k) < 1e-6){ if(b - c0 < 0 || a - c1 > 0){ lo = 1; hi = 0; } return; }
let u = (a - c1)/k, v = (b - c0)/k; if(u > v){ const t = u; u = v; v = t; }
lo = Math.max(lo, u); hi = Math.min(hi, v); };
const zx = Z*Math.abs(sa), zy = Z*Math.abs(ca*sp), y0 = -yhi*cp, y1 = -YBASE*cp;
corta(ca, -zx, zx, (-M - ox)/esc, (Wc + M - ox)/esc);
corta(-sa*sp, Math.min(y0, y1) - zy, Math.max(y0, y1) + zy, (-M - oy)/esc, (Hc + M - oy)/esc);
if(hi < lo){ CS0 = 0; CS1 = Math.min(1, NS - 1); return; } 
CS0 = Math.max(0, Math.min(NS - 2, Math.floor((lo + L/2)/DX) - 1)); CS1 = Math.min(NS - 1, Math.max(CS0 + 1, Math.ceil((hi + L/2)/DX) + 1));
}



const RNT = REL.length;
function novasColunas(N){ const c = { X: new Float64Array(N), WB: new Float64Array(N), EM: new Float64Array(N), EX: new Float64Array(N*RNT), N,
I: new Int32Array(N), J: new Int32Array(N), Q: new Float64Array(N), I2: new Int32Array(N), J2: new Int32Array(N), Q2: new Float64Array(N),
E0: new Int32Array(RNT), E1: new Int32Array(RNT), S: [], C: [], Y: new Float64Array(N), Z: new Float64Array(N) };
for(let k=0;k<3;k++){ c.S.push(new Float64Array(N)); c.C.push(new Float64Array(N)); } return c; }
const COLF = novasColunas(NSMAX), COLT = novasColunas(MMAX);
let RAPIDO = false;
function prepColuna(c, s, x, v){ c.X[s] = x; const xd = xdDe(v), wb = WB, xb = XB;
let u = xd/0.5; u = ((u % NC) + NC) % NC; let i = Math.floor(u); c.I[s] = i; c.J[s] = (i+1) % NC; c.Q[s] = u - i; c.WB[s] = wb;
if(wb > 0){ u = xb/0.5; u = ((u % NC) + NC) % NC; i = Math.floor(u); c.I2[s] = i; c.J2[s] = (i+1) % NC; c.Q2[s] = u - i; }
if(WA > 0) for(let k=0;k<3;k++){ const a = OX[k]*x - OP[k]; c.S[k][s] = OD[k][3]*Math.sin(a); c.C[k][s] = OD[k][3]*Math.cos(a); }
if(MI > 0.002){ const dx = x - MX; c.EM[s] = Math.exp(-dx*dx*MR); }
if(RELV) for(let j=0;j<RNT;j++){ if(REL[j].i >= RELN) continue;
const e = wb > 0 ? expRel(j, xd)*(1 - wb) + expRel(j, xb)*wb : expRel(j, xd); c.EX[j*c.N + s] = e;
if(e !== 0){ if(s < c.E0[j]) c.E0[j] = s; c.E1[j] = s; } } }
let RELN = 0;
function expRel(j, xd){ const q = REL[j]; let dx = xd - q.x; if(dx > W/2) dx -= W; else if(dx < -W/2) dx += W;
return dx > 40 || dx < -40 ? 0 : Math.exp(-dx*dx*q.k); }
function limparColunas(c){ c.E0.fill(1e9); c.E1.fill(-1); }

function alturas(c, a, b, tf){
const t = Math.floor(tf), f = tf - t, g = 1 - f, r0 = t*NX, r1 = f === 0 ? r0 : r0 + NX, Y = c.Y, Z = c.Z, I = c.I, J = c.J, Q = c.Q, WBc = c.WB;
const tn = tf/(NT-1), zb = tn*42, zw = Math.min(1, 5*Math.min(tn, 1 - tn)), zk = DEP/42, zf = DEP/2, kr = KR === 1;
for(let s=a;s<=b;s++){ const i = I[s], j = J[s], q = Q[s], p = 1 - q, w = WBc[s];
let h = (H[r0+i]*p + H[r0+j]*q)*g + (H[r1+i]*p + H[r1+j]*q)*f, z = (F[r0+i]*p + F[r0+j]*q)*g + (F[r1+i]*p + F[r1+j]*q)*f;
if(w > 0){ const i2 = c.I2[s], j2 = c.J2[s], q2 = c.Q2[s], p2 = 1 - q2, n = 1 - w;
h = h*n + ((H[r0+i2]*p2 + H[r0+j2]*q2)*g + (H[r1+i2]*p2 + H[r1+j2]*q2)*f)*w;
z = z*n + ((F[r0+i2]*p2 + F[r0+j2]*q2)*g + (F[r1+i2]*p2 + F[r1+j2]*q2)*f)*w; }
Y[s] = (kr ? h : hmin + (h - hmin)*KR)*HS; Z[s] = (zb + (z - zb)*zw)*zk - zf; }
const zz = tf*DEP/(NT-1);
if(WA > 0){ const a0 = OZ[0]*zz, a1 = OZ[1]*zz, a2 = OZ[2]*zz, c0 = WA*Math.cos(a0), s0 = WA*Math.sin(a0), c1 = WA*Math.cos(a1), s1 = WA*Math.sin(a1),
c2 = WA*Math.cos(a2), s2 = WA*Math.sin(a2), S0 = c.S[0], S1 = c.S[1], S2 = c.S[2], C0 = c.C[0], C1 = c.C[1], C2 = c.C[2];
for(let s=a;s<=b;s++) Y[s] += S0[s]*c0 + C0[s]*s0 + S1[s]*c1 + C1[s]*s1 + S2[s]*c2 + C2[s]*s2; }
if(RELV) for(let j=0;j<RNT;j++){ const q = REL[j]; if(q.i >= RELN || c.E1[j] < 0) continue;
const dz = zz - q.z, e = q.h*Math.exp(-dz*dz*q.k); if(Math.abs(e) < 1e-9) continue;
const ek = e*hmax*HS, o = j*c.N, EX = c.EX, n1 = Math.min(b, c.E1[j]);
for(let s=Math.max(a, c.E0[j]);s<=n1;s++) Y[s] += ek*EX[o+s]; }
const piso = YBASE + 2, mo = MI > 0.002, dm = (tf - MT)*DEP/(NT-1), em = mo ? MI*MK*Math.exp(-dm*dm*MR) : 0, EM = c.EM, CV_ = CVAL, vale = CV_ > 0.01;
for(let s=a;s<=b;s++){ let y = Y[s];
if(y < 0) y = vale ? -CV_*Math.tanh(-y/CV_) : 0; 
if(mo) y += em*EM[s];
Y[s] = y < piso ? piso : y; }
}
function prepFileiras(off){ RAPIDO = !(KT > 0) && !(AMP > 0); if(!RAPIDO) return; RELN = RELV ? Math.round(A.relevos) - 1 : 0;
limparColunas(COLF); for(let s=CS0;s<=CS1;s++){ const x = -L/2 + s*DX; prepColuna(COLF, s, x, x + L/2 + off); } }
function fileira(b, tf, off){
if(b < BT.length) BT[b] = tf;
if(RAPIDO){
alturas(COLF, CS0, CS1, tf);
const X = COLF.X, Y = COLF.Y, Z = COLF.Z, o = b*NS, yb = YBASE;
for(let s=CS0;s<=CS1;s++){ const x = X[s], y = Y[s], z = Z[s], x1 = x*ca + z*sa, z1 = -x*sa + z*ca, k = o + s; let f = esc, h = esc;
if(KP){ f = esc/Math.max(0.15, 1 - (y*sp + z1*cp)*KP); h = esc/Math.max(0.15, 1 - (yb*sp + z1*cp)*KP); }
SX[k] = ox + f*x1; SY[k] = oy - f*(y*cp - z1*sp); YW[k] = y; BX[k] = ox + h*x1; BY[k] = oy - h*(yb*cp - z1*sp); }
return; }
for(let s=CS0;s<=CS1;s++){ const x = -L/2 + s*DX, v = x + L/2 + off;
ponto(tf, xdDe(v), x, xtDe(v));
projQ(x, PY, PZ); const k = b*NS+s; SX[k] = ox+esc*QX; SY[k] = oy+esc*QY; YW[k] = PY;
projQ(x, YBASE, PZ); BX[k] = ox+esc*QX; BY[k] = oy+esc*QY; }
}



const ZS = new Float64Array(NZMAX), ZL = new Uint8Array(NZMAX);
const TCX = new Float64Array(MMAX), TCD = new Float64Array(MMAX), TCT = new Float64Array(MMAX), TWB = new Float64Array(MMAX), TXB = new Float64Array(MMAX);
function malha(off, ida, pts){
let nz = 0, r = 0;
for(let t=0;t<NT;t++){
while(r < NR && ROWS[r] < t){ ZS[nz] = ROWS[r]; ZL[nz++] = 1; r++; }
if(r < NR && ROWS[r] === t){ ZS[nz] = t; ZL[nz++] = 1; r++; } else { ZS[nz] = t; ZL[nz++] = 0; } }
for(let j=0;j<nz;j++) fileira(j, ZS[j], off);
const m = Math.min(MMAX, ntrans()), rp = Math.max(0.25, A.ponto/2);
if(RAPIDO){ limparColunas(COLT); for(let c=0;c<m;c++){ const x = -L/2 + c*L/(m-1); prepColuna(COLT, c, x, x + L/2 + off); }
const X = COLT.X, Y = COLT.Y, Z = COLT.Z;
for(let j=0;j<nz;j++){ if(pts && !ZL[j]) continue; alturas(COLT, 0, m - 1, ZS[j]);
for(let c=0;c<m;c++){ const x = X[c], y = Y[c], z = Z[c], x1 = x*ca + z*sa, z1 = -x*sa + z*ca, k = c*nz + j;
const f = KP ? esc/Math.max(0.15, 1 - (y*sp + z1*cp)*KP) : esc; TX[k] = ox + f*x1; TY[k] = oy - f*(y*cp - z1*sp); } } }
else {
for(let c=0;c<m;c++){ const x = -L/2 + c*L/(m-1), v = x + L/2 + off; TCX[c] = x; TCD[c] = xdDe(v); TWB[c] = WB; TXB[c] = XB; TCT[c] = xtDe(v); } 

for(let j=0;j<nz;j++){ const tf = ZS[j]; if(pts && !ZL[j]) continue; 
for(let c=0;c<m;c++){ const x = TCX[c]; WB = TWB[c]; XB = TXB[c]; ponto(tf, TCD[c], x, TCT[c]); projQ(x, PY, PZ); const k = c*nz+j; TX[k] = ox+esc*QX; TY[k] = oy+esc*QY; } }
}
ctx.fillStyle = FUNDO;
for(let i=0;i<nz;i++){ const j = ida ? i : nz-1-i, jn = ida ? j+1 : j-1, jp = ida ? j-1 : j+1;
if(i < nz-1 && !A.vazado){ const a = j*NS, b = jn*NS; ctx.beginPath(); ctx.moveTo(SX[a],SY[a]);
for(let s=1;s<NS;s++) ctx.lineTo(SX[a+s],SY[a+s]);
for(let s=NS-1;s>=0;s--) ctx.lineTo(SX[b+s],SY[b+s]);
ctx.closePath(); tapar(); }
if(pts){ 
if(ZL[j]){ ctx.beginPath();
for(let c=0;c<m;c++){ const k = c*nz+j; ctx.moveTo(TX[k]+rp, TY[k]); ctx.arc(TX[k], TY[k], rp, 0, 2*Math.PI); }
ctx.fillStyle = LQ; ctx.fill(); ctx.fillStyle = FUNDO; }
continue; }
if(i > 0){ ctx.beginPath();
for(let c=0;c<m;c++){ const k = c*nz; ctx.moveTo(TX[k+jp],TY[k+jp]); ctx.lineTo(TX[k+j],TY[k+j]); }
ctx.stroke(); }
if(ZL[j]){ const a = j*NS; ctx.beginPath(); ctx.moveTo(SX[a],SY[a]); for(let s=1;s<NS;s++) ctx.lineTo(SX[a+s],SY[a+s]); ctx.stroke(); }
}
return nz;
}




let GR = new Float64Array(4096), EXX = 0, EYY = 0;
function curvas(off, ida, lw){
const nz = NT;
for(let j=0;j<nz;j++) fileira(j, j, off);


const efe = Math.max(Math.min(1, A.relevo), Math.min(1, A.terreno));
const dl = Math.max(0.05, (hmax-hmin)*HS*Math.max(0.15, efe)/Math.max(2, A.ncurvas)), lf = lw*0.75, lg = lw*1.7;
const chao = Math.max(0, 1 - efe/0.6), passoChao = Math.max(1, Math.round(nz/Math.max(2, A.ncurvas)*1.5));

let ng = 0;
const E = (p, q, lv) => { const f = (lv - YW[p])/(YW[q] - YW[p]); EXX = SX[p] + f*(SX[q]-SX[p]); EYY = SY[p] + f*(SY[q]-SY[p]); };
const TR2 = (p, q, r, s, lv, grossa) => { E(p, q, lv); const x = EXX, y = EYY; E(r, s, lv);
if(grossa){ if(ng + 4 > GR.length){ const n = new Float64Array(GR.length*2); n.set(GR); GR = n; } GR[ng] = x; GR[ng+1] = y; GR[ng+2] = EXX; GR[ng+3] = EYY; ng += 4; }
else { ctx.moveTo(x, y); ctx.lineTo(EXX, EYY); } };
for(let i=0;i<nz;i++){ const j = ida ? i : nz-1-i, jp = ida ? j-1 : j+1, a = j*NS, e = a+NS-1, pa = jp*NS, pe = pa+NS-1;
if(i > 0){
ng = 0; ctx.beginPath();
for(let s=0;s<NS-1;s++){ const c0 = pa+s, c1 = pa+s+1, c2 = a+s+1, c3 = a+s; 
const h0 = YW[c0], h1 = YW[c1], h2 = YW[c2], h3 = YW[c3];
let lo = h0, hi = h0; if(h1 < lo) lo = h1; else if(h1 > hi) hi = h1; if(h2 < lo) lo = h2; else if(h2 > hi) hi = h2; if(h3 < lo) lo = h3; else if(h3 > hi) hi = h3;
for(let k = Math.ceil(lo/dl); k*dl <= hi; k++){ const lv = k*dl + 1e-4;
const cs = (h0 >= lv ? 1 : 0) | (h1 >= lv ? 2 : 0) | (h2 >= lv ? 4 : 0) | (h3 >= lv ? 8 : 0);
if(cs === 0 || cs === 15) continue;
const gr = k % 5 === 0, meio = (h0+h1+h2+h3)/4 >= lv;
switch(cs){
case 1: case 14: TR2(c3, c0, c0, c1, lv, gr); break;
case 2: case 13: TR2(c0, c1, c1, c2, lv, gr); break;
case 3: case 12: TR2(c3, c0, c1, c2, lv, gr); break;
case 4: case 11: TR2(c1, c2, c2, c3, lv, gr); break;
case 6: case 9: TR2(c0, c1, c2, c3, lv, gr); break;
case 7: case 8: TR2(c3, c0, c2, c3, lv, gr); break;
case 5: if(meio){ TR2(c0, c1, c1, c2, lv, gr); TR2(c2, c3, c3, c0, lv, gr); } else { TR2(c3, c0, c0, c1, lv, gr); TR2(c1, c2, c2, c3, lv, gr); } break;
case 10: if(meio){ TR2(c3, c0, c0, c1, lv, gr); TR2(c1, c2, c2, c3, lv, gr); } else { TR2(c0, c1, c1, c2, lv, gr); TR2(c2, c3, c3, c0, lv, gr); } break;
}
} }
ctx.lineWidth = lf; ctx.stroke();
if(ng){ ctx.beginPath(); for(let n=0;n<ng;n+=4){ ctx.moveTo(GR[n], GR[n+1]); ctx.lineTo(GR[n+2], GR[n+3]); } ctx.lineWidth = lg; ctx.stroke(); }
ctx.lineWidth = lw;
if(chao > 0.01 && j % passoChao === 0){ const ga = ctx.globalAlpha; ctx.globalAlpha = ga*chao; ctx.lineWidth = lf; 
ctx.beginPath(); ctx.moveTo(SX[a],SY[a]); for(let s=1;s<NS;s++) ctx.lineTo(SX[a+s],SY[a+s]); ctx.stroke(); ctx.globalAlpha = ga; ctx.lineWidth = lw; }
if(A.cubo){ ctx.beginPath(); ctx.moveTo(SX[pa],SY[pa]); ctx.lineTo(SX[a],SY[a]); ctx.stroke(); } 
}
if(!A.vazado){ ctx.beginPath(); ctx.moveTo(SX[a],SY[a]);
for(let s=1;s<NS;s++) ctx.lineTo(SX[a+s],SY[a+s]);
for(let s=NS-1;s>=0;s--) ctx.lineTo(BX[a+s],BY[a+s]);
ctx.closePath(); tapar(); }
if((i === 0 || i === nz-1) && A.cubo){ ctx.beginPath(); ctx.moveTo(SX[a],SY[a]); for(let s=1;s<NS;s++) ctx.lineTo(SX[a+s],SY[a+s]); ctx.stroke(); }
if(i > 0 && A.cubo){ ctx.beginPath(); ctx.moveTo(SX[pe],SY[pe]); ctx.lineTo(SX[e],SY[e]); ctx.stroke(); } 
}
return nz;
}

function bordas(NB){
let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
for(let k=0, n=NB*NS; k<n; k+=3){ const x = SX[k], y = SY[k], bx = BX[k], by = BY[k];
if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y;
if(bx < x0) x0 = bx; if(bx > x1) x1 = bx; if(by < y0) y0 = by; if(by > y1) y1 = by; }
if(!(x1 > x0 && y1 > y0)) return;
{ const m = 4 + 0.02*Math.max(x1 - x0, y1 - y0); x0 -= m; y0 -= m; x1 += m; y1 += m; } 
const wx = (x1 - x0)*A.borda/2, wy = (y1 - y0)*A.borda/2, c = "#000000", cheio = A.borda*A.borda; 
ctx.save(); ctx.globalCompositeOperation = "destination-out";
const faixa = (ax, ay, bx, by, rx, ry, rw, rh) => { const g = ctx.createLinearGradient(ax, ay, bx, by);
g.addColorStop(0, rgba(c, 1)); g.addColorStop(cheio, rgba(c, 1)); g.addColorStop(1, rgba(c, cheio >= 1 ? 1 : 0)); ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh); };
faixa(x0, 0, x0 + wx, 0, x0 - 1, y0 - 1, wx + 1, y1 - y0 + 2); 
faixa(x1, 0, x1 - wx, 0, x1 - wx, y0 - 1, wx + 1, y1 - y0 + 2); 
faixa(0, y0, 0, y0 + wy, x0 - 1, y0 - 1, x1 - x0 + 2, wy + 1); 
faixa(0, y1, 0, y1 - wy, x0 - 1, y1 - wy, x1 - x0 + 2, wy + 1); 
ctx.restore();
}

function tapar(){ const ga = ctx.globalAlpha, op = ctx.globalCompositeOperation;
ctx.globalAlpha = 1; ctx.globalCompositeOperation = "destination-out"; ctx.fill(); ctx.globalAlpha = ga; ctx.globalCompositeOperation = op; }
function quadro(off){
KR = A.relevo; AMP = A.ruido*0.05; KT = A.terreno*TAMP; 
MK = 9*A.mouse; RELV = A.relevos > 1.5; CVAL = A.vales*hmax*HS;
prepOnda();
ctx.setTransform(DPR,0,0,DPR,0,0);
ctx.clearRect(0,0,Wc,Hc); 


const opq = A.opac*(1 - 0.55*RD)*SOP;
LQ = LINHA; ctx.globalAlpha = opq;
ctx.strokeStyle = LQ; ctx.lineJoin = "round"; ctx.lineCap = "round";
const lw0 = (Wc < 600 ? 0.7 : 0.85)*SLW; ctx.lineWidth = lw0*A.esp;



const ida = ca >= 0;
let NB = NR; 
ctx.fillStyle = FUNDO;
faixaVisivel(); if(A.vista !== "linhas" || A.malha){ CS0 = 0; CS1 = NS - 1; }
prepFileiras(off);
if(A.vista === "curvas") NB = curvas(off, ida, ctx.lineWidth);
else if(A.vista === "pontos") NB = malha(off, ida, true);
else if(A.malha) NB = malha(off, ida);
else { for(let r=0;r<NR;r++) fileira(r, ROWS[r], off); 
for(let i=0;i<NR;i++){ const r = ida ? i : NR-1-i, a = r*NS, e = a+NS-1, pa = ida ? a-NS : a+NS, pe = pa+NS-1;
if(i>0 && A.cubo){ ctx.beginPath(); ctx.moveTo(SX[pa],SY[pa]); ctx.lineTo(SX[a],SY[a]); ctx.stroke(); } 
if(!A.vazado){ ctx.beginPath(); ctx.moveTo(SX[a+CS0],SY[a+CS0]);
for(let s=CS0+1;s<=CS1;s++) ctx.lineTo(SX[a+s],SY[a+s]);
for(let s=CS1;s>=CS0;s--) ctx.lineTo(BX[a+s],BY[a+s]);
ctx.closePath(); tapar(); }
if(RD > 0.01){ const sg = 30; ctx.setLineDash([sg*(1 - RD) + 0.6, sg*RD]); ctx.lineDashOffset = (r*17.3) % sg; }
ctx.beginPath(); ctx.moveTo(SX[a+CS0],SY[a+CS0]); for(let s=CS0+1;s<=CS1;s++) ctx.lineTo(SX[a+s],SY[a+s]); ctx.stroke();
if(RD > 0.01) ctx.setLineDash([]);
if(i>0 && A.cubo){ ctx.beginPath(); ctx.moveTo(SX[pe],SY[pe]); ctx.lineTo(SX[e],SY[e]); ctx.stroke(); } 
} }

const FE = (NB-1)*NS, FD = FE+NS-1, TE = 0, TD = NS-1; 
const eps = 1e-6, vFr = ca > eps, vFu = ca < -eps, vDi = sa < -eps, vEs = sa > eps;

let cad;
if(vFr && vDi) cad = [FE, FD, TD]; else if(vFr && vEs) cad = [FD, FE, TE];
else if(vFu && vDi) cad = [TE, TD, FD]; else if(vFu && vEs) cad = [TD, TE, FE];
else if(vFr) cad = [FE, FD]; else if(vFu) cad = [TE, TD]; else if(vDi) cad = [FD, TD]; else cad = [FE, TE];
ctx.lineWidth = lw0*A.cont; 
if(A.cubo){ ctx.beginPath();
ctx.moveTo(SX[cad[0]],SY[cad[0]]); for(const k of cad) ctx.lineTo(BX[k],BY[k]);
const fim = cad[cad.length-1]; ctx.lineTo(SX[fim],SY[fim]);
if(cad.length === 3){ ctx.moveTo(BX[cad[1]],BY[cad[1]]); ctx.lineTo(SX[cad[1]],SY[cad[1]]); }
if(A.vazado){ const cx = [FE, FD, TD, TE]; 
ctx.moveTo(BX[TE],BY[TE]); for(const k of cx) ctx.lineTo(BX[k],BY[k]);
for(const k of cx){ ctx.moveTo(BX[k],BY[k]); ctx.lineTo(SX[k],SY[k]); } }
ctx.stroke(); } 
ctx.globalAlpha = 1;
if(A.borda > 0) bordas(NB);

const c = (xdDe(off + L/2) % W + W) % W, n = Math.min(6, Math.floor(c/(W/7)));
const txt = String(n+1).padStart(2,"0") + "  " + NOMES[n];
if(rot.textContent !== txt) rot.textContent = txt;
if(ctx !== ctxTela && !A.vazado){ ctx.save(); ctx.globalCompositeOperation = "destination-over"; ctx.fillStyle = FUNDO; ctx.fillRect(0,0,Wc,Hc); ctx.restore(); } 
if(ctx !== ctxTela && A.rotulo) desenharRotulo(txt); 
if(n !== pecaAtual){ pecaAtual = n; if(marcarPeca) marcarPeca(n);
if(window.parent !== window) try { window.parent.postMessage({ absBlocoPeca: n }, "*"); } catch(_){} }
QNB = NB;
}
let pecaAtual = -1, marcarPeca = null;
const ctxTela = ctx;

function desenharRotulo(txt){
ctx.save(); ctx.globalAlpha = 0.42; ctx.fillStyle = LINHA; ctx.textBaseline = "bottom";
ctx.font = '400 10px "Satoshi",sans-serif';
if("letterSpacing" in ctx) ctx.letterSpacing = "1.8px";
ctx.fillText(txt.toUpperCase().replace(/ /g, "\u00a0"), 24, Hc - 22); ctx.restore();
}

const q = new URLSearchParams(location.search), t0 = parseFloat(q.get("t")||"0"), parado = q.has("parado");
const OFF0 = -L*0.55;
let pos = OFF0 + t0*VEL, ant = null, raf = 0;
tOnda = t0; 


function mostrada(p){
const f = A.trans; if(f >= 1) return p;
const c = p + L/2, q = Math.floor((c - CV[0])/WV), r = c - q*WV; 
let n = 0; while(n < 6 && r >= CV[n+1]) n++;
const c0 = CV[n], P = (n < 6 ? CV[n+1] : CV[0] + WV) - c0, tau = P > 0 ? (r - c0)/P : 0;
let s = Math.min(1, Math.max(0, (tau - (1-f)/2)/f));
const e = s*s*s*(s*(s*6-15)+10), k = Math.min(1, (1-f)/0.25); 
return q*WV + c0 + (tau*(1-k) + e*k)*P - L/2;
}
let off = mostrada(pos);
let SEG = false; 
let FRZ = false; 
let pausado = parado; 





let PASSO = 14, mCusto = 0, mVao = 16.7, nQ = 0, tentar = 0, espera = 8000;
function ritmo(vao, ts){
if(PASSO > 20){ if(ts > tentar){ PASSO = 14; mCusto = 0; mVao = 16.7; nQ = 0; } return; }
if(vao < 250) mVao += (vao - mVao)*0.05; nQ++;
if(nQ > 30 && (mCusto > 11 || mVao > 23)){ PASSO = 31; tentar = ts + espera; espera = Math.min(128000, espera*2); } }
let oculto = false, soCorre = false, tq = -1e9;


const CALMO = matchMedia("(prefers-reduced-motion: reduce)").matches;
let VIVO = 1, acordadoEm = performance.now();
function noSite(){ return window.parent !== window && document.documentElement.classList.contains("site-fechado") && !painelVisto(); }
function acordar(){ acordadoEm = performance.now(); if(VIVO < 1) pedir(); }
function laco(ts){
raf = 0; ultLaco = performance.now();
if(oculto || document.hidden){ ant = null; return; }
if(foraDeCena()){ if(!limpo){ ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,cv.width,cv.height); limpo = true; } ant = null; return; }
limpo = false;

if(ctx === ctxTela && ts - tq < PASSO){ pedir(); return; }
ritmo(ts - tq, ts); tq = ts;
const dt = ant !== null ? (ts-ant)/1000 : 0;


const quieto = false;
VIVO = quieto ? Math.max(0, VIVO - Math.min(0.1, dt)/1.5) : noSite() ? Math.min(1, VIVO + Math.min(0.1, dt)/0.6) : 1;
const corre = !pausado && !FRZ && !SEG && VIVO > 0, ondula = A.onda && !FRZ && !CALMO && VIVO > 0;
if(corre){ pos += dt*VEL*A.vel*VIVO; if(PALVO !== null) PALVO += dt*VEL*A.vel*VIVO; }
const indo = passoPeca(Math.min(0.1, dt)) | passoEstado(Math.min(0.1, dt));
if(ondula) tOnda += Math.min(0.1, dt)*VIVO;
ant = (!corre && ab === abAlvo && !ondula && RS === SA && !indo) ? null : ts;
if(ab !== abAlvo){ const d = Math.min(0.1, dt)/0.32; ab = abAlvo > ab ? Math.min(abAlvo, ab + d) : Math.max(abAlvo, ab - d); enquadrar(); }
const mexe = passoMouse(dt > 0 ? Math.min(0.1, dt) : 1/60), rola = passoRolagem(Math.min(0.1, dt));
off = mostrada(pos);

if(jaFez && performance.now() - jaEm < 12){ jaFez = false; pedir(); }
else { jaFez = false; const t1 = performance.now(); quadro(off); mCusto += (performance.now() - t1 - mCusto)*0.08; }
soCorre = !mexe && !rola && !indo && ab === abAlvo && !painelVisto();
if(corre || ab !== abAlvo || ondula || mexe || rola || indo) pedir();
}

let limpo = false;
function foraDeCena(){ return ctx === ctxTela && SOP < 0.004 && TR === TA && RS === SA && !painelVisto(); }
function painelVisto(){ return !document.documentElement.classList.contains("site-fechado") && !painel.hidden; }
document.addEventListener("visibilitychange", () => { if(!document.hidden) pedir(); });
function pedir(){ if(!raf) raf = requestAnimationFrame(laco); } 


let ultLaco = -1e9;
let jaFez = false, jaEm = -1e9;
function tique(){ if(!raf) return; const t = performance.now(); if(t - ultLaco < (PASSO > 20 ? 34 : 20)) return;
cancelAnimationFrame(raf); raf = 0; ultLaco = t; laco(t); }


function mirar(){
if(!MP || !QNB) return null;
let melhor = 1e18, bb = -1, bs = 0;
for(let b=0;b<QNB;b++){ const a = b*NS; for(let s=CS0;s<=CS1;s+=2){ const dx = SX[a+s] - MP.x, dy = SY[a+s] - MP.y, d = dx*dx + dy*dy;
if(d < melhor){ melhor = d; bb = b; bs = s; } } }
const raio = Math.max(40, esc*24);
return bb < 0 || melhor > raio*raio ? null : { x: -L/2 + bs*DX, t: BT[bb] };
}
function passoMouse(dt){ 
const km = 1 - Math.pow(0.82, dt*30), ki = 1 - Math.pow(0.93, dt*30);
const alvoI = MAlvo && A.mouse > 0 ? 1 : 0;
if(MAlvo){ if(MI < 0.01){ MX = MAlvo.x; MT = MAlvo.t; } else { MX += (MAlvo.x - MX)*km; MT += (MAlvo.t - MT)*km; } }
MI += (alvoI - MI)*ki; if(Math.abs(alvoI - MI) < 0.003) MI = alvoI;
return MI !== alvoI || (!!MAlvo && (Math.abs(MAlvo.x - MX) > 0.05 || Math.abs(MAlvo.t - MT) > 0.005));
}
function ponteiro(x, y){ if(FRZ || !isFinite(x) || !isFinite(y)) return; MP = { x, y }; MAlvo = mirar(); pedir(); }
function sairPonteiro(){ MP = null; MAlvo = null; pedir(); }

function irPeca(n){ const alvo = CV[n], c = pos + L/2; let d = ((alvo - c) % WV + WV) % WV; if(d > WV/2) d -= WV; pos += d; PALVO = null; pedir(); }

let PALVO = null;

function irSuave(n){ const alvo = CV[n], c = (PALVO !== null ? PALVO : pos) + L/2; let d = ((alvo - c) % WV + WV) % WV;
if(d < 0.5 && n !== pecaAtual) d += WV;
PALVO = (PALVO !== null ? PALVO : pos) + d; pedir(); }

function irPerto(n){ const alvo = CV[n], c = (PALVO !== null ? PALVO : pos) + L/2; let d = ((alvo - c) % WV + WV) % WV; if(d > WV/2) d -= WV;
PALVO = (PALVO !== null ? PALVO : pos) + d; pedir(); }
function segurar(n){ if(typeof n === "number" && n >= 0 && n <= 6){ SEG = true; irPerto(Math.round(n)); } else { SEG = false; pedir(); } }
function passoPeca(dt){ if(PALVO === null) return false;
const r = PALVO - pos; if(Math.abs(r) < 0.02){ pos = PALVO; PALVO = null; return false; }
const s = r*(1 - Math.exp(-dt*3.2)); pos += Math.sign(s)*Math.min(Math.abs(s), dt*WV*0.45); return true; } 
addEventListener("resize", ()=>{ medir(); atualizar(); medirPainel(); pedir(); });
addEventListener("orientationchange", ()=>{ medir(); pedir(); });
medir();
pedir();

const virg = (v, d) => v.toFixed(d).replace(".", ",");
const xv = v => "×" + virg(v,2);
const xv1 = v => virg(v,1);


const SE = {
naoCurvas: () => A.vista !== "curvas",
linhas: () => A.vista === "linhas",
trans: () => A.vista === "pontos" || (A.vista === "linhas" && A.malha),
curvas: () => A.vista === "curvas",
pontos: () => A.vista === "pontos",
naoPontos: () => A.vista !== "pontos",
onda: () => A.onda };
const NS_ = [["não", false], ["sim", true]];
const GRUPOS = [
{ id:"pecas", t:"peças", itens:[ "peca" ] },
{ id:"relevo", t:"relevo", itens:[
{ k:"relevo", nome:"altura do relevo", min:0, max:2.5, step:0.05, fmt:xv },
{ k:"terreno",nome:"terreno", min:0, max:TMAXK,step:0.05, fmt:xv },
{ k:"ruido", nome:"ruído", min:0, max:100, step:1, fmt:v => String(Math.round(v)) },
{ k:"vales", nome:"profundidade dos vales", min:0, max:1, step:0.05, fmt:v => v > 0 ? Math.round(v*100) + "% dos picos" : "sem vales" },
{ k:"relevos",nome:"quantidade de relevos", min:1, max:RMAX, step:1, fmt:v => String(Math.round(v)) } ] },
{ id:"desenho", t:"desenho", itens:[
{ k:"vista", nome:"tipo", sg:[["linhas", "linhas"], ["curvas", "curvas"], ["pontos", "pontos"]], largo:true },
{ k:"linhas", nome:"nº de linhas", min:4, max:NT, step:1, fmt:v => String(Math.round(v)), se:SE.naoCurvas },
{ k:"malha", nome:"transversais", sg:NS_, se:SE.linhas },
{ k:"ntrans", nome:"nº de transversais", min:2, max:MMAX, step:1, fmt:v => String(Math.round(v)), se:SE.trans },
{ k:"ncurvas",nome:"nº de curvas", min:8, max:120, step:1, fmt:v => String(Math.round(v)), se:SE.curvas },
{ k:"cima", nome:"vista", sg:[["câmera", false], ["de cima", true]], se:SE.curvas },
{ k:"ponto", nome:"tamanho do ponto", min:0.5, max:8, step:0.1, fmt:v => virg(v,1) + " px", se:SE.pontos },
{ k:"esp", nome:"espessura do traço", min:0.3, max:4, step:0.05, fmt:xv, se:SE.naoPontos },
{ k:"vazado", nome:"vazado", sg:NS_ } ] },
{ id:"movimento", t:"movimento", itens:[
{ k:"vel", nome:"velocidade", min:0, max:4, step:0.05, fmt:xv },
{ k:"trans", nome:"transição", min:0.08, max:1, step:0.01,
fmt:v => v >= 1 ? "contínua" : virg(v*WV/7/VEL/Math.max(A.vel, 0.05), 1) + " s" },
{ k:"dist", nome:"espaço entre peças", min:0, max:5, step:0.05, fmt:xv },
{ k:"onda", nome:"onda", sg:NS_ },
{ k:"ondaF", nome:"força da onda", min:0, max:8, step:0.1, fmt:xv1, se:SE.onda },
{ k:"ondaV", nome:"ritmo da onda", min:0, max:4, step:0.05, fmt:xv, se:SE.onda },
{ k:"ondaC", nome:"tamanho da onda", min:12, max:240, step:1, fmt:v => String(Math.round(v)), se:SE.onda },
{ k:"mouse", nome:"reação ao mouse", min:0, max:3, step:0.05, fmt:v => v > 0 ? xv(v) : "desligada" } ] },
{ id:"bloco", t:"bloco", itens:[
{ k:"persp", nome:"perspectiva", min:0, max:1, step:0.01, fmt:v => v > 0 ? Math.round(v*100) + "%" : "isométrica" },
{ k:"arrasto",nome:"arrastar", sg:[["gira", "girar"], ["move", "mover"]] },
{ k:"cubo", nome:"mostrar cubo", sg:NS_ },
{ k:"comp", nome:"comprimento", min:100, max:LMAX, step:10, fmt:v => String(Math.round(v)) },
{ k:"base", nome:"altura da base", min:0.4, max:3, step:0.05, fmt:xv },
{ k:"cont", nome:"traço do contorno", min:0.3, max:6, step:0.05, fmt:xv } ] },
{ id:"esmaecer", t:"esmaecer", itens:[
{ k:"opac", nome:"esmaecer tudo", min:0, max:1, step:0.01, inv:true, fmt:v => v < 1 ? Math.round((1 - v)*100) + "%" : "sem" } ] }, 
{ id:"visual", t:"visual", itens:[
{ k:"claro", nome:"fundo", sg:[["escuro", false], ["claro", true]] },
{ k:"rotulo", nome:"nome da peça", sg:NS_ } ] },
];

const CHAVE = "abs-bloco-grupos";
let abertos = { pecas: true, desenho: true };
try { const g = JSON.parse(semGuardar.getItem(CHAVE) || "null"); if(g && typeof g === "object") abertos = g; } catch(_){}
const grade = document.getElementById("ajGrade"), EL = {}, PC = [], SG = {}, VIS = [];
let btPausa = null;
for(const g of GRUPOS){
const sec = document.createElement("div"); sec.className = "aj-g";
const corpo = document.createElement("div"); corpo.className = "aj-c"; corpo.id = "aj-" + g.id;
corpo.setAttribute("role", "group"); corpo.setAttribute("aria-label", g.t);
const tt = document.createElement("button"); tt.type = "button"; tt.className = "aj-t"; tt.setAttribute("aria-controls", corpo.id);
const tn = document.createElement("span"); tn.textContent = g.t;
const si = document.createElement("span"); si.className = "aj-si"; si.setAttribute("aria-hidden", "true");
tt.append(tn, si);
const abrir = a => { corpo.hidden = !a; tt.setAttribute("aria-expanded", String(a)); si.textContent = a ? "−" : "+"; };
abrir(!!abertos[g.id]);
tt.addEventListener("click", () => { abertos[g.id] = corpo.hidden; abrir(abertos[g.id]);
try { semGuardar.setItem(CHAVE, JSON.stringify(abertos)); } catch(_){} });
sec.append(tt, corpo);
for(const c of g.itens){
if(c === "peca"){
const fi = document.createElement("div"); fi.className = "aj-pc";
NOMES.forEach((nm, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = String(i+1);
b.title = nm; b.setAttribute("aria-label", (i+1) + " " + nm); b.addEventListener("click", () => irPeca(i));
fi.append(b); PC.push(b); });
btPausa = document.createElement("button"); btPausa.type = "button"; btPausa.className = "aj-ac";
btPausa.addEventListener("click", () => pausar(!pausado));
corpo.append(fi, btPausa); continue;
}
let el;
if(c.sg){ 
el = document.createElement("div"); el.className = c.largo ? "aj-sg aj-sg-l" : "aj-sg"; el.setAttribute("role", "group"); el.setAttribute("aria-label", c.nome);
const nm = document.createElement("span"); nm.textContent = c.nome; el.append(nm); SG[c.k] = [];
for(const [rt, v] of c.sg){ const b = document.createElement("button"); b.type = "button"; b.textContent = rt;
b.addEventListener("click", () => escolher(c.k, v)); el.append(b); SG[c.k].push([b, v]); }
} else {
el = document.createElement("label"); el.className = "aj-l";
const sp_ = document.createElement("span"); sp_.textContent = c.nome;
const out = document.createElement("output");
const inp = document.createElement("input"); inp.type = "range"; inp.min = c.min; inp.max = c.max; inp.step = c.step;
inp.setAttribute("aria-label", c.nome);
inp.addEventListener("input", () => { const x = parseFloat(inp.value); definir(c.k, c.inv ? +(1 - x).toFixed(4) : x); });
el.append(sp_, out, inp); EL[c.k] = { inp, out, c };
}
if(c.se) VIS.push([el, c.se]);
corpo.append(el);
}
grade.append(sec);
}
document.getElementById("ajPr").addEventListener("click", salvarPrint);

function rolagem(){ grade.classList.toggle("mais", grade.scrollTop + grade.clientHeight < grade.scrollHeight - 2); }
grade.addEventListener("scroll", rolagem, { passive: true });
if("ResizeObserver" in window) new ResizeObserver(rolagem).observe(grade);
marcarPeca = n => PC.forEach((b, i) => { b.classList.toggle("on", i === n); b.setAttribute("aria-pressed", String(i === n)); });
if(pecaAtual >= 0) marcarPeca(pecaAtual);
function pausar(p){ pausado = p; btPausa.textContent = p ? "▸  continuar" : "❙❙  pausar"; pedir(); }
pausar(pausado);

function comprimento(v){ pos += L/2 - v/2; L = v; NS = Math.round(L/DX)+1; }
function valor(k){ return k === "linhas" ? (A.linhas === null ? linhasPadrao() : A.linhas) : k === "ntrans" ? ntrans() : A[k]; }

function distancia(k){ const c = pos + L/2, q = Math.floor((c - A0)/WV), x = v2d(c); vaos(k); pos = q*WV + d2v(x) - L/2; }

let atuT = 0;
function atualizar(){ if(noSite()){ if(!atuT) atuT = setTimeout(() => { atuT = 0; atualizarJa(); }, 400); return; } atualizarJa(); }
function atualizarJa(){ for(const k in EL){ const v = valor(k); EL[k].inp.value = EL[k].c.inv ? 1 - v : v; EL[k].out.textContent = EL[k].c.fmt(v); }
for(const k in SG) SG[k].forEach(([b, v]) => { b.classList.toggle("on", A[k] === v); b.setAttribute("aria-pressed", String(A[k] === v)); });
for(const [el, f] of VIS) el.hidden = !f();
if(typeof rolagem === "function") rolagem(); }

const meta = document.querySelector('meta[name="theme-color"]');
function escolher(k, v){
A[k] = v;
if(k === "claro"){ const c = v ? CORES.claro : CORES.escuro; LINHA = c.linha; FUNDO = c.fundo;
document.documentElement.classList.toggle("claro", v); meta.setAttribute("content", c.fundo); }
if(k === "rotulo") rot.classList.toggle("fora", !v);
if(k === "arrasto") document.documentElement.classList.toggle("mover", v === "mover");
if(k === "vista" || k === "cima"){ aplicarIncl(); enquadrar(); }
atualizar(); pedir();
}
function definir(k, v){
A[k] = v;
if(k === "linhas") linhas(v);
if(k === "comp") comprimento(v);
if(k === "dist") distancia(v);
if(k === "base") YBASE = YBASE0*v;
if(k === "relevo" || k === "terreno" || k === "ruido" || k === "comp" || k === "base" || k === "persp") enquadrar();
EL[k].out.textContent = EL[k].c.fmt(valor(k));
if(k === "vel" || k === "dist") EL.trans.out.textContent = EL.trans.c.fmt(A.trans); 
if((k === "linhas" || k === "comp") && A.ntrans === null){ EL.ntrans.inp.value = ntrans(); EL.ntrans.out.textContent = EL.ntrans.c.fmt(ntrans()); }
if(document.activeElement !== EL[k].inp) EL[k].inp.value = EL[k].c.inv ? 1 - valor(k) : valor(k);
pedir();
}
atualizar();
const bt = document.getElementById("ajBt"), painel = document.getElementById("aj");

function medirPainel(){
livre = (!painel.hidden && Wc < 600) ? Math.max(0, Hc - painel.getBoundingClientRect().top + 8) : 0;
abAlvo = livre > 0 ? 1 : 0;
if(livre === 0 && ab === 0) return;
if(livre === 0){ livre = livreAnt; } else livreAnt = livre; 
enquadrar(); pedir();
}
let livreAnt = 0;
if("ResizeObserver" in window) new ResizeObserver(() => { if(!painel.hidden) medirPainel(); }).observe(painel);
bt.addEventListener("click", () => { const abrir = painel.hidden; painel.hidden = !abrir; bt.setAttribute("aria-expanded", String(abrir)); medirPainel(); });
document.getElementById("ajPad").addEventListener("click", () => {
comprimento(PADRAO.comp); distancia(PADRAO.dist); Object.assign(A, PADRAO); YBASE = YBASE0*A.base; girar(A.giro); aplicarIncl(); linhas(linhasPadrao()); enquadrar();
escolher("claro", PADRAO.claro); escolher("rotulo", PADRAO.rotulo); escolher("onda", PADRAO.onda); escolher("vista", PADRAO.vista);
escolher("vazado", PADRAO.vazado);
pausar(parado);
});


function telaPrint(){
const c = document.createElement("canvas"); c.width = Math.round(Wc*2); c.height = Math.round(Hc*2);
const k = { ctx, DPR, ab, livre };
ctx = c.getContext("2d"); DPR = 2; ab = 0; enquadrar(); 
try { quadro(off); } finally { ctx = k.ctx; DPR = k.DPR; ab = k.ab; livre = k.livre; enquadrar(); }
return c;
}
function salvarPrint(){
const c = telaPrint(), nome = "abs-bloco-" + String(pecaAtual+1).padStart(2,"0") + ".png";
c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = nome;
document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, "image/png");
}


const INC = [2, 85], ZM = [0.4, 8];
const lim = (v, r) => Math.min(r[1], Math.max(r[0], v));
function camera(g, i, z){
g = ((g + 180) % 360 + 360) % 360 - 180;
A.giro = g; A.incl = lim(i, INC); A.zoom = lim(z, ZM);
girar(A.giro); aplicarIncl(); enquadrar(); pedir();
}
function cameraPadrao(){ A.px = PADRAO.px; A.py = PADRAO.py; camera(PADRAO.giro, PADRAO.incl, PADRAO.zoom); }

const PAN = [-0.6, 0.6];
function mover(x, y){ A.px = lim(x, PAN); A.py = lim(y, PAN); enquadrar(); pedir(); }
const dica = document.getElementById("dica");
if(matchMedia("(pointer: coarse)").matches) dica.textContent = "arraste para girar · pinça para zoom";
function usou(){ if(!dica.classList.contains("fora")){ dica.classList.add("fora"); setTimeout(() => dica.remove(), 1400); } }
const dedos = new Map(); 
let arr = null, pin = null, toque = null;
function distDedos(){ const [p, q] = [...dedos.values()]; return Math.hypot(p.x - q.x, p.y - q.y) || 1; }
function meioDedos(){ const [p, q] = [...dedos.values()]; return { x: (p.x + q.x)/2, y: (p.y + q.y)/2 }; }
let shift = false;
function comecar(){ 
arr = pin = null;

if(dedos.size === 1){ const p = [...dedos.values()][0]; arr = { x: p.x, y: p.y, g: A.giro, i: A.incl, px: A.px, py: A.py, mover: A.arrasto === "mover" || shift }; }
else if(dedos.size >= 2){ const m = meioDedos(); pin = { d: distDedos(), z: A.zoom, x: m.x, y: m.y, px: A.px, py: A.py }; }
cv.classList.toggle("arrasto", dedos.size > 0);
}
cv.addEventListener("pointerdown", e => {
usou(); e.preventDefault();
if(e.pointerType !== "mouse"){ 
const ag = performance.now();
if(toque && ag - toque.t < 320 && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) < 30 && dedos.size === 0){ toque = null; cameraPadrao(); }
else toque = { t: ag, x: e.clientX, y: e.clientY };
}
dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
try { cv.setPointerCapture(e.pointerId); } catch(_){}
shift = e.shiftKey; sairPonteiro(); comecar();
});
const calmoBloco = matchMedia("(prefers-reduced-motion: reduce)");
cv.addEventListener("pointermove", e => {
if(!dedos.has(e.pointerId)){ 
if(e.pointerType === "mouse" && !calmoBloco.matches) ponteiro(e.clientX, e.clientY);
return; }
dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
if(pin && dedos.size >= 2){ const m = meioDedos(); A.px = lim(pin.px + (m.x - pin.x)/Wc, PAN); A.py = lim(pin.py + (m.y - pin.y)/Hc, PAN);
camera(A.giro, A.incl, pin.z*distDedos()/pin.d); }
else if(arr){ const p = dedos.get(e.pointerId);
if(arr.mover) mover(arr.px + (p.x - arr.x)/Wc, arr.py + (p.y - arr.y)/Hc);
else camera(arr.g + (p.x - arr.x)*0.4, arr.i + (p.y - arr.y)*0.25, A.zoom); }
});
cv.addEventListener("pointerleave", e => { if(e.pointerType === "mouse" && !dedos.size) sairPonteiro(); });
function soltar(e){ if(!dedos.delete(e.pointerId)) return; comecar(); }
cv.addEventListener("pointerup", soltar); cv.addEventListener("pointercancel", soltar);
cv.addEventListener("dblclick", e => { e.preventDefault(); cameraPadrao(); });
cv.addEventListener("wheel", e => {
e.preventDefault(); usou();
const d = e.deltaMode === 1 ? e.deltaY*16 : e.deltaMode === 2 ? e.deltaY*Hc : e.deltaY;
camera(A.giro, A.incl, A.zoom*Math.exp(-d*(e.ctrlKey ? 0.01 : 0.0015))); 
}, { passive: false });


const toqueNoSite = window.parent !== window && matchMedia("(hover: none)").matches;
if(toqueNoSite) cv.style.touchAction = "auto";
else {
for(const ev of ["gesturestart", "gesturechange", "gestureend"]) cv.addEventListener(ev, e => e.preventDefault());
cv.addEventListener("touchstart", e => e.preventDefault(), { passive: false });
}
cv.addEventListener("contextmenu", e => { if(dedos.size) e.preventDefault(); });





const CFG = "abs-bloco-configs", OPC = { vista: ["linhas", "curvas", "pontos"] };
const numTxt = v => String(+(+v).toFixed(6));
function codificar(){
const p = [];
for(const k in PADRAO){ const v = A[k]; if(v === PADRAO[k] || v === null || v === undefined) continue;
p.push(k + ":" + (typeof v === "boolean" ? (v ? 1 : 0) : typeof v === "number" ? numTxt(v) : v)); }
const cc = (xdDe(mostrada(pos) + L/2) % W + W) % W; 
p.push("pos:" + numTxt(((pos % WV) + WV) % WV), "peca:" + (Math.min(6, Math.floor(cc/(W/7))) + 1));
if(pausado) p.push("pausa:1");
if(A.onda) p.push("to:" + numTxt(tOnda));
return p.join(",");
}
function decodificar(s){
if(!s) return null; const o = {};
for(const par of String(s).split(",")){ const i = par.indexOf(":"); if(i < 1) continue;
const k = par.slice(0, i), t = par.slice(i+1);
if(k === "pos" || k === "peca" || k === "to"){ const n = parseFloat(t); if(isFinite(n)) o[k] = n; continue; }
if(k === "pausa"){ o.pausa = t === "1"; continue; }
if(!(k in PADRAO)) continue;
const d = PADRAO[k];
if(typeof d === "boolean") o[k] = t === "1";
else if(typeof d === "string"){ if(OPC[k] && OPC[k].includes(t)) o[k] = t; }
else { let n = parseFloat(t); if(!isFinite(n)) continue;
if(EL[k]) n = Math.min(+EL[k].c.max, Math.max(+EL[k].c.min, n));
if(k === "px" || k === "py") n = Math.min(0.6, Math.max(-0.6, n));
o[k] = n; } }
return o;
}

function aplicarConfig(o){
const n = Object.assign({}, PADRAO);
for(const k in PADRAO) if(k in o) n[k] = o[k];
n.giro = ((n.giro + 180) % 360 + 360) % 360 - 180; n.incl = lim(n.incl, INC); n.zoom = lim(n.zoom, ZM);
comprimento(n.comp); distancia(n.dist); Object.assign(A, n); YBASE = YBASE0*A.base; girar(A.giro); aplicarIncl();
linhas(A.linhas === null ? linhasPadrao() : A.linhas); enquadrar();
escolher("claro", A.claro); escolher("rotulo", A.rotulo); escolher("onda", A.onda); escolher("vista", A.vista); escolher("vazado", A.vazado);
if("pos" in o) pos = o.pos; else if("peca" in o) irPeca(Math.min(6, Math.max(0, Math.round(o.peca) - 1)));
if("to" in o) tOnda = o.to;
off = mostrada(pos);
pausar(!!o.pausa);
}
const urlDe = c => location.href.split(/[?#]/)[0] + "?c=" + c;

const avisoEl = document.createElement("div"); avisoEl.className = "aviso"; avisoEl.setAttribute("role", "status"); document.body.append(avisoEl);
let avisoT = 0;
function aviso(t){ usou(); avisoEl.textContent = t; avisoEl.classList.add("on"); clearTimeout(avisoT);
avisoT = setTimeout(() => avisoEl.classList.remove("on"), 2200); }

let cfgs = [];
try { const l = JSON.parse(semGuardar.getItem(CFG) || "[]"); if(Array.isArray(l)) cfgs = l.filter(it => it && typeof it.c === "string" && typeof it.nome === "string"); } catch(_){}
function gravarCfgs(){ try { semGuardar.setItem(CFG, JSON.stringify(cfgs)); } catch(_){} }
let ativa = null; 

const secC = document.createElement("div"); secC.className = "aj-g";
const corpoC = document.createElement("div"); corpoC.className = "aj-c"; corpoC.id = "aj-configs";
corpoC.setAttribute("role", "group"); corpoC.setAttribute("aria-label", "minhas configurações");
const ttC = document.createElement("button"); ttC.type = "button"; ttC.className = "aj-t"; ttC.setAttribute("aria-controls", corpoC.id);
const tnC = document.createElement("span"); tnC.textContent = "minhas configurações";
const siC = document.createElement("span"); siC.className = "aj-si"; siC.setAttribute("aria-hidden", "true");
ttC.append(tnC, siC); secC.append(ttC, corpoC); grade.append(secC);
const abrirC = a => { corpoC.hidden = !a; ttC.setAttribute("aria-expanded", String(a)); siC.textContent = a ? "−" : "+"; };
abrirC(abertos.configs !== false);
ttC.addEventListener("click", () => { abertos.configs = corpoC.hidden; abrirC(abertos.configs);
try { semGuardar.setItem(CHAVE, JSON.stringify(abertos)); } catch(_){} });
const cf = document.createElement("div"); cf.className = "aj-cf";
const listaC = document.createElement("div"); listaC.className = "aj-cl";

const nmC = document.createElement("div"); nmC.className = "aj-nm";
const nmIn = document.createElement("input"); nmIn.type = "text"; nmIn.maxLength = 40; nmIn.setAttribute("aria-label", "nome da configuração");
nmIn.autocomplete = "off"; nmIn.spellcheck = false;
const nmLk = document.createElement("button"); nmLk.type = "button"; nmLk.textContent = "copiar link";
nmC.append(nmIn, nmLk);

const lkC = document.createElement("div"); lkC.className = "aj-lk"; lkC.hidden = true;
const lkT = document.createElement("span"); lkT.textContent = "copie o link";
const lkV = document.createElement("div"); lkC.append(lkT, lkV);
lkV.addEventListener("click", () => { try { const r = document.createRange(); r.selectNodeContents(lkV); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); } catch(_){} });
cf.append(listaC, nmC, lkC); corpoC.append(cf);
nmIn.addEventListener("change", () => { if(!ativa) return; const v = nmIn.value.trim(); if(v) ativa.nome = v; nmIn.value = ativa.nome; gravarCfgs(); desenharCfgs(); });
nmIn.addEventListener("keydown", e => { if(e.key === "Enter") nmIn.blur(); });
nmLk.addEventListener("click", () => { if(ativa) copiarLink(ativa.c, ""); });
function desenharCfgs(){
listaC.textContent = "";
for(const it of cfgs){
const ch = document.createElement("span"); ch.className = "aj-cb";
const b = document.createElement("button"); b.type = "button"; b.textContent = it.nome; b.classList.toggle("on", it === ativa);
b.setAttribute("aria-pressed", String(it === ativa)); b.title = "carregar " + it.nome;
b.addEventListener("click", () => { const o = decodificar(it.c); if(!o) return; aplicarConfig(o); ativa = it; lkC.hidden = true; desenharCfgs(); aviso(it.nome + " carregada"); });
const x = document.createElement("button"); x.type = "button"; x.className = "aj-x"; x.textContent = "×"; x.setAttribute("aria-label", "apagar " + it.nome);
x.addEventListener("click", () => {
if(x.classList.contains("ok")){ cfgs.splice(cfgs.indexOf(it), 1); if(ativa === it) ativa = null; gravarCfgs(); desenharCfgs(); aviso(it.nome + " apagada"); return; }
x.classList.add("ok"); x.textContent = "apagar?";
setTimeout(() => { if(x.isConnected){ x.classList.remove("ok"); x.textContent = "×"; } }, 3000); });
ch.append(b, x); listaC.append(ch);
}
nmC.hidden = !ativa; if(ativa && document.activeElement !== nmIn) nmIn.value = ativa.nome;
secC.hidden = cfgs.length === 0 && lkC.hidden;
rolagem();
}

function copiarLink(c, pre){
const url = urlDe(c); let ok = false;
try { const ta = document.createElement("textarea"); ta.value = url; ta.setAttribute("readonly", "");
ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px;pointer-events:none";
document.body.append(ta); ta.select(); ta.setSelectionRange(0, url.length); ok = document.execCommand("copy"); ta.remove(); } catch(_){ ok = false; }
const falhou = () => { lkV.textContent = url; lkC.hidden = false; abrirC(true); desenharCfgs(); lkC.scrollIntoView({ block: "nearest" }); aviso(pre + "copie o link no painel"); };
if(ok){ lkC.hidden = true; desenharCfgs(); aviso(pre + "link copiado"); return; }
try { if(navigator.clipboard && navigator.clipboard.writeText){
navigator.clipboard.writeText(url).then(() => { lkC.hidden = true; desenharCfgs(); aviso(pre + "link copiado"); }, falhou); return; } } catch(_){}
falhou();
}
document.getElementById("ajCfg").addEventListener("click", () => {
const c = codificar();
let n = cfgs.length + 1; for(const it of cfgs){ const m = /^config (\d+)$/.exec(it.nome); if(m) n = Math.max(n, +m[1] + 1); }
const it = { nome: "config " + n, c, quando: Date.now() };
cfgs.push(it); ativa = it; gravarCfgs();
abrirC(true); desenharCfgs(); grade.scrollTop = grade.scrollHeight;
copiarLink(c, it.nome + " salva · ");
});
desenharCfgs();
document.getElementById("ajPad").addEventListener("click", () => { ativa = null; lkC.hidden = true; desenharCfgs(); });

{ const cq = q.get("c"); if(cq){ const o = decodificar(cq); if(o) aplicarConfig(o); } }





let EST = null, estInt = 0;


function congelar(v){ v = !!v; if(v === FRZ) return; FRZ = v; if(FRZ){ EST = null; SA = RS; TA = TR; } pedir(); } 
function estadoJa(p){ const f = FRZ; FRZ = false; estado(p); for(let i = 0; i < 4 && EST; i++) passoEstado(10); FRZ = f; EST = null; atualizar(); pedir(); avisarPai(); }
const EST_INT = { linhas: 1, ncurvas: 1, ntrans: 1, relevos: 1 }, EST_ESC = { vista: 1, cubo: 1, vazado: 1, malha: 1, onda: 1, cima: 1 };
function estado(p){ if(!p || typeof p !== "object"){ EST = null; return; }
EST = {}; for(const k in p) if(k in PADRAO && !(k in { claro: 1, rotulo: 1, saida: 1, rolar: 1 })) EST[k] = p[k];
for(const k in EST_ESC) if(k in EST && EST[k] !== A[k]) escolher(k, EST[k]);
pedir(); }
function passoEstado(dt){ if(!EST) return false;

estInt += dt; const vezInt = estInt > 0.03, fi = Math.max(1 - Math.exp(-estInt*4), 0.08); if(vezInt) estInt = 0;
const f = 1 - Math.exp(-dt*4); let falta = false, cam = false, enq = false;
for(const k in EST){ const v = EST[k]; if(typeof v !== "number" || !isFinite(v) || k in EST_ESC) continue;
if(typeof A[k] !== "number"){ if(k === "linhas") linhas(v); A[k] = v; continue; }
const a = A[k];
if(k in EST_INT){ const nv = Math.round(a + (v - a)*fi); if(nv !== a){ falta = true; if(!vezInt) continue; if(k === "linhas") linhas(nv); A[k] = nv; } continue; }
let d = v - a; if(k === "giro"){ d = ((d + 180) % 360 + 360) % 360 - 180; }
if(Math.abs(d) < 1e-4){ continue; }
falta = true; const nv = Math.abs(d)*f < 1e-4 ? a + d : a + d*f;
if(k === "giro" || k === "incl" || k === "zoom"){ A[k] = nv; cam = true; }
else if(k === "comp") comprimento(nv), A.comp = nv, enq = true;
else if(k === "dist") distancia(nv), A.dist = nv;
else { A[k] = nv; if(k === "base") YBASE = YBASE0*nv; if(k in { relevo:1, terreno:1, ruido:1, base:1, persp:1, px:1, py:1 }) enq = true; } }
if(cam) camera(A.giro, A.incl, A.zoom); else if(enq) enquadrar();
if(!falta){ EST = null; atualizar(); }
return falta; }
function api(o){ if(!o || typeof o !== "object") return;
if(typeof o.congelar === "boolean") congelar(o.congelar);
if("estadoJa" in o && o.estadoJa) estadoJa(o.estadoJa);
if("estado" in o && !FRZ) estado(o.estado);
if(o.ponteiro === null) sairPonteiro(); else if(o.ponteiro){ acordar(); ponteiro(+o.ponteiro.x, +o.ponteiro.y); }
if(o.arrasto === "girar" || o.arrasto === "mover") escolher("arrasto", o.arrasto);
if(o.centro) mover(0, 0);
if(o.acordar) acordar();
if(typeof o.visivel === "boolean" && o.visivel === oculto){ oculto = !o.visivel; if(!oculto) pedir(); }
if(!FRZ && typeof o.rolagem === "number" && isFinite(o.rolagem)){ SA = Math.max(0, Math.min(FORMAS.length, o.rolagem)); pedir(); }
if("segurar" in o){ acordar(); segurar(o.segurar); }
if(typeof o.peca === "number" && o.peca >= 0 && o.peca <= 6){ if(o.suave === false) irPeca(Math.round(o.peca)); else irSuave(Math.round(o.peca)); }
if(!FRZ && typeof o.saida === "number" && isFinite(o.saida)){ const v = Math.max(0, Math.min(2, o.saida)); if(v !== TA){ TA = v; pedir(); } }
if(o.centro) avisarPai(); }

const configAgora = () => ({ c: codificar(), parametros: Object.assign({}, A) });

let avisoPaiT = 0;
function avisarPai(){ if(window.parent === window) return; clearTimeout(avisoPaiT);
avisoPaiT = setTimeout(() => { try { window.parent.postMessage({ absBlocoConfig: configAgora() }, "*"); } catch(_){} }, 350); }
["input", "change", "pointerup", "wheel", "click", "keyup"].forEach(t => document.addEventListener(t, avisarPai, true));

document.addEventListener("keydown", e => { if(window.parent === window || !(e.metaKey || e.ctrlKey) || e.altKey) return;
const k = (e.key || "").toLowerCase(); if(k !== "z" && k !== "y") return;
const t = e.target; if(t && (t.isContentEditable || t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && !/^(range|button|checkbox|radio)$/.test(t.type)))) return;
e.preventDefault(); try { window.parent.postMessage({ absBlocoTecla: { k, shift: e.shiftKey } }, "*"); } catch(_){} }, true);

function carregar(c){ const o = decodificar(c); if(!o) return; delete o.pos; delete o.peca; delete o.to; o.pausa = pausado;
EST = null; aplicarConfig(o); atualizar(); pedir(); }


function medirDesenho(){ const Q = 4, w = Math.max(1, Math.ceil(Wc/Q)), h = Math.max(1, Math.ceil(Hc/Q)), c = document.createElement("canvas"); c.width = w; c.height = h;
const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(cv, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data;
let a = 1e9, b = -1, e = 1e9, f = -1;
for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) if(d[(j*w + i)*4 + 3] > 30){ if(i < a) a = i; if(i > b) b = i; if(j < e) e = j; if(j > f) f = j; }
return b < 0 ? null : { x0: a*Q, x1: (b + 1)*Q, y0: e*Q, y1: (f + 1)*Q, w: Wc, h: Hc }; }
function caixaDe(p){ if(!p || typeof p !== "object" || !Wc || !Hc) return null;
const ant = {}; for(const k in p) if(k in A) ant[k] = A[k];
const e0 = EST, f0 = FRZ, s0 = SOP; FRZ = false;
const aplica = o => { estado(o); for(let i = 0; i < 6 && EST; i++) passoEstado(10); EST = null; };
let r = null; try { aplica(p); SOP = 1; quadro(mostrada(pos)); r = medirDesenho(); } catch(_){}
SOP = s0; aplica(ant); EST = e0; FRZ = f0;

if(!refazer){ refazer = true; queueMicrotask(() => { if(refazer){ refazer = false; quadro(mostrada(pos)); } }); }
return r; }
let refazer = false;
window.absBloco = { _teste: p => { if(p != null){ pos = p; pedir(); } return { VB: [...VB], GV: [...GV], GD, L, WV, pos }; }, 
ponteiro: (x, y) => api({ ponteiro: { x, y } }), sair: () => api({ ponteiro: null }),
arrasto: m => api({ arrasto: m }), centro: () => api({ centro: 1 }), reacao: () => MI,
rolagem: s => api({ rolagem: s }), saida: t => api({ saida: t }), peca: (n, suave) => api({ peca: n, suave }), visivel: v => api({ visivel: !!v }), acordar: () => api({ acordar: 1 }), rolagemAgora: () => ({ SA, RS, RZ, RO, RD }), config: configAgora, carregar, estado: p => api({ estado: p }), congelar: v => api({ congelar: !!v }), estadoJa: p => api({ estadoJa: p }), congelado: () => FRZ, segurar: n => api({ segurar: n }), segurado: () => SEG, tique, caixa: caixaDe, ja: () => { off = mostrada(pos); refazer = false; quadro(off); jaFez = true; jaEm = performance.now(); }, aplicar: o => aplicarConfig(o) };
addEventListener("message", e => { const d = e.data; if(d && typeof d === "object" && d.absBloco) api(d.absBloco); });
})();
