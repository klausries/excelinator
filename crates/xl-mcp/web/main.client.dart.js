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
if(a[b]!==s){A.Ni(b)}a[b]=r}var q=a[b]
a[c]=function(){return q}
return q}}function makeConstList(a,b){if(b!=null)A.c(a,b)
a.$flags=7
return a}function convertToFastObject(a){function t(){}t.prototype=a
new t()
return a}function convertAllToFastObject(a){for(var s=0;s<a.length;++s){convertToFastObject(a[s])}}var y=0
function instanceTearOffGetter(a,b){var s=null
return a?function(c){if(s===null)s=A.ES(b)
return new s(c,this)}:function(){if(s===null)s=A.ES(b)
return new s(this,null)}}function staticTearOffGetter(a){var s=null
return function(){if(s===null)s=A.ES(a).prototype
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
F1(a,b,c,d){return{i:a,p:b,e:c,x:d}},
Dx(a){var s,r,q,p,o,n="_$dart_js",m=a[v.dispatchPropertyName]
if(m==null)if($.F_==null){A.MW()
m=a[v.dispatchPropertyName]}if(m!=null){s=m.p
if(!1===s)return m.i
if(!0===s)return a
r=Object.getPrototypeOf(a)
if(s===r)return m.i
if(m.e===r)throw A.l(A.G3("Return interceptor for "+A.a(s(a,m))))}q=a.constructor
if(q==null)p=null
else{o=$.zr
if(o==null)o=$.zr=A.Dw(n)
p=q[o]}if(p!=null)return p
p=A.N1(a)
if(p!=null)return p
if(typeof a=="function")return B.bc
s=Object.getPrototypeOf(a)
if(s==null)return B.aL
if(s===Object.prototype)return B.aL
if(typeof q=="function"){o=$.zr
if(o==null)o=$.zr=A.Dw(n)
Object.defineProperty(q,o,{value:B.ai,enumerable:false,writable:true,configurable:true})
return B.ai}return B.ai},
mT(a,b){if(a<0||a>4294967295)throw A.l(A.an(a,0,4294967295,"length",null))
return J.FD(new Array(a),b)},
mU(a,b){if(a<0)throw A.l(A.ak("Length must be a non-negative integer: "+a,null))
return A.c(new Array(a),b.i("O<0>"))},
FD(a,b){var s=A.c(a,b.i("O<0>"))
s.$flags=1
return s},
II(a,b){var s=t.ja
return J.Fi(s.a(a),s.a(b))},
FE(a){if(a<256)switch(a){case 9:case 10:case 11:case 12:case 13:case 32:case 133:case 160:return!0
default:return!1}switch(a){case 5760:case 8192:case 8193:case 8194:case 8195:case 8196:case 8197:case 8198:case 8199:case 8200:case 8201:case 8202:case 8232:case 8233:case 8239:case 8287:case 12288:case 65279:return!0
default:return!1}},
FF(a,b){var s,r
for(s=a.length;b<s;){r=a.charCodeAt(b)
if(r!==32&&r!==13&&!J.FE(r))break;++b}return b},
FG(a,b){var s,r,q
for(s=a.length;b>0;b=r){r=b-1
if(!(r<s))return A.i(a,r)
q=a.charCodeAt(r)
if(q!==32&&q!==13&&!J.FE(q))break}return b},
cn(a){if(typeof a=="number"){if(Math.floor(a)==a)return J.fr.prototype
return J.iw.prototype}if(typeof a=="string")return J.cA.prototype
if(a==null)return J.fs.prototype
if(typeof a=="boolean")return J.iv.prototype
if(Array.isArray(a))return J.O.prototype
if(typeof a!="object"){if(typeof a=="function")return J.cB.prototype
if(typeof a=="symbol")return J.em.prototype
if(typeof a=="bigint")return J.el.prototype
return a}if(a instanceof A.E)return a
return J.Dx(a)},
aa(a){if(typeof a=="string")return J.cA.prototype
if(a==null)return a
if(Array.isArray(a))return J.O.prototype
if(typeof a!="object"){if(typeof a=="function")return J.cB.prototype
if(typeof a=="symbol")return J.em.prototype
if(typeof a=="bigint")return J.el.prototype
return a}if(a instanceof A.E)return a
return J.Dx(a)},
b5(a){if(a==null)return a
if(Array.isArray(a))return J.O.prototype
if(typeof a!="object"){if(typeof a=="function")return J.cB.prototype
if(typeof a=="symbol")return J.em.prototype
if(typeof a=="bigint")return J.el.prototype
return a}if(a instanceof A.E)return a
return J.Dx(a)},
MO(a){if(typeof a=="number")return J.dE.prototype
if(a==null)return a
if(!(a instanceof A.E))return J.d9.prototype
return a},
MP(a){if(typeof a=="number")return J.dE.prototype
if(typeof a=="string")return J.cA.prototype
if(a==null)return a
if(!(a instanceof A.E))return J.d9.prototype
return a},
hQ(a){if(typeof a=="string")return J.cA.prototype
if(a==null)return a
if(!(a instanceof A.E))return J.d9.prototype
return a},
MQ(a){if(a==null)return a
if(typeof a!="object"){if(typeof a=="function")return J.cB.prototype
if(typeof a=="symbol")return J.em.prototype
if(typeof a=="bigint")return J.el.prototype
return a}if(a instanceof A.E)return a
return J.Dx(a)},
j(a,b){if(a==null)return b==null
if(typeof a!="object")return b!=null&&a===b
return J.cn(a).P(a,b)},
V(a,b){if(typeof b==="number")if(Array.isArray(a)||typeof a=="string"||A.N0(a,a[v.dispatchPropertyName]))if(b>>>0===b&&b<a.length)return a[b]
return J.aa(a).h(a,b)},
ax(a,b,c){return J.b5(a).j(a,b,c)},
f9(a,b){return J.b5(a).t(a,b)},
kl(a,b){return J.b5(a).u(a,b)},
km(a,b){return J.hQ(a).aW(a,b)},
I4(a,b,c){return J.hQ(a).dd(a,b,c)},
I5(a,b,c){return J.MQ(a).hh(a,b,c)},
b7(a,b){return J.b5(a).cn(a,b)},
Fi(a,b){return J.MP(a).a9(a,b)},
E6(a,b){return J.aa(a).p(a,b)},
hV(a,b){return J.b5(a).a0(a,b)},
I6(a){return J.b5(a).glh(a)},
kn(a){return J.b5(a).gC(a)},
b8(a){return J.cn(a).gN(a)},
cZ(a){return J.aa(a).gL(a)},
cr(a){return J.aa(a).gY(a)},
X(a){return J.b5(a).gD(a)},
at(a){return J.aa(a).gm(a)},
E7(a){return J.cn(a).gad(a)},
bE(a,b){return J.b5(a).B(a,b)},
E8(a,b,c){return J.b5(a).b0(a,b,c)},
Fj(a,b,c){return J.hQ(a).bm(a,b,c)},
I7(a){return J.MO(a).ar(a)},
I8(a,b){return J.aa(a).sm(a,b)},
fa(a,b){return J.b5(a).aE(a,b)},
Fk(a,b){return J.b5(a).aL(a,b)},
I9(a,b){return J.hQ(a).E(a,b)},
E9(a,b){return J.b5(a).aK(a,b)},
Ia(a){return J.b5(a).aX(a)},
br(a){return J.cn(a).n(a)},
dn(a){return J.hQ(a).v(a)},
it:function it(){},
iv:function iv(){},
fs:function fs(){},
ft:function ft(){},
d3:function d3(){},
iR:function iR(){},
d9:function d9(){},
cB:function cB(){},
el:function el(){},
em:function em(){},
O:function O(a){this.$ti=a},
iu:function iu(){},
mV:function mV(a){this.$ti=a},
bt:function bt(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
dE:function dE(){},
fr:function fr(){},
iw:function iw(){},
cA:function cA(){}},A={Ek:function Ek(){},
Jb(a){var s,r=a.a
if(!B.a.E(r,"_"))return r
s=B.a.aq(r,"@")
if(s===-1)return r
return B.a.A(r,0,s)},
m5(a,b,c){if(t.V.b(a))return new A.h6(a,b.i("@<0>").F(c).i("h6<1,2>"))
return new A.dq(a,b.i("@<0>").F(c).i("dq<1,2>"))},
FI(a){return new A.d2("Field '"+a+"' has been assigned during initialization.")},
IK(a){return new A.d2("Field '"+a+"' has not been initialized.")},
IJ(a){return new A.d2("Field '"+a+"' has already been initialized.")},
Dz(a){var s,r=a^48
if(r<=9)return r
s=a|32
if(97<=s&&s<=102)return s-87
return-1},
cP(a,b){a=a+b&536870911
a=a+((a&524287)<<10)&536870911
return a^a>>>6},
ny(a){a=a+((a&67108863)<<3)&536870911
a^=a>>>11
return a+((a&16383)<<15)&536870911},
aD(a,b,c){return a},
F0(a){var s,r
for(s=$.bC.length,r=0;r<s;++r)if(a===$.bC[r])return!0
return!1},
af(a,b,c,d){A.aG(b,"start")
if(c!=null){A.aG(c,"end")
if(b>c)A.Z(A.an(b,0,c,"start",null))}return new A.c_(a,b,c,d.i("c_<0>"))},
fz(a,b,c,d){if(t.V.b(a))return new A.dz(a,b,c.i("@<0>").F(d).i("dz<1,2>"))
return new A.bX(a,b,c.i("@<0>").F(d).i("bX<1,2>"))},
jc(a,b,c){var s="takeCount"
A.d_(b,s,t.S)
A.aG(b,s)
if(t.V.b(a))return new A.fm(a,b,c.i("fm<0>"))
return new A.dQ(a,b,c.i("dQ<0>"))},
G0(a,b,c){var s="count"
if(t.V.b(a)){A.d_(b,s,t.S)
A.aG(b,s)
return new A.ei(a,b,c.i("ei<0>"))}A.d_(b,s,t.S)
A.aG(b,s)
return new A.cK(a,b,c.i("cK<0>"))},
aR(a,b,c){if(t.V.b(a))return new A.dy(a,b,c.i("dy<0>"))
return new A.bV(a,b,c.i("bV<0>"))},
ag(){return new A.cM("No element")},
IG(){return new A.cM("Too many elements")},
FC(){return new A.cM("Too few elements")},
j0(a,b,c,d,e){if(c-b<=32)A.J5(a,b,c,d,e)
else A.J4(a,b,c,d,e)},
J5(a,b,c,d,e){var s,r,q,p,o,n
for(s=b+1,r=J.aa(a);s<=c;++s){q=r.h(a,s)
p=s
for(;;){if(p>b){o=d.$2(r.h(a,p-1),q)
if(typeof o!=="number")return o.aS()
o=o>0}else o=!1
if(!o)break
n=p-1
r.j(a,p,r.h(a,n))
p=n}r.j(a,p,q)}},
J4(a3,a4,a5,a6,a7){var s,r,q,p,o,n,m,l,k,j=B.e.a3(a5-a4+1,6),i=a4+j,h=a5-j,g=B.e.a3(a4+a5,2),f=g-j,e=g+j,d=J.aa(a3),c=d.h(a3,i),b=d.h(a3,f),a=d.h(a3,g),a0=d.h(a3,e),a1=d.h(a3,h),a2=a6.$2(c,b)
if(typeof a2!=="number")return a2.aS()
if(a2>0){s=b
b=c
c=s}a2=a6.$2(a0,a1)
if(typeof a2!=="number")return a2.aS()
if(a2>0){s=a1
a1=a0
a0=s}a2=a6.$2(c,a)
if(typeof a2!=="number")return a2.aS()
if(a2>0){s=a
a=c
c=s}a2=a6.$2(b,a)
if(typeof a2!=="number")return a2.aS()
if(a2>0){s=a
a=b
b=s}a2=a6.$2(c,a0)
if(typeof a2!=="number")return a2.aS()
if(a2>0){s=a0
a0=c
c=s}a2=a6.$2(a,a0)
if(typeof a2!=="number")return a2.aS()
if(a2>0){s=a0
a0=a
a=s}a2=a6.$2(b,a1)
if(typeof a2!=="number")return a2.aS()
if(a2>0){s=a1
a1=b
b=s}a2=a6.$2(b,a)
if(typeof a2!=="number")return a2.aS()
if(a2>0){s=a
a=b
b=s}a2=a6.$2(a0,a1)
if(typeof a2!=="number")return a2.aS()
if(a2>0){s=a1
a1=a0
a0=s}d.j(a3,i,c)
d.j(a3,g,a)
d.j(a3,h,a1)
d.j(a3,f,d.h(a3,a4))
d.j(a3,e,d.h(a3,a5))
r=a4+1
q=a5-1
p=J.j(a6.$2(b,a0),0)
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
A.j0(a3,a4,r-2,a6,a7)
A.j0(a3,q+2,a5,a6,a7)
if(p)return
if(r<i&&q>h){while(J.j(a6.$2(d.h(a3,r),b),0))++r
while(J.j(a6.$2(d.h(a3,q),a0),0))--q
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
break}}A.j0(a3,r,q,a6,a7)}else A.j0(a3,r,q,a6,a7)},
db:function db(){},
ff:function ff(a,b){this.a=a
this.$ti=b},
dq:function dq(a,b){this.a=a
this.$ti=b},
h6:function h6(a,b){this.a=a
this.$ti=b},
h3:function h3(){},
oz:function oz(a,b){this.a=a
this.b=b},
ct:function ct(a,b){this.a=a
this.$ti=b},
dr:function dr(a,b){this.a=a
this.$ti=b},
m7:function m7(a,b){this.a=a
this.b=b},
m6:function m6(a){this.a=a},
d2:function d2(a){this.a=a},
bS:function bS(a){this.a=a},
DH:function DH(){},
np:function np(){},
N:function N(){},
P:function P(){},
c_:function c_(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.$ti=d},
S:function S(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
bX:function bX(a,b,c){this.a=a
this.b=b
this.$ti=c},
dz:function dz(a,b,c){this.a=a
this.b=b
this.$ti=c},
fA:function fA(a,b,c){var _=this
_.a=null
_.b=a
_.c=b
_.$ti=c},
U:function U(a,b,c){this.a=a
this.b=b
this.$ti=c},
y:function y(a,b,c){this.a=a
this.b=b
this.$ti=c},
cS:function cS(a,b,c){this.a=a
this.b=b
this.$ti=c},
dB:function dB(a,b,c){this.a=a
this.b=b
this.$ti=c},
fp:function fp(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
dQ:function dQ(a,b,c){this.a=a
this.b=b
this.$ti=c},
fm:function fm(a,b,c){this.a=a
this.b=b
this.$ti=c},
dR:function dR(a,b,c){this.a=a
this.b=b
this.$ti=c},
cK:function cK(a,b,c){this.a=a
this.b=b
this.$ti=c},
ei:function ei(a,b,c){this.a=a
this.b=b
this.$ti=c},
fR:function fR(a,b,c){this.a=a
this.b=b
this.$ti=c},
dA:function dA(a){this.$ti=a},
fn:function fn(a){this.$ti=a},
fZ:function fZ(a,b){this.a=a
this.$ti=b},
h_:function h_(a,b){this.a=a
this.$ti=b},
dJ:function dJ(a,b){this.a=a
this.$ti=b},
fG:function fG(a,b){this.a=a
this.b=null
this.$ti=b},
bV:function bV(a,b,c){this.a=a
this.b=b
this.$ti=c},
dy:function dy(a,b,c){this.a=a
this.b=b
this.$ti=c},
a6:function a6(a,b,c){var _=this
_.a=a
_.b=b
_.c=-1
_.$ti=c},
av:function av(){},
cf:function cf(){},
eB:function eB(){},
cI:function cI(a,b){this.a=a
this.$ti=b},
fV:function fV(a){this.a=a},
hM:function hM(){},
Fw(){throw A.l(A.al("Cannot modify unmodifiable Map"))},
Iw(){throw A.l(A.al("Cannot modify constant Set"))},
Hy(a){var s=A.Hx(a)
if(s!=null)return s
return"minified:"+a},
N0(a,b){var s
if(b!=null){s=b.x
if(s!=null)return s}return t.dX.b(a)},
a(a){var s
if(typeof a=="string")return a
if(typeof a=="number"){if(a!==0)return""+a}else if(!0===a)return"true"
else if(!1===a)return"false"
else if(a==null)return"null"
s=J.br(a)
return s},
eu(a){var s,r=$.FR
if(r==null)r=$.FR=Symbol("identityHashCode")
s=a[r]
if(s==null){s=Math.random()*0x3fffffff|0
a[r]=s}return s},
dL(a,b){var s,r,q,p,o,n=null,m=/^\s*[+-]?((0x[a-f0-9]+)|(\d+)|([a-z0-9]+))\s*$/i.exec(a)
if(m==null)return n
if(3>=m.length)return A.i(m,3)
s=m[3]
if(b==null){if(s!=null)return parseInt(a,10)
if(m[2]!=null)return parseInt(a,16)
return n}if(b<2||b>36)throw A.l(A.an(b,2,36,"radix",n))
if(b===10&&s!=null)return parseInt(a,10)
if(b<10||s==null){r=b<=10?47+b:86+b
q=m[1]
for(p=q.length,o=0;o<p;++o)if((q.charCodeAt(o)|32)>r)return n}return parseInt(a,b)},
fJ(a){var s,r
if(!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(a))return null
s=parseFloat(a)
if(isNaN(s)){r=B.a.v(a)
if(r==="NaN"||r==="+NaN"||r==="-NaN")return s
return null}return s},
iT(a){var s,r,q,p
if(a instanceof A.E)return A.bl(A.aM(a),null)
s=J.cn(a)
if(s===B.bb||s===B.bd||t.cx.b(a)){r=B.am(a)
if(r!=="Object"&&r!=="")return r
q=a.constructor
if(typeof q=="function"){p=q.name
if(typeof p=="string"&&p!=="Object"&&p!=="")return p}}return A.bl(A.aM(a),null)},
FS(a){var s,r,q
if(a==null||typeof a=="number"||A.eW(a))return J.br(a)
if(typeof a=="string")return JSON.stringify(a)
if(a instanceof A.bc)return a.n(0)
if(a instanceof A.aU)return a.h7(!0)
s=$.I_()
for(r=0;r<1;++r){q=s[r].l5(a)
if(q!=null)return q}return"Instance of '"+A.iT(a)+"'"},
IU(){return Date.now()},
IY(){var s,r
if($.nj!==0)return
$.nj=1000
if(typeof window=="undefined")return
s=window
if(s==null)return
if(!!s.dartUseDateNowForTicks)return
r=s.performance
if(r==null)return
if(typeof r.now!="function")return
$.nj=1e6
$.Ep=new A.ni(r)},
IT(){if(!!self.location)return self.location.href
return null},
FQ(a){var s,r,q,p,o=a.length
if(o<=500)return String.fromCharCode.apply(null,a)
for(s="",r=0;r<o;r=q){q=r+500
p=q<o?q:o
s+=String.fromCharCode.apply(null,a.slice(r,p))}return s},
J_(a){var s,r,q,p=A.c([],t._)
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.o)(a),++r){q=a[r]
if(!A.cX(q))throw A.l(A.f0(q))
if(q<=65535)B.b.t(p,q)
else if(q<=1114111){B.b.t(p,55296+(B.e.cj(q-65536,10)&1023))
B.b.t(p,56320+(q&1023))}else throw A.l(A.f0(q))}return A.FQ(p)},
IZ(a){var s,r,q
for(s=a.length,r=0;r<s;++r){q=a[r]
if(!A.cX(q))throw A.l(A.f0(q))
if(q<0)throw A.l(A.f0(q))
if(q>65535)return A.J_(a)}return A.FQ(a)},
J0(a,b,c){var s,r,q,p
if(c<=500&&b===0&&c===a.length)return String.fromCharCode.apply(null,a)
for(s=b,r="";s<c;s=q){q=s+500
p=q<c?q:c
r+=String.fromCharCode.apply(null,a.subarray(s,p))}return r},
am(a){var s
if(0<=a){if(a<=65535)return String.fromCharCode(a)
if(a<=1114111){s=a-65536
return String.fromCharCode((B.e.cj(s,10)|55296)>>>0,s&1023|56320)}}throw A.l(A.an(a,0,1114111,null,null))},
FU(a,b,c,d,e,f,g,h,i){var s,r,q,p=b-1
if(0<=a&&a<100){a+=400
p-=4800}s=B.e.an(h,1000)
g+=B.e.a3(h-s,1000)
r=i?Date.UTC(a,p,c,d,e,f,g):new Date(a,p,c,d,e,f,g).valueOf()
q=!0
if(!isNaN(r))if(!(r<-864e13))if(!(r>864e13))q=r===864e13&&s!==0
if(q)return null
return r},
by(a){if(a.date===void 0)a.date=new Date(a.a)
return a.date},
bJ(a){return a.c?A.by(a).getUTCFullYear()+0:A.by(a).getFullYear()+0},
cF(a){return a.c?A.by(a).getUTCMonth()+1:A.by(a).getMonth()+1},
fI(a){return a.c?A.by(a).getUTCDate()+0:A.by(a).getDate()+0},
En(a){return a.c?A.by(a).getUTCHours()+0:A.by(a).getHours()+0},
Eo(a){return a.c?A.by(a).getUTCMinutes()+0:A.by(a).getMinutes()+0},
IX(a){return a.c?A.by(a).getUTCSeconds()+0:A.by(a).getSeconds()+0},
IW(a){return a.c?A.by(a).getUTCMilliseconds()+0:A.by(a).getMilliseconds()+0},
IV(a){var s=a.$thrownJsError
if(s==null)return null
return A.b6(s)},
FT(a,b){var s
if(a.$thrownJsError==null){s=new Error()
A.aE(a,s)
a.$thrownJsError=s
s.stack=b.n(0)}},
hR(a){throw A.l(A.f0(a))},
i(a,b){if(a==null)J.at(a)
throw A.l(A.kd(a,b))},
kd(a,b){var s,r="index"
if(!A.cX(b))return new A.bQ(!0,b,r,null)
s=A.I(J.at(a))
if(b<0||b>=s)return A.mP(b,s,a,r)
return A.nk(b,r)},
MG(a,b,c){if(a<0||a>c)return A.an(a,0,c,"start",null)
if(b!=null)if(b<a||b>c)return A.an(b,a,c,"end",null)
return new A.bQ(!0,b,"end",null)},
f0(a){return new A.bQ(!0,a,null,null)},
Mr(a){return a},
l(a){return A.aE(a,new Error())},
aE(a,b){var s
if(a==null)a=new A.cQ()
b.dartException=a
s=A.Nk
if("defineProperty" in Object){Object.defineProperty(b,"message",{get:s})
b.name=""}else b.toString=s
return b},
Nk(){return J.br(this.dartException)},
Z(a,b){throw A.aE(a,b==null?new Error():b)},
aC(a,b,c){var s
if(b==null)b=0
if(c==null)c=0
s=Error()
A.Z(A.Ll(a,b,c),s)},
Ll(a,b,c){var s,r,q,p,o,n,m,l,k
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
return new A.fX("'"+s+"': Cannot "+o+" "+l+k+n)},
o(a){throw A.l(A.ap(a))},
cR(a){var s,r,q,p,o,n
a=A.F3(a.replace(String({}),"$receiver$"))
s=a.match(/\\\$[a-zA-Z]+\\\$/g)
if(s==null)s=A.c([],t.s)
r=s.indexOf("\\$arguments\\$")
q=s.indexOf("\\$argumentsExpr\\$")
p=s.indexOf("\\$expr\\$")
o=s.indexOf("\\$method\\$")
n=s.indexOf("\\$receiver\\$")
return new A.nz(a.replace(new RegExp("\\\\\\$arguments\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$argumentsExpr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$expr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$method\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$receiver\\\\\\$","g"),"((?:x|[^x])*)"),r,q,p,o,n)},
nA(a){return function($expr$){var $argumentsExpr$="$arguments$"
try{$expr$.$method$($argumentsExpr$)}catch(s){return s.message}}(a)},
G2(a){return function($expr$){try{$expr$.$method$}catch(s){return s.message}}(a)},
El(a,b){var s=b==null,r=s?null:b.method
return new A.ix(a,r,s?null:b.receiver)},
ae(a){var s
if(a==null)return new A.iN(a)
if(a instanceof A.fo){s=a.a
return A.dm(a,s==null?A.bj(s):s)}if(typeof a!=="object")return a
if("dartException" in a)return A.dm(a,a.dartException)
return A.Mf(a)},
dm(a,b){if(t.fz.b(b))if(b.$thrownJsError==null)b.$thrownJsError=a
return b},
Mf(a){var s,r,q,p,o,n,m,l,k,j,i,h,g
if(!("message" in a))return a
s=a.message
if("number" in a&&typeof a.number=="number"){r=a.number
q=r&65535
if((B.e.cj(r,16)&8191)===10)switch(q){case 438:return A.dm(a,A.El(A.a(s)+" (Error "+q+")",null))
case 445:case 5007:A.a(s)
return A.dm(a,new A.fH())}}if(a instanceof TypeError){p=$.HF()
o=$.HG()
n=$.HH()
m=$.HI()
l=$.HL()
k=$.HM()
j=$.HK()
$.HJ()
i=$.HO()
h=$.HN()
g=p.b1(s)
if(g!=null)return A.dm(a,A.El(A.n(s),g))
else{g=o.b1(s)
if(g!=null){g.method="call"
return A.dm(a,A.El(A.n(s),g))}else if(n.b1(s)!=null||m.b1(s)!=null||l.b1(s)!=null||k.b1(s)!=null||j.b1(s)!=null||m.b1(s)!=null||i.b1(s)!=null||h.b1(s)!=null){A.n(s)
return A.dm(a,new A.fH())}}return A.dm(a,new A.jg(typeof s=="string"?s:""))}if(a instanceof RangeError){if(typeof s=="string"&&s.indexOf("call stack")!==-1)return new A.fS()
s=function(b){try{return String(b)}catch(f){}return null}(a)
return A.dm(a,new A.bQ(!1,null,null,typeof s=="string"?s.replace(/^RangeError:\s*/,""):s))}if(typeof InternalError=="function"&&a instanceof InternalError)if(typeof s=="string"&&s==="too much recursion")return new A.fS()
return a},
b6(a){var s
if(a instanceof A.fo)return a.b
if(a==null)return new A.hx(a)
s=a.$cachedTrace
if(s!=null)return s
s=new A.hx(a)
if(typeof a==="object")a.$cachedTrace=s
return s},
dk(a){if(a==null)return J.b8(a)
if(typeof a=="object")return A.eu(a)
return J.b8(a)},
Mx(a){if(typeof a=="number")return B.f.gN(a)
if(a instanceof A.hC)return A.eu(a)
if(a instanceof A.aU)return a.gN(a)
if(a instanceof A.fV)return a.gN(0)
return A.dk(a)},
Hg(a,b){var s,r,q,p=a.length
for(s=0;s<p;s=q){r=s+1
q=r+1
b.j(0,a[s],a[r])}return b},
ML(a,b){var s,r=a.length
for(s=0;s<r;++s)b.t(0,a[s])
return b},
LD(a,b,c,d,e,f){t.d.a(a)
switch(A.I(b)){case 0:return a.$0()
case 1:return a.$1(c)
case 2:return a.$2(c,d)
case 3:return a.$3(c,d,e)
case 4:return a.$4(c,d,e,f)}throw A.l(new A.jI("Unsupported number of arguments for wrapped closure"))},
e6(a,b){var s=a.$identity
if(!!s)return s
s=A.My(a,b)
a.$identity=s
return s},
My(a,b){var s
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
return function(c,d,e){return function(f,g,h,i){return e(c,d,f,g,h,i)}}(a,b,A.LD)},
Iv(a2){var s,r,q,p,o,n,m,l,k,j,i=a2.co,h=a2.iS,g=a2.iI,f=a2.nDA,e=a2.aI,d=a2.fs,c=a2.cs,b=d[0],a=c[0],a0=i[b],a1=a2.fT
a1.toString
s=h?Object.create(new A.j7().constructor.prototype):Object.create(new A.ee(null,null).constructor.prototype)
s.$initialize=s.constructor
r=h?function static_tear_off(){this.$initialize()}:function tear_off(a3,a4){this.$initialize(a3,a4)}
s.constructor=r
r.prototype=s
s.$_name=b
s.$_target=a0
q=!h
if(q)p=A.Fu(b,a0,g,f)
else{s.$static_name=b
p=a0}s.$S=A.Ir(a1,h,g)
s[a]=p
for(o=p,n=1;n<d.length;++n){m=d[n]
if(typeof m=="string"){l=i[m]
k=m
m=l}else k=""
j=c[n]
if(j!=null){if(q)m=A.Fu(k,m,g,f)
s[j]=m}if(n===e)o=m}s.$C=o
s.$R=a2.rC
s.$D=a2.dV
return r},
Ir(a,b,c){if(typeof a=="number")return a
if(typeof a=="string"){if(b)throw A.l("Cannot compute signature for static tearoff.")
return function(d,e){return function(){return e(this,d)}}(a,A.In)}throw A.l("Error in functionType of tearoff")},
Is(a,b,c,d){var s=A.Fs
switch(b?-1:a){case 0:return function(e,f){return function(){return f(this)[e]()}}(c,s)
case 1:return function(e,f){return function(g){return f(this)[e](g)}}(c,s)
case 2:return function(e,f){return function(g,h){return f(this)[e](g,h)}}(c,s)
case 3:return function(e,f){return function(g,h,i){return f(this)[e](g,h,i)}}(c,s)
case 4:return function(e,f){return function(g,h,i,j){return f(this)[e](g,h,i,j)}}(c,s)
case 5:return function(e,f){return function(g,h,i,j,k){return f(this)[e](g,h,i,j,k)}}(c,s)
default:return function(e,f){return function(){return e.apply(f(this),arguments)}}(d,s)}},
Fu(a,b,c,d){if(c)return A.Iu(a,b,d)
return A.Is(b.length,d,a,b)},
It(a,b,c,d){var s=A.Fs,r=A.Io
switch(b?-1:a){case 0:throw A.l(new A.iY("Intercepted function with no arguments."))
case 1:return function(e,f,g){return function(){return f(this)[e](g(this))}}(c,r,s)
case 2:return function(e,f,g){return function(h){return f(this)[e](g(this),h)}}(c,r,s)
case 3:return function(e,f,g){return function(h,i){return f(this)[e](g(this),h,i)}}(c,r,s)
case 4:return function(e,f,g){return function(h,i,j){return f(this)[e](g(this),h,i,j)}}(c,r,s)
case 5:return function(e,f,g){return function(h,i,j,k){return f(this)[e](g(this),h,i,j,k)}}(c,r,s)
case 6:return function(e,f,g){return function(h,i,j,k,l){return f(this)[e](g(this),h,i,j,k,l)}}(c,r,s)
default:return function(e,f,g){return function(){var q=[g(this)]
Array.prototype.push.apply(q,arguments)
return e.apply(f(this),q)}}(d,r,s)}},
Iu(a,b,c){var s,r
if($.Fq==null)$.Fq=A.Fp("interceptor")
if($.Fr==null)$.Fr=A.Fp("receiver")
s=b.length
r=A.It(s,c,a,b)
return r},
ES(a){return A.Iv(a)},
In(a,b){return A.hH(v.typeUniverse,A.aM(a.a),b)},
Fs(a){return a.a},
Io(a){return a.b},
Fp(a){var s,r,q,p=new A.ee("receiver","interceptor"),o=Object.getOwnPropertyNames(p)
o.$flags=1
s=o
for(o=s.length,r=0;r<o;++r){q=s[r]
if(p[q]===a)return q}throw A.l(A.ak("Field name "+a+" not found.",null))},
Dw(a){return v.getIsolateTag(a)},
f6(){return v.G},
Oa(a,b,c){Object.defineProperty(a,b,{value:c,enumerable:false,writable:true,configurable:true})},
N1(a){var s,r,q,p,o,n=A.n($.Hi.$1(a)),m=$.Df[n]
if(m!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}s=$.DD[n]
if(s!=null)return s
r=v.interceptorsByTag[n]
if(r==null){q=A.a8($.H5.$2(a,n))
if(q!=null){m=$.Df[q]
if(m!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}s=$.DD[q]
if(s!=null)return s
r=v.interceptorsByTag[q]
n=q}}if(r==null)return null
s=r.prototype
p=n[0]
if(p==="!"){m=A.DG(s)
$.Df[n]=m
Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}if(p==="~"){$.DD[n]=s
return s}if(p==="-"){o=A.DG(s)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:o,enumerable:false,writable:true,configurable:true})
return o.i}if(p==="+")return A.Hp(a,s)
if(p==="*")throw A.l(A.G3(n))
if(v.leafTags[n]===true){o=A.DG(s)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:o,enumerable:false,writable:true,configurable:true})
return o.i}else return A.Hp(a,s)},
Hp(a,b){var s=Object.getPrototypeOf(a)
Object.defineProperty(s,v.dispatchPropertyName,{value:J.F1(b,s,null,null),enumerable:false,writable:true,configurable:true})
return b},
DG(a){return J.F1(a,!1,null,!!a.$ibv)},
N3(a,b,c){var s=b.prototype
if(v.leafTags[a]===true)return A.DG(s)
else return J.F1(s,c,null,null)},
MW(){if(!0===$.F_)return
$.F_=!0
A.MX()},
MX(){var s,r,q,p,o,n,m,l
$.Df=Object.create(null)
$.DD=Object.create(null)
A.MV()
s=v.interceptorsByTag
r=Object.getOwnPropertyNames(s)
if(typeof window!="undefined"){window
q=function(){}
for(p=0;p<r.length;++p){o=r[p]
n=$.Hr.$1(o)
if(n!=null){m=A.N3(o,s[o],n)
if(m!=null){Object.defineProperty(n,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
q.prototype=n}}}}for(p=0;p<r.length;++p){o=r[p]
if(/^[A-Za-z_]/.test(o)){l=s[o]
s["!"+o]=l
s["~"+o]=l
s["-"+o]=l
s["+"+o]=l
s["*"+o]=l}}},
MV(){var s,r,q,p,o,n,m=B.b_()
m=A.f_(B.b0,A.f_(B.b1,A.f_(B.an,A.f_(B.an,A.f_(B.b2,A.f_(B.b3,A.f_(B.b4(B.am),m)))))))
if(typeof dartNativeDispatchHooksTransformer!="undefined"){s=dartNativeDispatchHooksTransformer
if(typeof s=="function")s=[s]
if(Array.isArray(s))for(r=0;r<s.length;++r){q=s[r]
if(typeof q=="function")m=q(m)||m}}p=m.getTag
o=m.getUnknownTag
n=m.prototypeForTag
$.Hi=new A.DA(p)
$.H5=new A.DB(o)
$.Hr=new A.DC(n)},
f_(a,b){return a(b)||b},
KF(a,b){var s,r
for(s=0;s<a.length;++s){r=a[s]
if(!(s<b.length))return A.i(b,s)
if(!J.j(r,b[s]))return!1}return!0},
MF(a,b){var s=b.length,r=v.rttc[""+s+";"+a]
if(r==null)return null
if(s===0)return r
if(s===r.length)return r.apply(null,b)
return r(b)},
Ej(a,b,c,d,e,f){var s=b?"m":"",r=c?"":"i",q=d?"u":"",p=e?"s":"",o=function(g,h){try{return new RegExp(g,h)}catch(n){return n}}(a,s+r+q+p+f)
if(o instanceof RegExp)return o
throw A.l(A.aF("Illegal RegExp pattern ("+String(o)+")",a,null))},
Nc(a,b,c){var s
if(typeof b=="string")return a.indexOf(b,c)>=0
else if(b instanceof A.ca){s=B.a.M(a,c)
return b.b.test(s)}else return!J.km(b,B.a.M(a,c)).gL(0)},
EW(a){if(a.indexOf("$",0)>=0)return a.replace(/\$/g,"$$$$")
return a},
Nh(a,b,c,d){var s=b.eb(a,d)
if(s==null)return a
return A.F7(a,s.b.index,s.gH(),c)},
F3(a){if(/[[\]{}()*+?.\\^$|]/.test(a))return a.replace(/[[\]{}()*+?.\\^$|]/g,"\\$&")
return a},
a3(a,b,c){var s
if(typeof b=="string")return A.Ng(a,b,c)
if(b instanceof A.ca){s=b.gfN()
s.lastIndex=0
return a.replace(s,A.EW(c))}return A.Ne(a,b,c)},
Ne(a,b,c){var s,r,q,p
for(s=J.km(b,a),s=s.gD(s),r=0,q="";s.l();){p=s.gq()
q=q+a.substring(r,p.gK())+c
r=p.gH()}s=q+a.substring(r)
return s.charCodeAt(0)==0?s:s},
Ng(a,b,c){var s,r,q
if(b===""){if(a==="")return c
s=a.length
for(r=c,q=0;q<s;++q)r=r+a[q]+c
return r.charCodeAt(0)==0?r:r}if(a.indexOf(b,0)<0)return a
if(a.length<500||c.indexOf("$",0)>=0)return a.split(b).join(c)
return a.replace(new RegExp(A.F3(b),"g"),A.EW(c))},
LU(a){var s=a.h(0,0)
s.toString
return s},
EQ(a){return a},
f7(a,b,c,d){var s,r,q,p
if(c==null)c=A.LR()
if(typeof b=="string")return A.Nf(a,b,c,A.LS())
for(s=J.km(b,a),s=s.gD(s),r=0,q="";s.l();){p=s.gq()
q=q+A.a(A.EQ(B.a.A(a,r,p.gK())))+A.a(c.$1(p))
r=p.gH()}s=q+A.a(A.EQ(B.a.M(a,r)))
return s.charCodeAt(0)==0?s:s},
Nd(a,b,c){var s,r,q,p=a.length,o=A.a(c.$1(""))
for(s=0;s<p;){o+=A.a(b.$1(new A.cO(s,"")))
if((a.charCodeAt(s)&4294966272)===55296&&p>s+1){r=s+1
if(!(r<p))return A.i(a,r)
if((a.charCodeAt(r)&4294966272)===56320){q=s+2
o+=A.a(c.$1(B.a.A(a,s,q)))
s=q
continue}}o+=A.a(c.$1(a[s]));++s}o=o+A.a(b.$1(new A.cO(s,"")))+A.a(c.$1(""))
return o.charCodeAt(0)==0?o:o},
Nf(a,b,c,d){var s,r,q,p,o=b.length
if(o===0)return A.Nd(a,c,d)
s=a.length
for(r=0,q="";r<s;){p=a.indexOf(b,r)
if(p===-1)break
q=q+A.a(d.$1(B.a.A(a,r,p)))+A.a(c.$1(new A.cO(p,b)))
r=p+o}q+=A.a(d.$1(B.a.M(a,r)))
return q.charCodeAt(0)==0?q:q},
f8(a,b,c,d){var s,r,q,p
if(typeof b=="string"){s=a.indexOf(b,d)
if(s<0)return a
return A.F7(a,s,s+b.length,c)}if(b instanceof A.ca)return d===0?a.replace(b.b,A.EW(c)):A.Nh(a,b,c,d)
r=J.I4(b,a,d)
q=r.gD(r)
if(!q.l())return a
p=q.gq()
return B.a.bp(a,p.gK(),p.gH(),c)},
F7(a,b,c,d){return a.substring(0,b)+d+a.substring(c)},
C:function C(a,b){this.a=a
this.b=b},
as:function as(a,b,c){this.a=a
this.b=b
this.c=c},
eQ:function eQ(a,b,c){this.a=a
this.b=b
this.c=c},
eR:function eR(a,b,c){this.a=a
this.b=b
this.c=c},
ck:function ck(a){this.a=a},
eS:function eS(a){this.a=a},
cl:function cl(a){this.a=a},
df:function df(a){this.a=a},
ht:function ht(a){this.a=a},
eh:function eh(){},
a9:function a9(a,b,c){this.a=a
this.b=b
this.$ti=c},
hh:function hh(a,b){this.a=a
this.$ti=b},
e1:function e1(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
cw:function cw(a,b){this.a=a
this.$ti=b},
fj:function fj(){},
du:function du(a,b,c){this.a=a
this.b=b
this.$ti=c},
is:function is(){},
cz:function cz(a,b){this.a=a
this.$ti=b},
ni:function ni(a){this.a=a},
fO:function fO(){},
nz:function nz(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
fH:function fH(){},
ix:function ix(a,b,c){this.a=a
this.b=b
this.c=c},
jg:function jg(a){this.a=a},
iN:function iN(a){this.a=a},
fo:function fo(a,b){this.a=a
this.b=b},
hx:function hx(a){this.a=a
this.b=null},
bc:function bc(){},
i8:function i8(){},
i9:function i9(){},
jd:function jd(){},
j7:function j7(){},
ee:function ee(a,b){this.a=a
this.b=b},
iY:function iY(a){this.a=a},
be:function be(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
mW:function mW(a){this.a=a},
n0:function n0(a,b){var _=this
_.a=a
_.b=b
_.d=_.c=null},
aX:function aX(a,b){this.a=a
this.$ti=b},
dG:function dG(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
bW:function bW(a,b){this.a=a
this.$ti=b},
bw:function bw(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
aH:function aH(a,b){this.a=a
this.$ti=b},
dF:function dF(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
fv:function fv(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
fu:function fu(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
DA:function DA(a){this.a=a},
DB:function DB(a){this.a=a},
DC:function DC(a){this.a=a},
aU:function aU(){},
eP:function eP(){},
de:function de(){},
cj:function cj(){},
ca:function ca(a,b){var _=this
_.a=a
_.b=b
_.e=_.d=_.c=null},
eO:function eO(a){this.b=a},
jn:function jn(a,b,c){this.a=a
this.b=b
this.c=c},
cT:function cT(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=null},
cO:function cO(a,b){this.a=a
this.c=b},
k1:function k1(a,b,c){this.a=a
this.b=b
this.c=c},
k2:function k2(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=null},
Ni(a){throw A.aE(A.FI(a),new Error())},
cp(){throw A.aE(A.IK(""),new Error())},
hT(){throw A.aE(A.IJ(""),new Error())},
Hv(){throw A.aE(A.FI(""),new Error())},
Eu(){var s=new A.oA()
return s.b=s},
oA:function oA(){this.b=null},
Cj(a){var s,r,q
if(t.iy.b(a))return a
s=J.aa(a)
r=A.bf(s.gm(a),null,!1,t.z)
for(q=0;q<s.gm(a);++q)B.b.j(r,q,s.h(a,q))
return r},
IQ(a){return new Int8Array(a)},
IR(a){return new Uint8Array(a)},
Em(a,b,c){var s=new Uint8Array(a,b)
return s},
cW(a,b,c){if(a>>>0!==a||a>=c)throw A.l(A.kd(b,a))},
GN(a,b,c){var s
if(!(a>>>0!==a))if(b==null)s=a>c
else s=b>>>0!==b||a>b||b>c
else s=!0
if(s)throw A.l(A.MG(a,b,c))
if(b==null)return c
return b},
d5:function d5(){},
d4:function d4(){},
fD:function fD(){},
k7:function k7(a){this.a=a},
iE:function iE(){},
b_:function b_(){},
fC:function fC(){},
bx:function bx(){},
iF:function iF(){},
iG:function iG(){},
iH:function iH(){},
iI:function iI(){},
iJ:function iJ(){},
iK:function iK(){},
fE:function fE(){},
fF:function fF(){},
cD:function cD(){},
hm:function hm(){},
hn:function hn(){},
ho:function ho(){},
hp:function hp(){},
Eq(a,b){var s=b.c
return s==null?b.c=A.hF(a,"a4",[b.x]):s},
G_(a){var s=a.w
if(s===6||s===7)return A.G_(a.x)
return s===11||s===12},
J3(a){return a.as},
ke(a,b){var s,r=b.length
for(s=0;s<r;++s)if(!a[s].b(b[s]))return!1
return!0},
aA(a){return A.BP(v.typeUniverse,a,!1)},
MZ(a,b){var s,r,q,p,o
if(a==null)return null
s=b.y
r=a.Q
if(r==null)r=a.Q=new Map()
q=b.as
p=r.get(q)
if(p!=null)return p
o=A.di(v.typeUniverse,a.x,s,0)
r.set(q,o)
return o},
di(a1,a2,a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=a2.w
switch(a0){case 5:case 1:case 2:case 3:case 4:return a2
case 6:s=a2.x
r=A.di(a1,s,a3,a4)
if(r===s)return a2
return A.Gt(a1,r,!0)
case 7:s=a2.x
r=A.di(a1,s,a3,a4)
if(r===s)return a2
return A.Gs(a1,r,!0)
case 8:q=a2.y
p=A.eZ(a1,q,a3,a4)
if(p===q)return a2
return A.hF(a1,a2.x,p)
case 9:o=a2.x
n=A.di(a1,o,a3,a4)
m=a2.y
l=A.eZ(a1,m,a3,a4)
if(n===o&&l===m)return a2
return A.ED(a1,n,l)
case 10:k=a2.x
j=a2.y
i=A.eZ(a1,j,a3,a4)
if(i===j)return a2
return A.Gu(a1,k,i)
case 11:h=a2.x
g=A.di(a1,h,a3,a4)
f=a2.y
e=A.Mc(a1,f,a3,a4)
if(g===h&&e===f)return a2
return A.Gr(a1,g,e)
case 12:d=a2.y
a4+=d.length
c=A.eZ(a1,d,a3,a4)
o=a2.x
n=A.di(a1,o,a3,a4)
if(c===d&&n===o)return a2
return A.EE(a1,n,c,!0)
case 13:b=a2.x
if(b<a4)return a2
a=a3[b-a4]
if(a==null)return a2
return a
default:throw A.l(A.i1("Attempted to substitute unexpected RTI kind "+a0))}},
eZ(a,b,c,d){var s,r,q,p,o=b.length,n=A.BV(o)
for(s=!1,r=0;r<o;++r){q=b[r]
p=A.di(a,q,c,d)
if(p!==q)s=!0
n[r]=p}return s?n:b},
Md(a,b,c,d){var s,r,q,p,o,n,m=b.length,l=A.BV(m)
for(s=!1,r=0;r<m;r+=3){q=b[r]
p=b[r+1]
o=b[r+2]
n=A.di(a,o,c,d)
if(n!==o)s=!0
l.splice(r,3,q,p,n)}return s?l:b},
Mc(a,b,c,d){var s,r=b.a,q=A.eZ(a,r,c,d),p=b.b,o=A.eZ(a,p,c,d),n=b.c,m=A.Md(a,n,c,d)
if(q===r&&o===p&&m===n)return b
s=new A.jO()
s.a=q
s.b=o
s.c=m
return s},
c(a,b){a[v.arrayRti]=b
return a},
kc(a){var s=a.$S
if(s!=null){if(typeof s=="number")return A.MR(s)
return a.$S()}return null},
MY(a,b){var s
if(A.G_(b))if(a instanceof A.bc){s=A.kc(a)
if(s!=null)return s}return A.aM(a)},
aM(a){if(a instanceof A.E)return A.z(a)
if(Array.isArray(a))return A.D(a)
return A.EL(J.cn(a))},
D(a){var s=a[v.arrayRti],r=t.dG
if(s==null)return r
if(s.constructor!==r.constructor)return r
return s},
z(a){var s=a.$ti
return s!=null?s:A.EL(a)},
EL(a){var s=a.constructor,r=s.$ccache
if(r!=null)return r
return A.Lz(a,s)},
Lz(a,b){var s=a instanceof A.bc?Object.getPrototypeOf(Object.getPrototypeOf(a)).constructor:b,r=A.KU(v.typeUniverse,s.name)
b.$ccache=r
return r},
MR(a){var s,r=v.types,q=r[a]
if(typeof q=="string"){s=A.BP(v.typeUniverse,q,!1)
r[a]=s
return s}return q},
bO(a){return A.bm(A.z(a))},
EZ(a){var s=A.kc(a)
return A.bm(s==null?A.aM(a):s)},
ER(a){var s
if(a instanceof A.aU)return a.fI()
s=a instanceof A.bc?A.kc(a):null
if(s!=null)return s
if(t.aJ.b(a))return J.E7(a).a
if(Array.isArray(a))return A.D(a)
return A.aM(a)},
bm(a){var s=a.r
return s==null?a.r=new A.hC(a):s},
MJ(a,b){var s,r,q=b,p=q.length
if(p===0)return t.aK
if(0>=p)return A.i(q,0)
s=A.hH(v.typeUniverse,A.ER(q[0]),"@<0>")
for(r=1;r<p;++r){if(!(r<q.length))return A.i(q,r)
s=A.Gw(v.typeUniverse,s,A.ER(q[r]))}return A.hH(v.typeUniverse,s,a)},
bD(a){return A.bm(A.BP(v.typeUniverse,a,!1))},
Ly(a){var s=this
s.b=A.Ma(s)
return s.b(a)},
Ma(a){var s,r,q,p,o
if(a===t.K)return A.LJ
if(A.e9(a))return A.LN
s=a.w
if(s===6)return A.Lt
if(s===1)return A.GV
if(s===7)return A.LE
r=A.M9(a)
if(r!=null)return r
if(s===8){q=a.x
if(a.y.every(A.e9)){a.f="$i"+q
if(q==="F")return A.LH
if(a===t.m)return A.LG
return A.LM}}else if(s===10){p=A.MF(a.x,a.y)
o=p==null?A.GV:p
return o==null?A.bj(o):o}return A.Lr},
M9(a){if(a.w===8){if(a===t.S)return A.cX
if(a===t.c||a===t.n)return A.LI
if(a===t.N)return A.LL
if(a===t.y)return A.eW}return null},
Lx(a){var s=this,r=A.Lq
if(A.e9(s))r=A.L7
else if(s===t.K)r=A.bj
else if(A.f4(s)){r=A.Ls
if(s===t.aV)r=A.dh
else if(s===t.u)r=A.a8
else if(s===t.o9)r=A.GM
else if(s===t.ae)r=A.aw
else if(s===t.jX)r=A.L6
else if(s===t.mU)r=A.L}else if(s===t.S)r=A.I
else if(s===t.N)r=A.n
else if(s===t.y)r=A.ad
else if(s===t.n)r=A.aJ
else if(s===t.c)r=A.aO
else if(s===t.m)r=A.m
s.a=r
return s.a(a)},
Lr(a){var s=this
if(a==null)return A.f4(s)
return A.Hk(v.typeUniverse,A.MY(a,s),s)},
Lt(a){if(a==null)return!0
return this.x.b(a)},
LM(a){var s,r=this
if(a==null)return A.f4(r)
s=r.f
if(a instanceof A.E)return!!a[s]
return!!J.cn(a)[s]},
LH(a){var s,r=this
if(a==null)return A.f4(r)
if(typeof a!="object")return!1
if(Array.isArray(a))return!0
s=r.f
if(a instanceof A.E)return!!a[s]
return!!J.cn(a)[s]},
LG(a){var s=this
if(a==null)return!1
if(typeof a=="object"){if(a instanceof A.E)return!!a[s.f]
return!0}if(typeof a=="function")return!0
return!1},
GU(a){if(typeof a=="object"){if(a instanceof A.E)return t.m.b(a)
return!0}if(typeof a=="function")return!0
return!1},
Lq(a){var s=this
if(a==null){if(A.f4(s))return a}else if(s.b(a))return a
throw A.aE(A.GP(a,s),new Error())},
Ls(a){var s=this
if(a==null||s.b(a))return a
throw A.aE(A.GP(a,s),new Error())},
GP(a,b){return new A.eU("TypeError: "+A.Ge(a,A.bl(b,null)))},
H9(a,b,c,d){if(A.Hk(v.typeUniverse,a,b))return a
throw A.aE(A.KM("The type argument '"+A.bl(a,null)+"' is not a subtype of the type variable bound '"+A.bl(b,null)+"' of type variable '"+c+"' in '"+d+"'."),new Error())},
Ge(a,b){return A.il(a)+": type '"+A.bl(A.ER(a),null)+"' is not a subtype of type '"+b+"'"},
KM(a){return new A.eU("TypeError: "+a)},
bN(a,b){return new A.eU("TypeError: "+A.Ge(a,b))},
LE(a){var s=this
return s.x.b(a)||A.Eq(v.typeUniverse,s).b(a)},
LJ(a){return a!=null},
bj(a){if(a!=null)return a
throw A.aE(A.bN(a,"Object"),new Error())},
LN(a){return!0},
L7(a){return a},
GV(a){return!1},
eW(a){return!0===a||!1===a},
ad(a){if(!0===a)return!0
if(!1===a)return!1
throw A.aE(A.bN(a,"bool"),new Error())},
GM(a){if(!0===a)return!0
if(!1===a)return!1
if(a==null)return a
throw A.aE(A.bN(a,"bool?"),new Error())},
aO(a){if(typeof a=="number")return a
throw A.aE(A.bN(a,"double"),new Error())},
L6(a){if(typeof a=="number")return a
if(a==null)return a
throw A.aE(A.bN(a,"double?"),new Error())},
cX(a){return typeof a=="number"&&Math.floor(a)===a},
I(a){if(typeof a=="number"&&Math.floor(a)===a)return a
throw A.aE(A.bN(a,"int"),new Error())},
dh(a){if(typeof a=="number"&&Math.floor(a)===a)return a
if(a==null)return a
throw A.aE(A.bN(a,"int?"),new Error())},
LI(a){return typeof a=="number"},
aJ(a){if(typeof a=="number")return a
throw A.aE(A.bN(a,"num"),new Error())},
aw(a){if(typeof a=="number")return a
if(a==null)return a
throw A.aE(A.bN(a,"num?"),new Error())},
LL(a){return typeof a=="string"},
n(a){if(typeof a=="string")return a
throw A.aE(A.bN(a,"String"),new Error())},
a8(a){if(typeof a=="string")return a
if(a==null)return a
throw A.aE(A.bN(a,"String?"),new Error())},
m(a){if(A.GU(a))return a
throw A.aE(A.bN(a,"JSObject"),new Error())},
L(a){if(a==null)return a
if(A.GU(a))return a
throw A.aE(A.bN(a,"JSObject?"),new Error())},
H_(a,b){var s,r,q
for(s="",r="",q=0;q<a.length;++q,r=", ")s+=r+A.bl(a[q],b)
return s},
M3(a,b){var s,r,q,p,o,n,m=a.x,l=a.y
if(""===m)return"("+A.H_(l,b)+")"
s=l.length
r=m.split(",")
q=r.length-s
for(p="(",o="",n=0;n<s;++n,o=", "){p+=o
if(q===0)p+="{"
p+=A.bl(l[n],b)
if(q>=0)p+=" "+r[q];++q}return p+"})"},
GR(a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=", ",a2=null
if(a5!=null){s=a5.length
if(a4==null)a4=A.c([],t.s)
else a2=a4.length
r=a4.length
for(q=s;q>0;--q)B.b.t(a4,"T"+(r+q))
for(p=t.X,o="<",n="",q=0;q<s;++q,n=a1){m=a4.length
l=m-1-q
if(!(l>=0))return A.i(a4,l)
o=o+n+a4[l]
k=a5[q]
j=k.w
if(!(j===2||j===3||j===4||j===5||k===p))o+=" extends "+A.bl(k,a4)}o+=">"}else o=""
p=a3.x
i=a3.y
h=i.a
g=h.length
f=i.b
e=f.length
d=i.c
c=d.length
b=A.bl(p,a4)
for(a="",a0="",q=0;q<g;++q,a0=a1)a+=a0+A.bl(h[q],a4)
if(e>0){a+=a0+"["
for(a0="",q=0;q<e;++q,a0=a1)a+=a0+A.bl(f[q],a4)
a+="]"}if(c>0){a+=a0+"{"
for(a0="",q=0;q<c;q+=3,a0=a1){a+=a0
if(d[q+1])a+="required "
a+=A.bl(d[q+2],a4)+" "+d[q]}a+="}"}if(a2!=null){a4.toString
a4.length=a2}return o+"("+a+") => "+b},
bl(a,b){var s,r,q,p,o,n,m,l=a.w
if(l===5)return"erased"
if(l===2)return"dynamic"
if(l===3)return"void"
if(l===1)return"Never"
if(l===4)return"any"
if(l===6){s=a.x
r=A.bl(s,b)
q=s.w
return(q===11||q===12?"("+r+")":r)+"?"}if(l===7)return"FutureOr<"+A.bl(a.x,b)+">"
if(l===8){p=A.Me(a.x)
o=a.y
return o.length>0?p+("<"+A.H_(o,b)+">"):p}if(l===10)return A.M3(a,b)
if(l===11)return A.GR(a,b,null)
if(l===12)return A.GR(a.x,b,a.y)
if(l===13){n=a.x
m=b.length
n=m-1-n
if(!(n>=0&&n<m))return A.i(b,n)
return b[n]}return"?"},
Me(a){var s=A.Hx(a)
if(s!=null)return s
return"minified:"+a},
KV(a,b){var s=a.tR[b]
while(typeof s=="string")s=a.tR[s]
return s},
KU(a,b){var s,r,q,p,o,n=a.eT,m=n[b]
if(m==null)return A.BP(a,b,!1)
else if(typeof m=="number"){s=m
r=A.hG(a,5,"#")
q=A.BV(s)
for(p=0;p<s;++p)q[p]=r
o=A.hF(a,b,q)
n[b]=o
return o}else return m},
KT(a,b){return A.GJ(a.tR,b)},
KS(a,b){return A.GJ(a.eT,b)},
BP(a,b,c){var s,r=a.eC,q=r.get(b)
if(q!=null)return q
s=A.Gv(a,null,b,!1)
r.set(b,s)
return s},
hH(a,b,c){var s,r,q=b.z
if(q==null)q=b.z=new Map()
s=q.get(c)
if(s!=null)return s
r=A.Gv(a,b,c,!0)
q.set(c,r)
return r},
Gw(a,b,c){var s,r,q,p=b.Q
if(p==null)p=b.Q=new Map()
s=c.as
r=p.get(s)
if(r!=null)return r
q=A.ED(a,b,c.w===9?c.y:[c])
p.set(s,q)
return q},
Gv(a,b,c,d){return A.Kz(A.Kt(a,b,c,d))},
dg(a,b){b.a=A.Lx
b.b=A.Ly
return b},
hG(a,b,c){var s,r,q=a.eC.get(c)
if(q!=null)return q
s=new A.bY(null,null)
s.w=b
s.as=c
r=A.dg(a,s)
a.eC.set(c,r)
return r},
Gt(a,b,c){var s,r=b.as+"?",q=a.eC.get(r)
if(q!=null)return q
s=A.KQ(a,b,r,c)
a.eC.set(r,s)
return s},
KQ(a,b,c,d){var s,r,q
if(d){s=b.w
r=!0
if(!A.e9(b))if(!(b===t.b||b===t.D))if(s!==6)r=s===7&&A.f4(b.x)
if(r)return b
else if(s===1)return t.b}q=new A.bY(null,null)
q.w=6
q.x=b
q.as=c
return A.dg(a,q)},
Gs(a,b,c){var s,r=b.as+"/",q=a.eC.get(r)
if(q!=null)return q
s=A.KO(a,b,r,c)
a.eC.set(r,s)
return s},
KO(a,b,c,d){var s,r
if(d){s=b.w
if(A.e9(b)||b===t.K)return b
else if(s===1)return A.hF(a,"a4",[b])
else if(b===t.b||b===t.D)return t.gK}r=new A.bY(null,null)
r.w=7
r.x=b
r.as=c
return A.dg(a,r)},
KR(a,b){var s,r,q=""+b+"^",p=a.eC.get(q)
if(p!=null)return p
s=new A.bY(null,null)
s.w=13
s.x=b
s.as=q
r=A.dg(a,s)
a.eC.set(q,r)
return r},
hE(a){var s,r,q,p=a.length
for(s="",r="",q=0;q<p;++q,r=",")s+=r+a[q].as
return s},
KN(a){var s,r,q,p,o,n=a.length
for(s="",r="",q=0;q<n;q+=3,r=","){p=a[q]
o=a[q+1]?"!":":"
s+=r+p+o+a[q+2].as}return s},
hF(a,b,c){var s,r,q,p=b
if(c.length>0)p+="<"+A.hE(c)+">"
s=a.eC.get(p)
if(s!=null)return s
r=new A.bY(null,null)
r.w=8
r.x=b
r.y=c
if(c.length>0)r.c=c[0]
r.as=p
q=A.dg(a,r)
a.eC.set(p,q)
return q},
ED(a,b,c){var s,r,q,p,o,n
if(b.w===9){s=b.x
r=b.y.concat(c)}else{r=c
s=b}q=s.as+(";<"+A.hE(r)+">")
p=a.eC.get(q)
if(p!=null)return p
o=new A.bY(null,null)
o.w=9
o.x=s
o.y=r
o.as=q
n=A.dg(a,o)
a.eC.set(q,n)
return n},
Gu(a,b,c){var s,r,q="+"+(b+"("+A.hE(c)+")"),p=a.eC.get(q)
if(p!=null)return p
s=new A.bY(null,null)
s.w=10
s.x=b
s.y=c
s.as=q
r=A.dg(a,s)
a.eC.set(q,r)
return r},
Gr(a,b,c){var s,r,q,p,o,n=b.as,m=c.a,l=m.length,k=c.b,j=k.length,i=c.c,h=i.length,g="("+A.hE(m)
if(j>0){s=l>0?",":""
g+=s+"["+A.hE(k)+"]"}if(h>0){s=l>0?",":""
g+=s+"{"+A.KN(i)+"}"}r=n+(g+")")
q=a.eC.get(r)
if(q!=null)return q
p=new A.bY(null,null)
p.w=11
p.x=b
p.y=c
p.as=r
o=A.dg(a,p)
a.eC.set(r,o)
return o},
EE(a,b,c,d){var s,r=b.as+("<"+A.hE(c)+">"),q=a.eC.get(r)
if(q!=null)return q
s=A.KP(a,b,c,r,d)
a.eC.set(r,s)
return s},
KP(a,b,c,d,e){var s,r,q,p,o,n,m,l
if(e){s=c.length
r=A.BV(s)
for(q=0,p=0;p<s;++p){o=c[p]
if(o.w===1){r[p]=o;++q}}if(q>0){n=A.di(a,b,r,0)
m=A.eZ(a,c,r,0)
return A.EE(a,n,m,c!==m)}}l=new A.bY(null,null)
l.w=12
l.x=b
l.y=c
l.as=d
return A.dg(a,l)},
Kt(a,b,c,d){return{u:a,e:b,r:c,s:[],p:0,n:d}},
Kz(a){var s,r,q,p,o,n,m,l=a.r,k=a.s
for(s=l.length,r=0;r<s;){q=l.charCodeAt(r)
if(q>=48&&q<=57)r=A.Kv(r+1,q,l,k)
else if((((q|32)>>>0)-97&65535)<26||q===95||q===36||q===124)r=A.Gn(a,r,l,k,!1)
else if(q===46)r=A.Gn(a,r,l,k,!0)
else{++r
switch(q){case 44:break
case 58:k.push(!1)
break
case 33:k.push(!0)
break
case 59:k.push(A.e3(a.u,a.e,k.pop()))
break
case 94:k.push(A.KR(a.u,k.pop()))
break
case 35:k.push(A.hG(a.u,5,"#"))
break
case 64:k.push(A.hG(a.u,2,"@"))
break
case 126:k.push(A.hG(a.u,3,"~"))
break
case 60:k.push(a.p)
a.p=k.length
break
case 62:A.Kx(a,k)
break
case 38:A.Kw(a,k)
break
case 63:p=a.u
k.push(A.Gt(p,A.e3(p,a.e,k.pop()),a.n))
break
case 47:p=a.u
k.push(A.Gs(p,A.e3(p,a.e,k.pop()),a.n))
break
case 40:k.push(-3)
k.push(a.p)
a.p=k.length
break
case 41:A.Ku(a,k)
break
case 91:k.push(a.p)
a.p=k.length
break
case 93:o=k.splice(a.p)
A.Go(a.u,a.e,o)
a.p=k.pop()
k.push(o)
k.push(-1)
break
case 123:k.push(a.p)
a.p=k.length
break
case 125:o=k.splice(a.p)
A.KA(a.u,a.e,o)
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
return A.e3(a.u,a.e,m)},
Kv(a,b,c,d){var s,r,q=b-48
for(s=c.length;a<s;++a){r=c.charCodeAt(a)
if(!(r>=48&&r<=57))break
q=q*10+(r-48)}d.push(q)
return a},
Gn(a,b,c,d,e){var s,r,q,p,o,n,m=b+1
for(s=c.length;m<s;++m){r=c.charCodeAt(m)
if(r===46){if(e)break
e=!0}else{if(!((((r|32)>>>0)-97&65535)<26||r===95||r===36||r===124))q=r>=48&&r<=57
else q=!0
if(!q)break}}p=c.substring(b,m)
if(e){s=a.u
o=a.e
if(o.w===9)o=o.x
n=A.KV(s,o.x)[p]
if(n==null)A.Z('No "'+p+'" in "'+A.J3(o)+'"')
d.push(A.hH(s,o,n))}else d.push(p)
return m},
Kx(a,b){var s,r=a.u,q=A.Gm(a,b),p=b.pop()
if(typeof p=="string")b.push(A.hF(r,p,q))
else{s=A.e3(r,a.e,p)
switch(s.w){case 11:b.push(A.EE(r,s,q,a.n))
break
default:b.push(A.ED(r,s,q))
break}}},
Ku(a,b){var s,r,q,p=a.u,o=b.pop(),n=null,m=null
if(typeof o=="number")switch(o){case-1:n=b.pop()
break
case-2:m=b.pop()
break
default:b.push(o)
break}else b.push(o)
s=A.Gm(a,b)
o=b.pop()
switch(o){case-3:o=b.pop()
if(n==null)n=p.sEA
if(m==null)m=p.sEA
r=A.e3(p,a.e,o)
q=new A.jO()
q.a=s
q.b=n
q.c=m
b.push(A.Gr(p,r,q))
return
case-4:b.push(A.Gu(p,b.pop(),s))
return
default:throw A.l(A.i1("Unexpected state under `()`: "+A.a(o)))}},
Kw(a,b){var s=b.pop()
if(0===s){b.push(A.hG(a.u,1,"0&"))
return}if(1===s){b.push(A.hG(a.u,4,"1&"))
return}throw A.l(A.i1("Unexpected extended operation "+A.a(s)))},
Gm(a,b){var s=b.splice(a.p)
A.Go(a.u,a.e,s)
a.p=b.pop()
return s},
e3(a,b,c){if(typeof c=="string")return A.hF(a,c,a.sEA)
else if(typeof c=="number"){b.toString
return A.Ky(a,b,c)}else return c},
Go(a,b,c){var s,r=c.length
for(s=0;s<r;++s)c[s]=A.e3(a,b,c[s])},
KA(a,b,c){var s,r=c.length
for(s=2;s<r;s+=3)c[s]=A.e3(a,b,c[s])},
Ky(a,b,c){var s,r,q=b.w
if(q===9){if(c===0)return b.x
s=b.y
r=s.length
if(c<=r)return s[c-1]
c-=r
b=b.x
q=b.w}else if(c===0)return b
if(q!==8)throw A.l(A.i1("Indexed base must be an interface type"))
s=b.y
if(c<=s.length)return s[c-1]
throw A.l(A.i1("Bad index "+c+" for "+b.n(0)))},
Hk(a,b,c){var s,r=b.d
if(r==null)r=b.d=new Map()
s=r.get(c)
if(s==null){s=A.aL(a,b,null,c,null)
r.set(c,s)}return s},
aL(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j,i
if(b===d)return!0
if(A.e9(d))return!0
s=b.w
if(s===4)return!0
if(A.e9(b))return!1
if(b.w===1)return!0
r=s===13
if(r)if(A.aL(a,c[b.x],c,d,e))return!0
q=d.w
p=t.b
if(b===p||b===t.D){if(q===7)return A.aL(a,b,c,d.x,e)
return d===p||d===t.D||q===6}if(d===t.K){if(s===7)return A.aL(a,b.x,c,d,e)
return s!==6}if(s===7){if(!A.aL(a,b.x,c,d,e))return!1
return A.aL(a,A.Eq(a,b),c,d,e)}if(s===6)return A.aL(a,p,c,d,e)&&A.aL(a,b.x,c,d,e)
if(q===7){if(A.aL(a,b,c,d.x,e))return!0
return A.aL(a,b,c,A.Eq(a,d),e)}if(q===6)return A.aL(a,b,c,p,e)||A.aL(a,b,c,d.x,e)
if(r)return!1
p=s!==11
if((!p||s===12)&&d===t.d)return!0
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
if(!A.aL(a,j,c,i,e)||!A.aL(a,i,e,j,c))return!1}return A.GT(a,b.x,c,d.x,e)}if(q===11){if(b===t.U)return!0
if(p)return!1
return A.GT(a,b,c,d,e)}if(s===8){if(q!==8)return!1
return A.LF(a,b,c,d,e)}if(o&&q===10)return A.LK(a,b,c,d,e)
return!1},
GT(a3,a4,a5,a6,a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2
if(!A.aL(a3,a4.x,a5,a6.x,a7))return!1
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
if(!A.aL(a3,p[h],a7,g,a5))return!1}for(h=0;h<m;++h){g=l[h]
if(!A.aL(a3,p[o+h],a7,g,a5))return!1}for(h=0;h<i;++h){g=l[m+h]
if(!A.aL(a3,k[h],a7,g,a5))return!1}f=s.c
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
if(!A.aL(a3,e[a+2],a7,g,a5))return!1
break}}while(b<d){if(f[b+1])return!1
b+=3}return!0},
LF(a,b,c,d,e){var s,r,q,p,o,n=b.x,m=d.x
while(n!==m){s=a.tR[n]
if(s==null)return!1
if(typeof s=="string"){n=s
continue}r=s[m]
if(r==null)return!1
q=r.length
p=q>0?new Array(q):v.typeUniverse.sEA
for(o=0;o<q;++o)p[o]=A.hH(a,b,r[o])
return A.GL(a,p,null,c,d.y,e)}return A.GL(a,b.y,null,c,d.y,e)},
GL(a,b,c,d,e,f){var s,r=b.length
for(s=0;s<r;++s)if(!A.aL(a,b[s],d,e[s],f))return!1
return!0},
LK(a,b,c,d,e){var s,r=b.y,q=d.y,p=r.length
if(p!==q.length)return!1
if(b.x!==d.x)return!1
for(s=0;s<p;++s)if(!A.aL(a,r[s],c,q[s],e))return!1
return!0},
f4(a){var s=a.w,r=!0
if(!(a===t.b||a===t.D))if(!A.e9(a))if(s!==6)r=s===7&&A.f4(a.x)
return r},
e9(a){var s=a.w
return s===2||s===3||s===4||s===5||a===t.X},
GJ(a,b){var s,r,q=Object.keys(b),p=q.length
for(s=0;s<p;++s){r=q[s]
a[r]=b[r]}},
BV(a){return a>0?new Array(a):v.typeUniverse.sEA},
bY:function bY(a,b){var _=this
_.a=a
_.b=b
_.r=_.f=_.d=_.c=null
_.w=0
_.as=_.Q=_.z=_.y=_.x=null},
jO:function jO(){this.c=this.b=this.a=null},
hC:function hC(a){this.a=a},
jH:function jH(){},
eU:function eU(a){this.a=a},
Jl(){var s,r,q
if(self.scheduleImmediate!=null)return A.Mi()
if(self.MutationObserver!=null&&self.document!=null){s={}
r=self.document.createElement("div")
q=self.document.createElement("span")
s.a=null
new self.MutationObserver(A.e6(new A.ok(s),1)).observe(r,{childList:true})
return new A.oj(s,r,q)}else if(self.setImmediate!=null)return A.Mj()
return A.Mk()},
Jm(a){self.scheduleImmediate(A.e6(new A.ol(t.M.a(a)),0))},
Jn(a){self.setImmediate(A.e6(new A.om(t.M.a(a)),0))},
Jo(a){A.G1(B.b9,t.M.a(a))},
G1(a,b){var s=B.e.a3(a.a,1000)
return A.KK(s<0?0:s,b)},
KK(a,b){var s=new A.hB(!0)
s.iD(a,b)
return s},
KL(a,b){var s=new A.hB(!1)
s.iE(a,b)
return s},
v(a){return new A.h0(new A.a_($.Y,a.i("a_<0>")),a.i("h0<0>"))},
u(a,b){a.$2(0,null)
b.b=!0
return b.a},
h(a,b){A.L8(a,b)},
t(a,b){b.aO(a)},
r(a,b){b.co(A.ae(a),A.b6(a))},
L8(a,b){var s,r,q=new A.C5(b),p=new A.C6(b)
if(a instanceof A.a_)a.h4(q,p,t.z)
else{s=t.z
if(a instanceof A.a_)a.dK(q,p,s)
else{r=new A.a_($.Y,t.j_)
r.a=8
r.c=a
r.h4(q,p,s)}}},
w(a){var s=function(b,c){return function(d,e){while(true){try{b(d,e)
break}catch(q){e=q
d=c}}}}(a,1),r=$.Y
return r.ei(r,t.lD.a(new A.CW(s)),t.H,t.S,t.z)},
Gq(a,b,c){return 0},
lR(a){var s
if(t.fz.b(a)){s=a.gc4()
if(s!=null)return s}return B.S},
Ef(a,b){var s=new A.a_($.Y,b.i("a_<0>"))
A.DW(new A.mp(a,s))
return s},
mq(a,b){var s
b.a(a)
s=new A.a_($.Y,b.i("a_<0>"))
s.cY(a)
return s},
GS(a,b){var s=$.Y
if(s===B.t)return null
s.j_(s,a,b)
return null},
LA(a,b){if($.Y!==B.t)A.GS(a,b)
if(b==null)if(t.fz.b(a)){b=a.gc4()
if(b==null){A.FT(a,B.S)
b=B.S}}else b=B.S
else if(t.fz.b(a))A.FT(a,b)
return new A.b9(a,b)},
yn(a,b,c){var s,r,q,p,o,n={},m=n.a=a
for(s=t.j_;r=m.a,(r&4)!==0;m=a){a=s.a(m.c)
n.a=a}if(m===b){s=A.J7()
b.cZ(new A.b9(new A.bQ(!0,m,null,"Cannot complete a future with itself"),s))
return}q=b.a&1
s=m.a=r|q
if((s&24)===0){p=t.np.a(b.c)
b.a=b.a&1|4
b.c=m
m.fU(p)
return}if(!c)if(b.c==null)m=(s&16)===0||q!==0
else m=!1
else m=!0
if(m){p=b.cd()
b.d0(n.a)
A.e_(b,p)
return}b.a^=2
o=b.b
o.cf(o,new A.yo(n,b))},
e_(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e={},d=e.a=a
for(s=t.B,r=t.np;;){q={}
p=d.a
o=(p&16)===0
n=!o
if(b==null){if(n&&(p&1)===0){m=s.a(d.c)
d=d.b
d.bv(d,m.a,m.b)}return}q.a=b
l=b.a
for(d=b;l!=null;d=l,l=k){d.a=null
A.e_(e.a,d)
q.a=l
k=l.a}j=e.a.c
q.b=n
q.c=j
if(o){p=d.c
p=(p&1)!==0||(p&15)===8}else p=!0
if(p){i=d.b.b
h=$.Y
if(h!==i)$.Y=i
else h=null
d=d.c
if((d&15)===8)new A.ys(q,e,n).$0()
else if(o){if((d&1)!==0)new A.yr(q,j).$0()}else if((d&2)!==0)new A.yq(e,q).$0()
if(h!=null)$.Y=h
d=q.c
if(d instanceof A.a_){p=q.a.$ti
p=p.i("a4<2>").b(d)||!p.y[1].b(d)}else p=!1
if(p){g=q.a.b
if((d.a&24)!==0){f=r.a(g.c)
g.c=null
b=g.d4(f)
g.a=d.a&30|g.a&1
g.c=d.c
e.a=d
continue}else A.yn(d,g,!0)
return}}g=q.a.b
f=r.a(g.c)
g.c=null
b=g.d4(f)
d=q.b
p=q.c
if(!d){g.$ti.c.a(p)
g.a=8
g.c=p}else{s.a(p)
g.a=g.a&1|16
g.c=p}e.a=g
d=g}},
GY(a,b){var s=t.ng
if(s.b(a))return b.ei(b,s.a(a),t.z,t.K,t.l)
s=t.mq
if(s.b(a))return b.bK(b,s.a(a),t.z,t.K)
throw A.l(A.hZ(a,"onError",u.c))},
LV(){var s,r
for(s=$.eX;s!=null;s=$.eX){$.hO=null
r=s.b
$.eX=r
if(r==null)$.hN=null
s.a.$0()}},
Mb(){$.EM=!0
try{A.LV()}finally{$.hO=null
$.EM=!1
if($.eX!=null)$.Fd().$1(A.H6())}},
H1(a){var s=new A.jp(a),r=$.hN
if(r==null){$.eX=$.hN=s
if(!$.EM)$.Fd().$1(A.H6())}else $.hN=r.b=s},
M7(a){var s,r,q,p=$.eX
if(p==null){A.H1(a)
$.hO=$.hN
return}s=new A.jp(a)
r=$.hO
if(r==null){s.b=p
$.eX=$.hO=s}else{q=r.b
s.b=q
$.hO=r.b=s
if(q==null)$.hN=s}},
DW(a){var s=$.Y
if(B.t===s){A.EN(B.t,a)
return}A.EN(s,s.bJ(s,a,t.H))
return},
NA(a,b){A.aD(a,"stream",t.K)
return new A.k0(b.i("k0<0>"))},
EP(a){var s,r,q,p
if(a==null)return
try{a.$0()}catch(q){s=A.ae(q)
r=A.b6(q)
p=$.Y
p.bv(p,A.bj(s),t.l.a(r))}},
Jq(a,b){if(b==null)b=A.Mm()
if(t.b9.b(b))return a.ei(a,t.ng.a(b),t.z,t.K,t.l)
if(t.i6.b(b))return a.bK(a,t.mq.a(b),t.z,t.K)
throw A.l(A.ak("handleError callback must take either an Object (the error), or both an Object (the error) and a StackTrace.",null))},
LX(a,b){var s
A.bj(a)
t.l.a(b)
s=$.Y
s.bv(s,a,b)},
LW(){},
Er(a,b){var s=$.Y
if(s===B.t)return s.fA(s,a,t.M.a(b))
return s.fA(s,a,t.M.a(s.jO(b)))},
Jc(a,b){var s=$.Y
if(s===B.t)return s.fz(s,a,t.my.a(b))
return s.fz(s,a,t.my.a(s.hl(b,t.hU)))},
M5(a,b){A.M7(new A.CQ(a,b))},
EN(a,b){if(B.t!==a)b=a.hk(b,t.H)
A.H1(b)},
ok:function ok(a){this.a=a},
oj:function oj(a,b,c){this.a=a
this.b=b
this.c=c},
ol:function ol(a){this.a=a},
om:function om(a){this.a=a},
hB:function hB(a){this.a=a
this.b=null
this.c=0},
BM:function BM(a,b){this.a=a
this.b=b},
BL:function BL(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
h0:function h0(a,b){this.a=a
this.b=!1
this.$ti=b},
C5:function C5(a){this.a=a},
C6:function C6(a){this.a=a},
CW:function CW(a){this.a=a},
e4:function e4(a,b){var _=this
_.a=a
_.e=_.d=_.c=_.b=null
_.$ti=b},
cm:function cm(a,b){this.a=a
this.$ti=b},
b9:function b9(a,b){this.a=a
this.b=b},
mp:function mp(a,b){this.a=a
this.b=b},
eC:function eC(){},
aI:function aI(a,b){this.a=a
this.$ti=b},
c3:function c3(a,b,c,d,e){var _=this
_.a=null
_.b=a
_.c=b
_.d=c
_.e=d
_.$ti=e},
a_:function a_(a,b){var _=this
_.a=0
_.b=a
_.c=null
_.$ti=b},
yk:function yk(a,b){this.a=a
this.b=b},
yp:function yp(a,b){this.a=a
this.b=b},
yo:function yo(a,b){this.a=a
this.b=b},
ym:function ym(a,b){this.a=a
this.b=b},
yl:function yl(a,b){this.a=a
this.b=b},
ys:function ys(a,b,c){this.a=a
this.b=b
this.c=c},
yt:function yt(a,b){this.a=a
this.b=b},
yu:function yu(a){this.a=a},
yr:function yr(a,b){this.a=a
this.b=b},
yq:function yq(a,b){this.a=a
this.b=b},
jp:function jp(a){this.a=a
this.b=null},
aT:function aT(){},
nt:function nt(a,b){this.a=a
this.b=b},
nu:function nu(a,b){this.a=a
this.b=b},
dP:function dP(){},
eT:function eT(){},
Bm:function Bm(a){this.a=a},
Bl:function Bl(a){this.a=a},
h1:function h1(){},
da:function da(a,b,c,d,e){var _=this
_.a=null
_.b=0
_.c=null
_.d=a
_.e=b
_.f=c
_.r=d
_.$ti=e},
eD:function eD(a,b){this.a=a
this.$ti=b},
eE:function eE(a,b,c,d,e,f,g){var _=this
_.w=a
_.a=b
_.b=c
_.c=d
_.d=e
_.e=f
_.r=_.f=null
_.$ti=g},
h2:function h2(){},
oy:function oy(a,b,c){this.a=a
this.b=b
this.c=c},
ox:function ox(a){this.a=a},
hz:function hz(){},
cU:function cU(){},
dW:function dW(a,b){this.b=a
this.a=null
this.$ti=b},
jA:function jA(a,b){this.b=a
this.c=b
this.a=null},
jz:function jz(){},
c5:function c5(a){var _=this
_.a=0
_.c=_.b=null
_.$ti=a},
Ac:function Ac(a,b){this.a=a
this.b=b},
eI:function eI(a,b){var _=this
_.a=1
_.b=a
_.c=null
_.$ti=b},
k0:function k0(a){this.$ti=a},
h7:function h7(a){this.$ti=a},
hk:function hk(a,b){this.b=a
this.$ti=b},
Ab:function Ab(a,b){this.a=a
this.b=b},
hl:function hl(a,b,c,d,e){var _=this
_.a=null
_.b=0
_.c=null
_.d=a
_.e=b
_.f=c
_.r=d
_.$ti=e},
od:function od(){},
of:function of(a,b,c){this.a=a
this.b=b
this.c=c},
oh:function oh(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
oe:function oe(a,b){this.a=a
this.b=b},
og:function og(a,b,c){this.a=a
this.b=b
this.c=c},
CQ:function CQ(a,b){this.a=a
this.b=b},
Ew(a,b){var s=a[b]
return s===a?null:s},
Ey(a,b,c){if(c==null)a[b]=a
else a[b]=c},
Ex(){var s=Object.create(null)
A.Ey(s,"<non-identifier-key>",s)
delete s["<non-identifier-key>"]
return s},
dH(a,b,c,d){if(b==null){if(a==null)return new A.be(c.i("@<0>").F(d).i("be<1,2>"))
b=A.Mv()}else{if(A.MC()===b&&A.MB()===a)return new A.fv(c.i("@<0>").F(d).i("fv<1,2>"))
if(a==null)a=A.Mu()}return A.Kn(a,b,null,c,d)},
e(a,b,c){return b.i("@<0>").F(c).i("iC<1,2>").a(A.Hg(a,new A.be(b.i("@<0>").F(c).i("be<1,2>"))))},
x(a,b){return new A.be(a.i("@<0>").F(b).i("be<1,2>"))},
Kn(a,b,c,d,e){return new A.eN(a,b,new A.zD(d),d.i("@<0>").F(e).i("eN<1,2>"))},
ip(a){return new A.e0(a.i("e0<0>"))},
Ez(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
IM(a){return new A.c4(a.i("c4<0>"))},
aY(a){return new A.c4(a.i("c4<0>"))},
IN(a,b){return b.i("FJ<0>").a(A.ML(a,new A.c4(b.i("c4<0>"))))},
EB(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
Gl(a,b,c){var s=new A.e2(a,b,c.i("e2<0>"))
s.c=a.e
return s},
Li(a,b){return J.j(a,b)},
Lj(a){return J.b8(a)},
T(a,b){var s=J.X(a)
if(s.l())return s.gq()
return null},
Eh(a,b){var s,r
if(t.V.b(a)){if(a.length===0)return null
return B.b.ga4(a)}s=J.X(a)
if(!s.l())return null
do r=s.gq()
while(s.l())
return r},
c9(a,b,c){var s
A.aG(b,"index")
s=J.aa(a)
if(b>=s.gm(a))return null
return s.a0(a,b)},
IL(a,b,c){var s=A.dH(null,null,b,c)
a.a.ac(0,a.$ti.i("~(1,2)").a(new A.n1(s,b,c)))
return s},
b3(a,b,c){var s=A.dH(null,null,b,c)
s.u(0,a)
return s},
n2(a,b){var s=A.IM(b)
s.u(0,a)
return s},
IO(a,b){var s=t.ja
return J.Fi(s.a(a),s.a(b))},
n4(a){var s,r
if(A.F0(a))return"{...}"
s=new A.ar("")
try{r={}
B.b.t($.bC,a)
s.a+="{"
r.a=!0
a.ac(0,new A.n5(r,s))
s.a+="}"}finally{if(0>=$.bC.length)return A.i($.bC,-1)
$.bC.pop()}r=s.a
return r.charCodeAt(0)==0?r:r},
hc:function hc(){},
hf:function hf(a){var _=this
_.a=0
_.e=_.d=_.c=_.b=null
_.$ti=a},
hd:function hd(a,b){this.a=a
this.$ti=b},
he:function he(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
eN:function eN(a,b,c,d){var _=this
_.w=a
_.x=b
_.y=c
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=d},
zD:function zD(a){this.a=a},
e0:function e0(a){var _=this
_.a=0
_.e=_.d=_.c=_.b=null
_.$ti=a},
cV:function cV(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
c4:function c4(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
jU:function jU(a){this.a=a
this.c=this.b=null},
e2:function e2(a,b,c){var _=this
_.a=a
_.b=b
_.d=_.c=null
_.$ti=c},
n1:function n1(a,b,c){this.a=a
this.b=b
this.c=c},
J:function J(){},
a1:function a1(){},
n3:function n3(a){this.a=a},
n5:function n5(a,b){this.a=a
this.b=b},
k6:function k6(){},
fy:function fy(){},
dS:function dS(a,b){this.a=a
this.$ti=b},
cJ:function cJ(){},
hw:function hw(){},
hI:function hI(){},
M_(a,b){var s,r,q,p=null
try{p=JSON.parse(a)}catch(r){s=A.ae(r)
q=A.aF(String(s),null,null)
throw A.l(q)}q=A.C8(p)
return q},
C8(a){var s
if(a==null)return null
if(typeof a!="object")return a
if(!Array.isArray(a))return new A.jR(a,Object.create(null))
for(s=0;s<a.length;++s)a[s]=A.C8(a[s])
return a},
L3(a,b,c){var s,r,q,p,o=c-b
if(o<=4096)s=$.HT()
else s=new Uint8Array(o)
for(r=J.aa(a),q=0;q<o;++q){p=r.h(a,b+q)
if((p&255)!==p)p=255
s[q]=p}return s},
L2(a,b,c,d){var s=a?$.HS():$.HR()
if(s==null)return null
if(0===c&&d===b.length)return A.GI(s,b)
return A.GI(s,b.subarray(c,d))},
GI(a,b){var s,r
try{s=a.decode(b)
return s}catch(r){}return null},
Fo(a,b,c,d,e,f){if(B.e.an(f,4)!==0)throw A.l(A.aF("Invalid base64 padding, padded length must be multiple of four, is "+f,a,c))
if(d+e!==f)throw A.l(A.aF("Invalid base64 padding, '=' not at the end",a,b))
if(e>2)throw A.l(A.aF("Invalid base64 padding, more than two '=' characters",a,b))},
Fz(a){return B.c1.h(0,a.toLowerCase())},
FH(a,b,c){return new A.fw(a,b)},
Lk(a){return a.lo()},
Kl(a,b){return new A.zs(a,[],A.Mz())},
Km(a,b,c){var s,r=new A.ar(""),q=A.Kl(r,b)
q.dN(a)
s=r.a
return s.charCodeAt(0)==0?s:s},
L4(a){switch(a){case 65:return"Missing extension byte"
case 67:return"Unexpected extension byte"
case 69:return"Invalid UTF-8 byte"
case 71:return"Overlong encoding"
case 73:return"Out of unicode range"
case 75:return"Encoded surrogate"
case 77:return"Unfinished UTF-8 octet sequence"
default:return""}},
jR:function jR(a,b){this.a=a
this.b=b
this.c=null},
jS:function jS(a){this.a=a},
BT:function BT(){},
BS:function BS(){},
i_:function i_(){},
BO:function BO(){},
kF:function kF(a){this.a=a},
BN:function BN(){},
kE:function kE(a,b){this.a=a
this.b=b},
i2:function i2(){},
lT:function lT(){},
lZ:function lZ(){},
jr:function jr(a,b){this.a=a
this.b=b
this.c=0},
cu:function cu(){},
ic:function ic(){},
d1:function d1(){},
fw:function fw(a,b){this.a=a
this.b=b},
iz:function iz(a,b){this.a=a
this.b=b},
iy:function iy(){},
mY:function mY(a){this.b=a},
mX:function mX(a){this.a=a},
zt:function zt(){},
zu:function zu(a,b){this.a=a
this.b=b},
zs:function zs(a,b,c){this.c=a
this.a=b
this.b=c},
iB:function iB(){},
n_:function n_(a){this.a=a},
mZ:function mZ(a,b){this.a=a
this.b=b},
jl:function jl(){},
nI:function nI(){},
BU:function BU(a){this.b=0
this.c=a},
nH:function nH(a){this.a=a},
BR:function BR(a){this.a=a
this.b=16
this.c=0},
MU(a){return A.dk(a)},
e8(a,b,c){var s
A.n(a)
A.dh(c)
t.gs.a(b)
s=A.dL(a,c)
if(s!=null)return s
if(b!=null)return b.$1(a)
throw A.l(A.aF(a,null,null))},
He(a){var s=A.fJ(a)
if(s!=null)return s
throw A.l(A.aF("Invalid double",a,null))},
IB(a,b){a=A.aE(a,new Error())
if(a==null)a=A.bj(a)
a.stack=b.n(0)
throw a},
bf(a,b,c,d){var s,r=c?J.mU(a,d):J.mT(a,d)
if(a!==0&&b!=null)for(s=0;s<r.length;++s)r[s]=b
return r},
IP(a,b,c){var s,r=A.c([],c.i("O<0>"))
for(s=J.X(a);s.l();)B.b.t(r,c.a(s.gq()))
r.$flags=1
return r},
R(a,b){var s,r
if(Array.isArray(a))return A.c(a.slice(0),b.i("O<0>"))
s=A.c([],b.i("O<0>"))
for(r=J.X(a);r.l();)B.b.t(s,r.gq())
return s},
FK(a,b){var s=A.IP(a,!1,b)
s.$flags=3
return s},
fU(a,b,c){var s,r
A.aG(b,"start")
s=c!=null
if(s){r=c-b
if(r<0)throw A.l(A.an(c,b,null,"end",null))
if(r===0)return""}if(t.hD.b(a))return A.J9(a,b,c)
if(s)a=A.af(a,0,A.aD(c,"count",t.S),A.aM(a).i("J.E"))
if(b>0)a=J.fa(a,b)
s=A.R(a,t.S)
return A.IZ(s)},
J9(a,b,c){var s=a.length
if(b>=s)return""
return A.J0(a,b,c==null||c>s?s:c)},
p(a,b,c,d){return new A.ca(a,A.Ej(a,!1,b,d,c,""))},
MT(a,b){return a==null?b==null:a===b},
nv(a,b,c){var s=J.X(b)
if(!s.l())return a
if(c.length===0){do a+=A.a(s.gq())
while(s.l())}else{a+=A.a(s.gq())
while(s.l())a=a+c+A.a(s.gq())}return a},
nF(){var s,r,q=A.IT()
if(q==null)throw A.l(A.al("'Uri.base' is not supported"))
s=$.G6
if(s!=null&&q===$.G5)return s
r=A.jj(q)
$.G6=r
$.G5=q
return r},
EK(a,b,c,d){var s,r,q,p,o,n="0123456789ABCDEF"
if(c===B.u){s=$.HQ()
s=s.b.test(b)}else s=!1
if(s)return b
r=c.dk(b)
for(s=r.length,q=0,p="";q<s;++q){o=r[q]
if(o<128&&(u.v.charCodeAt(o)&a)!==0)p+=A.am(o)
else p=d&&o===32?p+"+":p+"%"+n[o>>>4&15]+n[o&15]}return p.charCodeAt(0)==0?p:p},
J7(){return A.b6(new Error())},
Iz(a,b){var s="microsecond"
if(b<0||b>999)throw A.l(A.an(b,0,999,s,null))
if(a<-864e13||a>864e13)throw A.l(A.an(a,-864e13,864e13,"millisecondsSinceEpoch",null))
if(a===864e13&&b!==0)throw A.l(A.hZ(b,s,"Time including microseconds is outside valid range"))
return a},
dw(a,b){var s=A.FU(a,b,1,0,0,0,0,0,!1)
return new A.b2(s==null?new A.id(a,b,1,0,0,0,0,0).$0():s,0,!1)},
Ix(a,b,c){var s=A.FU(a,b,c,0,0,0,0,0,!0)
return new A.b2(s==null?new A.id(a,b,c,0,0,0,0,0).$0():s,0,!0)},
Iy(a){var s=Math.abs(a),r=a<0?"-":""
if(s>=1000)return""+a
if(s>=100)return r+"0"+s
if(s>=10)return r+"00"+s
return r+"000"+s},
Fx(a){if(a>=100)return""+a
if(a>=10)return"0"+a
return"00"+a},
ie(a){if(a>=10)return""+a
return"0"+a},
Fy(a){return new A.c8(1000*a)},
il(a){if(typeof a=="number"||A.eW(a)||a==null)return J.br(a)
if(typeof a=="string")return JSON.stringify(a)
return A.FS(a)},
FA(a,b){A.aD(a,"error",t.K)
A.aD(b,"stackTrace",t.l)
A.IB(a,b)},
i1(a){return new A.i0(a)},
ak(a,b){return new A.bQ(!1,null,b,a)},
hZ(a,b,c){return new A.bQ(!0,a,b,c)},
d_(a,b,c){return a},
b0(a){var s=null
return new A.ev(s,s,!1,s,s,a)},
nk(a,b){return new A.ev(null,null,!0,a,b,"Value not in range")},
an(a,b,c,d,e){return new A.ev(b,c,!0,a,d,"Invalid value")},
FV(a,b,c,d){if(a<b||a>c)throw A.l(A.an(a,b,c,d,null))
return a},
cH(a,b,c){if(0>a||a>c)throw A.l(A.an(a,0,c,"start",null))
if(b!=null){if(a>b||b>c)throw A.l(A.an(b,a,c,"end",null))
return b}return c},
aG(a,b){if(a<0)throw A.l(A.an(a,0,null,b,null))
return a},
mP(a,b,c,d){return new A.ir(b,!0,a,d,"Index out of range")},
al(a){return new A.fX(a)},
G3(a){return new A.jf(a)},
bp(a){return new A.cM(a)},
ap(a){return new A.ib(a)},
aF(a,b,c){return new A.bn(a,b,c)},
IH(a,b,c){var s,r
if(A.F0(a)){if(b==="("&&c===")")return"(...)"
return b+"..."+c}s=A.c([],t.s)
B.b.t($.bC,a)
try{A.LP(a,s)}finally{if(0>=$.bC.length)return A.i($.bC,-1)
$.bC.pop()}r=A.nv(b,t.e7.a(s),", ")+c
return r.charCodeAt(0)==0?r:r},
Ei(a,b,c){var s,r
if(A.F0(a))return b+"..."+c
s=new A.ar(b)
B.b.t($.bC,a)
try{r=s
r.a=A.nv(r.a,a,", ")}finally{if(0>=$.bC.length)return A.i($.bC,-1)
$.bC.pop()}s.a+=c
r=s.a
return r.charCodeAt(0)==0?r:r},
LP(a,b){var s,r,q,p,o,n,m,l=a.gD(a),k=0,j=0
for(;;){if(!(k<80||j<3))break
if(!l.l())return
s=A.a(l.gq())
B.b.t(b,s)
k+=s.length+2;++j}if(!l.l()){if(j<=5)return
if(0>=b.length)return A.i(b,-1)
r=b.pop()
if(0>=b.length)return A.i(b,-1)
q=b.pop()}else{p=l.gq();++j
if(!l.l()){if(j<=4){B.b.t(b,A.a(p))
return}r=A.a(p)
if(0>=b.length)return A.i(b,-1)
q=b.pop()
k+=r.length+2}else{o=l.gq();++j
for(;l.l();p=o,o=n){n=l.gq();++j
if(j>100){for(;;){if(!(k>75&&j>3))break
if(0>=b.length)return A.i(b,-1)
k-=b.pop().length+2;--j}B.b.t(b,"...")
return}}q=A.a(p)
r=A.a(o)
k+=r.length+q.length+4}}if(j>b.length+2){k+=5
m="..."}else m=null
for(;;){if(!(k>80&&b.length>3))break
if(0>=b.length)return A.i(b,-1)
k-=b.pop().length+2
if(m==null){k+=5
m="..."}}if(m!=null)B.b.t(b,m)
B.b.t(b,q)
B.b.t(b,r)},
FL(a,b,c,d,e){return new A.dr(a,b.i("@<0>").F(c).F(d).F(e).i("dr<1,2,3,4>"))},
cE(a,b,c,d){var s
if(B.p===c){s=J.b8(a)
b=J.b8(b)
return A.ny(A.cP(A.cP($.kj(),s),b))}if(B.p===d){s=J.b8(a)
b=J.b8(b)
c=J.b8(c)
return A.ny(A.cP(A.cP(A.cP($.kj(),s),b),c))}s=J.b8(a)
b=J.b8(b)
c=J.b8(c)
d=J.b8(d)
d=A.ny(A.cP(A.cP(A.cP(A.cP($.kj(),s),b),c),d))
return d},
FO(a){var s,r,q=$.kj()
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.o)(a),++r)q=A.cP(q,J.b8(a[r]))
return A.ny(q)},
jj(a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3=null,a4=a5.length
if(a4>=5){if(4>=a4)return A.i(a5,4)
s=((a5.charCodeAt(4)^58)*3|a5.charCodeAt(0)^100|a5.charCodeAt(1)^97|a5.charCodeAt(2)^116|a5.charCodeAt(3)^97)>>>0
if(s===0)return A.G4(a4<a4?B.a.A(a5,0,a4):a5,5,a3).ghN()
else if(s===32)return A.G4(B.a.A(a5,5,a4),0,a3).ghN()}r=A.bf(8,0,!1,t.S)
B.b.j(r,0,0)
B.b.j(r,1,-1)
B.b.j(r,2,-1)
B.b.j(r,7,-1)
B.b.j(r,3,0)
B.b.j(r,4,0)
B.b.j(r,5,a4)
B.b.j(r,6,a4)
if(A.H0(a5,0,a4,0,r)>=14)B.b.j(r,7,a4)
q=r[1]
if(q>=0)if(A.H0(a5,0,q,20,r)===20)r[7]=q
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
if(!(i&&o+1===n)){if(!B.a.a2(a5,"\\",n))if(p>0)h=B.a.a2(a5,"\\",p-1)||B.a.a2(a5,"\\",p-2)
else h=!1
else h=!0
if(!h){if(!(m<a4&&m===n+2&&B.a.a2(a5,"..",n)))h=m>n+2&&B.a.a2(a5,"/..",m-3)
else h=!0
if(!h)if(q===4){if(B.a.a2(a5,"file",0)){if(p<=0){if(!B.a.a2(a5,"/",n)){g="file:///"
s=3}else{g="file://"
s=2}a5=g+B.a.A(a5,n,a4)
m+=s
l+=s
a4=a5.length
p=7
o=7
n=7}else if(n===m){++l
f=m+1
a5=B.a.bp(a5,n,m,"/");++a4
m=f}j="file"}else if(B.a.a2(a5,"http",0)){if(i&&o+3===n&&B.a.a2(a5,"80",o+1)){l-=3
e=n-3
m-=3
a5=B.a.bp(a5,o,n,"")
a4-=3
n=e}j="http"}}else if(q===5&&B.a.a2(a5,"https",0)){if(i&&o+4===n&&B.a.a2(a5,"443",o+1)){l-=4
e=n-4
m-=4
a5=B.a.bp(a5,o,n,"")
a4-=3
n=e}j="https"}k=!h}}}}if(k)return new A.bM(a4<a5.length?B.a.A(a5,0,a4):a5,q,p,o,n,m,l,j)
if(j==null)if(q>0)j=A.EG(a5,0,q)
else{if(q===0)A.eV(a5,0,"Invalid empty scheme")
j=""}d=a3
if(p>0){c=q+3
b=c<p?A.GE(a5,c,p-1):""
a=A.GB(a5,p,o,!1)
i=o+1
if(i<n){a0=A.dL(B.a.A(a5,i,n),a3)
d=A.BQ(a0==null?A.Z(A.aF("Invalid port",a5,i)):a0,j)}}else{a=a3
b=""}a1=A.GC(a5,n,m,a3,j,a!=null)
a2=m<l?A.GD(a5,m+1,l,a3):a3
return A.hK(j,b,a,d,a1,a2,l<a4?A.GA(a5,l+1,a4):a3)},
Ji(a){return A.EK(2,A.n(a),B.u,!1)},
Jh(a){A.n(a)
return A.EJ(a,0,a.length,B.u,!1)},
ji(a,b,c){throw A.l(A.aF("Illegal IPv4 address, "+a,b,c))},
Je(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j="invalid character"
for(s=a.length,r=b,q=r,p=0,o=0;;){if(q>=c)n=0
else{if(!(q>=0&&q<s))return A.i(a,q)
n=a.charCodeAt(q)}m=n^48
if(m<=9){if(o!==0||q===r){o=o*10+m
if(o<=255){++q
continue}A.ji("each part must be in the range 0..255",a,r)}A.ji("parts must not have leading zeros",a,r)}if(q===r){if(q===c)break
A.ji(j,a,q)}l=p+1
k=e+p
d.$flags&2&&A.aC(d)
if(!(k<16))return A.i(d,k)
d[k]=o
if(n===46){if(l<4){++q
p=l
r=q
o=0
continue}break}if(q===c){if(l===4)return
break}A.ji(j,a,q)
p=l}A.ji("IPv4 address should contain exactly 4 parts",a,q)},
Jf(a,b,c){var s
if(b===c)throw A.l(A.aF("Empty IP address",a,b))
if(!(b>=0&&b<a.length))return A.i(a,b)
if(a.charCodeAt(b)===118){s=A.Jg(a,b,c)
if(s!=null)throw A.l(s)
return!1}A.G7(a,b,c)
return!0},
Jg(a,b,c){var s,r,q,p,o,n="Missing hex-digit in IPvFuture address",m=u.v;++b
for(s=a.length,r=b;;r=q){if(r<c){q=r+1
if(!(r>=0&&r<s))return A.i(a,r)
p=a.charCodeAt(r)
if((p^48)<=9)continue
o=p|32
if(o>=97&&o<=102)continue
if(p===46){if(q-1===b)return new A.bn(n,a,q)
r=q
break}return new A.bn("Unexpected character",a,q-1)}if(r-1===b)return new A.bn(n,a,r)
return new A.bn("Missing '.' in IPvFuture address",a,r)}if(r===c)return new A.bn("Missing address in IPvFuture address, host, cursor",null,null)
for(;;){if(!(r>=0&&r<s))return A.i(a,r)
p=a.charCodeAt(r)
if(!(p<128))return A.i(m,p)
if((m.charCodeAt(p)&16)!==0){++r
if(r<c)continue
return null}return new A.bn("Invalid IPvFuture address character",a,r)}},
G7(a2,a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0="an address must contain at most 8 parts",a1=new A.nG(a2)
if(a4-a3<2)a1.$2("address is too short",null)
s=new Uint8Array(16)
r=a2.length
if(!(a3>=0&&a3<r))return A.i(a2,a3)
q=-1
p=0
if(a2.charCodeAt(a3)===58){o=a3+1
if(!(o<r))return A.i(a2,o)
if(a2.charCodeAt(o)===58){n=a3+2
m=n
q=0
p=1}else{a1.$2("invalid start colon",a3)
n=a3
m=n}}else{n=a3
m=n}for(l=0,k=!0;;){if(n>=a4)j=0
else{if(!(n<r))return A.i(a2,n)
j=a2.charCodeAt(n)}A:{i=j^48
if(i<=9)h=i
else{g=j|32
if(g>=97&&g<=102)h=g-87
else break A
k=!1}if(n<m+4){l=l*16+h;++n
continue}a1.$2("an IPv6 part can contain a maximum of 4 hex digits",m)}if(n>m){if(j===46){if(k){if(p<=6){A.Je(a2,m,a4,s,p*2)
p+=2
n=a4
break}a1.$2(a0,m)}break}o=p*2
f=B.e.cj(l,8)
if(!(o<16))return A.i(s,o)
s[o]=f;++o
if(!(o<16))return A.i(s,o)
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
B.P.bt(s,a,16,s,b)
B.P.kg(s,b,a,0)}}return s},
hK(a,b,c,d,e,f,g){return new A.hJ(a,b,c,d,e,f,g)},
Gx(a){if(a==="http")return 80
if(a==="https")return 443
return 0},
eV(a,b,c){throw A.l(A.aF(c,a,b))},
KX(a,b){var s,r,q
for(s=a.length,r=0;r<s;++r){q=a[r]
if(B.a.p(q,"/")){s=A.al("Illegal path character "+q)
throw A.l(s)}}},
BQ(a,b){if(a!=null&&a===A.Gx(b))return null
return a},
GB(a,b,c,d){var s,r,q,p,o,n,m,l,k
if(a==null)return null
if(b===c)return""
s=a.length
if(!(b>=0&&b<s))return A.i(a,b)
if(a.charCodeAt(b)===91){r=c-1
if(!(r>=0&&r<s))return A.i(a,r)
if(a.charCodeAt(r)!==93)A.eV(a,b,"Missing end `]` to match `[` in host")
q=b+1
if(!(q<s))return A.i(a,q)
p=""
if(a.charCodeAt(q)!==118){o=A.KY(a,q,r)
if(o<r){n=o+1
p=A.GH(a,B.a.a2(a,"25",n)?o+3:n,r,"%25")}}else o=r
m=A.Jf(a,q,o)
l=B.a.A(a,q,o)
return"["+(m?l.toLowerCase():l)+p+"]"}for(k=b;k<c;++k){if(!(k<s))return A.i(a,k)
if(a.charCodeAt(k)===58){o=B.a.b_(a,"%",b)
o=o>=b&&o<c?o:c
if(o<c){n=o+1
p=A.GH(a,B.a.a2(a,"25",n)?o+3:n,c,"%25")}else p=""
A.G7(a,b,o)
return"["+B.a.A(a,b,o)+p+"]"}}return A.L0(a,b,c)},
KY(a,b,c){var s=B.a.b_(a,"%",b)
return s>=b&&s<c?s:c},
GH(a,b,c,d){var s,r,q,p,o,n,m,l,k,j,i,h=d!==""?new A.ar(d):null
for(s=a.length,r=b,q=r,p=!0;r<c;){if(!(r>=0&&r<s))return A.i(a,r)
o=a.charCodeAt(r)
if(o===37){n=A.EH(a,r,!0)
m=n==null
if(m&&p){r+=3
continue}if(h==null)h=new A.ar("")
l=h.a+=B.a.A(a,q,r)
if(m)n=B.a.A(a,r,r+3)
else if(n==="%")A.eV(a,r,"ZoneID should not contain % anymore")
h.a=l+n
r+=3
q=r
p=!0}else if(o<127&&(u.v.charCodeAt(o)&1)!==0){if(p&&65<=o&&90>=o){if(h==null)h=new A.ar("")
if(q<r){h.a+=B.a.A(a,q,r)
q=r}p=!1}++r}else{k=1
if((o&64512)===55296&&r+1<c){m=r+1
if(!(m<s))return A.i(a,m)
j=a.charCodeAt(m)
if((j&64512)===56320){o=65536+((o&1023)<<10)+(j&1023)
k=2}}i=B.a.A(a,q,r)
if(h==null){h=new A.ar("")
m=h}else m=h
m.a+=i
l=A.EF(o)
m.a+=l
r+=k
q=r}}if(h==null)return B.a.A(a,b,c)
if(q<c){i=B.a.A(a,q,c)
h.a+=i}s=h.a
return s.charCodeAt(0)==0?s:s},
L0(a,b,c){var s,r,q,p,o,n,m,l,k,j,i,h,g=u.v
for(s=a.length,r=b,q=r,p=null,o=!0;r<c;){if(!(r>=0&&r<s))return A.i(a,r)
n=a.charCodeAt(r)
if(n===37){m=A.EH(a,r,!0)
l=m==null
if(l&&o){r+=3
continue}if(p==null)p=new A.ar("")
k=B.a.A(a,q,r)
if(!o)k=k.toLowerCase()
j=p.a+=k
i=3
if(l)m=B.a.A(a,r,r+3)
else if(m==="%"){m="%25"
i=1}p.a=j+m
r+=i
q=r
o=!0}else if(n<127&&(g.charCodeAt(n)&32)!==0){if(o&&65<=n&&90>=n){if(p==null)p=new A.ar("")
if(q<r){p.a+=B.a.A(a,q,r)
q=r}o=!1}++r}else if(n<=93&&(g.charCodeAt(n)&1024)!==0)A.eV(a,r,"Invalid character")
else{i=1
if((n&64512)===55296&&r+1<c){l=r+1
if(!(l<s))return A.i(a,l)
h=a.charCodeAt(l)
if((h&64512)===56320){n=65536+((n&1023)<<10)+(h&1023)
i=2}}k=B.a.A(a,q,r)
if(!o)k=k.toLowerCase()
if(p==null){p=new A.ar("")
l=p}else l=p
l.a+=k
j=A.EF(n)
l.a+=j
r+=i
q=r}}if(p==null)return B.a.A(a,b,c)
if(q<c){k=B.a.A(a,q,c)
if(!o)k=k.toLowerCase()
p.a+=k}s=p.a
return s.charCodeAt(0)==0?s:s},
EG(a,b,c){var s,r,q,p
if(b===c)return""
s=a.length
if(!(b<s))return A.i(a,b)
if(!A.Gz(a.charCodeAt(b)))A.eV(a,b,"Scheme not starting with alphabetic character")
for(r=b,q=!1;r<c;++r){if(!(r<s))return A.i(a,r)
p=a.charCodeAt(r)
if(!(p<128&&(u.v.charCodeAt(p)&8)!==0))A.eV(a,r,"Illegal scheme character")
if(65<=p&&p<=90)q=!0}a=B.a.A(a,b,c)
return A.KW(q?a.toLowerCase():a)},
KW(a){if(a==="http")return"http"
if(a==="file")return"file"
if(a==="https")return"https"
if(a==="package")return"package"
return a},
GE(a,b,c){if(a==null)return""
return A.hL(a,b,c,16,!1,!1)},
GC(a,b,c,d,e,f){var s,r=e==="file",q=r||f
if(a==null)return r?"/":""
else s=A.hL(a,b,c,128,!0,!0)
if(s.length===0){if(r)return"/"}else if(q&&!B.a.E(s,"/"))s="/"+s
return A.L_(s,e,f)},
L_(a,b,c){var s=b.length===0
if(s&&!c&&!B.a.E(a,"/")&&!B.a.E(a,"\\"))return A.EI(a,!s||c)
return A.e5(a)},
GD(a,b,c,d){if(a!=null)return A.hL(a,b,c,256,!0,!1)
return null},
GA(a,b,c){if(a==null)return null
return A.hL(a,b,c,256,!0,!1)},
EH(a,b,c){var s,r,q,p,o,n,m=u.v,l=b+2,k=a.length
if(l>=k)return"%"
s=b+1
if(!(s>=0&&s<k))return A.i(a,s)
r=a.charCodeAt(s)
if(!(l>=0))return A.i(a,l)
q=a.charCodeAt(l)
p=A.Dz(r)
o=A.Dz(q)
if(p<0||o<0)return"%"
n=p*16+o
if(n<127){if(!(n>=0))return A.i(m,n)
l=(m.charCodeAt(n)&1)!==0}else l=!1
if(l)return A.am(c&&65<=n&&90>=n?(n|32)>>>0:n)
if(r>=97||q>=97)return B.a.A(a,b,b+3).toUpperCase()
return null},
EF(a){var s,r,q,p,o,n,m,l,k="0123456789ABCDEF"
if(a<=127){s=new Uint8Array(3)
s[0]=37
r=a>>>4
if(!(r<16))return A.i(k,r)
s[1]=k.charCodeAt(r)
s[2]=k.charCodeAt(a&15)}else{if(a>2047)if(a>65535){q=240
p=4}else{q=224
p=3}else{q=192
p=2}r=3*p
s=new Uint8Array(r)
for(o=0;--p,p>=0;q=128){n=B.e.jp(a,6*p)&63|q
if(!(o<r))return A.i(s,o)
s[o]=37
m=o+1
l=n>>>4
if(!(l<16))return A.i(k,l)
if(!(m<r))return A.i(s,m)
s[m]=k.charCodeAt(l)
l=o+2
if(!(l<r))return A.i(s,l)
s[l]=k.charCodeAt(n&15)
o+=3}}return A.fU(s,0,null)},
hL(a,b,c,d,e,f){var s=A.GG(a,b,c,d,e,f)
return s==null?B.a.A(a,b,c):s},
GG(a,b,c,d,e,f){var s,r,q,p,o,n,m,l,k,j,i=null,h=u.v
for(s=!e,r=a.length,q=b,p=q,o=i;q<c;){if(!(q>=0&&q<r))return A.i(a,q)
n=a.charCodeAt(q)
if(n<127&&(h.charCodeAt(n)&d)!==0)++q
else{m=1
if(n===37){l=A.EH(a,q,!1)
if(l==null){q+=3
continue}if("%"===l)l="%25"
else m=3}else if(n===92&&f)l="/"
else if(s&&n<=93&&(h.charCodeAt(n)&1024)!==0){A.eV(a,q,"Invalid character")
m=i
l=m}else{if((n&64512)===55296){k=q+1
if(k<c){if(!(k<r))return A.i(a,k)
j=a.charCodeAt(k)
if((j&64512)===56320){n=65536+((n&1023)<<10)+(j&1023)
m=2}}}l=A.EF(n)}if(o==null){o=new A.ar("")
k=o}else k=o
k.a=(k.a+=B.a.A(a,p,q))+l
if(typeof m!=="number")return A.hR(m)
q+=m
p=q}}if(o==null)return i
if(p<c){s=B.a.A(a,p,c)
o.a+=s}s=o.a
return s.charCodeAt(0)==0?s:s},
GF(a){if(B.a.E(a,"."))return!0
return B.a.aq(a,"/.")!==-1},
e5(a){var s,r,q,p,o,n,m
if(!A.GF(a))return a
s=A.c([],t.s)
for(r=a.split("/"),q=r.length,p=!1,o=0;o<q;++o){n=r[o]
if(n===".."){m=s.length
if(m!==0){if(0>=m)return A.i(s,-1)
s.pop()
if(s.length===0)B.b.t(s,"")}p=!0}else{p="."===n
if(!p)B.b.t(s,n)}}if(p)B.b.t(s,"")
return B.b.B(s,"/")},
EI(a,b){var s,r,q,p,o,n
if(!A.GF(a))return!b?A.Gy(a):a
s=A.c([],t.s)
for(r=a.split("/"),q=r.length,p=!1,o=0;o<q;++o){n=r[o]
if(".."===n){if(s.length!==0&&B.b.ga4(s)!==".."){if(0>=s.length)return A.i(s,-1)
s.pop()}else B.b.t(s,"..")
p=!0}else{p="."===n
if(!p)B.b.t(s,n.length===0&&s.length===0?"./":n)}}if(s.length===0)return"./"
if(p)B.b.t(s,"")
if(!b){if(0>=s.length)return A.i(s,0)
B.b.j(s,0,A.Gy(s[0]))}return B.b.B(s,"/")},
Gy(a){var s,r,q,p=u.v,o=a.length
if(o>=2&&A.Gz(a.charCodeAt(0)))for(s=1;s<o;++s){r=a.charCodeAt(s)
if(r===58)return B.a.A(a,0,s)+"%3A"+B.a.M(a,s+1)
if(r<=127){if(!(r<128))return A.i(p,r)
q=(p.charCodeAt(r)&8)===0}else q=!0
if(q)break}return a},
L1(a,b){if(a.kr("package")&&a.c==null)return A.H2(b,0,b.length)
return-1},
KZ(a,b){var s,r,q,p,o
for(s=a.length,r=0,q=0;q<2;++q){p=b+q
if(!(p<s))return A.i(a,p)
o=a.charCodeAt(p)
if(48<=o&&o<=57)r=r*16+o-48
else{o|=32
if(97<=o&&o<=102)r=r*16+o-87
else throw A.l(A.ak("Invalid URL encoding",null))}}return r},
EJ(a,b,c,d,e){var s,r,q,p,o=a.length,n=b
for(;;){if(!(n<c)){s=!0
break}if(!(n<o))return A.i(a,n)
r=a.charCodeAt(n)
if(r<=127)q=r===37
else q=!0
if(q){s=!1
break}++n}if(s)if(B.u===d)return B.a.A(a,b,c)
else p=new A.bS(B.a.A(a,b,c))
else{p=A.c([],t._)
for(n=b;n<c;++n){if(!(n<o))return A.i(a,n)
r=a.charCodeAt(n)
if(r>127)throw A.l(A.ak("Illegal percent encoding in URI",null))
if(r===37){if(n+3>o)throw A.l(A.ak("Truncated URI",null))
B.b.t(p,A.KZ(a,n+1))
n+=2}else B.b.t(p,r)}}return d.cq(p)},
Gz(a){var s=a|32
return 97<=s&&s<=122},
G4(a,b,c){var s,r,q,p,o,n,m,l,k="Invalid MIME type",j=A.c([b-1],t._)
for(s=a.length,r=b,q=-1,p=null;r<s;++r){p=a.charCodeAt(r)
if(p===44||p===59)break
if(p===47){if(q<0){q=r
continue}throw A.l(A.aF(k,a,r))}}if(q<0&&r>b)throw A.l(A.aF(k,a,r))
while(p!==44){B.b.t(j,r);++r
for(o=-1;r<s;++r){if(!(r>=0))return A.i(a,r)
p=a.charCodeAt(r)
if(p===61){if(o<0)o=r}else if(p===59||p===44)break}if(o>=0)B.b.t(j,o)
else{n=B.b.ga4(j)
if(p!==44||r!==n+7||!B.a.a2(a,"base64",n+1))throw A.l(A.aF("Expecting '='",a,r))
break}}B.b.t(j,r)
m=r+1
if((j.length&1)===1)a=B.aZ.kD(a,m,s)
else{l=A.GG(a,m,s,256,!0,!1)
if(l!=null)a=B.a.bp(a,m,s,l)}return new A.nE(a,j,c)},
H0(a,b,c,d,e){var s,r,q,p,o,n='\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe3\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x0e\x03\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xea\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\n\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xeb\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\xeb\xeb\xeb\x8b\xeb\xeb\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\xeb\x83\xeb\xeb\x8b\xeb\x8b\xeb\xcd\x8b\xeb\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x92\x83\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\xeb\x8b\xeb\x8b\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xebD\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x12D\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\xe5\xe5\xe5\x05\xe5D\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe8\x8a\xe5\xe5\x05\xe5\x05\xe5\xcd\x05\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x8a\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05f\x05\xe5\x05\xe5\xac\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\xe5\xe5\xe5\x05\xe5D\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\x8a\xe5\xe5\x05\xe5\x05\xe5\xcd\x05\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x8a\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05f\x05\xe5\x05\xe5\xac\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7D\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\xe7\xe7\xe7\xe7\xe7\xe7\xcd\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\xe7\x07\x07\x07\x07\x07\x07\x07\x07\x07\xe7\xe7\xe7\xe7\xe7\xac\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7D\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\xe7\xe7\xe7\xe7\xe7\xe7\xcd\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\x07\x07\x07\x07\x07\x07\x07\x07\x07\x07\xe7\xe7\xe7\xe7\xe7\xac\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\x05\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x10\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x12\n\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\v\n\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xec\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\xec\xec\xec\f\xec\xec\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\xec\xec\xec\xec\f\xec\f\xec\xcd\f\xec\f\f\f\f\f\f\f\f\f\xec\f\f\f\f\f\f\f\f\f\f\xec\f\xec\f\xec\f\xed\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\xed\xed\xed\r\xed\xed\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\xed\xed\xed\xed\r\xed\r\xed\xed\r\xed\r\r\r\r\r\r\r\r\r\xed\r\r\r\r\r\r\r\r\r\r\xed\r\xed\r\xed\r\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xea\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x0f\xea\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe9\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\t\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x11\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xe9\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\v\t\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x13\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\v\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xf5\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\x15\xf5\x15\x15\xf5\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\xf5\xf5\xf5\xf5\xf5\xf5'
for(s=a.length,r=b;r<c;++r){if(!(r<s))return A.i(a,r)
q=a.charCodeAt(r)^96
if(q>95)q=31
p=d*96+q
if(!(p<2112))return A.i(n,p)
o=n.charCodeAt(p)
d=o&31
B.b.j(e,o>>>5,r)}return d},
Gp(a){if(a.b===7&&B.a.E(a.a,"package")&&a.c<=0)return A.H2(a.a,a.e,a.f)
return-1},
H2(a,b,c){var s,r,q,p
for(s=a.length,r=b,q=0;r<c;++r){if(!(r>=0&&r<s))return A.i(a,r)
p=a.charCodeAt(r)
if(p===47)return q!==0?r:-1
if(p===37||p===58)return-1
q|=p^46}return-1},
Lf(a,b,c){var s,r,q,p,o,n,m,l
for(s=a.length,r=b.length,q=0,p=0;p<s;++p){o=c+p
if(!(o<r))return A.i(b,o)
n=b.charCodeAt(o)
m=a.charCodeAt(p)^n
if(m!==0){if(m===32){l=n|m
if(97<=l&&l<=122){q=32
continue}}return-1}}return q},
id:function id(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
b2:function b2(a,b,c){this.a=a
this.b=b
this.c=c},
c8:function c8(a){this.a=a},
wb:function wb(){},
ao:function ao(){},
i0:function i0(a){this.a=a},
cQ:function cQ(){},
bQ:function bQ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ev:function ev(a,b,c,d,e,f){var _=this
_.e=a
_.f=b
_.a=c
_.b=d
_.c=e
_.d=f},
ir:function ir(a,b,c,d,e){var _=this
_.f=a
_.a=b
_.b=c
_.c=d
_.d=e},
fX:function fX(a){this.a=a},
jf:function jf(a){this.a=a},
cM:function cM(a){this.a=a},
ib:function ib(a){this.a=a},
iO:function iO(){},
fS:function fS(){},
jI:function jI(a){this.a=a},
bn:function bn(a,b,c){this.a=a
this.b=b
this.c=c},
q:function q(){},
W:function W(a,b,c){this.a=a
this.b=b
this.$ti=c},
aq:function aq(){},
E:function E(){},
k3:function k3(){},
ns:function ns(){this.b=this.a=0},
ar:function ar(a){this.a=a},
nG:function nG(a){this.a=a},
hJ:function hJ(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.y=_.x=_.w=$},
nE:function nE(a,b,c){this.a=a
this.b=b
this.c=c},
bM:function bM(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=null},
jv:function jv(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.y=_.x=_.w=$},
iM:function iM(a){this.a=a},
bk(a){var s
if(typeof a=="function")throw A.l(A.ak("Attempting to rewrap a JS function.",null))
s=function(b,c){return function(d){return b(c,d,arguments.length)}}(A.Lc,a)
s[$.kh()]=a
return s},
Lb(a){return t.d.a(a).$0()},
Lc(a,b,c){t.d.a(a)
if(A.I(c)>=1)return a.$1(b)
return a.$0()},
Ld(a,b,c,d,e){t.d.a(a)
A.I(e)
if(e>=3)return a.$3(b,c,d)
if(e===2)return a.$2(b,c)
if(e===1)return a.$1(b)
return a.$0()},
GW(a){return a==null||A.eW(a)||typeof a=="number"||typeof a=="string"||t.jx.b(a)||t.ev.b(a)||t.nn.b(a)||t.m6.b(a)||t.hM.b(a)||t.jK.b(a)||t.mC.b(a)||t.pk.b(a)||t.kI.b(a)||t.lo.b(a)||t.fW.b(a)},
DE(a){if(A.GW(a))return a
return new A.DF(new A.hf(t.mp)).$1(a)},
f3(a,b,c){return c.a(a[b])},
Le(a,b,c,d){return d.a(a[b](c))},
dl(a,b){var s=new A.a_($.Y,b.i("a_<0>")),r=new A.aI(s,b.i("aI<0>"))
a.then(A.e6(new A.DK(r,b),1),A.e6(new A.DL(r),1))
return s},
DF:function DF(a){this.a=a},
DK:function DK(a,b){this.a=a
this.b=b},
DL:function DL(a){this.a=a},
a0:function a0(){},
m1:function m1(a){this.a=a},
m2:function m2(a){this.a=a},
m3:function m3(a,b){this.a=a
this.b=b},
m4:function m4(a){this.a=a},
iV:function iV(a,b){this.a=a
this.b=b},
i3:function i3(){},
fb:function fb(){},
lU:function lU(){},
lV:function lV(){},
lW:function lW(){},
H3(a,b){var s
if(t.m.b(a)&&"AbortError"===A.n(a.name))return new A.iV("Request aborted by `abortTrigger`",b)
if(!(a instanceof A.dt)){s=J.br(a)
a=new A.dt(B.a.E(s,"TypeError: ")?B.a.M(s,11):s,b)}return a},
GZ(a,b,c){A.FA(A.H3(a,c),b)},
L9(a,b,c){return new A.hk(new A.C7(a,b,c),t.e6)},
eY(a,b,c,d){return A.M2(a,b,c,d)},
M2(a1,a2,a3,a4){var s=0,r=A.v(t.H),q,p=2,o=[],n=[],m,l,k,j,i,h,g,f,e,d,c,b,a,a0
var $async$eY=A.w(function(a5,a6){if(a5===1){o.push(a6)
s=p}for(;;)switch(s){case 0:p=3
i={}
h=A.L(a2.body)
m=h==null?null:A.m(h.getReader())
s=m==null?6:7
break
case 6:s=8
return A.h(a3.df(),$async$eY)
case 8:n=[1]
s=4
break
case 7:i.a=null
i.b=i.c=!1
a3.skL(new A.CJ(i))
a3.skF(new A.CK(i,a4,m,a1))
h=t.hD,g=a3.$ti.c,f=t.m,e=t.cU,d=t.ou
case 9:l=null
p=12
s=15
return A.h(A.dl(A.m(m.read()),f),$async$eY)
case 15:l=a6
p=3
s=14
break
case 12:p=11
a0=o.pop()
k=A.ae(a0)
j=A.b6(a0)
s=!i.c?16:17
break
case 16:i.b=!0
h=A.H3(k,a1)
g=t.fw.a(j)
f=a3.b
if(f>=4)A.Z(a3.d_())
if((f&1)!==0){f=a3.gck()
f.iG(h,g==null?B.S:g)}s=18
return A.h(a3.df(),$async$eY)
case 18:case 17:s=10
break
s=14
break
case 11:s=3
break
case 14:if(A.ad(l.done)){a3.jX()
s=10
break}else{b=l.value
b.toString
b=g.a(h.a(b))
a=a3.b
if(a>=4)A.Z(a3.d_())
if((a&1)!==0)a3.gck().iI(b)}b=a3.b
s=((b&1)!==0?(a3.gck().e&4)!==0:(b&2)===0)?19:20
break
case 19:b=i.a
s=21
return A.h((b==null?i.a=new A.aI(new A.a_($.Y,e),d):b).a,$async$eY)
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
case 5:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$eY,r)},
nl:function nl(a,b){this.a=a
this.b=b},
i4:function i4(a){this.c=a},
lX:function lX(a){this.a=a},
C7:function C7(a,b,c){this.a=a
this.b=b
this.c=c},
CJ:function CJ(a){this.a=a},
CK:function CK(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ef:function ef(a){this.a=a},
m0:function m0(a){this.a=a},
Iq(a,b){return new A.dt(a,b)},
dt:function dt(a,b){this.a=a
this.b=b},
J2(a,b){var s=new Uint8Array(0),r=$.HB()
if(!r.b.test(a))A.Z(A.hZ(a,"method","Not a valid method"))
r=t.N
return new A.iU(B.u,s,a,b,A.dH(new A.lU(),new A.lV(),r,r))},
iU:function iU(a,b,c,d,e){var _=this
_.x=a
_.y=b
_.a=c
_.b=d
_.r=e
_.w=!1},
nm(a){var s=0,r=A.v(t.cD),q,p,o,n,m,l,k,j
var $async$nm=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:s=3
return A.h(a.w.hL(),$async$nm)
case 3:p=c
o=a.b
n=a.a
m=a.e
l=a.c
k=A.F8(p)
j=p.length
k=new A.iW(k,n,o,l,j,m,!1,!0)
k.fg(o,j,m,!1,!0,l,n)
q=k
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$nm,r)},
Lg(a){var s=a.h(0,"content-type")
if(s!=null)return A.FM(s)
return A.n6("application","octet-stream",null)},
iW:function iW(a,b,c,d,e,f,g,h){var _=this
_.w=a
_.a=b
_.b=c
_.c=d
_.d=e
_.e=f
_.f=g
_.r=h},
fT:function fT(){},
j8:function j8(a,b,c,d,e,f,g,h){var _=this
_.w=a
_.a=b
_.b=c
_.c=d
_.d=e
_.e=f
_.f=g
_.r=h},
Ip(a){return A.n(a).toLowerCase()},
fe:function fe(a,b,c){this.a=a
this.c=b
this.$ti=c},
FM(a){return A.No("media type",a,new A.n7(a),t.br)},
n6(a,b,c){var s=t.N
if(c==null)s=A.x(s,s)
else{s=new A.fe(A.Mo(),A.x(s,t.gc),t.kj)
s.u(0,c)}return new A.er(a.toLowerCase(),b.toLowerCase(),new A.dS(s,t.ph))},
er:function er(a,b,c){this.a=a
this.b=b
this.c=c},
n7:function n7(a){this.a=a},
n9:function n9(a){this.a=a},
n8:function n8(){},
MK(a){var s
a.hr($.HZ(),"quoted string")
s=a.geS().h(0,0)
return A.f7(B.a.A(s,1,s.length-1),$.HY(),t.A.a(t.W.a(new A.Dn())),null)},
Dn:function Dn(){},
fh:function fh(a,b,c,d){var _=this
_.c=$
_.d=a
_.a$=b
_.b$=c
_.c$=d},
js:function js(){},
IC(a,b,c){var s=new A.im(b,c)
s.iz(a,b,c)
return s},
lS(a,b,c){if(c==null){if(!A.ad(a.hasAttribute(b)))return
a.removeAttribute(b)}else{if(A.a8(a.getAttribute(b))===c)return
a.setAttribute(b,c)}},
bF:function bF(){},
ii:function ii(a,b,c){var _=this
_.d=$
_.e=null
_.d$=a
_.w$=b
_.x$=c
_.c=_.b=_.a=null},
md:function md(a){this.a=a},
me:function me(){},
mf:function mf(a,b,c){this.a=a
this.b=b
this.c=c},
ik:function ik(){var _=this
_.d=$
_.c=_.b=_.a=null},
mg:function mg(){},
bU:function bU(a,b,c,d){var _=this
_.d=a
_.e=!1
_.d$=b
_.w$=c
_.x$=d
_.c=_.b=_.a=null},
iX:function iX(a,b,c,d){var _=this
_.d=a
_.d$=b
_.w$=c
_.x$=d
_.c=_.b=_.a=null},
cC:function cC(){},
cy:function cy(){},
im:function im(a,b){this.a=a
this.b=b
this.c=null},
mm:function mm(a){this.a=a},
jB:function jB(){},
jC:function jC(){},
jD:function jD(){},
jE:function jE(){},
jZ:function jZ(){},
k_:function k_(){},
LY(a){var s,r,q=a.CW
if(q==null)s=null
else{q=q.e$
q.toString
s=q}while(s instanceof A.bF){r=s.gaJ()
q=r instanceof $.E4()
if(q)return r
s=s.a}return null},
LZ(a,b){var s,r
if(b!=null){s=A.m(A.m(v.G.document).createRange())
s.selectNodeContents(b)
return A.iL(A.m(A.m(s.createContextualFragment(a)).childNodes))}r=A.m(A.m(v.G.document).createElement("template"))
r.innerHTML=a
return A.iL(A.m(A.m(r.content).childNodes))},
fK:function fK(a,b){this.c=a
this.a=b},
hs:function hs(a,b){this.b=a
this.a=b},
jY:function jY(a,b,c,d,e,f){var _=this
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
jF:function jF(a){var _=this
_.d=a
_.c=_.b=_.a=null},
oB:function oB(){},
jt:function jt(a){this.a=a},
k8:function k8(){},
oi:function oi(){},
FN(a){if(a==1/0||a==-1/0)return B.e.n(a).toLowerCase()
return B.e.b2(a)===a?B.e.n(B.e.ar(a)):B.e.n(a)},
hD:function hD(){},
wa:function wa(a,b){this.a=a
this.b=b},
Bk:function Bk(a,b){this.a=a
this.b=b},
Lp(a,b){var s=t.N
return a.kx(0,new A.Ck(b),s,s)},
ja:function ja(){},
jb:function jb(){},
k4:function k4(){},
Ck:function Ck(a){this.a=a},
k5:function k5(){},
hY:function hY(){},
jo:function jo(){},
fP:function fP(a,b){this.a=a
this.b=b},
iZ:function iZ(){},
no:function no(a,b){this.a=a
this.b=b},
KJ(a){var s=A.ip(t.R),r=($.bd+1)%16777215
$.bd=r
return new A.hv(null,!1,!1,s,r,a,B.M)},
m9(a,b){if(A.bO(a)!==A.bO(b)||!J.j(a.a,b.a))return!1
if(a instanceof A.dx&&a.b!==t.x.a(b).b)return!1
return!0},
IA(a,b){var s,r=t.R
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
Kg(a){a.cp()
a.br(A.EY())},
i5:function i5(a,b){var _=this
_.a=a
_.c=_.b=!1
_.d=b
_.e=null},
lY:function lY(a,b){this.a=a
this.b=b},
fc:function fc(){},
dx:function dx(a,b,c,d,e,f,g){var _=this
_.b=a
_.d=b
_.e=c
_.f=d
_.r=e
_.w=f
_.a=g},
ih:function ih(a,b,c,d,e,f,g){var _=this
_.ry=_.bB=null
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
ij:function ij(){},
ez:function ez(a,b){this.b=a
this.a=b},
je:function je(a,b,c,d,e,f){var _=this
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
dD:function dD(a,b){this.b=a
this.a=b},
jL:function jL(a,b,c,d,e,f,g){var _=this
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
ia:function ia(){},
hu:function hu(a,b,c){this.b=a
this.c=b
this.a=c},
hv:function hv(a,b,c,d,e,f,g){var _=this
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
ac:function ac(){},
eJ:function eJ(a,b){this.a=a
this.b=b},
Q:function Q(){},
mi:function mi(a){this.a=a},
mj:function mj(){},
mk:function mk(a){this.a=a},
ml:function ml(a,b){this.a=a
this.b=b},
mh:function mh(){},
d0:function d0(a,b){this.a=null
this.b=a
this.c=b},
jQ:function jQ(a){this.a=a},
z5:function z5(a){this.a=a},
en:function en(){},
iD:function iD(){},
bA:function bA(a,b){this.a=a
this.$ti=b},
fx:function fx(){},
fB:function fB(){},
es:function es(){},
eq:function eq(){},
bz:function bz(){},
cN:function cN(){},
bh:function bh(){},
j5:function j5(a,b,c,d){var _=this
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
ey:function ey(){},
j6:function j6(a,b,c){var _=this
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
GX(a){return a},
H4(a,b){var s,r,q,p,o,n,m,l
for(s=b.length,r=1;r<s;++r){if(b[r]==null||b[r-1]!=null)continue
for(;s>=1;s=q){q=s-1
if(b[q]!=null)break}p=new A.ar("")
o=a+"("
p.a=o
n=A.D(b)
m=n.i("c_<1>")
l=new A.c_(b,0,s,m)
l.dY(b,0,s,n.c)
m=o+new A.U(l,m.i("b(P.E)").a(new A.CV()),m.i("U<P.E,b>")).B(0,", ")
p.a=m
p.a=m+("): part "+(r-1)+" was null, but part "+r+" was not.")
throw A.l(A.ak(p.n(0),null))}},
ma:function ma(a){this.a=a},
mb:function mb(){},
mc:function mc(){},
CV:function CV(){},
ek:function ek(){},
iP(a,b){var s,r,q,p,o,n,m=b.i2(a)
b.bl(a)
if(m!=null)a=B.a.M(a,m.length)
s=t.s
r=A.c([],s)
q=A.c([],s)
s=a.length
if(s!==0){if(0>=s)return A.i(a,0)
p=b.b9(a.charCodeAt(0))}else p=!1
if(p){if(0>=s)return A.i(a,0)
B.b.t(q,a[0])
o=1}else{B.b.t(q,"")
o=0}for(n=o;n<s;++n)if(b.b9(a.charCodeAt(n))){B.b.t(r,B.a.A(a,o,n))
B.b.t(q,a[n])
o=n+1}if(o<s){B.b.t(r,B.a.M(a,o))
B.b.t(q,"")}return new A.ne(b,m,r,q)},
ne:function ne(a,b,c,d){var _=this
_.a=a
_.b=b
_.d=c
_.e=d},
FP(a){return new A.iQ(a)},
iQ:function iQ(a){this.a=a},
Ja(){var s,r,q,p,o,n,m,l,k=null
if(A.nF().gav()!=="file")return $.hU()
if(!B.a.aB(A.nF().gaQ(),"/"))return $.hU()
s=A.GE(k,0,0)
r=A.GB(k,0,0,!1)
q=A.GD(k,0,0,k)
p=A.GA(k,0,0)
o=A.BQ(k,"")
if(r==null)if(s.length===0)n=o!=null
else n=!0
else n=!1
if(n)r=""
n=r==null
m=!n
l=A.GC("a/b",0,3,k,"",m)
if(n&&!B.a.E(l,"/"))l=A.EI(l,m)
else l=A.e5(l)
if(A.hK("",s,n&&B.a.E(l,"//")?"":r,o,l,q,p).f6()==="a\\b")return $.ki()
return $.HE()},
nx:function nx(){},
iS:function iS(a,b,c){this.d=a
this.e=b
this.f=c},
jk:function jk(a,b,c,d){var _=this
_.d=a
_.e=b
_.f=c
_.r=d},
jm:function jm(a,b,c,d){var _=this
_.d=a
_.e=b
_.f=c
_.r=d},
Ee(a,b){if(b<0)A.Z(A.b0("Offset may not be negative, was "+b+"."))
else if(b>a.c.length)A.Z(A.b0("Offset "+b+u.s+a.gm(0)+"."))
return new A.io(a,b)},
nq:function nq(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=null},
io:function io(a,b){this.a=a
this.b=b},
eK:function eK(a,b,c){this.a=a
this.b=b
this.c=c},
ID(a,b){var s=A.IE(A.c([A.Kc(a,!0)],t.g7)),r=new A.mM(b).$0(),q=B.e.n(B.b.ga4(s).b+1),p=A.IF(s)?0:3,o=A.D(s)
return new A.ms(s,r,null,1+Math.max(q.length,p),new A.U(s,o.i("d(1)").a(new A.mu()),o.i("U<1,d>")).bX(0,B.aY),!A.N_(new A.U(s,o.i("E?(1)").a(new A.mv()),o.i("U<1,E?>"))),new A.ar(""))},
IF(a){var s,r,q
for(s=0;s<a.length-1;){r=a[s];++s
q=a[s]
if(r.b+1!==q.b&&J.j(r.c,q.c))return!1}return!0},
IE(a){var s,r,q=A.MS(a,new A.mx(),t.C,t.K)
for(s=A.z(q),r=new A.bw(q,q.r,q.e,s.i("bw<2>"));r.l();)J.Fk(r.d,new A.my())
s=s.i("aH<1,2>")
r=s.i("dB<q.E,bB>")
s=A.R(new A.dB(new A.aH(q,s),s.i("q<bB>(q.E)").a(new A.mz()),r),r.i("q.E"))
return s},
Kc(a,b){var s=new A.z4(a).$0()
return new A.aN(s,!0,null)},
Ke(a){var s,r,q,p,o,n,m=a.gam()
if(!B.a.p(m,"\r\n"))return a
s=a.gH().gah()
for(r=m.length-1,q=0;q<r;++q)if(m.charCodeAt(q)===13&&m.charCodeAt(q+1)===10)--s
r=a.gK()
p=a.gZ()
o=a.gH().ga5()
p=A.j1(s,a.gH().gaf(),o,p)
o=A.a3(m,"\r\n","\n")
n=a.gaH()
return A.nr(r,p,o,A.a3(n,"\r\n","\n"))},
Kf(a){var s,r,q,p,o,n,m
if(!B.a.aB(a.gaH(),"\n"))return a
if(B.a.aB(a.gam(),"\n\n"))return a
s=B.a.A(a.gaH(),0,a.gaH().length-1)
r=a.gam()
q=a.gK()
p=a.gH()
if(B.a.aB(a.gam(),"\n")){o=A.Dq(a.gaH(),a.gam(),a.gK().gaf())
o.toString
o=o+a.gK().gaf()+a.gm(a)===a.gaH().length}else o=!1
if(o){r=B.a.A(a.gam(),0,a.gam().length-1)
if(r.length===0)p=q
else{o=a.gH().gah()
n=a.gZ()
m=a.gH().ga5()
p=A.j1(o-1,A.Gk(s),m-1,n)
q=a.gK().gah()===a.gH().gah()?p:a.gK()}}return A.nr(q,p,r,s)},
Kd(a){var s,r,q,p,o
if(a.gH().gaf()!==0)return a
if(a.gH().ga5()===a.gK().ga5())return a
s=B.a.A(a.gam(),0,a.gam().length-1)
r=a.gK()
q=a.gH().gah()
p=a.gZ()
o=a.gH().ga5()
p=A.j1(q-1,s.length-B.a.bU(s,"\n")-1,o-1,p)
return A.nr(r,p,s,B.a.aB(a.gaH(),"\n")?B.a.A(a.gaH(),0,a.gaH().length-1):a.gaH())},
Gk(a){var s,r=a.length
if(r===0)return 0
else{s=r-1
if(!(s>=0))return A.i(a,s)
if(a.charCodeAt(s)===10)return r===1?0:r-B.a.dC(a,"\n",r-2)-1
else return r-B.a.bU(a,"\n")-1}},
ms:function ms(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
mM:function mM(a){this.a=a},
mu:function mu(){},
mt:function mt(){},
mv:function mv(){},
mx:function mx(){},
my:function my(){},
mz:function mz(){},
mw:function mw(a){this.a=a},
mN:function mN(){},
mA:function mA(a){this.a=a},
mH:function mH(a,b,c){this.a=a
this.b=b
this.c=c},
mI:function mI(a,b){this.a=a
this.b=b},
mJ:function mJ(a){this.a=a},
mK:function mK(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
mF:function mF(a,b){this.a=a
this.b=b},
mG:function mG(a,b){this.a=a
this.b=b},
mB:function mB(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
mC:function mC(a,b,c){this.a=a
this.b=b
this.c=c},
mD:function mD(a,b,c){this.a=a
this.b=b
this.c=c},
mE:function mE(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
mL:function mL(a,b,c){this.a=a
this.b=b
this.c=c},
aN:function aN(a,b,c){this.a=a
this.b=b
this.c=c},
z4:function z4(a){this.a=a},
bB:function bB(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
j1(a,b,c,d){if(a<0)A.Z(A.b0("Offset may not be negative, was "+a+"."))
else if(c<0)A.Z(A.b0("Line may not be negative, was "+c+"."))
else if(b<0)A.Z(A.b0("Column may not be negative, was "+b+"."))
return new A.bZ(d,a,c,b)},
bZ:function bZ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
j2:function j2(){},
j3:function j3(){},
J6(a,b,c){return new A.ew(c,a,b)},
j4:function j4(){},
ew:function ew(a,b,c){this.c=a
this.a=b
this.b=c},
ex:function ex(){},
nr(a,b,c,d){var s=new A.cL(d,a,b,c)
s.iB(a,b,c)
if(!B.a.p(d,c))A.Z(A.ak('The context line "'+d+'" must contain "'+c+'".',null))
if(A.Dq(d,c,a.gaf())==null)A.Z(A.ak('The span text "'+c+'" must start at column '+(a.gaf()+1)+' in a line within "'+d+'".',null))
return s},
cL:function cL(a,b,c,d){var _=this
_.d=a
_.a=b
_.b=c
_.c=d},
j9:function j9(a,b,c){this.c=a
this.a=b
this.b=c},
nw:function nw(a,b){var _=this
_.a=a
_.b=b
_.c=0
_.e=_.d=null},
Gf(a,b,c,d,e){var s=A.Mg(new A.wc(c),t.m)
s=s==null?null:A.bk(s)
if(s!=null)a.addEventListener(b,s,!1)
return new A.h9(a,b,s,!1,e.i("h9<0>"))},
Mg(a,b){var s=$.Y
if(s===B.t)return a
return s.hl(a,b)},
Ec:function Ec(a,b){this.a=a
this.$ti=b},
h8:function h8(){},
jG:function jG(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.$ti=d},
h9:function h9(a,b,c,d,e){var _=this
_.b=a
_.c=b
_.d=c
_.e=d
_.$ti=e},
wc:function wc(a){this.a=a},
FZ(a){var s,r,q=t.N
q=A.x(q,q)
s=t.Y.a(a.h(0,"filter"))
s=(s==null?B.R:s).gag()
s=s.gD(s)
while(s.l()){r=s.gq()
q.j(0,A.a(r.a),A.a(r.b))}s=A.G(a.h(0,"sort"))
r=a.h(0,"search")
return new A.fN(q,s,A.a(r==null?"":r))},
Ea(a,b){var s=t.t,r=t.N,q=t.S,p=t.bP
return new A.hX(a,b,B.aK,B.K,A.c([],s),new A.fN(A.x(r,r),A.c([],s),""),A.x(q,t.gv),A.aY(q),A.x(r,t.z),B.K,A.x(r,t.u),A.x(r,q),A.aY(q),B.K,B.K,A.x(p,r),A.x(p,t.P),B.bG,B.L,B.bH,A.c([],t.kU),A.c([],t.f7),A.c([],t.n7),A.mq(null,t.H),A.x(r,t.q))},
Ib(a,b){var s,r,q
if(B.d5.p(0,a))return!1
s=b.h(0,"patch")
r=!0
if(a==="patch"){q=t.f
if(q.b(s))if(s.h(0,"delete")==null)r=q.b(s.h(0,"insert"))&&q.a(s.h(0,"insert")).h(0,"at")!=null}return r},
kD(a){var s,r,q,p
if(!A.cX(a)||a===0)return""
s=a*1000
if(s<-864e13||s>864e13)A.Z(A.an(s,-864e13,864e13,"millisecondsSinceEpoch",null))
r=new A.b2(s,0,!1)
q=new A.b2(Date.now(),0,!1)
p=""+A.En(r)+":"+B.a.bo(""+A.Eo(r),2,"0")
return A.bJ(r)===A.bJ(q)&&A.cF(r)===A.cF(q)&&A.fI(r)===A.fI(q)?p:""+A.fI(r)+"."+A.cF(r)+". "+p},
bs(a){var s,r,q,p=A.a(a==null?"":a)
if(p==="run")return"Mappe rechnen"
if(p==="recalculate")return"Neu berechnen"
for(s=B.c0.gag(),s=s.gD(s);s.l();){r=s.gq()
q=r.a
if(B.a.E(p,q))return r.b+B.a.M(p,q.length)}return p},
Fn(a5,a6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=null,d=B.a.v(a6),c=t.gm,b=A.c([],c),a=a5.c.b===B.i&&a5.ap==null?a5.gO():e,a0=A.c([],t.s),a1=a==null,a2=A.G(a1?e:a.h(0,"columns")),a3=a2.length,a4=0
for(;a4<a2.length;a2.length===a3||(0,A.o)(a2),++a4)a0.push(A.n(a2[a4].h(0,"name")))
s=new A.lJ(a0)
if(!a1&&!J.j(a.h(0,"kind"),"cells")){r=A.p("^(?:filter\\w*|nur)\\s+(.+?)\\s*(<=|>=|!=|=|<|>|enth\xe4lt)\\s*(.+)$",!1,!1,!1).W(d)
if(r!=null){a0=r.b
if(1>=a0.length)return A.i(a0,1)
a2=a0[1]
a2.toString
q=s.$1(a2)
a2={}
a2.a=null
if(typeof q=="string"){a2.a=q
a3=a0.length
if(2>=a3)return A.i(a0,2)
p=a0[2]
if(3>=a3)return A.i(a0,3)
B.b.t(b,new A.as("Filtern: "+q+" "+A.a(p)+" "+A.a(a0[3]),"Zeilen",new A.lD(a2,a5,r)))}}o=A.p("^such\\w*\\s+(.+)$",!1,!1,!1).W(d)
if(o!=null){a0=o.b
if(1>=a0.length)return A.i(a0,1)
B.b.t(b,new A.as("Suchen: "+A.a(a0[1]),"Zeilen",new A.lE(a5,o)))}n=A.p("^([\\p{L}_][\\p{L}\\p{N}_]*)\\s*=\\s*(.+)$",!0,!1,!0).W(d)
if(n!=null){a0=n.b
if(1>=a0.length)return A.i(a0,1)
a2=a0[1]
a2.toString
m=s.$1(a2)
a2=a0.length
if(m==null){if(1>=a2)return A.i(a0,1)
a3=a0[1]
if(2>=a2)return A.i(a0,2)
a0=new A.as("Neue Spalte: "+A.a(a3)+" = "+A.a(a0[2]),"berechnet",new A.lF(a5,d))}else{if(2>=a2)return A.i(a0,2)
a0=new A.as("Formel f\xfcr "+m+": = "+A.a(a0[2]),"Spalte",new A.lG(a5,m,n))}B.b.t(b,a0)}}l=A.c([],c)
k=new A.lQ(new A.lP(l))
o=a5.gc1()
c=a1?e:a.h(0,"kind")
if(c==null)c="table"
a0=B.C.h(0,c)
c=a0==null?A.a(c):a0
k.$2(o.d,c)
k.$2(o.a,"")
c=o.b
c=c==null?e:c.a
if(c==null)c=B.bJ
a0=c.length
a4=0
for(;a4<c.length;c.length===a0||(0,A.o)(c),++a4){a=c[a4]
for(a1=a.b,a2=a1.length,a3=a.a,j=0;j<a1.length;a1.length===a2||(0,A.o)(a1),++j)k.$2(a1[j].b,a3)}for(c=o.e,a0=c.length,a4=0;a4<c.length;c.length===a0||(0,A.o)(c),++a4){i=c[a4]
a1=i.r
if(a1!=null&&i.f!=="+"&&!i.x){a2=i.Q
if(a2==null)a2="Blatt"
B.b.t(l,new A.as("Gehe zu "+i.f,a2,a1))}}c=B.a.aw(d.toLowerCase(),A.p("[^\\p{L}\\p{N}]+",!0,!1,!0))
a0=A.D(c)
a1=a0.i("y<1>")
h=A.R(new A.y(c,a0.i("A(1)").a(new A.lH()),a1),a1.i("q.E"))
g=new A.lL(d,h)
c=A.c([],t.n8)
for(a0=l.length,a4=0;a4<l.length;l.length===a0||(0,A.o)(l),++a4){m=l[a4]
f=g.$1(m.a)
if(A.cX(f))c.push(new A.C(f,m))}a0=A.c([],t.jb)
for(c=A.aR(c,0,t.hP),a1=J.X(c.a),a2=c.b,c=new A.a6(a1,a2,A.z(c).i("a6<1>"));c.l();){a3=c.c
a3=a3>=0?new A.C(a2+a3,a1.gq()):A.Z(A.ag())
r=a3.b
a0.push(new A.as(r.a,a3.a,r.b))}B.b.aL(a0,new A.lI())
c=A.R(b,t.c4)
for(a1=a0.length,a4=0;a4<a0.length;a0.length===a1||(0,A.o)(a0),++a4)c.push(a0[a4].c)
return A.af(c,0,A.aD(10,"count",t.S),A.D(c).c).aX(0)},
Id(a){return new A.au(null,null,null,!0,"k",new A.kW(a),"",new A.kX(a),"Befehl \u2026 (Strg/\u2318 K)","Tippen, was geschehen soll: \xbbsortieren menge\xab, \xbbfilter region = nord\xab, \xbbgruppieren region\xab, \xbbbetrag = menge*preis\xab, \xbbsuche m\xfcller\xab, der Name einer Tabelle, eines Knopfs \u2026",!1,!1,!0)},
Il(a,b,c,d,e){var s,r,q=a.p1
if(!B.a.E(B.a.bq(c),"=")){s=A.p("^\\(?pl\\.",!0,!1,!1)
r=B.a.bq(c)
s=s.b.test(r)}else s=!0
if(!s||B.a.v(c)===B.a.v(e)){if(q==null)return
s=a.R8
if(s!=null)s.bi()
a.sc2(null)
a.p1=null
return a.G()}s=a.c.c
s.toString
a.p1=new A.eS([d,s,b,c])
if((q==null?null:q.a[3])===c)return
A.Fm(a)
a.G()},
Fm(a){var s=a.R8
if(s!=null)s.bi()
a.R8=A.Er(B.ba,new A.ly(a))},
Ih(a,b,c){var s=A.p("^=?\\s*\\(?pl\\.",!0,!1,!1),r=B.a.bq(c)
if(s.b.test(r))return'pl.col("'+b+'")'
s=!1
if(!a.gS()||A.c0(a,a.c.c)){r=A.p("^[A-Za-z_][A-Za-z0-9_]*$",!0,!1,!1)
if(r.b.test(b)){s=A.p("^[A-Za-z]{1,3}\\d+$",!0,!1,!1)
s=!s.b.test(b)}}return s?b:"[@["+b+"]]"},
Fl(a,b){var s=a.R8
if(s!=null)s.bi()
a.sc2(null)
a.p1=null
a.p3=new A.eQ(b.length,++a.p4,b)
a.G()},
Ik(a,b,c){var s,r,q,p,o,n,m,l,k
if(b==null)return B.aG
s=A.c([],t.fR)
for(r=c.length,q=0;q<c.length;c.length===r||(0,A.o)(c),++q){p=c[q]
o=A.p("(?<![\\p{L}\\p{N}_])"+A.F3(p)+"(?![\\p{L}\\p{N}_])",!0,!1,!0).W(b)
n=o==null?null:o.b.index
if(n!=null)B.b.t(s,new A.C(n,p))}B.b.aL(s,new A.lx())
r=A.x(t.N,t.S)
for(o=A.aR(s,0,t.bP),m=J.X(o.a),l=o.b,o=new A.a6(m,l,A.z(o).i("a6<1>"));o.l();){k=o.c
k=k>=0?new A.C(l+k,m.gq()):A.Z(A.ag())
r.j(0,k.b.b,B.e.an(k.a,6))}return r},
Ii(a,b){var s,r,q,p,o,n,m,l,k=null,j=a.p1
j.toString
s=a.p2
r=s==null?k:s.a
s=r===j.a[3]?s:k
r=s==null
q=k
if(!r){p=s.b
if(!(p==null)){o=A.z(p).i("bW<2>")
o=A.jc(new A.bW(p,o),6,o.i("q.E"))
p=A.z(o)
p=A.fz(o,p.i("b(q.E)").a(A.Nn()),p.i("q.E"),t.N)
p=A.R(p,A.z(p).i("q.E"))
q=p}}p=A.c([B.dz],t.T)
if(r)p.push(B.eJ)
else{o=s.c
if(o!=null){n=A.kg(o)
m=B.b.gC(B.a.aw(n,A.p("(?<=[.;:])\\s",!0,!1,!1)))
l=m.length
if(l<=90)n=l<n.length?m+" \u2026":m
else n=B.a.l4(B.a.A(m,0,90))+" \u2026"
p.push(new A.k("So nicht: "+n,B.r,A.kg(o),k))}else if(q==null)p.push(B.ea)
else{if(q.length===0)o="keine Zeilen"
else{o=B.b.B(q," \xb7 ")
o+=s.b.a>6?" \u2026":""}p.push(new A.k(o,B.V,u.m,k))}}p.push(new A.f("take",k,k,B.d,k,"\u2713 \xdcbernehmen",(r?k:s.c)!=null?k:new A.lf(a,j),"Enter",!1,!1,k,k,B.c))
p.push(new A.f("discard",k,k,B.d,k,"\u2715 Verwerfen",new A.lg(a,b),"Esc",!1,!1,k,k,B.c))
return p},
dp(a,b){return a.k(new A.kG(a,b))},
cs(a){return A.If(a)},
If(a){var s=0,r=A.v(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g,f
var $async$cs=A.w(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:s=3
return A.h(A.hg(a),$async$cs)
case 3:s=4
return A.h(A.hr(a),$async$cs)
case 4:s=5
return A.h(A.B5(a),$async$cs)
case 5:n=a.go
k=a.gO()
if(a.RG!=="card"||n==null||k==null||J.j(k.h(0,"kind"),"cells")||!B.b.aA(A.G(k.h(0,"columns")),new A.ld(n))){a.ses(null)
s=1
break}j=A.FZ(a.Q.gf9())
j.a.U(0,n)
m=j
p=7
i=a.rx
i=i==null?null:i.h(0,"column")
if(!J.j(i,n))a.ct=""
l=A.x(t.N,t.z)
J.ax(l,"store",a.c.a)
J.ax(l,"region",a.c.c)
J.ax(l,"column",n)
J.ax(l,"view",m.gaY())
J.ax(l,"most",50)
i=B.a.v(a.ct)
if(i.length!==0)J.ax(l,"search",i)
f=a
s=10
return A.h(a.a.$2("profile",l),$async$cs)
case 10:f.ses(c)
p=2
s=9
break
case 7:p=6
g=o.pop()
a.ses(null)
s=9
break
case 6:s=2
break
case 9:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$cs,r)},
Ic(b6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0=null,b1="value",b2="kind",b3="number",b4=b6.rx,b5=b6.go
if(b4==null||b5==null||!J.j(b4.h(0,"column"),b5))return B.bi
s=b6.Q.a.h(0,b5)
r=B.a.v(s==null?"":s)
q=A.Ho(r)
if(q==null)if(r.toLowerCase()==="leer"){s=A.c([null],t.o)
q=s}else{s=B.a.E(r,"=")&&!B.a.E(r,"==")?A.c([B.a.v(B.a.M(r,1))],t.o):b0
q=s}p=new A.kS(q,r,b6,b5)
o=A.G(b4.h(0,"top"))
n=A.G(b4.h(0,"bins"))
s=t.P
m=A.R(o,s)
B.b.u(m,n)
l=B.b.aC(m,0,new A.kK(),t.n)
k=A.I(b4.h(0,"empty"))
j=A.I(b4.h(0,"distinct"))
m=b6.gO()
m=A.G(m==null?b0:m.h(0,"columns"))
i=A.D(m)
h=A.T(new A.y(m,i.i("A(1)").a(new A.kL(b5)),i.i("y<1>")),s)
m=h==null
g=m?b0:h.h(0,"polars")
if(g==null)g=m?b0:h.h(0,"dtype")
f=A.hP(g)
if(f!=null){m=t.N
i=t.z
e=A.x(m,i)
for(d=o.length,c=0;c<o.length;o.length===d||(0,A.o)(o),++c){b=o[c]
e.j(0,A.a(b.h(0,b1)),b.h(0,"n"))}B.b.a8(o)
d=A.c([],t.t)
for(a=f.length,c=0;c<f.length;f.length===a||(0,A.o)(f),++c){b=f[c]
a0=e.h(0,b)
d.push(A.e(["value",b,"n",a0==null?0:a0],m,i))}B.b.u(o,d)}a1=B.a.v(b6.ct).toLowerCase()
m=a1.length===0
i=!m
if(i&&A.hP(g)!=null)B.b.l1(o,new A.kM(a1))
a2=m?A.af(o,0,A.aD(12,"count",t.S),A.D(o).c).aX(0):o
e=A.c([new A.k(b5,B.m,b0,b0)],t.T)
if(A.eb(g).length!==0)e.push(new A.k(A.eb(g),B.h,b0,b0))
if(o.length>6||i)e.push(new A.au(b0,b0,b0,!1,b0,b0,b6.ct,new A.kN(b6),"Werte suchen \u2026",b0,!1,!1,!1))
if(q!=null)e.push(new A.f("all.values",b0,b0,B.d,b0,"(Alle ausw\xe4hlen)",new A.kO(b6,b5),"Alle Werte zeigen",!1,!1,b0,b0,B.c))
i=A.a(b4.h(0,"count"))
d=k===0?"":" \xb7 "+k+" leer"
e.push(new A.k(i+" Werte \xb7 "+j+" verschiedene"+d,B.h,b0,b0))
if(J.j(b4.h(0,b2),b3)&&b4.h(0,"min")!=null)e.push(new A.k("von "+A.aB(b4.h(0,"min"))+" bis "+A.aB(b4.h(0,"max"))+" \xb7 Mittel "+A.aB(b4.h(0,"mean")),B.h,b0,b0))
for(i=a2.length,c=0;c<a2.length;a2.length===i||(0,A.o)(a2),++c){b=a2[c]
if(J.j(b4.h(0,b2),b3)){a3=B.a.v(A.a(b.h(0,b1)))
d=A.dL(a3,b0)
if(d==null)d=A.fJ(a3)
d=A.aB(d==null?b.h(0,b1):d)}else d=A.hS(b.h(0,b1),g)
a3=B.a.v(A.a(b.h(0,b1)))
a4=A.dL(a3,b0)
if(a4==null)a4=A.fJ(a3)
A:{if(a4!=null){a=J.j(b4.h(0,b2),b3)
a5=a4}else{a5=b0
a=!1}if(a){a=A.aP(a5)
break A}a=A.a(b.h(0,b1))
a0=!0
if(B.a.v(a)===a)if(a.length!==0)if(!B.a.p(a,A.p('[;"<>=]|\\s(?:und|and)\\s',!1,!1,!1)))if(A.c6(a)==null)if(A.f1(a)==null){a0=A.p("^leer$",!1,!1,!1)
a0=a0.b.test(a)}if(a0)a='"'+A.a3(a,'"','""')+'"'
break A}e.push(p.$4(d,a,A.aJ(b.h(0,"n")),l))}for(s=A.aR(n,0,s),i=J.X(s.a),d=s.b,s=new A.a6(i,d,A.z(s).i("a6<1>"));s.l();){a=s.c
a=a>=0?new A.C(d+a,i.gq()):A.Z(A.ag())
a6=a.b
a0=A.aB(a6.h(0,"from"))
a7=A.aB(a6.h(0,"to"))
a8=A.aJ(a6.h(0,"n"))
a9=A.aP(A.aJ(a6.h(0,"from")))
a=a.a===n.length-1?"<=":"<"
e.push(p.$5$filter(a0+" \u2013 "+a7,b0,a8,l,">= "+a9+" und "+a+" "+A.aP(A.aJ(a6.h(0,"to")))))}s=!1
if(n.length===0)if(m){s=A.D(a2)
s=j>new A.y(a2,s.i("A(1)").a(new A.kP()),s.i("y<1>")).gm(0)}if(s){s=A.D(a2)
e.push(new A.k("\u2026 und "+(j-new A.y(a2,s.i("A(1)").a(new A.kQ()),s.i("y<1>")).gm(0))+" weitere (suchen)",B.h,b0,b0))}if(k>0)e.push(p.$4("leer",b0,k,l))
if(r.length!==0)e.push(new A.f("unfilter",b0,b0,B.d,b0,"Filter l\xf6schen",new A.kR(b6,b5),b0,!1,!1,b0,b0,B.c))
return e},
ec(a,b,c){return A.Ig(a,b,c)},
Ig(a,b,c){var s=0,r=A.v(t.H),q=1,p=[],o,n,m,l,k,j
var $async$ec=A.w(function(d,e){if(d===1){p.push(e)
s=q}for(;;)switch(s){case 0:a.ap=b
a.sdJ(null)
s=b!=null?2:3
break
case 2:q=5
n=a.c
m=c==null?n.c:c
j=a
s=8
return A.h(a.R("step",A.e(["store",n.a,"back",b,"region",m],t.N,t.z)),$async$ec)
case 8:j.sdJ(e)
q=1
s=7
break
case 5:q=4
k=p.pop()
o=A.ae(k)
a.a7(A.a(o),!0)
a.ap=null
s=7
break
case 4:s=1
break
case 7:case 3:a.G()
return A.t(null,r)
case 1:return A.r(p.at(-1),r)}})
return A.u($async$ec,r)},
Ie(a8){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5=null,a6="by",a7=a8.y
a7=a7==null?a5:a7.h(0,"undo")
s=t.g
s.a(a7)
r=a7==null?B.l:a7
a7=a8.y
q=s.a(a7==null?a5:a7.h(0,"redo"))
if(q==null)q=B.l
a7=a8.y
p=new A.lb(A.G(a7==null?a5:a7.h(0,"steps")))
a7=a8.y
o=A.aw(a7==null?a5:a7.h(0,"kept"))
if(o==null)o=0
a7=a8.y
n=A.G(a7==null?a5:a7.h(0,"versions"))
a7=a8.y
m=A.G(a7==null?a5:a7.h(0,"journal"))
l=new A.la()
a7=A.c([B.et],t.T)
if(o>0){if(o<1e6)s=""+B.f.hn(o/1000)+" KB"
else s=o<1e9?""+B.f.ar(o/1e6)+" MB":A.aP(B.f.ar(o/1e8)/10)+" GB"
k=a8.y
k=J.j(k==null?a5:k.h(0,"copies"),!0)?" (jeder Stand eine ganze Kopie: dieses Laufwerk kann Dateien nicht teilen)":""
a7.push(new A.k("belegt "+s+k,B.h,a5,a5))}s=J.aa(r)
if(s.gL(r)&&J.cZ(q))a7.push(B.eL)
k=t.z
j=A.aR(q,0,k)
j=A.R(j,A.z(j).i("q.E"))
i=A.D(j).i("cI<1>")
j=new A.cI(j,i)
j=new A.S(j,j.gm(0),i.i("S<P.E>"))
i=i.i("P.E")
while(j.l()){h={}
g=j.d
if(g==null)g=i.a(g)
h.a=h.b=null
h.b=g.a
f=g.b
h.a=f
a7.push(new A.f("redo.to",a5,a5,B.d,a5,"\u21b7 "+A.bs(f),new A.l4(h,a8),"Zur\xfcckgenommen. Klick: bis hierher wiederholen",!1,!0,a5,a5,B.h))}if(s.gY(r)||J.cr(q)){j=a8.ap==null
a7.push(new A.f("state.now",a5,a5,B.d,a5,"Stand von jetzt",j?a5:new A.l5(a8),a5,j,!0,a5,a5,B.c))}for(k=A.aR(r,0,k),j=J.X(k.a),i=k.b,k=new A.a6(j,i,A.z(k).i("a6<1>")),h=t.s,g=t.gS,e=t.k;k.l();){d={}
c=k.c
c=c>=0?new A.C(i+c,j.gq()):A.Z(A.ag())
d.a=null
b=c.a
d.a=b
c=A.bs(c.b)
a=a8.ap
a0=s.gm(r)
a1=d.a
a7.push(new A.f(a5,a5,a5,B.d,a5,c,new A.l6(d,a8),"Zeigt den Stand nach diesem Schritt und was er ge\xe4ndert hat",a===b+1,!0,a5,new A.y(A.c([""+(a0-a1),p.$1(a1)],h),g.a(new A.l7()),e).B(0," \xb7 "),B.c))}a7.push(B.eE)
a7.push(new A.f("save.version",a5,a5,B.d,a5,"Version speichern \u2026",new A.l8(a8),"Den Stand von jetzt unter einem Namen behalten",!1,!1,a5,a5,B.c))
for(s=n.length,a2=0;a2<n.length;n.length===s||(0,A.o)(n),++a2){a3=n[a2]
k=A.a(a3.h(0,"name"))
j=A.c([],h)
if(A.a(a3.h(0,a6)).length!==0)j.push(A.a(a3.h(0,a6)))
j.push(A.kD(a3.h(0,"at")))
a7.push(new A.f("restore",a5,a5,B.d,a5,k,new A.l9(a8,a3),"Diese Version wiederherstellen",!1,!0,a5,B.b.B(j,", "),B.c))}if(m.length!==0)a7.push(B.ew)
for(s=m.length,a2=0;a2<m.length;m.length===s||(0,A.o)(m),++a2){a4=m[a2]
k=l.$1(a4)
j=A.c([],h)
if(A.a(a4.h(0,a6)).length!==0)j.push(A.a(a4.h(0,a6)))
j.push(A.kD(a4.h(0,"at")))
a7.push(new A.k(k,B.c,B.b.B(j,", "),a5))}return a7},
Im(a){var s,r,q,p,o,n,m,l
if(J.j(a.h(0,"new"),!0))return"neu"
if(J.j(a.h(0,"gone"),!0))return"gel\xf6scht"
s=t.g
r=s.a(a.h(0,"added"))
if(r==null)r=B.l
q=s.a(a.h(0,"removed"))
if(q==null)q=B.l
s=A.aw(a.h(0,"after"))
if(s==null)s=0
p=A.aw(a.h(0,"before"))
o=s-(p==null?0:p)
n=A.aw(a.h(0,"count"))
if(n==null)n=0
s=A.c([],t.s)
p=J.aa(r)
if(p.gY(r)){m=p.gm(r)===1?"Spalte":"Spalten"
s.push(m+" "+p.B(r,", ")+" neu")}p=J.aa(q)
if(p.gY(q)){m=p.gm(q)===1?"Spalte":"Spalten"
s.push(m+" "+p.B(q,", ")+" weg")}if(o!==0){p=Math.abs(o)
m=p===1?"Zeile":"Zeilen"
l=o>0?"mehr":"weniger"
s.push(A.a(p)+" "+m+" "+l)}if(n>0){p=n===1?"Zelle":"Zellen"
s.push(A.a(n)+" "+p+" anders")}return B.b.B(s,", ")},
Ij(a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3=null,a4="cells",a5="name",a6=a7.cu
a6.toString
s=a7.ap
s.toString
r=a7.y
r=r==null?a3:r.h(0,"undo")
q=t.g
q.a(r)
p=r==null?B.l:r
o=A.a8(a6.h(0,"region"))
r=t.Y.a(a6.h(0,"rows"))
n=r==null?a3:r.J(0,t.N,t.z)
if(n==null)n=A.x(t.N,t.z)
m=A.G(n.h(0,"rows"))
r=q.a(n.h(0,"index"))
if(r==null)r=B.l
l=J.b7(r,t.S)
k=A.G(a6.h(0,"tables"))
r=A.D(k)
q=t.P
j=A.T(new A.y(k,r.i("A(1)").a(new A.lm(o)),r.i("y<1>")),q)
r=t.z
i=A.x(t.bP,r)
h=A.G(j==null?a3:j.h(0,a4))
g=h.length
f=0
for(;f<h.length;h.length===g||(0,A.o)(h),++f){e=h[f]
i.j(0,new A.C(A.I(e.h(0,"row")),A.n(e.h(0,"column"))),e.h(0,"was"))}if(J.j(a6.h(0,"kind"),a4))d=B.bQ
else{h=A.c([],t.s)
for(g=A.G(a6.h(0,"columns")),c=g.length,f=0;f<g.length;g.length===c||(0,A.o)(g),++f)h.push(A.n(g[f].h(0,a5)))
d=h}b=A.dh(n.h(0,"total"))
if(b==null)b=0
a=new A.lv(a7,p)
h=s-1
r=A.bs(A.c9(p,h,r))
g=J.aa(p)
c=g.gm(p)
g=g.gm(p)
a0=s===1
a1=a0?a3:new A.ln(a7,a,s)
if(a0)h="Das ist der Stand von jetzt"
else{a0=s===2?"Schritt":"Schritte"
a0="Nimmt zur\xfcck, was danach kam: "+h+" "+a0+" (\xbbWiederholen\xab holt sie wieder)"
h=a0}a0=t.T
h=A.c([new A.k("Stand nach: "+r,B.o,a3,a3),new A.k("Schritt "+(c-s+1)+" von "+g+" \xb7 nur zum Ansehen",B.h,a3,a3),B.N,new A.f("back.here",a3,a3,B.d,a3,"Wiederherstellen",a1,h,!1,!1,a3,a3,B.c),new A.f("also.this",a3,a3,B.d,a3,"Diesen Schritt auch zur\xfccknehmen",new A.lo(a7,a,s),"Zur\xfcck zum Stand vor diesem Schritt",!1,!1,a3,a3,B.c),new A.f("now",a3,a3,B.d,a3,"Zum Stand von jetzt",new A.lp(a7),a3,!1,!1,a3,a3,B.c)],a0)
a1=A.c([B.eK],a0)
if(k.length===0)a1.push(B.dR)
for(r=k.length,f=0;f<k.length;k.length===r||(0,A.o)(k),++f){e=k[f]
if(J.j(e.h(0,"gone"),!0))a1.push(new A.k(A.a(e.h(0,a5))+": gel\xf6scht",B.h,a3,a3))
else a1.push(new A.f(a3,a3,a3,B.d,a3,A.a(e.h(0,a5))+": "+A.Im(e),new A.lq(a7,s,e),a3,J.j(e.h(0,a5),o),!1,a3,a3,B.c))}if(i.a!==0)a1.push(B.ev)
s=A.c([new A.M(B.j,h,a3),new A.M(B.j,a1,a3)],a0)
if(o==null)s.push(B.ct)
else{r=A.c([],t.iT)
for(h=d.length,f=0;f<d.length;d.length===h||(0,A.o)(d),++f){a2=d[f]
if(J.j(a6.h(0,"kind"),a4))g=""
else{g=A.G(a6.h(0,"columns"))
c=A.D(g)
c=A.T(new A.y(g,c.i("A(1)").a(new A.lr(a2)),c.i("y<1>")),q)
g=A.bP(c==null?a3:J.V(c,"dtype"))}r.push(new A.bT(a2,a3,a3,a3,a3,!1,B.d,g,B.A,!1,a3,"",new A.ls(),a3,a3,a3))}q=m.length
h=A.c([],t.bZ)
for(g=d.length,f=0;f<d.length;d.length===g||(0,A.o)(d),++f)h.push(B.a7)
g=m.length
g=b>g?new A.f(a3,a3,a3,B.d,a3,"Die ersten "+g+" von "+b+" Zeilen",a3,a3,!1,!1,a3,a3,B.c):a3
s.push(A.Eb(new A.lt(m,d,l,a6,i),a3,r,a3,a3,a3,h,!1,0,new A.lu(l),a3,g,a3,a3,q,a3))}return s},
Es(a){var s=a.z,r=A.D(s)
return A.T(new A.y(s,r.i("A(1)").a(new A.ow(a)),r.i("y<1>")),t.P)},
Et(a){var s=A.Es(a),r=A.I(s.h(0,"rows"))+5,q=A.I(s.h(0,"cols"))+2,p=a.k3
if(r<p)p=r
return new A.C(p,q<100?q:100)},
jq(a){var s=0,r=A.v(t.H),q,p,o
var $async$jq=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:if(A.Es(a)==null){s=1
break}p=a.c
o=a
s=3
return A.h(a.R("cells",A.e(["store",p.a,"sheet",p.c,"top",0,"left",0,"rows",A.Et(a).a,"cols",A.Et(a).b],t.N,t.z)),$async$jq)
case 3:o.skP(c)
case 1:return A.t(q,r)}})
return A.u($async$jq,r)},
G8(a,b){var s,r=A.c9(a,5,t.X)
A:{if(typeof r=="number"){s=A.Dr(r,b.h(0,"format"))
if(s==null)s=A.aB(r)
s=new A.C(s,A.aP(r))
break A}if(A.eW(r)){s=new A.C(A.aB(r),A.aB(r))
break A}s=J.aa(a)
s=new A.C(A.EU(A.a(s.h(a,2))),A.EU(A.a(s.h(a,2))))
break A}return s},
Jp(c8){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0=null,c1="name",c2="rows",c3="cols",c4="kind",c5={},c6=A.Es(c8),c7=c8.k2
if(c6==null||c7==null)return B.bC
c5.a=null
s=A.Et(c8)
c5.a=s.a
r=s.b
q=t.gn
p=t.kS
o=A.x(q,p)
for(n=t.j,m=J.b7(n.a(c7.h(0,"cells")),p),l=m.$ti,m=new A.S(m,m.gm(0),l.i("S<J.E>")),l=l.i("J.E");m.l();){k=m.d
if(k==null)k=l.a(k)
j=J.aa(k)
o.j(0,new A.C(A.I(j.h(k,0)),A.I(j.h(k,1))),k)}i=t.f.a(c7.h(0,"styles")).J(0,t.N,t.z)
m=A.c([],t.bh)
for(l=A.G(c6.h(0,"regions")),k=l.length,h=0;h<l.length;l.length===k||(0,A.o)(l),++h){g=l[h]
f=A.Hs(A.a(g.h(0,"ref")))
if(f!=null)m.push(new A.C(g,f))}e=A.x(q,q)
d=A.x(q,q)
for(q=J.b7(n.a(c7.h(0,"merges")),p),l=q.$ti,q=new A.S(q,q.gm(0),l.i("S<J.E>")),l=l.i("J.E");q.l();){k=q.d
if(k==null)k=l.a(k)
j=J.aa(k)
c=j.gm(k)===4
b=c0
a=c0
a0=c0
if(c){a1=j.h(k,0)
A.I(a1)
a2=j.h(k,1)
A.I(a2)
a3=j.h(k,2)
A.I(a3)
a4=j.h(k,3)
A.I(a4)
a0=a4
a=a3
b=a2
a5=a1}else a5=c0
if(!c)throw A.l(A.bp("Pattern matching error"))
if(typeof a!=="number")return a.c5()
if(typeof a5!=="number")return A.hR(a5)
if(typeof a0!=="number")return a0.c5()
if(typeof b!=="number")return A.hR(b)
d.j(0,new A.C(a5,b),new A.C(a-a5+1,a0-b+1))
for(g=a5;g<=a;++g)for(k=g===a5,a6=b;a6<=a0;++a6)if(!k||a6!==b)e.j(0,new A.C(g,a6),new A.C(a5,b))}a7=A.x(t.S,t.c)
for(q=J.b7(n.a(c7.h(0,"widths")),p),p=q.$ti,q=new A.S(q,q.gm(0),p.i("S<J.E>")),p=p.i("J.E");q.l();){n=q.d
if(n==null)n=p.a(n)
for(l=J.aa(n),a6=A.I(l.h(n,0));a6<=A.I(l.h(n,1));++a6)a7.j(0,a6,B.f.b2(A.aJ(l.h(n,2))*7+5))}a8=new A.ou(m)
a9=c8.k4
q=a9==null
b0=q?c0:o.h(0,a9)
if(q)b1=c0
else{p=a8.$2(a9.a,a9.b)
b1=p==null?c0:p.a}b2=q?"":A.ET(a9.b)+(a9.a+1)
p=A.n(c6.h(0,c1))
n=A.a(c6.h(0,c2))
l=A.a(c6.h(0,c3))
k=t.T
j=A.c([],k)
for(b3=m.length,h=0;h<m.length;m.length===b3||(0,A.o)(m),++h){g=m[h].a
b4=A.n(g.h(0,c1))
b5=c8.c
b6=A.n(g.h(0,c1))
b7=B.aF.h(0,g.h(0,c4))
if(b7==null)b7=B.c
b8=g.h(0,c4)
b9=B.C.h(0,b8)
b8=b9==null?A.a(b8):b9
j.push(c8.jw(b4,new A.a7(b5.a,B.i,b6),b8+" "+A.a(g.h(0,"ref"))+" \u2013 in den Daten ansehen",b7))}p=A.c([B.dW,new A.k(p,B.o,c0,c0),new A.k(n+" Zeilen \xd7 "+l+" Spalten",B.h,c0,c0),new A.M(B.y,j,c0)],k)
n=A.c([new A.k(b2,B.o,c0,c0),B.ey],k)
if(q)n.push(B.dC)
else{if(b0==null)q=""
else{q=J.aa(b0)
if(q.h(b0,3)!=null){q=B.a.X(A.a(q.h(b0,3)),A.p("^=",!0,!1,!1),"")
m=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
q="="+(m.b.test(q)||B.a.p(q,"pl.col(")?q:A.aV(q,c8.ga1(),c0,!1,!0))}else q=A.G8(b0,B.U).b}q=A.c([new A.au(c0,c0,c0,!1,c0,c0,q,new A.oq(c8,c6,b2),"Wert oder =Formel, dann Enter",c0,!0,!0,!0)],k)
if(b1!=null){m=b1.h(0,c4)
l=B.C.h(0,m)
m=l==null?A.a(m):l
q.push(new A.M(B.y,A.c([new A.k(m+" ",B.h,c0,c0),c8.d7(A.n(b1.h(0,c1)),new A.a7(c8.c.a,B.i,A.n(b1.h(0,c1))))],k),c0))}B.b.u(n,q)}q=c5.a
m=A.I(c6.h(0,c2))
l=c5.a
m=m+5>l?new A.f(c0,c0,c0,B.d,c0,"weitere Zeilen laden ("+l+" von "+A.a(c6.h(0,c2))+")",new A.or(c5,c8),c0,!1,!1,c0,c0,B.c):c0
l=A.I(c6.h(0,c3))+2>r?"Gezeigt sind die ersten "+r+" von "+A.a(c6.h(0,c3))+" Spalten.":c0
return A.c([new A.M(B.j,p,c0),new A.M(B.a_,n,c0),new A.fQ(q,r,A.Nm(),new A.os(a7),new A.ot(e,o,i,a8,d,a9,c8),a9,m,l)],k)},
oI(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f="ref"
if(a.c.b===B.E){s=a.z
r=A.D(s)
q=A.T(new A.y(s,r.i("A(1)").a(new A.oJ(a)),r.i("y<1>")),t.P)
if(q==null)return null
p=a.k4
for(s=A.G(q.h(0,"regions")),r=s.length,o=p==null,n=!o,m=0;m<s.length;s.length===r||(0,A.o)(s),++m){l=s[m]
k=A.Hs(A.a(l.h(0,f)))
j=!1
if(k!=null)if(n){i=p.a
h=k.a
if(i>=h[0])if(i<=h[2]){j=p.b
j=j>=h[1]&&j<=h[3]}}else j=!0
if(j){s=a.c.c
s.toString
return new A.C(s,A.a(l.h(0,f)))}}s=a.c.c
s.toString
return new A.C(s,o?"A1":A.ET(p.b)+(p.a+1))}g=a.gO()
s=!0
if(g!=null){r=g.h(0,"sheet")
if(A.a(r==null?"":r).length!==0){s=g.h(0,f)
s=A.a(s==null?"":s).length===0}}if(s)return null
return new A.C(A.a(g.h(0,"sheet")),A.a(g.h(0,f)))},
G9(a,b,c,d){a.e=!1
a.w=new A.df([!0,d==null?A.Ev(a):d,c,b])
a.G()},
Js(a,b,c){var s,r=B.a.X(B.a.v(b),A.p("^=",!0,!1,!1),""),q=A.a3(r,"$",""),p=B.a.bU(q,"!")
if(p<0)return new A.C(c,q.toUpperCase())
s=B.a.A(q,0,p)
if(B.a.E(s,"'")&&B.a.aB(s,"'")&&s.length>1){r=B.a.A(s,1,s.length-1)
s=A.a3(r,"''","'")}return new A.C(s,B.a.M(q,p+1).toUpperCase())},
ju(a){var s=0,r=A.v(t.H),q,p,o,n
var $async$ju=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:n=a.w
if(n==null){s=1
break}p=n.a
s=3
return A.h(a.I("define_table",A.e(["sheet",p[3],"range",p[2],"header",p[0],"name",p[1]],t.N,t.z),new A.oC(n)),$async$ju)
case 3:if(c==null){s=1
break}a.w=null
o=a.c.a
o.toString
a.bg("confirmed",o,!0)
s=4
return A.h(a.al(new A.a7(a.c.a,B.i,p[1])),$async$ju)
case 4:case 1:return A.t(q,r)}})
return A.u($async$ju,r)},
Jt(a){return new A.oK(a)},
Jr(a){var s,r,q,p,o,n,m=null,l=a.w
l.toString
s=A.p("^[A-Za-z_][A-Za-z0-9_.]*$",!0,!1,!1)
r=l.a
q=r[3]
if(s.b.test(q))p=r[3]
else{s=r[3]
p="'"+A.a3(s,"'","''")+"'"}s=r[2]
q=r[0]
o=q?"\u2611":"\u2610"
n=t.T
return A.c([new A.M(B.v,A.c([B.dF,B.ef,new A.au(m,m,m,!1,m,m,"="+p+"!"+s,new A.oD(a,l),"=Blatt!A1:D20","Der Bereich der Tabelle, mit ihrer Kopfzeile",!0,!1,!1),new A.f("create.header",m,m,B.d,m,o+" Tabelle hat \xdcberschriften",new A.oE(a,l),"Die erste Zeile des Bereichs nennt die Spalten; sonst hei\xdfen sie Spalte1, Spalte2, \u2026",q,!1,m,m,B.c),B.dJ,new A.au(m,m,m,!1,m,m,r[1],new A.oF(a,l),"Tabelle1","Buchstaben, Ziffern und _; Formeln schreiben ihn so",!1,!1,!1),B.eR,new A.M(B.j,A.c([B.N,new A.f("create.cancel",m,m,B.d,m,"Abbrechen",new A.oG(a),m,!1,!1,m,m,B.c),new A.f("create.ok",m,m,B.d,m,"OK",new A.oH(a),"Die Tabelle erstellen",!1,!1,m,m,B.c)],n),m)],n),m)],n)},
ci(a3){var s=0,r=A.v(t.H),q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2
var $async$ci=A.w(function(a4,a5){if(a4===1)return A.r(a5,r)
for(;;)switch(s){case 0:if(a3.gO()==null){s=1
break}if(!J.j(a3.gO().h(0,"kind"),"cells")){p=A.aY(t.N)
for(o=A.G(a3.gO().h(0,"columns")),n=o.length,m=0;m<o.length;o.length===n||(0,A.o)(o),++m)p.t(0,A.a(o[m].h(0,"name")))
p=new A.v5(p)
a3.Q.a.bY(0,new A.v2(p))
B.b.bY(a3.Q.b,new A.v3(p))}a3.Q.a.bY(0,new A.v4())
p=a3.c
o=t.N
n=t.z
s=3
return A.h(a3.R("rows",A.e(["store",p.a,"region",p.c,"expand",A.eH(a3),"view",a3.Q.gaY(),"offset",0,"limit",300,"summary",!0],o,n)),$async$ci)
case 3:l=a5
p=t.j
k=t.S
j=A.e([0,new A.C(A.G(l.h(0,"rows")),J.b7(p.a(l.h(0,"index")),k))],k,t.gv)
i=A.c([],t.t)
h=a3.as
s=h.a!==0&&a3.ax!=null?4:5
break
case 4:g=A.aY(k)
f=a3.ax
e=f.f
f=A.c([e,e+f.r,f.w.a],t._)
e=a3.id
e=e==null?null:e.a
if(e!=null)f.push(e)
e=f.length
m=0
for(;m<f.length;f.length===e||(0,A.o)(f),++m)g.t(0,B.e.a3(f[m],300))
g.U(0,0)
g=A.Gl(g,g.r,g.$ti.c),f=g.$ti.c
case 6:if(!g.l()){s=7
break}e=g.d
if(e==null)e=f.a(e)
d=e*300
if(d>=A.I(l.h(0,"total"))){s=6
break}c=a3.c
s=8
return A.h(a3.R("rows",A.e(["store",c.a,"region",c.c,"expand",A.eH(a3),"view",a3.Q.gaY(),"offset",d,"limit",300],o,n)),$async$ci)
case 8:b=a5
j.j(0,e,new A.C(A.G(b.h(0,"rows")),J.b7(p.a(b.h(0,"index")),k)))
B.b.t(i,b)
s=6
break
case 7:case 5:h.a8(0)
h.u(0,j)
p=a3.at
p.a8(0)
p.u(0,new A.aX(j,A.z(j).i("aX<1>")))
a3.y2.a8(0)
a3.eB.a8(0)
A.p5(a3,l)
B.b.ac(i,A.JP(a3))
p=A.aw(l.h(0,"broken_rows"))
p=p==null?null:B.f.aj(p)
a3.dl=p==null?0:p
a3.skB(A.G(l.h(0,"measures")))
s=9
return A.h(A.cs(a3),$async$ci)
case 9:a3.ay=A.I(l.h(0,"total"))
a3.ch=A.I(l.h(0,"all"))
p=t.Y
k=p.a(l.h(0,"summary"))
k=k==null?null:k.J(0,o,n)
a3.sib(k==null?A.x(o,n):k)
a3.shE(null)
p=p.a(a3.gO().h(0,"derived"))
a=p==null?null:p.J(0,o,n)
s=(a==null?null:a.h(0,"chart"))==null?10:12
break
case 10:p=B.K
s=11
break
case 12:s=a3.ay<=300?13:15
break
case 13:p=A.G(l.h(0,"rows"))
s=14
break
case 15:p=a3.c
a1=A
a2=J
s=16
return A.h(a3.R("rows",A.e(["store",p.a,"region",p.c,"view",a3.Q.gaY(),"offset",0,"limit",1000],o,n)),$async$ci)
case 16:n=a1.G(a2.V(a5,"rows"))
p=n
case 14:case 11:a3.sjU(p)
p=a3.c
a3.cy=A.a(p.a)+"|"+A.a(p.c)
s=17
return A.h(A.v0(a3),$async$ci)
case 17:a0=a3.ax
p=a3.ay
o=a3.ax=new A.mr(p,1,a3.giM(),B.cv)
if(a0!=null&&a0.w.a<p){o.w=a0.w
n=a0.f
o.f=n<p?n:0
o.r=a0.r}case 1:return A.t(q,r)}})
return A.u($async$ci,r)},
p5(a,b){var s,r,q,p,o,n,m,l,k,j,i,h
for(s=A.G(b.h(0,"broken")),r=s.length,q=a.y2,p=t.s,o=0;o<s.length;s.length===r||(0,A.o)(s),++o){n=s[o]
m=new A.C(B.f.aj(A.aJ(n.h(0,"row"))),A.a(n.h(0,"column")))
l=A.c([],p)
k=q.h(0,m)
if(k!=null)l.push(k)
l.push(A.a(n.h(0,"said")))
q.j(0,m,B.b.B(l,"\n"))}s=t.Y
r=s.a(b.h(0,"marks"))
r=(r==null?B.R:r).gag()
r=r.gD(r)
q=a.eB
p=t.f
l=t.N
k=t.z
while(r.l()){j=r.gq()
i=s.a(j.b)
i=(i==null?B.R:i).gag()
i=i.gD(i)
j=j.a
while(i.l()){h=i.gq()
q.j(0,new A.C(A.e8(A.a(j),null,null),A.a(h.a)),p.a(h.b).J(0,l,k))}}},
JP(a){return new A.w7(a)},
bL(a,b){var s,r,q,p,o=B.e.a3(b,300),n=a.as.h(0,o)
if(n==null){if(a.at.t(0,o)){s={}
s.a=s.b=s.c=null
r=a.c
q=a.Q.gaY()
s.c=r.a
s.b=r.c
s.a=q
a.k(new A.vl(s,a,o))}return null}p=b-o*300
s=n.a
r=J.aa(s)
return p<r.gm(s)?new A.C(r.h(s,p),J.V(n.b,p)):null},
dU(a,a0,a1){var s=0,r=A.v(t.H),q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b
var $async$dU=A.w(function(a2,a3){if(a2===1)return A.r(a3,r)
for(;;)switch(s){case 0:if(a1-a0>=1e5)throw A.l("Das sind mehr als 100.000 Zeilen auf einmal: Bitte weniger w\xe4hlen.")
p=A.c([],t._)
o=B.e.a3(a0,300)
n=a.as
m=B.e.a3(a1,300)
for(;;){if(!(o<=m&&o*300<a.ay))break
if(!n.T(o))p.push(o);++o}if(p.length===0){s=1
break}l=B.b.gC(p)
p=B.b.ga4(p)
m=a.c
s=3
return A.h(a.R("rows",A.e(["store",m.a,"region",m.c,"expand",A.eH(a),"view",a.Q.gaY(),"offset",l*300,"limit",(p-l+1)*300],t.N,t.z)),$async$dU)
case 3:k=a3
j=A.G(k.h(0,"rows"))
i=J.b7(t.j.a(k.h(0,"index")),t.S)
for(p=A.D(j),m=p.c,p=p.i("c_<1>"),h=i.$ti,g=h.i("J.E"),h=h.i("c_<J.E>"),f=a.at,o=0;e=o*300,e<j.length;++o){d=l+o
c=new A.c_(j,e,null,p)
c.dY(j,e,null,m)
c=c.aK(0,300).aX(0)
b=new A.c_(i,e,null,h)
b.dY(i,e,null,g)
n.j(0,d,new A.C(c,b.aK(0,300).aX(0)))
f.t(0,d)}A.p5(a,k)
case 1:return A.t(q,r)}})
return A.u($async$dU,r)},
h4(a,b,c){var s=0,r=A.v(t.H)
var $async$h4=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:a.Q.a.j(0,b,c)
s=2
return A.h(A.ci(a),$async$h4)
case 2:a.G()
return A.t(null,r)}})
return A.u($async$h4,r)},
b4(a,b){return a.k(new A.vj(a,b))},
jy(a,b){var s=0,r=A.v(t.H),q,p,o
var $async$jy=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:q=A.FZ(t.f.a(b.h(0,"view")).J(0,t.N,t.z))
p=a.c.c
o=b.h(0,"region")
s=(p==null?o!=null:p!==o)||a.c.b!==B.i?2:3
break
case 2:s=4
return A.h(a.al(new A.a7(a.c.a,B.i,A.n(b.h(0,"region")))),$async$jy)
case 4:case 3:a.Q=q
s=5
return A.h(A.ci(a),$async$jy)
case 5:a.G()
return A.t(null,r)}})
return A.u($async$jy,r)},
eG(a,b,c){var s=0,r=A.v(t.H),q,p,o,n,m,l,k,j,i,h
var $async$eG=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:s=!A.JR(a,b)?3:4
break
case 3:p=a.c
o=t.N
n=t.z
s=5
return A.h(a.R("set_type",A.e(["store",p.a,"region",p.c,"name",b,"dtype",c,"dry",!0],o,n)),$async$eG)
case 5:m=e
p=A.aw(m.h(0,"misfits"))
l=p==null?null:B.f.aj(p)
if(l==null)l=0
s=l>0?6:7
break
case 6:p=A.c([],t.s)
for(k=A.G(m.h(0,"first")),k=A.af(k,0,A.aD(3,"count",t.S),A.D(k).c),j=k.$ti,k=new A.S(k,k.gm(0),j.i("S<P.E>")),j=j.i("P.E");k.l();){i=k.d
if(i==null)i=j.a(i)
p.push("Zeile "+A.a(A.aJ(i.h(0,"row"))+1)+": \xbb"+A.a(i.h(0,"value"))+"\xab")}h=B.b.B(p,", ")
p=l===1
k=p?"Wert passt":"Werte passen"
j=A.bP(c)
i=l>3?", \u2026":""
p=p?"Er wird":"Sie werden"
s=8
return A.h(a.b.ao(""+l+" "+k+" nicht zum Typ "+j+" ("+h+i+"). Trotzdem \xe4ndern? "+p+" leer."),$async$eG)
case 8:if(!e){a.ae("Der Typ von "+b+" bleibt, wie er war.")
s=1
break}s=9
return A.h(a.I("set_type",A.e(["region",a.c.c,"name",b,"dtype",c,"force",!0],o,n),new A.vK(b,c,l)),$async$eG)
case 9:s=1
break
case 7:case 4:s=10
return A.h(a.I("set_type",A.e(["region",a.c.c,"name",b,"dtype",c],t.N,t.z),new A.vL(b,c)),$async$eG)
case 10:case 1:return A.t(q,r)}})
return A.u($async$eG,r)},
bq(a,b,c){return A.JJ(a,b,c)},
JJ(a,b,a0){var s=0,r=A.v(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e,d,c
var $async$bq=A.w(function(a1,a2){if(a1===1){o.push(a2)
s=p}for(;;)switch(s){case 0:s=3
return A.h(A.ch(a),$async$bq)
case 3:if(!a2){s=1
break}n=null
p=5
l=a.c
s=8
return A.h(a.R("reshape",A.e(["store",l.a,"region",l.c,"spec",b,"dry",!0],t.N,t.z)),$async$bq)
case 8:n=a2
p=2
s=7
break
case 5:p=4
c=o.pop()
m=A.ae(c)
a.a7(A.a(m),!0)
s=1
break
s=7
break
case 4:s=2
break
case 7:l=[]
for(j=A.G(J.V(n,"columns")),i=j.length,h=0;h<j.length;j.length===i||(0,A.o)(j),++h)l.push(j[h].h(0,"name"))
g=B.b.B(l,", ")
l=A.aw(J.V(n,"rows_before"))
f=l==null?null:B.f.aj(l)
if(f==null)f=0
l=A.aw(J.V(n,"rows"))
e=l==null?null:B.f.aj(l)
if(e==null)e=0
l=""+e+" "
if(f===e)d=l+(e===1?"Zeile":"Zeilen")+" wie bisher"
else d=l+(e===1?"Zeile":"Zeilen")+" statt "+f
s=9
return A.h(a.b.ao("So sieht die Tabelle danach aus: Spalten "+g+"; "+d+". Umformen? (R\xfcckg\xe4ngig geht danach wie immer.)"),$async$bq)
case 9:if(!a2){s=1
break}s=10
return A.h(a.I("reshape",A.e(["region",a.c.c,"spec",b],t.N,t.z),new A.vi(a0)),$async$bq)
case 10:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$bq,r)},
Ju(a,b){var s="align",r=null,q=new A.oU(a,A.n(b.h(0,"name")))
return A.c([new A.f("align.left",r,r,B.d,r,"Linksb\xfcndig",new A.oQ(a,q,b),r,J.j(b.h(0,s),"left"),!1,r,r,B.c),new A.f("align.center",r,r,B.d,r,"Zentriert",new A.oR(a,q,b),r,J.j(b.h(0,s),"center"),!1,r,r,B.c),new A.f("align.right",r,r,B.d,r,"Rechtsb\xfcndig",new A.oS(a,q,b),r,J.j(b.h(0,s),"right"),!1,r,r,B.c),new A.f("align.wrap",r,r,B.d,r,"Textumbruch",new A.oT(a,q,b),r,J.j(b.h(0,"wrap"),!0),!1,r,r,B.c)],t.h)},
JK(a,b){var s=null,r=A.n(b.h(0,"name")),q=A.G(b.h(0,"rules")),p=new A.vx(a,r,q),o=new A.vz(a,p,r),n=t.h
n=A.c([new A.f("rule.bar",s,s,B.d,s,"Datenbalken",new A.vA(a,p),s,!1,!1,s,s,B.c),new A.f("rule.scale",s,s,B.d,s,"Farbskalen",new A.vB(a,p),s,!1,!1,s,s,B.c),new A.f("rule.highlight",s,s,A.c([new A.f("rule.greater",s,s,B.d,s,"Gr\xf6\xdfer als \u2026",new A.vC(a,o),s,!1,!1,s,s,B.c),new A.f("rule.less",s,s,B.d,s,"Kleiner als \u2026",new A.vD(a,o),s,!1,!1,s,s,B.c),new A.f("rule.equal",s,s,B.d,s,"Gleich \u2026",new A.vE(a,o),s,!1,!1,s,s,B.c),new A.f("rule.duplicate",s,s,B.d,s,"Doppelte Werte",new A.vF(a,p),s,!1,!1,s,s,B.c)],n),s,"Regeln zum Hervorheben von Zellen",s,s,!1,!1,s,s,B.c),new A.f("rule.top",s,s,A.c([new A.f("rule.top10",s,s,B.d,s,"Obere 10 Elemente",new A.vG(a,p),s,!1,!1,s,s,B.c),new A.f("rule.bottom10",s,s,B.d,s,"Untere 10 Elemente",new A.vH(a,p),s,!1,!1,s,s,B.c)],n),s,"Obere/untere Regeln",s,s,!1,!1,s,s,B.c),new A.f("rule.formula",s,s,B.d,s,"Neue Regel \u2026",new A.vI(a,r,p),s,!1,!1,s,s,B.c)],n)
if(q.length!==0)n.push(new A.f("rule.clear",s,s,B.d,s,"Regeln l\xf6schen",new A.vJ(a,r),s,!1,!1,s,s,B.c))
return n},
JF(a){var s,r,q,p,o,n,m=null,l=new A.v8(a,a.c.c),k=A.c([],t.T)
if(a.xr.length!==0)k.push(B.e2)
for(s=a.xr,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
o=A.a(p.h(0,"name"))
n=A.Dr(p.h(0,"value"),p.h(0,"format"))
if(n==null)n=A.aB(p.h(0,"value"))
k.push(new A.f("measure",m,m,B.d,m,o+" = "+n,new A.vb(a,l,p),"\xc4ndern oder entfernen",!1,!0,m,m,B.c))}k.push(new A.f("measure.new",m,m,B.d,m,"+ Kennzahl \u2026",new A.vc(a,l),"Ein Wert aller Zeilen mit Namen, wie die Measures in Power Pivot: in PivotTables je Gruppe, in Formeln mit seinem Namen",!1,!1,m,m,B.c))
return new A.M(B.j,k,m)},
Ga(a,b){var s,r,q,p=null,o=A.n(b.h(0,"name")),n=t.Y.a(b.h(0,"check")),m=n==null?p:n.J(0,t.N,t.z)
if(m==null)m=A.x(t.N,t.z)
n=new A.pn(m,a,o)
s=J.j(m.h(0,"required"),!0)
r=J.j(m.h(0,"unique"),!0)
q=m.h(0,"min")!=null||m.h(0,"max")!=null
n=A.c([new A.f("check.required",p,p,B.d,p,"Pflichtfeld",new A.ph(a,n,m),"Jede Zeile braucht einen Wert",s,!1,p,p,B.c),new A.f("check.unique",p,p,B.d,p,"Eindeutig",new A.pi(a,n,m),"Kein Wert darf zweimal vorkommen",r,!1,p,p,B.c),new A.f("check.range",p,p,B.d,p,"Bereich \u2026",new A.pj(a,o,m,n),p,q,!1,p,p,B.c),new A.f("check.among",p,p,B.d,p,"Liste \u2026",new A.pk(a,o,m,n),p,m.h(0,"among")!=null,!1,p,p,B.c),new A.f("check.when",p,p,B.d,p,"Benutzerdefiniert (Formel) \u2026",new A.pl(a,m,n),p,m.h(0,"when")!=null,!1,p,p,B.c)],t.h)
if(m.gY(m))n.push(new A.f("check.none",p,p,B.d,p,"Alle l\xf6schen",new A.pm(a,o),p,!1,!1,p,p,B.c))
return n},
JR(a,b){var s=a.gO()
return B.b.aA(A.G(s==null?null:s.h(0,"columns")),new A.w9(b))},
eH(a){var s,r=A.c([],t.s),q=a.y
q=q==null?null:q.h(0,"layout")
s=t.Y
s.a(q)
q=s.a(q==null?null:q.h(0,a.c.c))
q=q==null?null:q.h(0,"open")
t.g.a(q)
q=J.X(q==null?B.q:q)
while(q.l())r.push(A.a(q.gq()))
return r},
h5(a,b,c){var s=0,r=A.v(t.H),q,p,o,n,m,l
var $async$h5=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:n=A.eH(a)
m=a.c
l=A.c([],t.s)
for(q=n.length,p=0;p<n.length;n.length===q||(0,A.o)(n),++p){o=n[p]
if(o!==b)l.push(o)}if(c)l.push(b)
s=2
return A.h(a.R("layout",A.e(["store",m.a,"region",m.c,"open",l],t.N,t.z)),$async$h5)
case 2:s=3
return A.h(a.ab(),$async$h5)
case 3:return A.t(null,r)}})
return A.u($async$h5,r)},
bi(a,b,c){return a.I("patch",A.e(["region",a.c.c,"patch",b],t.N,t.z),c)},
c1(a){return A.JC(a)},
JC(a4){var s=0,r=A.v(t.y),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3
var $async$c1=A.w(function(a5,a6){if(a5===1){o.push(a6)
s=p}for(;;)switch(s){case 0:if(!a4.gS()){q=!0
s=1
break}g=a4.c.a
g.toString
f=B.a.X(B.b.ga4(B.a.aw(g,A.p("[/\\\\]",!0,!1,!1))),A.p("\\.store$",!0,!1,!1),"")
n=null
p=4
s=7
return A.h(a4.R("detach_preview",A.e(["store",a4.c.a],t.N,t.z)),$async$c1)
case 7:m=a6
l=A.G(J.V(m,"kept"))
k=A.jV(a4).b
if(J.j(k,0))e=""
else if(J.at(l)===0){g=" "+(J.j(k,1)?"Die Formel rechnet":"Alle "+A.a(k)+" Formeln rechnen")+" danach hier weiter."
e=g}else{g=k
d=J.at(l)
if(typeof g!=="number"){q=g.c5()
s=1
break}c=A.a(k)
b=l
b=A.af(b,0,A.aD(3,"count",t.S),A.D(b).c)
a=b.$ti
a=new A.U(b,a.i("b(P.E)").a(new A.v_()),a.i("U<P.E,b>")).B(0,", ")
b=J.at(l)>3?" und "+(J.at(l)-3)+" weitere":""
a0=J.at(l)===1?"beh\xe4lt ihren Wert und rechnet":"behalten ihre Werte und rechnen"
a0=" "+A.a(g-d)+" von "+c+" Formeln rechnen danach hier weiter; "+a+b+" "+a0+" nicht mehr mit."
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
return A.h(a4.b.ao("Ab hier arbeiten Sie ohne "+f+" weiter: Neue Spalten und Tabellen kommen nicht mehr in diese Mappe."+A.a(n)+" Mit \xbbR\xfcckg\xe4ngig\xab nehmen Sie den Schritt zur\xfcck."),$async$c1)
case 8:if(!a6){q=!1
s=1
break}p=10
j=A.x(t.N,t.z)
J.ax(j,"store",a4.c.a)
J.kl(j,a4.ek(a4.c.a))
s=13
return A.h(a4.R("detach",j),$async$c1)
case 13:i=a6
s=14
return A.h(a4.ab(),$async$c1)
case 14:a4.ae("Die Mappe ist abgel\xf6st. "+a4.ba(i))
p=2
s=12
break
case 10:p=9
a3=o.pop()
h=A.ae(a3)
a4.a7(A.a(h),!0)
s=15
return A.h(a4.ab(),$async$c1)
case 15:s=12
break
case 9:s=2
break
case 12:q=!a4.gS()&&a4.gO()!=null
s=1
break
case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$c1,r)},
JQ(a){return new A.w8(a)},
c0(a,b){return B.b.aA(a.ga6(),new A.oW(b))},
ch(a){var s=0,r=A.v(t.y),q,p
var $async$ch=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:p=A.c0(a,a.c.c)
if(p)c=p
else{s=3
break}s=4
break
case 3:s=5
return A.h(A.c1(a),$async$ch)
case 5:case 4:q=c
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$ch,r)},
Gb(a){var s,r,q,p=A.aY(t.N),o=a.gO()
o=A.G(o==null?null:o.h(0,"columns"))
s=o.length
r=0
for(;r<o.length;o.length===s||(0,A.o)(o),++r)p.t(0,A.a(o[r].h(0,"name")).toLowerCase())
for(q=p.a+1;;++q){o="spalte"+q
if(!p.p(0,o))return o}},
b1(a,b,c){var s=0,r=A.v(t.y),q,p,o,n,m,l,k
var $async$b1=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:m=B.a.aq(b,"=")
l=B.a.v(m<0?b:B.a.A(b,0,m))
k=B.a.v(B.b.gC(l.split(":")))
if(k.length===0){q=!1
s=1
break}s=3
return A.h(A.ch(a),$async$b1)
case 3:if(!e){q=!1
s=1
break}p=A.x(t.N,t.z)
p.j(0,"region",a.c.c)
p.j(0,"name",k)
if(m>=0){o=B.a.v(B.a.M(b,m+1))
n=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
p.j(0,"logic",n.b.test(o)||B.a.p(o,"pl.col(")?o:A.f2(o,a.ga1()))}else p.j(0,"dtype",B.a.p(l,":")?B.a.v(B.a.M(l,B.a.aq(l,":")+1)):"Null")
if(c!=null)p.j(0,"at",c)
s=4
return A.h(a.I("add_column",p,new A.oL(k,a)),$async$b1)
case 4:p=e!=null
if(p)a.go=k
a.G()
q=p
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$b1,r)},
dT(a,b){var s=0,r=A.v(t.H),q,p
var $async$dT=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:s=3
return A.h(A.ch(a),$async$dT)
case 3:if(!d){s=1
break}s=4
return A.h(a.b.a_("Neue Spalte: ihr Name. Mit \xbb= Formel\xab dahinter ist sie berechnet (betrag = menge*preis); mit \xbb: Typ\xab hat sie den Typ von Anfang an (sonst den des ersten Werts).",A.Gb(a)),$async$dT)
case 4:p=d
s=p!=null&&B.a.v(p).length!==0?5:6
break
case 5:s=7
return A.h(A.b1(a,p,b),$async$dT)
case 7:case 6:case 1:return A.t(q,r)}})
return A.u($async$dT,r)},
Gd(a){return new A.w6(a)},
jx(a,b){var s,r,q=A.p("[^\\p{L}\\p{N}_]+",!0,!1,!0)
q=A.a3(b,q,"_")
s=A.p("^_+|_+$",!0,!1,!1)
r=A.a3(q,s,"")
q=A.p("^\\d",!0,!1,!1)
return q.b.test(r)?"T"+r:r},
cg(a,b,c){return A.Jy(a,b,c)},
Jy(a,b,c){var s=0,r=A.v(t.H),q,p,o,n,m,l,k,j
var $async$cg=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:l={}
k=t.N
j=A.aY(k)
for(q=a.ga6(),p=q.length,o=0;o<q.length;q.length===p||(0,A.o)(q),++o)j.t(0,A.a(q[o].h(0,"name")).toLowerCase())
q=l.a=A.jx(a,b)
for(n=2;j.p(0,q.toLowerCase());++n,q=m){q=A.p("[^\\p{L}\\p{N}_]+",!0,!1,!0)
q=A.a3(b,q,"_")
p=A.p("^_+|_+$",!0,!1,!1)
m=A.a3(q,p,"")
q=A.p("^\\d",!0,!1,!1)
m=(q.b.test(m)?"T"+m:m)+"_"+n
l.a=m}s=4
return A.h(a.I("derive",A.e(["name",l.a,"spec",c],k,t.z),new A.uj(l)),$async$cg)
case 4:s=e!=null?2:3
break
case 2:s=5
return A.h(a.al(new A.a7(a.c.a,B.i,l.a)),$async$cg)
case 5:case 3:return A.t(null,r)}})
return A.u($async$cg,r)},
JA(a,b,c){var s,r,q,p,o,n="name",m=A.c([],t.t)
for(s=b.length,r=t.N,q=t.z,p=0;p<b.length;b.length===s||(0,A.o)(b),++p){o=b[p]
if(!B.b.p(c,o.h(0,n))&&B.b.p(B.J,o.h(0,"dtype")))m.push(A.e(["name",A.cq("sum",o.h(0,n)),"column",o.h(0,n),"how","sum"],r,q))}m.push(A.e(["name",A.cq("count",null),"how","count"],r,q))
return m},
v0(a){return A.JD(a)},
JD(a1){var s=0,r=A.v(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0
var $async$v0=A.w(function(a2,a3){if(a2===1){o.push(a3)
s=p}for(;;)switch(s){case 0:a=a1.gO()
if(a==null||a.h(0,"derived")!=null||!J.j(a.h(0,"kind"),"table")||a1.gbH()==="read"){s=1
break}l=a1.c
k=A.a(a.h(0,"name"))
j=a1.y
i=A.a(l.a)+"|"+k+"|"+A.a(j==null?null:j.h(0,"version"))
l=a1.db
if(l.T(i)){s=1
break}k=A.G(a.h(0,"columns"))
j=A.D(k)
g=j.i("y<1>")
g=A.jc(new A.y(k,j.i("A(1)").a(new A.v1()),g),4,g.i("q.E"))
j=g.a
g=new A.dR(j.gD(j),g.b,A.z(g).i("dR<1>"))
j=a1.a
k=t.N
f=t.z
case 3:if(!g.l()){h=null
s=4
break}n=g.gq()
m=null
p=6
s=9
return A.h(j.$2("profile",A.e(["store",a1.c.a,"region",a.h(0,"name"),"column",J.V(n,"name"),"most",1],k,f)),$async$v0)
case 9:m=a3
p=2
s=8
break
case 6:p=5
a0=o.pop()
s=1
break
s=8
break
case 5:s=2
break
case 8:d=A.aw(J.V(m,"distinct"))
c=d==null?null:B.f.aj(d)
if(c==null)c=0
d=A.aw(J.V(m,"rows"))
b=d==null?null:B.f.aj(d)
if(b==null)b=0
if(c>=2&&c<=30&&c<b){h=A.n(J.V(n,"name"))
s=4
break}s=3
break
case 4:l.j(0,i,h)
case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$v0,r)},
JN(a5,a6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2=null,a3="name",a4="dtype"
if(a5.gbH()==="read"||a6.h(0,"derived")!=null||!J.j(a6.h(0,"kind"),"table"))return B.O
s=A.n(a6.h(0,a3))
r=A.G(a6.h(0,"columns"))
q=new A.vZ()
p=t.s
o=A.c([],p)
for(n=r.length,m=0;m<r.length;r.length===n||(0,A.o)(r),++m){l=r[m]
if(B.b.p(B.J,l.h(0,a4))&&!q.$1(A.a(l.h(0,a3))))o.push(A.n(l.h(0,a3)))}n=A.c([],p)
for(k=r.length,m=0;m<r.length;r.length===k||(0,A.o)(r),++m){l=r[m]
if(J.j(l.h(0,a4),"Date")||B.a.E(A.a(l.h(0,a4)),"Datetime"))n.push(A.n(l.h(0,a3)))}k=a5.c
j=a5.y
i=a5.db.h(0,A.a(k.a)+"|"+s+"|"+A.a(j==null?a2:j.h(0,"version")))
h=a5.aU("suggestions")
k=t.N
j=A.aY(k)
for(g=a5.ga6(),f=g.length,m=0;m<g.length;g.length===f||(0,A.o)(g),++m)j.t(0,A.a(g[m].h(0,a3)).toLowerCase())
e=new A.w_(s,o)
d=o.length===0?"":A.cq("sum",B.b.gC(o))
c=A.cq("count",a2)
g=A.c([],t.fB)
f=i!=null
if(f&&o.length!==0)g.push(new A.ck(["sum","Summe von "+B.b.gC(o)+" je "+i,B.b.gC(o)+"_je_"+i,e.$3(i,d,A.e(["kind","bar","x",i,"y",d],k,t.z))]))
if(n.length!==0&&o.length!==0){b=t.z
g.push(new A.ck(["month","Datum erkannt: je Monat auswerten",B.b.gC(o)+"_je_Monat",e.$4(B.b.gC(n),B.b.gC(n),A.e(["kind","line","x",B.b.gC(n),"y",d],k,b),A.e([B.b.gC(n),"month"],k,b))]))}if(f)g.push(new A.ck(["count","Anzahl je "+i,"Anzahl_je_"+i,A.e(["source",s,"group",A.c([i],p),"values",A.c([A.e(["name",c,"how","count"],k,k)],t.r),"sort",A.c([A.e(["column",c,"desc",!0],k,t.K)],t.ic),"chart",A.e(["kind","bar","x",i,"y",c],k,k)],k,t.z)]))
p=t.gV
p=A.jc(new A.y(g,t.k7.a(new A.vW(h,a5,s,j)),p),3,p.i("q.E"))
a=A.R(p,A.z(p).i("q.E"))
if(a.length===0)return B.O
p=t.T
o=A.c([B.ec],p)
for(n=a.length,m=0;m<a.length;a.length===n||(0,A.o)(a),++m){k={}
j=a[m]
k.a=k.b=k.c=null
j=j.a
a0=j[0]
k.c=a0
a1=j[1]
k.b=j[2]
k.a=j[3]
j="suggest."+a0
B.b.u(o,A.c([new A.f(j,a2,a2,B.d,a2,a1,new A.vX(k,a5),"Eine PivotTable mit Diagramm, die den Daten folgt",!1,!0,a2,a2,B.c),new A.f(j+".no",a2,a2,B.d,a2,"\xd7",new A.vY(k,a5,s),"Diesen Vorschlag nicht mehr zeigen",!1,!1,a2,a2,B.c)],p))}return A.c([new A.M(B.j,o,a2)],p)},
Jw(a,b){var s,r,q,p,o,n,m,l,k,j=t.Y,i=j.a(b.h(0,"chart")),h=i==null?null:i.J(0,t.N,t.z)
if(h!=null){i=a.cy
s=a.c
s=i!==A.a(s.a)+"|"+A.a(s.c)
i=s}else i=!0
if(i)return null
r=A.T(new A.y(B.bW,t.l4.a(new A.p6(h)),t.o8),t.c0)
if(r==null)r=B.a8
q=A.a8(h.h(0,"x"))
p=A.a8(h.h(0,"y"))
if(p==null)p=""
j=j.a(b.h(0,"every"))
o=new A.p7(j==null?null:j.h(0,q))
n=new A.p8()
if(r===B.Y){j=A.c([],t.gk)
for(i=a.cx,s=i.length,m=0;m<i.length;i.length===s||(0,A.o)(i),++m)j.push(n.$1(i[m].h(0,p)))
return new A.eg(r,"Verteilung von "+p,A.Nb(j))}j=q==null?"":q
i=A.c([],t.mD)
for(s=a.cx,s=A.af(s,0,A.aD(200,"count",t.S),A.D(s).c),l=s.$ti,s=new A.S(s,s.gm(0),l.i("S<P.E>")),l=l.i("P.E");s.l();){k=s.d
if(k==null)k=l.a(k)
i.push(new A.as(o.$1(k.h(0,q)),n.$1(k.h(0,p)),A.aB(k.h(0,p))))}return new A.eg(r,p+" je "+j,i)},
bK(a,b){var s=0,r=A.v(t.H)
var $async$bK=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:b.bY(0,new A.uk())
s=2
return A.h(a.I("derive",A.e(["name",a.c.c,"spec",b],t.N,t.z),new A.ul(a)),$async$bK)
case 2:return A.t(null,r)}})
return A.u($async$bK,r)},
JO(a,b,c,d,e){var s,r,q,p,o,n,m,l=null,k="kind",j=t.Y.a(c.h(0,"chart")),i=j==null?l:j.J(0,t.N,t.z),h=e.length!==0?A.a(B.b.gC(e).h(0,"name")):l
j=A.c([],t.s)
for(s=A.G(b.h(0,"columns")),r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
if(B.b.p(B.J,p.h(0,"dtype")))j.push(A.n(p.h(0,"name")))}s=i==null
if(J.j(s?l:i.h(0,k),"spread"))r=B.b.p(j,s?l:i.h(0,"y"))
else r=!1
o=r?A.n(i.h(0,"y")):A.T(j,t.N)
j=new A.w4(a,c)
r=t.h
n=A.c([],r)
if(!d.gL(d)&&h!=null){m=J.j(s?l:i.h(0,k),"bar")
B.b.u(n,A.c([new A.f("chart.bar",l,l,B.d,l,"Balken",new A.w0(j,d,h),l,m,!1,l,l,B.c),new A.f("chart.line",l,l,B.d,l,"Linie",new A.w1(j,d,h),l,J.j(s?l:i.h(0,k),"line"),!1,l,l,B.c)],r))}if(o!=null)n.push(new A.f("chart.spread",l,l,B.d,l,"Histogramm von "+o,new A.w2(j,o),l,J.j(s?l:i.h(0,k),"spread"),!1,l,l,B.c))
if(!s)B.b.u(n,A.c([B.z,new A.f("chart.none",l,l,B.d,l,"Kein Diagramm",new A.w3(j),l,!1,!1,l,l,B.c)],r))
return n},
Jz(c1,c2){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2=null,b3="name",b4="table",b5="source",b6="Tabelle \u2026",b7=t.N,b8=t.z,b9=t.f.a(c2.h(0,"derived")).J(0,b7,b8),c0=A.Hq(b9)
if(c0==null){b7=A.ea(b9).length
b8=b7===1?"Schritt":"Schritten"
s=A.ea(b9)
r=A.D(s)
q=t.T
r=A.c([new A.k("Abfrage aus "+(""+b7+" "+b8)+": "+new A.U(s,r.i("b(1)").a(A.Mh()),r.i("U<1,b>")).B(0," \u203a "),B.h,b2,b2)],q)
if(c1.RG!=="query")r.push(new A.f("query.open",b2,b2,B.d,b2,"Angewendete Schritte",new A.us(c1),"Die Schritte neben den Daten: ansehen, \xe4ndern, hinzuf\xfcgen",!1,!1,b2,b2,B.c))
return A.c([new A.M(B.j,r,b2)],q)}s=A.c([],t.t)
for(r=A.G(c1.y.h(0,"tables")),q=r.length,p=0;p<r.length;r.length===q||(0,A.o)(r),++p){o=r[p]
if(!J.j(o.h(0,b3),c2.h(0,b3)))n=J.j(o.h(0,"kind"),b4)||J.j(o.h(0,"kind"),"derived")
else n=!1
if(n)s.push(o)}m=new A.uJ(s)
l=new A.uN(m)
r=t.Y.a(c0.h(0,"join"))
k=r==null?b2:r.J(0,b7,b8)
r=k==null
q=r?b2:k.h(0,"on")
n=t.g
n.a(q)
q=n.a(q==null?b2:A.T(q,b8))
j=q==null?b2:J.b7(q,b7)
q=n.a(c0.h(0,"group"))
i=J.b7(q==null?B.l:q,b7)
h=A.G(c0.h(0,"values"))
q=t.P
n=A.R(m.$1(c0.h(0,b5)),q)
g=m.$1(r?b2:k.h(0,b4))
f=g.length
e=j==null
p=0
for(;p<g.length;g.length===f||(0,A.o)(g),++p){d=g[p]
c=d.h(0,b3)
if(!J.j(c,e?b2:j.$ti.y[1].a(J.V(j.a,1)))){c=A.dH(b2,b2,b7,b8)
c.u(0,d)
c.j(0,b3,J.E6(l.$1(c0.h(0,b5)),d.h(0,b3))?A.a(d.h(0,b3))+"_"+A.a(k.h(0,b4)):d.h(0,b3))
n.push(c)}}b7=t.s
b8=A.c([],b7)
for(g=n.length,p=0;p<n.length;n.length===g||(0,A.o)(n),++p)b8.push(A.n(n[p].h(0,b3)))
b=new A.uP(c1,c0)
a=new A.uq(b8,i,b,h)
a0=new A.ur(b8,i,b,h,new A.uL(i,h))
a1=new A.uO(b,i,h)
a2=new A.uM()
g=A.D(n)
f=g.i("A(1)")
g=g.i("y<1>")
c=A.T(new A.y(n,f.a(new A.ut()),g),q)
a3=c==null?b2:J.V(c,b3)
g=A.T(new A.y(n,f.a(new A.uu()),g),q)
a4=g==null?b2:J.V(g,b3)
b7=A.c([],b7)
if(a3!=null)b7.push(A.a(a3)+" > 0")
if(a4!=null)b7.push(A.a(a4)+" = \u2026")
a5=B.b.B(b7," und ")
b7=t.T
g=A.c([],b7)
if(c2.h(0,"failed")!=null)g.push(new A.M(B.j,A.c([new A.k("L\xe4sst sich nicht neu berechnen: "+A.kg(A.n(c2.h(0,"failed")))+" Sie zeigt die Zeilen von vorher.",B.r,b2,b2)],b7),b2))
if(c1.gS()){f=c1.y
f=J.j(f==null?b2:f.h(0,"pending"),!0)}else f=!1
if(f)g.push(new A.M(B.j,A.c([B.du],b7),b2))
f=t.I
c=A.c([],f)
for(a6=s.length,p=0;p<s.length;s.length===a6||(0,A.o)(s),++p){o=s[p]
c.push(new A.C(A.n(o.h(0,b3)),A.n(o.h(0,b3))))}a6=A.a8(c0.h(0,b5))
a7=A.c([B.cJ],f)
for(a8=s.length,p=0;p<s.length;s.length===a8||(0,A.o)(s),++p){o=s[p]
if(!J.j(o.h(0,b3),c0.h(0,b5)))a7.push(new A.C(A.n(o.h(0,b3)),A.n(o.h(0,b3))))}s=A.a8(r?b2:k.h(0,b4))
if(s==null)s=""
s=A.c([B.dY,new A.bI(c,a6,new A.uB(b),b6),B.es,new A.bI(a7,s,new A.uC(b,l,c0),b6)],b7)
if(!r&&!e){r=A.c([],f)
for(e=l.$1(c0.h(0,b5)),c=e.length,p=0;p<e.length;e.length===c||(0,A.o)(e),++p){d=e[p]
r.push(new A.C(d,d))}e=j.a
c=J.aa(e)
a6=j.$ti.y[1]
a7=a6.a(c.h(e,0))
f=A.c([],f)
for(a8=l.$1(k.h(0,b4)),a9=a8.length,p=0;p<a8.length;a8.length===a9||(0,A.o)(a8),++p){d=a8[p]
f.push(new A.C(d,A.a(k.h(0,b4))+"."+d))}B.b.u(s,A.c([B.eo,new A.bI(r,a7,new A.uD(b,k,j),""),B.e7,new A.bI(f,a6.a(c.h(e,1)),new A.uE(b,k,j),"")],b7))}r=c0.h(0,"filter_text")
if(r==null)r=c0.h(0,"filter")
r=A.a(r==null?"":r)
f=a5.length===0?"Filter: nur Zeilen, f\xfcr die gilt \u2026":"Filter, z. B. "+a5
s.push(new A.au(b2,b2,b2,!1,b2,new A.uF(b8,c1),r,new A.uG(b,b8,c1),f,"Bedingungen an die Zeilen der Quelle: Spalte, Vergleich, Wert; mehrere mit \xbbund\xab. Oder ein Polars-Ausdruck, der mit pl. beginnt.",!1,!0,!1))
g.push(new A.M(B.j,s,b2))
s=A.c([B.eF],b7)
for(b8=n.length,p=0;p<n.length;n.length===b8||(0,A.o)(n),++p)s.push(new A.uH(n[p],i,h,a1,a0,a).$0())
b8=c1.ga6()
r=A.D(b8)
q=A.T(new A.y(b8,r.i("A(1)").a(new A.uI(c0)),r.i("y<1>")),q)
b8=A.G(q==null?b2:J.V(q,"measures"))
r=b8.length
p=0
for(;p<b8.length;b8.length===r||(0,A.o)(b8),++p)s.push(new A.uv(h,b8[p],b,c1).$0())
b8=A.c([B.dK],b7)
if(i.gm(0)===0)b8.push(B.dI)
for(r=i.$ti,q=new A.S(i,i.gm(0),r.i("S<J.E>")),r=r.i("J.E");q.l();){n=q.d
if(n==null)n=r.a(n)
b8.push(new A.f(b2,b2,b2,B.d,b2,n+" \xd7",new A.uw(b,i,n),"Aus \xbbZeilen\xab nehmen",!1,!1,b2,b2,B.c))}s.push(new A.M(B.ad,b8,a))
b7=A.c([B.eh],b7)
if(h.length===0)b7.push(new A.k(i.gm(0)===0?"alle Spalten":"Zahl anhaken oder hierher ziehen",B.k,b2,b2))
for(b8=h.length,r=t.h,p=0;p<h.length;h.length===b8||(0,A.o)(h),++p){b0=h[p]
q=A.a(a2.$1(b0))
n=A.c([],r)
if(b0.h(0,"expr")==null&&!J.j(b0.h(0,"how"),"count"))for(b1=0;b1<8;++b1){f={}
e=B.a0[b1]
f.a=null
f.a=e.a
n.push(new A.f(b2,b2,b2,B.d,b2,e.b,new A.ux(f,b,h,b0),b2,J.j(b0.h(0,"how"),f.a),!1,b2,b2,B.c))}if(b0.h(0,"expr")==null&&!J.j(b0.h(0,"how"),"count"))n.push(B.z)
n.push(new A.f("remove",b2,b2,B.d,b2,"Feld entfernen",new A.uy(b,h,b0),b2,!1,!1,b2,b2,B.c))
b7.push(new A.f(b2,b2,b2,n,b2,q+" \u25be",b2,"Wie zusammengefasst wird; entfernen",!1,!1,b2,b2,B.c))}if((!i.gL(i)||h.length!==0)&&!B.b.aA(h,new A.uz()))b7.push(new A.f("add.count",b2,b2,B.d,b2,"+ Anzahl",new A.uA(a0),"Wie viele Zeilen jede Gruppe hat",!1,!1,b2,b2,B.c))
s.push(new A.M(B.ad,b7,a0))
g.push(new A.M(B.j,s,b2))
return g},
Jx(h0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0,c1,c2,c3,c4,c5,c6,c7,c8,c9,d0,d1,d2,d3,d4,d5,d6,d7,d8,d9,e0,e1,e2,e3,e4,e5,e6,e7,e8,e9,f0,f1,f2,f3,f4,f5,f6=null,f7="kind",f8="name",f9="derived",g0="table",g1="chart",g2="table.banded",g3="table.totals",g4="table.filters",g5="pivot.refresh",g6="pivot.source",g7="Zeile",g8="Zeilen",g9=h0.gO()
if(g9==null)return B.bk
s=J.j(g9.h(0,f7),"cells")
r=J.j(g9.h(0,f7),"stack")
q=A.G(g9.h(0,"columns"))
p=t.N
o=t.P
n=A.x(p,o)
for(m=q.length,l=0;l<q.length;q.length===m||(0,A.o)(q),++l){k=q[l]
n.j(0,A.n(k.h(0,f8)),k)}j=A.eH(h0)
m=t.t
if(s){i=t.z
h=A.c([A.e(["name","name","dtype","String"],p,i),A.e(["name","cell","dtype","String"],p,i),A.e(["name","value","dtype",""],p,i)],m)}else{i=A.c([],m)
for(g=q.length,f=t.z,l=0;l<q.length;q.length===g||(0,A.o)(q),++l){k=q[l]
e=A.c([k],m)
if(B.b.p(j,k.h(0,f8))){d=k.h(0,"polars")
d=A.e7(d==null?k.h(0,"dtype"):d)
if(d==null)d=B.bK
c=d.length
b=0
for(;b<d.length;d.length===c||(0,A.o)(d),++b){a=d[b]
a0=a.a
a1=a.b
a=A.x(p,f)
a.j(0,f8,A.a(k.h(0,f8))+"."+a0)
a.j(0,"dtype",A.MI(a1))
a.j(0,"polars",a1)
a.j(0,"of",k.h(0,f8))
a.j(0,"field",a0)
if(k.h(0,"logic")!=null||J.j(k.h(0,f9),!0)||k.h(0,"expr")!=null)a.j(0,f9,!0)
e.push(a)}}B.b.u(i,e)}h=i}a2=new A.u3(h0)
a3=J.j(g9.h(0,f7),g0)||r
m=t.Y
i=m.a(g9.h(0,f9))
a4=i==null?f6:i.J(0,p,t.z)
if(a4==null)a5=f6
else{i=A.Hq(a4)
if(i==null){i=A.x(p,t.z)
g=A.T(A.ea(a4),o)
i.j(0,"source",g==null?f6:J.V(g,g0))
g=a4.h(0,g1)
if(g!=null)i.j(0,g1,g)
a5=i}else a5=i}i=a5==null
a6=!i
g=i?f6:a5.h(0,"group")
t.g.a(g)
a7=J.b7(g==null?B.l:g,p)
a8=A.G(i?f6:a5.h(0,"values"))
a9=J.j(g9.h(0,f7),g0)||a6
b0=A.G(g9.h(0,"members"))
b1=h.length
b2=a3&&h0.ax!=null
g=h0.ay
b3=g+(b2?1:0)
g=h0.ax
if(g!=null){g.b=b1+(a9?1:0)
g.a=b3
g.d=a9?1:0
g.c=b2?1:0}b4=A.a(h0.c.a)+"|"+A.a(g9.h(0,f8))
b5=!h0.aU("nototals").p(0,b4)
b6=!h0.aU("nofilters").p(0,b4)
b7=!h0.aU("nofields").p(0,b4)
b8=new A.u8(h0,b4)
g=h0.y
g=m.a(g==null?f6:g.h(0,"layout"))
g=m.a(g==null?f6:g.h(0,g9.h(0,f8)))
b9=g==null?f6:g.J(0,p,t.z)
if(b9==null)b9=B.D
g=m.a(b9.h(0,"widths"))
c0=g==null?f6:g.J(0,p,t.z)
if(c0==null)c0=B.D
g=A.aw(b9.h(0,"frozen"))
c1=g==null?f6:B.f.aj(g)
if(c1==null)c1=0
c2=new A.rl(h0)
c3=new A.rk()
c4=new A.u9()
c5=new A.rj(c4)
c6=h0.fr
g=h0.y
c7=g==null?f6:g.h(0,"version")
c8=new A.qd()
c9=new A.u7(r)
g=t.z
f=A.x(g,t.f5)
for(e=q.length,l=0;l<q.length;q.length===e||(0,A.o)(q),++l){k=q[l]
d0=A.G(k.h(0,"exceptions"))
d=d0.length
if(d!==0){d=k.h(0,f8)
c=A.x(g,o)
for(a=d0.length,b=0;b<d0.length;d0.length===a||(0,A.o)(d0),++b){d1=d0[b]
c.j(0,d1.h(0,"row"),d1)}f.j(0,d,c)}}d2=new A.tG(r,b0)
d3=new A.tH(h0,s)
if(s)d4=B.aG
else{g=h0.p1
if(g!=null&&g.a[1]===g9.h(0,f8))g=h0.p1.a[3]
else{g=n.h(0,h0.go)
g=A.a8(g==null?f6:g.h(0,"logic"))}e=A.c([],t.s)
for(d=q.length,l=0;l<q.length;q.length===d||(0,A.o)(q),++l){k=q[l]
if(!J.j(k.h(0,f8),h0.go))e.push(A.n(k.h(0,f8)))}d4=A.Ik(h0,g,e)}g=h0.p1
e=!1
if(g!=null)if(!s)if(g.a[1]===g9.h(0,f8)){g=h0.p2
g=g==null?f6:g.a
g=g===h0.p1.a[3]}else g=e
else g=e
else g=e
d5=g?h0.p2.b:f6
d6=new A.u2(h0)
d7=new A.ua(a9,h0,c3)
d8=new A.rm(b1,h,a2,j,a9,s,a8,a5,d6,h0,d3,c1,c2,a6,a7,g9,d7,c3,new A.tK(c4,h0,b1,h,q),c4,a3,c6,c8,r,d2,c9)
g=t.h
e=A.c([],g)
if(a3)e.push(new A.f("add.row",f6,f6,B.d,f6,"+ Zeile",new A.qr(h0,d2),"Eine Zeile am Ende; in die leere Zeile unter der Tabelle zu tippen legt auch eine an",!1,!1,f6,f6,B.c))
if(a9){d=a6?"Eine berechnete Spalte (name = Formel) \xfcber die Zeilen der Auswertung":"Eine Spalte f\xfcr Daten oder eine berechnete; in den leeren Kopf rechts der Tabelle zu tippen legt auch eine an"
e.push(new A.f("add.column",f6,f6,B.d,f6,"+ Spalte \u2026",new A.qs(h0),d,!1,!1,f6,f6,B.c))}if(J.j(g9.h(0,f7),g0))e.push(new A.f("derive",f6,f6,B.d,f6,"PivotTable",new A.qt(h0,g9),"Fasst diese Tabelle zusammen und folgt ihr: Felder anhaken oder in \xbbZeilen\xab und \xbbWerte\xab ziehen, filtern, mit einer anderen Tabelle verbinden",!1,!1,f6,f6,B.c))
if(a3&&h0.dy.a!==0)e.push(new A.f("rows.drop",f6,f6,B.d,f6,"\u2212 Zeilen ("+h0.dy.a+")",new A.qE(h0,c6),f6,!1,!1,f6,f6,B.c))
g=A.c([],g)
if(a3&&!r)g.push(new A.f("replace",f6,f6,B.d,f6,"Ersetzen \u2026",new A.qP(h0,n),"In den Daten der Tabelle suchen und ersetzen (die gew\xe4hlte Spalte, sonst alle)",!1,!1,f6,f6,B.c))
g.push(new A.f("save.view",f6,f6,B.d,f6,"Neue Ansicht \u2026",new A.qU(h0),"Filter und Sortierung unter einem Namen merken",!1,!1,f6,f6,B.c))
g.push(new A.f("table.to.excel",f6,f6,B.d,f6,"Als Excel-Datei \u2026",new A.qV(h0),"Diese Tabelle (die Zeilen der Ansicht) als Excel-Datei mit einer Excel-Tabelle",!1,!1,f6,f6,B.c))
g.push(new A.f("copy.table",f6,f6,B.d,f6,"Tabelle kopieren",new A.qW(h0,h,c4),"Die ganze Tabelle (die Zeilen der Ansicht) in die Zwischenablage, wie Excel sie einf\xfcgt",!1,!1,f6,f6,B.c))
g.push(new A.f("csv.excel",f6,f6,B.d,f6,"CSV f\xfcr Excel",new A.qX(h0),"Eine CSV-Datei, wie Excel auf Deutsch sie \xf6ffnet",!1,!1,f6,f6,B.c))
g.push(new A.f("csv",f6,f6,B.d,f6,"CSV (UTF-8)",new A.qY(h0),f6,!1,!1,f6,f6,B.c))
d=!r
if(d)g.push(new A.f("parquet",f6,f6,B.d,f6,"Parquet",new A.qZ(h0),"Die Parquet-Datei mit ihrer Notiz",!1,!1,f6,f6,B.c))
B.b.u(e,g)
g=e.length
c=h0.cw
l=0
for(;l<e.length;e.length===g||(0,A.o)(e),++l){d9=e[l]
a=d9.a
if(a!=null)c.j(0,a,d9)
for(a=d9.d,e0=a.length,b=0;b<a.length;a.length===e0||(0,A.o)(a),++b){e1=a[b]
e2=e1.a
if(e2!=null)c.hH(e2,new A.qu(e1))}}if(a9&&!s){m=m.a(g9.h(0,"style"))
if(m==null)m=B.R
e3=m.J(0,p,t.X)
e4=J.j(e3.h(0,"banded"),!0)
c.j(0,g2,new A.f(g2,f6,f6,B.d,f6,(e4?"\u2611":"\u2610")+" Geb\xe4nderte Zeilen",new A.qv(h0,e3,e4),"Jede zweite Zeile leicht gef\xe4rbt; so steht es auch in der Excel-Datei",e4,!1,f6,f6,B.c))}c.j(0,g3,new A.f(g3,f6,f6,B.d,f6,(b5?"\u2611":"\u2610")+" Ergebniszeile",new A.qw(b8),"Unter der Tabelle die Summe jeder Zahlenspalte",b5,!1,f6,f6,B.c))
p=!s
if(p)c.j(0,g4,new A.f(g4,f6,f6,B.d,f6,(b6?"\u2611":"\u2610")+" Schaltfl\xe4che \xbbFilter\xab",new A.qx(b8),"Im Kopf jeder Spalte ein Feld zum Filtern",b6,!1,f6,f6,B.c))
if(a3&&d&&h0.gbH()!=="read")c.j(0,"dedupe",new A.f("dedupe",f6,f6,B.d,f6,"Duplikate entfernen",new A.qy(h0,g9),"Zeilen, die genau wie eine dar\xfcber sind, fallen weg; die erste bleibt",!1,!1,f6,f6,B.c))
if(a6){c.j(0,"fields",new A.f("fields",f6,f6,B.d,f6,(b7?"\u2611":"\u2610")+" Feldliste",new A.qz(b8),"\xdcber der PivotTable: woraus sie gemacht ist, je Gruppe und Werte",b7,!1,f6,f6,B.c))
c.j(0,g5,new A.f(g5,f6,f6,B.d,f6,"Aktualisieren",new A.qA(h0,a4),"Die PivotTable aus ihrer Quelle neu rechnen",!1,!1,f6,f6,B.c))
c.j(0,g6,new A.f(g6,f6,f6,B.d,f6,"Datenquelle \xe4ndern \u2026",new A.qB(h0,g9,a5,a4),"Die Tabelle, aus der die PivotTable gemacht ist",!1,!1,f6,f6,B.c))}e5=a6?A.JO(h0,g9,a5,a7,a8):B.d
m=e5.length
if(m!==0)c.j(0,g1,new A.f(g1,f6,f6,e5,f6,"Diagramm \u25be",f6,"Die PivotTable als Diagramm \xfcber ihren Zeilen",!1,!1,f6,f6,B.c))
e6=!p||h0.go==null?-1:B.b.bS(h,new A.qC(h0))
if(e6>=0)for(m=d8.$2(-1,e6),g=m.length,l=0;l<m.length;m.length===g||(0,A.o)(m),++l){d9=m[l]
e=d9.a
if(e!=null)c.hH(e,new A.qD(d9))}m=A.R(A.JV(h0),t.j9)
B.b.u(m,A.JM(h0))
B.b.u(m,A.Jv(h0))
g=A.n(g9.h(0,f8))
e=g9.h(0,f7)
d=B.C.h(0,e)
e=d==null?A.a(e):d
d=g9.h(0,"sheet")
if(A.a(d==null?"":d).length===0)d=""
else{d=A.a(g9.h(0,"sheet"))
c=g9.h(0,"ref")
c=A.a(c==null?"":c).length===0?"":"!"+A.a(g9.h(0,"ref"))
c=" \xb7 "+d+c
d=c}c=a6?"Ergibt sich aus anderen Tabellen und folgt ihnen; ihre Zeilen \xe4ndert man dort":f6
a=h0.Q.c
e0=h0.ay
e2=h0.ch
e7=e0===e2
e8=""+e2+" "
if(e7)e0=e8+(e2===1?g7:g8)
else{e2=e2===1?g7:g8
e2=""+e0+" von "+(e8+e2)
e0=e2}e2=e7?B.h:B.o
e7=t.T
e2=A.c([new A.k(g,B.o,f6,f6),new A.k(e+d,B.h,c,f6),new A.au(f6,f6,f6,!1,f6,f6,a,new A.qF(h0),"Suchen \u2026",f6,!1,!1,!1),new A.k(e0,e2,f6,f6)],e7)
for(g=h0.Q.a,g=new A.aH(g,A.z(g).i("aH<1,2>")).gD(0);g.l();){d1=g.d
e2.push(new A.f(f6,f6,f6,B.d,f6,d1.a+": "+d1.b+" \xd7",new A.qG(h0,d1),"Diesen Filter aufheben",!1,!1,f6,f6,B.c))}e9=A.JG(h0,h)
if(typeof e9=="string")e2.push(new A.k(e9,B.h,"Die gew\xe4hlten Zellen",f6))
m.push(new A.M(B.j,e2,f6))
if(a6&&b7)B.b.u(m,A.Jz(h0,g9))
else if(i)B.b.u(m,A.JN(h0,g9))
g=i?f6:A.Jw(h0,a5)
if(g!=null)m.push(g)
B.b.u(m,A.JB(h0,n,d4))
f0=h0.id
g=t.fe
f1=f6
e=!1
if(g.b(f0)){f2=f0.a
f1=f0.b
e=f1===h0.go&&p}else f2=f6
if(e){e=A.bL(h0,f2)
e=e==null?f6:e.a.h(0,f1)
d=n.h(0,f1)
f3=A.Hu(e,c4.$1(d==null?B.D:d))
if(g.b(f3)){f4=t.a.a(f3.a)
f5=t.bO.a(f3.b)
if(typeof f2!=="number")return f2.cP()
g=f5.length
e=g===1?g7:g8
e=A.c([new A.k(A.a(f1)+", Zeile "+(f2+1)+": "+(""+g+" "+e),B.o,f6,f6)],e7)
if(f5.length>50)e.push(B.e3)
if(h0.RG!=="inspect")e.push(new A.f("inspect.open",f6,f6,B.d,f6,"Bearbeiten \u2026",A.Kk(h0),"Die Zeilen dieser Zelle neben den Daten \xe4ndern",!1,!1,f6,f6,B.c))
g=A.c([],t.G)
for(d=A.af(f5,0,A.aD(50,"count",t.S),A.D(f5).c),c=d.$ti,d=new A.S(d,d.gm(0),c.i("S<P.E>")),c=c.i("P.E");d.l();){a=d.d
if(a==null)a=c.a(a)
e0=A.c([],e7)
for(a=J.X(a);a.l();)e0.push(new A.k(a.gq(),B.c,f6,f6))
g.push(new A.aZ(e0,!1))}B.b.u(m,A.c([new A.M(B.j,e,f6),new A.bg(f4,g,!1)],e7))}}if(a9&&p&&i)m.push(A.JF(h0))
i=h0.dl
if(i>0&&p){g=i===1?"Zeile verst\xf6\xdft":"Zeilen versto\xdfen"
e=h0.Q.d
d=e?"Alle Zeilen zeigen":"Nur diese Zeilen zeigen"
m.push(new A.M(B.j,A.c([new A.k(""+i+" "+g+" gegen eine Regel einer Spalte (rot umrandet).",B.r,f6,f6),new A.f("only.broken",f6,f6,B.d,f6,d,new A.qH(h0),f6,e,!1,f6,f6,B.c)],e7),f6))}if(h0.to&&p)B.b.u(m,new A.r0(a9,s,r,g9,q,d7,h0,c4).$0())
else{p=A.c([],t.iT)
for(o=A.aR(h,0,o),i=J.X(o.a),g=o.b,o=new A.a6(i,g,A.z(o).i("a6<1>"));o.l();){e={}
d=o.c
d=d>=0?new A.C(g+d,i.gq()):A.Z(A.ag())
e.a=e.b=null
e.b=d.a
e.a=d.b
p.push(new A.qI(e,s,a2,h0,c4,a7,a8,a5,d6,d4,d3,a9,d7,c0,c2,b6).$0())}if(a9){o=!h0.gS()||A.c0(h0,h0.c.c)?"":". Danach arbeiten Sie ohne die Mappe weiter (es wird vorher gefragt)."
p.push(A.Fv("",!1,f6,!0,B.A,f6,"",f6,new A.qJ(h0),f6,new A.qK(),f6,"Neue Spalte: ihren Namen hier eintippen (mit \xbb= Formel\xab dahinter eine berechnete), oder einen Wert in eine ihrer Zellen"+o,"",B.d,f6))}o=h0.ax
i=c1<b1?c1:0
g=o==null
e=!g
d=!e||!a3||r?f6:new A.qL(h0,c6,b1,c9,h,c8)
c=!e||!a3?f6:new A.qM(h0,c6,b1,c9,h,c8)
g=g?f6:new A.qN(h0,b1,h,c4,c6)
e=!e||!a3||r?f6:new A.qO(h0,c6,b1,h,c9,c8,c5)
a=A.c([],t.bZ)
for(e0=h.length,l=0;l<h.length;h.length===e0||(0,A.o)(h),++l)a.push(new A.qQ(b5,h0,h[l]).$0())
if(a9)a.push(B.a7)
m.push(A.Eb(new A.qc(b1,h0,c6,h,a3,c3,r,d3,c7,c8,c5,d2,s,n,f,g9,c4,d5,a5),c,p,g,new A.qR(h0),d,a,b2,i,new A.qS(h0,a3),d8,f6,o,e,b3,new A.qT(h0)))}return m},
eF(a,b,c){return A.JI(a,b,c)},
JI(a,b,c){var s=0,r=A.v(t.H),q,p,o
var $async$eF=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:p={}
p.a=c
c=p.a=B.a.v(c)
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
return A.h(A.ch(a),$async$eF)
case 7:e=!e
case 6:case 4:if(e){s=1
break}if(a.go===b)a.go=c
s=8
return A.h(a.I("rename_column",A.e(["region",a.c.c,"name",b,"to",c],t.N,t.z),new A.vh(p,a,b)),$async$eF)
case 8:case 1:return A.t(q,r)}})
return A.u($async$eF,r)},
dV(a,b,c){var s=0,r=A.v(t.H),q
var $async$dV=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:s=3
return A.h(A.ch(a),$async$dV)
case 3:if(!e){s=1
break}s=4
return A.h(a.I("move_column",A.e(["region",a.c.c,"name",b,"at",c],t.N,t.z),new A.vd(b)),$async$dV)
case 4:case 1:return A.t(q,r)}})
return A.u($async$dV,r)},
JG(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=null,d={},c=a.ax
if(c!=null){s=c.x
s=s==null||s.P(0,c.w)}else s=!0
if(s)return e
d.a=d.b=null
s=c.gbW().a
r=d.b=s[0]
q=d.a=s[1]
p=s[2]
o=s[3]
if(q-r>5000)return e
s=a.ay
n=q<s?q:s-1
s=A.c([],t._)
for(m=B.e.a3(r,300),l=B.e.a3(n,300);m<=l;++m)s.push(m)
l=a.as
if(!B.b.eA(s,l.gev())){if(!J.j(a.fy,new A.C(d.b,d.a))){a.fy=new A.C(d.b,d.a)
a.k(new A.ve(d,a))}return"Summe wird gerechnet \u2026"}a.fy=null
s=A.c([],t.g2)
for(k=d.b,j=t.P;k<=d.a;++k){i=p
for(;;){if(!(i<=o&&i<b.length))break
h=l.h(0,B.e.a3(k,300))
g=e
if(!(h==null)){h=A.c9(h.a,B.e.an(k,300),j)
if(!(h==null)){if(!(i>=0&&i<b.length))return A.i(b,i)
h=J.V(h,b[i].h(0,"name"))
g=h}}if(typeof g=="number")s.push(g);++i}}if(s.length===0)return e
f=B.b.aC(s,0,new A.vf(),t.n)
return"Summe "+A.aB(f)+" \xb7 Mittel "+A.aB(f/s.length)+" \xb7 Anzahl "+s.length},
JM(a){var s,r,q,p,o,n,m,l=null,k=a.y,j=A.G(k==null?l:k.h(0,"newer"))
k=a.y
k=k==null?l:k.h(0,"outside")
t.Y.a(k)
s=new A.vU()
r=t.T
q=A.c([],r)
for(p=j.length,o=0;o<j.length;j.length===p||(0,A.o)(j),++o){n=j[o]
q.push(new A.M(B.j,A.c([new A.k(A.a(n.h(0,"file"))+" wurde ge\xe4ndert",B.r,"Die Datei, aus der die Daten kommen, ist neuer als die Daten hier",l),new A.f("refresh.newer",l,l,B.d,l,"Daten aktualisieren \u2026",new A.vR(a,n),l,!1,!1,l,l,B.c)],r),l))}if(k!=null){p=A.c([],t.s)
for(m=J.X(t.j.a(k.h(0,"files")));m.l();)p.push("\xbb"+A.a(s.$1(m.gq()))+"\xab")
r=A.c([new A.k("Au\xdferhalb der App ge\xe4ndert: "+B.b.B(p,", "),B.r,"Ein anderes Programm hat diese Daten geschrieben",l),new A.f("keep.outside",l,l,B.d,l,"\xc4nderung behalten",new A.vS(a),l,!1,!1,l,l,B.c)],r)
if(J.j(k.h(0,"discard"),!0))r.push(new A.f("discard.outside",l,l,B.d,l,"\xc4nderung verwerfen",new A.vT(a),l,!1,!1,l,l,B.c))
else r.push(B.eP)
q.push(new A.M(B.j,r,l))}return q},
JH(a){var s
A:{if("columns"===a){s="Sie verteilt Werte auf Spalten"
break A}if("calculated"===a){s="Sie hat berechnete Felder oder Elemente"
break A}if("filtered"===a){s="Sie zeigt nur einen Teil der Zeilen (Filter)"
break A}if("grouped"===a){s="Sie fasst Datumswerte oder Zahlen zu Gruppen zusammen"
break A}if("shown_as"===a){s="Sie zeigt Werte als Anteile oder Differenzen"
break A}if("source"===a){s="Ihre Daten kommen aus einer anderen Datei oder Abfrage"
break A}if("no_table"===a){s="Ihre Daten sind hier keine Tabelle"
break A}s=B.a.E(a,"function ")
if(s){s="Sie fasst Werte mit \u203a"+B.a.M(a,9)+"\u2039 zusammen"
break A}s="Sie ist hier nicht nachzubauen"
break A}return s},
Jv(b1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=null,b0="name"
if(!b1.gS()||b1.aU("closed").p(0,b1.c.a))return B.O
s=A.jV(b1)
r=b1.c.a
r.toString
q=B.a.X(B.b.ga4(B.a.aw(r,A.p("[/\\\\]",!0,!1,!1))),A.p("\\.store$",!0,!1,!1),"")
for(r=A.G(b1.y.h(0,"tables")),p=r.length,o=a9,n=0;n<r.length;r.length===p||(0,A.o)(r),++n){m=r[n]
for(l=A.G(m.h(0,"columns")),k=l.length,j=0;j<l.length;l.length===k||(0,A.o)(l),++j){i=l[j]
if(o==null&&i.h(0,"logic")!=null&&J.j(i.h(0,"state"),"kept"))o=new A.C(A.n(m.h(0,b0)),i)}}h=t.Q.a(b1.y.h(0,"arrival"))
r=h==null
p=A.aw(r?a9:h.h(0,"same"))
g=p==null?a9:B.f.aj(p)
if(g==null)g=0
p=A.aw(r?a9:h.h(0,"different"))
f=p==null?a9:B.f.aj(p)
if(f==null)f=0
p=t.P
e=A.T(A.G(r?a9:h.h(0,"first_different")),p)
if(r)d="Noch nicht mit Excel verglichen."
else if(f===0){if(g===0)l="Keine Formel zum Vergleichen."
else l=(g===1?"Der berechnete Wert stimmt":"Alle "+A.aP(g)+" berechneten Werte stimmen")+" mit Excel \xfcberein."
d=l}else{l=(f===1?"Ein Wert weicht":A.aP(f)+" Werte weichen")+" von Excel ab."
d=l}l=A.aw(r?a9:h.h(0,"charts"))
c=l==null?a9:B.f.aj(l)
if(c==null)c=0
l=A.aw(r?a9:h.h(0,"pivots"))
b=l==null?a9:B.f.aj(l)
if(b==null)b=0
l=A.aw(r?a9:h.h(0,"queries"))
a=l==null?a9:B.f.aj(l)
if(a==null)a=0
l=A.c([],t.s)
if(c>0){k=c===1?"Diagramm":"Diagramme"
l.push(""+c+" "+k)}if(b>0){k=b===1?"Pivot-Tabelle":"Pivot-Tabellen"
l.push(""+b+" "+k)}if(J.j(r?a9:h.h(0,"macros"),!0))l.push("Makros")
if(a>0){k=a===1?"Abfrage":"Abfragen"
l.push(""+a+" "+k)}a0=A.G(r?a9:h.h(0,"functions"))
a1=B.b.aC(a0,0,new A.p_(),t.S)
k=A.aY(t.N)
for(a2=a0.length,n=0;n<a0.length;a0.length===a2||(0,A.o)(a0),++n){a3=A.a(a0[n].h(0,"why"))
a3=A.f8(a3,"function ","",0)
a4=A.p("^_XLFN\\.(_XLWS\\.)?",!0,!1,!1)
k.t(0,A.a3(a3,a4,""))}a5=k.B(0,", ")
k=f>0?B.r:B.c
a2=A.G(b1.y.h(0,"tables")).length
a3=a2===1?"Tabelle":"Tabellen"
a4=A.F2(s.a,s.b,"")
if(r)a6=""
else{a6=A.aw(h.h(0,"not_compared"))
a6=" ("+A.aP(a6==null?0:a6)+" ohne gespeicherten Wert oder nicht gerechnet)"}a7=t.T
a6=A.c([new A.k("Aus "+q+":",B.o,a9,a9),new A.k(d,k,""+a2+" "+a3+". "+a4+" Verglichen werden die Werte, die Excel in der Datei gespeichert hat, mit denen, die hier gerechnet werden"+a6+".",a9)],a7)
if(e!=null)a6.push(new A.f("show.off",a9,a9,B.d,a9,"zeigen",new A.p0(b1,e),"Zur ersten Zelle, die abweicht",!1,!0,a9,a9,B.c))
if(l.length!==0)a6.push(new A.k("Die Mappe enth\xe4lt "+B.b.B(l,", ")+": Sie bleiben in der Mappe und kommen beim Speichern als Excel-Datei wieder mit.",B.h,a9,a9))
l=A.G(r?a9:h.h(0,"pivot_tables"))
k=l.length
a2=t.f
n=0
for(;n<l.length;l.length===k||(0,A.o)(l),++n){a8=l[n]
if(a2.b(a8.h(0,"spec"))){r=A.a(a8.h(0,b0))
a6.push(new A.f("pivot."+A.a(a8.h(0,b0)),a9,a9,B.d,a9,"PivotTable \u203a"+r+"\u2039 hier \xf6ffnen",new A.p1(b1,a8),"Eine Auswertung von \xbb"+A.a(a8.h(0,"table"))+"\xab mit denselben Zeilen und Werten. Sie folgt den Daten; die Pivot-Tabelle bleibt in der Mappe.",!1,!0,a9,a9,B.c))}else a6.push(new A.k("Pivot \u203a"+A.a(a8.h(0,b0))+"\u2039 bleibt in der Mappe: "+A.JH(A.a(a8.h(0,"why")))+".",B.h,a9,a9))}if(a1>0){r=a1===1?"Zelle benutzt":"Zellen benutzen"
a6.push(new A.k(""+a1+" "+r+" Funktionen, die hier nicht gerechnet werden ("+a5+"): Ihre Werte bleiben, wie Excel sie gespeichert hat.",B.h,a9,a9))}r={}
r.a=r.b=null
if(t.fe.b(o)){r.b=o.a
r.a=p.a(o.b)
a6.push(new A.f("show",a9,a9,B.d,a9,"zeigen",new A.p2(r,b1),"Zur ersten Formel, die \xfcber die Excel-Mappe rechnet, mit dem Grund",!1,!0,a9,a9,B.c))}a6.push(B.N)
a6.push(new A.f("detach",a9,a9,B.d,a9,"Ohne Mappe weiter \u2026",new A.p3(b1),"Sagt zuerst, was aus den Formeln wird. Danach sind die Daten mit ihren Formeln das Dokument.",!1,!1,a9,a9,B.c))
a6.push(new A.f("close",a9,a9,B.d,a9,"\xd7",new A.p4(b1),"Diese Zeile schlie\xdfen",!1,!1,a9,a9,B.c))
return A.c([new A.M(B.j,a6,a9)],a7)},
JB(a5,a6,a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=null,a0="logic",a1="^\\s*=?\\s*\\(?pl\\.",a2="held_rows",a3=a5.go,a4=a6.h(0,a3)
if(a3==null||a4==null)return B.bR
s=A.a8(a4.h(0,a0))
r=t.g.a(a4.h(0,"reads"))
if(r==null)r=B.l
q=a5.k1
p=a5.ok
if(p!=null){o=p.a
o=o[0]===a5.c.c&&o[1]===a3}else o=!1
p=o?p:a
o=s!=null
if(o){n=A.p(a1,!0,!1,!1)
m="= "+(n.b.test(s)||B.a.p(s,"pl.col(")?s:A.aV(s,a5.ga1(),a,!1,!0))}else m=""
n=a5.p1
if(n!=null){n=n.a
l=n[1]===a5.c.c&&n[2]===a3}else l=!1
n=p==null
k=n?a:p.a[2]
if(k==null)k=m
j=a5.p3
i=l?new A.uU(a5,m):a
h=!(!a5.gS()||A.c0(a5,a5.c.c))?"keine Formel (Daten) \u2013 eine Formel eintragen, z. B. = [@qty]*[@price]":'Daten \u2013 eine Formel eintragen, z. B. = menge*preis, = SUMMEWENN(Andere[schl\xfcssel]; schl\xfcssel; Andere[wert]) oder ein Polars-Ausdruck: pl.col("menge").cum_sum()'
g=t.T
h=A.c([new A.k(a3,B.o,a,a),new A.au(new A.uV(a5,a3,m),j,i,!1,a,new A.uW(a5),k,new A.uX(a5,a3),h,a,!0,!0,!0)],g)
if(l)B.b.u(h,A.Ii(a5,m))
else{k=A.c([],g)
if(J.j(a4.h(0,"state"),"kept")){if(!a5.gS()||A.c0(a5,a5.c.c))j="nicht berechnet"
else{j=a5.y
j=J.j(j==null?a:j.h(0,"pending"),!0)?"wartet auf die Mappe":"rechnet \xfcber die Excel-Mappe"}if(!(!a5.gS()||A.c0(a5,a5.c.c))){i=a5.y
i=J.j(i==null?a:i.h(0,"pending"),!0)}else i=!0
i=i?B.Q:B.h
k.push(new A.k(j,i,A.co(a4.h(0,"why")),a))}else if(o&&a4.h(0,a2)!=null){j=A.I(a4.h(0,a2))
if(!a5.gS()||A.c0(a5,a5.c.c))j=(j===1?"1 Zeile":""+j+" Zeilen")+" nicht berechnet"
else j=(j===1?"1 Zeile rechnet":""+j+" Zeilen rechnen")+" \xfcber die Excel-Mappe"
k.push(new A.k(j,B.Q,A.co(a4.h(0,"held_why")),a))}else if(o)k.push(B.aR)
if(o&&a5.gS())k.push(new A.f("as.polars",a,a,B.d,a,"als Polars",new A.uY(a5),"Zeigt unter der Formel, wie Polars sie schreibt (so steht sie im Programm)",a5.bB,!1,a,a,B.c))
f=a4.h(0,"expr")
e={}
e.a=null
j=!1
if(typeof f=="string"){e.a=f
j=!a5.gS()||A.c0(a5,a5.c.c)}if(j)k.push(new A.f("as.excel",a,a,B.d,a,"Als Excel-Formel",new A.uZ(e,a5,a3),"Den Ausdruck von Polars als Formel von Excel schreiben, wo Excel eine daf\xfcr hat",!1,!1,a,a,B.c))
j=J.aa(r)
if(j.gY(r)){i=A.c([B.e_],g)
for(j=j.gD(r);j.l();){d=j.gq()
i.push(A.Gc(a5,A.a(d),a7.h(0,A.a(d))))}k.push(new A.M(B.y,i,a))}if(q!=null){if(q.h(0,a0)!=null){j=q.h(0,a0)
i=A.a(j)
c=A.p(a1,!0,!1,!1)
j="diese Zeile: = "+(c.b.test(i)||B.a.p(i,"pl.col(")?A.a(j):A.aV(A.a(j),a5.ga1(),a,!1,!0))}else j="diese Zeile: fester Wert"
k.push(new A.k(j,B.h,a,a))}B.b.u(h,k)}k=A.c([new A.M(B.a_,h,a)],g)
j=!l
if(j&&!n)k.push(new A.M(B.j,A.c([new A.k("Nicht \xfcbernommen: "+p.a[3],B.r,a,a)],g),a))
if(j&&a5.bB&&o&&a5.gS()){o=a5.eG
b=o==null?a:o.h(0,A.a(a5.c.c)+"/"+a3)
A:{if(b==null){o=B.cp
break A}o=J.j(b.h(0,"how"),"rest")
if(o){o=new A.M(B.j,A.c([new A.k("Noch nicht in Polars: "+A.co(b.h(0,"reason")),B.r,a,a)],g),a)
break A}o=new A.k(A.a(b.h(0,"code")),B.a5,a,a)
break A}k.push(o)}return k},
jw(a){return A.JE(a)},
JE(a){var s=0,r=A.v(t.H),q=1,p=[],o,n,m,l,k,j,i,h,g,f
var $async$jw=A.w(function(b,c){if(b===1){p.push(c)
s=q}for(;;)switch(s){case 0:q=3
l=t.N
o=A.x(l,t.P)
g=A
f=J
s=6
return A.h(a.R("polars",A.e(["store",a.c.a],l,t.z)),$async$jw)
case 6:l=g.G(f.V(c,"items")),k=l.length,j=0
case 7:if(!(j<l.length)){s=9
break}n=l[j]
J.ax(o,A.a(J.V(n,"region"))+"/"+A.a(J.V(n,"name")),n)
case 8:l.length===k||(0,A.o)(l),++j
s=7
break
case 9:a.shF(o)
q=1
s=5
break
case 3:q=2
h=p.pop()
m=A.ae(h)
a.shF(B.c3)
a.a7(A.a(m),!0)
s=5
break
case 2:s=1
break
case 5:return A.t(null,r)
case 1:return A.r(p.at(-1),r)}})
return A.u($async$jw,r)},
c2(a,b,c,d){return A.JL(a,b,c,d)},
JL(a,b,c,d){var s=0,r=A.v(t.H),q=1,p=[],o,n,m,l,k,j,i,h
var $async$c2=A.w(function(e,f){if(e===1){p.push(f)
s=q}for(;;)switch(s){case 0:k=B.a.v(B.a.X(B.a.v(d),A.p("^=",!0,!1,!1),""))
j=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
i=j.b.test(k)||B.a.p(k,"pl.col(")?k:A.f2(k,a.ga1())
q=3
o=A.x(t.N,t.z)
J.ax(o,"store",a.c.a)
J.kl(o,a.ek(a.c.a))
J.ax(o,"region",b)
J.ax(o,"name",c)
if(J.at(i)!==0)J.ax(o,"logic",i)
s=6
return A.h(a.R("set_logic",o),$async$c2)
case 6:n=f
a.ok=null
a.ae(a.ba(n))
q=1
s=5
break
case 3:q=2
h=p.pop()
m=A.ae(h)
a.ok=new A.ht([b,c,d,A.a(m)])
s=5
break
case 2:s=1
break
case 5:o=a.R8
if(o!=null)o.bi()
a.p3=null
a.sc2(null)
a.p1=null
s=7
return A.h(a.ab(),$async$c2)
case 7:return A.t(null,r)
case 1:return A.r(p.at(-1),r)}})
return A.u($async$c2,r)},
Gc(a,b,c){var s,r,q,p=A.p("^(.+?)(\\.|\\[)",!0,!1,!1).W(b)
if(p==null)s=null
else{p=p.b
if(1>=p.length)return A.i(p,1)
s=p[1]}p=a.ga6()
r=A.D(p)
q=A.T(new A.y(p,r.i("A(1)").a(new A.vg(s)),r.i("y<1>")),t.P)
if(q==null)p=new A.k(b,B.af,null,c)
else{p=a.c
p=a.ju(b,new A.a7(p.a,p.b,A.n(q.h(0,"name"))),B.af)}return p},
JU(a){return a.k(new A.wC(a))},
Gg(a){return new A.wG(a)},
JW(a){return new A.wE(a)},
jK(a){return!a.gS()||a.aU("confirmed").p(0,a.c.a)},
Gh(a){return B.b.aA(a.ga6(),new A.wH())},
Gi(a){var s,r=null,q=A.c([new A.f("start",r,r,B.d,r,"Alle Dateien",new A.wK(a),"Alle Mappen und Datens\xe4tze des Ordners; hier kommt Neues dazu",!1,!1,r,r,B.c)],t.h)
if(a.y!=null)s=a.c.b===B.i||a.gS()
else s=!1
if(s){s=a.gS()?"Die Mappe in ihrer urspr\xfcnglichen Form mit den Daten von jetzt (Strg/\u2318 S)":"Jede Tabelle ein Blatt mit einer Excel-Tabelle, Formeln, wo Excel sie haben kann"
q.push(new A.f("to.excel",r,r,B.d,r,"Speichern unter \u2026",new A.wL(a),s,!1,!1,r,r,B.c))}if(a.gS())q.push(new A.f("detach",r,r,B.d,r,"Ohne Mappe weiter \u2026",new A.wM(a),"Die Daten mit ihren Formeln sind von da an das Dokument: Tabellen und Spalten lassen sich anlegen, umbenennen und l\xf6schen. Die Mappe wird nicht mehr gebraucht.",!1,!1,r,r,B.c))
return q},
wt(a){var s=0,r=A.v(t.H),q,p,o,n
var $async$wt=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:n=a.c.a
n.toString
a.bg("confirmed",n,!0)
a.e=!1
n=a.ga6()
q=A.D(n)
q=new A.y(n,q.i("A(1)").a(new A.wu()),q.i("y<1>")).gm(0)
n=q===1?"Tabelle":"Tabellen"
a.ae(""+q+" "+n+" \xfcbernommen: Sie sind jetzt Ihre Datenbank. Als N\xe4chstes: auswerten (Einf\xfcgen \u203a PivotTable).")
n=a.ga6()
q=A.D(n)
p=t.P
o=A.T(new A.y(n,q.i("A(1)").a(new A.wv()),q.i("y<1>")),p)
if(o==null)o=A.T(a.ga6(),p)
n=a.c
s=2
return A.h(a.al(new A.a7(n.a,B.i,A.a8(o==null?null:o.h(0,"name")))),$async$wt)
case 2:return A.t(null,r)}})
return A.u($async$wt,r)},
JX(a){return new A.wF(a)},
JS(a6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null,a="PivotTable",a0="name",a1="derived",a2=a6.ga6(),a3=A.D(a2),a4=a3.i("y<1>"),a5=A.R(new A.y(a2,a3.i("A(1)").a(new A.ww()),a4),a4.i("q.E"))
a2=a6.ga6()
a3=A.D(a2)
a4=a3.i("y<1>")
s=A.R(new A.y(a2,a3.i("A(1)").a(new A.wx()),a4),a4.i("q.E"))
a2=a6.y
a2=a2==null?b:a2.h(0,"folder")
r=A.a(a2==null?"":a2)
a2=a5.length
a3=a2===1?"Tabelle":"Tabellen"
a4=s.length
if(a4===0)a4=""
else{q=a4===1?a:"PivotTables"
q=" und "+(""+a4+" "+q)
a4=q}q=r.length===0?"":" "+r
p=t.T
q=A.c([B.eA,new A.k(""+a2+" "+a3+a4+", jede als Datei im Ordner"+q+". Andere Programme lesen sie dort (Python, DuckDB, Power BI: Sie finden die Tabellen in catalog.json, f\xfcr DuckDB in connect.sql).",B.c,b,b)],p)
if(a6.gS()&&!A.jK(a6))B.b.u(q,A.c([B.eS,new A.M(B.j,A.c([new A.f("confirm.all",b,b,B.d,b,"Alle \xfcbernehmen",new A.wy(a6),"Die erkannten Tabellen als Ihre Datenbank \xfcbernehmen",!1,!1,b,b,B.c),B.ds],p),b)],p))
a2=A.c([],t.G)
for(a3=a6.ga6(),a4=a3.length,o=a6.dx,n=t.f,m=t.N,l=t.z,k=t.P,j=0;j<a3.length;a3.length===a4||(0,A.o)(a3),++j){i=a3[j]
h=a6.h5(A.a(i.h(0,a0)),new A.a7(a6.c.a,B.i,A.a(i.h(0,a0))),"Die Tabelle zeigen")
if(i.h(0,a1)!=null)g=a
else{g=i.h(0,"kind")
f=B.C.h(0,g)
g=f==null?A.a(g):f}f=a6.c
e=a6.y
f=o.h(0,A.a(f.a)+"|"+A.a(e==null?b:e.h(0,"version"))+"|"+A.a(i.h(0,a0)))
f=A.a(f==null?"":f)
e=A.G(i.h(0,"columns")).length
if(i.h(0,a1)!=null){d=A.T(A.ea(n.a(i.h(0,a1)).J(0,m,l)),k)
d="aus "+A.a(d==null?b:J.V(d,"table"))}else{d=i.h(0,"sheet")
d=A.a(d==null?"":d)
c=i.h(0,"ref")
d+=A.a(c==null?"":c).length===0?"":"!"+A.a(i.h(0,"ref"))}d=A.c([h,new A.k(g,B.h,b,b),new A.k(f,B.c,b,b),new A.k(""+e,B.c,b,b),new A.k(d,B.h,b,b)],p)
h=a6.y
g=!1
if(J.j(h==null?b:h.h(0,"workbook"),!0))if(J.j(i.h(0,"kind"),"table")){h=i.h(0,"ref")
h=A.a(h==null?"":h).length!==0}else h=g
else h=g
if(h)d.push(new A.f("table.change",b,b,B.d,b,"\xc4ndern \u2026",new A.wz(a6,i),"Wo die Daten dieser Tabelle stehen, anders angeben",!1,!1,b,b,B.c))
else d.push(B.I)
a2.push(new A.aZ(d,!1))}q.push(new A.bg(B.bo,a2,!1))
return q},
JT(a){var s,r,q,p,o,n,m,l=null,k=A.x(t.u,t.q)
for(s=A.Gi(a),r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
k.j(0,p.a,p)}s=t.T
r=A.c([new A.f("file.back",l,l,B.d,l,"\u2190 Zur\xfcck",A.JW(a),"Zur\xfcck zu den Daten",!1,!1,l,l,B.c)],s)
if(a.y!=null){o=A.c([B.dM],s)
B.b.u(o,A.JS(a))
if(a.gS()){n=a.c.a
n.toString
n=A.c([B.dw,new A.k("Die Daten kommen aus "+B.a.X(B.b.ga4(B.a.aw(n,A.p("[/\\\\]",!0,!1,!1))),A.p("\\.store$",!0,!1,!1),"")+". Die Datei selbst bleibt, wie sie war; ihre Formeln rechnen hier mit.",B.c,l,l)],s)
m=k.h(0,"detach")
if(m!=null)n.push(m)
B.b.u(o,n)}o.push(B.e4)
o.push(B.eQ)
o.push(new A.f("file.history",l,l,B.d,l,"Versionsverlauf",new A.wA(a),"Die \xc4nderungen bisher, neben den Daten",!1,!1,l,l,B.c))
o.push(B.e0)
n=k.h(0,"to.excel")
if(n!=null)o.push(n)
B.b.u(r,o)}r.push(B.er)
k=k.h(0,"start")
if(k!=null)r.push(k)
r.push(B.dn)
r.push(B.eH)
if(a.gS())r.push(new A.f("file.program",l,l,B.d,l,"Programm",new A.wB(a),"Die Formeln als Python-Projekt auf Polars",!1,!1,l,l,B.c))
return A.c([new A.M(B.v,r,l)],s)},
JV(a){var s,r,q,p,o=null,n=!0
if(a.y!=null)if(a.gbH()!=="read")if(!a.aU("steps").p(0,a.c.a))n=A.jK(a)&&A.Gh(a)
if(n)return B.O
s=a.cw.h(0,"derive")
n=a.gS()?"Mappe ge\xf6ffnet":"Daten da"
r=t.T
n=A.c([B.dS,new A.k("\u2460 "+n+" \u2713",B.h,o,o)],r)
if(A.jK(a))n.push(B.dN)
else n.push(new A.f("step.confirm",o,o,B.d,o,"\u2461 Tabellen best\xe4tigen",A.Gg(a),"Sehen, welche Tabellen erkannt wurden, und sie \xfcbernehmen",!1,!1,o,o,B.c))
if(A.Gh(a))n.push(B.dp)
else{if(!A.jK(a))q=o
else q=s==null?o:s.r
if(!A.jK(a))p="Zuerst die Tabellen \xfcbernehmen"
else p=s==null?"Zuerst eine Tabelle mit Daten zeigen":"Eine PivotTable aus dieser Tabelle: zusammengefasst je Wert einer Spalte"
n.push(new A.f("step.pivot",o,o,B.d,o,"\u2462 PivotTable einf\xfcgen",q,p,!1,!1,o,o,B.c))}n.push(B.N)
n.push(new A.f("steps.close",o,o,B.d,o,"\xd7",new A.wD(a),"Diese Zeile nicht mehr zeigen",!1,!1,o,o,B.c))
return A.c([new A.M(B.j,n,o)],r)},
jN(a){var s=0,r=A.v(t.H),q,p,o,n,m,l
var $async$jN=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:m=a.y
m=m==null?null:m.h(0,"undo")
t.g.a(m)
p=m==null?B.l:m
m=a.y
m=A.T(A.G(m==null?null:m.h(0,"steps")),t.P)
m=m==null?null:J.V(m,"by")
o=A.a(m==null?"":m)
m=J.aa(p)
if(m.gL(p)){s=1
break}n=a.aZ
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
return A.h(a.b.ao("Das nimmt die \xc4nderung von "+o+" zur\xfcck: "+A.bs(m.gC(p))+". Zur\xfccknehmen?"),$async$jN)
case 9:c=!c
case 8:case 6:case 4:if(c){s=1
break}s=10
return A.h(a.I("undo",A.x(t.N,t.z),new A.yg()),$async$jN)
case 10:case 1:return A.t(q,r)}})
return A.u($async$jN,r)},
Kb(a){return new A.yj(a)},
K_(a){var s=null
return new A.f("legend",s,s,B.d,s,"?",new A.wY(a),"Was die Zeichen und Farben bedeuten",a.RG==="legend",!1,s,s,B.c)},
JY(a){var s,r,q,p,o,n,m,l,k,j=null,i="\\.store$",h=a.x,g=A.G(h==null?j:h.h(0,"stores"))
h=a.y
h=h==null?j:h.h(0,"undo")
s=t.g
s.a(h)
r=h==null?B.l:h
h=a.y
q=s.a(h==null?j:h.h(0,"redo"))
if(q==null)q=B.l
h=a.c.a
p=h==null?j:B.a.X(B.b.ga4(B.a.aw(h,A.p("[/\\\\]",!0,!1,!1))),A.p(i,!0,!1,!1),"")
h=A.c([],t.I)
for(s=g.length,o=0;o<g.length;g.length===s||(0,A.o)(g),++o){n=g[o]
m=A.n(n.h(0,"name"))
l=A.n(n.h(0,"name"))
k=A.p(i,!0,!1,!1)
l=A.f8(l,k,"",0)
h.push(new A.C(m,l+(J.j(n.h(0,"workbook"),!0)?"":" (nur Daten)")))}if(a.c.a!=null&&!B.b.aA(g,new A.wR(a))){s=a.c.a
s.toString
p.toString
h.push(new A.C(s,p))}h=A.c([B.dU,new A.bI(h,a.c.a,new A.wS(a),"Daten \u2026"),A.Id(a)],t.T)
if(a.y!=null){s=a.c.b
s=s===B.B||s===B.F}else s=!1
if(s)h.push(new A.k(a.c.b===B.B?"Formeln im \xdcberblick":"Als Python-Programm auf Polars",B.o,j,j))
h.push(B.N)
if(a.y!=null&&a.dm.length!==0)h.push(new A.k("Auch hier: "+B.b.B(a.dm,", "),B.h,"Sieht sich diese Daten gerade auch an; was sie \xe4ndern, erscheint hier",j))
if(a.y!=null){s=a.gS()?" Die Datei "+A.a(p)+" bleibt, wie sie war.":""
m=a.bQ
m=m==null?"":" Als Excel-Datei gespeichert: "+m.a+", "+A.kD(B.e.a3(m.c.a,1000))+"."
h.push(new A.k("Gespeichert",B.h,"Jede \xc4nderung ist sofort gespeichert."+s+m,j))}if(a.y!=null&&a.bQ!=null)h.push(new A.f(j,j,j,B.d,j,a.bQ.a,new A.wT(a),"Die Excel-Datei, die eben geschrieben wurde",!1,!0,j,j,B.c))
if(a.gcU())h.push(B.dO)
if(a.gcU())h.push(new A.f("run.stale",j,j,B.d,j,"Jetzt rechnen",new A.wU(a),"Alles so rechnen, wie Excel es tut (F9)",!1,!1,j,j,B.c))
if(a.y!=null){s=J.aa(r)
m=s.gL(r)?j:new A.wV(a)
h.push(new A.f("undo",j,j,B.d,j,"\u21b6 R\xfcckg\xe4ngig",m,s.gL(r)?"Nichts zur\xfcckzunehmen":"Zur\xfccknehmen: "+A.bs(s.gC(r))+" (Strg/\u2318 Z)",!1,!1,j,j,B.c))}if(a.y!=null){s=J.aa(q)
m=s.gL(q)?j:new A.wW(a)
h.push(new A.f("redo",j,j,B.d,j,"\u21b7 Wiederholen",m,s.gL(q)?"Nichts zu wiederholen":"Wiederholen: "+A.bs(s.gC(q))+" (Strg/\u2318 Y)",!1,!1,j,j,B.c))}return h},
K9(a){return new A.yh(a)},
K2(b6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null,a="Ausrichtung",a0="Tabelle \u2026",a1="insert.table",a2="PivotTable",a3="Daten",a4="Daten aktualisieren \u2026",a5="name",a6="Datentools",a7="kind",a8="table",a9="derived",b0="Programm",b1="table.totals",b2="Exportieren",b3="table.to.excel",b4="csv.excel",b5="Anzeigen"
if(b6.y==null)return b
s=b6.c.b===B.i&&b6.gO()!=null
r=s?"Gilt f\xfcr die Tabelle, die gezeigt wird.":"Zuerst eine Tabelle zeigen (Register unten)."
q=new A.x7(b6)
p=new A.xs(b6)
o=b6.x
o=A.G(o==null?b:o.h(0,"files"))
n=A.D(o)
o=A.R(new A.y(o,n.i("A(1)").a(new A.x8(b6)),n.i("y<1>")),t.P)
n=b6.x
n=A.G(n==null?b:n.h(0,"files"))
m=A.D(n)
B.b.u(o,new A.y(n,m.i("A(1)").a(new A.x9(b6)),m.i("y<1>")))
l=A.af(o,0,A.aD(6,"count",t.S),A.D(o).c).aX(0)
o=A.Gg(b6)
m=t.T
n=A.c([q.$3("copy.table","Tabelle kopieren",r)],m)
k=A.c([q.$2("align",a)],m)
j=A.c([q.$3("format","Zahlenformat","Zuerst eine Spalte mit Zahlen w\xe4hlen.")],m)
i=A.c([q.$2("cond.format","Bedingte Formatierung")],m)
h=A.c([q.$3("add.row","+ Zeile",r),q.$3("rows.drop","\u2212 Zeilen","Zuerst Zeilen w\xe4hlen: auf ihre Nummer links klicken (mit Umschalt mehrere)."),q.$2("insert.left","Spalte links einf\xfcgen \u2026"),q.$2("insert.right","Spalte rechts einf\xfcgen \u2026"),q.$2("drop.column","Spalte l\xf6schen")],m)
g=A.c([q.$2("sort.up","Von A bis Z sortieren"),q.$2("sort.down","Von Z bis A sortieren")],m)
f=p.$1("unsort")
if(f!=null)g.push(f)
f=p.$1("unfilter")
if(f!=null)g.push(f)
g.push(q.$3("replace","Ersetzen \u2026",r))
f=t.bW
g=A.c([new A.ai("Zwischenablage",n),new A.ai(a,k),new A.ai("Zahl",j),new A.ai("Formatvorlagen",i),new A.ai("Zellen",h),new A.ai("Bearbeiten",g)],f)
h=A.c([],m)
if(b6.gS()){n=A.oI(b6)==null?b:new A.xa(b6)
h.push(new A.f(a1,b,b,B.d,b,a0,n,A.oI(b6)==null?"Zuerst ein Blatt oder eine Tabelle zeigen":"Einen Bereich als Tabelle: wo die Daten stehen, mit oder ohne Kopfzeile",!1,!1,b,b,B.c))}else{n=b6.c.b
if(n===B.i||n===B.B)h.push(new A.f(a1,b,b,B.d,b,a0,new A.xk(b6),"Eine neue, leere Tabelle",!1,!1,b,b,B.c))}h.push(q.$3("derive",a2,"Zuerst eine Tabelle mit Daten zeigen: Eine PivotTable fasst sie zusammen."))
h.push(q.$3("add.column","+ Spalte \u2026",r))
n=A.c([new A.ai("Tabellen",h),new A.ai("Diagramme",A.c([q.$3("chart","Diagramm","Ein Diagramm zeigt eine PivotTable: zuerst eine einf\xfcgen oder zeigen.")],m))],f)
k=A.c([],m)
if(l.length!==0){j=A.c([],t.h)
for(i=l.length,e=0;e<l.length;l.length===i||(0,A.o)(l),++e){d=l[e]
j.push(new A.f("take.from",b,b,B.d,b,"Daten aus "+A.a(d.h(0,a5))+" \xfcbernehmen \u2026",new A.xl(b6,d),"Die Zeilen dieser Datei anstelle der Daten hier, wenn sie gebaut ist wie diese Daten: Formeln, Namen und alles, was hier ge\xe4ndert wurde, bleiben",!1,!1,b,b,B.c))}k.push(new A.f("refresh",b,b,j,b,a4,b,"Die Zeilen einer Datei, die gebaut ist wie diese Daten (die Datei vom n\xe4chsten Monat): Formeln und alles, was hier ge\xe4ndert wurde, bleiben",!1,!1,b,b,B.c))}else k.push(new A.f("refresh",b,b,B.d,b,a4,b,"Im Ordner liegt keine Datei, aus der neue Daten k\xe4men",!1,!1,b,b,B.c))
j=A.c([],m)
i=!1
if(b6.c.b===B.i){h=b6.gO()
if(J.j(h==null?b:h.h(0,a7),a8)){i=b6.gO()
i=(i==null?b:i.h(0,a9))==null}}if(i)j.push(new A.f("relations",b,b,B.d,b,"Beziehungen",new A.xm(b6),"Schl\xfcssel und Beziehungen zwischen Tabellen, wie im Datenmodell von Excel",b6.RG==="relations",!1,b,b,B.c))
i=A.c([q.$2("filter.values","Nach Werten filtern \u2026")],m)
h=p.$1("greater.than")
if(h!=null)i.push(h)
h=p.$1("less.than")
if(h!=null)i.push(h)
h=p.$1("between")
if(h!=null)i.push(h)
h=A.c([q.$2("type","Datentyp")],m)
c=p.$1("fields.as.columns")
if(c!=null)h.push(c)
c=p.$1("count.as.column")
if(c!=null)h.push(c)
k=A.c([new A.ai("Daten abrufen",k),new A.ai(a6,j),new A.ai("Sortieren und Filtern",i),new A.ai(a6,h)],f)
j=A.c([new A.ai("Formel\xfcberwachung",A.c([new A.f("formulas",b,b,B.d,b,"Formeln anzeigen",new A.xn(b6),"Alle berechneten Spalten und Zellen der Tabellen mit ihrer Logik, auf einen Blick",b6.c.b===B.B,!1,b,b,B.c),q.$3("to.data","In Daten umwandeln","Zuerst eine berechnete Spalte w\xe4hlen (\u0192 im Kopf).")],m))],f)
if(b6.gS())j.push(new A.ai("Berechnung",A.c([new A.f("run",b,b,B.d,b,"Neu berechnen",new A.xo(b6),"Daten und Formeln in die Mappe \xfcbernehmen und alles so rechnen, wie Excel es tut",!1,!1,b,b,B.c)],m)))
if(b6.gS())j.push(new A.ai(b0,A.c([new A.f("program",b,b,B.d,b,b0,new A.xp(b6),"Die Formeln als Python-Projekt auf Polars: wie weit es ohne die Mappe rechnet, zum Mitnehmen und Weiterbauen",b6.c.b===B.F,!1,b,b,B.c)],m)))
o=A.c([new A.aS("Datei",B.aD,!1,o,"Was die Datei ist, speichern unter, ohne die Mappe weiterarbeiten, andere Dateien"),new A.aS("Start",g,!1,b,b),new A.aS("Einf\xfcgen",n,!1,b,b),new A.aS(a3,k,!1,b,b),new A.aS("Formeln",j,!1,b,b)],t.kN)
if(s&&b6.gO().h(0,a9)==null){n=A.c([B.aT],m)
if(J.j(b6.gO().h(0,a7),a8)&&b6.gbH()!=="read")n.push(new A.au(b,b,b,!1,b,b,A.a(b6.gO().h(0,a5)),new A.xq(b6),"Name","Der Name der Tabelle, wie Formeln ihn schreiben",!1,!1,!1))
else n.push(new A.k(A.a(b6.gO().h(0,a5)),B.o,b,b))
k=A.c([],m)
if(J.j(b6.gO().h(0,a7),a8))k.push(new A.f("query.new",b,b,B.d,b,"Abfrage aus Tabelle",new A.xr(b6),"Eine Abfrage aus dieser Tabelle: Schritt f\xfcr Schritt filtern, verbinden, umformen, zusammenfassen; sie folgt der Tabelle",!1,!1,b,b,B.c))
if(J.j(b6.gO().h(0,a7),a8))k.push(new A.f("derive.from",b,b,B.d,b,"Mit PivotTable zusammenfassen",new A.xb(b6),"Eine PivotTable aus dieser Tabelle, die ihr folgt",!1,!1,b,b,B.c))
j=p.$1("dedupe")
if(j!=null)k.push(j)
j=A.c([new A.f("design.view",b,b,B.d,b,"Entwurfsansicht",new A.xc(b6),"Die Tabelle als Entwurf: je Spalte eine Zeile mit Name, Typ, Formel, Format und Beschreibung",b6.to,!1,b,b,B.c)],m)
i=A.c([],m)
h=p.$1(b1)
if(h!=null)i.push(h)
h=p.$1("table.filters")
if(h!=null)i.push(h)
h=p.$1("table.banded")
if(h!=null)i.push(h)
h=A.c([],m)
g=p.$1(b3)
if(g!=null)h.push(g)
g=p.$1(b4)
if(g!=null)h.push(g)
g=p.$1("csv")
if(g!=null)h.push(g)
g=p.$1("parquet")
if(g!=null)h.push(g)
o.push(new A.aS("Tabellenentwurf",A.c([new A.ai("Eigenschaften",n),new A.ai("Tools",k),new A.ai("Ansicht",j),new A.ai("Tabellenformatoptionen",i),new A.ai(b2,h)],f),!0,b,"Die Tabelle, die gezeigt wird"))}if(s&&b6.gO().h(0,a9)!=null){n=A.c([B.aT],m)
if(b6.gbH()!=="read")n.push(new A.au(b,b,b,!1,b,b,A.a(b6.gO().h(0,a5)),new A.xd(b6),"Name","Der Name der PivotTable",!1,!1,!1))
else n.push(new A.k(A.a(b6.gO().h(0,a5)),B.o,b,b))
k=A.c([],m)
j=p.$1("pivot.refresh")
if(j!=null)k.push(j)
j=p.$1("pivot.source")
if(j!=null)k.push(j)
j=A.c([],m)
i=p.$1("fields")
if(i!=null)j.push(i)
i=p.$1(b1)
if(i!=null)j.push(i)
i=A.c([],m)
h=p.$1(b3)
if(h!=null)i.push(h)
h=p.$1(b4)
if(h!=null)i.push(h)
h=p.$1("csv")
if(h!=null)i.push(h)
o.push(new A.aS("PivotTable-Analyse",A.c([new A.ai(a2,n),new A.ai(a3,k),new A.ai(b5,j),new A.ai(b2,i)],f),!0,b,"Die PivotTable, die gezeigt wird"))}n=A.c([],m)
if(b6.c.a!=null)n.push(new A.f("database.map",b,b,B.d,b,"Datenbank",A.Kq(b6),"Alle Tabellen der Datenbank auf einen Blick: wie sie zusammenh\xe4ngen und was aus ihnen gemacht ist",b6.f,!1,b,b,B.c))
k=b6.c
j=b6.gS()?"Die Tabellen der Mappe mit ihren Formeln: hier wird gearbeitet":"Die Tabellen"
n.push(new A.f("data",b,b,B.d,b,a3,new A.xe(b6),j,k.b===B.i,!1,b,b,B.c))
if(b6.gS())n.push(new A.f("book",b,b,B.d,b,"Mappe",new A.xf(b6),"Die Bl\xe4tter, wie Excel sie zeigt, mit den Tabellen darin",b6.c.b===B.E,!1,b,b,B.c))
k=A.c([],m)
if(b6.c.b===B.i)k.push(new A.f("card",b,b,B.d,b,"Spalte",new A.xg(b6),"Zeigt neben den Daten, was die gew\xe4hlte Spalte enth\xe4lt: ihre h\xe4ufigsten Werte oder wie sie sich verteilen; ein Klick auf einen Wert filtert",b6.RG==="card",!1,b,b,B.c))
if(b6.c.b===B.i){j=b6.gO()
j=(j==null?b:j.h(0,a9))!=null}else j=!1
if(j)k.push(new A.f("query",b,b,B.d,b,"Angewendete Schritte",new A.xh(b6),"Neben den Daten die Schritte, aus denen die Abfrage oder PivotTable gemacht ist",b6.RG==="query",!1,b,b,B.c))
if(b6.c.b===B.i)k.push(new A.f("inspect",b,b,B.d,b,"Zelle",new A.xi(b6),"Zeigt neben den Daten den Wert der gew\xe4hlten Zelle mit allen Teilen: Listen und Strukturen lassen sich dort in jeder Tiefe \xe4ndern",b6.RG==="inspect",!1,b,b,B.c))
if(b6.c.b===B.i)k.push(new A.f("history",b,b,B.d,b,"Versionsverlauf",new A.xj(b6),"Zeigt neben den Daten die \xc4nderungen bisher: jede l\xe4sst sich ansehen, und man kann zu jedem Stand zur\xfcck",b6.RG==="history",!1,b,b,B.c))
k.push(A.K_(b6))
o.push(new A.aS("Ansicht",A.c([new A.ai("Arbeitsmappenansichten",n),new A.ai(b5,k),new A.ai("Blattansicht",A.c([q.$3("save.view","Neue Ansicht \u2026",r)],m))],f),!1,b,b))
if(b6.e)n="Datei"
else{n=b6.b.cJ("ribbon")
if(n==null)n="Start"}return A.JZ(b6,new A.dN(o,n,A.K9(b6)))},
JZ(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=new A.wX(),c=A.c([],t.kN)
for(s=b.a,r=s.length,q=t.T,p=t.bW,o=0;o<s.length;s.length===r||(0,A.o)(s),++o){n=s[o]
m=A.c([],p)
for(l=n.b,k=l.length,j=0;j<l.length;l.length===k||(0,A.o)(l),++j){i=l[j]
h=A.c([],q)
for(g=i.b,f=g.length,e=0;e<g.length;g.length===f||(0,A.o)(g),++e)h.push(d.$1(g[e]))
m.push(new A.ai(i.a,h))}c.push(new A.aS(n.a,m,n.c,n.d,n.e))}return new A.dN(c,b.b,b.c)},
eM(a,b,c){var s=0,r=A.v(t.H)
var $async$eM=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:a.d=!1
a.sdJ(null)
a.ap=null
s=a.c.a!==b?2:3
break
case 2:s=4
return A.h(a.al(new A.a7(b,B.i,null)),$async$eM)
case 4:case 3:a.sdH(new A.cl([c,"replace",B.L,!1]))
s=5
return A.h(A.ha(a),$async$eM)
case 5:return A.t(null,r)}})
return A.u($async$eM,r)},
ha(a){return A.K8(a)},
K8(a){var s=0,r=A.v(t.H),q,p=2,o=[],n,m,l,k,j
var $async$ha=A.w(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:l=a.bz
if(l==null){s=1
break}p=4
j=a
s=7
return A.h(a.R("refresh_preview",A.e(["store",a.c.a,"file",l.a[0],"how",l.a[1],"key",l.a[2],"values",l.a[3]],t.N,t.z)),$async$ha)
case 7:j.sdI(c)
a.eC=null
p=2
s=6
break
case 4:p=3
k=o.pop()
n=A.ae(k)
a.sdI(null)
a.eC=A.kg(A.a(n))
s=6
break
case 3:s=2
break
case 6:a.G()
case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$ha,r)},
jM(a){var s=0,r=A.v(t.H),q,p,o
var $async$jM=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:o=a.bz
if(o==null){s=1
break}p=o.a
s=5
return A.h(a.I("refresh",A.e(["file",p[0],"how",p[1],"key",p[2],"values",p[3]],t.N,t.z),new A.y3(o)),$async$jM)
case 5:s=c!=null?3:4
break
case 3:a.sdH(null)
a.sdI(null)
s=6
return A.h(a.ab(),$async$jM)
case 6:case 4:case 1:return A.t(q,r)}})
return A.u($async$jM,r)},
Ka(a){return new A.yi(a)},
K7(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0=null,b1="changed",b2=b3.bz
b2.toString
s=b3.ht
r=new A.y5(b3)
q=b3.ga6()
p=A.D(q)
o=A.T(new A.y(q,p.i("A(1)").a(new A.y7()),p.i("y<1>")),t.P)
p=t.s
q=A.c([],p)
n=A.G(o==null?b0:o.h(0,"columns"))
m=n.length
l=0
for(;l<n.length;n.length===m||(0,A.o)(n),++l){k=n[l]
if(k.h(0,"logic")==null)q.push(A.n(k.h(0,"name")))}j=new A.yf(b2)
n=b2.a
m=t.T
i=A.c([new A.k("Daten aktualisieren aus "+n[0],B.o,b0,b0),B.N,new A.f("cancel.take",b0,b0,B.d,b0,"Abbrechen",new A.y8(b3),b0,!1,!1,b0,b0,B.c)],m)
h=n[1]
h=A.c([new A.f("how.replace",b0,b0,B.d,b0,"Alle Zeilen ersetzen",new A.y9(r,b2),"Die Zeilen der Datei ersetzen die Zeilen hier",h==="replace",!1,b0,b0,B.c),new A.f("how.append",b0,b0,B.d,b0,"Neue Zeilen unten anf\xfcgen",new A.ya(r,b2),"Die Zeilen der Datei kommen unter die Zeilen hier",h==="append",!1,b0,b0,B.c),new A.f("how.upsert",b0,b0,B.d,b0,"Zeilen abgleichen",new A.yb(r,b2,q),"Zeilen, die es hier schon gibt, werden ersetzt, wo sie sind; neue kommen unten dazu; die \xfcbrigen bleiben",h==="upsert",!1,b0,b0,B.c)],m)
if(n[1]==="upsert"){g=A.c([],t.I)
for(f=q.length,l=0;l<q.length;q.length===f||(0,A.o)(q),++l){e=q[l]
g.push(new A.C(e,e))}h.push(new A.bI(g,A.T(n[2],t.N),new A.yc(r,b2),"erkannt an \u2026"))}h.push(new A.f("also.values",b0,b0,B.d,b0,"Auch Einzelwerte",new A.yd(r,b2),"Auch die Einzelwerte der Datei \xfcbernehmen, jeden nach seinem Namen",n[3],!1,b0,b0,B.c))
b2=A.c([new A.M(B.j,i,b0),new A.M(B.y,h,b0)],m)
q=b3.eC
if(q!=null)b2.push(new A.M(B.j,A.c([new A.k(q,B.r,b0,b0)],m),b0))
q=s==null
if(!q){n=A.c(["Tabelle","vorher","nachher","neu","ge\xe4ndert","unver\xe4ndert","nur hier","leer werdend"],p)
i=A.c([],t.G)
for(h=A.G(s.h(0,"tables")),g=h.length,f=t.j,l=0;l<h.length;h.length===g||(0,A.o)(h),++l){d=h[l]
c=A.c([new A.k(A.a(d.h(0,"name")),B.o,b0,b0)],m)
if(!J.j(d.h(0,"found"),!0)){b=A.c([B.e8],m)
for(e=0;e<6;++e)b.push(B.I)
B.b.u(c,b)}else if(J.j(d.h(0,"cells"),!0)){b=A.c([new A.k(A.G(d.h(0,b1)).length===0?"Einzelwerte: unver\xe4ndert":"Einzelwerte: "+J.bE(f.a(d.h(0,b1)),", "),B.c,b0,b0)],m)
for(e=0;e<6;++e)b.push(B.I)
B.b.u(c,b)}else if(d.h(0,"missing")!=null){b=A.c([new A.k("der Datei fehlt "+J.bE(f.a(d.h(0,"missing")),", "),B.r,b0,b0)],m)
for(e=0;e<6;++e)b.push(B.I)
B.b.u(c,b)}else{b=A.a(d.h(0,"before"))
a=A.a(d.h(0,"after"))
a0=A.a(d.h(0,"new"))
a1=A.a(d.h(0,b1))
a2=A.a(d.h(0,"same"))
a3=A.a(d.h(0,"here"))
a4=A.a(j.$1(d))
a5=A.c([],p)
for(a6=A.G(d.h(0,"lost")),a7=a6.length,a8=0;a8<a6.length;a6.length===a7||(0,A.o)(a6),++a8){a9=a6[a8]
a5.push(A.a(a9.h(0,"column"))+": "+A.a(a9.h(0,"empty")))}B.b.u(c,A.c([new A.k(b,B.c,b0,b0),new A.k(a,B.c,b0,b0),new A.k(a0,B.c,b0,b0),new A.k(a1,B.c,b0,b0),new A.k(a2,B.c,b0,b0),new A.k(a3+" ("+a4+")",B.c,b0,b0),new A.k(B.b.B(a5,", "),B.c,b0,b0)],m))}i.push(new A.aZ(c,!1))}b2.push(new A.bg(n,i,!1))}b2.push(new A.M(B.j,A.c([B.en,B.N,new A.f("take.in",b0,b0,B.d,b0,"\xdcbernehmen",q?b0:new A.ye(b3),b0,!1,!1,b0,b0,B.c)],m),b0))
return b2},
Ev(a){var s,r,q,p,o=A.aY(t.N)
for(s=a.ga6(),r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q)o.t(0,A.a(s[q].h(0,"name")).toLowerCase())
for(p=o.a+1;;++p){s=""+p
if(!o.p(0,"tabelle"+s))return"Tabelle"+s}},
dX(a,b,c){return A.K0(a,b,c)},
K0(a,b,c){var s=0,r=A.v(t.y),q,p=2,o=[],n,m,l,k,j,i
var $async$dX=A.w(function(d,e){if(d===1){o.push(e)
s=p}for(;;)switch(s){case 0:s=3
return A.h(a.b.a_("Name der Tabelle (Buchstaben, Ziffern und _; Formeln schreiben ihn so):",c),$async$dX)
case 3:k=e
j=A.jx(a,k==null?"":k)
if(J.at(j)===0){q=!1
s=1
break}p=5
k=t.N
n=A.x(k,t.z)
J.ax(n,"store",b)
J.kl(n,a.ek(b))
J.ax(n,"name",j)
J.ax(n,"columns",A.c([A.e(["name","spalte1","dtype","Null"],k,k)],t.r))
s=8
return A.h(a.R("new_table",n),$async$dX)
case 8:p=2
s=7
break
case 5:p=4
i=o.pop()
m=A.ae(i)
a.a7(A.a(m),!0)
q=!1
s=1
break
s=7
break
case 4:s=2
break
case 7:a.ae("Tabelle \xbb"+A.a(j)+"\xab angelegt: Werte eintippen; der leere Kopf rechts legt weitere Spalten an.")
s=a.c.a===b?9:10
break
case 9:s=11
return A.h(a.al(new A.a7(b,B.i,j)),$async$dX)
case 11:case 10:q=!0
s=1
break
case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$dX,r)},
dZ(a,b,c){return A.K1(a,b,c)},
K1(a,b,c){var s=0,r=A.v(t.H),q,p,o,n
var $async$dZ=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:n={}
n.a=c
p=a.gS()&&!A.c0(a,b)
c=p?B.a.v(c):A.jx(a,c)
n.a=c
if(c.length===0||c===b){s=1
break}o=p?"rename":"rename_table"
s=5
return A.h(a.I(o,A.e(["region",b,p?"name":"to",c],t.N,t.z),new A.wZ(n,b)),$async$dZ)
case 5:s=e!=null&&a.c.c===b?3:4
break
case 3:o=a.c
s=6
return A.h(a.al(new A.a7(o.a,o.b,n.a)),$async$dZ)
case 6:case 4:case 1:return A.t(q,r)}})
return A.u($async$dZ,r)},
K6(a){var s,r,q=null,p=A.c([],t.h),o=a.ga6(),n=A.D(o)
o=A.R(new A.y(o,n.i("A(1)").a(new A.xZ()),n.i("y<1>")),t.P)
n=a.ga6()
s=A.D(n)
B.b.u(o,new A.y(n,s.i("A(1)").a(new A.y_()),s.i("y<1>")))
s=o.length
r=0
for(;r<o.length;o.length===s||(0,A.o)(o),++r)p.push(new A.y0(o[r],a).$0())
p.push(new A.f("new.table",q,q,B.d,q,"+",new A.y1(a),"Neue Tabelle",!1,!1,q,q,B.c))
return p},
eL(a,b,c){var s=0,r=A.v(t.H),q,p
var $async$eL=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:p=A.x(t.N,t.z)
p.j(0,"store",a.c.a)
p.u(0,b)
s=2
return A.h(a.R("export",p),$async$eL)
case 2:q=e
a.ae(c.$1(q))
a.b.b7(q)
return A.t(null,r)}})
return A.u($async$eL,r)},
Gj(a,b){var s,r,q,p,o,n,m
if(b.length===0)return""
s=new A.wN()
r=A.c([],t.s)
for(q=A.af(b,0,A.aD(4,"count",t.S),A.D(b).c),p=q.$ti,q=new A.S(q,q.gm(0),p.i("S<P.E>")),p=p.i("P.E");q.l();){o=q.d
if(o==null)o=p.a(o)
n=A.a(o.h(0,"table"))
m=J.j(o.h(0,"column"),"*")?"":"["+A.a(o.h(0,"column"))+"]"
r.push(n+m+" ("+A.a(s.$1(o.h(0,"why")))+")")}r=B.b.B(r,", ")
q=b.length
q=q>4?" und "+(q-4)+" weitere":""
return" Als Werte statt als Formel: "+r+q+"."},
hb(a){var s=0,r=A.v(t.H),q,p,o,n,m,l,k,j,i,h,g,f,e
var $async$hb=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:e=a.c.a
e.toString
p=B.a.X(B.b.ga4(B.a.aw(e,A.p("[/\\\\]",!0,!1,!1))),A.p("\\.store$",!0,!1,!1),"")
e=a.b
s=3
return A.h(e.a_("Als Excel-Datei speichern unter:",B.a.X(p,A.p("\\.(xlsx|xlsm|xls)$",!1,!1,!1),"")+" (bearbeitet).xlsx"),$async$hb)
case 3:o=c
n=o==null?null:J.dn(o)
if(n==null||n.length===0){s=1
break}if(n.toLowerCase()===p.toLowerCase()){a.a7("Die Datei "+p+" bleibt, wie sie war: bitte einen anderen Namen w\xe4hlen.",!0)
s=1
break}o=a.c
m=B.a.aB(n.toLowerCase(),".xlsx")?n:n+".xlsx"
l=t.N
k=t.z
s=4
return A.h(a.R("export",A.e(["store",o.a,"path",m],l,k)),$async$hb)
case 4:j=c
i=t.Y.a(j.h(0,"analyses"))
m=A.a(j.h(0,"file"))
o=j.h(0,"run")!=null?" (vorher gerechnet)":""
h=i==null
g=h?"":" Die Auswertungen stehen in "+A.a(i.h(0,"file"))+"."
f=A.R(A.G(j.h(0,"values")),t.P)
B.b.u(f,A.G(h?null:i.h(0,"values")))
a.ae("Als Excel-Datei gespeichert: "+m+o+"."+g+A.Gj(a,f))
e.b7(j)
if(!h)e.b7(i.J(0,l,k))
a.sld(new A.as(A.a(j.h(0,"file")),j,new A.b2(Date.now(),0,!1)))
s=5
return A.h(a.ab(),$async$hb)
case 5:case 1:return A.t(q,r)}})
return A.u($async$hb,r)},
K4(a){var s,r,q,p,o,n=null
if(a.c.b===B.i){s=t.Y.a(a.y.h(0,"views"))
r=s==null?B.U:s}else r=B.U
s=A.c([],t.T)
if(a.RG==="card"&&a.ap==null)B.b.u(s,A.Ic(a))
if(a.RG==="history")B.b.u(s,A.Ie(a))
if(a.RG==="inspect")B.b.u(s,A.Ki(a))
if(a.RG==="query")B.b.u(s,A.KD(a))
if(a.RG==="relations")B.b.u(s,A.KI(a))
if(a.RG==="legend")B.b.u(s,B.bT)
if(r.gY(r))s.push(B.eu)
for(q=r.gag(),q=q.gD(q),p=t.f;q.l();){o=q.gq()
s.push(new A.f(n,n,n,B.d,n,A.a(o.a),new A.xu(a,o),n,!1,!0,n,A.a(p.a(o.b).h(0,"region")),B.c))}return s},
K3(a){var s,r,q,p,o,n,m,l,k,j="name",i=A.c([],t.h)
for(s=a.z,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
o=A.n(p.h(0,j))
n=a.c
m=A.n(p.h(0,j))
l=A.a(p.h(0,"rows"))
k=A.a(p.h(0,"cols"))
i.push(a.jv(o,new A.a7(n.a,B.E,m),J.j(p.h(0,j),a.c.c),l+" Zeilen \xd7 "+k+" Spalten"))}return i},
dY(a,b){var s=0,r=A.v(t.H),q,p,o
var $async$dY=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:q=t.N
p=t.z
s=2
return A.h(a.R("open",A.e(["file",b],q,p)),$async$dY)
case 2:o=d
s=3
return A.h(a.R("run",A.e(["store",o.h(0,"store")],q,p)),$async$dY)
case 3:a.d=!1
s=4
return A.h(a.al(new A.a7(A.n(o.h(0,"store")),B.i,null)),$async$dY)
case 4:a.bg("closed",A.n(o.h(0,"store")),!1)
if(a.gS())a.ae(b+" ist ge\xf6ffnet.")
return A.t(null,r)}})
return A.u($async$dY,r)},
dd(a,b,c){var s=0,r=A.v(t.H),q,p,o,n,m,l,k,j,i,h,g
var $async$dd=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:h=A.aY(t.N)
s=2
return A.h(a.cX("workspace"),$async$dd)
case 2:q=e,a.sle(q),q=A.G(J.V(q,"files")),p=q.length,o=0
case 3:if(!(o<q.length)){s=5
break}h.t(0,A.a(q[o].h(0,"name")).toLowerCase())
case 4:q.length===p||(0,A.o)(q),++o
s=3
break
case 5:n=h.p(0,b.toLowerCase())
g=!n
if(g)e=g
else{s=9
break}s=10
break
case 9:s=11
return A.h(a.a.eP(b,c),$async$dd)
case 11:e=!e
case 10:s=e?6:8
break
case 6:s=n?12:14
break
case 12:m=B.a.bU(b,".")
q=m<0
l=q?b:B.a.A(b,0,m)
k=q?"":B.a.M(b,m)
for(q=l+" (",j=b,i=2;h.p(0,j.toLowerCase());++i)j=q+i+")"+k
s=15
return A.h(a.b.ao("Hier gibt es schon eine Datei "+b+". Soll die neue sie ersetzen? Die Daten daraus werden dann neu gelesen. (Abbrechen: Die neue kommt als "+j+" dazu.)"),$async$dd)
case 15:if(e)j=b
s=13
break
case 14:j=b
case 13:s=16
return A.h(a.a.gdM().$2(j,c),$async$dd)
case 16:s=7
break
case 8:j=b
case 7:s=17
return A.h(A.dY(a,j),$async$dd)
case 17:return A.t(null,r)}})
return A.u($async$dd,r)},
K5(a){var s,r,q,p,o,n,m,l,k,j,i,h=null,g=a.a,f=g.gdM(),e=A.x(t.N,t.P)
for(s=A.G(a.x.h(0,"stores")),r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
e.j(0,A.n(p.h(0,"name")),p)}o=A.G(a.x.h(0,"files"))
s=e.$ti.i("aX<1>")
r=s.i("y<q.E>")
n=A.R(new A.y(new A.aX(e,s),s.i("A(q.E)").a(new A.xG(o)),r),r.i("q.E"))
m=new A.xO()
s=f==null
r=s?"":", oder eine Datei hierher ziehen (Excel oder CSV)"
l=s?h:new A.xH(a)
k=t.T
l=A.c([new A.ep("Hier beginnen: Zellen in Excel kopieren und hier einf\xfcgen (Strg/\u2318 V)"+r+". Daraus wird sofort eine Tabelle.",new A.xI(a,new A.xP(a)),l)],k)
if(o.length===0&&e.a===0&&!s)B.b.u(l,A.c([B.dE,B.dq,new A.f("sample",h,h,B.d,h,"Beispielmappe \xf6ffnen",new A.xJ(a),"Eine kleine Mappe mit Ums\xe4tzen und Formeln, zum Ausprobieren",!1,!1,h,h,B.c)],k))
l.push(B.dA)
l.push(B.cq)
l.push(B.e9)
l.push(B.eD)
if(s&&o.length===0)l.push(B.dm)
r=A.c([],t.G)
for(j=o.length,q=0;q<o.length;o.length===j||(0,A.o)(o),++q)r.push(new A.xK(o[q],e,a,m).$0())
for(e=n.length,q=0;q<n.length;n.length===e||(0,A.o)(n),++q){p=n[q]
r.push(new A.aZ(A.c([a.d7(p,new A.a7(p,B.i,h)),B.dD,B.I,B.I],k),!1))}l.push(new A.bg(B.L,r,!1))
if(!s)l.push(new A.f("add.book",h,h,B.d,h,"Mappe hinzuf\xfcgen \u2026",new A.xL(a),"Eine Excel-Mappe, eine Parquet-Datei oder eine CSV-Datei",!1,!1,h,h,B.c))
i=g.ghD()
g={}
g.a=null
if(i!=null){g.a=i
l.push(new A.f("open.folder",h,h,B.d,h,"Ordner \xf6ffnen \u2026",new A.xM(g,a),"In einem Ordner dieses Rechners arbeiten: Mappen, Parquet- und CSV-Dateien darin \xf6ffnen, \xc4nderungen werden dort gespeichert",!1,!1,h,h,B.c))}l.push(new A.f("new.set",h,h,B.d,h,"Neue Tabelle \u2026",new A.xN(a),"Tabellen mit Formeln, ohne Excel-Mappe",!1,!1,h,h,B.c))
return A.c([new A.M(B.v,l,h)],k)},
hg(a){return A.Kj(a)},
Kj(a){var s=0,r=A.v(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g,f
var $async$hg=A.w(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:h=a.id
g=a.gO()
if(a.RG!=="inspect"||h==null||g==null||J.j(g.h(0,"kind"),"cells")){a.sdw(null)
s=1
break}l=A.bL(a,h.a)
n=l==null?null:l.b
if(n==null){a.sdw(null)
s=1
break}p=4
l=a.c
s=7
return A.h(a.a.$2("cell",A.e(["store",l.a,"region",l.c,"row",n,"column",h.b],t.N,t.z)),$async$hg)
case 7:m=c
l=J.V(m,"column")
k=a.ry
j=!0
if(J.j(l,k==null?null:k.h(0,"column"))){l=J.V(m,"row")
k=a.ry
if(J.j(l,k==null?null:k.h(0,"row"))){l=J.V(m,"region")
k=a.ry
l=!J.j(l,k==null?null:k.h(0,"region"))}else l=j}else l=j
if(l)a.scB(A.c([],t.J))
a.sdw(m)
p=2
s=6
break
case 4:p=3
f=o.pop()
a.sdw(null)
s=6
break
case 3:s=2
break
case 6:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$hg,r)},
Kh(a){return a.k(new A.zi(a))},
Kk(a){return new A.zq(a)},
Ki(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=null,b0="name",b1={},b2=b3.ry
if(b2==null)return B.bv
s=A.a(b2.h(0,"column"))
r=B.f.aj(A.aJ(b2.h(0,"row")))
q=t.f
p=t.N
o=t.z
n=q.a(b2.h(0,"type")).J(0,p,o)
b1.a=A.c([],t.J)
m=b1.b=b2.h(0,"value")
b1.c=n
for(l=b3.hs,k=l.length,j=t.K,i=n,h=0;h<l.length;l.length===k||(0,A.o)(l),++h,i=d,m=e){g=l[h]
f=A.LC(m,i,g)
e=f.a
d=f.b
if(d==null)break
m=A.R(b1.a,j)
m.push(g)
b1.a=m
b1.b=e
b1.c=d}b3.scB(b1.a)
c=new A.zb(b3,r,s)
m=t.T
l=A.c([new A.f("inspect.top",a9,a9,B.d,a9,s,new A.zd(b3),a9,b1.a.length===0,!0,a9,a9,B.c)],m)
for(k=A.aR(b1.a,0,j),i=J.X(k.a),b=k.b,k=new A.a6(i,b,A.z(k).i("a6<1>"));k.l();){a={}
a0=k.c
a0=a0>=0?new A.C(b+a0,i.gq()):A.Z(A.ag())
a.a=null
a1=a0.a
a.a=a1
g=a0.b
a0=A.cX(g)?""+(g+1)+".":A.a(g)
B.b.u(l,A.c([B.eG,new A.f(a9,a9,a9,B.d,a9,a0,new A.ze(b1,a,b3),a9,a1===b1.a.length-1,!0,a9,a9,B.c)],m))}a2=A.a(b1.c.h(0,"kind"))
k=A.c([B.aS,new A.k(s+", Zeile "+(r+1),B.o,a9,a9),new A.k(A.F9(n),B.h,a9,a9)],m)
if(!J.j(n.h(0,"kind"),"plain")||b1.a.length!==0)k.push(new A.M(B.y,l,a9))
if(a2==="struct"){l=A.c([],t.G)
for(i=A.G(b1.c.h(0,"fields")),b=i.length,h=0;h<i.length;i.length===b||(0,A.o)(i),++h){a3=i[h]
a=A.a(a3.h(0,b0))
a0=b1.b
a0=q.b(a0)?a0.h(0,a3.h(0,b0)):a9
a4=q.a(a3.h(0,"type")).J(0,p,o)
a5=A.R(b1.a,j)
a5.push(A.a(a3.h(0,b0)))
l.push(new A.aZ(A.c([new A.k(a,B.o,a9,a9),A.EA(b3,a0,a4,a5,c,!1)],m),!1))}k.push(new A.bg(B.bq,l,!1))}else{l=a2==="list"
if(l||a2==="array"){i=A.c([],m)
b=b1.b
a=t.j
if(!a.b(b)||J.cZ(b))i.push(B.dG)
b=b1.b
if(a.b(b)&&J.cr(b)){b=A.c([],t.G)
for(a=A.aR(b1.b,0,o),a0=J.X(a.a),a4=a.b,a=new A.a6(a0,a4,A.z(a).i("a6<1>"));a.l();){a5={}
a6=a.c
a6=a6>=0?new A.C(a4+a6,a0.gq()):A.Z(A.ag())
a5.a=null
a1=a5.a=a6.a
a7=q.a(b1.c.h(0,"of")).J(0,p,o)
a8=A.R(b1.a,j)
a8.push(a1)
a6=A.c([new A.k(""+(a1+1)+".",B.h,a9,a9),A.EA(b3,a6.b,a7,a8,c,!1)],m)
if(l){a7=A.c([],m)
if(a1>0)a7.push(new A.f("inspect.up",a9,a9,B.d,a9,"\u2191",new A.zf(b1,a5,b3,c),"Ein Element nach oben",!1,!1,a9,a9,B.c))
a7.push(new A.f("inspect.remove",a9,a9,B.d,a9,"\u2715",new A.zg(b1,a5,b3,c),"Dieses Element entfernen",!1,!1,a9,a9,B.c))
a6.push(new A.M(B.j,a7,a9))}else a6.push(B.I)
b.push(new A.aZ(a6,!1))}i.push(new A.bg(B.bx,b,!1))}if(l)i.push(new A.f("inspect.add",a9,a9,B.d,a9,"+ Element",new A.zh(b1,b3,c),"Ein neues, leeres Element am Ende der Liste",!1,!1,a9,a9,B.c))
B.b.u(k,i)}else{q=A.c([A.EA(b3,b1.b,b1.c,b1.a,c,!0)],m)
if(b2.h(0,"format")!=null)q.push(new A.k("Format: "+A.a(b2.h(0,"format")),B.h,a9,a9))
if(b2.h(0,"logic")!=null){p=A.a(b2.h(0,"logic"))
o=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
q.push(new A.k("Formel: ="+(o.b.test(p)||B.a.p(p,"pl.col(")?p:A.aV(p,b3.ga1(),a9,!1,!0)),B.h,a9,a9))}B.b.u(k,q)}}return k},
EA(a,b,c,d,e,f){var s,r,q,p,o,n,m=null,l=A.a(c.h(0,"kind"))
if(l==="struct"||l==="list"||l==="array"){s=A.F5(b,c,0)
r=s.length===0?"(leer) \u2026":s+" \u2026"
return new A.f(m,m,m,B.d,m,r,new A.zm(a,d),"\xd6ffnen: "+A.F9(c),!1,!0,m,m,B.c)}q=new A.zp(f,d,e,A.kf(d))
if(l==="enum"){r=A.c([],t.I)
p=t.g.a(c.h(0,"values"))
p=J.X(p==null?B.q:p)
while(p.l()){o=p.gq()
r.push(new A.C(A.a(o),A.a(o)))}p=b==null?m:J.br(b)
return new A.bI(r,p,new A.zn(a,q),"")}if(b==null)n=""
else n=typeof b=="number"?A.aP(b):A.a(b)
return new A.au(m,m,m,!1,m,m,n,new A.zo(n,a,q,c),A.F9(c),m,!1,f,!1)},
LC(a,b,c){var s,r,q,p=null,o=b.h(0,"kind")
if(A.cX(c)){s=J.cn(o)
s=s.P(o,"list")||s.P(o,"array")}else s=!1
if(s){s=t.j.b(a)
r=s&&c<J.at(a)?J.V(a,c):p
return new A.C(r,s&&c<J.at(a)?t.f.a(b.h(0,"of")).J(0,t.N,t.X):p)}if(typeof c=="string"&&J.j(o,"struct")){s=A.G(b.h(0,"fields"))
r=A.D(s)
q=A.T(new A.y(s,r.i("A(1)").a(new A.CC(c)),r.i("y<1>")),t.P)
s=t.f
r=s.b(a)?a.h(0,c):p
return new A.C(r,q==null?p:s.a(q.h(0,"type")).J(0,t.N,t.X))}return B.aM},
kf(a){var s,r,q,p,o,n=new A.ar("")
for(s=a.length,r=0,q="";r<a.length;a.length===s||(0,A.o)(a),++r){p=a[r]
if(A.cX(p)){q+="["+A.a(p)+"]"
n.a=q
continue}o=A.a(p)
q=n.a
if(q.length!==0)n.a=q+"."
q=!0
if(o.length!==0)if(B.a.v(o)===o){q=A.p('[.\\[\\]"\\\\]',!0,!1,!1)
q=q.b.test(o)}if(q){q=A.a3(o,"\\","\\\\")
q='"'+A.a3(q,'"','\\"')+'"'}else q=o
q=n.a+=q}return n.n(0)},
EV(a){var s,r,q,p,o,n,m,l
switch(a.h(0,"kind")){case"list":s=[]
break
case"array":s=A.aw(a.h(0,"size"))
s=s==null?null:B.f.aj(s)
if(s==null)s=0
s=A.bf(s,A.EV(t.f.a(a.h(0,"of")).J(0,t.N,t.z)),!1,t.X)
break
case"struct":s=t.N
r=A.x(s,t.X)
for(q=A.G(a.h(0,"fields")),p=q.length,o=t.f,n=t.z,m=0;m<q.length;q.length===p||(0,A.o)(q),++m){l=q[m]
r.j(0,A.a(l.h(0,"name")),A.EV(o.a(l.h(0,"type")).J(0,s,n)))}s=r
break
default:s=null
break}return s},
Nl(a,b){var s,r,q,p,o,n=B.a.v(a)
if(n.length===0)return null
s=b.h(0,"name")
r=A.a(s==null?"":s)
s=A.p("^U?Int(8|16|32|64|128)$",!0,!1,!1)
if(s.b.test(r)){s=A.dL(n,null)
if(s==null){q=A.c6(n)
A:{if(q!=null){s=q===B.f.b2(q)&&Math.abs(q)<1e15
p=q}else{p=null
s=!1}if(s){s=J.I7(p)
break A}s=n
break A}}return s}if(r==="Float32"||r==="Float64"){s=A.c6(n)
return s==null?n:s}if(r==="Boolean"){o=n.toLowerCase()
B:{if("wahr"===o||"true"===o||"ja"===o){s=!0
break B}if("falsch"===o||"false"===o||"nein"===o){s=!1
break B}s=n
break B}return s}return a},
F5(a,b,c){var s,r,q,p,o,n,m,l,k,j,i,h,g,f="name"
if(a==null)return""
s=b.h(0,"kind")
r=J.cn(s)
if((r.P(s,"list")||r.P(s,"array"))&&t.j.b(a)){q=t.f.a(b.h(0,"of")).J(0,t.N,t.X)
r=A.c([],t.s)
for(p=J.b5(a),o=p.aK(a,6),n=o.$ti,o=new A.S(o,o.gm(0),n.i("S<P.E>")),m=c+1,n=n.i("P.E");o.l();){l=o.d
r.push(A.F5(l==null?n.a(l):l,q,m))}r=B.b.B(r,", ")
k=r+(p.gm(a)>6?", \u2026":"")
if(c===0){r=p.gm(a)
p=p.gm(a)===1?"Wert":"Werte"
p=""+r+" "+p+": "+k
r=p}else r="["+k+"]"
return r}if(r.P(s,"struct")&&t.f.b(a)){r=A.c([],t.s)
for(p=A.G(b.h(0,"fields")),o=p.length,n=t.f,m=t.N,j=t.z,i=c+1,h=0;h<p.length;p.length===o||(0,A.o)(p),++h){g=p[h]
if(a.h(0,g.h(0,f))!=null)r.push(A.a(g.h(0,f))+": "+A.F5(a.h(0,g.h(0,f)),n.a(g.h(0,"type")).J(0,m,j),i))}k=B.b.B(r,", ")
return c===0?k:"{"+k+"}"}return A.a(a)},
F9(a){var s=a.h(0,"text")
if(s==null)s=a.h(0,"name")
return A.bP(A.a(s==null?"":s))},
MI(a){var s="Datetime",r="Duration",q=A.p("^U?Int(8|16|32|64)$",!0,!1,!1)
if(q.b.test(a))return"Int64"
if(a==="Float32"||a==="Float64")return"Float64"
if(B.b.p(B.bn,a))return a
if(B.a.E(a,s))return s
if(B.a.E(a,r))return r
return"String"},
Ha(a){var s=t.s,r=A.c([],s)
if(J.j(a.h(0,"required"),!0))r.push("Pflichtfeld")
if(J.j(a.h(0,"unique"),!0))r.push("eindeutig")
if(a.h(0,"min")!=null||a.h(0,"max")!=null){s=A.c([],s)
if(a.h(0,"min")!=null)s.push("ab "+A.a(a.h(0,"min")))
if(a.h(0,"max")!=null)s.push("bis "+A.a(a.h(0,"max")))
r.push(B.b.B(s," "))}s=t.j
if(s.b(a.h(0,"among")))r.push("einer von "+J.bE(s.a(a.h(0,"among")),", "))
if(a.h(0,"when")!=null)r.push(A.a(a.h(0,"when")))
return B.b.B(r,", ")},
zE(a){var s=0,r=A.v(t.H),q,p,o
var $async$zE=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:q=a
p=A
o=J
s=2
return A.h(a.R("database",A.e(["store",a.c.a],t.N,t.z)),$async$zE)
case 2:q.sk6(p.G(o.V(c,"tables")))
return A.t(null,r)}})
return A.u($async$zE,r)},
Kp(a){return a.k(new A.zP(a))},
Kq(a){return new A.zQ(a)},
Ko(b9){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8=null,a9="name",b0="kind",b1="rows",b2="Zeile",b3="Zeilen",b4=", ",b5="measures",b6="table",b7=b9.r,b8=b7.length
if(b8===0)return B.bD
s=t.N
r=t.S
q=A.x(s,r)
p=new A.zL(q,b7)
for(o=0;o<b7.length;b7.length===b8||(0,A.o)(b7),++o)p.$1(A.a(b7[o].h(0,a9)))
n=A.x(s,t.kO)
b8=t.c
m=A.x(r,b8)
l=A.c([],t.as)
s=A.R(b7,t.P)
B.b.aL(s,new A.zH(q))
k=s.length
j=t.g
i=t.s
h=t.j
o=0
for(;o<s.length;s.length===k||(0,A.o)(s),++o){g=s[o]
f=A.a(g.h(0,a9))
e=q.h(0,f)
e.toString
switch(g.h(0,b0)){case"pivot":d=A.aJ(g.h(0,b1))
c=d===1?b2:b3
c="PivotTable \xb7 "+(A.a(d)+" "+c)
d=c
break
case"query":d=A.aJ(g.h(0,b1))
c=d===1?b2:b3
c="Abfrage \xb7 "+(A.a(d)+" "+c)
d=c
break
case"cells":d="Einzelwerte"
break
default:d=A.aJ(g.h(0,b1))
c=d===1?b2:b3
c="Tabelle \xb7 "+(A.a(d)+" "+c)
d=c
break}d=A.c([d],i)
c=j.a(g.h(0,"key"))
c=c==null?a8:J.cr(c)
if(c===!0)d.push("Schl\xfcssel: "+J.bE(h.a(g.h(0,"key")),b4))
c=j.a(g.h(0,b5))
c=c==null?a8:J.cr(c)
if(c===!0)d.push("Kennzahlen: "+J.bE(h.a(g.h(0,b5)),b4))
c=A.aw(g.h(0,"broken"))
b=c==null?a8:B.f.aj(c)
if(b==null)b=0
c=d.length
a=b>0
a0=a?16:0
a1=44+16*c+a0+10
a2=20+e*300
a3=m.h(0,e)
if(a3==null)a3=20
m.j(0,e,a3+a1+26)
n.j(0,f,new A.as(a2,a3,a1))
e=J.j(g.h(0,b0),b6)||J.j(g.h(0,b0),"cells")?B.ag:B.ah
if(a){c=b===1?"Zeile verst\xf6\xdft":"Zeilen versto\xdfen"
c=""+b+" "+c+" gegen Regeln"}else c=a8
B.b.t(l,new A.ig(a2,a3,210,a1,new A.f("map.table",a8,a8,B.d,a8,f,new A.zI(b9,f),"Die Tabelle "+f+" zeigen",!1,!1,a8,a8,B.c),d,e,c))}a4=new A.zG(n)
s=A.c([],t.he)
for(k=b7.length,o=0;i=b7.length,o<i;b7.length===k||(0,A.o)(b7),++o){g=b7[o]
for(i=A.G(g.h(0,"relations")),e=i.length,a5=0;a5<i.length;i.length===e||(0,A.o)(i),++a5){a6=i[a5]
if(n.T(A.a(a6.h(0,b6))))s.push(new A.fl(a4.$2(A.a(g.h(0,a9)),A.a(a6.h(0,b6))),A.a(a6.h(0,a9))+": "+J.bE(h.a(a6.h(0,"columns")),b4)+" \u2192 "+J.bE(h.a(a6.h(0,"to")),b4),!1))}}for(o=0;o<b7.length;b7.length===i||(0,A.o)(b7),++o){g=b7[o]
k=j.a(g.h(0,"sources"))
k=J.X(k==null?B.q:k)
while(k.l()){a7=k.gq()
if(n.T(A.a(a7)))s.push(new A.fl(a4.$2(A.a(a7),A.a(g.h(0,a9))),"liest",!0))}}r=new A.bW(q,q.$ti.i("bW<2>")).aC(0,0,new A.zJ(),r)
b8=new A.bW(m,m.$ti.i("bW<2>")).aC(0,0,new A.zK(),b8)
k=b7.length
j=k===1?"Tabelle":"Tabellen"
i=t.T
return A.c([new A.M(B.v,A.c([new A.k("Datenbank: "+(""+k+" "+j),B.H,a8,a8),B.eC,new A.fk(l,s,40+(r+1)*300,b8+20)],i),a8)],i)},
Ks(a1){var s,r,q,p,o,n,m,l,k=null,j="name",i="sheet",h=a1.gO(),g=new A.A_(),f=new A.A3(),e=new A.A2(),d=A.jV(a1),c=A.G(a1.y.h(0,"stacks")),b=A.F2(d.a,d.b,d.c),a=t.T,a0=A.c([],a)
if(a1.gS())a0.push(new A.f("check.data",k,k,B.d,k,"Daten gegen die Mappe pr\xfcfen",new A.A0(a1),k,!1,!1,k,k,B.c))
else a0.push(B.eT)
if(a1.gS()&&c.length!==0)a0.push(new A.f("add.sheet",k,k,B.d,k,"Blatt hinzuf\xfcgen \u2026",new A.A1(a1,c),k,!1,!1,k,k,B.c))
b=A.c([B.dy,new A.k(b,B.c,k,k),new A.M(B.y,a0,k)],a)
a0=a1.eE
if(a0.length!==0)b.push(new A.k(a0,B.a5,k,k))
a0=A.c([],t.G)
for(s=a1.ga6(),r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
o=a1.d7(A.n(p.h(0,j)),new A.a7(a1.c.a,B.B,A.n(p.h(0,j))))
n=p.h(0,"kind")
m=B.C.h(0,n)
n=m==null?A.a(n):m
if(p.h(0,i)==null)m="\u2013"
else{m=A.a(p.h(0,i))
l=p.h(0,"ref")
m+=A.a(l==null?"":l).length===0?"":"!"+A.a(p.h(0,"ref"))}l=p.h(0,i)==null?"Nicht aus der Mappe: hier angelegt":k
a0.push(new A.aZ(A.c([o,new A.k(n,B.c,k,k),new A.k(m,B.c,l,k),new A.k(""+A.G(p.h(0,"columns")).length,B.c,k,k),new A.k(A.a(e.$2(p,g)),B.c,k,k),new A.k(A.a(e.$2(p,f)),B.c,k,k)],a),J.j(p.h(0,j),a1.c.c)))}b.push(new A.bg(B.bS,a0,!1))
if(h!=null)B.b.u(b,A.Kr(a1,h))
return A.c([new A.M(B.v,b,k)],a)},
jV(a){var s,r,q,p,o,n,m,l,k=a.y
k=A.G(k==null?null:k.h(0,"tables"))
s=A.D(k)
r=s.i("dB<1,B<b,@>>")
q=r.i("y<q.E>")
p=A.R(new A.y(new A.dB(k,s.i("q<B<b,@>>(1)").a(new A.A5()),r),r.i("A(q.E)").a(new A.A6()),q),q.i("q.E"))
o=A.x(t.N,t.S)
for(k=A.D(p),s=k.i("A(1)"),r=s.a(new A.A7()),q=B.b.gD(p),r=new A.cS(q,r,k.i("cS<1>"));r.l();){n=q.gq().h(0,"why")
m=A.co(B.b.gC(A.a(n==null?"":n).split(":")))
n=o.h(0,m)
o.j(0,m,(n==null?0:n)+1)}r=o.$ti.i("aH<1,2>")
r=A.R(new A.aH(o,r),r.i("q.E"))
B.b.aL(r,new A.A8())
q=A.D(r)
l=new A.U(r,q.i("b(1)").a(new A.A9()),q.i("U<1,b>")).B(0,", ")
return new A.as(new A.y(p,s.a(new A.Aa()),k.i("y<1>")).gm(0),p.length,l)},
Kr(a,b){var s,r,q,p,o,n="kind",m=null,l=J.j(b.h(0,n),"stack"),k=A.n(b.h(0,"name")),j=A.G(b.h(0,"members")),i=b.h(0,n),h=B.C.h(0,i)
i=h==null?A.a(i):h
h=t.T
i=A.c([new A.k(k+" \u2013 "+i,B.m,m,m)],h)
if(l)i.push(new A.k("gleich gebaute Bl\xe4tter: "+A.a(b.h(0,"sheet")),B.h,m,m))
if(a.gS()&&!l)i.push(new A.f("rename.item",m,m,B.d,m,"umbenennen \u2026",new A.zW(a,k),"Der Region einen Namen geben, der sagt, was sie ist. Die Mappe selbst \xe4ndert sich dadurch nicht.",!1,!1,m,m,B.c))
s=A.c([J.j(b.h(0,n),"cells")?"Zelle":"Spalte","Typ","Formel","Stand","liest","Ausnahmen"],t.s)
r=A.c([],t.G)
for(q=A.G(b.h(0,"columns")),p=q.length,o=0;o<q.length;q.length===p||(0,A.o)(q),++o)r.push(new A.zX(q[o],b,a,l,k,j).$0())
return A.c([new A.M(B.y,i,m),new A.bg(s,r,!0)],h)},
hj(a,b){var s=0,r=A.v(t.H),q,p
var $async$hj=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:s=3
return A.h(a.b.a_("Neuer Name f\xfcr \xbb"+b+"\xab:",b),$async$hj)
case 3:p=d
if(p==null||p.length===0||p===b){s=1
break}s=6
return A.h(a.I("rename",A.e(["region",b,"name",p],t.N,t.z),new A.A4(b,p)),$async$hj)
case 6:s=d!=null?4:5
break
case 4:s=7
return A.h(a.al(new A.a7(a.c.a,B.B,p)),$async$hj)
case 7:case 5:case 1:return A.t(q,r)}})
return A.u($async$hj,r)},
hi(a,b){var s=0,r=A.v(t.H),q,p,o,n
var $async$hi=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:o=a.b
s=3
return A.h(o.a_("Welches Blatt soll kopiert werden?",b),$async$hi)
case 3:n=d
if(n==null||n.length===0){s=1
break}s=4
return A.h(o.aG("Name des neuen Blatts:"),$async$hi)
case 4:p=d
if(p==null||p.length===0){s=1
break}s=5
return A.h(a.I("add_sheet",A.e(["like",n,"name",p],t.N,t.z),new A.zR(p)),$async$hi)
case 5:case 1:return A.t(q,r)}})
return A.u($async$hi,r)},
Ad(a){var s=0,r=A.v(t.H),q
var $async$Ad=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:q=a
s=2
return A.h(a.R("port",A.e(["store",a.c.a],t.N,t.z)),$async$Ad)
case 2:q.sbb(c)
return A.t(null,r)}})
return A.u($async$Ad,r)},
hq(a,b){var s=0,r=A.v(t.H),q,p
var $async$hq=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:p=b
if(p){s=3
break}else d=p
s=4
break
case 3:s=5
return A.h(a.b.ao("Das Programm neu schreiben? Was darin von Hand ge\xe4ndert wurde, geht verloren."),$async$hq)
case 5:d=!d
case 4:if(d){s=1
break}p=a
s=6
return A.h(a.R("export_port",A.e(["store",a.c.a,"replace",b],t.N,t.z)),$async$hq)
case 6:p.sbb(d)
a.ae("Programm geschrieben: "+A.a(a.dq.h(0,"folder")))
a.G()
case 1:return A.t(q,r)}})
return A.u($async$hq,r)},
KB(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5=null,a6="how",a7="name",a8="region",a9="state",b0="can_check",b1="reason",b2=b3.dq
if(b2==null)return B.O
if(!J.j(b2.h(0,"exists"),!0)){s=t.T
r=A.c([B.aQ,B.dx],s)
if(b3.gS())r.push(new A.f("make.program",a5,a5,B.d,a5,"Programm erzeugen",new A.Ah(b3),"Schreibt ein Python-Projekt auf Polars in den Ordner "+A.a(b2.h(0,"folder")),!1,!1,a5,a5,B.c))
else r.push(B.dQ)
return A.c([new A.M(B.v,r,a5)],s)}q=A.G(b2.h(0,"items"))
p=new A.Ap(q)
s=p.$2(a6,"polars")
r=p.$2(a6,"plan")
if(typeof s!=="number")return s.cP()
if(typeof r!=="number")return A.hR(r)
if(b3.c.c==null)o=q
else{n=A.D(q)
m=n.i("y<1>")
o=A.R(new A.y(q,n.i("A(1)").a(new A.Ai(b3)),m),m.i("q.E"))}l=b3.eF
n=A.D(q)
k=A.T(new A.y(q,n.i("A(1)").a(new A.Aj(l)),n.i("y<1>")),t.P)
j=J.j(b2.h(0,"checked"),!0)
n=A.aY(t.N)
m=b3.y
m=A.G(m==null?a5:m.h(0,"tables"))
i=m.length
h=0
for(;h<m.length;m.length===i||(0,A.o)(m),++h){g=m[h]
for(f=A.G(g.h(0,"columns")),e=f.length,d=0;d<f.length;f.length===e||(0,A.o)(f),++d){c=f[d]
n.t(0,A.a(g.h(0,a7))+"["+A.a(c.h(0,a7))+"]")}}m=t.s
i=A.c([],m)
for(f=q.length,h=0;e=q.length,h<e;q.length===f||(0,A.o)(q),++h){b=q[h]
if(!n.p(0,A.a(b.h(0,a8))+"["+A.a(b.h(0,a7))+"]"))i.push(A.a(b.h(0,a8))+"["+A.a(b.h(0,a7))+"]")}s=A.F2(s+r,e,"")
if(j)r=" Letzte Pr\xfcfung gegen die Mappe: richtig "+A.a(p.$2(a9,"ok"))+", abweichend "+A.a(p.$2(a9,"differs"))+", nicht berechnet "+A.a(p.$2(a9,"kept"))+"."
else r=J.j(b2.h(0,b0),!0)?" Noch nicht gegen die Mappe gepr\xfcft.":""
n=t.T
r=A.c([B.aQ,new A.k(s+r,B.c,a5,a5)],n)
if(i.length!==0)r.push(new A.k("Das Programm ist \xe4lter als die Daten: Es nennt "+B.b.B(i,", ")+", was es hier nicht mehr gibt. \xbbNeu erzeugen\xab schreibt es f\xfcr den Stand von jetzt.",B.r,a5,a5))
s=A.c([],n)
if(J.j(b2.h(0,b0),!0))s.push(new A.f("check",a5,a5,B.d,a5,"Pr\xfcfen",new A.Ak(b3,p),"check.py des Programms ausf\xfchren: jeden Wert gegen die Mappe",!1,!1,a5,a5,B.c))
i=b2.h(0,"url")!=null?"Herunterladen":"Ordner zeigen"
s.push(new A.f("program.deliver",a5,a5,B.d,a5,i,new A.Al(b3,b2),a5,!1,!1,a5,a5,B.c))
s.push(new A.f("remake",a5,a5,B.d,a5,"Neu erzeugen \u2026",b3.gS()?new A.Am(b3):a5,a5,!1,!1,a5,a5,B.c))
i=b3.c
if(i.c!=null)s.push(b3.d7("alle Tabellen",new A.a7(i.a,B.F,a5)))
s.push(new A.f("for.developers",a5,a5,B.d,a5,"F\xfcr Entwickler und Agenten",new A.An(b3),"Wo das Programm liegt, wie es geschrieben ist und wie man es weiterbaut",b3.bA,!1,a5,a5,B.c))
r.push(new A.M(B.y,s,a5))
if(b3.bA)r.push(new A.M(B.T,A.c([new A.k("Ordner: "+A.a(b2.h(0,"folder"))+" \xb7 "+A.a(p.$2(a6,"polars"))+" lesbar geschrieben, "+A.a(p.$2(a6,"plan"))+" als \xdcbersetzung des Rechenkerns.",B.k,a5,a5),B.eB],n),a5))
s=A.c(["Tabelle","Spalte oder Zelle","Formel","Stand","Gepr\xfcft"],m)
if(b3.bA)s.push("Zeile")
m=A.c([],t.G)
for(i=o.length,h=0;h<o.length;o.length===i||(0,A.o)(o),++h){b=o[h]
f=A.a(b.h(0,a8))
e=A.a(b.h(0,a7))
if(b.h(0,"logic")!=null){a=b.h(0,"logic")
a0=A.a(a)
a1=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
a=a1.b.test(a0)||B.a.p(a0,"pl.col(")?A.a(a):A.aV(A.a(a),b3.ga1(),a5,!1,!0)}else a=A.a(b.h(0,"formula"))
a0=B.bX.h(0,b.h(0,a6))
if(a0==null)a0=A.a(b.h(0,a6))
a1=J.j(b.h(0,a6),"rest")?B.Q:B.W
a2=b.h(0,b1)==null?B.c_.h(0,b.h(0,a6)):A.co(b.h(0,b1))
a3=B.bZ.h(0,b.h(0,a9))
if(a3==null)a3="\u2013"
a4=J.j(b.h(0,a9),"differs")?B.r:B.c
a4=A.c([new A.k(f,B.c,a5,a5),new A.f(a5,a5,a5,B.d,a5,e,new A.Ao(b3,b),a5,!1,!0,a5,a5,B.c),new A.k(a,B.V,a5,a5),new A.k(a0,a1,a2,a5),new A.k(a3,a4,a5,a5)],n)
if(b3.bA)a4.push(new A.k(A.a(b.h(0,"line")),B.c,a5,a5))
m.push(new A.aZ(a4,A.a(b.h(0,a8))+"/"+A.a(b.h(0,a7))===l))}r.push(new A.bg(s,m,!0))
if(k!=null){s=A.a(k.h(0,a8))
m=A.a(k.h(0,a7))
i=b3.bA?": port/calc.py, Zeile "+A.a(k.h(0,"line")):", wie das Programm es rechnet"
i=A.c([new A.k(s+" \xb7 "+m+i,B.m,a5,a5)],n)
if(k.h(0,b1)!=null)i.push(new A.k(A.co(k.h(0,b1)),B.k,a5,a5))
i.push(new A.k(A.a(k.h(0,"code")),B.a5,a5,a5))
B.b.u(r,i)}return A.c([new A.M(B.v,r,a5)],n)},
hr(a){return A.KC(a)},
KC(a){var s=0,r=A.v(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e,d
var $async$hr=A.w(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:f=a.gO()
if(a.RG!=="query"||f==null||f.h(0,"derived")==null){a.sf1(null)
s=1
break}k=t.N
j=t.z
n=t.f.a(f.h(0,"derived")).J(0,k,j)
i=A.ea(n)
h=a.x1
if(h==null)h=i.length-1
m=B.e.au(h,0,i.length-1)+1
p=4
d=a
s=7
return A.h(a.a.$2("query_preview",A.e(["store",a.c.a,"name",f.h(0,"name"),"spec",n,"upto",m,"limit",8],k,j)),$async$hr)
case 7:d.sf1(c)
p=2
s=6
break
case 4:p=3
e=o.pop()
l=A.ae(e)
a.sf1(A.e(["error",A.a(l)],k,j))
s=6
break
case 3:s=2
break
case 6:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$hr,r)},
jX(a,b,c){var s=0,r=A.v(t.H),q,p,o,n,m,l
var $async$jX=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:p=t.N
o=t.z
n=t.f.a(a.gO().h(0,"derived")).J(0,p,o)
m=a.c
l=A.x(p,o)
l.j(0,"steps",b)
q=n.h(0,"chart")
if(q!=null)l.j(0,"chart",q)
s=2
return A.h(a.I("derive",A.e(["name",m.c,"spec",l],p,o),new A.Ay(c)),$async$jX)
case 2:return A.t(null,r)}})
return A.u($async$jX,r)},
KD(b4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0=null,b1="error",b2="rows",b3=b4.gO()
if(b3==null||b3.h(0,"derived")==null)return B.br
s=t.f
r=A.ea(s.a(b3.h(0,"derived")).J(0,t.N,t.z))
q=b4.x1
if(q==null)q=r.length-1
p=B.e.au(q,0,r.length-1)
o=b4.y1
q=o==null
n=A.G(q?b0:o.h(0,"steps"))
m=new A.Au(b4)
l=t.T
k=A.c([B.eI],l)
for(j=t.P,i=A.aR(r,0,j),h=J.X(i.a),g=i.b,i=new A.a6(h,g,A.z(i).i("a6<1>"));i.l();){f={}
e=i.c
e=e>=0?new A.C(g+e,h.gq()):A.Z(A.ag())
f.a=f.b=null
d=f.b=e.a
c=e.b
f.a=c
e=A.F6(c)
b=A.c9(n,d,j)
A:{a=s.b(b)
if(a)a0=b.h(0,b1)!=null
else a0=!1
if(a0){a="Fehler"
break A}if(a){a=A.a(b.h(0,b2))+" Z."
break A}a=b0
break A}a=A.c([new A.f("query.step",b0,b0,B.d,b0,""+(d+1)+". "+e,new A.Av(f,b4),b0,d===p,!0,b0,a,B.c)],l)
if(f.b>1)a.push(new A.f("query.up",b0,b0,B.d,b0,"\u2191",new A.Aw(f,b4,m,r),"Eine Stelle fr\xfcher",!1,!1,b0,b0,B.c))
if(f.b>0)a.push(new A.f("query.remove",b0,b0,B.d,b0,"\u2715",new A.Ax(f,b4,m,r),"Diesen Schritt entfernen",!1,!1,b0,b0,B.c))
k.push(new A.M(B.j,a,b0))}k.push(new A.f("query.add",b0,b0,A.KE(b4,r,p),b0,"+ Schritt",b0,b0,!1,!1,b0,b0,B.c))
if((q?b0:o.h(0,b1))!=null)k.push(new A.k(A.a(o.h(0,b1)),B.r,b0,b0))
a1=A.c9(n,p,j)
if(s.b(a1)){i=a1.h(0,b1)!=null
a2=a1}else{a2=b0
i=!1}if(i)k.push(new A.k("Schritt "+(p+1)+": "+A.a(a2.h(0,b1)),B.r,b0,b0))
a3=A.c9(n,p,j)
if(s.b(a3)){s=a3.h(0,b2)!=null
a2=a3}else{a2=b0
s=!1}if(s){s=A.aJ(a2.h(0,b2))
j=s===1?"Zeile":"Zeilen"
j=A.c([new A.k("Nach Schritt "+(p+1)+": "+(A.a(s)+" "+j),B.o,b0,b0)],l)
a4=q?b0:o.h(0,"sample")
if(typeof a4=="number"){s=a4===1?"Zeile":"Zeilen"
j.push(new A.k("Vorschau auf den ersten "+(A.a(a4)+" "+s)+" der Quelle",B.k,b0,b0))}a5=A.G(q?b0:o.h(0,b2))
s=a5.length
if(s!==0){s=A.c([],t.s)
for(q=A.G(a2.h(0,"columns")),i=q.length,a6=0;a6<q.length;q.length===i||(0,A.o)(q),++a6)s.push(A.a(q[a6].h(0,"name")))
q=A.c([],t.G)
for(i=a5.length,a6=0;a6<a5.length;a5.length===i||(0,A.o)(a5),++a6){a7=a5[a6]
h=A.c([],l)
for(g=A.G(a2.h(0,"columns")),e=g.length,a8=0;a8<g.length;g.length===e||(0,A.o)(g),++a8){a9=g[a8]
h.push(new A.k(A.hS(a7.h(0,a9.h(0,"name")),a9.h(0,"dtype")),B.c,b0,b0))}q.push(new A.aZ(h,!1))}j.push(new A.bg(s,q,!1))}B.b.u(k,j)}return k},
KE(a,b,c){var s,r,q,p,o,n,m,l=null,k=A.c([],t.s),j=a.gO()
j=A.G(j==null?l:j.h(0,"columns"))
s=j.length
r=0
for(;r<j.length;j.length===s||(0,A.o)(j),++r){q=j[r]
if(J.j(q.h(0,"derived"),!0))k.push(A.a(q.h(0,"name")))}p=new A.AL(a,b,c)
o=new A.AM(a)
n=new A.B_()
k=A.c([new A.f("query.filter",l,l,B.d,l,"Zeilen filtern \u2026",new A.AN(a,o,p,k),l,!1,!1,l,l,B.c),new A.f("query.add.column",l,l,B.d,l,"Benutzerdefinierte Spalte \u2026",new A.AO(a,o,p),l,!1,!1,l,l,B.c),new A.f("query.select",l,l,B.d,l,"Spalten ausw\xe4hlen \u2026",new A.AP(a,o,k,p,n),l,!1,!1,l,l,B.c),new A.f("query.drop",l,l,B.d,l,"Spalten entfernen \u2026",new A.AS(a,o,p,n),l,!1,!1,l,l,B.c),new A.f("query.rename",l,l,B.d,l,"Umbenennen \u2026",new A.AT(a,o,n,p),l,!1,!1,l,l,B.c),new A.f("query.sort",l,l,B.d,l,"Sortieren \u2026",new A.AU(a,o,p),l,!1,!1,l,l,B.c),new A.f("query.group",l,l,B.d,l,"Gruppieren nach \u2026",new A.AV(a,o,p,n),l,!1,!1,l,l,B.c),new A.f("query.join",l,l,B.d,l,"Abfragen zusammenf\xfchren \u2026",new A.AW(a,o,n,p),l,!1,!1,l,l,B.c)],t.h)
j=a.ga6()
s=A.D(j)
s=A.T(new A.y(j,s.i("A(1)").a(new A.AX(b)),s.i("y<1>")),t.P)
j=A.G(s==null?l:J.V(s,"relations"))
s=j.length
r=0
for(;r<j.length;j.length===s||(0,A.o)(j),++r){m=j[r]
k.push(new A.f("query.join.relation",l,l,B.d,l,"Zusammenf\xfchren \xfcber "+A.a(m.h(0,"name"))+" ("+A.a(m.h(0,"table"))+")",new A.AY(a,p,m),l,!1,!1,l,l,B.c))}k.push(new A.f("query.concat",l,l,B.d,l,"Abfragen anf\xfcgen \u2026",new A.AZ(a,o,p,n),l,!1,!1,l,l,B.c))
k.push(new A.f("query.head",l,l,B.d,l,"Erste Zeilen beibehalten \u2026",new A.AQ(a,o,p),l,!1,!1,l,l,B.c))
k.push(new A.f("query.unique",l,l,B.d,l,"Duplikate entfernen",new A.AR(a,p),l,!1,!1,l,l,B.c))
return k},
jW(a,b){var s=0,r=A.v(t.H),q
var $async$jW=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:q=t.N
s=2
return A.h(A.cg(a,b+"_Abfrage",A.e(["steps",A.c([A.e(["op","source","table",b],q,q)],t.r)],q,t.z)),$async$jW)
case 2:a.RG="query"
a.x1=null
s=3
return A.h(A.hr(a),$async$jW)
case 3:return A.t(null,r)}})
return A.u($async$jW,r)},
ea(a){var s,r,q,p="join",o="filter",n="values",m="group"
if(t.j.b(a.h(0,"steps")))return A.G(a.h(0,"steps"))
s=A.c([],t.t)
if(a.h(0,"source")!=null)s.push(A.e(["op","source","table",a.h(0,"source")],t.N,t.z))
r=t.Y.a(a.h(0,p))
if((r==null?null:r.h(0,"table"))!=null){r=t.N
q=A.x(r,t.z)
q.j(0,"op",p)
q.u(0,t.f.a(a.h(0,p)).J(0,r,t.X))
s.push(q)}r=a.h(0,o)
if(B.a.v(A.a(r==null?"":r)).length!==0){r=A.x(t.N,t.z)
r.j(0,"op",o)
r.j(0,"when",a.h(0,o))
q=a.h(0,"filter_text")
if(q!=null)r.j(0,"text",q)
s.push(r)}if(A.G(a.h(0,n)).length===0){r=t.g.a(a.h(0,m))
r=J.cr(r==null?B.l:r)}else r=!0
if(r){r=A.x(t.N,t.z)
r.j(0,"op",m)
q=a.h(0,m)
r.j(0,"by",q==null?B.q:q)
q=a.h(0,n)
r.j(0,n,q==null?B.q:q)
q=a.h(0,"every")
if(q!=null)r.j(0,"every",q)
s.push(r)}r=t.g.a(a.h(0,"sort"))
if(J.cr(r==null?B.l:r))s.push(A.e(["op","sort","by",a.h(0,"sort")],t.N,t.z))
return s},
Hq(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=null,d="join"
if(!t.j.b(a.h(0,"steps")))return a
s=A.ea(a)
for(r=s.length,q=-1,p=0;p<s.length;s.length===r||(0,A.o)(s),++p,q=o){o=B.b.aq(B.bV,A.a(s[p].h(0,"op")))
if(o<=q)return e}r=new A.DI(s)
n=r.$1(d)
if((n==null?e:J.V(n,"relation"))!=null)return e
n=t.N
m=t.z
l=A.x(n,m)
k=r.$1("source")
l.j(0,"source",k==null?e:J.V(k,"table"))
j=r.$1(d)
if(j!=null)l.j(0,d,A.e(["table",j.h(0,"table"),"on",j.h(0,"on")],n,m))
i=r.$1("filter")
if(i!=null){k=A.x(n,m)
k.j(0,"filter",i.h(0,"when"))
h=i.h(0,"text")
if(h!=null)k.j(0,"filter_text",h)
l.u(0,k)}g=r.$1("group")
if(g!=null){n=A.x(n,m)
n.j(0,"group",g.h(0,"by"))
n.j(0,"values",g.h(0,"values"))
m=g.h(0,"every")
if(m!=null)n.j(0,"every",m)
l.u(0,n)}f=r.$1("sort")
if(f!=null)l.j(0,"sort",f.h(0,"by"))
r=a.h(0,"chart")
if(r!=null)l.j(0,"chart",r)
return l},
F6(a){var s,r,q,p,o="columns",n="column",m="by"
t.P.a(a)
s=new A.DY()
switch(a.h(0,"op")){case"source":r="Quelle: "+A.a(a.h(0,"table"))
break
case"join":r="Verbunden mit "+A.a(a.h(0,"table"))
break
case"filter":r=a.h(0,"text")
r="Gefilterte Zeilen: "+A.a(r==null?a.h(0,"when"):r)
break
case"add":r="Spalte "+A.a(a.h(0,"name"))+" hinzugef\xfcgt"
break
case"select":r="Spalten gew\xe4hlt: "+A.a(s.$1(a.h(0,o)))
break
case"drop":r="Spalten entfernt: "+A.a(s.$1(a.h(0,o)))
break
case"rename":r=A.c([],t.s)
q=t.Y.a(a.h(0,o))
q=(q==null?B.R:q).gag()
q=q.gD(q)
while(q.l()){p=q.gq()
r.push(A.a(p.a)+" \u2192 "+A.a(p.b))}r="Umbenannt: "+B.b.B(r,", ")
break
case"cast":r="Typ von "+A.a(a.h(0,n))+": "+A.bP(A.a(a.h(0,"dtype")))
break
case"group":r=J.at(s.$1(a.h(0,m)))===0?"Zusammengefasst":"Gruppiert nach "+A.a(s.$1(a.h(0,m)))
break
case"unnest":r="Struktur "+A.a(a.h(0,n))+" aufgel\xf6st"
break
case"nest":r="Struktur "+A.a(a.h(0,"into"))+" gebildet"
break
case"explode":r=J.j(a.h(0,"unnest"),!0)?"Liste "+A.a(a.h(0,n))+" in Zeilen und Spalten":"Liste "+A.a(a.h(0,n))+" in Zeilen"
break
case"implode":r="Zu Listen je "+A.a(s.$1(a.h(0,m)))
break
case"split":r="Spalte "+A.a(a.h(0,n))+" geteilt"
break
case"unpivot":r="Entpivotiert: "+A.a(s.$1(a.h(0,"on")))
break
case"pivot":r="Pivotiert: "+A.a(a.h(0,"on"))
break
case"sort":r="Sortiert: "+A.a(s.$1(a.h(0,m)))
break
case"unique":r="Duplikate entfernt"
break
case"head":r="Erste "+A.a(a.h(0,"n"))+" Zeilen"
break
case"concat":r="Angef\xfcgt: "+A.a(s.$1(a.h(0,"tables")))
break
default:r=A.a(a.h(0,"op"))
break}return r},
N8(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f=A.kb(a.a,!0),e=a.b
A:{s=null
if(e!=null){s=A.c([],t.kN)
for(r=e.a,q=r.length,p=t.bW,o=0;o<r.length;r.length===q||(0,A.o)(r),++o){n=r[o]
m=A.c([],p)
for(l=n.b,k=l.length,j=0;j<l.length;l.length===k||(0,A.o)(l),++j){i=l[j]
h=A.kb(i.b,!1)
g=h.length
if(g!==0)m.push(new A.ai(i.a,h))}s.push(new A.aS(n.a,m,n.c,n.d,n.e))}s=new A.dN(s,e.b,e.c)
break A}break A}r=A.kb(a.c,!1)
q=A.kb(a.d,!1)
p=A.c([],t.h)
for(m=a.e,l=m.length,o=0;o<m.length;m.length===l||(0,A.o)(m),++o){k=A.k9(m[o])
if(k!=null)p.push(k)}return new A.j_(f,s,r,q,p,a.f,a.r)},
k9(a){var s,r,q,p,o,n=null,m=a.a
if(m!=null&&!B.d3.p(0,m))return n
s=A.c([],t.h)
for(r=a.d,q=r.length,p=0;o=r.length,p<o;r.length===q||(0,A.o)(r),++p){o=A.k9(r[p])
if(o!=null)s.push(o)}r=a.r
if(r==null&&o!==0&&!new A.y(s,t.cj.a(new A.BW()),t.mX).gD(0).l())return n
return new A.f(m,a.b,n,s,n,a.f,r,a.w,a.x,a.y,a.z,a.Q,a.as)},
kb(a,b){var s,r,q,p=A.c([],t.T)
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.o)(a),++r){q=A.M0(a[r],b)
if(q!=null)p.push(q)}return p},
M0(a,b){var s,r,q,p,o,n,m,l,k,j,i,h=null
A:{if(a instanceof A.f){s=A.k9(a)
break A}s=a instanceof A.au
r=h
q=!1
if(s){if(a.e==null){q=a.x
q=B.a.E(q,"Suchen")||B.a.E(q,"Werte suchen")}else q=!0
p=a}else p=r
if(q){s=p
break A}if(s){s=a.r
if(s.length===0)s=r
else{r=a.z?B.V:B.c
r=new A.k(s,r,a.y,h)
s=r}break A}if(a instanceof A.M){s=new A.M(a.a,A.kb(a.b,b),h)
break A}s=a instanceof A.bI
if(s){r=b
o=a}else{o=r
r=!1}if(r){s=o
break A}n={}
n.a=null
if(s){n.a=a
s=a.a
r=A.D(s)
r=A.T(new A.y(s,r.i("A(1)").a(new A.CF(n)),r.i("y<1>")),t.O)
s=r==null?h:r.b
s=new A.k(s==null?"":s,B.h,h,h)
break A}if(a instanceof A.ep){s=new A.k(a.a,B.k,h,h)
break A}m={}
m.a=null
if(a instanceof A.dv){m.a=a
s=A.c([],t.iT)
for(r=a.a,q=r.length,l=0;l<r.length;r.length===q||(0,A.o)(r),++l){k=r[l]
if(!k.f)s.push(new A.bT(k.a,k.b,k.c,k.d,h,!1,B.d,k.w,k.x,k.y,k.z,k.Q,k.as,k.at,k.ax,k.ay))}r=m.a
q=r.x
q=q==null?h:A.k9(q)
j=m.a
i=j.d==null?h:new A.CG(m)
r=A.Eb(new A.CH(m),h,s,j.z,j.Q,h,r.w,!1,j.ay,r.f,i,q,j.y,h,r.b,h)
s=r
break A}s=a
break A}return s},
B5(a){return A.KH(a)},
KH(a){var s=0,r=A.v(t.H),q,p=2,o=[],n,m,l,k,j,i
var $async$B5=A.w(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:m=a.gO()
if(a.RG!=="relations"||m==null||J.j(m.h(0,"kind"),"cells")||m.h(0,"derived")!=null){a.sf0(B.K)
s=1
break}p=4
k=a
j=A
i=J
s=7
return A.h(a.a.$2("relations_proposed",A.e(["store",a.c.a,"region",m.h(0,"name")],t.N,t.z)),$async$B5)
case 7:k.sf0(j.G(i.V(c,"proposed")))
p=2
s=6
break
case 4:p=3
l=o.pop()
a.sf0(B.K)
s=6
break
case 3:s=2
break
case 6:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$B5,r)},
KI(a){var s,r,q,p,o,n,m,l,k,j,i,h=null,g=a.gO()
if(g==null||J.j(g.h(0,"kind"),"cells")||g.h(0,"derived")!=null)return B.bj
s=A.a(g.h(0,"name"))
r=A.c([],t.s)
q=t.g.a(g.h(0,"key"))
q=J.X(q==null?B.q:q)
while(q.l())r.push(A.a(q.gq()))
p=A.G(g.h(0,"relations"))
o=new A.Bj()
q=t.T
r=A.c([B.aU,new A.M(B.j,A.c([B.dH,new A.au(h,h,h,!1,h,h,B.b.B(r,", "),new A.Bf(a,s),"Spalten, die jede Zeile benennen","Die Spalten, deren Werte sagen, welche Zeile es ist (wie eine Kundennummer)",!1,!1,!1)],q),h)],q)
if(p.length===0)r.push(B.eb)
for(n=p.length,m=0;m<p.length;p.length===n||(0,A.o)(p),++m){l=p[m]
r.push(new A.M(B.j,A.c([new A.k(A.a(l.h(0,"name"))+": "+A.a(o.$1(l)),B.c,h,h),new A.f("relation.drop",h,h,B.d,h,"\u2715",new A.Bg(a,s,l),"Diese Beziehung entfernen",!1,!1,h,h,B.c)],q),h))}r.push(new A.f("relation.new",h,h,B.d,h,"+ Beziehung \u2026",new A.Bh(a,s),"Wie in Excel: Tabelle, Spalte, verwandte Tabelle, verwandte Spalte",!1,!1,h,h,B.c))
if(a.x2.length!==0){q=A.c([B.eO],q)
for(n=a.x2,k=n.length,j=t.j,m=0;m<n.length;n.length===k||(0,A.o)(n),++m){i=n[m]
q.push(new A.f("relation.take",h,h,B.d,h,A.a(o.$1(i))+" \xfcbernehmen",new A.Bi(a,s,i),"Alle Werte von "+J.bE(j.a(i.h(0,"columns")),", ")+" stehen in "+A.a(i.h(0,"table"))+"["+J.bE(j.a(i.h(0,"to")),", ")+"]",!1,!1,h,h,B.c))}B.b.u(r,q)}return r},
KG(a0){var s,r,q,p,o,n,m,l,k,j=null,i="name",h=a0.gO(),g=t.h,f=A.c([],g),e=A.G(h==null?j:h.h(0,"relations")),d=e.length,c=t.j,b=t.P,a=0
for(;a<e.length;e.length===d||(0,A.o)(e),++a){s=e[a]
r=a0.ga6()
q=A.D(r)
p=A.T(new A.y(r,q.i("A(1)").a(new A.B3(s)),q.i("y<1>")),b)
q=A.a(s.h(0,"table"))
r=A.a(s.h(0,i))
o=A.c([],g)
n=A.G(p==null?j:p.h(0,"columns"))
m=n.length
l=0
for(;l<n.length;n.length===m||(0,A.o)(n),++l){k=n[l]
if(!J.E6(c.a(s.h(0,"to")),k.h(0,i)))o.push(new A.f("lookup.column",j,j,B.d,j,A.a(k.h(0,i)),new A.B4(a0,h,s,k),j,!1,!1,j,j,B.c))}B.b.t(f,new A.f("lookup.relation",j,j,o,j,q+" ("+r+")",j,j,!1,!1,j,j,B.c))}return f},
fN:function fN(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=!1},
hX:function hX(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,a0,a1,a2,a3,a4,a5){var _=this
_.a=a
_.b=b
_.c=c
_.f=_.e=_.d=!1
_.r=d
_.y=_.x=_.w=null
_.z=e
_.Q=f
_.as=g
_.at=h
_.ax=null
_.ch=_.ay=0
_.CW=i
_.cx=j
_.cy=null
_.db=k
_.dx=l
_.dy=m
_.fr=0
_.k2=_.k1=_.id=_.go=_.fy=_.fx=null
_.k3=300
_.p3=_.p2=_.p1=_.ok=_.k4=null
_.p4=0
_.ry=_.rx=_.RG=_.R8=null
_.to=!1
_.x1=null
_.x2=n
_.xr=o
_.y1=null
_.y2=p
_.eB=q
_.dl=0
_.hs=r
_.eC=_.ht=_.bz=null
_.dm=s
_.hu=!1
_.ct=""
_.cu=_.ap=null
_.dn=a0
_.eD=_.cv=null
_.eE=""
_.eF=_.dq=null
_.bB=_.bA=!1
_.eG=_.bQ=null
_.bk=0
_.eH=a1
_.aZ=null
_.dr=a2
_.eI=a3
_.ds=a4
_.eJ=null
_.cw=a5},
kp:function kp(a){this.a=a},
kq:function kq(a){this.a=a},
ky:function ky(a,b){this.a=a
this.b=b},
ko:function ko(a,b,c){this.a=a
this.b=b
this.c=c},
kC:function kC(a){this.a=a},
ku:function ku(a,b){this.a=a
this.b=b},
kt:function kt(a,b){this.a=a
this.b=b},
kr:function kr(){},
kA:function kA(){},
kB:function kB(a){this.a=a},
kz:function kz(a){this.a=a},
kv:function kv(){},
ks:function ks(a,b){this.a=a
this.b=b},
kw:function kw(){},
kx:function kx(a){this.a=a},
lJ:function lJ(a){this.a=a},
lK:function lK(a){this.a=a},
lD:function lD(a,b,c){this.a=a
this.b=b
this.c=c},
lC:function lC(a,b,c){this.a=a
this.b=b
this.c=c},
lE:function lE(a,b){this.a=a
this.b=b},
lB:function lB(a,b){this.a=a
this.b=b},
lF:function lF(a,b){this.a=a
this.b=b},
lA:function lA(a,b){this.a=a
this.b=b},
lG:function lG(a,b,c){this.a=a
this.b=b
this.c=c},
lz:function lz(a,b,c){this.a=a
this.b=b
this.c=c},
lP:function lP(a){this.a=a},
lQ:function lQ(a){this.a=a},
lH:function lH(){},
lL:function lL(a,b){this.a=a
this.b=b},
lM:function lM(){},
lN:function lN(a){this.a=a},
lO:function lO(a){this.a=a},
lI:function lI(){},
kX:function kX(a){this.a=a},
kV:function kV(a){this.a=a},
kW:function kW(a){this.a=a},
ly:function ly(a){this.a=a},
lx:function lx(){},
lf:function lf(a,b){this.a=a
this.b=b},
le:function le(a,b){this.a=a
this.b=b},
lg:function lg(a,b){this.a=a
this.b=b},
kG:function kG(a,b){this.a=a
this.b=b},
ld:function ld(a){this.a=a},
kS:function kS(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
kU:function kU(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
kT:function kT(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
kK:function kK(){},
kL:function kL(a){this.a=a},
kM:function kM(a){this.a=a},
kN:function kN(a){this.a=a},
kJ:function kJ(a,b){this.a=a
this.b=b},
kO:function kO(a,b){this.a=a
this.b=b},
kI:function kI(a,b){this.a=a
this.b=b},
kP:function kP(){},
kQ:function kQ(){},
kR:function kR(a,b){this.a=a
this.b=b},
kH:function kH(a,b){this.a=a
this.b=b},
lb:function lb(a){this.a=a},
lc:function lc(){},
la:function la(){},
l4:function l4(a,b){this.a=a
this.b=b},
l3:function l3(a,b){this.a=a
this.b=b},
kZ:function kZ(a){this.a=a},
l5:function l5(a){this.a=a},
l2:function l2(a){this.a=a},
l6:function l6(a,b){this.a=a
this.b=b},
l1:function l1(a,b){this.a=a
this.b=b},
l7:function l7(){},
l8:function l8(a){this.a=a},
l0:function l0(a){this.a=a},
l9:function l9(a,b){this.a=a
this.b=b},
l_:function l_(a,b){this.a=a
this.b=b},
kY:function kY(a){this.a=a},
lm:function lm(a){this.a=a},
lv:function lv(a,b){this.a=a
this.b=b},
lw:function lw(a,b){this.a=a
this.b=b},
ln:function ln(a,b,c){this.a=a
this.b=b
this.c=c},
ll:function ll(a,b){this.a=a
this.b=b},
lo:function lo(a,b,c){this.a=a
this.b=b
this.c=c},
lk:function lk(a,b){this.a=a
this.b=b},
lp:function lp(a){this.a=a},
lj:function lj(a){this.a=a},
lq:function lq(a,b,c){this.a=a
this.b=b
this.c=c},
li:function li(a,b,c){this.a=a
this.b=b
this.c=c},
lr:function lr(a){this.a=a},
ls:function ls(){},
lu:function lu(a){this.a=a},
lt:function lt(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
lh:function lh(a,b){this.a=a
this.b=b},
ow:function ow(a){this.a=a},
ou:function ou(a){this.a=a},
ov:function ov(a,b){this.a=a
this.b=b},
oq:function oq(a,b,c){this.a=a
this.b=b
this.c=c},
op:function op(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
os:function os(a){this.a=a},
ot:function ot(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
on:function on(a,b,c){this.a=a
this.b=b
this.c=c},
or:function or(a,b){this.a=a
this.b=b},
oo:function oo(a,b){this.a=a
this.b=b},
oJ:function oJ(a){this.a=a},
oK:function oK(a){this.a=a},
oC:function oC(a){this.a=a},
oD:function oD(a,b){this.a=a
this.b=b},
oE:function oE(a,b){this.a=a
this.b=b},
oF:function oF(a,b){this.a=a
this.b=b},
oG:function oG(a){this.a=a},
oH:function oH(a){this.a=a},
v5:function v5(a){this.a=a},
v6:function v6(a){this.a=a},
v2:function v2(a){this.a=a},
v3:function v3(a){this.a=a},
v4:function v4(){},
w7:function w7(a){this.a=a},
vl:function vl(a,b,c){this.a=a
this.b=b
this.c=c},
vk:function vk(a,b){this.a=a
this.b=b},
vj:function vj(a,b){this.a=a
this.b=b},
vK:function vK(a,b,c){this.a=a
this.b=b
this.c=c},
vL:function vL(a,b){this.a=a
this.b=b},
vi:function vi(a){this.a=a},
oU:function oU(a,b){this.a=a
this.b=b},
oV:function oV(a,b){this.a=a
this.b=b},
oQ:function oQ(a,b,c){this.a=a
this.b=b
this.c=c},
oP:function oP(a,b){this.a=a
this.b=b},
oR:function oR(a,b,c){this.a=a
this.b=b
this.c=c},
oO:function oO(a,b){this.a=a
this.b=b},
oS:function oS(a,b,c){this.a=a
this.b=b
this.c=c},
oN:function oN(a,b){this.a=a
this.b=b},
oT:function oT(a,b,c){this.a=a
this.b=b
this.c=c},
oM:function oM(a,b){this.a=a
this.b=b},
vx:function vx(a,b,c){this.a=a
this.b=b
this.c=c},
vy:function vy(a,b){this.a=a
this.b=b},
vz:function vz(a,b,c){this.a=a
this.b=b
this.c=c},
vA:function vA(a,b){this.a=a
this.b=b},
vw:function vw(a){this.a=a},
vB:function vB(a,b){this.a=a
this.b=b},
vv:function vv(a){this.a=a},
vC:function vC(a,b){this.a=a
this.b=b},
vu:function vu(a){this.a=a},
vD:function vD(a,b){this.a=a
this.b=b},
vt:function vt(a){this.a=a},
vE:function vE(a,b){this.a=a
this.b=b},
vs:function vs(a){this.a=a},
vF:function vF(a,b){this.a=a
this.b=b},
vr:function vr(a){this.a=a},
vG:function vG(a,b){this.a=a
this.b=b},
vq:function vq(a){this.a=a},
vH:function vH(a,b){this.a=a
this.b=b},
vp:function vp(a){this.a=a},
vI:function vI(a,b,c){this.a=a
this.b=b
this.c=c},
vo:function vo(a,b,c){this.a=a
this.b=b
this.c=c},
vJ:function vJ(a,b){this.a=a
this.b=b},
vn:function vn(a,b){this.a=a
this.b=b},
vm:function vm(a){this.a=a},
v8:function v8(a,b){this.a=a
this.b=b},
v9:function v9(a){this.a=a},
va:function va(a,b){this.a=a
this.b=b},
vb:function vb(a,b,c){this.a=a
this.b=b
this.c=c},
v7:function v7(a,b){this.a=a
this.b=b},
vc:function vc(a,b){this.a=a
this.b=b},
pn:function pn(a,b,c){this.a=a
this.b=b
this.c=c},
po:function po(){},
pp:function pp(a,b){this.a=a
this.b=b},
ph:function ph(a,b,c){this.a=a
this.b=b
this.c=c},
pf:function pf(a,b){this.a=a
this.b=b},
pi:function pi(a,b,c){this.a=a
this.b=b
this.c=c},
pe:function pe(a,b){this.a=a
this.b=b},
pj:function pj(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pd:function pd(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pg:function pg(){},
pk:function pk(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pc:function pc(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pl:function pl(a,b,c){this.a=a
this.b=b
this.c=c},
pb:function pb(a,b,c){this.a=a
this.b=b
this.c=c},
pm:function pm(a,b){this.a=a
this.b=b},
pa:function pa(a,b){this.a=a
this.b=b},
p9:function p9(a){this.a=a},
w9:function w9(a){this.a=a},
w8:function w8(a){this.a=a},
v_:function v_(){},
oW:function oW(a){this.a=a},
oL:function oL(a,b){this.a=a
this.b=b},
w6:function w6(a){this.a=a},
uj:function uj(a){this.a=a},
v1:function v1(){},
vZ:function vZ(){},
w_:function w_(a,b){this.a=a
this.b=b},
vW:function vW(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
vX:function vX(a,b){this.a=a
this.b=b},
vV:function vV(a,b){this.a=a
this.b=b},
vY:function vY(a,b,c){this.a=a
this.b=b
this.c=c},
p6:function p6(a){this.a=a},
p7:function p7(a){this.a=a},
p8:function p8(){},
uk:function uk(){},
ul:function ul(a){this.a=a},
w4:function w4(a,b){this.a=a
this.b=b},
w5:function w5(a,b,c){this.a=a
this.b=b
this.c=c},
w0:function w0(a,b,c){this.a=a
this.b=b
this.c=c},
w1:function w1(a,b,c){this.a=a
this.b=b
this.c=c},
w2:function w2(a,b){this.a=a
this.b=b},
w3:function w3(a){this.a=a},
us:function us(a){this.a=a},
uJ:function uJ(a){this.a=a},
uK:function uK(a){this.a=a},
uN:function uN(a){this.a=a},
uP:function uP(a,b){this.a=a
this.b=b},
uQ:function uQ(a,b,c){this.a=a
this.b=b
this.c=c},
uL:function uL(a,b){this.a=a
this.b=b},
uq:function uq(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ur:function ur(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
uO:function uO(a,b,c){this.a=a
this.b=b
this.c=c},
uM:function uM(){},
ut:function ut(){},
uu:function uu(){},
uB:function uB(a){this.a=a},
uC:function uC(a,b,c){this.a=a
this.b=b
this.c=c},
uD:function uD(a,b,c){this.a=a
this.b=b
this.c=c},
uE:function uE(a,b,c){this.a=a
this.b=b
this.c=c},
uG:function uG(a,b,c){this.a=a
this.b=b
this.c=c},
uF:function uF(a,b){this.a=a
this.b=b},
uH:function uH(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
uo:function uo(a){this.a=a},
up:function up(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
uI:function uI(a){this.a=a},
uv:function uv(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
um:function um(a){this.a=a},
un:function un(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
uw:function uw(a,b,c){this.a=a
this.b=b
this.c=c},
ux:function ux(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
uy:function uy(a,b,c){this.a=a
this.b=b
this.c=c},
uz:function uz(){},
uA:function uA(a){this.a=a},
u3:function u3(a){this.a=a},
u4:function u4(a){this.a=a},
u8:function u8(a,b){this.a=a
this.b=b},
rl:function rl(a){this.a=a},
rk:function rk(){},
u9:function u9(){},
rj:function rj(a){this.a=a},
qd:function qd(){},
u7:function u7(a){this.a=a},
tG:function tG(a,b){this.a=a
this.b=b},
tH:function tH(a,b){this.a=a
this.b=b},
tI:function tI(a){this.a=a},
tJ:function tJ(a){this.a=a},
qc:function qc(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s){var _=this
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
_.cx=s},
qk:function qk(a,b,c){this.a=a
this.b=b
this.c=c},
qj:function qj(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qm:function qm(a,b){this.a=a
this.b=b},
ql:function ql(a,b,c,d,e,f,g,h,i,j){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i
_.y=j},
qi:function qi(a,b,c,d,e,f,g,h,i,j,k){var _=this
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
_.z=k},
qn:function qn(a,b,c){this.a=a
this.b=b
this.c=c},
qo:function qo(a,b){this.a=a
this.b=b},
qh:function qh(a){this.a=a},
qq:function qq(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
qp:function qp(a,b,c,d,e,f,g,h,i,j,k){var _=this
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
_.z=k},
qe:function qe(a,b,c){this.a=a
this.b=b
this.c=c},
qf:function qf(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
qg:function qg(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
u2:function u2(a){this.a=a},
u6:function u6(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
u5:function u5(a){this.a=a},
ua:function ua(a,b,c){this.a=a
this.b=b
this.c=c},
ui:function ui(a,b,c){this.a=a
this.b=b
this.c=c},
uf:function uf(a,b,c){this.a=a
this.b=b
this.c=c},
ue:function ue(a,b){this.a=a
this.b=b},
ug:function ug(a,b,c){this.a=a
this.b=b
this.c=c},
ud:function ud(a,b,c){this.a=a
this.b=b
this.c=c},
ub:function ub(){},
uh:function uh(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
uc:function uc(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
r0:function r0(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
rh:function rh(a){this.a=a},
ri:function ri(a,b){this.a=a
this.b=b},
rf:function rf(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
r9:function r9(a,b){this.a=a
this.b=b},
r8:function r8(a,b,c){this.a=a
this.b=b
this.c=c},
ra:function ra(a,b){this.a=a
this.b=b},
r7:function r7(a,b,c){this.a=a
this.b=b
this.c=c},
rb:function rb(a,b){this.a=a
this.b=b},
r6:function r6(a,b,c){this.a=a
this.b=b
this.c=c},
r2:function r2(a,b){this.a=a
this.b=b},
rc:function rc(a,b){this.a=a
this.b=b},
r5:function r5(a,b,c){this.a=a
this.b=b
this.c=c},
r1:function r1(a){this.a=a},
rd:function rd(a,b,c){this.a=a
this.b=b
this.c=c},
r4:function r4(a,b,c){this.a=a
this.b=b
this.c=c},
re:function re(a,b,c){this.a=a
this.b=b
this.c=c},
r3:function r3(a,b,c){this.a=a
this.b=b
this.c=c},
rg:function rg(a){this.a=a},
tK:function tK(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
tU:function tU(a,b){this.a=a
this.b=b},
tT:function tT(a,b){this.a=a
this.b=b},
tV:function tV(a,b){this.a=a
this.b=b},
tS:function tS(a,b){this.a=a
this.b=b},
tW:function tW(a,b){this.a=a
this.b=b},
tR:function tR(a,b){this.a=a
this.b=b},
tX:function tX(a,b){this.a=a
this.b=b},
tQ:function tQ(a,b){this.a=a
this.b=b},
tY:function tY(a,b){this.a=a
this.b=b},
tP:function tP(a,b){this.a=a
this.b=b},
tZ:function tZ(a,b,c){this.a=a
this.b=b
this.c=c},
tO:function tO(a,b,c){this.a=a
this.b=b
this.c=c},
u_:function u_(a,b,c){this.a=a
this.b=b
this.c=c},
tN:function tN(a,b,c){this.a=a
this.b=b
this.c=c},
u0:function u0(a,b,c){this.a=a
this.b=b
this.c=c},
tM:function tM(a,b,c){this.a=a
this.b=b
this.c=c},
u1:function u1(a,b,c){this.a=a
this.b=b
this.c=c},
tL:function tL(a,b,c){this.a=a
this.b=b
this.c=c},
rm:function rm(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,a0,a1,a2,a3,a4,a5,a6){var _=this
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
_.dy=a3
_.fr=a4
_.fx=a5
_.fy=a6},
t0:function t0(a){this.a=a},
tF:function tF(a){this.a=a},
t1:function t1(a,b){this.a=a
this.b=b},
t2:function t2(a,b){this.a=a
this.b=b},
td:function td(a,b){this.a=a
this.b=b},
to:function to(a,b){this.a=a
this.b=b},
rU:function rU(a,b){this.a=a
this.b=b},
tz:function tz(a,b,c){this.a=a
this.b=b
this.c=c},
rT:function rT(a,b,c){this.a=a
this.b=b
this.c=c},
tA:function tA(a,b,c){this.a=a
this.b=b
this.c=c},
rS:function rS(a,b,c){this.a=a
this.b=b
this.c=c},
tB:function tB(a,b){this.a=a
this.b=b},
rR:function rR(a,b){this.a=a
this.b=b},
tC:function tC(a,b){this.a=a
this.b=b},
rQ:function rQ(a,b){this.a=a
this.b=b},
tD:function tD(a,b){this.a=a
this.b=b},
rP:function rP(a,b){this.a=a
this.b=b},
tE:function tE(a,b,c){this.a=a
this.b=b
this.c=c},
rN:function rN(a,b,c){this.a=a
this.b=b
this.c=c},
t3:function t3(a,b){this.a=a
this.b=b},
rM:function rM(a,b){this.a=a
this.b=b},
t4:function t4(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rL:function rL(a,b,c){this.a=a
this.b=b
this.c=c},
t5:function t5(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rK:function rK(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
t6:function t6(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rJ:function rJ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
t7:function t7(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
rI:function rI(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
t8:function t8(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
rH:function rH(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
t9:function t9(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rG:function rG(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ta:function ta(a,b){this.a=a
this.b=b},
rF:function rF(a,b){this.a=a
this.b=b},
tb:function tb(a,b){this.a=a
this.b=b},
rE:function rE(a,b){this.a=a
this.b=b},
tc:function tc(a,b){this.a=a
this.b=b},
rC:function rC(a,b){this.a=a
this.b=b},
te:function te(a,b,c){this.a=a
this.b=b
this.c=c},
rB:function rB(a,b,c){this.a=a
this.b=b
this.c=c},
rp:function rp(a,b){this.a=a
this.b=b},
tf:function tf(a,b,c){this.a=a
this.b=b
this.c=c},
rA:function rA(a,b,c){this.a=a
this.b=b
this.c=c},
ro:function ro(a,b){this.a=a
this.b=b},
tg:function tg(a,b,c){this.a=a
this.b=b
this.c=c},
rz:function rz(a,b,c){this.a=a
this.b=b
this.c=c},
th:function th(a,b){this.a=a
this.b=b},
ry:function ry(a,b){this.a=a
this.b=b},
ti:function ti(a,b){this.a=a
this.b=b},
rx:function rx(a,b){this.a=a
this.b=b},
tj:function tj(a,b){this.a=a
this.b=b},
rw:function rw(a,b){this.a=a
this.b=b},
tk:function tk(a,b){this.a=a
this.b=b},
rv:function rv(a,b){this.a=a
this.b=b},
tl:function tl(a,b){this.a=a
this.b=b},
ru:function ru(a,b){this.a=a
this.b=b},
tm:function tm(a,b){this.a=a
this.b=b},
rt:function rt(a,b){this.a=a
this.b=b},
tn:function tn(a,b){this.a=a
this.b=b},
t_:function t_(a,b){this.a=a
this.b=b},
tp:function tp(a,b){this.a=a
this.b=b},
rZ:function rZ(a,b){this.a=a
this.b=b},
tq:function tq(a,b){this.a=a
this.b=b},
rY:function rY(a,b){this.a=a
this.b=b},
tr:function tr(a,b,c){this.a=a
this.b=b
this.c=c},
rX:function rX(a,b,c){this.a=a
this.b=b
this.c=c},
ts:function ts(a,b,c){this.a=a
this.b=b
this.c=c},
rW:function rW(a,b,c){this.a=a
this.b=b
this.c=c},
tt:function tt(a,b){this.a=a
this.b=b},
rV:function rV(a,b){this.a=a
this.b=b},
rn:function rn(a){this.a=a},
tu:function tu(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
rO:function rO(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
tv:function tv(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rD:function rD(a,b,c){this.a=a
this.b=b
this.c=c},
tw:function tw(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rs:function rs(a,b,c){this.a=a
this.b=b
this.c=c},
tx:function tx(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
rr:function rr(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
ty:function ty(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rq:function rq(a,b,c){this.a=a
this.b=b
this.c=c},
qr:function qr(a,b){this.a=a
this.b=b},
q5:function q5(a,b){this.a=a
this.b=b},
py:function py(){},
qs:function qs(a){this.a=a},
qt:function qt(a,b){this.a=a
this.b=b},
q3:function q3(a,b){this.a=a
this.b=b},
qE:function qE(a,b){this.a=a
this.b=b},
q2:function q2(a){this.a=a},
qP:function qP(a,b){this.a=a
this.b=b},
q1:function q1(a,b){this.a=a
this.b=b},
px:function px(a,b){this.a=a
this.b=b},
qU:function qU(a){this.a=a},
q0:function q0(a){this.a=a},
pw:function pw(a){this.a=a},
qV:function qV(a){this.a=a},
q_:function q_(a){this.a=a},
pv:function pv(a){this.a=a},
qW:function qW(a,b,c){this.a=a
this.b=b
this.c=c},
pZ:function pZ(a,b,c){this.a=a
this.b=b
this.c=c},
qX:function qX(a){this.a=a},
pY:function pY(a){this.a=a},
pu:function pu(){},
qY:function qY(a){this.a=a},
pX:function pX(a){this.a=a},
pt:function pt(){},
qZ:function qZ(a){this.a=a},
pW:function pW(a){this.a=a},
pG:function pG(){},
qu:function qu(a){this.a=a},
qv:function qv(a,b,c){this.a=a
this.b=b
this.c=c},
pV:function pV(a,b,c){this.a=a
this.b=b
this.c=c},
pF:function pF(a){this.a=a},
qw:function qw(a){this.a=a},
qx:function qx(a){this.a=a},
qy:function qy(a,b){this.a=a
this.b=b},
pT:function pT(a,b){this.a=a
this.b=b},
pE:function pE(){},
qz:function qz(a){this.a=a},
qA:function qA(a,b){this.a=a
this.b=b},
pS:function pS(a,b){this.a=a
this.b=b},
qB:function qB(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pR:function pR(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qC:function qC(a){this.a=a},
qD:function qD(a){this.a=a},
qF:function qF(a){this.a=a},
pQ:function pQ(a,b){this.a=a
this.b=b},
qG:function qG(a,b){this.a=a
this.b=b},
pP:function pP(a,b){this.a=a
this.b=b},
qH:function qH(a){this.a=a},
pO:function pO(a){this.a=a},
qI:function qI(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){var _=this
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
q7:function q7(a){this.a=a},
q8:function q8(a){this.a=a},
pN:function pN(a,b,c){this.a=a
this.b=b
this.c=c},
q9:function q9(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qa:function qa(a){this.a=a},
qb:function qb(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pD:function pD(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
pK:function pK(a,b){this.a=a
this.b=b},
pC:function pC(a,b,c){this.a=a
this.b=b
this.c=c},
pM:function pM(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pA:function pA(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pL:function pL(a,b){this.a=a
this.b=b},
pB:function pB(a,b,c){this.a=a
this.b=b
this.c=c},
qK:function qK(){},
qJ:function qJ(a){this.a=a},
q6:function q6(a,b){this.a=a
this.b=b},
qT:function qT(a){this.a=a},
qL:function qL(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
q4:function q4(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
pz:function pz(a,b){this.a=a
this.b=b},
qM:function qM(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
pU:function pU(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
ps:function ps(a,b){this.a=a
this.b=b},
qR:function qR(a){this.a=a},
qN:function qN(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
r_:function r_(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
pJ:function pJ(a,b,c){this.a=a
this.b=b
this.c=c},
qO:function qO(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
pI:function pI(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
pq:function pq(){},
pr:function pr(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qS:function qS(a,b){this.a=a
this.b=b},
pH:function pH(a,b){this.a=a
this.b=b},
qQ:function qQ(a,b,c){this.a=a
this.b=b
this.c=c},
vh:function vh(a,b,c){this.a=a
this.b=b
this.c=c},
vd:function vd(a){this.a=a},
ve:function ve(a,b){this.a=a
this.b=b},
vf:function vf(){},
vU:function vU(){},
vR:function vR(a,b){this.a=a
this.b=b},
vQ:function vQ(a,b){this.a=a
this.b=b},
vS:function vS(a){this.a=a},
vP:function vP(a){this.a=a},
vN:function vN(){},
vT:function vT(a){this.a=a},
vO:function vO(a){this.a=a},
vM:function vM(){},
p_:function p_(){},
p0:function p0(a,b){this.a=a
this.b=b},
oZ:function oZ(a,b){this.a=a
this.b=b},
p1:function p1(a,b){this.a=a
this.b=b},
oY:function oY(a,b){this.a=a
this.b=b},
p2:function p2(a,b){this.a=a
this.b=b},
oX:function oX(a,b){this.a=a
this.b=b},
p3:function p3(a){this.a=a},
p4:function p4(a){this.a=a},
uX:function uX(a,b){this.a=a
this.b=b},
uT:function uT(a,b,c){this.a=a
this.b=b
this.c=c},
uV:function uV(a,b,c){this.a=a
this.b=b
this.c=c},
uU:function uU(a,b){this.a=a
this.b=b},
uW:function uW(a){this.a=a},
uY:function uY(a){this.a=a},
uS:function uS(a){this.a=a},
uZ:function uZ(a,b,c){this.a=a
this.b=b
this.c=c},
uR:function uR(a,b,c){this.a=a
this.b=b
this.c=c},
vg:function vg(a){this.a=a},
wG:function wG(a){this.a=a},
wC:function wC(a){this.a=a},
wE:function wE(a){this.a=a},
wH:function wH(){},
wK:function wK(a){this.a=a},
wL:function wL(a){this.a=a},
wJ:function wJ(a){this.a=a},
wM:function wM(a){this.a=a},
wI:function wI(a){this.a=a},
wF:function wF(a){this.a=a},
wu:function wu(){},
wv:function wv(){},
ww:function ww(){},
wx:function wx(){},
wy:function wy(a){this.a=a},
wz:function wz(a,b){this.a=a
this.b=b},
wA:function wA(a){this.a=a},
wB:function wB(a){this.a=a},
wD:function wD(a){this.a=a},
yj:function yj(a){this.a=a},
yg:function yg(){},
wY:function wY(a){this.a=a},
wR:function wR(a){this.a=a},
wS:function wS(a){this.a=a},
wT:function wT(a){this.a=a},
wU:function wU(a){this.a=a},
wQ:function wQ(a){this.a=a},
wV:function wV(a){this.a=a},
wW:function wW(a){this.a=a},
wP:function wP(a){this.a=a},
wO:function wO(){},
yh:function yh(a){this.a=a},
x7:function x7(a){this.a=a},
xs:function xs(a){this.a=a},
x8:function x8(a){this.a=a},
x9:function x9(a){this.a=a},
xa:function xa(a){this.a=a},
xk:function xk(a){this.a=a},
x6:function x6(a){this.a=a},
xl:function xl(a,b){this.a=a
this.b=b},
x5:function x5(a,b){this.a=a
this.b=b},
xm:function xm(a){this.a=a},
xn:function xn(a){this.a=a},
xo:function xo(a){this.a=a},
x4:function x4(a){this.a=a},
xp:function xp(a){this.a=a},
xq:function xq(a){this.a=a},
x3:function x3(a,b){this.a=a
this.b=b},
xr:function xr(a){this.a=a},
x2:function x2(a){this.a=a},
xb:function xb(a){this.a=a},
x1:function x1(a){this.a=a},
xc:function xc(a){this.a=a},
x0:function x0(a){this.a=a},
xd:function xd(a){this.a=a},
x_:function x_(a,b){this.a=a
this.b=b},
xe:function xe(a){this.a=a},
xf:function xf(a){this.a=a},
xg:function xg(a){this.a=a},
xh:function xh(a){this.a=a},
xi:function xi(a){this.a=a},
xj:function xj(a){this.a=a},
wX:function wX(){},
yi:function yi(a){this.a=a},
y3:function y3(a){this.a=a},
y5:function y5(a){this.a=a},
y6:function y6(a,b){this.a=a
this.b=b},
y7:function y7(){},
yf:function yf(a){this.a=a},
y8:function y8(a){this.a=a},
y4:function y4(a){this.a=a},
y9:function y9(a,b){this.a=a
this.b=b},
ya:function ya(a,b){this.a=a
this.b=b},
yb:function yb(a,b,c){this.a=a
this.b=b
this.c=c},
yc:function yc(a,b){this.a=a
this.b=b},
yd:function yd(a,b){this.a=a
this.b=b},
ye:function ye(a){this.a=a},
wZ:function wZ(a,b){this.a=a
this.b=b},
xZ:function xZ(){},
y_:function y_(){},
y0:function y0(a,b){this.a=a
this.b=b},
y2:function y2(a,b){this.a=a
this.b=b},
xY:function xY(a,b,c){this.a=a
this.b=b
this.c=c},
xV:function xV(a,b){this.a=a
this.b=b},
xT:function xT(a,b){this.a=a
this.b=b},
xW:function xW(a,b){this.a=a
this.b=b},
xS:function xS(a,b){this.a=a
this.b=b},
xX:function xX(a,b){this.a=a
this.b=b},
xR:function xR(a,b){this.a=a
this.b=b},
xQ:function xQ(a){this.a=a},
y1:function y1(a){this.a=a},
xU:function xU(a){this.a=a},
wN:function wN(){},
xu:function xu(a,b){this.a=a
this.b=b},
xt:function xt(a,b){this.a=a
this.b=b},
xP:function xP(a){this.a=a},
xG:function xG(a){this.a=a},
xF:function xF(a){this.a=a},
xO:function xO(){},
xI:function xI(a,b){this.a=a
this.b=b},
xD:function xD(a,b){this.a=a
this.b=b},
xH:function xH(a){this.a=a},
xE:function xE(a,b,c){this.a=a
this.b=b
this.c=c},
xJ:function xJ(a){this.a=a},
xC:function xC(a){this.a=a},
xK:function xK(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
xA:function xA(a,b,c){this.a=a
this.b=b
this.c=c},
xw:function xw(a,b,c){this.a=a
this.b=b
this.c=c},
xB:function xB(a,b,c){this.a=a
this.b=b
this.c=c},
xv:function xv(a,b,c){this.a=a
this.b=b
this.c=c},
xL:function xL(a){this.a=a},
xz:function xz(a){this.a=a},
xM:function xM(a,b){this.a=a
this.b=b},
xy:function xy(a,b){this.a=a
this.b=b},
xN:function xN(a){this.a=a},
xx:function xx(a){this.a=a},
zq:function zq(a){this.a=a},
zi:function zi(a){this.a=a},
zb:function zb(a,b,c){this.a=a
this.b=b
this.c=c},
zc:function zc(a,b,c){this.a=a
this.b=b
this.c=c},
zd:function zd(a){this.a=a},
za:function za(a){this.a=a},
ze:function ze(a,b,c){this.a=a
this.b=b
this.c=c},
z9:function z9(a,b,c){this.a=a
this.b=b
this.c=c},
zf:function zf(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
z8:function z8(a,b,c){this.a=a
this.b=b
this.c=c},
zg:function zg(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
z7:function z7(a,b,c){this.a=a
this.b=b
this.c=c},
zh:function zh(a,b,c){this.a=a
this.b=b
this.c=c},
z6:function z6(a,b){this.a=a
this.b=b},
zm:function zm(a,b){this.a=a
this.b=b},
zl:function zl(a,b){this.a=a
this.b=b},
zp:function zp(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zn:function zn(a,b){this.a=a
this.b=b},
zk:function zk(a,b){this.a=a
this.b=b},
zo:function zo(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zj:function zj(a,b,c){this.a=a
this.b=b
this.c=c},
CC:function CC(a){this.a=a},
zQ:function zQ(a){this.a=a},
zP:function zP(a){this.a=a},
zL:function zL(a,b){this.a=a
this.b=b},
zM:function zM(a){this.a=a},
zN:function zN(a,b,c){this.a=a
this.b=b
this.c=c},
zO:function zO(){},
zH:function zH(a){this.a=a},
zI:function zI(a,b){this.a=a
this.b=b},
zF:function zF(a,b){this.a=a
this.b=b},
zG:function zG(a){this.a=a},
zJ:function zJ(){},
zK:function zK(){},
A_:function A_(){},
A3:function A3(){},
A2:function A2(){},
A0:function A0(a){this.a=a},
zZ:function zZ(a){this.a=a},
A1:function A1(a,b){this.a=a
this.b=b},
zY:function zY(a,b){this.a=a
this.b=b},
A5:function A5(){},
A6:function A6(){},
A7:function A7(){},
A8:function A8(){},
A9:function A9(){},
Aa:function Aa(){},
zW:function zW(a,b){this.a=a
this.b=b},
zV:function zV(a,b){this.a=a
this.b=b},
zX:function zX(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
zT:function zT(a){this.a=a},
zU:function zU(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zS:function zS(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
A4:function A4(a,b){this.a=a
this.b=b},
zR:function zR(a){this.a=a},
Ah:function Ah(a){this.a=a},
Ag:function Ag(a){this.a=a},
Ap:function Ap(a){this.a=a},
Aq:function Aq(a,b){this.a=a
this.b=b},
Ai:function Ai(a){this.a=a},
Aj:function Aj(a){this.a=a},
Ak:function Ak(a,b){this.a=a
this.b=b},
Af:function Af(a,b){this.a=a
this.b=b},
Al:function Al(a,b){this.a=a
this.b=b},
Am:function Am(a){this.a=a},
Ae:function Ae(a){this.a=a},
An:function An(a){this.a=a},
Ao:function Ao(a,b){this.a=a
this.b=b},
Ay:function Ay(a){this.a=a},
Au:function Au(a){this.a=a},
Av:function Av(a,b){this.a=a
this.b=b},
At:function At(a,b){this.a=a
this.b=b},
Aw:function Aw(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
As:function As(a,b,c){this.a=a
this.b=b
this.c=c},
Ax:function Ax(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
Ar:function Ar(a,b,c){this.a=a
this.b=b
this.c=c},
AL:function AL(a,b,c){this.a=a
this.b=b
this.c=c},
AM:function AM(a){this.a=a},
B_:function B_(){},
AN:function AN(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
AC:function AC(a,b,c){this.a=a
this.b=b
this.c=c},
AO:function AO(a,b,c){this.a=a
this.b=b
this.c=c},
AK:function AK(a,b){this.a=a
this.b=b},
AP:function AP(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
AJ:function AJ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
AS:function AS(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
AI:function AI(a,b,c){this.a=a
this.b=b
this.c=c},
AT:function AT(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
AH:function AH(a,b,c){this.a=a
this.b=b
this.c=c},
AU:function AU(a,b,c){this.a=a
this.b=b
this.c=c},
AG:function AG(a,b){this.a=a
this.b=b},
AV:function AV(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
AF:function AF(a,b,c){this.a=a
this.b=b
this.c=c},
AW:function AW(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
AE:function AE(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
AX:function AX(a){this.a=a},
AY:function AY(a,b,c){this.a=a
this.b=b
this.c=c},
AD:function AD(a,b){this.a=a
this.b=b},
AZ:function AZ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
AB:function AB(a,b,c){this.a=a
this.b=b
this.c=c},
AQ:function AQ(a,b,c){this.a=a
this.b=b
this.c=c},
AA:function AA(a,b){this.a=a
this.b=b},
AR:function AR(a,b){this.a=a
this.b=b},
Az:function Az(a){this.a=a},
DI:function DI(a){this.a=a},
DJ:function DJ(a){this.a=a},
DY:function DY(){},
BW:function BW(){},
CF:function CF(a){this.a=a},
CH:function CH(a){this.a=a},
CG:function CG(a){this.a=a},
Bj:function Bj(){},
Bf:function Bf(a,b){this.a=a
this.b=b},
Bd:function Bd(a,b,c){this.a=a
this.b=b
this.c=c},
B9:function B9(a,b){this.a=a
this.b=b},
Bg:function Bg(a,b,c){this.a=a
this.b=b
this.c=c},
Bc:function Bc(a,b,c){this.a=a
this.b=b
this.c=c},
B8:function B8(a){this.a=a},
Bh:function Bh(a,b){this.a=a
this.b=b},
Bb:function Bb(a,b){this.a=a
this.b=b},
Be:function Be(){},
B7:function B7(a,b){this.a=a
this.b=b},
Bi:function Bi(a,b,c){this.a=a
this.b=b
this.c=c},
Ba:function Ba(a,b,c){this.a=a
this.b=b
this.c=c},
B6:function B6(a){this.a=a},
B3:function B3(a){this.a=a},
B4:function B4(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
B2:function B2(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
B1:function B1(a,b){this.a=a
this.b=b},
Ed(a){return new A.dC(a)},
dC:function dC(a){this.a=a},
ed:function ed(){},
iq:function iq(a,b,c){this.a=a
this.b=b
this.c=c},
mO:function mO(a){this.a=a},
CZ(a){var s=Math.abs(a)
if(s>=1e9)return A.aP(A.EO(a/1e9))+" Mrd."
if(s>=1e6)return A.aP(A.EO(a/1e6))+" Mio."
return A.aP(A.EO(a))},
EO(a){return a===B.f.b2(a)?B.f.ar(a):B.f.ar(a*100)/100},
Hw(a,b){var s,r,q,p,o,n,m
if(b<=a)b=a+1
s=(b-a)/5
r=Math.pow(10,B.f.bR(Math.log(s)/2.302585092994046))
q=t.gk
p=new A.U(A.c([1,2,5,10],q),t.f3.a(new A.E_(r)),t.e0).kh(0,new A.E0(s))
o=B.f.bR(a/p)*p
n=A.c([],q)
for(q=b+p*1e-9,m=o;m<=q;m+=p)B.b.t(n,B.f.ar(m/p)*p)
if(B.b.ga4(n)<b)B.b.t(n,B.b.ga4(n)+p)
return n},
Nb(a){var s,r,q,p,o,n,m,l,k,j,i,h,g=A.D(a),f=g.i("y<1>"),e=A.R(new A.y(a,g.i("A(1)").a(new A.DX()),f),f.i("q.E"))
if(e.length===0)return B.bL
s=B.b.bX(e,B.aj)
r=B.b.bX(e,B.ak)
if(s===r){g=A.CZ(s)
f=e.length
return A.c([new A.as(g,f,A.aP(f))],t.mD)}q=A.Hw(s,r)
if(1>=q.length)return A.i(q,1)
p=(q[1]-q[0])/2
o=B.f.bR(s/p)*p
n=Math.min(B.f.bR((r-o)/p)+1,50)
m=A.bf(n,0,!1,t.S)
for(g=e.length,f=n-1,l=0;l<e.length;e.length===g||(0,A.o)(e),++l){k=Math.min(B.f.bR((e[l]-o)/p),f)
B.b.j(m,k,B.b.h(m,k)+1)}g=A.c([],t.mD)
for(j=0;j<n;j=i){f=A.CZ(o+j*p)
i=j+1
k=A.CZ(o+i*p)
h=m[j]
g.push(new A.as(f+" \u2013 "+k,h,A.aP(h)))}return g},
Mq(a){var s,r,q,p,o,n,m
switch(a.a.a){case 0:s="Balkendiagramm"
break
case 1:s="Liniendiagramm"
break
case 2:s="Verteilung"
break
default:s=null}r=a.c
q=A.c([],t.s)
for(p=A.af(r,0,A.aD(12,"count",t.S),A.D(r).c),o=p.$ti,p=new A.S(p,p.gm(0),o.i("S<P.E>")),o=o.i("P.E");p.l();){n=p.d
if(n==null)n=o.a(n)
q.push(n.a+": "+n.c)}m=B.b.B(q,"; ")
q=r.length
if(q===0)q=" ohne Werte"
else{q=q>12?" und "+(q-12)+" weitere":""
q=": "+m+q}return s+" \xbb"+a.b+"\xab"+q+"."},
Mp(a5,a6,a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2="soft",a3={},a4=A.c([],t.J)
a4.push(new A.ds(8,16,a5.b,"start","text",13,!0))
s=a5.c
if(s.length===0){a4=A.R(a4,t.K)
a4.push(new A.ds(a6/2,a7/2,"Keine Werte","middle",a2,11,!1))
return a4}r=A.c([],t.gk)
for(q=s.length,p=0;p<s.length;s.length===q||(0,A.o)(s),++p){o=s[p].b
r.push(isFinite(o)?o:0)}n=A.Hw(Math.min(0,B.b.bX(r,B.aj)),Math.max(0,B.b.bX(r,B.ak)))
a3.a=a3.b=null
q=[56,a6-12,30,a7-34]
m=q[0]
l=q[1]
a3.b=q[2]
a3.a=q[3]
k=new A.D1(a3,n)
for(q=n.length,o=m-6,j=t.fU,p=0;p<n.length;n.length===q||(0,A.o)(n),++p){i=n[p]
h=A.c([new A.C(m,k.$1(i)),new A.C(l,k.$1(i))],j)
B.b.t(a4,new A.fg(h,i===0?a2:"line",1,!1))
h=k.$1(i)
if(typeof h!=="number")return h.cP()
B.b.t(a4,new A.ds(o,h+4,A.CZ(i),"end",a2,11,!1))}g=s.length
q=l-m
f=q/g
e=Math.max(1,B.f.hn(g*70/q))
d=new A.D0()
for(c=0;c<g;++c)if(B.e.an(c,e)===0){q=a3.a
if(!(c<s.length))return A.i(s,c)
B.b.t(a4,new A.ds(m+f*(c+0.5),q+16,d.$1(s[c].a),"middle",a2,11,!1))}b=k.$1(Math.max(0,B.b.gC(n)))
A:{a=a5.a
if(B.a8===a||B.Y===a){a0=a===B.Y?1:Math.min(f*0.25,12)
for(q=a0/2,o=f-a0,c=0;c<g;++c){if(!(c<r.length))return A.i(r,c)
a1=Math.min(A.Mr(k.$1(r[c])),b)
if(!(c<r.length))return A.i(r,c)
j=k.$1(r[c])
if(typeof j!=="number")return j.c5()
B.b.t(a4,new A.i6(m+f*c+q,a1,Math.max(o,1),Math.abs(j-b)))}break A}if(B.ao===a){q=A.c([],j)
for(c=0;c<g;++c){if(!(c<r.length))return A.i(r,c)
q.push(new A.C(m+f*(c+0.5),k.$1(r[c])))}B.b.t(a4,new A.fg(q,"t0",2,g<=60))}}return a4},
Lo(a){var s=A.a3(a,"&","&amp;")
s=A.a3(s,"<","&lt;")
s=A.a3(s,">","&gt;")
return A.a3(s,'"',"&quot;")},
H8(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g=new A.D2()
switch(b){case"dark":s=g.$1(new A.D4())
break
case"light":s=g.$1(new A.D5())
break
case"vars":s=g.$1(new A.D6())
break
default:s=A.a(g.$1(new A.D7()))+"@media(prefers-color-scheme:dark){"+A.a(g.$1(new A.D8()))+"}"
break}r=new A.ar("")
q='<svg xmlns="http://www.w3.org/2000/svg" width="'+B.e.ak(640,1)+'" height="'+B.e.ak(280,1)+'" viewBox="0 0 '+B.e.ak(640,1)+" "+B.e.ak(280,1)+'" class="xc" role="img">'
r.a=q
s=q+("<title>"+A.Lo(A.Mq(a))+"</title><style>"+s+' .xc text{font-family:system-ui,-apple-system,"Segoe UI",sans-serif}</style>')
r.a=s
r.a=s+'<rect class="xc-f-bg" width="100%" height="100%"/>'
for(s=A.Mp(a,640,280),q=s.length,p=0;p<s.length;s.length===q||(0,A.o)(s),++p){o=s[p]
if(o instanceof A.i6){n='<rect class="xc-f-t0" x="'+B.f.ak(o.a,1)+'" y="'+B.f.ak(o.b,1)+'" width="'+B.f.ak(o.c,1)+'" height="'+B.f.ak(o.d,1)+'"/>'
r.a+=n
continue}if(o instanceof A.fg){n=o.b
m=o.a
l=A.D(m)
l='<polyline class="xc-s-'+n+'" fill="none" stroke-width="'+B.e.ak(o.c,1)+'" points="'+new A.U(m,l.i("b(1)").a(new A.D9()),l.i("U<1,b>")).B(0," ")+'"/>'
l=r.a+=l
if(o.d)for(k=m.length,n='<circle class="xc-f-'+n+'" cx="',j=0;j<m.length;m.length===k||(0,A.o)(m),++j){i=m[j]
l+=n+B.f.ak(i.a,1)+'" cy="'+B.f.ak(i.b,1)+'" r="3"/>'
r.a=l}continue}if(o instanceof A.ds){n=B.f.ak(o.a,1)
m=B.f.ak(o.b,1)
l=B.e.ak(o.f,1)
k=o.r?' font-weight="600"':""
h=A.a3(o.c,"&","&amp;")
h=A.a3(h,"<","&lt;")
h=A.a3(h,">","&gt;")
n='<text class="xc-f-'+o.e+'" x="'+n+'" y="'+m+'" text-anchor="'+o.d+'" font-size="'+l+'"'+k+">"+A.a3(h,'"',"&quot;")+"</text>"
r.a+=n}}s=r.a+="</svg>"
return s.charCodeAt(0)==0?s:s},
i6:function i6(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
fg:function fg(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ds:function ds(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
E_:function E_(a){this.a=a},
E0:function E0(a){this.a=a},
DX:function DX(){},
D1:function D1(a,b){this.a=a
this.b=b},
D0:function D0(){},
D2:function D2(){},
D3:function D3(a){this.a=a},
D4:function D4(){},
D5:function D5(){},
D6:function D6(){},
D7:function D7(){},
D8:function D8(){},
D9:function D9(){},
i7:function i7(a,b,c){var _=this
_.a=a
_.b=b
_.e=_.d=_.c=null
_.f=0
_.r=c},
bu:function bu(a,b){this.a=a
this.b=b},
mr:function mr(a,b,c,d){var _=this
_.a=a
_.b=b
_.d=_.c=0
_.e=c
_.f=0
_.r=30
_.w=d
_.x=null},
Hc(a){var s,r=new A.Dd()
switch(a){case"dark":s=r.$1(B.a1)
break
case"light":s=r.$1(B.a2)
break
default:s=A.a(r.$1(B.a2))+"@media(prefers-color-scheme:dark){"+A.a(r.$1(B.a1))+"}"
break}return s},
Dd:function Dd(){},
De:function De(){},
Eb(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){return new A.dv(c,o,h,k,p,j,a,g,l,m,d,e,n,f,b,i)},
Fv(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){return new A.bT(a,f,l,h,i,d,o,n,e,b,m,g,k,c,p,j)},
j_:function j_(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
dI:function dI(a,b){this.a=a
this.b=b},
ah:function ah(){},
cb:function cb(a,b){this.a=a
this.b=b},
M:function M(a,b,c){this.a=a
this.b=b
this.c=c},
aK:function aK(a,b){this.a=a
this.b=b},
k:function k(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ep:function ep(a,b,c){this.a=a
this.b=b
this.c=c},
fq:function fq(){},
bR:function bR(a,b){this.a=a
this.b=b},
eg:function eg(a,b,c){this.a=a
this.b=b
this.c=c},
fk:function fk(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ig:function ig(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
fl:function fl(a,b,c){this.a=a
this.b=b
this.c=c},
f:function f(a,b,c,d,e,f,g,h,i,j,k,l,m){var _=this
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
dN:function dN(a,b,c){this.a=a
this.b=b
this.c=c},
nn:function nn(a){this.a=a},
aS:function aS(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
ai:function ai(a,b){this.a=a
this.b=b},
au:function au(a,b,c,d,e,f,g,h,i,j,k,l,m){var _=this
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
cG:function cG(a,b){this.a=a
this.b=b},
bI:function bI(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
bg:function bg(a,b,c){this.a=a
this.b=b
this.c=c},
aZ:function aZ(a,b){this.a=a
this.b=b},
cx:function cx(a,b){this.a=a
this.b=b},
dv:function dv(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){var _=this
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
bT:function bT(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){var _=this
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
d6:function d6(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
m8:function m8(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
bb:function bb(a,b,c,d,e,f,g,h,i){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i},
fQ:function fQ(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.r=f
_.w=g
_.x=h},
dO:function dO(a,b,c,d,e,f,g,h,i,j,k,l,m,n){var _=this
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
CU(a,b){var s,r,q,p,o,n,m=b.toLowerCase(),l=A.c([],t.I)
for(s=J.X(a),r=m.length;s.l();){q=s.gq()
p=q.a
o=q.b
n=q.c
if(B.a.E(p.toLowerCase(),m)&&p.length>r)l.push(new A.C(o,n))}return A.af(l,0,A.aD(8,"count",t.S),t.O).aX(0)},
DM(a,a0,a1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null
if(a0<0||a0>a.length)return b
s=B.a.A(a,0,a0)
r=B.a.bq(s)
q=A.p("^=?\\s*\\(?pl\\.",!0,!1,!1)
p=q.b.test(r)
if(!p&&!B.a.E(r,"="))return b
o=new A.DS()
if(p){n=A.p("[\"']([^\"']*)$",!0,!1,!1).W(s)
if(n!=null&&(A.p("[\"']",!0,!1,!1).aW(0,s).gm(0)&1)===1){q=n.b
m=q.index
if(!(m>=0&&m<s.length))return A.i(s,m)
l=a1.a
k=A.D(l)
j=k.i("+(b,b,b)(1)").a(new A.DN(s[m]))
if(1>=q.length)return A.i(q,1)
q=q[1]
q.toString
return o.$2(m+1,A.CU(new A.U(l,j,k.i("U<1,+(b,b,b)>")),q))}i=A.p("(pl\\.[a-z_]*|(\\.(str|dt|list|arr|struct|cat|name|bin))?\\.[a-z_0-9]*)$",!0,!1,!1).W(s)
if(i==null)return b
q=i.b
if(0>=q.length)return A.i(q,0)
m=q[0]
m.toString
l=a1.d
k=l.$ti
return o.$2(q.index,A.CU(new A.bX(new A.y(l,k.i("A(J.E)").a(new A.DO(m)),k.i("y<J.E>")),k.i("+(b,b,b)(J.E)").a(new A.DP()),k.i("bX<J.E,+(b,b,b)>")),m))}h=A.p("([A-Za-z_][A-Za-z0-9_]*)?\\[@?\\[?([^\\[\\]]*)$",!0,!1,!1).W(s)
if(h!=null){q=h.b
if(1>=q.length)return A.i(q,1)
if(q[1]==null)g=b
else{m=a1.b.gaa()
l=A.z(m)
g=A.T(new A.y(m,l.i("A(q.E)").a(new A.DQ(h)),l.i("y<q.E>")),t.N)}if(1>=q.length)return A.i(q,1)
if(q[1]==null)f=a1.a
else{m=a1.b.h(0,g)
f=m==null?B.L:m}if(2>=q.length)return A.i(q,2)
q=q[2]
m=q.length
l=A.D(f)
k=l.i("+(b,b,b)(1)").a(new A.DR(g))
q=q
q.toString
return o.$2(a0-m,A.CU(new A.U(f,k,l.i("U<1,+(b,b,b)>")),q))}i=A.p("[A-Za-z\xc4\xd6\xdc\xe4\xf6\xfc\xdf_][A-Za-z0-9_.\xc4\xd6\xdc\xe4\xf6\xfc\xdf]*$",!0,!1,!1).W(s)
if(i==null)return b
if((B.a.aW('"',s).gm(0)&1)===1)return b
q=i.b
m=A.c([],t.cY)
for(l=a1.a,k=l.length,e=0;e<l.length;l.length===k||(0,A.o)(l),++e){d=l[e]
j=A.p("^[A-Za-z_][A-Za-z0-9_]*$",!0,!1,!1)
m.push(new A.as(d,j.b.test(d)?d:"[@["+d+"]]","Spalte"))}for(l=a1.b.gaa(),l=l.gD(l);l.l();){k=l.gq()
m.push(new A.as(k,k+"[","Tabelle"))}for(l=a1.c,k=l.length,e=0;e<l.length;l.length===k||(0,A.o)(l),++e){c=l[e]
m.push(new A.as(c,c+"(","Funktion"))}if(0>=q.length)return A.i(q,0)
l=q[0]
l.toString
return o.$2(q.index,A.CU(m,l))},
N7(a,b,c,d){var s,r,q,p,o,n=B.a.v(a).toLowerCase()
if(B.a.E(n,"=")||B.a.E(n,"pl.")){s=d.$2(a,b)
return s}s=A.c([],t.I)
for(r=c.length,q=0;q<c.length;c.length===r||(0,A.o)(c),++q){p=c[q]
if(B.a.E(p.toLowerCase(),n)&&p.toLowerCase()!==n)s.push(new A.C(p,"Wert"))}o=A.af(s,0,A.aD(8,"count",t.S),t.O).aX(0)
return o.length===0?null:new A.cG(0,o)},
iA:function iA(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
DS:function DS(){},
DN:function DN(a){this.a=a},
DO:function DO(a){this.a=a},
DP:function DP(){},
DQ:function DQ(a){this.a=a},
DR:function DR(a){this.a=a},
G(a){var s,r,q,p,o=A.c([],t.t)
t.g.a(a)
s=J.X(a==null?B.l:a)
r=t.f
q=t.N
p=t.z
while(s.l())o.push(r.a(s.gq()).J(0,q,p))
return o},
c7(a){var s,r,q,p,o,n,m,l=B.a.v(A.a(a==null?"":a)),k=B.a.aq(l,"(")
if(k<0||!B.a.aB(l,")"))return new A.C(l,B.L)
s=B.a.A(l,k+1,l.length-1)
r=A.c([],t.s)
for(q=s.length,p=0,o=0,n=0;n<q;++n){m=s[n]
if(m==="(")++p
if(m===")")--p
if(m===","&&p===0){B.b.t(r,B.a.v(B.a.A(s,o,n)))
o=n+1}}q=B.a.v(B.a.M(s,o))
if(q.length!==0)B.b.t(r,q)
return new A.C(B.a.A(l,0,k),r)},
hP(a){var s,r,q=A.c7(a)
A:{if("Enum"===q.a){s=q.b
r=s
break A}r=null
break A}return r},
e7(a){var s,r,q,p,o,n,m,l,k=A.c7(a)
A:{if("Struct"===k.a){s=k.b
r=A.c([],t.I)
for(q=s.length,p=t.s,o=0;o<s.length;s.length===q||(0,A.o)(s),++o){n=A.c(s[o].split(":"),p)
if(n.length>=1){m=n[0]
l=B.b.c6(n,1)
r.push(new A.C(B.a.v(m),B.a.v(B.b.B(l,":"))))}}break A}r=null
break A}return r},
bP(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=null,d=A.c7(a)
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
if(0>=r.length)return A.i(r,0)
m=r[0]
l=m
r="Liste von "+A.bP(l)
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
p=!0}if(0>=r.length)return A.i(r,0)
m=r[0]
l=m
r=p?o:d.b
if(1>=r.length)return A.i(r,1)
h=r[1]
g=h
r=g+" \xd7 "+A.bP(l)
break A}if("Decimal"===s)if(k)r=j
else{if(i)r=n
else{if(p)r=o
else{o=d.b
r=o
p=!0}n=r.length
r=n}j=r===2
r=j}else r=!1
if(r){r=p?o:d.b
if(1>=r.length)return A.i(r,1)
h=r[1]
f=h
r="Dezimalzahl, "+f+" Stellen"
break A}if("Datetime"===s){r="Datum und Zeit"
break A}if("Duration"===s){r="Dauer"
break A}r=A.p("^U?Int(8|16|32|64|128)$",!0,!1,!1)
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
break A}r=A.a(a)
break A}return r},
eb(a0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null,a=A.c7(a0)
A:{s=a.a
if("Enum"===s){r="Auswahl aus: "+B.b.B(a.b,", ")
break A}if("Struct"===s){r=A.c([],t.s)
for(q=A.e7(a0),p=q.length,o=0;o<q.length;q.length===p||(0,A.o)(q),++o){n=q[o]
r.push(n.a+" ("+A.bP(n.b)+")")}r="Felder: "+B.b.B(r,", ")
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
if(r){if(0>=j.length)return A.i(j,0)
h=j[0]
f=h
r=A.e7(f)!=null
g=!0}else r=q
e=!0
d=!0}else{r=q
e=!1
d=!1}if(r){r=A.c([],t.s)
for(q=A.e7(f),p=q.length,o=0;o<q.length;q.length===p||(0,A.o)(q),++o){n=q[o]
r.push(n.a+" ("+A.bP(n.b)+")")}r="Je Zeile eine Tabelle mit den Spalten "+B.b.B(r,", ")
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
e=c}if(0>=q.length)return A.i(q,0)
h=q[0]
f=h
g=!0}q=A.eb(f).length!==0}else q=p}else q=p
if(q){r="Liste, jedes Element \u2013 "+A.eb(f)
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
if(0>=r.length)return A.i(r,0)
h=r[0]
f=h}r="Liste von "+A.bP(f)
break A}r=""
break A}return r},
aB(a){if(a==null)return""
if(A.eW(a))return a?"WAHR":"FALSCH"
if(typeof a!="number")return A.a(a)
if(!isFinite(a))return A.a(a)
if(A.cX(a))return A.aP(a)
if(a===B.f.b2(a))return A.aP(Math.abs(a)<1e15?B.f.ar(a):a)
return A.aP(A.He(Math.abs(a)<0.000001?B.f.l3(a,6):B.f.ak(a,6)))},
aP(a){var s,r,q,p,o,n,m,l,k=B.f.n(Math.abs(a))
if(B.a.p(k,"e")||B.a.p(k,"E")){s=a<0?"-":""
return s+B.a.X(k,".",",")}r=A.c(k.split("."),t.s)
s=r.length>=1
if(s){q=r[0]
p=B.b.c6(r,1)}else{q=null
p=null}if(!s)throw A.l(A.bp("Pattern matching error"))
o=new A.ar("")
for(s=q.length,n=0,m="";n<s;++n){if(n>0&&B.e.an(s-n,3)===0)m=o.a=m+"."
m+=q[n]
o.a=m}l=p.length===0||B.b.gC(p)==="0"?"":","+B.b.gC(p)
s=a<0?"-":""
return s+o.n(0)+l},
c6(a){var s=B.a.v(a),r=A.p("^[-+]?[1-9]\\d{0,2}(\\.\\d{3})+(,\\d+)?$",!0,!1,!1)
if(r.b.test(s))return A.fJ(B.a.X(A.a3(s,".",""),",","."))
r=A.p("^[-+]?\\d*,\\d+$",!0,!1,!1)
if(r.b.test(s))return A.fJ(B.a.X(s,",","."))
r=A.p("^[-+]?(\\d+\\.?\\d*|\\.\\d+)([eE][-+]?\\d+)?$",!0,!1,!1)
if(r.b.test(s))return A.fJ(s)
return null},
EU(a){var s,r,q,p,o,n=A.p("^(\\d{4})-(\\d{2})-(\\d{2})(.*)$",!0,!1,!1).W(a)
if(n==null)s=a
else{s=n.b
r=s.length
if(3>=r)return A.i(s,3)
q=s[3]
p=s[2]
o=s[1]
if(4>=r)return A.i(s,4)
s=s[4]
s.toString
s=A.a(q)+"."+A.a(p)+"."+A.a(o)+B.a.X(s,"T"," ")}return s},
f1(a){var s,r,q,p,o,n=A.p("^(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})(\\s+.*)?$",!0,!1,!1).W(B.a.v(a))
if(n==null)return null
s=n.b
r=s.length
if(3>=r)return A.i(s,3)
q=s[3]
p=s[2]
p.toString
p=B.a.bo(p,2,"0")
o=s[1]
o.toString
o=B.a.bo(o,2,"0")
if(4>=r)return A.i(s,4)
s=s[4]
if(s==null)s=""
return A.a(q)+"-"+p+"-"+o+s},
hS(a9,b0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7=null,a8=typeof a9=="string"
if(a8)l=A.c7(b0).a==="Date"||A.c7(b0).a==="Datetime"
else l=!1
if(l)return A.EU(a9)
l=!1
if(a8)if(A.c7(b0).a==="Decimal"){l=A.p("^-?\\d+(\\.\\d+)?$",!0,!1,!1)
l=l.b.test(a9)}if(l){k=A.c(a9.split("."),t.s)
s=k.length>=1
if(s){j=k[0]
i=B.b.c6(k,1)}else{i=a7
j=i}if(!s)throw A.l(A.bp("Pattern matching error"))
h=A.e8(j,a7,a7)
s=h===0&&J.I9(j,"-")?"-":""
o=A.aP(h)
a8=i.length===0?"":","+B.b.gC(i)
return s+o+a8}if(!a8||!B.b.p(B.bu,A.c7(b0).a))return A.aB(a9)
g=A.Hu(a9,b0)
if(t.fe.b(g)){f=t.a.a(g.a)
e=t.bO.a(g.b)
s=e.length
if(s===0)s="keine Zeilen"
else{o=s===1?"Zeile":"Zeilen"
a8=t.s
l=A.c([],a8)
for(d=e.length,c=t.N,b=0;b<e.length;e.length===d||(0,A.o)(e),++b){a=e[b]
a0=A.c([],a8)
for(a1=A.aR(a,0,c),a2=J.X(a1.a),a3=a1.b,a1=new A.a6(a2,a3,A.z(a1).i("a6<1>"));a1.l();){a4=a1.c
a4=a4>=0?new A.C(a3+a4,a2.gq()):A.Z(A.ag())
a5=a4.a
if(!(a5>=0&&a5<f.length))return A.i(f,a5)
a0.push(f[a5]+" "+a4.b)}l.push(B.b.B(a0,", "))}s=""+s+" "+o+": "+B.b.B(l,"; ")}return s}try{s=null
r=B.n.bj(a9,a7)
A:{q=null
if(t.kS.b(r)){q=r
s=J.cZ(q)?"[ ]":J.E8(q,A.HA(),t.N).B(0," \xb7 ")
break A}p=null
if(t.d2.b(r)){p=r
o=A.c([],t.s)
for(a8=p.gag(),a8=a8.gD(a8);a8.l();){n=a8.gq()
J.f9(o,A.a(n.a)+" "+A.a(A.CB(n.b)))}s=J.bE(o," \xb7 ")
break A}m=null
m=r
s=A.aB(m)
break A}s=s
return s}catch(a6){if(t.lW.b(A.ae(a6)))return a9
else throw a6}},
CB(a){var s,r,q
A:{if(a==null){s="\u2013"
break A}if(t.j.b(a)){s="["+J.E8(a,A.HA(),t.N).B(0,", ")+"]"
break A}if(t.f.b(a)){s=A.c([],t.s)
for(r=a.gag(),r=r.gD(r);r.l();){q=r.gq()
s.push(A.a(q.a)+" "+A.CB(q.b))}s="{"+B.b.B(s,", ")+"}"
break A}if(""===a){s='""'
break A}s=A.aB(a)
break A}return s},
Hu(a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=null,a2=A.c7(a4)
A:{h=a2.a
if("List"!==h)g="Array"===h
else g=!0
if(g){f=a2.b
e=f.length>=1}else{f=a1
e=!1}if(e){e=g?f:a2.b
if(0>=e.length)return A.i(e,0)
e=A.e7(e[0])
break A}e=a1
break A}s=e
if(s==null||typeof a3!="string")return a1
try{r=B.n.bj(a3,a1)
if(!t.j.b(r))return a1
e=t.s
q=A.c([],e)
for(d=s,c=d.length,b=0;b<d.length;d.length===c||(0,A.o)(d),++b){p=d[b]
o=null
n=p
o=n.a
J.f9(q,o)}m=q
l=A.c([],t.E)
for(q=J.X(r),p=t.f;q.l();){k=q.gq()
j=A.c([],e)
for(d=m,c=d.length,b=0;b<d.length;d.length===c||(0,A.o)(d),++b){i=d[b]
a=p.b(k)&&k.h(0,i)!=null?A.CB(k.h(0,i)):""
J.f9(j,a)}J.f9(l,j)}return new A.C(m,l)}catch(a0){if(t.lW.b(A.ae(a0)))return a1
else throw a0}},
E1(a,b){var s,r,q,p,o,n=null,m=B.a.v(a),l=m.length
if(l===0)return n
if(B.b.p(B.aC,b)){l=A.f1(m)
return l==null?m:l}if(B.b.p(B.bA,b))return m
s=A.p("^(true|false|wahr|falsch)$",!1,!1,!1)
if(s.b.test(m))r=b==null||b.length===0||b==="Null"||b==="Boolean"
else r=!1
if(r){l=A.p("^(true|wahr)$",!1,!1,!1)
return l.b.test(m)}if((b==null||b.length===0||b==="Null")&&A.f1(m)!=null)return A.f1(m)
if(b==="String")return a
r=A.p("^-?[1-9]\\d{15,}$",!0,!1,!1)
if(r.b.test(m)){q=A.dL(m,n)
A:{if(q!=null){l=A.a(q)===m
p=q}else{p=n
l=!1}if(l){l=p
break A}l=a
break A}return l}o=B.a.aB(m,"%")?A.c6(B.a.A(m,0,l-1)):n
p=o==null?A.c6(m):o/100
if(p==null||isNaN(p))return a
return p===B.f.b2(p)&&Math.abs(p)<1e15?B.f.ar(p):p},
Ms(a,b){var s,r,q,p,o,n=B.a.v(a),m=n.toLowerCase()
if(B.b.p(b,n))return n
s=A.D(b)
r=s.i("A(1)")
s=s.i("y<1>")
q=s.i("q.E")
p=A.R(new A.y(b,r.a(new A.Da(m)),s),q)
if(p.length===1)return B.b.gdS(p)
o=A.R(new A.y(b,r.a(new A.Db(m)),s),q)
return n.length!==0&&o.length===1?B.b.gdS(o):null},
co(a){var s,r,q,p,o,n=A.p(" \\(row (\\d+) and (\\d+) more\\)$",!0,!1,!1),m=a==null,l=n.W(A.a(m?"":a))
if(l!=null){n=l.b
if(2>=n.length)return A.i(n,2)
s=n[2]
s.toString
r=A.e8(s,null,null)
s=A.co(B.a.A(A.a(m?"":a),0,n.index))
if(1>=n.length)return A.i(n,1)
n=n[1]
m=r===0?"":" und "+r+" weitere"
return s+" (Zeile "+A.a(n)+m+")"}q=A.a(m?"":a)
p=A.p("^it depends on the value of ([A-Z]+\\d+)",!0,!1,!1).W(q)
if(p!=null){n=p.b
if(1>=n.length)return A.i(n,1)
return"rechnet mit dem Wert, der beim \xd6ffnen in "+A.a(n[1])+" stand"}n=B.aE.gaa()
m=A.z(n)
o=new A.y(n,m.i("A(q.E)").a(B.a.gia(q)),m.i("y<q.E>")).aC(0,null,new A.DV(),t.u)
if(o==null)n=q
else{n=B.aE.h(0,o)
n.toString
m=o.length
n+=q.length>m&&q[m]===":"?B.a.M(q,m):""}return n},
F2(a,b,c){var s,r,q,p
if(b===0)s="Keine Formeln: alles sind Daten."
else{s=b===1?"Formel rechnet":"Formeln rechnen"
r=B.f.ar(100*a/b)
if(a===b)q="."
else{q=b-a
q=q===1?"eine rechnet":""+q+" rechnen"
p=c.length===0?"":": "+c
p="; "+q+" \xfcber die Excel-Mappe"+p+"."
q=p}q=""+a+" von "+b+" "+s+" sofort ("+r+" %)"+q
s=q}return s},
N9(a){var s,r,q,p,o=A.p("(?:^|: )([a-z0-9_]+)\\((.*?)\\): (.*)$",!0,!0,!1).W(a)
if(o!=null){s=$.Fc()
r=o.b
if(1>=r.length)return A.i(r,1)
r=!s.T(r[1])
s=r}else s=!0
if(s)return null
s=o.b
r=s.length
if(1>=r)return A.i(s,1)
q=s[1]
q.toString
if(2>=r)return A.i(s,2)
r=s[2]
p=t.s
r=r.length===0?A.c([],p):A.c(r.split("|"),p)
if(3>=s.length)return A.i(s,3)
s=s[3]
s.toString
return new A.as(q,r,s)},
kg(a){var s,r,q,p,o,n,m,l,k,j,i=A.N9(a)
if(t.aN.b(i)){s=i.a
r=t.a.a(i.b)
return $.Fc().h(0,s).$1(r)}q=B.a.X(a,A.p("^cannot write [^:]+: ",!0,!1,!1),"")
p=A.p("^(.+?): (.*) is no (date and time|date|time of day|duration) \\(",!0,!1,!1).W(q)
if(p!=null){o=p.b
n=o.length
if(1>=n)return A.i(o,1)
m=o[1]
if(2>=n)return A.i(o,2)
l=o[2]
if(3>=n)return A.i(o,3)
o=o[3]
n=o==="date"||o==="date and time"?"":"e"
return A.a(m)+": \xbb"+A.a(l)+"\xab ist kein"+n+" "+A.a(B.bY.h(0,o))+". Nichts wurde ge\xe4ndert."}k=A.p("^(.*?)(pl\\.\\w+|the method \\S+) is not read here(.*)$",!0,!0,!1).W(q)
if(k!=null){o=k.b
n=o.length
if(1>=n)return A.i(o,1)
m=o[1]
if(2>=n)return A.i(o,2)
n=o[2]
n.toString
n=B.a.X(n,"the method ","Die Methode ")
if(3>=o.length)return A.i(o,3)
o=o[3]
o.toString
return A.a(m)+n+" wird hier nicht gelesen"+B.a.X(o,"; did you mean","; gemeint vielleicht")}if(A.p("\\b(the|is|not|no|of|cannot|has|be|for|with|are|was)\\b",!0,!1,!1).aW(0,q).gm(0)>=2){o=A.p("[\xe4\xf6\xfc\xc4\xd6\xdc\xdf\xbb]",!0,!1,!1)
j=!o.b.test(q)}else j=!1
return j?"Technischer Hinweis: "+q:q},
MN(a,b){var s,r,q,p,o,n,m=t.t,l=A.c([],m)
for(s=A.GK(b,A.p("\\s+(?:und|and)\\s+",!1,!1,!1)),r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
o=B.a.v(p)
if(o.length!==0){n=Date.now()
o=A.M1(a,o,new A.b2(n,0,!1))
B.b.u(l,o==null?A.c([A.MM(a,p)],m):o)}}return l},
GK(a,b){var s,r,q,p,o,n,m={},l=t.s,k=A.c([],l)
for(s=$.kk().aW(0,a),s=new A.cT(s.a,s.b,s.c),r=t.F;s.l();){q=s.d
p=(q==null?r.a(q):q).b
if(0>=p.length)return A.i(p,0)
p=p[0]
p.toString
k.push(p)}o=m.a=0
s=t.W
r=t.A
n=B.a.aw(A.f7(a,$.kk(),r.a(s.a(new A.C3())),null),b)
l=A.c([],l)
for(p=n.length;o<n.length;n.length===p||(0,A.o)(n),++o)l.push(A.f7(n[o],"\x01",r.a(s.a(new A.C4(m,k))),null))
return l},
GQ(a){var s,r,q=$.kk().kz(0,a)
q=q==null?null:q.gH()
s=a.length
if(q===s){q=B.a.A(a,1,s-1)
q=A.a3(q,'""','"')}else q=null
if(q==null){r=A.c6(a)
A:{if(r!=null){q=r===B.f.b2(r)&&Math.abs(r)<1e15?""+B.f.ar(r):A.a(r)
break A}q=A.f1(a)
if(q==null)q=a
break A}}return q},
M1(a,b,c){var s,r,q,p,o=new A.CI()
switch(b.toLowerCase()){case"dieser monat":s=new A.C(A.dw(A.bJ(c),A.cF(c)),A.dw(A.bJ(c),A.cF(c)+1))
break
case"letzter monat":s=new A.C(A.dw(A.bJ(c),A.cF(c)-1),A.dw(A.bJ(c),A.cF(c)))
break
case"dieses jahr":s=new A.C(A.dw(A.bJ(c),1),A.dw(A.bJ(c)+1,1))
break
case"letztes jahr":s=new A.C(A.dw(A.bJ(c)-1,1),A.dw(A.bJ(c),1))
break
default:s=B.aM
break}r=s.a
q=s.b
if(r==null||q==null)return null
s=t.N
p=t.z
return A.c([A.e(["column",a,"op",">=","value",o.$1(r)],s,p),A.e(["column",a,"op","<","value",o.$1(q)],s,p)],t.t)},
Ho(a){var s,r,q,p,o,n,m=B.a.v(a)
if(!B.a.E(m,"="))return null
s=A.c([],t.s)
for(r=A.GK(B.a.M(m,1),";"),q=r.length,p=0;p<r.length;r.length===q||(0,A.o)(r),++p)s.push(B.a.v(r[p]))
if(s.length<2){r=A.p("^leer$",!1,!1,!1)
q=B.b.gC(s)
r=!r.b.test(q)}else r=!1
if(r)return null
r=A.c([],t.o)
for(q=s.length,p=0;p<s.length;s.length===q||(0,A.o)(s),++p){o=s[p]
if(o.length!==0){n=A.p("^leer$",!1,!1,!1)
r.push(n.b.test(o)?null:o)}}return r},
N5(a){var s,r,q,p
if(a.length===1&&B.b.gC(a)==null)s="leer"
else{s=A.c([],t.s)
for(r=a.length,q=0;q<a.length;a.length===r||(0,A.o)(a),++q){p=a[q]
s.push(p==null?"leer":p)}s="= "+B.b.B(s,"; ")}return s},
MM(a,b){var s,r,q,p,o,n,m,l,k=B.a.v(b),j=A.Ho(k)
if(j!=null){s=A.c([],t.o)
for(r=j.length,q=0;q<j.length;j.length===r||(0,A.o)(j),++q){p=j[q]
s.push(p==null?null:A.GQ(p))}return A.e(["column",a,"op","in","value",s],t.N,t.z)}s=A.p("^(leer|empty)$",!1,!1,!1)
if(s.b.test(k))return A.e(["column",a,"op","empty"],t.N,t.z)
s=A.p("^(nicht leer|not empty)$",!1,!1,!1)
if(s.b.test(k))return A.e(["column",a,"op","not empty"],t.N,t.z)
o=A.p("^(<=|>=|!=|=|<|>)\\s*(.*)$",!0,!1,!1).W(k)
s=t.N
r=t.z
if(o!=null){n=o.b
m=n.length
if(1>=m)return A.i(n,1)
l=n[1]
if(2>=m)return A.i(n,2)
n=n[2]
n.toString
r=A.e(["column",a,"op",l,"value",A.GQ(n)],s,r)
s=r}else s=A.e(["column",a,"op","contains","value",k],s,r)
return s},
ET(a){var s,r
for(a=A.I(a)+1,s="";a>0;a=B.e.a3(r,26)){r=a-1
s=A.am(65+B.e.an(r,26))+s}return s},
Hs(a){var s,r,q,p,o,n=null,m=A.p("^([A-Z]+)(\\d+):([A-Z]+)(\\d+)$",!0,!1,!1).W(a)
if(m==null)return n
s=new A.DT()
r=m.b
if(2>=r.length)return A.i(r,2)
q=r[2]
q.toString
q=A.e8(q,n,n)
if(1>=r.length)return A.i(r,1)
p=r[1]
p.toString
p=s.$1(p)
if(4>=r.length)return A.i(r,4)
o=r[4]
o.toString
o=A.e8(o,n,n)
if(3>=r.length)return A.i(r,3)
r=r[3]
r.toString
return new A.ck([q-1,p,o-1,s.$1(r)])},
nf(a){var s,r=null,q=A.af(A.c(a.split("/"),t.s),1,r,t.N),p=q.$ti,o=p.i("U<P.E,b>"),n=A.R(new A.U(q,p.i("b(P.E)").a(A.Hb()),o),o.i("P.E"))
q=new A.ng(n)
s=A.T(new A.y(B.aB,t.ms.a(new A.nh(q)),t.fM),t.nB)
if(s==null)s=B.i
p=q.$1(0)
if(n.length>2)q=q.$1(2)==null?r:A.af(n,2,r,A.D(n).c).B(0,"/")
else q=r
return new A.a7(p,s,q)},
cq(a,b){var s
if(a==="count")s="Anzahl"
else{s=A.T(new A.y(B.a0,t.kz.a(new A.E2(a)),t.g3),t.O)
s=s==null?null:s.b
if(s==null)s=a
s=s+" von "+A.a(b)}return s},
Hz(a,b){var s,r,q=A.b3(a,t.N,t.z)
q.j(0,"how",b)
s=a.h(0,"name")
r=a.h(0,"how")
if(J.j(s,A.cq(A.a(r==null?"sum":r),a.h(0,"column"))))q.j(0,"name",A.cq(b,a.h(0,"column")))
return q},
Hh(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=B.a.v(a)
if(c.length===0||B.a.E(c,"pl.")||B.a.E(c,"("))return c
s=A.c([],t.s)
for(r=B.a.aw(c,A.p("\\s+(?:und|and)\\s+|\\s*&\\s*",!1,!1,!1)),q=r.length,p=A.D(b),o=p.i("A(1)"),p=p.i("y<1>"),n=t.N,m=0;m<r.length;r.length===q||(0,A.o)(r),++m){l=r[m]
k=A.p("^(.+?)\\s*(<=|>=|!=|<>|==|=|<|>)\\s*(.*)$",!0,!1,!1).W(B.a.v(l))
j=k==null
i=j?null:A.T(new A.y(b,o.a(new A.Do(k)),p),n)
if(j||i==null)throw A.l(A.aF("\xbb"+l+"\xab ist keine Bedingung: eine Spalte ("+B.b.B(b,", ")+"), dann =, !=, <, <=, > oder >=, dann ein Wert; mehrere mit \xbbund\xab.",null,null))
j=k.b
h=j.length
if(2>=h)return A.i(j,2)
g=j[2]
g.toString
A:{if("="===g||"=="===g){g="=="
break A}if("<>"===g||"!="===g){g="!="
break A}break A}if(3>=h)return A.i(j,3)
j=j[3]
j.toString
f=B.a.v(j)
j=A.a3(i,"\\","\\\\")
e="pl.col("+('"'+A.a3(j,'"','\\"')+'"')+")"
j=A.p("^(leer|empty)$",!1,!1,!1)
if(j.b.test(f))j=g==="=="||g==="!="
else j=!1
if(j){j=g==="=="?"is_null":"is_not_null"
B.b.t(s,e+"."+j+"()")}else{d=A.c6(f)
if(d!=null){j=d===B.f.b2(d)&&Math.abs(d)<1e15?B.f.ar(d):d
B.b.t(s,e+" "+g+" "+A.a(j))}else{j=A.p("^(true|false|wahr|falsch)$",!1,!1,!1)
h=e+" "+g
if(j.b.test(f)){j=A.p("^(true|wahr)$",!1,!1,!1)
j=j.b.test(f)?"True":"False"
B.b.t(s,h+" "+j)}else{j=A.p("^[\"']|[\"']$",!0,!1,!1)
j=A.a3(f,j,"")
j=A.a3(j,"\\","\\\\")
B.b.t(s,h+" "+('"'+A.a3(j,'"','\\"')+'"'))}}}}return s.length===1?B.b.gdS(s):new A.U(s,t.gL.a(new A.Dp()),t.gQ).B(0," & ")},
f2(a,b){var s,r,q,p=t.N
p=A.x(p,p)
for(s=b.gag(),s=s.gD(s);s.l();){r=s.gq()
p.j(0,r.b,r.a)}q=A.Lh(a,p)
return A.aV(a,p,q.a,q.b,!1)},
Lh(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g=A.f7(a,A.p("\"(?:[^\"]|\"\")*\"|'(?:[^']|'')*'|\\[[^\\]]*\\]+|\\{[^}]*\\}",!0,!1,!1),t.A.a(t.W.a(new A.Ca())),null)
if(B.a.p(g,";"))return new A.C(new A.Cb(),!1)
s=t.N
r=A.aY(s)
for(q=A.z(b),p=new A.bw(b,b.r,b.e,q.i("bw<2>"));p.l();)r.t(0,p.d.toUpperCase())
s=A.aY(s)
for(q=new A.dG(b,b.r,b.e,q.i("dG<1>"));q.l();){p=q.d
if(!r.p(0,p.toUpperCase()))s.t(0,p.toUpperCase())}r=t.S
q=A.aY(r)
for(p=A.p("(?<![A-Za-z0-9_.$\xc4\xd6\xdc\xe4\xf6\xfc\xdf])\\d+(,)\\d+(?![\\d.,:]|\\w)",!0,!1,!1).aW(0,g),p=new A.cT(p.a,p.b,p.c),o=t.F;p.l();){n=p.d
m=(n==null?o.a(n):n).b
if(0>=m.length)return A.i(m,0)
l=m[0]
l.toString
q.t(0,m.index+B.a.aq(l,","))}k=A.aY(r)
j=A.c([],t.s)
r=A.p("\\d\\.\\d",!0,!1,!1)
i=r.b.test(g)
for(r=A.p("([A-Za-z0-9_.\xc4\xd6\xdc\xe4\xf6\xfc\xdf]*)\\(|\\)|,",!0,!1,!1).aW(0,g),r=new A.cT(r.a,r.b,r.c),h=!1;r.l();){n=r.d
p=(n==null?o.a(n):n).b
m=p.length
if(0>=m)return A.i(p,0)
l=p[0]
if(l===")"){p=j.length
if(p!==0){if(0>=p)return A.i(j,-1)
j.pop()}}else if(l===","){if(B.b.eA(j,new A.Cc()))k.t(0,p.index)
else if(!q.p(0,p.index))i=!0}else{if(1>=m)return A.i(p,1)
m=p[1]
m.toString
B.b.t(j,m)
if(!h){if(1>=p.length)return A.i(p,1)
h=s.p(0,p[1].toUpperCase())}else h=!0}}return new A.C(new A.Cd(q,h&&!i,k),i)},
Lu(a,b){var s,r
if(b)return!1
s=A.f7(a,$.kk(),t.A.a(t.W.a(new A.Cm())),null)
if(!B.a.p(s,".")){r=A.p("(?<!\\d),|,(?![\\d])|,\\d+,",!0,!1,!1)
r=!r.b.test(s)}else r=!0
return r},
aV(a5,a6,a7,a8,a9){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2=",",a3=new A.ar(""),a4=t.N
a4=A.x(a4,a4)
for(s=a6.gag(),s=s.gD(s);s.l();){r=s.gq()
a4.j(0,r.a.toUpperCase(),r.b)}q=new A.Cl()
for(p=a5.length,s=!a9,r=a7!=null,o=t.F,n=0;n<p;){if(!(n>=0))return A.i(a5,n)
m=a5[n]
if(m==='"'||m==="'"){l=n+1
for(;;){k=!1
if(l<p)if(a5[l]===m){j=l+1
if(j<p){k=a5[j]===m
if(k)l=j}}else k=!0
if(!k)break;++l}i=l+1
k=B.a.A(a5,n,B.e.au(i,0,p))
a3.a+=k
n=i
continue}if(m==="["){for(l=n,h=0;l<p;++l){k=a5[l]
if(k==="[")++h
if(k==="]"){--h
k=h===0}else k=!1
if(k)break}i=l+1
k=B.a.A(a5,n,B.e.au(i,0,p))
a3.a+=k
n=i
continue}if(m==="{"){g=B.a.b_(a5,"}",n)
f=g<0?p:g
e=B.a.A(a5,n+1,f)
d=!s||A.Lu(e,a8)
k=a3.a+="{"
c=A.p('"(?:[^"]|"")*"|\\d+(?:'+(a9?"\\.":a2)+'\\d+)?(?:[eE][-+]?\\d+)?|[^"\\d]|"',!0,!1,!1).aW(0,e)
c=new A.cT(c.a,c.b,c.c)
while(c.l()){b=c.d
a=(b==null?o.a(b):b).b
if(0>=a.length)return A.i(a,0)
a=a[0]
a.toString
if(!d||B.a.E(a,'"')){k+=a
a3.a=k}else if(a9){if(a===",")a="."
else a=A.f8(a,".",a2,0)
a=k+a
a3.a=a
k=a}else{if(a===".")a=a2
else a=A.f8(a,a2,".",0)
a=k+a
a3.a=a
k=a}}if(g>=0)a3.a=k+"}"
n=f+1
continue}k=A.p("[0-9]",!0,!1,!1)
if(k.b.test(m))if(n!==0){k=n-1
if(!(k>=0))return A.i(a5,k)
k=!q.$1(a5[k])}else k=!0
else k=!1
if(k){k=A.p("^\\d+",!0,!1,!1)
c=B.a.M(a5,n)
k=k.W(c).b
if(0>=k.length)return A.i(k,0)
a0=k[0].length
k=A.p(r&&a7.$1(n+a0)?"^\\d+(,\\d+)?([eE][-+]?\\d+)?":"^\\d+(\\.\\d+)?([eE][-+]?\\d+)?",!0,!1,!1).W(c).b
if(0>=k.length)return A.i(k,0)
k=k[0]
k.toString
if(a9)c=A.f8(k,".",a2,0)
else c=A.f8(k,a2,".",0)
a3.a+=c
n+=k.length
continue}k=A.p("[A-Za-z\xc4\xd6\xdc\xe4\xf6\xfc\xdf_]",!0,!1,!1)
if(k.b.test(m))if(n!==0){k=n-1
if(!(k>=0))return A.i(a5,k)
k=!q.$1(a5[k])}else k=!0
else k=!1
if(k){k=A.p("^[A-Za-z0-9_.\xc4\xd6\xdc\xe4\xf6\xfc\xdf]+",!0,!1,!1).W(B.a.M(a5,n)).b
if(0>=k.length)return A.i(k,0)
a1=k[0]
n+=a1.length
if((n<p?a5[n]:"")==="("){k=a4.h(0,a1.toUpperCase())
if(k==null)k=a1}else k=a1
a3.a+=k
continue}if(a9&&m===",")a3.a+=";"
else{k=s&&m===";"
c=a3.a
if(k)a3.a=c+","
else a3.a=c+m}++n}a4=a3.a
return a4.charCodeAt(0)==0?a4:a4},
Dr(b5,b6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3=null,b4=1000
if(typeof b5!="number"||typeof b6!="string"||b6.length===0||b6==="General"||!isFinite(b5))return b3
s=B.b.gC(b6.split(";"))
r=A.p("\\[\\$([^\\]\\-]*)(-[^\\]]*)?\\]",!0,!1,!1).W(s)
if(r!=null){q=r.b
if(1>=q.length)return A.i(q,1)
p=q[1]
q=q[0]
q.toString
s=B.a.X(s,q,p.length===0?"":'"'+p+'"')}q=A.p("\\[[^\\]]*\\]",!0,!1,!1)
s=A.a3(s,q,"")
q=A.p('"[^"]*"',!0,!1,!1)
q=A.a3(s,q,"")
o=A.p("\\\\.",!0,!1,!1)
q=A.a3(q,o,"")
o=A.p("[_*].",!0,!1,!1)
n=A.a3(q,o,"")
q=A.p("[dyh]|mmm|m+[-./]|[-./]m+",!1,!1,!1)
if(q.b.test(n)&&!B.a.p(n,"0")){if(b5<0||b5>=2958466)return b3
q=A.Ix(1899,12,30)
o=A.Fy(B.f.ar(b5*864e5)).a
m=B.e.an(o,b4)
l=B.e.a3(o-m,b4)
k=q.b+m
j=B.e.an(k,b4)
i=new A.b2(A.Iz(q.a+B.e.a3(k-j,b4)+l,j),j,q.c)
q=new A.Du()
o=A.a(q.$1(A.fI(i)))
h=A.a(q.$1(A.cF(i)))
g=A.a(q.$1(A.En(i)))
q=A.a(q.$1(A.Eo(i)))
f=A.p("[dy]",!1,!1,!1)
e=f.b.test(n)||B.a.p(n.toLowerCase(),"mm-dd")
f=A.p("h",!1,!1,!1)
d=f.b.test(n)
f=A.c([],t.s)
if(e)f.push(o+"."+h+"."+A.bJ(i))
if(d)f.push(g+":"+q)
return B.b.B(f," ")}q=A.p("[eE][-+]|\\?",!0,!1,!1)
if(q.b.test(n))return b3
c=A.p("[#0,]*[0#](\\.[0#]+)?",!0,!1,!1).W(n)
if(c==null)return b3
b=B.a.p(n,"%")
q=A.p("^,+",!0,!1,!1).W(B.a.M(n,c.gH()))
o=b3
if(q==null)q=o
else{q=q.b
if(0>=q.length)return A.i(q,0)
q=q[0]
if(q==null)q=o
else{o=t.s
q=A.c(A.c(q.split(""),o).slice(0),o)}}q=(q==null?B.L:q).length
a=0
for(;a<q;++a)b5/=1000
if(Math.abs(b5)>=1e19)return b3
q=c.b
if(1>=q.length)return A.i(q,1)
o=q[1]
if(o==null)a0=0
else{o=o
o.toString
a0=new A.y(A.c(B.a.M(o,1).split(""),t.s),t.gS.a(new A.Ds()),t.k).gm(0)}if(1>=q.length)return A.i(q,1)
o=q[1]
if(o==null)a1=0
else{o=o
o.toString
a1=new A.y(A.c(B.a.M(o,1).split(""),t.s),t.gS.a(new A.Dt()),t.k).gm(0)}if(0>=q.length)return A.i(q,0)
a2=B.a.p(B.b.gC(q[0].split(".")),",")
a3=B.f.ak(Math.abs(b?b5*100:b5),a0+a1)
if(a1>0)a3=B.a.X(B.a.X(a3,A.p("0{1,"+a1+"}$",!0,!1,!1),""),A.p("\\.$",!0,!1,!1),"")
q=t.s
a4=A.c(a3.split("."),q)
o=a4.length>=1
if(o){a5=a4[0]
a6=B.b.c6(a4,1)}else{a6=b3
a5=a6}if(!o)throw A.l(A.bp("Pattern matching error"))
a7=new A.ar("")
for(o=a5.length,a8=0,h="";a8<o;++a8){if(a2&&a8>0&&B.e.an(o-a8,3)===0)h=a7.a=h+"."
h+=a5[a8]
a7.a=h}o=(b?b5*100:b5)<0&&A.He(a3)!==0?"-":""
h=a7.n(0)
g=a6.length===0?"":","+B.b.gC(a6)
a9=B.a.aq(s,A.p("[#0]",!0,!1,!1))
f=new A.Dv()
b0=a9<0
b1=f.$1(B.a.A(s,0,b0?0:a9))
b2=f.$1(B.a.M(s,b0?0:a9))
q=A.c([],q)
if(b1.length!==0)q.push(b1)
f=b?" %":""
q.push(o+h+g+f)
if(b2.length!==0)q.push(b2)
return B.b.B(q," ")},
Mn(a){var s,r,q,p,o,n,m,l,k,j={},i=A.c([],t.E),h=t.s
j.a=A.c([],h)
j.b=new A.ar("")
j.c=!1
s=new A.D_(j)
r=A.a3(a,"\r\n","\n")
q=A.a3(r,"\r","\n")
for(r=q.length,p=!1,o=0;o<r;++o){n=q[o]
if(p)if(n!=='"'){j.b.a+=n
p=!0}else{m=o+1
p=m<r&&q[m]==='"'
if(p){j.b.a+='"'
o=m}}else{p=!1
if(n==='"')if(!j.c){l=A.p('^"(?:[^"]|"")*"(?:[\\t\\n]|$)',!0,!1,!1)
k=B.a.M(q,o)
l=l.b.test(k)
p=l}if(p)j.c=!0
else if(n==="\t")s.$0()
else if(n==="\n"){s.$0()
B.b.t(i,j.a)
j.a=A.c([],h)}else{j.b.a+=n
j.c=!0}}}if(j.c||j.a.length!==0){s.$0()
B.b.t(i,j.a)}return i},
H7(a,b){var s,r
if(a==null)s=""
else s=typeof a=="number"?A.aP(a):A.hS(a,b)
if(B.a.p(s,A.p("[\\t\\n\\r]",!0,!1,!1))||B.a.E(s,'"'))r='"'+A.a3(s,'"','""')+'"'
else r=s
return r},
Da:function Da(a){this.a=a},
Db:function Db(a){this.a=a},
DV:function DV(){},
C3:function C3(){},
C4:function C4(a,b){this.a=a
this.b=b},
CI:function CI(){},
DT:function DT(){},
DU:function DU(){},
bH:function bH(a,b){this.a=a
this.b=b},
a7:function a7(a,b,c){this.a=a
this.b=b
this.c=c},
ng:function ng(a){this.a=a},
nh:function nh(a){this.a=a},
E2:function E2(a){this.a=a},
Do:function Do(a){this.a=a},
Dp:function Dp(){},
Ca:function Ca(){},
Cb:function Cb(){},
Cc:function Cc(){},
Cd:function Cd(a,b,c){this.a=a
this.b=b
this.c=c},
Cm:function Cm(){},
Cl:function Cl(){},
Du:function Du(){},
Ds:function Ds(){},
Dt:function Dt(){},
Dv:function Dv(){},
D_:function D_(a){this.a=a},
Jj(a){return new A.U(A.c(a.split("; "),t.s),t.gL.a(new A.nK()),t.gQ).B(0,"; ")},
Mw(a,b,c,d){var s,r,q=A.c([],t.s)
if(c)q.push("Strg")
if(d)q.push("Umschalt")
if(b)q.push("Alt")
q.push(a.length===1?a.toUpperCase():a)
s=B.b.B(q,"+")
for(q=B.a4.gag(),q=q.gD(q);q.l();){r=q.gq()
if(r.b===s)return r.a}return null},
nL:function nL(){},
nM:function nM(){},
nN:function nN(){},
nY:function nY(){},
o3:function o3(){},
o4:function o4(){},
o5:function o5(){},
o6:function o6(){},
o7:function o7(){},
o8:function o8(){},
o9:function o9(){},
nO:function nO(){},
nP:function nP(){},
nQ:function nQ(){},
nR:function nR(){},
nS:function nS(){},
nT:function nT(){},
nU:function nU(){},
nV:function nV(){},
nW:function nW(){},
nX:function nX(){},
nZ:function nZ(){},
o_:function o_(){},
o0:function o0(){},
o1:function o1(){},
o2:function o2(){},
nK:function nK(){},
nJ:function nJ(){},
dM:function dM(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
dK:function dK(a,b){var _=this
_.a=a
_.c=_.b=null
_.d=b},
nc:function nc(a,b){this.a=a
this.b=b},
nb:function nb(a,b){this.a=a
this.b=b},
nd:function nd(a){this.a=a},
hW:function hW(a,b){this.a=a
this.b=b},
L5(){var s,r,q,p,o={},n=A.nF(),m=n.bc("engine.js").n(0),l=A.Jk(n.bc("xlcells.wasm").n(0),m)
m=t.N
s=new A.dK(new A.BY(),A.x(m,m))
r=A.Ea(l,new A.hW(s,l))
m=v.G
q=A.m(A.m(m.window).location)
o.a=A.n(q.hash)
B.b.t(r.dr,t.M.a(new A.BZ(o,r,q)))
A.m(m.window).addEventListener("hashchange",A.bk(new A.C_(o,q,r)))
r.c=A.nf(A.n(q.hash))
A.F4(new A.d8(r,s,null))
o=A.L(A.m(m.document).head)
o.toString
p=A.m(A.m(m.document).createElement("link"))
p.rel="manifest"
p.href=n.bc("manifest.webmanifest").n(0)
o.append(p)
if(A.ad(A.m(m.window).isSecureContext))A.m(A.m(A.m(A.m(m.window).navigator).serviceWorker).register(n.bc("sw.js").n(0)))
l.skM(new A.C0(r))
A.ka(n.bc("bridge/")).c_(new A.C1(l,r),t.H).de(new A.C2()).cO(r.gK())},
ka(a){return A.La(a)},
La(a){var s=0,r=A.v(t.a9),q,p=2,o=[],n,m,l,k,j,i
var $async$ka=A.w(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:p=4
s=7
return A.h(A.dl(A.m(A.m(v.G.window).fetch(a.n(0)+"hello")),t.m),$async$ka)
case 7:n=c
if(!A.ad(n.ok)){q=null
s=1
break}i=B.n
s=8
return A.h(A.dl(A.m(n.text()),t.N),$async$ka)
case 8:m=i.bj(c,null)
l=t.f.b(m)&&J.j(m.h(0,"bridge"),"excelinator")?new A.C(a.n(0),A.a8(m.h(0,"folder"))):null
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
case 6:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$ka,r)},
Lv(a){var s,r,q,p,o={},n=v.G,m=A.m(A.m(n.window).location),l=t.N,k=new A.dK(new A.Co(m),A.x(l,l))
l=A.jj(A.n(m.origin)+"/")
s=a==="local"
r=s?"local":"me"
$.Y.h(0,B.d6)
q=new A.i4(A.c([],t.e))
p=A.Ea(new A.iq(l,r,q),k)
o.a=A.n(m.hash)
B.b.t(p.dr,t.M.a(new A.Cp(o,p,m)))
A.m(n.window).addEventListener("hashchange",A.bk(new A.Cq(o,m,p)))
if(!s){p.aZ=k.cJ("name")
p.a.$1("workspace").c_(new A.Cr(p,k),t.X).de(new A.Cs())}p.c=A.nf(A.n(m.hash))
p.k(p.gci())
p.l8()
A.F4(new A.d8(p,k,null))},
Lw(){var s,r,q=A.Eu(),p=t.N
q.seK(new A.i7(new A.Cu(),A.x(p,t.z),A.x(t.S,t.d6)))
s=new A.dK(new A.Cv(q),A.x(p,p))
r=A.Ea(q.az(),s)
A.m(v.G.window).addEventListener("message",A.bk(new A.Cw(q)))
p=new A.CA(q)
q.az().skH(p)
q.az().skK(new A.Cx(r))
q.az().skI(new A.Cy(r))
A.F4(new A.d8(r,s,null))
q.az().dg().c_(new A.Cz(p,r),t.b)},
BY:function BY(){},
BZ:function BZ(a,b,c){this.a=a
this.b=b
this.c=c},
C_:function C_(a,b,c){this.a=a
this.b=b
this.c=c},
C0:function C0(a){this.a=a},
C1:function C1(a,b){this.a=a
this.b=b},
BX:function BX(a){this.a=a},
C2:function C2(){},
Co:function Co(a){this.a=a},
Cp:function Cp(a,b,c){this.a=a
this.b=b
this.c=c},
Cq:function Cq(a,b,c){this.a=a
this.b=b
this.c=c},
Cr:function Cr(a,b){this.a=a
this.b=b},
Cn:function Cn(a,b){this.a=a
this.b=b},
Cs:function Cs(){},
Cu:function Cu(){},
Cv:function Cv(a){this.a=a},
Cw:function Cw(a){this.a=a},
CA:function CA(a){this.a=a},
Cx:function Cx(a){this.a=a},
Cy:function Cy(a){this.a=a},
Ct:function Ct(a){this.a=a},
Cz:function Cz(a,b){this.a=a
this.b=b},
H(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j=null,i=A.c(a.split("."),t.s),h=i.length>=1
if(h){s=i[0]
r=B.b.c6(i,1)}else{r=j
s=r}if(!h)throw A.l(A.bp("Pattern matching error"))
h=A.R(r,t.X)
h.push(b.h(0,"class"))
q=A.D(h)
q=new A.y(h,q.i("A(1)").a(new A.Dy()),q.i("y<1>")).B(0," ")
h=q.length===0?j:q
q=t.N
q=A.x(q,q)
for(p=b.gag(),p=p.gD(p);p.l();){o=p.gq()
n=o.a
if(n!=="class"){m=o.b
m=m!=null&&!J.j(m,!1)}else m=!1
if(m){o=o.b
q.j(0,n,J.j(o,!0)?"":A.a(o))}}p=A.c([],t.i)
for(o=c.length,l=0;l<c.length;c.length===o||(0,A.o)(c),++l){k=c[l]
if(k instanceof A.ac)p.push(k)
else if(k!=null)p.push(new A.ez(A.a(k),j))}return new A.dx(s,h,j,q,d,p,e)},
cY(a){var s=A.x(t.N,t.v)
if(a!=null)s.j(0,"click",new A.Dc(a))
return s},
CX(a){return A.e(["contextmenu",new A.CY(a)],t.N,t.v)},
Ln(a,b){var s=null,r=t.N,q=t.X,p=[A.H("p",A.x(r,q),[a.a],s,s)]
if(a.c)p.push(new A.bG(new A.au(s,s,s,!1,s,s,a.b,b,"",s,!1,!1,!0),"",!0,s,new A.Cg(b),new A.bA(a,t.o0)))
p.push(A.H("div.buttons",A.x(r,q),[A.H("button",A.x(r,q),["Abbrechen"],A.cY(new A.Ch(b)),s),A.H("button.on",A.x(r,q),["OK"],A.cY(new A.Ci(b,a)),s)],s,s))
return A.H("div.modal",A.x(r,q),[A.H("div.dialog",A.x(r,q),p,s,s)],s,s)},
LO(a){var s,r,q,p,o,n,m,l,k,j=null
if(a.y){s=a.x?"on":""
r=a.as===B.h?"soft":""
q=a.r
p=q==null
o=p?"still":""
n=a.z
if(n==null)n="#"
m=a.b
if(m==null)m=j
else{m=""+B.f.ar(m*100)
m="background-image:linear-gradient(to right,var(--pick) "+m+"%,transparent "+m+"%)"}l=t.N
k=t.X
m=A.e(["class",s+" "+r+" "+o,"href",n,"title",a.w,"style",m],l,k)
n=[A.H("span",A.x(l,k),[a.f],j,j)]
s=a.Q
if(s!=null)n.push(A.H("small",A.x(l,k),[s],j,j))
s=A.H("a.item",m,n,A.cY(p?new A.CD():q),j)}else s=A.H("div.sidebutton",A.x(t.N,t.X),[A.dj(a)],j,j)
return s},
dj(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null
t.j9.a(a)
A:{s=a instanceof A.M
if(s&&B.v===a.a){s=t.N
r=t.X
q=[]
for(p=a.b,o=p.length,n=0;n<p.length;p.length===o||(0,A.o)(p),++n){m=p[n]
q.push(m instanceof A.k&&m.b===B.c?A.H("p",A.x(s,r),[m.a],b,b):A.dj(m))}s=A.H("div.pad",A.x(s,r),q,b,b)
break A}if(s){s=B.c7.h(0,a.a)
s.toString
r=t.N
q=a.b
p=A.D(q)
o=p.i("U<1,ac>")
q=A.R(new A.U(q,p.i("ac(1)").a(A.DZ()),o),o.i("P.E"))
p=t.v
o=A.x(r,p)
if(a.c!=null)o.u(0,A.e(["dragover",new A.Dg(),"dragleave",new A.Dh(),"drop",new A.Di(a)],r,p))
s=A.H(s,A.x(r,t.X),q,o,b)
break A}if(a instanceof A.k){s=B.aI.h(0,a.b)
s.toString
r=a.d
r=r==null?"":"tint t"+A.a(r)
r=A.H(s,A.e(["title",a.c,"class",r],t.N,t.X),[a.a],b,b)
s=r
break A}if(a instanceof A.ep){s=new A.eo(a,b)
break A}if(a instanceof A.fq){s=A.H("span.grow",B.a3,B.q,b,b)
break A}s=a instanceof A.f
if(s&&a.y){s=t.N
r=A.af(A.c(B.aI.h(0,a.as).split("."),t.s),1,b,s).B(0," ")
q=a.z
if(q==null)q="#"
s=A.H("a",A.e(["class",r,"href",q,"title",a.w,"data-id",a.a],s,t.X),[a.f],A.cY(a.r),b)
break A}if(s){s=a.x?"on":""
r=a.c
q=r==null
p=!q
o=p?"chip":""
l=a.r
k=l==null
j=k&&a.d.length===0
q=q?b:"true"
i=t.N
r=A.e(["class",s+" "+o,"disabled",j,"title",a.w,"draggable",q,"data-drag",r,"data-id",a.a],i,t.X)
i=A.x(i,t.v)
if(!k)i.u(0,A.cY(l))
else if(a.d.length!==0)i.j(0,"click",new A.Dj(a))
if(p)i.j(0,"dragstart",new A.Dk(a))
s=A.H("button",r,[a.f],i,b)
break A}if(a instanceof A.au){s=new A.bG(a,"",!1,b,b,b)
break A}if(a instanceof A.dN){s=A.M4(a)
break A}if(a instanceof A.bI){s=a.d
r=t.N
q=t.X
p=A.e(["title",s],r,q)
o=a.b
s=[A.H("option",A.e(["value","","disabled",!0,"selected",o==null],r,q),[s],b,b)]
for(l=a.a,k=l.length,n=0;n<l.length;l.length===k||(0,A.o)(l),++n){j=l[n]
h=j.a
s.push(A.H("option",A.e(["value",h,"selected",h===o],r,q),[j.b],b,b))}s=A.H("select",p,s,A.e(["change",new A.Dl(a)],r,t.v),b)
break A}if(a instanceof A.bg){s=a.c?"wide":""
r=t.N
q=t.X
s=A.e(["class",s],r,q)
p=[]
o=a.a
l=o.length
if(l!==0){k=[]
for(j=A.D(o),l=new J.bt(o,l,j.i("bt<1>")),j=j.c;l.l();){o=l.d
if(o==null)o=j.a(o)
k.push(A.H("th",A.x(r,q),[o],b,b))}p.push(A.H("tr",A.x(r,q),k,b,b))}for(o=a.b,l=A.D(o),o=new J.bt(o,o.length,l.i("bt<1>")),l=l.c;o.l();){k=o.d
if(k==null)k=l.a(k)
j=A.e(["class",k.b?"on":""],r,q)
i=[]
for(k=k.a,g=k.length,n=0;n<k.length;k.length===g||(0,A.o)(k),++n){f=k[n]
if(f instanceof A.k){e=A.p("^\\d+$",!0,!1,!1)
e=e.b.test(f.a)}else e=!1
i.push(A.H("td",A.e(["class",e?"num":""],r,q),[A.dj(f)],b,b))}p.push(A.H("tr",j,i,b,b))}s=A.H("table.plain",s,p,b,b)
break A}if(a instanceof A.dv){s=new A.ej(a,b)
break A}if(a instanceof A.fQ){s=A.M8(a)
break A}if(a instanceof A.fk){s=t.N
r=t.X
q=A.e(["style","width:"+a.c+"px;height:"+A.a(a.d)+"px"],s,r)
p=[new A.fK(A.Lm(a),b)]
for(o=a.a,l=o.length,n=0;n<o.length;o.length===l||(0,A.o)(o),++n){d=o[n]
k=A.e(["style","left:"+d.a+"px;top:"+d.b+"px;width:"+d.c+"px;height:"+d.d+"px"],s,r)
j=[A.dj(d.e)]
for(i=d.f,g=i.length,c=0;c<i.length;i.length===g||(0,A.o)(i),++c)j.push(A.H("div.line",A.x(s,r),[i[c]],b,b))
i=d.w
if(i!=null)j.push(A.H("div.warn",A.x(s,r),[i],b,b))
p.push(A.H("div.box "+d.r.b,k,j,b,b))}s=A.H("div.diagram",q,p,b,b)
break A}if(a instanceof A.eg){s=t.N
r=t.X
r=A.H("figure.chart",A.x(s,r),[new A.fK(A.H8(a,"vars"),b),A.H("button.save",A.e(["data-id","chart.save","title","Als PNG-Bild in hellen Farben"],s,r),["Diagramm als Bild speichern"],A.cY(new A.Dm(a)),b)],b,b)
s=r
break A}s=b}return s},
Lm(a){var s,r,q,p,o,n,m,l,k,j=new A.Cf(),i='<svg width="'+a.c+'" height="'+A.a(a.d)+'" xmlns="http://www.w3.org/2000/svg"><defs><marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>',h=new A.ar(i)
for(s=a.b,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
i=p.a
o=A.D(i)
n=new A.U(i,o.i("b(1)").a(new A.Ce()),o.i("U<1,b>")).B(0," ")
o=i.length
m=(o&1)===0?1:0
m=(o/2|0)-m
if(!(m>=0&&m<o))return A.i(i,m)
l=i[m]
k=B.b.ga4(i)
i=p.c?' stroke-dasharray="5 4"':""
i='<polyline points="'+n+'" fill="none" stroke="currentColor" stroke-width="1.4"'+i+' marker-end="url(#arrow)"/>'
h.a+=i
i='<text x="'+A.a((l.a+k.a)/2)+'" y="'+A.a((l.b+k.b)/2-4)+'" font-size="11" text-anchor="middle" fill="currentColor">'+A.a(j.$1(p.b))+"</text>"
i=h.a+=i}h.a=i+"</svg>"
return h.n(0)},
M6(a){var s=A.m(A.m(v.G.document).createElement("img"))
s.onload=A.bk(new A.CS(s,a))
s.setAttribute("src","data:image/svg+xml;charset=utf-8,"+A.EK(2,A.H8(a,"light"),B.u,!1))},
LT(a){var s,r,q,p,o
if(a==null)return null
s=new A.CE()
r=s.$1(a.a)
q=s.$1(a.b)
s=A.c([],t.s)
p=a.d
if(p!=null){o=r==null?"#9ecae1":r
p=""+B.f.ar(p*100)
s.push("background-image:linear-gradient(to right,"+o+" "+p+"%,transparent "+p+"%)")}else if(r!=null)s.push("background:"+r)
if(q!=null)s.push("color:"+q)
if(a.c)s.push("font-weight:600")
p=a.f
if(p!=null)s.push("text-align:"+p)
return s.length===0?null:B.b.B(s,";")},
M8(a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=null,a0=new A.CT(),a1=t.N,a2=t.X,a3=A.e(["id","grid"],a1,a2),a4=[A.H("th.corner",B.a3,B.q,a,a)]
for(s=a5.b,r=a5.c,q=a5.d,p=a5.r,o=0;o<s;++o){n=(p==null?a:p.b)===o?"at":""
a4.push(A.H("th",A.e(["class",n,"style",q.$1(o)==null?a:"min-width:"+A.a(q.$1(o))+"px"],a1,a2),[r.$1(o)],a,a))}a4=A.H("thead",A.x(a1,a2),[A.H("tr",A.x(a1,a2),a4,a,a)],a,a)
r=[]
for(q=a5.a,n=a5.e,m=0;m<q;m=l){l=m+1
k=[A.H("th",A.e(["class",(p==null?a:p.a)===m?"at":""],a1,a2),[""+l],a,a)]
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
k.push(A.H("td",A.e(["class",h+" "+g+" "+f+" "+e,"style",d,"rowspan",c,"colspan",b,"title",i.as,"data-at",j+o],a1,a2),[i.a],A.cY(i.at),a))}}r.push(A.H("tr",A.x(a1,a2),k,a,a))}a4=[A.H("table",A.x(a1,a2),[a4,A.H("tbody",A.x(a1,a2),r,a,a)],a,a)]
s=a5.w
if(s!=null)a4.push(A.dj(s))
s=a5.x
if(s!=null)a4.push(A.H("p.hint",A.x(a1,a2),[s],a,a))
return A.H("div.grid.sheet",a3,a4,a,a)},
M4(a0){var s,r,q,p,o,n,m,l,k,j,i,h=null,g=a0.gjV(),f=new A.CP(a0),e=t.N,d=t.X,c=A.e(["id","band"],e,d),b=A.e(["role","tablist","aria-label","Men\xfcband"],e,d),a=[]
for(s=a0.a,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
o=p===g
n=o?"on":""
m=p.c?"context":""
l=p.d!=null?"file":""
o=o?"true":"false"
k=p.a
a.push(A.H("button",A.e(["class",n+" "+m+" "+l,"role","tab","aria-selected",o,"title",p.e,"data-tab",k],e,d),[k],A.cY(new A.CN(f,p)),h))}b=A.H("div.bandtabs",b,a,A.e(["keydown",new A.CO(a0,g)],e,t.v),h)
a=g==null
s=a?h:g.a
s=A.e(["role","tabpanel","aria-label",s==null?"":s],e,d)
r=[]
a=a?h:g.b
if(a==null)a=B.aD
o=a.length
q=0
for(;q<a.length;a.length===o||(0,A.o)(a),++q){j=a[q]
n=j.a
m=A.e(["role","group","aria-label",n],e,d)
l=j.b
k=A.D(l)
i=k.i("U<1,ac>")
l=A.R(new A.U(l,k.i("ac(1)").a(A.DZ()),i),i.i("P.E"))
r.push(A.H("div.bandgroup",m,[A.H("div.bandparts",A.x(e,d),l,h,h),A.H("small.bandname",A.x(e,d),[n],h,h)],h,h))}return A.H("div.band",c,[b,A.H("div.bandrow",s,r,h,h)],h,h)},
Dy:function Dy(){},
Dc:function Dc(a){this.a=a},
CY:function CY(a){this.a=a},
d8:function d8(a,b,c){this.c=a
this.d=b
this.a=c},
hA:function hA(){var _=this
_.c=_.a=_.f=_.e=_.d=null},
BG:function BG(a){this.a=a},
BF:function BF(){},
BH:function BH(a){this.a=a},
BE:function BE(){},
BI:function BI(a){this.a=a},
BC:function BC(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
BD:function BD(){},
BJ:function BJ(a){this.a=a},
BK:function BK(){},
BB:function BB(){},
By:function By(a){this.a=a},
Bz:function Bz(a){this.a=a},
Bv:function Bv(a,b){this.a=a
this.b=b},
Bw:function Bw(a,b){this.a=a
this.b=b},
Bu:function Bu(a,b){this.a=a
this.b=b},
Bx:function Bx(a){this.a=a},
Bn:function Bn(a){this.a=a},
Bo:function Bo(a){this.a=a},
Bs:function Bs(a){this.a=a},
Bt:function Bt(){},
Bp:function Bp(a,b,c){this.a=a
this.b=b
this.c=c},
Bq:function Bq(a){this.a=a},
Br:function Br(a){this.a=a},
BA:function BA(){},
Cg:function Cg(a){this.a=a},
Ch:function Ch(a){this.a=a},
Ci:function Ci(a,b){this.a=a
this.b=b},
CD:function CD(){},
Dg:function Dg(){},
Dh:function Dh(){},
Di:function Di(a){this.a=a},
Dj:function Dj(a){this.a=a},
Dk:function Dk(a){this.a=a},
Dl:function Dl(a){this.a=a},
Dm:function Dm(a){this.a=a},
Cf:function Cf(){},
Ce:function Ce(){},
CS:function CS(a,b){this.a=a
this.b=b},
CR:function CR(a){this.a=a},
bG:function bG(a,b,c,d,e,f){var _=this
_.c=a
_.d=b
_.e=c
_.f=d
_.r=e
_.a=f},
jJ:function jJ(a){var _=this
_.d=null
_.e=a
_.r=_.f=null
_.w=!1
_.x=null
_.y=0
_.z=!1
_.c=_.a=null},
wr:function wr(a){this.a=a},
ws:function ws(a){this.a=a},
wf:function wf(a,b){this.a=a
this.b=b},
wd:function wd(a){this.a=a},
we:function we(a,b){this.a=a
this.b=b},
wk:function wk(a){this.a=a},
wl:function wl(a){this.a=a},
wm:function wm(a){this.a=a},
wn:function wn(a){this.a=a},
wo:function wo(a,b,c){this.a=a
this.b=b
this.c=c},
wh:function wh(a,b,c){this.a=a
this.b=b
this.c=c},
wi:function wi(a){this.a=a},
wj:function wj(){},
wp:function wp(a,b){this.a=a
this.b=b},
wg:function wg(a){this.a=a},
wq:function wq(a,b){this.a=a
this.b=b},
ej:function ej(a,b){this.c=a
this.a=b},
CE:function CE(){},
jP:function jP(){var _=this
_.c=_.a=_.f=_.e=_.d=null},
yv:function yv(a,b,c){this.a=a
this.b=b
this.c=c},
yQ:function yQ(){},
z3:function z3(a){this.a=a},
z1:function z1(a,b){this.a=a
this.b=b},
z2:function z2(){},
yZ:function yZ(a){this.a=a},
z_:function z_(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
z0:function z0(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
yJ:function yJ(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
yO:function yO(a){this.a=a},
yP:function yP(a){this.a=a},
yK:function yK(a,b){this.a=a
this.b=b},
yL:function yL(a,b,c){this.a=a
this.b=b
this.c=c},
yM:function yM(a,b,c){this.a=a
this.b=b
this.c=c},
yN:function yN(a,b,c){this.a=a
this.b=b
this.c=c},
yR:function yR(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
yY:function yY(a){this.a=a},
yI:function yI(a){this.a=a},
yA:function yA(a,b){this.a=a
this.b=b},
yB:function yB(a){this.a=a},
yC:function yC(a){this.a=a},
yD:function yD(a,b){this.a=a
this.b=b},
yE:function yE(){},
yF:function yF(a,b){this.a=a
this.b=b},
yx:function yx(a,b){this.a=a
this.b=b},
yy:function yy(a,b){this.a=a
this.b=b},
yG:function yG(a,b){this.a=a
this.b=b},
yw:function yw(a,b){this.a=a
this.b=b},
yH:function yH(a,b){this.a=a
this.b=b},
yS:function yS(){},
yT:function yT(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
yz:function yz(a,b){this.a=a
this.b=b},
yU:function yU(a){this.a=a},
yV:function yV(a,b){this.a=a
this.b=b},
yW:function yW(a,b){this.a=a
this.b=b},
yX:function yX(a,b){this.a=a
this.b=b},
CT:function CT(){},
eo:function eo(a,b){this.c=a
this.a=b},
jT:function jT(){var _=this
_.d=$
_.e=!1
_.c=_.a=null},
zC:function zC(a){this.a=a},
zz:function zz(a){this.a=a},
zy:function zy(a){this.a=a},
zA:function zA(a){this.a=a},
zx:function zx(a){this.a=a},
zB:function zB(a,b){this.a=a
this.b=b},
zv:function zv(a){this.a=a},
zw:function zw(a,b){this.a=a
this.b=b},
CP:function CP(a){this.a=a},
CN:function CN(a,b){this.a=a
this.b=b},
CO:function CO(a,b){this.a=a
this.b=b},
CL:function CL(){},
CM:function CM(a){this.a=a},
Jk(a,b){var s=new A.fY(A.m(new v.G.Worker(b)),A.x(t.S,t.kn))
s.iC(a,b,"/work")
return s},
fY:function fY(a,b){var _=this
_.b=a
_.c=b
_.d=0
_.e=$
_.w=_.r=null},
oa:function oa(a){this.a=a},
ob:function ob(a){this.a=a},
oc:function oc(a){this.a=a},
Hx(a){return v.mangledGlobalNames[a]},
N6(a){if(typeof dartPrint=="function"){dartPrint(a)
return}if(typeof console=="object"&&typeof console.log!="undefined"){console.log(a)
return}if(typeof print=="function"){print(a)
return}throw"Unable to print message: "+String(a)},
Hn(a,b,c){A.H9(c,t.n,"T","min")
return Math.min(c.a(a),c.a(b))},
Hm(a,b,c){A.H9(c,t.n,"T","max")
return Math.max(c.a(a),c.a(b))},
MS(a,b,c,d){var s,r,q,p,o,n=A.x(d,c.i("F<0>"))
for(s=c.i("O<0>"),r=0;r<1;++r){q=a[r]
p=b.$1(q)
o=n.h(0,p)
if(o==null){o=A.c([],s)
n.j(0,p,o)
p=o}else p=o
J.f9(p,q)}return n},
MH(a){var s,r=a.c.a.h(0,"charset")
if(a.a==="application"&&a.b==="json"&&r==null)return B.u
if(r!=null){s=A.Fz(r)
if(s==null)s=B.x}else s=B.x
return s},
F8(a){if(t.ev.b(a))return a
if(t.jv.b(a))return J.I5(B.P.gjR(a),0,null)
return new Uint8Array(A.Cj(a))},
Nj(a){return new A.ef(a)},
No(a,b,c,d){var s,r,q,p
try{q=c.$0()
return q}catch(p){q=A.ae(p)
if(q instanceof A.ew){s=q
throw A.l(A.J6("Invalid "+a+": "+s.a,s.b,s.gcT()))}else if(t.lW.b(q)){r=q
throw A.l(A.aF("Invalid "+a+' "'+b+'": '+r.geT(),r.gcT(),r.gah()))}else throw p}},
F4(a){var s=$.HC()
if(s.a$!=null)A.Z(A.bp("A root component is already mounted. Call detachRootComponent() before mounting another."))
s.c="body"
s.ie(a)
return s},
iL(a){return new A.cm(A.IS(a),t.kP)},
IS(a){return function(){var s=a
var r=0,q=1,p=[],o,n
return function $async$iL(b,c,d){if(c===1){p.push(d)
r=q}for(;;)switch(r){case 0:o=0
case 2:if(!(o<A.I(s.length))){r=4
break}n=A.L(s.item(o))
n.toString
r=5
return b.b=n,1
case 5:case 3:++o
r=2
break
case 4:return 0
case 1:return b.c=p.at(-1),3}}}},
Hd(){var s,r,q,p,o=null
try{o=A.nF()}catch(s){if(t.mA.b(A.ae(s))){r=$.C9
if(r!=null)return r
throw s}else throw s}if(J.j(o,$.GO)){r=$.C9
r.toString
return r}$.GO=o
if($.Fb()===$.hU())r=$.C9=o.bc(".").n(0)
else{q=o.f6()
p=q.length-1
r=$.C9=p===0?q:B.a.A(q,0,p)}return r},
Hj(a){var s
if(!(a>=65&&a<=90))s=a>=97&&a<=122
else s=!0
return s},
Hf(a,b){var s,r,q=null,p=a.length,o=b+2
if(p<o)return q
if(!(b>=0&&b<p))return A.i(a,b)
if(!A.Hj(a.charCodeAt(b)))return q
s=b+1
if(!(s<p))return A.i(a,s)
if(a.charCodeAt(s)!==58){r=b+4
if(p<r)return q
if(B.a.A(a,s,r).toLowerCase()!=="%3a")return q
b=o}s=b+2
if(p===s)return s
if(!(s>=0&&s<p))return A.i(a,s)
if(a.charCodeAt(s)!==47)return q
return b+3},
N_(a){var s,r,q,p
if(a.gm(0)===0)return!0
s=a.gC(0)
for(r=A.af(a,1,null,a.$ti.i("P.E")),q=r.$ti,r=new A.S(r,r.gm(0),q.i("S<P.E>")),q=q.i("P.E");r.l();){p=r.d
if(!J.j(p==null?q.a(p):p,s))return!1}return!0},
Na(a,b,c){var s=B.b.aq(a,null)
if(s<0)throw A.l(A.ak(A.a(a)+" contains no null elements.",null))
B.b.j(a,s,b)},
Ht(a,b,c){var s=B.b.aq(a,b)
if(s<0)throw A.l(A.ak(A.a(a)+" contains no elements matching "+b.n(0)+".",null))
B.b.j(a,s,null)},
ME(a,b){var s,r,q,p
for(s=new A.bS(a),r=t.dA,s=new A.S(s,s.gm(0),r.i("S<J.E>")),r=r.i("J.E"),q=0;s.l();){p=s.d
if((p==null?r.a(p):p)===b)++q}return q},
Dq(a,b,c){var s,r,q
if(b.length===0)for(s=0;;){r=B.a.b_(a,"\n",s)
if(r===-1)return a.length-s>=c?s:null
if(r-s>=c)return s
s=r+1}r=B.a.aq(a,b)
while(r!==-1){q=r===0?0:B.a.dC(a,"\n",r-1)+1
if(c===r-q)return q
r=B.a.b_(a,b,r+1)}return null},
FB(){return A.m(A.m(v.G.document).createElement("a"))},
N2(){var s,r,q=v.G,p=A.L(A.m(q.document).head)
p.toString
s=$.Fg()
s.textContent=A.Hc(null)
p.append(s)
s=A.p("/app/([^/]+)/",!0,!1,!1).W(A.n(A.m(A.m(q.window).location).pathname))
if(s==null)r=null
else{p=s.b
if(1>=p.length)return A.i(p,1)
r=p[1]}if(r!=null)A.Lv(r)
else if(A.L(A.m(q.window).parent)!=null&&A.L(A.m(q.window).parent)!==A.m(q.window))A.Lw()
else A.L5()}},B={}
var w=[A,J,B]
var $={}
A.Ek.prototype={}
J.it.prototype={
P(a,b){return a===b},
gN(a){return A.eu(a)},
n(a){return"Instance of '"+A.iT(a)+"'"},
gad(a){return A.bm(A.EL(this))}}
J.iv.prototype={
n(a){return String(a)},
gN(a){return a?519018:218159},
gad(a){return A.bm(t.y)},
$iaj:1,
$iA:1}
J.fs.prototype={
P(a,b){return null==b},
n(a){return"null"},
gN(a){return 0},
$iaj:1,
$iaq:1}
J.ft.prototype={$ia2:1}
J.d3.prototype={
gN(a){return 0},
gad(a){return B.de},
n(a){return String(a)}}
J.iR.prototype={}
J.d9.prototype={}
J.cB.prototype={
n(a){var s=a[$.HD()]
if(s==null)s=a[$.kh()]
if(s==null)return this.iq(a)
return"JavaScript function for "+J.br(s)},
$icv:1}
J.el.prototype={
gN(a){return 0},
n(a){return String(a)}}
J.em.prototype={
gN(a){return 0},
n(a){return String(a)}}
J.O.prototype={
cn(a,b){return new A.ct(a,A.D(a).i("@<1>").F(b).i("ct<1,2>"))},
t(a,b){A.D(a).c.a(b)
a.$flags&1&&A.aC(a,29)
a.push(b)},
dF(a,b){var s
a.$flags&1&&A.aC(a,"removeAt",1)
s=a.length
if(b>=s)throw A.l(A.nk(b,null))
return a.splice(b,1)[0]},
kq(a,b,c){var s
A.D(a).c.a(c)
a.$flags&1&&A.aC(a,"insert",2)
s=a.length
if(b>s)throw A.l(A.nk(b,null))
a.splice(b,0,c)},
eQ(a,b,c){var s,r
A.D(a).i("q<1>").a(c)
a.$flags&1&&A.aC(a,"insertAll",2)
A.FV(b,0,a.length,"index")
if(!t.V.b(c))c=J.Ia(c)
s=J.at(c)
a.length=a.length+s
r=b+s
this.bt(a,r,a.length,a,b)
this.cR(a,b,r,c)},
hI(a){a.$flags&1&&A.aC(a,"removeLast",1)
if(a.length===0)throw A.l(A.kd(a,-1))
return a.pop()},
U(a,b){var s
a.$flags&1&&A.aC(a,"remove",1)
for(s=0;s<a.length;++s)if(J.j(a[s],b)){a.splice(s,1)
return!0}return!1},
bY(a,b){A.D(a).i("A(1)").a(b)
a.$flags&1&&A.aC(a,16)
this.ej(a,b,!0)},
l1(a,b){A.D(a).i("A(1)").a(b)
a.$flags&1&&A.aC(a,17)
this.ej(a,b,!1)},
ej(a,b,c){var s,r,q,p,o
A.D(a).i("A(1)").a(b)
s=[]
r=a.length
for(q=0;q<r;++q){p=a[q]
if(!b.$1(p)===c)s.push(p)
if(a.length!==r)throw A.l(A.ap(a))}o=s.length
if(o===r)return
this.sm(a,o)
for(q=0;q<s.length;++q)a[q]=s[q]},
u(a,b){var s
A.D(a).i("q<1>").a(b)
a.$flags&1&&A.aC(a,"addAll",2)
if(Array.isArray(b)){this.iF(a,b)
return}for(s=J.X(b);s.l();)a.push(s.gq())},
iF(a,b){var s,r
t.dG.a(b)
s=b.length
if(s===0)return
if(a===b)throw A.l(A.ap(a))
for(r=0;r<s;++r)a.push(b[r])},
a8(a){a.$flags&1&&A.aC(a,"clear","clear")
a.length=0},
ac(a,b){var s,r
A.D(a).i("~(1)").a(b)
s=a.length
for(r=0;r<s;++r){b.$1(a[r])
if(a.length!==s)throw A.l(A.ap(a))}},
b0(a,b,c){var s=A.D(a)
return new A.U(a,s.F(c).i("1(2)").a(b),s.i("@<1>").F(c).i("U<1,2>"))},
B(a,b){var s,r=A.bf(a.length,"",!1,t.N)
for(s=0;s<a.length;++s)this.j(r,s,A.a(a[s]))
return r.join(b)},
dz(a){return this.B(a,"")},
aK(a,b){return A.af(a,0,A.aD(b,"count",t.S),A.D(a).c)},
aE(a,b){return A.af(a,b,null,A.D(a).c)},
bX(a,b){var s,r,q
A.D(a).i("1(1,1)").a(b)
s=a.length
if(s===0)throw A.l(A.ag())
if(0>=s)return A.i(a,0)
r=a[0]
for(q=1;q<s;++q){r=b.$2(r,a[q])
if(s!==a.length)throw A.l(A.ap(a))}return r},
aC(a,b,c,d){var s,r,q
d.a(b)
A.D(a).F(d).i("1(1,2)").a(c)
s=a.length
for(r=b,q=0;q<s;++q){r=c.$2(r,a[q])
if(a.length!==s)throw A.l(A.ap(a))}return r},
a0(a,b){if(!(b>=0&&b<a.length))return A.i(a,b)
return a[b]},
b4(a,b,c){var s=a.length
if(b>s)throw A.l(A.an(b,0,s,"start",null))
if(c==null)c=s
else if(c<b||c>s)throw A.l(A.an(c,b,s,"end",null))
if(b===c)return A.c([],A.D(a))
return A.c(a.slice(b,c),A.D(a))},
c6(a,b){return this.b4(a,b,null)},
gC(a){if(a.length>0)return a[0]
throw A.l(A.ag())},
ga4(a){var s=a.length
if(s>0)return a[s-1]
throw A.l(A.ag())},
gdS(a){var s=a.length
if(s===1){if(0>=s)return A.i(a,0)
return a[0]}if(s===0)throw A.l(A.ag())
throw A.l(A.IG())},
bt(a,b,c,d,e){var s,r,q,p,o
A.D(a).i("q<1>").a(d)
a.$flags&2&&A.aC(a,5)
A.cH(b,c,a.length)
s=c-b
if(s===0)return
A.aG(e,"skipCount")
if(t.j.b(d)){r=d
q=e}else{r=J.fa(d,e).b3(0,!1)
q=0}p=J.aa(r)
if(q+s>p.gm(r))throw A.l(A.FC())
if(q<b)for(o=s-1;o>=0;--o)a[b+o]=p.h(r,q+o)
else for(o=0;o<s;++o)a[b+o]=p.h(r,q+o)},
cR(a,b,c,d){return this.bt(a,b,c,d,0)},
aA(a,b){var s,r
A.D(a).i("A(1)").a(b)
s=a.length
for(r=0;r<s;++r){if(b.$1(a[r]))return!0
if(a.length!==s)throw A.l(A.ap(a))}return!1},
eA(a,b){var s,r
A.D(a).i("A(1)").a(b)
s=a.length
for(r=0;r<s;++r){if(!b.$1(a[r]))return!1
if(a.length!==s)throw A.l(A.ap(a))}return!0},
aL(a,b){var s,r,q,p,o,n=A.D(a)
n.i("d(1,1)?").a(b)
a.$flags&2&&A.aC(a,"sort")
s=a.length
if(s<2)return
if(b==null)b=J.LB()
if(s===2){r=a[0]
q=a[1]
n=b.$2(r,q)
if(typeof n!=="number")return n.aS()
if(n>0){a[0]=q
a[1]=r}return}p=0
if(n.c.b(null))for(o=0;o<a.length;++o)if(a[o]===void 0){a[o]=null;++p}a.sort(A.e6(b,2))
if(p>0)this.jk(a,p)},
i8(a){return this.aL(a,null)},
jk(a,b){var s,r=a.length
for(;s=r-1,r>0;r=s)if(a[s]===null){a[s]=void 0;--b
if(b===0)break}},
aq(a,b){var s,r=a.length
if(0>=r)return-1
for(s=0;s<r;++s){if(!(s<a.length))return A.i(a,s)
if(J.j(a[s],b))return s}return-1},
p(a,b){var s
for(s=0;s<a.length;++s)if(J.j(a[s],b))return!0
return!1},
gL(a){return a.length===0},
gY(a){return a.length!==0},
n(a){return A.Ei(a,"[","]")},
b3(a,b){var s=A.D(a)
return b?A.c(a.slice(0),s):J.FD(a.slice(0),s.c)},
aX(a){return this.b3(a,!0)},
gD(a){return new J.bt(a,a.length,A.D(a).i("bt<1>"))},
gN(a){return A.eu(a)},
gm(a){return a.length},
sm(a,b){a.$flags&1&&A.aC(a,"set length","change the length of")
if(b<0)throw A.l(A.an(b,0,null,"newLength",null))
if(b>a.length)A.D(a).c.a(null)
a.length=b},
h(a,b){A.I(b)
if(!(b>=0&&b<a.length))throw A.l(A.kd(a,b))
return a[b]},
j(a,b,c){A.D(a).c.a(c)
a.$flags&2&&A.aC(a)
if(!(b>=0&&b<a.length))throw A.l(A.kd(a,b))
a[b]=c},
bS(a,b){var s
A.D(a).i("A(1)").a(b)
if(0>=a.length)return-1
for(s=0;s<a.length;++s)if(b.$1(a[s]))return s
return-1},
gad(a){return A.bm(A.D(a))},
$iaW:1,
$iN:1,
$iq:1,
$iF:1}
J.iu.prototype={
l5(a){var s,r,q
if(!Array.isArray(a))return null
s=a.$flags|0
if((s&4)!==0)r="const, "
else if((s&2)!==0)r="unmodifiable, "
else r=(s&1)!==0?"fixed, ":""
q="Instance of '"+A.iT(a)+"'"
if(r==="")return q
return q+" ("+r+"length: "+a.length+")"}}
J.mV.prototype={}
J.bt.prototype={
gq(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s,r=this,q=r.a,p=q.length
if(r.b!==p){q=A.o(q)
throw A.l(q)}s=r.c
if(s>=p){r.d=null
return!1}r.d=q[s]
r.c=s+1
return!0},
$ia5:1}
J.dE.prototype={
a9(a,b){var s
A.aJ(b)
if(a<b)return-1
else if(a>b)return 1
else if(a===b){if(a===0){s=this.gcC(b)
if(this.gcC(a)===s)return 0
if(this.gcC(a))return-1
return 1}return 0}else if(isNaN(a)){if(isNaN(b))return 0
return 1}else return-1},
gcC(a){return a===0?1/a<0:a<0},
aj(a){var s
if(a>=-2147483648&&a<=2147483647)return a|0
if(isFinite(a)){s=a<0?Math.ceil(a):Math.floor(a)
return s+0}throw A.l(A.al(""+a+".toInt()"))},
hn(a){var s,r
if(a>=0){if(a<=2147483647){s=a|0
return a===s?s:s+1}}else if(a>=-2147483648)return a|0
r=Math.ceil(a)
if(isFinite(r))return r
throw A.l(A.al(""+a+".ceil()"))},
bR(a){var s,r
if(a>=0){if(a<=2147483647)return a|0}else if(a>=-2147483648){s=a|0
return a===s?s:s-1}r=Math.floor(a)
if(isFinite(r))return r
throw A.l(A.al(""+a+".floor()"))},
ar(a){if(a>0){if(a!==1/0)return Math.round(a)}else if(a>-1/0)return 0-Math.round(0-a)
throw A.l(A.al(""+a+".round()"))},
b2(a){if(a<0)return-Math.round(-a)
else return Math.round(a)},
au(a,b,c){if(B.e.a9(b,c)>0)throw A.l(A.f0(b))
if(this.a9(a,b)<0)return b
if(this.a9(a,c)>0)return c
return a},
ak(a,b){var s
if(b>20)throw A.l(A.an(b,0,20,"fractionDigits",null))
s=a.toFixed(b)
if(a===0&&this.gcC(a))return"-"+s
return s},
l3(a,b){var s
if(b<1||b>21)throw A.l(A.an(b,1,21,"precision",null))
s=a.toPrecision(b)
if(a===0&&this.gcC(a))return"-"+s
return s},
n(a){if(a===0&&1/a<0)return"-0.0"
else return""+a},
gN(a){var s,r,q,p,o=a|0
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
iy(a,b){if((a|0)===a)if(b>=1||b<-1)return a/b|0
return this.h2(a,b)},
a3(a,b){return(a|0)===a?a/b|0:this.h2(a,b)},
h2(a,b){var s=a/b
if(s>=-2147483648&&s<=2147483647)return s|0
if(s>0){if(s!==1/0)return Math.floor(s)}else if(s>-1/0)return Math.ceil(s)
throw A.l(A.al("Result of truncating division is "+A.a(s)+": "+A.a(a)+" ~/ "+b))},
cj(a,b){var s
if(a>0)s=this.h_(a,b)
else{s=b>31?31:b
s=a>>s>>>0}return s},
jp(a,b){if(0>b)throw A.l(A.f0(b))
return this.h_(a,b)},
h_(a,b){return b>31?0:a>>>b},
gad(a){return A.bm(t.n)},
$iay:1,
$iK:1,
$iab:1}
J.fr.prototype={
gad(a){return A.bm(t.S)},
$iaj:1,
$id:1}
J.iw.prototype={
gad(a){return A.bm(t.c)},
$iaj:1}
J.cA.prototype={
dd(a,b,c){var s=b.length
if(c>s)throw A.l(A.an(c,0,s,null,null))
return new A.k1(b,a,c)},
aW(a,b){return this.dd(a,b,0)},
bm(a,b,c){var s,r,q,p,o=null
if(c<0||c>b.length)throw A.l(A.an(c,0,b.length,o,o))
s=a.length
r=b.length
if(c+s>r)return o
for(q=0;q<s;++q){p=c+q
if(!(p>=0&&p<r))return A.i(b,p)
if(b.charCodeAt(p)!==a.charCodeAt(q))return o}return new A.cO(c,a)},
aB(a,b){var s=b.length,r=a.length
if(s>r)return!1
return b===this.M(a,r-s)},
X(a,b,c){A.FV(0,0,a.length,"startIndex")
return A.f8(a,b,c,0)},
aw(a,b){var s
if(typeof b=="string")return A.c(a.split(b),t.s)
else{if(b instanceof A.ca){s=b.e
s=!(s==null?b.e=b.iS():s)}else s=!1
if(s)return A.c(a.split(b.b),t.s)
else return this.iY(a,b)}},
bp(a,b,c,d){var s=A.cH(b,c,a.length)
return A.F7(a,b,s,d)},
iY(a,b){var s,r,q,p,o,n,m=A.c([],t.s)
for(s=J.km(b,a),s=s.gD(s),r=0,q=1;s.l();){p=s.gq()
o=p.gK()
n=p.gH()
q=n-o
if(q===0&&r===o)continue
B.b.t(m,this.A(a,r,o))
r=n}if(r<a.length||q>0)B.b.t(m,this.M(a,r))
return m},
a2(a,b,c){var s
t.m4.a(b)
if(c<0||c>a.length)throw A.l(A.an(c,0,a.length,null,null))
if(typeof b=="string"){s=c+b.length
if(s>a.length)return!1
return b===a.substring(c,s)}return J.Fj(b,a,c)!=null},
E(a,b){return this.a2(a,b,0)},
A(a,b,c){A.dh(c)
return a.substring(b,A.cH(b,c,a.length))},
M(a,b){return this.A(a,b,null)},
v(a){var s,r,q,p=a.trim(),o=p.length
if(o===0)return p
if(0>=o)return A.i(p,0)
if(p.charCodeAt(0)===133){s=J.FF(p,1)
if(s===o)return""}else s=0
r=o-1
if(!(r>=0))return A.i(p,r)
q=p.charCodeAt(r)===133?J.FG(p,r):o
if(s===0&&q===o)return p
return p.substring(s,q)},
bq(a){var s=a.trimStart(),r=s.length
if(r===0)return s
if(0>=r)return A.i(s,0)
if(s.charCodeAt(0)!==133)return s
return s.substring(J.FF(s,1))},
l4(a){var s,r=a.trimEnd(),q=r.length
if(q===0)return r
s=q-1
if(!(s>=0))return A.i(r,s)
if(r.charCodeAt(s)!==133)return r
return r.substring(0,J.FG(r,s))},
aT(a,b){var s,r
if(0>=b)return""
if(b===1||a.length===0)return a
if(b!==b>>>0)throw A.l(B.b5)
for(s=a,r="";;){if((b&1)===1)r=s+r
b=b>>>1
if(b===0)break
s+=s}return r},
bo(a,b,c){var s=b-a.length
if(s<=0)return a
return this.aT(c,s)+a},
kN(a,b){var s=b-a.length
if(s<=0)return a
return a+this.aT(" ",s)},
b_(a,b,c){var s,r,q,p
if(c<0||c>a.length)throw A.l(A.an(c,0,a.length,null,null))
if(typeof b=="string")return a.indexOf(b,c)
if(b instanceof A.ca){s=b.eb(a,c)
return s==null?-1:s.b.index}for(r=a.length,q=J.hQ(b),p=c;p<=r;++p)if(q.bm(b,a,p)!=null)return p
return-1},
aq(a,b){return this.b_(a,b,0)},
dC(a,b,c){var s,r
if(c==null)c=a.length
else if(c<0||c>a.length)throw A.l(A.an(c,0,a.length,null,null))
s=b.length
r=a.length
if(c+s>r)c=r-s
return a.lastIndexOf(b,c)},
bU(a,b){return this.dC(a,b,null)},
p(a,b){return A.Nc(a,b,0)},
a9(a,b){var s
A.n(b)
if(a===b)s=0
else s=a<b?-1:1
return s},
n(a){return a},
gN(a){var s,r,q
for(s=a.length,r=0,q=0;q<s;++q){r=r+a.charCodeAt(q)&536870911
r=r+((r&524287)<<10)&536870911
r^=r>>6}r=r+((r&67108863)<<3)&536870911
r^=r>>11
return r+((r&16383)<<15)&536870911},
gad(a){return A.bm(t.N)},
gm(a){return a.length},
$iaW:1,
$iaj:1,
$iay:1,
$iet:1,
$ib:1}
A.db.prototype={
gD(a){return new A.ff(J.X(this.gaV()),A.z(this).i("ff<1,2>"))},
gm(a){return J.at(this.gaV())},
gL(a){return J.cZ(this.gaV())},
gY(a){return J.cr(this.gaV())},
aE(a,b){var s=A.z(this)
return A.m5(J.fa(this.gaV(),b),s.c,s.y[1])},
aK(a,b){var s=A.z(this)
return A.m5(J.E9(this.gaV(),b),s.c,s.y[1])},
a0(a,b){return A.z(this).y[1].a(J.hV(this.gaV(),b))},
gC(a){return A.z(this).y[1].a(J.kn(this.gaV()))},
p(a,b){return J.E6(this.gaV(),b)},
n(a){return J.br(this.gaV())}}
A.ff.prototype={
l(){return this.a.l()},
gq(){return this.$ti.y[1].a(this.a.gq())},
$ia5:1}
A.dq.prototype={
gaV(){return this.a}}
A.h6.prototype={$iN:1}
A.h3.prototype={
h(a,b){return this.$ti.y[1].a(J.V(this.a,A.I(b)))},
j(a,b,c){var s=this.$ti
J.ax(this.a,b,s.c.a(s.y[1].a(c)))},
sm(a,b){J.I8(this.a,b)},
t(a,b){var s=this.$ti
J.f9(this.a,s.c.a(s.y[1].a(b)))},
aL(a,b){var s
this.$ti.i("d(2,2)?").a(b)
s=b==null?null:new A.oz(this,b)
J.Fk(this.a,s)},
$iN:1,
$iF:1}
A.oz.prototype={
$2(a,b){var s=this.a.$ti,r=s.c
r.a(a)
r.a(b)
s=s.y[1]
return this.b.$2(s.a(a),s.a(b))},
$S(){return this.a.$ti.i("d(1,1)")}}
A.ct.prototype={
cn(a,b){return new A.ct(this.a,this.$ti.i("@<1>").F(b).i("ct<1,2>"))},
gaV(){return this.a}}
A.dr.prototype={
J(a,b,c){return new A.dr(this.a,this.$ti.i("@<1,2>").F(b).F(c).i("dr<1,2,3,4>"))},
T(a){return this.a.T(a)},
h(a,b){return this.$ti.i("4?").a(this.a.h(0,b))},
j(a,b,c){var s=this.$ti
s.y[2].a(b)
s.y[3].a(c)
this.a.j(0,s.c.a(b),s.y[1].a(c))},
U(a,b){return this.$ti.i("4?").a(this.a.U(0,b))},
ac(a,b){this.a.ac(0,new A.m7(this,this.$ti.i("~(3,4)").a(b)))},
gaa(){var s=this.$ti
return A.m5(this.a.gaa(),s.c,s.y[2])},
gm(a){var s=this.a
return s.gm(s)},
gL(a){var s=this.a
return s.gL(s)},
gY(a){var s=this.a
return s.gY(s)},
gag(){return this.a.gag().b0(0,new A.m6(this),this.$ti.i("W<3,4>"))}}
A.m7.prototype={
$2(a,b){var s=this.a.$ti
s.c.a(a)
s.y[1].a(b)
this.b.$2(s.y[2].a(a),s.y[3].a(b))},
$S(){return this.a.$ti.i("~(1,2)")}}
A.m6.prototype={
$1(a){var s=this.a.$ti
s.i("W<1,2>").a(a)
return new A.W(s.y[2].a(a.a),s.y[3].a(a.b),s.i("W<3,4>"))},
$S(){return this.a.$ti.i("W<3,4>(W<1,2>)")}}
A.d2.prototype={
n(a){return"LateInitializationError: "+this.a}}
A.bS.prototype={
gm(a){return this.a.length},
h(a,b){var s
A.I(b)
s=this.a
if(!(b>=0&&b<s.length))return A.i(s,b)
return s.charCodeAt(b)}}
A.DH.prototype={
$0(){return A.mq(null,t.H)},
$S:1}
A.np.prototype={}
A.N.prototype={}
A.P.prototype={
gD(a){var s=this
return new A.S(s,s.gm(s),A.z(s).i("S<P.E>"))},
gL(a){return this.gm(this)===0},
gC(a){if(this.gm(this)===0)throw A.l(A.ag())
return this.a0(0,0)},
p(a,b){var s,r=this,q=r.gm(r)
for(s=0;s<q;++s){if(J.j(r.a0(0,s),b))return!0
if(q!==r.gm(r))throw A.l(A.ap(r))}return!1},
kh(a,b){var s,r,q,p=this
A.z(p).i("A(P.E)").a(b)
s=p.gm(p)
for(r=0;r<s;++r){q=p.a0(0,r)
if(b.$1(q))return q
if(s!==p.gm(p))throw A.l(A.ap(p))}throw A.l(A.ag())},
B(a,b){var s,r,q,p=this,o=p.gm(p)
if(b.length!==0){if(o===0)return""
s=A.a(p.a0(0,0))
if(o!==p.gm(p))throw A.l(A.ap(p))
for(r=s,q=1;q<o;++q){r=r+b+A.a(p.a0(0,q))
if(o!==p.gm(p))throw A.l(A.ap(p))}return r.charCodeAt(0)==0?r:r}else{for(q=0,r="";q<o;++q){r+=A.a(p.a0(0,q))
if(o!==p.gm(p))throw A.l(A.ap(p))}return r.charCodeAt(0)==0?r:r}},
dz(a){return this.B(0,"")},
b0(a,b,c){var s=A.z(this)
return new A.U(this,s.F(c).i("1(P.E)").a(b),s.i("@<P.E>").F(c).i("U<1,2>"))},
bX(a,b){var s,r,q,p=this
A.z(p).i("P.E(P.E,P.E)").a(b)
s=p.gm(p)
if(s===0)throw A.l(A.ag())
r=p.a0(0,0)
for(q=1;q<s;++q){r=b.$2(r,p.a0(0,q))
if(s!==p.gm(p))throw A.l(A.ap(p))}return r},
aC(a,b,c,d){var s,r,q,p=this
d.a(b)
A.z(p).F(d).i("1(1,P.E)").a(c)
s=p.gm(p)
for(r=b,q=0;q<s;++q){r=c.$2(r,p.a0(0,q))
if(s!==p.gm(p))throw A.l(A.ap(p))}return r},
aE(a,b){return A.af(this,b,null,A.z(this).i("P.E"))},
aK(a,b){return A.af(this,0,A.aD(b,"count",t.S),A.z(this).i("P.E"))},
b3(a,b){var s=A.z(this).i("P.E")
if(b)s=A.R(this,s)
else{s=A.R(this,s)
s.$flags=1
s=s}return s}}
A.c_.prototype={
dY(a,b,c,d){var s,r=this.b
A.aG(r,"start")
s=this.c
if(s!=null){A.aG(s,"end")
if(r>s)throw A.l(A.an(r,0,s,"start",null))}},
giZ(){var s=J.at(this.a),r=this.c
if(r==null||r>s)return s
return r},
gjr(){var s=J.at(this.a),r=this.b
if(r>s)return s
return r},
gm(a){var s,r=J.at(this.a),q=this.b
if(q>=r)return 0
s=this.c
if(s==null||s>=r)return r-q
return s-q},
a0(a,b){var s=this,r=s.gjr()+b
if(b<0||r>=s.giZ())throw A.l(A.mP(b,s.gm(0),s,"index"))
return J.hV(s.a,r)},
aE(a,b){var s,r,q=this
A.aG(b,"count")
s=q.b+b
r=q.c
if(r!=null&&s>=r)return new A.dA(q.$ti.i("dA<1>"))
return A.af(q.a,s,r,q.$ti.c)},
aK(a,b){var s,r,q,p=this
A.aG(b,"count")
s=p.c
r=p.b
q=r+b
if(s==null)return A.af(p.a,r,q,p.$ti.c)
else{if(s<q)return p
return A.af(p.a,r,q,p.$ti.c)}},
b3(a,b){var s,r,q,p=this,o=p.b,n=p.a,m=J.aa(n),l=m.gm(n),k=p.c
if(k!=null&&k<l)l=k
s=l-o
if(s<=0){n=p.$ti.c
return b?J.mU(0,n):J.mT(0,n)}r=A.bf(s,m.a0(n,o),b,p.$ti.c)
for(q=1;q<s;++q){B.b.j(r,q,m.a0(n,o+q))
if(m.gm(n)<l)throw A.l(A.ap(p))}return r},
aX(a){return this.b3(0,!0)}}
A.S.prototype={
gq(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s,r=this,q=r.a,p=J.aa(q),o=p.gm(q)
if(r.b!==o)throw A.l(A.ap(q))
s=r.c
if(s>=o){r.d=null
return!1}r.d=p.a0(q,s);++r.c
return!0},
$ia5:1}
A.bX.prototype={
gD(a){return new A.fA(J.X(this.a),this.b,A.z(this).i("fA<1,2>"))},
gm(a){return J.at(this.a)},
gL(a){return J.cZ(this.a)},
gC(a){return this.b.$1(J.kn(this.a))},
a0(a,b){return this.b.$1(J.hV(this.a,b))}}
A.dz.prototype={$iN:1}
A.fA.prototype={
l(){var s=this,r=s.b
if(r.l()){s.a=s.c.$1(r.gq())
return!0}s.a=null
return!1},
gq(){var s=this.a
return s==null?this.$ti.y[1].a(s):s},
$ia5:1}
A.U.prototype={
gm(a){return J.at(this.a)},
a0(a,b){return this.b.$1(J.hV(this.a,b))}}
A.y.prototype={
gD(a){return new A.cS(J.X(this.a),this.b,this.$ti.i("cS<1>"))},
b0(a,b,c){var s=this.$ti
return new A.bX(this,s.F(c).i("1(2)").a(b),s.i("@<1>").F(c).i("bX<1,2>"))}}
A.cS.prototype={
l(){var s,r
for(s=this.a,r=this.b;s.l();)if(r.$1(s.gq()))return!0
return!1},
gq(){return this.a.gq()},
$ia5:1}
A.dB.prototype={
gD(a){return new A.fp(J.X(this.a),this.b,B.al,this.$ti.i("fp<1,2>"))}}
A.fp.prototype={
gq(){var s=this.d
return s==null?this.$ti.y[1].a(s):s},
l(){var s,r,q=this,p=q.c
if(p==null)return!1
for(s=q.a,r=q.b;!p.l();){q.d=null
if(s.l()){q.c=null
p=J.X(r.$1(s.gq()))
q.c=p}else return!1}q.d=q.c.gq()
return!0},
$ia5:1}
A.dQ.prototype={
gD(a){var s=this.a
return new A.dR(s.gD(s),this.b,A.z(this).i("dR<1>"))}}
A.fm.prototype={
gm(a){var s=this.a,r=s.gm(s)
s=this.b
if(r>s)return s
return r},
$iN:1}
A.dR.prototype={
l(){if(--this.b>=0)return this.a.l()
this.b=-1
return!1},
gq(){if(this.b<0){this.$ti.c.a(null)
return null}return this.a.gq()},
$ia5:1}
A.cK.prototype={
aE(a,b){A.d_(b,"count",t.S)
A.aG(b,"count")
return new A.cK(this.a,this.b+b,A.z(this).i("cK<1>"))},
gD(a){var s=this.a
return new A.fR(s.gD(s),this.b,A.z(this).i("fR<1>"))}}
A.ei.prototype={
gm(a){var s=this.a,r=s.gm(s)-this.b
if(r>=0)return r
return 0},
aE(a,b){A.d_(b,"count",t.S)
A.aG(b,"count")
return new A.ei(this.a,this.b+b,this.$ti)},
$iN:1}
A.fR.prototype={
l(){var s,r
for(s=this.a,r=0;r<this.b;++r)s.l()
this.b=0
return s.l()},
gq(){return this.a.gq()},
$ia5:1}
A.dA.prototype={
gD(a){return B.al},
gL(a){return!0},
gm(a){return 0},
gC(a){throw A.l(A.ag())},
a0(a,b){throw A.l(A.an(b,0,0,"index",null))},
p(a,b){return!1},
b0(a,b,c){this.$ti.F(c).i("1(2)").a(b)
return new A.dA(c.i("dA<0>"))},
aE(a,b){A.aG(b,"count")
return this},
aK(a,b){A.aG(b,"count")
return this},
b3(a,b){var s=this.$ti.c
return b?J.mU(0,s):J.mT(0,s)}}
A.fn.prototype={
l(){return!1},
gq(){throw A.l(A.ag())},
$ia5:1}
A.fZ.prototype={
gD(a){return new A.h_(J.X(this.a),this.$ti.i("h_<1>"))}}
A.h_.prototype={
l(){var s,r
for(s=this.a,r=this.$ti.c;s.l();)if(r.b(s.gq()))return!0
return!1},
gq(){return this.$ti.c.a(this.a.gq())},
$ia5:1}
A.dJ.prototype={
gec(){var s,r,q,p
for(s=this.a,r=s.length,q=0;q<r;++q){p=s[q]
if(p!=null)return p}return null},
gL(a){return this.gec()==null},
gY(a){return this.gec()!=null},
gC(a){var s=this.gec()
return s==null?A.Z(A.ag()):s},
gD(a){var s=this.a
return new A.fG(new J.bt(s,s.length,A.D(s).i("bt<1>")),this.$ti.i("fG<1>"))}}
A.fG.prototype={
l(){var s,r,q
this.b=null
for(s=this.a,r=s.$ti.c;s.l();){q=s.d
if(q==null)q=r.a(q)
if(q!=null){this.b=q
return!0}}return!1},
gq(){var s=this.b
return s==null?A.Z(A.ag()):s},
$ia5:1}
A.bV.prototype={
gm(a){return J.at(this.a)},
gL(a){return J.cZ(this.a)},
gY(a){return J.cr(this.a)},
gC(a){return new A.C(this.b,J.kn(this.a))},
a0(a,b){return new A.C(b+this.b,J.hV(this.a,b))},
p(a,b){return!1},
aK(a,b){A.d_(b,"count",t.S)
A.aG(b,"count")
return new A.bV(J.E9(this.a,b),this.b,A.z(this).i("bV<1>"))},
aE(a,b){A.d_(b,"count",t.S)
A.aG(b,"count")
return new A.bV(J.fa(this.a,b),b+this.b,A.z(this).i("bV<1>"))},
gD(a){return new A.a6(J.X(this.a),this.b,A.z(this).i("a6<1>"))}}
A.dy.prototype={
p(a,b){return!1},
aK(a,b){A.d_(b,"count",t.S)
A.aG(b,"count")
return new A.dy(J.E9(this.a,b),this.b,this.$ti)},
aE(a,b){A.d_(b,"count",t.S)
A.aG(b,"count")
return new A.dy(J.fa(this.a,b),this.b+b,this.$ti)},
$iN:1}
A.a6.prototype={
l(){if(++this.c>=0&&this.a.l())return!0
this.c=-2
return!1},
gq(){var s=this.c
return s>=0?new A.C(this.b+s,this.a.gq()):A.Z(A.ag())},
$ia5:1}
A.av.prototype={
sm(a,b){throw A.l(A.al("Cannot change the length of a fixed-length list"))},
t(a,b){A.aM(a).i("av.E").a(b)
throw A.l(A.al("Cannot add to a fixed-length list"))}}
A.cf.prototype={
j(a,b,c){A.z(this).i("cf.E").a(c)
throw A.l(A.al("Cannot modify an unmodifiable list"))},
sm(a,b){throw A.l(A.al("Cannot change the length of an unmodifiable list"))},
t(a,b){A.z(this).i("cf.E").a(b)
throw A.l(A.al("Cannot add to an unmodifiable list"))},
aL(a,b){A.z(this).i("d(cf.E,cf.E)?").a(b)
throw A.l(A.al("Cannot modify an unmodifiable list"))}}
A.eB.prototype={}
A.cI.prototype={
gm(a){return J.at(this.a)},
a0(a,b){var s=this.a,r=J.aa(s)
return r.a0(s,r.gm(s)-1-b)}}
A.fV.prototype={
gN(a){var s=this._hashCode
if(s!=null)return s
s=664597*B.a.gN(this.a)&536870911
this._hashCode=s
return s},
n(a){return'Symbol("'+A.Jb(this)+'")'},
P(a,b){if(b==null)return!1
return b instanceof A.fV&&this.a===b.a}}
A.hM.prototype={}
A.C.prototype={$r:"+(1,2)",$s:1}
A.as.prototype={$r:"+(1,2,3)",$s:3}
A.eQ.prototype={$r:"+cursor,n,text(1,2,3)",$s:4}
A.eR.prototype={$r:"+text,values,why(1,2,3)",$s:5}
A.ck.prototype={$r:"+(1,2,3,4)",$s:6}
A.eS.prototype={$r:"+cursor,item,name,text(1,2,3,4)",$s:7}
A.cl.prototype={$r:"+file,how,key,values(1,2,3,4)",$s:8}
A.df.prototype={$r:"+header,name,range,sheet(1,2,3,4)",$s:9}
A.ht.prototype={$r:"+item,name,text,why(1,2,3,4)",$s:10}
A.eh.prototype={
J(a,b,c){var s=A.z(this)
return A.FL(this,s.c,s.y[1],b,c)},
gL(a){return this.gm(this)===0},
gY(a){return this.gm(this)!==0},
n(a){return A.n4(this)},
j(a,b,c){var s=A.z(this)
s.c.a(b)
s.y[1].a(c)
A.Fw()},
U(a,b){A.Fw()},
gag(){return new A.cm(this.kd(),A.z(this).i("cm<W<1,2>>"))},
kd(){var s=this
return function(){var r=0,q=1,p=[],o,n,m,l,k
return function $async$gag(a,b,c){if(b===1){p.push(c)
r=q}for(;;)switch(r){case 0:o=s.gaa(),o=o.gD(o),n=A.z(s),m=n.y[1],n=n.i("W<1,2>")
case 2:if(!o.l()){r=3
break}l=o.gq()
k=s.h(0,l)
r=4
return a.b=new A.W(l,k==null?m.a(k):k,n),1
case 4:r=2
break
case 3:return 0
case 1:return a.c=p.at(-1),3}}}},
$iB:1}
A.a9.prototype={
gm(a){return this.b.length},
gfL(){var s=this.$keys
if(s==null){s=Object.keys(this.a)
this.$keys=s}return s},
T(a){if(typeof a!="string")return!1
if("__proto__"===a)return!1
return this.a.hasOwnProperty(a)},
h(a,b){if(!this.T(b))return null
return this.b[this.a[b]]},
ac(a,b){var s,r,q,p
this.$ti.i("~(1,2)").a(b)
s=this.gfL()
r=this.b
for(q=s.length,p=0;p<q;++p)b.$2(s[p],r[p])},
gaa(){return new A.hh(this.gfL(),this.$ti.i("hh<1>"))}}
A.hh.prototype={
gm(a){return this.a.length},
gL(a){return 0===this.a.length},
gY(a){return 0!==this.a.length},
gD(a){var s=this.a
return new A.e1(s,s.length,this.$ti.i("e1<1>"))}}
A.e1.prototype={
gq(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s=this,r=s.c
if(r>=s.b){s.d=null
return!1}s.d=s.a[r]
s.c=r+1
return!0},
$ia5:1}
A.cw.prototype={
cb(){var s=this,r=s.$map
if(r==null){r=new A.fu(s.$ti.i("fu<1,2>"))
A.Hg(s.a,r)
s.$map=r}return r},
T(a){return this.cb().T(a)},
h(a,b){return this.cb().h(0,b)},
ac(a,b){this.$ti.i("~(1,2)").a(b)
this.cb().ac(0,b)},
gaa(){var s=this.cb()
return new A.aX(s,A.z(s).i("aX<1>"))},
gm(a){return this.cb().a}}
A.fj.prototype={
t(a,b){A.z(this).c.a(b)
A.Iw()}}
A.du.prototype={
gm(a){return this.b},
gL(a){return this.b===0},
gY(a){return this.b!==0},
gD(a){var s,r=this,q=r.$keys
if(q==null){q=Object.keys(r.a)
r.$keys=q}s=q
return new A.e1(s,s.length,r.$ti.i("e1<1>"))},
p(a,b){if(typeof b!="string")return!1
if("__proto__"===b)return!1
return this.a.hasOwnProperty(b)}}
A.is.prototype={
P(a,b){if(b==null)return!1
return b instanceof A.cz&&this.a.P(0,b.a)&&A.EZ(this)===A.EZ(b)},
gN(a){return A.cE(this.a,A.EZ(this),B.p,B.p)},
n(a){var s=B.b.B([A.bm(this.$ti.c)],", ")
return this.a.n(0)+" with "+("<"+s+">")}}
A.cz.prototype={
$2(a,b){return this.a.$1$2(a,b,this.$ti.y[0])},
$S(){return A.MZ(A.kc(this.a),this.$ti)}}
A.ni.prototype={
$0(){return B.f.bR(1000*this.a.now())},
$S:20}
A.fO.prototype={}
A.nz.prototype={
b1(a){var s,r,q=this,p=new RegExp(q.a).exec(a)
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
A.fH.prototype={
n(a){return"Null check operator used on a null value"}}
A.ix.prototype={
n(a){var s,r=this,q="NoSuchMethodError: method not found: '",p=r.b
if(p==null)return"NoSuchMethodError: "+r.a
s=r.c
if(s==null)return q+p+"' ("+r.a+")"
return q+p+"' on '"+s+"' ("+r.a+")"}}
A.jg.prototype={
n(a){var s=this.a
return s.length===0?"Error":"Error: "+s}}
A.iN.prototype={
n(a){return"Throw of null ('"+(this.a===null?"null":"undefined")+"' from JavaScript)"},
$iaQ:1}
A.fo.prototype={}
A.hx.prototype={
n(a){var s,r=this.b
if(r!=null)return r
r=this.a
s=r!==null&&typeof r==="object"?r.stack:null
return this.b=s==null?"":s},
$ibo:1}
A.bc.prototype={
n(a){var s=this.constructor,r=s==null?null:s.name
return"Closure '"+A.Hy(r==null?"unknown":r)+"'"},
gad(a){var s=A.kc(this)
return A.bm(s==null?A.aM(this):s)},
$icv:1,
glf(){return this},
$C:"$1",
$R:1,
$D:null}
A.i8.prototype={$C:"$0",$R:0}
A.i9.prototype={$C:"$2",$R:2}
A.jd.prototype={}
A.j7.prototype={
n(a){var s=this.$static_name
if(s==null)return"Closure of unknown static method"
return"Closure '"+A.Hy(s)+"'"}}
A.ee.prototype={
P(a,b){if(b==null)return!1
if(this===b)return!0
if(!(b instanceof A.ee))return!1
return this.$_target===b.$_target&&this.a===b.a},
gN(a){return(A.dk(this.a)^A.eu(this.$_target))>>>0},
n(a){return"Closure '"+this.$_name+"' of "+("Instance of '"+A.iT(this.a)+"'")}}
A.iY.prototype={
n(a){return"RuntimeError: "+this.a}}
A.be.prototype={
gm(a){return this.a},
gL(a){return this.a===0},
gY(a){return this.a!==0},
gaa(){return new A.aX(this,A.z(this).i("aX<1>"))},
gag(){return new A.aH(this,A.z(this).i("aH<1,2>"))},
T(a){var s,r
if(typeof a=="string"){s=this.b
if(s==null)return!1
return s[a]!=null}else if(typeof a=="number"&&(a&0x3fffffff)===a){r=this.c
if(r==null)return!1
return r[a]!=null}else return this.hx(a)},
hx(a){var s=this.d
if(s==null)return!1
return this.bE(this.fH(s,a),a)>=0},
u(a,b){A.z(this).i("B<1,2>").a(b).ac(0,new A.mW(this))},
h(a,b){var s,r,q,p,o=null
if(typeof b=="string"){s=this.b
if(s==null)return o
r=s[b]
q=r==null?o:r.b
return q}else if(typeof b=="number"&&(b&0x3fffffff)===b){p=this.c
if(p==null)return o
r=p[b]
q=r==null?o:r.b
return q}else return this.hy(b)},
hy(a){var s,r,q=this.d
if(q==null)return null
s=this.fH(q,a)
r=this.bE(s,a)
if(r<0)return null
return s[r].b},
j(a,b,c){var s,r,q=this,p=A.z(q)
p.c.a(b)
p.y[1].a(c)
if(typeof b=="string"){s=q.b
q.fj(s==null?q.b=q.ef():s,b,c)}else if(typeof b=="number"&&(b&0x3fffffff)===b){r=q.c
q.fj(r==null?q.c=q.ef():r,b,c)}else q.hA(b,c)},
hA(a,b){var s,r,q,p,o=this,n=A.z(o)
n.c.a(a)
n.y[1].a(b)
s=o.d
if(s==null)s=o.d=o.ef()
r=o.bT(a)
q=s[r]
if(q==null)s[r]=[o.eg(a,b)]
else{p=o.bE(q,a)
if(p>=0)q[p].b=b
else q.push(o.eg(a,b))}},
hH(a,b){var s,r,q=this,p=A.z(q)
p.c.a(a)
p.i("2()").a(b)
if(q.T(a)){s=q.h(0,a)
return s==null?p.y[1].a(s):s}r=b.$0()
q.j(0,a,r)
return r},
U(a,b){var s=this
if(typeof b=="string")return s.fh(s.b,b)
else if(typeof b=="number"&&(b&0x3fffffff)===b)return s.fh(s.c,b)
else return s.hz(b)},
hz(a){var s,r,q,p,o=this,n=o.d
if(n==null)return null
s=o.bT(a)
r=n[s]
q=o.bE(r,a)
if(q<0)return null
p=r.splice(q,1)[0]
o.fi(p)
if(r.length===0)delete n[s]
return p.b},
a8(a){var s=this
if(s.a>0){s.b=s.c=s.d=s.e=s.f=null
s.a=0
s.ee()}},
ac(a,b){var s,r,q=this
A.z(q).i("~(1,2)").a(b)
s=q.e
r=q.r
while(s!=null){b.$2(s.a,s.b)
if(r!==q.r)throw A.l(A.ap(q))
s=s.c}},
fj(a,b,c){var s,r=A.z(this)
r.c.a(b)
r.y[1].a(c)
s=a[b]
if(s==null)a[b]=this.eg(b,c)
else s.b=c},
fh(a,b){var s
if(a==null)return null
s=a[b]
if(s==null)return null
this.fi(s)
delete a[b]
return s.b},
ee(){this.r=this.r+1&1073741823},
eg(a,b){var s=this,r=A.z(s),q=new A.n0(r.c.a(a),r.y[1].a(b))
if(s.e==null)s.e=s.f=q
else{r=s.f
r.toString
q.d=r
s.f=r.c=q}++s.a
s.ee()
return q},
fi(a){var s=this,r=a.d,q=a.c
if(r==null)s.e=q
else r.c=q
if(q==null)s.f=r
else q.d=r;--s.a
s.ee()},
bT(a){return J.b8(a)&1073741823},
fH(a,b){return a[this.bT(b)]},
bE(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r].a,b))return r
return-1},
n(a){return A.n4(this)},
ef(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
$iiC:1}
A.mW.prototype={
$2(a,b){var s=this.a,r=A.z(s)
s.j(0,r.c.a(a),r.y[1].a(b))},
$S(){return A.z(this.a).i("~(1,2)")}}
A.n0.prototype={}
A.aX.prototype={
gm(a){return this.a.a},
gL(a){return this.a.a===0},
gD(a){var s=this.a
return new A.dG(s,s.r,s.e,this.$ti.i("dG<1>"))},
p(a,b){return this.a.T(b)}}
A.dG.prototype={
gq(){return this.d},
l(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.l(A.ap(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=s.a
r.c=s.c
return!0}},
$ia5:1}
A.bW.prototype={
gm(a){return this.a.a},
gL(a){return this.a.a===0},
gD(a){var s=this.a
return new A.bw(s,s.r,s.e,this.$ti.i("bw<1>"))}}
A.bw.prototype={
gq(){return this.d},
l(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.l(A.ap(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=s.b
r.c=s.c
return!0}},
$ia5:1}
A.aH.prototype={
gm(a){return this.a.a},
gL(a){return this.a.a===0},
gD(a){var s=this.a
return new A.dF(s,s.r,s.e,this.$ti.i("dF<1,2>"))}}
A.dF.prototype={
gq(){var s=this.d
s.toString
return s},
l(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.l(A.ap(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=new A.W(s.a,s.b,r.$ti.i("W<1,2>"))
r.c=s.c
return!0}},
$ia5:1}
A.fv.prototype={
bT(a){return A.dk(a)&1073741823},
bE(a,b){var s,r,q
if(a==null)return-1
s=a.length
for(r=0;r<s;++r){q=a[r].a
if(q==null?b==null:q===b)return r}return-1}}
A.fu.prototype={
bT(a){return A.Mx(a)&1073741823},
bE(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r].a,b))return r
return-1}}
A.DA.prototype={
$1(a){return this.a(a)},
$S:40}
A.DB.prototype={
$2(a,b){return this.a(a,b)},
$S:92}
A.DC.prototype={
$1(a){return this.a(A.n(a))},
$S:97}
A.aU.prototype={
gad(a){return A.bm(this.fI())},
fI(){return A.MJ(this.$r,this.d1())},
n(a){return this.h7(!1)},
h7(a){var s,r,q,p,o,n=this.j1(),m=this.d1(),l=(a?"Record ":"")+"("
for(s=n.length,r="",q=0;q<s;++q,r=", "){l+=r
p=n[q]
if(typeof p=="string")l=l+p+": "
if(!(q<m.length))return A.i(m,q)
o=m[q]
l=a?l+A.FS(o):l+A.a(o)}l+=")"
return l.charCodeAt(0)==0?l:l},
j1(){var s,r=this.$s
while($.B0.length<=r)B.b.t($.B0,null)
s=$.B0[r]
if(s==null){s=this.iR()
B.b.j($.B0,r,s)}return s},
iR(){var s,r,q,p=this.$r,o=p.indexOf("("),n=p.substring(1,o),m=p.substring(o),l=m==="()"?0:m.replace(/[^,]/g,"").length+1,k=A.c(new Array(l),t.J)
for(s=0;s<l;++s)k[s]=s
if(n!==""){r=n.split(",")
s=r.length
for(q=l;s>0;){--q;--s
B.b.j(k,q,r[s])}}return A.FK(k,t.K)}}
A.eP.prototype={
d1(){return[this.a,this.b]},
P(a,b){if(b==null)return!1
return b instanceof A.eP&&this.$s===b.$s&&J.j(this.a,b.a)&&J.j(this.b,b.b)},
gN(a){return A.cE(this.$s,this.a,this.b,B.p)}}
A.de.prototype={
d1(){return[this.a,this.b,this.c]},
P(a,b){var s=this
if(b==null)return!1
return b instanceof A.de&&s.$s===b.$s&&J.j(s.a,b.a)&&J.j(s.b,b.b)&&J.j(s.c,b.c)},
gN(a){var s=this
return A.cE(s.$s,s.a,s.b,s.c)}}
A.cj.prototype={
d1(){return this.a},
P(a,b){if(b==null)return!1
return b instanceof A.cj&&this.$s===b.$s&&A.KF(this.a,b.a)},
gN(a){return A.cE(this.$s,A.FO(this.a),B.p,B.p)}}
A.ca.prototype={
n(a){return"RegExp/"+this.a+"/"+this.b.flags},
gfN(){var s=this,r=s.c
if(r!=null)return r
r=s.b
return s.c=A.Ej(s.a,r.multiline,!r.ignoreCase,r.unicode,r.dotAll,"g")},
gjc(){var s=this,r=s.d
if(r!=null)return r
r=s.b
return s.d=A.Ej(s.a,r.multiline,!r.ignoreCase,r.unicode,r.dotAll,"y")},
iS(){var s,r=this.a
if(!B.a.p(r,"("))return!1
s=this.b.unicode?"u":""
return new RegExp("(?:)|"+r,s).exec("").length>1},
W(a){var s=this.b.exec(a)
if(s==null)return null
return new A.eO(s)},
dd(a,b,c){var s=b.length
if(c>s)throw A.l(A.an(c,0,s,null,null))
return new A.jn(this,b,c)},
aW(a,b){return this.dd(0,b,0)},
eb(a,b){var s,r=this.gfN()
if(r==null)r=A.bj(r)
r.lastIndex=b
s=r.exec(a)
if(s==null)return null
return new A.eO(s)},
j0(a,b){var s,r=this.gjc()
if(r==null)r=A.bj(r)
r.lastIndex=b
s=r.exec(a)
if(s==null)return null
return new A.eO(s)},
bm(a,b,c){if(c<0||c>b.length)throw A.l(A.an(c,0,b.length,null,null))
return this.j0(b,c)},
kz(a,b){return this.bm(0,b,0)},
$iet:1,
$iJ1:1}
A.eO.prototype={
gK(){return this.b.index},
gH(){var s=this.b
return s.index+s[0].length},
h(a,b){var s
A.I(b)
s=this.b
if(!(b>=0&&b<s.length))return A.i(s,b)
return s[b]},
$icc:1,
$ifL:1}
A.jn.prototype={
gD(a){return new A.cT(this.a,this.b,this.c)}}
A.cT.prototype={
gq(){var s=this.d
return s==null?t.F.a(s):s},
l(){var s,r,q,p,o,n,m=this,l=m.b
if(l==null)return!1
s=m.c
r=l.length
if(s<=r){q=m.a
p=q.eb(l,s)
if(p!=null){m.d=p
o=p.gH()
if(p.b.index===o){s=!1
if(q.b.unicode){q=m.c
n=q+1
if(n<r){if(!(q>=0&&q<r))return A.i(l,q)
q=l.charCodeAt(q)
if(q>=55296&&q<=56319){if(!(n>=0))return A.i(l,n)
s=l.charCodeAt(n)
s=s>=56320&&s<=57343}}}o=(s?o+1:o)+1}m.c=o
return!0}}m.b=m.d=null
return!1},
$ia5:1}
A.cO.prototype={
gH(){return this.a+this.c.length},
h(a,b){A.I(b)
if(b!==0)throw A.l(A.nk(b,null))
return this.c},
$icc:1,
gK(){return this.a}}
A.k1.prototype={
gD(a){return new A.k2(this.a,this.b,this.c)},
gC(a){var s=this.b,r=this.a.indexOf(s,this.c)
if(r>=0)return new A.cO(r,s)
throw A.l(A.ag())}}
A.k2.prototype={
l(){var s,r,q=this,p=q.c,o=q.b,n=o.length,m=q.a,l=m.length
if(p+n>l){q.d=null
return!1}s=m.indexOf(o,p)
if(s<0){q.c=l+1
q.d=null
return!1}r=s+n
q.d=new A.cO(s,o)
q.c=r===q.c?r+1:r
return!0},
gq(){var s=this.d
s.toString
return s},
$ia5:1}
A.oA.prototype={
az(){var s=this.b
if(s===this)throw A.l(new A.d2("Local '' has not been initialized."))
return s},
seK(a){if(this.b!==this)throw A.l(new A.d2("Local '' has already been initialized."))
this.b=a}}
A.d5.prototype={
gad(a){return B.d7},
hh(a,b,c){var s=new Uint8Array(a,b)
return s},
$iaj:1,
$id5:1,
$ifd:1}
A.d4.prototype={$id4:1}
A.fD.prototype={
gjR(a){if(((a.$flags|0)&2)!==0)return new A.k7(a.buffer)
else return a.buffer},
j6(a,b,c,d){var s=A.an(b,0,c,d,null)
throw A.l(s)},
fn(a,b,c,d){if(b>>>0!==b||b>c)this.j6(a,b,c,d)},
$iaz:1}
A.k7.prototype={
hh(a,b,c){var s=A.Em(this.a,b,c)
s.$flags=3
return s},
$ifd:1}
A.iE.prototype={
gad(a){return B.d8},
$iaj:1,
$im_:1}
A.b_.prototype={
gm(a){return a.length},
jo(a,b,c,d,e){var s,r,q=a.length
this.fn(a,b,q,"start")
this.fn(a,c,q,"end")
if(b>c)throw A.l(A.an(b,0,c,null,null))
s=c-b
if(e<0)throw A.l(A.ak(e,null))
r=d.length
if(r-e<s)throw A.l(A.bp("Not enough elements"))
if(e!==0||r!==s)d=d.subarray(e,e+s)
a.set(d,b)},
$iaW:1,
$ibv:1}
A.fC.prototype={
h(a,b){A.I(b)
A.cW(b,a,a.length)
return a[b]},
j(a,b,c){A.aO(c)
a.$flags&2&&A.aC(a)
A.cW(b,a,a.length)
a[b]=c},
$iN:1,
$iq:1,
$iF:1}
A.bx.prototype={
j(a,b,c){A.I(c)
a.$flags&2&&A.aC(a)
A.cW(b,a,a.length)
a[b]=c},
bt(a,b,c,d,e){t.fm.a(d)
a.$flags&2&&A.aC(a,5)
if(t.aj.b(d)){this.jo(a,b,c,d,e)
return}this.ir(a,b,c,d,e)},
cR(a,b,c,d){return this.bt(a,b,c,d,0)},
$iN:1,
$iq:1,
$iF:1}
A.iF.prototype={
gad(a){return B.d9},
$iaj:1,
$imn:1}
A.iG.prototype={
gad(a){return B.da},
$iaj:1,
$imo:1}
A.iH.prototype={
gad(a){return B.db},
h(a,b){A.I(b)
A.cW(b,a,a.length)
return a[b]},
$iaj:1,
$imQ:1}
A.iI.prototype={
gad(a){return B.dc},
h(a,b){A.I(b)
A.cW(b,a,a.length)
return a[b]},
$iaj:1,
$imR:1}
A.iJ.prototype={
gad(a){return B.dd},
h(a,b){A.I(b)
A.cW(b,a,a.length)
return a[b]},
$iaj:1,
$imS:1}
A.iK.prototype={
gad(a){return B.dh},
h(a,b){A.I(b)
A.cW(b,a,a.length)
return a[b]},
$iaj:1,
$inB:1}
A.fE.prototype={
gad(a){return B.di},
h(a,b){A.I(b)
A.cW(b,a,a.length)
return a[b]},
b4(a,b,c){return new Uint32Array(a.subarray(b,A.GN(b,c,a.length)))},
$iaj:1,
$inC:1}
A.fF.prototype={
gad(a){return B.dj},
gm(a){return a.length},
h(a,b){A.I(b)
A.cW(b,a,a.length)
return a[b]},
$iaj:1,
$inD:1}
A.cD.prototype={
gad(a){return B.dk},
gm(a){return a.length},
h(a,b){A.I(b)
A.cW(b,a,a.length)
return a[b]},
b4(a,b,c){return new Uint8Array(a.subarray(b,A.GN(b,c,a.length)))},
$iaj:1,
$icD:1,
$ieA:1}
A.hm.prototype={}
A.hn.prototype={}
A.ho.prototype={}
A.hp.prototype={}
A.bY.prototype={
i(a){return A.hH(v.typeUniverse,this,a)},
F(a){return A.Gw(v.typeUniverse,this,a)}}
A.jO.prototype={}
A.hC.prototype={
n(a){return A.bl(this.a,null)},
$iJd:1}
A.jH.prototype={
n(a){return this.a}}
A.eU.prototype={$icQ:1}
A.ok.prototype={
$1(a){var s=this.a,r=s.a
s.a=null
r.$0()},
$S:54}
A.oj.prototype={
$1(a){var s,r
this.a.a=t.M.a(a)
s=this.b
r=this.c
s.firstChild?s.removeChild(r):s.appendChild(r)},
$S:74}
A.ol.prototype={
$0(){this.a.$0()},
$S:10}
A.om.prototype={
$0(){this.a.$0()},
$S:10}
A.hB.prototype={
iD(a,b){if(self.setTimeout!=null)this.b=self.setTimeout(A.e6(new A.BM(this,b),0),a)
else throw A.l(A.al("`setTimeout()` not found."))},
iE(a,b){if(self.setTimeout!=null)this.b=self.setInterval(A.e6(new A.BL(this,a,Date.now(),b),0),a)
else throw A.l(A.al("Periodic timer."))},
bi(){if(self.setTimeout!=null){var s=this.b
if(s==null)return
if(this.a)self.clearTimeout(s)
else self.clearInterval(s)
this.b=null}else throw A.l(A.al("Canceling a timer."))},
$ifW:1}
A.BM.prototype={
$0(){var s=this.a
s.b=null
s.c=1
this.b.$0()},
$S:0}
A.BL.prototype={
$0(){var s,r=this,q=r.a,p=q.c+1,o=r.b
if(o>0){s=Date.now()-r.c
if(s>(p+1)*o)p=B.e.iy(s,o)}q.c=p
r.d.$1(q)},
$S:10}
A.h0.prototype={
aO(a){var s,r=this,q=r.$ti
q.i("1/?").a(a)
if(a==null)a=q.c.a(a)
if(!r.b)r.a.cY(a)
else{s=r.a
if(q.i("a4<1>").b(a))s.fl(a)
else s.fv(a)}},
co(a,b){var s
if(b==null)b=A.lR(a)
s=this.a
if(this.b)s.c9(new A.b9(a,b))
else s.cZ(new A.b9(a,b))},
bw(a){return this.co(a,null)},
$ifi:1}
A.C5.prototype={
$1(a){return this.a.$2(0,a)},
$S:26}
A.C6.prototype={
$2(a,b){this.a.$2(1,new A.fo(a,t.l.a(b)))},
$S:154}
A.CW.prototype={
$2(a,b){this.a(A.I(a),b)},
$S:177}
A.e4.prototype={
gq(){var s=this.b
return s==null?this.$ti.c.a(s):s},
jl(a,b){var s,r,q
a=A.I(a)
b=b
s=this.a
for(;;)try{r=s(this,a,b)
return r}catch(q){b=q
a=1}},
l(){var s,r,q,p,o=this,n=null,m=0
for(;;){s=o.d
if(s!=null)try{if(s.l()){o.b=s.gq()
return!0}else o.d=null}catch(r){n=r
m=1
o.d=null}q=o.jl(m,n)
if(1===q)return!0
if(0===q){o.b=null
p=o.e
if(p==null||p.length===0){o.a=A.Gq
return!1}if(0>=p.length)return A.i(p,-1)
o.a=p.pop()
m=0
n=null
continue}if(2===q){m=0
n=null
continue}if(3===q){n=o.c
o.c=null
p=o.e
if(p==null||p.length===0){o.b=null
o.a=A.Gq
throw n
return!1}if(0>=p.length)return A.i(p,-1)
o.a=p.pop()
m=1
continue}throw A.l(A.bp("sync*"))}return!1},
hg(a){var s,r,q=this
if(a instanceof A.cm){s=a.a()
r=q.e
if(r==null)r=q.e=[]
B.b.t(r,q.a)
q.a=s
return 2}else{q.d=J.X(a)
return 2}},
$ia5:1}
A.cm.prototype={
gD(a){return new A.e4(this.a(),this.$ti.i("e4<1>"))}}
A.b9.prototype={
n(a){return A.a(this.a)},
$iao:1,
gc4(){return this.b}}
A.mp.prototype={
$0(){var s,r,q,p,o,n,m=null
try{m=this.a.$0()}catch(q){s=A.ae(q)
r=A.b6(q)
p=s
o=r
n=A.GS(p,o)
p=new A.b9(p,o)
this.b.c9(p)
return}this.b.fu(m)},
$S:0}
A.eC.prototype={
co(a,b){var s
A.bj(a)
t.fw.a(b)
s=this.a
if((s.a&30)!==0)throw A.l(A.bp("Future already completed"))
s.cZ(A.LA(a,b))},
bw(a){return this.co(a,null)},
$ifi:1}
A.aI.prototype={
aO(a){var s,r=this.$ti
r.i("1/?").a(a)
s=this.a
if((s.a&30)!==0)throw A.l(A.bp("Future already completed"))
s.cY(r.i("1/").a(a))},
jZ(){return this.aO(null)}}
A.c3.prototype={
kA(a){var s
if((this.c&15)!==6)return!0
s=this.b.b
return s.ce(s,t.iW.a(this.d),a.a,t.y,t.K)},
kk(a){var s,r=this,q=r.e,p=null,o=t.z,n=t.K,m=a.a,l=r.b.b
if(t.ng.b(q))p=l.fV(l,q,m,a.b,o,n,t.l)
else p=l.ce(l,t.mq.a(q),m,o,n)
try{o=r.$ti.i("2/").a(p)
return o}catch(s){if(t.do.b(A.ae(s))){if((r.c&1)!==0)throw A.l(A.ak("The error handler of Future.then must return a value of the returned future's type","onError"))
throw A.l(A.ak("The error handler of Future.catchError must return a value of the future's type","onError"))}else throw s}}}
A.a_.prototype={
dK(a,b,c){var s,r,q,p=this.$ti
p.F(c).i("1/(2)").a(a)
s=$.Y
if(s===B.t){if(b!=null&&!t.ng.b(b)&&!t.mq.b(b))throw A.l(A.hZ(b,"onError",u.c))}else{r=p.c
a=s.bK(s,c.i("@<0/>").F(r).i("1(2)").a(a),c.i("0/"),r)
if(b!=null)b=A.GY(b,s)}q=new A.a_(s,c.i("a_<0>"))
r=b==null?1:3
this.c7(new A.c3(q,r,a,b,p.i("@<1>").F(c).i("c3<1,2>")))
return q},
c_(a,b){return this.dK(a,null,b)},
h4(a,b,c){var s,r=this.$ti
r.F(c).i("1/(2)").a(a)
s=new A.a_($.Y,c.i("a_<0>"))
this.c7(new A.c3(s,19,a,b,r.i("@<1>").F(c).i("c3<1,2>")))
return s},
de(a){var s=this.$ti,r=$.Y,q=new A.a_(r,s)
if(r!==B.t)a=A.GY(a,r)
this.c7(new A.c3(q,2,null,a,s.i("c3<1,1>")))
return q},
cO(a){var s,r,q
t.mY.a(a)
s=this.$ti
r=$.Y
q=new A.a_(r,s)
if(r!==B.t)a=r.bJ(r,a,t.z)
this.c7(new A.c3(q,8,a,null,s.i("c3<1,1>")))
return q},
jm(a){this.a=this.a&1|16
this.c=a},
d0(a){this.a=a.a&30|this.a&1
this.c=a.c},
c7(a){var s,r=this,q=r.a
if(q<=3){a.a=t.np.a(r.c)
r.c=a}else{if((q&4)!==0){s=t.j_.a(r.c)
if((s.a&24)===0){s.c7(a)
return}r.d0(s)}q=r.b
q.cf(q,new A.yk(r,a))}},
fU(a){var s,r,q,p,o,n,m=this,l={}
l.a=a
if(a==null)return
s=m.a
if(s<=3){r=t.np.a(m.c)
m.c=a
if(r!=null){q=a.a
for(p=a;q!=null;p=q,q=o)o=q.a
p.a=r}}else{if((s&4)!==0){n=t.j_.a(m.c)
if((n.a&24)===0){n.fU(a)
return}m.d0(n)}l.a=m.d4(a)
s=m.b
s.cf(s,new A.yp(l,m))}},
cd(){var s=t.np.a(this.c)
this.c=null
return this.d4(s)},
d4(a){var s,r,q
for(s=a,r=null;s!=null;r=s,s=q){q=s.a
s.a=r}return r},
fu(a){var s,r=this,q=r.$ti
q.i("1/").a(a)
if(q.i("a4<1>").b(a))A.yn(a,r,!0)
else{s=r.cd()
q.c.a(a)
r.a=8
r.c=a
A.e_(r,s)}},
fv(a){var s,r=this
r.$ti.c.a(a)
s=r.cd()
r.a=8
r.c=a
A.e_(r,s)},
iQ(a){var s=this.cd()
this.d0(a)
A.e_(this,s)},
c9(a){var s=this.cd()
this.jm(a)
A.e_(this,s)},
iP(a,b){A.bj(a)
t.l.a(b)
this.c9(new A.b9(a,b))},
cY(a){var s=this.$ti
s.i("1/").a(a)
if(s.i("a4<1>").b(a)){this.fl(a)
return}this.iJ(a)},
iJ(a){var s,r=this
r.$ti.c.a(a)
r.a^=2
s=r.b
s.cf(s,new A.ym(r,a))},
fl(a){A.yn(this.$ti.i("a4<1>").a(a),this,!1)
return},
cZ(a){var s
this.a^=2
s=this.b
s.cf(s,new A.yl(this,a))},
$ia4:1}
A.yk.prototype={
$0(){A.e_(this.a,this.b)},
$S:0}
A.yp.prototype={
$0(){A.e_(this.b,this.a.a)},
$S:0}
A.yo.prototype={
$0(){A.yn(this.a.a,this.b,!0)},
$S:0}
A.ym.prototype={
$0(){this.a.fv(this.b)},
$S:0}
A.yl.prototype={
$0(){this.a.c9(this.b)},
$S:0}
A.ys.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=null
try{q=k.a.a
p=q.b.b
j=p.d5(p,t.mY.a(q.d),t.z)}catch(o){s=A.ae(o)
r=A.b6(o)
if(k.c&&t.B.a(k.b.a.c).a===s){q=k.a
q.c=t.B.a(k.b.a.c)}else{q=s
p=r
if(p==null)p=A.lR(q)
n=k.a
n.c=new A.b9(q,p)
q=n}q.b=!0
return}if(j instanceof A.a_&&(j.a&24)!==0){if((j.a&16)!==0){q=k.a
q.c=t.B.a(j.c)
q.b=!0}return}if(j instanceof A.a_){m=k.b.a
l=new A.a_(m.b,m.$ti)
j.dK(new A.yt(l,m),new A.yu(l),t.H)
q=k.a
q.c=l
q.b=!1}},
$S:0}
A.yt.prototype={
$1(a){this.a.iQ(this.b)},
$S:54}
A.yu.prototype={
$2(a,b){A.bj(a)
t.l.a(b)
this.a.c9(new A.b9(a,b))},
$S:75}
A.yr.prototype={
$0(){var s,r,q,p,o,n,m,l,k
try{q=this.a
p=q.a
o=p.$ti
n=o.c
m=n.a(this.b)
l=p.b.b
q.c=l.ce(l,o.i("2/(1)").a(p.d),m,o.i("2/"),n)}catch(k){s=A.ae(k)
r=A.b6(k)
q=s
p=r
if(p==null)p=A.lR(q)
o=this.a
o.c=new A.b9(q,p)
o.b=!0}},
$S:0}
A.yq.prototype={
$0(){var s,r,q,p,o,n,m,l=this
try{s=t.B.a(l.a.a.c)
p=l.b
if(p.a.kA(s)&&p.a.e!=null){p.c=p.a.kk(s)
p.b=!1}}catch(o){r=A.ae(o)
q=A.b6(o)
p=t.B.a(l.a.a.c)
if(p.a===r){n=l.b
n.c=p
p=n}else{p=r
n=q
if(n==null)n=A.lR(p)
m=l.b
m.c=new A.b9(p,n)
p=m}p.b=!0}},
$S:0}
A.jp.prototype={}
A.aT.prototype={
gm(a){var s={},r=new A.a_($.Y,t.hy)
s.a=0
this.bF(new A.nt(s,this),!0,new A.nu(s,r),r.giO())
return r}}
A.nt.prototype={
$1(a){A.z(this.b).i("aT.T").a(a);++this.a.a},
$S(){return A.z(this.b).i("~(aT.T)")}}
A.nu.prototype={
$0(){this.b.fu(this.a.a)},
$S:0}
A.dP.prototype={
bF(a,b,c,d){return this.a.bF(A.z(this).i("~(dP.T)?").a(a),b,t.Z.a(c),d)}}
A.eT.prototype={
gjh(){var s,r=this
if((r.b&8)===0)return A.z(r).i("c5<1>?").a(r.a)
s=A.z(r)
return s.i("c5<1>?").a(s.i("hy<1>").a(r.a).gem())},
fE(){var s,r,q=this
if((q.b&8)===0){s=q.a
if(s==null)s=q.a=new A.c5(A.z(q).i("c5<1>"))
return A.z(q).i("c5<1>").a(s)}r=A.z(q)
s=r.i("hy<1>").a(q.a).gem()
return r.i("c5<1>").a(s)},
gck(){var s=this.a
if((this.b&8)!==0)s=t.d1.a(s).gem()
return A.z(this).i("eE<1>").a(s)},
d_(){if((this.b&4)!==0)return new A.cM("Cannot add event after closing")
return new A.cM("Cannot add event while adding a stream")},
fD(){var s=this.c
if(s==null)s=this.c=(this.b&2)!==0?$.E3():new A.a_($.Y,t.cU)
return s},
df(){var s=this,r=s.b
if((r&4)!==0)return s.fD()
if(r>=4)throw A.l(s.d_())
s.fp()
return s.fD()},
fp(){var s=this.b|=4
if((s&1)!==0)this.gck().cW(B.a6)
else if((s&3)===0)this.fE().t(0,B.a6)},
h0(a,b,c,d){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=A.z(h)
g.i("~(1)?").a(a)
t.Z.a(c)
if((h.b&3)!==0)throw A.l(A.bp("Stream has already been listened to."))
s=g.c
r=$.Y
q=d?1:0
p=b!=null?32:0
o=t.H
s=r.bK(r,t.bm.F(s).i("1(2)").a(a),o,s)
n=A.Jq(r,b)
m=c==null?A.Ml():c
l=t.M
k=new A.eE(h,s,n,r.bJ(r,l.a(m),o),r,q|p,g.i("eE<1>"))
j=h.gjh()
if(((h.b|=1)&8)!==0){i=g.i("hy<1>").a(h.a)
i.sem(k)
i.l0()}else h.a=k
k.jn(j)
g=l.a(new A.Bm(h))
s=k.e
k.e=s|64
g.$0()
k.e&=4294967231
k.e1((s&4)!==0)
return k},
jj(a){var s,r,q,p,o,n,m,l,k=this,j=A.z(k)
j.i("d7<1>").a(a)
s=null
if((k.b&8)!==0)s=j.i("hy<1>").a(k.a).bi()
k.a=null
k.b=k.b&4294967286|2
r=k.r
if(r!=null)if(s==null)try{q=r.$0()
if(q instanceof A.a_)s=q}catch(n){p=A.ae(n)
o=A.b6(n)
m=new A.a_($.Y,t.cU)
j=A.bj(p)
l=t.l.a(o)
m.cZ(new A.b9(j,l))
s=m}else s=s.cO(r)
j=new A.Bl(k)
if(s!=null)s=s.cO(j)
else j.$0()
return s},
skJ(a){this.d=t.Z.a(a)},
skL(a){this.f=t.Z.a(a)},
skF(a){this.r=t.Z.a(a)},
$iEC:1,
$idc:1}
A.Bm.prototype={
$0(){A.EP(this.a.d)},
$S:0}
A.Bl.prototype={
$0(){var s=this.a.c
if(s!=null&&(s.a&30)===0)s.cY(null)},
$S:0}
A.h1.prototype={}
A.da.prototype={}
A.eD.prototype={
gN(a){return(A.eu(this.a)^892482866)>>>0},
P(a,b){if(b==null)return!1
if(this===b)return!0
return b instanceof A.eD&&b.a===this.a}}
A.eE.prototype={
fP(){return this.w.jj(this)},
fQ(){var s=this.w,r=A.z(s)
r.i("d7<1>").a(this)
if((s.b&8)!==0)r.i("hy<1>").a(s.a).ln()
A.EP(s.e)},
fR(){var s=this.w,r=A.z(s)
r.i("d7<1>").a(this)
if((s.b&8)!==0)r.i("hy<1>").a(s.a).l0()
A.EP(s.f)}}
A.h2.prototype={
jn(a){var s=this
A.z(s).i("c5<1>?").a(a)
if(a==null)return
s.r=a
if(a.c!=null){s.e|=128
a.dR(s)}},
fk(){var s,r=this,q=r.e|=8
if((q&128)!==0){s=r.r
if(s.a===1)s.a=3}if((q&64)===0)r.r=null
r.f=r.fP()},
iI(a){var s,r=this,q=A.z(r)
q.c.a(a)
s=r.e
if((s&8)!==0)return
if(s<64)r.fX(a)
else r.cW(new A.dW(a,q.i("dW<1>")))},
iG(a,b){var s=this.e
if((s&8)!==0)return
if(s<64)this.fZ(a,b)
else this.cW(new A.jA(a,b))},
iN(){var s=this,r=s.e
if((r&8)!==0)return
r|=2
s.e=r
if(r<64)s.fY()
else s.cW(B.a6)},
fQ(){},
fR(){},
fP(){return null},
cW(a){var s,r=this,q=r.r
if(q==null)q=r.r=new A.c5(A.z(r).i("c5<1>"))
q.t(0,a)
s=r.e
if((s&128)===0){s|=128
r.e=s
if(s<256)q.dR(r)}},
fX(a){var s,r=this,q=A.z(r).c
q.a(a)
s=r.e
r.e=s|64
r.d.f5(r.a,a,q)
r.e&=4294967231
r.e1((s&4)!==0)},
fZ(a,b){var s,r=this,q=r.e,p=new A.oy(r,a,b)
if((q&1)!==0){r.e=q|16
r.fk()
s=r.f
if(s!=null&&s!==$.E3())s.cO(p)
else p.$0()}else{p.$0()
r.e1((q&4)!==0)}},
fY(){var s,r=this,q=new A.ox(r)
r.fk()
r.e|=16
s=r.f
if(s!=null&&s!==$.E3())s.cO(q)
else q.$0()},
e1(a){var s,r,q=this,p=q.e
if((p&128)!==0&&q.r.c==null){p=q.e=p&4294967167
s=!1
if((p&4)!==0)if(p<256){s=q.r
s=s==null?null:s.c==null
s=s!==!1}if(s){p&=4294967291
q.e=p}}for(;;a=r){if((p&8)!==0){q.r=null
return}r=(p&4)!==0
if(a===r)break
q.e=p^64
if(r)q.fQ()
else q.fR()
p=q.e&=4294967231}if((p&128)!==0&&p<256)q.r.dR(q)},
$id7:1,
$idc:1}
A.oy.prototype={
$0(){var s,r,q,p=this.a,o=p.e
if((o&8)!==0&&(o&16)===0)return
p.e=o|64
s=p.b
o=this.b
r=t.K
q=p.d
if(t.b9.b(s))q.l2(s,o,this.c,r,t.l)
else q.f5(t.i6.a(s),o,r)
p.e&=4294967231},
$S:0}
A.ox.prototype={
$0(){var s=this.a,r=s.e
if((r&16)===0)return
s.e=r|74
s.d.f4(s.c)
s.e&=4294967231},
$S:0}
A.hz.prototype={
bF(a,b,c,d){var s=this.$ti
s.i("~(1)?").a(a)
t.Z.a(c)
return this.a.h0(s.i("~(1)?").a(a),d,c,b===!0)}}
A.cU.prototype={
scG(a){this.a=t.lT.a(a)},
gcG(){return this.a}}
A.dW.prototype={
eY(a){this.$ti.i("dc<1>").a(a).fX(this.b)}}
A.jA.prototype={
eY(a){a.fZ(this.b,this.c)}}
A.jz.prototype={
eY(a){a.fY()},
gcG(){return null},
scG(a){throw A.l(A.bp("No events after a done."))},
$icU:1}
A.c5.prototype={
dR(a){var s,r=this
r.$ti.i("dc<1>").a(a)
s=r.a
if(s===1)return
if(s>=1){r.a=1
return}A.DW(new A.Ac(r,a))
r.a=1},
t(a,b){var s=this,r=s.c
if(r==null)s.b=s.c=b
else{r.scG(b)
s.c=b}}}
A.Ac.prototype={
$0(){var s,r,q,p=this.a,o=p.a
p.a=0
if(o===3)return
s=p.$ti.i("dc<1>").a(this.b)
r=p.b
q=r.gcG()
p.b=q
if(q==null)p.c=null
r.eY(s)},
$S:0}
A.eI.prototype={
jg(){var s,r=this,q=r.a-1
if(q===0){r.a=-1
s=r.c
if(s!=null){r.c=null
r.b.f4(s)}}else r.a=q},
$id7:1}
A.k0.prototype={}
A.h7.prototype={
bF(a,b,c,d){var s,r=this.$ti
r.i("~(1)?").a(a)
t.Z.a(c)
s=$.Y
r=new A.eI(s,r.i("eI<1>"))
A.DW(r.gjf())
if(c!=null)r.c=s.bJ(s,t.M.a(c),t.H)
return r}}
A.hk.prototype={
bF(a,b,c,d){var s,r=null,q=this.$ti
q.i("~(1)?").a(a)
t.Z.a(c)
s=new A.hl(r,r,r,r,q.i("hl<1>"))
s.skJ(new A.Ab(this,s))
return s.h0(a,d,c,b===!0)}}
A.Ab.prototype={
$0(){this.a.b.$1(this.b)},
$S:0}
A.hl.prototype={
jX(){var s=this,r=s.b
if((r&4)!==0)return
if(r>=4)throw A.l(s.d_())
r|=4
s.b=r
if((r&1)!==0)s.gck().iN()},
$ina:1}
A.od.prototype={
f4(a){var s,r,q,p,o=this
t.M.a(a)
try{q=o.d5(o,a,t.H)
return q}catch(p){s=A.ae(p)
r=A.b6(p)
o.bv(o,s,r)}},
f5(a,b,c){var s,r,q,p,o=this
c.i("~(0)").a(a)
c.a(b)
try{q=o.ce(o,a,b,t.H,c)
return q}catch(p){s=A.ae(p)
r=A.b6(p)
o.bv(o,s,r)}},
l2(a,b,c,d,e){var s,r,q,p,o=this
d.i("@<0>").F(e).i("~(1,2)").a(a)
d.a(b)
e.a(c)
try{q=o.fV(o,a,b,c,t.H,d,e)
return q}catch(p){s=A.ae(p)
r=A.b6(p)
o.bv(o,s,r)}},
hk(a,b){return new A.of(this,this.bJ(this,b.i("0()").a(a),b),b)},
jP(a,b,c){return new A.oh(this,this.bK(this,b.i("@<0>").F(c).i("1(2)").a(a),b,c),c,b)},
jO(a){return new A.oe(this,this.bJ(this,t.M.a(a),t.H))},
hl(a,b){return new A.og(this,this.bK(this,b.i("~(0)").a(a),t.H,b),b)},
h(a,b){var s
while(!1){s=null.glm(null).h(0,b)
return s}return null},
bv(a,b,c){var s,r,q,p,o,n,m,l
t.l.a(c)
s=null
if(s==null){A.M5(b,c)
return}r=s.gf8()
q=r.glg()
p=$.Y
try{$.Y=q
s.kj(r,r.geh(),a,b,c)
$.Y=p}catch(m){o=A.ae(m)
n=A.b6(m)
$.Y=p
l=b===o?c:n
q.bv(r,o,l)}},
d5(a,b,c){var s,r,q
c.i("0()").a(b)
r=$.Y
if(r===a)return b.$0()
s=r
$.Y=a
try{r=b.$0()
return r}finally{$.Y=s}q=null.gf8()
return null.lk(q,q.geh(),a,b)},
ce(a,b,c,d,e){var s,r,q
d.i("@<0>").F(e).i("1(2)").a(b)
e.a(c)
r=$.Y
if(r===a)return b.$1(c)
s=r
$.Y=a
try{r=b.$1(c)
return r}finally{$.Y=s}q=null.gf8()
return null.kj(q,q.geh(),a,b,c)},
fV(a,b,c,d,e,f,g){var s,r,q
e.i("@<0>").F(f).F(g).i("1(2,3)").a(b)
f.a(c)
g.a(d)
r=$.Y
if(r===a)return b.$2(c,d)
s=r
$.Y=a
try{r=b.$2(c,d)
return r}finally{$.Y=s}q=null.gf8()
return null.ll(q,q.geh(),a,b,c,d)},
bJ(a,b,c){c.i("0()").a(b)
return b},
bK(a,b,c,d){c.i("@<0>").F(d).i("1(2)").a(b)
return b},
ei(a,b,c,d,e){c.i("@<0>").F(d).F(e).i("1(2,3)").a(b)
return b},
j_(a,b,c){return null},
cf(a,b){A.EN(a,t.M.a(b))
return},
fA(a,b,c){t.M.a(c)
return A.G1(b,B.t!==a?a.hk(c,t.H):c)},
fz(a,b,c){var s
t.my.a(c)
if(B.t!==a)c=a.jP(c,t.H,t.hU)
s=B.e.a3(b.a,1000)
return A.KL(s<0?0:s,c)}}
A.of.prototype={
$0(){var s=this.a
return s.d5(s,this.b,this.c)},
$S(){return this.c.i("0()")}}
A.oh.prototype={
$1(a){var s=this,r=s.c,q=s.a
return q.ce(q,s.b,r.a(a),s.d,r)},
$S(){return this.d.i("@<0>").F(this.c).i("1(2)")}}
A.oe.prototype={
$0(){return this.a.f4(this.b)},
$S:0}
A.og.prototype={
$1(a){var s=this.c
return this.a.f5(this.b,s.a(a),s)},
$S(){return this.c.i("~(0)")}}
A.CQ.prototype={
$0(){A.FA(this.a,this.b)},
$S:0}
A.hc.prototype={
gm(a){return this.a},
gL(a){return this.a===0},
gY(a){return this.a!==0},
gaa(){return new A.hd(this,this.$ti.i("hd<1>"))},
T(a){var s,r
if(typeof a=="string"&&a!=="__proto__"){s=this.b
return s==null?!1:s[a]!=null}else if(typeof a=="number"&&(a&1073741823)===a){r=this.c
return r==null?!1:r[a]!=null}else return this.iU(a)},
iU(a){var s=this.d
if(s==null)return!1
return this.aN(this.ft(s,a),a)>=0},
h(a,b){var s,r,q
if(typeof b=="string"&&b!=="__proto__"){s=this.b
r=s==null?null:A.Ew(s,b)
return r}else if(typeof b=="number"&&(b&1073741823)===b){q=this.c
r=q==null?null:A.Ew(q,b)
return r}else return this.j4(b)},
j4(a){var s,r,q=this.d
if(q==null)return null
s=this.ft(q,a)
r=this.aN(s,a)
return r<0?null:s[r+1]},
j(a,b,c){var s,r,q,p,o,n,m=this,l=m.$ti
l.c.a(b)
l.y[1].a(c)
if(typeof b=="string"&&b!=="__proto__"){s=m.b
m.fq(s==null?m.b=A.Ex():s,b,c)}else if(typeof b=="number"&&(b&1073741823)===b){r=m.c
m.fq(r==null?m.c=A.Ex():r,b,c)}else{q=m.d
if(q==null)q=m.d=A.Ex()
p=A.dk(b)&1073741823
o=q[p]
if(o==null){A.Ey(q,p,[b,c]);++m.a
m.e=null}else{n=m.aN(o,b)
if(n>=0)o[n+1]=c
else{o.push(b,c);++m.a
m.e=null}}}},
U(a,b){var s=this
if(typeof b=="string"&&b!=="__proto__")return s.bh(s.b,b)
else if(typeof b=="number"&&(b&1073741823)===b)return s.bh(s.c,b)
else return s.cc(b)},
cc(a){var s,r,q,p,o=this,n=o.d
if(n==null)return null
s=A.dk(a)&1073741823
r=n[s]
q=o.aN(r,a)
if(q<0)return null;--o.a
o.e=null
p=r.splice(q,2)[1]
if(0===r.length)delete n[s]
return p},
ac(a,b){var s,r,q,p,o,n,m=this,l=m.$ti
l.i("~(1,2)").a(b)
s=m.fs()
for(r=s.length,q=l.c,l=l.y[1],p=0;p<r;++p){o=s[p]
q.a(o)
n=m.h(0,o)
b.$2(o,n==null?l.a(n):n)
if(s!==m.e)throw A.l(A.ap(m))}},
fs(){var s,r,q,p,o,n,m,l,k,j,i=this,h=i.e
if(h!=null)return h
h=A.bf(i.a,null,!1,t.z)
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
fq(a,b,c){var s=this.$ti
s.c.a(b)
s.y[1].a(c)
if(a[b]==null){++this.a
this.e=null}A.Ey(a,b,c)},
bh(a,b){var s
if(a!=null&&a[b]!=null){s=this.$ti.y[1].a(A.Ew(a,b))
delete a[b];--this.a
this.e=null
return s}else return null},
ft(a,b){return a[A.dk(b)&1073741823]}}
A.hf.prototype={
aN(a,b){var s,r,q
if(a==null)return-1
s=a.length
for(r=0;r<s;r+=2){q=a[r]
if(q==null?b==null:q===b)return r}return-1}}
A.hd.prototype={
gm(a){return this.a.a},
gL(a){return this.a.a===0},
gY(a){return this.a.a!==0},
gD(a){var s=this.a
return new A.he(s,s.fs(),this.$ti.i("he<1>"))},
p(a,b){return this.a.T(b)}}
A.he.prototype={
gq(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s=this,r=s.b,q=s.c,p=s.a
if(r!==p.e)throw A.l(A.ap(p))
else if(q>=r.length){s.d=null
return!1}else{s.d=r[q]
s.c=q+1
return!0}},
$ia5:1}
A.eN.prototype={
h(a,b){if(!this.y.$1(b))return null
return this.ik(b)},
j(a,b,c){var s=this.$ti
this.im(s.c.a(b),s.y[1].a(c))},
T(a){if(!this.y.$1(a))return!1
return this.ij(a)},
U(a,b){if(!this.y.$1(b))return null
return this.il(b)},
bT(a){return this.x.$1(this.$ti.c.a(a))&1073741823},
bE(a,b){var s,r,q,p
if(a==null)return-1
s=a.length
for(r=this.$ti.c,q=this.w,p=0;p<s;++p)if(q.$2(r.a(a[p].a),r.a(b)))return p
return-1}}
A.zD.prototype={
$1(a){return this.a.b(a)},
$S:14}
A.e0.prototype={
fO(){return new A.e0(A.z(this).i("e0<1>"))},
gD(a){return new A.cV(this,this.e4(),A.z(this).i("cV<1>"))},
gm(a){return this.a},
gL(a){return this.a===0},
gY(a){return this.a!==0},
p(a,b){var s,r
if(typeof b=="string"&&b!=="__proto__"){s=this.b
return s==null?!1:s[b]!=null}else{r=this.e5(b)
return r}},
e5(a){var s=this.d
if(s==null)return!1
return this.aN(s[this.bu(a)],a)>=0},
t(a,b){var s,r,q=this
A.z(q).c.a(b)
if(typeof b=="string"&&b!=="__proto__"){s=q.b
return q.c8(s==null?q.b=A.Ez():s,b)}else if(typeof b=="number"&&(b&1073741823)===b){r=q.c
return q.c8(r==null?q.c=A.Ez():r,b)}else return q.dZ(b)},
dZ(a){var s,r,q,p=this
A.z(p).c.a(a)
s=p.d
if(s==null)s=p.d=A.Ez()
r=p.bu(a)
q=s[r]
if(q==null)s[r]=[a]
else{if(p.aN(q,a)>=0)return!1
q.push(a)}++p.a
p.e=null
return!0},
U(a,b){var s=this
if(typeof b=="string"&&b!=="__proto__")return s.bh(s.b,b)
else if(typeof b=="number"&&(b&1073741823)===b)return s.bh(s.c,b)
else return s.cc(b)},
cc(a){var s,r,q,p=this,o=p.d
if(o==null)return!1
s=p.bu(a)
r=o[s]
q=p.aN(r,a)
if(q<0)return!1;--p.a
p.e=null
r.splice(q,1)
if(0===r.length)delete o[s]
return!0},
a8(a){var s=this
if(s.a>0){s.b=s.c=s.d=s.e=null
s.a=0}},
e4(){var s,r,q,p,o,n,m,l,k,j,i=this,h=i.e
if(h!=null)return h
h=A.bf(i.a,null,!1,t.z)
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
c8(a,b){A.z(this).c.a(b)
if(a[b]!=null)return!1
a[b]=0;++this.a
this.e=null
return!0},
bh(a,b){if(a!=null&&a[b]!=null){delete a[b];--this.a
this.e=null
return!0}else return!1},
bu(a){return J.b8(a)&1073741823},
aN(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r],b))return r
return-1}}
A.cV.prototype={
gq(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s=this,r=s.b,q=s.c,p=s.a
if(r!==p.e)throw A.l(A.ap(p))
else if(q>=r.length){s.d=null
return!1}else{s.d=r[q]
s.c=q+1
return!0}},
$ia5:1}
A.c4.prototype={
fO(){return new A.c4(A.z(this).i("c4<1>"))},
gD(a){var s=this,r=new A.e2(s,s.r,A.z(s).i("e2<1>"))
r.c=s.e
return r},
gm(a){return this.a},
gL(a){return this.a===0},
gY(a){return this.a!==0},
p(a,b){var s,r
if(typeof b=="string"&&b!=="__proto__"){s=this.b
if(s==null)return!1
return t.nF.a(s[b])!=null}else if(typeof b=="number"&&(b&1073741823)===b){r=this.c
if(r==null)return!1
return t.nF.a(r[b])!=null}else return this.e5(b)},
e5(a){var s=this.d
if(s==null)return!1
return this.aN(s[this.bu(a)],a)>=0},
gC(a){var s=this.e
if(s==null)throw A.l(A.bp("No elements"))
return A.z(this).c.a(s.a)},
t(a,b){var s,r,q=this
A.z(q).c.a(b)
if(typeof b=="string"&&b!=="__proto__"){s=q.b
return q.c8(s==null?q.b=A.EB():s,b)}else if(typeof b=="number"&&(b&1073741823)===b){r=q.c
return q.c8(r==null?q.c=A.EB():r,b)}else return q.dZ(b)},
dZ(a){var s,r,q,p=this
A.z(p).c.a(a)
s=p.d
if(s==null)s=p.d=A.EB()
r=p.bu(a)
q=s[r]
if(q==null)s[r]=[p.e3(a)]
else{if(p.aN(q,a)>=0)return!1
q.push(p.e3(a))}return!0},
U(a,b){var s=this
if(typeof b=="string"&&b!=="__proto__")return s.bh(s.b,b)
else if(typeof b=="number"&&(b&1073741823)===b)return s.bh(s.c,b)
else return s.cc(b)},
cc(a){var s,r,q,p,o=this,n=o.d
if(n==null)return!1
s=o.bu(a)
r=n[s]
q=o.aN(r,a)
if(q<0)return!1
p=r.splice(q,1)[0]
if(0===r.length)delete n[s]
o.h8(p)
return!0},
a8(a){var s=this
if(s.a>0){s.b=s.c=s.d=s.e=s.f=null
s.a=0
s.e2()}},
c8(a,b){A.z(this).c.a(b)
if(t.nF.a(a[b])!=null)return!1
a[b]=this.e3(b)
return!0},
bh(a,b){var s
if(a==null)return!1
s=t.nF.a(a[b])
if(s==null)return!1
this.h8(s)
delete a[b]
return!0},
e2(){this.r=this.r+1&1073741823},
e3(a){var s,r=this,q=new A.jU(A.z(r).c.a(a))
if(r.e==null)r.e=r.f=q
else{s=r.f
s.toString
q.c=s
r.f=s.b=q}++r.a
r.e2()
return q},
h8(a){var s=this,r=a.c,q=a.b
if(r==null)s.e=q
else r.b=q
if(q==null)s.f=r
else q.c=r;--s.a
s.e2()},
bu(a){return J.b8(a)&1073741823},
aN(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r].a,b))return r
return-1},
$iFJ:1}
A.jU.prototype={}
A.e2.prototype={
gq(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s=this,r=s.c,q=s.a
if(s.b!==q.r)throw A.l(A.ap(q))
else if(r==null){s.d=null
return!1}else{s.d=s.$ti.i("1?").a(r.a)
s.c=r.b
return!0}},
$ia5:1}
A.n1.prototype={
$2(a,b){this.a.j(0,this.b.a(a),this.c.a(b))},
$S:81}
A.J.prototype={
gD(a){return new A.S(a,this.gm(a),A.aM(a).i("S<J.E>"))},
a0(a,b){return this.h(a,b)},
gL(a){return this.gm(a)===0},
gY(a){return!this.gL(a)},
gC(a){if(this.gm(a)===0)throw A.l(A.ag())
return this.h(a,0)},
p(a,b){var s,r=this.gm(a)
for(s=0;s<r;++s){if(J.j(this.h(a,s),b))return!0
if(r!==this.gm(a))throw A.l(A.ap(a))}return!1},
B(a,b){var s
if(this.gm(a)===0)return""
s=A.nv("",a,b)
return s.charCodeAt(0)==0?s:s},
b0(a,b,c){var s=A.aM(a)
return new A.U(a,s.F(c).i("1(J.E)").a(b),s.i("@<J.E>").F(c).i("U<1,2>"))},
aC(a,b,c,d){var s,r,q
d.a(b)
A.aM(a).F(d).i("1(1,J.E)").a(c)
s=this.gm(a)
for(r=b,q=0;q<s;++q){r=c.$2(r,this.h(a,q))
if(s!==this.gm(a))throw A.l(A.ap(a))}return r},
aE(a,b){return A.af(a,b,null,A.aM(a).i("J.E"))},
aK(a,b){return A.af(a,0,A.aD(b,"count",t.S),A.aM(a).i("J.E"))},
b3(a,b){var s,r,q,p,o=this
if(o.gL(a)){s=A.aM(a).i("J.E")
return b?J.mU(0,s):J.mT(0,s)}r=o.h(a,0)
q=A.bf(o.gm(a),r,b,A.aM(a).i("J.E"))
for(p=1;p<o.gm(a);++p)B.b.j(q,p,o.h(a,p))
return q},
t(a,b){var s
A.aM(a).i("J.E").a(b)
s=this.gm(a)
this.sm(a,s+1)
this.j(a,s,b)},
cn(a,b){return new A.ct(a,A.aM(a).i("@<J.E>").F(b).i("ct<1,2>"))},
aL(a,b){var s,r=A.aM(a)
r.i("d(J.E,J.E)?").a(b)
s=b==null?A.Mt():b
A.j0(a,0,this.gm(a)-1,s,r.i("J.E"))},
kg(a,b,c,d){var s,r,q=A.aM(a)
q.i("J.E?").a(d)
s=d==null?q.i("J.E").a(d):d
A.cH(b,c,this.gm(a))
for(r=b;r<c;++r)this.j(a,r,s)},
bt(a,b,c,d,e){var s,r,q,p,o
A.aM(a).i("q<J.E>").a(d)
A.cH(b,c,this.gm(a))
s=c-b
if(s===0)return
A.aG(e,"skipCount")
if(t.j.b(d)){r=e
q=d}else{p=J.fa(d,e)
q=p.b3(p,!1)
r=0}p=J.aa(q)
if(r+s>p.gm(q))throw A.l(A.FC())
if(r<b)for(o=s-1;o>=0;--o)this.j(a,b+o,p.h(q,r+o))
else for(o=0;o<s;++o)this.j(a,b+o,p.h(q,r+o))},
n(a){return A.Ei(a,"[","]")},
$iN:1,
$iq:1,
$iF:1}
A.a1.prototype={
J(a,b,c){var s=A.z(this)
return A.FL(this,s.i("a1.K"),s.i("a1.V"),b,c)},
ac(a,b){var s,r,q,p=A.z(this)
p.i("~(a1.K,a1.V)").a(b)
for(s=this.gaa(),s=s.gD(s),p=p.i("a1.V");s.l();){r=s.gq()
q=this.h(0,r)
b.$2(r,q==null?p.a(q):q)}},
gag(){return this.gaa().b0(0,new A.n3(this),A.z(this).i("W<a1.K,a1.V>"))},
kx(a,b,c,d){var s,r,q,p,o,n=A.z(this)
n.F(c).F(d).i("W<1,2>(a1.K,a1.V)").a(b)
s=A.x(c,d)
for(r=this.gaa(),r=r.gD(r),n=n.i("a1.V");r.l();){q=r.gq()
p=this.h(0,q)
o=b.$2(q,p==null?n.a(p):p)
s.j(0,o.a,o.b)}return s},
bY(a,b){var s,r,q,p,o,n=this,m=A.z(n)
m.i("A(a1.K,a1.V)").a(b)
s=A.c([],m.i("O<a1.K>"))
for(r=n.gaa(),r=r.gD(r),m=m.i("a1.V");r.l();){q=r.gq()
p=n.h(0,q)
if(b.$2(q,p==null?m.a(p):p))B.b.t(s,q)}for(m=s.length,o=0;o<s.length;s.length===m||(0,A.o)(s),++o)n.U(0,s[o])},
T(a){return this.gaa().p(0,a)},
gm(a){var s=this.gaa()
return s.gm(s)},
gL(a){var s=this.gaa()
return s.gL(s)},
gY(a){var s=this.gaa()
return s.gY(s)},
n(a){return A.n4(this)},
$iB:1}
A.n3.prototype={
$1(a){var s=this.a,r=A.z(s)
r.i("a1.K").a(a)
s=s.h(0,a)
if(s==null)s=r.i("a1.V").a(s)
return new A.W(a,s,r.i("W<a1.K,a1.V>"))},
$S(){return A.z(this.a).i("W<a1.K,a1.V>(a1.K)")}}
A.n5.prototype={
$2(a,b){var s,r=this.a
if(!r.a)this.b.a+=", "
r.a=!1
r=this.b
s=A.a(a)
r.a=(r.a+=s)+": "
s=A.a(b)
r.a+=s},
$S:41}
A.k6.prototype={
j(a,b,c){var s=A.z(this)
s.c.a(b)
s.y[1].a(c)
throw A.l(A.al("Cannot modify unmodifiable map"))}}
A.fy.prototype={
J(a,b,c){return this.a.J(0,b,c)},
h(a,b){return this.a.h(0,b)},
j(a,b,c){var s=A.z(this)
this.a.j(0,s.c.a(b),s.y[1].a(c))},
ac(a,b){this.a.ac(0,A.z(this).i("~(1,2)").a(b))},
gL(a){var s=this.a
return s.gL(s)},
gY(a){var s=this.a
return s.gY(s)},
gm(a){var s=this.a
return s.gm(s)},
gaa(){return this.a.gaa()},
n(a){return this.a.n(0)},
gag(){return this.a.gag()},
$iB:1}
A.dS.prototype={
J(a,b,c){return new A.dS(this.a.J(0,b,c),b.i("@<0>").F(c).i("dS<1,2>"))}}
A.cJ.prototype={
gL(a){return this.gm(this)===0},
gY(a){return this.gm(this)!==0},
u(a,b){var s
for(s=J.X(A.z(this).i("q<1>").a(b));s.l();)this.t(0,s.gq())},
b0(a,b,c){var s=A.z(this)
return new A.dz(this,s.F(c).i("1(2)").a(b),s.i("@<1>").F(c).i("dz<1,2>"))},
n(a){return A.Ei(this,"{","}")},
B(a,b){var s,r,q=this.gD(this)
if(!q.l())return""
s=J.br(q.gq())
if(!q.l())return s
if(b.length===0){r=s
do r+=A.a(q.gq())
while(q.l())}else{r=s
do r=r+b+A.a(q.gq())
while(q.l())}return r.charCodeAt(0)==0?r:r},
aA(a,b){var s
A.z(this).i("A(1)").a(b)
for(s=this.gD(this);s.l();)if(b.$1(s.gq()))return!0
return!1},
aK(a,b){return A.jc(this,b,A.z(this).c)},
aE(a,b){return A.G0(this,b,A.z(this).c)},
gC(a){var s=this.gD(this)
if(!s.l())throw A.l(A.ag())
return s.gq()},
a0(a,b){var s,r
A.aG(b,"index")
s=this.gD(this)
for(r=b;s.l();){if(r===0)return s.gq();--r}throw A.l(A.mP(b,b-r,this,"index"))},
$iN:1,
$iq:1,
$icd:1}
A.hw.prototype={
ka(a){var s,r,q=this.fO()
for(s=this.gD(this);s.l();){r=s.gq()
if(!a.p(0,r))q.t(0,r)}return q}}
A.hI.prototype={}
A.jR.prototype={
h(a,b){var s,r=this.b
if(r==null)return this.c.h(0,b)
else if(typeof b!="string")return null
else{s=r[b]
return typeof s=="undefined"?this.ji(b):s}},
gm(a){return this.b==null?this.c.a:this.ca().length},
gL(a){return this.gm(0)===0},
gY(a){return this.gm(0)>0},
gaa(){if(this.b==null){var s=this.c
return new A.aX(s,A.z(s).i("aX<1>"))}return new A.jS(this)},
j(a,b,c){var s,r,q=this
A.n(b)
if(q.b==null)q.c.j(0,b,c)
else if(q.T(b)){s=q.b
s[b]=c
r=q.a
if(r==null?s!=null:r!==s)r[b]=null}else q.hb().j(0,b,c)},
T(a){if(this.b==null)return this.c.T(a)
if(typeof a!="string")return!1
return Object.prototype.hasOwnProperty.call(this.a,a)},
U(a,b){if(this.b!=null&&!this.T(b))return null
return this.hb().U(0,b)},
ac(a,b){var s,r,q,p,o=this
t.lc.a(b)
if(o.b==null)return o.c.ac(0,b)
s=o.ca()
for(r=0;r<s.length;++r){q=s[r]
p=o.b[q]
if(typeof p=="undefined"){p=A.C8(o.a[q])
o.b[q]=p}b.$2(q,p)
if(s!==o.c)throw A.l(A.ap(o))}},
ca(){var s=t.g.a(this.c)
if(s==null)s=this.c=A.c(Object.keys(this.a),t.s)
return s},
hb(){var s,r,q,p,o,n=this
if(n.b==null)return n.c
s=A.x(t.N,t.z)
r=n.ca()
for(q=0;p=r.length,q<p;++q){o=r[q]
s.j(0,o,n.h(0,o))}if(p===0)B.b.t(r,"")
else B.b.a8(r)
n.a=n.b=null
return n.c=s},
ji(a){var s
if(!Object.prototype.hasOwnProperty.call(this.a,a))return null
s=A.C8(this.a[a])
return this.b[a]=s}}
A.jS.prototype={
gm(a){return this.a.gm(0)},
a0(a,b){var s=this.a
if(s.b==null)s=s.gaa().a0(0,b)
else{s=s.ca()
if(!(b>=0&&b<s.length))return A.i(s,b)
s=s[b]}return s},
gD(a){var s=this.a
if(s.b==null){s=s.gaa()
s=s.gD(s)}else{s=s.ca()
s=new J.bt(s,s.length,A.D(s).i("bt<1>"))}return s},
p(a,b){return this.a.T(b)}}
A.BT.prototype={
$0(){var s,r
try{s=new TextDecoder("utf-8",{fatal:true})
return s}catch(r){}return null},
$S:39}
A.BS.prototype={
$0(){var s,r
try{s=new TextDecoder("utf-8",{fatal:false})
return s}catch(r){}return null},
$S:39}
A.i_.prototype={
gbn(){return"us-ascii"},
dk(a){return B.aW.b6(a)},
cq(a){var s
t.L.a(a)
s=B.aV.b6(a)
return s}}
A.BO.prototype={
b6(a){var s,r,q,p=a.length,o=A.cH(0,null,p),n=new Uint8Array(o)
for(s=~this.a,r=0;r<o;++r){if(!(r<p))return A.i(a,r)
q=a.charCodeAt(r)
if((q&s)!==0)throw A.l(A.hZ(a,"string","Contains invalid characters."))
if(!(r<o))return A.i(n,r)
n[r]=q}return n}}
A.kF.prototype={}
A.BN.prototype={
b6(a){var s,r,q,p,o
t.L.a(a)
s=a.length
r=A.cH(0,null,s)
for(q=~this.b,p=0;p<r;++p){if(!(p<s))return A.i(a,p)
o=a[p]
if((o&q)!==0){if(!this.a)throw A.l(A.aF("Invalid value in input: "+o,null,null))
return this.iW(a,0,r)}}return A.fU(a,0,r)},
iW(a,b,c){var s,r,q,p,o
t.L.a(a)
for(s=~this.b,r=a.length,q=b,p="";q<c;++q){if(!(q<r))return A.i(a,q)
o=a[q]
p+=A.am((o&s)!==0?65533:o)}return p.charCodeAt(0)==0?p:p}}
A.kE.prototype={}
A.i2.prototype={
kD(a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",a1="Invalid base64 encoding length ",a2=a3.length
a5=A.cH(a4,a5,a2)
s=$.HP()
for(r=s.length,q=a4,p=q,o=null,n=-1,m=-1,l=0;q<a5;q=k){k=q+1
if(!(q<a2))return A.i(a3,q)
j=a3.charCodeAt(q)
if(j===37){i=k+2
if(i<=a5){if(!(k<a2))return A.i(a3,k)
h=A.Dz(a3.charCodeAt(k))
g=k+1
if(!(g<a2))return A.i(a3,g)
f=A.Dz(a3.charCodeAt(g))
e=h*16+f-(f&256)
if(e===37)e=-1
k=i}else e=-1}else e=j
if(0<=e&&e<=127){if(!(e>=0&&e<r))return A.i(s,e)
d=s[e]
if(d>=0){if(!(d<64))return A.i(a0,d)
e=a0.charCodeAt(d)
if(e===j)continue
j=e}else{if(d===-1){if(n<0){g=o==null?null:o.a.length
if(g==null)g=0
n=g+(q-p)
m=q}++l
if(j===61)continue}j=e}if(d!==-2){if(o==null){o=new A.ar("")
g=o}else g=o
g.a+=B.a.A(a3,p,q)
c=A.am(j)
g.a+=c
p=k
continue}}throw A.l(A.aF("Invalid base64 data",a3,q))}if(o!=null){a2=B.a.A(a3,p,a5)
a2=o.a+=a2
r=a2.length
if(n>=0)A.Fo(a3,m,a5,n,l,r)
else{b=B.e.an(r-1,4)+1
if(b===1)throw A.l(A.aF(a1,a3,a5))
while(b<4){a2+="="
o.a=a2;++b}}a2=o.a
return B.a.bp(a3,a4,a5,a2.charCodeAt(0)==0?a2:a2)}a=a5-a4
if(n>=0)A.Fo(a3,m,a5,n,l,a)
else{b=B.e.an(a,4)
if(b===1)throw A.l(A.aF(a1,a3,a5))
if(b>1)a3=B.a.bp(a3,a5,a5,b===2?"==":"=")}return a3}}
A.lT.prototype={}
A.lZ.prototype={}
A.jr.prototype={
t(a,b){var s,r,q,p,o,n=this
t.fm.a(b)
s=n.b
r=n.c
q=J.aa(b)
if(q.gm(b)>s.length-r){s=n.b
p=q.gm(b)+s.length-1
p|=B.e.cj(p,1)
p|=p>>>2
p|=p>>>4
p|=p>>>8
o=new Uint8Array((((p|p>>>16)>>>0)+1)*2)
s=n.b
B.P.cR(o,0,s.length,s)
n.b=o}s=n.b
r=n.c
B.P.cR(s,r,r+q.gm(b),b)
n.c=n.c+q.gm(b)},
df(){this.a.$1(B.P.b4(this.b,0,this.c))}}
A.cu.prototype={}
A.ic.prototype={}
A.d1.prototype={}
A.fw.prototype={
n(a){var s=A.il(this.a)
return(this.b!=null?"Converting object to an encodable object failed:":"Converting object did not return an encodable object:")+" "+s}}
A.iz.prototype={
n(a){return"Cyclic error in JSON stringify"}}
A.iy.prototype={
bj(a,b){var s=A.M_(a,this.gk8().a)
return s},
aP(a,b){var s=A.Km(a,this.gkc().b,null)
return s},
gkc(){return B.bf},
gk8(){return B.be}}
A.mY.prototype={}
A.mX.prototype={}
A.zt.prototype={
hP(a){var s,r,q,p,o,n,m=a.length
for(s=this.c,r=0,q=0;q<m;++q){p=a.charCodeAt(q)
if(p>92){if(p>=55296){o=p&64512
if(o===55296){n=q+1
n=!(n<m&&(a.charCodeAt(n)&64512)===56320)}else n=!1
if(!n)if(o===56320){o=q-1
o=!(o>=0&&(a.charCodeAt(o)&64512)===55296)}else o=!1
else o=!0
if(o){if(q>r)s.a+=B.a.A(a,r,q)
r=q+1
o=A.am(92)
s.a+=o
o=A.am(117)
s.a+=o
o=A.am(100)
s.a+=o
o=p>>>8&15
o=A.am(o<10?48+o:87+o)
s.a+=o
o=p>>>4&15
o=A.am(o<10?48+o:87+o)
s.a+=o
o=p&15
o=A.am(o<10?48+o:87+o)
s.a+=o}}continue}if(p<32){if(q>r)s.a+=B.a.A(a,r,q)
r=q+1
o=A.am(92)
s.a+=o
switch(p){case 8:o=A.am(98)
s.a+=o
break
case 9:o=A.am(116)
s.a+=o
break
case 10:o=A.am(110)
s.a+=o
break
case 12:o=A.am(102)
s.a+=o
break
case 13:o=A.am(114)
s.a+=o
break
default:o=A.am(117)
s.a+=o
o=A.am(48)
s.a=(s.a+=o)+o
o=p>>>4&15
o=A.am(o<10?48+o:87+o)
s.a+=o
o=p&15
o=A.am(o<10?48+o:87+o)
s.a+=o
break}}else if(p===34||p===92){if(q>r)s.a+=B.a.A(a,r,q)
r=q+1
o=A.am(92)
s.a+=o
o=A.am(p)
s.a+=o}}if(r===0)s.a+=a
else if(r<m)s.a+=B.a.A(a,r,m)},
e0(a){var s,r,q,p
for(s=this.a,r=s.length,q=0;q<r;++q){p=s[q]
if(a==null?p==null:a===p)throw A.l(new A.iz(a,null))}B.b.t(s,a)},
dN(a){var s,r,q,p,o=this
if(o.hO(a))return
o.e0(a)
try{s=o.b.$1(a)
if(!o.hO(s)){q=A.FH(a,null,o.gfS())
throw A.l(q)}q=o.a
if(0>=q.length)return A.i(q,-1)
q.pop()}catch(p){r=A.ae(p)
q=A.FH(a,r,o.gfS())
throw A.l(q)}},
hO(a){var s,r,q=this
if(typeof a=="number"){if(!isFinite(a))return!1
q.c.a+=B.f.n(a)
return!0}else if(a===!0){q.c.a+="true"
return!0}else if(a===!1){q.c.a+="false"
return!0}else if(a==null){q.c.a+="null"
return!0}else if(typeof a=="string"){s=q.c
s.a+='"'
q.hP(a)
s.a+='"'
return!0}else if(t.j.b(a)){q.e0(a)
q.lb(a)
s=q.a
if(0>=s.length)return A.i(s,-1)
s.pop()
return!0}else if(t.f.b(a)){q.e0(a)
r=q.lc(a)
s=q.a
if(0>=s.length)return A.i(s,-1)
s.pop()
return r}else return!1},
lb(a){var s,r,q=this.c
q.a+="["
s=J.aa(a)
if(s.gY(a)){this.dN(s.h(a,0))
for(r=1;r<s.gm(a);++r){q.a+=","
this.dN(s.h(a,r))}}q.a+="]"},
lc(a){var s,r,q,p,o,n,m=this,l={}
if(a.gL(a)){m.c.a+="{}"
return!0}s=a.gm(a)*2
r=A.bf(s,null,!1,t.X)
q=l.a=0
l.b=!0
a.ac(0,new A.zu(l,r))
if(!l.b)return!1
p=m.c
p.a+="{"
for(o='"';q<s;q+=2,o=',"'){p.a+=o
m.hP(A.n(r[q]))
p.a+='":'
n=q+1
if(!(n<s))return A.i(r,n)
m.dN(r[n])}p.a+="}"
return!0}}
A.zu.prototype={
$2(a,b){var s,r
if(typeof a!="string")this.a.b=!1
s=this.b
r=this.a
B.b.j(s,r.a++,a)
B.b.j(s,r.a++,b)},
$S:41}
A.zs.prototype={
gfS(){var s=this.c.a
return s.charCodeAt(0)==0?s:s}}
A.iB.prototype={
gbn(){return"iso-8859-1"},
dk(a){return B.bh.b6(a)},
cq(a){var s
t.L.a(a)
s=B.bg.b6(a)
return s}}
A.n_.prototype={}
A.mZ.prototype={}
A.jl.prototype={
gbn(){return"utf-8"},
cq(a){t.L.a(a)
return B.dl.b6(a)},
dk(a){return B.b6.b6(a)}}
A.nI.prototype={
b6(a){var s,r,q,p=a.length,o=A.cH(0,null,p)
if(o===0)return new Uint8Array(0)
s=new Uint8Array(o*3)
r=new A.BU(s)
if(r.j2(a,0,o)!==o){q=o-1
if(!(q>=0&&q<p))return A.i(a,q)
r.en()}return B.P.b4(s,0,r.b)}}
A.BU.prototype={
en(){var s,r=this,q=r.c,p=r.b,o=r.b=p+1
q.$flags&2&&A.aC(q)
s=q.length
if(!(p<s))return A.i(q,p)
q[p]=239
p=r.b=o+1
if(!(o<s))return A.i(q,o)
q[o]=191
r.b=p+1
if(!(p<s))return A.i(q,p)
q[p]=189},
jH(a,b){var s,r,q,p,o,n=this
if((b&64512)===56320){s=65536+((a&1023)<<10)|b&1023
r=n.c
q=n.b
p=n.b=q+1
r.$flags&2&&A.aC(r)
o=r.length
if(!(q<o))return A.i(r,q)
r[q]=s>>>18|240
q=n.b=p+1
if(!(p<o))return A.i(r,p)
r[p]=s>>>12&63|128
p=n.b=q+1
if(!(q<o))return A.i(r,q)
r[q]=s>>>6&63|128
n.b=p+1
if(!(p<o))return A.i(r,p)
r[p]=s&63|128
return!0}else{n.en()
return!1}},
j2(a,b,c){var s,r,q,p,o,n,m,l,k=this
if(b!==c){s=c-1
if(!(s>=0&&s<a.length))return A.i(a,s)
s=(a.charCodeAt(s)&64512)===55296}else s=!1
if(s)--c
for(s=k.c,r=s.$flags|0,q=s.length,p=a.length,o=b;o<c;++o){if(!(o<p))return A.i(a,o)
n=a.charCodeAt(o)
if(n<=127){m=k.b
if(m>=q)break
k.b=m+1
r&2&&A.aC(s)
s[m]=n}else{m=n&64512
if(m===55296){if(k.b+4>q)break
m=o+1
if(!(m<p))return A.i(a,m)
if(k.jH(n,a.charCodeAt(m)))o=m}else if(m===56320){if(k.b+3>q)break
k.en()}else if(n<=2047){m=k.b
l=m+1
if(l>=q)break
k.b=l
r&2&&A.aC(s)
if(!(m<q))return A.i(s,m)
s[m]=n>>>6|192
k.b=l+1
s[l]=n&63|128}else{m=k.b
if(m+2>=q)break
l=k.b=m+1
r&2&&A.aC(s)
if(!(m<q))return A.i(s,m)
s[m]=n>>>12|224
m=k.b=l+1
if(!(l<q))return A.i(s,l)
s[l]=n>>>6&63|128
k.b=m+1
if(!(m<q))return A.i(s,m)
s[m]=n&63|128}}}return o}}
A.nH.prototype={
b6(a){return new A.BR(this.a).iV(t.L.a(a),0,null,!0)}}
A.BR.prototype={
iV(a,b,c,d){var s,r,q,p,o,n,m,l=this
t.L.a(a)
s=A.cH(b,c,J.at(a))
if(b===s)return""
if(a instanceof Uint8Array){r=a
q=r
p=0}else{q=A.L3(a,b,s)
s-=b
p=b
b=0}if(s-b>=15){o=l.a
n=A.L2(o,q,b,s)
if(n!=null){if(!o)return n
if(n.indexOf("\ufffd")<0)return n}}n=l.e8(q,b,s,!0)
o=l.b
if((o&1)!==0){m=A.L4(o)
l.b=0
throw A.l(A.aF(m,a,p+l.c))}return n},
e8(a,b,c,d){var s,r,q=this
if(c-b>1000){s=B.e.a3(b+c,2)
r=q.e8(a,b,s,!1)
if((q.b&1)!==0)return r
return r+q.e8(a,s,c,d)}return q.k7(a,b,c,d)},
k7(a,b,a0,a1){var s,r,q,p,o,n,m,l,k=this,j="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFFFFFFFFFFFFFFFFGGGGGGGGGGGGGGGGHHHHHHHHHHHHHHHHHHHHHHHHHHHIHHHJEEBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKCCCCCCCCCCCCDCLONNNMEEEEEEEEEEE",i=" \x000:XECCCCCN:lDb \x000:XECCCCCNvlDb \x000:XECCCCCN:lDb AAAAA\x00\x00\x00\x00\x00AAAAA00000AAAAA:::::AAAAAGG000AAAAA00KKKAAAAAG::::AAAAA:IIIIAAAAA000\x800AAAAA\x00\x00\x00\x00 AAAAA",h=65533,g=k.b,f=k.c,e=new A.ar(""),d=b+1,c=a.length
if(!(b>=0&&b<c))return A.i(a,b)
s=a[b]
A:for(r=k.a;;){for(;;d=o){if(!(s>=0&&s<256))return A.i(j,s)
q=j.charCodeAt(s)&31
f=g<=32?s&61694>>>q:(s&63|f<<6)>>>0
p=g+q
if(!(p>=0&&p<144))return A.i(i,p)
g=i.charCodeAt(p)
if(g===0){p=A.am(f)
e.a+=p
if(d===a0)break A
break}else if((g&1)!==0){if(r)switch(g){case 69:case 67:p=A.am(h)
e.a+=p
break
case 65:p=A.am(h)
e.a+=p;--d
break
default:p=A.am(h)
e.a=(e.a+=p)+p
break}else{k.b=g
k.c=d-1
return""}g=0}if(d===a0)break A
o=d+1
if(!(d>=0&&d<c))return A.i(a,d)
s=a[d]}o=d+1
if(!(d>=0&&d<c))return A.i(a,d)
s=a[d]
if(s<128){for(;;){if(!(o<a0)){n=a0
break}m=o+1
if(!(o>=0&&o<c))return A.i(a,o)
s=a[o]
if(s>=128){n=m-1
o=m
break}o=m}if(n-d<20)for(l=d;l<n;++l){if(!(l<c))return A.i(a,l)
p=A.am(a[l])
e.a+=p}else{p=A.fU(a,d,n)
e.a+=p}if(n===a0)break A
d=o}else d=o}if(a1&&g>32)if(r){c=A.am(h)
e.a+=c}else{k.b=77
k.c=a0
return""}k.b=g
k.c=f
c=e.a
return c.charCodeAt(0)==0?c:c}}
A.id.prototype={
$0(){var s=this
return A.Z(A.ak("("+s.a+", "+s.b+", "+s.c+", "+s.d+", "+s.e+", "+s.f+", "+s.r+", "+s.w+")",null))},
$S:107}
A.b2.prototype={
P(a,b){if(b==null)return!1
return b instanceof A.b2&&this.a===b.a&&this.b===b.b&&this.c===b.c},
gN(a){return A.cE(this.a,this.b,B.p,B.p)},
a9(a,b){var s
t.cs.a(b)
s=B.e.a9(this.a,b.a)
if(s!==0)return s
return B.e.a9(this.b,b.b)},
n(a){var s=this,r=A.Iy(A.bJ(s)),q=A.ie(A.cF(s)),p=A.ie(A.fI(s)),o=A.ie(A.En(s)),n=A.ie(A.Eo(s)),m=A.ie(A.IX(s)),l=A.Fx(A.IW(s)),k=s.b,j=k===0?"":A.Fx(k)
k=r+"-"+q
if(s.c)return k+"-"+p+" "+o+":"+n+":"+m+"."+l+j+"Z"
else return k+"-"+p+" "+o+":"+n+":"+m+"."+l+j},
$iay:1}
A.c8.prototype={
P(a,b){if(b==null)return!1
return b instanceof A.c8&&this.a===b.a},
gN(a){return B.e.gN(this.a)},
a9(a,b){return B.e.a9(this.a,t.jS.a(b).a)},
n(a){var s,r,q,p,o,n=this.a,m=B.e.a3(n,36e8),l=n%36e8
if(n<0){m=0-m
n=0-l
s="-"}else{n=l
s=""}r=B.e.a3(n,6e7)
n%=6e7
q=r<10?"0":""
p=B.e.a3(n,1e6)
o=p<10?"0":""
return s+m+":"+q+r+":"+o+p+"."+B.a.bo(B.e.n(n%1e6),6,"0")},
$iay:1}
A.wb.prototype={
n(a){return this.b5()}}
A.ao.prototype={
gc4(){return A.IV(this)}}
A.i0.prototype={
n(a){var s=this.a
if(s!=null)return"Assertion failed: "+A.il(s)
return"Assertion failed"}}
A.cQ.prototype={}
A.bQ.prototype={
gea(){return"Invalid argument"+(!this.a?"(s)":"")},
ge9(){return""},
n(a){var s=this,r=s.c,q=r==null?"":" ("+r+")",p=s.d,o=p==null?"":": "+A.a(p),n=s.gea()+q+o
if(!s.a)return n
return n+s.ge9()+": "+A.il(s.geR())},
geR(){return this.b}}
A.ev.prototype={
geR(){return A.aw(this.b)},
gea(){return"RangeError"},
ge9(){var s,r=this.e,q=this.f
if(r==null)s=q!=null?": Not less than or equal to "+A.a(q):""
else if(q==null)s=": Not greater than or equal to "+A.a(r)
else if(q>r)s=": Not in inclusive range "+A.a(r)+".."+A.a(q)
else s=q<r?": Valid value range is empty":": Only valid value is "+A.a(r)
return s}}
A.ir.prototype={
geR(){return A.I(this.b)},
gea(){return"RangeError"},
ge9(){if(A.I(this.b)<0)return": index must not be negative"
var s=this.f
if(s===0)return": no indices are valid"
return": index should be less than "+s},
gm(a){return this.f}}
A.fX.prototype={
n(a){return"Unsupported operation: "+this.a}}
A.jf.prototype={
n(a){return"UnimplementedError: "+this.a}}
A.cM.prototype={
n(a){return"Bad state: "+this.a}}
A.ib.prototype={
n(a){var s=this.a
if(s==null)return"Concurrent modification during iteration."
return"Concurrent modification during iteration: "+A.il(s)+"."}}
A.iO.prototype={
n(a){return"Out of Memory"},
gc4(){return null},
$iao:1}
A.fS.prototype={
n(a){return"Stack Overflow"},
gc4(){return null},
$iao:1}
A.jI.prototype={
n(a){return"Exception: "+this.a},
$iaQ:1}
A.bn.prototype={
n(a){var s,r,q,p,o,n,m,l,k,j,i,h=this.a,g=""!==h?"FormatException: "+h:"FormatException",f=this.c,e=this.b
if(typeof e=="string"){if(f!=null)s=f<0||f>e.length
else s=!1
if(s)f=null
if(f==null){if(e.length>78)e=B.a.A(e,0,75)+"..."
return g+"\n"+e}for(r=e.length,q=1,p=0,o=!1,n=0;n<f;++n){if(!(n<r))return A.i(e,n)
m=e.charCodeAt(n)
if(m===10){if(p!==n||!o)++q
p=n+1
o=!1}else if(m===13){++q
p=n+1
o=!0}}g=q>1?g+(" (at line "+q+", character "+(f-p+1)+")\n"):g+(" (at character "+(f+1)+")\n")
for(n=f;n<r;++n){if(!(n>=0))return A.i(e,n)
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
k=""}return g+l+B.a.A(e,i,j)+k+"\n"+B.a.aT(" ",f-i+l.length)+"^\n"}else return f!=null?g+(" (at offset "+A.a(f)+")"):g},
$iaQ:1,
geT(){return this.a},
gcT(){return this.b},
gah(){return this.c}}
A.q.prototype={
cn(a,b){return A.m5(this,A.z(this).i("q.E"),b)},
b0(a,b,c){var s=A.z(this)
return A.fz(this,s.F(c).i("1(q.E)").a(b),s.i("q.E"),c)},
p(a,b){var s
for(s=this.gD(this);s.l();)if(J.j(s.gq(),b))return!0
return!1},
aC(a,b,c,d){var s,r
d.a(b)
A.z(this).F(d).i("1(1,q.E)").a(c)
for(s=this.gD(this),r=b;s.l();)r=c.$2(r,s.gq())
return r},
B(a,b){var s,r,q=this.gD(this)
if(!q.l())return""
s=J.br(q.gq())
if(!q.l())return s
if(b.length===0){r=s
do r+=J.br(q.gq())
while(q.l())}else{r=s
do r=r+b+J.br(q.gq())
while(q.l())}return r.charCodeAt(0)==0?r:r},
b3(a,b){var s=A.z(this).i("q.E")
if(b)s=A.R(this,s)
else{s=A.R(this,s)
s.$flags=1
s=s}return s},
aX(a){return this.b3(0,!0)},
gm(a){var s,r=this.gD(this)
for(s=0;r.l();)++s
return s},
gL(a){return!this.gD(this).l()},
gY(a){return!this.gL(this)},
aK(a,b){return A.jc(this,b,A.z(this).i("q.E"))},
aE(a,b){return A.G0(this,b,A.z(this).i("q.E"))},
gC(a){var s=this.gD(this)
if(!s.l())throw A.l(A.ag())
return s.gq()},
a0(a,b){var s,r
A.aG(b,"index")
s=this.gD(this)
for(r=b;s.l();){if(r===0)return s.gq();--r}throw A.l(A.mP(b,b-r,this,"index"))},
n(a){return A.IH(this,"(",")")}}
A.W.prototype={
n(a){return"MapEntry("+A.a(this.a)+": "+A.a(this.b)+")"}}
A.aq.prototype={
gN(a){return A.E.prototype.gN.call(this,0)},
n(a){return"null"}}
A.E.prototype={$iE:1,
P(a,b){return this===b},
gN(a){return A.eu(this)},
n(a){return"Instance of '"+A.iT(this)+"'"},
gad(a){return A.bO(this)},
toString(){return this.n(this)}}
A.k3.prototype={
n(a){return""},
$ibo:1}
A.ns.prototype={
gkb(){var s,r=this.b
if(r==null)r=$.Ep.$0()
s=r-this.a
if($.Fa()===1000)return s
return B.e.a3(s,1000)}}
A.ar.prototype={
gm(a){return this.a.length},
n(a){var s=this.a
return s.charCodeAt(0)==0?s:s},
$iJ8:1}
A.nG.prototype={
$2(a,b){throw A.l(A.aF("Illegal IPv6 address, "+a,this.a,b))},
$S:143}
A.hJ.prototype={
gh3(){var s,r,q,p,o=this,n=o.w
if(n===$){s=o.a
r=s.length!==0?s+":":""
q=o.c
p=q==null
if(!p||s==="file"){s=r+"//"
r=o.b
if(r.length!==0)s=s+r+"@"
if(!p)s+=q
r=o.d
if(r!=null)s=s+":"+A.a(r)}else s=r
s+=o.e
r=o.f
if(r!=null)s=s+"?"+r
r=o.r
if(r!=null)s=s+"#"+r
n=o.w=s.charCodeAt(0)==0?s:s}return n},
gkR(){var s,r,q,p=this,o=p.x
if(o===$){s=p.e
r=s.length
if(r!==0){if(0>=r)return A.i(s,0)
r=s.charCodeAt(0)===47}else r=!1
if(r)s=B.a.M(s,1)
q=s.length===0?B.L:A.FK(new A.U(A.c(s.split("/"),t.s),t.ha.a(A.Hb()),t.iZ),t.N)
p.x!==$&&A.Hv()
o=p.x=q}return o},
gN(a){var s,r=this,q=r.y
if(q===$){s=B.a.gN(r.gh3())
r.y!==$&&A.Hv()
r.y=s
q=s}return q},
gf7(){return this.b},
gbD(){var s=this.c
if(s==null)return""
if(B.a.E(s,"[")&&!B.a.a2(s,"v",1))return B.a.A(s,1,s.length-1)
return s},
gbb(){var s=this.d
return s==null?A.Gx(this.a):s},
gcH(){var s=this.f
return s==null?"":s},
gdt(){var s=this.r
return s==null?"":s},
kr(a){var s=this.a
if(a.length!==s.length)return!1
return A.Lf(a,s,0)>=0},
hK(a){var s,r,q,p,o,n,m,l,k=this,j=k.a
if(a!=null){a=A.EG(a,0,a.length)
s=a!==j}else{a=j
s=!1}r=a==="file"
q=k.b
p=k.d
if(s)p=A.BQ(p,a)
o=k.c
if(!(o!=null))o=q.length!==0||p!=null||r?"":null
n=k.e
if(!r)m=o!=null&&n.length!==0
else m=!0
if(m&&!B.a.E(n,"/"))n="/"+n
l=n
return A.hK(a,q,o,p,l,k.f,k.r)},
fM(a,b){var s,r,q,p,o,n,m,l,k
for(s=0,r=0;B.a.a2(b,"../",r);){r+=3;++s}q=B.a.bU(a,"/")
p=a.length
for(;;){if(!(q>0&&s>0))break
o=B.a.dC(a,"/",q-1)
if(o<0)break
n=q-o
m=n!==2
l=!1
if(!m||n===3){k=o+1
if(!(k<p))return A.i(a,k)
if(a.charCodeAt(k)===46)if(m){m=o+2
if(!(m<p))return A.i(a,m)
m=a.charCodeAt(m)===46}else m=!0
else m=l}else m=l
if(m)break;--s
q=o}return B.a.bp(a,q+1,null,B.a.M(b,r-3*s))},
bc(a){return this.cL(A.jj(a))},
cL(a){var s,r,q,p,o,n,m,l,k,j,i,h=this
if(a.gav().length!==0)return a
else{s=h.a
if(a.geM()){r=a.hK(s)
return r}else{q=h.b
p=h.c
o=h.d
n=h.e
if(a.ghv())m=a.gdu()?a.gcH():h.f
else{l=A.L1(h,n)
if(l>0){k=B.a.A(n,0,l)
n=a.geL()?k+A.e5(a.gaQ()):k+A.e5(h.fM(B.a.M(n,k.length),a.gaQ()))}else if(a.geL())n=A.e5(a.gaQ())
else if(n.length===0)if(p==null)n=s.length===0?a.gaQ():A.e5(a.gaQ())
else n=A.e5("/"+a.gaQ())
else{j=h.fM(n,a.gaQ())
r=s.length===0
if(!r||p!=null||B.a.E(n,"/"))n=A.e5(j)
else n=A.EI(j,!r||p!=null)}m=a.gdu()?a.gcH():null}}}i=a.geN()?a.gdt():null
return A.hK(s,q,p,o,n,m,i)},
geM(){return this.c!=null},
gdu(){return this.f!=null},
geN(){return this.r!=null},
ghv(){return this.e.length===0},
geL(){return B.a.E(this.e,"/")},
f6(){var s,r=this,q=r.a
if(q!==""&&q!=="file")throw A.l(A.al("Cannot extract a file path from a "+q+" URI"))
q=r.f
if((q==null?"":q)!=="")throw A.l(A.al(u.y))
q=r.r
if((q==null?"":q)!=="")throw A.l(A.al(u.l))
if(r.c!=null&&r.gbD()!=="")A.Z(A.al(u.j))
s=r.gkR()
A.KX(s,!1)
q=A.nv(B.a.E(r.e,"/")?"/":"",s,"/")
q=q.charCodeAt(0)==0?q:q
return q},
n(a){return this.gh3()},
P(a,b){var s,r,q,p=this
if(b==null)return!1
if(p===b)return!0
s=!1
if(t.jJ.b(b))if(p.a===b.gav())if(p.c!=null===b.geM())if(p.b===b.gf7())if(p.gbD()===b.gbD())if(p.gbb()===b.gbb())if(p.e===b.gaQ()){r=p.f
q=r==null
if(!q===b.gdu()){if(q)r=""
if(r===b.gcH()){r=p.r
q=r==null
if(!q===b.geN()){s=q?"":r
s=s===b.gdt()}}}}return s},
$ijh:1,
gav(){return this.a},
gaQ(){return this.e}}
A.nE.prototype={
ghN(){var s,r,q,p,o=this,n=null,m=o.c
if(m==null){m=o.b
if(0>=m.length)return A.i(m,0)
s=o.a
m=m[0]+1
r=B.a.b_(s,"?",m)
q=s.length
if(r>=0){p=A.hL(s,r+1,q,256,!1,!1)
q=r}else p=n
m=o.c=new A.jv("data","",n,n,A.hL(s,m,q,128,!1,!1),p,n)}return m},
n(a){var s,r=this.b
if(0>=r.length)return A.i(r,0)
s=this.a
return r[0]===-1?"data:"+s:s}}
A.bM.prototype={
geM(){return this.c>0},
geO(){return this.c>0&&this.d+1<this.e},
gdu(){return this.f<this.r},
geN(){return this.r<this.a.length},
geL(){return B.a.a2(this.a,"/",this.e)},
ghv(){return this.e===this.f},
gav(){var s=this.w
return s==null?this.w=this.iT():s},
iT(){var s,r=this,q=r.b
if(q<=0)return""
s=q===4
if(s&&B.a.E(r.a,"http"))return"http"
if(q===5&&B.a.E(r.a,"https"))return"https"
if(s&&B.a.E(r.a,"file"))return"file"
if(q===7&&B.a.E(r.a,"package"))return"package"
return B.a.A(r.a,0,q)},
gf7(){var s=this.c,r=this.b+3
return s>r?B.a.A(this.a,r,s-1):""},
gbD(){var s=this.c
return s>0?B.a.A(this.a,s,this.d):""},
gbb(){var s,r=this
if(r.geO())return A.e8(B.a.A(r.a,r.d+1,r.e),null,null)
s=r.b
if(s===4&&B.a.E(r.a,"http"))return 80
if(s===5&&B.a.E(r.a,"https"))return 443
return 0},
gaQ(){return B.a.A(this.a,this.e,this.f)},
gcH(){var s=this.f,r=this.r
return s<r?B.a.A(this.a,s+1,r):""},
gdt(){var s=this.r,r=this.a
return s<r.length?B.a.M(r,s+1):""},
fK(a){var s=this.d+1
return s+a.length===this.e&&B.a.a2(this.a,a,s)},
kZ(){var s=this,r=s.r,q=s.a
if(r>=q.length)return s
return new A.bM(B.a.A(q,0,r),s.b,s.c,s.d,s.e,s.f,r,s.w)},
hK(a){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=null
if(a!=null){a=A.EG(a,0,a.length)
s=!(h.b===a.length&&B.a.E(h.a,a))}else{a=h.gav()
s=!1}r=a==="file"
q=h.c
p=q>0?B.a.A(h.a,h.b+3,q):""
o=h.geO()?h.gbb():g
if(s)o=A.BQ(o,a)
q=h.c
if(q>0)n=B.a.A(h.a,q,h.d)
else n=p.length!==0||o!=null||r?"":g
q=h.a
m=h.f
l=B.a.A(q,h.e,m)
if(!r)k=n!=null&&l.length!==0
else k=!0
if(k&&!B.a.E(l,"/"))l="/"+l
k=h.r
j=m<k?B.a.A(q,m+1,k):g
m=h.r
i=m<q.length?B.a.M(q,m+1):g
return A.hK(a,p,n,o,l,j,i)},
bc(a){return this.cL(A.jj(a))},
cL(a){if(a instanceof A.bM)return this.jq(this,a)
return this.h6().cL(a)},
jq(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=b.b
if(c>0)return b
s=b.c
if(s>0){r=a.b
if(r<=0)return b
q=r===4
if(q&&B.a.E(a.a,"file"))p=b.e!==b.f
else if(q&&B.a.E(a.a,"http"))p=!b.fK("80")
else p=!(r===5&&B.a.E(a.a,"https"))||!b.fK("443")
if(p){o=r+1
return new A.bM(B.a.A(a.a,0,o)+B.a.M(b.a,c+1),r,s+o,b.d+o,b.e+o,b.f+o,b.r+o,a.w)}else return this.h6().cL(b)}n=b.e
c=b.f
if(n===c){s=b.r
if(c<s){r=a.f
o=r-c
return new A.bM(B.a.A(a.a,0,r)+B.a.M(b.a,c),a.b,a.c,a.d,a.e,c+o,s+o,a.w)}c=b.a
if(s<c.length){r=a.r
return new A.bM(B.a.A(a.a,0,r)+B.a.M(c,s),a.b,a.c,a.d,a.e,a.f,s+(r-s),a.w)}return a.kZ()}s=b.a
if(B.a.a2(s,"/",n)){m=a.e
l=A.Gp(this)
k=l>0?l:m
o=k-n
return new A.bM(B.a.A(a.a,0,k)+B.a.M(s,n),a.b,a.c,a.d,m,c+o,b.r+o,a.w)}j=a.e
i=a.f
if(j===i&&a.c>0){while(B.a.a2(s,"../",n))n+=3
o=j-n+1
return new A.bM(B.a.A(a.a,0,j)+"/"+B.a.M(s,n),a.b,a.c,a.d,j,c+o,b.r+o,a.w)}h=a.a
l=A.Gp(this)
if(l>=0)g=l
else for(g=j;B.a.a2(h,"../",g);)g+=3
f=0
for(;;){e=n+3
if(!(e<=c&&B.a.a2(s,"../",n)))break;++f
n=e}for(r=h.length,d="";i>g;){--i
if(!(i>=0&&i<r))return A.i(h,i)
if(h.charCodeAt(i)===47){if(f===0){d="/"
break}--f
d="/"}}if(i===g&&a.b<=0&&!B.a.a2(h,"/",j)){n-=f*3
d=""}o=i-n+d.length
return new A.bM(B.a.A(h,0,i)+d+B.a.M(s,n),a.b,a.c,a.d,j,c+o,b.r+o,a.w)},
f6(){var s,r=this,q=r.b
if(q>=0){s=!(q===4&&B.a.E(r.a,"file"))
q=s}else q=!1
if(q)throw A.l(A.al("Cannot extract a file path from a "+r.gav()+" URI"))
q=r.f
s=r.a
if(q<s.length){if(q<r.r)throw A.l(A.al(u.y))
throw A.l(A.al(u.l))}if(r.c<r.d)A.Z(A.al(u.j))
q=B.a.A(s,r.e,q)
return q},
gN(a){var s=this.x
return s==null?this.x=B.a.gN(this.a):s},
P(a,b){if(b==null)return!1
if(this===b)return!0
return t.jJ.b(b)&&this.a===b.n(0)},
h6(){var s=this,r=null,q=s.gav(),p=s.gf7(),o=s.c>0?s.gbD():r,n=s.geO()?s.gbb():r,m=s.a,l=s.f,k=B.a.A(m,s.e,l),j=s.r
l=l<j?s.gcH():r
return A.hK(q,p,o,n,k,l,j<m.length?s.gdt():r)},
n(a){return this.a},
$ijh:1}
A.jv.prototype={}
A.iM.prototype={
n(a){return"Promise was rejected with a value of `"+(this.a?"undefined":"null")+"`."},
$iaQ:1}
A.DF.prototype={
$1(a){var s,r,q,p
if(A.GW(a))return a
s=this.a
if(s.T(a))return s.h(0,a)
if(t.f.b(a)){r={}
s.j(0,a,r)
for(s=a.gaa(),s=s.gD(s);s.l();){q=s.gq()
r[q]=this.$1(a.h(0,q))}return r}else if(t.e7.b(a)){p=[]
s.j(0,a,p)
B.b.u(p,J.E8(a,this,t.z))
return p}else return a},
$S:145}
A.DK.prototype={
$1(a){return this.a.aO(this.b.i("0/?").a(a))},
$S:26}
A.DL.prototype={
$1(a){if(a==null)return this.a.bw(new A.iM(a===undefined))
return this.a.bw(a)},
$S:26}
A.a0.prototype={
h(a,b){var s,r=this
if(!r.ed(b))return null
s=r.c.h(0,r.a.$1(r.$ti.i("a0.K").a(b)))
return s==null?null:s.b},
j(a,b,c){var s=this,r=s.$ti
r.i("a0.K").a(b)
r.i("a0.V").a(c)
if(!s.ed(b))return
s.c.j(0,s.a.$1(b),new A.W(b,c,r.i("W<a0.K,a0.V>")))},
u(a,b){this.$ti.i("B<a0.K,a0.V>").a(b).ac(0,new A.m1(this))},
J(a,b,c){return this.c.J(0,b,c)},
T(a){var s=this
if(!s.ed(a))return!1
return s.c.T(s.a.$1(s.$ti.i("a0.K").a(a)))},
gag(){var s=this.c,r=A.z(s).i("aH<1,2>"),q=this.$ti.i("W<a0.K,a0.V>")
return A.fz(new A.aH(s,r),r.F(q).i("1(q.E)").a(new A.m2(this)),r.i("q.E"),q)},
ac(a,b){this.c.ac(0,new A.m3(this,this.$ti.i("~(a0.K,a0.V)").a(b)))},
gL(a){return this.c.a===0},
gY(a){return this.c.a!==0},
gaa(){var s=this.c,r=A.z(s).i("bW<2>"),q=this.$ti.i("a0.K")
return A.fz(new A.bW(s,r),r.F(q).i("1(q.E)").a(new A.m4(this)),r.i("q.E"),q)},
gm(a){return this.c.a},
n(a){return A.n4(this)},
ed(a){return this.$ti.i("a0.K").b(a)},
$iB:1}
A.m1.prototype={
$2(a,b){var s=this.a,r=s.$ti
r.i("a0.K").a(a)
r.i("a0.V").a(b)
s.j(0,a,b)
return b},
$S(){return this.a.$ti.i("~(a0.K,a0.V)")}}
A.m2.prototype={
$1(a){var s=this.a.$ti,r=s.i("W<a0.C,W<a0.K,a0.V>>").a(a).b
return new A.W(r.a,r.b,s.i("W<a0.K,a0.V>"))},
$S(){return this.a.$ti.i("W<a0.K,a0.V>(W<a0.C,W<a0.K,a0.V>>)")}}
A.m3.prototype={
$2(a,b){var s=this.a.$ti
s.i("a0.C").a(a)
s.i("W<a0.K,a0.V>").a(b)
return this.b.$2(b.a,b.b)},
$S(){return this.a.$ti.i("~(a0.C,W<a0.K,a0.V>)")}}
A.m4.prototype={
$1(a){return this.a.$ti.i("W<a0.K,a0.V>").a(a).a},
$S(){return this.a.$ti.i("a0.K(W<a0.K,a0.V>)")}}
A.iV.prototype={}
A.i3.prototype={
cg(a,b,c,d,e){var s=0,r=A.v(t.cD),q,p=this,o,n,m
var $async$cg=A.w(function(f,g){if(f===1)return A.r(g,r)
for(;;)switch(s){case 0:n=A.J2(a,b)
if(typeof d=="string")n.sjQ(d)
else if(t.j.b(d)){o=t.L.a(J.b7(d,t.S))
n.fm()
n.y=A.F8(o)}else{o=A.ak('Invalid request body "'+A.a(d)+'".',null)
throw A.l(o)}m=A
s=3
return A.h(p.bs(n),$async$cg)
case 3:q=m.nm(g)
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$cg,r)},
$iFt:1}
A.fb.prototype={
bC(){if(this.w)throw A.l(A.bp("Can't finalize a finalized Request."))
this.w=!0
return B.aX},
n(a){return this.a+" "+this.b.n(0)}}
A.lU.prototype={
$2(a,b){return A.n(a).toLowerCase()===A.n(b).toLowerCase()},
$S:25}
A.lV.prototype={
$1(a){return B.a.gN(A.n(a).toLowerCase())},
$S:24}
A.lW.prototype={
fg(a,b,c,d,e,f,g){var s=this.b
if(s<100)throw A.l(A.ak("Invalid status code "+s+".",null))
else{s=this.d
if(s!=null&&s<0)throw A.l(A.ak("Invalid content length "+A.a(s)+".",null))}}}
A.nl.prototype={
b5(){return"RequestCredentials."+this.b}}
A.i4.prototype={
bs(a){return this.i7(a)},
i7(b6){var s=0,r=A.v(t.hL),q,p=2,o=[],n=[],m=this,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5
var $async$bs=A.w(function(b7,b8){if(b7===1){o.push(b8)
s=p}for(;;)switch(s){case 0:b2=v.G
b3=A.m(new b2.AbortController())
b4=m.c
B.b.t(b4,b3)
l=null
b6.ic()
a4=t.oU
a5=new A.da(null,null,null,null,a4)
a6=a4.c.a(b6.y)
a5.fE().t(0,new A.dW(a6,a4.i("dW<1>")))
a5.fp()
s=3
return A.h(new A.ef(new A.eD(a5,a4.i("eD<1>"))).hL(),$async$bs)
case 3:k=b8
p=5
j=b6
i=null
h=!1
g=null
a4=b6.b
a7=a4.n(0)
a5=!J.cZ(k)?k:null
a6=t.N
f=A.x(a6,t.K)
e=b6.y.length
d=null
if(e!=null){d=e
J.ax(f,"content-length",d)}for(a8=b6.r,a8=new A.aH(a8,A.z(a8).i("aH<1,2>")).gD(0);a8.l();){a9=a8.d
a9.toString
c=a9
J.ax(f,c.a,c.b)}f=A.DE(f)
f.toString
A.m(f)
a8=A.m(b3.signal)
s=8
return A.h(A.dl(A.m(b2.fetch(a7,{method:b6.a,headers:f,body:a5,credentials:"same-origin",redirect:"follow",signal:a8})),t.m),$async$bs)
case 8:b=b8
a=A.a8(A.m(b.headers).get("content-length"))
a0=a!=null?A.dL(a,null):null
if(a0==null&&a!=null){f=A.Iq("Invalid content-length header ["+a+"].",a4)
throw A.l(f)}a1=A.x(a6,a6)
f=A.m(b.headers)
b2=new A.lX(a1)
if(typeof b2=="function")A.Z(A.ak("Attempting to rewrap a JS function.",null))
b0=function(b9,c0){return function(c1,c2,c3){return b9(c0,c1,c2,c3,arguments.length)}}(A.Ld,b2)
b0[$.kh()]=b2
f.forEach(b0)
f=l
f=f==null?null:J.I6(f)
f=A.L9(a4,b,f)
a4=A.I(b.status)
b2=a1
a5=a0
A.jj(A.n(b.url))
a6=A.n(b.statusText)
f=new A.j8(A.Nj(f),b6,a4,a6,a5,b2,!1,!0)
f.fg(a4,a5,b2,!1,!0,a6,b6)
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
a3=A.b6(b5)
f=l
if(f!=null)f.a=null
A.GZ(a2,a3,b6.b)
n.push(7)
s=6
break
case 4:n=[2]
case 6:p=2
B.b.U(b4,b3)
s=n.pop()
break
case 7:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$bs,r)}}
A.lX.prototype={
$3(a,b,c){A.n(a)
this.a.j(0,A.n(b).toLowerCase(),a)},
$2(a,b){return this.$3(a,b,null)},
$S:155}
A.C7.prototype={
$1(a){return A.eY(this.a,this.b,t.o1.a(a),this.c)},
$S:161}
A.CJ.prototype={
$0(){var s=this.a,r=s.a,q=null
if(r!=null){q=r
s.a=null
q.jZ()}},
$S:0}
A.CK.prototype={
$0(){var s=0,r=A.v(t.H),q=1,p=[],o=this,n,m,l,k,j
var $async$$0=A.w(function(a,b){if(a===1){p.push(b)
s=q}for(;;)switch(s){case 0:k=o.b
if(k!=null)k.$0()
q=3
o.a.c=!0
s=6
return A.h(A.dl(A.m(o.c.cancel()),t.X),$async$$0)
case 6:q=1
s=5
break
case 3:q=2
j=p.pop()
n=A.ae(j)
m=A.b6(j)
if(!o.a.b)A.GZ(n,m,o.d)
s=5
break
case 2:s=1
break
case 5:return A.t(null,r)
case 1:return A.r(p.at(-1),r)}})
return A.u($async$$0,r)},
$S:1}
A.ef.prototype={
hL(){var s=new A.a_($.Y,t.jz),r=new A.aI(s,t.iq),q=new A.jr(new A.m0(r),new Uint8Array(1024))
this.bF(t.nw.a(q.gjJ(q)),!0,q.gjW(),r.gho())
return s}}
A.m0.prototype={
$1(a){return this.a.aO(new Uint8Array(A.Cj(t.L.a(a))))},
$S:168}
A.dt.prototype={
n(a){var s=this.b.n(0)
return"ClientException: "+this.a+", uri="+s},
$iaQ:1}
A.iU.prototype={
gez(){var s,r,q=this
if(q.gbf()==null||!q.gbf().c.a.T("charset"))return q.x
s=q.gbf().c.a.h(0,"charset")
s.toString
r=A.Fz(s)
return r==null?A.Z(A.aF('Unsupported encoding "'+s+'".',null,null)):r},
sjQ(a){var s,r,q=this,p=t.L.a(q.gez().dk(a))
q.fm()
q.y=A.F8(p)
s=q.gbf()
if(s==null){p=t.N
q.sbf(A.n6("text","plain",A.e(["charset",q.gez().gbn()],p,p)))}else{p=q.gbf()
if(p!=null){r=p.a
if(r!=="text"){p=r+"/"+p.b
p=p==="application/xml"||p==="application/xml-external-parsed-entity"||p==="application/xml-dtd"||B.a.aB(p,"+xml")}else p=!0}else p=!1
if(p&&!s.c.a.T("charset")){p=t.N
q.sbf(s.jS(A.e(["charset",q.gez().gbn()],p,p)))}}},
gbf(){var s=this.r.h(0,"content-type")
if(s==null)return null
return A.FM(s)},
sbf(a){this.r.j(0,"content-type",a.n(0))},
fm(){if(!this.w)return
throw A.l(A.bp("Can't modify a finalized Request."))}}
A.iW.prototype={}
A.fT.prototype={}
A.j8.prototype={}
A.fe.prototype={}
A.er.prototype={
jS(a){var s,r
t.lG.a(a)
s=t.N
r=A.IL(this.c,s,s)
r.u(0,a)
return A.n6(this.a,this.b,r)},
n(a){var s=new A.ar(""),r=this.a
s.a=r
r+="/"
s.a=r
s.a=r+this.b
r=this.c
r.a.ac(0,r.$ti.i("~(1,2)").a(new A.n9(s)))
r=s.a
return r.charCodeAt(0)==0?r:r}}
A.n7.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this.a,i=new A.nw(null,j),h=$.I3()
i.dQ(h)
s=$.I2()
i.cs(s)
r=i.geS().h(0,0)
r.toString
i.cs("/")
i.cs(s)
q=i.geS().h(0,0)
q.toString
i.dQ(h)
p=t.N
o=A.x(p,p)
for(;;){p=i.d=B.a.bm(";",j,i.c)
n=i.e=i.c
m=p!=null
p=m?i.e=i.c=p.gH():n
if(!m)break
p=i.d=h.bm(0,j,p)
i.e=i.c
if(p!=null)i.e=i.c=p.gH()
i.cs(s)
if(i.c!==i.e)i.d=null
p=i.d.h(0,0)
p.toString
i.cs("=")
n=i.d=s.bm(0,j,i.c)
l=i.e=i.c
m=n!=null
if(m){n=i.e=i.c=n.gH()
l=n}else n=l
if(m){if(n!==l)i.d=null
n=i.d.h(0,0)
n.toString
k=n}else k=A.MK(i)
n=i.d=h.bm(0,j,i.c)
i.e=i.c
if(n!=null)i.e=i.c=n.gH()
o.j(0,p,k)}i.kf()
return A.n6(r,q,o)},
$S:176}
A.n9.prototype={
$2(a,b){var s,r,q
A.n(a)
A.n(b)
s=this.a
s.a+="; "+a+"="
r=$.I0()
r=r.b.test(b)
q=s.a
if(r){s.a=q+'"'
r=A.f7(b,$.HW(),t.A.a(t.W.a(new A.n8())),null)
s.a=(s.a+=r)+'"'}else s.a=q+b},
$S:182}
A.n8.prototype={
$1(a){return"\\"+A.a(a.h(0,0))},
$S:13}
A.Dn.prototype={
$1(a){var s=a.h(0,1)
s.toString
return s},
$S:13}
A.fh.prototype={
eu(){this.a$.e$.bC()
this.iu()},
l_(a,b,c){t.l.a(c)
A.m(v.G.console).error("Error while building "+A.bO(a.gV()).n(0)+":\n"+A.a(b)+"\n\n"+c.n(0))}}
A.js.prototype={}
A.bF.prototype={
b8(){},
skO(a){this.a=t.n2.a(a)},
$ifM:1}
A.ii.prototype={
gaJ(){var s=this.d
s===$&&A.cp()
return s},
e7(a){var s,r,q=this,p=B.c6.h(0,a)
if(p==null){s=q.a
if(s==null)s=null
else s=s.gaJ() instanceof $.E4()
s=s===!0}else s=!1
if(s){s=q.a
s=s==null?null:s.gaJ()
if(s==null)s=A.m(s)
p=A.a8(s.namespaceURI)}s=q.a
r=s==null?null:s.dG(new A.md(a))
if(r!=null){q.d!==$&&A.hT()
q.d=r
s=A.iL(A.m(r.childNodes))
s=A.R(s,s.$ti.i("q.E"))
q.d$=s
return}s=q.iX(a,p)
q.d!==$&&A.hT()
q.d=s},
iX(a,b){if(b!=null&&b!=="http://www.w3.org/1999/xhtml")return A.m(A.m(v.G.document).createElementNS(b,a))
return A.m(A.m(v.G.document).createElement(a))},
l6(a,b,a0,a1,a2){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=this,c=t.lG
c.a(a0)
c.a(a1)
t.oq.a(a2)
c=t.N
s=A.aY(c)
r=0
for(;;){q=d.d
q===$&&A.cp()
if(!(r<A.I(A.m(q.attributes).length)))break
s.t(0,A.n(A.L(A.m(q.attributes).item(r)).name));++r}A.lS(q,"id",a)
A.lS(q,"class",b==null||b.length===0?null:b)
if(a0==null||a0.a===0)p=null
else{p=A.z(a0).i("aH<1,2>")
p=A.fz(new A.aH(a0,p),p.i("b(q.E)").a(new A.me()),p.i("q.E"),c).B(0,"; ")}A.lS(q,"style",p)
p=a1==null
if(!p&&a1.a!==0)for(o=new A.aH(a1,A.z(a1).i("aH<1,2>")).gD(0);o.l();){n=o.d
m=n.a
l=n.b
if(m==="value"){n=q instanceof $.HU()
if(n){if(A.n(q.value)!==l)q.value=l
continue}n=q instanceof $.E5()
if(n){if(A.n(q.value)!==l)q.value=l
continue}}else if(m==="checked"){n=q instanceof $.E5()
if(n){k=A.n(q.type)
if("checkbox"===k||"radio"===k){j=l==="true"
if(A.ad(q.checked)!==j){q.checked=j
if(!j&&A.ad(q.hasAttribute("checked")))q.removeAttribute("checked")}continue}}}else if(m==="indeterminate"){n=q instanceof $.E5()
if(n)if(A.n(q.type)==="checkbox"){i=l==="true"
if(A.ad(q.indeterminate)!==i){q.indeterminate=i
if(!i&&A.ad(q.hasAttribute("indeterminate")))q.removeAttribute("indeterminate")}continue}}else{if(m==="open")n=l==="true"||l==="false"
else n=!1
if(n){h=l==="true"
n=q instanceof $.Ff()
if(n){if(A.ad(q.open)!==h)if(h)q.open=!0
else q.close()
continue}n=q instanceof $.Fe()
if(n){if(A.ad(q.open)!==h)q.open=h
continue}}}A.lS(q,m,l)}o=A.IN(["id","class","style"],t.X)
p=p?null:new A.aX(a1,A.z(a1).i("aX<1>"))
if(p!=null)o.u(0,p)
g=s.ka(o)
if(g.p(0,"open")){s=q instanceof $.Ff()
if(!s)s=q instanceof $.Fe()
else s=!0}else s=!1
if(s)g.U(0,"open")
for(s=g.gD(g);s.l();)q.removeAttribute(s.gq())
if(a2!=null&&a2.a!==0){f=d.e
if(f==null)f=d.e=A.x(c,t.lL)
c=A.z(f).i("aX<1>")
e=A.n2(new A.aX(f,c),c.i("q.E"))
a2.ac(0,new A.mf(d,e,f))
for(c=A.Gl(e,e.r,A.z(e).c),s=c.$ti.c;c.l();){q=c.d
q=f.U(0,q==null?s.a(q):q)
if(q!=null){p=q.c
if(p!=null)p.bi()
q.c=null}}}else d.fo()},
b8(){this.fo()
this.ig()},
fo(){var s,r,q,p=this.e
if(p!=null){for(s=new A.bw(p,p.r,p.e,A.z(p).i("bw<2>"));s.l();){r=s.d
q=r.c
if(q!=null)q.bi()
r.c=null}this.e=null}},
cl(a,b){this.hi(a,b)},
U(a,b){this.f2(b)},
$iFW:1}
A.md.prototype={
$1(a){var s=a instanceof $.E4()
return s&&A.n(a.tagName).toLowerCase()===this.a},
$S:22}
A.me.prototype={
$1(a){t.gc.a(a)
return a.a+": "+a.b},
$S:58}
A.mf.prototype={
$2(a,b){var s,r,q
A.n(a)
t.v.a(b)
this.b.U(0,a)
s=this.c
r=s.h(0,a)
if(r!=null)r.ski(b)
else{q=this.a.d
q===$&&A.cp()
s.j(0,a,A.IC(q,a,b))}},
$S:76}
A.ik.prototype={
gaJ(){var s=this.d
s===$&&A.cp()
return s},
e7(a){var s=this,r=s.a,q=r==null?null:r.dG(new A.mg())
if(q!=null){s.d!==$&&A.hT()
s.d=q
if(A.a8(q.textContent)!==a)q.textContent=a
return}r=A.m(new v.G.Text(a))
s.d!==$&&A.hT()
s.d=r},
cl(a,b){throw A.l(A.al("Text nodes cannot have children attached to them."))},
U(a,b){throw A.l(A.al(u.x))},
dG(a){t.bD.a(a)
return null},
bC(){},
$iFY:1}
A.mg.prototype={
$1(a){var s=a instanceof $.HV()
return s},
$S:22}
A.bU.prototype={
gcz(){var s,r
for(s=this.w$;s!=null;s=s.c){r=s instanceof A.bU?s.gcz():s.gaJ()
if(r!=null||s===this.x$)return r}return null},
gdB(){var s,r
for(s=this.x$;s!=null;s=s.b){r=s instanceof A.bU?s.gdB():s.gaJ()
if(r!=null||s===this.w$)return r}return null},
cl(a,b){var s=this.gcz()
this.hj(a,b,s==null?null:A.L(s.previousSibling))},
kC(a,b,c){var s,r,q,p,o=this.gcz()
if(o==null)return
s=A.L(o.previousSibling)
if((s==null?c==null:s===c)&&A.L(o.parentNode)===b)return
r=this.gdB()
q=c==null?A.L(A.m(b.childNodes).item(0)):A.L(c.nextSibling)
for(;r!=null;q=r,r=p){p=r!==o?A.L(r.previousSibling):null
A.m(b.insertBefore(r,q))}},
kY(a){var s,r,q,p,o=this,n=o.gcz()
if(n==null)return
s=o.gdB()
for(r=o.d,q=null;s!=null;q=s,s=p){p=s!==n?A.L(s.previousSibling):null
A.m(r.insertBefore(s,q))}o.e=!1},
U(a,b){this.f2(b)},
bC(){this.e=!0},
$iFX:1,
gaJ(){return this.d}}
A.iX.prototype={
gaJ(){return this.d},
cl(a,b){this.hi(a,b)},
U(a,b){this.f2(b)}}
A.cC.prototype={
geq(){var s=this
if(s instanceof A.bU&&s.e)return t.mV.a(s.a).geq()
return s.gaJ()},
dP(a){var s,r=this
if(a instanceof A.bU){s=a.gdB()
if(s!=null)return s
else return r.dP(a.b)}if(a!=null)return a.gaJ()
if(r instanceof A.bU&&r.e)return t.mV.a(r.a).dP(r.b)
return null},
hj(a,b,c){var s,r,q,p,o,n,m,l=this
a.skO(l)
s=l.geq()
l.ja(a,b)
p=l.dP(b)
r=p==null?c:p
o=a instanceof A.bU
if(o&&a.e){a.kC(l,s,r)
return}try{q=a.gaJ()
n=A.L(q.previousSibling)
m=r
if(n==null?m==null:n===m){n=A.L(q.parentNode)
m=s
m=n==null?m==null:n===m
n=m}else n=!1
if(n)return
if(r==null)A.m(s.insertBefore(q,A.L(A.m(s.childNodes).item(0))))
else A.m(s.insertBefore(q,A.L(r.nextSibling)))
if(o)a.gcz()}finally{a.bC()}},
hi(a,b){return this.hj(a,b,null)},
f2(a){if(a instanceof A.bU&&a.e)a.kY(this)
else A.m(this.geq().removeChild(a.gaJ()))
this.h9(a)
a.a=null},
ja(a,b){var s,r,q=this
if(a.b==b)s=(b==null?q.w$:b.c)===a
else s=!1
if(s)return
q.h9(a)
s=b==null
r=s?q.w$:b.c
a.b=b
a.c=r
if(s)q.w$=a
else b.c=a
if(r==null)q.x$=a
else r.b=a},
h9(a){var s=this,r=a.b,q=a.c
if(r!=null)r.c=q
else if(s.w$===a)s.w$=q
if(q!=null)q.b=r
else if(s.x$===a)s.x$=r
a.c=a.b=null}}
A.cy.prototype={
dG(a){var s,r,q,p
t.bD.a(a)
s=this.d$
r=s.length
if(r!==0)for(q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
if(a.$1(p)){B.b.U(this.d$,p)
return p}}return null},
bC(){var s,r,q,p
for(s=this.d$,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
A.m(A.L(p.parentNode).removeChild(p))}B.b.a8(this.d$)}}
A.im.prototype={
iz(a,b,c){var s=t.gX
this.c=A.Gf(a,this.a,s.i("~(1)?").a(new A.mm(this)),!1,s.c)},
ski(a){this.b=t.v.a(a)}}
A.mm.prototype={
$1(a){this.a.b.$1(a)},
$S:5}
A.jB.prototype={}
A.jC.prototype={}
A.jD.prototype={}
A.jE.prototype={}
A.jZ.prototype={}
A.k_.prototype={}
A.fK.prototype={
bO(a){var s,r,q,p,o=A.c([],t.i)
for(s=A.LZ(this.c,A.LY(a)),r=s.$ti,s=new A.e4(s.a(),r.i("e4<1>")),q=t.mf,r=r.c;s.l();){p=s.b
if(p==null)p=r.a(p)
o.push(new A.hs(p,new A.bA(p,q)))}return new A.dD(o,null)}}
A.hs.prototype={
by(){var s=($.bd+1)%16777215
$.bd=s
return new A.jY(null,!1,!1,s,this,B.M)}}
A.jY.prototype={
gV(){return t.pj.a(A.Q.prototype.gV.call(this))},
bd(a){this.ip(t.pj.a(a))},
bP(){var s,r=this.CW.e$
r.toString
s=new A.jF(t.pj.a(A.Q.prototype.gV.call(this)).b)
s.a=r
return s},
be(a){}}
A.jF.prototype={
cl(a,b){throw A.l(A.al("Raw nodes cannot have children attached to them."))},
U(a,b){throw A.l(A.al(u.x))},
bC(){},
dG(a){t.bD.a(a)
return null},
gaJ(){return this.d}}
A.oB.prototype={}
A.jt.prototype={
n(a){return"Color("+this.a+")"}}
A.k8.prototype={}
A.oi.prototype={}
A.hD.prototype={
P(a,b){var s,r,q,p=this
if(b==null)return!1
s=!0
if(p!==b){r=p.b
if(r===0)q=b instanceof A.hD&&b.b===0
else q=!1
if(!q)s=b instanceof A.hD&&A.bO(p)===A.bO(b)&&p.a===b.a&&r===b.b}return s},
gN(a){var s=this.b
return s===0?0:A.cE(this.a,s,B.p,B.p)}}
A.wa.prototype={}
A.Bk.prototype={}
A.ja.prototype={}
A.jb.prototype={}
A.k4.prototype={
gkW(){var s=t.N,r=A.x(s,s)
s=A.Lp(A.e(["",A.FN(2)+"em"],s,s),"padding")
r.u(0,s)
r.j(0,"color","yellow")
s=A.FN(1)
r.j(0,"font-size",s+"rem")
r.j(0,"background-color","red")
return r}}
A.Ck.prototype={
$2(a,b){var s
A.n(a)
A.n(b)
s=a.length!==0?"-"+a:""
return new A.W(this.a+s,b,t.gc)},
$S:82}
A.k5.prototype={}
A.hY.prototype={}
A.jo.prototype={}
A.fP.prototype={
b5(){return"SchedulerPhase."+this.b}}
A.iZ.prototype={
i4(a){var s=t.M
A.DW(s.a(new A.no(this,s.a(a))))},
eu(){this.fG()},
fG(){var s,r=this.c$,q=A.R(r,t.M)
B.b.a8(r)
for(r=q.length,s=0;s<q.length;q.length===r||(0,A.o)(q),++s)q[s].$0()}}
A.no.prototype={
$0(){var s=this.a,r=t.M.a(this.b)
s.b$=B.d1
r.$0()
s.b$=B.d2
s.fG()
s.b$=B.aN
return null},
$S:0}
A.i5.prototype={
i5(a){var s=this
if(a.ax){s.e=!0
return}B.b.t(s.a,a)
a.ax=!0
if(!s.b){s.b=!0
a.r.i4(s.gkS())}},
dD(a){return this.kv(t.mY.a(a))},
kv(a){var s=0,r=A.v(t.H),q=1,p=[],o=[],n
var $async$dD=A.w(function(b,c){if(b===1){p.push(c)
s=q}for(;;)switch(s){case 0:q=2
n=a.$0()
s=n instanceof A.a_?5:6
break
case 5:s=7
return A.h(n,$async$dD)
case 7:case 6:o.push(4)
s=3
break
case 2:o=[1]
case 3:q=1
s=o.pop()
break
case 4:return A.t(null,r)
case 1:return A.r(p.at(-1),r)}})
return A.u($async$dD,r)},
eZ(a,b){return this.kU(a,t.M.a(b))},
kU(a,b){var s=0,r=A.v(t.H),q=this
var $async$eZ=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:q.c=!0
a.cV(null,new A.d0(null,0))
a.aI()
t.M.a(new A.lY(q,b)).$0()
return A.t(null,r)}})
return A.u($async$eZ,r)},
kT(){var s,r,q,p,o,n,m,l,k,j,i,h=this
try{n=h.a
B.b.aL(n,A.EX())
h.e=!1
s=n.length
r=0
for(;;){m=r
l=s
if(typeof m!=="number")return m.i3()
if(typeof l!=="number")return A.hR(l)
if(!(m<l))break
q=B.b.h(n,r)
try{q.cI()
q.toString}catch(k){p=A.ae(k)
n=A.a(p)
A.N6("Error on rebuilding component: "+n)
throw k}m=r
if(typeof m!=="number")return m.cP()
r=m+1
m=s
l=n.length
if(typeof m!=="number")return m.i3()
if(!(m<l)){m=h.e
m.toString}else m=!0
if(m){B.b.aL(n,A.EX())
m=h.e=!1
j=n.length
s=j
for(;;){l=r
if(typeof l!=="number")return l.aS()
if(l>0){l=r
if(typeof l!=="number")return l.c5();--l
if(l>>>0!==l||l>=j)return A.i(n,l)
l=n[l].at}else l=m
if(!l)break
l=r
if(typeof l!=="number")return l.c5()
r=l-1}}}}finally{for(n=h.a,m=n.length,i=0;i<m;++i){o=n[i]
o.ax=!1}B.b.a8(n)
h.e=null
h.dD(h.d.gjy())
h.b=!1}}}
A.lY.prototype={
$0(){this.a.c=!1
this.b.$0()},
$S:0}
A.fc.prototype={
cE(a,b){this.cV(a,b)},
aI(){this.cI()
this.dT()},
c3(a){return!0},
bV(){var s,r,q,p,o,n,m=this,l=null,k=null
try{k=m.hm()}catch(q){s=A.ae(q)
r=A.b6(q)
k=new A.dx("div",l,B.b8,l,l,A.c([new A.ez("Error on building component: "+A.a(s),l)],t.i),l)
m.r.l_(m,s,r)}finally{m.at=!1}p=m.cy
o=k
n=m.c
n.toString
m.cy=m.cN(p,o,n)},
br(a){var s
t.p9.a(a)
s=this.cy
if(s!=null)a.$1(s)}}
A.dx.prototype={
by(){var s=A.ip(t.R),r=($.bd+1)%16777215
$.bd=r
return new A.ih(null,!1,!1,s,r,this,B.M)}}
A.ih.prototype={
gV(){return t.x.a(A.Q.prototype.gV.call(this))},
er(){var s=t.x.a(A.Q.prototype.gV.call(this))
return s.w},
bd(a){this.it(t.x.a(a))},
cS(a){var s=this,r=t.x
r.a(a)
r.a(A.Q.prototype.gV.call(s))
return r.a(A.Q.prototype.gV.call(s)).d!=a.d||r.a(A.Q.prototype.gV.call(s)).e!=a.e||r.a(A.Q.prototype.gV.call(s)).f!=a.f||r.a(A.Q.prototype.gV.call(s)).r!=a.r},
bP(){var s,r,q=this.CW.e$
q.toString
s=t.x.a(A.Q.prototype.gV.call(this))
r=new A.ii(A.c([],t.e),null,null)
r.a=q
r.e7(s.b)
this.be(r)
return r},
be(a){var s,r,q,p,o=this
t.bY.a(a)
o.bB=null
s=t.x
s.a(A.Q.prototype.gV.call(o))
r=s.a(A.Q.prototype.gV.call(o))
q=s.a(A.Q.prototype.gV.call(o)).e
p=q==null?null:q.gkW()
q=s.a(A.Q.prototype.gV.call(o))
s=s.a(A.Q.prototype.gV.call(o))
o.kp(a)
a.l6(null,r.d,p,q.f,s.r)}}
A.ij.prototype={
el(){this.ih()
this.ry=null},
kp(a){return B.bI}}
A.ez.prototype={
by(){var s=($.bd+1)%16777215
$.bd=s
return new A.je(null,!1,!1,s,this,B.M)}}
A.je.prototype={
gV(){return t.oI.a(A.Q.prototype.gV.call(this))},
cS(a){var s=t.oI
s.a(a)
return s.a(A.Q.prototype.gV.call(this)).b!==a.b},
bP(){var s,r,q=this.CW.e$
q.toString
s=t.oI.a(A.Q.prototype.gV.call(this))
r=new A.ik()
r.a=q
r.e7(s.b)
return r},
be(a){var s,r
t.e8.a(a)
s=t.oI.a(A.Q.prototype.gV.call(this)).b
r=a.d
r===$&&A.cp()
if(A.a8(r.textContent)!==s)r.textContent=s}}
A.dD.prototype={
by(){var s=A.ip(t.R),r=($.bd+1)%16777215
$.bd=r
return new A.jL(null,!1,!1,s,r,this,B.M)}}
A.jL.prototype={
er(){var s=this.f
s.toString
return t.gF.a(s).b},
bP(){var s,r,q=this.CW.e$
q.toString
s=t.e
r=new A.bU(A.m(A.m(v.G.document).createDocumentFragment()),A.c([],s),null,null)
r.a=q
q=t.fh.b(q)?q.d$:A.c([],s)
r.d$=q
return r},
be(a){t.mj.a(a)}}
A.ia.prototype={
ep(a){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$ep=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:n=q.a$
m=n==null?null:n.w
if(m==null)m=new A.i5(A.c([],t.il),new A.jQ(A.ip(t.R)))
n=A.m(v.G.document)
p=q.c
p===$&&A.cp()
p=A.L(n.querySelector(p))
p.toString
n=new A.iX(p,A.c([],t.e),null,null)
p=A.R(A.iL(A.m(p.childNodes)),t.m)
n.d$=p
o=A.KJ(new A.hu(a,n,null))
o.r=q
o.w=m
q.a$=o
m.eZ(o,q.gk_())
return A.t(null,r)}})
return A.u($async$ep,r)}}
A.hu.prototype={
by(){var s=A.ip(t.R),r=($.bd+1)%16777215
$.bd=r
return new A.hv(null,!1,!1,s,r,this,B.M)}}
A.hv.prototype={
er(){var s=this.f
s.toString
return A.c([t.cf.a(s).b],t.i)},
bP(){var s=this.f
s.toString
return t.cf.a(s).c},
be(a){}}
A.ac.prototype={}
A.eJ.prototype={
b5(){return"_ElementLifecycle."+this.b}}
A.Q.prototype={
P(a,b){if(b==null)return!1
return this===b},
gN(a){return this.d},
gV(){var s=this.f
s.toString
return s},
cN(a,b,c){var s,r,q,p=this
if(b==null){if(a!=null)p.hp(a)
return null}if(a!=null)if(a.f===b){s=a.c.P(0,c)
if(!s)p.hM(a,c)
p.w.toString
r=a}else{s=A.m9(a.gV(),b)
if(s){s=a.c.P(0,c)
if(!s)p.hM(a,c)
q=a.gV()
a.bd(b)
p.w.toString
a.cr(q)
r=a}else{p.hp(a)
r=p.hw(b,c)}}else r=p.hw(b,c)
return r},
l7(a4,a5,a6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2=this,a3=null
t.jB.a(a4)
t.kT.a(a5)
s=new A.mi(t.an.a(a6))
r=new A.mj()
q=J.aa(a4)
if(q.gm(a4)<=1&&a5.length<=1){p=a2.cN(s.$1(A.T(a4,t.R)),A.T(a5,t.aI),new A.d0(a3,0))
q=A.c([],t.il)
if(p!=null)q.push(p)
return q}o=a5.length-1
n=q.gm(a4)-1
m=q.gm(a4)
l=a5.length
k=m===l?a4:A.bf(l,a3,!0,t.c_)
m=J.b5(k)
j=a3
i=0
h=0
for(;;){if(!(h<=n&&i<=o))break
g=s.$1(q.h(a4,h))
if(!(i<a5.length))return A.i(a5,i)
f=a5[i]
if(g==null||!A.m9(g.gV(),f))break
l=a2.cN(g,f,r.$2(i,j))
l.toString
m.j(k,i,l);++i;++h
j=l}for(;;){l=h<=n
if(!(l&&i<=o))break
g=s.$1(q.h(a4,n))
if(!(o>=0&&o<a5.length))return A.i(a5,o)
f=a5[o]
if(g==null||!A.m9(g.gV(),f))break;--n;--o}e=a3
if(i<=o&&l){l=t.er
d=A.x(l,t.aI)
for(c=i;c<=o;){if(!(c<a5.length))return A.i(a5,c)
f=a5[c]
b=f.a
if(b!=null)d.j(0,b,f);++c}if(d.a!==0){e=A.x(l,t.R)
for(a=h;a<=n;){g=s.$1(q.h(a4,a))
if(g!=null){b=g.gV().a
if(b!=null){f=d.h(0,b)
if(f!=null&&A.m9(g.gV(),f))e.j(0,b,g)}}++a}}}for(l=e==null,a0=!l;h<=n;){g=s.$1(q.h(a4,h))
if(g!=null){b=g.gV().a
if(b==null||!a0||!e.T(b)){g.a=null
g.c.a=null
a1=a2.w.d
if(g.x===B.X){g.di()
g.cp()
g.br(A.EY())}a1.a.t(0,g)}}++h}for(;i<=o;j=a0){if(!(i<a5.length))return A.i(a5,i)
f=a5[i]
b=f.a
if(b!=null)g=l?a3:e.h(0,b)
else g=a3
a0=a2.cN(g,f,r.$2(i,j))
a0.toString
m.j(k,i,a0);++i}o=a5.length-1
n=q.gm(a4)-1
for(;;){if(!(h<=n&&i<=o))break
g=q.h(a4,h)
if(!(i<a5.length))return A.i(a5,i)
l=a2.cN(g,a5[i],r.$2(i,j))
l.toString
m.j(k,i,l);++i;++h
j=l}return m.cn(k,t.R)},
cE(a,b){var s,r,q=this
q.a=a
s=t.fX
if(s.b(a))r=a
else r=a==null?null:a.CW
q.CW=r
q.c=b
if(s.b(q))b.a=q
q.x=B.X
s=a!=null
if(s){r=a.e
r.toString;++r}else r=1
q.e=r
if(s){s=a.w
s.toString
q.w=s
s=a.r
s.toString
q.r=s}q.gV()
q.el()
q.jA()
q.jN()},
aI(){},
bd(a){if(this.c3(a))this.at=!0
this.f=a},
cr(a){if(this.at)this.cI()},
hM(a,b){new A.mk(b).$1(a)},
dL(a){this.c=a
if(t.fX.b(this))a.a=this},
hw(a,b){var s=a.by()
s.cE(this,b)
s.aI()
return s},
hp(a){var s
a.a=null
a.c.a=null
s=this.w.d
if(a.x===B.X){a.di()
a.cp()
a.br(A.EY())}s.a.t(0,a)},
cp(){var s,r,q=this,p=q.Q
if(p!=null&&p.a!==0)for(s=A.z(p),p=new A.cV(p,p.e4(),s.i("cV<1>")),s=s.c;p.l();){r=p.d;(r==null?s.a(r):r).li(q)}q.z=null
q.x=B.eV},
cM(){var s=this
s.gV()
s.Q=s.f=s.CW=null
s.x=B.eW},
el(){var s=this.a
this.z=s==null?null:s.z},
jA(){var s=this.a
this.y=s==null?null:s.y},
jN(){var s=this.a
this.b=s==null?null:s.b},
ky(){var s=this
if(s.x!==B.X)return
if(s.at)return
s.at=!0
s.w.i5(s)},
cI(){var s=this
if(s.x!==B.X||!s.at)return
s.w.toString
s.bV()
s.dj()},
dj(){var s,r,q=this.Q
if(q!=null&&q.a!==0)for(s=A.z(q),q=new A.cV(q,q.e4(),s.i("cV<1>")),s=s.c;q.l();){r=q.d;(r==null?s.a(r):r).lj(this)}},
di(){this.br(new A.mh())},
$iba:1}
A.mi.prototype={
$1(a){return a!=null&&this.a.p(0,a)?null:a},
$S:85}
A.mj.prototype={
$2(a,b){return new A.d0(b,a)},
$S:86}
A.mk.prototype={
$1(a){var s
a.dL(this.a)
if(!t.fX.b(a)){s={}
s.a=null
a.br(new A.ml(s,this))}},
$S:17}
A.ml.prototype={
$1(a){this.a.a=a
this.b.$1(a)},
$S:17}
A.mh.prototype={
$1(a){a.di()},
$S:17}
A.d0.prototype={
P(a,b){if(b==null)return!1
if(J.E7(b)!==A.bO(this))return!1
return b instanceof A.d0&&this.c===b.c&&J.j(this.b,b.b)},
gN(a){return A.cE(this.c,this.b,B.p,B.p)}}
A.jQ.prototype={
ha(a){a.br(new A.z5(this))
a.cM()},
jz(){var s,r,q=this.a,p=A.R(q,A.z(q).c)
B.b.aL(p,A.EX())
q.a8(0)
for(q=A.D(p).i("cI<1>"),s=new A.cI(p,q),s=new A.S(s,s.gm(0),q.i("S<P.E>")),q=q.i("P.E");s.l();){r=s.d
this.ha(r==null?q.a(r):r)}}}
A.z5.prototype={
$1(a){this.a.ha(a)},
$S:17}
A.en.prototype={}
A.iD.prototype={}
A.bA.prototype={
P(a,b){if(b==null)return!1
return J.E7(b)===A.bO(this)&&this.$ti.b(b)&&b.a===this.a},
gN(a){return A.FO([A.bO(this),this.a])},
n(a){var s=this.$ti,r=s.c,q=this.a,p=A.bm(r)===B.dg?"<'"+A.a(q)+"'>":"<"+A.a(q)+">"
if(A.bO(this)===A.bm(s))return"["+p+"]"
return"["+A.bm(r).n(0)+" "+p+"]"}}
A.fx.prototype={
cE(a,b){this.cV(a,b)},
aI(){this.cI()
this.dT()},
c3(a){return!1},
bV(){this.at=!1},
br(a){t.p9.a(a)}}
A.fB.prototype={
cE(a,b){this.cV(a,b)},
aI(){this.cI()
this.dT()},
c3(a){return!0},
bV(){var s,r,q,p=this
p.at=!1
s=p.er()
r=p.cy
if(r==null)r=A.c([],t.il)
q=p.db
p.cy=p.l7(r,s,q)
q.a8(0)},
br(a){var s,r,q,p
t.p9.a(a)
s=this.cy
if(s!=null)for(r=J.X(s),q=this.db;r.l();){p=r.gq()
if(!q.p(0,p))a.$1(p)}}}
A.es.prototype={
aI(){var s=this
if(s.e$==null)s.e$=s.bP()
s.is()},
dj(){var s,r=this
r.fd()
if(!r.r$)r.bN()
if(r.f$){r.f$=!1
s=r.e$
s.toString
r.be(s)}},
bd(a){if(this.cS(a))this.f$=!0
this.dW(a)},
cr(a){var s,r=this
r.dU(a)
if(r.f$){r.f$=!1
if(!r.r$)r.bN()
s=r.e$
s.toString
r.be(s)}},
dL(a){this.fe(a)
this.w.toString
this.bN()},
cM(){var s=this.e$
if(s!=null)s.b8()
this.dV()}}
A.eq.prototype={
aI(){var s=this
if(s.e$==null)s.e$=s.bP()
s.io()},
dj(){var s,r=this
r.fd()
if(!r.r$)r.bN()
if(r.f$){r.f$=!1
s=r.e$
s.toString
r.be(s)}},
bd(a){if(this.cS(a))this.f$=!0
this.dW(a)},
cr(a){var s,r=this
r.dU(a)
if(r.f$){r.f$=!1
if(!r.r$)r.bN()
s=r.e$
s.toString
r.be(s)}},
dL(a){this.fe(a)
this.w.toString
this.bN()},
cM(){var s=this.e$
if(s!=null)s.b8()
this.dV()}}
A.bz.prototype={
cS(a){return!0},
bN(){var s,r,q,p=this,o=p.CW
if(o==null)s=null
else{o=o.e$
o.toString
s=o}if(s!=null){o=p.c.b
r=o==null?null:o.c.a
o=p.e$
o.toString
if(r==null)q=null
else{q=r.e$
q.toString}s.cl(o,q)}p.r$=!0},
di(){var s=this.e$,r=s.a
if(r!=null)r.U(0,s)
this.r$=!1}}
A.cN.prototype={
by(){var s=this.dh(),r=($.bd+1)%16777215
$.bd=r
r=new A.j5(s,r,this,B.M)
s.c=r
s.sfw(this)
return r}}
A.bh.prototype={
cA(){},
ex(a){A.z(this).i("bh.T").a(a)},
ai(a){t.M.a(a).$0()
this.c.ky()},
b8(){},
sfw(a){this.a=A.z(this).i("bh.T?").a(a)}}
A.j5.prototype={
hm(){return this.ry.bO(this)},
aI(){var s=this
if(s.w.c)s.ry.toString
s.j5()
s.fb()},
j5(){try{this.ry.cA()}finally{}this.ry.toString},
bV(){var s=this
s.w.toString
if(s.x1){s.ry.toString
s.x1=!1}s.fc()},
c3(a){var s
t.mi.a(a)
s=this.ry
s.toString
A.z(s).i("bh.T").a(a)
return!0},
bd(a){t.mi.a(a)
this.dW(a)
this.ry.sfw(a)},
cr(a){t.mi.a(a)
try{this.ry.ex(a)}finally{}this.dU(a)},
cp(){this.ry.toString
this.ii()},
cM(){var s=this
s.dV()
s.ry.b8()
s.ry=s.ry.c=null}}
A.ey.prototype={
by(){var s=($.bd+1)%16777215
$.bd=s
return new A.j6(s,this,B.M)}}
A.j6.prototype={
gV(){return t.ft.a(A.Q.prototype.gV.call(this))},
aI(){if(this.w.c)this.r.toString
this.fb()},
c3(a){t.ft.a(A.Q.prototype.gV.call(this))
return!0},
hm(){return t.ft.a(A.Q.prototype.gV.call(this)).bO(this)},
bV(){this.w.toString
this.fc()}}
A.ma.prototype={
jI(a){var s,r,q=t.o
A.H4("absolute",A.c([a,null,null,null,null,null,null,null,null,null,null,null,null,null,null],q))
s=this.a
s=s.aD(a)>0&&!s.bl(a)
if(s)return a
s=A.Hd()
r=A.c([s,a,null,null,null,null,null,null,null,null,null,null,null,null,null,null],q)
A.H4("join",r)
return this.ks(new A.fZ(r,t.lS))},
ks(a){var s,r,q,p,o,n,m,l,k,j
t.bq.a(a)
for(s=a.$ti,r=s.i("A(q.E)").a(new A.mb()),q=a.gD(0),s=new A.cS(q,r,s.i("cS<q.E>")),r=this.a,p=!1,o=!1,n="";s.l();){m=q.gq()
if(r.bl(m)&&o){l=A.iP(m,r)
k=n.charCodeAt(0)==0?n:n
n=B.a.A(k,0,r.bZ(k,!0))
l.b=n
if(r.cF(n))B.b.j(l.e,0,r.gbI())
n=l.n(0)}else if(r.aD(m)>0){o=!r.bl(m)
n=m}else{j=m.length
if(j!==0){if(0>=j)return A.i(m,0)
j=r.ew(m[0])}else j=!1
if(!j)if(p)n+=r.gbI()
n+=m}p=r.cF(m)}return n.charCodeAt(0)==0?n:n},
aw(a,b){var s=A.iP(b,this.a),r=s.d,q=A.D(r),p=q.i("y<1>")
r=A.R(new A.y(r,q.i("A(1)").a(new A.mc()),p),p.i("q.E"))
s.skQ(r)
r=s.b
if(r!=null)B.b.kq(s.d,0,r)
return s.d},
eV(a){var s
if(!this.jd(a))return a
s=A.iP(a,this.a)
s.eU()
return s.n(0)},
jd(a){var s,r,q,p,o,n,m,l=this.a,k=l.aD(a)
if(k!==0){if(l===$.ki())for(s=a.length,r=0;r<k;++r){if(!(r<s))return A.i(a,r)
if(a.charCodeAt(r)===47)return!0}q=k
p=47}else{q=0
p=null}for(s=a.length,r=q,o=null;r<s;++r,o=p,p=n){if(!(r>=0))return A.i(a,r)
n=a.charCodeAt(r)
if(l.b9(n)){if(l===$.ki()&&n===47)return!0
if(p!=null&&l.b9(p))return!0
if(p===46)m=o==null||o===46||l.b9(o)
else m=!1
if(m)return!0}}if(p==null)return!0
if(l.b9(p))return!0
if(p===46)l=o==null||l.b9(o)||o===46
else l=!1
if(l)return!0
return!1},
kX(a){var s,r,q,p,o,n,m,l=this,k='Unable to find a path to "',j=l.a,i=j.aD(a)
if(i<=0)return l.eV(a)
s=A.Hd()
if(j.aD(s)<=0&&j.aD(a)>0)return l.eV(a)
if(j.aD(a)<=0||j.bl(a))a=l.jI(a)
if(j.aD(a)<=0&&j.aD(s)>0)throw A.l(A.FP(k+a+'" from "'+s+'".'))
r=A.iP(s,j)
r.eU()
q=A.iP(a,j)
q.eU()
i=r.d
p=i.length
if(p!==0){if(0>=p)return A.i(i,0)
i=i[0]==="."}else i=!1
if(i)return q.n(0)
i=r.b
p=q.b
if(i!=p)i=i==null||p==null||!j.eX(i,p)
else i=!1
if(i)return q.n(0)
for(;;){i=r.d
p=i.length
o=!1
if(p!==0){n=q.d
m=n.length
if(m!==0){if(0>=p)return A.i(i,0)
i=i[0]
if(0>=m)return A.i(n,0)
n=j.eX(i,n[0])
i=n}else i=o}else i=o
if(!i)break
B.b.dF(r.d,0)
B.b.dF(r.e,1)
B.b.dF(q.d,0)
B.b.dF(q.e,1)}i=r.d
p=i.length
if(p!==0){if(0>=p)return A.i(i,0)
i=i[0]===".."}else i=!1
if(i)throw A.l(A.FP(k+a+'" from "'+s+'".'))
i=t.N
B.b.eQ(q.d,0,A.bf(p,"..",!1,i))
B.b.j(q.e,0,"")
B.b.eQ(q.e,1,A.bf(r.d.length,j.gbI(),!1,i))
j=q.d
i=j.length
if(i===0)return"."
if(i>1&&B.b.ga4(j)==="."){B.b.hI(q.d)
j=q.e
if(0>=j.length)return A.i(j,-1)
j.pop()
if(0>=j.length)return A.i(j,-1)
j.pop()
B.b.t(j,"")}q.b=""
q.hJ()
return q.n(0)},
hG(a){var s,r,q=this,p=A.GX(a)
if(p.gav()==="file"&&q.a===$.hU())return p.n(0)
else if(p.gav()!=="file"&&p.gav()!==""&&q.a!==$.hU())return p.n(0)
s=q.eV(q.a.eW(A.GX(p)))
r=q.kX(s)
return q.aw(0,r).length>q.aw(0,s).length?s:r}}
A.mb.prototype={
$1(a){return A.n(a)!==""},
$S:8}
A.mc.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.CV.prototype={
$1(a){A.a8(a)
return a==null?"null":'"'+a+'"'},
$S:98}
A.ek.prototype={
i2(a){var s,r=this.aD(a)
if(r>0)return B.a.A(a,0,r)
if(this.bl(a)){if(0>=a.length)return A.i(a,0)
s=a[0]}else s=null
return s},
eX(a,b){return a===b}}
A.ne.prototype={
hJ(){var s,r,q=this
for(;;){s=q.d
if(!(s.length!==0&&B.b.ga4(s)===""))break
B.b.hI(q.d)
s=q.e
if(0>=s.length)return A.i(s,-1)
s.pop()}s=q.e
r=s.length
if(r!==0)B.b.j(s,r-1,"")},
eU(){var s,r,q,p,o,n,m=this,l=A.c([],t.s)
for(s=m.d,r=s.length,q=0,p=0;p<s.length;s.length===r||(0,A.o)(s),++p){o=s[p]
if(!(o==="."||o===""))if(o===".."){n=l.length
if(n!==0){if(0>=n)return A.i(l,-1)
l.pop()}else ++q}else B.b.t(l,o)}if(m.b==null)B.b.eQ(l,0,A.bf(q,"..",!1,t.N))
if(l.length===0&&m.b==null)B.b.t(l,".")
m.d=l
s=m.a
m.e=A.bf(l.length+1,s.gbI(),!0,t.N)
r=m.b
if(r==null||l.length===0||!s.cF(r))B.b.j(m.e,0,"")
r=m.b
if(r!=null&&s===$.ki())m.b=A.a3(r,"/","\\")
m.hJ()},
n(a){var s,r,q,p,o,n=this.b
n=n!=null?n:""
for(s=this.d,r=s.length,q=this.e,p=q.length,o=0;o<r;++o){if(!(o<p))return A.i(q,o)
n=n+q[o]+s[o]}n+=B.b.ga4(q)
return n.charCodeAt(0)==0?n:n},
skQ(a){this.d=t.a.a(a)}}
A.iQ.prototype={
n(a){return"PathException: "+this.a},
$iaQ:1}
A.nx.prototype={
n(a){return this.gbn()}}
A.iS.prototype={
ew(a){return B.a.p(a,"/")},
b9(a){return a===47},
cF(a){var s,r=a.length
if(r!==0){s=r-1
if(!(s>=0))return A.i(a,s)
s=a.charCodeAt(s)!==47
r=s}else r=!1
return r},
bZ(a,b){var s=a.length
if(s!==0){if(0>=s)return A.i(a,0)
s=a.charCodeAt(0)===47}else s=!1
if(s)return 1
return 0},
aD(a){return this.bZ(a,!1)},
bl(a){return!1},
eW(a){var s
if(a.gav()===""||a.gav()==="file"){s=a.gaQ()
return A.EJ(s,0,s.length,B.u,!1)}throw A.l(A.ak("Uri "+a.n(0)+" must have scheme 'file:'.",null))},
gbn(){return"posix"},
gbI(){return"/"}}
A.jk.prototype={
ew(a){return B.a.p(a,"/")},
b9(a){return a===47},
cF(a){var s,r=a.length
if(r===0)return!1
s=r-1
if(!(s>=0))return A.i(a,s)
if(a.charCodeAt(s)!==47)return!0
return B.a.aB(a,"://")&&this.aD(a)===r},
bZ(a,b){var s,r,q,p=a.length
if(p===0)return 0
if(0>=p)return A.i(a,0)
if(a.charCodeAt(0)===47)return 1
for(s=0;s<p;++s){r=a.charCodeAt(s)
if(r===47)return 0
if(r===58){if(s===0)return 0
q=B.a.b_(a,"/",B.a.a2(a,"//",s+1)?s+3:s)
if(q<=0)return p
if(!b||p<q+3)return q
if(!B.a.E(a,"file://"))return q
p=A.Hf(a,q+1)
return p==null?q:p}}return 0},
aD(a){return this.bZ(a,!1)},
bl(a){var s=a.length
if(s!==0){if(0>=s)return A.i(a,0)
s=a.charCodeAt(0)===47}else s=!1
return s},
eW(a){return a.n(0)},
gbn(){return"url"},
gbI(){return"/"}}
A.jm.prototype={
ew(a){return B.a.p(a,"/")},
b9(a){return a===47||a===92},
cF(a){var s,r=a.length
if(r===0)return!1
s=r-1
if(!(s>=0))return A.i(a,s)
s=a.charCodeAt(s)
return!(s===47||s===92)},
bZ(a,b){var s,r,q=a.length
if(q===0)return 0
if(0>=q)return A.i(a,0)
if(a.charCodeAt(0)===47)return 1
if(a.charCodeAt(0)===92){if(q>=2){if(1>=q)return A.i(a,1)
s=a.charCodeAt(1)!==92}else s=!0
if(s)return 1
r=B.a.b_(a,"\\",2)
if(r>0){r=B.a.b_(a,"\\",r+1)
if(r>0)return r}return q}if(q<3)return 0
if(!A.Hj(a.charCodeAt(0)))return 0
if(a.charCodeAt(1)!==58)return 0
q=a.charCodeAt(2)
if(!(q===47||q===92))return 0
return 3},
aD(a){return this.bZ(a,!1)},
bl(a){return this.aD(a)===1},
eW(a){var s,r
if(a.gav()!==""&&a.gav()!=="file")throw A.l(A.ak("Uri "+a.n(0)+" must have scheme 'file:'.",null))
s=a.gaQ()
if(a.gbD()===""){if(s.length>=3&&B.a.E(s,"/")&&A.Hf(s,1)!=null)s=B.a.X(s,"/","")}else s="\\\\"+a.gbD()+s
r=A.a3(s,"/","\\")
return A.EJ(r,0,r.length,B.u,!1)},
jY(a,b){var s
if(a===b)return!0
if(a===47)return b===92
if(a===92)return b===47
if((a^b)!==32)return!1
s=a|32
return s>=97&&s<=122},
eX(a,b){var s,r,q
if(a===b)return!0
s=a.length
r=b.length
if(s!==r)return!1
for(q=0;q<s;++q){if(!(q<r))return A.i(b,q)
if(!this.jY(a.charCodeAt(q),b.charCodeAt(q)))return!1}return!0},
gbn(){return"windows"},
gbI(){return"\\"}}
A.nq.prototype={
gm(a){return this.c.length},
gku(){return this.b.length},
iA(a,b){var s,r,q,p,o,n,m,l,k,j
for(s=this.c,r=s.length,q=a.a,p=q.length,o=s.$flags|0,n=this.b,m=0;m<r;++m){if(!(m<p))return A.i(q,m)
l=q.charCodeAt(m)
o&2&&A.aC(s)
s[m]=l
if(l===13){k=m+1
if(k<p){if(!(k<p))return A.i(q,k)
j=q.charCodeAt(k)!==10}else j=!0
if(j)l=10}if(l===10)B.b.t(n,m+1)}},
c0(a){var s,r=this
if(a<0)throw A.l(A.b0("Offset may not be negative, was "+a+"."))
else if(a>r.c.length)throw A.l(A.b0("Offset "+a+u.s+r.gm(0)+"."))
s=r.b
if(a<B.b.gC(s))return-1
if(a>=B.b.ga4(s))return s.length-1
if(r.j7(a)){s=r.d
s.toString
return s}return r.d=r.iK(a)-1},
j7(a){var s,r,q,p=this.d
if(p==null)return!1
s=this.b
r=s.length
if(p>>>0!==p||p>=r)return A.i(s,p)
if(a<s[p])return!1
if(!(p>=r-1)){q=p+1
if(!(q<r))return A.i(s,q)
q=a<s[q]}else q=!0
if(q)return!0
if(!(p>=r-2)){q=p+2
if(!(q<r))return A.i(s,q)
q=a<s[q]
s=q}else s=!0
if(s){this.d=p+1
return!0}return!1},
iK(a){var s,r,q=this.b,p=q.length,o=p-1
for(s=0;s<o;){r=s+B.e.a3(o-s,2)
if(!(r>=0&&r<p))return A.i(q,r)
if(q[r]>a)o=r
else s=r+1}return o},
dO(a){var s,r,q,p=this
if(a<0)throw A.l(A.b0("Offset may not be negative, was "+a+"."))
else if(a>p.c.length)throw A.l(A.b0("Offset "+a+" must be not be greater than the number of characters in the file, "+p.gm(0)+"."))
s=p.c0(a)
r=p.b
if(!(s>=0&&s<r.length))return A.i(r,s)
q=r[s]
if(q>a)throw A.l(A.b0("Line "+s+" comes after offset "+a+"."))
return a-q},
cQ(a){var s,r,q,p
if(a<0)throw A.l(A.b0("Line may not be negative, was "+a+"."))
else{s=this.b
r=s.length
if(a>=r)throw A.l(A.b0("Line "+a+" must be less than the number of lines in the file, "+this.gku()+"."))}q=s[a]
if(q<=this.c.length){p=a+1
s=p<r&&q>=s[p]}else s=!0
if(s)throw A.l(A.b0("Line "+a+" doesn't have 0 columns."))
return q}}
A.io.prototype={
gZ(){return this.a.a},
ga5(){return this.a.c0(this.b)},
gaf(){return this.a.dO(this.b)},
gah(){return this.b}}
A.eK.prototype={
gZ(){return this.a.a},
gm(a){return this.c-this.b},
gK(){return A.Ee(this.a,this.b)},
gH(){return A.Ee(this.a,this.c)},
gam(){return A.fU(B.ae.b4(this.a.c,this.b,this.c),0,null)},
gaH(){var s=this,r=s.a,q=s.c,p=r.c0(q)
if(r.dO(q)===0&&p!==0){if(q-s.b===0)return p===r.b.length-1?"":A.fU(B.ae.b4(r.c,r.cQ(p),r.cQ(p+1)),0,null)}else q=p===r.b.length-1?r.c.length:r.cQ(p+1)
return A.fU(B.ae.b4(r.c,r.cQ(r.c0(s.b)),q),0,null)},
a9(a,b){var s
t.hs.a(b)
if(!(b instanceof A.eK))return this.iw(0,b)
s=B.e.a9(this.b,b.b)
return s===0?B.e.a9(this.c,b.c):s},
P(a,b){var s=this
if(b==null)return!1
if(!(b instanceof A.eK))return s.iv(0,b)
return s.b===b.b&&s.c===b.c&&J.j(s.a.a,b.a.a)},
gN(a){return A.cE(this.b,this.c,this.a.a,B.p)},
$icL:1}
A.ms.prototype={
kl(){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=this,a0=null,a1=a.a
a.hd(B.b.gC(a1).c)
s=a.e
r=A.bf(s,a0,!1,t.dd)
for(q=a.r,s=s!==0,p=a.b,o=0;o<a1.length;++o){n=a1[o]
if(o>0){m=a1[o-1]
l=n.c
if(!J.j(m.c,l)){a.d9("\u2575")
q.a+="\n"
a.hd(l)}else if(m.b+1!==n.b){a.jG("...")
q.a+="\n"}}for(l=n.d,k=A.D(l).i("cI<1>"),j=new A.cI(l,k),j=new A.S(j,j.gm(0),k.i("S<P.E>")),k=k.i("P.E"),i=n.b,h=n.a;j.l();){g=j.d
if(g==null)g=k.a(g)
f=g.a
if(f.gK().ga5()!==f.gH().ga5()&&f.gK().ga5()===i&&a.j8(B.a.A(h,0,f.gK().gaf()))){e=B.b.aq(r,a0)
if(e<0)A.Z(A.ak(A.a(r)+" contains no null elements.",a0))
B.b.j(r,e,g)}}a.jF(i)
q.a+=" "
a.jE(n,r)
if(s)q.a+=" "
d=B.b.bS(l,new A.mN())
if(d===-1)c=a0
else{if(!(d>=0&&d<l.length))return A.i(l,d)
c=l[d]}k=c!=null
if(k){j=c.a
g=j.gK().ga5()===i?j.gK().gaf():0
a.jC(h,g,j.gH().ga5()===i?j.gH().gaf():h.length,p)}else a.dc(h)
q.a+="\n"
if(k)a.jD(n,c,r)
for(l=l.length,b=0;b<l;++b)continue}a.d9("\u2575")
a1=q.a
return a1.charCodeAt(0)==0?a1:a1},
hd(a){var s,r,q=this
if(!q.f||!t.jJ.b(a))q.d9("\u2577")
else{q.d9("\u250c")
q.aM(new A.mA(q),"\x1b[34m",t.H)
s=q.r
r=" "+$.Fh().hG(a)
s.a+=r}q.r.a+="\n"},
d8(a,b,c){var s,r,q,p,o,n,m,l,k,j,i,h,g,f=this,e={}
t.eU.a(b)
e.a=!1
e.b=null
s=c==null
if(s)r=null
else r=f.b
for(q=b.length,p=t.b,o=f.b,s=!s,n=f.r,m=t.H,l=!1,k=0;k<q;++k){j=b[k]
i=j==null
h=i?null:j.a.gK().ga5()
g=i?null:j.a.gH().ga5()
if(s&&j===c){f.aM(new A.mH(f,h,a),r,p)
l=!0}else if(l)f.aM(new A.mI(f,j),r,p)
else if(i)if(e.a)f.aM(new A.mJ(f),e.b,m)
else n.a+=" "
else f.aM(new A.mK(e,f,c,h,a,j,g),o,p)}},
jE(a,b){return this.d8(a,b,null)},
jC(a,b,c,d){var s=this
s.dc(B.a.A(a,0,b))
s.aM(new A.mB(s,a,b,c),d,t.H)
s.dc(B.a.A(a,c,a.length))},
jD(a,b,c){var s,r,q,p=this
t.eU.a(c)
s=p.b
r=b.a
if(r.gK().ga5()===r.gH().ga5()){p.eo()
r=p.r
r.a+=" "
p.d8(a,c,b)
if(c.length!==0)r.a+=" "
p.he(b,c,p.aM(new A.mC(p,a,b),s,t.S))}else{q=a.b
if(r.gK().ga5()===q){if(B.b.p(c,b))return
A.Na(c,b,t.C)
p.eo()
r=p.r
r.a+=" "
p.d8(a,c,b)
p.aM(new A.mD(p,a,b),s,t.H)
r.a+="\n"}else if(r.gH().ga5()===q){r=r.gH().gaf()
if(r===a.a.length){A.Ht(c,b,t.C)
return}p.eo()
p.r.a+=" "
p.d8(a,c,b)
p.he(b,c,p.aM(new A.mE(p,!1,a,b),s,t.S))
A.Ht(c,b,t.C)}}},
hc(a,b,c){var s=c?0:1,r=this.r
s=B.a.aT("\u2500",1+b+this.e6(B.a.A(a.a,0,b+s))*3)
r.a=(r.a+=s)+"^"},
jB(a,b){return this.hc(a,b,!0)},
he(a,b,c){t.eU.a(b)
this.r.a+="\n"
return},
dc(a){var s,r,q,p
for(s=new A.bS(a),r=t.dA,s=new A.S(s,s.gm(0),r.i("S<J.E>")),q=this.r,r=r.i("J.E");s.l();){p=s.d
if(p==null)p=r.a(p)
if(p===9)q.a+=B.a.aT(" ",4)
else{p=A.am(p)
q.a+=p}}},
da(a,b,c){var s={}
s.a=c
if(b!=null)s.a=B.e.n(b+1)
this.aM(new A.mL(s,this,a),"\x1b[34m",t.b)},
d9(a){return this.da(a,null,null)},
jG(a){return this.da(null,null,a)},
jF(a){return this.da(null,a,null)},
eo(){return this.da(null,null,null)},
e6(a){var s,r,q,p
for(s=new A.bS(a),r=t.dA,s=new A.S(s,s.gm(0),r.i("S<J.E>")),r=r.i("J.E"),q=0;s.l();){p=s.d
if((p==null?r.a(p):p)===9)++q}return q},
j8(a){var s,r,q
for(s=new A.bS(a),r=t.dA,s=new A.S(s,s.gm(0),r.i("S<J.E>")),r=r.i("J.E");s.l();){q=s.d
if(q==null)q=r.a(q)
if(q!==32&&q!==9)return!1}return!0},
aM(a,b,c){var s,r
c.i("0()").a(a)
s=this.b!=null
if(s&&b!=null)this.r.a+=b
r=a.$0()
if(s&&b!=null)this.r.a+="\x1b[0m"
return r}}
A.mM.prototype={
$0(){return this.a},
$S:37}
A.mu.prototype={
$1(a){var s=t.nR.a(a).d,r=A.D(s)
return new A.y(s,r.i("A(1)").a(new A.mt()),r.i("y<1>")).gm(0)},
$S:100}
A.mt.prototype={
$1(a){var s=t.C.a(a).a
return s.gK().ga5()!==s.gH().ga5()},
$S:32}
A.mv.prototype={
$1(a){return t.nR.a(a).c},
$S:110}
A.mx.prototype={
$1(a){var s=t.C.a(a).a.gZ()
return s==null?new A.E():s},
$S:112}
A.my.prototype={
$2(a,b){var s=t.C
return s.a(a).a.a9(0,s.a(b).a)},
$S:115}
A.mz.prototype={
$1(a0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a
t.lO.a(a0)
s=a0.a
r=a0.b
q=A.c([],t.dg)
for(p=J.b5(r),o=p.gD(r),n=t.g7;o.l();){m=o.gq().a
l=m.gaH()
k=A.Dq(l,m.gam(),m.gK().gaf())
k.toString
j=B.a.aW("\n",B.a.A(l,0,k)).gm(0)
i=m.gK().ga5()-j
for(m=l.split("\n"),k=m.length,h=0;h<k;++h){g=m[h]
if(q.length===0||i>B.b.ga4(q).b)B.b.t(q,new A.bB(g,i,s,A.c([],n)));++i}}f=A.c([],n)
for(o=q.length,n=t.aP,e=f.$flags|0,d=0,h=0;h<q.length;q.length===o||(0,A.o)(q),++h){g=q[h]
m=n.a(new A.mw(g))
e&1&&A.aC(f,16)
B.b.ej(f,m,!0)
c=f.length
for(m=p.aE(r,d),k=m.$ti,m=new A.S(m,m.gm(0),k.i("S<P.E>")),b=g.b,k=k.i("P.E");m.l();){a=m.d
if(a==null)a=k.a(a)
if(a.a.gK().ga5()>b)break
B.b.t(f,a)}d+=f.length-c
B.b.u(g.d,f)}return q},
$S:118}
A.mw.prototype={
$1(a){return t.C.a(a).a.gH().ga5()<this.a.b},
$S:32}
A.mN.prototype={
$1(a){t.C.a(a)
return!0},
$S:32}
A.mA.prototype={
$0(){this.a.r.a+=B.a.aT("\u2500",2)+">"
return null},
$S:0}
A.mH.prototype={
$0(){var s=this.a.r,r=this.b===this.c.b?"\u250c":"\u2514"
s.a+=r},
$S:10}
A.mI.prototype={
$0(){var s=this.a.r,r=this.b==null?"\u2500":"\u253c"
s.a+=r},
$S:10}
A.mJ.prototype={
$0(){this.a.r.a+="\u2500"
return null},
$S:0}
A.mK.prototype={
$0(){var s,r,q=this,p=q.a,o=p.a?"\u253c":"\u2502"
if(q.c!=null)q.b.r.a+=o
else{s=q.e
r=s.b
if(q.d===r){s=q.b
s.aM(new A.mF(p,s),p.b,t.b)
p.a=!0
if(p.b==null)p.b=s.b}else{s=q.r===r&&q.f.a.gH().gaf()===s.a.length
r=q.b
if(s)r.r.a+="\u2514"
else r.aM(new A.mG(r,o),p.b,t.b)}}},
$S:10}
A.mF.prototype={
$0(){var s=this.b.r,r=this.a.a?"\u252c":"\u250c"
s.a+=r},
$S:10}
A.mG.prototype={
$0(){this.a.r.a+=this.b},
$S:10}
A.mB.prototype={
$0(){var s=this
return s.a.dc(B.a.A(s.b,s.c,s.d))},
$S:0}
A.mC.prototype={
$0(){var s,r,q=this.a,p=q.r,o=p.a,n=this.c.a,m=n.gK().gaf(),l=n.gH().gaf()
n=this.b.a
s=q.e6(B.a.A(n,0,m))
r=q.e6(B.a.A(n,m,l))
m+=s*3
n=(p.a+=B.a.aT(" ",m))+B.a.aT("^",Math.max(l+(s+r)*3-m,1))
p.a=n
return n.length-o.length},
$S:20}
A.mD.prototype={
$0(){return this.a.jB(this.b,this.c.a.gK().gaf())},
$S:0}
A.mE.prototype={
$0(){var s=this,r=s.a,q=r.r,p=q.a
if(s.b)q.a=p+B.a.aT("\u2500",3)
else r.hc(s.c,Math.max(s.d.a.gH().gaf()-1,0),!1)
return q.a.length-p.length},
$S:20}
A.mL.prototype={
$0(){var s=this.b,r=s.r,q=this.a.a
if(q==null)q=""
s=B.a.kN(q,s.d)
s=r.a+=s
q=this.c
r.a=s+(q==null?"\u2502":q)},
$S:10}
A.aN.prototype={
n(a){var s=this.a
s="primary "+(""+s.gK().ga5()+":"+s.gK().gaf()+"-"+s.gH().ga5()+":"+s.gH().gaf())
return s.charCodeAt(0)==0?s:s}}
A.z4.prototype={
$0(){var s,r,q,p,o=this.a
if(!(t.ol.b(o)&&A.Dq(o.gaH(),o.gam(),o.gK().gaf())!=null)){s=A.j1(o.gK().gah(),0,0,o.gZ())
r=o.gH().gah()
q=o.gZ()
p=A.ME(o.gam(),10)
o=A.nr(s,A.j1(r,A.Gk(o.gam()),p,q),o.gam(),o.gam())}return A.Kd(A.Kf(A.Ke(o)))},
$S:121}
A.bB.prototype={
n(a){return""+this.b+': "'+this.a+'" ('+B.b.B(this.d,", ")+")"}}
A.bZ.prototype={
ey(a){var s=this.a
if(!J.j(s,a.gZ()))throw A.l(A.ak('Source URLs "'+A.a(s)+'" and "'+A.a(a.gZ())+"\" don't match.",null))
return Math.abs(this.b-a.gah())},
a9(a,b){var s
t.hq.a(b)
s=this.a
if(!J.j(s,b.gZ()))throw A.l(A.ak('Source URLs "'+A.a(s)+'" and "'+A.a(b.gZ())+"\" don't match.",null))
return this.b-b.gah()},
P(a,b){if(b==null)return!1
return t.hq.b(b)&&J.j(this.a,b.gZ())&&this.b===b.gah()},
gN(a){var s=this.a
s=s==null?null:s.gN(s)
if(s==null)s=0
return s+this.b},
n(a){var s=this,r=A.bO(s).n(0),q=s.a
return"<"+r+": "+s.b+" "+(A.a(q==null?"unknown source":q)+":"+(s.c+1)+":"+(s.d+1))+">"},
$iay:1,
gZ(){return this.a},
gah(){return this.b},
ga5(){return this.c},
gaf(){return this.d}}
A.j2.prototype={
ey(a){if(!J.j(this.a.a,a.gZ()))throw A.l(A.ak('Source URLs "'+A.a(this.gZ())+'" and "'+A.a(a.gZ())+"\" don't match.",null))
return Math.abs(this.b-a.gah())},
a9(a,b){t.hq.a(b)
if(!J.j(this.a.a,b.gZ()))throw A.l(A.ak('Source URLs "'+A.a(this.gZ())+'" and "'+A.a(b.gZ())+"\" don't match.",null))
return this.b-b.gah()},
P(a,b){if(b==null)return!1
return t.hq.b(b)&&J.j(this.a.a,b.gZ())&&this.b===b.gah()},
gN(a){var s=this.a.a
s=s==null?null:s.gN(s)
if(s==null)s=0
return s+this.b},
n(a){var s=A.bO(this).n(0),r=this.b,q=this.a,p=q.a
return"<"+s+": "+r+" "+(A.a(p==null?"unknown source":p)+":"+(q.c0(r)+1)+":"+(q.dO(r)+1))+">"},
$iay:1,
$ibZ:1}
A.j3.prototype={
iB(a,b,c){var s,r=this.b,q=this.a
if(!J.j(r.gZ(),q.gZ()))throw A.l(A.ak('Source URLs "'+A.a(q.gZ())+'" and  "'+A.a(r.gZ())+"\" don't match.",null))
else if(r.gah()<q.gah())throw A.l(A.ak("End "+r.n(0)+" must come after start "+q.n(0)+".",null))
else{s=this.c
if(s.length!==q.ey(r))throw A.l(A.ak('Text "'+s+'" must be '+q.ey(r)+" characters long.",null))}},
gK(){return this.a},
gH(){return this.b},
gam(){return this.c}}
A.j4.prototype={
geT(){return this.a},
n(a){var s,r,q,p=this.b,o="line "+(p.gK().ga5()+1)+", column "+(p.gK().gaf()+1)
if(p.gZ()!=null){s=p.gZ()
r=$.Fh()
s.toString
s=o+(" of "+r.hG(s))
o=s}o+=": "+this.a
q=p.km(null)
p=q.length!==0?o+"\n"+q:o
return"Error on "+(p.charCodeAt(0)==0?p:p)},
$iaQ:1}
A.ew.prototype={
gah(){var s=this.b
s=A.Ee(s.a,s.b)
return s.b},
$ibn:1,
gcT(){return this.c}}
A.ex.prototype={
gZ(){return this.gK().gZ()},
gm(a){return this.gH().gah()-this.gK().gah()},
a9(a,b){var s
t.hs.a(b)
s=this.gK().a9(0,b.gK())
return s===0?this.gH().a9(0,b.gH()):s},
km(a){var s=this
if(!t.ol.b(s)&&s.gm(s)===0)return""
return A.ID(s,a).kl()},
P(a,b){if(b==null)return!1
return b instanceof A.ex&&this.gK().P(0,b.gK())&&this.gH().P(0,b.gH())},
gN(a){return A.cE(this.gK(),this.gH(),B.p,B.p)},
n(a){var s=this
return"<"+A.bO(s).n(0)+": from "+s.gK().n(0)+" to "+s.gH().n(0)+' "'+s.gam()+'">'},
$iay:1,
$ice:1}
A.cL.prototype={
gaH(){return this.d}}
A.j9.prototype={
gcT(){return A.n(this.c)}}
A.nw.prototype={
geS(){var s=this
if(s.c!==s.e)s.d=null
return s.d},
dQ(a){var s,r=this,q=r.d=J.Fj(a,r.b,r.c)
r.e=r.c
s=q!=null
if(s)r.e=r.c=q.gH()
return s},
hr(a,b){var s
if(this.dQ(a))return
if(b==null)if(a instanceof A.ca)b="/"+a.a+"/"
else{s=J.br(a)
s=A.a3(s,"\\","\\\\")
b='"'+A.a3(s,'"','\\"')+'"'}this.fF(b)},
cs(a){return this.hr(a,null)},
kf(){if(this.c===this.b.length)return
this.fF("no more input")},
ke(a,b,c){var s,r,q,p,o,n=this.b
if(c<0)A.Z(A.b0("position must be greater than or equal to 0."))
else if(c>n.length)A.Z(A.b0("position must be less than or equal to the string length."))
s=c+b>n.length
if(s)A.Z(A.b0("position plus length must not go beyond the end of the string."))
s=this.a
r=A.c([0],t._)
q=n.length
p=new A.nq(s,r,new Uint32Array(q))
p.iA(new A.bS(n),s)
o=c+b
if(o>q)A.Z(A.b0("End "+o+u.s+p.gm(0)+"."))
else if(c<0)A.Z(A.b0("Start may not be negative, was "+c+"."))
throw A.l(new A.j9(n,a,new A.eK(p,c,o)))},
fF(a){this.ke("expected "+a+".",0,this.c)}}
A.Ec.prototype={}
A.h8.prototype={
bF(a,b,c,d){var s=this.$ti
s.i("~(1)?").a(a)
t.Z.a(c)
return A.Gf(this.a,this.b,a,!1,s.c)}}
A.jG.prototype={}
A.h9.prototype={
bi(){var s,r=this,q=A.mq(null,t.H),p=r.b
if(p==null)return q
s=r.d
if(s!=null)p.removeEventListener(r.c,s,!1)
r.d=r.b=null
return q},
$id7:1}
A.wc.prototype={
$1(a){return this.a.$1(A.m(a))},
$S:5}
A.fN.prototype={
gf9(){return A.e(["filter",this.a,"sort",this.b,"search",this.c],t.N,t.z)},
gaY(){var s,r,q=this,p=A.x(t.N,t.z),o=A.c([],t.t)
for(s=q.a,s=new A.aH(s,A.z(s).i("aH<1,2>")).gD(0);s.l();){r=s.d
B.b.u(o,A.MN(r.a,r.b))}p.j(0,"filter",o)
p.j(0,"sort",q.b)
p.j(0,"search",q.c)
if(q.d)p.j(0,"invalid",!0)
return p},
sfa(a,b){this.b=t.p.a(b)}}
A.hX.prototype={
gko(){var s,r,q=A.c([],t._)
for(s=this.as,r=0;s.T(r);++r)B.b.u(q,s.h(0,r).b)
return q},
ga1(){var s,r,q,p,o=this.eD
if(o==null){o=this.cv
if(o==null)o=B.c4
else{s=t.N
s=A.x(s,s)
o=t.g.a(o.h(0,"german"))
if(o==null)o=B.l
o=J.b7(o,t.kS)
r=o.$ti
o=new A.S(o,o.gm(0),r.i("S<J.E>"))
r=r.i("J.E")
while(o.l()){q=o.d
if(q==null)q=r.a(q)
p=J.aa(q)
s.j(0,A.a(p.h(q,0)),A.a(p.h(q,1)))}o=s}o=this.eD=o}return o},
gdA(){var s,r,q,p,o,n,m,l,k,j,i=this,h=null,g="name",f=t.s,e=A.c([],f),d=i.gO()
d=A.G(d==null?h:d.h(0,"columns"))
s=d.length
r=0
for(;r<d.length;d.length===s||(0,A.o)(d),++r)e.push(A.n(d[r].h(0,g)))
d=t.N
s=A.x(d,t.a)
q=i.y
q=A.G(q==null?h:q.h(0,"tables"))
p=q.length
r=0
for(;r<q.length;q.length===p||(0,A.o)(q),++r){o=q[r]
if(J.j(o.h(0,"kind"),"table")||J.j(o.h(0,"kind"),"derived")){n=A.n(o.h(0,g))
m=A.c([],f)
for(l=A.G(o.h(0,"columns")),k=l.length,j=0;j<l.length;l.length===k||(0,A.o)(l),++j)m.push(A.n(l[j].h(0,g)))
s.j(0,n,m)}}f=A.c([],f)
q=i.cv
q=q==null?h:q.h(0,"excel")
p=t.g
p.a(q)
q=J.b7(q==null?B.l:q,d)
n=q.$ti
q=new A.S(q,q.gm(0),n.i("S<J.E>"))
n=n.i("J.E")
while(q.l()){m=q.d
if(m==null)m=n.a(m)
l=i.ga1().h(0,m)
f.push(l==null?m:l)}q=i.cv
q=p.a(q==null?h:q.h(0,"polars"))
return new A.iA(e,s,f,J.b7(q==null?B.l:q,d))},
aU(a){var s,r,q,p
try{r=this.b.cJ(a)
q=t.N
s=A.n2(J.b7(t.j.a(B.n.bj(r==null?"[]":r,null)),q),q)
return s}catch(p){return A.aY(t.N)}},
bg(a,b,c){var s
if(c){s=this.aU(a)
s.t(0,b)}else{s=this.aU(a)
s.U(0,b)}s=A.R(s,t.N)
return this.b.cK(a,B.n.aP(s,null))},
ghB(){return this.gS()&&A.jV(this).a<A.jV(this).b},
gcU(){if(this.ghB()){var s=this.y
s=J.j(s==null?null:s.h(0,"pending"),!0)}else s=!1
return s},
G(){var s,r,q
for(s=this.dr,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q)s[q].$0()},
k(a){t.dl.a(a)
this.ds=this.ds.c_(new A.kp(a),t.H).de(new A.kq(this))},
a7(a,b){var s=this,r=new A.dI(b?A.kg(a):a,b)
B.b.t(s.eH,r)
B.b.t(s.eI,A.Er(A.Fy(b?9000:4500),new A.ky(s,r)))
s.G()},
ae(a){return this.a7(a,!1)},
R(a,b){return this.iH(a,t.P.a(b))},
cX(a){return this.R(a,B.D)},
iH(a,b){var s=0,r=A.v(t.P),q,p=2,o=[],n=[],m=this,l
var $async$R=A.w(function(c,d){if(c===1){o.push(d)
s=p}for(;;)switch(s){case 0:++m.bk
m.G()
p=3
if(m.aZ==null)l=b
else{l=A.b3(b,t.N,t.z)
J.ax(l,"by",m.aZ)
l=l}s=6
return A.h(m.a.$2(a,l),$async$R)
case 6:l=d
q=l
n=[1]
s=4
break
n.push(5)
s=4
break
case 3:n=[2]
case 4:p=2;--m.bk
m.G()
s=n.pop()
break
case 5:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$R,r)},
ek(a){var s,r=A.x(t.N,t.z)
if(a!=null&&a===this.c.a){s=this.y
s=s==null?null:s.h(0,"version")
if(s!=null)r.j(0,"seen",s)}return r},
I(a,b,c){return this.iL(a,t.P.a(b),t.bo.a(c))},
e_(a,b){return this.I(a,b,null)},
iL(a,a0,a1){var s=0,r=A.v(t.Q),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b
var $async$I=A.w(function(a2,a3){if(a2===1){o.push(a3)
s=p}for(;;)switch(s){case 0:d=null
c=!1
if(n.ghB())if(!n.aU("slow").p(0,n.c.a)){g=a==="patch"||a==="replace"
c=g}m=c
f=new A.ns()
$.Fa()
g=$.Ep.$0()
f.a=g
f.b=null
l=f
p=4
k=A.x(t.N,t.z)
J.ax(k,"store",n.c.a)
if(m)J.ax(k,"then","run")
j="seen"
g=n.y
i=g==null?null:g.h(0,"version")
if(i!=null)J.ax(k,j,i)
J.kl(k,a0)
s=7
return A.h(n.R(a,k),$async$I)
case 7:d=a3
if(A.Ib(a,a0)){++n.fr
n.dy.a8(0)}n.ae(a1!=null?a1.$1(d):n.ba(d))
if(m&&l.gkb()>2500){k=n.c.a
k.toString
n.bg("slow",k,!0)
n.ae("Diese Mappe braucht zum Rechnen l\xe4nger: Sie rechnet von jetzt an erst auf Formeln \u203a Neu berechnen.")}p=2
s=6
break
case 4:p=3
b=o.pop()
h=A.ae(b)
n.a7(A.a(h),!0)
s=6
break
case 3:s=2
break
case 6:n.bQ=n.ap=n.cu=null
s=8
return A.h(n.ab(),$async$I)
case 8:q=d
s=1
break
case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$I,r)},
aF(a,b){return this.k(new A.ko(this,a,t.dl.a(b)))},
i9(){return this.k(this.gci())},
l8(){return B.b.t(this.eI,A.Jc(B.ap,new A.kC(this)))},
bG(){return this.kw()},
kw(){var s=0,r=A.v(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b
var $async$bG=A.w(function(a,a0){if(a===1){o.push(a0)
s=p}for(;;)switch(s){case 0:g={}
f=n.c.a
e=n.y
d=e==null?null:e.h(0,"version")
if(f==null||d==null||n.bk>0||n.p1!=null||n.hu){s=1
break}g.a=null
p=4
m=A.x(t.N,t.z)
J.ax(m,"store",f)
l="by"
k=n.aZ
if(k!=null)J.ax(m,l,k)
b=g
s=7
return A.h(n.a.$2("state",m),$async$bG)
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
for(m=A.G(m.h(0,"here")),k=m.length,i=0;i<m.length;m.length===k||(0,A.o)(m),++i){h=m[i]
if(!J.j(h.h(0,"name"),n.aZ))l.push(A.a(h.h(0,"name")))}if(B.b.B(l,",")!==B.b.B(n.dm,",")){n.dm=l
n.G()}if(J.j(g.a.h(0,"version"),d)){m=B.n.aP(g.a.h(0,"newer"),null)
l=n.y
if(m===B.n.aP(l==null?null:l.h(0,"newer"),null)){m=B.n.aP(g.a.h(0,"outside"),null)
l=n.y
m=m!==B.n.aP(l==null?null:l.h(0,"outside"),null)}else m=!0
m=m&&n.bk===0}else m=!1
s=m?8:9
break
case 8:n.k(n.gci())
s=10
return A.h(n.ds,$async$bG)
case 10:s=1
break
case 9:m=!0
if(!J.j(g.a.h(0,"version"),d))if(n.c.a===f){m=n.y
m=!J.j(m==null?null:m.h(0,"version"),d)||n.bk>0}if(m){s=1
break}n.k(new A.ku(g,n))
s=11
return A.h(n.ds,$async$bG)
case 11:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$bG,r)},
aR(a){return this.k(new A.kt(this,a))},
al(a){var s=this,r=a.a
if(r!=s.c.a)s.f=!1
s.c=a
s.d=r==null&&s.d
s.e=!1
s.w=null
return s.ab()},
ab(){var s=0,r=A.v(t.H),q=1,p=[],o=this,n,m,l,k,j,i,h,g
var $async$ab=A.w(function(a,b){if(a===1){p.push(b)
s=q}for(;;)switch(s){case 0:s=2
return A.h(o.cX("workspace"),$async$ab)
case 2:j=b
o.x=j
j.toString
n=A.G(J.V(j,"stores"))
j=o.c
if(j.a==null&&n.length!==0&&!o.d)j=o.c=new A.a7(A.n(B.b.gC(n).h(0,"name")),B.i,null)
if(!j.P(0,o.eJ)){++o.fr
o.fx=null
j=t.N
o.Q=new A.fN(A.x(j,j),A.c([],t.t),"")
o.as.a8(0)
o.at.a8(0)
o.ax=null
o.dy.a8(0)
o.bz=o.go=o.k1=o.k4=o.k2=o.ok=o.id=null
o.k3=300
o.eE=""
o.p1=o.p2=o.rx=o.ap=o.cu=o.p3=o.dq=o.eF=o.eG=null}j=o.c
o.eJ=j
q=4
j=j.a
s=j==null?7:9
break
case 7:b=null
s=8
break
case 9:s=10
return A.h(o.R("tables",A.e(["store",j],t.N,t.z)),$async$ab)
case 10:case 8:o.y=b
q=1
s=6
break
case 4:q=3
i=p.pop()
o.y=null
throw i
s=6
break
case 3:s=1
break
case 6:s=o.y!=null&&o.cv==null?11:12
break
case 11:s=13
return A.h(o.cX("words").de(new A.kr()),$async$ab)
case 13:o.cv=b
o.eD=null
case 12:j=o.y
s=J.j(j==null?null:j.h(0,"workbook"),!0)?14:16
break
case 14:h=A
g=J
s=17
return A.h(o.R("sheets",A.e(["store",o.c.a],t.N,t.z)),$async$ab)
case 17:b=h.G(g.V(b,"sheets"))
s=15
break
case 16:b=A.c([],t.t)
case 15:l=o.z=b
if(o.y!=null){j=o.c
j=j.c==null&&j.b!==B.F}else j=!1
if(j){j=o.c.b===B.E?l:o.ga6()
k=A.T(j,t.P)
if(k!=null){j=o.c
o.c=o.eJ=new A.a7(j.a,j.b,A.n(k.h(0,"name")))}}s=o.y!=null&&o.c.b===B.i?18:19
break
case 18:s=20
return A.h(A.ci(o),$async$ab)
case 20:case 19:s=o.y!=null&&o.c.b===B.i&&o.bB?21:22
break
case 21:s=23
return A.h(A.jw(o),$async$ab)
case 23:case 22:s=o.y!=null&&o.c.b===B.E?24:25
break
case 24:s=26
return A.h(A.jq(o),$async$ab)
case 26:case 25:s=o.y!=null&&o.c.b===B.F?27:28
break
case 27:s=29
return A.h(A.Ad(o),$async$ab)
case 29:case 28:o.G()
return A.t(null,r)
case 1:return A.r(p.at(-1),r)}})
return A.u($async$ab,r)},
ga6(){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=this.y
if(b==null)return A.c([],t.t)
s=A.G(b.h(0,"tables"))
b=t.P
r=A.R(s,b)
for(q=A.G(this.y.h(0,"stacks")),p=q.length,o=t.N,n=t.z,m=t.t,l=A.D(s),k=l.i("A(1)"),l=l.i("y<1>"),j=0;j<q.length;q.length===p||(0,A.o)(q),++j){i=q[j]
h=i.h(0,"name")
g=A.G(i.h(0,"members"))
f=A.D(g)
f=new A.U(g,f.i("@(1)").a(new A.kA()),f.i("U<1,@>")).B(0,", ")
g=i.h(0,"members")
e=i.h(0,"differs")
d=A.c([A.e(["name","sheet","dtype","String"],o,o)],m)
c=A.T(new A.y(s,k.a(new A.kB(i)),l),b)
B.b.u(d,A.G(c==null?null:J.V(c,"columns")))
r.push(A.e(["name",h,"kind","stack","sheet",f,"ref","","members",g,"differs",e,"columns",d],o,n))}return r},
gO(){var s=this.ga6(),r=A.D(s)
return A.T(new A.y(s,r.i("A(1)").a(new A.kz(this)),r.i("y<1>")),t.P)},
gS(){var s=this.y
return J.j(s==null?null:s.h(0,"workbook"),!0)},
ba(a){var s,r,q,p,o,n,m,l,k,j=t.P
j.a(a)
s=t.f.b(a.h(0,"then"))?j.a(a.h(0,"then")):a
r=s.h(0,"recalculate")
if(j.b(r)){q=J.at(t.j.a(r.h(0,"kept")))
j=J.j(r.h(0,"done"),1)?"eine Spalte oder Zelle":A.a(r.h(0,"done"))+" Spalten und Zellen"
if(q===0)p=""
else if(this.gS())p=" "+(q===1?"Eine braucht":""+q+" brauchen")+" die Mappe (Formeln \u203a Neu berechnen)."
else p=" "+q+" nicht berechnet (die Spalte anklicken zeigt, warum)."
return"Neu berechnet: "+j+"."+p}o=s.h(0,"run")
if(j.b(o)){n=B.b.aC(A.G(o.h(0,"not_computed")),0,new A.kv(),t.n)
m=t.g.a(o.h(0,"regions_gone"))
if(m==null)m=B.l
j=J.aa(m)
l=j.gL(m)?"":" Achtung: Das Blatt wird jetzt anders gelesen (nicht mehr da: "+j.B(m,", ")+"); \xbbR\xfcckg\xe4ngig\xab stellt den Stand davor wieder her."
j=A.a(o.h(0,"computed"))
p=A.a(o.h(0,"formula_cells"))
k=n>0?" "+A.a(n)+" nicht berechnet.":""
return"Mappe gerechnet: "+j+" von "+p+" Formelzellen."+k+l}return"Erledigt."},
bM(a,b,c,d,e,f,g,h){return new A.f(null,null,null,t.de.a(c),t.ov.a(f),a,new A.ks(this,b),g,e,!0,b.gdv(),d,h)},
jx(a,b,c,d,e,f,g){return this.bM(a,b,c,d,e,f,g,B.c)},
jv(a,b,c,d){return this.bM(a,b,B.d,null,c,null,d,B.c)},
d7(a,b){return this.bM(a,b,B.d,null,!1,null,null,B.c)},
jw(a,b,c,d){return this.bM(a,b,B.d,null,!1,null,c,d)},
ju(a,b,c){return this.bM(a,b,B.d,null,!1,null,null,c)},
h5(a,b,c){return this.bM(a,b,B.d,null,!1,null,c,B.c)},
kV(a){var s,r=this,q=A.R(r.gc1().a,t.j9),p=r.gc1().b
p=p==null?null:p.gjK()
if(p!=null)B.b.u(q,p)
B.b.u(q,r.gc1().d)
B.b.u(q,A.Gi(r))
q=new A.kw().$1(q)
p=A.z(q)
s=A.T(new A.y(q,p.i("A(q.E)").a(new A.kx(a)),p.i("y<q.E>")),t.q)
q=s==null
if(!q)s.r.$0()
return!q},
gc1(){var s=this.gbH()!=="read"?this.gfW():A.N8(this.gfW())
return s},
gbH(){var s=this.x
s=s==null?null:s.h(0,"role")
return A.a(s==null?"manage":s)},
gfW(){var s,r,q,p,o,n,m,l=this
l.cw.a8(0)
if(l.y==null)s=l.x==null?B.O:A.K5(l)
else if(l.e){r=A.JT(l)
s=r}else{if(l.f)r=A.Ko(l)
else if(l.w!=null)r=A.Jr(l)
else switch(l.c.b.a){case 0:if(l.bz!=null)r=A.K7(l)
else r=l.ap!=null&&l.cu!=null?A.Ij(l):A.Jx(l)
break
case 1:r=A.Ks(l)
break
case 2:r=A.Jp(l)
break
case 3:r=A.KB(l)
break
default:r=null}s=r}r=A.JY(l)
q=A.K2(l)
p=l.y==null||l.e||l.f||l.c.b!==B.i?B.O:A.K4(l)
if(l.y==null)o=B.d
else{n=l.c.b
A:{if(B.E===n){o=A.K3(l)
break A}if(B.i===n||B.B===n){o=l.ap!=null?B.d:A.K6(l)
break A}if(B.F===n){o=B.d
break A}o=null}}m=A.R(l.eH,t.jT)
return new A.j_(r,q,p,s,o,m,l.bk>0)},
sk6(a){this.r=t.p.a(a)},
sle(a){this.x=t.Q.a(a)},
sib(a){this.CW=t.P.a(a)},
sjU(a){this.cx=t.p.a(a)},
shE(a){this.k1=t.Q.a(a)},
skP(a){this.k2=t.Q.a(a)},
sc2(a){this.p2=t.ak.a(a)},
ses(a){this.rx=t.Q.a(a)},
sdw(a){this.ry=t.Q.a(a)},
sf0(a){this.x2=t.p.a(a)},
skB(a){this.xr=t.p.a(a)},
sf1(a){this.y1=t.Q.a(a)},
scB(a){this.hs=t.ez.a(a)},
sdH(a){this.bz=t.bz.a(a)},
sdI(a){this.ht=t.Q.a(a)},
sdJ(a){this.cu=t.Q.a(a)},
sje(a){this.dn=t.bG.a(a)},
sbb(a){this.dq=t.Q.a(a)},
sld(a){this.bQ=t.cR.a(a)},
shF(a){this.eG=t.bN.a(a)}}
A.kp.prototype={
$1(a){return this.a.$0()},
$S:129}
A.kq.prototype={
$1(a){return this.a.a7(A.a(A.bj(a)),!0)},
$S:132}
A.ky.prototype={
$0(){var s=this.a
B.b.U(s.eH,this.b)
s.G()},
$S:0}
A.ko.prototype={
$0(){var s=0,r=A.v(t.H),q=this
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:if(q.b!==q.a.fr)throw A.l(u.w)
s=2
return A.h(q.c.$0(),$async$$0)
case 2:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.kC.prototype={
$1(a){t.hU.a(a)
return this.a.bG()},
$S:140}
A.ku.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:m=p.b
l=m.y
l=l==null?null:l.h(0,"version")
o=p.a
if(J.j(l,o.a.h(0,"version"))){s=1
break}m.dy.a8(0);++m.fr
m.id=m.k4=null
if(m.ap!=null){m.ap=null
m.ae("Der Verlauf hat sich inzwischen ge\xe4ndert.")}l=o.a.h(0,"by")
n=A.a(l==null?"":l)
if(n.length===0)l="Von anderer Stelle"
else l=n==="Agent"?"Vom Agenten":"Von "+n
m.ae(l+" ge\xe4ndert: "+A.bs(o.a.h(0,"what")))
s=3
return A.h(m.ab(),$async$$0)
case 3:s=m.bz!=null?4:5
break
case 4:m.ae("Daten haben sich ge\xe4ndert: Vorschau neu.")
s=6
return A.h(A.ha(m),$async$$0)
case 6:case 5:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.kt.prototype={
$0(){return this.a.al(this.b)},
$S:1}
A.kr.prototype={
$1(a){A.bj(a)
return A.x(t.N,t.z)},
$S:141}
A.kA.prototype={
$1(a){return t.P.a(a).h(0,"sheet")},
$S:142}
A.kB.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),B.b.gC(A.G(this.a.h(0,"members"))).h(0,"region"))},
$S:2}
A.kz.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.c)},
$S:2}
A.kv.prototype={
$2(a,b){return A.aJ(a)+A.aJ(t.P.a(b).h(0,"cells"))},
$S:71}
A.ks.prototype={
$0(){return this.a.aR(this.b)},
$S:0}
A.kw.prototype={
hQ(a){var s=this
return function(){var r=a
var q=0,p=1,o=[],n,m,l
return function $async$$1(b,c,d){if(c===1){o.push(d)
q=p}for(;;)switch(q){case 0:n=r.length,m=0
case 2:if(!(m<r.length)){q=4
break}l=r[m]
q=l instanceof A.f?5:7
break
case 5:q=8
return b.b=l,1
case 8:q=9
return b.hg(s.$1(l.d))
case 9:q=6
break
case 7:q=l instanceof A.M?10:11
break
case 10:q=12
return b.hg(s.$1(l.b))
case 12:case 11:case 6:case 3:r.length===n||(0,A.o)(r),++m
q=2
break
case 4:return 0
case 1:return b.c=o.at(-1),3}}}},
$1(a){return new A.cm(this.hQ(t.d7.a(a)),t.h9)},
$S:147}
A.kx.prototype={
$1(a){t.q.a(a)
return a.a===this.a&&a.r!=null},
$S:66}
A.lJ.prototype={
$1(a){var s=this.a,r=A.D(s)
return A.T(new A.y(s,r.i("A(1)").a(new A.lK(a)),r.i("y<1>")),t.N)},
$S:153}
A.lK.prototype={
$1(a){return A.n(a).toLowerCase()===B.a.v(this.a).toLowerCase()},
$S:8}
A.lD.prototype={
$0(){var s=this.b
return A.b4(s,new A.lC(this.a,s,this.c))},
$S:0}
A.lC.prototype={
$0(){var s,r=this.b.Q,q=this.c.b,p=q.length
if(2>=p)return A.i(q,2)
s=q[2]
if(s==="enth\xe4lt"){if(3>=p)return A.i(q,3)
q=q[3]
q.toString}else{if(3>=p)return A.i(q,3)
q=A.a(s)+" "+A.a(q[3])}r.a.j(0,this.a.a,q)
return q},
$S:0}
A.lE.prototype={
$0(){var s=this.a
return A.b4(s,new A.lB(s,this.b))},
$S:0}
A.lB.prototype={
$0(){var s=this.a.Q,r=this.b.b
if(1>=r.length)return A.i(r,1)
r=r[1]
r.toString
return s.c=r},
$S:0}
A.lF.prototype={
$0(){var s=this.a
return s.k(new A.lA(s,this.b))},
$S:0}
A.lA.prototype={
$0(){return A.b1(this.a,this.b,null)},
$S:11}
A.lG.prototype={
$0(){var s=this.a
return s.k(new A.lz(s,this.b,this.c))},
$S:0}
A.lz.prototype={
$0(){var s,r=this.a,q=r.c.c
q.toString
s=this.c.b
if(2>=s.length)return A.i(s,2)
s=s[2]
s.toString
return A.c2(r,q,this.b,s)},
$S:1}
A.lP.prototype={
$3(a,b,c){var s,r,q,p,o,n,m=b.f
if(m.length===0||m==="+")return
s=a+m
m=b.r
if(m!=null)B.b.t(this.a,new A.as(s,c,m))
for(m=b.d,r=m.length,q=s+" \u203a ",p=b.a==="book",o=0;o<m.length;m.length===r||(0,A.o)(m),++o){n=m[o]
this.$3(p?a:q,n,c)}},
$S:72}
A.lQ.prototype={
$2(a,b){var s,r,q,p,o,n,m,l,k,j,i,h
t.d7.a(a)
for(s=a.length,r=this.a,q=t.fo,p=0;p<a.length;a.length===s||(0,A.o)(a),++p){o=a[p]
if(o instanceof A.f)r.$3("",o,b)
if(o instanceof A.M){n=o.a===B.aA?"Ebene":b
this.$2(o.b,n)}if(o instanceof A.dv&&o.d!=null)for(n=A.aR(o.a,0,q),m=J.X(n.a),l=n.b,n=new A.a6(m,l,A.z(n).i("a6<1>")),k=o.d;n.l();){j=n.c
j=j>=0?new A.C(l+j,m.gq()):A.Z(A.ag())
i=j.b
j=J.X(i.f?B.d:k.$2(-1,j.a))
h=i.a+" \u203a "
while(j.l())r.$3(h,j.gq(),"Spalte")}}},
$S:157}
A.lH.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.lL.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j
if(a.toLowerCase()===B.a.v(this.a).toLowerCase())return-1
s=B.a.aw(a.toLowerCase(),A.p("[^\\p{L}\\p{N}]+",!0,!1,!0))
r=A.D(s)
q=r.i("y<1>")
p=A.R(new A.y(s,r.i("A(1)").a(new A.lM()),q),q.i("q.E"))
for(s=this.b,r=s.length,o=0,n=0;n<s.length;s.length===r||(0,A.o)(s),++n){m=s[n]
q=m.length
l=q>=5?B.a.A(m,0,q-1):m
k=B.b.bS(p,new A.lN(m))
j=B.b.bS(p,new A.lO(l))
if(k<0&&j<0)return null
o+=k>=0?k:j+1}return o},
$S:158}
A.lM.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.lN.prototype={
$1(a){return B.a.E(A.n(a),this.a)},
$S:8}
A.lO.prototype={
$1(a){return B.a.E(A.n(a),this.a)},
$S:8}
A.lI.prototype={
$2(a,b){var s,r=t.bS
r.a(a)
r.a(b)
r=a.a
s=b.a
return r!==s?B.e.a9(r,s):B.e.a9(a.b,b.b)},
$S:160}
A.kX.prototype={
$1(a){var s,r,q,p,o
if(B.a.v(a).length===0)return
s=this.a
r=s.dn
q=A.D(r)
p=t.c4
o=A.T(new A.y(r,q.i("A(1)").a(new A.kV(a)),q.i("y<1>")),p)
if(o==null)o=A.T(A.Fn(s,a),p)
if(o==null)s.a7("Dazu gibt es hier nichts: \xbb"+a+"\xab.",!0)
else o.c.$0()},
$S:4}
A.kV.prototype={
$1(a){return t.c4.a(a).a===this.a},
$S:165}
A.kW.prototype={
$2(a,b){var s,r,q,p,o=this.a
o.sje(A.Fn(o,a))
if(o.dn.length===0)o=null
else{s=A.c([],t.I)
for(o=o.dn,r=o.length,q=0;q<o.length;o.length===r||(0,A.o)(o),++q){p=o[q]
s.push(new A.C(p.a,p.b))}o=new A.cG(0,s)}return o},
$S:15}
A.ly.prototype={
$0(){var s=0,r=A.v(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6
var $async$$0=A.w(function(a7,a8){if(a7===1){o.push(a8)
s=p}for(;;)switch(s){case 0:a4=n.a
a5=a4.p1
if(a5==null){s=1
break}c=a4.gko()
b=t.S
m=A.af(c,0,A.aD(300,"count",b),A.D(c).c).aX(0)
l=null
p=4
c=a4.c
a=a5.a[1]
a0=a5.a[2]
a1=B.a.v(B.a.X(B.a.v(a5.a[3]),A.p("^=",!0,!1,!1),""))
a2=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
a1=a2.b.test(a1)||B.a.p(a1,"pl.col(")?a1:A.f2(a1,a4.ga1())
a2=t.z
s=7
return A.h(a4.a.$2("preview",A.e(["store",c.a,"region",a,"name",a0,"logic",a1,"rows",m],t.N,a2)),$async$$0)
case 7:k=a8
j=t.g.a(J.V(k,"values"))
a1=a5.a[3]
if(j==null)i=null
else{i=A.x(b,a2)
for(c=A.aR(j,0,a2),a=J.X(c.a),a0=c.b,c=new A.a6(a,a0,A.z(c).i("a6<1>"));c.l();){a2=c.c
h=a2>=0?new A.C(a0+a2,a.gq()):A.Z(A.ag())
g=null
f=null
e=h
g=e.a
f=e.b
a2=A.c9(m,g,b)
if(a2==null)a2=g
J.ax(i,a2,f)}i=i}l=new A.eR(a1,i,null)
p=2
s=6
break
case 4:p=3
a6=o.pop()
d=A.ae(a6)
l=new A.eR(a5.a[3],null,A.a(d))
s=6
break
case 3:s=2
break
case 6:i=a4.p1
i=i==null?null:i.a[3]
if(i!==a5.a[3]){s=1
break}a4.sc2(l)
a4.G()
case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$$0,r)},
$S:1}
A.lx.prototype={
$2(a,b){var s=t.bP
return B.e.a9(s.a(a).a,s.a(b).a)},
$S:172}
A.lf.prototype={
$0(){var s=this.a
return s.k(new A.le(s,this.b))},
$S:0}
A.le.prototype={
$0(){var s=this.b.a
return A.c2(this.a,s[1],s[2],s[3])},
$S:1}
A.lg.prototype={
$0(){return A.Fl(this.a,this.b)},
$S:0}
A.kG.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
if(p.RG===o)o=null
p.RG=o
if(p.ap!=null&&o!=="history"){p.sdJ(null)
p.ap=null}s=2
return A.h(A.cs(p),$async$$0)
case 2:p.G()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.ld.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.kS.prototype={
$5$filter(a,b,c,d,e){var s,r,q,p=this,o=null,n=e==null
if(n){s=p.a
s=s==null?o:B.b.p(s,b)
r=s===!0}else r=p.b===e
s=d===0?0:c/d
q=r?"Abw\xe4hlen":"Dazunehmen: auch diese Zeilen zeigen"
return new A.f(o,s,o,B.d,o,a,new A.kU(p.c,n,p.b,e,p.d,p.a,r,b),q,r,!0,o,A.a(c),B.c)},
$4(a,b,c,d){return this.$5$filter(a,b,c,d,null)},
$S:175}
A.kU.prototype={
$0(){var s=this,r=s.a
return A.b4(r,new A.kT(s.b,s.c,s.d,r,s.e,s.f,s.r,s.w))},
$S:0}
A.kT.prototype={
$0(){var s,r,q,p,o=this
if(!o.a){s=o.c
r=o.e
q=o.d.Q
if(o.b===s)q.a.U(0,r)
else q.a.j(0,r,s)
return}s=A.c([],t.o)
r=o.f
if(r!=null)B.b.u(s,r)
r=o.w
if(o.r)B.b.U(s,r)
else B.b.t(s,r)
r=s.length
q=o.e
p=o.d.Q
if(r===0)p.a.U(0,q)
else p.a.j(0,q,A.N5(s))},
$S:0}
A.kK.prototype={
$2(a,b){A.aJ(a)
t.P.a(b)
return A.aJ(b.h(0,"n"))>a?A.aJ(b.h(0,"n")):a},
$S:71}
A.kL.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.kM.prototype={
$1(a){return B.a.p(A.a(t.P.a(a).h(0,"value")).toLowerCase(),this.a)},
$S:2}
A.kN.prototype={
$1(a){var s=this.a
return A.b4(s,new A.kJ(s,a))},
$S:4}
A.kJ.prototype={
$0(){return this.a.ct=this.b},
$S:0}
A.kO.prototype={
$0(){var s=this.a
return A.b4(s,new A.kI(s,this.b))},
$S:0}
A.kI.prototype={
$0(){return this.a.Q.a.U(0,this.b)},
$S:0}
A.kP.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"n"),0)},
$S:2}
A.kQ.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"n"),0)},
$S:2}
A.kR.prototype={
$0(){var s=this.a
return A.b4(s,new A.kH(s,this.b))},
$S:0}
A.kH.prototype={
$0(){return this.a.Q.a.U(0,this.b)},
$S:0}
A.lb.prototype={
$1(a){var s,r=t.s,q=A.c([],r),p=A.c9(this.a,a,t.P)
if(p!=null){s=p.h(0,"by")
B.b.u(q,A.c([A.a(s==null?"":s),A.kD(p.h(0,"at"))],r))}return new A.y(q,t.gS.a(new A.lc()),t.k).B(0,", ")},
$S:27}
A.lc.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.la.prototype={
$1(a){var s,r="what"
t.P.a(a)
switch(a.h(0,"kind")){case"undo":s="Zur\xfcckgenommen: "+A.bs(a.h(0,r))
break
case"redo":s="Wiederholt: "+A.bs(a.h(0,r))
break
case"restore":s="Version \xbb"+B.a.X(A.a(a.h(0,r)),"version ","")+"\xab wiederhergestellt"
break
case"outside":s="Dateien von au\xdfen \xfcbernommen"
break
default:s=A.bs(a.h(0,r))
break}return s},
$S:3}
A.l4.prototype={
$0(){var s=this.b
return s.k(new A.l3(this.a,s))},
$S:0}
A.l3.prototype={
$0(){var s=this.a
return this.b.I("redo",A.e(["steps",s.b+1],t.N,t.z),new A.kZ(s))},
$S:6}
A.kZ.prototype={
$1(a){var s,r
t.P.a(a)
s=this.a
r=s.b
return r===0?"Wiederholt: "+A.bs(s.a):""+(r+1)+" Schritte wiederholt."},
$S:3}
A.l5.prototype={
$0(){var s=this.a
return s.k(new A.l2(s))},
$S:0}
A.l2.prototype={
$0(){return A.ec(this.a,null,null)},
$S:1}
A.l6.prototype={
$0(){var s=this.b
return s.k(new A.l1(this.a,s))},
$S:0}
A.l1.prototype={
$0(){return A.ec(this.b,this.a.a+1,null)},
$S:1}
A.l7.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.l8.prototype={
$0(){var s=this.a
return s.k(new A.l0(s))},
$S:0}
A.l0.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:l=p.a
s=3
return A.h(l.b.aG("Name der Version (z. B. \xbbMonatsende\xab): Sie bleibt, auch wenn alte Schritte gehen."),$async$$0)
case 3:k=b
if(k==null||B.a.v(k).length===0){s=1
break}o=A.x(t.N,t.z)
o.j(0,"store",l.c.a)
n=B.a.v(k)
o.j(0,"name",n)
m=l.aZ
if(m!=null)o.j(0,"by",m)
s=4
return A.h(l.R("mark",o),$async$$0)
case 4:l.ae("Version \xbb"+n+"\xab gespeichert.")
s=5
return A.h(l.ab(),$async$$0)
case 5:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.l9.prototype={
$0(){var s=this.a
return s.k(new A.l_(s,this.b))},
$S:0}
A.l_.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.h(o.b.ao("Version \xbb"+A.a(n.h(0,"name"))+"\xab wiederherstellen? Die Daten sind danach wie zu dieser Version; \xbbR\xfcckg\xe4ngig\xab nimmt das zur\xfcck."),$async$$0)
case 3:if(!b){s=1
break}s=4
return A.h(o.I("restore",A.e(["name",n.h(0,"name")],t.N,t.z),new A.kY(n)),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.kY.prototype={
$1(a){t.P.a(a)
return"Version \xbb"+A.a(this.a.h(0,"name"))+"\xab wiederhergestellt."},
$S:3}
A.lm.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.lv.prototype={
$1(a){var s=0,r=A.v(t.H),q=this
var $async$$1=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.I("undo",A.e(["steps",a],t.N,t.z),new A.lw(a,q.b)),$async$$1)
case 2:return A.t(null,r)}})
return A.u($async$$1,r)},
$S:73}
A.lw.prototype={
$1(a){var s
t.P.a(a)
s=this.a
return s===1?"Zur\xfcckgenommen: "+A.bs(J.kn(this.b)):""+s+" Schritte zur\xfcckgenommen (\xbbWiederholen\xab holt sie wieder)."},
$S:3}
A.ln.prototype={
$0(){return this.a.k(new A.ll(this.b,this.c))},
$S:0}
A.ll.prototype={
$0(){return this.a.$1(this.b-1)},
$S:1}
A.lo.prototype={
$0(){return this.a.k(new A.lk(this.b,this.c))},
$S:0}
A.lk.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.lp.prototype={
$0(){var s=this.a
return s.k(new A.lj(s))},
$S:0}
A.lj.prototype={
$0(){return A.ec(this.a,null,null)},
$S:1}
A.lq.prototype={
$0(){var s=this.a
return s.k(new A.li(s,this.b,this.c))},
$S:0}
A.li.prototype={
$0(){return A.ec(this.a,this.b,A.n(this.c.h(0,"name")))},
$S:1}
A.lr.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.ls.prototype={
$1(a){A.ad(a)},
$S:23}
A.lu.prototype={
$1(a){var s=A.c9(this.a,a,t.S)
if(s==null)s=a
if(typeof s!=="number")return s.cP()
return new A.d6(A.a(s+1),null,!1,null)},
$S:45}
A.lt.prototype={
$2(a,b){var s,r,q,p,o=this,n=null,m=o.a
if(!(a>=0&&a<m.length))return A.i(m,a)
m=m[a]
s=o.b
if(!(b>=0&&b<s.length))return A.i(s,b)
r=m.h(0,s[b])
m=A.c9(o.c,a,t.S)
if(m==null)m=a
if(!(b<s.length))return A.i(s,b)
q=new A.C(m,s[b])
m=A.G(o.d.h(0,"columns"))
p=A.D(m)
p=A.T(new A.y(m,p.i("A(1)").a(new A.lh(s,b)),p.i("y<1>")),t.P)
m=A.hS(r,p==null?n:J.V(p,"dtype"))
s=o.e
p=s.T(q)?B.ac:B.A
if(s.T(q)){s=s.h(0,q)
s="vorher: "+A.a(s==null?"leer":s)}else s=n
return new A.bb(m,typeof r=="number",p,n,s,n,n,n,n)},
$S:28}
A.lh.prototype={
$1(a){var s=t.P.a(a).h(0,"name"),r=this.a,q=this.b
if(!(q>=0&&q<r.length))return A.i(r,q)
return J.j(s,r[q])},
$S:2}
A.ow.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.c)},
$S:2}
A.ou.prototype={
$2(a,b){var s=this.a,r=A.D(s)
return A.T(new A.y(s,r.i("A(1)").a(new A.ov(a,b)),r.i("y<1>")),t.jh)},
$S:77}
A.ov.prototype={
$1(a){var s=this.a,r=t.jh.a(a).b.a,q=!1
if(s>=r[0])if(s<=r[2]){s=this.b
s=s>=r[1]&&s<=r[3]}else s=q
else s=q
return s},
$S:78}
A.oq.prototype={
$1(a){var s=this.a
return s.k(new A.op(s,this.b,this.c,a))},
$S:4}
A.op.prototype={
$0(){var s,r=this,q=r.a,p=r.b.h(0,"name"),o=r.d
if(B.a.E(o,"=")){o=B.a.M(o,1)
s=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
o="="+(s.b.test(o)||B.a.p(o,"pl.col(")?o:A.f2(o,q.ga1()))}else o=A.E1(o,null)
s=t.N
return q.e_("set_cells",A.e(["sheet",p,"cells",A.c([A.e(["cell",r.c,"value",o],s,t.X)],t.ke)],s,t.z))},
$S:6}
A.os.prototype={
$1(a){return this.a.h(0,a)},
$S:79}
A.ot.prototype={
$2(a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=this,a2=null
if(a1.a.T(new A.C(a3,a4)))return a2
s=a1.b.h(0,new A.C(a3,a4))
r=s==null
if(r)q=B.U
else{p=t.Y.a(a1.c.h(0,A.a(J.V(s,4))))
q=p==null?B.U:p}o=a1.d.$2(a3,a4)
p=o==null
n=p?a2:o.b
m=r?"":A.G8(s,q).a
l=a1.e.h(0,new A.C(a3,a4))
k=J.j(q.h(0,"bold"),!0)
j=J.j(q.h(0,"italic"),!0)
i=A.a8(q.h(0,"fill"))
h=A.a8(q.h(0,"color"))
g=A.a8(q.h(0,"align"))
if(g==null){if(typeof (r?a2:A.c9(s,5,t.X))!="number"){g=A.p("^\\d{2}\\.\\d{2}\\.\\d{4}",!0,!1,!1)
g=g.b.test(m)}else g=!0
g=g?"right":a2}f=l==null
e=f?a2:l.a
if(e==null)e=1
f=f?a2:l.b
if(f==null)f=1
d=p?a2:B.aF.h(0,o.a.h(0,"kind"))
if(n==null)c=""
else{c=n.a
b=a3===c[0]?"t":""
a=a3===c[2]?"b":""
a0=a4===c[1]?"l":""
c=a4===c[3]?"r":""
c=b+a+a0+c}r=!r&&J.V(s,3)!=null
b=J.j(a1.f,new A.C(a3,a4))
if(p)p=a2
else{p=o.a
a=p.h(0,"kind")
a0=B.C.h(0,a)
a=a0==null?A.a(a):a0
p=a+" "+A.a(p.h(0,"name"))}return new A.dO(m,k,j,i,h,g,e,f,d,c,r,b,p,new A.on(a1.r,a3,a4))},
$S:80}
A.on.prototype={
$0(){var s=this.a
s.k4=new A.C(this.b,this.c)
s.G()},
$S:0}
A.or.prototype={
$0(){var s=this.b
return s.k(new A.oo(this.a,s))},
$S:0}
A.oo.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.b
p.k3=q.a.a+600
s=2
return A.h(A.jq(p),$async$$0)
case 2:p.G()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.oJ.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.c)},
$S:2}
A.oK.prototype={
$0(){return A.ju(this.a)},
$S:1}
A.oC.prototype={
$1(a){var s
t.P.a(a)
s=this.a.a
return"Tabelle "+s[1]+" erstellt: "+s[3]+"!"+s[2]+"."},
$S:3}
A.oD.prototype={
$1(a){var s=this.a,r=this.b.a,q=A.Js(s,a,r[3])
s.w=new A.df([r[0],r[1],q.b,q.a])
s.G()},
$S:4}
A.oE.prototype={
$0(){var s=this.a,r=this.b.a,q=r[3],p=r[2]
s.w=new A.df([!r[0],r[1],p,q])
s.G()},
$S:0}
A.oF.prototype={
$1(a){var s=this.a,r=this.b.a,q=r[3],p=r[2]
s.w=new A.df([r[0],A.jx(s,a),p,q])
s.G()},
$S:4}
A.oG.prototype={
$0(){var s=this.a
s.w=null
s.G()},
$S:0}
A.oH.prototype={
$0(){var s=this.a
return s.k(A.Jt(s))},
$S:0}
A.v5.prototype={
$1(a){var s=this.a
return!s.p(0,a)&&!s.aA(0,new A.v6(a))},
$S:14}
A.v6.prototype={
$1(a){A.n(a)
return B.a.E(A.a(this.a),a+".")},
$S:8}
A.v2.prototype={
$2(a,b){A.n(a)
A.n(b)
return this.a.$1(a)},
$S:25}
A.v3.prototype={
$1(a){return this.a.$1(t.P.a(a).h(0,"column"))},
$S:2}
A.v4.prototype={
$2(a,b){A.n(a)
return B.a.v(A.n(b)).length===0},
$S:25}
A.w7.prototype={
$1(a){return A.p5(this.a,t.P.a(a))},
$S:21}
A.vl.prototype={
$0(){var s=0,r=A.v(t.H),q=1,p=[],o=this,n,m,l,k,j,i,h
var $async$$0=A.w(function(a,b){if(a===1){p.push(b)
s=q}for(;;)switch(s){case 0:q=3
m=o.b
l=o.a
k=o.c
s=6
return A.h(m.R("rows",A.e(["store",l.c,"region",l.b,"expand",A.eH(m),"view",l.a,"offset",k*300,"limit",300],t.N,t.z)),$async$$0)
case 6:n=b
j=m.c
if(j.a==l.c&&j.c==l.b&&m.at.p(0,k)){m.as.j(0,k,new A.C(A.G(J.V(n,"rows")),J.b7(t.j.a(J.V(n,"index")),t.S)))
A.p5(m,n)}q=1
s=5
break
case 3:q=2
h=p.pop()
m=o.b
B.b.t(m.eI,A.Er(B.ap,new A.vk(m,o.c)))
s=5
break
case 2:s=1
break
case 5:o.b.G()
return A.t(null,r)
case 1:return A.r(p.at(-1),r)}})
return A.u($async$$0,r)},
$S:1}
A.vk.prototype={
$0(){var s=this.a,r=this.b
if(!s.as.T(r))s.at.U(0,r)
s.G()},
$S:0}
A.vj.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=p.Q
n=t.J
m=B.n.aP(A.c([o.a,o.c],n),null)
q.b.$0()
o=p.Q
if(B.n.aP(A.c([o.a,o.c],n),null)!==m)p.dy.a8(0)
s=2
return A.h(A.ci(p),$async$$0)
case 2:p.G()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.vK.prototype={
$1(a){var s,r,q
t.P.a(a)
s=A.bP(this.b)
r=this.c
q=r===1?"Wert ist":"Werte sind"
return"Spalte "+this.a+" ist jetzt "+s+"; "+(""+r+" "+q)+" leer."},
$S:3}
A.vL.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" ist jetzt "+this.b+"."},
$S:3}
A.vi.prototype={
$1(a){t.P.a(a)
return this.a+"."},
$S:3}
A.oU.prototype={
$2(a,b){var s,r
t.P.a(a)
s=this.a
r=this.b
return s.I("set_column",A.e(["region",s.c.c,"name",r,"set",a],t.N,t.z),new A.oV(r,b))},
$S:30}
A.oV.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": "+this.b+"."},
$S:3}
A.oQ.prototype={
$0(){return this.a.k(new A.oP(this.b,this.c))},
$S:0}
A.oP.prototype={
$0(){return this.a.$2(A.e(["align",J.j(this.b.h(0,"align"),"left")?null:"left"],t.N,t.z),"Linksb\xfcndig")},
$S:1}
A.oR.prototype={
$0(){return this.a.k(new A.oO(this.b,this.c))},
$S:0}
A.oO.prototype={
$0(){return this.a.$2(A.e(["align",J.j(this.b.h(0,"align"),"center")?null:"center"],t.N,t.z),"Zentriert")},
$S:1}
A.oS.prototype={
$0(){return this.a.k(new A.oN(this.b,this.c))},
$S:0}
A.oN.prototype={
$0(){return this.a.$2(A.e(["align",J.j(this.b.h(0,"align"),"right")?null:"right"],t.N,t.z),"Rechtsb\xfcndig")},
$S:1}
A.oT.prototype={
$0(){return this.a.k(new A.oM(this.b,this.c))},
$S:0}
A.oM.prototype={
$0(){return this.a.$2(A.e(["wrap",!J.j(this.b.h(0,"wrap"),!0)||null],t.N,t.z),"Textumbruch")},
$S:1}
A.vx.prototype={
$2(a,b){var s,r,q,p,o=t.P
o.a(a)
s=this.a
r=s.c
q=this.b
o=A.R(this.c,o)
o.push(a)
p=t.N
return s.I("set_column",A.e(["region",r.c,"name",q,"set",A.e(["rules",o],p,t.p)],p,t.z),new A.vy(q,b))},
$S:30}
A.vy.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": "+this.b+"."},
$S:3}
A.vz.prototype={
$3(a,b,c){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j
var $async$$3=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:s=3
return A.h(p.a.b.a_(a,""),$async$$3)
case 3:j=e
if(j==null||B.a.v(j).length===0){s=1
break}o=B.a.v(j)
n=A.f1(o)
if(n==null)m=null
else{n=B.a.aw(n,A.p("[-\\s]",!0,!1,!1))
n=A.af(n,0,A.aD(3,"count",t.S),A.D(n).c)
l=n.$ti
m=new A.U(n,l.i("d(P.E)").a(A.MD()),l.i("U<P.E,d>")).B(0,",")}n=A.c6(o)
if(n==null){n=m==null?null:"DATE("+m+")"
k=n}else k=n
if(k==null)k='"'+A.a3(o,'"','""')+'"'
s=4
return A.h(p.b.$2(A.e(["kind","when","when","=[@"+p.c+"]"+b+A.a(k),"fill","#ffc7ce","color","#9c0006"],t.N,t.z),c+" "+o+" hervorgehoben"),$async$$3)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$3,r)},
$S:83}
A.vA.prototype={
$0(){return this.a.k(new A.vw(this.b))},
$S:0}
A.vw.prototype={
$0(){return this.a.$2(A.e(["kind","bar","fill","#9ecae1"],t.N,t.z),"Datenbalken")},
$S:1}
A.vB.prototype={
$0(){return this.a.k(new A.vv(this.b))},
$S:0}
A.vv.prototype={
$0(){return this.a.$2(A.e(["kind","scale","colors",A.c(["#f8696b","#ffeb84","#63be7b"],t.s)],t.N,t.z),"Farbskala rot\u2013gelb\u2013gr\xfcn")},
$S:1}
A.vC.prototype={
$0(){return this.a.k(new A.vu(this.b))},
$S:0}
A.vu.prototype={
$0(){return this.a.$3("Zellen hervorheben, die gr\xf6\xdfer sind als:",">","gr\xf6\xdfer als")},
$S:1}
A.vD.prototype={
$0(){return this.a.k(new A.vt(this.b))},
$S:0}
A.vt.prototype={
$0(){return this.a.$3("Zellen hervorheben, die kleiner sind als:","<","kleiner als")},
$S:1}
A.vE.prototype={
$0(){return this.a.k(new A.vs(this.b))},
$S:0}
A.vs.prototype={
$0(){return this.a.$3("Zellen hervorheben, die gleich sind:","=","gleich")},
$S:1}
A.vF.prototype={
$0(){return this.a.k(new A.vr(this.b))},
$S:0}
A.vr.prototype={
$0(){return this.a.$2(A.e(["kind","duplicate","fill","#ffc7ce","color","#9c0006"],t.N,t.z),"doppelte Werte hervorgehoben")},
$S:1}
A.vG.prototype={
$0(){return this.a.k(new A.vq(this.b))},
$S:0}
A.vq.prototype={
$0(){return this.a.$2(A.e(["kind","top","n",10,"fill","#c6efce","color","#006100"],t.N,t.z),"obere 10 hervorgehoben")},
$S:1}
A.vH.prototype={
$0(){return this.a.k(new A.vp(this.b))},
$S:0}
A.vp.prototype={
$0(){return this.a.$2(A.e(["kind","top","n",10,"bottom",!0,"fill","#ffc7ce","color","#9c0006"],t.N,t.z),"untere 10 hervorgehoben")},
$S:1}
A.vI.prototype={
$0(){var s=this.a
return s.k(new A.vo(s,this.b,this.c))},
$S:0}
A.vo.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:m=p.a
s=3
return A.h(m.b.a_("Neue Regel: eine Formel der Zeile; wo sie WAHR ergibt, wird die Zelle hervorgehoben (z. B. =[@"+p.b+"]>1000):","="),$async$$0)
case 3:l=b
if(l==null||B.a.v(B.a.X(B.a.v(l),"=","")).length===0){s=1
break}o=B.a.v(l)
n=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
s=4
return A.h(p.c.$2(A.e(["kind","when","when",n.b.test(o)||B.a.p(o,"pl.col(")?o:A.f2(o,m.ga1()),"fill","#fff2cc","bold",!0],t.N,t.z),"Regel "+o),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.vJ.prototype={
$0(){var s=this.a
return s.k(new A.vn(s,this.b))},
$S:0}
A.vn.prototype={
$0(){var s=this.a,r=this.b,q=t.N
return s.I("set_column",A.e(["region",s.c.c,"name",r,"set",A.e(["rules",null],q,t.b)],q,t.z),new A.vm(r))},
$S:6}
A.vm.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": keine Regeln mehr."},
$S:3}
A.v8.prototype={
hY(a){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h
var $async$$1=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:h=p.a
if(a==null)o=""
else{o=A.a(a.h(0,"name"))
n=h.gO()
n=A.G(n==null?null:n.h(0,"measures"))
m=A.D(n)
m=A.T(new A.y(n,m.i("A(1)").a(new A.v9(a)),m.i("y<1>")),t.P)
n=m==null?null:J.V(m,"formula")
n=B.a.X(A.a(n==null?"":n),"=","")
m=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
n=m.b.test(n)||B.a.p(n,"pl.col(")?n:A.aV(n,h.ga1(),null,!1,!0)
n=o+" = "+n
o=n}s=3
return A.h(h.b.a_("Kennzahl: Name = Formel \xfcber die Spalten (z. B. Umsatz = SUMME(menge*preis)); leer nach = entfernt sie:",o),$async$$1)
case 3:o=c
l=o==null?null:J.dn(o)
o=l==null
k=o?null:B.a.aq(l,"=")
if(k==null)k=-1
if(o||k<=0){s=1
break}j=B.a.v(B.a.A(l,0,k))
i=B.a.v(B.a.M(l,k+1))
o=A.x(t.N,t.z)
o.j(0,"region",p.b)
o.j(0,"name",j)
if(i.length!==0){n=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
o.j(0,"formula","="+(n.b.test(i)||B.a.p(i,"pl.col(")?i:A.f2(i,h.ga1())))}s=4
return A.h(h.I("set_measure",o,new A.va(i,j)),$async$$1)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$1,r)},
$1(a){return this.hY(t.Q.a(a))},
$0(){return this.$1(null)},
$S:84}
A.v9.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.h(0,"name"))},
$S:2}
A.va.prototype={
$1(a){var s
t.P.a(a)
s="Kennzahl "+this.b
return this.a.length===0?s+" entfernt.":s+" angelegt."},
$S:3}
A.vb.prototype={
$0(){return this.a.k(new A.v7(this.b,this.c))},
$S:0}
A.v7.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.vc.prototype={
$0(){return this.a.k(this.b)},
$S:0}
A.pn.prototype={
hV(a){var s=0,r=A.v(t.H),q=this,p,o,n,m,l,k
var $async$$1=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:m=t.N
l=t.z
k=A.b3(q.a,m,l)
k.u(0,a)
k.bY(0,new A.po())
p=q.b
o=p.c
n=q.c
s=2
return A.h(p.I("set_column",A.e(["region",o.c,"name",n,"set",A.e(["check",k.a===0?null:k],m,t.Q)],m,l),new A.pp(k,n)),$async$$1)
case 2:if(c!=null&&p.dl>0){m=p.dl
l=m===1?"Zeile verst\xf6\xdft":"Zeilen versto\xdfen"
p.ae(""+m+" "+l+" schon jetzt gegen eine Regel: Sie sind rot umrandet.")}return A.t(null,r)}})
return A.u($async$$1,r)},
$1(a){return this.hV(t.P.a(a))},
$S:31}
A.po.prototype={
$2(a,b){A.n(a)
return b==null||J.j(b,!1)},
$S:38}
A.pp.prototype={
$1(a){var s,r
t.P.a(a)
s=this.a
r=this.b
return s.a===0?"Spalte "+r+" hat keine Regel mehr.":"Regel f\xfcr "+r+": "+A.Ha(s)+"."},
$S:3}
A.ph.prototype={
$0(){return this.a.k(new A.pf(this.b,this.c))},
$S:0}
A.pf.prototype={
$0(){return this.a.$1(A.e(["required",!J.j(this.b.h(0,"required"),!0)],t.N,t.z))},
$S:1}
A.pi.prototype={
$0(){return this.a.k(new A.pe(this.b,this.c))},
$S:0}
A.pe.prototype={
$0(){return this.a.$1(A.e(["unique",!J.j(this.b.h(0,"unique"),!0)],t.N,t.z))},
$S:1}
A.pj.prototype={
$0(){var s=this,r=s.a
return r.k(new A.pd(r,s.b,s.c,s.d))},
$S:0}
A.pd.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:m=p.a
l=A.c([],t.s)
k=p.c
if(k.h(0,"min")!=null)l.push(A.a(k.h(0,"min")))
if(k.h(0,"max")!=null)l.push("bis "+A.a(k.h(0,"max")))
s=3
return A.h(m.b.a_("Erlaubte Werte von "+p.b+" (z. B. \xbb0 bis 100\xab, \xbbab 0\xab, \xbbbis 2026-12-31\xab):",B.b.B(l," ")),$async$$0)
case 3:o=b
if(o==null){s=1
break}n=A.p("^\\s*(?:ab\\s+)?([^\\s]+)?\\s*(?:bis\\s+([^\\s]+))?\\s*$",!0,!1,!1).W(B.a.v(o))
if(n==null){q=m.a7("\xbb"+o+"\xab ist kein Bereich: z. B. \xbb0 bis 100\xab.",!0)
s=1
break}m=new A.pg()
l=n.b
if(1>=l.length){q=A.i(l,1)
s=1
break}k=m.$1(l[1])
if(2>=l.length){q=A.i(l,2)
s=1
break}s=4
return A.h(p.d.$1(A.e(["min",k,"max",m.$1(l[2])],t.N,t.z)),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.pg.prototype={
$1(a){var s=a==null,r=s?null:A.c6(a)
A:{if(r==null){if(s)s=null
else{s=A.f1(a)
if(s==null)s=a}break A}if(r===B.f.b2(r)&&Math.abs(r)<1e15){s=B.f.ar(r)
break A}s=r
break A}return s},
$S:87}
A.pk.prototype={
$0(){var s=this,r=s.a
return r.k(new A.pc(r,s.b,s.c,s.d))},
$S:0}
A.pc.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:l=t.s
k=A.c([],l)
j=t.g.a(p.c.h(0,"among"))
j=J.X(j==null?B.q:j)
while(j.l())k.push(A.a(j.gq()))
s=3
return A.h(p.a.b.a_("Erlaubte Werte von "+p.b+", mit Komma getrennt:",B.b.B(k,", ")),$async$$0)
case 3:o=b
if(o==null){s=1
break}l=A.c([],l)
for(k=o.split(","),j=k.length,n=0;n<j;++n){m=B.a.v(k[n])
if(m.length!==0)l.push(m)}s=4
return A.h(p.d.$1(A.e(["among",l.length===0?null:l],t.N,t.z)),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.pl.prototype={
$0(){var s=this.a
return s.k(new A.pb(s,this.b,this.c))},
$S:0}
A.pb.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:l=p.a
k=p.b
if(k.h(0,"when")==null)k="="
else{k=k.h(0,"when")
o=A.a(k)
n=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
k=n.b.test(o)||B.a.p(o,"pl.col(")?A.a(k):A.aV(A.a(k),l.ga1(),null,!1,!0)}s=3
return A.h(l.b.a_("Regel als Formel der Zeile, die WAHR ergibt, wo die Zeile stimmt (z. B. =menge<=bestand):",k),$async$$0)
case 3:m=b
if(m==null){s=1
break}k=B.a.v(m)
if(B.a.X(k,A.p("^=\\s*$",!0,!1,!1),"").length===0)l=null
else{o=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
l=o.b.test(k)||B.a.p(k,"pl.col(")?k:A.f2(k,l.ga1())}s=4
return A.h(p.c.$1(A.e(["when",l],t.N,t.z)),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.pm.prototype={
$0(){var s=this.a
return s.k(new A.pa(s,this.b))},
$S:0}
A.pa.prototype={
$0(){var s=this.a,r=this.b,q=t.N
return s.I("set_column",A.e(["region",s.c.c,"name",r,"set",A.e(["check",null],q,t.b)],q,t.z),new A.p9(r))},
$S:6}
A.p9.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" hat keine Regel mehr."},
$S:3}
A.w9.prototype={
$1(a){var s
t.P.a(a)
if(J.j(a.h(0,"name"),this.a))s=a.h(0,"logic")!=null||a.h(0,"expr")!=null||J.j(a.h(0,"derived"),!0)
else s=!1
return s},
$S:2}
A.w8.prototype={
$0(){return A.c1(this.a)},
$S:11}
A.v_.prototype={
$1(a){return"\xbb"+A.a(t.P.a(a).h(0,"name"))+"\xab"},
$S:3}
A.oW.prototype={
$1(a){t.P.a(a)
return J.j(a.h(0,"name"),this.a)&&a.h(0,"derived")!=null},
$S:2}
A.oL.prototype={
$1(a){var s
t.P.a(a)
s=a.h(0,"recalculate")!=null?this.b.ba(a):""
return"Spalte "+this.a+" angelegt. "+s},
$S:3}
A.w6.prototype={
$1$at(a){return A.dT(this.a,a)},
$0(){return this.$1$at(null)},
$S:88}
A.uj.prototype={
$1(a){t.P.a(a)
return"PivotTable \xbb"+this.a.a+"\xab angelegt: Felder anhaken (Text kommt in \xbbZeilen\xab, Zahlen in \xbbWerte\xab) oder in die Bereiche ziehen. Ein Doppelklick auf ihren Reiter benennt sie um."},
$S:3}
A.v1.prototype={
$1(a){t.P.a(a)
return J.j(a.h(0,"dtype"),"String")&&a.h(0,"logic")==null},
$S:2}
A.vZ.prototype={
$1(a){var s=A.p("(^|_)(id|nr|nummer|no|number|jahr|year|monat|month|plz)$",!1,!1,!1)
return s.b.test(a)},
$S:8}
A.w_.prototype={
$4(a,b,c,d){var s,r,q
t.P.a(c)
t.Q.a(d)
s=t.N
r=A.x(s,t.z)
r.j(0,"source",this.a)
r.j(0,"group",A.c([a],t.s))
if(d!=null)r.j(0,"every",d)
q=this.b
r.j(0,"values",A.c([A.e(["name",A.cq("sum",B.b.gC(q)),"column",B.b.gC(q),"how","sum"],s,s)],t.r))
r.j(0,"sort",A.c([A.e(["column",b,"desc",b!==a],s,t.K)],t.ic))
r.j(0,"chart",c)
return r},
$3(a,b,c){return this.$4(a,b,c,null)},
$S:89}
A.vW.prototype={
$1(a){var s=this,r=s.b,q=t.aY.a(a).a
return!s.a.p(0,A.a(r.c.a)+"|"+s.c+"|"+q[0])&&!s.d.p(0,A.jx(r,q[2]).toLowerCase())},
$S:90}
A.vX.prototype={
$0(){var s=this.b
return s.k(new A.vV(this.a,s))},
$S:0}
A.vV.prototype={
$0(){var s=this.a
return A.cg(this.b,s.b,s.a)},
$S:1}
A.vY.prototype={
$0(){var s=this.b
s.bg("suggestions",A.a(s.c.a)+"|"+this.c+"|"+this.a.c,!0)
s.G()},
$S:0}
A.p6.prototype={
$1(a){return t.c0.a(a).b===this.a.h(0,"kind")},
$S:91}
A.p7.prototype={
$1(a){var s,r=A.p("^(\\d{4})-(\\d{2})-(\\d{2})",!0,!1,!1),q=a==null,p=r.W(A.a(q?"":a))
if(p==null)return q||J.j(a,"")?"(leer)":A.aB(a)
r=this.a
q=J.cn(r)
if(q.P(r,"year")){r=p.b
if(1>=r.length)return A.i(r,1)
r=r[1]
r.toString}else{r=q.P(r,"month")
q=p.b
s=q.length
if(r){if(2>=s)return A.i(q,2)
r=A.a(q[2])+"."+A.a(q[1])}else{if(3>=s)return A.i(q,3)
r=A.a(q[3])+"."+A.a(q[2])+"."+A.a(q[1])}}return r},
$S:16}
A.p8.prototype={
$1(a){return typeof a=="number"?a:0/0},
$S:93}
A.uk.prototype={
$2(a,b){var s
A.n(a)
s=!0
if(b!=null)if(!(t.j.b(b)&&J.cZ(b)))s=typeof b=="string"&&b.length===0
return s},
$S:38}
A.ul.prototype={
$1(a){return"PivotTable neu berechnet. "+this.a.ba(t.P.a(a))},
$S:3}
A.w4.prototype={
$1(a){var s=this.a
return s.k(new A.w5(s,this.b,t.Q.a(a)))},
$S:94}
A.w5.prototype={
$0(){var s=A.b3(this.b,t.N,t.z)
s.j(0,"chart",this.c)
return A.bK(this.a,s)},
$S:1}
A.w0.prototype={
$0(){var s=this.b
return this.a.$1(A.e(["kind","bar","x",s.gC(s),"y",this.c],t.N,t.z))},
$S:0}
A.w1.prototype={
$0(){var s=this.b
return this.a.$1(A.e(["kind","line","x",s.gC(s),"y",this.c],t.N,t.z))},
$S:0}
A.w2.prototype={
$0(){return this.a.$1(A.e(["kind","spread","y",this.b],t.N,t.z))},
$S:0}
A.w3.prototype={
$0(){return this.a.$1(null)},
$S:0}
A.us.prototype={
$0(){return A.dp(this.a,"query")},
$S:0}
A.uJ.prototype={
$1(a){var s=this.a,r=A.D(s)
r=A.T(new A.y(s,r.i("A(1)").a(new A.uK(a)),r.i("y<1>")),t.P)
return A.G(r==null?null:J.V(r,"columns"))},
$S:95}
A.uK.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.uN.prototype={
$1(a){var s,r,q,p=A.c([],t.s)
for(s=this.a.$1(a),r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q)p.push(A.n(s[q].h(0,"name")))
return p},
$S:96}
A.uP.prototype={
$1(a){var s=this.a
return s.k(new A.uQ(s,this.b,t.P.a(a)))},
$S:21}
A.uQ.prototype={
$0(){var s=A.b3(this.b,t.N,t.z)
s.u(0,this.c)
return A.bK(this.a,s)},
$S:1}
A.uL.prototype={
$1(a){var s,r,q,p,o=A.n2(this.a,t.N)
for(s=this.b,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q)o.t(0,A.a(s[q].h(0,"name")))
if(!o.p(0,a))return a
for(s=a+"_",p=2;;++p){r=s+p
if(!o.p(0,r))return r}},
$S:9}
A.uq.prototype={
$1(a){var s,r,q,p,o,n,m,l=this
if(B.b.p(l.a,a)){s=l.b
s=s.p(s,a)}else s=!0
if(s)return
s=t.N
r=A.x(s,t.z)
q=l.b
s=A.R(q,s)
s.push(a)
r.j(0,"group",s)
s=A.c([],t.t)
for(p=l.d,o=p.length,n=0;n<p.length;p.length===o||(0,A.o)(p),++n){m=p[n]
if(!J.j(m.h(0,"column"),a)||J.j(m.h(0,"how"),"count"))s.push(m)}r.j(0,"values",s)
if(q.gm(0)===0)r.j(0,"sort",null)
l.c.$1(r)},
$S:4}
A.ur.prototype={
$1(a){var s,r,q,p,o,n=this,m=a==="#"
if(!m)if(B.b.p(n.a,a)){s=n.b
s=s.p(s,a)}else s=!0
else s=!1
if(s)return
s=t.N
r=A.x(s,t.z)
q=n.d
p=A.R(q,t.P)
o=n.e
p.push(m?A.e(["name",o.$1(A.cq("count",null)),"how","count"],s,s):A.e(["name",o.$1(A.cq("sum",a)),"column",a,"how","sum"],s,s))
r.j(0,"values",p)
if(n.b.gm(0)===0&&q.length===0)r.j(0,"sort",null)
n.c.$1(r)},
$S:4}
A.uO.prototype={
$1(a){var s,r,q,p,o,n=A.c([],t.s)
for(s=this.b,r=s.$ti,s=new A.S(s,s.gm(0),r.i("S<J.E>")),r=r.i("J.E");s.l();){q=s.d
if(q==null)q=r.a(q)
if(q!==a)n.push(q)}s=A.c([],t.t)
for(r=this.c,q=r.length,p=0;p<r.length;r.length===q||(0,A.o)(r),++p){o=r[p]
if(!J.j(o.h(0,"column"),a))s.push(o)}return this.a.$1(A.e(["group",n,"values",s],t.N,t.z))},
$S:4}
A.uM.prototype={
$1(a){var s,r="name",q="column"
t.P.a(a)
if(a.h(0,"expr")!=null||J.j(a.h(0,"how"),"count")||a.h(0,"measure")!=null)s=A.a(a.h(0,r))
else if(J.j(a.h(0,r),A.cq(A.a(a.h(0,"how")),a.h(0,q))))s=A.a(a.h(0,r))
else{s=J.j(a.h(0,r),a.h(0,q))?"":A.a(a.h(0,r))+": "
s+=A.cq(A.a(a.h(0,"how")),a.h(0,q))}return s},
$S:3}
A.ut.prototype={
$1(a){return B.b.p(B.J,t.P.a(a).h(0,"dtype"))},
$S:2}
A.uu.prototype={
$1(a){return J.j(t.P.a(a).h(0,"dtype"),"String")},
$S:2}
A.uB.prototype={
$1(a){return this.a.$1(A.e(["source",a,"join",null,"group",null,"values",null,"filter",null,"filter_text",null,"sort",null],t.N,t.z))},
$S:4}
A.uC.prototype={
$1(a){var s,r,q,p,o,n,m,l=this
if(a.length===0)return l.a.$1(A.e(["join",null],t.N,t.z))
s=l.b
r=s.$1(a)
q=s.$1(l.c.h(0,"source"))
s=J.aa(r)
p=A.D(q)
o=t.N
n=A.T(new A.y(q,p.i("A(1)").a(s.gk0(r)),p.i("y<1>")),o)
p=n==null
m=p?B.b.gC(q):n
l.a.$1(A.e(["join",A.e(["table",a,"on",A.c([A.c([m,p?s.gC(r):n],t.s)],t.E)],o,t.K)],o,t.z))},
$S:4}
A.uD.prototype={
$1(a){var s=t.N,r=t.z,q=A.b3(this.b,s,r),p=this.c
q.j(0,"on",A.c([A.c([a,p.$ti.y[1].a(J.V(p.a,1))],t.s)],t.E))
return this.a.$1(A.e(["join",q],s,r))},
$S:4}
A.uE.prototype={
$1(a){var s=t.N,r=t.z,q=A.b3(this.b,s,r),p=this.c
q.j(0,"on",A.c([A.c([p.$ti.y[1].a(J.V(p.a,0)),a],t.s)],t.E))
return this.a.$1(A.e(["join",q],s,r))},
$S:4}
A.uG.prototype={
$1(a){var s,r,q
try{this.a.$1(A.e(["filter",A.Hh(a,this.b),"filter_text",B.a.v(a)],t.N,t.z))}catch(r){q=A.ae(r)
if(t.lW.b(q)){s=q
this.c.a7(s.geT(),!0)}else throw r}},
$S:4}
A.uF.prototype={
$2(a,b){return A.DM(a,b,new A.iA(this.a,B.c5,B.L,this.b.gdA().d))},
$S:15}
A.uH.prototype={
$0(){var s,r,q=this,p=null,o=q.a,n=A.n(o.h(0,"name")),m=B.b.p(B.J,o.h(0,"dtype"))
o=q.b
s=o.p(o,n)||B.b.aA(q.c,new A.uo(n))
o=s?"\u2611":"\u2610"
if(s)r="Haken weg: aus \xbbZeilen\xab und \xbbWerte\xab nehmen"
else r=m?"Anhaken: in \xbbWerte\xab, als Summe. Oder in \xbbZeilen\xab ziehen.":"Anhaken: in \xbbZeilen\xab, eine Zeile je Wert. Oder in \xbbWerte\xab ziehen."
return new A.f("field."+n,p,n,B.d,p,o+" "+n,new A.up(s,q.d,n,m,q.e,q.f),r,s,!1,p,p,B.c)},
$S:18}
A.uo.prototype={
$1(a){return J.j(t.P.a(a).h(0,"column"),this.a)},
$S:2}
A.up.prototype={
$0(){var s,r=this
if(r.a)s=r.b.$1(r.c)
else{s=r.c
s=r.d?r.e.$1(s):r.f.$1(s)}return s},
$S:0}
A.uI.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.h(0,"source"))},
$S:2}
A.uv.prototype={
$0(){var s=this,r=null,q=s.a,p=s.b,o=B.b.aA(q,new A.um(p)),n=o?"\u2611":"\u2610",m=A.a(p.h(0,"name")),l=A.a(p.h(0,"name")),k=B.a.X(A.a(p.h(0,"formula")),"=",""),j=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
k=j.b.test(k)||B.a.p(k,"pl.col(")?k:A.aV(k,s.d.ga1(),r,!1,!0)
return new A.f("field.measure",r,r,B.d,r,n+" \u2211 "+m,new A.un(s.c,o,q,p),"Kennzahl "+l+" = "+k+": je Gruppe gerechnet",o,!1,r,r,B.c)},
$S:18}
A.um.prototype={
$1(a){return J.j(t.P.a(a).h(0,"measure"),this.a.h(0,"name"))},
$S:2}
A.un.prototype={
$0(){var s,r,q,p,o,n,m=this,l="name"
if(m.b){s=A.c([],t.t)
for(r=m.c,q=r.length,p=m.d,o=0;o<r.length;r.length===q||(0,A.o)(r),++o){n=r[o]
if(!J.j(n.h(0,"measure"),p.h(0,l)))s.push(n)}}else{s=A.R(m.c,t.P)
r=m.d
s.push(A.e(["measure",r.h(0,l),"name",r.h(0,l)],t.N,t.z))}return m.a.$1(A.e(["values",s],t.N,t.z))},
$S:0}
A.uw.prototype={
$0(){var s,r,q,p,o=A.c([],t.s)
for(s=this.b,r=s.$ti,s=new A.S(s,s.gm(0),r.i("S<J.E>")),q=this.c,r=r.i("J.E");s.l();){p=s.d
if(p==null)p=r.a(p)
if(p!==q)o.push(p)}return this.a.$1(A.e(["group",o],t.N,t.z))},
$S:0}
A.ux.prototype={
$0(){var s,r,q,p,o,n,m=this,l=A.c([],t.t)
for(s=m.c,r=s.length,q=m.d,p=m.a,o=0;o<s.length;s.length===r||(0,A.o)(s),++o){n=s[o]
l.push(n===q?A.Hz(n,p.a):n)}return m.b.$1(A.e(["values",l],t.N,t.z))},
$S:0}
A.uy.prototype={
$0(){var s,r,q,p,o,n=A.c([],t.t)
for(s=this.b,r=s.length,q=this.c,p=0;p<s.length;s.length===r||(0,A.o)(s),++p){o=s[p]
if(o!==q)n.push(o)}return this.a.$1(A.e(["values",n],t.N,t.z))},
$S:0}
A.uz.prototype={
$1(a){return J.j(t.P.a(a).h(0,"how"),"count")},
$S:2}
A.uA.prototype={
$0(){return this.a.$1("#")},
$S:0}
A.u3.prototype={
$1(a){var s=this.a.Q.b,r=A.D(s)
return A.T(new A.y(s,r.i("A(1)").a(new A.u4(a)),r.i("y<1>")),t.P)},
$S:42}
A.u4.prototype={
$1(a){return J.j(t.P.a(a).h(0,"column"),this.a)},
$S:2}
A.u8.prototype={
$1(a){var s=this.a,r=this.b
s.bg(a,r,!s.aU(a).p(0,r))
s.G()},
$S:4}
A.rl.prototype={
hX(a){var s=0,r=A.v(t.H),q=this,p,o
var $async$$1=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:p=q.a
o=A.x(t.N,t.z)
o.j(0,"store",p.c.a)
o.j(0,"region",p.c.c)
o.u(0,a)
s=2
return A.h(p.R("layout",o),$async$$1)
case 2:s=3
return A.h(p.ab(),$async$$1)
case 3:return A.t(null,r)}})
return A.u($async$$1,r)},
$1(a){return this.hX(t.P.a(a))},
$S:31}
A.rk.prototype={
$1(a){return t.P.a(a).h(0,"logic")!=null},
$S:2}
A.u9.prototype={
$1(a){var s
t.P.a(a)
s=a.h(0,"polars")
return s==null?a.h(0,"dtype"):s},
$S:43}
A.rj.prototype={
$2(a,b){var s,r,q
t.P.a(a)
s=A.hP(this.a.$1(a))
r=B.a.v(b)
q=a.h(0,"polars")
if(B.a.E(A.a(q==null?"":q),"Decimal")&&B.a.p(r,",")&&A.c6(r)!=null)return B.a.X(A.a3(r,".",""),",",".")
if(s==null||r.length===0)return A.E1(b,A.a8(a.h(0,"dtype")))
q=A.Ms(b,s)
return q==null?A.Z("\xbb"+r+"\xab ist keiner der Werte von "+A.a(a.h(0,"name"))+": "+B.b.B(s,", ")+". (Weitere Werte: im Men\xfc der Spalte unter Typ.)"):q},
$S:101}
A.qd.prototype={
$3(a,b,c){var s,r
t.P.a(a)
s=t.N
r=t.z
return a.h(0,"of")==null?A.e(["row",b,"column",a.h(0,"name"),"value",c],s,r):A.e(["row",b,"column",a.h(0,"of"),"path",A.kf(A.c([A.a(a.h(0,"field"))],t.J)),"value",c],s,r)},
$S:102}
A.u7.prototype={
$1(a){var s
t.P.a(a)
s=!1
if(a.h(0,"logic")==null)if(a.h(0,"expr")==null)if(!J.j(a.h(0,"derived"),!0))s=!(this.a&&J.j(a.h(0,"name"),"sheet"))
return s},
$S:2}
A.tG.prototype={
$1(a){var s
t.P.a(a)
s=A.x(t.N,t.z)
if(this.a)s.j(0,"sheet",B.b.ga4(this.b).h(0,"sheet"))
s.u(0,a)
return s},
$0(){return this.$1(B.D)},
$S:103}
A.tH.prototype={
$2(a,b){var s,r,q,p,o,n
t.Q.a(b)
s=this.a
r=s.p1
if(r!=null&&a!==r.a[2]&&!this.b){r=r.a
q=B.e.au(r[0],0,r[3].length)
p=A.Ih(s,a,r[3])
o=r[3]
n=B.a.A(o,0,q)+p+B.a.M(o,q)
o=q+p.length
s.p1=new A.eS([o,r[1],r[2],n])
s.p3=new A.eQ(o,++s.p4,n)
A.Fm(s)
s.G()
return null}r=s.ok
if((r==null?null:r.a[1])!==a)s.ok=null
r=s.go
s.go=a
s.shE(b)
if(a!==r){s.p3=null
s.sc2(null)
s.p1=null
if(s.RG==="card")s.k(new A.tI(s))}if(s.RG==="inspect")s.k(new A.tJ(s))
s.G()},
$1(a){return this.$2(a,null)},
$S:104}
A.tI.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.h(A.cs(p),$async$$0)
case 2:p.G()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.tJ.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.h(A.hg(p),$async$$0)
case 2:p.G()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.qc.prototype={
$2(b9,c0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2=this,b3=null,b4="name",b5="logic",b6="^\\s*=?\\s*\\(?pl\\.",b7="pl.col(",b8={}
if(c0>=b2.a){s=b2.b
if(b9<s.ay){r=A.bL(s,b9)
q=r==null?b3:r.b}else q=b3
return new A.bb("",!1,B.A,b3,b3,b3,q==null?b3:new A.qk(s,b2.c,q),b3,b3)}s=b2.d
if(!(c0>=0&&c0<s.length))return A.i(s,c0)
p=s[c0]
o=A.n(p.h(0,b4))
s=b2.b
if(b9>=s.ay){n=!0
if(b2.e)if(!b2.f.$1(p)){r=b2.r&&o==="sheet"
n=r}s=n?b3:new A.ql(s,b2.x,b9,b2.r,b2.y,p,b2.z,b2.c,b2.Q,o)
return new A.bb("",!1,B.A,b3,b3,new A.qm(b2.w,o),s,b3,b3)}m=A.bL(s,b9)
if(m==null)return B.a7
b8.a=b8.b=null
l=b8.b=m.a
q=b8.a=m.b
k=l.h(0,o)
r=b2.as
if(r){j=b2.at.h(0,l.h(0,b4))
i=j==null?B.D:j}else i=p
if(i.h(0,b5)!=null)h=!r||o==="value"
else h=!1
if(r)g=b3
else{j=b2.ax.h(0,o)
g=j==null?b3:j.h(0,q)}if(r)n=o!=="value"||h
else{n=!0
if(!(b2.r&&o==="sheet")){if(!J.j(i.h(0,"derived"),!0))if(h)j=!(g!=null&&g.h(0,b5)==null)
else j=!1
else j=n
n=j}}f=!1
if(h)if(g==null){j=!(b2.r&&o==="sheet")
f=j}e=r?A.n(l.h(0,b4)):o
d=s.y2.h(0,new A.C(q,o))
j=s.eB
c=j.h(0,new A.C(q,o))
if(c==null)c=p.h(0,"of")==null?b3:j.h(0,new A.C(q,A.a(p.h(0,"of"))))
j=t.Y.a(b2.ay.h(0,"style"))
b=J.j(j==null?b3:j.h(0,"banded"),!0)&&(b9&1)===1
if(f){j=i.h(0,b5)
a=A.a(j)
a0=A.p(b6,!0,!1,!1)
a1="= "+(a0.b.test(a)||B.a.p(a,b7)?A.a(j):A.aV(A.a(j),s.ga1(),b3,!1,!0))}else if(k==null)a1=""
else{if(typeof k=="number")j=A.aP(k)
else if(A.eW(k))j=A.aB(k)
else{if(typeof k=="string"){j=A.p("^(Date|Decimal)",!0,!1,!1)
a=A.a(b2.ch.$1(i))
j=j.b.test(a)}else j=!1
j=j?A.hS(k,b2.ch.$1(i)):A.a(k)}a1=j}j=b2.CW
if(j!=null&&o===s.p1.a[2]&&j.T(q))return new A.bb(A.aB(j.h(0,q)),typeof j.h(0,q)=="number",B.az,b3,"Vorschau: Das erg\xe4be die Formel, die gerade getippt wird",new A.qn(b2.w,e,g),b3,b3,b3)
j=A.Dr(k,i.h(0,"format"))
if(j==null)j=A.hS(k,b2.ch.$1(i))
a2=n||r?b3:A.hP(b2.ch.$1(i))
A:{a={}
a.a=null
a0=b3
if(a2!=null){a.a=a2
a=new A.qo(a,s)
break A}a=a0
break A}a0=g==null
a3=!a0
if(a3)a4=B.ac
else if(!h)a4=B.A
else if(!J.j(i.h(0,"state"),"kept"))a4=B.aa
else a4=s.gcU()?B.ay:B.ab
a5=d==null
if(a5&&i.h(0,"align")==null&&c==null&&!b)a6=b3
else{a6=A.a8(i.h(0,"align"))
a7=c==null
a8=A.a8(a7?b3:c.h(0,"fill"))
if(a8==null)a8=b?"#eef3f9":b3
a9=A.a8(a7?b3:c.h(0,"color"))
b0=J.j(a7?b3:c.h(0,"bold"),!0)
b1=A.aw(a7?b3:c.h(0,"bar"))
a7=b1==null?b3:b1
a6=new A.m8(a8,a9,b0,a7,!a5,a6)}if(!a5)a0="Verst\xf6\xdft gegen die Regel der Spalte: "+d
else if(h&&a0&&J.j(i.h(0,"state"),"kept")&&s.gcU()){a0=i.h(0,b5)
a3=A.a(a0)
a5=A.p(b6,!0,!1,!1)
a0="Noch der Wert vor der \xc4nderung: Diese Formel rechnet die Mappe (Formeln \u203a Neu berechnen). = "+(a5.b.test(a3)||B.a.p(a3,b7)?A.a(a0):A.aV(A.a(a0),s.ga1(),b3,!1,!0))}else if(a3)if(g.h(0,b5)!=null){a0=g.h(0,b5)
a3=A.a(a0)
a5=A.p(b6,!0,!1,!1)
a0="Eigene Formel dieser Zeile: = "+(a5.b.test(a3)||B.a.p(a3,b7)?A.a(a0):A.aV(A.a(a0),s.ga1(),b3,!1,!0))}else a0="Fester Wert in einer berechneten Spalte"
else if(h){a0=i.h(0,b5)
a3=A.a(a0)
a5=A.p(b6,!0,!1,!1)
a0="= "+(a5.b.test(a3)||B.a.p(a3,b7)?A.a(a0):A.aV(A.a(a0),s.ga1(),b3,!1,!0))}else if(J.j(i.h(0,"derived"),!0)){a0=b2.cx
a0="Ergibt sich aus "+A.a(a0==null?b3:a0.h(0,"source"))+": dort \xe4ndern"}else a0=b3
r=n&&!f?b3:new A.qp(b8,a1,s,e,f,i,b2.c,b2.y,b2.z,r,o)
return new A.bb(j,typeof k=="number",a4,a6,a0,new A.qq(s,b9,o,b2.w,e,g),r,a1,a)},
$S:28}
A.qk.prototype={
$1(a){var s
if(B.a.v(a).length===0)return
s=this.a
s.aF(this.b,new A.qj(a,s,A.Gb(s),this.c))},
$S:4}
A.qj.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:m=q.a
s=B.a.E(B.a.bq(m),"=")||B.a.E(B.a.bq(m),"pl.")?2:4
break
case 2:s=5
return A.h(A.b1(q.b,q.c+" = "+B.a.X(B.a.v(m),A.p("^=",!0,!1,!1),""),null),$async$$0)
case 5:s=3
break
case 4:p=q.b
o=q.c
s=8
return A.h(A.b1(p,o,null),$async$$0)
case 8:s=b?6:7
break
case 6:n=t.N
s=9
return A.h(A.bi(p,A.e(["set",A.c([A.e(["row",q.d,"column",o,"value",A.E1(m,null)],n,t.X)],t.ke)],n,t.z),null),$async$$0)
case 9:case 7:case 3:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.qm.prototype={
$0(){return this.a.$1(this.b)},
$S:0}
A.ql.prototype={
$1(a){var s,r=this
if(B.a.v(a).length===0)return
s=r.a
s.k(new A.qi(s,r.b,r.c,r.d,r.e,r.f,r.r,a,r.w,r.x,r.y))},
$S:4}
A.qi.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:i=p.a
h=i.fx
g=null
f=!1
if(t.aN.b(h)){o=h.a
n=h.b
g=h.c
f=J.j(o,p.b)&&n===p.c&&!p.d}s=f?3:4
break
case 3:f=p.f
s=5
return A.h(A.bi(i,A.e(["set",A.c([p.e.$3(f,g,p.r.$2(f,p.w))],t.t)],t.N,t.z),null),$async$$0)
case 5:s=1
break
case 4:if(p.x!==i.fr)throw A.l(u.w)
g=i.ch
f=p.f
m=p.r
l=p.w
k=t.N
j=t.z
f=f.h(0,"of")==null?A.e([p.z,m.$2(f,l)],k,j):A.e([A.a(f.h(0,"of")),B.n.aP(A.e([A.a(f.h(0,"field")),m.$2(f,l)],k,t.X),null)],k,j)
s=6
return A.h(A.bi(i,A.e(["insert",A.e(["rows",A.c([p.y.$1(f)],t.t)],k,t.p)],k,j),null),$async$$0)
case 6:if(b!=null)i.fx=new A.as(p.b,p.c,g)
case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.qn.prototype={
$0(){return this.a.$2(this.b,this.c)},
$S:0}
A.qo.prototype={
$2(a,b){return A.N7(a,b,this.a.a,new A.qh(this.b))},
$S:15}
A.qh.prototype={
$2(a,b){return A.DM(a,b,this.a.gdA())},
$S:15}
A.qq.prototype={
$0(){var s=this
s.a.id=new A.C(s.b,s.c)
s.d.$2(s.e,s.f)},
$S:0}
A.qp.prototype={
$1(a){var s,r,q,p=this
if(a===p.b)return
if(B.a.E(B.a.bq(a),"=")||B.a.E(B.a.bq(a),"pl.")){s=p.c
r=p.d
s.go=r
s.k(new A.qe(s,r,a))
return}if(p.e){p.c.a7(p.d+" ist berechnet: Was hier steht, ist eine Formel und beginnt mit =. F\xfcr Werte im Men\xfc der Spalte \xbbIn Daten umwandeln\xab w\xe4hlen.",!0)
return}s=p.f
q=A.a8(s.h(0,"dtype"))
if(s.h(0,"of")!=null){r=p.c
r.aF(p.r,new A.qf(p.a,r,p.w,s,p.x,a))
return}r=p.c
r.aF(p.r,new A.qg(p.a,r,p.y,a,q,p.z,p.x,s))},
$S:4}
A.qe.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.c2(s,r,this.b,this.c)},
$S:1}
A.qf.prototype={
$0(){var s=this,r=s.d
return A.bi(s.b,A.e(["set",A.c([s.c.$3(r,s.a.a,s.e.$2(r,s.f))],t.t)],t.N,t.z),null)},
$S:6}
A.qg.prototype={
$0(){var s=this,r=s.a,q=s.d
if(s.c){r=r.b.h(0,"name")
r=A.e(["name",r,"value",A.E1(q,s.e==="String"?"String":"")],t.N,t.z)}else r=A.e(["row",r.a,"column",s.f,"value",s.r.$2(s.w,q)],t.N,t.X)
return A.bi(s.b,A.e(["set",A.c([r],t.ke)],t.N,t.z),null)},
$S:6}
A.u2.prototype={
$3$add(a,b,c){var s=this.a
return A.b4(s,new A.u6(s,c,a,b))},
$2(a,b){return this.$3$add(a,b,!1)},
$S:105}
A.u6.prototype={
$0(){var s,r,q=this,p=q.a.Q
if(q.b){s=p.b
r=A.D(s)
r=new A.y(s,r.i("A(1)").a(new A.u5(q.c)),r.i("y<1>"))
s=r}else s=B.K
s=A.R(s,t.P)
r=q.d
if(r!=null)s.push(A.e(["column",q.c,"desc",r],t.N,t.z))
p.sfa(0,s)},
$S:0}
A.u5.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"column"),this.a)},
$S:2}
A.ua.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i=null
t.P.a(a)
s=A.n(a.h(0,"name"))
r=a.h(0,"polars")
q=A.a(r==null?a.h(0,"dtype"):r)
if(!this.a||a.h(0,"expr")!=null||J.j(a.h(0,"derived"),!0))return B.d
r=this.b
p=new A.ui(q,r,s)
o=A.c([],t.h)
for(n=this.c,m=0;m<10;++m){l={}
k=B.bF[m]
l.a=null
j=l.a=k.a
if(!n.$1(a)||B.b.p(B.bl,j))o.push(new A.f("type."+j,i,i,B.d,i,k.b,new A.uf(l,r,p),"In Polars: "+j,j===q,!1,i,i,B.c))}if(!n.$1(a))o.push(new A.f("enum.of",i,i,B.d,i,"Auswahl aus den Werten, die jetzt darin stehen (Enum)",new A.ug(r,s,p),"Die Spalte nimmt danach nur noch diese Werte an; beim Tippen gen\xfcgt der Anfang",A.hP(q)!=null,!1,i,i,B.c))
if(!n.$1(a))o.push(new A.f("other.type",i,i,B.d,i,"anderer Typ \u2026",new A.uh(r,s,q,p),i,!1,!1,i,i,B.c))
return o},
$S:106}
A.ui.prototype={
$1(a){var s=0,r=A.v(t.H),q,p=this,o
var $async$$1=A.w(function(b,c){if(b===1)return A.r(c,r)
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
return A.h(A.ch(p.b),$async$$1)
case 7:c=!c
case 6:case 4:if(c){s=1
break}s=8
return A.h(A.eG(p.b,p.c,a),$async$$1)
case 8:case 1:return A.t(q,r)}})
return A.u($async$$1,r)},
$S:44}
A.uf.prototype={
$0(){return this.b.k(new A.ue(this.a,this.c))},
$S:0}
A.ue.prototype={
$0(){return this.b.$1(this.a.a)},
$S:1}
A.ug.prototype={
$0(){var s=this.a
return s.k(new A.ud(s,this.b,this.c))},
$S:0}
A.ud.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h,g
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:k=p.a
j=k.c
i=p.b
h=t.N
s=3
return A.h(k.R("profile",A.e(["store",j.a,"region",j.c,"column",i,"most",51],h,t.z)),$async$$0)
case 3:g=b
j=A.c([],t.s)
for(o=A.G(g.h(0,"top")),n=o.length,m=0;m<o.length;o.length===n||(0,A.o)(o),++m)j.push(A.a(o[m].h(0,"value")))
B.b.i8(j)
l=A.T(new A.y(j,t.gS.a(new A.ub()),t.k),h)
h=j.length
if(h===0){q=k.a7("Die Spalte "+i+" ist leer: Eine Auswahl braucht Werte. Unter \xbbanderer Typ \u2026\xab l\xe4sst sie sich als Enum(a, b, c) schreiben.",!0)
s=1
break}if(h>50){q=k.a7("Die Spalte "+i+" hat mehr als 50 verschiedene Werte: Das ist keine Auswahl. F\xfcr viele Werte passt \xbbKategorie\xab.",!0)
s=1
break}if(l!=null){q=k.a7("\xbb"+l+"\xab enth\xe4lt ein Komma oder eine Klammer und kann kein Wert einer Auswahl sein.",!0)
s=1
break}s=4
return A.h(p.c.$1("Enum("+B.b.B(j,", ")+")"),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.ub.prototype={
$1(a){return B.a.p(A.n(a),A.p("[,()]",!0,!1,!1))},
$S:8}
A.uh.prototype={
$0(){var s=this,r=s.a
return r.k(new A.uc(r,s.b,s.c,s.d))},
$S:0}
A.uc.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.b.a_("Typ der Spalte "+q.b+" (jeder Polars-Typ, z. B. Int32, Decimal(10, 2), Datetime(us, Europe/Berlin), Enum(klein, mittel, gro\xdf), List(String), Struct(a: Int64, b: String)); ihre Werte werden umgewandelt:",q.c),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.h(q.d.$1(B.a.v(p)),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.r0.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this,i=null,h=j.a&&!j.b&&!j.c,g=new A.rh(h),f=A.a(j.d.h(0,"name")),e=A.c([],t.G)
for(s=j.e,r=A.aR(s,0,t.P),q=J.X(r.a),p=r.b,r=new A.a6(q,p,A.z(r).i("a6<1>")),o=j.f,n=j.r,m=j.w;r.l();){l={}
k=r.c
k=k>=0?new A.C(p+k,q.gq()):A.Z(A.ag())
l.a=l.b=null
l.b=k.a
l.a=k.b
e.push(new A.rf(l,o,h,n,m,g,s).$0())}f=A.c([new A.k("Entwurf von "+f+": je Spalte eine Zeile. Die Daten bleiben, wie sie sind.",B.k,i,i),new A.bg(B.bs,e,!0)],t.T)
if(h)f.push(new A.f("design.add",i,i,B.d,i,"+ Spalte \u2026",new A.rg(n),"Eine neue Spalte am Ende",!1,!1,i,i,B.c))
return f},
$S:108}
A.rh.prototype={
$4$tip(a,b,c,d){var s=null
t.eF.a(c)
return this.a?new A.au(s,s,s,!1,s,s,a,new A.ri(a,c),b,d,!1,!1,!1):new A.k(a,B.c,s,s)},
$3(a,b,c){return this.$4$tip(a,b,c,null)},
$S:109}
A.ri.prototype={
$1(a){return a===this.a?null:this.b.$1(a)},
$S:4}
A.rf.prototype={
$0(){var s,r,q,p,o=this,n=null,m=o.a,l=A.n(m.a.h(0,"name")),k=o.b.$1(m.a),j=A.a8(m.a.h(0,"logic")),i=t.T,h=A.c([],i),g=o.c
if(g&&!J.j(m.a.h(0,"derived"),!0))h.push(new A.au(n,n,n,!1,n,n,l,new A.r9(l,o.d),"Name",n,!1,!1,!1))
else h.push(new A.k(l,B.o,n,n))
s=J.at(k)
r=o.e
q=m.a
if(s!==0)h.push(new A.f("design.type",n,n,k,n,A.bP(r.$1(q)),n,"In Polars: "+A.a(r.$1(m.a)),!1,!1,n,n,B.c))
else h.push(new A.k(A.bP(r.$1(q)),B.c,n,n))
s=o.f
r=j==null
if(r){q=A.a8(m.a.h(0,"expr"))
if(q==null)q=""}else{q=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
p="="+(q.b.test(j)||B.a.p(j,"pl.col(")?j:A.aV(j,o.d.ga1(),n,!1,!0))
q=p}p=o.d
h.push(s.$4$tip(q,"Formel",new A.ra(p,l),"Mit = eine Formel wie in Excel, mit pl. ein Ausdruck von Polars; leer: Werte"))
q=m.a.h(0,"format")
h.push(s.$4$tip(A.a(q==null?"":q),"Standard",new A.rb(p,l),'Ein Zahlenformat, wie Excel es schreibt: #,##0.00 "\u20ac", 0.0%, dd.mm.yyyy'))
if(g&&r&&m.a.h(0,"expr")==null){r=m.a.h(0,"check")==null?"keine":A.Ha(t.f.a(m.a.h(0,"check")).J(0,t.N,t.z))
h.push(new A.f("design.check",n,n,A.Ga(p,m.a),n,r,n,"Daten\xfcberpr\xfcfung: was in die Spalte darf",!1,!1,n,n,B.c))}else h.push(B.I)
r=m.a.h(0,"about")
h.push(s.$3(A.a(r==null?"":r),"Was die Spalte enth\xe4lt",new A.rc(p,l)))
i=A.c([],i)
if(g&&m.b>0)i.push(new A.f("design.up",n,n,B.d,n,"\u2191",new A.rd(m,p,l),"Eine Stelle nach vorn",!1,!1,n,n,B.c))
if(g&&m.b<o.r.length-1)i.push(new A.f("design.down",n,n,B.d,n,"\u2193",new A.re(m,p,l),"Eine Stelle nach hinten",!1,!1,n,n,B.c))
h.push(new A.M(B.j,i,n))
return new A.aZ(h,!1)},
$S:33}
A.r9.prototype={
$1(a){var s=B.a.v(a),r=this.a
if(s===r||s.length===0)s=null
else{s=this.b
r=s.k(new A.r8(s,r,a))
s=r}return s},
$S:4}
A.r8.prototype={
$0(){return A.eF(this.a,this.b,B.a.v(this.c))},
$S:1}
A.ra.prototype={
$1(a){var s=this.a
return s.k(new A.r7(s,this.b,a))},
$S:4}
A.r7.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.c2(s,r,this.b,this.c)},
$S:1}
A.rb.prototype={
$1(a){var s=this.a
return s.k(new A.r6(s,this.b,a))},
$S:4}
A.r6.prototype={
$0(){var s=this.a,r=s.c,q=this.b,p=this.c,o=B.a.v(p)
if(o.length===0)o=null
return s.I("set_format",A.e(["region",r.c,"name",q,"format",o],t.N,t.z),new A.r2(q,p))},
$S:6}
A.r2.prototype={
$1(a){var s
t.P.a(a)
s=B.a.v(this.b)
if(s.length===0)s="Standard"
return"Spalte "+this.a+": "+s+"."},
$S:3}
A.rc.prototype={
$1(a){var s=this.a
return s.k(new A.r5(s,this.b,a))},
$S:4}
A.r5.prototype={
$0(){var s,r=this.a,q=r.c,p=this.b,o=B.a.v(this.c)
if(o.length===0)o=null
s=t.N
return r.I("set_column",A.e(["region",q.c,"name",p,"set",A.e(["about",o],s,t.u)],s,t.z),new A.r1(p))},
$S:6}
A.r1.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" beschrieben."},
$S:3}
A.rd.prototype={
$0(){var s=this.b
return s.k(new A.r4(this.a,s,this.c))},
$S:0}
A.r4.prototype={
$0(){return A.dV(this.b,this.c,this.a.b-1)},
$S:1}
A.re.prototype={
$0(){var s=this.b
return s.k(new A.r3(this.a,s,this.c))},
$S:0}
A.r3.prototype={
$0(){return A.dV(this.b,this.c,this.a.b+1)},
$S:1}
A.rg.prototype={
$0(){var s=this.a
return s.k(A.Gd(s))},
$S:0}
A.tK.prototype={
$2(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f=this,e=null
t.P.a(a)
s=A.n(a.h(0,"name"))
r=f.a
q=A.c7(r.$1(a)).a
p=f.b
o=p.ax
n=o==null?e:o.gbW()
A:{m=e
o=!1
if(t.kp.b(n)){l=n.a
k=l[2]
m=l[3]
o=k<=b&&b<=m&&m>k}else k=e
if(o){o=A.c([],t.s)
l=f.d
if(typeof m!=="number")return A.hR(m)
j=f.c
i=k
for(;;){if(!(i<=m&&i<j))break
if(!(i>=0&&i<l.length))return A.i(l,i)
o.push(A.n(l[i].h(0,"name")));++i}break A}o=A.c([s],t.s)
break A}h=o.length>1?B.b.B(o,", "):s
l=t.h
j=A.c([],l)
if(q==="Struct")j.push(new A.f("reshape.unnest",e,e,B.d,e,"Struktur in Spalten aufl\xf6sen",new A.tU(p,s),e,!1,!1,e,e,B.c))
g=q!=="List"
if(!g||q==="Array")j.push(new A.f("reshape.explode",e,e,B.d,e,"Liste in Zeilen aufl\xf6sen",new A.tV(p,s),e,!1,!1,e,e,B.c))
if((!g||q==="Array")&&A.e7(A.T(A.c7(r.$1(a)).b,t.N))!=null)j.push(new A.f("reshape.explode.fields",e,e,B.d,e,"Liste in Zeilen und Spalten aufl\xf6sen",new A.tW(p,s),"Je Element eine Zeile und je Feld eine Spalte, in einem Schritt",!1,!1,e,e,B.c))
if(J.j(a.h(0,"dtype"),"String"))B.b.u(j,A.c([new A.f("reshape.split.columns",e,e,B.d,e,"Spalte teilen \u2026",new A.tX(p,s),e,!1,!1,e,e,B.c),new A.f("reshape.split.list",e,e,B.d,e,"Text in Liste teilen \u2026",new A.tY(p,s),e,!1,!1,e,e,B.c)],l))
j.push(new A.f("reshape.implode",e,e,B.d,e,"Zeilen zu Listen zusammenfassen",new A.tZ(p,o,h),"Je Wert von "+h+" eine Zeile, die \xfcbrigen Spalten als Listen ihrer Werte",!1,!1,e,e,B.c))
j.push(new A.f("reshape.unpivot",e,e,B.d,e,"Spalten entpivotieren",new A.u_(p,o,h),"Die Spalten "+h+" als Zeilen: ihr Name in \xbbAttribut\xab, ihr Wert in \xbbWert\xab",!1,!1,e,e,B.c))
j.push(new A.f("reshape.pivot",e,e,B.d,e,"Spalte pivotieren \u2026",new A.u0(p,s,f.e),e,!1,!1,e,e,B.c))
if(o.length>1)j.push(new A.f("reshape.nest",e,e,B.d,e,"Spalten zu Struktur zusammenfassen \u2026",new A.u1(p,h,o),e,!1,!1,e,e,B.c))
return j},
$S:111}
A.tU.prototype={
$0(){var s=this.a
return s.k(new A.tT(s,this.b))},
$S:0}
A.tT.prototype={
$0(){var s=this.b
return A.bq(this.a,A.e(["op","unnest","column",s],t.N,t.z),"Die Felder von "+s+" sind jetzt Spalten")},
$S:1}
A.tV.prototype={
$0(){var s=this.a
return s.k(new A.tS(s,this.b))},
$S:0}
A.tS.prototype={
$0(){var s=this.b
return A.bq(this.a,A.e(["op","explode","column",s],t.N,t.z),"Je Element von "+s+" eine Zeile")},
$S:1}
A.tW.prototype={
$0(){var s=this.a
return s.k(new A.tR(s,this.b))},
$S:0}
A.tR.prototype={
$0(){var s=this.b
return A.bq(this.a,A.e(["op","explode","column",s,"unnest",!0],t.N,t.z),"Je Element von "+s+" eine Zeile, seine Felder als Spalten")},
$S:1}
A.tX.prototype={
$0(){var s=this.a
return s.k(new A.tQ(s,this.b))},
$S:0}
A.tQ.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.h(o.b.a_("Spalte "+n+" teilen an:",","),$async$$0)
case 3:m=b
if(m==null||m.length===0){s=1
break}s=4
return A.h(A.bq(o,A.e(["op","split","column",n,"sep",m,"into","columns"],t.N,t.z),n+" ist in Spalten geteilt"),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.tY.prototype={
$0(){var s=this.a
return s.k(new A.tP(s,this.b))},
$S:0}
A.tP.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.h(o.b.a_("Text von "+n+" teilen an:",","),$async$$0)
case 3:m=b
if(m==null||m.length===0){s=1
break}s=4
return A.h(A.bq(o,A.e(["op","split","column",n,"sep",m,"into","list"],t.N,t.z),n+" ist jetzt eine Liste"),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.tZ.prototype={
$0(){var s=this.a
return s.k(new A.tO(s,this.b,this.c))},
$S:0}
A.tO.prototype={
$0(){return A.bq(this.a,A.e(["op","implode","by",this.b],t.N,t.z),"Je Wert von "+this.c+" eine Zeile; die anderen Spalten sind Listen")},
$S:1}
A.u_.prototype={
$0(){var s=this.a
return s.k(new A.tN(s,this.b,this.c))},
$S:0}
A.tN.prototype={
$0(){var s=0,r=A.v(t.H),q=this
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.h(A.bq(q.a,A.e(["op","unpivot","on",q.b,"variable","Attribut","value","Wert"],t.N,t.z),q.c+" sind jetzt Zeilen (Attribut, Wert)"),$async$$0)
case 2:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.u0.prototype={
$0(){var s=this.a
return s.k(new A.tM(s,this.b,this.c))},
$S:0}
A.tM.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:j=p.a
i=p.b
h=[]
for(o=p.c,n=o.length,m=0;m<o.length;o.length===n||(0,A.o)(o),++m){l=o[m]
if(!J.j(l.h(0,"name"),i))h.push(l.h(0,"name"))}o=t.z
h=A.Eh(h,o)
h=h==null?null:J.br(h)
if(h==null)h=""
s=3
return A.h(j.b.a_("Spalte "+i+" pivotieren: Welche Spalte liefert die Werte?",h),$async$$0)
case 3:k=b
if(k==null||B.a.v(k).length===0){s=1
break}s=4
return A.h(A.bq(j,A.e(["op","pivot","on",i,"values",B.a.v(k)],t.N,o),"Je Wert von "+i+" eine Spalte"),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.u1.prototype={
$0(){var s=this.a
return s.k(new A.tL(s,this.b,this.c))},
$S:0}
A.tL.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:n=p.a
m=p.b
l=p.c
s=3
return A.h(n.b.a_("Name der Struktur aus "+m+":",B.b.gC(l)),$async$$0)
case 3:k=b
if(k==null||B.a.v(k).length===0){s=1
break}o=B.a.v(k)
s=4
return A.h(A.bq(n,A.e(["op","nest","columns",l,"into",o],t.N,t.z),m+" sind jetzt die Struktur "+o),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.rm.prototype={
$2(b6,b7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=this,b0="name",b1=null,b2="Felder zuklappen",b3="column.close",b4="dtype",b5="Umbenennen \u2026"
A.I(b6)
A.I(b7)
if(b6<0){if(b7<0||b7>=a9.a)return B.d
s=a9.b
if(!(b7>=0&&b7<s.length))return A.i(s,b7)
r=s[b7]
q=A.n(r.h(0,b0))
p=a9.c.$1(q)
o=r.h(0,"of")==null
n=B.b.p(a9.d,q)
m=a9.e&&!a9.f&&o
l=J.j(r.h(0,"derived"),!0)
k=!l
j=a9.r
i=A.D(j)
h=A.T(new A.y(j,i.i("A(1)").a(new A.t0(q)),i.i("y<1>")),t.P)
g=new A.tF(a9.w)
i=a9.x
f=p==null
e=!f
d=e&&!J.j(p.h(0,"desc"),!0)
c=t.h
d=A.c([new A.f("sort.up",b1,b1,B.d,b1,"Von A bis Z sortieren",new A.t1(i,q),b1,d,!1,b1,b1,B.c),new A.f("sort.down",b1,b1,B.d,b1,"Von Z bis A sortieren",new A.t2(i,q),b1,J.j(f?b1:p.h(0,"desc"),!0),!1,b1,b1,B.c)],c)
if(e)d.push(new A.f("unsort",b1,b1,B.d,b1,"Sortierung aufheben",new A.td(i,q),b1,!1,!1,b1,b1,B.c))
if(!o)B.b.u(d,A.c([B.z,new A.f(b3,b1,b1,B.d,b1,b2,new A.to(a9.y,r),"Die Felder von "+A.a(r.h(0,"of"))+" wieder in einer Spalte",!1,!1,b1,b1,B.c)],c))
i=r.h(0,"polars")
if(A.e7(i==null?r.h(0,b4):i)!=null&&o&&!a9.f){i=n?b2:"Felder aufklappen"
f=n?b3:"column.open"
e=n?"Die Felder wieder in einer Spalte":"Jedes Feld als eigene Spalte daneben: zu lesen, zu \xe4ndern, zu filtern und zu sortieren; die Daten bleiben, wie sie sind"
B.b.u(d,A.c([B.z,new A.f(f,b1,b1,B.d,b1,i,new A.tz(a9.y,q,n),e,!1,!1,b1,b1,B.c)],c))}if(!a9.f&&o){o=a9.y
i=A.c([B.z,new A.f("filter.values",b1,b1,B.d,b1,"Nach Werten filtern \u2026",new A.tA(o,a9.z,q),"Neben den Daten die Werte der Spalte mit ihrer Anzahl: ankreuzen, was gezeigt wird",!1,!1,b1,b1,B.c)],c)
if(B.b.p(B.J,r.h(0,b4)))B.b.u(i,A.c([new A.f("greater.than",b1,b1,B.d,b1,"Gr\xf6\xdfer als \u2026",new A.tB(o,q),b1,!1,!1,b1,b1,B.c),new A.f("less.than",b1,b1,B.d,b1,"Kleiner als \u2026",new A.tC(o,q),b1,!1,!1,b1,b1,B.c),new A.f("between",b1,b1,B.d,b1,"Zwischen \u2026",new A.tD(o,q),b1,!1,!1,b1,b1,B.c)],c))
if(B.b.p(B.aC,r.h(0,b4)))for(b=0;b<3;++b){f={}
e=B.bz[b]
f.a=null
f.a=e.b
i.push(new A.f(b1,b1,b1,B.d,b1,e.a,new A.tE(f,o,q),b1,o.Q.a.h(0,q)===f.a,!1,b1,b1,B.c))}if(o.Q.a.T(q))i.push(new A.f("unfilter",b1,b1,B.d,b1,"Filter l\xf6schen",new A.t3(o,q),b1,!1,!1,b1,b1,B.c))
B.b.u(d,i)}o=a9.Q
i=o===b7+1?"Fixierung l\xf6sen":"Bis hier fixieren"
f=a9.y
d.push(new A.f(b1,b1,b1,B.d,b1,i,new A.t4(f,a9.as,o,b7),"Die Spalten bis zu dieser bleiben beim seitlichen Rollen stehen",!1,!1,b1,b1,B.c))
if(m){if(a9.at){o=a9.ax
o=!o.gL(o)}else o=!1
o=!o}else o=!1
if(o)d.push(new A.f("group.by",b1,b1,B.d,b1,"Gruppieren nach "+q+" \u2026",new A.t5(f,a9.ay,q,s),"Eine neue Tabelle: je Wert von "+q+" eine Zeile mit den Summen der Zahlenspalten. Sie folgt dieser Tabelle.",!1,!1,b1,b1,B.c))
s=a9.at
if(s&&l){o=A.c([B.z],c)
l=a9.ax
if(l.p(l,q))o.push(new A.f("ungroup",b1,b1,B.d,b1,"Gruppierung aufheben",new A.t6(f,g,l,q),b1,!1,!1,b1,b1,B.c))
else if(h!=null){l=A.c([],c)
if(h.h(0,"expr")==null){i=A.c([],c)
for(b=0;b<8;++b){e={}
a=B.a0[b]
e.a=null
e.a=a.a
i.push(new A.f(b1,b1,b1,B.d,b1,a.b,new A.t7(e,f,g,j,h,q),b1,J.j(h.h(0,"how"),e.a),!1,b1,b1,B.c))}l.push(new A.f("sum.as",b1,b1,i,b1,"Werte zusammenfassen nach",b1,b1,!1,!1,b1,b1,B.c))}l.push(new A.f("rename",b1,b1,B.d,b1,b5,new A.t8(f,q,g,j,h),b1,!1,!1,b1,b1,B.c))
l.push(new A.f("out.of.derive",b1,b1,B.d,b1,"Feld entfernen",new A.t9(f,g,j,h),b1,!1,!1,b1,b1,B.c))
B.b.u(o,l)}B.b.u(d,o)}if(m&&k){o=A.c([B.z],c)
s=!s
if(s)o.push(new A.f("insert.left",b1,b1,B.d,b1,"Spalte links einf\xfcgen \u2026",new A.ta(f,b7),b1,!1,!1,b1,b1,B.c))
if(s)o.push(new A.f("insert.right",b1,b1,B.d,b1,"Spalte rechts einf\xfcgen \u2026",new A.tb(f,b7),b1,!1,!1,b1,b1,B.c))
o.push(new A.f("rename",b1,b1,B.d,b1,b5,new A.tc(f,q),b1,!1,!1,b1,b1,B.c))
a0=a9.ch.$1(r)
l=J.at(a0)
if(l!==0)o.push(new A.f("type",b1,b1,a0,b1,"Datentyp",b1,b1,!1,!1,b1,b1,B.c))
o.push(new A.f("align",b1,b1,A.Ju(f,r),b1,"Ausrichtung",b1,b1,!1,!1,b1,b1,B.c))
o.push(new A.f("cond.format",b1,b1,A.JK(f,r),b1,"Bedingte Formatierung",b1,"Zellen nach ihrem Wert hervorheben, wie in Excel: Datenbalken, Farbskalen, Regeln",!1,!1,b1,b1,B.c))
l=a9.CW
if(!l.$1(r))o.push(new A.f("data.check",b1,b1,A.Ga(f,r),b1,"Daten\xfcberpr\xfcfung",b1,"Was in die Spalte darf, wie in Excels Daten\xfcberpr\xfcfung: Pflichtfeld, eindeutig, Bereich, Liste, Formel",!1,!1,b1,b1,B.c))
if(s&&!l.$1(r))o.push(new A.f("reshape",b1,b1,a9.cx.$2(r,b7),b1,"Umformen",b1,"Die Tabelle aus sich selbst neu bauen, wie in Power Query: Strukturen, Listen, Texte, Spalten und Zeilen",!1,!1,b1,b1,B.c))
if((!f.gS()||A.c0(f,f.c.c))&&B.b.p(B.J,r.h(0,b4))){j=A.c([],c)
for(b=0;b<7;++b){i={}
e=B.bN[b]
i.a=i.b=null
a1=e.a
i.b=a1
i.a=e.b
j.push(new A.f(b1,b1,b1,B.d,b1,a1,new A.te(i,f,q),b1,J.j(r.h(0,"format"),i.a),!1,b1,b1,B.c))}j.push(new A.f("other.format",b1,b1,B.d,b1,"Weitere Zahlenformate \u2026",new A.tf(f,q,r),b1,!1,!1,b1,b1,B.c))
o.push(new A.f("format",b1,b1,j,b1,"Zahlenformat",b1,b1,!1,!1,b1,b1,B.c))}if(s){j=a9.cy
a2=A.e7(j.$1(r))
a3={}
a3.a=null
if(a2!=null){a3.a=a2
j=A.c([],t.s)
for(i=a3.a,e=i.length,a=q+"_",b=0;b<i.length;i.length===e||(0,A.o)(i),++b)j.push(a+i[b].a)
o.push(new A.f("fields.as.columns",b1,b1,B.d,b1,"Felder als Spalten",new A.tg(a3,f,q),"Je Feld eine berechnete Spalte ("+B.b.B(j,", ")+"): Sie lassen sich filtern, sortieren und in Formeln nennen",!1,!1,b1,b1,B.c))}else if(B.b.p(B.bt,A.c7(j.$1(r)).a)){j="Eine berechnete Spalte "+q
B.b.u(o,A.c([new A.f("count.as.column",b1,b1,B.d,b1,"Anzahl der Elemente als Spalte",new A.th(f,q),j+"_anzahl: wie viele Elemente die Liste jeder Zeile hat",!1,!1,b1,b1,B.c),new A.f("list.sum",b1,b1,B.d,b1,"Summe der Elemente",new A.ti(f,q),j+"_summe: die Summe der Elemente jeder Zeile",!1,!1,b1,b1,B.c),new A.f("list.first",b1,b1,B.d,b1,"Erstes Element",new A.tj(f,q),j+"_erstes: das erste Element jeder Zeile",!1,!1,b1,b1,B.c)],c))}}if(s&&A.G(a9.ay.h(0,"relations")).length!==0)o.push(new A.f("lookup",b1,b1,A.KG(f),b1,"Spalte aus verbundener Tabelle",b1,"Eine Spalte der verbundenen Tabelle neben diese Zeilen holen (\xfcber die Beziehung)",!1,!1,b1,b1,B.c))
if(s&&B.b.p(B.J,r.h(0,b4)))o.push(new A.f("per.group",b1,b1,A.c([new A.f("group.sum",b1,b1,B.d,b1,"Summe je Gruppe \u2026",new A.tk(f,q),b1,!1,!1,b1,b1,B.c),new A.f("group.share",b1,b1,B.d,b1,"Anteil an der Gruppe \u2026",new A.tl(f,q),b1,!1,!1,b1,b1,B.c),new A.f("group.rank",b1,b1,B.d,b1,"Rang",new A.tm(f,q),b1,!1,!1,b1,b1,B.c),new A.f("group.cumsum",b1,b1,B.d,b1,"Laufende Summe",new A.tn(f,q),b1,!1,!1,b1,b1,B.c),new A.f("group.diff",b1,b1,B.d,b1,"Differenz zur Zeile davor",new A.tp(f,q),b1,!1,!1,b1,b1,B.c)],c),b1,"Berechnung je Gruppe",b1,b1,!1,!1,b1,b1,B.c))
if(l.$1(r)&&s)o.push(new A.f("to.data",b1,b1,B.d,b1,"In Daten umwandeln",new A.tq(f,q),"Die Spalte beh\xe4lt ihre Werte und wird nicht mehr berechnet",!1,!1,b1,b1,B.c))
o.push(new A.f("left",b1,b1,B.d,b1,"Nach links",b7===0?b1:new A.tr(f,q,b7),b1,!1,!1,b1,b1,B.c))
o.push(new A.f("right",b1,b1,B.d,b1,"Nach rechts",b7===a9.a-1?b1:new A.ts(f,q,b7),b1,!1,!1,b1,b1,B.c))
o.push(B.z)
o.push(new A.f("drop.column",b1,b1,B.d,b1,"Spalte l\xf6schen",new A.tt(f,q),b1,!1,!1,b1,b1,B.c))
B.b.u(d,o)}return d}s=a9.y
if(b6<s.ay){o=A.bL(s,b6)
a4=o==null?b1:o.b}else a4=b1
if(a4==null||!a9.db)return B.d
o=s.dy
a5=o.p(0,a4)&&o.a>1
if(b7>=0&&b7<a9.a){l=a9.b
if(!(b7>=0&&b7<l.length))return A.i(l,b7)
a6=l[b7]}else a6=b1
l=t.h
j=A.c([],l)
if(a6!=null&&!a9.CW.$1(a6)&&!J.j(a6.h(0,"derived"),!0)){a7=A.hP(a9.cy.$1(a6))
if(a7!=null){i=A.a(a6.h(0,b0))
f=A.c([],l)
for(e=a7.length,d=a9.dx,c=a9.dy,b=0;b<a7.length;a7.length===e||(0,A.o)(a7),++b){a8=a7[b]
a=A.bL(s,b6)
f.push(new A.f(b1,b1,b1,B.d,b1,a8,new A.tu(s,d,c,a6,a4,a8),b1,J.j(a==null?b1:a.a.h(0,a6.h(0,b0)),a8),!1,b1,b1,B.c))}B.b.u(j,A.c([new A.f(b1,b1,b1,f,b1,i+" setzen",b1,b1,!1,!1,b1,b1,B.c),B.z],l))}}if(!a9.fr){i=a9.dx
f=a9.fx
B.b.u(j,A.c([new A.f("row.above",b1,b1,B.d,b1,"Zeile dar\xfcber einf\xfcgen",new A.tv(s,i,a4,f),b1,!1,!1,b1,b1,B.c),new A.f("row.below",b1,b1,B.d,b1,"Zeile darunter einf\xfcgen",new A.tw(s,i,a4,f),b1,!1,!1,b1,b1,B.c),new A.f("row.twice",b1,b1,B.d,b1,"Zeile verdoppeln",new A.tx(s,i,a4,a9.b,a9.fy,b6),b1,!1,!1,b1,b1,B.c),B.z],l))}o=a5?""+o.a+" Zeilen l\xf6schen":"Zeile l\xf6schen"
j.push(new A.f("row.drop",b1,b1,B.d,b1,o,new A.ty(s,a9.dx,a5,a4),b1,!1,!1,b1,b1,B.c))
return j},
$S:46}
A.t0.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.tF.prototype={
$1(a){var s
t.P.a(a)
s=this.a
s.toString
s=A.b3(s,t.N,t.z)
s.u(0,a)
return s},
$S:113}
A.t1.prototype={
$0(){return this.a.$2(this.b,!1)},
$S:0}
A.t2.prototype={
$0(){return this.a.$2(this.b,!0)},
$S:0}
A.td.prototype={
$0(){return this.a.$2(this.b,null)},
$S:0}
A.to.prototype={
$0(){var s=this.a
return s.k(new A.rU(s,this.b))},
$S:0}
A.rU.prototype={
$0(){return A.h5(this.a,A.a(this.b.h(0,"of")),!1)},
$S:1}
A.tz.prototype={
$0(){var s=this.a
return s.k(new A.rT(s,this.b,this.c))},
$S:0}
A.rT.prototype={
$0(){return A.h5(this.a,this.b,!this.c)},
$S:1}
A.tA.prototype={
$0(){var s=this.a
return s.k(new A.rS(this.b,this.c,s))},
$S:0}
A.rS.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:q.a.$1(q.b)
p=q.c
p.RG="card"
s=2
return A.h(A.cs(p),$async$$0)
case 2:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.tB.prototype={
$0(){var s=this.a
return s.k(new A.rR(s,this.b))},
$S:0}
A.rR.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.h(p.b.aG("Nur Zeilen, in denen "+o+" gr\xf6\xdfer ist als:"),$async$$0)
case 2:n=b
s=n!=null&&B.a.v(n).length!==0?3:4
break
case 3:s=5
return A.h(A.h4(p,o,"> "+B.a.v(n)),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.tC.prototype={
$0(){var s=this.a
return s.k(new A.rQ(s,this.b))},
$S:0}
A.rQ.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.h(p.b.aG("Nur Zeilen, in denen "+o+" kleiner ist als:"),$async$$0)
case 2:n=b
s=n!=null&&B.a.v(n).length!==0?3:4
break
case 3:s=5
return A.h(A.h4(p,o,"< "+B.a.v(n)),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.tD.prototype={
$0(){var s=this.a
return s.k(new A.rP(s,this.b))},
$S:0}
A.rP.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:l=p.a
k=p.b
s=3
return A.h(l.b.aG("Nur Zeilen, in denen "+k+" zwischen zwei Zahlen liegt (beide eingeschlossen), z. B. 10 und 20:"),$async$$0)
case 3:j=b
i=j==null?null:A.p("^\\s*(\\S+)\\s+(?:und|bis|-)\\s+(\\S+)\\s*$",!0,!1,!1).W(j)
s=i!=null?4:5
break
case 4:o=i.b
n=o.length
if(1>=n){q=A.i(o,1)
s=1
break}m=o[1]
if(2>=n){q=A.i(o,2)
s=1
break}s=6
return A.h(A.h4(l,k,">= "+A.a(m)+" und <= "+A.a(o[2])),$async$$0)
case 6:case 5:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.tE.prototype={
$0(){var s=this.b
return A.b4(s,new A.rN(this.a,s,this.c))},
$S:0}
A.rN.prototype={
$0(){var s=this.a
this.b.Q.a.j(0,this.c,s.a)
return s.a},
$S:0}
A.t3.prototype={
$0(){var s=this.a
return A.b4(s,new A.rM(s,this.b))},
$S:0}
A.rM.prototype={
$0(){return this.a.Q.a.U(0,this.b)},
$S:0}
A.t4.prototype={
$0(){var s=this
return s.a.k(new A.rL(s.b,s.c,s.d))},
$S:0}
A.rL.prototype={
$0(){var s=this.c+1
return this.a.$1(A.e(["frozen",this.b===s?0:s],t.N,t.z))},
$S:1}
A.t5.prototype={
$0(){var s=this,r=s.a
return r.k(new A.rK(r,s.b,s.c,s.d))},
$S:0}
A.rK.prototype={
$0(){var s=this,r=s.a,q=s.b,p=s.c,o=t.s
return A.cg(r,A.a(q.h(0,"name"))+"_nach_"+p,A.e(["source",q.h(0,"name"),"group",A.c([p],o),"values",A.JA(r,s.d,A.c([p],o))],t.N,t.z))},
$S:1}
A.t6.prototype={
$0(){var s=this,r=s.a
return r.k(new A.rJ(r,s.b,s.c,s.d))},
$S:0}
A.rJ.prototype={
$0(){var s,r,q,p,o=this,n=A.c([],t.s)
for(s=o.c,r=s.$ti,s=new A.S(s,s.gm(0),r.i("S<J.E>")),q=o.d,r=r.i("J.E");s.l();){p=s.d
if(p==null)p=r.a(p)
if(p!==q)n.push(p)}return A.bK(o.a,o.b.$1(A.e(["group",n],t.N,t.z)))},
$S:1}
A.t7.prototype={
$0(){var s=this,r=s.b
return r.k(new A.rI(s.a,r,s.c,s.d,s.e,s.f))},
$S:0}
A.rI.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=A.c([],t.t)
for(s=h.d,r=s.length,q=h.e,p=h.a,o=t.N,n=t.z,m=h.f,l=0;l<s.length;s.length===r||(0,A.o)(s),++l){k=s[l]
if(k===q){j=A.dH(null,null,o,n)
j.u(0,k)
i=k.h(0,"column")
j.j(0,"column",i==null?m:i)
j=A.Hz(j,p.a)}else j=k
g.push(j)}return A.bK(h.b,h.c.$1(A.e(["values",g],o,n)))},
$S:1}
A.t8.prototype={
$0(){var s=this,r=s.a
return r.k(new A.rH(r,s.b,s.c,s.d,s.e))},
$S:0}
A.rH.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f,e
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:g=p.a
f=p.b
s=3
return A.h(g.b.a_("Neuer Name des Werts "+f+":",f),$async$$0)
case 3:e=b
if(e!=null){o=B.a.v(e)
f=o.length===0||o===f}else f=!0
if(f){s=1
break}f=A.c([],t.t)
for(o=p.d,n=o.length,m=p.e,l=t.N,k=t.z,j=0;j<o.length;o.length===n||(0,A.o)(o),++j){i=o[j]
if(i===m){h=A.dH(null,null,l,k)
h.u(0,i)
h.j(0,"name",B.a.v(e))}else h=i
f.push(h)}s=4
return A.h(A.bK(g,p.c.$1(A.e(["values",f],l,k))),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.t9.prototype={
$0(){var s=this,r=s.a
return r.k(new A.rG(r,s.b,s.c,s.d))},
$S:0}
A.rG.prototype={
$0(){var s,r,q,p,o,n=this,m=A.c([],t.t)
for(s=n.c,r=s.length,q=n.d,p=0;p<s.length;s.length===r||(0,A.o)(s),++p){o=s[p]
if(o!==q)m.push(o)}return A.bK(n.a,n.b.$1(A.e(["values",m],t.N,t.z)))},
$S:1}
A.ta.prototype={
$0(){var s=this.a
return s.k(new A.rF(s,this.b))},
$S:0}
A.rF.prototype={
$0(){return A.dT(this.a,this.b)},
$S:1}
A.tb.prototype={
$0(){var s=this.a
return s.k(new A.rE(s,this.b))},
$S:0}
A.rE.prototype={
$0(){return A.dT(this.a,this.b+1)},
$S:1}
A.tc.prototype={
$0(){var s=this.a
return s.k(new A.rC(s,this.b))},
$S:0}
A.rC.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.h(p.b.a_("Neuer Name der Spalte "+o+" (Formeln, die sie nennen, werden mitgeschrieben):",o),$async$$0)
case 2:n=b
s=n!=null?3:4
break
case 3:s=5
return A.h(A.eF(p,o,n),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.te.prototype={
$0(){var s=this.b
return s.k(new A.rB(this.a,s,this.c))},
$S:0}
A.rB.prototype={
$0(){var s,r,q,p=this.b,o=A.x(t.N,t.z)
o.j(0,"region",p.c.c)
s=this.c
o.j(0,"name",s)
r=this.a
q=r.a
if(q!=null)o.j(0,"format",q)
return p.I("set_format",o,new A.rp(r,s))},
$S:6}
A.rp.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.b+": "+this.a.b+"."},
$S:3}
A.tf.prototype={
$0(){var s=this.a
return s.k(new A.rA(s,this.b,this.c))},
$S:0}
A.rA.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
n=q.c.h(0,"format")
s=2
return A.h(p.b.a_("Zahlenformat der Spalte "+o+', wie Excel es schreibt (z. B. #,##0.00 "\u20ac", 0.0%, dd.mm.yyyy):',A.a(n==null?"":n)),$async$$0)
case 2:m=b
s=m!=null?3:4
break
case 3:s=5
return A.h(p.I("set_format",A.e(["region",p.c.c,"name",o,"format",B.a.v(m)],t.N,t.z),new A.ro(o,m)),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.ro.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": "+this.b+"."},
$S:3}
A.tg.prototype={
$0(){var s=this.b
return s.k(new A.rz(this.a,s,this.c))},
$S:0}
A.rz.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=p.a.a,n=o.length,m=p.b,l=p.c,k=l+"_",j=0
case 3:if(!(j<o.length)){s=5
break}i=o[j].a
s=6
return A.h(A.b1(m,k+i+' = pl.col("'+l+'").struct.field("'+i+'")',null),$async$$0)
case 6:if(!b){s=1
break}case 4:o.length===n||(0,A.o)(o),++j
s=3
break
case 5:m.go=l
case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.th.prototype={
$0(){var s=this.a
return s.k(new A.ry(s,this.b))},
$S:0}
A.ry.prototype={
$0(){var s=this.b
return A.b1(this.a,s+'_anzahl = pl.col("'+s+'").list.len()',null)},
$S:11}
A.ti.prototype={
$0(){var s=this.a
return s.k(new A.rx(s,this.b))},
$S:0}
A.rx.prototype={
$0(){var s=this.b
return A.b1(this.a,s+'_summe = pl.col("'+s+'").list.sum()',null)},
$S:11}
A.tj.prototype={
$0(){var s=this.a
return s.k(new A.rw(s,this.b))},
$S:0}
A.rw.prototype={
$0(){var s=this.b
return A.b1(this.a,s+'_erstes = pl.col("'+s+'").list.first()',null)},
$S:11}
A.tk.prototype={
$0(){var s=this.a
return s.k(new A.rv(s,this.b))},
$S:0}
A.rv.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.h(p.b.a_("Summe von "+o+" je Wert welcher Spalte?",""),$async$$0)
case 2:n=b
m=n==null?null:J.dn(n)
s=m!=null&&m.length!==0?3:4
break
case 3:s=5
return A.h(A.b1(p,o+"_je_"+m+' = pl.col("'+o+'").sum().over("'+m+'")',null),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.tl.prototype={
$0(){var s=this.a
return s.k(new A.ru(s,this.b))},
$S:0}
A.ru.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.h(o.b.a_("Anteil von "+n+" an der Summe je Wert welcher Spalte? (leer: an der ganzen Spalte)",""),$async$$0)
case 3:m=b
l=m==null?null:J.dn(m)
if(l==null){s=1
break}m=n+'_anteil = pl.col("'+n
s=4
return A.h(A.b1(o,l.length===0?m+'") / pl.col("'+n+'").sum()':m+'") / pl.col("'+n+'").sum().over("'+l+'")',null),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.tm.prototype={
$0(){var s=this.a
return s.k(new A.rt(s,this.b))},
$S:0}
A.rt.prototype={
$0(){var s=this.b
return A.b1(this.a,s+'_rang = pl.col("'+s+'").rank("min", descending=True)',null)},
$S:11}
A.tn.prototype={
$0(){var s=this.a
return s.k(new A.t_(s,this.b))},
$S:0}
A.t_.prototype={
$0(){var s=this.b
return A.b1(this.a,s+'_laufend = pl.col("'+s+'").cum_sum()',null)},
$S:11}
A.tp.prototype={
$0(){var s=this.a
return s.k(new A.rZ(s,this.b))},
$S:0}
A.rZ.prototype={
$0(){var s=this.b
return A.b1(this.a,s+'_diff = pl.col("'+s+'").diff()',null)},
$S:11}
A.tq.prototype={
$0(){var s=this.a
return s.k(new A.rY(s,this.b))},
$S:0}
A.rY.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.c2(s,r,this.b,"")},
$S:1}
A.tr.prototype={
$0(){var s=this.a
return s.k(new A.rX(s,this.b,this.c))},
$S:0}
A.rX.prototype={
$0(){return A.dV(this.a,this.b,this.c-1)},
$S:1}
A.ts.prototype={
$0(){var s=this.a
return s.k(new A.rW(s,this.b,this.c))},
$S:0}
A.rW.prototype={
$0(){return A.dV(this.a,this.b,this.c+1)},
$S:1}
A.tt.prototype={
$0(){var s=this.a
return s.k(new A.rV(s,this.b))},
$S:0}
A.rV.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=5
return A.h(o.b.ao("Die Spalte "+n+" l\xf6schen?"),$async$$0)
case 5:m=!b
if(m)b=m
else{s=3
break}s=4
break
case 3:s=6
return A.h(A.ch(o),$async$$0)
case 6:b=!b
case 4:if(b){s=1
break}o.go=null
s=7
return A.h(o.I("drop_column",A.e(["region",o.c.c,"name",n],t.N,t.z),new A.rn(n)),$async$$0)
case 7:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.rn.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" gel\xf6scht."},
$S:3}
A.tu.prototype={
$0(){var s=this,r=s.a
return r.aF(s.b,new A.rO(r,s.c,s.d,s.e,s.f))},
$S:0}
A.rO.prototype={
$0(){var s=this
return A.bi(s.a,A.e(["set",A.c([s.b.$3(s.c,s.d,s.e)],t.t)],t.N,t.z),null)},
$S:6}
A.tv.prototype={
$0(){var s=this,r=s.a
return r.aF(s.b,new A.rD(r,s.c,s.d))},
$S:0}
A.rD.prototype={
$0(){var s=t.N
return A.bi(this.a,A.e(["insert",A.e(["at",this.b,"rows",A.c([this.c.$0()],t.t)],s,t.K)],s,t.z),null)},
$S:6}
A.tw.prototype={
$0(){var s=this,r=s.a
return r.aF(s.b,new A.rs(r,s.c,s.d))},
$S:0}
A.rs.prototype={
$0(){var s=t.N
return A.bi(this.a,A.e(["insert",A.e(["at",this.b+1,"rows",A.c([this.c.$0()],t.t)],s,t.K)],s,t.z),null)},
$S:6}
A.tx.prototype={
$0(){var s=this,r=s.a
return r.aF(s.b,new A.rr(r,s.c,s.d,s.e,s.f))},
$S:0}
A.rr.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=k.a,i=t.N,h=t.z,g=A.x(i,h)
for(s=k.c,r=s.length,q=k.d,p=k.e,o=0;o<s.length;s.length===r||(0,A.o)(s),++o){n=s[o]
if(q.$1(n)&&n.h(0,"of")==null){m=A.n(n.h(0,"name"))
l=A.bL(j,p)
g.j(0,m,l==null?null:l.a.h(0,n.h(0,"name")))}}return A.bi(j,A.e(["insert",A.e(["at",k.b+1,"rows",A.c([g],t.t)],i,t.K)],i,h),null)},
$S:6}
A.ty.prototype={
$0(){var s=this,r=s.a
return r.aF(s.b,new A.rq(s.c,r,s.d))},
$S:0}
A.rq.prototype={
$0(){var s,r,q=this
if(q.a){s=q.b.dy
r=A.R(s,A.z(s).c)}else r=A.c([q.c],t._)
s=q.b
s.dy.a8(0)
return A.bi(s,A.e(["delete",r],t.N,t.z),null)},
$S:6}
A.qr.prototype={
$0(){var s=this.a
return s.k(new A.q5(s,this.b))},
$S:0}
A.q5.prototype={
$0(){var s=t.N
return A.bi(this.a,A.e(["insert",A.e(["rows",A.c([this.b.$0()],t.t)],s,t.p)],s,t.z),new A.py())},
$S:6}
A.py.prototype={
$1(a){t.P.a(a)
return"Zeile angef\xfcgt."},
$S:3}
A.qs.prototype={
$0(){var s=this.a
return s.k(A.Gd(s))},
$S:0}
A.qt.prototype={
$0(){var s=this.a
return s.k(new A.q3(s,this.b))},
$S:0}
A.q3.prototype={
$0(){var s=this.b
return A.cg(this.a,A.a(s.h(0,"name"))+"_Auswertung",A.e(["source",s.h(0,"name")],t.N,t.z))},
$S:1}
A.qE.prototype={
$0(){var s=this.a
return s.aF(this.b,new A.q2(s))},
$S:0}
A.q2.prototype={
$0(){var s=this.a,r=s.dy,q=A.R(r,A.z(r).c)
r.a8(0)
return A.bi(s,A.e(["delete",q],t.N,t.z),null)},
$S:6}
A.qP.prototype={
$0(){var s=this.a
return s.k(new A.q1(s,this.b))},
$S:0}
A.q1.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:j=p.a
i=j.go
if(i!=null){i=p.b.h(0,i)
i=(i==null?null:i.h(0,"logic"))==null}else i=!1
o=i?j.go:null
i=j.b
n=o==null
s=3
return A.h(i.aG("Suchen nach ("+(n?"in allen Datenspalten":"in der Spalte "+o)+"; in Text \xfcberall, wo es steht, bei Zahlen die ganze Zahl):"),$async$$0)
case 3:m=b
if(m==null||m.length===0){s=1
break}s=4
return A.h(i.aG("\xbb"+m+"\xab ersetzen durch:"),$async$$0)
case 4:l=b
if(l==null){s=1
break}i=A.x(t.N,t.z)
i.j(0,"region",j.c.c)
i.j(0,"find",m)
i.j(0,"with",l)
k=A.c6(m)
if(k!=null)i.j(0,"find_number",k)
k=A.c6(l)
if(k!=null)i.j(0,"with_number",k)
if(!n)i.j(0,"column",o)
s=5
return A.h(j.I("replace",i,new A.px(m,j)),$async$$0)
case 5:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.px.prototype={
$1(a){var s,r
t.P.a(a)
if(J.j(a.h(0,"changed"),0))s="\xbb"+this.a+"\xab kommt nicht vor."
else{s=A.a(a.h(0,"changed"))
r=a.h(0,"then")==null?"":this.b.ba(a)
r=s+" Werte ersetzt. "+r
s=r}return s},
$S:3}
A.qU.prototype={
$0(){var s=this.a
return s.k(new A.q0(s))},
$S:0}
A.q0.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.h(p.b.aG("Name der Ansicht (Filter und Sortierung von jetzt):"),$async$$0)
case 2:o=b
s=o!=null&&o.length!==0?3:4
break
case 3:s=5
return A.h(p.I("save_view",A.e(["name",o,"region",p.c.c,"view",p.Q.gf9()],t.N,t.z),new A.pw(o)),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.pw.prototype={
$1(a){t.P.a(a)
return"Ansicht \xbb"+this.a+"\xab gespeichert."},
$S:3}
A.qV.prototype={
$0(){var s=this.a
return s.k(new A.q_(s))},
$S:0}
A.q_.prototype={
$0(){var s,r=this.a,q=A.x(t.N,t.z)
q.j(0,"what","xlsx")
q.j(0,"region",r.c.c)
s=r.Q
if(s.a.a!==0||s.c.length!==0||s.b.length!==0)q.j(0,"view",s.gaY())
return A.eL(r,q,new A.pv(r))},
$S:1}
A.pv.prototype={
$1(a){t.P.a(a)
return"Als Excel-Datei gespeichert: "+A.a(a.h(0,"file"))+"."+A.Gj(this.a,A.G(a.h(0,"values")))},
$S:3}
A.qW.prototype={
$0(){var s=this.a
return s.k(new A.pZ(s,this.b,this.c))},
$S:0}
A.pZ.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b
var $async$$0=A.w(function(a,a0){if(a===1)return A.r(a0,r)
for(;;)switch(s){case 0:e=q.a
d=e.c
s=2
return A.h(e.R("rows",A.e(["store",d.a,"region",d.c,"expand",A.eH(e),"view",e.Q.gaY(),"limit",1e5],t.N,t.z)),$async$$0)
case 2:c=a0
b=A.G(c.h(0,"rows"))
d=t.s
p=A.c([],d)
for(o=q.b,n=o.length,m=0;m<o.length;o.length===n||(0,A.o)(o),++m)p.push(A.n(o[m].h(0,"name")))
p=A.c([B.b.B(p,"\t")],d)
for(n=b.length,l=q.c,m=0;m<b.length;b.length===n||(0,A.o)(b),++m){k=b[m]
j=A.c([],d)
for(i=o.length,h=0;h<o.length;o.length===i||(0,A.o)(o),++h){g=o[h]
j.push(A.H7(k.h(0,g.h(0,"name")),l.$1(g)))}p.push(B.b.B(j,"\t"))}s=3
return A.h(e.b.bx(B.b.B(p,"\n")),$async$$0)
case 3:d=A.I(c.h(0,"total"))
p=b.length
f=d-p
d=f>0
o=""+p
if(d)p="Nur die ersten "+o+" Zeilen kopiert, "+f+" fehlen: F\xfcr alle \xbbAls Excel-Datei\xab oder \xbbAls CSV\xab nehmen."
else{p=p===1?"Zeile":"Zeilen"
p=o+" "+p+" kopiert: In Excel einf\xfcgen (Strg+V)."}e.a7(p,d)
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.qX.prototype={
$0(){var s=this.a
return s.k(new A.pY(s))},
$S:0}
A.pY.prototype={
$0(){var s=this.a
return A.eL(s,A.e(["what","csv_excel","region",s.c.c,"view",s.Q.gaY()],t.N,t.z),new A.pu())},
$S:1}
A.pu.prototype={
$1(a){return"Geschrieben: "+A.a(t.P.a(a).h(0,"file"))+" (Strichpunkt, Dezimalkomma: Excel \xf6ffnet sie mit einem Doppelklick)"},
$S:3}
A.qY.prototype={
$0(){var s=this.a
return s.k(new A.pX(s))},
$S:0}
A.pX.prototype={
$0(){var s=this.a
return A.eL(s,A.e(["what","csv","region",s.c.c,"view",s.Q.gaY()],t.N,t.z),new A.pt())},
$S:1}
A.pt.prototype={
$1(a){return"Geschrieben: "+A.a(t.P.a(a).h(0,"file"))},
$S:3}
A.qZ.prototype={
$0(){var s=this.a
return s.k(new A.pW(s))},
$S:0}
A.pW.prototype={
$0(){var s=this.a
return A.eL(s,A.e(["what","parquet","region",s.c.c],t.N,t.z),new A.pG())},
$S:1}
A.pG.prototype={
$1(a){return"Geschrieben: "+A.a(t.P.a(a).h(0,"file"))},
$S:3}
A.qu.prototype={
$0(){return this.a},
$S:18}
A.qv.prototype={
$0(){var s=this.a
return s.k(new A.pV(s,this.b,this.c))},
$S:0}
A.pV.prototype={
$0(){var s=this.a,r=s.c,q=t.N,p=A.b3(this.b,q,t.X),o=this.c
p.j(0,"banded",!o)
return s.I("set_table",A.e(["region",r.c,"set",A.e(["style",p],q,t.lb)],q,t.z),new A.pF(o))},
$S:6}
A.pF.prototype={
$1(a){t.P.a(a)
return this.a?"Zeilen ohne B\xe4nder.":"Geb\xe4nderte Zeilen."},
$S:3}
A.qw.prototype={
$0(){return this.a.$1("nototals")},
$S:0}
A.qx.prototype={
$0(){return this.a.$1("nofilters")},
$S:0}
A.qy.prototype={
$0(){var s=this.a
return s.k(new A.pT(s,this.b))},
$S:0}
A.pT.prototype={
$0(){return this.a.I("dedupe",A.e(["region",this.b.h(0,"name")],t.N,t.z),new A.pE())},
$S:6}
A.pE.prototype={
$1(a){var s,r,q,p
t.P.a(a)
if(J.j(a.h(0,"removed"),0))s="Keine doppelten Zeilen: Jede Zeile kommt nur einmal vor."
else{s=A.I(a.h(0,"removed"))
r=s===1?"doppelte Zeile":"doppelte Zeilen"
q=A.I(a.h(0,"rows"))
p=q===1?"Zeile bleibt":"Zeilen bleiben"
p=""+s+" "+r+" entfernt; "+(""+q+" "+p)+"."
s=p}return s},
$S:3}
A.qz.prototype={
$0(){return this.a.$1("nofields")},
$S:0}
A.qA.prototype={
$0(){var s=this.a
return s.k(new A.pS(s,this.b))},
$S:0}
A.pS.prototype={
$0(){var s=A.x(t.N,t.z),r=this.b
if(r!=null)s.u(0,r)
return A.bK(this.a,s)},
$S:1}
A.qB.prototype={
$0(){var s=this,r=s.a
return r.k(new A.pR(r,s.b,s.c,s.d))},
$S:0}
A.pR.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:f=A.c([],t.s)
for(o=p.a,n=o.ga6(),m=n.length,l=p.b,k=0;k<n.length;n.length===m||(0,A.o)(n),++k){j=n[k]
if(!J.j(j.h(0,"name"),l.h(0,"name")))i=J.j(j.h(0,"kind"),"table")||J.j(j.h(0,"kind"),"derived")
else i=!1
if(i)f.push(A.a(j.h(0,"name")))}n=p.c
s=3
return A.h(o.b.a_("Aus welcher Tabelle? ("+B.b.B(f,", ")+")",A.a(n.h(0,"source"))),$async$$0)
case 3:h=b
if(h!=null){f=B.a.v(h)
f=f.length===0||f===n.h(0,"source")}else f=!0
if(f){s=1
break}f=p.d
m=f==null?null:f.h(0,"steps")
l=t.N
i=t.z
s=t.j.b(m)?4:6
break
case 4:f.toString
g=A.ea(f)
f=A.b3(f,l,i)
l=A.c([A.e(["op","source","table",B.a.v(h)],l,l)],t.t)
B.b.u(l,A.af(g,1,null,A.D(g).c))
f.j(0,"steps",l)
s=7
return A.h(A.bK(o,f),$async$$0)
case 7:s=5
break
case 6:f=A.b3(n,l,i)
f.j(0,"source",B.a.v(h))
s=8
return A.h(A.bK(o,f),$async$$0)
case 8:case 5:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.qC.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.go)},
$S:2}
A.qD.prototype={
$0(){return this.a},
$S:18}
A.qF.prototype={
$1(a){var s=this.a
return A.b4(s,new A.pQ(s,a))},
$S:4}
A.pQ.prototype={
$0(){return this.a.Q.c=this.b},
$S:0}
A.qG.prototype={
$0(){var s=this.a
return A.b4(s,new A.pP(s,this.b))},
$S:0}
A.pP.prototype={
$0(){return this.a.Q.a.U(0,this.b.a)},
$S:0}
A.qH.prototype={
$0(){var s=this.a
return A.b4(s,new A.pO(s))},
$S:0}
A.pO.prototype={
$0(){var s=this.a.Q
return s.d=!s.d},
$S:0}
A.qI.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j,i,h,g=this,f=null,e="held_rows",d="derived",c=g.a,b=A.n(c.a.h(0,"name")),a=g.b,a0=!a&&c.a.h(0,"logic")!=null,a1=g.c.$1(b),a2=a?B.c8.h(0,b):f
if(a&&b==="value")s=""
else{s=c.a.h(0,"polars")
s=A.bP(s==null?c.a.h(0,"dtype"):s)}if(!a0)r=B.A
else r=J.j(c.a.h(0,"state"),"kept")?B.ab:B.aa
if(a0){q=g.d
p=c.a.h(0,"logic")
o=A.a(p)
n=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
p=n.b.test(o)||B.a.p(o,"pl.col(")?A.a(p):A.aV(A.a(p),q.ga1(),f,!1,!0)
if(c.a.h(0,"why")!=null){o=!q.gS()||A.c0(q,q.c.c)?"Nicht berechnet":"Rechnet \xfcber die Excel-Mappe"
o="\n"+o+": "+A.co(c.a.h(0,"why"))}else o=""
if(c.a.h(0,e)!=null){n=A.I(c.a.h(0,e))
if(!q.gS()||A.c0(q,q.c.c))q=(n===1?"1 Zeile":""+n+" Zeilen")+" nicht berechnet"
else q=(n===1?"1 Zeile rechnet":""+n+" Zeilen rechnen")+" \xfcber die Excel-Mappe"
q="\n"+q+": "+A.co(c.a.h(0,"held_why"))}else q=""
n=g.e
n=A.eb(n.$1(c.a)).length===0?"":"\n"+A.eb(n.$1(c.a))
n="= "+p+o+q+n
q=n}else if(!J.j(c.a.h(0,d),!0)){q=g.e
p=A.eb(q.$1(c.a)).length===0?"Daten":"Daten \xb7 "+A.eb(q.$1(c.a))
o=q.$1(c.a)
q=p+(A.a(o==null?"":o).length===0||J.j(q.$1(c.a),"Null")?"":"\nIn Polars: "+A.a(q.$1(c.a)))}else{q=g.f
if(q.p(q,b))q="Gruppe: je Wert eine Zeile"
else{q=g.r
p=A.D(q)
m=A.T(new A.y(q,p.i("A(1)").a(new A.q7(b)),p.i("y<1>")),t.P)
A:{q=t.f.b(m)
if(q){p=m.h(0,"expr")!=null
l=m}else{l=f
p=!1}if(p){q="= "+A.a(l.h(0,"expr"))+" je Gruppe"
break A}if(q)p=J.j(m.h(0,"how"),"count")
else p=!1
if(p){q="Anzahl der Zeilen je Gruppe"
break A}p={}
p.a=null
if(q){p.a=m
q=A.T(new A.y(B.a0,t.kz.a(new A.q8(p)),t.g3),t.O)
q=q==null?f:q.b
q=A.a(q==null?p.a.h(0,"how"):q)+" von "+A.a(p.a.h(0,"column"))+" je Gruppe"
break A}q=g.w
q="aus "+A.a(q==null?f:q.h(0,"source"))
break A}}}if(a1==null)p=""
else p=J.j(a1.h(0,"desc"),!0)?" \u25bc":" \u25b2"
o=g.y.h(0,b)
n=a?f:new A.q9(c,g.d,b,g.z)
if(g.Q)k=J.j(c.a.h(0,d),!0)&&!B.b.aA(g.r,new A.qa(b))
else k=!0
if(k)k=f
else{k=g.d
k=J.j(c.a.h(0,d),!0)?new A.qb(k,b,g.w,g.r):new A.pK(k,b)}c=a?B.d:g.as.$1(c.a)
j=g.at
i=A.aw(j.h(0,b))
if(i==null)i=f
h=g.d
if(a&&b==="value"||!g.ay)a=f
else{a=h.Q.a.h(0,b)
if(a==null)a=""
a=new A.au(f,f,f,!1,f,f,a,new A.pL(h,b),"Filter","Text enth\xe4lt \u2026, oder =, !=, <, <=, >, >= mit einem Wert, oder \xbbleer\xab",!1,!1,!1)}return A.Fv(b,a0,a,!1,r,a2,p,n,k,new A.pM(h,g.ax,j,b),new A.pN(g.x,b,a1),o,q,s,c,i)},
$S:114}
A.q7.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.q8.prototype={
$1(a){return t.O.a(a).a===this.a.a.h(0,"how")},
$S:29}
A.pN.prototype={
$1(a){var s
A.ad(a)
s=this.c
if(s==null)s=!1
else s=!J.j(s.h(0,"desc"),!0)?!0:null
return this.a.$3$add(this.b,s,a)},
$S:23}
A.q9.prototype={
$0(){var s=this,r=s.b,q=r.p1
if(q==null||q.a[2]===s.c){r=r.ax
if(r!=null){r.w=new A.C(r.w.a,s.a.b)
r.x=null}}s.d.$1(s.c)},
$S:0}
A.qa.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.qb.prototype={
$1(a){var s=this,r=s.a
return r.k(new A.pD(a,s.b,r,s.c,s.d))},
$S:4}
A.pD.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f,e
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:e=B.a.v(p.a)
if(e.length===0||e===p.b){s=1
break}o=p.d
o.toString
n=t.N
m=t.z
o=A.b3(o,n,m)
l=A.c([],t.t)
for(k=p.e,j=k.length,i=p.b,h=0;h<k.length;k.length===j||(0,A.o)(k),++h){g=k[h]
if(J.j(g.h(0,"name"),i)){f=A.dH(null,null,n,m)
f.u(0,g)
f.j(0,"name",e)}else f=g
l.push(f)}o.j(0,"values",l)
s=3
return A.h(A.bK(p.c,o),$async$$0)
case 3:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.pK.prototype={
$1(a){var s=this.a
return s.k(new A.pC(s,this.b,a))},
$S:4}
A.pC.prototype={
$0(){return A.eF(this.a,this.b,this.c)},
$S:1}
A.pM.prototype={
$1(a){var s=this
return s.a.k(new A.pA(s.b,s.c,s.d,a))},
$S:116}
A.pA.prototype={
$0(){var s=this,r=t.N,q=t.z,p=A.b3(s.b,r,q)
p.j(0,s.c,B.f.au(B.f.b2(s.d),40,900))
return s.a.$1(A.e(["widths",p],r,q))},
$S:1}
A.pL.prototype={
$1(a){var s=this.a
return A.b4(s,new A.pB(s,a,this.b))},
$S:4}
A.pB.prototype={
$0(){var s=this.b
this.a.Q.a.j(0,this.c,s)
return s},
$S:0}
A.qK.prototype={
$1(a){A.ad(a)},
$S:23}
A.qJ.prototype={
$1(a){var s=this.a
return s.k(new A.q6(s,a))},
$S:4}
A.q6.prototype={
$0(){return A.b1(this.a,this.b,null)},
$S:11}
A.qT.prototype={
$2(a,b){return A.DM(a,b,this.a.gdA())},
$S:15}
A.qL.prototype={
$0(){var s,r,q,p,o=this,n={}
n.a=n.b=n.c=n.d=null
s=o.a
r=s.ax.gbW().a
q=n.d=r[0]
p=r[1]
n.c=p
n.b=r[2]
n.a=r[3]
if(p===q||q>=s.ay)return
s.aF(o.b,new A.q4(n,s,o.c,o.d,o.e,o.f))},
$S:0}
A.q4.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f,e,d
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)A:switch(s){case 0:e=p.b
d=p.a
s=3
return A.h(A.dU(e,d.d,d.c),$async$$0)
case 3:o=A.bL(e,d.d).a
n=A.c([],t.t)
m=d.b
l=p.d
k=p.e
j=p.c
i=p.f
for(;;){if(!(m<=d.a&&m<j))break
if(!(m>=0&&m<k.length)){q=A.i(k,m)
s=1
break A}if(l.$1(k[m])){h=d.d+1
for(;;){if(!(h<=d.c&&h<e.ay))break
if(!(m<k.length)){q=A.i(k,m)
s=1
break A}g=k[m]
f=A.bL(e,h).b
if(!(m<k.length)){q=A.i(k,m)
s=1
break A}n.push(i.$3(g,f,o.h(0,k[m].h(0,"name"))));++h}}++m}if(n.length===0){q=e.a7("Nichts auszuf\xfcllen: Die gew\xe4hlten Spalten sind berechnet.",!0)
s=1
break}s=4
return A.h(A.bi(e,A.e(["set",n],t.N,t.z),new A.pz(n,e)),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.pz.prototype={
$1(a){t.P.a(a)
return""+this.a.length+" Zellen ausgef\xfcllt. "+this.b.ba(a)},
$S:3}
A.qM.prototype={
$0(){var s,r,q=this,p={}
p.a=p.b=p.c=p.d=null
s=q.a
r=s.ax.gbW().a
p.d=r[0]
p.c=r[1]
p.b=r[2]
p.a=r[3]
s.aF(q.b,new A.pU(p,s,q.c,q.d,q.e,q.f))},
$S:0}
A.pU.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h,g
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)A:switch(s){case 0:h=p.b
g=p.a
s=3
return A.h(A.dU(h,g.d,g.c),$async$$0)
case 3:o=A.c([],t.t)
n=g.b
m=p.d
l=p.e
k=p.c
j=p.f
for(;;){if(!(n<=g.a&&n<k))break
if(!(n>=0&&n<l.length)){q=A.i(l,n)
s=1
break A}if(m.$1(l[n])){i=g.d
for(;;){if(!(i<=g.c&&i<h.ay))break
if(!(n<l.length)){q=A.i(l,n)
s=1
break A}o.push(j.$3(l[n],A.bL(h,i).b,null));++i}}++n}if(o.length===0){q=h.a7("Nichts zu leeren: Die gew\xe4hlten Spalten sind berechnet.",!0)
s=1
break}s=4
return A.h(A.bi(h,A.e(["set",o],t.N,t.z),new A.ps(o,h)),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.ps.prototype={
$1(a){t.P.a(a)
return""+this.a.length+" Zellen geleert. "+this.b.ba(a)},
$S:3}
A.qR.prototype={
$1(a){return this.a.hu=a},
$S:23}
A.qN.prototype={
$0(){var s,r,q,p,o=this,n={}
n.a=n.b=n.c=n.d=null
s=o.a
r=s.ax.gbW().a
n.d=r[0]
n.c=r[1]
n.b=r[2]
n.a=r[3]
q=new A.r_(n,s,o.b,o.c,o.d)
r=A.c([],t._)
p=B.e.a3(n.d,300)
for(;;){if(!(p<=B.e.a3(n.c,300)&&p*300<s.ay))break
r.push(p);++p}if(B.b.eA(r,s.as.gev()))return q.$0()
s.aF(o.e,new A.pJ(n,s,q))
return null},
$S:37}
A.r_.prototype={
$0(){var s,r,q,p=this,o=t.s,n=A.c([],o),m=p.a,l=m.d,k=p.b,j=p.d,i=p.e,h=p.c
for(;;){if(!(l<=m.c&&l<k.ay))break
s=A.c([],o)
r=m.b
for(;;){if(!(r<=m.a&&r<h))break
q=A.bL(k,l).a
if(!(r>=0&&r<j.length))return A.i(j,r)
q=q.h(0,j[r].h(0,"name"))
if(!(r<j.length))return A.i(j,r)
s.push(A.H7(q,i.$1(j[r])));++r}n.push(B.b.B(s,"\t"));++l}return B.b.B(n,"\n")},
$S:117}
A.pJ.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:n=q.b
m=q.a
s=2
return A.h(A.dU(n,m.d,m.c),$async$$0)
case 2:s=3
return A.h(n.b.bx(q.c.$0()),$async$$0)
case 3:p=m.c
o=n.ay
p=p<o?p:o-1
m=p-m.d+1
p=m===1?"Zeile":"Zeilen"
n.ae(""+m+" "+p+" kopiert.")
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.qO.prototype={
$1(a){var s,r,q=this,p={}
p.a=p.b=null
s=q.a
r=s.ax.w
p.b=r.a
p.a=r.b
s.aF(q.b,new A.pI(p,s,A.Mn(a),q.c,q.d,q.e,q.f,q.r))},
$S:4}
A.pI.prototype={
$0(){return this.hW()},
hW(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2
var $async$$0=A.w(function(b3,b4){if(b3===1)return A.r(b4,r)
for(;;)A:switch(s){case 0:a8={}
a9=p.b
b0=p.a
b1=b0.b
b2=p.c
s=3
return A.h(A.dU(a9,b1,b1+b2.length-1),$async$$0)
case 3:b1=t.t
o=A.c([],b1)
n=A.c([],b1)
a8.a=0
for(b1=A.aR(b2,0,t.a),b2=J.X(b1.a),m=b1.b,b1=new A.a6(b2,m,A.z(b1).i("a6<1>")),l=t.N,k=p.w,j=p.d,i=p.e,h=p.f,g=t.z,f=p.r,e=t.P;b1.l();){d=b1.c
d=d>=0?new A.C(m+d,b2.gq()):A.Z(A.ag())
c=b0.b+d.a
b=c>=a9.ay?null:A.bL(a9,c).b
a=A.x(l,g)
a0=A.x(l,e)
for(d=A.aR(d.b,0,l),c=J.X(d.a),a1=d.b,d=new A.a6(c,a1,A.z(d).i("a6<1>")),a2=b!=null;d.l();){a3=d.c
a3=a3>=0?new A.C(a1+a3,c.gq()):A.Z(A.ag())
a4=a3.b
a3=b0.a+a3.a
if(a3<j){if(!(a3>=0&&a3<i.length)){q=A.i(i,a3)
s=1
break A}a5=i[a3]}else a5=null
if(a5==null||!h.$1(a5))++a8.a
else if(a2)B.b.t(o,f.$3(a5,b,k.$2(a5,a4)))
else if(a5.h(0,"of")!=null){a3=A.a(a5.h(0,"of"))
a6=a0.h(0,a3)
if(a6==null){a6=A.x(l,g)
a0.j(0,a3,a6)
a3=a6}else a3=a6
a3.j(0,A.a(a5.h(0,"field")),k.$2(a5,a4))}else a.j(0,A.a(a5.h(0,"name")),k.$2(a5,a4))}for(d=new A.dF(a0,a0.r,a0.e,a0.$ti.i("dF<1,2>"));d.l();){a7=d.d
a.j(0,a7.a,B.n.aP(a7.b,null))}if(a.a!==0)B.b.t(n,a)}b0=o.length
if(b0===0&&n.length===0){q=a9.a7("Nichts eingef\xfcgt: Die Zellen sind berechnet oder liegen neben der Tabelle.",!0)
s=1
break}b1=B.b.aC(n,0,new A.pq(),t.S)
g=A.x(l,g)
if(o.length!==0)g.j(0,"set",o)
if(n.length!==0)g.j(0,"insert",A.e(["rows",n],l,t.p))
s=4
return A.h(A.bi(a9,g,new A.pr(a8,b0+b1,n,a9)),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.pq.prototype={
$2(a,b){A.I(a)
t.P.a(b)
return a+b.gm(b)},
$S:48}
A.pr.prototype={
$1(a){var s,r,q=this
t.P.a(a)
s=q.c.length
s=s===0?"":", "+s+" neue Zeilen"
r=q.a.a
r=r>0?", "+r+" ausgelassen (berechnet oder neben der Tabelle)":""
return""+q.b+" Werte eingef\xfcgt"+s+r+". "+q.d.ba(a)},
$S:3}
A.qS.prototype={
$1(a){var s,r,q,p=this.a
if(a>=p.ay)return B.d_
s=A.bL(p,a)
r=s==null?null:s.b
if(r==null)return B.d0
s=p.dy.p(0,r)
q=this.b?"Zeile w\xe4hlen (zum L\xf6schen); rechte Maustaste: einf\xfcgen, verdoppeln, l\xf6schen":null
return new A.d6(""+(r+1),q,s,new A.pH(p,r))},
$S:45}
A.pH.prototype={
$0(){var s=this.a,r=s.dy,q=this.b
if(r.p(0,q))r.U(0,q)
else r.t(0,q)
s.G()},
$S:0}
A.qQ.prototype={
$0(){var s,r=this,q=null,p=r.a?t.Y.a(r.b.CW.h(0,r.c.h(0,"name"))):q,o=p==null
if(o)s=""
else{s=A.Dr(p.h(0,"sum"),r.c.h(0,"format"))
if(s==null)s=A.aB(p.h(0,"sum"))}return new A.bb(s,!0,B.A,q,o?q:"Anzahl "+A.a(p.h(0,"count"))+", Minimum "+A.aB(p.h(0,"min"))+", Maximum "+A.aB(p.h(0,"max")),q,q,q,q)},
$S:119}
A.vh.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i,h,g=this
t.P.a(a)
s=g.b
r=g.c
q=s.Q.a.U(0,r)
if(q!=null)s.Q.a.j(0,g.a.a,q)
p=s.Q
o=A.c([],t.t)
for(s=s.Q.b,n=s.length,m=t.N,l=t.z,k=g.a,j=0;j<s.length;s.length===n||(0,A.o)(s),++j){i=s[j]
if(J.j(i.h(0,"column"),r)){h=A.dH(null,null,m,l)
h.u(0,i)
h.j(0,"column",k.a)}else h=i
o.push(h)}p.sfa(0,o)
return"Spalte "+r+" hei\xdft jetzt "+k.a+"."},
$S:3}
A.vd.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" verschoben."},
$S:3}
A.ve.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.b
o=q.a
s=2
return A.h(A.dU(p,o.b,o.a),$async$$0)
case 2:p.G()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.vf.prototype={
$2(a,b){return A.aJ(a)+A.aJ(b)},
$S:120}
A.vU.prototype={
$1(a){return B.a.X(B.b.ga4(A.a(a).split("/")),A.p("\\.parquet$",!0,!1,!1),"")},
$S:16}
A.vR.prototype={
$0(){var s=this.a
return s.k(new A.vQ(s,this.b))},
$S:0}
A.vQ.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
return A.eM(s,r,A.a(this.b.h(0,"file")))},
$S:1}
A.vS.prototype={
$0(){var s=this.a
return s.k(new A.vP(s))},
$S:0}
A.vP.prototype={
$0(){return this.a.I("outside",A.e(["keep",!0],t.N,t.z),new A.vN())},
$S:6}
A.vN.prototype={
$1(a){t.P.a(a)
return"Die \xc4nderung von au\xdfen ist \xfcbernommen; \xbbR\xfcckg\xe4ngig\xab nimmt sie zur\xfcck."},
$S:3}
A.vT.prototype={
$0(){var s=this.a
return s.k(new A.vO(s))},
$S:0}
A.vO.prototype={
$0(){return this.a.I("outside",A.e(["keep",!1],t.N,t.z),new A.vM())},
$S:6}
A.vM.prototype={
$1(a){t.P.a(a)
return"Die \xc4nderung von au\xdfen ist verworfen: die Daten wie zuvor."},
$S:3}
A.p_.prototype={
$2(a,b){var s
A.I(a)
s=A.aw(t.P.a(b).h(0,"cells"))
s=s==null?null:B.f.aj(s)
return a+(s==null?0:s)},
$S:48}
A.p0.prototype={
$0(){var s=this.a
return s.k(new A.oZ(this.b,s))},
$S:0}
A.oZ.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=q.a
n=A.a(o.h(0,"cell"))
m=B.a.p(n,"!")?B.a.A(n,0,B.a.bU(n,"!")):null
s=m!=null?2:3
break
case 2:p=q.b
s=4
return A.h(p.al(new A.a7(p.c.a,B.E,m)),$async$$0)
case 4:case 3:q.b.a7(n+": Excel hat "+A.aB(o.h(0,"excel"))+", hier "+A.aB(o.h(0,"here"))+".",!0)
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.p1.prototype={
$0(){var s=this.a
return s.k(new A.oY(s,this.b))},
$S:0}
A.oY.prototype={
$0(){var s=this.b,r=s.h(0,"as")
return A.cg(this.a,A.a(r==null?s.h(0,"name"):r),t.f.a(s.h(0,"spec")).J(0,t.N,t.X))},
$S:1}
A.p2.prototype={
$0(){var s=this.b
return s.k(new A.oX(this.a,s))},
$S:0}
A.oX.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.b
o=p.c
n=q.a
m=n.b
s=o.c!==m?2:3
break
case 2:s=4
return A.h(p.al(new A.a7(o.a,B.i,m)),$async$$0)
case 4:case 3:p.go=A.n(n.a.h(0,"name"))
o=A.a(n.a.h(0,"name"))
n=n.a.h(0,"why")
p.ae("\xbb"+o+"\xab rechnet \xfcber die Excel-Mappe: "+A.co(B.b.gC(A.a(n==null?"":n).split(":")))+".")
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.p3.prototype={
$0(){var s=this.a
return s.k(A.JQ(s))},
$S:0}
A.p4.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
s.bg("closed",r,!0)
s.G()},
$S:0}
A.uX.prototype={
$1(a){var s=this.a
return s.k(new A.uT(s,this.b,a))},
$S:4}
A.uT.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.c2(s,r,this.b,this.c)},
$S:1}
A.uV.prototype={
$2(a,b){return A.Il(this.a,this.b,a,b,this.c)},
$S:152}
A.uU.prototype={
$0(){return A.Fl(this.a,this.b)},
$S:0}
A.uW.prototype={
$2(a,b){return A.DM(a,b,this.a.gdA())},
$S:15}
A.uY.prototype={
$0(){var s=this.a
return s.k(new A.uS(s))},
$S:0}
A.uS.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=!p.bB
p.bB=o
s=o?2:3
break
case 2:s=4
return A.h(A.jw(p),$async$$0)
case 4:case 3:p.G()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.uZ.prototype={
$0(){var s=this.b
return s.k(new A.uR(this.a,s,this.c))},
$S:0}
A.uR.prototype={
$0(){var s=0,r=A.v(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g
var $async$$0=A.w(function(a,b){if(a===1){o.push(b)
s=p}for(;;)switch(s){case 0:h=null
p=4
l=n.b
s=7
return A.h(l.R("as_excel",A.e(["expr",n.a.a,"region",l.c.c],t.N,t.z)),$async$$0)
case 7:h=b
p=2
s=6
break
case 4:p=3
g=o.pop()
m=A.ae(g)
n.b.a7("F\xfcr diesen Ausdruck hat Excel keine Formel: "+A.a(m),!0)
s=1
break
s=6
break
case 3:s=2
break
case 6:l=n.b
j=B.a.X(A.a(J.V(h,"formula")),"=","")
i=A.p("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
j=i.b.test(j)||B.a.p(j,"pl.col(")?j:A.aV(j,l.ga1(),null,!1,!0)
s=10
return A.h(l.b.ao("Als Excel-Formel: "+j+". Die Spalte damit rechnen?"),$async$$0)
case 10:s=b?8:9
break
case 8:j=l.c.c
j.toString
s=11
return A.h(A.c2(l,j,n.c,A.a(J.V(h,"formula"))),$async$$0)
case 11:case 9:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$$0,r)},
$S:1}
A.vg.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.wG.prototype={
$0(){return A.JU(this.a)},
$S:0}
A.wC.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a
var $async$$0=A.w(function(a0,a1){if(a0===1)return A.r(a1,r)
for(;;)switch(s){case 0:p=q.a,o=p.ga6(),n=o.length,m=p.dx,l=t.N,k=t.z,j=0
case 2:if(!(j<o.length)){s=4
break}i=o[j]
h=p.c
g=p.y
f=A.a(h.a)+"|"+A.a(g==null?null:g.h(0,"version"))+"|"+A.a(i.h(0,"name"))
s=!m.T(f)?5:6
break
case 5:e=m
d=f
c=B.f
b=A
a=J
s=7
return A.h(p.R("rows",A.e(["store",p.c.a,"region",i.h(0,"name"),"offset",0,"limit",0],l,k)),$async$$0)
case 7:e.j(0,d,c.aj(b.aJ(a.V(a1,"all"))))
case 6:case 3:o.length===n||(0,A.o)(o),++j
s=2
break
case 4:p.e=!0
p.G()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.wE.prototype={
$0(){var s=this.a
s.e=!1
s.G()
return null},
$S:0}
A.wH.prototype={
$1(a){return t.P.a(a).h(0,"derived")!=null},
$S:2}
A.wK.prototype={
$0(){var s=this.a
s.e=!1
s.d=!0
s.aR(B.aK)},
$S:0}
A.wL.prototype={
$0(){var s=this.a
return s.k(new A.wJ(s))},
$S:0}
A.wJ.prototype={
$0(){var s=this.a
s.e=!1
return A.hb(s)},
$S:1}
A.wM.prototype={
$0(){var s=this.a
return s.k(new A.wI(s))},
$S:0}
A.wI.prototype={
$0(){var s=this.a
s.e=!1
return A.c1(s)},
$S:11}
A.wF.prototype={
$0(){return A.wt(this.a)},
$S:1}
A.wu.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"kind"),"derived")},
$S:2}
A.wv.prototype={
$1(a){return J.j(t.P.a(a).h(0,"kind"),"table")},
$S:2}
A.ww.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"kind"),"derived")},
$S:2}
A.wx.prototype={
$1(a){return J.j(t.P.a(a).h(0,"kind"),"derived")},
$S:2}
A.wy.prototype={
$0(){var s=this.a
return s.k(A.JX(s))},
$S:0}
A.wz.prototype={
$0(){var s=this.b
return A.G9(this.a,A.a(s.h(0,"sheet")),A.a(s.h(0,"ref")),A.a(s.h(0,"name")))},
$S:0}
A.wA.prototype={
$0(){var s=this.a
s.e=!1
A.dp(s,"history")},
$S:0}
A.wB.prototype={
$0(){var s=this.a
return s.aR(new A.a7(s.c.a,B.F,null))},
$S:0}
A.wD.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
s.bg("steps",r,!0)
s.G()},
$S:0}
A.yj.prototype={
$0(){return A.jN(this.a)},
$S:1}
A.yg.prototype={
$1(a){return"Zur\xfcckgenommen: "+A.bs(t.P.a(a).h(0,"undone"))},
$S:3}
A.wY.prototype={
$0(){return A.dp(this.a,"legend")},
$S:0}
A.wR.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.a)},
$S:2}
A.wS.prototype={
$1(a){var s=this.a
return s.aR(new A.a7(a,s.c.b,null))},
$S:4}
A.wT.prototype={
$0(){var s=this.a
return s.b.b7(s.bQ.b)},
$S:0}
A.wU.prototype={
$0(){var s=this.a
return s.k(new A.wQ(s))},
$S:0}
A.wQ.prototype={
$0(){return this.a.e_("run",A.x(t.N,t.z))},
$S:6}
A.wV.prototype={
$0(){var s=this.a
return s.k(A.Kb(s))},
$S:0}
A.wW.prototype={
$0(){var s=this.a
return s.k(new A.wP(s))},
$S:0}
A.wP.prototype={
$0(){return this.a.I("redo",A.x(t.N,t.z),new A.wO())},
$S:6}
A.wO.prototype={
$1(a){return"Wiederholt: "+A.bs(t.P.a(a).h(0,"redone"))},
$S:3}
A.yh.prototype={
$1(a){var s
A.n(a)
s=this.a
s.e=!1
s.b.cK("ribbon",a)
s.G()
return null},
$S:4}
A.x7.prototype={
$3(a,b,c){var s=null,r=this.a.cw.h(0,a)
return r==null?new A.f(a,s,s,B.d,s,b,s,c,!1,!1,s,s,B.c):r},
$2(a,b){return this.$3(a,b,"Zuerst eine Spalte w\xe4hlen: auf ihren Kopf oder eine ihrer Zellen klicken.")},
$S:122}
A.xs.prototype={
$1(a){return this.a.cw.h(0,a)},
$S:123}
A.x8.prototype={
$1(a){return J.j(t.P.a(a).h(0,"store"),this.a.c.a)},
$S:2}
A.x9.prototype={
$1(a){t.P.a(a)
return!J.j(a.h(0,"store"),this.a.c.a)&&!B.a.aB(A.a(a.h(0,"name")).toLowerCase(),".parquet")},
$S:2}
A.xa.prototype={
$0(){var s=this.a
return A.G9(s,A.oI(s).a,A.oI(s).b,null)},
$S:0}
A.xk.prototype={
$0(){var s=this.a
return s.k(new A.x6(s))},
$S:0}
A.x6.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=q.a
s=4
return A.h(A.c1(o),$async$$0)
case 4:s=b?2:3
break
case 2:p=o.c.a
p.toString
s=5
return A.h(A.dX(o,p,A.Ev(o)),$async$$0)
case 5:case 3:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.xl.prototype={
$0(){var s=this.a
return s.k(new A.x5(s,this.b))},
$S:0}
A.x5.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
return A.eM(s,r,A.a(this.b.h(0,"name")))},
$S:1}
A.xm.prototype={
$0(){return A.dp(this.a,"relations")},
$S:0}
A.xn.prototype={
$0(){var s=this.a,r=s.c,q=r.b===B.i?r.c:null
return s.aR(new A.a7(r.a,B.B,q))},
$S:0}
A.xo.prototype={
$0(){var s=this.a
return s.k(new A.x4(s))},
$S:0}
A.x4.prototype={
$0(){return this.a.e_("run",A.x(t.N,t.z))},
$S:6}
A.xp.prototype={
$0(){var s=this.a
return s.aR(new A.a7(s.c.a,B.F,null))},
$S:0}
A.xq.prototype={
$1(a){var s=this.a
return s.k(new A.x3(s,a))},
$S:4}
A.x3.prototype={
$0(){var s=this.a
return A.dZ(s,A.a(s.gO().h(0,"name")),this.b)},
$S:1}
A.xr.prototype={
$0(){var s=this.a
return s.k(new A.x2(s))},
$S:0}
A.x2.prototype={
$0(){var s=this.a
return A.jW(s,A.a(s.gO().h(0,"name")))},
$S:1}
A.xb.prototype={
$0(){var s=this.a
return s.k(new A.x1(s))},
$S:0}
A.x1.prototype={
$0(){var s=this.a
return A.cg(s,A.a(s.gO().h(0,"name"))+"_Auswertung",A.e(["source",s.gO().h(0,"name")],t.N,t.z))},
$S:1}
A.xc.prototype={
$0(){var s=this.a
return A.b4(s,new A.x0(s))},
$S:0}
A.x0.prototype={
$0(){var s=this.a
return s.to=!s.to},
$S:0}
A.xd.prototype={
$1(a){var s=this.a
return s.k(new A.x_(s,a))},
$S:4}
A.x_.prototype={
$0(){var s=this.a
return A.dZ(s,A.a(s.gO().h(0,"name")),this.b)},
$S:1}
A.xe.prototype={
$0(){var s=this.a,r=s.c,q=r.b===B.B?r.c:null
return s.aR(new A.a7(r.a,B.i,q))},
$S:0}
A.xf.prototype={
$0(){var s=this.a
return s.aR(new A.a7(s.c.a,B.E,null))},
$S:0}
A.xg.prototype={
$0(){return A.dp(this.a,"card")},
$S:0}
A.xh.prototype={
$0(){return A.dp(this.a,"query")},
$S:0}
A.xi.prototype={
$0(){return A.dp(this.a,"inspect")},
$S:0}
A.xj.prototype={
$0(){return A.dp(this.a,"history")},
$S:0}
A.wX.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i,h,g
A:{s=!1
if(a instanceof A.f){r=a.a
if(B.a4.h(0,r)!=null){s=a.w
if(s==null)s=""
r=B.a4.h(0,r)
r.toString
r=!B.a.p(s,r)
s=r}q=a}else q=null
if(s){s=q.f
r=q.r
p=q.a
o=q.w
if(o==null)o=s
n=B.a4.h(0,p)
m=q.x
l=q.y
k=q.z
j=q.Q
i=q.as
h=q.d
g=q.e
i=new A.f(p,q.b,q.c,h,g,s,r,o+" ("+A.a(n)+")",m,l,k,j,i)
s=i
break A}s=a
break A}return s},
$S:124}
A.yi.prototype={
$0(){return A.jM(this.a)},
$S:1}
A.y3.prototype={
$1(a){var s,r,q,p,o,n
t.P.a(a)
s=A.c([],t.s)
for(r=A.G(a.h(0,"tables")),q=r.length,p=0;p<r.length;r.length===q||(0,A.o)(r),++p){o=r[p]
if(o.h(0,"after")!=null)s.push(A.a(o.h(0,"name"))+": "+A.a(o.h(0,"before"))+" \u2192 "+A.a(o.h(0,"after"))+" Zeilen")}n=B.b.B(s,", ")
return"Daten aus "+this.a.a[0]+" \xfcbernommen. "+n+"."},
$S:3}
A.y5.prototype={
$1(a){var s=this.a
return s.k(new A.y6(s,t.eu.a(a)))},
$S:125}
A.y6.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
p.sdH(q.b)
s=2
return A.h(A.ha(p),$async$$0)
case 2:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.y7.prototype={
$1(a){t.P.a(a)
return J.j(a.h(0,"kind"),"table")&&a.h(0,"derived")==null},
$S:2}
A.yf.prototype={
$1(a){t.P.a(a)
return this.a.a[1]==="replace"?"entf\xe4llt":"bleibt"},
$S:3}
A.y8.prototype={
$0(){var s=this.a
return s.k(new A.y4(s))},
$S:0}
A.y4.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
p.sdH(null)
p.sdI(null)
p.G()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.y9.prototype={
$0(){var s=this.b.a
return this.a.$1(new A.cl([s[0],"replace",s[2],s[3]]))},
$S:0}
A.ya.prototype={
$0(){var s=this.b.a
return this.a.$1(new A.cl([s[0],"append",s[2],s[3]]))},
$S:0}
A.yb.prototype={
$0(){var s=this,r=s.b.a,q=r[0],p=r[2]
if(p.length===0&&s.c.length!==0)p=A.c([B.b.gC(s.c)],t.s)
return s.a.$1(new A.cl([q,"upsert",p,r[3]]))},
$S:0}
A.yc.prototype={
$1(a){var s=this.b.a
return this.a.$1(new A.cl([s[0],"upsert",A.c([a],t.s),s[3]]))},
$S:4}
A.yd.prototype={
$0(){var s=this.b.a
return this.a.$1(new A.cl([s[0],s[1],s[2],!s[3]]))},
$S:0}
A.ye.prototype={
$0(){var s=this.a
return s.k(A.Ka(s))},
$S:0}
A.wZ.prototype={
$1(a){t.P.a(a)
return"Tabelle "+this.b+" hei\xdft jetzt "+this.a.a+"."},
$S:3}
A.xZ.prototype={
$1(a){return J.j(t.P.a(a).h(0,"kind"),"stack")},
$S:2}
A.y_.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"kind"),"stack")},
$S:2}
A.y0.prototype={
$0(){var s,r,q,p="kind",o=null,n=this.a,m=A.n(n.h(0,"name")),l=!J.j(n.h(0,p),"stack"),k=this.b,j=new A.y2(k,m),i=k.c,h=n.h(0,p),g=B.C.h(0,h)
h=g==null?A.a(h):g
g=n.h(0,p)
s=B.C.h(0,g)
g=s==null?A.a(g):s
s=l?" \xb7 Doppelklick: umbenennen":""
r=k.c
j=l?j:o
q=A.c([],t.h)
if(l)q.push(new A.f("rename",o,o,B.d,o,"Umbenennen \u2026",new A.xV(k,m),o,!1,!1,o,o,B.c))
if(J.j(n.h(0,p),"table")||J.j(n.h(0,p),"derived"))q.push(new A.f("derive.from",o,o,B.d,o,"Mit PivotTable zusammenfassen",new A.xW(k,m),"Eine neue Tabelle, die sich aus dieser ergibt und ihr folgt: gefiltert, mit einer anderen verbunden, gruppiert",!1,!1,o,o,B.c))
if(l)q.push(new A.f("delete",o,o,B.d,o,"L\xf6schen",new A.xX(k,m),o,!1,!1,o,o,B.c))
return k.jx(m,new A.a7(i.a,i.b,m),q,h,m===r.c,j,g+s)},
$S:18}
A.y2.prototype={
$1(a){var s=this.a
return s.k(new A.xY(s,this.b,a))},
$S:4}
A.xY.prototype={
$0(){return A.dZ(this.a,this.b,this.c)},
$S:1}
A.xV.prototype={
$0(){var s=this.a
return s.k(new A.xT(s,this.b))},
$S:0}
A.xT.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.h(p.b.a_("Neuer Name der Tabelle "+o+":",o),$async$$0)
case 2:n=b
s=n!=null?3:4
break
case 3:s=5
return A.h(A.dZ(p,o,n),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.xW.prototype={
$0(){var s=this.a
return s.k(new A.xS(s,this.b))},
$S:0}
A.xS.prototype={
$0(){var s=this.b
return A.cg(this.a,s+"_Auswertung",A.e(["source",s],t.N,t.z))},
$S:1}
A.xX.prototype={
$0(){var s=this.a
return s.k(new A.xR(s,this.b))},
$S:0}
A.xR.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:n=p.a
m=p.b
s=3
return A.h(n.b.ao("Die Tabelle "+m+" l\xf6schen?"),$async$$0)
case 3:if(!b){s=1
break}o=n.c
s=o.c!==m?4:5
break
case 4:s=6
return A.h(n.al(new A.a7(o.a,o.b,m)),$async$$0)
case 6:case 5:s=7
return A.h(A.ch(n),$async$$0)
case 7:if(!b){s=1
break}s=10
return A.h(n.I("drop_table",A.e(["region",m],t.N,t.z),new A.xQ(m)),$async$$0)
case 10:s=b!=null?8:9
break
case 8:m=n.c
s=11
return A.h(n.al(new A.a7(m.a,m.b,null)),$async$$0)
case 11:case 9:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.xQ.prototype={
$1(a){t.P.a(a)
return"Tabelle "+this.a+" gel\xf6scht."},
$S:3}
A.y1.prototype={
$0(){var s=this.a
return s.k(new A.xU(s))},
$S:0}
A.xU.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=q.a
s=4
return A.h(A.c1(o),$async$$0)
case 4:s=b?2:3
break
case 2:p=o.c.a
p.toString
s=5
return A.h(A.dX(o,p,A.Ev(o)),$async$$0)
case 5:case 3:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.wN.prototype={
$1(a){var s,r=A.a(a)
A:{s=B.a.E(r,"a table made from others")
if(s){s="Auswertung"
break A}if("an expression of Polars"===r){s="Polars-Ausdruck"
break A}if("rows with formulas or values of their own"===r){s="Zeilen mit eigener Formel"
break A}if("the rows of a view"===r){s="Zeilen einer Ansicht"
break A}s="Formel, die Excel so nicht hat"
break A}return s},
$S:16}
A.xu.prototype={
$0(){var s=this.a
return s.k(new A.xt(s,this.b))},
$S:0}
A.xt.prototype={
$0(){return A.jy(this.a,t.f.a(this.b.b).J(0,t.N,t.z))},
$S:1}
A.xP.prototype={
hZ(a){var s=0,r=A.v(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b
var $async$$1=A.w(function(a0,a1){if(a0===1){o.push(a1)
s=p}for(;;)switch(s){case 0:if(B.a.v(a).length===0){s=1
break}j=t.N
i=A.aY(j)
h=n.a
g=h.x
g=A.G(g==null?null:g.h(0,"stores"))
f=g.length
e=0
for(;e<g.length;g.length===f||(0,A.o)(g),++e)i.t(0,A.a(g[e].h(0,"name")).toLowerCase())
m="Eingef\xfcgt"
for(d=2;i.p(0,m.toLowerCase());++d)m="Eingef\xfcgt "+d
p=4
s=7
return A.h(h.R("new_table",A.e(["store",m,"name","Tabelle1","text",a],j,t.z)),$async$$1)
case 7:l=a1
h.ae("Eingef\xfcgt: "+A.a(J.V(l,"rows"))+" Zeilen, "+A.a(J.V(l,"columns"))+" Spalten. Namen und Typen der Spalten lassen sich an ihren K\xf6pfen \xe4ndern.")
p=2
s=6
break
case 4:p=3
b=o.pop()
k=A.ae(b)
j=h.a7("Das Eingef\xfcgte lie\xdf sich nicht als Tabelle lesen: "+A.a(k),!0)
q=j
s=1
break
s=6
break
case 3:s=2
break
case 6:h.d=!1
s=8
return A.h(h.al(new A.a7(m,B.i,"Tabelle1")),$async$$1)
case 8:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$$1,r)},
$1(a){return this.hZ(a)},
$S:44}
A.xG.prototype={
$1(a){return!B.b.aA(this.a,new A.xF(A.n(a)))},
$S:8}
A.xF.prototype={
$1(a){return J.j(t.P.a(a).h(0,"store"),this.a)},
$S:2}
A.xO.prototype={
$1(a){var s=A.p("\\.(parquet|csv|tsv)$",!0,!1,!1)
return s.b.test(a.toLowerCase())},
$S:8}
A.xI.prototype={
$1(a){return this.a.k(new A.xD(this.b,a))},
$S:4}
A.xD.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.xH.prototype={
$2(a,b){var s=this.a
return s.k(new A.xE(s,a,t.L.a(b)))},
$S:126}
A.xE.prototype={
$0(){return A.dd(this.a,this.b,this.c)},
$S:1}
A.xJ.prototype={
$0(){var s=this.a
return s.k(new A.xC(s))},
$S:0}
A.xC.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=A
n=p
m=A
s=3
return A.h(p.cX("sample"),$async$$0)
case 3:s=2
return A.h(o.dY(n,m.a(b.h(0,"file"))),$async$$0)
case 2:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.xK.prototype={
$0(){var s,r,q,p,o=this,n=null,m=o.a,l=A.n(m.h(0,"name")),k=A.a8(m.h(0,"store"))
m=o.b.h(0,k)
s=J.j(m==null?n:m.h(0,"workbook"),!0)
m=A.c([],t.T)
r=k==null
q=!r
if(q)m.push(o.c.h5(l,new A.a7(k,B.i,n),"Weiterarbeiten, wo man war"))
else m.push(new A.k(l,B.c,n,n))
if(r)p="noch nicht ge\xf6ffnet"
else p=s||o.d.$1(l)?"ge\xf6ffnet":"ge\xf6ffnet, arbeitet ohne die Mappe"
m.push(new A.k(p,B.h,!q||s||o.d.$1(l)?n:"Die Mappe wurde abgel\xf6st: Die Daten mit ihren Formeln sind das Dokument",n))
if(!q||B.a.aB(l.toLowerCase(),".parquet"))m.push(B.I)
else m.push(new A.f("refresh",n,n,B.d,n,"Daten aktualisieren \u2026",new A.xA(o.c,k,l),"Die Datei hat neue Zahlen: Ihre Zeilen kommen in die Tabellen hier. Formeln, Namen und alles, was hier ge\xe4ndert wurde, bleiben",!1,!1,n,n,B.c))
q=r?"\xd6ffnen":"neu einlesen \u2026"
p=r?"open":"reopen"
r=r?n:"Die Datei noch einmal lesen; was hier ge\xe4ndert wurde, wird ersetzt"
m.push(new A.f(p,n,n,B.d,n,q,new A.xB(o.c,k,l),r,!1,!1,n,n,B.c))
return new A.aZ(m,!1)},
$S:33}
A.xA.prototype={
$0(){var s=this.a
return s.k(new A.xw(s,this.b,this.c))},
$S:0}
A.xw.prototype={
$0(){return A.eM(this.a,this.b,this.c)},
$S:1}
A.xB.prototype={
$0(){var s=this.a
return s.k(new A.xv(this.b,s,this.c))},
$S:0}
A.xv.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a==null
if(p)b=p
else{s=4
break}s=5
break
case 4:s=6
return A.h(q.b.b.ao(q.c+" neu einlesen? Was hier seit dem \xd6ffnen ge\xe4ndert wurde, wird durch den Inhalt der Datei ersetzt."),$async$$0)
case 6:case 5:s=b?2:3
break
case 2:s=7
return A.h(A.dY(q.b,q.c),$async$$0)
case 7:case 3:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.xL.prototype={
$0(){var s=this.a
return s.k(new A.xz(s))},
$S:0}
A.xz.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=p.a
s=3
return A.h(o.b.f_(),$async$$0)
case 3:n=b
if(n==null){s=1
break}s=4
return A.h(A.dd(o,n.a,n.b),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.xM.prototype={
$0(){var s=this.b
return s.k(new A.xy(this.a,s))},
$S:0}
A.xy.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=4
return A.h(q.a.a.$0(),$async$$0)
case 4:s=b?2:3
break
case 2:p=q.b
p.ae("In diesem Ordner wird jetzt gearbeitet: Was sich \xe4ndert, wird dort gespeichert.")
s=5
return A.h(p.ab(),$async$$0)
case 5:case 3:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.xN.prototype={
$0(){var s=this.a
return s.k(new A.xx(s))},
$S:0}
A.xx.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:n=p.a
s=3
return A.h(n.b.aG("Name der neuen Tabelle:"),$async$$0)
case 3:m=b
if(m==null||B.a.v(m).length===0){s=1
break}o=B.a.v(m)
s=6
return A.h(A.dX(n,o,"Tabelle1"),$async$$0)
case 6:s=b?4:5
break
case 4:n.d=!1
s=7
return A.h(n.al(new A.a7(o,B.i,null)),$async$$0)
case 7:case 5:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.zq.prototype={
$0(){return A.Kh(this.a)},
$S:0}
A.zi.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
p.RG="inspect"
s=2
return A.h(A.hg(p),$async$$0)
case 2:p.G()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.zb.prototype={
i_(a){var s=0,r=A.v(t.H),q=this,p,o,n,m,l
var $async$$1=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:o=t.N
n=t.z
m=A.x(o,n)
l=q.b
m.j(0,"row",l)
p=q.c
m.j(0,"column",p)
m.u(0,a)
s=2
return A.h(A.bi(q.a,A.e(["set",A.c([m],t.t)],o,n),new A.zc(p,l,a)),$async$$1)
case 2:return A.t(null,r)}})
return A.u($async$$1,r)},
$1(a){return this.i_(t.P.a(a))},
$S:31}
A.zc.prototype={
$1(a){var s
t.P.a(a)
s=this.c
s=J.j(s.h(0,"path"),"")?"":" \u203a "+A.a(s.h(0,"path"))
return"Ge\xe4ndert: "+this.a+", Zeile "+(this.b+1)+s+"."},
$S:3}
A.zd.prototype={
$0(){var s=this.a
return A.b4(s,new A.za(s))},
$S:0}
A.za.prototype={
$0(){var s=A.c([],t.J)
this.a.scB(s)
return s},
$S:0}
A.ze.prototype={
$0(){var s=this.c
return A.b4(s,new A.z9(this.a,this.b,s))},
$S:0}
A.z9.prototype={
$0(){var s=B.b.b4(this.a.a,0,this.b.a+1)
this.c.scB(s)
return s},
$S:0}
A.zf.prototype={
$0(){var s=this
return s.c.k(new A.z8(s.a,s.b,s.d))},
$S:0}
A.z8.prototype={
$0(){var s=A.kf(this.a.a),r=this.b.a
return this.c.$1(A.e(["path",s,"move",A.c([r,r-1],t._)],t.N,t.z))},
$S:1}
A.zg.prototype={
$0(){var s=this
return s.c.k(new A.z7(s.a,s.b,s.d))},
$S:0}
A.z7.prototype={
$0(){return this.c.$1(A.e(["path",A.kf(this.a.a),"remove",this.b.a],t.N,t.z))},
$S:1}
A.zh.prototype={
$0(){return this.b.k(new A.z6(this.a,this.c))},
$S:0}
A.z6.prototype={
$0(){var s,r,q=this.a,p=A.kf(q.a),o=q.b
o=t.j.b(o)?J.at(o):0
s=t.N
r=t.z
return this.b.$1(A.e(["path",p,"insert",o,"value",A.EV(t.f.a(q.c.h(0,"of")).J(0,s,r))],s,r))},
$S:1}
A.zm.prototype={
$0(){var s=this.a
return A.b4(s,new A.zl(s,this.b))},
$S:0}
A.zl.prototype={
$0(){var s=this.b
this.a.scB(s)
return s},
$S:0}
A.zp.prototype={
$1(a){var s=this,r=s.a&&s.b.length===0,q=s.c,p=t.N,o=t.z
return r?q.$1(A.e(["value",a],p,o)):q.$1(A.e(["path",s.d,"value",a],p,o))},
$S:127}
A.zn.prototype={
$1(a){return this.a.k(new A.zk(this.b,a))},
$S:4}
A.zk.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.zo.prototype={
$1(a){var s=this
if(a===s.a)return
s.b.k(new A.zj(s.c,a,s.d))},
$S:4}
A.zj.prototype={
$0(){return this.a.$1(A.Nl(this.b,this.c))},
$S:1}
A.CC.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.zQ.prototype={
$0(){return A.Kp(this.a)},
$S:0}
A.zP.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=!p.f
p.f=o
s=o?2:3
break
case 2:s=4
return A.h(A.zE(p),$async$$0)
case 4:case 3:p.G()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.zL.prototype={
$2(a,b){var s,r,q,p,o,n
t.gi.a(b)
s=this.a
r=s.h(0,a)
if(r!=null)return r
q=this.b
p=A.D(q)
o=A.T(new A.y(q,p.i("A(1)").a(new A.zM(a)),p.i("y<1>")),t.P)
p=A.c([],t.s)
q=o==null?null:o.h(0,"sources")
t.g.a(q)
q=J.X(q==null?B.q:q)
while(q.l())p.push(A.a(q.gq()))
n=p.length===0||b.p(0,a)?0:1+new A.U(p,t.nI.a(new A.zN(this,b,a)),t.iu).aC(0,0,new A.zO(),t.S)
s.j(0,a,n)
return n},
$1(a){return this.$2(a,B.d4)},
$S:128}
A.zM.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.zN.prototype={
$1(a){var s
A.n(a)
s=A.n2(this.b,t.N)
s.t(0,this.c)
return this.a.$2(a,s)},
$S:24}
A.zO.prototype={
$2(a,b){A.I(a)
A.I(b)
return a>b?a:b},
$S:34}
A.zH.prototype={
$2(a,b){var s,r=t.P
r.a(a)
r.a(b)
r=this.a
s=r.h(0,A.a(a.h(0,"name")))
s.toString
r=r.h(0,A.a(b.h(0,"name")))
r.toString
return B.e.a9(s,r)},
$S:130}
A.zI.prototype={
$0(){var s=this.a
return s.k(new A.zF(s,this.b))},
$S:0}
A.zF.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
p.f=!1
s=2
return A.h(p.al(new A.a7(p.c.a,B.i,q.b)),$async$$0)
case 2:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.zG.prototype={
$2(a,b){var s,r,q=this.a,p=q.h(0,a),o=p.a,n=p.b,m=p.c,l=q.h(0,b),k=l.a,j=l.b,i=l.c
if(k>o)return A.c([new A.C(o+210,n+m/2),new A.C(k,j+i/2)],t.fU)
if(k<o)return A.c([new A.C(o,n+m/2),new A.C(k+210,j+i/2)],t.fU)
q=o+210
s=m/2
r=i/2
return A.c([new A.C(q,n+s),new A.C(q+30,(n+j+s+r)/2),new A.C(k+210,j+r)],t.fU)},
$S:131}
A.zJ.prototype={
$2(a,b){A.I(a)
A.I(b)
return a>b?a:b},
$S:34}
A.zK.prototype={
$2(a,b){A.aO(a)
A.aO(b)
return a>b?a:b},
$S:51}
A.A_.prototype={
$1(a){return t.P.a(a).h(0,"logic")!=null},
$S:2}
A.A3.prototype={
$1(a){return J.j(t.P.a(a).h(0,"state"),"kept")},
$S:2}
A.A2.prototype={
$2(a,b){var s,r
t.P.a(a)
t.kd.a(b)
s=A.G(a.h(0,"columns"))
r=A.D(s)
return new A.y(s,r.i("A(1)").a(b),r.i("y<1>")).gm(0)},
$S:133}
A.A0.prototype={
$0(){var s=this.a
return s.k(new A.zZ(s))},
$S:0}
A.zZ.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=p
n=A
m=J
s=2
return A.h(p.R("verify",A.e(["store",p.c.a],t.N,t.z)),$async$$0)
case 2:o.eE=n.n(m.V(b,"text"))
p.G()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.A1.prototype={
$0(){var s=this.a
return s.k(new A.zY(s,this.b))},
$S:0}
A.zY.prototype={
$0(){return A.hi(this.a,A.n(B.b.ga4(A.G(B.b.gC(this.b).h(0,"members"))).h(0,"sheet")))},
$S:1}
A.A5.prototype={
$1(a){return A.G(t.P.a(a).h(0,"columns"))},
$S:134}
A.A6.prototype={
$1(a){return t.P.a(a).h(0,"logic")!=null},
$S:2}
A.A7.prototype={
$1(a){return J.j(t.P.a(a).h(0,"state"),"kept")},
$S:2}
A.A8.prototype={
$2(a,b){var s=t.jA
s.a(a)
return s.a(b).b-a.b},
$S:135}
A.A9.prototype={
$1(a){t.jA.a(a)
return""+a.b+" \xd7 "+a.a},
$S:136}
A.Aa.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"state"),"kept")},
$S:2}
A.zW.prototype={
$0(){var s=this.a
return s.k(new A.zV(s,this.b))},
$S:0}
A.zV.prototype={
$0(){return A.hj(this.a,this.b)},
$S:1}
A.zX.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=this,b="logic",a=null,a0="^\\s*=?\\s*\\(?pl\\.",a1="pl.col(",a2=c.a,a3=A.a8(a2.h(0,b)),a4=A.G(c.b.h(0,"differs")),a5=A.D(a4),a6=A.T(new A.y(a4,a5.i("A(1)").a(new A.zT(a2)),a5.i("y<1>")),t.P),a7=A.G(a2.h(0,"exceptions"))
a4=a3==null
if(!a4){a5=A.p(a0,!0,!1,!1)
s="= "+(a5.b.test(a3)||B.a.p(a3,a1)?a3:A.aV(a3,c.c.ga1(),a,!1,!0))}else s=""
a5=t.T
r=A.c([new A.k(A.n(a2.h(0,"name")),B.c,a,a)],a5)
if(a2.h(0,"cell")!=null)r.push(new A.k(A.a(a2.h(0,"cell")),B.h,a,a))
q=a2.h(0,"dtype")
q=A.a(q==null?"":q)
p=A.c([],a5)
if(c.d&&J.j(a2.h(0,"name"),"sheet"))p.push(new A.k(s,B.V,a,a))
else p.push(new A.au(a,a,a,!1,a,a,s,new A.zU(s,c.c,c.e,a2),"Daten",a,!0,!0,!1))
if(a6!=null){o=A.c([],t.s)
for(n=A.aR(t.j.a(a6.h(0,b)),0,t.z),m=J.X(n.a),l=n.b,n=new A.a6(m,l,A.z(n).i("a6<1>")),k=c.f,j=c.c;n.l();){i=n.c
i=i>=0?new A.C(l+i,m.gq()):A.Z(A.ag())
h=i.a
g=i.b
if(!(h>=0&&h<k.length))return A.i(k,h)
i=A.a(k[h].h(0,"sheet"))
if(g!=null){f=A.a(g)
e=A.p(a0,!0,!1,!1)
d="= "+(e.b.test(f)||B.a.p(f,a1)?A.a(g):A.aV(A.a(g),j.ga1(),a,!1,!0))
f=d}else f="Daten"
o.push(i+": "+f)}p.push(new A.k("nicht in jedem Blatt gleich: "+B.b.B(o," \xb7 "),B.r,a,a))}r=A.c([new A.M(B.y,r,a),new A.k(q,B.c,a,a),new A.M(B.T,p,a)],a5)
if(a4)r.push(B.ej)
else if(J.j(a2.h(0,"state"),"kept")){a4=c.c.y
a4=J.j(a4==null?a:a4.h(0,"pending"),!0)?B.Q:B.h
r.push(new A.k("rechnet \xfcber die Excel-Mappe",a4,A.co(a2.h(0,"why")),a))}else r.push(B.aR)
a4=A.c([],a5)
a2=t.g.a(a2.h(0,"reads"))
a2=J.X(a2==null?B.l:a2)
q=c.c
while(a2.l())a4.push(A.Gc(q,A.a(a2.gq()),a))
r.push(new A.M(B.y,a4,a))
a2=A.c([],a5)
for(a4=A.af(a7,0,A.aD(8,"count",t.S),A.D(a7).c),a5=a4.$ti,a4=new A.S(a4,a4.gm(0),a5.i("S<P.E>")),a5=a5.i("P.E");a4.l();){p=a4.d
if(p==null)p=a5.a(p)
o=A.I(p.h(0,"row"))
if(p.h(0,b)!=null){p=p.h(0,b)
n=A.a(p)
m=A.p(a0,!0,!1,!1)
p="= "+(m.b.test(n)||B.a.p(n,a1)?A.a(p):A.aV(A.a(p),q.ga1(),a,!1,!0))}else p="fester Wert"
a2.push(new A.k("Zeile "+(o+1)+": "+p,B.c,a,a))}a4=a7.length
if(a4>8)a2.push(new A.k("\u2026 und "+(a4-8)+" weitere",B.c,a,a))
r.push(new A.M(B.T,a2,a))
return new A.aZ(r,!1)},
$S:33}
A.zT.prototype={
$1(a){return J.j(t.P.a(a).h(0,"column"),this.a.h(0,"name"))},
$S:2}
A.zU.prototype={
$1(a){var s,r=this
if(a===r.a)s=null
else{s=r.b
s=s.k(new A.zS(s,r.c,r.d,a))}return s},
$S:4}
A.zS.prototype={
$0(){var s=this
return A.c2(s.a,s.b,A.n(s.c.h(0,"name")),s.d)},
$S:1}
A.A4.prototype={
$1(a){t.P.a(a)
return"\xbb"+this.a+"\xab hei\xdft jetzt \xbb"+this.b+"\xab."},
$S:3}
A.zR.prototype={
$1(a){return"Blatt \xbb"+this.a+"\xab angelegt: "+J.bE(t.j.a(t.P.a(a).h(0,"regions")),", ")+"."},
$S:3}
A.Ah.prototype={
$0(){var s=this.a
return s.k(new A.Ag(s))},
$S:0}
A.Ag.prototype={
$0(){return A.hq(this.a,!1)},
$S:1}
A.Ap.prototype={
$2(a,b){var s=this.a,r=A.D(s)
return new A.y(s,r.i("A(1)").a(new A.Aq(a,b)),r.i("y<1>")).gm(0)},
$S:137}
A.Aq.prototype={
$1(a){return J.j(t.P.a(a).h(0,this.a),this.b)},
$S:2}
A.Ai.prototype={
$1(a){return J.j(t.P.a(a).h(0,"region"),this.a.c.c)},
$S:2}
A.Aj.prototype={
$1(a){t.P.a(a)
return A.a(a.h(0,"region"))+"/"+A.a(a.h(0,"name"))===this.a},
$S:2}
A.Ak.prototype={
$0(){var s=this.a
return s.k(new A.Af(s,this.b))},
$S:0}
A.Af.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=q.a
n=o
s=2
return A.h(o.R("check_port",A.e(["store",o.c.a],t.N,t.z)),$async$$0)
case 2:n.sbb(b)
p=q.b
o.ae("Gepr\xfcft: "+(J.j(p.$2("state","differs"),0)?"keine Abweichung":A.a(p.$2("state","differs"))+" weichen ab")+".")
o.G()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.Al.prototype={
$0(){var s=this.b
return this.a.b.b7(A.e(["file",s.h(0,"folder"),"url",s.h(0,"url")],t.N,t.z))},
$S:0}
A.Am.prototype={
$0(){var s=this.a
return s.k(new A.Ae(s))},
$S:0}
A.Ae.prototype={
$0(){return A.hq(this.a,!0)},
$S:1}
A.An.prototype={
$0(){var s=this.a
s.bA=!s.bA
s.G()},
$S:0}
A.Ao.prototype={
$0(){var s=this.a,r=this.b
s.eF=A.a(r.h(0,"region"))+"/"+A.a(r.h(0,"name"))
s.G()},
$S:0}
A.Ay.prototype={
$1(a){t.P.a(a)
return this.a},
$S:3}
A.Au.prototype={
i0(a,b){var s=0,r=A.v(t.H),q=this,p
var $async$$2=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:p=q.a
p.x1=null
s=2
return A.h(A.jX(p,a,b),$async$$2)
case 2:return A.t(null,r)}})
return A.u($async$$2,r)},
$2(a,b){return this.i0(t.p.a(a),b)},
$S:138}
A.Av.prototype={
$0(){var s=this.b
return s.k(new A.At(this.a,s))},
$S:0}
A.At.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.b
p.x1=q.a.b
s=2
return A.h(A.hr(p),$async$$0)
case 2:p.G()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.Aw.prototype={
$0(){var s=this
return s.b.k(new A.As(s.a,s.c,s.d))},
$S:0}
A.As.prototype={
$0(){var s,r=this.c,q=this.a,p=A.D(r).c,o=A.R(A.af(r,0,A.aD(q.b-1,"count",t.S),p),t.P)
o.push(q.a)
s=q.b-1
if(!(s>=0&&s<r.length))return A.i(r,s)
o.push(r[s])
B.b.u(o,A.af(r,q.b+1,null,p))
return this.b.$2(o,"Schritt "+(q.b+1)+" eine Stelle nach oben.")},
$S:1}
A.Ax.prototype={
$0(){var s=this
return s.b.k(new A.Ar(s.a,s.c,s.d))},
$S:0}
A.Ar.prototype={
$0(){var s=this.c,r=this.a,q=A.D(s).c,p=A.R(A.af(s,0,A.aD(r.b,"count",t.S),q),t.P)
B.b.u(p,A.af(s,r.b+1,null,q))
return this.b.$2(p,"Schritt \xbb"+A.F6(r.a)+"\xab entfernt.")},
$S:1}
A.AL.prototype={
i1(a,b){var s=0,r=A.v(t.H),q=this,p,o,n,m,l
var $async$$2=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:l=q.a
l.x1=null
p=q.b
o=q.c+1
n=A.D(p).c
m=A.R(A.af(p,0,A.aD(o,"count",t.S),n),t.P)
m.push(a)
B.b.u(m,A.af(p,o,null,n))
s=2
return A.h(A.jX(l,m,b),$async$$2)
case 2:return A.t(null,r)}})
return A.u($async$$2,r)},
$2(a,b){return this.i1(t.P.a(a),b)},
$S:30}
A.AM.prototype={
$2(a,b){var s=0,r=A.v(t.u),q,p=this,o,n
var $async$$2=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:s=3
return A.h(p.a.b.a_(a,b),$async$$2)
case 3:o=d
n=o==null?null:J.dn(o)
q=n==null||n.length===0?null:n
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$$2,r)},
$1(a){return this.$2(a,"")},
$S:139}
A.B_.prototype={
$1(a){var s,r,q,p,o=A.c([],t.s)
for(s=a.split(","),r=s.length,q=0;q<r;++q){p=B.a.v(s[q])
if(p.length!==0)o.push(p)}return o},
$S:52}
A.AN.prototype={
$0(){var s=this
return s.a.k(new A.AC(s.b,s.c,s.d))},
$S:0}
A.AC.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.$1("Zeilen behalten, f\xfcr die gilt (z. B. \xbbmenge > 2 und region = Nord\xab oder pl.\u2026):"),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.h(q.b.$2(A.e(["op","filter","when",B.a.E(p,"pl.")?p:A.Hh(p,q.c),"text",p],t.N,t.z),"Gefiltert: "+p+"."),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.AO.prototype={
$0(){return this.a.k(new A.AK(this.b,this.c))},
$S:0}
A.AK.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.$1('Neue Spalte: Name = Ausdruck von Polars (z. B. netto = pl.col("betrag") / 1.19):'),$async$$0)
case 2:p=b
o=p==null
n=o?null:B.a.aq(p,"=")
if(n==null)n=-1
s=!o&&n>0?3:4
break
case 3:o=B.a.v(B.a.A(p,0,n))
s=5
return A.h(q.b.$2(A.e(["op","add","name",o,"expr",B.a.v(B.a.M(p,n+1))],t.N,t.z),"Spalte "+o+" hinzugef\xfcgt."),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.AP.prototype={
$0(){var s=this
return s.a.k(new A.AJ(s.b,s.c,s.d,s.e))},
$S:0}
A.AJ.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.$2("Diese Spalten behalten (mit Komma getrennt):",B.b.B(q.b,", ")),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.h(q.c.$2(A.e(["op","select","columns",q.d.$1(p)],t.N,t.z),"Spalten gew\xe4hlt: "+p+"."),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.AS.prototype={
$0(){var s=this
return s.a.k(new A.AI(s.b,s.c,s.d))},
$S:0}
A.AI.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.$1("Diese Spalten entfernen (mit Komma getrennt):"),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.h(q.b.$2(A.e(["op","drop","columns",q.c.$1(p)],t.N,t.z),"Spalten entfernt: "+p+"."),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.AT.prototype={
$0(){var s=this
return s.a.k(new A.AH(s.b,s.c,s.d))},
$S:0}
A.AH.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=3
return A.h(p.a.$1("Umbenennen: alt = neu (mehrere mit Komma):"),$async$$0)
case 3:i=b
if(i==null){s=1
break}o=t.N
n=A.x(o,o)
for(m=p.b.$1(i),l=m.length,k=0;k<m.length;m.length===l||(0,A.o)(m),++k){j=m[k]
if(B.a.p(j,"="))n.j(0,B.a.v(B.b.gC(j.split("="))),B.a.v(B.b.ga4(j.split("="))))}s=n.a!==0?4:5
break
case 4:s=6
return A.h(p.c.$2(A.e(["op","rename","columns",n],o,t.z),"Umbenannt: "+i+"."),$async$$0)
case 6:case 5:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.AU.prototype={
$0(){return this.a.k(new A.AG(this.b,this.c))},
$S:0}
A.AG.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=3
return A.h(p.a.$1("Sortieren nach (Spalte, \xbbabsteigend\xab dahinter f\xfcr gro\xdf nach klein):"),$async$$0)
case 3:m=b
if(m==null){s=1
break}o=B.a.aB(m.toLowerCase(),"absteigend")
n=t.N
s=4
return A.h(p.b.$2(A.e(["op","sort","by",A.c([A.e(["column",B.a.v(B.a.X(m,A.p("\\s*absteigend$",!1,!1,!1),"")),"desc",o],n,t.K)],t.ic)],n,t.z),"Sortiert: "+m+"."),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.AV.prototype={
$0(){var s=this
return s.a.k(new A.AF(s.b,s.c,s.d))},
$S:0}
A.AF.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.$1("Gruppieren nach (Spalten mit Komma); dazu je Gruppe die Anzahl:"),$async$$0)
case 2:o=b
s=o!=null?3:4
break
case 3:p=t.N
s=5
return A.h(q.b.$2(A.e(["op","group","by",q.c.$1(o),"values",A.c([A.e(["name","Anzahl","how","count"],p,p)],t.r)],p,t.z),"Gruppiert nach "+o+"."),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.AW.prototype={
$0(){var s=this,r=s.a
return r.k(new A.AE(s.b,r,s.c,s.d))},
$S:0}
A.AE.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:g=p.a
f=[]
for(o=p.b,n=o.ga6(),m=n.length,l=0;l<n.length;n.length===m||(0,A.o)(n),++l){k=n[l]
if(!J.j(k.h(0,"name"),o.c.c))f.push(k.h(0,"name"))}s=3
return A.h(g.$1("Verbinden mit welcher Tabelle? ("+B.b.B(f,", ")+")"),$async$$0)
case 3:j=b
if(j==null){s=1
break}s=4
return A.h(g.$1("\xdcber welche Spalten? eigene = ihre (z. B. kunde = id):"),$async$$0)
case 4:i=b
g=A.c([],t.E)
f=i==null?"":i
f=p.c.$1(f)
o=f.length
n=t.s
l=0
for(;l<f.length;f.length===o||(0,A.o)(f),++l){h=f[l]
g.push(B.a.p(h,"=")?A.c([B.a.v(B.b.gC(h.split("="))),B.a.v(B.b.ga4(h.split("=")))],n):A.c([h,h],n))}s=g.length!==0?5:6
break
case 5:s=7
return A.h(p.d.$2(A.e(["op","join","table",j,"on",g],t.N,t.z),"Verbunden mit "+j+"."),$async$$0)
case 7:case 6:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.AX.prototype={
$1(a){var s=t.P,r=s.a(a).h(0,"name")
s=A.T(this.a,s)
return J.j(r,s==null?null:J.V(s,"table"))},
$S:2}
A.AY.prototype={
$0(){return this.a.k(new A.AD(this.b,this.c))},
$S:0}
A.AD.prototype={
$0(){var s=this.b
return this.a.$2(A.e(["op","join","relation",s.h(0,"name")],t.N,t.z),"Verbunden mit "+A.a(s.h(0,"table"))+" \xfcber "+A.a(s.h(0,"name"))+".")},
$S:1}
A.AZ.prototype={
$0(){var s=this
return s.a.k(new A.AB(s.b,s.c,s.d))},
$S:0}
A.AB.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.$1("Zeilen welcher Tabellen anf\xfcgen? (mit Komma getrennt)"),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.h(q.b.$2(A.e(["op","concat","tables",q.c.$1(p)],t.N,t.z),"Angef\xfcgt: "+p+"."),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.AQ.prototype={
$0(){return this.a.k(new A.AA(this.b,this.c))},
$S:0}
A.AA.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.$2("Wie viele Zeilen behalten?","10"),$async$$0)
case 2:p=b
o=A.dL(p==null?"":p,null)
s=o!=null&&o>0?3:4
break
case 3:s=5
return A.h(q.b.$2(A.e(["op","head","n",o],t.N,t.z),"Erste "+A.a(o)+" Zeilen."),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.AR.prototype={
$0(){return this.a.k(new A.Az(this.b))},
$S:0}
A.Az.prototype={
$0(){return this.a.$2(A.e(["op","unique"],t.N,t.z),"Doppelte Zeilen entfernt.")},
$S:1}
A.DI.prototype={
$1(a){var s=this.a,r=A.D(s)
return A.T(new A.y(s,r.i("A(1)").a(new A.DJ(a)),r.i("y<1>")),t.P)},
$S:42}
A.DJ.prototype={
$1(a){return J.j(t.P.a(a).h(0,"op"),this.a)},
$S:2}
A.DY.prototype={
$1(a){var s,r,q,p,o=A.c([],t.s)
t.g.a(a)
s=J.X(a==null?B.q:a)
r=t.f
while(s.l()){q=s.gq()
if(r.b(q)){p=q.h(0,"column")
p=A.a(p==null?q.h(0,"name"):p)}else p=A.a(q)
o.push(p)}return B.b.B(o,", ")},
$S:16}
A.BW.prototype={
$1(a){return t.q.a(a).f.length!==0},
$S:66}
A.CF.prototype={
$1(a){return t.O.a(a).a===this.a.a.b},
$S:29}
A.CH.prototype={
$2(a,b){var s=null,r=this.a.a.r.$2(a,b)
return new A.bb(r.a,r.b,r.c,s,r.e,r.f,s,s,s)},
$S:28}
A.CG.prototype={
$2(a,b){var s,r,q
A.I(a)
A.I(b)
s=A.c([],t.h)
for(r=J.X(this.a.a.d.$2(a,b));r.l();){q=A.k9(r.gq())
if(q!=null)s.push(q)}return s},
$S:46}
A.Bj.prototype={
$1(a){var s
t.P.a(a)
s=t.j
return J.bE(s.a(a.h(0,"columns")),", ")+" \u2192 "+A.a(a.h(0,"table"))+"["+J.bE(s.a(a.h(0,"to")),", ")+"]"},
$S:3}
A.Bf.prototype={
$1(a){var s,r,q,p,o=A.c([],t.s)
for(s=a.split(","),r=s.length,q=0;q<r;++q){p=B.a.v(s[q])
if(p.length!==0)o.push(p)}s=this.a
s.k(new A.Bd(s,this.b,o))},
$S:4}
A.Bd.prototype={
$0(){var s=this.b,r=this.c
return this.a.I("set_key",A.e(["region",s,"columns",r],t.N,t.z),new A.B9(r,s))},
$S:6}
A.B9.prototype={
$1(a){var s,r
t.P.a(a)
s=this.a
r=this.b
return s.length===0?"Tabelle "+r+" ohne Schl\xfcssel.":"Schl\xfcssel von "+r+": "+B.b.B(s,", ")+"."},
$S:3}
A.Bg.prototype={
$0(){var s=this.a
return s.k(new A.Bc(s,this.b,this.c))},
$S:0}
A.Bc.prototype={
$0(){var s=this.c
return this.a.I("drop_relation",A.e(["region",this.b,"name",s.h(0,"name")],t.N,t.z),new A.B8(s))},
$S:6}
A.B8.prototype={
$1(a){t.P.a(a)
return"Beziehung "+A.a(this.a.h(0,"name"))+" entfernt."},
$S:3}
A.Bh.prototype={
$0(){var s=this.a
return s.k(new A.Bb(s,this.b))},
$S:0}
A.Bb.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f,e
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:i=p.a
h=i.b
g=p.b
s=3
return A.h(h.aG("Neue Beziehung: welche Spalte(n) von "+g+"?"),$async$$0)
case 3:f=b
e=f==null?null:J.dn(f)
if(e==null||e.length===0){s=1
break}f=[]
for(o=i.ga6(),n=o.length,m=0;m<o.length;o.length===n||(0,A.o)(o),++m){l=o[m]
if(!J.j(l.h(0,"name"),g)&&J.j(l.h(0,"kind"),"table"))f.push(l.h(0,"name"))}s=4
return A.h(h.aG("Zu welcher Tabelle? ("+B.b.B(f,", ")+")"),$async$$0)
case 4:f=b
k=f==null?null:J.dn(f)
if(k==null||k.length===0){s=1
break}s=5
return A.h(h.aG("Welche Spalte(n) von "+k+"? (leer: ihr Schl\xfcssel)"),$async$$0)
case 5:h=b
j=h==null?null:J.dn(h)
if(j==null)j=""
h=new A.Be()
f=t.N
o=A.x(f,t.K)
o.j(0,"columns",h.$1(e))
o.j(0,"table",k)
if(j.length!==0)o.j(0,"to",h.$1(j))
s=6
return A.h(i.I("set_relation",A.e(["region",g,"relation",o],f,t.z),new A.B7(g,k)),$async$$0)
case 6:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.Be.prototype={
$1(a){var s,r,q,p,o=A.c([],t.s)
for(s=a.split(","),r=s.length,q=0;q<r;++q){p=B.a.v(s[q])
if(p.length!==0)o.push(p)}return o},
$S:52}
A.B7.prototype={
$1(a){t.P.a(a)
return"Beziehung von "+this.a+" zu "+this.b+" angelegt."},
$S:3}
A.Bi.prototype={
$0(){var s=this.a
return s.k(new A.Ba(s,this.b,this.c))},
$S:0}
A.Ba.prototype={
$0(){var s=this.c
return this.a.I("set_relation",A.e(["region",this.b,"relation",s],t.N,t.z),new A.B6(s))},
$S:6}
A.B6.prototype={
$1(a){t.P.a(a)
return"Beziehung "+A.a(this.a.h(0,"name"))+" angelegt."},
$S:3}
A.B3.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.h(0,"table"))},
$S:2}
A.B4.prototype={
$0(){var s=this,r=s.a
return r.k(new A.B2(r,s.b,s.c,s.d))},
$S:0}
A.B2.prototype={
$0(){var s=this,r="name",q=s.c,p=s.d
return s.a.I("lookup_column",A.e(["region",s.b.h(0,r),"relation",q.h(0,r),"column",p.h(0,r)],t.N,t.z),new A.B1(p,q))},
$S:6}
A.B1.prototype={
$1(a){t.P.a(a)
return"Spalte "+A.a(this.a.h(0,"name"))+" aus "+A.a(this.b.h(0,"table"))+" geholt."},
$S:3}
A.dC.prototype={
n(a){return this.a},
$iaQ:1}
A.ed.prototype={
gdM(){return null},
eP(a,b){return this.kn(a,t.L.a(b))},
kn(a,b){var s=0,r=A.v(t.y),q
var $async$eP=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:q=!1
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$eP,r)},
ghD(){return null}}
A.iq.prototype={
$2(a,b){return this.hS(A.n(a),t.P.a(b))},
$1(a){return this.$2(a,B.D)},
hS(a,b){var s=0,r=A.v(t.P),q,p=this,o,n,m
var $async$$2=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:s=3
return A.h(p.c.cg("POST",p.a.bc("api/"+p.b+"/"+a),null,B.n.aP(b,null),null),$async$$2)
case 3:o=d
n=B.n.bj(B.u.cq(o.w),null)
m=o.b
if(m!==200)throw A.l(A.Ed(t.f.b(n)?A.a(n.h(0,"error")):"HTTP "+m))
q=t.P.a(n)
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$$2,r)},
gdM(){return new A.mO(this)}}
A.mO.prototype={
$2(a,b){return this.hT(a,t.L.a(b))},
hT(a,b){var s=0,r=A.v(t.H),q=this,p,o
var $async$$2=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.h(p.c.cg("PUT",p.a.bc("files/"+p.b+"/"+A.EK(2,a,B.u,!1)),null,b,null),$async$$2)
case 2:o=d
if(o.b!==200)throw A.l(A.Ed(A.MH(A.Lg(o.e)).cq(o.w)))
return A.t(null,r)}})
return A.u($async$$2,r)},
$S:53}
A.i6.prototype={}
A.fg.prototype={}
A.ds.prototype={}
A.E_.prototype={
$1(a){return A.aO(a)*this.a},
$S:70}
A.E0.prototype={
$1(a){return A.aO(a)>=this.a},
$S:55}
A.DX.prototype={
$1(a){return isFinite(A.aO(a))},
$S:55}
A.D1.prototype={
$1(a){var s=this.a,r=this.b
return s.a-(a-B.b.gC(r))/(B.b.ga4(r)-B.b.gC(r))*(s.a-s.b)},
$S:70}
A.D0.prototype={
$1(a){return a.length>14?B.a.A(a,0,13)+"\u2026":a},
$S:9}
A.D2.prototype={
$1(a){var s=t.gL
return new A.U(B.bP,s.a(new A.D3(s.a(a))),t.gQ).dz(0)},
$S:144}
A.D3.prototype={
$1(a){var s
A.n(a)
s=this.a
return".xc-f-"+a+"{fill:"+A.a(s.$1(a))+"}.xc-s-"+a+"{stroke:"+A.a(s.$1(a))+"}"},
$S:9}
A.D4.prototype={
$1(a){var s=B.a1.h(0,a)
s.toString
return s},
$S:9}
A.D5.prototype={
$1(a){var s=B.a2.h(0,a)
s.toString
return s},
$S:9}
A.D6.prototype={
$1(a){return"var(--"+a+")"},
$S:9}
A.D7.prototype={
$1(a){var s=B.a2.h(0,a)
s.toString
return s},
$S:9}
A.D8.prototype={
$1(a){var s=B.a1.h(0,a)
s.toString
return s},
$S:9}
A.D9.prototype={
$1(a){t.aL.a(a)
return B.f.ak(a.a,1)+","+B.f.ak(a.b,1)},
$S:56}
A.i7.prototype={
f3(a,b){var s,r
t.P.a(b)
s=++this.f
r=new A.a_($.Y,t.dL)
this.r.j(0,s,new A.aI(r,t.du))
this.a.$1(A.e(["jsonrpc","2.0","id",s,"method",a,"params",b],t.N,t.z))
return r},
hC(a,b){return this.a.$1(A.e(["jsonrpc","2.0","method",a,"params",t.P.a(b)],t.N,t.z))},
kE(a){return this.hC(a,B.D)},
dg(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$dg=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=t.N
o=t.z
m=t.Y
s=2
return A.h(q.f3("ui/initialize",A.e(["protocolVersion","2026-01-26","appInfo",A.e(["name","excelinator","version","0.1.0"],p,p),"appCapabilities",A.e(["availableDisplayModes",A.c(["inline","fullscreen"],t.s)],p,t.a)],p,o)),$async$dg)
case 2:n=m.a(b.h(0,"hostContext"))
n=n==null?null:n.J(0,p,o)
q.b=n==null?A.x(p,o):n
q.kE("ui/notifications/initialized")
return A.t(null,r)}})
return A.u($async$dg,r)},
$2(a,b){return this.hR(A.n(a),t.P.a(b))},
$1(a){return this.$2(a,B.D)},
hR(a,b){var s=0,r=A.v(t.P),q,p=this,o,n,m,l,k,j
var $async$$2=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:k=t.N
s=3
return A.h(p.f3("tools/call",A.e(["name","app_call","arguments",A.e(["op",a,"args",b],k,t.K)],k,t.z)),$async$$2)
case 3:j=d
k=A.c([],t.s)
o=t.g.a(j.h(0,"content"))
o=J.X(o==null?B.l:o)
n=t.f
while(o.l()){m=n.a(o.gq()).h(0,"text")
k.push(A.a(m==null?"":m))}l=B.b.dz(k)
if(J.j(j.h(0,"isError"),!0))throw A.l(A.Ed(l))
q=t.P.a(B.n.bj(l,null))
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$$2,r)},
skI(a){this.c=t.aT.a(a)},
skH(a){this.d=t.Z.a(a)},
skK(a){this.e=t.Z.a(a)},
bs(a){return this.a.$1(a)}}
A.bu.prototype={
b5(){return"GridKey."+this.b}}
A.mr.prototype={
gbW(){var s,r,q,p,o,n=this.x
if(n==null)n=this.w
s=n.a
r=this.w
q=r.a
p=s<q?s:q
s=s>q?s:q
q=n.b
r=r.b
o=q<r?q:r
return new A.ck([p,s,o,q>r?q:r])},
i6(a,b){var s=this,r=s.a
a=B.e.au(a,0,r>0?r-1:0)
if(a===s.f&&b===s.r)return
s.f=a
s.r=b
s.e.$0()},
kt(a,b,c){var s,r,q,p,o,n,m,l,k=this,j=k.a
if(j<=0||k.b<=0)return
s=k.w
r=s.a
q=s.b
p=k.r
o=p>2?p-1:1;--j
n=j-k.c
m=k.b-1-k.d
A:{if(B.aq===a){r=b?0:r-1
break A}if(B.ar===a||B.a9===a){r=b?n:r+1
break A}if(B.as===a){q=b?0:q-1
break A}if(B.at===a||B.Z===a){q=b?m:q+1
break A}if(B.au===a){r-=o
break A}if(B.av===a){r+=o
break A}if(B.aw===a){if(b)r=0
q=0
break A}if(B.ax===a){if(b)r=n
q=m}}j=B.e.au(r,0,j)
p=B.e.au(q,0,k.b-1)
l=c&&a!==B.Z&&a!==B.a9
k.fT(new A.C(j,p),l)},
fT(a,b){var s,r,q,p=this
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
A.Dd.prototype={
$1(a){return":root{"+t.je.a(a).gag().b0(0,new A.De(),t.N).B(0,";")+"}"},
$S:146}
A.De.prototype={
$1(a){t.gc.a(a)
return"--"+a.a+":"+a.b},
$S:58}
A.j_.prototype={}
A.dI.prototype={}
A.ah.prototype={}
A.cb.prototype={
b5(){return"Lay."+this.b}}
A.M.prototype={}
A.aK.prototype={
b5(){return"Tone."+this.b}}
A.k.prototype={}
A.ep.prototype={}
A.fq.prototype={}
A.bR.prototype={
b5(){return"ChartKind."+this.b}}
A.eg.prototype={}
A.fk.prototype={}
A.ig.prototype={}
A.fl.prototype={}
A.f.prototype={}
A.dN.prototype={
gjV(){var s=this.a,r=A.D(s),q=t.ge
r=A.T(new A.y(s,r.i("A(1)").a(new A.nn(this)),r.i("y<1>")),q)
return r==null?A.T(s,q):r},
gjK(){var s,r,q,p,o,n,m=A.c([],t.T)
for(s=this.a,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q)for(p=s[q].b,o=p.length,n=0;n<p.length;p.length===o||(0,A.o)(p),++n)B.b.u(m,p[n].b)
return m}}
A.nn.prototype={
$1(a){return t.ge.a(a).a===this.a.b},
$S:57}
A.aS.prototype={}
A.ai.prototype={}
A.au.prototype={}
A.cG.prototype={}
A.bI.prototype={}
A.bg.prototype={}
A.aZ.prototype={}
A.cx.prototype={
b5(){return"Ground."+this.b}}
A.dv.prototype={}
A.bT.prototype={}
A.d6.prototype={}
A.m8.prototype={}
A.bb.prototype={}
A.fQ.prototype={}
A.dO.prototype={}
A.iA.prototype={}
A.DS.prototype={
$2(a,b){t.lX.a(b)
return b.length===0?null:new A.cG(a,b)},
$S:148}
A.DN.prototype={
$1(a){A.n(a)
return new A.as(a,a+this.a,"Spalte")},
$S:36}
A.DO.prototype={
$1(a){return B.a.E(A.n(a),"pl.")===B.a.E(this.a,"pl.")},
$S:8}
A.DP.prototype={
$1(a){var s
A.n(a)
s=B.a.E(a,"pl.")?"Polars":"Methode"
return new A.as(a,a+"(",s)},
$S:36}
A.DQ.prototype={
$1(a){var s
A.n(a)
s=this.a.b
if(1>=s.length)return A.i(s,1)
return a.toLowerCase()===s[1].toLowerCase()},
$S:8}
A.DR.prototype={
$1(a){var s
A.n(a)
s=this.a
s=s==null?"Spalte":"Spalte von "+s
return new A.as(a,a+"]",s)},
$S:36}
A.Da.prototype={
$1(a){return A.n(a).toLowerCase()===this.a},
$S:8}
A.Db.prototype={
$1(a){return B.a.E(A.n(a).toLowerCase(),this.a)},
$S:8}
A.DV.prototype={
$2(a,b){A.a8(a)
A.n(b)
return a==null||b.length>a.length?b:a},
$S:150}
A.C3.prototype={
$1(a){return"\x01"},
$S:13}
A.C4.prototype={
$1(a){var s=this.b,r=this.a.a++
if(!(r<s.length))return A.i(s,r)
return s[r]},
$S:13}
A.CI.prototype={
$1(a){return B.a.bo(B.e.n(A.bJ(a)),4,"0")+"-"+B.a.bo(B.e.n(A.cF(a)),2,"0")+"-"+B.a.bo(B.e.n(A.fI(a)),2,"0")},
$S:151}
A.DT.prototype={
$1(a){var s=new A.bS(a)
return s.aC(s,0,new A.DU(),t.S)-1},
$S:24}
A.DU.prototype={
$2(a,b){return A.I(a)*26+A.I(b)-64},
$S:34}
A.bH.prototype={
b5(){return"Level."+this.b}}
A.a7.prototype={
gdv(){var s=this.a,r=A.c([s],t.o)
s=s!=null
if(s)r.push(this.b.b)
if(s)r.push(this.c)
s=t.ia
return"#/"+A.fz(new A.dJ(r,s),s.i("b(q.E)").a(A.MA()),s.i("q.E"),t.N).B(0,"/")},
P(a,b){if(b==null)return!1
return b instanceof A.a7&&b.a==this.a&&b.b===this.b&&b.c==this.c},
gN(a){return A.cE(this.a,this.b,this.c,B.p)},
n(a){return this.gdv()}}
A.ng.prototype={
$1(a){var s=this.a,r=s.length
if(r>a&&s[a].length!==0){if(!(a<r))return A.i(s,a)
s=s[a]}else s=null
return s},
$S:50}
A.nh.prototype={
$1(a){return t.nB.a(a).b===this.a.$1(1)},
$S:59}
A.E2.prototype={
$1(a){return t.O.a(a).a===this.a},
$S:29}
A.Do.prototype={
$1(a){var s
A.n(a)
s=this.a.b
if(1>=s.length)return A.i(s,1)
s=s[1]
s.toString
return a.toLowerCase()===B.a.v(s).toLowerCase()},
$S:8}
A.Dp.prototype={
$1(a){return"("+A.n(a)+")"},
$S:9}
A.Ca.prototype={
$1(a){return B.a.aT('"',a.h(0,0).length)},
$S:13}
A.Cb.prototype={
$1(a){return!0},
$S:60}
A.Cc.prototype={
$1(a){return A.n(a).length===0},
$S:8}
A.Cd.prototype={
$1(a){var s
if(this.a.p(0,a))s=this.b||this.c.p(0,a)
else s=!1
return s},
$S:60}
A.Cm.prototype={
$1(a){return B.a.aT('"',a.h(0,0).length)},
$S:13}
A.Cl.prototype={
$1(a){var s=A.p("[A-Za-z0-9_.$\xc4\xd6\xdc\xe4\xf6\xfc\xdf]",!0,!1,!1)
return s.b.test(a)},
$S:8}
A.Du.prototype={
$1(a){return B.a.bo(B.e.n(a),2,"0")},
$S:27}
A.Ds.prototype={
$1(a){return A.n(a)==="0"},
$S:8}
A.Dt.prototype={
$1(a){return A.n(a)==="#"},
$S:8}
A.Dv.prototype={
$1(a){var s,r,q,p,o,n,m=A.c([],t.s)
for(s=A.p('"([^"]*)"|([\u20ac$\xa3\xa5])',!0,!1,!1).aW(0,a),s=new A.cT(s.a,s.b,s.c),r=t.F;s.l();){q=s.d
p=(q==null?r.a(q):q).b
o=p.length
if(1>=o)return A.i(p,1)
n=p[1]
if(n==null){if(2>=o)return A.i(p,2)
p=p[2]
p.toString}else p=n
m.push(p)}return B.a.v(B.b.dz(m))},
$S:9}
A.D_.prototype={
$0(){var s=this.a,r=s.a,q=s.b.a
B.b.t(r,q.charCodeAt(0)==0?q:q)
s.b=new A.ar("")
s.c=!1},
$S:0}
A.nL.prototype={
$1(a){var s=B.b.gC(t.a.a(a))
if(s.length===0)s="Jemand anderes"
else if(s==="Agent")s="Der Agent"
return"Nicht ge\xe4ndert: "+s+" hat inzwischen etwas ge\xe4ndert. Die Anzeige ist jetzt auf dem neuen Stand; bitte die \xc4nderung noch einmal machen."},
$S:7}
A.nM.prototype={
$1(a){var s
t.a.a(a)
if(B.b.gC(a)==="another program")s="Ein anderes Programm"
else{s=B.b.gC(a)
if(s.length===0)s="Jemand anderes"
else if(s==="Agent")s="Der Agent"}if(1>=a.length)return A.i(a,1)
return"Nicht ge\xe4ndert: "+s+" arbeitet gerade an diesen Daten (seit "+a[1]+" s). Bitte gleich noch einmal versuchen."},
$S:7}
A.nN.prototype={
$1(a){return"Nicht ge\xe4ndert: In diesen Ordner l\xe4sst sich nicht schreiben ("+B.b.gC(t.a.a(a))+")."},
$S:7}
A.nY.prototype={
$1(a){t.a.a(a)
return"Nicht ge\xe4ndert: Dieser Ordner ist in einem anderen Reiter des Browsers offen und wird dort ge\xe4ndert. Hier l\xe4sst er sich nur ansehen; \xe4ndern Sie ihn im anderen Reiter."},
$S:7}
A.o3.prototype={
$1(a){t.a.a(a)
return"Das geht nur ohne die Mappe: Welche Tabellen und Spalten es gibt, bestimmt die Mappe. In der Mappe \xe4ndern, oder \xbbOhne Mappe weiter \u2026\xab."},
$S:7}
A.o4.prototype={
$1(a){return"Es gibt keine Tabelle \xbb"+B.b.gC(t.a.a(a))+"\xab."},
$S:7}
A.o5.prototype={
$1(a){var s
t.a.a(a)
s=B.b.gC(a)
if(1>=a.length)return A.i(a,1)
return"\xbb"+s+"\xab hat keine Spalte \xbb"+a[1]+"\xab."},
$S:7}
A.o6.prototype={
$1(a){return"Es gibt schon eine Tabelle \xbb"+B.b.gC(t.a.a(a))+"\xab."},
$S:7}
A.o7.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+"\xab kann kein Name einer Tabelle sein: Buchstaben, Ziffern und _, vorn keine Ziffer (Formeln schreiben ihn so)."},
$S:7}
A.o8.prototype={
$1(a){var s
t.a.a(a)
s=B.b.gC(a)
if(1>=a.length)return A.i(a,1)
return s+" ist nicht gebaut wie die Daten hier: "+A.Jj(a[1])+". Nichts wurde ge\xe4ndert."},
$S:7}
A.o9.prototype={
$1(a){return B.b.gC(t.a.a(a))+" ist nicht als UTF-8 gespeichert: in Excel als \xbbCSV UTF-8\xab speichern."},
$S:7}
A.nO.prototype={
$1(a){return"Die Formel liest Zellen nach ihrer Adresse ("+B.b.gC(t.a.a(a))+"): Daten haben keine Zellen, nur Spalten und benannte Werte."},
$S:7}
A.nP.prototype={
$1(a){t.a.a(a)
return"Nicht ge\xe4ndert: Mit diesen Daten w\xe4re die Mappe anders gebaut (eine Tabelle stie\xdfe an das, was neben oder unter ihr steht). Die Tabelle anders lang machen oder in der Mappe Platz schaffen."},
$S:7}
A.nQ.prototype={
$1(a){return"Die Datei passt nicht zu "+B.b.gC(t.a.a(a))+": Die Werte dort sind von anderer Art (Text statt Zahl, kein Datum \u2026). Nichts wurde \xfcbernommen."},
$S:7}
A.nR.prototype={
$1(a){return"Die erste Zeile soll die Kopfzeile sein, aber "+B.b.gC(t.a.a(a))+" ist leer: dort einen Namen eintragen, oder \xbbTabelle hat \xdcberschriften\xab abw\xe4hlen."},
$S:7}
A.nS.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+"\xab steht zweimal in der Kopfzeile: Jede Spalte einer Tabelle braucht einen eigenen Namen."},
$S:7}
A.nT.prototype={
$1(a){return B.b.gC(t.a.a(a))+" hat keine Zeile mit Daten."},
$S:7}
A.nU.prototype={
$1(a){var s
t.a.a(a)
s=B.b.gC(a)
if(1>=a.length)return A.i(a,1)
return s+" \xfcberschneidet die Tabelle \xbb"+a[1]+"\xab: Tabellen \xfcberschneiden sich nicht."},
$S:7}
A.nV.prototype={
$1(a){t.a.a(a)
return"Der fr\xfchere Stand l\xe4sst sich nicht zur\xfcckholen: Ein anderes Programm hat an Ort und Stelle in die Dateien geschrieben."},
$S:7}
A.nW.prototype={
$1(a){return B.b.gC(t.a.a(a))+" darf Daten \xe4ndern, aber nicht die Datei als Ganzes: neu \xf6ffnen, ohne Mappe weiter, eine Version wiederherstellen. Das macht, wer sie verwaltet."},
$S:7}
A.nX.prototype={
$1(a){return B.b.gC(t.a.a(a))+" darf hier nur lesen."},
$S:7}
A.nZ.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+'\xab kann kein Name einer Version sein: 1 bis 60 Zeichen, ohne / \\ : * ? " < > |.'},
$S:7}
A.o_.prototype={
$1(a){return"Eine Version \xbb"+B.b.gC(t.a.a(a))+"\xab gibt es schon."},
$S:7}
A.o0.prototype={
$1(a){return"Eine Version \xbb"+B.b.gC(t.a.a(a))+"\xab gibt es nicht."},
$S:7}
A.o1.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+"\xab sind Einzelwerte, keine Zeilen: Eine PivotTable entsteht aus einer Tabelle."},
$S:7}
A.o2.prototype={
$1(a){return"Der Stand vor \xbb"+B.b.gC(t.a.a(a))+"\xab l\xe4sst sich nicht zur\xfcckholen: Ein anderes Programm hat in die Dateien geschrieben."},
$S:7}
A.nK.prototype={
$1(a){var s,r,q,p,o
A.n(a)
s=A.p('^"(.+)": the file has no column (.+)$',!0,!1,!1).W(a)
if(s!=null){r=s.b
q=r.length
if(1>=q)return A.i(r,1)
p=r[1]
if(2>=q)return A.i(r,2)
r=r[2]
r.toString
return"f\xfcr \xbb"+A.a(p)+"\xab fehlt ihr die Spalte "+A.f7(r,A.p('"([^"]+)"',!0,!1,!1),t.A.a(t.W.a(new A.nJ())),null)}o=A.p('^"(.+)": no table',!0,!1,!1).W(a)
if(o==null)r=a
else{r=o.b
if(1>=r.length)return A.i(r,1)
r="keine ihrer Tabellen hat die Spalten von \xbb"+A.a(r[1])+"\xab"}return r},
$S:9}
A.nJ.prototype={
$1(a){return"\xbb"+A.a(a.h(0,1))+"\xab"},
$S:13}
A.dM.prototype={}
A.dK.prototype={
d3(a){var s=this.b
if(s!=null)s.d.aO(null)
this.b=a
s=this.c
if(s!=null)s.$0()
return a.d.a},
jM(a){var s,r=this.b
this.b=null
s=this.c
if(s!=null)s.$0()
if(r!=null)r.d.aO(a)},
a_(a,b){return this.d3(new A.dM(a,b,!0,new A.aI(new A.a_($.Y,t.aq),t.jk)))},
aG(a){return this.a_(a,"")},
ao(a){var s=0,r=A.v(t.y),q,p=this
var $async$ao=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:s=3
return A.h(p.d3(new A.dM(a,"",!1,new A.aI(new A.a_($.Y,t.aq),t.jk))),$async$ao)
case 3:q=c!=null
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$ao,r)},
f_(){var s=new A.a_($.Y,t.ln),r=new A.aI(s,t.ep),q=A.m(A.m(v.G.document).createElement("input"))
q.type="file"
q.accept=".xlsx,.xlsm,.xls,.parquet,.csv,.tsv"
q.onchange=A.bk(new A.nc(q,r))
q.addEventListener("cancel",A.bk(new A.nd(r)))
q.click()
return s},
cJ(a){var s,r,q
try{s=v.G
r=A.a8(A.m(A.m(s.window).localStorage).getItem("excelinator."+a))
if(r==null)s=a==="name"?A.a8(A.m(A.m(s.window).localStorage).getItem("name")):null
else s=r
if(s==null)s=this.d.h(0,a)
return s}catch(q){s=this.d.h(0,a)
return s}},
cK(a,b){var s
this.d.j(0,a,b)
try{A.m(A.m(v.G.window).localStorage).setItem("excelinator."+a,b)}catch(s){}},
bx(a){return this.k5(a)},
k5(a){var s=0,r=A.v(t.H),q=1,p=[],o,n
var $async$bx=A.w(function(b,c){if(b===1){p.push(c)
s=q}for(;;)switch(s){case 0:q=3
s=6
return A.h(A.dl(A.m(A.m(A.m(A.m(v.G.window).navigator).clipboard).writeText(a)),t.X),$async$bx)
case 6:q=1
s=5
break
case 3:q=2
n=p.pop()
throw A.l("Der Browser hat das Kopieren nicht zugelassen. Bitte noch einmal versuchen; \xfcber eine Adresse ohne https geht es nur mit Strg+C im Raster.")
s=5
break
case 2:s=1
break
case 5:return A.t(null,r)
case 1:return A.r(p.at(-1),r)}})
return A.u($async$bx,r)},
b7(a){var s=t.P.a(a).h(0,"url")
if(typeof s=="string")this.a.$1(s)},
sjT(a){this.c=t.Z.a(a)},
$iEg:1}
A.nc.prototype={
$1(a){var s,r
A.m(a)
s=A.L(this.a.files)
r=s==null?null:A.L(s.item(0))
if(r==null)return this.b.aO(null)
s=this.b
A.dl(A.m(r.arrayBuffer()),t.eb).dK(new A.nb(s,r),s.gho(),t.H)},
$S:5}
A.nb.prototype={
$1(a){t.eb.a(a)
return this.a.aO(new A.C(A.n(this.b.name),A.Em(a,0,null)))},
$S:62}
A.nd.prototype={
$1(a){A.m(a)
return this.a.aO(null)},
$S:5}
A.hW.prototype={
a_(a,b){return this.a.d3(new A.dM(a,b,!0,new A.aI(new A.a_($.Y,t.aq),t.jk)))},
aG(a){return this.a_(a,"")},
ao(a){return this.a.ao(a)},
f_(){return this.a.f_()},
bx(a){return this.a.bx(a)},
cJ(a){return this.a.cJ(a)},
cK(a,b){return this.a.cK(a,b)},
b7(a){return this.k9(t.P.a(a))},
k9(a){var s=0,r=A.v(t.H),q,p=this,o,n,m,l
var $async$b7=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:l=a.h(0,"file")
if(typeof l!="string"){s=1
break}s=3
return A.h(p.b.dE(l),$async$b7)
case 3:o=c
if(o==null){s=1
break}n=A.FB()
m=v.G
n.href=A.n(m.URL.createObjectURL(A.m(new m.Blob(A.c([o],t.aA)))))
n.download=B.b.ga4(l.split("/"))
n.click()
m.URL.revokeObjectURL(A.n(n.href))
case 1:return A.t(q,r)}})
return A.u($async$b7,r)},
$iEg:1}
A.BY.prototype={
$1(a){},
$S:4}
A.BZ.prototype={
$0(){var s=this.b,r=s.c.gdv(),q=this.a
if(r===q.a||s.bk>0)return
q.a=r
s=this.c
if(A.n(s.hash)!==r)q=!(A.n(s.hash).length===0&&r==="#/")
else q=!1
if(q)s.hash=r},
$S:0}
A.C_.prototype={
$1(a){var s,r
A.m(a)
s=this.b
r=this.a
if(A.n(s.hash)===r.a)return
r.a=A.n(s.hash)
this.c.aR(A.nf(A.n(s.hash)))},
$S:12}
A.C0.prototype={
$1(a){return this.a.a7("Nicht gespeichert: Der Browser hat die \xc4nderung nicht ablegen k\xf6nnen ("+a+"). Bitte die Seite nicht schlie\xdfen und \xbbAls Excel-Datei speichern\xab nutzen.",!0)},
$S:4}
A.C1.prototype={
$1(a){var s
t.a9.a(a)
if(a==null)return this.a.cD("excelinator")
s=this.a
s.skG(new A.BX(this.b))
return s.cm(a.a,a.b)},
$S:159}
A.BX.prototype={
$1(a){var s=this.a
return s.k(s.gci())},
$S:4}
A.C2.prototype={
$1(a){A.bj(a)},
$S:64}
A.Co.prototype={
$1(a){this.a.href=a
return a},
$S:4}
A.Cp.prototype={
$0(){var s=this.b,r=s.c.gdv(),q=this.a
if(r===q.a||s.bk>0)return
q.a=r
s=this.c
if(A.n(s.hash)!==r)q=A.n(s.hash).length===0&&r==="#/"
else q=!0
if(q)return
if(B.a.E(r,A.n(s.hash))&&A.n(s.hash).length>2)A.m(A.m(v.G.window).history).replaceState(null,"",r)
else s.hash=r},
$S:0}
A.Cq.prototype={
$1(a){var s,r
A.m(a)
s=this.b
r=this.a
if(A.n(s.hash)===r.a)return
r.a=A.n(s.hash)
this.c.aR(A.nf(A.n(s.hash)))},
$S:12}
A.Cr.prototype={
$1(a){var s,r
t.P.a(a)
if(typeof a.h(0,"who")=="string")return this.a.aZ=A.n(a.h(0,"who"))
s=this.a
if(s.aZ!=null)return null
r=this.b
return r.d3(new A.dM("Ihr Name (er steht im Verlauf bei Ihren \xc4nderungen):","",!0,new A.aI(new A.a_($.Y,t.aq),t.jk))).c_(new A.Cn(r,s),t.u)},
$S:43}
A.Cn.prototype={
$1(a){var s
A.a8(a)
if(a==null||B.a.v(a).length===0)return null
s=B.a.v(a)
this.a.cK("name",s)
return this.b.aZ=s},
$S:65}
A.Cs.prototype={
$1(a){A.bj(a)
return null},
$S:64}
A.Cu.prototype={
$1(a){var s,r
t.P.a(a)
s=v.G
r=A.L(A.m(s.window).parent)
return r==null?null:r.postMessage(s.JSON.parse(B.n.aP(a,null)),"*")},
$S:21}
A.Cv.prototype={
$1(a){return this.a.az().f3("ui/open-link",A.e(["url",a],t.N,t.z))},
$S:4}
A.Cw.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i=null,h="method"
A.m(a)
s=v.G
if(!(A.L(a.source)===A.L(A.m(s.window).parent)))return
r=B.n.bj(A.n(s.JSON.stringify(a.data)),i)
if(t.f.b(r)&&J.j(r.h(0,"jsonrpc"),"2.0")){s=this.a.az()
q=t.N
p=t.z
o=t.P.a(r.J(0,q,p))
n=t.Y
m=n.a(o.h(0,"params"))
l=m==null?i:m.J(0,q,p)
if(l==null)l=A.x(q,p)
if(o.h(0,h)==null){k=s.r.U(0,o.h(0,"id"))
j=o.h(0,"error")
if(t.d2.b(j)){if(k!=null)k.bw(new A.dC(A.a(j.h(0,"message"))))}else if(k!=null){s=n.a(o.h(0,"result"))
s=s==null?i:s.J(0,q,p)
k.aO(s==null?A.x(q,p):s)}}else if(J.j(o.h(0,h),"ui/notifications/tool-input")){s=s.c
if(s!=null){o=n.a(l.h(0,"arguments"))
o=o==null?i:o.J(0,q,p)
s.$1(o==null?A.x(q,p):o)}}else if(J.j(o.h(0,h),"ui/notifications/tool-result")){s=s.e
if(s!=null)s.$0()}else if(J.j(o.h(0,h),"ui/notifications/host-context-changed")){q=A.b3(s.b,q,p)
q.u(0,l)
s.b=q
s=s.d
if(s!=null)s.$0()}else if(o.h(0,"id")!=null)s.bs(A.e(["jsonrpc","2.0","id",o.h(0,"id"),"result",A.x(q,p)],q,p))}},
$S:12}
A.CA.prototype={
$0(){var s,r,q,p,o=this.a
$.Fg().textContent=A.Hc(A.a8(o.az().b.h(0,"theme")))
s=t.Y.a(o.az().b.h(0,"containerDimensions"))
if(s==null)s=B.R
r=A.aw(s.h(0,"maxHeight"))
if(r==null)r=640
q=A.aw(s.h(0,"height"))
if(q==null)q=r<640?r:640
p=v.G
A.L(A.m(p.document).documentElement).setAttribute("style","height:"+A.a(q)+"px")
o.az().hC("ui/notifications/size-changed",A.e(["width",A.I(A.m(p.window).innerWidth),"height",q],t.N,t.z))},
$S:0}
A.Cx.prototype={
$0(){return this.a.bG()},
$S:0}
A.Cy.prototype={
$1(a){var s,r
t.P.a(a)
s=A.a8(a.h(0,"store"))
r=A.T(new A.y(B.aB,t.ms.a(new A.Ct(a)),t.fM),t.nB)
if(r==null)r=B.i
return this.a.aR(new A.a7(s,r,A.a8(a.h(0,"item"))))},
$S:21}
A.Ct.prototype={
$1(a){return t.nB.a(a).b===this.a.h(0,"level")},
$S:59}
A.Cz.prototype={
$1(a){var s
this.a.$0()
s=this.b
s.k(s.gci())},
$S:162}
A.Dy.prototype={
$1(a){return a!=null&&!J.j(a,"")},
$S:14}
A.Dc.prototype={
$1(a){A.m(a).preventDefault()
this.a.$0()},
$S:5}
A.CY.prototype={
$1(a){var s,r
A.m(a)
s=this.a.$0()
if(J.cZ(s))return
a.preventDefault()
a.stopPropagation()
r=$.f5
if(r!=null)r.$3(A.I(a.clientX),A.I(a.clientY),s)},
$S:5}
A.d8.prototype={
dh(){return new A.hA()}}
A.hA.prototype={
cA(){var s,r=this
r.dX()
B.b.t(r.a.c.dr,t.M.a(new A.BG(r)))
r.a.d.sjT(new A.BH(r))
$.f5=new A.BI(r)
s=v.G
A.m(s.document).addEventListener("keydown",A.bk(new A.BJ(r)))
A.m(s.document).addEventListener("keydown",A.bk(new A.BK()))},
jt(a){var s,r,q,p,o,n,m,l=null
t.q.a(a)
s=a.f
if(this.e===s&&a.e!=null){r=new A.By(this)
return new A.bG(new A.au(l,l,l,!1,l,l,s,new A.Bv(r,a),"",l,!1,!1,!1),"tabname",!0,l,r,new A.bA("name of "+s,t.mN))}r=a.x
q=r?"on":""
p=s==="+"
o=p?"add":""
n=a.z
if(n==null)n="#"
p=p?"Neue Tabelle":l
m=t.N
p=A.e(["class",q+" "+o,"href",n,"title",a.w,"role","tab","aria-selected",""+r,"aria-label",p],m,t.X)
m=A.b3(A.cY(a.r),m,t.v)
if(a.e!=null)m.j(0,"dblclick",new A.Bw(this,a))
m.u(0,A.CX(new A.Bx(a)))
return A.H("a.tab",p,[s],m,l)},
jb(a2){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=null,a1={}
t.gE.a(a2)
a1.a=a1.b=null
s=a2.a
a1.b=s
r=a2.b
a1.a=r
q=a2.c
p=new A.Bn(this)
o=v.G
n=J.aa(q)
m=t.N
l=t.X
o=A.e(["style","left:"+A.a(B.f.au(s,0,A.I(A.m(o.window).innerWidth)-250))+"px;top:"+A.a(B.f.au(r,0,B.e.au(A.I(A.m(o.window).innerHeight)-30*n.gm(q)-16,0,1e5)))+"px","role","menu"],m,l)
k=[]
for(n=n.gD(q),j=t.v;n.l();){i=n.gq()
h=i.f
if(h.length===0)k.push(A.H("hr",B.a3,B.q,a0,a0))
else{g=i.x
f=g?"on":""
e=i.r==null&&i.d.length===0
d=i.w
c=g?"menuitemradio":"menuitem"
g=g?"true":a0
b=i.d
a=b.length!==0?"menu":a0
a=A.e(["class",f,"disabled",e,"title",d,"role",c,"aria-checked",g,"aria-haspopup",a,"data-id",i.a],m,l)
h=[A.H("span",A.x(m,l),[h],a0,a0)]
if(b.length!==0)h.push(A.H("small",A.x(m,l),["\u25b8"],a0,a0))
k.push(A.H("button",a,h,A.e(["click",new A.Bp(a1,i,p)],m,j),a0))}}return A.H("div.menuback",A.x(m,l),[A.H("div.menu",o,k,a0,a0)],A.e(["click",new A.Bq(p),"keydown",new A.Bs(p),"contextmenu",new A.Br(p)],m,j),a0)},
bO(a3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=this,a0=null,a1=a.a.c.gc1(),a2=A.L(A.m(v.G.document).body)
if(a2!=null)A.ad(A.m(a2.classList).toggle("busy",a1.r))
a2=a1.f
s=t.jT
r=A.Eh(a2,s)
q=t.N
p=t.X
o=A.e(["id","head"],q,p)
n=a1.a
m=A.D(n)
l=m.i("U<1,ac>")
n=A.R(new A.U(n,m.i("ac(1)").a(A.DZ()),l),l.i("P.E"))
n=[A.H("div.title",A.x(q,p),n,a0,a0)]
k=a1.b
if(k!=null)n.push(A.dj(k))
o=A.H("header",o,n,a0,a0)
n=A.e(["id","side"],q,p)
m=[]
for(l=a1.c,j=l.length,i=0;i<l.length;l.length===j||(0,A.o)(l),++i){h=l[i]
if(h instanceof A.f)g=A.LO(h)
else{g=h instanceof A.k
if(g&&h.b===B.h)g=A.H("p.about",A.x(q,p),[h.a],a0,a0)
else g=g&&h.b===B.k?A.H("p.about.hint",A.x(q,p),[h.a],a0,a0):A.dj(h)}m.push(g)}n=A.H("nav",n,m,a0,a0)
m=A.e(["id","main"],q,p)
l=a1.d
j=A.D(l)
l=A.R(new A.U(l,j.i("E?(1)").a(A.DZ()),j.i("U<1,E?>")),p)
j=a1.e
if(j.length!==0){g=A.e(["id","sheets","role","tablist","aria-label","Tabellen"],q,p)
f=A.D(j)
e=f.i("U<1,ac>")
j=A.R(new A.U(j,f.i("ac(1)").a(a.gjs()),e),e.i("P.E"))
l.push(A.H("div.sheettabs",g,j,a0,a0))}n=A.H("div.body",A.x(q,p),[n,A.H("main",m,l,a0,a0)],a0,a0)
m=A.e(["id","status","role","status","aria-live","polite"],q,p)
l=r==null
j=A.e(["class",(l?a0:r.b)===!0?"error":""],q,p)
if(a1.r)l="Arbeitet \u2026"
else{l=l?a0:r.a
if(l==null)l="Bereit"}l=A.H("footer",m,[A.H("span",j,[l],a0,a0)],a0,a0)
j=A.e(["id","toasts","role","alert"],q,p)
m=[]
g=A.D(a2)
d=A.Eh(new A.y(a2,g.i("A(1)").a(new A.BA()),g.i("y<1>")),s)
if(d!=null)m.push(A.H("div.toast.error",A.x(q,p),[d.a],a0,a0))
a2=A.c([o,n,l,A.H("div",j,m,a0,a0)],t.i)
c=a.d
if(c!=null)a2.push(a.jb(c))
s=a.a.d
b=s.b
if(b!=null)a2.push(A.Ln(b,s.gjL()))
return new A.dD(a2,a0)}}
A.BG.prototype={
$0(){return this.a.ai(new A.BF())},
$S:0}
A.BF.prototype={
$0(){},
$S:0}
A.BH.prototype={
$0(){return this.a.ai(new A.BE())},
$S:0}
A.BE.prototype={
$0(){},
$S:0}
A.BI.prototype={
$3(a,b,c){var s
t.de.a(c)
s=this.a
if(s.d==null)s.f=A.L(A.m(v.G.document).activeElement)
s.ai(new A.BC(s,a,b,c))
A.Ef(new A.BD(),t.H)},
$S:164}
A.BC.prototype={
$0(){var s=this
return s.a.d=new A.as(s.b,s.c,s.d)},
$S:0}
A.BD.prototype={
$0(){var s=A.L(A.m(v.G.document).querySelector(".menu button:not([disabled])"))
return s==null?null:s.focus()},
$S:0}
A.BJ.prototype={
$1(a){var s,r,q,p,o
A.m(a)
s=A.L(A.m(v.G.document).activeElement)
s=s==null?null:A.n(s.tagName)
r=A.ad(a.ctrlKey)||A.ad(a.metaKey)
if(s==="INPUT")s=!(r&&A.n(a.key).toLowerCase()==="s")
else s=!1
if(s)return
s=this.a.a.c
q=A.n(a.key)
p=A.ad(a.shiftKey)
o=A.Mw(q,A.ad(a.altKey),r,p)
if(o!=null&&s.kV(o))a.preventDefault()},
$S:12}
A.BK.prototype={
$1(a){var s,r,q,p,o,n
A.m(a)
if(A.n(a.key)!=="F6")return
a.preventDefault()
s=A.c([],t.kC)
for(r=v.G,q=0;q<3;++q){p=B.bU[q]
s.push(A.L(A.m(r.document).querySelector(p)))}r=t.lJ
o=A.R(new A.dJ(s,r),r.i("q.E"))
if(o.length===0)return
n=B.b.bS(o,new A.BB())
s=A.ad(a.shiftKey)?o.length-1:1
o[B.e.an(n+s,o.length)].focus()},
$S:12}
A.BB.prototype={
$1(a){return A.ad(A.m(a).contains(A.L(A.m(v.G.document).activeElement)))},
$S:22}
A.By.prototype={
$0(){var s=this.a
return s.ai(new A.Bz(s))},
$S:0}
A.Bz.prototype={
$0(){return this.a.e=null},
$S:0}
A.Bv.prototype={
$1(a){this.a.$0()
this.b.e.$1(a)},
$S:4}
A.Bw.prototype={
$1(a){var s
A.m(a)
s=this.a
return s.ai(new A.Bu(s,this.b))},
$S:5}
A.Bu.prototype={
$0(){return this.a.e=this.b.f},
$S:0}
A.Bx.prototype={
$0(){return this.a.d},
$S:19}
A.Bn.prototype={
$0(){var s=this.a
s.ai(new A.Bo(s))
s=s.f
if(s!=null)s.focus()},
$S:0}
A.Bo.prototype={
$0(){return this.a.d=null},
$S:0}
A.Bs.prototype={
$1(a){var s,r,q,p,o,n
A.m(a)
s=A.c([],t.e)
for(r=A.m(A.m(v.G.document).querySelectorAll(".menu button:not([disabled])")),q=0;q<A.I(r.length);++q){p=A.L(r.item(q))
s.push(p==null?A.m(p):p)}o=B.b.bS(s,new A.Bt())
if(A.n(a.key)==="Escape"){a.preventDefault()
this.a.$0()}else{p=s.length
if(p!==0)n=A.n(a.key)==="ArrowDown"||A.n(a.key)==="ArrowUp"||A.n(a.key)==="Tab"
else n=!1
if(n){a.preventDefault()
if(A.n(a.key)!=="ArrowUp")p=A.n(a.key)==="Tab"&&A.ad(a.shiftKey)
else p=!0
p=p?s.length-1:1
s[B.e.an(o+p,s.length)].focus()}else{n=!1
if(A.n(a.key)==="ArrowRight")if(o>=0){if(!(o<p))return A.i(s,o)
p=A.L(s[o].querySelector("small"))!=null}else p=n
else p=n
if(p){if(!(o>=0&&o<s.length))return A.i(s,o)
s[o].click()}}}},
$S:5}
A.Bt.prototype={
$1(a){return A.m(a)===A.L(A.m(v.G.document).activeElement)},
$S:22}
A.Bp.prototype={
$1(a){var s,r
A.m(a).stopPropagation()
s=this.b
r=s.d
if(r.length!==0){s=this.a
return $.f5.$3(s.b,s.a,r)}this.c.$0()
s=s.r
if(s!=null)s.$0()},
$S:5}
A.Bq.prototype={
$1(a){A.m(a)
return this.a.$0()},
$S:5}
A.Br.prototype={
$1(a){A.m(a).preventDefault()
this.a.$0()},
$S:5}
A.BA.prototype={
$1(a){return t.jT.a(a).b},
$S:166}
A.Cg.prototype={
$0(){return this.a.$1(null)},
$S:0}
A.Ch.prototype={
$0(){return this.a.$1(null)},
$S:0}
A.Ci.prototype={
$0(){if(this.b.c){var s=A.L(A.m(v.G.document).querySelector(".dialog input"))
if(s==null)s=A.m(s)
s=A.n(s.value)}else s=""
return this.a.$1(s)},
$S:0}
A.CD.prototype={
$0(){},
$S:0}
A.Dg.prototype={
$1(a){var s
A.m(a)
a.preventDefault()
s=A.L(a.currentTarget)
if(s==null)s=A.m(s)
A.m(s.classList).add("over")},
$S:5}
A.Dh.prototype={
$1(a){var s=A.L(A.m(a).currentTarget)
if(s==null)s=A.m(s)
return A.m(s.classList).remove("over")},
$S:5}
A.Di.prototype={
$1(a){var s,r
A.m(a)
a.preventDefault()
s=A.L(a.currentTarget)
if(s==null)s=A.m(s)
A.m(s.classList).remove("over")
s=A.L(a.dataTransfer)
r=s==null?null:A.n(s.getData("text/plain"))
if(r==null)r=""
if(r.length!==0)this.a.c.$1(r)},
$S:5}
A.Dj.prototype={
$1(a){var s,r=A.L(A.m(a).currentTarget)
if(r==null)r=A.m(r)
s=A.m(r.getBoundingClientRect())
r=$.f5
if(r!=null)r.$3(A.aO(s.left),A.aO(s.bottom),this.a.d)},
$S:5}
A.Dk.prototype={
$1(a){var s,r=A.L(A.m(a).dataTransfer)
if(r==null)r=null
else{s=this.a.c
s.toString
s=r.setData("text/plain",s)
r=s}return r},
$S:5}
A.Dl.prototype={
$1(a){var s,r,q=A.L(A.m(a).target)
if(q==null)q=A.m(q)
s=A.n(q.value)
r=this.a
if(r.b==null)q.value=""
r.c.$1(s)},
$S:5}
A.Dm.prototype={
$0(){return A.M6(this.a)},
$S:0}
A.Cf.prototype={
$1(a){var s=A.a3(a,"&","&amp;")
s=A.a3(s,"<","&lt;")
return A.a3(s,">","&gt;")},
$S:9}
A.Ce.prototype={
$1(a){t.aL.a(a)
return A.a(a.a)+","+A.a(a.b)},
$S:56}
A.CS.prototype={
$1(a){var s,r
A.m(a)
s=A.m(A.m(v.G.document).createElement("canvas"))
s.width=1280
s.height=560
r=A.L(s.getContext("2d"))
r.toString
r.drawImage.apply(r,[this.a,0,0,1280,560])
s.toBlob(A.bk(new A.CR(this.b)),"image/png")},
$S:12}
A.CR.prototype={
$1(a){var s,r,q
A.L(a)
if(a==null)return
s=A.FB()
r=v.G
s.href=A.n(r.URL.createObjectURL(a))
q=A.p('[\\\\/:*?"<>|]',!0,!1,!1)
s.download=A.a3(this.a.b,q,"_")+".png"
s.click()
r.URL.revokeObjectURL(A.n(s.href))},
$S:167}
A.bG.prototype={
dh(){return new A.jJ("f"+A.dk(new A.E()))}}
A.jJ.prototype={
cA(){var s,r=this
r.dX()
r.d=r.a.f
r.hf()
if(r.a.c.e!=null){s=A.bk(new A.wr(r))
r.r=s
A.m(v.G.document).addEventListener("keydown",s)}if(r.a.e)A.Ef(new A.ws(r),t.b)},
ex(a){var s=this
t.d9.a(a)
s.ix(a)
if(a.c.r!==s.a.c.r)s.d=null
s.hf()},
hf(){var s=this,r=s.a.c.b
if(r==null||r.b===s.f)return
s.f=r.b
s.d=r.c
A.Ef(new A.wf(s,r),t.b)},
b8(){var s=this.r
if(s!=null)A.m(v.G.document).removeEventListener("keydown",s)
this.ff()},
d6(){var s,r,q,p=A.L(A.m(v.G.document).getElementById(this.e))
if(p!=null){s=this.a.c.a
if(s!=null){r=A.n(p.value)
q=A.dh(p.selectionStart)
s.$2(r,q==null?A.n(p.value).length:q)}}},
fJ(a){var s,r=this
r.d=null
s=A.L(A.m(v.G.document).getElementById(r.e))
if(s!=null){s.value=""
s.blur()}r.ai(new A.wd(r))
r.a.c.w.$1(a)},
hq(){var s,r,q,p,o=this
if(o.w)return
s=o.d
o.x=o.d=null
r=o.a
q=o.w=r.e
p=s==null
if(!p||q){r=r.c
q=p?r.r:s
r.w.$1(q)}},
d2(){var s,r,q,p=this,o=A.L(A.m(v.G.document).getElementById(p.e)),n=p.a.c.f
if(o==null||n==null)s=null
else{r=A.n(o.value)
q=A.dh(o.selectionStart)
s=n.$2(r,q==null?A.n(o.value).length:q)}if(s==null&&p.x==null)return
p.ai(new A.we(p,s))},
h1(a){var s,r,q,p,o,n,m,l,k=this
if(k.a.c.d){s=k.x.b
if(!(a>=0&&a<s.length))return A.i(s,a)
return k.fJ(s[a].a)}s=A.L(A.m(v.G.document).getElementById(k.e))
s.toString
r=k.x
r.toString
q=A.n(s.value)
p=A.dh(s.selectionStart)
if(p==null)p=A.n(s.value).length
o=r.a
n=B.a.A(q,0,o)
r=r.b
if(!(a>=0&&a<r.length))return A.i(r,a)
r=r[a].a
m=n+r+B.a.M(q,p)
l=o+r.length
k.d=m
s.value=m
s.setSelectionRange(l,l)
k.d6()
k.d2()},
bO(a1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=this,d=null,c=e.a,b=c.c,a=e.x,a0=e.e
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
m=A.e(["id",a0,"class",c+" "+s+" "+r+" "+p,"value",o,"placeholder",n,"aria-label",l,"title",m,"disabled",!1,"autocomplete","off","spellcheck","false"],k,j)
l=t.v
n=A.x(k,l)
n.j(0,"input",new A.wk(e))
if(b.a!=null)n.u(0,A.e(["keyup",new A.wl(e),"click",new A.wm(e)],k,l))
if(q)n.j(0,"focus",new A.wn(e))
n.j(0,"keydown",new A.wo(e,a,b))
n.j(0,"blur",new A.wp(e,b))
i=A.H("input",m,B.q,n,d)
c=a==null
if(c)h=d
else{a0=A.L(A.m(v.G.document).getElementById(a0))
h=a0==null?d:A.m(a0.getBoundingClientRect())}a0=A.c([i],t.i)
if(!c){c=h==null
s=c?d:A.aO(h.left)
if(s==null)s=0
c=c?d:A.aO(h.bottom)
if(c==null)c=0
c=A.e(["style","left:"+A.a(s)+"px;top:"+A.a(c)+"px"],k,j)
s=[]
for(r=A.aR(a.b,0,t.O),q=J.X(r.a),p=r.b,r=new A.a6(q,p,A.z(r).i("a6<1>"));r.l();){o={}
n=r.c
n=n>=0?new A.C(p+n,q.gq()):A.Z(A.ag())
o.a=null
g=n.a
o.a=g
f=n.b
s.push(A.H("div",A.e(["class",g===e.y?"on":""],k,j),[A.H("code",A.x(k,j),[f.a],d,d),A.H("small",A.x(k,j),[f.b],d,d)],A.e(["mousedown",new A.wq(o,e)],k,l),d))}a0.push(A.H("div.suggest",c,s,d,d))}return new A.dD(a0,d)}}
A.wr.prototype={
$1(a){var s
A.m(a)
if((A.ad(a.ctrlKey)||A.ad(a.metaKey))&&A.n(a.key).toLowerCase()===this.a.a.c.e){a.preventDefault()
s=A.L(A.m(v.G.document).getElementById(this.a.e))
if(s!=null){s.focus()
s.select()}}},
$S:12}
A.ws.prototype={
$0(){var s=this.a,r=A.L(A.m(v.G.document).getElementById(s.e)),q=r==null
if(!q)r.focus()
if(s.a.f==null){if(!q)r.select()}else if(!q)r.setSelectionRange(A.n(r.value).length,A.n(r.value).length)
if(s.a.f!=null)s.d2()},
$S:10}
A.wf.prototype={
$0(){var s,r=A.L(A.m(v.G.document).getElementById(this.a.e))
if(r==null)return
s=this.b
r.value=s.c
r.focus()
s=s.a
r.setSelectionRange(s,s)},
$S:10}
A.wd.prototype={
$0(){return this.a.x=null},
$S:0}
A.we.prototype={
$0(){var s=this.a
s.x=this.b
s.y=0
s.z=!1},
$S:0}
A.wk.prototype={
$1(a){var s=this.a,r=A.L(A.m(a).target)
if(r==null)r=A.m(r)
s.d=A.n(r.value)
s.d6()
s.d2()},
$S:5}
A.wl.prototype={
$1(a){A.m(a)
return this.a.d6()},
$S:5}
A.wm.prototype={
$1(a){A.m(a)
return this.a.d6()},
$S:5}
A.wn.prototype={
$1(a){A.m(a)
return this.a.d2()},
$S:5}
A.wo.prototype={
$1(a){var s,r,q,p,o=this
A.m(a)
s=A.n(a.key)
r=o.b
q=r!=null
if(q)p=s==="ArrowDown"||s==="ArrowUp"
else p=!1
if(p){a.preventDefault()
q=o.a
return q.ai(new A.wh(q,s,r))}r=!1
if(q)if(s!=="Tab"){if(s==="Enter")r=o.a.z||o.c.d}else r=!0
if(r){a.preventDefault()
r=o.a
return r.h1(r.y)}if(q&&s==="Escape"){a.stopPropagation()
r=o.a
return r.ai(new A.wi(r))}if(s==="Enter"){r=o.a
if(o.c.d){q=r.d
r.fJ(q==null?"":q)}else r.hq()}if(s==="Escape"){r=o.a
r.d=null
r.w=r.a.e
q=o.c
if(q.d){p=A.L(A.m(v.G.document).getElementById(r.e))
if(p!=null)p.blur()}q=q.c
if(q!=null)q.$0()
q=r.a.r
if(q!=null)q.$0()
else r.ai(new A.wj())}},
$S:5}
A.wh.prototype={
$0(){var s=this,r=s.a,q=r.y,p=s.b==="ArrowDown"?1:s.c.b.length-1
r.y=B.e.an(q+p,s.c.b.length)
r.z=!0},
$S:0}
A.wi.prototype={
$0(){return this.a.x=null},
$S:0}
A.wj.prototype={
$0(){},
$S:0}
A.wp.prototype={
$1(a){var s,r=this
A.m(a)
if(!r.b.as){s=r.a
s=s.d!=null||s.a.e}else s=!1
if(s)r.a.hq()
s=r.a
if(s.c!=null&&s.x!=null)s.ai(new A.wg(s))},
$S:5}
A.wg.prototype={
$0(){return this.a.x=null},
$S:0}
A.wq.prototype={
$1(a){A.m(a).preventDefault()
this.b.h1(this.a.a)},
$S:5}
A.ej.prototype={
dh(){return new A.jP()}}
A.CE.prototype={
$1(a){var s
if(a!=null){s=A.p("^#(?:[0-9A-Fa-f]{3}){1,2}$",!0,!1,!1)
s=s.b.test(a)}else s=!1
return s?a:null},
$S:65}
A.jP.prototype={
fC(a,b){return this.ai(new A.yv(this,a,b))},
fB(a){return this.fC(a,null)},
j9(a){var s,r,q,p,o,n=this,m=null,l=n.a.c,k=l.y,j=!0
if(k!=null)if(n.d==null){j=A.L(a.target)
if(j==null)j=A.m(j)
j=A.n(j.tagName)==="INPUT"}if(j)return
if(k.a>0){j=k.w
s=l.r.$2(j.a,j.b)}else s=m
r=B.c2.h(0,A.n(a.key))
j=!0
if(!(A.n(a.key)==="F10"&&A.ad(a.shiftKey)))if(A.n(a.key)!=="ContextMenu")j=A.n(a.key)==="ArrowDown"&&A.ad(a.altKey)
if(j){a.preventDefault()
j=A.n(a.key)
q=l.d
if(q==null)p=m
else{j=j==="ArrowDown"?-1:k.w.a
j=q.$2(j,k.w.b)
p=j}if(p==null)p=B.d
j=A.L(A.m(v.G.document).querySelector("#grid td.at"))
o=j==null?m:A.m(j.getBoundingClientRect())
if(J.cr(p)&&o!=null){j=$.f5
if(j!=null)j.$3(A.aO(o.left),A.aO(o.bottom),p)}}else if(r!=null){a.preventDefault()
j=A.ad(a.shiftKey)&&r!==B.Z
k.kt(r,A.ad(a.ctrlKey)||A.ad(a.metaKey),j)
n.j3()
if(k.a>0){j=k.w
j=l.r.$2(j.a,j.b).f
if(j!=null)j.$0()}}else if((A.ad(a.ctrlKey)||A.ad(a.metaKey))&&A.n(a.key).toLowerCase()==="d"&&l.at!=null){a.preventDefault()
l.at.$0()}else if(A.n(a.key)==="Escape"){a.preventDefault()
j=A.L(A.m(v.G.document).querySelector("#sheets a.tab.on, #sheets a.tab"))
if(j!=null)j.focus()}else if((s==null?m:s.r)==null)return
else if(A.n(a.key)==="F2"){a.preventDefault()
n.fB(k.w)}else if(A.n(a.key)==="Delete"||A.n(a.key)==="Backspace"){a.preventDefault()
j=k.x
if(j!=null&&!j.P(0,k.w)&&l.ax!=null)l.ax.$0()
else s.r.$1("")}else if(A.n(a.key).length===1&&!A.ad(a.ctrlKey)&&!A.ad(a.metaKey)&&!A.ad(a.altKey)){a.preventDefault()
n.fC(k.w,A.n(a.key))}},
j3(){var s,r,q,p,o=v.G,n=A.L(A.m(o.document).getElementById("grid")),m=this.a.c.y
if(n==null||m==null)return
s=m.w.a*24
r=A.I(n.clientHeight)-92
if(s<A.aO(n.scrollTop))n.scrollTop=s
q=s+24
if(q>A.aO(n.scrollTop)+r)n.scrollTop=q-r
p=A.L(A.m(o.document).querySelector("#grid td.at"))
if(p!=null){if(A.I(p.offsetLeft)-60<A.aO(n.scrollLeft))n.scrollLeft=A.I(p.offsetLeft)-60
if(A.I(p.offsetLeft)+A.I(p.offsetWidth)>A.aO(n.scrollLeft)+A.I(n.clientWidth))n.scrollLeft=A.I(p.offsetLeft)+A.I(p.offsetWidth)-A.I(n.clientWidth)}},
bO(c0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4=this,b5=null,b6={},b7=b4.a.c,b8=b7.y,b9=b7.Q
if(b9!=null)b9.$1(b4.d!=null)
b6.a=b6.b=b6.c=b6.d=null
b9=b8==null
s=b9?b5:b8.gbW()
r=(s==null?B.cZ:s).a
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
k=l||b7.ay>0||B.b.aA(b7.a,new A.yQ())
j=new A.z1(b7,new A.z3(b7))
i=new A.yZ(b7)
h=l?B.e.au(b8.f-15,0,b7.b):0
g=b7.b
f=l?B.e.au(b8.f+b8.r+15,0,g):g
e=new A.yJ(b6,b4,b7,b8,m,j)
b9=b9?b5:0
r=k?"long":""
d=t.N
c=t.X
r=A.e(["id","grid","tabindex",b9,"class",r,"aria-label","Tabelle: Pfeiltasten w\xe4hlen eine Zelle, Eingabe \xe4ndert sie, Umschalt+F10 \xf6ffnet ihr Men\xfc, Alt+Pfeil unten das der Spalte, Escape verl\xe4sst die Tabelle"],d,c)
b9=""+(g+3)
b=b7.a
a=A.e(["role","grid","aria-rowcount",b9,"aria-colcount",""+(b.length+1)],d,c)
a0=[A.H("th.corner",A.x(d,c),["#"],b5,b5)]
for(a1=t.fo,a2=A.aR(b,0,a1),a3=J.X(a2.a),a4=a2.b,a2=new A.a6(a3,a4,A.z(a2).i("a6<1>"));a2.l();){a5={}
a6=a2.c
a6=a6>=0?new A.C(a4+a6,a3.gq()):A.Z(A.ag())
a5.a=a5.b=null
a5.b=a6.a
a5.a=a6.b
a0.push(new A.yR(a5,b4,b7,j,i).$0())}a0=[A.H("tr",A.x(d,c),a0,b5,b5)]
if(B.b.aA(b,new A.yS())){a2=[A.H("th",B.a3,B.q,b5,b5)]
for(a1=A.aR(b,0,a1),a3=J.X(a1.a),a4=a1.b,a1=new A.a6(a3,a4,A.z(a1).i("a6<1>")),a5=b7.ay,a6=t.mN;a1.l();){a7=a1.c
a7=a7>=0?new A.C(a4+a7,a3.gq()):A.Z(A.ag())
a8=a7.a
a9=a7.b
a7=a8<a5?"stay":""
a7=A.e(["class",a7,"style",j.$1(a8)],d,c)
b0=[]
b1=a9.at
if(b1!=null)b0.push(new A.bG(b1,"filter",!1,b5,b5,new A.bA(a9.a,a6)))
a2.push(A.H("th",a7,b0,b5,b5))}a0.push(A.H("tr.filters",A.x(d,c),a2,b5,b5))}a0=A.H("thead",A.x(d,c),a0,b5,b5)
a1=[]
if(h>0)a1.push(A.H("tr.room",A.e(["style","height:"+h*24+"px","role","presentation"],d,c),[A.H("td",A.e(["colspan",b.length+1],d,c),B.q,b5,b5)],b5,b5))
for(b2=h;b2<f;++b2)a1.push(new A.yT(b4,b7,b2,e).$0())
if(f<g)a1.push(A.H("tr.room",A.e(["style","height:"+(g-f)*24+"px","role","presentation"],d,c),[A.H("td",A.e(["colspan",b.length+1],d,c),B.q,b5,b5)],b5,b5))
b=A.H("tbody",A.x(d,c),a1,b5,b5)
b9=A.e(["aria-rowindex",b9],d,c)
a1=[A.H("th",A.e(["scope","row"],d,c),["\u03a3"],b5,b5)]
for(a2=b7.w,a3=a2.length,b3=0;b3<a2.length;a2.length===a3||(0,A.o)(a2),++b3){a9=a2[b3]
a1.push(A.H("td.num",A.e(["title",a9.e],d,c),[a9.a],b5,b5))}b9=[A.H("table",a,[a0,b,A.H("tfoot",A.x(d,c),[A.H("tr",b9,a1,b5,b5)],b5,b5)],b5,b5)]
c=b7.x
if(c!=null)b9.push(A.dj(c))
d=A.x(d,t.v)
d.j(0,"keydown",new A.yU(b4))
if(b7.z!=null)d.j(0,"copy",new A.yV(b4,b7))
if(b7.as!=null)d.j(0,"paste",new A.yW(b4,b7))
if(l)d.j(0,"scroll",new A.yX(b4,b8))
return A.H("div.grid",r,b9,d,b5)}}
A.yv.prototype={
$0(){var s=this.a
s.d=this.b
s.e=this.c},
$S:0}
A.yQ.prototype={
$1(a){return t.fo.a(a).ax!=null},
$S:67}
A.z3.prototype={
$1(a){var s=this.a.a
if(!(a<s.length))return A.i(s,a)
s=s[a].ax
return s==null?140:s},
$S:169}
A.z1.prototype={
$1(a){var s,r,q
if(a<this.a.ay){s=A.c([],t.gk)
for(r=this.b,q=0;q<a;++q)s.push(r.$1(q))
s="left:"+A.a(64+B.b.aC(s,0,new A.z2(),t.c))+"px"}else s=null
return s},
$S:50}
A.z2.prototype={
$2(a,b){return A.aO(a)+A.aO(b)},
$S:51}
A.yZ.prototype={
$2(a,b){var s,r,q,p,o,n,m={}
a.preventDefault()
a.stopPropagation()
s=A.L(a.target)
if(s==null)s=A.m(s)
r=A.L(s.parentElement)
if(r==null)r=A.m(r)
q=A.I(a.clientX)
p=A.I(r.offsetWidth)
m.a=p
o=A.Eu()
n=A.Eu()
o.seK(A.bk(new A.z_(m,p,q,r)))
n.seK(A.bk(new A.z0(m,o,n,p,this.a,b)))
m=v.G
A.m(m.document).addEventListener("mousemove",o.az())
A.m(m.document).addEventListener("mouseup",n.az())},
$S:170}
A.z_.prototype={
$1(a){var s=this,r=B.e.au(s.b+A.I(A.m(a).clientX)-s.c,40,900)
s.a.a=r
A.m(s.d.style).width=""+r+"px"},
$S:12}
A.z0.prototype={
$1(a){var s,r,q,p=this
A.m(a)
s=v.G
A.m(s.document).removeEventListener("mousemove",p.b.az())
A.m(s.document).removeEventListener("mouseup",p.c.az())
s=p.a.a
if(s!==p.d){r=p.e.a
q=p.f
if(!(q>=0&&q<r.length))return A.i(r,q)
q=r[q].ay
if(q!=null)q.$1(s)}},
$S:12}
A.yJ.prototype={
$2(a,b){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=null,f=h.c,e=f.r.$2(a,b),d=h.d,c=d!=null&&d.w.P(0,new A.C(a,b))
d=c?"true":g
s=e.b?"num":""
r=B.aH.h(0,e.c)
q=c?"at":""
if(h.e){p=h.a
p=a>=p.d&&a<=p.c&&b>=p.b&&b<=p.a}else p=!1
p=p?"sel":""
o=b<f.ay?"stay":""
n=e.d
m=n==null?g:n.e
m=m===!0?"wrong":""
l=e.e
k=A.c([],t.s)
j=h.f.$1(b)
if(j!=null)k.push(j)
n=A.LT(n)
if(n!=null)k.push(n)
n=t.N
i=A.e(["aria-selected",d,"class",s+" "+A.a(r)+" "+q+" "+p+" "+o+" "+m,"title",l,"data-at",""+a+","+b,"style",B.b.B(k,";")],n,t.u)
d=h.b
if(J.j(d.d,new A.C(a,b))&&e.r!=null){s=new A.yO(d)
r=e.w
if(r==null)r=e.a
q=e.x
f=q==null?f.e:q
return A.H("td",i,[new A.bG(new A.au(g,g,g,!1,g,f,r,new A.yK(s,e),"",g,!1,!1,!1),"edit",!0,d.e,s,g)],g,g)}s=e.a
n=A.x(n,t.v)
if(f.d!=null)n.u(0,A.CX(new A.yL(d,a,b)))
n.j(0,"click",new A.yM(d,a,b))
if(e.r!=null)n.j(0,"dblclick",new A.yN(d,a,b))
return A.H("td",i,[s],n,g)},
$S:171}
A.yO.prototype={
$0(){var s=this.a
s.ai(new A.yP(s))
s=A.L(A.m(v.G.document).getElementById("grid"))
if(s!=null)s.focus()},
$S:0}
A.yP.prototype={
$0(){return this.a.d=null},
$S:0}
A.yK.prototype={
$1(a){this.a.$0()
this.b.r.$1(a)},
$S:4}
A.yL.prototype={
$0(){return this.a.a.c.d.$2(this.b,this.c)},
$S:19}
A.yM.prototype={
$1(a){var s,r,q=this
A.m(a)
s=q.a
r=s.a.c.y
if(r!=null)r.fT(new A.C(q.b,q.c),A.ad(a.shiftKey))
s=s.a.c.r.$2(q.b,q.c).f
if(s!=null)s.$0()},
$S:5}
A.yN.prototype={
$1(a){A.m(a)
return this.a.fB(new A.C(this.b,this.c))},
$S:5}
A.yR.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=null,i=k.b,h=new A.yY(i),g=k.c,f=g.d,e=f==null?j:f.$2(-1,k.a.b)
if(e==null)e=B.d
f=k.a
s=B.aH.h(0,f.a.x)
g=f.b<g.ay?"stay":""
r=f.a
q=r.f
p=q?"fresh":""
o=r.c
o=o==null?"":"tint t"+A.a(o)
q=q?"+":r.a
n=A.c([],t.s)
m=f.a.ax
if(m!=null)n.push("width:"+A.a(m)+"px")
m=k.d.$1(f.b)
if(m!=null)n.push(m)
n=B.b.B(n,";")
if(n.length===0)n=j
m=t.N
l=t.X
n=A.e(["class",A.a(s)+" "+g+" "+p+" "+o,"title",r.z,"data-col",q,"style",n],m,l)
q=[]
g=i.f
s=f.b
if(g===s&&f.a.e!=null)q.push(new A.bG(new A.au(j,j,j,!1,j,j,f.a.a,new A.yA(f,h),"Name",j,!1,!1,!1),"colname",!0,j,h,new A.bA("name of "+s,t.mN)))
else{h=f.a
if(h.f)h="+"
else{g=h.y?"\u0192 ":""
s=h.b
h=g+(s==null?h.a:s)+h.Q}q.push(A.H("span",A.x(m,l),[h],j,j))}h=A.e(["class",f.a.r.length===0?"":"type"],m,l)
g=f.a
s=t.v
r=A.x(m,s)
if(g.r.length!==0)r.j(0,"click",new A.yB(f))
q.push(A.H("small",h,[g.w],r,j))
if(J.cr(e))q.push(A.H("i.more",A.e(["title","Was mit der Spalte geht"],m,l),B.bO,A.e(["click",new A.yC(e)],m,s),j))
if(f.a.ay!=null)q.push(A.H("i.grip",A.e(["title","Breite ziehen"],m,l),B.q,A.e(["mousedown",new A.yD(f,k.e),"click",new A.yE()],m,s),j))
h=A.x(m,s)
h.j(0,"click",new A.yF(f,i))
g=f.a
if(g.e!=null&&!g.f)h.j(0,"dblclick",new A.yG(f,i))
h.u(0,A.CX(new A.yH(f,i)))
return A.H("th",n,q,h,j)},
$S:68}
A.yY.prototype={
$0(){var s=this.a
return s.ai(new A.yI(s))},
$S:0}
A.yI.prototype={
$0(){return this.a.f=null},
$S:0}
A.yA.prototype={
$1(a){this.b.$0()
this.a.a.e.$1(a)},
$S:4}
A.yB.prototype={
$1(a){var s
A.m(a)
a.stopPropagation()
s=$.f5
if(s!=null)s.$3(A.I(a.clientX),A.I(a.clientY),this.a.a.r)},
$S:5}
A.yC.prototype={
$1(a){var s
A.m(a)
a.stopPropagation()
s=$.f5
if(s!=null)s.$3(A.I(a.clientX),A.I(a.clientY),this.a)},
$S:5}
A.yD.prototype={
$1(a){return this.b.$2(A.m(a),this.a.b)},
$S:5}
A.yE.prototype={
$1(a){return A.m(a).stopPropagation()},
$S:5}
A.yF.prototype={
$1(a){var s,r
A.m(a)
s=this.a
r=s.a
if(r.f){r=this.b
r=r.ai(new A.yx(s,r))
s=r}else{r=r.d
s=(r==null?new A.yy(s,a):r).$0()}return s},
$S:5}
A.yx.prototype={
$0(){return this.b.f=this.a.b},
$S:0}
A.yy.prototype={
$0(){return this.a.a.as.$1(A.ad(this.b.shiftKey))},
$S:0}
A.yG.prototype={
$1(a){var s
A.m(a)
s=this.b
return s.ai(new A.yw(this.a,s))},
$S:5}
A.yw.prototype={
$0(){return this.b.f=this.a.b},
$S:0}
A.yH.prototype={
$0(){var s=this.b.a.c.d
s=s==null?null:s.$2(-1,this.a.b)
return s==null?B.d:s},
$S:19}
A.yS.prototype={
$1(a){return t.fo.a(a).at!=null},
$S:67}
A.yT.prototype={
$0(){var s,r,q,p=this,o=p.b,n=p.c,m=o.f.$1(n),l=m.c,k=l?"picked":"",j=o.c&&n===o.b-1?"fresh":""
l=l?"true":null
s=t.N
r=t.X
l=A.e(["class",k+" "+j,"aria-rowindex",""+(n+3),"aria-selected",l],s,r)
r=A.e(["title",m.b,"scope","row"],s,r)
j=m.a
s=A.b3(A.cY(m.d),s,t.v)
if(o.d!=null)s.u(0,A.CX(new A.yz(p.a,n)))
k=[A.H("th",r,[j],s,null)]
for(o=o.a,j=p.d,q=0;q<o.length;++q)k.push(j.$2(n,q))
return A.H("tr",l,k,null,new A.bA(n,t.gI))},
$S:68}
A.yz.prototype={
$0(){return this.a.a.c.d.$2(this.b,-1)},
$S:19}
A.yU.prototype={
$1(a){return this.a.j9(A.m(a))},
$S:5}
A.yV.prototype={
$1(a){var s,r
A.m(a)
if(this.a.d==null){s=A.L(a.target)
if(s==null)s=A.m(s)
s=A.n(s.tagName)==="INPUT"}else s=!0
if(s)return
r=this.b.z.$0()
if(r!=null){s=A.L(a.clipboardData)
if(s!=null)s.setData("text/plain",r)}a.preventDefault()},
$S:5}
A.yW.prototype={
$1(a){var s,r
A.m(a)
if(this.a.d==null){s=A.L(a.target)
if(s==null)s=A.m(s)
s=A.n(s.tagName)==="INPUT"}else s=!0
if(s)return
s=A.L(a.clipboardData)
r=s==null?null:A.n(s.getData("text/plain"))
if(r==null)r=""
if(r.length!==0)this.b.as.$1(r)
a.preventDefault()},
$S:5}
A.yX.prototype={
$1(a){var s
A.m(a)
s=A.L(A.m(v.G.document).getElementById("grid"))
this.b.i6(B.f.a3(A.aO(s.scrollTop),24),B.e.a3(A.I(s.clientHeight)-92,24)+1)},
$S:5}
A.CT.prototype={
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
$S:173}
A.eo.prototype={
dh(){return new A.jT()}}
A.jT.prototype={
cA(){var s,r=this
r.dX()
s=A.bk(new A.zC(r))
r.d!==$&&A.hT()
r.d=s
A.m(v.G.document).addEventListener("paste",s)},
b8(){var s=A.m(v.G.document),r=this.d
r===$&&A.cp()
s.removeEventListener("paste",r)
this.ff()},
bO(a){var s,r,q,p=this,o=p.a.c.c,n=p.e?"over":"",m=t.N
n=A.e(["id","landing","class",n,"tabindex",0],m,t.X)
s=p.a.c
r=t.v
q=A.x(m,r)
if(o!=null)q.u(0,A.e(["dragover",new A.zz(p),"dragleave",new A.zA(p),"drop",new A.zB(p,o)],m,r))
return A.H("div.landing",n,[s.a],q,null)}}
A.zC.prototype={
$1(a){var s,r,q
A.m(a)
s=A.L(a.target)
r=s==null?null:A.n(s.tagName)
if(r==="INPUT"||r==="TEXTAREA")return
s=A.L(a.clipboardData)
q=s==null?null:A.n(s.getData("text/plain"))
if(q==null)q=""
if(B.a.v(q).length===0)return
a.preventDefault()
this.a.a.c.b.$1(q)},
$S:12}
A.zz.prototype={
$1(a){var s
A.m(a).preventDefault()
s=this.a
if(!s.e)s.ai(new A.zy(s))},
$S:5}
A.zy.prototype={
$0(){return this.a.e=!0},
$S:0}
A.zA.prototype={
$1(a){var s
A.m(a)
s=this.a
return s.ai(new A.zx(s))},
$S:5}
A.zx.prototype={
$0(){return this.a.e=!1},
$S:0}
A.zB.prototype={
$1(a){var s,r,q,p
A.m(a)
a.preventDefault()
s=this.a
s.ai(new A.zv(s))
r=A.L(a.dataTransfer)
q=r==null?null:A.L(A.m(r.files).item(0))
if(q==null){r=A.L(a.dataTransfer)
p=r==null?null:A.n(r.getData("text/plain"))
if(p==null)p=""
if(B.a.v(p).length!==0)s.a.c.b.$1(p)
return}A.dl(A.m(q.arrayBuffer()),t.eb).c_(new A.zw(this.b,q),t.H)},
$S:5}
A.zv.prototype={
$0(){return this.a.e=!1},
$S:0}
A.zw.prototype={
$1(a){t.eb.a(a)
return this.a.$2(A.n(this.b.name),A.Em(a,0,null))},
$S:62}
A.CP.prototype={
$1(a){var s=a.d
return s!=null?s.$0():this.a.c.$1(a.a)},
$S:174}
A.CN.prototype={
$0(){return this.a.$1(this.b)},
$S:0}
A.CO.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j
A.m(a)
s=A.n(a.key)
r=s==="ArrowRight"
if(!r&&s!=="ArrowLeft")return
a.preventDefault()
q=this.a
p=q.a
o=A.D(p)
n=o.i("y<1>")
m=A.R(new A.y(p,o.i("A(1)").a(new A.CL()),n),n.i("q.E"))
p=this.b
p.toString
l=B.b.aq(m,p)
r=r?1:m.length-1
k=m[B.e.an(l+r,m.length)]
q.c.$1(k.a)
q=A.m(v.G.window)
r=new A.CM(k)
if(typeof r=="function")A.Z(A.ak("Attempting to rewrap a JS function.",null))
j=function(b,c){return function(){return b(c)}}(A.Lb,r)
j[$.kh()]=r
A.I(q.setTimeout(j,0))},
$S:5}
A.CL.prototype={
$1(a){return t.ge.a(a).d==null},
$S:57}
A.CM.prototype={
$0(){var s=A.L(A.m(v.G.document).querySelector('[data-tab="'+this.a.a+'"]'))
return s==null?null:s.focus()},
$S:0}
A.fY.prototype={
iC(a,b,c){var s=this,r=s.b
r.onmessage=A.bk(new A.oa(s))
r.onerror=A.bk(new A.ob(s))
r=s.bL(A.e(["kind","init","wasm",a],t.N,t.X))
s.e!==$&&A.hT()
s.e=r},
bL(a){var s,r,q=this
t.lb.a(a)
s=++q.d
r=new A.a_($.Y,t.ny)
q.c.j(0,s,new A.aI(r,t.mE))
s=A.b3(a,t.N,t.X)
s.j(0,"id",q.d)
q.b.postMessage(A.DE(s))
return r},
$2(a,b){return this.hU(A.n(a),t.P.a(b))},
$1(a){return this.$2(a,B.D)},
hU(a,b){var s=0,r=A.v(t.P),q,p=this,o,n,m,l
var $async$$2=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:o=p.e
o===$&&A.cp()
s=3
return A.h(o,$async$$2)
case 3:n=t.P
m=B.n
l=A
s=4
return A.h(p.bL(A.e(["kind","call","fn","app_call","args",A.c(["/work",a,B.n.aP(b,null)],t.s)],t.N,t.X)),$async$$2)
case 4:q=n.a(m.bj(l.n(d),null))
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$$2,r)},
la(a,b){return this.bL(A.e(["kind","write","path","/work/"+a,"bytes",new Uint8Array(A.Cj(t.L.a(b)))],t.N,t.X))},
dE(a){var s=0,r=A.v(t.nh),q,p=this,o,n
var $async$dE=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:n=t.eo
s=3
return A.h(p.bL(A.e(["kind","read","path","/work/"+a],t.N,t.X)),$async$dE)
case 3:o=n.a(c)
q=o==null?null:o
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$dE,r)},
gdM(){return this.gl9()},
cD(a){var s=0,r=A.v(t.H),q=this,p
var $async$cD=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:p=q.e
p===$&&A.cp()
s=2
return A.h(p,$async$cD)
case 2:s=3
return A.h(q.bL(A.e(["kind","mount","name",a,"clear",!1],t.N,t.X)),$async$cD)
case 3:return A.t(null,r)}})
return A.u($async$cD,r)},
cm(a,b){var s=0,r=A.v(t.H),q=this,p
var $async$cm=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:p=q.e
p===$&&A.cp()
s=2
return A.h(p,$async$cm)
case 2:s=3
return A.h(q.bL(A.e(["kind","attend","url",a,"folder",b],t.N,t.X)),$async$cm)
case 3:return A.t(null,r)}})
return A.u($async$cm,r)},
ghD(){return"showDirectoryPicker" in v.G?new A.oc(this):null},
skG(a){this.r=t.ov.a(a)},
skM(a){this.w=t.ov.a(a)}}
A.oa.prototype={
$1(a){var s,r,q,p=A.m(A.m(a).data)
if(A.GM(p.readOnly)===!0)return
if(A.a8(p.saveError)!=null){s=this.a.w
if(s==null)s=null
else{r=A.a8(p.saveError)
r.toString
r=s.$1(r)
s=r}return s}if(A.dh(p.id)==null){s=this.a.r
if(s==null)s=null
else{r=A.a8(p.changed)
s=s.$1(r==null?"":r)}return s}q=this.a.c.U(0,A.dh(p.id))
if(A.a8(p.err)==null){if(q!=null)q.aO(p.ok)}else if(q!=null){s=A.a8(p.err)
s.toString
q.bw(new A.dC(s))}},
$S:5}
A.ob.prototype={
$1(a){var s,r
A.m(a)
for(s=this.a.c,r=new A.bw(s,s.r,s.e,A.z(s).i("bw<2>"));r.l();)r.d.bw(new A.dC("the engine could not be started"))
s.a8(0)},
$S:12}
A.oc.prototype={
$0(){var s=0,r=A.v(t.y),q,p=2,o=[],n=this,m,l,k,j,i,h,g
var $async$$0=A.w(function(a,b){if(a===1){o.push(b)
s=p}for(;;)switch(s){case 0:h=null
p=4
m=t.N
s=7
return A.h(A.dl(A.m(v.G.showDirectoryPicker(A.DE(A.e(["mode","readwrite"],m,m)))),t.m),$async$$0)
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
k===$&&A.cp()
s=8
return A.h(k,$async$$0)
case 8:k=++m.d
j=new A.a_($.Y,t.ny)
m.c.j(0,k,new A.aI(j,t.mE))
k=A.DE(A.e(["kind","mount","id",m.d],t.N,t.K))
k.toString
i=h
A.m(k)
k.folder=i
m.b.postMessage(k)
s=9
return A.h(j,$async$$0)
case 9:q=!0
s=1
break
case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$$0,r)},
$S:11};(function aliases(){var s=J.d3.prototype
s.iq=s.n
s=A.be.prototype
s.ij=s.hx
s.ik=s.hy
s.im=s.hA
s.il=s.hz
s=A.J.prototype
s.ir=s.bt
s=A.fb.prototype
s.ic=s.bC
s=A.bF.prototype
s.ig=s.b8
s=A.iZ.prototype
s.iu=s.eu
s=A.fc.prototype
s.fb=s.aI
s.fc=s.bV
s=A.ia.prototype
s.ie=s.ep
s=A.Q.prototype
s.cV=s.cE
s.dT=s.aI
s.dW=s.bd
s.dU=s.cr
s.fe=s.dL
s.ii=s.cp
s.dV=s.cM
s.ih=s.el
s.fd=s.dj
s=A.fx.prototype
s.io=s.aI
s=A.fB.prototype
s.is=s.aI
s=A.es.prototype
s.it=s.bd
s=A.eq.prototype
s.ip=s.bd
s=A.bh.prototype
s.dX=s.cA
s.ix=s.ex
s.ff=s.b8
s=A.ex.prototype
s.iw=s.a9
s.iv=s.P})();(function installTearOffs(){var s=hunkHelpers._static_2,r=hunkHelpers._instance_1i,q=hunkHelpers.installInstanceTearOff,p=hunkHelpers._static_0,o=hunkHelpers._static_1,n=hunkHelpers._instance_1u,m=hunkHelpers._instance_2u,l=hunkHelpers._instance_0u,k=hunkHelpers.installStaticTearOff
s(J,"LB","II",69)
r(J.O.prototype,"gk0","p",14)
q(J.cA.prototype,"gia",1,1,null,["$2","$1"],["a2","E"],149,0,0)
p(A,"LQ","IU",20)
o(A,"LR","LU",13)
o(A,"LS","EQ",9)
n(A.be.prototype,"gev","T",14)
o(A,"Mi","Jm",35)
o(A,"Mj","Jn",35)
o(A,"Mk","Jo",35)
p(A,"H6","Mb",0)
s(A,"Mm","LX",61)
p(A,"Ml","LW",0)
q(A.eC.prototype,"gho",0,1,null,["$2","$1"],["co","bw"],178,0,0)
m(A.a_.prototype,"giO","iP",61)
l(A.eI.prototype,"gjf","jg",0)
s(A,"Mu","Li",47)
o(A,"Mv","Lj",63)
s(A,"Mt","IO",69)
n(A.eN.prototype,"gev","T",14)
o(A,"Mz","Lk",40)
var j
r(j=A.jr.prototype,"gjJ","t",99)
l(j,"gjW","df",0)
o(A,"MC","MU",63)
k(A,"MD",1,null,["$3$onError$radix","$1"],["e8",function(a){return A.e8(a,null,null)}],179,0)
s(A,"MB","MT",47)
o(A,"MA","Ji",9)
o(A,"Hb","Jh",9)
o(A,"Mo","Ip",9)
l(A.fh.prototype,"gk_","eu",0)
s(A,"EX","IA",180)
o(A,"EY","Kg",17)
l(A.i5.prototype,"gkS","kT",0)
l(A.jQ.prototype,"gjy","jz",0)
o(A,"Mh","F6",3)
l(j=A.hX.prototype,"giM","G",0)
l(j,"gK","i9",0)
l(j,"gci","ab",1)
o(A,"Nn","aB",16)
o(A,"HA","CB",16)
o(A,"Nm","ET",27)
n(A.dK.prototype,"gjL","jM",156)
o(A,"DZ","dj",181)
n(A.hA.prototype,"gjs","jt",163)
m(A.fY.prototype,"gl9","la",53)
k(A,"N4",2,null,["$1$2","$2"],["Hn",function(a,b){return A.Hn(a,b,t.n)}],49,0)
k(A,"Hl",2,null,["$1$2","$2"],["Hm",function(a,b){return A.Hm(a,b,t.n)}],49,0)})();(function inheritance(){var s=hunkHelpers.mixin,r=hunkHelpers.mixinHard,q=hunkHelpers.inherit,p=hunkHelpers.inheritMany
q(A.E,null)
p(A.E,[A.Ek,J.it,A.fO,J.bt,A.q,A.ff,A.bc,A.a1,A.ao,A.J,A.np,A.S,A.fA,A.cS,A.fp,A.dR,A.fR,A.fn,A.h_,A.fG,A.a6,A.av,A.cf,A.fV,A.aU,A.eh,A.e1,A.cJ,A.nz,A.iN,A.fo,A.hx,A.n0,A.dG,A.bw,A.dF,A.ca,A.eO,A.cT,A.cO,A.k2,A.oA,A.k7,A.bY,A.jO,A.hC,A.hB,A.h0,A.e4,A.b9,A.eC,A.c3,A.a_,A.jp,A.aT,A.eT,A.h1,A.h2,A.cU,A.jz,A.c5,A.eI,A.k0,A.od,A.he,A.cV,A.jU,A.e2,A.k6,A.fy,A.cu,A.ic,A.lZ,A.zt,A.BU,A.BR,A.b2,A.c8,A.wb,A.iO,A.fS,A.jI,A.bn,A.W,A.aq,A.k3,A.ns,A.ar,A.hJ,A.nE,A.bM,A.iM,A.a0,A.dt,A.i3,A.fb,A.lW,A.er,A.jo,A.bF,A.cC,A.cy,A.im,A.ac,A.Q,A.oB,A.k8,A.oi,A.hD,A.k5,A.jb,A.iZ,A.i5,A.ia,A.d0,A.jQ,A.en,A.bz,A.bh,A.ma,A.nx,A.ne,A.iQ,A.nq,A.j2,A.ex,A.ms,A.aN,A.bB,A.bZ,A.j4,A.nw,A.Ec,A.h9,A.fN,A.hX,A.dC,A.ed,A.i6,A.fg,A.ds,A.mr,A.j_,A.dI,A.ah,A.ig,A.fl,A.aS,A.ai,A.cG,A.aZ,A.bT,A.d6,A.m8,A.bb,A.dO,A.iA,A.a7,A.dM,A.dK,A.hW])
p(J.it,[J.iv,J.fs,J.ft,J.el,J.em,J.dE,J.cA])
p(J.ft,[J.d3,J.O,A.d5,A.fD])
p(J.d3,[J.iR,J.d9,J.cB])
q(J.iu,A.fO)
q(J.mV,J.O)
p(J.dE,[J.fr,J.iw])
p(A.q,[A.db,A.N,A.bX,A.y,A.dB,A.dQ,A.cK,A.fZ,A.dJ,A.bV,A.hh,A.jn,A.k1,A.cm])
p(A.db,[A.dq,A.hM])
q(A.h6,A.dq)
q(A.h3,A.hM)
p(A.bc,[A.i9,A.m6,A.i8,A.is,A.jd,A.DA,A.DC,A.ok,A.oj,A.C5,A.yt,A.nt,A.oh,A.og,A.zD,A.n3,A.DF,A.DK,A.DL,A.m2,A.m4,A.lV,A.lX,A.C7,A.m0,A.n8,A.Dn,A.md,A.me,A.mg,A.mm,A.mi,A.mk,A.ml,A.mh,A.z5,A.mb,A.mc,A.CV,A.mu,A.mt,A.mv,A.mx,A.mz,A.mw,A.mN,A.wc,A.kp,A.kq,A.kC,A.kr,A.kA,A.kB,A.kz,A.kw,A.kx,A.lJ,A.lK,A.lP,A.lH,A.lL,A.lM,A.lN,A.lO,A.kX,A.kV,A.ld,A.kS,A.kL,A.kM,A.kN,A.kP,A.kQ,A.lb,A.lc,A.la,A.kZ,A.l7,A.kY,A.lm,A.lv,A.lw,A.lr,A.ls,A.lu,A.lh,A.ow,A.ov,A.oq,A.os,A.oJ,A.oC,A.oD,A.oF,A.v5,A.v6,A.v3,A.w7,A.vK,A.vL,A.vi,A.oV,A.vy,A.vz,A.vm,A.v8,A.v9,A.va,A.pn,A.pp,A.pg,A.p9,A.w9,A.v_,A.oW,A.oL,A.w6,A.uj,A.v1,A.vZ,A.w_,A.vW,A.p6,A.p7,A.p8,A.ul,A.w4,A.uJ,A.uK,A.uN,A.uP,A.uL,A.uq,A.ur,A.uO,A.uM,A.ut,A.uu,A.uB,A.uC,A.uD,A.uE,A.uG,A.uo,A.uI,A.um,A.uz,A.u3,A.u4,A.u8,A.rl,A.rk,A.u9,A.qd,A.u7,A.tG,A.tH,A.qk,A.ql,A.qp,A.u2,A.u5,A.ua,A.ui,A.ub,A.rh,A.ri,A.r9,A.ra,A.rb,A.r2,A.rc,A.r1,A.t0,A.tF,A.rp,A.ro,A.rn,A.py,A.px,A.pw,A.pv,A.pu,A.pt,A.pG,A.pF,A.pE,A.qC,A.qF,A.q7,A.q8,A.pN,A.qa,A.qb,A.pK,A.pM,A.pL,A.qK,A.qJ,A.pz,A.ps,A.qR,A.qO,A.pr,A.qS,A.vh,A.vd,A.vU,A.vN,A.vM,A.uX,A.vg,A.wH,A.wu,A.wv,A.ww,A.wx,A.yg,A.wR,A.wS,A.wO,A.yh,A.x7,A.xs,A.x8,A.x9,A.xq,A.xd,A.wX,A.y3,A.y5,A.y7,A.yf,A.yc,A.wZ,A.xZ,A.y_,A.y2,A.xQ,A.wN,A.xP,A.xG,A.xF,A.xO,A.xI,A.zb,A.zc,A.zp,A.zn,A.zo,A.CC,A.zL,A.zM,A.zN,A.A_,A.A3,A.A5,A.A6,A.A7,A.A9,A.Aa,A.zT,A.zU,A.A4,A.zR,A.Aq,A.Ai,A.Aj,A.Ay,A.AM,A.B_,A.AX,A.DI,A.DJ,A.DY,A.BW,A.CF,A.Bj,A.Bf,A.B9,A.B8,A.Be,A.B7,A.B6,A.B3,A.B1,A.E_,A.E0,A.DX,A.D1,A.D0,A.D2,A.D3,A.D4,A.D5,A.D6,A.D7,A.D8,A.D9,A.Dd,A.De,A.nn,A.DN,A.DO,A.DP,A.DQ,A.DR,A.Da,A.Db,A.C3,A.C4,A.CI,A.DT,A.ng,A.nh,A.E2,A.Do,A.Dp,A.Ca,A.Cb,A.Cc,A.Cd,A.Cm,A.Cl,A.Du,A.Ds,A.Dt,A.Dv,A.nL,A.nM,A.nN,A.nY,A.o3,A.o4,A.o5,A.o6,A.o7,A.o8,A.o9,A.nO,A.nP,A.nQ,A.nR,A.nS,A.nT,A.nU,A.nV,A.nW,A.nX,A.nZ,A.o_,A.o0,A.o1,A.o2,A.nK,A.nJ,A.nc,A.nb,A.nd,A.BY,A.C_,A.C0,A.C1,A.BX,A.C2,A.Co,A.Cq,A.Cr,A.Cn,A.Cs,A.Cu,A.Cv,A.Cw,A.Cy,A.Ct,A.Cz,A.Dy,A.Dc,A.CY,A.BI,A.BJ,A.BK,A.BB,A.Bv,A.Bw,A.Bs,A.Bt,A.Bp,A.Bq,A.Br,A.BA,A.Dg,A.Dh,A.Di,A.Dj,A.Dk,A.Dl,A.Cf,A.Ce,A.CS,A.CR,A.wr,A.wk,A.wl,A.wm,A.wn,A.wo,A.wp,A.wq,A.CE,A.yQ,A.z3,A.z1,A.z_,A.z0,A.yK,A.yM,A.yN,A.yA,A.yB,A.yC,A.yD,A.yE,A.yF,A.yG,A.yS,A.yU,A.yV,A.yW,A.yX,A.CT,A.zC,A.zz,A.zA,A.zB,A.zw,A.CP,A.CO,A.CL,A.oa,A.ob])
p(A.i9,[A.oz,A.m7,A.mW,A.DB,A.C6,A.CW,A.yu,A.n1,A.n5,A.zu,A.nG,A.m1,A.m3,A.lU,A.n9,A.mf,A.Ck,A.mj,A.my,A.kv,A.lQ,A.lI,A.kW,A.lx,A.kK,A.lt,A.ou,A.ot,A.v2,A.v4,A.oU,A.vx,A.po,A.uk,A.uF,A.rj,A.qc,A.qo,A.qh,A.tK,A.rm,A.qT,A.pq,A.vf,A.p_,A.uV,A.uW,A.xH,A.zO,A.zH,A.zG,A.zJ,A.zK,A.A2,A.A8,A.Ap,A.Au,A.AL,A.CH,A.CG,A.mO,A.DS,A.DV,A.DU,A.z2,A.yZ,A.yJ])
q(A.ct,A.h3)
p(A.a1,[A.dr,A.be,A.hc,A.jR])
p(A.ao,[A.d2,A.cQ,A.ix,A.jg,A.iY,A.jH,A.fw,A.i0,A.bQ,A.fX,A.jf,A.cM,A.ib])
q(A.eB,A.J)
q(A.bS,A.eB)
p(A.i8,[A.DH,A.ni,A.ol,A.om,A.BM,A.BL,A.mp,A.yk,A.yp,A.yo,A.ym,A.yl,A.ys,A.yr,A.yq,A.nu,A.Bm,A.Bl,A.oy,A.ox,A.Ac,A.Ab,A.of,A.oe,A.CQ,A.BT,A.BS,A.id,A.CJ,A.CK,A.n7,A.no,A.lY,A.mM,A.mA,A.mH,A.mI,A.mJ,A.mK,A.mF,A.mG,A.mB,A.mC,A.mD,A.mE,A.mL,A.z4,A.ky,A.ko,A.ku,A.kt,A.ks,A.lD,A.lC,A.lE,A.lB,A.lF,A.lA,A.lG,A.lz,A.ly,A.lf,A.le,A.lg,A.kG,A.kU,A.kT,A.kJ,A.kO,A.kI,A.kR,A.kH,A.l4,A.l3,A.l5,A.l2,A.l6,A.l1,A.l8,A.l0,A.l9,A.l_,A.ln,A.ll,A.lo,A.lk,A.lp,A.lj,A.lq,A.li,A.op,A.on,A.or,A.oo,A.oK,A.oE,A.oG,A.oH,A.vl,A.vk,A.vj,A.oQ,A.oP,A.oR,A.oO,A.oS,A.oN,A.oT,A.oM,A.vA,A.vw,A.vB,A.vv,A.vC,A.vu,A.vD,A.vt,A.vE,A.vs,A.vF,A.vr,A.vG,A.vq,A.vH,A.vp,A.vI,A.vo,A.vJ,A.vn,A.vb,A.v7,A.vc,A.ph,A.pf,A.pi,A.pe,A.pj,A.pd,A.pk,A.pc,A.pl,A.pb,A.pm,A.pa,A.w8,A.vX,A.vV,A.vY,A.w5,A.w0,A.w1,A.w2,A.w3,A.us,A.uQ,A.uH,A.up,A.uv,A.un,A.uw,A.ux,A.uy,A.uA,A.tI,A.tJ,A.qj,A.qm,A.qi,A.qn,A.qq,A.qe,A.qf,A.qg,A.u6,A.uf,A.ue,A.ug,A.ud,A.uh,A.uc,A.r0,A.rf,A.r8,A.r7,A.r6,A.r5,A.rd,A.r4,A.re,A.r3,A.rg,A.tU,A.tT,A.tV,A.tS,A.tW,A.tR,A.tX,A.tQ,A.tY,A.tP,A.tZ,A.tO,A.u_,A.tN,A.u0,A.tM,A.u1,A.tL,A.t1,A.t2,A.td,A.to,A.rU,A.tz,A.rT,A.tA,A.rS,A.tB,A.rR,A.tC,A.rQ,A.tD,A.rP,A.tE,A.rN,A.t3,A.rM,A.t4,A.rL,A.t5,A.rK,A.t6,A.rJ,A.t7,A.rI,A.t8,A.rH,A.t9,A.rG,A.ta,A.rF,A.tb,A.rE,A.tc,A.rC,A.te,A.rB,A.tf,A.rA,A.tg,A.rz,A.th,A.ry,A.ti,A.rx,A.tj,A.rw,A.tk,A.rv,A.tl,A.ru,A.tm,A.rt,A.tn,A.t_,A.tp,A.rZ,A.tq,A.rY,A.tr,A.rX,A.ts,A.rW,A.tt,A.rV,A.tu,A.rO,A.tv,A.rD,A.tw,A.rs,A.tx,A.rr,A.ty,A.rq,A.qr,A.q5,A.qs,A.qt,A.q3,A.qE,A.q2,A.qP,A.q1,A.qU,A.q0,A.qV,A.q_,A.qW,A.pZ,A.qX,A.pY,A.qY,A.pX,A.qZ,A.pW,A.qu,A.qv,A.pV,A.qw,A.qx,A.qy,A.pT,A.qz,A.qA,A.pS,A.qB,A.pR,A.qD,A.pQ,A.qG,A.pP,A.qH,A.pO,A.qI,A.q9,A.pD,A.pC,A.pA,A.pB,A.q6,A.qL,A.q4,A.qM,A.pU,A.qN,A.r_,A.pJ,A.pI,A.pH,A.qQ,A.ve,A.vR,A.vQ,A.vS,A.vP,A.vT,A.vO,A.p0,A.oZ,A.p1,A.oY,A.p2,A.oX,A.p3,A.p4,A.uT,A.uU,A.uY,A.uS,A.uZ,A.uR,A.wG,A.wC,A.wE,A.wK,A.wL,A.wJ,A.wM,A.wI,A.wF,A.wy,A.wz,A.wA,A.wB,A.wD,A.yj,A.wY,A.wT,A.wU,A.wQ,A.wV,A.wW,A.wP,A.xa,A.xk,A.x6,A.xl,A.x5,A.xm,A.xn,A.xo,A.x4,A.xp,A.x3,A.xr,A.x2,A.xb,A.x1,A.xc,A.x0,A.x_,A.xe,A.xf,A.xg,A.xh,A.xi,A.xj,A.yi,A.y6,A.y8,A.y4,A.y9,A.ya,A.yb,A.yd,A.ye,A.y0,A.xY,A.xV,A.xT,A.xW,A.xS,A.xX,A.xR,A.y1,A.xU,A.xu,A.xt,A.xD,A.xE,A.xJ,A.xC,A.xK,A.xA,A.xw,A.xB,A.xv,A.xL,A.xz,A.xM,A.xy,A.xN,A.xx,A.zq,A.zi,A.zd,A.za,A.ze,A.z9,A.zf,A.z8,A.zg,A.z7,A.zh,A.z6,A.zm,A.zl,A.zk,A.zj,A.zQ,A.zP,A.zI,A.zF,A.A0,A.zZ,A.A1,A.zY,A.zW,A.zV,A.zX,A.zS,A.Ah,A.Ag,A.Ak,A.Af,A.Al,A.Am,A.Ae,A.An,A.Ao,A.Av,A.At,A.Aw,A.As,A.Ax,A.Ar,A.AN,A.AC,A.AO,A.AK,A.AP,A.AJ,A.AS,A.AI,A.AT,A.AH,A.AU,A.AG,A.AV,A.AF,A.AW,A.AE,A.AY,A.AD,A.AZ,A.AB,A.AQ,A.AA,A.AR,A.Az,A.Bd,A.Bg,A.Bc,A.Bh,A.Bb,A.Bi,A.Ba,A.B4,A.B2,A.D_,A.BZ,A.Cp,A.CA,A.Cx,A.BG,A.BF,A.BH,A.BE,A.BC,A.BD,A.By,A.Bz,A.Bu,A.Bx,A.Bn,A.Bo,A.Cg,A.Ch,A.Ci,A.CD,A.Dm,A.ws,A.wf,A.wd,A.we,A.wh,A.wi,A.wj,A.wg,A.yv,A.yO,A.yP,A.yL,A.yR,A.yY,A.yI,A.yx,A.yy,A.yw,A.yH,A.yT,A.yz,A.zy,A.zx,A.zv,A.CN,A.CM,A.oc])
p(A.N,[A.P,A.dA,A.aX,A.bW,A.aH,A.hd])
p(A.P,[A.c_,A.U,A.cI,A.jS])
q(A.dz,A.bX)
q(A.fm,A.dQ)
q(A.ei,A.cK)
q(A.dy,A.bV)
p(A.aU,[A.eP,A.de,A.cj])
q(A.C,A.eP)
p(A.de,[A.as,A.eQ,A.eR])
p(A.cj,[A.ck,A.eS,A.cl,A.df,A.ht])
p(A.eh,[A.a9,A.cw])
p(A.cJ,[A.fj,A.hw])
q(A.du,A.fj)
q(A.cz,A.is)
q(A.fH,A.cQ)
p(A.jd,[A.j7,A.ee])
p(A.be,[A.fv,A.fu,A.eN])
q(A.d4,A.d5)
p(A.fD,[A.iE,A.b_])
p(A.b_,[A.hm,A.ho])
q(A.hn,A.hm)
q(A.fC,A.hn)
q(A.hp,A.ho)
q(A.bx,A.hp)
p(A.fC,[A.iF,A.iG])
p(A.bx,[A.iH,A.iI,A.iJ,A.iK,A.fE,A.fF,A.cD])
q(A.eU,A.jH)
q(A.aI,A.eC)
p(A.aT,[A.dP,A.hz,A.h7,A.hk,A.h8])
q(A.da,A.eT)
q(A.eD,A.hz)
q(A.eE,A.h2)
p(A.cU,[A.dW,A.jA])
q(A.hl,A.da)
q(A.hf,A.hc)
p(A.hw,[A.e0,A.c4])
q(A.hI,A.fy)
q(A.dS,A.hI)
p(A.cu,[A.d1,A.i2,A.iy])
p(A.d1,[A.i_,A.iB,A.jl])
p(A.ic,[A.BO,A.BN,A.lT,A.mY,A.mX,A.nI,A.nH])
p(A.BO,[A.kF,A.n_])
p(A.BN,[A.kE,A.mZ])
q(A.jr,A.lZ)
q(A.iz,A.fw)
q(A.zs,A.zt)
p(A.bQ,[A.ev,A.ir])
q(A.jv,A.hJ)
q(A.iV,A.dt)
p(A.wb,[A.nl,A.fP,A.eJ,A.bu,A.cb,A.aK,A.bR,A.cx,A.bH])
q(A.i4,A.i3)
q(A.ef,A.dP)
q(A.iU,A.fb)
p(A.lW,[A.iW,A.fT])
q(A.j8,A.fT)
q(A.fe,A.a0)
q(A.hY,A.jo)
q(A.js,A.hY)
q(A.fh,A.js)
p(A.bF,[A.jB,A.ik,A.jD,A.jZ,A.jF])
q(A.jC,A.jB)
q(A.ii,A.jC)
q(A.jE,A.jD)
q(A.bU,A.jE)
q(A.k_,A.jZ)
q(A.iX,A.k_)
p(A.ac,[A.ey,A.hs,A.dx,A.ez,A.dD,A.hu,A.cN])
q(A.fK,A.ey)
p(A.Q,[A.fx,A.fc,A.fB])
q(A.eq,A.fx)
p(A.eq,[A.jY,A.je])
q(A.jt,A.k8)
p(A.hD,[A.wa,A.Bk])
q(A.ja,A.k5)
q(A.k4,A.ja)
q(A.es,A.fB)
p(A.es,[A.ij,A.jL,A.hv])
q(A.ih,A.ij)
q(A.iD,A.en)
q(A.bA,A.iD)
p(A.fc,[A.j5,A.j6])
q(A.ek,A.nx)
p(A.ek,[A.iS,A.jk,A.jm])
q(A.io,A.j2)
p(A.ex,[A.eK,A.j3])
q(A.ew,A.j4)
q(A.cL,A.j3)
q(A.j9,A.ew)
q(A.jG,A.h8)
p(A.ed,[A.iq,A.i7,A.fY])
p(A.ah,[A.M,A.k,A.ep,A.fq,A.eg,A.fk,A.f,A.dN,A.au,A.bI,A.bg,A.dv,A.fQ])
p(A.cN,[A.d8,A.bG,A.ej,A.eo])
p(A.bh,[A.hA,A.jJ,A.jP,A.jT])
s(A.eB,A.cf)
s(A.hM,A.J)
s(A.hm,A.J)
s(A.hn,A.av)
s(A.ho,A.J)
s(A.hp,A.av)
s(A.da,A.h1)
s(A.hI,A.k6)
s(A.js,A.ia)
s(A.jB,A.cC)
s(A.jC,A.cy)
s(A.jD,A.cC)
s(A.jE,A.cy)
s(A.jZ,A.cC)
s(A.k_,A.cy)
s(A.k8,A.oB)
s(A.k5,A.jb)
s(A.jo,A.iZ)
r(A.es,A.bz)
r(A.eq,A.bz)})()
var v={G:typeof self!="undefined"?self:globalThis,typeUniverse:{eC:new Map(),tR:{},eT:{},tPV:{},sEA:[]},mangledGlobalNames:{d:"int",K:"double",ab:"num",b:"String",A:"bool",aq:"Null",F:"List",E:"Object",B:"Map",a2:"JSObject"},mangledNames:{},types:["~()","a4<~>()","A(B<b,@>)","b(B<b,@>)","~(b)","~(a2)","a4<B<b,@>?>()","b(F<b>)","A(b)","b(b)","aq()","a4<A>()","aq(a2)","b(cc)","A(E?)","cG?(b,d)","b(E?)","~(Q)","f()","F<f>()","d()","~(B<b,@>)","A(a2)","~(A)","d(b)","A(b,b)","~(@)","b(d)","bb(d,d)","A(+(b,b))","a4<~>(B<b,@>,b)","a4<~>(B<b,@>)","A(aN)","aZ()","d(d,d)","~(~())","+(b,b,b)(b)","b?()","A(b,@)","@()","@(@)","~(E?,E?)","B<b,@>?(b)","E?(B<b,@>)","a4<~>(b)","d6(d)","F<f>(d,d)","A(E?,E?)","d(d,B<b,@>)","0^(0^,0^)<ab>","b?(d)","K(K,K)","F<b>(b)","a4<~>(b,F<d>)","aq(@)","A(K)","b(+(K,K))","A(aS)","b(W<b,b>)","A(bH)","A(d)","~(E,bo)","~(d4)","d(E?)","aq(E)","b?(b?)","A(f)","A(bT)","ac()","d(@,@)","K(K)","ab(ab,B<b,@>)","~(b,f,b)","a4<~>(d)","aq(~())","aq(E,bo)","~(b,~(a2))","+(B<b,@>,+(d,d,d,d))?(d,d)","A(+(B<b,@>,+(d,d,d,d)))","K?(d)","dO?(d,d)","~(@,@)","W<b,b>(b,b)","a4<~>(b,b,b)","a4<~>([B<b,@>?])","Q?(Q?)","d0(d,Q?)","E?(b?)","a4<~>({at:d?})","B<b,@>(b,b,B<b,@>[B<b,@>?])","A(+(b,b,b,B<b,@>))","A(bR)","@(@,b)","K(E?)","~(B<b,@>?)","F<B<b,@>>(E?)","F<b>(E?)","@(b)","b(b?)","~(E?)","d(bB)","E?(B<b,@>,b)","B<b,@>(B<b,@>,d,E?)","B<b,@>([B<b,@>])","~(b?[B<b,@>?])","~(b,A?{add:A})","F<f>(B<b,@>)","0&()","F<ah>()","ah(b,b,~(b){tip:b?})","E(bB)","F<f>(B<b,@>,d)","E(aN)","B<b,@>(B<b,@>)","bT()","d(aN,aN)","~(K)","b()","F<bB>(W<E,F<aN>>)","bb()","ab(ab,ab)","cL()","f(b,b[b])","f?(b)","ah(ah)","~(+file,how,key,values(b,b,F<b>,A))","~(b,F<d>)","a4<~>(E?)","d(b[cd<b>])","a4<~>(~)","d(B<b,@>,B<b,@>)","F<+(K,K)>(b,b)","~(E)","d(B<b,@>,A(B<b,@>))","F<B<b,@>>(B<b,@>)","d(W<b,d>,W<b,d>)","b(W<b,d>)","d(b,b)","a4<~>(F<B<b,@>>,b)","a4<b?>(b[b])","~(fW)","B<b,@>(E)","@(B<b,@>)","0&(b,d?)","b(b(b))","E?(E?)","b(B<b,b>)","q<f>(q<ah>)","cG?(d,F<+(b,b)>)","A(et[d])","b(b?,b)","b(b2)","~(b,d)","b?(b)","aq(@,bo)","aq(b,b[E?])","~(b?)","~(q<ah>,b)","d?(b)","a4<~>(+(b,b?)?)","d(+(d,d,+(b,b,~())),+(d,d,+(b,b,~())))","~(na<F<d>>)","aq(~)","ac(f)","~(ab,ab,F<f>)","A(+(b,b,~()))","A(dI)","aq(a2?)","~(F<d>)","K(d)","~(a2,d)","ac(d,d)","d(+(d,b),+(d,b))","b?(dO)","~(aS)","f(b,b?,ab,ab{filter:b?})","er()","~(d,@)","~(E[bo?])","d(b{onError:d(b)?,radix:d?})","d(Q,Q)","ac(ah)","~(b,b)"],interceptorsByTag:null,leafTags:null,arrayRti:Symbol("$ti"),rttc:{"2;":(a,b)=>c=>c instanceof A.C&&a.b(c.a)&&b.b(c.b),"3;":(a,b,c)=>d=>d instanceof A.as&&a.b(d.a)&&b.b(d.b)&&c.b(d.c),"3;cursor,n,text":(a,b,c)=>d=>d instanceof A.eQ&&a.b(d.a)&&b.b(d.b)&&c.b(d.c),"3;text,values,why":(a,b,c)=>d=>d instanceof A.eR&&a.b(d.a)&&b.b(d.b)&&c.b(d.c),"4;":a=>b=>b instanceof A.ck&&A.ke(a,b.a),"4;cursor,item,name,text":a=>b=>b instanceof A.eS&&A.ke(a,b.a),"4;file,how,key,values":a=>b=>b instanceof A.cl&&A.ke(a,b.a),"4;header,name,range,sheet":a=>b=>b instanceof A.df&&A.ke(a,b.a),"4;item,name,text,why":a=>b=>b instanceof A.ht&&A.ke(a,b.a)}}
A.KT(v.typeUniverse,JSON.parse('{"cB":"d3","iR":"d3","d9":"d3","Nw":"d5","iv":{"A":[],"aj":[]},"fs":{"aq":[],"aj":[]},"ft":{"a2":[]},"d3":{"a2":[]},"O":{"F":["1"],"N":["1"],"a2":[],"q":["1"],"aW":["1"]},"iu":{"fO":[]},"mV":{"O":["1"],"F":["1"],"N":["1"],"a2":[],"q":["1"],"aW":["1"]},"bt":{"a5":["1"]},"dE":{"K":[],"ab":[],"ay":["ab"]},"fr":{"K":[],"d":[],"ab":[],"ay":["ab"],"aj":[]},"iw":{"K":[],"ab":[],"ay":["ab"],"aj":[]},"cA":{"b":[],"ay":["b"],"et":[],"aW":["@"],"aj":[]},"db":{"q":["2"]},"ff":{"a5":["2"]},"dq":{"db":["1","2"],"q":["2"],"q.E":"2"},"h6":{"dq":["1","2"],"db":["1","2"],"N":["2"],"q":["2"],"q.E":"2"},"h3":{"J":["2"],"F":["2"],"db":["1","2"],"N":["2"],"q":["2"]},"ct":{"h3":["1","2"],"J":["2"],"F":["2"],"db":["1","2"],"N":["2"],"q":["2"],"J.E":"2","q.E":"2"},"dr":{"a1":["3","4"],"B":["3","4"],"a1.K":"3","a1.V":"4"},"d2":{"ao":[]},"bS":{"J":["d"],"cf":["d"],"F":["d"],"N":["d"],"q":["d"],"J.E":"d","cf.E":"d"},"N":{"q":["1"]},"P":{"N":["1"],"q":["1"]},"c_":{"P":["1"],"N":["1"],"q":["1"],"q.E":"1","P.E":"1"},"S":{"a5":["1"]},"bX":{"q":["2"],"q.E":"2"},"dz":{"bX":["1","2"],"N":["2"],"q":["2"],"q.E":"2"},"fA":{"a5":["2"]},"U":{"P":["2"],"N":["2"],"q":["2"],"q.E":"2","P.E":"2"},"y":{"q":["1"],"q.E":"1"},"cS":{"a5":["1"]},"dB":{"q":["2"],"q.E":"2"},"fp":{"a5":["2"]},"dQ":{"q":["1"],"q.E":"1"},"fm":{"dQ":["1"],"N":["1"],"q":["1"],"q.E":"1"},"dR":{"a5":["1"]},"cK":{"q":["1"],"q.E":"1"},"ei":{"cK":["1"],"N":["1"],"q":["1"],"q.E":"1"},"fR":{"a5":["1"]},"dA":{"N":["1"],"q":["1"],"q.E":"1"},"fn":{"a5":["1"]},"fZ":{"q":["1"],"q.E":"1"},"h_":{"a5":["1"]},"dJ":{"q":["1"],"q.E":"1"},"fG":{"a5":["1"]},"bV":{"q":["+(d,1)"],"q.E":"+(d,1)"},"dy":{"bV":["1"],"N":["+(d,1)"],"q":["+(d,1)"],"q.E":"+(d,1)"},"a6":{"a5":["+(d,1)"]},"eB":{"J":["1"],"cf":["1"],"F":["1"],"N":["1"],"q":["1"]},"cI":{"P":["1"],"N":["1"],"q":["1"],"q.E":"1","P.E":"1"},"C":{"eP":[],"aU":[]},"as":{"de":[],"aU":[]},"eQ":{"de":[],"aU":[]},"eR":{"de":[],"aU":[]},"ck":{"cj":[],"aU":[]},"eS":{"cj":[],"aU":[]},"cl":{"cj":[],"aU":[]},"df":{"cj":[],"aU":[]},"ht":{"cj":[],"aU":[]},"eh":{"B":["1","2"]},"a9":{"eh":["1","2"],"B":["1","2"]},"hh":{"q":["1"],"q.E":"1"},"e1":{"a5":["1"]},"cw":{"eh":["1","2"],"B":["1","2"]},"fj":{"cJ":["1"],"cd":["1"],"N":["1"],"q":["1"]},"du":{"fj":["1"],"cJ":["1"],"cd":["1"],"N":["1"],"q":["1"]},"is":{"bc":[],"cv":[]},"cz":{"bc":[],"cv":[]},"fH":{"cQ":[],"ao":[]},"ix":{"ao":[]},"jg":{"ao":[]},"iN":{"aQ":[]},"hx":{"bo":[]},"bc":{"cv":[]},"i8":{"bc":[],"cv":[]},"i9":{"bc":[],"cv":[]},"jd":{"bc":[],"cv":[]},"j7":{"bc":[],"cv":[]},"ee":{"bc":[],"cv":[]},"iY":{"ao":[]},"be":{"a1":["1","2"],"iC":["1","2"],"B":["1","2"],"a1.K":"1","a1.V":"2"},"aX":{"N":["1"],"q":["1"],"q.E":"1"},"dG":{"a5":["1"]},"bW":{"N":["1"],"q":["1"],"q.E":"1"},"bw":{"a5":["1"]},"aH":{"N":["W<1,2>"],"q":["W<1,2>"],"q.E":"W<1,2>"},"dF":{"a5":["W<1,2>"]},"fv":{"be":["1","2"],"a1":["1","2"],"iC":["1","2"],"B":["1","2"],"a1.K":"1","a1.V":"2"},"fu":{"be":["1","2"],"a1":["1","2"],"iC":["1","2"],"B":["1","2"],"a1.K":"1","a1.V":"2"},"eP":{"aU":[]},"de":{"aU":[]},"cj":{"aU":[]},"ca":{"J1":[],"et":[]},"eO":{"fL":[],"cc":[]},"jn":{"q":["fL"],"q.E":"fL"},"cT":{"a5":["fL"]},"cO":{"cc":[]},"k1":{"q":["cc"],"q.E":"cc"},"k2":{"a5":["cc"]},"d4":{"d5":[],"a2":[],"fd":[],"aj":[]},"cD":{"bx":[],"eA":[],"J":["d"],"b_":["d"],"F":["d"],"bv":["d"],"N":["d"],"a2":[],"az":[],"aW":["d"],"q":["d"],"av":["d"],"aj":[],"J.E":"d","av.E":"d"},"d5":{"a2":[],"fd":[],"aj":[]},"fD":{"a2":[],"az":[]},"k7":{"fd":[]},"iE":{"m_":[],"a2":[],"az":[],"aj":[]},"b_":{"bv":["1"],"a2":[],"az":[],"aW":["1"]},"fC":{"J":["K"],"b_":["K"],"F":["K"],"bv":["K"],"N":["K"],"a2":[],"az":[],"aW":["K"],"q":["K"],"av":["K"]},"bx":{"J":["d"],"b_":["d"],"F":["d"],"bv":["d"],"N":["d"],"a2":[],"az":[],"aW":["d"],"q":["d"],"av":["d"]},"iF":{"mn":[],"J":["K"],"b_":["K"],"F":["K"],"bv":["K"],"N":["K"],"a2":[],"az":[],"aW":["K"],"q":["K"],"av":["K"],"aj":[],"J.E":"K","av.E":"K"},"iG":{"mo":[],"J":["K"],"b_":["K"],"F":["K"],"bv":["K"],"N":["K"],"a2":[],"az":[],"aW":["K"],"q":["K"],"av":["K"],"aj":[],"J.E":"K","av.E":"K"},"iH":{"bx":[],"mQ":[],"J":["d"],"b_":["d"],"F":["d"],"bv":["d"],"N":["d"],"a2":[],"az":[],"aW":["d"],"q":["d"],"av":["d"],"aj":[],"J.E":"d","av.E":"d"},"iI":{"bx":[],"mR":[],"J":["d"],"b_":["d"],"F":["d"],"bv":["d"],"N":["d"],"a2":[],"az":[],"aW":["d"],"q":["d"],"av":["d"],"aj":[],"J.E":"d","av.E":"d"},"iJ":{"bx":[],"mS":[],"J":["d"],"b_":["d"],"F":["d"],"bv":["d"],"N":["d"],"a2":[],"az":[],"aW":["d"],"q":["d"],"av":["d"],"aj":[],"J.E":"d","av.E":"d"},"iK":{"bx":[],"nB":[],"J":["d"],"b_":["d"],"F":["d"],"bv":["d"],"N":["d"],"a2":[],"az":[],"aW":["d"],"q":["d"],"av":["d"],"aj":[],"J.E":"d","av.E":"d"},"fE":{"bx":[],"nC":[],"J":["d"],"b_":["d"],"F":["d"],"bv":["d"],"N":["d"],"a2":[],"az":[],"aW":["d"],"q":["d"],"av":["d"],"aj":[],"J.E":"d","av.E":"d"},"fF":{"bx":[],"nD":[],"J":["d"],"b_":["d"],"F":["d"],"bv":["d"],"N":["d"],"a2":[],"az":[],"aW":["d"],"q":["d"],"av":["d"],"aj":[],"J.E":"d","av.E":"d"},"hC":{"Jd":[]},"jH":{"ao":[]},"eU":{"cQ":[],"ao":[]},"hB":{"fW":[]},"h0":{"fi":["1"]},"e4":{"a5":["1"]},"cm":{"q":["1"],"q.E":"1"},"b9":{"ao":[]},"eC":{"fi":["1"]},"aI":{"eC":["1"],"fi":["1"]},"a_":{"a4":["1"]},"dP":{"aT":["1"]},"eT":{"EC":["1"],"dc":["1"]},"da":{"h1":["1"],"eT":["1"],"EC":["1"],"dc":["1"]},"eD":{"hz":["1"],"aT":["1"],"aT.T":"1"},"eE":{"h2":["1"],"d7":["1"],"dc":["1"]},"h2":{"d7":["1"],"dc":["1"]},"hz":{"aT":["1"]},"dW":{"cU":["1"]},"jA":{"cU":["@"]},"jz":{"cU":["@"]},"eI":{"d7":["1"]},"h7":{"aT":["1"],"aT.T":"1"},"hk":{"aT":["1"],"aT.T":"1"},"hl":{"da":["1"],"h1":["1"],"eT":["1"],"na":["1"],"EC":["1"],"dc":["1"]},"hc":{"a1":["1","2"],"B":["1","2"]},"hf":{"hc":["1","2"],"a1":["1","2"],"B":["1","2"],"a1.K":"1","a1.V":"2"},"hd":{"N":["1"],"q":["1"],"q.E":"1"},"he":{"a5":["1"]},"eN":{"be":["1","2"],"a1":["1","2"],"iC":["1","2"],"B":["1","2"],"a1.K":"1","a1.V":"2"},"e0":{"cJ":["1"],"cd":["1"],"N":["1"],"q":["1"]},"cV":{"a5":["1"]},"c4":{"cJ":["1"],"FJ":["1"],"cd":["1"],"N":["1"],"q":["1"]},"e2":{"a5":["1"]},"J":{"F":["1"],"N":["1"],"q":["1"]},"a1":{"B":["1","2"]},"fy":{"B":["1","2"]},"dS":{"hI":["1","2"],"fy":["1","2"],"k6":["1","2"],"B":["1","2"]},"cJ":{"cd":["1"],"N":["1"],"q":["1"]},"hw":{"cJ":["1"],"cd":["1"],"N":["1"],"q":["1"]},"d1":{"cu":["b","F<d>"]},"jR":{"a1":["b","@"],"B":["b","@"],"a1.K":"b","a1.V":"@"},"jS":{"P":["b"],"N":["b"],"q":["b"],"q.E":"b","P.E":"b"},"i_":{"d1":[],"cu":["b","F<d>"]},"i2":{"cu":["F<d>","b"]},"fw":{"ao":[]},"iz":{"ao":[]},"iy":{"cu":["E?","b"]},"iB":{"d1":[],"cu":["b","F<d>"]},"jl":{"d1":[],"cu":["b","F<d>"]},"b2":{"ay":["b2"]},"K":{"ab":[],"ay":["ab"]},"c8":{"ay":["c8"]},"d":{"ab":[],"ay":["ab"]},"F":{"N":["1"],"q":["1"]},"ab":{"ay":["ab"]},"fL":{"cc":[]},"cd":{"N":["1"],"q":["1"]},"b":{"ay":["b"],"et":[]},"i0":{"ao":[]},"cQ":{"ao":[]},"bQ":{"ao":[]},"ev":{"ao":[]},"ir":{"ao":[]},"fX":{"ao":[]},"jf":{"ao":[]},"cM":{"ao":[]},"ib":{"ao":[]},"iO":{"ao":[]},"fS":{"ao":[]},"jI":{"aQ":[]},"bn":{"aQ":[]},"k3":{"bo":[]},"ar":{"J8":[]},"hJ":{"jh":[]},"bM":{"jh":[]},"jv":{"jh":[]},"iM":{"aQ":[]},"a0":{"B":["2","3"]},"iV":{"aQ":[]},"i3":{"Ft":[]},"i4":{"Ft":[]},"ef":{"dP":["F<d>"],"aT":["F<d>"],"aT.T":"F<d>","dP.T":"F<d>"},"dt":{"aQ":[]},"iU":{"fb":[]},"j8":{"fT":[]},"fe":{"a0":["b","b","1"],"B":["b","1"],"a0.K":"b","a0.V":"1","a0.C":"b"},"fh":{"hY":[]},"bF":{"fM":[]},"ii":{"cC":[],"cy":[],"bF":[],"FW":[],"fM":[]},"ik":{"bF":[],"FY":[],"fM":[]},"bU":{"cC":[],"cy":[],"bF":[],"FX":[],"fM":[]},"iX":{"cC":[],"cy":[],"bF":[],"fM":[]},"fK":{"ey":[],"ac":[]},"hs":{"ac":[]},"jY":{"bz":[],"Q":[],"ba":[]},"jF":{"bF":[],"fM":[]},"k4":{"ja":[]},"Q":{"ba":[]},"Nv":{"Q":[],"ba":[]},"Nx":{"Q":[],"ba":[]},"cN":{"ac":[]},"fc":{"Q":[],"ba":[]},"dx":{"ac":[]},"ih":{"bz":[],"Q":[],"ba":[]},"ij":{"bz":[],"Q":[],"ba":[]},"ez":{"ac":[]},"je":{"bz":[],"Q":[],"ba":[]},"dD":{"ac":[]},"jL":{"bz":[],"Q":[],"ba":[]},"hu":{"ac":[]},"hv":{"bz":[],"Q":[],"ba":[]},"iD":{"en":[]},"bA":{"en":[]},"fx":{"Q":[],"ba":[]},"fB":{"Q":[],"ba":[]},"es":{"bz":[],"Q":[],"ba":[]},"eq":{"bz":[],"Q":[],"ba":[]},"j5":{"Q":[],"ba":[]},"ey":{"ac":[]},"j6":{"Q":[],"ba":[]},"iQ":{"aQ":[]},"iS":{"ek":[]},"jk":{"ek":[]},"jm":{"ek":[]},"io":{"bZ":[],"ay":["bZ"]},"eK":{"cL":[],"ce":[],"ay":["ce"]},"bZ":{"ay":["bZ"]},"j2":{"bZ":[],"ay":["bZ"]},"ce":{"ay":["ce"]},"j3":{"ce":[],"ay":["ce"]},"j4":{"aQ":[]},"ew":{"bn":[],"aQ":[]},"ex":{"ce":[],"ay":["ce"]},"cL":{"ce":[],"ay":["ce"]},"j9":{"bn":[],"aQ":[]},"h8":{"aT":["1"]},"jG":{"h8":["1"],"aT":["1"],"aT.T":"1"},"h9":{"d7":["1"]},"dC":{"aQ":[]},"iq":{"ed":[]},"i7":{"ed":[]},"f":{"ah":[]},"M":{"ah":[]},"k":{"ah":[]},"ep":{"ah":[]},"fq":{"ah":[]},"eg":{"ah":[]},"fk":{"ah":[]},"dN":{"ah":[]},"au":{"ah":[]},"bI":{"ah":[]},"bg":{"ah":[]},"dv":{"ah":[]},"fQ":{"ah":[]},"dK":{"Eg":[]},"hW":{"Eg":[]},"d8":{"cN":[],"ac":[]},"bG":{"cN":[],"ac":[]},"ej":{"cN":[],"ac":[]},"eo":{"cN":[],"ac":[]},"hA":{"bh":["d8"],"bh.T":"d8"},"jJ":{"bh":["bG"],"bh.T":"bG"},"jP":{"bh":["ej"],"bh.T":"ej"},"jT":{"bh":["eo"],"bh.T":"eo"},"fY":{"ed":[]},"m_":{"az":[]},"mS":{"F":["d"],"N":["d"],"az":[],"q":["d"]},"eA":{"F":["d"],"N":["d"],"az":[],"q":["d"]},"nD":{"F":["d"],"N":["d"],"az":[],"q":["d"]},"mQ":{"F":["d"],"N":["d"],"az":[],"q":["d"]},"nB":{"F":["d"],"N":["d"],"az":[],"q":["d"]},"mR":{"F":["d"],"N":["d"],"az":[],"q":["d"]},"nC":{"F":["d"],"N":["d"],"az":[],"q":["d"]},"mn":{"F":["K"],"N":["K"],"az":[],"q":["K"]},"mo":{"F":["K"],"N":["K"],"az":[],"q":["K"]}}'))
A.KS(v.typeUniverse,JSON.parse('{"eB":1,"hM":2,"b_":1,"cU":1,"hw":1,"ic":2,"jb":1}'))
var u={v:"\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\u03f6\x00\u0404\u03f4 \u03f4\u03f6\u01f6\u01f6\u03f6\u03fc\u01f4\u03ff\u03ff\u0584\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u05d4\u01f4\x00\u01f4\x00\u0504\u05c4\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u0400\x00\u0400\u0200\u03f7\u0200\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u0200\u0200\u0200\u03f7\x00",s:" must not be greater than the number of characters in the file, ",l:"Cannot extract a file path from a URI with a fragment component",y:"Cannot extract a file path from a URI with a query component",j:"Cannot extract a non-Windows file path from a file URI with an authority",c:"Error handler must accept one Object or one Object and a StackTrace as arguments, and return a value of the returned future's type",w:"Nicht \xfcbernommen: Die Zeilen der Tabelle sind inzwischen andere. Bitte noch einmal.",x:"Text nodes cannot have children removed from them.",m:"Was die Formel erg\xe4be: Die Spalte zeigt es schon, \xfcbernommen ist es noch nicht. Ein Klick auf einen Spaltenkopf schreibt die Spalte in die Formel."}
var t=(function rtii(){var s=A.aA
return{bm:s("@<~>"),q:s("f"),B:s("b9"),lo:s("fd"),fW:s("m_"),kj:s("fe<b>"),c0:s("bR"),dA:s("bS"),fo:s("bT"),ja:s("ay<@>"),d6:s("fi<B<b,@>>"),kn:s("fi<E?>"),aI:s("ac"),w:s("a9<b,b>"),lq:s("du<b>"),cs:s("b2"),x:s("dx"),jS:s("c8"),V:s("N<@>"),R:s("Q"),fz:s("ao"),lL:s("im"),mA:s("aQ"),d9:s("bG"),pk:s("mn"),kI:s("mo"),lW:s("bn"),gF:s("dD"),d:s("cv"),dl:s("a4<~>()"),fh:s("cy"),id:s("cz<K>"),m6:s("mQ"),jK:s("mR"),jx:s("mS"),d7:s("q<ah>"),bq:s("q<b>"),e7:s("q<@>"),fm:s("q<d>"),h:s("O<f>"),bZ:s("O<bb>"),iT:s("O<bT>"),i:s("O<ac>"),as:s("O<ig>"),he:s("O<fl>"),il:s("O<Q>"),e:s("O<a2>"),G:s("O<aZ>"),E:s("O<F<b>>"),ic:s("O<B<b,E>>"),r:s("O<B<b,b>>"),t:s("O<B<b,@>>"),ke:s("O<B<b,E?>>"),kU:s("O<dI>"),aA:s("O<cD>"),J:s("O<E>"),T:s("O<ah>"),bh:s("O<+(B<b,@>,+(d,d,d,d))>"),I:s("O<+(b,b)>"),fU:s("O<+(K,K)>"),n8:s("O<+(d,+(b,b,~()))>"),fR:s("O<+(d,b)>"),cY:s("O<+(b,b,b)>"),gm:s("O<+(b,b,~())>"),mD:s("O<+(b,K,b)>"),jb:s("O<+(d,d,+(b,b,~()))>"),fB:s("O<+(b,b,b,B<b,@>)>"),bW:s("O<ai>"),kN:s("O<aS>"),s:s("O<b>"),n7:s("O<fW>"),g7:s("O<aN>"),dg:s("O<bB>"),gk:s("O<K>"),dG:s("O<@>"),_:s("O<d>"),kC:s("O<a2?>"),dM:s("O<E?>"),o:s("O<b?>"),g2:s("O<ab>"),f7:s("O<~()>"),iy:s("aW<@>"),D:s("fs"),m:s("a2"),U:s("cB"),dX:s("bv<@>"),er:s("en"),nB:s("bH"),de:s("F<f>"),kT:s("F<ac>"),jB:s("F<Q>"),bO:s("F<F<b>>"),p:s("F<B<b,@>>"),ez:s("F<E>"),lX:s("F<+(b,b)>"),bG:s("F<+(b,b,~())>"),a:s("F<b>"),j:s("F<@>"),L:s("F<d>"),kS:s("F<E?>"),eU:s("F<aN?>"),gc:s("W<b,b>"),jA:s("W<b,d>"),lO:s("W<E,F<aN>>"),je:s("B<b,b>"),P:s("B<b,@>"),f:s("B<@,@>"),lb:s("B<b,E?>"),f5:s("B<@,B<b,@>>"),d2:s("B<E?,E?>"),gQ:s("U<b,b>"),iZ:s("U<b,@>"),iu:s("U<b,d>"),e0:s("U<K,K>"),br:s("er"),jT:s("dI"),mV:s("cC"),o1:s("na<F<d>>"),eb:s("d4"),aj:s("bx"),hD:s("cD"),lJ:s("dJ<a2>"),ia:s("dJ<b>"),b:s("aq"),K:s("E"),j9:s("ah"),m4:s("et"),lZ:s("Ny"),aK:s("+()"),gv:s("+(F<B<b,@>>,F<d>)"),jh:s("+(B<b,@>,+(d,d,d,d))"),O:s("+(b,b)"),aL:s("+(K,K)"),hP:s("+(d,+(b,b,~()))"),bP:s("+(d,b)"),gn:s("+(d,d)"),fe:s("+(E?,E?)"),c4:s("+(b,b,~())"),kO:s("+(K,K,K)"),bS:s("+(d,d,+(b,b,~()))"),aN:s("+(E?,E?,E?)"),gE:s("+(ab,ab,F<f>)"),aY:s("+(b,b,b,B<b,@>)"),eu:s("+file,how,key,values(b,b,F<b>,A)"),kp:s("+(E?,E?,E?,E?)"),F:s("fL"),bY:s("FW"),mj:s("FX"),fX:s("bz"),e8:s("FY"),cD:s("iW"),ge:s("aS"),gi:s("cd<b>"),hq:s("bZ"),hs:s("ce"),ol:s("cL"),l:s("bo"),mi:s("cN"),ft:s("ey"),hL:s("fT"),N:s("b"),W:s("b(cc)"),gL:s("b(b)"),oI:s("ez"),hU:s("fW"),aJ:s("aj"),do:s("cQ"),jv:s("az"),hM:s("nB"),mC:s("nC"),nn:s("nD"),ev:s("eA"),cx:s("d9"),ph:s("dS<b,b>"),jJ:s("jh"),mf:s("bA<a2>"),o0:s("bA<dM>"),mN:s("bA<b>"),gI:s("bA<d>"),mX:s("y<f>"),o8:s("y<bR>"),fM:s("y<bH>"),g3:s("y<+(b,b)>"),gV:s("y<+(b,b,b,B<b,@>)>"),k:s("y<b>"),lS:s("fZ<b>"),du:s("aI<B<b,@>>"),iq:s("aI<eA>"),mE:s("aI<E?>"),ep:s("aI<+(b,F<d>)?>"),jk:s("aI<b?>"),ou:s("aI<~>"),oU:s("da<F<d>>"),gX:s("jG<a2>"),dL:s("a_<B<b,@>>"),jz:s("a_<eA>"),j_:s("a_<@>"),hy:s("a_<d>"),ny:s("a_<E?>"),ln:s("a_<+(b,F<d>)?>"),aq:s("a_<b?>"),cU:s("a_<~>"),C:s("aN"),mp:s("hf<E?,E?>"),nR:s("bB"),e6:s("hk<F<d>>"),pj:s("hs"),cf:s("hu"),d1:s("hy<E?>"),h9:s("cm<f>"),kP:s("cm<a2>"),y:s("A"),cj:s("A(f)"),l4:s("A(bR)"),bD:s("A(a2)"),ms:s("A(bH)"),kd:s("A(B<b,@>)"),iW:s("A(E)"),kz:s("A(+(b,b))"),k7:s("A(+(b,b,b,B<b,@>))"),gS:s("A(b)"),aP:s("A(aN)"),c:s("K"),f3:s("K(K)"),z:s("@"),mY:s("@()"),mq:s("@(E)"),ng:s("@(E,bo)"),ha:s("@(b)"),S:s("d"),nI:s("d(b)"),n2:s("bF?"),c_:s("Q?"),gK:s("a4<aq>?"),mU:s("a2?"),g:s("F<@>?"),lG:s("B<b,b>?"),Q:s("B<b,@>?"),Y:s("B<@,@>?"),bN:s("B<b,B<b,@>>?"),oq:s("B<b,~(a2)>?"),eo:s("cD?"),X:s("E?"),a9:s("+(b,b?)?"),cR:s("+(b,B<b,@>,b2)?"),ak:s("+text,values,why(b,B<d,@>?,b?)?"),bz:s("+file,how,key,values(b,b,F<b>,A)?"),an:s("cd<Q>?"),fw:s("bo?"),u:s("b?"),bo:s("b(B<b,@>)?"),A:s("b(cc)?"),nh:s("eA?"),lT:s("cU<@>?"),np:s("c3<@,@>?"),dd:s("aN?"),nF:s("jU?"),o9:s("A?"),jX:s("K?"),aV:s("d?"),gs:s("d(b)?"),ae:s("ab?"),Z:s("~()?"),aT:s("~(B<b,@>)?"),ov:s("~(b)?"),n:s("ab"),H:s("~"),M:s("~()"),p9:s("~(Q)"),v:s("~(a2)"),nw:s("~(F<d>)"),i6:s("~(E)"),b9:s("~(E,bo)"),eF:s("~(b)"),lc:s("~(b,@)"),my:s("~(fW)"),lD:s("~(d,@)")}})();(function constants(){var s=hunkHelpers.makeConstList
B.bb=J.it.prototype
B.b=J.O.prototype
B.e=J.fr.prototype
B.f=J.dE.prototype
B.a=J.cA.prototype
B.bc=J.cB.prototype
B.bd=J.ft.prototype
B.ae=A.fE.prototype
B.P=A.cD.prototype
B.aL=J.iR.prototype
B.ai=J.d9.prototype
B.d=s([],t.h)
B.c=new A.aK(0,"plain")
B.z=new A.f(null,null,null,B.d,null,"",null,null,!1,!1,null,null,B.c)
B.aV=new A.kE(!1,127)
B.aW=new A.kF(127)
B.b7=new A.h7(A.aA("h7<F<d>>"))
B.aX=new A.ef(B.b7)
B.ak=new A.cz(A.Hl(),t.id)
B.aY=new A.cz(A.Hl(),A.aA("cz<d>"))
B.aj=new A.cz(A.N4(),t.id)
B.eX=new A.lT()
B.aZ=new A.i2()
B.al=new A.fn(A.aA("fn<0&>"))
B.N=new A.fq()
B.am=function getTagFallback(o) {
  var s = Object.prototype.toString.call(o);
  return s.substring(8, s.length - 1);
}
B.b_=function() {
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
B.b4=function(getTagFallback) {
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
B.b0=function(hooks) {
  if (typeof dartExperimentalFixupGetTag != "function") return hooks;
  hooks.getTag = dartExperimentalFixupGetTag(hooks.getTag);
}
B.b3=function(hooks) {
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
B.b2=function(hooks) {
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
B.b1=function(hooks) {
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
B.an=function(hooks) { return hooks; }

B.n=new A.iy()
B.x=new A.iB()
B.b5=new A.iO()
B.p=new A.np()
B.u=new A.jl()
B.b6=new A.nI()
B.t=new A.od()
B.f1=new A.wa("em",2)
B.eY=new A.oi()
B.a6=new A.jz()
B.S=new A.k3()
B.f0=new A.jt("yellow")
B.f2=new A.Bk("rem",1)
B.f_=new A.jt("red")
B.b8=new A.k4()
B.A=new A.cx(0,"plain")
B.a7=new A.bb("",!1,B.A,null,null,null,null,null,null)
B.a8=new A.bR(0,"bar")
B.ao=new A.bR(1,"line")
B.Y=new A.bR(2,"spread")
B.b9=new A.c8(0)
B.ba=new A.c8(25e4)
B.ap=new A.c8(3e6)
B.aq=new A.bu(0,"up")
B.ar=new A.bu(1,"down")
B.as=new A.bu(2,"left")
B.at=new A.bu(3,"right")
B.au=new A.bu(4,"pageUp")
B.av=new A.bu(5,"pageDown")
B.aw=new A.bu(6,"home")
B.ax=new A.bu(7,"end")
B.Z=new A.bu(8,"tab")
B.a9=new A.bu(9,"enter")
B.aa=new A.cx(1,"calc")
B.ab=new A.cx(2,"kept")
B.ac=new A.cx(3,"own")
B.ay=new A.cx(4,"stale")
B.az=new A.cx(5,"preview")
B.be=new A.mX(null)
B.bf=new A.mY(null)
B.bg=new A.mZ(!1,255)
B.bh=new A.n_(255)
B.j=new A.cb(0,"bar")
B.a_=new A.cb(1,"formula")
B.v=new A.cb(2,"page")
B.T=new A.cb(3,"lines")
B.y=new A.cb(4,"line")
B.aA=new A.cb(5,"tabs")
B.ad=new A.cb(6,"well")
B.i=new A.bH(0,"data")
B.B=new A.bH(1,"model")
B.E=new A.bH(2,"book")
B.F=new A.bH(3,"program")
B.m=new A.aK(3,"heading")
B.em=new A.k("Spalte",B.m,null,null)
B.k=new A.aK(6,"hint")
B.dT=new A.k("Eine Spalte anklicken: hier steht, was sie enth\xe4lt. Ein Klick auf einen Wert zeigt nur seine Zeilen.",B.k,null,null)
B.bi=s([B.em,B.dT],t.T)
B.aU=new A.k("Beziehungen",B.m,null,null)
B.ed=new A.k("Beziehungen hat eine Tabelle mit Daten: zuerst eine zeigen.",B.k,null,null)
B.bj=s([B.aU,B.ed],t.T)
B.aB=s([B.i,B.B,B.E,B.F],A.aA("O<bH>"))
B.e6=new A.k("Keine Tabelle dieses Namens.",B.c,null,null)
B.bB=s([B.e6],t.T)
B.cu=new A.M(B.v,B.bB,null)
B.bk=s([B.cu],t.T)
B.bl=s(["Float64","Int64","Date","Datetime","Time","Duration"],t.s)
B.bn=s(["Boolean","Date","Time"],t.s)
B.bo=s(["Tabelle","Art","Zeilen","Spalten","Woher",""],t.s)
B.aC=s(["Date","Datetime"],t.s)
B.cV=new A.C("sum","Summe")
B.cQ=new A.C("mean","Mittelwert")
B.cR=new A.C("median","Median")
B.cS=new A.C("min","Minimum")
B.cP=new A.C("max","Maximum")
B.cL=new A.C("n_unique","Anzahl verschiedener")
B.cK=new A.C("first","Erster")
B.cO=new A.C("last","Letzter")
B.a0=s([B.cV,B.cQ,B.cR,B.cS,B.cP,B.cL,B.cK,B.cO],t.I)
B.bq=s(["Feld","Wert"],t.s)
B.dV=new A.k("Abfrage",B.m,null,null)
B.dv=new A.k("Die Schritte einer Abfrage oder PivotTable stehen hier: zuerst eine zeigen.",B.k,null,null)
B.br=s([B.dV,B.dv],t.T)
B.J=s(["Int64","Float64"],t.s)
B.bs=s(["Spalte","Typ","Formel","Zahlenformat","Regel","Beschreibung",""],t.s)
B.bt=s(["List","Array"],t.s)
B.bu=s(["List","Array","Struct"],t.s)
B.aS=new A.k("Zelle",B.m,null,null)
B.dr=new A.k("Eine Zelle anklicken: hier steht ihr Wert mit allen Teilen. Listen und Strukturen lassen sich hier in jeder Tiefe \xe4ndern.",B.k,null,null)
B.bv=s([B.aS,B.dr],t.T)
B.bx=s(["","Wert",""],t.s)
B.cX=new A.C("Dieser Monat","dieser Monat")
B.cM=new A.C("Letzter Monat","letzter Monat")
B.cI=new A.C("Dieses Jahr","dieses Jahr")
B.bz=s([B.cX,B.cM,B.cI],t.I)
B.bA=s(["Time","Duration"],t.s)
B.eU=new A.k("Kein Blatt dieses Namens.",B.c,null,null)
B.bp=s([B.eU],t.T)
B.cr=new A.M(B.v,B.bp,null)
B.bC=s([B.cr],t.T)
B.dL=new A.k("Die Datenbank hat noch keine Tabellen.",B.k,null,null)
B.bw=s([B.dL],t.T)
B.co=new A.M(B.v,B.bw,null)
B.bD=s([B.co],t.T)
B.cE=new A.C("String","Text")
B.cz=new A.C("Float64","Zahl")
B.cH=new A.C("Int64","Zahl (ganz)")
B.cN=new A.C("Boolean","Wahr/Falsch")
B.cx=new A.C("Date","Datum")
B.cY=new A.C("Datetime","Datum und Zeit")
B.cF=new A.C("Time","Uhrzeit")
B.cy=new A.C("Duration","Dauer")
B.cB=new A.C("Decimal(18, 2)","Dezimalzahl, 2 Stellen")
B.cw=new A.C("Categorical","Kategorie, Werte nach Bedarf")
B.bF=s([B.cE,B.cz,B.cH,B.cN,B.cx,B.cY,B.cF,B.cy,B.cB,B.cw],t.I)
B.bI=s([],A.aA("O<Np>"))
B.K=s([],t.t)
B.bG=s([],t.J)
B.O=s([],t.T)
B.aD=s([],t.bW)
B.bJ=s([],t.kN)
B.L=s([],t.s)
B.l=s([],t.dG)
B.q=s([],t.dM)
B.bK=s([],t.I)
B.bH=s([],t.gm)
B.bL=s([],t.mD)
B.cD=new A.C("Standard",null)
B.cW=new A.C("Zahl: 1.234","#,##0")
B.cU=new A.C("Zahl: 1.234,50","#,##0.00")
B.cT=new A.C("Euro: 1.234,50 \u20ac",'#,##0.00 "\u20ac"')
B.cC=new A.C("Prozent: 12 %","0%")
B.cA=new A.C("Prozent: 12,5 %","0.0%")
B.cG=new A.C("Datum: 31.01.2026","dd.mm.yyyy")
B.bN=s([B.cD,B.cW,B.cU,B.cT,B.cC,B.cA,B.cG],A.aA("O<+(b,b?)>"))
B.bO=s(["\u25be"],t.dM)
B.bP=s(["bg","text","soft","line","t0"],t.s)
B.bQ=s(["name","cell","value"],t.s)
B.dP=new A.k("Eine Spalte oder Zelle anklicken: hier steht ihre Formel. Tippen \xe4ndert einen Wert; = beginnt eine Formel f\xfcr die ganze Spalte.",B.k,null,null)
B.bm=s([B.dP],t.T)
B.cs=new A.M(B.a_,B.bm,null)
B.bR=s([B.cs],t.T)
B.bS=s(["Tabelle","Art","Ort in der Mappe","Spalten / Zellen","Formeln","davon brauchen die Mappe"],t.s)
B.ek=new A.k("Zeichen und Farben",B.m,null,null)
B.ee=new A.k("\u0192 vor einem Spaltennamen: Die Spalte wird von einer Formel berechnet; ihre Formel steht in der Zeile \xfcber den Daten.",B.c,null,null)
B.W=new A.aK(9,"badgeOk")
B.ep=new A.k("rechnet sofort",B.W,"Die Formel rechnet hier sofort, mit demselben Ergebnis wie Excel.",null)
B.h=new A.aK(5,"soft")
B.e5=new A.k("rechnet \xfcber die Excel-Mappe",B.h,"Diese Formel rechnet Excel; ihr Wert kommt aus der Mappe.",null)
B.Q=new A.aK(8,"badgeWarn")
B.eg=new A.k("wartet auf die Mappe",B.Q,"Die Daten wurden ge\xe4ndert, die Mappe ist noch nicht gerechnet (Formeln \u203a Neu berechnen).",null)
B.eq=new A.k("Kursiv: ein Wert von vor der letzten \xc4nderung, bis die Mappe gerechnet ist.",B.c,null,null)
B.ex=new A.k("Blau hinterlegt: was eine Formel erg\xe4be, w\xe4hrend sie getippt wird.",B.c,null,null)
B.eM=new A.k("\u25b2 \u25bc im Spaltenkopf: sortiert, aufsteigend oder absteigend.",B.c,null,null)
B.dt=new A.k("\xd7 an einer Marke \xfcber den Daten: diesen Filter aufheben.",B.c,null,null)
B.dB=new A.k("+ unter oder neben der Tabelle: eine neue Zeile oder Spalte.",B.c,null,null)
B.ei=new A.k("\u03a3 in der Fu\xdfzeile: die Summe der Zahlen einer Spalte.",B.c,null,null)
B.dX=new A.k("Farbige Rahmen in der Mappe: die Tabellen und Einzelwerte, die erkannt wurden.",B.c,null,null)
B.bT=s([B.ek,B.ee,B.ep,B.e5,B.eg,B.eq,B.ex,B.eM,B.dt,B.dB,B.ei,B.dX],t.T)
B.bU=s(["header input.command","#grid","#sheets a.tab"],t.s)
B.bV=s(["source","join","filter","group","sort"],t.s)
B.bW=s([B.a8,B.ao,B.Y],A.aA("O<bR>"))
B.c9={"volatile function":0,"it reads its own column":1,"it reads rows above or below its own":2,"it reads text as numbers":3,"it depends on how far the sheet reaches":4,"a column it reads holds error values":5,"a cell of the workbook that is not in the data":6,"a range of the workbook that is not in the data":7,"a large range":8,"not calculated":9,"criterion with an operator, wildcard or number as text":10,"wildcard in a lookup key":11}
B.aE=new A.a9(B.c9,["eine Funktion, die sich von selbst \xe4ndert (heute, jetzt, Zufall)","liest die eigene Spalte","liest Zeilen \xfcber oder unter der eigenen","liest Text als Zahl","h\xe4ngt davon ab, wie weit das Blatt reicht","liest eine Spalte mit Fehlerwerten","liest eine Zelle der Mappe, die nicht in den Daten ist","liest einen Bereich der Mappe, der nicht in den Daten ist","liest einen gro\xdfen Bereich quer \xfcber Tabellen","nicht berechnet","ein Suchkriterium mit Platzhalter (* ?), Vergleich (>, <) oder einer Zahl als Text: daf\xfcr rechnet nur Excel richtig","ein Suchwert mit Platzhalter (* ?): daf\xfcr rechnet nur Excel richtig"],t.w)
B.cc={polars:0,plan:1,rest:2}
B.bX=new A.a9(B.cc,["rechnet sofort","rechnet sofort","rechnet \xfcber die Excel-Mappe"],t.w)
B.ch={table:0,cells:1,block:2}
B.ag=new A.aK(13,"table")
B.aP=new A.aK(14,"cells")
B.ah=new A.aK(15,"block")
B.aF=new A.a9(B.ch,[B.ag,B.aP,B.ah],A.aA("a9<b,aK>"))
B.cn={table:0,cells:1,block:2,stack:3,derived:4}
B.C=new A.a9(B.cn,["Tabelle","Einzelwerte","Bereich","Gleiche Bl\xe4tter","PivotTable"],t.w)
B.cb={"date and time":0,date:1,"time of day":2,duration:3}
B.bY=new A.a9(B.cb,["Datum mit Uhrzeit (31.1.2026 12:30 oder 2026-01-31 12:30)","Datum (31.1.2026 oder 2026-01-31)","Uhrzeit (12:30 oder 12:30:15)","Dauer (1d 2h 3m 4s)"],t.w)
B.ca={ok:0,differs:1,kept:2,"of the moment":3}
B.bZ=new A.a9(B.ca,["richtig","weicht ab","nicht berechnet","zeitabh\xe4ngig"],t.w)
B.ck={polars:0,plan:1}
B.c_=new A.a9(B.ck,["Lesbar geschrieben, wie man es von Hand schriebe","Als \xdcbersetzung des Rechenkerns: richtig, aber nicht zum Lesen gedacht"],t.w)
B.ce={"data from ":0,"rows of ":1,"logic of ":2,"formula of ":3,"cells of ":4,"values of ":5,"sheet ":6,"name of ":7,"type of ":8,"place of ":9,"column ":10,"table ":11,"the workbook":12}
B.c0=new A.a9(B.ce,["Daten aus ","Zeilen von ","Formel von ","Formel von ","Zellen in ","Werte in ","Blatt ","Name von ","Typ von ","Platz von ","Spalte ","Tabelle ","Mappe abl\xf6sen"],t.w)
B.ci={"iso_8859-1:1987":0,"iso-ir-100":1,"iso_8859-1":2,"iso-8859-1":3,latin1:4,l1:5,ibm819:6,cp819:7,csisolatin1:8,"iso-ir-6":9,"ansi_x3.4-1968":10,"ansi_x3.4-1986":11,"iso_646.irv:1991":12,"iso646-us":13,"us-ascii":14,us:15,ibm367:16,cp367:17,csascii:18,ascii:19,csutf8:20,"utf-8":21}
B.w=new A.i_()
B.c1=new A.a9(B.ci,[B.x,B.x,B.x,B.x,B.x,B.x,B.x,B.x,B.x,B.w,B.w,B.w,B.w,B.w,B.w,B.w,B.w,B.w,B.w,B.w,B.u,B.u],A.aA("a9<b,d1>"))
B.cf={ArrowUp:0,ArrowDown:1,ArrowLeft:2,ArrowRight:3,PageUp:4,PageDown:5,Home:6,End:7,Tab:8,Enter:9}
B.c2=new A.a9(B.cf,[B.aq,B.ar,B.as,B.at,B.au,B.av,B.aw,B.ax,B.Z,B.a9],A.aA("a9<b,bu>"))
B.aJ={bg:0,panel:1,line:2,grid:3,head:4,text:5,soft:6,brand:7,onBrand:8,accent:9,link:10,calc:11,kept:12,own:13,pick:14,table:15,cells:16,block:17,warn:18,ok:19,error:20,errorText:21,onAccent:22,edge:23,preview:24,t0:25,t1:26,t2:27,t3:28,t4:29,t5:30}
B.a1=new A.a9(B.aJ,["#1f1f1f","#292929","#3d3d3d","#333333","#2b2b2b","#e8e8e8","#a8a8a8","#185c37","#ffffff","#5ec58a","#62abf5","#1f3328","#3a3214","#3d2226","#24452f","#62abf5","#c084fc","#f59e5b","#e0b341","#5ec58a","#c4314b","#f1707b","#0f2417","#7a7a7a","#1d2f44","#62abf5","#f59e5b","#c084fc","#5ec58a","#f1707b","#e0b341"],t.w)
B.a2=new A.a9(B.aJ,["#ffffff","#f3f3f3","#d4d4d4","#e1e1e1","#f5f5f5","#242424","#616161","#107c41","#ffffff","#107c41","#0f6cbd","#eef6f1","#fff4ce","#fde7e9","#d3ecdc","#0f6cbd","#8a3ab9","#c4590f","#8a5a00","#107c41","#c4314b","#c4314b","#ffffff","#8a8a8a","#e6f0fb","#0f6cbd","#b04e0c","#8a3ab9","#107c41","#c4314b","#8a5a00"],t.w)
B.G={}
B.c5=new A.a9(B.G,[],A.aA("a9<b,F<b>>"))
B.c3=new A.a9(B.G,[],A.aA("a9<b,B<b,@>>"))
B.c4=new A.a9(B.G,[],t.w)
B.aG=new A.a9(B.G,[],A.aA("a9<b,d>"))
B.D=new A.a9(B.G,[],A.aA("a9<b,@>"))
B.a3=new A.a9(B.G,[],A.aA("a9<b,E?>"))
B.R=new A.a9(B.G,[],A.aA("a9<@,@>"))
B.U=new A.a9(B.G,[],A.aA("a9<E?,E?>"))
B.cl={"insert.table":0,"table.filters":1,run:2,chart:3,replace:4,"to.excel":5,undo:6,redo:7}
B.a4=new A.a9(B.cl,["Strg+T","Strg+Umschalt+L","F9","Alt+F1","Strg+H","Strg+S","Strg+Z","Strg+Y"],t.w)
B.cm={svg:0,math:1}
B.c6=new A.a9(B.cm,["http://www.w3.org/2000/svg","http://www.w3.org/1998/Math/MathML"],t.w)
B.aH=new A.cw([B.A,"",B.aa,"calc",B.ab,"kept",B.ay,"kept stale",B.ac,"own",B.az,"preview"],A.aA("cw<cx,b>"))
B.c7=new A.cw([B.j,"div.bar",B.a_,"div.formula",B.v,"div.pad",B.T,"div.lines",B.y,"span.line",B.aA,"span.tabs",B.ad,"span.well"],A.aA("cw<cb,b>"))
B.cg={name:0,cell:1,value:2,sheet:3,dtype:4}
B.c8=new A.a9(B.cg,["Name","Zelle","Wert","Blatt","Typ"],t.w)
B.aO=new A.aK(1,"brand")
B.H=new A.aK(2,"title")
B.o=new A.aK(4,"strong")
B.r=new A.aK(7,"warn")
B.V=new A.aK(10,"mono")
B.a5=new A.aK(11,"report")
B.af=new A.aK(12,"read")
B.aI=new A.cw([B.c,"span",B.aO,"b.brand",B.H,"h2",B.m,"h3",B.o,"b",B.h,"small",B.k,"span.hint",B.r,"small.warn",B.Q,"span.badge.warn",B.W,"span.badge.ok",B.V,"code",B.a5,"pre",B.af,"span.read",B.ag,"span.chip.table",B.aP,"span.chip.cells",B.ah,"span.chip.block"],A.aA("cw<aK,b>"))
B.dZ=new A.k("F\xfcr diese Formel gibt es keinen Polars-Text.",B.k,null,null)
B.by=s([B.dZ],t.T)
B.cp=new A.M(B.j,B.by,null)
B.e1=new A.k("\u2460 Mappe \xf6ffnen: eine Datei hier unten, die Beispielmappe, oder Zellen aus Excel einf\xfcgen.",B.c,null,null)
B.el=new A.k("\u2461 Tabellen best\xe4tigen: Die App zeigt, welche Tabellen sie in der Mappe gefunden hat; ein Klick \xfcbernimmt sie.",B.c,null,null)
B.eN=new A.k("\u2462 Auswerten: Einf\xfcgen \u203a PivotTable fasst eine Tabelle zusammen; ein Diagramm dazu unter Einf\xfcgen \u203a Diagramme.",B.c,null,null)
B.bE=s([B.e1,B.el,B.eN],t.T)
B.cq=new A.M(B.T,B.bE,null)
B.ez=new A.k("Nach diesem Schritt gab es keine Tabelle.",B.c,null,null)
B.bM=s([B.ez],t.T)
B.ct=new A.M(B.v,B.bM,null)
B.aK=new A.a7(null,B.i,null)
B.cv=new A.C(0,0)
B.cJ=new A.C("","\u2013 nichts \u2013")
B.aM=new A.C(null,null)
B.cZ=new A.ck([-1,-1,-1,-1])
B.eZ=new A.nl(1,"sameOrigin")
B.d_=new A.d6("+","Neue Zeile: einen Wert in eine ihrer Zellen tippen",!1,null)
B.d0=new A.d6("\u2026",null,!1,null)
B.aN=new A.fP(0,"idle")
B.d1=new A.fP(1,"midFrameCallback")
B.d2=new A.fP(2,"postFrameCallbacks")
B.cd={"all.values":0,"as.polars":1,between:2,book:3,card:4,check:5,close:6,"copy.table":7,data:8,"filter.values":9,"for.developers":10,formulas:11,"gallery.menu":12,"gallery.menu.line":13,"gallery.off":14,"gallery.on":15,"greater.than":16,history:17,legend:18,"less.than":19,program:20,show:21,"show.off":22,"sort.down":23,"sort.up":24,start:25,"state.now":26,unfilter:27,unsort:28,"open.folder":29}
B.d3=new A.du(B.cd,30,t.lq)
B.d4=new A.du(B.G,0,t.lq)
B.cj={set_column:0,set_format:1,set_table:2,set_type:3,set_logic:4,set_measure:5,set_relation:6,drop_relation:7,set_key:8,rename_column:9,move_column:10,add_column:11,drop_column:12,lookup_column:13,replace:14,rename:15}
B.d5=new A.du(B.cj,16,t.lq)
B.d6=new A.fV("_clientToken@package:http/src/client.dart")
B.d7=A.bD("fd")
B.d8=A.bD("m_")
B.d9=A.bD("mn")
B.da=A.bD("mo")
B.db=A.bD("mQ")
B.dc=A.bD("mR")
B.dd=A.bD("mS")
B.de=A.bD("a2")
B.df=A.bD("E")
B.dg=A.bD("b")
B.dh=A.bD("nB")
B.di=A.bD("nC")
B.dj=A.bD("nD")
B.dk=A.bD("eA")
B.dl=new A.nH(!1)
B.dm=new A.k("Hier gibt es keinen Ordner: Mappen \xf6ffnet der Agent im Gespr\xe4ch und zeigt sie dann hier.",B.k,null,null)
B.I=new A.k("",B.c,null,null)
B.dn=new A.k("F\xfcr Entwickler und Agenten",B.m,null,null)
B.dp=new A.k("\u2462 ausgewertet \u2713",B.h,null,null)
B.dq=new A.k("Hier arbeiten Sie mit den Tabellen Ihrer Excel-Mappen wie in Excel: Werte \xe4ndern, filtern, auswerten. Die Formeln rechnen mit, und was Excel rechnen w\xfcrde, steht daneben. Die Mappe selbst bleibt unver\xe4ndert, bis Sie sie als Excel-Datei speichern.",B.c,null,null)
B.ds=new A.k("Die App hat sie in der Mappe erkannt: je Blatt die Bereiche mit einer Kopfzeile, dazu einzelne Werte mit ihrem Namen. Formeln und Werte bleiben, wie sie sind. Stimmt ein Bereich nicht, \xbb\xc4ndern \u2026\xab in seiner Zeile.",B.k,null,null)
B.du=new A.k("Liest Werte, die auf die Mappe warten (Formeln \u203a Neu berechnen).",B.r,null,null)
B.dw=new A.k("Die Mappe",B.m,null,null)
B.dx=new A.k("Die Formeln dieser Mappe als Programm zum Mitnehmen: Es rechnet dieselben Werte ohne Excel und pr\xfcft sie Wert f\xfcr Wert gegen die Mappe. Gedacht f\xfcr alle, die die Rechnung in eine Anwendung \xfcbernehmen oder einem Agenten zum Weiterbauen geben; zum Arbeiten mit den Daten braucht man es nicht.",B.c,null,null)
B.dy=new A.k("Was sofort rechnet",B.H,null,null)
B.dz=new A.k("Vorschau",B.k,u.m,null)
B.dA=new A.k("In drei Schritten zur Datenbank",B.H,null,null)
B.aQ=new A.k("Programm",B.H,null,null)
B.dC=new A.k("Eine Zelle anklicken: hier steht ihr Wert oder ihre Formel und l\xe4sst sich \xe4ndern. Farbige Rahmen sind die erkannten Tabellen und Einzelwerte.",B.k,null,null)
B.dD=new A.k("nur Daten, ohne Mappe",B.h,null,null)
B.dE=new A.k("Willkommen",B.H,null,null)
B.dF=new A.k("Tabelle erstellen",B.H,null,null)
B.dG=new A.k("Keine Elemente.",B.h,null,null)
B.dH=new A.k("Schl\xfcssel:",B.h,null,null)
B.dI=new A.k("jede Zeile f\xfcr sich",B.k,null,null)
B.dJ=new A.k("Name der Tabelle:",B.c,null,null)
B.dK=new A.k("Zeilen",B.h,"Wonach gruppiert wird, wie die Zeilen einer Pivot-Tabelle: je Wert eine Zeile",null)
B.dM=new A.k("Informationen",B.m,null,null)
B.dN=new A.k("\u2461 Tabellen \xfcbernommen \u2713",B.h,null,null)
B.dO=new A.k("Mappe nicht aktuell",B.Q,"Die Daten wurden ge\xe4ndert. Werte, die nur die Mappe rechnet, sind noch auf dem Stand davor (im Raster kursiv).",null)
B.dQ=new A.k("Diese Daten haben keine Mappe: ein Programm wird aus einer Mappe erzeugt.",B.k,null,null)
B.dR=new A.k("nichts an den Werten der Tabellen",B.h,null,null)
B.dS=new A.k("In drei Schritten zur Datenbank:",B.h,null,null)
B.dU=new A.k("excelinator",B.aO,null,null)
B.dW=new A.k("Excel-Mappe",B.W,"Die Mappe, aus der die Daten kommen, wie Excel sie zeigt",null)
B.dY=new A.k("PivotTable aus",B.h,null,null)
B.e_=new A.k("liest: ",B.h,null,null)
B.e0=new A.k("Speichern unter",B.m,null,null)
B.e2=new A.k("Kennzahlen:",B.h,null,null)
B.e3=new A.k("die ersten 50",B.h,null,null)
B.e4=new A.k("Versionsverlauf",B.m,null,null)
B.e7=new A.k("=",B.h,null,null)
B.e8=new A.k("nicht in der Datei: bleibt, wie sie ist",B.c,null,null)
B.e9=new A.k("Im Ordner",B.H,null,null)
B.ea=new A.k("liest sich; die Werte rechnet die Mappe",B.k,"Mit ihrer Mappe rechnet die Mappe: Die Werte stehen da, wenn die Formel \xfcbernommen ist.",null)
B.aR=new A.k("rechnet sofort",B.W,"Wird aus den Daten allein berechnet, ohne die Mappe, mit demselben Ergebnis",null)
B.eb=new A.k("Noch keine Beziehung.",B.h,null,null)
B.ec=new A.k("Vorschl\xe4ge:",B.h,null,null)
B.ef=new A.k("Wo sind die Daten f\xfcr die Tabelle?",B.c,null,null)
B.eh=new A.k("Werte",B.h,"Was von den Zeilen einer Gruppe gezeigt wird",null)
B.ej=new A.k("Daten",B.c,null,null)
B.en=new A.k("Formeln, Namen und alles andere, was hier ge\xe4ndert wurde, bleiben; \xbbR\xfcckg\xe4ngig\xab holt den Stand von jetzt wieder.",B.k,null,null)
B.eo=new A.k("\xfcber",B.h,null,null)
B.er=new A.k("\xd6ffnen",B.m,null,null)
B.es=new A.k("verbunden mit",B.h,null,null)
B.et=new A.k("Verlauf",B.m,null,null)
B.eu=new A.k("Ansichten",B.m,null,null)
B.ev=new A.k("Hinterlegt sind die Zellen, die der Schritt ge\xe4ndert hat; der Wert davor steht im Hinweis der Zelle.",B.k,null,null)
B.ew=new A.k("Alle \xc4nderungen",B.m,null,null)
B.aT=new A.k("Tabellenname:",B.h,null,null)
B.ey=new A.k("\u0192x",B.h,null,null)
B.eA=new A.k("Ihre Datenbank",B.H,null,null)
B.eB=new A.k("Was die Mappe noch braucht, wird in port/calc.py an seiner Zeile durch eigenen Polars-Code ersetzt; check.py sagt danach, ob die Werte stimmen. Die Anleitung f\xfcr Agenten liefert das Werkzeug port_guide.",B.k,null,null)
B.eC=new A.k("Tabellen links, was aus ihnen gemacht ist, rechts davon; durchgezogen die Beziehungen, gestrichelt, woraus eine Abfrage oder PivotTable liest. Ein Klick auf eine Tabelle zeigt sie.",B.k,null,null)
B.eD=new A.k("Eine Mappe wird beim \xd6ffnen gelesen: Ihre Tabellen und Formeln stehen dann hier zum Arbeiten. Die Datei selbst bleibt, wie sie ist; \xbbAls Excel-Datei speichern \u2026\xab schreibt eine neue mit den Daten von dann.",B.c,null,null)
B.eE=new A.k("Versionen",B.m,null,null)
B.eF=new A.k("PivotTable-Felder",B.h,"Anhaken: Text und Datum kommen in \xbbZeilen\xab, Zahlen in \xbbWerte\xab. Oder ein Feld in einen der Bereiche ziehen.",null)
B.eG=new A.k("\u203a",B.h,null,null)
B.eH=new A.k("Die Tabellen sind Parquet-Dateien mit ihren Formeln als Notiz; ein Agent (Claude, Copilot) arbeitet \xfcber den Server xl-mcp an denselben Daten.",B.c,null,null)
B.eI=new A.k("Angewendete Schritte",B.m,null,null)
B.eJ=new A.k("\u2026",B.k,null,null)
B.eK=new A.k("Ge\xe4ndert:",B.h,null,null)
B.eL=new A.k("Noch nichts ge\xe4ndert. Jede \xc4nderung steht hier und l\xe4sst sich ansehen und zur\xfccknehmen.",B.k,null,null)
B.eO=new A.k("Vorgeschlagen",B.h,null,null)
B.eP=new A.k("Der fr\xfchere Stand ist verloren: Das Programm hat an Ort und Stelle geschrieben.",B.h,null,null)
B.eQ=new A.k("Jede \xc4nderung ist sofort gespeichert und l\xe4sst sich zur\xfccknehmen; der Verlauf zeigt jeden Stand.",B.c,null,null)
B.eR=new A.k("Was die App in diesem Bereich vorher erkannt hatte, wird um die neue Tabelle herum neu erkannt; die \xfcbrigen Tabellen bleiben, wie sie sind. \xbbR\xfcckg\xe4ngig\xab nimmt es zur\xfcck.",B.k,null,null)
B.eS=new A.k("Schritt \u2461 von 3: Stimmen diese Tabellen?",B.m,null,null)
B.eT=new A.k("Diese Daten haben keine Mappe: Die Daten mit ihren Formeln sind das Dokument. Formeln schreibt man mit den Namen der Spalten.",B.c,null,null)
B.M=new A.eJ(0,"initial")
B.X=new A.eJ(1,"active")
B.eV=new A.eJ(2,"inactive")
B.eW=new A.eJ(3,"defunct")})();(function staticFields(){$.zr=null
$.bC=A.c([],t.J)
$.FR=null
$.nj=0
$.Ep=A.LQ()
$.Fr=null
$.Fq=null
$.Hi=null
$.H5=null
$.Hr=null
$.Df=null
$.DD=null
$.F_=null
$.B0=A.c([],A.aA("O<F<E>?>"))
$.eX=null
$.hN=null
$.hO=null
$.EM=!1
$.Y=B.t
$.G5=""
$.G6=null
$.bd=1
$.GO=null
$.C9=null
$.f5=null})();(function lazyInitializers(){var s=hunkHelpers.lazyFinal
s($,"Nt","HD",()=>A.Dw("_$dart_dartClosure"))
s($,"Ns","kh",()=>A.Dw("_$dart_dartClosure_dartJSInterop"))
s($,"Oc","I1",()=>B.t.d5(B.t,t.dl.a(new A.DH()),A.aA("a4<~>")))
s($,"O8","I_",()=>A.c([new J.iu()],A.aA("O<fO>")))
s($,"NF","HF",()=>A.cR(A.nA({
toString:function(){return"$receiver$"}})))
s($,"NG","HG",()=>A.cR(A.nA({$method$:null,
toString:function(){return"$receiver$"}})))
s($,"NH","HH",()=>A.cR(A.nA(null)))
s($,"NI","HI",()=>A.cR(function(){var $argumentsExpr$="$arguments$"
try{null.$method$($argumentsExpr$)}catch(r){return r.message}}()))
s($,"NL","HL",()=>A.cR(A.nA(void 0)))
s($,"NM","HM",()=>A.cR(function(){var $argumentsExpr$="$arguments$"
try{(void 0).$method$($argumentsExpr$)}catch(r){return r.message}}()))
s($,"NK","HK",()=>A.cR(A.G2(null)))
s($,"NJ","HJ",()=>A.cR(function(){try{null.$method$}catch(r){return r.message}}()))
s($,"NO","HO",()=>A.cR(A.G2(void 0)))
s($,"NN","HN",()=>A.cR(function(){try{(void 0).$method$}catch(r){return r.message}}()))
s($,"NQ","Fd",()=>A.Jl())
s($,"Nu","E3",()=>$.I1())
s($,"NV","HT",()=>A.IR(4096))
s($,"NT","HR",()=>new A.BT().$0())
s($,"NU","HS",()=>new A.BS().$0())
s($,"NR","HP",()=>A.IQ(A.Cj(A.c([-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-1,-2,-2,-2,-2,-2,62,-2,62,-2,63,52,53,54,55,56,57,58,59,60,61,-2,-2,-2,-1,-2,-2,-2,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,-2,-2,-2,-2,63,-2,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,-2,-2,-2,-2,-2],t._))))
s($,"NS","HQ",()=>A.p("^[\\-\\.0-9A-Z_a-z~]*$",!0,!1,!1))
s($,"O3","kj",()=>A.dk(B.df))
s($,"Nz","Fa",()=>{A.IY()
return $.nj})
s($,"Nq","HB",()=>A.p("^[\\w!#%&'*+\\-.^`|~]+$",!0,!1,!1))
s($,"O2","HW",()=>A.p('["\\x00-\\x1F\\x7F]',!0,!1,!1))
s($,"Od","I2",()=>A.p('[^()<>@,;:"\\\\/[\\]?={} \\t\\x00-\\x1F\\x7F]+',!0,!1,!1))
s($,"O4","HX",()=>A.p("(?:\\r\\n)?[ \\t]+",!0,!1,!1))
s($,"O6","HZ",()=>A.p('"(?:[^"\\x00-\\x1F\\x7F\\\\]|\\\\.)*"',!0,!1,!1))
s($,"O5","HY",()=>A.p("\\\\(.)",!0,!1,!1))
s($,"Ob","I0",()=>A.p('[()<>@,;:"\\\\/\\[\\]?={} \\t\\x00-\\x1F\\x7F]',!0,!1,!1))
s($,"Oe","I3",()=>A.p("(?:"+$.HX().a+")*",!0,!1,!1))
s($,"Nr","HC",()=>new A.fh(A.mq(null,t.H),null,B.aN,A.c([],t.f7)))
s($,"NW","E4",()=>A.f3(A.f6(),"Element",t.U))
s($,"NZ","E5",()=>A.f3(A.f6(),"HTMLInputElement",t.U))
s($,"O_","HU",()=>A.f3(A.f6(),"HTMLSelectElement",t.U))
s($,"NY","Ff",()=>A.f3(A.f6(),"HTMLDialogElement",t.U))
s($,"NX","Fe",()=>A.f3(A.f6(),"HTMLDetailsElement",t.U))
s($,"O0","HV",()=>A.f3(A.f6(),"Text",t.U))
s($,"O9","Fh",()=>new A.ma($.Fb()))
s($,"NC","HE",()=>new A.iS(A.p("/",!0,!1,!1),A.p("[^/]$",!0,!1,!1),A.p("^/",!0,!1,!1)))
s($,"NE","ki",()=>new A.jm(A.p("[/\\\\]",!0,!1,!1),A.p("[^/\\\\]$",!0,!1,!1),A.p("^(\\\\\\\\[^\\\\]+\\\\[^\\\\/]+|[a-zA-Z]:[/\\\\])",!0,!1,!1),A.p("^[/\\\\](?![/\\\\])",!0,!1,!1)))
s($,"ND","hU",()=>new A.jk(A.p("/",!0,!1,!1),A.p("(^[a-zA-Z][-+.a-zA-Z\\d]*://|[^/])$",!0,!1,!1),A.p("[a-zA-Z][-+.a-zA-Z\\d]*://[^/]*",!0,!1,!1),A.p("^/",!0,!1,!1)))
s($,"NB","Fb",()=>A.Ja())
s($,"O7","kk",()=>A.p('"(?:[^"]|"")*"',!0,!1,!1))
s($,"NP","Fc",()=>A.e(["changed_meanwhile",new A.nL(),"held",new A.nM(),"not_writable",new A.nN(),"other_tab",new A.nY(),"has_workbook",new A.o3(),"no_table",new A.o4(),"no_column",new A.o5(),"table_exists",new A.o6(),"table_name",new A.o7(),"not_alike",new A.o8(),"not_utf8",new A.o9(),"by_address",new A.nO(),"regions_change",new A.nP(),"not_fitting",new A.nQ(),"header_empty",new A.nR(),"header_twice",new A.nS(),"table_rows",new A.nT(),"tables_overlap",new A.nU(),"lost_state",new A.nV(),"may_not",new A.nW(),"may_only_read",new A.nX(),"version_name",new A.nZ(),"version_exists",new A.o_(),"no_version",new A.o0(),"derive_cells",new A.o1(),"damaged_step",new A.o2()],t.N,A.aA("b(F<b>)")))
s($,"O1","Fg",()=>{var r=t.m
return A.Le(A.f3(A.f6(),"document",r),"createElement","style",r)})})();(function nativeSupport(){!function(){var s=function(a){var m={}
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
hunkHelpers.setOrUpdateInterceptorsByTag({SharedArrayBuffer:A.d5,ArrayBuffer:A.d4,ArrayBufferView:A.fD,DataView:A.iE,Float32Array:A.iF,Float64Array:A.iG,Int16Array:A.iH,Int32Array:A.iI,Int8Array:A.iJ,Uint16Array:A.iK,Uint32Array:A.fE,Uint8ClampedArray:A.fF,CanvasPixelArray:A.fF,Uint8Array:A.cD})
hunkHelpers.setOrUpdateLeafTags({SharedArrayBuffer:true,ArrayBuffer:true,ArrayBufferView:false,DataView:true,Float32Array:true,Float64Array:true,Int16Array:true,Int32Array:true,Int8Array:true,Uint16Array:true,Uint32Array:true,Uint8ClampedArray:true,CanvasPixelArray:true,Uint8Array:false})
A.b_.$nativeSuperclassTag="ArrayBufferView"
A.hm.$nativeSuperclassTag="ArrayBufferView"
A.hn.$nativeSuperclassTag="ArrayBufferView"
A.fC.$nativeSuperclassTag="ArrayBufferView"
A.ho.$nativeSuperclassTag="ArrayBufferView"
A.hp.$nativeSuperclassTag="ArrayBufferView"
A.bx.$nativeSuperclassTag="ArrayBufferView"})()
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
var s=A.N2
if(typeof dartMainRunner==="function"){dartMainRunner(s,[])}else{s([])}})})()
//# sourceMappingURL=main.client.dart.js.map
