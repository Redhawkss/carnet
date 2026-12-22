/* Moteur de paysages du carnet : un relief érodé, un soleil, de la brume, de l'eau.
   gcc -O3 -march=native -ffast-math -fopenmp rendu.c -o rendu -lm
   ./rendu type=montagne seed=3 out=x.ppm [clé=valeur…]  — voir paysages.py */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
#define N 2048
typedef struct{float x,y,z;}V;
static inline V v(float x,float y,float z){V r={x,y,z};return r;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);}
static inline V mv(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V nrm(V a){return mul(a,1.f/sqrtf(dot(a,a)));}
static inline V mix(V a,V b,float t){return add(mul(a,1-t),mul(b,t));}
static inline float cl(float x){return x<0?0:x>1?1:x;}
static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static inline float clampf_(float x,float a,float b){return x<a?a:x>b?b:x;}
static float *H,*M;static int seed=1;
static inline uint32_t hh(int x,int y,int s){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)(s+seed*7919)*2246822519u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static inline float h01(int x,int y,int s){return (hh(x,y,s)&0xffffff)/16777215.f;}
/* periodic gradient noise, period p */
static float gn(float x,float y,int p,int s){int i=floorf(x),j=floorf(y);float fx=x-i,fy=y-j,u=fx*fx*fx*(fx*(fx*6-15)+10),w=fy*fy*fy*(fy*(fy*6-15)+10),r[4];
 for(int k=0;k<4;k++){int a=((i+(k&1))%p+p)%p,b=((j+(k>>1))%p+p)%p;float t=h01(a,b,s)*6.2831853f;r[k]=cosf(t)*(fx-(k&1))+sinf(t)*(fy-(k>>1));}
 return 1.5f*((r[0]*(1-u)+r[1]*u)*(1-w)+(r[2]*(1-u)+r[3]*u)*w);}
static float fbm(float x,float y,int p,int o,int s,float g){float a=1,t=0;for(int k=0;k<o;k++){t+=a*gn(x*p,y*p,p,s+k);p*=2;a*=g;}return t;}
static float rdg(float x,float y,int p,int o,int s,float g){float a=1,t=0,w=1;for(int k=0;k<o;k++){float n=1-fabsf(gn(x*p,y*p,p,s+k));n*=n;n*=w;w=cl(n*1.8f);t+=a*n;p*=2;a*=g;}return t;}
#define W(i) ((i)&(N-1))
static inline float bil(const float*A,float x,float y){x*=N;y*=N;float fx=floorf(x),fy=floorf(y);int i=(int)fx,j=(int)fy;fx=x-fx;fy=y-fy;
 const float*a=A+W(j)*N,*b=A+W(j+1)*N;int i0=W(i),i1=W(i+1);return (a[i0]*(1-fx)+a[i1]*fx)*(1-fy)+(b[i0]*(1-fx)+b[i1]*fx)*fy;}
/* droplet erosion */
static void erode(int n,float str){uint32_t st=seed*2654435761u+17;
#define R (st=st*1664525u+1013904223u,(st>>8)/16777216.f)
 for(int d=0;d<n;d++){float x=R*N,y=R*N,dx=0,dy=0,sp=1,w=1,se=0;
  for(int l=0;l<90;l++){int i=(int)x,j=(int)y;float u=x-i,q=y-j;int a=W(j)*N+W(i),b=W(j)*N+W(i+1),c=W(j+1)*N+W(i),e=W(j+1)*N+W(i+1);
   float gx=(H[b]-H[a])*(1-q)+(H[e]-H[c])*q,gy=(H[c]-H[a])*(1-u)+(H[e]-H[b])*u,h=(H[a]*(1-u)+H[b]*u)*(1-q)+(H[c]*(1-u)+H[e]*u)*q;
   gx*=N;gy*=N;dx=dx*.12f-gx*.88f;dy=dy*.12f-gy*.88f;float L=sqrtf(dx*dx+dy*dy);if(L<1e-6)break;dx/=L;dy/=L;x+=dx;y+=dy;if(x<0)x+=N;if(y<0)y+=N;if(x>=N)x-=N;if(y>=N)y-=N;
   float dh=bil(H,x/N,y/N)-h,cap=fmaxf(-dh*N,.02f)*sp*w*5.f/N*str;
   if(se>cap||dh>0){float k=dh>0?fminf(dh,se):(se-cap)*.3f;se-=k;H[a]+=k*(1-u)*(1-q);H[b]+=k*u*(1-q);H[c]+=k*(1-u)*q;H[e]+=k*u*q;}
   else{float k=fminf((cap-se)*.3f,-dh);se+=k;for(int yy=-1;yy<=2;yy++)for(int xx=-1;xx<=2;xx++){float D=1.9f-hypotf(xx-u,yy-q);if(D>0)H[W(j+yy)*N+W(i+xx)]-=k*D*.115f;}}
   sp=sqrtf(fmaxf(0,sp*sp-dh*N*.25f));if(sp>3)sp=3;w*=.985f;}}}
/* ---- scene ---- */
static char type[32]="montagne",out[256]="o.ppm";static int S=900,AA=2;
static float P_az=.6,P_el=.16,P_fog=1,P_hf=1,P_alt=.05,P_pitch=-.04,P_fov=.62,P_snow=9,P_wl=-9,P_amp=.2,P_warm=.5,P_x=.5,P_y=.1,P_wave=1,P_exp=1,P_cloud=.4,P_pos=.5,P_dist=.5;
static V C_tree,C_grass,C_rock,C_soil,C_water,Sun,SunC,SkyZ,SkyH,FogC;static float hmax;static int forest=0,city=0,dune=0,fields=0;
static inline float ht(float x,float y){if(city==2){int i=(int)floorf(x*N),j=(int)floorf(y*N);return H[W(j)*N+W(i)];}return bil(H,x,y);}
static float cloud(V d){if(d.z<.01f)return 0;float k=.35f/(d.z+.09f);return ss(.0f,1.3f,fbm(d.x*k*.35f+.3f,d.y*k*.12f+.2f,4,6,900,.52f)+.25f)*ss(.0f,.22f,d.z)*P_cloud;}
static V sky(V d,int sun){float z=fmaxf(d.z,0);V c=mix(SkyH,SkyZ,1-expf(-z*4.2f));float s=fmaxf(dot(d,Sun),0);
 c=add(c,mul(SunC,.10f*powf(s,5)+.16f*powf(s,40)));if(sun)c=add(c,mul(SunC,.35f*powf(s,500)));float q=cloud(d);c=mix(c,add(mul(SunC,.30f+.25f*powf(s,6)),mul(SkyH,.5f)),q*.6f);return c;}
static float march(V o,V d,float tm,float t){float px=.0011f;for(int i=0;i<900&&t<tm;i++){V p=add(o,mul(d,t));if(d.z>0&&p.z>hmax)return -1;float h=p.z-ht(p.x,p.y);if(h<px*t*.35f){return t;}t+=city==2?fminf(fmaxf(h*.16f,.00035f+t*.0004f),.02f):fmaxf(h*(city?.22f:.38f),px*t*.6f);}return t>=tm?-1:t;}
static float shadow(V p){float t=.0016f,r=1;for(int i=0;i<150&&t<.7f;i++){V q=add(p,mul(Sun,t));if(q.z>hmax)break;float h=q.z-ht(q.x,q.y);if(h<0)return 0;r=fminf(r,26*h/t);t+=fmaxf(h*.5f,.0011f);}return cl(r);}
static V fogit(V c,V o,V d,float t){float b=9.f*P_hf,a=2.1f*P_fog*expf(-(o.z-(P_wl>-1?P_wl:0))*b);float k=d.z*b;float f=fabsf(k*t)<1e-3?a*t:a*(1-expf(-k*t))/k;float am=1-expf(-fmaxf(f,0)-t*.10f*P_fog);float s=fmaxf(dot(d,Sun),0);
 V fc=add(FogC,mul(SunC,.20f*powf(s,4)));return mix(c,fc,cl(am));}
static V terrain(V p,V d,float t){float e=fmaxf(.0006f,t*(city==2?.0006f:.0012f));V n=nrm(v(ht(p.x-e,p.y)-ht(p.x+e,p.y),ht(p.x,p.y-e)-ht(p.x,p.y+e),2*e));
 float det=cl(1-t*1.4f);if(det>0&&!city){float a=(dune?.05f:.16f)*det;n=nrm(add(n,v(a*fbm(p.x,p.y,256,3,300,.6f),a*fbm(p.x,p.y,256,3,310,.6f),0)));}
 float nz=fbm(p.x,p.y,16,5,400,.55f),fine=fbm(p.x,p.y,220,3,420,.6f),m=bil(M,p.x,p.y);V al;
 if(city){float r=m;al=n.z>.985f?mul(C_soil,.8f):n.z>.35f?mul(C_rock,.75f+.5f*r):mul(C_grass,.75f+.45f*r);al=mul(al,1+.12f*fine);
  if(n.z<.3f&&t<1.6f){float u=(fabsf(n.x)>fabsf(n.y)?p.y:p.x)*N/9.f,w=p.z*N/11.f;float wx=u-floorf(u),wz=w-floorf(w);if(wx>.34f&&wx<.62f&&wz>.3f&&wz<.72f)al=mul(al,.42f+.4f*cl(t*.6f));}}
 else{float sl=ss(.93f,.72f,n.z+.05f*nz);al=mix(mix(C_grass,C_soil,cl(.5f+.55f*nz)),C_rock,sl);al=mul(al,1+.22f*fine*det+.12f*nz);
  if(fields&&m<1.2f){float k=m;al=mix(al,mix(C_soil,C_grass,k),.75f);al=mul(al,1+.05f*sinf((p.x*(k-.5f)+p.y*k)*2600)*det);}
  if(m>1.2f){float k=cl((m-1.2f)*1.6f),tn=cl(m-2);V g=mul(mix(C_tree,mix(C_tree,C_soil,.35f),tn),.65f+.7f*tn+.25f*fine);al=mix(al,g,k);}
  float d2=cl(1-t*5);if(d2>0)al=mul(al,1+d2*(.30f*fbm(p.x,p.y,1000,3,430,.65f)+.12f*fbm(p.x,p.y,5000,2,440,.6f)));
  if(P_snow<5){float s=ss(P_snow-.012f,P_snow+.02f,p.z+.02f*nz+.008f*fine)*ss(.60f,.78f,n.z+.05f*fine);al=mix(al,v(.86f,.89f,.95f),s);}
  if(P_wl>-1){float b=ss(P_wl+.0035f,P_wl+.0008f,p.z);al=mix(al,mul(C_soil,.75f),b*.8f);}}
 float df=cl(dot(n,Sun)),sh=df>0?shadow(add(p,mul(n,.0012f))):0;float amb=.5f+.5f*n.z,bk=cl(dot(n,nrm(v(-Sun.x,-Sun.y,.25f))));
 V L=add(mul(SunC,df*sh*2.5f),add(mul(mix(SkyH,SkyZ,.55f),amb*.62f),mul(SunC,bk*.10f)));return mv(al,L);}
static float wgn(float x,float y,int s){return gn(x,y,1<<20,s);}
static V trace(V o,V d){float tw=d.z<0&&P_wl>-1?(P_wl-o.z)/d.z:1e9,t=march(o,d,fminf(4.2f,tw),.004f);V c;
 if(t>0){V p=add(o,mul(d,t));c=fogit(terrain(p,d,t),o,d,t);return c;}
 if(tw<1e8){V p=add(o,mul(d,tw));float a=.055f*P_wave/(1+tw*3.5f);V n=v(0,0,1);float f=190;for(int k=0;k<5;k++){float g=a*(k<2?1:.7f);n.x+=g*wgn(p.x*f+k*7,p.y*f*2.6f,500+k);n.y+=g*1.5f*wgn(p.x*f*.8f+k*3,p.y*f*2.6f,520+k);f*=2.05f;}n=nrm(n);
  V r=add(d,mul(n,-2*dot(d,n)));if(r.z<.004f)r.z=.004f;r=nrm(r);float tr=march(p,r,1.8f,.004f);V rc=tr>0?fogit(terrain(add(p,mul(r,tr)),r,tr+tw),p,r,tr):sky(r,0);
  float fr=.03f+.97f*powf(1-cl(-dot(d,n)),5);V dp=mul(C_water,.55f+.45f*cl(Sun.z*2.4f));float bed=cl((P_wl-ht(p.x,p.y))*55);dp=mix(mix(mul(C_soil,.55f),mul(C_water,1.5f),.6f),dp,bed);c=mix(dp,rc,cl(fr));
  V hv=nrm(add(Sun,mul(d,-1)));c=add(c,mul(SunC,.55f*powf(cl(dot(n,hv)),420)));return fogit(c,o,d,fminf(tw,6));}
 c=sky(d,1);float hz=expf(-fmaxf(d.z,0)*(16.f/P_fog));return mix(c,add(FogC,mul(SunC,.20f*powf(fmaxf(dot(d,Sun),0),4))),hz*.92f);}
/* ---- architecture: arcades and stairs opening on the sea, in plain plaster ---- */
static float bx(V p,V b){float x=fabsf(p.x)-b.x,y=fabsf(p.y)-b.y,z=fabsf(p.z)-b.z;float a=fmaxf(x,0),c=fmaxf(y,0),d=fmaxf(z,0);return sqrtf(a*a+c*c+d*d)+fminf(fmaxf(x,fmaxf(y,z)),0);}
static int arc=0;static _Thread_local int mid;
static float arch2(float x,float z,float w,float h){float zz=z-h;return zz>0?w-hypotf(x,zz):w-fabsf(x);} /* >0 inside the opening */
static float sdf(V p){float d=p.z;mid=0;float t;
 if(arc==4){ /* a skyline behind a bay */
  float c=1.f;int I=(int)floorf(p.x/c),J=(int)floorf(p.y/c);d=p.z;t=1e9;for(int b=-1;b<2;b++)for(int a=-1;a<2;a++){int i=I+a,j=J+b;if(j<9||j>34)continue;float cx=(i+.5f)*c,cy=(j+.5f)*c,rr=h01(i,j,720);
    float g=expf(-powf((cx-P_pos*4)/5.5f,2)),u=(.5f+1.1f*rr)*(.55f+.45f*g)+g*4.6f*powf(h01(i,j,721),2.4f)*ss(8,13,j);float wx=.26f+.16f*h01(i,j,722),wy=.26f+.16f*h01(i,j,723);
    float q=bx(v(p.x-cx,p.y-cy,p.z-u*.5f),v(wx,wy,u*.5f));if(u>2.2f)q=fminf(q,bx(v(p.x-cx,p.y-cy,p.z-u*.56f),v(wx*.62f,wy*.62f,u*.56f)));if(u>3.6f)q=fminf(q,bx(v(p.x-cx,p.y-cy,p.z-u*.64f),v(.035f,.035f,u*.64f)));if(q<t)t=q;}
  float lim=fmaxf(9-p.y,0);if(t>1e8)t=fmaxf(lim*.9f,.3f);t=fminf(t,.62f+lim);if(t<d){d=t;mid=1;}return d;}
 if(arc==1){ /* gallery: a wall of arches along the right, ending on the sea */
  float cell=2.3f,y=p.y-cell*roundf(p.y/cell);float w=fmaxf(fabsf(p.x-2.1f)-.22f,arch2(y,p.z,.84f,2.0f));w=fmaxf(w*.8f,p.z-4.2f);t=fmaxf(w,p.y-16.5f);if(t<d){d=t;mid=1;}
  t=bx(v(p.x+2.0f,p.y-6.5f,p.z-2.1f),v(.2f,10,2.2f));if(t<d){d=t;mid=1;}t=bx(v(p.x,p.y-6.5f,p.z-4.35f),v(2.4f,10,.2f));if(t<d){d=t;mid=1;}
  float e=fmaxf(fabsf(p.y-16.4f)-.2f,arch2(p.x,p.z,1.15f,2.1f))*.8f;e=fmaxf(e,fabsf(p.x)-2.2f);if(e<d&&p.z<4.4f){d=e;mid=1;}}
 else if(arc==2){ /* white steps climbing to the sky */
  float s=clampf_(floorf((p.y-2)/.42f),0,13);t=1e9;for(int k=-1;k<2;k++){float q=clampf_(s+k,0,13);float a=bx(v(p.x+.2f,p.y-(2+q*.42f+4),p.z-(q+1)*.105f),v(1.15f,4,(q+1)*.105f));t=fminf(t,a);}if(t<d){d=t;mid=1;}
  t=bx(v(p.x-2.5f,p.y-6,p.z-1.9f),v(1.4f,4.2f,1.9f));if(t<d){d=t;mid=2;}t=bx(v(p.x+3.0f,p.y-5,p.z-1.25f),v(1.6f,5,1.25f));if(t<d){d=t;mid=1;}
  t=bx(v(p.x+2.6f,p.y-10.4f,p.z-2.2f),v(1.5f,2.0f,2.2f));t=fmaxf(t,-bx(v(p.x+2.0f,p.y-8.4f,p.z-3.1f),v(.32f,.35f,.5f)));if(t<d){d=t;mid=2;}
  t=hypotf(hypotf(p.x+2.6f,p.y-10.6f),p.z-4.4f)-1.15f;if(t<d){d=t;mid=3;}t=bx(v(p.x-.2f,p.y-8.6f,p.z-1.75f),v(1.35f,.2f,1.2f+.0f));t=fmaxf(t,arch2(p.x-.1f,p.z-1.47f,.52f,.9f)*.8f);if(t<d){d=t;mid=1;}}
 else{ /* one great arch on the water, a pool in front */
  float w=fmaxf(fabsf(p.y-6)-.35f,arch2(p.x-.3f,p.z,1.35f,2.1f))*.8f;w=fmaxf(w,p.z-5.2f);if(w<d){d=w;mid=1;}
  t=bx(v(p.x+3.1f,p.y-3.2f,p.z-2.1f),v(.25f,3.0f,2.1f));if(t<d){d=t;mid=2;}t=bx(v(p.x-3.4f,p.y-4.2f,p.z-.5f),v(.9f,1.9f,.5f));if(t<d){d=t;mid=1;}
  t=hypotf(p.x+1.9f,p.y-4.6f)-.17f-.05f*sinf(p.z*4);t=fmaxf(t,fabsf(p.z-.22f)-.24f);if(t*.7f<d){d=t*.7f;mid=3;}}
 return d;}
static V arcTrace(V o,V d,int dep){float t=.02f;int hit=0;for(int i=0;i<420&&t<60;i++){V p=add(o,mul(d,t));if(arc!=4&&p.y>18.2f&&p.z<.02f)break;if(arc==4&&(p.y>36||p.z>9))break;float h=sdf(p);if(h<.0006f*(1+t)){hit=1;break;}t+=h*.85f;}
 V p=add(o,mul(d,t));int m=mid;
 if(!hit||(arc!=2&&arc!=4&&m==0&&p.y>(arc==1?17.2f:6.6f))){ /* outside: sea and sky */
  if(d.z<-.0005f){float tw=(o.z+2.2f)/-d.z;V q=add(o,mul(d,tw));V n=v(0,0,1);float f=1.1f,a=.05f*P_wave/(1+tw*.02f);for(int k=0;k<5;k++){n.x+=a*wgn(q.x*f,q.y*f*.5f,500+k);n.y+=a*1.4f*wgn(q.x*f*.8f,q.y*f*.5f,520+k);f*=2.1f;}n=nrm(n);V r=add(d,mul(n,-2*dot(d,n)));r.z=fabsf(r.z)+.003f;r=nrm(r);float fr=.03f+.97f*powf(1-cl(-dot(d,n)),5);V c=mix(mul(C_water,.95f),sky(r,0),fr);V hv=nrm(add(Sun,mul(d,-1)));c=add(c,mul(SunC,.5f*powf(cl(dot(n,hv)),300)));return mix(c,FogC,cl(1-expf(-tw*.0016f*P_fog)));}
  V c=sky(d,1);return mix(c,FogC,.8f*expf(-fmaxf(d.z,0)*18));}
 float e=.0015f*(1+t*.3f);V n=nrm(v(sdf(add(p,v(e,0,0)))-sdf(add(p,v(-e,0,0))),sdf(add(p,v(0,e,0)))-sdf(add(p,v(0,-e,0))),sdf(add(p,v(0,0,e)))-sdf(add(p,v(0,0,-e)))));
 float g1=fbm(p.x*.03f+p.y*.021f,p.z*.03f+p.y*.017f,16,6,800,.6f),g2=fbm(p.x*.05f+p.y*.05f,p.z*.05f-p.y*.03f,128,3,810,.6f);
 V al=m==0?C_soil:m==2?C_rock:m==3?mix(C_rock,C_soil,.4f):C_grass;al=mul(al,1+.10f*g1+.07f*g2);n=nrm(add(n,mul(v(g2,g1,g2),.035f)));
 if(m==0&&arc==1){float a=fabsf(p.x*1.6f-roundf(p.x*1.6f)),b=fabsf(p.y*1.6f-roundf(p.y*1.6f));if(fminf(a,b)<.018f)al=mul(al,.72f);}
 float sh=1;{float q=.02f;V s=add(p,mul(n,.006f));for(int i=0;i<160&&q<40;i++){float h=sdf(add(s,mul(Sun,q)));if(h<.0008f){sh=0;break;}sh=fminf(sh,55*h/q);q+=fmaxf(h*.8f,.004f);}}
 float ao=0,sc=1;for(int i=1;i<7;i++){float h=.09f*i*i*.55f;ao+=(h-sdf(add(p,mul(n,h))))*sc;sc*=.62f;}ao=cl(1-.62f*ao);
 float df=cl(dot(n,Sun))*cl(sh);V bounce=mul(mv(SunC,C_soil),.42f*cl(.55f-.45f*n.z)*ao);
 V L=add(mul(SunC,df*2.5f),add(mul(mix(SkyH,SkyZ,.5f),(.42f+.25f*n.z)*ao),bounce));V c=mv(al,L);
 if(arc==4){if(m==1){float b=p.z*13-floorf(p.z*13),q=(fabsf(n.x)>.5f?p.y:p.x)*17;q-=floorf(q);if(n.z<.5f)c=mul(c,1-.30f*ss(.18f,.3f,b)*ss(.95f,.8f,b)*ss(.1f,.25f,q));}
  else if(dep==0){float a=.10f*P_wave/(1+t*.22f);V nn=v(0,0,1);float f=1.6f;for(int k=0;k<5;k++){nn.x+=a*.5f*wgn(p.x*f,p.y*f*1.6f,500+k);nn.y+=a*wgn(p.x*f*.7f,p.y*f*1.8f,520+k);f*=2.05f;}nn=nrm(nn);V r=add(d,mul(nn,-2*dot(d,nn)));r.z=fabsf(r.z)+.002f;r=nrm(r);V rc=arcTrace(add(p,v(0,0,.004f)),r,1);float fr=.05f+.95f*powf(1-cl(-dot(d,nn)),4);c=mix(mul(C_water,.8f),rc,cl(fr));}
  else c=FogC;V fc=add(FogC,mul(SunC,.18f*powf(fmaxf(dot(d,Sun),0),4)));return mix(c,fc,cl(1-expf(-t*.028f*P_fog)));}
 if(arc==3&&m==0&&dep==0){float in=bx(v(p.x-.35f,p.y-3.1f,0),v(1.9f,1.75f,1));if(in<0){V nn=nrm(v(.012f*wgn(p.x*5,p.y*5,700),.012f*wgn(p.x*5+9,p.y*5,701),1));V r=nrm(add(d,mul(nn,-2*dot(d,nn))));V rc=arcTrace(add(p,v(0,0,.004f)),r,1);float fr=.05f+.95f*powf(1-cl(-dot(d,nn)),4);c=mix(mul(mv(C_water,L),1.1f),rc,cl(fr+.12f));}else if(in<.12f)c=mul(c,1.06f);}
 return c;}
static V rgb(const char*s){unsigned x=strtoul(s,0,16);float a[3]={(x>>16&255)/255.f,(x>>8&255)/255.f,(x&255)/255.f};return v(powf(a[0],2.2f),powf(a[1],2.2f),powf(a[2],2.2f));}
static int is(const char*t){return !strcmp(type,t);}
static void build(){float ox=h01(1,1,7),oy=h01(2,1,7);
#pragma omp parallel for schedule(dynamic,32)
 for(int j=0;j<N;j++)for(int i=0;i<N;i++){float x=(float)i/N,y=(float)j/N,X=x+ox,Y=y+oy,h=0,m=0;float wx=.03f*fbm(X,Y,4,4,50,.5f),wy=.03f*fbm(X,Y,4,4,60,.5f);
  if(is("montagne")||is("lac")||is("nord")){h=P_amp*(rdg(X+wx,Y+wy,3,9,1,.47f)-.55f)*(.55f+.6f*cl(.5f+fbm(X,Y,2,2,80,.5f)));}
  else if(is("ile")){float d1=hypotf((x-P_pos)*1.0f,(y-P_y-P_dist)*1.5f),d2=hypotf((x-P_pos-.23f),(y-P_y-P_dist-.16f)*1.5f);float k=ss(.17f,.0f,d1+.05f*fbm(X,Y,6,4,30,.5f))+.45f*ss(.10f,0,d2+.03f*fbm(X,Y,7,4,33,.5f));h=k*P_amp*(.45f+.55f*rdg(X+wx,Y+wy,5,8,1,.5f))-.02f;}
  else if(is("cote")){float e=(x-P_pos)*(P_x>P_pos?1:-1)+.10f*fbm(X,Y,3,6,30,.52f)+.05f*sinf(y*12+ox*6);float k=ss(.045f,-.03f,e);h=k*P_amp*(.42f+.35f*rdg(X+wx,Y+wy,4,8,1,.5f)+.5f*cl(-e*2.2f))-.025f*ss(-.01f,.08f,e)-.002f;}
  else if(is("volcan")){float d=hypotf(x-P_pos,(y-P_y-P_dist)),c=expf(-d*7.5f)*1.15f-ss(.035f,.0f,d)*.17f;h=P_amp*(c+.20f*rdg(X+wx,Y+wy,4,8,1,.5f)*(.35f+ss(0,.25f,d))-.12f);}
  else if(is("desert")){float a=0,am=1;for(int k=0;k<3;k++){int p=k==0?5:k==1?11:23;float w=1.6f*fbm(X,Y,3,3,40+k,.5f);float s=y*p+.35f*sinf(6.2831853f*x)*(k==0)+w+.3f*k;s-=floorf(s);float pr=s<.72f?powf(s/.72f,1.35f):powf((1-s)/.28f,1.1f);a+=am*pr*(.55f+.6f*cl(.5f+fbm(X,Y,5,2,70+k,.5f)));am*=.24f;}h=P_amp*a;}
  else if(is("campagne")||is("foret")||is("savane")){h=P_amp*(.55f*fbm(X,Y,3,4,1,.42f)+.35f*rdg(X+wx,Y+wy,2,3,9,.38f));if(is("savane"))h=P_amp*(.3f*fbm(X,Y,3,4,1,.4f)+1.3f*ss(.55f,.95f,y)*rdg(X,Y,3,6,9,.45f));}
  H[j*N+i]=h;M[j*N+i]=m;}}
static void trees(float dens,int cell,float hi,float maskf){ /* round or pointed crowns laid on the relief */
 float*T=calloc(N*N,4);for(int j=0;j<N;j+=cell)for(int i=0;i<N;i+=cell){float r=h01(i,j,600);float x=i+cell*h01(i,j,601),y=j+cell*h01(i,j,602);if(r>dens*(maskf>0?ss(-.05f,.4f,fbm(x/N,y/N,7,4,610,.55f)):1))continue;
  float h0=ht(x/N,y/N);if(P_wl>-1&&h0<P_wl+.004f)continue;float R0=cell*(.55f+.4f*h01(i,j,603)),hh2=hi*(.6f+.8f*h01(i,j,604)),tone=.35f+.65f*h01(i,j,605);
  for(int b=-(int)R0-1;b<=R0+1;b++)for(int a=-(int)R0-1;a<=R0+1;a++){float d=hypotf(a,b)/R0;if(d>=1)continue;float z=hh2*(forest==2?(1-d):sqrtf(1-d*d));int k=W((int)y+b)*N+W((int)x+a);if(z>T[k]){T[k]=z;M[k]=2+tone;}}}
 for(int k=0;k<N*N;k++)H[k]+=T[k];free(T);}
static void town(){float*B=malloc(N*N*4);memcpy(B,H,N*N*4);memset(M,0,N*N*4);int big=city==2,c=big?26:22;
 for(int j=0;j+c+8<=N;j+=c)for(int i0=0;i0+c+12<=N;i0+=c){int i=i0+(big?0:(int)(11*h01(1,j,711)));float r=h01(i,j,700);float g=B[W(j+c/2)*N+i+c/2];if(P_wl>-1&&g<P_wl+.002f)continue;if(r<.10f)continue;int m=1+(h01(i,j,706)>.4f);int w=c-m-(int)(4*h01(i,j,701)),d=c-m-(int)(4*h01(i,j,702));
  float core=big?expf(-6*powf(hypotf((float)i/N-P_pos,((float)j/N-P_y-P_dist)*.8f),2)*4):0,h=big?.010f+(.012f+.13f*core)*powf(h01(i,j,703),2.6f):.0075f+.006f*h01(i,j,703);int ax=h01(i,j,704)>.5f;float tone=h01(i,j,705);int tw=0;if(tw){h=.03f+.022f*h01(i,j,707);w=d=8;}
  for(int b=0;b<d;b++)for(int a=0;a<w;a++){float u=ax?(a+.5f)/w:(b+.5f)/d,roof=big?0:tw?.016f*(1-2*fmaxf(fabsf((a+.5f)/w-.5f),fabsf((b+.5f)/d-.5f))):.0042f*(1-fabsf(2*u-1));int k=W(j+b)*N+W(i+a);H[k]=g+h+roof+(big&&core>.3f&&h01(i,j,708)>.6f&&a>w/5&&a<4*w/5&&b>d/5&&b<4*d/5?.014f:0);M[k]=tone;}}
 free(B);}
int main(int c,char**a){C_tree=rgb("2f3d26");int aut=0;C_grass=rgb("5f6b45");C_rock=rgb("7d766c");C_soil=rgb("8a7a5a");C_water=rgb("12313c");char*skz="6f93b0",*skh="d9d6cf",*sun="ffd9ae",*fog="cfd3d3";float seaside=0;
 for(int i=1;i<c;i++){char*e=strchr(a[i],'=');if(!e)continue;*e++=0;char*k=a[i];float f=atof(e);
#define K(n,t) else if(!strcmp(k,n)){t;}
  if(0);K("type",strcpy(type,e))K("out",strcpy(out,e))K("seed",seed=f)K("s",S=f)K("aa",AA=f)K("az",P_az=f)K("el",P_el=f)K("fog",P_fog=f)K("hf",P_hf=f)K("alt",P_alt=f)K("pitch",P_pitch=f)K("fov",P_fov=f)K("snow",P_snow=f)K("wl",P_wl=f)K("amp",P_amp=f)K("x",P_x=f)K("y",P_y=f)K("wave",P_wave=f)K("exp",P_exp=f)K("cloud",P_cloud=f)K("pos",P_pos=f)K("dist",P_dist=f)
  K("grass",C_grass=rgb(e))K("rock",C_rock=rgb(e))K("soil",C_soil=rgb(e))K("water",C_water=rgb(e))K("skz",skz=e)K("skh",skh=e)K("sun",sun=e)K("mist",fog=e)K("forest",forest=f)K("city",city=f)K("fields",fields=f)K("arc",arc=f)K("auto",aut=f)K("tree",C_tree=rgb(e))}
 H=malloc(N*N*4);M=malloc(N*N*4);if(arc)goto draw;dune=is("desert");build();
 if(is("montagne")||is("lac")||is("nord"))erode(900000,1);else if(is("ile")||is("cote")||is("volcan"))erode(420000,.7f);else if(is("campagne")||is("foret"))erode(120000,.4f);
 if(!arc)for(int q=0;q<(is("ile")||is("cote")||dune?1:2);q++){float*B=malloc(N*N*4);memcpy(B,H,N*N*4);for(int j=0;j<N;j++)for(int i=0;i<N;i++){float s=0;for(int b=-1;b<2;b++)for(int a=-1;a<2;a++)s+=B[W(j+b)*N+W(i+a)]*(a?1:2)*(b?1:2);H[j*N+i]=s/16;}free(B);}
 if(fields)for(int j=0;j<N;j++)for(int i=0;i<N;i++){float x=(float)i/N,y=(float)j/N;float b1=9,b2=9;int id=0;float X=x*34+.7f*fbm(x,y,6,2,650,.5f),Y=y*34+.7f*fbm(x,y,6,2,660,.5f);int I=floorf(X),J=floorf(Y);for(int q=-1;q<2;q++)for(int p=-1;p<2;p++){int A=((I+p)%34+34)%34,B=((J+q)%34+34)%34;float dx=I+p+h01(A,B,670)-X,dy=J+q+h01(A,B,671)-Y,dd=dx*dx+dy*dy;if(dd<b1){b2=b1;b1=dd;id=hh(A,B,672)&1023;}else if(dd<b2)b2=dd;}M[j*N+i]=id/1023.f;}
 if(city)town();
 if(forest)trees(forest==3?.05f:1,forest==3?6:6,forest==2?.0075f:forest==3?.0030f:.0042f,forest==3?0:1);else if(fields)trees(.22f,5,.0030f,1);
 hmax=-9;for(int k=0;k<N*N;k++)if(H[k]>hmax)hmax=H[k];hmax+=.001f;
draw:;
 Sun=nrm(v(sinf(P_az),cosf(P_az),tanf(P_el)));SunC=mul(rgb(sun),1.05f);SkyZ=rgb(skz);SkyH=rgb(skh);FogC=rgb(fog);
 if(aut&&!arc){float best=-1e9,bx_=P_x,by_=P_y;for(int k=0;k<9000;k++){float x=h01(k,1,990),y=h01(k,2,990),h=ht(x,y),sc=0;if(P_wl>-1&&aut==1){if(h>P_wl-.002f)continue;h=P_wl;}
   float e=h+P_alt;int bad=0;for(int a=-3;a<=3&&!bad;a++){float dx=a*.19f,mx=-9,far_=0;for(int i=1;i<40;i++){float t=.006f+i*i*.0007f,q=ht(x+dx*t,y+t);if(P_wl>-1&&q<P_wl)q=P_wl;float s=(q-e)/t;if(t<.10f&&s>(aut==1?.02f:-.10f)){bad=1;break;}if(s>mx)mx=s;if(t>.3f)far_=fmaxf(far_,s);}if(bad)break;sc-=fabsf(mx-(a==0?.10f:.17f))*2;}
   if(bad)continue;if(aut==2)sc+=h*2;if(sc>best){best=sc;bx_=x;by_=y;}}P_x=bx_;P_y=by_;}
 float g=arc?0:ht(P_x,P_y);if(!arc)for(int q=0;q<40;q++){float a=q*.157f;g=fmaxf(g,ht(P_x+.012f*cosf(a),P_y+.012f*sinf(a)));}if(P_wl>-1&&g<P_wl)g=P_wl;V o=arc?v(P_x,P_y,P_alt):v(P_x,P_y,g+P_alt);float*I=malloc(S*S*12);
#pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<S;j++)for(int i=0;i<S;i++){V s=v(0,0,0);for(int q=0;q<AA*AA;q++){float u=((i+(q%AA+.5f)/AA)/S*2-1)*P_fov,w=(1-(j+(q/AA+.5f)/AA)/S*2)*P_fov;V d=nrm(v(u,1,w+P_pitch));V k=arc?arcTrace(o,d,0):trace(o,d);float l=fmaxf(k.x,fmaxf(k.y,k.z));k=mul(k,1/(1+.25f*l));s=add(s,k);}s=mul(s,1.f/(AA*AA));float l=fmaxf(s.x,fmaxf(s.y,s.z));s=mul(s,1/(1-.25f*fminf(l,3.5f)+1e-4f));I[(j*S+i)*3]=s.x;I[(j*S+i)*3+1]=s.y;I[(j*S+i)*3+2]=s.z;}
 FILE*f=fopen(out,"wb");fprintf(f,"P6\n%d %d\n255\n",S,S);for(int k=0;k<S*S;k++){float L=0,q[3];for(int z=0;z<3;z++){float x=I[k*3+z]*P_exp;x=x*(2.51f*x+.03f)/(x*(2.43f*x+.59f)+.14f);q[z]=powf(cl(x),1/2.2f);}L=.3f*q[0]+.59f*q[1]+.11f*q[2];for(int z=0;z<3;z++){float x=L+(q[z]-L)*.88f;fputc((int)(cl(x)*255+.5f),f);}}fclose(f);return 0;}
