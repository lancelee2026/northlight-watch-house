// Static visibility for soft practical lights and diffuse window light.
// Input and output follow the mesh traversal in src/lighting-bake.js.
#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <thread>
#include <unordered_map>
#include <vector>
struct V {float x,y,z;V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}V operator*(float s)const{return{x*s,y*s,z*s};}float at(int i)const{return i==0?x:i==1?y:z;}};
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
V norm(V a){return a*(1/std::max(1e-8f,std::sqrt(dot(a,a))));}
V lo(V a,V b){return {std::min(a.x,b.x),std::min(a.y,b.y),std::min(a.z,b.z)};} V hi(V a,V b){return {std::max(a.x,b.x),std::max(a.y,b.y),std::max(a.z,b.z)};}
struct Tri{V a,e,f,mid,mn,mx;int receiver;};struct Node{V mn,mx;int first,n,left,right;};
struct Receiver{V p,n;};
std::vector<Tri> tris;std::vector<Node> tree;
int build(int start,int end){
 Node s={{1e20f,1e20f,1e20f},{-1e20f,-1e20f,-1e20f},start,end-start,-1,-1};V a=s.mn,b=s.mx;
 for(int i=start;i<end;i++){s.mn=lo(s.mn,tris[i].mn);s.mx=hi(s.mx,tris[i].mx);a=lo(a,tris[i].mid);b=hi(b,tris[i].mid);}
 int id=tree.size();tree.push_back(s);if(end-start<8)return id;
 V d=b-a;int ax=d.y>d.x?1:0;if(d.z>d.at(ax))ax=2;int mid=(start+end)/2;
 std::nth_element(tris.begin()+start,tris.begin()+mid,tris.begin()+end,[ax](const Tri&a,const Tri&b){return a.mid.at(ax)<b.mid.at(ax);});
 int left=build(start,mid),right=build(mid,end);tree[id].left=left;tree[id].right=right;tree[id].n=0;return id;
}
float trace(V p,V d,float maxDist,bool any=false,int* surface=nullptr){
 V iv={1.f/(std::abs(d.x)<1e-10f?1e-10f:d.x),1.f/(std::abs(d.y)<1e-10f?1e-10f:d.y),1.f/(std::abs(d.z)<1e-10f?1e-10f:d.z)};
 int st[96],sp=1;st[0]=0;float hit=maxDist;
 while(sp){
  const auto &n=tree[st[--sp]];V a=n.mn-p,b=n.mx-p;V t0={a.x*iv.x,a.y*iv.y,a.z*iv.z},t1={b.x*iv.x,b.y*iv.y,b.z*iv.z};V near=lo(t0,t1),far=hi(t0,t1);
  if(std::max(0.f,std::max(near.x,std::max(near.y,near.z)))>std::min(hit,std::min(far.x,std::min(far.y,far.z))))continue;
  if(!n.n){st[sp++]=n.left;st[sp++]=n.right;continue;}
  for(int i=n.first;i<n.first+n.n;i++){const auto &s=tris[i];V h=cross(d,s.f);float det=dot(s.e,h);if(std::abs(det)<1e-9f)continue;float inv=1.f/det;V q=p-s.a;float u=dot(q,h)*inv;if(u<0||u>1)continue;V v=cross(q,s.e);float v0=dot(d,v)*inv;if(v0<0||v0+u>1)continue;float t=dot(s.f,v)*inv;if(t>.0004f&&t<hit){hit=t;if(surface)*surface=s.receiver;if(any)return t;}}
 }
 return hit;
}
struct Key{int q[6];bool operator==(const Key &b)const{return !std::memcmp(q,b.q,sizeof(q));}};
struct Hash{size_t operator()(const Key&k)const{size_t r=2166136261;for(int a:k.q)r=(r^uint32_t(a))*16777619;return r;}};
float radical(uint32_t b){b=(b<<16)|(b>>16);b=((b&0x55555555)<<1)|((b&0xAAAAAAAA)>>1);b=((b&0x33333333)<<2)|((b&0xCCCCCCCC)>>2);b=((b&0x0F0F0F0F)<<4)|((b&0xF0F0F0F0)>>4);b=((b&0x00FF00FF)<<8)|((b&0xFF00FF00)>>8);return b*2.3283064365386963e-10f;}
using Bytes=std::array<uint8_t,4>;
struct Transfer{Bytes factors;V sky,directSun,directLamp,day,wet;};
constexpr int samples=36;
std::vector<std::array<int,samples>> samplesHit;
V mul(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
Transfer light(const Receiver&r,int id){
 V n=norm(r.n),p=r.p+n*.006f,tx=norm(cross(n,std::abs(n.y)>.8f?V{1,0,0}:V{0,1,0})),ty=cross(n,tx);
 float occ=0,open=0,sky=0,vis[3]={0,0,0};constexpr int rays=samples;
 for(int i=0;i<rays;i++){
  float u=(i+.5f)/rays,a=6.2831853f*radical(i),sq=std::sqrt(u);V d=tx*(std::cos(a)*sq)+ty*(std::sin(a)*sq)+n*std::sqrt(1-u);
  int who=-1;float h=trace(p,d,13.5f,false,&who);samplesHit[id][i]=who;if(who<0)sky+=.56f+.44f*std::max(0.f,d.y);occ+=std::exp(-h/.57f);open+=h>7.39f?1.f:.35f*std::min(h/4.f,1.f);
 }
 const V sources[3]={{-3.28f,.66f,-2.42f},{2.97f,1.14f,-2.075f},{-3.80f,1.08f,-1.745f}};
 for(int j=0;j<3;j++)for(int i=0;i<12;i++){
  float a=6.2831853f*radical(i),radii=std::sqrt((i+.5f)/12);
  V o=sources[j]+V{std::cos(a)*radii*(j?.16f:.34f),std::sin(a)*radii*(j?.11f:.20f),.047f*std::cos(a*3)}-p;
  float dist=std::sqrt(dot(o,o));vis[j]+=trace(p,norm(o),dist-.035f,true)>=dist-.036f?1.f:0.f;
 }
 auto val=[](float v){return(uint8_t)std::round(255*std::clamp(v,0.f,1.f));};
 V skyI=V{1.15f,1.37f,1.64f}*(sky/rays);
 V D=norm(V{-3.6f,5.80f,-11.1f});
 float sun=trace(p,D,20,true)>19.99f?std::max(0.f,dot(D,n)):0.f;
 V lamps{0,0,0};V lampColors[3]={{1.f,.31f,.092f},{1.f,.59f,.30f},{1.f,.56f,.25f}};
 for(int k=0;k<3;k++){V L=sources[k]-p;float sq=dot(L,L);lamps=lamps+lampColors[k]*(std::max(0.f,dot(n,norm(L)))*vis[k]/12.f*std::min(1.8f,(k?2.4f:2.1f)/(sq+.092f)));}
 Transfer t{};t.factors={val(1-occ/rays),val(std::sqrt(open/rays)),val(vis[0]/12.f),val(vis[1]/12.f)};
 t.sky=skyI;t.directSun=skyI+V{2.2f,1.76f,1.13f}*sun;t.directLamp=lamps+skyI*.17f;return t;
}
int main(int argc,char**argv){
 if(argc!=3)return 2;FILE*in=fopen(argv[1],"rb");if(!in)return 3;uint32_t meshes;fread(&meshes,4,1,in);
 std::vector<std::vector<int>> refs(meshes);std::unordered_map<Key,int,Hash> found;std::vector<Receiver> receivers;std::vector<V> albedo;
 for(auto &ids:refs){
  uint32_t nv,ni;fread(&nv,4,1,in);fread(&ni,4,1,in);V tint;fread(&tint,sizeof(V),1,in);std::vector<Receiver> vertices(nv);fread(vertices.data(),sizeof(Receiver),nv,in);std::vector<uint32_t> index(ni);fread(index.data(),4,ni,in);ids.reserve(nv);
  for(auto&r:vertices){
   Key k={{int(std::round(r.p.x*1250)),int(std::round(r.p.y*1250)),int(std::round(r.p.z*1250)),int(std::round(r.n.x*24)),int(std::round(r.n.y*24)),int(std::round(r.n.z*24))}};
   auto [it,isnew]=found.emplace(k,receivers.size());if(isnew){receivers.push_back(r);albedo.push_back(tint);}ids.push_back(it->second);
  }
  for(int i=0;i+2<ni;i+=3){V a=vertices[index[i]].p,b=vertices[index[i+1]].p,c=vertices[index[i+2]].p;if(dot(cross(b-a,c-a),cross(b-a,c-a))<1e-18)continue;tris.push_back({a,b-a,c-a,(a+b+c)*(1.f/3),lo(a,lo(b,c)),hi(a,hi(b,c)),ids[index[i]]});}
 }
 fclose(in);build(0,tris.size());fprintf(stderr,"%u meshes, %zu surfaces, %zu triangles\n",meshes,receivers.size(),tris.size());
 samplesHit.resize(receivers.size());std::vector<Transfer> values(receivers.size());std::atomic<int> cursor{0};std::vector<std::thread> workers;
 for(unsigned int k=0;k<std::max(2u,std::thread::hardware_concurrency()-1);k++)workers.emplace_back([&](){for(;;){int begin=cursor.fetch_add(96);if(begin>=receivers.size())break;for(int i=begin;i<std::min(begin+96,(int)receivers.size());i++)values[i]=light(receivers[i],i);}});
 for(auto &w:workers)w.join();
 std::vector<V> D(receivers.size()),N(D.size()),nextD(D.size()),nextN(D.size());
 for(size_t i=0;i<D.size();i++){D[i]=values[i].directSun;N[i]=values[i].directLamp;values[i].day=values[i].sky*.64f;values[i].wet=mul(values[i].sky,V{.088f,.14f,.21f});}
 for(int bounce=0;bounce<3;bounce++){
   for(size_t i=0;i<D.size();i++){V d{0,0,0},n{0,0,0};for(int k:samplesHit[i])if(k>=0){d=d+mul(D[k],albedo[k]);n=n+mul(N[k],albedo[k]);}
    nextD[i]=d*(1.f/samples);nextN[i]=n*(1.f/samples);
    values[i].day=values[i].day+nextD[i]*1.25f;values[i].wet=values[i].wet+nextN[i]*1.35f;
   }
   D.swap(nextD);N.swap(nextN);
 }
 // Smooth only the low-frequency bounced irradiance within neighbouring oriented surfels.
 struct Bin{V d{},n{};float count=0;};std::unordered_map<long long,Bin> bins;
 auto binKey=[](int x,int y,int z,int axis){return (((long long)(x+128)*512+y+128)*512+z+128)*8+axis;};
 auto axis=[](V n){int a=std::abs(n.y)>std::abs(n.x)?1:0;if(std::abs(n.z)>std::abs(n.at(a)))a=2;return a*2+(n.at(a)>0);};
 constexpr float step=.20f;
 for(size_t i=0;i<values.size();i++){auto p=receivers[i].p;auto&v=bins[binKey(floor(p.x/step),floor(p.y/step),floor(p.z/step),axis(receivers[i].n))];v.d=v.d+values[i].day;v.n=v.n+values[i].wet;v.count++;}
 for(size_t i=0;i<values.size();i++){auto p=receivers[i].p;int A=axis(receivers[i].n),X=floor(p.x/step),Y=floor(p.y/step),Z=floor(p.z/step);V day{},night{};float sum=0;
 for(int x=X-1;x<=X+1;x++)for(int y=Y-1;y<=Y+1;y++)for(int z=Z-1;z<=Z+1;z++){auto it=bins.find(binKey(x,y,z,A));if(it==bins.end())continue;V delta=p-V{(x+.5f)*step,(y+.5f)*step,(z+.5f)*step};float w=std::exp(-dot(delta,delta)/.032f);day=day+it->second.d*(w/it->second.count);night=night+it->second.n*(w/it->second.count);sum+=w;}
 if(sum>0){values[i].day=values[i].day*.13f+day*(.87f/sum);values[i].wet=values[i].wet*.025f+night*(.975f/sum);}
 }
 auto encode=[](float c){return (uint8_t)std::round(255*std::sqrt(std::clamp(c/3.2f,0.f,1.f)));};
 FILE*out=fopen(argv[2],"wb");fwrite(&meshes,4,1,out);for(const auto &v:refs){uint32_t s=v.size();fwrite(&s,4,1,out);for(int i:v)fwrite(values[i].factors.data(),4,1,out);for(int k=0;k<2;k++)for(int i:v){V c=k?values[i].wet:values[i].day;uint8_t bytes[3]={encode(c.x),encode(c.y),encode(c.z)};fwrite(bytes,3,1,out);}}fclose(out);
}
