(function dartProgram(){function copyProperties(a,b){var s=Object.keys(a)
for(var r=0;r<s.length;r++){var q=s[r]
b[q]=a[q]}}function mixinPropertiesHard(a,b){var s=Object.keys(a)
for(var r=0;r<s.length;r++){var q=s[r]
if(!b.hasOwnProperty(q)){b[q]=a[q]}}}function mixinPropertiesEasy(a,b){Object.assign(b,a)}var z=function(){var s=function(){}
s.prototype={p:{}}
var r=new s()
if(!(Object.getPrototypeOf(r)&&Object.getPrototypeOf(r).p===s.prototype.p))return false
try{if(typeof navigator!="undefined"&&typeof navigator.userAgent=="string"&&navigator.userAgent.indexOf("Chrome/")>=0)return true
if(typeof version=="function"&&version.length==0){var q=version()
if(/^\d+\.\d+\.\d+\.\d+$/.test(q))return true}}catch(p){}return false}()
function inherit(a,b){a.prototype.constructor=a
a.prototype["$i"+a.name]=a
if(b!=null){if(z){Object.setPrototypeOf(a.prototype,b.prototype)
return}var s=Object.create(b.prototype)
copyProperties(a.prototype,s)
a.prototype=s}}function inheritMany(a,b){for(var s=0;s<b.length;s++){inherit(b[s],a)}}function mixinEasy(a,b){mixinPropertiesEasy(b.prototype,a.prototype)
a.prototype.constructor=a}function mixinHard(a,b){mixinPropertiesHard(b.prototype,a.prototype)
a.prototype.constructor=a}function lazy(a,b,c,d){var s=a
a[b]=s
a[c]=function(){if(a[b]===s){a[b]=d()}a[c]=function(){return this[b]}
return a[b]}}function lazyFinal(a,b,c,d){var s=a
a[b]=s
a[c]=function(){if(a[b]===s){var r=d()
if(a[b]!==s){A.Kz(b)}a[b]=r}var q=a[b]
a[c]=function(){return q}
return q}}function makeConstList(a,b){if(b!=null)A.c(a,b)
a.$flags=7
return a}function convertToFastObject(a){function t(){}t.prototype=a
new t()
return a}function convertAllToFastObject(a){for(var s=0;s<a.length;++s){convertToFastObject(a[s])}}var y=0
function instanceTearOffGetter(a,b){var s=null
return a?function(c){if(s===null)s=A.Cw(b)
return new s(c,this)}:function(){if(s===null)s=A.Cw(b)
return new s(this,null)}}function staticTearOffGetter(a){var s=null
return function(){if(s===null)s=A.Cw(a).prototype
return s}}var x=0
function tearOffParameters(a,b,c,d,e,f,g,h,i,j){if(typeof h=="number"){h+=x}return{co:a,iS:b,iI:c,rC:d,dV:e,cs:f,fs:g,fT:h,aI:i||0,nDA:j}}function installStaticTearOff(a,b,c,d,e,f,g,h){var s=tearOffParameters(a,true,false,c,d,e,f,g,h,false)
var r=staticTearOffGetter(s)
a[b]=r}function installInstanceTearOff(a,b,c,d,e,f,g,h,i,j){c=!!c
var s=tearOffParameters(a,false,c,d,e,f,g,h,i,!!j)
var r=instanceTearOffGetter(c,s)
a[b]=r}function setOrUpdateInterceptorsByTag(a){var s=v.interceptorsByTag
if(!s){v.interceptorsByTag=a
return}copyProperties(a,s)}function setOrUpdateLeafTags(a){var s=v.leafTags
if(!s){v.leafTags=a
return}copyProperties(a,s)}function updateTypes(a){var s=v.types
var r=s.length
s.push.apply(s,a)
return r}function updateHolder(a,b){copyProperties(b,a)
return a}var hunkHelpers=function(){var s=function(a,b,c,d,e){return function(f,g,h,i){return installInstanceTearOff(f,g,a,b,c,d,[h],i,e,false)}},r=function(a,b,c,d){return function(e,f,g,h){return installStaticTearOff(e,f,a,b,c,[g],h,d)}}
return{inherit:inherit,inheritMany:inheritMany,mixin:mixinEasy,mixinHard:mixinHard,installStaticTearOff:installStaticTearOff,installInstanceTearOff:installInstanceTearOff,_instance_0u:s(0,0,null,["$0"],0),_instance_1u:s(0,1,null,["$1"],0),_instance_2u:s(0,2,null,["$2"],0),_instance_0i:s(1,0,null,["$0"],0),_instance_1i:s(1,1,null,["$1"],0),_instance_2i:s(1,2,null,["$2"],0),_static_0:r(0,null,["$0"],0),_static_1:r(1,null,["$1"],0),_static_2:r(2,null,["$2"],0),makeConstList:makeConstList,lazy:lazy,lazyFinal:lazyFinal,updateHolder:updateHolder,convertToFastObject:convertToFastObject,updateTypes:updateTypes,setOrUpdateInterceptorsByTag:setOrUpdateInterceptorsByTag,setOrUpdateLeafTags:setOrUpdateLeafTags}}()
function initializeDeferredHunk(a){x=v.types.length
a(hunkHelpers,v,w,$)}var J={
CF(a,b,c,d){return{i:a,p:b,e:c,x:d}},
Bg(a){var s,r,q,p,o,n="_$dart_js",m=a[v.dispatchPropertyName]
if(m==null)if($.CD==null){A.Ke()
m=a[v.dispatchPropertyName]}if(m!=null){s=m.p
if(!1===s)return m.i
if(!0===s)return a
r=Object.getPrototypeOf(a)
if(s===r)return m.i
if(m.e===r)throw A.k(A.DI("Return interceptor for "+A.b(s(a,m))))}q=a.constructor
if(q==null)p=null
else{o=$.yo
if(o==null)o=$.yo=A.Bf(n)
p=q[o]}if(p!=null)return p
p=A.Kk(a)
if(p!=null)return p
if(typeof a=="function")return B.bb
s=Object.getPrototypeOf(a)
if(s==null)return B.aI
if(s===Object.prototype)return B.aI
if(typeof q=="function"){o=$.yo
if(o==null)o=$.yo=A.Bf(n)
Object.defineProperty(q,o,{value:B.ag,enumerable:false,writable:true,configurable:true})
return B.ag}return B.ag},
mD(a,b){if(a<0||a>4294967295)throw A.k(A.ao(a,0,4294967295,"length",null))
return J.Dg(new Array(a),b)},
mE(a,b){if(a<0)throw A.k(A.aj("Length must be a non-negative integer: "+a,null))
return A.c(new Array(a),b.i("N<0>"))},
Dg(a,b){var s=A.c(a,b.i("N<0>"))
s.$flags=1
return s},
Gh(a,b){var s=t.ja
return J.CW(s.a(a),s.a(b))},
Dh(a){if(a<256)switch(a){case 9:case 10:case 11:case 12:case 13:case 32:case 133:case 160:return!0
default:return!1}switch(a){case 5760:case 8192:case 8193:case 8194:case 8195:case 8196:case 8197:case 8198:case 8199:case 8200:case 8201:case 8202:case 8232:case 8233:case 8239:case 8287:case 12288:case 65279:return!0
default:return!1}},
Di(a,b){var s,r
for(s=a.length;b<s;){r=a.charCodeAt(b)
if(r!==32&&r!==13&&!J.Dh(r))break;++b}return b},
Dj(a,b){var s,r,q
for(s=a.length;b>0;b=r){r=b-1
if(!(r<s))return A.e(a,r)
q=a.charCodeAt(r)
if(q!==32&&q!==13&&!J.Dh(q))break}return b},
ce(a){if(typeof a=="number"){if(Math.floor(a)==a)return J.f9.prototype
return J.ie.prototype}if(typeof a=="string")return J.cq.prototype
if(a==null)return J.fa.prototype
if(typeof a=="boolean")return J.id.prototype
if(Array.isArray(a))return J.N.prototype
if(typeof a!="object"){if(typeof a=="function")return J.cr.prototype
if(typeof a=="symbol")return J.e3.prototype
if(typeof a=="bigint")return J.e2.prototype
return a}if(a instanceof A.D)return a
return J.Bg(a)},
ad(a){if(typeof a=="string")return J.cq.prototype
if(a==null)return a
if(Array.isArray(a))return J.N.prototype
if(typeof a!="object"){if(typeof a=="function")return J.cr.prototype
if(typeof a=="symbol")return J.e3.prototype
if(typeof a=="bigint")return J.e2.prototype
return a}if(a instanceof A.D)return a
return J.Bg(a)},
b1(a){if(a==null)return a
if(Array.isArray(a))return J.N.prototype
if(typeof a!="object"){if(typeof a=="function")return J.cr.prototype
if(typeof a=="symbol")return J.e3.prototype
if(typeof a=="bigint")return J.e2.prototype
return a}if(a instanceof A.D)return a
return J.Bg(a)},
K7(a){if(typeof a=="number")return J.e1.prototype
if(typeof a=="string")return J.cq.prototype
if(a==null)return a
if(!(a instanceof A.D))return J.dz.prototype
return a},
hy(a){if(typeof a=="string")return J.cq.prototype
if(a==null)return a
if(!(a instanceof A.D))return J.dz.prototype
return a},
K8(a){if(a==null)return a
if(typeof a!="object"){if(typeof a=="function")return J.cr.prototype
if(typeof a=="symbol")return J.e3.prototype
if(typeof a=="bigint")return J.e2.prototype
return a}if(a instanceof A.D)return a
return J.Bg(a)},
i(a,b){if(a==null)return b==null
if(typeof a!="object")return b!=null&&a===b
return J.ce(a).N(a,b)},
aa(a,b){if(typeof b==="number")if(Array.isArray(a)||typeof a=="string"||A.Kj(a,a[v.dispatchPropertyName]))if(b>>>0===b&&b<a.length)return a[b]
return J.ad(a).h(a,b)},
aM(a,b,c){return J.b1(a).j(a,b,c)},
eR(a,b){return J.b1(a).t(a,b)},
k7(a,b){return J.b1(a).v(a,b)},
BM(a,b){return J.hy(a).be(a,b)},
FE(a,b,c){return J.hy(a).d7(a,b,c)},
FF(a,b,c){return J.K8(a).h0(a,b,c)},
bm(a,b){return J.b1(a).cg(a,b)},
CW(a,b){return J.K7(a).a5(a,b)},
CX(a,b){return J.ad(a).q(a,b)},
hE(a,b){return J.b1(a).a0(a,b)},
FG(a){return J.b1(a).gkS(a)},
k8(a){return J.b1(a).gC(a)},
b3(a){return J.ce(a).gL(a)},
cP(a){return J.ad(a).gJ(a)},
eS(a){return J.ad(a).gV(a)},
a1(a){return J.b1(a).gD(a)},
as(a){return J.ad(a).gl(a)},
BN(a){return J.ce(a).ga8(a)},
hF(a,b){return J.b1(a).B(a,b)},
BO(a,b,c){return J.b1(a).aV(a,b,c)},
CY(a,b,c){return J.hy(a).bC(a,b,c)},
FH(a,b){return J.ad(a).sl(a,b)},
eT(a,b){return J.b1(a).aw(a,b)},
CZ(a,b){return J.b1(a).aL(a,b)},
FI(a,b){return J.hy(a).E(a,b)},
BP(a,b){return J.b1(a).aQ(a,b)},
FJ(a){return J.b1(a).b7(a)},
bn(a){return J.ce(a).n(a)},
FK(a){return J.hy(a).A(a)},
ib:function ib(){},
id:function id(){},
fa:function fa(){},
fb:function fb(){},
cU:function cU(){},
iB:function iB(){},
dz:function dz(){},
cr:function cr(){},
e2:function e2(){},
e3:function e3(){},
N:function N(a){this.$ti=a},
ic:function ic(){},
mF:function mF(a){this.$ti=a},
bp:function bp(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
e1:function e1(){},
f9:function f9(){},
ie:function ie(){},
cq:function cq(){}},A={C_:function C_(){},
GL(a){var s,r=a.a
if(!B.a.E(r,"_"))return r
s=B.a.aH(r,"@")
if(s===-1)return r
return B.a.u(r,0,s)},
lQ(a,b,c){if(t.V.b(a))return new A.fQ(a,b.i("@<0>").F(c).i("fQ<1,2>"))
return new A.da(a,b.i("@<0>").F(c).i("da<1,2>"))},
Dl(a){return new A.cT("Field '"+a+"' has been assigned during initialization.")},
Gj(a){return new A.cT("Field '"+a+"' has not been initialized.")},
Gi(a){return new A.cT("Field '"+a+"' has already been initialized.")},
Bi(a){var s,r=a^48
if(r<=9)return r
s=a|32
if(97<=s&&s<=102)return s-87
return-1},
cE(a,b){a=a+b&536870911
a=a+((a&524287)<<10)&536870911
return a^a>>>6},
nh(a){a=a+((a&67108863)<<3)&536870911
a^=a>>>11
return a+((a&16383)<<15)&536870911},
aL(a,b,c){return a},
CE(a){var s,r
for(s=$.bz.length,r=0;r<s;++r)if(a===$.bz[r])return!0
return!1},
ap(a,b,c,d){A.aE(b,"start")
if(c!=null){A.aE(c,"end")
if(b>c)A.W(A.ao(b,0,c,"start",null))}return new A.dw(a,b,c,d.i("dw<0>"))},
fj(a,b,c,d){if(t.V.b(a))return new A.di(a,b,c.i("@<0>").F(d).i("di<1,2>"))
return new A.bQ(a,b,c.i("@<0>").F(d).i("bQ<1,2>"))},
iY(a,b,c){var s="takeCount"
A.cQ(b,s,t.S)
A.aE(b,s)
if(t.V.b(a))return new A.f3(a,b,c.i("f3<0>"))
return new A.dx(a,b,c.i("dx<0>"))},
DE(a,b,c){var s="count"
if(t.V.b(a)){A.cQ(b,s,t.S)
A.aE(b,s)
return new A.dZ(a,b,c.i("dZ<0>"))}A.cQ(b,s,t.S)
A.aE(b,s)
return new A.cA(a,b,c.i("cA<0>"))},
aR(a,b,c){if(t.V.b(a))return new A.dh(a,b,c.i("dh<0>"))
return new A.bO(a,b,c.i("bO<0>"))},
af(){return new A.cC("No element")},
Gf(){return new A.cC("Too many elements")},
Df(){return new A.cC("Too few elements")},
iM(a,b,c,d,e){if(c-b<=32)A.GF(a,b,c,d,e)
else A.GE(a,b,c,d,e)},
GF(a,b,c,d,e){var s,r,q,p,o,n
for(s=b+1,r=J.ad(a);s<=c;++s){q=r.h(a,s)
p=s
for(;;){if(p>b){o=d.$2(r.h(a,p-1),q)
if(typeof o!=="number")return o.aK()
o=o>0}else o=!1
if(!o)break
n=p-1
r.j(a,p,r.h(a,n))
p=n}r.j(a,p,q)}},
GE(a3,a4,a5,a6,a7){var s,r,q,p,o,n,m,l,k,j=B.e.ai(a5-a4+1,6),i=a4+j,h=a5-j,g=B.e.ai(a4+a5,2),f=g-j,e=g+j,d=J.ad(a3),c=d.h(a3,i),b=d.h(a3,f),a=d.h(a3,g),a0=d.h(a3,e),a1=d.h(a3,h),a2=a6.$2(c,b)
if(typeof a2!=="number")return a2.aK()
if(a2>0){s=b
b=c
c=s}a2=a6.$2(a0,a1)
if(typeof a2!=="number")return a2.aK()
if(a2>0){s=a1
a1=a0
a0=s}a2=a6.$2(c,a)
if(typeof a2!=="number")return a2.aK()
if(a2>0){s=a
a=c
c=s}a2=a6.$2(b,a)
if(typeof a2!=="number")return a2.aK()
if(a2>0){s=a
a=b
b=s}a2=a6.$2(c,a0)
if(typeof a2!=="number")return a2.aK()
if(a2>0){s=a0
a0=c
c=s}a2=a6.$2(a,a0)
if(typeof a2!=="number")return a2.aK()
if(a2>0){s=a0
a0=a
a=s}a2=a6.$2(b,a1)
if(typeof a2!=="number")return a2.aK()
if(a2>0){s=a1
a1=b
b=s}a2=a6.$2(b,a)
if(typeof a2!=="number")return a2.aK()
if(a2>0){s=a
a=b
b=s}a2=a6.$2(a0,a1)
if(typeof a2!=="number")return a2.aK()
if(a2>0){s=a1
a1=a0
a0=s}d.j(a3,i,c)
d.j(a3,g,a)
d.j(a3,h,a1)
d.j(a3,f,d.h(a3,a4))
d.j(a3,e,d.h(a3,a5))
r=a4+1
q=a5-1
p=J.i(a6.$2(b,a0),0)
if(p)for(o=r;o<=q;++o){n=d.h(a3,o)
m=a6.$2(n,b)
if(m===0)continue
if(m<0){if(o!==r){d.j(a3,o,d.h(a3,r))
d.j(a3,r,n)}++r}else for(;;){m=a6.$2(d.h(a3,q),b)
if(m>0){--q
continue}else{l=q-1
if(m<0){d.j(a3,o,d.h(a3,r))
k=r+1
d.j(a3,r,d.h(a3,q))
d.j(a3,q,n)
q=l
r=k
break}else{d.j(a3,o,d.h(a3,q))
d.j(a3,q,n)
q=l
break}}}}else for(o=r;o<=q;++o){n=d.h(a3,o)
if(a6.$2(n,b)<0){if(o!==r){d.j(a3,o,d.h(a3,r))
d.j(a3,r,n)}++r}else if(a6.$2(n,a0)>0)for(;;)if(a6.$2(d.h(a3,q),a0)>0){--q
if(q<o)break
continue}else{l=q-1
if(a6.$2(d.h(a3,q),b)<0){d.j(a3,o,d.h(a3,r))
k=r+1
d.j(a3,r,d.h(a3,q))
d.j(a3,q,n)
r=k}else{d.j(a3,o,d.h(a3,q))
d.j(a3,q,n)}q=l
break}}a2=r-1
d.j(a3,a4,d.h(a3,a2))
d.j(a3,a2,b)
a2=q+1
d.j(a3,a5,d.h(a3,a2))
d.j(a3,a2,a0)
A.iM(a3,a4,r-2,a6,a7)
A.iM(a3,q+2,a5,a6,a7)
if(p)return
if(r<i&&q>h){while(J.i(a6.$2(d.h(a3,r),b),0))++r
while(J.i(a6.$2(d.h(a3,q),a0),0))--q
for(o=r;o<=q;++o){n=d.h(a3,o)
if(a6.$2(n,b)===0){if(o!==r){d.j(a3,o,d.h(a3,r))
d.j(a3,r,n)}++r}else if(a6.$2(n,a0)===0)for(;;)if(a6.$2(d.h(a3,q),a0)===0){--q
if(q<o)break
continue}else{l=q-1
if(a6.$2(d.h(a3,q),b)<0){d.j(a3,o,d.h(a3,r))
k=r+1
d.j(a3,r,d.h(a3,q))
d.j(a3,q,n)
r=k}else{d.j(a3,o,d.h(a3,q))
d.j(a3,q,n)}q=l
break}}A.iM(a3,r,q,a6,a7)}else A.iM(a3,r,q,a6,a7)},
d0:function d0(){},
eY:function eY(a,b){this.a=a
this.$ti=b},
da:function da(a,b){this.a=a
this.$ti=b},
fQ:function fQ(a,b){this.a=a
this.$ti=b},
fN:function fN(){},
oi:function oi(a,b){this.a=a
this.b=b},
cj:function cj(a,b){this.a=a
this.$ti=b},
db:function db(a,b){this.a=a
this.$ti=b},
lS:function lS(a,b){this.a=a
this.b=b},
lR:function lR(a){this.a=a},
cT:function cT(a){this.a=a},
bL:function bL(a){this.a=a},
Bq:function Bq(){},
n8:function n8(){},
M:function M(){},
Q:function Q(){},
dw:function dw(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.$ti=d},
R:function R(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
bQ:function bQ(a,b,c){this.a=a
this.b=b
this.$ti=c},
di:function di(a,b,c){this.a=a
this.b=b
this.$ti=c},
fk:function fk(a,b,c){var _=this
_.a=null
_.b=a
_.c=b
_.$ti=c},
Z:function Z(a,b,c){this.a=a
this.b=b
this.$ti=c},
r:function r(a,b,c){this.a=a
this.b=b
this.$ti=c},
cH:function cH(a,b,c){this.a=a
this.b=b
this.$ti=c},
dk:function dk(a,b,c){this.a=a
this.b=b
this.$ti=c},
f6:function f6(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
dx:function dx(a,b,c){this.a=a
this.b=b
this.$ti=c},
f3:function f3(a,b,c){this.a=a
this.b=b
this.$ti=c},
dy:function dy(a,b,c){this.a=a
this.b=b
this.$ti=c},
cA:function cA(a,b,c){this.a=a
this.b=b
this.$ti=c},
dZ:function dZ(a,b,c){this.a=a
this.b=b
this.$ti=c},
fA:function fA(a,b,c){this.a=a
this.b=b
this.$ti=c},
dj:function dj(a){this.$ti=a},
f4:function f4(a){this.$ti=a},
fI:function fI(a,b){this.a=a
this.$ti=b},
fJ:function fJ(a,b){this.a=a
this.$ti=b},
dq:function dq(a,b){this.a=a
this.$ti=b},
fq:function fq(a,b){this.a=a
this.b=null
this.$ti=b},
bO:function bO(a,b,c){this.a=a
this.b=b
this.$ti=c},
dh:function dh(a,b,c){this.a=a
this.b=b
this.$ti=c},
a4:function a4(a,b,c){var _=this
_.a=a
_.b=b
_.c=-1
_.$ti=c},
aq:function aq(){},
c5:function c5(){},
em:function em(){},
cy:function cy(a,b){this.a=a
this.$ti=b},
fE:function fE(a){this.a=a},
hv:function hv(){},
G4(){throw A.k(A.al("Cannot modify unmodifiable Map"))},
G5(){throw A.k(A.al("Cannot modify constant Set"))},
F7(a){var s=A.F6(a)
if(s!=null)return s
return"minified:"+a},
Kj(a,b){var s
if(b!=null){s=b.x
if(s!=null)return s}return t.dX.b(a)},
b(a){var s
if(typeof a=="string")return a
if(typeof a=="number"){if(a!==0)return""+a}else if(!0===a)return"true"
else if(!1===a)return"false"
else if(a==null)return"null"
s=J.bn(a)
return s},
ec(a){var s,r=$.Du
if(r==null)r=$.Du=Symbol("identityHashCode")
s=a[r]
if(s==null){s=Math.random()*0x3fffffff|0
a[r]=s}return s},
ft(a,b){var s,r=/^\s*[+-]?((0x[a-f0-9]+)|(\d+)|([a-z0-9]+))\s*$/i.exec(a)
if(r==null)return null
if(3>=r.length)return A.e(r,3)
s=r[3]
if(s!=null)return parseInt(a,10)
if(r[2]!=null)return parseInt(a,16)
return null},
ed(a){var s,r
if(!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(a))return null
s=parseFloat(a)
if(isNaN(s)){r=B.a.A(a)
if(r==="NaN"||r==="+NaN"||r==="-NaN")return s
return null}return s},
iD(a){var s,r,q,p
if(a instanceof A.D)return A.be(A.aJ(a),null)
s=J.ce(a)
if(s===B.ba||s===B.bc||t.cx.b(a)){r=B.ak(a)
if(r!=="Object"&&r!=="")return r
q=a.constructor
if(typeof q=="function"){p=q.name
if(typeof p=="string"&&p!=="Object"&&p!=="")return p}}return A.be(A.aJ(a),null)},
Dv(a){var s,r,q
if(a==null||typeof a=="number"||A.dO(a))return J.bn(a)
if(typeof a=="string")return JSON.stringify(a)
if(a instanceof A.b7)return a.n(0)
if(a instanceof A.aQ)return a.fS(!0)
s=$.Fz()
for(r=0;r<1;++r){q=s[r].kH(a)
if(q!=null)return q}return"Instance of '"+A.iD(a)+"'"},
Gt(){return Date.now()},
Gx(){var s,r
if($.n2!==0)return
$.n2=1000
if(typeof window=="undefined")return
s=window
if(s==null)return
if(!!s.dartUseDateNowForTicks)return
r=s.performance
if(r==null)return
if(typeof r.now!="function")return
$.n2=1e6
$.C5=new A.n1(r)},
Gs(){if(!!self.location)return self.location.href
return null},
Dt(a){var s,r,q,p,o=a.length
if(o<=500)return String.fromCharCode.apply(null,a)
for(s="",r=0;r<o;r=q){q=r+500
p=q<o?q:o
s+=String.fromCharCode.apply(null,a.slice(r,p))}return s},
Gz(a){var s,r,q,p=A.c([],t._)
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.p)(a),++r){q=a[r]
if(!A.cN(q))throw A.k(A.eK(q))
if(q<=65535)B.b.t(p,q)
else if(q<=1114111){B.b.t(p,55296+(B.e.cc(q-65536,10)&1023))
B.b.t(p,56320+(q&1023))}else throw A.k(A.eK(q))}return A.Dt(p)},
Gy(a){var s,r,q
for(s=a.length,r=0;r<s;++r){q=a[r]
if(!A.cN(q))throw A.k(A.eK(q))
if(q<0)throw A.k(A.eK(q))
if(q>65535)return A.Gz(a)}return A.Dt(a)},
GA(a,b,c){var s,r,q,p
if(c<=500&&b===0&&c===a.length)return String.fromCharCode.apply(null,a)
for(s=b,r="";s<c;s=q){q=s+500
p=q<c?q:c
r+=String.fromCharCode.apply(null,a.subarray(s,p))}return r},
ak(a){var s
if(0<=a){if(a<=65535)return String.fromCharCode(a)
if(a<=1114111){s=a-65536
return String.fromCharCode((B.e.cc(s,10)|55296)>>>0,s&1023|56320)}}throw A.k(A.ao(a,0,1114111,null,null))},
Dx(a,b,c,d,e,f,g,h,i){var s,r,q,p=b-1
if(0<=a&&a<100){a+=400
p-=4800}s=B.e.an(h,1000)
g+=B.e.ai(h-s,1000)
r=i?Date.UTC(a,p,c,d,e,f,g):new Date(a,p,c,d,e,f,g).valueOf()
q=!0
if(!isNaN(r))if(!(r<-864e13))if(!(r>864e13))q=r===864e13&&s!==0
if(q)return null
return r},
bt(a){if(a.date===void 0)a.date=new Date(a.a)
return a.date},
bF(a){return a.c?A.bt(a).getUTCFullYear()+0:A.bt(a).getFullYear()+0},
cv(a){return a.c?A.bt(a).getUTCMonth()+1:A.bt(a).getMonth()+1},
fs(a){return a.c?A.bt(a).getUTCDate()+0:A.bt(a).getDate()+0},
C3(a){return a.c?A.bt(a).getUTCHours()+0:A.bt(a).getHours()+0},
C4(a){return a.c?A.bt(a).getUTCMinutes()+0:A.bt(a).getMinutes()+0},
Gw(a){return a.c?A.bt(a).getUTCSeconds()+0:A.bt(a).getSeconds()+0},
Gv(a){return a.c?A.bt(a).getUTCMilliseconds()+0:A.bt(a).getMilliseconds()+0},
Gu(a){var s=a.$thrownJsError
if(s==null)return null
return A.b2(s)},
Dw(a,b){var s
if(a.$thrownJsError==null){s=new Error()
A.aA(a,s)
a.$thrownJsError=s
s.stack=b.n(0)}},
hz(a){throw A.k(A.eK(a))},
e(a,b){if(a==null)J.as(a)
throw A.k(A.jZ(a,b))},
jZ(a,b){var s,r="index"
if(!A.cN(b))return new A.bJ(!0,b,r,null)
s=A.J(J.as(a))
if(b<0||b>=s)return A.mz(b,s,a,r)
return A.n3(b,r)},
JY(a,b,c){if(a<0||a>c)return A.ao(a,0,c,"start",null)
if(b!=null)if(b<a||b>c)return A.ao(b,a,c,"end",null)
return new A.bJ(!0,b,"end",null)},
eK(a){return new A.bJ(!0,a,null,null)},
JK(a){return a},
k(a){return A.aA(a,new Error())},
aA(a,b){var s
if(a==null)a=new A.cF()
b.dartException=a
s=A.KB
if("defineProperty" in Object){Object.defineProperty(b,"message",{get:s})
b.name=""}else b.toString=s
return b},
KB(){return J.bn(this.dartException)},
W(a,b){throw A.aA(a,b==null?new Error():b)},
aC(a,b,c){var s
if(b==null)b=0
if(c==null)c=0
s=Error()
A.W(A.IJ(a,b,c),s)},
IJ(a,b,c){var s,r,q,p,o,n,m,l,k
if(typeof b=="string")s=b
else{r="[]=;add;removeWhere;retainWhere;removeRange;setRange;setInt8;setInt16;setInt32;setUint8;setUint16;setUint32;setFloat32;setFloat64".split(";")
q=r.length
p=b
if(p>q){c=p/q|0
p%=q}s=r[p]}o=typeof c=="string"?c:"modify;remove from;add to".split(";")[c]
n=t.j.b(a)?"list":"ByteData"
m=a.$flags|0
l="a "
if((m&4)!==0)k="constant "
else if((m&2)!==0){k="unmodifiable "
l="an "}else k=(m&1)!==0?"fixed-length ":""
return new A.fG("'"+s+"': Cannot "+o+" "+l+k+n)},
p(a){throw A.k(A.au(a))},
cG(a){var s,r,q,p,o,n
a=A.CH(a.replace(String({}),"$receiver$"))
s=a.match(/\\\$[a-zA-Z]+\\\$/g)
if(s==null)s=A.c([],t.s)
r=s.indexOf("\\$arguments\\$")
q=s.indexOf("\\$argumentsExpr\\$")
p=s.indexOf("\\$expr\\$")
o=s.indexOf("\\$method\\$")
n=s.indexOf("\\$receiver\\$")
return new A.ni(a.replace(new RegExp("\\\\\\$arguments\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$argumentsExpr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$expr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$method\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$receiver\\\\\\$","g"),"((?:x|[^x])*)"),r,q,p,o,n)},
nj(a){return function($expr$){var $argumentsExpr$="$arguments$"
try{$expr$.$method$($argumentsExpr$)}catch(s){return s.message}}(a)},
DH(a){return function($expr$){try{$expr$.$method$}catch(s){return s.message}}(a)},
C0(a,b){var s=b==null,r=s?null:b.method
return new A.ig(a,r,s?null:b.receiver)},
ae(a){var s
if(a==null)return new A.ix(a)
if(a instanceof A.f5){s=a.a
return A.d8(a,s==null?A.bc(s):s)}if(typeof a!=="object")return a
if("dartException" in a)return A.d8(a,a.dartException)
return A.JA(a)},
d8(a,b){if(t.fz.b(b))if(b.$thrownJsError==null)b.$thrownJsError=a
return b},
JA(a){var s,r,q,p,o,n,m,l,k,j,i,h,g
if(!("message" in a))return a
s=a.message
if("number" in a&&typeof a.number=="number"){r=a.number
q=r&65535
if((B.e.cc(r,16)&8191)===10)switch(q){case 438:return A.d8(a,A.C0(A.b(s)+" (Error "+q+")",null))
case 445:case 5007:A.b(s)
return A.d8(a,new A.fr())}}if(a instanceof TypeError){p=$.Fe()
o=$.Ff()
n=$.Fg()
m=$.Fh()
l=$.Fk()
k=$.Fl()
j=$.Fj()
$.Fi()
i=$.Fn()
h=$.Fm()
g=p.aW(s)
if(g!=null)return A.d8(a,A.C0(A.n(s),g))
else{g=o.aW(s)
if(g!=null){g.method="call"
return A.d8(a,A.C0(A.n(s),g))}else if(n.aW(s)!=null||m.aW(s)!=null||l.aW(s)!=null||k.aW(s)!=null||j.aW(s)!=null||m.aW(s)!=null||i.aW(s)!=null||h.aW(s)!=null){A.n(s)
return A.d8(a,new A.fr())}}return A.d8(a,new A.j1(typeof s=="string"?s:""))}if(a instanceof RangeError){if(typeof s=="string"&&s.indexOf("call stack")!==-1)return new A.fB()
s=function(b){try{return String(b)}catch(f){}return null}(a)
return A.d8(a,new A.bJ(!1,null,null,typeof s=="string"?s.replace(/^RangeError:\s*/,""):s))}if(typeof InternalError=="function"&&a instanceof InternalError)if(typeof s=="string"&&s==="too much recursion")return new A.fB()
return a},
b2(a){var s
if(a instanceof A.f5)return a.b
if(a==null)return new A.hg(a)
s=a.$cachedTrace
if(s!=null)return s
s=new A.hg(a)
if(typeof a==="object")a.$cachedTrace=s
return s},
d6(a){if(a==null)return J.b3(a)
if(typeof a=="object")return A.ec(a)
return J.b3(a)},
JQ(a){if(typeof a=="number")return B.f.gL(a)
if(a instanceof A.hl)return A.ec(a)
if(a instanceof A.aQ)return a.gL(a)
if(a instanceof A.fE)return a.gL(0)
return A.d6(a)},
ER(a,b){var s,r,q,p=a.length
for(s=0;s<p;s=q){r=s+1
q=r+1
b.j(0,a[s],a[r])}return b},
K3(a,b){var s,r=a.length
for(s=0;s<r;++s)b.t(0,a[s])
return b},
IZ(a,b,c,d,e,f){t.c.a(a)
switch(A.J(b)){case 0:return a.$0()
case 1:return a.$1(c)
case 2:return a.$2(c,d)
case 3:return a.$3(c,d,e)
case 4:return a.$4(c,d,e,f)}throw A.k(new A.jt("Unsupported number of arguments for wrapped closure"))},
dP(a,b){var s=a.$identity
if(!!s)return s
s=A.JR(a,b)
a.$identity=s
return s},
JR(a,b){var s
switch(b){case 0:s=a.$0
break
case 1:s=a.$1
break
case 2:s=a.$2
break
case 3:s=a.$3
break
case 4:s=a.$4
break
default:s=null}if(s!=null)return s.bind(a)
return function(c,d,e){return function(f,g,h,i){return e(c,d,f,g,h,i)}}(a,b,A.IZ)},
G3(a2){var s,r,q,p,o,n,m,l,k,j,i=a2.co,h=a2.iS,g=a2.iI,f=a2.nDA,e=a2.aI,d=a2.fs,c=a2.cs,b=d[0],a=c[0],a0=i[b],a1=a2.fT
a1.toString
s=h?Object.create(new A.iT().constructor.prototype):Object.create(new A.dV(null,null).constructor.prototype)
s.$initialize=s.constructor
r=h?function static_tear_off(){this.$initialize()}:function tear_off(a3,a4){this.$initialize(a3,a4)}
s.constructor=r
r.prototype=s
s.$_name=b
s.$_target=a0
q=!h
if(q)p=A.D8(b,a0,g,f)
else{s.$static_name=b
p=a0}s.$S=A.G_(a1,h,g)
s[a]=p
for(o=p,n=1;n<d.length;++n){m=d[n]
if(typeof m=="string"){l=i[m]
k=m
m=l}else k=""
j=c[n]
if(j!=null){if(q)m=A.D8(k,m,g,f)
s[j]=m}if(n===e)o=m}s.$C=o
s.$R=a2.rC
s.$D=a2.dV
return r},
G_(a,b,c){if(typeof a=="number")return a
if(typeof a=="string"){if(b)throw A.k("Cannot compute signature for static tearoff.")
return function(d,e){return function(){return e(this,d)}}(a,A.FW)}throw A.k("Error in functionType of tearoff")},
G0(a,b,c,d){var s=A.D6
switch(b?-1:a){case 0:return function(e,f){return function(){return f(this)[e]()}}(c,s)
case 1:return function(e,f){return function(g){return f(this)[e](g)}}(c,s)
case 2:return function(e,f){return function(g,h){return f(this)[e](g,h)}}(c,s)
case 3:return function(e,f){return function(g,h,i){return f(this)[e](g,h,i)}}(c,s)
case 4:return function(e,f){return function(g,h,i,j){return f(this)[e](g,h,i,j)}}(c,s)
case 5:return function(e,f){return function(g,h,i,j,k){return f(this)[e](g,h,i,j,k)}}(c,s)
default:return function(e,f){return function(){return e.apply(f(this),arguments)}}(d,s)}},
D8(a,b,c,d){if(c)return A.G2(a,b,d)
return A.G0(b.length,d,a,b)},
G1(a,b,c,d){var s=A.D6,r=A.FX
switch(b?-1:a){case 0:throw A.k(new A.iJ("Intercepted function with no arguments."))
case 1:return function(e,f,g){return function(){return f(this)[e](g(this))}}(c,r,s)
case 2:return function(e,f,g){return function(h){return f(this)[e](g(this),h)}}(c,r,s)
case 3:return function(e,f,g){return function(h,i){return f(this)[e](g(this),h,i)}}(c,r,s)
case 4:return function(e,f,g){return function(h,i,j){return f(this)[e](g(this),h,i,j)}}(c,r,s)
case 5:return function(e,f,g){return function(h,i,j,k){return f(this)[e](g(this),h,i,j,k)}}(c,r,s)
case 6:return function(e,f,g){return function(h,i,j,k,l){return f(this)[e](g(this),h,i,j,k,l)}}(c,r,s)
default:return function(e,f,g){return function(){var q=[g(this)]
Array.prototype.push.apply(q,arguments)
return e.apply(f(this),q)}}(d,r,s)}},
G2(a,b,c){var s,r
if($.D4==null)$.D4=A.D3("interceptor")
if($.D5==null)$.D5=A.D3("receiver")
s=b.length
r=A.G1(s,c,a,b)
return r},
Cw(a){return A.G3(a)},
FW(a,b){return A.hq(v.typeUniverse,A.aJ(a.a),b)},
D6(a){return a.a},
FX(a){return a.b},
D3(a){var s,r,q,p=new A.dV("receiver","interceptor"),o=Object.getOwnPropertyNames(p)
o.$flags=1
s=o
for(o=s.length,r=0;r<o;++r){q=s[r]
if(p[q]===a)return q}throw A.k(A.aj("Field name "+a+" not found.",null))},
Bf(a){return v.getIsolateTag(a)},
eQ(){return v.G},
Lq(a,b,c){Object.defineProperty(a,b,{value:c,enumerable:false,writable:true,configurable:true})},
Kk(a){var s,r,q,p,o,n=A.n($.ET.$1(a)),m=$.AX[n]
if(m!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}s=$.Bm[n]
if(s!=null)return s
r=v.interceptorsByTag[n]
if(r==null){q=A.a3($.EI.$2(a,n))
if(q!=null){m=$.AX[q]
if(m!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}s=$.Bm[q]
if(s!=null)return s
r=v.interceptorsByTag[q]
n=q}}if(r==null)return null
s=r.prototype
p=n[0]
if(p==="!"){m=A.Bp(s)
$.AX[n]=m
Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}if(p==="~"){$.Bm[n]=s
return s}if(p==="-"){o=A.Bp(s)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:o,enumerable:false,writable:true,configurable:true})
return o.i}if(p==="+")return A.F_(a,s)
if(p==="*")throw A.k(A.DI(n))
if(v.leafTags[n]===true){o=A.Bp(s)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:o,enumerable:false,writable:true,configurable:true})
return o.i}else return A.F_(a,s)},
F_(a,b){var s=Object.getPrototypeOf(a)
Object.defineProperty(s,v.dispatchPropertyName,{value:J.CF(b,s,null,null),enumerable:false,writable:true,configurable:true})
return b},
Bp(a){return J.CF(a,!1,null,!!a.$ibr)},
Km(a,b,c){var s=b.prototype
if(v.leafTags[a]===true)return A.Bp(s)
else return J.CF(s,c,null,null)},
Ke(){if(!0===$.CD)return
$.CD=!0
A.Kf()},
Kf(){var s,r,q,p,o,n,m,l
$.AX=Object.create(null)
$.Bm=Object.create(null)
A.Kd()
s=v.interceptorsByTag
r=Object.getOwnPropertyNames(s)
if(typeof window!="undefined"){window
q=function(){}
for(p=0;p<r.length;++p){o=r[p]
n=$.F0.$1(o)
if(n!=null){m=A.Km(o,s[o],n)
if(m!=null){Object.defineProperty(n,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
q.prototype=n}}}}for(p=0;p<r.length;++p){o=r[p]
if(/^[A-Za-z_]/.test(o)){l=s[o]
s["!"+o]=l
s["~"+o]=l
s["-"+o]=l
s["+"+o]=l
s["*"+o]=l}}},
Kd(){var s,r,q,p,o,n,m=B.aY()
m=A.eJ(B.aZ,A.eJ(B.b_,A.eJ(B.al,A.eJ(B.al,A.eJ(B.b0,A.eJ(B.b1,A.eJ(B.b2(B.ak),m)))))))
if(typeof dartNativeDispatchHooksTransformer!="undefined"){s=dartNativeDispatchHooksTransformer
if(typeof s=="function")s=[s]
if(Array.isArray(s))for(r=0;r<s.length;++r){q=s[r]
if(typeof q=="function")m=q(m)||m}}p=m.getTag
o=m.getUnknownTag
n=m.prototypeForTag
$.ET=new A.Bj(p)
$.EI=new A.Bk(o)
$.F0=new A.Bl(n)},
eJ(a,b){return a(b)||b},
I6(a,b){var s,r
for(s=0;s<a.length;++s){r=a[s]
if(!(s<b.length))return A.e(b,s)
if(!J.i(r,b[s]))return!1}return!0},
JX(a,b){var s=b.length,r=v.rttc[""+s+";"+a]
if(r==null)return null
if(s===0)return r
if(s===r.length)return r.apply(null,b)
return r(b)},
BZ(a,b,c,d,e,f){var s=b?"m":"",r=c?"":"i",q=d?"u":"",p=e?"s":"",o=function(g,h){try{return new RegExp(g,h)}catch(n){return n}}(a,s+r+q+p+f)
if(o instanceof RegExp)return o
throw A.k(A.aD("Illegal RegExp pattern ("+String(o)+")",a,null))},
Kv(a,b,c){var s
if(typeof b=="string")return a.indexOf(b,c)>=0
else if(b instanceof A.c0){s=B.a.O(a,c)
return b.b.test(s)}else return!J.BM(b,B.a.O(a,c)).gJ(0)},
Cz(a){if(a.indexOf("$",0)>=0)return a.replace(/\$/g,"$$$$")
return a},
Ky(a,b,c,d){var s=b.e4(a,d)
if(s==null)return a
return A.CL(a,s.b.index,s.gG(),c)},
CH(a){if(/[[\]{}()*+?.\\^$|]/.test(a))return a.replace(/[[\]{}()*+?.\\^$|]/g,"\\$&")
return a},
a6(a,b,c){var s
if(typeof b=="string")return A.Kx(a,b,c)
if(b instanceof A.c0){s=b.gft()
s.lastIndex=0
return a.replace(s,A.Cz(c))}return A.Kw(a,b,c)},
Kw(a,b,c){var s,r,q,p
for(s=J.BM(b,a),s=s.gD(s),r=0,q="";s.m();){p=s.gp()
q=q+a.substring(r,p.gI())+c
r=p.gG()}s=q+a.substring(r)
return s.charCodeAt(0)==0?s:s},
Kx(a,b,c){var s,r,q
if(b===""){if(a==="")return c
s=a.length
for(r=c,q=0;q<s;++q)r=r+a[q]+c
return r.charCodeAt(0)==0?r:r}if(a.indexOf(b,0)<0)return a
if(a.length<500||c.indexOf("$",0)>=0)return a.split(b).join(c)
return a.replace(new RegExp(A.CH(b),"g"),A.Cz(c))},
Je(a){var s=a.h(0,0)
s.toString
return s},
EF(a){return a},
CK(a,b,c,d){var s,r,q,p,o,n,m
if(c==null)c=A.Jc()
for(s=b.be(0,a),s=new A.en(s.a,s.b,s.c),r=t.lu,q=0,p="";s.m();){o=s.d
if(o==null)o=r.a(o)
n=o.b
m=n.index
p=p+A.b(A.EF(B.a.u(a,q,m)))+A.b(c.$1(o))
q=m+n[0].length}s=p+A.b(A.EF(B.a.O(a,q)))
return s.charCodeAt(0)==0?s:s},
k3(a,b,c,d){var s,r,q,p
if(typeof b=="string"){s=a.indexOf(b,d)
if(s<0)return a
return A.CL(a,s,s+b.length,c)}if(b instanceof A.c0)return d===0?a.replace(b.b,A.Cz(c)):A.Ky(a,b,c,d)
r=J.FE(b,a,d)
q=r.gD(r)
if(!q.m())return a
p=q.gp()
return B.a.bn(a,p.gI(),p.gG(),c)},
CL(a,b,c,d){return a.substring(0,b)+d+a.substring(c)},
C:function C(a,b){this.a=a
this.b=b},
ay:function ay(a,b,c){this.a=a
this.b=b
this.c=c},
eA:function eA(a,b,c){this.a=a
this.b=b
this.c=c},
eB:function eB(a,b,c){this.a=a
this.b=b
this.c=c},
cb:function cb(a){this.a=a},
eC:function eC(a){this.a=a},
cc:function cc(a){this.a=a},
d3:function d3(a){this.a=a},
hc:function hc(a){this.a=a},
dY:function dY(){},
a7:function a7(a,b,c){this.a=a
this.b=b
this.$ti=c},
h0:function h0(a,b){this.a=a
this.$ti=b},
dI:function dI(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
cm:function cm(a,b){this.a=a
this.$ti=b},
f1:function f1(){},
f2:function f2(a,b,c){this.a=a
this.b=b
this.$ti=c},
ia:function ia(){},
cp:function cp(a,b){this.a=a
this.$ti=b},
n1:function n1(a){this.a=a},
fx:function fx(){},
ni:function ni(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
fr:function fr(){},
ig:function ig(a,b,c){this.a=a
this.b=b
this.c=c},
j1:function j1(a){this.a=a},
ix:function ix(a){this.a=a},
f5:function f5(a,b){this.a=a
this.b=b},
hg:function hg(a){this.a=a
this.b=null},
b7:function b7(){},
hU:function hU(){},
hV:function hV(){},
iZ:function iZ(){},
iT:function iT(){},
dV:function dV(a,b){this.a=a
this.b=b},
iJ:function iJ(a){this.a=a},
bh:function bh(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
mG:function mG(a){this.a=a},
mL:function mL(a,b){var _=this
_.a=a
_.b=b
_.d=_.c=null},
b9:function b9(a,b){this.a=a
this.$ti=b},
fh:function fh(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
dn:function dn(a,b){this.a=a
this.$ti=b},
bP:function bP(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
aF:function aF(a,b){this.a=a
this.$ti=b},
fg:function fg(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
fd:function fd(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
fc:function fc(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
Bj:function Bj(a){this.a=a},
Bk:function Bk(a){this.a=a},
Bl:function Bl(a){this.a=a},
aQ:function aQ(){},
ez:function ez(){},
d2:function d2(){},
ca:function ca(){},
c0:function c0(a,b){var _=this
_.a=a
_.b=b
_.e=_.d=_.c=null},
ey:function ey(a){this.b=a},
j8:function j8(a,b,c){this.a=a
this.b=b
this.c=c},
en:function en(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=null},
ej:function ej(a,b){this.a=a
this.c=b},
jL:function jL(a,b,c){this.a=a
this.b=b
this.c=c},
jM:function jM(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=null},
Kz(a){throw A.aA(A.Dl(a),new Error())},
cg(){throw A.aA(A.Gj(""),new Error())},
hB(){throw A.aA(A.Gi(""),new Error())},
F4(){throw A.aA(A.Dl(""),new Error())},
C9(){var s=new A.oj()
return s.b=s},
oj:function oj(){this.b=null},
A3(a){var s,r,q
if(t.iy.b(a))return a
s=J.ad(a)
r=A.ba(s.gl(a),null,!1,t.z)
for(q=0;q<s.gl(a);++q)B.b.j(r,q,s.h(a,q))
return r},
Gp(a){return new Int8Array(a)},
Gq(a){return new Uint8Array(a)},
C2(a,b,c){var s=new Uint8Array(a,b)
return s},
cM(a,b,c){if(a>>>0!==a||a>=c)throw A.k(A.jZ(b,a))},
Ep(a,b,c){var s
if(!(a>>>0!==a))if(b==null)s=a>c
else s=b>>>0!==b||a>b||b>c
else s=!0
if(s)throw A.k(A.JY(a,b,c))
if(b==null)return c
return b},
cW:function cW(){},
cV:function cV(){},
fn:function fn(){},
jR:function jR(a){this.a=a},
io:function io(){},
aT:function aT(){},
fm:function fm(){},
bs:function bs(){},
ip:function ip(){},
iq:function iq(){},
ir:function ir(){},
is:function is(){},
it:function it(){},
iu:function iu(){},
fo:function fo(){},
fp:function fp(){},
ct:function ct(){},
h6:function h6(){},
h7:function h7(){},
h8:function h8(){},
h9:function h9(){},
C6(a,b){var s=b.c
return s==null?b.c=A.ho(a,"a9",[b.x]):s},
DD(a){var s=a.w
if(s===6||s===7)return A.DD(a.x)
return s===11||s===12},
GD(a){return a.as},
k_(a,b){var s,r=b.length
for(s=0;s<r;++s)if(!a[s].b(b[s]))return!1
return!0},
ar(a){return A.zH(v.typeUniverse,a,!1)},
Kh(a,b){var s,r,q,p,o
if(a==null)return null
s=b.y
r=a.Q
if(r==null)r=a.Q=new Map()
q=b.as
p=r.get(q)
if(p!=null)return p
o=A.d5(v.typeUniverse,a.x,s,0)
r.set(q,o)
return o},
d5(a1,a2,a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=a2.w
switch(a0){case 5:case 1:case 2:case 3:case 4:return a2
case 6:s=a2.x
r=A.d5(a1,s,a3,a4)
if(r===s)return a2
return A.E6(a1,r,!0)
case 7:s=a2.x
r=A.d5(a1,s,a3,a4)
if(r===s)return a2
return A.E5(a1,r,!0)
case 8:q=a2.y
p=A.eI(a1,q,a3,a4)
if(p===q)return a2
return A.ho(a1,a2.x,p)
case 9:o=a2.x
n=A.d5(a1,o,a3,a4)
m=a2.y
l=A.eI(a1,m,a3,a4)
if(n===o&&l===m)return a2
return A.Ci(a1,n,l)
case 10:k=a2.x
j=a2.y
i=A.eI(a1,j,a3,a4)
if(i===j)return a2
return A.E7(a1,k,i)
case 11:h=a2.x
g=A.d5(a1,h,a3,a4)
f=a2.y
e=A.Jx(a1,f,a3,a4)
if(g===h&&e===f)return a2
return A.E4(a1,g,e)
case 12:d=a2.y
a4+=d.length
c=A.eI(a1,d,a3,a4)
o=a2.x
n=A.d5(a1,o,a3,a4)
if(c===d&&n===o)return a2
return A.Cj(a1,n,c,!0)
case 13:b=a2.x
if(b<a4)return a2
a=a3[b-a4]
if(a==null)return a2
return a
default:throw A.k(A.hM("Attempted to substitute unexpected RTI kind "+a0))}},
eI(a,b,c,d){var s,r,q,p,o=b.length,n=A.zN(o)
for(s=!1,r=0;r<o;++r){q=b[r]
p=A.d5(a,q,c,d)
if(p!==q)s=!0
n[r]=p}return s?n:b},
Jy(a,b,c,d){var s,r,q,p,o,n,m=b.length,l=A.zN(m)
for(s=!1,r=0;r<m;r+=3){q=b[r]
p=b[r+1]
o=b[r+2]
n=A.d5(a,o,c,d)
if(n!==o)s=!0
l.splice(r,3,q,p,n)}return s?l:b},
Jx(a,b,c,d){var s,r=b.a,q=A.eI(a,r,c,d),p=b.b,o=A.eI(a,p,c,d),n=b.c,m=A.Jy(a,n,c,d)
if(q===r&&o===p&&m===n)return b
s=new A.jz()
s.a=q
s.b=o
s.c=m
return s},
c(a,b){a[v.arrayRti]=b
return a},
jX(a){var s=a.$S
if(s!=null){if(typeof s=="number")return A.K9(s)
return a.$S()}return null},
Kg(a,b){var s
if(A.DD(b))if(a instanceof A.b7){s=A.jX(a)
if(s!=null)return s}return A.aJ(a)},
aJ(a){if(a instanceof A.D)return A.t(a)
if(Array.isArray(a))return A.F(a)
return A.Cq(J.ce(a))},
F(a){var s=a[v.arrayRti],r=t.dG
if(s==null)return r
if(s.constructor!==r.constructor)return r
return s},
t(a){var s=a.$ti
return s!=null?s:A.Cq(a)},
Cq(a){var s=a.constructor,r=s.$ccache
if(r!=null)return r
return A.IV(a,s)},
IV(a,b){var s=a instanceof A.b7?Object.getPrototypeOf(Object.getPrototypeOf(a)).constructor:b,r=A.Ii(v.typeUniverse,s.name)
b.$ccache=r
return r},
K9(a){var s,r=v.types,q=r[a]
if(typeof q=="string"){s=A.zH(v.typeUniverse,q,!1)
r[a]=s
return s}return q},
bI(a){return A.bf(A.t(a))},
CC(a){var s=A.jX(a)
return A.bf(s==null?A.aJ(a):s)},
Cv(a){var s
if(a instanceof A.aQ)return a.fn()
s=a instanceof A.b7?A.jX(a):null
if(s!=null)return s
if(t.aJ.b(a))return J.BN(a).a
if(Array.isArray(a))return A.F(a)
return A.aJ(a)},
bf(a){var s=a.r
return s==null?a.r=new A.hl(a):s},
K1(a,b){var s,r,q=b,p=q.length
if(p===0)return t.aK
if(0>=p)return A.e(q,0)
s=A.hq(v.typeUniverse,A.Cv(q[0]),"@<0>")
for(r=1;r<p;++r){if(!(r<q.length))return A.e(q,r)
s=A.E9(v.typeUniverse,s,A.Cv(q[r]))}return A.hq(v.typeUniverse,s,a)},
bA(a){return A.bf(A.zH(v.typeUniverse,a,!1))},
IU(a){var s=this
s.b=A.Jv(s)
return s.b(a)},
Jv(a){var s,r,q,p,o
if(a===t.K)return A.J4
if(A.dR(a))return A.J8
s=a.w
if(s===6)return A.IQ
if(s===1)return A.Ew
if(s===7)return A.J_
r=A.Ju(a)
if(r!=null)return r
if(s===8){q=a.x
if(a.y.every(A.dR)){a.f="$i"+q
if(q==="E")return A.J2
if(a===t.m)return A.J1
return A.J7}}else if(s===10){p=A.JX(a.x,a.y)
o=p==null?A.Ew:p
return o==null?A.bc(o):o}return A.IO},
Ju(a){if(a.w===8){if(a===t.S)return A.cN
if(a===t.d||a===t.n)return A.J3
if(a===t.N)return A.J6
if(a===t.y)return A.dO}return null},
IT(a){var s=this,r=A.IN
if(A.dR(s))r=A.Iw
else if(s===t.K)r=A.bc
else if(A.eN(s)){r=A.IP
if(s===t.aV)r=A.dN
else if(s===t.u)r=A.a3
else if(s===t.o9)r=A.Eo
else if(s===t.ae)r=A.az
else if(s===t.jX)r=A.Iv
else if(s===t.mU)r=A.L}else if(s===t.S)r=A.J
else if(s===t.N)r=A.n
else if(s===t.y)r=A.ac
else if(s===t.n)r=A.aW
else if(s===t.d)r=A.aV
else if(s===t.m)r=A.l
s.a=r
return s.a(a)},
IO(a){var s=this
if(a==null)return A.eN(s)
return A.EV(v.typeUniverse,A.Kg(a,s),s)},
IQ(a){if(a==null)return!0
return this.x.b(a)},
J7(a){var s,r=this
if(a==null)return A.eN(r)
s=r.f
if(a instanceof A.D)return!!a[s]
return!!J.ce(a)[s]},
J2(a){var s,r=this
if(a==null)return A.eN(r)
if(typeof a!="object")return!1
if(Array.isArray(a))return!0
s=r.f
if(a instanceof A.D)return!!a[s]
return!!J.ce(a)[s]},
J1(a){var s=this
if(a==null)return!1
if(typeof a=="object"){if(a instanceof A.D)return!!a[s.f]
return!0}if(typeof a=="function")return!0
return!1},
Ev(a){if(typeof a=="object"){if(a instanceof A.D)return t.m.b(a)
return!0}if(typeof a=="function")return!0
return!1},
IN(a){var s=this
if(a==null){if(A.eN(s))return a}else if(s.b(a))return a
throw A.aA(A.Er(a,s),new Error())},
IP(a){var s=this
if(a==null||s.b(a))return a
throw A.aA(A.Er(a,s),new Error())},
Er(a,b){return new A.eE("TypeError: "+A.DT(a,A.be(b,null)))},
EL(a,b,c,d){if(A.EV(v.typeUniverse,a,b))return a
throw A.aA(A.Ia("The type argument '"+A.be(a,null)+"' is not a subtype of the type variable bound '"+A.be(b,null)+"' of type variable '"+c+"' in '"+d+"'."),new Error())},
DT(a,b){return A.i4(a)+": type '"+A.be(A.Cv(a),null)+"' is not a subtype of type '"+b+"'"},
Ia(a){return new A.eE("TypeError: "+a)},
bH(a,b){return new A.eE("TypeError: "+A.DT(a,b))},
J_(a){var s=this
return s.x.b(a)||A.C6(v.typeUniverse,s).b(a)},
J4(a){return a!=null},
bc(a){if(a!=null)return a
throw A.aA(A.bH(a,"Object"),new Error())},
J8(a){return!0},
Iw(a){return a},
Ew(a){return!1},
dO(a){return!0===a||!1===a},
ac(a){if(!0===a)return!0
if(!1===a)return!1
throw A.aA(A.bH(a,"bool"),new Error())},
Eo(a){if(!0===a)return!0
if(!1===a)return!1
if(a==null)return a
throw A.aA(A.bH(a,"bool?"),new Error())},
aV(a){if(typeof a=="number")return a
throw A.aA(A.bH(a,"double"),new Error())},
Iv(a){if(typeof a=="number")return a
if(a==null)return a
throw A.aA(A.bH(a,"double?"),new Error())},
cN(a){return typeof a=="number"&&Math.floor(a)===a},
J(a){if(typeof a=="number"&&Math.floor(a)===a)return a
throw A.aA(A.bH(a,"int"),new Error())},
dN(a){if(typeof a=="number"&&Math.floor(a)===a)return a
if(a==null)return a
throw A.aA(A.bH(a,"int?"),new Error())},
J3(a){return typeof a=="number"},
aW(a){if(typeof a=="number")return a
throw A.aA(A.bH(a,"num"),new Error())},
az(a){if(typeof a=="number")return a
if(a==null)return a
throw A.aA(A.bH(a,"num?"),new Error())},
J6(a){return typeof a=="string"},
n(a){if(typeof a=="string")return a
throw A.aA(A.bH(a,"String"),new Error())},
a3(a){if(typeof a=="string")return a
if(a==null)return a
throw A.aA(A.bH(a,"String?"),new Error())},
l(a){if(A.Ev(a))return a
throw A.aA(A.bH(a,"JSObject"),new Error())},
L(a){if(a==null)return a
if(A.Ev(a))return a
throw A.aA(A.bH(a,"JSObject?"),new Error())},
EB(a,b){var s,r,q
for(s="",r="",q=0;q<a.length;++q,r=", ")s+=r+A.be(a[q],b)
return s},
Jo(a,b){var s,r,q,p,o,n,m=a.x,l=a.y
if(""===m)return"("+A.EB(l,b)+")"
s=l.length
r=m.split(",")
q=r.length-s
for(p="(",o="",n=0;n<s;++n,o=", "){p+=o
if(q===0)p+="{"
p+=A.be(l[n],b)
if(q>=0)p+=" "+r[q];++q}return p+"})"},
Es(a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=", ",a2=null
if(a5!=null){s=a5.length
if(a4==null)a4=A.c([],t.s)
else a2=a4.length
r=a4.length
for(q=s;q>0;--q)B.b.t(a4,"T"+(r+q))
for(p=t.X,o="<",n="",q=0;q<s;++q,n=a1){m=a4.length
l=m-1-q
if(!(l>=0))return A.e(a4,l)
o=o+n+a4[l]
k=a5[q]
j=k.w
if(!(j===2||j===3||j===4||j===5||k===p))o+=" extends "+A.be(k,a4)}o+=">"}else o=""
p=a3.x
i=a3.y
h=i.a
g=h.length
f=i.b
e=f.length
d=i.c
c=d.length
b=A.be(p,a4)
for(a="",a0="",q=0;q<g;++q,a0=a1)a+=a0+A.be(h[q],a4)
if(e>0){a+=a0+"["
for(a0="",q=0;q<e;++q,a0=a1)a+=a0+A.be(f[q],a4)
a+="]"}if(c>0){a+=a0+"{"
for(a0="",q=0;q<c;q+=3,a0=a1){a+=a0
if(d[q+1])a+="required "
a+=A.be(d[q+2],a4)+" "+d[q]}a+="}"}if(a2!=null){a4.toString
a4.length=a2}return o+"("+a+") => "+b},
be(a,b){var s,r,q,p,o,n,m,l=a.w
if(l===5)return"erased"
if(l===2)return"dynamic"
if(l===3)return"void"
if(l===1)return"Never"
if(l===4)return"any"
if(l===6){s=a.x
r=A.be(s,b)
q=s.w
return(q===11||q===12?"("+r+")":r)+"?"}if(l===7)return"FutureOr<"+A.be(a.x,b)+">"
if(l===8){p=A.Jz(a.x)
o=a.y
return o.length>0?p+("<"+A.EB(o,b)+">"):p}if(l===10)return A.Jo(a,b)
if(l===11)return A.Es(a,b,null)
if(l===12)return A.Es(a.x,b,a.y)
if(l===13){n=a.x
m=b.length
n=m-1-n
if(!(n>=0&&n<m))return A.e(b,n)
return b[n]}return"?"},
Jz(a){var s=A.F6(a)
if(s!=null)return s
return"minified:"+a},
Ij(a,b){var s=a.tR[b]
while(typeof s=="string")s=a.tR[s]
return s},
Ii(a,b){var s,r,q,p,o,n=a.eT,m=n[b]
if(m==null)return A.zH(a,b,!1)
else if(typeof m=="number"){s=m
r=A.hp(a,5,"#")
q=A.zN(s)
for(p=0;p<s;++p)q[p]=r
o=A.ho(a,b,q)
n[b]=o
return o}else return m},
Ih(a,b){return A.Em(a.tR,b)},
Ig(a,b){return A.Em(a.eT,b)},
zH(a,b,c){var s,r=a.eC,q=r.get(b)
if(q!=null)return q
s=A.E8(a,null,b,!1)
r.set(b,s)
return s},
hq(a,b,c){var s,r,q=b.z
if(q==null)q=b.z=new Map()
s=q.get(c)
if(s!=null)return s
r=A.E8(a,b,c,!0)
q.set(c,r)
return r},
E9(a,b,c){var s,r,q,p=b.Q
if(p==null)p=b.Q=new Map()
s=c.as
r=p.get(s)
if(r!=null)return r
q=A.Ci(a,b,c.w===9?c.y:[c])
p.set(s,q)
return q},
E8(a,b,c,d){return A.I3(A.HY(a,b,c,d))},
d4(a,b){b.a=A.IT
b.b=A.IU
return b},
hp(a,b,c){var s,r,q=a.eC.get(c)
if(q!=null)return q
s=new A.bR(null,null)
s.w=b
s.as=c
r=A.d4(a,s)
a.eC.set(c,r)
return r},
E6(a,b,c){var s,r=b.as+"?",q=a.eC.get(r)
if(q!=null)return q
s=A.Ie(a,b,r,c)
a.eC.set(r,s)
return s},
Ie(a,b,c,d){var s,r,q
if(d){s=b.w
r=!0
if(!A.dR(b))if(!(b===t.b||b===t.B))if(s!==6)r=s===7&&A.eN(b.x)
if(r)return b
else if(s===1)return t.b}q=new A.bR(null,null)
q.w=6
q.x=b
q.as=c
return A.d4(a,q)},
E5(a,b,c){var s,r=b.as+"/",q=a.eC.get(r)
if(q!=null)return q
s=A.Ic(a,b,r,c)
a.eC.set(r,s)
return s},
Ic(a,b,c,d){var s,r
if(d){s=b.w
if(A.dR(b)||b===t.K)return b
else if(s===1)return A.ho(a,"a9",[b])
else if(b===t.b||b===t.B)return t.gK}r=new A.bR(null,null)
r.w=7
r.x=b
r.as=c
return A.d4(a,r)},
If(a,b){var s,r,q=""+b+"^",p=a.eC.get(q)
if(p!=null)return p
s=new A.bR(null,null)
s.w=13
s.x=b
s.as=q
r=A.d4(a,s)
a.eC.set(q,r)
return r},
hn(a){var s,r,q,p=a.length
for(s="",r="",q=0;q<p;++q,r=",")s+=r+a[q].as
return s},
Ib(a){var s,r,q,p,o,n=a.length
for(s="",r="",q=0;q<n;q+=3,r=","){p=a[q]
o=a[q+1]?"!":":"
s+=r+p+o+a[q+2].as}return s},
ho(a,b,c){var s,r,q,p=b
if(c.length>0)p+="<"+A.hn(c)+">"
s=a.eC.get(p)
if(s!=null)return s
r=new A.bR(null,null)
r.w=8
r.x=b
r.y=c
if(c.length>0)r.c=c[0]
r.as=p
q=A.d4(a,r)
a.eC.set(p,q)
return q},
Ci(a,b,c){var s,r,q,p,o,n
if(b.w===9){s=b.x
r=b.y.concat(c)}else{r=c
s=b}q=s.as+(";<"+A.hn(r)+">")
p=a.eC.get(q)
if(p!=null)return p
o=new A.bR(null,null)
o.w=9
o.x=s
o.y=r
o.as=q
n=A.d4(a,o)
a.eC.set(q,n)
return n},
E7(a,b,c){var s,r,q="+"+(b+"("+A.hn(c)+")"),p=a.eC.get(q)
if(p!=null)return p
s=new A.bR(null,null)
s.w=10
s.x=b
s.y=c
s.as=q
r=A.d4(a,s)
a.eC.set(q,r)
return r},
E4(a,b,c){var s,r,q,p,o,n=b.as,m=c.a,l=m.length,k=c.b,j=k.length,i=c.c,h=i.length,g="("+A.hn(m)
if(j>0){s=l>0?",":""
g+=s+"["+A.hn(k)+"]"}if(h>0){s=l>0?",":""
g+=s+"{"+A.Ib(i)+"}"}r=n+(g+")")
q=a.eC.get(r)
if(q!=null)return q
p=new A.bR(null,null)
p.w=11
p.x=b
p.y=c
p.as=r
o=A.d4(a,p)
a.eC.set(r,o)
return o},
Cj(a,b,c,d){var s,r=b.as+("<"+A.hn(c)+">"),q=a.eC.get(r)
if(q!=null)return q
s=A.Id(a,b,c,r,d)
a.eC.set(r,s)
return s},
Id(a,b,c,d,e){var s,r,q,p,o,n,m,l
if(e){s=c.length
r=A.zN(s)
for(q=0,p=0;p<s;++p){o=c[p]
if(o.w===1){r[p]=o;++q}}if(q>0){n=A.d5(a,b,r,0)
m=A.eI(a,c,r,0)
return A.Cj(a,n,m,c!==m)}}l=new A.bR(null,null)
l.w=12
l.x=b
l.y=c
l.as=d
return A.d4(a,l)},
HY(a,b,c,d){return{u:a,e:b,r:c,s:[],p:0,n:d}},
I3(a){var s,r,q,p,o,n,m,l=a.r,k=a.s
for(s=l.length,r=0;r<s;){q=l.charCodeAt(r)
if(q>=48&&q<=57)r=A.I_(r+1,q,l,k)
else if((((q|32)>>>0)-97&65535)<26||q===95||q===36||q===124)r=A.E0(a,r,l,k,!1)
else if(q===46)r=A.E0(a,r,l,k,!0)
else{++r
switch(q){case 44:break
case 58:k.push(!1)
break
case 33:k.push(!0)
break
case 59:k.push(A.dK(a.u,a.e,k.pop()))
break
case 94:k.push(A.If(a.u,k.pop()))
break
case 35:k.push(A.hp(a.u,5,"#"))
break
case 64:k.push(A.hp(a.u,2,"@"))
break
case 126:k.push(A.hp(a.u,3,"~"))
break
case 60:k.push(a.p)
a.p=k.length
break
case 62:A.I1(a,k)
break
case 38:A.I0(a,k)
break
case 63:p=a.u
k.push(A.E6(p,A.dK(p,a.e,k.pop()),a.n))
break
case 47:p=a.u
k.push(A.E5(p,A.dK(p,a.e,k.pop()),a.n))
break
case 40:k.push(-3)
k.push(a.p)
a.p=k.length
break
case 41:A.HZ(a,k)
break
case 91:k.push(a.p)
a.p=k.length
break
case 93:o=k.splice(a.p)
A.E1(a.u,a.e,o)
a.p=k.pop()
k.push(o)
k.push(-1)
break
case 123:k.push(a.p)
a.p=k.length
break
case 125:o=k.splice(a.p)
A.I4(a.u,a.e,o)
a.p=k.pop()
k.push(o)
k.push(-2)
break
case 43:n=l.indexOf("(",r)
k.push(l.substring(r,n))
k.push(-4)
k.push(a.p)
a.p=k.length
r=n+1
break
default:throw"Bad character "+q}}}m=k.pop()
return A.dK(a.u,a.e,m)},
I_(a,b,c,d){var s,r,q=b-48
for(s=c.length;a<s;++a){r=c.charCodeAt(a)
if(!(r>=48&&r<=57))break
q=q*10+(r-48)}d.push(q)
return a},
E0(a,b,c,d,e){var s,r,q,p,o,n,m=b+1
for(s=c.length;m<s;++m){r=c.charCodeAt(m)
if(r===46){if(e)break
e=!0}else{if(!((((r|32)>>>0)-97&65535)<26||r===95||r===36||r===124))q=r>=48&&r<=57
else q=!0
if(!q)break}}p=c.substring(b,m)
if(e){s=a.u
o=a.e
if(o.w===9)o=o.x
n=A.Ij(s,o.x)[p]
if(n==null)A.W('No "'+p+'" in "'+A.GD(o)+'"')
d.push(A.hq(s,o,n))}else d.push(p)
return m},
I1(a,b){var s,r=a.u,q=A.E_(a,b),p=b.pop()
if(typeof p=="string")b.push(A.ho(r,p,q))
else{s=A.dK(r,a.e,p)
switch(s.w){case 11:b.push(A.Cj(r,s,q,a.n))
break
default:b.push(A.Ci(r,s,q))
break}}},
HZ(a,b){var s,r,q,p=a.u,o=b.pop(),n=null,m=null
if(typeof o=="number")switch(o){case-1:n=b.pop()
break
case-2:m=b.pop()
break
default:b.push(o)
break}else b.push(o)
s=A.E_(a,b)
o=b.pop()
switch(o){case-3:o=b.pop()
if(n==null)n=p.sEA
if(m==null)m=p.sEA
r=A.dK(p,a.e,o)
q=new A.jz()
q.a=s
q.b=n
q.c=m
b.push(A.E4(p,r,q))
return
case-4:b.push(A.E7(p,b.pop(),s))
return
default:throw A.k(A.hM("Unexpected state under `()`: "+A.b(o)))}},
I0(a,b){var s=b.pop()
if(0===s){b.push(A.hp(a.u,1,"0&"))
return}if(1===s){b.push(A.hp(a.u,4,"1&"))
return}throw A.k(A.hM("Unexpected extended operation "+A.b(s)))},
E_(a,b){var s=b.splice(a.p)
A.E1(a.u,a.e,s)
a.p=b.pop()
return s},
dK(a,b,c){if(typeof c=="string")return A.ho(a,c,a.sEA)
else if(typeof c=="number"){b.toString
return A.I2(a,b,c)}else return c},
E1(a,b,c){var s,r=c.length
for(s=0;s<r;++s)c[s]=A.dK(a,b,c[s])},
I4(a,b,c){var s,r=c.length
for(s=2;s<r;s+=3)c[s]=A.dK(a,b,c[s])},
I2(a,b,c){var s,r,q=b.w
if(q===9){if(c===0)return b.x
s=b.y
r=s.length
if(c<=r)return s[c-1]
c-=r
b=b.x
q=b.w}else if(c===0)return b
if(q!==8)throw A.k(A.hM("Indexed base must be an interface type"))
s=b.y
if(c<=s.length)return s[c-1]
throw A.k(A.hM("Bad index "+c+" for "+b.n(0)))},
EV(a,b,c){var s,r=b.d
if(r==null)r=b.d=new Map()
s=r.get(c)
if(s==null){s=A.aI(a,b,null,c,null)
r.set(c,s)}return s},
aI(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j,i
if(b===d)return!0
if(A.dR(d))return!0
s=b.w
if(s===4)return!0
if(A.dR(b))return!1
if(b.w===1)return!0
r=s===13
if(r)if(A.aI(a,c[b.x],c,d,e))return!0
q=d.w
p=t.b
if(b===p||b===t.B){if(q===7)return A.aI(a,b,c,d.x,e)
return d===p||d===t.B||q===6}if(d===t.K){if(s===7)return A.aI(a,b.x,c,d,e)
return s!==6}if(s===7){if(!A.aI(a,b.x,c,d,e))return!1
return A.aI(a,A.C6(a,b),c,d,e)}if(s===6)return A.aI(a,p,c,d,e)&&A.aI(a,b.x,c,d,e)
if(q===7){if(A.aI(a,b,c,d.x,e))return!0
return A.aI(a,b,c,A.C6(a,d),e)}if(q===6)return A.aI(a,b,c,p,e)||A.aI(a,b,c,d.x,e)
if(r)return!1
p=s!==11
if((!p||s===12)&&d===t.c)return!0
o=s===10
if(o&&d===t.lZ)return!0
if(q===12){if(b===t.U)return!0
if(s!==12)return!1
n=b.y
m=d.y
l=n.length
if(l!==m.length)return!1
c=c==null?n:n.concat(c)
e=e==null?m:m.concat(e)
for(k=0;k<l;++k){j=n[k]
i=m[k]
if(!A.aI(a,j,c,i,e)||!A.aI(a,i,e,j,c))return!1}return A.Eu(a,b.x,c,d.x,e)}if(q===11){if(b===t.U)return!0
if(p)return!1
return A.Eu(a,b,c,d,e)}if(s===8){if(q!==8)return!1
return A.J0(a,b,c,d,e)}if(o&&q===10)return A.J5(a,b,c,d,e)
return!1},
Eu(a3,a4,a5,a6,a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2
if(!A.aI(a3,a4.x,a5,a6.x,a7))return!1
s=a4.y
r=a6.y
q=s.a
p=r.a
o=q.length
n=p.length
if(o>n)return!1
m=n-o
l=s.b
k=r.b
j=l.length
i=k.length
if(o+j<n+i)return!1
for(h=0;h<o;++h){g=q[h]
if(!A.aI(a3,p[h],a7,g,a5))return!1}for(h=0;h<m;++h){g=l[h]
if(!A.aI(a3,p[o+h],a7,g,a5))return!1}for(h=0;h<i;++h){g=l[m+h]
if(!A.aI(a3,k[h],a7,g,a5))return!1}f=s.c
e=r.c
d=f.length
c=e.length
for(b=0,a=0;a<c;a+=3){a0=e[a]
for(;;){if(b>=d)return!1
a1=f[b]
b+=3
if(a0<a1)return!1
a2=f[b-2]
if(a1<a0){if(a2)return!1
continue}g=e[a+1]
if(a2&&!g)return!1
g=f[b-1]
if(!A.aI(a3,e[a+2],a7,g,a5))return!1
break}}while(b<d){if(f[b+1])return!1
b+=3}return!0},
J0(a,b,c,d,e){var s,r,q,p,o,n=b.x,m=d.x
while(n!==m){s=a.tR[n]
if(s==null)return!1
if(typeof s=="string"){n=s
continue}r=s[m]
if(r==null)return!1
q=r.length
p=q>0?new Array(q):v.typeUniverse.sEA
for(o=0;o<q;++o)p[o]=A.hq(a,b,r[o])
return A.En(a,p,null,c,d.y,e)}return A.En(a,b.y,null,c,d.y,e)},
En(a,b,c,d,e,f){var s,r=b.length
for(s=0;s<r;++s)if(!A.aI(a,b[s],d,e[s],f))return!1
return!0},
J5(a,b,c,d,e){var s,r=b.y,q=d.y,p=r.length
if(p!==q.length)return!1
if(b.x!==d.x)return!1
for(s=0;s<p;++s)if(!A.aI(a,r[s],c,q[s],e))return!1
return!0},
eN(a){var s=a.w,r=!0
if(!(a===t.b||a===t.B))if(!A.dR(a))if(s!==6)r=s===7&&A.eN(a.x)
return r},
dR(a){var s=a.w
return s===2||s===3||s===4||s===5||a===t.X},
Em(a,b){var s,r,q=Object.keys(b),p=q.length
for(s=0;s<p;++s){r=q[s]
a[r]=b[r]}},
zN(a){return a>0?new Array(a):v.typeUniverse.sEA},
bR:function bR(a,b){var _=this
_.a=a
_.b=b
_.r=_.f=_.d=_.c=null
_.w=0
_.as=_.Q=_.z=_.y=_.x=null},
jz:function jz(){this.c=this.b=this.a=null},
hl:function hl(a){this.a=a},
js:function js(){},
eE:function eE(a){this.a=a},
GV(){var s,r,q
if(self.scheduleImmediate!=null)return A.JC()
if(self.MutationObserver!=null&&self.document!=null){s={}
r=self.document.createElement("div")
q=self.document.createElement("span")
s.a=null
new self.MutationObserver(A.dP(new A.o3(s),1)).observe(r,{childList:true})
return new A.o2(s,r,q)}else if(self.setImmediate!=null)return A.JD()
return A.JE()},
GW(a){self.scheduleImmediate(A.dP(new A.o4(t.M.a(a)),0))},
GX(a){self.setImmediate(A.dP(new A.o5(t.M.a(a)),0))},
GY(a){A.DG(B.b7,t.M.a(a))},
DG(a,b){var s=B.e.ai(a.a,1000)
return A.I8(s<0?0:s,b)},
I8(a,b){var s=new A.hk(!0)
s.ii(a,b)
return s},
I9(a,b){var s=new A.hk(!1)
s.ij(a,b)
return s},
z(a){return new A.fK(new A.V($.U,a.i("V<0>")),a.i("fK<0>"))},
y(a,b){a.$2(0,null)
b.b=!0
return b.a},
j(a,b){A.Ix(a,b)},
x(a,b){b.aP(a)},
w(a,b){b.ci(A.ae(a),A.b2(a))},
Ix(a,b){var s,r,q=new A.zW(b),p=new A.zX(b)
if(a instanceof A.V)a.fP(q,p,t.z)
else{s=t.z
if(a instanceof A.V)a.dE(q,p,s)
else{r=new A.V($.U,t.j_)
r.a=8
r.c=a
r.fP(q,p,s)}}},
A(a){var s=function(b,c){return function(d,e){while(true){try{b(d,e)
break}catch(q){e=q
d=c}}}}(a,1),r=$.U
return r.eb(r,t.lD.a(new A.AE(s)),t.H,t.S,t.z)},
E3(a,b,c){return 0},
lB(a){var s
if(t.fz.b(a)){s=a.gbZ()
if(s!=null)return s}return B.Q},
BV(a,b){var s=new A.V($.U,b.i("V<0>"))
A.BD(new A.m9(a,s))
return s},
ma(a,b){var s
b.a(a)
s=new A.V($.U,b.i("V<0>"))
s.cT(a)
return s},
Et(a,b){var s=$.U
if(s===B.q)return null
s.iG(s,a,b)
return null},
IW(a,b){if($.U!==B.q)A.Et(a,b)
if(b==null)if(t.fz.b(a)){b=a.gbZ()
if(b==null){A.Dw(a,B.Q)
b=B.Q}}else b=B.Q
else if(t.fz.b(a))A.Dw(a,b)
return new A.b4(a,b)},
xk(a,b,c){var s,r,q,p,o,n={},m=n.a=a
for(s=t.j_;r=m.a,(r&4)!==0;m=a){a=s.a(m.c)
n.a=a}if(m===b){s=A.GH()
b.cU(new A.b4(new A.bJ(!0,m,null,"Cannot complete a future with itself"),s))
return}q=b.a&1
s=m.a=r|q
if((s&24)===0){p=t.F.a(b.c)
b.a=b.a&1|4
b.c=m
m.fC(p)
return}if(!c)if(b.c==null)m=(s&16)===0||q!==0
else m=!1
else m=!0
if(m){p=b.c7()
b.cW(n.a)
A.dG(b,p)
return}b.a^=2
o=b.b
o.c9(o,new A.xl(n,b))},
dG(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e={},d=e.a=a
for(s=t.A,r=t.F;;){q={}
p=d.a
o=(p&16)===0
n=!o
if(b==null){if(n&&(p&1)===0){m=s.a(d.c)
d=d.b
d.bt(d,m.a,m.b)}return}q.a=b
l=b.a
for(d=b;l!=null;d=l,l=k){d.a=null
A.dG(e.a,d)
q.a=l
k=l.a}j=e.a.c
q.b=n
q.c=j
if(o){p=d.c
p=(p&1)!==0||(p&15)===8}else p=!0
if(p){i=d.b.b
h=$.U
if(h!==i)$.U=i
else h=null
d=d.c
if((d&15)===8)new A.xp(q,e,n).$0()
else if(o){if((d&1)!==0)new A.xo(q,j).$0()}else if((d&2)!==0)new A.xn(e,q).$0()
if(h!=null)$.U=h
d=q.c
if(d instanceof A.V){p=q.a.$ti
p=p.i("a9<2>").b(d)||!p.y[1].b(d)}else p=!1
if(p){g=q.a.b
if((d.a&24)!==0){f=r.a(g.c)
g.c=null
b=g.d_(f)
g.a=d.a&30|g.a&1
g.c=d.c
e.a=d
continue}else A.xk(d,g,!0)
return}}g=q.a.b
f=r.a(g.c)
g.c=null
b=g.d_(f)
d=q.b
p=q.c
if(!d){g.$ti.c.a(p)
g.a=8
g.c=p}else{s.a(p)
g.a=g.a&1|16
g.c=p}e.a=g
d=g}},
Ez(a,b){var s=t.ng
if(s.b(a))return b.eb(b,s.a(a),t.z,t.K,t.l)
s=t.mq
if(s.b(a))return b.bG(b,s.a(a),t.z,t.K)
throw A.k(A.hJ(a,"onError",u.c))},
Jf(){var s,r
for(s=$.eG;s!=null;s=$.eG){$.hx=null
r=s.b
$.eG=r
if(r==null)$.hw=null
s.a.$0()}},
Jw(){$.Cr=!0
try{A.Jf()}finally{$.hx=null
$.Cr=!1
if($.eG!=null)$.CR().$1(A.EJ())}},
ED(a){var s=new A.ja(a),r=$.hw
if(r==null){$.eG=$.hw=s
if(!$.Cr)$.CR().$1(A.EJ())}else $.hw=r.b=s},
Js(a){var s,r,q,p=$.eG
if(p==null){A.ED(a)
$.hx=$.hw
return}s=new A.ja(a)
r=$.hx
if(r==null){s.b=p
$.eG=$.hx=s}else{q=r.b
s.b=q
$.hx=r.b=s
if(q==null)$.hw=s}},
BD(a){var s=$.U
if(B.q===s){A.Cs(B.q,a)
return}A.Cs(s,s.bF(s,a,t.H))
return},
KR(a,b){A.aL(a,"stream",t.K)
return new A.jK(b.i("jK<0>"))},
Cu(a){var s,r,q,p
if(a==null)return
try{a.$0()}catch(q){s=A.ae(q)
r=A.b2(q)
p=$.U
p.bt(p,A.bc(s),t.l.a(r))}},
H_(a,b){if(b==null)b=A.JG()
if(t.b9.b(b))return a.eb(a,t.ng.a(b),t.z,t.K,t.l)
if(t.i6.b(b))return a.bG(a,t.mq.a(b),t.z,t.K)
throw A.k(A.aj("handleError callback must take either an Object (the error), or both an Object (the error) and a StackTrace.",null))},
Jh(a,b){var s
A.bc(a)
t.l.a(b)
s=$.U
s.bt(s,a,b)},
Jg(){},
DF(a,b){var s=$.U
if(s===B.q)return s.ff(s,a,t.M.a(b))
return s.ff(s,a,t.M.a(s.jv(b)))},
GM(a,b){var s=$.U
if(s===B.q)return s.fe(s,a,t.my.a(b))
return s.fe(s,a,t.my.a(s.h4(b,t.hU)))},
Jq(a,b){A.Js(new A.Ay(a,b))},
Cs(a,b){if(B.q!==a)b=a.h3(b,t.H)
A.ED(b)},
o3:function o3(a){this.a=a},
o2:function o2(a,b,c){this.a=a
this.b=b
this.c=c},
o4:function o4(a){this.a=a},
o5:function o5(a){this.a=a},
hk:function hk(a){this.a=a
this.b=null
this.c=0},
zE:function zE(a,b){this.a=a
this.b=b},
zD:function zD(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
fK:function fK(a,b){this.a=a
this.b=!1
this.$ti=b},
zW:function zW(a){this.a=a},
zX:function zX(a){this.a=a},
AE:function AE(a){this.a=a},
dL:function dL(a,b){var _=this
_.a=a
_.e=_.d=_.c=_.b=null
_.$ti=b},
cd:function cd(a,b){this.a=a
this.$ti=b},
b4:function b4(a,b){this.a=a
this.b=b},
m9:function m9(a,b){this.a=a
this.b=b},
eo:function eo(){},
aG:function aG(a,b){this.a=a
this.$ti=b},
bW:function bW(a,b,c,d,e){var _=this
_.a=null
_.b=a
_.c=b
_.d=c
_.e=d
_.$ti=e},
V:function V(a,b){var _=this
_.a=0
_.b=a
_.c=null
_.$ti=b},
xh:function xh(a,b){this.a=a
this.b=b},
xm:function xm(a,b){this.a=a
this.b=b},
xl:function xl(a,b){this.a=a
this.b=b},
xj:function xj(a,b){this.a=a
this.b=b},
xi:function xi(a,b){this.a=a
this.b=b},
xp:function xp(a,b,c){this.a=a
this.b=b
this.c=c},
xq:function xq(a,b){this.a=a
this.b=b},
xr:function xr(a){this.a=a},
xo:function xo(a,b){this.a=a
this.b=b},
xn:function xn(a,b){this.a=a
this.b=b},
ja:function ja(a){this.a=a
this.b=null},
aP:function aP(){},
nc:function nc(a,b){this.a=a
this.b=b},
nd:function nd(a,b){this.a=a
this.b=b},
dv:function dv(){},
eD:function eD(){},
ze:function ze(a){this.a=a},
zd:function zd(a){this.a=a},
fL:function fL(){},
d_:function d_(a,b,c,d,e){var _=this
_.a=null
_.b=0
_.c=null
_.d=a
_.e=b
_.f=c
_.r=d
_.$ti=e},
ep:function ep(a,b){this.a=a
this.$ti=b},
eq:function eq(a,b,c,d,e,f,g){var _=this
_.w=a
_.a=b
_.b=c
_.c=d
_.d=e
_.e=f
_.r=_.f=null
_.$ti=g},
fM:function fM(){},
oh:function oh(a,b,c){this.a=a
this.b=b
this.c=c},
og:function og(a){this.a=a},
hi:function hi(){},
cK:function cK(){},
dD:function dD(a,b){this.b=a
this.a=null
this.$ti=b},
jl:function jl(a,b){this.b=a
this.c=b
this.a=null},
jk:function jk(){},
bY:function bY(a){var _=this
_.a=0
_.c=_.b=null
_.$ti=a},
yX:function yX(a,b){this.a=a
this.b=b},
et:function et(a,b){var _=this
_.a=1
_.b=a
_.c=null
_.$ti=b},
jK:function jK(a){this.$ti=a},
fR:function fR(a){this.$ti=a},
h4:function h4(a,b){this.b=a
this.$ti=b},
yW:function yW(a,b){this.a=a
this.b=b},
h5:function h5(a,b,c,d,e){var _=this
_.a=null
_.b=0
_.c=null
_.d=a
_.e=b
_.f=c
_.r=d
_.$ti=e},
nX:function nX(){},
nZ:function nZ(a,b,c){this.a=a
this.b=b
this.c=c},
o0:function o0(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
nY:function nY(a,b){this.a=a
this.b=b},
o_:function o_(a,b,c){this.a=a
this.b=b
this.c=c},
Ay:function Ay(a,b){this.a=a
this.b=b},
Cb(a,b){var s=a[b]
return s===a?null:s},
Cd(a,b,c){if(c==null)a[b]=a
else a[b]=c},
Cc(){var s=Object.create(null)
A.Cd(s,"<non-identifier-key>",s)
delete s["<non-identifier-key>"]
return s},
e8(a,b,c,d){if(b==null){if(a==null)return new A.bh(c.i("@<0>").F(d).i("bh<1,2>"))
b=A.JO()}else{if(A.JV()===b&&A.JU()===a)return new A.fd(c.i("@<0>").F(d).i("fd<1,2>"))
if(a==null)a=A.JN()}return A.HU(a,b,null,c,d)},
f(a,b,c){return b.i("@<0>").F(c).i("il<1,2>").a(A.ER(a,new A.bh(b.i("@<0>").F(c).i("bh<1,2>"))))},
u(a,b){return new A.bh(a.i("@<0>").F(b).i("bh<1,2>"))},
HU(a,b,c,d,e){return new A.h1(a,b,new A.yA(d),d.i("@<0>").F(e).i("h1<1,2>"))},
i7(a){return new A.dH(a.i("dH<0>"))},
Ce(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
Gl(a){return new A.bX(a.i("bX<0>"))},
c2(a){return new A.bX(a.i("bX<0>"))},
Gm(a,b){return b.i("Dm<0>").a(A.K3(a,new A.bX(b.i("bX<0>"))))},
Cg(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
HV(a,b,c){var s=new A.dJ(a,b,c.i("dJ<0>"))
s.c=a.e
return s},
IG(a,b){return J.i(a,b)},
IH(a){return J.b3(a)},
a_(a,b){var s=J.a1(a)
if(s.m())return s.gp()
return null},
BX(a,b){var s,r
if(t.V.b(a)){if(a.length===0)return null
return B.b.ga7(a)}s=J.a1(a)
if(!s.m())return null
do r=s.gp()
while(s.m())
return r},
f8(a,b,c){var s
A.aE(b,"index")
s=J.ad(a)
if(b>=s.gl(a))return null
return s.a0(a,b)},
Gk(a,b,c){var s=A.e8(null,null,b,c)
a.a.af(0,a.$ti.i("~(1,2)").a(new A.mM(s,b,c)))
return s},
aY(a,b,c){var s=A.e8(null,null,b,c)
s.v(0,a)
return s},
C1(a,b){var s=A.Gl(b)
s.v(0,a)
return s},
Gn(a,b){var s=t.ja
return J.CW(s.a(a),s.a(b))},
mO(a){var s,r
if(A.CE(a))return"{...}"
s=new A.aw("")
try{r={}
B.b.t($.bz,a)
s.a+="{"
r.a=!0
a.af(0,new A.mP(r,s))
s.a+="}"}finally{if(0>=$.bz.length)return A.e($.bz,-1)
$.bz.pop()}r=s.a
return r.charCodeAt(0)==0?r:r},
fW:function fW(){},
fZ:function fZ(a){var _=this
_.a=0
_.e=_.d=_.c=_.b=null
_.$ti=a},
fX:function fX(a,b){this.a=a
this.$ti=b},
fY:function fY(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
h1:function h1(a,b,c,d){var _=this
_.w=a
_.x=b
_.y=c
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=d},
yA:function yA(a){this.a=a},
dH:function dH(a){var _=this
_.a=0
_.e=_.d=_.c=_.b=null
_.$ti=a},
cL:function cL(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
bX:function bX(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
jF:function jF(a){this.a=a
this.c=this.b=null},
dJ:function dJ(a,b,c){var _=this
_.a=a
_.b=b
_.d=_.c=null
_.$ti=c},
mM:function mM(a,b,c){this.a=a
this.b=b
this.c=c},
I:function I(){},
Y:function Y(){},
mN:function mN(a){this.a=a},
mP:function mP(a,b){this.a=a
this.b=b},
jQ:function jQ(){},
fi:function fi(){},
dA:function dA(a,b){this.a=a
this.$ti=b},
cz:function cz(){},
hf:function hf(){},
hr:function hr(){},
Jk(a,b){var s,r,q,p=null
try{p=JSON.parse(a)}catch(r){s=A.ae(r)
q=A.aD(String(s),null,null)
throw A.k(q)}q=A.zZ(p)
return q},
zZ(a){var s
if(a==null)return null
if(typeof a!="object")return a
if(!Array.isArray(a))return new A.jC(a,Object.create(null))
for(s=0;s<a.length;++s)a[s]=A.zZ(a[s])
return a},
Is(a,b,c){var s,r,q,p,o=c-b
if(o<=4096)s=$.Fs()
else s=new Uint8Array(o)
for(r=J.ad(a),q=0;q<o;++q){p=r.h(a,b+q)
if((p&255)!==p)p=255
s[q]=p}return s},
Ir(a,b,c,d){var s=a?$.Fr():$.Fq()
if(s==null)return null
if(0===c&&d===b.length)return A.El(s,b)
return A.El(s,b.subarray(c,d))},
El(a,b){var s,r
try{s=a.decode(b)
return s}catch(r){}return null},
D2(a,b,c,d,e,f){if(B.e.an(f,4)!==0)throw A.k(A.aD("Invalid base64 padding, padded length must be multiple of four, is "+f,a,c))
if(d+e!==f)throw A.k(A.aD("Invalid base64 padding, '=' not at the end",a,b))
if(e>2)throw A.k(A.aD("Invalid base64 padding, more than two '=' characters",a,b))},
Dc(a){return B.bX.h(0,a.toLowerCase())},
Dk(a,b,c){return new A.fe(a,b)},
II(a){return a.kZ()},
HS(a,b){return new A.yp(a,[],A.JS())},
HT(a,b,c){var s,r=new A.aw(""),q=A.HS(r,b)
q.dG(a)
s=r.a
return s.charCodeAt(0)==0?s:s},
It(a){switch(a){case 65:return"Missing extension byte"
case 67:return"Unexpected extension byte"
case 69:return"Invalid UTF-8 byte"
case 71:return"Overlong encoding"
case 73:return"Out of unicode range"
case 75:return"Encoded surrogate"
case 77:return"Unfinished UTF-8 octet sequence"
default:return""}},
jC:function jC(a,b){this.a=a
this.b=b
this.c=null},
jD:function jD(a){this.a=a},
zL:function zL(){},
zK:function zK(){},
hK:function hK(){},
zG:function zG(){},
kp:function kp(a){this.a=a},
zF:function zF(){},
ko:function ko(a,b){this.a=a
this.b=b},
hO:function hO(){},
lD:function lD(){},
lJ:function lJ(){},
jc:function jc(a,b){this.a=a
this.b=b
this.c=0},
ck:function ck(){},
hY:function hY(){},
cS:function cS(){},
fe:function fe(a,b){this.a=a
this.b=b},
ii:function ii(a,b){this.a=a
this.b=b},
ih:function ih(){},
mI:function mI(a){this.b=a},
mH:function mH(a){this.a=a},
yq:function yq(){},
yr:function yr(a,b){this.a=a
this.b=b},
yp:function yp(a,b,c){this.c=a
this.a=b
this.b=c},
ik:function ik(){},
mK:function mK(a){this.a=a},
mJ:function mJ(a,b){this.a=a
this.b=b},
j6:function j6(){},
nr:function nr(){},
zM:function zM(a){this.b=0
this.c=a},
nq:function nq(a){this.a=a},
zJ:function zJ(a){this.a=a
this.b=16
this.c=0},
Kc(a){return A.d6(a)},
hA(a){var s=A.ft(a,null)
if(s!=null)return s
throw A.k(A.aD(a,null,null))},
JZ(a){var s=A.ed(a)
if(s!=null)return s
throw A.k(A.aD("Invalid double",a,null))},
Ga(a,b){a=A.aA(a,new Error())
if(a==null)a=A.bc(a)
a.stack=b.n(0)
throw a},
ba(a,b,c,d){var s,r=c?J.mE(a,d):J.mD(a,d)
if(a!==0&&b!=null)for(s=0;s<r.length;++s)r[s]=b
return r},
Go(a,b,c){var s,r=A.c([],c.i("N<0>"))
for(s=J.a1(a);s.m();)B.b.t(r,c.a(s.gp()))
r.$flags=1
return r},
S(a,b){var s,r
if(Array.isArray(a))return A.c(a.slice(0),b.i("N<0>"))
s=A.c([],b.i("N<0>"))
for(r=J.a1(a);r.m();)B.b.t(s,r.gp())
return s},
Dn(a,b){var s=A.Go(a,!1,b)
s.$flags=3
return s},
fD(a,b,c){var s,r
A.aE(b,"start")
s=c!=null
if(s){r=c-b
if(r<0)throw A.k(A.ao(c,b,null,"end",null))
if(r===0)return""}if(t.hD.b(a))return A.GJ(a,b,c)
if(s)a=A.ap(a,0,A.aL(c,"count",t.S),A.aJ(a).i("I.E"))
if(b>0)a=J.eT(a,b)
s=A.S(a,t.S)
return A.Gy(s)},
GJ(a,b,c){var s=a.length
if(b>=s)return""
return A.GA(a,b,c==null||c>s?s:c)},
q(a,b,c,d){return new A.c0(a,A.BZ(a,!1,b,d,c,""))},
Kb(a,b){return a==null?b==null:a===b},
ne(a,b,c){var s=J.a1(b)
if(!s.m())return a
if(c.length===0){do a+=A.b(s.gp())
while(s.m())}else{a+=A.b(s.gp())
while(s.m())a=a+c+A.b(s.gp())}return a},
no(){var s,r,q=A.Gs()
if(q==null)throw A.k(A.al("'Uri.base' is not supported"))
s=$.DL
if(s!=null&&q===$.DK)return s
r=A.j4(q)
$.DL=r
$.DK=q
return r},
Cp(a,b,c,d){var s,r,q,p,o,n="0123456789ABCDEF"
if(c===B.t){s=$.Fp()
s=s.b.test(b)}else s=!1
if(s)return b
r=c.df(b)
for(s=r.length,q=0,p="";q<s;++q){o=r[q]
if(o<128&&(u.v.charCodeAt(o)&a)!==0)p+=A.ak(o)
else p=d&&o===32?p+"+":p+"%"+n[o>>>4&15]+n[o&15]}return p.charCodeAt(0)==0?p:p},
GH(){return A.b2(new Error())},
G8(a,b){var s="microsecond"
if(b<0||b>999)throw A.k(A.ao(b,0,999,s,null))
if(a<-864e13||a>864e13)throw A.k(A.ao(a,-864e13,864e13,"millisecondsSinceEpoch",null))
if(a===864e13&&b!==0)throw A.k(A.hJ(b,s,"Time including microseconds is outside valid range"))
return a},
df(a,b){var s=A.Dx(a,b,1,0,0,0,0,0,!1)
return new A.aX(s==null?new A.hZ(a,b,1,0,0,0,0,0).$0():s,0,!1)},
G6(a,b,c){var s=A.Dx(a,b,c,0,0,0,0,0,!0)
return new A.aX(s==null?new A.hZ(a,b,c,0,0,0,0,0).$0():s,0,!0)},
G7(a){var s=Math.abs(a),r=a<0?"-":""
if(s>=1000)return""+a
if(s>=100)return r+"0"+s
if(s>=10)return r+"00"+s
return r+"000"+s},
Da(a){if(a>=100)return""+a
if(a>=10)return"0"+a
return"00"+a},
i_(a){if(a>=10)return""+a
return"0"+a},
Db(a){return new A.c_(1000*a)},
i4(a){if(typeof a=="number"||A.dO(a)||a==null)return J.bn(a)
if(typeof a=="string")return JSON.stringify(a)
return A.Dv(a)},
Dd(a,b){A.aL(a,"error",t.K)
A.aL(b,"stackTrace",t.l)
A.Ga(a,b)},
hM(a){return new A.hL(a)},
aj(a,b){return new A.bJ(!1,null,b,a)},
hJ(a,b,c){return new A.bJ(!0,a,b,c)},
cQ(a,b,c){return a},
aU(a){var s=null
return new A.ee(s,s,!1,s,s,a)},
n3(a,b){return new A.ee(null,null,!0,a,b,"Value not in range")},
ao(a,b,c,d,e){return new A.ee(b,c,!0,a,d,"Invalid value")},
Dy(a,b,c,d){if(a<b||a>c)throw A.k(A.ao(a,b,c,d,null))
return a},
cx(a,b,c){if(0>a||a>c)throw A.k(A.ao(a,0,c,"start",null))
if(b!=null){if(a>b||b>c)throw A.k(A.ao(b,a,c,"end",null))
return b}return c},
aE(a,b){if(a<0)throw A.k(A.ao(a,0,null,b,null))
return a},
mz(a,b,c,d){return new A.i9(b,!0,a,d,"Index out of range")},
al(a){return new A.fG(a)},
DI(a){return new A.j0(a)},
bk(a){return new A.cC(a)},
au(a){return new A.hX(a)},
aD(a,b,c){return new A.bg(a,b,c)},
Gg(a,b,c){var s,r
if(A.CE(a)){if(b==="("&&c===")")return"(...)"
return b+"..."+c}s=A.c([],t.s)
B.b.t($.bz,a)
try{A.Ja(a,s)}finally{if(0>=$.bz.length)return A.e($.bz,-1)
$.bz.pop()}r=A.ne(b,t.e7.a(s),", ")+c
return r.charCodeAt(0)==0?r:r},
BY(a,b,c){var s,r
if(A.CE(a))return b+"..."+c
s=new A.aw(b)
B.b.t($.bz,a)
try{r=s
r.a=A.ne(r.a,a,", ")}finally{if(0>=$.bz.length)return A.e($.bz,-1)
$.bz.pop()}s.a+=c
r=s.a
return r.charCodeAt(0)==0?r:r},
Ja(a,b){var s,r,q,p,o,n,m,l=a.gD(a),k=0,j=0
for(;;){if(!(k<80||j<3))break
if(!l.m())return
s=A.b(l.gp())
B.b.t(b,s)
k+=s.length+2;++j}if(!l.m()){if(j<=5)return
if(0>=b.length)return A.e(b,-1)
r=b.pop()
if(0>=b.length)return A.e(b,-1)
q=b.pop()}else{p=l.gp();++j
if(!l.m()){if(j<=4){B.b.t(b,A.b(p))
return}r=A.b(p)
if(0>=b.length)return A.e(b,-1)
q=b.pop()
k+=r.length+2}else{o=l.gp();++j
for(;l.m();p=o,o=n){n=l.gp();++j
if(j>100){for(;;){if(!(k>75&&j>3))break
if(0>=b.length)return A.e(b,-1)
k-=b.pop().length+2;--j}B.b.t(b,"...")
return}}q=A.b(p)
r=A.b(o)
k+=r.length+q.length+4}}if(j>b.length+2){k+=5
m="..."}else m=null
for(;;){if(!(k>80&&b.length>3))break
if(0>=b.length)return A.e(b,-1)
k-=b.pop().length+2
if(m==null){k+=5
m="..."}}if(m!=null)B.b.t(b,m)
B.b.t(b,q)
B.b.t(b,r)},
Do(a,b,c,d,e){return new A.db(a,b.i("@<0>").F(c).F(d).F(e).i("db<1,2,3,4>"))},
cu(a,b,c,d){var s
if(B.n===c){s=J.b3(a)
b=J.b3(b)
return A.nh(A.cE(A.cE($.k6(),s),b))}if(B.n===d){s=J.b3(a)
b=J.b3(b)
c=J.b3(c)
return A.nh(A.cE(A.cE(A.cE($.k6(),s),b),c))}s=J.b3(a)
b=J.b3(b)
c=J.b3(c)
d=J.b3(d)
d=A.nh(A.cE(A.cE(A.cE(A.cE($.k6(),s),b),c),d))
return d},
Dr(a){var s,r,q=$.k6()
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.p)(a),++r)q=A.cE(q,J.b3(a[r]))
return A.nh(q)},
j4(a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3=null,a4=a5.length
if(a4>=5){if(4>=a4)return A.e(a5,4)
s=((a5.charCodeAt(4)^58)*3|a5.charCodeAt(0)^100|a5.charCodeAt(1)^97|a5.charCodeAt(2)^116|a5.charCodeAt(3)^97)>>>0
if(s===0)return A.DJ(a4<a4?B.a.u(a5,0,a4):a5,5,a3).ghv()
else if(s===32)return A.DJ(B.a.u(a5,5,a4),0,a3).ghv()}r=A.ba(8,0,!1,t.S)
B.b.j(r,0,0)
B.b.j(r,1,-1)
B.b.j(r,2,-1)
B.b.j(r,7,-1)
B.b.j(r,3,0)
B.b.j(r,4,0)
B.b.j(r,5,a4)
B.b.j(r,6,a4)
if(A.EC(a5,0,a4,0,r)>=14)B.b.j(r,7,a4)
q=r[1]
if(q>=0)if(A.EC(a5,0,q,20,r)===20)r[7]=q
p=r[2]+1
o=r[3]
n=r[4]
m=r[5]
l=r[6]
if(l<m)m=l
if(n<p)n=m
else if(n<=q)n=q+1
if(o<p)o=n
k=r[7]<0
j=a3
if(k){k=!1
if(!(p>q+3)){i=o>0
if(!(i&&o+1===n)){if(!B.a.a_(a5,"\\",n))if(p>0)h=B.a.a_(a5,"\\",p-1)||B.a.a_(a5,"\\",p-2)
else h=!1
else h=!0
if(!h){if(!(m<a4&&m===n+2&&B.a.a_(a5,"..",n)))h=m>n+2&&B.a.a_(a5,"/..",m-3)
else h=!0
if(!h)if(q===4){if(B.a.a_(a5,"file",0)){if(p<=0){if(!B.a.a_(a5,"/",n)){g="file:///"
s=3}else{g="file://"
s=2}a5=g+B.a.u(a5,n,a4)
m+=s
l+=s
a4=a5.length
p=7
o=7
n=7}else if(n===m){++l
f=m+1
a5=B.a.bn(a5,n,m,"/");++a4
m=f}j="file"}else if(B.a.a_(a5,"http",0)){if(i&&o+3===n&&B.a.a_(a5,"80",o+1)){l-=3
e=n-3
m-=3
a5=B.a.bn(a5,o,n,"")
a4-=3
n=e}j="http"}}else if(q===5&&B.a.a_(a5,"https",0)){if(i&&o+4===n&&B.a.a_(a5,"443",o+1)){l-=4
e=n-4
m-=4
a5=B.a.bn(a5,o,n,"")
a4-=3
n=e}j="https"}k=!h}}}}if(k)return new A.bG(a4<a5.length?B.a.u(a5,0,a4):a5,q,p,o,n,m,l,j)
if(j==null)if(q>0)j=A.Cl(a5,0,q)
else{if(q===0)A.eF(a5,0,"Invalid empty scheme")
j=""}d=a3
if(p>0){c=q+3
b=c<p?A.Eh(a5,c,p-1):""
a=A.Ee(a5,p,o,!1)
i=o+1
if(i<n){a0=A.ft(B.a.u(a5,i,n),a3)
d=A.zI(a0==null?A.W(A.aD("Invalid port",a5,i)):a0,j)}}else{a=a3
b=""}a1=A.Ef(a5,n,m,a3,j,a!=null)
a2=m<l?A.Eg(a5,m+1,l,a3):a3
return A.ht(j,b,a,d,a1,a2,l<a4?A.Ed(a5,l+1,a4):a3)},
GS(a){return A.Cp(2,A.n(a),B.t,!1)},
GR(a){A.n(a)
return A.Co(a,0,a.length,B.t,!1)},
j3(a,b,c){throw A.k(A.aD("Illegal IPv4 address, "+a,b,c))},
GO(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j="invalid character"
for(s=a.length,r=b,q=r,p=0,o=0;;){if(q>=c)n=0
else{if(!(q>=0&&q<s))return A.e(a,q)
n=a.charCodeAt(q)}m=n^48
if(m<=9){if(o!==0||q===r){o=o*10+m
if(o<=255){++q
continue}A.j3("each part must be in the range 0..255",a,r)}A.j3("parts must not have leading zeros",a,r)}if(q===r){if(q===c)break
A.j3(j,a,q)}l=p+1
k=e+p
d.$flags&2&&A.aC(d)
if(!(k<16))return A.e(d,k)
d[k]=o
if(n===46){if(l<4){++q
p=l
r=q
o=0
continue}break}if(q===c){if(l===4)return
break}A.j3(j,a,q)
p=l}A.j3("IPv4 address should contain exactly 4 parts",a,q)},
GP(a,b,c){var s
if(b===c)throw A.k(A.aD("Empty IP address",a,b))
if(!(b>=0&&b<a.length))return A.e(a,b)
if(a.charCodeAt(b)===118){s=A.GQ(a,b,c)
if(s!=null)throw A.k(s)
return!1}A.DM(a,b,c)
return!0},
GQ(a,b,c){var s,r,q,p,o,n="Missing hex-digit in IPvFuture address",m=u.v;++b
for(s=a.length,r=b;;r=q){if(r<c){q=r+1
if(!(r>=0&&r<s))return A.e(a,r)
p=a.charCodeAt(r)
if((p^48)<=9)continue
o=p|32
if(o>=97&&o<=102)continue
if(p===46){if(q-1===b)return new A.bg(n,a,q)
r=q
break}return new A.bg("Unexpected character",a,q-1)}if(r-1===b)return new A.bg(n,a,r)
return new A.bg("Missing '.' in IPvFuture address",a,r)}if(r===c)return new A.bg("Missing address in IPvFuture address, host, cursor",null,null)
for(;;){if(!(r>=0&&r<s))return A.e(a,r)
p=a.charCodeAt(r)
if(!(p<128))return A.e(m,p)
if((m.charCodeAt(p)&16)!==0){++r
if(r<c)continue
return null}return new A.bg("Invalid IPvFuture address character",a,r)}},
DM(a2,a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0="an address must contain at most 8 parts",a1=new A.np(a2)
if(a4-a3<2)a1.$2("address is too short",null)
s=new Uint8Array(16)
r=a2.length
if(!(a3>=0&&a3<r))return A.e(a2,a3)
q=-1
p=0
if(a2.charCodeAt(a3)===58){o=a3+1
if(!(o<r))return A.e(a2,o)
if(a2.charCodeAt(o)===58){n=a3+2
m=n
q=0
p=1}else{a1.$2("invalid start colon",a3)
n=a3
m=n}}else{n=a3
m=n}for(l=0,k=!0;;){if(n>=a4)j=0
else{if(!(n<r))return A.e(a2,n)
j=a2.charCodeAt(n)}A:{i=j^48
if(i<=9)h=i
else{g=j|32
if(g>=97&&g<=102)h=g-87
else break A
k=!1}if(n<m+4){l=l*16+h;++n
continue}a1.$2("an IPv6 part can contain a maximum of 4 hex digits",m)}if(n>m){if(j===46){if(k){if(p<=6){A.GO(a2,m,a4,s,p*2)
p+=2
n=a4
break}a1.$2(a0,m)}break}o=p*2
f=B.e.cc(l,8)
if(!(o<16))return A.e(s,o)
s[o]=f;++o
if(!(o<16))return A.e(s,o)
s[o]=l&255;++p
if(j===58){if(p<8){++n
m=n
l=0
k=!0
continue}a1.$2(a0,n)}break}if(j===58){if(q<0){e=p+1;++n
q=p
p=e
m=n
continue}a1.$2("only one wildcard `::` is allowed",n)}if(q!==p-1)a1.$2("missing part",n)
break}if(n<a4)a1.$2("invalid character",n)
if(p<8){if(q<0)a1.$2("an address without a wildcard must contain exactly 8 parts",a4)
d=q+1
c=p-d
if(c>0){b=d*2
a=16-c*2
B.O.br(s,a,16,s,b)
B.O.jS(s,b,a,0)}}return s},
ht(a,b,c,d,e,f,g){return new A.hs(a,b,c,d,e,f,g)},
Ea(a){if(a==="http")return 80
if(a==="https")return 443
return 0},
eF(a,b,c){throw A.k(A.aD(c,a,b))},
Il(a,b){var s,r,q
for(s=a.length,r=0;r<s;++r){q=a[r]
if(B.a.q(q,"/")){s=A.al("Illegal path character "+q)
throw A.k(s)}}},
zI(a,b){if(a!=null&&a===A.Ea(b))return null
return a},
Ee(a,b,c,d){var s,r,q,p,o,n,m,l,k
if(a==null)return null
if(b===c)return""
s=a.length
if(!(b>=0&&b<s))return A.e(a,b)
if(a.charCodeAt(b)===91){r=c-1
if(!(r>=0&&r<s))return A.e(a,r)
if(a.charCodeAt(r)!==93)A.eF(a,b,"Missing end `]` to match `[` in host")
q=b+1
if(!(q<s))return A.e(a,q)
p=""
if(a.charCodeAt(q)!==118){o=A.Im(a,q,r)
if(o<r){n=o+1
p=A.Ek(a,B.a.a_(a,"25",n)?o+3:n,r,"%25")}}else o=r
m=A.GP(a,q,o)
l=B.a.u(a,q,o)
return"["+(m?l.toLowerCase():l)+p+"]"}for(k=b;k<c;++k){if(!(k<s))return A.e(a,k)
if(a.charCodeAt(k)===58){o=B.a.b3(a,"%",b)
o=o>=b&&o<c?o:c
if(o<c){n=o+1
p=A.Ek(a,B.a.a_(a,"25",n)?o+3:n,c,"%25")}else p=""
A.DM(a,b,o)
return"["+B.a.u(a,b,o)+p+"]"}}return A.Ip(a,b,c)},
Im(a,b,c){var s=B.a.b3(a,"%",b)
return s>=b&&s<c?s:c},
Ek(a,b,c,d){var s,r,q,p,o,n,m,l,k,j,i,h=d!==""?new A.aw(d):null
for(s=a.length,r=b,q=r,p=!0;r<c;){if(!(r>=0&&r<s))return A.e(a,r)
o=a.charCodeAt(r)
if(o===37){n=A.Cm(a,r,!0)
m=n==null
if(m&&p){r+=3
continue}if(h==null)h=new A.aw("")
l=h.a+=B.a.u(a,q,r)
if(m)n=B.a.u(a,r,r+3)
else if(n==="%")A.eF(a,r,"ZoneID should not contain % anymore")
h.a=l+n
r+=3
q=r
p=!0}else if(o<127&&(u.v.charCodeAt(o)&1)!==0){if(p&&65<=o&&90>=o){if(h==null)h=new A.aw("")
if(q<r){h.a+=B.a.u(a,q,r)
q=r}p=!1}++r}else{k=1
if((o&64512)===55296&&r+1<c){m=r+1
if(!(m<s))return A.e(a,m)
j=a.charCodeAt(m)
if((j&64512)===56320){o=65536+((o&1023)<<10)+(j&1023)
k=2}}i=B.a.u(a,q,r)
if(h==null){h=new A.aw("")
m=h}else m=h
m.a+=i
l=A.Ck(o)
m.a+=l
r+=k
q=r}}if(h==null)return B.a.u(a,b,c)
if(q<c){i=B.a.u(a,q,c)
h.a+=i}s=h.a
return s.charCodeAt(0)==0?s:s},
Ip(a,b,c){var s,r,q,p,o,n,m,l,k,j,i,h,g=u.v
for(s=a.length,r=b,q=r,p=null,o=!0;r<c;){if(!(r>=0&&r<s))return A.e(a,r)
n=a.charCodeAt(r)
if(n===37){m=A.Cm(a,r,!0)
l=m==null
if(l&&o){r+=3
continue}if(p==null)p=new A.aw("")
k=B.a.u(a,q,r)
if(!o)k=k.toLowerCase()
j=p.a+=k
i=3
if(l)m=B.a.u(a,r,r+3)
else if(m==="%"){m="%25"
i=1}p.a=j+m
r+=i
q=r
o=!0}else if(n<127&&(g.charCodeAt(n)&32)!==0){if(o&&65<=n&&90>=n){if(p==null)p=new A.aw("")
if(q<r){p.a+=B.a.u(a,q,r)
q=r}o=!1}++r}else if(n<=93&&(g.charCodeAt(n)&1024)!==0)A.eF(a,r,"Invalid character")
else{i=1
if((n&64512)===55296&&r+1<c){l=r+1
if(!(l<s))return A.e(a,l)
h=a.charCodeAt(l)
if((h&64512)===56320){n=65536+((n&1023)<<10)+(h&1023)
i=2}}k=B.a.u(a,q,r)
if(!o)k=k.toLowerCase()
if(p==null){p=new A.aw("")
l=p}else l=p
l.a+=k
j=A.Ck(n)
l.a+=j
r+=i
q=r}}if(p==null)return B.a.u(a,b,c)
if(q<c){k=B.a.u(a,q,c)
if(!o)k=k.toLowerCase()
p.a+=k}s=p.a
return s.charCodeAt(0)==0?s:s},
Cl(a,b,c){var s,r,q,p
if(b===c)return""
s=a.length
if(!(b<s))return A.e(a,b)
if(!A.Ec(a.charCodeAt(b)))A.eF(a,b,"Scheme not starting with alphabetic character")
for(r=b,q=!1;r<c;++r){if(!(r<s))return A.e(a,r)
p=a.charCodeAt(r)
if(!(p<128&&(u.v.charCodeAt(p)&8)!==0))A.eF(a,r,"Illegal scheme character")
if(65<=p&&p<=90)q=!0}a=B.a.u(a,b,c)
return A.Ik(q?a.toLowerCase():a)},
Ik(a){if(a==="http")return"http"
if(a==="file")return"file"
if(a==="https")return"https"
if(a==="package")return"package"
return a},
Eh(a,b,c){if(a==null)return""
return A.hu(a,b,c,16,!1,!1)},
Ef(a,b,c,d,e,f){var s,r=e==="file",q=r||f
if(a==null)return r?"/":""
else s=A.hu(a,b,c,128,!0,!0)
if(s.length===0){if(r)return"/"}else if(q&&!B.a.E(s,"/"))s="/"+s
return A.Io(s,e,f)},
Io(a,b,c){var s=b.length===0
if(s&&!c&&!B.a.E(a,"/")&&!B.a.E(a,"\\"))return A.Cn(a,!s||c)
return A.dM(a)},
Eg(a,b,c,d){if(a!=null)return A.hu(a,b,c,256,!0,!1)
return null},
Ed(a,b,c){if(a==null)return null
return A.hu(a,b,c,256,!0,!1)},
Cm(a,b,c){var s,r,q,p,o,n,m=u.v,l=b+2,k=a.length
if(l>=k)return"%"
s=b+1
if(!(s>=0&&s<k))return A.e(a,s)
r=a.charCodeAt(s)
if(!(l>=0))return A.e(a,l)
q=a.charCodeAt(l)
p=A.Bi(r)
o=A.Bi(q)
if(p<0||o<0)return"%"
n=p*16+o
if(n<127){if(!(n>=0))return A.e(m,n)
l=(m.charCodeAt(n)&1)!==0}else l=!1
if(l)return A.ak(c&&65<=n&&90>=n?(n|32)>>>0:n)
if(r>=97||q>=97)return B.a.u(a,b,b+3).toUpperCase()
return null},
Ck(a){var s,r,q,p,o,n,m,l,k="0123456789ABCDEF"
if(a<=127){s=new Uint8Array(3)
s[0]=37
r=a>>>4
if(!(r<16))return A.e(k,r)
s[1]=k.charCodeAt(r)
s[2]=k.charCodeAt(a&15)}else{if(a>2047)if(a>65535){q=240
p=4}else{q=224
p=3}else{q=192
p=2}r=3*p
s=new Uint8Array(r)
for(o=0;--p,p>=0;q=128){n=B.e.j5(a,6*p)&63|q
if(!(o<r))return A.e(s,o)
s[o]=37
m=o+1
l=n>>>4
if(!(l<16))return A.e(k,l)
if(!(m<r))return A.e(s,m)
s[m]=k.charCodeAt(l)
l=o+2
if(!(l<r))return A.e(s,l)
s[l]=k.charCodeAt(n&15)
o+=3}}return A.fD(s,0,null)},
hu(a,b,c,d,e,f){var s=A.Ej(a,b,c,d,e,f)
return s==null?B.a.u(a,b,c):s},
Ej(a,b,c,d,e,f){var s,r,q,p,o,n,m,l,k,j,i=null,h=u.v
for(s=!e,r=a.length,q=b,p=q,o=i;q<c;){if(!(q>=0&&q<r))return A.e(a,q)
n=a.charCodeAt(q)
if(n<127&&(h.charCodeAt(n)&d)!==0)++q
else{m=1
if(n===37){l=A.Cm(a,q,!1)
if(l==null){q+=3
continue}if("%"===l)l="%25"
else m=3}else if(n===92&&f)l="/"
else if(s&&n<=93&&(h.charCodeAt(n)&1024)!==0){A.eF(a,q,"Invalid character")
m=i
l=m}else{if((n&64512)===55296){k=q+1
if(k<c){if(!(k<r))return A.e(a,k)
j=a.charCodeAt(k)
if((j&64512)===56320){n=65536+((n&1023)<<10)+(j&1023)
m=2}}}l=A.Ck(n)}if(o==null){o=new A.aw("")
k=o}else k=o
k.a=(k.a+=B.a.u(a,p,q))+l
if(typeof m!=="number")return A.hz(m)
q+=m
p=q}}if(o==null)return i
if(p<c){s=B.a.u(a,p,c)
o.a+=s}s=o.a
return s.charCodeAt(0)==0?s:s},
Ei(a){if(B.a.E(a,"."))return!0
return B.a.aH(a,"/.")!==-1},
dM(a){var s,r,q,p,o,n,m
if(!A.Ei(a))return a
s=A.c([],t.s)
for(r=a.split("/"),q=r.length,p=!1,o=0;o<q;++o){n=r[o]
if(n===".."){m=s.length
if(m!==0){if(0>=m)return A.e(s,-1)
s.pop()
if(s.length===0)B.b.t(s,"")}p=!0}else{p="."===n
if(!p)B.b.t(s,n)}}if(p)B.b.t(s,"")
return B.b.B(s,"/")},
Cn(a,b){var s,r,q,p,o,n
if(!A.Ei(a))return!b?A.Eb(a):a
s=A.c([],t.s)
for(r=a.split("/"),q=r.length,p=!1,o=0;o<q;++o){n=r[o]
if(".."===n){if(s.length!==0&&B.b.ga7(s)!==".."){if(0>=s.length)return A.e(s,-1)
s.pop()}else B.b.t(s,"..")
p=!0}else{p="."===n
if(!p)B.b.t(s,n.length===0&&s.length===0?"./":n)}}if(s.length===0)return"./"
if(p)B.b.t(s,"")
if(!b){if(0>=s.length)return A.e(s,0)
B.b.j(s,0,A.Eb(s[0]))}return B.b.B(s,"/")},
Eb(a){var s,r,q,p=u.v,o=a.length
if(o>=2&&A.Ec(a.charCodeAt(0)))for(s=1;s<o;++s){r=a.charCodeAt(s)
if(r===58)return B.a.u(a,0,s)+"%3A"+B.a.O(a,s+1)
if(r<=127){if(!(r<128))return A.e(p,r)
q=(p.charCodeAt(r)&8)===0}else q=!0
if(q)break}return a},
Iq(a,b){if(a.k5("package")&&a.c==null)return A.EE(b,0,b.length)
return-1},
In(a,b){var s,r,q,p,o
for(s=a.length,r=0,q=0;q<2;++q){p=b+q
if(!(p<s))return A.e(a,p)
o=a.charCodeAt(p)
if(48<=o&&o<=57)r=r*16+o-48
else{o|=32
if(97<=o&&o<=102)r=r*16+o-87
else throw A.k(A.aj("Invalid URL encoding",null))}}return r},
Co(a,b,c,d,e){var s,r,q,p,o=a.length,n=b
for(;;){if(!(n<c)){s=!0
break}if(!(n<o))return A.e(a,n)
r=a.charCodeAt(n)
if(r<=127)q=r===37
else q=!0
if(q){s=!1
break}++n}if(s)if(B.t===d)return B.a.u(a,b,c)
else p=new A.bL(B.a.u(a,b,c))
else{p=A.c([],t._)
for(n=b;n<c;++n){if(!(n<o))return A.e(a,n)
r=a.charCodeAt(n)
if(r>127)throw A.k(A.aj("Illegal percent encoding in URI",null))
if(r===37){if(n+3>o)throw A.k(A.aj("Truncated URI",null))
B.b.t(p,A.In(a,n+1))
n+=2}else B.b.t(p,r)}}return d.ck(p)},
Ec(a){var s=a|32
return 97<=s&&s<=122},
DJ(a,b,c){var s,r,q,p,o,n,m,l,k="Invalid MIME type",j=A.c([b-1],t._)
for(s=a.length,r=b,q=-1,p=null;r<s;++r){p=a.charCodeAt(r)
if(p===44||p===59)break
if(p===47){if(q<0){q=r
continue}throw A.k(A.aD(k,a,r))}}if(q<0&&r>b)throw A.k(A.aD(k,a,r))
while(p!==44){B.b.t(j,r);++r
for(o=-1;r<s;++r){if(!(r>=0))return A.e(a,r)
p=a.charCodeAt(r)
if(p===61){if(o<0)o=r}else if(p===59||p===44)break}if(o>=0)B.b.t(j,o)
else{n=B.b.ga7(j)
if(p!==44||r!==n+7||!B.a.a_(a,"base64",n+1))throw A.k(A.aD("Expecting '='",a,r))
break}}B.b.t(j,r)
m=r+1
if((j.length&1)===1)a=B.aX.kf(a,m,s)
else{l=A.Ej(a,m,s,256,!0,!1)
if(l!=null)a=B.a.bn(a,m,s,l)}return new A.nn(a,j,c)},
EC(a,b,c,d,e){var s,r,q,p,o,n='\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe3\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x0e\x03\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xea\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\n\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xeb\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\xeb\xeb\xeb\x8b\xeb\xeb\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\xeb\x83\xeb\xeb\x8b\xeb\x8b\xeb\xcd\x8b\xeb\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x92\x83\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\xeb\x8b\xeb\x8b\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xebD\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x12D\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\xe5\xe5\xe5\x05\xe5D\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe8\x8a\xe5\xe5\x05\xe5\x05\xe5\xcd\x05\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x8a\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05f\x05\xe5\x05\xe5\xac\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\xe5\xe5\xe5\x05\xe5D\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\x8a\xe5\xe5\x05\xe5\x05\xe5\xcd\x05\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x8a\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05f\x05\xe5\x05\xe5\xac\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7D\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\xe7\xe7\xe7\xe7\xe7\xe7\xcd\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\xe7\x07\x07\x07\x07\x07\x07\x07\x07\x07\xe7\xe7\xe7\xe7\xe7\xac\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7D\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\xe7\xe7\xe7\xe7\xe7\xe7\xcd\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\x07\x07\x07\x07\x07\x07\x07\x07\x07\x07\xe7\xe7\xe7\xe7\xe7\xac\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\x05\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x10\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x12\n\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\v\n\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xec\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\xec\xec\xec\f\xec\xec\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\xec\xec\xec\xec\f\xec\f\xec\xcd\f\xec\f\f\f\f\f\f\f\f\f\xec\f\f\f\f\f\f\f\f\f\f\xec\f\xec\f\xec\f\xed\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\xed\xed\xed\r\xed\xed\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\xed\xed\xed\xed\r\xed\r\xed\xed\r\xed\r\r\r\r\r\r\r\r\r\xed\r\r\r\r\r\r\r\r\r\r\xed\r\xed\r\xed\r\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xea\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x0f\xea\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe9\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\t\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x11\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xe9\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\v\t\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x13\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\v\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xf5\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\x15\xf5\x15\x15\xf5\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\xf5\xf5\xf5\xf5\xf5\xf5'
for(s=a.length,r=b;r<c;++r){if(!(r<s))return A.e(a,r)
q=a.charCodeAt(r)^96
if(q>95)q=31
p=d*96+q
if(!(p<2112))return A.e(n,p)
o=n.charCodeAt(p)
d=o&31
B.b.j(e,o>>>5,r)}return d},
E2(a){if(a.b===7&&B.a.E(a.a,"package")&&a.c<=0)return A.EE(a.a,a.e,a.f)
return-1},
EE(a,b,c){var s,r,q,p
for(s=a.length,r=b,q=0;r<c;++r){if(!(r>=0&&r<s))return A.e(a,r)
p=a.charCodeAt(r)
if(p===47)return q!==0?r:-1
if(p===37||p===58)return-1
q|=p^46}return-1},
IE(a,b,c){var s,r,q,p,o,n,m,l
for(s=a.length,r=b.length,q=0,p=0;p<s;++p){o=c+p
if(!(o<r))return A.e(b,o)
n=b.charCodeAt(o)
m=a.charCodeAt(p)^n
if(m!==0){if(m===32){l=n|m
if(97<=l&&l<=122){q=32
continue}}return-1}}return q},
hZ:function hZ(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
aX:function aX(a,b,c){this.a=a
this.b=b
this.c=c},
c_:function c_(a){this.a=a},
va:function va(){},
am:function am(){},
hL:function hL(a){this.a=a},
cF:function cF(){},
bJ:function bJ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ee:function ee(a,b,c,d,e,f){var _=this
_.e=a
_.f=b
_.a=c
_.b=d
_.c=e
_.d=f},
i9:function i9(a,b,c,d,e){var _=this
_.f=a
_.a=b
_.b=c
_.c=d
_.d=e},
fG:function fG(a){this.a=a},
j0:function j0(a){this.a=a},
cC:function cC(a){this.a=a},
hX:function hX(a){this.a=a},
iy:function iy(){},
fB:function fB(){},
jt:function jt(a){this.a=a},
bg:function bg(a,b,c){this.a=a
this.b=b
this.c=c},
o:function o(){},
T:function T(a,b,c){this.a=a
this.b=b
this.$ti=c},
an:function an(){},
D:function D(){},
jN:function jN(){},
nb:function nb(){this.b=this.a=0},
aw:function aw(a){this.a=a},
np:function np(a){this.a=a},
hs:function hs(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.y=_.x=_.w=$},
nn:function nn(a,b,c){this.a=a
this.b=b
this.c=c},
bG:function bG(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=null},
jg:function jg(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.y=_.x=_.w=$},
iw:function iw(a){this.a=a},
bd(a){var s
if(typeof a=="function")throw A.k(A.aj("Attempting to rewrap a JS function.",null))
s=function(b,c){return function(d){return b(c,d,arguments.length)}}(A.IB,a)
s[$.k4()]=a
return s},
IA(a){return t.c.a(a).$0()},
IB(a,b,c){t.c.a(a)
if(A.J(c)>=1)return a.$1(b)
return a.$0()},
IC(a,b,c,d,e){t.c.a(a)
A.J(e)
if(e>=3)return a.$3(b,c,d)
if(e===2)return a.$2(b,c)
if(e===1)return a.$1(b)
return a.$0()},
Ex(a){return a==null||A.dO(a)||typeof a=="number"||typeof a=="string"||t.jx.b(a)||t.ev.b(a)||t.nn.b(a)||t.m6.b(a)||t.hM.b(a)||t.jK.b(a)||t.mC.b(a)||t.pk.b(a)||t.kI.b(a)||t.lo.b(a)||t.fW.b(a)},
Bn(a){if(A.Ex(a))return a
return new A.Bo(new A.fZ(t.mp)).$1(a)},
eM(a,b,c){return c.a(a[b])},
ID(a,b,c,d){return d.a(a[b](c))},
d7(a,b){var s=new A.V($.U,b.i("V<0>")),r=new A.aG(s,b.i("aG<0>"))
a.then(A.dP(new A.Br(r,b),1),A.dP(new A.Bs(r),1))
return s},
Bo:function Bo(a){this.a=a},
Br:function Br(a,b){this.a=a
this.b=b},
Bs:function Bs(a){this.a=a},
X:function X(){},
lM:function lM(a){this.a=a},
lN:function lN(a){this.a=a},
lO:function lO(a,b){this.a=a
this.b=b},
lP:function lP(a){this.a=a},
iG:function iG(a,b){this.a=a
this.b=b},
hP:function hP(){},
eU:function eU(){},
lE:function lE(){},
lF:function lF(){},
lG:function lG(){},
EG(a,b){var s
if(t.m.b(a)&&"AbortError"===A.n(a.name))return new A.iG("Request aborted by `abortTrigger`",b)
if(!(a instanceof A.dd)){s=J.bn(a)
a=new A.dd(B.a.E(s,"TypeError: ")?B.a.O(s,11):s,b)}return a},
EA(a,b,c){A.Dd(A.EG(a,c),b)},
Iy(a,b,c){return new A.h4(new A.zY(a,b,c),t.e6)},
eH(a,b,c,d){return A.Jn(a,b,c,d)},
Jn(a1,a2,a3,a4){var s=0,r=A.z(t.H),q,p=2,o=[],n=[],m,l,k,j,i,h,g,f,e,d,c,b,a,a0
var $async$eH=A.A(function(a5,a6){if(a5===1){o.push(a6)
s=p}for(;;)switch(s){case 0:p=3
i={}
h=A.L(a2.body)
m=h==null?null:A.l(h.getReader())
s=m==null?6:7
break
case 6:s=8
return A.j(a3.d9(),$async$eH)
case 8:n=[1]
s=4
break
case 7:i.a=null
i.b=i.c=!1
a3.skn(new A.Ar(i))
a3.skh(new A.As(i,a4,m,a1))
h=t.hD,g=a3.$ti.c,f=t.m,e=t.cU,d=t.ou
case 9:l=null
p=12
s=15
return A.j(A.d7(A.l(m.read()),f),$async$eH)
case 15:l=a6
p=3
s=14
break
case 12:p=11
a0=o.pop()
k=A.ae(a0)
j=A.b2(a0)
s=!i.c?16:17
break
case 16:i.b=!0
h=A.EG(k,a1)
g=t.fw.a(j)
f=a3.b
if(f>=4)A.W(a3.cV())
if((f&1)!==0){f=a3.gcd()
f.il(h,g==null?B.Q:g)}s=18
return A.j(a3.d9(),$async$eH)
case 18:case 17:s=10
break
s=14
break
case 11:s=3
break
case 14:if(A.ac(l.done)){a3.jE()
s=10
break}else{b=l.value
b.toString
b=g.a(h.a(b))
a=a3.b
if(a>=4)A.W(a3.cV())
if((a&1)!==0)a3.gcd().io(b)}b=a3.b
s=((b&1)!==0?(a3.gcd().e&4)!==0:(b&2)===0)?19:20
break
case 19:b=i.a
s=21
return A.j((b==null?i.a=new A.aG(new A.V($.U,e),d):b).a,$async$eH)
case 21:case 20:if((a3.b&1)===0){s=10
break}s=9
break
case 10:n.push(5)
s=4
break
case 3:n=[2]
case 4:p=2
if(a4!=null)a4.$0()
s=n.pop()
break
case 5:case 1:return A.x(q,r)
case 2:return A.w(o.at(-1),r)}})
return A.y($async$eH,r)},
n4:function n4(a,b){this.a=a
this.b=b},
hQ:function hQ(a){this.c=a},
lH:function lH(a){this.a=a},
zY:function zY(a,b,c){this.a=a
this.b=b
this.c=c},
Ar:function Ar(a){this.a=a},
As:function As(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
dW:function dW(a){this.a=a},
lL:function lL(a){this.a=a},
FZ(a,b){return new A.dd(a,b)},
dd:function dd(a,b){this.a=a
this.b=b},
GC(a,b){var s=new Uint8Array(0),r=$.Fa()
if(!r.b.test(a))A.W(A.hJ(a,"method","Not a valid method"))
r=t.N
return new A.iF(B.t,s,a,b,A.e8(new A.lE(),new A.lF(),r,r))},
iF:function iF(a,b,c,d,e){var _=this
_.x=a
_.y=b
_.a=c
_.b=d
_.r=e
_.w=!1},
n5(a){var s=0,r=A.z(t.cD),q,p,o,n,m,l,k,j
var $async$n5=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:s=3
return A.j(a.w.ht(),$async$n5)
case 3:p=c
o=a.b
n=a.a
m=a.e
l=a.c
k=A.CM(p)
j=p.length
k=new A.iH(k,n,o,l,j,m,!1,!0)
k.f_(o,j,m,!1,!0,l,n)
q=k
s=1
break
case 1:return A.x(q,r)}})
return A.y($async$n5,r)},
IF(a){var s=a.h(0,"content-type")
if(s!=null)return A.Dp(s)
return A.mQ("application","octet-stream",null)},
iH:function iH(a,b,c,d,e,f,g,h){var _=this
_.w=a
_.a=b
_.b=c
_.c=d
_.d=e
_.e=f
_.f=g
_.r=h},
fC:function fC(){},
iU:function iU(a,b,c,d,e,f,g,h){var _=this
_.w=a
_.a=b
_.b=c
_.c=d
_.d=e
_.e=f
_.f=g
_.r=h},
FY(a){return A.n(a).toLowerCase()},
eX:function eX(a,b,c){this.a=a
this.c=b
this.$ti=c},
Dp(a){return A.KF("media type",a,new A.mR(a),t.br)},
mQ(a,b,c){var s=t.N
if(c==null)s=A.u(s,s)
else{s=new A.eX(A.JH(),A.u(s,t.gc),t.kj)
s.v(0,c)}return new A.e9(a.toLowerCase(),b.toLowerCase(),new A.dA(s,t.ph))},
e9:function e9(a,b,c){this.a=a
this.b=b
this.c=c},
mR:function mR(a){this.a=a},
mT:function mT(a){this.a=a},
mS:function mS(){},
K2(a){var s
a.ha($.Fy(),"quoted string")
s=a.geD().h(0,0)
return A.CK(B.a.u(s,1,s.length-1),$.Fx(),t.jt.a(t.po.a(new A.B4())),null)},
B4:function B4(){},
f_:function f_(a,b,c,d){var _=this
_.c=$
_.d=a
_.a$=b
_.b$=c
_.c$=d},
jd:function jd(){},
Gb(a,b,c){var s=new A.i5(b,c)
s.ib(a,b,c)
return s},
lC(a,b,c){if(c==null){if(!A.ac(a.hasAttribute(b)))return
a.removeAttribute(b)}else{if(A.a3(a.getAttribute(b))===c)return
a.setAttribute(b,c)}},
bB:function bB(){},
i1:function i1(a,b,c){var _=this
_.d=$
_.e=null
_.d$=a
_.w$=b
_.x$=c
_.c=_.b=_.a=null},
lY:function lY(a){this.a=a},
lZ:function lZ(){},
m_:function m_(a,b,c){this.a=a
this.b=b
this.c=c},
i3:function i3(){var _=this
_.d=$
_.c=_.b=_.a=null},
m0:function m0(){},
bN:function bN(a,b,c,d){var _=this
_.d=a
_.e=!1
_.d$=b
_.w$=c
_.x$=d
_.c=_.b=_.a=null},
iI:function iI(a,b,c,d){var _=this
_.d=a
_.d$=b
_.w$=c
_.x$=d
_.c=_.b=_.a=null},
cs:function cs(){},
co:function co(){},
i5:function i5(a,b){this.a=a
this.b=b
this.c=null},
m6:function m6(a){this.a=a},
jm:function jm(){},
jn:function jn(){},
jo:function jo(){},
jp:function jp(){},
jI:function jI(){},
jJ:function jJ(){},
Ji(a){var s,r,q=a.CW
if(q==null)s=null
else{q=q.e$
q.toString
s=q}while(s instanceof A.bB){r=s.gaD()
q=r instanceof $.BK()
if(q)return r
s=s.a}return null},
Jj(a,b){var s,r
if(b!=null){s=A.l(A.l(v.G.document).createRange())
s.selectNodeContents(b)
return A.iv(A.l(A.l(s.createContextualFragment(a)).childNodes))}r=A.l(A.l(v.G.document).createElement("template"))
r.innerHTML=a
return A.iv(A.l(A.l(r.content).childNodes))},
iE:function iE(a,b){this.c=a
this.a=b},
hb:function hb(a,b){this.b=a
this.a=b},
jH:function jH(a,b,c,d,e,f){var _=this
_.e$=a
_.f$=b
_.r$=c
_.c=_.b=_.a=null
_.d=d
_.e=null
_.f=e
_.w=_.r=null
_.x=f
_.Q=_.z=_.y=null
_.as=!1
_.at=!0
_.ax=!1
_.CW=null
_.cx=!1},
jq:function jq(a){var _=this
_.d=a
_.c=_.b=_.a=null},
ok:function ok(){},
je:function je(a){this.a=a},
jS:function jS(){},
o1:function o1(){},
Dq(a){if(a==1/0||a==-1/0)return B.e.n(a).toLowerCase()
return B.e.aX(a)===a?B.e.n(B.e.aj(a)):B.e.n(a)},
hm:function hm(){},
v9:function v9(a,b){this.a=a
this.b=b},
zc:function zc(a,b){this.a=a
this.b=b},
IM(a,b){var s=t.N
return a.kb(0,new A.A4(b),s,s)},
iW:function iW(){},
iX:function iX(){},
jO:function jO(){},
A4:function A4(a){this.a=a},
jP:function jP(){},
hI:function hI(){},
j9:function j9(){},
fy:function fy(a,b){this.a=a
this.b=b},
iK:function iK(){},
n7:function n7(a,b){this.a=a
this.b=b},
I7(a){var s=A.i7(t.R),r=($.b8+1)%16777215
$.b8=r
return new A.he(null,!1,!1,s,r,a,B.J)},
lU(a,b){if(A.bI(a)!==A.bI(b)||!J.i(a.a,b.a))return!1
if(a instanceof A.dg&&a.b!==t.x.a(b).b)return!1
return!0},
G9(a,b){var s,r=t.R
r.a(a)
r.a(b)
r=a.e
r.toString
s=b.e
s.toString
if(r<s)return-1
else if(s<r)return 1
else{r=b.at
if(r&&!a.at)return-1
else if(a.at&&!r)return 1}return 0},
HN(a){a.cj()
a.bp(A.CB())},
hR:function hR(a,b){var _=this
_.a=a
_.c=_.b=!1
_.d=b
_.e=null},
lI:function lI(a,b){this.a=a
this.b=b},
eV:function eV(){},
dg:function dg(a,b,c,d,e,f,g){var _=this
_.b=a
_.d=b
_.e=c
_.f=d
_.r=e
_.w=f
_.a=g},
i0:function i0(a,b,c,d,e,f,g){var _=this
_.ry=_.cq=null
_.e$=a
_.f$=b
_.r$=c
_.cy=null
_.db=d
_.c=_.b=_.a=null
_.d=e
_.e=null
_.f=f
_.w=_.r=null
_.x=g
_.Q=_.z=_.y=null
_.as=!1
_.at=!0
_.ax=!1
_.CW=null
_.cx=!1},
i2:function i2(){},
ek:function ek(a,b){this.b=a
this.a=b},
j_:function j_(a,b,c,d,e,f){var _=this
_.e$=a
_.f$=b
_.r$=c
_.c=_.b=_.a=null
_.d=d
_.e=null
_.f=e
_.w=_.r=null
_.x=f
_.Q=_.z=_.y=null
_.as=!1
_.at=!0
_.ax=!1
_.CW=null
_.cx=!1},
dm:function dm(a,b){this.b=a
this.a=b},
jw:function jw(a,b,c,d,e,f,g){var _=this
_.e$=a
_.f$=b
_.r$=c
_.cy=null
_.db=d
_.c=_.b=_.a=null
_.d=e
_.e=null
_.f=f
_.w=_.r=null
_.x=g
_.Q=_.z=_.y=null
_.as=!1
_.at=!0
_.ax=!1
_.CW=null
_.cx=!1},
hW:function hW(){},
hd:function hd(a,b,c){this.b=a
this.c=b
this.a=c},
he:function he(a,b,c,d,e,f,g){var _=this
_.e$=a
_.f$=b
_.r$=c
_.cy=null
_.db=d
_.c=_.b=_.a=null
_.d=e
_.e=null
_.f=f
_.w=_.r=null
_.x=g
_.Q=_.z=_.y=null
_.as=!1
_.at=!0
_.ax=!1
_.CW=null
_.cx=!1},
ab:function ab(){},
eu:function eu(a,b){this.a=a
this.b=b},
P:function P(){},
m2:function m2(a){this.a=a},
m3:function m3(){},
m4:function m4(a){this.a=a},
m5:function m5(a,b){this.a=a
this.b=b},
m1:function m1(){},
cR:function cR(a,b){this.a=null
this.b=a
this.c=b},
jB:function jB(a){this.a=a},
y2:function y2(a){this.a=a},
e4:function e4(){},
im:function im(){},
bv:function bv(a,b){this.a=a
this.$ti=b},
ff:function ff(){},
fl:function fl(){},
ea:function ea(){},
e7:function e7(){},
bu:function bu(){},
cD:function cD(){},
bb:function bb(){},
iR:function iR(a,b,c,d){var _=this
_.ry=a
_.to=null
_.x1=!1
_.c=_.b=_.a=_.cy=null
_.d=b
_.e=null
_.f=c
_.w=_.r=null
_.x=d
_.Q=_.z=_.y=null
_.as=!1
_.at=!0
_.ax=!1
_.CW=null
_.cx=!1},
ei:function ei(){},
iS:function iS(a,b,c){var _=this
_.c=_.b=_.a=_.cy=_.ry=null
_.d=a
_.e=null
_.f=b
_.w=_.r=null
_.x=c
_.Q=_.z=_.y=null
_.as=!1
_.at=!0
_.ax=!1
_.CW=null
_.cx=!1},
Ey(a){return a},
EH(a,b){var s,r,q,p,o,n,m,l
for(s=b.length,r=1;r<s;++r){if(b[r]==null||b[r-1]!=null)continue
for(;s>=1;s=q){q=s-1
if(b[q]!=null)break}p=new A.aw("")
o=a+"("
p.a=o
n=A.F(b)
m=n.i("dw<1>")
l=new A.dw(b,0,s,m)
l.ig(b,0,s,n.c)
m=o+new A.Z(l,m.i("a(Q.E)").a(new A.AD()),m.i("Z<Q.E,a>")).B(0,", ")
p.a=m
p.a=m+("): part "+(r-1)+" was null, but part "+r+" was not.")
throw A.k(A.aj(p.n(0),null))}},
lV:function lV(a){this.a=a},
lW:function lW(){},
lX:function lX(){},
AD:function AD(){},
e0:function e0(){},
iz(a,b){var s,r,q,p,o,n,m=b.hH(a)
b.bj(a)
if(m!=null)a=B.a.O(a,m.length)
s=t.s
r=A.c([],s)
q=A.c([],s)
s=a.length
if(s!==0){if(0>=s)return A.e(a,0)
p=b.b4(a.charCodeAt(0))}else p=!1
if(p){if(0>=s)return A.e(a,0)
B.b.t(q,a[0])
o=1}else{B.b.t(q,"")
o=0}for(n=o;n<s;++n)if(b.b4(a.charCodeAt(n))){B.b.t(r,B.a.u(a,o,n))
B.b.t(q,a[n])
o=n+1}if(o<s){B.b.t(r,B.a.O(a,o))
B.b.t(q,"")}return new A.mY(b,m,r,q)},
mY:function mY(a,b,c,d){var _=this
_.a=a
_.b=b
_.d=c
_.e=d},
Ds(a){return new A.iA(a)},
iA:function iA(a){this.a=a},
GK(){var s,r,q,p,o,n,m,l,k=null
if(A.no().gaq()!=="file")return $.hD()
if(!B.a.aG(A.no().gaI(),"/"))return $.hD()
s=A.Eh(k,0,0)
r=A.Ee(k,0,0,!1)
q=A.Eg(k,0,0,k)
p=A.Ed(k,0,0)
o=A.zI(k,"")
if(r==null)if(s.length===0)n=o!=null
else n=!0
else n=!1
if(n)r=""
n=r==null
m=!n
l=A.Ef("a/b",0,3,k,"",m)
if(n&&!B.a.E(l,"/"))l=A.Cn(l,m)
else l=A.dM(l)
if(A.ht("",s,n&&B.a.E(l,"//")?"":r,o,l,q,p).eQ()==="a\\b")return $.k5()
return $.Fd()},
ng:function ng(){},
iC:function iC(a,b,c){this.d=a
this.e=b
this.f=c},
j5:function j5(a,b,c,d){var _=this
_.d=a
_.e=b
_.f=c
_.r=d},
j7:function j7(a,b,c,d){var _=this
_.d=a
_.e=b
_.f=c
_.r=d},
BU(a,b){if(b<0)A.W(A.aU("Offset may not be negative, was "+b+"."))
else if(b>a.c.length)A.W(A.aU("Offset "+b+u.s+a.gl(0)+"."))
return new A.i6(a,b)},
n9:function n9(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=null},
i6:function i6(a,b){this.a=a
this.b=b},
ev:function ev(a,b,c){this.a=a
this.b=b
this.c=c},
Gc(a,b){var s=A.Gd(A.c([A.HJ(a,!0)],t.g7)),r=new A.mw(b).$0(),q=B.e.n(B.b.ga7(s).b+1),p=A.Ge(s)?0:3,o=A.F(s)
return new A.mc(s,r,null,1+Math.max(q.length,p),new A.Z(s,o.i("d(1)").a(new A.me()),o.i("Z<1,d>")).bS(0,B.aW),!A.Ki(new A.Z(s,o.i("D?(1)").a(new A.mf()),o.i("Z<1,D?>"))),new A.aw(""))},
Ge(a){var s,r,q
for(s=0;s<a.length-1;){r=a[s];++s
q=a[s]
if(r.b+1!==q.b&&J.i(r.c,q.c))return!1}return!0},
Gd(a){var s,r,q=A.Ka(a,new A.mh(),t.C,t.K)
for(s=A.t(q),r=new A.bP(q,q.r,q.e,s.i("bP<2>"));r.m();)J.CZ(r.d,new A.mi())
s=s.i("aF<1,2>")
r=s.i("dk<o.E,by>")
s=A.S(new A.dk(new A.aF(q,s),s.i("o<by>(o.E)").a(new A.mj()),r),r.i("o.E"))
return s},
HJ(a,b){var s=new A.y1(a).$0()
return new A.aK(s,!0,null)},
HL(a){var s,r,q,p,o,n,m=a.gak()
if(!B.a.q(m,"\r\n"))return a
s=a.gG().gac()
for(r=m.length-1,q=0;q<r;++q)if(m.charCodeAt(q)===13&&m.charCodeAt(q+1)===10)--s
r=a.gI()
p=a.gX()
o=a.gG().ga1()
p=A.iN(s,a.gG().gab(),o,p)
o=A.a6(m,"\r\n","\n")
n=a.gaB()
return A.na(r,p,o,A.a6(n,"\r\n","\n"))},
HM(a){var s,r,q,p,o,n,m
if(!B.a.aG(a.gaB(),"\n"))return a
if(B.a.aG(a.gak(),"\n\n"))return a
s=B.a.u(a.gaB(),0,a.gaB().length-1)
r=a.gak()
q=a.gI()
p=a.gG()
if(B.a.aG(a.gak(),"\n")){o=A.B9(a.gaB(),a.gak(),a.gI().gab())
o.toString
o=o+a.gI().gab()+a.gl(a)===a.gaB().length}else o=!1
if(o){r=B.a.u(a.gak(),0,a.gak().length-1)
if(r.length===0)p=q
else{o=a.gG().gac()
n=a.gX()
m=a.gG().ga1()
p=A.iN(o-1,A.DZ(s),m-1,n)
q=a.gI().gac()===a.gG().gac()?p:a.gI()}}return A.na(q,p,r,s)},
HK(a){var s,r,q,p,o
if(a.gG().gab()!==0)return a
if(a.gG().ga1()===a.gI().ga1())return a
s=B.a.u(a.gak(),0,a.gak().length-1)
r=a.gI()
q=a.gG().gac()
p=a.gX()
o=a.gG().ga1()
p=A.iN(q-1,s.length-B.a.cv(s,"\n")-1,o-1,p)
return A.na(r,p,s,B.a.aG(a.gaB(),"\n")?B.a.u(a.gaB(),0,a.gaB().length-1):a.gaB())},
DZ(a){var s,r=a.length
if(r===0)return 0
else{s=r-1
if(!(s>=0))return A.e(a,s)
if(a.charCodeAt(s)===10)return r===1?0:r-B.a.du(a,"\n",r-2)-1
else return r-B.a.cv(a,"\n")-1}},
mc:function mc(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
mw:function mw(a){this.a=a},
me:function me(){},
md:function md(){},
mf:function mf(){},
mh:function mh(){},
mi:function mi(){},
mj:function mj(){},
mg:function mg(a){this.a=a},
mx:function mx(){},
mk:function mk(a){this.a=a},
mr:function mr(a,b,c){this.a=a
this.b=b
this.c=c},
ms:function ms(a,b){this.a=a
this.b=b},
mt:function mt(a){this.a=a},
mu:function mu(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
mp:function mp(a,b){this.a=a
this.b=b},
mq:function mq(a,b){this.a=a
this.b=b},
ml:function ml(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
mm:function mm(a,b,c){this.a=a
this.b=b
this.c=c},
mn:function mn(a,b,c){this.a=a
this.b=b
this.c=c},
mo:function mo(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
mv:function mv(a,b,c){this.a=a
this.b=b
this.c=c},
aK:function aK(a,b,c){this.a=a
this.b=b
this.c=c},
y1:function y1(a){this.a=a},
by:function by(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
iN(a,b,c,d){if(a<0)A.W(A.aU("Offset may not be negative, was "+a+"."))
else if(c<0)A.W(A.aU("Line may not be negative, was "+c+"."))
else if(b<0)A.W(A.aU("Column may not be negative, was "+b+"."))
return new A.bS(d,a,c,b)},
bS:function bS(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
iO:function iO(){},
iP:function iP(){},
GG(a,b,c){return new A.eg(c,a,b)},
iQ:function iQ(){},
eg:function eg(a,b,c){this.c=a
this.a=b
this.b=c},
eh:function eh(){},
na(a,b,c,d){var s=new A.cB(d,a,b,c)
s.ie(a,b,c)
if(!B.a.q(d,c))A.W(A.aj('The context line "'+d+'" must contain "'+c+'".',null))
if(A.B9(d,c,a.gab())==null)A.W(A.aj('The span text "'+c+'" must start at column '+(a.gab()+1)+' in a line within "'+d+'".',null))
return s},
cB:function cB(a,b,c,d){var _=this
_.d=a
_.a=b
_.b=c
_.c=d},
iV:function iV(a,b,c){this.c=a
this.a=b
this.b=c},
nf:function nf(a,b){var _=this
_.a=a
_.b=b
_.c=0
_.e=_.d=null},
DU(a,b,c,d,e){var s=A.JB(new A.vb(c),t.m)
s=s==null?null:A.bd(s)
if(s!=null)a.addEventListener(b,s,!1)
return new A.fT(a,b,s,!1,e.i("fT<0>"))},
JB(a,b){var s=$.U
if(s===B.q)return a
return s.h4(a,b)},
BS:function BS(a,b){this.a=a
this.$ti=b},
fS:function fS(){},
jr:function jr(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.$ti=d},
fT:function fT(a,b,c,d,e){var _=this
_.b=a
_.c=b
_.d=c
_.e=d
_.$ti=e},
vb:function vb(a){this.a=a},
DC(a){var s,r,q=t.N
q=A.u(q,q)
s=t.Y.a(a.h(0,"filter"))
s=(s==null?B.S:s).gae()
s=s.gD(s)
while(s.m()){r=s.gp()
q.j(0,A.b(r.a),A.b(r.b))}s=A.H(a.h(0,"sort"))
r=a.h(0,"search")
return new A.fw(q,s,A.b(r==null?"":r))},
BQ(a,b){var s=t.t,r=t.N,q=t.S,p=t.bP
return new A.hH(a,b,B.aH,A.c([],s),new A.fw(A.u(r,r),A.c([],s),""),A.u(q,t.gv),A.c2(q),A.u(r,t.z),B.ad,A.u(r,t.u),A.u(r,q),A.c2(q),A.u(p,r),A.u(p,t.P),B.bC,B.N,B.bD,A.c([],t.kU),A.c([],t.f7),A.c([],t.n7),A.ma(null,t.H),A.u(r,t.q))},
kn(a){var s,r,q,p
if(!A.cN(a)||a===0)return""
s=a*1000
if(s<-864e13||s>864e13)A.W(A.ao(s,-864e13,864e13,"millisecondsSinceEpoch",null))
r=new A.aX(s,0,!1)
q=new A.aX(Date.now(),0,!1)
p=""+A.C3(r)+":"+B.a.bm(""+A.C4(r),2,"0")
return A.bF(r)===A.bF(q)&&A.cv(r)===A.cv(q)&&A.fs(r)===A.fs(q)?p:""+A.fs(r)+"."+A.cv(r)+". "+p},
bo(a){var s,r,q,p=A.b(a==null?"":a)
if(p==="run")return"Mappe rechnen"
if(p==="recalculate")return"Neu berechnen"
for(s=B.bW.gae(),s=s.gD(s);s.m();){r=s.gp()
q=r.a
if(B.a.E(p,q))return r.b+B.a.O(p,q.length)}return p},
D1(a5,a6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=null,d=B.a.A(a6),c=t.b2,b=A.c([],c),a=a5.c.b===B.i&&a5.ap==null?a5.gZ():e,a0=A.c([],t.s),a1=a==null,a2=A.H(a1?e:a.h(0,"columns")),a3=a2.length,a4=0
for(;a4<a2.length;a2.length===a3||(0,A.p)(a2),++a4)a0.push(A.n(a2[a4].h(0,"name")))
s=new A.lt(a0)
if(!a1&&!J.i(a.h(0,"kind"),"cells")){r=A.q("^(?:filter\\w*|nur)\\s+(.+?)\\s*(<=|>=|!=|=|<|>|enth\xe4lt)\\s*(.+)$",!1,!1,!1).W(d)
if(r!=null){a0=r.b
if(1>=a0.length)return A.e(a0,1)
a2=a0[1]
a2.toString
q=s.$1(a2)
a2={}
a2.a=null
if(typeof q=="string"){a2.a=q
a3=a0.length
if(2>=a3)return A.e(a0,2)
p=a0[2]
if(3>=a3)return A.e(a0,3)
B.b.t(b,new A.ay("Filtern: "+q+" "+A.b(p)+" "+A.b(a0[3]),"Zeilen",new A.ln(a2,a5,r)))}}o=A.q("^such\\w*\\s+(.+)$",!1,!1,!1).W(d)
if(o!=null){a0=o.b
if(1>=a0.length)return A.e(a0,1)
B.b.t(b,new A.ay("Suchen: "+A.b(a0[1]),"Zeilen",new A.lo(a5,o)))}n=A.q("^([\\p{L}_][\\p{L}\\p{N}_]*)\\s*=\\s*(.+)$",!0,!1,!0).W(d)
if(n!=null){a0=n.b
if(1>=a0.length)return A.e(a0,1)
a2=a0[1]
a2.toString
m=s.$1(a2)
a2=a0.length
if(m==null){if(1>=a2)return A.e(a0,1)
a3=a0[1]
if(2>=a2)return A.e(a0,2)
a0=new A.ay("Neue Spalte: "+A.b(a3)+" = "+A.b(a0[2]),"berechnet",new A.lp(a5,d))}else{if(2>=a2)return A.e(a0,2)
a0=new A.ay("Formel f\xfcr "+m+": = "+A.b(a0[2]),"Spalte",new A.lq(a5,m,n))}B.b.t(b,a0)}}l=A.c([],c)
k=new A.lA(new A.lz(l))
o=a5.gbW()
c=a1?e:a.h(0,"kind")
if(c==null)c="table"
a0=B.C.h(0,c)
c=a0==null?A.b(c):a0
k.$2(o.d,c)
k.$2(o.a,"")
c=o.b
c=c==null?e:c.a
if(c==null)c=B.bF
a0=c.length
a4=0
for(;a4<c.length;c.length===a0||(0,A.p)(c),++a4){a=c[a4]
for(a1=a.b,a2=a1.length,a3=a.a,j=0;j<a1.length;a1.length===a2||(0,A.p)(a1),++j)k.$2(a1[j].b,a3)}for(c=o.e,a0=c.length,a4=0;a4<c.length;c.length===a0||(0,A.p)(c),++a4){i=c[a4]
a1=i.r
if(a1!=null&&i.f!=="+"&&!i.x){a2=i.Q
if(a2==null)a2="Blatt"
B.b.t(l,new A.ay("Gehe zu "+i.f,a2,a1))}}c=B.a.az(d.toLowerCase(),A.q("[^\\p{L}\\p{N}]+",!0,!1,!0))
a0=A.F(c)
a1=a0.i("r<1>")
h=A.S(new A.r(c,a0.i("v(1)").a(new A.lr()),a1),a1.i("o.E"))
g=new A.lv(d,h)
c=A.c([],t.n8)
for(a0=l.length,a4=0;a4<l.length;l.length===a0||(0,A.p)(l),++a4){m=l[a4]
f=g.$1(m.a)
if(A.cN(f))c.push(new A.C(f,m))}a0=A.c([],t.jb)
for(c=A.aR(c,0,t.hP),a1=J.a1(c.a),a2=c.b,c=new A.a4(a1,a2,A.t(c).i("a4<1>"));c.m();){a3=c.c
a3=a3>=0?new A.C(a2+a3,a1.gp()):A.W(A.af())
r=a3.b
a0.push(new A.ay(r.a,a3.a,r.b))}B.b.aL(a0,new A.ls())
c=A.S(b,t.c4)
for(a1=a0.length,a4=0;a4<a0.length;a0.length===a1||(0,A.p)(a0),++a4)c.push(a0[a4].c)
return A.ap(c,0,A.aL(10,"count",t.S),A.F(c).c).b7(0)},
FM(a){return new A.av(null,null,null,!0,"k",new A.kH(a),"",new A.kI(a),"Befehl \u2026 (Strg/\u2318 K)","Tippen, was geschehen soll: \xbbsortieren menge\xab, \xbbfilter region = nord\xab, \xbbgruppieren region\xab, \xbbbetrag = menge*preis\xab, \xbbsuche m\xfcller\xab, der Name einer Tabelle, eines Knopfs \u2026",!1,!1,!0)},
FU(a,b,c,d,e){var s,r,q=a.k1
if(!B.a.E(B.a.bo(c),"=")){s=A.q("^\\(?pl\\.",!0,!1,!1)
r=B.a.bo(c)
s=s.b.test(r)}else s=!0
if(!s||B.a.A(c)===B.a.A(e)){if(q==null)return
s=a.ok
if(s!=null)s.bf()
a.sbX(null)
a.k1=null
return a.H()}s=a.c.c
s.toString
a.k1=new A.eC([d,s,b,c])
if((q==null?null:q.a[3])===c)return
A.D0(a)
a.H()},
D0(a){var s=a.ok
if(s!=null)s.bf()
a.ok=A.DF(B.b8,new A.li(a))},
FQ(a,b,c){var s=A.q("^=?\\s*\\(?pl\\.",!0,!1,!1),r=B.a.bo(c)
if(s.b.test(r))return'pl.col("'+b+'")'
s=!1
if(!a.gP()||A.c7(a,a.c.c)){r=A.q("^[A-Za-z_][A-Za-z0-9_]*$",!0,!1,!1)
if(r.b.test(b)){s=A.q("^[A-Za-z]{1,3}\\d+$",!0,!1,!1)
s=!s.b.test(b)}}return s?b:"[@["+b+"]]"},
D_(a,b){var s=a.ok
if(s!=null)s.bf()
a.sbX(null)
a.k1=null
a.k3=new A.eA(b.length,++a.k4,b)
a.H()},
FT(a,b,c){var s,r,q,p,o,n,m,l,k
if(b==null)return B.aD
s=A.c([],t.fR)
for(r=c.length,q=0;q<c.length;c.length===r||(0,A.p)(c),++q){p=c[q]
o=A.q("(?<![\\p{L}\\p{N}_])"+A.CH(p)+"(?![\\p{L}\\p{N}_])",!0,!1,!0).W(b)
n=o==null?null:o.b.index
if(n!=null)B.b.t(s,new A.C(n,p))}B.b.aL(s,new A.lh())
r=A.u(t.N,t.S)
for(o=A.aR(s,0,t.bP),m=J.a1(o.a),l=o.b,o=new A.a4(m,l,A.t(o).i("a4<1>"));o.m();){k=o.c
k=k>=0?new A.C(l+k,m.gp()):A.W(A.af())
r.j(0,k.b.b,B.e.an(k.a,6))}return r},
FR(a,b){var s,r,q,p,o,n,m,l,k=null,j=a.k1
j.toString
s=a.k2
r=s==null?k:s.a
s=r===j.a[3]?s:k
r=s==null
q=k
if(!r){p=s.b
if(!(p==null)){o=A.t(p).i("dn<2>")
o=A.iY(new A.dn(p,o),6,o.i("o.E"))
p=A.t(o)
p=A.fj(o,p.i("a(o.E)").a(A.KE()),p.i("o.E"),t.N)
p=A.S(p,A.t(p).i("o.E"))
q=p}}p=A.c([B.ds],t.T)
if(r)p.push(B.eu)
else{o=s.c
if(o!=null){n=A.k1(o)
m=B.b.gC(B.a.az(n,A.q("(?<=[.;:])\\s",!0,!1,!1)))
l=m.length
if(l<=90)n=l<n.length?m+" \u2026":m
else n=B.a.kG(B.a.u(m,0,90))+" \u2026"
p.push(new A.m("So nicht: "+n,B.r,A.k1(o),k))}else if(q==null)p.push(B.e_)
else{if(q.length===0)o="keine Zeilen"
else{o=B.b.B(q," \xb7 ")
o+=s.b.a>6?" \u2026":""}p.push(new A.m(o,B.T,u.m,k))}}p.push(new A.h("take",k,k,B.d,k,"\u2713 \xdcbernehmen",(r?k:s.c)!=null?k:new A.l0(a,j),"Enter",!1,!1,k,k,B.c))
p.push(new A.h("discard",k,k,B.d,k,"\u2715 Verwerfen",new A.l1(a,b),"Esc",!1,!1,k,k,B.c))
return p},
hN(a,b){return a.k(new A.kq(a,b))},
d9(a){return A.FO(a)},
FO(a){var s=0,r=A.z(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g
var $async$d9=A.A(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:s=3
return A.j(A.h_(a),$async$d9)
case 3:n=a.dx
l=a.gZ()
if(a.p1!=="card"||n==null||l==null||J.i(l.h(0,"kind"),"cells")||!B.b.aO(A.H(l.h(0,"columns")),new A.kZ(n))){a.sek(null)
s=1
break}k=A.DC(a.y.geU())
k.a.S(0,n)
m=k
p=5
j=a.p2
j=j==null?null:j.h(0,"column")
if(!J.i(j,n))a.y2=""
j=a.c
g=a
s=8
return A.j(a.a.$2("profile",A.f(["store",j.a,"region",j.c,"column",n,"view",m.gba(),"most",50],t.N,t.z)),$async$d9)
case 8:g.sek(c)
p=2
s=7
break
case 5:p=4
h=o.pop()
a.sek(null)
s=7
break
case 4:s=2
break
case 7:case 1:return A.x(q,r)
case 2:return A.w(o.at(-1),r)}})
return A.y($async$d9,r)},
FL(b5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=null,b0="value",b1="kind",b2="number",b3=b5.p2,b4=b5.dx
if(b3==null||b4==null||!J.i(b3.h(0,"column"),b4))return B.bh
s=b5.y.a.h(0,b4)
r=B.a.A(s==null?"":s)
q=A.EZ(r)
if(q==null)if(r.toLowerCase()==="leer"){s=A.c([null],t.o)
q=s}else{s=B.a.E(r,"=")&&!B.a.E(r,"==")?A.c([B.a.A(B.a.O(r,1))],t.o):a9
q=s}p=new A.kD(q,new A.kC(),r,b5,b4)
o=A.H(b3.h(0,"top"))
n=A.H(b3.h(0,"bins"))
s=t.P
m=A.S(o,s)
B.b.v(m,n)
l=B.b.aU(m,0,new A.ku(),t.n)
k=A.J(b3.h(0,"empty"))
j=A.J(b3.h(0,"distinct"))
m=b5.gZ()
m=A.H(m==null?a9:m.h(0,"columns"))
i=A.F(m)
h=A.a_(new A.r(m,i.i("v(1)").a(new A.kv(b4)),i.i("r<1>")),s)
m=h==null
g=m?a9:h.h(0,"polars")
if(g==null)g=m?a9:h.h(0,"dtype")
f=A.jW(g)
if(f!=null){m=t.N
i=t.z
e=A.u(m,i)
for(d=o.length,c=0;c<o.length;o.length===d||(0,A.p)(o),++c){b=o[c]
e.j(0,A.b(b.h(0,b0)),b.h(0,"n"))}B.b.a6(o)
d=A.c([],t.t)
for(a=f.length,c=0;c<f.length;f.length===a||(0,A.p)(f),++c){b=f[c]
a0=e.h(0,b)
d.push(A.f(["value",b,"n",a0==null?0:a0],m,i))}B.b.v(o,d)}a1=B.a.A(b5.y2).toLowerCase()
m=a1.length===0
i=!m
if(i)B.b.kE(o,new A.kw(a1))
a2=m?A.ap(o,0,A.aL(12,"count",t.S),A.F(o).c).b7(0):o
e=A.c([new A.m(b4,B.m,a9,a9)],t.T)
if(A.dS(g).length!==0)e.push(new A.m(A.dS(g),B.h,a9,a9))
if(o.length>6||i)e.push(new A.av(a9,a9,a9,!1,a9,a9,b5.y2,new A.kx(b5),"Werte suchen \u2026",a9,!1,!1,!1))
if(q!=null)e.push(new A.h("all.values",a9,a9,B.d,a9,"(Alle ausw\xe4hlen)",new A.ky(b5,b4),"Alle Werte zeigen",!1,!1,a9,a9,B.c))
i=A.b(b3.h(0,"count"))
d=k===0?"":" \xb7 "+k+" leer"
e.push(new A.m(i+" Werte \xb7 "+j+" verschiedene"+d,B.h,a9,a9))
if(J.i(b3.h(0,b1),b2)&&b3.h(0,"min")!=null)e.push(new A.m("von "+A.aB(b3.h(0,"min"))+" bis "+A.aB(b3.h(0,"max"))+" \xb7 Mittel "+A.aB(b3.h(0,"mean")),B.h,a9,a9))
for(i=a2.length,c=0;c<a2.length;a2.length===i||(0,A.p)(a2),++c){b=a2[c]
if(J.i(b3.h(0,b1),b2)){a3=B.a.A(A.b(b.h(0,b0)))
d=A.ft(a3,a9)
if(d==null)d=A.ed(a3)
d=A.aB(d==null?b.h(0,b0):d)}else d=A.k2(b.h(0,b0),g)
a3=B.a.A(A.b(b.h(0,b0)))
a4=A.ft(a3,a9)
if(a4==null)a4=A.ed(a3)
A:{if(a4!=null){a=J.i(b3.h(0,b1),b2)
a5=a4}else{a5=a9
a=!1}if(a){a=A.b0(a5)
break A}a=b.h(0,b0)
break A}e.push(p.$4(d,"= "+A.b(a),A.aW(b.h(0,"n")),l))}for(s=A.aR(n,0,s),i=J.a1(s.a),d=s.b,s=new A.a4(i,d,A.t(s).i("a4<1>"));s.m();){a=s.c
a=a>=0?new A.C(d+a,i.gp()):A.W(A.af())
a6=a.b
a0=A.aB(a6.h(0,"from"))
a7=A.aB(a6.h(0,"to"))
a8=A.b0(A.aW(a6.h(0,"from")))
a=a.a===n.length-1?"<=":"<"
e.push(p.$4(a0+" \u2013 "+a7,">= "+a8+" und "+a+" "+A.b0(A.aW(a6.h(0,"to"))),A.aW(a6.h(0,"n")),l))}s=!1
if(n.length===0)if(m){s=A.F(a2)
s=j>new A.r(a2,s.i("v(1)").a(new A.kz()),s.i("r<1>")).gl(0)}if(s){s=A.F(a2)
e.push(new A.m("\u2026 und "+(j-new A.r(a2,s.i("v(1)").a(new A.kA()),s.i("r<1>")).gl(0))+" weitere (suchen)",B.h,a9,a9))}if(k>0)e.push(p.$4("leer","leer",k,l))
if(r.length!==0)e.push(new A.h("unfilter",a9,a9,B.d,a9,"Filter l\xf6schen",new A.kB(b5,b4),a9,!1,!1,a9,a9,B.c))
return e},
dT(a,b,c){return A.FP(a,b,c)},
FP(a,b,c){var s=0,r=A.z(t.H),q=1,p=[],o,n,m,l,k,j
var $async$dT=A.A(function(d,e){if(d===1){p.push(e)
s=q}for(;;)switch(s){case 0:a.ap=b
a.sdD(null)
s=b!=null?2:3
break
case 2:q=5
n=a.c
m=c==null?n.c:c
j=a
s=8
return A.j(a.T("step",A.f(["store",n.a,"back",b,"region",m],t.N,t.z)),$async$dT)
case 8:j.sdD(e)
q=1
s=7
break
case 5:q=4
k=p.pop()
o=A.ae(k)
a.aa(A.b(o),!0)
a.ap=null
s=7
break
case 4:s=1
break
case 7:case 3:a.H()
return A.x(null,r)
case 1:return A.w(p.at(-1),r)}})
return A.y($async$dT,r)},
FN(a8){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5=null,a6="by",a7=a8.w
a7=a7==null?a5:a7.h(0,"undo")
s=t.g
s.a(a7)
r=a7==null?B.l:a7
a7=a8.w
q=s.a(a7==null?a5:a7.h(0,"redo"))
if(q==null)q=B.l
a7=a8.w
p=new A.kX(A.H(a7==null?a5:a7.h(0,"steps")))
a7=a8.w
o=A.az(a7==null?a5:a7.h(0,"kept"))
if(o==null)o=0
a7=a8.w
n=A.H(a7==null?a5:a7.h(0,"versions"))
a7=a8.w
m=A.H(a7==null?a5:a7.h(0,"journal"))
l=new A.kW()
a7=A.c([B.eg],t.T)
if(o>0){if(o<1e6)s=""+B.f.h6(o/1000)+" KB"
else s=o<1e9?""+B.f.aj(o/1e6)+" MB":A.b0(B.f.aj(o/1e8)/10)+" GB"
k=a8.w
k=J.i(k==null?a5:k.h(0,"copies"),!0)?" (jeder Stand eine ganze Kopie: dieses Laufwerk kann Dateien nicht teilen)":""
a7.push(new A.m("belegt "+s+k,B.h,a5,a5))}s=J.ad(r)
if(s.gJ(r)&&J.cP(q))a7.push(B.ew)
k=t.z
j=A.aR(q,0,k)
j=A.S(j,A.t(j).i("o.E"))
i=A.F(j).i("cy<1>")
j=new A.cy(j,i)
j=new A.R(j,j.gl(0),i.i("R<Q.E>"))
i=i.i("Q.E")
while(j.m()){h={}
g=j.d
if(g==null)g=i.a(g)
h.a=h.b=null
h.b=g.a
f=g.b
h.a=f
a7.push(new A.h("redo.to",a5,a5,B.d,a5,"\u21b7 "+A.bo(f),new A.kQ(h,a8),"Zur\xfcckgenommen. Klick: bis hierher wiederholen",!1,!0,a5,a5,B.h))}if(s.gV(r)||J.eS(q)){j=a8.ap==null
a7.push(new A.h("state.now",a5,a5,B.d,a5,"Stand von jetzt",j?a5:new A.kR(a8),a5,j,!0,a5,a5,B.c))}for(k=A.aR(r,0,k),j=J.a1(k.a),i=k.b,k=new A.a4(j,i,A.t(k).i("a4<1>")),h=t.s,g=t.k,e=t.D;k.m();){d={}
c=k.c
c=c>=0?new A.C(i+c,j.gp()):A.W(A.af())
d.a=null
b=c.a
d.a=b
c=A.bo(c.b)
a=a8.ap
a0=s.gl(r)
a1=d.a
a7.push(new A.h(a5,a5,a5,B.d,a5,c,new A.kS(d,a8),"Zeigt den Stand nach diesem Schritt und was er ge\xe4ndert hat",a===b+1,!0,a5,new A.r(A.c([""+(a0-a1),p.$1(a1)],h),g.a(new A.kT()),e).B(0," \xb7 "),B.c))}a7.push(B.eq)
a7.push(new A.h("save.version",a5,a5,B.d,a5,"Version speichern \u2026",new A.kU(a8),"Den Stand von jetzt unter einem Namen behalten",!1,!1,a5,a5,B.c))
for(s=n.length,a2=0;a2<n.length;n.length===s||(0,A.p)(n),++a2){a3=n[a2]
k=A.b(a3.h(0,"name"))
j=A.c([],h)
if(A.b(a3.h(0,a6)).length!==0)j.push(A.b(a3.h(0,a6)))
j.push(A.kn(a3.h(0,"at")))
a7.push(new A.h("restore",a5,a5,B.d,a5,k,new A.kV(a8,a3),"Diese Version wiederherstellen",!1,!0,a5,B.b.B(j,", "),B.c))}if(m.length!==0)a7.push(B.ej)
for(s=m.length,a2=0;a2<m.length;m.length===s||(0,A.p)(m),++a2){a4=m[a2]
k=l.$1(a4)
j=A.c([],h)
if(A.b(a4.h(0,a6)).length!==0)j.push(A.b(a4.h(0,a6)))
j.push(A.kn(a4.h(0,"at")))
a7.push(new A.m(k,B.c,B.b.B(j,", "),a5))}return a7},
FV(a){var s,r,q,p,o,n,m,l
if(J.i(a.h(0,"new"),!0))return"neu"
if(J.i(a.h(0,"gone"),!0))return"gel\xf6scht"
s=t.g
r=s.a(a.h(0,"added"))
if(r==null)r=B.l
q=s.a(a.h(0,"removed"))
if(q==null)q=B.l
s=A.az(a.h(0,"after"))
if(s==null)s=0
p=A.az(a.h(0,"before"))
o=s-(p==null?0:p)
n=A.az(a.h(0,"count"))
if(n==null)n=0
s=A.c([],t.s)
p=J.ad(r)
if(p.gV(r)){m=p.gl(r)===1?"Spalte":"Spalten"
s.push(m+" "+p.B(r,", ")+" neu")}p=J.ad(q)
if(p.gV(q)){m=p.gl(q)===1?"Spalte":"Spalten"
s.push(m+" "+p.B(q,", ")+" weg")}if(o!==0){p=Math.abs(o)
m=p===1?"Zeile":"Zeilen"
l=o>0?"mehr":"weniger"
s.push(A.b(p)+" "+m+" "+l)}if(n>0){p=n===1?"Zelle":"Zellen"
s.push(A.b(n)+" "+p+" anders")}return B.b.B(s,", ")},
FS(a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3=null,a4="cells",a5="name",a6=a7.cn
a6.toString
s=a7.ap
s.toString
r=a7.w
r=r==null?a3:r.h(0,"undo")
q=t.g
q.a(r)
p=r==null?B.l:r
o=A.a3(a6.h(0,"region"))
r=t.Y.a(a6.h(0,"rows"))
n=r==null?a3:r.K(0,t.N,t.z)
if(n==null)n=A.u(t.N,t.z)
m=A.H(n.h(0,"rows"))
r=q.a(n.h(0,"index"))
if(r==null)r=B.l
l=J.bm(r,t.S)
k=A.H(a6.h(0,"tables"))
r=A.F(k)
q=t.P
j=A.a_(new A.r(k,r.i("v(1)").a(new A.l6(o)),r.i("r<1>")),q)
r=t.z
i=A.u(t.bP,r)
h=A.H(j==null?a3:j.h(0,a4))
g=h.length
f=0
for(;f<h.length;h.length===g||(0,A.p)(h),++f){e=h[f]
i.j(0,new A.C(A.J(e.h(0,"row")),A.n(e.h(0,"column"))),e.h(0,"was"))}if(J.i(a6.h(0,"kind"),a4))d=B.bM
else{h=A.c([],t.s)
for(g=A.H(a6.h(0,"columns")),c=g.length,f=0;f<g.length;g.length===c||(0,A.p)(g),++f)h.push(A.n(g[f].h(0,a5)))
d=h}b=A.dN(n.h(0,"total"))
if(b==null)b=0
a=new A.lf(a7,p)
h=s-1
r=A.bo(A.f8(p,h,r))
g=J.ad(p)
c=g.gl(p)
g=g.gl(p)
a0=s===1
a1=a0?a3:new A.l7(a7,a,s)
if(a0)h="Das ist der Stand von jetzt"
else{a0=s===2?"Schritt":"Schritte"
a0="Nimmt zur\xfcck, was danach kam: "+h+" "+a0+" (\xbbWiederholen\xab holt sie wieder)"
h=a0}a0=t.T
h=A.c([new A.m("Stand nach: "+r,B.o,a3,a3),new A.m("Schritt "+(c-s+1)+" von "+g+" \xb7 nur zum Ansehen",B.h,a3,a3),B.K,new A.h("back.here",a3,a3,B.d,a3,"Wiederherstellen",a1,h,!1,!1,a3,a3,B.c),new A.h("also.this",a3,a3,B.d,a3,"Diesen Schritt auch zur\xfccknehmen",new A.l8(a7,a,s),"Zur\xfcck zum Stand vor diesem Schritt",!1,!1,a3,a3,B.c),new A.h("now",a3,a3,B.d,a3,"Zum Stand von jetzt",new A.l9(a7),a3,!1,!1,a3,a3,B.c)],a0)
a1=A.c([B.ev],a0)
if(k.length===0)a1.push(B.dI)
for(r=k.length,f=0;f<k.length;k.length===r||(0,A.p)(k),++f){e=k[f]
if(J.i(e.h(0,"gone"),!0))a1.push(new A.m(A.b(e.h(0,a5))+": gel\xf6scht",B.h,a3,a3))
else a1.push(new A.h(a3,a3,a3,B.d,a3,A.b(e.h(0,a5))+": "+A.FV(e),new A.la(a7,s,e),a3,J.i(e.h(0,a5),o),!1,a3,a3,B.c))}if(i.a!==0)a1.push(B.ei)
s=A.c([new A.O(B.j,h,a3),new A.O(B.j,a1,a3)],a0)
if(o==null)s.push(B.cm)
else{r=A.c([],t.iT)
for(h=d.length,f=0;f<d.length;d.length===h||(0,A.p)(d),++f){a2=d[f]
if(J.i(a6.h(0,"kind"),a4))g=""
else{g=A.H(a6.h(0,"columns"))
c=A.F(g)
c=A.a_(new A.r(g,c.i("v(1)").a(new A.lb(a2)),c.i("r<1>")),q)
g=A.bZ(c==null?a3:J.aa(c,"dtype"))}r.push(new A.bM(a2,a3,a3,a3,a3,!1,B.d,g,B.z,!1,a3,"",new A.lc(),a3,a3,a3))}a6=m.length
q=A.c([],t.bZ)
for(h=d.length,f=0;f<d.length;d.length===h||(0,A.p)(d),++f)q.push(B.a6)
h=m.length
h=b>h?new A.h(a3,a3,a3,B.d,a3,"Die ersten "+h+" von "+b+" Zeilen",a3,a3,!1,!1,a3,a3,B.c):a3
s.push(A.BR(new A.ld(m,d,l,i),r,a3,a3,a3,q,!1,0,new A.le(l),a3,h,a3,a3,a6,a3))}return s},
C7(a){var s=a.x,r=A.F(s)
return A.a_(new A.r(s,r.i("v(1)").a(new A.of(a)),r.i("r<1>")),t.P)},
C8(a){var s=A.C7(a),r=A.J(s.h(0,"rows"))+5,q=A.J(s.h(0,"cols"))+2,p=a.fy
if(r<p)p=r
return new A.C(p,q<100?q:100)},
jb(a){var s=0,r=A.z(t.H),q,p,o
var $async$jb=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:if(A.C7(a)==null){s=1
break}p=a.c
o=a
s=3
return A.j(a.T("cells",A.f(["store",p.a,"sheet",p.c,"top",0,"left",0,"rows",A.C8(a).a,"cols",A.C8(a).b],t.N,t.z)),$async$jb)
case 3:o.skr(c)
case 1:return A.x(q,r)}})
return A.y($async$jb,r)},
GZ(c8){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0=null,c1="name",c2="rows",c3="cols",c4="kind",c5={},c6=A.C7(c8),c7=c8.fx
if(c6==null||c7==null)return B.bz
c5.a=null
s=A.C8(c8)
c5.a=s.a
r=s.b
q=t.gn
p=t.kS
o=A.u(q,p)
for(n=t.j,m=J.bm(n.a(c7.h(0,"cells")),p),l=m.$ti,m=new A.R(m,m.gl(0),l.i("R<I.E>")),l=l.i("I.E");m.m();){k=m.d
if(k==null)k=l.a(k)
j=J.ad(k)
o.j(0,new A.C(A.J(j.h(k,0)),A.J(j.h(k,1))),k)}i=t.f.a(c7.h(0,"styles")).K(0,t.N,t.z)
m=A.c([],t.bh)
for(l=A.H(c6.h(0,"regions")),k=l.length,h=0;h<l.length;l.length===k||(0,A.p)(l),++h){g=l[h]
f=A.F1(A.b(g.h(0,"ref")))
if(f!=null)m.push(new A.C(g,f))}e=A.u(q,q)
d=A.u(q,q)
for(q=J.bm(n.a(c7.h(0,"merges")),p),l=q.$ti,q=new A.R(q,q.gl(0),l.i("R<I.E>")),l=l.i("I.E");q.m();){k=q.d
if(k==null)k=l.a(k)
j=J.ad(k)
c=j.gl(k)===4
b=c0
a=c0
a0=c0
if(c){a1=j.h(k,0)
A.J(a1)
a2=j.h(k,1)
A.J(a2)
a3=j.h(k,2)
A.J(a3)
a4=j.h(k,3)
A.J(a4)
a0=a4
a=a3
b=a2
a5=a1}else a5=c0
if(!c)throw A.k(A.bk("Pattern matching error"))
if(typeof a!=="number")return a.c_()
if(typeof a5!=="number")return A.hz(a5)
if(typeof a0!=="number")return a0.c_()
if(typeof b!=="number")return A.hz(b)
d.j(0,new A.C(a5,b),new A.C(a-a5+1,a0-b+1))
for(g=a5;g<=a;++g)for(k=g===a5,a6=b;a6<=a0;++a6)if(!k||a6!==b)e.j(0,new A.C(g,a6),new A.C(a5,b))}a7=A.u(t.S,t.d)
for(q=J.bm(n.a(c7.h(0,"widths")),p),p=q.$ti,q=new A.R(q,q.gl(0),p.i("R<I.E>")),p=p.i("I.E");q.m();){n=q.d
if(n==null)n=p.a(n)
for(l=J.ad(n),a6=A.J(l.h(n,0));a6<=A.J(l.h(n,1));++a6)a7.j(0,a6,B.f.aX(A.aW(l.h(n,2))*7+5))}a8=new A.od(m)
a9=c8.go
q=a9==null
b0=q?c0:o.h(0,a9)
if(q)b1=c0
else{p=a8.$2(a9.a,a9.b)
b1=p==null?c0:p.a}b2=q?"":A.Cx(a9.b)+(a9.a+1)
p=A.n(c6.h(0,c1))
n=A.b(c6.h(0,c2))
l=A.b(c6.h(0,c3))
k=t.T
j=A.c([],k)
for(b3=m.length,h=0;h<m.length;m.length===b3||(0,A.p)(m),++h){g=m[h].a
b4=A.n(g.h(0,c1))
b5=c8.c
b6=A.n(g.h(0,c1))
b7=B.aC.h(0,g.h(0,c4))
if(b7==null)b7=B.c
b8=g.h(0,c4)
b9=B.C.h(0,b8)
b8=b9==null?A.b(b8):b9
j.push(c8.jc(b4,new A.a5(b5.a,B.i,b6),b8+" "+A.b(g.h(0,"ref"))+" \u2013 in den Daten ansehen",b7))}p=A.c([B.dM,new A.m(p,B.o,c0,c0),new A.m(n+" Zeilen \xd7 "+l+" Spalten",B.h,c0,c0),new A.O(B.x,j,c0)],k)
n=A.c([new A.m(b2,B.o,c0,c0),B.el],k)
if(q)n.push(B.dv)
else{if(b0==null)q=""
else{q=J.ad(b0)
if(q.h(b0,3)!=null){q=B.a.Y(A.b(q.h(b0,3)),A.q("^=",!0,!1,!1),"")
m=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
q="="+(m.b.test(q)||B.a.q(q,"pl.col(")?q:A.bl(q,c8.gah(),!0,!0))}else q=A.b(q.h(b0,2))}q=A.c([new A.av(c0,c0,c0,!1,c0,c0,q,new A.o9(c8,c6,b2),"Wert oder =Formel, dann Enter",c0,!0,!0,!0)],k)
if(b1!=null){m=b1.h(0,c4)
l=B.C.h(0,m)
m=l==null?A.b(m):l
q.push(new A.O(B.x,A.c([new A.m(m+" ",B.h,c0,c0),c8.d2(A.n(b1.h(0,c1)),new A.a5(c8.c.a,B.i,A.n(b1.h(0,c1))))],k),c0))}B.b.v(n,q)}q=c5.a
m=A.J(c6.h(0,c2))
l=c5.a
m=m+5>l?new A.h(c0,c0,c0,B.d,c0,"weitere Zeilen laden ("+l+" von "+A.b(c6.h(0,c2))+")",new A.oa(c5,c8),c0,!1,!1,c0,c0,B.c):c0
l=A.J(c6.h(0,c3))+2>r?"Gezeigt sind die ersten "+r+" von "+A.b(c6.h(0,c3))+" Spalten.":c0
return A.c([new A.O(B.j,p,c0),new A.O(B.Y,n,c0),new A.fz(q,r,A.KD(),new A.ob(a7),new A.oc(e,o,i,a8,d,a9,c8),a9,m,l)],k)},
or(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f="ref"
if(a.c.b===B.E){s=a.x
r=A.F(s)
q=A.a_(new A.r(s,r.i("v(1)").a(new A.os(a)),r.i("r<1>")),t.P)
if(q==null)return null
p=a.go
for(s=A.H(q.h(0,"regions")),r=s.length,o=p==null,n=!o,m=0;m<s.length;s.length===r||(0,A.p)(s),++m){l=s[m]
k=A.F1(A.b(l.h(0,f)))
j=!1
if(k!=null)if(n){i=p.a
h=k.a
if(i>=h[0])if(i<=h[2]){j=p.b
j=j>=h[1]&&j<=h[3]}}else j=!0
if(j){s=a.c.c
s.toString
return new A.C(s,A.b(l.h(0,f)))}}s=a.c.c
s.toString
return new A.C(s,o?"A1":A.Cx(p.b)+(p.a+1))}g=a.gZ()
s=!0
if(g!=null){r=g.h(0,"sheet")
if(A.b(r==null?"":r).length!==0){s=g.h(0,f)
s=A.b(s==null?"":s).length===0}}if(s)return null
return new A.C(A.b(g.h(0,"sheet")),A.b(g.h(0,f)))},
DN(a,b,c,d){a.e=!1
a.f=new A.d3([!0,d==null?A.Ca(a):d,c,b])
a.H()},
H1(a,b,c){var s,r=B.a.Y(B.a.A(b),A.q("^=",!0,!1,!1),""),q=A.a6(r,"$",""),p=B.a.cv(q,"!")
if(p<0)return new A.C(c,q.toUpperCase())
s=B.a.u(q,0,p)
if(B.a.E(s,"'")&&B.a.aG(s,"'")&&s.length>1){r=B.a.u(s,1,s.length-1)
s=A.a6(r,"''","'")}return new A.C(s,B.a.O(q,p+1).toUpperCase())},
jf(a){var s=0,r=A.z(t.H),q,p,o,n
var $async$jf=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:n=a.f
if(n==null){s=1
break}p=n.a
s=3
return A.j(a.M("define_table",A.f(["sheet",p[3],"range",p[2],"header",p[0],"name",p[1]],t.N,t.z),new A.ol(n)),$async$jf)
case 3:if(c==null){s=1
break}a.f=null
o=a.c.a
o.toString
a.bd("confirmed",o,!0)
s=4
return A.j(a.ao(new A.a5(a.c.a,B.i,p[1])),$async$jf)
case 4:case 1:return A.x(q,r)}})
return A.y($async$jf,r)},
H2(a){return new A.ot(a)},
H0(a){var s,r,q,p,o,n,m=null,l=a.f
l.toString
s=A.q("^[A-Za-z_][A-Za-z0-9_.]*$",!0,!1,!1)
r=l.a
q=r[3]
if(s.b.test(q))p=r[3]
else{s=r[3]
p="'"+A.a6(s,"'","''")+"'"}s=r[2]
q=r[0]
o=q?"\u2611":"\u2610"
n=t.T
return A.c([new A.O(B.w,A.c([B.dy,B.e2,new A.av(m,m,m,!1,m,m,"="+p+"!"+s,new A.om(a,l),"=Blatt!A1:D20","Der Bereich der Tabelle, mit ihrer Kopfzeile",!0,!1,!1),new A.h("create.header",m,m,B.d,m,o+" Tabelle hat \xdcberschriften",new A.on(a,l),"Die erste Zeile des Bereichs nennt die Spalten; sonst hei\xdfen sie Spalte1, Spalte2, \u2026",q,!1,m,m,B.c),B.dB,new A.av(m,m,m,!1,m,m,r[1],new A.oo(a,l),"Tabelle1","Buchstaben, Ziffern und _; Formeln schreiben ihn so",!1,!1,!1),B.eB,new A.O(B.j,A.c([B.K,new A.h("create.cancel",m,m,B.d,m,"Abbrechen",new A.op(a),m,!1,!1,m,m,B.c),new A.h("create.ok",m,m,B.d,m,"OK",new A.oq(a),"Die Tabelle erstellen",!1,!1,m,m,B.c)],n),m)],n),m)],n)},
cJ(a){var s=0,r=A.z(t.H),q,p,o,n,m,l,k,j,i,h
var $async$cJ=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:if(a.gZ()==null){s=1
break}p=a.c
o=t.N
n=t.z
s=3
return A.j(a.T("rows",A.f(["store",p.a,"region",p.c,"expand",A.v7(a),"view",a.y.gba(),"offset",0,"limit",300,"summary",!0],o,n)),$async$cJ)
case 3:m=c
p=a.z
p.a6(0)
a.Q.a6(0)
a.R8.a6(0)
a.RG.a6(0)
A.DO(a,m)
l=A.az(m.h(0,"broken_rows"))
l=l==null?null:B.f.al(l)
a.rx=l==null?0:l
p.j(0,0,new A.C(A.H(m.h(0,"rows")),J.bm(t.j.a(m.h(0,"index")),t.S)))
s=4
return A.j(A.d9(a),$async$cJ)
case 4:a.at=A.J(m.h(0,"total"))
a.ax=A.J(m.h(0,"all"))
p=t.Y
l=p.a(m.h(0,"summary"))
l=l==null?null:l.K(0,o,n)
a.shR(l==null?A.u(o,n):l)
a.shl(null)
p=p.a(a.gZ().h(0,"derived"))
k=p==null?null:p.K(0,o,n)
s=(k==null?null:k.h(0,"chart"))==null?5:7
break
case 5:p=B.ad
s=6
break
case 7:s=a.at<=300?8:10
break
case 8:p=A.H(m.h(0,"rows"))
s=9
break
case 10:p=a.c
i=A
h=J
s=11
return A.j(a.T("rows",A.f(["store",p.a,"region",p.c,"view",a.y.gba(),"offset",0,"limit",1000],o,n)),$async$cJ)
case 11:n=i.H(h.aa(c,"rows"))
p=n
case 9:case 6:a.sjB(p)
p=a.c
a.CW=A.b(p.a)+"|"+A.b(p.c)
s=12
return A.j(A.uc(a),$async$cJ)
case 12:j=a.as
p=a.at
o=a.as=new A.mb(p,1,a.gis(),B.co)
if(j!=null&&j.w.a<p){o.w=j.w
n=j.f
o.f=n<p?n:0
o.r=j.r}case 1:return A.x(q,r)}})
return A.y($async$cJ,r)},
DO(a,b){var s,r,q,p,o,n,m,l,k,j,i,h
for(s=A.H(b.h(0,"broken")),r=s.length,q=a.R8,p=t.s,o=0;o<s.length;s.length===r||(0,A.p)(s),++o){n=s[o]
m=new A.C(B.f.al(A.aW(n.h(0,"row"))),A.b(n.h(0,"column")))
l=A.c([],p)
k=q.h(0,m)
if(k!=null)l.push(k)
l.push(A.b(n.h(0,"said")))
q.j(0,m,B.b.B(l,"\n"))}s=t.Y
r=s.a(b.h(0,"marks"))
r=(r==null?B.S:r).gae()
r=r.gD(r)
q=a.RG
p=t.f
l=t.N
k=t.z
while(r.m()){j=r.gp()
i=s.a(j.b)
i=(i==null?B.S:i).gae()
i=i.gD(i)
j=j.a
while(i.m()){h=i.gp()
q.j(0,new A.C(A.hA(A.b(j)),A.b(h.a)),p.a(h.b).K(0,l,k))}}},
bV(a,b){var s,r,q,p,o=B.e.ai(b,300),n=a.z.h(0,o)
if(n==null){if(a.Q.t(0,o)){s={}
s.a=s.b=s.c=null
r=a.c
q=a.y.gba()
s.c=r.a
s.b=r.c
s.a=q
a.k(new A.uk(s,a,o))}return null}p=b-o*300
s=n.a
r=s.length
if(p<r){if(!(p>=0))return A.e(s,p)
s=s[p]
r=n.b
r=new A.C(s,r.$ti.y[1].a(J.aa(r.a,p)))
s=r}else s=null
return s},
fO(a,b,c){var s=0,r=A.z(t.H)
var $async$fO=A.A(function(d,e){if(d===1)return A.w(e,r)
for(;;)switch(s){case 0:a.y.a.j(0,b,c)
s=2
return A.j(A.cJ(a),$async$fO)
case 2:a.H()
return A.x(null,r)}})
return A.y($async$fO,r)},
b_(a,b){return a.k(new A.uj(b,a))},
jj(a,b){var s=0,r=A.z(t.H),q,p,o
var $async$jj=A.A(function(c,d){if(c===1)return A.w(d,r)
for(;;)switch(s){case 0:q=A.DC(t.f.a(b.h(0,"view")).K(0,t.N,t.z))
p=a.c.c
o=b.h(0,"region")
s=(p==null?o!=null:p!==o)||a.c.b!==B.i?2:3
break
case 2:s=4
return A.j(a.ao(new A.a5(a.c.a,B.i,A.n(b.h(0,"region")))),$async$jj)
case 4:case 3:a.y=q
s=5
return A.j(A.cJ(a),$async$jj)
case 5:a.H()
return A.x(null,r)}})
return A.y($async$jj,r)},
es(a,b,c){var s=0,r=A.z(t.H),q,p,o,n,m,l,k,j,i,h
var $async$es=A.A(function(d,e){if(d===1)return A.w(e,r)
for(;;)switch(s){case 0:s=!A.Hn(a,b)?3:4
break
case 3:p=a.c
o=t.N
n=t.z
s=5
return A.j(a.T("set_type",A.f(["store",p.a,"region",p.c,"name",b,"dtype",c,"dry",!0],o,n)),$async$es)
case 5:m=e
p=A.az(m.h(0,"misfits"))
l=p==null?null:B.f.al(p)
if(l==null)l=0
s=l>0?6:7
break
case 6:p=A.c([],t.s)
for(k=A.H(m.h(0,"first")),k=A.ap(k,0,A.aL(3,"count",t.S),A.F(k).c),j=k.$ti,k=new A.R(k,k.gl(0),j.i("R<Q.E>")),j=j.i("Q.E");k.m();){i=k.d
if(i==null)i=j.a(i)
p.push("Zeile "+A.b(A.aW(i.h(0,"row"))+1)+": \xbb"+A.b(i.h(0,"value"))+"\xab")}h=B.b.B(p,", ")
p=l===1
k=p?"Wert passt":"Werte passen"
j=A.bZ(c)
i=l>3?", \u2026":""
p=p?"Er wird":"Sie werden"
s=8
return A.j(a.b.au(""+l+" "+k+" nicht zum Typ "+j+" ("+h+i+"). Trotzdem \xe4ndern? "+p+" leer."),$async$es)
case 8:if(!e){a.a9("Der Typ von "+b+" bleibt, wie er war.")
s=1
break}s=9
return A.j(a.M("set_type",A.f(["region",a.c.c,"name",b,"dtype",c,"force",!0],o,n),new A.uJ(b,c,l)),$async$es)
case 9:s=1
break
case 7:case 4:s=10
return A.j(a.M("set_type",A.f(["region",a.c.c,"name",b,"dtype",c],t.N,t.z),new A.uK(b,c)),$async$es)
case 10:case 1:return A.x(q,r)}})
return A.y($async$es,r)},
bx(a,b,c){return A.Hg(a,b,c)},
Hg(a,b,a0){var s=0,r=A.z(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e,d,c
var $async$bx=A.A(function(a1,a2){if(a1===1){o.push(a2)
s=p}for(;;)switch(s){case 0:s=3
return A.j(A.c8(a),$async$bx)
case 3:if(!a2){s=1
break}n=null
p=5
l=a.c
s=8
return A.j(a.T("reshape",A.f(["store",l.a,"region",l.c,"spec",b,"dry",!0],t.N,t.z)),$async$bx)
case 8:n=a2
p=2
s=7
break
case 5:p=4
c=o.pop()
m=A.ae(c)
a.aa(A.b(m),!0)
s=1
break
s=7
break
case 4:s=2
break
case 7:l=[]
for(j=A.H(J.aa(n,"columns")),i=j.length,h=0;h<j.length;j.length===i||(0,A.p)(j),++h)l.push(j[h].h(0,"name"))
g=B.b.B(l,", ")
l=A.az(J.aa(n,"rows_before"))
f=l==null?null:B.f.al(l)
if(f==null)f=0
l=A.az(J.aa(n,"rows"))
e=l==null?null:B.f.al(l)
if(e==null)e=0
l=""+e+" "
if(f===e)d=l+(e===1?"Zeile":"Zeilen")+" wie bisher"
else d=l+(e===1?"Zeile":"Zeilen")+" statt "+f
s=9
return A.j(a.b.au("So sieht die Tabelle danach aus: Spalten "+g+"; "+d+". Umformen? (R\xfcckg\xe4ngig geht danach wie immer.)"),$async$bx)
case 9:if(!a2){s=1
break}s=10
return A.j(a.M("reshape",A.f(["region",a.c.c,"spec",b],t.N,t.z),new A.ui(a0)),$async$bx)
case 10:case 1:return A.x(q,r)
case 2:return A.w(o.at(-1),r)}})
return A.y($async$bx,r)},
H3(a,b){var s,r,q,p,o,n=null,m=new A.oz(a,A.n(b.h(0,"name"))),l=A.c([],t.h)
for(s=0;s<3;++s){r={}
q=B.bp[s]
r.a=r.b=null
p=q.a
r.b=p
o=q.b
r.a=o
l.push(new A.h("align."+p,n,n,B.d,n,o,new A.ox(r,a,m,b),n,J.i(b.h(0,"align"),r.b),!1,n,n,B.c))}l.push(new A.h("align.wrap",n,n,B.d,n,"Textumbruch",new A.oy(a,m,b),n,J.i(b.h(0,"wrap"),!0),!1,n,n,B.c))
return l},
Hh(a,b){var s=null,r=A.n(b.h(0,"name")),q=A.H(b.h(0,"rules")),p=new A.uw(a,r,q),o=new A.uy(a,p,r),n=t.h
n=A.c([new A.h("rule.bar",s,s,B.d,s,"Datenbalken",new A.uz(a,p),s,!1,!1,s,s,B.c),new A.h("rule.scale",s,s,B.d,s,"Farbskalen",new A.uA(a,p),s,!1,!1,s,s,B.c),new A.h("rule.highlight",s,s,A.c([new A.h("rule.greater",s,s,B.d,s,"Gr\xf6\xdfer als \u2026",new A.uB(a,o),s,!1,!1,s,s,B.c),new A.h("rule.less",s,s,B.d,s,"Kleiner als \u2026",new A.uC(a,o),s,!1,!1,s,s,B.c),new A.h("rule.equal",s,s,B.d,s,"Gleich \u2026",new A.uD(a,o),s,!1,!1,s,s,B.c),new A.h("rule.duplicate",s,s,B.d,s,"Doppelte Werte",new A.uE(a,p),s,!1,!1,s,s,B.c)],n),s,"Regeln zum Hervorheben von Zellen",s,s,!1,!1,s,s,B.c),new A.h("rule.top",s,s,A.c([new A.h("rule.top10",s,s,B.d,s,"Obere 10 Elemente",new A.uF(a,p),s,!1,!1,s,s,B.c),new A.h("rule.bottom10",s,s,B.d,s,"Untere 10 Elemente",new A.uG(a,p),s,!1,!1,s,s,B.c)],n),s,"Obere/untere Regeln",s,s,!1,!1,s,s,B.c),new A.h("rule.formula",s,s,B.d,s,"Neue Regel \u2026",new A.uH(a,r,p),s,!1,!1,s,s,B.c)],n)
if(q.length!==0)n.push(new A.h("rule.clear",s,s,B.d,s,"Regeln l\xf6schen",new A.uI(a,r),s,!1,!1,s,s,B.c))
return n},
DP(a,b){var s,r,q,p=null,o=A.n(b.h(0,"name")),n=t.Y.a(b.h(0,"check")),m=n==null?p:n.K(0,t.N,t.z)
if(m==null)m=A.u(t.N,t.z)
n=new A.p1(m,a,o)
s=J.i(m.h(0,"required"),!0)
r=J.i(m.h(0,"unique"),!0)
q=m.h(0,"min")!=null||m.h(0,"max")!=null
n=A.c([new A.h("check.required",p,p,B.d,p,"Pflichtfeld",new A.oW(a,n,m),"Jede Zeile braucht einen Wert",s,!1,p,p,B.c),new A.h("check.unique",p,p,B.d,p,"Eindeutig",new A.oX(a,n,m),"Kein Wert darf zweimal vorkommen",r,!1,p,p,B.c),new A.h("check.range",p,p,B.d,p,"Bereich \u2026",new A.oY(a,o,m,n),p,q,!1,p,p,B.c),new A.h("check.among",p,p,B.d,p,"Liste \u2026",new A.oZ(a,o,m,n),p,m.h(0,"among")!=null,!1,p,p,B.c),new A.h("check.when",p,p,B.d,p,"Benutzerdefiniert (Formel) \u2026",new A.p_(a,m,n),p,m.h(0,"when")!=null,!1,p,p,B.c)],t.h)
if(m.gV(m))n.push(new A.h("check.none",p,p,B.d,p,"Alle l\xf6schen",new A.p0(a,o),p,!1,!1,p,p,B.c))
return n},
Hn(a,b){var s=a.gZ()
return B.b.aO(A.H(s==null?null:s.h(0,"columns")),new A.v8(b))},
v7(a){var s,r=A.c([],t.s),q=a.w
q=q==null?null:q.h(0,"layout")
s=t.Y
s.a(q)
q=s.a(q==null?null:q.h(0,a.c.c))
q=q==null?null:q.h(0,"open")
t.g.a(q)
q=J.a1(q==null?B.B:q)
while(q.m())r.push(A.b(q.gp()))
return r},
fP(a,b,c){var s=0,r=A.z(t.H),q,p,o,n,m,l
var $async$fP=A.A(function(d,e){if(d===1)return A.w(e,r)
for(;;)switch(s){case 0:n=A.v7(a)
m=a.c
l=A.c([],t.s)
for(q=n.length,p=0;p<n.length;n.length===q||(0,A.p)(n),++p){o=n[p]
if(o!==b)l.push(o)}if(c)l.push(b)
s=2
return A.j(a.T("layout",A.f(["store",m.a,"region",m.c,"open",l],t.N,t.z)),$async$fP)
case 2:s=3
return A.j(a.a3(),$async$fP)
case 3:return A.x(null,r)}})
return A.y($async$fP,r)},
bw(a,b,c){return a.M("patch",A.f(["region",a.c.c,"patch",b],t.N,t.z),c)},
bU(a){return A.Hb(a)},
Hb(a4){var s=0,r=A.z(t.y),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3
var $async$bU=A.A(function(a5,a6){if(a5===1){o.push(a6)
s=p}for(;;)switch(s){case 0:if(!a4.gP()){q=!0
s=1
break}g=a4.c.a
g.toString
f=B.a.Y(B.b.ga7(B.a.az(g,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")
n=null
p=4
s=7
return A.j(a4.T("detach_preview",A.f(["store",a4.c.a],t.N,t.z)),$async$bU)
case 7:m=a6
l=A.H(J.aa(m,"kept"))
k=A.jG(a4).b
if(J.i(k,0))e=""
else if(J.as(l)===0){g=" "+(J.i(k,1)?"Die Formel rechnet":"Alle "+A.b(k)+" Formeln rechnen")+" danach hier weiter."
e=g}else{g=k
d=J.as(l)
if(typeof g!=="number"){q=g.c_()
s=1
break}c=A.b(k)
b=l
b=A.ap(b,0,A.aL(3,"count",t.S),A.F(b).c)
a=b.$ti
a=new A.Z(b,a.i("a(Q.E)").a(new A.ub()),a.i("Z<Q.E,a>")).B(0,", ")
b=J.as(l)>3?" und "+(J.as(l)-3)+" weitere":""
a0=J.as(l)===1?"beh\xe4lt ihren Wert und rechnet":"behalten ihre Werte und rechnen"
a0=" "+A.b(g-d)+" von "+c+" Formeln rechnen danach hier weiter; "+a+b+" "+a0+" nicht mehr mit."
e=a0}n=e
p=2
s=6
break
case 4:p=3
a2=o.pop()
n=""
s=6
break
case 3:s=2
break
case 6:s=8
return A.j(a4.b.au("Ab hier arbeiten Sie ohne "+f+" weiter: Neue Spalten und Tabellen kommen nicht mehr in diese Mappe."+A.b(n)+" Mit \xbbR\xfcckg\xe4ngig\xab nehmen Sie den Schritt zur\xfcck."),$async$bU)
case 8:if(!a6){q=!1
s=1
break}p=10
j=A.u(t.N,t.z)
J.aM(j,"store",a4.c.a)
J.k7(j,a4.ec(a4.c.a))
s=13
return A.j(a4.T("detach",j),$async$bU)
case 13:i=a6
s=14
return A.j(a4.a3(),$async$bU)
case 14:a4.a9("Die Mappe ist abgel\xf6st. "+a4.bl(i))
p=2
s=12
break
case 10:p=9
a3=o.pop()
h=A.ae(a3)
a4.aa(A.b(h),!0)
s=15
return A.j(a4.a3(),$async$bU)
case 15:s=12
break
case 9:s=2
break
case 12:q=!a4.gP()&&a4.gZ()!=null
s=1
break
case 1:return A.x(q,r)
case 2:return A.w(o.at(-1),r)}})
return A.y($async$bU,r)},
Hm(a){return new A.v6(a)},
c7(a,b){return B.b.aO(a.gag(),new A.oB(b))},
c8(a){var s=0,r=A.z(t.y),q,p
var $async$c8=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:p=A.c7(a,a.c.c)
if(p)c=p
else{s=3
break}s=4
break
case 3:s=5
return A.j(A.bU(a),$async$c8)
case 5:case 4:q=c
s=1
break
case 1:return A.x(q,r)}})
return A.y($async$c8,r)},
DQ(a){var s,r,q,p=A.c2(t.N),o=a.gZ()
o=A.H(o==null?null:o.h(0,"columns"))
s=o.length
r=0
for(;r<o.length;o.length===s||(0,A.p)(o),++r)p.t(0,A.b(o[r].h(0,"name")).toLowerCase())
for(q=p.a+1;;++q){o="spalte"+q
if(!p.q(0,o))return o}},
c6(a,b,c){var s=0,r=A.z(t.y),q,p,o,n,m,l,k
var $async$c6=A.A(function(d,e){if(d===1)return A.w(e,r)
for(;;)switch(s){case 0:m=B.a.aH(b,"=")
l=B.a.A(m<0?b:B.a.u(b,0,m))
k=B.a.A(B.b.gC(l.split(":")))
if(k.length===0){q=!1
s=1
break}s=3
return A.j(A.c8(a),$async$c6)
case 3:if(!e){q=!1
s=1
break}p=A.u(t.N,t.z)
p.j(0,"region",a.c.c)
p.j(0,"name",k)
if(m>=0){o=B.a.A(B.a.O(b,m+1))
n=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
p.j(0,"logic",n.b.test(o)||B.a.q(o,"pl.col(")?o:A.Be(o,a.gah()))}else p.j(0,"dtype",B.a.q(l,":")?B.a.A(B.a.O(l,B.a.aH(l,":")+1)):"Null")
if(c!=null)p.j(0,"at",c)
s=4
return A.j(a.M("add_column",p,new A.ou(k,a)),$async$c6)
case 4:p=e!=null
if(p)a.dx=k
a.H()
q=p
s=1
break
case 1:return A.x(q,r)}})
return A.y($async$c6,r)},
dB(a,b){var s=0,r=A.z(t.H),q,p
var $async$dB=A.A(function(c,d){if(c===1)return A.w(d,r)
for(;;)switch(s){case 0:s=3
return A.j(A.c8(a),$async$dB)
case 3:if(!d){s=1
break}s=4
return A.j(a.b.a4("Neue Spalte: ihr Name. Mit \xbb= Formel\xab dahinter ist sie berechnet (betrag = menge*preis); mit \xbb: Typ\xab hat sie den Typ von Anfang an (sonst den des ersten Werts).",A.DQ(a)),$async$dB)
case 4:p=d
s=p!=null&&B.a.A(p).length!==0?5:6
break
case 5:s=7
return A.j(A.c6(a,p,b),$async$dB)
case 7:case 6:case 1:return A.x(q,r)}})
return A.y($async$dB,r)},
DS(a){return new A.v5(a)},
ji(a,b){var s,r,q=A.q("[^\\p{L}\\p{N}_]+",!0,!1,!0)
q=A.a6(b,q,"_")
s=A.q("^_+|_+$",!0,!1,!1)
r=A.a6(q,s,"")
q=A.q("^\\d",!0,!1,!1)
return q.b.test(r)?"T"+r:r},
cI(a,b,c){return A.H7(a,b,c)},
H7(a,b,c){var s=0,r=A.z(t.H),q,p,o,n,m,l,k,j
var $async$cI=A.A(function(d,e){if(d===1)return A.w(e,r)
for(;;)switch(s){case 0:l={}
k=t.N
j=A.c2(k)
for(q=a.gag(),p=q.length,o=0;o<q.length;q.length===p||(0,A.p)(q),++o)j.t(0,A.b(q[o].h(0,"name")).toLowerCase())
q=l.a=A.ji(a,b)
for(n=2;j.q(0,q.toLowerCase());++n,q=m){q=A.q("[^\\p{L}\\p{N}_]+",!0,!1,!0)
q=A.a6(b,q,"_")
p=A.q("^_+|_+$",!0,!1,!1)
m=A.a6(q,p,"")
q=A.q("^\\d",!0,!1,!1)
m=(q.b.test(m)?"T"+m:m)+"_"+n
l.a=m}s=4
return A.j(a.M("derive",A.f(["name",l.a,"spec",c],k,t.z),new A.tC(l)),$async$cI)
case 4:s=e!=null?2:3
break
case 2:s=5
return A.j(a.ao(new A.a5(a.c.a,B.i,l.a)),$async$cI)
case 5:case 3:return A.x(null,r)}})
return A.y($async$cI,r)},
H9(a,b,c){var s,r,q,p,o,n="name",m=A.c([],t.t)
for(s=b.length,r=t.N,q=t.z,p=0;p<b.length;b.length===s||(0,A.p)(b),++p){o=b[p]
if(!B.b.q(c,o.h(0,n))&&B.b.q(B.L,o.h(0,"dtype")))m.push(A.f(["name",A.ci("sum",o.h(0,n)),"column",o.h(0,n),"how","sum"],r,q))}m.push(A.f(["name",A.ci("count",null),"how","count"],r,q))
return m},
uc(a){var s=0,r=A.z(t.H),q,p,o,n,m,l,k,j,i,h,g,f,e,d
var $async$uc=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:d=a.gZ()
if(d==null||d.h(0,"derived")!=null||!J.i(d.h(0,"kind"),"table")||a.gbD()==="read"){s=1
break}p=a.c
o=A.b(d.h(0,"name"))
n=a.w
m=A.b(p.a)+"|"+o+"|"+A.b(n==null?null:n.h(0,"version"))
p=a.cx
if(p.U(m)){s=1
break}o=A.H(d.h(0,"columns"))
n=A.F(o)
k=n.i("r<1>")
k=A.iY(new A.r(o,n.i("v(1)").a(new A.ud()),k),4,k.i("o.E"))
n=k.a
k=new A.dy(n.gD(n),k.b,A.t(k).i("dy<1>"))
n=a.a
o=t.N
j=t.z
case 3:if(!k.m()){l=null
s=4
break}i=k.gp()
s=5
return A.j(n.$2("profile",A.f(["store",a.c.a,"region",d.h(0,"name"),"column",i.h(0,"name"),"most",1],o,j)),$async$uc)
case 5:h=c
g=A.az(h.h(0,"distinct"))
f=g==null?null:B.f.al(g)
if(f==null)f=0
g=A.az(h.h(0,"rows"))
e=g==null?null:B.f.al(g)
if(e==null)e=0
if(f>=2&&f<=30&&f<e){l=A.n(i.h(0,"name"))
s=4
break}s=3
break
case 4:p.j(0,m,l)
case 1:return A.x(q,r)}})
return A.y($async$uc,r)},
Hk(a5,a6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2=null,a3="name",a4="dtype"
if(a5.gbD()==="read"||a6.h(0,"derived")!=null||!J.i(a6.h(0,"kind"),"table"))return B.M
s=A.n(a6.h(0,a3))
r=A.H(a6.h(0,"columns"))
q=new A.uY()
p=t.s
o=A.c([],p)
for(n=r.length,m=0;m<r.length;r.length===n||(0,A.p)(r),++m){l=r[m]
if(B.b.q(B.L,l.h(0,a4))&&!q.$1(A.b(l.h(0,a3))))o.push(A.n(l.h(0,a3)))}n=A.c([],p)
for(k=r.length,m=0;m<r.length;r.length===k||(0,A.p)(r),++m){l=r[m]
if(J.i(l.h(0,a4),"Date")||B.a.E(A.b(l.h(0,a4)),"Datetime"))n.push(A.n(l.h(0,a3)))}k=a5.c
j=a5.w
i=a5.cx.h(0,A.b(k.a)+"|"+s+"|"+A.b(j==null?a2:j.h(0,"version")))
h=a5.aM("suggestions")
k=t.N
j=A.c2(k)
for(g=a5.gag(),f=g.length,m=0;m<g.length;g.length===f||(0,A.p)(g),++m)j.t(0,A.b(g[m].h(0,a3)).toLowerCase())
e=new A.uZ(s,o)
d=o.length===0?"":A.ci("sum",B.b.gC(o))
c=A.ci("count",a2)
g=A.c([],t.fB)
f=i!=null
if(f&&o.length!==0)g.push(new A.cb(["sum","Summe von "+B.b.gC(o)+" je "+i,B.b.gC(o)+"_je_"+i,e.$3(i,d,A.f(["kind","bar","x",i,"y",d],k,t.z))]))
if(n.length!==0&&o.length!==0){b=t.z
g.push(new A.cb(["month","Datum erkannt: je Monat auswerten",B.b.gC(o)+"_je_Monat",e.$4(B.b.gC(n),B.b.gC(n),A.f(["kind","line","x",B.b.gC(n),"y",d],k,b),A.f([B.b.gC(n),"month"],k,b))]))}if(f)g.push(new A.cb(["count","Anzahl je "+i,"Anzahl_je_"+i,A.f(["source",s,"group",A.c([i],p),"values",A.c([A.f(["name",c,"how","count"],k,k)],t.gm),"sort",A.c([A.f(["column",c,"desc",!0],k,t.K)],t.ic),"chart",A.f(["kind","bar","x",i,"y",c],k,k)],k,t.z)]))
p=t.gV
p=A.iY(new A.r(g,t.k7.a(new A.uV(h,a5,s,j)),p),3,p.i("o.E"))
a=A.S(p,A.t(p).i("o.E"))
if(a.length===0)return B.M
p=t.T
o=A.c([B.e0],p)
for(n=a.length,m=0;m<a.length;a.length===n||(0,A.p)(a),++m){k={}
j=a[m]
k.a=k.b=k.c=null
j=j.a
a0=j[0]
k.c=a0
a1=j[1]
k.b=j[2]
k.a=j[3]
j="suggest."+a0
B.b.v(o,A.c([new A.h(j,a2,a2,B.d,a2,a1,new A.uW(k,a5),"Eine PivotTable mit Diagramm, die den Daten folgt",!1,!0,a2,a2,B.c),new A.h(j+".no",a2,a2,B.d,a2,"\xd7",new A.uX(k,a5,s),"Diesen Vorschlag nicht mehr zeigen",!1,!1,a2,a2,B.c)],p))}return A.c([new A.O(B.j,o,a2)],p)},
H5(a,b){var s,r,q,p,o,n,m,l,k,j=t.Y,i=j.a(b.h(0,"chart")),h=i==null?null:i.K(0,t.N,t.z)
if(h!=null){i=a.CW
s=a.c
s=i!==A.b(s.a)+"|"+A.b(s.c)
i=s}else i=!0
if(i)return null
r=A.a_(new A.r(B.bR,t.l4.a(new A.oL(h)),t.o8),t.c0)
if(r==null)r=B.a7
q=A.a3(h.h(0,"x"))
p=A.a3(h.h(0,"y"))
if(p==null)p=""
j=j.a(b.h(0,"every"))
o=new A.oM(j==null?null:j.h(0,q))
n=new A.oN()
if(r===B.W){j=A.c([],t.gk)
for(i=a.ch,s=i.length,m=0;m<i.length;i.length===s||(0,A.p)(i),++m)j.push(n.$1(i[m].h(0,p)))
return new A.dX(r,"Verteilung von "+p,A.Ku(j))}j=q==null?"":q
i=A.c([],t.mD)
for(s=a.ch,s=A.ap(s,0,A.aL(200,"count",t.S),A.F(s).c),l=s.$ti,s=new A.R(s,s.gl(0),l.i("R<Q.E>")),l=l.i("Q.E");s.m();){k=s.d
if(k==null)k=l.a(k)
i.push(new A.ay(o.$1(k.h(0,q)),n.$1(k.h(0,p)),A.aB(k.h(0,p))))}return new A.dX(r,p+" je "+j,i)},
bT(a,b){var s=0,r=A.z(t.H)
var $async$bT=A.A(function(c,d){if(c===1)return A.w(d,r)
for(;;)switch(s){case 0:b.hr(0,new A.tD())
s=2
return A.j(a.M("derive",A.f(["name",a.c.c,"spec",b],t.N,t.z),new A.tE(a)),$async$bT)
case 2:return A.x(null,r)}})
return A.y($async$bT,r)},
Hl(a,b,c,d,e){var s,r,q,p,o,n,m,l=null,k="kind",j=t.Y.a(c.h(0,"chart")),i=j==null?l:j.K(0,t.N,t.z),h=e.length!==0?A.b(B.b.gC(e).h(0,"name")):l
j=A.c([],t.s)
for(s=A.H(b.h(0,"columns")),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
if(B.b.q(B.L,p.h(0,"dtype")))j.push(A.n(p.h(0,"name")))}s=i==null
if(J.i(s?l:i.h(0,k),"spread"))r=B.b.q(j,s?l:i.h(0,"y"))
else r=!1
o=r?A.n(i.h(0,"y")):A.a_(j,t.N)
j=new A.v3(a,c)
r=t.h
n=A.c([],r)
if(!d.gJ(d)&&h!=null){m=J.i(s?l:i.h(0,k),"bar")
B.b.v(n,A.c([new A.h("chart.bar",l,l,B.d,l,"Balken",new A.v_(j,d,h),l,m,!1,l,l,B.c),new A.h("chart.line",l,l,B.d,l,"Linie",new A.v0(j,d,h),l,J.i(s?l:i.h(0,k),"line"),!1,l,l,B.c)],r))}if(o!=null)n.push(new A.h("chart.spread",l,l,B.d,l,"Histogramm von "+o,new A.v1(j,o),l,J.i(s?l:i.h(0,k),"spread"),!1,l,l,B.c))
if(!s)B.b.v(n,A.c([B.y,new A.h("chart.none",l,l,B.d,l,"Kein Diagramm",new A.v2(j),l,!1,!1,l,l,B.c)],r))
return n},
H8(b9,c0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0="name",b1="table",b2=null,b3="source",b4="Tabelle \u2026",b5=t.N,b6=t.z,b7=t.f.a(c0.h(0,"derived")).K(0,b5,b6),b8=A.c([],t.t)
for(s=A.H(b9.w.h(0,"tables")),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
if(!J.i(p.h(0,b0),c0.h(0,b0)))o=J.i(p.h(0,"kind"),b1)||J.i(p.h(0,"kind"),"derived")
else o=!1
if(o)b8.push(p)}n=new A.tX(b8)
m=new A.u0(n)
s=t.Y.a(b7.h(0,"join"))
l=s==null?b2:s.K(0,b5,b6)
s=l==null
r=s?b2:l.h(0,"on")
o=t.g
o.a(r)
r=o.a(r==null?b2:A.a_(r,b6))
k=r==null?b2:J.bm(r,b5)
r=o.a(b7.h(0,"group"))
j=J.bm(r==null?B.l:r,b5)
i=A.H(b7.h(0,"values"))
r=t.P
o=A.S(n.$1(b7.h(0,b3)),r)
h=n.$1(s?b2:l.h(0,b1))
g=h.length
f=k==null
q=0
for(;q<h.length;h.length===g||(0,A.p)(h),++q){e=h[q]
d=e.h(0,b0)
if(!J.i(d,f?b2:k.$ti.y[1].a(J.aa(k.a,1)))){d=A.e8(b2,b2,b5,b6)
d.v(0,e)
d.j(0,b0,J.CX(m.$1(b7.h(0,b3)),e.h(0,b0))?A.b(e.h(0,b0))+"_"+A.b(l.h(0,b1)):e.h(0,b0))
o.push(d)}}b5=t.s
b6=A.c([],b5)
for(h=o.length,q=0;q<o.length;o.length===h||(0,A.p)(o),++q)b6.push(A.n(o[q].h(0,b0)))
c=new A.u2(b9,b7)
b=new A.tH(b6,j,c,i)
a=new A.tI(b6,j,c,i,new A.tZ(j,i))
a0=new A.u1(c,j,i)
a1=new A.u_()
h=A.F(o)
g=h.i("v(1)")
h=h.i("r<1>")
d=A.a_(new A.r(o,g.a(new A.tJ()),h),r)
a2=d==null?b2:J.aa(d,b0)
r=A.a_(new A.r(o,g.a(new A.tK()),h),r)
a3=r==null?b2:J.aa(r,b0)
b5=A.c([],b5)
if(a2!=null)b5.push(A.b(a2)+" > 0")
if(a3!=null)b5.push(A.b(a3)+" = \u2026")
a4=B.b.B(b5," und ")
b5=t.T
r=A.c([],b5)
if(c0.h(0,"failed")!=null)r.push(new A.O(B.j,A.c([new A.m("L\xe4sst sich nicht neu berechnen: "+A.k1(A.n(c0.h(0,"failed")))+" Sie zeigt die Zeilen von vorher.",B.r,b2,b2)],b5),b2))
if(b9.gP()){h=b9.w
h=J.i(h==null?b2:h.h(0,"pending"),!0)}else h=!1
if(h)r.push(new A.O(B.j,A.c([B.dn],b5),b2))
h=t.L
g=A.c([],h)
for(d=b8.length,q=0;q<b8.length;b8.length===d||(0,A.p)(b8),++q){p=b8[q]
g.push(new A.C(A.n(p.h(0,b0)),A.n(p.h(0,b0))))}d=A.a3(b7.h(0,b3))
a5=A.c([B.cF],h)
for(a6=b8.length,q=0;q<b8.length;b8.length===a6||(0,A.p)(b8),++q){p=b8[q]
if(!J.i(p.h(0,b0),b7.h(0,b3)))a5.push(new A.C(A.n(p.h(0,b0)),A.n(p.h(0,b0))))}b8=A.a3(s?b2:l.h(0,b1))
if(b8==null)b8=""
b8=A.c([B.dO,new A.bE(g,d,new A.tL(c),b4),B.ef,new A.bE(a5,b8,new A.tP(c,m,b7),b4)],b5)
if(!s&&!f){s=A.c([],h)
for(g=m.$1(b7.h(0,b3)),f=g.length,q=0;q<g.length;g.length===f||(0,A.p)(g),++q){e=g[q]
s.push(new A.C(e,e))}g=k.a
f=J.ad(g)
d=k.$ti.y[1]
a5=d.a(f.h(g,0))
h=A.c([],h)
for(a6=m.$1(l.h(0,b1)),a7=a6.length,q=0;q<a6.length;a6.length===a7||(0,A.p)(a6),++q){e=a6[q]
h.push(new A.C(e,A.b(l.h(0,b1))+"."+e))}B.b.v(b8,A.c([B.eb,new A.bE(s,a5,new A.tQ(c,l,k),""),B.dX,new A.bE(h,d.a(f.h(g,1)),new A.tR(c,l,k),"")],b5))}s=b7.h(0,"filter_text")
if(s==null)s=b7.h(0,"filter")
s=A.b(s==null?"":s)
h=a4.length===0?"Filter: nur Zeilen, f\xfcr die gilt \u2026":"Filter, z. B. "+a4
b8.push(new A.av(b2,b2,b2,!1,b2,new A.tS(b6,b9),s,new A.tT(c,b6,b9),h,"Bedingungen an die Zeilen der Quelle: Spalte, Vergleich, Wert; mehrere mit \xbbund\xab. Oder ein Polars-Ausdruck, der mit pl. beginnt.",!1,!0,!1))
r.push(new A.O(B.j,b8,b2))
b8=A.c([B.er],b5)
for(b6=o.length,q=0;q<o.length;o.length===b6||(0,A.p)(o),++q)b8.push(new A.tU(o[q],j,i,a0,a,b).$0())
b6=A.c([B.dC],b5)
if(j.gl(0)===0)b6.push(B.dA)
for(s=j.$ti,o=new A.R(j,j.gl(0),s.i("R<I.E>")),s=s.i("I.E");o.m();){h=o.d
if(h==null)h=s.a(h)
b6.push(new A.h(b2,b2,b2,B.d,b2,h+" \xd7",new A.tV(c,j,h),"Aus \xbbZeilen\xab nehmen",!1,!1,b2,b2,B.c))}b8.push(new A.O(B.ac,b6,b))
b5=A.c([B.e4],b5)
if(i.length===0)b5.push(new A.m(j.gl(0)===0?"alle Spalten":"Zahl anhaken oder hierher ziehen",B.k,b2,b2))
for(b6=i.length,s=t.h,q=0;q<i.length;i.length===b6||(0,A.p)(i),++q){a8=i[q]
o=A.b(a1.$1(a8))
h=A.c([],s)
if(a8.h(0,"expr")==null&&!J.i(a8.h(0,"how"),"count"))for(a9=0;a9<8;++a9){g={}
f=B.Z[a9]
g.a=null
g.a=f.a
h.push(new A.h(b2,b2,b2,B.d,b2,f.b,new A.tW(g,c,i,a8),b2,J.i(a8.h(0,"how"),g.a),!1,b2,b2,B.c))}if(a8.h(0,"expr")==null&&!J.i(a8.h(0,"how"),"count"))h.push(B.y)
h.push(new A.h("remove",b2,b2,B.d,b2,"Feld entfernen",new A.tM(c,i,a8),b2,!1,!1,b2,b2,B.c))
b5.push(new A.h(b2,b2,b2,h,b2,o+" \u25be",b2,"Wie zusammengefasst wird; entfernen",!1,!1,b2,b2,B.c))}if((!j.gJ(j)||i.length!==0)&&!B.b.aO(i,new A.tN()))b5.push(new A.h("add.count",b2,b2,B.d,b2,"+ Anzahl",new A.tO(a),"Wie viele Zeilen jede Gruppe hat",!1,!1,b2,b2,B.c))
b8.push(new A.O(B.ac,b5,a))
r.push(new A.O(B.j,b8,b2))
return r},
H6(g1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0,c1,c2,c3,c4,c5,c6,c7,c8,c9,d0,d1,d2,d3,d4,d5,d6,d7,d8,d9,e0,e1,e2,e3,e4,e5,e6,e7,e8=null,e9="kind",f0="name",f1="derived",f2="table",f3="table.banded",f4="table.totals",f5="table.filters",f6="pivot.refresh",f7="pivot.source",f8="Zeile",f9="Zeilen",g0=g1.gZ()
if(g0==null)return B.bi
s=J.i(g0.h(0,e9),"cells")
r=J.i(g0.h(0,e9),"stack")
q=A.H(g0.h(0,"columns"))
p=t.N
o=t.P
n=A.u(p,o)
for(m=q.length,l=0;l<q.length;q.length===m||(0,A.p)(q),++l){k=q[l]
n.j(0,A.n(k.h(0,f0)),k)}j=A.v7(g1)
m=t.t
if(s){i=t.z
h=A.c([A.f(["name","name","dtype","String"],p,i),A.f(["name","cell","dtype","String"],p,i),A.f(["name","value","dtype",""],p,i)],m)}else{i=A.c([],m)
for(g=q.length,f=t.z,l=0;l<q.length;q.length===g||(0,A.p)(q),++l){k=q[l]
e=A.c([k],m)
if(B.b.q(j,k.h(0,f0))){d=k.h(0,"polars")
d=A.eL(d==null?k.h(0,"dtype"):d)
if(d==null)d=B.bG
c=d.length
b=0
for(;b<d.length;d.length===c||(0,A.p)(d),++b){a=d[b]
a0=a.a
a1=a.b
a=A.u(p,f)
a.j(0,f0,A.b(k.h(0,f0))+"."+a0)
a.j(0,"dtype",A.K0(a1))
a.j(0,"polars",a1)
a.j(0,"of",k.h(0,f0))
a.j(0,"field",a0)
if(k.h(0,"logic")!=null||J.i(k.h(0,f1),!0)||k.h(0,"expr")!=null)a.j(0,f1,!0)
e.push(a)}}B.b.v(i,e)}h=i}a2=new A.tn(g1)
a3=J.i(g0.h(0,e9),f2)||r
m=t.Y
i=m.a(g0.h(0,f1))
a4=i==null?e8:i.K(0,p,t.z)
i=a4==null
a5=!i
g=i?e8:a4.h(0,"group")
t.g.a(g)
a6=J.bm(g==null?B.l:g,p)
a7=A.H(i?e8:a4.h(0,"values"))
a8=J.i(g0.h(0,e9),f2)||a5
a9=A.H(g0.h(0,"members"))
b0=h.length
b1=a3&&g1.as!=null
g=g1.at
b2=g+(b1?1:0)
g=g1.as
if(g!=null){g.b=b0+(a8?1:0)
g.a=b2
g.d=a8?1:0
g.c=b1?1:0}b3=A.b(g1.c.a)+"|"+A.b(g0.h(0,f0))
b4=!g1.aM("nototals").q(0,b3)
b5=!g1.aM("nofilters").q(0,b3)
b6=!g1.aM("nofields").q(0,b3)
b7=new A.tr(g1,b3)
g=g1.w
g=m.a(g==null?e8:g.h(0,"layout"))
g=m.a(g==null?e8:g.h(0,g0.h(0,f0)))
b8=g==null?e8:g.K(0,p,t.z)
if(b8==null)b8=B.D
g=m.a(b8.h(0,"widths"))
b9=g==null?e8:g.K(0,p,t.z)
if(b9==null)b9=B.D
g=A.az(b8.h(0,"frozen"))
c0=g==null?e8:B.f.al(g)
if(c0==null)c0=0
c1=new A.qV(g1)
c2=new A.qU()
c3=new A.ts()
c4=new A.t1(r,a9)
c5=new A.t2(g1,s)
if(s)c6=B.aD
else{g=g1.k1
if(g!=null&&g.a[1]===g0.h(0,f0))g=g1.k1.a[3]
else{g=n.h(0,g1.dx)
g=A.a3(g==null?e8:g.h(0,"logic"))}f=A.c([],t.s)
for(e=q.length,l=0;l<q.length;q.length===e||(0,A.p)(q),++l){k=q[l]
if(!J.i(k.h(0,f0),g1.dx))f.push(A.n(k.h(0,f0)))}c6=A.FT(g1,g,f)}g=g1.k1
f=!1
if(g!=null)if(!s)if(g.a[1]===g0.h(0,f0)){g=g1.k2
g=g==null?e8:g.a
g=g===g1.k1.a[3]}else g=f
else g=f
else g=f
c7=g?g1.k2.b:e8
c8=new A.tm(g1)
c9=new A.tt(a8,g1,c2)
d0=new A.qW(b0,h,a2,j,a8,s,a7,a4,c8,g1,c5,c0,c1,a5,a6,g0,c9,c2,new A.t5(c3,g1,b0,h,q),c3,a3,r,c4)
g=t.h
f=A.c([],g)
if(a3)f.push(new A.h("add.row",e8,e8,B.d,e8,"+ Zeile",new A.q2(g1,c4),"Eine Zeile am Ende; in die leere Zeile unter der Tabelle zu tippen legt auch eine an",!1,!1,e8,e8,B.c))
if(a8){e=a5?"Eine berechnete Spalte (name = Formel) \xfcber die Zeilen der Auswertung":"Eine Spalte f\xfcr Daten oder eine berechnete; in den leeren Kopf rechts der Tabelle zu tippen legt auch eine an"
f.push(new A.h("add.column",e8,e8,B.d,e8,"+ Spalte \u2026",new A.q3(g1),e,!1,!1,e8,e8,B.c))}if(J.i(g0.h(0,e9),f2))f.push(new A.h("derive",e8,e8,B.d,e8,"PivotTable",new A.q4(g1,g0),"Fasst diese Tabelle zusammen und folgt ihr: Felder anhaken oder in \xbbZeilen\xab und \xbbWerte\xab ziehen, filtern, mit einer anderen Tabelle verbinden",!1,!1,e8,e8,B.c))
if(a3&&g1.db.a!==0)f.push(new A.h("rows.drop",e8,e8,B.d,e8,"\u2212 Zeilen ("+g1.db.a+")",new A.qf(g1),e8,!1,!1,e8,e8,B.c))
g=A.c([],g)
if(a3&&!r)g.push(new A.h("replace",e8,e8,B.d,e8,"Ersetzen \u2026",new A.qq(g1,n),"In den Daten der Tabelle suchen und ersetzen (die gew\xe4hlte Spalte, sonst alle)",!1,!1,e8,e8,B.c))
g.push(new A.h("save.view",e8,e8,B.d,e8,"Neue Ansicht \u2026",new A.qu(g1),"Filter und Sortierung unter einem Namen merken",!1,!1,e8,e8,B.c))
g.push(new A.h("table.to.excel",e8,e8,B.d,e8,"Als Excel-Datei \u2026",new A.qv(g1),"Diese Tabelle (die Zeilen der Ansicht) als Excel-Datei mit einer Excel-Tabelle",!1,!1,e8,e8,B.c))
g.push(new A.h("copy.table",e8,e8,B.d,e8,"Tabelle kopieren",new A.qw(g1,h,c3),"Die ganze Tabelle (die Zeilen der Ansicht) in die Zwischenablage, wie Excel sie einf\xfcgt",!1,!1,e8,e8,B.c))
g.push(new A.h("csv.excel",e8,e8,B.d,e8,"CSV f\xfcr Excel",new A.qx(g1),"Eine CSV-Datei, wie Excel auf Deutsch sie \xf6ffnet",!1,!1,e8,e8,B.c))
g.push(new A.h("csv",e8,e8,B.d,e8,"CSV (UTF-8)",new A.qy(g1),e8,!1,!1,e8,e8,B.c))
e=!r
if(e)g.push(new A.h("parquet",e8,e8,B.d,e8,"Parquet",new A.qz(g1),"Die Parquet-Datei mit ihrer Notiz",!1,!1,e8,e8,B.c))
B.b.v(f,g)
g=f.length
d=g1.cr
l=0
for(;l<f.length;f.length===g||(0,A.p)(f),++l){d1=f[l]
c=d1.a
if(c!=null)d.j(0,c,d1)
for(c=d1.d,a=c.length,b=0;b<c.length;c.length===a||(0,A.p)(c),++b){d2=c[b]
d3=d2.a
if(d3!=null)d.ho(d3,new A.q5(d2))}}if(a8&&!s){m=m.a(g0.h(0,"style"))
if(m==null)m=B.S
d4=m.K(0,p,t.X)
d5=J.i(d4.h(0,"banded"),!0)
d.j(0,f3,new A.h(f3,e8,e8,B.d,e8,(d5?"\u2611":"\u2610")+" Geb\xe4nderte Zeilen",new A.q6(g1,d4,d5),"Jede zweite Zeile leicht gef\xe4rbt; so steht es auch in der Excel-Datei",d5,!1,e8,e8,B.c))}d.j(0,f4,new A.h(f4,e8,e8,B.d,e8,(b4?"\u2611":"\u2610")+" Ergebniszeile",new A.q7(b7),"Unter der Tabelle die Summe jeder Zahlenspalte",b4,!1,e8,e8,B.c))
p=!s
if(p)d.j(0,f5,new A.h(f5,e8,e8,B.d,e8,(b5?"\u2611":"\u2610")+" Schaltfl\xe4che \xbbFilter\xab",new A.q8(b7),"Im Kopf jeder Spalte ein Feld zum Filtern",b5,!1,e8,e8,B.c))
if(a3&&e&&g1.gbD()!=="read")d.j(0,"dedupe",new A.h("dedupe",e8,e8,B.d,e8,"Duplikate entfernen",new A.q9(g1,g0),"Zeilen, die genau wie eine dar\xfcber sind, fallen weg; die erste bleibt",!1,!1,e8,e8,B.c))
if(a5){d.j(0,"fields",new A.h("fields",e8,e8,B.d,e8,(b6?"\u2611":"\u2610")+" Feldliste",new A.qa(b7),"\xdcber der PivotTable: woraus sie gemacht ist, je Gruppe und Werte",b6,!1,e8,e8,B.c))
d.j(0,f6,new A.h(f6,e8,e8,B.d,e8,"Aktualisieren",new A.qb(g1,a4),"Die PivotTable aus ihrer Quelle neu rechnen",!1,!1,e8,e8,B.c))
d.j(0,f7,new A.h(f7,e8,e8,B.d,e8,"Datenquelle \xe4ndern \u2026",new A.qc(g1,g0,a4),"Die Tabelle, aus der die PivotTable gemacht ist",!1,!1,e8,e8,B.c))}d6=a5?A.Hl(g1,g0,a4,a6,a7):B.d
m=d6.length
if(m!==0)d.j(0,"chart",new A.h("chart",e8,e8,d6,e8,"Diagramm \u25be",e8,"Die PivotTable als Diagramm \xfcber ihren Zeilen",!1,!1,e8,e8,B.c))
d7=!p||g1.dx==null?-1:B.b.bP(h,new A.qd(g1))
if(d7>=0)for(m=d0.$2(-1,d7),g=m.length,l=0;l<m.length;m.length===g||(0,A.p)(m),++l){d1=m[l]
f=d1.a
if(f!=null)d.ho(f,new A.qe(d1))}m=A.S(A.Hr(g1),t.j9)
B.b.v(m,A.Hj(g1))
B.b.v(m,A.H4(g1))
g=A.n(g0.h(0,f0))
f=g0.h(0,e9)
e=B.C.h(0,f)
f=e==null?A.b(f):e
e=g0.h(0,"sheet")
if(A.b(e==null?"":e).length===0)e=""
else{e=A.b(g0.h(0,"sheet"))
d=g0.h(0,"ref")
d=A.b(d==null?"":d).length===0?"":"!"+A.b(g0.h(0,"ref"))
d=" \xb7 "+e+d
e=d}d=a5?"Ergibt sich aus anderen Tabellen und folgt ihnen; ihre Zeilen \xe4ndert man dort":e8
c=g1.y.c
a=g1.at
d3=g1.ax
d8=a===d3
d9=""+d3+" "
if(d8)a=d9+(d3===1?f8:f9)
else{d3=d3===1?f8:f9
d3=""+a+" von "+(d9+d3)
a=d3}d3=d8?B.h:B.o
d8=t.T
d3=A.c([new A.m(g,B.o,e8,e8),new A.m(f+e,B.h,d,e8),new A.av(e8,e8,e8,!1,e8,e8,c,new A.qg(g1),"Suchen \u2026",e8,!1,!1,!1),new A.m(a,d3,e8,e8)],d8)
for(g=g1.y.a,g=new A.aF(g,A.t(g).i("aF<1,2>")).gD(0);g.m();){e0=g.d
d3.push(new A.h(e8,e8,e8,B.d,e8,e0.a+": "+e0.b+" \xd7",new A.qh(g1,e0),"Diesen Filter aufheben",!1,!1,e8,e8,B.c))}e1=A.Hd(g1,h)
if(typeof e1=="string")d3.push(new A.m(e1,B.h,"Die gew\xe4hlten Zellen",e8))
m.push(new A.O(B.j,d3,e8))
if(a5&&b6)B.b.v(m,A.H8(g1,g0))
else if(i)B.b.v(m,A.Hk(g1,g0))
i=i?e8:A.H5(g1,a4)
if(i!=null)m.push(i)
B.b.v(m,A.Ha(g1,n,c6))
e2=g1.dy
i=t.fe
e3=e8
g=!1
if(i.b(e2)){e4=e2.a
e3=e2.b
g=e3===g1.dx&&p}else e4=e8
if(g){g=A.bV(g1,e4)
g=g==null?e8:g.a.h(0,e3)
f=n.h(0,e3)
e5=A.F3(g,c3.$1(f==null?B.D:f))
if(i.b(e5)){e6=t.a.a(e5.a)
e7=t.bO.a(e5.b)
if(typeof e4!=="number")return e4.cL()
i=e7.length
g=i===1?f8:f9
g=A.c([new A.m(A.b(e3)+", Zeile "+(e4+1)+": "+(""+i+" "+g),B.o,e8,e8)],d8)
if(e7.length>50)g.push(B.dT)
if(g1.p1!=="inspect")g.push(new A.h("inspect.open",e8,e8,B.d,e8,"Bearbeiten \u2026",A.HR(g1),"Die Zeilen dieser Zelle neben den Daten \xe4ndern",!1,!1,e8,e8,B.c))
i=A.c([],t.G)
for(f=A.ap(e7,0,A.aL(50,"count",t.S),A.F(e7).c),e=f.$ti,f=new A.R(f,f.gl(0),e.i("R<Q.E>")),e=e.i("Q.E");f.m();){d=f.d
if(d==null)d=e.a(d)
c=A.c([],d8)
for(d=J.a1(d);d.m();)c.push(new A.m(d.gp(),B.c,e8,e8))
i.push(new A.aZ(c,!1))}B.b.v(m,A.c([new A.O(B.j,g,e8),new A.bi(e6,i,!1)],d8))}}i=g1.rx
if(i>0&&p){g=i===1?"Zeile verst\xf6\xdft":"Zeilen versto\xdfen"
f=g1.y.d
e=f?"Alle Zeilen zeigen":"Nur diese Zeilen zeigen"
m.push(new A.O(B.j,A.c([new A.m(""+i+" "+g+" gegen eine Regel einer Spalte (rot umrandet).",B.r,e8,e8),new A.h("only.broken",e8,e8,B.d,e8,e,new A.qi(g1),e8,f,!1,e8,e8,B.c)],d8),e8))}if(g1.p4&&p)B.b.v(m,new A.qA(a8,s,r,g0,q,c9,g1,c3).$0())
else{p=A.c([],t.iT)
for(o=A.aR(h,0,o),i=J.a1(o.a),g=o.b,o=new A.a4(i,g,A.t(o).i("a4<1>"));o.m();){f={}
e=o.c
e=e>=0?new A.C(g+e,i.gp()):A.W(A.af())
f.a=f.b=null
f.b=e.a
f.a=e.b
p.push(new A.qj(f,s,a2,g1,c3,a6,a7,a4,c8,c6,c5,a8,c9,b9,c1,b5).$0())}if(a8){o=!g1.gP()||A.c7(g1,g1.c.c)?"":". Danach arbeiten Sie ohne die Mappe weiter (es wird vorher gefragt)."
p.push(A.D9("",!1,e8,!0,B.z,e8,"",e8,new A.qk(g1),e8,new A.ql(),e8,"Neue Spalte: ihren Namen hier eintippen (mit \xbb= Formel\xab dahinter eine berechnete), oder einen Wert in eine ihrer Zellen"+o,"",B.d,e8))}o=g1.as
i=c0<b0?c0:0
g=o==null
f=!g
e=!f||!a3||r?e8:new A.qm(g1,b0,h)
g=g?e8:new A.qn(g1,b0,h,c3)
f=!f||!a3||r?e8:new A.qo(g1,b0,h)
d=A.c([],t.bZ)
for(c=h.length,l=0;l<h.length;h.length===c||(0,A.p)(h),++l)d.push(new A.qp(b4,g1,h[l]).$0())
if(a8)d.push(B.a6)
m.push(A.BR(new A.pO(b0,g1,h,a3,c2,r,c5,c4,new A.qT(c3),s,n,g0,c3,c7,a4),p,g,new A.qr(g1),e,d,b1,i,new A.qs(g1,a3),d0,e8,o,f,b2,new A.qt(g1)))}return m},
er(a,b,c){return A.Hf(a,b,c)},
Hf(a,b,c){var s=0,r=A.z(t.H),q,p,o
var $async$er=A.A(function(d,e){if(d===1)return A.w(e,r)
for(;;)switch(s){case 0:p={}
p.a=c
c=p.a=B.a.A(c)
o=c.length===0
if(o)e=o
else{s=3
break}s=4
break
case 3:o=c===b
if(o)e=o
else{s=5
break}s=6
break
case 5:s=7
return A.j(A.c8(a),$async$er)
case 7:e=!e
case 6:case 4:if(e){s=1
break}if(a.dx===b)a.dx=c
s=8
return A.j(a.M("rename_column",A.f(["region",a.c.c,"name",b,"to",c],t.N,t.z),new A.uh(p,b)),$async$er)
case 8:case 1:return A.x(q,r)}})
return A.y($async$er,r)},
dC(a,b,c){var s=0,r=A.z(t.H),q
var $async$dC=A.A(function(d,e){if(d===1)return A.w(e,r)
for(;;)switch(s){case 0:s=3
return A.j(A.c8(a),$async$dC)
case 3:if(!e){s=1
break}s=4
return A.j(a.M("move_column",A.f(["region",a.c.c,"name",b,"at",c],t.N,t.z),new A.ue(b)),$async$dC)
case 4:case 1:return A.x(q,r)}})
return A.y($async$dC,r)},
Hd(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g=null,f=a.as
if(f!=null){s=f.x
s=s==null||s.N(0,f.w)}else s=!0
if(s)return g
s=f.gcD().a
r=s[0]
q=s[1]
p=s[2]
o=s[3]
if(q-r>5000)return g
s=A.c([],t.g2)
for(n=t.P,m=a.z,l=r;l<=q;++l){k=p
for(;;){if(!(k<=o&&k<b.length))break
j=m.h(0,B.e.ai(l,300))
i=g
if(!(j==null)){j=A.f8(j.a,B.e.an(l,300),n)
if(!(j==null)){if(!(k>=0&&k<b.length))return A.e(b,k)
j=J.aa(j,b[k].h(0,"name"))
i=j}}if(typeof i=="number")s.push(i);++k}}if(s.length===0)return g
h=B.b.aU(s,0,new A.uf(),t.n)
return"Summe "+A.aB(h)+" \xb7 Mittel "+A.aB(h/s.length)+" \xb7 Anzahl "+s.length},
Hj(a){var s,r,q,p,o,n,m,l=null,k=a.w,j=A.H(k==null?l:k.h(0,"newer"))
k=a.w
k=k==null?l:k.h(0,"outside")
t.Y.a(k)
s=new A.uT()
r=t.T
q=A.c([],r)
for(p=j.length,o=0;o<j.length;j.length===p||(0,A.p)(j),++o){n=j[o]
q.push(new A.O(B.j,A.c([new A.m(A.b(n.h(0,"file"))+" wurde ge\xe4ndert",B.r,"Die Datei, aus der die Daten kommen, ist neuer als die Daten hier",l),new A.h("refresh.newer",l,l,B.d,l,"Daten aktualisieren \u2026",new A.uQ(a,n),l,!1,!1,l,l,B.c)],r),l))}if(k!=null){p=A.c([],t.s)
for(m=J.a1(t.j.a(k.h(0,"files")));m.m();)p.push("\xbb"+A.b(s.$1(m.gp()))+"\xab")
r=A.c([new A.m("Au\xdferhalb der App ge\xe4ndert: "+B.b.B(p,", "),B.r,"Ein anderes Programm hat diese Daten geschrieben",l),new A.h("keep.outside",l,l,B.d,l,"\xc4nderung behalten",new A.uR(a),l,!1,!1,l,l,B.c)],r)
if(J.i(k.h(0,"discard"),!0))r.push(new A.h("discard.outside",l,l,B.d,l,"\xc4nderung verwerfen",new A.uS(a),l,!1,!1,l,l,B.c))
else r.push(B.ez)
q.push(new A.O(B.j,r,l))}return q},
He(a){var s
A:{if("columns"===a){s="Sie verteilt Werte auf Spalten"
break A}if("calculated"===a){s="Sie hat berechnete Felder oder Elemente"
break A}if("filtered"===a){s="Sie zeigt nur einen Teil der Zeilen (Filter)"
break A}if("grouped"===a){s="Sie fasst Datumswerte oder Zahlen zu Gruppen zusammen"
break A}if("shown_as"===a){s="Sie zeigt Werte als Anteile oder Differenzen"
break A}if("source"===a){s="Ihre Daten kommen aus einer anderen Datei oder Abfrage"
break A}if("no_table"===a){s="Ihre Daten sind hier keine Tabelle"
break A}s=B.a.E(a,"function ")
if(s){s="Sie fasst Werte mit \u203a"+B.a.O(a,9)+"\u2039 zusammen"
break A}s="Sie ist hier nicht nachzubauen"
break A}return s},
H4(b1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=null,b0="name"
if(!b1.gP()||b1.aM("closed").q(0,b1.c.a))return B.M
s=A.jG(b1)
r=b1.c.a
r.toString
q=B.a.Y(B.b.ga7(B.a.az(r,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")
for(r=A.H(b1.w.h(0,"tables")),p=r.length,o=a9,n=0;n<r.length;r.length===p||(0,A.p)(r),++n){m=r[n]
for(l=A.H(m.h(0,"columns")),k=l.length,j=0;j<l.length;l.length===k||(0,A.p)(l),++j){i=l[j]
if(o==null&&i.h(0,"logic")!=null&&J.i(i.h(0,"state"),"kept"))o=new A.C(A.n(m.h(0,b0)),i)}}h=t.Q.a(b1.w.h(0,"arrival"))
r=h==null
p=A.az(r?a9:h.h(0,"same"))
g=p==null?a9:B.f.al(p)
if(g==null)g=0
p=A.az(r?a9:h.h(0,"different"))
f=p==null?a9:B.f.al(p)
if(f==null)f=0
p=t.P
e=A.a_(A.H(r?a9:h.h(0,"first_different")),p)
if(r)d="Noch nicht mit Excel verglichen."
else if(f===0){if(g===0)l="Keine Formel zum Vergleichen."
else l=(g===1?"Der berechnete Wert stimmt":"Alle "+A.b0(g)+" berechneten Werte stimmen")+" mit Excel \xfcberein."
d=l}else{l=(f===1?"Ein Wert weicht":A.b0(f)+" Werte weichen")+" von Excel ab."
d=l}l=A.az(r?a9:h.h(0,"charts"))
c=l==null?a9:B.f.al(l)
if(c==null)c=0
l=A.az(r?a9:h.h(0,"pivots"))
b=l==null?a9:B.f.al(l)
if(b==null)b=0
l=A.az(r?a9:h.h(0,"queries"))
a=l==null?a9:B.f.al(l)
if(a==null)a=0
l=A.c([],t.s)
if(c>0){k=c===1?"Diagramm":"Diagramme"
l.push(""+c+" "+k)}if(b>0){k=b===1?"Pivot-Tabelle":"Pivot-Tabellen"
l.push(""+b+" "+k)}if(J.i(r?a9:h.h(0,"macros"),!0))l.push("Makros")
if(a>0){k=a===1?"Abfrage":"Abfragen"
l.push(""+a+" "+k)}a0=A.H(r?a9:h.h(0,"functions"))
a1=B.b.aU(a0,0,new A.oF(),t.S)
k=A.c2(t.N)
for(a2=a0.length,n=0;n<a0.length;a0.length===a2||(0,A.p)(a0),++n){a3=A.b(a0[n].h(0,"why"))
a3=A.k3(a3,"function ","",0)
a4=A.q("^_XLFN\\.(_XLWS\\.)?",!0,!1,!1)
k.t(0,A.a6(a3,a4,""))}a5=k.B(0,", ")
k=f>0?B.r:B.c
a2=A.H(b1.w.h(0,"tables")).length
a3=a2===1?"Tabelle":"Tabellen"
a4=A.CG(s.a,s.b,"")
if(r)a6=""
else{a6=A.az(h.h(0,"not_compared"))
a6=" ("+A.b0(a6==null?0:a6)+" ohne gespeicherten Wert oder nicht gerechnet)"}a7=t.T
a6=A.c([new A.m("Aus "+q+":",B.o,a9,a9),new A.m(d,k,""+a2+" "+a3+". "+a4+" Verglichen werden die Werte, die Excel in der Datei gespeichert hat, mit denen, die hier gerechnet werden"+a6+".",a9)],a7)
if(e!=null)a6.push(new A.h("show.off",a9,a9,B.d,a9,"zeigen",new A.oG(b1,e),"Zur ersten Zelle, die abweicht",!1,!0,a9,a9,B.c))
if(l.length!==0)a6.push(new A.m("Die Mappe enth\xe4lt "+B.b.B(l,", ")+": Sie bleiben in der Mappe und kommen beim Speichern als Excel-Datei wieder mit.",B.h,a9,a9))
l=A.H(r?a9:h.h(0,"pivot_tables"))
k=l.length
a2=t.f
n=0
for(;n<l.length;l.length===k||(0,A.p)(l),++n){a8=l[n]
if(a2.b(a8.h(0,"spec"))){r=A.b(a8.h(0,b0))
a6.push(new A.h("pivot."+A.b(a8.h(0,b0)),a9,a9,B.d,a9,"PivotTable \u203a"+r+"\u2039 hier \xf6ffnen",new A.oH(b1,a8),"Eine Auswertung von \xbb"+A.b(a8.h(0,"table"))+"\xab mit denselben Zeilen und Werten. Sie folgt den Daten; die Pivot-Tabelle bleibt in der Mappe.",!1,!0,a9,a9,B.c))}else a6.push(new A.m("Pivot \u203a"+A.b(a8.h(0,b0))+"\u2039 bleibt in der Mappe: "+A.He(A.b(a8.h(0,"why")))+".",B.h,a9,a9))}if(a1>0){r=a1===1?"Zelle benutzt":"Zellen benutzen"
a6.push(new A.m(""+a1+" "+r+" Funktionen, die hier nicht gerechnet werden ("+a5+"): Ihre Werte bleiben, wie Excel sie gespeichert hat.",B.h,a9,a9))}r={}
r.a=r.b=null
if(t.fe.b(o)){r.b=o.a
r.a=p.a(o.b)
a6.push(new A.h("show",a9,a9,B.d,a9,"zeigen",new A.oI(r,b1),"Zur ersten Formel, die \xfcber die Excel-Mappe rechnet, mit dem Grund",!1,!0,a9,a9,B.c))}a6.push(B.K)
a6.push(new A.h("detach",a9,a9,B.d,a9,"Ohne Mappe weiter \u2026",new A.oJ(b1),"Sagt zuerst, was aus den Formeln wird. Danach sind die Daten mit ihren Formeln das Dokument.",!1,!1,a9,a9,B.c))
a6.push(new A.h("close",a9,a9,B.d,a9,"\xd7",new A.oK(b1),"Diese Zeile schlie\xdfen",!1,!1,a9,a9,B.c))
return A.c([new A.O(B.j,a6,a9)],a7)},
Ha(a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=null,b="logic",a="^\\s*=?\\s*\\(?pl\\.",a0="held_rows",a1=a3.dx,a2=a4.h(0,a1)
if(a1==null||a2==null)return B.bN
s=A.a3(a2.h(0,b))
r=t.g.a(a2.h(0,"reads"))
if(r==null)r=B.l
q=a3.fr
p=a3.id
if(p!=null){o=p.a
o=o[0]===a3.c.c&&o[1]===a1}else o=!1
p=o?p:c
o=s!=null
if(o){n=A.q(a,!0,!1,!1)
m="= "+(n.b.test(s)||B.a.q(s,"pl.col(")?s:A.bl(s,a3.gah(),!0,!0))}else m=""
n=a3.k1
if(n!=null){n=n.a
l=n[1]===a3.c.c&&n[2]===a1}else l=!1
n=p==null
k=n?c:p.a[2]
if(k==null)k=m
j=a3.k3
i=l?new A.u6(a3,m):c
h=!(!a3.gP()||A.c7(a3,a3.c.c))?"keine Formel (Daten) \u2013 eine Formel eintragen, z. B. = [@qty]*[@price]":'Daten \u2013 eine Formel eintragen, z. B. = menge*preis, = SUMMEWENN(Andere[schl\xfcssel]; schl\xfcssel; Andere[wert]) oder ein Polars-Ausdruck: pl.col("menge").cum_sum()'
g=t.T
h=A.c([new A.m(a1,B.o,c,c),new A.av(new A.u7(a3,a1,m),j,i,!1,c,new A.u8(a3),k,new A.u9(a3,a1),h,c,!0,!0,!0)],g)
if(l)B.b.v(h,A.FR(a3,m))
else{k=A.c([],g)
if(J.i(a2.h(0,"state"),"kept")){if(!a3.gP()||A.c7(a3,a3.c.c))j="nicht berechnet"
else{j=a3.w
j=J.i(j==null?c:j.h(0,"pending"),!0)?"wartet auf die Mappe":"rechnet \xfcber die Excel-Mappe"}if(!(!a3.gP()||A.c7(a3,a3.c.c))){i=a3.w
i=J.i(i==null?c:i.h(0,"pending"),!0)}else i=!0
i=i?B.P:B.h
k.push(new A.m(j,i,A.cf(a2.h(0,"why")),c))}else if(o&&a2.h(0,a0)!=null){j=A.J(a2.h(0,a0))
if(!a3.gP()||A.c7(a3,a3.c.c))j=(j===1?"1 Zeile":""+j+" Zeilen")+" nicht berechnet"
else j=(j===1?"1 Zeile rechnet":""+j+" Zeilen rechnen")+" \xfcber die Excel-Mappe"
k.push(new A.m(j,B.P,A.cf(a2.h(0,"held_why")),c))}else if(o)k.push(B.aQ)
if(o&&a3.gP())k.push(new A.h("as.polars",c,c,B.d,c,"als Polars",new A.ua(a3),"Zeigt unter der Formel, wie Polars sie schreibt (so steht sie im Programm)",a3.cp,!1,c,c,B.c))
j=J.ad(r)
if(j.gV(r)){i=A.c([B.dQ],g)
for(j=j.gD(r);j.m();){f=j.gp()
i.push(A.DR(a3,A.b(f),a5.h(0,A.b(f))))}k.push(new A.O(B.x,i,c))}if(q!=null){if(q.h(0,b)!=null){j=q.h(0,b)
i=A.b(j)
e=A.q(a,!0,!1,!1)
j="diese Zeile: = "+(e.b.test(i)||B.a.q(i,"pl.col(")?A.b(j):A.bl(A.b(j),a3.gah(),!0,!0))}else j="diese Zeile: fester Wert"
k.push(new A.m(j,B.h,c,c))}B.b.v(h,k)}k=A.c([new A.O(B.Y,h,c)],g)
j=!l
if(j&&!n)k.push(new A.O(B.j,A.c([new A.m("Nicht \xfcbernommen: "+p.a[3],B.r,c,c)],g),c))
if(j&&a3.cp&&o&&a3.gP()){o=a3.eu
d=o==null?c:o.h(0,A.b(a3.c.c)+"/"+a1)
A:{if(d==null){o=B.ci
break A}o=J.i(d.h(0,"how"),"rest")
if(o){o=new A.O(B.j,A.c([new A.m("Noch nicht in Polars: "+A.cf(d.h(0,"reason")),B.r,c,c)],g),c)
break A}o=new A.m(A.b(d.h(0,"code")),B.a4,c,c)
break A}k.push(o)}return k},
jh(a){return A.Hc(a)},
Hc(a){var s=0,r=A.z(t.H),q=1,p=[],o,n,m,l,k,j,i,h,g,f
var $async$jh=A.A(function(b,c){if(b===1){p.push(c)
s=q}for(;;)switch(s){case 0:q=3
l=t.N
o=A.u(l,t.P)
g=A
f=J
s=6
return A.j(a.T("polars",A.f(["store",a.c.a],l,t.z)),$async$jh)
case 6:l=g.H(f.aa(c,"items")),k=l.length,j=0
case 7:if(!(j<l.length)){s=9
break}n=l[j]
J.aM(o,A.b(J.aa(n,"region"))+"/"+A.b(J.aa(n,"name")),n)
case 8:l.length===k||(0,A.p)(l),++j
s=7
break
case 9:a.shm(o)
q=1
s=5
break
case 3:q=2
h=p.pop()
m=A.ae(h)
a.shm(B.bZ)
a.aa(A.b(m),!0)
s=5
break
case 2:s=1
break
case 5:return A.x(null,r)
case 1:return A.w(p.at(-1),r)}})
return A.y($async$jh,r)},
c9(a,b,c,d){return A.Hi(a,b,c,d)},
Hi(a,b,c,d){var s=0,r=A.z(t.H),q=1,p=[],o,n,m,l,k,j,i,h
var $async$c9=A.A(function(e,f){if(e===1){p.push(f)
s=q}for(;;)switch(s){case 0:k=B.a.A(B.a.Y(B.a.A(d),A.q("^=",!0,!1,!1),""))
j=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
i=j.b.test(k)||B.a.q(k,"pl.col(")?k:A.Be(k,a.gah())
q=3
o=A.u(t.N,t.z)
J.aM(o,"store",a.c.a)
J.k7(o,a.ec(a.c.a))
J.aM(o,"region",b)
J.aM(o,"name",c)
if(J.as(i)!==0)J.aM(o,"logic",i)
s=6
return A.j(a.T("set_logic",o),$async$c9)
case 6:n=f
a.id=null
a.a9(a.bl(n))
q=1
s=5
break
case 3:q=2
h=p.pop()
m=A.ae(h)
a.id=new A.hc([b,c,d,A.b(m)])
s=5
break
case 2:s=1
break
case 5:o=a.ok
if(o!=null)o.bf()
a.k3=null
a.sbX(null)
a.k1=null
s=7
return A.j(a.a3(),$async$c9)
case 7:return A.x(null,r)
case 1:return A.w(p.at(-1),r)}})
return A.y($async$c9,r)},
DR(a,b,c){var s,r,q,p=A.q("^(.+?)(\\.|\\[)",!0,!1,!1).W(b)
if(p==null)s=null
else{p=p.b
if(1>=p.length)return A.e(p,1)
s=p[1]}p=a.gag()
r=A.F(p)
q=A.a_(new A.r(p,r.i("v(1)").a(new A.ug(s)),r.i("r<1>")),t.P)
if(q==null)p=new A.m(b,B.af,null,c)
else{p=a.c
p=a.ja(b,new A.a5(p.a,p.b,A.n(q.h(0,"name"))),B.af)}return p},
Hq(a){return a.k(new A.vC(a))},
DV(a){return new A.vG(a)},
Hs(a){return new A.vE(a)},
jv(a){return!a.gP()||a.aM("confirmed").q(0,a.c.a)},
DW(a){return B.b.aO(a.gag(),new A.vH())},
DX(a){var s,r=null,q=A.c([new A.h("start",r,r,B.d,r,"Alle Dateien",new A.vK(a),"Alle Mappen und Datens\xe4tze des Ordners; hier kommt Neues dazu",!1,!1,r,r,B.c)],t.h)
if(a.w!=null)s=a.c.b===B.i||a.gP()
else s=!1
if(s){s=a.gP()?"Die Mappe in ihrer urspr\xfcnglichen Form mit den Daten von jetzt (Strg/\u2318 S)":"Jede Tabelle ein Blatt mit einer Excel-Tabelle, Formeln, wo Excel sie haben kann"
q.push(new A.h("to.excel",r,r,B.d,r,"Speichern unter \u2026",new A.vL(a),s,!1,!1,r,r,B.c))}if(a.gP())q.push(new A.h("detach",r,r,B.d,r,"Ohne Mappe weiter \u2026",new A.vM(a),"Die Daten mit ihren Formeln sind von da an das Dokument: Tabellen und Spalten lassen sich anlegen, umbenennen und l\xf6schen. Die Mappe wird nicht mehr gebraucht.",!1,!1,r,r,B.c))
return q},
vs(a){var s=0,r=A.z(t.H),q,p,o,n
var $async$vs=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:n=a.c.a
n.toString
a.bd("confirmed",n,!0)
a.e=!1
n=a.gag()
q=A.F(n)
q=new A.r(n,q.i("v(1)").a(new A.vt()),q.i("r<1>")).gl(0)
n=q===1?"Tabelle":"Tabellen"
a.a9(""+q+" "+n+" \xfcbernommen: Sie sind jetzt Ihre Datenbank. Als N\xe4chstes: auswerten (Einf\xfcgen \u203a PivotTable).")
n=a.gag()
q=A.F(n)
p=t.P
o=A.a_(new A.r(n,q.i("v(1)").a(new A.vu()),q.i("r<1>")),p)
if(o==null)o=A.a_(a.gag(),p)
n=a.c
s=2
return A.j(a.ao(new A.a5(n.a,B.i,A.a3(o==null?null:o.h(0,"name")))),$async$vs)
case 2:return A.x(null,r)}})
return A.y($async$vs,r)},
Ht(a){return new A.vF(a)},
Ho(a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=null,c="PivotTable",b="name",a="derived",a0=a4.gag(),a1=A.F(a0),a2=a1.i("r<1>"),a3=A.S(new A.r(a0,a1.i("v(1)").a(new A.vv()),a2),a2.i("o.E"))
a0=a4.gag()
a1=A.F(a0)
a2=a1.i("r<1>")
s=A.S(new A.r(a0,a1.i("v(1)").a(new A.vw()),a2),a2.i("o.E"))
a0=a4.w
a0=a0==null?d:a0.h(0,"folder")
r=A.b(a0==null?"":a0)
a0=a3.length
a1=a0===1?"Tabelle":"Tabellen"
a2=s.length
if(a2===0)a2=""
else{q=a2===1?c:"PivotTables"
q=" und "+(""+a2+" "+q)
a2=q}q=r.length===0
p=q?"":" "+r
o=t.T
p=A.c([B.en,new A.m(""+a0+" "+a1+a2+", jede als Datei im Ordner"+p+". Andere Programme lesen sie dort (Python, DuckDB, Power BI: Sie finden die Tabellen in catalog.json, f\xfcr DuckDB in connect.sql).",B.c,d,d)],o)
if(a4.gP()&&!A.jv(a4))B.b.v(p,A.c([B.eC,new A.O(B.j,A.c([new A.h("confirm.all",d,d,B.d,d,"Alle \xfcbernehmen",new A.vx(a4),"Die erkannten Tabellen als Ihre Datenbank \xfcbernehmen",!1,!1,d,d,B.c),B.dl],o),d)],o))
a0=A.c([],t.G)
for(a1=a4.gag(),a2=a1.length,n=a4.cy,m=t.f,l=0;l<a1.length;a1.length===a2||(0,A.p)(a1),++l){k=a1[l]
j=a4.fQ(A.b(k.h(0,b)),new A.a5(a4.c.a,B.i,A.b(k.h(0,b))),"Die Tabelle zeigen")
if(k.h(0,a)!=null)i=c
else{i=k.h(0,"kind")
h=B.C.h(0,i)
i=h==null?A.b(i):h}h=a4.c
g=a4.w
h=n.h(0,A.b(h.a)+"|"+A.b(g==null?d:g.h(0,"version"))+"|"+A.b(k.h(0,b)))
h=A.b(h==null?"":h)
g=A.H(k.h(0,"columns")).length
if(k.h(0,a)!=null)f="aus "+A.b(m.a(k.h(0,a)).h(0,"source"))
else{f=k.h(0,"sheet")
f=A.b(f==null?"":f)
e=k.h(0,"ref")
f+=A.b(e==null?"":e).length===0?"":"!"+A.b(k.h(0,"ref"))}f=A.c([j,new A.m(i,B.h,d,d),new A.m(h,B.c,d,d),new A.m(""+g,B.c,d,d),new A.m(f,B.h,d,d)],o)
j=a4.w
i=!1
if(J.i(j==null?d:j.h(0,"workbook"),!0))if(J.i(k.h(0,"kind"),"table")){j=k.h(0,"ref")
j=A.b(j==null?"":j).length!==0}else j=i
else j=i
if(j)f.push(new A.h("table.change",d,d,B.d,d,"\xc4ndern \u2026",new A.vy(a4,k),"Wo die Daten dieser Tabelle stehen, anders angeben",!1,!1,d,d,B.c))
else f.push(B.G)
a0.push(new A.aZ(f,!1))}p.push(new A.bi(B.bm,a0,!1))
if(!q)p.push(new A.h("show.folder",d,d,B.d,d,"Ordner zeigen",new A.vz(a4,r),"Der Ordner mit den Dateien der Tabellen",!1,!1,d,d,B.c))
return p},
Hp(a){var s,r,q,p,o,n,m,l=null,k=A.u(t.u,t.q)
for(s=A.DX(a),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
k.j(0,p.a,p)}s=t.T
r=A.c([new A.h("file.back",l,l,B.d,l,"\u2190 Zur\xfcck",A.Hs(a),"Zur\xfcck zu den Daten",!1,!1,l,l,B.c)],s)
if(a.w!=null){o=A.c([B.dD],s)
B.b.v(o,A.Ho(a))
if(a.gP()){n=a.c.a
n.toString
n=A.c([B.dp,new A.m("Die Daten kommen aus "+B.a.Y(B.b.ga7(B.a.az(n,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")+". Die Datei selbst bleibt, wie sie war; ihre Formeln rechnen hier mit.",B.c,l,l)],s)
m=k.h(0,"detach")
if(m!=null)n.push(m)
B.b.v(o,n)}o.push(B.dU)
o.push(B.eA)
o.push(new A.h("file.history",l,l,B.d,l,"Versionsverlauf",new A.vA(a),"Die \xc4nderungen bisher, neben den Daten",!1,!1,l,l,B.c))
o.push(B.dR)
n=k.h(0,"to.excel")
if(n!=null)o.push(n)
B.b.v(r,o)}r.push(B.ee)
k=k.h(0,"start")
if(k!=null)r.push(k)
r.push(B.dh)
r.push(B.et)
if(a.gP())r.push(new A.h("file.program",l,l,B.d,l,"Programm",new A.vB(a),"Die Formeln als Python-Projekt auf Polars",!1,!1,l,l,B.c))
return A.c([new A.O(B.w,r,l)],s)},
Hr(a){var s,r,q,p,o=null,n=!0
if(a.w!=null)if(a.gbD()!=="read")if(!a.aM("steps").q(0,a.c.a))n=A.jv(a)&&A.DW(a)
if(n)return B.M
s=a.cr.h(0,"derive")
n=a.gP()?"Mappe ge\xf6ffnet":"Daten da"
r=t.T
n=A.c([B.dJ,new A.m("\u2460 "+n+" \u2713",B.h,o,o)],r)
if(A.jv(a))n.push(B.dE)
else n.push(new A.h("step.confirm",o,o,B.d,o,"\u2461 Tabellen best\xe4tigen",A.DV(a),"Sehen, welche Tabellen erkannt wurden, und sie \xfcbernehmen",!1,!1,o,o,B.c))
if(A.DW(a))n.push(B.di)
else{if(!A.jv(a))q=o
else q=s==null?o:s.r
if(!A.jv(a))p="Zuerst die Tabellen \xfcbernehmen"
else p=s==null?"Zuerst eine Tabelle mit Daten zeigen":"Eine PivotTable aus dieser Tabelle: zusammengefasst je Wert einer Spalte"
n.push(new A.h("step.pivot",o,o,B.d,o,"\u2462 PivotTable einf\xfcgen",q,p,!1,!1,o,o,B.c))}n.push(B.K)
n.push(new A.h("steps.close",o,o,B.d,o,"\xd7",new A.vD(a),"Diese Zeile nicht mehr zeigen",!1,!1,o,o,B.c))
return A.c([new A.O(B.j,n,o)],r)},
jy(a){var s=0,r=A.z(t.H),q,p,o,n,m,l
var $async$jy=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:m=a.w
m=m==null?null:m.h(0,"undo")
t.g.a(m)
p=m==null?B.l:m
m=a.w
m=A.a_(A.H(m==null?null:m.h(0,"steps")),t.P)
m=m==null?null:J.aa(m,"by")
o=A.b(m==null?"":m)
m=J.ad(p)
if(m.gJ(p)){s=1
break}n=a.aT
l=n!=null
if(l){s=3
break}else c=l
s=4
break
case 3:l=o.length!==0
if(l){s=5
break}else c=l
s=6
break
case 5:l=o!==n
if(l){s=7
break}else c=l
s=8
break
case 7:s=9
return A.j(a.b.au("Das nimmt die \xc4nderung von "+o+" zur\xfcck: "+A.bo(m.gC(p))+". Zur\xfccknehmen?"),$async$jy)
case 9:c=!c
case 8:case 6:case 4:if(c){s=1
break}s=10
return A.j(a.M("undo",A.u(t.N,t.z),new A.xd()),$async$jy)
case 10:case 1:return A.x(q,r)}})
return A.y($async$jy,r)},
HI(a){return new A.xg(a)},
Hw(a){var s=null
return new A.h("legend",s,s,B.d,s,"?",new A.vY(a),"Was die Zeichen und Farben bedeuten",a.p1==="legend",!1,s,s,B.c)},
Hu(a){var s,r,q,p,o,n,m,l,k,j=null,i="\\.store$",h=a.r,g=A.H(h==null?j:h.h(0,"stores"))
h=a.w
h=h==null?j:h.h(0,"undo")
s=t.g
s.a(h)
r=h==null?B.l:h
h=a.w
q=s.a(h==null?j:h.h(0,"redo"))
if(q==null)q=B.l
h=a.c.a
p=h==null?j:B.a.Y(B.b.ga7(B.a.az(h,A.q("[/\\\\]",!0,!1,!1))),A.q(i,!0,!1,!1),"")
h=A.c([],t.L)
for(s=g.length,o=0;o<g.length;g.length===s||(0,A.p)(g),++o){n=g[o]
m=A.n(n.h(0,"name"))
l=A.n(n.h(0,"name"))
k=A.q(i,!0,!1,!1)
l=A.k3(l,k,"",0)
h.push(new A.C(m,l+(J.i(n.h(0,"workbook"),!0)?"":" (nur Daten)")))}if(a.c.a!=null&&!B.b.aO(g,new A.vR(a))){s=a.c.a
s.toString
p.toString
h.push(new A.C(s,p))}h=A.c([B.dL,new A.bE(h,a.c.a,new A.vS(a),"Daten \u2026"),A.FM(a)],t.T)
if(a.w!=null){s=a.c.b
s=s===B.A||s===B.F}else s=!1
if(s)h.push(new A.m(a.c.b===B.A?"Formeln im \xdcberblick":"Als Python-Programm auf Polars",B.o,j,j))
h.push(B.K)
if(a.w!=null&&a.xr.length!==0)h.push(new A.m("Auch hier: "+B.b.B(a.xr,", "),B.h,"Sieht sich diese Daten gerade auch an; was sie \xe4ndern, erscheint hier",j))
if(a.w!=null){s=a.gP()?" Die Datei "+A.b(p)+" bleibt, wie sie war.":""
m=a.bN
m=m==null?"":" Als Excel-Datei gespeichert: "+m.a+", "+A.kn(B.e.ai(m.c.a,1000))+"."
h.push(new A.m("Gespeichert",B.h,"Jede \xc4nderung ist sofort gespeichert."+s+m,j))}if(a.w!=null&&a.bN!=null)h.push(new A.h(j,j,j,B.d,j,a.bN.a,new A.vT(a),"Die Excel-Datei, die eben geschrieben wurde",!1,!0,j,j,B.c))
if(a.gcQ())h.push(B.dF)
if(a.gcQ())h.push(new A.h("run.stale",j,j,B.d,j,"Jetzt rechnen",new A.vU(a),"Alles so rechnen, wie Excel es tut (F9)",!1,!1,j,j,B.c))
if(a.w!=null){s=J.ad(r)
m=s.gJ(r)?j:new A.vV(a)
h.push(new A.h("undo",j,j,B.d,j,"\u21b6 R\xfcckg\xe4ngig",m,s.gJ(r)?"Nichts zur\xfcckzunehmen":"Zur\xfccknehmen: "+A.bo(s.gC(r))+" (Strg/\u2318 Z)",!1,!1,j,j,B.c))}if(a.w!=null){s=J.ad(q)
m=s.gJ(q)?j:new A.vW(a)
h.push(new A.h("redo",j,j,B.d,j,"\u21b7 Wiederholen",m,s.gJ(q)?"Nichts zu wiederholen":"Wiederholen: "+A.bo(s.gC(q))+" (Strg/\u2318 Y)",!1,!1,j,j,B.c))}return h},
HG(a){return new A.xe(a)},
Hz(b2){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=null,b="Ausrichtung",a="table.banded",a0="Tabelle \u2026",a1="insert.table",a2="PivotTable",a3="Daten",a4="Daten aktualisieren \u2026",a5="name",a6="Programm",a7="table.totals",a8="Exportieren",a9="table.to.excel",b0="csv.excel",b1="Anzeigen"
if(b2.w==null)return c
s=b2.c.b===B.i&&b2.gZ()!=null
r=s?"Gilt f\xfcr die Tabelle, die gezeigt wird.":"Zuerst eine Tabelle zeigen (Register unten)."
q=new A.w6(b2)
p=new A.wo(b2)
o=b2.r
o=A.H(o==null?c:o.h(0,"files"))
n=A.F(o)
o=A.S(new A.r(o,n.i("v(1)").a(new A.w7(b2)),n.i("r<1>")),t.P)
n=b2.r
n=A.H(n==null?c:n.h(0,"files"))
m=A.F(n)
B.b.v(o,new A.r(n,m.i("v(1)").a(new A.w8(b2)),m.i("r<1>")))
l=A.ap(o,0,A.aL(6,"count",t.S),A.F(o).c).b7(0)
o=A.DV(b2)
m=t.T
n=A.c([q.$3("copy.table","Tabelle kopieren",r)],m)
k=A.c([q.$2("align",b)],m)
j=A.c([q.$3("format","Zahlenformat","Zuerst eine Spalte mit Zahlen w\xe4hlen.")],m)
i=A.c([q.$2("cond.format","Bedingte Formatierung")],m)
h=p.$1(a)
if(h!=null)i.push(h)
h=A.c([q.$3("add.row","+ Zeile",r),q.$3("rows.drop","\u2212 Zeilen","Zuerst Zeilen w\xe4hlen: auf ihre Nummer links klicken (mit Umschalt mehrere)."),q.$2("insert.left","Spalte links einf\xfcgen \u2026"),q.$2("insert.right","Spalte rechts einf\xfcgen \u2026"),q.$2("drop.column","Spalte l\xf6schen")],m)
g=A.c([q.$2("sort.up","Von A bis Z sortieren"),q.$2("sort.down","Von Z bis A sortieren")],m)
f=p.$1("unsort")
if(f!=null)g.push(f)
f=p.$1("unfilter")
if(f!=null)g.push(f)
g.push(q.$3("replace","Ersetzen \u2026",r))
f=t.bW
g=A.c([new A.ai("Zwischenablage",n),new A.ai(b,k),new A.ai("Zahl",j),new A.ai("Formatvorlagen",i),new A.ai("Zellen",h),new A.ai("Bearbeiten",g)],f)
h=A.c([],m)
if(b2.gP()){n=A.or(b2)==null?c:new A.w9(b2)
h.push(new A.h(a1,c,c,B.d,c,a0,n,A.or(b2)==null?"Zuerst ein Blatt oder eine Tabelle zeigen":"Einen Bereich als Tabelle: wo die Daten stehen, mit oder ohne Kopfzeile",!1,!1,c,c,B.c))}else{n=b2.c.b
if(n===B.i||n===B.A)h.push(new A.h(a1,c,c,B.d,c,a0,new A.wg(b2),"Eine neue, leere Tabelle",!1,!1,c,c,B.c))}h.push(q.$3("derive",a2,"Zuerst eine Tabelle mit Daten zeigen: Eine PivotTable fasst sie zusammen."))
h.push(q.$3("add.column","+ Spalte \u2026",r))
n=A.c([new A.ai("Tabellen",h),new A.ai("Diagramme",A.c([q.$3("chart","Diagramm","Ein Diagramm zeigt eine PivotTable: zuerst eine einf\xfcgen oder zeigen.")],m))],f)
k=A.c([],m)
if(l.length!==0){j=A.c([],t.h)
for(i=l.length,e=0;e<l.length;l.length===i||(0,A.p)(l),++e){d=l[e]
j.push(new A.h("take.from",c,c,B.d,c,"Daten aus "+A.b(d.h(0,a5))+" \xfcbernehmen \u2026",new A.wh(b2,d),"Die Zeilen dieser Datei anstelle der Daten hier, wenn sie gebaut ist wie diese Daten: Formeln, Namen und alles, was hier ge\xe4ndert wurde, bleiben",!1,!1,c,c,B.c))}k.push(new A.h("refresh",c,c,j,c,a4,c,"Die Zeilen einer Datei, die gebaut ist wie diese Daten (die Datei vom n\xe4chsten Monat): Formeln und alles, was hier ge\xe4ndert wurde, bleiben",!1,!1,c,c,B.c))}else k.push(new A.h("refresh",c,c,B.d,c,a4,c,"Im Ordner liegt keine Datei, aus der neue Daten k\xe4men",!1,!1,c,c,B.c))
j=A.c([q.$2("filter.values","Nach Werten filtern \u2026")],m)
i=p.$1("greater.than")
if(i!=null)j.push(i)
i=p.$1("less.than")
if(i!=null)j.push(i)
i=p.$1("between")
if(i!=null)j.push(i)
i=A.c([q.$2("type","Datentyp")],m)
h=p.$1("fields.as.columns")
if(h!=null)i.push(h)
h=p.$1("count.as.column")
if(h!=null)i.push(h)
k=A.c([new A.ai("Daten abrufen",k),new A.ai("Sortieren und Filtern",j),new A.ai("Datentools",i)],f)
j=A.c([new A.ai("Formel\xfcberwachung",A.c([new A.h("formulas",c,c,B.d,c,"Formeln anzeigen",new A.wi(b2),"Alle berechneten Spalten und Zellen der Tabellen mit ihrer Logik, auf einen Blick",b2.c.b===B.A,!1,c,c,B.c),q.$3("to.data","In Daten umwandeln","Zuerst eine berechnete Spalte w\xe4hlen (\u0192 im Kopf).")],m))],f)
if(b2.gP())j.push(new A.ai("Berechnung",A.c([new A.h("run",c,c,B.d,c,"Neu berechnen",new A.wj(b2),"Daten und Formeln in die Mappe \xfcbernehmen und alles so rechnen, wie Excel es tut",!1,!1,c,c,B.c)],m)))
if(b2.gP())j.push(new A.ai(a6,A.c([new A.h("program",c,c,B.d,c,a6,new A.wk(b2),"Die Formeln als Python-Projekt auf Polars: wie weit es ohne die Mappe rechnet, zum Mitnehmen und Weiterbauen",b2.c.b===B.F,!1,c,c,B.c)],m)))
o=A.c([new A.aO("Datei",B.aA,!1,o,"Was die Datei ist, speichern unter, ohne die Mappe weiterarbeiten, andere Dateien"),new A.aO("Start",g,!1,c,c),new A.aO("Einf\xfcgen",n,!1,c,c),new A.aO(a3,k,!1,c,c),new A.aO("Formeln",j,!1,c,c)],t.kN)
if(s&&b2.gZ().h(0,"derived")==null){n=A.c([B.aS],m)
if(J.i(b2.gZ().h(0,"kind"),"table")&&b2.gbD()!=="read")n.push(new A.av(c,c,c,!1,c,c,A.b(b2.gZ().h(0,a5)),new A.wl(b2),"Name","Der Name der Tabelle, wie Formeln ihn schreiben",!1,!1,!1))
else n.push(new A.m(A.b(b2.gZ().h(0,a5)),B.o,c,c))
k=A.c([],m)
if(J.i(b2.gZ().h(0,"kind"),"table"))k.push(new A.h("derive.from",c,c,B.d,c,"Mit PivotTable zusammenfassen",new A.wm(b2),"Eine PivotTable aus dieser Tabelle, die ihr folgt",!1,!1,c,c,B.c))
j=p.$1("dedupe")
if(j!=null)k.push(j)
j=A.c([new A.h("design.view",c,c,B.d,c,"Entwurfsansicht",new A.wn(b2),"Die Tabelle als Entwurf: je Spalte eine Zeile mit Name, Typ, Formel, Format und Beschreibung",b2.p4,!1,c,c,B.c)],m)
i=A.c([],m)
h=p.$1(a7)
if(h!=null)i.push(h)
h=p.$1("table.filters")
if(h!=null)i.push(h)
h=p.$1(a)
if(h!=null)i.push(h)
h=A.c([],m)
g=p.$1(a9)
if(g!=null)h.push(g)
g=p.$1(b0)
if(g!=null)h.push(g)
g=p.$1("csv")
if(g!=null)h.push(g)
g=p.$1("parquet")
if(g!=null)h.push(g)
o.push(new A.aO("Tabellenentwurf",A.c([new A.ai("Eigenschaften",n),new A.ai("Tools",k),new A.ai("Ansicht",j),new A.ai("Tabellenformatoptionen",i),new A.ai(a8,h)],f),!0,c,"Die Tabelle, die gezeigt wird"))}if(s&&b2.gZ().h(0,"derived")!=null){n=A.c([B.aS],m)
if(b2.gbD()!=="read")n.push(new A.av(c,c,c,!1,c,c,A.b(b2.gZ().h(0,a5)),new A.wa(b2),"Name","Der Name der PivotTable",!1,!1,!1))
else n.push(new A.m(A.b(b2.gZ().h(0,a5)),B.o,c,c))
k=A.c([],m)
j=p.$1("pivot.refresh")
if(j!=null)k.push(j)
j=p.$1("pivot.source")
if(j!=null)k.push(j)
j=A.c([],m)
i=p.$1("fields")
if(i!=null)j.push(i)
i=p.$1(a7)
if(i!=null)j.push(i)
i=A.c([],m)
h=p.$1(a9)
if(h!=null)i.push(h)
h=p.$1(b0)
if(h!=null)i.push(h)
h=p.$1("csv")
if(h!=null)i.push(h)
o.push(new A.aO("PivotTable-Analyse",A.c([new A.ai(a2,n),new A.ai(a3,k),new A.ai(b1,j),new A.ai(a8,i)],f),!0,c,"Die PivotTable, die gezeigt wird"))}n=b2.c
k=b2.gP()?"Die Tabellen der Mappe mit ihren Formeln: hier wird gearbeitet":"Die Tabellen"
n=A.c([new A.h("data",c,c,B.d,c,a3,new A.wb(b2),k,n.b===B.i,!1,c,c,B.c)],m)
if(b2.gP())n.push(new A.h("book",c,c,B.d,c,"Mappe",new A.wc(b2),"Die Bl\xe4tter, wie Excel sie zeigt, mit den Tabellen darin",b2.c.b===B.E,!1,c,c,B.c))
k=A.c([],m)
if(b2.c.b===B.i)k.push(new A.h("card",c,c,B.d,c,"Spalte",new A.wd(b2),"Zeigt neben den Daten, was die gew\xe4hlte Spalte enth\xe4lt: ihre h\xe4ufigsten Werte oder wie sie sich verteilen; ein Klick auf einen Wert filtert",b2.p1==="card",!1,c,c,B.c))
if(b2.c.b===B.i)k.push(new A.h("inspect",c,c,B.d,c,"Zelle",new A.we(b2),"Zeigt neben den Daten den Wert der gew\xe4hlten Zelle mit allen Teilen: Listen und Strukturen lassen sich dort in jeder Tiefe \xe4ndern",b2.p1==="inspect",!1,c,c,B.c))
if(b2.c.b===B.i)k.push(new A.h("history",c,c,B.d,c,"Versionsverlauf",new A.wf(b2),"Zeigt neben den Daten die \xc4nderungen bisher: jede l\xe4sst sich ansehen, und man kann zu jedem Stand zur\xfcck",b2.p1==="history",!1,c,c,B.c))
k.push(A.Hw(b2))
o.push(new A.aO("Ansicht",A.c([new A.ai("Arbeitsmappenansichten",n),new A.ai(b1,k),new A.ai("Blattansicht",A.c([q.$3("save.view","Neue Ansicht \u2026",r)],m))],f),!1,c,c))
if(b2.e)n="Datei"
else{n=b2.b.cF("ribbon")
if(n==null)n="Start"}return A.Hv(b2,new A.dt(o,n,A.HG(b2)))},
Hv(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=new A.vX(),c=A.c([],t.kN)
for(s=b.a,r=s.length,q=t.T,p=t.bW,o=0;o<s.length;s.length===r||(0,A.p)(s),++o){n=s[o]
m=A.c([],p)
for(l=n.b,k=l.length,j=0;j<l.length;l.length===k||(0,A.p)(l),++j){i=l[j]
h=A.c([],q)
for(g=i.b,f=g.length,e=0;e<g.length;g.length===f||(0,A.p)(g),++e)h.push(d.$1(g[e]))
m.push(new A.ai(i.a,h))}c.push(new A.aO(n.a,m,n.c,n.d,n.e))}return new A.dt(c,b.b,b.c)},
ex(a,b,c){var s=0,r=A.z(t.H)
var $async$ex=A.A(function(d,e){if(d===1)return A.w(e,r)
for(;;)switch(s){case 0:a.d=!1
a.sdD(null)
a.ap=null
s=a.c.a!==b?2:3
break
case 2:s=4
return A.j(a.ao(new A.a5(b,B.i,null)),$async$ex)
case 4:case 3:a.sdB(new A.cc([c,"replace",B.N,!1]))
s=5
return A.j(A.fU(a),$async$ex)
case 5:return A.x(null,r)}})
return A.y($async$ex,r)},
fU(a){return A.HF(a)},
HF(a){var s=0,r=A.z(t.H),q,p=2,o=[],n,m,l,k,j
var $async$fU=A.A(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:l=a.to
if(l==null){s=1
break}p=4
j=a
s=7
return A.j(a.T("refresh_preview",A.f(["store",a.c.a,"file",l.a[0],"how",l.a[1],"key",l.a[2],"values",l.a[3]],t.N,t.z)),$async$fU)
case 7:j.sdC(c)
a.x2=null
p=2
s=6
break
case 4:p=3
k=o.pop()
n=A.ae(k)
a.sdC(null)
a.x2=A.k1(A.b(n))
s=6
break
case 3:s=2
break
case 6:a.H()
case 1:return A.x(q,r)
case 2:return A.w(o.at(-1),r)}})
return A.y($async$fU,r)},
jx(a){var s=0,r=A.z(t.H),q,p,o
var $async$jx=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:o=a.to
if(o==null){s=1
break}p=o.a
s=5
return A.j(a.M("refresh",A.f(["file",p[0],"how",p[1],"key",p[2],"values",p[3]],t.N,t.z),new A.x0(o)),$async$jx)
case 5:s=c!=null?3:4
break
case 3:a.sdB(null)
a.sdC(null)
s=6
return A.j(a.a3(),$async$jx)
case 6:case 4:case 1:return A.x(q,r)}})
return A.y($async$jx,r)},
HH(a){return new A.xf(a)},
HE(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0=null,b1="changed",b2=b3.to
b2.toString
s=b3.x1
r=new A.x2(b3)
q=b3.gag()
p=A.F(q)
o=A.a_(new A.r(q,p.i("v(1)").a(new A.x4()),p.i("r<1>")),t.P)
p=t.s
q=A.c([],p)
n=A.H(o==null?b0:o.h(0,"columns"))
m=n.length
l=0
for(;l<n.length;n.length===m||(0,A.p)(n),++l){k=n[l]
if(k.h(0,"logic")==null)q.push(A.n(k.h(0,"name")))}j=new A.xc(b2)
n=b2.a
m=t.T
i=A.c([new A.m("Daten aktualisieren aus "+n[0],B.o,b0,b0),B.K,new A.h("cancel.take",b0,b0,B.d,b0,"Abbrechen",new A.x5(b3),b0,!1,!1,b0,b0,B.c)],m)
h=n[1]
h=A.c([new A.h("how.replace",b0,b0,B.d,b0,"Alle Zeilen ersetzen",new A.x6(r,b2),"Die Zeilen der Datei ersetzen die Zeilen hier",h==="replace",!1,b0,b0,B.c),new A.h("how.append",b0,b0,B.d,b0,"Neue Zeilen unten anf\xfcgen",new A.x7(r,b2),"Die Zeilen der Datei kommen unter die Zeilen hier",h==="append",!1,b0,b0,B.c),new A.h("how.upsert",b0,b0,B.d,b0,"Zeilen abgleichen",new A.x8(r,b2,q),"Zeilen, die es hier schon gibt, werden ersetzt, wo sie sind; neue kommen unten dazu; die \xfcbrigen bleiben",h==="upsert",!1,b0,b0,B.c)],m)
if(n[1]==="upsert"){g=A.c([],t.L)
for(f=q.length,l=0;l<q.length;q.length===f||(0,A.p)(q),++l){e=q[l]
g.push(new A.C(e,e))}h.push(new A.bE(g,A.a_(n[2],t.N),new A.x9(r,b2),"erkannt an \u2026"))}h.push(new A.h("also.values",b0,b0,B.d,b0,"Auch Einzelwerte",new A.xa(r,b2),"Auch die Einzelwerte der Datei \xfcbernehmen, jeden nach seinem Namen",n[3],!1,b0,b0,B.c))
b2=A.c([new A.O(B.j,i,b0),new A.O(B.x,h,b0)],m)
q=b3.x2
if(q!=null)b2.push(new A.O(B.j,A.c([new A.m(q,B.r,b0,b0)],m),b0))
q=s==null
if(!q){n=A.c(["Tabelle","vorher","nachher","neu","ge\xe4ndert","unver\xe4ndert","nur hier","leer werdend"],p)
i=A.c([],t.G)
for(h=A.H(s.h(0,"tables")),g=h.length,f=t.j,l=0;l<h.length;h.length===g||(0,A.p)(h),++l){d=h[l]
c=A.c([new A.m(A.b(d.h(0,"name")),B.o,b0,b0)],m)
if(!J.i(d.h(0,"found"),!0)){b=A.c([B.dY],m)
for(e=0;e<6;++e)b.push(B.G)
B.b.v(c,b)}else if(J.i(d.h(0,"cells"),!0)){b=A.c([new A.m(A.H(d.h(0,b1)).length===0?"Einzelwerte: unver\xe4ndert":"Einzelwerte: "+J.hF(f.a(d.h(0,b1)),", "),B.c,b0,b0)],m)
for(e=0;e<6;++e)b.push(B.G)
B.b.v(c,b)}else if(d.h(0,"missing")!=null){b=A.c([new A.m("der Datei fehlt "+J.hF(f.a(d.h(0,"missing")),", "),B.r,b0,b0)],m)
for(e=0;e<6;++e)b.push(B.G)
B.b.v(c,b)}else{b=A.b(d.h(0,"before"))
a=A.b(d.h(0,"after"))
a0=A.b(d.h(0,"new"))
a1=A.b(d.h(0,b1))
a2=A.b(d.h(0,"same"))
a3=A.b(d.h(0,"here"))
a4=A.b(j.$1(d))
a5=A.c([],p)
for(a6=A.H(d.h(0,"lost")),a7=a6.length,a8=0;a8<a6.length;a6.length===a7||(0,A.p)(a6),++a8){a9=a6[a8]
a5.push(A.b(a9.h(0,"column"))+": "+A.b(a9.h(0,"empty")))}B.b.v(c,A.c([new A.m(b,B.c,b0,b0),new A.m(a,B.c,b0,b0),new A.m(a0,B.c,b0,b0),new A.m(a1,B.c,b0,b0),new A.m(a2,B.c,b0,b0),new A.m(a3+" ("+a4+")",B.c,b0,b0),new A.m(B.b.B(a5,", "),B.c,b0,b0)],m))}i.push(new A.aZ(c,!1))}b2.push(new A.bi(n,i,!1))}b2.push(new A.O(B.j,A.c([B.ea,B.K,new A.h("take.in",b0,b0,B.d,b0,"\xdcbernehmen",q?b0:new A.xb(b3),b0,!1,!1,b0,b0,B.c)],m),b0))
return b2},
Ca(a){var s,r,q,p,o=A.c2(t.N)
for(s=a.gag(),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q)o.t(0,A.b(s[q].h(0,"name")).toLowerCase())
for(p=o.a+1;;++p){s=""+p
if(!o.q(0,"tabelle"+s))return"Tabelle"+s}},
dE(a,b,c){return A.Hx(a,b,c)},
Hx(a,b,c){var s=0,r=A.z(t.y),q,p=2,o=[],n,m,l,k,j,i
var $async$dE=A.A(function(d,e){if(d===1){o.push(e)
s=p}for(;;)switch(s){case 0:s=3
return A.j(a.b.a4("Name der Tabelle (Buchstaben, Ziffern und _; Formeln schreiben ihn so):",c),$async$dE)
case 3:k=e
j=A.ji(a,k==null?"":k)
if(J.as(j)===0){q=!1
s=1
break}p=5
k=t.N
n=A.u(k,t.z)
J.aM(n,"store",b)
J.k7(n,a.ec(b))
J.aM(n,"name",j)
J.aM(n,"columns",A.c([A.f(["name","spalte1","dtype","Null"],k,k)],t.gm))
s=8
return A.j(a.T("new_table",n),$async$dE)
case 8:p=2
s=7
break
case 5:p=4
i=o.pop()
m=A.ae(i)
a.aa(A.b(m),!0)
q=!1
s=1
break
s=7
break
case 4:s=2
break
case 7:a.a9("Tabelle \xbb"+A.b(j)+"\xab angelegt: Werte eintippen; der leere Kopf rechts legt weitere Spalten an.")
s=a.c.a===b?9:10
break
case 9:s=11
return A.j(a.ao(new A.a5(b,B.i,j)),$async$dE)
case 11:case 10:q=!0
s=1
break
case 1:return A.x(q,r)
case 2:return A.w(o.at(-1),r)}})
return A.y($async$dE,r)},
dF(a,b,c){return A.Hy(a,b,c)},
Hy(a,b,c){var s=0,r=A.z(t.H),q,p,o,n
var $async$dF=A.A(function(d,e){if(d===1)return A.w(e,r)
for(;;)switch(s){case 0:n={}
n.a=c
p=a.gP()&&!A.c7(a,b)
c=p?B.a.A(c):A.ji(a,c)
n.a=c
if(c.length===0||c===b){s=1
break}o=p?"rename":"rename_table"
s=5
return A.j(a.M(o,A.f(["region",b,p?"name":"to",c],t.N,t.z),new A.vZ(n,b)),$async$dF)
case 5:s=e!=null&&a.c.c===b?3:4
break
case 3:o=a.c
s=6
return A.j(a.ao(new A.a5(o.a,o.b,n.a)),$async$dF)
case 6:case 4:case 1:return A.x(q,r)}})
return A.y($async$dF,r)},
HD(a){var s,r,q=null,p=A.c([],t.h),o=a.gag(),n=A.F(o)
o=A.S(new A.r(o,n.i("v(1)").a(new A.wW()),n.i("r<1>")),t.P)
n=a.gag()
s=A.F(n)
B.b.v(o,new A.r(n,s.i("v(1)").a(new A.wX()),s.i("r<1>")))
s=o.length
r=0
for(;r<o.length;o.length===s||(0,A.p)(o),++r)p.push(new A.wY(o[r],a).$0())
p.push(new A.h("new.table",q,q,B.d,q,"+",new A.wZ(a),"Neue Tabelle",!1,!1,q,q,B.c))
return p},
ew(a,b,c){var s=0,r=A.z(t.H),q,p
var $async$ew=A.A(function(d,e){if(d===1)return A.w(e,r)
for(;;)switch(s){case 0:p=A.u(t.N,t.z)
p.j(0,"store",a.c.a)
p.v(0,b)
s=2
return A.j(a.T("export",p),$async$ew)
case 2:q=e
a.a9(c.$1(q))
a.b.aS(q)
return A.x(null,r)}})
return A.y($async$ew,r)},
DY(a,b){var s,r,q,p,o
if(b.length===0)return""
s=new A.vN()
r=A.c([],t.s)
for(q=A.ap(b,0,A.aL(4,"count",t.S),A.F(b).c),p=q.$ti,q=new A.R(q,q.gl(0),p.i("R<Q.E>")),p=p.i("Q.E");q.m();){o=q.d
if(o==null)o=p.a(o)
r.push(A.b(o.h(0,"table"))+"["+A.b(o.h(0,"column"))+"] ("+A.b(s.$1(o.h(0,"why")))+")")}r=B.b.B(r,", ")
q=b.length
q=q>4?" und "+(q-4)+" weitere":""
return" Als Werte statt als Formel: "+r+q+"."},
fV(a){var s=0,r=A.z(t.H),q,p,o,n,m,l,k,j,i,h,g,f,e
var $async$fV=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:e=a.c.a
e.toString
p=B.a.Y(B.b.ga7(B.a.az(e,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")
e=a.b
s=3
return A.j(e.a4("Als Excel-Datei speichern unter:",B.a.Y(p,A.q("\\.(xlsx|xlsm|xls)$",!1,!1,!1),"")+" (bearbeitet).xlsx"),$async$fV)
case 3:o=c
n=o==null?null:J.FK(o)
if(n==null||n.length===0){s=1
break}if(n.toLowerCase()===p.toLowerCase()){a.aa("Die Datei "+p+" bleibt, wie sie war: bitte einen anderen Namen w\xe4hlen.",!0)
s=1
break}o=a.c
m=B.a.aG(n.toLowerCase(),".xlsx")?n:n+".xlsx"
l=t.N
k=t.z
s=4
return A.j(a.T("export",A.f(["store",o.a,"path",m],l,k)),$async$fV)
case 4:j=c
i=t.Y.a(j.h(0,"analyses"))
m=A.b(j.h(0,"file"))
o=j.h(0,"run")!=null?" (vorher gerechnet)":""
h=i==null
g=h?"":" Die Auswertungen stehen in "+A.b(i.h(0,"file"))+"."
f=A.S(A.H(j.h(0,"values")),t.P)
B.b.v(f,A.H(h?null:i.h(0,"values")))
a.a9("Als Excel-Datei gespeichert: "+m+o+"."+g+A.DY(a,f))
e.aS(j)
if(!h)e.aS(i.K(0,l,k))
a.skP(new A.ay(A.b(j.h(0,"file")),j,new A.aX(Date.now(),0,!1)))
s=5
return A.j(a.a3(),$async$fV)
case 5:case 1:return A.x(q,r)}})
return A.y($async$fV,r)},
HB(a){var s,r,q,p,o,n=null
if(a.c.b===B.i){s=t.Y.a(a.w.h(0,"views"))
r=s==null?B.a3:s}else r=B.a3
s=A.c([],t.T)
if(a.p1==="card"&&a.ap==null)B.b.v(s,A.FL(a))
if(a.p1==="history")B.b.v(s,A.FN(a))
if(a.p1==="inspect")B.b.v(s,A.HP(a))
if(a.p1==="legend")B.b.v(s,B.bP)
if(r.gV(r))s.push(B.eh)
for(q=r.gae(),q=q.gD(q),p=t.f;q.m();){o=q.gp()
s.push(new A.h(n,n,n,B.d,n,A.b(o.a),new A.wq(a,o),n,!1,!0,n,A.b(p.a(o.b).h(0,"region")),B.c))}return s},
HA(a){var s,r,q,p,o,n,m,l,k,j="name",i=A.c([],t.h)
for(s=a.x,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
o=A.n(p.h(0,j))
n=a.c
m=A.n(p.h(0,j))
l=A.b(p.h(0,"rows"))
k=A.b(p.h(0,"cols"))
i.push(a.jb(o,new A.a5(n.a,B.E,m),J.i(p.h(0,j),a.c.c),l+" Zeilen \xd7 "+k+" Spalten"))}return i},
HC(a){var s,r,q,p,o,n,m,l,k,j,i,h=null,g=new A.wL(a),f=a.a,e=f.geR(),d=A.u(t.N,t.P)
for(s=A.H(a.r.h(0,"stores")),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
d.j(0,A.n(p.h(0,"name")),p)}o=A.H(a.r.h(0,"files"))
s=d.$ti.i("b9<1>")
r=s.i("r<o.E>")
n=A.S(new A.r(new A.b9(d,s),s.i("v(o.E)").a(new A.wC(o)),r),r.i("o.E"))
m=new A.wK()
s=e==null
r=s?"":", oder eine Datei hierher ziehen (Excel oder CSV)"
l=s?h:new A.wD(a,e,g)
k=t.T
l=A.c([new A.e6("Hier beginnen: Zellen in Excel kopieren und hier einf\xfcgen (Strg/\u2318 V)"+r+". Daraus wird sofort eine Tabelle.",new A.wE(a,new A.wM(a)),l)],k)
if(o.length===0&&d.a===0&&!s)B.b.v(l,A.c([B.dx,B.dj,new A.h("sample",h,h,B.d,h,"Beispielmappe \xf6ffnen",new A.wF(a,g),"Eine kleine Mappe mit Ums\xe4tzen und Formeln, zum Ausprobieren",!1,!1,h,h,B.c)],k))
l.push(B.dt)
l.push(B.cj)
l.push(B.dZ)
l.push(B.ep)
if(s&&o.length===0)l.push(B.dg)
r=A.c([],t.G)
for(j=o.length,q=0;q<o.length;o.length===j||(0,A.p)(o),++q)r.push(new A.wG(o[q],d,a,m,g).$0())
for(d=n.length,q=0;q<n.length;n.length===d||(0,A.p)(n),++q){p=n[q]
r.push(new A.aZ(A.c([a.d2(p,new A.a5(p,B.i,h)),B.dw,B.G,B.G],k),!1))}l.push(new A.bi(B.N,r,!1))
if(!s)l.push(new A.h("add.book",h,h,B.d,h,"Mappe hinzuf\xfcgen \u2026",new A.wH(a,e,g),"Eine Excel-Mappe, eine Parquet-Datei oder eine CSV-Datei",!1,!1,h,h,B.c))
i=f.ghk()
f={}
f.a=null
if(i!=null){f.a=i
l.push(new A.h("open.folder",h,h,B.d,h,"Ordner \xf6ffnen \u2026",new A.wI(f,a),"In einem Ordner dieses Rechners arbeiten: Mappen, Parquet- und CSV-Dateien darin \xf6ffnen, \xc4nderungen werden dort gespeichert",!1,!1,h,h,B.c))}l.push(new A.h("new.set",h,h,B.d,h,"Neue Tabelle \u2026",new A.wJ(a),"Tabellen mit Formeln, ohne Excel-Mappe",!1,!1,h,h,B.c))
return A.c([new A.O(B.w,l,h)],k)},
h_(a){return A.HQ(a)},
HQ(a){var s=0,r=A.z(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g,f
var $async$h_=A.A(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:h=a.dy
g=a.gZ()
if(a.p1!=="inspect"||h==null||g==null||J.i(g.h(0,"kind"),"cells")){a.sdn(null)
s=1
break}l=A.bV(a,h.a)
n=l==null?null:l.b
if(n==null){a.sdn(null)
s=1
break}p=4
l=a.c
s=7
return A.j(a.a.$2("cell",A.f(["store",l.a,"region",l.c,"row",n,"column",h.b],t.N,t.z)),$async$h_)
case 7:m=c
l=J.aa(m,"column")
k=a.p3
j=!0
if(J.i(l,k==null?null:k.h(0,"column"))){l=J.aa(m,"row")
k=a.p3
if(J.i(l,k==null?null:k.h(0,"row"))){l=J.aa(m,"region")
k=a.p3
l=!J.i(l,k==null?null:k.h(0,"region"))}else l=j}else l=j
if(l)a.scu(A.c([],t.J))
a.sdn(m)
p=2
s=6
break
case 4:p=3
f=o.pop()
a.sdn(null)
s=6
break
case 3:s=2
break
case 6:case 1:return A.x(q,r)
case 2:return A.w(o.at(-1),r)}})
return A.y($async$h_,r)},
HO(a){return a.k(new A.yf(a))},
HR(a){return new A.yn(a)},
HP(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=null,b0="name",b1={},b2=b3.p3
if(b2==null)return B.bt
s=A.b(b2.h(0,"column"))
r=B.f.al(A.aW(b2.h(0,"row")))
q=t.f
p=t.N
o=t.z
n=q.a(b2.h(0,"type")).K(0,p,o)
b1.a=A.c([],t.J)
m=b1.b=b2.h(0,"value")
b1.c=n
for(l=b3.ry,k=l.length,j=t.K,i=n,h=0;h<l.length;l.length===k||(0,A.p)(l),++h,i=d,m=e){g=l[h]
f=A.IY(m,i,g)
e=f.a
d=f.b
if(d==null)break
m=A.S(b1.a,j)
m.push(g)
b1.a=m
b1.b=e
b1.c=d}b3.scu(b1.a)
c=new A.y8(b3,r,s)
m=t.T
l=A.c([new A.h("inspect.top",a9,a9,B.d,a9,s,new A.ya(b3),a9,b1.a.length===0,!0,a9,a9,B.c)],m)
for(k=A.aR(b1.a,0,j),i=J.a1(k.a),b=k.b,k=new A.a4(i,b,A.t(k).i("a4<1>"));k.m();){a={}
a0=k.c
a0=a0>=0?new A.C(b+a0,i.gp()):A.W(A.af())
a.a=null
a1=a0.a
a.a=a1
g=a0.b
a0=A.cN(g)?""+(g+1)+".":A.b(g)
B.b.v(l,A.c([B.es,new A.h(a9,a9,a9,B.d,a9,a0,new A.yb(b1,a,b3),a9,a1===b1.a.length-1,!0,a9,a9,B.c)],m))}a2=A.b(b1.c.h(0,"kind"))
k=A.c([B.aR,new A.m(s+", Zeile "+(r+1),B.o,a9,a9),new A.m(A.CN(n),B.h,a9,a9)],m)
if(!J.i(n.h(0,"kind"),"plain")||b1.a.length!==0)k.push(new A.O(B.x,l,a9))
if(a2==="struct"){l=A.c([],t.G)
for(i=A.H(b1.c.h(0,"fields")),b=i.length,h=0;h<i.length;i.length===b||(0,A.p)(i),++h){a3=i[h]
a=A.b(a3.h(0,b0))
a0=b1.b
a0=q.b(a0)?a0.h(0,a3.h(0,b0)):a9
a4=q.a(a3.h(0,"type")).K(0,p,o)
a5=A.S(b1.a,j)
a5.push(A.b(a3.h(0,b0)))
l.push(new A.aZ(A.c([new A.m(a,B.o,a9,a9),A.Cf(b3,a0,a4,a5,c,!1)],m),!1))}k.push(new A.bi(B.bo,l,!1))}else{l=a2==="list"
if(l||a2==="array"){i=A.c([],m)
b=b1.b
a=t.j
if(!a.b(b)||J.cP(b))i.push(B.dz)
b=b1.b
if(a.b(b)&&J.eS(b)){b=A.c([],t.G)
for(a=A.aR(b1.b,0,o),a0=J.a1(a.a),a4=a.b,a=new A.a4(a0,a4,A.t(a).i("a4<1>"));a.m();){a5={}
a6=a.c
a6=a6>=0?new A.C(a4+a6,a0.gp()):A.W(A.af())
a5.a=null
a1=a5.a=a6.a
a7=q.a(b1.c.h(0,"of")).K(0,p,o)
a8=A.S(b1.a,j)
a8.push(a1)
a6=A.c([new A.m(""+(a1+1)+".",B.h,a9,a9),A.Cf(b3,a6.b,a7,a8,c,!1)],m)
if(l){a7=A.c([],m)
if(a1>0)a7.push(new A.h("inspect.up",a9,a9,B.d,a9,"\u2191",new A.yc(b1,a5,b3,c),"Ein Element nach oben",!1,!1,a9,a9,B.c))
a7.push(new A.h("inspect.remove",a9,a9,B.d,a9,"\u2715",new A.yd(b1,a5,b3,c),"Dieses Element entfernen",!1,!1,a9,a9,B.c))
a6.push(new A.O(B.j,a7,a9))}else a6.push(B.G)
b.push(new A.aZ(a6,!1))}i.push(new A.bi(B.bu,b,!1))}if(l)i.push(new A.h("inspect.add",a9,a9,B.d,a9,"+ Element",new A.ye(b1,b3,c),"Ein neues, leeres Element am Ende der Liste",!1,!1,a9,a9,B.c))
B.b.v(k,i)}else{q=A.c([A.Cf(b3,b1.b,b1.c,b1.a,c,!0)],m)
if(b2.h(0,"format")!=null)q.push(new A.m("Format: "+A.b(b2.h(0,"format")),B.h,a9,a9))
if(b2.h(0,"logic")!=null){p=A.b(b2.h(0,"logic"))
o=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
q.push(new A.m("Formel: ="+(o.b.test(p)||B.a.q(p,"pl.col(")?p:A.bl(p,b3.gah(),!0,!0)),B.h,a9,a9))}B.b.v(k,q)}}return k},
Cf(a,b,c,d,e,f){var s,r,q,p,o,n,m,l,k=null,j=A.b(c.h(0,"kind"))
if(j==="struct"||j==="list"||j==="array"){s=A.CJ(b,c,0)
r=s.length===0?"(leer) \u2026":s+" \u2026"
return new A.h(k,k,k,B.d,k,r,new A.yj(a,d),"\xd6ffnen: "+A.CN(c),!1,!0,k,k,B.c)}q=new A.ym(f,d,e,A.k0(d))
if(j==="enum"){r=A.c([],t.L)
for(p=A.H(c.h(0,"values")),o=p.length,n=0;n<p.length;p.length===o||(0,A.p)(p),++n){m=p[n]
r.push(new A.C(m.n(0),m.n(0)))}p=b==null?k:J.bn(b)
return new A.bE(r,p,new A.yk(a,q),"")}l=b==null?"":A.b(b)
return new A.av(k,k,k,!1,k,k,l,new A.yl(l,a,q,c),A.CN(c),k,!1,f,!1)},
IY(a,b,c){var s,r,q,p=null,o=b.h(0,"kind")
if(A.cN(c)){s=J.ce(o)
s=s.N(o,"list")||s.N(o,"array")}else s=!1
if(s){s=t.j.b(a)
r=s&&c<J.as(a)?J.aa(a,c):p
return new A.C(r,s&&c<J.as(a)?t.f.a(b.h(0,"of")).K(0,t.N,t.X):p)}if(typeof c=="string"&&J.i(o,"struct")){s=A.H(b.h(0,"fields"))
r=A.F(s)
q=A.a_(new A.r(s,r.i("v(1)").a(new A.Al(c)),r.i("r<1>")),t.P)
s=t.f
r=s.b(a)?a.h(0,c):p
return new A.C(r,q==null?p:s.a(q.h(0,"type")).K(0,t.N,t.X))}return B.aJ},
k0(a){var s,r,q,p,o,n=new A.aw("")
for(s=a.length,r=0,q="";r<a.length;a.length===s||(0,A.p)(a),++r){p=a[r]
if(A.cN(p)){q+="["+A.b(p)+"]"
n.a=q
continue}o=A.b(p)
q=n.a
if(q.length!==0)n.a=q+"."
q=!0
if(o.length!==0)if(B.a.A(o)===o){q=A.q('[.\\[\\]"\\\\]',!0,!1,!1)
q=q.b.test(o)}if(q){q=A.a6(o,"\\","\\\\")
q='"'+A.a6(q,'"','\\"')+'"'}else q=o
q=n.a+=q}return n.n(0)},
Cy(a){var s,r,q,p,o,n,m,l
switch(a.h(0,"kind")){case"list":s=[]
break
case"array":s=A.az(a.h(0,"size"))
s=s==null?null:B.f.al(s)
if(s==null)s=0
s=A.ba(s,A.Cy(t.f.a(a.h(0,"of")).K(0,t.N,t.z)),!1,t.X)
break
case"struct":s=t.N
r=A.u(s,t.X)
for(q=A.H(a.h(0,"fields")),p=q.length,o=t.f,n=t.z,m=0;m<q.length;q.length===p||(0,A.p)(q),++m){l=q[m]
r.j(0,A.b(l.h(0,"name")),A.Cy(o.a(l.h(0,"type")).K(0,s,n)))}s=r
break
default:s=null
break}return s},
KC(a,b){var s,r,q,p=B.a.A(a)
if(p.length===0)return null
s=b.h(0,"name")
r=A.b(s==null?"":s)
s=A.q("^U?Int(8|16|32|64|128)$",!0,!1,!1)
if(s.b.test(r)){s=A.ft(p,null)
return s==null?p:s}if(r==="Float32"||r==="Float64"){s=A.ed(A.a6(p,",","."))
return s==null?p:s}if(r==="Boolean"){q=p.toLowerCase()
A:{if("wahr"===q||"true"===q||"ja"===q){s=!0
break A}if("falsch"===q||"false"===q||"nein"===q){s=!1
break A}s=p
break A}return s}return a},
CJ(a,b,c){var s,r,q,p,o,n,m,l,k,j,i,h,g,f="name"
if(a==null)return""
s=b.h(0,"kind")
r=J.ce(s)
if((r.N(s,"list")||r.N(s,"array"))&&t.j.b(a)){q=t.f.a(b.h(0,"of")).K(0,t.N,t.X)
r=A.c([],t.s)
for(p=J.b1(a),o=p.aQ(a,6),n=o.$ti,o=new A.R(o,o.gl(0),n.i("R<Q.E>")),m=c+1,n=n.i("Q.E");o.m();){l=o.d
r.push(A.CJ(l==null?n.a(l):l,q,m))}r=B.b.B(r,", ")
k=r+(p.gl(a)>6?", \u2026":"")
if(c===0){r=p.gl(a)
p=p.gl(a)===1?"Wert":"Werte"
p=""+r+" "+p+": "+k
r=p}else r="["+k+"]"
return r}if(r.N(s,"struct")&&t.f.b(a)){r=A.c([],t.s)
for(p=A.H(b.h(0,"fields")),o=p.length,n=t.f,m=t.N,j=t.z,i=c+1,h=0;h<p.length;p.length===o||(0,A.p)(p),++h){g=p[h]
if(a.h(0,g.h(0,f))!=null)r.push(A.b(g.h(0,f))+": "+A.CJ(a.h(0,g.h(0,f)),n.a(g.h(0,"type")).K(0,m,j),i))}k=B.b.B(r,", ")
return c===0?k:"{"+k+"}"}return A.b(a)},
CN(a){var s=a.h(0,"text")
if(s==null)s=a.h(0,"name")
return A.bZ(A.b(s==null?"":s))},
K0(a){var s="Datetime",r="Duration",q=A.q("^U?Int(8|16|32|64)$",!0,!1,!1)
if(q.b.test(a))return"Int64"
if(a==="Float32"||a==="Float64")return"Float64"
if(B.b.q(B.bl,a))return a
if(B.a.E(a,s))return s
if(B.a.E(a,r))return r
return"String"},
EM(a){var s=t.s,r=A.c([],s)
if(J.i(a.h(0,"required"),!0))r.push("Pflichtfeld")
if(J.i(a.h(0,"unique"),!0))r.push("eindeutig")
if(a.h(0,"min")!=null||a.h(0,"max")!=null){s=A.c([],s)
if(a.h(0,"min")!=null)s.push("ab "+A.b(a.h(0,"min")))
if(a.h(0,"max")!=null)s.push("bis "+A.b(a.h(0,"max")))
r.push(B.b.B(s," "))}s=t.j
if(s.b(a.h(0,"among")))r.push("einer von "+J.hF(s.a(a.h(0,"among")),", "))
if(a.h(0,"when")!=null)r.push(A.b(a.h(0,"when")))
return B.b.B(r,", ")},
HX(a1){var s,r,q,p,o,n,m,l,k=null,j="name",i="sheet",h=a1.gZ(),g=new A.yK(),f=new A.yO(),e=new A.yN(),d=A.jG(a1),c=A.H(a1.w.h(0,"stacks")),b=A.CG(d.a,d.b,d.c),a=t.T,a0=A.c([],a)
if(a1.gP())a0.push(new A.h("check.data",k,k,B.d,k,"Daten gegen die Mappe pr\xfcfen",new A.yL(a1),k,!1,!1,k,k,B.c))
else a0.push(B.eD)
if(a1.gP()&&c.length!==0)a0.push(new A.h("add.sheet",k,k,B.d,k,"Blatt hinzuf\xfcgen \u2026",new A.yM(a1,c),k,!1,!1,k,k,B.c))
b=A.c([B.dr,new A.m(b,B.c,k,k),new A.O(B.x,a0,k)],a)
a0=a1.er
if(a0.length!==0)b.push(new A.m(a0,B.a4,k,k))
a0=A.c([],t.G)
for(s=a1.gag(),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
o=a1.d2(A.n(p.h(0,j)),new A.a5(a1.c.a,B.A,A.n(p.h(0,j))))
n=p.h(0,"kind")
m=B.C.h(0,n)
n=m==null?A.b(n):m
if(p.h(0,i)==null)m="\u2013"
else{m=A.b(p.h(0,i))
l=p.h(0,"ref")
m+=A.b(l==null?"":l).length===0?"":"!"+A.b(p.h(0,"ref"))}l=p.h(0,i)==null?"Nicht aus der Mappe: hier angelegt":k
a0.push(new A.aZ(A.c([o,new A.m(n,B.c,k,k),new A.m(m,B.c,l,k),new A.m(""+A.H(p.h(0,"columns")).length,B.c,k,k),new A.m(A.b(e.$2(p,g)),B.c,k,k),new A.m(A.b(e.$2(p,f)),B.c,k,k)],a),J.i(p.h(0,j),a1.c.c)))}b.push(new A.bi(B.bO,a0,!1))
if(h!=null)B.b.v(b,A.HW(a1,h))
return A.c([new A.O(B.w,b,k)],a)},
jG(a){var s,r,q,p,o,n,m,l,k=a.w
k=A.H(k==null?null:k.h(0,"tables"))
s=A.F(k)
r=s.i("dk<1,B<a,@>>")
q=r.i("r<o.E>")
p=A.S(new A.r(new A.dk(k,s.i("o<B<a,@>>(1)").a(new A.yQ()),r),r.i("v(o.E)").a(new A.yR()),q),q.i("o.E"))
o=A.u(t.N,t.S)
for(k=A.F(p),s=k.i("v(1)"),r=s.a(new A.yS()),q=B.b.gD(p),r=new A.cH(q,r,k.i("cH<1>"));r.m();){n=q.gp().h(0,"why")
m=A.cf(B.b.gC(A.b(n==null?"":n).split(":")))
n=o.h(0,m)
o.j(0,m,(n==null?0:n)+1)}r=o.$ti.i("aF<1,2>")
r=A.S(new A.aF(o,r),r.i("o.E"))
B.b.aL(r,new A.yT())
q=A.F(r)
l=new A.Z(r,q.i("a(1)").a(new A.yU()),q.i("Z<1,a>")).B(0,", ")
return new A.ay(new A.r(p,s.a(new A.yV()),k.i("r<1>")).gl(0),p.length,l)},
HW(a,b){var s,r,q,p,o,n="kind",m=null,l=J.i(b.h(0,n),"stack"),k=A.n(b.h(0,"name")),j=A.H(b.h(0,"members")),i=b.h(0,n),h=B.C.h(0,i)
i=h==null?A.b(i):h
h=t.T
i=A.c([new A.m(k+" \u2013 "+i,B.m,m,m)],h)
if(l)i.push(new A.m("gleich gebaute Bl\xe4tter: "+A.b(b.h(0,"sheet")),B.h,m,m))
if(a.gP()&&!l)i.push(new A.h("rename.item",m,m,B.d,m,"umbenennen \u2026",new A.yG(a,k),"Der Region einen Namen geben, der sagt, was sie ist. Die Mappe selbst \xe4ndert sich dadurch nicht.",!1,!1,m,m,B.c))
s=A.c([J.i(b.h(0,n),"cells")?"Zelle":"Spalte","Typ","Formel","Stand","liest","Ausnahmen"],t.s)
r=A.c([],t.G)
for(q=A.H(b.h(0,"columns")),p=q.length,o=0;o<q.length;q.length===p||(0,A.p)(q),++o)r.push(new A.yH(q[o],b,a,l,k,j).$0())
return A.c([new A.O(B.x,i,m),new A.bi(s,r,!0)],h)},
h3(a,b){var s=0,r=A.z(t.H),q,p
var $async$h3=A.A(function(c,d){if(c===1)return A.w(d,r)
for(;;)switch(s){case 0:s=3
return A.j(a.b.a4("Neuer Name f\xfcr \xbb"+b+"\xab:",b),$async$h3)
case 3:p=d
if(p==null||p.length===0||p===b){s=1
break}s=6
return A.j(a.M("rename",A.f(["region",b,"name",p],t.N,t.z),new A.yP(b,p)),$async$h3)
case 6:s=d!=null?4:5
break
case 4:s=7
return A.j(a.ao(new A.a5(a.c.a,B.A,p)),$async$h3)
case 7:case 5:case 1:return A.x(q,r)}})
return A.y($async$h3,r)},
h2(a,b){var s=0,r=A.z(t.H),q,p,o,n
var $async$h2=A.A(function(c,d){if(c===1)return A.w(d,r)
for(;;)switch(s){case 0:o=a.b
s=3
return A.j(o.a4("Welches Blatt soll kopiert werden?",b),$async$h2)
case 3:n=d
if(n==null||n.length===0){s=1
break}s=4
return A.j(o.aR("Name des neuen Blatts:"),$async$h2)
case 4:p=d
if(p==null||p.length===0){s=1
break}s=5
return A.j(a.M("add_sheet",A.f(["like",n,"name",p],t.N,t.z),new A.yB(p)),$async$h2)
case 5:case 1:return A.x(q,r)}})
return A.y($async$h2,r)},
yY(a){var s=0,r=A.z(t.H),q
var $async$yY=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:q=a
s=2
return A.j(a.T("port",A.f(["store",a.c.a],t.N,t.z)),$async$yY)
case 2:q.sb5(c)
return A.x(null,r)}})
return A.y($async$yY,r)},
ha(a,b){var s=0,r=A.z(t.H),q,p
var $async$ha=A.A(function(c,d){if(c===1)return A.w(d,r)
for(;;)switch(s){case 0:p=b
if(p){s=3
break}else d=p
s=4
break
case 3:s=5
return A.j(a.b.au("Das Programm neu schreiben? Was darin von Hand ge\xe4ndert wurde, geht verloren."),$async$ha)
case 5:d=!d
case 4:if(d){s=1
break}p=a
s=6
return A.j(a.T("export_port",A.f(["store",a.c.a,"replace",b],t.N,t.z)),$async$ha)
case 6:p.sb5(d)
a.a9("Programm geschrieben: "+A.b(a.dh.h(0,"folder")))
a.H()
case 1:return A.x(q,r)}})
return A.y($async$ha,r)},
I5(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5=null,a6="how",a7="name",a8="region",a9="state",b0="can_check",b1="reason",b2=b3.dh
if(b2==null)return B.M
if(!J.i(b2.h(0,"exists"),!0)){s=t.T
r=A.c([B.aP,B.dq],s)
if(b3.gP())r.push(new A.h("make.program",a5,a5,B.d,a5,"Programm erzeugen",new A.z1(b3),"Schreibt ein Python-Projekt auf Polars in den Ordner "+A.b(b2.h(0,"folder")),!1,!1,a5,a5,B.c))
else r.push(B.dH)
return A.c([new A.O(B.w,r,a5)],s)}q=A.H(b2.h(0,"items"))
p=new A.z9(q)
s=p.$2(a6,"polars")
r=p.$2(a6,"plan")
if(typeof s!=="number")return s.cL()
if(typeof r!=="number")return A.hz(r)
if(b3.c.c==null)o=q
else{n=A.F(q)
m=n.i("r<1>")
o=A.S(new A.r(q,n.i("v(1)").a(new A.z2(b3)),m),m.i("o.E"))}l=b3.es
n=A.F(q)
k=A.a_(new A.r(q,n.i("v(1)").a(new A.z3(l)),n.i("r<1>")),t.P)
j=J.i(b2.h(0,"checked"),!0)
n=A.c2(t.N)
m=b3.w
m=A.H(m==null?a5:m.h(0,"tables"))
i=m.length
h=0
for(;h<m.length;m.length===i||(0,A.p)(m),++h){g=m[h]
for(f=A.H(g.h(0,"columns")),e=f.length,d=0;d<f.length;f.length===e||(0,A.p)(f),++d){c=f[d]
n.t(0,A.b(g.h(0,a7))+"["+A.b(c.h(0,a7))+"]")}}m=t.s
i=A.c([],m)
for(f=q.length,h=0;e=q.length,h<e;q.length===f||(0,A.p)(q),++h){b=q[h]
if(!n.q(0,A.b(b.h(0,a8))+"["+A.b(b.h(0,a7))+"]"))i.push(A.b(b.h(0,a8))+"["+A.b(b.h(0,a7))+"]")}s=A.CG(s+r,e,"")
if(j)r=" Letzte Pr\xfcfung gegen die Mappe: richtig "+A.b(p.$2(a9,"ok"))+", abweichend "+A.b(p.$2(a9,"differs"))+", nicht berechnet "+A.b(p.$2(a9,"kept"))+"."
else r=J.i(b2.h(0,b0),!0)?" Noch nicht gegen die Mappe gepr\xfcft.":""
n=t.T
r=A.c([B.aP,new A.m(s+r,B.c,a5,a5)],n)
if(i.length!==0)r.push(new A.m("Das Programm ist \xe4lter als die Daten: Es nennt "+B.b.B(i,", ")+", was es hier nicht mehr gibt. \xbbNeu erzeugen\xab schreibt es f\xfcr den Stand von jetzt.",B.r,a5,a5))
s=A.c([],n)
if(J.i(b2.h(0,b0),!0))s.push(new A.h("check",a5,a5,B.d,a5,"Pr\xfcfen",new A.z4(b3,p),"check.py des Programms ausf\xfchren: jeden Wert gegen die Mappe",!1,!1,a5,a5,B.c))
i=b2.h(0,"url")!=null?"Herunterladen":"Ordner zeigen"
s.push(new A.h("program.deliver",a5,a5,B.d,a5,i,new A.z5(b3,b2),a5,!1,!1,a5,a5,B.c))
s.push(new A.h("remake",a5,a5,B.d,a5,"Neu erzeugen \u2026",b3.gP()?new A.z6(b3):a5,a5,!1,!1,a5,a5,B.c))
i=b3.c
if(i.c!=null)s.push(b3.d2("alle Tabellen",new A.a5(i.a,B.F,a5)))
s.push(new A.h("for.developers",a5,a5,B.d,a5,"F\xfcr Entwickler und Agenten",new A.z7(b3),"Wo das Programm liegt, wie es geschrieben ist und wie man es weiterbaut",b3.bw,!1,a5,a5,B.c))
r.push(new A.O(B.x,s,a5))
if(b3.bw)r.push(new A.O(B.R,A.c([new A.m("Ordner: "+A.b(b2.h(0,"folder"))+" \xb7 "+A.b(p.$2(a6,"polars"))+" lesbar geschrieben, "+A.b(p.$2(a6,"plan"))+" als \xdcbersetzung des Rechenkerns.",B.k,a5,a5),B.eo],n),a5))
s=A.c(["Tabelle","Spalte oder Zelle","Formel","Stand","Gepr\xfcft"],m)
if(b3.bw)s.push("Zeile")
m=A.c([],t.G)
for(i=o.length,h=0;h<o.length;o.length===i||(0,A.p)(o),++h){b=o[h]
f=A.b(b.h(0,a8))
e=A.b(b.h(0,a7))
if(b.h(0,"logic")!=null){a=b.h(0,"logic")
a0=A.b(a)
a1=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
a=a1.b.test(a0)||B.a.q(a0,"pl.col(")?A.b(a):A.bl(A.b(a),b3.gah(),!0,!0)}else a=A.b(b.h(0,"formula"))
a0=B.bS.h(0,b.h(0,a6))
if(a0==null)a0=A.b(b.h(0,a6))
a1=J.i(b.h(0,a6),"rest")?B.P:B.U
a2=b.h(0,b1)==null?B.bV.h(0,b.h(0,a6)):A.cf(b.h(0,b1))
a3=B.bU.h(0,b.h(0,a9))
if(a3==null)a3="\u2013"
a4=J.i(b.h(0,a9),"differs")?B.r:B.c
a4=A.c([new A.m(f,B.c,a5,a5),new A.h(a5,a5,a5,B.d,a5,e,new A.z8(b3,b),a5,!1,!0,a5,a5,B.c),new A.m(a,B.T,a5,a5),new A.m(a0,a1,a2,a5),new A.m(a3,a4,a5,a5)],n)
if(b3.bw)a4.push(new A.m(A.b(b.h(0,"line")),B.c,a5,a5))
m.push(new A.aZ(a4,A.b(b.h(0,a8))+"/"+A.b(b.h(0,a7))===l))}r.push(new A.bi(s,m,!0))
if(k!=null){s=A.b(k.h(0,a8))
m=A.b(k.h(0,a7))
i=b3.bw?": port/calc.py, Zeile "+A.b(k.h(0,"line")):", wie das Programm es rechnet"
i=A.c([new A.m(s+" \xb7 "+m+i,B.m,a5,a5)],n)
if(k.h(0,b1)!=null)i.push(new A.m(A.cf(k.h(0,b1)),B.k,a5,a5))
i.push(new A.m(A.b(k.h(0,"code")),B.a4,a5,a5))
B.b.v(r,i)}return A.c([new A.O(B.w,r,a5)],n)},
Kr(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f=A.jV(a.a,!0),e=a.b
A:{s=null
if(e!=null){s=A.c([],t.kN)
for(r=e.a,q=r.length,p=t.bW,o=0;o<r.length;r.length===q||(0,A.p)(r),++o){n=r[o]
m=A.c([],p)
for(l=n.b,k=l.length,j=0;j<l.length;l.length===k||(0,A.p)(l),++j){i=l[j]
h=A.jV(i.b,!1)
g=h.length
if(g!==0)m.push(new A.ai(i.a,h))}s.push(new A.aO(n.a,m,n.c,n.d,n.e))}s=new A.dt(s,e.b,e.c)
break A}break A}r=A.jV(a.c,!1)
q=A.jV(a.d,!1)
p=A.c([],t.h)
for(m=a.e,l=m.length,o=0;o<m.length;m.length===l||(0,A.p)(m),++o){k=A.jT(m[o])
if(k!=null)p.push(k)}return new A.iL(f,s,r,q,p,a.f,a.r)},
jT(a){var s,r,q,p,o,n=null,m=a.a
if(m!=null&&!B.d_.q(0,m))return n
s=A.c([],t.h)
for(r=a.d,q=r.length,p=0;o=r.length,p<o;r.length===q||(0,A.p)(r),++p){o=A.jT(r[p])
if(o!=null)s.push(o)}r=a.r
if(r==null&&o!==0&&!new A.r(s,t.cj.a(new A.zO()),t.mX).gD(0).m())return n
return new A.h(m,a.b,n,s,n,a.f,r,a.w,a.x,a.y,a.z,a.Q,a.as)},
jV(a,b){var s,r,q,p=A.c([],t.T)
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.p)(a),++r){q=A.Jl(a[r],b)
if(q!=null)p.push(q)}return p},
Jl(a,b){var s,r,q,p,o,n,m,l,k,j,i,h=null
A:{if(a instanceof A.h){s=A.jT(a)
break A}s=a instanceof A.av
r=h
q=!1
if(s){if(a.e==null){q=a.x
q=B.a.E(q,"Suchen")||B.a.E(q,"Werte suchen")}else q=!0
p=a}else p=r
if(q){s=p
break A}if(s){s=a.r
if(s.length===0)s=r
else{r=a.z?B.T:B.c
r=new A.m(s,r,a.y,h)
s=r}break A}if(a instanceof A.O){s=new A.O(a.a,A.jV(a.b,b),h)
break A}s=a instanceof A.bE
if(s){r=b
o=a}else{o=r
r=!1}if(r){s=o
break A}n={}
n.a=null
if(s){n.a=a
s=a.a
r=A.F(s)
r=A.a_(new A.r(s,r.i("v(1)").a(new A.An(n)),r.i("r<1>")),t.O)
s=r==null?h:r.b
s=new A.m(s==null?"":s,B.h,h,h)
break A}if(a instanceof A.e6){s=new A.m(a.a,B.k,h,h)
break A}m={}
m.a=null
if(a instanceof A.de){m.a=a
s=A.c([],t.iT)
for(r=a.a,q=r.length,l=0;l<r.length;r.length===q||(0,A.p)(r),++l){k=r[l]
if(!k.f)s.push(new A.bM(k.a,k.b,k.c,k.d,h,!1,B.d,k.w,k.x,k.y,k.z,k.Q,k.as,k.at,k.ax,k.ay))}r=m.a
q=r.x
q=q==null?h:A.jT(q)
j=m.a
i=j.d==null?h:new A.Ao(m)
r=A.BR(new A.Ap(m),s,j.z,j.Q,h,r.w,!1,j.ax,r.f,i,q,j.y,h,r.b,h)
s=r
break A}s=a
break A}return s},
fw:function fw(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=!1},
hH:function hH(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,a0,a1,a2){var _=this
_.a=a
_.b=b
_.c=c
_.e=_.d=!1
_.w=_.r=_.f=null
_.x=d
_.y=e
_.z=f
_.Q=g
_.as=null
_.ax=_.at=0
_.ay=h
_.ch=i
_.CW=null
_.cx=j
_.cy=k
_.db=l
_.fx=_.fr=_.dy=_.dx=null
_.fy=300
_.k3=_.k2=_.k1=_.id=_.go=null
_.k4=0
_.p3=_.p2=_.p1=_.ok=null
_.p4=!1
_.R8=m
_.RG=n
_.rx=0
_.ry=o
_.x2=_.x1=_.to=null
_.xr=p
_.y1=!1
_.y2=""
_.cn=_.ap=null
_.dg=q
_.eq=_.co=null
_.er=""
_.es=_.dh=null
_.cp=_.bw=!1
_.eu=_.bN=null
_.bi=0
_.ev=r
_.aT=null
_.di=s
_.hb=a0
_.dj=a1
_.cq=null
_.cr=a2},
k9:function k9(a){this.a=a},
ka:function ka(a){this.a=a},
ki:function ki(a,b){this.a=a
this.b=b},
km:function km(a){this.a=a},
ke:function ke(a,b){this.a=a
this.b=b},
kd:function kd(a,b){this.a=a
this.b=b},
kb:function kb(){},
kk:function kk(){},
kl:function kl(a){this.a=a},
kj:function kj(a){this.a=a},
kf:function kf(){},
kc:function kc(a,b){this.a=a
this.b=b},
kg:function kg(){},
kh:function kh(a){this.a=a},
lt:function lt(a){this.a=a},
lu:function lu(a){this.a=a},
ln:function ln(a,b,c){this.a=a
this.b=b
this.c=c},
lm:function lm(a,b,c){this.a=a
this.b=b
this.c=c},
lo:function lo(a,b){this.a=a
this.b=b},
ll:function ll(a,b){this.a=a
this.b=b},
lp:function lp(a,b){this.a=a
this.b=b},
lk:function lk(a,b){this.a=a
this.b=b},
lq:function lq(a,b,c){this.a=a
this.b=b
this.c=c},
lj:function lj(a,b,c){this.a=a
this.b=b
this.c=c},
lz:function lz(a){this.a=a},
lA:function lA(a){this.a=a},
lr:function lr(){},
lv:function lv(a,b){this.a=a
this.b=b},
lw:function lw(){},
lx:function lx(a){this.a=a},
ly:function ly(a){this.a=a},
ls:function ls(){},
kI:function kI(a){this.a=a},
kG:function kG(a){this.a=a},
kH:function kH(a){this.a=a},
li:function li(a){this.a=a},
lh:function lh(){},
l0:function l0(a,b){this.a=a
this.b=b},
l_:function l_(a,b){this.a=a
this.b=b},
l1:function l1(a,b){this.a=a
this.b=b},
kq:function kq(a,b){this.a=a
this.b=b},
kZ:function kZ(a){this.a=a},
kC:function kC(){},
kD:function kD(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
kF:function kF(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
kE:function kE(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
ku:function ku(){},
kv:function kv(a){this.a=a},
kw:function kw(a){this.a=a},
kx:function kx(a){this.a=a},
kt:function kt(a,b){this.a=a
this.b=b},
ky:function ky(a,b){this.a=a
this.b=b},
ks:function ks(a,b){this.a=a
this.b=b},
kz:function kz(){},
kA:function kA(){},
kB:function kB(a,b){this.a=a
this.b=b},
kr:function kr(a,b){this.a=a
this.b=b},
kX:function kX(a){this.a=a},
kY:function kY(){},
kW:function kW(){},
kQ:function kQ(a,b){this.a=a
this.b=b},
kP:function kP(a,b){this.a=a
this.b=b},
kK:function kK(a){this.a=a},
kR:function kR(a){this.a=a},
kO:function kO(a){this.a=a},
kS:function kS(a,b){this.a=a
this.b=b},
kN:function kN(a,b){this.a=a
this.b=b},
kT:function kT(){},
kU:function kU(a){this.a=a},
kM:function kM(a){this.a=a},
kV:function kV(a,b){this.a=a
this.b=b},
kL:function kL(a,b){this.a=a
this.b=b},
kJ:function kJ(a){this.a=a},
l6:function l6(a){this.a=a},
lf:function lf(a,b){this.a=a
this.b=b},
lg:function lg(a,b){this.a=a
this.b=b},
l7:function l7(a,b,c){this.a=a
this.b=b
this.c=c},
l5:function l5(a,b){this.a=a
this.b=b},
l8:function l8(a,b,c){this.a=a
this.b=b
this.c=c},
l4:function l4(a,b){this.a=a
this.b=b},
l9:function l9(a){this.a=a},
l3:function l3(a){this.a=a},
la:function la(a,b,c){this.a=a
this.b=b
this.c=c},
l2:function l2(a,b,c){this.a=a
this.b=b
this.c=c},
lb:function lb(a){this.a=a},
lc:function lc(){},
le:function le(a){this.a=a},
ld:function ld(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
of:function of(a){this.a=a},
od:function od(a){this.a=a},
oe:function oe(a,b){this.a=a
this.b=b},
o9:function o9(a,b,c){this.a=a
this.b=b
this.c=c},
o8:function o8(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ob:function ob(a){this.a=a},
oc:function oc(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
o6:function o6(a,b,c){this.a=a
this.b=b
this.c=c},
oa:function oa(a,b){this.a=a
this.b=b},
o7:function o7(a,b){this.a=a
this.b=b},
os:function os(a){this.a=a},
ot:function ot(a){this.a=a},
ol:function ol(a){this.a=a},
om:function om(a,b){this.a=a
this.b=b},
on:function on(a,b){this.a=a
this.b=b},
oo:function oo(a,b){this.a=a
this.b=b},
op:function op(a){this.a=a},
oq:function oq(a){this.a=a},
uk:function uk(a,b,c){this.a=a
this.b=b
this.c=c},
uj:function uj(a,b){this.a=a
this.b=b},
uJ:function uJ(a,b,c){this.a=a
this.b=b
this.c=c},
uK:function uK(a,b){this.a=a
this.b=b},
ui:function ui(a){this.a=a},
oz:function oz(a,b){this.a=a
this.b=b},
oA:function oA(a,b){this.a=a
this.b=b},
ox:function ox(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ow:function ow(a,b,c){this.a=a
this.b=b
this.c=c},
oy:function oy(a,b,c){this.a=a
this.b=b
this.c=c},
ov:function ov(a,b){this.a=a
this.b=b},
uw:function uw(a,b,c){this.a=a
this.b=b
this.c=c},
ux:function ux(a,b){this.a=a
this.b=b},
uy:function uy(a,b,c){this.a=a
this.b=b
this.c=c},
uz:function uz(a,b){this.a=a
this.b=b},
uv:function uv(a){this.a=a},
uA:function uA(a,b){this.a=a
this.b=b},
uu:function uu(a){this.a=a},
uB:function uB(a,b){this.a=a
this.b=b},
ut:function ut(a){this.a=a},
uC:function uC(a,b){this.a=a
this.b=b},
us:function us(a){this.a=a},
uD:function uD(a,b){this.a=a
this.b=b},
ur:function ur(a){this.a=a},
uE:function uE(a,b){this.a=a
this.b=b},
uq:function uq(a){this.a=a},
uF:function uF(a,b){this.a=a
this.b=b},
up:function up(a){this.a=a},
uG:function uG(a,b){this.a=a
this.b=b},
uo:function uo(a){this.a=a},
uH:function uH(a,b,c){this.a=a
this.b=b
this.c=c},
un:function un(a,b,c){this.a=a
this.b=b
this.c=c},
uI:function uI(a,b){this.a=a
this.b=b},
um:function um(a,b){this.a=a
this.b=b},
ul:function ul(a){this.a=a},
p1:function p1(a,b,c){this.a=a
this.b=b
this.c=c},
p2:function p2(){},
p3:function p3(a,b){this.a=a
this.b=b},
oW:function oW(a,b,c){this.a=a
this.b=b
this.c=c},
oU:function oU(a,b){this.a=a
this.b=b},
oX:function oX(a,b,c){this.a=a
this.b=b
this.c=c},
oT:function oT(a,b){this.a=a
this.b=b},
oY:function oY(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
oS:function oS(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
oV:function oV(){},
oZ:function oZ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
oR:function oR(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
p_:function p_(a,b,c){this.a=a
this.b=b
this.c=c},
oQ:function oQ(a,b,c){this.a=a
this.b=b
this.c=c},
p0:function p0(a,b){this.a=a
this.b=b},
oP:function oP(a,b){this.a=a
this.b=b},
oO:function oO(a){this.a=a},
v8:function v8(a){this.a=a},
v6:function v6(a){this.a=a},
ub:function ub(){},
oB:function oB(a){this.a=a},
ou:function ou(a,b){this.a=a
this.b=b},
v5:function v5(a){this.a=a},
tC:function tC(a){this.a=a},
ud:function ud(){},
uY:function uY(){},
uZ:function uZ(a,b){this.a=a
this.b=b},
uV:function uV(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
uW:function uW(a,b){this.a=a
this.b=b},
uU:function uU(a,b){this.a=a
this.b=b},
uX:function uX(a,b,c){this.a=a
this.b=b
this.c=c},
oL:function oL(a){this.a=a},
oM:function oM(a){this.a=a},
oN:function oN(){},
tD:function tD(){},
tE:function tE(a){this.a=a},
v3:function v3(a,b){this.a=a
this.b=b},
v4:function v4(a,b,c){this.a=a
this.b=b
this.c=c},
v_:function v_(a,b,c){this.a=a
this.b=b
this.c=c},
v0:function v0(a,b,c){this.a=a
this.b=b
this.c=c},
v1:function v1(a,b){this.a=a
this.b=b},
v2:function v2(a){this.a=a},
tX:function tX(a){this.a=a},
tY:function tY(a){this.a=a},
u0:function u0(a){this.a=a},
u2:function u2(a,b){this.a=a
this.b=b},
u3:function u3(a,b,c){this.a=a
this.b=b
this.c=c},
tZ:function tZ(a,b){this.a=a
this.b=b},
tH:function tH(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
tI:function tI(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
u1:function u1(a,b,c){this.a=a
this.b=b
this.c=c},
u_:function u_(){},
tJ:function tJ(){},
tK:function tK(){},
tL:function tL(a){this.a=a},
tP:function tP(a,b,c){this.a=a
this.b=b
this.c=c},
tQ:function tQ(a,b,c){this.a=a
this.b=b
this.c=c},
tR:function tR(a,b,c){this.a=a
this.b=b
this.c=c},
tT:function tT(a,b,c){this.a=a
this.b=b
this.c=c},
tS:function tS(a,b){this.a=a
this.b=b},
tU:function tU(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
tF:function tF(a){this.a=a},
tG:function tG(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
tV:function tV(a,b,c){this.a=a
this.b=b
this.c=c},
tW:function tW(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
tM:function tM(a,b,c){this.a=a
this.b=b
this.c=c},
tN:function tN(){},
tO:function tO(a){this.a=a},
tn:function tn(a){this.a=a},
to:function to(a){this.a=a},
tr:function tr(a,b){this.a=a
this.b=b},
qV:function qV(a){this.a=a},
qU:function qU(){},
ts:function ts(){},
qT:function qT(a){this.a=a},
t1:function t1(a,b){this.a=a
this.b=b},
t2:function t2(a,b){this.a=a
this.b=b},
t3:function t3(a){this.a=a},
t4:function t4(a){this.a=a},
pO:function pO(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i
_.y=j
_.z=k
_.Q=l
_.as=m
_.at=n
_.ax=o},
pV:function pV(a,b){this.a=a
this.b=b},
pU:function pU(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pX:function pX(a,b){this.a=a
this.b=b},
pW:function pW(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
pT:function pT(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
pY:function pY(a){this.a=a},
pZ:function pZ(a,b,c){this.a=a
this.b=b
this.c=c},
q_:function q_(a,b){this.a=a
this.b=b},
pS:function pS(a){this.a=a},
q1:function q1(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
q0:function q0(a,b,c,d,e,f,g,h,i){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i},
pP:function pP(a,b,c){this.a=a
this.b=b
this.c=c},
pQ:function pQ(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
pR:function pR(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
tm:function tm(a){this.a=a},
tq:function tq(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
tp:function tp(a){this.a=a},
tt:function tt(a,b,c){this.a=a
this.b=b
this.c=c},
tB:function tB(a,b,c){this.a=a
this.b=b
this.c=c},
ty:function ty(a,b,c){this.a=a
this.b=b
this.c=c},
tx:function tx(a,b){this.a=a
this.b=b},
tz:function tz(a,b,c){this.a=a
this.b=b
this.c=c},
tw:function tw(a,b,c){this.a=a
this.b=b
this.c=c},
tu:function tu(){},
tA:function tA(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
tv:function tv(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qA:function qA(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
qR:function qR(a){this.a=a},
qS:function qS(a,b){this.a=a
this.b=b},
qP:function qP(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
qJ:function qJ(a,b){this.a=a
this.b=b},
qI:function qI(a,b,c){this.a=a
this.b=b
this.c=c},
qK:function qK(a,b){this.a=a
this.b=b},
qH:function qH(a,b,c){this.a=a
this.b=b
this.c=c},
qL:function qL(a,b){this.a=a
this.b=b},
qG:function qG(a,b,c){this.a=a
this.b=b
this.c=c},
qC:function qC(a,b){this.a=a
this.b=b},
qM:function qM(a,b){this.a=a
this.b=b},
qF:function qF(a,b,c){this.a=a
this.b=b
this.c=c},
qB:function qB(a){this.a=a},
qN:function qN(a,b,c){this.a=a
this.b=b
this.c=c},
qE:function qE(a,b,c){this.a=a
this.b=b
this.c=c},
qO:function qO(a,b,c){this.a=a
this.b=b
this.c=c},
qD:function qD(a,b,c){this.a=a
this.b=b
this.c=c},
qQ:function qQ(a){this.a=a},
t5:function t5(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
te:function te(a,b){this.a=a
this.b=b},
td:function td(a,b){this.a=a
this.b=b},
tf:function tf(a,b){this.a=a
this.b=b},
tc:function tc(a,b){this.a=a
this.b=b},
tg:function tg(a,b){this.a=a
this.b=b},
tb:function tb(a,b){this.a=a
this.b=b},
th:function th(a,b){this.a=a
this.b=b},
ta:function ta(a,b){this.a=a
this.b=b},
ti:function ti(a,b,c){this.a=a
this.b=b
this.c=c},
t9:function t9(a,b,c){this.a=a
this.b=b
this.c=c},
tj:function tj(a,b,c){this.a=a
this.b=b
this.c=c},
t8:function t8(a,b,c){this.a=a
this.b=b
this.c=c},
tk:function tk(a,b,c){this.a=a
this.b=b
this.c=c},
t7:function t7(a,b,c){this.a=a
this.b=b
this.c=c},
tl:function tl(a,b,c){this.a=a
this.b=b
this.c=c},
t6:function t6(a,b,c){this.a=a
this.b=b
this.c=c},
qW:function qW(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,a0,a1,a2,a3){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i
_.y=j
_.z=k
_.Q=l
_.as=m
_.at=n
_.ax=o
_.ay=p
_.ch=q
_.CW=r
_.cx=s
_.cy=a0
_.db=a1
_.dx=a2
_.dy=a3},
rt:function rt(a){this.a=a},
t0:function t0(a){this.a=a},
ru:function ru(a,b){this.a=a
this.b=b},
rv:function rv(a,b){this.a=a
this.b=b},
rG:function rG(a,b){this.a=a
this.b=b},
rR:function rR(a,b){this.a=a
this.b=b},
rl:function rl(a,b){this.a=a
this.b=b},
rV:function rV(a,b,c){this.a=a
this.b=b
this.c=c},
rk:function rk(a,b,c){this.a=a
this.b=b
this.c=c},
rW:function rW(a,b,c){this.a=a
this.b=b
this.c=c},
rj:function rj(a,b,c){this.a=a
this.b=b
this.c=c},
rX:function rX(a,b){this.a=a
this.b=b},
ri:function ri(a,b){this.a=a
this.b=b},
rY:function rY(a,b){this.a=a
this.b=b},
rh:function rh(a,b){this.a=a
this.b=b},
rZ:function rZ(a,b){this.a=a
this.b=b},
rg:function rg(a,b){this.a=a
this.b=b},
t_:function t_(a,b,c){this.a=a
this.b=b
this.c=c},
rf:function rf(a,b,c){this.a=a
this.b=b
this.c=c},
rw:function rw(a,b){this.a=a
this.b=b},
re:function re(a,b){this.a=a
this.b=b},
rx:function rx(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rd:function rd(a,b,c){this.a=a
this.b=b
this.c=c},
ry:function ry(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rb:function rb(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rz:function rz(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ra:function ra(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rA:function rA(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
r9:function r9(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
rB:function rB(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
r8:function r8(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
rC:function rC(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
r7:function r7(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rD:function rD(a,b){this.a=a
this.b=b},
r6:function r6(a,b){this.a=a
this.b=b},
rE:function rE(a,b){this.a=a
this.b=b},
r5:function r5(a,b){this.a=a
this.b=b},
rF:function rF(a,b){this.a=a
this.b=b},
r4:function r4(a,b){this.a=a
this.b=b},
rH:function rH(a,b,c){this.a=a
this.b=b
this.c=c},
r3:function r3(a,b,c){this.a=a
this.b=b
this.c=c},
qZ:function qZ(a,b){this.a=a
this.b=b},
rI:function rI(a,b,c){this.a=a
this.b=b
this.c=c},
r2:function r2(a,b,c){this.a=a
this.b=b
this.c=c},
qY:function qY(a,b){this.a=a
this.b=b},
rJ:function rJ(a,b,c){this.a=a
this.b=b
this.c=c},
rs:function rs(a,b,c){this.a=a
this.b=b
this.c=c},
rK:function rK(a,b){this.a=a
this.b=b},
rr:function rr(a,b){this.a=a
this.b=b},
rL:function rL(a,b){this.a=a
this.b=b},
rq:function rq(a,b){this.a=a
this.b=b},
rM:function rM(a,b,c){this.a=a
this.b=b
this.c=c},
rp:function rp(a,b,c){this.a=a
this.b=b
this.c=c},
rN:function rN(a,b,c){this.a=a
this.b=b
this.c=c},
ro:function ro(a,b,c){this.a=a
this.b=b
this.c=c},
rO:function rO(a,b){this.a=a
this.b=b},
rn:function rn(a,b){this.a=a
this.b=b},
qX:function qX(a){this.a=a},
rP:function rP(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rm:function rm(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rQ:function rQ(a,b,c){this.a=a
this.b=b
this.c=c},
rc:function rc(a,b,c){this.a=a
this.b=b
this.c=c},
rS:function rS(a,b,c){this.a=a
this.b=b
this.c=c},
r1:function r1(a,b,c){this.a=a
this.b=b
this.c=c},
rT:function rT(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
r0:function r0(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
rU:function rU(a,b,c){this.a=a
this.b=b
this.c=c},
r_:function r_(a,b,c){this.a=a
this.b=b
this.c=c},
q2:function q2(a,b){this.a=a
this.b=b},
pG:function pG(a,b){this.a=a
this.b=b},
pa:function pa(){},
q3:function q3(a){this.a=a},
q4:function q4(a,b){this.a=a
this.b=b},
pF:function pF(a,b){this.a=a
this.b=b},
qf:function qf(a){this.a=a},
pE:function pE(a){this.a=a},
qq:function qq(a,b){this.a=a
this.b=b},
pD:function pD(a,b){this.a=a
this.b=b},
p9:function p9(a,b){this.a=a
this.b=b},
qu:function qu(a){this.a=a},
pC:function pC(a){this.a=a},
p8:function p8(a){this.a=a},
qv:function qv(a){this.a=a},
pB:function pB(a){this.a=a},
p7:function p7(a){this.a=a},
qw:function qw(a,b,c){this.a=a
this.b=b
this.c=c},
pA:function pA(a,b,c){this.a=a
this.b=b
this.c=c},
qx:function qx(a){this.a=a},
pz:function pz(a){this.a=a},
pi:function pi(){},
qy:function qy(a){this.a=a},
py:function py(a){this.a=a},
ph:function ph(){},
qz:function qz(a){this.a=a},
px:function px(a){this.a=a},
pg:function pg(){},
q5:function q5(a){this.a=a},
q6:function q6(a,b,c){this.a=a
this.b=b
this.c=c},
pv:function pv(a,b,c){this.a=a
this.b=b
this.c=c},
pf:function pf(a){this.a=a},
q7:function q7(a){this.a=a},
q8:function q8(a){this.a=a},
q9:function q9(a,b){this.a=a
this.b=b},
pu:function pu(a,b){this.a=a
this.b=b},
pe:function pe(){},
qa:function qa(a){this.a=a},
qb:function qb(a,b){this.a=a
this.b=b},
pt:function pt(a,b){this.a=a
this.b=b},
qc:function qc(a,b,c){this.a=a
this.b=b
this.c=c},
ps:function ps(a,b,c){this.a=a
this.b=b
this.c=c},
qd:function qd(a){this.a=a},
qe:function qe(a){this.a=a},
qg:function qg(a){this.a=a},
pr:function pr(a,b){this.a=a
this.b=b},
qh:function qh(a,b){this.a=a
this.b=b},
pq:function pq(a,b){this.a=a
this.b=b},
qi:function qi(a){this.a=a},
pp:function pp(a){this.a=a},
qj:function qj(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i
_.y=j
_.z=k
_.Q=l
_.as=m
_.at=n
_.ax=o
_.ay=p},
pI:function pI(a){this.a=a},
pJ:function pJ(a){this.a=a},
po:function po(a,b,c){this.a=a
this.b=b
this.c=c},
pK:function pK(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pL:function pL(a){this.a=a},
pM:function pM(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pd:function pd(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
pN:function pN(a,b){this.a=a
this.b=b},
pc:function pc(a,b,c){this.a=a
this.b=b
this.c=c},
pn:function pn(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
p6:function p6(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pm:function pm(a,b){this.a=a
this.b=b},
pb:function pb(a,b,c){this.a=a
this.b=b
this.c=c},
ql:function ql(){},
qk:function qk(a){this.a=a},
pH:function pH(a,b){this.a=a
this.b=b},
qt:function qt(a){this.a=a},
qm:function qm(a,b,c){this.a=a
this.b=b
this.c=c},
pw:function pw(a,b){this.a=a
this.b=b},
p5:function p5(a,b){this.a=a
this.b=b},
qr:function qr(a){this.a=a},
qn:function qn(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qo:function qo(a,b,c){this.a=a
this.b=b
this.c=c},
pl:function pl(){},
pk:function pk(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
p4:function p4(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qs:function qs(a,b){this.a=a
this.b=b},
pj:function pj(a,b){this.a=a
this.b=b},
qp:function qp(a,b,c){this.a=a
this.b=b
this.c=c},
uh:function uh(a,b){this.a=a
this.b=b},
ue:function ue(a){this.a=a},
uf:function uf(){},
uT:function uT(){},
uQ:function uQ(a,b){this.a=a
this.b=b},
uP:function uP(a,b){this.a=a
this.b=b},
uR:function uR(a){this.a=a},
uO:function uO(a){this.a=a},
uM:function uM(){},
uS:function uS(a){this.a=a},
uN:function uN(a){this.a=a},
uL:function uL(){},
oF:function oF(){},
oG:function oG(a,b){this.a=a
this.b=b},
oE:function oE(a,b){this.a=a
this.b=b},
oH:function oH(a,b){this.a=a
this.b=b},
oD:function oD(a,b){this.a=a
this.b=b},
oI:function oI(a,b){this.a=a
this.b=b},
oC:function oC(a,b){this.a=a
this.b=b},
oJ:function oJ(a){this.a=a},
oK:function oK(a){this.a=a},
u9:function u9(a,b){this.a=a
this.b=b},
u5:function u5(a,b,c){this.a=a
this.b=b
this.c=c},
u7:function u7(a,b,c){this.a=a
this.b=b
this.c=c},
u6:function u6(a,b){this.a=a
this.b=b},
u8:function u8(a){this.a=a},
ua:function ua(a){this.a=a},
u4:function u4(a){this.a=a},
ug:function ug(a){this.a=a},
vG:function vG(a){this.a=a},
vC:function vC(a){this.a=a},
vE:function vE(a){this.a=a},
vH:function vH(){},
vK:function vK(a){this.a=a},
vL:function vL(a){this.a=a},
vJ:function vJ(a){this.a=a},
vM:function vM(a){this.a=a},
vI:function vI(a){this.a=a},
vF:function vF(a){this.a=a},
vt:function vt(){},
vu:function vu(){},
vv:function vv(){},
vw:function vw(){},
vx:function vx(a){this.a=a},
vy:function vy(a,b){this.a=a
this.b=b},
vz:function vz(a,b){this.a=a
this.b=b},
vA:function vA(a){this.a=a},
vB:function vB(a){this.a=a},
vD:function vD(a){this.a=a},
xg:function xg(a){this.a=a},
xd:function xd(){},
vY:function vY(a){this.a=a},
vR:function vR(a){this.a=a},
vS:function vS(a){this.a=a},
vT:function vT(a){this.a=a},
vU:function vU(a){this.a=a},
vQ:function vQ(a){this.a=a},
vV:function vV(a){this.a=a},
vW:function vW(a){this.a=a},
vP:function vP(a){this.a=a},
vO:function vO(){},
xe:function xe(a){this.a=a},
w6:function w6(a){this.a=a},
wo:function wo(a){this.a=a},
w7:function w7(a){this.a=a},
w8:function w8(a){this.a=a},
w9:function w9(a){this.a=a},
wg:function wg(a){this.a=a},
w5:function w5(a){this.a=a},
wh:function wh(a,b){this.a=a
this.b=b},
w4:function w4(a,b){this.a=a
this.b=b},
wi:function wi(a){this.a=a},
wj:function wj(a){this.a=a},
w3:function w3(a){this.a=a},
wk:function wk(a){this.a=a},
wl:function wl(a){this.a=a},
w2:function w2(a,b){this.a=a
this.b=b},
wm:function wm(a){this.a=a},
w1:function w1(a){this.a=a},
wn:function wn(a){this.a=a},
w0:function w0(a){this.a=a},
wa:function wa(a){this.a=a},
w_:function w_(a,b){this.a=a
this.b=b},
wb:function wb(a){this.a=a},
wc:function wc(a){this.a=a},
wd:function wd(a){this.a=a},
we:function we(a){this.a=a},
wf:function wf(a){this.a=a},
vX:function vX(){},
xf:function xf(a){this.a=a},
x0:function x0(a){this.a=a},
x2:function x2(a){this.a=a},
x3:function x3(a,b){this.a=a
this.b=b},
x4:function x4(){},
xc:function xc(a){this.a=a},
x5:function x5(a){this.a=a},
x1:function x1(a){this.a=a},
x6:function x6(a,b){this.a=a
this.b=b},
x7:function x7(a,b){this.a=a
this.b=b},
x8:function x8(a,b,c){this.a=a
this.b=b
this.c=c},
x9:function x9(a,b){this.a=a
this.b=b},
xa:function xa(a,b){this.a=a
this.b=b},
xb:function xb(a){this.a=a},
vZ:function vZ(a,b){this.a=a
this.b=b},
wW:function wW(){},
wX:function wX(){},
wY:function wY(a,b){this.a=a
this.b=b},
x_:function x_(a,b){this.a=a
this.b=b},
wV:function wV(a,b,c){this.a=a
this.b=b
this.c=c},
wS:function wS(a,b){this.a=a
this.b=b},
wQ:function wQ(a,b){this.a=a
this.b=b},
wT:function wT(a,b){this.a=a
this.b=b},
wP:function wP(a,b){this.a=a
this.b=b},
wU:function wU(a,b){this.a=a
this.b=b},
wO:function wO(a,b){this.a=a
this.b=b},
wN:function wN(a){this.a=a},
wZ:function wZ(a){this.a=a},
wR:function wR(a){this.a=a},
vN:function vN(){},
wq:function wq(a,b){this.a=a
this.b=b},
wp:function wp(a,b){this.a=a
this.b=b},
wL:function wL(a){this.a=a},
wM:function wM(a){this.a=a},
wC:function wC(a){this.a=a},
wB:function wB(a){this.a=a},
wK:function wK(){},
wE:function wE(a,b){this.a=a
this.b=b},
wz:function wz(a,b){this.a=a
this.b=b},
wD:function wD(a,b,c){this.a=a
this.b=b
this.c=c},
wA:function wA(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
wF:function wF(a,b){this.a=a
this.b=b},
wy:function wy(a,b){this.a=a
this.b=b},
wG:function wG(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
ww:function ww(a,b,c){this.a=a
this.b=b
this.c=c},
ws:function ws(a,b,c){this.a=a
this.b=b
this.c=c},
wx:function wx(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
wr:function wr(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
wH:function wH(a,b,c){this.a=a
this.b=b
this.c=c},
wv:function wv(a,b,c){this.a=a
this.b=b
this.c=c},
wI:function wI(a,b){this.a=a
this.b=b},
wu:function wu(a,b){this.a=a
this.b=b},
wJ:function wJ(a){this.a=a},
wt:function wt(a){this.a=a},
yn:function yn(a){this.a=a},
yf:function yf(a){this.a=a},
y8:function y8(a,b,c){this.a=a
this.b=b
this.c=c},
y9:function y9(a,b,c){this.a=a
this.b=b
this.c=c},
ya:function ya(a){this.a=a},
y7:function y7(a){this.a=a},
yb:function yb(a,b,c){this.a=a
this.b=b
this.c=c},
y6:function y6(a,b,c){this.a=a
this.b=b
this.c=c},
yc:function yc(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
y5:function y5(a,b,c){this.a=a
this.b=b
this.c=c},
yd:function yd(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
y4:function y4(a,b,c){this.a=a
this.b=b
this.c=c},
ye:function ye(a,b,c){this.a=a
this.b=b
this.c=c},
y3:function y3(a,b){this.a=a
this.b=b},
yj:function yj(a,b){this.a=a
this.b=b},
yi:function yi(a,b){this.a=a
this.b=b},
ym:function ym(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
yk:function yk(a,b){this.a=a
this.b=b},
yh:function yh(a,b){this.a=a
this.b=b},
yl:function yl(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
yg:function yg(a,b,c){this.a=a
this.b=b
this.c=c},
Al:function Al(a){this.a=a},
yK:function yK(){},
yO:function yO(){},
yN:function yN(){},
yL:function yL(a){this.a=a},
yJ:function yJ(a){this.a=a},
yM:function yM(a,b){this.a=a
this.b=b},
yI:function yI(a,b){this.a=a
this.b=b},
yQ:function yQ(){},
yR:function yR(){},
yS:function yS(){},
yT:function yT(){},
yU:function yU(){},
yV:function yV(){},
yG:function yG(a,b){this.a=a
this.b=b},
yF:function yF(a,b){this.a=a
this.b=b},
yH:function yH(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
yD:function yD(a){this.a=a},
yE:function yE(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
yC:function yC(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
yP:function yP(a,b){this.a=a
this.b=b},
yB:function yB(a){this.a=a},
z1:function z1(a){this.a=a},
z0:function z0(a){this.a=a},
z9:function z9(a){this.a=a},
za:function za(a,b){this.a=a
this.b=b},
z2:function z2(a){this.a=a},
z3:function z3(a){this.a=a},
z4:function z4(a,b){this.a=a
this.b=b},
z_:function z_(a,b){this.a=a
this.b=b},
z5:function z5(a,b){this.a=a
this.b=b},
z6:function z6(a){this.a=a},
yZ:function yZ(a){this.a=a},
z7:function z7(a){this.a=a},
z8:function z8(a,b){this.a=a
this.b=b},
zO:function zO(){},
An:function An(a){this.a=a},
Ap:function Ap(a){this.a=a},
Ao:function Ao(a){this.a=a},
BT(a){return new A.dl(a)},
dl:function dl(a){this.a=a},
dU:function dU(){},
i8:function i8(a,b,c){this.a=a
this.b=b
this.c=c},
my:function my(a){this.a=a},
AH(a){var s=Math.abs(a)
if(s>=1e9)return A.b0(A.Ct(a/1e9))+" Mrd."
if(s>=1e6)return A.b0(A.Ct(a/1e6))+" Mio."
return A.b0(A.Ct(a))},
Ct(a){return a===B.f.aX(a)?B.f.aj(a):B.f.aj(a*100)/100},
F5(a,b){var s,r,q,p,o,n,m
if(b<=a)b=a+1
s=(b-a)/5
r=Math.pow(10,B.f.bO(Math.log(s)/2.302585092994046))
q=t.gk
p=new A.Z(A.c([1,2,5,10],q),t.f3.a(new A.BG(r)),t.aN).jT(0,new A.BH(s))
o=B.f.bO(a/p)*p
n=A.c([],q)
for(q=b+p*1e-9,m=o;m<=q;m+=p)B.b.t(n,B.f.aj(m/p)*p)
if(B.b.ga7(n)<b)B.b.t(n,B.b.ga7(n)+p)
return n},
Ku(a){var s,r,q,p,o,n,m,l,k,j,i,h,g=A.F(a),f=g.i("r<1>"),e=A.S(new A.r(a,g.i("v(1)").a(new A.BE()),f),f.i("o.E"))
if(e.length===0)return B.bH
s=B.b.bS(e,B.ah)
r=B.b.bS(e,B.ai)
if(s===r){g=A.AH(s)
f=e.length
return A.c([new A.ay(g,f,A.b0(f))],t.mD)}q=A.F5(s,r)
if(1>=q.length)return A.e(q,1)
p=(q[1]-q[0])/2
o=B.f.bO(s/p)*p
n=Math.min(B.f.bO((r-o)/p)+1,50)
m=A.ba(n,0,!1,t.S)
for(g=e.length,f=n-1,l=0;l<e.length;e.length===g||(0,A.p)(e),++l){k=Math.min(B.f.bO((e[l]-o)/p),f)
B.b.j(m,k,B.b.h(m,k)+1)}g=A.c([],t.mD)
for(j=0;j<n;j=i){f=A.AH(o+j*p)
i=j+1
k=A.AH(o+i*p)
h=m[j]
g.push(new A.ay(f+" \u2013 "+k,h,A.b0(h)))}return g},
JJ(a){var s,r,q,p,o,n,m
switch(a.a.a){case 0:s="Balkendiagramm"
break
case 1:s="Liniendiagramm"
break
case 2:s="Verteilung"
break
default:s=null}r=a.c
q=A.c([],t.s)
for(p=A.ap(r,0,A.aL(12,"count",t.S),A.F(r).c),o=p.$ti,p=new A.R(p,p.gl(0),o.i("R<Q.E>")),o=o.i("Q.E");p.m();){n=p.d
if(n==null)n=o.a(n)
q.push(n.a+": "+n.c)}m=B.b.B(q,"; ")
q=r.length
if(q===0)q=" ohne Werte"
else{q=q>12?" und "+(q-12)+" weitere":""
q=": "+m+q}return s+" \xbb"+a.b+"\xab"+q+"."},
JI(a5,a6,a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2="soft",a3={},a4=A.c([],t.J)
a4.push(new A.dc(8,16,a5.b,"start","text",13,!0))
s=a5.c
if(s.length===0){a4=A.S(a4,t.K)
a4.push(new A.dc(a6/2,a7/2,"Keine Werte","middle",a2,11,!1))
return a4}r=A.c([],t.gk)
for(q=s.length,p=0;p<s.length;s.length===q||(0,A.p)(s),++p){o=s[p].b
r.push(isFinite(o)?o:0)}n=A.F5(Math.min(0,B.b.bS(r,B.ah)),Math.max(0,B.b.bS(r,B.ai)))
a3.a=a3.b=null
q=[56,a6-12,30,a7-34]
m=q[0]
l=q[1]
a3.b=q[2]
a3.a=q[3]
k=new A.AJ(a3,n)
for(q=n.length,o=m-6,j=t.fU,p=0;p<n.length;n.length===q||(0,A.p)(n),++p){i=n[p]
h=A.c([new A.C(m,k.$1(i)),new A.C(l,k.$1(i))],j)
B.b.t(a4,new A.eZ(h,i===0?a2:"line",1,!1))
h=k.$1(i)
if(typeof h!=="number")return h.cL()
B.b.t(a4,new A.dc(o,h+4,A.AH(i),"end",a2,11,!1))}g=s.length
q=l-m
f=q/g
e=Math.max(1,B.f.h6(g*70/q))
d=new A.AI()
for(c=0;c<g;++c)if(B.e.an(c,e)===0){q=a3.a
if(!(c<s.length))return A.e(s,c)
B.b.t(a4,new A.dc(m+f*(c+0.5),q+16,d.$1(s[c].a),"middle",a2,11,!1))}b=k.$1(Math.max(0,B.b.gC(n)))
A:{a=a5.a
if(B.a7===a||B.W===a){a0=a===B.W?1:Math.min(f*0.25,12)
for(q=a0/2,o=f-a0,c=0;c<g;++c){if(!(c<r.length))return A.e(r,c)
a1=Math.min(A.JK(k.$1(r[c])),b)
if(!(c<r.length))return A.e(r,c)
j=k.$1(r[c])
if(typeof j!=="number")return j.c_()
B.b.t(a4,new A.hS(m+f*c+q,a1,Math.max(o,1),Math.abs(j-b)))}break A}if(B.am===a){q=A.c([],j)
for(c=0;c<g;++c){if(!(c<r.length))return A.e(r,c)
q.push(new A.C(m+f*(c+0.5),k.$1(r[c])))}B.b.t(a4,new A.eZ(q,"t0",2,g<=60))}}return a4},
IL(a){var s=A.a6(a,"&","&amp;")
s=A.a6(s,"<","&lt;")
s=A.a6(s,">","&gt;")
return A.a6(s,'"',"&quot;")},
EK(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g=new A.AK()
switch(b){case"dark":s=g.$1(new A.AM())
break
case"light":s=g.$1(new A.AN())
break
case"vars":s=g.$1(new A.AO())
break
default:s=A.b(g.$1(new A.AP()))+"@media(prefers-color-scheme:dark){"+A.b(g.$1(new A.AQ()))+"}"
break}r=new A.aw("")
q='<svg xmlns="http://www.w3.org/2000/svg" width="'+B.e.am(640,1)+'" height="'+B.e.am(280,1)+'" viewBox="0 0 '+B.e.am(640,1)+" "+B.e.am(280,1)+'" class="xc" role="img">'
r.a=q
s=q+("<title>"+A.IL(A.JJ(a))+"</title><style>"+s+' .xc text{font-family:system-ui,-apple-system,"Segoe UI",sans-serif}</style>')
r.a=s
r.a=s+'<rect class="xc-f-bg" width="100%" height="100%"/>'
for(s=A.JI(a,640,280),q=s.length,p=0;p<s.length;s.length===q||(0,A.p)(s),++p){o=s[p]
if(o instanceof A.hS){n='<rect class="xc-f-t0" x="'+B.f.am(o.a,1)+'" y="'+B.f.am(o.b,1)+'" width="'+B.f.am(o.c,1)+'" height="'+B.f.am(o.d,1)+'"/>'
r.a+=n
continue}if(o instanceof A.eZ){n=o.b
m=o.a
l=A.F(m)
l='<polyline class="xc-s-'+n+'" fill="none" stroke-width="'+B.e.am(o.c,1)+'" points="'+new A.Z(m,l.i("a(1)").a(new A.AR()),l.i("Z<1,a>")).B(0," ")+'"/>'
l=r.a+=l
if(o.d)for(k=m.length,n='<circle class="xc-f-'+n+'" cx="',j=0;j<m.length;m.length===k||(0,A.p)(m),++j){i=m[j]
l+=n+B.f.am(i.a,1)+'" cy="'+B.f.am(i.b,1)+'" r="3"/>'
r.a=l}continue}if(o instanceof A.dc){n=B.f.am(o.a,1)
m=B.f.am(o.b,1)
l=B.e.am(o.f,1)
k=o.r?' font-weight="600"':""
h=A.a6(o.c,"&","&amp;")
h=A.a6(h,"<","&lt;")
h=A.a6(h,">","&gt;")
n='<text class="xc-f-'+o.e+'" x="'+n+'" y="'+m+'" text-anchor="'+o.d+'" font-size="'+l+'"'+k+">"+A.a6(h,'"',"&quot;")+"</text>"
r.a+=n}}s=r.a+="</svg>"
return s.charCodeAt(0)==0?s:s},
hS:function hS(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
eZ:function eZ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
dc:function dc(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
BG:function BG(a){this.a=a},
BH:function BH(a){this.a=a},
BE:function BE(){},
AJ:function AJ(a,b){this.a=a
this.b=b},
AI:function AI(){},
AK:function AK(){},
AL:function AL(a){this.a=a},
AM:function AM(){},
AN:function AN(){},
AO:function AO(){},
AP:function AP(){},
AQ:function AQ(){},
AR:function AR(){},
hT:function hT(a,b,c){var _=this
_.a=a
_.b=b
_.e=_.d=_.c=null
_.f=0
_.r=c},
bq:function bq(a,b){this.a=a
this.b=b},
mb:function mb(a,b,c,d){var _=this
_.a=a
_.b=b
_.d=_.c=0
_.e=c
_.f=0
_.r=30
_.w=d
_.x=null},
EO(a){var s,r=new A.AV()
switch(a){case"dark":s=r.$1(B.a0)
break
case"light":s=r.$1(B.a1)
break
default:s=A.b(r.$1(B.a1))+"@media(prefers-color-scheme:dark){"+A.b(r.$1(B.a0))+"}"
break}return s},
AV:function AV(){},
AW:function AW(){},
BR(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o){return new A.de(b,n,g,j,o,i,a,f,k,l,c,d,m,e,h)},
D9(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){return new A.bM(a,f,l,h,i,d,o,n,e,b,m,g,k,c,p,j)},
iL:function iL(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
dp:function dp(a,b){this.a=a
this.b=b},
ag:function ag(){},
c1:function c1(a,b){this.a=a
this.b=b},
O:function O(a,b,c){this.a=a
this.b=b
this.c=c},
aH:function aH(a,b){this.a=a
this.b=b},
m:function m(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
e6:function e6(a,b,c){this.a=a
this.b=b
this.c=c},
f7:function f7(){},
bK:function bK(a,b){this.a=a
this.b=b},
dX:function dX(a,b,c){this.a=a
this.b=b
this.c=c},
h:function h(a,b,c,d,e,f,g,h,i,j,k,l,m){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i
_.y=j
_.z=k
_.Q=l
_.as=m},
dt:function dt(a,b,c){this.a=a
this.b=b
this.c=c},
n6:function n6(a){this.a=a},
aO:function aO(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
ai:function ai(a,b){this.a=a
this.b=b},
av:function av(a,b,c,d,e,f,g,h,i,j,k,l,m){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i
_.y=j
_.z=k
_.Q=l
_.as=m},
cw:function cw(a,b){this.a=a
this.b=b},
bE:function bE(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
bi:function bi(a,b,c){this.a=a
this.b=b
this.c=c},
aZ:function aZ(a,b){this.a=a
this.b=b},
cn:function cn(a,b){this.a=a
this.b=b},
de:function de(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i
_.y=j
_.z=k
_.Q=l
_.as=m
_.at=n
_.ax=o},
bM:function bM(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i
_.y=j
_.z=k
_.Q=l
_.as=m
_.at=n
_.ax=o
_.ay=p},
cX:function cX(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
lT:function lT(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
b6:function b6(a,b,c,d,e,f,g,h,i){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i},
fz:function fz(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.r=f
_.w=g
_.x=h},
du:function du(a,b,c,d,e,f,g,h,i,j,k,l,m,n){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i
_.y=j
_.z=k
_.Q=l
_.as=m
_.at=n},
AC(a,b){var s,r,q,p,o,n,m=b.toLowerCase(),l=A.c([],t.L)
for(s=J.a1(a),r=m.length;s.m();){q=s.gp()
p=q.a
o=q.b
n=q.c
if(B.a.E(p.toLowerCase(),m)&&p.length>r)l.push(new A.C(o,n))}return A.ap(l,0,A.aL(8,"count",t.S),t.O).b7(0)},
Bt(a,a0,a1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null
if(a0<0||a0>a.length)return b
s=B.a.u(a,0,a0)
r=B.a.bo(s)
q=A.q("^=?\\s*\\(?pl\\.",!0,!1,!1)
p=q.b.test(r)
if(!p&&!B.a.E(r,"="))return b
o=new A.Bz()
if(p){n=A.q("[\"']([^\"']*)$",!0,!1,!1).W(s)
if(n!=null&&(A.q("[\"']",!0,!1,!1).be(0,s).gl(0)&1)===1){q=n.b
m=q.index
if(!(m>=0&&m<s.length))return A.e(s,m)
l=a1.a
k=A.F(l)
j=k.i("+(a,a,a)(1)").a(new A.Bu(s[m]))
if(1>=q.length)return A.e(q,1)
q=q[1]
q.toString
return o.$2(m+1,A.AC(new A.Z(l,j,k.i("Z<1,+(a,a,a)>")),q))}i=A.q("(pl\\.[a-z_]*|(\\.(str|dt|list|arr|struct|cat|name|bin))?\\.[a-z_0-9]*)$",!0,!1,!1).W(s)
if(i==null)return b
q=i.b
if(0>=q.length)return A.e(q,0)
m=q[0]
m.toString
l=a1.d
k=l.$ti
return o.$2(q.index,A.AC(new A.bQ(new A.r(l,k.i("v(I.E)").a(new A.Bv(m)),k.i("r<I.E>")),k.i("+(a,a,a)(I.E)").a(new A.Bw()),k.i("bQ<I.E,+(a,a,a)>")),m))}h=A.q("([A-Za-z_][A-Za-z0-9_]*)?\\[@?\\[?([^\\[\\]]*)$",!0,!1,!1).W(s)
if(h!=null){q=h.b
if(1>=q.length)return A.e(q,1)
if(q[1]==null)g=b
else{m=a1.b.ga2()
l=A.t(m)
g=A.a_(new A.r(m,l.i("v(o.E)").a(new A.Bx(h)),l.i("r<o.E>")),t.N)}if(1>=q.length)return A.e(q,1)
if(q[1]==null)f=a1.a
else{m=a1.b.h(0,g)
f=m==null?B.N:m}if(2>=q.length)return A.e(q,2)
q=q[2]
m=q.length
l=A.F(f)
k=l.i("+(a,a,a)(1)").a(new A.By(g))
q=q
q.toString
return o.$2(a0-m,A.AC(new A.Z(f,k,l.i("Z<1,+(a,a,a)>")),q))}i=A.q("[A-Za-z\xc4\xd6\xdc\xe4\xf6\xfc\xdf_][A-Za-z0-9_.\xc4\xd6\xdc\xe4\xf6\xfc\xdf]*$",!0,!1,!1).W(s)
if(i==null)return b
if((B.a.be('"',s).gl(0)&1)===1)return b
q=i.b
m=A.c([],t.cY)
for(l=a1.a,k=l.length,e=0;e<l.length;l.length===k||(0,A.p)(l),++e){d=l[e]
j=A.q("^[A-Za-z_][A-Za-z0-9_]*$",!0,!1,!1)
m.push(new A.ay(d,j.b.test(d)?d:"[@["+d+"]]","Spalte"))}for(l=a1.b.ga2(),l=l.gD(l);l.m();){k=l.gp()
m.push(new A.ay(k,k+"[","Tabelle"))}for(l=a1.c,k=l.length,e=0;e<l.length;l.length===k||(0,A.p)(l),++e){c=l[e]
m.push(new A.ay(c,c+"(","Funktion"))}if(0>=q.length)return A.e(q,0)
l=q[0]
l.toString
return o.$2(q.index,A.AC(m,l))},
Kq(a,b,c,d){var s,r,q,p,o,n=B.a.A(a).toLowerCase()
if(B.a.E(n,"=")||B.a.E(n,"pl.")){s=d.$2(a,b)
return s}s=A.c([],t.L)
for(r=c.length,q=0;q<c.length;c.length===r||(0,A.p)(c),++q){p=c[q]
if(B.a.E(p.toLowerCase(),n)&&p.toLowerCase()!==n)s.push(new A.C(p,"Wert"))}o=A.ap(s,0,A.aL(8,"count",t.S),t.O).b7(0)
return o.length===0?null:new A.cw(0,o)},
ij:function ij(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
Bz:function Bz(){},
Bu:function Bu(a){this.a=a},
Bv:function Bv(a){this.a=a},
Bw:function Bw(){},
Bx:function Bx(a){this.a=a},
By:function By(a){this.a=a},
H(a){var s,r,q,p,o=A.c([],t.t)
t.g.a(a)
s=J.a1(a==null?B.l:a)
r=t.f
q=t.N
p=t.z
while(s.m())o.push(r.a(s.gp()).K(0,q,p))
return o},
ch(a){var s,r,q,p,o,n,m,l=B.a.A(A.b(a==null?"":a)),k=B.a.aH(l,"(")
if(k<0||!B.a.aG(l,")"))return new A.C(l,B.N)
s=B.a.u(l,k+1,l.length-1)
r=A.c([],t.s)
for(q=s.length,p=0,o=0,n=0;n<q;++n){m=s[n]
if(m==="(")++p
if(m===")")--p
if(m===","&&p===0){B.b.t(r,B.a.A(B.a.u(s,o,n)))
o=n+1}}q=B.a.A(B.a.O(s,o))
if(q.length!==0)B.b.t(r,q)
return new A.C(B.a.u(l,0,k),r)},
jW(a){var s,r,q=A.ch(a)
A:{if("Enum"===q.a){s=q.b
r=s
break A}r=null
break A}return r},
eL(a){var s,r,q,p,o,n,m,l,k=A.ch(a)
A:{if("Struct"===k.a){s=k.b
r=A.c([],t.L)
for(q=s.length,p=t.s,o=0;o<s.length;s.length===q||(0,A.p)(s),++o){n=A.c(s[o].split(":"),p)
if(n.length>=1){m=n[0]
l=B.b.c0(n,1)
r.push(new A.C(B.a.A(m),B.a.A(B.b.B(l,":"))))}}break A}r=null
break A}return r},
bZ(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=null,d=A.ch(a)
A:{s=d.a
if(""!==s)r="Null"===s
else r=!0
if(r){r="noch ohne Typ"
break A}if("Enum"===s){r=d.b.length
q=r===1?"Wert":"Werte"
q="Auswahl \xb7 "+r+" "+q
r=q
break A}if("Struct"===s){r="Felder \xb7 "+d.b.length
break A}p="List"===s
o=e
n=e
if(p){o=d.b
n=o.length
r=n
r=r===1}else r=!1
if(r){r=p?o:d.b
if(0>=r.length)return A.e(r,0)
m=r[0]
l=m
r="Liste von "+A.bZ(l)
break A}k="Array"===s
j=e
if(k){if(p){r=n
i=p}else{o=d.b
n=o.length
r=n
p=!0
i=!0}j=r===2
r=j}else{i=p
r=!1}if(r){if(p)r=o
else{o=d.b
r=o
p=!0}if(0>=r.length)return A.e(r,0)
m=r[0]
l=m
r=p?o:d.b
if(1>=r.length)return A.e(r,1)
h=r[1]
g=h
r=g+" \xd7 "+A.bZ(l)
break A}if("Decimal"===s)if(k)r=j
else{if(i)r=n
else{if(p)r=o
else{o=d.b
r=o
p=!0}n=r.length
r=n}j=r===2
r=j}else r=!1
if(r){r=p?o:d.b
if(1>=r.length)return A.e(r,1)
h=r[1]
f=h
r="Dezimalzahl, "+f+" Stellen"
break A}if("Datetime"===s){r="Datum und Zeit"
break A}if("Duration"===s){r="Dauer"
break A}r=A.q("^U?Int(8|16|32|64|128)$",!0,!1,!1)
r=r.b.test(s)
if(r){r="Zahl (ganz)"
break A}if("Float32"!==s)r="Float64"===s
else r=!0
if(r){r="Zahl"
break A}if("String"===s){r="Text"
break A}if("Boolean"===s){r="Wahr/Falsch"
break A}if("Date"===s){r="Datum"
break A}if("Time"===s){r="Uhrzeit"
break A}if("Categorical"===s){r="Kategorie"
break A}r=A.b(a)
break A}return r},
dS(a0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null,a=A.ch(a0)
A:{s=a.a
if("Enum"===s){r="Auswahl aus: "+B.b.B(a.b,", ")
break A}if("Struct"===s){r=A.c([],t.s)
for(q=A.eL(a0),p=q.length,o=0;o<q.length;q.length===p||(0,A.p)(q),++o){n=q[o]
r.push(n.a+" ("+A.bZ(n.b)+")")}r="Felder: "+B.b.B(r,", ")
break A}m="List"===s
r=m
l=!r
k=b
if(l){k="Array"===s
r=k}else r=!0
j=b
i=b
h=b
g=!1
f=b
q=!1
if(r){j=a.b
i=j.length>=1
r=i
if(r){if(0>=j.length)return A.e(j,0)
h=j[0]
f=h
r=A.eL(f)!=null
g=!0}else r=q
e=!0
d=!0}else{r=q
e=!1
d=!1}if(r){r=A.c([],t.s)
for(q=A.eL(f),p=q.length,o=0;o<q.length;q.length===p||(0,A.p)(q),++o){n=q[o]
r.push(n.a+" ("+A.bZ(n.b)+")")}r="Je Zeile eine Tabelle mit den Spalten "+B.b.B(r,", ")
break A}r=!m
if(r)if(l)q=k
else{k="Array"===s
q=k
l=!0}else q=!0
f=b
p=!1
if(q){c=!0
if(d)q=i
else{if(e)q=j
else{j=a.b
q=j
e=c}i=q.length>=1
q=i
d=!0}if(q){if(g)f=h
else{if(e)q=j
else{j=a.b
q=j
e=c}if(0>=q.length)return A.e(q,0)
h=q[0]
f=h
g=!0}q=A.dS(f).length!==0}else q=p}else q=p
if(q){r="Liste, jedes Element \u2013 "+A.dS(f)
break A}if(r)if(l)r=k
else{k="Array"===s
r=k}else r=!0
if(r)if(d)r=i
else{if(e)r=j
else{j=a.b
r=j
e=!0}i=r.length>=1
r=i}else r=!1
if(r){if(g)f=h
else{r=e?j:a.b
if(0>=r.length)return A.e(r,0)
h=r[0]
f=h}r="Liste von "+A.bZ(f)
break A}r=""
break A}return r},
aB(a){if(a==null)return""
if(A.dO(a))return a?"WAHR":"FALSCH"
if(typeof a!="number")return A.b(a)
if(!isFinite(a))return A.b(a)
return A.b0(a===B.f.aX(a)&&Math.abs(a)<1e15?B.f.aj(a):B.f.aj(a*1e6)/1e6)},
b0(a){var s,r,q,p,o,n,m,l,k=B.f.n(Math.abs(a))
if(B.a.q(k,"e")||B.a.q(k,"E")){s=a<0?"-":""
return s+B.a.Y(k,".",",")}r=A.c(k.split("."),t.s)
s=r.length>=1
if(s){q=r[0]
p=B.b.c0(r,1)}else{q=null
p=null}if(!s)throw A.k(A.bk("Pattern matching error"))
o=new A.aw("")
for(s=q.length,n=0,m="";n<s;++n){if(n>0&&B.e.an(s-n,3)===0)m=o.a=m+"."
m+=q[n]
o.a=m}l=p.length===0||B.b.gC(p)==="0"?"":","+B.b.gC(p)
s=a<0?"-":""
return s+o.n(0)+l},
eO(a){var s=B.a.A(a),r=A.q("^[-+]?\\d{1,3}(\\.\\d{3})+(,\\d+)?$",!0,!1,!1)
if(r.b.test(s))return A.ed(B.a.Y(A.a6(s,".",""),",","."))
r=A.q("^[-+]?\\d*,\\d+$",!0,!1,!1)
if(r.b.test(s))return A.ed(B.a.Y(s,",","."))
r=A.q("^[-+]?(\\d+\\.?\\d*|\\.\\d+)([eE][-+]?\\d+)?$",!0,!1,!1)
if(r.b.test(s))return A.ed(s)
return null},
jY(a){var s,r,q,p,o,n=A.q("^(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})(\\s+.*)?$",!0,!1,!1).W(B.a.A(a))
if(n==null)return null
s=n.b
r=s.length
if(3>=r)return A.e(s,3)
q=s[3]
p=s[2]
p.toString
p=B.a.bm(p,2,"0")
o=s[1]
o.toString
o=B.a.bm(o,2,"0")
if(4>=r)return A.e(s,4)
s=s[4]
if(s==null)s=""
return A.b(q)+"-"+p+"-"+o+s},
k2(a8,a9){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7=typeof a8=="string"
if(a7)l=A.ch(a9).a==="Date"||A.ch(a9).a==="Datetime"
else l=!1
if(l){p=A.q("^(\\d{4})-(\\d{2})-(\\d{2})(.*)$",!0,!1,!1).W(a8)
if(p==null)s=a8
else{s=p.b
o=s.length
if(3>=o)return A.e(s,3)
a7=s[3]
l=s[2]
k=s[1]
if(4>=o)return A.e(s,4)
s=s[4]
s.toString
s=A.b(a7)+"."+A.b(l)+"."+A.b(k)+B.a.Y(s,"T"," ")}return s}l=!1
if(a7)if(A.ch(a9).a==="Decimal"){l=A.q("^-?\\d+(\\.\\d+)?$",!0,!1,!1)
l=l.b.test(a8)}if(l){j=A.c(a8.split("."),t.s)
s=j.length>=1
if(s){i=j[0]
h=B.b.c0(j,1)}else{i=null
h=null}if(!s)throw A.k(A.bk("Pattern matching error"))
g=A.hA(i)
s=g===0&&J.FI(i,"-")?"-":""
o=A.b0(g)
a7=h.length===0?"":","+B.b.gC(h)
return s+o+a7}if(!a7||!B.b.q(B.bs,A.ch(a9).a))return A.aB(a8)
f=A.F3(a8,a9)
if(t.fe.b(f)){e=t.a.a(f.a)
d=t.bO.a(f.b)
s=d.length
if(s===0)s="keine Zeilen"
else{o=s===1?"Zeile":"Zeilen"
a7=t.s
l=A.c([],a7)
for(k=d.length,c=t.N,b=0;b<d.length;d.length===k||(0,A.p)(d),++b){a=d[b]
a0=A.c([],a7)
for(a1=A.aR(a,0,c),a2=J.a1(a1.a),a3=a1.b,a1=new A.a4(a2,a3,A.t(a1).i("a4<1>"));a1.m();){a4=a1.c
a4=a4>=0?new A.C(a3+a4,a2.gp()):A.W(A.af())
a5=a4.a
if(!(a5>=0&&a5<e.length))return A.e(e,a5)
a0.push(e[a5]+" "+a4.b)}l.push(B.b.B(a0,", "))}s=""+s+" "+o+": "+B.b.B(l,"; ")}return s}try{s=null
r=B.p.bg(a8,null)
A:{q=null
if(t.kS.b(r)){q=r
s=J.cP(q)?"[ ]":J.BO(q,A.F9(),t.N).B(0," \xb7 ")
break A}p=null
if(t.d2.b(r)){p=r
o=A.c([],t.s)
for(a7=p.gae(),a7=a7.gD(a7);a7.m();){n=a7.gp()
J.eR(o,A.b(n.a)+" "+A.b(A.Ak(n.b)))}s=J.hF(o," \xb7 ")
break A}m=null
m=r
s=A.aB(m)
break A}s=s
return s}catch(a6){if(t.lW.b(A.ae(a6)))return a8
else throw a6}},
Ak(a){var s,r,q
A:{if(a==null){s="\u2013"
break A}if(t.j.b(a)){s="["+J.BO(a,A.F9(),t.N).B(0,", ")+"]"
break A}if(t.f.b(a)){s=A.c([],t.s)
for(r=a.gae(),r=r.gD(r);r.m();){q=r.gp()
s.push(A.b(q.a)+" "+A.Ak(q.b))}s="{"+B.b.B(s,", ")+"}"
break A}if(""===a){s='""'
break A}s=A.aB(a)
break A}return s},
F3(a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=null,a2=A.ch(a4)
A:{h=a2.a
if("List"!==h)g="Array"===h
else g=!0
if(g){f=a2.b
e=f.length>=1}else{f=a1
e=!1}if(e){e=g?f:a2.b
if(0>=e.length)return A.e(e,0)
e=A.eL(e[0])
break A}e=a1
break A}s=e
if(s==null||typeof a3!="string")return a1
try{r=B.p.bg(a3,a1)
if(!t.j.b(r))return a1
e=t.s
q=A.c([],e)
for(d=s,c=d.length,b=0;b<d.length;d.length===c||(0,A.p)(d),++b){p=d[b]
o=null
n=p
o=n.a
J.eR(q,o)}m=q
l=A.c([],t.E)
for(q=J.a1(r),p=t.f;q.m();){k=q.gp()
j=A.c([],e)
for(d=m,c=d.length,b=0;b<d.length;d.length===c||(0,A.p)(d),++b){i=d[b]
a=p.b(k)&&k.h(0,i)!=null?A.Ak(k.h(0,i)):""
J.eR(j,a)}J.eR(l,j)}return new A.C(m,l)}catch(a0){if(t.lW.b(A.ae(a0)))return a1
else throw a0}},
hC(a,b){var s,r,q,p=B.a.A(a)
if(p.length===0)return null
if(B.b.q(B.az,b)){s=A.jY(p)
return s==null?p:s}if(B.b.q(B.bx,b))return p
r=A.q("^(true|false|wahr|falsch)$",!1,!1,!1)
if(r.b.test(p))s=b==null||b.length===0||b==="Null"||b==="Boolean"
else s=!1
if(s){s=A.q("^(true|wahr)$",!1,!1,!1)
return s.b.test(p)}if((b==null||b.length===0||b==="Null")&&A.jY(p)!=null)return A.jY(p)
q=b==="String"?null:A.eO(p)
if(q==null||isNaN(q))return a
return q===B.f.aX(q)&&Math.abs(q)<1e15?B.f.aj(q):q},
JL(a,b){var s,r,q,p,o,n=B.a.A(a),m=n.toLowerCase()
if(B.b.q(b,n))return n
s=A.F(b)
r=s.i("v(1)")
s=s.i("r<1>")
q=s.i("o.E")
p=A.S(new A.r(b,r.a(new A.AS(m)),s),q)
if(p.length===1)return B.b.gdL(p)
o=A.S(new A.r(b,r.a(new A.AT(m)),s),q)
return n.length!==0&&o.length===1?B.b.gdL(o):null},
cf(a){var s,r,q,p,o,n=A.q(" \\(row (\\d+) and (\\d+) more\\)$",!0,!1,!1),m=a==null,l=n.W(A.b(m?"":a))
if(l!=null){n=l.b
if(2>=n.length)return A.e(n,2)
s=n[2]
s.toString
r=A.hA(s)
s=A.cf(B.a.u(A.b(m?"":a),0,n.index))
if(1>=n.length)return A.e(n,1)
n=n[1]
m=r===0?"":" und "+r+" weitere"
return s+" (Zeile "+A.b(n)+m+")"}q=A.b(m?"":a)
p=A.q("^it depends on the value of ([A-Z]+\\d+)",!0,!1,!1).W(q)
if(p!=null){n=p.b
if(1>=n.length)return A.e(n,1)
return"rechnet mit dem Wert, der beim \xd6ffnen in "+A.b(n[1])+" stand"}n=B.aB.ga2()
m=A.t(n)
o=new A.r(n,m.i("v(o.E)").a(B.a.ghQ(q)),m.i("r<o.E>")).aU(0,null,new A.BC(),t.u)
if(o==null)n=q
else{n=B.aB.h(0,o)
n.toString
m=o.length
n+=q.length>m&&q[m]===":"?B.a.O(q,m):""}return n},
CG(a,b,c){var s,r,q,p
if(b===0)s="Keine Formeln: alles sind Daten."
else{s=b===1?"Formel rechnet":"Formeln rechnen"
r=B.f.aj(100*a/b)
if(a===b)q="."
else{q=b-a
q=q===1?"eine rechnet":""+q+" rechnen"
p=c.length===0?"":": "+c
p="; "+q+" \xfcber die Excel-Mappe"+p+"."
q=p}q=""+a+" von "+b+" "+s+" sofort ("+r+" %)"+q
s=q}return s},
Ks(a){var s,r,q,p,o=A.q("(?:^|: )([a-z0-9_]+)\\((.*?)\\): (.*)$",!0,!0,!1).W(a)
if(o!=null){s=$.CQ()
r=o.b
if(1>=r.length)return A.e(r,1)
r=!s.U(r[1])
s=r}else s=!0
if(s)return null
s=o.b
r=s.length
if(1>=r)return A.e(s,1)
q=s[1]
q.toString
if(2>=r)return A.e(s,2)
r=s[2]
p=t.s
r=r.length===0?A.c([],p):A.c(r.split("|"),p)
if(3>=s.length)return A.e(s,3)
s=s[3]
s.toString
return new A.ay(q,r,s)},
k1(a){var s,r,q,p,o,n,m,l,k,j,i=A.Ks(a)
if(t.e0.b(i)){s=i.a
r=t.a.a(i.b)
return $.CQ().h(0,s).$1(r)}q=B.a.Y(a,A.q("^cannot write [^:]+: ",!0,!1,!1),"")
p=A.q("^(.+?): (.*) is no (date and time|date|time of day|duration) \\(",!0,!1,!1).W(q)
if(p!=null){o=p.b
n=o.length
if(1>=n)return A.e(o,1)
m=o[1]
if(2>=n)return A.e(o,2)
l=o[2]
if(3>=n)return A.e(o,3)
o=o[3]
n=o==="date"||o==="date and time"?"":"e"
return A.b(m)+": \xbb"+A.b(l)+"\xab ist kein"+n+" "+A.b(B.bT.h(0,o))+". Nichts wurde ge\xe4ndert."}k=A.q("^(.*?)(pl\\.\\w+|the method \\S+) is not read here(.*)$",!0,!0,!1).W(q)
if(k!=null){o=k.b
n=o.length
if(1>=n)return A.e(o,1)
m=o[1]
if(2>=n)return A.e(o,2)
n=o[2]
n.toString
n=B.a.Y(n,"the method ","Die Methode ")
if(3>=o.length)return A.e(o,3)
o=o[3]
o.toString
return A.b(m)+n+" wird hier nicht gelesen"+B.a.Y(o,"; did you mean","; gemeint vielleicht")}if(A.q("\\b(the|is|not|no|of|cannot|has|be|for|with|are|was)\\b",!0,!1,!1).be(0,q).gl(0)>=2){o=A.q("[\xe4\xf6\xfc\xc4\xd6\xdc\xdf\xbb]",!0,!1,!1)
j=!o.b.test(q)}else j=!1
return j?"Technischer Hinweis: "+q:q},
K6(a,b){var s,r,q,p,o,n,m=t.t,l=A.c([],m)
for(s=B.a.az(b,A.q("\\s+(?:und|and)\\s+",!1,!1,!1)),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
o=B.a.A(p)
if(o.length!==0){n=Date.now()
o=A.Jm(a,o,new A.aX(n,0,!1))
B.b.v(l,o==null?A.c([A.K5(a,p)],m):o)}}return l},
Jm(a,b,c){var s,r,q,p,o=new A.Aq()
switch(b.toLowerCase()){case"dieser monat":s=new A.C(A.df(A.bF(c),A.cv(c)),A.df(A.bF(c),A.cv(c)+1))
break
case"letzter monat":s=new A.C(A.df(A.bF(c),A.cv(c)-1),A.df(A.bF(c),A.cv(c)))
break
case"dieses jahr":s=new A.C(A.df(A.bF(c),1),A.df(A.bF(c)+1,1))
break
case"letztes jahr":s=new A.C(A.df(A.bF(c)-1,1),A.df(A.bF(c),1))
break
default:s=B.aJ
break}r=s.a
q=s.b
if(r==null||q==null)return null
s=t.N
p=t.z
return A.c([A.f(["column",a,"op",">=","value",o.$1(r)],s,p),A.f(["column",a,"op","<","value",o.$1(q)],s,p)],t.t)},
EZ(a){var s,r,q,p,o,n,m=B.a.A(a)
if(!B.a.E(m,"="))return null
s=A.c([],t.s)
for(r=B.a.O(m,1).split(";"),q=r.length,p=0;p<q;++p)s.push(B.a.A(r[p]))
if(s.length<2){r=A.q("^leer$",!1,!1,!1)
q=B.b.gC(s)
r=!r.b.test(q)}else r=!1
if(r)return null
r=A.c([],t.o)
for(q=s.length,p=0;p<s.length;s.length===q||(0,A.p)(s),++p){o=s[p]
if(o.length!==0){n=A.q("^leer$",!1,!1,!1)
r.push(n.b.test(o)?null:o)}}return r},
Ko(a){var s,r,q,p
if(a.length===1&&B.b.gC(a)==null)s="leer"
else{s=A.c([],t.s)
for(r=a.length,q=0;q<a.length;a.length===r||(0,A.p)(a),++q){p=a[q]
s.push(p==null?"leer":p)}s="= "+B.b.B(s,"; ")}return s},
K5(a,b){var s,r,q,p,o,n,m,l,k=B.a.A(b),j=A.EZ(k)
if(j!=null){s=new A.B7()
r=A.c([],t.o)
for(q=j.length,p=0;p<j.length;j.length===q||(0,A.p)(j),++p)r.push(s.$1(j[p]))
return A.f(["column",a,"op","in","value",r],t.N,t.z)}r=A.q("^(leer|empty)$",!1,!1,!1)
if(r.b.test(k))return A.f(["column",a,"op","empty"],t.N,t.z)
r=A.q("^(nicht leer|not empty)$",!1,!1,!1)
if(r.b.test(k))return A.f(["column",a,"op","not empty"],t.N,t.z)
o=A.q("^(<=|>=|!=|=|<|>)\\s*(.*)$",!0,!1,!1).W(k)
r=t.N
q=t.z
if(o!=null){n=o.b
m=n.length
if(1>=m)return A.e(n,1)
l=n[1]
if(2>=m)return A.e(n,2)
n=n[2]
n.toString
q=A.f(["column",a,"op",l,"value",new A.B8().$1(n)],r,q)
r=q}else r=A.f(["column",a,"op","contains","value",k],r,q)
return r},
Cx(a){var s,r
for(a=A.J(a)+1,s="";a>0;a=B.e.ai(r,26)){r=a-1
s=A.ak(65+B.e.an(r,26))+s}return s},
F1(a){var s,r,q,p,o,n=A.q("^([A-Z]+)(\\d+):([A-Z]+)(\\d+)$",!0,!1,!1).W(a)
if(n==null)return null
s=new A.BA()
r=n.b
if(2>=r.length)return A.e(r,2)
q=r[2]
q.toString
q=A.hA(q)
if(1>=r.length)return A.e(r,1)
p=r[1]
p.toString
p=s.$1(p)
if(4>=r.length)return A.e(r,4)
o=r[4]
o.toString
o=A.hA(o)
if(3>=r.length)return A.e(r,3)
r=r[3]
r.toString
return new A.cb([q-1,p,o-1,s.$1(r)])},
mZ(a){var s,r=null,q=A.ap(A.c(a.split("/"),t.s),1,r,t.N),p=q.$ti,o=p.i("Z<Q.E,a>"),n=A.S(new A.Z(q,p.i("a(Q.E)").a(A.EN()),o),o.i("Q.E"))
q=new A.n_(n)
s=A.a_(new A.r(B.ay,t.ms.a(new A.n0(q)),t.fM),t.nB)
if(s==null)s=B.i
p=q.$1(0)
if(n.length>2)q=q.$1(2)==null?r:A.ap(n,2,r,A.F(n).c).B(0,"/")
else q=r
return new A.a5(p,s,q)},
ci(a,b){var s
if(a==="count")s="Anzahl"
else{s=A.a_(new A.r(B.Z,t.kz.a(new A.BI(a)),t.g3),t.O)
s=s==null?null:s.b
if(s==null)s=a
s=s+" von "+A.b(b)}return s},
F8(a,b){var s,r,q=A.aY(a,t.N,t.z)
q.j(0,"how",b)
s=a.h(0,"name")
r=a.h(0,"how")
if(J.i(s,A.ci(A.b(r==null?"sum":r),a.h(0,"column"))))q.j(0,"name",A.ci(b,a.h(0,"column")))
return q},
K4(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=B.a.A(a)
if(c.length===0||B.a.E(c,"pl.")||B.a.E(c,"("))return c
s=A.c([],t.s)
for(r=B.a.az(c,A.q("\\s+(?:und|and)\\s+|\\s*&\\s*",!1,!1,!1)),q=r.length,p=A.F(b),o=p.i("v(1)"),p=p.i("r<1>"),n=t.N,m=0;m<r.length;r.length===q||(0,A.p)(r),++m){l=r[m]
k=A.q("^(.+?)\\s*(<=|>=|!=|<>|==|=|<|>)\\s*(.*)$",!0,!1,!1).W(B.a.A(l))
j=k==null
i=j?null:A.a_(new A.r(b,o.a(new A.B5(k)),p),n)
if(j||i==null)throw A.k(A.aD("\xbb"+l+"\xab ist keine Bedingung: eine Spalte ("+B.b.B(b,", ")+"), dann =, !=, <, <=, > oder >=, dann ein Wert; mehrere mit \xbbund\xab.",null,null))
j=k.b
h=j.length
if(2>=h)return A.e(j,2)
g=j[2]
g.toString
A:{if("="===g||"=="===g){g="=="
break A}if("<>"===g||"!="===g){g="!="
break A}break A}if(3>=h)return A.e(j,3)
j=j[3]
j.toString
f=B.a.A(j)
j=A.a6(i,"\\","\\\\")
e="pl.col("+('"'+A.a6(j,'"','\\"')+'"')+")"
j=A.q("^(leer|empty)$",!1,!1,!1)
if(j.b.test(f))j=g==="=="||g==="!="
else j=!1
if(j){j=g==="=="?"is_null":"is_not_null"
B.b.t(s,e+"."+j+"()")}else{d=A.eO(f)
if(d!=null){j=d===B.f.aX(d)&&Math.abs(d)<1e15?B.f.aj(d):d
B.b.t(s,e+" "+g+" "+A.b(j))}else{j=A.q("^(true|false|wahr|falsch)$",!1,!1,!1)
h=e+" "+g
if(j.b.test(f)){j=A.q("^(true|wahr)$",!1,!1,!1)
j=j.b.test(f)?"True":"False"
B.b.t(s,h+" "+j)}else{j=A.q("^[\"']|[\"']$",!0,!1,!1)
j=A.a6(f,j,"")
j=A.a6(j,"\\","\\\\")
B.b.t(s,h+" "+('"'+A.a6(j,'"','\\"')+'"'))}}}}return s.length===1?B.b.gdL(s):new A.Z(s,t.gL.a(new A.B6()),t.gQ).B(0," & ")},
Be(a,b){var s,r,q=t.N
q=A.u(q,q)
for(s=b.gae(),s=s.gD(s);s.m();){r=s.gp()
q.j(0,r.b,r.a)}return A.bl(a,q,B.a.q(a,";"),!1)},
bl(a,b,c,d){var s,r,q,p,o,n,m,l,k,j,i,h,g="^\\d+(\\.\\d+)?([eE][-+]?\\d+)?",f=new A.aw(""),e=t.N
e=A.u(e,e)
for(s=b.gae(),s=s.gD(s);s.m();){r=s.gp()
e.j(0,r.a.toUpperCase(),r.b)}q=new A.A5()
for(s=a.length,r=!d,p=0;p<s;){if(!(p>=0))return A.e(a,p)
o=a[p]
if(o==='"'||o==="'"){n=p+1
for(;;){m=!1
if(n<s)if(a[n]===o){l=n+1
if(l<s){m=a[l]===o
if(m)n=l}}else m=!0
if(!m)break;++n}k=n+1
m=B.a.u(a,p,B.e.aA(k,0,s))
f.a+=m
p=k
continue}if(o==="["){for(n=p,j=0;n<s;++n){m=a[n]
if(m==="[")++j
if(m==="]"){--j
m=j===0}else m=!1
if(m)break}k=n+1
m=B.a.u(a,p,B.e.aA(k,0,s))
f.a+=m
p=k
continue}m=A.q("[0-9]",!0,!1,!1)
if(m.b.test(o))if(p!==0){m=p-1
if(!(m>=0))return A.e(a,m)
m=!q.$1(a[m])}else m=!0
else m=!1
if(m){if(d)m=g
else m=c?"^\\d+(,\\d+)?([eE][-+]?\\d+)?":g
m=A.q(m,!0,!1,!1).W(B.a.O(a,p)).b
if(0>=m.length)return A.e(m,0)
m=m[0]
m.toString
if(d)i=A.k3(m,".",",",0)
else i=A.k3(m,",",".",0)
f.a+=i
p+=m.length
continue}m=A.q("[A-Za-z\xc4\xd6\xdc\xe4\xf6\xfc\xdf_]",!0,!1,!1)
if(m.b.test(o))if(p!==0){m=p-1
if(!(m>=0))return A.e(a,m)
m=!q.$1(a[m])}else m=!0
else m=!1
if(m){m=A.q("^[A-Za-z0-9_.\xc4\xd6\xdc\xe4\xf6\xfc\xdf]+",!0,!1,!1).W(B.a.O(a,p)).b
if(0>=m.length)return A.e(m,0)
h=m[0]
p+=h.length
if((p<s?a[p]:"")==="("){m=e.h(0,h.toUpperCase())
if(m==null)m=h}else m=h
f.a+=m
continue}if(d&&o===",")f.a+=";"
else{m=r&&c&&o===";"
i=f.a
if(m)f.a=i+","
else f.a=i+o}++p}e=f.a
return e.charCodeAt(0)==0?e:e},
ES(b4,b5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2=null,b3=1000
if(typeof b4!="number"||typeof b5!="string"||b5.length===0||b5==="General"||!isFinite(b4))return b2
s=B.b.gC(b5.split(";"))
r=A.q("\\[\\$([^\\]\\-]*)(-[^\\]]*)?\\]",!0,!1,!1).W(s)
if(r!=null){q=r.b
if(1>=q.length)return A.e(q,1)
p=q[1]
q=q[0]
q.toString
s=B.a.Y(s,q,p.length===0?"":'"'+p+'"')}q=A.q("\\[[^\\]]*\\]",!0,!1,!1)
s=A.a6(s,q,"")
q=A.q('"[^"]*"',!0,!1,!1)
q=A.a6(s,q,"")
o=A.q("\\\\.",!0,!1,!1)
q=A.a6(q,o,"")
o=A.q("[_*].",!0,!1,!1)
n=A.a6(q,o,"")
q=A.q("[dyh]|mmm|m+[-./]|[-./]m+",!1,!1,!1)
if(q.b.test(n)&&!B.a.q(n,"0")){q=A.G6(1899,12,30)
o=A.Db(B.f.aj(b4*864e5)).a
m=B.e.an(o,b3)
l=B.e.ai(o-m,b3)
k=q.b+m
j=B.e.an(k,b3)
i=new A.aX(A.G8(q.a+B.e.ai(k-j,b3)+l,j),j,q.c)
q=new A.Bc()
o=A.b(q.$1(A.fs(i)))
h=A.b(q.$1(A.cv(i)))
g=A.b(q.$1(A.C3(i)))
q=A.b(q.$1(A.C4(i)))
f=A.q("[dy]",!1,!1,!1)
e=f.b.test(n)||B.a.q(n.toLowerCase(),"mm-dd")
f=A.q("h",!1,!1,!1)
d=f.b.test(n)
f=A.c([],t.s)
if(e)f.push(o+"."+h+"."+A.bF(i))
if(d)f.push(g+":"+q)
return B.b.B(f," ")}c=A.q("[#0,]*[0#](\\.[0#]+)?",!0,!1,!1).W(n)
if(c==null)return b2
b=B.a.q(n,"%")
q=c.b
if(1>=q.length)return A.e(q,1)
o=q[1]
if(o==null)a=0
else{o=o
o.toString
a=new A.r(A.c(B.a.O(o,1).split(""),t.s),t.k.a(new A.Ba()),t.D).gl(0)}if(1>=q.length)return A.e(q,1)
o=q[1]
if(o==null)a0=0
else{o=o
o.toString
a0=new A.r(A.c(B.a.O(o,1).split(""),t.s),t.k.a(new A.Bb()),t.D).gl(0)}if(0>=q.length)return A.e(q,0)
a1=B.a.q(B.b.gC(q[0].split(".")),",")
a2=B.f.am(Math.abs(b?b4*100:b4),a+a0)
if(a0>0)a2=B.a.Y(B.a.Y(a2,A.q("0{1,"+a0+"}$",!0,!1,!1),""),A.q("\\.$",!0,!1,!1),"")
q=t.s
a3=A.c(a2.split("."),q)
o=a3.length>=1
if(o){a4=a3[0]
a5=B.b.c0(a3,1)}else{a5=b2
a4=a5}if(!o)throw A.k(A.bk("Pattern matching error"))
a6=new A.aw("")
for(o=a4.length,a7=0,h="";a7<o;++a7){if(a1&&a7>0&&B.e.an(o-a7,3)===0)h=a6.a=h+"."
h+=a4[a7]
a6.a=h}o=(b?b4*100:b4)<0&&A.JZ(a2)!==0?"-":""
h=a6.n(0)
g=a5.length===0?"":","+B.b.gC(a5)
a8=B.a.aH(s,A.q("[#0]",!0,!1,!1))
f=new A.Bd()
a9=a8<0
b0=f.$1(B.a.u(s,0,a9?0:a8))
b1=f.$1(B.a.O(s,a9?0:a8))
q=A.c([],q)
if(b0.length!==0)q.push(b0)
f=b?" %":""
q.push(o+h+g+f)
if(b1.length!==0)q.push(b1)
return B.b.B(q," ")},
AS:function AS(a){this.a=a},
AT:function AT(a){this.a=a},
BC:function BC(){},
Aq:function Aq(){},
B7:function B7(){},
B8:function B8(){},
BA:function BA(){},
BB:function BB(){},
bD:function bD(a,b){this.a=a
this.b=b},
a5:function a5(a,b,c){this.a=a
this.b=b
this.c=c},
n_:function n_(a){this.a=a},
n0:function n0(a){this.a=a},
BI:function BI(a){this.a=a},
B5:function B5(a){this.a=a},
B6:function B6(){},
A5:function A5(){},
Bc:function Bc(){},
Ba:function Ba(){},
Bb:function Bb(){},
Bd:function Bd(){},
GT(a){return new A.Z(A.c(a.split("; "),t.s),t.gL.a(new A.nt()),t.gQ).B(0,"; ")},
JP(a,b,c,d){var s,r,q=A.c([],t.s)
if(c)q.push("Strg")
if(d)q.push("Umschalt")
if(b)q.push("Alt")
q.push(a.length===1?a.toUpperCase():a)
s=B.b.B(q,"+")
for(q=B.a_.gae(),q=q.gD(q);q.m();){r=q.gp()
if(r.b===s)return r.a}return null},
nu:function nu(){},
nv:function nv(){},
nw:function nw(){},
nH:function nH(){},
nN:function nN(){},
nO:function nO(){},
nP:function nP(){},
nQ:function nQ(){},
nR:function nR(){},
nS:function nS(){},
nT:function nT(){},
nx:function nx(){},
ny:function ny(){},
nz:function nz(){},
nA:function nA(){},
nB:function nB(){},
nC:function nC(){},
nD:function nD(){},
nE:function nE(){},
nF:function nF(){},
nG:function nG(){},
nI:function nI(){},
nJ:function nJ(){},
nK:function nK(){},
nL:function nL(){},
nM:function nM(){},
nt:function nt(){},
ns:function ns(){},
ds:function ds(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
dr:function dr(a,b){var _=this
_.a=a
_.c=_.b=null
_.d=b},
mW:function mW(a,b){this.a=a
this.b=b},
mV:function mV(a,b){this.a=a
this.b=b},
mX:function mX(a){this.a=a},
hG:function hG(a,b){this.a=a
this.b=b},
Iu(){var s,r,q,p,o={},n=A.no(),m=n.b6("engine.js").n(0),l=A.GU(n.b6("xlcells.wasm").n(0),m)
m=t.N
s=new A.dr(new A.zQ(),A.u(m,m))
r=A.BQ(l,new A.hG(s,l))
m=v.G
q=A.l(A.l(m.window).location)
o.a=A.n(q.hash)
B.b.t(r.di,t.M.a(new A.zR(o,r,q)))
A.l(m.window).addEventListener("hashchange",A.bd(new A.zS(o,q,r)))
r.c=A.mZ(A.n(q.hash))
A.CI(new A.cZ(r,s,null))
o=A.L(A.l(m.document).head)
o.toString
p=A.l(A.l(m.document).createElement("link"))
p.rel="manifest"
p.href=n.b6("manifest.webmanifest").n(0)
o.append(p)
if(A.ac(A.l(m.window).isSecureContext))A.l(A.l(A.l(A.l(m.window).navigator).serviceWorker).register(n.b6("sw.js").n(0)))
l.sko(new A.zT(r))
A.jU(n.b6("bridge/")).bU(new A.zU(l,r),t.H).d8(new A.zV()).cK(r.gI())},
jU(a){return A.Iz(a)},
Iz(a){var s=0,r=A.z(t.a9),q,p=2,o=[],n,m,l,k,j,i
var $async$jU=A.A(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:p=4
s=7
return A.j(A.d7(A.l(A.l(v.G.window).fetch(a.n(0)+"hello")),t.m),$async$jU)
case 7:n=c
if(!A.ac(n.ok)){q=null
s=1
break}i=B.p
s=8
return A.j(A.d7(A.l(n.text()),t.N),$async$jU)
case 8:m=i.bg(c,null)
l=t.f.b(m)&&J.i(m.h(0,"bridge"),"excelinator")?new A.C(a.n(0),A.a3(m.h(0,"folder"))):null
q=l
s=1
break
p=2
s=6
break
case 4:p=3
j=o.pop()
q=null
s=1
break
s=6
break
case 3:s=2
break
case 6:case 1:return A.x(q,r)
case 2:return A.w(o.at(-1),r)}})
return A.y($async$jU,r)},
IR(a){var s,r,q,p,o={},n=v.G,m=A.l(A.l(n.window).location),l=t.N,k=new A.dr(new A.A7(m),A.u(l,l))
l=A.j4(A.n(m.origin)+"/")
s=a==="local"
r=s?"local":"me"
$.U.h(0,B.d0)
q=new A.hQ(A.c([],t.W))
p=A.BQ(new A.i8(l,r,q),k)
o.a=A.n(m.hash)
B.b.t(p.di,t.M.a(new A.A8(o,p,m)))
A.l(n.window).addEventListener("hashchange",A.bd(new A.A9(o,m,p)))
if(!s){p.aT=k.cF("name")
p.a.$1("workspace").bU(new A.Aa(p,k),t.X).d8(new A.Ab())}p.c=A.mZ(A.n(m.hash))
p.k(p.gcb())
p.kK()
A.CI(new A.cZ(p,k,null))},
IS(){var s,r,q=A.C9(),p=t.N
q.sew(new A.hT(new A.Ad(),A.u(p,t.z),A.u(t.S,t.d6)))
s=new A.dr(new A.Ae(q),A.u(p,p))
r=A.BQ(q.ar(),s)
A.l(v.G.window).addEventListener("message",A.bd(new A.Af(q)))
p=new A.Aj(q)
q.ar().skj(p)
q.ar().skm(new A.Ag(r))
q.ar().skk(new A.Ah(r))
A.CI(new A.cZ(r,s,null))
q.ar().da().bU(new A.Ai(p,r),t.b)},
zQ:function zQ(){},
zR:function zR(a,b,c){this.a=a
this.b=b
this.c=c},
zS:function zS(a,b,c){this.a=a
this.b=b
this.c=c},
zT:function zT(a){this.a=a},
zU:function zU(a,b){this.a=a
this.b=b},
zP:function zP(a){this.a=a},
zV:function zV(){},
A7:function A7(a){this.a=a},
A8:function A8(a,b,c){this.a=a
this.b=b
this.c=c},
A9:function A9(a,b,c){this.a=a
this.b=b
this.c=c},
Aa:function Aa(a,b){this.a=a
this.b=b},
A6:function A6(a,b){this.a=a
this.b=b},
Ab:function Ab(){},
Ad:function Ad(){},
Ae:function Ae(a){this.a=a},
Af:function Af(a){this.a=a},
Aj:function Aj(a){this.a=a},
Ag:function Ag(a){this.a=a},
Ah:function Ah(a){this.a=a},
Ac:function Ac(a){this.a=a},
Ai:function Ai(a,b){this.a=a
this.b=b},
G(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j=null,i=A.c(a.split("."),t.s),h=i.length>=1
if(h){s=i[0]
r=B.b.c0(i,1)}else{r=j
s=r}if(!h)throw A.k(A.bk("Pattern matching error"))
h=A.S(r,t.X)
h.push(b.h(0,"class"))
q=A.F(h)
q=new A.r(h,q.i("v(1)").a(new A.Bh()),q.i("r<1>")).B(0," ")
h=q.length===0?j:q
q=t.N
q=A.u(q,q)
for(p=b.gae(),p=p.gD(p);p.m();){o=p.gp()
n=o.a
if(n!=="class"){m=o.b
m=m!=null&&!J.i(m,!1)}else m=!1
if(m){o=o.b
q.j(0,n,J.i(o,!0)?"":A.b(o))}}p=A.c([],t.i)
for(o=c.length,l=0;l<c.length;c.length===o||(0,A.p)(c),++l){k=c[l]
if(k instanceof A.ab)p.push(k)
else if(k!=null)p.push(new A.ek(A.b(k),j))}return new A.dg(s,h,j,q,d,p,e)},
cO(a){var s=A.u(t.N,t.v)
if(a!=null)s.j(0,"click",new A.AU(a))
return s},
AF(a){return A.f(["contextmenu",new A.AG(a)],t.N,t.v)},
IK(a,b){var s=null,r=t.N,q=t.X,p=[A.G("p",A.u(r,q),[a.a],s,s)]
if(a.c)p.push(new A.bC(new A.av(s,s,s,!1,s,s,a.b,b,"",s,!1,!1,!0),"",!0,s,new A.A0(b),new A.bv(a,t.o0)))
p.push(A.G("div.buttons",A.u(r,q),[A.G("button",A.u(r,q),["Abbrechen"],A.cO(new A.A1(b)),s),A.G("button.on",A.u(r,q),["OK"],A.cO(new A.A2(b,a)),s)],s,s))
return A.G("div.modal",A.u(r,q),[A.G("div.dialog",A.u(r,q),p,s,s)],s,s)},
J9(a){var s,r,q,p,o,n,m,l,k,j=null
if(a.y){s=a.x?"on":""
r=a.as===B.h?"soft":""
q=a.r
p=q==null
o=p?"still":""
n=a.z
if(n==null)n="#"
m=a.b
if(m==null)m=j
else{m=""+B.f.aj(m*100)
m="background-image:linear-gradient(to right,var(--pick) "+m+"%,transparent "+m+"%)"}l=t.N
k=t.X
m=A.f(["class",s+" "+r+" "+o,"href",n,"title",a.w,"style",m],l,k)
n=[A.G("span",A.u(l,k),[a.f],j,j)]
s=a.Q
if(s!=null)n.push(A.G("small",A.u(l,k),[s],j,j))
s=A.G("a.item",m,n,A.cO(p?new A.Am():q),j)}else s=A.G("div.sidebutton",A.u(t.N,t.X),[A.dQ(a)],j,j)
return s},
dQ(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=null
t.j9.a(a)
A:{s=a instanceof A.O
if(s&&B.w===a.a){s=t.N
r=t.X
q=[]
for(p=a.b,o=p.length,n=0;n<p.length;p.length===o||(0,A.p)(p),++n){m=p[n]
q.push(m instanceof A.m&&m.b===B.c?A.G("p",A.u(s,r),[m.a],d,d):A.dQ(m))}s=A.G("div.pad",A.u(s,r),q,d,d)
break A}if(s){s=B.c2.h(0,a.a)
s.toString
r=t.N
q=a.b
p=A.F(q)
o=p.i("Z<1,ab>")
q=A.S(new A.Z(q,p.i("ab(1)").a(A.BF()),o),o.i("Q.E"))
p=t.v
o=A.u(r,p)
if(a.c!=null)o.v(0,A.f(["dragover",new A.AY(),"dragleave",new A.AZ(),"drop",new A.B_(a)],r,p))
s=A.G(s,A.u(r,t.X),q,o,d)
break A}if(a instanceof A.m){s=B.aF.h(0,a.b)
s.toString
r=a.d
r=r==null?"":"tint t"+A.b(r)
r=A.G(s,A.f(["title",a.c,"class",r],t.N,t.X),[a.a],d,d)
s=r
break A}if(a instanceof A.e6){s=new A.e5(a,d)
break A}if(a instanceof A.f7){s=A.G("span.grow",B.a2,B.B,d,d)
break A}s=a instanceof A.h
if(s&&a.y){s=t.N
r=A.ap(A.c(B.aF.h(0,a.as).split("."),t.s),1,d,s).B(0," ")
q=a.z
if(q==null)q="#"
s=A.G("a",A.f(["class",r,"href",q,"title",a.w,"data-id",a.a],s,t.X),[a.f],A.cO(a.r),d)
break A}if(s){s=a.x?"on":""
r=a.c
q=r==null
p=!q
o=p?"chip":""
l=a.r
k=l==null
j=k&&a.d.length===0
q=q?d:"true"
i=t.N
r=A.f(["class",s+" "+o,"disabled",j,"title",a.w,"draggable",q,"data-drag",r,"data-id",a.a],i,t.X)
i=A.u(i,t.v)
if(!k)i.v(0,A.cO(l))
else if(a.d.length!==0)i.j(0,"click",new A.B0(a))
if(p)i.j(0,"dragstart",new A.B1(a))
s=A.G("button",r,[a.f],i,d)
break A}if(a instanceof A.av){s=new A.bC(a,"",!1,d,d,d)
break A}if(a instanceof A.dt){s=A.Jp(a)
break A}if(a instanceof A.bE){s=a.d
r=t.N
q=t.X
p=A.f(["title",s],r,q)
o=a.b
s=[A.G("option",A.f(["value","","disabled",!0,"selected",o==null],r,q),[s],d,d)]
for(l=a.a,k=l.length,n=0;n<l.length;l.length===k||(0,A.p)(l),++n){j=l[n]
h=j.a
s.push(A.G("option",A.f(["value",h,"selected",h===o],r,q),[j.b],d,d))}s=A.G("select",p,s,A.f(["change",new A.B2(a)],r,t.v),d)
break A}if(a instanceof A.bi){s=a.c?"wide":""
r=t.N
q=t.X
s=A.f(["class",s],r,q)
p=[]
o=a.a
l=o.length
if(l!==0){k=[]
for(j=A.F(o),l=new J.bp(o,l,j.i("bp<1>")),j=j.c;l.m();){o=l.d
if(o==null)o=j.a(o)
k.push(A.G("th",A.u(r,q),[o],d,d))}p.push(A.G("tr",A.u(r,q),k,d,d))}for(o=a.b,l=A.F(o),o=new J.bp(o,o.length,l.i("bp<1>")),l=l.c;o.m();){k=o.d
if(k==null)k=l.a(k)
j=A.f(["class",k.b?"on":""],r,q)
i=[]
for(k=k.a,g=k.length,n=0;n<k.length;k.length===g||(0,A.p)(k),++n){f=k[n]
if(f instanceof A.m){e=A.q("^\\d+$",!0,!1,!1)
e=e.b.test(f.a)}else e=!1
i.push(A.G("td",A.f(["class",e?"num":""],r,q),[A.dQ(f)],d,d))}p.push(A.G("tr",j,i,d,d))}s=A.G("table.plain",s,p,d,d)
break A}if(a instanceof A.de){s=new A.e_(a,d)
break A}if(a instanceof A.fz){s=A.Jt(a)
break A}if(a instanceof A.dX){s=t.N
r=t.X
r=A.G("figure.chart",A.u(s,r),[new A.iE(A.EK(a,"vars"),d),A.G("button.save",A.f(["data-id","chart.save","title","Als PNG-Bild in hellen Farben"],s,r),["Diagramm als Bild speichern"],A.cO(new A.B3(a)),d)],d,d)
s=r
break A}s=d}return s},
Jr(a){var s=A.l(A.l(v.G.document).createElement("img"))
s.onload=A.bd(new A.AA(s,a))
s.setAttribute("src","data:image/svg+xml;charset=utf-8,"+A.Cp(2,A.EK(a,"light"),B.t,!1))},
Jd(a){var s,r,q
if(a==null)return null
s=A.c([],t.s)
r=a.d
if(r!=null){q=a.a
if(q==null)q="#9ecae1"
r=""+B.f.aj(r*100)
s.push("background-image:linear-gradient(to right,"+q+" "+r+"%,transparent "+r+"%)")}else{r=a.a
if(r!=null)s.push("background:"+r)}r=a.b
if(r!=null)s.push("color:"+r)
if(a.c)s.push("font-weight:600")
r=a.f
if(r!=null)s.push("text-align:"+r)
return s.length===0?null:B.b.B(s,";")},
Jt(a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=null,a0=new A.AB(),a1=t.N,a2=t.X,a3=A.f(["id","grid"],a1,a2),a4=[A.G("th.corner",B.a2,B.B,a,a)]
for(s=a5.b,r=a5.c,q=a5.d,p=a5.r,o=0;o<s;++o){n=(p==null?a:p.b)===o?"at":""
a4.push(A.G("th",A.f(["class",n,"style",q.$1(o)==null?a:"min-width:"+A.b(q.$1(o))+"px"],a1,a2),[r.$1(o)],a,a))}a4=A.G("thead",A.u(a1,a2),[A.G("tr",A.u(a1,a2),a4,a,a)],a,a)
r=[]
for(q=a5.a,n=a5.e,m=0;m<q;m=l){l=m+1
k=[A.G("th",A.f(["class",(p==null?a:p.a)===m?"at":""],a1,a2),[""+l],a,a)]
for(j=""+m+",",o=0;o<s;++o){i=n.$2(m,o)
if(i!=null){h=i.x
h=h==null?"":"in "+h.b
g=i.y
g=g.length===0?"":"edge-"+g
f=i.z?"calc":""
e=i.Q?"picked":""
d=a0.$1(i)
c=i.r
c=c>1?c:a
b=i.w
b=b>1?b:a
k.push(A.G("td",A.f(["class",h+" "+g+" "+f+" "+e,"style",d,"rowspan",c,"colspan",b,"title",i.as,"data-at",j+o],a1,a2),[i.a],A.cO(i.at),a))}}r.push(A.G("tr",A.u(a1,a2),k,a,a))}a4=[A.G("table",A.u(a1,a2),[a4,A.G("tbody",A.u(a1,a2),r,a,a)],a,a)]
s=a5.w
if(s!=null)a4.push(A.dQ(s))
s=a5.x
if(s!=null)a4.push(A.G("p.hint",A.u(a1,a2),[s],a,a))
return A.G("div.grid.sheet",a3,a4,a,a)},
Jp(a0){var s,r,q,p,o,n,m,l,k,j,i,h=null,g=a0.gjC(),f=new A.Ax(a0),e=t.N,d=t.X,c=A.f(["id","band"],e,d),b=A.f(["role","tablist","aria-label","Men\xfcband"],e,d),a=[]
for(s=a0.a,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
o=p===g
n=o?"on":""
m=p.c?"context":""
l=p.d!=null?"file":""
o=o?"true":"false"
k=p.a
a.push(A.G("button",A.f(["class",n+" "+m+" "+l,"role","tab","aria-selected",o,"title",p.e,"data-tab",k],e,d),[k],A.cO(new A.Av(f,p)),h))}b=A.G("div.bandtabs",b,a,A.f(["keydown",new A.Aw(a0,g)],e,t.v),h)
a=g==null
s=a?h:g.a
s=A.f(["role","tabpanel","aria-label",s==null?"":s],e,d)
r=[]
a=a?h:g.b
if(a==null)a=B.aA
o=a.length
q=0
for(;q<a.length;a.length===o||(0,A.p)(a),++q){j=a[q]
n=j.a
m=A.f(["role","group","aria-label",n],e,d)
l=j.b
k=A.F(l)
i=k.i("Z<1,ab>")
l=A.S(new A.Z(l,k.i("ab(1)").a(A.BF()),i),i.i("Q.E"))
r.push(A.G("div.bandgroup",m,[A.G("div.bandparts",A.u(e,d),l,h,h),A.G("small.bandname",A.u(e,d),[n],h,h)],h,h))}return A.G("div.band",c,[b,A.G("div.bandrow",s,r,h,h)],h,h)},
Bh:function Bh(){},
AU:function AU(a){this.a=a},
AG:function AG(a){this.a=a},
cZ:function cZ(a,b,c){this.c=a
this.d=b
this.a=c},
hj:function hj(){var _=this
_.c=_.a=_.f=_.e=_.d=null},
zy:function zy(a){this.a=a},
zx:function zx(){},
zz:function zz(a){this.a=a},
zw:function zw(){},
zA:function zA(a){this.a=a},
zu:function zu(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zv:function zv(){},
zB:function zB(a){this.a=a},
zC:function zC(){},
zt:function zt(){},
zq:function zq(a){this.a=a},
zr:function zr(a){this.a=a},
zn:function zn(a,b){this.a=a
this.b=b},
zo:function zo(a,b){this.a=a
this.b=b},
zm:function zm(a,b){this.a=a
this.b=b},
zp:function zp(a){this.a=a},
zf:function zf(a){this.a=a},
zg:function zg(a){this.a=a},
zk:function zk(a){this.a=a},
zl:function zl(){},
zh:function zh(a,b,c){this.a=a
this.b=b
this.c=c},
zi:function zi(a){this.a=a},
zj:function zj(a){this.a=a},
zs:function zs(){},
A0:function A0(a){this.a=a},
A1:function A1(a){this.a=a},
A2:function A2(a,b){this.a=a
this.b=b},
Am:function Am(){},
AY:function AY(){},
AZ:function AZ(){},
B_:function B_(a){this.a=a},
B0:function B0(a){this.a=a},
B1:function B1(a){this.a=a},
B2:function B2(a){this.a=a},
B3:function B3(a){this.a=a},
AA:function AA(a,b){this.a=a
this.b=b},
Az:function Az(a){this.a=a},
bC:function bC(a,b,c,d,e,f){var _=this
_.c=a
_.d=b
_.e=c
_.f=d
_.r=e
_.a=f},
ju:function ju(a){var _=this
_.d=null
_.e=a
_.r=_.f=null
_.w=!1
_.x=null
_.y=0
_.z=!1
_.c=_.a=null},
vq:function vq(a){this.a=a},
vr:function vr(a){this.a=a},
ve:function ve(a,b){this.a=a
this.b=b},
vc:function vc(a){this.a=a},
vd:function vd(a,b){this.a=a
this.b=b},
vj:function vj(a){this.a=a},
vk:function vk(a){this.a=a},
vl:function vl(a){this.a=a},
vm:function vm(a){this.a=a},
vn:function vn(a,b,c){this.a=a
this.b=b
this.c=c},
vg:function vg(a,b,c){this.a=a
this.b=b
this.c=c},
vh:function vh(a){this.a=a},
vi:function vi(){},
vo:function vo(a,b){this.a=a
this.b=b},
vf:function vf(a){this.a=a},
vp:function vp(a,b){this.a=a
this.b=b},
e_:function e_(a,b){this.c=a
this.a=b},
jA:function jA(){var _=this
_.c=_.a=_.f=_.e=_.d=null},
xs:function xs(a,b,c){this.a=a
this.b=b
this.c=c},
xN:function xN(){},
y0:function y0(a){this.a=a},
xZ:function xZ(a,b){this.a=a
this.b=b},
y_:function y_(){},
xW:function xW(a){this.a=a},
xX:function xX(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
xY:function xY(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
xG:function xG(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
xL:function xL(a){this.a=a},
xM:function xM(a){this.a=a},
xH:function xH(a,b){this.a=a
this.b=b},
xI:function xI(a,b,c){this.a=a
this.b=b
this.c=c},
xJ:function xJ(a,b,c){this.a=a
this.b=b
this.c=c},
xK:function xK(a,b,c){this.a=a
this.b=b
this.c=c},
xO:function xO(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
xV:function xV(a){this.a=a},
xF:function xF(a){this.a=a},
xx:function xx(a,b){this.a=a
this.b=b},
xy:function xy(a){this.a=a},
xz:function xz(a){this.a=a},
xA:function xA(a,b){this.a=a
this.b=b},
xB:function xB(){},
xC:function xC(a,b){this.a=a
this.b=b},
xu:function xu(a,b){this.a=a
this.b=b},
xv:function xv(a,b){this.a=a
this.b=b},
xD:function xD(a,b){this.a=a
this.b=b},
xt:function xt(a,b){this.a=a
this.b=b},
xE:function xE(a,b){this.a=a
this.b=b},
xP:function xP(){},
xQ:function xQ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
xw:function xw(a,b){this.a=a
this.b=b},
xR:function xR(a){this.a=a},
xS:function xS(a,b){this.a=a
this.b=b},
xT:function xT(a,b){this.a=a
this.b=b},
xU:function xU(a,b){this.a=a
this.b=b},
AB:function AB(){},
e5:function e5(a,b){this.c=a
this.a=b},
jE:function jE(){var _=this
_.d=$
_.e=!1
_.c=_.a=null},
yz:function yz(a){this.a=a},
yw:function yw(a){this.a=a},
yv:function yv(a){this.a=a},
yx:function yx(a){this.a=a},
yu:function yu(a){this.a=a},
yy:function yy(a,b){this.a=a
this.b=b},
ys:function ys(a){this.a=a},
yt:function yt(a,b){this.a=a
this.b=b},
Ax:function Ax(a){this.a=a},
Av:function Av(a,b){this.a=a
this.b=b},
Aw:function Aw(a,b){this.a=a
this.b=b},
At:function At(){},
Au:function Au(a){this.a=a},
GU(a,b){var s=new A.fH(A.l(new v.G.Worker(b)),A.u(t.S,t.kn))
s.ih(a,b,"/work")
return s},
fH:function fH(a,b){var _=this
_.b=a
_.c=b
_.d=0
_.e=$
_.w=_.r=null},
nU:function nU(a){this.a=a},
nV:function nV(a){this.a=a},
nW:function nW(a){this.a=a},
F6(a){return v.mangledGlobalNames[a]},
Kp(a){if(typeof dartPrint=="function"){dartPrint(a)
return}if(typeof console=="object"&&typeof console.log!="undefined"){console.log(a)
return}if(typeof print=="function"){print(a)
return}throw"Unable to print message: "+String(a)},
EY(a,b,c){A.EL(c,t.n,"T","min")
return Math.min(c.a(a),c.a(b))},
EX(a,b,c){A.EL(c,t.n,"T","max")
return Math.max(c.a(a),c.a(b))},
Ka(a,b,c,d){var s,r,q,p,o,n=A.u(d,c.i("E<0>"))
for(s=c.i("N<0>"),r=0;r<1;++r){q=a[r]
p=b.$1(q)
o=n.h(0,p)
if(o==null){o=A.c([],s)
n.j(0,p,o)
p=o}else p=o
J.eR(p,q)}return n},
K_(a){var s,r=a.c.a.h(0,"charset")
if(a.a==="application"&&a.b==="json"&&r==null)return B.t
if(r!=null){s=A.Dc(r)
if(s==null)s=B.v}else s=B.v
return s},
CM(a){if(t.ev.b(a))return a
if(t.jv.b(a))return J.FF(B.O.gjy(a),0,null)
return new Uint8Array(A.A3(a))},
KA(a){return new A.dW(a)},
KF(a,b,c,d){var s,r,q,p
try{q=c.$0()
return q}catch(p){q=A.ae(p)
if(q instanceof A.eg){s=q
throw A.k(A.GG("Invalid "+a+": "+s.a,s.b,s.gcP()))}else if(t.lW.b(q)){r=q
throw A.k(A.aD("Invalid "+a+' "'+b+'": '+r.geE(),r.gcP(),r.gac()))}else throw p}},
CI(a){var s=$.Fb()
if(s.a$!=null)A.W(A.bk("A root component is already mounted. Call detachRootComponent() before mounting another."))
s.c="body"
s.hT(a)
return s},
iv(a){return new A.cd(A.Gr(a),t.kP)},
Gr(a){return function(){var s=a
var r=0,q=1,p=[],o,n
return function $async$iv(b,c,d){if(c===1){p.push(d)
r=q}for(;;)switch(r){case 0:o=0
case 2:if(!(o<A.J(s.length))){r=4
break}n=A.L(s.item(o))
n.toString
r=5
return b.b=n,1
case 5:case 3:++o
r=2
break
case 4:return 0
case 1:return b.c=p.at(-1),3}}}},
EP(){var s,r,q,p,o=null
try{o=A.no()}catch(s){if(t.mA.b(A.ae(s))){r=$.A_
if(r!=null)return r
throw s}else throw s}if(J.i(o,$.Eq)){r=$.A_
r.toString
return r}$.Eq=o
if($.CP()===$.hD())r=$.A_=o.b6(".").n(0)
else{q=o.eQ()
p=q.length-1
r=$.A_=p===0?q:B.a.u(q,0,p)}return r},
EU(a){var s
if(!(a>=65&&a<=90))s=a>=97&&a<=122
else s=!0
return s},
EQ(a,b){var s,r,q=null,p=a.length,o=b+2
if(p<o)return q
if(!(b>=0&&b<p))return A.e(a,b)
if(!A.EU(a.charCodeAt(b)))return q
s=b+1
if(!(s<p))return A.e(a,s)
if(a.charCodeAt(s)!==58){r=b+4
if(p<r)return q
if(B.a.u(a,s,r).toLowerCase()!=="%3a")return q
b=o}s=b+2
if(p===s)return s
if(!(s>=0&&s<p))return A.e(a,s)
if(a.charCodeAt(s)!==47)return q
return b+3},
Ki(a){var s,r,q,p
if(a.gl(0)===0)return!0
s=a.gC(0)
for(r=A.ap(a,1,null,a.$ti.i("Q.E")),q=r.$ti,r=new A.R(r,r.gl(0),q.i("R<Q.E>")),q=q.i("Q.E");r.m();){p=r.d
if(!J.i(p==null?q.a(p):p,s))return!1}return!0},
Kt(a,b,c){var s=B.b.aH(a,null)
if(s<0)throw A.k(A.aj(A.b(a)+" contains no null elements.",null))
B.b.j(a,s,b)},
F2(a,b,c){var s=B.b.aH(a,b)
if(s<0)throw A.k(A.aj(A.b(a)+" contains no elements matching "+b.n(0)+".",null))
B.b.j(a,s,null)},
JW(a,b){var s,r,q,p
for(s=new A.bL(a),r=t.e,s=new A.R(s,s.gl(0),r.i("R<I.E>")),r=r.i("I.E"),q=0;s.m();){p=s.d
if((p==null?r.a(p):p)===b)++q}return q},
B9(a,b,c){var s,r,q
if(b.length===0)for(s=0;;){r=B.a.b3(a,"\n",s)
if(r===-1)return a.length-s>=c?s:null
if(r-s>=c)return s
s=r+1}r=B.a.aH(a,b)
while(r!==-1){q=r===0?0:B.a.du(a,"\n",r-1)+1
if(c===r-q)return q
r=B.a.b3(a,b,r+1)}return null},
De(){return A.l(A.l(v.G.document).createElement("a"))},
Kl(){var s,r,q=v.G,p=A.L(A.l(q.document).head)
p.toString
s=$.CU()
s.textContent=A.EO(null)
p.append(s)
s=A.q("/app/([^/]+)/",!0,!1,!1).W(A.n(A.l(A.l(q.window).location).pathname))
if(s==null)r=null
else{p=s.b
if(1>=p.length)return A.e(p,1)
r=p[1]}if(r!=null)A.IR(r)
else if(A.L(A.l(q.window).parent)!=null&&A.L(A.l(q.window).parent)!==A.l(q.window))A.IS()
else A.Iu()}},B={}
var w=[A,J,B]
var $={}
A.C_.prototype={}
J.ib.prototype={
N(a,b){return a===b},
gL(a){return A.ec(a)},
n(a){return"Instance of '"+A.iD(a)+"'"},
ga8(a){return A.bf(A.Cq(this))}}
J.id.prototype={
n(a){return String(a)},
gL(a){return a?519018:218159},
ga8(a){return A.bf(t.y)},
$iah:1,
$iv:1}
J.fa.prototype={
N(a,b){return null==b},
n(a){return"null"},
gL(a){return 0},
$iah:1,
$ian:1}
J.fb.prototype={$ia0:1}
J.cU.prototype={
gL(a){return 0},
ga8(a){return B.d8},
n(a){return String(a)}}
J.iB.prototype={}
J.dz.prototype={}
J.cr.prototype={
n(a){var s=a[$.Fc()]
if(s==null)s=a[$.k4()]
if(s==null)return this.i2(a)
return"JavaScript function for "+J.bn(s)},
$icl:1}
J.e2.prototype={
gL(a){return 0},
n(a){return String(a)}}
J.e3.prototype={
gL(a){return 0},
n(a){return String(a)}}
J.N.prototype={
cg(a,b){return new A.cj(a,A.F(a).i("@<1>").F(b).i("cj<1,2>"))},
t(a,b){A.F(a).c.a(b)
a.$flags&1&&A.aC(a,29)
a.push(b)},
dz(a,b){var s
a.$flags&1&&A.aC(a,"removeAt",1)
s=a.length
if(b>=s)throw A.k(A.n3(b,null))
return a.splice(b,1)[0]},
k0(a,b,c){var s
A.F(a).c.a(c)
a.$flags&1&&A.aC(a,"insert",2)
s=a.length
if(b>s)throw A.k(A.n3(b,null))
a.splice(b,0,c)},
eB(a,b,c){var s,r
A.F(a).i("o<1>").a(c)
a.$flags&1&&A.aC(a,"insertAll",2)
A.Dy(b,0,a.length,"index")
if(!t.V.b(c))c=J.FJ(c)
s=J.as(c)
a.length=a.length+s
r=b+s
this.br(a,r,a.length,a,b)
this.cN(a,b,r,c)},
hp(a){a.$flags&1&&A.aC(a,"removeLast",1)
if(a.length===0)throw A.k(A.jZ(a,-1))
return a.pop()},
S(a,b){var s
a.$flags&1&&A.aC(a,"remove",1)
for(s=0;s<a.length;++s)if(J.i(a[s],b)){a.splice(s,1)
return!0}return!1},
kE(a,b){A.F(a).i("v(1)").a(b)
a.$flags&1&&A.aC(a,17)
this.fE(a,b,!1)},
fE(a,b,c){var s,r,q,p,o
A.F(a).i("v(1)").a(b)
s=[]
r=a.length
for(q=0;q<r;++q){p=a[q]
if(!b.$1(p)===c)s.push(p)
if(a.length!==r)throw A.k(A.au(a))}o=s.length
if(o===r)return
this.sl(a,o)
for(q=0;q<s.length;++q)a[q]=s[q]},
v(a,b){var s
A.F(a).i("o<1>").a(b)
a.$flags&1&&A.aC(a,"addAll",2)
if(Array.isArray(b)){this.ik(a,b)
return}for(s=J.a1(b);s.m();)a.push(s.gp())},
ik(a,b){var s,r
t.dG.a(b)
s=b.length
if(s===0)return
if(a===b)throw A.k(A.au(a))
for(r=0;r<s;++r)a.push(b[r])},
a6(a){a.$flags&1&&A.aC(a,"clear","clear")
a.length=0},
aV(a,b,c){var s=A.F(a)
return new A.Z(a,s.F(c).i("1(2)").a(b),s.i("@<1>").F(c).i("Z<1,2>"))},
B(a,b){var s,r=A.ba(a.length,"",!1,t.N)
for(s=0;s<a.length;++s)this.j(r,s,A.b(a[s]))
return r.join(b)},
dr(a){return this.B(a,"")},
aQ(a,b){return A.ap(a,0,A.aL(b,"count",t.S),A.F(a).c)},
aw(a,b){return A.ap(a,b,null,A.F(a).c)},
bS(a,b){var s,r,q
A.F(a).i("1(1,1)").a(b)
s=a.length
if(s===0)throw A.k(A.af())
if(0>=s)return A.e(a,0)
r=a[0]
for(q=1;q<s;++q){r=b.$2(r,a[q])
if(s!==a.length)throw A.k(A.au(a))}return r},
aU(a,b,c,d){var s,r,q
d.a(b)
A.F(a).F(d).i("1(1,2)").a(c)
s=a.length
for(r=b,q=0;q<s;++q){r=c.$2(r,a[q])
if(a.length!==s)throw A.k(A.au(a))}return r},
a0(a,b){if(!(b>=0&&b<a.length))return A.e(a,b)
return a[b]},
b_(a,b,c){var s=a.length
if(b>s)throw A.k(A.ao(b,0,s,"start",null))
if(c==null)c=s
else if(c<b||c>s)throw A.k(A.ao(c,b,s,"end",null))
if(b===c)return A.c([],A.F(a))
return A.c(a.slice(b,c),A.F(a))},
c0(a,b){return this.b_(a,b,null)},
gC(a){if(a.length>0)return a[0]
throw A.k(A.af())},
ga7(a){var s=a.length
if(s>0)return a[s-1]
throw A.k(A.af())},
gdL(a){var s=a.length
if(s===1){if(0>=s)return A.e(a,0)
return a[0]}if(s===0)throw A.k(A.af())
throw A.k(A.Gf())},
br(a,b,c,d,e){var s,r,q,p,o
A.F(a).i("o<1>").a(d)
a.$flags&2&&A.aC(a,5)
A.cx(b,c,a.length)
s=c-b
if(s===0)return
A.aE(e,"skipCount")
if(t.j.b(d)){r=d
q=e}else{r=J.eT(d,e).aY(0,!1)
q=0}p=J.ad(r)
if(q+s>p.gl(r))throw A.k(A.Df())
if(q<b)for(o=s-1;o>=0;--o)a[b+o]=p.h(r,q+o)
else for(o=0;o<s;++o)a[b+o]=p.h(r,q+o)},
cN(a,b,c,d){return this.br(a,b,c,d,0)},
aO(a,b){var s,r
A.F(a).i("v(1)").a(b)
s=a.length
for(r=0;r<s;++r){if(b.$1(a[r]))return!0
if(a.length!==s)throw A.k(A.au(a))}return!1},
aL(a,b){var s,r,q,p,o,n=A.F(a)
n.i("d(1,1)?").a(b)
a.$flags&2&&A.aC(a,"sort")
s=a.length
if(s<2)return
if(b==null)b=J.IX()
if(s===2){r=a[0]
q=a[1]
n=b.$2(r,q)
if(typeof n!=="number")return n.aK()
if(n>0){a[0]=q
a[1]=r}return}p=0
if(n.c.b(null))for(o=0;o<a.length;++o)if(a[o]===void 0){a[o]=null;++p}a.sort(A.dP(b,2))
if(p>0)this.j0(a,p)},
hO(a){return this.aL(a,null)},
j0(a,b){var s,r=a.length
for(;s=r-1,r>0;r=s)if(a[s]===null){a[s]=void 0;--b
if(b===0)break}},
aH(a,b){var s,r=a.length
if(0>=r)return-1
for(s=0;s<r;++s){if(!(s<a.length))return A.e(a,s)
if(J.i(a[s],b))return s}return-1},
q(a,b){var s
for(s=0;s<a.length;++s)if(J.i(a[s],b))return!0
return!1},
gJ(a){return a.length===0},
gV(a){return a.length!==0},
n(a){return A.BY(a,"[","]")},
aY(a,b){var s=A.F(a)
return b?A.c(a.slice(0),s):J.Dg(a.slice(0),s.c)},
b7(a){return this.aY(a,!0)},
gD(a){return new J.bp(a,a.length,A.F(a).i("bp<1>"))},
gL(a){return A.ec(a)},
gl(a){return a.length},
sl(a,b){a.$flags&1&&A.aC(a,"set length","change the length of")
if(b<0)throw A.k(A.ao(b,0,null,"newLength",null))
if(b>a.length)A.F(a).c.a(null)
a.length=b},
h(a,b){A.J(b)
if(!(b>=0&&b<a.length))throw A.k(A.jZ(a,b))
return a[b]},
j(a,b,c){A.F(a).c.a(c)
a.$flags&2&&A.aC(a)
if(!(b>=0&&b<a.length))throw A.k(A.jZ(a,b))
a[b]=c},
bP(a,b){var s
A.F(a).i("v(1)").a(b)
if(0>=a.length)return-1
for(s=0;s<a.length;++s)if(b.$1(a[s]))return s
return-1},
ga8(a){return A.bf(A.F(a))},
$iaS:1,
$iM:1,
$io:1,
$iE:1}
J.ic.prototype={
kH(a){var s,r,q
if(!Array.isArray(a))return null
s=a.$flags|0
if((s&4)!==0)r="const, "
else if((s&2)!==0)r="unmodifiable, "
else r=(s&1)!==0?"fixed, ":""
q="Instance of '"+A.iD(a)+"'"
if(r==="")return q
return q+" ("+r+"length: "+a.length+")"}}
J.mF.prototype={}
J.bp.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s,r=this,q=r.a,p=q.length
if(r.b!==p){q=A.p(q)
throw A.k(q)}s=r.c
if(s>=p){r.d=null
return!1}r.d=q[s]
r.c=s+1
return!0},
$ia2:1}
J.e1.prototype={
a5(a,b){var s
A.aW(b)
if(a<b)return-1
else if(a>b)return 1
else if(a===b){if(a===0){s=this.gdq(b)
if(this.gdq(a)===s)return 0
if(this.gdq(a))return-1
return 1}return 0}else if(isNaN(a)){if(isNaN(b))return 0
return 1}else return-1},
gdq(a){return a===0?1/a<0:a<0},
al(a){var s
if(a>=-2147483648&&a<=2147483647)return a|0
if(isFinite(a)){s=a<0?Math.ceil(a):Math.floor(a)
return s+0}throw A.k(A.al(""+a+".toInt()"))},
h6(a){var s,r
if(a>=0){if(a<=2147483647){s=a|0
return a===s?s:s+1}}else if(a>=-2147483648)return a|0
r=Math.ceil(a)
if(isFinite(r))return r
throw A.k(A.al(""+a+".ceil()"))},
bO(a){var s,r
if(a>=0){if(a<=2147483647)return a|0}else if(a>=-2147483648){s=a|0
return a===s?s:s-1}r=Math.floor(a)
if(isFinite(r))return r
throw A.k(A.al(""+a+".floor()"))},
aj(a){if(a>0){if(a!==1/0)return Math.round(a)}else if(a>-1/0)return 0-Math.round(0-a)
throw A.k(A.al(""+a+".round()"))},
aX(a){if(a<0)return-Math.round(-a)
else return Math.round(a)},
aA(a,b,c){if(B.e.a5(b,c)>0)throw A.k(A.eK(b))
if(this.a5(a,b)<0)return b
if(this.a5(a,c)>0)return c
return a},
am(a,b){var s
if(b>20)throw A.k(A.ao(b,0,20,"fractionDigits",null))
s=a.toFixed(b)
if(a===0&&this.gdq(a))return"-"+s
return s},
n(a){if(a===0&&1/a<0)return"-0.0"
else return""+a},
gL(a){var s,r,q,p,o=a|0
if(a===o)return o&536870911
s=Math.abs(a)
r=Math.log(s)/0.6931471805599453|0
q=Math.pow(2,r)
p=s<1?s/q:q/s
return((p*9007199254740992|0)+(p*3542243181176521|0))*599197+r*1259&536870911},
an(a,b){var s=a%b
if(s===0)return 0
if(s>0)return s
if(b<0)return s-b
else return s+b},
ia(a,b){if((a|0)===a)if(b>=1||b<-1)return a/b|0
return this.fN(a,b)},
ai(a,b){return(a|0)===a?a/b|0:this.fN(a,b)},
fN(a,b){var s=a/b
if(s>=-2147483648&&s<=2147483647)return s|0
if(s>0){if(s!==1/0)return Math.floor(s)}else if(s>-1/0)return Math.ceil(s)
throw A.k(A.al("Result of truncating division is "+A.b(s)+": "+A.b(a)+" ~/ "+b))},
cc(a,b){var s
if(a>0)s=this.fK(a,b)
else{s=b>31?31:b
s=a>>s>>>0}return s},
j5(a,b){if(0>b)throw A.k(A.eK(b))
return this.fK(a,b)},
fK(a,b){return b>31?0:a>>>b},
ga8(a){return A.bf(t.n)},
$iat:1,
$iK:1,
$ia8:1}
J.f9.prototype={
ga8(a){return A.bf(t.S)},
$iah:1,
$id:1}
J.ie.prototype={
ga8(a){return A.bf(t.d)},
$iah:1}
J.cq.prototype={
d7(a,b,c){var s=b.length
if(c>s)throw A.k(A.ao(c,0,s,null,null))
return new A.jL(b,a,c)},
be(a,b){return this.d7(a,b,0)},
bC(a,b,c){var s,r,q,p,o=null
if(c<0||c>b.length)throw A.k(A.ao(c,0,b.length,o,o))
s=a.length
r=b.length
if(c+s>r)return o
for(q=0;q<s;++q){p=c+q
if(!(p>=0&&p<r))return A.e(b,p)
if(b.charCodeAt(p)!==a.charCodeAt(q))return o}return new A.ej(c,a)},
aG(a,b){var s=b.length,r=a.length
if(s>r)return!1
return b===this.O(a,r-s)},
Y(a,b,c){A.Dy(0,0,a.length,"startIndex")
return A.k3(a,b,c,0)},
az(a,b){var s
if(typeof b=="string")return A.c(a.split(b),t.s)
else{if(b instanceof A.c0){s=b.e
s=!(s==null?b.e=b.iy():s)}else s=!1
if(s)return A.c(a.split(b.b),t.s)
else return this.iE(a,b)}},
bn(a,b,c,d){var s=A.cx(b,c,a.length)
return A.CL(a,b,s,d)},
iE(a,b){var s,r,q,p,o,n,m=A.c([],t.s)
for(s=J.BM(b,a),s=s.gD(s),r=0,q=1;s.m();){p=s.gp()
o=p.gI()
n=p.gG()
q=n-o
if(q===0&&r===o)continue
B.b.t(m,this.u(a,r,o))
r=n}if(r<a.length||q>0)B.b.t(m,this.O(a,r))
return m},
a_(a,b,c){var s
t.m4.a(b)
if(c<0||c>a.length)throw A.k(A.ao(c,0,a.length,null,null))
if(typeof b=="string"){s=c+b.length
if(s>a.length)return!1
return b===a.substring(c,s)}return J.CY(b,a,c)!=null},
E(a,b){return this.a_(a,b,0)},
u(a,b,c){A.dN(c)
return a.substring(b,A.cx(b,c,a.length))},
O(a,b){return this.u(a,b,null)},
A(a){var s,r,q,p=a.trim(),o=p.length
if(o===0)return p
if(0>=o)return A.e(p,0)
if(p.charCodeAt(0)===133){s=J.Di(p,1)
if(s===o)return""}else s=0
r=o-1
if(!(r>=0))return A.e(p,r)
q=p.charCodeAt(r)===133?J.Dj(p,r):o
if(s===0&&q===o)return p
return p.substring(s,q)},
bo(a){var s=a.trimStart(),r=s.length
if(r===0)return s
if(0>=r)return A.e(s,0)
if(s.charCodeAt(0)!==133)return s
return s.substring(J.Di(s,1))},
kG(a){var s,r=a.trimEnd(),q=r.length
if(q===0)return r
s=q-1
if(!(s>=0))return A.e(r,s)
if(r.charCodeAt(s)!==133)return r
return r.substring(0,J.Dj(r,s))},
aZ(a,b){var s,r
if(0>=b)return""
if(b===1||a.length===0)return a
if(b!==b>>>0)throw A.k(B.b3)
for(s=a,r="";;){if((b&1)===1)r=s+r
b=b>>>1
if(b===0)break
s+=s}return r},
bm(a,b,c){var s=b-a.length
if(s<=0)return a
return this.aZ(c,s)+a},
kp(a,b){var s=b-a.length
if(s<=0)return a
return a+this.aZ(" ",s)},
b3(a,b,c){var s,r,q,p
if(c<0||c>a.length)throw A.k(A.ao(c,0,a.length,null,null))
if(typeof b=="string")return a.indexOf(b,c)
if(b instanceof A.c0){s=b.e4(a,c)
return s==null?-1:s.b.index}for(r=a.length,q=J.hy(b),p=c;p<=r;++p)if(q.bC(b,a,p)!=null)return p
return-1},
aH(a,b){return this.b3(a,b,0)},
du(a,b,c){var s,r
if(c==null)c=a.length
else if(c<0||c>a.length)throw A.k(A.ao(c,0,a.length,null,null))
s=b.length
r=a.length
if(c+s>r)c=r-s
return a.lastIndexOf(b,c)},
cv(a,b){return this.du(a,b,null)},
q(a,b){return A.Kv(a,b,0)},
a5(a,b){var s
A.n(b)
if(a===b)s=0
else s=a<b?-1:1
return s},
n(a){return a},
gL(a){var s,r,q
for(s=a.length,r=0,q=0;q<s;++q){r=r+a.charCodeAt(q)&536870911
r=r+((r&524287)<<10)&536870911
r^=r>>6}r=r+((r&67108863)<<3)&536870911
r^=r>>11
return r+((r&16383)<<15)&536870911},
ga8(a){return A.bf(t.N)},
gl(a){return a.length},
$iaS:1,
$iah:1,
$iat:1,
$ieb:1,
$ia:1}
A.d0.prototype={
gD(a){return new A.eY(J.a1(this.gaN()),A.t(this).i("eY<1,2>"))},
gl(a){return J.as(this.gaN())},
gJ(a){return J.cP(this.gaN())},
gV(a){return J.eS(this.gaN())},
aw(a,b){var s=A.t(this)
return A.lQ(J.eT(this.gaN(),b),s.c,s.y[1])},
aQ(a,b){var s=A.t(this)
return A.lQ(J.BP(this.gaN(),b),s.c,s.y[1])},
a0(a,b){return A.t(this).y[1].a(J.hE(this.gaN(),b))},
gC(a){return A.t(this).y[1].a(J.k8(this.gaN()))},
q(a,b){return J.CX(this.gaN(),b)},
n(a){return J.bn(this.gaN())}}
A.eY.prototype={
m(){return this.a.m()},
gp(){return this.$ti.y[1].a(this.a.gp())},
$ia2:1}
A.da.prototype={
gaN(){return this.a}}
A.fQ.prototype={$iM:1}
A.fN.prototype={
h(a,b){return this.$ti.y[1].a(J.aa(this.a,A.J(b)))},
j(a,b,c){var s=this.$ti
J.aM(this.a,b,s.c.a(s.y[1].a(c)))},
sl(a,b){J.FH(this.a,b)},
t(a,b){var s=this.$ti
J.eR(this.a,s.c.a(s.y[1].a(b)))},
aL(a,b){var s
this.$ti.i("d(2,2)?").a(b)
s=b==null?null:new A.oi(this,b)
J.CZ(this.a,s)},
$iM:1,
$iE:1}
A.oi.prototype={
$2(a,b){var s=this.a.$ti,r=s.c
r.a(a)
r.a(b)
s=s.y[1]
return this.b.$2(s.a(a),s.a(b))},
$S(){return this.a.$ti.i("d(1,1)")}}
A.cj.prototype={
cg(a,b){return new A.cj(this.a,this.$ti.i("@<1>").F(b).i("cj<1,2>"))},
gaN(){return this.a}}
A.db.prototype={
K(a,b,c){return new A.db(this.a,this.$ti.i("@<1,2>").F(b).F(c).i("db<1,2,3,4>"))},
U(a){return this.a.U(a)},
h(a,b){return this.$ti.i("4?").a(this.a.h(0,b))},
S(a,b){return this.$ti.i("4?").a(this.a.S(0,b))},
af(a,b){this.a.af(0,new A.lS(this,this.$ti.i("~(3,4)").a(b)))},
ga2(){var s=this.$ti
return A.lQ(this.a.ga2(),s.c,s.y[2])},
gl(a){var s=this.a
return s.gl(s)},
gJ(a){var s=this.a
return s.gJ(s)},
gV(a){var s=this.a
return s.gV(s)},
gae(){return this.a.gae().aV(0,new A.lR(this),this.$ti.i("T<3,4>"))}}
A.lS.prototype={
$2(a,b){var s=this.a.$ti
s.c.a(a)
s.y[1].a(b)
this.b.$2(s.y[2].a(a),s.y[3].a(b))},
$S(){return this.a.$ti.i("~(1,2)")}}
A.lR.prototype={
$1(a){var s=this.a.$ti
s.i("T<1,2>").a(a)
return new A.T(s.y[2].a(a.a),s.y[3].a(a.b),s.i("T<3,4>"))},
$S(){return this.a.$ti.i("T<3,4>(T<1,2>)")}}
A.cT.prototype={
n(a){return"LateInitializationError: "+this.a}}
A.bL.prototype={
gl(a){return this.a.length},
h(a,b){var s
A.J(b)
s=this.a
if(!(b>=0&&b<s.length))return A.e(s,b)
return s.charCodeAt(b)}}
A.Bq.prototype={
$0(){return A.ma(null,t.H)},
$S:1}
A.n8.prototype={}
A.M.prototype={}
A.Q.prototype={
gD(a){var s=this
return new A.R(s,s.gl(s),A.t(s).i("R<Q.E>"))},
gJ(a){return this.gl(this)===0},
gC(a){if(this.gl(this)===0)throw A.k(A.af())
return this.a0(0,0)},
q(a,b){var s,r=this,q=r.gl(r)
for(s=0;s<q;++s){if(J.i(r.a0(0,s),b))return!0
if(q!==r.gl(r))throw A.k(A.au(r))}return!1},
jT(a,b){var s,r,q,p=this
A.t(p).i("v(Q.E)").a(b)
s=p.gl(p)
for(r=0;r<s;++r){q=p.a0(0,r)
if(b.$1(q))return q
if(s!==p.gl(p))throw A.k(A.au(p))}throw A.k(A.af())},
B(a,b){var s,r,q,p=this,o=p.gl(p)
if(b.length!==0){if(o===0)return""
s=A.b(p.a0(0,0))
if(o!==p.gl(p))throw A.k(A.au(p))
for(r=s,q=1;q<o;++q){r=r+b+A.b(p.a0(0,q))
if(o!==p.gl(p))throw A.k(A.au(p))}return r.charCodeAt(0)==0?r:r}else{for(q=0,r="";q<o;++q){r+=A.b(p.a0(0,q))
if(o!==p.gl(p))throw A.k(A.au(p))}return r.charCodeAt(0)==0?r:r}},
dr(a){return this.B(0,"")},
aV(a,b,c){var s=A.t(this)
return new A.Z(this,s.F(c).i("1(Q.E)").a(b),s.i("@<Q.E>").F(c).i("Z<1,2>"))},
bS(a,b){var s,r,q,p=this
A.t(p).i("Q.E(Q.E,Q.E)").a(b)
s=p.gl(p)
if(s===0)throw A.k(A.af())
r=p.a0(0,0)
for(q=1;q<s;++q){r=b.$2(r,p.a0(0,q))
if(s!==p.gl(p))throw A.k(A.au(p))}return r},
aw(a,b){return A.ap(this,b,null,A.t(this).i("Q.E"))},
aQ(a,b){return A.ap(this,0,A.aL(b,"count",t.S),A.t(this).i("Q.E"))},
aY(a,b){var s=A.t(this).i("Q.E")
if(b)s=A.S(this,s)
else{s=A.S(this,s)
s.$flags=1
s=s}return s}}
A.dw.prototype={
ig(a,b,c,d){var s,r=this.b
A.aE(r,"start")
s=this.c
if(s!=null){A.aE(s,"end")
if(r>s)throw A.k(A.ao(r,0,s,"start",null))}},
giF(){var s=J.as(this.a),r=this.c
if(r==null||r>s)return s
return r},
gj7(){var s=J.as(this.a),r=this.b
if(r>s)return s
return r},
gl(a){var s,r=J.as(this.a),q=this.b
if(q>=r)return 0
s=this.c
if(s==null||s>=r)return r-q
return s-q},
a0(a,b){var s=this,r=s.gj7()+b
if(b<0||r>=s.giF())throw A.k(A.mz(b,s.gl(0),s,"index"))
return J.hE(s.a,r)},
aw(a,b){var s,r,q=this
A.aE(b,"count")
s=q.b+b
r=q.c
if(r!=null&&s>=r)return new A.dj(q.$ti.i("dj<1>"))
return A.ap(q.a,s,r,q.$ti.c)},
aQ(a,b){var s,r,q,p=this
A.aE(b,"count")
s=p.c
r=p.b
q=r+b
if(s==null)return A.ap(p.a,r,q,p.$ti.c)
else{if(s<q)return p
return A.ap(p.a,r,q,p.$ti.c)}},
aY(a,b){var s,r,q,p=this,o=p.b,n=p.a,m=J.ad(n),l=m.gl(n),k=p.c
if(k!=null&&k<l)l=k
s=l-o
if(s<=0){n=p.$ti.c
return b?J.mE(0,n):J.mD(0,n)}r=A.ba(s,m.a0(n,o),b,p.$ti.c)
for(q=1;q<s;++q){B.b.j(r,q,m.a0(n,o+q))
if(m.gl(n)<l)throw A.k(A.au(p))}return r},
b7(a){return this.aY(0,!0)}}
A.R.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s,r=this,q=r.a,p=J.ad(q),o=p.gl(q)
if(r.b!==o)throw A.k(A.au(q))
s=r.c
if(s>=o){r.d=null
return!1}r.d=p.a0(q,s);++r.c
return!0},
$ia2:1}
A.bQ.prototype={
gD(a){return new A.fk(J.a1(this.a),this.b,A.t(this).i("fk<1,2>"))},
gl(a){return J.as(this.a)},
gJ(a){return J.cP(this.a)},
gC(a){return this.b.$1(J.k8(this.a))},
a0(a,b){return this.b.$1(J.hE(this.a,b))}}
A.di.prototype={$iM:1}
A.fk.prototype={
m(){var s=this,r=s.b
if(r.m()){s.a=s.c.$1(r.gp())
return!0}s.a=null
return!1},
gp(){var s=this.a
return s==null?this.$ti.y[1].a(s):s},
$ia2:1}
A.Z.prototype={
gl(a){return J.as(this.a)},
a0(a,b){return this.b.$1(J.hE(this.a,b))}}
A.r.prototype={
gD(a){return new A.cH(J.a1(this.a),this.b,this.$ti.i("cH<1>"))},
aV(a,b,c){var s=this.$ti
return new A.bQ(this,s.F(c).i("1(2)").a(b),s.i("@<1>").F(c).i("bQ<1,2>"))}}
A.cH.prototype={
m(){var s,r
for(s=this.a,r=this.b;s.m();)if(r.$1(s.gp()))return!0
return!1},
gp(){return this.a.gp()},
$ia2:1}
A.dk.prototype={
gD(a){return new A.f6(J.a1(this.a),this.b,B.aj,this.$ti.i("f6<1,2>"))}}
A.f6.prototype={
gp(){var s=this.d
return s==null?this.$ti.y[1].a(s):s},
m(){var s,r,q=this,p=q.c
if(p==null)return!1
for(s=q.a,r=q.b;!p.m();){q.d=null
if(s.m()){q.c=null
p=J.a1(r.$1(s.gp()))
q.c=p}else return!1}q.d=q.c.gp()
return!0},
$ia2:1}
A.dx.prototype={
gD(a){var s=this.a
return new A.dy(s.gD(s),this.b,A.t(this).i("dy<1>"))}}
A.f3.prototype={
gl(a){var s=this.a,r=s.gl(s)
s=this.b
if(r>s)return s
return r},
$iM:1}
A.dy.prototype={
m(){if(--this.b>=0)return this.a.m()
this.b=-1
return!1},
gp(){if(this.b<0){this.$ti.c.a(null)
return null}return this.a.gp()},
$ia2:1}
A.cA.prototype={
aw(a,b){A.cQ(b,"count",t.S)
A.aE(b,"count")
return new A.cA(this.a,this.b+b,A.t(this).i("cA<1>"))},
gD(a){var s=this.a
return new A.fA(s.gD(s),this.b,A.t(this).i("fA<1>"))}}
A.dZ.prototype={
gl(a){var s=this.a,r=s.gl(s)-this.b
if(r>=0)return r
return 0},
aw(a,b){A.cQ(b,"count",t.S)
A.aE(b,"count")
return new A.dZ(this.a,this.b+b,this.$ti)},
$iM:1}
A.fA.prototype={
m(){var s,r
for(s=this.a,r=0;r<this.b;++r)s.m()
this.b=0
return s.m()},
gp(){return this.a.gp()},
$ia2:1}
A.dj.prototype={
gD(a){return B.aj},
gJ(a){return!0},
gl(a){return 0},
gC(a){throw A.k(A.af())},
a0(a,b){throw A.k(A.ao(b,0,0,"index",null))},
q(a,b){return!1},
aV(a,b,c){this.$ti.F(c).i("1(2)").a(b)
return new A.dj(c.i("dj<0>"))},
aw(a,b){A.aE(b,"count")
return this},
aQ(a,b){A.aE(b,"count")
return this},
aY(a,b){var s=this.$ti.c
return b?J.mE(0,s):J.mD(0,s)}}
A.f4.prototype={
m(){return!1},
gp(){throw A.k(A.af())},
$ia2:1}
A.fI.prototype={
gD(a){return new A.fJ(J.a1(this.a),this.$ti.i("fJ<1>"))}}
A.fJ.prototype={
m(){var s,r
for(s=this.a,r=this.$ti.c;s.m();)if(r.b(s.gp()))return!0
return!1},
gp(){return this.$ti.c.a(this.a.gp())},
$ia2:1}
A.dq.prototype={
ge5(){var s,r,q,p
for(s=this.a,r=s.length,q=0;q<r;++q){p=s[q]
if(p!=null)return p}return null},
gJ(a){return this.ge5()==null},
gV(a){return this.ge5()!=null},
gC(a){var s=this.ge5()
return s==null?A.W(A.af()):s},
gD(a){var s=this.a
return new A.fq(new J.bp(s,s.length,A.F(s).i("bp<1>")),this.$ti.i("fq<1>"))}}
A.fq.prototype={
m(){var s,r,q
this.b=null
for(s=this.a,r=s.$ti.c;s.m();){q=s.d
if(q==null)q=r.a(q)
if(q!=null){this.b=q
return!0}}return!1},
gp(){var s=this.b
return s==null?A.W(A.af()):s},
$ia2:1}
A.bO.prototype={
gl(a){return J.as(this.a)},
gJ(a){return J.cP(this.a)},
gV(a){return J.eS(this.a)},
gC(a){return new A.C(this.b,J.k8(this.a))},
a0(a,b){return new A.C(b+this.b,J.hE(this.a,b))},
q(a,b){return!1},
aQ(a,b){A.cQ(b,"count",t.S)
A.aE(b,"count")
return new A.bO(J.BP(this.a,b),this.b,A.t(this).i("bO<1>"))},
aw(a,b){A.cQ(b,"count",t.S)
A.aE(b,"count")
return new A.bO(J.eT(this.a,b),b+this.b,A.t(this).i("bO<1>"))},
gD(a){return new A.a4(J.a1(this.a),this.b,A.t(this).i("a4<1>"))}}
A.dh.prototype={
q(a,b){return!1},
aQ(a,b){A.cQ(b,"count",t.S)
A.aE(b,"count")
return new A.dh(J.BP(this.a,b),this.b,this.$ti)},
aw(a,b){A.cQ(b,"count",t.S)
A.aE(b,"count")
return new A.dh(J.eT(this.a,b),this.b+b,this.$ti)},
$iM:1}
A.a4.prototype={
m(){if(++this.c>=0&&this.a.m())return!0
this.c=-2
return!1},
gp(){var s=this.c
return s>=0?new A.C(this.b+s,this.a.gp()):A.W(A.af())},
$ia2:1}
A.aq.prototype={
sl(a,b){throw A.k(A.al("Cannot change the length of a fixed-length list"))},
t(a,b){A.aJ(a).i("aq.E").a(b)
throw A.k(A.al("Cannot add to a fixed-length list"))}}
A.c5.prototype={
j(a,b,c){A.t(this).i("c5.E").a(c)
throw A.k(A.al("Cannot modify an unmodifiable list"))},
sl(a,b){throw A.k(A.al("Cannot change the length of an unmodifiable list"))},
t(a,b){A.t(this).i("c5.E").a(b)
throw A.k(A.al("Cannot add to an unmodifiable list"))},
aL(a,b){A.t(this).i("d(c5.E,c5.E)?").a(b)
throw A.k(A.al("Cannot modify an unmodifiable list"))}}
A.em.prototype={}
A.cy.prototype={
gl(a){return J.as(this.a)},
a0(a,b){var s=this.a,r=J.ad(s)
return r.a0(s,r.gl(s)-1-b)}}
A.fE.prototype={
gL(a){var s=this._hashCode
if(s!=null)return s
s=664597*B.a.gL(this.a)&536870911
this._hashCode=s
return s},
n(a){return'Symbol("'+A.GL(this)+'")'},
N(a,b){if(b==null)return!1
return b instanceof A.fE&&this.a===b.a}}
A.hv.prototype={}
A.C.prototype={$r:"+(1,2)",$s:1}
A.ay.prototype={$r:"+(1,2,3)",$s:3}
A.eA.prototype={$r:"+cursor,n,text(1,2,3)",$s:4}
A.eB.prototype={$r:"+text,values,why(1,2,3)",$s:5}
A.cb.prototype={$r:"+(1,2,3,4)",$s:6}
A.eC.prototype={$r:"+cursor,item,name,text(1,2,3,4)",$s:7}
A.cc.prototype={$r:"+file,how,key,values(1,2,3,4)",$s:8}
A.d3.prototype={$r:"+header,name,range,sheet(1,2,3,4)",$s:9}
A.hc.prototype={$r:"+item,name,text,why(1,2,3,4)",$s:10}
A.dY.prototype={
K(a,b,c){var s=A.t(this)
return A.Do(this,s.c,s.y[1],b,c)},
gJ(a){return this.gl(this)===0},
gV(a){return this.gl(this)!==0},
n(a){return A.mO(this)},
S(a,b){A.G4()},
gae(){return new A.cd(this.jP(),A.t(this).i("cd<T<1,2>>"))},
jP(){var s=this
return function(){var r=0,q=1,p=[],o,n,m,l,k
return function $async$gae(a,b,c){if(b===1){p.push(c)
r=q}for(;;)switch(r){case 0:o=s.ga2(),o=o.gD(o),n=A.t(s),m=n.y[1],n=n.i("T<1,2>")
case 2:if(!o.m()){r=3
break}l=o.gp()
k=s.h(0,l)
r=4
return a.b=new A.T(l,k==null?m.a(k):k,n),1
case 4:r=2
break
case 3:return 0
case 1:return a.c=p.at(-1),3}}}},
$iB:1}
A.a7.prototype={
gl(a){return this.b.length},
gfq(){var s=this.$keys
if(s==null){s=Object.keys(this.a)
this.$keys=s}return s},
U(a){if(typeof a!="string")return!1
if("__proto__"===a)return!1
return this.a.hasOwnProperty(a)},
h(a,b){if(!this.U(b))return null
return this.b[this.a[b]]},
af(a,b){var s,r,q,p
this.$ti.i("~(1,2)").a(b)
s=this.gfq()
r=this.b
for(q=s.length,p=0;p<q;++p)b.$2(s[p],r[p])},
ga2(){return new A.h0(this.gfq(),this.$ti.i("h0<1>"))}}
A.h0.prototype={
gl(a){return this.a.length},
gJ(a){return 0===this.a.length},
gV(a){return 0!==this.a.length},
gD(a){var s=this.a
return new A.dI(s,s.length,this.$ti.i("dI<1>"))}}
A.dI.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s=this,r=s.c
if(r>=s.b){s.d=null
return!1}s.d=s.a[r]
s.c=r+1
return!0},
$ia2:1}
A.cm.prototype={
c5(){var s=this,r=s.$map
if(r==null){r=new A.fc(s.$ti.i("fc<1,2>"))
A.ER(s.a,r)
s.$map=r}return r},
U(a){return this.c5().U(a)},
h(a,b){return this.c5().h(0,b)},
af(a,b){this.$ti.i("~(1,2)").a(b)
this.c5().af(0,b)},
ga2(){var s=this.c5()
return new A.b9(s,A.t(s).i("b9<1>"))},
gl(a){return this.c5().a}}
A.f1.prototype={
t(a,b){A.t(this).c.a(b)
A.G5()}}
A.f2.prototype={
gl(a){return this.b},
gJ(a){return this.b===0},
gV(a){return this.b!==0},
gD(a){var s,r=this,q=r.$keys
if(q==null){q=Object.keys(r.a)
r.$keys=q}s=q
return new A.dI(s,s.length,r.$ti.i("dI<1>"))},
q(a,b){if(typeof b!="string")return!1
if("__proto__"===b)return!1
return this.a.hasOwnProperty(b)}}
A.ia.prototype={
N(a,b){if(b==null)return!1
return b instanceof A.cp&&this.a.N(0,b.a)&&A.CC(this)===A.CC(b)},
gL(a){return A.cu(this.a,A.CC(this),B.n,B.n)},
n(a){var s=B.b.B([A.bf(this.$ti.c)],", ")
return this.a.n(0)+" with "+("<"+s+">")}}
A.cp.prototype={
$2(a,b){return this.a.$1$2(a,b,this.$ti.y[0])},
$S(){return A.Kh(A.jX(this.a),this.$ti)}}
A.n1.prototype={
$0(){return B.f.bO(1000*this.a.now())},
$S:16}
A.fx.prototype={}
A.ni.prototype={
aW(a){var s,r,q=this,p=new RegExp(q.a).exec(a)
if(p==null)return null
s=Object.create(null)
r=q.b
if(r!==-1)s.arguments=p[r+1]
r=q.c
if(r!==-1)s.argumentsExpr=p[r+1]
r=q.d
if(r!==-1)s.expr=p[r+1]
r=q.e
if(r!==-1)s.method=p[r+1]
r=q.f
if(r!==-1)s.receiver=p[r+1]
return s}}
A.fr.prototype={
n(a){return"Null check operator used on a null value"}}
A.ig.prototype={
n(a){var s,r=this,q="NoSuchMethodError: method not found: '",p=r.b
if(p==null)return"NoSuchMethodError: "+r.a
s=r.c
if(s==null)return q+p+"' ("+r.a+")"
return q+p+"' on '"+s+"' ("+r.a+")"}}
A.j1.prototype={
n(a){var s=this.a
return s.length===0?"Error":"Error: "+s}}
A.ix.prototype={
n(a){return"Throw of null ('"+(this.a===null?"null":"undefined")+"' from JavaScript)"},
$iaN:1}
A.f5.prototype={}
A.hg.prototype={
n(a){var s,r=this.b
if(r!=null)return r
r=this.a
s=r!==null&&typeof r==="object"?r.stack:null
return this.b=s==null?"":s},
$ibj:1}
A.b7.prototype={
n(a){var s=this.constructor,r=s==null?null:s.name
return"Closure '"+A.F7(r==null?"unknown":r)+"'"},
ga8(a){var s=A.jX(this)
return A.bf(s==null?A.aJ(this):s)},
$icl:1,
gkQ(){return this},
$C:"$1",
$R:1,
$D:null}
A.hU.prototype={$C:"$0",$R:0}
A.hV.prototype={$C:"$2",$R:2}
A.iZ.prototype={}
A.iT.prototype={
n(a){var s=this.$static_name
if(s==null)return"Closure of unknown static method"
return"Closure '"+A.F7(s)+"'"}}
A.dV.prototype={
N(a,b){if(b==null)return!1
if(this===b)return!0
if(!(b instanceof A.dV))return!1
return this.$_target===b.$_target&&this.a===b.a},
gL(a){return(A.d6(this.a)^A.ec(this.$_target))>>>0},
n(a){return"Closure '"+this.$_name+"' of "+("Instance of '"+A.iD(this.a)+"'")}}
A.iJ.prototype={
n(a){return"RuntimeError: "+this.a}}
A.bh.prototype={
gl(a){return this.a},
gJ(a){return this.a===0},
gV(a){return this.a!==0},
ga2(){return new A.b9(this,A.t(this).i("b9<1>"))},
gae(){return new A.aF(this,A.t(this).i("aF<1,2>"))},
U(a){var s,r
if(typeof a=="string"){s=this.b
if(s==null)return!1
return s[a]!=null}else if(typeof a=="number"&&(a&0x3fffffff)===a){r=this.c
if(r==null)return!1
return r[a]!=null}else return this.he(a)},
he(a){var s=this.d
if(s==null)return!1
return this.bz(this.fm(s,a),a)>=0},
v(a,b){A.t(this).i("B<1,2>").a(b).af(0,new A.mG(this))},
h(a,b){var s,r,q,p,o=null
if(typeof b=="string"){s=this.b
if(s==null)return o
r=s[b]
q=r==null?o:r.b
return q}else if(typeof b=="number"&&(b&0x3fffffff)===b){p=this.c
if(p==null)return o
r=p[b]
q=r==null?o:r.b
return q}else return this.hf(b)},
hf(a){var s,r,q=this.d
if(q==null)return null
s=this.fm(q,a)
r=this.bz(s,a)
if(r<0)return null
return s[r].b},
j(a,b,c){var s,r,q=this,p=A.t(q)
p.c.a(b)
p.y[1].a(c)
if(typeof b=="string"){s=q.b
q.f0(s==null?q.b=q.e8():s,b,c)}else if(typeof b=="number"&&(b&0x3fffffff)===b){r=q.c
q.f0(r==null?q.c=q.e8():r,b,c)}else q.hh(b,c)},
hh(a,b){var s,r,q,p,o=this,n=A.t(o)
n.c.a(a)
n.y[1].a(b)
s=o.d
if(s==null)s=o.d=o.e8()
r=o.bQ(a)
q=s[r]
if(q==null)s[r]=[o.e9(a,b)]
else{p=o.bz(q,a)
if(p>=0)q[p].b=b
else q.push(o.e9(a,b))}},
ho(a,b){var s,r,q=this,p=A.t(q)
p.c.a(a)
p.i("2()").a(b)
if(q.U(a)){s=q.h(0,a)
return s==null?p.y[1].a(s):s}r=b.$0()
q.j(0,a,r)
return r},
S(a,b){var s=this
if(typeof b=="string")return s.fD(s.b,b)
else if(typeof b=="number"&&(b&0x3fffffff)===b)return s.fD(s.c,b)
else return s.hg(b)},
hg(a){var s,r,q,p,o=this,n=o.d
if(n==null)return null
s=o.bQ(a)
r=n[s]
q=o.bz(r,a)
if(q<0)return null
p=r.splice(q,1)[0]
o.fT(p)
if(r.length===0)delete n[s]
return p.b},
a6(a){var s=this
if(s.a>0){s.b=s.c=s.d=s.e=s.f=null
s.a=0
s.e7()}},
af(a,b){var s,r,q=this
A.t(q).i("~(1,2)").a(b)
s=q.e
r=q.r
while(s!=null){b.$2(s.a,s.b)
if(r!==q.r)throw A.k(A.au(q))
s=s.c}},
f0(a,b,c){var s,r=A.t(this)
r.c.a(b)
r.y[1].a(c)
s=a[b]
if(s==null)a[b]=this.e9(b,c)
else s.b=c},
fD(a,b){var s
if(a==null)return null
s=a[b]
if(s==null)return null
this.fT(s)
delete a[b]
return s.b},
e7(){this.r=this.r+1&1073741823},
e9(a,b){var s=this,r=A.t(s),q=new A.mL(r.c.a(a),r.y[1].a(b))
if(s.e==null)s.e=s.f=q
else{r=s.f
r.toString
q.d=r
s.f=r.c=q}++s.a
s.e7()
return q},
fT(a){var s=this,r=a.d,q=a.c
if(r==null)s.e=q
else r.c=q
if(q==null)s.f=r
else q.d=r;--s.a
s.e7()},
bQ(a){return J.b3(a)&1073741823},
fm(a,b){return a[this.bQ(b)]},
bz(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.i(a[r].a,b))return r
return-1},
n(a){return A.mO(this)},
e8(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
$iil:1}
A.mG.prototype={
$2(a,b){var s=this.a,r=A.t(s)
s.j(0,r.c.a(a),r.y[1].a(b))},
$S(){return A.t(this.a).i("~(1,2)")}}
A.mL.prototype={}
A.b9.prototype={
gl(a){return this.a.a},
gJ(a){return this.a.a===0},
gD(a){var s=this.a
return new A.fh(s,s.r,s.e,this.$ti.i("fh<1>"))},
q(a,b){return this.a.U(b)}}
A.fh.prototype={
gp(){return this.d},
m(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.k(A.au(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=s.a
r.c=s.c
return!0}},
$ia2:1}
A.dn.prototype={
gl(a){return this.a.a},
gJ(a){return this.a.a===0},
gD(a){var s=this.a
return new A.bP(s,s.r,s.e,this.$ti.i("bP<1>"))}}
A.bP.prototype={
gp(){return this.d},
m(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.k(A.au(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=s.b
r.c=s.c
return!0}},
$ia2:1}
A.aF.prototype={
gl(a){return this.a.a},
gJ(a){return this.a.a===0},
gD(a){var s=this.a
return new A.fg(s,s.r,s.e,this.$ti.i("fg<1,2>"))}}
A.fg.prototype={
gp(){var s=this.d
s.toString
return s},
m(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.k(A.au(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=new A.T(s.a,s.b,r.$ti.i("T<1,2>"))
r.c=s.c
return!0}},
$ia2:1}
A.fd.prototype={
bQ(a){return A.d6(a)&1073741823},
bz(a,b){var s,r,q
if(a==null)return-1
s=a.length
for(r=0;r<s;++r){q=a[r].a
if(q==null?b==null:q===b)return r}return-1}}
A.fc.prototype={
bQ(a){return A.JQ(a)&1073741823},
bz(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.i(a[r].a,b))return r
return-1}}
A.Bj.prototype={
$1(a){return this.a(a)},
$S:36}
A.Bk.prototype={
$2(a,b){return this.a(a,b)},
$S:148}
A.Bl.prototype={
$1(a){return this.a(A.n(a))},
$S:146}
A.aQ.prototype={
ga8(a){return A.bf(this.fn())},
fn(){return A.K1(this.$r,this.cX())},
n(a){return this.fS(!1)},
fS(a){var s,r,q,p,o,n=this.iI(),m=this.cX(),l=(a?"Record ":"")+"("
for(s=n.length,r="",q=0;q<s;++q,r=", "){l+=r
p=n[q]
if(typeof p=="string")l=l+p+": "
if(!(q<m.length))return A.e(m,q)
o=m[q]
l=a?l+A.Dv(o):l+A.b(o)}l+=")"
return l.charCodeAt(0)==0?l:l},
iI(){var s,r=this.$s
while($.zb.length<=r)B.b.t($.zb,null)
s=$.zb[r]
if(s==null){s=this.ix()
B.b.j($.zb,r,s)}return s},
ix(){var s,r,q,p=this.$r,o=p.indexOf("("),n=p.substring(1,o),m=p.substring(o),l=m==="()"?0:m.replace(/[^,]/g,"").length+1,k=A.c(new Array(l),t.J)
for(s=0;s<l;++s)k[s]=s
if(n!==""){r=n.split(",")
s=r.length
for(q=l;s>0;){--q;--s
B.b.j(k,q,r[s])}}return A.Dn(k,t.K)}}
A.ez.prototype={
cX(){return[this.a,this.b]},
N(a,b){if(b==null)return!1
return b instanceof A.ez&&this.$s===b.$s&&J.i(this.a,b.a)&&J.i(this.b,b.b)},
gL(a){return A.cu(this.$s,this.a,this.b,B.n)}}
A.d2.prototype={
cX(){return[this.a,this.b,this.c]},
N(a,b){var s=this
if(b==null)return!1
return b instanceof A.d2&&s.$s===b.$s&&J.i(s.a,b.a)&&J.i(s.b,b.b)&&J.i(s.c,b.c)},
gL(a){var s=this
return A.cu(s.$s,s.a,s.b,s.c)}}
A.ca.prototype={
cX(){return this.a},
N(a,b){if(b==null)return!1
return b instanceof A.ca&&this.$s===b.$s&&A.I6(this.a,b.a)},
gL(a){return A.cu(this.$s,A.Dr(this.a),B.n,B.n)}}
A.c0.prototype={
n(a){return"RegExp/"+this.a+"/"+this.b.flags},
gft(){var s=this,r=s.c
if(r!=null)return r
r=s.b
return s.c=A.BZ(s.a,r.multiline,!r.ignoreCase,r.unicode,r.dotAll,"g")},
giT(){var s=this,r=s.d
if(r!=null)return r
r=s.b
return s.d=A.BZ(s.a,r.multiline,!r.ignoreCase,r.unicode,r.dotAll,"y")},
iy(){var s,r=this.a
if(!B.a.q(r,"("))return!1
s=this.b.unicode?"u":""
return new RegExp("(?:)|"+r,s).exec("").length>1},
W(a){var s=this.b.exec(a)
if(s==null)return null
return new A.ey(s)},
d7(a,b,c){var s=b.length
if(c>s)throw A.k(A.ao(c,0,s,null,null))
return new A.j8(this,b,c)},
be(a,b){return this.d7(0,b,0)},
e4(a,b){var s,r=this.gft()
if(r==null)r=A.bc(r)
r.lastIndex=b
s=r.exec(a)
if(s==null)return null
return new A.ey(s)},
iH(a,b){var s,r=this.giT()
if(r==null)r=A.bc(r)
r.lastIndex=b
s=r.exec(a)
if(s==null)return null
return new A.ey(s)},
bC(a,b,c){if(c<0||c>b.length)throw A.k(A.ao(c,0,b.length,null,null))
return this.iH(b,c)},
$ieb:1,
$iGB:1}
A.ey.prototype={
gI(){return this.b.index},
gG(){var s=this.b
return s.index+s[0].length},
h(a,b){var s
A.J(b)
s=this.b
if(!(b>=0&&b<s.length))return A.e(s,b)
return s[b]},
$ic3:1,
$ifu:1}
A.j8.prototype={
gD(a){return new A.en(this.a,this.b,this.c)}}
A.en.prototype={
gp(){var s=this.d
return s==null?t.lu.a(s):s},
m(){var s,r,q,p,o,n,m=this,l=m.b
if(l==null)return!1
s=m.c
r=l.length
if(s<=r){q=m.a
p=q.e4(l,s)
if(p!=null){m.d=p
o=p.gG()
if(p.b.index===o){s=!1
if(q.b.unicode){q=m.c
n=q+1
if(n<r){if(!(q>=0&&q<r))return A.e(l,q)
q=l.charCodeAt(q)
if(q>=55296&&q<=56319){if(!(n>=0))return A.e(l,n)
s=l.charCodeAt(n)
s=s>=56320&&s<=57343}}}o=(s?o+1:o)+1}m.c=o
return!0}}m.b=m.d=null
return!1},
$ia2:1}
A.ej.prototype={
gG(){return this.a+this.c.length},
h(a,b){A.J(b)
if(b!==0)throw A.k(A.n3(b,null))
return this.c},
$ic3:1,
gI(){return this.a}}
A.jL.prototype={
gD(a){return new A.jM(this.a,this.b,this.c)},
gC(a){var s=this.b,r=this.a.indexOf(s,this.c)
if(r>=0)return new A.ej(r,s)
throw A.k(A.af())}}
A.jM.prototype={
m(){var s,r,q=this,p=q.c,o=q.b,n=o.length,m=q.a,l=m.length
if(p+n>l){q.d=null
return!1}s=m.indexOf(o,p)
if(s<0){q.c=l+1
q.d=null
return!1}r=s+n
q.d=new A.ej(s,o)
q.c=r===q.c?r+1:r
return!0},
gp(){var s=this.d
s.toString
return s},
$ia2:1}
A.oj.prototype={
ar(){var s=this.b
if(s===this)throw A.k(new A.cT("Local '' has not been initialized."))
return s},
sew(a){if(this.b!==this)throw A.k(new A.cT("Local '' has already been initialized."))
this.b=a}}
A.cW.prototype={
ga8(a){return B.d1},
h0(a,b,c){var s=new Uint8Array(a,b)
return s},
$iah:1,
$icW:1,
$ieW:1}
A.cV.prototype={$icV:1}
A.fn.prototype={
gjy(a){if(((a.$flags|0)&2)!==0)return new A.jR(a.buffer)
else return a.buffer},
iN(a,b,c,d){var s=A.ao(b,0,c,d,null)
throw A.k(s)},
f4(a,b,c,d){if(b>>>0!==b||b>c)this.iN(a,b,c,d)},
$iax:1}
A.jR.prototype={
h0(a,b,c){var s=A.C2(this.a,b,c)
s.$flags=3
return s},
$ieW:1}
A.io.prototype={
ga8(a){return B.d2},
$iah:1,
$ilK:1}
A.aT.prototype={
gl(a){return a.length},
j4(a,b,c,d,e){var s,r,q=a.length
this.f4(a,b,q,"start")
this.f4(a,c,q,"end")
if(b>c)throw A.k(A.ao(b,0,c,null,null))
s=c-b
if(e<0)throw A.k(A.aj(e,null))
r=d.length
if(r-e<s)throw A.k(A.bk("Not enough elements"))
if(e!==0||r!==s)d=d.subarray(e,e+s)
a.set(d,b)},
$iaS:1,
$ibr:1}
A.fm.prototype={
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
j(a,b,c){A.aV(c)
a.$flags&2&&A.aC(a)
A.cM(b,a,a.length)
a[b]=c},
$iM:1,
$io:1,
$iE:1}
A.bs.prototype={
j(a,b,c){A.J(c)
a.$flags&2&&A.aC(a)
A.cM(b,a,a.length)
a[b]=c},
br(a,b,c,d,e){t.fm.a(d)
a.$flags&2&&A.aC(a,5)
if(t.aj.b(d)){this.j4(a,b,c,d,e)
return}this.i3(a,b,c,d,e)},
cN(a,b,c,d){return this.br(a,b,c,d,0)},
$iM:1,
$io:1,
$iE:1}
A.ip.prototype={
ga8(a){return B.d3},
$iah:1,
$im7:1}
A.iq.prototype={
ga8(a){return B.d4},
$iah:1,
$im8:1}
A.ir.prototype={
ga8(a){return B.d5},
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
$iah:1,
$imA:1}
A.is.prototype={
ga8(a){return B.d6},
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
$iah:1,
$imB:1}
A.it.prototype={
ga8(a){return B.d7},
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
$iah:1,
$imC:1}
A.iu.prototype={
ga8(a){return B.db},
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
$iah:1,
$ink:1}
A.fo.prototype={
ga8(a){return B.dc},
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
b_(a,b,c){return new Uint32Array(a.subarray(b,A.Ep(b,c,a.length)))},
$iah:1,
$inl:1}
A.fp.prototype={
ga8(a){return B.dd},
gl(a){return a.length},
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
$iah:1,
$inm:1}
A.ct.prototype={
ga8(a){return B.de},
gl(a){return a.length},
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
b_(a,b,c){return new Uint8Array(a.subarray(b,A.Ep(b,c,a.length)))},
$iah:1,
$ict:1,
$iel:1}
A.h6.prototype={}
A.h7.prototype={}
A.h8.prototype={}
A.h9.prototype={}
A.bR.prototype={
i(a){return A.hq(v.typeUniverse,this,a)},
F(a){return A.E9(v.typeUniverse,this,a)}}
A.jz.prototype={}
A.hl.prototype={
n(a){return A.be(this.a,null)},
$iGN:1}
A.js.prototype={
n(a){return this.a}}
A.eE.prototype={$icF:1}
A.o3.prototype={
$1(a){var s=this.a,r=s.a
s.a=null
r.$0()},
$S:35}
A.o2.prototype={
$1(a){var s,r
this.a.a=t.M.a(a)
s=this.b
r=this.c
s.firstChild?s.removeChild(r):s.appendChild(r)},
$S:81}
A.o4.prototype={
$0(){this.a.$0()},
$S:11}
A.o5.prototype={
$0(){this.a.$0()},
$S:11}
A.hk.prototype={
ii(a,b){if(self.setTimeout!=null)this.b=self.setTimeout(A.dP(new A.zE(this,b),0),a)
else throw A.k(A.al("`setTimeout()` not found."))},
ij(a,b){if(self.setTimeout!=null)this.b=self.setInterval(A.dP(new A.zD(this,a,Date.now(),b),0),a)
else throw A.k(A.al("Periodic timer."))},
bf(){if(self.setTimeout!=null){var s=this.b
if(s==null)return
if(this.a)self.clearTimeout(s)
else self.clearInterval(s)
this.b=null}else throw A.k(A.al("Canceling a timer."))},
$ifF:1}
A.zE.prototype={
$0(){var s=this.a
s.b=null
s.c=1
this.b.$0()},
$S:0}
A.zD.prototype={
$0(){var s,r=this,q=r.a,p=q.c+1,o=r.b
if(o>0){s=Date.now()-r.c
if(s>(p+1)*o)p=B.e.ia(s,o)}q.c=p
r.d.$1(q)},
$S:11}
A.fK.prototype={
aP(a){var s,r=this,q=r.$ti
q.i("1/?").a(a)
if(a==null)a=q.c.a(a)
if(!r.b)r.a.cT(a)
else{s=r.a
if(q.i("a9<1>").b(a))s.f2(a)
else s.fc(a)}},
ci(a,b){var s
if(b==null)b=A.lB(a)
s=this.a
if(this.b)s.c3(new A.b4(a,b))
else s.cU(new A.b4(a,b))},
bu(a){return this.ci(a,null)},
$if0:1}
A.zW.prototype={
$1(a){return this.a.$2(0,a)},
$S:26}
A.zX.prototype={
$2(a,b){this.a.$2(1,new A.f5(a,t.l.a(b)))},
$S:99}
A.AE.prototype={
$2(a,b){this.a(A.J(a),b)},
$S:96}
A.dL.prototype={
gp(){var s=this.b
return s==null?this.$ti.c.a(s):s},
j1(a,b){var s,r,q
a=A.J(a)
b=b
s=this.a
for(;;)try{r=s(this,a,b)
return r}catch(q){b=q
a=1}},
m(){var s,r,q,p,o=this,n=null,m=0
for(;;){s=o.d
if(s!=null)try{if(s.m()){o.b=s.gp()
return!0}else o.d=null}catch(r){n=r
m=1
o.d=null}q=o.j1(m,n)
if(1===q)return!0
if(0===q){o.b=null
p=o.e
if(p==null||p.length===0){o.a=A.E3
return!1}if(0>=p.length)return A.e(p,-1)
o.a=p.pop()
m=0
n=null
continue}if(2===q){m=0
n=null
continue}if(3===q){n=o.c
o.c=null
p=o.e
if(p==null||p.length===0){o.b=null
o.a=A.E3
throw n
return!1}if(0>=p.length)return A.e(p,-1)
o.a=p.pop()
m=1
continue}throw A.k(A.bk("sync*"))}return!1},
h_(a){var s,r,q=this
if(a instanceof A.cd){s=a.a()
r=q.e
if(r==null)r=q.e=[]
B.b.t(r,q.a)
q.a=s
return 2}else{q.d=J.a1(a)
return 2}},
$ia2:1}
A.cd.prototype={
gD(a){return new A.dL(this.a(),this.$ti.i("dL<1>"))}}
A.b4.prototype={
n(a){return A.b(this.a)},
$iam:1,
gbZ(){return this.b}}
A.m9.prototype={
$0(){var s,r,q,p,o,n,m=null
try{m=this.a.$0()}catch(q){s=A.ae(q)
r=A.b2(q)
p=s
o=r
n=A.Et(p,o)
p=new A.b4(p,o)
this.b.c3(p)
return}this.b.fb(m)},
$S:0}
A.eo.prototype={
ci(a,b){var s
A.bc(a)
t.fw.a(b)
s=this.a
if((s.a&30)!==0)throw A.k(A.bk("Future already completed"))
s.cU(A.IW(a,b))},
bu(a){return this.ci(a,null)},
$if0:1}
A.aG.prototype={
aP(a){var s,r=this.$ti
r.i("1/?").a(a)
s=this.a
if((s.a&30)!==0)throw A.k(A.bk("Future already completed"))
s.cT(r.i("1/").a(a))},
jG(){return this.aP(null)}}
A.bW.prototype={
kd(a){var s
if((this.c&15)!==6)return!0
s=this.b.b
return s.c8(s,t.iW.a(this.d),a.a,t.y,t.K)},
jW(a){var s,r=this,q=r.e,p=null,o=t.z,n=t.K,m=a.a,l=r.b.b
if(t.ng.b(q))p=l.fF(l,q,m,a.b,o,n,t.l)
else p=l.c8(l,t.mq.a(q),m,o,n)
try{o=r.$ti.i("2/").a(p)
return o}catch(s){if(t.do.b(A.ae(s))){if((r.c&1)!==0)throw A.k(A.aj("The error handler of Future.then must return a value of the returned future's type","onError"))
throw A.k(A.aj("The error handler of Future.catchError must return a value of the future's type","onError"))}else throw s}}}
A.V.prototype={
dE(a,b,c){var s,r,q,p=this.$ti
p.F(c).i("1/(2)").a(a)
s=$.U
if(s===B.q){if(b!=null&&!t.ng.b(b)&&!t.mq.b(b))throw A.k(A.hJ(b,"onError",u.c))}else{r=p.c
a=s.bG(s,c.i("@<0/>").F(r).i("1(2)").a(a),c.i("0/"),r)
if(b!=null)b=A.Ez(b,s)}q=new A.V(s,c.i("V<0>"))
r=b==null?1:3
this.c1(new A.bW(q,r,a,b,p.i("@<1>").F(c).i("bW<1,2>")))
return q},
bU(a,b){return this.dE(a,null,b)},
fP(a,b,c){var s,r=this.$ti
r.F(c).i("1/(2)").a(a)
s=new A.V($.U,c.i("V<0>"))
this.c1(new A.bW(s,19,a,b,r.i("@<1>").F(c).i("bW<1,2>")))
return s},
d8(a){var s=this.$ti,r=$.U,q=new A.V(r,s)
if(r!==B.q)a=A.Ez(a,r)
this.c1(new A.bW(q,2,null,a,s.i("bW<1,1>")))
return q},
cK(a){var s,r,q
t.mY.a(a)
s=this.$ti
r=$.U
q=new A.V(r,s)
if(r!==B.q)a=r.bF(r,a,t.z)
this.c1(new A.bW(q,8,a,null,s.i("bW<1,1>")))
return q},
j2(a){this.a=this.a&1|16
this.c=a},
cW(a){this.a=a.a&30|this.a&1
this.c=a.c},
c1(a){var s,r=this,q=r.a
if(q<=3){a.a=t.F.a(r.c)
r.c=a}else{if((q&4)!==0){s=t.j_.a(r.c)
if((s.a&24)===0){s.c1(a)
return}r.cW(s)}q=r.b
q.c9(q,new A.xh(r,a))}},
fC(a){var s,r,q,p,o,n,m=this,l={}
l.a=a
if(a==null)return
s=m.a
if(s<=3){r=t.F.a(m.c)
m.c=a
if(r!=null){q=a.a
for(p=a;q!=null;p=q,q=o)o=q.a
p.a=r}}else{if((s&4)!==0){n=t.j_.a(m.c)
if((n.a&24)===0){n.fC(a)
return}m.cW(n)}l.a=m.d_(a)
s=m.b
s.c9(s,new A.xm(l,m))}},
c7(){var s=t.F.a(this.c)
this.c=null
return this.d_(s)},
d_(a){var s,r,q
for(s=a,r=null;s!=null;r=s,s=q){q=s.a
s.a=r}return r},
fb(a){var s,r=this,q=r.$ti
q.i("1/").a(a)
if(q.i("a9<1>").b(a))A.xk(a,r,!0)
else{s=r.c7()
q.c.a(a)
r.a=8
r.c=a
A.dG(r,s)}},
fc(a){var s,r=this
r.$ti.c.a(a)
s=r.c7()
r.a=8
r.c=a
A.dG(r,s)},
iw(a){var s=this.c7()
this.cW(a)
A.dG(this,s)},
c3(a){var s=this.c7()
this.j2(a)
A.dG(this,s)},
iv(a,b){A.bc(a)
t.l.a(b)
this.c3(new A.b4(a,b))},
cT(a){var s=this.$ti
s.i("1/").a(a)
if(s.i("a9<1>").b(a)){this.f2(a)
return}this.ip(a)},
ip(a){var s,r=this
r.$ti.c.a(a)
r.a^=2
s=r.b
s.c9(s,new A.xj(r,a))},
f2(a){A.xk(this.$ti.i("a9<1>").a(a),this,!1)
return},
cU(a){var s
this.a^=2
s=this.b
s.c9(s,new A.xi(this,a))},
$ia9:1}
A.xh.prototype={
$0(){A.dG(this.a,this.b)},
$S:0}
A.xm.prototype={
$0(){A.dG(this.b,this.a.a)},
$S:0}
A.xl.prototype={
$0(){A.xk(this.a.a,this.b,!0)},
$S:0}
A.xj.prototype={
$0(){this.a.fc(this.b)},
$S:0}
A.xi.prototype={
$0(){this.a.c3(this.b)},
$S:0}
A.xp.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=null
try{q=k.a.a
p=q.b.b
j=p.d0(p,t.mY.a(q.d),t.z)}catch(o){s=A.ae(o)
r=A.b2(o)
if(k.c&&t.A.a(k.b.a.c).a===s){q=k.a
q.c=t.A.a(k.b.a.c)}else{q=s
p=r
if(p==null)p=A.lB(q)
n=k.a
n.c=new A.b4(q,p)
q=n}q.b=!0
return}if(j instanceof A.V&&(j.a&24)!==0){if((j.a&16)!==0){q=k.a
q.c=t.A.a(j.c)
q.b=!0}return}if(j instanceof A.V){m=k.b.a
l=new A.V(m.b,m.$ti)
j.dE(new A.xq(l,m),new A.xr(l),t.H)
q=k.a
q.c=l
q.b=!1}},
$S:0}
A.xq.prototype={
$1(a){this.a.iw(this.b)},
$S:35}
A.xr.prototype={
$2(a,b){A.bc(a)
t.l.a(b)
this.a.c3(new A.b4(a,b))},
$S:67}
A.xo.prototype={
$0(){var s,r,q,p,o,n,m,l,k
try{q=this.a
p=q.a
o=p.$ti
n=o.c
m=n.a(this.b)
l=p.b.b
q.c=l.c8(l,o.i("2/(1)").a(p.d),m,o.i("2/"),n)}catch(k){s=A.ae(k)
r=A.b2(k)
q=s
p=r
if(p==null)p=A.lB(q)
o=this.a
o.c=new A.b4(q,p)
o.b=!0}},
$S:0}
A.xn.prototype={
$0(){var s,r,q,p,o,n,m,l=this
try{s=t.A.a(l.a.a.c)
p=l.b
if(p.a.kd(s)&&p.a.e!=null){p.c=p.a.jW(s)
p.b=!1}}catch(o){r=A.ae(o)
q=A.b2(o)
p=t.A.a(l.a.a.c)
if(p.a===r){n=l.b
n.c=p
p=n}else{p=r
n=q
if(n==null)n=A.lB(p)
m=l.b
m.c=new A.b4(p,n)
p=m}p.b=!0}},
$S:0}
A.ja.prototype={}
A.aP.prototype={
gl(a){var s={},r=new A.V($.U,t.hy)
s.a=0
this.bA(new A.nc(s,this),!0,new A.nd(s,r),r.giu())
return r}}
A.nc.prototype={
$1(a){A.t(this.b).i("aP.T").a(a);++this.a.a},
$S(){return A.t(this.b).i("~(aP.T)")}}
A.nd.prototype={
$0(){this.b.fb(this.a.a)},
$S:0}
A.dv.prototype={
bA(a,b,c,d){return this.a.bA(A.t(this).i("~(dv.T)?").a(a),b,t.Z.a(c),d)}}
A.eD.prototype={
giY(){var s,r=this
if((r.b&8)===0)return A.t(r).i("bY<1>?").a(r.a)
s=A.t(r)
return s.i("bY<1>?").a(s.i("hh<1>").a(r.a).gee())},
fj(){var s,r,q=this
if((q.b&8)===0){s=q.a
if(s==null)s=q.a=new A.bY(A.t(q).i("bY<1>"))
return A.t(q).i("bY<1>").a(s)}r=A.t(q)
s=r.i("hh<1>").a(q.a).gee()
return r.i("bY<1>").a(s)},
gcd(){var s=this.a
if((this.b&8)!==0)s=t.d1.a(s).gee()
return A.t(this).i("eq<1>").a(s)},
cV(){if((this.b&4)!==0)return new A.cC("Cannot add event after closing")
return new A.cC("Cannot add event while adding a stream")},
fi(){var s=this.c
if(s==null)s=this.c=(this.b&2)!==0?$.BJ():new A.V($.U,t.cU)
return s},
d9(){var s=this,r=s.b
if((r&4)!==0)return s.fi()
if(r>=4)throw A.k(s.cV())
s.f6()
return s.fi()},
f6(){var s=this.b|=4
if((s&1)!==0)this.gcd().cS(B.a5)
else if((s&3)===0)this.fj().t(0,B.a5)},
fL(a,b,c,d){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=A.t(h)
g.i("~(1)?").a(a)
t.Z.a(c)
if((h.b&3)!==0)throw A.k(A.bk("Stream has already been listened to."))
s=g.c
r=$.U
q=d?1:0
p=b!=null?32:0
o=t.H
s=r.bG(r,t.bm.F(s).i("1(2)").a(a),o,s)
n=A.H_(r,b)
m=c==null?A.JF():c
l=t.M
k=new A.eq(h,s,n,r.bF(r,l.a(m),o),r,q|p,g.i("eq<1>"))
j=h.giY()
if(((h.b|=1)&8)!==0){i=g.i("hh<1>").a(h.a)
i.see(k)
i.kD()}else h.a=k
k.j3(j)
g=l.a(new A.ze(h))
s=k.e
k.e=s|64
g.$0()
k.e&=4294967231
k.dV((s&4)!==0)
return k},
j_(a){var s,r,q,p,o,n,m,l,k=this,j=A.t(k)
j.i("cY<1>").a(a)
s=null
if((k.b&8)!==0)s=j.i("hh<1>").a(k.a).bf()
k.a=null
k.b=k.b&4294967286|2
r=k.r
if(r!=null)if(s==null)try{q=r.$0()
if(q instanceof A.V)s=q}catch(n){p=A.ae(n)
o=A.b2(n)
m=new A.V($.U,t.cU)
j=A.bc(p)
l=t.l.a(o)
m.cU(new A.b4(j,l))
s=m}else s=s.cK(r)
j=new A.zd(k)
if(s!=null)s=s.cK(j)
else j.$0()
return s},
skl(a){this.d=t.Z.a(a)},
skn(a){this.f=t.Z.a(a)},
skh(a){this.r=t.Z.a(a)},
$iCh:1,
$id1:1}
A.ze.prototype={
$0(){A.Cu(this.a.d)},
$S:0}
A.zd.prototype={
$0(){var s=this.a.c
if(s!=null&&(s.a&30)===0)s.cT(null)},
$S:0}
A.fL.prototype={}
A.d_.prototype={}
A.ep.prototype={
gL(a){return(A.ec(this.a)^892482866)>>>0},
N(a,b){if(b==null)return!1
if(this===b)return!0
return b instanceof A.ep&&b.a===this.a}}
A.eq.prototype={
fv(){return this.w.j_(this)},
fw(){var s=this.w,r=A.t(s)
r.i("cY<1>").a(this)
if((s.b&8)!==0)r.i("hh<1>").a(s.a).kY()
A.Cu(s.e)},
fz(){var s=this.w,r=A.t(s)
r.i("cY<1>").a(this)
if((s.b&8)!==0)r.i("hh<1>").a(s.a).kD()
A.Cu(s.f)}}
A.fM.prototype={
j3(a){var s=this
A.t(s).i("bY<1>?").a(a)
if(a==null)return
s.r=a
if(a.c!=null){s.e|=128
a.dK(s)}},
f1(){var s,r=this,q=r.e|=8
if((q&128)!==0){s=r.r
if(s.a===1)s.a=3}if((q&64)===0)r.r=null
r.f=r.fv()},
io(a){var s,r=this,q=A.t(r)
q.c.a(a)
s=r.e
if((s&8)!==0)return
if(s<64)r.fH(a)
else r.cS(new A.dD(a,q.i("dD<1>")))},
il(a,b){var s=this.e
if((s&8)!==0)return
if(s<64)this.fJ(a,b)
else this.cS(new A.jl(a,b))},
it(){var s=this,r=s.e
if((r&8)!==0)return
r|=2
s.e=r
if(r<64)s.fI()
else s.cS(B.a5)},
fw(){},
fz(){},
fv(){return null},
cS(a){var s,r=this,q=r.r
if(q==null)q=r.r=new A.bY(A.t(r).i("bY<1>"))
q.t(0,a)
s=r.e
if((s&128)===0){s|=128
r.e=s
if(s<256)q.dK(r)}},
fH(a){var s,r=this,q=A.t(r).c
q.a(a)
s=r.e
r.e=s|64
r.d.eP(r.a,a,q)
r.e&=4294967231
r.dV((s&4)!==0)},
fJ(a,b){var s,r=this,q=r.e,p=new A.oh(r,a,b)
if((q&1)!==0){r.e=q|16
r.f1()
s=r.f
if(s!=null&&s!==$.BJ())s.cK(p)
else p.$0()}else{p.$0()
r.dV((q&4)!==0)}},
fI(){var s,r=this,q=new A.og(r)
r.f1()
r.e|=16
s=r.f
if(s!=null&&s!==$.BJ())s.cK(q)
else q.$0()},
dV(a){var s,r,q=this,p=q.e
if((p&128)!==0&&q.r.c==null){p=q.e=p&4294967167
s=!1
if((p&4)!==0)if(p<256){s=q.r
s=s==null?null:s.c==null
s=s!==!1}if(s){p&=4294967291
q.e=p}}for(;;a=r){if((p&8)!==0){q.r=null
return}r=(p&4)!==0
if(a===r)break
q.e=p^64
if(r)q.fw()
else q.fz()
p=q.e&=4294967231}if((p&128)!==0&&p<256)q.r.dK(q)},
$icY:1,
$id1:1}
A.oh.prototype={
$0(){var s,r,q,p=this.a,o=p.e
if((o&8)!==0&&(o&16)===0)return
p.e=o|64
s=p.b
o=this.b
r=t.K
q=p.d
if(t.b9.b(s))q.kF(s,o,this.c,r,t.l)
else q.eP(t.i6.a(s),o,r)
p.e&=4294967231},
$S:0}
A.og.prototype={
$0(){var s=this.a,r=s.e
if((r&16)===0)return
s.e=r|74
s.d.eO(s.c)
s.e&=4294967231},
$S:0}
A.hi.prototype={
bA(a,b,c,d){var s=this.$ti
s.i("~(1)?").a(a)
t.Z.a(c)
return this.a.fL(s.i("~(1)?").a(a),d,c,b===!0)}}
A.cK.prototype={
scB(a){this.a=t.lT.a(a)},
gcB(){return this.a}}
A.dD.prototype={
eJ(a){this.$ti.i("d1<1>").a(a).fH(this.b)}}
A.jl.prototype={
eJ(a){a.fJ(this.b,this.c)}}
A.jk.prototype={
eJ(a){a.fI()},
gcB(){return null},
scB(a){throw A.k(A.bk("No events after a done."))},
$icK:1}
A.bY.prototype={
dK(a){var s,r=this
r.$ti.i("d1<1>").a(a)
s=r.a
if(s===1)return
if(s>=1){r.a=1
return}A.BD(new A.yX(r,a))
r.a=1},
t(a,b){var s=this,r=s.c
if(r==null)s.b=s.c=b
else{r.scB(b)
s.c=b}}}
A.yX.prototype={
$0(){var s,r,q,p=this.a,o=p.a
p.a=0
if(o===3)return
s=p.$ti.i("d1<1>").a(this.b)
r=p.b
q=r.gcB()
p.b=q
if(q==null)p.c=null
r.eJ(s)},
$S:0}
A.et.prototype={
iX(){var s,r=this,q=r.a-1
if(q===0){r.a=-1
s=r.c
if(s!=null){r.c=null
r.b.eO(s)}}else r.a=q},
$icY:1}
A.jK.prototype={}
A.fR.prototype={
bA(a,b,c,d){var s,r=this.$ti
r.i("~(1)?").a(a)
t.Z.a(c)
s=$.U
r=new A.et(s,r.i("et<1>"))
A.BD(r.giW())
if(c!=null)r.c=s.bF(s,t.M.a(c),t.H)
return r}}
A.h4.prototype={
bA(a,b,c,d){var s,r=null,q=this.$ti
q.i("~(1)?").a(a)
t.Z.a(c)
s=new A.h5(r,r,r,r,q.i("h5<1>"))
s.skl(new A.yW(this,s))
return s.fL(a,d,c,b===!0)}}
A.yW.prototype={
$0(){this.a.b.$1(this.b)},
$S:0}
A.h5.prototype={
jE(){var s=this,r=s.b
if((r&4)!==0)return
if(r>=4)throw A.k(s.cV())
r|=4
s.b=r
if((r&1)!==0)s.gcd().it()},
$imU:1}
A.nX.prototype={
eO(a){var s,r,q,p,o=this
t.M.a(a)
try{q=o.d0(o,a,t.H)
return q}catch(p){s=A.ae(p)
r=A.b2(p)
o.bt(o,s,r)}},
eP(a,b,c){var s,r,q,p,o=this
c.i("~(0)").a(a)
c.a(b)
try{q=o.c8(o,a,b,t.H,c)
return q}catch(p){s=A.ae(p)
r=A.b2(p)
o.bt(o,s,r)}},
kF(a,b,c,d,e){var s,r,q,p,o=this
d.i("@<0>").F(e).i("~(1,2)").a(a)
d.a(b)
e.a(c)
try{q=o.fF(o,a,b,c,t.H,d,e)
return q}catch(p){s=A.ae(p)
r=A.b2(p)
o.bt(o,s,r)}},
h3(a,b){return new A.nZ(this,this.bF(this,b.i("0()").a(a),b),b)},
jw(a,b,c){return new A.o0(this,this.bG(this,b.i("@<0>").F(c).i("1(2)").a(a),b,c),c,b)},
jv(a){return new A.nY(this,this.bF(this,t.M.a(a),t.H))},
h4(a,b){return new A.o_(this,this.bG(this,b.i("~(0)").a(a),t.H,b),b)},
h(a,b){var s
while(!1){s=null.gkX(null).h(0,b)
return s}return null},
bt(a,b,c){var s,r,q,p,o,n,m,l
t.l.a(c)
s=null
if(s==null){A.Jq(b,c)
return}r=s.geT()
q=r.gkR()
p=$.U
try{$.U=q
s.jV(r,r.gea(),a,b,c)
$.U=p}catch(m){o=A.ae(m)
n=A.b2(m)
$.U=p
l=b===o?c:n
q.bt(r,o,l)}},
d0(a,b,c){var s,r,q
c.i("0()").a(b)
r=$.U
if(r===a)return b.$0()
s=r
$.U=a
try{r=b.$0()
return r}finally{$.U=s}q=null.geT()
return null.kV(q,q.gea(),a,b)},
c8(a,b,c,d,e){var s,r,q
d.i("@<0>").F(e).i("1(2)").a(b)
e.a(c)
r=$.U
if(r===a)return b.$1(c)
s=r
$.U=a
try{r=b.$1(c)
return r}finally{$.U=s}q=null.geT()
return null.jV(q,q.gea(),a,b,c)},
fF(a,b,c,d,e,f,g){var s,r,q
e.i("@<0>").F(f).F(g).i("1(2,3)").a(b)
f.a(c)
g.a(d)
r=$.U
if(r===a)return b.$2(c,d)
s=r
$.U=a
try{r=b.$2(c,d)
return r}finally{$.U=s}q=null.geT()
return null.kW(q,q.gea(),a,b,c,d)},
bF(a,b,c){c.i("0()").a(b)
return b},
bG(a,b,c,d){c.i("@<0>").F(d).i("1(2)").a(b)
return b},
eb(a,b,c,d,e){c.i("@<0>").F(d).F(e).i("1(2,3)").a(b)
return b},
iG(a,b,c){return null},
c9(a,b){A.Cs(a,t.M.a(b))
return},
ff(a,b,c){t.M.a(c)
return A.DG(b,B.q!==a?a.h3(c,t.H):c)},
fe(a,b,c){var s
t.my.a(c)
if(B.q!==a)c=a.jw(c,t.H,t.hU)
s=B.e.ai(b.a,1000)
return A.I9(s<0?0:s,c)}}
A.nZ.prototype={
$0(){var s=this.a
return s.d0(s,this.b,this.c)},
$S(){return this.c.i("0()")}}
A.o0.prototype={
$1(a){var s=this,r=s.c,q=s.a
return q.c8(q,s.b,r.a(a),s.d,r)},
$S(){return this.d.i("@<0>").F(this.c).i("1(2)")}}
A.nY.prototype={
$0(){return this.a.eO(this.b)},
$S:0}
A.o_.prototype={
$1(a){var s=this.c
return this.a.eP(this.b,s.a(a),s)},
$S(){return this.c.i("~(0)")}}
A.Ay.prototype={
$0(){A.Dd(this.a,this.b)},
$S:0}
A.fW.prototype={
gl(a){return this.a},
gJ(a){return this.a===0},
gV(a){return this.a!==0},
ga2(){return new A.fX(this,this.$ti.i("fX<1>"))},
U(a){var s,r
if(typeof a=="string"&&a!=="__proto__"){s=this.b
return s==null?!1:s[a]!=null}else if(typeof a=="number"&&(a&1073741823)===a){r=this.c
return r==null?!1:r[a]!=null}else return this.iA(a)},
iA(a){var s=this.d
if(s==null)return!1
return this.aF(this.f9(s,a),a)>=0},
h(a,b){var s,r,q
if(typeof b=="string"&&b!=="__proto__"){s=this.b
r=s==null?null:A.Cb(s,b)
return r}else if(typeof b=="number"&&(b&1073741823)===b){q=this.c
r=q==null?null:A.Cb(q,b)
return r}else return this.iL(b)},
iL(a){var s,r,q=this.d
if(q==null)return null
s=this.f9(q,a)
r=this.aF(s,a)
return r<0?null:s[r+1]},
j(a,b,c){var s,r,q,p,o,n,m=this,l=m.$ti
l.c.a(b)
l.y[1].a(c)
if(typeof b=="string"&&b!=="__proto__"){s=m.b
m.f7(s==null?m.b=A.Cc():s,b,c)}else if(typeof b=="number"&&(b&1073741823)===b){r=m.c
m.f7(r==null?m.c=A.Cc():r,b,c)}else{q=m.d
if(q==null)q=m.d=A.Cc()
p=A.d6(b)&1073741823
o=q[p]
if(o==null){A.Cd(q,p,[b,c]);++m.a
m.e=null}else{n=m.aF(o,b)
if(n>=0)o[n+1]=c
else{o.push(b,c);++m.a
m.e=null}}}},
S(a,b){var s=this
if(typeof b=="string"&&b!=="__proto__")return s.bb(s.b,b)
else if(typeof b=="number"&&(b&1073741823)===b)return s.bb(s.c,b)
else return s.c6(b)},
c6(a){var s,r,q,p,o=this,n=o.d
if(n==null)return null
s=A.d6(a)&1073741823
r=n[s]
q=o.aF(r,a)
if(q<0)return null;--o.a
o.e=null
p=r.splice(q,2)[1]
if(0===r.length)delete n[s]
return p},
af(a,b){var s,r,q,p,o,n,m=this,l=m.$ti
l.i("~(1,2)").a(b)
s=m.f8()
for(r=s.length,q=l.c,l=l.y[1],p=0;p<r;++p){o=s[p]
q.a(o)
n=m.h(0,o)
b.$2(o,n==null?l.a(n):n)
if(s!==m.e)throw A.k(A.au(m))}},
f8(){var s,r,q,p,o,n,m,l,k,j,i=this,h=i.e
if(h!=null)return h
h=A.ba(i.a,null,!1,t.z)
s=i.b
r=0
if(s!=null){q=Object.getOwnPropertyNames(s)
p=q.length
for(o=0;o<p;++o){h[r]=q[o];++r}}n=i.c
if(n!=null){q=Object.getOwnPropertyNames(n)
p=q.length
for(o=0;o<p;++o){h[r]=+q[o];++r}}m=i.d
if(m!=null){q=Object.getOwnPropertyNames(m)
p=q.length
for(o=0;o<p;++o){l=m[q[o]]
k=l.length
for(j=0;j<k;j+=2){h[r]=l[j];++r}}}return i.e=h},
f7(a,b,c){var s=this.$ti
s.c.a(b)
s.y[1].a(c)
if(a[b]==null){++this.a
this.e=null}A.Cd(a,b,c)},
bb(a,b){var s
if(a!=null&&a[b]!=null){s=this.$ti.y[1].a(A.Cb(a,b))
delete a[b];--this.a
this.e=null
return s}else return null},
f9(a,b){return a[A.d6(b)&1073741823]}}
A.fZ.prototype={
aF(a,b){var s,r,q
if(a==null)return-1
s=a.length
for(r=0;r<s;r+=2){q=a[r]
if(q==null?b==null:q===b)return r}return-1}}
A.fX.prototype={
gl(a){return this.a.a},
gJ(a){return this.a.a===0},
gV(a){return this.a.a!==0},
gD(a){var s=this.a
return new A.fY(s,s.f8(),this.$ti.i("fY<1>"))},
q(a,b){return this.a.U(b)}}
A.fY.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s=this,r=s.b,q=s.c,p=s.a
if(r!==p.e)throw A.k(A.au(p))
else if(q>=r.length){s.d=null
return!1}else{s.d=r[q]
s.c=q+1
return!0}},
$ia2:1}
A.h1.prototype={
h(a,b){if(!this.y.$1(b))return null
return this.hY(b)},
j(a,b,c){var s=this.$ti
this.i_(s.c.a(b),s.y[1].a(c))},
U(a){if(!this.y.$1(a))return!1
return this.hX(a)},
S(a,b){if(!this.y.$1(b))return null
return this.hZ(b)},
bQ(a){return this.x.$1(this.$ti.c.a(a))&1073741823},
bz(a,b){var s,r,q,p
if(a==null)return-1
s=a.length
for(r=this.$ti.c,q=this.w,p=0;p<s;++p)if(q.$2(r.a(a[p].a),r.a(b)))return p
return-1}}
A.yA.prototype={
$1(a){return this.a.b(a)},
$S:25}
A.dH.prototype={
fu(){return new A.dH(A.t(this).i("dH<1>"))},
gD(a){return new A.cL(this,this.dY(),A.t(this).i("cL<1>"))},
gl(a){return this.a},
gJ(a){return this.a===0},
gV(a){return this.a!==0},
q(a,b){var s,r
if(typeof b=="string"&&b!=="__proto__"){s=this.b
return s==null?!1:s[b]!=null}else{r=this.dZ(b)
return r}},
dZ(a){var s=this.d
if(s==null)return!1
return this.aF(s[this.bs(a)],a)>=0},
t(a,b){var s,r,q=this
A.t(q).c.a(b)
if(typeof b=="string"&&b!=="__proto__"){s=q.b
return q.c2(s==null?q.b=A.Ce():s,b)}else if(typeof b=="number"&&(b&1073741823)===b){r=q.c
return q.c2(r==null?q.c=A.Ce():r,b)}else return q.dR(b)},
dR(a){var s,r,q,p=this
A.t(p).c.a(a)
s=p.d
if(s==null)s=p.d=A.Ce()
r=p.bs(a)
q=s[r]
if(q==null)s[r]=[a]
else{if(p.aF(q,a)>=0)return!1
q.push(a)}++p.a
p.e=null
return!0},
S(a,b){var s=this
if(typeof b=="string"&&b!=="__proto__")return s.bb(s.b,b)
else if(typeof b=="number"&&(b&1073741823)===b)return s.bb(s.c,b)
else return s.c6(b)},
c6(a){var s,r,q,p=this,o=p.d
if(o==null)return!1
s=p.bs(a)
r=o[s]
q=p.aF(r,a)
if(q<0)return!1;--p.a
p.e=null
r.splice(q,1)
if(0===r.length)delete o[s]
return!0},
a6(a){var s=this
if(s.a>0){s.b=s.c=s.d=s.e=null
s.a=0}},
dY(){var s,r,q,p,o,n,m,l,k,j,i=this,h=i.e
if(h!=null)return h
h=A.ba(i.a,null,!1,t.z)
s=i.b
r=0
if(s!=null){q=Object.getOwnPropertyNames(s)
p=q.length
for(o=0;o<p;++o){h[r]=q[o];++r}}n=i.c
if(n!=null){q=Object.getOwnPropertyNames(n)
p=q.length
for(o=0;o<p;++o){h[r]=+q[o];++r}}m=i.d
if(m!=null){q=Object.getOwnPropertyNames(m)
p=q.length
for(o=0;o<p;++o){l=m[q[o]]
k=l.length
for(j=0;j<k;++j){h[r]=l[j];++r}}}return i.e=h},
c2(a,b){A.t(this).c.a(b)
if(a[b]!=null)return!1
a[b]=0;++this.a
this.e=null
return!0},
bb(a,b){if(a!=null&&a[b]!=null){delete a[b];--this.a
this.e=null
return!0}else return!1},
bs(a){return J.b3(a)&1073741823},
aF(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.i(a[r],b))return r
return-1}}
A.cL.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s=this,r=s.b,q=s.c,p=s.a
if(r!==p.e)throw A.k(A.au(p))
else if(q>=r.length){s.d=null
return!1}else{s.d=r[q]
s.c=q+1
return!0}},
$ia2:1}
A.bX.prototype={
fu(){return new A.bX(A.t(this).i("bX<1>"))},
gD(a){var s=this,r=new A.dJ(s,s.r,A.t(s).i("dJ<1>"))
r.c=s.e
return r},
gl(a){return this.a},
gJ(a){return this.a===0},
gV(a){return this.a!==0},
q(a,b){var s,r
if(typeof b=="string"&&b!=="__proto__"){s=this.b
if(s==null)return!1
return t.nF.a(s[b])!=null}else if(typeof b=="number"&&(b&1073741823)===b){r=this.c
if(r==null)return!1
return t.nF.a(r[b])!=null}else return this.dZ(b)},
dZ(a){var s=this.d
if(s==null)return!1
return this.aF(s[this.bs(a)],a)>=0},
gC(a){var s=this.e
if(s==null)throw A.k(A.bk("No elements"))
return A.t(this).c.a(s.a)},
t(a,b){var s,r,q=this
A.t(q).c.a(b)
if(typeof b=="string"&&b!=="__proto__"){s=q.b
return q.c2(s==null?q.b=A.Cg():s,b)}else if(typeof b=="number"&&(b&1073741823)===b){r=q.c
return q.c2(r==null?q.c=A.Cg():r,b)}else return q.dR(b)},
dR(a){var s,r,q,p=this
A.t(p).c.a(a)
s=p.d
if(s==null)s=p.d=A.Cg()
r=p.bs(a)
q=s[r]
if(q==null)s[r]=[p.dX(a)]
else{if(p.aF(q,a)>=0)return!1
q.push(p.dX(a))}return!0},
S(a,b){var s=this
if(typeof b=="string"&&b!=="__proto__")return s.bb(s.b,b)
else if(typeof b=="number"&&(b&1073741823)===b)return s.bb(s.c,b)
else return s.c6(b)},
c6(a){var s,r,q,p,o=this,n=o.d
if(n==null)return!1
s=o.bs(a)
r=n[s]
q=o.aF(r,a)
if(q<0)return!1
p=r.splice(q,1)[0]
if(0===r.length)delete n[s]
o.fa(p)
return!0},
a6(a){var s=this
if(s.a>0){s.b=s.c=s.d=s.e=s.f=null
s.a=0
s.dW()}},
c2(a,b){A.t(this).c.a(b)
if(t.nF.a(a[b])!=null)return!1
a[b]=this.dX(b)
return!0},
bb(a,b){var s
if(a==null)return!1
s=t.nF.a(a[b])
if(s==null)return!1
this.fa(s)
delete a[b]
return!0},
dW(){this.r=this.r+1&1073741823},
dX(a){var s,r=this,q=new A.jF(A.t(r).c.a(a))
if(r.e==null)r.e=r.f=q
else{s=r.f
s.toString
q.c=s
r.f=s.b=q}++r.a
r.dW()
return q},
fa(a){var s=this,r=a.c,q=a.b
if(r==null)s.e=q
else r.b=q
if(q==null)s.f=r
else q.c=r;--s.a
s.dW()},
bs(a){return J.b3(a)&1073741823},
aF(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.i(a[r].a,b))return r
return-1},
$iDm:1}
A.jF.prototype={}
A.dJ.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s=this,r=s.c,q=s.a
if(s.b!==q.r)throw A.k(A.au(q))
else if(r==null){s.d=null
return!1}else{s.d=s.$ti.i("1?").a(r.a)
s.c=r.b
return!0}},
$ia2:1}
A.mM.prototype={
$2(a,b){this.a.j(0,this.b.a(a),this.c.a(b))},
$S:70}
A.I.prototype={
gD(a){return new A.R(a,this.gl(a),A.aJ(a).i("R<I.E>"))},
a0(a,b){return this.h(a,b)},
gJ(a){return this.gl(a)===0},
gV(a){return!this.gJ(a)},
gC(a){if(this.gl(a)===0)throw A.k(A.af())
return this.h(a,0)},
q(a,b){var s,r=this.gl(a)
for(s=0;s<r;++s){if(J.i(this.h(a,s),b))return!0
if(r!==this.gl(a))throw A.k(A.au(a))}return!1},
B(a,b){var s
if(this.gl(a)===0)return""
s=A.ne("",a,b)
return s.charCodeAt(0)==0?s:s},
aV(a,b,c){var s=A.aJ(a)
return new A.Z(a,s.F(c).i("1(I.E)").a(b),s.i("@<I.E>").F(c).i("Z<1,2>"))},
aU(a,b,c,d){var s,r,q
d.a(b)
A.aJ(a).F(d).i("1(1,I.E)").a(c)
s=this.gl(a)
for(r=b,q=0;q<s;++q){r=c.$2(r,this.h(a,q))
if(s!==this.gl(a))throw A.k(A.au(a))}return r},
aw(a,b){return A.ap(a,b,null,A.aJ(a).i("I.E"))},
aQ(a,b){return A.ap(a,0,A.aL(b,"count",t.S),A.aJ(a).i("I.E"))},
aY(a,b){var s,r,q,p,o=this
if(o.gJ(a)){s=A.aJ(a).i("I.E")
return b?J.mE(0,s):J.mD(0,s)}r=o.h(a,0)
q=A.ba(o.gl(a),r,b,A.aJ(a).i("I.E"))
for(p=1;p<o.gl(a);++p)B.b.j(q,p,o.h(a,p))
return q},
t(a,b){var s
A.aJ(a).i("I.E").a(b)
s=this.gl(a)
this.sl(a,s+1)
this.j(a,s,b)},
cg(a,b){return new A.cj(a,A.aJ(a).i("@<I.E>").F(b).i("cj<1,2>"))},
aL(a,b){var s,r=A.aJ(a)
r.i("d(I.E,I.E)?").a(b)
s=b==null?A.JM():b
A.iM(a,0,this.gl(a)-1,s,r.i("I.E"))},
jS(a,b,c,d){var s,r,q=A.aJ(a)
q.i("I.E?").a(d)
s=d==null?q.i("I.E").a(d):d
A.cx(b,c,this.gl(a))
for(r=b;r<c;++r)this.j(a,r,s)},
br(a,b,c,d,e){var s,r,q,p,o
A.aJ(a).i("o<I.E>").a(d)
A.cx(b,c,this.gl(a))
s=c-b
if(s===0)return
A.aE(e,"skipCount")
if(t.j.b(d)){r=e
q=d}else{p=J.eT(d,e)
q=p.aY(p,!1)
r=0}p=J.ad(q)
if(r+s>p.gl(q))throw A.k(A.Df())
if(r<b)for(o=s-1;o>=0;--o)this.j(a,b+o,p.h(q,r+o))
else for(o=0;o<s;++o)this.j(a,b+o,p.h(q,r+o))},
n(a){return A.BY(a,"[","]")},
$iM:1,
$io:1,
$iE:1}
A.Y.prototype={
K(a,b,c){var s=A.t(this)
return A.Do(this,s.i("Y.K"),s.i("Y.V"),b,c)},
af(a,b){var s,r,q,p=A.t(this)
p.i("~(Y.K,Y.V)").a(b)
for(s=this.ga2(),s=s.gD(s),p=p.i("Y.V");s.m();){r=s.gp()
q=this.h(0,r)
b.$2(r,q==null?p.a(q):q)}},
gae(){return this.ga2().aV(0,new A.mN(this),A.t(this).i("T<Y.K,Y.V>"))},
kb(a,b,c,d){var s,r,q,p,o,n=A.t(this)
n.F(c).F(d).i("T<1,2>(Y.K,Y.V)").a(b)
s=A.u(c,d)
for(r=this.ga2(),r=r.gD(r),n=n.i("Y.V");r.m();){q=r.gp()
p=this.h(0,q)
o=b.$2(q,p==null?n.a(p):p)
s.j(0,o.a,o.b)}return s},
hr(a,b){var s,r,q,p,o,n=this,m=A.t(n)
m.i("v(Y.K,Y.V)").a(b)
s=A.c([],m.i("N<Y.K>"))
for(r=n.ga2(),r=r.gD(r),m=m.i("Y.V");r.m();){q=r.gp()
p=n.h(0,q)
if(b.$2(q,p==null?m.a(p):p))B.b.t(s,q)}for(m=s.length,o=0;o<s.length;s.length===m||(0,A.p)(s),++o)n.S(0,s[o])},
U(a){return this.ga2().q(0,a)},
gl(a){var s=this.ga2()
return s.gl(s)},
gJ(a){var s=this.ga2()
return s.gJ(s)},
gV(a){var s=this.ga2()
return s.gV(s)},
n(a){return A.mO(this)},
$iB:1}
A.mN.prototype={
$1(a){var s=this.a,r=A.t(s)
r.i("Y.K").a(a)
s=s.h(0,a)
if(s==null)s=r.i("Y.V").a(s)
return new A.T(a,s,r.i("T<Y.K,Y.V>"))},
$S(){return A.t(this.a).i("T<Y.K,Y.V>(Y.K)")}}
A.mP.prototype={
$2(a,b){var s,r=this.a
if(!r.a)this.b.a+=", "
r.a=!1
r=this.b
s=A.b(a)
r.a=(r.a+=s)+": "
s=A.b(b)
r.a+=s},
$S:63}
A.jQ.prototype={}
A.fi.prototype={
K(a,b,c){return this.a.K(0,b,c)},
h(a,b){return this.a.h(0,b)},
af(a,b){this.a.af(0,A.t(this).i("~(1,2)").a(b))},
gJ(a){var s=this.a
return s.gJ(s)},
gV(a){var s=this.a
return s.gV(s)},
gl(a){var s=this.a
return s.gl(s)},
ga2(){return this.a.ga2()},
n(a){return this.a.n(0)},
gae(){return this.a.gae()},
$iB:1}
A.dA.prototype={
K(a,b,c){return new A.dA(this.a.K(0,b,c),b.i("@<0>").F(c).i("dA<1,2>"))}}
A.cz.prototype={
gJ(a){return this.gl(this)===0},
gV(a){return this.gl(this)!==0},
v(a,b){var s
for(s=J.a1(A.t(this).i("o<1>").a(b));s.m();)this.t(0,s.gp())},
aV(a,b,c){var s=A.t(this)
return new A.di(this,s.F(c).i("1(2)").a(b),s.i("@<1>").F(c).i("di<1,2>"))},
n(a){return A.BY(this,"{","}")},
B(a,b){var s,r,q=this.gD(this)
if(!q.m())return""
s=J.bn(q.gp())
if(!q.m())return s
if(b.length===0){r=s
do r+=A.b(q.gp())
while(q.m())}else{r=s
do r=r+b+A.b(q.gp())
while(q.m())}return r.charCodeAt(0)==0?r:r},
aQ(a,b){return A.iY(this,b,A.t(this).c)},
aw(a,b){return A.DE(this,b,A.t(this).c)},
gC(a){var s=this.gD(this)
if(!s.m())throw A.k(A.af())
return s.gp()},
a0(a,b){var s,r
A.aE(b,"index")
s=this.gD(this)
for(r=b;s.m();){if(r===0)return s.gp();--r}throw A.k(A.mz(b,b-r,this,"index"))},
$iM:1,
$io:1,
$ief:1}
A.hf.prototype={
jM(a){var s,r,q=this.fu()
for(s=this.gD(this);s.m();){r=s.gp()
if(!a.q(0,r))q.t(0,r)}return q}}
A.hr.prototype={}
A.jC.prototype={
h(a,b){var s,r=this.b
if(r==null)return this.c.h(0,b)
else if(typeof b!="string")return null
else{s=r[b]
return typeof s=="undefined"?this.iZ(b):s}},
gl(a){return this.b==null?this.c.a:this.c4().length},
gJ(a){return this.gl(0)===0},
gV(a){return this.gl(0)>0},
ga2(){if(this.b==null){var s=this.c
return new A.b9(s,A.t(s).i("b9<1>"))}return new A.jD(this)},
U(a){if(this.b==null)return this.c.U(a)
if(typeof a!="string")return!1
return Object.prototype.hasOwnProperty.call(this.a,a)},
S(a,b){if(this.b!=null&&!this.U(b))return null
return this.jh().S(0,b)},
af(a,b){var s,r,q,p,o=this
t.lc.a(b)
if(o.b==null)return o.c.af(0,b)
s=o.c4()
for(r=0;r<s.length;++r){q=s[r]
p=o.b[q]
if(typeof p=="undefined"){p=A.zZ(o.a[q])
o.b[q]=p}b.$2(q,p)
if(s!==o.c)throw A.k(A.au(o))}},
c4(){var s=t.g.a(this.c)
if(s==null)s=this.c=A.c(Object.keys(this.a),t.s)
return s},
jh(){var s,r,q,p,o,n=this
if(n.b==null)return n.c
s=A.u(t.N,t.z)
r=n.c4()
for(q=0;p=r.length,q<p;++q){o=r[q]
s.j(0,o,n.h(0,o))}if(p===0)B.b.t(r,"")
else B.b.a6(r)
n.a=n.b=null
return n.c=s},
iZ(a){var s
if(!Object.prototype.hasOwnProperty.call(this.a,a))return null
s=A.zZ(this.a[a])
return this.b[a]=s}}
A.jD.prototype={
gl(a){return this.a.gl(0)},
a0(a,b){var s=this.a
if(s.b==null)s=s.ga2().a0(0,b)
else{s=s.c4()
if(!(b>=0&&b<s.length))return A.e(s,b)
s=s[b]}return s},
gD(a){var s=this.a
if(s.b==null){s=s.ga2()
s=s.gD(s)}else{s=s.c4()
s=new J.bp(s,s.length,A.F(s).i("bp<1>"))}return s},
q(a,b){return this.a.U(b)}}
A.zL.prototype={
$0(){var s,r
try{s=new TextDecoder("utf-8",{fatal:true})
return s}catch(r){}return null},
$S:62}
A.zK.prototype={
$0(){var s,r
try{s=new TextDecoder("utf-8",{fatal:false})
return s}catch(r){}return null},
$S:62}
A.hK.prototype={
gbk(){return"us-ascii"},
df(a){return B.aU.b1(a)},
ck(a){var s
t.I.a(a)
s=B.aT.b1(a)
return s}}
A.zG.prototype={
b1(a){var s,r,q,p=a.length,o=A.cx(0,null,p),n=new Uint8Array(o)
for(s=~this.a,r=0;r<o;++r){if(!(r<p))return A.e(a,r)
q=a.charCodeAt(r)
if((q&s)!==0)throw A.k(A.hJ(a,"string","Contains invalid characters."))
if(!(r<o))return A.e(n,r)
n[r]=q}return n}}
A.kp.prototype={}
A.zF.prototype={
b1(a){var s,r,q,p,o
t.I.a(a)
s=a.length
r=A.cx(0,null,s)
for(q=~this.b,p=0;p<r;++p){if(!(p<s))return A.e(a,p)
o=a[p]
if((o&q)!==0){if(!this.a)throw A.k(A.aD("Invalid value in input: "+o,null,null))
return this.iC(a,0,r)}}return A.fD(a,0,r)},
iC(a,b,c){var s,r,q,p,o
t.I.a(a)
for(s=~this.b,r=a.length,q=b,p="";q<c;++q){if(!(q<r))return A.e(a,q)
o=a[q]
p+=A.ak((o&s)!==0?65533:o)}return p.charCodeAt(0)==0?p:p}}
A.ko.prototype={}
A.hO.prototype={
kf(a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",a1="Invalid base64 encoding length ",a2=a3.length
a5=A.cx(a4,a5,a2)
s=$.Fo()
for(r=s.length,q=a4,p=q,o=null,n=-1,m=-1,l=0;q<a5;q=k){k=q+1
if(!(q<a2))return A.e(a3,q)
j=a3.charCodeAt(q)
if(j===37){i=k+2
if(i<=a5){if(!(k<a2))return A.e(a3,k)
h=A.Bi(a3.charCodeAt(k))
g=k+1
if(!(g<a2))return A.e(a3,g)
f=A.Bi(a3.charCodeAt(g))
e=h*16+f-(f&256)
if(e===37)e=-1
k=i}else e=-1}else e=j
if(0<=e&&e<=127){if(!(e>=0&&e<r))return A.e(s,e)
d=s[e]
if(d>=0){if(!(d<64))return A.e(a0,d)
e=a0.charCodeAt(d)
if(e===j)continue
j=e}else{if(d===-1){if(n<0){g=o==null?null:o.a.length
if(g==null)g=0
n=g+(q-p)
m=q}++l
if(j===61)continue}j=e}if(d!==-2){if(o==null){o=new A.aw("")
g=o}else g=o
g.a+=B.a.u(a3,p,q)
c=A.ak(j)
g.a+=c
p=k
continue}}throw A.k(A.aD("Invalid base64 data",a3,q))}if(o!=null){a2=B.a.u(a3,p,a5)
a2=o.a+=a2
r=a2.length
if(n>=0)A.D2(a3,m,a5,n,l,r)
else{b=B.e.an(r-1,4)+1
if(b===1)throw A.k(A.aD(a1,a3,a5))
while(b<4){a2+="="
o.a=a2;++b}}a2=o.a
return B.a.bn(a3,a4,a5,a2.charCodeAt(0)==0?a2:a2)}a=a5-a4
if(n>=0)A.D2(a3,m,a5,n,l,a)
else{b=B.e.an(a,4)
if(b===1)throw A.k(A.aD(a1,a3,a5))
if(b>1)a3=B.a.bn(a3,a5,a5,b===2?"==":"=")}return a3}}
A.lD.prototype={}
A.lJ.prototype={}
A.jc.prototype={
t(a,b){var s,r,q,p,o,n=this
t.fm.a(b)
s=n.b
r=n.c
q=J.ad(b)
if(q.gl(b)>s.length-r){s=n.b
p=q.gl(b)+s.length-1
p|=B.e.cc(p,1)
p|=p>>>2
p|=p>>>4
p|=p>>>8
o=new Uint8Array((((p|p>>>16)>>>0)+1)*2)
s=n.b
B.O.cN(o,0,s.length,s)
n.b=o}s=n.b
r=n.c
B.O.cN(s,r,r+q.gl(b),b)
n.c=n.c+q.gl(b)},
d9(){this.a.$1(B.O.b_(this.b,0,this.c))}}
A.ck.prototype={}
A.hY.prototype={}
A.cS.prototype={}
A.fe.prototype={
n(a){var s=A.i4(this.a)
return(this.b!=null?"Converting object to an encodable object failed:":"Converting object did not return an encodable object:")+" "+s}}
A.ii.prototype={
n(a){return"Cyclic error in JSON stringify"}}
A.ih.prototype={
bg(a,b){var s=A.Jk(a,this.gjK().a)
return s},
bh(a,b){var s=A.HT(a,this.gjO().b,null)
return s},
gjO(){return B.be},
gjK(){return B.bd}}
A.mI.prototype={}
A.mH.prototype={}
A.yq.prototype={
hx(a){var s,r,q,p,o,n,m=a.length
for(s=this.c,r=0,q=0;q<m;++q){p=a.charCodeAt(q)
if(p>92){if(p>=55296){o=p&64512
if(o===55296){n=q+1
n=!(n<m&&(a.charCodeAt(n)&64512)===56320)}else n=!1
if(!n)if(o===56320){o=q-1
o=!(o>=0&&(a.charCodeAt(o)&64512)===55296)}else o=!1
else o=!0
if(o){if(q>r)s.a+=B.a.u(a,r,q)
r=q+1
o=A.ak(92)
s.a+=o
o=A.ak(117)
s.a+=o
o=A.ak(100)
s.a+=o
o=p>>>8&15
o=A.ak(o<10?48+o:87+o)
s.a+=o
o=p>>>4&15
o=A.ak(o<10?48+o:87+o)
s.a+=o
o=p&15
o=A.ak(o<10?48+o:87+o)
s.a+=o}}continue}if(p<32){if(q>r)s.a+=B.a.u(a,r,q)
r=q+1
o=A.ak(92)
s.a+=o
switch(p){case 8:o=A.ak(98)
s.a+=o
break
case 9:o=A.ak(116)
s.a+=o
break
case 10:o=A.ak(110)
s.a+=o
break
case 12:o=A.ak(102)
s.a+=o
break
case 13:o=A.ak(114)
s.a+=o
break
default:o=A.ak(117)
s.a+=o
o=A.ak(48)
s.a=(s.a+=o)+o
o=p>>>4&15
o=A.ak(o<10?48+o:87+o)
s.a+=o
o=p&15
o=A.ak(o<10?48+o:87+o)
s.a+=o
break}}else if(p===34||p===92){if(q>r)s.a+=B.a.u(a,r,q)
r=q+1
o=A.ak(92)
s.a+=o
o=A.ak(p)
s.a+=o}}if(r===0)s.a+=a
else if(r<m)s.a+=B.a.u(a,r,m)},
dU(a){var s,r,q,p
for(s=this.a,r=s.length,q=0;q<r;++q){p=s[q]
if(a==null?p==null:a===p)throw A.k(new A.ii(a,null))}B.b.t(s,a)},
dG(a){var s,r,q,p,o=this
if(o.hw(a))return
o.dU(a)
try{s=o.b.$1(a)
if(!o.hw(s)){q=A.Dk(a,null,o.gfA())
throw A.k(q)}q=o.a
if(0>=q.length)return A.e(q,-1)
q.pop()}catch(p){r=A.ae(p)
q=A.Dk(a,r,o.gfA())
throw A.k(q)}},
hw(a){var s,r,q=this
if(typeof a=="number"){if(!isFinite(a))return!1
q.c.a+=B.f.n(a)
return!0}else if(a===!0){q.c.a+="true"
return!0}else if(a===!1){q.c.a+="false"
return!0}else if(a==null){q.c.a+="null"
return!0}else if(typeof a=="string"){s=q.c
s.a+='"'
q.hx(a)
s.a+='"'
return!0}else if(t.j.b(a)){q.dU(a)
q.kN(a)
s=q.a
if(0>=s.length)return A.e(s,-1)
s.pop()
return!0}else if(t.f.b(a)){q.dU(a)
r=q.kO(a)
s=q.a
if(0>=s.length)return A.e(s,-1)
s.pop()
return r}else return!1},
kN(a){var s,r,q=this.c
q.a+="["
s=J.ad(a)
if(s.gV(a)){this.dG(s.h(a,0))
for(r=1;r<s.gl(a);++r){q.a+=","
this.dG(s.h(a,r))}}q.a+="]"},
kO(a){var s,r,q,p,o,n,m=this,l={}
if(a.gJ(a)){m.c.a+="{}"
return!0}s=a.gl(a)*2
r=A.ba(s,null,!1,t.X)
q=l.a=0
l.b=!0
a.af(0,new A.yr(l,r))
if(!l.b)return!1
p=m.c
p.a+="{"
for(o='"';q<s;q+=2,o=',"'){p.a+=o
m.hx(A.n(r[q]))
p.a+='":'
n=q+1
if(!(n<s))return A.e(r,n)
m.dG(r[n])}p.a+="}"
return!0}}
A.yr.prototype={
$2(a,b){var s,r
if(typeof a!="string")this.a.b=!1
s=this.b
r=this.a
B.b.j(s,r.a++,a)
B.b.j(s,r.a++,b)},
$S:63}
A.yp.prototype={
gfA(){var s=this.c.a
return s.charCodeAt(0)==0?s:s}}
A.ik.prototype={
gbk(){return"iso-8859-1"},
df(a){return B.bg.b1(a)},
ck(a){var s
t.I.a(a)
s=B.bf.b1(a)
return s}}
A.mK.prototype={}
A.mJ.prototype={}
A.j6.prototype={
gbk(){return"utf-8"},
ck(a){t.I.a(a)
return B.df.b1(a)},
df(a){return B.b4.b1(a)}}
A.nr.prototype={
b1(a){var s,r,q,p=a.length,o=A.cx(0,null,p)
if(o===0)return new Uint8Array(0)
s=new Uint8Array(o*3)
r=new A.zM(s)
if(r.iJ(a,0,o)!==o){q=o-1
if(!(q>=0&&q<p))return A.e(a,q)
r.ef()}return B.O.b_(s,0,r.b)}}
A.zM.prototype={
ef(){var s,r=this,q=r.c,p=r.b,o=r.b=p+1
q.$flags&2&&A.aC(q)
s=q.length
if(!(p<s))return A.e(q,p)
q[p]=239
p=r.b=o+1
if(!(o<s))return A.e(q,o)
q[o]=191
r.b=p+1
if(!(p<s))return A.e(q,p)
q[p]=189},
jo(a,b){var s,r,q,p,o,n=this
if((b&64512)===56320){s=65536+((a&1023)<<10)|b&1023
r=n.c
q=n.b
p=n.b=q+1
r.$flags&2&&A.aC(r)
o=r.length
if(!(q<o))return A.e(r,q)
r[q]=s>>>18|240
q=n.b=p+1
if(!(p<o))return A.e(r,p)
r[p]=s>>>12&63|128
p=n.b=q+1
if(!(q<o))return A.e(r,q)
r[q]=s>>>6&63|128
n.b=p+1
if(!(p<o))return A.e(r,p)
r[p]=s&63|128
return!0}else{n.ef()
return!1}},
iJ(a,b,c){var s,r,q,p,o,n,m,l,k=this
if(b!==c){s=c-1
if(!(s>=0&&s<a.length))return A.e(a,s)
s=(a.charCodeAt(s)&64512)===55296}else s=!1
if(s)--c
for(s=k.c,r=s.$flags|0,q=s.length,p=a.length,o=b;o<c;++o){if(!(o<p))return A.e(a,o)
n=a.charCodeAt(o)
if(n<=127){m=k.b
if(m>=q)break
k.b=m+1
r&2&&A.aC(s)
s[m]=n}else{m=n&64512
if(m===55296){if(k.b+4>q)break
m=o+1
if(!(m<p))return A.e(a,m)
if(k.jo(n,a.charCodeAt(m)))o=m}else if(m===56320){if(k.b+3>q)break
k.ef()}else if(n<=2047){m=k.b
l=m+1
if(l>=q)break
k.b=l
r&2&&A.aC(s)
if(!(m<q))return A.e(s,m)
s[m]=n>>>6|192
k.b=l+1
s[l]=n&63|128}else{m=k.b
if(m+2>=q)break
l=k.b=m+1
r&2&&A.aC(s)
if(!(m<q))return A.e(s,m)
s[m]=n>>>12|224
m=k.b=l+1
if(!(l<q))return A.e(s,l)
s[l]=n>>>6&63|128
k.b=m+1
if(!(m<q))return A.e(s,m)
s[m]=n&63|128}}}return o}}
A.nq.prototype={
b1(a){return new A.zJ(this.a).iB(t.I.a(a),0,null,!0)}}
A.zJ.prototype={
iB(a,b,c,d){var s,r,q,p,o,n,m,l=this
t.I.a(a)
s=A.cx(b,c,J.as(a))
if(b===s)return""
if(a instanceof Uint8Array){r=a
q=r
p=0}else{q=A.Is(a,b,s)
s-=b
p=b
b=0}if(s-b>=15){o=l.a
n=A.Ir(o,q,b,s)
if(n!=null){if(!o)return n
if(n.indexOf("\ufffd")<0)return n}}n=l.e1(q,b,s,!0)
o=l.b
if((o&1)!==0){m=A.It(o)
l.b=0
throw A.k(A.aD(m,a,p+l.c))}return n},
e1(a,b,c,d){var s,r,q=this
if(c-b>1000){s=B.e.ai(b+c,2)
r=q.e1(a,b,s,!1)
if((q.b&1)!==0)return r
return r+q.e1(a,s,c,d)}return q.jJ(a,b,c,d)},
jJ(a,b,a0,a1){var s,r,q,p,o,n,m,l,k=this,j="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFFFFFFFFFFFFFFFFGGGGGGGGGGGGGGGGHHHHHHHHHHHHHHHHHHHHHHHHHHHIHHHJEEBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKCCCCCCCCCCCCDCLONNNMEEEEEEEEEEE",i=" \x000:XECCCCCN:lDb \x000:XECCCCCNvlDb \x000:XECCCCCN:lDb AAAAA\x00\x00\x00\x00\x00AAAAA00000AAAAA:::::AAAAAGG000AAAAA00KKKAAAAAG::::AAAAA:IIIIAAAAA000\x800AAAAA\x00\x00\x00\x00 AAAAA",h=65533,g=k.b,f=k.c,e=new A.aw(""),d=b+1,c=a.length
if(!(b>=0&&b<c))return A.e(a,b)
s=a[b]
A:for(r=k.a;;){for(;;d=o){if(!(s>=0&&s<256))return A.e(j,s)
q=j.charCodeAt(s)&31
f=g<=32?s&61694>>>q:(s&63|f<<6)>>>0
p=g+q
if(!(p>=0&&p<144))return A.e(i,p)
g=i.charCodeAt(p)
if(g===0){p=A.ak(f)
e.a+=p
if(d===a0)break A
break}else if((g&1)!==0){if(r)switch(g){case 69:case 67:p=A.ak(h)
e.a+=p
break
case 65:p=A.ak(h)
e.a+=p;--d
break
default:p=A.ak(h)
e.a=(e.a+=p)+p
break}else{k.b=g
k.c=d-1
return""}g=0}if(d===a0)break A
o=d+1
if(!(d>=0&&d<c))return A.e(a,d)
s=a[d]}o=d+1
if(!(d>=0&&d<c))return A.e(a,d)
s=a[d]
if(s<128){for(;;){if(!(o<a0)){n=a0
break}m=o+1
if(!(o>=0&&o<c))return A.e(a,o)
s=a[o]
if(s>=128){n=m-1
o=m
break}o=m}if(n-d<20)for(l=d;l<n;++l){if(!(l<c))return A.e(a,l)
p=A.ak(a[l])
e.a+=p}else{p=A.fD(a,d,n)
e.a+=p}if(n===a0)break A
d=o}else d=o}if(a1&&g>32)if(r){c=A.ak(h)
e.a+=c}else{k.b=77
k.c=a0
return""}k.b=g
k.c=f
c=e.a
return c.charCodeAt(0)==0?c:c}}
A.hZ.prototype={
$0(){var s=this
return A.W(A.aj("("+s.a+", "+s.b+", "+s.c+", "+s.d+", "+s.e+", "+s.f+", "+s.r+", "+s.w+")",null))},
$S:76}
A.aX.prototype={
N(a,b){if(b==null)return!1
return b instanceof A.aX&&this.a===b.a&&this.b===b.b&&this.c===b.c},
gL(a){return A.cu(this.a,this.b,B.n,B.n)},
a5(a,b){var s
t.cs.a(b)
s=B.e.a5(this.a,b.a)
if(s!==0)return s
return B.e.a5(this.b,b.b)},
n(a){var s=this,r=A.G7(A.bF(s)),q=A.i_(A.cv(s)),p=A.i_(A.fs(s)),o=A.i_(A.C3(s)),n=A.i_(A.C4(s)),m=A.i_(A.Gw(s)),l=A.Da(A.Gv(s)),k=s.b,j=k===0?"":A.Da(k)
k=r+"-"+q
if(s.c)return k+"-"+p+" "+o+":"+n+":"+m+"."+l+j+"Z"
else return k+"-"+p+" "+o+":"+n+":"+m+"."+l+j},
$iat:1}
A.c_.prototype={
N(a,b){if(b==null)return!1
return b instanceof A.c_&&this.a===b.a},
gL(a){return B.e.gL(this.a)},
a5(a,b){return B.e.a5(this.a,t.jS.a(b).a)},
n(a){var s,r,q,p,o,n=this.a,m=B.e.ai(n,36e8),l=n%36e8
if(n<0){m=0-m
n=0-l
s="-"}else{n=l
s=""}r=B.e.ai(n,6e7)
n%=6e7
q=r<10?"0":""
p=B.e.ai(n,1e6)
o=p<10?"0":""
return s+m+":"+q+r+":"+o+p+"."+B.a.bm(B.e.n(n%1e6),6,"0")},
$iat:1}
A.va.prototype={
n(a){return this.b0()}}
A.am.prototype={
gbZ(){return A.Gu(this)}}
A.hL.prototype={
n(a){var s=this.a
if(s!=null)return"Assertion failed: "+A.i4(s)
return"Assertion failed"}}
A.cF.prototype={}
A.bJ.prototype={
ge3(){return"Invalid argument"+(!this.a?"(s)":"")},
ge2(){return""},
n(a){var s=this,r=s.c,q=r==null?"":" ("+r+")",p=s.d,o=p==null?"":": "+A.b(p),n=s.ge3()+q+o
if(!s.a)return n
return n+s.ge2()+": "+A.i4(s.geC())},
geC(){return this.b}}
A.ee.prototype={
geC(){return A.az(this.b)},
ge3(){return"RangeError"},
ge2(){var s,r=this.e,q=this.f
if(r==null)s=q!=null?": Not less than or equal to "+A.b(q):""
else if(q==null)s=": Not greater than or equal to "+A.b(r)
else if(q>r)s=": Not in inclusive range "+A.b(r)+".."+A.b(q)
else s=q<r?": Valid value range is empty":": Only valid value is "+A.b(r)
return s}}
A.i9.prototype={
geC(){return A.J(this.b)},
ge3(){return"RangeError"},
ge2(){if(A.J(this.b)<0)return": index must not be negative"
var s=this.f
if(s===0)return": no indices are valid"
return": index should be less than "+s},
gl(a){return this.f}}
A.fG.prototype={
n(a){return"Unsupported operation: "+this.a}}
A.j0.prototype={
n(a){return"UnimplementedError: "+this.a}}
A.cC.prototype={
n(a){return"Bad state: "+this.a}}
A.hX.prototype={
n(a){var s=this.a
if(s==null)return"Concurrent modification during iteration."
return"Concurrent modification during iteration: "+A.i4(s)+"."}}
A.iy.prototype={
n(a){return"Out of Memory"},
gbZ(){return null},
$iam:1}
A.fB.prototype={
n(a){return"Stack Overflow"},
gbZ(){return null},
$iam:1}
A.jt.prototype={
n(a){return"Exception: "+this.a},
$iaN:1}
A.bg.prototype={
n(a){var s,r,q,p,o,n,m,l,k,j,i,h=this.a,g=""!==h?"FormatException: "+h:"FormatException",f=this.c,e=this.b
if(typeof e=="string"){if(f!=null)s=f<0||f>e.length
else s=!1
if(s)f=null
if(f==null){if(e.length>78)e=B.a.u(e,0,75)+"..."
return g+"\n"+e}for(r=e.length,q=1,p=0,o=!1,n=0;n<f;++n){if(!(n<r))return A.e(e,n)
m=e.charCodeAt(n)
if(m===10){if(p!==n||!o)++q
p=n+1
o=!1}else if(m===13){++q
p=n+1
o=!0}}g=q>1?g+(" (at line "+q+", character "+(f-p+1)+")\n"):g+(" (at character "+(f+1)+")\n")
for(n=f;n<r;++n){if(!(n>=0))return A.e(e,n)
m=e.charCodeAt(n)
if(m===10||m===13){r=n
break}}l=""
if(r-p>78){k="..."
if(f-p<75){j=p+75
i=p}else{if(r-f<75){i=r-75
j=r
k=""}else{i=f-36
j=f+36}l="..."}}else{j=r
i=p
k=""}return g+l+B.a.u(e,i,j)+k+"\n"+B.a.aZ(" ",f-i+l.length)+"^\n"}else return f!=null?g+(" (at offset "+A.b(f)+")"):g},
$iaN:1,
geE(){return this.a},
gcP(){return this.b},
gac(){return this.c}}
A.o.prototype={
cg(a,b){return A.lQ(this,A.t(this).i("o.E"),b)},
aV(a,b,c){var s=A.t(this)
return A.fj(this,s.F(c).i("1(o.E)").a(b),s.i("o.E"),c)},
q(a,b){var s
for(s=this.gD(this);s.m();)if(J.i(s.gp(),b))return!0
return!1},
aU(a,b,c,d){var s,r
d.a(b)
A.t(this).F(d).i("1(1,o.E)").a(c)
for(s=this.gD(this),r=b;s.m();)r=c.$2(r,s.gp())
return r},
B(a,b){var s,r,q=this.gD(this)
if(!q.m())return""
s=J.bn(q.gp())
if(!q.m())return s
if(b.length===0){r=s
do r+=J.bn(q.gp())
while(q.m())}else{r=s
do r=r+b+J.bn(q.gp())
while(q.m())}return r.charCodeAt(0)==0?r:r},
aY(a,b){var s=A.t(this).i("o.E")
if(b)s=A.S(this,s)
else{s=A.S(this,s)
s.$flags=1
s=s}return s},
b7(a){return this.aY(0,!0)},
gl(a){var s,r=this.gD(this)
for(s=0;r.m();)++s
return s},
gJ(a){return!this.gD(this).m()},
gV(a){return!this.gJ(this)},
aQ(a,b){return A.iY(this,b,A.t(this).i("o.E"))},
aw(a,b){return A.DE(this,b,A.t(this).i("o.E"))},
gC(a){var s=this.gD(this)
if(!s.m())throw A.k(A.af())
return s.gp()},
a0(a,b){var s,r
A.aE(b,"index")
s=this.gD(this)
for(r=b;s.m();){if(r===0)return s.gp();--r}throw A.k(A.mz(b,b-r,this,"index"))},
n(a){return A.Gg(this,"(",")")}}
A.T.prototype={
n(a){return"MapEntry("+A.b(this.a)+": "+A.b(this.b)+")"}}
A.an.prototype={
gL(a){return A.D.prototype.gL.call(this,0)},
n(a){return"null"}}
A.D.prototype={$iD:1,
N(a,b){return this===b},
gL(a){return A.ec(this)},
n(a){return"Instance of '"+A.iD(this)+"'"},
ga8(a){return A.bI(this)},
toString(){return this.n(this)}}
A.jN.prototype={
n(a){return""},
$ibj:1}
A.nb.prototype={
gjN(){var s,r=this.b
if(r==null)r=$.C5.$0()
s=r-this.a
if($.CO()===1000)return s
return B.e.ai(s,1000)}}
A.aw.prototype={
gl(a){return this.a.length},
n(a){var s=this.a
return s.charCodeAt(0)==0?s:s},
$iGI:1}
A.np.prototype={
$2(a,b){throw A.k(A.aD("Illegal IPv6 address, "+a,this.a,b))},
$S:83}
A.hs.prototype={
gfO(){var s,r,q,p,o=this,n=o.w
if(n===$){s=o.a
r=s.length!==0?s+":":""
q=o.c
p=q==null
if(!p||s==="file"){s=r+"//"
r=o.b
if(r.length!==0)s=s+r+"@"
if(!p)s+=q
r=o.d
if(r!=null)s=s+":"+A.b(r)}else s=r
s+=o.e
r=o.f
if(r!=null)s=s+"?"+r
r=o.r
if(r!=null)s=s+"#"+r
n=o.w=s.charCodeAt(0)==0?s:s}return n},
gkt(){var s,r,q,p=this,o=p.x
if(o===$){s=p.e
r=s.length
if(r!==0){if(0>=r)return A.e(s,0)
r=s.charCodeAt(0)===47}else r=!1
if(r)s=B.a.O(s,1)
q=s.length===0?B.N:A.Dn(new A.Z(A.c(s.split("/"),t.s),t.ha.a(A.EN()),t.iZ),t.N)
p.x!==$&&A.F4()
o=p.x=q}return o},
gL(a){var s,r=this,q=r.y
if(q===$){s=B.a.gL(r.gfO())
r.y!==$&&A.F4()
r.y=s
q=s}return q},
geS(){return this.b},
gby(){var s=this.c
if(s==null)return""
if(B.a.E(s,"[")&&!B.a.a_(s,"v",1))return B.a.u(s,1,s.length-1)
return s},
gb5(){var s=this.d
return s==null?A.Ea(this.a):s},
gcC(){var s=this.f
return s==null?"":s},
gdk(){var s=this.r
return s==null?"":s},
k5(a){var s=this.a
if(a.length!==s.length)return!1
return A.IE(a,s,0)>=0},
hs(a){var s,r,q,p,o,n,m,l,k=this,j=k.a
if(a!=null){a=A.Cl(a,0,a.length)
s=a!==j}else{a=j
s=!1}r=a==="file"
q=k.b
p=k.d
if(s)p=A.zI(p,a)
o=k.c
if(!(o!=null))o=q.length!==0||p!=null||r?"":null
n=k.e
if(!r)m=o!=null&&n.length!==0
else m=!0
if(m&&!B.a.E(n,"/"))n="/"+n
l=n
return A.ht(a,q,o,p,l,k.f,k.r)},
fs(a,b){var s,r,q,p,o,n,m,l,k
for(s=0,r=0;B.a.a_(b,"../",r);){r+=3;++s}q=B.a.cv(a,"/")
p=a.length
for(;;){if(!(q>0&&s>0))break
o=B.a.du(a,"/",q-1)
if(o<0)break
n=q-o
m=n!==2
l=!1
if(!m||n===3){k=o+1
if(!(k<p))return A.e(a,k)
if(a.charCodeAt(k)===46)if(m){m=o+2
if(!(m<p))return A.e(a,m)
m=a.charCodeAt(m)===46}else m=!0
else m=l}else m=l
if(m)break;--s
q=o}return B.a.bn(a,q+1,null,B.a.O(b,r-3*s))},
b6(a){return this.cH(A.j4(a))},
cH(a){var s,r,q,p,o,n,m,l,k,j,i,h=this
if(a.gaq().length!==0)return a
else{s=h.a
if(a.gey()){r=a.hs(s)
return r}else{q=h.b
p=h.c
o=h.d
n=h.e
if(a.ghc())m=a.gdl()?a.gcC():h.f
else{l=A.Iq(h,n)
if(l>0){k=B.a.u(n,0,l)
n=a.gex()?k+A.dM(a.gaI()):k+A.dM(h.fs(B.a.O(n,k.length),a.gaI()))}else if(a.gex())n=A.dM(a.gaI())
else if(n.length===0)if(p==null)n=s.length===0?a.gaI():A.dM(a.gaI())
else n=A.dM("/"+a.gaI())
else{j=h.fs(n,a.gaI())
r=s.length===0
if(!r||p!=null||B.a.E(n,"/"))n=A.dM(j)
else n=A.Cn(j,!r||p!=null)}m=a.gdl()?a.gcC():null}}}i=a.gez()?a.gdk():null
return A.ht(s,q,p,o,n,m,i)},
gey(){return this.c!=null},
gdl(){return this.f!=null},
gez(){return this.r!=null},
ghc(){return this.e.length===0},
gex(){return B.a.E(this.e,"/")},
eQ(){var s,r=this,q=r.a
if(q!==""&&q!=="file")throw A.k(A.al("Cannot extract a file path from a "+q+" URI"))
q=r.f
if((q==null?"":q)!=="")throw A.k(A.al(u.y))
q=r.r
if((q==null?"":q)!=="")throw A.k(A.al(u.l))
if(r.c!=null&&r.gby()!=="")A.W(A.al(u.j))
s=r.gkt()
A.Il(s,!1)
q=A.ne(B.a.E(r.e,"/")?"/":"",s,"/")
q=q.charCodeAt(0)==0?q:q
return q},
n(a){return this.gfO()},
N(a,b){var s,r,q,p=this
if(b==null)return!1
if(p===b)return!0
s=!1
if(t.jJ.b(b))if(p.a===b.gaq())if(p.c!=null===b.gey())if(p.b===b.geS())if(p.gby()===b.gby())if(p.gb5()===b.gb5())if(p.e===b.gaI()){r=p.f
q=r==null
if(!q===b.gdl()){if(q)r=""
if(r===b.gcC()){r=p.r
q=r==null
if(!q===b.gez()){s=q?"":r
s=s===b.gdk()}}}}return s},
$ij2:1,
gaq(){return this.a},
gaI(){return this.e}}
A.nn.prototype={
ghv(){var s,r,q,p,o=this,n=null,m=o.c
if(m==null){m=o.b
if(0>=m.length)return A.e(m,0)
s=o.a
m=m[0]+1
r=B.a.b3(s,"?",m)
q=s.length
if(r>=0){p=A.hu(s,r+1,q,256,!1,!1)
q=r}else p=n
m=o.c=new A.jg("data","",n,n,A.hu(s,m,q,128,!1,!1),p,n)}return m},
n(a){var s,r=this.b
if(0>=r.length)return A.e(r,0)
s=this.a
return r[0]===-1?"data:"+s:s}}
A.bG.prototype={
gey(){return this.c>0},
geA(){return this.c>0&&this.d+1<this.e},
gdl(){return this.f<this.r},
gez(){return this.r<this.a.length},
gex(){return B.a.a_(this.a,"/",this.e)},
ghc(){return this.e===this.f},
gaq(){var s=this.w
return s==null?this.w=this.iz():s},
iz(){var s,r=this,q=r.b
if(q<=0)return""
s=q===4
if(s&&B.a.E(r.a,"http"))return"http"
if(q===5&&B.a.E(r.a,"https"))return"https"
if(s&&B.a.E(r.a,"file"))return"file"
if(q===7&&B.a.E(r.a,"package"))return"package"
return B.a.u(r.a,0,q)},
geS(){var s=this.c,r=this.b+3
return s>r?B.a.u(this.a,r,s-1):""},
gby(){var s=this.c
return s>0?B.a.u(this.a,s,this.d):""},
gb5(){var s,r=this
if(r.geA())return A.hA(B.a.u(r.a,r.d+1,r.e))
s=r.b
if(s===4&&B.a.E(r.a,"http"))return 80
if(s===5&&B.a.E(r.a,"https"))return 443
return 0},
gaI(){return B.a.u(this.a,this.e,this.f)},
gcC(){var s=this.f,r=this.r
return s<r?B.a.u(this.a,s+1,r):""},
gdk(){var s=this.r,r=this.a
return s<r.length?B.a.O(r,s+1):""},
fp(a){var s=this.d+1
return s+a.length===this.e&&B.a.a_(this.a,a,s)},
kB(){var s=this,r=s.r,q=s.a
if(r>=q.length)return s
return new A.bG(B.a.u(q,0,r),s.b,s.c,s.d,s.e,s.f,r,s.w)},
hs(a){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=null
if(a!=null){a=A.Cl(a,0,a.length)
s=!(h.b===a.length&&B.a.E(h.a,a))}else{a=h.gaq()
s=!1}r=a==="file"
q=h.c
p=q>0?B.a.u(h.a,h.b+3,q):""
o=h.geA()?h.gb5():g
if(s)o=A.zI(o,a)
q=h.c
if(q>0)n=B.a.u(h.a,q,h.d)
else n=p.length!==0||o!=null||r?"":g
q=h.a
m=h.f
l=B.a.u(q,h.e,m)
if(!r)k=n!=null&&l.length!==0
else k=!0
if(k&&!B.a.E(l,"/"))l="/"+l
k=h.r
j=m<k?B.a.u(q,m+1,k):g
m=h.r
i=m<q.length?B.a.O(q,m+1):g
return A.ht(a,p,n,o,l,j,i)},
b6(a){return this.cH(A.j4(a))},
cH(a){if(a instanceof A.bG)return this.j6(this,a)
return this.fR().cH(a)},
j6(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=b.b
if(c>0)return b
s=b.c
if(s>0){r=a.b
if(r<=0)return b
q=r===4
if(q&&B.a.E(a.a,"file"))p=b.e!==b.f
else if(q&&B.a.E(a.a,"http"))p=!b.fp("80")
else p=!(r===5&&B.a.E(a.a,"https"))||!b.fp("443")
if(p){o=r+1
return new A.bG(B.a.u(a.a,0,o)+B.a.O(b.a,c+1),r,s+o,b.d+o,b.e+o,b.f+o,b.r+o,a.w)}else return this.fR().cH(b)}n=b.e
c=b.f
if(n===c){s=b.r
if(c<s){r=a.f
o=r-c
return new A.bG(B.a.u(a.a,0,r)+B.a.O(b.a,c),a.b,a.c,a.d,a.e,c+o,s+o,a.w)}c=b.a
if(s<c.length){r=a.r
return new A.bG(B.a.u(a.a,0,r)+B.a.O(c,s),a.b,a.c,a.d,a.e,a.f,s+(r-s),a.w)}return a.kB()}s=b.a
if(B.a.a_(s,"/",n)){m=a.e
l=A.E2(this)
k=l>0?l:m
o=k-n
return new A.bG(B.a.u(a.a,0,k)+B.a.O(s,n),a.b,a.c,a.d,m,c+o,b.r+o,a.w)}j=a.e
i=a.f
if(j===i&&a.c>0){while(B.a.a_(s,"../",n))n+=3
o=j-n+1
return new A.bG(B.a.u(a.a,0,j)+"/"+B.a.O(s,n),a.b,a.c,a.d,j,c+o,b.r+o,a.w)}h=a.a
l=A.E2(this)
if(l>=0)g=l
else for(g=j;B.a.a_(h,"../",g);)g+=3
f=0
for(;;){e=n+3
if(!(e<=c&&B.a.a_(s,"../",n)))break;++f
n=e}for(r=h.length,d="";i>g;){--i
if(!(i>=0&&i<r))return A.e(h,i)
if(h.charCodeAt(i)===47){if(f===0){d="/"
break}--f
d="/"}}if(i===g&&a.b<=0&&!B.a.a_(h,"/",j)){n-=f*3
d=""}o=i-n+d.length
return new A.bG(B.a.u(h,0,i)+d+B.a.O(s,n),a.b,a.c,a.d,j,c+o,b.r+o,a.w)},
eQ(){var s,r=this,q=r.b
if(q>=0){s=!(q===4&&B.a.E(r.a,"file"))
q=s}else q=!1
if(q)throw A.k(A.al("Cannot extract a file path from a "+r.gaq()+" URI"))
q=r.f
s=r.a
if(q<s.length){if(q<r.r)throw A.k(A.al(u.y))
throw A.k(A.al(u.l))}if(r.c<r.d)A.W(A.al(u.j))
q=B.a.u(s,r.e,q)
return q},
gL(a){var s=this.x
return s==null?this.x=B.a.gL(this.a):s},
N(a,b){if(b==null)return!1
if(this===b)return!0
return t.jJ.b(b)&&this.a===b.n(0)},
fR(){var s=this,r=null,q=s.gaq(),p=s.geS(),o=s.c>0?s.gby():r,n=s.geA()?s.gb5():r,m=s.a,l=s.f,k=B.a.u(m,s.e,l),j=s.r
l=l<j?s.gcC():r
return A.ht(q,p,o,n,k,l,j<m.length?s.gdk():r)},
n(a){return this.a},
$ij2:1}
A.jg.prototype={}
A.iw.prototype={
n(a){return"Promise was rejected with a value of `"+(this.a?"undefined":"null")+"`."},
$iaN:1}
A.Bo.prototype={
$1(a){var s,r,q,p
if(A.Ex(a))return a
s=this.a
if(s.U(a))return s.h(0,a)
if(t.f.b(a)){r={}
s.j(0,a,r)
for(s=a.ga2(),s=s.gD(s);s.m();){q=s.gp()
r[q]=this.$1(a.h(0,q))}return r}else if(t.e7.b(a)){p=[]
s.j(0,a,p)
B.b.v(p,J.BO(a,this,t.z))
return p}else return a},
$S:90}
A.Br.prototype={
$1(a){return this.a.aP(this.b.i("0/?").a(a))},
$S:26}
A.Bs.prototype={
$1(a){if(a==null)return this.a.bu(new A.iw(a===undefined))
return this.a.bu(a)},
$S:26}
A.X.prototype={
h(a,b){var s,r=this
if(!r.e6(b))return null
s=r.c.h(0,r.a.$1(r.$ti.i("X.K").a(b)))
return s==null?null:s.b},
j(a,b,c){var s=this,r=s.$ti
r.i("X.K").a(b)
r.i("X.V").a(c)
if(!s.e6(b))return
s.c.j(0,s.a.$1(b),new A.T(b,c,r.i("T<X.K,X.V>")))},
v(a,b){this.$ti.i("B<X.K,X.V>").a(b).af(0,new A.lM(this))},
K(a,b,c){return this.c.K(0,b,c)},
U(a){var s=this
if(!s.e6(a))return!1
return s.c.U(s.a.$1(s.$ti.i("X.K").a(a)))},
gae(){var s=this.c,r=A.t(s).i("aF<1,2>"),q=this.$ti.i("T<X.K,X.V>")
return A.fj(new A.aF(s,r),r.F(q).i("1(o.E)").a(new A.lN(this)),r.i("o.E"),q)},
af(a,b){this.c.af(0,new A.lO(this,this.$ti.i("~(X.K,X.V)").a(b)))},
gJ(a){return this.c.a===0},
gV(a){return this.c.a!==0},
ga2(){var s=this.c,r=A.t(s).i("dn<2>"),q=this.$ti.i("X.K")
return A.fj(new A.dn(s,r),r.F(q).i("1(o.E)").a(new A.lP(this)),r.i("o.E"),q)},
gl(a){return this.c.a},
n(a){return A.mO(this)},
e6(a){return this.$ti.i("X.K").b(a)},
$iB:1}
A.lM.prototype={
$2(a,b){var s=this.a,r=s.$ti
r.i("X.K").a(a)
r.i("X.V").a(b)
s.j(0,a,b)
return b},
$S(){return this.a.$ti.i("~(X.K,X.V)")}}
A.lN.prototype={
$1(a){var s=this.a.$ti,r=s.i("T<X.C,T<X.K,X.V>>").a(a).b
return new A.T(r.a,r.b,s.i("T<X.K,X.V>"))},
$S(){return this.a.$ti.i("T<X.K,X.V>(T<X.C,T<X.K,X.V>>)")}}
A.lO.prototype={
$2(a,b){var s=this.a.$ti
s.i("X.C").a(a)
s.i("T<X.K,X.V>").a(b)
return this.b.$2(b.a,b.b)},
$S(){return this.a.$ti.i("~(X.C,T<X.K,X.V>)")}}
A.lP.prototype={
$1(a){return this.a.$ti.i("T<X.K,X.V>").a(a).a},
$S(){return this.a.$ti.i("X.K(T<X.K,X.V>)")}}
A.iG.prototype={}
A.hP.prototype={
ca(a,b,c,d,e){var s=0,r=A.z(t.cD),q,p=this,o,n,m
var $async$ca=A.A(function(f,g){if(f===1)return A.w(g,r)
for(;;)switch(s){case 0:n=A.GC(a,b)
if(typeof d=="string")n.sjx(d)
else if(t.j.b(d)){o=t.I.a(J.bm(d,t.S))
n.f3()
n.y=A.CM(o)}else{o=A.aj('Invalid request body "'+A.b(d)+'".',null)
throw A.k(o)}m=A
s=3
return A.j(p.bq(n),$async$ca)
case 3:q=m.n5(g)
s=1
break
case 1:return A.x(q,r)}})
return A.y($async$ca,r)},
$iD7:1}
A.eU.prototype={
bx(){if(this.w)throw A.k(A.bk("Can't finalize a finalized Request."))
this.w=!0
return B.aV},
n(a){return this.a+" "+this.b.n(0)}}
A.lE.prototype={
$2(a,b){return A.n(a).toLowerCase()===A.n(b).toLowerCase()},
$S:95}
A.lF.prototype={
$1(a){return B.a.gL(A.n(a).toLowerCase())},
$S:58}
A.lG.prototype={
f_(a,b,c,d,e,f,g){var s=this.b
if(s<100)throw A.k(A.aj("Invalid status code "+s+".",null))
else{s=this.d
if(s!=null&&s<0)throw A.k(A.aj("Invalid content length "+A.b(s)+".",null))}}}
A.n4.prototype={
b0(){return"RequestCredentials."+this.b}}
A.hQ.prototype={
bq(a){return this.hM(a)},
hM(b6){var s=0,r=A.z(t.hL),q,p=2,o=[],n=[],m=this,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5
var $async$bq=A.A(function(b7,b8){if(b7===1){o.push(b8)
s=p}for(;;)switch(s){case 0:b2=v.G
b3=A.l(new b2.AbortController())
b4=m.c
B.b.t(b4,b3)
l=null
b6.hS()
a4=t.oU
a5=new A.d_(null,null,null,null,a4)
a6=a4.c.a(b6.y)
a5.fj().t(0,new A.dD(a6,a4.i("dD<1>")))
a5.f6()
s=3
return A.j(new A.dW(new A.ep(a5,a4.i("ep<1>"))).ht(),$async$bq)
case 3:k=b8
p=5
j=b6
i=null
h=!1
g=null
a4=b6.b
a7=a4.n(0)
a5=!J.cP(k)?k:null
a6=t.N
f=A.u(a6,t.K)
e=b6.y.length
d=null
if(e!=null){d=e
J.aM(f,"content-length",d)}for(a8=b6.r,a8=new A.aF(a8,A.t(a8).i("aF<1,2>")).gD(0);a8.m();){a9=a8.d
a9.toString
c=a9
J.aM(f,c.a,c.b)}f=A.Bn(f)
f.toString
A.l(f)
a8=A.l(b3.signal)
s=8
return A.j(A.d7(A.l(b2.fetch(a7,{method:b6.a,headers:f,body:a5,credentials:"same-origin",redirect:"follow",signal:a8})),t.m),$async$bq)
case 8:b=b8
a=A.a3(A.l(b.headers).get("content-length"))
a0=a!=null?A.ft(a,null):null
if(a0==null&&a!=null){f=A.FZ("Invalid content-length header ["+a+"].",a4)
throw A.k(f)}a1=A.u(a6,a6)
f=A.l(b.headers)
b2=new A.lH(a1)
if(typeof b2=="function")A.W(A.aj("Attempting to rewrap a JS function.",null))
b0=function(b9,c0){return function(c1,c2,c3){return b9(c0,c1,c2,c3,arguments.length)}}(A.IC,b2)
b0[$.k4()]=b2
f.forEach(b0)
f=l
f=f==null?null:J.FG(f)
f=A.Iy(a4,b,f)
a4=A.J(b.status)
b2=a1
a5=a0
A.j4(A.n(b.url))
a6=A.n(b.statusText)
f=new A.iU(A.KA(f),b6,a4,a6,a5,b2,!1,!0)
f.f_(a4,a5,b2,!1,!0,a6,b6)
q=f
n=[1]
s=6
break
n.push(7)
s=6
break
case 5:p=4
b5=o.pop()
a2=A.ae(b5)
a3=A.b2(b5)
f=l
if(f!=null)f.a=null
A.EA(a2,a3,b6.b)
n.push(7)
s=6
break
case 4:n=[2]
case 6:p=2
B.b.S(b4,b3)
s=n.pop()
break
case 7:case 1:return A.x(q,r)
case 2:return A.w(o.at(-1),r)}})
return A.y($async$bq,r)}}
A.lH.prototype={
$3(a,b,c){A.n(a)
this.a.j(0,A.n(b).toLowerCase(),a)},
$2(a,b){return this.$3(a,b,null)},
$S:97}
A.zY.prototype={
$1(a){return A.eH(this.a,this.b,t.o1.a(a),this.c)},
$S:105}
A.Ar.prototype={
$0(){var s=this.a,r=s.a,q=null
if(r!=null){q=r
s.a=null
q.jG()}},
$S:0}
A.As.prototype={
$0(){var s=0,r=A.z(t.H),q=1,p=[],o=this,n,m,l,k,j
var $async$$0=A.A(function(a,b){if(a===1){p.push(b)
s=q}for(;;)switch(s){case 0:k=o.b
if(k!=null)k.$0()
q=3
o.a.c=!0
s=6
return A.j(A.d7(A.l(o.c.cancel()),t.X),$async$$0)
case 6:q=1
s=5
break
case 3:q=2
j=p.pop()
n=A.ae(j)
m=A.b2(j)
if(!o.a.b)A.EA(n,m,o.d)
s=5
break
case 2:s=1
break
case 5:return A.x(null,r)
case 1:return A.w(p.at(-1),r)}})
return A.y($async$$0,r)},
$S:1}
A.dW.prototype={
ht(){var s=new A.V($.U,t.jz),r=new A.aG(s,t.iq),q=new A.jc(new A.lL(r),new Uint8Array(1024))
this.bA(t.nw.a(q.gjq(q)),!0,q.gjD(),r.gh7())
return s}}
A.lL.prototype={
$1(a){return this.a.aP(new Uint8Array(A.A3(t.I.a(a))))},
$S:86}
A.dd.prototype={
n(a){var s=this.b.n(0)
return"ClientException: "+this.a+", uri="+s},
$iaN:1}
A.iF.prototype={
gep(){var s,r,q=this
if(q.gbc()==null||!q.gbc().c.a.U("charset"))return q.x
s=q.gbc().c.a.h(0,"charset")
s.toString
r=A.Dc(s)
return r==null?A.W(A.aD('Unsupported encoding "'+s+'".',null,null)):r},
sjx(a){var s,r,q=this,p=t.I.a(q.gep().df(a))
q.f3()
q.y=A.CM(p)
s=q.gbc()
if(s==null){p=t.N
q.sbc(A.mQ("text","plain",A.f(["charset",q.gep().gbk()],p,p)))}else{p=q.gbc()
if(p!=null){r=p.a
if(r!=="text"){p=r+"/"+p.b
p=p==="application/xml"||p==="application/xml-external-parsed-entity"||p==="application/xml-dtd"||B.a.aG(p,"+xml")}else p=!0}else p=!1
if(p&&!s.c.a.U("charset")){p=t.N
q.sbc(s.jz(A.f(["charset",q.gep().gbk()],p,p)))}}},
gbc(){var s=this.r.h(0,"content-type")
if(s==null)return null
return A.Dp(s)},
sbc(a){this.r.j(0,"content-type",a.n(0))},
f3(){if(!this.w)return
throw A.k(A.bk("Can't modify a finalized Request."))}}
A.iH.prototype={}
A.fC.prototype={}
A.iU.prototype={}
A.eX.prototype={}
A.e9.prototype={
jz(a){var s,r
t.lG.a(a)
s=t.N
r=A.Gk(this.c,s,s)
r.v(0,a)
return A.mQ(this.a,this.b,r)},
n(a){var s=new A.aw(""),r=this.a
s.a=r
r+="/"
s.a=r
s.a=r+this.b
r=this.c
r.a.af(0,r.$ti.i("~(1,2)").a(new A.mT(s)))
r=s.a
return r.charCodeAt(0)==0?r:r}}
A.mR.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this.a,i=new A.nf(null,j),h=$.FD()
i.dJ(h)
s=$.FC()
i.cm(s)
r=i.geD().h(0,0)
r.toString
i.cm("/")
i.cm(s)
q=i.geD().h(0,0)
q.toString
i.dJ(h)
p=t.N
o=A.u(p,p)
for(;;){p=i.d=B.a.bC(";",j,i.c)
n=i.e=i.c
m=p!=null
p=m?i.e=i.c=p.gG():n
if(!m)break
p=i.d=h.bC(0,j,p)
i.e=i.c
if(p!=null)i.e=i.c=p.gG()
i.cm(s)
if(i.c!==i.e)i.d=null
p=i.d.h(0,0)
p.toString
i.cm("=")
n=i.d=s.bC(0,j,i.c)
l=i.e=i.c
m=n!=null
if(m){n=i.e=i.c=n.gG()
l=n}else n=l
if(m){if(n!==l)i.d=null
n=i.d.h(0,0)
n.toString
k=n}else k=A.K2(i)
n=i.d=h.bC(0,j,i.c)
i.e=i.c
if(n!=null)i.e=i.c=n.gG()
o.j(0,p,k)}i.jR()
return A.mQ(r,q,o)},
$S:113}
A.mT.prototype={
$2(a,b){var s,r,q
A.n(a)
A.n(b)
s=this.a
s.a+="; "+a+"="
r=$.FA()
r=r.b.test(b)
q=s.a
if(r){s.a=q+'"'
r=A.CK(b,$.Fv(),t.jt.a(t.po.a(new A.mS())),null)
s.a=(s.a+=r)+'"'}else s.a=q+b},
$S:139}
A.mS.prototype={
$1(a){return"\\"+A.b(a.h(0,0))},
$S:17}
A.B4.prototype={
$1(a){var s=a.h(0,1)
s.toString
return s},
$S:17}
A.f_.prototype={
el(){this.a$.e$.bx()
this.i6()},
kC(a,b,c){t.l.a(c)
A.l(v.G.console).error("Error while building "+A.bI(a.gR()).n(0)+":\n"+A.b(b)+"\n\n"+c.n(0))}}
A.jd.prototype={}
A.bB.prototype={
b2(){},
skq(a){this.a=t.n2.a(a)},
$ifv:1}
A.i1.prototype={
gaD(){var s=this.d
s===$&&A.cg()
return s},
e0(a){var s,r,q=this,p=B.c1.h(0,a)
if(p==null){s=q.a
if(s==null)s=null
else s=s.gaD() instanceof $.BK()
s=s===!0}else s=!1
if(s){s=q.a
s=s==null?null:s.gaD()
if(s==null)s=A.l(s)
p=A.a3(s.namespaceURI)}s=q.a
r=s==null?null:s.dA(new A.lY(a))
if(r!=null){q.d!==$&&A.hB()
q.d=r
s=A.iv(A.l(r.childNodes))
s=A.S(s,s.$ti.i("o.E"))
q.d$=s
return}s=q.iD(a,p)
q.d!==$&&A.hB()
q.d=s},
iD(a,b){if(b!=null&&b!=="http://www.w3.org/1999/xhtml")return A.l(A.l(v.G.document).createElementNS(b,a))
return A.l(A.l(v.G.document).createElement(a))},
kI(a,b,a0,a1,a2){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=this,c=t.lG
c.a(a0)
c.a(a1)
t.oq.a(a2)
c=t.N
s=A.c2(c)
r=0
for(;;){q=d.d
q===$&&A.cg()
if(!(r<A.J(A.l(q.attributes).length)))break
s.t(0,A.n(A.L(A.l(q.attributes).item(r)).name));++r}A.lC(q,"id",a)
A.lC(q,"class",b==null||b.length===0?null:b)
if(a0==null||a0.a===0)p=null
else{p=A.t(a0).i("aF<1,2>")
p=A.fj(new A.aF(a0,p),p.i("a(o.E)").a(new A.lZ()),p.i("o.E"),c).B(0,"; ")}A.lC(q,"style",p)
p=a1==null
if(!p&&a1.a!==0)for(o=new A.aF(a1,A.t(a1).i("aF<1,2>")).gD(0);o.m();){n=o.d
m=n.a
l=n.b
if(m==="value"){n=q instanceof $.Ft()
if(n){if(A.n(q.value)!==l)q.value=l
continue}n=q instanceof $.BL()
if(n){if(A.n(q.value)!==l)q.value=l
continue}}else if(m==="checked"){n=q instanceof $.BL()
if(n){k=A.n(q.type)
if("checkbox"===k||"radio"===k){j=l==="true"
if(A.ac(q.checked)!==j){q.checked=j
if(!j&&A.ac(q.hasAttribute("checked")))q.removeAttribute("checked")}continue}}}else if(m==="indeterminate"){n=q instanceof $.BL()
if(n)if(A.n(q.type)==="checkbox"){i=l==="true"
if(A.ac(q.indeterminate)!==i){q.indeterminate=i
if(!i&&A.ac(q.hasAttribute("indeterminate")))q.removeAttribute("indeterminate")}continue}}else{if(m==="open")n=l==="true"||l==="false"
else n=!1
if(n){h=l==="true"
n=q instanceof $.CT()
if(n){if(A.ac(q.open)!==h)if(h)q.open=!0
else q.close()
continue}n=q instanceof $.CS()
if(n){if(A.ac(q.open)!==h)q.open=h
continue}}}A.lC(q,m,l)}o=A.Gm(["id","class","style"],t.X)
p=p?null:new A.b9(a1,A.t(a1).i("b9<1>"))
if(p!=null)o.v(0,p)
g=s.jM(o)
if(g.q(0,"open")){s=q instanceof $.CT()
if(!s)s=q instanceof $.CS()
else s=!0}else s=!1
if(s)g.S(0,"open")
for(s=g.gD(g);s.m();)q.removeAttribute(s.gp())
if(a2!=null&&a2.a!==0){f=d.e
if(f==null)f=d.e=A.u(c,t.lL)
c=A.t(f).i("b9<1>")
e=A.C1(new A.b9(f,c),c.i("o.E"))
a2.af(0,new A.m_(d,e,f))
for(c=A.HV(e,e.r,A.t(e).c),s=c.$ti.c;c.m();){q=c.d
q=f.S(0,q==null?s.a(q):q)
if(q!=null){p=q.c
if(p!=null)p.bf()
q.c=null}}}else d.f5()},
b2(){this.f5()
this.hU()},
f5(){var s,r,q,p=this.e
if(p!=null){for(s=new A.bP(p,p.r,p.e,A.t(p).i("bP<2>"));s.m();){r=s.d
q=r.c
if(q!=null)q.bf()
r.c=null}this.e=null}},
ce(a,b){this.h1(a,b)},
S(a,b){this.eM(b)},
$iDz:1}
A.lY.prototype={
$1(a){var s=a instanceof $.BK()
return s&&A.n(a.tagName).toLowerCase()===this.a},
$S:18}
A.lZ.prototype={
$1(a){t.gc.a(a)
return a.a+": "+a.b},
$S:42}
A.m_.prototype={
$2(a,b){var s,r,q
A.n(a)
t.v.a(b)
this.b.S(0,a)
s=this.c
r=s.h(0,a)
if(r!=null)r.sjU(b)
else{q=this.a.d
q===$&&A.cg()
s.j(0,a,A.Gb(q,a,b))}},
$S:167}
A.i3.prototype={
gaD(){var s=this.d
s===$&&A.cg()
return s},
e0(a){var s=this,r=s.a,q=r==null?null:r.dA(new A.m0())
if(q!=null){s.d!==$&&A.hB()
s.d=q
if(A.a3(q.textContent)!==a)q.textContent=a
return}r=A.l(new v.G.Text(a))
s.d!==$&&A.hB()
s.d=r},
ce(a,b){throw A.k(A.al("Text nodes cannot have children attached to them."))},
S(a,b){throw A.k(A.al(u.x))},
dA(a){t.bD.a(a)
return null},
bx(){},
$iDB:1}
A.m0.prototype={
$1(a){var s=a instanceof $.Fu()
return s},
$S:18}
A.bN.prototype={
gcs(){var s,r
for(s=this.w$;s!=null;s=s.c){r=s instanceof A.bN?s.gcs():s.gaD()
if(r!=null||s===this.x$)return r}return null},
gdt(){var s,r
for(s=this.x$;s!=null;s=s.b){r=s instanceof A.bN?s.gdt():s.gaD()
if(r!=null||s===this.w$)return r}return null},
ce(a,b){var s=this.gcs()
this.h2(a,b,s==null?null:A.L(s.previousSibling))},
ke(a,b,c){var s,r,q,p,o=this.gcs()
if(o==null)return
s=A.L(o.previousSibling)
if((s==null?c==null:s===c)&&A.L(o.parentNode)===b)return
r=this.gdt()
q=c==null?A.L(A.l(b.childNodes).item(0)):A.L(c.nextSibling)
for(;r!=null;q=r,r=p){p=r!==o?A.L(r.previousSibling):null
A.l(b.insertBefore(r,q))}},
kA(a){var s,r,q,p,o=this,n=o.gcs()
if(n==null)return
s=o.gdt()
for(r=o.d,q=null;s!=null;q=s,s=p){p=s!==n?A.L(s.previousSibling):null
A.l(r.insertBefore(s,q))}o.e=!1},
S(a,b){this.eM(b)},
bx(){this.e=!0},
$iDA:1,
gaD(){return this.d}}
A.iI.prototype={
gaD(){return this.d},
ce(a,b){this.h1(a,b)},
S(a,b){this.eM(b)}}
A.cs.prototype={
gei(){var s=this
if(s instanceof A.bN&&s.e)return t.mV.a(s.a).gei()
return s.gaD()},
dI(a){var s,r=this
if(a instanceof A.bN){s=a.gdt()
if(s!=null)return s
else return r.dI(a.b)}if(a!=null)return a.gaD()
if(r instanceof A.bN&&r.e)return t.mV.a(r.a).dI(r.b)
return null},
h2(a,b,c){var s,r,q,p,o,n,m,l=this
a.skq(l)
s=l.gei()
l.iR(a,b)
p=l.dI(b)
r=p==null?c:p
o=a instanceof A.bN
if(o&&a.e){a.ke(l,s,r)
return}try{q=a.gaD()
n=A.L(q.previousSibling)
m=r
if(n==null?m==null:n===m){n=A.L(q.parentNode)
m=s
m=n==null?m==null:n===m
n=m}else n=!1
if(n)return
if(r==null)A.l(s.insertBefore(q,A.L(A.l(s.childNodes).item(0))))
else A.l(s.insertBefore(q,A.L(r.nextSibling)))
if(o)a.gcs()}finally{a.bx()}},
h1(a,b){return this.h2(a,b,null)},
eM(a){if(a instanceof A.bN&&a.e)a.kA(this)
else A.l(this.gei().removeChild(a.gaD()))
this.fU(a)
a.a=null},
iR(a,b){var s,r,q=this
if(a.b==b)s=(b==null?q.w$:b.c)===a
else s=!1
if(s)return
q.fU(a)
s=b==null
r=s?q.w$:b.c
a.b=b
a.c=r
if(s)q.w$=a
else b.c=a
if(r==null)q.x$=a
else r.b=a},
fU(a){var s=this,r=a.b,q=a.c
if(r!=null)r.c=q
else if(s.w$===a)s.w$=q
if(q!=null)q.b=r
else if(s.x$===a)s.x$=r
a.c=a.b=null}}
A.co.prototype={
dA(a){var s,r,q,p
t.bD.a(a)
s=this.d$
r=s.length
if(r!==0)for(q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
if(a.$1(p)){B.b.S(this.d$,p)
return p}}return null},
bx(){var s,r,q,p
for(s=this.d$,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
A.l(A.L(p.parentNode).removeChild(p))}B.b.a6(this.d$)}}
A.i5.prototype={
ib(a,b,c){var s=t.gX
this.c=A.DU(a,this.a,s.i("~(1)?").a(new A.m6(this)),!1,s.c)},
sjU(a){this.b=t.v.a(a)}}
A.m6.prototype={
$1(a){this.a.b.$1(a)},
$S:5}
A.jm.prototype={}
A.jn.prototype={}
A.jo.prototype={}
A.jp.prototype={}
A.jI.prototype={}
A.jJ.prototype={}
A.iE.prototype={
bK(a){var s,r,q,p,o=A.c([],t.i)
for(s=A.Jj(this.c,A.Ji(a)),r=s.$ti,s=new A.dL(s.a(),r.i("dL<1>")),q=t.mf,r=r.c;s.m();){p=s.b
if(p==null)p=r.a(p)
o.push(new A.hb(p,new A.bv(p,q)))}return new A.dm(o,null)}}
A.hb.prototype={
bv(){var s=($.b8+1)%16777215
$.b8=s
return new A.jH(null,!1,!1,s,this,B.J)}}
A.jH.prototype={
gR(){return t.pj.a(A.P.prototype.gR.call(this))},
b8(a){this.i1(t.pj.a(a))},
bM(){var s,r=this.CW.e$
r.toString
s=new A.jq(t.pj.a(A.P.prototype.gR.call(this)).b)
s.a=r
return s},
b9(a){}}
A.jq.prototype={
ce(a,b){throw A.k(A.al("Raw nodes cannot have children attached to them."))},
S(a,b){throw A.k(A.al(u.x))},
bx(){},
dA(a){t.bD.a(a)
return null},
gaD(){return this.d}}
A.ok.prototype={}
A.je.prototype={
n(a){return"Color("+this.a+")"}}
A.jS.prototype={}
A.o1.prototype={}
A.hm.prototype={
N(a,b){var s,r,q,p=this
if(b==null)return!1
s=!0
if(p!==b){r=p.b
if(r===0)q=b instanceof A.hm&&b.b===0
else q=!1
if(!q)s=b instanceof A.hm&&A.bI(p)===A.bI(b)&&p.a===b.a&&r===b.b}return s},
gL(a){var s=this.b
return s===0?0:A.cu(this.a,s,B.n,B.n)}}
A.v9.prototype={}
A.zc.prototype={}
A.iW.prototype={}
A.iX.prototype={}
A.jO.prototype={
gky(){var s=t.N,r=A.u(s,s)
s=A.IM(A.f(["",A.Dq(2)+"em"],s,s),"padding")
r.v(0,s)
r.j(0,"color","yellow")
s=A.Dq(1)
r.j(0,"font-size",s+"rem")
r.j(0,"background-color","red")
return r}}
A.A4.prototype={
$2(a,b){var s
A.n(a)
A.n(b)
s=a.length!==0?"-"+a:""
return new A.T(this.a+s,b,t.gc)},
$S:169}
A.jP.prototype={}
A.hI.prototype={}
A.j9.prototype={}
A.fy.prototype={
b0(){return"SchedulerPhase."+this.b}}
A.iK.prototype={
hJ(a){var s=t.M
A.BD(s.a(new A.n7(this,s.a(a))))},
el(){this.fl()},
fl(){var s,r=this.c$,q=A.S(r,t.M)
B.b.a6(r)
for(r=q.length,s=0;s<q.length;q.length===r||(0,A.p)(q),++s)q[s].$0()}}
A.n7.prototype={
$0(){var s=this.a,r=t.M.a(this.b)
s.b$=B.cY
r.$0()
s.b$=B.cZ
s.fl()
s.b$=B.aK
return null},
$S:0}
A.hR.prototype={
hK(a){var s=this
if(a.ax){s.e=!0
return}B.b.t(s.a,a)
a.ax=!0
if(!s.b){s.b=!0
a.r.hJ(s.gku())}},
dv(a){return this.k9(t.mY.a(a))},
k9(a){var s=0,r=A.z(t.H),q=1,p=[],o=[],n
var $async$dv=A.A(function(b,c){if(b===1){p.push(c)
s=q}for(;;)switch(s){case 0:q=2
n=a.$0()
s=n instanceof A.V?5:6
break
case 5:s=7
return A.j(n,$async$dv)
case 7:case 6:o.push(4)
s=3
break
case 2:o=[1]
case 3:q=1
s=o.pop()
break
case 4:return A.x(null,r)
case 1:return A.w(p.at(-1),r)}})
return A.y($async$dv,r)},
eK(a,b){return this.kw(a,t.M.a(b))},
kw(a,b){var s=0,r=A.z(t.H),q=this
var $async$eK=A.A(function(c,d){if(c===1)return A.w(d,r)
for(;;)switch(s){case 0:q.c=!0
a.cR(null,new A.cR(null,0))
a.aC()
t.M.a(new A.lI(q,b)).$0()
return A.x(null,r)}})
return A.y($async$eK,r)},
kv(){var s,r,q,p,o,n,m,l,k,j,i,h=this
try{n=h.a
B.b.aL(n,A.CA())
h.e=!1
s=n.length
r=0
for(;;){m=r
l=s
if(typeof m!=="number")return m.hI()
if(typeof l!=="number")return A.hz(l)
if(!(m<l))break
q=B.b.h(n,r)
try{q.cE()
q.toString}catch(k){p=A.ae(k)
n=A.b(p)
A.Kp("Error on rebuilding component: "+n)
throw k}m=r
if(typeof m!=="number")return m.cL()
r=m+1
m=s
l=n.length
if(typeof m!=="number")return m.hI()
if(!(m<l)){m=h.e
m.toString}else m=!0
if(m){B.b.aL(n,A.CA())
m=h.e=!1
j=n.length
s=j
for(;;){l=r
if(typeof l!=="number")return l.aK()
if(l>0){l=r
if(typeof l!=="number")return l.c_();--l
if(l>>>0!==l||l>=j)return A.e(n,l)
l=n[l].at}else l=m
if(!l)break
l=r
if(typeof l!=="number")return l.c_()
r=l-1}}}}finally{for(n=h.a,m=n.length,i=0;i<m;++i){o=n[i]
o.ax=!1}B.b.a6(n)
h.e=null
h.dv(h.d.gje())
h.b=!1}}}
A.lI.prototype={
$0(){this.a.c=!1
this.b.$0()},
$S:0}
A.eV.prototype={
cz(a,b){this.cR(a,b)},
aC(){this.cE()
this.dM()},
bY(a){return!0},
bR(){var s,r,q,p,o,n,m=this,l=null,k=null
try{k=m.h5()}catch(q){s=A.ae(q)
r=A.b2(q)
k=new A.dg("div",l,B.b6,l,l,A.c([new A.ek("Error on building component: "+A.b(s),l)],t.i),l)
m.r.kC(m,s,r)}finally{m.at=!1}p=m.cy
o=k
n=m.c
n.toString
m.cy=m.cJ(p,o,n)},
bp(a){var s
t.p9.a(a)
s=this.cy
if(s!=null)a.$1(s)}}
A.dg.prototype={
bv(){var s=A.i7(t.R),r=($.b8+1)%16777215
$.b8=r
return new A.i0(null,!1,!1,s,r,this,B.J)}}
A.i0.prototype={
gR(){return t.x.a(A.P.prototype.gR.call(this))},
ej(){var s=t.x.a(A.P.prototype.gR.call(this))
return s.w},
b8(a){this.i5(t.x.a(a))},
cO(a){var s=this,r=t.x
r.a(a)
r.a(A.P.prototype.gR.call(s))
return r.a(A.P.prototype.gR.call(s)).d!=a.d||r.a(A.P.prototype.gR.call(s)).e!=a.e||r.a(A.P.prototype.gR.call(s)).f!=a.f||r.a(A.P.prototype.gR.call(s)).r!=a.r},
bM(){var s,r,q=this.CW.e$
q.toString
s=t.x.a(A.P.prototype.gR.call(this))
r=new A.i1(A.c([],t.W),null,null)
r.a=q
r.e0(s.b)
this.b9(r)
return r},
b9(a){var s,r,q,p,o=this
t.bY.a(a)
o.cq=null
s=t.x
s.a(A.P.prototype.gR.call(o))
r=s.a(A.P.prototype.gR.call(o))
q=s.a(A.P.prototype.gR.call(o)).e
p=q==null?null:q.gky()
q=s.a(A.P.prototype.gR.call(o))
s=s.a(A.P.prototype.gR.call(o))
o.k_(a)
a.kI(null,r.d,p,q.f,s.r)}}
A.i2.prototype={
ed(){this.hV()
this.ry=null},
k_(a){return B.bE}}
A.ek.prototype={
bv(){var s=($.b8+1)%16777215
$.b8=s
return new A.j_(null,!1,!1,s,this,B.J)}}
A.j_.prototype={
gR(){return t.oI.a(A.P.prototype.gR.call(this))},
cO(a){var s=t.oI
s.a(a)
return s.a(A.P.prototype.gR.call(this)).b!==a.b},
bM(){var s,r,q=this.CW.e$
q.toString
s=t.oI.a(A.P.prototype.gR.call(this))
r=new A.i3()
r.a=q
r.e0(s.b)
return r},
b9(a){var s,r
t.e8.a(a)
s=t.oI.a(A.P.prototype.gR.call(this)).b
r=a.d
r===$&&A.cg()
if(A.a3(r.textContent)!==s)r.textContent=s}}
A.dm.prototype={
bv(){var s=A.i7(t.R),r=($.b8+1)%16777215
$.b8=r
return new A.jw(null,!1,!1,s,r,this,B.J)}}
A.jw.prototype={
ej(){var s=this.f
s.toString
return t.gF.a(s).b},
bM(){var s,r,q=this.CW.e$
q.toString
s=t.W
r=new A.bN(A.l(A.l(v.G.document).createDocumentFragment()),A.c([],s),null,null)
r.a=q
q=t.fh.b(q)?q.d$:A.c([],s)
r.d$=q
return r},
b9(a){t.mj.a(a)}}
A.hW.prototype={
eh(a){var s=0,r=A.z(t.H),q=this,p,o,n,m
var $async$eh=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:n=q.a$
m=n==null?null:n.w
if(m==null)m=new A.hR(A.c([],t.il),new A.jB(A.i7(t.R)))
n=A.l(v.G.document)
p=q.c
p===$&&A.cg()
p=A.L(n.querySelector(p))
p.toString
n=new A.iI(p,A.c([],t.W),null,null)
p=A.S(A.iv(A.l(p.childNodes)),t.m)
n.d$=p
o=A.I7(new A.hd(a,n,null))
o.r=q
o.w=m
q.a$=o
m.eK(o,q.gjH())
return A.x(null,r)}})
return A.y($async$eh,r)}}
A.hd.prototype={
bv(){var s=A.i7(t.R),r=($.b8+1)%16777215
$.b8=r
return new A.he(null,!1,!1,s,r,this,B.J)}}
A.he.prototype={
ej(){var s=this.f
s.toString
return A.c([t.cf.a(s).b],t.i)},
bM(){var s=this.f
s.toString
return t.cf.a(s).c},
b9(a){}}
A.ab.prototype={}
A.eu.prototype={
b0(){return"_ElementLifecycle."+this.b}}
A.P.prototype={
N(a,b){if(b==null)return!1
return this===b},
gL(a){return this.d},
gR(){var s=this.f
s.toString
return s},
cJ(a,b,c){var s,r,q,p=this
if(b==null){if(a!=null)p.h8(a)
return null}if(a!=null)if(a.f===b){s=a.c.N(0,c)
if(!s)p.hu(a,c)
p.w.toString
r=a}else{s=A.lU(a.gR(),b)
if(s){s=a.c.N(0,c)
if(!s)p.hu(a,c)
q=a.gR()
a.b8(b)
p.w.toString
a.cl(q)
r=a}else{p.h8(a)
r=p.hd(b,c)}}else r=p.hd(b,c)
return r},
kJ(a4,a5,a6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2=this,a3=null
t.jB.a(a4)
t.kT.a(a5)
s=new A.m2(t.an.a(a6))
r=new A.m3()
q=J.ad(a4)
if(q.gl(a4)<=1&&a5.length<=1){p=a2.cJ(s.$1(A.a_(a4,t.R)),A.a_(a5,t.aI),new A.cR(a3,0))
q=A.c([],t.il)
if(p!=null)q.push(p)
return q}o=a5.length-1
n=q.gl(a4)-1
m=q.gl(a4)
l=a5.length
k=m===l?a4:A.ba(l,a3,!0,t.c_)
m=J.b1(k)
j=a3
i=0
h=0
for(;;){if(!(h<=n&&i<=o))break
g=s.$1(q.h(a4,h))
if(!(i<a5.length))return A.e(a5,i)
f=a5[i]
if(g==null||!A.lU(g.gR(),f))break
l=a2.cJ(g,f,r.$2(i,j))
l.toString
m.j(k,i,l);++i;++h
j=l}for(;;){l=h<=n
if(!(l&&i<=o))break
g=s.$1(q.h(a4,n))
if(!(o>=0&&o<a5.length))return A.e(a5,o)
f=a5[o]
if(g==null||!A.lU(g.gR(),f))break;--n;--o}e=a3
if(i<=o&&l){l=t.er
d=A.u(l,t.aI)
for(c=i;c<=o;){if(!(c<a5.length))return A.e(a5,c)
f=a5[c]
b=f.a
if(b!=null)d.j(0,b,f);++c}if(d.a!==0){e=A.u(l,t.R)
for(a=h;a<=n;){g=s.$1(q.h(a4,a))
if(g!=null){b=g.gR().a
if(b!=null){f=d.h(0,b)
if(f!=null&&A.lU(g.gR(),f))e.j(0,b,g)}}++a}}}for(l=e==null,a0=!l;h<=n;){g=s.$1(q.h(a4,h))
if(g!=null){b=g.gR().a
if(b==null||!a0||!e.U(b)){g.a=null
g.c.a=null
a1=a2.w.d
if(g.x===B.V){g.dd()
g.cj()
g.bp(A.CB())}a1.a.t(0,g)}}++h}for(;i<=o;j=a0){if(!(i<a5.length))return A.e(a5,i)
f=a5[i]
b=f.a
if(b!=null)g=l?a3:e.h(0,b)
else g=a3
a0=a2.cJ(g,f,r.$2(i,j))
a0.toString
m.j(k,i,a0);++i}o=a5.length-1
n=q.gl(a4)-1
for(;;){if(!(h<=n&&i<=o))break
g=q.h(a4,h)
if(!(i<a5.length))return A.e(a5,i)
l=a2.cJ(g,a5[i],r.$2(i,j))
l.toString
m.j(k,i,l);++i;++h
j=l}return m.cg(k,t.R)},
cz(a,b){var s,r,q=this
q.a=a
s=t.fX
if(s.b(a))r=a
else r=a==null?null:a.CW
q.CW=r
q.c=b
if(s.b(q))b.a=q
q.x=B.V
s=a!=null
if(s){r=a.e
r.toString;++r}else r=1
q.e=r
if(s){s=a.w
s.toString
q.w=s
s=a.r
s.toString
q.r=s}q.gR()
q.ed()
q.jg()
q.ju()},
aC(){},
b8(a){if(this.bY(a))this.at=!0
this.f=a},
cl(a){if(this.at)this.cE()},
hu(a,b){new A.m4(b).$1(a)},
dF(a){this.c=a
if(t.fX.b(this))a.a=this},
hd(a,b){var s=a.bv()
s.cz(this,b)
s.aC()
return s},
h8(a){var s
a.a=null
a.c.a=null
s=this.w.d
if(a.x===B.V){a.dd()
a.cj()
a.bp(A.CB())}s.a.t(0,a)},
cj(){var s,r,q=this,p=q.Q
if(p!=null&&p.a!==0)for(s=A.t(p),p=new A.cL(p,p.dY(),s.i("cL<1>")),s=s.c;p.m();){r=p.d;(r==null?s.a(r):r).kT(q)}q.z=null
q.x=B.eF},
cI(){var s=this
s.gR()
s.Q=s.f=s.CW=null
s.x=B.eG},
ed(){var s=this.a
this.z=s==null?null:s.z},
jg(){var s=this.a
this.y=s==null?null:s.y},
ju(){var s=this.a
this.b=s==null?null:s.b},
kc(){var s=this
if(s.x!==B.V)return
if(s.at)return
s.at=!0
s.w.hK(s)},
cE(){var s=this
if(s.x!==B.V||!s.at)return
s.w.toString
s.bR()
s.de()},
de(){var s,r,q=this.Q
if(q!=null&&q.a!==0)for(s=A.t(q),q=new A.cL(q,q.dY(),s.i("cL<1>")),s=s.c;q.m();){r=q.d;(r==null?s.a(r):r).kU(this)}},
dd(){this.bp(new A.m1())},
$ib5:1}
A.m2.prototype={
$1(a){return a!=null&&this.a.q(0,a)?null:a},
$S:168}
A.m3.prototype={
$2(a,b){return new A.cR(b,a)},
$S:166}
A.m4.prototype={
$1(a){var s
a.dF(this.a)
if(!t.fX.b(a)){s={}
s.a=null
a.bp(new A.m5(s,this))}},
$S:14}
A.m5.prototype={
$1(a){this.a.a=a
this.b.$1(a)},
$S:14}
A.m1.prototype={
$1(a){a.dd()},
$S:14}
A.cR.prototype={
N(a,b){if(b==null)return!1
if(J.BN(b)!==A.bI(this))return!1
return b instanceof A.cR&&this.c===b.c&&J.i(this.b,b.b)},
gL(a){return A.cu(this.c,this.b,B.n,B.n)}}
A.jB.prototype={
fV(a){a.bp(new A.y2(this))
a.cI()},
jf(){var s,r,q=this.a,p=A.S(q,A.t(q).c)
B.b.aL(p,A.CA())
q.a6(0)
for(q=A.F(p).i("cy<1>"),s=new A.cy(p,q),s=new A.R(s,s.gl(0),q.i("R<Q.E>")),q=q.i("Q.E");s.m();){r=s.d
this.fV(r==null?q.a(r):r)}}}
A.y2.prototype={
$1(a){this.a.fV(a)},
$S:14}
A.e4.prototype={}
A.im.prototype={}
A.bv.prototype={
N(a,b){if(b==null)return!1
return J.BN(b)===A.bI(this)&&this.$ti.b(b)&&b.a===this.a},
gL(a){return A.Dr([A.bI(this),this.a])},
n(a){var s=this.$ti,r=s.c,q=this.a,p=A.bf(r)===B.da?"<'"+A.b(q)+"'>":"<"+A.b(q)+">"
if(A.bI(this)===A.bf(s))return"["+p+"]"
return"["+A.bf(r).n(0)+" "+p+"]"}}
A.ff.prototype={
cz(a,b){this.cR(a,b)},
aC(){this.cE()
this.dM()},
bY(a){return!1},
bR(){this.at=!1},
bp(a){t.p9.a(a)}}
A.fl.prototype={
cz(a,b){this.cR(a,b)},
aC(){this.cE()
this.dM()},
bY(a){return!0},
bR(){var s,r,q,p=this
p.at=!1
s=p.ej()
r=p.cy
if(r==null)r=A.c([],t.il)
q=p.db
p.cy=p.kJ(r,s,q)
q.a6(0)},
bp(a){var s,r,q,p
t.p9.a(a)
s=this.cy
if(s!=null)for(r=J.a1(s),q=this.db;r.m();){p=r.gp()
if(!q.q(0,p))a.$1(p)}}}
A.ea.prototype={
aC(){var s=this
if(s.e$==null)s.e$=s.bM()
s.i4()},
de(){var s,r=this
r.eX()
if(!r.r$)r.bJ()
if(r.f$){r.f$=!1
s=r.e$
s.toString
r.b9(s)}},
b8(a){if(this.cO(a))this.f$=!0
this.dP(a)},
cl(a){var s,r=this
r.dN(a)
if(r.f$){r.f$=!1
if(!r.r$)r.bJ()
s=r.e$
s.toString
r.b9(s)}},
dF(a){this.eY(a)
this.w.toString
this.bJ()},
cI(){var s=this.e$
if(s!=null)s.b2()
this.dO()}}
A.e7.prototype={
aC(){var s=this
if(s.e$==null)s.e$=s.bM()
s.i0()},
de(){var s,r=this
r.eX()
if(!r.r$)r.bJ()
if(r.f$){r.f$=!1
s=r.e$
s.toString
r.b9(s)}},
b8(a){if(this.cO(a))this.f$=!0
this.dP(a)},
cl(a){var s,r=this
r.dN(a)
if(r.f$){r.f$=!1
if(!r.r$)r.bJ()
s=r.e$
s.toString
r.b9(s)}},
dF(a){this.eY(a)
this.w.toString
this.bJ()},
cI(){var s=this.e$
if(s!=null)s.b2()
this.dO()}}
A.bu.prototype={
cO(a){return!0},
bJ(){var s,r,q,p=this,o=p.CW
if(o==null)s=null
else{o=o.e$
o.toString
s=o}if(s!=null){o=p.c.b
r=o==null?null:o.c.a
o=p.e$
o.toString
if(r==null)q=null
else{q=r.e$
q.toString}s.ce(o,q)}p.r$=!0},
dd(){var s=this.e$,r=s.a
if(r!=null)r.S(0,s)
this.r$=!1}}
A.cD.prototype={
bv(){var s=this.dc(),r=($.b8+1)%16777215
$.b8=r
r=new A.iR(s,r,this,B.J)
s.c=r
s.sfd(this)
return r}}
A.bb.prototype={
ct(){},
en(a){A.t(this).i("bb.T").a(a)},
ad(a){t.M.a(a).$0()
this.c.kc()},
b2(){},
sfd(a){this.a=A.t(this).i("bb.T?").a(a)}}
A.iR.prototype={
h5(){return this.ry.bK(this)},
aC(){var s=this
if(s.w.c)s.ry.toString
s.iM()
s.eV()},
iM(){try{this.ry.ct()}finally{}this.ry.toString},
bR(){var s=this
s.w.toString
if(s.x1){s.ry.toString
s.x1=!1}s.eW()},
bY(a){var s
t.mi.a(a)
s=this.ry
s.toString
A.t(s).i("bb.T").a(a)
return!0},
b8(a){t.mi.a(a)
this.dP(a)
this.ry.sfd(a)},
cl(a){t.mi.a(a)
try{this.ry.en(a)}finally{}this.dN(a)},
cj(){this.ry.toString
this.hW()},
cI(){var s=this
s.dO()
s.ry.b2()
s.ry=s.ry.c=null}}
A.ei.prototype={
bv(){var s=($.b8+1)%16777215
$.b8=s
return new A.iS(s,this,B.J)}}
A.iS.prototype={
gR(){return t.ft.a(A.P.prototype.gR.call(this))},
aC(){if(this.w.c)this.r.toString
this.eV()},
bY(a){t.ft.a(A.P.prototype.gR.call(this))
return!0},
h5(){return t.ft.a(A.P.prototype.gR.call(this)).bK(this)},
bR(){this.w.toString
this.eW()}}
A.lV.prototype={
jp(a){var s,r,q=t.o
A.EH("absolute",A.c([a,null,null,null,null,null,null,null,null,null,null,null,null,null,null],q))
s=this.a
s=s.av(a)>0&&!s.bj(a)
if(s)return a
s=A.EP()
r=A.c([s,a,null,null,null,null,null,null,null,null,null,null,null,null,null,null],q)
A.EH("join",r)
return this.k6(new A.fI(r,t.lS))},
k6(a){var s,r,q,p,o,n,m,l,k,j
t.bq.a(a)
for(s=a.$ti,r=s.i("v(o.E)").a(new A.lW()),q=a.gD(0),s=new A.cH(q,r,s.i("cH<o.E>")),r=this.a,p=!1,o=!1,n="";s.m();){m=q.gp()
if(r.bj(m)&&o){l=A.iz(m,r)
k=n.charCodeAt(0)==0?n:n
n=B.a.u(k,0,r.bT(k,!0))
l.b=n
if(r.cA(n))B.b.j(l.e,0,r.gbE())
n=l.n(0)}else if(r.av(m)>0){o=!r.bj(m)
n=m}else{j=m.length
if(j!==0){if(0>=j)return A.e(m,0)
j=r.em(m[0])}else j=!1
if(!j)if(p)n+=r.gbE()
n+=m}p=r.cA(m)}return n.charCodeAt(0)==0?n:n},
az(a,b){var s=A.iz(b,this.a),r=s.d,q=A.F(r),p=q.i("r<1>")
r=A.S(new A.r(r,q.i("v(1)").a(new A.lX()),p),p.i("o.E"))
s.sks(r)
r=s.b
if(r!=null)B.b.k0(s.d,0,r)
return s.d},
eG(a){var s
if(!this.iU(a))return a
s=A.iz(a,this.a)
s.eF()
return s.n(0)},
iU(a){var s,r,q,p,o,n,m,l=this.a,k=l.av(a)
if(k!==0){if(l===$.k5())for(s=a.length,r=0;r<k;++r){if(!(r<s))return A.e(a,r)
if(a.charCodeAt(r)===47)return!0}q=k
p=47}else{q=0
p=null}for(s=a.length,r=q,o=null;r<s;++r,o=p,p=n){if(!(r>=0))return A.e(a,r)
n=a.charCodeAt(r)
if(l.b4(n)){if(l===$.k5()&&n===47)return!0
if(p!=null&&l.b4(p))return!0
if(p===46)m=o==null||o===46||l.b4(o)
else m=!1
if(m)return!0}}if(p==null)return!0
if(l.b4(p))return!0
if(p===46)l=o==null||l.b4(o)||o===46
else l=!1
if(l)return!0
return!1},
kz(a){var s,r,q,p,o,n,m,l=this,k='Unable to find a path to "',j=l.a,i=j.av(a)
if(i<=0)return l.eG(a)
s=A.EP()
if(j.av(s)<=0&&j.av(a)>0)return l.eG(a)
if(j.av(a)<=0||j.bj(a))a=l.jp(a)
if(j.av(a)<=0&&j.av(s)>0)throw A.k(A.Ds(k+a+'" from "'+s+'".'))
r=A.iz(s,j)
r.eF()
q=A.iz(a,j)
q.eF()
i=r.d
p=i.length
if(p!==0){if(0>=p)return A.e(i,0)
i=i[0]==="."}else i=!1
if(i)return q.n(0)
i=r.b
p=q.b
if(i!=p)i=i==null||p==null||!j.eI(i,p)
else i=!1
if(i)return q.n(0)
for(;;){i=r.d
p=i.length
o=!1
if(p!==0){n=q.d
m=n.length
if(m!==0){if(0>=p)return A.e(i,0)
i=i[0]
if(0>=m)return A.e(n,0)
n=j.eI(i,n[0])
i=n}else i=o}else i=o
if(!i)break
B.b.dz(r.d,0)
B.b.dz(r.e,1)
B.b.dz(q.d,0)
B.b.dz(q.e,1)}i=r.d
p=i.length
if(p!==0){if(0>=p)return A.e(i,0)
i=i[0]===".."}else i=!1
if(i)throw A.k(A.Ds(k+a+'" from "'+s+'".'))
i=t.N
B.b.eB(q.d,0,A.ba(p,"..",!1,i))
B.b.j(q.e,0,"")
B.b.eB(q.e,1,A.ba(r.d.length,j.gbE(),!1,i))
j=q.d
i=j.length
if(i===0)return"."
if(i>1&&B.b.ga7(j)==="."){B.b.hp(q.d)
j=q.e
if(0>=j.length)return A.e(j,-1)
j.pop()
if(0>=j.length)return A.e(j,-1)
j.pop()
B.b.t(j,"")}q.b=""
q.hq()
return q.n(0)},
hn(a){var s,r,q=this,p=A.Ey(a)
if(p.gaq()==="file"&&q.a===$.hD())return p.n(0)
else if(p.gaq()!=="file"&&p.gaq()!==""&&q.a!==$.hD())return p.n(0)
s=q.eG(q.a.eH(A.Ey(p)))
r=q.kz(s)
return q.az(0,r).length>q.az(0,s).length?s:r}}
A.lW.prototype={
$1(a){return A.n(a)!==""},
$S:8}
A.lX.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.AD.prototype={
$1(a){A.a3(a)
return a==null?"null":'"'+a+'"'},
$S:158}
A.e0.prototype={
hH(a){var s,r=this.av(a)
if(r>0)return B.a.u(a,0,r)
if(this.bj(a)){if(0>=a.length)return A.e(a,0)
s=a[0]}else s=null
return s},
eI(a,b){return a===b}}
A.mY.prototype={
hq(){var s,r,q=this
for(;;){s=q.d
if(!(s.length!==0&&B.b.ga7(s)===""))break
B.b.hp(q.d)
s=q.e
if(0>=s.length)return A.e(s,-1)
s.pop()}s=q.e
r=s.length
if(r!==0)B.b.j(s,r-1,"")},
eF(){var s,r,q,p,o,n,m=this,l=A.c([],t.s)
for(s=m.d,r=s.length,q=0,p=0;p<s.length;s.length===r||(0,A.p)(s),++p){o=s[p]
if(!(o==="."||o===""))if(o===".."){n=l.length
if(n!==0){if(0>=n)return A.e(l,-1)
l.pop()}else ++q}else B.b.t(l,o)}if(m.b==null)B.b.eB(l,0,A.ba(q,"..",!1,t.N))
if(l.length===0&&m.b==null)B.b.t(l,".")
m.d=l
s=m.a
m.e=A.ba(l.length+1,s.gbE(),!0,t.N)
r=m.b
if(r==null||l.length===0||!s.cA(r))B.b.j(m.e,0,"")
r=m.b
if(r!=null&&s===$.k5())m.b=A.a6(r,"/","\\")
m.hq()},
n(a){var s,r,q,p,o,n=this.b
n=n!=null?n:""
for(s=this.d,r=s.length,q=this.e,p=q.length,o=0;o<r;++o){if(!(o<p))return A.e(q,o)
n=n+q[o]+s[o]}n+=B.b.ga7(q)
return n.charCodeAt(0)==0?n:n},
sks(a){this.d=t.a.a(a)}}
A.iA.prototype={
n(a){return"PathException: "+this.a},
$iaN:1}
A.ng.prototype={
n(a){return this.gbk()}}
A.iC.prototype={
em(a){return B.a.q(a,"/")},
b4(a){return a===47},
cA(a){var s,r=a.length
if(r!==0){s=r-1
if(!(s>=0))return A.e(a,s)
s=a.charCodeAt(s)!==47
r=s}else r=!1
return r},
bT(a,b){var s=a.length
if(s!==0){if(0>=s)return A.e(a,0)
s=a.charCodeAt(0)===47}else s=!1
if(s)return 1
return 0},
av(a){return this.bT(a,!1)},
bj(a){return!1},
eH(a){var s
if(a.gaq()===""||a.gaq()==="file"){s=a.gaI()
return A.Co(s,0,s.length,B.t,!1)}throw A.k(A.aj("Uri "+a.n(0)+" must have scheme 'file:'.",null))},
gbk(){return"posix"},
gbE(){return"/"}}
A.j5.prototype={
em(a){return B.a.q(a,"/")},
b4(a){return a===47},
cA(a){var s,r=a.length
if(r===0)return!1
s=r-1
if(!(s>=0))return A.e(a,s)
if(a.charCodeAt(s)!==47)return!0
return B.a.aG(a,"://")&&this.av(a)===r},
bT(a,b){var s,r,q,p=a.length
if(p===0)return 0
if(0>=p)return A.e(a,0)
if(a.charCodeAt(0)===47)return 1
for(s=0;s<p;++s){r=a.charCodeAt(s)
if(r===47)return 0
if(r===58){if(s===0)return 0
q=B.a.b3(a,"/",B.a.a_(a,"//",s+1)?s+3:s)
if(q<=0)return p
if(!b||p<q+3)return q
if(!B.a.E(a,"file://"))return q
p=A.EQ(a,q+1)
return p==null?q:p}}return 0},
av(a){return this.bT(a,!1)},
bj(a){var s=a.length
if(s!==0){if(0>=s)return A.e(a,0)
s=a.charCodeAt(0)===47}else s=!1
return s},
eH(a){return a.n(0)},
gbk(){return"url"},
gbE(){return"/"}}
A.j7.prototype={
em(a){return B.a.q(a,"/")},
b4(a){return a===47||a===92},
cA(a){var s,r=a.length
if(r===0)return!1
s=r-1
if(!(s>=0))return A.e(a,s)
s=a.charCodeAt(s)
return!(s===47||s===92)},
bT(a,b){var s,r,q=a.length
if(q===0)return 0
if(0>=q)return A.e(a,0)
if(a.charCodeAt(0)===47)return 1
if(a.charCodeAt(0)===92){if(q>=2){if(1>=q)return A.e(a,1)
s=a.charCodeAt(1)!==92}else s=!0
if(s)return 1
r=B.a.b3(a,"\\",2)
if(r>0){r=B.a.b3(a,"\\",r+1)
if(r>0)return r}return q}if(q<3)return 0
if(!A.EU(a.charCodeAt(0)))return 0
if(a.charCodeAt(1)!==58)return 0
q=a.charCodeAt(2)
if(!(q===47||q===92))return 0
return 3},
av(a){return this.bT(a,!1)},
bj(a){return this.av(a)===1},
eH(a){var s,r
if(a.gaq()!==""&&a.gaq()!=="file")throw A.k(A.aj("Uri "+a.n(0)+" must have scheme 'file:'.",null))
s=a.gaI()
if(a.gby()===""){if(s.length>=3&&B.a.E(s,"/")&&A.EQ(s,1)!=null)s=B.a.Y(s,"/","")}else s="\\\\"+a.gby()+s
r=A.a6(s,"/","\\")
return A.Co(r,0,r.length,B.t,!1)},
jF(a,b){var s
if(a===b)return!0
if(a===47)return b===92
if(a===92)return b===47
if((a^b)!==32)return!1
s=a|32
return s>=97&&s<=122},
eI(a,b){var s,r,q
if(a===b)return!0
s=a.length
r=b.length
if(s!==r)return!1
for(q=0;q<s;++q){if(!(q<r))return A.e(b,q)
if(!this.jF(a.charCodeAt(q),b.charCodeAt(q)))return!1}return!0},
gbk(){return"windows"},
gbE(){return"\\"}}
A.n9.prototype={
gl(a){return this.c.length},
gk8(){return this.b.length},
ic(a,b){var s,r,q,p,o,n,m,l,k,j
for(s=this.c,r=s.length,q=a.a,p=q.length,o=s.$flags|0,n=this.b,m=0;m<r;++m){if(!(m<p))return A.e(q,m)
l=q.charCodeAt(m)
o&2&&A.aC(s)
s[m]=l
if(l===13){k=m+1
if(k<p){if(!(k<p))return A.e(q,k)
j=q.charCodeAt(k)!==10}else j=!0
if(j)l=10}if(l===10)B.b.t(n,m+1)}},
bV(a){var s,r=this
if(a<0)throw A.k(A.aU("Offset may not be negative, was "+a+"."))
else if(a>r.c.length)throw A.k(A.aU("Offset "+a+u.s+r.gl(0)+"."))
s=r.b
if(a<B.b.gC(s))return-1
if(a>=B.b.ga7(s))return s.length-1
if(r.iO(a)){s=r.d
s.toString
return s}return r.d=r.iq(a)-1},
iO(a){var s,r,q,p=this.d
if(p==null)return!1
s=this.b
r=s.length
if(p>>>0!==p||p>=r)return A.e(s,p)
if(a<s[p])return!1
if(!(p>=r-1)){q=p+1
if(!(q<r))return A.e(s,q)
q=a<s[q]}else q=!0
if(q)return!0
if(!(p>=r-2)){q=p+2
if(!(q<r))return A.e(s,q)
q=a<s[q]
s=q}else s=!0
if(s){this.d=p+1
return!0}return!1},
iq(a){var s,r,q=this.b,p=q.length,o=p-1
for(s=0;s<o;){r=s+B.e.ai(o-s,2)
if(!(r>=0&&r<p))return A.e(q,r)
if(q[r]>a)o=r
else s=r+1}return o},
dH(a){var s,r,q,p=this
if(a<0)throw A.k(A.aU("Offset may not be negative, was "+a+"."))
else if(a>p.c.length)throw A.k(A.aU("Offset "+a+" must be not be greater than the number of characters in the file, "+p.gl(0)+"."))
s=p.bV(a)
r=p.b
if(!(s>=0&&s<r.length))return A.e(r,s)
q=r[s]
if(q>a)throw A.k(A.aU("Line "+s+" comes after offset "+a+"."))
return a-q},
cM(a){var s,r,q,p
if(a<0)throw A.k(A.aU("Line may not be negative, was "+a+"."))
else{s=this.b
r=s.length
if(a>=r)throw A.k(A.aU("Line "+a+" must be less than the number of lines in the file, "+this.gk8()+"."))}q=s[a]
if(q<=this.c.length){p=a+1
s=p<r&&q>=s[p]}else s=!0
if(s)throw A.k(A.aU("Line "+a+" doesn't have 0 columns."))
return q}}
A.i6.prototype={
gX(){return this.a.a},
ga1(){return this.a.bV(this.b)},
gab(){return this.a.dH(this.b)},
gac(){return this.b}}
A.ev.prototype={
gX(){return this.a.a},
gl(a){return this.c-this.b},
gI(){return A.BU(this.a,this.b)},
gG(){return A.BU(this.a,this.c)},
gak(){return A.fD(B.ae.b_(this.a.c,this.b,this.c),0,null)},
gaB(){var s=this,r=s.a,q=s.c,p=r.bV(q)
if(r.dH(q)===0&&p!==0){if(q-s.b===0)return p===r.b.length-1?"":A.fD(B.ae.b_(r.c,r.cM(p),r.cM(p+1)),0,null)}else q=p===r.b.length-1?r.c.length:r.cM(p+1)
return A.fD(B.ae.b_(r.c,r.cM(r.bV(s.b)),q),0,null)},
a5(a,b){var s
t.hs.a(b)
if(!(b instanceof A.ev))return this.i8(0,b)
s=B.e.a5(this.b,b.b)
return s===0?B.e.a5(this.c,b.c):s},
N(a,b){var s=this
if(b==null)return!1
if(!(b instanceof A.ev))return s.i7(0,b)
return s.b===b.b&&s.c===b.c&&J.i(s.a.a,b.a.a)},
gL(a){return A.cu(this.b,this.c,this.a.a,B.n)},
$icB:1}
A.mc.prototype={
jX(){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=this,a0=null,a1=a.a
a.fX(B.b.gC(a1).c)
s=a.e
r=A.ba(s,a0,!1,t.dd)
for(q=a.r,s=s!==0,p=a.b,o=0;o<a1.length;++o){n=a1[o]
if(o>0){m=a1[o-1]
l=n.c
if(!J.i(m.c,l)){a.d4("\u2575")
q.a+="\n"
a.fX(l)}else if(m.b+1!==n.b){a.jn("...")
q.a+="\n"}}for(l=n.d,k=A.F(l).i("cy<1>"),j=new A.cy(l,k),j=new A.R(j,j.gl(0),k.i("R<Q.E>")),k=k.i("Q.E"),i=n.b,h=n.a;j.m();){g=j.d
if(g==null)g=k.a(g)
f=g.a
if(f.gI().ga1()!==f.gG().ga1()&&f.gI().ga1()===i&&a.iP(B.a.u(h,0,f.gI().gab()))){e=B.b.aH(r,a0)
if(e<0)A.W(A.aj(A.b(r)+" contains no null elements.",a0))
B.b.j(r,e,g)}}a.jm(i)
q.a+=" "
a.jl(n,r)
if(s)q.a+=" "
d=B.b.bP(l,new A.mx())
if(d===-1)c=a0
else{if(!(d>=0&&d<l.length))return A.e(l,d)
c=l[d]}k=c!=null
if(k){j=c.a
g=j.gI().ga1()===i?j.gI().gab():0
a.jj(h,g,j.gG().ga1()===i?j.gG().gab():h.length,p)}else a.d6(h)
q.a+="\n"
if(k)a.jk(n,c,r)
for(l=l.length,b=0;b<l;++b)continue}a.d4("\u2575")
a1=q.a
return a1.charCodeAt(0)==0?a1:a1},
fX(a){var s,r,q=this
if(!q.f||!t.jJ.b(a))q.d4("\u2577")
else{q.d4("\u250c")
q.aE(new A.mk(q),"\x1b[34m",t.H)
s=q.r
r=" "+$.CV().hn(a)
s.a+=r}q.r.a+="\n"},
d3(a,b,c){var s,r,q,p,o,n,m,l,k,j,i,h,g,f=this,e={}
t.eU.a(b)
e.a=!1
e.b=null
s=c==null
if(s)r=null
else r=f.b
for(q=b.length,p=t.b,o=f.b,s=!s,n=f.r,m=t.H,l=!1,k=0;k<q;++k){j=b[k]
i=j==null
h=i?null:j.a.gI().ga1()
g=i?null:j.a.gG().ga1()
if(s&&j===c){f.aE(new A.mr(f,h,a),r,p)
l=!0}else if(l)f.aE(new A.ms(f,j),r,p)
else if(i)if(e.a)f.aE(new A.mt(f),e.b,m)
else n.a+=" "
else f.aE(new A.mu(e,f,c,h,a,j,g),o,p)}},
jl(a,b){return this.d3(a,b,null)},
jj(a,b,c,d){var s=this
s.d6(B.a.u(a,0,b))
s.aE(new A.ml(s,a,b,c),d,t.H)
s.d6(B.a.u(a,c,a.length))},
jk(a,b,c){var s,r,q,p=this
t.eU.a(c)
s=p.b
r=b.a
if(r.gI().ga1()===r.gG().ga1()){p.eg()
r=p.r
r.a+=" "
p.d3(a,c,b)
if(c.length!==0)r.a+=" "
p.fY(b,c,p.aE(new A.mm(p,a,b),s,t.S))}else{q=a.b
if(r.gI().ga1()===q){if(B.b.q(c,b))return
A.Kt(c,b,t.C)
p.eg()
r=p.r
r.a+=" "
p.d3(a,c,b)
p.aE(new A.mn(p,a,b),s,t.H)
r.a+="\n"}else if(r.gG().ga1()===q){r=r.gG().gab()
if(r===a.a.length){A.F2(c,b,t.C)
return}p.eg()
p.r.a+=" "
p.d3(a,c,b)
p.fY(b,c,p.aE(new A.mo(p,!1,a,b),s,t.S))
A.F2(c,b,t.C)}}},
fW(a,b,c){var s=c?0:1,r=this.r
s=B.a.aZ("\u2500",1+b+this.e_(B.a.u(a.a,0,b+s))*3)
r.a=(r.a+=s)+"^"},
ji(a,b){return this.fW(a,b,!0)},
fY(a,b,c){t.eU.a(b)
this.r.a+="\n"
return},
d6(a){var s,r,q,p
for(s=new A.bL(a),r=t.e,s=new A.R(s,s.gl(0),r.i("R<I.E>")),q=this.r,r=r.i("I.E");s.m();){p=s.d
if(p==null)p=r.a(p)
if(p===9)q.a+=B.a.aZ(" ",4)
else{p=A.ak(p)
q.a+=p}}},
d5(a,b,c){var s={}
s.a=c
if(b!=null)s.a=B.e.n(b+1)
this.aE(new A.mv(s,this,a),"\x1b[34m",t.b)},
d4(a){return this.d5(a,null,null)},
jn(a){return this.d5(null,null,a)},
jm(a){return this.d5(null,a,null)},
eg(){return this.d5(null,null,null)},
e_(a){var s,r,q,p
for(s=new A.bL(a),r=t.e,s=new A.R(s,s.gl(0),r.i("R<I.E>")),r=r.i("I.E"),q=0;s.m();){p=s.d
if((p==null?r.a(p):p)===9)++q}return q},
iP(a){var s,r,q
for(s=new A.bL(a),r=t.e,s=new A.R(s,s.gl(0),r.i("R<I.E>")),r=r.i("I.E");s.m();){q=s.d
if(q==null)q=r.a(q)
if(q!==32&&q!==9)return!1}return!0},
aE(a,b,c){var s,r
c.i("0()").a(a)
s=this.b!=null
if(s&&b!=null)this.r.a+=b
r=a.$0()
if(s&&b!=null)this.r.a+="\x1b[0m"
return r}}
A.mw.prototype={
$0(){return this.a},
$S:155}
A.me.prototype={
$1(a){var s=t.nR.a(a).d,r=A.F(s)
return new A.r(s,r.i("v(1)").a(new A.md()),r.i("r<1>")).gl(0)},
$S:151}
A.md.prototype={
$1(a){var s=t.C.a(a).a
return s.gI().ga1()!==s.gG().ga1()},
$S:22}
A.mf.prototype={
$1(a){return t.nR.a(a).c},
$S:145}
A.mh.prototype={
$1(a){var s=t.C.a(a).a.gX()
return s==null?new A.D():s},
$S:142}
A.mi.prototype={
$2(a,b){var s=t.C
return s.a(a).a.a5(0,s.a(b).a)},
$S:137}
A.mj.prototype={
$1(a0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a
t.lO.a(a0)
s=a0.a
r=a0.b
q=A.c([],t.dg)
for(p=J.b1(r),o=p.gD(r),n=t.g7;o.m();){m=o.gp().a
l=m.gaB()
k=A.B9(l,m.gak(),m.gI().gab())
k.toString
j=B.a.be("\n",B.a.u(l,0,k)).gl(0)
i=m.gI().ga1()-j
for(m=l.split("\n"),k=m.length,h=0;h<k;++h){g=m[h]
if(q.length===0||i>B.b.ga7(q).b)B.b.t(q,new A.by(g,i,s,A.c([],n)));++i}}f=A.c([],n)
for(o=q.length,n=t.aP,e=f.$flags|0,d=0,h=0;h<q.length;q.length===o||(0,A.p)(q),++h){g=q[h]
m=n.a(new A.mg(g))
e&1&&A.aC(f,16)
B.b.fE(f,m,!0)
c=f.length
for(m=p.aw(r,d),k=m.$ti,m=new A.R(m,m.gl(0),k.i("R<Q.E>")),b=g.b,k=k.i("Q.E");m.m();){a=m.d
if(a==null)a=k.a(a)
if(a.a.gI().ga1()>b)break
B.b.t(f,a)}d+=f.length-c
B.b.v(g.d,f)}return q},
$S:133}
A.mg.prototype={
$1(a){return t.C.a(a).a.gG().ga1()<this.a.b},
$S:22}
A.mx.prototype={
$1(a){t.C.a(a)
return!0},
$S:22}
A.mk.prototype={
$0(){this.a.r.a+=B.a.aZ("\u2500",2)+">"
return null},
$S:0}
A.mr.prototype={
$0(){var s=this.a.r,r=this.b===this.c.b?"\u250c":"\u2514"
s.a+=r},
$S:11}
A.ms.prototype={
$0(){var s=this.a.r,r=this.b==null?"\u2500":"\u253c"
s.a+=r},
$S:11}
A.mt.prototype={
$0(){this.a.r.a+="\u2500"
return null},
$S:0}
A.mu.prototype={
$0(){var s,r,q=this,p=q.a,o=p.a?"\u253c":"\u2502"
if(q.c!=null)q.b.r.a+=o
else{s=q.e
r=s.b
if(q.d===r){s=q.b
s.aE(new A.mp(p,s),p.b,t.b)
p.a=!0
if(p.b==null)p.b=s.b}else{s=q.r===r&&q.f.a.gG().gab()===s.a.length
r=q.b
if(s)r.r.a+="\u2514"
else r.aE(new A.mq(r,o),p.b,t.b)}}},
$S:11}
A.mp.prototype={
$0(){var s=this.b.r,r=this.a.a?"\u252c":"\u250c"
s.a+=r},
$S:11}
A.mq.prototype={
$0(){this.a.r.a+=this.b},
$S:11}
A.ml.prototype={
$0(){var s=this
return s.a.d6(B.a.u(s.b,s.c,s.d))},
$S:0}
A.mm.prototype={
$0(){var s,r,q=this.a,p=q.r,o=p.a,n=this.c.a,m=n.gI().gab(),l=n.gG().gab()
n=this.b.a
s=q.e_(B.a.u(n,0,m))
r=q.e_(B.a.u(n,m,l))
m+=s*3
n=(p.a+=B.a.aZ(" ",m))+B.a.aZ("^",Math.max(l+(s+r)*3-m,1))
p.a=n
return n.length-o.length},
$S:16}
A.mn.prototype={
$0(){return this.a.ji(this.b,this.c.a.gI().gab())},
$S:0}
A.mo.prototype={
$0(){var s=this,r=s.a,q=r.r,p=q.a
if(s.b)q.a=p+B.a.aZ("\u2500",3)
else r.fW(s.c,Math.max(s.d.a.gG().gab()-1,0),!1)
return q.a.length-p.length},
$S:16}
A.mv.prototype={
$0(){var s=this.b,r=s.r,q=this.a.a
if(q==null)q=""
s=B.a.kp(q,s.d)
s=r.a+=s
q=this.c
r.a=s+(q==null?"\u2502":q)},
$S:11}
A.aK.prototype={
n(a){var s=this.a
s="primary "+(""+s.gI().ga1()+":"+s.gI().gab()+"-"+s.gG().ga1()+":"+s.gG().gab())
return s.charCodeAt(0)==0?s:s}}
A.y1.prototype={
$0(){var s,r,q,p,o=this.a
if(!(t.ol.b(o)&&A.B9(o.gaB(),o.gak(),o.gI().gab())!=null)){s=A.iN(o.gI().gac(),0,0,o.gX())
r=o.gG().gac()
q=o.gX()
p=A.JW(o.gak(),10)
o=A.na(s,A.iN(r,A.DZ(o.gak()),p,q),o.gak(),o.gak())}return A.HK(A.HM(A.HL(o)))},
$S:132}
A.by.prototype={
n(a){return""+this.b+': "'+this.a+'" ('+B.b.B(this.d,", ")+")"}}
A.bS.prototype={
eo(a){var s=this.a
if(!J.i(s,a.gX()))throw A.k(A.aj('Source URLs "'+A.b(s)+'" and "'+A.b(a.gX())+"\" don't match.",null))
return Math.abs(this.b-a.gac())},
a5(a,b){var s
t.hq.a(b)
s=this.a
if(!J.i(s,b.gX()))throw A.k(A.aj('Source URLs "'+A.b(s)+'" and "'+A.b(b.gX())+"\" don't match.",null))
return this.b-b.gac()},
N(a,b){if(b==null)return!1
return t.hq.b(b)&&J.i(this.a,b.gX())&&this.b===b.gac()},
gL(a){var s=this.a
s=s==null?null:s.gL(s)
if(s==null)s=0
return s+this.b},
n(a){var s=this,r=A.bI(s).n(0),q=s.a
return"<"+r+": "+s.b+" "+(A.b(q==null?"unknown source":q)+":"+(s.c+1)+":"+(s.d+1))+">"},
$iat:1,
gX(){return this.a},
gac(){return this.b},
ga1(){return this.c},
gab(){return this.d}}
A.iO.prototype={
eo(a){if(!J.i(this.a.a,a.gX()))throw A.k(A.aj('Source URLs "'+A.b(this.gX())+'" and "'+A.b(a.gX())+"\" don't match.",null))
return Math.abs(this.b-a.gac())},
a5(a,b){t.hq.a(b)
if(!J.i(this.a.a,b.gX()))throw A.k(A.aj('Source URLs "'+A.b(this.gX())+'" and "'+A.b(b.gX())+"\" don't match.",null))
return this.b-b.gac()},
N(a,b){if(b==null)return!1
return t.hq.b(b)&&J.i(this.a.a,b.gX())&&this.b===b.gac()},
gL(a){var s=this.a.a
s=s==null?null:s.gL(s)
if(s==null)s=0
return s+this.b},
n(a){var s=A.bI(this).n(0),r=this.b,q=this.a,p=q.a
return"<"+s+": "+r+" "+(A.b(p==null?"unknown source":p)+":"+(q.bV(r)+1)+":"+(q.dH(r)+1))+">"},
$iat:1,
$ibS:1}
A.iP.prototype={
ie(a,b,c){var s,r=this.b,q=this.a
if(!J.i(r.gX(),q.gX()))throw A.k(A.aj('Source URLs "'+A.b(q.gX())+'" and  "'+A.b(r.gX())+"\" don't match.",null))
else if(r.gac()<q.gac())throw A.k(A.aj("End "+r.n(0)+" must come after start "+q.n(0)+".",null))
else{s=this.c
if(s.length!==q.eo(r))throw A.k(A.aj('Text "'+s+'" must be '+q.eo(r)+" characters long.",null))}},
gI(){return this.a},
gG(){return this.b},
gak(){return this.c}}
A.iQ.prototype={
geE(){return this.a},
n(a){var s,r,q,p=this.b,o="line "+(p.gI().ga1()+1)+", column "+(p.gI().gab()+1)
if(p.gX()!=null){s=p.gX()
r=$.CV()
s.toString
s=o+(" of "+r.hn(s))
o=s}o+=": "+this.a
q=p.jY(null)
p=q.length!==0?o+"\n"+q:o
return"Error on "+(p.charCodeAt(0)==0?p:p)},
$iaN:1}
A.eg.prototype={
gac(){var s=this.b
s=A.BU(s.a,s.b)
return s.b},
$ibg:1,
gcP(){return this.c}}
A.eh.prototype={
gX(){return this.gI().gX()},
gl(a){return this.gG().gac()-this.gI().gac()},
a5(a,b){var s
t.hs.a(b)
s=this.gI().a5(0,b.gI())
return s===0?this.gG().a5(0,b.gG()):s},
jY(a){var s=this
if(!t.ol.b(s)&&s.gl(s)===0)return""
return A.Gc(s,a).jX()},
N(a,b){if(b==null)return!1
return b instanceof A.eh&&this.gI().N(0,b.gI())&&this.gG().N(0,b.gG())},
gL(a){return A.cu(this.gI(),this.gG(),B.n,B.n)},
n(a){var s=this
return"<"+A.bI(s).n(0)+": from "+s.gI().n(0)+" to "+s.gG().n(0)+' "'+s.gak()+'">'},
$iat:1,
$ic4:1}
A.cB.prototype={
gaB(){return this.d}}
A.iV.prototype={
gcP(){return A.n(this.c)}}
A.nf.prototype={
geD(){var s=this
if(s.c!==s.e)s.d=null
return s.d},
dJ(a){var s,r=this,q=r.d=J.CY(a,r.b,r.c)
r.e=r.c
s=q!=null
if(s)r.e=r.c=q.gG()
return s},
ha(a,b){var s
if(this.dJ(a))return
if(b==null)if(a instanceof A.c0)b="/"+a.a+"/"
else{s=J.bn(a)
s=A.a6(s,"\\","\\\\")
b='"'+A.a6(s,'"','\\"')+'"'}this.fk(b)},
cm(a){return this.ha(a,null)},
jR(){if(this.c===this.b.length)return
this.fk("no more input")},
jQ(a,b,c){var s,r,q,p,o,n=this.b
if(c<0)A.W(A.aU("position must be greater than or equal to 0."))
else if(c>n.length)A.W(A.aU("position must be less than or equal to the string length."))
s=c+b>n.length
if(s)A.W(A.aU("position plus length must not go beyond the end of the string."))
s=this.a
r=A.c([0],t._)
q=n.length
p=new A.n9(s,r,new Uint32Array(q))
p.ic(new A.bL(n),s)
o=c+b
if(o>q)A.W(A.aU("End "+o+u.s+p.gl(0)+"."))
else if(c<0)A.W(A.aU("Start may not be negative, was "+c+"."))
throw A.k(new A.iV(n,a,new A.ev(p,c,o)))},
fk(a){this.jQ("expected "+a+".",0,this.c)}}
A.BS.prototype={}
A.fS.prototype={
bA(a,b,c,d){var s=this.$ti
s.i("~(1)?").a(a)
t.Z.a(c)
return A.DU(this.a,this.b,a,!1,s.c)}}
A.jr.prototype={}
A.fT.prototype={
bf(){var s,r=this,q=A.ma(null,t.H),p=r.b
if(p==null)return q
s=r.d
if(s!=null)p.removeEventListener(r.c,s,!1)
r.d=r.b=null
return q},
$icY:1}
A.vb.prototype={
$1(a){return this.a.$1(A.l(a))},
$S:5}
A.fw.prototype={
geU(){return A.f(["filter",this.a,"sort",this.b,"search",this.c],t.N,t.z)},
gba(){var s,r,q=this,p=A.u(t.N,t.z),o=A.c([],t.t)
for(s=q.a,s=new A.aF(s,A.t(s).i("aF<1,2>")).gD(0);s.m();){r=s.d
B.b.v(o,A.K6(r.a,r.b))}p.j(0,"filter",o)
p.j(0,"sort",q.b)
p.j(0,"search",q.c)
if(q.d)p.j(0,"invalid",!0)
return p},
shN(a,b){this.b=t.p.a(b)}}
A.hH.prototype={
gjZ(){var s,r,q=A.c([],t._)
for(s=this.z,r=0;s.U(r);++r)B.b.v(q,s.h(0,r).b)
return q},
gah(){var s,r,q,p,o=this.eq
if(o==null){o=this.co
if(o==null)o=B.c_
else{s=t.N
s=A.u(s,s)
o=t.g.a(o.h(0,"german"))
if(o==null)o=B.l
o=J.bm(o,t.kS)
r=o.$ti
o=new A.R(o,o.gl(0),r.i("R<I.E>"))
r=r.i("I.E")
while(o.m()){q=o.d
if(q==null)q=r.a(q)
p=J.ad(q)
s.j(0,A.b(p.h(q,0)),A.b(p.h(q,1)))}o=s}o=this.eq=o}return o},
gds(){var s,r,q,p,o,n,m,l,k,j,i=this,h=null,g="name",f=t.s,e=A.c([],f),d=i.gZ()
d=A.H(d==null?h:d.h(0,"columns"))
s=d.length
r=0
for(;r<d.length;d.length===s||(0,A.p)(d),++r)e.push(A.n(d[r].h(0,g)))
d=t.N
s=A.u(d,t.a)
q=i.w
q=A.H(q==null?h:q.h(0,"tables"))
p=q.length
r=0
for(;r<q.length;q.length===p||(0,A.p)(q),++r){o=q[r]
if(J.i(o.h(0,"kind"),"table")||J.i(o.h(0,"kind"),"derived")){n=A.n(o.h(0,g))
m=A.c([],f)
for(l=A.H(o.h(0,"columns")),k=l.length,j=0;j<l.length;l.length===k||(0,A.p)(l),++j)m.push(A.n(l[j].h(0,g)))
s.j(0,n,m)}}f=A.c([],f)
q=i.co
q=q==null?h:q.h(0,"excel")
p=t.g
p.a(q)
q=J.bm(q==null?B.l:q,d)
n=q.$ti
q=new A.R(q,q.gl(0),n.i("R<I.E>"))
n=n.i("I.E")
while(q.m()){m=q.d
if(m==null)m=n.a(m)
l=i.gah().h(0,m)
f.push(l==null?m:l)}q=i.co
q=p.a(q==null?h:q.h(0,"polars"))
return new A.ij(e,s,f,J.bm(q==null?B.l:q,d))},
aM(a){var s,r,q,p
try{r=this.b.cF(a)
q=t.N
s=A.C1(J.bm(t.j.a(B.p.bg(r==null?"[]":r,null)),q),q)
return s}catch(p){return A.c2(t.N)}},
bd(a,b,c){var s
if(c){s=this.aM(a)
s.t(0,b)}else{s=this.aM(a)
s.S(0,b)}s=A.S(s,t.N)
return this.b.cG(a,B.p.bh(s,null))},
ghi(){return this.gP()&&A.jG(this).a<A.jG(this).b},
gcQ(){if(this.ghi()){var s=this.w
s=J.i(s==null?null:s.h(0,"pending"),!0)}else s=!1
return s},
H(){var s,r,q
for(s=this.di,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q)s[q].$0()},
k(a){t.dl.a(a)
this.dj=this.dj.bU(new A.k9(a),t.H).d8(new A.ka(this))},
aa(a,b){var s=this,r=new A.dp(b?A.k1(a):a,b)
B.b.t(s.ev,r)
B.b.t(s.hb,A.DF(A.Db(b?9000:4500),new A.ki(s,r)))
s.H()},
a9(a){return this.aa(a,!1)},
T(a,b){return this.im(a,t.P.a(b))},
dS(a){return this.T(a,B.D)},
im(a,b){var s=0,r=A.z(t.P),q,p=2,o=[],n=[],m=this,l
var $async$T=A.A(function(c,d){if(c===1){o.push(d)
s=p}for(;;)switch(s){case 0:++m.bi
m.H()
p=3
if(m.aT==null)l=b
else{l=A.aY(b,t.N,t.z)
J.aM(l,"by",m.aT)
l=l}s=6
return A.j(m.a.$2(a,l),$async$T)
case 6:l=d
q=l
n=[1]
s=4
break
n.push(5)
s=4
break
case 3:n=[2]
case 4:p=2;--m.bi
m.H()
s=n.pop()
break
case 5:case 1:return A.x(q,r)
case 2:return A.w(o.at(-1),r)}})
return A.y($async$T,r)},
ec(a){var s,r=A.u(t.N,t.z)
if(a!=null&&a===this.c.a){s=this.w
s=s==null?null:s.h(0,"version")
if(s!=null)r.j(0,"seen",s)}return r},
M(a,b,c){return this.ir(a,t.P.a(b),t.bo.a(c))},
dT(a,b){return this.M(a,b,null)},
ir(a,a0,a1){var s=0,r=A.z(t.Q),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b
var $async$M=A.A(function(a2,a3){if(a2===1){o.push(a3)
s=p}for(;;)switch(s){case 0:d=null
c=!1
if(n.ghi())if(!n.aM("slow").q(0,n.c.a)){g=a==="patch"||a==="replace"
c=g}m=c
f=new A.nb()
$.CO()
g=$.C5.$0()
f.a=g
f.b=null
l=f
p=4
k=A.u(t.N,t.z)
J.aM(k,"store",n.c.a)
if(m)J.aM(k,"then","run")
j="seen"
g=n.w
i=g==null?null:g.h(0,"version")
if(i!=null)J.aM(k,j,i)
J.k7(k,a0)
s=7
return A.j(n.T(a,k),$async$M)
case 7:d=a3
n.a9(a1!=null?a1.$1(d):n.bl(d))
if(m&&l.gjN()>2500){k=n.c.a
k.toString
n.bd("slow",k,!0)
n.a9("Diese Mappe braucht zum Rechnen l\xe4nger: Sie rechnet von jetzt an erst auf Formeln \u203a Neu berechnen.")}p=2
s=6
break
case 4:p=3
b=o.pop()
h=A.ae(b)
n.aa(A.b(h),!0)
s=6
break
case 3:s=2
break
case 6:n.bN=n.ap=n.cn=null
s=8
return A.j(n.a3(),$async$M)
case 8:q=d
s=1
break
case 1:return A.x(q,r)
case 2:return A.w(o.at(-1),r)}})
return A.y($async$M,r)},
hP(){return this.k(this.gcb())},
kK(){return B.b.t(this.hb,A.GM(B.b9,new A.km(this)))},
bB(){return this.ka()},
ka(){var s=0,r=A.z(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b
var $async$bB=A.A(function(a,a0){if(a===1){o.push(a0)
s=p}for(;;)switch(s){case 0:g={}
f=n.c.a
e=n.w
d=e==null?null:e.h(0,"version")
if(f==null||d==null||n.bi>0||n.k1!=null||n.y1){s=1
break}g.a=null
p=4
m=A.u(t.N,t.z)
J.aM(m,"store",f)
l="by"
k=n.aT
if(k!=null)J.aM(m,l,k)
b=g
s=7
return A.j(n.a.$2("state",m),$async$bB)
case 7:m=b.a=a0
p=2
s=6
break
case 4:p=3
c=o.pop()
s=1
break
s=6
break
case 3:s=2
break
case 6:l=A.c([],t.s)
for(m=A.H(m.h(0,"here")),k=m.length,i=0;i<m.length;m.length===k||(0,A.p)(m),++i){h=m[i]
if(!J.i(h.h(0,"name"),n.aT))l.push(A.b(h.h(0,"name")))}if(B.b.B(l,",")!==B.b.B(n.xr,",")){n.xr=l
n.H()}if(J.i(g.a.h(0,"version"),d)){m=B.p.bh(g.a.h(0,"newer"),null)
l=n.w
if(m===B.p.bh(l==null?null:l.h(0,"newer"),null)){m=B.p.bh(g.a.h(0,"outside"),null)
l=n.w
m=m!==B.p.bh(l==null?null:l.h(0,"outside"),null)}else m=!0
m=m&&n.bi===0}else m=!1
s=m?8:9
break
case 8:n.k(n.gcb())
s=10
return A.j(n.dj,$async$bB)
case 10:s=1
break
case 9:m=!0
if(!J.i(g.a.h(0,"version"),d))if(n.c.a===f){m=n.w
m=!J.i(m==null?null:m.h(0,"version"),d)||n.bi>0}if(m){s=1
break}n.k(new A.ke(g,n))
s=11
return A.j(n.dj,$async$bB)
case 11:case 1:return A.x(q,r)
case 2:return A.w(o.at(-1),r)}})
return A.y($async$bB,r)},
aJ(a){return this.k(new A.kd(this,a))},
ao(a){var s=this
s.c=a
s.d=a.a==null&&s.d
s.e=!1
s.f=null
return s.a3()},
a3(){var s=0,r=A.z(t.H),q=this,p,o,n,m,l,k
var $async$a3=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:s=2
return A.j(q.dS("workspace"),$async$a3)
case 2:m=b
q.r=m
m.toString
p=A.H(J.aa(m,"stores"))
m=q.c
if(m.a==null&&p.length!==0&&!q.d)m=q.c=new A.a5(A.n(B.b.gC(p).h(0,"name")),B.i,null)
if(!m.N(0,q.cq)){m=t.N
q.y=new A.fw(A.u(m,m),A.c([],t.t),"")
q.z.a6(0)
q.Q.a6(0)
q.as=null
q.db.a6(0)
q.to=q.dx=q.fr=q.go=q.fx=q.id=q.dy=null
q.fy=300
q.er=""
q.k1=q.k2=q.p2=q.ap=q.cn=q.k3=q.dh=q.es=q.eu=null}m=q.c
q.cq=m
m=m.a
s=m==null?3:5
break
case 3:b=null
s=4
break
case 5:s=6
return A.j(q.T("tables",A.f(["store",m],t.N,t.z)),$async$a3)
case 6:case 4:m=b
q.w=m
s=m!=null&&q.co==null?7:8
break
case 7:s=9
return A.j(q.dS("words").d8(new A.kb()),$async$a3)
case 9:q.co=b
q.eq=null
case 8:m=q.w
s=J.i(m==null?null:m.h(0,"workbook"),!0)?10:12
break
case 10:l=A
k=J
s=13
return A.j(q.T("sheets",A.f(["store",q.c.a],t.N,t.z)),$async$a3)
case 13:b=l.H(k.aa(b,"sheets"))
s=11
break
case 12:b=A.c([],t.t)
case 11:o=q.x=b
if(q.w!=null){m=q.c
m=m.c==null&&m.b!==B.F}else m=!1
if(m){m=q.c.b===B.E?o:q.gag()
n=A.a_(m,t.P)
if(n!=null){m=q.c
q.c=q.cq=new A.a5(m.a,m.b,A.n(n.h(0,"name")))}}s=q.w!=null&&q.c.b===B.i?14:15
break
case 14:s=16
return A.j(A.cJ(q),$async$a3)
case 16:case 15:s=q.w!=null&&q.c.b===B.i&&q.cp?17:18
break
case 17:s=19
return A.j(A.jh(q),$async$a3)
case 19:case 18:s=q.w!=null&&q.c.b===B.E?20:21
break
case 20:s=22
return A.j(A.jb(q),$async$a3)
case 22:case 21:s=q.w!=null&&q.c.b===B.F?23:24
break
case 23:s=25
return A.j(A.yY(q),$async$a3)
case 25:case 24:q.H()
return A.x(null,r)}})
return A.y($async$a3,r)},
gag(){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=this.w
if(b==null)return A.c([],t.t)
s=A.H(b.h(0,"tables"))
b=t.P
r=A.S(s,b)
for(q=A.H(this.w.h(0,"stacks")),p=q.length,o=t.N,n=t.z,m=t.t,l=A.F(s),k=l.i("v(1)"),l=l.i("r<1>"),j=0;j<q.length;q.length===p||(0,A.p)(q),++j){i=q[j]
h=i.h(0,"name")
g=A.H(i.h(0,"members"))
f=A.F(g)
f=new A.Z(g,f.i("@(1)").a(new A.kk()),f.i("Z<1,@>")).B(0,", ")
g=i.h(0,"members")
e=i.h(0,"differs")
d=A.c([A.f(["name","sheet","dtype","String"],o,o)],m)
c=A.a_(new A.r(s,k.a(new A.kl(i)),l),b)
B.b.v(d,A.H(c==null?null:J.aa(c,"columns")))
r.push(A.f(["name",h,"kind","stack","sheet",f,"ref","","members",g,"differs",e,"columns",d],o,n))}return r},
gZ(){var s=this.gag(),r=A.F(s)
return A.a_(new A.r(s,r.i("v(1)").a(new A.kj(this)),r.i("r<1>")),t.P)},
gP(){var s=this.w
return J.i(s==null?null:s.h(0,"workbook"),!0)},
bl(a){var s,r,q,p,o,n,m,l,k,j=t.P
j.a(a)
s=t.f.b(a.h(0,"then"))?j.a(a.h(0,"then")):a
r=s.h(0,"recalculate")
if(j.b(r)){q=J.as(t.j.a(r.h(0,"kept")))
j=J.i(r.h(0,"done"),1)?"eine Spalte oder Zelle":A.b(r.h(0,"done"))+" Spalten und Zellen"
if(q===0)p=""
else if(this.gP())p=" "+(q===1?"Eine braucht":""+q+" brauchen")+" die Mappe (Formeln \u203a Neu berechnen)."
else p=" "+q+" nicht berechnet (die Spalte anklicken zeigt, warum)."
return"Neu berechnet: "+j+"."+p}o=s.h(0,"run")
if(j.b(o)){n=B.b.aU(A.H(o.h(0,"not_computed")),0,new A.kf(),t.n)
m=t.g.a(o.h(0,"regions_gone"))
if(m==null)m=B.l
j=J.ad(m)
l=j.gJ(m)?"":" Achtung: Das Blatt wird jetzt anders gelesen (nicht mehr da: "+j.B(m,", ")+"); \xbbR\xfcckg\xe4ngig\xab stellt den Stand davor wieder her."
j=A.b(o.h(0,"computed"))
p=A.b(o.h(0,"formula_cells"))
k=n>0?" "+A.b(n)+" nicht berechnet.":""
return"Mappe gerechnet: "+j+" von "+p+" Formelzellen."+k+l}return"Erledigt."},
bI(a,b,c,d,e,f,g,h){return new A.h(null,null,null,t.de.a(c),t.ov.a(f),a,new A.kc(this,b),g,e,!0,b.gdm(),d,h)},
jd(a,b,c,d,e,f,g){return this.bI(a,b,c,d,e,f,g,B.c)},
jb(a,b,c,d){return this.bI(a,b,B.d,null,c,null,d,B.c)},
d2(a,b){return this.bI(a,b,B.d,null,!1,null,null,B.c)},
jc(a,b,c,d){return this.bI(a,b,B.d,null,!1,null,c,d)},
ja(a,b,c){return this.bI(a,b,B.d,null,!1,null,null,c)},
fQ(a,b,c){return this.bI(a,b,B.d,null,!1,null,c,B.c)},
kx(a){var s,r=this,q=A.S(r.gbW().a,t.j9),p=r.gbW().b
p=p==null?null:p.gjr()
if(p!=null)B.b.v(q,p)
B.b.v(q,r.gbW().d)
B.b.v(q,A.DX(r))
q=new A.kg().$1(q)
p=A.t(q)
s=A.a_(new A.r(q,p.i("v(o.E)").a(new A.kh(a)),p.i("r<o.E>")),t.q)
q=s==null
if(!q)s.r.$0()
return!q},
gbW(){var s=this.gbD()!=="read"?this.gfG():A.Kr(this.gfG())
return s},
gbD(){var s=this.r
s=s==null?null:s.h(0,"role")
return A.b(s==null?"manage":s)},
gfG(){var s,r,q,p,o,n,m,l=this
l.cr.a6(0)
if(l.w==null)s=l.r==null?B.M:A.HC(l)
else if(l.e){r=A.Hp(l)
s=r}else{if(l.f!=null)r=A.H0(l)
else switch(l.c.b.a){case 0:if(l.to!=null)r=A.HE(l)
else r=l.ap!=null&&l.cn!=null?A.FS(l):A.H6(l)
break
case 1:r=A.HX(l)
break
case 2:r=A.GZ(l)
break
case 3:r=A.I5(l)
break
default:r=null}s=r}r=A.Hu(l)
q=A.Hz(l)
p=l.w==null||l.e||l.c.b!==B.i?B.M:A.HB(l)
if(l.w==null)o=B.d
else{n=l.c.b
A:{if(B.E===n){o=A.HA(l)
break A}if(B.i===n||B.A===n){o=l.ap!=null?B.d:A.HD(l)
break A}if(B.F===n){o=B.d
break A}o=null}}m=A.S(l.ev,t.jT)
return new A.iL(r,q,p,s,o,m,l.bi>0)},
shR(a){this.ay=t.P.a(a)},
sjB(a){this.ch=t.p.a(a)},
shl(a){this.fr=t.Q.a(a)},
skr(a){this.fx=t.Q.a(a)},
sbX(a){this.k2=t.ak.a(a)},
sek(a){this.p2=t.Q.a(a)},
sdn(a){this.p3=t.Q.a(a)},
scu(a){this.ry=t.ez.a(a)},
sdB(a){this.to=t.bz.a(a)},
sdC(a){this.x1=t.Q.a(a)},
sdD(a){this.cn=t.Q.a(a)},
siV(a){this.dg=t.bG.a(a)},
sb5(a){this.dh=t.Q.a(a)},
skP(a){this.bN=t.cR.a(a)},
shm(a){this.eu=t.bN.a(a)}}
A.k9.prototype={
$1(a){return this.a.$0()},
$S:131}
A.ka.prototype={
$1(a){return this.a.aa(A.b(A.bc(a)),!0)},
$S:116}
A.ki.prototype={
$0(){var s=this.a
B.b.S(s.ev,this.b)
s.H()},
$S:0}
A.km.prototype={
$1(a){t.hU.a(a)
return this.a.bB()},
$S:114}
A.ke.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m,l
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:m=p.b
l=m.w
l=l==null?null:l.h(0,"version")
o=p.a
if(J.i(l,o.a.h(0,"version"))){s=1
break}m.db.a6(0)
m.dy=m.go=null
if(m.ap!=null){m.ap=null
m.a9("Der Verlauf hat sich inzwischen ge\xe4ndert.")}l=o.a.h(0,"by")
n=A.b(l==null?"":l)
if(n.length===0)l="Von anderer Stelle"
else l=n==="Agent"?"Vom Agenten":"Von "+n
m.a9(l+" ge\xe4ndert: "+A.bo(o.a.h(0,"what")))
s=3
return A.j(m.a3(),$async$$0)
case 3:s=m.to!=null?4:5
break
case 4:m.a9("Daten haben sich ge\xe4ndert: Vorschau neu.")
s=6
return A.j(A.fU(m),$async$$0)
case 6:case 5:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.kd.prototype={
$0(){return this.a.ao(this.b)},
$S:1}
A.kb.prototype={
$1(a){A.bc(a)
return A.u(t.N,t.z)},
$S:110}
A.kk.prototype={
$1(a){return t.P.a(a).h(0,"sheet")},
$S:108}
A.kl.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),B.b.gC(A.H(this.a.h(0,"members"))).h(0,"region"))},
$S:2}
A.kj.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),this.a.c.c)},
$S:2}
A.kf.prototype={
$2(a,b){return A.aW(a)+A.aW(t.P.a(b).h(0,"cells"))},
$S:37}
A.kc.prototype={
$0(){return this.a.aJ(this.b)},
$S:0}
A.kg.prototype={
hy(a){var s=this
return function(){var r=a
var q=0,p=1,o=[],n,m,l
return function $async$$1(b,c,d){if(c===1){o.push(d)
q=p}for(;;)switch(q){case 0:n=r.length,m=0
case 2:if(!(m<r.length)){q=4
break}l=r[m]
q=l instanceof A.h?5:7
break
case 5:q=8
return b.b=l,1
case 8:q=9
return b.h_(s.$1(l.d))
case 9:q=6
break
case 7:q=l instanceof A.O?10:11
break
case 10:q=12
return b.h_(s.$1(l.b))
case 12:case 11:case 6:case 3:r.length===n||(0,A.p)(r),++m
q=2
break
case 4:return 0
case 1:return b.c=o.at(-1),3}}}},
$1(a){return new A.cd(this.hy(t.d7.a(a)),t.h9)},
$S:103}
A.kh.prototype={
$1(a){t.q.a(a)
return a.a===this.a&&a.r!=null},
$S:54}
A.lt.prototype={
$1(a){var s=this.a,r=A.F(s)
return A.a_(new A.r(s,r.i("v(1)").a(new A.lu(a)),r.i("r<1>")),t.N)},
$S:39}
A.lu.prototype={
$1(a){return A.n(a).toLowerCase()===B.a.A(this.a).toLowerCase()},
$S:8}
A.ln.prototype={
$0(){var s=this.b
return A.b_(s,new A.lm(this.a,s,this.c))},
$S:0}
A.lm.prototype={
$0(){var s,r=this.b.y,q=this.c.b,p=q.length
if(2>=p)return A.e(q,2)
s=q[2]
if(s==="enth\xe4lt"){if(3>=p)return A.e(q,3)
q=q[3]
q.toString}else{if(3>=p)return A.e(q,3)
q=A.b(s)+" "+A.b(q[3])}r.a.j(0,this.a.a,q)
return q},
$S:0}
A.lo.prototype={
$0(){var s=this.a
return A.b_(s,new A.ll(s,this.b))},
$S:0}
A.ll.prototype={
$0(){var s=this.a.y,r=this.b.b
if(1>=r.length)return A.e(r,1)
r=r[1]
r.toString
return s.c=r},
$S:0}
A.lp.prototype={
$0(){var s=this.a
return s.k(new A.lk(s,this.b))},
$S:0}
A.lk.prototype={
$0(){return A.c6(this.a,this.b,null)},
$S:13}
A.lq.prototype={
$0(){var s=this.a
return s.k(new A.lj(s,this.b,this.c))},
$S:0}
A.lj.prototype={
$0(){var s,r=this.a,q=r.c.c
q.toString
s=this.c.b
if(2>=s.length)return A.e(s,2)
s=s[2]
s.toString
return A.c9(r,q,this.b,s)},
$S:1}
A.lz.prototype={
$3(a,b,c){var s,r,q,p,o,n,m=b.f
if(m.length===0||m==="+")return
s=a+m
m=b.r
if(m!=null)B.b.t(this.a,new A.ay(s,c,m))
for(m=b.d,r=m.length,q=s+" \u203a ",p=b.a==="book",o=0;o<m.length;m.length===r||(0,A.p)(m),++o){n=m[o]
this.$3(p?a:q,n,c)}},
$S:75}
A.lA.prototype={
$2(a,b){var s,r,q,p,o,n,m,l,k,j,i,h
t.d7.a(a)
for(s=a.length,r=this.a,q=t.r,p=0;p<a.length;a.length===s||(0,A.p)(a),++p){o=a[p]
if(o instanceof A.h)r.$3("",o,b)
if(o instanceof A.O){n=o.a===B.ax?"Ebene":b
this.$2(o.b,n)}if(o instanceof A.de&&o.d!=null)for(n=A.aR(o.a,0,q),m=J.a1(n.a),l=n.b,n=new A.a4(m,l,A.t(n).i("a4<1>")),k=o.d;n.m();){j=n.c
j=j>=0?new A.C(l+j,m.gp()):A.W(A.af())
i=j.b
j=J.a1(i.f?B.d:k.$2(-1,j.a))
h=i.a+" \u203a "
while(j.m())r.$3(h,j.gp(),"Spalte")}}},
$S:72}
A.lr.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.lv.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j
if(a.toLowerCase()===B.a.A(this.a).toLowerCase())return-1
s=B.a.az(a.toLowerCase(),A.q("[^\\p{L}\\p{N}]+",!0,!1,!0))
r=A.F(s)
q=r.i("r<1>")
p=A.S(new A.r(s,r.i("v(1)").a(new A.lw()),q),q.i("o.E"))
for(s=this.b,r=s.length,o=0,n=0;n<s.length;s.length===r||(0,A.p)(s),++n){m=s[n]
q=m.length
l=q>=5?B.a.u(m,0,q-1):m
k=B.b.bP(p,new A.lx(m))
j=B.b.bP(p,new A.ly(l))
if(k<0&&j<0)return null
o+=k>=0?k:j+1}return o},
$S:71}
A.lw.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.lx.prototype={
$1(a){return B.a.E(A.n(a),this.a)},
$S:8}
A.ly.prototype={
$1(a){return B.a.E(A.n(a),this.a)},
$S:8}
A.ls.prototype={
$2(a,b){var s,r=t.bS
r.a(a)
r.a(b)
r=a.a
s=b.a
return r!==s?B.e.a5(r,s):B.e.a5(a.b,b.b)},
$S:65}
A.kI.prototype={
$1(a){var s,r,q,p,o
if(B.a.A(a).length===0)return
s=this.a
r=s.dg
q=A.F(r)
p=t.c4
o=A.a_(new A.r(r,q.i("v(1)").a(new A.kG(a)),q.i("r<1>")),p)
if(o==null)o=A.a_(A.D1(s,a),p)
if(o==null)s.aa("Dazu gibt es hier nichts: \xbb"+a+"\xab.",!0)
else o.c.$0()},
$S:3}
A.kG.prototype={
$1(a){return t.c4.a(a).a===this.a},
$S:66}
A.kH.prototype={
$2(a,b){var s,r,q,p,o=this.a
o.siV(A.D1(o,a))
if(o.dg.length===0)o=null
else{s=A.c([],t.L)
for(o=o.dg,r=o.length,q=0;q<o.length;o.length===r||(0,A.p)(o),++q){p=o[q]
s.push(new A.C(p.a,p.b))}o=new A.cw(0,s)}return o},
$S:12}
A.li.prototype={
$0(){var s=0,r=A.z(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6
var $async$$0=A.A(function(a7,a8){if(a7===1){o.push(a8)
s=p}for(;;)switch(s){case 0:a4=n.a
a5=a4.k1
if(a5==null){s=1
break}c=a4.gjZ()
b=t.S
m=A.ap(c,0,A.aL(300,"count",b),A.F(c).c).b7(0)
l=null
p=4
c=a4.c
a=a5.a[1]
a0=a5.a[2]
a1=B.a.A(B.a.Y(B.a.A(a5.a[3]),A.q("^=",!0,!1,!1),""))
a2=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
a1=a2.b.test(a1)||B.a.q(a1,"pl.col(")?a1:A.Be(a1,a4.gah())
a2=t.z
s=7
return A.j(a4.a.$2("preview",A.f(["store",c.a,"region",a,"name",a0,"logic",a1,"rows",m],t.N,a2)),$async$$0)
case 7:k=a8
j=t.g.a(J.aa(k,"values"))
a1=a5.a[3]
if(j==null)i=null
else{i=A.u(b,a2)
for(c=A.aR(j,0,a2),a=J.a1(c.a),a0=c.b,c=new A.a4(a,a0,A.t(c).i("a4<1>"));c.m();){a2=c.c
h=a2>=0?new A.C(a0+a2,a.gp()):A.W(A.af())
g=null
f=null
e=h
g=e.a
f=e.b
a2=A.f8(m,g,b)
if(a2==null)a2=g
J.aM(i,a2,f)}i=i}l=new A.eB(a1,i,null)
p=2
s=6
break
case 4:p=3
a6=o.pop()
d=A.ae(a6)
l=new A.eB(a5.a[3],null,A.b(d))
s=6
break
case 3:s=2
break
case 6:i=a4.k1
i=i==null?null:i.a[3]
if(i!==a5.a[3]){s=1
break}a4.sbX(l)
a4.H()
case 1:return A.x(q,r)
case 2:return A.w(o.at(-1),r)}})
return A.y($async$$0,r)},
$S:1}
A.lh.prototype={
$2(a,b){var s=t.bP
return B.e.a5(s.a(a).a,s.a(b).a)},
$S:68}
A.l0.prototype={
$0(){var s=this.a
return s.k(new A.l_(s,this.b))},
$S:0}
A.l_.prototype={
$0(){var s=this.b.a
return A.c9(this.a,s[1],s[2],s[3])},
$S:1}
A.l1.prototype={
$0(){return A.D_(this.a,this.b)},
$S:0}
A.kq.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
if(p.p1===o)o=null
p.p1=o
if(p.ap!=null&&o!=="history"){p.sdD(null)
p.ap=null}s=2
return A.j(A.d9(p),$async$$0)
case 2:p.H()
return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.kZ.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.kC.prototype={
$1(a){return a==="leer"?null:B.a.A(B.a.O(a,1))},
$S:39}
A.kD.prototype={
$4(a,b,c,d){var s,r,q,p,o=this,n=null
if(b!=="leer")s=B.a.E(b,"= ")&&!B.a.q(b," und ")
else s=!0
if(s){r=o.a
r=r==null?n:B.b.q(r,o.b.$1(b))
q=r===!0}else q=o.c===b
r=d===0?0:c/d
p=q?"Abw\xe4hlen":"Dazunehmen: auch diese Zeilen zeigen"
return new A.h(n,r,n,B.d,n,a,new A.kF(o.d,s,o.c,b,o.e,o.a,q,o.b),p,q,!0,n,A.b(c),B.c)},
$S:69}
A.kF.prototype={
$0(){var s=this,r=s.a
return A.b_(r,new A.kE(s.b,s.c,s.d,r,s.e,s.f,s.r,s.w))},
$S:0}
A.kE.prototype={
$0(){var s,r,q,p,o=this
if(!o.a){s=o.c
r=o.e
q=o.d.y
if(o.b===s)q.a.S(0,r)
else q.a.j(0,r,s)
return}s=A.c([],t.o)
r=o.f
if(r!=null)B.b.v(s,r)
r=o.w
q=o.c
if(o.r)B.b.S(s,r.$1(q))
else B.b.t(s,r.$1(q))
r=s.length
q=o.e
p=o.d.y
if(r===0)p.a.S(0,q)
else p.a.j(0,q,A.Ko(s))},
$S:0}
A.ku.prototype={
$2(a,b){A.aW(a)
t.P.a(b)
return A.aW(b.h(0,"n"))>a?A.aW(b.h(0,"n")):a},
$S:37}
A.kv.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.kw.prototype={
$1(a){return B.a.q(A.b(t.P.a(a).h(0,"value")).toLowerCase(),this.a)},
$S:2}
A.kx.prototype={
$1(a){var s=this.a
return A.b_(s,new A.kt(s,a))},
$S:3}
A.kt.prototype={
$0(){return this.a.y2=this.b},
$S:0}
A.ky.prototype={
$0(){var s=this.a
return A.b_(s,new A.ks(s,this.b))},
$S:0}
A.ks.prototype={
$0(){return this.a.y.a.S(0,this.b)},
$S:0}
A.kz.prototype={
$1(a){return!J.i(t.P.a(a).h(0,"n"),0)},
$S:2}
A.kA.prototype={
$1(a){return!J.i(t.P.a(a).h(0,"n"),0)},
$S:2}
A.kB.prototype={
$0(){var s=this.a
return A.b_(s,new A.kr(s,this.b))},
$S:0}
A.kr.prototype={
$0(){return this.a.y.a.S(0,this.b)},
$S:0}
A.kX.prototype={
$1(a){var s,r=t.s,q=A.c([],r),p=A.f8(this.a,a,t.P)
if(p!=null){s=p.h(0,"by")
B.b.v(q,A.c([A.b(s==null?"":s),A.kn(p.h(0,"at"))],r))}return new A.r(q,t.k.a(new A.kY()),t.D).B(0,", ")},
$S:31}
A.kY.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.kW.prototype={
$1(a){var s,r="what"
t.P.a(a)
switch(a.h(0,"kind")){case"undo":s="Zur\xfcckgenommen: "+A.bo(a.h(0,r))
break
case"redo":s="Wiederholt: "+A.bo(a.h(0,r))
break
case"restore":s="Version \xbb"+B.a.Y(A.b(a.h(0,r)),"version ","")+"\xab wiederhergestellt"
break
case"outside":s="Dateien von au\xdfen \xfcbernommen"
break
default:s=A.bo(a.h(0,r))
break}return s},
$S:4}
A.kQ.prototype={
$0(){var s=this.b
return s.k(new A.kP(this.a,s))},
$S:0}
A.kP.prototype={
$0(){var s=this.a
return this.b.M("redo",A.f(["steps",s.b+1],t.N,t.z),new A.kK(s))},
$S:6}
A.kK.prototype={
$1(a){var s,r
t.P.a(a)
s=this.a
r=s.b
return r===0?"Wiederholt: "+A.bo(s.a):""+(r+1)+" Schritte wiederholt."},
$S:4}
A.kR.prototype={
$0(){var s=this.a
return s.k(new A.kO(s))},
$S:0}
A.kO.prototype={
$0(){return A.dT(this.a,null,null)},
$S:1}
A.kS.prototype={
$0(){var s=this.b
return s.k(new A.kN(this.a,s))},
$S:0}
A.kN.prototype={
$0(){return A.dT(this.b,this.a.a+1,null)},
$S:1}
A.kT.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.kU.prototype={
$0(){var s=this.a
return s.k(new A.kM(s))},
$S:0}
A.kM.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m,l,k
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:l=p.a
s=3
return A.j(l.b.aR("Name der Version (z. B. \xbbMonatsende\xab): Sie bleibt, auch wenn alte Schritte gehen."),$async$$0)
case 3:k=b
if(k==null||B.a.A(k).length===0){s=1
break}o=A.u(t.N,t.z)
o.j(0,"store",l.c.a)
n=B.a.A(k)
o.j(0,"name",n)
m=l.aT
if(m!=null)o.j(0,"by",m)
s=4
return A.j(l.T("mark",o),$async$$0)
case 4:l.a9("Version \xbb"+n+"\xab gespeichert.")
s=5
return A.j(l.a3(),$async$$0)
case 5:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.kV.prototype={
$0(){var s=this.a
return s.k(new A.kL(s,this.b))},
$S:0}
A.kL.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.j(o.b.au("Version \xbb"+A.b(n.h(0,"name"))+"\xab wiederherstellen? Die Daten sind danach wie zu dieser Version; \xbbR\xfcckg\xe4ngig\xab nimmt das zur\xfcck."),$async$$0)
case 3:if(!b){s=1
break}s=4
return A.j(o.M("restore",A.f(["name",n.h(0,"name")],t.N,t.z),new A.kJ(n)),$async$$0)
case 4:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.kJ.prototype={
$1(a){t.P.a(a)
return"Version \xbb"+A.b(this.a.h(0,"name"))+"\xab wiederhergestellt."},
$S:4}
A.l6.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.lf.prototype={
$1(a){var s=0,r=A.z(t.H),q=this
var $async$$1=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:s=2
return A.j(q.a.M("undo",A.f(["steps",a],t.N,t.z),new A.lg(a,q.b)),$async$$1)
case 2:return A.x(null,r)}})
return A.y($async$$1,r)},
$S:73}
A.lg.prototype={
$1(a){var s
t.P.a(a)
s=this.a
return s===1?"Zur\xfcckgenommen: "+A.bo(J.k8(this.b)):""+s+" Schritte zur\xfcckgenommen (\xbbWiederholen\xab holt sie wieder)."},
$S:4}
A.l7.prototype={
$0(){return this.a.k(new A.l5(this.b,this.c))},
$S:0}
A.l5.prototype={
$0(){return this.a.$1(this.b-1)},
$S:1}
A.l8.prototype={
$0(){return this.a.k(new A.l4(this.b,this.c))},
$S:0}
A.l4.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.l9.prototype={
$0(){var s=this.a
return s.k(new A.l3(s))},
$S:0}
A.l3.prototype={
$0(){return A.dT(this.a,null,null)},
$S:1}
A.la.prototype={
$0(){var s=this.a
return s.k(new A.l2(s,this.b,this.c))},
$S:0}
A.l2.prototype={
$0(){return A.dT(this.a,this.b,A.n(this.c.h(0,"name")))},
$S:1}
A.lb.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.lc.prototype={
$1(a){A.ac(a)},
$S:19}
A.le.prototype={
$1(a){var s=A.f8(this.a,a,t.S)
if(s==null)s=a
if(typeof s!=="number")return s.cL()
return new A.cX(A.b(s+1),null,!1,null)},
$S:61}
A.ld.prototype={
$2(a,b){var s,r,q,p,o=this,n=null,m=o.a
if(!(a>=0&&a<m.length))return A.e(m,a)
m=m[a]
s=o.b
if(!(b>=0&&b<s.length))return A.e(s,b)
r=m.h(0,s[b])
m=A.f8(o.c,a,t.S)
if(m==null)m=a
if(!(b<s.length))return A.e(s,b)
q=new A.C(m,s[b])
s=A.aB(r)
m=o.d
p=m.U(q)?B.ab:B.z
if(m.U(q)){m=m.h(0,q)
m="vorher: "+A.b(m==null?"leer":m)}else m=n
return new A.b6(s,typeof r=="number",p,n,m,n,n,n,n)},
$S:33}
A.of.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),this.a.c.c)},
$S:2}
A.od.prototype={
$2(a,b){var s=this.a,r=A.F(s)
return A.a_(new A.r(s,r.i("v(1)").a(new A.oe(a,b)),r.i("r<1>")),t.jh)},
$S:77}
A.oe.prototype={
$1(a){var s=this.a,r=t.jh.a(a).b.a,q=!1
if(s>=r[0])if(s<=r[2]){s=this.b
s=s>=r[1]&&s<=r[3]}else s=q
else s=q
return s},
$S:78}
A.o9.prototype={
$1(a){var s=this.a
return s.k(new A.o8(s,this.b,this.c,a))},
$S:3}
A.o8.prototype={
$0(){var s,r=this,q=r.a,p=r.b.h(0,"name"),o=r.d
if(B.a.E(o,"=")){o=B.a.O(o,1)
s=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
o="="+(s.b.test(o)||B.a.q(o,"pl.col(")?o:A.Be(o,q.gah()))}else o=A.hC(o,null)
s=t.N
return q.dT("set_cells",A.f(["sheet",p,"cells",A.c([A.f(["cell",r.c,"value",o],s,t.X)],t.ke)],s,t.z))},
$S:6}
A.ob.prototype={
$1(a){return this.a.h(0,a)},
$S:79}
A.oc.prototype={
$2(a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=this,a2=null
if(a1.a.U(new A.C(a3,a4)))return a2
s=a1.b.h(0,new A.C(a3,a4))
r=s==null
if(r)q=B.a3
else{p=t.Y.a(a1.c.h(0,A.b(J.aa(s,4))))
q=p==null?B.a3:p}o=a1.d.$2(a3,a4)
p=o==null
n=p?a2:o.b
m=r?"":A.b(J.aa(s,2))
l=a1.e.h(0,new A.C(a3,a4))
k=J.i(q.h(0,"bold"),!0)
j=J.i(q.h(0,"italic"),!0)
i=A.a3(q.h(0,"fill"))
h=A.a3(q.h(0,"color"))
g=A.a3(q.h(0,"align"))
if(g==null){g=A.q("^-?[\\d.,]+%?$",!0,!1,!1)
g=g.b.test(m)?"right":a2}f=l==null
e=f?a2:l.a
if(e==null)e=1
f=f?a2:l.b
if(f==null)f=1
d=p?a2:B.aC.h(0,o.a.h(0,"kind"))
if(n==null)c=""
else{c=n.a
b=a3===c[0]?"t":""
a=a3===c[2]?"b":""
a0=a4===c[1]?"l":""
c=a4===c[3]?"r":""
c=b+a+a0+c}r=!r&&J.aa(s,3)!=null
b=J.i(a1.f,new A.C(a3,a4))
if(p)p=a2
else{p=o.a
a=p.h(0,"kind")
a0=B.C.h(0,a)
a=a0==null?A.b(a):a0
p=a+" "+A.b(p.h(0,"name"))}return new A.du(m,k,j,i,h,g,e,f,d,c,r,b,p,new A.o6(a1.r,a3,a4))},
$S:80}
A.o6.prototype={
$0(){var s=this.a
s.go=new A.C(this.b,this.c)
s.H()},
$S:0}
A.oa.prototype={
$0(){var s=this.b
return s.k(new A.o7(this.a,s))},
$S:0}
A.o7.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.b
p.fy=q.a.a+600
s=2
return A.j(A.jb(p),$async$$0)
case 2:p.H()
return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.os.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),this.a.c.c)},
$S:2}
A.ot.prototype={
$0(){return A.jf(this.a)},
$S:1}
A.ol.prototype={
$1(a){var s
t.P.a(a)
s=this.a.a
return"Tabelle "+s[1]+" erstellt: "+s[3]+"!"+s[2]+"."},
$S:4}
A.om.prototype={
$1(a){var s=this.a,r=this.b.a,q=A.H1(s,a,r[3])
s.f=new A.d3([r[0],r[1],q.b,q.a])
s.H()},
$S:3}
A.on.prototype={
$0(){var s=this.a,r=this.b.a,q=r[3],p=r[2]
s.f=new A.d3([!r[0],r[1],p,q])
s.H()},
$S:0}
A.oo.prototype={
$1(a){var s=this.a,r=this.b.a,q=r[3],p=r[2]
s.f=new A.d3([r[0],A.ji(s,a),p,q])
s.H()},
$S:3}
A.op.prototype={
$0(){var s=this.a
s.f=null
s.H()},
$S:0}
A.oq.prototype={
$0(){var s=this.a
return s.k(A.H2(s))},
$S:0}
A.uk.prototype={
$0(){var s=0,r=A.z(t.H),q=1,p=[],o=this,n,m,l,k,j,i,h
var $async$$0=A.A(function(a,b){if(a===1){p.push(b)
s=q}for(;;)switch(s){case 0:q=3
m=o.b
l=o.a
k=o.c
s=6
return A.j(m.T("rows",A.f(["store",l.c,"region",l.b,"expand",A.v7(m),"view",l.a,"offset",k*300,"limit",300],t.N,t.z)),$async$$0)
case 6:n=b
j=m.c
if(j.a==l.c&&j.c==l.b&&m.Q.q(0,k)){m.z.j(0,k,new A.C(A.H(J.aa(n,"rows")),J.bm(t.j.a(J.aa(n,"index")),t.S)))
A.DO(m,n)}q=1
s=5
break
case 3:q=2
h=p.pop()
o.b.Q.S(0,o.c)
s=5
break
case 2:s=1
break
case 5:o.b.H()
return A.x(null,r)
case 1:return A.w(p.at(-1),r)}})
return A.y($async$$0,r)},
$S:1}
A.uj.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:q.a.$0()
p=q.b
s=2
return A.j(A.cJ(p),$async$$0)
case 2:p.H()
return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.uJ.prototype={
$1(a){var s,r,q
t.P.a(a)
s=A.bZ(this.b)
r=this.c
q=r===1?"Wert ist":"Werte sind"
return"Spalte "+this.a+" ist jetzt "+s+"; "+(""+r+" "+q)+" leer."},
$S:4}
A.uK.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" ist jetzt "+this.b+"."},
$S:4}
A.ui.prototype={
$1(a){t.P.a(a)
return this.a+"."},
$S:4}
A.oz.prototype={
$2(a,b){var s,r
t.P.a(a)
s=this.a
r=this.b
return s.M("set_column",A.f(["region",s.c.c,"name",r,"set",a],t.N,t.z),new A.oA(r,b))},
$S:38}
A.oA.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": "+this.b+"."},
$S:4}
A.ox.prototype={
$0(){var s=this
return s.b.k(new A.ow(s.a,s.c,s.d))},
$S:0}
A.ow.prototype={
$0(){var s=this.a
return this.b.$2(A.f(["align",J.i(this.c.h(0,"align"),s.b)?null:s.b],t.N,t.z),s.a)},
$S:1}
A.oy.prototype={
$0(){return this.a.k(new A.ov(this.b,this.c))},
$S:0}
A.ov.prototype={
$0(){return this.a.$2(A.f(["wrap",!J.i(this.b.h(0,"wrap"),!0)||null],t.N,t.z),"Textumbruch")},
$S:1}
A.uw.prototype={
$2(a,b){var s,r,q,p,o=t.P
o.a(a)
s=this.a
r=s.c
q=this.b
o=A.S(this.c,o)
o.push(a)
p=t.N
return s.M("set_column",A.f(["region",r.c,"name",q,"set",A.f(["rules",o],p,t.p)],p,t.z),new A.ux(q,b))},
$S:38}
A.ux.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": "+this.b+"."},
$S:4}
A.uy.prototype={
$3(a,b,c){var s=0,r=A.z(t.H),q,p=this,o,n,m
var $async$$3=A.A(function(d,e){if(d===1)return A.w(e,r)
for(;;)switch(s){case 0:s=3
return A.j(p.a.b.a4(a,""),$async$$3)
case 3:m=e
if(m==null||B.a.A(m).length===0){s=1
break}o=B.a.A(m)
n=A.eO(o)
if(n==null)n='"'+A.a6(o,'"','""')+'"'
s=4
return A.j(p.b.$2(A.f(["kind","when","when","=[@"+p.c+"]"+b+A.b(n),"fill","#ffc7ce","color","#9c0006"],t.N,t.z),c+" "+o+" hervorgehoben"),$async$$3)
case 4:case 1:return A.x(q,r)}})
return A.y($async$$3,r)},
$S:82}
A.uz.prototype={
$0(){return this.a.k(new A.uv(this.b))},
$S:0}
A.uv.prototype={
$0(){return this.a.$2(A.f(["kind","bar","fill","#9ecae1"],t.N,t.z),"Datenbalken")},
$S:1}
A.uA.prototype={
$0(){return this.a.k(new A.uu(this.b))},
$S:0}
A.uu.prototype={
$0(){return this.a.$2(A.f(["kind","scale","colors",A.c(["#f8696b","#ffeb84","#63be7b"],t.s)],t.N,t.z),"Farbskala rot\u2013gelb\u2013gr\xfcn")},
$S:1}
A.uB.prototype={
$0(){return this.a.k(new A.ut(this.b))},
$S:0}
A.ut.prototype={
$0(){return this.a.$3("Zellen hervorheben, die gr\xf6\xdfer sind als:",">","gr\xf6\xdfer als")},
$S:1}
A.uC.prototype={
$0(){return this.a.k(new A.us(this.b))},
$S:0}
A.us.prototype={
$0(){return this.a.$3("Zellen hervorheben, die kleiner sind als:","<","kleiner als")},
$S:1}
A.uD.prototype={
$0(){return this.a.k(new A.ur(this.b))},
$S:0}
A.ur.prototype={
$0(){return this.a.$3("Zellen hervorheben, die gleich sind:","=","gleich")},
$S:1}
A.uE.prototype={
$0(){return this.a.k(new A.uq(this.b))},
$S:0}
A.uq.prototype={
$0(){return this.a.$2(A.f(["kind","duplicate","fill","#ffc7ce","color","#9c0006"],t.N,t.z),"doppelte Werte hervorgehoben")},
$S:1}
A.uF.prototype={
$0(){return this.a.k(new A.up(this.b))},
$S:0}
A.up.prototype={
$0(){return this.a.$2(A.f(["kind","top","n",10,"fill","#c6efce","color","#006100"],t.N,t.z),"obere 10 hervorgehoben")},
$S:1}
A.uG.prototype={
$0(){return this.a.k(new A.uo(this.b))},
$S:0}
A.uo.prototype={
$0(){return this.a.$2(A.f(["kind","top","n",10,"bottom",!0,"fill","#ffc7ce","color","#9c0006"],t.N,t.z),"untere 10 hervorgehoben")},
$S:1}
A.uH.prototype={
$0(){var s=this.a
return s.k(new A.un(s,this.b,this.c))},
$S:0}
A.un.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:s=3
return A.j(p.a.b.a4("Neue Regel: eine Formel der Zeile; wo sie WAHR ergibt, wird die Zelle hervorgehoben (z. B. =[@"+p.b+"]>1000):","="),$async$$0)
case 3:n=b
if(n==null||B.a.A(B.a.Y(B.a.A(n),"=","")).length===0){s=1
break}o=B.a.A(n)
s=4
return A.j(p.c.$2(A.f(["kind","when","when",o,"fill","#fff2cc","bold",!0],t.N,t.z),"Regel "+o),$async$$0)
case 4:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.uI.prototype={
$0(){var s=this.a
return s.k(new A.um(s,this.b))},
$S:0}
A.um.prototype={
$0(){var s=this.a,r=this.b,q=t.N
return s.M("set_column",A.f(["region",s.c.c,"name",r,"set",A.f(["rules",null],q,t.b)],q,t.z),new A.ul(r))},
$S:6}
A.ul.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": keine Regeln mehr."},
$S:4}
A.p1.prototype={
hD(a){var s=0,r=A.z(t.H),q=this,p,o,n,m,l,k
var $async$$1=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:m=t.N
l=t.z
k=A.aY(q.a,m,l)
k.v(0,a)
k.hr(0,new A.p2())
p=q.b
o=p.c
n=q.c
s=2
return A.j(p.M("set_column",A.f(["region",o.c,"name",n,"set",A.f(["check",k.a===0?null:k],m,t.Q)],m,l),new A.p3(k,n)),$async$$1)
case 2:if(c!=null&&p.rx>0){m=p.rx
l=m===1?"Zeile verst\xf6\xdft":"Zeilen versto\xdfen"
p.a9(""+m+" "+l+" schon jetzt gegen eine Regel: Sie sind rot umrandet.")}return A.x(null,r)}})
return A.y($async$$1,r)},
$1(a){return this.hD(t.P.a(a))},
$S:32}
A.p2.prototype={
$2(a,b){A.n(a)
return b==null||J.i(b,!1)},
$S:60}
A.p3.prototype={
$1(a){var s,r
t.P.a(a)
s=this.a
r=this.b
return s.a===0?"Spalte "+r+" hat keine Regel mehr.":"Regel f\xfcr "+r+": "+A.EM(s)+"."},
$S:4}
A.oW.prototype={
$0(){return this.a.k(new A.oU(this.b,this.c))},
$S:0}
A.oU.prototype={
$0(){return this.a.$1(A.f(["required",!J.i(this.b.h(0,"required"),!0)],t.N,t.z))},
$S:1}
A.oX.prototype={
$0(){return this.a.k(new A.oT(this.b,this.c))},
$S:0}
A.oT.prototype={
$0(){return this.a.$1(A.f(["unique",!J.i(this.b.h(0,"unique"),!0)],t.N,t.z))},
$S:1}
A.oY.prototype={
$0(){var s=this,r=s.a
return r.k(new A.oS(r,s.b,s.c,s.d))},
$S:0}
A.oS.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m,l,k
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:m=p.a
l=A.c([],t.s)
k=p.c
if(k.h(0,"min")!=null)l.push(A.b(k.h(0,"min")))
if(k.h(0,"max")!=null)l.push("bis "+A.b(k.h(0,"max")))
s=3
return A.j(m.b.a4("Erlaubte Werte von "+p.b+" (z. B. \xbb0 bis 100\xab, \xbbab 0\xab, \xbbbis 2026-12-31\xab):",B.b.B(l," ")),$async$$0)
case 3:o=b
if(o==null){s=1
break}n=A.q("^\\s*(?:ab\\s+)?([^\\s]+)?\\s*(?:bis\\s+([^\\s]+))?\\s*$",!0,!1,!1).W(B.a.A(o))
if(n==null){q=m.aa("\xbb"+o+"\xab ist kein Bereich: z. B. \xbb0 bis 100\xab.",!0)
s=1
break}m=new A.oV()
l=n.b
if(1>=l.length){q=A.e(l,1)
s=1
break}k=m.$1(l[1])
if(2>=l.length){q=A.e(l,2)
s=1
break}s=4
return A.j(p.d.$1(A.f(["min",k,"max",m.$1(l[2])],t.N,t.z)),$async$$0)
case 4:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.oV.prototype={
$1(a){var s,r=a==null?null:A.eO(a)
A:{if(r==null){s=a
break A}if(r===B.f.aX(r)&&Math.abs(r)<1e15){s=B.f.aj(r)
break A}s=r
break A}return s},
$S:85}
A.oZ.prototype={
$0(){var s=this,r=s.a
return r.k(new A.oR(r,s.b,s.c,s.d))},
$S:0}
A.oR.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m,l,k,j
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:l=t.s
k=A.c([],l)
j=t.g.a(p.c.h(0,"among"))
j=J.a1(j==null?B.B:j)
while(j.m())k.push(A.b(j.gp()))
s=3
return A.j(p.a.b.a4("Erlaubte Werte von "+p.b+", mit Komma getrennt:",B.b.B(k,", ")),$async$$0)
case 3:o=b
if(o==null){s=1
break}l=A.c([],l)
for(k=o.split(","),j=k.length,n=0;n<j;++n){m=B.a.A(k[n])
if(m.length!==0)l.push(m)}s=4
return A.j(p.d.$1(A.f(["among",l.length===0?null:l],t.N,t.z)),$async$$0)
case 4:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.p_.prototype={
$0(){var s=this.a
return s.k(new A.oQ(s,this.b,this.c))},
$S:0}
A.oQ.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:o=p.b.h(0,"when")
s=3
return A.j(p.a.b.a4("Regel als Formel der Zeile, die WAHR ergibt, wo die Zeile stimmt (z. B. =menge<=bestand):",A.b(o==null?"=":o)),$async$$0)
case 3:n=b
if(n==null){s=1
break}o=B.a.A(n)
s=4
return A.j(p.c.$1(A.f(["when",B.a.Y(o,A.q("^=\\s*$",!0,!1,!1),"").length===0?null:o],t.N,t.z)),$async$$0)
case 4:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.p0.prototype={
$0(){var s=this.a
return s.k(new A.oP(s,this.b))},
$S:0}
A.oP.prototype={
$0(){var s=this.a,r=this.b,q=t.N
return s.M("set_column",A.f(["region",s.c.c,"name",r,"set",A.f(["check",null],q,t.b)],q,t.z),new A.oO(r))},
$S:6}
A.oO.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" hat keine Regel mehr."},
$S:4}
A.v8.prototype={
$1(a){var s
t.P.a(a)
if(J.i(a.h(0,"name"),this.a))s=a.h(0,"logic")!=null||a.h(0,"expr")!=null||J.i(a.h(0,"derived"),!0)
else s=!1
return s},
$S:2}
A.v6.prototype={
$0(){return A.bU(this.a)},
$S:13}
A.ub.prototype={
$1(a){return"\xbb"+A.b(t.P.a(a).h(0,"name"))+"\xab"},
$S:4}
A.oB.prototype={
$1(a){t.P.a(a)
return J.i(a.h(0,"name"),this.a)&&a.h(0,"derived")!=null},
$S:2}
A.ou.prototype={
$1(a){var s
t.P.a(a)
s=a.h(0,"recalculate")!=null?this.b.bl(a):""
return"Spalte "+this.a+" angelegt. "+s},
$S:4}
A.v5.prototype={
$1$at(a){return A.dB(this.a,a)},
$0(){return this.$1$at(null)},
$S:172}
A.tC.prototype={
$1(a){t.P.a(a)
return"PivotTable \xbb"+this.a.a+"\xab angelegt: Felder anhaken (Text kommt in \xbbZeilen\xab, Zahlen in \xbbWerte\xab) oder in die Bereiche ziehen. Ein Doppelklick auf ihren Reiter benennt sie um."},
$S:4}
A.ud.prototype={
$1(a){t.P.a(a)
return J.i(a.h(0,"dtype"),"String")&&a.h(0,"logic")==null},
$S:2}
A.uY.prototype={
$1(a){var s=A.q("(^|_)(id|nr|nummer|no|number|jahr|year|monat|month|plz)$",!1,!1,!1)
return s.b.test(a)},
$S:8}
A.uZ.prototype={
$4(a,b,c,d){var s,r,q
t.P.a(c)
t.Q.a(d)
s=t.N
r=A.u(s,t.z)
r.j(0,"source",this.a)
r.j(0,"group",A.c([a],t.s))
if(d!=null)r.j(0,"every",d)
q=this.b
r.j(0,"values",A.c([A.f(["name",A.ci("sum",B.b.gC(q)),"column",B.b.gC(q),"how","sum"],s,s)],t.gm))
r.j(0,"sort",A.c([A.f(["column",b,"desc",b!==a],s,t.K)],t.ic))
r.j(0,"chart",c)
return r},
$3(a,b,c){return this.$4(a,b,c,null)},
$S:87}
A.uV.prototype={
$1(a){var s=this,r=s.b,q=t.aY.a(a).a
return!s.a.q(0,A.b(r.c.a)+"|"+s.c+"|"+q[0])&&!s.d.q(0,A.ji(r,q[2]).toLowerCase())},
$S:88}
A.uW.prototype={
$0(){var s=this.b
return s.k(new A.uU(this.a,s))},
$S:0}
A.uU.prototype={
$0(){var s=this.a
return A.cI(this.b,s.b,s.a)},
$S:1}
A.uX.prototype={
$0(){var s=this.b
s.bd("suggestions",A.b(s.c.a)+"|"+this.c+"|"+this.a.c,!0)
s.H()},
$S:0}
A.oL.prototype={
$1(a){return t.c0.a(a).b===this.a.h(0,"kind")},
$S:89}
A.oM.prototype={
$1(a){var s,r=A.q("^(\\d{4})-(\\d{2})-(\\d{2})",!0,!1,!1),q=a==null,p=r.W(A.b(q?"":a))
if(p==null)return q||J.i(a,"")?"(leer)":A.aB(a)
r=this.a
q=J.ce(r)
if(q.N(r,"year")){r=p.b
if(1>=r.length)return A.e(r,1)
r=r[1]
r.toString}else{r=q.N(r,"month")
q=p.b
s=q.length
if(r){if(2>=s)return A.e(q,2)
r=A.b(q[2])+"."+A.b(q[1])}else{if(3>=s)return A.e(q,3)
r=A.b(q[3])+"."+A.b(q[2])+"."+A.b(q[1])}}return r},
$S:15}
A.oN.prototype={
$1(a){return typeof a=="number"?a:0/0},
$S:91}
A.tD.prototype={
$2(a,b){var s
A.n(a)
s=!0
if(b!=null)if(!(t.j.b(b)&&J.cP(b)))s=typeof b=="string"&&b.length===0
return s},
$S:60}
A.tE.prototype={
$1(a){return"PivotTable neu berechnet. "+this.a.bl(t.P.a(a))},
$S:4}
A.v3.prototype={
$1(a){var s=this.a
return s.k(new A.v4(s,this.b,t.Q.a(a)))},
$S:92}
A.v4.prototype={
$0(){var s=A.aY(this.b,t.N,t.z)
s.j(0,"chart",this.c)
return A.bT(this.a,s)},
$S:1}
A.v_.prototype={
$0(){var s=this.b
return this.a.$1(A.f(["kind","bar","x",s.gC(s),"y",this.c],t.N,t.z))},
$S:0}
A.v0.prototype={
$0(){var s=this.b
return this.a.$1(A.f(["kind","line","x",s.gC(s),"y",this.c],t.N,t.z))},
$S:0}
A.v1.prototype={
$0(){return this.a.$1(A.f(["kind","spread","y",this.b],t.N,t.z))},
$S:0}
A.v2.prototype={
$0(){return this.a.$1(null)},
$S:0}
A.tX.prototype={
$1(a){var s=this.a,r=A.F(s)
r=A.a_(new A.r(s,r.i("v(1)").a(new A.tY(a)),r.i("r<1>")),t.P)
return A.H(r==null?null:J.aa(r,"columns"))},
$S:93}
A.tY.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.u0.prototype={
$1(a){var s,r,q,p=A.c([],t.s)
for(s=this.a.$1(a),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q)p.push(A.n(s[q].h(0,"name")))
return p},
$S:94}
A.u2.prototype={
$1(a){var s=this.a
return s.k(new A.u3(s,this.b,t.P.a(a)))},
$S:24}
A.u3.prototype={
$0(){var s=A.aY(this.b,t.N,t.z)
s.v(0,this.c)
return A.bT(this.a,s)},
$S:1}
A.tZ.prototype={
$1(a){var s,r,q,p,o=A.C1(this.a,t.N)
for(s=this.b,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q)o.t(0,A.b(s[q].h(0,"name")))
if(!o.q(0,a))return a
for(s=a+"_",p=2;;++p){r=s+p
if(!o.q(0,r))return r}},
$S:9}
A.tH.prototype={
$1(a){var s,r,q,p,o,n,m,l=this
if(B.b.q(l.a,a)){s=l.b
s=s.q(s,a)}else s=!0
if(s)return
s=t.N
r=A.u(s,t.z)
q=l.b
s=A.S(q,s)
s.push(a)
r.j(0,"group",s)
s=A.c([],t.t)
for(p=l.d,o=p.length,n=0;n<p.length;p.length===o||(0,A.p)(p),++n){m=p[n]
if(!J.i(m.h(0,"column"),a)||J.i(m.h(0,"how"),"count"))s.push(m)}r.j(0,"values",s)
if(q.gl(0)===0)r.j(0,"sort",null)
l.c.$1(r)},
$S:3}
A.tI.prototype={
$1(a){var s,r,q,p,o,n=this,m=a==="#"
if(!m)if(B.b.q(n.a,a)){s=n.b
s=s.q(s,a)}else s=!0
else s=!1
if(s)return
s=t.N
r=A.u(s,t.z)
q=n.d
p=A.S(q,t.P)
o=n.e
p.push(m?A.f(["name",o.$1(A.ci("count",null)),"how","count"],s,s):A.f(["name",o.$1(A.ci("sum",a)),"column",a,"how","sum"],s,s))
r.j(0,"values",p)
if(n.b.gl(0)===0&&q.length===0)r.j(0,"sort",null)
n.c.$1(r)},
$S:3}
A.u1.prototype={
$1(a){var s,r,q,p,o,n=A.c([],t.s)
for(s=this.b,r=s.$ti,s=new A.R(s,s.gl(0),r.i("R<I.E>")),r=r.i("I.E");s.m();){q=s.d
if(q==null)q=r.a(q)
if(q!==a)n.push(q)}s=A.c([],t.t)
for(r=this.c,q=r.length,p=0;p<r.length;r.length===q||(0,A.p)(r),++p){o=r[p]
if(!J.i(o.h(0,"column"),a))s.push(o)}return this.a.$1(A.f(["group",n,"values",s],t.N,t.z))},
$S:3}
A.u_.prototype={
$1(a){var s,r="name",q="column"
t.P.a(a)
if(a.h(0,"expr")!=null||J.i(a.h(0,"how"),"count"))s=A.b(a.h(0,r))
else if(J.i(a.h(0,r),A.ci(A.b(a.h(0,"how")),a.h(0,q))))s=A.b(a.h(0,r))
else{s=J.i(a.h(0,r),a.h(0,q))?"":A.b(a.h(0,r))+": "
s+=A.ci(A.b(a.h(0,"how")),a.h(0,q))}return s},
$S:4}
A.tJ.prototype={
$1(a){return B.b.q(B.L,t.P.a(a).h(0,"dtype"))},
$S:2}
A.tK.prototype={
$1(a){return J.i(t.P.a(a).h(0,"dtype"),"String")},
$S:2}
A.tL.prototype={
$1(a){return this.a.$1(A.f(["source",a,"join",null,"group",null,"values",null,"filter",null,"filter_text",null,"sort",null],t.N,t.z))},
$S:3}
A.tP.prototype={
$1(a){var s,r,q,p,o,n,m,l=this
if(a.length===0)return l.a.$1(A.f(["join",null],t.N,t.z))
s=l.b
r=s.$1(a)
q=s.$1(l.c.h(0,"source"))
s=J.ad(r)
p=A.F(q)
o=t.N
n=A.a_(new A.r(q,p.i("v(1)").a(s.gjI(r)),p.i("r<1>")),o)
p=n==null
m=p?B.b.gC(q):n
l.a.$1(A.f(["join",A.f(["table",a,"on",A.c([A.c([m,p?s.gC(r):n],t.s)],t.E)],o,t.K)],o,t.z))},
$S:3}
A.tQ.prototype={
$1(a){var s=t.N,r=t.z,q=A.aY(this.b,s,r),p=this.c
q.j(0,"on",A.c([A.c([a,p.$ti.y[1].a(J.aa(p.a,1))],t.s)],t.E))
return this.a.$1(A.f(["join",q],s,r))},
$S:3}
A.tR.prototype={
$1(a){var s=t.N,r=t.z,q=A.aY(this.b,s,r),p=this.c
q.j(0,"on",A.c([A.c([p.$ti.y[1].a(J.aa(p.a,0)),a],t.s)],t.E))
return this.a.$1(A.f(["join",q],s,r))},
$S:3}
A.tT.prototype={
$1(a){var s,r,q
try{this.a.$1(A.f(["filter",A.K4(a,this.b),"filter_text",B.a.A(a)],t.N,t.z))}catch(r){q=A.ae(r)
if(t.lW.b(q)){s=q
this.c.aa(s.geE(),!0)}else throw r}},
$S:3}
A.tS.prototype={
$2(a,b){return A.Bt(a,b,new A.ij(this.a,B.c0,B.N,this.b.gds().d))},
$S:12}
A.tU.prototype={
$0(){var s,r,q=this,p=null,o=q.a,n=A.n(o.h(0,"name")),m=B.b.q(B.L,o.h(0,"dtype"))
o=q.b
s=o.q(o,n)||B.b.aO(q.c,new A.tF(n))
o=s?"\u2611":"\u2610"
if(s)r="Haken weg: aus \xbbZeilen\xab und \xbbWerte\xab nehmen"
else r=m?"Anhaken: in \xbbWerte\xab, als Summe. Oder in \xbbZeilen\xab ziehen.":"Anhaken: in \xbbZeilen\xab, eine Zeile je Wert. Oder in \xbbWerte\xab ziehen."
return new A.h("field."+n,p,n,B.d,p,o+" "+n,new A.tG(s,q.d,n,m,q.e,q.f),r,s,!1,p,p,B.c)},
$S:21}
A.tF.prototype={
$1(a){return J.i(t.P.a(a).h(0,"column"),this.a)},
$S:2}
A.tG.prototype={
$0(){var s,r=this
if(r.a)s=r.b.$1(r.c)
else{s=r.c
s=r.d?r.e.$1(s):r.f.$1(s)}return s},
$S:0}
A.tV.prototype={
$0(){var s,r,q,p,o=A.c([],t.s)
for(s=this.b,r=s.$ti,s=new A.R(s,s.gl(0),r.i("R<I.E>")),q=this.c,r=r.i("I.E");s.m();){p=s.d
if(p==null)p=r.a(p)
if(p!==q)o.push(p)}return this.a.$1(A.f(["group",o],t.N,t.z))},
$S:0}
A.tW.prototype={
$0(){var s,r,q,p,o,n,m=this,l=A.c([],t.t)
for(s=m.c,r=s.length,q=m.d,p=m.a,o=0;o<s.length;s.length===r||(0,A.p)(s),++o){n=s[o]
l.push(n===q?A.F8(n,p.a):n)}return m.b.$1(A.f(["values",l],t.N,t.z))},
$S:0}
A.tM.prototype={
$0(){var s,r,q,p,o,n=A.c([],t.t)
for(s=this.b,r=s.length,q=this.c,p=0;p<s.length;s.length===r||(0,A.p)(s),++p){o=s[p]
if(o!==q)n.push(o)}return this.a.$1(A.f(["values",n],t.N,t.z))},
$S:0}
A.tN.prototype={
$1(a){return J.i(t.P.a(a).h(0,"how"),"count")},
$S:2}
A.tO.prototype={
$0(){return this.a.$1("#")},
$S:0}
A.tn.prototype={
$1(a){var s=this.a.y.b,r=A.F(s)
return A.a_(new A.r(s,r.i("v(1)").a(new A.to(a)),r.i("r<1>")),t.P)},
$S:98}
A.to.prototype={
$1(a){return J.i(t.P.a(a).h(0,"column"),this.a)},
$S:2}
A.tr.prototype={
$1(a){var s=this.a,r=this.b
s.bd(a,r,!s.aM(a).q(0,r))
s.H()},
$S:3}
A.qV.prototype={
hE(a){var s=0,r=A.z(t.H),q=this,p,o
var $async$$1=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:p=q.a
o=A.u(t.N,t.z)
o.j(0,"store",p.c.a)
o.j(0,"region",p.c.c)
o.v(0,a)
s=2
return A.j(p.T("layout",o),$async$$1)
case 2:s=3
return A.j(p.a3(),$async$$1)
case 3:return A.x(null,r)}})
return A.y($async$$1,r)},
$1(a){return this.hE(t.P.a(a))},
$S:32}
A.qU.prototype={
$1(a){return t.P.a(a).h(0,"logic")!=null},
$S:2}
A.ts.prototype={
$1(a){var s
t.P.a(a)
s=a.h(0,"polars")
return s==null?a.h(0,"dtype"):s},
$S:55}
A.qT.prototype={
$2(a,b){var s,r,q
t.P.a(a)
s=A.jW(this.a.$1(a))
r=B.a.A(b)
q=a.h(0,"polars")
if(B.a.E(A.b(q==null?"":q),"Decimal")&&B.a.q(r,",")&&A.eO(r)!=null)return B.a.Y(A.a6(r,".",""),",",".")
if(s==null||r.length===0)return A.hC(b,A.a3(a.h(0,"dtype")))
q=A.JL(b,s)
return q==null?A.W("\xbb"+r+"\xab ist keiner der Werte von "+A.b(a.h(0,"name"))+": "+B.b.B(s,", ")+". (Weitere Werte: im Men\xfc der Spalte unter Typ.)"):q},
$S:100}
A.t1.prototype={
$1(a){var s
t.P.a(a)
s=A.u(t.N,t.z)
if(this.a)s.j(0,"sheet",B.b.ga7(this.b).h(0,"sheet"))
s.v(0,a)
return s},
$0(){return this.$1(B.D)},
$S:101}
A.t2.prototype={
$2(a,b){var s,r,q,p,o,n
t.Q.a(b)
s=this.a
r=s.k1
if(r!=null&&a!==r.a[2]&&!this.b){r=r.a
q=B.e.aA(r[0],0,r[3].length)
p=A.FQ(s,a,r[3])
o=r[3]
n=B.a.u(o,0,q)+p+B.a.O(o,q)
o=q+p.length
s.k1=new A.eC([o,r[1],r[2],n])
s.k3=new A.eA(o,++s.k4,n)
A.D0(s)
s.H()
return null}r=s.id
if((r==null?null:r.a[1])!==a)s.id=null
r=s.dx
s.dx=a
s.shl(b)
if(a!==r){s.k3=null
s.sbX(null)
s.k1=null
if(s.p1==="card")s.k(new A.t3(s))}if(s.p1==="inspect")s.k(new A.t4(s))
s.H()},
$1(a){return this.$2(a,null)},
$S:102}
A.t3.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.j(A.d9(p),$async$$0)
case 2:p.H()
return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.t4.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.j(A.h_(p),$async$$0)
case 2:p.H()
return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.pO.prototype={
$2(b9,c0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2=this,b3=null,b4="name",b5="logic",b6="^\\s*=?\\s*\\(?pl\\.",b7="pl.col(",b8={}
if(c0>=b2.a){s=b2.b
if(b9<s.at){r=A.bV(s,b9)
q=r==null?b3:r.b}else q=b3
return new A.b6("",!1,B.z,b3,b3,b3,q==null?b3:new A.pV(s,q),b3,b3)}s=b2.c
if(!(c0>=0&&c0<s.length))return A.e(s,c0)
p=s[c0]
o=A.n(p.h(0,b4))
s=b2.b
if(b9>=s.at){n=!0
if(b2.d)if(!b2.e.$1(p)){r=b2.f&&o==="sheet"
n=r}s=n?b3:new A.pW(s,b2.w,o,b2.x,p)
return new A.b6("",!1,B.z,b3,b3,new A.pX(b2.r,o),s,b3,b3)}m=A.bV(s,b9)
if(m==null)return B.a6
b8.a=b8.b=null
l=b8.b=m.a
b8.a=m.b
k=l.h(0,o)
r=b2.y
if(r){j=b2.z.h(0,l.h(0,b4))
i=j==null?B.D:j}else i=p
if(i.h(0,b5)!=null)h=!r||o==="value"
else h=!1
if(r)g=b3
else{j=A.H(i.h(0,"exceptions"))
f=A.F(j)
g=A.a_(new A.r(j,f.i("v(1)").a(new A.pY(b8)),f.i("r<1>")),t.P)}if(r)n=o!=="value"||h
else{n=!0
if(!(b2.f&&o==="sheet")){if(!J.i(i.h(0,"derived"),!0))if(h)j=!(g!=null&&g.h(0,b5)==null)
else j=!1
else j=n
n=j}}e=!1
if(h)if(g==null){j=!(b2.f&&o==="sheet")
e=j}d=r?A.n(b8.b.h(0,b4)):o
c=s.R8.h(0,new A.C(b8.a,o))
j=s.RG
b=j.h(0,new A.C(b8.a,o))
if(b==null)b=p.h(0,"of")==null?b3:j.h(0,new A.C(b8.a,A.b(p.h(0,"of"))))
j=t.Y.a(b2.Q.h(0,"style"))
a=J.i(j==null?b3:j.h(0,"banded"),!0)&&(b9&1)===1
if(e){j=i.h(0,b5)
f=A.b(j)
a0=A.q(b6,!0,!1,!1)
a1="= "+(a0.b.test(f)||B.a.q(f,b7)?A.b(j):A.bl(A.b(j),s.gah(),!0,!0))}else if(k==null)a1=""
else{if(typeof k=="number")j=A.b0(k)
else if(A.dO(k))j=A.aB(k)
else{if(typeof k=="string"){j=A.q("^(Date|Decimal)",!0,!1,!1)
f=A.b(b2.as.$1(i))
j=j.b.test(f)}else j=!1
j=j?A.k2(k,b2.as.$1(i)):A.b(k)}a1=j}j=b2.at
if(j!=null&&o===s.k1.a[2]&&j.U(b8.a))return new A.b6(A.aB(j.h(0,b8.a)),typeof j.h(0,b8.a)=="number",B.aw,b3,"Vorschau: Das erg\xe4be die Formel, die gerade getippt wird",new A.pZ(b2.r,d,g),b3,b3,b3)
j=A.ES(k,i.h(0,"format"))
if(j==null)j=A.k2(k,b2.as.$1(i))
a2=n||r?b3:A.jW(b2.as.$1(i))
A:{f={}
f.a=null
a0=b3
if(a2!=null){f.a=a2
f=new A.q_(f,s)
break A}f=a0
break A}a0=g==null
a3=!a0
if(a3)a4=B.ab
else if(!h)a4=B.z
else if(!J.i(i.h(0,"state"),"kept"))a4=B.a9
else a4=s.gcQ()?B.av:B.aa
a5=c==null
if(a5&&i.h(0,"align")==null&&b==null&&!a)a6=b3
else{a6=A.a3(i.h(0,"align"))
a7=b==null
a8=A.a3(a7?b3:b.h(0,"fill"))
if(a8==null)a8=a?"#eef3f9":b3
a9=A.a3(a7?b3:b.h(0,"color"))
b0=J.i(a7?b3:b.h(0,"bold"),!0)
b1=A.az(a7?b3:b.h(0,"bar"))
a7=b1==null?b3:b1
a6=new A.lT(a8,a9,b0,a7,!a5,a6)}if(!a5)a0="Verst\xf6\xdft gegen die Regel der Spalte: "+c
else if(h&&a0&&J.i(i.h(0,"state"),"kept")&&s.gcQ()){a0=i.h(0,b5)
a3=A.b(a0)
a5=A.q(b6,!0,!1,!1)
a0="Noch der Wert vor der \xc4nderung: Diese Formel rechnet die Mappe (Formeln \u203a Neu berechnen). = "+(a5.b.test(a3)||B.a.q(a3,b7)?A.b(a0):A.bl(A.b(a0),s.gah(),!0,!0))}else if(a3)if(g.h(0,b5)!=null){a0=g.h(0,b5)
a3=A.b(a0)
a5=A.q(b6,!0,!1,!1)
a0="Eigene Formel dieser Zeile: = "+(a5.b.test(a3)||B.a.q(a3,b7)?A.b(a0):A.bl(A.b(a0),s.gah(),!0,!0))}else a0="Fester Wert in einer berechneten Spalte"
else if(h){a0=i.h(0,b5)
a3=A.b(a0)
a5=A.q(b6,!0,!1,!1)
a0="= "+(a5.b.test(a3)||B.a.q(a3,b7)?A.b(a0):A.bl(A.b(a0),s.gah(),!0,!0))}else if(J.i(i.h(0,"derived"),!0)){a0=b2.ax
a0="Ergibt sich aus "+A.b(a0==null?b3:a0.h(0,"source"))+": dort \xe4ndern"}else a0=b3
r=n&&!e?b3:new A.q0(b8,a1,s,d,e,i,b2.x,r,o)
return new A.b6(j,typeof k=="number",a4,a6,a0,new A.q1(s,b9,o,b2.r,d,g),r,a1,f)},
$S:33}
A.pV.prototype={
$1(a){var s
if(B.a.A(a).length===0)return
s=this.a
s.k(new A.pU(a,s,A.DQ(s),this.b))},
$S:3}
A.pU.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o,n,m
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:m=q.a
s=B.a.E(B.a.bo(m),"=")||B.a.E(B.a.bo(m),"pl.")?2:4
break
case 2:s=5
return A.j(A.c6(q.b,q.c+" = "+B.a.Y(B.a.A(m),A.q("^=",!0,!1,!1),""),null),$async$$0)
case 5:s=3
break
case 4:p=q.b
o=q.c
s=8
return A.j(A.c6(p,o,null),$async$$0)
case 8:s=b?6:7
break
case 6:n=t.N
s=9
return A.j(A.bw(p,A.f(["set",A.c([A.f(["row",q.d,"column",o,"value",A.hC(m,null)],n,t.X)],t.ke)],n,t.z),null),$async$$0)
case 9:case 7:case 3:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.pX.prototype={
$0(){return this.a.$1(this.b)},
$S:0}
A.pW.prototype={
$1(a){var s,r=this
if(B.a.A(a).length===0)return
s=r.a
s.k(new A.pT(s,r.b,r.c,r.d,r.e,a))},
$S:3}
A.pT.prototype={
$0(){var s=this,r=t.N,q=t.z
return A.bw(s.a,A.f(["insert",A.f(["rows",A.c([s.b.$1(A.f([s.c,s.d.$2(s.e,s.f)],r,q))],t.t)],r,t.p)],r,q),null)},
$S:6}
A.pY.prototype={
$1(a){return J.i(t.P.a(a).h(0,"row"),this.a.a)},
$S:2}
A.pZ.prototype={
$0(){return this.a.$2(this.b,this.c)},
$S:0}
A.q_.prototype={
$2(a,b){return A.Kq(a,b,this.a.a,new A.pS(this.b))},
$S:12}
A.pS.prototype={
$2(a,b){return A.Bt(a,b,this.a.gds())},
$S:12}
A.q1.prototype={
$0(){var s=this
s.a.dy=new A.C(s.b,s.c)
s.d.$2(s.e,s.f)},
$S:0}
A.q0.prototype={
$1(a){var s,r,q,p=this
if(a===p.b)return
if(B.a.E(B.a.bo(a),"=")||B.a.E(B.a.bo(a),"pl.")){s=p.c
r=p.d
s.dx=r
s.k(new A.pP(s,r,a))
return}if(p.e){p.c.aa(p.d+" ist berechnet: Was hier steht, ist eine Formel und beginnt mit =. F\xfcr Werte im Men\xfc der Spalte \xbbIn Daten umwandeln\xab w\xe4hlen.",!0)
return}s=p.f
q=A.a3(s.h(0,"dtype"))
if(s.h(0,"of")!=null){r=p.c
r.k(new A.pQ(p.a,r,s,p.r,a))
return}r=p.c
r.k(new A.pR(p.a,r,p.w,a,q,p.x,p.r,s))},
$S:3}
A.pP.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.c9(s,r,this.b,this.c)},
$S:1}
A.pQ.prototype={
$0(){var s=this,r=s.c,q=t.N,p=t.z
return A.bw(s.b,A.f(["set",A.c([A.f(["row",s.a.a,"column",r.h(0,"of"),"path",A.k0(A.c([A.b(r.h(0,"field"))],t.J)),"value",s.d.$2(r,s.e)],q,p)],t.t)],q,p),null)},
$S:6}
A.pR.prototype={
$0(){var s=this,r=s.a,q=s.d
if(s.c){r=r.b.h(0,"name")
r=A.f(["name",r,"value",A.hC(q,s.e==="String"?"String":"")],t.N,t.z)}else r=A.f(["row",r.a,"column",s.f,"value",s.r.$2(s.w,q)],t.N,t.X)
return A.bw(s.b,A.f(["set",A.c([r],t.ke)],t.N,t.z),null)},
$S:6}
A.tm.prototype={
$3$add(a,b,c){var s=this.a
return A.b_(s,new A.tq(s,c,a,b))},
$2(a,b){return this.$3$add(a,b,!1)},
$S:171}
A.tq.prototype={
$0(){var s,r,q=this,p=q.a.y
if(q.b){s=p.b
r=A.F(s)
r=new A.r(s,r.i("v(1)").a(new A.tp(q.c)),r.i("r<1>"))
s=r}else s=B.ad
s=A.S(s,t.P)
r=q.d
if(r!=null)s.push(A.f(["column",q.c,"desc",r],t.N,t.z))
p.shN(0,s)},
$S:0}
A.tp.prototype={
$1(a){return!J.i(t.P.a(a).h(0,"column"),this.a)},
$S:2}
A.tt.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i=null
t.P.a(a)
s=A.n(a.h(0,"name"))
r=a.h(0,"polars")
q=A.b(r==null?a.h(0,"dtype"):r)
if(!this.a||a.h(0,"expr")!=null||J.i(a.h(0,"derived"),!0))return B.d
r=this.b
p=new A.tB(q,r,s)
o=A.c([],t.h)
for(n=this.c,m=0;m<10;++m){l={}
k=B.bB[m]
l.a=null
j=l.a=k.a
if(!n.$1(a)||B.b.q(B.bj,j))o.push(new A.h("type."+j,i,i,B.d,i,k.b,new A.ty(l,r,p),"In Polars: "+j,j===q,!1,i,i,B.c))}if(!n.$1(a))o.push(new A.h("enum.of",i,i,B.d,i,"Auswahl aus den Werten, die jetzt darin stehen (Enum)",new A.tz(r,s,p),"Die Spalte nimmt danach nur noch diese Werte an; beim Tippen gen\xfcgt der Anfang",A.jW(q)!=null,!1,i,i,B.c))
if(!n.$1(a))o.push(new A.h("other.type",i,i,B.d,i,"anderer Typ \u2026",new A.tA(r,s,q,p),i,!1,!1,i,i,B.c))
return o},
$S:104}
A.tB.prototype={
$1(a){var s=0,r=A.z(t.H),q,p=this,o
var $async$$1=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:o=a.length===0
if(o)c=o
else{s=3
break}s=4
break
case 3:o=a===p.a
if(o)c=o
else{s=5
break}s=6
break
case 5:s=7
return A.j(A.c8(p.b),$async$$1)
case 7:c=!c
case 6:case 4:if(c){s=1
break}s=8
return A.j(A.es(p.b,p.c,a),$async$$1)
case 8:case 1:return A.x(q,r)}})
return A.y($async$$1,r)},
$S:27}
A.ty.prototype={
$0(){return this.b.k(new A.tx(this.a,this.c))},
$S:0}
A.tx.prototype={
$0(){return this.b.$1(this.a.a)},
$S:1}
A.tz.prototype={
$0(){var s=this.a
return s.k(new A.tw(s,this.b,this.c))},
$S:0}
A.tw.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m,l,k,j,i,h,g
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:k=p.a
j=k.c
i=p.b
h=t.N
s=3
return A.j(k.T("profile",A.f(["store",j.a,"region",j.c,"column",i,"most",51],h,t.z)),$async$$0)
case 3:g=b
j=A.c([],t.s)
for(o=A.H(g.h(0,"top")),n=o.length,m=0;m<o.length;o.length===n||(0,A.p)(o),++m)j.push(A.b(o[m].h(0,"value")))
B.b.hO(j)
l=A.a_(new A.r(j,t.k.a(new A.tu()),t.D),h)
h=j.length
if(h===0){q=k.aa("Die Spalte "+i+" ist leer: Eine Auswahl braucht Werte. Unter \xbbanderer Typ \u2026\xab l\xe4sst sie sich als Enum(a, b, c) schreiben.",!0)
s=1
break}if(h>50){q=k.aa("Die Spalte "+i+" hat mehr als 50 verschiedene Werte: Das ist keine Auswahl. F\xfcr viele Werte passt \xbbKategorie\xab.",!0)
s=1
break}if(l!=null){q=k.aa("\xbb"+l+"\xab enth\xe4lt ein Komma oder eine Klammer und kann kein Wert einer Auswahl sein.",!0)
s=1
break}s=4
return A.j(p.c.$1("Enum("+B.b.B(j,", ")+")"),$async$$0)
case 4:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.tu.prototype={
$1(a){return B.a.q(A.n(a),A.q("[,()]",!0,!1,!1))},
$S:8}
A.tA.prototype={
$0(){var s=this,r=s.a
return r.k(new A.tv(r,s.b,s.c,s.d))},
$S:0}
A.tv.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:s=2
return A.j(q.a.b.a4("Typ der Spalte "+q.b+" (jeder Polars-Typ, z. B. Int32, Decimal(10, 2), Datetime(us, Europe/Berlin), Enum(klein, mittel, gro\xdf), List(String), Struct(a: Int64, b: String)); ihre Werte werden umgewandelt:",q.c),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.j(q.d.$1(B.a.A(p)),$async$$0)
case 5:case 4:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.qA.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this,i=null,h=j.a&&!j.b&&!j.c,g=new A.qR(h),f=A.b(j.d.h(0,"name")),e=A.c([],t.G)
for(s=j.e,r=A.aR(s,0,t.P),q=J.a1(r.a),p=r.b,r=new A.a4(q,p,A.t(r).i("a4<1>")),o=j.f,n=j.r,m=j.w;r.m();){l={}
k=r.c
k=k>=0?new A.C(p+k,q.gp()):A.W(A.af())
l.a=l.b=null
l.b=k.a
l.a=k.b
e.push(new A.qP(l,o,h,n,m,g,s).$0())}f=A.c([new A.m("Entwurf von "+f+": je Spalte eine Zeile. Die Daten bleiben, wie sie sind.",B.k,i,i),new A.bi(B.bq,e,!0)],t.T)
if(h)f.push(new A.h("design.add",i,i,B.d,i,"+ Spalte \u2026",new A.qQ(n),"Eine neue Spalte am Ende",!1,!1,i,i,B.c))
return f},
$S:106}
A.qR.prototype={
$4$tip(a,b,c,d){var s=null
t.eF.a(c)
return this.a?new A.av(s,s,s,!1,s,s,a,new A.qS(a,c),b,d,!1,!1,!1):new A.m(a,B.c,s,s)},
$3(a,b,c){return this.$4$tip(a,b,c,null)},
$S:107}
A.qS.prototype={
$1(a){return a===this.a?null:this.b.$1(a)},
$S:3}
A.qP.prototype={
$0(){var s,r,q,p,o=this,n=null,m=o.a,l=A.n(m.a.h(0,"name")),k=o.b.$1(m.a),j=A.a3(m.a.h(0,"logic")),i=t.T,h=A.c([],i),g=o.c
if(g&&!J.i(m.a.h(0,"derived"),!0))h.push(new A.av(n,n,n,!1,n,n,l,new A.qJ(l,o.d),"Name",n,!1,!1,!1))
else h.push(new A.m(l,B.o,n,n))
s=J.as(k)
r=o.e
q=m.a
if(s!==0)h.push(new A.h("design.type",n,n,k,n,A.bZ(r.$1(q)),n,"In Polars: "+A.b(r.$1(m.a)),!1,!1,n,n,B.c))
else h.push(new A.m(A.bZ(r.$1(q)),B.c,n,n))
s=o.f
r=j==null
if(r){q=A.a3(m.a.h(0,"expr"))
if(q==null)q=""}else{q=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
p="="+(q.b.test(j)||B.a.q(j,"pl.col(")?j:A.bl(j,o.d.gah(),!0,!0))
q=p}p=o.d
h.push(s.$4$tip(q,"Formel",new A.qK(p,l),"Mit = eine Formel wie in Excel, mit pl. ein Ausdruck von Polars; leer: Werte"))
q=m.a.h(0,"format")
h.push(s.$4$tip(A.b(q==null?"":q),"Standard",new A.qL(p,l),'Ein Zahlenformat, wie Excel es schreibt: #,##0.00 "\u20ac", 0.0%, dd.mm.yyyy'))
if(g&&r&&m.a.h(0,"expr")==null){r=m.a.h(0,"check")==null?"keine":A.EM(t.f.a(m.a.h(0,"check")).K(0,t.N,t.z))
h.push(new A.h("design.check",n,n,A.DP(p,m.a),n,r,n,"Daten\xfcberpr\xfcfung: was in die Spalte darf",!1,!1,n,n,B.c))}else h.push(B.G)
r=m.a.h(0,"about")
h.push(s.$3(A.b(r==null?"":r),"Was die Spalte enth\xe4lt",new A.qM(p,l)))
i=A.c([],i)
if(g&&m.b>0)i.push(new A.h("design.up",n,n,B.d,n,"\u2191",new A.qN(m,p,l),"Eine Stelle nach vorn",!1,!1,n,n,B.c))
if(g&&m.b<o.r.length-1)i.push(new A.h("design.down",n,n,B.d,n,"\u2193",new A.qO(m,p,l),"Eine Stelle nach hinten",!1,!1,n,n,B.c))
h.push(new A.O(B.j,i,n))
return new A.aZ(h,!1)},
$S:28}
A.qJ.prototype={
$1(a){var s=B.a.A(a),r=this.a
if(s===r||s.length===0)s=null
else{s=this.b
r=s.k(new A.qI(s,r,a))
s=r}return s},
$S:3}
A.qI.prototype={
$0(){return A.er(this.a,this.b,B.a.A(this.c))},
$S:1}
A.qK.prototype={
$1(a){var s=this.a
return s.k(new A.qH(s,this.b,a))},
$S:3}
A.qH.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.c9(s,r,this.b,this.c)},
$S:1}
A.qL.prototype={
$1(a){var s=this.a
return s.k(new A.qG(s,this.b,a))},
$S:3}
A.qG.prototype={
$0(){var s=this.a,r=s.c,q=this.b,p=this.c,o=B.a.A(p)
if(o.length===0)o=null
return s.M("set_format",A.f(["region",r.c,"name",q,"format",o],t.N,t.z),new A.qC(q,p))},
$S:6}
A.qC.prototype={
$1(a){var s
t.P.a(a)
s=B.a.A(this.b)
if(s.length===0)s="Standard"
return"Spalte "+this.a+": "+s+"."},
$S:4}
A.qM.prototype={
$1(a){var s=this.a
return s.k(new A.qF(s,this.b,a))},
$S:3}
A.qF.prototype={
$0(){var s,r=this.a,q=r.c,p=this.b,o=B.a.A(this.c)
if(o.length===0)o=null
s=t.N
return r.M("set_column",A.f(["region",q.c,"name",p,"set",A.f(["about",o],s,t.u)],s,t.z),new A.qB(p))},
$S:6}
A.qB.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" beschrieben."},
$S:4}
A.qN.prototype={
$0(){var s=this.b
return s.k(new A.qE(this.a,s,this.c))},
$S:0}
A.qE.prototype={
$0(){return A.dC(this.b,this.c,this.a.b-1)},
$S:1}
A.qO.prototype={
$0(){var s=this.b
return s.k(new A.qD(this.a,s,this.c))},
$S:0}
A.qD.prototype={
$0(){return A.dC(this.b,this.c,this.a.b+1)},
$S:1}
A.qQ.prototype={
$0(){var s=this.a
return s.k(A.DS(s))},
$S:0}
A.t5.prototype={
$2(a,b){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=null
t.P.a(a)
s=A.n(a.h(0,"name"))
r=A.ch(h.a.$1(a)).a
q=h.b
p=q.as
o=p==null?g:p.gcD()
A:{n=g
p=!1
if(t.kp.b(o)){m=o.a
l=m[2]
n=m[3]
p=l<=b&&b<=n&&n>l}else l=g
if(p){p=A.c([],t.s)
m=h.d
if(typeof n!=="number")return A.hz(n)
k=h.c
j=l
for(;;){if(!(j<=n&&j<k))break
if(!(j>=0&&j<m.length))return A.e(m,j)
p.push(A.n(m[j].h(0,"name")));++j}break A}p=A.c([s],t.s)
break A}i=p.length>1?B.b.B(p,", "):s
m=t.h
k=A.c([],m)
if(r==="Struct")k.push(new A.h("reshape.unnest",g,g,B.d,g,"Struktur in Spalten aufl\xf6sen",new A.te(q,s),g,!1,!1,g,g,B.c))
if(r==="List"||r==="Array")k.push(new A.h("reshape.explode",g,g,B.d,g,"Liste in Zeilen aufl\xf6sen",new A.tf(q,s),g,!1,!1,g,g,B.c))
if(J.i(a.h(0,"dtype"),"String"))B.b.v(k,A.c([new A.h("reshape.split.columns",g,g,B.d,g,"Spalte teilen \u2026",new A.tg(q,s),g,!1,!1,g,g,B.c),new A.h("reshape.split.list",g,g,B.d,g,"Text in Liste teilen \u2026",new A.th(q,s),g,!1,!1,g,g,B.c)],m))
k.push(new A.h("reshape.implode",g,g,B.d,g,"Zeilen zu Listen zusammenfassen",new A.ti(q,p,i),"Je Wert von "+i+" eine Zeile, die \xfcbrigen Spalten als Listen ihrer Werte",!1,!1,g,g,B.c))
k.push(new A.h("reshape.unpivot",g,g,B.d,g,"Spalten entpivotieren",new A.tj(q,p,i),"Die Spalten "+i+" als Zeilen: ihr Name in \xbbAttribut\xab, ihr Wert in \xbbWert\xab",!1,!1,g,g,B.c))
k.push(new A.h("reshape.pivot",g,g,B.d,g,"Spalte pivotieren \u2026",new A.tk(q,s,h.e),g,!1,!1,g,g,B.c))
if(p.length>1)k.push(new A.h("reshape.nest",g,g,B.d,g,"Spalten zu Struktur zusammenfassen \u2026",new A.tl(q,i,p),g,!1,!1,g,g,B.c))
return k},
$S:109}
A.te.prototype={
$0(){var s=this.a
return s.k(new A.td(s,this.b))},
$S:0}
A.td.prototype={
$0(){var s=this.b
return A.bx(this.a,A.f(["op","unnest","column",s],t.N,t.z),"Die Felder von "+s+" sind jetzt Spalten")},
$S:1}
A.tf.prototype={
$0(){var s=this.a
return s.k(new A.tc(s,this.b))},
$S:0}
A.tc.prototype={
$0(){var s=this.b
return A.bx(this.a,A.f(["op","explode","column",s],t.N,t.z),"Je Element von "+s+" eine Zeile")},
$S:1}
A.tg.prototype={
$0(){var s=this.a
return s.k(new A.tb(s,this.b))},
$S:0}
A.tb.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.j(o.b.a4("Spalte "+n+" teilen an:",","),$async$$0)
case 3:m=b
if(m==null||m.length===0){s=1
break}s=4
return A.j(A.bx(o,A.f(["op","split","column",n,"sep",m,"into","columns"],t.N,t.z),n+" ist in Spalten geteilt"),$async$$0)
case 4:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.th.prototype={
$0(){var s=this.a
return s.k(new A.ta(s,this.b))},
$S:0}
A.ta.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.j(o.b.a4("Text von "+n+" teilen an:",","),$async$$0)
case 3:m=b
if(m==null||m.length===0){s=1
break}s=4
return A.j(A.bx(o,A.f(["op","split","column",n,"sep",m,"into","list"],t.N,t.z),n+" ist jetzt eine Liste"),$async$$0)
case 4:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.ti.prototype={
$0(){var s=this.a
return s.k(new A.t9(s,this.b,this.c))},
$S:0}
A.t9.prototype={
$0(){return A.bx(this.a,A.f(["op","implode","by",this.b],t.N,t.z),"Je Wert von "+this.c+" eine Zeile; die anderen Spalten sind Listen")},
$S:1}
A.tj.prototype={
$0(){var s=this.a
return s.k(new A.t8(s,this.b,this.c))},
$S:0}
A.t8.prototype={
$0(){var s=0,r=A.z(t.H),q=this
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:s=2
return A.j(A.bx(q.a,A.f(["op","unpivot","on",q.b,"variable","Attribut","value","Wert"],t.N,t.z),q.c+" sind jetzt Zeilen (Attribut, Wert)"),$async$$0)
case 2:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.tk.prototype={
$0(){var s=this.a
return s.k(new A.t7(s,this.b,this.c))},
$S:0}
A.t7.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m,l,k,j,i,h
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:j=p.a
i=p.b
h=[]
for(o=p.c,n=o.length,m=0;m<o.length;o.length===n||(0,A.p)(o),++m){l=o[m]
if(!J.i(l.h(0,"name"),i))h.push(l.h(0,"name"))}o=t.z
h=A.BX(h,o)
h=h==null?null:J.bn(h)
if(h==null)h=""
s=3
return A.j(j.b.a4("Spalte "+i+" pivotieren: Welche Spalte liefert die Werte?",h),$async$$0)
case 3:k=b
if(k==null||B.a.A(k).length===0){s=1
break}s=4
return A.j(A.bx(j,A.f(["op","pivot","on",i,"values",B.a.A(k)],t.N,o),"Je Wert von "+i+" eine Spalte"),$async$$0)
case 4:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.tl.prototype={
$0(){var s=this.a
return s.k(new A.t6(s,this.b,this.c))},
$S:0}
A.t6.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m,l,k
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:n=p.a
m=p.b
l=p.c
s=3
return A.j(n.b.a4("Name der Struktur aus "+m+":",B.b.gC(l)),$async$$0)
case 3:k=b
if(k==null||B.a.A(k).length===0){s=1
break}o=B.a.A(k)
s=4
return A.j(A.bx(n,A.f(["op","nest","columns",l,"into",o],t.N,t.z),m+" sind jetzt die Struktur "+o),$async$$0)
case 4:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.qW.prototype={
$2(b6,b7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=this,b0="name",b1=null,b2="Felder zuklappen",b3="column.close",b4="dtype",b5="Umbenennen \u2026"
A.J(b6)
A.J(b7)
if(b6<0){if(b7<0||b7>=a9.a)return B.d
s=a9.b
if(!(b7>=0&&b7<s.length))return A.e(s,b7)
r=s[b7]
q=A.n(r.h(0,b0))
p=a9.c.$1(q)
o=r.h(0,"of")==null
n=B.b.q(a9.d,q)
m=a9.e&&!a9.f&&o
l=J.i(r.h(0,"derived"),!0)
k=!l
j=a9.r
i=A.F(j)
h=A.a_(new A.r(j,i.i("v(1)").a(new A.rt(q)),i.i("r<1>")),t.P)
g=new A.t0(a9.w)
i=a9.x
f=p==null
e=!f
d=e&&!J.i(p.h(0,"desc"),!0)
c=t.h
d=A.c([new A.h("sort.up",b1,b1,B.d,b1,"Von A bis Z sortieren",new A.ru(i,q),b1,d,!1,b1,b1,B.c),new A.h("sort.down",b1,b1,B.d,b1,"Von Z bis A sortieren",new A.rv(i,q),b1,J.i(f?b1:p.h(0,"desc"),!0),!1,b1,b1,B.c)],c)
if(e)d.push(new A.h("unsort",b1,b1,B.d,b1,"Sortierung aufheben",new A.rG(i,q),b1,!1,!1,b1,b1,B.c))
if(!o)B.b.v(d,A.c([B.y,new A.h(b3,b1,b1,B.d,b1,b2,new A.rR(a9.y,r),"Die Felder von "+A.b(r.h(0,"of"))+" wieder in einer Spalte",!1,!1,b1,b1,B.c)],c))
i=r.h(0,"polars")
if(A.eL(i==null?r.h(0,b4):i)!=null&&o&&!a9.f){i=n?b2:"Felder aufklappen"
f=n?b3:"column.open"
e=n?"Die Felder wieder in einer Spalte":"Jedes Feld als eigene Spalte daneben: zu lesen, zu \xe4ndern, zu filtern und zu sortieren; die Daten bleiben, wie sie sind"
B.b.v(d,A.c([B.y,new A.h(f,b1,b1,B.d,b1,i,new A.rV(a9.y,q,n),e,!1,!1,b1,b1,B.c)],c))}if(!a9.f&&o){o=a9.y
i=A.c([B.y,new A.h("filter.values",b1,b1,B.d,b1,"Nach Werten filtern \u2026",new A.rW(o,a9.z,q),"Neben den Daten die Werte der Spalte mit ihrer Anzahl: ankreuzen, was gezeigt wird",!1,!1,b1,b1,B.c)],c)
if(B.b.q(B.L,r.h(0,b4)))B.b.v(i,A.c([new A.h("greater.than",b1,b1,B.d,b1,"Gr\xf6\xdfer als \u2026",new A.rX(o,q),b1,!1,!1,b1,b1,B.c),new A.h("less.than",b1,b1,B.d,b1,"Kleiner als \u2026",new A.rY(o,q),b1,!1,!1,b1,b1,B.c),new A.h("between",b1,b1,B.d,b1,"Zwischen \u2026",new A.rZ(o,q),b1,!1,!1,b1,b1,B.c)],c))
if(B.b.q(B.az,r.h(0,b4)))for(b=0;b<3;++b){f={}
e=B.bw[b]
f.a=null
f.a=e.b
i.push(new A.h(b1,b1,b1,B.d,b1,e.a,new A.t_(f,o,q),b1,o.y.a.h(0,q)===f.a,!1,b1,b1,B.c))}if(o.y.a.U(q))i.push(new A.h("unfilter",b1,b1,B.d,b1,"Filter l\xf6schen",new A.rw(o,q),b1,!1,!1,b1,b1,B.c))
B.b.v(d,i)}o=a9.Q
i=o===b7+1?"Fixierung l\xf6sen":"Bis hier fixieren"
f=a9.y
d.push(new A.h(b1,b1,b1,B.d,b1,i,new A.rx(f,a9.as,o,b7),"Die Spalten bis zu dieser bleiben beim seitlichen Rollen stehen",!1,!1,b1,b1,B.c))
if(m){if(a9.at){o=a9.ax
o=!o.gJ(o)}else o=!1
o=!o}else o=!1
if(o)d.push(new A.h("group.by",b1,b1,B.d,b1,"Gruppieren nach "+q+" \u2026",new A.ry(f,a9.ay,q,s),"Eine neue Tabelle: je Wert von "+q+" eine Zeile mit den Summen der Zahlenspalten. Sie folgt dieser Tabelle.",!1,!1,b1,b1,B.c))
s=a9.at
if(s&&l){o=A.c([B.y],c)
l=a9.ax
if(l.q(l,q))o.push(new A.h("ungroup",b1,b1,B.d,b1,"Gruppierung aufheben",new A.rz(f,g,l,q),b1,!1,!1,b1,b1,B.c))
else if(h!=null){l=A.c([],c)
if(h.h(0,"expr")==null){i=A.c([],c)
for(b=0;b<8;++b){e={}
a=B.Z[b]
e.a=null
e.a=a.a
i.push(new A.h(b1,b1,b1,B.d,b1,a.b,new A.rA(e,f,g,j,h,q),b1,J.i(h.h(0,"how"),e.a),!1,b1,b1,B.c))}l.push(new A.h("sum.as",b1,b1,i,b1,"Werte zusammenfassen nach",b1,b1,!1,!1,b1,b1,B.c))}l.push(new A.h("rename",b1,b1,B.d,b1,b5,new A.rB(f,q,g,j,h),b1,!1,!1,b1,b1,B.c))
l.push(new A.h("out.of.derive",b1,b1,B.d,b1,"Feld entfernen",new A.rC(f,g,j,h),b1,!1,!1,b1,b1,B.c))
B.b.v(o,l)}B.b.v(d,o)}if(m&&k){o=A.c([B.y],c)
s=!s
if(s)o.push(new A.h("insert.left",b1,b1,B.d,b1,"Spalte links einf\xfcgen \u2026",new A.rD(f,b7),b1,!1,!1,b1,b1,B.c))
if(s)o.push(new A.h("insert.right",b1,b1,B.d,b1,"Spalte rechts einf\xfcgen \u2026",new A.rE(f,b7),b1,!1,!1,b1,b1,B.c))
o.push(new A.h("rename",b1,b1,B.d,b1,b5,new A.rF(f,q),b1,!1,!1,b1,b1,B.c))
a0=a9.ch.$1(r)
l=J.as(a0)
if(l!==0)o.push(new A.h("type",b1,b1,a0,b1,"Datentyp",b1,b1,!1,!1,b1,b1,B.c))
o.push(new A.h("align",b1,b1,A.H3(f,r),b1,"Ausrichtung",b1,b1,!1,!1,b1,b1,B.c))
o.push(new A.h("cond.format",b1,b1,A.Hh(f,r),b1,"Bedingte Formatierung",b1,"Zellen nach ihrem Wert hervorheben, wie in Excel: Datenbalken, Farbskalen, Regeln",!1,!1,b1,b1,B.c))
l=a9.CW
if(!l.$1(r))o.push(new A.h("data.check",b1,b1,A.DP(f,r),b1,"Daten\xfcberpr\xfcfung",b1,"Was in die Spalte darf, wie in Excels Daten\xfcberpr\xfcfung: Pflichtfeld, eindeutig, Bereich, Liste, Formel",!1,!1,b1,b1,B.c))
if(s&&!l.$1(r))o.push(new A.h("reshape",b1,b1,a9.cx.$2(r,b7),b1,"Umformen",b1,"Die Tabelle aus sich selbst neu bauen, wie in Power Query: Strukturen, Listen, Texte, Spalten und Zeilen",!1,!1,b1,b1,B.c))
if((!f.gP()||A.c7(f,f.c.c))&&B.b.q(B.L,r.h(0,b4))){j=A.c([],c)
for(b=0;b<7;++b){i={}
e=B.bJ[b]
i.a=i.b=null
a1=e.a
i.b=a1
i.a=e.b
j.push(new A.h(b1,b1,b1,B.d,b1,a1,new A.rH(i,f,q),b1,J.i(r.h(0,"format"),i.a),!1,b1,b1,B.c))}j.push(new A.h("other.format",b1,b1,B.d,b1,"Weitere Zahlenformate \u2026",new A.rI(f,q,r),b1,!1,!1,b1,b1,B.c))
o.push(new A.h("format",b1,b1,j,b1,"Zahlenformat",b1,b1,!1,!1,b1,b1,B.c))}if(s){j=a9.cy
a2=A.eL(j.$1(r))
a3={}
a3.a=null
if(a2!=null){a3.a=a2
j=A.c([],t.s)
for(i=a3.a,e=i.length,c=q+"_",b=0;b<i.length;i.length===e||(0,A.p)(i),++b)j.push(c+i[b].a)
o.push(new A.h("fields.as.columns",b1,b1,B.d,b1,"Felder als Spalten",new A.rJ(a3,f,q),"Je Feld eine berechnete Spalte ("+B.b.B(j,", ")+"): Sie lassen sich filtern, sortieren und in Formeln nennen",!1,!1,b1,b1,B.c))}else if(B.b.q(B.br,A.ch(j.$1(r)).a))o.push(new A.h("count.as.column",b1,b1,B.d,b1,"Anzahl der Elemente als Spalte",new A.rK(f,q),"Eine berechnete Spalte "+q+"_anzahl: wie viele Elemente die Liste jeder Zeile hat",!1,!1,b1,b1,B.c))}if(l.$1(r)&&s)o.push(new A.h("to.data",b1,b1,B.d,b1,"In Daten umwandeln",new A.rL(f,q),"Die Spalte beh\xe4lt ihre Werte und wird nicht mehr berechnet",!1,!1,b1,b1,B.c))
o.push(new A.h("left",b1,b1,B.d,b1,"Nach links",b7===0?b1:new A.rM(f,q,b7),b1,!1,!1,b1,b1,B.c))
o.push(new A.h("right",b1,b1,B.d,b1,"Nach rechts",b7===a9.a-1?b1:new A.rN(f,q,b7),b1,!1,!1,b1,b1,B.c))
o.push(B.y)
o.push(new A.h("drop.column",b1,b1,B.d,b1,"Spalte l\xf6schen",new A.rO(f,q),b1,!1,!1,b1,b1,B.c))
B.b.v(d,o)}return d}s=a9.y
if(b6<s.at){o=A.bV(s,b6)
a4=o==null?b1:o.b}else a4=b1
if(a4==null||!a9.db)return B.d
o=s.db
a5=o.q(0,a4)&&o.a>1
if(b7>=0&&b7<a9.a){l=a9.b
if(!(b7>=0&&b7<l.length))return A.e(l,b7)
a6=l[b7]}else a6=b1
l=t.h
j=A.c([],l)
if(a6!=null&&!a9.CW.$1(a6)&&!J.i(a6.h(0,"derived"),!0)){a7=A.jW(a9.cy.$1(a6))
if(a7!=null){i=A.b(a6.h(0,b0))
f=A.c([],l)
for(e=a7.length,b=0;b<a7.length;a7.length===e||(0,A.p)(a7),++b){a8=a7[b]
d=A.bV(s,b6)
f.push(new A.h(b1,b1,b1,B.d,b1,a8,new A.rP(s,a4,a6,a8),b1,J.i(d==null?b1:d.a.h(0,a6.h(0,b0)),a8),!1,b1,b1,B.c))}B.b.v(j,A.c([new A.h(b1,b1,b1,f,b1,i+" setzen",b1,b1,!1,!1,b1,b1,B.c),B.y],l))}}if(!a9.dx){i=a9.dy
B.b.v(j,A.c([new A.h("row.above",b1,b1,B.d,b1,"Zeile dar\xfcber einf\xfcgen",new A.rQ(s,a4,i),b1,!1,!1,b1,b1,B.c),new A.h("row.below",b1,b1,B.d,b1,"Zeile darunter einf\xfcgen",new A.rS(s,a4,i),b1,!1,!1,b1,b1,B.c),new A.h("row.twice",b1,b1,B.d,b1,"Zeile verdoppeln",new A.rT(s,a4,a9.b,a9.CW,b6),b1,!1,!1,b1,b1,B.c),B.y],l))}o=a5?""+o.a+" Zeilen l\xf6schen":"Zeile l\xf6schen"
j.push(new A.h("row.drop",b1,b1,B.d,b1,o,new A.rU(s,a5,a4),b1,!1,!1,b1,b1,B.c))
return j},
$S:53}
A.rt.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.t0.prototype={
$1(a){var s
t.P.a(a)
s=this.a
s.toString
s=A.aY(s,t.N,t.z)
s.v(0,a)
return s},
$S:111}
A.ru.prototype={
$0(){return this.a.$2(this.b,!1)},
$S:0}
A.rv.prototype={
$0(){return this.a.$2(this.b,!0)},
$S:0}
A.rG.prototype={
$0(){return this.a.$2(this.b,null)},
$S:0}
A.rR.prototype={
$0(){var s=this.a
return s.k(new A.rl(s,this.b))},
$S:0}
A.rl.prototype={
$0(){return A.fP(this.a,A.b(this.b.h(0,"of")),!1)},
$S:1}
A.rV.prototype={
$0(){var s=this.a
return s.k(new A.rk(s,this.b,this.c))},
$S:0}
A.rk.prototype={
$0(){return A.fP(this.a,this.b,!this.c)},
$S:1}
A.rW.prototype={
$0(){var s=this.a
return s.k(new A.rj(this.b,this.c,s))},
$S:0}
A.rj.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:q.a.$1(q.b)
p=q.c
p.p1="card"
s=2
return A.j(A.d9(p),$async$$0)
case 2:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.rX.prototype={
$0(){var s=this.a
return s.k(new A.ri(s,this.b))},
$S:0}
A.ri.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o,n
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.j(p.b.aR("Nur Zeilen, in denen "+o+" gr\xf6\xdfer ist als:"),$async$$0)
case 2:n=b
s=n!=null&&B.a.A(n).length!==0?3:4
break
case 3:s=5
return A.j(A.fO(p,o,"> "+B.a.A(n)),$async$$0)
case 5:case 4:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.rY.prototype={
$0(){var s=this.a
return s.k(new A.rh(s,this.b))},
$S:0}
A.rh.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o,n
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.j(p.b.aR("Nur Zeilen, in denen "+o+" kleiner ist als:"),$async$$0)
case 2:n=b
s=n!=null&&B.a.A(n).length!==0?3:4
break
case 3:s=5
return A.j(A.fO(p,o,"< "+B.a.A(n)),$async$$0)
case 5:case 4:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.rZ.prototype={
$0(){var s=this.a
return s.k(new A.rg(s,this.b))},
$S:0}
A.rg.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m,l,k,j,i
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:l=p.a
k=p.b
s=3
return A.j(l.b.aR("Nur Zeilen, in denen "+k+" zwischen zwei Zahlen liegt (beide eingeschlossen), z. B. 10 und 20:"),$async$$0)
case 3:j=b
i=j==null?null:A.q("^\\s*(\\S+)\\s+(?:und|bis|-)\\s+(\\S+)\\s*$",!0,!1,!1).W(j)
s=i!=null?4:5
break
case 4:o=i.b
n=o.length
if(1>=n){q=A.e(o,1)
s=1
break}m=o[1]
if(2>=n){q=A.e(o,2)
s=1
break}s=6
return A.j(A.fO(l,k,">= "+A.b(m)+" und <= "+A.b(o[2])),$async$$0)
case 6:case 5:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.t_.prototype={
$0(){var s=this.b
return A.b_(s,new A.rf(this.a,s,this.c))},
$S:0}
A.rf.prototype={
$0(){var s=this.a
this.b.y.a.j(0,this.c,s.a)
return s.a},
$S:0}
A.rw.prototype={
$0(){var s=this.a
return A.b_(s,new A.re(s,this.b))},
$S:0}
A.re.prototype={
$0(){return this.a.y.a.S(0,this.b)},
$S:0}
A.rx.prototype={
$0(){var s=this
return s.a.k(new A.rd(s.b,s.c,s.d))},
$S:0}
A.rd.prototype={
$0(){var s=this.c+1
return this.a.$1(A.f(["frozen",this.b===s?0:s],t.N,t.z))},
$S:1}
A.ry.prototype={
$0(){var s=this,r=s.a
return r.k(new A.rb(r,s.b,s.c,s.d))},
$S:0}
A.rb.prototype={
$0(){var s=this,r=s.a,q=s.b,p=s.c,o=t.s
return A.cI(r,A.b(q.h(0,"name"))+"_nach_"+p,A.f(["source",q.h(0,"name"),"group",A.c([p],o),"values",A.H9(r,s.d,A.c([p],o))],t.N,t.z))},
$S:1}
A.rz.prototype={
$0(){var s=this,r=s.a
return r.k(new A.ra(r,s.b,s.c,s.d))},
$S:0}
A.ra.prototype={
$0(){var s,r,q,p,o=this,n=A.c([],t.s)
for(s=o.c,r=s.$ti,s=new A.R(s,s.gl(0),r.i("R<I.E>")),q=o.d,r=r.i("I.E");s.m();){p=s.d
if(p==null)p=r.a(p)
if(p!==q)n.push(p)}return A.bT(o.a,o.b.$1(A.f(["group",n],t.N,t.z)))},
$S:1}
A.rA.prototype={
$0(){var s=this,r=s.b
return r.k(new A.r9(s.a,r,s.c,s.d,s.e,s.f))},
$S:0}
A.r9.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=A.c([],t.t)
for(s=h.d,r=s.length,q=h.e,p=h.a,o=t.N,n=t.z,m=h.f,l=0;l<s.length;s.length===r||(0,A.p)(s),++l){k=s[l]
if(k===q){j=A.e8(null,null,o,n)
j.v(0,k)
i=k.h(0,"column")
j.j(0,"column",i==null?m:i)
j=A.F8(j,p.a)}else j=k
g.push(j)}return A.bT(h.b,h.c.$1(A.f(["values",g],o,n)))},
$S:1}
A.rB.prototype={
$0(){var s=this,r=s.a
return r.k(new A.r8(r,s.b,s.c,s.d,s.e))},
$S:0}
A.r8.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f,e
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:g=p.a
f=p.b
s=3
return A.j(g.b.a4("Neuer Name des Werts "+f+":",f),$async$$0)
case 3:e=b
if(e!=null){o=B.a.A(e)
f=o.length===0||o===f}else f=!0
if(f){s=1
break}f=A.c([],t.t)
for(o=p.d,n=o.length,m=p.e,l=t.N,k=t.z,j=0;j<o.length;o.length===n||(0,A.p)(o),++j){i=o[j]
if(i===m){h=A.e8(null,null,l,k)
h.v(0,i)
h.j(0,"name",B.a.A(e))}else h=i
f.push(h)}s=4
return A.j(A.bT(g,p.c.$1(A.f(["values",f],l,k))),$async$$0)
case 4:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.rC.prototype={
$0(){var s=this,r=s.a
return r.k(new A.r7(r,s.b,s.c,s.d))},
$S:0}
A.r7.prototype={
$0(){var s,r,q,p,o,n=this,m=A.c([],t.t)
for(s=n.c,r=s.length,q=n.d,p=0;p<s.length;s.length===r||(0,A.p)(s),++p){o=s[p]
if(o!==q)m.push(o)}return A.bT(n.a,n.b.$1(A.f(["values",m],t.N,t.z)))},
$S:1}
A.rD.prototype={
$0(){var s=this.a
return s.k(new A.r6(s,this.b))},
$S:0}
A.r6.prototype={
$0(){return A.dB(this.a,this.b)},
$S:1}
A.rE.prototype={
$0(){var s=this.a
return s.k(new A.r5(s,this.b))},
$S:0}
A.r5.prototype={
$0(){return A.dB(this.a,this.b+1)},
$S:1}
A.rF.prototype={
$0(){var s=this.a
return s.k(new A.r4(s,this.b))},
$S:0}
A.r4.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o,n
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.j(p.b.a4("Neuer Name der Spalte "+o+" (Formeln, die sie nennen, werden mitgeschrieben):",o),$async$$0)
case 2:n=b
s=n!=null?3:4
break
case 3:s=5
return A.j(A.er(p,o,n),$async$$0)
case 5:case 4:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.rH.prototype={
$0(){var s=this.b
return s.k(new A.r3(this.a,s,this.c))},
$S:0}
A.r3.prototype={
$0(){var s,r,q,p=this.b,o=A.u(t.N,t.z)
o.j(0,"region",p.c.c)
s=this.c
o.j(0,"name",s)
r=this.a
q=r.a
if(q!=null)o.j(0,"format",q)
return p.M("set_format",o,new A.qZ(r,s))},
$S:6}
A.qZ.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.b+": "+this.a.b+"."},
$S:4}
A.rI.prototype={
$0(){var s=this.a
return s.k(new A.r2(s,this.b,this.c))},
$S:0}
A.r2.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o,n,m
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
n=q.c.h(0,"format")
s=2
return A.j(p.b.a4("Zahlenformat der Spalte "+o+', wie Excel es schreibt (z. B. #,##0.00 "\u20ac", 0.0%, dd.mm.yyyy):',A.b(n==null?"":n)),$async$$0)
case 2:m=b
s=m!=null?3:4
break
case 3:s=5
return A.j(p.M("set_format",A.f(["region",p.c.c,"name",o,"format",B.a.A(m)],t.N,t.z),new A.qY(o,m)),$async$$0)
case 5:case 4:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.qY.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": "+this.b+"."},
$S:4}
A.rJ.prototype={
$0(){var s=this.b
return s.k(new A.rs(this.a,s,this.c))},
$S:0}
A.rs.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m,l,k,j,i
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:o=p.a.a,n=o.length,m=p.b,l=p.c,k=l+"_",j=0
case 3:if(!(j<o.length)){s=5
break}i=o[j].a
s=6
return A.j(A.c6(m,k+i+' = pl.col("'+l+'").struct.field("'+i+'")',null),$async$$0)
case 6:if(!b){s=1
break}case 4:o.length===n||(0,A.p)(o),++j
s=3
break
case 5:m.dx=l
case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.rK.prototype={
$0(){var s=this.a
return s.k(new A.rr(s,this.b))},
$S:0}
A.rr.prototype={
$0(){var s=this.b
return A.c6(this.a,s+'_anzahl = pl.col("'+s+'").list.len()',null)},
$S:13}
A.rL.prototype={
$0(){var s=this.a
return s.k(new A.rq(s,this.b))},
$S:0}
A.rq.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.c9(s,r,this.b,"")},
$S:1}
A.rM.prototype={
$0(){var s=this.a
return s.k(new A.rp(s,this.b,this.c))},
$S:0}
A.rp.prototype={
$0(){return A.dC(this.a,this.b,this.c-1)},
$S:1}
A.rN.prototype={
$0(){var s=this.a
return s.k(new A.ro(s,this.b,this.c))},
$S:0}
A.ro.prototype={
$0(){return A.dC(this.a,this.b,this.c+1)},
$S:1}
A.rO.prototype={
$0(){var s=this.a
return s.k(new A.rn(s,this.b))},
$S:0}
A.rn.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=5
return A.j(o.b.au("Die Spalte "+n+" l\xf6schen?"),$async$$0)
case 5:m=!b
if(m)b=m
else{s=3
break}s=4
break
case 3:s=6
return A.j(A.c8(o),$async$$0)
case 6:b=!b
case 4:if(b){s=1
break}o.dx=null
s=7
return A.j(o.M("drop_column",A.f(["region",o.c.c,"name",n],t.N,t.z),new A.qX(n)),$async$$0)
case 7:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.qX.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" gel\xf6scht."},
$S:4}
A.rP.prototype={
$0(){var s=this,r=s.a
return r.k(new A.rm(r,s.b,s.c,s.d))},
$S:0}
A.rm.prototype={
$0(){var s=this,r=t.N,q=t.z
return A.bw(s.a,A.f(["set",A.c([A.f(["row",s.b,"column",s.c.h(0,"name"),"value",s.d],r,q)],t.t)],r,q),null)},
$S:6}
A.rQ.prototype={
$0(){var s=this.a
return s.k(new A.rc(s,this.b,this.c))},
$S:0}
A.rc.prototype={
$0(){var s=t.N
return A.bw(this.a,A.f(["insert",A.f(["at",this.b,"rows",A.c([this.c.$0()],t.t)],s,t.K)],s,t.z),null)},
$S:6}
A.rS.prototype={
$0(){var s=this.a
return s.k(new A.r1(s,this.b,this.c))},
$S:0}
A.r1.prototype={
$0(){var s=t.N
return A.bw(this.a,A.f(["insert",A.f(["at",this.b+1,"rows",A.c([this.c.$0()],t.t)],s,t.K)],s,t.z),null)},
$S:6}
A.rT.prototype={
$0(){var s=this,r=s.a
return r.k(new A.r0(r,s.b,s.c,s.d,s.e))},
$S:0}
A.r0.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=k.a,i=t.N,h=t.z,g=A.u(i,h)
for(s=k.c,r=s.length,q=k.d,p=k.e,o=0;o<s.length;s.length===r||(0,A.p)(s),++o){n=s[o]
if(!q.$1(n)){m=A.n(n.h(0,"name"))
l=A.bV(j,p)
g.j(0,m,l==null?null:l.a.h(0,n.h(0,"name")))}}return A.bw(j,A.f(["insert",A.f(["at",k.b+1,"rows",A.c([g],t.t)],i,t.K)],i,h),null)},
$S:6}
A.rU.prototype={
$0(){var s=this.a
return s.k(new A.r_(this.b,s,this.c))},
$S:0}
A.r_.prototype={
$0(){var s,r,q=this
if(q.a){s=q.b.db
r=A.S(s,A.t(s).c)}else r=A.c([q.c],t._)
s=q.b
s.db.a6(0)
return A.bw(s,A.f(["delete",r],t.N,t.z),null)},
$S:6}
A.q2.prototype={
$0(){var s=this.a
return s.k(new A.pG(s,this.b))},
$S:0}
A.pG.prototype={
$0(){var s=t.N
return A.bw(this.a,A.f(["insert",A.f(["rows",A.c([this.b.$0()],t.t)],s,t.p)],s,t.z),new A.pa())},
$S:6}
A.pa.prototype={
$1(a){t.P.a(a)
return"Zeile angef\xfcgt."},
$S:4}
A.q3.prototype={
$0(){var s=this.a
return s.k(A.DS(s))},
$S:0}
A.q4.prototype={
$0(){var s=this.a
return s.k(new A.pF(s,this.b))},
$S:0}
A.pF.prototype={
$0(){var s=this.b
return A.cI(this.a,A.b(s.h(0,"name"))+"_Auswertung",A.f(["source",s.h(0,"name")],t.N,t.z))},
$S:1}
A.qf.prototype={
$0(){var s=this.a
return s.k(new A.pE(s))},
$S:0}
A.pE.prototype={
$0(){var s=this.a,r=s.db,q=A.S(r,A.t(r).c)
r.a6(0)
return A.bw(s,A.f(["delete",q],t.N,t.z),null)},
$S:6}
A.qq.prototype={
$0(){var s=this.a
return s.k(new A.pD(s,this.b))},
$S:0}
A.pD.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m,l,k,j
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:k=p.a
j=k.dx
if(j!=null){j=p.b.h(0,j)
j=(j==null?null:j.h(0,"logic"))==null}else j=!1
o=j?k.dx:null
j=k.b
n=o==null
s=3
return A.j(j.aR("Suchen nach ("+(n?"in allen Datenspalten":"in der Spalte "+o)+"; in Text \xfcberall, wo es steht, bei Zahlen die ganze Zahl):"),$async$$0)
case 3:m=b
if(m==null||m.length===0){s=1
break}s=4
return A.j(j.aR("\xbb"+m+"\xab ersetzen durch:"),$async$$0)
case 4:l=b
if(l==null){s=1
break}j=A.u(t.N,t.z)
j.j(0,"region",k.c.c)
j.j(0,"find",m)
j.j(0,"with",l)
if(!n)j.j(0,"column",o)
s=5
return A.j(k.M("replace",j,new A.p9(m,k)),$async$$0)
case 5:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.p9.prototype={
$1(a){var s,r
t.P.a(a)
if(J.i(a.h(0,"changed"),0))s="\xbb"+this.a+"\xab kommt nicht vor."
else{s=A.b(a.h(0,"changed"))
r=a.h(0,"then")==null?"":this.b.bl(a)
r=s+" Werte ersetzt. "+r
s=r}return s},
$S:4}
A.qu.prototype={
$0(){var s=this.a
return s.k(new A.pC(s))},
$S:0}
A.pC.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.j(p.b.aR("Name der Ansicht (Filter und Sortierung von jetzt):"),$async$$0)
case 2:o=b
s=o!=null&&o.length!==0?3:4
break
case 3:s=5
return A.j(p.M("save_view",A.f(["name",o,"region",p.c.c,"view",p.y.geU()],t.N,t.z),new A.p8(o)),$async$$0)
case 5:case 4:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.p8.prototype={
$1(a){t.P.a(a)
return"Ansicht \xbb"+this.a+"\xab gespeichert."},
$S:4}
A.qv.prototype={
$0(){var s=this.a
return s.k(new A.pB(s))},
$S:0}
A.pB.prototype={
$0(){var s,r=this.a,q=A.u(t.N,t.z)
q.j(0,"what","xlsx")
q.j(0,"region",r.c.c)
s=r.y
if(s.a.a!==0||s.c.length!==0||s.b.length!==0)q.j(0,"view",s.gba())
return A.ew(r,q,new A.p7(r))},
$S:1}
A.p7.prototype={
$1(a){t.P.a(a)
return"Als Excel-Datei gespeichert: "+A.b(a.h(0,"file"))+"."+A.DY(this.a,A.H(a.h(0,"values")))},
$S:4}
A.qw.prototype={
$0(){var s=this.a
return s.k(new A.pA(s,this.b,this.c))},
$S:0}
A.pA.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a
var $async$$0=A.A(function(a0,a1){if(a0===1)return A.w(a1,r)
for(;;)switch(s){case 0:d=q.a
c=d.c
a=A
s=2
return A.j(d.T("rows",A.f(["store",c.a,"region",c.c,"view",d.y.gba(),"limit",1e5],t.N,t.z)),$async$$0)
case 2:b=a.H(a1.h(0,"rows"))
c=t.s
p=A.c([],c)
for(o=q.b,n=o.length,m=0;m<o.length;o.length===n||(0,A.p)(o),++m)p.push(A.n(o[m].h(0,"name")))
p=A.c([B.b.B(p,"\t")],c)
for(n=b.length,l=q.c,m=0;m<b.length;b.length===n||(0,A.p)(b),++m){k=b[m]
j=A.c([],c)
for(i=o.length,h=0;h<o.length;o.length===i||(0,A.p)(o),++h){g=o[h]
f=k.h(0,g.h(0,"name"))
A:{if(typeof f=="number"){e=A.b0(f)
break A}if(A.dO(f)){e=A.aB(f)
break A}if(f==null){e=""
break A}e=A.k2(f,l.$1(g))
break A}j.push(e)}p.push(B.b.B(j,"\t"))}s=3
return A.j(d.b.bL(B.b.B(p,"\n")),$async$$0)
case 3:c=b.length
p=c===1?"Zeile":"Zeilen"
d.a9(""+c+" "+p+" kopiert: In Excel einf\xfcgen (Strg+V).")
return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.qx.prototype={
$0(){var s=this.a
return s.k(new A.pz(s))},
$S:0}
A.pz.prototype={
$0(){var s=this.a
return A.ew(s,A.f(["what","csv_excel","region",s.c.c,"view",s.y.gba()],t.N,t.z),new A.pi())},
$S:1}
A.pi.prototype={
$1(a){return"Geschrieben: "+A.b(t.P.a(a).h(0,"file"))+" (Strichpunkt, Dezimalkomma: Excel \xf6ffnet sie mit einem Doppelklick)"},
$S:4}
A.qy.prototype={
$0(){var s=this.a
return s.k(new A.py(s))},
$S:0}
A.py.prototype={
$0(){var s=this.a
return A.ew(s,A.f(["what","csv","region",s.c.c,"view",s.y.gba()],t.N,t.z),new A.ph())},
$S:1}
A.ph.prototype={
$1(a){return"Geschrieben: "+A.b(t.P.a(a).h(0,"file"))},
$S:4}
A.qz.prototype={
$0(){var s=this.a
return s.k(new A.px(s))},
$S:0}
A.px.prototype={
$0(){var s=this.a
return A.ew(s,A.f(["what","parquet","region",s.c.c],t.N,t.z),new A.pg())},
$S:1}
A.pg.prototype={
$1(a){return"Geschrieben: "+A.b(t.P.a(a).h(0,"file"))},
$S:4}
A.q5.prototype={
$0(){return this.a},
$S:21}
A.q6.prototype={
$0(){var s=this.a
return s.k(new A.pv(s,this.b,this.c))},
$S:0}
A.pv.prototype={
$0(){var s=this.a,r=s.c,q=t.N,p=A.aY(this.b,q,t.X),o=this.c
p.j(0,"banded",!o)
return s.M("set_table",A.f(["region",r.c,"set",A.f(["style",p],q,t.lb)],q,t.z),new A.pf(o))},
$S:6}
A.pf.prototype={
$1(a){t.P.a(a)
return this.a?"Zeilen ohne B\xe4nder.":"Geb\xe4nderte Zeilen."},
$S:4}
A.q7.prototype={
$0(){return this.a.$1("nototals")},
$S:0}
A.q8.prototype={
$0(){return this.a.$1("nofilters")},
$S:0}
A.q9.prototype={
$0(){var s=this.a
return s.k(new A.pu(s,this.b))},
$S:0}
A.pu.prototype={
$0(){return this.a.M("dedupe",A.f(["region",this.b.h(0,"name")],t.N,t.z),new A.pe())},
$S:6}
A.pe.prototype={
$1(a){var s,r,q,p
t.P.a(a)
if(J.i(a.h(0,"removed"),0))s="Keine doppelten Zeilen: Jede Zeile kommt nur einmal vor."
else{s=A.J(a.h(0,"removed"))
r=s===1?"doppelte Zeile":"doppelte Zeilen"
q=A.J(a.h(0,"rows"))
p=q===1?"Zeile bleibt":"Zeilen bleiben"
p=""+s+" "+r+" entfernt; "+(""+q+" "+p)+"."
s=p}return s},
$S:4}
A.qa.prototype={
$0(){return this.a.$1("nofields")},
$S:0}
A.qb.prototype={
$0(){var s=this.a
return s.k(new A.pt(s,this.b))},
$S:0}
A.pt.prototype={
$0(){return A.bT(this.a,A.aY(this.b,t.N,t.z))},
$S:1}
A.qc.prototype={
$0(){var s=this.a
return s.k(new A.ps(s,this.b,this.c))},
$S:0}
A.ps.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o,n,m,l,k,j,i,h
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:h=A.c([],t.s)
for(p=q.a,o=p.gag(),n=o.length,m=q.b,l=0;l<o.length;o.length===n||(0,A.p)(o),++l){k=o[l]
if(!J.i(k.h(0,"name"),m.h(0,"name")))j=J.i(k.h(0,"kind"),"table")||J.i(k.h(0,"kind"),"derived")
else j=!1
if(j)h.push(A.b(k.h(0,"name")))}o=q.c
s=2
return A.j(p.b.a4("Aus welcher Tabelle? ("+B.b.B(h,", ")+")",A.b(o.h(0,"source"))),$async$$0)
case 2:i=b
if(i!=null){h=B.a.A(i)
h=h.length!==0&&h!==o.h(0,"source")}else h=!1
s=h?3:4
break
case 3:h=A.aY(o,t.N,t.z)
h.j(0,"source",B.a.A(i))
s=5
return A.j(A.bT(p,h),$async$$0)
case 5:case 4:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.qd.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),this.a.dx)},
$S:2}
A.qe.prototype={
$0(){return this.a},
$S:21}
A.qg.prototype={
$1(a){var s=this.a
return A.b_(s,new A.pr(s,a))},
$S:3}
A.pr.prototype={
$0(){return this.a.y.c=this.b},
$S:0}
A.qh.prototype={
$0(){var s=this.a
return A.b_(s,new A.pq(s,this.b))},
$S:0}
A.pq.prototype={
$0(){return this.a.y.a.S(0,this.b.a)},
$S:0}
A.qi.prototype={
$0(){var s=this.a
return A.b_(s,new A.pp(s))},
$S:0}
A.pp.prototype={
$0(){var s=this.a.y
return s.d=!s.d},
$S:0}
A.qj.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j,i,h,g=this,f=null,e="held_rows",d="derived",c=g.a,b=A.n(c.a.h(0,"name")),a=g.b,a0=!a&&c.a.h(0,"logic")!=null,a1=g.c.$1(b),a2=a?B.c3.h(0,b):f
if(a&&b==="value")s=""
else{s=c.a.h(0,"polars")
s=A.bZ(s==null?c.a.h(0,"dtype"):s)}if(!a0)r=B.z
else r=J.i(c.a.h(0,"state"),"kept")?B.aa:B.a9
if(a0){q=g.d
p=c.a.h(0,"logic")
o=A.b(p)
n=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
p=n.b.test(o)||B.a.q(o,"pl.col(")?A.b(p):A.bl(A.b(p),q.gah(),!0,!0)
if(c.a.h(0,"why")!=null){o=!q.gP()||A.c7(q,q.c.c)?"Nicht berechnet":"Rechnet \xfcber die Excel-Mappe"
o="\n"+o+": "+A.cf(c.a.h(0,"why"))}else o=""
if(c.a.h(0,e)!=null){n=A.J(c.a.h(0,e))
if(!q.gP()||A.c7(q,q.c.c))q=(n===1?"1 Zeile":""+n+" Zeilen")+" nicht berechnet"
else q=(n===1?"1 Zeile rechnet":""+n+" Zeilen rechnen")+" \xfcber die Excel-Mappe"
q="\n"+q+": "+A.cf(c.a.h(0,"held_why"))}else q=""
n=g.e
n=A.dS(n.$1(c.a)).length===0?"":"\n"+A.dS(n.$1(c.a))
n="= "+p+o+q+n
q=n}else if(!J.i(c.a.h(0,d),!0)){q=g.e
p=A.dS(q.$1(c.a)).length===0?"Daten":"Daten \xb7 "+A.dS(q.$1(c.a))
o=q.$1(c.a)
q=p+(A.b(o==null?"":o).length===0||J.i(q.$1(c.a),"Null")?"":"\nIn Polars: "+A.b(q.$1(c.a)))}else{q=g.f
if(q.q(q,b))q="Gruppe: je Wert eine Zeile"
else{q=g.r
p=A.F(q)
m=A.a_(new A.r(q,p.i("v(1)").a(new A.pI(b)),p.i("r<1>")),t.P)
A:{q=t.f.b(m)
if(q){p=m.h(0,"expr")!=null
l=m}else{l=f
p=!1}if(p){q="= "+A.b(l.h(0,"expr"))+" je Gruppe"
break A}if(q)p=J.i(m.h(0,"how"),"count")
else p=!1
if(p){q="Anzahl der Zeilen je Gruppe"
break A}p={}
p.a=null
if(q){p.a=m
q=A.a_(new A.r(B.Z,t.kz.a(new A.pJ(p)),t.g3),t.O)
q=q==null?f:q.b
q=A.b(q==null?p.a.h(0,"how"):q)+" von "+A.b(p.a.h(0,"column"))+" je Gruppe"
break A}q=g.w
q="aus "+A.b(q==null?f:q.h(0,"source"))
break A}}}if(a1==null)p=""
else p=J.i(a1.h(0,"desc"),!0)?" \u25bc":" \u25b2"
o=g.y.h(0,b)
n=a?f:new A.pK(c,g.d,b,g.z)
if(g.Q)k=J.i(c.a.h(0,d),!0)&&!B.b.aO(g.r,new A.pL(b))
else k=!0
if(k)k=f
else{k=g.d
k=J.i(c.a.h(0,d),!0)?new A.pM(k,b,g.w,g.r):new A.pN(k,b)}c=a?B.d:g.as.$1(c.a)
j=g.at
i=A.az(j.h(0,b))
if(i==null)i=f
h=g.d
if(a&&b==="value"||!g.ay)a=f
else{a=h.y.a.h(0,b)
if(a==null)a=""
a=new A.av(f,f,f,!1,f,f,a,new A.pm(h,b),"Filter","Text enth\xe4lt \u2026, oder =, !=, <, <=, >, >= mit einem Wert, oder \xbbleer\xab",!1,!1,!1)}return A.D9(b,a0,a,!1,r,a2,p,n,k,new A.pn(h,g.ax,j,b),new A.po(g.x,b,a1),o,q,s,c,i)},
$S:112}
A.pI.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.pJ.prototype={
$1(a){return t.O.a(a).a===this.a.a.h(0,"how")},
$S:29}
A.po.prototype={
$1(a){var s
A.ac(a)
s=this.c
if(s==null)s=!1
else s=!J.i(s.h(0,"desc"),!0)?!0:null
return this.a.$3$add(this.b,s,a)},
$S:19}
A.pK.prototype={
$0(){var s=this,r=s.b,q=r.k1
if(q==null||q.a[2]===s.c){r=r.as
if(r!=null){r.w=new A.C(r.w.a,s.a.b)
r.x=null}}s.d.$1(s.c)},
$S:0}
A.pL.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.pM.prototype={
$1(a){var s=this,r=s.a
return r.k(new A.pd(a,s.b,r,s.c,s.d))},
$S:3}
A.pd.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f,e
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:e=B.a.A(p.a)
if(e.length===0||e===p.b){s=1
break}o=p.d
o.toString
n=t.N
m=t.z
o=A.aY(o,n,m)
l=A.c([],t.t)
for(k=p.e,j=k.length,i=p.b,h=0;h<k.length;k.length===j||(0,A.p)(k),++h){g=k[h]
if(J.i(g.h(0,"name"),i)){f=A.e8(null,null,n,m)
f.v(0,g)
f.j(0,"name",e)}else f=g
l.push(f)}o.j(0,"values",l)
s=3
return A.j(A.bT(p.c,o),$async$$0)
case 3:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.pN.prototype={
$1(a){var s=this.a
return s.k(new A.pc(s,this.b,a))},
$S:3}
A.pc.prototype={
$0(){return A.er(this.a,this.b,this.c)},
$S:1}
A.pn.prototype={
$1(a){var s=this
return s.a.k(new A.p6(s.b,s.c,s.d,a))},
$S:144}
A.p6.prototype={
$0(){var s=this,r=t.N,q=t.z,p=A.aY(s.b,r,q)
p.j(0,s.c,B.f.aA(B.f.aX(s.d),40,900))
return s.a.$1(A.f(["widths",p],r,q))},
$S:1}
A.pm.prototype={
$1(a){var s=this.a
return A.b_(s,new A.pb(s,a,this.b))},
$S:3}
A.pb.prototype={
$0(){var s=this.b
this.a.y.a.j(0,this.c,s)
return s},
$S:0}
A.ql.prototype={
$1(a){A.ac(a)},
$S:19}
A.qk.prototype={
$1(a){var s=this.a
return s.k(new A.pH(s,a))},
$S:3}
A.pH.prototype={
$0(){return A.c6(this.a,this.b,null)},
$S:13}
A.qt.prototype={
$2(a,b){return A.Bt(a,b,this.a.gds())},
$S:12}
A.qm.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this.a,i=j.as.gcD().a,h=i[0],g=i[1],f=i[2],e=i[3]
i=A.bV(j,h)
s=i==null?null:i.a
if(s==null||g===h)return
i=A.c([],t.t)
r=this.c
q=this.b
p=h+1
o=t.N
n=t.z
m=f
for(;;){if(!(m<=e&&m<q))break
if(!(m>=0&&m<r.length))return A.e(r,m)
if(r[m].h(0,"logic")==null){h=p
for(;;){if(!(h<=g&&h<j.at))break
l=A.bV(j,h)
k=l==null?null:l.b
if(A.cN(k)){if(!(m<r.length))return A.e(r,m)
l=r[m].h(0,"name")
if(!(m<r.length))return A.e(r,m)
i.push(A.f(["row",k,"column",l,"value",s.h(0,r[m].h(0,"name"))],o,n))}++h}}++m}if(i.length===0)return j.aa("Nichts auszuf\xfcllen: Die gew\xe4hlten Spalten sind berechnet.",!0)
j.k(new A.pw(j,i))},
$S:0}
A.pw.prototype={
$0(){var s=this.a,r=this.b
return A.bw(s,A.f(["set",r],t.N,t.z),new A.p5(r,s))},
$S:6}
A.p5.prototype={
$1(a){t.P.a(a)
return""+this.a.length+" Zellen ausgef\xfcllt. "+this.b.bl(a)},
$S:4}
A.qr.prototype={
$1(a){return this.a.y1=a},
$S:19}
A.qn.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this,i=j.a,h=i.as.gcD().a,g=h[0],f=h[1],e=h[2],d=h[3]
h=t.s
s=A.c([],h)
r=j.d
q=j.c
p=j.b
o=g
for(;;){if(!(o<=f&&o<i.at))break
n=A.c([],h)
m=e
for(;;){if(!(m<=d&&m<p))break
l=A.bV(i,o)
if(l==null)k=null
else{l=l.a
if(!(m>=0&&m<q.length))return A.e(q,m)
k=l.h(0,q[m].h(0,"name"))}A:{if(typeof k=="number"){l=A.b0(k)
break A}if(A.dO(k)){l=A.aB(k)
break A}if(k==null){l=""
break A}if(!(m>=0&&m<q.length))return A.e(q,m)
l=A.k2(k,r.$1(q[m]))
break A}n.push(l);++m}s.push(B.b.B(n,"\t"));++o}return B.b.B(s,"\n")},
$S:115}
A.qo.prototype={
$1(a8){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0={},a1=this.a,a2=a1.as.w,a3=a2.a,a4=a2.b,a5=t.t,a6=A.c([],a5),a7=A.c([],a5)
a0.a=0
a5=t.s
s=A.c(A.a6(a8,"\r","").split("\n"),a5)
if(s.length!==0&&B.b.ga7(s).length===0){if(0>=s.length)return A.e(s,-1)
s.pop()}for(r=t.N,q=A.aR(s,0,r),p=J.a1(q.a),o=q.b,q=new A.a4(p,o,A.t(q).i("a4<1>")),n=t.z,m=this.b,l=this.c;q.m();){k=q.c
k=k>=0?new A.C(o+k,p.gp()):A.W(A.af())
j=a3+k.a
i=j>=a1.at
if(i)h=null
else{j=A.bV(a1,j)
h=j==null?null:j.b}g=A.u(r,n)
for(k=A.aR(A.c(k.b.split("\t"),a5),0,r),j=J.a1(k.a),f=k.b,k=new A.a4(j,f,A.t(k).i("a4<1>")),e=h==null,d=!i;k.m();){c=k.c
c=c>=0?new A.C(f+c,j.gp()):A.W(A.af())
b=c.b
c=a4+c.a
if(c<m){if(!(c>=0&&c<l.length))return A.e(l,c)
a=l[c]}else a=null
if(e&&d||a==null||a.h(0,"logic")!=null)++a0.a
else if(i)g.j(0,A.n(a.h(0,"name")),A.hC(b,A.a3(a.h(0,"dtype"))))
else B.b.t(a6,A.f(["row",h,"column",a.h(0,"name"),"value",A.hC(b,A.a3(a.h(0,"dtype")))],r,n))}if(g.a!==0)B.b.t(a7,g)}a5=a6.length
if(a5===0&&a7.length===0)return a1.aa("Nichts eingef\xfcgt: Die Zellen sind berechnet oder liegen neben der Tabelle.",!0)
a1.k(new A.pk(a0,a1,a6,a7,a5+B.b.aU(a7,0,new A.pl(),t.S)))},
$S:3}
A.pl.prototype={
$2(a,b){A.J(a)
t.P.a(b)
return a+b.gl(b)},
$S:51}
A.pk.prototype={
$0(){var s=this,r=s.b,q=t.N,p=A.u(q,t.z),o=s.c
if(o.length!==0)p.j(0,"set",o)
o=s.d
if(o.length!==0)p.j(0,"insert",A.f(["rows",o],q,t.p))
return A.bw(r,p,new A.p4(s.a,s.e,o,r))},
$S:6}
A.p4.prototype={
$1(a){var s,r,q=this
t.P.a(a)
s=q.c.length
s=s===0?"":", "+s+" neue Zeilen"
r=q.a.a
r=r>0?", "+r+" ausgelassen (berechnet oder neben der Tabelle)":""
return""+q.b+" Werte eingef\xfcgt"+s+r+". "+q.d.bl(a)},
$S:4}
A.qs.prototype={
$1(a){var s,r,q,p=this.a
if(a>=p.at)return B.cW
s=A.bV(p,a)
r=s==null?null:s.b
if(r==null)return B.cX
s=p.db.q(0,r)
q=this.b?"Zeile w\xe4hlen (zum L\xf6schen); rechte Maustaste: einf\xfcgen, verdoppeln, l\xf6schen":null
return new A.cX(""+(r+1),q,s,new A.pj(p,r))},
$S:61}
A.pj.prototype={
$0(){var s=this.a,r=s.db,q=this.b
if(r.q(0,q))r.S(0,q)
else r.t(0,q)
s.H()},
$S:0}
A.qp.prototype={
$0(){var s,r=this,q=null,p=r.a?t.Y.a(r.b.ay.h(0,r.c.h(0,"name"))):q,o=p==null
if(o)s=""
else{s=A.ES(p.h(0,"sum"),r.c.h(0,"format"))
if(s==null)s=A.aB(p.h(0,"sum"))}return new A.b6(s,!0,B.z,q,o?q:"Anzahl "+A.b(p.h(0,"count"))+", Minimum "+A.aB(p.h(0,"min"))+", Maximum "+A.aB(p.h(0,"max")),q,q,q,q)},
$S:117}
A.uh.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.b+" hei\xdft jetzt "+this.a.a+"."},
$S:4}
A.ue.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" verschoben."},
$S:4}
A.uf.prototype={
$2(a,b){return A.aW(a)+A.aW(b)},
$S:118}
A.uT.prototype={
$1(a){return B.a.Y(B.b.ga7(A.b(a).split("/")),A.q("\\.parquet$",!0,!1,!1),"")},
$S:15}
A.uQ.prototype={
$0(){var s=this.a
return s.k(new A.uP(s,this.b))},
$S:0}
A.uP.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
return A.ex(s,r,A.b(this.b.h(0,"file")))},
$S:1}
A.uR.prototype={
$0(){var s=this.a
return s.k(new A.uO(s))},
$S:0}
A.uO.prototype={
$0(){return this.a.M("outside",A.f(["keep",!0],t.N,t.z),new A.uM())},
$S:6}
A.uM.prototype={
$1(a){t.P.a(a)
return"Die \xc4nderung von au\xdfen ist \xfcbernommen; \xbbR\xfcckg\xe4ngig\xab nimmt sie zur\xfcck."},
$S:4}
A.uS.prototype={
$0(){var s=this.a
return s.k(new A.uN(s))},
$S:0}
A.uN.prototype={
$0(){return this.a.M("outside",A.f(["keep",!1],t.N,t.z),new A.uL())},
$S:6}
A.uL.prototype={
$1(a){t.P.a(a)
return"Die \xc4nderung von au\xdfen ist verworfen: die Daten wie zuvor."},
$S:4}
A.oF.prototype={
$2(a,b){var s
A.J(a)
s=A.az(t.P.a(b).h(0,"cells"))
s=s==null?null:B.f.al(s)
return a+(s==null?0:s)},
$S:51}
A.oG.prototype={
$0(){var s=this.a
return s.k(new A.oE(this.b,s))},
$S:0}
A.oE.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o,n,m
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:o=q.a
n=A.b(o.h(0,"cell"))
m=B.a.q(n,"!")?B.a.u(n,0,B.a.cv(n,"!")):null
s=m!=null?2:3
break
case 2:p=q.b
s=4
return A.j(p.ao(new A.a5(p.c.a,B.E,m)),$async$$0)
case 4:case 3:q.b.aa(n+": Excel hat "+A.aB(o.h(0,"excel"))+", hier "+A.aB(o.h(0,"here"))+".",!0)
return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.oH.prototype={
$0(){var s=this.a
return s.k(new A.oD(s,this.b))},
$S:0}
A.oD.prototype={
$0(){var s=this.b,r=s.h(0,"as")
return A.cI(this.a,A.b(r==null?s.h(0,"name"):r),t.f.a(s.h(0,"spec")).K(0,t.N,t.X))},
$S:1}
A.oI.prototype={
$0(){var s=this.b
return s.k(new A.oC(this.a,s))},
$S:0}
A.oC.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o,n,m
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.b
o=p.c
n=q.a
m=n.b
s=o.c!==m?2:3
break
case 2:s=4
return A.j(p.ao(new A.a5(o.a,B.i,m)),$async$$0)
case 4:case 3:p.dx=A.n(n.a.h(0,"name"))
o=A.b(n.a.h(0,"name"))
n=n.a.h(0,"why")
p.a9("\xbb"+o+"\xab rechnet \xfcber die Excel-Mappe: "+A.cf(B.b.gC(A.b(n==null?"":n).split(":")))+".")
return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.oJ.prototype={
$0(){var s=this.a
return s.k(A.Hm(s))},
$S:0}
A.oK.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
s.bd("closed",r,!0)
s.H()},
$S:0}
A.u9.prototype={
$1(a){var s=this.a
return s.k(new A.u5(s,this.b,a))},
$S:3}
A.u5.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.c9(s,r,this.b,this.c)},
$S:1}
A.u7.prototype={
$2(a,b){return A.FU(this.a,this.b,a,b,this.c)},
$S:119}
A.u6.prototype={
$0(){return A.D_(this.a,this.b)},
$S:0}
A.u8.prototype={
$2(a,b){return A.Bt(a,b,this.a.gds())},
$S:12}
A.ua.prototype={
$0(){var s=this.a
return s.k(new A.u4(s))},
$S:0}
A.u4.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.a
o=!p.cp
p.cp=o
s=o?2:3
break
case 2:s=4
return A.j(A.jh(p),$async$$0)
case 4:case 3:p.H()
return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.ug.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.vG.prototype={
$0(){return A.Hq(this.a)},
$S:0}
A.vC.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a
var $async$$0=A.A(function(a0,a1){if(a0===1)return A.w(a1,r)
for(;;)switch(s){case 0:p=q.a,o=p.gag(),n=o.length,m=p.cy,l=t.N,k=t.z,j=0
case 2:if(!(j<o.length)){s=4
break}i=o[j]
h=p.c
g=p.w
f=A.b(h.a)+"|"+A.b(g==null?null:g.h(0,"version"))+"|"+A.b(i.h(0,"name"))
s=!m.U(f)?5:6
break
case 5:e=m
d=f
c=B.f
b=A
a=J
s=7
return A.j(p.T("rows",A.f(["store",p.c.a,"region",i.h(0,"name"),"offset",0,"limit",0],l,k)),$async$$0)
case 7:e.j(0,d,c.al(b.aW(a.aa(a1,"all"))))
case 6:case 3:o.length===n||(0,A.p)(o),++j
s=2
break
case 4:p.e=!0
return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.vE.prototype={
$0(){var s=this.a
s.e=!1
s.H()
return null},
$S:0}
A.vH.prototype={
$1(a){return t.P.a(a).h(0,"derived")!=null},
$S:2}
A.vK.prototype={
$0(){var s=this.a
s.e=!1
s.d=!0
s.aJ(B.aH)},
$S:0}
A.vL.prototype={
$0(){var s=this.a
return s.k(new A.vJ(s))},
$S:0}
A.vJ.prototype={
$0(){var s=this.a
s.e=!1
return A.fV(s)},
$S:1}
A.vM.prototype={
$0(){var s=this.a
return s.k(new A.vI(s))},
$S:0}
A.vI.prototype={
$0(){var s=this.a
s.e=!1
return A.bU(s)},
$S:13}
A.vF.prototype={
$0(){return A.vs(this.a)},
$S:1}
A.vt.prototype={
$1(a){return!J.i(t.P.a(a).h(0,"kind"),"derived")},
$S:2}
A.vu.prototype={
$1(a){return J.i(t.P.a(a).h(0,"kind"),"table")},
$S:2}
A.vv.prototype={
$1(a){return!J.i(t.P.a(a).h(0,"kind"),"derived")},
$S:2}
A.vw.prototype={
$1(a){return J.i(t.P.a(a).h(0,"kind"),"derived")},
$S:2}
A.vx.prototype={
$0(){var s=this.a
return s.k(A.Ht(s))},
$S:0}
A.vy.prototype={
$0(){var s=this.b
return A.DN(this.a,A.b(s.h(0,"sheet")),A.b(s.h(0,"ref")),A.b(s.h(0,"name")))},
$S:0}
A.vz.prototype={
$0(){return this.a.b.aS(A.f(["file",this.b],t.N,t.z))},
$S:0}
A.vA.prototype={
$0(){var s=this.a
s.e=!1
A.hN(s,"history")},
$S:0}
A.vB.prototype={
$0(){var s=this.a
return s.aJ(new A.a5(s.c.a,B.F,null))},
$S:0}
A.vD.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
s.bd("steps",r,!0)
s.H()},
$S:0}
A.xg.prototype={
$0(){return A.jy(this.a)},
$S:1}
A.xd.prototype={
$1(a){return"Zur\xfcckgenommen: "+A.bo(t.P.a(a).h(0,"undone"))},
$S:4}
A.vY.prototype={
$0(){return A.hN(this.a,"legend")},
$S:0}
A.vR.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),this.a.c.a)},
$S:2}
A.vS.prototype={
$1(a){var s=this.a
return s.aJ(new A.a5(a,s.c.b,null))},
$S:3}
A.vT.prototype={
$0(){var s=this.a
return s.b.aS(s.bN.b)},
$S:0}
A.vU.prototype={
$0(){var s=this.a
return s.k(new A.vQ(s))},
$S:0}
A.vQ.prototype={
$0(){return this.a.dT("run",A.u(t.N,t.z))},
$S:6}
A.vV.prototype={
$0(){var s=this.a
return s.k(A.HI(s))},
$S:0}
A.vW.prototype={
$0(){var s=this.a
return s.k(new A.vP(s))},
$S:0}
A.vP.prototype={
$0(){return this.a.M("redo",A.u(t.N,t.z),new A.vO())},
$S:6}
A.vO.prototype={
$1(a){return"Wiederholt: "+A.bo(t.P.a(a).h(0,"redone"))},
$S:4}
A.xe.prototype={
$1(a){var s
A.n(a)
s=this.a
s.e=!1
s.b.cG("ribbon",a)
s.H()
return null},
$S:3}
A.w6.prototype={
$3(a,b,c){var s=null,r=this.a.cr.h(0,a)
return r==null?new A.h(a,s,s,B.d,s,b,s,c,!1,!1,s,s,B.c):r},
$2(a,b){return this.$3(a,b,"Zuerst eine Spalte w\xe4hlen: auf ihren Kopf oder eine ihrer Zellen klicken.")},
$S:120}
A.wo.prototype={
$1(a){return this.a.cr.h(0,a)},
$S:121}
A.w7.prototype={
$1(a){return J.i(t.P.a(a).h(0,"store"),this.a.c.a)},
$S:2}
A.w8.prototype={
$1(a){t.P.a(a)
return!J.i(a.h(0,"store"),this.a.c.a)&&!B.a.aG(A.b(a.h(0,"name")).toLowerCase(),".parquet")},
$S:2}
A.w9.prototype={
$0(){var s=this.a
return A.DN(s,A.or(s).a,A.or(s).b,null)},
$S:0}
A.wg.prototype={
$0(){var s=this.a
return s.k(new A.w5(s))},
$S:0}
A.w5.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:o=q.a
s=4
return A.j(A.bU(o),$async$$0)
case 4:s=b?2:3
break
case 2:p=o.c.a
p.toString
s=5
return A.j(A.dE(o,p,A.Ca(o)),$async$$0)
case 5:case 3:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.wh.prototype={
$0(){var s=this.a
return s.k(new A.w4(s,this.b))},
$S:0}
A.w4.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
return A.ex(s,r,A.b(this.b.h(0,"name")))},
$S:1}
A.wi.prototype={
$0(){var s=this.a,r=s.c,q=r.b===B.i?r.c:null
return s.aJ(new A.a5(r.a,B.A,q))},
$S:0}
A.wj.prototype={
$0(){var s=this.a
return s.k(new A.w3(s))},
$S:0}
A.w3.prototype={
$0(){return this.a.dT("run",A.u(t.N,t.z))},
$S:6}
A.wk.prototype={
$0(){var s=this.a
return s.aJ(new A.a5(s.c.a,B.F,null))},
$S:0}
A.wl.prototype={
$1(a){var s=this.a
return s.k(new A.w2(s,a))},
$S:3}
A.w2.prototype={
$0(){var s=this.a
return A.dF(s,A.b(s.gZ().h(0,"name")),this.b)},
$S:1}
A.wm.prototype={
$0(){var s=this.a
return s.k(new A.w1(s))},
$S:0}
A.w1.prototype={
$0(){var s=this.a
return A.cI(s,A.b(s.gZ().h(0,"name"))+"_Auswertung",A.f(["source",s.gZ().h(0,"name")],t.N,t.z))},
$S:1}
A.wn.prototype={
$0(){var s=this.a
return A.b_(s,new A.w0(s))},
$S:0}
A.w0.prototype={
$0(){var s=this.a
return s.p4=!s.p4},
$S:0}
A.wa.prototype={
$1(a){var s=this.a
return s.k(new A.w_(s,a))},
$S:3}
A.w_.prototype={
$0(){var s=this.a
return A.dF(s,A.b(s.gZ().h(0,"name")),this.b)},
$S:1}
A.wb.prototype={
$0(){var s=this.a,r=s.c,q=r.b===B.A?r.c:null
return s.aJ(new A.a5(r.a,B.i,q))},
$S:0}
A.wc.prototype={
$0(){var s=this.a
return s.aJ(new A.a5(s.c.a,B.E,null))},
$S:0}
A.wd.prototype={
$0(){return A.hN(this.a,"card")},
$S:0}
A.we.prototype={
$0(){return A.hN(this.a,"inspect")},
$S:0}
A.wf.prototype={
$0(){return A.hN(this.a,"history")},
$S:0}
A.vX.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i,h,g
A:{s=!1
if(a instanceof A.h){r=a.a
if(B.a_.h(0,r)!=null){s=a.w
if(s==null)s=""
r=B.a_.h(0,r)
r.toString
r=!B.a.q(s,r)
s=r}q=a}else q=null
if(s){s=q.f
r=q.r
p=q.a
o=q.w
if(o==null)o=s
n=B.a_.h(0,p)
m=q.x
l=q.y
k=q.z
j=q.Q
i=q.as
h=q.d
g=q.e
i=new A.h(p,q.b,q.c,h,g,s,r,o+" ("+A.b(n)+")",m,l,k,j,i)
s=i
break A}s=a
break A}return s},
$S:122}
A.xf.prototype={
$0(){return A.jx(this.a)},
$S:1}
A.x0.prototype={
$1(a){var s,r,q,p,o,n
t.P.a(a)
s=A.c([],t.s)
for(r=A.H(a.h(0,"tables")),q=r.length,p=0;p<r.length;r.length===q||(0,A.p)(r),++p){o=r[p]
if(o.h(0,"after")!=null)s.push(A.b(o.h(0,"name"))+": "+A.b(o.h(0,"before"))+" \u2192 "+A.b(o.h(0,"after"))+" Zeilen")}n=B.b.B(s,", ")
return"Daten aus "+this.a.a[0]+" \xfcbernommen. "+n+"."},
$S:4}
A.x2.prototype={
$1(a){var s=this.a
return s.k(new A.x3(s,t.eu.a(a)))},
$S:123}
A.x3.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.a
p.sdB(q.b)
s=2
return A.j(A.fU(p),$async$$0)
case 2:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.x4.prototype={
$1(a){t.P.a(a)
return J.i(a.h(0,"kind"),"table")&&a.h(0,"derived")==null},
$S:2}
A.xc.prototype={
$1(a){t.P.a(a)
return this.a.a[1]==="replace"?"entf\xe4llt":"bleibt"},
$S:4}
A.x5.prototype={
$0(){var s=this.a
return s.k(new A.x1(s))},
$S:0}
A.x1.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.a
p.sdB(null)
p.sdC(null)
p.H()
return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.x6.prototype={
$0(){var s=this.b.a
return this.a.$1(new A.cc([s[0],"replace",s[2],s[3]]))},
$S:0}
A.x7.prototype={
$0(){var s=this.b.a
return this.a.$1(new A.cc([s[0],"append",s[2],s[3]]))},
$S:0}
A.x8.prototype={
$0(){var s=this,r=s.b.a,q=r[0],p=r[2]
if(p.length===0&&s.c.length!==0)p=A.c([B.b.gC(s.c)],t.s)
return s.a.$1(new A.cc([q,"upsert",p,r[3]]))},
$S:0}
A.x9.prototype={
$1(a){var s=this.b.a
return this.a.$1(new A.cc([s[0],"upsert",A.c([a],t.s),s[3]]))},
$S:3}
A.xa.prototype={
$0(){var s=this.b.a
return this.a.$1(new A.cc([s[0],s[1],s[2],!s[3]]))},
$S:0}
A.xb.prototype={
$0(){var s=this.a
return s.k(A.HH(s))},
$S:0}
A.vZ.prototype={
$1(a){t.P.a(a)
return"Tabelle "+this.b+" hei\xdft jetzt "+this.a.a+"."},
$S:4}
A.wW.prototype={
$1(a){return J.i(t.P.a(a).h(0,"kind"),"stack")},
$S:2}
A.wX.prototype={
$1(a){return!J.i(t.P.a(a).h(0,"kind"),"stack")},
$S:2}
A.wY.prototype={
$0(){var s,r,q,p="kind",o=null,n=this.a,m=A.n(n.h(0,"name")),l=!J.i(n.h(0,p),"stack"),k=this.b,j=new A.x_(k,m),i=k.c,h=n.h(0,p),g=B.C.h(0,h)
h=g==null?A.b(h):g
g=n.h(0,p)
s=B.C.h(0,g)
g=s==null?A.b(g):s
s=l?" \xb7 Doppelklick: umbenennen":""
r=k.c
j=l?j:o
q=A.c([],t.h)
if(l)q.push(new A.h("rename",o,o,B.d,o,"Umbenennen \u2026",new A.wS(k,m),o,!1,!1,o,o,B.c))
if(J.i(n.h(0,p),"table")||J.i(n.h(0,p),"derived"))q.push(new A.h("derive.from",o,o,B.d,o,"Mit PivotTable zusammenfassen",new A.wT(k,m),"Eine neue Tabelle, die sich aus dieser ergibt und ihr folgt: gefiltert, mit einer anderen verbunden, gruppiert",!1,!1,o,o,B.c))
if(l)q.push(new A.h("delete",o,o,B.d,o,"L\xf6schen",new A.wU(k,m),o,!1,!1,o,o,B.c))
return k.jd(m,new A.a5(i.a,i.b,m),q,h,m===r.c,j,g+s)},
$S:21}
A.x_.prototype={
$1(a){var s=this.a
return s.k(new A.wV(s,this.b,a))},
$S:3}
A.wV.prototype={
$0(){return A.dF(this.a,this.b,this.c)},
$S:1}
A.wS.prototype={
$0(){var s=this.a
return s.k(new A.wQ(s,this.b))},
$S:0}
A.wQ.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o,n
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.j(p.b.a4("Neuer Name der Tabelle "+o+":",o),$async$$0)
case 2:n=b
s=n!=null?3:4
break
case 3:s=5
return A.j(A.dF(p,o,n),$async$$0)
case 5:case 4:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.wT.prototype={
$0(){var s=this.a
return s.k(new A.wP(s,this.b))},
$S:0}
A.wP.prototype={
$0(){var s=this.b
return A.cI(this.a,s+"_Auswertung",A.f(["source",s],t.N,t.z))},
$S:1}
A.wU.prototype={
$0(){var s=this.a
return s.k(new A.wO(s,this.b))},
$S:0}
A.wO.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:n=p.a
m=p.b
s=3
return A.j(n.b.au("Die Tabelle "+m+" l\xf6schen?"),$async$$0)
case 3:if(!b){s=1
break}o=n.c
s=o.c!==m?4:5
break
case 4:s=6
return A.j(n.ao(new A.a5(o.a,o.b,m)),$async$$0)
case 6:case 5:s=7
return A.j(A.c8(n),$async$$0)
case 7:if(!b){s=1
break}s=10
return A.j(n.M("drop_table",A.f(["region",m],t.N,t.z),new A.wN(m)),$async$$0)
case 10:s=b!=null?8:9
break
case 8:m=n.c
s=11
return A.j(n.ao(new A.a5(m.a,m.b,null)),$async$$0)
case 11:case 9:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.wN.prototype={
$1(a){t.P.a(a)
return"Tabelle "+this.a+" gel\xf6scht."},
$S:4}
A.wZ.prototype={
$0(){var s=this.a
return s.k(new A.wR(s))},
$S:0}
A.wR.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:o=q.a
s=4
return A.j(A.bU(o),$async$$0)
case 4:s=b?2:3
break
case 2:p=o.c.a
p.toString
s=5
return A.j(A.dE(o,p,A.Ca(o)),$async$$0)
case 5:case 3:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.vN.prototype={
$1(a){var s
switch(A.b(a)){case"a table made from others":s="Auswertung"
break
case"an expression of Polars":s="Polars-Ausdruck"
break
case"rows with formulas or values of their own":s="Zeilen mit eigener Formel"
break
case"the rows of a view":s="Zeilen einer Ansicht"
break
default:s="Formel, die Excel so nicht hat"
break}return s},
$S:15}
A.wq.prototype={
$0(){var s=this.a
return s.k(new A.wp(s,this.b))},
$S:0}
A.wp.prototype={
$0(){return A.jj(this.a,t.f.a(this.b.b).K(0,t.N,t.z))},
$S:1}
A.wL.prototype={
$1(a){var s=0,r=A.z(t.H),q=this,p,o,n,m
var $async$$1=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:p=q.a
o=t.N
n=t.z
s=2
return A.j(p.T("open",A.f(["file",a],o,n)),$async$$1)
case 2:m=c
s=3
return A.j(p.T("run",A.f(["store",m.h(0,"store")],o,n)),$async$$1)
case 3:p.d=!1
s=4
return A.j(p.ao(new A.a5(A.n(m.h(0,"store")),B.i,null)),$async$$1)
case 4:p.bd("closed",A.n(m.h(0,"store")),!1)
if(p.gP())p.a9(a+" ist ge\xf6ffnet.")
return A.x(null,r)}})
return A.y($async$$1,r)},
$S:27}
A.wM.prototype={
hF(a){var s=0,r=A.z(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b
var $async$$1=A.A(function(a0,a1){if(a0===1){o.push(a1)
s=p}for(;;)switch(s){case 0:if(B.a.A(a).length===0){s=1
break}j=t.N
i=A.c2(j)
h=n.a
g=h.r
g=A.H(g==null?null:g.h(0,"stores"))
f=g.length
e=0
for(;e<g.length;g.length===f||(0,A.p)(g),++e)i.t(0,A.b(g[e].h(0,"name")).toLowerCase())
m="Eingef\xfcgt"
for(d=2;i.q(0,m.toLowerCase());++d)m="Eingef\xfcgt "+d
p=4
s=7
return A.j(h.T("new_table",A.f(["store",m,"name","Tabelle1","text",a],j,t.z)),$async$$1)
case 7:l=a1
h.a9("Eingef\xfcgt: "+A.b(J.aa(l,"rows"))+" Zeilen, "+A.b(J.aa(l,"columns"))+" Spalten. Namen und Typen der Spalten lassen sich an ihren K\xf6pfen \xe4ndern.")
p=2
s=6
break
case 4:p=3
b=o.pop()
k=A.ae(b)
j=h.aa("Das Eingef\xfcgte lie\xdf sich nicht als Tabelle lesen: "+A.b(k),!0)
q=j
s=1
break
s=6
break
case 3:s=2
break
case 6:h.d=!1
s=8
return A.j(h.ao(new A.a5(m,B.i,"Tabelle1")),$async$$1)
case 8:case 1:return A.x(q,r)
case 2:return A.w(o.at(-1),r)}})
return A.y($async$$1,r)},
$1(a){return this.hF(a)},
$S:27}
A.wC.prototype={
$1(a){return!B.b.aO(this.a,new A.wB(A.n(a)))},
$S:8}
A.wB.prototype={
$1(a){return J.i(t.P.a(a).h(0,"store"),this.a)},
$S:2}
A.wK.prototype={
$1(a){var s=A.q("\\.(parquet|csv|tsv)$",!0,!1,!1)
return s.b.test(a.toLowerCase())},
$S:8}
A.wE.prototype={
$1(a){return this.a.k(new A.wz(this.b,a))},
$S:3}
A.wz.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.wD.prototype={
$2(a,b){return this.a.k(new A.wA(this.b,a,t.I.a(b),this.c))},
$S:124}
A.wA.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.b
s=2
return A.j(q.a.$2(p,q.c),$async$$0)
case 2:s=3
return A.j(q.d.$1(p),$async$$0)
case 3:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.wF.prototype={
$0(){var s=this.a
return s.k(new A.wy(s,this.b))},
$S:0}
A.wy.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.b
o=A
s=3
return A.j(q.a.dS("sample"),$async$$0)
case 3:s=2
return A.j(p.$1(o.b(b.h(0,"file"))),$async$$0)
case 2:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.wG.prototype={
$0(){var s,r,q,p,o=this,n=null,m=o.a,l=A.n(m.h(0,"name")),k=A.a3(m.h(0,"store"))
m=o.b.h(0,k)
s=J.i(m==null?n:m.h(0,"workbook"),!0)
m=A.c([],t.T)
r=k==null
q=!r
if(q)m.push(o.c.fQ(l,new A.a5(k,B.i,n),"Weiterarbeiten, wo man war"))
else m.push(new A.m(l,B.c,n,n))
if(r)p="noch nicht ge\xf6ffnet"
else p=s||o.d.$1(l)?"ge\xf6ffnet":"ge\xf6ffnet, arbeitet ohne die Mappe"
m.push(new A.m(p,B.h,!q||s||o.d.$1(l)?n:"Die Mappe wurde abgel\xf6st: Die Daten mit ihren Formeln sind das Dokument",n))
if(!q||B.a.aG(l.toLowerCase(),".parquet"))m.push(B.G)
else m.push(new A.h("refresh",n,n,B.d,n,"Daten aktualisieren \u2026",new A.ww(o.c,k,l),"Die Datei hat neue Zahlen: Ihre Zeilen kommen in die Tabellen hier. Formeln, Namen und alles, was hier ge\xe4ndert wurde, bleiben",!1,!1,n,n,B.c))
q=r?"\xd6ffnen":"neu einlesen \u2026"
p=r?"open":"reopen"
r=r?n:"Die Datei noch einmal lesen; was hier ge\xe4ndert wurde, wird ersetzt"
m.push(new A.h(p,n,n,B.d,n,q,new A.wx(o.c,k,l,o.e),r,!1,!1,n,n,B.c))
return new A.aZ(m,!1)},
$S:28}
A.ww.prototype={
$0(){var s=this.a
return s.k(new A.ws(s,this.b,this.c))},
$S:0}
A.ws.prototype={
$0(){return A.ex(this.a,this.b,this.c)},
$S:1}
A.wx.prototype={
$0(){var s=this,r=s.a
return r.k(new A.wr(s.b,r,s.c,s.d))},
$S:0}
A.wr.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.a==null
if(p)b=p
else{s=4
break}s=5
break
case 4:s=6
return A.j(q.b.b.au(q.c+" neu einlesen? Was hier seit dem \xd6ffnen ge\xe4ndert wurde, wird durch den Inhalt der Datei ersetzt."),$async$$0)
case 6:case 5:s=b?2:3
break
case 2:s=7
return A.j(q.d.$1(q.c),$async$$0)
case 7:case 3:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.wH.prototype={
$0(){var s=this.a
return s.k(new A.wv(s,this.b,this.c))},
$S:0}
A.wv.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:s=3
return A.j(p.a.b.eL(),$async$$0)
case 3:n=b
if(n==null){s=1
break}o=n.a
s=4
return A.j(p.b.$2(o,n.b),$async$$0)
case 4:s=5
return A.j(p.c.$1(o),$async$$0)
case 5:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.wI.prototype={
$0(){var s=this.b
return s.k(new A.wu(this.a,s))},
$S:0}
A.wu.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:s=4
return A.j(q.a.a.$0(),$async$$0)
case 4:s=b?2:3
break
case 2:p=q.b
p.a9("In diesem Ordner wird jetzt gearbeitet: Was sich \xe4ndert, wird dort gespeichert.")
s=5
return A.j(p.a3(),$async$$0)
case 5:case 3:return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.wJ.prototype={
$0(){var s=this.a
return s.k(new A.wt(s))},
$S:0}
A.wt.prototype={
$0(){var s=0,r=A.z(t.H),q,p=this,o,n,m
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:n=p.a
s=3
return A.j(n.b.aR("Name der neuen Tabelle:"),$async$$0)
case 3:m=b
if(m==null||B.a.A(m).length===0){s=1
break}o=B.a.A(m)
s=6
return A.j(A.dE(n,o,"Tabelle1"),$async$$0)
case 6:s=b?4:5
break
case 4:n.d=!1
s=7
return A.j(n.ao(new A.a5(o,B.i,null)),$async$$0)
case 7:case 5:case 1:return A.x(q,r)}})
return A.y($async$$0,r)},
$S:1}
A.yn.prototype={
$0(){return A.HO(this.a)},
$S:0}
A.yf.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.a
p.p1="inspect"
s=2
return A.j(A.h_(p),$async$$0)
case 2:p.H()
return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.y8.prototype={
hG(a){var s=0,r=A.z(t.H),q=this,p,o,n,m,l
var $async$$1=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:o=t.N
n=t.z
m=A.u(o,n)
l=q.b
m.j(0,"row",l)
p=q.c
m.j(0,"column",p)
m.v(0,a)
s=2
return A.j(A.bw(q.a,A.f(["set",A.c([m],t.t)],o,n),new A.y9(p,l,a)),$async$$1)
case 2:return A.x(null,r)}})
return A.y($async$$1,r)},
$1(a){return this.hG(t.P.a(a))},
$S:32}
A.y9.prototype={
$1(a){var s
t.P.a(a)
s=this.c
s=J.i(s.h(0,"path"),"")?"":" \u203a "+A.b(s.h(0,"path"))
return"Ge\xe4ndert: "+this.a+", Zeile "+(this.b+1)+s+"."},
$S:4}
A.ya.prototype={
$0(){var s=this.a
return A.b_(s,new A.y7(s))},
$S:0}
A.y7.prototype={
$0(){var s=A.c([],t.J)
this.a.scu(s)
return s},
$S:0}
A.yb.prototype={
$0(){var s=this.c
return A.b_(s,new A.y6(this.a,this.b,s))},
$S:0}
A.y6.prototype={
$0(){var s=B.b.b_(this.a.a,0,this.b.a+1)
this.c.scu(s)
return s},
$S:0}
A.yc.prototype={
$0(){var s=this
return s.c.k(new A.y5(s.a,s.b,s.d))},
$S:0}
A.y5.prototype={
$0(){var s=A.k0(this.a.a),r=this.b.a
return this.c.$1(A.f(["path",s,"move",A.c([r,r-1],t._)],t.N,t.z))},
$S:1}
A.yd.prototype={
$0(){var s=this
return s.c.k(new A.y4(s.a,s.b,s.d))},
$S:0}
A.y4.prototype={
$0(){return this.c.$1(A.f(["path",A.k0(this.a.a),"remove",this.b.a],t.N,t.z))},
$S:1}
A.ye.prototype={
$0(){return this.b.k(new A.y3(this.a,this.c))},
$S:0}
A.y3.prototype={
$0(){var s,r,q=this.a,p=A.k0(q.a),o=q.b
o=t.j.b(o)?J.as(o):0
s=t.N
r=t.z
return this.b.$1(A.f(["path",p,"insert",o,"value",A.Cy(t.f.a(q.c.h(0,"of")).K(0,s,r))],s,r))},
$S:1}
A.yj.prototype={
$0(){var s=this.a
return A.b_(s,new A.yi(s,this.b))},
$S:0}
A.yi.prototype={
$0(){var s=this.b
this.a.scu(s)
return s},
$S:0}
A.ym.prototype={
$1(a){var s=this,r=s.a&&s.b.length===0,q=s.c,p=t.N,o=t.z
return r?q.$1(A.f(["value",a],p,o)):q.$1(A.f(["path",s.d,"value",a],p,o))},
$S:149}
A.yk.prototype={
$1(a){return this.a.k(new A.yh(this.b,a))},
$S:3}
A.yh.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.yl.prototype={
$1(a){var s=this
if(a===s.a)return
s.b.k(new A.yg(s.c,a,s.d))},
$S:3}
A.yg.prototype={
$0(){return this.a.$1(A.KC(this.b,this.c))},
$S:1}
A.Al.prototype={
$1(a){return J.i(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.yK.prototype={
$1(a){return t.P.a(a).h(0,"logic")!=null},
$S:2}
A.yO.prototype={
$1(a){return J.i(t.P.a(a).h(0,"state"),"kept")},
$S:2}
A.yN.prototype={
$2(a,b){var s,r
t.P.a(a)
t.kd.a(b)
s=A.H(a.h(0,"columns"))
r=A.F(s)
return new A.r(s,r.i("v(1)").a(b),r.i("r<1>")).gl(0)},
$S:126}
A.yL.prototype={
$0(){var s=this.a
return s.k(new A.yJ(s))},
$S:0}
A.yJ.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o,n,m
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=q.a
o=p
n=A
m=J
s=2
return A.j(p.T("verify",A.f(["store",p.c.a],t.N,t.z)),$async$$0)
case 2:o.er=n.n(m.aa(b,"text"))
p.H()
return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.yM.prototype={
$0(){var s=this.a
return s.k(new A.yI(s,this.b))},
$S:0}
A.yI.prototype={
$0(){return A.h2(this.a,A.n(B.b.ga7(A.H(B.b.gC(this.b).h(0,"members"))).h(0,"sheet")))},
$S:1}
A.yQ.prototype={
$1(a){return A.H(t.P.a(a).h(0,"columns"))},
$S:127}
A.yR.prototype={
$1(a){return t.P.a(a).h(0,"logic")!=null},
$S:2}
A.yS.prototype={
$1(a){return J.i(t.P.a(a).h(0,"state"),"kept")},
$S:2}
A.yT.prototype={
$2(a,b){var s=t.jA
s.a(a)
return s.a(b).b-a.b},
$S:128}
A.yU.prototype={
$1(a){t.jA.a(a)
return""+a.b+" \xd7 "+a.a},
$S:129}
A.yV.prototype={
$1(a){return!J.i(t.P.a(a).h(0,"state"),"kept")},
$S:2}
A.yG.prototype={
$0(){var s=this.a
return s.k(new A.yF(s,this.b))},
$S:0}
A.yF.prototype={
$0(){return A.h3(this.a,this.b)},
$S:1}
A.yH.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=this,b="logic",a=null,a0="^\\s*=?\\s*\\(?pl\\.",a1="pl.col(",a2=c.a,a3=A.a3(a2.h(0,b)),a4=A.H(c.b.h(0,"differs")),a5=A.F(a4),a6=A.a_(new A.r(a4,a5.i("v(1)").a(new A.yD(a2)),a5.i("r<1>")),t.P),a7=A.H(a2.h(0,"exceptions"))
a4=a3==null
if(!a4){a5=A.q(a0,!0,!1,!1)
s="= "+(a5.b.test(a3)||B.a.q(a3,a1)?a3:A.bl(a3,c.c.gah(),!0,!0))}else s=""
a5=t.T
r=A.c([new A.m(A.n(a2.h(0,"name")),B.c,a,a)],a5)
if(a2.h(0,"cell")!=null)r.push(new A.m(A.b(a2.h(0,"cell")),B.h,a,a))
q=a2.h(0,"dtype")
q=A.b(q==null?"":q)
p=A.c([],a5)
if(c.d&&J.i(a2.h(0,"name"),"sheet"))p.push(new A.m(s,B.T,a,a))
else p.push(new A.av(a,a,a,!1,a,a,s,new A.yE(s,c.c,c.e,a2),"Daten",a,!0,!0,!1))
if(a6!=null){o=A.c([],t.s)
for(n=A.aR(t.j.a(a6.h(0,b)),0,t.z),m=J.a1(n.a),l=n.b,n=new A.a4(m,l,A.t(n).i("a4<1>")),k=c.f,j=c.c;n.m();){i=n.c
i=i>=0?new A.C(l+i,m.gp()):A.W(A.af())
h=i.a
g=i.b
if(!(h>=0&&h<k.length))return A.e(k,h)
i=A.b(k[h].h(0,"sheet"))
if(g!=null){f=A.b(g)
e=A.q(a0,!0,!1,!1)
d="= "+(e.b.test(f)||B.a.q(f,a1)?A.b(g):A.bl(A.b(g),j.gah(),!0,!0))
f=d}else f="Daten"
o.push(i+": "+f)}p.push(new A.m("nicht in jedem Blatt gleich: "+B.b.B(o," \xb7 "),B.r,a,a))}r=A.c([new A.O(B.x,r,a),new A.m(q,B.c,a,a),new A.O(B.R,p,a)],a5)
if(a4)r.push(B.e6)
else if(J.i(a2.h(0,"state"),"kept")){a4=c.c.w
a4=J.i(a4==null?a:a4.h(0,"pending"),!0)?B.P:B.h
r.push(new A.m("rechnet \xfcber die Excel-Mappe",a4,A.cf(a2.h(0,"why")),a))}else r.push(B.aQ)
a4=A.c([],a5)
a2=t.g.a(a2.h(0,"reads"))
a2=J.a1(a2==null?B.l:a2)
q=c.c
while(a2.m())a4.push(A.DR(q,A.b(a2.gp()),a))
r.push(new A.O(B.x,a4,a))
a2=A.c([],a5)
for(a4=A.ap(a7,0,A.aL(8,"count",t.S),A.F(a7).c),a5=a4.$ti,a4=new A.R(a4,a4.gl(0),a5.i("R<Q.E>")),a5=a5.i("Q.E");a4.m();){p=a4.d
if(p==null)p=a5.a(p)
o=A.J(p.h(0,"row"))
if(p.h(0,b)!=null){p=p.h(0,b)
n=A.b(p)
m=A.q(a0,!0,!1,!1)
p="= "+(m.b.test(n)||B.a.q(n,a1)?A.b(p):A.bl(A.b(p),q.gah(),!0,!0))}else p="fester Wert"
a2.push(new A.m("Zeile "+(o+1)+": "+p,B.c,a,a))}a4=a7.length
if(a4>8)a2.push(new A.m("\u2026 und "+(a4-8)+" weitere",B.c,a,a))
r.push(new A.O(B.R,a2,a))
return new A.aZ(r,!1)},
$S:28}
A.yD.prototype={
$1(a){return J.i(t.P.a(a).h(0,"column"),this.a.h(0,"name"))},
$S:2}
A.yE.prototype={
$1(a){var s,r=this
if(a===r.a)s=null
else{s=r.b
s=s.k(new A.yC(s,r.c,r.d,a))}return s},
$S:3}
A.yC.prototype={
$0(){var s=this
return A.c9(s.a,s.b,A.n(s.c.h(0,"name")),s.d)},
$S:1}
A.yP.prototype={
$1(a){t.P.a(a)
return"\xbb"+this.a+"\xab hei\xdft jetzt \xbb"+this.b+"\xab."},
$S:4}
A.yB.prototype={
$1(a){return"Blatt \xbb"+this.a+"\xab angelegt: "+J.hF(t.j.a(t.P.a(a).h(0,"regions")),", ")+"."},
$S:4}
A.z1.prototype={
$0(){var s=this.a
return s.k(new A.z0(s))},
$S:0}
A.z0.prototype={
$0(){return A.ha(this.a,!1)},
$S:1}
A.z9.prototype={
$2(a,b){var s=this.a,r=A.F(s)
return new A.r(s,r.i("v(1)").a(new A.za(a,b)),r.i("r<1>")).gl(0)},
$S:130}
A.za.prototype={
$1(a){return J.i(t.P.a(a).h(0,this.a),this.b)},
$S:2}
A.z2.prototype={
$1(a){return J.i(t.P.a(a).h(0,"region"),this.a.c.c)},
$S:2}
A.z3.prototype={
$1(a){t.P.a(a)
return A.b(a.h(0,"region"))+"/"+A.b(a.h(0,"name"))===this.a},
$S:2}
A.z4.prototype={
$0(){var s=this.a
return s.k(new A.z_(s,this.b))},
$S:0}
A.z_.prototype={
$0(){var s=0,r=A.z(t.H),q=this,p,o,n
var $async$$0=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:o=q.a
n=o
s=2
return A.j(o.T("check_port",A.f(["store",o.c.a],t.N,t.z)),$async$$0)
case 2:n.sb5(b)
p=q.b
o.a9("Gepr\xfcft: "+(J.i(p.$2("state","differs"),0)?"keine Abweichung":A.b(p.$2("state","differs"))+" weichen ab")+".")
o.H()
return A.x(null,r)}})
return A.y($async$$0,r)},
$S:1}
A.z5.prototype={
$0(){var s=this.b
return this.a.b.aS(A.f(["file",s.h(0,"folder"),"url",s.h(0,"url")],t.N,t.z))},
$S:0}
A.z6.prototype={
$0(){var s=this.a
return s.k(new A.yZ(s))},
$S:0}
A.yZ.prototype={
$0(){return A.ha(this.a,!0)},
$S:1}
A.z7.prototype={
$0(){var s=this.a
s.bw=!s.bw
s.H()},
$S:0}
A.z8.prototype={
$0(){var s=this.a,r=this.b
s.es=A.b(r.h(0,"region"))+"/"+A.b(r.h(0,"name"))
s.H()},
$S:0}
A.zO.prototype={
$1(a){return t.q.a(a).f.length!==0},
$S:54}
A.An.prototype={
$1(a){return t.O.a(a).a===this.a.a.b},
$S:29}
A.Ap.prototype={
$2(a,b){var s=null,r=this.a.a.r.$2(a,b)
return new A.b6(r.a,r.b,r.c,s,r.e,r.f,s,s,s)},
$S:33}
A.Ao.prototype={
$2(a,b){var s,r,q
A.J(a)
A.J(b)
s=A.c([],t.h)
for(r=J.a1(this.a.a.d.$2(a,b));r.m();){q=A.jT(r.gp())
if(q!=null)s.push(q)}return s},
$S:53}
A.dl.prototype={
n(a){return this.a},
$iaN:1}
A.dU.prototype={
geR(){return null},
ghk(){return null}}
A.i8.prototype={
$2(a,b){return this.hA(A.n(a),t.P.a(b))},
$1(a){return this.$2(a,B.D)},
hA(a,b){var s=0,r=A.z(t.P),q,p=this,o,n,m
var $async$$2=A.A(function(c,d){if(c===1)return A.w(d,r)
for(;;)switch(s){case 0:s=3
return A.j(p.c.ca("POST",p.a.b6("api/"+p.b+"/"+a),null,B.p.bh(b,null),null),$async$$2)
case 3:o=d
n=B.p.bg(B.t.ck(o.w),null)
m=o.b
if(m!==200)throw A.k(A.BT(t.f.b(n)?A.b(n.h(0,"error")):"HTTP "+m))
q=t.P.a(n)
s=1
break
case 1:return A.x(q,r)}})
return A.y($async$$2,r)},
geR(){return new A.my(this)}}
A.my.prototype={
$2(a,b){return this.hB(a,t.I.a(b))},
hB(a,b){var s=0,r=A.z(t.H),q=this,p,o
var $async$$2=A.A(function(c,d){if(c===1)return A.w(d,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.j(p.c.ca("PUT",p.a.b6("files/"+p.b+"/"+A.Cp(2,a,B.t,!1)),null,b,null),$async$$2)
case 2:o=d
if(o.b!==200)throw A.k(A.BT(A.K_(A.IF(o.e)).ck(o.w)))
return A.x(null,r)}})
return A.y($async$$2,r)},
$S:50}
A.hS.prototype={}
A.eZ.prototype={}
A.dc.prototype={}
A.BG.prototype={
$1(a){return A.aV(a)*this.a},
$S:49}
A.BH.prototype={
$1(a){return A.aV(a)>=this.a},
$S:48}
A.BE.prototype={
$1(a){return isFinite(A.aV(a))},
$S:48}
A.AJ.prototype={
$1(a){var s=this.a,r=this.b
return s.a-(a-B.b.gC(r))/(B.b.ga7(r)-B.b.gC(r))*(s.a-s.b)},
$S:49}
A.AI.prototype={
$1(a){return a.length>14?B.a.u(a,0,13)+"\u2026":a},
$S:9}
A.AK.prototype={
$1(a){var s=t.gL
return new A.Z(B.bL,s.a(new A.AL(s.a(a))),t.gQ).dr(0)},
$S:134}
A.AL.prototype={
$1(a){var s
A.n(a)
s=this.a
return".xc-f-"+a+"{fill:"+A.b(s.$1(a))+"}.xc-s-"+a+"{stroke:"+A.b(s.$1(a))+"}"},
$S:9}
A.AM.prototype={
$1(a){var s=B.a0.h(0,a)
s.toString
return s},
$S:9}
A.AN.prototype={
$1(a){var s=B.a1.h(0,a)
s.toString
return s},
$S:9}
A.AO.prototype={
$1(a){return"var(--"+a+")"},
$S:9}
A.AP.prototype={
$1(a){var s=B.a1.h(0,a)
s.toString
return s},
$S:9}
A.AQ.prototype={
$1(a){var s=B.a0.h(0,a)
s.toString
return s},
$S:9}
A.AR.prototype={
$1(a){t.aL.a(a)
return B.f.am(a.a,1)+","+B.f.am(a.b,1)},
$S:135}
A.hT.prototype={
eN(a,b){var s,r
t.P.a(b)
s=++this.f
r=new A.V($.U,t.dL)
this.r.j(0,s,new A.aG(r,t.du))
this.a.$1(A.f(["jsonrpc","2.0","id",s,"method",a,"params",b],t.N,t.z))
return r},
hj(a,b){return this.a.$1(A.f(["jsonrpc","2.0","method",a,"params",t.P.a(b)],t.N,t.z))},
kg(a){return this.hj(a,B.D)},
da(){var s=0,r=A.z(t.H),q=this,p,o,n,m
var $async$da=A.A(function(a,b){if(a===1)return A.w(b,r)
for(;;)switch(s){case 0:p=t.N
o=t.z
m=t.Y
s=2
return A.j(q.eN("ui/initialize",A.f(["protocolVersion","2026-01-26","appInfo",A.f(["name","excelinator","version","0.1.0"],p,p),"appCapabilities",A.f(["availableDisplayModes",A.c(["inline","fullscreen"],t.s)],p,t.a)],p,o)),$async$da)
case 2:n=m.a(b.h(0,"hostContext"))
n=n==null?null:n.K(0,p,o)
q.b=n==null?A.u(p,o):n
q.kg("ui/notifications/initialized")
return A.x(null,r)}})
return A.y($async$da,r)},
$2(a,b){return this.hz(A.n(a),t.P.a(b))},
$1(a){return this.$2(a,B.D)},
hz(a,b){var s=0,r=A.z(t.P),q,p=this,o,n,m,l,k,j
var $async$$2=A.A(function(c,d){if(c===1)return A.w(d,r)
for(;;)switch(s){case 0:k=t.N
s=3
return A.j(p.eN("tools/call",A.f(["name","app_call","arguments",A.f(["op",a,"args",b],k,t.K)],k,t.z)),$async$$2)
case 3:j=d
k=A.c([],t.s)
o=t.g.a(j.h(0,"content"))
o=J.a1(o==null?B.l:o)
n=t.f
while(o.m()){m=n.a(o.gp()).h(0,"text")
k.push(A.b(m==null?"":m))}l=B.b.dr(k)
if(J.i(j.h(0,"isError"),!0))throw A.k(A.BT(l))
q=t.P.a(B.p.bg(l,null))
s=1
break
case 1:return A.x(q,r)}})
return A.y($async$$2,r)},
skk(a){this.c=t.aT.a(a)},
skj(a){this.d=t.Z.a(a)},
skm(a){this.e=t.Z.a(a)},
bq(a){return this.a.$1(a)}}
A.bq.prototype={
b0(){return"GridKey."+this.b}}
A.mb.prototype={
gcD(){var s,r,q,p,o,n=this.x
if(n==null)n=this.w
s=n.a
r=this.w
q=r.a
p=s<q?s:q
s=s>q?s:q
q=n.b
r=r.b
o=q<r?q:r
return new A.cb([p,s,o,q>r?q:r])},
hL(a,b){var s=this,r=s.a
a=B.e.aA(a,0,r>0?r-1:0)
if(a===s.f&&b===s.r)return
s.f=a
s.r=b
s.e.$0()},
k7(a,b,c){var s,r,q,p,o=this,n=o.w,m=n.a,l=n.b,k=o.r,j=k>2?k-1:1
k=o.a-1
s=k-o.c
r=o.b-1-o.d
A:{if(B.an===a){m=b?0:m-1
break A}if(B.ao===a||B.a8===a){m=b?s:m+1
break A}if(B.ap===a){l=b?0:l-1
break A}if(B.aq===a||B.X===a){l=b?r:l+1
break A}if(B.ar===a){m-=j
break A}if(B.as===a){m+=j
break A}if(B.at===a){if(b)m=0
l=0
break A}if(B.au===a){if(b)m=s
l=r}}k=B.e.aA(m,0,k)
q=B.e.aA(l,0,o.b-1)
p=c&&a!==B.X&&a!==B.a8
o.fB(new A.C(k,q),p)},
fB(a,b){var s,r,q,p=this
t.gn.a(a)
if(b){s=p.x
if(s==null)s=p.w}else s=null
p.x=s
p.w=a
s=a.a
r=p.f
if(s<r){p.f=s
r=s}q=p.r
if((s>=r+q-1?p.f=s-q+2:r)<0)p.f=0
p.e.$0()}}
A.AV.prototype={
$1(a){return":root{"+t.je.a(a).gae().aV(0,new A.AW(),t.N).B(0,";")+"}"},
$S:136}
A.AW.prototype={
$1(a){t.gc.a(a)
return"--"+a.a+":"+a.b},
$S:42}
A.iL.prototype={}
A.dp.prototype={}
A.ag.prototype={}
A.c1.prototype={
b0(){return"Lay."+this.b}}
A.O.prototype={}
A.aH.prototype={
b0(){return"Tone."+this.b}}
A.m.prototype={}
A.e6.prototype={}
A.f7.prototype={}
A.bK.prototype={
b0(){return"ChartKind."+this.b}}
A.dX.prototype={}
A.h.prototype={}
A.dt.prototype={
gjC(){var s=this.a,r=A.F(s),q=t.ge
r=A.a_(new A.r(s,r.i("v(1)").a(new A.n6(this)),r.i("r<1>")),q)
return r==null?A.a_(s,q):r},
gjr(){var s,r,q,p,o,n,m=A.c([],t.T)
for(s=this.a,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q)for(p=s[q].b,o=p.length,n=0;n<p.length;p.length===o||(0,A.p)(p),++n)B.b.v(m,p[n].b)
return m}}
A.n6.prototype={
$1(a){return t.ge.a(a).a===this.a.b},
$S:47}
A.aO.prototype={}
A.ai.prototype={}
A.av.prototype={}
A.cw.prototype={}
A.bE.prototype={}
A.bi.prototype={}
A.aZ.prototype={}
A.cn.prototype={
b0(){return"Ground."+this.b}}
A.de.prototype={}
A.bM.prototype={}
A.cX.prototype={}
A.lT.prototype={}
A.b6.prototype={}
A.fz.prototype={}
A.du.prototype={}
A.ij.prototype={}
A.Bz.prototype={
$2(a,b){t.lX.a(b)
return b.length===0?null:new A.cw(a,b)},
$S:138}
A.Bu.prototype={
$1(a){A.n(a)
return new A.ay(a,a+this.a,"Spalte")},
$S:30}
A.Bv.prototype={
$1(a){return B.a.E(A.n(a),"pl.")===B.a.E(this.a,"pl.")},
$S:8}
A.Bw.prototype={
$1(a){var s
A.n(a)
s=B.a.E(a,"pl.")?"Polars":"Methode"
return new A.ay(a,a+"(",s)},
$S:30}
A.Bx.prototype={
$1(a){var s
A.n(a)
s=this.a.b
if(1>=s.length)return A.e(s,1)
return a.toLowerCase()===s[1].toLowerCase()},
$S:8}
A.By.prototype={
$1(a){var s
A.n(a)
s=this.a
s=s==null?"Spalte":"Spalte von "+s
return new A.ay(a,a+"]",s)},
$S:30}
A.AS.prototype={
$1(a){return A.n(a).toLowerCase()===this.a},
$S:8}
A.AT.prototype={
$1(a){return B.a.E(A.n(a).toLowerCase(),this.a)},
$S:8}
A.BC.prototype={
$2(a,b){A.a3(a)
A.n(b)
return a==null||b.length>a.length?b:a},
$S:140}
A.Aq.prototype={
$1(a){return B.a.bm(B.e.n(A.bF(a)),4,"0")+"-"+B.a.bm(B.e.n(A.cv(a)),2,"0")+"-"+B.a.bm(B.e.n(A.fs(a)),2,"0")},
$S:141}
A.B7.prototype={
$1(a){var s,r,q=null
if(!(a==null)){s=A.eO(a)
A:{if(s!=null){q=s===B.f.aX(s)&&Math.abs(s)<1e15?""+B.f.aj(s):A.b(s)
break A}r=A.jY(a)
q=r==null?a:r
break A}}return q},
$S:46}
A.B8.prototype={
$1(a){var s,r=A.eO(a)
A:{if(r!=null){s=r===B.f.aX(r)&&Math.abs(r)<1e15?""+B.f.aj(r):A.b(r)
break A}s=A.jY(a)
if(s==null)s=a
break A}return s},
$S:9}
A.BA.prototype={
$1(a){var s=new A.bL(a)
return s.aU(s,0,new A.BB(),t.S)-1},
$S:58}
A.BB.prototype={
$2(a,b){return A.J(a)*26+A.J(b)-64},
$S:143}
A.bD.prototype={
b0(){return"Level."+this.b}}
A.a5.prototype={
gdm(){var s=this.a,r=A.c([s],t.o)
s=s!=null
if(s)r.push(this.b.b)
if(s)r.push(this.c)
s=t.ia
return"#/"+A.fj(new A.dq(r,s),s.i("a(o.E)").a(A.JT()),s.i("o.E"),t.N).B(0,"/")},
N(a,b){if(b==null)return!1
return b instanceof A.a5&&b.a==this.a&&b.b===this.b&&b.c==this.c},
gL(a){return A.cu(this.a,this.b,this.c,B.n)},
n(a){return this.gdm()}}
A.n_.prototype={
$1(a){var s=this.a,r=s.length
if(r>a&&s[a].length!==0){if(!(a<r))return A.e(s,a)
s=s[a]}else s=null
return s},
$S:34}
A.n0.prototype={
$1(a){return t.nB.a(a).b===this.a.$1(1)},
$S:45}
A.BI.prototype={
$1(a){return t.O.a(a).a===this.a},
$S:29}
A.B5.prototype={
$1(a){var s
A.n(a)
s=this.a.b
if(1>=s.length)return A.e(s,1)
s=s[1]
s.toString
return a.toLowerCase()===B.a.A(s).toLowerCase()},
$S:8}
A.B6.prototype={
$1(a){return"("+A.n(a)+")"},
$S:9}
A.A5.prototype={
$1(a){var s=A.q("[A-Za-z0-9_.$\xc4\xd6\xdc\xe4\xf6\xfc\xdf]",!0,!1,!1)
return s.b.test(a)},
$S:8}
A.Bc.prototype={
$1(a){return B.a.bm(B.e.n(a),2,"0")},
$S:31}
A.Ba.prototype={
$1(a){return A.n(a)==="0"},
$S:8}
A.Bb.prototype={
$1(a){return A.n(a)==="#"},
$S:8}
A.Bd.prototype={
$1(a){var s,r,q,p,o,n,m=A.c([],t.s)
for(s=A.q('"([^"]*)"|([\u20ac$\xa3\xa5])',!0,!1,!1).be(0,a),s=new A.en(s.a,s.b,s.c),r=t.lu;s.m();){q=s.d
p=(q==null?r.a(q):q).b
o=p.length
if(1>=o)return A.e(p,1)
n=p[1]
if(n==null){if(2>=o)return A.e(p,2)
p=p[2]
p.toString}else p=n
m.push(p)}return B.a.A(B.b.dr(m))},
$S:9}
A.nu.prototype={
$1(a){var s=B.b.gC(t.a.a(a))
if(s.length===0)s="Jemand anderes"
else if(s==="Agent")s="Der Agent"
return"Nicht ge\xe4ndert: "+s+" hat inzwischen etwas ge\xe4ndert. Die Anzeige ist jetzt auf dem neuen Stand; bitte die \xc4nderung noch einmal machen."},
$S:7}
A.nv.prototype={
$1(a){var s
t.a.a(a)
if(B.b.gC(a)==="another program")s="Ein anderes Programm"
else{s=B.b.gC(a)
if(s.length===0)s="Jemand anderes"
else if(s==="Agent")s="Der Agent"}if(1>=a.length)return A.e(a,1)
return"Nicht ge\xe4ndert: "+s+" arbeitet gerade an diesen Daten (seit "+a[1]+" s). Bitte gleich noch einmal versuchen."},
$S:7}
A.nw.prototype={
$1(a){return"Nicht ge\xe4ndert: In diesen Ordner l\xe4sst sich nicht schreiben ("+B.b.gC(t.a.a(a))+")."},
$S:7}
A.nH.prototype={
$1(a){t.a.a(a)
return"Nicht ge\xe4ndert: Dieser Ordner ist in einem anderen Reiter des Browsers offen und wird dort ge\xe4ndert. Hier l\xe4sst er sich nur ansehen; \xe4ndern Sie ihn im anderen Reiter."},
$S:7}
A.nN.prototype={
$1(a){t.a.a(a)
return"Das geht nur ohne die Mappe: Welche Tabellen und Spalten es gibt, bestimmt die Mappe. In der Mappe \xe4ndern, oder \xbbOhne Mappe weiter \u2026\xab."},
$S:7}
A.nO.prototype={
$1(a){return"Es gibt keine Tabelle \xbb"+B.b.gC(t.a.a(a))+"\xab."},
$S:7}
A.nP.prototype={
$1(a){var s
t.a.a(a)
s=B.b.gC(a)
if(1>=a.length)return A.e(a,1)
return"\xbb"+s+"\xab hat keine Spalte \xbb"+a[1]+"\xab."},
$S:7}
A.nQ.prototype={
$1(a){return"Es gibt schon eine Tabelle \xbb"+B.b.gC(t.a.a(a))+"\xab."},
$S:7}
A.nR.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+"\xab kann kein Name einer Tabelle sein: Buchstaben, Ziffern und _, vorn keine Ziffer (Formeln schreiben ihn so)."},
$S:7}
A.nS.prototype={
$1(a){var s
t.a.a(a)
s=B.b.gC(a)
if(1>=a.length)return A.e(a,1)
return s+" ist nicht gebaut wie die Daten hier: "+A.GT(a[1])+". Nichts wurde ge\xe4ndert."},
$S:7}
A.nT.prototype={
$1(a){return B.b.gC(t.a.a(a))+" ist nicht als UTF-8 gespeichert: in Excel als \xbbCSV UTF-8\xab speichern."},
$S:7}
A.nx.prototype={
$1(a){return"Die Formel liest Zellen nach ihrer Adresse ("+B.b.gC(t.a.a(a))+"): Daten haben keine Zellen, nur Spalten und benannte Werte."},
$S:7}
A.ny.prototype={
$1(a){t.a.a(a)
return"Nicht ge\xe4ndert: Mit diesen Daten w\xe4re die Mappe anders gebaut (eine Tabelle stie\xdfe an das, was neben oder unter ihr steht). Die Tabelle anders lang machen oder in der Mappe Platz schaffen."},
$S:7}
A.nz.prototype={
$1(a){return"Die Datei passt nicht zu "+B.b.gC(t.a.a(a))+": Die Werte dort sind von anderer Art (Text statt Zahl, kein Datum \u2026). Nichts wurde \xfcbernommen."},
$S:7}
A.nA.prototype={
$1(a){return"Die erste Zeile soll die Kopfzeile sein, aber "+B.b.gC(t.a.a(a))+" ist leer: dort einen Namen eintragen, oder \xbbTabelle hat \xdcberschriften\xab abw\xe4hlen."},
$S:7}
A.nB.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+"\xab steht zweimal in der Kopfzeile: Jede Spalte einer Tabelle braucht einen eigenen Namen."},
$S:7}
A.nC.prototype={
$1(a){return B.b.gC(t.a.a(a))+" hat keine Zeile mit Daten."},
$S:7}
A.nD.prototype={
$1(a){var s
t.a.a(a)
s=B.b.gC(a)
if(1>=a.length)return A.e(a,1)
return s+" \xfcberschneidet die Tabelle \xbb"+a[1]+"\xab: Tabellen \xfcberschneiden sich nicht."},
$S:7}
A.nE.prototype={
$1(a){t.a.a(a)
return"Der fr\xfchere Stand l\xe4sst sich nicht zur\xfcckholen: Ein anderes Programm hat an Ort und Stelle in die Dateien geschrieben."},
$S:7}
A.nF.prototype={
$1(a){return B.b.gC(t.a.a(a))+" darf Daten \xe4ndern, aber nicht die Datei als Ganzes: neu \xf6ffnen, ohne Mappe weiter, eine Version wiederherstellen. Das macht, wer sie verwaltet."},
$S:7}
A.nG.prototype={
$1(a){return B.b.gC(t.a.a(a))+" darf hier nur lesen."},
$S:7}
A.nI.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+'\xab kann kein Name einer Version sein: 1 bis 60 Zeichen, ohne / \\ : * ? " < > |.'},
$S:7}
A.nJ.prototype={
$1(a){return"Eine Version \xbb"+B.b.gC(t.a.a(a))+"\xab gibt es schon."},
$S:7}
A.nK.prototype={
$1(a){return"Eine Version \xbb"+B.b.gC(t.a.a(a))+"\xab gibt es nicht."},
$S:7}
A.nL.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+"\xab sind Einzelwerte, keine Zeilen: Eine PivotTable entsteht aus einer Tabelle."},
$S:7}
A.nM.prototype={
$1(a){return"Der Stand vor \xbb"+B.b.gC(t.a.a(a))+"\xab l\xe4sst sich nicht zur\xfcckholen: Ein anderes Programm hat in die Dateien geschrieben."},
$S:7}
A.nt.prototype={
$1(a){var s,r,q,p,o
A.n(a)
s=A.q('^"(.+)": the file has no column (.+)$',!0,!1,!1).W(a)
if(s!=null){r=s.b
q=r.length
if(1>=q)return A.e(r,1)
p=r[1]
if(2>=q)return A.e(r,2)
r=r[2]
r.toString
return"f\xfcr \xbb"+A.b(p)+"\xab fehlt ihr die Spalte "+A.CK(r,A.q('"([^"]+)"',!0,!1,!1),t.jt.a(t.po.a(new A.ns())),null)}o=A.q('^"(.+)": no table',!0,!1,!1).W(a)
if(o==null)r=a
else{r=o.b
if(1>=r.length)return A.e(r,1)
r="keine ihrer Tabellen hat die Spalten von \xbb"+A.b(r[1])+"\xab"}return r},
$S:9}
A.ns.prototype={
$1(a){return"\xbb"+A.b(a.h(0,1))+"\xab"},
$S:17}
A.ds.prototype={}
A.dr.prototype={
cZ(a){var s
this.b=a
s=this.c
if(s!=null)s.$0()
return a.d.a},
jt(a){var s,r=this.b
this.b=null
s=this.c
if(s!=null)s.$0()
if(r!=null)r.d.aP(a)},
a4(a,b){return this.cZ(new A.ds(a,b,!0,new A.aG(new A.V($.U,t.aq),t.jk)))},
aR(a){return this.a4(a,"")},
au(a){var s=0,r=A.z(t.y),q,p=this
var $async$au=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:s=3
return A.j(p.cZ(new A.ds(a,"",!1,new A.aG(new A.V($.U,t.aq),t.jk))),$async$au)
case 3:q=c!=null
s=1
break
case 1:return A.x(q,r)}})
return A.y($async$au,r)},
eL(){var s=new A.V($.U,t.ln),r=new A.aG(s,t.ep),q=A.l(A.l(v.G.document).createElement("input"))
q.type="file"
q.accept=".xlsx,.xlsm,.xls,.parquet,.csv,.tsv"
q.onchange=A.bd(new A.mW(q,r))
q.addEventListener("cancel",A.bd(new A.mX(r)))
q.click()
return s},
cF(a){var s,r,q
try{s=v.G
r=A.a3(A.l(A.l(s.window).localStorage).getItem("excelinator."+a))
if(r==null)s=a==="name"?A.a3(A.l(A.l(s.window).localStorage).getItem("name")):null
else s=r
if(s==null)s=this.d.h(0,a)
return s}catch(q){s=this.d.h(0,a)
return s}},
cG(a,b){var s
this.d.j(0,a,b)
try{A.l(A.l(v.G.window).localStorage).setItem("excelinator."+a,b)}catch(s){}},
bL(a){var s=0,r=A.z(t.H)
var $async$bL=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:s=2
return A.j(A.d7(A.l(A.l(A.l(A.l(v.G.window).navigator).clipboard).writeText(a)),t.X),$async$bL)
case 2:return A.x(null,r)}})
return A.y($async$bL,r)},
aS(a){var s=t.P.a(a).h(0,"url")
if(typeof s=="string")this.a.$1(s)},
sjA(a){this.c=t.Z.a(a)},
$iBW:1}
A.mW.prototype={
$1(a){var s,r
A.l(a)
s=A.L(this.a.files)
r=s==null?null:A.L(s.item(0))
if(r==null)return this.b.aP(null)
s=this.b
A.d7(A.l(r.arrayBuffer()),t.eb).dE(new A.mV(s,r),s.gh7(),t.H)},
$S:5}
A.mV.prototype={
$1(a){t.eb.a(a)
return this.a.aP(new A.C(A.n(this.b.name),A.C2(a,0,null)))},
$S:44}
A.mX.prototype={
$1(a){A.l(a)
return this.a.aP(null)},
$S:5}
A.hG.prototype={
a4(a,b){return this.a.cZ(new A.ds(a,b,!0,new A.aG(new A.V($.U,t.aq),t.jk)))},
aR(a){return this.a4(a,"")},
au(a){return this.a.au(a)},
eL(){return this.a.eL()},
bL(a){return this.a.bL(a)},
cF(a){return this.a.cF(a)},
cG(a,b){return this.a.cG(a,b)},
aS(a){return this.jL(t.P.a(a))},
jL(a){var s=0,r=A.z(t.H),q,p=this,o,n,m,l
var $async$aS=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:l=a.h(0,"file")
if(typeof l!="string"){s=1
break}s=3
return A.j(p.b.dw(l),$async$aS)
case 3:o=c
if(o==null){s=1
break}n=A.De()
m=v.G
n.href=A.n(m.URL.createObjectURL(A.l(new m.Blob(A.c([o],t.aA)))))
n.download=B.b.ga7(l.split("/"))
n.click()
m.URL.revokeObjectURL(A.n(n.href))
case 1:return A.x(q,r)}})
return A.y($async$aS,r)},
$iBW:1}
A.zQ.prototype={
$1(a){},
$S:3}
A.zR.prototype={
$0(){var s=this.b,r=s.c.gdm(),q=this.a
if(r===q.a||s.bi>0)return
q.a=r
s=this.c
if(A.n(s.hash)!==r)q=!(A.n(s.hash).length===0&&r==="#/")
else q=!1
if(q)s.hash=r},
$S:0}
A.zS.prototype={
$1(a){var s,r
A.l(a)
s=this.b
r=this.a
if(A.n(s.hash)===r.a)return
r.a=A.n(s.hash)
this.c.aJ(A.mZ(A.n(s.hash)))},
$S:10}
A.zT.prototype={
$1(a){return this.a.aa("Nicht gespeichert: Der Browser hat die \xc4nderung nicht ablegen k\xf6nnen ("+a+"). Bitte die Seite nicht schlie\xdfen und \xbbAls Excel-Datei speichern\xab nutzen.",!0)},
$S:3}
A.zU.prototype={
$1(a){var s
t.a9.a(a)
if(a==null)return this.a.cw("excelinator")
s=this.a
s.ski(new A.zP(this.b))
return s.cf(a.a,a.b)},
$S:150}
A.zP.prototype={
$1(a){var s=this.a
return s.k(s.gcb())},
$S:3}
A.zV.prototype={
$1(a){A.bc(a)},
$S:43}
A.A7.prototype={
$1(a){this.a.href=a
return a},
$S:3}
A.A8.prototype={
$0(){var s=this.b,r=s.c.gdm(),q=this.a
if(r===q.a||s.bi>0)return
q.a=r
s=this.c
if(A.n(s.hash)!==r)q=A.n(s.hash).length===0&&r==="#/"
else q=!0
if(q)return
if(B.a.E(r,A.n(s.hash))&&A.n(s.hash).length>2)A.l(A.l(v.G.window).history).replaceState(null,"",r)
else s.hash=r},
$S:0}
A.A9.prototype={
$1(a){var s,r
A.l(a)
s=this.b
r=this.a
if(A.n(s.hash)===r.a)return
r.a=A.n(s.hash)
this.c.aJ(A.mZ(A.n(s.hash)))},
$S:10}
A.Aa.prototype={
$1(a){var s,r
t.P.a(a)
if(typeof a.h(0,"who")=="string")return this.a.aT=A.n(a.h(0,"who"))
s=this.a
if(s.aT!=null)return null
r=this.b
return r.cZ(new A.ds("Ihr Name (er steht im Verlauf bei Ihren \xc4nderungen):","",!0,new A.aG(new A.V($.U,t.aq),t.jk))).bU(new A.A6(r,s),t.u)},
$S:55}
A.A6.prototype={
$1(a){var s
A.a3(a)
if(a==null||B.a.A(a).length===0)return null
s=B.a.A(a)
this.a.cG("name",s)
return this.b.aT=s},
$S:46}
A.Ab.prototype={
$1(a){A.bc(a)
return null},
$S:43}
A.Ad.prototype={
$1(a){var s,r
t.P.a(a)
s=v.G
r=A.L(A.l(s.window).parent)
return r==null?null:r.postMessage(s.JSON.parse(B.p.bh(a,null)),"*")},
$S:24}
A.Ae.prototype={
$1(a){return this.a.ar().eN("ui/open-link",A.f(["url",a],t.N,t.z))},
$S:3}
A.Af.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i=null,h="method"
A.l(a)
s=B.p.bg(A.n(v.G.JSON.stringify(a.data)),i)
if(t.f.b(s)&&J.i(s.h(0,"jsonrpc"),"2.0")){r=this.a.ar()
q=t.N
p=t.z
o=t.P.a(s.K(0,q,p))
n=t.Y
m=n.a(o.h(0,"params"))
l=m==null?i:m.K(0,q,p)
if(l==null)l=A.u(q,p)
if(o.h(0,h)==null){k=r.r.S(0,o.h(0,"id"))
j=o.h(0,"error")
if(t.d2.b(j)){if(k!=null)k.bu(new A.dl(A.b(j.h(0,"message"))))}else if(k!=null){r=n.a(o.h(0,"result"))
r=r==null?i:r.K(0,q,p)
k.aP(r==null?A.u(q,p):r)}}else if(J.i(o.h(0,h),"ui/notifications/tool-input")){r=r.c
if(r!=null){o=n.a(l.h(0,"arguments"))
o=o==null?i:o.K(0,q,p)
r.$1(o==null?A.u(q,p):o)}}else if(J.i(o.h(0,h),"ui/notifications/tool-result")){r=r.e
if(r!=null)r.$0()}else if(J.i(o.h(0,h),"ui/notifications/host-context-changed")){q=A.aY(r.b,q,p)
q.v(0,l)
r.b=q
r=r.d
if(r!=null)r.$0()}else if(o.h(0,"id")!=null)r.bq(A.f(["jsonrpc","2.0","id",o.h(0,"id"),"result",A.u(q,p)],q,p))}},
$S:10}
A.Aj.prototype={
$0(){var s,r,q,p,o=this.a
$.CU().textContent=A.EO(A.a3(o.ar().b.h(0,"theme")))
s=t.Y.a(o.ar().b.h(0,"containerDimensions"))
if(s==null)s=B.S
r=A.az(s.h(0,"maxHeight"))
if(r==null)r=640
q=A.az(s.h(0,"height"))
if(q==null)q=r<640?r:640
p=v.G
A.L(A.l(p.document).documentElement).setAttribute("style","height:"+A.b(q)+"px")
o.ar().hj("ui/notifications/size-changed",A.f(["width",A.J(A.l(p.window).innerWidth),"height",q],t.N,t.z))},
$S:0}
A.Ag.prototype={
$0(){return this.a.bB()},
$S:0}
A.Ah.prototype={
$1(a){var s,r
t.P.a(a)
s=A.a3(a.h(0,"store"))
r=A.a_(new A.r(B.ay,t.ms.a(new A.Ac(a)),t.fM),t.nB)
if(r==null)r=B.i
return this.a.aJ(new A.a5(s,r,A.a3(a.h(0,"item"))))},
$S:24}
A.Ac.prototype={
$1(a){return t.nB.a(a).b===this.a.h(0,"level")},
$S:45}
A.Ai.prototype={
$1(a){var s
this.a.$0()
s=this.b
s.k(s.gcb())},
$S:152}
A.Bh.prototype={
$1(a){return a!=null&&!J.i(a,"")},
$S:25}
A.AU.prototype={
$1(a){A.l(a).preventDefault()
this.a.$0()},
$S:5}
A.AG.prototype={
$1(a){var s,r
A.l(a)
s=this.a.$0()
if(J.cP(s))return
a.preventDefault()
a.stopPropagation()
r=$.eP
if(r!=null)r.$3(A.J(a.clientX),A.J(a.clientY),s)},
$S:5}
A.cZ.prototype={
dc(){return new A.hj()}}
A.hj.prototype={
ct(){var s,r=this
r.dQ()
B.b.t(r.a.c.di,t.M.a(new A.zy(r)))
r.a.d.sjA(new A.zz(r))
$.eP=new A.zA(r)
s=v.G
A.l(s.document).addEventListener("keydown",A.bd(new A.zB(r)))
A.l(s.document).addEventListener("keydown",A.bd(new A.zC()))},
j9(a){var s,r,q,p,o,n,m,l=null
t.q.a(a)
s=a.f
if(this.e===s&&a.e!=null){r=new A.zq(this)
return new A.bC(new A.av(l,l,l,!1,l,l,s,new A.zn(r,a),"",l,!1,!1,!1),"tabname",!0,l,r,new A.bv("name of "+s,t.mN))}r=a.x
q=r?"on":""
p=s==="+"
o=p?"add":""
n=a.z
if(n==null)n="#"
p=p?"Neue Tabelle":l
m=t.N
p=A.f(["class",q+" "+o,"href",n,"title",a.w,"role","tab","aria-selected",""+r,"aria-label",p],m,t.X)
m=A.aY(A.cO(a.r),m,t.v)
if(a.e!=null)m.j(0,"dblclick",new A.zo(this,a))
m.v(0,A.AF(new A.zp(a)))
return A.G("a.tab",p,[s],m,l)},
iS(a2){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=null,a1={}
t.gE.a(a2)
a1.a=a1.b=null
s=a2.a
a1.b=s
r=a2.b
a1.a=r
q=a2.c
p=new A.zf(this)
o=v.G
n=J.ad(q)
m=t.N
l=t.X
o=A.f(["style","left:"+A.b(B.f.aA(s,0,A.J(A.l(o.window).innerWidth)-250))+"px;top:"+A.b(B.f.aA(r,0,B.e.aA(A.J(A.l(o.window).innerHeight)-30*n.gl(q)-16,0,1e5)))+"px","role","menu"],m,l)
k=[]
for(n=n.gD(q),j=t.v;n.m();){i=n.gp()
h=i.f
if(h.length===0)k.push(A.G("hr",B.a2,B.B,a0,a0))
else{g=i.x
f=g?"on":""
e=i.r==null&&i.d.length===0
d=i.w
c=g?"menuitemradio":"menuitem"
g=g?"true":a0
b=i.d
a=b.length!==0?"menu":a0
a=A.f(["class",f,"disabled",e,"title",d,"role",c,"aria-checked",g,"aria-haspopup",a,"data-id",i.a],m,l)
h=[A.G("span",A.u(m,l),[h],a0,a0)]
if(b.length!==0)h.push(A.G("small",A.u(m,l),["\u25b8"],a0,a0))
k.push(A.G("button",a,h,A.f(["click",new A.zh(a1,i,p)],m,j),a0))}}return A.G("div.menuback",A.u(m,l),[A.G("div.menu",o,k,a0,a0)],A.f(["click",new A.zi(p),"keydown",new A.zk(p),"contextmenu",new A.zj(p)],m,j),a0)},
bK(a3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=this,a0=null,a1=a.a.c.gbW(),a2=A.L(A.l(v.G.document).body)
if(a2!=null)A.ac(A.l(a2.classList).toggle("busy",a1.r))
a2=a1.f
s=t.jT
r=A.BX(a2,s)
q=t.N
p=t.X
o=A.f(["id","head"],q,p)
n=a1.a
m=A.F(n)
l=m.i("Z<1,ab>")
n=A.S(new A.Z(n,m.i("ab(1)").a(A.BF()),l),l.i("Q.E"))
n=[A.G("div.title",A.u(q,p),n,a0,a0)]
k=a1.b
if(k!=null)n.push(A.dQ(k))
o=A.G("header",o,n,a0,a0)
n=A.f(["id","side"],q,p)
m=[]
for(l=a1.c,j=l.length,i=0;i<l.length;l.length===j||(0,A.p)(l),++i){h=l[i]
if(h instanceof A.h)g=A.J9(h)
else{g=h instanceof A.m
if(g&&h.b===B.h)g=A.G("p.about",A.u(q,p),[h.a],a0,a0)
else g=g&&h.b===B.k?A.G("p.about.hint",A.u(q,p),[h.a],a0,a0):A.dQ(h)}m.push(g)}n=A.G("nav",n,m,a0,a0)
m=A.f(["id","main"],q,p)
l=a1.d
j=A.F(l)
l=A.S(new A.Z(l,j.i("D?(1)").a(A.BF()),j.i("Z<1,D?>")),p)
j=a1.e
if(j.length!==0){g=A.f(["id","sheets","role","tablist","aria-label","Tabellen"],q,p)
f=A.F(j)
e=f.i("Z<1,ab>")
j=A.S(new A.Z(j,f.i("ab(1)").a(a.gj8()),e),e.i("Q.E"))
l.push(A.G("div.sheettabs",g,j,a0,a0))}n=A.G("div.body",A.u(q,p),[n,A.G("main",m,l,a0,a0)],a0,a0)
m=A.f(["id","status","role","status","aria-live","polite"],q,p)
l=r==null
j=A.f(["class",(l?a0:r.b)===!0?"error":""],q,p)
if(a1.r)l="Arbeitet \u2026"
else{l=l?a0:r.a
if(l==null)l="Bereit"}l=A.G("footer",m,[A.G("span",j,[l],a0,a0)],a0,a0)
j=A.f(["id","toasts","role","alert"],q,p)
m=[]
g=A.F(a2)
d=A.BX(new A.r(a2,g.i("v(1)").a(new A.zs()),g.i("r<1>")),s)
if(d!=null)m.push(A.G("div.toast.error",A.u(q,p),[d.a],a0,a0))
a2=A.c([o,n,l,A.G("div",j,m,a0,a0)],t.i)
c=a.d
if(c!=null)a2.push(a.iS(c))
s=a.a.d
b=s.b
if(b!=null)a2.push(A.IK(b,s.gjs()))
return new A.dm(a2,a0)}}
A.zy.prototype={
$0(){return this.a.ad(new A.zx())},
$S:0}
A.zx.prototype={
$0(){},
$S:0}
A.zz.prototype={
$0(){return this.a.ad(new A.zw())},
$S:0}
A.zw.prototype={
$0(){},
$S:0}
A.zA.prototype={
$3(a,b,c){var s
t.de.a(c)
s=this.a
if(s.d==null)s.f=A.L(A.l(v.G.document).activeElement)
s.ad(new A.zu(s,a,b,c))
A.BV(new A.zv(),t.H)},
$S:154}
A.zu.prototype={
$0(){var s=this
return s.a.d=new A.ay(s.b,s.c,s.d)},
$S:0}
A.zv.prototype={
$0(){var s=A.L(A.l(v.G.document).querySelector(".menu button:not([disabled])"))
return s==null?null:s.focus()},
$S:0}
A.zB.prototype={
$1(a){var s,r,q,p,o
A.l(a)
s=A.L(A.l(v.G.document).activeElement)
s=s==null?null:A.n(s.tagName)
r=A.ac(a.ctrlKey)||A.ac(a.metaKey)
if(s==="INPUT")s=!(r&&A.n(a.key).toLowerCase()==="s")
else s=!1
if(s)return
s=this.a.a.c
q=A.n(a.key)
p=A.ac(a.shiftKey)
o=A.JP(q,A.ac(a.altKey),r,p)
if(o!=null&&s.kx(o))a.preventDefault()},
$S:10}
A.zC.prototype={
$1(a){var s,r,q,p,o,n
A.l(a)
if(A.n(a.key)!=="F6")return
a.preventDefault()
s=A.c([],t.kC)
for(r=v.G,q=0;q<3;++q){p=B.bQ[q]
s.push(A.L(A.l(r.document).querySelector(p)))}r=t.lJ
o=A.S(new A.dq(s,r),r.i("o.E"))
if(o.length===0)return
n=B.b.bP(o,new A.zt())
s=A.ac(a.shiftKey)?o.length-1:1
o[B.e.an(n+s,o.length)].focus()},
$S:10}
A.zt.prototype={
$1(a){return A.ac(A.l(a).contains(A.L(A.l(v.G.document).activeElement)))},
$S:18}
A.zq.prototype={
$0(){var s=this.a
return s.ad(new A.zr(s))},
$S:0}
A.zr.prototype={
$0(){return this.a.e=null},
$S:0}
A.zn.prototype={
$1(a){this.a.$0()
this.b.e.$1(a)},
$S:3}
A.zo.prototype={
$1(a){var s
A.l(a)
s=this.a
return s.ad(new A.zm(s,this.b))},
$S:5}
A.zm.prototype={
$0(){return this.a.e=this.b.f},
$S:0}
A.zp.prototype={
$0(){return this.a.d},
$S:20}
A.zf.prototype={
$0(){var s=this.a
s.ad(new A.zg(s))
s=s.f
if(s!=null)s.focus()},
$S:0}
A.zg.prototype={
$0(){return this.a.d=null},
$S:0}
A.zk.prototype={
$1(a){var s,r,q,p,o,n
A.l(a)
s=A.c([],t.W)
for(r=A.l(A.l(v.G.document).querySelectorAll(".menu button:not([disabled])")),q=0;q<A.J(r.length);++q){p=A.L(r.item(q))
s.push(p==null?A.l(p):p)}o=B.b.bP(s,new A.zl())
if(A.n(a.key)==="Escape"){a.preventDefault()
this.a.$0()}else{p=s.length
if(p!==0)n=A.n(a.key)==="ArrowDown"||A.n(a.key)==="ArrowUp"||A.n(a.key)==="Tab"
else n=!1
if(n){a.preventDefault()
if(A.n(a.key)!=="ArrowUp")p=A.n(a.key)==="Tab"&&A.ac(a.shiftKey)
else p=!0
p=p?s.length-1:1
s[B.e.an(o+p,s.length)].focus()}else{n=!1
if(A.n(a.key)==="ArrowRight")if(o>=0){if(!(o<p))return A.e(s,o)
p=A.L(s[o].querySelector("small"))!=null}else p=n
else p=n
if(p){if(!(o>=0&&o<s.length))return A.e(s,o)
s[o].click()}}}},
$S:5}
A.zl.prototype={
$1(a){return A.l(a)===A.L(A.l(v.G.document).activeElement)},
$S:18}
A.zh.prototype={
$1(a){var s,r
A.l(a).stopPropagation()
s=this.b
r=s.d
if(r.length!==0){s=this.a
return $.eP.$3(s.b,s.a,r)}this.c.$0()
s=s.r
if(s!=null)s.$0()},
$S:5}
A.zi.prototype={
$1(a){A.l(a)
return this.a.$0()},
$S:5}
A.zj.prototype={
$1(a){A.l(a).preventDefault()
this.a.$0()},
$S:5}
A.zs.prototype={
$1(a){return t.jT.a(a).b},
$S:156}
A.A0.prototype={
$0(){return this.a.$1(null)},
$S:0}
A.A1.prototype={
$0(){return this.a.$1(null)},
$S:0}
A.A2.prototype={
$0(){if(this.b.c){var s=A.L(A.l(v.G.document).querySelector(".dialog input"))
if(s==null)s=A.l(s)
s=A.n(s.value)}else s=""
return this.a.$1(s)},
$S:0}
A.Am.prototype={
$0(){},
$S:0}
A.AY.prototype={
$1(a){var s
A.l(a)
a.preventDefault()
s=A.L(a.currentTarget)
if(s==null)s=A.l(s)
A.l(s.classList).add("over")},
$S:5}
A.AZ.prototype={
$1(a){var s=A.L(A.l(a).currentTarget)
if(s==null)s=A.l(s)
return A.l(s.classList).remove("over")},
$S:5}
A.B_.prototype={
$1(a){var s,r
A.l(a)
a.preventDefault()
s=A.L(a.currentTarget)
if(s==null)s=A.l(s)
A.l(s.classList).remove("over")
s=A.L(a.dataTransfer)
r=s==null?null:A.n(s.getData("text/plain"))
if(r==null)r=""
if(r.length!==0)this.a.c.$1(r)},
$S:5}
A.B0.prototype={
$1(a){var s,r=A.L(A.l(a).currentTarget)
if(r==null)r=A.l(r)
s=A.l(r.getBoundingClientRect())
r=$.eP
if(r!=null)r.$3(A.aV(s.left),A.aV(s.bottom),this.a.d)},
$S:5}
A.B1.prototype={
$1(a){var s,r=A.L(A.l(a).dataTransfer)
if(r==null)r=null
else{s=this.a.c
s.toString
s=r.setData("text/plain",s)
r=s}return r},
$S:5}
A.B2.prototype={
$1(a){var s,r,q=A.L(A.l(a).target)
if(q==null)q=A.l(q)
s=A.n(q.value)
r=this.a
if(r.b==null)q.value=""
r.c.$1(s)},
$S:5}
A.B3.prototype={
$0(){return A.Jr(this.a)},
$S:0}
A.AA.prototype={
$1(a){var s,r
A.l(a)
s=A.l(A.l(v.G.document).createElement("canvas"))
s.width=1280
s.height=560
r=A.L(s.getContext("2d"))
r.toString
r.drawImage.apply(r,[this.a,0,0,1280,560])
s.toBlob(A.bd(new A.Az(this.b)),"image/png")},
$S:10}
A.Az.prototype={
$1(a){var s,r,q
A.L(a)
if(a==null)return
s=A.De()
r=v.G
s.href=A.n(r.URL.createObjectURL(a))
q=A.q('[\\\\/:*?"<>|]',!0,!1,!1)
s.download=A.a6(this.a.b,q,"_")+".png"
s.click()
r.URL.revokeObjectURL(A.n(s.href))},
$S:157}
A.bC.prototype={
dc(){return new A.ju("f"+A.d6(new A.D()))}}
A.ju.prototype={
ct(){var s,r=this
r.dQ()
r.d=r.a.f
r.fZ()
if(r.a.c.e!=null){s=A.bd(new A.vq(r))
r.r=s
A.l(v.G.document).addEventListener("keydown",s)}if(r.a.e)A.BV(new A.vr(r),t.b)},
en(a){var s=this
t.d9.a(a)
s.i9(a)
if(a.c.r!==s.a.c.r)s.d=null
s.fZ()},
fZ(){var s=this,r=s.a.c.b
if(r==null||r.b===s.f)return
s.f=r.b
s.d=r.c
A.BV(new A.ve(s,r),t.b)},
b2(){var s=this.r
if(s!=null)A.l(v.G.document).removeEventListener("keydown",s)
this.eZ()},
d1(){var s,r,q,p=A.L(A.l(v.G.document).getElementById(this.e))
if(p!=null){s=this.a.c.a
if(s!=null){r=A.n(p.value)
q=A.dN(p.selectionStart)
s.$2(r,q==null?A.n(p.value).length:q)}}},
fo(a){var s,r=this
r.d=null
s=A.L(A.l(v.G.document).getElementById(r.e))
if(s!=null){s.value=""
s.blur()}r.ad(new A.vc(r))
r.a.c.w.$1(a)},
h9(){var s,r,q,p,o=this
if(o.w)return
s=o.d
o.x=o.d=null
r=o.a
q=o.w=r.e
p=s==null
if(!p||q){r=r.c
q=p?r.r:s
r.w.$1(q)}},
cY(){var s,r,q,p=this,o=A.L(A.l(v.G.document).getElementById(p.e)),n=p.a.c.f
if(o==null||n==null)s=null
else{r=A.n(o.value)
q=A.dN(o.selectionStart)
s=n.$2(r,q==null?A.n(o.value).length:q)}if(s==null&&p.x==null)return
p.ad(new A.vd(p,s))},
fM(a){var s,r,q,p,o,n,m,l,k=this
if(k.a.c.d){s=k.x.b
if(!(a>=0&&a<s.length))return A.e(s,a)
return k.fo(s[a].a)}s=A.L(A.l(v.G.document).getElementById(k.e))
s.toString
r=k.x
r.toString
q=A.n(s.value)
p=A.dN(s.selectionStart)
if(p==null)p=A.n(s.value).length
o=r.a
n=B.a.u(q,0,o)
r=r.b
if(!(a>=0&&a<r.length))return A.e(r,a)
r=r[a].a
m=n+r+B.a.O(q,p)
l=o+r.length
k.d=m
s.value=m
s.setSelectionRange(l,l)
k.d1()
k.cY()},
bK(a1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=this,d=null,c=e.a,b=c.c,a=e.x,a0=e.e
c=c.d
s=b.z?"mono":""
r=b.Q?"wide":""
q=b.d
p=q?"command":""
o=e.d
if(o==null)o=b.r
n=b.x
m=b.y
if(m==null)l=n.length===0?d:n
else l=m
k=t.N
j=t.X
m=A.f(["id",a0,"class",c+" "+s+" "+r+" "+p,"value",o,"placeholder",n,"aria-label",l,"title",m,"disabled",!1,"autocomplete","off","spellcheck","false"],k,j)
l=t.v
n=A.u(k,l)
n.j(0,"input",new A.vj(e))
if(b.a!=null)n.v(0,A.f(["keyup",new A.vk(e),"click",new A.vl(e)],k,l))
if(q)n.j(0,"focus",new A.vm(e))
n.j(0,"keydown",new A.vn(e,a,b))
n.j(0,"blur",new A.vo(e,b))
i=A.G("input",m,B.B,n,d)
c=a==null
if(c)h=d
else{a0=A.L(A.l(v.G.document).getElementById(a0))
h=a0==null?d:A.l(a0.getBoundingClientRect())}a0=A.c([i],t.i)
if(!c){c=h==null
s=c?d:A.aV(h.left)
if(s==null)s=0
c=c?d:A.aV(h.bottom)
if(c==null)c=0
c=A.f(["style","left:"+A.b(s)+"px;top:"+A.b(c)+"px"],k,j)
s=[]
for(r=A.aR(a.b,0,t.O),q=J.a1(r.a),p=r.b,r=new A.a4(q,p,A.t(r).i("a4<1>"));r.m();){o={}
n=r.c
n=n>=0?new A.C(p+n,q.gp()):A.W(A.af())
o.a=null
g=n.a
o.a=g
f=n.b
s.push(A.G("div",A.f(["class",g===e.y?"on":""],k,j),[A.G("code",A.u(k,j),[f.a],d,d),A.G("small",A.u(k,j),[f.b],d,d)],A.f(["mousedown",new A.vp(o,e)],k,l),d))}a0.push(A.G("div.suggest",c,s,d,d))}return new A.dm(a0,d)}}
A.vq.prototype={
$1(a){var s
A.l(a)
if((A.ac(a.ctrlKey)||A.ac(a.metaKey))&&A.n(a.key).toLowerCase()===this.a.a.c.e){a.preventDefault()
s=A.L(A.l(v.G.document).getElementById(this.a.e))
if(s!=null){s.focus()
s.select()}}},
$S:10}
A.vr.prototype={
$0(){var s=this.a,r=A.L(A.l(v.G.document).getElementById(s.e)),q=r==null
if(!q)r.focus()
if(s.a.f==null){if(!q)r.select()}else if(!q)r.setSelectionRange(A.n(r.value).length,A.n(r.value).length)
if(s.a.f!=null)s.cY()},
$S:11}
A.ve.prototype={
$0(){var s,r=A.L(A.l(v.G.document).getElementById(this.a.e))
if(r==null)return
s=this.b
r.value=s.c
r.focus()
s=s.a
r.setSelectionRange(s,s)},
$S:11}
A.vc.prototype={
$0(){return this.a.x=null},
$S:0}
A.vd.prototype={
$0(){var s=this.a
s.x=this.b
s.y=0
s.z=!1},
$S:0}
A.vj.prototype={
$1(a){var s=this.a,r=A.L(A.l(a).target)
if(r==null)r=A.l(r)
s.d=A.n(r.value)
s.d1()
s.cY()},
$S:5}
A.vk.prototype={
$1(a){A.l(a)
return this.a.d1()},
$S:5}
A.vl.prototype={
$1(a){A.l(a)
return this.a.d1()},
$S:5}
A.vm.prototype={
$1(a){A.l(a)
return this.a.cY()},
$S:5}
A.vn.prototype={
$1(a){var s,r,q,p,o=this
A.l(a)
s=A.n(a.key)
r=o.b
q=r!=null
if(q)p=s==="ArrowDown"||s==="ArrowUp"
else p=!1
if(p){a.preventDefault()
q=o.a
return q.ad(new A.vg(q,s,r))}r=!1
if(q)if(s!=="Tab"){if(s==="Enter")r=o.a.z||o.c.d}else r=!0
if(r){a.preventDefault()
r=o.a
return r.fM(r.y)}if(q&&s==="Escape"){a.stopPropagation()
r=o.a
return r.ad(new A.vh(r))}if(s==="Enter"){r=o.a
if(o.c.d){q=r.d
r.fo(q==null?"":q)}else r.h9()}if(s==="Escape"){r=o.a
r.d=null
r.w=r.a.e
q=o.c
if(q.d){p=A.L(A.l(v.G.document).getElementById(r.e))
if(p!=null)p.blur()}q=q.c
if(q!=null)q.$0()
q=r.a.r
if(q!=null)q.$0()
else r.ad(new A.vi())}},
$S:5}
A.vg.prototype={
$0(){var s=this,r=s.a,q=r.y,p=s.b==="ArrowDown"?1:s.c.b.length-1
r.y=B.e.an(q+p,s.c.b.length)
r.z=!0},
$S:0}
A.vh.prototype={
$0(){return this.a.x=null},
$S:0}
A.vi.prototype={
$0(){},
$S:0}
A.vo.prototype={
$1(a){var s,r=this
A.l(a)
if(!r.b.as){s=r.a
s=s.d!=null||s.a.e}else s=!1
if(s)r.a.h9()
s=r.a
if(s.c!=null&&s.x!=null)s.ad(new A.vf(s))},
$S:5}
A.vf.prototype={
$0(){return this.a.x=null},
$S:0}
A.vp.prototype={
$1(a){A.l(a).preventDefault()
this.b.fM(this.a.a)},
$S:5}
A.e_.prototype={
dc(){return new A.jA()}}
A.jA.prototype={
fh(a,b){return this.ad(new A.xs(this,a,b))},
fg(a){return this.fh(a,null)},
iQ(a){var s,r,q,p,o,n=this,m=null,l=n.a.c,k=l.y,j=!0
if(k!=null)if(n.d==null){j=A.L(a.target)
if(j==null)j=A.l(j)
j=A.n(j.tagName)==="INPUT"}if(j)return
if(k.a>0){j=k.w
s=l.r.$2(j.a,j.b)}else s=m
r=B.bY.h(0,A.n(a.key))
j=!0
if(!(A.n(a.key)==="F10"&&A.ac(a.shiftKey)))if(A.n(a.key)!=="ContextMenu")j=A.n(a.key)==="ArrowDown"&&A.ac(a.altKey)
if(j){a.preventDefault()
j=A.n(a.key)
q=l.d
if(q==null)p=m
else{j=j==="ArrowDown"?-1:k.w.a
j=q.$2(j,k.w.b)
p=j}if(p==null)p=B.d
j=A.L(A.l(v.G.document).querySelector("#grid td.at"))
o=j==null?m:A.l(j.getBoundingClientRect())
if(J.eS(p)&&o!=null){j=$.eP
if(j!=null)j.$3(A.aV(o.left),A.aV(o.bottom),p)}}else if(r!=null){a.preventDefault()
j=A.ac(a.shiftKey)&&r!==B.X
k.k7(r,A.ac(a.ctrlKey)||A.ac(a.metaKey),j)
n.iK()
if(k.a>0){j=k.w
j=l.r.$2(j.a,j.b).f
if(j!=null)j.$0()}}else if((A.ac(a.ctrlKey)||A.ac(a.metaKey))&&A.n(a.key).toLowerCase()==="d"&&l.at!=null){a.preventDefault()
l.at.$0()}else if(A.n(a.key)==="Escape"){a.preventDefault()
j=A.L(A.l(v.G.document).querySelector("#sheets a.tab.on, #sheets a.tab"))
if(j!=null)j.focus()}else if((s==null?m:s.r)==null)return
else if(A.n(a.key)==="F2"){a.preventDefault()
n.fg(k.w)}else if(A.n(a.key)==="Delete"||A.n(a.key)==="Backspace"){a.preventDefault()
s.r.$1("")}else if(A.n(a.key).length===1&&!A.ac(a.ctrlKey)&&!A.ac(a.metaKey)&&!A.ac(a.altKey)){a.preventDefault()
n.fh(k.w,A.n(a.key))}},
iK(){var s,r,q,p,o=v.G,n=A.L(A.l(o.document).getElementById("grid")),m=this.a.c.y
if(n==null||m==null)return
s=m.w.a*24
r=A.J(n.clientHeight)-92
if(s<A.aV(n.scrollTop))n.scrollTop=s
q=s+24
if(q>A.aV(n.scrollTop)+r)n.scrollTop=q-r
p=A.L(A.l(o.document).querySelector("#grid td.at"))
if(p!=null){if(A.J(p.offsetLeft)-60<A.aV(n.scrollLeft))n.scrollLeft=A.J(p.offsetLeft)-60
if(A.J(p.offsetLeft)+A.J(p.offsetWidth)>A.aV(n.scrollLeft)+A.J(n.clientWidth))n.scrollLeft=A.J(p.offsetLeft)+A.J(p.offsetWidth)-A.J(n.clientWidth)}},
bK(c0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4=this,b5=null,b6={},b7=b4.a.c,b8=b7.y,b9=b7.Q
if(b9!=null)b9.$1(b4.d!=null)
b6.a=b6.b=b6.c=b6.d=null
b9=b8==null
s=b9?b5:b8.gcD()
r=(s==null?B.cV:s).a
q=r[0]
b6.d=q
p=r[1]
b6.c=p
o=r[2]
b6.b=o
n=r[3]
b6.a=n
r=!b9
if(r)m=p>q||n>o
else m=!1
l=r&&b7.b>200
k=l||b7.ax>0||B.b.aO(b7.a,new A.xN())
j=new A.xZ(b7,new A.y0(b7))
i=new A.xW(b7)
h=l?B.e.aA(b8.f-15,0,b7.b):0
g=b7.b
f=l?B.e.aA(b8.f+b8.r+15,0,g):g
e=new A.xG(b6,b4,b7,b8,m,j)
b9=b9?b5:0
r=k?"long":""
d=t.N
c=t.X
r=A.f(["id","grid","tabindex",b9,"class",r,"aria-label","Tabelle: Pfeiltasten w\xe4hlen eine Zelle, Eingabe \xe4ndert sie, Umschalt+F10 \xf6ffnet ihr Men\xfc, Alt+Pfeil unten das der Spalte, Escape verl\xe4sst die Tabelle"],d,c)
b9=""+(g+3)
b=b7.a
a=A.f(["role","grid","aria-rowcount",b9,"aria-colcount",""+(b.length+1)],d,c)
a0=[A.G("th.corner",A.u(d,c),["#"],b5,b5)]
for(a1=t.r,a2=A.aR(b,0,a1),a3=J.a1(a2.a),a4=a2.b,a2=new A.a4(a3,a4,A.t(a2).i("a4<1>"));a2.m();){a5={}
a6=a2.c
a6=a6>=0?new A.C(a4+a6,a3.gp()):A.W(A.af())
a5.a=a5.b=null
a5.b=a6.a
a5.a=a6.b
a0.push(new A.xO(a5,b4,b7,j,i).$0())}a0=[A.G("tr",A.u(d,c),a0,b5,b5)]
if(B.b.aO(b,new A.xP())){a2=[A.G("th",B.a2,B.B,b5,b5)]
for(a1=A.aR(b,0,a1),a3=J.a1(a1.a),a4=a1.b,a1=new A.a4(a3,a4,A.t(a1).i("a4<1>")),a5=b7.ax,a6=t.mN;a1.m();){a7=a1.c
a7=a7>=0?new A.C(a4+a7,a3.gp()):A.W(A.af())
a8=a7.a
a9=a7.b
a7=a8<a5?"stay":""
a7=A.f(["class",a7,"style",j.$1(a8)],d,c)
b0=[]
b1=a9.at
if(b1!=null)b0.push(new A.bC(b1,"filter",!1,b5,b5,new A.bv(a9.a,a6)))
a2.push(A.G("th",a7,b0,b5,b5))}a0.push(A.G("tr.filters",A.u(d,c),a2,b5,b5))}a0=A.G("thead",A.u(d,c),a0,b5,b5)
a1=[]
if(h>0)a1.push(A.G("tr.room",A.f(["style","height:"+h*24+"px","role","presentation"],d,c),[A.G("td",A.f(["colspan",b.length+1],d,c),B.B,b5,b5)],b5,b5))
for(b2=h;b2<f;++b2)a1.push(new A.xQ(b4,b7,b2,e).$0())
if(f<g)a1.push(A.G("tr.room",A.f(["style","height:"+(g-f)*24+"px","role","presentation"],d,c),[A.G("td",A.f(["colspan",b.length+1],d,c),B.B,b5,b5)],b5,b5))
b=A.G("tbody",A.u(d,c),a1,b5,b5)
b9=A.f(["aria-rowindex",b9],d,c)
a1=[A.G("th",A.f(["scope","row"],d,c),["\u03a3"],b5,b5)]
for(a2=b7.w,a3=a2.length,b3=0;b3<a2.length;a2.length===a3||(0,A.p)(a2),++b3){a9=a2[b3]
a1.push(A.G("td.num",A.f(["title",a9.e],d,c),[a9.a],b5,b5))}b9=[A.G("table",a,[a0,b,A.G("tfoot",A.u(d,c),[A.G("tr",b9,a1,b5,b5)],b5,b5)],b5,b5)]
c=b7.x
if(c!=null)b9.push(A.dQ(c))
d=A.u(d,t.v)
d.j(0,"keydown",new A.xR(b4))
if(b7.z!=null)d.j(0,"copy",new A.xS(b4,b7))
if(b7.as!=null)d.j(0,"paste",new A.xT(b4,b7))
if(l)d.j(0,"scroll",new A.xU(b4,b8))
return A.G("div.grid",r,b9,d,b5)}}
A.xs.prototype={
$0(){var s=this.a
s.d=this.b
s.e=this.c},
$S:0}
A.xN.prototype={
$1(a){return t.r.a(a).ax!=null},
$S:41}
A.y0.prototype={
$1(a){var s=this.a.a
if(!(a<s.length))return A.e(s,a)
s=s[a].ax
return s==null?140:s},
$S:159}
A.xZ.prototype={
$1(a){var s,r,q
if(a<this.a.ax){s=A.c([],t.gk)
for(r=this.b,q=0;q<a;++q)s.push(r.$1(q))
s="left:"+A.b(64+B.b.aU(s,0,new A.y_(),t.d))+"px"}else s=null
return s},
$S:34}
A.y_.prototype={
$2(a,b){return A.aV(a)+A.aV(b)},
$S:160}
A.xW.prototype={
$2(a,b){var s,r,q,p,o,n,m={}
a.preventDefault()
a.stopPropagation()
s=A.L(a.target)
if(s==null)s=A.l(s)
r=A.L(s.parentElement)
if(r==null)r=A.l(r)
q=A.J(a.clientX)
p=A.J(r.offsetWidth)
m.a=p
o=A.C9()
n=A.C9()
o.sew(A.bd(new A.xX(m,p,q,r)))
n.sew(A.bd(new A.xY(m,o,n,p,this.a,b)))
m=v.G
A.l(m.document).addEventListener("mousemove",o.ar())
A.l(m.document).addEventListener("mouseup",n.ar())},
$S:161}
A.xX.prototype={
$1(a){var s=this,r=B.e.aA(s.b+A.J(A.l(a).clientX)-s.c,40,900)
s.a.a=r
A.l(s.d.style).width=""+r+"px"},
$S:10}
A.xY.prototype={
$1(a){var s,r,q,p=this
A.l(a)
s=v.G
A.l(s.document).removeEventListener("mousemove",p.b.ar())
A.l(s.document).removeEventListener("mouseup",p.c.ar())
s=p.a.a
if(s!==p.d){r=p.e.a
q=p.f
if(!(q>=0&&q<r.length))return A.e(r,q)
q=r[q].ay
if(q!=null)q.$1(s)}},
$S:10}
A.xG.prototype={
$2(a,b){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=null,f=h.c,e=f.r.$2(a,b),d=h.d,c=d!=null&&d.w.N(0,new A.C(a,b))
d=c?"true":g
s=e.b?"num":""
r=B.aE.h(0,e.c)
q=c?"at":""
if(h.e){p=h.a
p=a>=p.d&&a<=p.c&&b>=p.b&&b<=p.a}else p=!1
p=p?"sel":""
o=b<f.ax?"stay":""
n=e.d
m=n==null?g:n.e
m=m===!0?"wrong":""
l=e.e
k=A.c([],t.s)
j=h.f.$1(b)
if(j!=null)k.push(j)
n=A.Jd(n)
if(n!=null)k.push(n)
n=t.N
i=A.f(["aria-selected",d,"class",s+" "+A.b(r)+" "+q+" "+p+" "+o+" "+m,"title",l,"data-at",""+a+","+b,"style",B.b.B(k,";")],n,t.u)
d=h.b
if(J.i(d.d,new A.C(a,b))&&e.r!=null){s=new A.xL(d)
r=e.w
if(r==null)r=e.a
q=e.x
f=q==null?f.e:q
return A.G("td",i,[new A.bC(new A.av(g,g,g,!1,g,f,r,new A.xH(s,e),"",g,!1,!1,!1),"edit",!0,d.e,s,g)],g,g)}s=e.a
n=A.u(n,t.v)
if(f.d!=null)n.v(0,A.AF(new A.xI(d,a,b)))
n.j(0,"click",new A.xJ(d,a,b))
if(e.r!=null)n.j(0,"dblclick",new A.xK(d,a,b))
return A.G("td",i,[s],n,g)},
$S:162}
A.xL.prototype={
$0(){var s=this.a
s.ad(new A.xM(s))
s=A.L(A.l(v.G.document).getElementById("grid"))
if(s!=null)s.focus()},
$S:0}
A.xM.prototype={
$0(){return this.a.d=null},
$S:0}
A.xH.prototype={
$1(a){this.a.$0()
this.b.r.$1(a)},
$S:3}
A.xI.prototype={
$0(){return this.a.a.c.d.$2(this.b,this.c)},
$S:20}
A.xJ.prototype={
$1(a){var s,r,q=this
A.l(a)
s=q.a
r=s.a.c.y
if(r!=null)r.fB(new A.C(q.b,q.c),A.ac(a.shiftKey))
s=s.a.c.r.$2(q.b,q.c).f
if(s!=null)s.$0()},
$S:5}
A.xK.prototype={
$1(a){A.l(a)
return this.a.fg(new A.C(this.b,this.c))},
$S:5}
A.xO.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=null,i=k.b,h=new A.xV(i),g=k.c,f=g.d,e=f==null?j:f.$2(-1,k.a.b)
if(e==null)e=B.d
f=k.a
s=B.aE.h(0,f.a.x)
g=f.b<g.ax?"stay":""
r=f.a
q=r.f
p=q?"fresh":""
o=r.c
o=o==null?"":"tint t"+A.b(o)
q=q?"+":r.a
n=A.c([],t.s)
m=f.a.ax
if(m!=null)n.push("width:"+A.b(m)+"px")
m=k.d.$1(f.b)
if(m!=null)n.push(m)
n=B.b.B(n,";")
if(n.length===0)n=j
m=t.N
l=t.X
n=A.f(["class",A.b(s)+" "+g+" "+p+" "+o,"title",r.z,"data-col",q,"style",n],m,l)
q=[]
g=i.f
s=f.b
if(g===s&&f.a.e!=null)q.push(new A.bC(new A.av(j,j,j,!1,j,j,f.a.a,new A.xx(f,h),"Name",j,!1,!1,!1),"colname",!0,j,h,new A.bv("name of "+s,t.mN)))
else{h=f.a
if(h.f)h="+"
else{g=h.y?"\u0192 ":""
s=h.b
h=g+(s==null?h.a:s)+h.Q}q.push(A.G("span",A.u(m,l),[h],j,j))}h=A.f(["class",f.a.r.length===0?"":"type"],m,l)
g=f.a
s=t.v
r=A.u(m,s)
if(g.r.length!==0)r.j(0,"click",new A.xy(f))
q.push(A.G("small",h,[g.w],r,j))
if(J.eS(e))q.push(A.G("i.more",A.f(["title","Was mit der Spalte geht"],m,l),B.bK,A.f(["click",new A.xz(e)],m,s),j))
if(f.a.ay!=null)q.push(A.G("i.grip",A.f(["title","Breite ziehen"],m,l),B.B,A.f(["mousedown",new A.xA(f,k.e),"click",new A.xB()],m,s),j))
h=A.u(m,s)
h.j(0,"click",new A.xC(f,i))
g=f.a
if(g.e!=null&&!g.f)h.j(0,"dblclick",new A.xD(f,i))
h.v(0,A.AF(new A.xE(f,i)))
return A.G("th",n,q,h,j)},
$S:59}
A.xV.prototype={
$0(){var s=this.a
return s.ad(new A.xF(s))},
$S:0}
A.xF.prototype={
$0(){return this.a.f=null},
$S:0}
A.xx.prototype={
$1(a){this.b.$0()
this.a.a.e.$1(a)},
$S:3}
A.xy.prototype={
$1(a){var s
A.l(a)
a.stopPropagation()
s=$.eP
if(s!=null)s.$3(A.J(a.clientX),A.J(a.clientY),this.a.a.r)},
$S:5}
A.xz.prototype={
$1(a){var s
A.l(a)
a.stopPropagation()
s=$.eP
if(s!=null)s.$3(A.J(a.clientX),A.J(a.clientY),this.a)},
$S:5}
A.xA.prototype={
$1(a){return this.b.$2(A.l(a),this.a.b)},
$S:5}
A.xB.prototype={
$1(a){return A.l(a).stopPropagation()},
$S:5}
A.xC.prototype={
$1(a){var s,r
A.l(a)
s=this.a
r=s.a
if(r.f){r=this.b
r=r.ad(new A.xu(s,r))
s=r}else{r=r.d
s=(r==null?new A.xv(s,a):r).$0()}return s},
$S:5}
A.xu.prototype={
$0(){return this.b.f=this.a.b},
$S:0}
A.xv.prototype={
$0(){return this.a.a.as.$1(A.ac(this.b.shiftKey))},
$S:0}
A.xD.prototype={
$1(a){var s
A.l(a)
s=this.b
return s.ad(new A.xt(this.a,s))},
$S:5}
A.xt.prototype={
$0(){return this.b.f=this.a.b},
$S:0}
A.xE.prototype={
$0(){var s=this.b.a.c.d
s=s==null?null:s.$2(-1,this.a.b)
return s==null?B.d:s},
$S:20}
A.xP.prototype={
$1(a){return t.r.a(a).at!=null},
$S:41}
A.xQ.prototype={
$0(){var s,r,q,p=this,o=p.b,n=p.c,m=o.f.$1(n),l=m.c,k=l?"picked":"",j=o.c&&n===o.b-1?"fresh":""
l=l?"true":null
s=t.N
r=t.X
l=A.f(["class",k+" "+j,"aria-rowindex",""+(n+3),"aria-selected",l],s,r)
r=A.f(["title",m.b,"scope","row"],s,r)
j=m.a
s=A.aY(A.cO(m.d),s,t.v)
if(o.d!=null)s.v(0,A.AF(new A.xw(p.a,n)))
k=[A.G("th",r,[j],s,null)]
for(o=o.a,j=p.d,q=0;q<o.length;++q)k.push(j.$2(n,q))
return A.G("tr",l,k,null,new A.bv(n,t.gI))},
$S:59}
A.xw.prototype={
$0(){return this.a.a.c.d.$2(this.b,-1)},
$S:20}
A.xR.prototype={
$1(a){return this.a.iQ(A.l(a))},
$S:5}
A.xS.prototype={
$1(a){var s
A.l(a)
if(this.a.d==null){s=A.L(a.target)
if(s==null)s=A.l(s)
s=A.n(s.tagName)==="INPUT"}else s=!0
if(s)return
s=A.L(a.clipboardData)
if(s!=null)s.setData("text/plain",this.b.z.$0())
a.preventDefault()},
$S:5}
A.xT.prototype={
$1(a){var s,r
A.l(a)
if(this.a.d==null){s=A.L(a.target)
if(s==null)s=A.l(s)
s=A.n(s.tagName)==="INPUT"}else s=!0
if(s)return
s=A.L(a.clipboardData)
r=s==null?null:A.n(s.getData("text/plain"))
if(r==null)r=""
if(r.length!==0)this.b.as.$1(r)
a.preventDefault()},
$S:5}
A.xU.prototype={
$1(a){var s
A.l(a)
s=A.L(A.l(v.G.document).getElementById("grid"))
this.b.hL(B.f.ai(A.aV(s.scrollTop),24),B.e.ai(A.J(s.clientHeight)-92,24)+1)},
$S:5}
A.AB.prototype={
$1(a){var s,r,q=A.c([],t.s)
if(a.b)q.push("font-weight:600")
if(a.c)q.push("font-style:italic")
s=a.d
r=s!=null
if(r)q.push("background:"+s)
s=a.e
if(s!=null)q.push("color:"+s)
else if(r)q.push("color:#1c2026")
s=a.f
if(s!=null)q.push("text-align:"+s)
q=B.b.B(q,";")
return q.length===0?null:q},
$S:164}
A.e5.prototype={
dc(){return new A.jE()}}
A.jE.prototype={
ct(){var s,r=this
r.dQ()
s=A.bd(new A.yz(r))
r.d!==$&&A.hB()
r.d=s
A.l(v.G.document).addEventListener("paste",s)},
b2(){var s=A.l(v.G.document),r=this.d
r===$&&A.cg()
s.removeEventListener("paste",r)
this.eZ()},
bK(a){var s,r,q,p=this,o=p.a.c.c,n=p.e?"over":"",m=t.N
n=A.f(["id","landing","class",n,"tabindex",0],m,t.X)
s=p.a.c
r=t.v
q=A.u(m,r)
if(o!=null)q.v(0,A.f(["dragover",new A.yw(p),"dragleave",new A.yx(p),"drop",new A.yy(p,o)],m,r))
return A.G("div.landing",n,[s.a],q,null)}}
A.yz.prototype={
$1(a){var s,r,q
A.l(a)
s=A.L(a.target)
r=s==null?null:A.n(s.tagName)
if(r==="INPUT"||r==="TEXTAREA")return
s=A.L(a.clipboardData)
q=s==null?null:A.n(s.getData("text/plain"))
if(q==null)q=""
if(B.a.A(q).length===0)return
a.preventDefault()
this.a.a.c.b.$1(q)},
$S:10}
A.yw.prototype={
$1(a){var s
A.l(a).preventDefault()
s=this.a
if(!s.e)s.ad(new A.yv(s))},
$S:5}
A.yv.prototype={
$0(){return this.a.e=!0},
$S:0}
A.yx.prototype={
$1(a){var s
A.l(a)
s=this.a
return s.ad(new A.yu(s))},
$S:5}
A.yu.prototype={
$0(){return this.a.e=!1},
$S:0}
A.yy.prototype={
$1(a){var s,r,q,p
A.l(a)
a.preventDefault()
s=this.a
s.ad(new A.ys(s))
r=A.L(a.dataTransfer)
q=r==null?null:A.L(A.l(r.files).item(0))
if(q==null){r=A.L(a.dataTransfer)
p=r==null?null:A.n(r.getData("text/plain"))
if(p==null)p=""
if(B.a.A(p).length!==0)s.a.c.b.$1(p)
return}A.d7(A.l(q.arrayBuffer()),t.eb).bU(new A.yt(this.b,q),t.H)},
$S:5}
A.ys.prototype={
$0(){return this.a.e=!1},
$S:0}
A.yt.prototype={
$1(a){t.eb.a(a)
return this.a.$2(A.n(this.b.name),A.C2(a,0,null))},
$S:44}
A.Ax.prototype={
$1(a){var s=a.d
return s!=null?s.$0():this.a.c.$1(a.a)},
$S:165}
A.Av.prototype={
$0(){return this.a.$1(this.b)},
$S:0}
A.Aw.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j
A.l(a)
s=A.n(a.key)
r=s==="ArrowRight"
if(!r&&s!=="ArrowLeft")return
a.preventDefault()
q=this.a
p=q.a
o=A.F(p)
n=o.i("r<1>")
m=A.S(new A.r(p,o.i("v(1)").a(new A.At()),n),n.i("o.E"))
p=this.b
p.toString
l=B.b.aH(m,p)
r=r?1:m.length-1
k=m[B.e.an(l+r,m.length)]
q.c.$1(k.a)
q=A.l(v.G.window)
r=new A.Au(k)
if(typeof r=="function")A.W(A.aj("Attempting to rewrap a JS function.",null))
j=function(b,c){return function(){return b(c)}}(A.IA,r)
j[$.k4()]=r
A.J(q.setTimeout(j,0))},
$S:5}
A.At.prototype={
$1(a){return t.ge.a(a).d==null},
$S:47}
A.Au.prototype={
$0(){var s=A.L(A.l(v.G.document).querySelector('[data-tab="'+this.a.a+'"]'))
return s==null?null:s.focus()},
$S:0}
A.fH.prototype={
ih(a,b,c){var s=this,r=s.b
r.onmessage=A.bd(new A.nU(s))
r.onerror=A.bd(new A.nV(s))
r=s.bH(A.f(["kind","init","wasm",a],t.N,t.X))
s.e!==$&&A.hB()
s.e=r},
bH(a){var s,r,q=this
t.lb.a(a)
s=++q.d
r=new A.V($.U,t.ny)
q.c.j(0,s,new A.aG(r,t.mE))
s=A.aY(a,t.N,t.X)
s.j(0,"id",q.d)
q.b.postMessage(A.Bn(s))
return r},
$2(a,b){return this.hC(A.n(a),t.P.a(b))},
$1(a){return this.$2(a,B.D)},
hC(a,b){var s=0,r=A.z(t.P),q,p=this,o,n,m,l
var $async$$2=A.A(function(c,d){if(c===1)return A.w(d,r)
for(;;)switch(s){case 0:o=p.e
o===$&&A.cg()
s=3
return A.j(o,$async$$2)
case 3:n=t.P
m=B.p
l=A
s=4
return A.j(p.bH(A.f(["kind","call","fn","app_call","args",A.c(["/work",a,B.p.bh(b,null)],t.s)],t.N,t.X)),$async$$2)
case 4:q=n.a(m.bg(l.n(d),null))
s=1
break
case 1:return A.x(q,r)}})
return A.y($async$$2,r)},
kM(a,b){return this.bH(A.f(["kind","write","path","/work/"+a,"bytes",new Uint8Array(A.A3(t.I.a(b)))],t.N,t.X))},
dw(a){var s=0,r=A.z(t.nh),q,p=this,o,n
var $async$dw=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:n=t.eo
s=3
return A.j(p.bH(A.f(["kind","read","path","/work/"+a],t.N,t.X)),$async$dw)
case 3:o=n.a(c)
q=o==null?null:o
s=1
break
case 1:return A.x(q,r)}})
return A.y($async$dw,r)},
geR(){return this.gkL()},
cw(a){var s=0,r=A.z(t.H),q=this,p
var $async$cw=A.A(function(b,c){if(b===1)return A.w(c,r)
for(;;)switch(s){case 0:p=q.e
p===$&&A.cg()
s=2
return A.j(p,$async$cw)
case 2:s=3
return A.j(q.bH(A.f(["kind","mount","name",a,"clear",!1],t.N,t.X)),$async$cw)
case 3:return A.x(null,r)}})
return A.y($async$cw,r)},
cf(a,b){var s=0,r=A.z(t.H),q=this,p
var $async$cf=A.A(function(c,d){if(c===1)return A.w(d,r)
for(;;)switch(s){case 0:p=q.e
p===$&&A.cg()
s=2
return A.j(p,$async$cf)
case 2:s=3
return A.j(q.bH(A.f(["kind","attend","url",a,"folder",b],t.N,t.X)),$async$cf)
case 3:return A.x(null,r)}})
return A.y($async$cf,r)},
ghk(){return"showDirectoryPicker" in v.G?new A.nW(this):null},
ski(a){this.r=t.ov.a(a)},
sko(a){this.w=t.ov.a(a)}}
A.nU.prototype={
$1(a){var s,r,q,p=A.l(A.l(a).data)
if(A.Eo(p.readOnly)===!0)return
if(A.a3(p.saveError)!=null){s=this.a.w
if(s==null)s=null
else{r=A.a3(p.saveError)
r.toString
r=s.$1(r)
s=r}return s}if(A.dN(p.id)==null){s=this.a.r
if(s==null)s=null
else{r=A.a3(p.changed)
s=s.$1(r==null?"":r)}return s}q=this.a.c.S(0,A.dN(p.id))
if(A.a3(p.err)==null){if(q!=null)q.aP(p.ok)}else if(q!=null){s=A.a3(p.err)
s.toString
q.bu(new A.dl(s))}},
$S:5}
A.nV.prototype={
$1(a){var s,r
A.l(a)
for(s=this.a.c,r=new A.bP(s,s.r,s.e,A.t(s).i("bP<2>"));r.m();)r.d.bu(new A.dl("the engine could not be started"))
s.a6(0)},
$S:10}
A.nW.prototype={
$0(){var s=0,r=A.z(t.y),q,p=2,o=[],n=this,m,l,k,j,i,h,g
var $async$$0=A.A(function(a,b){if(a===1){o.push(b)
s=p}for(;;)switch(s){case 0:h=null
p=4
m=t.N
s=7
return A.j(A.d7(A.l(v.G.showDirectoryPicker(A.Bn(A.f(["mode","readwrite"],m,m)))),t.m),$async$$0)
case 7:h=b
p=2
s=6
break
case 4:p=3
g=o.pop()
q=!1
s=1
break
s=6
break
case 3:s=2
break
case 6:m=n.a
k=m.e
k===$&&A.cg()
s=8
return A.j(k,$async$$0)
case 8:k=++m.d
j=new A.V($.U,t.ny)
m.c.j(0,k,new A.aG(j,t.mE))
k=A.Bn(A.f(["kind","mount","id",m.d],t.N,t.K))
k.toString
i=h
A.l(k)
k.folder=i
m.b.postMessage(k)
s=9
return A.j(j,$async$$0)
case 9:q=!0
s=1
break
case 1:return A.x(q,r)
case 2:return A.w(o.at(-1),r)}})
return A.y($async$$0,r)},
$S:13};(function aliases(){var s=J.cU.prototype
s.i2=s.n
s=A.bh.prototype
s.hX=s.he
s.hY=s.hf
s.i_=s.hh
s.hZ=s.hg
s=A.I.prototype
s.i3=s.br
s=A.eU.prototype
s.hS=s.bx
s=A.bB.prototype
s.hU=s.b2
s=A.iK.prototype
s.i6=s.el
s=A.eV.prototype
s.eV=s.aC
s.eW=s.bR
s=A.hW.prototype
s.hT=s.eh
s=A.P.prototype
s.cR=s.cz
s.dM=s.aC
s.dP=s.b8
s.dN=s.cl
s.eY=s.dF
s.hW=s.cj
s.dO=s.cI
s.hV=s.ed
s.eX=s.de
s=A.ff.prototype
s.i0=s.aC
s=A.fl.prototype
s.i4=s.aC
s=A.ea.prototype
s.i5=s.b8
s=A.e7.prototype
s.i1=s.b8
s=A.bb.prototype
s.dQ=s.ct
s.i9=s.en
s.eZ=s.b2
s=A.eh.prototype
s.i8=s.a5
s.i7=s.N})();(function installTearOffs(){var s=hunkHelpers._static_2,r=hunkHelpers._instance_1i,q=hunkHelpers.installInstanceTearOff,p=hunkHelpers._static_0,o=hunkHelpers._static_1,n=hunkHelpers._instance_2u,m=hunkHelpers._instance_0u,l=hunkHelpers._instance_1u,k=hunkHelpers.installStaticTearOff
s(J,"IX","Gh",57)
r(J.N.prototype,"gjI","q",25)
q(J.cq.prototype,"ghQ",1,1,null,["$2","$1"],["a_","E"],163,0,0)
p(A,"Jb","Gt",16)
o(A,"Jc","Je",17)
o(A,"JC","GW",23)
o(A,"JD","GX",23)
o(A,"JE","GY",23)
p(A,"EJ","Jw",0)
s(A,"JG","Jh",64)
p(A,"JF","Jg",0)
q(A.eo.prototype,"gh7",0,1,null,["$2","$1"],["ci","bu"],84,0,0)
n(A.V.prototype,"giu","iv",64)
m(A.et.prototype,"giW","iX",0)
s(A,"JN","IG",56)
o(A,"JO","IH",40)
s(A,"JM","Gn",57)
o(A,"JS","II",36)
var j
r(j=A.jc.prototype,"gjq","t",74)
m(j,"gjD","d9",0)
o(A,"JV","Kc",40)
s(A,"JU","Kb",56)
o(A,"JT","GS",9)
o(A,"EN","GR",9)
o(A,"JH","FY",9)
m(A.f_.prototype,"gjH","el",0)
s(A,"CA","G9",170)
o(A,"CB","HN",14)
m(A.hR.prototype,"gku","kv",0)
m(A.jB.prototype,"gje","jf",0)
m(j=A.hH.prototype,"gis","H",0)
m(j,"gI","hP",0)
m(j,"gcb","a3",1)
o(A,"KE","aB",15)
o(A,"F9","Ak",15)
o(A,"KD","Cx",31)
l(A.dr.prototype,"gjs","jt",147)
o(A,"BF","dQ",125)
l(A.hj.prototype,"gj8","j9",153)
n(A.fH.prototype,"gkL","kM",50)
k(A,"Kn",2,null,["$1$2","$2"],["EY",function(a,b){return A.EY(a,b,t.n)}],52,0)
k(A,"EW",2,null,["$1$2","$2"],["EX",function(a,b){return A.EX(a,b,t.n)}],52,0)})();(function inheritance(){var s=hunkHelpers.mixin,r=hunkHelpers.mixinHard,q=hunkHelpers.inherit,p=hunkHelpers.inheritMany
q(A.D,null)
p(A.D,[A.C_,J.ib,A.fx,J.bp,A.o,A.eY,A.b7,A.Y,A.am,A.I,A.n8,A.R,A.fk,A.cH,A.f6,A.dy,A.fA,A.f4,A.fJ,A.fq,A.a4,A.aq,A.c5,A.fE,A.aQ,A.dY,A.dI,A.cz,A.ni,A.ix,A.f5,A.hg,A.mL,A.fh,A.bP,A.fg,A.c0,A.ey,A.en,A.ej,A.jM,A.oj,A.jR,A.bR,A.jz,A.hl,A.hk,A.fK,A.dL,A.b4,A.eo,A.bW,A.V,A.ja,A.aP,A.eD,A.fL,A.fM,A.cK,A.jk,A.bY,A.et,A.jK,A.nX,A.fY,A.cL,A.jF,A.dJ,A.jQ,A.fi,A.ck,A.hY,A.lJ,A.yq,A.zM,A.zJ,A.aX,A.c_,A.va,A.iy,A.fB,A.jt,A.bg,A.T,A.an,A.jN,A.nb,A.aw,A.hs,A.nn,A.bG,A.iw,A.X,A.dd,A.hP,A.eU,A.lG,A.e9,A.j9,A.bB,A.cs,A.co,A.i5,A.ab,A.P,A.ok,A.jS,A.o1,A.hm,A.jP,A.iX,A.iK,A.hR,A.hW,A.cR,A.jB,A.e4,A.bu,A.bb,A.lV,A.ng,A.mY,A.iA,A.n9,A.iO,A.eh,A.mc,A.aK,A.by,A.bS,A.iQ,A.nf,A.BS,A.fT,A.fw,A.hH,A.dl,A.dU,A.hS,A.eZ,A.dc,A.mb,A.iL,A.dp,A.ag,A.aO,A.ai,A.cw,A.aZ,A.bM,A.cX,A.lT,A.b6,A.du,A.ij,A.a5,A.ds,A.dr,A.hG])
p(J.ib,[J.id,J.fa,J.fb,J.e2,J.e3,J.e1,J.cq])
p(J.fb,[J.cU,J.N,A.cW,A.fn])
p(J.cU,[J.iB,J.dz,J.cr])
q(J.ic,A.fx)
q(J.mF,J.N)
p(J.e1,[J.f9,J.ie])
p(A.o,[A.d0,A.M,A.bQ,A.r,A.dk,A.dx,A.cA,A.fI,A.dq,A.bO,A.h0,A.j8,A.jL,A.cd])
p(A.d0,[A.da,A.hv])
q(A.fQ,A.da)
q(A.fN,A.hv)
p(A.b7,[A.hV,A.lR,A.hU,A.ia,A.iZ,A.Bj,A.Bl,A.o3,A.o2,A.zW,A.xq,A.nc,A.o0,A.o_,A.yA,A.mN,A.Bo,A.Br,A.Bs,A.lN,A.lP,A.lF,A.lH,A.zY,A.lL,A.mS,A.B4,A.lY,A.lZ,A.m0,A.m6,A.m2,A.m4,A.m5,A.m1,A.y2,A.lW,A.lX,A.AD,A.me,A.md,A.mf,A.mh,A.mj,A.mg,A.mx,A.vb,A.k9,A.ka,A.km,A.kb,A.kk,A.kl,A.kj,A.kg,A.kh,A.lt,A.lu,A.lz,A.lr,A.lv,A.lw,A.lx,A.ly,A.kI,A.kG,A.kZ,A.kC,A.kD,A.kv,A.kw,A.kx,A.kz,A.kA,A.kX,A.kY,A.kW,A.kK,A.kT,A.kJ,A.l6,A.lf,A.lg,A.lb,A.lc,A.le,A.of,A.oe,A.o9,A.ob,A.os,A.ol,A.om,A.oo,A.uJ,A.uK,A.ui,A.oA,A.ux,A.uy,A.ul,A.p1,A.p3,A.oV,A.oO,A.v8,A.ub,A.oB,A.ou,A.v5,A.tC,A.ud,A.uY,A.uZ,A.uV,A.oL,A.oM,A.oN,A.tE,A.v3,A.tX,A.tY,A.u0,A.u2,A.tZ,A.tH,A.tI,A.u1,A.u_,A.tJ,A.tK,A.tL,A.tP,A.tQ,A.tR,A.tT,A.tF,A.tN,A.tn,A.to,A.tr,A.qV,A.qU,A.ts,A.t1,A.t2,A.pV,A.pW,A.pY,A.q0,A.tm,A.tp,A.tt,A.tB,A.tu,A.qR,A.qS,A.qJ,A.qK,A.qL,A.qC,A.qM,A.qB,A.rt,A.t0,A.qZ,A.qY,A.qX,A.pa,A.p9,A.p8,A.p7,A.pi,A.ph,A.pg,A.pf,A.pe,A.qd,A.qg,A.pI,A.pJ,A.po,A.pL,A.pM,A.pN,A.pn,A.pm,A.ql,A.qk,A.p5,A.qr,A.qo,A.p4,A.qs,A.uh,A.ue,A.uT,A.uM,A.uL,A.u9,A.ug,A.vH,A.vt,A.vu,A.vv,A.vw,A.xd,A.vR,A.vS,A.vO,A.xe,A.w6,A.wo,A.w7,A.w8,A.wl,A.wa,A.vX,A.x0,A.x2,A.x4,A.xc,A.x9,A.vZ,A.wW,A.wX,A.x_,A.wN,A.vN,A.wL,A.wM,A.wC,A.wB,A.wK,A.wE,A.y8,A.y9,A.ym,A.yk,A.yl,A.Al,A.yK,A.yO,A.yQ,A.yR,A.yS,A.yU,A.yV,A.yD,A.yE,A.yP,A.yB,A.za,A.z2,A.z3,A.zO,A.An,A.BG,A.BH,A.BE,A.AJ,A.AI,A.AK,A.AL,A.AM,A.AN,A.AO,A.AP,A.AQ,A.AR,A.AV,A.AW,A.n6,A.Bu,A.Bv,A.Bw,A.Bx,A.By,A.AS,A.AT,A.Aq,A.B7,A.B8,A.BA,A.n_,A.n0,A.BI,A.B5,A.B6,A.A5,A.Bc,A.Ba,A.Bb,A.Bd,A.nu,A.nv,A.nw,A.nH,A.nN,A.nO,A.nP,A.nQ,A.nR,A.nS,A.nT,A.nx,A.ny,A.nz,A.nA,A.nB,A.nC,A.nD,A.nE,A.nF,A.nG,A.nI,A.nJ,A.nK,A.nL,A.nM,A.nt,A.ns,A.mW,A.mV,A.mX,A.zQ,A.zS,A.zT,A.zU,A.zP,A.zV,A.A7,A.A9,A.Aa,A.A6,A.Ab,A.Ad,A.Ae,A.Af,A.Ah,A.Ac,A.Ai,A.Bh,A.AU,A.AG,A.zA,A.zB,A.zC,A.zt,A.zn,A.zo,A.zk,A.zl,A.zh,A.zi,A.zj,A.zs,A.AY,A.AZ,A.B_,A.B0,A.B1,A.B2,A.AA,A.Az,A.vq,A.vj,A.vk,A.vl,A.vm,A.vn,A.vo,A.vp,A.xN,A.y0,A.xZ,A.xX,A.xY,A.xH,A.xJ,A.xK,A.xx,A.xy,A.xz,A.xA,A.xB,A.xC,A.xD,A.xP,A.xR,A.xS,A.xT,A.xU,A.AB,A.yz,A.yw,A.yx,A.yy,A.yt,A.Ax,A.Aw,A.At,A.nU,A.nV])
p(A.hV,[A.oi,A.lS,A.mG,A.Bk,A.zX,A.AE,A.xr,A.mM,A.mP,A.yr,A.np,A.lM,A.lO,A.lE,A.mT,A.m_,A.A4,A.m3,A.mi,A.kf,A.lA,A.ls,A.kH,A.lh,A.ku,A.ld,A.od,A.oc,A.oz,A.uw,A.p2,A.tD,A.tS,A.qT,A.pO,A.q_,A.pS,A.t5,A.qW,A.qt,A.pl,A.uf,A.oF,A.u7,A.u8,A.wD,A.yN,A.yT,A.z9,A.Ap,A.Ao,A.my,A.Bz,A.BC,A.BB,A.y_,A.xW,A.xG])
q(A.cj,A.fN)
p(A.Y,[A.db,A.bh,A.fW,A.jC])
p(A.am,[A.cT,A.cF,A.ig,A.j1,A.iJ,A.js,A.fe,A.hL,A.bJ,A.fG,A.j0,A.cC,A.hX])
q(A.em,A.I)
q(A.bL,A.em)
p(A.hU,[A.Bq,A.n1,A.o4,A.o5,A.zE,A.zD,A.m9,A.xh,A.xm,A.xl,A.xj,A.xi,A.xp,A.xo,A.xn,A.nd,A.ze,A.zd,A.oh,A.og,A.yX,A.yW,A.nZ,A.nY,A.Ay,A.zL,A.zK,A.hZ,A.Ar,A.As,A.mR,A.n7,A.lI,A.mw,A.mk,A.mr,A.ms,A.mt,A.mu,A.mp,A.mq,A.ml,A.mm,A.mn,A.mo,A.mv,A.y1,A.ki,A.ke,A.kd,A.kc,A.ln,A.lm,A.lo,A.ll,A.lp,A.lk,A.lq,A.lj,A.li,A.l0,A.l_,A.l1,A.kq,A.kF,A.kE,A.kt,A.ky,A.ks,A.kB,A.kr,A.kQ,A.kP,A.kR,A.kO,A.kS,A.kN,A.kU,A.kM,A.kV,A.kL,A.l7,A.l5,A.l8,A.l4,A.l9,A.l3,A.la,A.l2,A.o8,A.o6,A.oa,A.o7,A.ot,A.on,A.op,A.oq,A.uk,A.uj,A.ox,A.ow,A.oy,A.ov,A.uz,A.uv,A.uA,A.uu,A.uB,A.ut,A.uC,A.us,A.uD,A.ur,A.uE,A.uq,A.uF,A.up,A.uG,A.uo,A.uH,A.un,A.uI,A.um,A.oW,A.oU,A.oX,A.oT,A.oY,A.oS,A.oZ,A.oR,A.p_,A.oQ,A.p0,A.oP,A.v6,A.uW,A.uU,A.uX,A.v4,A.v_,A.v0,A.v1,A.v2,A.u3,A.tU,A.tG,A.tV,A.tW,A.tM,A.tO,A.t3,A.t4,A.pU,A.pX,A.pT,A.pZ,A.q1,A.pP,A.pQ,A.pR,A.tq,A.ty,A.tx,A.tz,A.tw,A.tA,A.tv,A.qA,A.qP,A.qI,A.qH,A.qG,A.qF,A.qN,A.qE,A.qO,A.qD,A.qQ,A.te,A.td,A.tf,A.tc,A.tg,A.tb,A.th,A.ta,A.ti,A.t9,A.tj,A.t8,A.tk,A.t7,A.tl,A.t6,A.ru,A.rv,A.rG,A.rR,A.rl,A.rV,A.rk,A.rW,A.rj,A.rX,A.ri,A.rY,A.rh,A.rZ,A.rg,A.t_,A.rf,A.rw,A.re,A.rx,A.rd,A.ry,A.rb,A.rz,A.ra,A.rA,A.r9,A.rB,A.r8,A.rC,A.r7,A.rD,A.r6,A.rE,A.r5,A.rF,A.r4,A.rH,A.r3,A.rI,A.r2,A.rJ,A.rs,A.rK,A.rr,A.rL,A.rq,A.rM,A.rp,A.rN,A.ro,A.rO,A.rn,A.rP,A.rm,A.rQ,A.rc,A.rS,A.r1,A.rT,A.r0,A.rU,A.r_,A.q2,A.pG,A.q3,A.q4,A.pF,A.qf,A.pE,A.qq,A.pD,A.qu,A.pC,A.qv,A.pB,A.qw,A.pA,A.qx,A.pz,A.qy,A.py,A.qz,A.px,A.q5,A.q6,A.pv,A.q7,A.q8,A.q9,A.pu,A.qa,A.qb,A.pt,A.qc,A.ps,A.qe,A.pr,A.qh,A.pq,A.qi,A.pp,A.qj,A.pK,A.pd,A.pc,A.p6,A.pb,A.pH,A.qm,A.pw,A.qn,A.pk,A.pj,A.qp,A.uQ,A.uP,A.uR,A.uO,A.uS,A.uN,A.oG,A.oE,A.oH,A.oD,A.oI,A.oC,A.oJ,A.oK,A.u5,A.u6,A.ua,A.u4,A.vG,A.vC,A.vE,A.vK,A.vL,A.vJ,A.vM,A.vI,A.vF,A.vx,A.vy,A.vz,A.vA,A.vB,A.vD,A.xg,A.vY,A.vT,A.vU,A.vQ,A.vV,A.vW,A.vP,A.w9,A.wg,A.w5,A.wh,A.w4,A.wi,A.wj,A.w3,A.wk,A.w2,A.wm,A.w1,A.wn,A.w0,A.w_,A.wb,A.wc,A.wd,A.we,A.wf,A.xf,A.x3,A.x5,A.x1,A.x6,A.x7,A.x8,A.xa,A.xb,A.wY,A.wV,A.wS,A.wQ,A.wT,A.wP,A.wU,A.wO,A.wZ,A.wR,A.wq,A.wp,A.wz,A.wA,A.wF,A.wy,A.wG,A.ww,A.ws,A.wx,A.wr,A.wH,A.wv,A.wI,A.wu,A.wJ,A.wt,A.yn,A.yf,A.ya,A.y7,A.yb,A.y6,A.yc,A.y5,A.yd,A.y4,A.ye,A.y3,A.yj,A.yi,A.yh,A.yg,A.yL,A.yJ,A.yM,A.yI,A.yG,A.yF,A.yH,A.yC,A.z1,A.z0,A.z4,A.z_,A.z5,A.z6,A.yZ,A.z7,A.z8,A.zR,A.A8,A.Aj,A.Ag,A.zy,A.zx,A.zz,A.zw,A.zu,A.zv,A.zq,A.zr,A.zm,A.zp,A.zf,A.zg,A.A0,A.A1,A.A2,A.Am,A.B3,A.vr,A.ve,A.vc,A.vd,A.vg,A.vh,A.vi,A.vf,A.xs,A.xL,A.xM,A.xI,A.xO,A.xV,A.xF,A.xu,A.xv,A.xt,A.xE,A.xQ,A.xw,A.yv,A.yu,A.ys,A.Av,A.Au,A.nW])
p(A.M,[A.Q,A.dj,A.b9,A.dn,A.aF,A.fX])
p(A.Q,[A.dw,A.Z,A.cy,A.jD])
q(A.di,A.bQ)
q(A.f3,A.dx)
q(A.dZ,A.cA)
q(A.dh,A.bO)
p(A.aQ,[A.ez,A.d2,A.ca])
q(A.C,A.ez)
p(A.d2,[A.ay,A.eA,A.eB])
p(A.ca,[A.cb,A.eC,A.cc,A.d3,A.hc])
p(A.dY,[A.a7,A.cm])
p(A.cz,[A.f1,A.hf])
q(A.f2,A.f1)
q(A.cp,A.ia)
q(A.fr,A.cF)
p(A.iZ,[A.iT,A.dV])
p(A.bh,[A.fd,A.fc,A.h1])
q(A.cV,A.cW)
p(A.fn,[A.io,A.aT])
p(A.aT,[A.h6,A.h8])
q(A.h7,A.h6)
q(A.fm,A.h7)
q(A.h9,A.h8)
q(A.bs,A.h9)
p(A.fm,[A.ip,A.iq])
p(A.bs,[A.ir,A.is,A.it,A.iu,A.fo,A.fp,A.ct])
q(A.eE,A.js)
q(A.aG,A.eo)
p(A.aP,[A.dv,A.hi,A.fR,A.h4,A.fS])
q(A.d_,A.eD)
q(A.ep,A.hi)
q(A.eq,A.fM)
p(A.cK,[A.dD,A.jl])
q(A.h5,A.d_)
q(A.fZ,A.fW)
p(A.hf,[A.dH,A.bX])
q(A.hr,A.fi)
q(A.dA,A.hr)
p(A.ck,[A.cS,A.hO,A.ih])
p(A.cS,[A.hK,A.ik,A.j6])
p(A.hY,[A.zG,A.zF,A.lD,A.mI,A.mH,A.nr,A.nq])
p(A.zG,[A.kp,A.mK])
p(A.zF,[A.ko,A.mJ])
q(A.jc,A.lJ)
q(A.ii,A.fe)
q(A.yp,A.yq)
p(A.bJ,[A.ee,A.i9])
q(A.jg,A.hs)
q(A.iG,A.dd)
p(A.va,[A.n4,A.fy,A.eu,A.bq,A.c1,A.aH,A.bK,A.cn,A.bD])
q(A.hQ,A.hP)
q(A.dW,A.dv)
q(A.iF,A.eU)
p(A.lG,[A.iH,A.fC])
q(A.iU,A.fC)
q(A.eX,A.X)
q(A.hI,A.j9)
q(A.jd,A.hI)
q(A.f_,A.jd)
p(A.bB,[A.jm,A.i3,A.jo,A.jI,A.jq])
q(A.jn,A.jm)
q(A.i1,A.jn)
q(A.jp,A.jo)
q(A.bN,A.jp)
q(A.jJ,A.jI)
q(A.iI,A.jJ)
p(A.ab,[A.ei,A.hb,A.dg,A.ek,A.dm,A.hd,A.cD])
q(A.iE,A.ei)
p(A.P,[A.ff,A.eV,A.fl])
q(A.e7,A.ff)
p(A.e7,[A.jH,A.j_])
q(A.je,A.jS)
p(A.hm,[A.v9,A.zc])
q(A.iW,A.jP)
q(A.jO,A.iW)
q(A.ea,A.fl)
p(A.ea,[A.i2,A.jw,A.he])
q(A.i0,A.i2)
q(A.im,A.e4)
q(A.bv,A.im)
p(A.eV,[A.iR,A.iS])
q(A.e0,A.ng)
p(A.e0,[A.iC,A.j5,A.j7])
q(A.i6,A.iO)
p(A.eh,[A.ev,A.iP])
q(A.eg,A.iQ)
q(A.cB,A.iP)
q(A.iV,A.eg)
q(A.jr,A.fS)
p(A.dU,[A.i8,A.hT,A.fH])
p(A.ag,[A.O,A.m,A.e6,A.f7,A.dX,A.h,A.dt,A.av,A.bE,A.bi,A.de,A.fz])
p(A.cD,[A.cZ,A.bC,A.e_,A.e5])
p(A.bb,[A.hj,A.ju,A.jA,A.jE])
s(A.em,A.c5)
s(A.hv,A.I)
s(A.h6,A.I)
s(A.h7,A.aq)
s(A.h8,A.I)
s(A.h9,A.aq)
s(A.d_,A.fL)
s(A.hr,A.jQ)
s(A.jd,A.hW)
s(A.jm,A.cs)
s(A.jn,A.co)
s(A.jo,A.cs)
s(A.jp,A.co)
s(A.jI,A.cs)
s(A.jJ,A.co)
s(A.jS,A.ok)
s(A.jP,A.iX)
s(A.j9,A.iK)
r(A.ea,A.bu)
r(A.e7,A.bu)})()
var v={G:typeof self!="undefined"?self:globalThis,typeUniverse:{eC:new Map(),tR:{},eT:{},tPV:{},sEA:[]},mangledGlobalNames:{d:"int",K:"double",a8:"num",a:"String",v:"bool",an:"Null",E:"List",D:"Object",B:"Map",a0:"JSObject"},mangledNames:{},types:["~()","a9<~>()","v(B<a,@>)","~(a)","a(B<a,@>)","~(a0)","a9<B<a,@>?>()","a(E<a>)","v(a)","a(a)","an(a0)","an()","cw?(a,d)","a9<v>()","~(P)","a(D?)","d()","a(c3)","v(a0)","~(v)","E<h>()","h()","v(aK)","~(~())","~(B<a,@>)","v(D?)","~(@)","a9<~>(a)","aZ()","v(+(a,a))","+(a,a,a)(a)","a(d)","a9<~>(B<a,@>)","b6(d,d)","a?(d)","an(@)","@(@)","a8(a8,B<a,@>)","a9<~>(B<a,@>,a)","a?(a)","d(D?)","v(bM)","a(T<a,a>)","an(D)","~(cV)","v(bD)","a?(a?)","v(aO)","v(K)","K(K)","a9<~>(a,E<d>)","d(d,B<a,@>)","0^(0^,0^)<a8>","E<h>(d,d)","v(h)","D?(B<a,@>)","v(D?,D?)","d(@,@)","d(a)","ab()","v(a,@)","cX(d)","@()","~(D?,D?)","~(D,bj)","d(+(d,d,+(a,a,~())),+(d,d,+(a,a,~())))","v(+(a,a,~()))","an(D,bj)","d(+(d,a),+(d,a))","h(a,a,a8,a8)","~(@,@)","d?(a)","~(o<ag>,a)","a9<~>(d)","~(D?)","~(a,h,a)","0&()","+(B<a,@>,+(d,d,d,d))?(d,d)","v(+(B<a,@>,+(d,d,d,d)))","K?(d)","du?(d,d)","an(~())","a9<~>(a,a,a)","0&(a,d?)","~(D[bj?])","D?(a?)","~(E<d>)","B<a,@>(a,a,B<a,@>[B<a,@>?])","v(+(a,a,a,B<a,@>))","v(bK)","D?(D?)","K(D?)","~(B<a,@>?)","E<B<a,@>>(D?)","E<a>(D?)","v(a,a)","~(d,@)","an(a,a[D?])","B<a,@>?(a)","an(@,bj)","D?(B<a,@>,a)","B<a,@>([B<a,@>])","~(a?[B<a,@>?])","o<h>(o<ag>)","E<h>(B<a,@>)","~(mU<E<d>>)","E<ag>()","ag(a,a,~(a){tip:a?})","@(B<a,@>)","E<h>(B<a,@>,d)","B<a,@>(D)","B<a,@>(B<a,@>)","bM()","e9()","~(fF)","a()","~(D)","b6()","a8(a8,a8)","~(a,d)","h(a,a[a])","h?(a)","ag(ag)","~(+file,how,key,values(a,a,E<a>,v))","~(a,E<d>)","ab(ag)","d(B<a,@>,v(B<a,@>))","E<B<a,@>>(B<a,@>)","d(T<a,d>,T<a,d>)","a(T<a,d>)","d(a,a)","a9<~>(~)","cB()","E<by>(T<D,E<aK>>)","a(a(a))","a(+(K,K))","a(B<a,a>)","d(aK,aK)","cw?(d,E<+(a,a)>)","~(a,a)","a(a?,a)","a(aX)","D(aK)","d(d,d)","~(K)","D(by)","@(a)","~(a?)","@(@,a)","a9<~>(D?)","a9<~>(+(a,a?)?)","d(by)","an(~)","ab(h)","~(a8,a8,E<h>)","a?()","v(dp)","an(a0?)","a(a?)","K(d)","K(K,K)","~(a0,d)","ab(d,d)","v(eb[d])","a?(du)","~(aO)","cR(d,P?)","~(a,~(a0))","P?(P?)","T<a,a>(a,a)","d(P,P)","~(a,v?{add:v})","a9<~>({at:d?})"],interceptorsByTag:null,leafTags:null,arrayRti:Symbol("$ti"),rttc:{"2;":(a,b)=>c=>c instanceof A.C&&a.b(c.a)&&b.b(c.b),"3;":(a,b,c)=>d=>d instanceof A.ay&&a.b(d.a)&&b.b(d.b)&&c.b(d.c),"3;cursor,n,text":(a,b,c)=>d=>d instanceof A.eA&&a.b(d.a)&&b.b(d.b)&&c.b(d.c),"3;text,values,why":(a,b,c)=>d=>d instanceof A.eB&&a.b(d.a)&&b.b(d.b)&&c.b(d.c),"4;":a=>b=>b instanceof A.cb&&A.k_(a,b.a),"4;cursor,item,name,text":a=>b=>b instanceof A.eC&&A.k_(a,b.a),"4;file,how,key,values":a=>b=>b instanceof A.cc&&A.k_(a,b.a),"4;header,name,range,sheet":a=>b=>b instanceof A.d3&&A.k_(a,b.a),"4;item,name,text,why":a=>b=>b instanceof A.hc&&A.k_(a,b.a)}}
A.Ih(v.typeUniverse,JSON.parse('{"cr":"cU","iB":"cU","dz":"cU","KN":"cW","id":{"v":[],"ah":[]},"fa":{"an":[],"ah":[]},"fb":{"a0":[]},"cU":{"a0":[]},"N":{"E":["1"],"M":["1"],"a0":[],"o":["1"],"aS":["1"]},"ic":{"fx":[]},"mF":{"N":["1"],"E":["1"],"M":["1"],"a0":[],"o":["1"],"aS":["1"]},"bp":{"a2":["1"]},"e1":{"K":[],"a8":[],"at":["a8"]},"f9":{"K":[],"d":[],"a8":[],"at":["a8"],"ah":[]},"ie":{"K":[],"a8":[],"at":["a8"],"ah":[]},"cq":{"a":[],"at":["a"],"eb":[],"aS":["@"],"ah":[]},"d0":{"o":["2"]},"eY":{"a2":["2"]},"da":{"d0":["1","2"],"o":["2"],"o.E":"2"},"fQ":{"da":["1","2"],"d0":["1","2"],"M":["2"],"o":["2"],"o.E":"2"},"fN":{"I":["2"],"E":["2"],"d0":["1","2"],"M":["2"],"o":["2"]},"cj":{"fN":["1","2"],"I":["2"],"E":["2"],"d0":["1","2"],"M":["2"],"o":["2"],"I.E":"2","o.E":"2"},"db":{"Y":["3","4"],"B":["3","4"],"Y.K":"3","Y.V":"4"},"cT":{"am":[]},"bL":{"I":["d"],"c5":["d"],"E":["d"],"M":["d"],"o":["d"],"I.E":"d","c5.E":"d"},"M":{"o":["1"]},"Q":{"M":["1"],"o":["1"]},"dw":{"Q":["1"],"M":["1"],"o":["1"],"o.E":"1","Q.E":"1"},"R":{"a2":["1"]},"bQ":{"o":["2"],"o.E":"2"},"di":{"bQ":["1","2"],"M":["2"],"o":["2"],"o.E":"2"},"fk":{"a2":["2"]},"Z":{"Q":["2"],"M":["2"],"o":["2"],"o.E":"2","Q.E":"2"},"r":{"o":["1"],"o.E":"1"},"cH":{"a2":["1"]},"dk":{"o":["2"],"o.E":"2"},"f6":{"a2":["2"]},"dx":{"o":["1"],"o.E":"1"},"f3":{"dx":["1"],"M":["1"],"o":["1"],"o.E":"1"},"dy":{"a2":["1"]},"cA":{"o":["1"],"o.E":"1"},"dZ":{"cA":["1"],"M":["1"],"o":["1"],"o.E":"1"},"fA":{"a2":["1"]},"dj":{"M":["1"],"o":["1"],"o.E":"1"},"f4":{"a2":["1"]},"fI":{"o":["1"],"o.E":"1"},"fJ":{"a2":["1"]},"dq":{"o":["1"],"o.E":"1"},"fq":{"a2":["1"]},"bO":{"o":["+(d,1)"],"o.E":"+(d,1)"},"dh":{"bO":["1"],"M":["+(d,1)"],"o":["+(d,1)"],"o.E":"+(d,1)"},"a4":{"a2":["+(d,1)"]},"em":{"I":["1"],"c5":["1"],"E":["1"],"M":["1"],"o":["1"]},"cy":{"Q":["1"],"M":["1"],"o":["1"],"o.E":"1","Q.E":"1"},"C":{"ez":[],"aQ":[]},"ay":{"d2":[],"aQ":[]},"eA":{"d2":[],"aQ":[]},"eB":{"d2":[],"aQ":[]},"cb":{"ca":[],"aQ":[]},"eC":{"ca":[],"aQ":[]},"cc":{"ca":[],"aQ":[]},"d3":{"ca":[],"aQ":[]},"hc":{"ca":[],"aQ":[]},"dY":{"B":["1","2"]},"a7":{"dY":["1","2"],"B":["1","2"]},"h0":{"o":["1"],"o.E":"1"},"dI":{"a2":["1"]},"cm":{"dY":["1","2"],"B":["1","2"]},"f1":{"cz":["1"],"ef":["1"],"M":["1"],"o":["1"]},"f2":{"f1":["1"],"cz":["1"],"ef":["1"],"M":["1"],"o":["1"]},"ia":{"b7":[],"cl":[]},"cp":{"b7":[],"cl":[]},"fr":{"cF":[],"am":[]},"ig":{"am":[]},"j1":{"am":[]},"ix":{"aN":[]},"hg":{"bj":[]},"b7":{"cl":[]},"hU":{"b7":[],"cl":[]},"hV":{"b7":[],"cl":[]},"iZ":{"b7":[],"cl":[]},"iT":{"b7":[],"cl":[]},"dV":{"b7":[],"cl":[]},"iJ":{"am":[]},"bh":{"Y":["1","2"],"il":["1","2"],"B":["1","2"],"Y.K":"1","Y.V":"2"},"b9":{"M":["1"],"o":["1"],"o.E":"1"},"fh":{"a2":["1"]},"dn":{"M":["1"],"o":["1"],"o.E":"1"},"bP":{"a2":["1"]},"aF":{"M":["T<1,2>"],"o":["T<1,2>"],"o.E":"T<1,2>"},"fg":{"a2":["T<1,2>"]},"fd":{"bh":["1","2"],"Y":["1","2"],"il":["1","2"],"B":["1","2"],"Y.K":"1","Y.V":"2"},"fc":{"bh":["1","2"],"Y":["1","2"],"il":["1","2"],"B":["1","2"],"Y.K":"1","Y.V":"2"},"ez":{"aQ":[]},"d2":{"aQ":[]},"ca":{"aQ":[]},"c0":{"GB":[],"eb":[]},"ey":{"fu":[],"c3":[]},"j8":{"o":["fu"],"o.E":"fu"},"en":{"a2":["fu"]},"ej":{"c3":[]},"jL":{"o":["c3"],"o.E":"c3"},"jM":{"a2":["c3"]},"cV":{"cW":[],"a0":[],"eW":[],"ah":[]},"ct":{"bs":[],"el":[],"I":["d"],"aT":["d"],"E":["d"],"br":["d"],"M":["d"],"a0":[],"ax":[],"aS":["d"],"o":["d"],"aq":["d"],"ah":[],"I.E":"d","aq.E":"d"},"cW":{"a0":[],"eW":[],"ah":[]},"fn":{"a0":[],"ax":[]},"jR":{"eW":[]},"io":{"lK":[],"a0":[],"ax":[],"ah":[]},"aT":{"br":["1"],"a0":[],"ax":[],"aS":["1"]},"fm":{"I":["K"],"aT":["K"],"E":["K"],"br":["K"],"M":["K"],"a0":[],"ax":[],"aS":["K"],"o":["K"],"aq":["K"]},"bs":{"I":["d"],"aT":["d"],"E":["d"],"br":["d"],"M":["d"],"a0":[],"ax":[],"aS":["d"],"o":["d"],"aq":["d"]},"ip":{"m7":[],"I":["K"],"aT":["K"],"E":["K"],"br":["K"],"M":["K"],"a0":[],"ax":[],"aS":["K"],"o":["K"],"aq":["K"],"ah":[],"I.E":"K","aq.E":"K"},"iq":{"m8":[],"I":["K"],"aT":["K"],"E":["K"],"br":["K"],"M":["K"],"a0":[],"ax":[],"aS":["K"],"o":["K"],"aq":["K"],"ah":[],"I.E":"K","aq.E":"K"},"ir":{"bs":[],"mA":[],"I":["d"],"aT":["d"],"E":["d"],"br":["d"],"M":["d"],"a0":[],"ax":[],"aS":["d"],"o":["d"],"aq":["d"],"ah":[],"I.E":"d","aq.E":"d"},"is":{"bs":[],"mB":[],"I":["d"],"aT":["d"],"E":["d"],"br":["d"],"M":["d"],"a0":[],"ax":[],"aS":["d"],"o":["d"],"aq":["d"],"ah":[],"I.E":"d","aq.E":"d"},"it":{"bs":[],"mC":[],"I":["d"],"aT":["d"],"E":["d"],"br":["d"],"M":["d"],"a0":[],"ax":[],"aS":["d"],"o":["d"],"aq":["d"],"ah":[],"I.E":"d","aq.E":"d"},"iu":{"bs":[],"nk":[],"I":["d"],"aT":["d"],"E":["d"],"br":["d"],"M":["d"],"a0":[],"ax":[],"aS":["d"],"o":["d"],"aq":["d"],"ah":[],"I.E":"d","aq.E":"d"},"fo":{"bs":[],"nl":[],"I":["d"],"aT":["d"],"E":["d"],"br":["d"],"M":["d"],"a0":[],"ax":[],"aS":["d"],"o":["d"],"aq":["d"],"ah":[],"I.E":"d","aq.E":"d"},"fp":{"bs":[],"nm":[],"I":["d"],"aT":["d"],"E":["d"],"br":["d"],"M":["d"],"a0":[],"ax":[],"aS":["d"],"o":["d"],"aq":["d"],"ah":[],"I.E":"d","aq.E":"d"},"hl":{"GN":[]},"js":{"am":[]},"eE":{"cF":[],"am":[]},"hk":{"fF":[]},"fK":{"f0":["1"]},"dL":{"a2":["1"]},"cd":{"o":["1"],"o.E":"1"},"b4":{"am":[]},"eo":{"f0":["1"]},"aG":{"eo":["1"],"f0":["1"]},"V":{"a9":["1"]},"dv":{"aP":["1"]},"eD":{"Ch":["1"],"d1":["1"]},"d_":{"fL":["1"],"eD":["1"],"Ch":["1"],"d1":["1"]},"ep":{"hi":["1"],"aP":["1"],"aP.T":"1"},"eq":{"fM":["1"],"cY":["1"],"d1":["1"]},"fM":{"cY":["1"],"d1":["1"]},"hi":{"aP":["1"]},"dD":{"cK":["1"]},"jl":{"cK":["@"]},"jk":{"cK":["@"]},"et":{"cY":["1"]},"fR":{"aP":["1"],"aP.T":"1"},"h4":{"aP":["1"],"aP.T":"1"},"h5":{"d_":["1"],"fL":["1"],"eD":["1"],"mU":["1"],"Ch":["1"],"d1":["1"]},"fW":{"Y":["1","2"],"B":["1","2"]},"fZ":{"fW":["1","2"],"Y":["1","2"],"B":["1","2"],"Y.K":"1","Y.V":"2"},"fX":{"M":["1"],"o":["1"],"o.E":"1"},"fY":{"a2":["1"]},"h1":{"bh":["1","2"],"Y":["1","2"],"il":["1","2"],"B":["1","2"],"Y.K":"1","Y.V":"2"},"dH":{"cz":["1"],"ef":["1"],"M":["1"],"o":["1"]},"cL":{"a2":["1"]},"bX":{"cz":["1"],"Dm":["1"],"ef":["1"],"M":["1"],"o":["1"]},"dJ":{"a2":["1"]},"I":{"E":["1"],"M":["1"],"o":["1"]},"Y":{"B":["1","2"]},"fi":{"B":["1","2"]},"dA":{"hr":["1","2"],"fi":["1","2"],"jQ":["1","2"],"B":["1","2"]},"cz":{"ef":["1"],"M":["1"],"o":["1"]},"hf":{"cz":["1"],"ef":["1"],"M":["1"],"o":["1"]},"cS":{"ck":["a","E<d>"]},"jC":{"Y":["a","@"],"B":["a","@"],"Y.K":"a","Y.V":"@"},"jD":{"Q":["a"],"M":["a"],"o":["a"],"o.E":"a","Q.E":"a"},"hK":{"cS":[],"ck":["a","E<d>"]},"hO":{"ck":["E<d>","a"]},"fe":{"am":[]},"ii":{"am":[]},"ih":{"ck":["D?","a"]},"ik":{"cS":[],"ck":["a","E<d>"]},"j6":{"cS":[],"ck":["a","E<d>"]},"aX":{"at":["aX"]},"K":{"a8":[],"at":["a8"]},"c_":{"at":["c_"]},"d":{"a8":[],"at":["a8"]},"E":{"M":["1"],"o":["1"]},"a8":{"at":["a8"]},"fu":{"c3":[]},"a":{"at":["a"],"eb":[]},"hL":{"am":[]},"cF":{"am":[]},"bJ":{"am":[]},"ee":{"am":[]},"i9":{"am":[]},"fG":{"am":[]},"j0":{"am":[]},"cC":{"am":[]},"hX":{"am":[]},"iy":{"am":[]},"fB":{"am":[]},"jt":{"aN":[]},"bg":{"aN":[]},"jN":{"bj":[]},"aw":{"GI":[]},"hs":{"j2":[]},"bG":{"j2":[]},"jg":{"j2":[]},"iw":{"aN":[]},"X":{"B":["2","3"]},"iG":{"aN":[]},"hP":{"D7":[]},"hQ":{"D7":[]},"dW":{"dv":["E<d>"],"aP":["E<d>"],"aP.T":"E<d>","dv.T":"E<d>"},"dd":{"aN":[]},"iF":{"eU":[]},"iU":{"fC":[]},"eX":{"X":["a","a","1"],"B":["a","1"],"X.K":"a","X.V":"1","X.C":"a"},"f_":{"hI":[]},"bB":{"fv":[]},"i1":{"cs":[],"co":[],"bB":[],"Dz":[],"fv":[]},"i3":{"bB":[],"DB":[],"fv":[]},"bN":{"cs":[],"co":[],"bB":[],"DA":[],"fv":[]},"iI":{"cs":[],"co":[],"bB":[],"fv":[]},"iE":{"ei":[],"ab":[]},"hb":{"ab":[]},"jH":{"bu":[],"P":[],"b5":[]},"jq":{"bB":[],"fv":[]},"jO":{"iW":[]},"P":{"b5":[]},"KM":{"P":[],"b5":[]},"KO":{"P":[],"b5":[]},"cD":{"ab":[]},"eV":{"P":[],"b5":[]},"dg":{"ab":[]},"i0":{"bu":[],"P":[],"b5":[]},"i2":{"bu":[],"P":[],"b5":[]},"ek":{"ab":[]},"j_":{"bu":[],"P":[],"b5":[]},"dm":{"ab":[]},"jw":{"bu":[],"P":[],"b5":[]},"hd":{"ab":[]},"he":{"bu":[],"P":[],"b5":[]},"im":{"e4":[]},"bv":{"e4":[]},"ff":{"P":[],"b5":[]},"fl":{"P":[],"b5":[]},"ea":{"bu":[],"P":[],"b5":[]},"e7":{"bu":[],"P":[],"b5":[]},"iR":{"P":[],"b5":[]},"ei":{"ab":[]},"iS":{"P":[],"b5":[]},"iA":{"aN":[]},"iC":{"e0":[]},"j5":{"e0":[]},"j7":{"e0":[]},"i6":{"bS":[],"at":["bS"]},"ev":{"cB":[],"c4":[],"at":["c4"]},"bS":{"at":["bS"]},"iO":{"bS":[],"at":["bS"]},"c4":{"at":["c4"]},"iP":{"c4":[],"at":["c4"]},"iQ":{"aN":[]},"eg":{"bg":[],"aN":[]},"eh":{"c4":[],"at":["c4"]},"cB":{"c4":[],"at":["c4"]},"iV":{"bg":[],"aN":[]},"fS":{"aP":["1"]},"jr":{"fS":["1"],"aP":["1"],"aP.T":"1"},"fT":{"cY":["1"]},"dl":{"aN":[]},"i8":{"dU":[]},"hT":{"dU":[]},"h":{"ag":[]},"O":{"ag":[]},"m":{"ag":[]},"e6":{"ag":[]},"f7":{"ag":[]},"dX":{"ag":[]},"dt":{"ag":[]},"av":{"ag":[]},"bE":{"ag":[]},"bi":{"ag":[]},"de":{"ag":[]},"fz":{"ag":[]},"dr":{"BW":[]},"hG":{"BW":[]},"cZ":{"cD":[],"ab":[]},"bC":{"cD":[],"ab":[]},"e_":{"cD":[],"ab":[]},"e5":{"cD":[],"ab":[]},"hj":{"bb":["cZ"],"bb.T":"cZ"},"ju":{"bb":["bC"],"bb.T":"bC"},"jA":{"bb":["e_"],"bb.T":"e_"},"jE":{"bb":["e5"],"bb.T":"e5"},"fH":{"dU":[]},"lK":{"ax":[]},"mC":{"E":["d"],"M":["d"],"ax":[],"o":["d"]},"el":{"E":["d"],"M":["d"],"ax":[],"o":["d"]},"nm":{"E":["d"],"M":["d"],"ax":[],"o":["d"]},"mA":{"E":["d"],"M":["d"],"ax":[],"o":["d"]},"nk":{"E":["d"],"M":["d"],"ax":[],"o":["d"]},"mB":{"E":["d"],"M":["d"],"ax":[],"o":["d"]},"nl":{"E":["d"],"M":["d"],"ax":[],"o":["d"]},"m7":{"E":["K"],"M":["K"],"ax":[],"o":["K"]},"m8":{"E":["K"],"M":["K"],"ax":[],"o":["K"]}}'))
A.Ig(v.typeUniverse,JSON.parse('{"em":1,"hv":2,"aT":1,"cK":1,"hf":1,"hY":2,"iX":1}'))
var u={v:"\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\u03f6\x00\u0404\u03f4 \u03f4\u03f6\u01f6\u01f6\u03f6\u03fc\u01f4\u03ff\u03ff\u0584\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u05d4\u01f4\x00\u01f4\x00\u0504\u05c4\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u0400\x00\u0400\u0200\u03f7\u0200\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u0200\u0200\u0200\u03f7\x00",s:" must not be greater than the number of characters in the file, ",l:"Cannot extract a file path from a URI with a fragment component",y:"Cannot extract a file path from a URI with a query component",j:"Cannot extract a non-Windows file path from a file URI with an authority",c:"Error handler must accept one Object or one Object and a StackTrace as arguments, and return a value of the returned future's type",x:"Text nodes cannot have children removed from them.",m:"Was die Formel erg\xe4be: Die Spalte zeigt es schon, \xfcbernommen ist es noch nicht. Ein Klick auf einen Spaltenkopf schreibt die Spalte in die Formel."}
var t=(function rtii(){var s=A.ar
return{bm:s("@<~>"),q:s("h"),A:s("b4"),lo:s("eW"),fW:s("lK"),kj:s("eX<a>"),c0:s("bK"),e:s("bL"),r:s("bM"),ja:s("at<@>"),d6:s("f0<B<a,@>>"),kn:s("f0<D?>"),aI:s("ab"),w:s("a7<a,a>"),cs:s("aX"),x:s("dg"),jS:s("c_"),V:s("M<@>"),R:s("P"),fz:s("am"),lL:s("i5"),mA:s("aN"),d9:s("bC"),pk:s("m7"),kI:s("m8"),lW:s("bg"),gF:s("dm"),c:s("cl"),dl:s("a9<~>()"),fh:s("co"),id:s("cp<K>"),m6:s("mA"),jK:s("mB"),jx:s("mC"),d7:s("o<ag>"),bq:s("o<a>"),e7:s("o<@>"),fm:s("o<d>"),h:s("N<h>"),bZ:s("N<b6>"),iT:s("N<bM>"),i:s("N<ab>"),il:s("N<P>"),W:s("N<a0>"),G:s("N<aZ>"),E:s("N<E<a>>"),ic:s("N<B<a,D>>"),gm:s("N<B<a,a>>"),t:s("N<B<a,@>>"),ke:s("N<B<a,D?>>"),kU:s("N<dp>"),aA:s("N<ct>"),J:s("N<D>"),T:s("N<ag>"),bh:s("N<+(B<a,@>,+(d,d,d,d))>"),L:s("N<+(a,a)>"),fU:s("N<+(K,K)>"),n8:s("N<+(d,+(a,a,~()))>"),fR:s("N<+(d,a)>"),cY:s("N<+(a,a,a)>"),b2:s("N<+(a,a,~())>"),mD:s("N<+(a,K,a)>"),jb:s("N<+(d,d,+(a,a,~()))>"),fB:s("N<+(a,a,a,B<a,@>)>"),bW:s("N<ai>"),kN:s("N<aO>"),s:s("N<a>"),n7:s("N<fF>"),g7:s("N<aK>"),dg:s("N<by>"),gk:s("N<K>"),dG:s("N<@>"),_:s("N<d>"),kC:s("N<a0?>"),dM:s("N<D?>"),o:s("N<a?>"),g2:s("N<a8>"),f7:s("N<~()>"),iy:s("aS<@>"),B:s("fa"),m:s("a0"),U:s("cr"),dX:s("br<@>"),er:s("e4"),nB:s("bD"),de:s("E<h>"),kT:s("E<ab>"),jB:s("E<P>"),bO:s("E<E<a>>"),p:s("E<B<a,@>>"),ez:s("E<D>"),lX:s("E<+(a,a)>"),bG:s("E<+(a,a,~())>"),a:s("E<a>"),j:s("E<@>"),I:s("E<d>"),kS:s("E<D?>"),eU:s("E<aK?>"),gc:s("T<a,a>"),jA:s("T<a,d>"),lO:s("T<D,E<aK>>"),je:s("B<a,a>"),P:s("B<a,@>"),f:s("B<@,@>"),lb:s("B<a,D?>"),d2:s("B<D?,D?>"),gQ:s("Z<a,a>"),iZ:s("Z<a,@>"),aN:s("Z<K,K>"),br:s("e9"),jT:s("dp"),mV:s("cs"),o1:s("mU<E<d>>"),eb:s("cV"),aj:s("bs"),hD:s("ct"),lJ:s("dq<a0>"),ia:s("dq<a>"),b:s("an"),K:s("D"),j9:s("ag"),m4:s("eb"),lZ:s("KP"),aK:s("+()"),gv:s("+(E<B<a,@>>,E<d>)"),jh:s("+(B<a,@>,+(d,d,d,d))"),O:s("+(a,a)"),aL:s("+(K,K)"),hP:s("+(d,+(a,a,~()))"),bP:s("+(d,a)"),gn:s("+(d,d)"),fe:s("+(D?,D?)"),c4:s("+(a,a,~())"),bS:s("+(d,d,+(a,a,~()))"),e0:s("+(D?,D?,D?)"),gE:s("+(a8,a8,E<h>)"),aY:s("+(a,a,a,B<a,@>)"),eu:s("+file,how,key,values(a,a,E<a>,v)"),kp:s("+(D?,D?,D?,D?)"),lu:s("fu"),bY:s("Dz"),mj:s("DA"),fX:s("bu"),e8:s("DB"),cD:s("iH"),ge:s("aO"),hq:s("bS"),hs:s("c4"),ol:s("cB"),l:s("bj"),mi:s("cD"),ft:s("ei"),hL:s("fC"),N:s("a"),po:s("a(c3)"),gL:s("a(a)"),oI:s("ek"),hU:s("fF"),aJ:s("ah"),do:s("cF"),jv:s("ax"),hM:s("nk"),mC:s("nl"),nn:s("nm"),ev:s("el"),cx:s("dz"),ph:s("dA<a,a>"),jJ:s("j2"),mf:s("bv<a0>"),o0:s("bv<ds>"),mN:s("bv<a>"),gI:s("bv<d>"),mX:s("r<h>"),o8:s("r<bK>"),fM:s("r<bD>"),g3:s("r<+(a,a)>"),gV:s("r<+(a,a,a,B<a,@>)>"),D:s("r<a>"),lS:s("fI<a>"),du:s("aG<B<a,@>>"),iq:s("aG<el>"),mE:s("aG<D?>"),ep:s("aG<+(a,E<d>)?>"),jk:s("aG<a?>"),ou:s("aG<~>"),oU:s("d_<E<d>>"),gX:s("jr<a0>"),dL:s("V<B<a,@>>"),jz:s("V<el>"),j_:s("V<@>"),hy:s("V<d>"),ny:s("V<D?>"),ln:s("V<+(a,E<d>)?>"),aq:s("V<a?>"),cU:s("V<~>"),C:s("aK"),mp:s("fZ<D?,D?>"),nR:s("by"),e6:s("h4<E<d>>"),pj:s("hb"),cf:s("hd"),d1:s("hh<D?>"),h9:s("cd<h>"),kP:s("cd<a0>"),y:s("v"),cj:s("v(h)"),l4:s("v(bK)"),bD:s("v(a0)"),ms:s("v(bD)"),kd:s("v(B<a,@>)"),iW:s("v(D)"),kz:s("v(+(a,a))"),k7:s("v(+(a,a,a,B<a,@>))"),k:s("v(a)"),aP:s("v(aK)"),d:s("K"),f3:s("K(K)"),z:s("@"),mY:s("@()"),mq:s("@(D)"),ng:s("@(D,bj)"),ha:s("@(a)"),S:s("d"),n2:s("bB?"),c_:s("P?"),gK:s("a9<an>?"),mU:s("a0?"),g:s("E<@>?"),lG:s("B<a,a>?"),Q:s("B<a,@>?"),Y:s("B<@,@>?"),bN:s("B<a,B<a,@>>?"),oq:s("B<a,~(a0)>?"),eo:s("ct?"),X:s("D?"),a9:s("+(a,a?)?"),cR:s("+(a,B<a,@>,aX)?"),ak:s("+text,values,why(a,B<d,@>?,a?)?"),bz:s("+file,how,key,values(a,a,E<a>,v)?"),an:s("ef<P>?"),fw:s("bj?"),u:s("a?"),bo:s("a(B<a,@>)?"),jt:s("a(c3)?"),nh:s("el?"),lT:s("cK<@>?"),F:s("bW<@,@>?"),dd:s("aK?"),nF:s("jF?"),o9:s("v?"),jX:s("K?"),aV:s("d?"),ae:s("a8?"),Z:s("~()?"),aT:s("~(B<a,@>)?"),ov:s("~(a)?"),n:s("a8"),H:s("~"),M:s("~()"),p9:s("~(P)"),v:s("~(a0)"),nw:s("~(E<d>)"),i6:s("~(D)"),b9:s("~(D,bj)"),eF:s("~(a)"),lc:s("~(a,@)"),my:s("~(fF)"),lD:s("~(d,@)")}})();(function constants(){var s=hunkHelpers.makeConstList
B.ba=J.ib.prototype
B.b=J.N.prototype
B.e=J.f9.prototype
B.f=J.e1.prototype
B.a=J.cq.prototype
B.bb=J.cr.prototype
B.bc=J.fb.prototype
B.ae=A.fo.prototype
B.O=A.ct.prototype
B.aI=J.iB.prototype
B.ag=J.dz.prototype
B.d=s([],t.h)
B.c=new A.aH(0,"plain")
B.y=new A.h(null,null,null,B.d,null,"",null,null,!1,!1,null,null,B.c)
B.aT=new A.ko(!1,127)
B.aU=new A.kp(127)
B.b5=new A.fR(A.ar("fR<E<d>>"))
B.aV=new A.dW(B.b5)
B.ai=new A.cp(A.EW(),t.id)
B.aW=new A.cp(A.EW(),A.ar("cp<d>"))
B.ah=new A.cp(A.Kn(),t.id)
B.eH=new A.lD()
B.aX=new A.hO()
B.aj=new A.f4(A.ar("f4<0&>"))
B.K=new A.f7()
B.ak=function getTagFallback(o) {
  var s = Object.prototype.toString.call(o);
  return s.substring(8, s.length - 1);
}
B.aY=function() {
  var toStringFunction = Object.prototype.toString;
  function getTag(o) {
    var s = toStringFunction.call(o);
    return s.substring(8, s.length - 1);
  }
  function getUnknownTag(object, tag) {
    if (/^HTML[A-Z].*Element$/.test(tag)) {
      var name = toStringFunction.call(object);
      if (name == "[object Object]") return null;
      return "HTMLElement";
    }
  }
  function getUnknownTagGenericBrowser(object, tag) {
    if (object instanceof HTMLElement) return "HTMLElement";
    return getUnknownTag(object, tag);
  }
  function prototypeForTag(tag) {
    if (typeof window == "undefined") return null;
    if (typeof window[tag] == "undefined") return null;
    var constructor = window[tag];
    if (typeof constructor != "function") return null;
    return constructor.prototype;
  }
  function discriminator(tag) { return null; }
  var isBrowser = typeof HTMLElement == "function";
  return {
    getTag: getTag,
    getUnknownTag: isBrowser ? getUnknownTagGenericBrowser : getUnknownTag,
    prototypeForTag: prototypeForTag,
    discriminator: discriminator };
}
B.b2=function(getTagFallback) {
  return function(hooks) {
    if (typeof navigator != "object") return hooks;
    var userAgent = navigator.userAgent;
    if (typeof userAgent != "string") return hooks;
    if (userAgent.indexOf("DumpRenderTree") >= 0) return hooks;
    if (userAgent.indexOf("Chrome") >= 0) {
      function confirm(p) {
        return typeof window == "object" && window[p] && window[p].name == p;
      }
      if (confirm("Window") && confirm("HTMLElement")) return hooks;
    }
    hooks.getTag = getTagFallback;
  };
}
B.aZ=function(hooks) {
  if (typeof dartExperimentalFixupGetTag != "function") return hooks;
  hooks.getTag = dartExperimentalFixupGetTag(hooks.getTag);
}
B.b1=function(hooks) {
  if (typeof navigator != "object") return hooks;
  var userAgent = navigator.userAgent;
  if (typeof userAgent != "string") return hooks;
  if (userAgent.indexOf("Firefox") == -1) return hooks;
  var getTag = hooks.getTag;
  var quickMap = {
    "BeforeUnloadEvent": "Event",
    "DataTransfer": "Clipboard",
    "GeoGeolocation": "Geolocation",
    "Location": "!Location",
    "WorkerMessageEvent": "MessageEvent",
    "XMLDocument": "!Document"};
  function getTagFirefox(o) {
    var tag = getTag(o);
    return quickMap[tag] || tag;
  }
  hooks.getTag = getTagFirefox;
}
B.b0=function(hooks) {
  if (typeof navigator != "object") return hooks;
  var userAgent = navigator.userAgent;
  if (typeof userAgent != "string") return hooks;
  if (userAgent.indexOf("Trident/") == -1) return hooks;
  var getTag = hooks.getTag;
  var quickMap = {
    "BeforeUnloadEvent": "Event",
    "DataTransfer": "Clipboard",
    "HTMLDDElement": "HTMLElement",
    "HTMLDTElement": "HTMLElement",
    "HTMLPhraseElement": "HTMLElement",
    "Position": "Geoposition"
  };
  function getTagIE(o) {
    var tag = getTag(o);
    var newTag = quickMap[tag];
    if (newTag) return newTag;
    if (tag == "Object") {
      if (window.DataView && (o instanceof window.DataView)) return "DataView";
    }
    return tag;
  }
  function prototypeForTagIE(tag) {
    var constructor = window[tag];
    if (constructor == null) return null;
    return constructor.prototype;
  }
  hooks.getTag = getTagIE;
  hooks.prototypeForTag = prototypeForTagIE;
}
B.b_=function(hooks) {
  var getTag = hooks.getTag;
  var prototypeForTag = hooks.prototypeForTag;
  function getTagFixed(o) {
    var tag = getTag(o);
    if (tag == "Document") {
      if (!!o.xmlVersion) return "!Document";
      return "!HTMLDocument";
    }
    return tag;
  }
  function prototypeForTagFixed(tag) {
    if (tag == "Document") return null;
    return prototypeForTag(tag);
  }
  hooks.getTag = getTagFixed;
  hooks.prototypeForTag = prototypeForTagFixed;
}
B.al=function(hooks) { return hooks; }

B.p=new A.ih()
B.v=new A.ik()
B.b3=new A.iy()
B.n=new A.n8()
B.t=new A.j6()
B.b4=new A.nr()
B.q=new A.nX()
B.eM=new A.v9("em",2)
B.eI=new A.o1()
B.a5=new A.jk()
B.Q=new A.jN()
B.eL=new A.je("yellow")
B.eN=new A.zc("rem",1)
B.eK=new A.je("red")
B.b6=new A.jO()
B.z=new A.cn(0,"plain")
B.a6=new A.b6("",!1,B.z,null,null,null,null,null,null)
B.a7=new A.bK(0,"bar")
B.am=new A.bK(1,"line")
B.W=new A.bK(2,"spread")
B.b7=new A.c_(0)
B.b8=new A.c_(25e4)
B.b9=new A.c_(3e6)
B.an=new A.bq(0,"up")
B.ao=new A.bq(1,"down")
B.ap=new A.bq(2,"left")
B.aq=new A.bq(3,"right")
B.ar=new A.bq(4,"pageUp")
B.as=new A.bq(5,"pageDown")
B.at=new A.bq(6,"home")
B.au=new A.bq(7,"end")
B.X=new A.bq(8,"tab")
B.a8=new A.bq(9,"enter")
B.a9=new A.cn(1,"calc")
B.aa=new A.cn(2,"kept")
B.ab=new A.cn(3,"own")
B.av=new A.cn(4,"stale")
B.aw=new A.cn(5,"preview")
B.bd=new A.mH(null)
B.be=new A.mI(null)
B.bf=new A.mJ(!1,255)
B.bg=new A.mK(255)
B.j=new A.c1(0,"bar")
B.Y=new A.c1(1,"formula")
B.w=new A.c1(2,"page")
B.R=new A.c1(3,"lines")
B.x=new A.c1(4,"line")
B.ax=new A.c1(5,"tabs")
B.ac=new A.c1(6,"well")
B.i=new A.bD(0,"data")
B.A=new A.bD(1,"model")
B.E=new A.bD(2,"book")
B.F=new A.bD(3,"program")
B.m=new A.aH(3,"heading")
B.e9=new A.m("Spalte",B.m,null,null)
B.k=new A.aH(6,"hint")
B.dK=new A.m("Eine Spalte anklicken: hier steht, was sie enth\xe4lt. Ein Klick auf einen Wert zeigt nur seine Zeilen.",B.k,null,null)
B.bh=s([B.e9,B.dK],t.T)
B.ay=s([B.i,B.A,B.E,B.F],A.ar("N<bD>"))
B.dW=new A.m("Keine Tabelle dieses Namens.",B.c,null,null)
B.by=s([B.dW],t.T)
B.cn=new A.O(B.w,B.by,null)
B.bi=s([B.cn],t.T)
B.bj=s(["Float64","Int64","Date","Datetime","Time","Duration"],t.s)
B.bl=s(["Boolean","Date","Time"],t.s)
B.bm=s(["Tabelle","Art","Zeilen","Spalten","Woher",""],t.s)
B.az=s(["Date","Datetime"],t.s)
B.cR=new A.C("sum","Summe")
B.cM=new A.C("mean","Mittelwert")
B.cN=new A.C("median","Median")
B.cO=new A.C("min","Minimum")
B.cL=new A.C("max","Maximum")
B.cH=new A.C("n_unique","Anzahl verschiedener")
B.cG=new A.C("first","Erster")
B.cK=new A.C("last","Letzter")
B.Z=s([B.cR,B.cM,B.cN,B.cO,B.cL,B.cH,B.cG,B.cK],t.L)
B.bo=s(["Feld","Wert"],t.s)
B.cz=new A.C("left","Linksb\xfcndig")
B.cE=new A.C("center","Zentriert")
B.cC=new A.C("right","Rechtsb\xfcndig")
B.bp=s([B.cz,B.cE,B.cC],t.L)
B.L=s(["Int64","Float64"],t.s)
B.bq=s(["Spalte","Typ","Formel","Zahlenformat","Regel","Beschreibung",""],t.s)
B.br=s(["List","Array"],t.s)
B.bs=s(["List","Array","Struct"],t.s)
B.aR=new A.m("Zelle",B.m,null,null)
B.dk=new A.m("Eine Zelle anklicken: hier steht ihr Wert mit allen Teilen. Listen und Strukturen lassen sich hier in jeder Tiefe \xe4ndern.",B.k,null,null)
B.bt=s([B.aR,B.dk],t.T)
B.bu=s(["","Wert",""],t.s)
B.cT=new A.C("Dieser Monat","dieser Monat")
B.cI=new A.C("Letzter Monat","letzter Monat")
B.cD=new A.C("Dieses Jahr","dieses Jahr")
B.bw=s([B.cT,B.cI,B.cD],t.L)
B.bx=s(["Time","Duration"],t.s)
B.eE=new A.m("Kein Blatt dieses Namens.",B.c,null,null)
B.bn=s([B.eE],t.T)
B.ck=new A.O(B.w,B.bn,null)
B.bz=s([B.ck],t.T)
B.cx=new A.C("String","Text")
B.cs=new A.C("Float64","Zahl")
B.cB=new A.C("Int64","Zahl (ganz)")
B.cJ=new A.C("Boolean","Wahr/Falsch")
B.cq=new A.C("Date","Datum")
B.cU=new A.C("Datetime","Datum und Zeit")
B.cy=new A.C("Time","Uhrzeit")
B.cr=new A.C("Duration","Dauer")
B.cu=new A.C("Decimal(18, 2)","Dezimalzahl, 2 Stellen")
B.cp=new A.C("Categorical","Kategorie, Werte nach Bedarf")
B.bB=s([B.cx,B.cs,B.cB,B.cJ,B.cq,B.cU,B.cy,B.cr,B.cu,B.cp],t.L)
B.bE=s([],A.ar("N<KG>"))
B.ad=s([],t.t)
B.bC=s([],t.J)
B.M=s([],t.T)
B.aA=s([],t.bW)
B.bF=s([],t.kN)
B.N=s([],t.s)
B.l=s([],t.dG)
B.B=s([],t.dM)
B.bG=s([],t.L)
B.bD=s([],t.b2)
B.bH=s([],t.mD)
B.cw=new A.C("Standard",null)
B.cS=new A.C("Zahl: 1.234","#,##0")
B.cQ=new A.C("Zahl: 1.234,50","#,##0.00")
B.cP=new A.C("Euro: 1.234,50 \u20ac",'#,##0.00 "\u20ac"')
B.cv=new A.C("Prozent: 12 %","0%")
B.ct=new A.C("Prozent: 12,5 %","0.0%")
B.cA=new A.C("Datum: 31.01.2026","dd.mm.yyyy")
B.bJ=s([B.cw,B.cS,B.cQ,B.cP,B.cv,B.ct,B.cA],A.ar("N<+(a,a?)>"))
B.bK=s(["\u25be"],t.dM)
B.bL=s(["bg","text","soft","line","t0"],t.s)
B.bM=s(["name","cell","value"],t.s)
B.dG=new A.m("Eine Spalte oder Zelle anklicken: hier steht ihre Formel. Tippen \xe4ndert einen Wert; = beginnt eine Formel f\xfcr die ganze Spalte.",B.k,null,null)
B.bk=s([B.dG],t.T)
B.cl=new A.O(B.Y,B.bk,null)
B.bN=s([B.cl],t.T)
B.bO=s(["Tabelle","Art","Ort in der Mappe","Spalten / Zellen","Formeln","davon brauchen die Mappe"],t.s)
B.e7=new A.m("Zeichen und Farben",B.m,null,null)
B.e1=new A.m("\u0192 vor einem Spaltennamen: Die Spalte wird von einer Formel berechnet; ihre Formel steht in der Zeile \xfcber den Daten.",B.c,null,null)
B.U=new A.aH(9,"badgeOk")
B.ec=new A.m("rechnet sofort",B.U,"Die Formel rechnet hier sofort, mit demselben Ergebnis wie Excel.",null)
B.h=new A.aH(5,"soft")
B.dV=new A.m("rechnet \xfcber die Excel-Mappe",B.h,"Diese Formel rechnet Excel; ihr Wert kommt aus der Mappe.",null)
B.P=new A.aH(8,"badgeWarn")
B.e3=new A.m("wartet auf die Mappe",B.P,"Die Daten wurden ge\xe4ndert, die Mappe ist noch nicht gerechnet (Formeln \u203a Neu berechnen).",null)
B.ed=new A.m("Kursiv: ein Wert von vor der letzten \xc4nderung, bis die Mappe gerechnet ist.",B.c,null,null)
B.ek=new A.m("Blau hinterlegt: was eine Formel erg\xe4be, w\xe4hrend sie getippt wird.",B.c,null,null)
B.ex=new A.m("\u25b2 \u25bc im Spaltenkopf: sortiert, aufsteigend oder absteigend.",B.c,null,null)
B.dm=new A.m("\xd7 an einer Marke \xfcber den Daten: diesen Filter aufheben.",B.c,null,null)
B.du=new A.m("+ unter oder neben der Tabelle: eine neue Zeile oder Spalte.",B.c,null,null)
B.e5=new A.m("\u03a3 in der Fu\xdfzeile: die Summe der Zahlen einer Spalte.",B.c,null,null)
B.dN=new A.m("Farbige Rahmen in der Mappe: die Tabellen und Einzelwerte, die erkannt wurden.",B.c,null,null)
B.bP=s([B.e7,B.e1,B.ec,B.dV,B.e3,B.ed,B.ek,B.ex,B.dm,B.du,B.e5,B.dN],t.T)
B.bQ=s(["header input.command","#grid","#sheets a.tab"],t.s)
B.bR=s([B.a7,B.am,B.W],A.ar("N<bK>"))
B.c4={"volatile function":0,"it reads its own column":1,"it reads rows above or below its own":2,"it reads text as numbers":3,"it depends on how far the sheet reaches":4,"a column it reads holds error values":5,"a cell of the workbook that is not in the data":6,"a range of the workbook that is not in the data":7,"a large range":8,"not calculated":9,"criterion with an operator, wildcard or number as text":10,"wildcard in a lookup key":11}
B.aB=new A.a7(B.c4,["eine Funktion, die sich von selbst \xe4ndert (heute, jetzt, Zufall)","liest die eigene Spalte","liest Zeilen \xfcber oder unter der eigenen","liest Text als Zahl","h\xe4ngt davon ab, wie weit das Blatt reicht","liest eine Spalte mit Fehlerwerten","liest eine Zelle der Mappe, die nicht in den Daten ist","liest einen Bereich der Mappe, der nicht in den Daten ist","liest einen gro\xdfen Bereich quer \xfcber Tabellen","nicht berechnet","ein Suchkriterium mit Platzhalter (* ?), Vergleich (>, <) oder einer Zahl als Text: daf\xfcr rechnet nur Excel richtig","ein Suchwert mit Platzhalter (* ?): daf\xfcr rechnet nur Excel richtig"],t.w)
B.c8={polars:0,plan:1,rest:2}
B.bS=new A.a7(B.c8,["rechnet sofort","rechnet sofort","rechnet \xfcber die Excel-Mappe"],t.w)
B.cd={table:0,cells:1,block:2}
B.aM=new A.aH(13,"table")
B.aN=new A.aH(14,"cells")
B.aO=new A.aH(15,"block")
B.aC=new A.a7(B.cd,[B.aM,B.aN,B.aO],A.ar("a7<a,aH>"))
B.ch={table:0,cells:1,block:2,stack:3,derived:4}
B.C=new A.a7(B.ch,["Tabelle","Einzelwerte","Bereich","Gleiche Bl\xe4tter","PivotTable"],t.w)
B.c7={"date and time":0,date:1,"time of day":2,duration:3}
B.bT=new A.a7(B.c7,["Datum mit Uhrzeit (31.1.2026 12:30 oder 2026-01-31 12:30)","Datum (31.1.2026 oder 2026-01-31)","Uhrzeit (12:30 oder 12:30:15)","Dauer (1d 2h 3m 4s)"],t.w)
B.c5={"insert.table":0,"table.filters":1,run:2,chart:3,replace:4,"to.excel":5}
B.a_=new A.a7(B.c5,["Strg+T","Strg+Umschalt+L","F9","Alt+F1","Strg+H","Strg+S"],t.w)
B.c6={ok:0,differs:1,kept:2,"of the moment":3}
B.bU=new A.a7(B.c6,["richtig","weicht ab","nicht berechnet","zeitabh\xe4ngig"],t.w)
B.cf={polars:0,plan:1}
B.bV=new A.a7(B.cf,["Lesbar geschrieben, wie man es von Hand schriebe","Als \xdcbersetzung des Rechenkerns: richtig, aber nicht zum Lesen gedacht"],t.w)
B.ca={"data from ":0,"rows of ":1,"logic of ":2,"formula of ":3,"cells of ":4,"values of ":5,"sheet ":6,"name of ":7,"type of ":8,"place of ":9,"column ":10,"table ":11,"the workbook":12}
B.bW=new A.a7(B.ca,["Daten aus ","Zeilen von ","Formel von ","Formel von ","Zellen in ","Werte in ","Blatt ","Name von ","Typ von ","Platz von ","Spalte ","Tabelle ","Mappe abl\xf6sen"],t.w)
B.ce={"iso_8859-1:1987":0,"iso-ir-100":1,"iso_8859-1":2,"iso-8859-1":3,latin1:4,l1:5,ibm819:6,cp819:7,csisolatin1:8,"iso-ir-6":9,"ansi_x3.4-1968":10,"ansi_x3.4-1986":11,"iso_646.irv:1991":12,"iso646-us":13,"us-ascii":14,us:15,ibm367:16,cp367:17,csascii:18,ascii:19,csutf8:20,"utf-8":21}
B.u=new A.hK()
B.bX=new A.a7(B.ce,[B.v,B.v,B.v,B.v,B.v,B.v,B.v,B.v,B.v,B.u,B.u,B.u,B.u,B.u,B.u,B.u,B.u,B.u,B.u,B.u,B.t,B.t],A.ar("a7<a,cS>"))
B.cb={ArrowUp:0,ArrowDown:1,ArrowLeft:2,ArrowRight:3,PageUp:4,PageDown:5,Home:6,End:7,Tab:8,Enter:9}
B.bY=new A.a7(B.cb,[B.an,B.ao,B.ap,B.aq,B.ar,B.as,B.at,B.au,B.X,B.a8],A.ar("a7<a,bq>"))
B.aG={bg:0,panel:1,line:2,grid:3,head:4,text:5,soft:6,brand:7,onBrand:8,accent:9,link:10,calc:11,kept:12,own:13,pick:14,table:15,cells:16,block:17,warn:18,ok:19,error:20,errorText:21,onAccent:22,edge:23,preview:24,t0:25,t1:26,t2:27,t3:28,t4:29,t5:30}
B.a0=new A.a7(B.aG,["#1f1f1f","#292929","#3d3d3d","#333333","#2b2b2b","#e8e8e8","#a8a8a8","#185c37","#ffffff","#5ec58a","#62abf5","#1f3328","#3a3214","#3d2226","#24452f","#62abf5","#c084fc","#f59e5b","#e0b341","#5ec58a","#c4314b","#f1707b","#0f2417","#7a7a7a","#1d2f44","#62abf5","#f59e5b","#c084fc","#5ec58a","#f1707b","#e0b341"],t.w)
B.a1=new A.a7(B.aG,["#ffffff","#f3f3f3","#d4d4d4","#e1e1e1","#f5f5f5","#242424","#616161","#107c41","#ffffff","#107c41","#0f6cbd","#eef6f1","#fff4ce","#fde7e9","#d3ecdc","#0f6cbd","#8a3ab9","#c4590f","#8a5a00","#107c41","#c4314b","#c4314b","#ffffff","#8a8a8a","#e6f0fb","#0f6cbd","#b04e0c","#8a3ab9","#107c41","#c4314b","#8a5a00"],t.w)
B.H={}
B.c0=new A.a7(B.H,[],A.ar("a7<a,E<a>>"))
B.bZ=new A.a7(B.H,[],A.ar("a7<a,B<a,@>>"))
B.c_=new A.a7(B.H,[],t.w)
B.aD=new A.a7(B.H,[],A.ar("a7<a,d>"))
B.D=new A.a7(B.H,[],A.ar("a7<a,@>"))
B.a2=new A.a7(B.H,[],A.ar("a7<a,D?>"))
B.S=new A.a7(B.H,[],A.ar("a7<@,@>"))
B.a3=new A.a7(B.H,[],A.ar("a7<D?,D?>"))
B.cg={svg:0,math:1}
B.c1=new A.a7(B.cg,["http://www.w3.org/2000/svg","http://www.w3.org/1998/Math/MathML"],t.w)
B.aE=new A.cm([B.z,"",B.a9,"calc",B.aa,"kept",B.av,"kept stale",B.ab,"own",B.aw,"preview"],A.ar("cm<cn,a>"))
B.c2=new A.cm([B.j,"div.bar",B.Y,"div.formula",B.w,"div.pad",B.R,"div.lines",B.x,"span.line",B.ax,"span.tabs",B.ac,"span.well"],A.ar("cm<c1,a>"))
B.cc={name:0,cell:1,value:2,sheet:3,dtype:4}
B.c3=new A.a7(B.cc,["Name","Zelle","Wert","Blatt","Typ"],t.w)
B.aL=new A.aH(1,"brand")
B.I=new A.aH(2,"title")
B.o=new A.aH(4,"strong")
B.r=new A.aH(7,"warn")
B.T=new A.aH(10,"mono")
B.a4=new A.aH(11,"report")
B.af=new A.aH(12,"read")
B.aF=new A.cm([B.c,"span",B.aL,"b.brand",B.I,"h2",B.m,"h3",B.o,"b",B.h,"small",B.k,"span.hint",B.r,"small.warn",B.P,"span.badge.warn",B.U,"span.badge.ok",B.T,"code",B.a4,"pre",B.af,"span.read",B.aM,"span.chip.table",B.aN,"span.chip.cells",B.aO,"span.chip.block"],A.ar("cm<aH,a>"))
B.dP=new A.m("F\xfcr diese Formel gibt es keinen Polars-Text.",B.k,null,null)
B.bv=s([B.dP],t.T)
B.ci=new A.O(B.j,B.bv,null)
B.dS=new A.m("\u2460 Mappe \xf6ffnen: eine Datei hier unten, die Beispielmappe, oder Zellen aus Excel einf\xfcgen.",B.c,null,null)
B.e8=new A.m("\u2461 Tabellen best\xe4tigen: Die App zeigt, welche Tabellen sie in der Mappe gefunden hat; ein Klick \xfcbernimmt sie.",B.c,null,null)
B.ey=new A.m("\u2462 Auswerten: Einf\xfcgen \u203a PivotTable fasst eine Tabelle zusammen; ein Diagramm dazu unter Einf\xfcgen \u203a Diagramme.",B.c,null,null)
B.bA=s([B.dS,B.e8,B.ey],t.T)
B.cj=new A.O(B.R,B.bA,null)
B.em=new A.m("Nach diesem Schritt gab es keine Tabelle.",B.c,null,null)
B.bI=s([B.em],t.T)
B.cm=new A.O(B.w,B.bI,null)
B.aH=new A.a5(null,B.i,null)
B.co=new A.C(0,0)
B.cF=new A.C("","\u2013 nichts \u2013")
B.aJ=new A.C(null,null)
B.cV=new A.cb([-1,-1,-1,-1])
B.eJ=new A.n4(1,"sameOrigin")
B.cW=new A.cX("+","Neue Zeile: einen Wert in eine ihrer Zellen tippen",!1,null)
B.cX=new A.cX("\u2026",null,!1,null)
B.aK=new A.fy(0,"idle")
B.cY=new A.fy(1,"midFrameCallback")
B.cZ=new A.fy(2,"postFrameCallbacks")
B.c9={"all.values":0,"as.polars":1,between:2,book:3,card:4,check:5,close:6,"copy.table":7,data:8,"filter.values":9,"for.developers":10,formulas:11,"gallery.menu":12,"gallery.menu.line":13,"gallery.off":14,"gallery.on":15,"greater.than":16,history:17,legend:18,"less.than":19,program:20,show:21,"show.off":22,"sort.down":23,"sort.up":24,start:25,"state.now":26,unfilter:27,unsort:28,"open.folder":29}
B.d_=new A.f2(B.c9,30,A.ar("f2<a>"))
B.d0=new A.fE("_clientToken@package:http/src/client.dart")
B.d1=A.bA("eW")
B.d2=A.bA("lK")
B.d3=A.bA("m7")
B.d4=A.bA("m8")
B.d5=A.bA("mA")
B.d6=A.bA("mB")
B.d7=A.bA("mC")
B.d8=A.bA("a0")
B.d9=A.bA("D")
B.da=A.bA("a")
B.db=A.bA("nk")
B.dc=A.bA("nl")
B.dd=A.bA("nm")
B.de=A.bA("el")
B.df=new A.nq(!1)
B.dg=new A.m("Hier gibt es keinen Ordner: Mappen \xf6ffnet der Agent im Gespr\xe4ch und zeigt sie dann hier.",B.k,null,null)
B.G=new A.m("",B.c,null,null)
B.dh=new A.m("F\xfcr Entwickler und Agenten",B.m,null,null)
B.di=new A.m("\u2462 ausgewertet \u2713",B.h,null,null)
B.dj=new A.m("Hier arbeiten Sie mit den Tabellen Ihrer Excel-Mappen wie in Excel: Werte \xe4ndern, filtern, auswerten. Die Formeln rechnen mit, und was Excel rechnen w\xfcrde, steht daneben. Die Mappe selbst bleibt unver\xe4ndert, bis Sie sie als Excel-Datei speichern.",B.c,null,null)
B.dl=new A.m("Die App hat sie in der Mappe erkannt: je Blatt die Bereiche mit einer Kopfzeile, dazu einzelne Werte mit ihrem Namen. Formeln und Werte bleiben, wie sie sind. Stimmt ein Bereich nicht, \xbb\xc4ndern \u2026\xab in seiner Zeile.",B.k,null,null)
B.dn=new A.m("Liest Werte, die auf die Mappe warten (Formeln \u203a Neu berechnen).",B.r,null,null)
B.dp=new A.m("Die Mappe",B.m,null,null)
B.dq=new A.m("Die Formeln dieser Mappe als Programm zum Mitnehmen: Es rechnet dieselben Werte ohne Excel und pr\xfcft sie Wert f\xfcr Wert gegen die Mappe. Gedacht f\xfcr alle, die die Rechnung in eine Anwendung \xfcbernehmen oder einem Agenten zum Weiterbauen geben; zum Arbeiten mit den Daten braucht man es nicht.",B.c,null,null)
B.dr=new A.m("Was sofort rechnet",B.I,null,null)
B.ds=new A.m("Vorschau",B.k,u.m,null)
B.dt=new A.m("In drei Schritten zur Datenbank",B.I,null,null)
B.aP=new A.m("Programm",B.I,null,null)
B.dv=new A.m("Eine Zelle anklicken: hier steht ihr Wert oder ihre Formel und l\xe4sst sich \xe4ndern. Farbige Rahmen sind die erkannten Tabellen und Einzelwerte.",B.k,null,null)
B.dw=new A.m("nur Daten, ohne Mappe",B.h,null,null)
B.dx=new A.m("Willkommen",B.I,null,null)
B.dy=new A.m("Tabelle erstellen",B.I,null,null)
B.dz=new A.m("Keine Elemente.",B.h,null,null)
B.dA=new A.m("jede Zeile f\xfcr sich",B.k,null,null)
B.dB=new A.m("Name der Tabelle:",B.c,null,null)
B.dC=new A.m("Zeilen",B.h,"Wonach gruppiert wird, wie die Zeilen einer Pivot-Tabelle: je Wert eine Zeile",null)
B.dD=new A.m("Informationen",B.m,null,null)
B.dE=new A.m("\u2461 Tabellen \xfcbernommen \u2713",B.h,null,null)
B.dF=new A.m("Mappe nicht aktuell",B.P,"Die Daten wurden ge\xe4ndert. Werte, die nur die Mappe rechnet, sind noch auf dem Stand davor (im Raster kursiv).",null)
B.dH=new A.m("Diese Daten haben keine Mappe: ein Programm wird aus einer Mappe erzeugt.",B.k,null,null)
B.dI=new A.m("nichts an den Werten der Tabellen",B.h,null,null)
B.dJ=new A.m("In drei Schritten zur Datenbank:",B.h,null,null)
B.dL=new A.m("excelinator",B.aL,null,null)
B.dM=new A.m("Excel-Mappe",B.U,"Die Mappe, aus der die Daten kommen, wie Excel sie zeigt",null)
B.dO=new A.m("PivotTable aus",B.h,null,null)
B.dQ=new A.m("liest: ",B.h,null,null)
B.dR=new A.m("Speichern unter",B.m,null,null)
B.dT=new A.m("die ersten 50",B.h,null,null)
B.dU=new A.m("Versionsverlauf",B.m,null,null)
B.dX=new A.m("=",B.h,null,null)
B.dY=new A.m("nicht in der Datei: bleibt, wie sie ist",B.c,null,null)
B.dZ=new A.m("Im Ordner",B.I,null,null)
B.e_=new A.m("liest sich; die Werte rechnet die Mappe",B.k,"Mit ihrer Mappe rechnet die Mappe: Die Werte stehen da, wenn die Formel \xfcbernommen ist.",null)
B.aQ=new A.m("rechnet sofort",B.U,"Wird aus den Daten allein berechnet, ohne die Mappe, mit demselben Ergebnis",null)
B.e0=new A.m("Vorschl\xe4ge:",B.h,null,null)
B.e2=new A.m("Wo sind die Daten f\xfcr die Tabelle?",B.c,null,null)
B.e4=new A.m("Werte",B.h,"Was von den Zeilen einer Gruppe gezeigt wird",null)
B.e6=new A.m("Daten",B.c,null,null)
B.ea=new A.m("Formeln, Namen und alles andere, was hier ge\xe4ndert wurde, bleiben; \xbbR\xfcckg\xe4ngig\xab holt den Stand von jetzt wieder.",B.k,null,null)
B.eb=new A.m("\xfcber",B.h,null,null)
B.ee=new A.m("\xd6ffnen",B.m,null,null)
B.ef=new A.m("verbunden mit",B.h,null,null)
B.eg=new A.m("Verlauf",B.m,null,null)
B.eh=new A.m("Ansichten",B.m,null,null)
B.ei=new A.m("Hinterlegt sind die Zellen, die der Schritt ge\xe4ndert hat; der Wert davor steht im Hinweis der Zelle.",B.k,null,null)
B.ej=new A.m("Alle \xc4nderungen",B.m,null,null)
B.aS=new A.m("Tabellenname:",B.h,null,null)
B.el=new A.m("\u0192x",B.h,null,null)
B.en=new A.m("Ihre Datenbank",B.I,null,null)
B.eo=new A.m("Was die Mappe noch braucht, wird in port/calc.py an seiner Zeile durch eigenen Polars-Code ersetzt; check.py sagt danach, ob die Werte stimmen. Die Anleitung f\xfcr Agenten liefert das Werkzeug port_guide.",B.k,null,null)
B.ep=new A.m("Eine Mappe wird beim \xd6ffnen gelesen: Ihre Tabellen und Formeln stehen dann hier zum Arbeiten. Die Datei selbst bleibt, wie sie ist; \xbbAls Excel-Datei speichern \u2026\xab schreibt eine neue mit den Daten von dann.",B.c,null,null)
B.eq=new A.m("Versionen",B.m,null,null)
B.er=new A.m("PivotTable-Felder",B.h,"Anhaken: Text und Datum kommen in \xbbZeilen\xab, Zahlen in \xbbWerte\xab. Oder ein Feld in einen der Bereiche ziehen.",null)
B.es=new A.m("\u203a",B.h,null,null)
B.et=new A.m("Die Tabellen sind Parquet-Dateien mit ihren Formeln als Notiz; ein Agent (Claude, Copilot) arbeitet \xfcber den Server xl-mcp an denselben Daten.",B.c,null,null)
B.eu=new A.m("\u2026",B.k,null,null)
B.ev=new A.m("Ge\xe4ndert:",B.h,null,null)
B.ew=new A.m("Noch nichts ge\xe4ndert. Jede \xc4nderung steht hier und l\xe4sst sich ansehen und zur\xfccknehmen.",B.k,null,null)
B.ez=new A.m("Der fr\xfchere Stand ist verloren: Das Programm hat an Ort und Stelle geschrieben.",B.h,null,null)
B.eA=new A.m("Jede \xc4nderung ist sofort gespeichert und l\xe4sst sich zur\xfccknehmen; der Verlauf zeigt jeden Stand.",B.c,null,null)
B.eB=new A.m("Was die App in diesem Bereich vorher erkannt hatte, wird um die neue Tabelle herum neu erkannt; die \xfcbrigen Tabellen bleiben, wie sie sind. \xbbR\xfcckg\xe4ngig\xab nimmt es zur\xfcck.",B.k,null,null)
B.eC=new A.m("Schritt \u2461 von 3: Stimmen diese Tabellen?",B.m,null,null)
B.eD=new A.m("Diese Daten haben keine Mappe: Die Daten mit ihren Formeln sind das Dokument. Formeln schreibt man mit den Namen der Spalten.",B.c,null,null)
B.J=new A.eu(0,"initial")
B.V=new A.eu(1,"active")
B.eF=new A.eu(2,"inactive")
B.eG=new A.eu(3,"defunct")})();(function staticFields(){$.yo=null
$.bz=A.c([],t.J)
$.Du=null
$.n2=0
$.C5=A.Jb()
$.D5=null
$.D4=null
$.ET=null
$.EI=null
$.F0=null
$.AX=null
$.Bm=null
$.CD=null
$.zb=A.c([],A.ar("N<E<D>?>"))
$.eG=null
$.hw=null
$.hx=null
$.Cr=!1
$.U=B.q
$.DK=""
$.DL=null
$.b8=1
$.Eq=null
$.A_=null
$.eP=null})();(function lazyInitializers(){var s=hunkHelpers.lazyFinal
s($,"KK","Fc",()=>A.Bf("_$dart_dartClosure"))
s($,"KJ","k4",()=>A.Bf("_$dart_dartClosure_dartJSInterop"))
s($,"Ls","FB",()=>B.q.d0(B.q,t.dl.a(new A.Bq()),A.ar("a9<~>")))
s($,"Lo","Fz",()=>A.c([new J.ic()],A.ar("N<fx>")))
s($,"KW","Fe",()=>A.cG(A.nj({
toString:function(){return"$receiver$"}})))
s($,"KX","Ff",()=>A.cG(A.nj({$method$:null,
toString:function(){return"$receiver$"}})))
s($,"KY","Fg",()=>A.cG(A.nj(null)))
s($,"KZ","Fh",()=>A.cG(function(){var $argumentsExpr$="$arguments$"
try{null.$method$($argumentsExpr$)}catch(r){return r.message}}()))
s($,"L1","Fk",()=>A.cG(A.nj(void 0)))
s($,"L2","Fl",()=>A.cG(function(){var $argumentsExpr$="$arguments$"
try{(void 0).$method$($argumentsExpr$)}catch(r){return r.message}}()))
s($,"L0","Fj",()=>A.cG(A.DH(null)))
s($,"L_","Fi",()=>A.cG(function(){try{null.$method$}catch(r){return r.message}}()))
s($,"L4","Fn",()=>A.cG(A.DH(void 0)))
s($,"L3","Fm",()=>A.cG(function(){try{(void 0).$method$}catch(r){return r.message}}()))
s($,"L6","CR",()=>A.GV())
s($,"KL","BJ",()=>$.FB())
s($,"Lb","Fs",()=>A.Gq(4096))
s($,"L9","Fq",()=>new A.zL().$0())
s($,"La","Fr",()=>new A.zK().$0())
s($,"L7","Fo",()=>A.Gp(A.A3(A.c([-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-1,-2,-2,-2,-2,-2,62,-2,62,-2,63,52,53,54,55,56,57,58,59,60,61,-2,-2,-2,-1,-2,-2,-2,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,-2,-2,-2,-2,63,-2,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,-2,-2,-2,-2,-2],t._))))
s($,"L8","Fp",()=>A.q("^[\\-\\.0-9A-Z_a-z~]*$",!0,!1,!1))
s($,"Lk","k6",()=>A.d6(B.d9))
s($,"KQ","CO",()=>{A.Gx()
return $.n2})
s($,"KH","Fa",()=>A.q("^[\\w!#%&'*+\\-.^`|~]+$",!0,!1,!1))
s($,"Lj","Fv",()=>A.q('["\\x00-\\x1F\\x7F]',!0,!1,!1))
s($,"Lt","FC",()=>A.q('[^()<>@,;:"\\\\/[\\]?={} \\t\\x00-\\x1F\\x7F]+',!0,!1,!1))
s($,"Ll","Fw",()=>A.q("(?:\\r\\n)?[ \\t]+",!0,!1,!1))
s($,"Ln","Fy",()=>A.q('"(?:[^"\\x00-\\x1F\\x7F\\\\]|\\\\.)*"',!0,!1,!1))
s($,"Lm","Fx",()=>A.q("\\\\(.)",!0,!1,!1))
s($,"Lr","FA",()=>A.q('[()<>@,;:"\\\\/\\[\\]?={} \\t\\x00-\\x1F\\x7F]',!0,!1,!1))
s($,"Lu","FD",()=>A.q("(?:"+$.Fw().a+")*",!0,!1,!1))
s($,"KI","Fb",()=>new A.f_(A.ma(null,t.H),null,B.aK,A.c([],t.f7)))
s($,"Lc","BK",()=>A.eM(A.eQ(),"Element",t.U))
s($,"Lf","BL",()=>A.eM(A.eQ(),"HTMLInputElement",t.U))
s($,"Lg","Ft",()=>A.eM(A.eQ(),"HTMLSelectElement",t.U))
s($,"Le","CT",()=>A.eM(A.eQ(),"HTMLDialogElement",t.U))
s($,"Ld","CS",()=>A.eM(A.eQ(),"HTMLDetailsElement",t.U))
s($,"Lh","Fu",()=>A.eM(A.eQ(),"Text",t.U))
s($,"Lp","CV",()=>new A.lV($.CP()))
s($,"KT","Fd",()=>new A.iC(A.q("/",!0,!1,!1),A.q("[^/]$",!0,!1,!1),A.q("^/",!0,!1,!1)))
s($,"KV","k5",()=>new A.j7(A.q("[/\\\\]",!0,!1,!1),A.q("[^/\\\\]$",!0,!1,!1),A.q("^(\\\\\\\\[^\\\\]+\\\\[^\\\\/]+|[a-zA-Z]:[/\\\\])",!0,!1,!1),A.q("^[/\\\\](?![/\\\\])",!0,!1,!1)))
s($,"KU","hD",()=>new A.j5(A.q("/",!0,!1,!1),A.q("(^[a-zA-Z][-+.a-zA-Z\\d]*://|[^/])$",!0,!1,!1),A.q("[a-zA-Z][-+.a-zA-Z\\d]*://[^/]*",!0,!1,!1),A.q("^/",!0,!1,!1)))
s($,"KS","CP",()=>A.GK())
s($,"L5","CQ",()=>A.f(["changed_meanwhile",new A.nu(),"held",new A.nv(),"not_writable",new A.nw(),"other_tab",new A.nH(),"has_workbook",new A.nN(),"no_table",new A.nO(),"no_column",new A.nP(),"table_exists",new A.nQ(),"table_name",new A.nR(),"not_alike",new A.nS(),"not_utf8",new A.nT(),"by_address",new A.nx(),"regions_change",new A.ny(),"not_fitting",new A.nz(),"header_empty",new A.nA(),"header_twice",new A.nB(),"table_rows",new A.nC(),"tables_overlap",new A.nD(),"lost_state",new A.nE(),"may_not",new A.nF(),"may_only_read",new A.nG(),"version_name",new A.nI(),"version_exists",new A.nJ(),"no_version",new A.nK(),"derive_cells",new A.nL(),"damaged_step",new A.nM()],t.N,A.ar("a(E<a>)")))
s($,"Li","CU",()=>{var r=t.m
return A.ID(A.eM(A.eQ(),"document",r),"createElement","style",r)})})();(function nativeSupport(){!function(){var s=function(a){var m={}
m[a]=1
return Object.keys(hunkHelpers.convertToFastObject(m))[0]}
v.getIsolateTag=function(a){return s("___dart_"+a+v.isolateTag)}
var r="___dart_isolate_tags_"
var q=Object[r]||(Object[r]=Object.create(null))
var p="_ZxYxX"
for(var o=0;;o++){var n=s(p+"_"+o+"_")
if(!(n in q)){q[n]=1
v.isolateTag=n
break}}v.dispatchPropertyName=v.getIsolateTag("dispatch_record")}()
hunkHelpers.setOrUpdateInterceptorsByTag({SharedArrayBuffer:A.cW,ArrayBuffer:A.cV,ArrayBufferView:A.fn,DataView:A.io,Float32Array:A.ip,Float64Array:A.iq,Int16Array:A.ir,Int32Array:A.is,Int8Array:A.it,Uint16Array:A.iu,Uint32Array:A.fo,Uint8ClampedArray:A.fp,CanvasPixelArray:A.fp,Uint8Array:A.ct})
hunkHelpers.setOrUpdateLeafTags({SharedArrayBuffer:true,ArrayBuffer:true,ArrayBufferView:false,DataView:true,Float32Array:true,Float64Array:true,Int16Array:true,Int32Array:true,Int8Array:true,Uint16Array:true,Uint32Array:true,Uint8ClampedArray:true,CanvasPixelArray:true,Uint8Array:false})
A.aT.$nativeSuperclassTag="ArrayBufferView"
A.h6.$nativeSuperclassTag="ArrayBufferView"
A.h7.$nativeSuperclassTag="ArrayBufferView"
A.fm.$nativeSuperclassTag="ArrayBufferView"
A.h8.$nativeSuperclassTag="ArrayBufferView"
A.h9.$nativeSuperclassTag="ArrayBufferView"
A.bs.$nativeSuperclassTag="ArrayBufferView"})()
Function.prototype.$0=function(){return this()}
Function.prototype.$1=function(a){return this(a)}
Function.prototype.$2=function(a,b){return this(a,b)}
Function.prototype.$1$1=function(a){return this(a)}
Function.prototype.$3=function(a,b,c){return this(a,b,c)}
Function.prototype.$4=function(a,b,c,d){return this(a,b,c,d)}
Function.prototype.$5=function(a,b,c,d,e){return this(a,b,c,d,e)}
Function.prototype.$6=function(a,b,c,d,e,f){return this(a,b,c,d,e,f)}
Function.prototype.$1$0=function(){return this()}
Function.prototype.$2$0=function(){return this()}
convertAllToFastObject(w)
convertToFastObject($);(function(a){if(typeof document==="undefined"){a(null)
return}if(typeof document.currentScript!="undefined"){a(document.currentScript)
return}var s=document.scripts
function onLoad(b){for(var q=0;q<s.length;++q){s[q].removeEventListener("load",onLoad,false)}a(b.target)}for(var r=0;r<s.length;++r){s[r].addEventListener("load",onLoad,false)}})(function(a){v.currentScript=a
var s=A.Kl
if(typeof dartMainRunner==="function"){dartMainRunner(s,[])}else{s([])}})})()
//# sourceMappingURL=main.client.dart.js.map
