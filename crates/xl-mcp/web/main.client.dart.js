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
if(a[b]!==s){A.MC(b)}a[b]=r}var q=a[b]
a[c]=function(){return q}
return q}}function makeConstList(a,b){if(b!=null)A.c(a,b)
a.$flags=7
return a}function convertToFastObject(a){function t(){}t.prototype=a
new t()
return a}function convertAllToFastObject(a){for(var s=0;s<a.length;++s){convertToFastObject(a[s])}}var y=0
function instanceTearOffGetter(a,b){var s=null
return a?function(c){if(s===null)s=A.En(b)
return new s(c,this)}:function(){if(s===null)s=A.En(b)
return new s(this,null)}}function staticTearOffGetter(a){var s=null
return function(){if(s===null)s=A.En(a).prototype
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
Ex(a,b,c,d){return{i:a,p:b,e:c,x:d}},
D4(a){var s,r,q,p,o,n="_$dart_js",m=a[v.dispatchPropertyName]
if(m==null)if($.Ev==null){A.Mh()
m=a[v.dispatchPropertyName]}if(m!=null){s=m.p
if(!1===s)return m.i
if(!0===s)return a
r=Object.getPrototypeOf(a)
if(s===r)return m.i
if(m.e===r)throw A.l(A.FA("Return interceptor for "+A.a(s(a,m))))}q=a.constructor
if(q==null)p=null
else{o=$.z6
if(o==null)o=$.z6=A.D3(n)
p=q[o]}if(p!=null)return p
p=A.Mn(a)
if(p!=null)return p
if(typeof a=="function")return B.bc
s=Object.getPrototypeOf(a)
if(s==null)return B.aK
if(s===Object.prototype)return B.aK
if(typeof q=="function"){o=$.z6
if(o==null)o=$.z6=A.D3(n)
Object.defineProperty(q,o,{value:B.ai,enumerable:false,writable:true,configurable:true})
return B.ai}return B.ai},
mM(a,b){if(a<0||a>4294967295)throw A.l(A.ap(a,0,4294967295,"length",null))
return J.F8(new Array(a),b)},
mN(a,b){if(a<0)throw A.l(A.ak("Length must be a non-negative integer: "+a,null))
return A.c(new Array(a),b.i("O<0>"))},
F8(a,b){var s=A.c(a,b.i("O<0>"))
s.$flags=1
return s},
I9(a,b){var s=t.ja
return J.EP(s.a(a),s.a(b))},
F9(a){if(a<256)switch(a){case 9:case 10:case 11:case 12:case 13:case 32:case 133:case 160:return!0
default:return!1}switch(a){case 5760:case 8192:case 8193:case 8194:case 8195:case 8196:case 8197:case 8198:case 8199:case 8200:case 8201:case 8202:case 8232:case 8233:case 8239:case 8287:case 12288:case 65279:return!0
default:return!1}},
Fa(a,b){var s,r
for(s=a.length;b<s;){r=a.charCodeAt(b)
if(r!==32&&r!==13&&!J.F9(r))break;++b}return b},
Fb(a,b){var s,r,q
for(s=a.length;b>0;b=r){r=b-1
if(!(r<s))return A.i(a,r)
q=a.charCodeAt(r)
if(q!==32&&q!==13&&!J.F9(q))break}return b},
ci(a){if(typeof a=="number"){if(Math.floor(a)==a)return J.fg.prototype
return J.io.prototype}if(typeof a=="string")return J.cw.prototype
if(a==null)return J.fh.prototype
if(typeof a=="boolean")return J.im.prototype
if(Array.isArray(a))return J.O.prototype
if(typeof a!="object"){if(typeof a=="function")return J.cx.prototype
if(typeof a=="symbol")return J.eb.prototype
if(typeof a=="bigint")return J.ea.prototype
return a}if(a instanceof A.F)return a
return J.D4(a)},
ad(a){if(typeof a=="string")return J.cw.prototype
if(a==null)return a
if(Array.isArray(a))return J.O.prototype
if(typeof a!="object"){if(typeof a=="function")return J.cx.prototype
if(typeof a=="symbol")return J.eb.prototype
if(typeof a=="bigint")return J.ea.prototype
return a}if(a instanceof A.F)return a
return J.D4(a)},
b3(a){if(a==null)return a
if(Array.isArray(a))return J.O.prototype
if(typeof a!="object"){if(typeof a=="function")return J.cx.prototype
if(typeof a=="symbol")return J.eb.prototype
if(typeof a=="bigint")return J.ea.prototype
return a}if(a instanceof A.F)return a
return J.D4(a)},
Ma(a){if(typeof a=="number")return J.e9.prototype
if(typeof a=="string")return J.cw.prototype
if(a==null)return a
if(!(a instanceof A.F))return J.dG.prototype
return a},
hG(a){if(typeof a=="string")return J.cw.prototype
if(a==null)return a
if(!(a instanceof A.F))return J.dG.prototype
return a},
Mb(a){if(a==null)return a
if(typeof a!="object"){if(typeof a=="function")return J.cx.prototype
if(typeof a=="symbol")return J.eb.prototype
if(typeof a=="bigint")return J.ea.prototype
return a}if(a instanceof A.F)return a
return J.D4(a)},
j(a,b){if(a==null)return b==null
if(typeof a!="object")return b!=null&&a===b
return J.ci(a).P(a,b)},
a1(a,b){if(typeof b==="number")if(Array.isArray(a)||typeof a=="string"||A.Mm(a,a[v.dispatchPropertyName]))if(b>>>0===b&&b<a.length)return a[b]
return J.ad(a).h(a,b)},
aO(a,b,c){return J.b3(a).j(a,b,c)},
eZ(a,b){return J.b3(a).t(a,b)},
kg(a,b){return J.b3(a).u(a,b)},
DD(a,b){return J.hG(a).bf(a,b)},
Hx(a,b,c){return J.hG(a).d7(a,b,c)},
Hy(a,b,c){return J.Mb(a).h6(a,b,c)},
bn(a,b){return J.b3(a).ci(a,b)},
EP(a,b){return J.Ma(a).a5(a,b)},
DE(a,b){return J.ad(a).q(a,b)},
hN(a,b){return J.b3(a).a0(a,b)},
Hz(a){return J.b3(a).gl4(a)},
kh(a){return J.b3(a).gC(a)},
b5(a){return J.ci(a).gM(a)},
cU(a){return J.ad(a).gL(a)},
cn(a){return J.ad(a).gX(a)},
Y(a){return J.b3(a).gD(a)},
aq(a){return J.ad(a).gl(a)},
DF(a){return J.ci(a).gab(a)},
bC(a,b){return J.b3(a).B(a,b)},
DG(a,b,c){return J.b3(a).aW(a,b,c)},
EQ(a,b,c){return J.hG(a).bD(a,b,c)},
HA(a,b){return J.ad(a).sl(a,b)},
f_(a,b){return J.b3(a).aB(a,b)},
ER(a,b){return J.b3(a).aI(a,b)},
HB(a,b){return J.hG(a).E(a,b)},
DH(a,b){return J.b3(a).aS(a,b)},
HC(a){return J.b3(a).b8(a)},
bo(a){return J.ci(a).n(a)},
dg(a){return J.hG(a).v(a)},
ik:function ik(){},
im:function im(){},
fh:function fh(){},
fi:function fi(){},
d_:function d_(){},
iJ:function iJ(){},
dG:function dG(){},
cx:function cx(){},
ea:function ea(){},
eb:function eb(){},
O:function O(a){this.$ti=a},
il:function il(){},
mO:function mO(a){this.$ti=a},
bq:function bq(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
e9:function e9(){},
fg:function fg(){},
io:function io(){},
cw:function cw(){}},A={DS:function DS(){},
ID(a){var s,r=a.a
if(!B.a.E(r,"_"))return r
s=B.a.au(r,"@")
if(s===-1)return r
return B.a.A(r,0,s)},
lZ(a,b,c){if(t.V.b(a))return new A.fX(a,b.i("@<0>").F(c).i("fX<1,2>"))
return new A.di(a,b.i("@<0>").F(c).i("di<1,2>"))},
Fd(a){return new A.cZ("Field '"+a+"' has been assigned during initialization.")},
Ib(a){return new A.cZ("Field '"+a+"' has not been initialized.")},
Ia(a){return new A.cZ("Field '"+a+"' has already been initialized.")},
D6(a){var s,r=a^48
if(r<=9)return r
s=a|32
if(97<=s&&s<=102)return s-87
return-1},
cK(a,b){a=a+b&536870911
a=a+((a&524287)<<10)&536870911
return a^a>>>6},
nr(a){a=a+((a&67108863)<<3)&536870911
a^=a>>>11
return a+((a&16383)<<15)&536870911},
aF(a,b,c){return a},
Ew(a){var s,r
for(s=$.bA.length,r=0;r<s;++r)if(a===$.bA[r])return!0
return!1},
ah(a,b,c,d){A.aE(b,"start")
if(c!=null){A.aE(c,"end")
if(b>c)A.X(A.ap(b,0,c,"start",null))}return new A.dD(a,b,c,d.i("dD<0>"))},
fq(a,b,c,d){if(t.V.b(a))return new A.dr(a,b,c.i("@<0>").F(d).i("dr<1,2>"))
return new A.bV(a,b,c.i("@<0>").F(d).i("bV<1,2>"))},
j4(a,b,c){var s="takeCount"
A.cV(b,s,t.S)
A.aE(b,s)
if(t.V.b(a))return new A.fb(a,b,c.i("fb<0>"))
return new A.dE(a,b,c.i("dE<0>"))},
Fw(a,b,c){var s="count"
if(t.V.b(a)){A.cV(b,s,t.S)
A.aE(b,s)
return new A.e6(a,b,c.i("e6<0>"))}A.cV(b,s,t.S)
A.aE(b,s)
return new A.cG(a,b,c.i("cG<0>"))},
aQ(a,b,c){if(t.V.b(a))return new A.dq(a,b,c.i("dq<0>"))
return new A.bS(a,b,c.i("bS<0>"))},
af(){return new A.cI("No element")},
I7(){return new A.cI("Too many elements")},
F7(){return new A.cI("Too few elements")},
iT(a,b,c,d,e){if(c-b<=32)A.Ix(a,b,c,d,e)
else A.Iw(a,b,c,d,e)},
Ix(a,b,c,d,e){var s,r,q,p,o,n
for(s=b+1,r=J.ad(a);s<=c;++s){q=r.h(a,s)
p=s
for(;;){if(p>b){o=d.$2(r.h(a,p-1),q)
if(typeof o!=="number")return o.aO()
o=o>0}else o=!1
if(!o)break
n=p-1
r.j(a,p,r.h(a,n))
p=n}r.j(a,p,q)}},
Iw(a3,a4,a5,a6,a7){var s,r,q,p,o,n,m,l,k,j=B.e.ai(a5-a4+1,6),i=a4+j,h=a5-j,g=B.e.ai(a4+a5,2),f=g-j,e=g+j,d=J.ad(a3),c=d.h(a3,i),b=d.h(a3,f),a=d.h(a3,g),a0=d.h(a3,e),a1=d.h(a3,h),a2=a6.$2(c,b)
if(typeof a2!=="number")return a2.aO()
if(a2>0){s=b
b=c
c=s}a2=a6.$2(a0,a1)
if(typeof a2!=="number")return a2.aO()
if(a2>0){s=a1
a1=a0
a0=s}a2=a6.$2(c,a)
if(typeof a2!=="number")return a2.aO()
if(a2>0){s=a
a=c
c=s}a2=a6.$2(b,a)
if(typeof a2!=="number")return a2.aO()
if(a2>0){s=a
a=b
b=s}a2=a6.$2(c,a0)
if(typeof a2!=="number")return a2.aO()
if(a2>0){s=a0
a0=c
c=s}a2=a6.$2(a,a0)
if(typeof a2!=="number")return a2.aO()
if(a2>0){s=a0
a0=a
a=s}a2=a6.$2(b,a1)
if(typeof a2!=="number")return a2.aO()
if(a2>0){s=a1
a1=b
b=s}a2=a6.$2(b,a)
if(typeof a2!=="number")return a2.aO()
if(a2>0){s=a
a=b
b=s}a2=a6.$2(a0,a1)
if(typeof a2!=="number")return a2.aO()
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
A.iT(a3,a4,r-2,a6,a7)
A.iT(a3,q+2,a5,a6,a7)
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
break}}A.iT(a3,r,q,a6,a7)}else A.iT(a3,r,q,a6,a7)},
d6:function d6(){},
f4:function f4(a,b){this.a=a
this.$ti=b},
di:function di(a,b){this.a=a
this.$ti=b},
fX:function fX(a,b){this.a=a
this.$ti=b},
fU:function fU(){},
os:function os(a,b){this.a=a
this.b=b},
cp:function cp(a,b){this.a=a
this.$ti=b},
dj:function dj(a,b){this.a=a
this.$ti=b},
m0:function m0(a,b){this.a=a
this.b=b},
m_:function m_(a){this.a=a},
cZ:function cZ(a){this.a=a},
bP:function bP(a){this.a=a},
De:function De(){},
ni:function ni(){},
N:function N(){},
Q:function Q(){},
dD:function dD(a,b,c,d){var _=this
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
bV:function bV(a,b,c){this.a=a
this.b=b
this.$ti=c},
dr:function dr(a,b,c){this.a=a
this.b=b
this.$ti=c},
fr:function fr(a,b,c){var _=this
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
cN:function cN(a,b,c){this.a=a
this.b=b
this.$ti=c},
dt:function dt(a,b,c){this.a=a
this.b=b
this.$ti=c},
fe:function fe(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
dE:function dE(a,b,c){this.a=a
this.b=b
this.$ti=c},
fb:function fb(a,b,c){this.a=a
this.b=b
this.$ti=c},
dF:function dF(a,b,c){this.a=a
this.b=b
this.$ti=c},
cG:function cG(a,b,c){this.a=a
this.b=b
this.$ti=c},
e6:function e6(a,b,c){this.a=a
this.b=b
this.$ti=c},
fH:function fH(a,b,c){this.a=a
this.b=b
this.$ti=c},
ds:function ds(a){this.$ti=a},
fc:function fc(a){this.$ti=a},
fP:function fP(a,b){this.a=a
this.$ti=b},
fQ:function fQ(a,b){this.a=a
this.$ti=b},
dx:function dx(a,b){this.a=a
this.$ti=b},
fx:function fx(a,b){this.a=a
this.b=null
this.$ti=b},
bS:function bS(a,b,c){this.a=a
this.b=b
this.$ti=c},
dq:function dq(a,b,c){this.a=a
this.b=b
this.$ti=c},
a6:function a6(a,b,c){var _=this
_.a=a
_.b=b
_.c=-1
_.$ti=c},
at:function at(){},
cb:function cb(){},
eu:function eu(){},
cE:function cE(a,b){this.a=a
this.$ti=b},
fL:function fL(a){this.a=a},
hD:function hD(){},
HX(){throw A.l(A.am("Cannot modify unmodifiable Map"))},
HY(){throw A.l(A.am("Cannot modify constant Set"))},
H0(a){var s=A.H_(a)
if(s!=null)return s
return"minified:"+a},
Mm(a,b){var s
if(b!=null){s=b.x
if(s!=null)return s}return t.dX.b(a)},
a(a){var s
if(typeof a=="string")return a
if(typeof a=="number"){if(a!==0)return""+a}else if(!0===a)return"true"
else if(!1===a)return"false"
else if(a==null)return"null"
s=J.bo(a)
return s},
ek(a){var s,r=$.Fm
if(r==null)r=$.Fm=Symbol("identityHashCode")
s=a[r]
if(s==null){s=Math.random()*0x3fffffff|0
a[r]=s}return s},
em(a,b){var s,r=/^\s*[+-]?((0x[a-f0-9]+)|(\d+)|([a-z0-9]+))\s*$/i.exec(a)
if(r==null)return null
if(3>=r.length)return A.i(r,3)
s=r[3]
if(s!=null)return parseInt(a,10)
if(r[2]!=null)return parseInt(a,16)
return null},
el(a){var s,r
if(!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(a))return null
s=parseFloat(a)
if(isNaN(s)){r=B.a.v(a)
if(r==="NaN"||r==="+NaN"||r==="-NaN")return s
return null}return s},
iL(a){var s,r,q,p
if(a instanceof A.F)return A.bh(A.aL(a),null)
s=J.ci(a)
if(s===B.bb||s===B.bd||t.cx.b(a)){r=B.am(a)
if(r!=="Object"&&r!=="")return r
q=a.constructor
if(typeof q=="function"){p=q.name
if(typeof p=="string"&&p!=="Object"&&p!=="")return p}}return A.bh(A.aL(a),null)},
Fn(a){var s,r,q
if(a==null||typeof a=="number"||A.dV(a))return J.bo(a)
if(typeof a=="string")return JSON.stringify(a)
if(a instanceof A.b9)return a.n(0)
if(a instanceof A.aT)return a.fY(!0)
s=$.Hs()
for(r=0;r<1;++r){q=s[r].kU(a)
if(q!=null)return q}return"Instance of '"+A.iL(a)+"'"},
Il(){return Date.now()},
Ip(){var s,r
if($.nc!==0)return
$.nc=1000
if(typeof window=="undefined")return
s=window
if(s==null)return
if(!!s.dartUseDateNowForTicks)return
r=s.performance
if(r==null)return
if(typeof r.now!="function")return
$.nc=1e6
$.DX=new A.nb(r)},
Ik(){if(!!self.location)return self.location.href
return null},
Fl(a){var s,r,q,p,o=a.length
if(o<=500)return String.fromCharCode.apply(null,a)
for(s="",r=0;r<o;r=q){q=r+500
p=q<o?q:o
s+=String.fromCharCode.apply(null,a.slice(r,p))}return s},
Ir(a){var s,r,q,p=A.c([],t._)
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.o)(a),++r){q=a[r]
if(!A.cS(q))throw A.l(A.eS(q))
if(q<=65535)B.b.t(p,q)
else if(q<=1114111){B.b.t(p,55296+(B.e.cd(q-65536,10)&1023))
B.b.t(p,56320+(q&1023))}else throw A.l(A.eS(q))}return A.Fl(p)},
Iq(a){var s,r,q
for(s=a.length,r=0;r<s;++r){q=a[r]
if(!A.cS(q))throw A.l(A.eS(q))
if(q<0)throw A.l(A.eS(q))
if(q>65535)return A.Ir(a)}return A.Fl(a)},
Is(a,b,c){var s,r,q,p
if(c<=500&&b===0&&c===a.length)return String.fromCharCode.apply(null,a)
for(s=b,r="";s<c;s=q){q=s+500
p=q<c?q:c
r+=String.fromCharCode.apply(null,a.subarray(s,p))}return r},
al(a){var s
if(0<=a){if(a<=65535)return String.fromCharCode(a)
if(a<=1114111){s=a-65536
return String.fromCharCode((B.e.cd(s,10)|55296)>>>0,s&1023|56320)}}throw A.l(A.ap(a,0,1114111,null,null))},
Fp(a,b,c,d,e,f,g,h,i){var s,r,q,p=b-1
if(0<=a&&a<100){a+=400
p-=4800}s=B.e.ao(h,1000)
g+=B.e.ai(h-s,1000)
r=i?Date.UTC(a,p,c,d,e,f,g):new Date(a,p,c,d,e,f,g).valueOf()
q=!0
if(!isNaN(r))if(!(r<-864e13))if(!(r>864e13))q=r===864e13&&s!==0
if(q)return null
return r},
bu(a){if(a.date===void 0)a.date=new Date(a.a)
return a.date},
bH(a){return a.c?A.bu(a).getUTCFullYear()+0:A.bu(a).getFullYear()+0},
cB(a){return a.c?A.bu(a).getUTCMonth()+1:A.bu(a).getMonth()+1},
fz(a){return a.c?A.bu(a).getUTCDate()+0:A.bu(a).getDate()+0},
DV(a){return a.c?A.bu(a).getUTCHours()+0:A.bu(a).getHours()+0},
DW(a){return a.c?A.bu(a).getUTCMinutes()+0:A.bu(a).getMinutes()+0},
Io(a){return a.c?A.bu(a).getUTCSeconds()+0:A.bu(a).getSeconds()+0},
In(a){return a.c?A.bu(a).getUTCMilliseconds()+0:A.bu(a).getMilliseconds()+0},
Im(a){var s=a.$thrownJsError
if(s==null)return null
return A.b4(s)},
Fo(a,b){var s
if(a.$thrownJsError==null){s=new Error()
A.aB(a,s)
a.$thrownJsError=s
s.stack=b.n(0)}},
hH(a){throw A.l(A.eS(a))},
i(a,b){if(a==null)J.aq(a)
throw A.l(A.k7(a,b))},
k7(a,b){var s,r="index"
if(!A.cS(b))return new A.bN(!0,b,r,null)
s=A.I(J.aq(a))
if(b<0||b>=s)return A.mI(b,s,a,r)
return A.nd(b,r)},
M1(a,b,c){if(a<0||a>c)return A.ap(a,0,c,"start",null)
if(b!=null)if(b<a||b>c)return A.ap(b,a,c,"end",null)
return new A.bN(!0,b,"end",null)},
eS(a){return new A.bN(!0,a,null,null)},
LO(a){return a},
l(a){return A.aB(a,new Error())},
aB(a,b){var s
if(a==null)a=new A.cL()
b.dartException=a
s=A.ME
if("defineProperty" in Object){Object.defineProperty(b,"message",{get:s})
b.name=""}else b.toString=s
return b},
ME(){return J.bo(this.dartException)},
X(a,b){throw A.aB(a,b==null?new Error():b)},
aC(a,b,c){var s
if(b==null)b=0
if(c==null)c=0
s=Error()
A.X(A.KL(a,b,c),s)},
KL(a,b,c){var s,r,q,p,o,n,m,l,k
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
return new A.fN("'"+s+"': Cannot "+o+" "+l+k+n)},
o(a){throw A.l(A.ar(a))},
cM(a){var s,r,q,p,o,n
a=A.Ez(a.replace(String({}),"$receiver$"))
s=a.match(/\\\$[a-zA-Z]+\\\$/g)
if(s==null)s=A.c([],t.s)
r=s.indexOf("\\$arguments\\$")
q=s.indexOf("\\$argumentsExpr\\$")
p=s.indexOf("\\$expr\\$")
o=s.indexOf("\\$method\\$")
n=s.indexOf("\\$receiver\\$")
return new A.ns(a.replace(new RegExp("\\\\\\$arguments\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$argumentsExpr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$expr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$method\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$receiver\\\\\\$","g"),"((?:x|[^x])*)"),r,q,p,o,n)},
nt(a){return function($expr$){var $argumentsExpr$="$arguments$"
try{$expr$.$method$($argumentsExpr$)}catch(s){return s.message}}(a)},
Fz(a){return function($expr$){try{$expr$.$method$}catch(s){return s.message}}(a)},
DT(a,b){var s=b==null,r=s?null:b.method
return new A.ip(a,r,s?null:b.receiver)},
ae(a){var s
if(a==null)return new A.iF(a)
if(a instanceof A.fd){s=a.a
return A.df(a,s==null?A.bf(s):s)}if(typeof a!=="object")return a
if("dartException" in a)return A.df(a,a.dartException)
return A.LD(a)},
df(a,b){if(t.fz.b(b))if(b.$thrownJsError==null)b.$thrownJsError=a
return b},
LD(a){var s,r,q,p,o,n,m,l,k,j,i,h,g
if(!("message" in a))return a
s=a.message
if("number" in a&&typeof a.number=="number"){r=a.number
q=r&65535
if((B.e.cd(r,16)&8191)===10)switch(q){case 438:return A.df(a,A.DT(A.a(s)+" (Error "+q+")",null))
case 445:case 5007:A.a(s)
return A.df(a,new A.fy())}}if(a instanceof TypeError){p=$.H7()
o=$.H8()
n=$.H9()
m=$.Ha()
l=$.Hd()
k=$.He()
j=$.Hc()
$.Hb()
i=$.Hg()
h=$.Hf()
g=p.aX(s)
if(g!=null)return A.df(a,A.DT(A.n(s),g))
else{g=o.aX(s)
if(g!=null){g.method="call"
return A.df(a,A.DT(A.n(s),g))}else if(n.aX(s)!=null||m.aX(s)!=null||l.aX(s)!=null||k.aX(s)!=null||j.aX(s)!=null||m.aX(s)!=null||i.aX(s)!=null||h.aX(s)!=null){A.n(s)
return A.df(a,new A.fy())}}return A.df(a,new A.j8(typeof s=="string"?s:""))}if(a instanceof RangeError){if(typeof s=="string"&&s.indexOf("call stack")!==-1)return new A.fI()
s=function(b){try{return String(b)}catch(f){}return null}(a)
return A.df(a,new A.bN(!1,null,null,typeof s=="string"?s.replace(/^RangeError:\s*/,""):s))}if(typeof InternalError=="function"&&a instanceof InternalError)if(typeof s=="string"&&s==="too much recursion")return new A.fI()
return a},
b4(a){var s
if(a instanceof A.fd)return a.b
if(a==null)return new A.ho(a)
s=a.$cachedTrace
if(s!=null)return s
s=new A.ho(a)
if(typeof a==="object")a.$cachedTrace=s
return s},
dd(a){if(a==null)return J.b5(a)
if(typeof a=="object")return A.ek(a)
return J.b5(a)},
LU(a){if(typeof a=="number")return B.f.gM(a)
if(a instanceof A.ht)return A.ek(a)
if(a instanceof A.aT)return a.gM(a)
if(a instanceof A.fL)return a.gM(0)
return A.dd(a)},
GJ(a,b){var s,r,q,p=a.length
for(s=0;s<p;s=q){r=s+1
q=r+1
b.j(0,a[s],a[r])}return b},
M7(a,b){var s,r=a.length
for(s=0;s<r;++s)b.t(0,a[s])
return b},
L1(a,b,c,d,e,f){t.c.a(a)
switch(A.I(b)){case 0:return a.$0()
case 1:return a.$1(c)
case 2:return a.$2(c,d)
case 3:return a.$3(c,d,e)
case 4:return a.$4(c,d,e,f)}throw A.l(new A.jA("Unsupported number of arguments for wrapped closure"))},
dW(a,b){var s=a.$identity
if(!!s)return s
s=A.LV(a,b)
a.$identity=s
return s},
LV(a,b){var s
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
return function(c,d,e){return function(f,g,h,i){return e(c,d,f,g,h,i)}}(a,b,A.L1)},
HW(a2){var s,r,q,p,o,n,m,l,k,j,i=a2.co,h=a2.iS,g=a2.iI,f=a2.nDA,e=a2.aI,d=a2.fs,c=a2.cs,b=d[0],a=c[0],a0=i[b],a1=a2.fT
a1.toString
s=h?Object.create(new A.j_().constructor.prototype):Object.create(new A.e1(null,null).constructor.prototype)
s.$initialize=s.constructor
r=h?function static_tear_off(){this.$initialize()}:function tear_off(a3,a4){this.$initialize(a3,a4)}
s.constructor=r
r.prototype=s
s.$_name=b
s.$_target=a0
q=!h
if(q)p=A.F0(b,a0,g,f)
else{s.$static_name=b
p=a0}s.$S=A.HS(a1,h,g)
s[a]=p
for(o=p,n=1;n<d.length;++n){m=d[n]
if(typeof m=="string"){l=i[m]
k=m
m=l}else k=""
j=c[n]
if(j!=null){if(q)m=A.F0(k,m,g,f)
s[j]=m}if(n===e)o=m}s.$C=o
s.$R=a2.rC
s.$D=a2.dV
return r},
HS(a,b,c){if(typeof a=="number")return a
if(typeof a=="string"){if(b)throw A.l("Cannot compute signature for static tearoff.")
return function(d,e){return function(){return e(this,d)}}(a,A.HO)}throw A.l("Error in functionType of tearoff")},
HT(a,b,c,d){var s=A.EZ
switch(b?-1:a){case 0:return function(e,f){return function(){return f(this)[e]()}}(c,s)
case 1:return function(e,f){return function(g){return f(this)[e](g)}}(c,s)
case 2:return function(e,f){return function(g,h){return f(this)[e](g,h)}}(c,s)
case 3:return function(e,f){return function(g,h,i){return f(this)[e](g,h,i)}}(c,s)
case 4:return function(e,f){return function(g,h,i,j){return f(this)[e](g,h,i,j)}}(c,s)
case 5:return function(e,f){return function(g,h,i,j,k){return f(this)[e](g,h,i,j,k)}}(c,s)
default:return function(e,f){return function(){return e.apply(f(this),arguments)}}(d,s)}},
F0(a,b,c,d){if(c)return A.HV(a,b,d)
return A.HT(b.length,d,a,b)},
HU(a,b,c,d){var s=A.EZ,r=A.HP
switch(b?-1:a){case 0:throw A.l(new A.iQ("Intercepted function with no arguments."))
case 1:return function(e,f,g){return function(){return f(this)[e](g(this))}}(c,r,s)
case 2:return function(e,f,g){return function(h){return f(this)[e](g(this),h)}}(c,r,s)
case 3:return function(e,f,g){return function(h,i){return f(this)[e](g(this),h,i)}}(c,r,s)
case 4:return function(e,f,g){return function(h,i,j){return f(this)[e](g(this),h,i,j)}}(c,r,s)
case 5:return function(e,f,g){return function(h,i,j,k){return f(this)[e](g(this),h,i,j,k)}}(c,r,s)
case 6:return function(e,f,g){return function(h,i,j,k,l){return f(this)[e](g(this),h,i,j,k,l)}}(c,r,s)
default:return function(e,f,g){return function(){var q=[g(this)]
Array.prototype.push.apply(q,arguments)
return e.apply(f(this),q)}}(d,r,s)}},
HV(a,b,c){var s,r
if($.EX==null)$.EX=A.EW("interceptor")
if($.EY==null)$.EY=A.EW("receiver")
s=b.length
r=A.HU(s,c,a,b)
return r},
En(a){return A.HW(a)},
HO(a,b){return A.hy(v.typeUniverse,A.aL(a.a),b)},
EZ(a){return a.a},
HP(a){return a.b},
EW(a){var s,r,q,p=new A.e1("receiver","interceptor"),o=Object.getOwnPropertyNames(p)
o.$flags=1
s=o
for(o=s.length,r=0;r<o;++r){q=s[r]
if(p[q]===a)return q}throw A.l(A.ak("Field name "+a+" not found.",null))},
D3(a){return v.getIsolateTag(a)},
eY(){return v.G},
Nt(a,b,c){Object.defineProperty(a,b,{value:c,enumerable:false,writable:true,configurable:true})},
Mn(a){var s,r,q,p,o,n=A.n($.GL.$1(a)),m=$.CM[n]
if(m!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}s=$.Da[n]
if(s!=null)return s
r=v.interceptorsByTag[n]
if(r==null){q=A.a5($.GA.$2(a,n))
if(q!=null){m=$.CM[q]
if(m!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}s=$.Da[q]
if(s!=null)return s
r=v.interceptorsByTag[q]
n=q}}if(r==null)return null
s=r.prototype
p=n[0]
if(p==="!"){m=A.Dd(s)
$.CM[n]=m
Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}if(p==="~"){$.Da[n]=s
return s}if(p==="-"){o=A.Dd(s)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:o,enumerable:false,writable:true,configurable:true})
return o.i}if(p==="+")return A.GS(a,s)
if(p==="*")throw A.l(A.FA(n))
if(v.leafTags[n]===true){o=A.Dd(s)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:o,enumerable:false,writable:true,configurable:true})
return o.i}else return A.GS(a,s)},
GS(a,b){var s=Object.getPrototypeOf(a)
Object.defineProperty(s,v.dispatchPropertyName,{value:J.Ex(b,s,null,null),enumerable:false,writable:true,configurable:true})
return b},
Dd(a){return J.Ex(a,!1,null,!!a.$ibs)},
Mp(a,b,c){var s=b.prototype
if(v.leafTags[a]===true)return A.Dd(s)
else return J.Ex(s,c,null,null)},
Mh(){if(!0===$.Ev)return
$.Ev=!0
A.Mi()},
Mi(){var s,r,q,p,o,n,m,l
$.CM=Object.create(null)
$.Da=Object.create(null)
A.Mg()
s=v.interceptorsByTag
r=Object.getOwnPropertyNames(s)
if(typeof window!="undefined"){window
q=function(){}
for(p=0;p<r.length;++p){o=r[p]
n=$.GU.$1(o)
if(n!=null){m=A.Mp(o,s[o],n)
if(m!=null){Object.defineProperty(n,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
q.prototype=n}}}}for(p=0;p<r.length;++p){o=r[p]
if(/^[A-Za-z_]/.test(o)){l=s[o]
s["!"+o]=l
s["~"+o]=l
s["-"+o]=l
s["+"+o]=l
s["*"+o]=l}}},
Mg(){var s,r,q,p,o,n,m=B.aZ()
m=A.eR(B.b_,A.eR(B.b0,A.eR(B.an,A.eR(B.an,A.eR(B.b1,A.eR(B.b2,A.eR(B.b3(B.am),m)))))))
if(typeof dartNativeDispatchHooksTransformer!="undefined"){s=dartNativeDispatchHooksTransformer
if(typeof s=="function")s=[s]
if(Array.isArray(s))for(r=0;r<s.length;++r){q=s[r]
if(typeof q=="function")m=q(m)||m}}p=m.getTag
o=m.getUnknownTag
n=m.prototypeForTag
$.GL=new A.D7(p)
$.GA=new A.D8(o)
$.GU=new A.D9(n)},
eR(a,b){return a(b)||b},
K5(a,b){var s,r
for(s=0;s<a.length;++s){r=a[s]
if(!(s<b.length))return A.i(b,s)
if(!J.j(r,b[s]))return!1}return!0},
M0(a,b){var s=b.length,r=v.rttc[""+s+";"+a]
if(r==null)return null
if(s===0)return r
if(s===r.length)return r.apply(null,b)
return r(b)},
DR(a,b,c,d,e,f){var s=b?"m":"",r=c?"":"i",q=d?"u":"",p=e?"s":"",o=function(g,h){try{return new RegExp(g,h)}catch(n){return n}}(a,s+r+q+p+f)
if(o instanceof RegExp)return o
throw A.l(A.aD("Illegal RegExp pattern ("+String(o)+")",a,null))},
My(a,b,c){var s
if(typeof b=="string")return a.indexOf(b,c)>=0
else if(b instanceof A.c5){s=B.a.N(a,c)
return b.b.test(s)}else return!J.DD(b,B.a.N(a,c)).gL(0)},
Eq(a){if(a.indexOf("$",0)>=0)return a.replace(/\$/g,"$$$$")
return a},
MB(a,b,c,d){var s=b.e6(a,d)
if(s==null)return a
return A.EE(a,s.b.index,s.gJ(),c)},
Ez(a){if(/[[\]{}()*+?.\\^$|]/.test(a))return a.replace(/[[\]{}()*+?.\\^$|]/g,"\\$&")
return a},
a7(a,b,c){var s
if(typeof b=="string")return A.MA(a,b,c)
if(b instanceof A.c5){s=b.gfB()
s.lastIndex=0
return a.replace(s,A.Eq(c))}return A.Mz(a,b,c)},
Mz(a,b,c){var s,r,q,p
for(s=J.DD(b,a),s=s.gD(s),r=0,q="";s.m();){p=s.gp()
q=q+a.substring(r,p.gK())+c
r=p.gJ()}s=q+a.substring(r)
return s.charCodeAt(0)==0?s:s},
MA(a,b,c){var s,r,q
if(b===""){if(a==="")return c
s=a.length
for(r=c,q=0;q<s;++q)r=r+a[q]+c
return r.charCodeAt(0)==0?r:r}if(a.indexOf(b,0)<0)return a
if(a.length<500||c.indexOf("$",0)>=0)return a.split(b).join(c)
return a.replace(new RegExp(A.Ez(b),"g"),A.Eq(c))},
Lh(a){var s=a.h(0,0)
s.toString
return s},
Gx(a){return a},
ED(a,b,c,d){var s,r,q,p,o,n,m
if(c==null)c=A.Lf()
for(s=b.bf(0,a),s=new A.ev(s.a,s.b,s.c),r=t.lu,q=0,p="";s.m();){o=s.d
if(o==null)o=r.a(o)
n=o.b
m=n.index
p=p+A.a(A.Gx(B.a.A(a,q,m)))+A.a(c.$1(o))
q=m+n[0].length}s=p+A.a(A.Gx(B.a.N(a,q)))
return s.charCodeAt(0)==0?s:s},
kc(a,b,c,d){var s,r,q,p
if(typeof b=="string"){s=a.indexOf(b,d)
if(s<0)return a
return A.EE(a,s,s+b.length,c)}if(b instanceof A.c5)return d===0?a.replace(b.b,A.Eq(c)):A.MB(a,b,c,d)
r=J.Hx(b,a,d)
q=r.gD(r)
if(!q.m())return a
p=q.gp()
return B.a.bn(a,p.gK(),p.gJ(),c)},
EE(a,b,c,d){return a.substring(0,b)+d+a.substring(c)},
C:function C(a,b){this.a=a
this.b=b},
av:function av(a,b,c){this.a=a
this.b=b
this.c=c},
eI:function eI(a,b,c){this.a=a
this.b=b
this.c=c},
eJ:function eJ(a,b,c){this.a=a
this.b=b
this.c=c},
cf:function cf(a){this.a=a},
eK:function eK(a){this.a=a},
cg:function cg(a){this.a=a},
d9:function d9(a){this.a=a},
hk:function hk(a){this.a=a},
e4:function e4(){},
a9:function a9(a,b,c){this.a=a
this.b=b
this.$ti=c},
h7:function h7(a,b){this.a=a
this.$ti=b},
dP:function dP(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
cs:function cs(a,b){this.a=a
this.$ti=b},
f8:function f8(){},
e5:function e5(a,b,c){this.a=a
this.b=b
this.$ti=c},
ij:function ij(){},
cv:function cv(a,b){this.a=a
this.$ti=b},
nb:function nb(a){this.a=a},
fE:function fE(){},
ns:function ns(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
fy:function fy(){},
ip:function ip(a,b,c){this.a=a
this.b=b
this.c=c},
j8:function j8(a){this.a=a},
iF:function iF(a){this.a=a},
fd:function fd(a,b){this.a=a
this.b=b},
ho:function ho(a){this.a=a
this.b=null},
b9:function b9(){},
i0:function i0(){},
i1:function i1(){},
j5:function j5(){},
j_:function j_(){},
e1:function e1(a,b){this.a=a
this.b=b},
iQ:function iQ(a){this.a=a},
bk:function bk(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
mP:function mP(a){this.a=a},
mU:function mU(a,b){var _=this
_.a=a
_.b=b
_.d=_.c=null},
bb:function bb(a,b){this.a=a
this.$ti=b},
fo:function fo(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
bU:function bU(a,b){this.a=a
this.$ti=b},
bT:function bT(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
aG:function aG(a,b){this.a=a
this.$ti=b},
fn:function fn(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
fk:function fk(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
fj:function fj(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
D7:function D7(a){this.a=a},
D8:function D8(a){this.a=a},
D9:function D9(a){this.a=a},
aT:function aT(){},
eH:function eH(){},
d8:function d8(){},
ce:function ce(){},
c5:function c5(a,b){var _=this
_.a=a
_.b=b
_.e=_.d=_.c=null},
eG:function eG(a){this.b=a},
jf:function jf(a,b,c){this.a=a
this.b=b
this.c=c},
ev:function ev(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=null},
er:function er(a,b){this.a=a
this.c=b},
jU:function jU(a,b,c){this.a=a
this.b=b
this.c=c},
jV:function jV(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=null},
MC(a){throw A.aB(A.Fd(a),new Error())},
ck(){throw A.aB(A.Ib(""),new Error())},
hK(){throw A.aB(A.Ia(""),new Error())},
GY(){throw A.aB(A.Fd(""),new Error())},
E0(){var s=new A.ot()
return s.b=s},
ot:function ot(){this.b=null},
BT(a){var s,r,q
if(t.iy.b(a))return a
s=J.ad(a)
r=A.bc(s.gl(a),null,!1,t.z)
for(q=0;q<s.gl(a);++q)B.b.j(r,q,s.h(a,q))
return r},
Ih(a){return new Int8Array(a)},
Ii(a){return new Uint8Array(a)},
DU(a,b,c){var s=new Uint8Array(a,b)
return s},
cR(a,b,c){if(a>>>0!==a||a>=c)throw A.l(A.k7(b,a))},
Gh(a,b,c){var s
if(!(a>>>0!==a))if(b==null)s=a>c
else s=b>>>0!==b||a>b||b>c
else s=!0
if(s)throw A.l(A.M1(a,b,c))
if(b==null)return c
return b},
d1:function d1(){},
d0:function d0(){},
fu:function fu(){},
k_:function k_(a){this.a=a},
iw:function iw(){},
aW:function aW(){},
ft:function ft(){},
bt:function bt(){},
ix:function ix(){},
iy:function iy(){},
iz:function iz(){},
iA:function iA(){},
iB:function iB(){},
iC:function iC(){},
fv:function fv(){},
fw:function fw(){},
cz:function cz(){},
hd:function hd(){},
he:function he(){},
hf:function hf(){},
hg:function hg(){},
DY(a,b){var s=b.c
return s==null?b.c=A.hw(a,"a3",[b.x]):s},
Fv(a){var s=a.w
if(s===6||s===7)return A.Fv(a.x)
return s===11||s===12},
Iv(a){return a.as},
k9(a,b){var s,r=b.length
for(s=0;s<r;++s)if(!a[s].b(b[s]))return!1
return!0},
az(a){return A.Bu(v.typeUniverse,a,!1)},
Mk(a,b){var s,r,q,p,o
if(a==null)return null
s=b.y
r=a.Q
if(r==null)r=a.Q=new Map()
q=b.as
p=r.get(q)
if(p!=null)return p
o=A.db(v.typeUniverse,a.x,s,0)
r.set(q,o)
return o},
db(a1,a2,a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=a2.w
switch(a0){case 5:case 1:case 2:case 3:case 4:return a2
case 6:s=a2.x
r=A.db(a1,s,a3,a4)
if(r===s)return a2
return A.FZ(a1,r,!0)
case 7:s=a2.x
r=A.db(a1,s,a3,a4)
if(r===s)return a2
return A.FY(a1,r,!0)
case 8:q=a2.y
p=A.eQ(a1,q,a3,a4)
if(p===q)return a2
return A.hw(a1,a2.x,p)
case 9:o=a2.x
n=A.db(a1,o,a3,a4)
m=a2.y
l=A.eQ(a1,m,a3,a4)
if(n===o&&l===m)return a2
return A.E9(a1,n,l)
case 10:k=a2.x
j=a2.y
i=A.eQ(a1,j,a3,a4)
if(i===j)return a2
return A.G_(a1,k,i)
case 11:h=a2.x
g=A.db(a1,h,a3,a4)
f=a2.y
e=A.LA(a1,f,a3,a4)
if(g===h&&e===f)return a2
return A.FX(a1,g,e)
case 12:d=a2.y
a4+=d.length
c=A.eQ(a1,d,a3,a4)
o=a2.x
n=A.db(a1,o,a3,a4)
if(c===d&&n===o)return a2
return A.Ea(a1,n,c,!0)
case 13:b=a2.x
if(b<a4)return a2
a=a3[b-a4]
if(a==null)return a2
return a
default:throw A.l(A.hU("Attempted to substitute unexpected RTI kind "+a0))}},
eQ(a,b,c,d){var s,r,q,p,o=b.length,n=A.BA(o)
for(s=!1,r=0;r<o;++r){q=b[r]
p=A.db(a,q,c,d)
if(p!==q)s=!0
n[r]=p}return s?n:b},
LB(a,b,c,d){var s,r,q,p,o,n,m=b.length,l=A.BA(m)
for(s=!1,r=0;r<m;r+=3){q=b[r]
p=b[r+1]
o=b[r+2]
n=A.db(a,o,c,d)
if(n!==o)s=!0
l.splice(r,3,q,p,n)}return s?l:b},
LA(a,b,c,d){var s,r=b.a,q=A.eQ(a,r,c,d),p=b.b,o=A.eQ(a,p,c,d),n=b.c,m=A.LB(a,n,c,d)
if(q===r&&o===p&&m===n)return b
s=new A.jG()
s.a=q
s.b=o
s.c=m
return s},
c(a,b){a[v.arrayRti]=b
return a},
k5(a){var s=a.$S
if(s!=null){if(typeof s=="number")return A.Mc(s)
return a.$S()}return null},
Mj(a,b){var s
if(A.Fv(b))if(a instanceof A.b9){s=A.k5(a)
if(s!=null)return s}return A.aL(a)},
aL(a){if(a instanceof A.F)return A.z(a)
if(Array.isArray(a))return A.D(a)
return A.Eh(J.ci(a))},
D(a){var s=a[v.arrayRti],r=t.dG
if(s==null)return r
if(s.constructor!==r.constructor)return r
return s},
z(a){var s=a.$ti
return s!=null?s:A.Eh(a)},
Eh(a){var s=a.constructor,r=s.$ccache
if(r!=null)return r
return A.KY(a,s)},
KY(a,b){var s=a instanceof A.b9?Object.getPrototypeOf(Object.getPrototypeOf(a)).constructor:b,r=A.Kk(v.typeUniverse,s.name)
b.$ccache=r
return r},
Mc(a){var s,r=v.types,q=r[a]
if(typeof q=="string"){s=A.Bu(v.typeUniverse,q,!1)
r[a]=s
return s}return q},
bL(a){return A.bi(A.z(a))},
Eu(a){var s=A.k5(a)
return A.bi(s==null?A.aL(a):s)},
Em(a){var s
if(a instanceof A.aT)return a.fu()
s=a instanceof A.b9?A.k5(a):null
if(s!=null)return s
if(t.aJ.b(a))return J.DF(a).a
if(Array.isArray(a))return A.D(a)
return A.aL(a)},
bi(a){var s=a.r
return s==null?a.r=new A.ht(a):s},
M5(a,b){var s,r,q=b,p=q.length
if(p===0)return t.aK
if(0>=p)return A.i(q,0)
s=A.hy(v.typeUniverse,A.Em(q[0]),"@<0>")
for(r=1;r<p;++r){if(!(r<q.length))return A.i(q,r)
s=A.G1(v.typeUniverse,s,A.Em(q[r]))}return A.hy(v.typeUniverse,s,a)},
bB(a){return A.bi(A.Bu(v.typeUniverse,a,!1))},
KX(a){var s=this
s.b=A.Ly(s)
return s.b(a)},
Ly(a){var s,r,q,p,o
if(a===t.K)return A.L7
if(A.dX(a))return A.Lb
s=a.w
if(s===6)return A.KT
if(s===1)return A.Go
if(s===7)return A.L2
r=A.Lx(a)
if(r!=null)return r
if(s===8){q=a.x
if(a.y.every(A.dX)){a.f="$i"+q
if(q==="E")return A.L5
if(a===t.m)return A.L4
return A.La}}else if(s===10){p=A.M0(a.x,a.y)
o=p==null?A.Go:p
return o==null?A.bf(o):o}return A.KR},
Lx(a){if(a.w===8){if(a===t.S)return A.cS
if(a===t.W||a===t.n)return A.L6
if(a===t.N)return A.L9
if(a===t.y)return A.dV}return null},
KW(a){var s=this,r=A.KQ
if(A.dX(s))r=A.Ky
else if(s===t.K)r=A.bf
else if(A.eV(s)){r=A.KS
if(s===t.aV)r=A.dU
else if(s===t.u)r=A.a5
else if(s===t.o9)r=A.Gg
else if(s===t.ae)r=A.aw
else if(s===t.jX)r=A.Kx
else if(s===t.mU)r=A.L}else if(s===t.S)r=A.I
else if(s===t.N)r=A.n
else if(s===t.y)r=A.ac
else if(s===t.n)r=A.aI
else if(s===t.W)r=A.aN
else if(s===t.m)r=A.m
s.a=r
return s.a(a)},
KR(a){var s=this
if(a==null)return A.eV(s)
return A.GN(v.typeUniverse,A.Mj(a,s),s)},
KT(a){if(a==null)return!0
return this.x.b(a)},
La(a){var s,r=this
if(a==null)return A.eV(r)
s=r.f
if(a instanceof A.F)return!!a[s]
return!!J.ci(a)[s]},
L5(a){var s,r=this
if(a==null)return A.eV(r)
if(typeof a!="object")return!1
if(Array.isArray(a))return!0
s=r.f
if(a instanceof A.F)return!!a[s]
return!!J.ci(a)[s]},
L4(a){var s=this
if(a==null)return!1
if(typeof a=="object"){if(a instanceof A.F)return!!a[s.f]
return!0}if(typeof a=="function")return!0
return!1},
Gn(a){if(typeof a=="object"){if(a instanceof A.F)return t.m.b(a)
return!0}if(typeof a=="function")return!0
return!1},
KQ(a){var s=this
if(a==null){if(A.eV(s))return a}else if(s.b(a))return a
throw A.aB(A.Gj(a,s),new Error())},
KS(a){var s=this
if(a==null||s.b(a))return a
throw A.aB(A.Gj(a,s),new Error())},
Gj(a,b){return new A.eM("TypeError: "+A.FL(a,A.bh(b,null)))},
GD(a,b,c,d){if(A.GN(v.typeUniverse,a,b))return a
throw A.aB(A.Kc("The type argument '"+A.bh(a,null)+"' is not a subtype of the type variable bound '"+A.bh(b,null)+"' of type variable '"+c+"' in '"+d+"'."),new Error())},
FL(a,b){return A.ic(a)+": type '"+A.bh(A.Em(a),null)+"' is not a subtype of type '"+b+"'"},
Kc(a){return new A.eM("TypeError: "+a)},
bK(a,b){return new A.eM("TypeError: "+A.FL(a,b))},
L2(a){var s=this
return s.x.b(a)||A.DY(v.typeUniverse,s).b(a)},
L7(a){return a!=null},
bf(a){if(a!=null)return a
throw A.aB(A.bK(a,"Object"),new Error())},
Lb(a){return!0},
Ky(a){return a},
Go(a){return!1},
dV(a){return!0===a||!1===a},
ac(a){if(!0===a)return!0
if(!1===a)return!1
throw A.aB(A.bK(a,"bool"),new Error())},
Gg(a){if(!0===a)return!0
if(!1===a)return!1
if(a==null)return a
throw A.aB(A.bK(a,"bool?"),new Error())},
aN(a){if(typeof a=="number")return a
throw A.aB(A.bK(a,"double"),new Error())},
Kx(a){if(typeof a=="number")return a
if(a==null)return a
throw A.aB(A.bK(a,"double?"),new Error())},
cS(a){return typeof a=="number"&&Math.floor(a)===a},
I(a){if(typeof a=="number"&&Math.floor(a)===a)return a
throw A.aB(A.bK(a,"int"),new Error())},
dU(a){if(typeof a=="number"&&Math.floor(a)===a)return a
if(a==null)return a
throw A.aB(A.bK(a,"int?"),new Error())},
L6(a){return typeof a=="number"},
aI(a){if(typeof a=="number")return a
throw A.aB(A.bK(a,"num"),new Error())},
aw(a){if(typeof a=="number")return a
if(a==null)return a
throw A.aB(A.bK(a,"num?"),new Error())},
L9(a){return typeof a=="string"},
n(a){if(typeof a=="string")return a
throw A.aB(A.bK(a,"String"),new Error())},
a5(a){if(typeof a=="string")return a
if(a==null)return a
throw A.aB(A.bK(a,"String?"),new Error())},
m(a){if(A.Gn(a))return a
throw A.aB(A.bK(a,"JSObject"),new Error())},
L(a){if(a==null)return a
if(A.Gn(a))return a
throw A.aB(A.bK(a,"JSObject?"),new Error())},
Gt(a,b){var s,r,q
for(s="",r="",q=0;q<a.length;++q,r=", ")s+=r+A.bh(a[q],b)
return s},
Lr(a,b){var s,r,q,p,o,n,m=a.x,l=a.y
if(""===m)return"("+A.Gt(l,b)+")"
s=l.length
r=m.split(",")
q=r.length-s
for(p="(",o="",n=0;n<s;++n,o=", "){p+=o
if(q===0)p+="{"
p+=A.bh(l[n],b)
if(q>=0)p+=" "+r[q];++q}return p+"})"},
Gk(a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=", ",a2=null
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
if(!(j===2||j===3||j===4||j===5||k===p))o+=" extends "+A.bh(k,a4)}o+=">"}else o=""
p=a3.x
i=a3.y
h=i.a
g=h.length
f=i.b
e=f.length
d=i.c
c=d.length
b=A.bh(p,a4)
for(a="",a0="",q=0;q<g;++q,a0=a1)a+=a0+A.bh(h[q],a4)
if(e>0){a+=a0+"["
for(a0="",q=0;q<e;++q,a0=a1)a+=a0+A.bh(f[q],a4)
a+="]"}if(c>0){a+=a0+"{"
for(a0="",q=0;q<c;q+=3,a0=a1){a+=a0
if(d[q+1])a+="required "
a+=A.bh(d[q+2],a4)+" "+d[q]}a+="}"}if(a2!=null){a4.toString
a4.length=a2}return o+"("+a+") => "+b},
bh(a,b){var s,r,q,p,o,n,m,l=a.w
if(l===5)return"erased"
if(l===2)return"dynamic"
if(l===3)return"void"
if(l===1)return"Never"
if(l===4)return"any"
if(l===6){s=a.x
r=A.bh(s,b)
q=s.w
return(q===11||q===12?"("+r+")":r)+"?"}if(l===7)return"FutureOr<"+A.bh(a.x,b)+">"
if(l===8){p=A.LC(a.x)
o=a.y
return o.length>0?p+("<"+A.Gt(o,b)+">"):p}if(l===10)return A.Lr(a,b)
if(l===11)return A.Gk(a,b,null)
if(l===12)return A.Gk(a.x,b,a.y)
if(l===13){n=a.x
m=b.length
n=m-1-n
if(!(n>=0&&n<m))return A.i(b,n)
return b[n]}return"?"},
LC(a){var s=A.H_(a)
if(s!=null)return s
return"minified:"+a},
Kl(a,b){var s=a.tR[b]
while(typeof s=="string")s=a.tR[s]
return s},
Kk(a,b){var s,r,q,p,o,n=a.eT,m=n[b]
if(m==null)return A.Bu(a,b,!1)
else if(typeof m=="number"){s=m
r=A.hx(a,5,"#")
q=A.BA(s)
for(p=0;p<s;++p)q[p]=r
o=A.hw(a,b,q)
n[b]=o
return o}else return m},
Kj(a,b){return A.Ge(a.tR,b)},
Ki(a,b){return A.Ge(a.eT,b)},
Bu(a,b,c){var s,r=a.eC,q=r.get(b)
if(q!=null)return q
s=A.G0(a,null,b,!1)
r.set(b,s)
return s},
hy(a,b,c){var s,r,q=b.z
if(q==null)q=b.z=new Map()
s=q.get(c)
if(s!=null)return s
r=A.G0(a,b,c,!0)
q.set(c,r)
return r},
G1(a,b,c){var s,r,q,p=b.Q
if(p==null)p=b.Q=new Map()
s=c.as
r=p.get(s)
if(r!=null)return r
q=A.E9(a,b,c.w===9?c.y:[c])
p.set(s,q)
return q},
G0(a,b,c,d){return A.K_(A.JU(a,b,c,d))},
da(a,b){b.a=A.KW
b.b=A.KX
return b},
hx(a,b,c){var s,r,q=a.eC.get(c)
if(q!=null)return q
s=new A.bW(null,null)
s.w=b
s.as=c
r=A.da(a,s)
a.eC.set(c,r)
return r},
FZ(a,b,c){var s,r=b.as+"?",q=a.eC.get(r)
if(q!=null)return q
s=A.Kg(a,b,r,c)
a.eC.set(r,s)
return s},
Kg(a,b,c,d){var s,r,q
if(d){s=b.w
r=!0
if(!A.dX(b))if(!(b===t.b||b===t.B))if(s!==6)r=s===7&&A.eV(b.x)
if(r)return b
else if(s===1)return t.b}q=new A.bW(null,null)
q.w=6
q.x=b
q.as=c
return A.da(a,q)},
FY(a,b,c){var s,r=b.as+"/",q=a.eC.get(r)
if(q!=null)return q
s=A.Ke(a,b,r,c)
a.eC.set(r,s)
return s},
Ke(a,b,c,d){var s,r
if(d){s=b.w
if(A.dX(b)||b===t.K)return b
else if(s===1)return A.hw(a,"a3",[b])
else if(b===t.b||b===t.B)return t.gK}r=new A.bW(null,null)
r.w=7
r.x=b
r.as=c
return A.da(a,r)},
Kh(a,b){var s,r,q=""+b+"^",p=a.eC.get(q)
if(p!=null)return p
s=new A.bW(null,null)
s.w=13
s.x=b
s.as=q
r=A.da(a,s)
a.eC.set(q,r)
return r},
hv(a){var s,r,q,p=a.length
for(s="",r="",q=0;q<p;++q,r=",")s+=r+a[q].as
return s},
Kd(a){var s,r,q,p,o,n=a.length
for(s="",r="",q=0;q<n;q+=3,r=","){p=a[q]
o=a[q+1]?"!":":"
s+=r+p+o+a[q+2].as}return s},
hw(a,b,c){var s,r,q,p=b
if(c.length>0)p+="<"+A.hv(c)+">"
s=a.eC.get(p)
if(s!=null)return s
r=new A.bW(null,null)
r.w=8
r.x=b
r.y=c
if(c.length>0)r.c=c[0]
r.as=p
q=A.da(a,r)
a.eC.set(p,q)
return q},
E9(a,b,c){var s,r,q,p,o,n
if(b.w===9){s=b.x
r=b.y.concat(c)}else{r=c
s=b}q=s.as+(";<"+A.hv(r)+">")
p=a.eC.get(q)
if(p!=null)return p
o=new A.bW(null,null)
o.w=9
o.x=s
o.y=r
o.as=q
n=A.da(a,o)
a.eC.set(q,n)
return n},
G_(a,b,c){var s,r,q="+"+(b+"("+A.hv(c)+")"),p=a.eC.get(q)
if(p!=null)return p
s=new A.bW(null,null)
s.w=10
s.x=b
s.y=c
s.as=q
r=A.da(a,s)
a.eC.set(q,r)
return r},
FX(a,b,c){var s,r,q,p,o,n=b.as,m=c.a,l=m.length,k=c.b,j=k.length,i=c.c,h=i.length,g="("+A.hv(m)
if(j>0){s=l>0?",":""
g+=s+"["+A.hv(k)+"]"}if(h>0){s=l>0?",":""
g+=s+"{"+A.Kd(i)+"}"}r=n+(g+")")
q=a.eC.get(r)
if(q!=null)return q
p=new A.bW(null,null)
p.w=11
p.x=b
p.y=c
p.as=r
o=A.da(a,p)
a.eC.set(r,o)
return o},
Ea(a,b,c,d){var s,r=b.as+("<"+A.hv(c)+">"),q=a.eC.get(r)
if(q!=null)return q
s=A.Kf(a,b,c,r,d)
a.eC.set(r,s)
return s},
Kf(a,b,c,d,e){var s,r,q,p,o,n,m,l
if(e){s=c.length
r=A.BA(s)
for(q=0,p=0;p<s;++p){o=c[p]
if(o.w===1){r[p]=o;++q}}if(q>0){n=A.db(a,b,r,0)
m=A.eQ(a,c,r,0)
return A.Ea(a,n,m,c!==m)}}l=new A.bW(null,null)
l.w=12
l.x=b
l.y=c
l.as=d
return A.da(a,l)},
JU(a,b,c,d){return{u:a,e:b,r:c,s:[],p:0,n:d}},
K_(a){var s,r,q,p,o,n,m,l=a.r,k=a.s
for(s=l.length,r=0;r<s;){q=l.charCodeAt(r)
if(q>=48&&q<=57)r=A.JW(r+1,q,l,k)
else if((((q|32)>>>0)-97&65535)<26||q===95||q===36||q===124)r=A.FT(a,r,l,k,!1)
else if(q===46)r=A.FT(a,r,l,k,!0)
else{++r
switch(q){case 44:break
case 58:k.push(!1)
break
case 33:k.push(!0)
break
case 59:k.push(A.dR(a.u,a.e,k.pop()))
break
case 94:k.push(A.Kh(a.u,k.pop()))
break
case 35:k.push(A.hx(a.u,5,"#"))
break
case 64:k.push(A.hx(a.u,2,"@"))
break
case 126:k.push(A.hx(a.u,3,"~"))
break
case 60:k.push(a.p)
a.p=k.length
break
case 62:A.JY(a,k)
break
case 38:A.JX(a,k)
break
case 63:p=a.u
k.push(A.FZ(p,A.dR(p,a.e,k.pop()),a.n))
break
case 47:p=a.u
k.push(A.FY(p,A.dR(p,a.e,k.pop()),a.n))
break
case 40:k.push(-3)
k.push(a.p)
a.p=k.length
break
case 41:A.JV(a,k)
break
case 91:k.push(a.p)
a.p=k.length
break
case 93:o=k.splice(a.p)
A.FU(a.u,a.e,o)
a.p=k.pop()
k.push(o)
k.push(-1)
break
case 123:k.push(a.p)
a.p=k.length
break
case 125:o=k.splice(a.p)
A.K0(a.u,a.e,o)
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
return A.dR(a.u,a.e,m)},
JW(a,b,c,d){var s,r,q=b-48
for(s=c.length;a<s;++a){r=c.charCodeAt(a)
if(!(r>=48&&r<=57))break
q=q*10+(r-48)}d.push(q)
return a},
FT(a,b,c,d,e){var s,r,q,p,o,n,m=b+1
for(s=c.length;m<s;++m){r=c.charCodeAt(m)
if(r===46){if(e)break
e=!0}else{if(!((((r|32)>>>0)-97&65535)<26||r===95||r===36||r===124))q=r>=48&&r<=57
else q=!0
if(!q)break}}p=c.substring(b,m)
if(e){s=a.u
o=a.e
if(o.w===9)o=o.x
n=A.Kl(s,o.x)[p]
if(n==null)A.X('No "'+p+'" in "'+A.Iv(o)+'"')
d.push(A.hy(s,o,n))}else d.push(p)
return m},
JY(a,b){var s,r=a.u,q=A.FS(a,b),p=b.pop()
if(typeof p=="string")b.push(A.hw(r,p,q))
else{s=A.dR(r,a.e,p)
switch(s.w){case 11:b.push(A.Ea(r,s,q,a.n))
break
default:b.push(A.E9(r,s,q))
break}}},
JV(a,b){var s,r,q,p=a.u,o=b.pop(),n=null,m=null
if(typeof o=="number")switch(o){case-1:n=b.pop()
break
case-2:m=b.pop()
break
default:b.push(o)
break}else b.push(o)
s=A.FS(a,b)
o=b.pop()
switch(o){case-3:o=b.pop()
if(n==null)n=p.sEA
if(m==null)m=p.sEA
r=A.dR(p,a.e,o)
q=new A.jG()
q.a=s
q.b=n
q.c=m
b.push(A.FX(p,r,q))
return
case-4:b.push(A.G_(p,b.pop(),s))
return
default:throw A.l(A.hU("Unexpected state under `()`: "+A.a(o)))}},
JX(a,b){var s=b.pop()
if(0===s){b.push(A.hx(a.u,1,"0&"))
return}if(1===s){b.push(A.hx(a.u,4,"1&"))
return}throw A.l(A.hU("Unexpected extended operation "+A.a(s)))},
FS(a,b){var s=b.splice(a.p)
A.FU(a.u,a.e,s)
a.p=b.pop()
return s},
dR(a,b,c){if(typeof c=="string")return A.hw(a,c,a.sEA)
else if(typeof c=="number"){b.toString
return A.JZ(a,b,c)}else return c},
FU(a,b,c){var s,r=c.length
for(s=0;s<r;++s)c[s]=A.dR(a,b,c[s])},
K0(a,b,c){var s,r=c.length
for(s=2;s<r;s+=3)c[s]=A.dR(a,b,c[s])},
JZ(a,b,c){var s,r,q=b.w
if(q===9){if(c===0)return b.x
s=b.y
r=s.length
if(c<=r)return s[c-1]
c-=r
b=b.x
q=b.w}else if(c===0)return b
if(q!==8)throw A.l(A.hU("Indexed base must be an interface type"))
s=b.y
if(c<=s.length)return s[c-1]
throw A.l(A.hU("Bad index "+c+" for "+b.n(0)))},
GN(a,b,c){var s,r=b.d
if(r==null)r=b.d=new Map()
s=r.get(c)
if(s==null){s=A.aK(a,b,null,c,null)
r.set(c,s)}return s},
aK(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j,i
if(b===d)return!0
if(A.dX(d))return!0
s=b.w
if(s===4)return!0
if(A.dX(b))return!1
if(b.w===1)return!0
r=s===13
if(r)if(A.aK(a,c[b.x],c,d,e))return!0
q=d.w
p=t.b
if(b===p||b===t.B){if(q===7)return A.aK(a,b,c,d.x,e)
return d===p||d===t.B||q===6}if(d===t.K){if(s===7)return A.aK(a,b.x,c,d,e)
return s!==6}if(s===7){if(!A.aK(a,b.x,c,d,e))return!1
return A.aK(a,A.DY(a,b),c,d,e)}if(s===6)return A.aK(a,p,c,d,e)&&A.aK(a,b.x,c,d,e)
if(q===7){if(A.aK(a,b,c,d.x,e))return!0
return A.aK(a,b,c,A.DY(a,d),e)}if(q===6)return A.aK(a,b,c,p,e)||A.aK(a,b,c,d.x,e)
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
if(!A.aK(a,j,c,i,e)||!A.aK(a,i,e,j,c))return!1}return A.Gm(a,b.x,c,d.x,e)}if(q===11){if(b===t.U)return!0
if(p)return!1
return A.Gm(a,b,c,d,e)}if(s===8){if(q!==8)return!1
return A.L3(a,b,c,d,e)}if(o&&q===10)return A.L8(a,b,c,d,e)
return!1},
Gm(a3,a4,a5,a6,a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2
if(!A.aK(a3,a4.x,a5,a6.x,a7))return!1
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
if(!A.aK(a3,p[h],a7,g,a5))return!1}for(h=0;h<m;++h){g=l[h]
if(!A.aK(a3,p[o+h],a7,g,a5))return!1}for(h=0;h<i;++h){g=l[m+h]
if(!A.aK(a3,k[h],a7,g,a5))return!1}f=s.c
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
if(!A.aK(a3,e[a+2],a7,g,a5))return!1
break}}while(b<d){if(f[b+1])return!1
b+=3}return!0},
L3(a,b,c,d,e){var s,r,q,p,o,n=b.x,m=d.x
while(n!==m){s=a.tR[n]
if(s==null)return!1
if(typeof s=="string"){n=s
continue}r=s[m]
if(r==null)return!1
q=r.length
p=q>0?new Array(q):v.typeUniverse.sEA
for(o=0;o<q;++o)p[o]=A.hy(a,b,r[o])
return A.Gf(a,p,null,c,d.y,e)}return A.Gf(a,b.y,null,c,d.y,e)},
Gf(a,b,c,d,e,f){var s,r=b.length
for(s=0;s<r;++s)if(!A.aK(a,b[s],d,e[s],f))return!1
return!0},
L8(a,b,c,d,e){var s,r=b.y,q=d.y,p=r.length
if(p!==q.length)return!1
if(b.x!==d.x)return!1
for(s=0;s<p;++s)if(!A.aK(a,r[s],c,q[s],e))return!1
return!0},
eV(a){var s=a.w,r=!0
if(!(a===t.b||a===t.B))if(!A.dX(a))if(s!==6)r=s===7&&A.eV(a.x)
return r},
dX(a){var s=a.w
return s===2||s===3||s===4||s===5||a===t.X},
Ge(a,b){var s,r,q=Object.keys(b),p=q.length
for(s=0;s<p;++s){r=q[s]
a[r]=b[r]}},
BA(a){return a>0?new Array(a):v.typeUniverse.sEA},
bW:function bW(a,b){var _=this
_.a=a
_.b=b
_.r=_.f=_.d=_.c=null
_.w=0
_.as=_.Q=_.z=_.y=_.x=null},
jG:function jG(){this.c=this.b=this.a=null},
ht:function ht(a){this.a=a},
jz:function jz(){},
eM:function eM(a){this.a=a},
IN(){var s,r,q
if(self.scheduleImmediate!=null)return A.LG()
if(self.MutationObserver!=null&&self.document!=null){s={}
r=self.document.createElement("div")
q=self.document.createElement("span")
s.a=null
new self.MutationObserver(A.dW(new A.od(s),1)).observe(r,{childList:true})
return new A.oc(s,r,q)}else if(self.setImmediate!=null)return A.LH()
return A.LI()},
IO(a){self.scheduleImmediate(A.dW(new A.oe(t.M.a(a)),0))},
IP(a){self.setImmediate(A.dW(new A.of(t.M.a(a)),0))},
IQ(a){A.Fy(B.b8,t.M.a(a))},
Fy(a,b){var s=B.e.ai(a.a,1000)
return A.Ka(s<0?0:s,b)},
Ka(a,b){var s=new A.hs(!0)
s.iu(a,b)
return s},
Kb(a,b){var s=new A.hs(!1)
s.iv(a,b)
return s},
w(a){return new A.fR(new A.Z($.W,a.i("Z<0>")),a.i("fR<0>"))},
v(a,b){a.$2(0,null)
b.b=!0
return b.a},
h(a,b){A.Kz(a,b)},
u(a,b){b.aR(a)},
t(a,b){b.cj(A.ae(a),A.b4(a))},
Kz(a,b){var s,r,q=new A.BJ(b),p=new A.BK(b)
if(a instanceof A.Z)a.fV(q,p,t.z)
else{s=t.z
if(a instanceof A.Z)a.dG(q,p,s)
else{r=new A.Z($.W,t.j_)
r.a=8
r.c=a
r.fV(q,p,s)}}},
x(a){var s=function(b,c){return function(d,e){while(true){try{b(d,e)
break}catch(q){e=q
d=c}}}}(a,1),r=$.W
return r.ed(r,t.lD.a(new A.Ct(s)),t.H,t.S,t.z)},
FW(a,b,c){return 0},
lK(a){var s
if(t.fz.b(a)){s=a.gc_()
if(s!=null)return s}return B.S},
DN(a,b){var s=new A.Z($.W,b.i("Z<0>"))
A.Dt(new A.mi(a,s))
return s},
mj(a,b){var s
b.a(a)
s=new A.Z($.W,b.i("Z<0>"))
s.cT(a)
return s},
Gl(a,b){var s=$.W
if(s===B.r)return null
s.iR(s,a,b)
return null},
KZ(a,b){if($.W!==B.r)A.Gl(a,b)
if(b==null)if(t.fz.b(a)){b=a.gc_()
if(b==null){A.Fo(a,B.S)
b=B.S}}else b=B.S
else if(t.fz.b(a))A.Fo(a,b)
return new A.b6(a,b)},
y2(a,b,c){var s,r,q,p,o,n={},m=n.a=a
for(s=t.j_;r=m.a,(r&4)!==0;m=a){a=s.a(m.c)
n.a=a}if(m===b){s=A.Iz()
b.cU(new A.b6(new A.bN(!0,m,null,"Cannot complete a future with itself"),s))
return}q=b.a&1
s=m.a=r|q
if((s&24)===0){p=t.F.a(b.c)
b.a=b.a&1|4
b.c=m
m.fI(p)
return}if(!c)if(b.c==null)m=(s&16)===0||q!==0
else m=!1
else m=!0
if(m){p=b.c8()
b.cW(n.a)
A.dN(b,p)
return}b.a^=2
o=b.b
o.ca(o,new A.y3(n,b))},
dN(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e={},d=e.a=a
for(s=t.A,r=t.F;;){q={}
p=d.a
o=(p&16)===0
n=!o
if(b==null){if(n&&(p&1)===0){m=s.a(d.c)
d=d.b
d.bt(d,m.a,m.b)}return}q.a=b
l=b.a
for(d=b;l!=null;d=l,l=k){d.a=null
A.dN(e.a,d)
q.a=l
k=l.a}j=e.a.c
q.b=n
q.c=j
if(o){p=d.c
p=(p&1)!==0||(p&15)===8}else p=!0
if(p){i=d.b.b
h=$.W
if(h!==i)$.W=i
else h=null
d=d.c
if((d&15)===8)new A.y7(q,e,n).$0()
else if(o){if((d&1)!==0)new A.y6(q,j).$0()}else if((d&2)!==0)new A.y5(e,q).$0()
if(h!=null)$.W=h
d=q.c
if(d instanceof A.Z){p=q.a.$ti
p=p.i("a3<2>").b(d)||!p.y[1].b(d)}else p=!1
if(p){g=q.a.b
if((d.a&24)!==0){f=r.a(g.c)
g.c=null
b=g.d_(f)
g.a=d.a&30|g.a&1
g.c=d.c
e.a=d
continue}else A.y2(d,g,!0)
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
Gr(a,b){var s=t.ng
if(s.b(a))return b.ed(b,s.a(a),t.z,t.K,t.l)
s=t.mq
if(s.b(a))return b.bH(b,s.a(a),t.z,t.K)
throw A.l(A.hR(a,"onError",u.c))},
Li(){var s,r
for(s=$.eO;s!=null;s=$.eO){$.hF=null
r=s.b
$.eO=r
if(r==null)$.hE=null
s.a.$0()}},
Lz(){$.Ei=!0
try{A.Li()}finally{$.hF=null
$.Ei=!1
if($.eO!=null)$.EK().$1(A.GB())}},
Gv(a){var s=new A.jh(a),r=$.hE
if(r==null){$.eO=$.hE=s
if(!$.Ei)$.EK().$1(A.GB())}else $.hE=r.b=s},
Lv(a){var s,r,q,p=$.eO
if(p==null){A.Gv(a)
$.hF=$.hE
return}s=new A.jh(a)
r=$.hF
if(r==null){s.b=p
$.eO=$.hF=s}else{q=r.b
s.b=q
$.hF=r.b=s
if(q==null)$.hE=s}},
Dt(a){var s=$.W
if(B.r===s){A.Ej(B.r,a)
return}A.Ej(s,s.bG(s,a,t.H))
return},
MU(a,b){A.aF(a,"stream",t.K)
return new A.jT(b.i("jT<0>"))},
El(a){var s,r,q,p
if(a==null)return
try{a.$0()}catch(q){s=A.ae(q)
r=A.b4(q)
p=$.W
p.bt(p,A.bf(s),t.l.a(r))}},
IS(a,b){if(b==null)b=A.LK()
if(t.b9.b(b))return a.ed(a,t.ng.a(b),t.z,t.K,t.l)
if(t.i6.b(b))return a.bH(a,t.mq.a(b),t.z,t.K)
throw A.l(A.ak("handleError callback must take either an Object (the error), or both an Object (the error) and a StackTrace.",null))},
Lk(a,b){var s
A.bf(a)
t.l.a(b)
s=$.W
s.bt(s,a,b)},
Lj(){},
Fx(a,b){var s=$.W
if(s===B.r)return s.fl(s,a,t.M.a(b))
return s.fl(s,a,t.M.a(s.jG(b)))},
IE(a,b){var s=$.W
if(s===B.r)return s.fk(s,a,t.my.a(b))
return s.fk(s,a,t.my.a(s.ha(b,t.hU)))},
Lt(a,b){A.Lv(new A.Cn(a,b))},
Ej(a,b){if(B.r!==a)b=a.h9(b,t.H)
A.Gv(b)},
od:function od(a){this.a=a},
oc:function oc(a,b,c){this.a=a
this.b=b
this.c=c},
oe:function oe(a){this.a=a},
of:function of(a){this.a=a},
hs:function hs(a){this.a=a
this.b=null
this.c=0},
Br:function Br(a,b){this.a=a
this.b=b},
Bq:function Bq(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
fR:function fR(a,b){this.a=a
this.b=!1
this.$ti=b},
BJ:function BJ(a){this.a=a},
BK:function BK(a){this.a=a},
Ct:function Ct(a){this.a=a},
dS:function dS(a,b){var _=this
_.a=a
_.e=_.d=_.c=_.b=null
_.$ti=b},
ch:function ch(a,b){this.a=a
this.$ti=b},
b6:function b6(a,b){this.a=a
this.b=b},
mi:function mi(a,b){this.a=a
this.b=b},
ew:function ew(){},
aH:function aH(a,b){this.a=a
this.$ti=b},
c1:function c1(a,b,c,d,e){var _=this
_.a=null
_.b=a
_.c=b
_.d=c
_.e=d
_.$ti=e},
Z:function Z(a,b){var _=this
_.a=0
_.b=a
_.c=null
_.$ti=b},
y_:function y_(a,b){this.a=a
this.b=b},
y4:function y4(a,b){this.a=a
this.b=b},
y3:function y3(a,b){this.a=a
this.b=b},
y1:function y1(a,b){this.a=a
this.b=b},
y0:function y0(a,b){this.a=a
this.b=b},
y7:function y7(a,b,c){this.a=a
this.b=b
this.c=c},
y8:function y8(a,b){this.a=a
this.b=b},
y9:function y9(a){this.a=a},
y6:function y6(a,b){this.a=a
this.b=b},
y5:function y5(a,b){this.a=a
this.b=b},
jh:function jh(a){this.a=a
this.b=null},
aS:function aS(){},
nm:function nm(a,b){this.a=a
this.b=b},
nn:function nn(a,b){this.a=a
this.b=b},
dC:function dC(){},
eL:function eL(){},
B1:function B1(a){this.a=a},
B0:function B0(a){this.a=a},
fS:function fS(){},
d5:function d5(a,b,c,d,e){var _=this
_.a=null
_.b=0
_.c=null
_.d=a
_.e=b
_.f=c
_.r=d
_.$ti=e},
ex:function ex(a,b){this.a=a
this.$ti=b},
ey:function ey(a,b,c,d,e,f,g){var _=this
_.w=a
_.a=b
_.b=c
_.c=d
_.d=e
_.e=f
_.r=_.f=null
_.$ti=g},
fT:function fT(){},
or:function or(a,b,c){this.a=a
this.b=b
this.c=c},
oq:function oq(a){this.a=a},
hq:function hq(){},
cP:function cP(){},
dK:function dK(a,b){this.b=a
this.a=null
this.$ti=b},
js:function js(a,b){this.b=a
this.c=b
this.a=null},
jr:function jr(){},
c3:function c3(a){var _=this
_.a=0
_.c=_.b=null
_.$ti=a},
zS:function zS(a,b){this.a=a
this.b=b},
eB:function eB(a,b){var _=this
_.a=1
_.b=a
_.c=null
_.$ti=b},
jT:function jT(a){this.$ti=a},
fY:function fY(a){this.$ti=a},
hb:function hb(a,b){this.b=a
this.$ti=b},
zR:function zR(a,b){this.a=a
this.b=b},
hc:function hc(a,b,c,d,e){var _=this
_.a=null
_.b=0
_.c=null
_.d=a
_.e=b
_.f=c
_.r=d
_.$ti=e},
o6:function o6(){},
o8:function o8(a,b,c){this.a=a
this.b=b
this.c=c},
oa:function oa(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
o7:function o7(a,b){this.a=a
this.b=b},
o9:function o9(a,b,c){this.a=a
this.b=b
this.c=c},
Cn:function Cn(a,b){this.a=a
this.b=b},
E2(a,b){var s=a[b]
return s===a?null:s},
E4(a,b,c){if(c==null)a[b]=a
else a[b]=c},
E3(){var s=Object.create(null)
A.E4(s,"<non-identifier-key>",s)
delete s["<non-identifier-key>"]
return s},
eg(a,b,c,d){if(b==null){if(a==null)return new A.bk(c.i("@<0>").F(d).i("bk<1,2>"))
b=A.LS()}else{if(A.LZ()===b&&A.LY()===a)return new A.fk(c.i("@<0>").F(d).i("fk<1,2>"))
if(a==null)a=A.LR()}return A.JN(a,b,null,c,d)},
e(a,b,c){return b.i("@<0>").F(c).i("iu<1,2>").a(A.GJ(a,new A.bk(b.i("@<0>").F(c).i("bk<1,2>"))))},
r(a,b){return new A.bk(a.i("@<0>").F(b).i("bk<1,2>"))},
JN(a,b,c,d,e){return new A.h8(a,b,new A.zi(d),d.i("@<0>").F(e).i("h8<1,2>"))},
ig(a){return new A.dO(a.i("dO<0>"))},
E5(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
Id(a){return new A.c2(a.i("c2<0>"))},
c7(a){return new A.c2(a.i("c2<0>"))},
Ie(a,b){return b.i("Fe<0>").a(A.M7(a,new A.c2(b.i("c2<0>"))))},
E7(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
JO(a,b,c){var s=new A.dQ(a,b,c.i("dQ<0>"))
s.c=a.e
return s},
KI(a,b){return J.j(a,b)},
KJ(a){return J.b5(a)},
T(a,b){var s=J.Y(a)
if(s.m())return s.gp()
return null},
DP(a,b){var s,r
if(t.V.b(a)){if(a.length===0)return null
return B.b.ga2(a)}s=J.Y(a)
if(!s.m())return null
do r=s.gp()
while(s.m())
return r},
cY(a,b,c){var s
A.aE(b,"index")
s=J.ad(a)
if(b>=s.gl(a))return null
return s.a0(a,b)},
Ic(a,b,c){var s=A.eg(null,null,b,c)
a.a.ah(0,a.$ti.i("~(1,2)").a(new A.mV(s,b,c)))
return s},
b0(a,b,c){var s=A.eg(null,null,b,c)
s.u(0,a)
return s},
mW(a,b){var s=A.Id(b)
s.u(0,a)
return s},
If(a,b){var s=t.ja
return J.EP(s.a(a),s.a(b))},
mY(a){var s,r
if(A.Ew(a))return"{...}"
s=new A.au("")
try{r={}
B.b.t($.bA,a)
s.a+="{"
r.a=!0
a.ah(0,new A.mZ(r,s))
s.a+="}"}finally{if(0>=$.bA.length)return A.i($.bA,-1)
$.bA.pop()}r=s.a
return r.charCodeAt(0)==0?r:r},
h2:function h2(){},
h5:function h5(a){var _=this
_.a=0
_.e=_.d=_.c=_.b=null
_.$ti=a},
h3:function h3(a,b){this.a=a
this.$ti=b},
h4:function h4(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
h8:function h8(a,b,c,d){var _=this
_.w=a
_.x=b
_.y=c
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=d},
zi:function zi(a){this.a=a},
dO:function dO(a){var _=this
_.a=0
_.e=_.d=_.c=_.b=null
_.$ti=a},
cQ:function cQ(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
c2:function c2(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
jM:function jM(a){this.a=a
this.c=this.b=null},
dQ:function dQ(a,b,c){var _=this
_.a=a
_.b=b
_.d=_.c=null
_.$ti=c},
mV:function mV(a,b,c){this.a=a
this.b=b
this.c=c},
K:function K(){},
a0:function a0(){},
mX:function mX(a){this.a=a},
mZ:function mZ(a,b){this.a=a
this.b=b},
jZ:function jZ(){},
fp:function fp(){},
dH:function dH(a,b){this.a=a
this.$ti=b},
cF:function cF(){},
hn:function hn(){},
hz:function hz(){},
Ln(a,b){var s,r,q,p=null
try{p=JSON.parse(a)}catch(r){s=A.ae(r)
q=A.aD(String(s),null,null)
throw A.l(q)}q=A.BM(p)
return q},
BM(a){var s
if(a==null)return null
if(typeof a!="object")return a
if(!Array.isArray(a))return new A.jJ(a,Object.create(null))
for(s=0;s<a.length;++s)a[s]=A.BM(a[s])
return a},
Ku(a,b,c){var s,r,q,p,o=c-b
if(o<=4096)s=$.Hl()
else s=new Uint8Array(o)
for(r=J.ad(a),q=0;q<o;++q){p=r.h(a,b+q)
if((p&255)!==p)p=255
s[q]=p}return s},
Kt(a,b,c,d){var s=a?$.Hk():$.Hj()
if(s==null)return null
if(0===c&&d===b.length)return A.Gd(s,b)
return A.Gd(s,b.subarray(c,d))},
Gd(a,b){var s,r
try{s=a.decode(b)
return s}catch(r){}return null},
EV(a,b,c,d,e,f){if(B.e.ao(f,4)!==0)throw A.l(A.aD("Invalid base64 padding, padded length must be multiple of four, is "+f,a,c))
if(d+e!==f)throw A.l(A.aD("Invalid base64 padding, '=' not at the end",a,b))
if(e>2)throw A.l(A.aD("Invalid base64 padding, more than two '=' characters",a,b))},
F4(a){return B.c1.h(0,a.toLowerCase())},
Fc(a,b,c){return new A.fl(a,b)},
KK(a){return a.lb()},
JL(a,b){return new A.z7(a,[],A.LW())},
JM(a,b,c){var s,r=new A.au(""),q=A.JL(r,b)
q.dI(a)
s=r.a
return s.charCodeAt(0)==0?s:s},
Kv(a){switch(a){case 65:return"Missing extension byte"
case 67:return"Unexpected extension byte"
case 69:return"Invalid UTF-8 byte"
case 71:return"Overlong encoding"
case 73:return"Out of unicode range"
case 75:return"Encoded surrogate"
case 77:return"Unfinished UTF-8 octet sequence"
default:return""}},
jJ:function jJ(a,b){this.a=a
this.b=b
this.c=null},
jK:function jK(a){this.a=a},
By:function By(){},
Bx:function Bx(){},
hS:function hS(){},
Bt:function Bt(){},
ky:function ky(a){this.a=a},
Bs:function Bs(){},
kx:function kx(a,b){this.a=a
this.b=b},
hV:function hV(){},
lM:function lM(){},
lS:function lS(){},
jj:function jj(a,b){this.a=a
this.b=b
this.c=0},
cq:function cq(){},
i4:function i4(){},
cX:function cX(){},
fl:function fl(a,b){this.a=a
this.b=b},
ir:function ir(a,b){this.a=a
this.b=b},
iq:function iq(){},
mR:function mR(a){this.b=a},
mQ:function mQ(a){this.a=a},
z8:function z8(){},
z9:function z9(a,b){this.a=a
this.b=b},
z7:function z7(a,b,c){this.c=a
this.a=b
this.b=c},
it:function it(){},
mT:function mT(a){this.a=a},
mS:function mS(a,b){this.a=a
this.b=b},
jd:function jd(){},
nB:function nB(){},
Bz:function Bz(a){this.b=0
this.c=a},
nA:function nA(a){this.a=a},
Bw:function Bw(a){this.a=a
this.b=16
this.c=0},
Mf(a){return A.dd(a)},
hI(a){var s=A.em(a,null)
if(s!=null)return s
throw A.l(A.aD(a,null,null))},
M2(a){var s=A.el(a)
if(s!=null)return s
throw A.l(A.aD("Invalid double",a,null))},
I2(a,b){a=A.aB(a,new Error())
if(a==null)a=A.bf(a)
a.stack=b.n(0)
throw a},
bc(a,b,c,d){var s,r=c?J.mN(a,d):J.mM(a,d)
if(a!==0&&b!=null)for(s=0;s<r.length;++s)r[s]=b
return r},
Ig(a,b,c){var s,r=A.c([],c.i("O<0>"))
for(s=J.Y(a);s.m();)B.b.t(r,c.a(s.gp()))
r.$flags=1
return r},
R(a,b){var s,r
if(Array.isArray(a))return A.c(a.slice(0),b.i("O<0>"))
s=A.c([],b.i("O<0>"))
for(r=J.Y(a);r.m();)B.b.t(s,r.gp())
return s},
Ff(a,b){var s=A.Ig(a,!1,b)
s.$flags=3
return s},
fK(a,b,c){var s,r
A.aE(b,"start")
s=c!=null
if(s){r=c-b
if(r<0)throw A.l(A.ap(c,b,null,"end",null))
if(r===0)return""}if(t.hD.b(a))return A.IB(a,b,c)
if(s)a=A.ah(a,0,A.aF(c,"count",t.S),A.aL(a).i("K.E"))
if(b>0)a=J.f_(a,b)
s=A.R(a,t.S)
return A.Iq(s)},
IB(a,b,c){var s=a.length
if(b>=s)return""
return A.Is(a,b,c==null||c>s?s:c)},
q(a,b,c,d){return new A.c5(a,A.DR(a,!1,b,d,c,""))},
Me(a,b){return a==null?b==null:a===b},
no(a,b,c){var s=J.Y(b)
if(!s.m())return a
if(c.length===0){do a+=A.a(s.gp())
while(s.m())}else{a+=A.a(s.gp())
while(s.m())a=a+c+A.a(s.gp())}return a},
ny(){var s,r,q=A.Ik()
if(q==null)throw A.l(A.am("'Uri.base' is not supported"))
s=$.FD
if(s!=null&&q===$.FC)return s
r=A.jb(q)
$.FD=r
$.FC=q
return r},
Eg(a,b,c,d){var s,r,q,p,o,n="0123456789ABCDEF"
if(c===B.u){s=$.Hi()
s=s.b.test(b)}else s=!1
if(s)return b
r=c.df(b)
for(s=r.length,q=0,p="";q<s;++q){o=r[q]
if(o<128&&(u.v.charCodeAt(o)&a)!==0)p+=A.al(o)
else p=d&&o===32?p+"+":p+"%"+n[o>>>4&15]+n[o&15]}return p.charCodeAt(0)==0?p:p},
Iz(){return A.b4(new Error())},
I0(a,b){var s="microsecond"
if(b<0||b>999)throw A.l(A.ap(b,0,999,s,null))
if(a<-864e13||a>864e13)throw A.l(A.ap(a,-864e13,864e13,"millisecondsSinceEpoch",null))
if(a===864e13&&b!==0)throw A.l(A.hR(b,s,"Time including microseconds is outside valid range"))
return a},
dn(a,b){var s=A.Fp(a,b,1,0,0,0,0,0,!1)
return new A.b_(s==null?new A.i5(a,b,1,0,0,0,0,0).$0():s,0,!1)},
HZ(a,b,c){var s=A.Fp(a,b,c,0,0,0,0,0,!0)
return new A.b_(s==null?new A.i5(a,b,c,0,0,0,0,0).$0():s,0,!0)},
I_(a){var s=Math.abs(a),r=a<0?"-":""
if(s>=1000)return""+a
if(s>=100)return r+"0"+s
if(s>=10)return r+"00"+s
return r+"000"+s},
F2(a){if(a>=100)return""+a
if(a>=10)return"0"+a
return"00"+a},
i6(a){if(a>=10)return""+a
return"0"+a},
F3(a){return new A.c4(1000*a)},
ic(a){if(typeof a=="number"||A.dV(a)||a==null)return J.bo(a)
if(typeof a=="string")return JSON.stringify(a)
return A.Fn(a)},
F5(a,b){A.aF(a,"error",t.K)
A.aF(b,"stackTrace",t.l)
A.I2(a,b)},
hU(a){return new A.hT(a)},
ak(a,b){return new A.bN(!1,null,b,a)},
hR(a,b,c){return new A.bN(!0,a,b,c)},
cV(a,b,c){return a},
aX(a){var s=null
return new A.en(s,s,!1,s,s,a)},
nd(a,b){return new A.en(null,null,!0,a,b,"Value not in range")},
ap(a,b,c,d,e){return new A.en(b,c,!0,a,d,"Invalid value")},
Fq(a,b,c,d){if(a<b||a>c)throw A.l(A.ap(a,b,c,d,null))
return a},
cD(a,b,c){if(0>a||a>c)throw A.l(A.ap(a,0,c,"start",null))
if(b!=null){if(a>b||b>c)throw A.l(A.ap(b,a,c,"end",null))
return b}return c},
aE(a,b){if(a<0)throw A.l(A.ap(a,0,null,b,null))
return a},
mI(a,b,c,d){return new A.ii(b,!0,a,d,"Index out of range")},
am(a){return new A.fN(a)},
FA(a){return new A.j7(a)},
bm(a){return new A.cI(a)},
ar(a){return new A.i3(a)},
aD(a,b,c){return new A.bj(a,b,c)},
I8(a,b,c){var s,r
if(A.Ew(a)){if(b==="("&&c===")")return"(...)"
return b+"..."+c}s=A.c([],t.s)
B.b.t($.bA,a)
try{A.Ld(a,s)}finally{if(0>=$.bA.length)return A.i($.bA,-1)
$.bA.pop()}r=A.no(b,t.e7.a(s),", ")+c
return r.charCodeAt(0)==0?r:r},
DQ(a,b,c){var s,r
if(A.Ew(a))return b+"..."+c
s=new A.au(b)
B.b.t($.bA,a)
try{r=s
r.a=A.no(r.a,a,", ")}finally{if(0>=$.bA.length)return A.i($.bA,-1)
$.bA.pop()}s.a+=c
r=s.a
return r.charCodeAt(0)==0?r:r},
Ld(a,b){var s,r,q,p,o,n,m,l=a.gD(a),k=0,j=0
for(;;){if(!(k<80||j<3))break
if(!l.m())return
s=A.a(l.gp())
B.b.t(b,s)
k+=s.length+2;++j}if(!l.m()){if(j<=5)return
if(0>=b.length)return A.i(b,-1)
r=b.pop()
if(0>=b.length)return A.i(b,-1)
q=b.pop()}else{p=l.gp();++j
if(!l.m()){if(j<=4){B.b.t(b,A.a(p))
return}r=A.a(p)
if(0>=b.length)return A.i(b,-1)
q=b.pop()
k+=r.length+2}else{o=l.gp();++j
for(;l.m();p=o,o=n){n=l.gp();++j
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
Fg(a,b,c,d,e){return new A.dj(a,b.i("@<0>").F(c).F(d).F(e).i("dj<1,2,3,4>"))},
cA(a,b,c,d){var s
if(B.o===c){s=J.b5(a)
b=J.b5(b)
return A.nr(A.cK(A.cK($.kf(),s),b))}if(B.o===d){s=J.b5(a)
b=J.b5(b)
c=J.b5(c)
return A.nr(A.cK(A.cK(A.cK($.kf(),s),b),c))}s=J.b5(a)
b=J.b5(b)
c=J.b5(c)
d=J.b5(d)
d=A.nr(A.cK(A.cK(A.cK(A.cK($.kf(),s),b),c),d))
return d},
Fj(a){var s,r,q=$.kf()
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.o)(a),++r)q=A.cK(q,J.b5(a[r]))
return A.nr(q)},
jb(a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3=null,a4=a5.length
if(a4>=5){if(4>=a4)return A.i(a5,4)
s=((a5.charCodeAt(4)^58)*3|a5.charCodeAt(0)^100|a5.charCodeAt(1)^97|a5.charCodeAt(2)^116|a5.charCodeAt(3)^97)>>>0
if(s===0)return A.FB(a4<a4?B.a.A(a5,0,a4):a5,5,a3).ghD()
else if(s===32)return A.FB(B.a.A(a5,5,a4),0,a3).ghD()}r=A.bc(8,0,!1,t.S)
B.b.j(r,0,0)
B.b.j(r,1,-1)
B.b.j(r,2,-1)
B.b.j(r,7,-1)
B.b.j(r,3,0)
B.b.j(r,4,0)
B.b.j(r,5,a4)
B.b.j(r,6,a4)
if(A.Gu(a5,0,a4,0,r)>=14)B.b.j(r,7,a4)
q=r[1]
if(q>=0)if(A.Gu(a5,0,q,20,r)===20)r[7]=q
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
if(!(i&&o+1===n)){if(!B.a.a1(a5,"\\",n))if(p>0)h=B.a.a1(a5,"\\",p-1)||B.a.a1(a5,"\\",p-2)
else h=!1
else h=!0
if(!h){if(!(m<a4&&m===n+2&&B.a.a1(a5,"..",n)))h=m>n+2&&B.a.a1(a5,"/..",m-3)
else h=!0
if(!h)if(q===4){if(B.a.a1(a5,"file",0)){if(p<=0){if(!B.a.a1(a5,"/",n)){g="file:///"
s=3}else{g="file://"
s=2}a5=g+B.a.A(a5,n,a4)
m+=s
l+=s
a4=a5.length
p=7
o=7
n=7}else if(n===m){++l
f=m+1
a5=B.a.bn(a5,n,m,"/");++a4
m=f}j="file"}else if(B.a.a1(a5,"http",0)){if(i&&o+3===n&&B.a.a1(a5,"80",o+1)){l-=3
e=n-3
m-=3
a5=B.a.bn(a5,o,n,"")
a4-=3
n=e}j="http"}}else if(q===5&&B.a.a1(a5,"https",0)){if(i&&o+4===n&&B.a.a1(a5,"443",o+1)){l-=4
e=n-4
m-=4
a5=B.a.bn(a5,o,n,"")
a4-=3
n=e}j="https"}k=!h}}}}if(k)return new A.bJ(a4<a5.length?B.a.A(a5,0,a4):a5,q,p,o,n,m,l,j)
if(j==null)if(q>0)j=A.Ec(a5,0,q)
else{if(q===0)A.eN(a5,0,"Invalid empty scheme")
j=""}d=a3
if(p>0){c=q+3
b=c<p?A.G9(a5,c,p-1):""
a=A.G6(a5,p,o,!1)
i=o+1
if(i<n){a0=A.em(B.a.A(a5,i,n),a3)
d=A.Bv(a0==null?A.X(A.aD("Invalid port",a5,i)):a0,j)}}else{a=a3
b=""}a1=A.G7(a5,n,m,a3,j,a!=null)
a2=m<l?A.G8(a5,m+1,l,a3):a3
return A.hB(j,b,a,d,a1,a2,l<a4?A.G5(a5,l+1,a4):a3)},
IK(a){return A.Eg(2,A.n(a),B.u,!1)},
IJ(a){A.n(a)
return A.Ef(a,0,a.length,B.u,!1)},
ja(a,b,c){throw A.l(A.aD("Illegal IPv4 address, "+a,b,c))},
IG(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j="invalid character"
for(s=a.length,r=b,q=r,p=0,o=0;;){if(q>=c)n=0
else{if(!(q>=0&&q<s))return A.i(a,q)
n=a.charCodeAt(q)}m=n^48
if(m<=9){if(o!==0||q===r){o=o*10+m
if(o<=255){++q
continue}A.ja("each part must be in the range 0..255",a,r)}A.ja("parts must not have leading zeros",a,r)}if(q===r){if(q===c)break
A.ja(j,a,q)}l=p+1
k=e+p
d.$flags&2&&A.aC(d)
if(!(k<16))return A.i(d,k)
d[k]=o
if(n===46){if(l<4){++q
p=l
r=q
o=0
continue}break}if(q===c){if(l===4)return
break}A.ja(j,a,q)
p=l}A.ja("IPv4 address should contain exactly 4 parts",a,q)},
IH(a,b,c){var s
if(b===c)throw A.l(A.aD("Empty IP address",a,b))
if(!(b>=0&&b<a.length))return A.i(a,b)
if(a.charCodeAt(b)===118){s=A.II(a,b,c)
if(s!=null)throw A.l(s)
return!1}A.FE(a,b,c)
return!0},
II(a,b,c){var s,r,q,p,o,n="Missing hex-digit in IPvFuture address",m=u.v;++b
for(s=a.length,r=b;;r=q){if(r<c){q=r+1
if(!(r>=0&&r<s))return A.i(a,r)
p=a.charCodeAt(r)
if((p^48)<=9)continue
o=p|32
if(o>=97&&o<=102)continue
if(p===46){if(q-1===b)return new A.bj(n,a,q)
r=q
break}return new A.bj("Unexpected character",a,q-1)}if(r-1===b)return new A.bj(n,a,r)
return new A.bj("Missing '.' in IPvFuture address",a,r)}if(r===c)return new A.bj("Missing address in IPvFuture address, host, cursor",null,null)
for(;;){if(!(r>=0&&r<s))return A.i(a,r)
p=a.charCodeAt(r)
if(!(p<128))return A.i(m,p)
if((m.charCodeAt(p)&16)!==0){++r
if(r<c)continue
return null}return new A.bj("Invalid IPvFuture address character",a,r)}},
FE(a2,a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0="an address must contain at most 8 parts",a1=new A.nz(a2)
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
continue}a1.$2("an IPv6 part can contain a maximum of 4 hex digits",m)}if(n>m){if(j===46){if(k){if(p<=6){A.IG(a2,m,a4,s,p*2)
p+=2
n=a4
break}a1.$2(a0,m)}break}o=p*2
f=B.e.cd(l,8)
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
B.P.br(s,a,16,s,b)
B.P.k7(s,b,a,0)}}return s},
hB(a,b,c,d,e,f,g){return new A.hA(a,b,c,d,e,f,g)},
G2(a){if(a==="http")return 80
if(a==="https")return 443
return 0},
eN(a,b,c){throw A.l(A.aD(c,a,b))},
Kn(a,b){var s,r,q
for(s=a.length,r=0;r<s;++r){q=a[r]
if(B.a.q(q,"/")){s=A.am("Illegal path character "+q)
throw A.l(s)}}},
Bv(a,b){if(a!=null&&a===A.G2(b))return null
return a},
G6(a,b,c,d){var s,r,q,p,o,n,m,l,k
if(a==null)return null
if(b===c)return""
s=a.length
if(!(b>=0&&b<s))return A.i(a,b)
if(a.charCodeAt(b)===91){r=c-1
if(!(r>=0&&r<s))return A.i(a,r)
if(a.charCodeAt(r)!==93)A.eN(a,b,"Missing end `]` to match `[` in host")
q=b+1
if(!(q<s))return A.i(a,q)
p=""
if(a.charCodeAt(q)!==118){o=A.Ko(a,q,r)
if(o<r){n=o+1
p=A.Gc(a,B.a.a1(a,"25",n)?o+3:n,r,"%25")}}else o=r
m=A.IH(a,q,o)
l=B.a.A(a,q,o)
return"["+(m?l.toLowerCase():l)+p+"]"}for(k=b;k<c;++k){if(!(k<s))return A.i(a,k)
if(a.charCodeAt(k)===58){o=B.a.b4(a,"%",b)
o=o>=b&&o<c?o:c
if(o<c){n=o+1
p=A.Gc(a,B.a.a1(a,"25",n)?o+3:n,c,"%25")}else p=""
A.FE(a,b,o)
return"["+B.a.A(a,b,o)+p+"]"}}return A.Kr(a,b,c)},
Ko(a,b,c){var s=B.a.b4(a,"%",b)
return s>=b&&s<c?s:c},
Gc(a,b,c,d){var s,r,q,p,o,n,m,l,k,j,i,h=d!==""?new A.au(d):null
for(s=a.length,r=b,q=r,p=!0;r<c;){if(!(r>=0&&r<s))return A.i(a,r)
o=a.charCodeAt(r)
if(o===37){n=A.Ed(a,r,!0)
m=n==null
if(m&&p){r+=3
continue}if(h==null)h=new A.au("")
l=h.a+=B.a.A(a,q,r)
if(m)n=B.a.A(a,r,r+3)
else if(n==="%")A.eN(a,r,"ZoneID should not contain % anymore")
h.a=l+n
r+=3
q=r
p=!0}else if(o<127&&(u.v.charCodeAt(o)&1)!==0){if(p&&65<=o&&90>=o){if(h==null)h=new A.au("")
if(q<r){h.a+=B.a.A(a,q,r)
q=r}p=!1}++r}else{k=1
if((o&64512)===55296&&r+1<c){m=r+1
if(!(m<s))return A.i(a,m)
j=a.charCodeAt(m)
if((j&64512)===56320){o=65536+((o&1023)<<10)+(j&1023)
k=2}}i=B.a.A(a,q,r)
if(h==null){h=new A.au("")
m=h}else m=h
m.a+=i
l=A.Eb(o)
m.a+=l
r+=k
q=r}}if(h==null)return B.a.A(a,b,c)
if(q<c){i=B.a.A(a,q,c)
h.a+=i}s=h.a
return s.charCodeAt(0)==0?s:s},
Kr(a,b,c){var s,r,q,p,o,n,m,l,k,j,i,h,g=u.v
for(s=a.length,r=b,q=r,p=null,o=!0;r<c;){if(!(r>=0&&r<s))return A.i(a,r)
n=a.charCodeAt(r)
if(n===37){m=A.Ed(a,r,!0)
l=m==null
if(l&&o){r+=3
continue}if(p==null)p=new A.au("")
k=B.a.A(a,q,r)
if(!o)k=k.toLowerCase()
j=p.a+=k
i=3
if(l)m=B.a.A(a,r,r+3)
else if(m==="%"){m="%25"
i=1}p.a=j+m
r+=i
q=r
o=!0}else if(n<127&&(g.charCodeAt(n)&32)!==0){if(o&&65<=n&&90>=n){if(p==null)p=new A.au("")
if(q<r){p.a+=B.a.A(a,q,r)
q=r}o=!1}++r}else if(n<=93&&(g.charCodeAt(n)&1024)!==0)A.eN(a,r,"Invalid character")
else{i=1
if((n&64512)===55296&&r+1<c){l=r+1
if(!(l<s))return A.i(a,l)
h=a.charCodeAt(l)
if((h&64512)===56320){n=65536+((n&1023)<<10)+(h&1023)
i=2}}k=B.a.A(a,q,r)
if(!o)k=k.toLowerCase()
if(p==null){p=new A.au("")
l=p}else l=p
l.a+=k
j=A.Eb(n)
l.a+=j
r+=i
q=r}}if(p==null)return B.a.A(a,b,c)
if(q<c){k=B.a.A(a,q,c)
if(!o)k=k.toLowerCase()
p.a+=k}s=p.a
return s.charCodeAt(0)==0?s:s},
Ec(a,b,c){var s,r,q,p
if(b===c)return""
s=a.length
if(!(b<s))return A.i(a,b)
if(!A.G4(a.charCodeAt(b)))A.eN(a,b,"Scheme not starting with alphabetic character")
for(r=b,q=!1;r<c;++r){if(!(r<s))return A.i(a,r)
p=a.charCodeAt(r)
if(!(p<128&&(u.v.charCodeAt(p)&8)!==0))A.eN(a,r,"Illegal scheme character")
if(65<=p&&p<=90)q=!0}a=B.a.A(a,b,c)
return A.Km(q?a.toLowerCase():a)},
Km(a){if(a==="http")return"http"
if(a==="file")return"file"
if(a==="https")return"https"
if(a==="package")return"package"
return a},
G9(a,b,c){if(a==null)return""
return A.hC(a,b,c,16,!1,!1)},
G7(a,b,c,d,e,f){var s,r=e==="file",q=r||f
if(a==null)return r?"/":""
else s=A.hC(a,b,c,128,!0,!0)
if(s.length===0){if(r)return"/"}else if(q&&!B.a.E(s,"/"))s="/"+s
return A.Kq(s,e,f)},
Kq(a,b,c){var s=b.length===0
if(s&&!c&&!B.a.E(a,"/")&&!B.a.E(a,"\\"))return A.Ee(a,!s||c)
return A.dT(a)},
G8(a,b,c,d){if(a!=null)return A.hC(a,b,c,256,!0,!1)
return null},
G5(a,b,c){if(a==null)return null
return A.hC(a,b,c,256,!0,!1)},
Ed(a,b,c){var s,r,q,p,o,n,m=u.v,l=b+2,k=a.length
if(l>=k)return"%"
s=b+1
if(!(s>=0&&s<k))return A.i(a,s)
r=a.charCodeAt(s)
if(!(l>=0))return A.i(a,l)
q=a.charCodeAt(l)
p=A.D6(r)
o=A.D6(q)
if(p<0||o<0)return"%"
n=p*16+o
if(n<127){if(!(n>=0))return A.i(m,n)
l=(m.charCodeAt(n)&1)!==0}else l=!1
if(l)return A.al(c&&65<=n&&90>=n?(n|32)>>>0:n)
if(r>=97||q>=97)return B.a.A(a,b,b+3).toUpperCase()
return null},
Eb(a){var s,r,q,p,o,n,m,l,k="0123456789ABCDEF"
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
for(o=0;--p,p>=0;q=128){n=B.e.jg(a,6*p)&63|q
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
o+=3}}return A.fK(s,0,null)},
hC(a,b,c,d,e,f){var s=A.Gb(a,b,c,d,e,f)
return s==null?B.a.A(a,b,c):s},
Gb(a,b,c,d,e,f){var s,r,q,p,o,n,m,l,k,j,i=null,h=u.v
for(s=!e,r=a.length,q=b,p=q,o=i;q<c;){if(!(q>=0&&q<r))return A.i(a,q)
n=a.charCodeAt(q)
if(n<127&&(h.charCodeAt(n)&d)!==0)++q
else{m=1
if(n===37){l=A.Ed(a,q,!1)
if(l==null){q+=3
continue}if("%"===l)l="%25"
else m=3}else if(n===92&&f)l="/"
else if(s&&n<=93&&(h.charCodeAt(n)&1024)!==0){A.eN(a,q,"Invalid character")
m=i
l=m}else{if((n&64512)===55296){k=q+1
if(k<c){if(!(k<r))return A.i(a,k)
j=a.charCodeAt(k)
if((j&64512)===56320){n=65536+((n&1023)<<10)+(j&1023)
m=2}}}l=A.Eb(n)}if(o==null){o=new A.au("")
k=o}else k=o
k.a=(k.a+=B.a.A(a,p,q))+l
if(typeof m!=="number")return A.hH(m)
q+=m
p=q}}if(o==null)return i
if(p<c){s=B.a.A(a,p,c)
o.a+=s}s=o.a
return s.charCodeAt(0)==0?s:s},
Ga(a){if(B.a.E(a,"."))return!0
return B.a.au(a,"/.")!==-1},
dT(a){var s,r,q,p,o,n,m
if(!A.Ga(a))return a
s=A.c([],t.s)
for(r=a.split("/"),q=r.length,p=!1,o=0;o<q;++o){n=r[o]
if(n===".."){m=s.length
if(m!==0){if(0>=m)return A.i(s,-1)
s.pop()
if(s.length===0)B.b.t(s,"")}p=!0}else{p="."===n
if(!p)B.b.t(s,n)}}if(p)B.b.t(s,"")
return B.b.B(s,"/")},
Ee(a,b){var s,r,q,p,o,n
if(!A.Ga(a))return!b?A.G3(a):a
s=A.c([],t.s)
for(r=a.split("/"),q=r.length,p=!1,o=0;o<q;++o){n=r[o]
if(".."===n){if(s.length!==0&&B.b.ga2(s)!==".."){if(0>=s.length)return A.i(s,-1)
s.pop()}else B.b.t(s,"..")
p=!0}else{p="."===n
if(!p)B.b.t(s,n.length===0&&s.length===0?"./":n)}}if(s.length===0)return"./"
if(p)B.b.t(s,"")
if(!b){if(0>=s.length)return A.i(s,0)
B.b.j(s,0,A.G3(s[0]))}return B.b.B(s,"/")},
G3(a){var s,r,q,p=u.v,o=a.length
if(o>=2&&A.G4(a.charCodeAt(0)))for(s=1;s<o;++s){r=a.charCodeAt(s)
if(r===58)return B.a.A(a,0,s)+"%3A"+B.a.N(a,s+1)
if(r<=127){if(!(r<128))return A.i(p,r)
q=(p.charCodeAt(r)&8)===0}else q=!0
if(q)break}return a},
Ks(a,b){if(a.kh("package")&&a.c==null)return A.Gw(b,0,b.length)
return-1},
Kp(a,b){var s,r,q,p,o
for(s=a.length,r=0,q=0;q<2;++q){p=b+q
if(!(p<s))return A.i(a,p)
o=a.charCodeAt(p)
if(48<=o&&o<=57)r=r*16+o-48
else{o|=32
if(97<=o&&o<=102)r=r*16+o-87
else throw A.l(A.ak("Invalid URL encoding",null))}}return r},
Ef(a,b,c,d,e){var s,r,q,p,o=a.length,n=b
for(;;){if(!(n<c)){s=!0
break}if(!(n<o))return A.i(a,n)
r=a.charCodeAt(n)
if(r<=127)q=r===37
else q=!0
if(q){s=!1
break}++n}if(s)if(B.u===d)return B.a.A(a,b,c)
else p=new A.bP(B.a.A(a,b,c))
else{p=A.c([],t._)
for(n=b;n<c;++n){if(!(n<o))return A.i(a,n)
r=a.charCodeAt(n)
if(r>127)throw A.l(A.ak("Illegal percent encoding in URI",null))
if(r===37){if(n+3>o)throw A.l(A.ak("Truncated URI",null))
B.b.t(p,A.Kp(a,n+1))
n+=2}else B.b.t(p,r)}}return d.cl(p)},
G4(a){var s=a|32
return 97<=s&&s<=122},
FB(a,b,c){var s,r,q,p,o,n,m,l,k="Invalid MIME type",j=A.c([b-1],t._)
for(s=a.length,r=b,q=-1,p=null;r<s;++r){p=a.charCodeAt(r)
if(p===44||p===59)break
if(p===47){if(q<0){q=r
continue}throw A.l(A.aD(k,a,r))}}if(q<0&&r>b)throw A.l(A.aD(k,a,r))
while(p!==44){B.b.t(j,r);++r
for(o=-1;r<s;++r){if(!(r>=0))return A.i(a,r)
p=a.charCodeAt(r)
if(p===61){if(o<0)o=r}else if(p===59||p===44)break}if(o>=0)B.b.t(j,o)
else{n=B.b.ga2(j)
if(p!==44||r!==n+7||!B.a.a1(a,"base64",n+1))throw A.l(A.aD("Expecting '='",a,r))
break}}B.b.t(j,r)
m=r+1
if((j.length&1)===1)a=B.aY.ks(a,m,s)
else{l=A.Gb(a,m,s,256,!0,!1)
if(l!=null)a=B.a.bn(a,m,s,l)}return new A.nx(a,j,c)},
Gu(a,b,c,d,e){var s,r,q,p,o,n='\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe3\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x0e\x03\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xea\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\n\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xeb\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\xeb\xeb\xeb\x8b\xeb\xeb\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\xeb\x83\xeb\xeb\x8b\xeb\x8b\xeb\xcd\x8b\xeb\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x92\x83\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\xeb\x8b\xeb\x8b\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xebD\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x12D\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\xe5\xe5\xe5\x05\xe5D\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe8\x8a\xe5\xe5\x05\xe5\x05\xe5\xcd\x05\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x8a\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05f\x05\xe5\x05\xe5\xac\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\xe5\xe5\xe5\x05\xe5D\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\x8a\xe5\xe5\x05\xe5\x05\xe5\xcd\x05\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x8a\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05f\x05\xe5\x05\xe5\xac\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7D\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\xe7\xe7\xe7\xe7\xe7\xe7\xcd\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\xe7\x07\x07\x07\x07\x07\x07\x07\x07\x07\xe7\xe7\xe7\xe7\xe7\xac\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7D\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\xe7\xe7\xe7\xe7\xe7\xe7\xcd\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\x07\x07\x07\x07\x07\x07\x07\x07\x07\x07\xe7\xe7\xe7\xe7\xe7\xac\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\x05\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x10\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x12\n\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\v\n\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xec\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\xec\xec\xec\f\xec\xec\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\xec\xec\xec\xec\f\xec\f\xec\xcd\f\xec\f\f\f\f\f\f\f\f\f\xec\f\f\f\f\f\f\f\f\f\f\xec\f\xec\f\xec\f\xed\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\xed\xed\xed\r\xed\xed\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\xed\xed\xed\xed\r\xed\r\xed\xed\r\xed\r\r\r\r\r\r\r\r\r\xed\r\r\r\r\r\r\r\r\r\r\xed\r\xed\r\xed\r\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xea\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x0f\xea\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe9\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\t\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x11\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xe9\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\v\t\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x13\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\v\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xf5\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\x15\xf5\x15\x15\xf5\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\xf5\xf5\xf5\xf5\xf5\xf5'
for(s=a.length,r=b;r<c;++r){if(!(r<s))return A.i(a,r)
q=a.charCodeAt(r)^96
if(q>95)q=31
p=d*96+q
if(!(p<2112))return A.i(n,p)
o=n.charCodeAt(p)
d=o&31
B.b.j(e,o>>>5,r)}return d},
FV(a){if(a.b===7&&B.a.E(a.a,"package")&&a.c<=0)return A.Gw(a.a,a.e,a.f)
return-1},
Gw(a,b,c){var s,r,q,p
for(s=a.length,r=b,q=0;r<c;++r){if(!(r>=0&&r<s))return A.i(a,r)
p=a.charCodeAt(r)
if(p===47)return q!==0?r:-1
if(p===37||p===58)return-1
q|=p^46}return-1},
KG(a,b,c){var s,r,q,p,o,n,m,l
for(s=a.length,r=b.length,q=0,p=0;p<s;++p){o=c+p
if(!(o<r))return A.i(b,o)
n=b.charCodeAt(o)
m=a.charCodeAt(p)^n
if(m!==0){if(m===32){l=n|m
if(97<=l&&l<=122){q=32
continue}}return-1}}return q},
i5:function i5(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
b_:function b_(a,b,c){this.a=a
this.b=b
this.c=c},
c4:function c4(a){this.a=a},
vP:function vP(){},
an:function an(){},
hT:function hT(a){this.a=a},
cL:function cL(){},
bN:function bN(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
en:function en(a,b,c,d,e,f){var _=this
_.e=a
_.f=b
_.a=c
_.b=d
_.c=e
_.d=f},
ii:function ii(a,b,c,d,e){var _=this
_.f=a
_.a=b
_.b=c
_.c=d
_.d=e},
fN:function fN(a){this.a=a},
j7:function j7(a){this.a=a},
cI:function cI(a){this.a=a},
i3:function i3(a){this.a=a},
iG:function iG(){},
fI:function fI(){},
jA:function jA(a){this.a=a},
bj:function bj(a,b,c){this.a=a
this.b=b
this.c=c},
p:function p(){},
V:function V(a,b,c){this.a=a
this.b=b
this.$ti=c},
ao:function ao(){},
F:function F(){},
jW:function jW(){},
nl:function nl(){this.b=this.a=0},
au:function au(a){this.a=a},
nz:function nz(a){this.a=a},
hA:function hA(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.y=_.x=_.w=$},
nx:function nx(a,b,c){this.a=a
this.b=b
this.c=c},
bJ:function bJ(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=null},
jn:function jn(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.y=_.x=_.w=$},
iE:function iE(a){this.a=a},
bg(a){var s
if(typeof a=="function")throw A.l(A.ak("Attempting to rewrap a JS function.",null))
s=function(b,c){return function(d){return b(c,d,arguments.length)}}(A.KD,a)
s[$.kd()]=a
return s},
KC(a){return t.c.a(a).$0()},
KD(a,b,c){t.c.a(a)
if(A.I(c)>=1)return a.$1(b)
return a.$0()},
KE(a,b,c,d,e){t.c.a(a)
A.I(e)
if(e>=3)return a.$3(b,c,d)
if(e===2)return a.$2(b,c)
if(e===1)return a.$1(b)
return a.$0()},
Gp(a){return a==null||A.dV(a)||typeof a=="number"||typeof a=="string"||t.jx.b(a)||t.ev.b(a)||t.nn.b(a)||t.m6.b(a)||t.hM.b(a)||t.jK.b(a)||t.mC.b(a)||t.pk.b(a)||t.kI.b(a)||t.lo.b(a)||t.fW.b(a)},
Db(a){if(A.Gp(a))return a
return new A.Dc(new A.h5(t.mp)).$1(a)},
eU(a,b,c){return c.a(a[b])},
KF(a,b,c,d){return d.a(a[b](c))},
de(a,b){var s=new A.Z($.W,b.i("Z<0>")),r=new A.aH(s,b.i("aH<0>"))
a.then(A.dW(new A.Dh(r,b),1),A.dW(new A.Di(r),1))
return s},
Dc:function Dc(a){this.a=a},
Dh:function Dh(a,b){this.a=a
this.b=b},
Di:function Di(a){this.a=a},
a_:function a_(){},
lV:function lV(a){this.a=a},
lW:function lW(a){this.a=a},
lX:function lX(a,b){this.a=a
this.b=b},
lY:function lY(a){this.a=a},
iN:function iN(a,b){this.a=a
this.b=b},
hW:function hW(){},
f0:function f0(){},
lN:function lN(){},
lO:function lO(){},
lP:function lP(){},
Gy(a,b){var s
if(t.m.b(a)&&"AbortError"===A.n(a.name))return new A.iN("Request aborted by `abortTrigger`",b)
if(!(a instanceof A.dl)){s=J.bo(a)
a=new A.dl(B.a.E(s,"TypeError: ")?B.a.N(s,11):s,b)}return a},
Gs(a,b,c){A.F5(A.Gy(a,c),b)},
KA(a,b,c){return new A.hb(new A.BL(a,b,c),t.e6)},
eP(a,b,c,d){return A.Lq(a,b,c,d)},
Lq(a1,a2,a3,a4){var s=0,r=A.w(t.H),q,p=2,o=[],n=[],m,l,k,j,i,h,g,f,e,d,c,b,a,a0
var $async$eP=A.x(function(a5,a6){if(a5===1){o.push(a6)
s=p}for(;;)switch(s){case 0:p=3
i={}
h=A.L(a2.body)
m=h==null?null:A.m(h.getReader())
s=m==null?6:7
break
case 6:s=8
return A.h(a3.d9(),$async$eP)
case 8:n=[1]
s=4
break
case 7:i.a=null
i.b=i.c=!1
a3.skA(new A.Cg(i))
a3.sku(new A.Ch(i,a4,m,a1))
h=t.hD,g=a3.$ti.c,f=t.m,e=t.cU,d=t.ou
case 9:l=null
p=12
s=15
return A.h(A.de(A.m(m.read()),f),$async$eP)
case 15:l=a6
p=3
s=14
break
case 12:p=11
a0=o.pop()
k=A.ae(a0)
j=A.b4(a0)
s=!i.c?16:17
break
case 16:i.b=!0
h=A.Gy(k,a1)
g=t.fw.a(j)
f=a3.b
if(f>=4)A.X(a3.cV())
if((f&1)!==0){f=a3.gce()
f.ix(h,g==null?B.S:g)}s=18
return A.h(a3.d9(),$async$eP)
case 18:case 17:s=10
break
s=14
break
case 11:s=3
break
case 14:if(A.ac(l.done)){a3.jP()
s=10
break}else{b=l.value
b.toString
b=g.a(h.a(b))
a=a3.b
if(a>=4)A.X(a3.cV())
if((a&1)!==0)a3.gce().iz(b)}b=a3.b
s=((b&1)!==0?(a3.gce().e&4)!==0:(b&2)===0)?19:20
break
case 19:b=i.a
s=21
return A.h((b==null?i.a=new A.aH(new A.Z($.W,e),d):b).a,$async$eP)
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
case 5:case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$eP,r)},
ne:function ne(a,b){this.a=a
this.b=b},
hX:function hX(a){this.c=a},
lQ:function lQ(a){this.a=a},
BL:function BL(a,b,c){this.a=a
this.b=b
this.c=c},
Cg:function Cg(a){this.a=a},
Ch:function Ch(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
e2:function e2(a){this.a=a},
lU:function lU(a){this.a=a},
HR(a,b){return new A.dl(a,b)},
dl:function dl(a,b){this.a=a
this.b=b},
Iu(a,b){var s=new Uint8Array(0),r=$.H3()
if(!r.b.test(a))A.X(A.hR(a,"method","Not a valid method"))
r=t.N
return new A.iM(B.u,s,a,b,A.eg(new A.lN(),new A.lO(),r,r))},
iM:function iM(a,b,c,d,e){var _=this
_.x=a
_.y=b
_.a=c
_.b=d
_.r=e
_.w=!1},
nf(a){var s=0,r=A.w(t.cD),q,p,o,n,m,l,k,j
var $async$nf=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:s=3
return A.h(a.w.hB(),$async$nf)
case 3:p=c
o=a.b
n=a.a
m=a.e
l=a.c
k=A.EF(p)
j=p.length
k=new A.iO(k,n,o,l,j,m,!1,!0)
k.f5(o,j,m,!1,!0,l,n)
q=k
s=1
break
case 1:return A.u(q,r)}})
return A.v($async$nf,r)},
KH(a){var s=a.h(0,"content-type")
if(s!=null)return A.Fh(s)
return A.n_("application","octet-stream",null)},
iO:function iO(a,b,c,d,e,f,g,h){var _=this
_.w=a
_.a=b
_.b=c
_.c=d
_.d=e
_.e=f
_.f=g
_.r=h},
fJ:function fJ(){},
j0:function j0(a,b,c,d,e,f,g,h){var _=this
_.w=a
_.a=b
_.b=c
_.c=d
_.d=e
_.e=f
_.f=g
_.r=h},
HQ(a){return A.n(a).toLowerCase()},
f3:function f3(a,b,c){this.a=a
this.c=b
this.$ti=c},
Fh(a){return A.MI("media type",a,new A.n0(a),t.br)},
n_(a,b,c){var s=t.N
if(c==null)s=A.r(s,s)
else{s=new A.f3(A.LL(),A.r(s,t.gc),t.kj)
s.u(0,c)}return new A.eh(a.toLowerCase(),b.toLowerCase(),new A.dH(s,t.ph))},
eh:function eh(a,b,c){this.a=a
this.b=b
this.c=c},
n0:function n0(a){this.a=a},
n2:function n2(a){this.a=a},
n1:function n1(){},
M6(a){var s
a.hg($.Hr(),"quoted string")
s=a.geH().h(0,0)
return A.ED(B.a.A(s,1,s.length-1),$.Hq(),t.jt.a(t.po.a(new A.CU())),null)},
CU:function CU(){},
f6:function f6(a,b,c,d){var _=this
_.c=$
_.d=a
_.a$=b
_.b$=c
_.c$=d},
jk:function jk(){},
I3(a,b,c){var s=new A.id(b,c)
s.ip(a,b,c)
return s},
lL(a,b,c){if(c==null){if(!A.ac(a.hasAttribute(b)))return
a.removeAttribute(b)}else{if(A.a5(a.getAttribute(b))===c)return
a.setAttribute(b,c)}},
bD:function bD(){},
i9:function i9(a,b,c){var _=this
_.d=$
_.e=null
_.d$=a
_.w$=b
_.x$=c
_.c=_.b=_.a=null},
m6:function m6(a){this.a=a},
m7:function m7(){},
m8:function m8(a,b,c){this.a=a
this.b=b
this.c=c},
ib:function ib(){var _=this
_.d=$
_.c=_.b=_.a=null},
m9:function m9(){},
bR:function bR(a,b,c,d){var _=this
_.d=a
_.e=!1
_.d$=b
_.w$=c
_.x$=d
_.c=_.b=_.a=null},
iP:function iP(a,b,c,d){var _=this
_.d=a
_.d$=b
_.w$=c
_.x$=d
_.c=_.b=_.a=null},
cy:function cy(){},
cu:function cu(){},
id:function id(a,b){this.a=a
this.b=b
this.c=null},
mf:function mf(a){this.a=a},
jt:function jt(){},
ju:function ju(){},
jv:function jv(){},
jw:function jw(){},
jR:function jR(){},
jS:function jS(){},
Ll(a){var s,r,q=a.CW
if(q==null)s=null
else{q=q.e$
q.toString
s=q}while(s instanceof A.bD){r=s.gaH()
q=r instanceof $.DB()
if(q)return r
s=s.a}return null},
Lm(a,b){var s,r
if(b!=null){s=A.m(A.m(v.G.document).createRange())
s.selectNodeContents(b)
return A.iD(A.m(A.m(s.createContextualFragment(a)).childNodes))}r=A.m(A.m(v.G.document).createElement("template"))
r.innerHTML=a
return A.iD(A.m(A.m(r.content).childNodes))},
fA:function fA(a,b){this.c=a
this.a=b},
hj:function hj(a,b){this.b=a
this.a=b},
jQ:function jQ(a,b,c,d,e,f){var _=this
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
jx:function jx(a){var _=this
_.d=a
_.c=_.b=_.a=null},
ou:function ou(){},
jl:function jl(a){this.a=a},
k0:function k0(){},
ob:function ob(){},
Fi(a){if(a==1/0||a==-1/0)return B.e.n(a).toLowerCase()
return B.e.aY(a)===a?B.e.n(B.e.al(a)):B.e.n(a)},
hu:function hu(){},
vO:function vO(a,b){this.a=a
this.b=b},
B_:function B_(a,b){this.a=a
this.b=b},
KP(a,b){var s=t.N
return a.kn(0,new A.BU(b),s,s)},
j2:function j2(){},
j3:function j3(){},
jX:function jX(){},
BU:function BU(a){this.a=a},
jY:function jY(){},
hQ:function hQ(){},
jg:function jg(){},
fF:function fF(a,b){this.a=a
this.b=b},
iR:function iR(){},
nh:function nh(a,b){this.a=a
this.b=b},
K9(a){var s=A.ig(t.R),r=($.ba+1)%16777215
$.ba=r
return new A.hm(null,!1,!1,s,r,a,B.L)},
m2(a,b){if(A.bL(a)!==A.bL(b)||!J.j(a.a,b.a))return!1
if(a instanceof A.dp&&a.b!==t.x.a(b).b)return!1
return!0},
I1(a,b){var s,r=t.R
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
JG(a){a.ck()
a.bp(A.Et())},
hY:function hY(a,b){var _=this
_.a=a
_.c=_.b=!1
_.d=b
_.e=null},
lR:function lR(a,b){this.a=a
this.b=b},
f1:function f1(){},
dp:function dp(a,b,c,d,e,f,g){var _=this
_.b=a
_.d=b
_.e=c
_.f=d
_.r=e
_.w=f
_.a=g},
i8:function i8(a,b,c,d,e,f,g){var _=this
_.ry=_.aU=null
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
es:function es(a,b){this.b=a
this.a=b},
j6:function j6(a,b,c,d,e,f){var _=this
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
dv:function dv(a,b){this.b=a
this.a=b},
jD:function jD(a,b,c,d,e,f,g){var _=this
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
hl:function hl(a,b,c){this.b=a
this.c=b
this.a=c},
hm:function hm(a,b,c,d,e,f,g){var _=this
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
eC:function eC(a,b){this.a=a
this.b=b},
P:function P(){},
mb:function mb(a){this.a=a},
mc:function mc(){},
md:function md(a){this.a=a},
me:function me(a,b){this.a=a
this.b=b},
ma:function ma(){},
cW:function cW(a,b){this.a=null
this.b=a
this.c=b},
jI:function jI(a){this.a=a},
yL:function yL(a){this.a=a},
ec:function ec(){},
iv:function iv(){},
bw:function bw(a,b){this.a=a
this.$ti=b},
fm:function fm(){},
fs:function fs(){},
ei:function ei(){},
ef:function ef(){},
bv:function bv(){},
cJ:function cJ(){},
be:function be(){},
iY:function iY(a,b,c,d){var _=this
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
eq:function eq(){},
iZ:function iZ(a,b,c){var _=this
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
Gq(a){return a},
Gz(a,b){var s,r,q,p,o,n,m,l
for(s=b.length,r=1;r<s;++r){if(b[r]==null||b[r-1]!=null)continue
for(;s>=1;s=q){q=s-1
if(b[q]!=null)break}p=new A.au("")
o=a+"("
p.a=o
n=A.D(b)
m=n.i("dD<1>")
l=new A.dD(b,0,s,m)
l.is(b,0,s,n.c)
m=o+new A.U(l,m.i("b(Q.E)").a(new A.Cs()),m.i("U<Q.E,b>")).B(0,", ")
p.a=m
p.a=m+("): part "+(r-1)+" was null, but part "+r+" was not.")
throw A.l(A.ak(p.n(0),null))}},
m3:function m3(a){this.a=a},
m4:function m4(){},
m5:function m5(){},
Cs:function Cs(){},
e8:function e8(){},
iH(a,b){var s,r,q,p,o,n,m=b.hS(a)
b.bj(a)
if(m!=null)a=B.a.N(a,m.length)
s=t.s
r=A.c([],s)
q=A.c([],s)
s=a.length
if(s!==0){if(0>=s)return A.i(a,0)
p=b.b5(a.charCodeAt(0))}else p=!1
if(p){if(0>=s)return A.i(a,0)
B.b.t(q,a[0])
o=1}else{B.b.t(q,"")
o=0}for(n=o;n<s;++n)if(b.b5(a.charCodeAt(n))){B.b.t(r,B.a.A(a,o,n))
B.b.t(q,a[n])
o=n+1}if(o<s){B.b.t(r,B.a.N(a,o))
B.b.t(q,"")}return new A.n7(b,m,r,q)},
n7:function n7(a,b,c,d){var _=this
_.a=a
_.b=b
_.d=c
_.e=d},
Fk(a){return new A.iI(a)},
iI:function iI(a){this.a=a},
IC(){var s,r,q,p,o,n,m,l,k=null
if(A.ny().gav()!=="file")return $.hM()
if(!B.a.aG(A.ny().gaM(),"/"))return $.hM()
s=A.G9(k,0,0)
r=A.G6(k,0,0,!1)
q=A.G8(k,0,0,k)
p=A.G5(k,0,0)
o=A.Bv(k,"")
if(r==null)if(s.length===0)n=o!=null
else n=!0
else n=!1
if(n)r=""
n=r==null
m=!n
l=A.G7("a/b",0,3,k,"",m)
if(n&&!B.a.E(l,"/"))l=A.Ee(l,m)
else l=A.dT(l)
if(A.hB("",s,n&&B.a.E(l,"//")?"":r,o,l,q,p).eW()==="a\\b")return $.ke()
return $.H6()},
nq:function nq(){},
iK:function iK(a,b,c){this.d=a
this.e=b
this.f=c},
jc:function jc(a,b,c,d){var _=this
_.d=a
_.e=b
_.f=c
_.r=d},
je:function je(a,b,c,d){var _=this
_.d=a
_.e=b
_.f=c
_.r=d},
DM(a,b){if(b<0)A.X(A.aX("Offset may not be negative, was "+b+"."))
else if(b>a.c.length)A.X(A.aX("Offset "+b+u.s+a.gl(0)+"."))
return new A.ie(a,b)},
nj:function nj(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=null},
ie:function ie(a,b){this.a=a
this.b=b},
eD:function eD(a,b,c){this.a=a
this.b=b
this.c=c},
I4(a,b){var s=A.I5(A.c([A.JC(a,!0)],t.g7)),r=new A.mF(b).$0(),q=B.e.n(B.b.ga2(s).b+1),p=A.I6(s)?0:3,o=A.D(s)
return new A.ml(s,r,null,1+Math.max(q.length,p),new A.U(s,o.i("d(1)").a(new A.mn()),o.i("U<1,d>")).bT(0,B.aX),!A.Ml(new A.U(s,o.i("F?(1)").a(new A.mo()),o.i("U<1,F?>"))),new A.au(""))},
I6(a){var s,r,q
for(s=0;s<a.length-1;){r=a[s];++s
q=a[s]
if(r.b+1!==q.b&&J.j(r.c,q.c))return!1}return!0},
I5(a){var s,r,q=A.Md(a,new A.mq(),t.C,t.K)
for(s=A.z(q),r=new A.bT(q,q.r,q.e,s.i("bT<2>"));r.m();)J.ER(r.d,new A.mr())
s=s.i("aG<1,2>")
r=s.i("dt<p.E,bz>")
s=A.R(new A.dt(new A.aG(q,s),s.i("p<bz>(p.E)").a(new A.ms()),r),r.i("p.E"))
return s},
JC(a,b){var s=new A.yK(a).$0()
return new A.aM(s,!0,null)},
JE(a){var s,r,q,p,o,n,m=a.gam()
if(!B.a.q(m,"\r\n"))return a
s=a.gJ().gaf()
for(r=m.length-1,q=0;q<r;++q)if(m.charCodeAt(q)===13&&m.charCodeAt(q+1)===10)--s
r=a.gK()
p=a.gZ()
o=a.gJ().ga3()
p=A.iU(s,a.gJ().gad(),o,p)
o=A.a7(m,"\r\n","\n")
n=a.gaE()
return A.nk(r,p,o,A.a7(n,"\r\n","\n"))},
JF(a){var s,r,q,p,o,n,m
if(!B.a.aG(a.gaE(),"\n"))return a
if(B.a.aG(a.gam(),"\n\n"))return a
s=B.a.A(a.gaE(),0,a.gaE().length-1)
r=a.gam()
q=a.gK()
p=a.gJ()
if(B.a.aG(a.gam(),"\n")){o=A.CZ(a.gaE(),a.gam(),a.gK().gad())
o.toString
o=o+a.gK().gad()+a.gl(a)===a.gaE().length}else o=!1
if(o){r=B.a.A(a.gam(),0,a.gam().length-1)
if(r.length===0)p=q
else{o=a.gJ().gaf()
n=a.gZ()
m=a.gJ().ga3()
p=A.iU(o-1,A.FR(s),m-1,n)
q=a.gK().gaf()===a.gJ().gaf()?p:a.gK()}}return A.nk(q,p,r,s)},
JD(a){var s,r,q,p,o
if(a.gJ().gad()!==0)return a
if(a.gJ().ga3()===a.gK().ga3())return a
s=B.a.A(a.gam(),0,a.gam().length-1)
r=a.gK()
q=a.gJ().gaf()
p=a.gZ()
o=a.gJ().ga3()
p=A.iU(q-1,s.length-B.a.cv(s,"\n")-1,o-1,p)
return A.nk(r,p,s,B.a.aG(a.gaE(),"\n")?B.a.A(a.gaE(),0,a.gaE().length-1):a.gaE())},
FR(a){var s,r=a.length
if(r===0)return 0
else{s=r-1
if(!(s>=0))return A.i(a,s)
if(a.charCodeAt(s)===10)return r===1?0:r-B.a.dw(a,"\n",r-2)-1
else return r-B.a.cv(a,"\n")-1}},
ml:function ml(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
mF:function mF(a){this.a=a},
mn:function mn(){},
mm:function mm(){},
mo:function mo(){},
mq:function mq(){},
mr:function mr(){},
ms:function ms(){},
mp:function mp(a){this.a=a},
mG:function mG(){},
mt:function mt(a){this.a=a},
mA:function mA(a,b,c){this.a=a
this.b=b
this.c=c},
mB:function mB(a,b){this.a=a
this.b=b},
mC:function mC(a){this.a=a},
mD:function mD(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
my:function my(a,b){this.a=a
this.b=b},
mz:function mz(a,b){this.a=a
this.b=b},
mu:function mu(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
mv:function mv(a,b,c){this.a=a
this.b=b
this.c=c},
mw:function mw(a,b,c){this.a=a
this.b=b
this.c=c},
mx:function mx(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
mE:function mE(a,b,c){this.a=a
this.b=b
this.c=c},
aM:function aM(a,b,c){this.a=a
this.b=b
this.c=c},
yK:function yK(a){this.a=a},
bz:function bz(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
iU(a,b,c,d){if(a<0)A.X(A.aX("Offset may not be negative, was "+a+"."))
else if(c<0)A.X(A.aX("Line may not be negative, was "+c+"."))
else if(b<0)A.X(A.aX("Column may not be negative, was "+b+"."))
return new A.bX(d,a,c,b)},
bX:function bX(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
iV:function iV(){},
iW:function iW(){},
Iy(a,b,c){return new A.eo(c,a,b)},
iX:function iX(){},
eo:function eo(a,b,c){this.c=a
this.a=b
this.b=c},
ep:function ep(){},
nk(a,b,c,d){var s=new A.cH(d,a,b,c)
s.ir(a,b,c)
if(!B.a.q(d,c))A.X(A.ak('The context line "'+d+'" must contain "'+c+'".',null))
if(A.CZ(d,c,a.gad())==null)A.X(A.ak('The span text "'+c+'" must start at column '+(a.gad()+1)+' in a line within "'+d+'".',null))
return s},
cH:function cH(a,b,c,d){var _=this
_.d=a
_.a=b
_.b=c
_.c=d},
j1:function j1(a,b,c){this.c=a
this.a=b
this.b=c},
np:function np(a,b){var _=this
_.a=a
_.b=b
_.c=0
_.e=_.d=null},
FM(a,b,c,d,e){var s=A.LE(new A.vQ(c),t.m)
s=s==null?null:A.bg(s)
if(s!=null)a.addEventListener(b,s,!1)
return new A.h_(a,b,s,!1,e.i("h_<0>"))},
LE(a,b){var s=$.W
if(s===B.r)return a
return s.ha(a,b)},
DK:function DK(a,b){this.a=a
this.$ti=b},
fZ:function fZ(){},
jy:function jy(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.$ti=d},
h_:function h_(a,b,c,d,e){var _=this
_.b=a
_.c=b
_.d=c
_.e=d
_.$ti=e},
vQ:function vQ(a){this.a=a},
Fu(a){var s,r,q=t.N
q=A.r(q,q)
s=t.Y.a(a.h(0,"filter"))
s=(s==null?B.R:s).gae()
s=s.gD(s)
while(s.m()){r=s.gp()
q.j(0,A.a(r.a),A.a(r.b))}s=A.G(a.h(0,"sort"))
r=a.h(0,"search")
return new A.fD(q,s,A.a(r==null?"":r))},
DI(a,b){var s=t.t,r=t.N,q=t.S,p=t.bP
return new A.hP(a,b,B.aJ,B.K,A.c([],s),new A.fD(A.r(r,r),A.c([],s),""),A.r(q,t.gv),A.c7(q),A.r(r,t.z),B.K,A.r(r,t.u),A.r(r,q),A.c7(q),B.K,B.K,A.r(p,r),A.r(p,t.P),B.bG,B.O,B.bH,A.c([],t.kU),A.c([],t.f7),A.c([],t.n7),A.mj(null,t.H),A.r(r,t.q))},
kw(a){var s,r,q,p
if(!A.cS(a)||a===0)return""
s=a*1000
if(s<-864e13||s>864e13)A.X(A.ap(s,-864e13,864e13,"millisecondsSinceEpoch",null))
r=new A.b_(s,0,!1)
q=new A.b_(Date.now(),0,!1)
p=""+A.DV(r)+":"+B.a.bm(""+A.DW(r),2,"0")
return A.bH(r)===A.bH(q)&&A.cB(r)===A.cB(q)&&A.fz(r)===A.fz(q)?p:""+A.fz(r)+"."+A.cB(r)+". "+p},
bp(a){var s,r,q,p=A.a(a==null?"":a)
if(p==="run")return"Mappe rechnen"
if(p==="recalculate")return"Neu berechnen"
for(s=B.c0.gae(),s=s.gD(s);s.m();){r=s.gp()
q=r.a
if(B.a.E(p,q))return r.b+B.a.N(p,q.length)}return p},
EU(a5,a6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=null,d=B.a.v(a6),c=t.gm,b=A.c([],c),a=a5.c.b===B.i&&a5.ap==null?a5.gO():e,a0=A.c([],t.s),a1=a==null,a2=A.G(a1?e:a.h(0,"columns")),a3=a2.length,a4=0
for(;a4<a2.length;a2.length===a3||(0,A.o)(a2),++a4)a0.push(A.n(a2[a4].h(0,"name")))
s=new A.lC(a0)
if(!a1&&!J.j(a.h(0,"kind"),"cells")){r=A.q("^(?:filter\\w*|nur)\\s+(.+?)\\s*(<=|>=|!=|=|<|>|enth\xe4lt)\\s*(.+)$",!1,!1,!1).Y(d)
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
B.b.t(b,new A.av("Filtern: "+q+" "+A.a(p)+" "+A.a(a0[3]),"Zeilen",new A.lw(a2,a5,r)))}}o=A.q("^such\\w*\\s+(.+)$",!1,!1,!1).Y(d)
if(o!=null){a0=o.b
if(1>=a0.length)return A.i(a0,1)
B.b.t(b,new A.av("Suchen: "+A.a(a0[1]),"Zeilen",new A.lx(a5,o)))}n=A.q("^([\\p{L}_][\\p{L}\\p{N}_]*)\\s*=\\s*(.+)$",!0,!1,!0).Y(d)
if(n!=null){a0=n.b
if(1>=a0.length)return A.i(a0,1)
a2=a0[1]
a2.toString
m=s.$1(a2)
a2=a0.length
if(m==null){if(1>=a2)return A.i(a0,1)
a3=a0[1]
if(2>=a2)return A.i(a0,2)
a0=new A.av("Neue Spalte: "+A.a(a3)+" = "+A.a(a0[2]),"berechnet",new A.ly(a5,d))}else{if(2>=a2)return A.i(a0,2)
a0=new A.av("Formel f\xfcr "+m+": = "+A.a(a0[2]),"Spalte",new A.lz(a5,m,n))}B.b.t(b,a0)}}l=A.c([],c)
k=new A.lJ(new A.lI(l))
o=a5.gbX()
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
B.b.t(l,new A.av("Gehe zu "+i.f,a2,a1))}}c=B.a.aC(d.toLowerCase(),A.q("[^\\p{L}\\p{N}]+",!0,!1,!0))
a0=A.D(c)
a1=a0.i("y<1>")
h=A.R(new A.y(c,a0.i("A(1)").a(new A.lA()),a1),a1.i("p.E"))
g=new A.lE(d,h)
c=A.c([],t.n8)
for(a0=l.length,a4=0;a4<l.length;l.length===a0||(0,A.o)(l),++a4){m=l[a4]
f=g.$1(m.a)
if(A.cS(f))c.push(new A.C(f,m))}a0=A.c([],t.jb)
for(c=A.aQ(c,0,t.hP),a1=J.Y(c.a),a2=c.b,c=new A.a6(a1,a2,A.z(c).i("a6<1>"));c.m();){a3=c.c
a3=a3>=0?new A.C(a2+a3,a1.gp()):A.X(A.af())
r=a3.b
a0.push(new A.av(r.a,a3.a,r.b))}B.b.aI(a0,new A.lB())
c=A.R(b,t.c4)
for(a1=a0.length,a4=0;a4<a0.length;a0.length===a1||(0,A.o)(a0),++a4)c.push(a0[a4].c)
return A.ah(c,0,A.aF(10,"count",t.S),A.D(c).c).b8(0)},
HE(a){return new A.as(null,null,null,!0,"k",new A.kQ(a),"",new A.kR(a),"Befehl \u2026 (Strg/\u2318 K)","Tippen, was geschehen soll: \xbbsortieren menge\xab, \xbbfilter region = nord\xab, \xbbgruppieren region\xab, \xbbbetrag = menge*preis\xab, \xbbsuche m\xfcller\xab, der Name einer Tabelle, eines Knopfs \u2026",!1,!1,!0)},
HM(a,b,c,d,e){var s,r,q=a.k3
if(!B.a.E(B.a.bo(c),"=")){s=A.q("^\\(?pl\\.",!0,!1,!1)
r=B.a.bo(c)
s=s.b.test(r)}else s=!0
if(!s||B.a.v(c)===B.a.v(e)){if(q==null)return
s=a.p2
if(s!=null)s.bg()
a.sbY(null)
a.k3=null
return a.I()}s=a.c.c
s.toString
a.k3=new A.eK([d,s,b,c])
if((q==null?null:q.a[3])===c)return
A.ET(a)
a.I()},
ET(a){var s=a.p2
if(s!=null)s.bg()
a.p2=A.Fx(B.b9,new A.lr(a))},
HI(a,b,c){var s=A.q("^=?\\s*\\(?pl\\.",!0,!1,!1),r=B.a.bo(c)
if(s.b.test(r))return'pl.col("'+b+'")'
s=!1
if(!a.gR()||A.bY(a,a.c.c)){r=A.q("^[A-Za-z_][A-Za-z0-9_]*$",!0,!1,!1)
if(r.b.test(b)){s=A.q("^[A-Za-z]{1,3}\\d+$",!0,!1,!1)
s=!s.b.test(b)}}return s?b:"[@["+b+"]]"},
ES(a,b){var s=a.p2
if(s!=null)s.bg()
a.sbY(null)
a.k3=null
a.ok=new A.eI(b.length,++a.p1,b)
a.I()},
HL(a,b,c){var s,r,q,p,o,n,m,l,k
if(b==null)return B.aF
s=A.c([],t.fR)
for(r=c.length,q=0;q<c.length;c.length===r||(0,A.o)(c),++q){p=c[q]
o=A.q("(?<![\\p{L}\\p{N}_])"+A.Ez(p)+"(?![\\p{L}\\p{N}_])",!0,!1,!0).Y(b)
n=o==null?null:o.b.index
if(n!=null)B.b.t(s,new A.C(n,p))}B.b.aI(s,new A.lq())
r=A.r(t.N,t.S)
for(o=A.aQ(s,0,t.bP),m=J.Y(o.a),l=o.b,o=new A.a6(m,l,A.z(o).i("a6<1>"));o.m();){k=o.c
k=k>=0?new A.C(l+k,m.gp()):A.X(A.af())
r.j(0,k.b.b,B.e.ao(k.a,6))}return r},
HJ(a,b){var s,r,q,p,o,n,m,l,k=null,j=a.k3
j.toString
s=a.k4
r=s==null?k:s.a
s=r===j.a[3]?s:k
r=s==null
q=k
if(!r){p=s.b
if(!(p==null)){o=A.z(p).i("bU<2>")
o=A.j4(new A.bU(p,o),6,o.i("p.E"))
p=A.z(o)
p=A.fq(o,p.i("b(p.E)").a(A.MH()),p.i("p.E"),t.N)
p=A.R(p,A.z(p).i("p.E"))
q=p}}p=A.c([B.dx],t.T)
if(r)p.push(B.eH)
else{o=s.c
if(o!=null){n=A.kb(o)
m=B.b.gC(B.a.aC(n,A.q("(?<=[.;:])\\s",!0,!1,!1)))
l=m.length
if(l<=90)n=l<n.length?m+" \u2026":m
else n=B.a.kT(B.a.A(m,0,90))+" \u2026"
p.push(new A.k("So nicht: "+n,B.p,A.kb(o),k))}else if(q==null)p.push(B.e8)
else{if(q.length===0)o="keine Zeilen"
else{o=B.b.B(q," \xb7 ")
o+=s.b.a>6?" \u2026":""}p.push(new A.k(o,B.U,u.m,k))}}p.push(new A.f("take",k,k,B.d,k,"\u2713 \xdcbernehmen",(r?k:s.c)!=null?k:new A.l9(a,j),"Enter",!1,!1,k,k,B.c))
p.push(new A.f("discard",k,k,B.d,k,"\u2715 Verwerfen",new A.la(a,b),"Esc",!1,!1,k,k,B.c))
return p},
dh(a,b){return a.k(new A.kz(a,b))},
co(a){return A.HG(a)},
HG(a){var s=0,r=A.w(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g
var $async$co=A.x(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:s=3
return A.h(A.h6(a),$async$co)
case 3:s=4
return A.h(A.hi(a),$async$co)
case 4:s=5
return A.h(A.AL(a),$async$co)
case 5:n=a.fr
l=a.gO()
if(a.p3!=="card"||n==null||l==null||J.j(l.h(0,"kind"),"cells")||!B.b.aL(A.G(l.h(0,"columns")),new A.l7(n))){a.sem(null)
s=1
break}k=A.Fu(a.Q.gf_())
k.a.U(0,n)
m=k
p=7
j=a.p4
j=j==null?null:j.h(0,"column")
if(!J.j(j,n))a.dh=""
j=a.c
g=a
s=10
return A.h(a.a.$2("profile",A.e(["store",j.a,"region",j.c,"column",n,"view",m.gbb(),"most",50],t.N,t.z)),$async$co)
case 10:g.sem(c)
p=2
s=9
break
case 7:p=6
h=o.pop()
a.sem(null)
s=9
break
case 6:s=2
break
case 9:case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$co,r)},
HD(b5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=null,b0="value",b1="kind",b2="number",b3=b5.p4,b4=b5.fr
if(b3==null||b4==null||!J.j(b3.h(0,"column"),b4))return B.bi
s=b5.Q.a.h(0,b4)
r=B.a.v(s==null?"":s)
q=A.GR(r)
if(q==null)if(r.toLowerCase()==="leer"){s=A.c([null],t.o)
q=s}else{s=B.a.E(r,"=")&&!B.a.E(r,"==")?A.c([B.a.v(B.a.N(r,1))],t.o):a9
q=s}p=new A.kM(q,new A.kL(),r,b5,b4)
o=A.G(b3.h(0,"top"))
n=A.G(b3.h(0,"bins"))
s=t.P
m=A.R(o,s)
B.b.u(m,n)
l=B.b.az(m,0,new A.kD(),t.n)
k=A.I(b3.h(0,"empty"))
j=A.I(b3.h(0,"distinct"))
m=b5.gO()
m=A.G(m==null?a9:m.h(0,"columns"))
i=A.D(m)
h=A.T(new A.y(m,i.i("A(1)").a(new A.kE(b4)),i.i("y<1>")),s)
m=h==null
g=m?a9:h.h(0,"polars")
if(g==null)g=m?a9:h.h(0,"dtype")
f=A.k4(g)
if(f!=null){m=t.N
i=t.z
e=A.r(m,i)
for(d=o.length,c=0;c<o.length;o.length===d||(0,A.o)(o),++c){b=o[c]
e.j(0,A.a(b.h(0,b0)),b.h(0,"n"))}B.b.aa(o)
d=A.c([],t.t)
for(a=f.length,c=0;c<f.length;f.length===a||(0,A.o)(f),++c){b=f[c]
a0=e.h(0,b)
d.push(A.e(["value",b,"n",a0==null?0:a0],m,i))}B.b.u(o,d)}a1=B.a.v(b5.dh).toLowerCase()
m=a1.length===0
i=!m
if(i)B.b.kR(o,new A.kF(a1))
a2=m?A.ah(o,0,A.aF(12,"count",t.S),A.D(o).c).b8(0):o
e=A.c([new A.k(b4,B.m,a9,a9)],t.T)
if(A.dZ(g).length!==0)e.push(new A.k(A.dZ(g),B.h,a9,a9))
if(o.length>6||i)e.push(new A.as(a9,a9,a9,!1,a9,a9,b5.dh,new A.kG(b5),"Werte suchen \u2026",a9,!1,!1,!1))
if(q!=null)e.push(new A.f("all.values",a9,a9,B.d,a9,"(Alle ausw\xe4hlen)",new A.kH(b5,b4),"Alle Werte zeigen",!1,!1,a9,a9,B.c))
i=A.a(b3.h(0,"count"))
d=k===0?"":" \xb7 "+k+" leer"
e.push(new A.k(i+" Werte \xb7 "+j+" verschiedene"+d,B.h,a9,a9))
if(J.j(b3.h(0,b1),b2)&&b3.h(0,"min")!=null)e.push(new A.k("von "+A.aA(b3.h(0,"min"))+" bis "+A.aA(b3.h(0,"max"))+" \xb7 Mittel "+A.aA(b3.h(0,"mean")),B.h,a9,a9))
for(i=a2.length,c=0;c<a2.length;a2.length===i||(0,A.o)(a2),++c){b=a2[c]
if(J.j(b3.h(0,b1),b2)){a3=B.a.v(A.a(b.h(0,b0)))
d=A.em(a3,a9)
if(d==null)d=A.el(a3)
d=A.aA(d==null?b.h(0,b0):d)}else d=A.hJ(b.h(0,b0),g)
a3=B.a.v(A.a(b.h(0,b0)))
a4=A.em(a3,a9)
if(a4==null)a4=A.el(a3)
A:{if(a4!=null){a=J.j(b3.h(0,b1),b2)
a5=a4}else{a5=a9
a=!1}if(a){a=A.b2(a5)
break A}a=b.h(0,b0)
break A}e.push(p.$4(d,"= "+A.a(a),A.aI(b.h(0,"n")),l))}for(s=A.aQ(n,0,s),i=J.Y(s.a),d=s.b,s=new A.a6(i,d,A.z(s).i("a6<1>"));s.m();){a=s.c
a=a>=0?new A.C(d+a,i.gp()):A.X(A.af())
a6=a.b
a0=A.aA(a6.h(0,"from"))
a7=A.aA(a6.h(0,"to"))
a8=A.b2(A.aI(a6.h(0,"from")))
a=a.a===n.length-1?"<=":"<"
e.push(p.$4(a0+" \u2013 "+a7,">= "+a8+" und "+a+" "+A.b2(A.aI(a6.h(0,"to"))),A.aI(a6.h(0,"n")),l))}s=!1
if(n.length===0)if(m){s=A.D(a2)
s=j>new A.y(a2,s.i("A(1)").a(new A.kI()),s.i("y<1>")).gl(0)}if(s){s=A.D(a2)
e.push(new A.k("\u2026 und "+(j-new A.y(a2,s.i("A(1)").a(new A.kJ()),s.i("y<1>")).gl(0))+" weitere (suchen)",B.h,a9,a9))}if(k>0)e.push(p.$4("leer","leer",k,l))
if(r.length!==0)e.push(new A.f("unfilter",a9,a9,B.d,a9,"Filter l\xf6schen",new A.kK(b5,b4),a9,!1,!1,a9,a9,B.c))
return e},
e_(a,b,c){return A.HH(a,b,c)},
HH(a,b,c){var s=0,r=A.w(t.H),q=1,p=[],o,n,m,l,k,j
var $async$e_=A.x(function(d,e){if(d===1){p.push(e)
s=q}for(;;)switch(s){case 0:a.ap=b
a.sdF(null)
s=b!=null?2:3
break
case 2:q=5
n=a.c
m=c==null?n.c:c
j=a
s=8
return A.h(a.S("step",A.e(["store",n.a,"back",b,"region",m],t.N,t.z)),$async$e_)
case 8:j.sdF(e)
q=1
s=7
break
case 5:q=4
k=p.pop()
o=A.ae(k)
a.a9(A.a(o),!0)
a.ap=null
s=7
break
case 4:s=1
break
case 7:case 3:a.I()
return A.u(null,r)
case 1:return A.t(p.at(-1),r)}})
return A.v($async$e_,r)},
HF(a8){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5=null,a6="by",a7=a8.y
a7=a7==null?a5:a7.h(0,"undo")
s=t.g
s.a(a7)
r=a7==null?B.l:a7
a7=a8.y
q=s.a(a7==null?a5:a7.h(0,"redo"))
if(q==null)q=B.l
a7=a8.y
p=new A.l5(A.G(a7==null?a5:a7.h(0,"steps")))
a7=a8.y
o=A.aw(a7==null?a5:a7.h(0,"kept"))
if(o==null)o=0
a7=a8.y
n=A.G(a7==null?a5:a7.h(0,"versions"))
a7=a8.y
m=A.G(a7==null?a5:a7.h(0,"journal"))
l=new A.l4()
a7=A.c([B.er],t.T)
if(o>0){if(o<1e6)s=""+B.f.hc(o/1000)+" KB"
else s=o<1e9?""+B.f.al(o/1e6)+" MB":A.b2(B.f.al(o/1e8)/10)+" GB"
k=a8.y
k=J.j(k==null?a5:k.h(0,"copies"),!0)?" (jeder Stand eine ganze Kopie: dieses Laufwerk kann Dateien nicht teilen)":""
a7.push(new A.k("belegt "+s+k,B.h,a5,a5))}s=J.ad(r)
if(s.gL(r)&&J.cU(q))a7.push(B.eJ)
k=t.z
j=A.aQ(q,0,k)
j=A.R(j,A.z(j).i("p.E"))
i=A.D(j).i("cE<1>")
j=new A.cE(j,i)
j=new A.S(j,j.gl(0),i.i("S<Q.E>"))
i=i.i("Q.E")
while(j.m()){h={}
g=j.d
if(g==null)g=i.a(g)
h.a=h.b=null
h.b=g.a
f=g.b
h.a=f
a7.push(new A.f("redo.to",a5,a5,B.d,a5,"\u21b7 "+A.bp(f),new A.kZ(h,a8),"Zur\xfcckgenommen. Klick: bis hierher wiederholen",!1,!0,a5,a5,B.h))}if(s.gX(r)||J.cn(q)){j=a8.ap==null
a7.push(new A.f("state.now",a5,a5,B.d,a5,"Stand von jetzt",j?a5:new A.l_(a8),a5,j,!0,a5,a5,B.c))}for(k=A.aQ(r,0,k),j=J.Y(k.a),i=k.b,k=new A.a6(j,i,A.z(k).i("a6<1>")),h=t.s,g=t.k,e=t.D;k.m();){d={}
c=k.c
c=c>=0?new A.C(i+c,j.gp()):A.X(A.af())
d.a=null
b=c.a
d.a=b
c=A.bp(c.b)
a=a8.ap
a0=s.gl(r)
a1=d.a
a7.push(new A.f(a5,a5,a5,B.d,a5,c,new A.l0(d,a8),"Zeigt den Stand nach diesem Schritt und was er ge\xe4ndert hat",a===b+1,!0,a5,new A.y(A.c([""+(a0-a1),p.$1(a1)],h),g.a(new A.l1()),e).B(0," \xb7 "),B.c))}a7.push(B.eC)
a7.push(new A.f("save.version",a5,a5,B.d,a5,"Version speichern \u2026",new A.l2(a8),"Den Stand von jetzt unter einem Namen behalten",!1,!1,a5,a5,B.c))
for(s=n.length,a2=0;a2<n.length;n.length===s||(0,A.o)(n),++a2){a3=n[a2]
k=A.a(a3.h(0,"name"))
j=A.c([],h)
if(A.a(a3.h(0,a6)).length!==0)j.push(A.a(a3.h(0,a6)))
j.push(A.kw(a3.h(0,"at")))
a7.push(new A.f("restore",a5,a5,B.d,a5,k,new A.l3(a8,a3),"Diese Version wiederherstellen",!1,!0,a5,B.b.B(j,", "),B.c))}if(m.length!==0)a7.push(B.eu)
for(s=m.length,a2=0;a2<m.length;m.length===s||(0,A.o)(m),++a2){a4=m[a2]
k=l.$1(a4)
j=A.c([],h)
if(A.a(a4.h(0,a6)).length!==0)j.push(A.a(a4.h(0,a6)))
j.push(A.kw(a4.h(0,"at")))
a7.push(new A.k(k,B.c,B.b.B(j,", "),a5))}return a7},
HN(a){var s,r,q,p,o,n,m,l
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
p=J.ad(r)
if(p.gX(r)){m=p.gl(r)===1?"Spalte":"Spalten"
s.push(m+" "+p.B(r,", ")+" neu")}p=J.ad(q)
if(p.gX(q)){m=p.gl(q)===1?"Spalte":"Spalten"
s.push(m+" "+p.B(q,", ")+" weg")}if(o!==0){p=Math.abs(o)
m=p===1?"Zeile":"Zeilen"
l=o>0?"mehr":"weniger"
s.push(A.a(p)+" "+m+" "+l)}if(n>0){p=n===1?"Zelle":"Zellen"
s.push(A.a(n)+" "+p+" anders")}return B.b.B(s,", ")},
HK(a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3=null,a4="cells",a5="name",a6=a7.co
a6.toString
s=a7.ap
s.toString
r=a7.y
r=r==null?a3:r.h(0,"undo")
q=t.g
q.a(r)
p=r==null?B.l:r
o=A.a5(a6.h(0,"region"))
r=t.Y.a(a6.h(0,"rows"))
n=r==null?a3:r.H(0,t.N,t.z)
if(n==null)n=A.r(t.N,t.z)
m=A.G(n.h(0,"rows"))
r=q.a(n.h(0,"index"))
if(r==null)r=B.l
l=J.bn(r,t.S)
k=A.G(a6.h(0,"tables"))
r=A.D(k)
q=t.P
j=A.T(new A.y(k,r.i("A(1)").a(new A.lf(o)),r.i("y<1>")),q)
r=t.z
i=A.r(t.bP,r)
h=A.G(j==null?a3:j.h(0,a4))
g=h.length
f=0
for(;f<h.length;h.length===g||(0,A.o)(h),++f){e=h[f]
i.j(0,new A.C(A.I(e.h(0,"row")),A.n(e.h(0,"column"))),e.h(0,"was"))}if(J.j(a6.h(0,"kind"),a4))d=B.bQ
else{h=A.c([],t.s)
for(g=A.G(a6.h(0,"columns")),c=g.length,f=0;f<g.length;g.length===c||(0,A.o)(g),++f)h.push(A.n(g[f].h(0,a5)))
d=h}b=A.dU(n.h(0,"total"))
if(b==null)b=0
a=new A.lo(a7,p)
h=s-1
r=A.bp(A.cY(p,h,r))
g=J.ad(p)
c=g.gl(p)
g=g.gl(p)
a0=s===1
a1=a0?a3:new A.lg(a7,a,s)
if(a0)h="Das ist der Stand von jetzt"
else{a0=s===2?"Schritt":"Schritte"
a0="Nimmt zur\xfcck, was danach kam: "+h+" "+a0+" (\xbbWiederholen\xab holt sie wieder)"
h=a0}a0=t.T
h=A.c([new A.k("Stand nach: "+r,B.n,a3,a3),new A.k("Schritt "+(c-s+1)+" von "+g+" \xb7 nur zum Ansehen",B.h,a3,a3),B.M,new A.f("back.here",a3,a3,B.d,a3,"Wiederherstellen",a1,h,!1,!1,a3,a3,B.c),new A.f("also.this",a3,a3,B.d,a3,"Diesen Schritt auch zur\xfccknehmen",new A.lh(a7,a,s),"Zur\xfcck zum Stand vor diesem Schritt",!1,!1,a3,a3,B.c),new A.f("now",a3,a3,B.d,a3,"Zum Stand von jetzt",new A.li(a7),a3,!1,!1,a3,a3,B.c)],a0)
a1=A.c([B.eI],a0)
if(k.length===0)a1.push(B.dP)
for(r=k.length,f=0;f<k.length;k.length===r||(0,A.o)(k),++f){e=k[f]
if(J.j(e.h(0,"gone"),!0))a1.push(new A.k(A.a(e.h(0,a5))+": gel\xf6scht",B.h,a3,a3))
else a1.push(new A.f(a3,a3,a3,B.d,a3,A.a(e.h(0,a5))+": "+A.HN(e),new A.lj(a7,s,e),a3,J.j(e.h(0,a5),o),!1,a3,a3,B.c))}if(i.a!==0)a1.push(B.et)
s=A.c([new A.M(B.j,h,a3),new A.M(B.j,a1,a3)],a0)
if(o==null)s.push(B.cs)
else{r=A.c([],t.iT)
for(h=d.length,f=0;f<d.length;d.length===h||(0,A.o)(d),++f){a2=d[f]
if(J.j(a6.h(0,"kind"),a4))g=""
else{g=A.G(a6.h(0,"columns"))
c=A.D(g)
c=A.T(new A.y(g,c.i("A(1)").a(new A.lk(a2)),c.i("y<1>")),q)
g=A.bM(c==null?a3:J.a1(c,"dtype"))}r.push(new A.bQ(a2,a3,a3,a3,a3,!1,B.d,g,B.A,!1,a3,"",new A.ll(),a3,a3,a3))}a6=m.length
q=A.c([],t.bZ)
for(h=d.length,f=0;f<d.length;d.length===h||(0,A.o)(d),++f)q.push(B.a7)
h=m.length
h=b>h?new A.f(a3,a3,a3,B.d,a3,"Die ersten "+h+" von "+b+" Zeilen",a3,a3,!1,!1,a3,a3,B.c):a3
s.push(A.DJ(new A.lm(m,d,l,i),r,a3,a3,a3,q,!1,0,new A.ln(l),a3,h,a3,a3,a6,a3))}return s},
DZ(a){var s=a.z,r=A.D(s)
return A.T(new A.y(s,r.i("A(1)").a(new A.op(a)),r.i("y<1>")),t.P)},
E_(a){var s=A.DZ(a),r=A.I(s.h(0,"rows"))+5,q=A.I(s.h(0,"cols"))+2,p=a.id
if(r<p)p=r
return new A.C(p,q<100?q:100)},
ji(a){var s=0,r=A.w(t.H),q,p,o
var $async$ji=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:if(A.DZ(a)==null){s=1
break}p=a.c
o=a
s=3
return A.h(a.S("cells",A.e(["store",p.a,"sheet",p.c,"top",0,"left",0,"rows",A.E_(a).a,"cols",A.E_(a).b],t.N,t.z)),$async$ji)
case 3:o.skE(c)
case 1:return A.u(q,r)}})
return A.v($async$ji,r)},
IR(c8){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0=null,c1="name",c2="rows",c3="cols",c4="kind",c5={},c6=A.DZ(c8),c7=c8.go
if(c6==null||c7==null)return B.bC
c5.a=null
s=A.E_(c8)
c5.a=s.a
r=s.b
q=t.gn
p=t.kS
o=A.r(q,p)
for(n=t.j,m=J.bn(n.a(c7.h(0,"cells")),p),l=m.$ti,m=new A.S(m,m.gl(0),l.i("S<K.E>")),l=l.i("K.E");m.m();){k=m.d
if(k==null)k=l.a(k)
j=J.ad(k)
o.j(0,new A.C(A.I(j.h(k,0)),A.I(j.h(k,1))),k)}i=t.f.a(c7.h(0,"styles")).H(0,t.N,t.z)
m=A.c([],t.bh)
for(l=A.G(c6.h(0,"regions")),k=l.length,h=0;h<l.length;l.length===k||(0,A.o)(l),++h){g=l[h]
f=A.GV(A.a(g.h(0,"ref")))
if(f!=null)m.push(new A.C(g,f))}e=A.r(q,q)
d=A.r(q,q)
for(q=J.bn(n.a(c7.h(0,"merges")),p),l=q.$ti,q=new A.S(q,q.gl(0),l.i("S<K.E>")),l=l.i("K.E");q.m();){k=q.d
if(k==null)k=l.a(k)
j=J.ad(k)
c=j.gl(k)===4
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
if(!c)throw A.l(A.bm("Pattern matching error"))
if(typeof a!=="number")return a.c0()
if(typeof a5!=="number")return A.hH(a5)
if(typeof a0!=="number")return a0.c0()
if(typeof b!=="number")return A.hH(b)
d.j(0,new A.C(a5,b),new A.C(a-a5+1,a0-b+1))
for(g=a5;g<=a;++g)for(k=g===a5,a6=b;a6<=a0;++a6)if(!k||a6!==b)e.j(0,new A.C(g,a6),new A.C(a5,b))}a7=A.r(t.S,t.W)
for(q=J.bn(n.a(c7.h(0,"widths")),p),p=q.$ti,q=new A.S(q,q.gl(0),p.i("S<K.E>")),p=p.i("K.E");q.m();){n=q.d
if(n==null)n=p.a(n)
for(l=J.ad(n),a6=A.I(l.h(n,0));a6<=A.I(l.h(n,1));++a6)a7.j(0,a6,B.f.aY(A.aI(l.h(n,2))*7+5))}a8=new A.on(m)
a9=c8.k1
q=a9==null
b0=q?c0:o.h(0,a9)
if(q)b1=c0
else{p=a8.$2(a9.a,a9.b)
b1=p==null?c0:p.a}b2=q?"":A.Eo(a9.b)+(a9.a+1)
p=A.n(c6.h(0,c1))
n=A.a(c6.h(0,c2))
l=A.a(c6.h(0,c3))
k=t.T
j=A.c([],k)
for(b3=m.length,h=0;h<m.length;m.length===b3||(0,A.o)(m),++h){g=m[h].a
b4=A.n(g.h(0,c1))
b5=c8.c
b6=A.n(g.h(0,c1))
b7=B.aE.h(0,g.h(0,c4))
if(b7==null)b7=B.c
b8=g.h(0,c4)
b9=B.C.h(0,b8)
b8=b9==null?A.a(b8):b9
j.push(c8.jn(b4,new A.a8(b5.a,B.i,b6),b8+" "+A.a(g.h(0,"ref"))+" \u2013 in den Daten ansehen",b7))}p=A.c([B.dU,new A.k(p,B.n,c0,c0),new A.k(n+" Zeilen \xd7 "+l+" Spalten",B.h,c0,c0),new A.M(B.y,j,c0)],k)
n=A.c([new A.k(b2,B.n,c0,c0),B.ew],k)
if(q)n.push(B.dA)
else{if(b0==null)q=""
else{q=J.ad(b0)
if(q.h(b0,3)!=null){q=B.a.W(A.a(q.h(b0,3)),A.q("^=",!0,!1,!1),"")
m=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
q="="+(m.b.test(q)||B.a.q(q,"pl.col(")?q:A.aZ(q,c8.ga7(),!0,!0))}else q=A.a(q.h(b0,2))}q=A.c([new A.as(c0,c0,c0,!1,c0,c0,q,new A.oj(c8,c6,b2),"Wert oder =Formel, dann Enter",c0,!0,!0,!0)],k)
if(b1!=null){m=b1.h(0,c4)
l=B.C.h(0,m)
m=l==null?A.a(m):l
q.push(new A.M(B.y,A.c([new A.k(m+" ",B.h,c0,c0),c8.d2(A.n(b1.h(0,c1)),new A.a8(c8.c.a,B.i,A.n(b1.h(0,c1))))],k),c0))}B.b.u(n,q)}q=c5.a
m=A.I(c6.h(0,c2))
l=c5.a
m=m+5>l?new A.f(c0,c0,c0,B.d,c0,"weitere Zeilen laden ("+l+" von "+A.a(c6.h(0,c2))+")",new A.ok(c5,c8),c0,!1,!1,c0,c0,B.c):c0
l=A.I(c6.h(0,c3))+2>r?"Gezeigt sind die ersten "+r+" von "+A.a(c6.h(0,c3))+" Spalten.":c0
return A.c([new A.M(B.j,p,c0),new A.M(B.Z,n,c0),new A.fG(q,r,A.MG(),new A.ol(a7),new A.om(e,o,i,a8,d,a9,c8),a9,m,l)],k)},
oB(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f="ref"
if(a.c.b===B.E){s=a.z
r=A.D(s)
q=A.T(new A.y(s,r.i("A(1)").a(new A.oC(a)),r.i("y<1>")),t.P)
if(q==null)return null
p=a.k1
for(s=A.G(q.h(0,"regions")),r=s.length,o=p==null,n=!o,m=0;m<s.length;s.length===r||(0,A.o)(s),++m){l=s[m]
k=A.GV(A.a(l.h(0,f)))
j=!1
if(k!=null)if(n){i=p.a
h=k.a
if(i>=h[0])if(i<=h[2]){j=p.b
j=j>=h[1]&&j<=h[3]}}else j=!0
if(j){s=a.c.c
s.toString
return new A.C(s,A.a(l.h(0,f)))}}s=a.c.c
s.toString
return new A.C(s,o?"A1":A.Eo(p.b)+(p.a+1))}g=a.gO()
s=!0
if(g!=null){r=g.h(0,"sheet")
if(A.a(r==null?"":r).length!==0){s=g.h(0,f)
s=A.a(s==null?"":s).length===0}}if(s)return null
return new A.C(A.a(g.h(0,"sheet")),A.a(g.h(0,f)))},
FF(a,b,c,d){a.e=!1
a.w=new A.d9([!0,d==null?A.E1(a):d,c,b])
a.I()},
IU(a,b,c){var s,r=B.a.W(B.a.v(b),A.q("^=",!0,!1,!1),""),q=A.a7(r,"$",""),p=B.a.cv(q,"!")
if(p<0)return new A.C(c,q.toUpperCase())
s=B.a.A(q,0,p)
if(B.a.E(s,"'")&&B.a.aG(s,"'")&&s.length>1){r=B.a.A(s,1,s.length-1)
s=A.a7(r,"''","'")}return new A.C(s,B.a.N(q,p+1).toUpperCase())},
jm(a){var s=0,r=A.w(t.H),q,p,o,n
var $async$jm=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:n=a.w
if(n==null){s=1
break}p=n.a
s=3
return A.h(a.G("define_table",A.e(["sheet",p[3],"range",p[2],"header",p[0],"name",p[1]],t.N,t.z),new A.ov(n)),$async$jm)
case 3:if(c==null){s=1
break}a.w=null
o=a.c.a
o.toString
a.be("confirmed",o,!0)
s=4
return A.h(a.ak(new A.a8(a.c.a,B.i,p[1])),$async$jm)
case 4:case 1:return A.u(q,r)}})
return A.v($async$jm,r)},
IV(a){return new A.oD(a)},
IT(a){var s,r,q,p,o,n,m=null,l=a.w
l.toString
s=A.q("^[A-Za-z_][A-Za-z0-9_.]*$",!0,!1,!1)
r=l.a
q=r[3]
if(s.b.test(q))p=r[3]
else{s=r[3]
p="'"+A.a7(s,"'","''")+"'"}s=r[2]
q=r[0]
o=q?"\u2611":"\u2610"
n=t.T
return A.c([new A.M(B.v,A.c([B.dD,B.ed,new A.as(m,m,m,!1,m,m,"="+p+"!"+s,new A.ow(a,l),"=Blatt!A1:D20","Der Bereich der Tabelle, mit ihrer Kopfzeile",!0,!1,!1),new A.f("create.header",m,m,B.d,m,o+" Tabelle hat \xdcberschriften",new A.ox(a,l),"Die erste Zeile des Bereichs nennt die Spalten; sonst hei\xdfen sie Spalte1, Spalte2, \u2026",q,!1,m,m,B.c),B.dH,new A.as(m,m,m,!1,m,m,r[1],new A.oy(a,l),"Tabelle1","Buchstaben, Ziffern und _; Formeln schreiben ihn so",!1,!1,!1),B.eP,new A.M(B.j,A.c([B.M,new A.f("create.cancel",m,m,B.d,m,"Abbrechen",new A.oz(a),m,!1,!1,m,m,B.c),new A.f("create.ok",m,m,B.d,m,"OK",new A.oA(a),"Die Tabelle erstellen",!1,!1,m,m,B.c)],n),m)],n),m)],n)},
cO(a){var s=0,r=A.w(t.H),q,p,o,n,m,l,k,j,i,h
var $async$cO=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:if(a.gO()==null){s=1
break}p=a.c
o=t.N
n=t.z
s=3
return A.h(a.S("rows",A.e(["store",p.a,"region",p.c,"expand",A.vM(a),"view",a.Q.gbb(),"offset",0,"limit",300,"summary",!0],o,n)),$async$cO)
case 3:m=c
p=a.as
p.aa(0)
a.at.aa(0)
a.x2.aa(0)
a.xr.aa(0)
A.FG(a,m)
l=A.aw(m.h(0,"broken_rows"))
l=l==null?null:B.f.aj(l)
a.y1=l==null?0:l
a.skq(A.G(m.h(0,"measures")))
p.j(0,0,new A.C(A.G(m.h(0,"rows")),J.bn(t.j.a(m.h(0,"index")),t.S)))
s=4
return A.h(A.co(a),$async$cO)
case 4:a.ay=A.I(m.h(0,"total"))
a.ch=A.I(m.h(0,"all"))
p=t.Y
l=p.a(m.h(0,"summary"))
l=l==null?null:l.H(0,o,n)
a.si1(l==null?A.r(o,n):l)
a.sht(null)
p=p.a(a.gO().h(0,"derived"))
k=p==null?null:p.H(0,o,n)
s=(k==null?null:k.h(0,"chart"))==null?5:7
break
case 5:p=B.K
s=6
break
case 7:s=a.ay<=300?8:10
break
case 8:p=A.G(m.h(0,"rows"))
s=9
break
case 10:p=a.c
i=A
h=J
s=11
return A.h(a.S("rows",A.e(["store",p.a,"region",p.c,"view",a.Q.gbb(),"offset",0,"limit",1000],o,n)),$async$cO)
case 11:n=i.G(h.a1(c,"rows"))
p=n
case 9:case 6:a.sjM(p)
p=a.c
a.cy=A.a(p.a)+"|"+A.a(p.c)
s=12
return A.h(A.uL(a),$async$cO)
case 12:j=a.ax
p=a.ay
o=a.ax=new A.mk(p,1,a.giD(),B.cu)
if(j!=null&&j.w.a<p){o.w=j.w
n=j.f
o.f=n<p?n:0
o.r=j.r}case 1:return A.u(q,r)}})
return A.v($async$cO,r)},
FG(a,b){var s,r,q,p,o,n,m,l,k,j,i,h
for(s=A.G(b.h(0,"broken")),r=s.length,q=a.x2,p=t.s,o=0;o<s.length;s.length===r||(0,A.o)(s),++o){n=s[o]
m=new A.C(B.f.aj(A.aI(n.h(0,"row"))),A.a(n.h(0,"column")))
l=A.c([],p)
k=q.h(0,m)
if(k!=null)l.push(k)
l.push(A.a(n.h(0,"said")))
q.j(0,m,B.b.B(l,"\n"))}s=t.Y
r=s.a(b.h(0,"marks"))
r=(r==null?B.R:r).gae()
r=r.gD(r)
q=a.xr
p=t.f
l=t.N
k=t.z
while(r.m()){j=r.gp()
i=s.a(j.b)
i=(i==null?B.R:i).gae()
i=i.gD(i)
j=j.a
while(i.m()){h=i.gp()
q.j(0,new A.C(A.hI(A.a(j)),A.a(h.a)),p.a(h.b).H(0,l,k))}}},
c_(a,b){var s,r,q,p,o=B.e.ai(b,300),n=a.as.h(0,o)
if(n==null){if(a.at.t(0,o)){s={}
s.a=s.b=s.c=null
r=a.c
q=a.Q.gbb()
s.c=r.a
s.b=r.c
s.a=q
a.k(new A.uZ(s,a,o))}return null}p=b-o*300
s=n.a
r=s.length
if(p<r){if(!(p>=0))return A.i(s,p)
s=s[p]
r=n.b
r=new A.C(s,r.$ti.y[1].a(J.a1(r.a,p)))
s=r}else s=null
return s},
fV(a,b,c){var s=0,r=A.w(t.H)
var $async$fV=A.x(function(d,e){if(d===1)return A.t(e,r)
for(;;)switch(s){case 0:a.Q.a.j(0,b,c)
s=2
return A.h(A.cO(a),$async$fV)
case 2:a.I()
return A.u(null,r)}})
return A.v($async$fV,r)},
b1(a,b){return a.k(new A.uY(b,a))},
jq(a,b){var s=0,r=A.w(t.H),q,p,o
var $async$jq=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:q=A.Fu(t.f.a(b.h(0,"view")).H(0,t.N,t.z))
p=a.c.c
o=b.h(0,"region")
s=(p==null?o!=null:p!==o)||a.c.b!==B.i?2:3
break
case 2:s=4
return A.h(a.ak(new A.a8(a.c.a,B.i,A.n(b.h(0,"region")))),$async$jq)
case 4:case 3:a.Q=q
s=5
return A.h(A.cO(a),$async$jq)
case 5:a.I()
return A.u(null,r)}})
return A.v($async$jq,r)},
eA(a,b,c){var s=0,r=A.w(t.H),q,p,o,n,m,l,k,j,i,h
var $async$eA=A.x(function(d,e){if(d===1)return A.t(e,r)
for(;;)switch(s){case 0:s=!A.Jg(a,b)?3:4
break
case 3:p=a.c
o=t.N
n=t.z
s=5
return A.h(a.S("set_type",A.e(["store",p.a,"region",p.c,"name",b,"dtype",c,"dry",!0],o,n)),$async$eA)
case 5:m=e
p=A.aw(m.h(0,"misfits"))
l=p==null?null:B.f.aj(p)
if(l==null)l=0
s=l>0?6:7
break
case 6:p=A.c([],t.s)
for(k=A.G(m.h(0,"first")),k=A.ah(k,0,A.aF(3,"count",t.S),A.D(k).c),j=k.$ti,k=new A.S(k,k.gl(0),j.i("S<Q.E>")),j=j.i("Q.E");k.m();){i=k.d
if(i==null)i=j.a(i)
p.push("Zeile "+A.a(A.aI(i.h(0,"row"))+1)+": \xbb"+A.a(i.h(0,"value"))+"\xab")}h=B.b.B(p,", ")
p=l===1
k=p?"Wert passt":"Werte passen"
j=A.bM(c)
i=l>3?", \u2026":""
p=p?"Er wird":"Sie werden"
s=8
return A.h(a.b.ar(""+l+" "+k+" nicht zum Typ "+j+" ("+h+i+"). Trotzdem \xe4ndern? "+p+" leer."),$async$eA)
case 8:if(!e){a.ac("Der Typ von "+b+" bleibt, wie er war.")
s=1
break}s=9
return A.h(a.G("set_type",A.e(["region",a.c.c,"name",b,"dtype",c,"force",!0],o,n),new A.vn(b,c,l)),$async$eA)
case 9:s=1
break
case 7:case 4:s=10
return A.h(a.G("set_type",A.e(["region",a.c.c,"name",b,"dtype",c],t.N,t.z),new A.vo(b,c)),$async$eA)
case 10:case 1:return A.u(q,r)}})
return A.v($async$eA,r)},
by(a,b,c){return A.J9(a,b,c)},
J9(a,b,a0){var s=0,r=A.w(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e,d,c
var $async$by=A.x(function(a1,a2){if(a1===1){o.push(a2)
s=p}for(;;)switch(s){case 0:s=3
return A.h(A.cd(a),$async$by)
case 3:if(!a2){s=1
break}n=null
p=5
l=a.c
s=8
return A.h(a.S("reshape",A.e(["store",l.a,"region",l.c,"spec",b,"dry",!0],t.N,t.z)),$async$by)
case 8:n=a2
p=2
s=7
break
case 5:p=4
c=o.pop()
m=A.ae(c)
a.a9(A.a(m),!0)
s=1
break
s=7
break
case 4:s=2
break
case 7:l=[]
for(j=A.G(J.a1(n,"columns")),i=j.length,h=0;h<j.length;j.length===i||(0,A.o)(j),++h)l.push(j[h].h(0,"name"))
g=B.b.B(l,", ")
l=A.aw(J.a1(n,"rows_before"))
f=l==null?null:B.f.aj(l)
if(f==null)f=0
l=A.aw(J.a1(n,"rows"))
e=l==null?null:B.f.aj(l)
if(e==null)e=0
l=""+e+" "
if(f===e)d=l+(e===1?"Zeile":"Zeilen")+" wie bisher"
else d=l+(e===1?"Zeile":"Zeilen")+" statt "+f
s=9
return A.h(a.b.ar("So sieht die Tabelle danach aus: Spalten "+g+"; "+d+". Umformen? (R\xfcckg\xe4ngig geht danach wie immer.)"),$async$by)
case 9:if(!a2){s=1
break}s=10
return A.h(a.G("reshape",A.e(["region",a.c.c,"spec",b],t.N,t.z),new A.uX(a0)),$async$by)
case 10:case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$by,r)},
IW(a,b){var s="align",r=null,q=new A.oN(a,A.n(b.h(0,"name")))
return A.c([new A.f("align.left",r,r,B.d,r,"Linksb\xfcndig",new A.oJ(a,q,b),r,J.j(b.h(0,s),"left"),!1,r,r,B.c),new A.f("align.center",r,r,B.d,r,"Zentriert",new A.oK(a,q,b),r,J.j(b.h(0,s),"center"),!1,r,r,B.c),new A.f("align.right",r,r,B.d,r,"Rechtsb\xfcndig",new A.oL(a,q,b),r,J.j(b.h(0,s),"right"),!1,r,r,B.c),new A.f("align.wrap",r,r,B.d,r,"Textumbruch",new A.oM(a,q,b),r,J.j(b.h(0,"wrap"),!0),!1,r,r,B.c)],t.h)},
Ja(a,b){var s=null,r=A.n(b.h(0,"name")),q=A.G(b.h(0,"rules")),p=new A.va(a,r,q),o=new A.vc(a,p,r),n=t.h
n=A.c([new A.f("rule.bar",s,s,B.d,s,"Datenbalken",new A.vd(a,p),s,!1,!1,s,s,B.c),new A.f("rule.scale",s,s,B.d,s,"Farbskalen",new A.ve(a,p),s,!1,!1,s,s,B.c),new A.f("rule.highlight",s,s,A.c([new A.f("rule.greater",s,s,B.d,s,"Gr\xf6\xdfer als \u2026",new A.vf(a,o),s,!1,!1,s,s,B.c),new A.f("rule.less",s,s,B.d,s,"Kleiner als \u2026",new A.vg(a,o),s,!1,!1,s,s,B.c),new A.f("rule.equal",s,s,B.d,s,"Gleich \u2026",new A.vh(a,o),s,!1,!1,s,s,B.c),new A.f("rule.duplicate",s,s,B.d,s,"Doppelte Werte",new A.vi(a,p),s,!1,!1,s,s,B.c)],n),s,"Regeln zum Hervorheben von Zellen",s,s,!1,!1,s,s,B.c),new A.f("rule.top",s,s,A.c([new A.f("rule.top10",s,s,B.d,s,"Obere 10 Elemente",new A.vj(a,p),s,!1,!1,s,s,B.c),new A.f("rule.bottom10",s,s,B.d,s,"Untere 10 Elemente",new A.vk(a,p),s,!1,!1,s,s,B.c)],n),s,"Obere/untere Regeln",s,s,!1,!1,s,s,B.c),new A.f("rule.formula",s,s,B.d,s,"Neue Regel \u2026",new A.vl(a,r,p),s,!1,!1,s,s,B.c)],n)
if(q.length!==0)n.push(new A.f("rule.clear",s,s,B.d,s,"Regeln l\xf6schen",new A.vm(a,r),s,!1,!1,s,s,B.c))
return n},
J5(a){var s,r,q,p,o,n,m=null,l=new A.uO(a,a.c.c),k=A.c([],t.T)
if(a.to.length!==0)k.push(B.e0)
for(s=a.to,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
o=A.a(p.h(0,"name"))
n=A.Er(p.h(0,"value"),p.h(0,"format"))
if(n==null)n=A.aA(p.h(0,"value"))
k.push(new A.f("measure",m,m,B.d,m,o+" = "+n,new A.uR(a,l,p),"\xc4ndern oder entfernen",!1,!0,m,m,B.c))}k.push(new A.f("measure.new",m,m,B.d,m,"+ Kennzahl \u2026",new A.uS(a,l),"Ein Wert aller Zeilen mit Namen, wie die Measures in Power Pivot: in PivotTables je Gruppe, in Formeln mit seinem Namen",!1,!1,m,m,B.c))
return new A.M(B.j,k,m)},
FH(a,b){var s,r,q,p=null,o=A.n(b.h(0,"name")),n=t.Y.a(b.h(0,"check")),m=n==null?p:n.H(0,t.N,t.z)
if(m==null)m=A.r(t.N,t.z)
n=new A.pf(m,a,o)
s=J.j(m.h(0,"required"),!0)
r=J.j(m.h(0,"unique"),!0)
q=m.h(0,"min")!=null||m.h(0,"max")!=null
n=A.c([new A.f("check.required",p,p,B.d,p,"Pflichtfeld",new A.p9(a,n,m),"Jede Zeile braucht einen Wert",s,!1,p,p,B.c),new A.f("check.unique",p,p,B.d,p,"Eindeutig",new A.pa(a,n,m),"Kein Wert darf zweimal vorkommen",r,!1,p,p,B.c),new A.f("check.range",p,p,B.d,p,"Bereich \u2026",new A.pb(a,o,m,n),p,q,!1,p,p,B.c),new A.f("check.among",p,p,B.d,p,"Liste \u2026",new A.pc(a,o,m,n),p,m.h(0,"among")!=null,!1,p,p,B.c),new A.f("check.when",p,p,B.d,p,"Benutzerdefiniert (Formel) \u2026",new A.pd(a,m,n),p,m.h(0,"when")!=null,!1,p,p,B.c)],t.h)
if(m.gX(m))n.push(new A.f("check.none",p,p,B.d,p,"Alle l\xf6schen",new A.pe(a,o),p,!1,!1,p,p,B.c))
return n},
Jg(a,b){var s=a.gO()
return B.b.aL(A.G(s==null?null:s.h(0,"columns")),new A.vN(b))},
vM(a){var s,r=A.c([],t.s),q=a.y
q=q==null?null:q.h(0,"layout")
s=t.Y
s.a(q)
q=s.a(q==null?null:q.h(0,a.c.c))
q=q==null?null:q.h(0,"open")
t.g.a(q)
q=J.Y(q==null?B.t:q)
while(q.m())r.push(A.a(q.gp()))
return r},
fW(a,b,c){var s=0,r=A.w(t.H),q,p,o,n,m,l
var $async$fW=A.x(function(d,e){if(d===1)return A.t(e,r)
for(;;)switch(s){case 0:n=A.vM(a)
m=a.c
l=A.c([],t.s)
for(q=n.length,p=0;p<n.length;n.length===q||(0,A.o)(n),++p){o=n[p]
if(o!==b)l.push(o)}if(c)l.push(b)
s=2
return A.h(a.S("layout",A.e(["store",m.a,"region",m.c,"open",l],t.N,t.z)),$async$fW)
case 2:s=3
return A.h(a.a8(),$async$fW)
case 3:return A.u(null,r)}})
return A.v($async$fW,r)},
bx(a,b,c){return a.G("patch",A.e(["region",a.c.c,"patch",b],t.N,t.z),c)},
bZ(a){return A.J3(a)},
J3(a4){var s=0,r=A.w(t.y),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3
var $async$bZ=A.x(function(a5,a6){if(a5===1){o.push(a6)
s=p}for(;;)switch(s){case 0:if(!a4.gR()){q=!0
s=1
break}g=a4.c.a
g.toString
f=B.a.W(B.b.ga2(B.a.aC(g,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")
n=null
p=4
s=7
return A.h(a4.S("detach_preview",A.e(["store",a4.c.a],t.N,t.z)),$async$bZ)
case 7:m=a6
l=A.G(J.a1(m,"kept"))
k=A.jN(a4).b
if(J.j(k,0))e=""
else if(J.aq(l)===0){g=" "+(J.j(k,1)?"Die Formel rechnet":"Alle "+A.a(k)+" Formeln rechnen")+" danach hier weiter."
e=g}else{g=k
d=J.aq(l)
if(typeof g!=="number"){q=g.c0()
s=1
break}c=A.a(k)
b=l
b=A.ah(b,0,A.aF(3,"count",t.S),A.D(b).c)
a=b.$ti
a=new A.U(b,a.i("b(Q.E)").a(new A.uK()),a.i("U<Q.E,b>")).B(0,", ")
b=J.aq(l)>3?" und "+(J.aq(l)-3)+" weitere":""
a0=J.aq(l)===1?"beh\xe4lt ihren Wert und rechnet":"behalten ihre Werte und rechnen"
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
return A.h(a4.b.ar("Ab hier arbeiten Sie ohne "+f+" weiter: Neue Spalten und Tabellen kommen nicht mehr in diese Mappe."+A.a(n)+" Mit \xbbR\xfcckg\xe4ngig\xab nehmen Sie den Schritt zur\xfcck."),$async$bZ)
case 8:if(!a6){q=!1
s=1
break}p=10
j=A.r(t.N,t.z)
J.aO(j,"store",a4.c.a)
J.kg(j,a4.ee(a4.c.a))
s=13
return A.h(a4.S("detach",j),$async$bZ)
case 13:i=a6
s=14
return A.h(a4.a8(),$async$bZ)
case 14:a4.ac("Die Mappe ist abgel\xf6st. "+a4.bl(i))
p=2
s=12
break
case 10:p=9
a3=o.pop()
h=A.ae(a3)
a4.a9(A.a(h),!0)
s=15
return A.h(a4.a8(),$async$bZ)
case 15:s=12
break
case 9:s=2
break
case 12:q=!a4.gR()&&a4.gO()!=null
s=1
break
case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$bZ,r)},
Jf(a){return new A.vL(a)},
bY(a,b){return B.b.aL(a.ga4(),new A.oP(b))},
cd(a){var s=0,r=A.w(t.y),q,p
var $async$cd=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:p=A.bY(a,a.c.c)
if(p)c=p
else{s=3
break}s=4
break
case 3:s=5
return A.h(A.bZ(a),$async$cd)
case 5:case 4:q=c
s=1
break
case 1:return A.u(q,r)}})
return A.v($async$cd,r)},
FI(a){var s,r,q,p=A.c7(t.N),o=a.gO()
o=A.G(o==null?null:o.h(0,"columns"))
s=o.length
r=0
for(;r<o.length;o.length===s||(0,A.o)(o),++r)p.t(0,A.a(o[r].h(0,"name")).toLowerCase())
for(q=p.a+1;;++q){o="spalte"+q
if(!p.q(0,o))return o}},
aY(a,b,c){var s=0,r=A.w(t.y),q,p,o,n,m,l,k
var $async$aY=A.x(function(d,e){if(d===1)return A.t(e,r)
for(;;)switch(s){case 0:m=B.a.au(b,"=")
l=B.a.v(m<0?b:B.a.A(b,0,m))
k=B.a.v(B.b.gC(l.split(":")))
if(k.length===0){q=!1
s=1
break}s=3
return A.h(A.cd(a),$async$aY)
case 3:if(!e){q=!1
s=1
break}p=A.r(t.N,t.z)
p.j(0,"region",a.c.c)
p.j(0,"name",k)
if(m>=0){o=B.a.v(B.a.N(b,m+1))
n=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
p.j(0,"logic",n.b.test(o)||B.a.q(o,"pl.col(")?o:A.k8(o,a.ga7()))}else p.j(0,"dtype",B.a.q(l,":")?B.a.v(B.a.N(l,B.a.au(l,":")+1)):"Null")
if(c!=null)p.j(0,"at",c)
s=4
return A.h(a.G("add_column",p,new A.oE(k,a)),$async$aY)
case 4:p=e!=null
if(p)a.fr=k
a.I()
q=p
s=1
break
case 1:return A.u(q,r)}})
return A.v($async$aY,r)},
dI(a,b){var s=0,r=A.w(t.H),q,p
var $async$dI=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:s=3
return A.h(A.cd(a),$async$dI)
case 3:if(!d){s=1
break}s=4
return A.h(a.b.a_("Neue Spalte: ihr Name. Mit \xbb= Formel\xab dahinter ist sie berechnet (betrag = menge*preis); mit \xbb: Typ\xab hat sie den Typ von Anfang an (sonst den des ersten Werts).",A.FI(a)),$async$dI)
case 4:p=d
s=p!=null&&B.a.v(p).length!==0?5:6
break
case 5:s=7
return A.h(A.aY(a,p,b),$async$dI)
case 7:case 6:case 1:return A.u(q,r)}})
return A.v($async$dI,r)},
FK(a){return new A.vK(a)},
jp(a,b){var s,r,q=A.q("[^\\p{L}\\p{N}_]+",!0,!1,!0)
q=A.a7(b,q,"_")
s=A.q("^_+|_+$",!0,!1,!1)
r=A.a7(q,s,"")
q=A.q("^\\d",!0,!1,!1)
return q.b.test(r)?"T"+r:r},
cc(a,b,c){return A.J_(a,b,c)},
J_(a,b,c){var s=0,r=A.w(t.H),q,p,o,n,m,l,k,j
var $async$cc=A.x(function(d,e){if(d===1)return A.t(e,r)
for(;;)switch(s){case 0:l={}
k=t.N
j=A.c7(k)
for(q=a.ga4(),p=q.length,o=0;o<q.length;q.length===p||(0,A.o)(q),++o)j.t(0,A.a(q[o].h(0,"name")).toLowerCase())
q=l.a=A.jp(a,b)
for(n=2;j.q(0,q.toLowerCase());++n,q=m){q=A.q("[^\\p{L}\\p{N}_]+",!0,!1,!0)
q=A.a7(b,q,"_")
p=A.q("^_+|_+$",!0,!1,!1)
m=A.a7(q,p,"")
q=A.q("^\\d",!0,!1,!1)
m=(q.b.test(m)?"T"+m:m)+"_"+n
l.a=m}s=4
return A.h(a.G("derive",A.e(["name",l.a,"spec",c],k,t.z),new A.u3(l)),$async$cc)
case 4:s=e!=null?2:3
break
case 2:s=5
return A.h(a.ak(new A.a8(a.c.a,B.i,l.a)),$async$cc)
case 5:case 3:return A.u(null,r)}})
return A.v($async$cc,r)},
J1(a,b,c){var s,r,q,p,o,n="name",m=A.c([],t.t)
for(s=b.length,r=t.N,q=t.z,p=0;p<b.length;b.length===s||(0,A.o)(b),++p){o=b[p]
if(!B.b.q(c,o.h(0,n))&&B.b.q(B.J,o.h(0,"dtype")))m.push(A.e(["name",A.cm("sum",o.h(0,n)),"column",o.h(0,n),"how","sum"],r,q))}m.push(A.e(["name",A.cm("count",null),"how","count"],r,q))
return m},
uL(a){var s=0,r=A.w(t.H),q,p,o,n,m,l,k,j,i,h,g,f,e,d
var $async$uL=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:d=a.gO()
if(d==null||d.h(0,"derived")!=null||!J.j(d.h(0,"kind"),"table")||a.gbE()==="read"){s=1
break}p=a.c
o=A.a(d.h(0,"name"))
n=a.y
m=A.a(p.a)+"|"+o+"|"+A.a(n==null?null:n.h(0,"version"))
p=a.db
if(p.V(m)){s=1
break}o=A.G(d.h(0,"columns"))
n=A.D(o)
k=n.i("y<1>")
k=A.j4(new A.y(o,n.i("A(1)").a(new A.uM()),k),4,k.i("p.E"))
n=k.a
k=new A.dF(n.gD(n),k.b,A.z(k).i("dF<1>"))
n=a.a
o=t.N
j=t.z
case 3:if(!k.m()){l=null
s=4
break}i=k.gp()
s=5
return A.h(n.$2("profile",A.e(["store",a.c.a,"region",d.h(0,"name"),"column",i.h(0,"name"),"most",1],o,j)),$async$uL)
case 5:h=c
g=A.aw(h.h(0,"distinct"))
f=g==null?null:B.f.aj(g)
if(f==null)f=0
g=A.aw(h.h(0,"rows"))
e=g==null?null:B.f.aj(g)
if(e==null)e=0
if(f>=2&&f<=30&&f<e){l=A.n(i.h(0,"name"))
s=4
break}s=3
break
case 4:p.j(0,m,l)
case 1:return A.u(q,r)}})
return A.v($async$uL,r)},
Jd(a5,a6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2=null,a3="name",a4="dtype"
if(a5.gbE()==="read"||a6.h(0,"derived")!=null||!J.j(a6.h(0,"kind"),"table"))return B.N
s=A.n(a6.h(0,a3))
r=A.G(a6.h(0,"columns"))
q=new A.vC()
p=t.s
o=A.c([],p)
for(n=r.length,m=0;m<r.length;r.length===n||(0,A.o)(r),++m){l=r[m]
if(B.b.q(B.J,l.h(0,a4))&&!q.$1(A.a(l.h(0,a3))))o.push(A.n(l.h(0,a3)))}n=A.c([],p)
for(k=r.length,m=0;m<r.length;r.length===k||(0,A.o)(r),++m){l=r[m]
if(J.j(l.h(0,a4),"Date")||B.a.E(A.a(l.h(0,a4)),"Datetime"))n.push(A.n(l.h(0,a3)))}k=a5.c
j=a5.y
i=a5.db.h(0,A.a(k.a)+"|"+s+"|"+A.a(j==null?a2:j.h(0,"version")))
h=a5.aP("suggestions")
k=t.N
j=A.c7(k)
for(g=a5.ga4(),f=g.length,m=0;m<g.length;g.length===f||(0,A.o)(g),++m)j.t(0,A.a(g[m].h(0,a3)).toLowerCase())
e=new A.vD(s,o)
d=o.length===0?"":A.cm("sum",B.b.gC(o))
c=A.cm("count",a2)
g=A.c([],t.fB)
f=i!=null
if(f&&o.length!==0)g.push(new A.cf(["sum","Summe von "+B.b.gC(o)+" je "+i,B.b.gC(o)+"_je_"+i,e.$3(i,d,A.e(["kind","bar","x",i,"y",d],k,t.z))]))
if(n.length!==0&&o.length!==0){b=t.z
g.push(new A.cf(["month","Datum erkannt: je Monat auswerten",B.b.gC(o)+"_je_Monat",e.$4(B.b.gC(n),B.b.gC(n),A.e(["kind","line","x",B.b.gC(n),"y",d],k,b),A.e([B.b.gC(n),"month"],k,b))]))}if(f)g.push(new A.cf(["count","Anzahl je "+i,"Anzahl_je_"+i,A.e(["source",s,"group",A.c([i],p),"values",A.c([A.e(["name",c,"how","count"],k,k)],t.r),"sort",A.c([A.e(["column",c,"desc",!0],k,t.K)],t.ic),"chart",A.e(["kind","bar","x",i,"y",c],k,k)],k,t.z)]))
p=t.gV
p=A.j4(new A.y(g,t.k7.a(new A.vz(h,a5,s,j)),p),3,p.i("p.E"))
a=A.R(p,A.z(p).i("p.E"))
if(a.length===0)return B.N
p=t.T
o=A.c([B.ea],p)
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
B.b.u(o,A.c([new A.f(j,a2,a2,B.d,a2,a1,new A.vA(k,a5),"Eine PivotTable mit Diagramm, die den Daten folgt",!1,!0,a2,a2,B.c),new A.f(j+".no",a2,a2,B.d,a2,"\xd7",new A.vB(k,a5,s),"Diesen Vorschlag nicht mehr zeigen",!1,!1,a2,a2,B.c)],p))}return A.c([new A.M(B.j,o,a2)],p)},
IY(a,b){var s,r,q,p,o,n,m,l,k,j=t.Y,i=j.a(b.h(0,"chart")),h=i==null?null:i.H(0,t.N,t.z)
if(h!=null){i=a.cy
s=a.c
s=i!==A.a(s.a)+"|"+A.a(s.c)
i=s}else i=!0
if(i)return null
r=A.T(new A.y(B.bW,t.l4.a(new A.oZ(h)),t.o8),t.c0)
if(r==null)r=B.a8
q=A.a5(h.h(0,"x"))
p=A.a5(h.h(0,"y"))
if(p==null)p=""
j=j.a(b.h(0,"every"))
o=new A.p_(j==null?null:j.h(0,q))
n=new A.p0()
if(r===B.X){j=A.c([],t.gk)
for(i=a.cx,s=i.length,m=0;m<i.length;i.length===s||(0,A.o)(i),++m)j.push(n.$1(i[m].h(0,p)))
return new A.e3(r,"Verteilung von "+p,A.Mx(j))}j=q==null?"":q
i=A.c([],t.mD)
for(s=a.cx,s=A.ah(s,0,A.aF(200,"count",t.S),A.D(s).c),l=s.$ti,s=new A.S(s,s.gl(0),l.i("S<Q.E>")),l=l.i("Q.E");s.m();){k=s.d
if(k==null)k=l.a(k)
i.push(new A.av(o.$1(k.h(0,q)),n.$1(k.h(0,p)),A.aA(k.h(0,p))))}return new A.e3(r,p+" je "+j,i)},
bI(a,b){var s=0,r=A.w(t.H)
var $async$bI=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:b.hz(0,new A.u4())
s=2
return A.h(a.G("derive",A.e(["name",a.c.c,"spec",b],t.N,t.z),new A.u5(a)),$async$bI)
case 2:return A.u(null,r)}})
return A.v($async$bI,r)},
Je(a,b,c,d,e){var s,r,q,p,o,n,m,l=null,k="kind",j=t.Y.a(c.h(0,"chart")),i=j==null?l:j.H(0,t.N,t.z),h=e.length!==0?A.a(B.b.gC(e).h(0,"name")):l
j=A.c([],t.s)
for(s=A.G(b.h(0,"columns")),r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
if(B.b.q(B.J,p.h(0,"dtype")))j.push(A.n(p.h(0,"name")))}s=i==null
if(J.j(s?l:i.h(0,k),"spread"))r=B.b.q(j,s?l:i.h(0,"y"))
else r=!1
o=r?A.n(i.h(0,"y")):A.T(j,t.N)
j=new A.vI(a,c)
r=t.h
n=A.c([],r)
if(!d.gL(d)&&h!=null){m=J.j(s?l:i.h(0,k),"bar")
B.b.u(n,A.c([new A.f("chart.bar",l,l,B.d,l,"Balken",new A.vE(j,d,h),l,m,!1,l,l,B.c),new A.f("chart.line",l,l,B.d,l,"Linie",new A.vF(j,d,h),l,J.j(s?l:i.h(0,k),"line"),!1,l,l,B.c)],r))}if(o!=null)n.push(new A.f("chart.spread",l,l,B.d,l,"Histogramm von "+o,new A.vG(j,o),l,J.j(s?l:i.h(0,k),"spread"),!1,l,l,B.c))
if(!s)B.b.u(n,A.c([B.z,new A.f("chart.none",l,l,B.d,l,"Kein Diagramm",new A.vH(j),l,!1,!1,l,l,B.c)],r))
return n},
J0(c1,c2){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2=null,b3="name",b4="table",b5="source",b6="Tabelle \u2026",b7=t.N,b8=t.z,b9=t.f.a(c2.h(0,"derived")).H(0,b7,b8),c0=A.GT(b9)
if(c0==null){b7=A.dY(b9).length
b8=b7===1?"Schritt":"Schritten"
s=A.dY(b9)
r=A.D(s)
q=t.T
r=A.c([new A.k("Abfrage aus "+(""+b7+" "+b8)+": "+new A.U(s,r.i("b(1)").a(A.LF()),r.i("U<1,b>")).B(0," \u203a "),B.h,b2,b2)],q)
if(c1.p3!=="query")r.push(new A.f("query.open",b2,b2,B.d,b2,"Angewendete Schritte",new A.uc(c1),"Die Schritte neben den Daten: ansehen, \xe4ndern, hinzuf\xfcgen",!1,!1,b2,b2,B.c))
return A.c([new A.M(B.j,r,b2)],q)}s=A.c([],t.t)
for(r=A.G(c1.y.h(0,"tables")),q=r.length,p=0;p<r.length;r.length===q||(0,A.o)(r),++p){o=r[p]
if(!J.j(o.h(0,b3),c2.h(0,b3)))n=J.j(o.h(0,"kind"),b4)||J.j(o.h(0,"kind"),"derived")
else n=!1
if(n)s.push(o)}m=new A.ut(s)
l=new A.ux(m)
r=t.Y.a(c0.h(0,"join"))
k=r==null?b2:r.H(0,b7,b8)
r=k==null
q=r?b2:k.h(0,"on")
n=t.g
n.a(q)
q=n.a(q==null?b2:A.T(q,b8))
j=q==null?b2:J.bn(q,b7)
q=n.a(c0.h(0,"group"))
i=J.bn(q==null?B.l:q,b7)
h=A.G(c0.h(0,"values"))
q=t.P
n=A.R(m.$1(c0.h(0,b5)),q)
g=m.$1(r?b2:k.h(0,b4))
f=g.length
e=j==null
p=0
for(;p<g.length;g.length===f||(0,A.o)(g),++p){d=g[p]
c=d.h(0,b3)
if(!J.j(c,e?b2:j.$ti.y[1].a(J.a1(j.a,1)))){c=A.eg(b2,b2,b7,b8)
c.u(0,d)
c.j(0,b3,J.DE(l.$1(c0.h(0,b5)),d.h(0,b3))?A.a(d.h(0,b3))+"_"+A.a(k.h(0,b4)):d.h(0,b3))
n.push(c)}}b7=t.s
b8=A.c([],b7)
for(g=n.length,p=0;p<n.length;n.length===g||(0,A.o)(n),++p)b8.push(A.n(n[p].h(0,b3)))
b=new A.uz(c1,c0)
a=new A.ua(b8,i,b,h)
a0=new A.ub(b8,i,b,h,new A.uv(i,h))
a1=new A.uy(b,i,h)
a2=new A.uw()
g=A.D(n)
f=g.i("A(1)")
g=g.i("y<1>")
c=A.T(new A.y(n,f.a(new A.ud()),g),q)
a3=c==null?b2:J.a1(c,b3)
g=A.T(new A.y(n,f.a(new A.ue()),g),q)
a4=g==null?b2:J.a1(g,b3)
b7=A.c([],b7)
if(a3!=null)b7.push(A.a(a3)+" > 0")
if(a4!=null)b7.push(A.a(a4)+" = \u2026")
a5=B.b.B(b7," und ")
b7=t.T
g=A.c([],b7)
if(c2.h(0,"failed")!=null)g.push(new A.M(B.j,A.c([new A.k("L\xe4sst sich nicht neu berechnen: "+A.kb(A.n(c2.h(0,"failed")))+" Sie zeigt die Zeilen von vorher.",B.p,b2,b2)],b7),b2))
if(c1.gR()){f=c1.y
f=J.j(f==null?b2:f.h(0,"pending"),!0)}else f=!1
if(f)g.push(new A.M(B.j,A.c([B.ds],b7),b2))
f=t.I
c=A.c([],f)
for(a6=s.length,p=0;p<s.length;s.length===a6||(0,A.o)(s),++p){o=s[p]
c.push(new A.C(A.n(o.h(0,b3)),A.n(o.h(0,b3))))}a6=A.a5(c0.h(0,b5))
a7=A.c([B.cI],f)
for(a8=s.length,p=0;p<s.length;s.length===a8||(0,A.o)(s),++p){o=s[p]
if(!J.j(o.h(0,b3),c0.h(0,b5)))a7.push(new A.C(A.n(o.h(0,b3)),A.n(o.h(0,b3))))}s=A.a5(r?b2:k.h(0,b4))
if(s==null)s=""
s=A.c([B.dW,new A.bG(c,a6,new A.ul(b),b6),B.eq,new A.bG(a7,s,new A.um(b,l,c0),b6)],b7)
if(!r&&!e){r=A.c([],f)
for(e=l.$1(c0.h(0,b5)),c=e.length,p=0;p<e.length;e.length===c||(0,A.o)(e),++p){d=e[p]
r.push(new A.C(d,d))}e=j.a
c=J.ad(e)
a6=j.$ti.y[1]
a7=a6.a(c.h(e,0))
f=A.c([],f)
for(a8=l.$1(k.h(0,b4)),a9=a8.length,p=0;p<a8.length;a8.length===a9||(0,A.o)(a8),++p){d=a8[p]
f.push(new A.C(d,A.a(k.h(0,b4))+"."+d))}B.b.u(s,A.c([B.em,new A.bG(r,a7,new A.un(b,k,j),""),B.e5,new A.bG(f,a6.a(c.h(e,1)),new A.uo(b,k,j),"")],b7))}r=c0.h(0,"filter_text")
if(r==null)r=c0.h(0,"filter")
r=A.a(r==null?"":r)
f=a5.length===0?"Filter: nur Zeilen, f\xfcr die gilt \u2026":"Filter, z. B. "+a5
s.push(new A.as(b2,b2,b2,!1,b2,new A.up(b8,c1),r,new A.uq(b,b8,c1),f,"Bedingungen an die Zeilen der Quelle: Spalte, Vergleich, Wert; mehrere mit \xbbund\xab. Oder ein Polars-Ausdruck, der mit pl. beginnt.",!1,!0,!1))
g.push(new A.M(B.j,s,b2))
s=A.c([B.eD],b7)
for(b8=n.length,p=0;p<n.length;n.length===b8||(0,A.o)(n),++p)s.push(new A.ur(n[p],i,h,a1,a0,a).$0())
b8=c1.ga4()
r=A.D(b8)
q=A.T(new A.y(b8,r.i("A(1)").a(new A.us(c0)),r.i("y<1>")),q)
b8=A.G(q==null?b2:J.a1(q,"measures"))
r=b8.length
p=0
for(;p<b8.length;b8.length===r||(0,A.o)(b8),++p)s.push(new A.uf(h,b8[p],b,c1).$0())
b8=A.c([B.dI],b7)
if(i.gl(0)===0)b8.push(B.dG)
for(r=i.$ti,q=new A.S(i,i.gl(0),r.i("S<K.E>")),r=r.i("K.E");q.m();){n=q.d
if(n==null)n=r.a(n)
b8.push(new A.f(b2,b2,b2,B.d,b2,n+" \xd7",new A.ug(b,i,n),"Aus \xbbZeilen\xab nehmen",!1,!1,b2,b2,B.c))}s.push(new A.M(B.ad,b8,a))
b7=A.c([B.ef],b7)
if(h.length===0)b7.push(new A.k(i.gl(0)===0?"alle Spalten":"Zahl anhaken oder hierher ziehen",B.k,b2,b2))
for(b8=h.length,r=t.h,p=0;p<h.length;h.length===b8||(0,A.o)(h),++p){b0=h[p]
q=A.a(a2.$1(b0))
n=A.c([],r)
if(b0.h(0,"expr")==null&&!J.j(b0.h(0,"how"),"count"))for(b1=0;b1<8;++b1){f={}
e=B.a_[b1]
f.a=null
f.a=e.a
n.push(new A.f(b2,b2,b2,B.d,b2,e.b,new A.uh(f,b,h,b0),b2,J.j(b0.h(0,"how"),f.a),!1,b2,b2,B.c))}if(b0.h(0,"expr")==null&&!J.j(b0.h(0,"how"),"count"))n.push(B.z)
n.push(new A.f("remove",b2,b2,B.d,b2,"Feld entfernen",new A.ui(b,h,b0),b2,!1,!1,b2,b2,B.c))
b7.push(new A.f(b2,b2,b2,n,b2,q+" \u25be",b2,"Wie zusammengefasst wird; entfernen",!1,!1,b2,b2,B.c))}if((!i.gL(i)||h.length!==0)&&!B.b.aL(h,new A.uj()))b7.push(new A.f("add.count",b2,b2,B.d,b2,"+ Anzahl",new A.uk(a0),"Wie viele Zeilen jede Gruppe hat",!1,!1,b2,b2,B.c))
s.push(new A.M(B.ad,b7,a0))
g.push(new A.M(B.j,s,b2))
return g},
IZ(g3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0,c1,c2,c3,c4,c5,c6,c7,c8,c9,d0,d1,d2,d3,d4,d5,d6,d7,d8,d9,e0,e1,e2,e3,e4,e5,e6,e7,e8,e9=null,f0="kind",f1="name",f2="derived",f3="table",f4="chart",f5="table.banded",f6="table.totals",f7="table.filters",f8="pivot.refresh",f9="pivot.source",g0="Zeile",g1="Zeilen",g2=g3.gO()
if(g2==null)return B.bk
s=J.j(g2.h(0,f0),"cells")
r=J.j(g2.h(0,f0),"stack")
q=A.G(g2.h(0,"columns"))
p=t.N
o=t.P
n=A.r(p,o)
for(m=q.length,l=0;l<q.length;q.length===m||(0,A.o)(q),++l){k=q[l]
n.j(0,A.n(k.h(0,f1)),k)}j=A.vM(g3)
m=t.t
if(s){i=t.z
h=A.c([A.e(["name","name","dtype","String"],p,i),A.e(["name","cell","dtype","String"],p,i),A.e(["name","value","dtype",""],p,i)],m)}else{i=A.c([],m)
for(g=q.length,f=t.z,l=0;l<q.length;q.length===g||(0,A.o)(q),++l){k=q[l]
e=A.c([k],m)
if(B.b.q(j,k.h(0,f1))){d=k.h(0,"polars")
d=A.eT(d==null?k.h(0,"dtype"):d)
if(d==null)d=B.bK
c=d.length
b=0
for(;b<d.length;d.length===c||(0,A.o)(d),++b){a=d[b]
a0=a.a
a1=a.b
a=A.r(p,f)
a.j(0,f1,A.a(k.h(0,f1))+"."+a0)
a.j(0,"dtype",A.M4(a1))
a.j(0,"polars",a1)
a.j(0,"of",k.h(0,f1))
a.j(0,"field",a0)
if(k.h(0,"logic")!=null||J.j(k.h(0,f2),!0)||k.h(0,"expr")!=null)a.j(0,f2,!0)
e.push(a)}}B.b.u(i,e)}h=i}a2=new A.tP(g3)
a3=J.j(g2.h(0,f0),f3)||r
m=t.Y
i=m.a(g2.h(0,f2))
a4=i==null?e9:i.H(0,p,t.z)
if(a4==null)a5=e9
else{i=A.GT(a4)
if(i==null){i=A.r(p,t.z)
g=A.T(A.dY(a4),o)
i.j(0,"source",g==null?e9:J.a1(g,f3))
g=a4.h(0,f4)
if(g!=null)i.j(0,f4,g)
a5=i}else a5=i}i=a5==null
a6=!i
g=i?e9:a5.h(0,"group")
t.g.a(g)
a7=J.bn(g==null?B.l:g,p)
a8=A.G(i?e9:a5.h(0,"values"))
a9=J.j(g2.h(0,f0),f3)||a6
b0=A.G(g2.h(0,"members"))
b1=h.length
b2=a3&&g3.ax!=null
g=g3.ay
b3=g+(b2?1:0)
g=g3.ax
if(g!=null){g.b=b1+(a9?1:0)
g.a=b3
g.d=a9?1:0
g.c=b2?1:0}b4=A.a(g3.c.a)+"|"+A.a(g2.h(0,f1))
b5=!g3.aP("nototals").q(0,b4)
b6=!g3.aP("nofilters").q(0,b4)
b7=!g3.aP("nofields").q(0,b4)
b8=new A.tT(g3,b4)
g=g3.y
g=m.a(g==null?e9:g.h(0,"layout"))
g=m.a(g==null?e9:g.h(0,g2.h(0,f1)))
b9=g==null?e9:g.H(0,p,t.z)
if(b9==null)b9=B.D
g=m.a(b9.h(0,"widths"))
c0=g==null?e9:g.H(0,p,t.z)
if(c0==null)c0=B.D
g=A.aw(b9.h(0,"frozen"))
c1=g==null?e9:B.f.aj(g)
if(c1==null)c1=0
c2=new A.r8(g3)
c3=new A.r7()
c4=new A.tU()
c5=new A.tt(r,b0)
c6=new A.tu(g3,s)
if(s)c7=B.aF
else{g=g3.k3
if(g!=null&&g.a[1]===g2.h(0,f1))g=g3.k3.a[3]
else{g=n.h(0,g3.fr)
g=A.a5(g==null?e9:g.h(0,"logic"))}f=A.c([],t.s)
for(e=q.length,l=0;l<q.length;q.length===e||(0,A.o)(q),++l){k=q[l]
if(!J.j(k.h(0,f1),g3.fr))f.push(A.n(k.h(0,f1)))}c7=A.HL(g3,g,f)}g=g3.k3
f=!1
if(g!=null)if(!s)if(g.a[1]===g2.h(0,f1)){g=g3.k4
g=g==null?e9:g.a
g=g===g3.k3.a[3]}else g=f
else g=f
else g=f
c8=g?g3.k4.b:e9
c9=new A.tO(g3)
d0=new A.tV(a9,g3,c3)
d1=new A.r9(b1,h,a2,j,a9,s,a8,a5,c9,g3,c6,c1,c2,a6,a7,g2,d0,c3,new A.tx(c4,g3,b1,h,q),c4,a3,r,c5)
g=t.h
f=A.c([],g)
if(a3)f.push(new A.f("add.row",e9,e9,B.d,e9,"+ Zeile",new A.qg(g3,c5),"Eine Zeile am Ende; in die leere Zeile unter der Tabelle zu tippen legt auch eine an",!1,!1,e9,e9,B.c))
if(a9){e=a6?"Eine berechnete Spalte (name = Formel) \xfcber die Zeilen der Auswertung":"Eine Spalte f\xfcr Daten oder eine berechnete; in den leeren Kopf rechts der Tabelle zu tippen legt auch eine an"
f.push(new A.f("add.column",e9,e9,B.d,e9,"+ Spalte \u2026",new A.qh(g3),e,!1,!1,e9,e9,B.c))}if(J.j(g2.h(0,f0),f3))f.push(new A.f("derive",e9,e9,B.d,e9,"PivotTable",new A.qi(g3,g2),"Fasst diese Tabelle zusammen und folgt ihr: Felder anhaken oder in \xbbZeilen\xab und \xbbWerte\xab ziehen, filtern, mit einer anderen Tabelle verbinden",!1,!1,e9,e9,B.c))
if(a3&&g3.dy.a!==0)f.push(new A.f("rows.drop",e9,e9,B.d,e9,"\u2212 Zeilen ("+g3.dy.a+")",new A.qt(g3),e9,!1,!1,e9,e9,B.c))
g=A.c([],g)
if(a3&&!r)g.push(new A.f("replace",e9,e9,B.d,e9,"Ersetzen \u2026",new A.qE(g3,n),"In den Daten der Tabelle suchen und ersetzen (die gew\xe4hlte Spalte, sonst alle)",!1,!1,e9,e9,B.c))
g.push(new A.f("save.view",e9,e9,B.d,e9,"Neue Ansicht \u2026",new A.qI(g3),"Filter und Sortierung unter einem Namen merken",!1,!1,e9,e9,B.c))
g.push(new A.f("table.to.excel",e9,e9,B.d,e9,"Als Excel-Datei \u2026",new A.qJ(g3),"Diese Tabelle (die Zeilen der Ansicht) als Excel-Datei mit einer Excel-Tabelle",!1,!1,e9,e9,B.c))
g.push(new A.f("copy.table",e9,e9,B.d,e9,"Tabelle kopieren",new A.qK(g3,h,c4),"Die ganze Tabelle (die Zeilen der Ansicht) in die Zwischenablage, wie Excel sie einf\xfcgt",!1,!1,e9,e9,B.c))
g.push(new A.f("csv.excel",e9,e9,B.d,e9,"CSV f\xfcr Excel",new A.qL(g3),"Eine CSV-Datei, wie Excel auf Deutsch sie \xf6ffnet",!1,!1,e9,e9,B.c))
g.push(new A.f("csv",e9,e9,B.d,e9,"CSV (UTF-8)",new A.qM(g3),e9,!1,!1,e9,e9,B.c))
e=!r
if(e)g.push(new A.f("parquet",e9,e9,B.d,e9,"Parquet",new A.qN(g3),"Die Parquet-Datei mit ihrer Notiz",!1,!1,e9,e9,B.c))
B.b.u(f,g)
g=f.length
d=g3.cr
l=0
for(;l<f.length;f.length===g||(0,A.o)(f),++l){d2=f[l]
c=d2.a
if(c!=null)d.j(0,c,d2)
for(c=d2.d,a=c.length,b=0;b<c.length;c.length===a||(0,A.o)(c),++b){d3=c[b]
d4=d3.a
if(d4!=null)d.hw(d4,new A.qj(d3))}}if(a9&&!s){m=m.a(g2.h(0,"style"))
if(m==null)m=B.R
d5=m.H(0,p,t.X)
d6=J.j(d5.h(0,"banded"),!0)
d.j(0,f5,new A.f(f5,e9,e9,B.d,e9,(d6?"\u2611":"\u2610")+" Geb\xe4nderte Zeilen",new A.qk(g3,d5,d6),"Jede zweite Zeile leicht gef\xe4rbt; so steht es auch in der Excel-Datei",d6,!1,e9,e9,B.c))}d.j(0,f6,new A.f(f6,e9,e9,B.d,e9,(b5?"\u2611":"\u2610")+" Ergebniszeile",new A.ql(b8),"Unter der Tabelle die Summe jeder Zahlenspalte",b5,!1,e9,e9,B.c))
p=!s
if(p)d.j(0,f7,new A.f(f7,e9,e9,B.d,e9,(b6?"\u2611":"\u2610")+" Schaltfl\xe4che \xbbFilter\xab",new A.qm(b8),"Im Kopf jeder Spalte ein Feld zum Filtern",b6,!1,e9,e9,B.c))
if(a3&&e&&g3.gbE()!=="read")d.j(0,"dedupe",new A.f("dedupe",e9,e9,B.d,e9,"Duplikate entfernen",new A.qn(g3,g2),"Zeilen, die genau wie eine dar\xfcber sind, fallen weg; die erste bleibt",!1,!1,e9,e9,B.c))
if(a6){d.j(0,"fields",new A.f("fields",e9,e9,B.d,e9,(b7?"\u2611":"\u2610")+" Feldliste",new A.qo(b8),"\xdcber der PivotTable: woraus sie gemacht ist, je Gruppe und Werte",b7,!1,e9,e9,B.c))
d.j(0,f8,new A.f(f8,e9,e9,B.d,e9,"Aktualisieren",new A.qp(g3,a4),"Die PivotTable aus ihrer Quelle neu rechnen",!1,!1,e9,e9,B.c))
d.j(0,f9,new A.f(f9,e9,e9,B.d,e9,"Datenquelle \xe4ndern \u2026",new A.qq(g3,g2,a5,a4),"Die Tabelle, aus der die PivotTable gemacht ist",!1,!1,e9,e9,B.c))}d7=a6?A.Je(g3,g2,a5,a7,a8):B.d
m=d7.length
if(m!==0)d.j(0,f4,new A.f(f4,e9,e9,d7,e9,"Diagramm \u25be",e9,"Die PivotTable als Diagramm \xfcber ihren Zeilen",!1,!1,e9,e9,B.c))
d8=!p||g3.fr==null?-1:B.b.bQ(h,new A.qr(g3))
if(d8>=0)for(m=d1.$2(-1,d8),g=m.length,l=0;l<m.length;m.length===g||(0,A.o)(m),++l){d2=m[l]
f=d2.a
if(f!=null)d.hw(f,new A.qs(d2))}m=A.R(A.Jk(g3),t.j9)
B.b.u(m,A.Jc(g3))
B.b.u(m,A.IX(g3))
g=A.n(g2.h(0,f1))
f=g2.h(0,f0)
e=B.C.h(0,f)
f=e==null?A.a(f):e
e=g2.h(0,"sheet")
if(A.a(e==null?"":e).length===0)e=""
else{e=A.a(g2.h(0,"sheet"))
d=g2.h(0,"ref")
d=A.a(d==null?"":d).length===0?"":"!"+A.a(g2.h(0,"ref"))
d=" \xb7 "+e+d
e=d}d=a6?"Ergibt sich aus anderen Tabellen und folgt ihnen; ihre Zeilen \xe4ndert man dort":e9
c=g3.Q.c
a=g3.ay
d4=g3.ch
d9=a===d4
e0=""+d4+" "
if(d9)a=e0+(d4===1?g0:g1)
else{d4=d4===1?g0:g1
d4=""+a+" von "+(e0+d4)
a=d4}d4=d9?B.h:B.n
d9=t.T
d4=A.c([new A.k(g,B.n,e9,e9),new A.k(f+e,B.h,d,e9),new A.as(e9,e9,e9,!1,e9,e9,c,new A.qu(g3),"Suchen \u2026",e9,!1,!1,!1),new A.k(a,d4,e9,e9)],d9)
for(g=g3.Q.a,g=new A.aG(g,A.z(g).i("aG<1,2>")).gD(0);g.m();){e1=g.d
d4.push(new A.f(e9,e9,e9,B.d,e9,e1.a+": "+e1.b+" \xd7",new A.qv(g3,e1),"Diesen Filter aufheben",!1,!1,e9,e9,B.c))}e2=A.J6(g3,h)
if(typeof e2=="string")d4.push(new A.k(e2,B.h,"Die gew\xe4hlten Zellen",e9))
m.push(new A.M(B.j,d4,e9))
if(a6&&b7)B.b.u(m,A.J0(g3,g2))
else if(i)B.b.u(m,A.Jd(g3,g2))
g=i?e9:A.IY(g3,a5)
if(g!=null)m.push(g)
B.b.u(m,A.J2(g3,n,c7))
e3=g3.fx
g=t.fe
e4=e9
f=!1
if(g.b(e3)){e5=e3.a
e4=e3.b
f=e4===g3.fr&&p}else e5=e9
if(f){f=A.c_(g3,e5)
f=f==null?e9:f.a.h(0,e4)
e=n.h(0,e4)
e6=A.GX(f,c4.$1(e==null?B.D:e))
if(g.b(e6)){e7=t.a.a(e6.a)
e8=t.bO.a(e6.b)
if(typeof e5!=="number")return e5.cL()
g=e8.length
f=g===1?g0:g1
f=A.c([new A.k(A.a(e4)+", Zeile "+(e5+1)+": "+(""+g+" "+f),B.n,e9,e9)],d9)
if(e8.length>50)f.push(B.e1)
if(g3.p3!=="inspect")f.push(new A.f("inspect.open",e9,e9,B.d,e9,"Bearbeiten \u2026",A.JK(g3),"Die Zeilen dieser Zelle neben den Daten \xe4ndern",!1,!1,e9,e9,B.c))
g=A.c([],t.G)
for(e=A.ah(e8,0,A.aF(50,"count",t.S),A.D(e8).c),d=e.$ti,e=new A.S(e,e.gl(0),d.i("S<Q.E>")),d=d.i("Q.E");e.m();){c=e.d
if(c==null)c=d.a(c)
a=A.c([],d9)
for(c=J.Y(c);c.m();)a.push(new A.k(c.gp(),B.c,e9,e9))
g.push(new A.aV(a,!1))}B.b.u(m,A.c([new A.M(B.j,f,e9),new A.bd(e7,g,!1)],d9))}}if(a9&&p&&i)m.push(A.J5(g3))
i=g3.y1
if(i>0&&p){g=i===1?"Zeile verst\xf6\xdft":"Zeilen versto\xdfen"
f=g3.Q.d
e=f?"Alle Zeilen zeigen":"Nur diese Zeilen zeigen"
m.push(new A.M(B.j,A.c([new A.k(""+i+" "+g+" gegen eine Regel einer Spalte (rot umrandet).",B.p,e9,e9),new A.f("only.broken",e9,e9,B.d,e9,e,new A.qw(g3),e9,f,!1,e9,e9,B.c)],d9),e9))}if(g3.RG&&p)B.b.u(m,new A.qO(a9,s,r,g2,q,d0,g3,c4).$0())
else{p=A.c([],t.iT)
for(o=A.aQ(h,0,o),i=J.Y(o.a),g=o.b,o=new A.a6(i,g,A.z(o).i("a6<1>"));o.m();){f={}
e=o.c
e=e>=0?new A.C(g+e,i.gp()):A.X(A.af())
f.a=f.b=null
f.b=e.a
f.a=e.b
p.push(new A.qx(f,s,a2,g3,c4,a7,a8,a5,c9,c7,c6,a9,d0,c0,c2,b6).$0())}if(a9){o=!g3.gR()||A.bY(g3,g3.c.c)?"":". Danach arbeiten Sie ohne die Mappe weiter (es wird vorher gefragt)."
p.push(A.F1("",!1,e9,!0,B.A,e9,"",e9,new A.qy(g3),e9,new A.qz(),e9,"Neue Spalte: ihren Namen hier eintippen (mit \xbb= Formel\xab dahinter eine berechnete), oder einen Wert in eine ihrer Zellen"+o,"",B.d,e9))}o=g3.ax
i=c1<b1?c1:0
g=o==null
f=!g
e=!f||!a3||r?e9:new A.qA(g3,b1,h)
g=g?e9:new A.qB(g3,b1,h,c4)
f=!f||!a3||r?e9:new A.qC(g3,b1,h)
d=A.c([],t.bZ)
for(c=h.length,l=0;l<h.length;h.length===c||(0,A.o)(h),++l)d.push(new A.qD(b5,g3,h[l]).$0())
if(a9)d.push(B.a7)
m.push(A.DJ(new A.q1(b1,g3,h,a3,c3,r,c6,c5,new A.r6(c4),s,n,g2,c4,c8,a5),p,g,new A.qF(g3),e,d,b2,i,new A.qG(g3,a3),d1,e9,o,f,b3,new A.qH(g3)))}return m},
ez(a,b,c){return A.J8(a,b,c)},
J8(a,b,c){var s=0,r=A.w(t.H),q,p,o
var $async$ez=A.x(function(d,e){if(d===1)return A.t(e,r)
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
return A.h(A.cd(a),$async$ez)
case 7:e=!e
case 6:case 4:if(e){s=1
break}if(a.fr===b)a.fr=c
s=8
return A.h(a.G("rename_column",A.e(["region",a.c.c,"name",b,"to",c],t.N,t.z),new A.uW(p,b)),$async$ez)
case 8:case 1:return A.u(q,r)}})
return A.v($async$ez,r)},
dJ(a,b,c){var s=0,r=A.w(t.H),q
var $async$dJ=A.x(function(d,e){if(d===1)return A.t(e,r)
for(;;)switch(s){case 0:s=3
return A.h(A.cd(a),$async$dJ)
case 3:if(!e){s=1
break}s=4
return A.h(a.G("move_column",A.e(["region",a.c.c,"name",b,"at",c],t.N,t.z),new A.uT(b)),$async$dJ)
case 4:case 1:return A.u(q,r)}})
return A.v($async$dJ,r)},
J6(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g=null,f=a.ax
if(f!=null){s=f.x
s=s==null||s.P(0,f.w)}else s=!0
if(s)return g
s=f.gcD().a
r=s[0]
q=s[1]
p=s[2]
o=s[3]
if(q-r>5000)return g
s=A.c([],t.g2)
for(n=t.P,m=a.as,l=r;l<=q;++l){k=p
for(;;){if(!(k<=o&&k<b.length))break
j=m.h(0,B.e.ai(l,300))
i=g
if(!(j==null)){j=A.cY(j.a,B.e.ao(l,300),n)
if(!(j==null)){if(!(k>=0&&k<b.length))return A.i(b,k)
j=J.a1(j,b[k].h(0,"name"))
i=j}}if(typeof i=="number")s.push(i);++k}}if(s.length===0)return g
h=B.b.az(s,0,new A.uU(),t.n)
return"Summe "+A.aA(h)+" \xb7 Mittel "+A.aA(h/s.length)+" \xb7 Anzahl "+s.length},
Jc(a){var s,r,q,p,o,n,m,l=null,k=a.y,j=A.G(k==null?l:k.h(0,"newer"))
k=a.y
k=k==null?l:k.h(0,"outside")
t.Y.a(k)
s=new A.vx()
r=t.T
q=A.c([],r)
for(p=j.length,o=0;o<j.length;j.length===p||(0,A.o)(j),++o){n=j[o]
q.push(new A.M(B.j,A.c([new A.k(A.a(n.h(0,"file"))+" wurde ge\xe4ndert",B.p,"Die Datei, aus der die Daten kommen, ist neuer als die Daten hier",l),new A.f("refresh.newer",l,l,B.d,l,"Daten aktualisieren \u2026",new A.vu(a,n),l,!1,!1,l,l,B.c)],r),l))}if(k!=null){p=A.c([],t.s)
for(m=J.Y(t.j.a(k.h(0,"files")));m.m();)p.push("\xbb"+A.a(s.$1(m.gp()))+"\xab")
r=A.c([new A.k("Au\xdferhalb der App ge\xe4ndert: "+B.b.B(p,", "),B.p,"Ein anderes Programm hat diese Daten geschrieben",l),new A.f("keep.outside",l,l,B.d,l,"\xc4nderung behalten",new A.vv(a),l,!1,!1,l,l,B.c)],r)
if(J.j(k.h(0,"discard"),!0))r.push(new A.f("discard.outside",l,l,B.d,l,"\xc4nderung verwerfen",new A.vw(a),l,!1,!1,l,l,B.c))
else r.push(B.eN)
q.push(new A.M(B.j,r,l))}return q},
J7(a){var s
A:{if("columns"===a){s="Sie verteilt Werte auf Spalten"
break A}if("calculated"===a){s="Sie hat berechnete Felder oder Elemente"
break A}if("filtered"===a){s="Sie zeigt nur einen Teil der Zeilen (Filter)"
break A}if("grouped"===a){s="Sie fasst Datumswerte oder Zahlen zu Gruppen zusammen"
break A}if("shown_as"===a){s="Sie zeigt Werte als Anteile oder Differenzen"
break A}if("source"===a){s="Ihre Daten kommen aus einer anderen Datei oder Abfrage"
break A}if("no_table"===a){s="Ihre Daten sind hier keine Tabelle"
break A}s=B.a.E(a,"function ")
if(s){s="Sie fasst Werte mit \u203a"+B.a.N(a,9)+"\u2039 zusammen"
break A}s="Sie ist hier nicht nachzubauen"
break A}return s},
IX(b1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=null,b0="name"
if(!b1.gR()||b1.aP("closed").q(0,b1.c.a))return B.N
s=A.jN(b1)
r=b1.c.a
r.toString
q=B.a.W(B.b.ga2(B.a.aC(r,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")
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
else l=(g===1?"Der berechnete Wert stimmt":"Alle "+A.b2(g)+" berechneten Werte stimmen")+" mit Excel \xfcberein."
d=l}else{l=(f===1?"Ein Wert weicht":A.b2(f)+" Werte weichen")+" von Excel ab."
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
a1=B.b.az(a0,0,new A.oT(),t.S)
k=A.c7(t.N)
for(a2=a0.length,n=0;n<a0.length;a0.length===a2||(0,A.o)(a0),++n){a3=A.a(a0[n].h(0,"why"))
a3=A.kc(a3,"function ","",0)
a4=A.q("^_XLFN\\.(_XLWS\\.)?",!0,!1,!1)
k.t(0,A.a7(a3,a4,""))}a5=k.B(0,", ")
k=f>0?B.p:B.c
a2=A.G(b1.y.h(0,"tables")).length
a3=a2===1?"Tabelle":"Tabellen"
a4=A.Ey(s.a,s.b,"")
if(r)a6=""
else{a6=A.aw(h.h(0,"not_compared"))
a6=" ("+A.b2(a6==null?0:a6)+" ohne gespeicherten Wert oder nicht gerechnet)"}a7=t.T
a6=A.c([new A.k("Aus "+q+":",B.n,a9,a9),new A.k(d,k,""+a2+" "+a3+". "+a4+" Verglichen werden die Werte, die Excel in der Datei gespeichert hat, mit denen, die hier gerechnet werden"+a6+".",a9)],a7)
if(e!=null)a6.push(new A.f("show.off",a9,a9,B.d,a9,"zeigen",new A.oU(b1,e),"Zur ersten Zelle, die abweicht",!1,!0,a9,a9,B.c))
if(l.length!==0)a6.push(new A.k("Die Mappe enth\xe4lt "+B.b.B(l,", ")+": Sie bleiben in der Mappe und kommen beim Speichern als Excel-Datei wieder mit.",B.h,a9,a9))
l=A.G(r?a9:h.h(0,"pivot_tables"))
k=l.length
a2=t.f
n=0
for(;n<l.length;l.length===k||(0,A.o)(l),++n){a8=l[n]
if(a2.b(a8.h(0,"spec"))){r=A.a(a8.h(0,b0))
a6.push(new A.f("pivot."+A.a(a8.h(0,b0)),a9,a9,B.d,a9,"PivotTable \u203a"+r+"\u2039 hier \xf6ffnen",new A.oV(b1,a8),"Eine Auswertung von \xbb"+A.a(a8.h(0,"table"))+"\xab mit denselben Zeilen und Werten. Sie folgt den Daten; die Pivot-Tabelle bleibt in der Mappe.",!1,!0,a9,a9,B.c))}else a6.push(new A.k("Pivot \u203a"+A.a(a8.h(0,b0))+"\u2039 bleibt in der Mappe: "+A.J7(A.a(a8.h(0,"why")))+".",B.h,a9,a9))}if(a1>0){r=a1===1?"Zelle benutzt":"Zellen benutzen"
a6.push(new A.k(""+a1+" "+r+" Funktionen, die hier nicht gerechnet werden ("+a5+"): Ihre Werte bleiben, wie Excel sie gespeichert hat.",B.h,a9,a9))}r={}
r.a=r.b=null
if(t.fe.b(o)){r.b=o.a
r.a=p.a(o.b)
a6.push(new A.f("show",a9,a9,B.d,a9,"zeigen",new A.oW(r,b1),"Zur ersten Formel, die \xfcber die Excel-Mappe rechnet, mit dem Grund",!1,!0,a9,a9,B.c))}a6.push(B.M)
a6.push(new A.f("detach",a9,a9,B.d,a9,"Ohne Mappe weiter \u2026",new A.oX(b1),"Sagt zuerst, was aus den Formeln wird. Danach sind die Daten mit ihren Formeln das Dokument.",!1,!1,a9,a9,B.c))
a6.push(new A.f("close",a9,a9,B.d,a9,"\xd7",new A.oY(b1),"Diese Zeile schlie\xdfen",!1,!1,a9,a9,B.c))
return A.c([new A.M(B.j,a6,a9)],a7)},
J2(a5,a6,a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=null,a0="logic",a1="^\\s*=?\\s*\\(?pl\\.",a2="held_rows",a3=a5.fr,a4=a6.h(0,a3)
if(a3==null||a4==null)return B.bR
s=A.a5(a4.h(0,a0))
r=t.g.a(a4.h(0,"reads"))
if(r==null)r=B.l
q=a5.fy
p=a5.k2
if(p!=null){o=p.a
o=o[0]===a5.c.c&&o[1]===a3}else o=!1
p=o?p:a
o=s!=null
if(o){n=A.q(a1,!0,!1,!1)
m="= "+(n.b.test(s)||B.a.q(s,"pl.col(")?s:A.aZ(s,a5.ga7(),!0,!0))}else m=""
n=a5.k3
if(n!=null){n=n.a
l=n[1]===a5.c.c&&n[2]===a3}else l=!1
n=p==null
k=n?a:p.a[2]
if(k==null)k=m
j=a5.ok
i=l?new A.uE(a5,m):a
h=!(!a5.gR()||A.bY(a5,a5.c.c))?"keine Formel (Daten) \u2013 eine Formel eintragen, z. B. = [@qty]*[@price]":'Daten \u2013 eine Formel eintragen, z. B. = menge*preis, = SUMMEWENN(Andere[schl\xfcssel]; schl\xfcssel; Andere[wert]) oder ein Polars-Ausdruck: pl.col("menge").cum_sum()'
g=t.T
h=A.c([new A.k(a3,B.n,a,a),new A.as(new A.uF(a5,a3,m),j,i,!1,a,new A.uG(a5),k,new A.uH(a5,a3),h,a,!0,!0,!0)],g)
if(l)B.b.u(h,A.HJ(a5,m))
else{k=A.c([],g)
if(J.j(a4.h(0,"state"),"kept")){if(!a5.gR()||A.bY(a5,a5.c.c))j="nicht berechnet"
else{j=a5.y
j=J.j(j==null?a:j.h(0,"pending"),!0)?"wartet auf die Mappe":"rechnet \xfcber die Excel-Mappe"}if(!(!a5.gR()||A.bY(a5,a5.c.c))){i=a5.y
i=J.j(i==null?a:i.h(0,"pending"),!0)}else i=!0
i=i?B.Q:B.h
k.push(new A.k(j,i,A.cj(a4.h(0,"why")),a))}else if(o&&a4.h(0,a2)!=null){j=A.I(a4.h(0,a2))
if(!a5.gR()||A.bY(a5,a5.c.c))j=(j===1?"1 Zeile":""+j+" Zeilen")+" nicht berechnet"
else j=(j===1?"1 Zeile rechnet":""+j+" Zeilen rechnen")+" \xfcber die Excel-Mappe"
k.push(new A.k(j,B.Q,A.cj(a4.h(0,"held_why")),a))}else if(o)k.push(B.aQ)
if(o&&a5.gR())k.push(new A.f("as.polars",a,a,B.d,a,"als Polars",new A.uI(a5),"Zeigt unter der Formel, wie Polars sie schreibt (so steht sie im Programm)",a5.cq,!1,a,a,B.c))
f=a4.h(0,"expr")
e={}
e.a=null
j=!1
if(typeof f=="string"){e.a=f
j=!a5.gR()||A.bY(a5,a5.c.c)}if(j)k.push(new A.f("as.excel",a,a,B.d,a,"Als Excel-Formel",new A.uJ(e,a5,a3),"Den Ausdruck von Polars als Formel von Excel schreiben, wo Excel eine daf\xfcr hat",!1,!1,a,a,B.c))
j=J.ad(r)
if(j.gX(r)){i=A.c([B.dY],g)
for(j=j.gD(r);j.m();){d=j.gp()
i.push(A.FJ(a5,A.a(d),a7.h(0,A.a(d))))}k.push(new A.M(B.y,i,a))}if(q!=null){if(q.h(0,a0)!=null){j=q.h(0,a0)
i=A.a(j)
c=A.q(a1,!0,!1,!1)
j="diese Zeile: = "+(c.b.test(i)||B.a.q(i,"pl.col(")?A.a(j):A.aZ(A.a(j),a5.ga7(),!0,!0))}else j="diese Zeile: fester Wert"
k.push(new A.k(j,B.h,a,a))}B.b.u(h,k)}k=A.c([new A.M(B.Z,h,a)],g)
j=!l
if(j&&!n)k.push(new A.M(B.j,A.c([new A.k("Nicht \xfcbernommen: "+p.a[3],B.p,a,a)],g),a))
if(j&&a5.cq&&o&&a5.gR()){o=a5.ex
b=o==null?a:o.h(0,A.a(a5.c.c)+"/"+a3)
A:{if(b==null){o=B.co
break A}o=J.j(b.h(0,"how"),"rest")
if(o){o=new A.M(B.j,A.c([new A.k("Noch nicht in Polars: "+A.cj(b.h(0,"reason")),B.p,a,a)],g),a)
break A}o=new A.k(A.a(b.h(0,"code")),B.a5,a,a)
break A}k.push(o)}return k},
jo(a){return A.J4(a)},
J4(a){var s=0,r=A.w(t.H),q=1,p=[],o,n,m,l,k,j,i,h,g,f
var $async$jo=A.x(function(b,c){if(b===1){p.push(c)
s=q}for(;;)switch(s){case 0:q=3
l=t.N
o=A.r(l,t.P)
g=A
f=J
s=6
return A.h(a.S("polars",A.e(["store",a.c.a],l,t.z)),$async$jo)
case 6:l=g.G(f.a1(c,"items")),k=l.length,j=0
case 7:if(!(j<l.length)){s=9
break}n=l[j]
J.aO(o,A.a(J.a1(n,"region"))+"/"+A.a(J.a1(n,"name")),n)
case 8:l.length===k||(0,A.o)(l),++j
s=7
break
case 9:a.shu(o)
q=1
s=5
break
case 3:q=2
h=p.pop()
m=A.ae(h)
a.shu(B.c3)
a.a9(A.a(m),!0)
s=5
break
case 2:s=1
break
case 5:return A.u(null,r)
case 1:return A.t(p.at(-1),r)}})
return A.v($async$jo,r)},
c0(a,b,c,d){return A.Jb(a,b,c,d)},
Jb(a,b,c,d){var s=0,r=A.w(t.H),q=1,p=[],o,n,m,l,k,j,i,h
var $async$c0=A.x(function(e,f){if(e===1){p.push(f)
s=q}for(;;)switch(s){case 0:k=B.a.v(B.a.W(B.a.v(d),A.q("^=",!0,!1,!1),""))
j=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
i=j.b.test(k)||B.a.q(k,"pl.col(")?k:A.k8(k,a.ga7())
q=3
o=A.r(t.N,t.z)
J.aO(o,"store",a.c.a)
J.kg(o,a.ee(a.c.a))
J.aO(o,"region",b)
J.aO(o,"name",c)
if(J.aq(i)!==0)J.aO(o,"logic",i)
s=6
return A.h(a.S("set_logic",o),$async$c0)
case 6:n=f
a.k2=null
a.ac(a.bl(n))
q=1
s=5
break
case 3:q=2
h=p.pop()
m=A.ae(h)
a.k2=new A.hk([b,c,d,A.a(m)])
s=5
break
case 2:s=1
break
case 5:o=a.p2
if(o!=null)o.bg()
a.ok=null
a.sbY(null)
a.k3=null
s=7
return A.h(a.a8(),$async$c0)
case 7:return A.u(null,r)
case 1:return A.t(p.at(-1),r)}})
return A.v($async$c0,r)},
FJ(a,b,c){var s,r,q,p=A.q("^(.+?)(\\.|\\[)",!0,!1,!1).Y(b)
if(p==null)s=null
else{p=p.b
if(1>=p.length)return A.i(p,1)
s=p[1]}p=a.ga4()
r=A.D(p)
q=A.T(new A.y(p,r.i("A(1)").a(new A.uV(s)),r.i("y<1>")),t.P)
if(q==null)p=new A.k(b,B.af,null,c)
else{p=a.c
p=a.jl(b,new A.a8(p.a,p.b,A.n(q.h(0,"name"))),B.af)}return p},
Jj(a){return a.k(new A.wg(a))},
FN(a){return new A.wk(a)},
Jl(a){return new A.wi(a)},
jC(a){return!a.gR()||a.aP("confirmed").q(0,a.c.a)},
FO(a){return B.b.aL(a.ga4(),new A.wl())},
FP(a){var s,r=null,q=A.c([new A.f("start",r,r,B.d,r,"Alle Dateien",new A.wo(a),"Alle Mappen und Datens\xe4tze des Ordners; hier kommt Neues dazu",!1,!1,r,r,B.c)],t.h)
if(a.y!=null)s=a.c.b===B.i||a.gR()
else s=!1
if(s){s=a.gR()?"Die Mappe in ihrer urspr\xfcnglichen Form mit den Daten von jetzt (Strg/\u2318 S)":"Jede Tabelle ein Blatt mit einer Excel-Tabelle, Formeln, wo Excel sie haben kann"
q.push(new A.f("to.excel",r,r,B.d,r,"Speichern unter \u2026",new A.wp(a),s,!1,!1,r,r,B.c))}if(a.gR())q.push(new A.f("detach",r,r,B.d,r,"Ohne Mappe weiter \u2026",new A.wq(a),"Die Daten mit ihren Formeln sind von da an das Dokument: Tabellen und Spalten lassen sich anlegen, umbenennen und l\xf6schen. Die Mappe wird nicht mehr gebraucht.",!1,!1,r,r,B.c))
return q},
w6(a){var s=0,r=A.w(t.H),q,p,o,n
var $async$w6=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:n=a.c.a
n.toString
a.be("confirmed",n,!0)
a.e=!1
n=a.ga4()
q=A.D(n)
q=new A.y(n,q.i("A(1)").a(new A.w7()),q.i("y<1>")).gl(0)
n=q===1?"Tabelle":"Tabellen"
a.ac(""+q+" "+n+" \xfcbernommen: Sie sind jetzt Ihre Datenbank. Als N\xe4chstes: auswerten (Einf\xfcgen \u203a PivotTable).")
n=a.ga4()
q=A.D(n)
p=t.P
o=A.T(new A.y(n,q.i("A(1)").a(new A.w8()),q.i("y<1>")),p)
if(o==null)o=A.T(a.ga4(),p)
n=a.c
s=2
return A.h(a.ak(new A.a8(n.a,B.i,A.a5(o==null?null:o.h(0,"name")))),$async$w6)
case 2:return A.u(null,r)}})
return A.v($async$w6,r)},
Jm(a){return new A.wj(a)},
Jh(a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=null,a0="PivotTable",a1="name",a2="derived",a3=a7.ga4(),a4=A.D(a3),a5=a4.i("y<1>"),a6=A.R(new A.y(a3,a4.i("A(1)").a(new A.w9()),a5),a5.i("p.E"))
a3=a7.ga4()
a4=A.D(a3)
a5=a4.i("y<1>")
s=A.R(new A.y(a3,a4.i("A(1)").a(new A.wa()),a5),a5.i("p.E"))
a3=a7.y
a3=a3==null?a:a3.h(0,"folder")
r=A.a(a3==null?"":a3)
a3=a6.length
a4=a3===1?"Tabelle":"Tabellen"
a5=s.length
if(a5===0)a5=""
else{q=a5===1?a0:"PivotTables"
q=" und "+(""+a5+" "+q)
a5=q}q=r.length===0
p=q?"":" "+r
o=t.T
p=A.c([B.ey,new A.k(""+a3+" "+a4+a5+", jede als Datei im Ordner"+p+". Andere Programme lesen sie dort (Python, DuckDB, Power BI: Sie finden die Tabellen in catalog.json, f\xfcr DuckDB in connect.sql).",B.c,a,a)],o)
if(a7.gR()&&!A.jC(a7))B.b.u(p,A.c([B.eQ,new A.M(B.j,A.c([new A.f("confirm.all",a,a,B.d,a,"Alle \xfcbernehmen",new A.wb(a7),"Die erkannten Tabellen als Ihre Datenbank \xfcbernehmen",!1,!1,a,a,B.c),B.dq],o),a)],o))
a3=A.c([],t.G)
for(a4=a7.ga4(),a5=a4.length,n=a7.dx,m=t.f,l=t.N,k=t.z,j=t.P,i=0;i<a4.length;a4.length===a5||(0,A.o)(a4),++i){h=a4[i]
g=a7.fW(A.a(h.h(0,a1)),new A.a8(a7.c.a,B.i,A.a(h.h(0,a1))),"Die Tabelle zeigen")
if(h.h(0,a2)!=null)f=a0
else{f=h.h(0,"kind")
e=B.C.h(0,f)
f=e==null?A.a(f):e}e=a7.c
d=a7.y
e=n.h(0,A.a(e.a)+"|"+A.a(d==null?a:d.h(0,"version"))+"|"+A.a(h.h(0,a1)))
e=A.a(e==null?"":e)
d=A.G(h.h(0,"columns")).length
if(h.h(0,a2)!=null){c=A.T(A.dY(m.a(h.h(0,a2)).H(0,l,k)),j)
c="aus "+A.a(c==null?a:J.a1(c,"table"))}else{c=h.h(0,"sheet")
c=A.a(c==null?"":c)
b=h.h(0,"ref")
c+=A.a(b==null?"":b).length===0?"":"!"+A.a(h.h(0,"ref"))}c=A.c([g,new A.k(f,B.h,a,a),new A.k(e,B.c,a,a),new A.k(""+d,B.c,a,a),new A.k(c,B.h,a,a)],o)
g=a7.y
f=!1
if(J.j(g==null?a:g.h(0,"workbook"),!0))if(J.j(h.h(0,"kind"),"table")){g=h.h(0,"ref")
g=A.a(g==null?"":g).length!==0}else g=f
else g=f
if(g)c.push(new A.f("table.change",a,a,B.d,a,"\xc4ndern \u2026",new A.wc(a7,h),"Wo die Daten dieser Tabelle stehen, anders angeben",!1,!1,a,a,B.c))
else c.push(B.I)
a3.push(new A.aV(c,!1))}p.push(new A.bd(B.bo,a3,!1))
if(!q)p.push(new A.f("show.folder",a,a,B.d,a,"Ordner zeigen",new A.wd(a7,r),"Der Ordner mit den Dateien der Tabellen",!1,!1,a,a,B.c))
return p},
Ji(a){var s,r,q,p,o,n,m,l=null,k=A.r(t.u,t.q)
for(s=A.FP(a),r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
k.j(0,p.a,p)}s=t.T
r=A.c([new A.f("file.back",l,l,B.d,l,"\u2190 Zur\xfcck",A.Jl(a),"Zur\xfcck zu den Daten",!1,!1,l,l,B.c)],s)
if(a.y!=null){o=A.c([B.dK],s)
B.b.u(o,A.Jh(a))
if(a.gR()){n=a.c.a
n.toString
n=A.c([B.du,new A.k("Die Daten kommen aus "+B.a.W(B.b.ga2(B.a.aC(n,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")+". Die Datei selbst bleibt, wie sie war; ihre Formeln rechnen hier mit.",B.c,l,l)],s)
m=k.h(0,"detach")
if(m!=null)n.push(m)
B.b.u(o,n)}o.push(B.e2)
o.push(B.eO)
o.push(new A.f("file.history",l,l,B.d,l,"Versionsverlauf",new A.we(a),"Die \xc4nderungen bisher, neben den Daten",!1,!1,l,l,B.c))
o.push(B.dZ)
n=k.h(0,"to.excel")
if(n!=null)o.push(n)
B.b.u(r,o)}r.push(B.ep)
k=k.h(0,"start")
if(k!=null)r.push(k)
r.push(B.dl)
r.push(B.eF)
if(a.gR())r.push(new A.f("file.program",l,l,B.d,l,"Programm",new A.wf(a),"Die Formeln als Python-Projekt auf Polars",!1,!1,l,l,B.c))
return A.c([new A.M(B.v,r,l)],s)},
Jk(a){var s,r,q,p,o=null,n=!0
if(a.y!=null)if(a.gbE()!=="read")if(!a.aP("steps").q(0,a.c.a))n=A.jC(a)&&A.FO(a)
if(n)return B.N
s=a.cr.h(0,"derive")
n=a.gR()?"Mappe ge\xf6ffnet":"Daten da"
r=t.T
n=A.c([B.dQ,new A.k("\u2460 "+n+" \u2713",B.h,o,o)],r)
if(A.jC(a))n.push(B.dL)
else n.push(new A.f("step.confirm",o,o,B.d,o,"\u2461 Tabellen best\xe4tigen",A.FN(a),"Sehen, welche Tabellen erkannt wurden, und sie \xfcbernehmen",!1,!1,o,o,B.c))
if(A.FO(a))n.push(B.dm)
else{if(!A.jC(a))q=o
else q=s==null?o:s.r
if(!A.jC(a))p="Zuerst die Tabellen \xfcbernehmen"
else p=s==null?"Zuerst eine Tabelle mit Daten zeigen":"Eine PivotTable aus dieser Tabelle: zusammengefasst je Wert einer Spalte"
n.push(new A.f("step.pivot",o,o,B.d,o,"\u2462 PivotTable einf\xfcgen",q,p,!1,!1,o,o,B.c))}n.push(B.M)
n.push(new A.f("steps.close",o,o,B.d,o,"\xd7",new A.wh(a),"Diese Zeile nicht mehr zeigen",!1,!1,o,o,B.c))
return A.c([new A.M(B.j,n,o)],r)},
jF(a){var s=0,r=A.w(t.H),q,p,o,n,m,l
var $async$jF=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:m=a.y
m=m==null?null:m.h(0,"undo")
t.g.a(m)
p=m==null?B.l:m
m=a.y
m=A.T(A.G(m==null?null:m.h(0,"steps")),t.P)
m=m==null?null:J.a1(m,"by")
o=A.a(m==null?"":m)
m=J.ad(p)
if(m.gL(p)){s=1
break}n=a.aV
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
return A.h(a.b.ar("Das nimmt die \xc4nderung von "+o+" zur\xfcck: "+A.bp(m.gC(p))+". Zur\xfccknehmen?"),$async$jF)
case 9:c=!c
case 8:case 6:case 4:if(c){s=1
break}s=10
return A.h(a.G("undo",A.r(t.N,t.z),new A.xW()),$async$jF)
case 10:case 1:return A.u(q,r)}})
return A.v($async$jF,r)},
JB(a){return new A.xZ(a)},
Jp(a){var s=null
return new A.f("legend",s,s,B.d,s,"?",new A.wC(a),"Was die Zeichen und Farben bedeuten",a.p3==="legend",!1,s,s,B.c)},
Jn(a){var s,r,q,p,o,n,m,l,k,j=null,i="\\.store$",h=a.x,g=A.G(h==null?j:h.h(0,"stores"))
h=a.y
h=h==null?j:h.h(0,"undo")
s=t.g
s.a(h)
r=h==null?B.l:h
h=a.y
q=s.a(h==null?j:h.h(0,"redo"))
if(q==null)q=B.l
h=a.c.a
p=h==null?j:B.a.W(B.b.ga2(B.a.aC(h,A.q("[/\\\\]",!0,!1,!1))),A.q(i,!0,!1,!1),"")
h=A.c([],t.I)
for(s=g.length,o=0;o<g.length;g.length===s||(0,A.o)(g),++o){n=g[o]
m=A.n(n.h(0,"name"))
l=A.n(n.h(0,"name"))
k=A.q(i,!0,!1,!1)
l=A.kc(l,k,"",0)
h.push(new A.C(m,l+(J.j(n.h(0,"workbook"),!0)?"":" (nur Daten)")))}if(a.c.a!=null&&!B.b.aL(g,new A.wv(a))){s=a.c.a
s.toString
p.toString
h.push(new A.C(s,p))}h=A.c([B.dS,new A.bG(h,a.c.a,new A.ww(a),"Daten \u2026"),A.HE(a)],t.T)
if(a.y!=null){s=a.c.b
s=s===B.B||s===B.F}else s=!1
if(s)h.push(new A.k(a.c.b===B.B?"Formeln im \xdcberblick":"Als Python-Programm auf Polars",B.n,j,j))
h.push(B.M)
if(a.y!=null&&a.dg.length!==0)h.push(new A.k("Auch hier: "+B.b.B(a.dg,", "),B.h,"Sieht sich diese Daten gerade auch an; was sie \xe4ndern, erscheint hier",j))
if(a.y!=null){s=a.gR()?" Die Datei "+A.a(p)+" bleibt, wie sie war.":""
m=a.bO
m=m==null?"":" Als Excel-Datei gespeichert: "+m.a+", "+A.kw(B.e.ai(m.c.a,1000))+"."
h.push(new A.k("Gespeichert",B.h,"Jede \xc4nderung ist sofort gespeichert."+s+m,j))}if(a.y!=null&&a.bO!=null)h.push(new A.f(j,j,j,B.d,j,a.bO.a,new A.wx(a),"Die Excel-Datei, die eben geschrieben wurde",!1,!0,j,j,B.c))
if(a.gcQ())h.push(B.dM)
if(a.gcQ())h.push(new A.f("run.stale",j,j,B.d,j,"Jetzt rechnen",new A.wy(a),"Alles so rechnen, wie Excel es tut (F9)",!1,!1,j,j,B.c))
if(a.y!=null){s=J.ad(r)
m=s.gL(r)?j:new A.wz(a)
h.push(new A.f("undo",j,j,B.d,j,"\u21b6 R\xfcckg\xe4ngig",m,s.gL(r)?"Nichts zur\xfcckzunehmen":"Zur\xfccknehmen: "+A.bp(s.gC(r))+" (Strg/\u2318 Z)",!1,!1,j,j,B.c))}if(a.y!=null){s=J.ad(q)
m=s.gL(q)?j:new A.wA(a)
h.push(new A.f("redo",j,j,B.d,j,"\u21b7 Wiederholen",m,s.gL(q)?"Nichts zu wiederholen":"Wiederholen: "+A.bp(s.gC(q))+" (Strg/\u2318 Y)",!1,!1,j,j,B.c))}return h},
Jz(a){return new A.xX(a)},
Js(b6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null,a="Ausrichtung",a0="Tabelle \u2026",a1="insert.table",a2="PivotTable",a3="Daten",a4="Daten aktualisieren \u2026",a5="name",a6="Datentools",a7="kind",a8="table",a9="derived",b0="Programm",b1="table.totals",b2="Exportieren",b3="table.to.excel",b4="csv.excel",b5="Anzeigen"
if(b6.y==null)return b
s=b6.c.b===B.i&&b6.gO()!=null
r=s?"Gilt f\xfcr die Tabelle, die gezeigt wird.":"Zuerst eine Tabelle zeigen (Register unten)."
q=new A.wM(b6)
p=new A.x6(b6)
o=b6.x
o=A.G(o==null?b:o.h(0,"files"))
n=A.D(o)
o=A.R(new A.y(o,n.i("A(1)").a(new A.wN(b6)),n.i("y<1>")),t.P)
n=b6.x
n=A.G(n==null?b:n.h(0,"files"))
m=A.D(n)
B.b.u(o,new A.y(n,m.i("A(1)").a(new A.wO(b6)),m.i("y<1>")))
l=A.ah(o,0,A.aF(6,"count",t.S),A.D(o).c).b8(0)
o=A.FN(b6)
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
if(b6.gR()){n=A.oB(b6)==null?b:new A.wP(b6)
h.push(new A.f(a1,b,b,B.d,b,a0,n,A.oB(b6)==null?"Zuerst ein Blatt oder eine Tabelle zeigen":"Einen Bereich als Tabelle: wo die Daten stehen, mit oder ohne Kopfzeile",!1,!1,b,b,B.c))}else{n=b6.c.b
if(n===B.i||n===B.B)h.push(new A.f(a1,b,b,B.d,b,a0,new A.wZ(b6),"Eine neue, leere Tabelle",!1,!1,b,b,B.c))}h.push(q.$3("derive",a2,"Zuerst eine Tabelle mit Daten zeigen: Eine PivotTable fasst sie zusammen."))
h.push(q.$3("add.column","+ Spalte \u2026",r))
n=A.c([new A.ai("Tabellen",h),new A.ai("Diagramme",A.c([q.$3("chart","Diagramm","Ein Diagramm zeigt eine PivotTable: zuerst eine einf\xfcgen oder zeigen.")],m))],f)
k=A.c([],m)
if(l.length!==0){j=A.c([],t.h)
for(i=l.length,e=0;e<l.length;l.length===i||(0,A.o)(l),++e){d=l[e]
j.push(new A.f("take.from",b,b,B.d,b,"Daten aus "+A.a(d.h(0,a5))+" \xfcbernehmen \u2026",new A.x_(b6,d),"Die Zeilen dieser Datei anstelle der Daten hier, wenn sie gebaut ist wie diese Daten: Formeln, Namen und alles, was hier ge\xe4ndert wurde, bleiben",!1,!1,b,b,B.c))}k.push(new A.f("refresh",b,b,j,b,a4,b,"Die Zeilen einer Datei, die gebaut ist wie diese Daten (die Datei vom n\xe4chsten Monat): Formeln und alles, was hier ge\xe4ndert wurde, bleiben",!1,!1,b,b,B.c))}else k.push(new A.f("refresh",b,b,B.d,b,a4,b,"Im Ordner liegt keine Datei, aus der neue Daten k\xe4men",!1,!1,b,b,B.c))
j=A.c([],m)
i=!1
if(b6.c.b===B.i){h=b6.gO()
if(J.j(h==null?b:h.h(0,a7),a8)){i=b6.gO()
i=(i==null?b:i.h(0,a9))==null}}if(i)j.push(new A.f("relations",b,b,B.d,b,"Beziehungen",new A.x0(b6),"Schl\xfcssel und Beziehungen zwischen Tabellen, wie im Datenmodell von Excel",b6.p3==="relations",!1,b,b,B.c))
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
j=A.c([new A.ai("Formel\xfcberwachung",A.c([new A.f("formulas",b,b,B.d,b,"Formeln anzeigen",new A.x1(b6),"Alle berechneten Spalten und Zellen der Tabellen mit ihrer Logik, auf einen Blick",b6.c.b===B.B,!1,b,b,B.c),q.$3("to.data","In Daten umwandeln","Zuerst eine berechnete Spalte w\xe4hlen (\u0192 im Kopf).")],m))],f)
if(b6.gR())j.push(new A.ai("Berechnung",A.c([new A.f("run",b,b,B.d,b,"Neu berechnen",new A.x2(b6),"Daten und Formeln in die Mappe \xfcbernehmen und alles so rechnen, wie Excel es tut",!1,!1,b,b,B.c)],m)))
if(b6.gR())j.push(new A.ai(b0,A.c([new A.f("program",b,b,B.d,b,b0,new A.x3(b6),"Die Formeln als Python-Projekt auf Polars: wie weit es ohne die Mappe rechnet, zum Mitnehmen und Weiterbauen",b6.c.b===B.F,!1,b,b,B.c)],m)))
o=A.c([new A.aR("Datei",B.aC,!1,o,"Was die Datei ist, speichern unter, ohne die Mappe weiterarbeiten, andere Dateien"),new A.aR("Start",g,!1,b,b),new A.aR("Einf\xfcgen",n,!1,b,b),new A.aR(a3,k,!1,b,b),new A.aR("Formeln",j,!1,b,b)],t.kN)
if(s&&b6.gO().h(0,a9)==null){n=A.c([B.aS],m)
if(J.j(b6.gO().h(0,a7),a8)&&b6.gbE()!=="read")n.push(new A.as(b,b,b,!1,b,b,A.a(b6.gO().h(0,a5)),new A.x4(b6),"Name","Der Name der Tabelle, wie Formeln ihn schreiben",!1,!1,!1))
else n.push(new A.k(A.a(b6.gO().h(0,a5)),B.n,b,b))
k=A.c([],m)
if(J.j(b6.gO().h(0,a7),a8))k.push(new A.f("query.new",b,b,B.d,b,"Abfrage aus Tabelle",new A.x5(b6),"Eine Abfrage aus dieser Tabelle: Schritt f\xfcr Schritt filtern, verbinden, umformen, zusammenfassen; sie folgt der Tabelle",!1,!1,b,b,B.c))
if(J.j(b6.gO().h(0,a7),a8))k.push(new A.f("derive.from",b,b,B.d,b,"Mit PivotTable zusammenfassen",new A.wQ(b6),"Eine PivotTable aus dieser Tabelle, die ihr folgt",!1,!1,b,b,B.c))
j=p.$1("dedupe")
if(j!=null)k.push(j)
j=A.c([new A.f("design.view",b,b,B.d,b,"Entwurfsansicht",new A.wR(b6),"Die Tabelle als Entwurf: je Spalte eine Zeile mit Name, Typ, Formel, Format und Beschreibung",b6.RG,!1,b,b,B.c)],m)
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
o.push(new A.aR("Tabellenentwurf",A.c([new A.ai("Eigenschaften",n),new A.ai("Tools",k),new A.ai("Ansicht",j),new A.ai("Tabellenformatoptionen",i),new A.ai(b2,h)],f),!0,b,"Die Tabelle, die gezeigt wird"))}if(s&&b6.gO().h(0,a9)!=null){n=A.c([B.aS],m)
if(b6.gbE()!=="read")n.push(new A.as(b,b,b,!1,b,b,A.a(b6.gO().h(0,a5)),new A.wS(b6),"Name","Der Name der PivotTable",!1,!1,!1))
else n.push(new A.k(A.a(b6.gO().h(0,a5)),B.n,b,b))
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
o.push(new A.aR("PivotTable-Analyse",A.c([new A.ai(a2,n),new A.ai(a3,k),new A.ai(b5,j),new A.ai(b2,i)],f),!0,b,"Die PivotTable, die gezeigt wird"))}n=A.c([],m)
if(b6.c.a!=null)n.push(new A.f("database.map",b,b,B.d,b,"Datenbank",A.JR(b6),"Alle Tabellen der Datenbank auf einen Blick: wie sie zusammenh\xe4ngen und was aus ihnen gemacht ist",b6.f,!1,b,b,B.c))
k=b6.c
j=b6.gR()?"Die Tabellen der Mappe mit ihren Formeln: hier wird gearbeitet":"Die Tabellen"
n.push(new A.f("data",b,b,B.d,b,a3,new A.wT(b6),j,k.b===B.i,!1,b,b,B.c))
if(b6.gR())n.push(new A.f("book",b,b,B.d,b,"Mappe",new A.wU(b6),"Die Bl\xe4tter, wie Excel sie zeigt, mit den Tabellen darin",b6.c.b===B.E,!1,b,b,B.c))
k=A.c([],m)
if(b6.c.b===B.i)k.push(new A.f("card",b,b,B.d,b,"Spalte",new A.wV(b6),"Zeigt neben den Daten, was die gew\xe4hlte Spalte enth\xe4lt: ihre h\xe4ufigsten Werte oder wie sie sich verteilen; ein Klick auf einen Wert filtert",b6.p3==="card",!1,b,b,B.c))
if(b6.c.b===B.i){j=b6.gO()
j=(j==null?b:j.h(0,a9))!=null}else j=!1
if(j)k.push(new A.f("query",b,b,B.d,b,"Angewendete Schritte",new A.wW(b6),"Neben den Daten die Schritte, aus denen die Abfrage oder PivotTable gemacht ist",b6.p3==="query",!1,b,b,B.c))
if(b6.c.b===B.i)k.push(new A.f("inspect",b,b,B.d,b,"Zelle",new A.wX(b6),"Zeigt neben den Daten den Wert der gew\xe4hlten Zelle mit allen Teilen: Listen und Strukturen lassen sich dort in jeder Tiefe \xe4ndern",b6.p3==="inspect",!1,b,b,B.c))
if(b6.c.b===B.i)k.push(new A.f("history",b,b,B.d,b,"Versionsverlauf",new A.wY(b6),"Zeigt neben den Daten die \xc4nderungen bisher: jede l\xe4sst sich ansehen, und man kann zu jedem Stand zur\xfcck",b6.p3==="history",!1,b,b,B.c))
k.push(A.Jp(b6))
o.push(new A.aR("Ansicht",A.c([new A.ai("Arbeitsmappenansichten",n),new A.ai(b5,k),new A.ai("Blattansicht",A.c([q.$3("save.view","Neue Ansicht \u2026",r)],m))],f),!1,b,b))
if(b6.e)n="Datei"
else{n=b6.b.cF("ribbon")
if(n==null)n="Start"}return A.Jo(b6,new A.dA(o,n,A.Jz(b6)))},
Jo(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=new A.wB(),c=A.c([],t.kN)
for(s=b.a,r=s.length,q=t.T,p=t.bW,o=0;o<s.length;s.length===r||(0,A.o)(s),++o){n=s[o]
m=A.c([],p)
for(l=n.b,k=l.length,j=0;j<l.length;l.length===k||(0,A.o)(l),++j){i=l[j]
h=A.c([],q)
for(g=i.b,f=g.length,e=0;e<g.length;g.length===f||(0,A.o)(g),++e)h.push(d.$1(g[e]))
m.push(new A.ai(i.a,h))}c.push(new A.aR(n.a,m,n.c,n.d,n.e))}return new A.dA(c,b.b,b.c)},
eF(a,b,c){var s=0,r=A.w(t.H)
var $async$eF=A.x(function(d,e){if(d===1)return A.t(e,r)
for(;;)switch(s){case 0:a.d=!1
a.sdF(null)
a.ap=null
s=a.c.a!==b?2:3
break
case 2:s=4
return A.h(a.ak(new A.a8(b,B.i,null)),$async$eF)
case 4:case 3:a.sdD(new A.cg([c,"replace",B.O,!1]))
s=5
return A.h(A.h0(a),$async$eF)
case 5:return A.u(null,r)}})
return A.v($async$eF,r)},
h0(a){return A.Jy(a)},
Jy(a){var s=0,r=A.w(t.H),q,p=2,o=[],n,m,l,k,j
var $async$h0=A.x(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:l=a.bw
if(l==null){s=1
break}p=4
j=a
s=7
return A.h(a.S("refresh_preview",A.e(["store",a.c.a,"file",l.a[0],"how",l.a[1],"key",l.a[2],"values",l.a[3]],t.N,t.z)),$async$h0)
case 7:j.sdE(c)
a.es=null
p=2
s=6
break
case 4:p=3
k=o.pop()
n=A.ae(k)
a.sdE(null)
a.es=A.kb(A.a(n))
s=6
break
case 3:s=2
break
case 6:a.I()
case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$h0,r)},
jE(a){var s=0,r=A.w(t.H),q,p,o
var $async$jE=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:o=a.bw
if(o==null){s=1
break}p=o.a
s=5
return A.h(a.G("refresh",A.e(["file",p[0],"how",p[1],"key",p[2],"values",p[3]],t.N,t.z),new A.xJ(o)),$async$jE)
case 5:s=c!=null?3:4
break
case 3:a.sdD(null)
a.sdE(null)
s=6
return A.h(a.a8(),$async$jE)
case 6:case 4:case 1:return A.u(q,r)}})
return A.v($async$jE,r)},
JA(a){return new A.xY(a)},
Jx(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0=null,b1="changed",b2=b3.bw
b2.toString
s=b3.hh
r=new A.xL(b3)
q=b3.ga4()
p=A.D(q)
o=A.T(new A.y(q,p.i("A(1)").a(new A.xN()),p.i("y<1>")),t.P)
p=t.s
q=A.c([],p)
n=A.G(o==null?b0:o.h(0,"columns"))
m=n.length
l=0
for(;l<n.length;n.length===m||(0,A.o)(n),++l){k=n[l]
if(k.h(0,"logic")==null)q.push(A.n(k.h(0,"name")))}j=new A.xV(b2)
n=b2.a
m=t.T
i=A.c([new A.k("Daten aktualisieren aus "+n[0],B.n,b0,b0),B.M,new A.f("cancel.take",b0,b0,B.d,b0,"Abbrechen",new A.xO(b3),b0,!1,!1,b0,b0,B.c)],m)
h=n[1]
h=A.c([new A.f("how.replace",b0,b0,B.d,b0,"Alle Zeilen ersetzen",new A.xP(r,b2),"Die Zeilen der Datei ersetzen die Zeilen hier",h==="replace",!1,b0,b0,B.c),new A.f("how.append",b0,b0,B.d,b0,"Neue Zeilen unten anf\xfcgen",new A.xQ(r,b2),"Die Zeilen der Datei kommen unter die Zeilen hier",h==="append",!1,b0,b0,B.c),new A.f("how.upsert",b0,b0,B.d,b0,"Zeilen abgleichen",new A.xR(r,b2,q),"Zeilen, die es hier schon gibt, werden ersetzt, wo sie sind; neue kommen unten dazu; die \xfcbrigen bleiben",h==="upsert",!1,b0,b0,B.c)],m)
if(n[1]==="upsert"){g=A.c([],t.I)
for(f=q.length,l=0;l<q.length;q.length===f||(0,A.o)(q),++l){e=q[l]
g.push(new A.C(e,e))}h.push(new A.bG(g,A.T(n[2],t.N),new A.xS(r,b2),"erkannt an \u2026"))}h.push(new A.f("also.values",b0,b0,B.d,b0,"Auch Einzelwerte",new A.xT(r,b2),"Auch die Einzelwerte der Datei \xfcbernehmen, jeden nach seinem Namen",n[3],!1,b0,b0,B.c))
b2=A.c([new A.M(B.j,i,b0),new A.M(B.y,h,b0)],m)
q=b3.es
if(q!=null)b2.push(new A.M(B.j,A.c([new A.k(q,B.p,b0,b0)],m),b0))
q=s==null
if(!q){n=A.c(["Tabelle","vorher","nachher","neu","ge\xe4ndert","unver\xe4ndert","nur hier","leer werdend"],p)
i=A.c([],t.G)
for(h=A.G(s.h(0,"tables")),g=h.length,f=t.j,l=0;l<h.length;h.length===g||(0,A.o)(h),++l){d=h[l]
c=A.c([new A.k(A.a(d.h(0,"name")),B.n,b0,b0)],m)
if(!J.j(d.h(0,"found"),!0)){b=A.c([B.e6],m)
for(e=0;e<6;++e)b.push(B.I)
B.b.u(c,b)}else if(J.j(d.h(0,"cells"),!0)){b=A.c([new A.k(A.G(d.h(0,b1)).length===0?"Einzelwerte: unver\xe4ndert":"Einzelwerte: "+J.bC(f.a(d.h(0,b1)),", "),B.c,b0,b0)],m)
for(e=0;e<6;++e)b.push(B.I)
B.b.u(c,b)}else if(d.h(0,"missing")!=null){b=A.c([new A.k("der Datei fehlt "+J.bC(f.a(d.h(0,"missing")),", "),B.p,b0,b0)],m)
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
a5.push(A.a(a9.h(0,"column"))+": "+A.a(a9.h(0,"empty")))}B.b.u(c,A.c([new A.k(b,B.c,b0,b0),new A.k(a,B.c,b0,b0),new A.k(a0,B.c,b0,b0),new A.k(a1,B.c,b0,b0),new A.k(a2,B.c,b0,b0),new A.k(a3+" ("+a4+")",B.c,b0,b0),new A.k(B.b.B(a5,", "),B.c,b0,b0)],m))}i.push(new A.aV(c,!1))}b2.push(new A.bd(n,i,!1))}b2.push(new A.M(B.j,A.c([B.el,B.M,new A.f("take.in",b0,b0,B.d,b0,"\xdcbernehmen",q?b0:new A.xU(b3),b0,!1,!1,b0,b0,B.c)],m),b0))
return b2},
E1(a){var s,r,q,p,o=A.c7(t.N)
for(s=a.ga4(),r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q)o.t(0,A.a(s[q].h(0,"name")).toLowerCase())
for(p=o.a+1;;++p){s=""+p
if(!o.q(0,"tabelle"+s))return"Tabelle"+s}},
dL(a,b,c){return A.Jq(a,b,c)},
Jq(a,b,c){var s=0,r=A.w(t.y),q,p=2,o=[],n,m,l,k,j,i
var $async$dL=A.x(function(d,e){if(d===1){o.push(e)
s=p}for(;;)switch(s){case 0:s=3
return A.h(a.b.a_("Name der Tabelle (Buchstaben, Ziffern und _; Formeln schreiben ihn so):",c),$async$dL)
case 3:k=e
j=A.jp(a,k==null?"":k)
if(J.aq(j)===0){q=!1
s=1
break}p=5
k=t.N
n=A.r(k,t.z)
J.aO(n,"store",b)
J.kg(n,a.ee(b))
J.aO(n,"name",j)
J.aO(n,"columns",A.c([A.e(["name","spalte1","dtype","Null"],k,k)],t.r))
s=8
return A.h(a.S("new_table",n),$async$dL)
case 8:p=2
s=7
break
case 5:p=4
i=o.pop()
m=A.ae(i)
a.a9(A.a(m),!0)
q=!1
s=1
break
s=7
break
case 4:s=2
break
case 7:a.ac("Tabelle \xbb"+A.a(j)+"\xab angelegt: Werte eintippen; der leere Kopf rechts legt weitere Spalten an.")
s=a.c.a===b?9:10
break
case 9:s=11
return A.h(a.ak(new A.a8(b,B.i,j)),$async$dL)
case 11:case 10:q=!0
s=1
break
case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$dL,r)},
dM(a,b,c){return A.Jr(a,b,c)},
Jr(a,b,c){var s=0,r=A.w(t.H),q,p,o,n
var $async$dM=A.x(function(d,e){if(d===1)return A.t(e,r)
for(;;)switch(s){case 0:n={}
n.a=c
p=a.gR()&&!A.bY(a,b)
c=p?B.a.v(c):A.jp(a,c)
n.a=c
if(c.length===0||c===b){s=1
break}o=p?"rename":"rename_table"
s=5
return A.h(a.G(o,A.e(["region",b,p?"name":"to",c],t.N,t.z),new A.wD(n,b)),$async$dM)
case 5:s=e!=null&&a.c.c===b?3:4
break
case 3:o=a.c
s=6
return A.h(a.ak(new A.a8(o.a,o.b,n.a)),$async$dM)
case 6:case 4:case 1:return A.u(q,r)}})
return A.v($async$dM,r)},
Jw(a){var s,r,q=null,p=A.c([],t.h),o=a.ga4(),n=A.D(o)
o=A.R(new A.y(o,n.i("A(1)").a(new A.xE()),n.i("y<1>")),t.P)
n=a.ga4()
s=A.D(n)
B.b.u(o,new A.y(n,s.i("A(1)").a(new A.xF()),s.i("y<1>")))
s=o.length
r=0
for(;r<o.length;o.length===s||(0,A.o)(o),++r)p.push(new A.xG(o[r],a).$0())
p.push(new A.f("new.table",q,q,B.d,q,"+",new A.xH(a),"Neue Tabelle",!1,!1,q,q,B.c))
return p},
eE(a,b,c){var s=0,r=A.w(t.H),q,p
var $async$eE=A.x(function(d,e){if(d===1)return A.t(e,r)
for(;;)switch(s){case 0:p=A.r(t.N,t.z)
p.j(0,"store",a.c.a)
p.u(0,b)
s=2
return A.h(a.S("export",p),$async$eE)
case 2:q=e
a.ac(c.$1(q))
a.b.aT(q)
return A.u(null,r)}})
return A.v($async$eE,r)},
FQ(a,b){var s,r,q,p,o
if(b.length===0)return""
s=new A.wr()
r=A.c([],t.s)
for(q=A.ah(b,0,A.aF(4,"count",t.S),A.D(b).c),p=q.$ti,q=new A.S(q,q.gl(0),p.i("S<Q.E>")),p=p.i("Q.E");q.m();){o=q.d
if(o==null)o=p.a(o)
r.push(A.a(o.h(0,"table"))+"["+A.a(o.h(0,"column"))+"] ("+A.a(s.$1(o.h(0,"why")))+")")}r=B.b.B(r,", ")
q=b.length
q=q>4?" und "+(q-4)+" weitere":""
return" Als Werte statt als Formel: "+r+q+"."},
h1(a){var s=0,r=A.w(t.H),q,p,o,n,m,l,k,j,i,h,g,f,e
var $async$h1=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:e=a.c.a
e.toString
p=B.a.W(B.b.ga2(B.a.aC(e,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")
e=a.b
s=3
return A.h(e.a_("Als Excel-Datei speichern unter:",B.a.W(p,A.q("\\.(xlsx|xlsm|xls)$",!1,!1,!1),"")+" (bearbeitet).xlsx"),$async$h1)
case 3:o=c
n=o==null?null:J.dg(o)
if(n==null||n.length===0){s=1
break}if(n.toLowerCase()===p.toLowerCase()){a.a9("Die Datei "+p+" bleibt, wie sie war: bitte einen anderen Namen w\xe4hlen.",!0)
s=1
break}o=a.c
m=B.a.aG(n.toLowerCase(),".xlsx")?n:n+".xlsx"
l=t.N
k=t.z
s=4
return A.h(a.S("export",A.e(["store",o.a,"path",m],l,k)),$async$h1)
case 4:j=c
i=t.Y.a(j.h(0,"analyses"))
m=A.a(j.h(0,"file"))
o=j.h(0,"run")!=null?" (vorher gerechnet)":""
h=i==null
g=h?"":" Die Auswertungen stehen in "+A.a(i.h(0,"file"))+"."
f=A.R(A.G(j.h(0,"values")),t.P)
B.b.u(f,A.G(h?null:i.h(0,"values")))
a.ac("Als Excel-Datei gespeichert: "+m+o+"."+g+A.FQ(a,f))
e.aT(j)
if(!h)e.aT(i.H(0,l,k))
a.sl1(new A.av(A.a(j.h(0,"file")),j,new A.b_(Date.now(),0,!1)))
s=5
return A.h(a.a8(),$async$h1)
case 5:case 1:return A.u(q,r)}})
return A.v($async$h1,r)},
Ju(a){var s,r,q,p,o,n=null
if(a.c.b===B.i){s=t.Y.a(a.y.h(0,"views"))
r=s==null?B.a4:s}else r=B.a4
s=A.c([],t.T)
if(a.p3==="card"&&a.ap==null)B.b.u(s,A.HD(a))
if(a.p3==="history")B.b.u(s,A.HF(a))
if(a.p3==="inspect")B.b.u(s,A.JI(a))
if(a.p3==="query")B.b.u(s,A.K3(a))
if(a.p3==="relations")B.b.u(s,A.K8(a))
if(a.p3==="legend")B.b.u(s,B.bT)
if(r.gX(r))s.push(B.es)
for(q=r.gae(),q=q.gD(q),p=t.f;q.m();){o=q.gp()
s.push(new A.f(n,n,n,B.d,n,A.a(o.a),new A.x8(a,o),n,!1,!0,n,A.a(p.a(o.b).h(0,"region")),B.c))}return s},
Jt(a){var s,r,q,p,o,n,m,l,k,j="name",i=A.c([],t.h)
for(s=a.z,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
o=A.n(p.h(0,j))
n=a.c
m=A.n(p.h(0,j))
l=A.a(p.h(0,"rows"))
k=A.a(p.h(0,"cols"))
i.push(a.jm(o,new A.a8(n.a,B.E,m),J.j(p.h(0,j),a.c.c),l+" Zeilen \xd7 "+k+" Spalten"))}return i},
Jv(a){var s,r,q,p,o,n,m,l,k,j,i,h=null,g=new A.xt(a),f=a.a,e=f.geX(),d=A.r(t.N,t.P)
for(s=A.G(a.x.h(0,"stores")),r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
d.j(0,A.n(p.h(0,"name")),p)}o=A.G(a.x.h(0,"files"))
s=d.$ti.i("bb<1>")
r=s.i("y<p.E>")
n=A.R(new A.y(new A.bb(d,s),s.i("A(p.E)").a(new A.xk(o)),r),r.i("p.E"))
m=new A.xs()
s=e==null
r=s?"":", oder eine Datei hierher ziehen (Excel oder CSV)"
l=s?h:new A.xl(a,e,g)
k=t.T
l=A.c([new A.ee("Hier beginnen: Zellen in Excel kopieren und hier einf\xfcgen (Strg/\u2318 V)"+r+". Daraus wird sofort eine Tabelle.",new A.xm(a,new A.xu(a)),l)],k)
if(o.length===0&&d.a===0&&!s)B.b.u(l,A.c([B.dC,B.dn,new A.f("sample",h,h,B.d,h,"Beispielmappe \xf6ffnen",new A.xn(a,g),"Eine kleine Mappe mit Ums\xe4tzen und Formeln, zum Ausprobieren",!1,!1,h,h,B.c)],k))
l.push(B.dy)
l.push(B.cp)
l.push(B.e7)
l.push(B.eB)
if(s&&o.length===0)l.push(B.dk)
r=A.c([],t.G)
for(j=o.length,q=0;q<o.length;o.length===j||(0,A.o)(o),++q)r.push(new A.xo(o[q],d,a,m,g).$0())
for(d=n.length,q=0;q<n.length;n.length===d||(0,A.o)(n),++q){p=n[q]
r.push(new A.aV(A.c([a.d2(p,new A.a8(p,B.i,h)),B.dB,B.I,B.I],k),!1))}l.push(new A.bd(B.O,r,!1))
if(!s)l.push(new A.f("add.book",h,h,B.d,h,"Mappe hinzuf\xfcgen \u2026",new A.xp(a,e,g),"Eine Excel-Mappe, eine Parquet-Datei oder eine CSV-Datei",!1,!1,h,h,B.c))
i=f.ghs()
f={}
f.a=null
if(i!=null){f.a=i
l.push(new A.f("open.folder",h,h,B.d,h,"Ordner \xf6ffnen \u2026",new A.xq(f,a),"In einem Ordner dieses Rechners arbeiten: Mappen, Parquet- und CSV-Dateien darin \xf6ffnen, \xc4nderungen werden dort gespeichert",!1,!1,h,h,B.c))}l.push(new A.f("new.set",h,h,B.d,h,"Neue Tabelle \u2026",new A.xr(a),"Tabellen mit Formeln, ohne Excel-Mappe",!1,!1,h,h,B.c))
return A.c([new A.M(B.v,l,h)],k)},
h6(a){return A.JJ(a)},
JJ(a){var s=0,r=A.w(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g,f
var $async$h6=A.x(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:h=a.fx
g=a.gO()
if(a.p3!=="inspect"||h==null||g==null||J.j(g.h(0,"kind"),"cells")){a.sdr(null)
s=1
break}l=A.c_(a,h.a)
n=l==null?null:l.b
if(n==null){a.sdr(null)
s=1
break}p=4
l=a.c
s=7
return A.h(a.a.$2("cell",A.e(["store",l.a,"region",l.c,"row",n,"column",h.b],t.N,t.z)),$async$h6)
case 7:m=c
l=J.a1(m,"column")
k=a.R8
j=!0
if(J.j(l,k==null?null:k.h(0,"column"))){l=J.a1(m,"row")
k=a.R8
if(J.j(l,k==null?null:k.h(0,"row"))){l=J.a1(m,"region")
k=a.R8
l=!J.j(l,k==null?null:k.h(0,"region"))}else l=j}else l=j
if(l)a.scu(A.c([],t.J))
a.sdr(m)
p=2
s=6
break
case 4:p=3
f=o.pop()
a.sdr(null)
s=6
break
case 3:s=2
break
case 6:case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$h6,r)},
JH(a){return a.k(new A.yY(a))},
JK(a){return new A.z5(a)},
JI(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=null,b0="name",b1={},b2=b3.R8
if(b2==null)return B.bv
s=A.a(b2.h(0,"column"))
r=B.f.aj(A.aI(b2.h(0,"row")))
q=t.f
p=t.N
o=t.z
n=q.a(b2.h(0,"type")).H(0,p,o)
b1.a=A.c([],t.J)
m=b1.b=b2.h(0,"value")
b1.c=n
for(l=b3.y2,k=l.length,j=t.K,i=n,h=0;h<l.length;l.length===k||(0,A.o)(l),++h,i=d,m=e){g=l[h]
f=A.L0(m,i,g)
e=f.a
d=f.b
if(d==null)break
m=A.R(b1.a,j)
m.push(g)
b1.a=m
b1.b=e
b1.c=d}b3.scu(b1.a)
c=new A.yR(b3,r,s)
m=t.T
l=A.c([new A.f("inspect.top",a9,a9,B.d,a9,s,new A.yT(b3),a9,b1.a.length===0,!0,a9,a9,B.c)],m)
for(k=A.aQ(b1.a,0,j),i=J.Y(k.a),b=k.b,k=new A.a6(i,b,A.z(k).i("a6<1>"));k.m();){a={}
a0=k.c
a0=a0>=0?new A.C(b+a0,i.gp()):A.X(A.af())
a.a=null
a1=a0.a
a.a=a1
g=a0.b
a0=A.cS(g)?""+(g+1)+".":A.a(g)
B.b.u(l,A.c([B.eE,new A.f(a9,a9,a9,B.d,a9,a0,new A.yU(b1,a,b3),a9,a1===b1.a.length-1,!0,a9,a9,B.c)],m))}a2=A.a(b1.c.h(0,"kind"))
k=A.c([B.aR,new A.k(s+", Zeile "+(r+1),B.n,a9,a9),new A.k(A.EG(n),B.h,a9,a9)],m)
if(!J.j(n.h(0,"kind"),"plain")||b1.a.length!==0)k.push(new A.M(B.y,l,a9))
if(a2==="struct"){l=A.c([],t.G)
for(i=A.G(b1.c.h(0,"fields")),b=i.length,h=0;h<i.length;i.length===b||(0,A.o)(i),++h){a3=i[h]
a=A.a(a3.h(0,b0))
a0=b1.b
a0=q.b(a0)?a0.h(0,a3.h(0,b0)):a9
a4=q.a(a3.h(0,"type")).H(0,p,o)
a5=A.R(b1.a,j)
a5.push(A.a(a3.h(0,b0)))
l.push(new A.aV(A.c([new A.k(a,B.n,a9,a9),A.E6(b3,a0,a4,a5,c,!1)],m),!1))}k.push(new A.bd(B.bq,l,!1))}else{l=a2==="list"
if(l||a2==="array"){i=A.c([],m)
b=b1.b
a=t.j
if(!a.b(b)||J.cU(b))i.push(B.dE)
b=b1.b
if(a.b(b)&&J.cn(b)){b=A.c([],t.G)
for(a=A.aQ(b1.b,0,o),a0=J.Y(a.a),a4=a.b,a=new A.a6(a0,a4,A.z(a).i("a6<1>"));a.m();){a5={}
a6=a.c
a6=a6>=0?new A.C(a4+a6,a0.gp()):A.X(A.af())
a5.a=null
a1=a5.a=a6.a
a7=q.a(b1.c.h(0,"of")).H(0,p,o)
a8=A.R(b1.a,j)
a8.push(a1)
a6=A.c([new A.k(""+(a1+1)+".",B.h,a9,a9),A.E6(b3,a6.b,a7,a8,c,!1)],m)
if(l){a7=A.c([],m)
if(a1>0)a7.push(new A.f("inspect.up",a9,a9,B.d,a9,"\u2191",new A.yV(b1,a5,b3,c),"Ein Element nach oben",!1,!1,a9,a9,B.c))
a7.push(new A.f("inspect.remove",a9,a9,B.d,a9,"\u2715",new A.yW(b1,a5,b3,c),"Dieses Element entfernen",!1,!1,a9,a9,B.c))
a6.push(new A.M(B.j,a7,a9))}else a6.push(B.I)
b.push(new A.aV(a6,!1))}i.push(new A.bd(B.bx,b,!1))}if(l)i.push(new A.f("inspect.add",a9,a9,B.d,a9,"+ Element",new A.yX(b1,b3,c),"Ein neues, leeres Element am Ende der Liste",!1,!1,a9,a9,B.c))
B.b.u(k,i)}else{q=A.c([A.E6(b3,b1.b,b1.c,b1.a,c,!0)],m)
if(b2.h(0,"format")!=null)q.push(new A.k("Format: "+A.a(b2.h(0,"format")),B.h,a9,a9))
if(b2.h(0,"logic")!=null){p=A.a(b2.h(0,"logic"))
o=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
q.push(new A.k("Formel: ="+(o.b.test(p)||B.a.q(p,"pl.col(")?p:A.aZ(p,b3.ga7(),!0,!0)),B.h,a9,a9))}B.b.u(k,q)}}return k},
E6(a,b,c,d,e,f){var s,r,q,p,o,n,m,l,k=null,j=A.a(c.h(0,"kind"))
if(j==="struct"||j==="list"||j==="array"){s=A.EB(b,c,0)
r=s.length===0?"(leer) \u2026":s+" \u2026"
return new A.f(k,k,k,B.d,k,r,new A.z1(a,d),"\xd6ffnen: "+A.EG(c),!1,!0,k,k,B.c)}q=new A.z4(f,d,e,A.ka(d))
if(j==="enum"){r=A.c([],t.I)
for(p=A.G(c.h(0,"values")),o=p.length,n=0;n<p.length;p.length===o||(0,A.o)(p),++n){m=p[n]
r.push(new A.C(m.n(0),m.n(0)))}p=b==null?k:J.bo(b)
return new A.bG(r,p,new A.z2(a,q),"")}l=b==null?"":A.a(b)
return new A.as(k,k,k,!1,k,k,l,new A.z3(l,a,q,c),A.EG(c),k,!1,f,!1)},
L0(a,b,c){var s,r,q,p=null,o=b.h(0,"kind")
if(A.cS(c)){s=J.ci(o)
s=s.P(o,"list")||s.P(o,"array")}else s=!1
if(s){s=t.j.b(a)
r=s&&c<J.aq(a)?J.a1(a,c):p
return new A.C(r,s&&c<J.aq(a)?t.f.a(b.h(0,"of")).H(0,t.N,t.X):p)}if(typeof c=="string"&&J.j(o,"struct")){s=A.G(b.h(0,"fields"))
r=A.D(s)
q=A.T(new A.y(s,r.i("A(1)").a(new A.Ca(c)),r.i("y<1>")),t.P)
s=t.f
r=s.b(a)?a.h(0,c):p
return new A.C(r,q==null?p:s.a(q.h(0,"type")).H(0,t.N,t.X))}return B.aL},
ka(a){var s,r,q,p,o,n=new A.au("")
for(s=a.length,r=0,q="";r<a.length;a.length===s||(0,A.o)(a),++r){p=a[r]
if(A.cS(p)){q+="["+A.a(p)+"]"
n.a=q
continue}o=A.a(p)
q=n.a
if(q.length!==0)n.a=q+"."
q=!0
if(o.length!==0)if(B.a.v(o)===o){q=A.q('[.\\[\\]"\\\\]',!0,!1,!1)
q=q.b.test(o)}if(q){q=A.a7(o,"\\","\\\\")
q='"'+A.a7(q,'"','\\"')+'"'}else q=o
q=n.a+=q}return n.n(0)},
Ep(a){var s,r,q,p,o,n,m,l
switch(a.h(0,"kind")){case"list":s=[]
break
case"array":s=A.aw(a.h(0,"size"))
s=s==null?null:B.f.aj(s)
if(s==null)s=0
s=A.bc(s,A.Ep(t.f.a(a.h(0,"of")).H(0,t.N,t.z)),!1,t.X)
break
case"struct":s=t.N
r=A.r(s,t.X)
for(q=A.G(a.h(0,"fields")),p=q.length,o=t.f,n=t.z,m=0;m<q.length;q.length===p||(0,A.o)(q),++m){l=q[m]
r.j(0,A.a(l.h(0,"name")),A.Ep(o.a(l.h(0,"type")).H(0,s,n)))}s=r
break
default:s=null
break}return s},
MF(a,b){var s,r,q,p=B.a.v(a)
if(p.length===0)return null
s=b.h(0,"name")
r=A.a(s==null?"":s)
s=A.q("^U?Int(8|16|32|64|128)$",!0,!1,!1)
if(s.b.test(r)){s=A.em(p,null)
return s==null?p:s}if(r==="Float32"||r==="Float64"){s=A.el(A.a7(p,",","."))
return s==null?p:s}if(r==="Boolean"){q=p.toLowerCase()
A:{if("wahr"===q||"true"===q||"ja"===q){s=!0
break A}if("falsch"===q||"false"===q||"nein"===q){s=!1
break A}s=p
break A}return s}return a},
EB(a,b,c){var s,r,q,p,o,n,m,l,k,j,i,h,g,f="name"
if(a==null)return""
s=b.h(0,"kind")
r=J.ci(s)
if((r.P(s,"list")||r.P(s,"array"))&&t.j.b(a)){q=t.f.a(b.h(0,"of")).H(0,t.N,t.X)
r=A.c([],t.s)
for(p=J.b3(a),o=p.aS(a,6),n=o.$ti,o=new A.S(o,o.gl(0),n.i("S<Q.E>")),m=c+1,n=n.i("Q.E");o.m();){l=o.d
r.push(A.EB(l==null?n.a(l):l,q,m))}r=B.b.B(r,", ")
k=r+(p.gl(a)>6?", \u2026":"")
if(c===0){r=p.gl(a)
p=p.gl(a)===1?"Wert":"Werte"
p=""+r+" "+p+": "+k
r=p}else r="["+k+"]"
return r}if(r.P(s,"struct")&&t.f.b(a)){r=A.c([],t.s)
for(p=A.G(b.h(0,"fields")),o=p.length,n=t.f,m=t.N,j=t.z,i=c+1,h=0;h<p.length;p.length===o||(0,A.o)(p),++h){g=p[h]
if(a.h(0,g.h(0,f))!=null)r.push(A.a(g.h(0,f))+": "+A.EB(a.h(0,g.h(0,f)),n.a(g.h(0,"type")).H(0,m,j),i))}k=B.b.B(r,", ")
return c===0?k:"{"+k+"}"}return A.a(a)},
EG(a){var s=a.h(0,"text")
if(s==null)s=a.h(0,"name")
return A.bM(A.a(s==null?"":s))},
M4(a){var s="Datetime",r="Duration",q=A.q("^U?Int(8|16|32|64)$",!0,!1,!1)
if(q.b.test(a))return"Int64"
if(a==="Float32"||a==="Float64")return"Float64"
if(B.b.q(B.bn,a))return a
if(B.a.E(a,s))return s
if(B.a.E(a,r))return r
return"String"},
GE(a){var s=t.s,r=A.c([],s)
if(J.j(a.h(0,"required"),!0))r.push("Pflichtfeld")
if(J.j(a.h(0,"unique"),!0))r.push("eindeutig")
if(a.h(0,"min")!=null||a.h(0,"max")!=null){s=A.c([],s)
if(a.h(0,"min")!=null)s.push("ab "+A.a(a.h(0,"min")))
if(a.h(0,"max")!=null)s.push("bis "+A.a(a.h(0,"max")))
r.push(B.b.B(s," "))}s=t.j
if(s.b(a.h(0,"among")))r.push("einer von "+J.bC(s.a(a.h(0,"among")),", "))
if(a.h(0,"when")!=null)r.push(A.a(a.h(0,"when")))
return B.b.B(r,", ")},
zj(a){var s=0,r=A.w(t.H),q,p,o
var $async$zj=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:q=a
p=A
o=J
s=2
return A.h(a.S("database",A.e(["store",a.c.a],t.N,t.z)),$async$zj)
case 2:q.sjU(p.G(o.a1(c,"tables")))
return A.u(null,r)}})
return A.v($async$zj,r)},
JQ(a){return a.k(new A.zu(a))},
JR(a){return new A.zv(a)},
JP(b9){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8=null,a9="name",b0="kind",b1="rows",b2="Zeile",b3="Zeilen",b4=", ",b5="measures",b6="table",b7=b9.r,b8=b7.length
if(b8===0)return B.bD
s=t.N
r=t.S
q=A.r(s,r)
p=new A.zq(q,b7)
for(o=0;o<b7.length;b7.length===b8||(0,A.o)(b7),++o)p.$1(A.a(b7[o].h(0,a9)))
n=A.r(s,t.kO)
b8=t.W
m=A.r(r,b8)
l=A.c([],t.as)
s=A.R(b7,t.P)
B.b.aI(s,new A.zm(q))
k=s.length
j=t.g
i=t.s
h=t.j
o=0
for(;o<s.length;s.length===k||(0,A.o)(s),++o){g=s[o]
f=A.a(g.h(0,a9))
e=q.h(0,f)
e.toString
switch(g.h(0,b0)){case"pivot":d=A.aI(g.h(0,b1))
c=d===1?b2:b3
c="PivotTable \xb7 "+(A.a(d)+" "+c)
d=c
break
case"query":d=A.aI(g.h(0,b1))
c=d===1?b2:b3
c="Abfrage \xb7 "+(A.a(d)+" "+c)
d=c
break
case"cells":d="Einzelwerte"
break
default:d=A.aI(g.h(0,b1))
c=d===1?b2:b3
c="Tabelle \xb7 "+(A.a(d)+" "+c)
d=c
break}d=A.c([d],i)
c=j.a(g.h(0,"key"))
c=c==null?a8:J.cn(c)
if(c===!0)d.push("Schl\xfcssel: "+J.bC(h.a(g.h(0,"key")),b4))
c=j.a(g.h(0,b5))
c=c==null?a8:J.cn(c)
if(c===!0)d.push("Kennzahlen: "+J.bC(h.a(g.h(0,b5)),b4))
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
n.j(0,f,new A.av(a2,a3,a1))
e=J.j(g.h(0,b0),b6)||J.j(g.h(0,b0),"cells")?B.ag:B.ah
if(a){c=b===1?"Zeile verst\xf6\xdft":"Zeilen versto\xdfen"
c=""+b+" "+c+" gegen Regeln"}else c=a8
B.b.t(l,new A.i7(a2,a3,210,a1,new A.f("map.table",a8,a8,B.d,a8,f,new A.zn(b9,f),"Die Tabelle "+f+" zeigen",!1,!1,a8,a8,B.c),d,e,c))}a4=new A.zl(n)
s=A.c([],t.he)
for(k=b7.length,o=0;i=b7.length,o<i;b7.length===k||(0,A.o)(b7),++o){g=b7[o]
for(i=A.G(g.h(0,"relations")),e=i.length,a5=0;a5<i.length;i.length===e||(0,A.o)(i),++a5){a6=i[a5]
if(n.V(A.a(a6.h(0,b6))))s.push(new A.fa(a4.$2(A.a(g.h(0,a9)),A.a(a6.h(0,b6))),A.a(a6.h(0,a9))+": "+J.bC(h.a(a6.h(0,"columns")),b4)+" \u2192 "+J.bC(h.a(a6.h(0,"to")),b4),!1))}}for(o=0;o<b7.length;b7.length===i||(0,A.o)(b7),++o){g=b7[o]
k=j.a(g.h(0,"sources"))
k=J.Y(k==null?B.t:k)
while(k.m()){a7=k.gp()
if(n.V(A.a(a7)))s.push(new A.fa(a4.$2(A.a(a7),A.a(g.h(0,a9))),"liest",!0))}}r=new A.bU(q,q.$ti.i("bU<2>")).az(0,0,new A.zo(),r)
b8=new A.bU(m,m.$ti.i("bU<2>")).az(0,0,new A.zp(),b8)
k=b7.length
j=k===1?"Tabelle":"Tabellen"
i=t.T
return A.c([new A.M(B.v,A.c([new A.k("Datenbank: "+(""+k+" "+j),B.H,a8,a8),B.eA,new A.f9(l,s,40+(r+1)*300,b8+20)],i),a8)],i)},
JT(a1){var s,r,q,p,o,n,m,l,k=null,j="name",i="sheet",h=a1.gO(),g=new A.zF(),f=new A.zJ(),e=new A.zI(),d=A.jN(a1),c=A.G(a1.y.h(0,"stacks")),b=A.Ey(d.a,d.b,d.c),a=t.T,a0=A.c([],a)
if(a1.gR())a0.push(new A.f("check.data",k,k,B.d,k,"Daten gegen die Mappe pr\xfcfen",new A.zG(a1),k,!1,!1,k,k,B.c))
else a0.push(B.eR)
if(a1.gR()&&c.length!==0)a0.push(new A.f("add.sheet",k,k,B.d,k,"Blatt hinzuf\xfcgen \u2026",new A.zH(a1,c),k,!1,!1,k,k,B.c))
b=A.c([B.dw,new A.k(b,B.c,k,k),new A.M(B.y,a0,k)],a)
a0=a1.ev
if(a0.length!==0)b.push(new A.k(a0,B.a5,k,k))
a0=A.c([],t.G)
for(s=a1.ga4(),r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
o=a1.d2(A.n(p.h(0,j)),new A.a8(a1.c.a,B.B,A.n(p.h(0,j))))
n=p.h(0,"kind")
m=B.C.h(0,n)
n=m==null?A.a(n):m
if(p.h(0,i)==null)m="\u2013"
else{m=A.a(p.h(0,i))
l=p.h(0,"ref")
m+=A.a(l==null?"":l).length===0?"":"!"+A.a(p.h(0,"ref"))}l=p.h(0,i)==null?"Nicht aus der Mappe: hier angelegt":k
a0.push(new A.aV(A.c([o,new A.k(n,B.c,k,k),new A.k(m,B.c,l,k),new A.k(""+A.G(p.h(0,"columns")).length,B.c,k,k),new A.k(A.a(e.$2(p,g)),B.c,k,k),new A.k(A.a(e.$2(p,f)),B.c,k,k)],a),J.j(p.h(0,j),a1.c.c)))}b.push(new A.bd(B.bS,a0,!1))
if(h!=null)B.b.u(b,A.JS(a1,h))
return A.c([new A.M(B.v,b,k)],a)},
jN(a){var s,r,q,p,o,n,m,l,k=a.y
k=A.G(k==null?null:k.h(0,"tables"))
s=A.D(k)
r=s.i("dt<1,B<b,@>>")
q=r.i("y<p.E>")
p=A.R(new A.y(new A.dt(k,s.i("p<B<b,@>>(1)").a(new A.zL()),r),r.i("A(p.E)").a(new A.zM()),q),q.i("p.E"))
o=A.r(t.N,t.S)
for(k=A.D(p),s=k.i("A(1)"),r=s.a(new A.zN()),q=B.b.gD(p),r=new A.cN(q,r,k.i("cN<1>"));r.m();){n=q.gp().h(0,"why")
m=A.cj(B.b.gC(A.a(n==null?"":n).split(":")))
n=o.h(0,m)
o.j(0,m,(n==null?0:n)+1)}r=o.$ti.i("aG<1,2>")
r=A.R(new A.aG(o,r),r.i("p.E"))
B.b.aI(r,new A.zO())
q=A.D(r)
l=new A.U(r,q.i("b(1)").a(new A.zP()),q.i("U<1,b>")).B(0,", ")
return new A.av(new A.y(p,s.a(new A.zQ()),k.i("y<1>")).gl(0),p.length,l)},
JS(a,b){var s,r,q,p,o,n="kind",m=null,l=J.j(b.h(0,n),"stack"),k=A.n(b.h(0,"name")),j=A.G(b.h(0,"members")),i=b.h(0,n),h=B.C.h(0,i)
i=h==null?A.a(i):h
h=t.T
i=A.c([new A.k(k+" \u2013 "+i,B.m,m,m)],h)
if(l)i.push(new A.k("gleich gebaute Bl\xe4tter: "+A.a(b.h(0,"sheet")),B.h,m,m))
if(a.gR()&&!l)i.push(new A.f("rename.item",m,m,B.d,m,"umbenennen \u2026",new A.zB(a,k),"Der Region einen Namen geben, der sagt, was sie ist. Die Mappe selbst \xe4ndert sich dadurch nicht.",!1,!1,m,m,B.c))
s=A.c([J.j(b.h(0,n),"cells")?"Zelle":"Spalte","Typ","Formel","Stand","liest","Ausnahmen"],t.s)
r=A.c([],t.G)
for(q=A.G(b.h(0,"columns")),p=q.length,o=0;o<q.length;q.length===p||(0,A.o)(q),++o)r.push(new A.zC(q[o],b,a,l,k,j).$0())
return A.c([new A.M(B.y,i,m),new A.bd(s,r,!0)],h)},
ha(a,b){var s=0,r=A.w(t.H),q,p
var $async$ha=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:s=3
return A.h(a.b.a_("Neuer Name f\xfcr \xbb"+b+"\xab:",b),$async$ha)
case 3:p=d
if(p==null||p.length===0||p===b){s=1
break}s=6
return A.h(a.G("rename",A.e(["region",b,"name",p],t.N,t.z),new A.zK(b,p)),$async$ha)
case 6:s=d!=null?4:5
break
case 4:s=7
return A.h(a.ak(new A.a8(a.c.a,B.B,p)),$async$ha)
case 7:case 5:case 1:return A.u(q,r)}})
return A.v($async$ha,r)},
h9(a,b){var s=0,r=A.w(t.H),q,p,o,n
var $async$h9=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:o=a.b
s=3
return A.h(o.a_("Welches Blatt soll kopiert werden?",b),$async$h9)
case 3:n=d
if(n==null||n.length===0){s=1
break}s=4
return A.h(o.aD("Name des neuen Blatts:"),$async$h9)
case 4:p=d
if(p==null||p.length===0){s=1
break}s=5
return A.h(a.G("add_sheet",A.e(["like",n,"name",p],t.N,t.z),new A.zw(p)),$async$h9)
case 5:case 1:return A.u(q,r)}})
return A.v($async$h9,r)},
zT(a){var s=0,r=A.w(t.H),q
var $async$zT=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:q=a
s=2
return A.h(a.S("port",A.e(["store",a.c.a],t.N,t.z)),$async$zT)
case 2:q.sb6(c)
return A.u(null,r)}})
return A.v($async$zT,r)},
hh(a,b){var s=0,r=A.w(t.H),q,p
var $async$hh=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:p=b
if(p){s=3
break}else d=p
s=4
break
case 3:s=5
return A.h(a.b.ar("Das Programm neu schreiben? Was darin von Hand ge\xe4ndert wurde, geht verloren."),$async$hh)
case 5:d=!d
case 4:if(d){s=1
break}p=a
s=6
return A.h(a.S("export_port",A.e(["store",a.c.a,"replace",b],t.N,t.z)),$async$hh)
case 6:p.sb6(d)
a.ac("Programm geschrieben: "+A.a(a.dj.h(0,"folder")))
a.I()
case 1:return A.u(q,r)}})
return A.v($async$hh,r)},
K1(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5=null,a6="how",a7="name",a8="region",a9="state",b0="can_check",b1="reason",b2=b3.dj
if(b2==null)return B.N
if(!J.j(b2.h(0,"exists"),!0)){s=t.T
r=A.c([B.aP,B.dv],s)
if(b3.gR())r.push(new A.f("make.program",a5,a5,B.d,a5,"Programm erzeugen",new A.zX(b3),"Schreibt ein Python-Projekt auf Polars in den Ordner "+A.a(b2.h(0,"folder")),!1,!1,a5,a5,B.c))
else r.push(B.dO)
return A.c([new A.M(B.v,r,a5)],s)}q=A.G(b2.h(0,"items"))
p=new A.A4(q)
s=p.$2(a6,"polars")
r=p.$2(a6,"plan")
if(typeof s!=="number")return s.cL()
if(typeof r!=="number")return A.hH(r)
if(b3.c.c==null)o=q
else{n=A.D(q)
m=n.i("y<1>")
o=A.R(new A.y(q,n.i("A(1)").a(new A.zY(b3)),m),m.i("p.E"))}l=b3.ew
n=A.D(q)
k=A.T(new A.y(q,n.i("A(1)").a(new A.zZ(l)),n.i("y<1>")),t.P)
j=J.j(b2.h(0,"checked"),!0)
n=A.c7(t.N)
m=b3.y
m=A.G(m==null?a5:m.h(0,"tables"))
i=m.length
h=0
for(;h<m.length;m.length===i||(0,A.o)(m),++h){g=m[h]
for(f=A.G(g.h(0,"columns")),e=f.length,d=0;d<f.length;f.length===e||(0,A.o)(f),++d){c=f[d]
n.t(0,A.a(g.h(0,a7))+"["+A.a(c.h(0,a7))+"]")}}m=t.s
i=A.c([],m)
for(f=q.length,h=0;e=q.length,h<e;q.length===f||(0,A.o)(q),++h){b=q[h]
if(!n.q(0,A.a(b.h(0,a8))+"["+A.a(b.h(0,a7))+"]"))i.push(A.a(b.h(0,a8))+"["+A.a(b.h(0,a7))+"]")}s=A.Ey(s+r,e,"")
if(j)r=" Letzte Pr\xfcfung gegen die Mappe: richtig "+A.a(p.$2(a9,"ok"))+", abweichend "+A.a(p.$2(a9,"differs"))+", nicht berechnet "+A.a(p.$2(a9,"kept"))+"."
else r=J.j(b2.h(0,b0),!0)?" Noch nicht gegen die Mappe gepr\xfcft.":""
n=t.T
r=A.c([B.aP,new A.k(s+r,B.c,a5,a5)],n)
if(i.length!==0)r.push(new A.k("Das Programm ist \xe4lter als die Daten: Es nennt "+B.b.B(i,", ")+", was es hier nicht mehr gibt. \xbbNeu erzeugen\xab schreibt es f\xfcr den Stand von jetzt.",B.p,a5,a5))
s=A.c([],n)
if(J.j(b2.h(0,b0),!0))s.push(new A.f("check",a5,a5,B.d,a5,"Pr\xfcfen",new A.A_(b3,p),"check.py des Programms ausf\xfchren: jeden Wert gegen die Mappe",!1,!1,a5,a5,B.c))
i=b2.h(0,"url")!=null?"Herunterladen":"Ordner zeigen"
s.push(new A.f("program.deliver",a5,a5,B.d,a5,i,new A.A0(b3,b2),a5,!1,!1,a5,a5,B.c))
s.push(new A.f("remake",a5,a5,B.d,a5,"Neu erzeugen \u2026",b3.gR()?new A.A1(b3):a5,a5,!1,!1,a5,a5,B.c))
i=b3.c
if(i.c!=null)s.push(b3.d2("alle Tabellen",new A.a8(i.a,B.F,a5)))
s.push(new A.f("for.developers",a5,a5,B.d,a5,"F\xfcr Entwickler und Agenten",new A.A2(b3),"Wo das Programm liegt, wie es geschrieben ist und wie man es weiterbaut",b3.bx,!1,a5,a5,B.c))
r.push(new A.M(B.y,s,a5))
if(b3.bx)r.push(new A.M(B.T,A.c([new A.k("Ordner: "+A.a(b2.h(0,"folder"))+" \xb7 "+A.a(p.$2(a6,"polars"))+" lesbar geschrieben, "+A.a(p.$2(a6,"plan"))+" als \xdcbersetzung des Rechenkerns.",B.k,a5,a5),B.ez],n),a5))
s=A.c(["Tabelle","Spalte oder Zelle","Formel","Stand","Gepr\xfcft"],m)
if(b3.bx)s.push("Zeile")
m=A.c([],t.G)
for(i=o.length,h=0;h<o.length;o.length===i||(0,A.o)(o),++h){b=o[h]
f=A.a(b.h(0,a8))
e=A.a(b.h(0,a7))
if(b.h(0,"logic")!=null){a=b.h(0,"logic")
a0=A.a(a)
a1=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
a=a1.b.test(a0)||B.a.q(a0,"pl.col(")?A.a(a):A.aZ(A.a(a),b3.ga7(),!0,!0)}else a=A.a(b.h(0,"formula"))
a0=B.bX.h(0,b.h(0,a6))
if(a0==null)a0=A.a(b.h(0,a6))
a1=J.j(b.h(0,a6),"rest")?B.Q:B.V
a2=b.h(0,b1)==null?B.c_.h(0,b.h(0,a6)):A.cj(b.h(0,b1))
a3=B.bZ.h(0,b.h(0,a9))
if(a3==null)a3="\u2013"
a4=J.j(b.h(0,a9),"differs")?B.p:B.c
a4=A.c([new A.k(f,B.c,a5,a5),new A.f(a5,a5,a5,B.d,a5,e,new A.A3(b3,b),a5,!1,!0,a5,a5,B.c),new A.k(a,B.U,a5,a5),new A.k(a0,a1,a2,a5),new A.k(a3,a4,a5,a5)],n)
if(b3.bx)a4.push(new A.k(A.a(b.h(0,"line")),B.c,a5,a5))
m.push(new A.aV(a4,A.a(b.h(0,a8))+"/"+A.a(b.h(0,a7))===l))}r.push(new A.bd(s,m,!0))
if(k!=null){s=A.a(k.h(0,a8))
m=A.a(k.h(0,a7))
i=b3.bx?": port/calc.py, Zeile "+A.a(k.h(0,"line")):", wie das Programm es rechnet"
i=A.c([new A.k(s+" \xb7 "+m+i,B.m,a5,a5)],n)
if(k.h(0,b1)!=null)i.push(new A.k(A.cj(k.h(0,b1)),B.k,a5,a5))
i.push(new A.k(A.a(k.h(0,"code")),B.a5,a5,a5))
B.b.u(r,i)}return A.c([new A.M(B.v,r,a5)],n)},
hi(a){return A.K2(a)},
K2(a){var s=0,r=A.w(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e,d
var $async$hi=A.x(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:f=a.gO()
if(a.p3!=="query"||f==null||f.h(0,"derived")==null){a.seR(null)
s=1
break}k=t.N
j=t.z
n=t.f.a(f.h(0,"derived")).H(0,k,j)
i=A.dY(n)
h=a.rx
if(h==null)h=i.length-1
m=B.e.aq(h,0,i.length-1)+1
p=4
d=a
s=7
return A.h(a.a.$2("query_preview",A.e(["store",a.c.a,"name",f.h(0,"name"),"spec",n,"upto",m,"limit",8],k,j)),$async$hi)
case 7:d.seR(c)
p=2
s=6
break
case 4:p=3
e=o.pop()
l=A.ae(e)
a.seR(A.e(["error",A.a(l)],k,j))
s=6
break
case 3:s=2
break
case 6:case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$hi,r)},
jP(a,b,c){var s=0,r=A.w(t.H),q,p,o,n,m,l
var $async$jP=A.x(function(d,e){if(d===1)return A.t(e,r)
for(;;)switch(s){case 0:p=t.N
o=t.z
n=t.f.a(a.gO().h(0,"derived")).H(0,p,o)
m=a.c
l=A.r(p,o)
l.j(0,"steps",b)
q=n.h(0,"chart")
if(q!=null)l.j(0,"chart",q)
s=2
return A.h(a.G("derive",A.e(["name",m.c,"spec",l],p,o),new A.Ad(c)),$async$jP)
case 2:return A.u(null,r)}})
return A.v($async$jP,r)},
K3(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=null,b0="error",b1="rows",b2=b3.gO()
if(b2==null||b2.h(0,"derived")==null)return B.br
s=t.f
r=A.dY(s.a(b2.h(0,"derived")).H(0,t.N,t.z))
q=b3.rx
if(q==null)q=r.length-1
p=B.e.aq(q,0,r.length-1)
o=b3.x1
q=o==null
n=A.G(q?a9:o.h(0,"steps"))
m=new A.A9(b3)
l=t.T
k=A.c([B.eG],l)
for(j=t.P,i=A.aQ(r,0,j),h=J.Y(i.a),g=i.b,i=new A.a6(h,g,A.z(i).i("a6<1>"));i.m();){f={}
e=i.c
e=e>=0?new A.C(g+e,h.gp()):A.X(A.af())
f.a=f.b=null
d=f.b=e.a
c=e.b
f.a=c
e=A.EC(c)
b=A.cY(n,d,j)
A:{a=s.b(b)
if(a)a0=b.h(0,b0)!=null
else a0=!1
if(a0){a="Fehler"
break A}if(a){a=A.a(b.h(0,b1))+" Z."
break A}a=a9
break A}a=A.c([new A.f("query.step",a9,a9,B.d,a9,""+(d+1)+". "+e,new A.Aa(f,b3),a9,d===p,!0,a9,a,B.c)],l)
if(f.b>1)a.push(new A.f("query.up",a9,a9,B.d,a9,"\u2191",new A.Ab(f,b3,m,r),"Eine Stelle fr\xfcher",!1,!1,a9,a9,B.c))
if(f.b>0)a.push(new A.f("query.remove",a9,a9,B.d,a9,"\u2715",new A.Ac(f,b3,m,r),"Diesen Schritt entfernen",!1,!1,a9,a9,B.c))
k.push(new A.M(B.j,a,a9))}k.push(new A.f("query.add",a9,a9,A.K4(b3,r,p),a9,"+ Schritt",a9,a9,!1,!1,a9,a9,B.c))
if((q?a9:o.h(0,b0))!=null)k.push(new A.k(A.a(o.h(0,b0)),B.p,a9,a9))
a1=A.cY(n,p,j)
if(s.b(a1)){i=a1.h(0,b0)!=null
a2=a1}else{a2=a9
i=!1}if(i)k.push(new A.k("Schritt "+(p+1)+": "+A.a(a2.h(0,b0)),B.p,a9,a9))
a3=A.cY(n,p,j)
if(s.b(a3)){s=a3.h(0,b1)!=null
a2=a3}else{a2=a9
s=!1}if(s){s=A.aI(a2.h(0,b1))
j=s===1?"Zeile":"Zeilen"
j=A.c([new A.k("Nach Schritt "+(p+1)+": "+(A.a(s)+" "+j),B.n,a9,a9)],l)
a4=A.G(q?a9:o.h(0,b1))
s=a4.length
if(s!==0){s=A.c([],t.s)
for(q=A.G(a2.h(0,"columns")),i=q.length,a5=0;a5<q.length;q.length===i||(0,A.o)(q),++a5)s.push(A.a(q[a5].h(0,"name")))
q=A.c([],t.G)
for(i=a4.length,a5=0;a5<a4.length;a4.length===i||(0,A.o)(a4),++a5){a6=a4[a5]
h=A.c([],l)
for(g=A.G(a2.h(0,"columns")),e=g.length,a7=0;a7<g.length;g.length===e||(0,A.o)(g),++a7){a8=g[a7]
h.push(new A.k(A.hJ(a6.h(0,a8.h(0,"name")),a8.h(0,"dtype")),B.c,a9,a9))}q.push(new A.aV(h,!1))}j.push(new A.bd(s,q,!1))}B.b.u(k,j)}return k},
K4(a,b,c){var s,r,q,p,o,n,m,l=null,k=A.c([],t.s),j=a.gO()
j=A.G(j==null?l:j.h(0,"columns"))
s=j.length
r=0
for(;r<j.length;j.length===s||(0,A.o)(j),++r){q=j[r]
if(J.j(q.h(0,"derived"),!0))k.push(A.a(q.h(0,"name")))}p=new A.Aq(a,b,c)
o=new A.Ar(a)
n=new A.AF()
k=A.c([new A.f("query.filter",l,l,B.d,l,"Zeilen filtern \u2026",new A.As(a,o,p,k),l,!1,!1,l,l,B.c),new A.f("query.add.column",l,l,B.d,l,"Benutzerdefinierte Spalte \u2026",new A.At(a,o,p),l,!1,!1,l,l,B.c),new A.f("query.select",l,l,B.d,l,"Spalten ausw\xe4hlen \u2026",new A.Au(a,o,k,p,n),l,!1,!1,l,l,B.c),new A.f("query.drop",l,l,B.d,l,"Spalten entfernen \u2026",new A.Ax(a,o,p,n),l,!1,!1,l,l,B.c),new A.f("query.rename",l,l,B.d,l,"Umbenennen \u2026",new A.Ay(a,o,n,p),l,!1,!1,l,l,B.c),new A.f("query.sort",l,l,B.d,l,"Sortieren \u2026",new A.Az(a,o,p),l,!1,!1,l,l,B.c),new A.f("query.group",l,l,B.d,l,"Gruppieren nach \u2026",new A.AA(a,o,p,n),l,!1,!1,l,l,B.c),new A.f("query.join",l,l,B.d,l,"Abfragen zusammenf\xfchren \u2026",new A.AB(a,o,n,p),l,!1,!1,l,l,B.c)],t.h)
j=a.ga4()
s=A.D(j)
s=A.T(new A.y(j,s.i("A(1)").a(new A.AC(b)),s.i("y<1>")),t.P)
j=A.G(s==null?l:J.a1(s,"relations"))
s=j.length
r=0
for(;r<j.length;j.length===s||(0,A.o)(j),++r){m=j[r]
k.push(new A.f("query.join.relation",l,l,B.d,l,"Zusammenf\xfchren \xfcber "+A.a(m.h(0,"name"))+" ("+A.a(m.h(0,"table"))+")",new A.AD(a,p,m),l,!1,!1,l,l,B.c))}k.push(new A.f("query.concat",l,l,B.d,l,"Abfragen anf\xfcgen \u2026",new A.AE(a,o,p,n),l,!1,!1,l,l,B.c))
k.push(new A.f("query.head",l,l,B.d,l,"Erste Zeilen beibehalten \u2026",new A.Av(a,o,p),l,!1,!1,l,l,B.c))
k.push(new A.f("query.unique",l,l,B.d,l,"Duplikate entfernen",new A.Aw(a,p),l,!1,!1,l,l,B.c))
return k},
jO(a,b){var s=0,r=A.w(t.H),q
var $async$jO=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:q=t.N
s=2
return A.h(A.cc(a,b+"_Abfrage",A.e(["steps",A.c([A.e(["op","source","table",b],q,q)],t.r)],q,t.z)),$async$jO)
case 2:a.p3="query"
a.rx=null
s=3
return A.h(A.hi(a),$async$jO)
case 3:return A.u(null,r)}})
return A.v($async$jO,r)},
dY(a){var s,r,q,p="join",o="filter",n="values",m="group"
if(t.j.b(a.h(0,"steps")))return A.G(a.h(0,"steps"))
s=A.c([],t.t)
if(a.h(0,"source")!=null)s.push(A.e(["op","source","table",a.h(0,"source")],t.N,t.z))
r=t.Y.a(a.h(0,p))
if((r==null?null:r.h(0,"table"))!=null){r=t.N
q=A.r(r,t.z)
q.j(0,"op",p)
q.u(0,t.f.a(a.h(0,p)).H(0,r,t.X))
s.push(q)}r=a.h(0,o)
if(B.a.v(A.a(r==null?"":r)).length!==0){r=A.r(t.N,t.z)
r.j(0,"op",o)
r.j(0,"when",a.h(0,o))
q=a.h(0,"filter_text")
if(q!=null)r.j(0,"text",q)
s.push(r)}if(A.G(a.h(0,n)).length===0){r=t.g.a(a.h(0,m))
r=J.cn(r==null?B.l:r)}else r=!0
if(r){r=A.r(t.N,t.z)
r.j(0,"op",m)
q=a.h(0,m)
r.j(0,"by",q==null?B.t:q)
q=a.h(0,n)
r.j(0,n,q==null?B.t:q)
q=a.h(0,"every")
if(q!=null)r.j(0,"every",q)
s.push(r)}r=t.g.a(a.h(0,"sort"))
if(J.cn(r==null?B.l:r))s.push(A.e(["op","sort","by",a.h(0,"sort")],t.N,t.z))
return s},
GT(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f
if(!t.j.b(a.h(0,"steps")))return a
s=A.dY(a)
for(r=s.length,q=-1,p=0;p<s.length;s.length===r||(0,A.o)(s),++p,q=o){o=B.b.au(B.bV,A.a(s[p].h(0,"op")))
if(o<=q)return null}r=new A.Df(s)
n=t.N
m=t.z
l=A.r(n,m)
k=r.$1("source")
l.j(0,"source",k==null?null:J.a1(k,"table"))
j=r.$1("join")
if(j!=null)l.j(0,"join",A.e(["table",j.h(0,"table"),"on",j.h(0,"on")],n,m))
i=r.$1("filter")
if(i!=null){k=A.r(n,m)
k.j(0,"filter",i.h(0,"when"))
h=i.h(0,"text")
if(h!=null)k.j(0,"filter_text",h)
l.u(0,k)}g=r.$1("group")
if(g!=null){n=A.r(n,m)
n.j(0,"group",g.h(0,"by"))
n.j(0,"values",g.h(0,"values"))
m=g.h(0,"every")
if(m!=null)n.j(0,"every",m)
l.u(0,n)}f=r.$1("sort")
if(f!=null)l.j(0,"sort",f.h(0,"by"))
r=a.h(0,"chart")
if(r!=null)l.j(0,"chart",r)
return l},
EC(a){var s,r,q,p,o="columns",n="column",m="by"
t.P.a(a)
s=new A.Dv()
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
q=(q==null?B.R:q).gae()
q=q.gD(q)
while(q.m()){p=q.gp()
r.push(A.a(p.a)+" \u2192 "+A.a(p.b))}r="Umbenannt: "+B.b.B(r,", ")
break
case"cast":r="Typ von "+A.a(a.h(0,n))+": "+A.bM(A.a(a.h(0,"dtype")))
break
case"group":r=J.aq(s.$1(a.h(0,m)))===0?"Zusammengefasst":"Gruppiert nach "+A.a(s.$1(a.h(0,m)))
break
case"unnest":r="Struktur "+A.a(a.h(0,n))+" aufgel\xf6st"
break
case"nest":r="Struktur "+A.a(a.h(0,"into"))+" gebildet"
break
case"explode":r="Liste "+A.a(a.h(0,n))+" in Zeilen"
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
Mu(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f=A.k3(a.a,!0),e=a.b
A:{s=null
if(e!=null){s=A.c([],t.kN)
for(r=e.a,q=r.length,p=t.bW,o=0;o<r.length;r.length===q||(0,A.o)(r),++o){n=r[o]
m=A.c([],p)
for(l=n.b,k=l.length,j=0;j<l.length;l.length===k||(0,A.o)(l),++j){i=l[j]
h=A.k3(i.b,!1)
g=h.length
if(g!==0)m.push(new A.ai(i.a,h))}s.push(new A.aR(n.a,m,n.c,n.d,n.e))}s=new A.dA(s,e.b,e.c)
break A}break A}r=A.k3(a.c,!1)
q=A.k3(a.d,!1)
p=A.c([],t.h)
for(m=a.e,l=m.length,o=0;o<m.length;m.length===l||(0,A.o)(m),++o){k=A.k1(m[o])
if(k!=null)p.push(k)}return new A.iS(f,s,r,q,p,a.f,a.r)},
k1(a){var s,r,q,p,o,n=null,m=a.a
if(m!=null&&!B.d2.q(0,m))return n
s=A.c([],t.h)
for(r=a.d,q=r.length,p=0;o=r.length,p<o;r.length===q||(0,A.o)(r),++p){o=A.k1(r[p])
if(o!=null)s.push(o)}r=a.r
if(r==null&&o!==0&&!new A.y(s,t.cj.a(new A.BB()),t.mX).gD(0).m())return n
return new A.f(m,a.b,n,s,n,a.f,r,a.w,a.x,a.y,a.z,a.Q,a.as)},
k3(a,b){var s,r,q,p=A.c([],t.T)
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.o)(a),++r){q=A.Lo(a[r],b)
if(q!=null)p.push(q)}return p},
Lo(a,b){var s,r,q,p,o,n,m,l,k,j,i,h=null
A:{if(a instanceof A.f){s=A.k1(a)
break A}s=a instanceof A.as
r=h
q=!1
if(s){if(a.e==null){q=a.x
q=B.a.E(q,"Suchen")||B.a.E(q,"Werte suchen")}else q=!0
p=a}else p=r
if(q){s=p
break A}if(s){s=a.r
if(s.length===0)s=r
else{r=a.z?B.U:B.c
r=new A.k(s,r,a.y,h)
s=r}break A}if(a instanceof A.M){s=new A.M(a.a,A.k3(a.b,b),h)
break A}s=a instanceof A.bG
if(s){r=b
o=a}else{o=r
r=!1}if(r){s=o
break A}n={}
n.a=null
if(s){n.a=a
s=a.a
r=A.D(s)
r=A.T(new A.y(s,r.i("A(1)").a(new A.Cc(n)),r.i("y<1>")),t.O)
s=r==null?h:r.b
s=new A.k(s==null?"":s,B.h,h,h)
break A}if(a instanceof A.ee){s=new A.k(a.a,B.k,h,h)
break A}m={}
m.a=null
if(a instanceof A.dm){m.a=a
s=A.c([],t.iT)
for(r=a.a,q=r.length,l=0;l<r.length;r.length===q||(0,A.o)(r),++l){k=r[l]
if(!k.f)s.push(new A.bQ(k.a,k.b,k.c,k.d,h,!1,B.d,k.w,k.x,k.y,k.z,k.Q,k.as,k.at,k.ax,k.ay))}r=m.a
q=r.x
q=q==null?h:A.k1(q)
j=m.a
i=j.d==null?h:new A.Cd(m)
r=A.DJ(new A.Ce(m),s,j.z,j.Q,h,r.w,!1,j.ax,r.f,i,q,j.y,h,r.b,h)
s=r
break A}s=a
break A}return s},
AL(a){return A.K7(a)},
K7(a){var s=0,r=A.w(t.H),q,p=2,o=[],n,m,l,k,j,i
var $async$AL=A.x(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:m=a.gO()
if(a.p3!=="relations"||m==null||J.j(m.h(0,"kind"),"cells")||m.h(0,"derived")!=null){a.seQ(B.K)
s=1
break}p=4
k=a
j=A
i=J
s=7
return A.h(a.a.$2("relations_proposed",A.e(["store",a.c.a,"region",m.h(0,"name")],t.N,t.z)),$async$AL)
case 7:k.seQ(j.G(i.a1(c,"proposed")))
p=2
s=6
break
case 4:p=3
l=o.pop()
a.seQ(B.K)
s=6
break
case 3:s=2
break
case 6:case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$AL,r)},
K8(a){var s,r,q,p,o,n,m,l,k,j,i,h=null,g=a.gO()
if(g==null||J.j(g.h(0,"kind"),"cells")||g.h(0,"derived")!=null)return B.bj
s=A.a(g.h(0,"name"))
r=A.c([],t.s)
q=t.g.a(g.h(0,"key"))
q=J.Y(q==null?B.t:q)
while(q.m())r.push(A.a(q.gp()))
p=A.G(g.h(0,"relations"))
o=new A.AZ()
q=t.T
r=A.c([B.aT,new A.M(B.j,A.c([B.dF,new A.as(h,h,h,!1,h,h,B.b.B(r,", "),new A.AV(a,s),"Spalten, die jede Zeile benennen","Die Spalten, deren Werte sagen, welche Zeile es ist (wie eine Kundennummer)",!1,!1,!1)],q),h)],q)
if(p.length===0)r.push(B.e9)
for(n=p.length,m=0;m<p.length;p.length===n||(0,A.o)(p),++m){l=p[m]
r.push(new A.M(B.j,A.c([new A.k(A.a(l.h(0,"name"))+": "+A.a(o.$1(l)),B.c,h,h),new A.f("relation.drop",h,h,B.d,h,"\u2715",new A.AW(a,s,l),"Diese Beziehung entfernen",!1,!1,h,h,B.c)],q),h))}r.push(new A.f("relation.new",h,h,B.d,h,"+ Beziehung \u2026",new A.AX(a,s),"Wie in Excel: Tabelle, Spalte, verwandte Tabelle, verwandte Spalte",!1,!1,h,h,B.c))
if(a.ry.length!==0){q=A.c([B.eM],q)
for(n=a.ry,k=n.length,j=t.j,m=0;m<n.length;n.length===k||(0,A.o)(n),++m){i=n[m]
q.push(new A.f("relation.take",h,h,B.d,h,A.a(o.$1(i))+" \xfcbernehmen",new A.AY(a,s,i),"Alle Werte von "+J.bC(j.a(i.h(0,"columns")),", ")+" stehen in "+A.a(i.h(0,"table"))+"["+J.bC(j.a(i.h(0,"to")),", ")+"]",!1,!1,h,h,B.c))}B.b.u(r,q)}return r},
K6(a0){var s,r,q,p,o,n,m,l,k,j=null,i="name",h=a0.gO(),g=t.h,f=A.c([],g),e=A.G(h==null?j:h.h(0,"relations")),d=e.length,c=t.j,b=t.P,a=0
for(;a<e.length;e.length===d||(0,A.o)(e),++a){s=e[a]
r=a0.ga4()
q=A.D(r)
p=A.T(new A.y(r,q.i("A(1)").a(new A.AJ(s)),q.i("y<1>")),b)
q=A.a(s.h(0,"table"))
r=A.a(s.h(0,i))
o=A.c([],g)
n=A.G(p==null?j:p.h(0,"columns"))
m=n.length
l=0
for(;l<n.length;n.length===m||(0,A.o)(n),++l){k=n[l]
if(!J.DE(c.a(s.h(0,"to")),k.h(0,i)))o.push(new A.f("lookup.column",j,j,B.d,j,A.a(k.h(0,i)),new A.AK(a0,h,s,k),j,!1,!1,j,j,B.c))}B.b.t(f,new A.f("lookup.relation",j,j,o,j,q+" ("+r+")",j,j,!1,!1,j,j,B.c))}return f},
fD:function fD(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=!1},
hP:function hP(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,a0,a1,a2,a3,a4,a5){var _=this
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
_.go=_.fy=_.fx=_.fr=null
_.id=300
_.ok=_.k4=_.k3=_.k2=_.k1=null
_.p1=0
_.R8=_.p4=_.p3=_.p2=null
_.RG=!1
_.rx=null
_.ry=n
_.to=o
_.x1=null
_.x2=p
_.xr=q
_.y1=0
_.y2=r
_.es=_.hh=_.bw=null
_.dg=s
_.hi=!1
_.dh=""
_.co=_.ap=null
_.di=a0
_.eu=_.cp=null
_.ev=""
_.ew=_.dj=null
_.cq=_.bx=!1
_.ex=_.bO=null
_.aU=0
_.ey=a1
_.aV=null
_.dk=a2
_.hj=a3
_.dl=a4
_.ez=null
_.cr=a5},
ki:function ki(a){this.a=a},
kj:function kj(a){this.a=a},
kr:function kr(a,b){this.a=a
this.b=b},
kv:function kv(a){this.a=a},
kn:function kn(a,b){this.a=a
this.b=b},
km:function km(a,b){this.a=a
this.b=b},
kk:function kk(){},
kt:function kt(){},
ku:function ku(a){this.a=a},
ks:function ks(a){this.a=a},
ko:function ko(){},
kl:function kl(a,b){this.a=a
this.b=b},
kp:function kp(){},
kq:function kq(a){this.a=a},
lC:function lC(a){this.a=a},
lD:function lD(a){this.a=a},
lw:function lw(a,b,c){this.a=a
this.b=b
this.c=c},
lv:function lv(a,b,c){this.a=a
this.b=b
this.c=c},
lx:function lx(a,b){this.a=a
this.b=b},
lu:function lu(a,b){this.a=a
this.b=b},
ly:function ly(a,b){this.a=a
this.b=b},
lt:function lt(a,b){this.a=a
this.b=b},
lz:function lz(a,b,c){this.a=a
this.b=b
this.c=c},
ls:function ls(a,b,c){this.a=a
this.b=b
this.c=c},
lI:function lI(a){this.a=a},
lJ:function lJ(a){this.a=a},
lA:function lA(){},
lE:function lE(a,b){this.a=a
this.b=b},
lF:function lF(){},
lG:function lG(a){this.a=a},
lH:function lH(a){this.a=a},
lB:function lB(){},
kR:function kR(a){this.a=a},
kP:function kP(a){this.a=a},
kQ:function kQ(a){this.a=a},
lr:function lr(a){this.a=a},
lq:function lq(){},
l9:function l9(a,b){this.a=a
this.b=b},
l8:function l8(a,b){this.a=a
this.b=b},
la:function la(a,b){this.a=a
this.b=b},
kz:function kz(a,b){this.a=a
this.b=b},
l7:function l7(a){this.a=a},
kL:function kL(){},
kM:function kM(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
kO:function kO(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
kN:function kN(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
kD:function kD(){},
kE:function kE(a){this.a=a},
kF:function kF(a){this.a=a},
kG:function kG(a){this.a=a},
kC:function kC(a,b){this.a=a
this.b=b},
kH:function kH(a,b){this.a=a
this.b=b},
kB:function kB(a,b){this.a=a
this.b=b},
kI:function kI(){},
kJ:function kJ(){},
kK:function kK(a,b){this.a=a
this.b=b},
kA:function kA(a,b){this.a=a
this.b=b},
l5:function l5(a){this.a=a},
l6:function l6(){},
l4:function l4(){},
kZ:function kZ(a,b){this.a=a
this.b=b},
kY:function kY(a,b){this.a=a
this.b=b},
kT:function kT(a){this.a=a},
l_:function l_(a){this.a=a},
kX:function kX(a){this.a=a},
l0:function l0(a,b){this.a=a
this.b=b},
kW:function kW(a,b){this.a=a
this.b=b},
l1:function l1(){},
l2:function l2(a){this.a=a},
kV:function kV(a){this.a=a},
l3:function l3(a,b){this.a=a
this.b=b},
kU:function kU(a,b){this.a=a
this.b=b},
kS:function kS(a){this.a=a},
lf:function lf(a){this.a=a},
lo:function lo(a,b){this.a=a
this.b=b},
lp:function lp(a,b){this.a=a
this.b=b},
lg:function lg(a,b,c){this.a=a
this.b=b
this.c=c},
le:function le(a,b){this.a=a
this.b=b},
lh:function lh(a,b,c){this.a=a
this.b=b
this.c=c},
ld:function ld(a,b){this.a=a
this.b=b},
li:function li(a){this.a=a},
lc:function lc(a){this.a=a},
lj:function lj(a,b,c){this.a=a
this.b=b
this.c=c},
lb:function lb(a,b,c){this.a=a
this.b=b
this.c=c},
lk:function lk(a){this.a=a},
ll:function ll(){},
ln:function ln(a){this.a=a},
lm:function lm(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
op:function op(a){this.a=a},
on:function on(a){this.a=a},
oo:function oo(a,b){this.a=a
this.b=b},
oj:function oj(a,b,c){this.a=a
this.b=b
this.c=c},
oi:function oi(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ol:function ol(a){this.a=a},
om:function om(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
og:function og(a,b,c){this.a=a
this.b=b
this.c=c},
ok:function ok(a,b){this.a=a
this.b=b},
oh:function oh(a,b){this.a=a
this.b=b},
oC:function oC(a){this.a=a},
oD:function oD(a){this.a=a},
ov:function ov(a){this.a=a},
ow:function ow(a,b){this.a=a
this.b=b},
ox:function ox(a,b){this.a=a
this.b=b},
oy:function oy(a,b){this.a=a
this.b=b},
oz:function oz(a){this.a=a},
oA:function oA(a){this.a=a},
uZ:function uZ(a,b,c){this.a=a
this.b=b
this.c=c},
uY:function uY(a,b){this.a=a
this.b=b},
vn:function vn(a,b,c){this.a=a
this.b=b
this.c=c},
vo:function vo(a,b){this.a=a
this.b=b},
uX:function uX(a){this.a=a},
oN:function oN(a,b){this.a=a
this.b=b},
oO:function oO(a,b){this.a=a
this.b=b},
oJ:function oJ(a,b,c){this.a=a
this.b=b
this.c=c},
oI:function oI(a,b){this.a=a
this.b=b},
oK:function oK(a,b,c){this.a=a
this.b=b
this.c=c},
oH:function oH(a,b){this.a=a
this.b=b},
oL:function oL(a,b,c){this.a=a
this.b=b
this.c=c},
oG:function oG(a,b){this.a=a
this.b=b},
oM:function oM(a,b,c){this.a=a
this.b=b
this.c=c},
oF:function oF(a,b){this.a=a
this.b=b},
va:function va(a,b,c){this.a=a
this.b=b
this.c=c},
vb:function vb(a,b){this.a=a
this.b=b},
vc:function vc(a,b,c){this.a=a
this.b=b
this.c=c},
vd:function vd(a,b){this.a=a
this.b=b},
v9:function v9(a){this.a=a},
ve:function ve(a,b){this.a=a
this.b=b},
v8:function v8(a){this.a=a},
vf:function vf(a,b){this.a=a
this.b=b},
v7:function v7(a){this.a=a},
vg:function vg(a,b){this.a=a
this.b=b},
v6:function v6(a){this.a=a},
vh:function vh(a,b){this.a=a
this.b=b},
v5:function v5(a){this.a=a},
vi:function vi(a,b){this.a=a
this.b=b},
v4:function v4(a){this.a=a},
vj:function vj(a,b){this.a=a
this.b=b},
v3:function v3(a){this.a=a},
vk:function vk(a,b){this.a=a
this.b=b},
v2:function v2(a){this.a=a},
vl:function vl(a,b,c){this.a=a
this.b=b
this.c=c},
v1:function v1(a,b,c){this.a=a
this.b=b
this.c=c},
vm:function vm(a,b){this.a=a
this.b=b},
v0:function v0(a,b){this.a=a
this.b=b},
v_:function v_(a){this.a=a},
uO:function uO(a,b){this.a=a
this.b=b},
uP:function uP(a){this.a=a},
uQ:function uQ(a,b){this.a=a
this.b=b},
uR:function uR(a,b,c){this.a=a
this.b=b
this.c=c},
uN:function uN(a,b){this.a=a
this.b=b},
uS:function uS(a,b){this.a=a
this.b=b},
pf:function pf(a,b,c){this.a=a
this.b=b
this.c=c},
pg:function pg(){},
ph:function ph(a,b){this.a=a
this.b=b},
p9:function p9(a,b,c){this.a=a
this.b=b
this.c=c},
p7:function p7(a,b){this.a=a
this.b=b},
pa:function pa(a,b,c){this.a=a
this.b=b
this.c=c},
p6:function p6(a,b){this.a=a
this.b=b},
pb:function pb(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
p5:function p5(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
p8:function p8(){},
pc:function pc(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
p4:function p4(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pd:function pd(a,b,c){this.a=a
this.b=b
this.c=c},
p3:function p3(a,b,c){this.a=a
this.b=b
this.c=c},
pe:function pe(a,b){this.a=a
this.b=b},
p2:function p2(a,b){this.a=a
this.b=b},
p1:function p1(a){this.a=a},
vN:function vN(a){this.a=a},
vL:function vL(a){this.a=a},
uK:function uK(){},
oP:function oP(a){this.a=a},
oE:function oE(a,b){this.a=a
this.b=b},
vK:function vK(a){this.a=a},
u3:function u3(a){this.a=a},
uM:function uM(){},
vC:function vC(){},
vD:function vD(a,b){this.a=a
this.b=b},
vz:function vz(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
vA:function vA(a,b){this.a=a
this.b=b},
vy:function vy(a,b){this.a=a
this.b=b},
vB:function vB(a,b,c){this.a=a
this.b=b
this.c=c},
oZ:function oZ(a){this.a=a},
p_:function p_(a){this.a=a},
p0:function p0(){},
u4:function u4(){},
u5:function u5(a){this.a=a},
vI:function vI(a,b){this.a=a
this.b=b},
vJ:function vJ(a,b,c){this.a=a
this.b=b
this.c=c},
vE:function vE(a,b,c){this.a=a
this.b=b
this.c=c},
vF:function vF(a,b,c){this.a=a
this.b=b
this.c=c},
vG:function vG(a,b){this.a=a
this.b=b},
vH:function vH(a){this.a=a},
uc:function uc(a){this.a=a},
ut:function ut(a){this.a=a},
uu:function uu(a){this.a=a},
ux:function ux(a){this.a=a},
uz:function uz(a,b){this.a=a
this.b=b},
uA:function uA(a,b,c){this.a=a
this.b=b
this.c=c},
uv:function uv(a,b){this.a=a
this.b=b},
ua:function ua(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ub:function ub(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
uy:function uy(a,b,c){this.a=a
this.b=b
this.c=c},
uw:function uw(){},
ud:function ud(){},
ue:function ue(){},
ul:function ul(a){this.a=a},
um:function um(a,b,c){this.a=a
this.b=b
this.c=c},
un:function un(a,b,c){this.a=a
this.b=b
this.c=c},
uo:function uo(a,b,c){this.a=a
this.b=b
this.c=c},
uq:function uq(a,b,c){this.a=a
this.b=b
this.c=c},
up:function up(a,b){this.a=a
this.b=b},
ur:function ur(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
u8:function u8(a){this.a=a},
u9:function u9(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
us:function us(a){this.a=a},
uf:function uf(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
u6:function u6(a){this.a=a},
u7:function u7(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ug:function ug(a,b,c){this.a=a
this.b=b
this.c=c},
uh:function uh(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ui:function ui(a,b,c){this.a=a
this.b=b
this.c=c},
uj:function uj(){},
uk:function uk(a){this.a=a},
tP:function tP(a){this.a=a},
tQ:function tQ(a){this.a=a},
tT:function tT(a,b){this.a=a
this.b=b},
r8:function r8(a){this.a=a},
r7:function r7(){},
tU:function tU(){},
r6:function r6(a){this.a=a},
tt:function tt(a,b){this.a=a
this.b=b},
tu:function tu(a,b){this.a=a
this.b=b},
tv:function tv(a){this.a=a},
tw:function tw(a){this.a=a},
q1:function q1(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o){var _=this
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
q8:function q8(a,b){this.a=a
this.b=b},
q7:function q7(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qa:function qa(a,b){this.a=a
this.b=b},
q9:function q9(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
q6:function q6(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
qb:function qb(a){this.a=a},
qc:function qc(a,b,c){this.a=a
this.b=b
this.c=c},
qd:function qd(a,b){this.a=a
this.b=b},
q5:function q5(a){this.a=a},
qf:function qf(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
qe:function qe(a,b,c,d,e,f,g,h,i){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i},
q2:function q2(a,b,c){this.a=a
this.b=b
this.c=c},
q3:function q3(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
q4:function q4(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
tO:function tO(a){this.a=a},
tS:function tS(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
tR:function tR(a){this.a=a},
tV:function tV(a,b,c){this.a=a
this.b=b
this.c=c},
u2:function u2(a,b,c){this.a=a
this.b=b
this.c=c},
u_:function u_(a,b,c){this.a=a
this.b=b
this.c=c},
tZ:function tZ(a,b){this.a=a
this.b=b},
u0:function u0(a,b,c){this.a=a
this.b=b
this.c=c},
tY:function tY(a,b,c){this.a=a
this.b=b
this.c=c},
tW:function tW(){},
u1:function u1(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
tX:function tX(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qO:function qO(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
r4:function r4(a){this.a=a},
r5:function r5(a,b){this.a=a
this.b=b},
r2:function r2(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
qX:function qX(a,b){this.a=a
this.b=b},
qW:function qW(a,b,c){this.a=a
this.b=b
this.c=c},
qY:function qY(a,b){this.a=a
this.b=b},
qV:function qV(a,b,c){this.a=a
this.b=b
this.c=c},
qZ:function qZ(a,b){this.a=a
this.b=b},
qU:function qU(a,b,c){this.a=a
this.b=b
this.c=c},
qQ:function qQ(a,b){this.a=a
this.b=b},
r_:function r_(a,b){this.a=a
this.b=b},
qT:function qT(a,b,c){this.a=a
this.b=b
this.c=c},
qP:function qP(a){this.a=a},
r0:function r0(a,b,c){this.a=a
this.b=b
this.c=c},
qS:function qS(a,b,c){this.a=a
this.b=b
this.c=c},
r1:function r1(a,b,c){this.a=a
this.b=b
this.c=c},
qR:function qR(a,b,c){this.a=a
this.b=b
this.c=c},
r3:function r3(a){this.a=a},
tx:function tx(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
tG:function tG(a,b){this.a=a
this.b=b},
tF:function tF(a,b){this.a=a
this.b=b},
tH:function tH(a,b){this.a=a
this.b=b},
tE:function tE(a,b){this.a=a
this.b=b},
tI:function tI(a,b){this.a=a
this.b=b},
tD:function tD(a,b){this.a=a
this.b=b},
tJ:function tJ(a,b){this.a=a
this.b=b},
tC:function tC(a,b){this.a=a
this.b=b},
tK:function tK(a,b,c){this.a=a
this.b=b
this.c=c},
tB:function tB(a,b,c){this.a=a
this.b=b
this.c=c},
tL:function tL(a,b,c){this.a=a
this.b=b
this.c=c},
tA:function tA(a,b,c){this.a=a
this.b=b
this.c=c},
tM:function tM(a,b,c){this.a=a
this.b=b
this.c=c},
tz:function tz(a,b,c){this.a=a
this.b=b
this.c=c},
tN:function tN(a,b,c){this.a=a
this.b=b
this.c=c},
ty:function ty(a,b,c){this.a=a
this.b=b
this.c=c},
r9:function r9(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,a0,a1,a2,a3){var _=this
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
rO:function rO(a){this.a=a},
ts:function ts(a){this.a=a},
rP:function rP(a,b){this.a=a
this.b=b},
rQ:function rQ(a,b){this.a=a
this.b=b},
t0:function t0(a,b){this.a=a
this.b=b},
tb:function tb(a,b){this.a=a
this.b=b},
rH:function rH(a,b){this.a=a
this.b=b},
tm:function tm(a,b,c){this.a=a
this.b=b
this.c=c},
rG:function rG(a,b,c){this.a=a
this.b=b
this.c=c},
tn:function tn(a,b,c){this.a=a
this.b=b
this.c=c},
rF:function rF(a,b,c){this.a=a
this.b=b
this.c=c},
to:function to(a,b){this.a=a
this.b=b},
rE:function rE(a,b){this.a=a
this.b=b},
tp:function tp(a,b){this.a=a
this.b=b},
rD:function rD(a,b){this.a=a
this.b=b},
tq:function tq(a,b){this.a=a
this.b=b},
rC:function rC(a,b){this.a=a
this.b=b},
tr:function tr(a,b,c){this.a=a
this.b=b
this.c=c},
rA:function rA(a,b,c){this.a=a
this.b=b
this.c=c},
rR:function rR(a,b){this.a=a
this.b=b},
rz:function rz(a,b){this.a=a
this.b=b},
rS:function rS(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ry:function ry(a,b,c){this.a=a
this.b=b
this.c=c},
rT:function rT(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rx:function rx(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rU:function rU(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rw:function rw(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rV:function rV(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
rv:function rv(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
rW:function rW(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
ru:function ru(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
rX:function rX(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rt:function rt(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rY:function rY(a,b){this.a=a
this.b=b},
rs:function rs(a,b){this.a=a
this.b=b},
rZ:function rZ(a,b){this.a=a
this.b=b},
rr:function rr(a,b){this.a=a
this.b=b},
t_:function t_(a,b){this.a=a
this.b=b},
rp:function rp(a,b){this.a=a
this.b=b},
t1:function t1(a,b,c){this.a=a
this.b=b
this.c=c},
ro:function ro(a,b,c){this.a=a
this.b=b
this.c=c},
rc:function rc(a,b){this.a=a
this.b=b},
t2:function t2(a,b,c){this.a=a
this.b=b
this.c=c},
rn:function rn(a,b,c){this.a=a
this.b=b
this.c=c},
rb:function rb(a,b){this.a=a
this.b=b},
t3:function t3(a,b,c){this.a=a
this.b=b
this.c=c},
rm:function rm(a,b,c){this.a=a
this.b=b
this.c=c},
t4:function t4(a,b){this.a=a
this.b=b},
rl:function rl(a,b){this.a=a
this.b=b},
t5:function t5(a,b){this.a=a
this.b=b},
rk:function rk(a,b){this.a=a
this.b=b},
t6:function t6(a,b){this.a=a
this.b=b},
rj:function rj(a,b){this.a=a
this.b=b},
t7:function t7(a,b){this.a=a
this.b=b},
ri:function ri(a,b){this.a=a
this.b=b},
t8:function t8(a,b){this.a=a
this.b=b},
rh:function rh(a,b){this.a=a
this.b=b},
t9:function t9(a,b){this.a=a
this.b=b},
rg:function rg(a,b){this.a=a
this.b=b},
ta:function ta(a,b){this.a=a
this.b=b},
rN:function rN(a,b){this.a=a
this.b=b},
tc:function tc(a,b){this.a=a
this.b=b},
rM:function rM(a,b){this.a=a
this.b=b},
td:function td(a,b){this.a=a
this.b=b},
rL:function rL(a,b){this.a=a
this.b=b},
te:function te(a,b,c){this.a=a
this.b=b
this.c=c},
rK:function rK(a,b,c){this.a=a
this.b=b
this.c=c},
tf:function tf(a,b,c){this.a=a
this.b=b
this.c=c},
rJ:function rJ(a,b,c){this.a=a
this.b=b
this.c=c},
tg:function tg(a,b){this.a=a
this.b=b},
rI:function rI(a,b){this.a=a
this.b=b},
ra:function ra(a){this.a=a},
th:function th(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rB:function rB(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ti:function ti(a,b,c){this.a=a
this.b=b
this.c=c},
rq:function rq(a,b,c){this.a=a
this.b=b
this.c=c},
tj:function tj(a,b,c){this.a=a
this.b=b
this.c=c},
rf:function rf(a,b,c){this.a=a
this.b=b
this.c=c},
tk:function tk(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
re:function re(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
tl:function tl(a,b,c){this.a=a
this.b=b
this.c=c},
rd:function rd(a,b,c){this.a=a
this.b=b
this.c=c},
qg:function qg(a,b){this.a=a
this.b=b},
pU:function pU(a,b){this.a=a
this.b=b},
po:function po(){},
qh:function qh(a){this.a=a},
qi:function qi(a,b){this.a=a
this.b=b},
pT:function pT(a,b){this.a=a
this.b=b},
qt:function qt(a){this.a=a},
pS:function pS(a){this.a=a},
qE:function qE(a,b){this.a=a
this.b=b},
pR:function pR(a,b){this.a=a
this.b=b},
pn:function pn(a,b){this.a=a
this.b=b},
qI:function qI(a){this.a=a},
pQ:function pQ(a){this.a=a},
pm:function pm(a){this.a=a},
qJ:function qJ(a){this.a=a},
pP:function pP(a){this.a=a},
pl:function pl(a){this.a=a},
qK:function qK(a,b,c){this.a=a
this.b=b
this.c=c},
pO:function pO(a,b,c){this.a=a
this.b=b
this.c=c},
qL:function qL(a){this.a=a},
pN:function pN(a){this.a=a},
pw:function pw(){},
qM:function qM(a){this.a=a},
pM:function pM(a){this.a=a},
pv:function pv(){},
qN:function qN(a){this.a=a},
pL:function pL(a){this.a=a},
pu:function pu(){},
qj:function qj(a){this.a=a},
qk:function qk(a,b,c){this.a=a
this.b=b
this.c=c},
pJ:function pJ(a,b,c){this.a=a
this.b=b
this.c=c},
pt:function pt(a){this.a=a},
ql:function ql(a){this.a=a},
qm:function qm(a){this.a=a},
qn:function qn(a,b){this.a=a
this.b=b},
pI:function pI(a,b){this.a=a
this.b=b},
ps:function ps(){},
qo:function qo(a){this.a=a},
qp:function qp(a,b){this.a=a
this.b=b},
pH:function pH(a,b){this.a=a
this.b=b},
qq:function qq(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pG:function pG(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qr:function qr(a){this.a=a},
qs:function qs(a){this.a=a},
qu:function qu(a){this.a=a},
pF:function pF(a,b){this.a=a
this.b=b},
qv:function qv(a,b){this.a=a
this.b=b},
pE:function pE(a,b){this.a=a
this.b=b},
qw:function qw(a){this.a=a},
pD:function pD(a){this.a=a},
qx:function qx(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){var _=this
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
pW:function pW(a){this.a=a},
pX:function pX(a){this.a=a},
pC:function pC(a,b,c){this.a=a
this.b=b
this.c=c},
pY:function pY(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pZ:function pZ(a){this.a=a},
q_:function q_(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pr:function pr(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
q0:function q0(a,b){this.a=a
this.b=b},
pq:function pq(a,b,c){this.a=a
this.b=b
this.c=c},
pB:function pB(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pk:function pk(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pA:function pA(a,b){this.a=a
this.b=b},
pp:function pp(a,b,c){this.a=a
this.b=b
this.c=c},
qz:function qz(){},
qy:function qy(a){this.a=a},
pV:function pV(a,b){this.a=a
this.b=b},
qH:function qH(a){this.a=a},
qA:function qA(a,b,c){this.a=a
this.b=b
this.c=c},
pK:function pK(a,b){this.a=a
this.b=b},
pj:function pj(a,b){this.a=a
this.b=b},
qF:function qF(a){this.a=a},
qB:function qB(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qC:function qC(a,b,c){this.a=a
this.b=b
this.c=c},
pz:function pz(){},
py:function py(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
pi:function pi(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qG:function qG(a,b){this.a=a
this.b=b},
px:function px(a,b){this.a=a
this.b=b},
qD:function qD(a,b,c){this.a=a
this.b=b
this.c=c},
uW:function uW(a,b){this.a=a
this.b=b},
uT:function uT(a){this.a=a},
uU:function uU(){},
vx:function vx(){},
vu:function vu(a,b){this.a=a
this.b=b},
vt:function vt(a,b){this.a=a
this.b=b},
vv:function vv(a){this.a=a},
vs:function vs(a){this.a=a},
vq:function vq(){},
vw:function vw(a){this.a=a},
vr:function vr(a){this.a=a},
vp:function vp(){},
oT:function oT(){},
oU:function oU(a,b){this.a=a
this.b=b},
oS:function oS(a,b){this.a=a
this.b=b},
oV:function oV(a,b){this.a=a
this.b=b},
oR:function oR(a,b){this.a=a
this.b=b},
oW:function oW(a,b){this.a=a
this.b=b},
oQ:function oQ(a,b){this.a=a
this.b=b},
oX:function oX(a){this.a=a},
oY:function oY(a){this.a=a},
uH:function uH(a,b){this.a=a
this.b=b},
uD:function uD(a,b,c){this.a=a
this.b=b
this.c=c},
uF:function uF(a,b,c){this.a=a
this.b=b
this.c=c},
uE:function uE(a,b){this.a=a
this.b=b},
uG:function uG(a){this.a=a},
uI:function uI(a){this.a=a},
uC:function uC(a){this.a=a},
uJ:function uJ(a,b,c){this.a=a
this.b=b
this.c=c},
uB:function uB(a,b,c){this.a=a
this.b=b
this.c=c},
uV:function uV(a){this.a=a},
wk:function wk(a){this.a=a},
wg:function wg(a){this.a=a},
wi:function wi(a){this.a=a},
wl:function wl(){},
wo:function wo(a){this.a=a},
wp:function wp(a){this.a=a},
wn:function wn(a){this.a=a},
wq:function wq(a){this.a=a},
wm:function wm(a){this.a=a},
wj:function wj(a){this.a=a},
w7:function w7(){},
w8:function w8(){},
w9:function w9(){},
wa:function wa(){},
wb:function wb(a){this.a=a},
wc:function wc(a,b){this.a=a
this.b=b},
wd:function wd(a,b){this.a=a
this.b=b},
we:function we(a){this.a=a},
wf:function wf(a){this.a=a},
wh:function wh(a){this.a=a},
xZ:function xZ(a){this.a=a},
xW:function xW(){},
wC:function wC(a){this.a=a},
wv:function wv(a){this.a=a},
ww:function ww(a){this.a=a},
wx:function wx(a){this.a=a},
wy:function wy(a){this.a=a},
wu:function wu(a){this.a=a},
wz:function wz(a){this.a=a},
wA:function wA(a){this.a=a},
wt:function wt(a){this.a=a},
ws:function ws(){},
xX:function xX(a){this.a=a},
wM:function wM(a){this.a=a},
x6:function x6(a){this.a=a},
wN:function wN(a){this.a=a},
wO:function wO(a){this.a=a},
wP:function wP(a){this.a=a},
wZ:function wZ(a){this.a=a},
wL:function wL(a){this.a=a},
x_:function x_(a,b){this.a=a
this.b=b},
wK:function wK(a,b){this.a=a
this.b=b},
x0:function x0(a){this.a=a},
x1:function x1(a){this.a=a},
x2:function x2(a){this.a=a},
wJ:function wJ(a){this.a=a},
x3:function x3(a){this.a=a},
x4:function x4(a){this.a=a},
wI:function wI(a,b){this.a=a
this.b=b},
x5:function x5(a){this.a=a},
wH:function wH(a){this.a=a},
wQ:function wQ(a){this.a=a},
wG:function wG(a){this.a=a},
wR:function wR(a){this.a=a},
wF:function wF(a){this.a=a},
wS:function wS(a){this.a=a},
wE:function wE(a,b){this.a=a
this.b=b},
wT:function wT(a){this.a=a},
wU:function wU(a){this.a=a},
wV:function wV(a){this.a=a},
wW:function wW(a){this.a=a},
wX:function wX(a){this.a=a},
wY:function wY(a){this.a=a},
wB:function wB(){},
xY:function xY(a){this.a=a},
xJ:function xJ(a){this.a=a},
xL:function xL(a){this.a=a},
xM:function xM(a,b){this.a=a
this.b=b},
xN:function xN(){},
xV:function xV(a){this.a=a},
xO:function xO(a){this.a=a},
xK:function xK(a){this.a=a},
xP:function xP(a,b){this.a=a
this.b=b},
xQ:function xQ(a,b){this.a=a
this.b=b},
xR:function xR(a,b,c){this.a=a
this.b=b
this.c=c},
xS:function xS(a,b){this.a=a
this.b=b},
xT:function xT(a,b){this.a=a
this.b=b},
xU:function xU(a){this.a=a},
wD:function wD(a,b){this.a=a
this.b=b},
xE:function xE(){},
xF:function xF(){},
xG:function xG(a,b){this.a=a
this.b=b},
xI:function xI(a,b){this.a=a
this.b=b},
xD:function xD(a,b,c){this.a=a
this.b=b
this.c=c},
xA:function xA(a,b){this.a=a
this.b=b},
xy:function xy(a,b){this.a=a
this.b=b},
xB:function xB(a,b){this.a=a
this.b=b},
xx:function xx(a,b){this.a=a
this.b=b},
xC:function xC(a,b){this.a=a
this.b=b},
xw:function xw(a,b){this.a=a
this.b=b},
xv:function xv(a){this.a=a},
xH:function xH(a){this.a=a},
xz:function xz(a){this.a=a},
wr:function wr(){},
x8:function x8(a,b){this.a=a
this.b=b},
x7:function x7(a,b){this.a=a
this.b=b},
xt:function xt(a){this.a=a},
xu:function xu(a){this.a=a},
xk:function xk(a){this.a=a},
xj:function xj(a){this.a=a},
xs:function xs(){},
xm:function xm(a,b){this.a=a
this.b=b},
xh:function xh(a,b){this.a=a
this.b=b},
xl:function xl(a,b,c){this.a=a
this.b=b
this.c=c},
xi:function xi(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
xn:function xn(a,b){this.a=a
this.b=b},
xg:function xg(a,b){this.a=a
this.b=b},
xo:function xo(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
xe:function xe(a,b,c){this.a=a
this.b=b
this.c=c},
xa:function xa(a,b,c){this.a=a
this.b=b
this.c=c},
xf:function xf(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
x9:function x9(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
xp:function xp(a,b,c){this.a=a
this.b=b
this.c=c},
xd:function xd(a,b,c){this.a=a
this.b=b
this.c=c},
xq:function xq(a,b){this.a=a
this.b=b},
xc:function xc(a,b){this.a=a
this.b=b},
xr:function xr(a){this.a=a},
xb:function xb(a){this.a=a},
z5:function z5(a){this.a=a},
yY:function yY(a){this.a=a},
yR:function yR(a,b,c){this.a=a
this.b=b
this.c=c},
yS:function yS(a,b,c){this.a=a
this.b=b
this.c=c},
yT:function yT(a){this.a=a},
yQ:function yQ(a){this.a=a},
yU:function yU(a,b,c){this.a=a
this.b=b
this.c=c},
yP:function yP(a,b,c){this.a=a
this.b=b
this.c=c},
yV:function yV(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
yO:function yO(a,b,c){this.a=a
this.b=b
this.c=c},
yW:function yW(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
yN:function yN(a,b,c){this.a=a
this.b=b
this.c=c},
yX:function yX(a,b,c){this.a=a
this.b=b
this.c=c},
yM:function yM(a,b){this.a=a
this.b=b},
z1:function z1(a,b){this.a=a
this.b=b},
z0:function z0(a,b){this.a=a
this.b=b},
z4:function z4(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
z2:function z2(a,b){this.a=a
this.b=b},
z_:function z_(a,b){this.a=a
this.b=b},
z3:function z3(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
yZ:function yZ(a,b,c){this.a=a
this.b=b
this.c=c},
Ca:function Ca(a){this.a=a},
zv:function zv(a){this.a=a},
zu:function zu(a){this.a=a},
zq:function zq(a,b){this.a=a
this.b=b},
zr:function zr(a){this.a=a},
zs:function zs(a,b,c){this.a=a
this.b=b
this.c=c},
zt:function zt(){},
zm:function zm(a){this.a=a},
zn:function zn(a,b){this.a=a
this.b=b},
zk:function zk(a,b){this.a=a
this.b=b},
zl:function zl(a){this.a=a},
zo:function zo(){},
zp:function zp(){},
zF:function zF(){},
zJ:function zJ(){},
zI:function zI(){},
zG:function zG(a){this.a=a},
zE:function zE(a){this.a=a},
zH:function zH(a,b){this.a=a
this.b=b},
zD:function zD(a,b){this.a=a
this.b=b},
zL:function zL(){},
zM:function zM(){},
zN:function zN(){},
zO:function zO(){},
zP:function zP(){},
zQ:function zQ(){},
zB:function zB(a,b){this.a=a
this.b=b},
zA:function zA(a,b){this.a=a
this.b=b},
zC:function zC(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
zy:function zy(a){this.a=a},
zz:function zz(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zx:function zx(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zK:function zK(a,b){this.a=a
this.b=b},
zw:function zw(a){this.a=a},
zX:function zX(a){this.a=a},
zW:function zW(a){this.a=a},
A4:function A4(a){this.a=a},
A5:function A5(a,b){this.a=a
this.b=b},
zY:function zY(a){this.a=a},
zZ:function zZ(a){this.a=a},
A_:function A_(a,b){this.a=a
this.b=b},
zV:function zV(a,b){this.a=a
this.b=b},
A0:function A0(a,b){this.a=a
this.b=b},
A1:function A1(a){this.a=a},
zU:function zU(a){this.a=a},
A2:function A2(a){this.a=a},
A3:function A3(a,b){this.a=a
this.b=b},
Ad:function Ad(a){this.a=a},
A9:function A9(a){this.a=a},
Aa:function Aa(a,b){this.a=a
this.b=b},
A8:function A8(a,b){this.a=a
this.b=b},
Ab:function Ab(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
A7:function A7(a,b,c){this.a=a
this.b=b
this.c=c},
Ac:function Ac(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
A6:function A6(a,b,c){this.a=a
this.b=b
this.c=c},
Aq:function Aq(a,b,c){this.a=a
this.b=b
this.c=c},
Ar:function Ar(a){this.a=a},
AF:function AF(){},
As:function As(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
Ah:function Ah(a,b,c){this.a=a
this.b=b
this.c=c},
At:function At(a,b,c){this.a=a
this.b=b
this.c=c},
Ap:function Ap(a,b){this.a=a
this.b=b},
Au:function Au(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
Ao:function Ao(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
Ax:function Ax(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
An:function An(a,b,c){this.a=a
this.b=b
this.c=c},
Ay:function Ay(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
Am:function Am(a,b,c){this.a=a
this.b=b
this.c=c},
Az:function Az(a,b,c){this.a=a
this.b=b
this.c=c},
Al:function Al(a,b){this.a=a
this.b=b},
AA:function AA(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
Ak:function Ak(a,b,c){this.a=a
this.b=b
this.c=c},
AB:function AB(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
Aj:function Aj(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
AC:function AC(a){this.a=a},
AD:function AD(a,b,c){this.a=a
this.b=b
this.c=c},
Ai:function Ai(a,b){this.a=a
this.b=b},
AE:function AE(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
Ag:function Ag(a,b,c){this.a=a
this.b=b
this.c=c},
Av:function Av(a,b,c){this.a=a
this.b=b
this.c=c},
Af:function Af(a,b){this.a=a
this.b=b},
Aw:function Aw(a,b){this.a=a
this.b=b},
Ae:function Ae(a){this.a=a},
Df:function Df(a){this.a=a},
Dg:function Dg(a){this.a=a},
Dv:function Dv(){},
BB:function BB(){},
Cc:function Cc(a){this.a=a},
Ce:function Ce(a){this.a=a},
Cd:function Cd(a){this.a=a},
AZ:function AZ(){},
AV:function AV(a,b){this.a=a
this.b=b},
AT:function AT(a,b,c){this.a=a
this.b=b
this.c=c},
AP:function AP(a,b){this.a=a
this.b=b},
AW:function AW(a,b,c){this.a=a
this.b=b
this.c=c},
AS:function AS(a,b,c){this.a=a
this.b=b
this.c=c},
AO:function AO(a){this.a=a},
AX:function AX(a,b){this.a=a
this.b=b},
AR:function AR(a,b){this.a=a
this.b=b},
AU:function AU(){},
AN:function AN(a,b){this.a=a
this.b=b},
AY:function AY(a,b,c){this.a=a
this.b=b
this.c=c},
AQ:function AQ(a,b,c){this.a=a
this.b=b
this.c=c},
AM:function AM(a){this.a=a},
AJ:function AJ(a){this.a=a},
AK:function AK(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
AI:function AI(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
AH:function AH(a,b){this.a=a
this.b=b},
DL(a){return new A.du(a)},
du:function du(a){this.a=a},
e0:function e0(){},
ih:function ih(a,b,c){this.a=a
this.b=b
this.c=c},
mH:function mH(a){this.a=a},
Cw(a){var s=Math.abs(a)
if(s>=1e9)return A.b2(A.Ek(a/1e9))+" Mrd."
if(s>=1e6)return A.b2(A.Ek(a/1e6))+" Mio."
return A.b2(A.Ek(a))},
Ek(a){return a===B.f.aY(a)?B.f.al(a):B.f.al(a*100)/100},
GZ(a,b){var s,r,q,p,o,n,m
if(b<=a)b=a+1
s=(b-a)/5
r=Math.pow(10,B.f.bP(Math.log(s)/2.302585092994046))
q=t.gk
p=new A.U(A.c([1,2,5,10],q),t.f3.a(new A.Dx(r)),t.aN).k8(0,new A.Dy(s))
o=B.f.bP(a/p)*p
n=A.c([],q)
for(q=b+p*1e-9,m=o;m<=q;m+=p)B.b.t(n,B.f.al(m/p)*p)
if(B.b.ga2(n)<b)B.b.t(n,B.b.ga2(n)+p)
return n},
Mx(a){var s,r,q,p,o,n,m,l,k,j,i,h,g=A.D(a),f=g.i("y<1>"),e=A.R(new A.y(a,g.i("A(1)").a(new A.Du()),f),f.i("p.E"))
if(e.length===0)return B.bL
s=B.b.bT(e,B.aj)
r=B.b.bT(e,B.ak)
if(s===r){g=A.Cw(s)
f=e.length
return A.c([new A.av(g,f,A.b2(f))],t.mD)}q=A.GZ(s,r)
if(1>=q.length)return A.i(q,1)
p=(q[1]-q[0])/2
o=B.f.bP(s/p)*p
n=Math.min(B.f.bP((r-o)/p)+1,50)
m=A.bc(n,0,!1,t.S)
for(g=e.length,f=n-1,l=0;l<e.length;e.length===g||(0,A.o)(e),++l){k=Math.min(B.f.bP((e[l]-o)/p),f)
B.b.j(m,k,B.b.h(m,k)+1)}g=A.c([],t.mD)
for(j=0;j<n;j=i){f=A.Cw(o+j*p)
i=j+1
k=A.Cw(o+i*p)
h=m[j]
g.push(new A.av(f+" \u2013 "+k,h,A.b2(h)))}return g},
LN(a){var s,r,q,p,o,n,m
switch(a.a.a){case 0:s="Balkendiagramm"
break
case 1:s="Liniendiagramm"
break
case 2:s="Verteilung"
break
default:s=null}r=a.c
q=A.c([],t.s)
for(p=A.ah(r,0,A.aF(12,"count",t.S),A.D(r).c),o=p.$ti,p=new A.S(p,p.gl(0),o.i("S<Q.E>")),o=o.i("Q.E");p.m();){n=p.d
if(n==null)n=o.a(n)
q.push(n.a+": "+n.c)}m=B.b.B(q,"; ")
q=r.length
if(q===0)q=" ohne Werte"
else{q=q>12?" und "+(q-12)+" weitere":""
q=": "+m+q}return s+" \xbb"+a.b+"\xab"+q+"."},
LM(a5,a6,a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2="soft",a3={},a4=A.c([],t.J)
a4.push(new A.dk(8,16,a5.b,"start","text",13,!0))
s=a5.c
if(s.length===0){a4=A.R(a4,t.K)
a4.push(new A.dk(a6/2,a7/2,"Keine Werte","middle",a2,11,!1))
return a4}r=A.c([],t.gk)
for(q=s.length,p=0;p<s.length;s.length===q||(0,A.o)(s),++p){o=s[p].b
r.push(isFinite(o)?o:0)}n=A.GZ(Math.min(0,B.b.bT(r,B.aj)),Math.max(0,B.b.bT(r,B.ak)))
a3.a=a3.b=null
q=[56,a6-12,30,a7-34]
m=q[0]
l=q[1]
a3.b=q[2]
a3.a=q[3]
k=new A.Cy(a3,n)
for(q=n.length,o=m-6,j=t.fU,p=0;p<n.length;n.length===q||(0,A.o)(n),++p){i=n[p]
h=A.c([new A.C(m,k.$1(i)),new A.C(l,k.$1(i))],j)
B.b.t(a4,new A.f5(h,i===0?a2:"line",1,!1))
h=k.$1(i)
if(typeof h!=="number")return h.cL()
B.b.t(a4,new A.dk(o,h+4,A.Cw(i),"end",a2,11,!1))}g=s.length
q=l-m
f=q/g
e=Math.max(1,B.f.hc(g*70/q))
d=new A.Cx()
for(c=0;c<g;++c)if(B.e.ao(c,e)===0){q=a3.a
if(!(c<s.length))return A.i(s,c)
B.b.t(a4,new A.dk(m+f*(c+0.5),q+16,d.$1(s[c].a),"middle",a2,11,!1))}b=k.$1(Math.max(0,B.b.gC(n)))
A:{a=a5.a
if(B.a8===a||B.X===a){a0=a===B.X?1:Math.min(f*0.25,12)
for(q=a0/2,o=f-a0,c=0;c<g;++c){if(!(c<r.length))return A.i(r,c)
a1=Math.min(A.LO(k.$1(r[c])),b)
if(!(c<r.length))return A.i(r,c)
j=k.$1(r[c])
if(typeof j!=="number")return j.c0()
B.b.t(a4,new A.hZ(m+f*c+q,a1,Math.max(o,1),Math.abs(j-b)))}break A}if(B.ao===a){q=A.c([],j)
for(c=0;c<g;++c){if(!(c<r.length))return A.i(r,c)
q.push(new A.C(m+f*(c+0.5),k.$1(r[c])))}B.b.t(a4,new A.f5(q,"t0",2,g<=60))}}return a4},
KO(a){var s=A.a7(a,"&","&amp;")
s=A.a7(s,"<","&lt;")
s=A.a7(s,">","&gt;")
return A.a7(s,'"',"&quot;")},
GC(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g=new A.Cz()
switch(b){case"dark":s=g.$1(new A.CB())
break
case"light":s=g.$1(new A.CC())
break
case"vars":s=g.$1(new A.CD())
break
default:s=A.a(g.$1(new A.CE()))+"@media(prefers-color-scheme:dark){"+A.a(g.$1(new A.CF()))+"}"
break}r=new A.au("")
q='<svg xmlns="http://www.w3.org/2000/svg" width="'+B.e.an(640,1)+'" height="'+B.e.an(280,1)+'" viewBox="0 0 '+B.e.an(640,1)+" "+B.e.an(280,1)+'" class="xc" role="img">'
r.a=q
s=q+("<title>"+A.KO(A.LN(a))+"</title><style>"+s+' .xc text{font-family:system-ui,-apple-system,"Segoe UI",sans-serif}</style>')
r.a=s
r.a=s+'<rect class="xc-f-bg" width="100%" height="100%"/>'
for(s=A.LM(a,640,280),q=s.length,p=0;p<s.length;s.length===q||(0,A.o)(s),++p){o=s[p]
if(o instanceof A.hZ){n='<rect class="xc-f-t0" x="'+B.f.an(o.a,1)+'" y="'+B.f.an(o.b,1)+'" width="'+B.f.an(o.c,1)+'" height="'+B.f.an(o.d,1)+'"/>'
r.a+=n
continue}if(o instanceof A.f5){n=o.b
m=o.a
l=A.D(m)
l='<polyline class="xc-s-'+n+'" fill="none" stroke-width="'+B.e.an(o.c,1)+'" points="'+new A.U(m,l.i("b(1)").a(new A.CG()),l.i("U<1,b>")).B(0," ")+'"/>'
l=r.a+=l
if(o.d)for(k=m.length,n='<circle class="xc-f-'+n+'" cx="',j=0;j<m.length;m.length===k||(0,A.o)(m),++j){i=m[j]
l+=n+B.f.an(i.a,1)+'" cy="'+B.f.an(i.b,1)+'" r="3"/>'
r.a=l}continue}if(o instanceof A.dk){n=B.f.an(o.a,1)
m=B.f.an(o.b,1)
l=B.e.an(o.f,1)
k=o.r?' font-weight="600"':""
h=A.a7(o.c,"&","&amp;")
h=A.a7(h,"<","&lt;")
h=A.a7(h,">","&gt;")
n='<text class="xc-f-'+o.e+'" x="'+n+'" y="'+m+'" text-anchor="'+o.d+'" font-size="'+l+'"'+k+">"+A.a7(h,'"',"&quot;")+"</text>"
r.a+=n}}s=r.a+="</svg>"
return s.charCodeAt(0)==0?s:s},
hZ:function hZ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
f5:function f5(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
dk:function dk(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
Dx:function Dx(a){this.a=a},
Dy:function Dy(a){this.a=a},
Du:function Du(){},
Cy:function Cy(a,b){this.a=a
this.b=b},
Cx:function Cx(){},
Cz:function Cz(){},
CA:function CA(a){this.a=a},
CB:function CB(){},
CC:function CC(){},
CD:function CD(){},
CE:function CE(){},
CF:function CF(){},
CG:function CG(){},
i_:function i_(a,b,c){var _=this
_.a=a
_.b=b
_.e=_.d=_.c=null
_.f=0
_.r=c},
br:function br(a,b){this.a=a
this.b=b},
mk:function mk(a,b,c,d){var _=this
_.a=a
_.b=b
_.d=_.c=0
_.e=c
_.f=0
_.r=30
_.w=d
_.x=null},
GG(a){var s,r=new A.CK()
switch(a){case"dark":s=r.$1(B.a1)
break
case"light":s=r.$1(B.a2)
break
default:s=A.a(r.$1(B.a2))+"@media(prefers-color-scheme:dark){"+A.a(r.$1(B.a1))+"}"
break}return s},
CK:function CK(){},
CL:function CL(){},
DJ(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o){return new A.dm(b,n,g,j,o,i,a,f,k,l,c,d,m,e,h)},
F1(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){return new A.bQ(a,f,l,h,i,d,o,n,e,b,m,g,k,c,p,j)},
iS:function iS(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
dw:function dw(a,b){this.a=a
this.b=b},
ag:function ag(){},
c6:function c6(a,b){this.a=a
this.b=b},
M:function M(a,b,c){this.a=a
this.b=b
this.c=c},
aJ:function aJ(a,b){this.a=a
this.b=b},
k:function k(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ee:function ee(a,b,c){this.a=a
this.b=b
this.c=c},
ff:function ff(){},
bO:function bO(a,b){this.a=a
this.b=b},
e3:function e3(a,b,c){this.a=a
this.b=b
this.c=c},
f9:function f9(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
i7:function i7(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
fa:function fa(a,b,c){this.a=a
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
dA:function dA(a,b,c){this.a=a
this.b=b
this.c=c},
ng:function ng(a){this.a=a},
aR:function aR(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
ai:function ai(a,b){this.a=a
this.b=b},
as:function as(a,b,c,d,e,f,g,h,i,j,k,l,m){var _=this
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
cC:function cC(a,b){this.a=a
this.b=b},
bG:function bG(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
bd:function bd(a,b,c){this.a=a
this.b=b
this.c=c},
aV:function aV(a,b){this.a=a
this.b=b},
ct:function ct(a,b){this.a=a
this.b=b},
dm:function dm(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o){var _=this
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
bQ:function bQ(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){var _=this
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
d2:function d2(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
m1:function m1(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
b8:function b8(a,b,c,d,e,f,g,h,i){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i},
fG:function fG(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.r=f
_.w=g
_.x=h},
dB:function dB(a,b,c,d,e,f,g,h,i,j,k,l,m,n){var _=this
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
Cr(a,b){var s,r,q,p,o,n,m=b.toLowerCase(),l=A.c([],t.I)
for(s=J.Y(a),r=m.length;s.m();){q=s.gp()
p=q.a
o=q.b
n=q.c
if(B.a.E(p.toLowerCase(),m)&&p.length>r)l.push(new A.C(o,n))}return A.ah(l,0,A.aF(8,"count",t.S),t.O).b8(0)},
Dj(a,a0,a1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null
if(a0<0||a0>a.length)return b
s=B.a.A(a,0,a0)
r=B.a.bo(s)
q=A.q("^=?\\s*\\(?pl\\.",!0,!1,!1)
p=q.b.test(r)
if(!p&&!B.a.E(r,"="))return b
o=new A.Dp()
if(p){n=A.q("[\"']([^\"']*)$",!0,!1,!1).Y(s)
if(n!=null&&(A.q("[\"']",!0,!1,!1).bf(0,s).gl(0)&1)===1){q=n.b
m=q.index
if(!(m>=0&&m<s.length))return A.i(s,m)
l=a1.a
k=A.D(l)
j=k.i("+(b,b,b)(1)").a(new A.Dk(s[m]))
if(1>=q.length)return A.i(q,1)
q=q[1]
q.toString
return o.$2(m+1,A.Cr(new A.U(l,j,k.i("U<1,+(b,b,b)>")),q))}i=A.q("(pl\\.[a-z_]*|(\\.(str|dt|list|arr|struct|cat|name|bin))?\\.[a-z_0-9]*)$",!0,!1,!1).Y(s)
if(i==null)return b
q=i.b
if(0>=q.length)return A.i(q,0)
m=q[0]
m.toString
l=a1.d
k=l.$ti
return o.$2(q.index,A.Cr(new A.bV(new A.y(l,k.i("A(K.E)").a(new A.Dl(m)),k.i("y<K.E>")),k.i("+(b,b,b)(K.E)").a(new A.Dm()),k.i("bV<K.E,+(b,b,b)>")),m))}h=A.q("([A-Za-z_][A-Za-z0-9_]*)?\\[@?\\[?([^\\[\\]]*)$",!0,!1,!1).Y(s)
if(h!=null){q=h.b
if(1>=q.length)return A.i(q,1)
if(q[1]==null)g=b
else{m=a1.b.ga6()
l=A.z(m)
g=A.T(new A.y(m,l.i("A(p.E)").a(new A.Dn(h)),l.i("y<p.E>")),t.N)}if(1>=q.length)return A.i(q,1)
if(q[1]==null)f=a1.a
else{m=a1.b.h(0,g)
f=m==null?B.O:m}if(2>=q.length)return A.i(q,2)
q=q[2]
m=q.length
l=A.D(f)
k=l.i("+(b,b,b)(1)").a(new A.Do(g))
q=q
q.toString
return o.$2(a0-m,A.Cr(new A.U(f,k,l.i("U<1,+(b,b,b)>")),q))}i=A.q("[A-Za-z\xc4\xd6\xdc\xe4\xf6\xfc\xdf_][A-Za-z0-9_.\xc4\xd6\xdc\xe4\xf6\xfc\xdf]*$",!0,!1,!1).Y(s)
if(i==null)return b
if((B.a.bf('"',s).gl(0)&1)===1)return b
q=i.b
m=A.c([],t.cY)
for(l=a1.a,k=l.length,e=0;e<l.length;l.length===k||(0,A.o)(l),++e){d=l[e]
j=A.q("^[A-Za-z_][A-Za-z0-9_]*$",!0,!1,!1)
m.push(new A.av(d,j.b.test(d)?d:"[@["+d+"]]","Spalte"))}for(l=a1.b.ga6(),l=l.gD(l);l.m();){k=l.gp()
m.push(new A.av(k,k+"[","Tabelle"))}for(l=a1.c,k=l.length,e=0;e<l.length;l.length===k||(0,A.o)(l),++e){c=l[e]
m.push(new A.av(c,c+"(","Funktion"))}if(0>=q.length)return A.i(q,0)
l=q[0]
l.toString
return o.$2(q.index,A.Cr(m,l))},
Mt(a,b,c,d){var s,r,q,p,o,n=B.a.v(a).toLowerCase()
if(B.a.E(n,"=")||B.a.E(n,"pl.")){s=d.$2(a,b)
return s}s=A.c([],t.I)
for(r=c.length,q=0;q<c.length;c.length===r||(0,A.o)(c),++q){p=c[q]
if(B.a.E(p.toLowerCase(),n)&&p.toLowerCase()!==n)s.push(new A.C(p,"Wert"))}o=A.ah(s,0,A.aF(8,"count",t.S),t.O).b8(0)
return o.length===0?null:new A.cC(0,o)},
is:function is(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
Dp:function Dp(){},
Dk:function Dk(a){this.a=a},
Dl:function Dl(a){this.a=a},
Dm:function Dm(){},
Dn:function Dn(a){this.a=a},
Do:function Do(a){this.a=a},
G(a){var s,r,q,p,o=A.c([],t.t)
t.g.a(a)
s=J.Y(a==null?B.l:a)
r=t.f
q=t.N
p=t.z
while(s.m())o.push(r.a(s.gp()).H(0,q,p))
return o},
cl(a){var s,r,q,p,o,n,m,l=B.a.v(A.a(a==null?"":a)),k=B.a.au(l,"(")
if(k<0||!B.a.aG(l,")"))return new A.C(l,B.O)
s=B.a.A(l,k+1,l.length-1)
r=A.c([],t.s)
for(q=s.length,p=0,o=0,n=0;n<q;++n){m=s[n]
if(m==="(")++p
if(m===")")--p
if(m===","&&p===0){B.b.t(r,B.a.v(B.a.A(s,o,n)))
o=n+1}}q=B.a.v(B.a.N(s,o))
if(q.length!==0)B.b.t(r,q)
return new A.C(B.a.A(l,0,k),r)},
k4(a){var s,r,q=A.cl(a)
A:{if("Enum"===q.a){s=q.b
r=s
break A}r=null
break A}return r},
eT(a){var s,r,q,p,o,n,m,l,k=A.cl(a)
A:{if("Struct"===k.a){s=k.b
r=A.c([],t.I)
for(q=s.length,p=t.s,o=0;o<s.length;s.length===q||(0,A.o)(s),++o){n=A.c(s[o].split(":"),p)
if(n.length>=1){m=n[0]
l=B.b.c1(n,1)
r.push(new A.C(B.a.v(m),B.a.v(B.b.B(l,":"))))}}break A}r=null
break A}return r},
bM(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=null,d=A.cl(a)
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
r="Liste von "+A.bM(l)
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
r=g+" \xd7 "+A.bM(l)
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
break A}r=A.a(a)
break A}return r},
dZ(a0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null,a=A.cl(a0)
A:{s=a.a
if("Enum"===s){r="Auswahl aus: "+B.b.B(a.b,", ")
break A}if("Struct"===s){r=A.c([],t.s)
for(q=A.eT(a0),p=q.length,o=0;o<q.length;q.length===p||(0,A.o)(q),++o){n=q[o]
r.push(n.a+" ("+A.bM(n.b)+")")}r="Felder: "+B.b.B(r,", ")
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
r=A.eT(f)!=null
g=!0}else r=q
e=!0
d=!0}else{r=q
e=!1
d=!1}if(r){r=A.c([],t.s)
for(q=A.eT(f),p=q.length,o=0;o<q.length;q.length===p||(0,A.o)(q),++o){n=q[o]
r.push(n.a+" ("+A.bM(n.b)+")")}r="Je Zeile eine Tabelle mit den Spalten "+B.b.B(r,", ")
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
g=!0}q=A.dZ(f).length!==0}else q=p}else q=p
if(q){r="Liste, jedes Element \u2013 "+A.dZ(f)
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
f=h}r="Liste von "+A.bM(f)
break A}r=""
break A}return r},
aA(a){if(a==null)return""
if(A.dV(a))return a?"WAHR":"FALSCH"
if(typeof a!="number")return A.a(a)
if(!isFinite(a))return A.a(a)
return A.b2(a===B.f.aY(a)&&Math.abs(a)<1e15?B.f.al(a):B.f.al(a*1e6)/1e6)},
b2(a){var s,r,q,p,o,n,m,l,k=B.f.n(Math.abs(a))
if(B.a.q(k,"e")||B.a.q(k,"E")){s=a<0?"-":""
return s+B.a.W(k,".",",")}r=A.c(k.split("."),t.s)
s=r.length>=1
if(s){q=r[0]
p=B.b.c1(r,1)}else{q=null
p=null}if(!s)throw A.l(A.bm("Pattern matching error"))
o=new A.au("")
for(s=q.length,n=0,m="";n<s;++n){if(n>0&&B.e.ao(s-n,3)===0)m=o.a=m+"."
m+=q[n]
o.a=m}l=p.length===0||B.b.gC(p)==="0"?"":","+B.b.gC(p)
s=a<0?"-":""
return s+o.n(0)+l},
eW(a){var s=B.a.v(a),r=A.q("^[-+]?\\d{1,3}(\\.\\d{3})+(,\\d+)?$",!0,!1,!1)
if(r.b.test(s))return A.el(B.a.W(A.a7(s,".",""),",","."))
r=A.q("^[-+]?\\d*,\\d+$",!0,!1,!1)
if(r.b.test(s))return A.el(B.a.W(s,",","."))
r=A.q("^[-+]?(\\d+\\.?\\d*|\\.\\d+)([eE][-+]?\\d+)?$",!0,!1,!1)
if(r.b.test(s))return A.el(s)
return null},
k6(a){var s,r,q,p,o,n=A.q("^(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})(\\s+.*)?$",!0,!1,!1).Y(B.a.v(a))
if(n==null)return null
s=n.b
r=s.length
if(3>=r)return A.i(s,3)
q=s[3]
p=s[2]
p.toString
p=B.a.bm(p,2,"0")
o=s[1]
o.toString
o=B.a.bm(o,2,"0")
if(4>=r)return A.i(s,4)
s=s[4]
if(s==null)s=""
return A.a(q)+"-"+p+"-"+o+s},
hJ(a8,a9){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7=typeof a8=="string"
if(a7)l=A.cl(a9).a==="Date"||A.cl(a9).a==="Datetime"
else l=!1
if(l){p=A.q("^(\\d{4})-(\\d{2})-(\\d{2})(.*)$",!0,!1,!1).Y(a8)
if(p==null)s=a8
else{s=p.b
o=s.length
if(3>=o)return A.i(s,3)
a7=s[3]
l=s[2]
k=s[1]
if(4>=o)return A.i(s,4)
s=s[4]
s.toString
s=A.a(a7)+"."+A.a(l)+"."+A.a(k)+B.a.W(s,"T"," ")}return s}l=!1
if(a7)if(A.cl(a9).a==="Decimal"){l=A.q("^-?\\d+(\\.\\d+)?$",!0,!1,!1)
l=l.b.test(a8)}if(l){j=A.c(a8.split("."),t.s)
s=j.length>=1
if(s){i=j[0]
h=B.b.c1(j,1)}else{i=null
h=null}if(!s)throw A.l(A.bm("Pattern matching error"))
g=A.hI(i)
s=g===0&&J.HB(i,"-")?"-":""
o=A.b2(g)
a7=h.length===0?"":","+B.b.gC(h)
return s+o+a7}if(!a7||!B.b.q(B.bu,A.cl(a9).a))return A.aA(a8)
f=A.GX(a8,a9)
if(t.fe.b(f)){e=t.a.a(f.a)
d=t.bO.a(f.b)
s=d.length
if(s===0)s="keine Zeilen"
else{o=s===1?"Zeile":"Zeilen"
a7=t.s
l=A.c([],a7)
for(k=d.length,c=t.N,b=0;b<d.length;d.length===k||(0,A.o)(d),++b){a=d[b]
a0=A.c([],a7)
for(a1=A.aQ(a,0,c),a2=J.Y(a1.a),a3=a1.b,a1=new A.a6(a2,a3,A.z(a1).i("a6<1>"));a1.m();){a4=a1.c
a4=a4>=0?new A.C(a3+a4,a2.gp()):A.X(A.af())
a5=a4.a
if(!(a5>=0&&a5<e.length))return A.i(e,a5)
a0.push(e[a5]+" "+a4.b)}l.push(B.b.B(a0,", "))}s=""+s+" "+o+": "+B.b.B(l,"; ")}return s}try{s=null
r=B.q.bh(a8,null)
A:{q=null
if(t.kS.b(r)){q=r
s=J.cU(q)?"[ ]":J.DG(q,A.H2(),t.N).B(0," \xb7 ")
break A}p=null
if(t.d2.b(r)){p=r
o=A.c([],t.s)
for(a7=p.gae(),a7=a7.gD(a7);a7.m();){n=a7.gp()
J.eZ(o,A.a(n.a)+" "+A.a(A.C9(n.b)))}s=J.bC(o," \xb7 ")
break A}m=null
m=r
s=A.aA(m)
break A}s=s
return s}catch(a6){if(t.lW.b(A.ae(a6)))return a8
else throw a6}},
C9(a){var s,r,q
A:{if(a==null){s="\u2013"
break A}if(t.j.b(a)){s="["+J.DG(a,A.H2(),t.N).B(0,", ")+"]"
break A}if(t.f.b(a)){s=A.c([],t.s)
for(r=a.gae(),r=r.gD(r);r.m();){q=r.gp()
s.push(A.a(q.a)+" "+A.C9(q.b))}s="{"+B.b.B(s,", ")+"}"
break A}if(""===a){s='""'
break A}s=A.aA(a)
break A}return s},
GX(a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=null,a2=A.cl(a4)
A:{h=a2.a
if("List"!==h)g="Array"===h
else g=!0
if(g){f=a2.b
e=f.length>=1}else{f=a1
e=!1}if(e){e=g?f:a2.b
if(0>=e.length)return A.i(e,0)
e=A.eT(e[0])
break A}e=a1
break A}s=e
if(s==null||typeof a3!="string")return a1
try{r=B.q.bh(a3,a1)
if(!t.j.b(r))return a1
e=t.s
q=A.c([],e)
for(d=s,c=d.length,b=0;b<d.length;d.length===c||(0,A.o)(d),++b){p=d[b]
o=null
n=p
o=n.a
J.eZ(q,o)}m=q
l=A.c([],t.E)
for(q=J.Y(r),p=t.f;q.m();){k=q.gp()
j=A.c([],e)
for(d=m,c=d.length,b=0;b<d.length;d.length===c||(0,A.o)(d),++b){i=d[b]
a=p.b(k)&&k.h(0,i)!=null?A.C9(k.h(0,i)):""
J.eZ(j,a)}J.eZ(l,j)}return new A.C(m,l)}catch(a0){if(t.lW.b(A.ae(a0)))return a1
else throw a0}},
hL(a,b){var s,r,q,p=B.a.v(a)
if(p.length===0)return null
if(B.b.q(B.aB,b)){s=A.k6(p)
return s==null?p:s}if(B.b.q(B.bA,b))return p
r=A.q("^(true|false|wahr|falsch)$",!1,!1,!1)
if(r.b.test(p))s=b==null||b.length===0||b==="Null"||b==="Boolean"
else s=!1
if(s){s=A.q("^(true|wahr)$",!1,!1,!1)
return s.b.test(p)}if((b==null||b.length===0||b==="Null")&&A.k6(p)!=null)return A.k6(p)
q=b==="String"?null:A.eW(p)
if(q==null||isNaN(q))return a
return q===B.f.aY(q)&&Math.abs(q)<1e15?B.f.al(q):q},
LP(a,b){var s,r,q,p,o,n=B.a.v(a),m=n.toLowerCase()
if(B.b.q(b,n))return n
s=A.D(b)
r=s.i("A(1)")
s=s.i("y<1>")
q=s.i("p.E")
p=A.R(new A.y(b,r.a(new A.CH(m)),s),q)
if(p.length===1)return B.b.gdN(p)
o=A.R(new A.y(b,r.a(new A.CI(m)),s),q)
return n.length!==0&&o.length===1?B.b.gdN(o):null},
cj(a){var s,r,q,p,o,n=A.q(" \\(row (\\d+) and (\\d+) more\\)$",!0,!1,!1),m=a==null,l=n.Y(A.a(m?"":a))
if(l!=null){n=l.b
if(2>=n.length)return A.i(n,2)
s=n[2]
s.toString
r=A.hI(s)
s=A.cj(B.a.A(A.a(m?"":a),0,n.index))
if(1>=n.length)return A.i(n,1)
n=n[1]
m=r===0?"":" und "+r+" weitere"
return s+" (Zeile "+A.a(n)+m+")"}q=A.a(m?"":a)
p=A.q("^it depends on the value of ([A-Z]+\\d+)",!0,!1,!1).Y(q)
if(p!=null){n=p.b
if(1>=n.length)return A.i(n,1)
return"rechnet mit dem Wert, der beim \xd6ffnen in "+A.a(n[1])+" stand"}n=B.aD.ga6()
m=A.z(n)
o=new A.y(n,m.i("A(p.E)").a(B.a.gi0(q)),m.i("y<p.E>")).az(0,null,new A.Ds(),t.u)
if(o==null)n=q
else{n=B.aD.h(0,o)
n.toString
m=o.length
n+=q.length>m&&q[m]===":"?B.a.N(q,m):""}return n},
Ey(a,b,c){var s,r,q,p
if(b===0)s="Keine Formeln: alles sind Daten."
else{s=b===1?"Formel rechnet":"Formeln rechnen"
r=B.f.al(100*a/b)
if(a===b)q="."
else{q=b-a
q=q===1?"eine rechnet":""+q+" rechnen"
p=c.length===0?"":": "+c
p="; "+q+" \xfcber die Excel-Mappe"+p+"."
q=p}q=""+a+" von "+b+" "+s+" sofort ("+r+" %)"+q
s=q}return s},
Mv(a){var s,r,q,p,o=A.q("(?:^|: )([a-z0-9_]+)\\((.*?)\\): (.*)$",!0,!0,!1).Y(a)
if(o!=null){s=$.EJ()
r=o.b
if(1>=r.length)return A.i(r,1)
r=!s.V(r[1])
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
return new A.av(q,r,s)},
kb(a){var s,r,q,p,o,n,m,l,k,j,i=A.Mv(a)
if(t.e0.b(i)){s=i.a
r=t.a.a(i.b)
return $.EJ().h(0,s).$1(r)}q=B.a.W(a,A.q("^cannot write [^:]+: ",!0,!1,!1),"")
p=A.q("^(.+?): (.*) is no (date and time|date|time of day|duration) \\(",!0,!1,!1).Y(q)
if(p!=null){o=p.b
n=o.length
if(1>=n)return A.i(o,1)
m=o[1]
if(2>=n)return A.i(o,2)
l=o[2]
if(3>=n)return A.i(o,3)
o=o[3]
n=o==="date"||o==="date and time"?"":"e"
return A.a(m)+": \xbb"+A.a(l)+"\xab ist kein"+n+" "+A.a(B.bY.h(0,o))+". Nichts wurde ge\xe4ndert."}k=A.q("^(.*?)(pl\\.\\w+|the method \\S+) is not read here(.*)$",!0,!0,!1).Y(q)
if(k!=null){o=k.b
n=o.length
if(1>=n)return A.i(o,1)
m=o[1]
if(2>=n)return A.i(o,2)
n=o[2]
n.toString
n=B.a.W(n,"the method ","Die Methode ")
if(3>=o.length)return A.i(o,3)
o=o[3]
o.toString
return A.a(m)+n+" wird hier nicht gelesen"+B.a.W(o,"; did you mean","; gemeint vielleicht")}if(A.q("\\b(the|is|not|no|of|cannot|has|be|for|with|are|was)\\b",!0,!1,!1).bf(0,q).gl(0)>=2){o=A.q("[\xe4\xf6\xfc\xc4\xd6\xdc\xdf\xbb]",!0,!1,!1)
j=!o.b.test(q)}else j=!1
return j?"Technischer Hinweis: "+q:q},
M9(a,b){var s,r,q,p,o,n,m=t.t,l=A.c([],m)
for(s=B.a.aC(b,A.q("\\s+(?:und|and)\\s+",!1,!1,!1)),r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
o=B.a.v(p)
if(o.length!==0){n=Date.now()
o=A.Lp(a,o,new A.b_(n,0,!1))
B.b.u(l,o==null?A.c([A.M8(a,p)],m):o)}}return l},
Lp(a,b,c){var s,r,q,p,o=new A.Cf()
switch(b.toLowerCase()){case"dieser monat":s=new A.C(A.dn(A.bH(c),A.cB(c)),A.dn(A.bH(c),A.cB(c)+1))
break
case"letzter monat":s=new A.C(A.dn(A.bH(c),A.cB(c)-1),A.dn(A.bH(c),A.cB(c)))
break
case"dieses jahr":s=new A.C(A.dn(A.bH(c),1),A.dn(A.bH(c)+1,1))
break
case"letztes jahr":s=new A.C(A.dn(A.bH(c)-1,1),A.dn(A.bH(c),1))
break
default:s=B.aL
break}r=s.a
q=s.b
if(r==null||q==null)return null
s=t.N
p=t.z
return A.c([A.e(["column",a,"op",">=","value",o.$1(r)],s,p),A.e(["column",a,"op","<","value",o.$1(q)],s,p)],t.t)},
GR(a){var s,r,q,p,o,n,m=B.a.v(a)
if(!B.a.E(m,"="))return null
s=A.c([],t.s)
for(r=B.a.N(m,1).split(";"),q=r.length,p=0;p<q;++p)s.push(B.a.v(r[p]))
if(s.length<2){r=A.q("^leer$",!1,!1,!1)
q=B.b.gC(s)
r=!r.b.test(q)}else r=!1
if(r)return null
r=A.c([],t.o)
for(q=s.length,p=0;p<s.length;s.length===q||(0,A.o)(s),++p){o=s[p]
if(o.length!==0){n=A.q("^leer$",!1,!1,!1)
r.push(n.b.test(o)?null:o)}}return r},
Mr(a){var s,r,q,p
if(a.length===1&&B.b.gC(a)==null)s="leer"
else{s=A.c([],t.s)
for(r=a.length,q=0;q<a.length;a.length===r||(0,A.o)(a),++q){p=a[q]
s.push(p==null?"leer":p)}s="= "+B.b.B(s,"; ")}return s},
M8(a,b){var s,r,q,p,o,n,m,l,k=B.a.v(b),j=A.GR(k)
if(j!=null){s=new A.CX()
r=A.c([],t.o)
for(q=j.length,p=0;p<j.length;j.length===q||(0,A.o)(j),++p)r.push(s.$1(j[p]))
return A.e(["column",a,"op","in","value",r],t.N,t.z)}r=A.q("^(leer|empty)$",!1,!1,!1)
if(r.b.test(k))return A.e(["column",a,"op","empty"],t.N,t.z)
r=A.q("^(nicht leer|not empty)$",!1,!1,!1)
if(r.b.test(k))return A.e(["column",a,"op","not empty"],t.N,t.z)
o=A.q("^(<=|>=|!=|=|<|>)\\s*(.*)$",!0,!1,!1).Y(k)
r=t.N
q=t.z
if(o!=null){n=o.b
m=n.length
if(1>=m)return A.i(n,1)
l=n[1]
if(2>=m)return A.i(n,2)
n=n[2]
n.toString
q=A.e(["column",a,"op",l,"value",new A.CY().$1(n)],r,q)
r=q}else r=A.e(["column",a,"op","contains","value",k],r,q)
return r},
Eo(a){var s,r
for(a=A.I(a)+1,s="";a>0;a=B.e.ai(r,26)){r=a-1
s=A.al(65+B.e.ao(r,26))+s}return s},
GV(a){var s,r,q,p,o,n=A.q("^([A-Z]+)(\\d+):([A-Z]+)(\\d+)$",!0,!1,!1).Y(a)
if(n==null)return null
s=new A.Dq()
r=n.b
if(2>=r.length)return A.i(r,2)
q=r[2]
q.toString
q=A.hI(q)
if(1>=r.length)return A.i(r,1)
p=r[1]
p.toString
p=s.$1(p)
if(4>=r.length)return A.i(r,4)
o=r[4]
o.toString
o=A.hI(o)
if(3>=r.length)return A.i(r,3)
r=r[3]
r.toString
return new A.cf([q-1,p,o-1,s.$1(r)])},
n8(a){var s,r=null,q=A.ah(A.c(a.split("/"),t.s),1,r,t.N),p=q.$ti,o=p.i("U<Q.E,b>"),n=A.R(new A.U(q,p.i("b(Q.E)").a(A.GF()),o),o.i("Q.E"))
q=new A.n9(n)
s=A.T(new A.y(B.aA,t.ms.a(new A.na(q)),t.fM),t.nB)
if(s==null)s=B.i
p=q.$1(0)
if(n.length>2)q=q.$1(2)==null?r:A.ah(n,2,r,A.D(n).c).B(0,"/")
else q=r
return new A.a8(p,s,q)},
cm(a,b){var s
if(a==="count")s="Anzahl"
else{s=A.T(new A.y(B.a_,t.kz.a(new A.Dz(a)),t.g3),t.O)
s=s==null?null:s.b
if(s==null)s=a
s=s+" von "+A.a(b)}return s},
H1(a,b){var s,r,q=A.b0(a,t.N,t.z)
q.j(0,"how",b)
s=a.h(0,"name")
r=a.h(0,"how")
if(J.j(s,A.cm(A.a(r==null?"sum":r),a.h(0,"column"))))q.j(0,"name",A.cm(b,a.h(0,"column")))
return q},
GK(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=B.a.v(a)
if(c.length===0||B.a.E(c,"pl.")||B.a.E(c,"("))return c
s=A.c([],t.s)
for(r=B.a.aC(c,A.q("\\s+(?:und|and)\\s+|\\s*&\\s*",!1,!1,!1)),q=r.length,p=A.D(b),o=p.i("A(1)"),p=p.i("y<1>"),n=t.N,m=0;m<r.length;r.length===q||(0,A.o)(r),++m){l=r[m]
k=A.q("^(.+?)\\s*(<=|>=|!=|<>|==|=|<|>)\\s*(.*)$",!0,!1,!1).Y(B.a.v(l))
j=k==null
i=j?null:A.T(new A.y(b,o.a(new A.CV(k)),p),n)
if(j||i==null)throw A.l(A.aD("\xbb"+l+"\xab ist keine Bedingung: eine Spalte ("+B.b.B(b,", ")+"), dann =, !=, <, <=, > oder >=, dann ein Wert; mehrere mit \xbbund\xab.",null,null))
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
j=A.a7(i,"\\","\\\\")
e="pl.col("+('"'+A.a7(j,'"','\\"')+'"')+")"
j=A.q("^(leer|empty)$",!1,!1,!1)
if(j.b.test(f))j=g==="=="||g==="!="
else j=!1
if(j){j=g==="=="?"is_null":"is_not_null"
B.b.t(s,e+"."+j+"()")}else{d=A.eW(f)
if(d!=null){j=d===B.f.aY(d)&&Math.abs(d)<1e15?B.f.al(d):d
B.b.t(s,e+" "+g+" "+A.a(j))}else{j=A.q("^(true|false|wahr|falsch)$",!1,!1,!1)
h=e+" "+g
if(j.b.test(f)){j=A.q("^(true|wahr)$",!1,!1,!1)
j=j.b.test(f)?"True":"False"
B.b.t(s,h+" "+j)}else{j=A.q("^[\"']|[\"']$",!0,!1,!1)
j=A.a7(f,j,"")
j=A.a7(j,"\\","\\\\")
B.b.t(s,h+" "+('"'+A.a7(j,'"','\\"')+'"'))}}}}return s.length===1?B.b.gdN(s):new A.U(s,t.gL.a(new A.CW()),t.gQ).B(0," & ")},
k8(a,b){var s,r,q=t.N
q=A.r(q,q)
for(s=b.gae(),s=s.gD(s);s.m();){r=s.gp()
q.j(0,r.b,r.a)}return A.aZ(a,q,B.a.q(a,";"),!1)},
aZ(a,b,c,d){var s,r,q,p,o,n,m,l,k,j,i,h,g="^\\d+(\\.\\d+)?([eE][-+]?\\d+)?",f=new A.au(""),e=t.N
e=A.r(e,e)
for(s=b.gae(),s=s.gD(s);s.m();){r=s.gp()
e.j(0,r.a.toUpperCase(),r.b)}q=new A.BV()
for(s=a.length,r=!d,p=0;p<s;){if(!(p>=0))return A.i(a,p)
o=a[p]
if(o==='"'||o==="'"){n=p+1
for(;;){m=!1
if(n<s)if(a[n]===o){l=n+1
if(l<s){m=a[l]===o
if(m)n=l}}else m=!0
if(!m)break;++n}k=n+1
m=B.a.A(a,p,B.e.aq(k,0,s))
f.a+=m
p=k
continue}if(o==="["){for(n=p,j=0;n<s;++n){m=a[n]
if(m==="[")++j
if(m==="]"){--j
m=j===0}else m=!1
if(m)break}k=n+1
m=B.a.A(a,p,B.e.aq(k,0,s))
f.a+=m
p=k
continue}m=A.q("[0-9]",!0,!1,!1)
if(m.b.test(o))if(p!==0){m=p-1
if(!(m>=0))return A.i(a,m)
m=!q.$1(a[m])}else m=!0
else m=!1
if(m){if(d)m=g
else m=c?"^\\d+(,\\d+)?([eE][-+]?\\d+)?":g
m=A.q(m,!0,!1,!1).Y(B.a.N(a,p)).b
if(0>=m.length)return A.i(m,0)
m=m[0]
m.toString
if(d)i=A.kc(m,".",",",0)
else i=A.kc(m,",",".",0)
f.a+=i
p+=m.length
continue}m=A.q("[A-Za-z\xc4\xd6\xdc\xe4\xf6\xfc\xdf_]",!0,!1,!1)
if(m.b.test(o))if(p!==0){m=p-1
if(!(m>=0))return A.i(a,m)
m=!q.$1(a[m])}else m=!0
else m=!1
if(m){m=A.q("^[A-Za-z0-9_.\xc4\xd6\xdc\xe4\xf6\xfc\xdf]+",!0,!1,!1).Y(B.a.N(a,p)).b
if(0>=m.length)return A.i(m,0)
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
Er(b4,b5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2=null,b3=1000
if(typeof b4!="number"||typeof b5!="string"||b5.length===0||b5==="General"||!isFinite(b4))return b2
s=B.b.gC(b5.split(";"))
r=A.q("\\[\\$([^\\]\\-]*)(-[^\\]]*)?\\]",!0,!1,!1).Y(s)
if(r!=null){q=r.b
if(1>=q.length)return A.i(q,1)
p=q[1]
q=q[0]
q.toString
s=B.a.W(s,q,p.length===0?"":'"'+p+'"')}q=A.q("\\[[^\\]]*\\]",!0,!1,!1)
s=A.a7(s,q,"")
q=A.q('"[^"]*"',!0,!1,!1)
q=A.a7(s,q,"")
o=A.q("\\\\.",!0,!1,!1)
q=A.a7(q,o,"")
o=A.q("[_*].",!0,!1,!1)
n=A.a7(q,o,"")
q=A.q("[dyh]|mmm|m+[-./]|[-./]m+",!1,!1,!1)
if(q.b.test(n)&&!B.a.q(n,"0")){q=A.HZ(1899,12,30)
o=A.F3(B.f.al(b4*864e5)).a
m=B.e.ao(o,b3)
l=B.e.ai(o-m,b3)
k=q.b+m
j=B.e.ao(k,b3)
i=new A.b_(A.I0(q.a+B.e.ai(k-j,b3)+l,j),j,q.c)
q=new A.D1()
o=A.a(q.$1(A.fz(i)))
h=A.a(q.$1(A.cB(i)))
g=A.a(q.$1(A.DV(i)))
q=A.a(q.$1(A.DW(i)))
f=A.q("[dy]",!1,!1,!1)
e=f.b.test(n)||B.a.q(n.toLowerCase(),"mm-dd")
f=A.q("h",!1,!1,!1)
d=f.b.test(n)
f=A.c([],t.s)
if(e)f.push(o+"."+h+"."+A.bH(i))
if(d)f.push(g+":"+q)
return B.b.B(f," ")}c=A.q("[#0,]*[0#](\\.[0#]+)?",!0,!1,!1).Y(n)
if(c==null)return b2
b=B.a.q(n,"%")
q=c.b
if(1>=q.length)return A.i(q,1)
o=q[1]
if(o==null)a=0
else{o=o
o.toString
a=new A.y(A.c(B.a.N(o,1).split(""),t.s),t.k.a(new A.D_()),t.D).gl(0)}if(1>=q.length)return A.i(q,1)
o=q[1]
if(o==null)a0=0
else{o=o
o.toString
a0=new A.y(A.c(B.a.N(o,1).split(""),t.s),t.k.a(new A.D0()),t.D).gl(0)}if(0>=q.length)return A.i(q,0)
a1=B.a.q(B.b.gC(q[0].split(".")),",")
a2=B.f.an(Math.abs(b?b4*100:b4),a+a0)
if(a0>0)a2=B.a.W(B.a.W(a2,A.q("0{1,"+a0+"}$",!0,!1,!1),""),A.q("\\.$",!0,!1,!1),"")
q=t.s
a3=A.c(a2.split("."),q)
o=a3.length>=1
if(o){a4=a3[0]
a5=B.b.c1(a3,1)}else{a5=b2
a4=a5}if(!o)throw A.l(A.bm("Pattern matching error"))
a6=new A.au("")
for(o=a4.length,a7=0,h="";a7<o;++a7){if(a1&&a7>0&&B.e.ao(o-a7,3)===0)h=a6.a=h+"."
h+=a4[a7]
a6.a=h}o=(b?b4*100:b4)<0&&A.M2(a2)!==0?"-":""
h=a6.n(0)
g=a5.length===0?"":","+B.b.gC(a5)
a8=B.a.au(s,A.q("[#0]",!0,!1,!1))
f=new A.D2()
a9=a8<0
b0=f.$1(B.a.A(s,0,a9?0:a8))
b1=f.$1(B.a.N(s,a9?0:a8))
q=A.c([],q)
if(b0.length!==0)q.push(b0)
f=b?" %":""
q.push(o+h+g+f)
if(b1.length!==0)q.push(b1)
return B.b.B(q," ")},
CH:function CH(a){this.a=a},
CI:function CI(a){this.a=a},
Ds:function Ds(){},
Cf:function Cf(){},
CX:function CX(){},
CY:function CY(){},
Dq:function Dq(){},
Dr:function Dr(){},
bF:function bF(a,b){this.a=a
this.b=b},
a8:function a8(a,b,c){this.a=a
this.b=b
this.c=c},
n9:function n9(a){this.a=a},
na:function na(a){this.a=a},
Dz:function Dz(a){this.a=a},
CV:function CV(a){this.a=a},
CW:function CW(){},
BV:function BV(){},
D1:function D1(){},
D_:function D_(){},
D0:function D0(){},
D2:function D2(){},
IL(a){return new A.U(A.c(a.split("; "),t.s),t.gL.a(new A.nD()),t.gQ).B(0,"; ")},
LT(a,b,c,d){var s,r,q=A.c([],t.s)
if(c)q.push("Strg")
if(d)q.push("Umschalt")
if(b)q.push("Alt")
q.push(a.length===1?a.toUpperCase():a)
s=B.b.B(q,"+")
for(q=B.a0.gae(),q=q.gD(q);q.m();){r=q.gp()
if(r.b===s)return r.a}return null},
nE:function nE(){},
nF:function nF(){},
nG:function nG(){},
nR:function nR(){},
nX:function nX(){},
nY:function nY(){},
nZ:function nZ(){},
o_:function o_(){},
o0:function o0(){},
o1:function o1(){},
o2:function o2(){},
nH:function nH(){},
nI:function nI(){},
nJ:function nJ(){},
nK:function nK(){},
nL:function nL(){},
nM:function nM(){},
nN:function nN(){},
nO:function nO(){},
nP:function nP(){},
nQ:function nQ(){},
nS:function nS(){},
nT:function nT(){},
nU:function nU(){},
nV:function nV(){},
nW:function nW(){},
nD:function nD(){},
nC:function nC(){},
dz:function dz(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
dy:function dy(a,b){var _=this
_.a=a
_.c=_.b=null
_.d=b},
n5:function n5(a,b){this.a=a
this.b=b},
n4:function n4(a,b){this.a=a
this.b=b},
n6:function n6(a){this.a=a},
hO:function hO(a,b){this.a=a
this.b=b},
Kw(){var s,r,q,p,o={},n=A.ny(),m=n.b7("engine.js").n(0),l=A.IM(n.b7("xlcells.wasm").n(0),m)
m=t.N
s=new A.dy(new A.BD(),A.r(m,m))
r=A.DI(l,new A.hO(s,l))
m=v.G
q=A.m(A.m(m.window).location)
o.a=A.n(q.hash)
B.b.t(r.dk,t.M.a(new A.BE(o,r,q)))
A.m(m.window).addEventListener("hashchange",A.bg(new A.BF(o,q,r)))
r.c=A.n8(A.n(q.hash))
A.EA(new A.d4(r,s,null))
o=A.L(A.m(m.document).head)
o.toString
p=A.m(A.m(m.document).createElement("link"))
p.rel="manifest"
p.href=n.b7("manifest.webmanifest").n(0)
o.append(p)
if(A.ac(A.m(m.window).isSecureContext))A.m(A.m(A.m(A.m(m.window).navigator).serviceWorker).register(n.b7("sw.js").n(0)))
l.skB(new A.BG(r))
A.k2(n.b7("bridge/")).bV(new A.BH(l,r),t.H).d8(new A.BI()).cK(r.gK())},
k2(a){return A.KB(a)},
KB(a){var s=0,r=A.w(t.a9),q,p=2,o=[],n,m,l,k,j,i
var $async$k2=A.x(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:p=4
s=7
return A.h(A.de(A.m(A.m(v.G.window).fetch(a.n(0)+"hello")),t.m),$async$k2)
case 7:n=c
if(!A.ac(n.ok)){q=null
s=1
break}i=B.q
s=8
return A.h(A.de(A.m(n.text()),t.N),$async$k2)
case 8:m=i.bh(c,null)
l=t.f.b(m)&&J.j(m.h(0,"bridge"),"excelinator")?new A.C(a.n(0),A.a5(m.h(0,"folder"))):null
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
case 6:case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$k2,r)},
KU(a){var s,r,q,p,o={},n=v.G,m=A.m(A.m(n.window).location),l=t.N,k=new A.dy(new A.BX(m),A.r(l,l))
l=A.jb(A.n(m.origin)+"/")
s=a==="local"
r=s?"local":"me"
$.W.h(0,B.d4)
q=new A.hX(A.c([],t.d))
p=A.DI(new A.ih(l,r,q),k)
o.a=A.n(m.hash)
B.b.t(p.dk,t.M.a(new A.BY(o,p,m)))
A.m(n.window).addEventListener("hashchange",A.bg(new A.BZ(o,m,p)))
if(!s){p.aV=k.cF("name")
p.a.$1("workspace").bV(new A.C_(p,k),t.X).d8(new A.C0())}p.c=A.n8(A.n(m.hash))
p.k(p.gcc())
p.kX()
A.EA(new A.d4(p,k,null))},
KV(){var s,r,q=A.E0(),p=t.N
q.seA(new A.i_(new A.C2(),A.r(p,t.z),A.r(t.S,t.d6)))
s=new A.dy(new A.C3(q),A.r(p,p))
r=A.DI(q.aw(),s)
A.m(v.G.window).addEventListener("message",A.bg(new A.C4(q)))
p=new A.C8(q)
q.aw().skw(p)
q.aw().skz(new A.C5(r))
q.aw().skx(new A.C6(r))
A.EA(new A.d4(r,s,null))
q.aw().da().bV(new A.C7(p,r),t.b)},
BD:function BD(){},
BE:function BE(a,b,c){this.a=a
this.b=b
this.c=c},
BF:function BF(a,b,c){this.a=a
this.b=b
this.c=c},
BG:function BG(a){this.a=a},
BH:function BH(a,b){this.a=a
this.b=b},
BC:function BC(a){this.a=a},
BI:function BI(){},
BX:function BX(a){this.a=a},
BY:function BY(a,b,c){this.a=a
this.b=b
this.c=c},
BZ:function BZ(a,b,c){this.a=a
this.b=b
this.c=c},
C_:function C_(a,b){this.a=a
this.b=b},
BW:function BW(a,b){this.a=a
this.b=b},
C0:function C0(){},
C2:function C2(){},
C3:function C3(a){this.a=a},
C4:function C4(a){this.a=a},
C8:function C8(a){this.a=a},
C5:function C5(a){this.a=a},
C6:function C6(a){this.a=a},
C1:function C1(a){this.a=a},
C7:function C7(a,b){this.a=a
this.b=b},
H(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j=null,i=A.c(a.split("."),t.s),h=i.length>=1
if(h){s=i[0]
r=B.b.c1(i,1)}else{r=j
s=r}if(!h)throw A.l(A.bm("Pattern matching error"))
h=A.R(r,t.X)
h.push(b.h(0,"class"))
q=A.D(h)
q=new A.y(h,q.i("A(1)").a(new A.D5()),q.i("y<1>")).B(0," ")
h=q.length===0?j:q
q=t.N
q=A.r(q,q)
for(p=b.gae(),p=p.gD(p);p.m();){o=p.gp()
n=o.a
if(n!=="class"){m=o.b
m=m!=null&&!J.j(m,!1)}else m=!1
if(m){o=o.b
q.j(0,n,J.j(o,!0)?"":A.a(o))}}p=A.c([],t.i)
for(o=c.length,l=0;l<c.length;c.length===o||(0,A.o)(c),++l){k=c[l]
if(k instanceof A.ab)p.push(k)
else if(k!=null)p.push(new A.es(A.a(k),j))}return new A.dp(s,h,j,q,d,p,e)},
cT(a){var s=A.r(t.N,t.v)
if(a!=null)s.j(0,"click",new A.CJ(a))
return s},
Cu(a){return A.e(["contextmenu",new A.Cv(a)],t.N,t.v)},
KN(a,b){var s=null,r=t.N,q=t.X,p=[A.H("p",A.r(r,q),[a.a],s,s)]
if(a.c)p.push(new A.bE(new A.as(s,s,s,!1,s,s,a.b,b,"",s,!1,!1,!0),"",!0,s,new A.BQ(b),new A.bw(a,t.o0)))
p.push(A.H("div.buttons",A.r(r,q),[A.H("button",A.r(r,q),["Abbrechen"],A.cT(new A.BR(b)),s),A.H("button.on",A.r(r,q),["OK"],A.cT(new A.BS(b,a)),s)],s,s))
return A.H("div.modal",A.r(r,q),[A.H("div.dialog",A.r(r,q),p,s,s)],s,s)},
Lc(a){var s,r,q,p,o,n,m,l,k,j=null
if(a.y){s=a.x?"on":""
r=a.as===B.h?"soft":""
q=a.r
p=q==null
o=p?"still":""
n=a.z
if(n==null)n="#"
m=a.b
if(m==null)m=j
else{m=""+B.f.al(m*100)
m="background-image:linear-gradient(to right,var(--pick) "+m+"%,transparent "+m+"%)"}l=t.N
k=t.X
m=A.e(["class",s+" "+r+" "+o,"href",n,"title",a.w,"style",m],l,k)
n=[A.H("span",A.r(l,k),[a.f],j,j)]
s=a.Q
if(s!=null)n.push(A.H("small",A.r(l,k),[s],j,j))
s=A.H("a.item",m,n,A.cT(p?new A.Cb():q),j)}else s=A.H("div.sidebutton",A.r(t.N,t.X),[A.dc(a)],j,j)
return s},
dc(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null
t.j9.a(a)
A:{s=a instanceof A.M
if(s&&B.v===a.a){s=t.N
r=t.X
q=[]
for(p=a.b,o=p.length,n=0;n<p.length;p.length===o||(0,A.o)(p),++n){m=p[n]
q.push(m instanceof A.k&&m.b===B.c?A.H("p",A.r(s,r),[m.a],b,b):A.dc(m))}s=A.H("div.pad",A.r(s,r),q,b,b)
break A}if(s){s=B.c7.h(0,a.a)
s.toString
r=t.N
q=a.b
p=A.D(q)
o=p.i("U<1,ab>")
q=A.R(new A.U(q,p.i("ab(1)").a(A.Dw()),o),o.i("Q.E"))
p=t.v
o=A.r(r,p)
if(a.c!=null)o.u(0,A.e(["dragover",new A.CN(),"dragleave",new A.CO(),"drop",new A.CP(a)],r,p))
s=A.H(s,A.r(r,t.X),q,o,b)
break A}if(a instanceof A.k){s=B.aH.h(0,a.b)
s.toString
r=a.d
r=r==null?"":"tint t"+A.a(r)
r=A.H(s,A.e(["title",a.c,"class",r],t.N,t.X),[a.a],b,b)
s=r
break A}if(a instanceof A.ee){s=new A.ed(a,b)
break A}if(a instanceof A.ff){s=A.H("span.grow",B.a3,B.t,b,b)
break A}s=a instanceof A.f
if(s&&a.y){s=t.N
r=A.ah(A.c(B.aH.h(0,a.as).split("."),t.s),1,b,s).B(0," ")
q=a.z
if(q==null)q="#"
s=A.H("a",A.e(["class",r,"href",q,"title",a.w,"data-id",a.a],s,t.X),[a.f],A.cT(a.r),b)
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
i=A.r(i,t.v)
if(!k)i.u(0,A.cT(l))
else if(a.d.length!==0)i.j(0,"click",new A.CQ(a))
if(p)i.j(0,"dragstart",new A.CR(a))
s=A.H("button",r,[a.f],i,b)
break A}if(a instanceof A.as){s=new A.bE(a,"",!1,b,b,b)
break A}if(a instanceof A.dA){s=A.Ls(a)
break A}if(a instanceof A.bG){s=a.d
r=t.N
q=t.X
p=A.e(["title",s],r,q)
o=a.b
s=[A.H("option",A.e(["value","","disabled",!0,"selected",o==null],r,q),[s],b,b)]
for(l=a.a,k=l.length,n=0;n<l.length;l.length===k||(0,A.o)(l),++n){j=l[n]
h=j.a
s.push(A.H("option",A.e(["value",h,"selected",h===o],r,q),[j.b],b,b))}s=A.H("select",p,s,A.e(["change",new A.CS(a)],r,t.v),b)
break A}if(a instanceof A.bd){s=a.c?"wide":""
r=t.N
q=t.X
s=A.e(["class",s],r,q)
p=[]
o=a.a
l=o.length
if(l!==0){k=[]
for(j=A.D(o),l=new J.bq(o,l,j.i("bq<1>")),j=j.c;l.m();){o=l.d
if(o==null)o=j.a(o)
k.push(A.H("th",A.r(r,q),[o],b,b))}p.push(A.H("tr",A.r(r,q),k,b,b))}for(o=a.b,l=A.D(o),o=new J.bq(o,o.length,l.i("bq<1>")),l=l.c;o.m();){k=o.d
if(k==null)k=l.a(k)
j=A.e(["class",k.b?"on":""],r,q)
i=[]
for(k=k.a,g=k.length,n=0;n<k.length;k.length===g||(0,A.o)(k),++n){f=k[n]
if(f instanceof A.k){e=A.q("^\\d+$",!0,!1,!1)
e=e.b.test(f.a)}else e=!1
i.push(A.H("td",A.e(["class",e?"num":""],r,q),[A.dc(f)],b,b))}p.push(A.H("tr",j,i,b,b))}s=A.H("table.plain",s,p,b,b)
break A}if(a instanceof A.dm){s=new A.e7(a,b)
break A}if(a instanceof A.fG){s=A.Lw(a)
break A}if(a instanceof A.f9){s=t.N
r=t.X
q=A.e(["style","width:"+a.c+"px;height:"+A.a(a.d)+"px"],s,r)
p=[new A.fA(A.KM(a),b)]
for(o=a.a,l=o.length,n=0;n<o.length;o.length===l||(0,A.o)(o),++n){d=o[n]
k=A.e(["style","left:"+d.a+"px;top:"+d.b+"px;width:"+d.c+"px;height:"+d.d+"px"],s,r)
j=[A.dc(d.e)]
for(i=d.f,g=i.length,c=0;c<i.length;i.length===g||(0,A.o)(i),++c)j.push(A.H("div.line",A.r(s,r),[i[c]],b,b))
i=d.w
if(i!=null)j.push(A.H("div.warn",A.r(s,r),[i],b,b))
p.push(A.H("div.box "+d.r.b,k,j,b,b))}s=A.H("div.diagram",q,p,b,b)
break A}if(a instanceof A.e3){s=t.N
r=t.X
r=A.H("figure.chart",A.r(s,r),[new A.fA(A.GC(a,"vars"),b),A.H("button.save",A.e(["data-id","chart.save","title","Als PNG-Bild in hellen Farben"],s,r),["Diagramm als Bild speichern"],A.cT(new A.CT(a)),b)],b,b)
s=r
break A}s=b}return s},
KM(a){var s,r,q,p,o,n,m,l,k,j=new A.BP(),i='<svg width="'+a.c+'" height="'+A.a(a.d)+'" xmlns="http://www.w3.org/2000/svg"><defs><marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>',h=new A.au(i)
for(s=a.b,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
i=p.a
o=A.D(i)
n=new A.U(i,o.i("b(1)").a(new A.BO()),o.i("U<1,b>")).B(0," ")
o=i.length
m=(o&1)===0?1:0
m=(o/2|0)-m
if(!(m>=0&&m<o))return A.i(i,m)
l=i[m]
k=B.b.ga2(i)
i=p.c?' stroke-dasharray="5 4"':""
i='<polyline points="'+n+'" fill="none" stroke="currentColor" stroke-width="1.4"'+i+' marker-end="url(#arrow)"/>'
h.a+=i
i='<text x="'+A.a((l.a+k.a)/2)+'" y="'+A.a((l.b+k.b)/2-4)+'" font-size="11" text-anchor="middle" fill="currentColor">'+A.a(j.$1(p.b))+"</text>"
i=h.a+=i}h.a=i+"</svg>"
return h.n(0)},
Lu(a){var s=A.m(A.m(v.G.document).createElement("img"))
s.onload=A.bg(new A.Cp(s,a))
s.setAttribute("src","data:image/svg+xml;charset=utf-8,"+A.Eg(2,A.GC(a,"light"),B.u,!1))},
Lg(a){var s,r,q
if(a==null)return null
s=A.c([],t.s)
r=a.d
if(r!=null){q=a.a
if(q==null)q="#9ecae1"
r=""+B.f.al(r*100)
s.push("background-image:linear-gradient(to right,"+q+" "+r+"%,transparent "+r+"%)")}else{r=a.a
if(r!=null)s.push("background:"+r)}r=a.b
if(r!=null)s.push("color:"+r)
if(a.c)s.push("font-weight:600")
r=a.f
if(r!=null)s.push("text-align:"+r)
return s.length===0?null:B.b.B(s,";")},
Lw(a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=null,a0=new A.Cq(),a1=t.N,a2=t.X,a3=A.e(["id","grid"],a1,a2),a4=[A.H("th.corner",B.a3,B.t,a,a)]
for(s=a5.b,r=a5.c,q=a5.d,p=a5.r,o=0;o<s;++o){n=(p==null?a:p.b)===o?"at":""
a4.push(A.H("th",A.e(["class",n,"style",q.$1(o)==null?a:"min-width:"+A.a(q.$1(o))+"px"],a1,a2),[r.$1(o)],a,a))}a4=A.H("thead",A.r(a1,a2),[A.H("tr",A.r(a1,a2),a4,a,a)],a,a)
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
k.push(A.H("td",A.e(["class",h+" "+g+" "+f+" "+e,"style",d,"rowspan",c,"colspan",b,"title",i.as,"data-at",j+o],a1,a2),[i.a],A.cT(i.at),a))}}r.push(A.H("tr",A.r(a1,a2),k,a,a))}a4=[A.H("table",A.r(a1,a2),[a4,A.H("tbody",A.r(a1,a2),r,a,a)],a,a)]
s=a5.w
if(s!=null)a4.push(A.dc(s))
s=a5.x
if(s!=null)a4.push(A.H("p.hint",A.r(a1,a2),[s],a,a))
return A.H("div.grid.sheet",a3,a4,a,a)},
Ls(a0){var s,r,q,p,o,n,m,l,k,j,i,h=null,g=a0.gjN(),f=new A.Cm(a0),e=t.N,d=t.X,c=A.e(["id","band"],e,d),b=A.e(["role","tablist","aria-label","Men\xfcband"],e,d),a=[]
for(s=a0.a,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
o=p===g
n=o?"on":""
m=p.c?"context":""
l=p.d!=null?"file":""
o=o?"true":"false"
k=p.a
a.push(A.H("button",A.e(["class",n+" "+m+" "+l,"role","tab","aria-selected",o,"title",p.e,"data-tab",k],e,d),[k],A.cT(new A.Ck(f,p)),h))}b=A.H("div.bandtabs",b,a,A.e(["keydown",new A.Cl(a0,g)],e,t.v),h)
a=g==null
s=a?h:g.a
s=A.e(["role","tabpanel","aria-label",s==null?"":s],e,d)
r=[]
a=a?h:g.b
if(a==null)a=B.aC
o=a.length
q=0
for(;q<a.length;a.length===o||(0,A.o)(a),++q){j=a[q]
n=j.a
m=A.e(["role","group","aria-label",n],e,d)
l=j.b
k=A.D(l)
i=k.i("U<1,ab>")
l=A.R(new A.U(l,k.i("ab(1)").a(A.Dw()),i),i.i("Q.E"))
r.push(A.H("div.bandgroup",m,[A.H("div.bandparts",A.r(e,d),l,h,h),A.H("small.bandname",A.r(e,d),[n],h,h)],h,h))}return A.H("div.band",c,[b,A.H("div.bandrow",s,r,h,h)],h,h)},
D5:function D5(){},
CJ:function CJ(a){this.a=a},
Cv:function Cv(a){this.a=a},
d4:function d4(a,b,c){this.c=a
this.d=b
this.a=c},
hr:function hr(){var _=this
_.c=_.a=_.f=_.e=_.d=null},
Bl:function Bl(a){this.a=a},
Bk:function Bk(){},
Bm:function Bm(a){this.a=a},
Bj:function Bj(){},
Bn:function Bn(a){this.a=a},
Bh:function Bh(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
Bi:function Bi(){},
Bo:function Bo(a){this.a=a},
Bp:function Bp(){},
Bg:function Bg(){},
Bd:function Bd(a){this.a=a},
Be:function Be(a){this.a=a},
Ba:function Ba(a,b){this.a=a
this.b=b},
Bb:function Bb(a,b){this.a=a
this.b=b},
B9:function B9(a,b){this.a=a
this.b=b},
Bc:function Bc(a){this.a=a},
B2:function B2(a){this.a=a},
B3:function B3(a){this.a=a},
B7:function B7(a){this.a=a},
B8:function B8(){},
B4:function B4(a,b,c){this.a=a
this.b=b
this.c=c},
B5:function B5(a){this.a=a},
B6:function B6(a){this.a=a},
Bf:function Bf(){},
BQ:function BQ(a){this.a=a},
BR:function BR(a){this.a=a},
BS:function BS(a,b){this.a=a
this.b=b},
Cb:function Cb(){},
CN:function CN(){},
CO:function CO(){},
CP:function CP(a){this.a=a},
CQ:function CQ(a){this.a=a},
CR:function CR(a){this.a=a},
CS:function CS(a){this.a=a},
CT:function CT(a){this.a=a},
BP:function BP(){},
BO:function BO(){},
Cp:function Cp(a,b){this.a=a
this.b=b},
Co:function Co(a){this.a=a},
bE:function bE(a,b,c,d,e,f){var _=this
_.c=a
_.d=b
_.e=c
_.f=d
_.r=e
_.a=f},
jB:function jB(a){var _=this
_.d=null
_.e=a
_.r=_.f=null
_.w=!1
_.x=null
_.y=0
_.z=!1
_.c=_.a=null},
w4:function w4(a){this.a=a},
w5:function w5(a){this.a=a},
vT:function vT(a,b){this.a=a
this.b=b},
vR:function vR(a){this.a=a},
vS:function vS(a,b){this.a=a
this.b=b},
vY:function vY(a){this.a=a},
vZ:function vZ(a){this.a=a},
w_:function w_(a){this.a=a},
w0:function w0(a){this.a=a},
w1:function w1(a,b,c){this.a=a
this.b=b
this.c=c},
vV:function vV(a,b,c){this.a=a
this.b=b
this.c=c},
vW:function vW(a){this.a=a},
vX:function vX(){},
w2:function w2(a,b){this.a=a
this.b=b},
vU:function vU(a){this.a=a},
w3:function w3(a,b){this.a=a
this.b=b},
e7:function e7(a,b){this.c=a
this.a=b},
jH:function jH(){var _=this
_.c=_.a=_.f=_.e=_.d=null},
ya:function ya(a,b,c){this.a=a
this.b=b
this.c=c},
yv:function yv(){},
yJ:function yJ(a){this.a=a},
yH:function yH(a,b){this.a=a
this.b=b},
yI:function yI(){},
yE:function yE(a){this.a=a},
yF:function yF(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
yG:function yG(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
yo:function yo(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
yt:function yt(a){this.a=a},
yu:function yu(a){this.a=a},
yp:function yp(a,b){this.a=a
this.b=b},
yq:function yq(a,b,c){this.a=a
this.b=b
this.c=c},
yr:function yr(a,b,c){this.a=a
this.b=b
this.c=c},
ys:function ys(a,b,c){this.a=a
this.b=b
this.c=c},
yw:function yw(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
yD:function yD(a){this.a=a},
yn:function yn(a){this.a=a},
yf:function yf(a,b){this.a=a
this.b=b},
yg:function yg(a){this.a=a},
yh:function yh(a){this.a=a},
yi:function yi(a,b){this.a=a
this.b=b},
yj:function yj(){},
yk:function yk(a,b){this.a=a
this.b=b},
yc:function yc(a,b){this.a=a
this.b=b},
yd:function yd(a,b){this.a=a
this.b=b},
yl:function yl(a,b){this.a=a
this.b=b},
yb:function yb(a,b){this.a=a
this.b=b},
ym:function ym(a,b){this.a=a
this.b=b},
yx:function yx(){},
yy:function yy(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ye:function ye(a,b){this.a=a
this.b=b},
yz:function yz(a){this.a=a},
yA:function yA(a,b){this.a=a
this.b=b},
yB:function yB(a,b){this.a=a
this.b=b},
yC:function yC(a,b){this.a=a
this.b=b},
Cq:function Cq(){},
ed:function ed(a,b){this.c=a
this.a=b},
jL:function jL(){var _=this
_.d=$
_.e=!1
_.c=_.a=null},
zh:function zh(a){this.a=a},
ze:function ze(a){this.a=a},
zd:function zd(a){this.a=a},
zf:function zf(a){this.a=a},
zc:function zc(a){this.a=a},
zg:function zg(a,b){this.a=a
this.b=b},
za:function za(a){this.a=a},
zb:function zb(a,b){this.a=a
this.b=b},
Cm:function Cm(a){this.a=a},
Ck:function Ck(a,b){this.a=a
this.b=b},
Cl:function Cl(a,b){this.a=a
this.b=b},
Ci:function Ci(){},
Cj:function Cj(a){this.a=a},
IM(a,b){var s=new A.fO(A.m(new v.G.Worker(b)),A.r(t.S,t.kn))
s.it(a,b,"/work")
return s},
fO:function fO(a,b){var _=this
_.b=a
_.c=b
_.d=0
_.e=$
_.w=_.r=null},
o3:function o3(a){this.a=a},
o4:function o4(a){this.a=a},
o5:function o5(a){this.a=a},
H_(a){return v.mangledGlobalNames[a]},
Ms(a){if(typeof dartPrint=="function"){dartPrint(a)
return}if(typeof console=="object"&&typeof console.log!="undefined"){console.log(a)
return}if(typeof print=="function"){print(a)
return}throw"Unable to print message: "+String(a)},
GQ(a,b,c){A.GD(c,t.n,"T","min")
return Math.min(c.a(a),c.a(b))},
GP(a,b,c){A.GD(c,t.n,"T","max")
return Math.max(c.a(a),c.a(b))},
Md(a,b,c,d){var s,r,q,p,o,n=A.r(d,c.i("E<0>"))
for(s=c.i("O<0>"),r=0;r<1;++r){q=a[r]
p=b.$1(q)
o=n.h(0,p)
if(o==null){o=A.c([],s)
n.j(0,p,o)
p=o}else p=o
J.eZ(p,q)}return n},
M3(a){var s,r=a.c.a.h(0,"charset")
if(a.a==="application"&&a.b==="json"&&r==null)return B.u
if(r!=null){s=A.F4(r)
if(s==null)s=B.x}else s=B.x
return s},
EF(a){if(t.ev.b(a))return a
if(t.jv.b(a))return J.Hy(B.P.gjJ(a),0,null)
return new Uint8Array(A.BT(a))},
MD(a){return new A.e2(a)},
MI(a,b,c,d){var s,r,q,p
try{q=c.$0()
return q}catch(p){q=A.ae(p)
if(q instanceof A.eo){s=q
throw A.l(A.Iy("Invalid "+a+": "+s.a,s.b,s.gcP()))}else if(t.lW.b(q)){r=q
throw A.l(A.aD("Invalid "+a+' "'+b+'": '+r.geI(),r.gcP(),r.gaf()))}else throw p}},
EA(a){var s=$.H4()
if(s.a$!=null)A.X(A.bm("A root component is already mounted. Call detachRootComponent() before mounting another."))
s.c="body"
s.i3(a)
return s},
iD(a){return new A.ch(A.Ij(a),t.kP)},
Ij(a){return function(){var s=a
var r=0,q=1,p=[],o,n
return function $async$iD(b,c,d){if(c===1){p.push(d)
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
GH(){var s,r,q,p,o=null
try{o=A.ny()}catch(s){if(t.mA.b(A.ae(s))){r=$.BN
if(r!=null)return r
throw s}else throw s}if(J.j(o,$.Gi)){r=$.BN
r.toString
return r}$.Gi=o
if($.EI()===$.hM())r=$.BN=o.b7(".").n(0)
else{q=o.eW()
p=q.length-1
r=$.BN=p===0?q:B.a.A(q,0,p)}return r},
GM(a){var s
if(!(a>=65&&a<=90))s=a>=97&&a<=122
else s=!0
return s},
GI(a,b){var s,r,q=null,p=a.length,o=b+2
if(p<o)return q
if(!(b>=0&&b<p))return A.i(a,b)
if(!A.GM(a.charCodeAt(b)))return q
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
Ml(a){var s,r,q,p
if(a.gl(0)===0)return!0
s=a.gC(0)
for(r=A.ah(a,1,null,a.$ti.i("Q.E")),q=r.$ti,r=new A.S(r,r.gl(0),q.i("S<Q.E>")),q=q.i("Q.E");r.m();){p=r.d
if(!J.j(p==null?q.a(p):p,s))return!1}return!0},
Mw(a,b,c){var s=B.b.au(a,null)
if(s<0)throw A.l(A.ak(A.a(a)+" contains no null elements.",null))
B.b.j(a,s,b)},
GW(a,b,c){var s=B.b.au(a,b)
if(s<0)throw A.l(A.ak(A.a(a)+" contains no elements matching "+b.n(0)+".",null))
B.b.j(a,s,null)},
M_(a,b){var s,r,q,p
for(s=new A.bP(a),r=t.e,s=new A.S(s,s.gl(0),r.i("S<K.E>")),r=r.i("K.E"),q=0;s.m();){p=s.d
if((p==null?r.a(p):p)===b)++q}return q},
CZ(a,b,c){var s,r,q
if(b.length===0)for(s=0;;){r=B.a.b4(a,"\n",s)
if(r===-1)return a.length-s>=c?s:null
if(r-s>=c)return s
s=r+1}r=B.a.au(a,b)
while(r!==-1){q=r===0?0:B.a.dw(a,"\n",r-1)+1
if(c===r-q)return q
r=B.a.b4(a,b,r+1)}return null},
F6(){return A.m(A.m(v.G.document).createElement("a"))},
Mo(){var s,r,q=v.G,p=A.L(A.m(q.document).head)
p.toString
s=$.EN()
s.textContent=A.GG(null)
p.append(s)
s=A.q("/app/([^/]+)/",!0,!1,!1).Y(A.n(A.m(A.m(q.window).location).pathname))
if(s==null)r=null
else{p=s.b
if(1>=p.length)return A.i(p,1)
r=p[1]}if(r!=null)A.KU(r)
else if(A.L(A.m(q.window).parent)!=null&&A.L(A.m(q.window).parent)!==A.m(q.window))A.KV()
else A.Kw()}},B={}
var w=[A,J,B]
var $={}
A.DS.prototype={}
J.ik.prototype={
P(a,b){return a===b},
gM(a){return A.ek(a)},
n(a){return"Instance of '"+A.iL(a)+"'"},
gab(a){return A.bi(A.Eh(this))}}
J.im.prototype={
n(a){return String(a)},
gM(a){return a?519018:218159},
gab(a){return A.bi(t.y)},
$iaj:1,
$iA:1}
J.fh.prototype={
P(a,b){return null==b},
n(a){return"null"},
gM(a){return 0},
$iaj:1,
$iao:1}
J.fi.prototype={$ia2:1}
J.d_.prototype={
gM(a){return 0},
gab(a){return B.dc},
n(a){return String(a)}}
J.iJ.prototype={}
J.dG.prototype={}
J.cx.prototype={
n(a){var s=a[$.H5()]
if(s==null)s=a[$.kd()]
if(s==null)return this.ie(a)
return"JavaScript function for "+J.bo(s)},
$icr:1}
J.ea.prototype={
gM(a){return 0},
n(a){return String(a)}}
J.eb.prototype={
gM(a){return 0},
n(a){return String(a)}}
J.O.prototype={
ci(a,b){return new A.cp(a,A.D(a).i("@<1>").F(b).i("cp<1,2>"))},
t(a,b){A.D(a).c.a(b)
a.$flags&1&&A.aC(a,29)
a.push(b)},
dB(a,b){var s
a.$flags&1&&A.aC(a,"removeAt",1)
s=a.length
if(b>=s)throw A.l(A.nd(b,null))
return a.splice(b,1)[0]},
kg(a,b,c){var s
A.D(a).c.a(c)
a.$flags&1&&A.aC(a,"insert",2)
s=a.length
if(b>s)throw A.l(A.nd(b,null))
a.splice(b,0,c)},
eF(a,b,c){var s,r
A.D(a).i("p<1>").a(c)
a.$flags&1&&A.aC(a,"insertAll",2)
A.Fq(b,0,a.length,"index")
if(!t.V.b(c))c=J.HC(c)
s=J.aq(c)
a.length=a.length+s
r=b+s
this.br(a,r,a.length,a,b)
this.cN(a,b,r,c)},
hx(a){a.$flags&1&&A.aC(a,"removeLast",1)
if(a.length===0)throw A.l(A.k7(a,-1))
return a.pop()},
U(a,b){var s
a.$flags&1&&A.aC(a,"remove",1)
for(s=0;s<a.length;++s)if(J.j(a[s],b)){a.splice(s,1)
return!0}return!1},
kR(a,b){A.D(a).i("A(1)").a(b)
a.$flags&1&&A.aC(a,17)
this.fK(a,b,!1)},
fK(a,b,c){var s,r,q,p,o
A.D(a).i("A(1)").a(b)
s=[]
r=a.length
for(q=0;q<r;++q){p=a[q]
if(!b.$1(p)===c)s.push(p)
if(a.length!==r)throw A.l(A.ar(a))}o=s.length
if(o===r)return
this.sl(a,o)
for(q=0;q<s.length;++q)a[q]=s[q]},
u(a,b){var s
A.D(a).i("p<1>").a(b)
a.$flags&1&&A.aC(a,"addAll",2)
if(Array.isArray(b)){this.iw(a,b)
return}for(s=J.Y(b);s.m();)a.push(s.gp())},
iw(a,b){var s,r
t.dG.a(b)
s=b.length
if(s===0)return
if(a===b)throw A.l(A.ar(a))
for(r=0;r<s;++r)a.push(b[r])},
aa(a){a.$flags&1&&A.aC(a,"clear","clear")
a.length=0},
aW(a,b,c){var s=A.D(a)
return new A.U(a,s.F(c).i("1(2)").a(b),s.i("@<1>").F(c).i("U<1,2>"))},
B(a,b){var s,r=A.bc(a.length,"",!1,t.N)
for(s=0;s<a.length;++s)this.j(r,s,A.a(a[s]))
return r.join(b)},
dt(a){return this.B(a,"")},
aS(a,b){return A.ah(a,0,A.aF(b,"count",t.S),A.D(a).c)},
aB(a,b){return A.ah(a,b,null,A.D(a).c)},
bT(a,b){var s,r,q
A.D(a).i("1(1,1)").a(b)
s=a.length
if(s===0)throw A.l(A.af())
if(0>=s)return A.i(a,0)
r=a[0]
for(q=1;q<s;++q){r=b.$2(r,a[q])
if(s!==a.length)throw A.l(A.ar(a))}return r},
az(a,b,c,d){var s,r,q
d.a(b)
A.D(a).F(d).i("1(1,2)").a(c)
s=a.length
for(r=b,q=0;q<s;++q){r=c.$2(r,a[q])
if(a.length!==s)throw A.l(A.ar(a))}return r},
a0(a,b){if(!(b>=0&&b<a.length))return A.i(a,b)
return a[b]},
b0(a,b,c){var s=a.length
if(b>s)throw A.l(A.ap(b,0,s,"start",null))
if(c==null)c=s
else if(c<b||c>s)throw A.l(A.ap(c,b,s,"end",null))
if(b===c)return A.c([],A.D(a))
return A.c(a.slice(b,c),A.D(a))},
c1(a,b){return this.b0(a,b,null)},
gC(a){if(a.length>0)return a[0]
throw A.l(A.af())},
ga2(a){var s=a.length
if(s>0)return a[s-1]
throw A.l(A.af())},
gdN(a){var s=a.length
if(s===1){if(0>=s)return A.i(a,0)
return a[0]}if(s===0)throw A.l(A.af())
throw A.l(A.I7())},
br(a,b,c,d,e){var s,r,q,p,o
A.D(a).i("p<1>").a(d)
a.$flags&2&&A.aC(a,5)
A.cD(b,c,a.length)
s=c-b
if(s===0)return
A.aE(e,"skipCount")
if(t.j.b(d)){r=d
q=e}else{r=J.f_(d,e).aZ(0,!1)
q=0}p=J.ad(r)
if(q+s>p.gl(r))throw A.l(A.F7())
if(q<b)for(o=s-1;o>=0;--o)a[b+o]=p.h(r,q+o)
else for(o=0;o<s;++o)a[b+o]=p.h(r,q+o)},
cN(a,b,c,d){return this.br(a,b,c,d,0)},
aL(a,b){var s,r
A.D(a).i("A(1)").a(b)
s=a.length
for(r=0;r<s;++r){if(b.$1(a[r]))return!0
if(a.length!==s)throw A.l(A.ar(a))}return!1},
aI(a,b){var s,r,q,p,o,n=A.D(a)
n.i("d(1,1)?").a(b)
a.$flags&2&&A.aC(a,"sort")
s=a.length
if(s<2)return
if(b==null)b=J.L_()
if(s===2){r=a[0]
q=a[1]
n=b.$2(r,q)
if(typeof n!=="number")return n.aO()
if(n>0){a[0]=q
a[1]=r}return}p=0
if(n.c.b(null))for(o=0;o<a.length;++o)if(a[o]===void 0){a[o]=null;++p}a.sort(A.dW(b,2))
if(p>0)this.jb(a,p)},
hZ(a){return this.aI(a,null)},
jb(a,b){var s,r=a.length
for(;s=r-1,r>0;r=s)if(a[s]===null){a[s]=void 0;--b
if(b===0)break}},
au(a,b){var s,r=a.length
if(0>=r)return-1
for(s=0;s<r;++s){if(!(s<a.length))return A.i(a,s)
if(J.j(a[s],b))return s}return-1},
q(a,b){var s
for(s=0;s<a.length;++s)if(J.j(a[s],b))return!0
return!1},
gL(a){return a.length===0},
gX(a){return a.length!==0},
n(a){return A.DQ(a,"[","]")},
aZ(a,b){var s=A.D(a)
return b?A.c(a.slice(0),s):J.F8(a.slice(0),s.c)},
b8(a){return this.aZ(a,!0)},
gD(a){return new J.bq(a,a.length,A.D(a).i("bq<1>"))},
gM(a){return A.ek(a)},
gl(a){return a.length},
sl(a,b){a.$flags&1&&A.aC(a,"set length","change the length of")
if(b<0)throw A.l(A.ap(b,0,null,"newLength",null))
if(b>a.length)A.D(a).c.a(null)
a.length=b},
h(a,b){A.I(b)
if(!(b>=0&&b<a.length))throw A.l(A.k7(a,b))
return a[b]},
j(a,b,c){A.D(a).c.a(c)
a.$flags&2&&A.aC(a)
if(!(b>=0&&b<a.length))throw A.l(A.k7(a,b))
a[b]=c},
bQ(a,b){var s
A.D(a).i("A(1)").a(b)
if(0>=a.length)return-1
for(s=0;s<a.length;++s)if(b.$1(a[s]))return s
return-1},
gab(a){return A.bi(A.D(a))},
$iaU:1,
$iN:1,
$ip:1,
$iE:1}
J.il.prototype={
kU(a){var s,r,q
if(!Array.isArray(a))return null
s=a.$flags|0
if((s&4)!==0)r="const, "
else if((s&2)!==0)r="unmodifiable, "
else r=(s&1)!==0?"fixed, ":""
q="Instance of '"+A.iL(a)+"'"
if(r==="")return q
return q+" ("+r+"length: "+a.length+")"}}
J.mO.prototype={}
J.bq.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s,r=this,q=r.a,p=q.length
if(r.b!==p){q=A.o(q)
throw A.l(q)}s=r.c
if(s>=p){r.d=null
return!1}r.d=q[s]
r.c=s+1
return!0},
$ia4:1}
J.e9.prototype={
a5(a,b){var s
A.aI(b)
if(a<b)return-1
else if(a>b)return 1
else if(a===b){if(a===0){s=this.gds(b)
if(this.gds(a)===s)return 0
if(this.gds(a))return-1
return 1}return 0}else if(isNaN(a)){if(isNaN(b))return 0
return 1}else return-1},
gds(a){return a===0?1/a<0:a<0},
aj(a){var s
if(a>=-2147483648&&a<=2147483647)return a|0
if(isFinite(a)){s=a<0?Math.ceil(a):Math.floor(a)
return s+0}throw A.l(A.am(""+a+".toInt()"))},
hc(a){var s,r
if(a>=0){if(a<=2147483647){s=a|0
return a===s?s:s+1}}else if(a>=-2147483648)return a|0
r=Math.ceil(a)
if(isFinite(r))return r
throw A.l(A.am(""+a+".ceil()"))},
bP(a){var s,r
if(a>=0){if(a<=2147483647)return a|0}else if(a>=-2147483648){s=a|0
return a===s?s:s-1}r=Math.floor(a)
if(isFinite(r))return r
throw A.l(A.am(""+a+".floor()"))},
al(a){if(a>0){if(a!==1/0)return Math.round(a)}else if(a>-1/0)return 0-Math.round(0-a)
throw A.l(A.am(""+a+".round()"))},
aY(a){if(a<0)return-Math.round(-a)
else return Math.round(a)},
aq(a,b,c){if(B.e.a5(b,c)>0)throw A.l(A.eS(b))
if(this.a5(a,b)<0)return b
if(this.a5(a,c)>0)return c
return a},
an(a,b){var s
if(b>20)throw A.l(A.ap(b,0,20,"fractionDigits",null))
s=a.toFixed(b)
if(a===0&&this.gds(a))return"-"+s
return s},
n(a){if(a===0&&1/a<0)return"-0.0"
else return""+a},
gM(a){var s,r,q,p,o=a|0
if(a===o)return o&536870911
s=Math.abs(a)
r=Math.log(s)/0.6931471805599453|0
q=Math.pow(2,r)
p=s<1?s/q:q/s
return((p*9007199254740992|0)+(p*3542243181176521|0))*599197+r*1259&536870911},
ao(a,b){var s=a%b
if(s===0)return 0
if(s>0)return s
if(b<0)return s-b
else return s+b},
io(a,b){if((a|0)===a)if(b>=1||b<-1)return a/b|0
return this.fT(a,b)},
ai(a,b){return(a|0)===a?a/b|0:this.fT(a,b)},
fT(a,b){var s=a/b
if(s>=-2147483648&&s<=2147483647)return s|0
if(s>0){if(s!==1/0)return Math.floor(s)}else if(s>-1/0)return Math.ceil(s)
throw A.l(A.am("Result of truncating division is "+A.a(s)+": "+A.a(a)+" ~/ "+b))},
cd(a,b){var s
if(a>0)s=this.fQ(a,b)
else{s=b>31?31:b
s=a>>s>>>0}return s},
jg(a,b){if(0>b)throw A.l(A.eS(b))
return this.fQ(a,b)},
fQ(a,b){return b>31?0:a>>>b},
gab(a){return A.bi(t.n)},
$iax:1,
$iJ:1,
$iaa:1}
J.fg.prototype={
gab(a){return A.bi(t.S)},
$iaj:1,
$id:1}
J.io.prototype={
gab(a){return A.bi(t.W)},
$iaj:1}
J.cw.prototype={
d7(a,b,c){var s=b.length
if(c>s)throw A.l(A.ap(c,0,s,null,null))
return new A.jU(b,a,c)},
bf(a,b){return this.d7(a,b,0)},
bD(a,b,c){var s,r,q,p,o=null
if(c<0||c>b.length)throw A.l(A.ap(c,0,b.length,o,o))
s=a.length
r=b.length
if(c+s>r)return o
for(q=0;q<s;++q){p=c+q
if(!(p>=0&&p<r))return A.i(b,p)
if(b.charCodeAt(p)!==a.charCodeAt(q))return o}return new A.er(c,a)},
aG(a,b){var s=b.length,r=a.length
if(s>r)return!1
return b===this.N(a,r-s)},
W(a,b,c){A.Fq(0,0,a.length,"startIndex")
return A.kc(a,b,c,0)},
aC(a,b){var s
if(typeof b=="string")return A.c(a.split(b),t.s)
else{if(b instanceof A.c5){s=b.e
s=!(s==null?b.e=b.iJ():s)}else s=!1
if(s)return A.c(a.split(b.b),t.s)
else return this.iP(a,b)}},
bn(a,b,c,d){var s=A.cD(b,c,a.length)
return A.EE(a,b,s,d)},
iP(a,b){var s,r,q,p,o,n,m=A.c([],t.s)
for(s=J.DD(b,a),s=s.gD(s),r=0,q=1;s.m();){p=s.gp()
o=p.gK()
n=p.gJ()
q=n-o
if(q===0&&r===o)continue
B.b.t(m,this.A(a,r,o))
r=n}if(r<a.length||q>0)B.b.t(m,this.N(a,r))
return m},
a1(a,b,c){var s
t.m4.a(b)
if(c<0||c>a.length)throw A.l(A.ap(c,0,a.length,null,null))
if(typeof b=="string"){s=c+b.length
if(s>a.length)return!1
return b===a.substring(c,s)}return J.EQ(b,a,c)!=null},
E(a,b){return this.a1(a,b,0)},
A(a,b,c){A.dU(c)
return a.substring(b,A.cD(b,c,a.length))},
N(a,b){return this.A(a,b,null)},
v(a){var s,r,q,p=a.trim(),o=p.length
if(o===0)return p
if(0>=o)return A.i(p,0)
if(p.charCodeAt(0)===133){s=J.Fa(p,1)
if(s===o)return""}else s=0
r=o-1
if(!(r>=0))return A.i(p,r)
q=p.charCodeAt(r)===133?J.Fb(p,r):o
if(s===0&&q===o)return p
return p.substring(s,q)},
bo(a){var s=a.trimStart(),r=s.length
if(r===0)return s
if(0>=r)return A.i(s,0)
if(s.charCodeAt(0)!==133)return s
return s.substring(J.Fa(s,1))},
kT(a){var s,r=a.trimEnd(),q=r.length
if(q===0)return r
s=q-1
if(!(s>=0))return A.i(r,s)
if(r.charCodeAt(s)!==133)return r
return r.substring(0,J.Fb(r,s))},
b_(a,b){var s,r
if(0>=b)return""
if(b===1||a.length===0)return a
if(b!==b>>>0)throw A.l(B.b4)
for(s=a,r="";;){if((b&1)===1)r=s+r
b=b>>>1
if(b===0)break
s+=s}return r},
bm(a,b,c){var s=b-a.length
if(s<=0)return a
return this.b_(c,s)+a},
kC(a,b){var s=b-a.length
if(s<=0)return a
return a+this.b_(" ",s)},
b4(a,b,c){var s,r,q,p
if(c<0||c>a.length)throw A.l(A.ap(c,0,a.length,null,null))
if(typeof b=="string")return a.indexOf(b,c)
if(b instanceof A.c5){s=b.e6(a,c)
return s==null?-1:s.b.index}for(r=a.length,q=J.hG(b),p=c;p<=r;++p)if(q.bD(b,a,p)!=null)return p
return-1},
au(a,b){return this.b4(a,b,0)},
dw(a,b,c){var s,r
if(c==null)c=a.length
else if(c<0||c>a.length)throw A.l(A.ap(c,0,a.length,null,null))
s=b.length
r=a.length
if(c+s>r)c=r-s
return a.lastIndexOf(b,c)},
cv(a,b){return this.dw(a,b,null)},
q(a,b){return A.My(a,b,0)},
a5(a,b){var s
A.n(b)
if(a===b)s=0
else s=a<b?-1:1
return s},
n(a){return a},
gM(a){var s,r,q
for(s=a.length,r=0,q=0;q<s;++q){r=r+a.charCodeAt(q)&536870911
r=r+((r&524287)<<10)&536870911
r^=r>>6}r=r+((r&67108863)<<3)&536870911
r^=r>>11
return r+((r&16383)<<15)&536870911},
gab(a){return A.bi(t.N)},
gl(a){return a.length},
$iaU:1,
$iaj:1,
$iax:1,
$iej:1,
$ib:1}
A.d6.prototype={
gD(a){return new A.f4(J.Y(this.gaQ()),A.z(this).i("f4<1,2>"))},
gl(a){return J.aq(this.gaQ())},
gL(a){return J.cU(this.gaQ())},
gX(a){return J.cn(this.gaQ())},
aB(a,b){var s=A.z(this)
return A.lZ(J.f_(this.gaQ(),b),s.c,s.y[1])},
aS(a,b){var s=A.z(this)
return A.lZ(J.DH(this.gaQ(),b),s.c,s.y[1])},
a0(a,b){return A.z(this).y[1].a(J.hN(this.gaQ(),b))},
gC(a){return A.z(this).y[1].a(J.kh(this.gaQ()))},
q(a,b){return J.DE(this.gaQ(),b)},
n(a){return J.bo(this.gaQ())}}
A.f4.prototype={
m(){return this.a.m()},
gp(){return this.$ti.y[1].a(this.a.gp())},
$ia4:1}
A.di.prototype={
gaQ(){return this.a}}
A.fX.prototype={$iN:1}
A.fU.prototype={
h(a,b){return this.$ti.y[1].a(J.a1(this.a,A.I(b)))},
j(a,b,c){var s=this.$ti
J.aO(this.a,b,s.c.a(s.y[1].a(c)))},
sl(a,b){J.HA(this.a,b)},
t(a,b){var s=this.$ti
J.eZ(this.a,s.c.a(s.y[1].a(b)))},
aI(a,b){var s
this.$ti.i("d(2,2)?").a(b)
s=b==null?null:new A.os(this,b)
J.ER(this.a,s)},
$iN:1,
$iE:1}
A.os.prototype={
$2(a,b){var s=this.a.$ti,r=s.c
r.a(a)
r.a(b)
s=s.y[1]
return this.b.$2(s.a(a),s.a(b))},
$S(){return this.a.$ti.i("d(1,1)")}}
A.cp.prototype={
ci(a,b){return new A.cp(this.a,this.$ti.i("@<1>").F(b).i("cp<1,2>"))},
gaQ(){return this.a}}
A.dj.prototype={
H(a,b,c){return new A.dj(this.a,this.$ti.i("@<1,2>").F(b).F(c).i("dj<1,2,3,4>"))},
V(a){return this.a.V(a)},
h(a,b){return this.$ti.i("4?").a(this.a.h(0,b))},
U(a,b){return this.$ti.i("4?").a(this.a.U(0,b))},
ah(a,b){this.a.ah(0,new A.m0(this,this.$ti.i("~(3,4)").a(b)))},
ga6(){var s=this.$ti
return A.lZ(this.a.ga6(),s.c,s.y[2])},
gl(a){var s=this.a
return s.gl(s)},
gL(a){var s=this.a
return s.gL(s)},
gX(a){var s=this.a
return s.gX(s)},
gae(){return this.a.gae().aW(0,new A.m_(this),this.$ti.i("V<3,4>"))}}
A.m0.prototype={
$2(a,b){var s=this.a.$ti
s.c.a(a)
s.y[1].a(b)
this.b.$2(s.y[2].a(a),s.y[3].a(b))},
$S(){return this.a.$ti.i("~(1,2)")}}
A.m_.prototype={
$1(a){var s=this.a.$ti
s.i("V<1,2>").a(a)
return new A.V(s.y[2].a(a.a),s.y[3].a(a.b),s.i("V<3,4>"))},
$S(){return this.a.$ti.i("V<3,4>(V<1,2>)")}}
A.cZ.prototype={
n(a){return"LateInitializationError: "+this.a}}
A.bP.prototype={
gl(a){return this.a.length},
h(a,b){var s
A.I(b)
s=this.a
if(!(b>=0&&b<s.length))return A.i(s,b)
return s.charCodeAt(b)}}
A.De.prototype={
$0(){return A.mj(null,t.H)},
$S:1}
A.ni.prototype={}
A.N.prototype={}
A.Q.prototype={
gD(a){var s=this
return new A.S(s,s.gl(s),A.z(s).i("S<Q.E>"))},
gL(a){return this.gl(this)===0},
gC(a){if(this.gl(this)===0)throw A.l(A.af())
return this.a0(0,0)},
q(a,b){var s,r=this,q=r.gl(r)
for(s=0;s<q;++s){if(J.j(r.a0(0,s),b))return!0
if(q!==r.gl(r))throw A.l(A.ar(r))}return!1},
k8(a,b){var s,r,q,p=this
A.z(p).i("A(Q.E)").a(b)
s=p.gl(p)
for(r=0;r<s;++r){q=p.a0(0,r)
if(b.$1(q))return q
if(s!==p.gl(p))throw A.l(A.ar(p))}throw A.l(A.af())},
B(a,b){var s,r,q,p=this,o=p.gl(p)
if(b.length!==0){if(o===0)return""
s=A.a(p.a0(0,0))
if(o!==p.gl(p))throw A.l(A.ar(p))
for(r=s,q=1;q<o;++q){r=r+b+A.a(p.a0(0,q))
if(o!==p.gl(p))throw A.l(A.ar(p))}return r.charCodeAt(0)==0?r:r}else{for(q=0,r="";q<o;++q){r+=A.a(p.a0(0,q))
if(o!==p.gl(p))throw A.l(A.ar(p))}return r.charCodeAt(0)==0?r:r}},
dt(a){return this.B(0,"")},
aW(a,b,c){var s=A.z(this)
return new A.U(this,s.F(c).i("1(Q.E)").a(b),s.i("@<Q.E>").F(c).i("U<1,2>"))},
bT(a,b){var s,r,q,p=this
A.z(p).i("Q.E(Q.E,Q.E)").a(b)
s=p.gl(p)
if(s===0)throw A.l(A.af())
r=p.a0(0,0)
for(q=1;q<s;++q){r=b.$2(r,p.a0(0,q))
if(s!==p.gl(p))throw A.l(A.ar(p))}return r},
az(a,b,c,d){var s,r,q,p=this
d.a(b)
A.z(p).F(d).i("1(1,Q.E)").a(c)
s=p.gl(p)
for(r=b,q=0;q<s;++q){r=c.$2(r,p.a0(0,q))
if(s!==p.gl(p))throw A.l(A.ar(p))}return r},
aB(a,b){return A.ah(this,b,null,A.z(this).i("Q.E"))},
aS(a,b){return A.ah(this,0,A.aF(b,"count",t.S),A.z(this).i("Q.E"))},
aZ(a,b){var s=A.z(this).i("Q.E")
if(b)s=A.R(this,s)
else{s=A.R(this,s)
s.$flags=1
s=s}return s}}
A.dD.prototype={
is(a,b,c,d){var s,r=this.b
A.aE(r,"start")
s=this.c
if(s!=null){A.aE(s,"end")
if(r>s)throw A.l(A.ap(r,0,s,"start",null))}},
giQ(){var s=J.aq(this.a),r=this.c
if(r==null||r>s)return s
return r},
gji(){var s=J.aq(this.a),r=this.b
if(r>s)return s
return r},
gl(a){var s,r=J.aq(this.a),q=this.b
if(q>=r)return 0
s=this.c
if(s==null||s>=r)return r-q
return s-q},
a0(a,b){var s=this,r=s.gji()+b
if(b<0||r>=s.giQ())throw A.l(A.mI(b,s.gl(0),s,"index"))
return J.hN(s.a,r)},
aB(a,b){var s,r,q=this
A.aE(b,"count")
s=q.b+b
r=q.c
if(r!=null&&s>=r)return new A.ds(q.$ti.i("ds<1>"))
return A.ah(q.a,s,r,q.$ti.c)},
aS(a,b){var s,r,q,p=this
A.aE(b,"count")
s=p.c
r=p.b
q=r+b
if(s==null)return A.ah(p.a,r,q,p.$ti.c)
else{if(s<q)return p
return A.ah(p.a,r,q,p.$ti.c)}},
aZ(a,b){var s,r,q,p=this,o=p.b,n=p.a,m=J.ad(n),l=m.gl(n),k=p.c
if(k!=null&&k<l)l=k
s=l-o
if(s<=0){n=p.$ti.c
return b?J.mN(0,n):J.mM(0,n)}r=A.bc(s,m.a0(n,o),b,p.$ti.c)
for(q=1;q<s;++q){B.b.j(r,q,m.a0(n,o+q))
if(m.gl(n)<l)throw A.l(A.ar(p))}return r},
b8(a){return this.aZ(0,!0)}}
A.S.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s,r=this,q=r.a,p=J.ad(q),o=p.gl(q)
if(r.b!==o)throw A.l(A.ar(q))
s=r.c
if(s>=o){r.d=null
return!1}r.d=p.a0(q,s);++r.c
return!0},
$ia4:1}
A.bV.prototype={
gD(a){return new A.fr(J.Y(this.a),this.b,A.z(this).i("fr<1,2>"))},
gl(a){return J.aq(this.a)},
gL(a){return J.cU(this.a)},
gC(a){return this.b.$1(J.kh(this.a))},
a0(a,b){return this.b.$1(J.hN(this.a,b))}}
A.dr.prototype={$iN:1}
A.fr.prototype={
m(){var s=this,r=s.b
if(r.m()){s.a=s.c.$1(r.gp())
return!0}s.a=null
return!1},
gp(){var s=this.a
return s==null?this.$ti.y[1].a(s):s},
$ia4:1}
A.U.prototype={
gl(a){return J.aq(this.a)},
a0(a,b){return this.b.$1(J.hN(this.a,b))}}
A.y.prototype={
gD(a){return new A.cN(J.Y(this.a),this.b,this.$ti.i("cN<1>"))},
aW(a,b,c){var s=this.$ti
return new A.bV(this,s.F(c).i("1(2)").a(b),s.i("@<1>").F(c).i("bV<1,2>"))}}
A.cN.prototype={
m(){var s,r
for(s=this.a,r=this.b;s.m();)if(r.$1(s.gp()))return!0
return!1},
gp(){return this.a.gp()},
$ia4:1}
A.dt.prototype={
gD(a){return new A.fe(J.Y(this.a),this.b,B.al,this.$ti.i("fe<1,2>"))}}
A.fe.prototype={
gp(){var s=this.d
return s==null?this.$ti.y[1].a(s):s},
m(){var s,r,q=this,p=q.c
if(p==null)return!1
for(s=q.a,r=q.b;!p.m();){q.d=null
if(s.m()){q.c=null
p=J.Y(r.$1(s.gp()))
q.c=p}else return!1}q.d=q.c.gp()
return!0},
$ia4:1}
A.dE.prototype={
gD(a){var s=this.a
return new A.dF(s.gD(s),this.b,A.z(this).i("dF<1>"))}}
A.fb.prototype={
gl(a){var s=this.a,r=s.gl(s)
s=this.b
if(r>s)return s
return r},
$iN:1}
A.dF.prototype={
m(){if(--this.b>=0)return this.a.m()
this.b=-1
return!1},
gp(){if(this.b<0){this.$ti.c.a(null)
return null}return this.a.gp()},
$ia4:1}
A.cG.prototype={
aB(a,b){A.cV(b,"count",t.S)
A.aE(b,"count")
return new A.cG(this.a,this.b+b,A.z(this).i("cG<1>"))},
gD(a){var s=this.a
return new A.fH(s.gD(s),this.b,A.z(this).i("fH<1>"))}}
A.e6.prototype={
gl(a){var s=this.a,r=s.gl(s)-this.b
if(r>=0)return r
return 0},
aB(a,b){A.cV(b,"count",t.S)
A.aE(b,"count")
return new A.e6(this.a,this.b+b,this.$ti)},
$iN:1}
A.fH.prototype={
m(){var s,r
for(s=this.a,r=0;r<this.b;++r)s.m()
this.b=0
return s.m()},
gp(){return this.a.gp()},
$ia4:1}
A.ds.prototype={
gD(a){return B.al},
gL(a){return!0},
gl(a){return 0},
gC(a){throw A.l(A.af())},
a0(a,b){throw A.l(A.ap(b,0,0,"index",null))},
q(a,b){return!1},
aW(a,b,c){this.$ti.F(c).i("1(2)").a(b)
return new A.ds(c.i("ds<0>"))},
aB(a,b){A.aE(b,"count")
return this},
aS(a,b){A.aE(b,"count")
return this},
aZ(a,b){var s=this.$ti.c
return b?J.mN(0,s):J.mM(0,s)}}
A.fc.prototype={
m(){return!1},
gp(){throw A.l(A.af())},
$ia4:1}
A.fP.prototype={
gD(a){return new A.fQ(J.Y(this.a),this.$ti.i("fQ<1>"))}}
A.fQ.prototype={
m(){var s,r
for(s=this.a,r=this.$ti.c;s.m();)if(r.b(s.gp()))return!0
return!1},
gp(){return this.$ti.c.a(this.a.gp())},
$ia4:1}
A.dx.prototype={
ge7(){var s,r,q,p
for(s=this.a,r=s.length,q=0;q<r;++q){p=s[q]
if(p!=null)return p}return null},
gL(a){return this.ge7()==null},
gX(a){return this.ge7()!=null},
gC(a){var s=this.ge7()
return s==null?A.X(A.af()):s},
gD(a){var s=this.a
return new A.fx(new J.bq(s,s.length,A.D(s).i("bq<1>")),this.$ti.i("fx<1>"))}}
A.fx.prototype={
m(){var s,r,q
this.b=null
for(s=this.a,r=s.$ti.c;s.m();){q=s.d
if(q==null)q=r.a(q)
if(q!=null){this.b=q
return!0}}return!1},
gp(){var s=this.b
return s==null?A.X(A.af()):s},
$ia4:1}
A.bS.prototype={
gl(a){return J.aq(this.a)},
gL(a){return J.cU(this.a)},
gX(a){return J.cn(this.a)},
gC(a){return new A.C(this.b,J.kh(this.a))},
a0(a,b){return new A.C(b+this.b,J.hN(this.a,b))},
q(a,b){return!1},
aS(a,b){A.cV(b,"count",t.S)
A.aE(b,"count")
return new A.bS(J.DH(this.a,b),this.b,A.z(this).i("bS<1>"))},
aB(a,b){A.cV(b,"count",t.S)
A.aE(b,"count")
return new A.bS(J.f_(this.a,b),b+this.b,A.z(this).i("bS<1>"))},
gD(a){return new A.a6(J.Y(this.a),this.b,A.z(this).i("a6<1>"))}}
A.dq.prototype={
q(a,b){return!1},
aS(a,b){A.cV(b,"count",t.S)
A.aE(b,"count")
return new A.dq(J.DH(this.a,b),this.b,this.$ti)},
aB(a,b){A.cV(b,"count",t.S)
A.aE(b,"count")
return new A.dq(J.f_(this.a,b),this.b+b,this.$ti)},
$iN:1}
A.a6.prototype={
m(){if(++this.c>=0&&this.a.m())return!0
this.c=-2
return!1},
gp(){var s=this.c
return s>=0?new A.C(this.b+s,this.a.gp()):A.X(A.af())},
$ia4:1}
A.at.prototype={
sl(a,b){throw A.l(A.am("Cannot change the length of a fixed-length list"))},
t(a,b){A.aL(a).i("at.E").a(b)
throw A.l(A.am("Cannot add to a fixed-length list"))}}
A.cb.prototype={
j(a,b,c){A.z(this).i("cb.E").a(c)
throw A.l(A.am("Cannot modify an unmodifiable list"))},
sl(a,b){throw A.l(A.am("Cannot change the length of an unmodifiable list"))},
t(a,b){A.z(this).i("cb.E").a(b)
throw A.l(A.am("Cannot add to an unmodifiable list"))},
aI(a,b){A.z(this).i("d(cb.E,cb.E)?").a(b)
throw A.l(A.am("Cannot modify an unmodifiable list"))}}
A.eu.prototype={}
A.cE.prototype={
gl(a){return J.aq(this.a)},
a0(a,b){var s=this.a,r=J.ad(s)
return r.a0(s,r.gl(s)-1-b)}}
A.fL.prototype={
gM(a){var s=this._hashCode
if(s!=null)return s
s=664597*B.a.gM(this.a)&536870911
this._hashCode=s
return s},
n(a){return'Symbol("'+A.ID(this)+'")'},
P(a,b){if(b==null)return!1
return b instanceof A.fL&&this.a===b.a}}
A.hD.prototype={}
A.C.prototype={$r:"+(1,2)",$s:1}
A.av.prototype={$r:"+(1,2,3)",$s:3}
A.eI.prototype={$r:"+cursor,n,text(1,2,3)",$s:4}
A.eJ.prototype={$r:"+text,values,why(1,2,3)",$s:5}
A.cf.prototype={$r:"+(1,2,3,4)",$s:6}
A.eK.prototype={$r:"+cursor,item,name,text(1,2,3,4)",$s:7}
A.cg.prototype={$r:"+file,how,key,values(1,2,3,4)",$s:8}
A.d9.prototype={$r:"+header,name,range,sheet(1,2,3,4)",$s:9}
A.hk.prototype={$r:"+item,name,text,why(1,2,3,4)",$s:10}
A.e4.prototype={
H(a,b,c){var s=A.z(this)
return A.Fg(this,s.c,s.y[1],b,c)},
gL(a){return this.gl(this)===0},
gX(a){return this.gl(this)!==0},
n(a){return A.mY(this)},
U(a,b){A.HX()},
gae(){return new A.ch(this.k0(),A.z(this).i("ch<V<1,2>>"))},
k0(){var s=this
return function(){var r=0,q=1,p=[],o,n,m,l,k
return function $async$gae(a,b,c){if(b===1){p.push(c)
r=q}for(;;)switch(r){case 0:o=s.ga6(),o=o.gD(o),n=A.z(s),m=n.y[1],n=n.i("V<1,2>")
case 2:if(!o.m()){r=3
break}l=o.gp()
k=s.h(0,l)
r=4
return a.b=new A.V(l,k==null?m.a(k):k,n),1
case 4:r=2
break
case 3:return 0
case 1:return a.c=p.at(-1),3}}}},
$iB:1}
A.a9.prototype={
gl(a){return this.b.length},
gfz(){var s=this.$keys
if(s==null){s=Object.keys(this.a)
this.$keys=s}return s},
V(a){if(typeof a!="string")return!1
if("__proto__"===a)return!1
return this.a.hasOwnProperty(a)},
h(a,b){if(!this.V(b))return null
return this.b[this.a[b]]},
ah(a,b){var s,r,q,p
this.$ti.i("~(1,2)").a(b)
s=this.gfz()
r=this.b
for(q=s.length,p=0;p<q;++p)b.$2(s[p],r[p])},
ga6(){return new A.h7(this.gfz(),this.$ti.i("h7<1>"))}}
A.h7.prototype={
gl(a){return this.a.length},
gL(a){return 0===this.a.length},
gX(a){return 0!==this.a.length},
gD(a){var s=this.a
return new A.dP(s,s.length,this.$ti.i("dP<1>"))}}
A.dP.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s=this,r=s.c
if(r>=s.b){s.d=null
return!1}s.d=s.a[r]
s.c=r+1
return!0},
$ia4:1}
A.cs.prototype={
c6(){var s=this,r=s.$map
if(r==null){r=new A.fj(s.$ti.i("fj<1,2>"))
A.GJ(s.a,r)
s.$map=r}return r},
V(a){return this.c6().V(a)},
h(a,b){return this.c6().h(0,b)},
ah(a,b){this.$ti.i("~(1,2)").a(b)
this.c6().ah(0,b)},
ga6(){var s=this.c6()
return new A.bb(s,A.z(s).i("bb<1>"))},
gl(a){return this.c6().a}}
A.f8.prototype={
t(a,b){A.z(this).c.a(b)
A.HY()}}
A.e5.prototype={
gl(a){return this.b},
gL(a){return this.b===0},
gX(a){return this.b!==0},
gD(a){var s,r=this,q=r.$keys
if(q==null){q=Object.keys(r.a)
r.$keys=q}s=q
return new A.dP(s,s.length,r.$ti.i("dP<1>"))},
q(a,b){if(typeof b!="string")return!1
if("__proto__"===b)return!1
return this.a.hasOwnProperty(b)}}
A.ij.prototype={
P(a,b){if(b==null)return!1
return b instanceof A.cv&&this.a.P(0,b.a)&&A.Eu(this)===A.Eu(b)},
gM(a){return A.cA(this.a,A.Eu(this),B.o,B.o)},
n(a){var s=B.b.B([A.bi(this.$ti.c)],", ")
return this.a.n(0)+" with "+("<"+s+">")}}
A.cv.prototype={
$2(a,b){return this.a.$1$2(a,b,this.$ti.y[0])},
$S(){return A.Mk(A.k5(this.a),this.$ti)}}
A.nb.prototype={
$0(){return B.f.bP(1000*this.a.now())},
$S:17}
A.fE.prototype={}
A.ns.prototype={
aX(a){var s,r,q=this,p=new RegExp(q.a).exec(a)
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
A.fy.prototype={
n(a){return"Null check operator used on a null value"}}
A.ip.prototype={
n(a){var s,r=this,q="NoSuchMethodError: method not found: '",p=r.b
if(p==null)return"NoSuchMethodError: "+r.a
s=r.c
if(s==null)return q+p+"' ("+r.a+")"
return q+p+"' on '"+s+"' ("+r.a+")"}}
A.j8.prototype={
n(a){var s=this.a
return s.length===0?"Error":"Error: "+s}}
A.iF.prototype={
n(a){return"Throw of null ('"+(this.a===null?"null":"undefined")+"' from JavaScript)"},
$iaP:1}
A.fd.prototype={}
A.ho.prototype={
n(a){var s,r=this.b
if(r!=null)return r
r=this.a
s=r!==null&&typeof r==="object"?r.stack:null
return this.b=s==null?"":s},
$ibl:1}
A.b9.prototype={
n(a){var s=this.constructor,r=s==null?null:s.name
return"Closure '"+A.H0(r==null?"unknown":r)+"'"},
gab(a){var s=A.k5(this)
return A.bi(s==null?A.aL(this):s)},
$icr:1,
gl2(){return this},
$C:"$1",
$R:1,
$D:null}
A.i0.prototype={$C:"$0",$R:0}
A.i1.prototype={$C:"$2",$R:2}
A.j5.prototype={}
A.j_.prototype={
n(a){var s=this.$static_name
if(s==null)return"Closure of unknown static method"
return"Closure '"+A.H0(s)+"'"}}
A.e1.prototype={
P(a,b){if(b==null)return!1
if(this===b)return!0
if(!(b instanceof A.e1))return!1
return this.$_target===b.$_target&&this.a===b.a},
gM(a){return(A.dd(this.a)^A.ek(this.$_target))>>>0},
n(a){return"Closure '"+this.$_name+"' of "+("Instance of '"+A.iL(this.a)+"'")}}
A.iQ.prototype={
n(a){return"RuntimeError: "+this.a}}
A.bk.prototype={
gl(a){return this.a},
gL(a){return this.a===0},
gX(a){return this.a!==0},
ga6(){return new A.bb(this,A.z(this).i("bb<1>"))},
gae(){return new A.aG(this,A.z(this).i("aG<1,2>"))},
V(a){var s,r
if(typeof a=="string"){s=this.b
if(s==null)return!1
return s[a]!=null}else if(typeof a=="number"&&(a&0x3fffffff)===a){r=this.c
if(r==null)return!1
return r[a]!=null}else return this.hm(a)},
hm(a){var s=this.d
if(s==null)return!1
return this.bA(this.ft(s,a),a)>=0},
u(a,b){A.z(this).i("B<1,2>").a(b).ah(0,new A.mP(this))},
h(a,b){var s,r,q,p,o=null
if(typeof b=="string"){s=this.b
if(s==null)return o
r=s[b]
q=r==null?o:r.b
return q}else if(typeof b=="number"&&(b&0x3fffffff)===b){p=this.c
if(p==null)return o
r=p[b]
q=r==null?o:r.b
return q}else return this.hn(b)},
hn(a){var s,r,q=this.d
if(q==null)return null
s=this.ft(q,a)
r=this.bA(s,a)
if(r<0)return null
return s[r].b},
j(a,b,c){var s,r,q=this,p=A.z(q)
p.c.a(b)
p.y[1].a(c)
if(typeof b=="string"){s=q.b
q.f6(s==null?q.b=q.ea():s,b,c)}else if(typeof b=="number"&&(b&0x3fffffff)===b){r=q.c
q.f6(r==null?q.c=q.ea():r,b,c)}else q.hp(b,c)},
hp(a,b){var s,r,q,p,o=this,n=A.z(o)
n.c.a(a)
n.y[1].a(b)
s=o.d
if(s==null)s=o.d=o.ea()
r=o.bR(a)
q=s[r]
if(q==null)s[r]=[o.eb(a,b)]
else{p=o.bA(q,a)
if(p>=0)q[p].b=b
else q.push(o.eb(a,b))}},
hw(a,b){var s,r,q=this,p=A.z(q)
p.c.a(a)
p.i("2()").a(b)
if(q.V(a)){s=q.h(0,a)
return s==null?p.y[1].a(s):s}r=b.$0()
q.j(0,a,r)
return r},
U(a,b){var s=this
if(typeof b=="string")return s.fJ(s.b,b)
else if(typeof b=="number"&&(b&0x3fffffff)===b)return s.fJ(s.c,b)
else return s.ho(b)},
ho(a){var s,r,q,p,o=this,n=o.d
if(n==null)return null
s=o.bR(a)
r=n[s]
q=o.bA(r,a)
if(q<0)return null
p=r.splice(q,1)[0]
o.fZ(p)
if(r.length===0)delete n[s]
return p.b},
aa(a){var s=this
if(s.a>0){s.b=s.c=s.d=s.e=s.f=null
s.a=0
s.e9()}},
ah(a,b){var s,r,q=this
A.z(q).i("~(1,2)").a(b)
s=q.e
r=q.r
while(s!=null){b.$2(s.a,s.b)
if(r!==q.r)throw A.l(A.ar(q))
s=s.c}},
f6(a,b,c){var s,r=A.z(this)
r.c.a(b)
r.y[1].a(c)
s=a[b]
if(s==null)a[b]=this.eb(b,c)
else s.b=c},
fJ(a,b){var s
if(a==null)return null
s=a[b]
if(s==null)return null
this.fZ(s)
delete a[b]
return s.b},
e9(){this.r=this.r+1&1073741823},
eb(a,b){var s=this,r=A.z(s),q=new A.mU(r.c.a(a),r.y[1].a(b))
if(s.e==null)s.e=s.f=q
else{r=s.f
r.toString
q.d=r
s.f=r.c=q}++s.a
s.e9()
return q},
fZ(a){var s=this,r=a.d,q=a.c
if(r==null)s.e=q
else r.c=q
if(q==null)s.f=r
else q.d=r;--s.a
s.e9()},
bR(a){return J.b5(a)&1073741823},
ft(a,b){return a[this.bR(b)]},
bA(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r].a,b))return r
return-1},
n(a){return A.mY(this)},
ea(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
$iiu:1}
A.mP.prototype={
$2(a,b){var s=this.a,r=A.z(s)
s.j(0,r.c.a(a),r.y[1].a(b))},
$S(){return A.z(this.a).i("~(1,2)")}}
A.mU.prototype={}
A.bb.prototype={
gl(a){return this.a.a},
gL(a){return this.a.a===0},
gD(a){var s=this.a
return new A.fo(s,s.r,s.e,this.$ti.i("fo<1>"))},
q(a,b){return this.a.V(b)}}
A.fo.prototype={
gp(){return this.d},
m(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.l(A.ar(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=s.a
r.c=s.c
return!0}},
$ia4:1}
A.bU.prototype={
gl(a){return this.a.a},
gL(a){return this.a.a===0},
gD(a){var s=this.a
return new A.bT(s,s.r,s.e,this.$ti.i("bT<1>"))}}
A.bT.prototype={
gp(){return this.d},
m(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.l(A.ar(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=s.b
r.c=s.c
return!0}},
$ia4:1}
A.aG.prototype={
gl(a){return this.a.a},
gL(a){return this.a.a===0},
gD(a){var s=this.a
return new A.fn(s,s.r,s.e,this.$ti.i("fn<1,2>"))}}
A.fn.prototype={
gp(){var s=this.d
s.toString
return s},
m(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.l(A.ar(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=new A.V(s.a,s.b,r.$ti.i("V<1,2>"))
r.c=s.c
return!0}},
$ia4:1}
A.fk.prototype={
bR(a){return A.dd(a)&1073741823},
bA(a,b){var s,r,q
if(a==null)return-1
s=a.length
for(r=0;r<s;++r){q=a[r].a
if(q==null?b==null:q===b)return r}return-1}}
A.fj.prototype={
bR(a){return A.LU(a)&1073741823},
bA(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r].a,b))return r
return-1}}
A.D7.prototype={
$1(a){return this.a(a)},
$S:68}
A.D8.prototype={
$2(a,b){return this.a(a,b)},
$S:99}
A.D9.prototype={
$1(a){return this.a(A.n(a))},
$S:111}
A.aT.prototype={
gab(a){return A.bi(this.fu())},
fu(){return A.M5(this.$r,this.cX())},
n(a){return this.fY(!1)},
fY(a){var s,r,q,p,o,n=this.iT(),m=this.cX(),l=(a?"Record ":"")+"("
for(s=n.length,r="",q=0;q<s;++q,r=", "){l+=r
p=n[q]
if(typeof p=="string")l=l+p+": "
if(!(q<m.length))return A.i(m,q)
o=m[q]
l=a?l+A.Fn(o):l+A.a(o)}l+=")"
return l.charCodeAt(0)==0?l:l},
iT(){var s,r=this.$s
while($.AG.length<=r)B.b.t($.AG,null)
s=$.AG[r]
if(s==null){s=this.iI()
B.b.j($.AG,r,s)}return s},
iI(){var s,r,q,p=this.$r,o=p.indexOf("("),n=p.substring(1,o),m=p.substring(o),l=m==="()"?0:m.replace(/[^,]/g,"").length+1,k=A.c(new Array(l),t.J)
for(s=0;s<l;++s)k[s]=s
if(n!==""){r=n.split(",")
s=r.length
for(q=l;s>0;){--q;--s
B.b.j(k,q,r[s])}}return A.Ff(k,t.K)}}
A.eH.prototype={
cX(){return[this.a,this.b]},
P(a,b){if(b==null)return!1
return b instanceof A.eH&&this.$s===b.$s&&J.j(this.a,b.a)&&J.j(this.b,b.b)},
gM(a){return A.cA(this.$s,this.a,this.b,B.o)}}
A.d8.prototype={
cX(){return[this.a,this.b,this.c]},
P(a,b){var s=this
if(b==null)return!1
return b instanceof A.d8&&s.$s===b.$s&&J.j(s.a,b.a)&&J.j(s.b,b.b)&&J.j(s.c,b.c)},
gM(a){var s=this
return A.cA(s.$s,s.a,s.b,s.c)}}
A.ce.prototype={
cX(){return this.a},
P(a,b){if(b==null)return!1
return b instanceof A.ce&&this.$s===b.$s&&A.K5(this.a,b.a)},
gM(a){return A.cA(this.$s,A.Fj(this.a),B.o,B.o)}}
A.c5.prototype={
n(a){return"RegExp/"+this.a+"/"+this.b.flags},
gfB(){var s=this,r=s.c
if(r!=null)return r
r=s.b
return s.c=A.DR(s.a,r.multiline,!r.ignoreCase,r.unicode,r.dotAll,"g")},
gj3(){var s=this,r=s.d
if(r!=null)return r
r=s.b
return s.d=A.DR(s.a,r.multiline,!r.ignoreCase,r.unicode,r.dotAll,"y")},
iJ(){var s,r=this.a
if(!B.a.q(r,"("))return!1
s=this.b.unicode?"u":""
return new RegExp("(?:)|"+r,s).exec("").length>1},
Y(a){var s=this.b.exec(a)
if(s==null)return null
return new A.eG(s)},
d7(a,b,c){var s=b.length
if(c>s)throw A.l(A.ap(c,0,s,null,null))
return new A.jf(this,b,c)},
bf(a,b){return this.d7(0,b,0)},
e6(a,b){var s,r=this.gfB()
if(r==null)r=A.bf(r)
r.lastIndex=b
s=r.exec(a)
if(s==null)return null
return new A.eG(s)},
iS(a,b){var s,r=this.gj3()
if(r==null)r=A.bf(r)
r.lastIndex=b
s=r.exec(a)
if(s==null)return null
return new A.eG(s)},
bD(a,b,c){if(c<0||c>b.length)throw A.l(A.ap(c,0,b.length,null,null))
return this.iS(b,c)},
$iej:1,
$iIt:1}
A.eG.prototype={
gK(){return this.b.index},
gJ(){var s=this.b
return s.index+s[0].length},
h(a,b){var s
A.I(b)
s=this.b
if(!(b>=0&&b<s.length))return A.i(s,b)
return s[b]},
$ic8:1,
$ifB:1}
A.jf.prototype={
gD(a){return new A.ev(this.a,this.b,this.c)}}
A.ev.prototype={
gp(){var s=this.d
return s==null?t.lu.a(s):s},
m(){var s,r,q,p,o,n,m=this,l=m.b
if(l==null)return!1
s=m.c
r=l.length
if(s<=r){q=m.a
p=q.e6(l,s)
if(p!=null){m.d=p
o=p.gJ()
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
$ia4:1}
A.er.prototype={
gJ(){return this.a+this.c.length},
h(a,b){A.I(b)
if(b!==0)throw A.l(A.nd(b,null))
return this.c},
$ic8:1,
gK(){return this.a}}
A.jU.prototype={
gD(a){return new A.jV(this.a,this.b,this.c)},
gC(a){var s=this.b,r=this.a.indexOf(s,this.c)
if(r>=0)return new A.er(r,s)
throw A.l(A.af())}}
A.jV.prototype={
m(){var s,r,q=this,p=q.c,o=q.b,n=o.length,m=q.a,l=m.length
if(p+n>l){q.d=null
return!1}s=m.indexOf(o,p)
if(s<0){q.c=l+1
q.d=null
return!1}r=s+n
q.d=new A.er(s,o)
q.c=r===q.c?r+1:r
return!0},
gp(){var s=this.d
s.toString
return s},
$ia4:1}
A.ot.prototype={
aw(){var s=this.b
if(s===this)throw A.l(new A.cZ("Local '' has not been initialized."))
return s},
seA(a){if(this.b!==this)throw A.l(new A.cZ("Local '' has already been initialized."))
this.b=a}}
A.d1.prototype={
gab(a){return B.d5},
h6(a,b,c){var s=new Uint8Array(a,b)
return s},
$iaj:1,
$id1:1,
$if2:1}
A.d0.prototype={$id0:1}
A.fu.prototype={
gjJ(a){if(((a.$flags|0)&2)!==0)return new A.k_(a.buffer)
else return a.buffer},
iY(a,b,c,d){var s=A.ap(b,0,c,d,null)
throw A.l(s)},
fa(a,b,c,d){if(b>>>0!==b||b>c)this.iY(a,b,c,d)},
$iay:1}
A.k_.prototype={
h6(a,b,c){var s=A.DU(this.a,b,c)
s.$flags=3
return s},
$if2:1}
A.iw.prototype={
gab(a){return B.d6},
$iaj:1,
$ilT:1}
A.aW.prototype={
gl(a){return a.length},
jf(a,b,c,d,e){var s,r,q=a.length
this.fa(a,b,q,"start")
this.fa(a,c,q,"end")
if(b>c)throw A.l(A.ap(b,0,c,null,null))
s=c-b
if(e<0)throw A.l(A.ak(e,null))
r=d.length
if(r-e<s)throw A.l(A.bm("Not enough elements"))
if(e!==0||r!==s)d=d.subarray(e,e+s)
a.set(d,b)},
$iaU:1,
$ibs:1}
A.ft.prototype={
h(a,b){A.I(b)
A.cR(b,a,a.length)
return a[b]},
j(a,b,c){A.aN(c)
a.$flags&2&&A.aC(a)
A.cR(b,a,a.length)
a[b]=c},
$iN:1,
$ip:1,
$iE:1}
A.bt.prototype={
j(a,b,c){A.I(c)
a.$flags&2&&A.aC(a)
A.cR(b,a,a.length)
a[b]=c},
br(a,b,c,d,e){t.fm.a(d)
a.$flags&2&&A.aC(a,5)
if(t.aj.b(d)){this.jf(a,b,c,d,e)
return}this.ig(a,b,c,d,e)},
cN(a,b,c,d){return this.br(a,b,c,d,0)},
$iN:1,
$ip:1,
$iE:1}
A.ix.prototype={
gab(a){return B.d7},
$iaj:1,
$img:1}
A.iy.prototype={
gab(a){return B.d8},
$iaj:1,
$imh:1}
A.iz.prototype={
gab(a){return B.d9},
h(a,b){A.I(b)
A.cR(b,a,a.length)
return a[b]},
$iaj:1,
$imJ:1}
A.iA.prototype={
gab(a){return B.da},
h(a,b){A.I(b)
A.cR(b,a,a.length)
return a[b]},
$iaj:1,
$imK:1}
A.iB.prototype={
gab(a){return B.db},
h(a,b){A.I(b)
A.cR(b,a,a.length)
return a[b]},
$iaj:1,
$imL:1}
A.iC.prototype={
gab(a){return B.df},
h(a,b){A.I(b)
A.cR(b,a,a.length)
return a[b]},
$iaj:1,
$inu:1}
A.fv.prototype={
gab(a){return B.dg},
h(a,b){A.I(b)
A.cR(b,a,a.length)
return a[b]},
b0(a,b,c){return new Uint32Array(a.subarray(b,A.Gh(b,c,a.length)))},
$iaj:1,
$inv:1}
A.fw.prototype={
gab(a){return B.dh},
gl(a){return a.length},
h(a,b){A.I(b)
A.cR(b,a,a.length)
return a[b]},
$iaj:1,
$inw:1}
A.cz.prototype={
gab(a){return B.di},
gl(a){return a.length},
h(a,b){A.I(b)
A.cR(b,a,a.length)
return a[b]},
b0(a,b,c){return new Uint8Array(a.subarray(b,A.Gh(b,c,a.length)))},
$iaj:1,
$icz:1,
$iet:1}
A.hd.prototype={}
A.he.prototype={}
A.hf.prototype={}
A.hg.prototype={}
A.bW.prototype={
i(a){return A.hy(v.typeUniverse,this,a)},
F(a){return A.G1(v.typeUniverse,this,a)}}
A.jG.prototype={}
A.ht.prototype={
n(a){return A.bh(this.a,null)},
$iIF:1}
A.jz.prototype={
n(a){return this.a}}
A.eM.prototype={$icL:1}
A.od.prototype={
$1(a){var s=this.a,r=s.a
s.a=null
r.$0()},
$S:64}
A.oc.prototype={
$1(a){var s,r
this.a.a=t.M.a(a)
s=this.b
r=this.c
s.firstChild?s.removeChild(r):s.appendChild(r)},
$S:81}
A.oe.prototype={
$0(){this.a.$0()},
$S:10}
A.of.prototype={
$0(){this.a.$0()},
$S:10}
A.hs.prototype={
iu(a,b){if(self.setTimeout!=null)this.b=self.setTimeout(A.dW(new A.Br(this,b),0),a)
else throw A.l(A.am("`setTimeout()` not found."))},
iv(a,b){if(self.setTimeout!=null)this.b=self.setInterval(A.dW(new A.Bq(this,a,Date.now(),b),0),a)
else throw A.l(A.am("Periodic timer."))},
bg(){if(self.setTimeout!=null){var s=this.b
if(s==null)return
if(this.a)self.clearTimeout(s)
else self.clearInterval(s)
this.b=null}else throw A.l(A.am("Canceling a timer."))},
$ifM:1}
A.Br.prototype={
$0(){var s=this.a
s.b=null
s.c=1
this.b.$0()},
$S:0}
A.Bq.prototype={
$0(){var s,r=this,q=r.a,p=q.c+1,o=r.b
if(o>0){s=Date.now()-r.c
if(s>(p+1)*o)p=B.e.io(s,o)}q.c=p
r.d.$1(q)},
$S:10}
A.fR.prototype={
aR(a){var s,r=this,q=r.$ti
q.i("1/?").a(a)
if(a==null)a=q.c.a(a)
if(!r.b)r.a.cT(a)
else{s=r.a
if(q.i("a3<1>").b(a))s.f8(a)
else s.fi(a)}},
cj(a,b){var s
if(b==null)b=A.lK(a)
s=this.a
if(this.b)s.c4(new A.b6(a,b))
else s.cU(new A.b6(a,b))},
bu(a){return this.cj(a,null)},
$if7:1}
A.BJ.prototype={
$1(a){return this.a.$2(0,a)},
$S:35}
A.BK.prototype={
$2(a,b){this.a.$2(1,new A.fd(a,t.l.a(b)))},
$S:74}
A.Ct.prototype={
$2(a,b){this.a(A.I(a),b)},
$S:75}
A.dS.prototype={
gp(){var s=this.b
return s==null?this.$ti.c.a(s):s},
jc(a,b){var s,r,q
a=A.I(a)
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
o.d=null}q=o.jc(m,n)
if(1===q)return!0
if(0===q){o.b=null
p=o.e
if(p==null||p.length===0){o.a=A.FW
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
o.a=A.FW
throw n
return!1}if(0>=p.length)return A.i(p,-1)
o.a=p.pop()
m=1
continue}throw A.l(A.bm("sync*"))}return!1},
h5(a){var s,r,q=this
if(a instanceof A.ch){s=a.a()
r=q.e
if(r==null)r=q.e=[]
B.b.t(r,q.a)
q.a=s
return 2}else{q.d=J.Y(a)
return 2}},
$ia4:1}
A.ch.prototype={
gD(a){return new A.dS(this.a(),this.$ti.i("dS<1>"))}}
A.b6.prototype={
n(a){return A.a(this.a)},
$ian:1,
gc_(){return this.b}}
A.mi.prototype={
$0(){var s,r,q,p,o,n,m=null
try{m=this.a.$0()}catch(q){s=A.ae(q)
r=A.b4(q)
p=s
o=r
n=A.Gl(p,o)
p=new A.b6(p,o)
this.b.c4(p)
return}this.b.fh(m)},
$S:0}
A.ew.prototype={
cj(a,b){var s
A.bf(a)
t.fw.a(b)
s=this.a
if((s.a&30)!==0)throw A.l(A.bm("Future already completed"))
s.cU(A.KZ(a,b))},
bu(a){return this.cj(a,null)},
$if7:1}
A.aH.prototype={
aR(a){var s,r=this.$ti
r.i("1/?").a(a)
s=this.a
if((s.a&30)!==0)throw A.l(A.bm("Future already completed"))
s.cT(r.i("1/").a(a))},
jR(){return this.aR(null)}}
A.c1.prototype={
kp(a){var s
if((this.c&15)!==6)return!0
s=this.b.b
return s.c9(s,t.iW.a(this.d),a.a,t.y,t.K)},
kb(a){var s,r=this,q=r.e,p=null,o=t.z,n=t.K,m=a.a,l=r.b.b
if(t.ng.b(q))p=l.fL(l,q,m,a.b,o,n,t.l)
else p=l.c9(l,t.mq.a(q),m,o,n)
try{o=r.$ti.i("2/").a(p)
return o}catch(s){if(t.do.b(A.ae(s))){if((r.c&1)!==0)throw A.l(A.ak("The error handler of Future.then must return a value of the returned future's type","onError"))
throw A.l(A.ak("The error handler of Future.catchError must return a value of the future's type","onError"))}else throw s}}}
A.Z.prototype={
dG(a,b,c){var s,r,q,p=this.$ti
p.F(c).i("1/(2)").a(a)
s=$.W
if(s===B.r){if(b!=null&&!t.ng.b(b)&&!t.mq.b(b))throw A.l(A.hR(b,"onError",u.c))}else{r=p.c
a=s.bH(s,c.i("@<0/>").F(r).i("1(2)").a(a),c.i("0/"),r)
if(b!=null)b=A.Gr(b,s)}q=new A.Z(s,c.i("Z<0>"))
r=b==null?1:3
this.c2(new A.c1(q,r,a,b,p.i("@<1>").F(c).i("c1<1,2>")))
return q},
bV(a,b){return this.dG(a,null,b)},
fV(a,b,c){var s,r=this.$ti
r.F(c).i("1/(2)").a(a)
s=new A.Z($.W,c.i("Z<0>"))
this.c2(new A.c1(s,19,a,b,r.i("@<1>").F(c).i("c1<1,2>")))
return s},
d8(a){var s=this.$ti,r=$.W,q=new A.Z(r,s)
if(r!==B.r)a=A.Gr(a,r)
this.c2(new A.c1(q,2,null,a,s.i("c1<1,1>")))
return q},
cK(a){var s,r,q
t.mY.a(a)
s=this.$ti
r=$.W
q=new A.Z(r,s)
if(r!==B.r)a=r.bG(r,a,t.z)
this.c2(new A.c1(q,8,a,null,s.i("c1<1,1>")))
return q},
jd(a){this.a=this.a&1|16
this.c=a},
cW(a){this.a=a.a&30|this.a&1
this.c=a.c},
c2(a){var s,r=this,q=r.a
if(q<=3){a.a=t.F.a(r.c)
r.c=a}else{if((q&4)!==0){s=t.j_.a(r.c)
if((s.a&24)===0){s.c2(a)
return}r.cW(s)}q=r.b
q.ca(q,new A.y_(r,a))}},
fI(a){var s,r,q,p,o,n,m=this,l={}
l.a=a
if(a==null)return
s=m.a
if(s<=3){r=t.F.a(m.c)
m.c=a
if(r!=null){q=a.a
for(p=a;q!=null;p=q,q=o)o=q.a
p.a=r}}else{if((s&4)!==0){n=t.j_.a(m.c)
if((n.a&24)===0){n.fI(a)
return}m.cW(n)}l.a=m.d_(a)
s=m.b
s.ca(s,new A.y4(l,m))}},
c8(){var s=t.F.a(this.c)
this.c=null
return this.d_(s)},
d_(a){var s,r,q
for(s=a,r=null;s!=null;r=s,s=q){q=s.a
s.a=r}return r},
fh(a){var s,r=this,q=r.$ti
q.i("1/").a(a)
if(q.i("a3<1>").b(a))A.y2(a,r,!0)
else{s=r.c8()
q.c.a(a)
r.a=8
r.c=a
A.dN(r,s)}},
fi(a){var s,r=this
r.$ti.c.a(a)
s=r.c8()
r.a=8
r.c=a
A.dN(r,s)},
iH(a){var s=this.c8()
this.cW(a)
A.dN(this,s)},
c4(a){var s=this.c8()
this.jd(a)
A.dN(this,s)},
iG(a,b){A.bf(a)
t.l.a(b)
this.c4(new A.b6(a,b))},
cT(a){var s=this.$ti
s.i("1/").a(a)
if(s.i("a3<1>").b(a)){this.f8(a)
return}this.iA(a)},
iA(a){var s,r=this
r.$ti.c.a(a)
r.a^=2
s=r.b
s.ca(s,new A.y1(r,a))},
f8(a){A.y2(this.$ti.i("a3<1>").a(a),this,!1)
return},
cU(a){var s
this.a^=2
s=this.b
s.ca(s,new A.y0(this,a))},
$ia3:1}
A.y_.prototype={
$0(){A.dN(this.a,this.b)},
$S:0}
A.y4.prototype={
$0(){A.dN(this.b,this.a.a)},
$S:0}
A.y3.prototype={
$0(){A.y2(this.a.a,this.b,!0)},
$S:0}
A.y1.prototype={
$0(){this.a.fi(this.b)},
$S:0}
A.y0.prototype={
$0(){this.a.c4(this.b)},
$S:0}
A.y7.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=null
try{q=k.a.a
p=q.b.b
j=p.d0(p,t.mY.a(q.d),t.z)}catch(o){s=A.ae(o)
r=A.b4(o)
if(k.c&&t.A.a(k.b.a.c).a===s){q=k.a
q.c=t.A.a(k.b.a.c)}else{q=s
p=r
if(p==null)p=A.lK(q)
n=k.a
n.c=new A.b6(q,p)
q=n}q.b=!0
return}if(j instanceof A.Z&&(j.a&24)!==0){if((j.a&16)!==0){q=k.a
q.c=t.A.a(j.c)
q.b=!0}return}if(j instanceof A.Z){m=k.b.a
l=new A.Z(m.b,m.$ti)
j.dG(new A.y8(l,m),new A.y9(l),t.H)
q=k.a
q.c=l
q.b=!1}},
$S:0}
A.y8.prototype={
$1(a){this.a.iH(this.b)},
$S:64}
A.y9.prototype={
$2(a,b){A.bf(a)
t.l.a(b)
this.a.c4(new A.b6(a,b))},
$S:85}
A.y6.prototype={
$0(){var s,r,q,p,o,n,m,l,k
try{q=this.a
p=q.a
o=p.$ti
n=o.c
m=n.a(this.b)
l=p.b.b
q.c=l.c9(l,o.i("2/(1)").a(p.d),m,o.i("2/"),n)}catch(k){s=A.ae(k)
r=A.b4(k)
q=s
p=r
if(p==null)p=A.lK(q)
o=this.a
o.c=new A.b6(q,p)
o.b=!0}},
$S:0}
A.y5.prototype={
$0(){var s,r,q,p,o,n,m,l=this
try{s=t.A.a(l.a.a.c)
p=l.b
if(p.a.kp(s)&&p.a.e!=null){p.c=p.a.kb(s)
p.b=!1}}catch(o){r=A.ae(o)
q=A.b4(o)
p=t.A.a(l.a.a.c)
if(p.a===r){n=l.b
n.c=p
p=n}else{p=r
n=q
if(n==null)n=A.lK(p)
m=l.b
m.c=new A.b6(p,n)
p=m}p.b=!0}},
$S:0}
A.jh.prototype={}
A.aS.prototype={
gl(a){var s={},r=new A.Z($.W,t.hy)
s.a=0
this.bB(new A.nm(s,this),!0,new A.nn(s,r),r.giF())
return r}}
A.nm.prototype={
$1(a){A.z(this.b).i("aS.T").a(a);++this.a.a},
$S(){return A.z(this.b).i("~(aS.T)")}}
A.nn.prototype={
$0(){this.b.fh(this.a.a)},
$S:0}
A.dC.prototype={
bB(a,b,c,d){return this.a.bB(A.z(this).i("~(dC.T)?").a(a),b,t.Z.a(c),d)}}
A.eL.prototype={
gj8(){var s,r=this
if((r.b&8)===0)return A.z(r).i("c3<1>?").a(r.a)
s=A.z(r)
return s.i("c3<1>?").a(s.i("hp<1>").a(r.a).geg())},
fp(){var s,r,q=this
if((q.b&8)===0){s=q.a
if(s==null)s=q.a=new A.c3(A.z(q).i("c3<1>"))
return A.z(q).i("c3<1>").a(s)}r=A.z(q)
s=r.i("hp<1>").a(q.a).geg()
return r.i("c3<1>").a(s)},
gce(){var s=this.a
if((this.b&8)!==0)s=t.d1.a(s).geg()
return A.z(this).i("ey<1>").a(s)},
cV(){if((this.b&4)!==0)return new A.cI("Cannot add event after closing")
return new A.cI("Cannot add event while adding a stream")},
fo(){var s=this.c
if(s==null)s=this.c=(this.b&2)!==0?$.DA():new A.Z($.W,t.cU)
return s},
d9(){var s=this,r=s.b
if((r&4)!==0)return s.fo()
if(r>=4)throw A.l(s.cV())
s.fc()
return s.fo()},
fc(){var s=this.b|=4
if((s&1)!==0)this.gce().cS(B.a6)
else if((s&3)===0)this.fp().t(0,B.a6)},
fR(a,b,c,d){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=A.z(h)
g.i("~(1)?").a(a)
t.Z.a(c)
if((h.b&3)!==0)throw A.l(A.bm("Stream has already been listened to."))
s=g.c
r=$.W
q=d?1:0
p=b!=null?32:0
o=t.H
s=r.bH(r,t.bm.F(s).i("1(2)").a(a),o,s)
n=A.IS(r,b)
m=c==null?A.LJ():c
l=t.M
k=new A.ey(h,s,n,r.bG(r,l.a(m),o),r,q|p,g.i("ey<1>"))
j=h.gj8()
if(((h.b|=1)&8)!==0){i=g.i("hp<1>").a(h.a)
i.seg(k)
i.kQ()}else h.a=k
k.je(j)
g=l.a(new A.B1(h))
s=k.e
k.e=s|64
g.$0()
k.e&=4294967231
k.dX((s&4)!==0)
return k},
ja(a){var s,r,q,p,o,n,m,l,k=this,j=A.z(k)
j.i("d3<1>").a(a)
s=null
if((k.b&8)!==0)s=j.i("hp<1>").a(k.a).bg()
k.a=null
k.b=k.b&4294967286|2
r=k.r
if(r!=null)if(s==null)try{q=r.$0()
if(q instanceof A.Z)s=q}catch(n){p=A.ae(n)
o=A.b4(n)
m=new A.Z($.W,t.cU)
j=A.bf(p)
l=t.l.a(o)
m.cU(new A.b6(j,l))
s=m}else s=s.cK(r)
j=new A.B0(k)
if(s!=null)s=s.cK(j)
else j.$0()
return s},
sky(a){this.d=t.Z.a(a)},
skA(a){this.f=t.Z.a(a)},
sku(a){this.r=t.Z.a(a)},
$iE8:1,
$id7:1}
A.B1.prototype={
$0(){A.El(this.a.d)},
$S:0}
A.B0.prototype={
$0(){var s=this.a.c
if(s!=null&&(s.a&30)===0)s.cT(null)},
$S:0}
A.fS.prototype={}
A.d5.prototype={}
A.ex.prototype={
gM(a){return(A.ek(this.a)^892482866)>>>0},
P(a,b){if(b==null)return!1
if(this===b)return!0
return b instanceof A.ex&&b.a===this.a}}
A.ey.prototype={
fD(){return this.w.ja(this)},
fE(){var s=this.w,r=A.z(s)
r.i("d3<1>").a(this)
if((s.b&8)!==0)r.i("hp<1>").a(s.a).la()
A.El(s.e)},
fF(){var s=this.w,r=A.z(s)
r.i("d3<1>").a(this)
if((s.b&8)!==0)r.i("hp<1>").a(s.a).kQ()
A.El(s.f)}}
A.fT.prototype={
je(a){var s=this
A.z(s).i("c3<1>?").a(a)
if(a==null)return
s.r=a
if(a.c!=null){s.e|=128
a.dM(s)}},
f7(){var s,r=this,q=r.e|=8
if((q&128)!==0){s=r.r
if(s.a===1)s.a=3}if((q&64)===0)r.r=null
r.f=r.fD()},
iz(a){var s,r=this,q=A.z(r)
q.c.a(a)
s=r.e
if((s&8)!==0)return
if(s<64)r.fN(a)
else r.cS(new A.dK(a,q.i("dK<1>")))},
ix(a,b){var s=this.e
if((s&8)!==0)return
if(s<64)this.fP(a,b)
else this.cS(new A.js(a,b))},
iE(){var s=this,r=s.e
if((r&8)!==0)return
r|=2
s.e=r
if(r<64)s.fO()
else s.cS(B.a6)},
fE(){},
fF(){},
fD(){return null},
cS(a){var s,r=this,q=r.r
if(q==null)q=r.r=new A.c3(A.z(r).i("c3<1>"))
q.t(0,a)
s=r.e
if((s&128)===0){s|=128
r.e=s
if(s<256)q.dM(r)}},
fN(a){var s,r=this,q=A.z(r).c
q.a(a)
s=r.e
r.e=s|64
r.d.eV(r.a,a,q)
r.e&=4294967231
r.dX((s&4)!==0)},
fP(a,b){var s,r=this,q=r.e,p=new A.or(r,a,b)
if((q&1)!==0){r.e=q|16
r.f7()
s=r.f
if(s!=null&&s!==$.DA())s.cK(p)
else p.$0()}else{p.$0()
r.dX((q&4)!==0)}},
fO(){var s,r=this,q=new A.oq(r)
r.f7()
r.e|=16
s=r.f
if(s!=null&&s!==$.DA())s.cK(q)
else q.$0()},
dX(a){var s,r,q=this,p=q.e
if((p&128)!==0&&q.r.c==null){p=q.e=p&4294967167
s=!1
if((p&4)!==0)if(p<256){s=q.r
s=s==null?null:s.c==null
s=s!==!1}if(s){p&=4294967291
q.e=p}}for(;;a=r){if((p&8)!==0){q.r=null
return}r=(p&4)!==0
if(a===r)break
q.e=p^64
if(r)q.fE()
else q.fF()
p=q.e&=4294967231}if((p&128)!==0&&p<256)q.r.dM(q)},
$id3:1,
$id7:1}
A.or.prototype={
$0(){var s,r,q,p=this.a,o=p.e
if((o&8)!==0&&(o&16)===0)return
p.e=o|64
s=p.b
o=this.b
r=t.K
q=p.d
if(t.b9.b(s))q.kS(s,o,this.c,r,t.l)
else q.eV(t.i6.a(s),o,r)
p.e&=4294967231},
$S:0}
A.oq.prototype={
$0(){var s=this.a,r=s.e
if((r&16)===0)return
s.e=r|74
s.d.eU(s.c)
s.e&=4294967231},
$S:0}
A.hq.prototype={
bB(a,b,c,d){var s=this.$ti
s.i("~(1)?").a(a)
t.Z.a(c)
return this.a.fR(s.i("~(1)?").a(a),d,c,b===!0)}}
A.cP.prototype={
scB(a){this.a=t.lT.a(a)},
gcB(){return this.a}}
A.dK.prototype={
eN(a){this.$ti.i("d7<1>").a(a).fN(this.b)}}
A.js.prototype={
eN(a){a.fP(this.b,this.c)}}
A.jr.prototype={
eN(a){a.fO()},
gcB(){return null},
scB(a){throw A.l(A.bm("No events after a done."))},
$icP:1}
A.c3.prototype={
dM(a){var s,r=this
r.$ti.i("d7<1>").a(a)
s=r.a
if(s===1)return
if(s>=1){r.a=1
return}A.Dt(new A.zS(r,a))
r.a=1},
t(a,b){var s=this,r=s.c
if(r==null)s.b=s.c=b
else{r.scB(b)
s.c=b}}}
A.zS.prototype={
$0(){var s,r,q,p=this.a,o=p.a
p.a=0
if(o===3)return
s=p.$ti.i("d7<1>").a(this.b)
r=p.b
q=r.gcB()
p.b=q
if(q==null)p.c=null
r.eN(s)},
$S:0}
A.eB.prototype={
j7(){var s,r=this,q=r.a-1
if(q===0){r.a=-1
s=r.c
if(s!=null){r.c=null
r.b.eU(s)}}else r.a=q},
$id3:1}
A.jT.prototype={}
A.fY.prototype={
bB(a,b,c,d){var s,r=this.$ti
r.i("~(1)?").a(a)
t.Z.a(c)
s=$.W
r=new A.eB(s,r.i("eB<1>"))
A.Dt(r.gj6())
if(c!=null)r.c=s.bG(s,t.M.a(c),t.H)
return r}}
A.hb.prototype={
bB(a,b,c,d){var s,r=null,q=this.$ti
q.i("~(1)?").a(a)
t.Z.a(c)
s=new A.hc(r,r,r,r,q.i("hc<1>"))
s.sky(new A.zR(this,s))
return s.fR(a,d,c,b===!0)}}
A.zR.prototype={
$0(){this.a.b.$1(this.b)},
$S:0}
A.hc.prototype={
jP(){var s=this,r=s.b
if((r&4)!==0)return
if(r>=4)throw A.l(s.cV())
r|=4
s.b=r
if((r&1)!==0)s.gce().iE()},
$in3:1}
A.o6.prototype={
eU(a){var s,r,q,p,o=this
t.M.a(a)
try{q=o.d0(o,a,t.H)
return q}catch(p){s=A.ae(p)
r=A.b4(p)
o.bt(o,s,r)}},
eV(a,b,c){var s,r,q,p,o=this
c.i("~(0)").a(a)
c.a(b)
try{q=o.c9(o,a,b,t.H,c)
return q}catch(p){s=A.ae(p)
r=A.b4(p)
o.bt(o,s,r)}},
kS(a,b,c,d,e){var s,r,q,p,o=this
d.i("@<0>").F(e).i("~(1,2)").a(a)
d.a(b)
e.a(c)
try{q=o.fL(o,a,b,c,t.H,d,e)
return q}catch(p){s=A.ae(p)
r=A.b4(p)
o.bt(o,s,r)}},
h9(a,b){return new A.o8(this,this.bG(this,b.i("0()").a(a),b),b)},
jH(a,b,c){return new A.oa(this,this.bH(this,b.i("@<0>").F(c).i("1(2)").a(a),b,c),c,b)},
jG(a){return new A.o7(this,this.bG(this,t.M.a(a),t.H))},
ha(a,b){return new A.o9(this,this.bH(this,b.i("~(0)").a(a),t.H,b),b)},
h(a,b){var s
while(!1){s=null.gl9(null).h(0,b)
return s}return null},
bt(a,b,c){var s,r,q,p,o,n,m,l
t.l.a(c)
s=null
if(s==null){A.Lt(b,c)
return}r=s.geZ()
q=r.gl3()
p=$.W
try{$.W=q
s.ka(r,r.gec(),a,b,c)
$.W=p}catch(m){o=A.ae(m)
n=A.b4(m)
$.W=p
l=b===o?c:n
q.bt(r,o,l)}},
d0(a,b,c){var s,r,q
c.i("0()").a(b)
r=$.W
if(r===a)return b.$0()
s=r
$.W=a
try{r=b.$0()
return r}finally{$.W=s}q=null.geZ()
return null.l7(q,q.gec(),a,b)},
c9(a,b,c,d,e){var s,r,q
d.i("@<0>").F(e).i("1(2)").a(b)
e.a(c)
r=$.W
if(r===a)return b.$1(c)
s=r
$.W=a
try{r=b.$1(c)
return r}finally{$.W=s}q=null.geZ()
return null.ka(q,q.gec(),a,b,c)},
fL(a,b,c,d,e,f,g){var s,r,q
e.i("@<0>").F(f).F(g).i("1(2,3)").a(b)
f.a(c)
g.a(d)
r=$.W
if(r===a)return b.$2(c,d)
s=r
$.W=a
try{r=b.$2(c,d)
return r}finally{$.W=s}q=null.geZ()
return null.l8(q,q.gec(),a,b,c,d)},
bG(a,b,c){c.i("0()").a(b)
return b},
bH(a,b,c,d){c.i("@<0>").F(d).i("1(2)").a(b)
return b},
ed(a,b,c,d,e){c.i("@<0>").F(d).F(e).i("1(2,3)").a(b)
return b},
iR(a,b,c){return null},
ca(a,b){A.Ej(a,t.M.a(b))
return},
fl(a,b,c){t.M.a(c)
return A.Fy(b,B.r!==a?a.h9(c,t.H):c)},
fk(a,b,c){var s
t.my.a(c)
if(B.r!==a)c=a.jH(c,t.H,t.hU)
s=B.e.ai(b.a,1000)
return A.Kb(s<0?0:s,c)}}
A.o8.prototype={
$0(){var s=this.a
return s.d0(s,this.b,this.c)},
$S(){return this.c.i("0()")}}
A.oa.prototype={
$1(a){var s=this,r=s.c,q=s.a
return q.c9(q,s.b,r.a(a),s.d,r)},
$S(){return this.d.i("@<0>").F(this.c).i("1(2)")}}
A.o7.prototype={
$0(){return this.a.eU(this.b)},
$S:0}
A.o9.prototype={
$1(a){var s=this.c
return this.a.eV(this.b,s.a(a),s)},
$S(){return this.c.i("~(0)")}}
A.Cn.prototype={
$0(){A.F5(this.a,this.b)},
$S:0}
A.h2.prototype={
gl(a){return this.a},
gL(a){return this.a===0},
gX(a){return this.a!==0},
ga6(){return new A.h3(this,this.$ti.i("h3<1>"))},
V(a){var s,r
if(typeof a=="string"&&a!=="__proto__"){s=this.b
return s==null?!1:s[a]!=null}else if(typeof a=="number"&&(a&1073741823)===a){r=this.c
return r==null?!1:r[a]!=null}else return this.iL(a)},
iL(a){var s=this.d
if(s==null)return!1
return this.aK(this.ff(s,a),a)>=0},
h(a,b){var s,r,q
if(typeof b=="string"&&b!=="__proto__"){s=this.b
r=s==null?null:A.E2(s,b)
return r}else if(typeof b=="number"&&(b&1073741823)===b){q=this.c
r=q==null?null:A.E2(q,b)
return r}else return this.iW(b)},
iW(a){var s,r,q=this.d
if(q==null)return null
s=this.ff(q,a)
r=this.aK(s,a)
return r<0?null:s[r+1]},
j(a,b,c){var s,r,q,p,o,n,m=this,l=m.$ti
l.c.a(b)
l.y[1].a(c)
if(typeof b=="string"&&b!=="__proto__"){s=m.b
m.fd(s==null?m.b=A.E3():s,b,c)}else if(typeof b=="number"&&(b&1073741823)===b){r=m.c
m.fd(r==null?m.c=A.E3():r,b,c)}else{q=m.d
if(q==null)q=m.d=A.E3()
p=A.dd(b)&1073741823
o=q[p]
if(o==null){A.E4(q,p,[b,c]);++m.a
m.e=null}else{n=m.aK(o,b)
if(n>=0)o[n+1]=c
else{o.push(b,c);++m.a
m.e=null}}}},
U(a,b){var s=this
if(typeof b=="string"&&b!=="__proto__")return s.bc(s.b,b)
else if(typeof b=="number"&&(b&1073741823)===b)return s.bc(s.c,b)
else return s.c7(b)},
c7(a){var s,r,q,p,o=this,n=o.d
if(n==null)return null
s=A.dd(a)&1073741823
r=n[s]
q=o.aK(r,a)
if(q<0)return null;--o.a
o.e=null
p=r.splice(q,2)[1]
if(0===r.length)delete n[s]
return p},
ah(a,b){var s,r,q,p,o,n,m=this,l=m.$ti
l.i("~(1,2)").a(b)
s=m.fe()
for(r=s.length,q=l.c,l=l.y[1],p=0;p<r;++p){o=s[p]
q.a(o)
n=m.h(0,o)
b.$2(o,n==null?l.a(n):n)
if(s!==m.e)throw A.l(A.ar(m))}},
fe(){var s,r,q,p,o,n,m,l,k,j,i=this,h=i.e
if(h!=null)return h
h=A.bc(i.a,null,!1,t.z)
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
fd(a,b,c){var s=this.$ti
s.c.a(b)
s.y[1].a(c)
if(a[b]==null){++this.a
this.e=null}A.E4(a,b,c)},
bc(a,b){var s
if(a!=null&&a[b]!=null){s=this.$ti.y[1].a(A.E2(a,b))
delete a[b];--this.a
this.e=null
return s}else return null},
ff(a,b){return a[A.dd(b)&1073741823]}}
A.h5.prototype={
aK(a,b){var s,r,q
if(a==null)return-1
s=a.length
for(r=0;r<s;r+=2){q=a[r]
if(q==null?b==null:q===b)return r}return-1}}
A.h3.prototype={
gl(a){return this.a.a},
gL(a){return this.a.a===0},
gX(a){return this.a.a!==0},
gD(a){var s=this.a
return new A.h4(s,s.fe(),this.$ti.i("h4<1>"))},
q(a,b){return this.a.V(b)}}
A.h4.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s=this,r=s.b,q=s.c,p=s.a
if(r!==p.e)throw A.l(A.ar(p))
else if(q>=r.length){s.d=null
return!1}else{s.d=r[q]
s.c=q+1
return!0}},
$ia4:1}
A.h8.prototype={
h(a,b){if(!this.y.$1(b))return null
return this.i8(b)},
j(a,b,c){var s=this.$ti
this.ia(s.c.a(b),s.y[1].a(c))},
V(a){if(!this.y.$1(a))return!1
return this.i7(a)},
U(a,b){if(!this.y.$1(b))return null
return this.i9(b)},
bR(a){return this.x.$1(this.$ti.c.a(a))&1073741823},
bA(a,b){var s,r,q,p
if(a==null)return-1
s=a.length
for(r=this.$ti.c,q=this.w,p=0;p<s;++p)if(q.$2(r.a(a[p].a),r.a(b)))return p
return-1}}
A.zi.prototype={
$1(a){return this.a.b(a)},
$S:22}
A.dO.prototype={
fC(){return new A.dO(A.z(this).i("dO<1>"))},
gD(a){return new A.cQ(this,this.e_(),A.z(this).i("cQ<1>"))},
gl(a){return this.a},
gL(a){return this.a===0},
gX(a){return this.a!==0},
q(a,b){var s,r
if(typeof b=="string"&&b!=="__proto__"){s=this.b
return s==null?!1:s[b]!=null}else{r=this.e0(b)
return r}},
e0(a){var s=this.d
if(s==null)return!1
return this.aK(s[this.bs(a)],a)>=0},
t(a,b){var s,r,q=this
A.z(q).c.a(b)
if(typeof b=="string"&&b!=="__proto__"){s=q.b
return q.c3(s==null?q.b=A.E5():s,b)}else if(typeof b=="number"&&(b&1073741823)===b){r=q.c
return q.c3(r==null?q.c=A.E5():r,b)}else return q.dT(b)},
dT(a){var s,r,q,p=this
A.z(p).c.a(a)
s=p.d
if(s==null)s=p.d=A.E5()
r=p.bs(a)
q=s[r]
if(q==null)s[r]=[a]
else{if(p.aK(q,a)>=0)return!1
q.push(a)}++p.a
p.e=null
return!0},
U(a,b){var s=this
if(typeof b=="string"&&b!=="__proto__")return s.bc(s.b,b)
else if(typeof b=="number"&&(b&1073741823)===b)return s.bc(s.c,b)
else return s.c7(b)},
c7(a){var s,r,q,p=this,o=p.d
if(o==null)return!1
s=p.bs(a)
r=o[s]
q=p.aK(r,a)
if(q<0)return!1;--p.a
p.e=null
r.splice(q,1)
if(0===r.length)delete o[s]
return!0},
aa(a){var s=this
if(s.a>0){s.b=s.c=s.d=s.e=null
s.a=0}},
e_(){var s,r,q,p,o,n,m,l,k,j,i=this,h=i.e
if(h!=null)return h
h=A.bc(i.a,null,!1,t.z)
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
c3(a,b){A.z(this).c.a(b)
if(a[b]!=null)return!1
a[b]=0;++this.a
this.e=null
return!0},
bc(a,b){if(a!=null&&a[b]!=null){delete a[b];--this.a
this.e=null
return!0}else return!1},
bs(a){return J.b5(a)&1073741823},
aK(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r],b))return r
return-1}}
A.cQ.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s=this,r=s.b,q=s.c,p=s.a
if(r!==p.e)throw A.l(A.ar(p))
else if(q>=r.length){s.d=null
return!1}else{s.d=r[q]
s.c=q+1
return!0}},
$ia4:1}
A.c2.prototype={
fC(){return new A.c2(A.z(this).i("c2<1>"))},
gD(a){var s=this,r=new A.dQ(s,s.r,A.z(s).i("dQ<1>"))
r.c=s.e
return r},
gl(a){return this.a},
gL(a){return this.a===0},
gX(a){return this.a!==0},
q(a,b){var s,r
if(typeof b=="string"&&b!=="__proto__"){s=this.b
if(s==null)return!1
return t.nF.a(s[b])!=null}else if(typeof b=="number"&&(b&1073741823)===b){r=this.c
if(r==null)return!1
return t.nF.a(r[b])!=null}else return this.e0(b)},
e0(a){var s=this.d
if(s==null)return!1
return this.aK(s[this.bs(a)],a)>=0},
gC(a){var s=this.e
if(s==null)throw A.l(A.bm("No elements"))
return A.z(this).c.a(s.a)},
t(a,b){var s,r,q=this
A.z(q).c.a(b)
if(typeof b=="string"&&b!=="__proto__"){s=q.b
return q.c3(s==null?q.b=A.E7():s,b)}else if(typeof b=="number"&&(b&1073741823)===b){r=q.c
return q.c3(r==null?q.c=A.E7():r,b)}else return q.dT(b)},
dT(a){var s,r,q,p=this
A.z(p).c.a(a)
s=p.d
if(s==null)s=p.d=A.E7()
r=p.bs(a)
q=s[r]
if(q==null)s[r]=[p.dZ(a)]
else{if(p.aK(q,a)>=0)return!1
q.push(p.dZ(a))}return!0},
U(a,b){var s=this
if(typeof b=="string"&&b!=="__proto__")return s.bc(s.b,b)
else if(typeof b=="number"&&(b&1073741823)===b)return s.bc(s.c,b)
else return s.c7(b)},
c7(a){var s,r,q,p,o=this,n=o.d
if(n==null)return!1
s=o.bs(a)
r=n[s]
q=o.aK(r,a)
if(q<0)return!1
p=r.splice(q,1)[0]
if(0===r.length)delete n[s]
o.fg(p)
return!0},
aa(a){var s=this
if(s.a>0){s.b=s.c=s.d=s.e=s.f=null
s.a=0
s.dY()}},
c3(a,b){A.z(this).c.a(b)
if(t.nF.a(a[b])!=null)return!1
a[b]=this.dZ(b)
return!0},
bc(a,b){var s
if(a==null)return!1
s=t.nF.a(a[b])
if(s==null)return!1
this.fg(s)
delete a[b]
return!0},
dY(){this.r=this.r+1&1073741823},
dZ(a){var s,r=this,q=new A.jM(A.z(r).c.a(a))
if(r.e==null)r.e=r.f=q
else{s=r.f
s.toString
q.c=s
r.f=s.b=q}++r.a
r.dY()
return q},
fg(a){var s=this,r=a.c,q=a.b
if(r==null)s.e=q
else r.b=q
if(q==null)s.f=r
else q.c=r;--s.a
s.dY()},
bs(a){return J.b5(a)&1073741823},
aK(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r].a,b))return r
return-1},
$iFe:1}
A.jM.prototype={}
A.dQ.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s=this,r=s.c,q=s.a
if(s.b!==q.r)throw A.l(A.ar(q))
else if(r==null){s.d=null
return!1}else{s.d=s.$ti.i("1?").a(r.a)
s.c=r.b
return!0}},
$ia4:1}
A.mV.prototype={
$2(a,b){this.a.j(0,this.b.a(a),this.c.a(b))},
$S:98}
A.K.prototype={
gD(a){return new A.S(a,this.gl(a),A.aL(a).i("S<K.E>"))},
a0(a,b){return this.h(a,b)},
gL(a){return this.gl(a)===0},
gX(a){return!this.gL(a)},
gC(a){if(this.gl(a)===0)throw A.l(A.af())
return this.h(a,0)},
q(a,b){var s,r=this.gl(a)
for(s=0;s<r;++s){if(J.j(this.h(a,s),b))return!0
if(r!==this.gl(a))throw A.l(A.ar(a))}return!1},
B(a,b){var s
if(this.gl(a)===0)return""
s=A.no("",a,b)
return s.charCodeAt(0)==0?s:s},
aW(a,b,c){var s=A.aL(a)
return new A.U(a,s.F(c).i("1(K.E)").a(b),s.i("@<K.E>").F(c).i("U<1,2>"))},
az(a,b,c,d){var s,r,q
d.a(b)
A.aL(a).F(d).i("1(1,K.E)").a(c)
s=this.gl(a)
for(r=b,q=0;q<s;++q){r=c.$2(r,this.h(a,q))
if(s!==this.gl(a))throw A.l(A.ar(a))}return r},
aB(a,b){return A.ah(a,b,null,A.aL(a).i("K.E"))},
aS(a,b){return A.ah(a,0,A.aF(b,"count",t.S),A.aL(a).i("K.E"))},
aZ(a,b){var s,r,q,p,o=this
if(o.gL(a)){s=A.aL(a).i("K.E")
return b?J.mN(0,s):J.mM(0,s)}r=o.h(a,0)
q=A.bc(o.gl(a),r,b,A.aL(a).i("K.E"))
for(p=1;p<o.gl(a);++p)B.b.j(q,p,o.h(a,p))
return q},
t(a,b){var s
A.aL(a).i("K.E").a(b)
s=this.gl(a)
this.sl(a,s+1)
this.j(a,s,b)},
ci(a,b){return new A.cp(a,A.aL(a).i("@<K.E>").F(b).i("cp<1,2>"))},
aI(a,b){var s,r=A.aL(a)
r.i("d(K.E,K.E)?").a(b)
s=b==null?A.LQ():b
A.iT(a,0,this.gl(a)-1,s,r.i("K.E"))},
k7(a,b,c,d){var s,r,q=A.aL(a)
q.i("K.E?").a(d)
s=d==null?q.i("K.E").a(d):d
A.cD(b,c,this.gl(a))
for(r=b;r<c;++r)this.j(a,r,s)},
br(a,b,c,d,e){var s,r,q,p,o
A.aL(a).i("p<K.E>").a(d)
A.cD(b,c,this.gl(a))
s=c-b
if(s===0)return
A.aE(e,"skipCount")
if(t.j.b(d)){r=e
q=d}else{p=J.f_(d,e)
q=p.aZ(p,!1)
r=0}p=J.ad(q)
if(r+s>p.gl(q))throw A.l(A.F7())
if(r<b)for(o=s-1;o>=0;--o)this.j(a,b+o,p.h(q,r+o))
else for(o=0;o<s;++o)this.j(a,b+o,p.h(q,r+o))},
n(a){return A.DQ(a,"[","]")},
$iN:1,
$ip:1,
$iE:1}
A.a0.prototype={
H(a,b,c){var s=A.z(this)
return A.Fg(this,s.i("a0.K"),s.i("a0.V"),b,c)},
ah(a,b){var s,r,q,p=A.z(this)
p.i("~(a0.K,a0.V)").a(b)
for(s=this.ga6(),s=s.gD(s),p=p.i("a0.V");s.m();){r=s.gp()
q=this.h(0,r)
b.$2(r,q==null?p.a(q):q)}},
gae(){return this.ga6().aW(0,new A.mX(this),A.z(this).i("V<a0.K,a0.V>"))},
kn(a,b,c,d){var s,r,q,p,o,n=A.z(this)
n.F(c).F(d).i("V<1,2>(a0.K,a0.V)").a(b)
s=A.r(c,d)
for(r=this.ga6(),r=r.gD(r),n=n.i("a0.V");r.m();){q=r.gp()
p=this.h(0,q)
o=b.$2(q,p==null?n.a(p):p)
s.j(0,o.a,o.b)}return s},
hz(a,b){var s,r,q,p,o,n=this,m=A.z(n)
m.i("A(a0.K,a0.V)").a(b)
s=A.c([],m.i("O<a0.K>"))
for(r=n.ga6(),r=r.gD(r),m=m.i("a0.V");r.m();){q=r.gp()
p=n.h(0,q)
if(b.$2(q,p==null?m.a(p):p))B.b.t(s,q)}for(m=s.length,o=0;o<s.length;s.length===m||(0,A.o)(s),++o)n.U(0,s[o])},
V(a){return this.ga6().q(0,a)},
gl(a){var s=this.ga6()
return s.gl(s)},
gL(a){var s=this.ga6()
return s.gL(s)},
gX(a){var s=this.ga6()
return s.gX(s)},
n(a){return A.mY(this)},
$iB:1}
A.mX.prototype={
$1(a){var s=this.a,r=A.z(s)
r.i("a0.K").a(a)
s=s.h(0,a)
if(s==null)s=r.i("a0.V").a(s)
return new A.V(a,s,r.i("V<a0.K,a0.V>"))},
$S(){return A.z(this.a).i("V<a0.K,a0.V>(a0.K)")}}
A.mZ.prototype={
$2(a,b){var s,r=this.a
if(!r.a)this.b.a+=", "
r.a=!1
r=this.b
s=A.a(a)
r.a=(r.a+=s)+": "
s=A.a(b)
r.a+=s},
$S:60}
A.jZ.prototype={}
A.fp.prototype={
H(a,b,c){return this.a.H(0,b,c)},
h(a,b){return this.a.h(0,b)},
ah(a,b){this.a.ah(0,A.z(this).i("~(1,2)").a(b))},
gL(a){var s=this.a
return s.gL(s)},
gX(a){var s=this.a
return s.gX(s)},
gl(a){var s=this.a
return s.gl(s)},
ga6(){return this.a.ga6()},
n(a){return this.a.n(0)},
gae(){return this.a.gae()},
$iB:1}
A.dH.prototype={
H(a,b,c){return new A.dH(this.a.H(0,b,c),b.i("@<0>").F(c).i("dH<1,2>"))}}
A.cF.prototype={
gL(a){return this.gl(this)===0},
gX(a){return this.gl(this)!==0},
u(a,b){var s
for(s=J.Y(A.z(this).i("p<1>").a(b));s.m();)this.t(0,s.gp())},
aW(a,b,c){var s=A.z(this)
return new A.dr(this,s.F(c).i("1(2)").a(b),s.i("@<1>").F(c).i("dr<1,2>"))},
n(a){return A.DQ(this,"{","}")},
B(a,b){var s,r,q=this.gD(this)
if(!q.m())return""
s=J.bo(q.gp())
if(!q.m())return s
if(b.length===0){r=s
do r+=A.a(q.gp())
while(q.m())}else{r=s
do r=r+b+A.a(q.gp())
while(q.m())}return r.charCodeAt(0)==0?r:r},
aS(a,b){return A.j4(this,b,A.z(this).c)},
aB(a,b){return A.Fw(this,b,A.z(this).c)},
gC(a){var s=this.gD(this)
if(!s.m())throw A.l(A.af())
return s.gp()},
a0(a,b){var s,r
A.aE(b,"index")
s=this.gD(this)
for(r=b;s.m();){if(r===0)return s.gp();--r}throw A.l(A.mI(b,b-r,this,"index"))},
$iN:1,
$ip:1,
$ic9:1}
A.hn.prototype={
jY(a){var s,r,q=this.fC()
for(s=this.gD(this);s.m();){r=s.gp()
if(!a.q(0,r))q.t(0,r)}return q}}
A.hz.prototype={}
A.jJ.prototype={
h(a,b){var s,r=this.b
if(r==null)return this.c.h(0,b)
else if(typeof b!="string")return null
else{s=r[b]
return typeof s=="undefined"?this.j9(b):s}},
gl(a){return this.b==null?this.c.a:this.c5().length},
gL(a){return this.gl(0)===0},
gX(a){return this.gl(0)>0},
ga6(){if(this.b==null){var s=this.c
return new A.bb(s,A.z(s).i("bb<1>"))}return new A.jK(this)},
V(a){if(this.b==null)return this.c.V(a)
if(typeof a!="string")return!1
return Object.prototype.hasOwnProperty.call(this.a,a)},
U(a,b){if(this.b!=null&&!this.V(b))return null
return this.js().U(0,b)},
ah(a,b){var s,r,q,p,o=this
t.lc.a(b)
if(o.b==null)return o.c.ah(0,b)
s=o.c5()
for(r=0;r<s.length;++r){q=s[r]
p=o.b[q]
if(typeof p=="undefined"){p=A.BM(o.a[q])
o.b[q]=p}b.$2(q,p)
if(s!==o.c)throw A.l(A.ar(o))}},
c5(){var s=t.g.a(this.c)
if(s==null)s=this.c=A.c(Object.keys(this.a),t.s)
return s},
js(){var s,r,q,p,o,n=this
if(n.b==null)return n.c
s=A.r(t.N,t.z)
r=n.c5()
for(q=0;p=r.length,q<p;++q){o=r[q]
s.j(0,o,n.h(0,o))}if(p===0)B.b.t(r,"")
else B.b.aa(r)
n.a=n.b=null
return n.c=s},
j9(a){var s
if(!Object.prototype.hasOwnProperty.call(this.a,a))return null
s=A.BM(this.a[a])
return this.b[a]=s}}
A.jK.prototype={
gl(a){return this.a.gl(0)},
a0(a,b){var s=this.a
if(s.b==null)s=s.ga6().a0(0,b)
else{s=s.c5()
if(!(b>=0&&b<s.length))return A.i(s,b)
s=s[b]}return s},
gD(a){var s=this.a
if(s.b==null){s=s.ga6()
s=s.gD(s)}else{s=s.c5()
s=new J.bq(s,s.length,A.D(s).i("bq<1>"))}return s},
q(a,b){return this.a.V(b)}}
A.By.prototype={
$0(){var s,r
try{s=new TextDecoder("utf-8",{fatal:true})
return s}catch(r){}return null},
$S:56}
A.Bx.prototype={
$0(){var s,r
try{s=new TextDecoder("utf-8",{fatal:false})
return s}catch(r){}return null},
$S:56}
A.hS.prototype={
gbk(){return"us-ascii"},
df(a){return B.aV.b2(a)},
cl(a){var s
t.L.a(a)
s=B.aU.b2(a)
return s}}
A.Bt.prototype={
b2(a){var s,r,q,p=a.length,o=A.cD(0,null,p),n=new Uint8Array(o)
for(s=~this.a,r=0;r<o;++r){if(!(r<p))return A.i(a,r)
q=a.charCodeAt(r)
if((q&s)!==0)throw A.l(A.hR(a,"string","Contains invalid characters."))
if(!(r<o))return A.i(n,r)
n[r]=q}return n}}
A.ky.prototype={}
A.Bs.prototype={
b2(a){var s,r,q,p,o
t.L.a(a)
s=a.length
r=A.cD(0,null,s)
for(q=~this.b,p=0;p<r;++p){if(!(p<s))return A.i(a,p)
o=a[p]
if((o&q)!==0){if(!this.a)throw A.l(A.aD("Invalid value in input: "+o,null,null))
return this.iN(a,0,r)}}return A.fK(a,0,r)},
iN(a,b,c){var s,r,q,p,o
t.L.a(a)
for(s=~this.b,r=a.length,q=b,p="";q<c;++q){if(!(q<r))return A.i(a,q)
o=a[q]
p+=A.al((o&s)!==0?65533:o)}return p.charCodeAt(0)==0?p:p}}
A.kx.prototype={}
A.hV.prototype={
ks(a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",a1="Invalid base64 encoding length ",a2=a3.length
a5=A.cD(a4,a5,a2)
s=$.Hh()
for(r=s.length,q=a4,p=q,o=null,n=-1,m=-1,l=0;q<a5;q=k){k=q+1
if(!(q<a2))return A.i(a3,q)
j=a3.charCodeAt(q)
if(j===37){i=k+2
if(i<=a5){if(!(k<a2))return A.i(a3,k)
h=A.D6(a3.charCodeAt(k))
g=k+1
if(!(g<a2))return A.i(a3,g)
f=A.D6(a3.charCodeAt(g))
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
if(j===61)continue}j=e}if(d!==-2){if(o==null){o=new A.au("")
g=o}else g=o
g.a+=B.a.A(a3,p,q)
c=A.al(j)
g.a+=c
p=k
continue}}throw A.l(A.aD("Invalid base64 data",a3,q))}if(o!=null){a2=B.a.A(a3,p,a5)
a2=o.a+=a2
r=a2.length
if(n>=0)A.EV(a3,m,a5,n,l,r)
else{b=B.e.ao(r-1,4)+1
if(b===1)throw A.l(A.aD(a1,a3,a5))
while(b<4){a2+="="
o.a=a2;++b}}a2=o.a
return B.a.bn(a3,a4,a5,a2.charCodeAt(0)==0?a2:a2)}a=a5-a4
if(n>=0)A.EV(a3,m,a5,n,l,a)
else{b=B.e.ao(a,4)
if(b===1)throw A.l(A.aD(a1,a3,a5))
if(b>1)a3=B.a.bn(a3,a5,a5,b===2?"==":"=")}return a3}}
A.lM.prototype={}
A.lS.prototype={}
A.jj.prototype={
t(a,b){var s,r,q,p,o,n=this
t.fm.a(b)
s=n.b
r=n.c
q=J.ad(b)
if(q.gl(b)>s.length-r){s=n.b
p=q.gl(b)+s.length-1
p|=B.e.cd(p,1)
p|=p>>>2
p|=p>>>4
p|=p>>>8
o=new Uint8Array((((p|p>>>16)>>>0)+1)*2)
s=n.b
B.P.cN(o,0,s.length,s)
n.b=o}s=n.b
r=n.c
B.P.cN(s,r,r+q.gl(b),b)
n.c=n.c+q.gl(b)},
d9(){this.a.$1(B.P.b0(this.b,0,this.c))}}
A.cq.prototype={}
A.i4.prototype={}
A.cX.prototype={}
A.fl.prototype={
n(a){var s=A.ic(this.a)
return(this.b!=null?"Converting object to an encodable object failed:":"Converting object did not return an encodable object:")+" "+s}}
A.ir.prototype={
n(a){return"Cyclic error in JSON stringify"}}
A.iq.prototype={
bh(a,b){var s=A.Ln(a,this.gjW().a)
return s},
bi(a,b){var s=A.JM(a,this.gk_().b,null)
return s},
gk_(){return B.bf},
gjW(){return B.be}}
A.mR.prototype={}
A.mQ.prototype={}
A.z8.prototype={
hF(a){var s,r,q,p,o,n,m=a.length
for(s=this.c,r=0,q=0;q<m;++q){p=a.charCodeAt(q)
if(p>92){if(p>=55296){o=p&64512
if(o===55296){n=q+1
n=!(n<m&&(a.charCodeAt(n)&64512)===56320)}else n=!1
if(!n)if(o===56320){o=q-1
o=!(o>=0&&(a.charCodeAt(o)&64512)===55296)}else o=!1
else o=!0
if(o){if(q>r)s.a+=B.a.A(a,r,q)
r=q+1
o=A.al(92)
s.a+=o
o=A.al(117)
s.a+=o
o=A.al(100)
s.a+=o
o=p>>>8&15
o=A.al(o<10?48+o:87+o)
s.a+=o
o=p>>>4&15
o=A.al(o<10?48+o:87+o)
s.a+=o
o=p&15
o=A.al(o<10?48+o:87+o)
s.a+=o}}continue}if(p<32){if(q>r)s.a+=B.a.A(a,r,q)
r=q+1
o=A.al(92)
s.a+=o
switch(p){case 8:o=A.al(98)
s.a+=o
break
case 9:o=A.al(116)
s.a+=o
break
case 10:o=A.al(110)
s.a+=o
break
case 12:o=A.al(102)
s.a+=o
break
case 13:o=A.al(114)
s.a+=o
break
default:o=A.al(117)
s.a+=o
o=A.al(48)
s.a=(s.a+=o)+o
o=p>>>4&15
o=A.al(o<10?48+o:87+o)
s.a+=o
o=p&15
o=A.al(o<10?48+o:87+o)
s.a+=o
break}}else if(p===34||p===92){if(q>r)s.a+=B.a.A(a,r,q)
r=q+1
o=A.al(92)
s.a+=o
o=A.al(p)
s.a+=o}}if(r===0)s.a+=a
else if(r<m)s.a+=B.a.A(a,r,m)},
dW(a){var s,r,q,p
for(s=this.a,r=s.length,q=0;q<r;++q){p=s[q]
if(a==null?p==null:a===p)throw A.l(new A.ir(a,null))}B.b.t(s,a)},
dI(a){var s,r,q,p,o=this
if(o.hE(a))return
o.dW(a)
try{s=o.b.$1(a)
if(!o.hE(s)){q=A.Fc(a,null,o.gfG())
throw A.l(q)}q=o.a
if(0>=q.length)return A.i(q,-1)
q.pop()}catch(p){r=A.ae(p)
q=A.Fc(a,r,o.gfG())
throw A.l(q)}},
hE(a){var s,r,q=this
if(typeof a=="number"){if(!isFinite(a))return!1
q.c.a+=B.f.n(a)
return!0}else if(a===!0){q.c.a+="true"
return!0}else if(a===!1){q.c.a+="false"
return!0}else if(a==null){q.c.a+="null"
return!0}else if(typeof a=="string"){s=q.c
s.a+='"'
q.hF(a)
s.a+='"'
return!0}else if(t.j.b(a)){q.dW(a)
q.l_(a)
s=q.a
if(0>=s.length)return A.i(s,-1)
s.pop()
return!0}else if(t.f.b(a)){q.dW(a)
r=q.l0(a)
s=q.a
if(0>=s.length)return A.i(s,-1)
s.pop()
return r}else return!1},
l_(a){var s,r,q=this.c
q.a+="["
s=J.ad(a)
if(s.gX(a)){this.dI(s.h(a,0))
for(r=1;r<s.gl(a);++r){q.a+=","
this.dI(s.h(a,r))}}q.a+="]"},
l0(a){var s,r,q,p,o,n,m=this,l={}
if(a.gL(a)){m.c.a+="{}"
return!0}s=a.gl(a)*2
r=A.bc(s,null,!1,t.X)
q=l.a=0
l.b=!0
a.ah(0,new A.z9(l,r))
if(!l.b)return!1
p=m.c
p.a+="{"
for(o='"';q<s;q+=2,o=',"'){p.a+=o
m.hF(A.n(r[q]))
p.a+='":'
n=q+1
if(!(n<s))return A.i(r,n)
m.dI(r[n])}p.a+="}"
return!0}}
A.z9.prototype={
$2(a,b){var s,r
if(typeof a!="string")this.a.b=!1
s=this.b
r=this.a
B.b.j(s,r.a++,a)
B.b.j(s,r.a++,b)},
$S:60}
A.z7.prototype={
gfG(){var s=this.c.a
return s.charCodeAt(0)==0?s:s}}
A.it.prototype={
gbk(){return"iso-8859-1"},
df(a){return B.bh.b2(a)},
cl(a){var s
t.L.a(a)
s=B.bg.b2(a)
return s}}
A.mT.prototype={}
A.mS.prototype={}
A.jd.prototype={
gbk(){return"utf-8"},
cl(a){t.L.a(a)
return B.dj.b2(a)},
df(a){return B.b5.b2(a)}}
A.nB.prototype={
b2(a){var s,r,q,p=a.length,o=A.cD(0,null,p)
if(o===0)return new Uint8Array(0)
s=new Uint8Array(o*3)
r=new A.Bz(s)
if(r.iU(a,0,o)!==o){q=o-1
if(!(q>=0&&q<p))return A.i(a,q)
r.eh()}return B.P.b0(s,0,r.b)}}
A.Bz.prototype={
eh(){var s,r=this,q=r.c,p=r.b,o=r.b=p+1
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
jz(a,b){var s,r,q,p,o,n=this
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
return!0}else{n.eh()
return!1}},
iU(a,b,c){var s,r,q,p,o,n,m,l,k=this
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
if(k.jz(n,a.charCodeAt(m)))o=m}else if(m===56320){if(k.b+3>q)break
k.eh()}else if(n<=2047){m=k.b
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
A.nA.prototype={
b2(a){return new A.Bw(this.a).iM(t.L.a(a),0,null,!0)}}
A.Bw.prototype={
iM(a,b,c,d){var s,r,q,p,o,n,m,l=this
t.L.a(a)
s=A.cD(b,c,J.aq(a))
if(b===s)return""
if(a instanceof Uint8Array){r=a
q=r
p=0}else{q=A.Ku(a,b,s)
s-=b
p=b
b=0}if(s-b>=15){o=l.a
n=A.Kt(o,q,b,s)
if(n!=null){if(!o)return n
if(n.indexOf("\ufffd")<0)return n}}n=l.e3(q,b,s,!0)
o=l.b
if((o&1)!==0){m=A.Kv(o)
l.b=0
throw A.l(A.aD(m,a,p+l.c))}return n},
e3(a,b,c,d){var s,r,q=this
if(c-b>1000){s=B.e.ai(b+c,2)
r=q.e3(a,b,s,!1)
if((q.b&1)!==0)return r
return r+q.e3(a,s,c,d)}return q.jV(a,b,c,d)},
jV(a,b,a0,a1){var s,r,q,p,o,n,m,l,k=this,j="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFFFFFFFFFFFFFFFFGGGGGGGGGGGGGGGGHHHHHHHHHHHHHHHHHHHHHHHHHHHIHHHJEEBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKCCCCCCCCCCCCDCLONNNMEEEEEEEEEEE",i=" \x000:XECCCCCN:lDb \x000:XECCCCCNvlDb \x000:XECCCCCN:lDb AAAAA\x00\x00\x00\x00\x00AAAAA00000AAAAA:::::AAAAAGG000AAAAA00KKKAAAAAG::::AAAAA:IIIIAAAAA000\x800AAAAA\x00\x00\x00\x00 AAAAA",h=65533,g=k.b,f=k.c,e=new A.au(""),d=b+1,c=a.length
if(!(b>=0&&b<c))return A.i(a,b)
s=a[b]
A:for(r=k.a;;){for(;;d=o){if(!(s>=0&&s<256))return A.i(j,s)
q=j.charCodeAt(s)&31
f=g<=32?s&61694>>>q:(s&63|f<<6)>>>0
p=g+q
if(!(p>=0&&p<144))return A.i(i,p)
g=i.charCodeAt(p)
if(g===0){p=A.al(f)
e.a+=p
if(d===a0)break A
break}else if((g&1)!==0){if(r)switch(g){case 69:case 67:p=A.al(h)
e.a+=p
break
case 65:p=A.al(h)
e.a+=p;--d
break
default:p=A.al(h)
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
p=A.al(a[l])
e.a+=p}else{p=A.fK(a,d,n)
e.a+=p}if(n===a0)break A
d=o}else d=o}if(a1&&g>32)if(r){c=A.al(h)
e.a+=c}else{k.b=77
k.c=a0
return""}k.b=g
k.c=f
c=e.a
return c.charCodeAt(0)==0?c:c}}
A.i5.prototype={
$0(){var s=this
return A.X(A.ak("("+s.a+", "+s.b+", "+s.c+", "+s.d+", "+s.e+", "+s.f+", "+s.r+", "+s.w+")",null))},
$S:148}
A.b_.prototype={
P(a,b){if(b==null)return!1
return b instanceof A.b_&&this.a===b.a&&this.b===b.b&&this.c===b.c},
gM(a){return A.cA(this.a,this.b,B.o,B.o)},
a5(a,b){var s
t.cs.a(b)
s=B.e.a5(this.a,b.a)
if(s!==0)return s
return B.e.a5(this.b,b.b)},
n(a){var s=this,r=A.I_(A.bH(s)),q=A.i6(A.cB(s)),p=A.i6(A.fz(s)),o=A.i6(A.DV(s)),n=A.i6(A.DW(s)),m=A.i6(A.Io(s)),l=A.F2(A.In(s)),k=s.b,j=k===0?"":A.F2(k)
k=r+"-"+q
if(s.c)return k+"-"+p+" "+o+":"+n+":"+m+"."+l+j+"Z"
else return k+"-"+p+" "+o+":"+n+":"+m+"."+l+j},
$iax:1}
A.c4.prototype={
P(a,b){if(b==null)return!1
return b instanceof A.c4&&this.a===b.a},
gM(a){return B.e.gM(this.a)},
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
$iax:1}
A.vP.prototype={
n(a){return this.b1()}}
A.an.prototype={
gc_(){return A.Im(this)}}
A.hT.prototype={
n(a){var s=this.a
if(s!=null)return"Assertion failed: "+A.ic(s)
return"Assertion failed"}}
A.cL.prototype={}
A.bN.prototype={
ge5(){return"Invalid argument"+(!this.a?"(s)":"")},
ge4(){return""},
n(a){var s=this,r=s.c,q=r==null?"":" ("+r+")",p=s.d,o=p==null?"":": "+A.a(p),n=s.ge5()+q+o
if(!s.a)return n
return n+s.ge4()+": "+A.ic(s.geG())},
geG(){return this.b}}
A.en.prototype={
geG(){return A.aw(this.b)},
ge5(){return"RangeError"},
ge4(){var s,r=this.e,q=this.f
if(r==null)s=q!=null?": Not less than or equal to "+A.a(q):""
else if(q==null)s=": Not greater than or equal to "+A.a(r)
else if(q>r)s=": Not in inclusive range "+A.a(r)+".."+A.a(q)
else s=q<r?": Valid value range is empty":": Only valid value is "+A.a(r)
return s}}
A.ii.prototype={
geG(){return A.I(this.b)},
ge5(){return"RangeError"},
ge4(){if(A.I(this.b)<0)return": index must not be negative"
var s=this.f
if(s===0)return": no indices are valid"
return": index should be less than "+s},
gl(a){return this.f}}
A.fN.prototype={
n(a){return"Unsupported operation: "+this.a}}
A.j7.prototype={
n(a){return"UnimplementedError: "+this.a}}
A.cI.prototype={
n(a){return"Bad state: "+this.a}}
A.i3.prototype={
n(a){var s=this.a
if(s==null)return"Concurrent modification during iteration."
return"Concurrent modification during iteration: "+A.ic(s)+"."}}
A.iG.prototype={
n(a){return"Out of Memory"},
gc_(){return null},
$ian:1}
A.fI.prototype={
n(a){return"Stack Overflow"},
gc_(){return null},
$ian:1}
A.jA.prototype={
n(a){return"Exception: "+this.a},
$iaP:1}
A.bj.prototype={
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
k=""}return g+l+B.a.A(e,i,j)+k+"\n"+B.a.b_(" ",f-i+l.length)+"^\n"}else return f!=null?g+(" (at offset "+A.a(f)+")"):g},
$iaP:1,
geI(){return this.a},
gcP(){return this.b},
gaf(){return this.c}}
A.p.prototype={
ci(a,b){return A.lZ(this,A.z(this).i("p.E"),b)},
aW(a,b,c){var s=A.z(this)
return A.fq(this,s.F(c).i("1(p.E)").a(b),s.i("p.E"),c)},
q(a,b){var s
for(s=this.gD(this);s.m();)if(J.j(s.gp(),b))return!0
return!1},
az(a,b,c,d){var s,r
d.a(b)
A.z(this).F(d).i("1(1,p.E)").a(c)
for(s=this.gD(this),r=b;s.m();)r=c.$2(r,s.gp())
return r},
B(a,b){var s,r,q=this.gD(this)
if(!q.m())return""
s=J.bo(q.gp())
if(!q.m())return s
if(b.length===0){r=s
do r+=J.bo(q.gp())
while(q.m())}else{r=s
do r=r+b+J.bo(q.gp())
while(q.m())}return r.charCodeAt(0)==0?r:r},
aZ(a,b){var s=A.z(this).i("p.E")
if(b)s=A.R(this,s)
else{s=A.R(this,s)
s.$flags=1
s=s}return s},
b8(a){return this.aZ(0,!0)},
gl(a){var s,r=this.gD(this)
for(s=0;r.m();)++s
return s},
gL(a){return!this.gD(this).m()},
gX(a){return!this.gL(this)},
aS(a,b){return A.j4(this,b,A.z(this).i("p.E"))},
aB(a,b){return A.Fw(this,b,A.z(this).i("p.E"))},
gC(a){var s=this.gD(this)
if(!s.m())throw A.l(A.af())
return s.gp()},
a0(a,b){var s,r
A.aE(b,"index")
s=this.gD(this)
for(r=b;s.m();){if(r===0)return s.gp();--r}throw A.l(A.mI(b,b-r,this,"index"))},
n(a){return A.I8(this,"(",")")}}
A.V.prototype={
n(a){return"MapEntry("+A.a(this.a)+": "+A.a(this.b)+")"}}
A.ao.prototype={
gM(a){return A.F.prototype.gM.call(this,0)},
n(a){return"null"}}
A.F.prototype={$iF:1,
P(a,b){return this===b},
gM(a){return A.ek(this)},
n(a){return"Instance of '"+A.iL(this)+"'"},
gab(a){return A.bL(this)},
toString(){return this.n(this)}}
A.jW.prototype={
n(a){return""},
$ibl:1}
A.nl.prototype={
gjZ(){var s,r=this.b
if(r==null)r=$.DX.$0()
s=r-this.a
if($.EH()===1000)return s
return B.e.ai(s,1000)}}
A.au.prototype={
gl(a){return this.a.length},
n(a){var s=this.a
return s.charCodeAt(0)==0?s:s},
$iIA:1}
A.nz.prototype={
$2(a,b){throw A.l(A.aD("Illegal IPv6 address, "+a,this.a,b))},
$S:152}
A.hA.prototype={
gfU(){var s,r,q,p,o=this,n=o.w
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
gkG(){var s,r,q,p=this,o=p.x
if(o===$){s=p.e
r=s.length
if(r!==0){if(0>=r)return A.i(s,0)
r=s.charCodeAt(0)===47}else r=!1
if(r)s=B.a.N(s,1)
q=s.length===0?B.O:A.Ff(new A.U(A.c(s.split("/"),t.s),t.ha.a(A.GF()),t.iZ),t.N)
p.x!==$&&A.GY()
o=p.x=q}return o},
gM(a){var s,r=this,q=r.y
if(q===$){s=B.a.gM(r.gfU())
r.y!==$&&A.GY()
r.y=s
q=s}return q},
geY(){return this.b},
gbz(){var s=this.c
if(s==null)return""
if(B.a.E(s,"[")&&!B.a.a1(s,"v",1))return B.a.A(s,1,s.length-1)
return s},
gb6(){var s=this.d
return s==null?A.G2(this.a):s},
gcC(){var s=this.f
return s==null?"":s},
gdm(){var s=this.r
return s==null?"":s},
kh(a){var s=this.a
if(a.length!==s.length)return!1
return A.KG(a,s,0)>=0},
hA(a){var s,r,q,p,o,n,m,l,k=this,j=k.a
if(a!=null){a=A.Ec(a,0,a.length)
s=a!==j}else{a=j
s=!1}r=a==="file"
q=k.b
p=k.d
if(s)p=A.Bv(p,a)
o=k.c
if(!(o!=null))o=q.length!==0||p!=null||r?"":null
n=k.e
if(!r)m=o!=null&&n.length!==0
else m=!0
if(m&&!B.a.E(n,"/"))n="/"+n
l=n
return A.hB(a,q,o,p,l,k.f,k.r)},
fA(a,b){var s,r,q,p,o,n,m,l,k
for(s=0,r=0;B.a.a1(b,"../",r);){r+=3;++s}q=B.a.cv(a,"/")
p=a.length
for(;;){if(!(q>0&&s>0))break
o=B.a.dw(a,"/",q-1)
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
q=o}return B.a.bn(a,q+1,null,B.a.N(b,r-3*s))},
b7(a){return this.cH(A.jb(a))},
cH(a){var s,r,q,p,o,n,m,l,k,j,i,h=this
if(a.gav().length!==0)return a
else{s=h.a
if(a.geC()){r=a.hA(s)
return r}else{q=h.b
p=h.c
o=h.d
n=h.e
if(a.ghk())m=a.gdn()?a.gcC():h.f
else{l=A.Ks(h,n)
if(l>0){k=B.a.A(n,0,l)
n=a.geB()?k+A.dT(a.gaM()):k+A.dT(h.fA(B.a.N(n,k.length),a.gaM()))}else if(a.geB())n=A.dT(a.gaM())
else if(n.length===0)if(p==null)n=s.length===0?a.gaM():A.dT(a.gaM())
else n=A.dT("/"+a.gaM())
else{j=h.fA(n,a.gaM())
r=s.length===0
if(!r||p!=null||B.a.E(n,"/"))n=A.dT(j)
else n=A.Ee(j,!r||p!=null)}m=a.gdn()?a.gcC():null}}}i=a.geD()?a.gdm():null
return A.hB(s,q,p,o,n,m,i)},
geC(){return this.c!=null},
gdn(){return this.f!=null},
geD(){return this.r!=null},
ghk(){return this.e.length===0},
geB(){return B.a.E(this.e,"/")},
eW(){var s,r=this,q=r.a
if(q!==""&&q!=="file")throw A.l(A.am("Cannot extract a file path from a "+q+" URI"))
q=r.f
if((q==null?"":q)!=="")throw A.l(A.am(u.y))
q=r.r
if((q==null?"":q)!=="")throw A.l(A.am(u.l))
if(r.c!=null&&r.gbz()!=="")A.X(A.am(u.j))
s=r.gkG()
A.Kn(s,!1)
q=A.no(B.a.E(r.e,"/")?"/":"",s,"/")
q=q.charCodeAt(0)==0?q:q
return q},
n(a){return this.gfU()},
P(a,b){var s,r,q,p=this
if(b==null)return!1
if(p===b)return!0
s=!1
if(t.jJ.b(b))if(p.a===b.gav())if(p.c!=null===b.geC())if(p.b===b.geY())if(p.gbz()===b.gbz())if(p.gb6()===b.gb6())if(p.e===b.gaM()){r=p.f
q=r==null
if(!q===b.gdn()){if(q)r=""
if(r===b.gcC()){r=p.r
q=r==null
if(!q===b.geD()){s=q?"":r
s=s===b.gdm()}}}}return s},
$ij9:1,
gav(){return this.a},
gaM(){return this.e}}
A.nx.prototype={
ghD(){var s,r,q,p,o=this,n=null,m=o.c
if(m==null){m=o.b
if(0>=m.length)return A.i(m,0)
s=o.a
m=m[0]+1
r=B.a.b4(s,"?",m)
q=s.length
if(r>=0){p=A.hC(s,r+1,q,256,!1,!1)
q=r}else p=n
m=o.c=new A.jn("data","",n,n,A.hC(s,m,q,128,!1,!1),p,n)}return m},
n(a){var s,r=this.b
if(0>=r.length)return A.i(r,0)
s=this.a
return r[0]===-1?"data:"+s:s}}
A.bJ.prototype={
geC(){return this.c>0},
geE(){return this.c>0&&this.d+1<this.e},
gdn(){return this.f<this.r},
geD(){return this.r<this.a.length},
geB(){return B.a.a1(this.a,"/",this.e)},
ghk(){return this.e===this.f},
gav(){var s=this.w
return s==null?this.w=this.iK():s},
iK(){var s,r=this,q=r.b
if(q<=0)return""
s=q===4
if(s&&B.a.E(r.a,"http"))return"http"
if(q===5&&B.a.E(r.a,"https"))return"https"
if(s&&B.a.E(r.a,"file"))return"file"
if(q===7&&B.a.E(r.a,"package"))return"package"
return B.a.A(r.a,0,q)},
geY(){var s=this.c,r=this.b+3
return s>r?B.a.A(this.a,r,s-1):""},
gbz(){var s=this.c
return s>0?B.a.A(this.a,s,this.d):""},
gb6(){var s,r=this
if(r.geE())return A.hI(B.a.A(r.a,r.d+1,r.e))
s=r.b
if(s===4&&B.a.E(r.a,"http"))return 80
if(s===5&&B.a.E(r.a,"https"))return 443
return 0},
gaM(){return B.a.A(this.a,this.e,this.f)},
gcC(){var s=this.f,r=this.r
return s<r?B.a.A(this.a,s+1,r):""},
gdm(){var s=this.r,r=this.a
return s<r.length?B.a.N(r,s+1):""},
fw(a){var s=this.d+1
return s+a.length===this.e&&B.a.a1(this.a,a,s)},
kO(){var s=this,r=s.r,q=s.a
if(r>=q.length)return s
return new A.bJ(B.a.A(q,0,r),s.b,s.c,s.d,s.e,s.f,r,s.w)},
hA(a){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=null
if(a!=null){a=A.Ec(a,0,a.length)
s=!(h.b===a.length&&B.a.E(h.a,a))}else{a=h.gav()
s=!1}r=a==="file"
q=h.c
p=q>0?B.a.A(h.a,h.b+3,q):""
o=h.geE()?h.gb6():g
if(s)o=A.Bv(o,a)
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
i=m<q.length?B.a.N(q,m+1):g
return A.hB(a,p,n,o,l,j,i)},
b7(a){return this.cH(A.jb(a))},
cH(a){if(a instanceof A.bJ)return this.jh(this,a)
return this.fX().cH(a)},
jh(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=b.b
if(c>0)return b
s=b.c
if(s>0){r=a.b
if(r<=0)return b
q=r===4
if(q&&B.a.E(a.a,"file"))p=b.e!==b.f
else if(q&&B.a.E(a.a,"http"))p=!b.fw("80")
else p=!(r===5&&B.a.E(a.a,"https"))||!b.fw("443")
if(p){o=r+1
return new A.bJ(B.a.A(a.a,0,o)+B.a.N(b.a,c+1),r,s+o,b.d+o,b.e+o,b.f+o,b.r+o,a.w)}else return this.fX().cH(b)}n=b.e
c=b.f
if(n===c){s=b.r
if(c<s){r=a.f
o=r-c
return new A.bJ(B.a.A(a.a,0,r)+B.a.N(b.a,c),a.b,a.c,a.d,a.e,c+o,s+o,a.w)}c=b.a
if(s<c.length){r=a.r
return new A.bJ(B.a.A(a.a,0,r)+B.a.N(c,s),a.b,a.c,a.d,a.e,a.f,s+(r-s),a.w)}return a.kO()}s=b.a
if(B.a.a1(s,"/",n)){m=a.e
l=A.FV(this)
k=l>0?l:m
o=k-n
return new A.bJ(B.a.A(a.a,0,k)+B.a.N(s,n),a.b,a.c,a.d,m,c+o,b.r+o,a.w)}j=a.e
i=a.f
if(j===i&&a.c>0){while(B.a.a1(s,"../",n))n+=3
o=j-n+1
return new A.bJ(B.a.A(a.a,0,j)+"/"+B.a.N(s,n),a.b,a.c,a.d,j,c+o,b.r+o,a.w)}h=a.a
l=A.FV(this)
if(l>=0)g=l
else for(g=j;B.a.a1(h,"../",g);)g+=3
f=0
for(;;){e=n+3
if(!(e<=c&&B.a.a1(s,"../",n)))break;++f
n=e}for(r=h.length,d="";i>g;){--i
if(!(i>=0&&i<r))return A.i(h,i)
if(h.charCodeAt(i)===47){if(f===0){d="/"
break}--f
d="/"}}if(i===g&&a.b<=0&&!B.a.a1(h,"/",j)){n-=f*3
d=""}o=i-n+d.length
return new A.bJ(B.a.A(h,0,i)+d+B.a.N(s,n),a.b,a.c,a.d,j,c+o,b.r+o,a.w)},
eW(){var s,r=this,q=r.b
if(q>=0){s=!(q===4&&B.a.E(r.a,"file"))
q=s}else q=!1
if(q)throw A.l(A.am("Cannot extract a file path from a "+r.gav()+" URI"))
q=r.f
s=r.a
if(q<s.length){if(q<r.r)throw A.l(A.am(u.y))
throw A.l(A.am(u.l))}if(r.c<r.d)A.X(A.am(u.j))
q=B.a.A(s,r.e,q)
return q},
gM(a){var s=this.x
return s==null?this.x=B.a.gM(this.a):s},
P(a,b){if(b==null)return!1
if(this===b)return!0
return t.jJ.b(b)&&this.a===b.n(0)},
fX(){var s=this,r=null,q=s.gav(),p=s.geY(),o=s.c>0?s.gbz():r,n=s.geE()?s.gb6():r,m=s.a,l=s.f,k=B.a.A(m,s.e,l),j=s.r
l=l<j?s.gcC():r
return A.hB(q,p,o,n,k,l,j<m.length?s.gdm():r)},
n(a){return this.a},
$ij9:1}
A.jn.prototype={}
A.iE.prototype={
n(a){return"Promise was rejected with a value of `"+(this.a?"undefined":"null")+"`."},
$iaP:1}
A.Dc.prototype={
$1(a){var s,r,q,p
if(A.Gp(a))return a
s=this.a
if(s.V(a))return s.h(0,a)
if(t.f.b(a)){r={}
s.j(0,a,r)
for(s=a.ga6(),s=s.gD(s);s.m();){q=s.gp()
r[q]=this.$1(a.h(0,q))}return r}else if(t.e7.b(a)){p=[]
s.j(0,a,p)
B.b.u(p,J.DG(a,this,t.z))
return p}else return a},
$S:153}
A.Dh.prototype={
$1(a){return this.a.aR(this.b.i("0/?").a(a))},
$S:35}
A.Di.prototype={
$1(a){if(a==null)return this.a.bu(new A.iE(a===undefined))
return this.a.bu(a)},
$S:35}
A.a_.prototype={
h(a,b){var s,r=this
if(!r.e8(b))return null
s=r.c.h(0,r.a.$1(r.$ti.i("a_.K").a(b)))
return s==null?null:s.b},
j(a,b,c){var s=this,r=s.$ti
r.i("a_.K").a(b)
r.i("a_.V").a(c)
if(!s.e8(b))return
s.c.j(0,s.a.$1(b),new A.V(b,c,r.i("V<a_.K,a_.V>")))},
u(a,b){this.$ti.i("B<a_.K,a_.V>").a(b).ah(0,new A.lV(this))},
H(a,b,c){return this.c.H(0,b,c)},
V(a){var s=this
if(!s.e8(a))return!1
return s.c.V(s.a.$1(s.$ti.i("a_.K").a(a)))},
gae(){var s=this.c,r=A.z(s).i("aG<1,2>"),q=this.$ti.i("V<a_.K,a_.V>")
return A.fq(new A.aG(s,r),r.F(q).i("1(p.E)").a(new A.lW(this)),r.i("p.E"),q)},
ah(a,b){this.c.ah(0,new A.lX(this,this.$ti.i("~(a_.K,a_.V)").a(b)))},
gL(a){return this.c.a===0},
gX(a){return this.c.a!==0},
ga6(){var s=this.c,r=A.z(s).i("bU<2>"),q=this.$ti.i("a_.K")
return A.fq(new A.bU(s,r),r.F(q).i("1(p.E)").a(new A.lY(this)),r.i("p.E"),q)},
gl(a){return this.c.a},
n(a){return A.mY(this)},
e8(a){return this.$ti.i("a_.K").b(a)},
$iB:1}
A.lV.prototype={
$2(a,b){var s=this.a,r=s.$ti
r.i("a_.K").a(a)
r.i("a_.V").a(b)
s.j(0,a,b)
return b},
$S(){return this.a.$ti.i("~(a_.K,a_.V)")}}
A.lW.prototype={
$1(a){var s=this.a.$ti,r=s.i("V<a_.C,V<a_.K,a_.V>>").a(a).b
return new A.V(r.a,r.b,s.i("V<a_.K,a_.V>"))},
$S(){return this.a.$ti.i("V<a_.K,a_.V>(V<a_.C,V<a_.K,a_.V>>)")}}
A.lX.prototype={
$2(a,b){var s=this.a.$ti
s.i("a_.C").a(a)
s.i("V<a_.K,a_.V>").a(b)
return this.b.$2(b.a,b.b)},
$S(){return this.a.$ti.i("~(a_.C,V<a_.K,a_.V>)")}}
A.lY.prototype={
$1(a){return this.a.$ti.i("V<a_.K,a_.V>").a(a).a},
$S(){return this.a.$ti.i("a_.K(V<a_.K,a_.V>)")}}
A.iN.prototype={}
A.hW.prototype={
cb(a,b,c,d,e){var s=0,r=A.w(t.cD),q,p=this,o,n,m
var $async$cb=A.x(function(f,g){if(f===1)return A.t(g,r)
for(;;)switch(s){case 0:n=A.Iu(a,b)
if(typeof d=="string")n.sjI(d)
else if(t.j.b(d)){o=t.L.a(J.bn(d,t.S))
n.f9()
n.y=A.EF(o)}else{o=A.ak('Invalid request body "'+A.a(d)+'".',null)
throw A.l(o)}m=A
s=3
return A.h(p.bq(n),$async$cb)
case 3:q=m.nf(g)
s=1
break
case 1:return A.u(q,r)}})
return A.v($async$cb,r)},
$iF_:1}
A.f0.prototype={
by(){if(this.w)throw A.l(A.bm("Can't finalize a finalized Request."))
this.w=!0
return B.aW},
n(a){return this.a+" "+this.b.n(0)}}
A.lN.prototype={
$2(a,b){return A.n(a).toLowerCase()===A.n(b).toLowerCase()},
$S:154}
A.lO.prototype={
$1(a){return B.a.gM(A.n(a).toLowerCase())},
$S:25}
A.lP.prototype={
f5(a,b,c,d,e,f,g){var s=this.b
if(s<100)throw A.l(A.ak("Invalid status code "+s+".",null))
else{s=this.d
if(s!=null&&s<0)throw A.l(A.ak("Invalid content length "+A.a(s)+".",null))}}}
A.ne.prototype={
b1(){return"RequestCredentials."+this.b}}
A.hX.prototype={
bq(a){return this.hX(a)},
hX(b6){var s=0,r=A.w(t.hL),q,p=2,o=[],n=[],m=this,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5
var $async$bq=A.x(function(b7,b8){if(b7===1){o.push(b8)
s=p}for(;;)switch(s){case 0:b2=v.G
b3=A.m(new b2.AbortController())
b4=m.c
B.b.t(b4,b3)
l=null
b6.i2()
a4=t.oU
a5=new A.d5(null,null,null,null,a4)
a6=a4.c.a(b6.y)
a5.fp().t(0,new A.dK(a6,a4.i("dK<1>")))
a5.fc()
s=3
return A.h(new A.e2(new A.ex(a5,a4.i("ex<1>"))).hB(),$async$bq)
case 3:k=b8
p=5
j=b6
i=null
h=!1
g=null
a4=b6.b
a7=a4.n(0)
a5=!J.cU(k)?k:null
a6=t.N
f=A.r(a6,t.K)
e=b6.y.length
d=null
if(e!=null){d=e
J.aO(f,"content-length",d)}for(a8=b6.r,a8=new A.aG(a8,A.z(a8).i("aG<1,2>")).gD(0);a8.m();){a9=a8.d
a9.toString
c=a9
J.aO(f,c.a,c.b)}f=A.Db(f)
f.toString
A.m(f)
a8=A.m(b3.signal)
s=8
return A.h(A.de(A.m(b2.fetch(a7,{method:b6.a,headers:f,body:a5,credentials:"same-origin",redirect:"follow",signal:a8})),t.m),$async$bq)
case 8:b=b8
a=A.a5(A.m(b.headers).get("content-length"))
a0=a!=null?A.em(a,null):null
if(a0==null&&a!=null){f=A.HR("Invalid content-length header ["+a+"].",a4)
throw A.l(f)}a1=A.r(a6,a6)
f=A.m(b.headers)
b2=new A.lQ(a1)
if(typeof b2=="function")A.X(A.ak("Attempting to rewrap a JS function.",null))
b0=function(b9,c0){return function(c1,c2,c3){return b9(c0,c1,c2,c3,arguments.length)}}(A.KE,b2)
b0[$.kd()]=b2
f.forEach(b0)
f=l
f=f==null?null:J.Hz(f)
f=A.KA(a4,b,f)
a4=A.I(b.status)
b2=a1
a5=a0
A.jb(A.n(b.url))
a6=A.n(b.statusText)
f=new A.j0(A.MD(f),b6,a4,a6,a5,b2,!1,!0)
f.f5(a4,a5,b2,!1,!0,a6,b6)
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
a3=A.b4(b5)
f=l
if(f!=null)f.a=null
A.Gs(a2,a3,b6.b)
n.push(7)
s=6
break
case 4:n=[2]
case 6:p=2
B.b.U(b4,b3)
s=n.pop()
break
case 7:case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$bq,r)}}
A.lQ.prototype={
$3(a,b,c){A.n(a)
this.a.j(0,A.n(b).toLowerCase(),a)},
$2(a,b){return this.$3(a,b,null)},
$S:173}
A.BL.prototype={
$1(a){return A.eP(this.a,this.b,t.o1.a(a),this.c)},
$S:176}
A.Cg.prototype={
$0(){var s=this.a,r=s.a,q=null
if(r!=null){q=r
s.a=null
q.jR()}},
$S:0}
A.Ch.prototype={
$0(){var s=0,r=A.w(t.H),q=1,p=[],o=this,n,m,l,k,j
var $async$$0=A.x(function(a,b){if(a===1){p.push(b)
s=q}for(;;)switch(s){case 0:k=o.b
if(k!=null)k.$0()
q=3
o.a.c=!0
s=6
return A.h(A.de(A.m(o.c.cancel()),t.X),$async$$0)
case 6:q=1
s=5
break
case 3:q=2
j=p.pop()
n=A.ae(j)
m=A.b4(j)
if(!o.a.b)A.Gs(n,m,o.d)
s=5
break
case 2:s=1
break
case 5:return A.u(null,r)
case 1:return A.t(p.at(-1),r)}})
return A.v($async$$0,r)},
$S:1}
A.e2.prototype={
hB(){var s=new A.Z($.W,t.jz),r=new A.aH(s,t.iq),q=new A.jj(new A.lU(r),new Uint8Array(1024))
this.bB(t.nw.a(q.gjB(q)),!0,q.gjO(),r.ghd())
return s}}
A.lU.prototype={
$1(a){return this.a.aR(new Uint8Array(A.BT(t.L.a(a))))},
$S:71}
A.dl.prototype={
n(a){var s=this.b.n(0)
return"ClientException: "+this.a+", uri="+s},
$iaP:1}
A.iM.prototype={
ger(){var s,r,q=this
if(q.gbd()==null||!q.gbd().c.a.V("charset"))return q.x
s=q.gbd().c.a.h(0,"charset")
s.toString
r=A.F4(s)
return r==null?A.X(A.aD('Unsupported encoding "'+s+'".',null,null)):r},
sjI(a){var s,r,q=this,p=t.L.a(q.ger().df(a))
q.f9()
q.y=A.EF(p)
s=q.gbd()
if(s==null){p=t.N
q.sbd(A.n_("text","plain",A.e(["charset",q.ger().gbk()],p,p)))}else{p=q.gbd()
if(p!=null){r=p.a
if(r!=="text"){p=r+"/"+p.b
p=p==="application/xml"||p==="application/xml-external-parsed-entity"||p==="application/xml-dtd"||B.a.aG(p,"+xml")}else p=!0}else p=!1
if(p&&!s.c.a.V("charset")){p=t.N
q.sbd(s.jK(A.e(["charset",q.ger().gbk()],p,p)))}}},
gbd(){var s=this.r.h(0,"content-type")
if(s==null)return null
return A.Fh(s)},
sbd(a){this.r.j(0,"content-type",a.n(0))},
f9(){if(!this.w)return
throw A.l(A.bm("Can't modify a finalized Request."))}}
A.iO.prototype={}
A.fJ.prototype={}
A.j0.prototype={}
A.f3.prototype={}
A.eh.prototype={
jK(a){var s,r
t.lG.a(a)
s=t.N
r=A.Ic(this.c,s,s)
r.u(0,a)
return A.n_(this.a,this.b,r)},
n(a){var s=new A.au(""),r=this.a
s.a=r
r+="/"
s.a=r
s.a=r+this.b
r=this.c
r.a.ah(0,r.$ti.i("~(1,2)").a(new A.n2(s)))
r=s.a
return r.charCodeAt(0)==0?r:r}}
A.n0.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this.a,i=new A.np(null,j),h=$.Hw()
i.dL(h)
s=$.Hv()
i.cn(s)
r=i.geH().h(0,0)
r.toString
i.cn("/")
i.cn(s)
q=i.geH().h(0,0)
q.toString
i.dL(h)
p=t.N
o=A.r(p,p)
for(;;){p=i.d=B.a.bD(";",j,i.c)
n=i.e=i.c
m=p!=null
p=m?i.e=i.c=p.gJ():n
if(!m)break
p=i.d=h.bD(0,j,p)
i.e=i.c
if(p!=null)i.e=i.c=p.gJ()
i.cn(s)
if(i.c!==i.e)i.d=null
p=i.d.h(0,0)
p.toString
i.cn("=")
n=i.d=s.bD(0,j,i.c)
l=i.e=i.c
m=n!=null
if(m){n=i.e=i.c=n.gJ()
l=n}else n=l
if(m){if(n!==l)i.d=null
n=i.d.h(0,0)
n.toString
k=n}else k=A.M6(i)
n=i.d=h.bD(0,j,i.c)
i.e=i.c
if(n!=null)i.e=i.c=n.gJ()
o.j(0,p,k)}i.k6()
return A.n_(r,q,o)},
$S:72}
A.n2.prototype={
$2(a,b){var s,r,q
A.n(a)
A.n(b)
s=this.a
s.a+="; "+a+"="
r=$.Ht()
r=r.b.test(b)
q=s.a
if(r){s.a=q+'"'
r=A.ED(b,$.Ho(),t.jt.a(t.po.a(new A.n1())),null)
s.a=(s.a+=r)+'"'}else s.a=q+b},
$S:70}
A.n1.prototype={
$1(a){return"\\"+A.a(a.h(0,0))},
$S:19}
A.CU.prototype={
$1(a){var s=a.h(0,1)
s.toString
return s},
$S:19}
A.f6.prototype={
en(){this.a$.e$.by()
this.ij()},
kP(a,b,c){t.l.a(c)
A.m(v.G.console).error("Error while building "+A.bL(a.gT()).n(0)+":\n"+A.a(b)+"\n\n"+c.n(0))}}
A.jk.prototype={}
A.bD.prototype={
b3(){},
skD(a){this.a=t.n2.a(a)},
$ifC:1}
A.i9.prototype={
gaH(){var s=this.d
s===$&&A.ck()
return s},
e2(a){var s,r,q=this,p=B.c6.h(0,a)
if(p==null){s=q.a
if(s==null)s=null
else s=s.gaH() instanceof $.DB()
s=s===!0}else s=!1
if(s){s=q.a
s=s==null?null:s.gaH()
if(s==null)s=A.m(s)
p=A.a5(s.namespaceURI)}s=q.a
r=s==null?null:s.dC(new A.m6(a))
if(r!=null){q.d!==$&&A.hK()
q.d=r
s=A.iD(A.m(r.childNodes))
s=A.R(s,s.$ti.i("p.E"))
q.d$=s
return}s=q.iO(a,p)
q.d!==$&&A.hK()
q.d=s},
iO(a,b){if(b!=null&&b!=="http://www.w3.org/1999/xhtml")return A.m(A.m(v.G.document).createElementNS(b,a))
return A.m(A.m(v.G.document).createElement(a))},
kV(a,b,a0,a1,a2){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=this,c=t.lG
c.a(a0)
c.a(a1)
t.oq.a(a2)
c=t.N
s=A.c7(c)
r=0
for(;;){q=d.d
q===$&&A.ck()
if(!(r<A.I(A.m(q.attributes).length)))break
s.t(0,A.n(A.L(A.m(q.attributes).item(r)).name));++r}A.lL(q,"id",a)
A.lL(q,"class",b==null||b.length===0?null:b)
if(a0==null||a0.a===0)p=null
else{p=A.z(a0).i("aG<1,2>")
p=A.fq(new A.aG(a0,p),p.i("b(p.E)").a(new A.m7()),p.i("p.E"),c).B(0,"; ")}A.lL(q,"style",p)
p=a1==null
if(!p&&a1.a!==0)for(o=new A.aG(a1,A.z(a1).i("aG<1,2>")).gD(0);o.m();){n=o.d
m=n.a
l=n.b
if(m==="value"){n=q instanceof $.Hm()
if(n){if(A.n(q.value)!==l)q.value=l
continue}n=q instanceof $.DC()
if(n){if(A.n(q.value)!==l)q.value=l
continue}}else if(m==="checked"){n=q instanceof $.DC()
if(n){k=A.n(q.type)
if("checkbox"===k||"radio"===k){j=l==="true"
if(A.ac(q.checked)!==j){q.checked=j
if(!j&&A.ac(q.hasAttribute("checked")))q.removeAttribute("checked")}continue}}}else if(m==="indeterminate"){n=q instanceof $.DC()
if(n)if(A.n(q.type)==="checkbox"){i=l==="true"
if(A.ac(q.indeterminate)!==i){q.indeterminate=i
if(!i&&A.ac(q.hasAttribute("indeterminate")))q.removeAttribute("indeterminate")}continue}}else{if(m==="open")n=l==="true"||l==="false"
else n=!1
if(n){h=l==="true"
n=q instanceof $.EM()
if(n){if(A.ac(q.open)!==h)if(h)q.open=!0
else q.close()
continue}n=q instanceof $.EL()
if(n){if(A.ac(q.open)!==h)q.open=h
continue}}}A.lL(q,m,l)}o=A.Ie(["id","class","style"],t.X)
p=p?null:new A.bb(a1,A.z(a1).i("bb<1>"))
if(p!=null)o.u(0,p)
g=s.jY(o)
if(g.q(0,"open")){s=q instanceof $.EM()
if(!s)s=q instanceof $.EL()
else s=!0}else s=!1
if(s)g.U(0,"open")
for(s=g.gD(g);s.m();)q.removeAttribute(s.gp())
if(a2!=null&&a2.a!==0){f=d.e
if(f==null)f=d.e=A.r(c,t.lL)
c=A.z(f).i("bb<1>")
e=A.mW(new A.bb(f,c),c.i("p.E"))
a2.ah(0,new A.m8(d,e,f))
for(c=A.JO(e,e.r,A.z(e).c),s=c.$ti.c;c.m();){q=c.d
q=f.U(0,q==null?s.a(q):q)
if(q!=null){p=q.c
if(p!=null)p.bg()
q.c=null}}}else d.fb()},
b3(){this.fb()
this.i4()},
fb(){var s,r,q,p=this.e
if(p!=null){for(s=new A.bT(p,p.r,p.e,A.z(p).i("bT<2>"));s.m();){r=s.d
q=r.c
if(q!=null)q.bg()
r.c=null}this.e=null}},
cf(a,b){this.h7(a,b)},
U(a,b){this.eS(b)},
$iFr:1}
A.m6.prototype={
$1(a){var s=a instanceof $.DB()
return s&&A.n(a.tagName).toLowerCase()===this.a},
$S:20}
A.m7.prototype={
$1(a){t.gc.a(a)
return a.a+": "+a.b},
$S:43}
A.m8.prototype={
$2(a,b){var s,r,q
A.n(a)
t.v.a(b)
this.b.U(0,a)
s=this.c
r=s.h(0,a)
if(r!=null)r.sk9(b)
else{q=this.a.d
q===$&&A.ck()
s.j(0,a,A.I3(q,a,b))}},
$S:84}
A.ib.prototype={
gaH(){var s=this.d
s===$&&A.ck()
return s},
e2(a){var s=this,r=s.a,q=r==null?null:r.dC(new A.m9())
if(q!=null){s.d!==$&&A.hK()
s.d=q
if(A.a5(q.textContent)!==a)q.textContent=a
return}r=A.m(new v.G.Text(a))
s.d!==$&&A.hK()
s.d=r},
cf(a,b){throw A.l(A.am("Text nodes cannot have children attached to them."))},
U(a,b){throw A.l(A.am(u.x))},
dC(a){t.bD.a(a)
return null},
by(){},
$iFt:1}
A.m9.prototype={
$1(a){var s=a instanceof $.Hn()
return s},
$S:20}
A.bR.prototype={
gcs(){var s,r
for(s=this.w$;s!=null;s=s.c){r=s instanceof A.bR?s.gcs():s.gaH()
if(r!=null||s===this.x$)return r}return null},
gdv(){var s,r
for(s=this.x$;s!=null;s=s.b){r=s instanceof A.bR?s.gdv():s.gaH()
if(r!=null||s===this.w$)return r}return null},
cf(a,b){var s=this.gcs()
this.h8(a,b,s==null?null:A.L(s.previousSibling))},
kr(a,b,c){var s,r,q,p,o=this.gcs()
if(o==null)return
s=A.L(o.previousSibling)
if((s==null?c==null:s===c)&&A.L(o.parentNode)===b)return
r=this.gdv()
q=c==null?A.L(A.m(b.childNodes).item(0)):A.L(c.nextSibling)
for(;r!=null;q=r,r=p){p=r!==o?A.L(r.previousSibling):null
A.m(b.insertBefore(r,q))}},
kN(a){var s,r,q,p,o=this,n=o.gcs()
if(n==null)return
s=o.gdv()
for(r=o.d,q=null;s!=null;q=s,s=p){p=s!==n?A.L(s.previousSibling):null
A.m(r.insertBefore(s,q))}o.e=!1},
U(a,b){this.eS(b)},
by(){this.e=!0},
$iFs:1,
gaH(){return this.d}}
A.iP.prototype={
gaH(){return this.d},
cf(a,b){this.h7(a,b)},
U(a,b){this.eS(b)}}
A.cy.prototype={
gek(){var s=this
if(s instanceof A.bR&&s.e)return t.mV.a(s.a).gek()
return s.gaH()},
dK(a){var s,r=this
if(a instanceof A.bR){s=a.gdv()
if(s!=null)return s
else return r.dK(a.b)}if(a!=null)return a.gaH()
if(r instanceof A.bR&&r.e)return t.mV.a(r.a).dK(r.b)
return null},
h8(a,b,c){var s,r,q,p,o,n,m,l=this
a.skD(l)
s=l.gek()
l.j1(a,b)
p=l.dK(b)
r=p==null?c:p
o=a instanceof A.bR
if(o&&a.e){a.kr(l,s,r)
return}try{q=a.gaH()
n=A.L(q.previousSibling)
m=r
if(n==null?m==null:n===m){n=A.L(q.parentNode)
m=s
m=n==null?m==null:n===m
n=m}else n=!1
if(n)return
if(r==null)A.m(s.insertBefore(q,A.L(A.m(s.childNodes).item(0))))
else A.m(s.insertBefore(q,A.L(r.nextSibling)))
if(o)a.gcs()}finally{a.by()}},
h7(a,b){return this.h8(a,b,null)},
eS(a){if(a instanceof A.bR&&a.e)a.kN(this)
else A.m(this.gek().removeChild(a.gaH()))
this.h_(a)
a.a=null},
j1(a,b){var s,r,q=this
if(a.b==b)s=(b==null?q.w$:b.c)===a
else s=!1
if(s)return
q.h_(a)
s=b==null
r=s?q.w$:b.c
a.b=b
a.c=r
if(s)q.w$=a
else b.c=a
if(r==null)q.x$=a
else r.b=a},
h_(a){var s=this,r=a.b,q=a.c
if(r!=null)r.c=q
else if(s.w$===a)s.w$=q
if(q!=null)q.b=r
else if(s.x$===a)s.x$=r
a.c=a.b=null}}
A.cu.prototype={
dC(a){var s,r,q,p
t.bD.a(a)
s=this.d$
r=s.length
if(r!==0)for(q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
if(a.$1(p)){B.b.U(this.d$,p)
return p}}return null},
by(){var s,r,q,p
for(s=this.d$,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q){p=s[q]
A.m(A.L(p.parentNode).removeChild(p))}B.b.aa(this.d$)}}
A.id.prototype={
ip(a,b,c){var s=t.gX
this.c=A.FM(a,this.a,s.i("~(1)?").a(new A.mf(this)),!1,s.c)},
sk9(a){this.b=t.v.a(a)}}
A.mf.prototype={
$1(a){this.a.b.$1(a)},
$S:5}
A.jt.prototype={}
A.ju.prototype={}
A.jv.prototype={}
A.jw.prototype={}
A.jR.prototype={}
A.jS.prototype={}
A.fA.prototype={
bL(a){var s,r,q,p,o=A.c([],t.i)
for(s=A.Lm(this.c,A.Ll(a)),r=s.$ti,s=new A.dS(s.a(),r.i("dS<1>")),q=t.mf,r=r.c;s.m();){p=s.b
if(p==null)p=r.a(p)
o.push(new A.hj(p,new A.bw(p,q)))}return new A.dv(o,null)}}
A.hj.prototype={
bv(){var s=($.ba+1)%16777215
$.ba=s
return new A.jQ(null,!1,!1,s,this,B.L)}}
A.jQ.prototype={
gT(){return t.pj.a(A.P.prototype.gT.call(this))},
b9(a){this.ic(t.pj.a(a))},
bN(){var s,r=this.CW.e$
r.toString
s=new A.jx(t.pj.a(A.P.prototype.gT.call(this)).b)
s.a=r
return s},
ba(a){}}
A.jx.prototype={
cf(a,b){throw A.l(A.am("Raw nodes cannot have children attached to them."))},
U(a,b){throw A.l(A.am(u.x))},
by(){},
dC(a){t.bD.a(a)
return null},
gaH(){return this.d}}
A.ou.prototype={}
A.jl.prototype={
n(a){return"Color("+this.a+")"}}
A.k0.prototype={}
A.ob.prototype={}
A.hu.prototype={
P(a,b){var s,r,q,p=this
if(b==null)return!1
s=!0
if(p!==b){r=p.b
if(r===0)q=b instanceof A.hu&&b.b===0
else q=!1
if(!q)s=b instanceof A.hu&&A.bL(p)===A.bL(b)&&p.a===b.a&&r===b.b}return s},
gM(a){var s=this.b
return s===0?0:A.cA(this.a,s,B.o,B.o)}}
A.vO.prototype={}
A.B_.prototype={}
A.j2.prototype={}
A.j3.prototype={}
A.jX.prototype={
gkL(){var s=t.N,r=A.r(s,s)
s=A.KP(A.e(["",A.Fi(2)+"em"],s,s),"padding")
r.u(0,s)
r.j(0,"color","yellow")
s=A.Fi(1)
r.j(0,"font-size",s+"rem")
r.j(0,"background-color","red")
return r}}
A.BU.prototype={
$2(a,b){var s
A.n(a)
A.n(b)
s=a.length!==0?"-"+a:""
return new A.V(this.a+s,b,t.gc)},
$S:91}
A.jY.prototype={}
A.hQ.prototype={}
A.jg.prototype={}
A.fF.prototype={
b1(){return"SchedulerPhase."+this.b}}
A.iR.prototype={
hU(a){var s=t.M
A.Dt(s.a(new A.nh(this,s.a(a))))},
en(){this.fs()},
fs(){var s,r=this.c$,q=A.R(r,t.M)
B.b.aa(r)
for(r=q.length,s=0;s<q.length;q.length===r||(0,A.o)(q),++s)q[s].$0()}}
A.nh.prototype={
$0(){var s=this.a,r=t.M.a(this.b)
s.b$=B.d0
r.$0()
s.b$=B.d1
s.fs()
s.b$=B.aM
return null},
$S:0}
A.hY.prototype={
hV(a){var s=this
if(a.ax){s.e=!0
return}B.b.t(s.a,a)
a.ax=!0
if(!s.b){s.b=!0
a.r.hU(s.gkH())}},
dz(a){return this.kl(t.mY.a(a))},
kl(a){var s=0,r=A.w(t.H),q=1,p=[],o=[],n
var $async$dz=A.x(function(b,c){if(b===1){p.push(c)
s=q}for(;;)switch(s){case 0:q=2
n=a.$0()
s=n instanceof A.Z?5:6
break
case 5:s=7
return A.h(n,$async$dz)
case 7:case 6:o.push(4)
s=3
break
case 2:o=[1]
case 3:q=1
s=o.pop()
break
case 4:return A.u(null,r)
case 1:return A.t(p.at(-1),r)}})
return A.v($async$dz,r)},
eO(a,b){return this.kJ(a,t.M.a(b))},
kJ(a,b){var s=0,r=A.w(t.H),q=this
var $async$eO=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:q.c=!0
a.cR(null,new A.cW(null,0))
a.aF()
t.M.a(new A.lR(q,b)).$0()
return A.u(null,r)}})
return A.v($async$eO,r)},
kI(){var s,r,q,p,o,n,m,l,k,j,i,h=this
try{n=h.a
B.b.aI(n,A.Es())
h.e=!1
s=n.length
r=0
for(;;){m=r
l=s
if(typeof m!=="number")return m.hT()
if(typeof l!=="number")return A.hH(l)
if(!(m<l))break
q=B.b.h(n,r)
try{q.cE()
q.toString}catch(k){p=A.ae(k)
n=A.a(p)
A.Ms("Error on rebuilding component: "+n)
throw k}m=r
if(typeof m!=="number")return m.cL()
r=m+1
m=s
l=n.length
if(typeof m!=="number")return m.hT()
if(!(m<l)){m=h.e
m.toString}else m=!0
if(m){B.b.aI(n,A.Es())
m=h.e=!1
j=n.length
s=j
for(;;){l=r
if(typeof l!=="number")return l.aO()
if(l>0){l=r
if(typeof l!=="number")return l.c0();--l
if(l>>>0!==l||l>=j)return A.i(n,l)
l=n[l].at}else l=m
if(!l)break
l=r
if(typeof l!=="number")return l.c0()
r=l-1}}}}finally{for(n=h.a,m=n.length,i=0;i<m;++i){o=n[i]
o.ax=!1}B.b.aa(n)
h.e=null
h.dz(h.d.gjp())
h.b=!1}}}
A.lR.prototype={
$0(){this.a.c=!1
this.b.$0()},
$S:0}
A.f1.prototype={
cz(a,b){this.cR(a,b)},
aF(){this.cE()
this.dO()},
bZ(a){return!0},
bS(){var s,r,q,p,o,n,m=this,l=null,k=null
try{k=m.hb()}catch(q){s=A.ae(q)
r=A.b4(q)
k=new A.dp("div",l,B.b7,l,l,A.c([new A.es("Error on building component: "+A.a(s),l)],t.i),l)
m.r.kP(m,s,r)}finally{m.at=!1}p=m.cy
o=k
n=m.c
n.toString
m.cy=m.cJ(p,o,n)},
bp(a){var s
t.p9.a(a)
s=this.cy
if(s!=null)a.$1(s)}}
A.dp.prototype={
bv(){var s=A.ig(t.R),r=($.ba+1)%16777215
$.ba=r
return new A.i8(null,!1,!1,s,r,this,B.L)}}
A.i8.prototype={
gT(){return t.x.a(A.P.prototype.gT.call(this))},
el(){var s=t.x.a(A.P.prototype.gT.call(this))
return s.w},
b9(a){this.ii(t.x.a(a))},
cO(a){var s=this,r=t.x
r.a(a)
r.a(A.P.prototype.gT.call(s))
return r.a(A.P.prototype.gT.call(s)).d!=a.d||r.a(A.P.prototype.gT.call(s)).e!=a.e||r.a(A.P.prototype.gT.call(s)).f!=a.f||r.a(A.P.prototype.gT.call(s)).r!=a.r},
bN(){var s,r,q=this.CW.e$
q.toString
s=t.x.a(A.P.prototype.gT.call(this))
r=new A.i9(A.c([],t.d),null,null)
r.a=q
r.e2(s.b)
this.ba(r)
return r},
ba(a){var s,r,q,p,o=this
t.bY.a(a)
o.aU=null
s=t.x
s.a(A.P.prototype.gT.call(o))
r=s.a(A.P.prototype.gT.call(o))
q=s.a(A.P.prototype.gT.call(o)).e
p=q==null?null:q.gkL()
q=s.a(A.P.prototype.gT.call(o))
s=s.a(A.P.prototype.gT.call(o))
o.kf(a)
a.kV(null,r.d,p,q.f,s.r)}}
A.ia.prototype={
ef(){this.i5()
this.ry=null},
kf(a){return B.bI}}
A.es.prototype={
bv(){var s=($.ba+1)%16777215
$.ba=s
return new A.j6(null,!1,!1,s,this,B.L)}}
A.j6.prototype={
gT(){return t.oI.a(A.P.prototype.gT.call(this))},
cO(a){var s=t.oI
s.a(a)
return s.a(A.P.prototype.gT.call(this)).b!==a.b},
bN(){var s,r,q=this.CW.e$
q.toString
s=t.oI.a(A.P.prototype.gT.call(this))
r=new A.ib()
r.a=q
r.e2(s.b)
return r},
ba(a){var s,r
t.e8.a(a)
s=t.oI.a(A.P.prototype.gT.call(this)).b
r=a.d
r===$&&A.ck()
if(A.a5(r.textContent)!==s)r.textContent=s}}
A.dv.prototype={
bv(){var s=A.ig(t.R),r=($.ba+1)%16777215
$.ba=r
return new A.jD(null,!1,!1,s,r,this,B.L)}}
A.jD.prototype={
el(){var s=this.f
s.toString
return t.gF.a(s).b},
bN(){var s,r,q=this.CW.e$
q.toString
s=t.d
r=new A.bR(A.m(A.m(v.G.document).createDocumentFragment()),A.c([],s),null,null)
r.a=q
q=t.fh.b(q)?q.d$:A.c([],s)
r.d$=q
return r},
ba(a){t.mj.a(a)}}
A.i2.prototype={
ej(a){var s=0,r=A.w(t.H),q=this,p,o,n,m
var $async$ej=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:n=q.a$
m=n==null?null:n.w
if(m==null)m=new A.hY(A.c([],t.il),new A.jI(A.ig(t.R)))
n=A.m(v.G.document)
p=q.c
p===$&&A.ck()
p=A.L(n.querySelector(p))
p.toString
n=new A.iP(p,A.c([],t.d),null,null)
p=A.R(A.iD(A.m(p.childNodes)),t.m)
n.d$=p
o=A.K9(new A.hl(a,n,null))
o.r=q
o.w=m
q.a$=o
m.eO(o,q.gjS())
return A.u(null,r)}})
return A.v($async$ej,r)}}
A.hl.prototype={
bv(){var s=A.ig(t.R),r=($.ba+1)%16777215
$.ba=r
return new A.hm(null,!1,!1,s,r,this,B.L)}}
A.hm.prototype={
el(){var s=this.f
s.toString
return A.c([t.cf.a(s).b],t.i)},
bN(){var s=this.f
s.toString
return t.cf.a(s).c},
ba(a){}}
A.ab.prototype={}
A.eC.prototype={
b1(){return"_ElementLifecycle."+this.b}}
A.P.prototype={
P(a,b){if(b==null)return!1
return this===b},
gM(a){return this.d},
gT(){var s=this.f
s.toString
return s},
cJ(a,b,c){var s,r,q,p=this
if(b==null){if(a!=null)p.he(a)
return null}if(a!=null)if(a.f===b){s=a.c.P(0,c)
if(!s)p.hC(a,c)
p.w.toString
r=a}else{s=A.m2(a.gT(),b)
if(s){s=a.c.P(0,c)
if(!s)p.hC(a,c)
q=a.gT()
a.b9(b)
p.w.toString
a.cm(q)
r=a}else{p.he(a)
r=p.hl(b,c)}}else r=p.hl(b,c)
return r},
kW(a4,a5,a6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2=this,a3=null
t.jB.a(a4)
t.kT.a(a5)
s=new A.mb(t.an.a(a6))
r=new A.mc()
q=J.ad(a4)
if(q.gl(a4)<=1&&a5.length<=1){p=a2.cJ(s.$1(A.T(a4,t.R)),A.T(a5,t.aI),new A.cW(a3,0))
q=A.c([],t.il)
if(p!=null)q.push(p)
return q}o=a5.length-1
n=q.gl(a4)-1
m=q.gl(a4)
l=a5.length
k=m===l?a4:A.bc(l,a3,!0,t.c_)
m=J.b3(k)
j=a3
i=0
h=0
for(;;){if(!(h<=n&&i<=o))break
g=s.$1(q.h(a4,h))
if(!(i<a5.length))return A.i(a5,i)
f=a5[i]
if(g==null||!A.m2(g.gT(),f))break
l=a2.cJ(g,f,r.$2(i,j))
l.toString
m.j(k,i,l);++i;++h
j=l}for(;;){l=h<=n
if(!(l&&i<=o))break
g=s.$1(q.h(a4,n))
if(!(o>=0&&o<a5.length))return A.i(a5,o)
f=a5[o]
if(g==null||!A.m2(g.gT(),f))break;--n;--o}e=a3
if(i<=o&&l){l=t.er
d=A.r(l,t.aI)
for(c=i;c<=o;){if(!(c<a5.length))return A.i(a5,c)
f=a5[c]
b=f.a
if(b!=null)d.j(0,b,f);++c}if(d.a!==0){e=A.r(l,t.R)
for(a=h;a<=n;){g=s.$1(q.h(a4,a))
if(g!=null){b=g.gT().a
if(b!=null){f=d.h(0,b)
if(f!=null&&A.m2(g.gT(),f))e.j(0,b,g)}}++a}}}for(l=e==null,a0=!l;h<=n;){g=s.$1(q.h(a4,h))
if(g!=null){b=g.gT().a
if(b==null||!a0||!e.V(b)){g.a=null
g.c.a=null
a1=a2.w.d
if(g.x===B.W){g.dd()
g.ck()
g.bp(A.Et())}a1.a.t(0,g)}}++h}for(;i<=o;j=a0){if(!(i<a5.length))return A.i(a5,i)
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
if(!(i<a5.length))return A.i(a5,i)
l=a2.cJ(g,a5[i],r.$2(i,j))
l.toString
m.j(k,i,l);++i;++h
j=l}return m.ci(k,t.R)},
cz(a,b){var s,r,q=this
q.a=a
s=t.fX
if(s.b(a))r=a
else r=a==null?null:a.CW
q.CW=r
q.c=b
if(s.b(q))b.a=q
q.x=B.W
s=a!=null
if(s){r=a.e
r.toString;++r}else r=1
q.e=r
if(s){s=a.w
s.toString
q.w=s
s=a.r
s.toString
q.r=s}q.gT()
q.ef()
q.jr()
q.jF()},
aF(){},
b9(a){if(this.bZ(a))this.at=!0
this.f=a},
cm(a){if(this.at)this.cE()},
hC(a,b){new A.md(b).$1(a)},
dH(a){this.c=a
if(t.fX.b(this))a.a=this},
hl(a,b){var s=a.bv()
s.cz(this,b)
s.aF()
return s},
he(a){var s
a.a=null
a.c.a=null
s=this.w.d
if(a.x===B.W){a.dd()
a.ck()
a.bp(A.Et())}s.a.t(0,a)},
ck(){var s,r,q=this,p=q.Q
if(p!=null&&p.a!==0)for(s=A.z(p),p=new A.cQ(p,p.e_(),s.i("cQ<1>")),s=s.c;p.m();){r=p.d;(r==null?s.a(r):r).l5(q)}q.z=null
q.x=B.eT},
cI(){var s=this
s.gT()
s.Q=s.f=s.CW=null
s.x=B.eU},
ef(){var s=this.a
this.z=s==null?null:s.z},
jr(){var s=this.a
this.y=s==null?null:s.y},
jF(){var s=this.a
this.b=s==null?null:s.b},
ko(){var s=this
if(s.x!==B.W)return
if(s.at)return
s.at=!0
s.w.hV(s)},
cE(){var s=this
if(s.x!==B.W||!s.at)return
s.w.toString
s.bS()
s.de()},
de(){var s,r,q=this.Q
if(q!=null&&q.a!==0)for(s=A.z(q),q=new A.cQ(q,q.e_(),s.i("cQ<1>")),s=s.c;q.m();){r=q.d;(r==null?s.a(r):r).l6(this)}},
dd(){this.bp(new A.ma())},
$ib7:1}
A.mb.prototype={
$1(a){return a!=null&&this.a.q(0,a)?null:a},
$S:96}
A.mc.prototype={
$2(a,b){return new A.cW(b,a)},
$S:97}
A.md.prototype={
$1(a){var s
a.dH(this.a)
if(!t.fX.b(a)){s={}
s.a=null
a.bp(new A.me(s,this))}},
$S:15}
A.me.prototype={
$1(a){this.a.a=a
this.b.$1(a)},
$S:15}
A.ma.prototype={
$1(a){a.dd()},
$S:15}
A.cW.prototype={
P(a,b){if(b==null)return!1
if(J.DF(b)!==A.bL(this))return!1
return b instanceof A.cW&&this.c===b.c&&J.j(this.b,b.b)},
gM(a){return A.cA(this.c,this.b,B.o,B.o)}}
A.jI.prototype={
h0(a){a.bp(new A.yL(this))
a.cI()},
jq(){var s,r,q=this.a,p=A.R(q,A.z(q).c)
B.b.aI(p,A.Es())
q.aa(0)
for(q=A.D(p).i("cE<1>"),s=new A.cE(p,q),s=new A.S(s,s.gl(0),q.i("S<Q.E>")),q=q.i("Q.E");s.m();){r=s.d
this.h0(r==null?q.a(r):r)}}}
A.yL.prototype={
$1(a){this.a.h0(a)},
$S:15}
A.ec.prototype={}
A.iv.prototype={}
A.bw.prototype={
P(a,b){if(b==null)return!1
return J.DF(b)===A.bL(this)&&this.$ti.b(b)&&b.a===this.a},
gM(a){return A.Fj([A.bL(this),this.a])},
n(a){var s=this.$ti,r=s.c,q=this.a,p=A.bi(r)===B.de?"<'"+A.a(q)+"'>":"<"+A.a(q)+">"
if(A.bL(this)===A.bi(s))return"["+p+"]"
return"["+A.bi(r).n(0)+" "+p+"]"}}
A.fm.prototype={
cz(a,b){this.cR(a,b)},
aF(){this.cE()
this.dO()},
bZ(a){return!1},
bS(){this.at=!1},
bp(a){t.p9.a(a)}}
A.fs.prototype={
cz(a,b){this.cR(a,b)},
aF(){this.cE()
this.dO()},
bZ(a){return!0},
bS(){var s,r,q,p=this
p.at=!1
s=p.el()
r=p.cy
if(r==null)r=A.c([],t.il)
q=p.db
p.cy=p.kW(r,s,q)
q.aa(0)},
bp(a){var s,r,q,p
t.p9.a(a)
s=this.cy
if(s!=null)for(r=J.Y(s),q=this.db;r.m();){p=r.gp()
if(!q.q(0,p))a.$1(p)}}}
A.ei.prototype={
aF(){var s=this
if(s.e$==null)s.e$=s.bN()
s.ih()},
de(){var s,r=this
r.f2()
if(!r.r$)r.bK()
if(r.f$){r.f$=!1
s=r.e$
s.toString
r.ba(s)}},
b9(a){if(this.cO(a))this.f$=!0
this.dR(a)},
cm(a){var s,r=this
r.dP(a)
if(r.f$){r.f$=!1
if(!r.r$)r.bK()
s=r.e$
s.toString
r.ba(s)}},
dH(a){this.f3(a)
this.w.toString
this.bK()},
cI(){var s=this.e$
if(s!=null)s.b3()
this.dQ()}}
A.ef.prototype={
aF(){var s=this
if(s.e$==null)s.e$=s.bN()
s.ib()},
de(){var s,r=this
r.f2()
if(!r.r$)r.bK()
if(r.f$){r.f$=!1
s=r.e$
s.toString
r.ba(s)}},
b9(a){if(this.cO(a))this.f$=!0
this.dR(a)},
cm(a){var s,r=this
r.dP(a)
if(r.f$){r.f$=!1
if(!r.r$)r.bK()
s=r.e$
s.toString
r.ba(s)}},
dH(a){this.f3(a)
this.w.toString
this.bK()},
cI(){var s=this.e$
if(s!=null)s.b3()
this.dQ()}}
A.bv.prototype={
cO(a){return!0},
bK(){var s,r,q,p=this,o=p.CW
if(o==null)s=null
else{o=o.e$
o.toString
s=o}if(s!=null){o=p.c.b
r=o==null?null:o.c.a
o=p.e$
o.toString
if(r==null)q=null
else{q=r.e$
q.toString}s.cf(o,q)}p.r$=!0},
dd(){var s=this.e$,r=s.a
if(r!=null)r.U(0,s)
this.r$=!1}}
A.cJ.prototype={
bv(){var s=this.dc(),r=($.ba+1)%16777215
$.ba=r
r=new A.iY(s,r,this,B.L)
s.c=r
s.sfj(this)
return r}}
A.be.prototype={
ct(){},
ep(a){A.z(this).i("be.T").a(a)},
ag(a){t.M.a(a).$0()
this.c.ko()},
b3(){},
sfj(a){this.a=A.z(this).i("be.T?").a(a)}}
A.iY.prototype={
hb(){return this.ry.bL(this)},
aF(){var s=this
if(s.w.c)s.ry.toString
s.iX()
s.f0()},
iX(){try{this.ry.ct()}finally{}this.ry.toString},
bS(){var s=this
s.w.toString
if(s.x1){s.ry.toString
s.x1=!1}s.f1()},
bZ(a){var s
t.mi.a(a)
s=this.ry
s.toString
A.z(s).i("be.T").a(a)
return!0},
b9(a){t.mi.a(a)
this.dR(a)
this.ry.sfj(a)},
cm(a){t.mi.a(a)
try{this.ry.ep(a)}finally{}this.dP(a)},
ck(){this.ry.toString
this.i6()},
cI(){var s=this
s.dQ()
s.ry.b3()
s.ry=s.ry.c=null}}
A.eq.prototype={
bv(){var s=($.ba+1)%16777215
$.ba=s
return new A.iZ(s,this,B.L)}}
A.iZ.prototype={
gT(){return t.ft.a(A.P.prototype.gT.call(this))},
aF(){if(this.w.c)this.r.toString
this.f0()},
bZ(a){t.ft.a(A.P.prototype.gT.call(this))
return!0},
hb(){return t.ft.a(A.P.prototype.gT.call(this)).bL(this)},
bS(){this.w.toString
this.f1()}}
A.m3.prototype={
jA(a){var s,r,q=t.o
A.Gz("absolute",A.c([a,null,null,null,null,null,null,null,null,null,null,null,null,null,null],q))
s=this.a
s=s.aA(a)>0&&!s.bj(a)
if(s)return a
s=A.GH()
r=A.c([s,a,null,null,null,null,null,null,null,null,null,null,null,null,null,null],q)
A.Gz("join",r)
return this.ki(new A.fP(r,t.lS))},
ki(a){var s,r,q,p,o,n,m,l,k,j
t.bq.a(a)
for(s=a.$ti,r=s.i("A(p.E)").a(new A.m4()),q=a.gD(0),s=new A.cN(q,r,s.i("cN<p.E>")),r=this.a,p=!1,o=!1,n="";s.m();){m=q.gp()
if(r.bj(m)&&o){l=A.iH(m,r)
k=n.charCodeAt(0)==0?n:n
n=B.a.A(k,0,r.bU(k,!0))
l.b=n
if(r.cA(n))B.b.j(l.e,0,r.gbF())
n=l.n(0)}else if(r.aA(m)>0){o=!r.bj(m)
n=m}else{j=m.length
if(j!==0){if(0>=j)return A.i(m,0)
j=r.eo(m[0])}else j=!1
if(!j)if(p)n+=r.gbF()
n+=m}p=r.cA(m)}return n.charCodeAt(0)==0?n:n},
aC(a,b){var s=A.iH(b,this.a),r=s.d,q=A.D(r),p=q.i("y<1>")
r=A.R(new A.y(r,q.i("A(1)").a(new A.m5()),p),p.i("p.E"))
s.skF(r)
r=s.b
if(r!=null)B.b.kg(s.d,0,r)
return s.d},
eK(a){var s
if(!this.j4(a))return a
s=A.iH(a,this.a)
s.eJ()
return s.n(0)},
j4(a){var s,r,q,p,o,n,m,l=this.a,k=l.aA(a)
if(k!==0){if(l===$.ke())for(s=a.length,r=0;r<k;++r){if(!(r<s))return A.i(a,r)
if(a.charCodeAt(r)===47)return!0}q=k
p=47}else{q=0
p=null}for(s=a.length,r=q,o=null;r<s;++r,o=p,p=n){if(!(r>=0))return A.i(a,r)
n=a.charCodeAt(r)
if(l.b5(n)){if(l===$.ke()&&n===47)return!0
if(p!=null&&l.b5(p))return!0
if(p===46)m=o==null||o===46||l.b5(o)
else m=!1
if(m)return!0}}if(p==null)return!0
if(l.b5(p))return!0
if(p===46)l=o==null||l.b5(o)||o===46
else l=!1
if(l)return!0
return!1},
kM(a){var s,r,q,p,o,n,m,l=this,k='Unable to find a path to "',j=l.a,i=j.aA(a)
if(i<=0)return l.eK(a)
s=A.GH()
if(j.aA(s)<=0&&j.aA(a)>0)return l.eK(a)
if(j.aA(a)<=0||j.bj(a))a=l.jA(a)
if(j.aA(a)<=0&&j.aA(s)>0)throw A.l(A.Fk(k+a+'" from "'+s+'".'))
r=A.iH(s,j)
r.eJ()
q=A.iH(a,j)
q.eJ()
i=r.d
p=i.length
if(p!==0){if(0>=p)return A.i(i,0)
i=i[0]==="."}else i=!1
if(i)return q.n(0)
i=r.b
p=q.b
if(i!=p)i=i==null||p==null||!j.eM(i,p)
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
n=j.eM(i,n[0])
i=n}else i=o}else i=o
if(!i)break
B.b.dB(r.d,0)
B.b.dB(r.e,1)
B.b.dB(q.d,0)
B.b.dB(q.e,1)}i=r.d
p=i.length
if(p!==0){if(0>=p)return A.i(i,0)
i=i[0]===".."}else i=!1
if(i)throw A.l(A.Fk(k+a+'" from "'+s+'".'))
i=t.N
B.b.eF(q.d,0,A.bc(p,"..",!1,i))
B.b.j(q.e,0,"")
B.b.eF(q.e,1,A.bc(r.d.length,j.gbF(),!1,i))
j=q.d
i=j.length
if(i===0)return"."
if(i>1&&B.b.ga2(j)==="."){B.b.hx(q.d)
j=q.e
if(0>=j.length)return A.i(j,-1)
j.pop()
if(0>=j.length)return A.i(j,-1)
j.pop()
B.b.t(j,"")}q.b=""
q.hy()
return q.n(0)},
hv(a){var s,r,q=this,p=A.Gq(a)
if(p.gav()==="file"&&q.a===$.hM())return p.n(0)
else if(p.gav()!=="file"&&p.gav()!==""&&q.a!==$.hM())return p.n(0)
s=q.eK(q.a.eL(A.Gq(p)))
r=q.kM(s)
return q.aC(0,r).length>q.aC(0,s).length?s:r}}
A.m4.prototype={
$1(a){return A.n(a)!==""},
$S:8}
A.m5.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.Cs.prototype={
$1(a){A.a5(a)
return a==null?"null":'"'+a+'"'},
$S:100}
A.e8.prototype={
hS(a){var s,r=this.aA(a)
if(r>0)return B.a.A(a,0,r)
if(this.bj(a)){if(0>=a.length)return A.i(a,0)
s=a[0]}else s=null
return s},
eM(a,b){return a===b}}
A.n7.prototype={
hy(){var s,r,q=this
for(;;){s=q.d
if(!(s.length!==0&&B.b.ga2(s)===""))break
B.b.hx(q.d)
s=q.e
if(0>=s.length)return A.i(s,-1)
s.pop()}s=q.e
r=s.length
if(r!==0)B.b.j(s,r-1,"")},
eJ(){var s,r,q,p,o,n,m=this,l=A.c([],t.s)
for(s=m.d,r=s.length,q=0,p=0;p<s.length;s.length===r||(0,A.o)(s),++p){o=s[p]
if(!(o==="."||o===""))if(o===".."){n=l.length
if(n!==0){if(0>=n)return A.i(l,-1)
l.pop()}else ++q}else B.b.t(l,o)}if(m.b==null)B.b.eF(l,0,A.bc(q,"..",!1,t.N))
if(l.length===0&&m.b==null)B.b.t(l,".")
m.d=l
s=m.a
m.e=A.bc(l.length+1,s.gbF(),!0,t.N)
r=m.b
if(r==null||l.length===0||!s.cA(r))B.b.j(m.e,0,"")
r=m.b
if(r!=null&&s===$.ke())m.b=A.a7(r,"/","\\")
m.hy()},
n(a){var s,r,q,p,o,n=this.b
n=n!=null?n:""
for(s=this.d,r=s.length,q=this.e,p=q.length,o=0;o<r;++o){if(!(o<p))return A.i(q,o)
n=n+q[o]+s[o]}n+=B.b.ga2(q)
return n.charCodeAt(0)==0?n:n},
skF(a){this.d=t.a.a(a)}}
A.iI.prototype={
n(a){return"PathException: "+this.a},
$iaP:1}
A.nq.prototype={
n(a){return this.gbk()}}
A.iK.prototype={
eo(a){return B.a.q(a,"/")},
b5(a){return a===47},
cA(a){var s,r=a.length
if(r!==0){s=r-1
if(!(s>=0))return A.i(a,s)
s=a.charCodeAt(s)!==47
r=s}else r=!1
return r},
bU(a,b){var s=a.length
if(s!==0){if(0>=s)return A.i(a,0)
s=a.charCodeAt(0)===47}else s=!1
if(s)return 1
return 0},
aA(a){return this.bU(a,!1)},
bj(a){return!1},
eL(a){var s
if(a.gav()===""||a.gav()==="file"){s=a.gaM()
return A.Ef(s,0,s.length,B.u,!1)}throw A.l(A.ak("Uri "+a.n(0)+" must have scheme 'file:'.",null))},
gbk(){return"posix"},
gbF(){return"/"}}
A.jc.prototype={
eo(a){return B.a.q(a,"/")},
b5(a){return a===47},
cA(a){var s,r=a.length
if(r===0)return!1
s=r-1
if(!(s>=0))return A.i(a,s)
if(a.charCodeAt(s)!==47)return!0
return B.a.aG(a,"://")&&this.aA(a)===r},
bU(a,b){var s,r,q,p=a.length
if(p===0)return 0
if(0>=p)return A.i(a,0)
if(a.charCodeAt(0)===47)return 1
for(s=0;s<p;++s){r=a.charCodeAt(s)
if(r===47)return 0
if(r===58){if(s===0)return 0
q=B.a.b4(a,"/",B.a.a1(a,"//",s+1)?s+3:s)
if(q<=0)return p
if(!b||p<q+3)return q
if(!B.a.E(a,"file://"))return q
p=A.GI(a,q+1)
return p==null?q:p}}return 0},
aA(a){return this.bU(a,!1)},
bj(a){var s=a.length
if(s!==0){if(0>=s)return A.i(a,0)
s=a.charCodeAt(0)===47}else s=!1
return s},
eL(a){return a.n(0)},
gbk(){return"url"},
gbF(){return"/"}}
A.je.prototype={
eo(a){return B.a.q(a,"/")},
b5(a){return a===47||a===92},
cA(a){var s,r=a.length
if(r===0)return!1
s=r-1
if(!(s>=0))return A.i(a,s)
s=a.charCodeAt(s)
return!(s===47||s===92)},
bU(a,b){var s,r,q=a.length
if(q===0)return 0
if(0>=q)return A.i(a,0)
if(a.charCodeAt(0)===47)return 1
if(a.charCodeAt(0)===92){if(q>=2){if(1>=q)return A.i(a,1)
s=a.charCodeAt(1)!==92}else s=!0
if(s)return 1
r=B.a.b4(a,"\\",2)
if(r>0){r=B.a.b4(a,"\\",r+1)
if(r>0)return r}return q}if(q<3)return 0
if(!A.GM(a.charCodeAt(0)))return 0
if(a.charCodeAt(1)!==58)return 0
q=a.charCodeAt(2)
if(!(q===47||q===92))return 0
return 3},
aA(a){return this.bU(a,!1)},
bj(a){return this.aA(a)===1},
eL(a){var s,r
if(a.gav()!==""&&a.gav()!=="file")throw A.l(A.ak("Uri "+a.n(0)+" must have scheme 'file:'.",null))
s=a.gaM()
if(a.gbz()===""){if(s.length>=3&&B.a.E(s,"/")&&A.GI(s,1)!=null)s=B.a.W(s,"/","")}else s="\\\\"+a.gbz()+s
r=A.a7(s,"/","\\")
return A.Ef(r,0,r.length,B.u,!1)},
jQ(a,b){var s
if(a===b)return!0
if(a===47)return b===92
if(a===92)return b===47
if((a^b)!==32)return!1
s=a|32
return s>=97&&s<=122},
eM(a,b){var s,r,q
if(a===b)return!0
s=a.length
r=b.length
if(s!==r)return!1
for(q=0;q<s;++q){if(!(q<r))return A.i(b,q)
if(!this.jQ(a.charCodeAt(q),b.charCodeAt(q)))return!1}return!0},
gbk(){return"windows"},
gbF(){return"\\"}}
A.nj.prototype={
gl(a){return this.c.length},
gkk(){return this.b.length},
iq(a,b){var s,r,q,p,o,n,m,l,k,j
for(s=this.c,r=s.length,q=a.a,p=q.length,o=s.$flags|0,n=this.b,m=0;m<r;++m){if(!(m<p))return A.i(q,m)
l=q.charCodeAt(m)
o&2&&A.aC(s)
s[m]=l
if(l===13){k=m+1
if(k<p){if(!(k<p))return A.i(q,k)
j=q.charCodeAt(k)!==10}else j=!0
if(j)l=10}if(l===10)B.b.t(n,m+1)}},
bW(a){var s,r=this
if(a<0)throw A.l(A.aX("Offset may not be negative, was "+a+"."))
else if(a>r.c.length)throw A.l(A.aX("Offset "+a+u.s+r.gl(0)+"."))
s=r.b
if(a<B.b.gC(s))return-1
if(a>=B.b.ga2(s))return s.length-1
if(r.iZ(a)){s=r.d
s.toString
return s}return r.d=r.iB(a)-1},
iZ(a){var s,r,q,p=this.d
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
iB(a){var s,r,q=this.b,p=q.length,o=p-1
for(s=0;s<o;){r=s+B.e.ai(o-s,2)
if(!(r>=0&&r<p))return A.i(q,r)
if(q[r]>a)o=r
else s=r+1}return o},
dJ(a){var s,r,q,p=this
if(a<0)throw A.l(A.aX("Offset may not be negative, was "+a+"."))
else if(a>p.c.length)throw A.l(A.aX("Offset "+a+" must be not be greater than the number of characters in the file, "+p.gl(0)+"."))
s=p.bW(a)
r=p.b
if(!(s>=0&&s<r.length))return A.i(r,s)
q=r[s]
if(q>a)throw A.l(A.aX("Line "+s+" comes after offset "+a+"."))
return a-q},
cM(a){var s,r,q,p
if(a<0)throw A.l(A.aX("Line may not be negative, was "+a+"."))
else{s=this.b
r=s.length
if(a>=r)throw A.l(A.aX("Line "+a+" must be less than the number of lines in the file, "+this.gkk()+"."))}q=s[a]
if(q<=this.c.length){p=a+1
s=p<r&&q>=s[p]}else s=!0
if(s)throw A.l(A.aX("Line "+a+" doesn't have 0 columns."))
return q}}
A.ie.prototype={
gZ(){return this.a.a},
ga3(){return this.a.bW(this.b)},
gad(){return this.a.dJ(this.b)},
gaf(){return this.b}}
A.eD.prototype={
gZ(){return this.a.a},
gl(a){return this.c-this.b},
gK(){return A.DM(this.a,this.b)},
gJ(){return A.DM(this.a,this.c)},
gam(){return A.fK(B.ae.b0(this.a.c,this.b,this.c),0,null)},
gaE(){var s=this,r=s.a,q=s.c,p=r.bW(q)
if(r.dJ(q)===0&&p!==0){if(q-s.b===0)return p===r.b.length-1?"":A.fK(B.ae.b0(r.c,r.cM(p),r.cM(p+1)),0,null)}else q=p===r.b.length-1?r.c.length:r.cM(p+1)
return A.fK(B.ae.b0(r.c,r.cM(r.bW(s.b)),q),0,null)},
a5(a,b){var s
t.hs.a(b)
if(!(b instanceof A.eD))return this.il(0,b)
s=B.e.a5(this.b,b.b)
return s===0?B.e.a5(this.c,b.c):s},
P(a,b){var s=this
if(b==null)return!1
if(!(b instanceof A.eD))return s.ik(0,b)
return s.b===b.b&&s.c===b.c&&J.j(s.a.a,b.a.a)},
gM(a){return A.cA(this.b,this.c,this.a.a,B.o)},
$icH:1}
A.ml.prototype={
kc(){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=this,a0=null,a1=a.a
a.h2(B.b.gC(a1).c)
s=a.e
r=A.bc(s,a0,!1,t.dd)
for(q=a.r,s=s!==0,p=a.b,o=0;o<a1.length;++o){n=a1[o]
if(o>0){m=a1[o-1]
l=n.c
if(!J.j(m.c,l)){a.d4("\u2575")
q.a+="\n"
a.h2(l)}else if(m.b+1!==n.b){a.jy("...")
q.a+="\n"}}for(l=n.d,k=A.D(l).i("cE<1>"),j=new A.cE(l,k),j=new A.S(j,j.gl(0),k.i("S<Q.E>")),k=k.i("Q.E"),i=n.b,h=n.a;j.m();){g=j.d
if(g==null)g=k.a(g)
f=g.a
if(f.gK().ga3()!==f.gJ().ga3()&&f.gK().ga3()===i&&a.j_(B.a.A(h,0,f.gK().gad()))){e=B.b.au(r,a0)
if(e<0)A.X(A.ak(A.a(r)+" contains no null elements.",a0))
B.b.j(r,e,g)}}a.jx(i)
q.a+=" "
a.jw(n,r)
if(s)q.a+=" "
d=B.b.bQ(l,new A.mG())
if(d===-1)c=a0
else{if(!(d>=0&&d<l.length))return A.i(l,d)
c=l[d]}k=c!=null
if(k){j=c.a
g=j.gK().ga3()===i?j.gK().gad():0
a.ju(h,g,j.gJ().ga3()===i?j.gJ().gad():h.length,p)}else a.d6(h)
q.a+="\n"
if(k)a.jv(n,c,r)
for(l=l.length,b=0;b<l;++b)continue}a.d4("\u2575")
a1=q.a
return a1.charCodeAt(0)==0?a1:a1},
h2(a){var s,r,q=this
if(!q.f||!t.jJ.b(a))q.d4("\u2577")
else{q.d4("\u250c")
q.aJ(new A.mt(q),"\x1b[34m",t.H)
s=q.r
r=" "+$.EO().hv(a)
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
h=i?null:j.a.gK().ga3()
g=i?null:j.a.gJ().ga3()
if(s&&j===c){f.aJ(new A.mA(f,h,a),r,p)
l=!0}else if(l)f.aJ(new A.mB(f,j),r,p)
else if(i)if(e.a)f.aJ(new A.mC(f),e.b,m)
else n.a+=" "
else f.aJ(new A.mD(e,f,c,h,a,j,g),o,p)}},
jw(a,b){return this.d3(a,b,null)},
ju(a,b,c,d){var s=this
s.d6(B.a.A(a,0,b))
s.aJ(new A.mu(s,a,b,c),d,t.H)
s.d6(B.a.A(a,c,a.length))},
jv(a,b,c){var s,r,q,p=this
t.eU.a(c)
s=p.b
r=b.a
if(r.gK().ga3()===r.gJ().ga3()){p.ei()
r=p.r
r.a+=" "
p.d3(a,c,b)
if(c.length!==0)r.a+=" "
p.h3(b,c,p.aJ(new A.mv(p,a,b),s,t.S))}else{q=a.b
if(r.gK().ga3()===q){if(B.b.q(c,b))return
A.Mw(c,b,t.C)
p.ei()
r=p.r
r.a+=" "
p.d3(a,c,b)
p.aJ(new A.mw(p,a,b),s,t.H)
r.a+="\n"}else if(r.gJ().ga3()===q){r=r.gJ().gad()
if(r===a.a.length){A.GW(c,b,t.C)
return}p.ei()
p.r.a+=" "
p.d3(a,c,b)
p.h3(b,c,p.aJ(new A.mx(p,!1,a,b),s,t.S))
A.GW(c,b,t.C)}}},
h1(a,b,c){var s=c?0:1,r=this.r
s=B.a.b_("\u2500",1+b+this.e1(B.a.A(a.a,0,b+s))*3)
r.a=(r.a+=s)+"^"},
jt(a,b){return this.h1(a,b,!0)},
h3(a,b,c){t.eU.a(b)
this.r.a+="\n"
return},
d6(a){var s,r,q,p
for(s=new A.bP(a),r=t.e,s=new A.S(s,s.gl(0),r.i("S<K.E>")),q=this.r,r=r.i("K.E");s.m();){p=s.d
if(p==null)p=r.a(p)
if(p===9)q.a+=B.a.b_(" ",4)
else{p=A.al(p)
q.a+=p}}},
d5(a,b,c){var s={}
s.a=c
if(b!=null)s.a=B.e.n(b+1)
this.aJ(new A.mE(s,this,a),"\x1b[34m",t.b)},
d4(a){return this.d5(a,null,null)},
jy(a){return this.d5(null,null,a)},
jx(a){return this.d5(null,a,null)},
ei(){return this.d5(null,null,null)},
e1(a){var s,r,q,p
for(s=new A.bP(a),r=t.e,s=new A.S(s,s.gl(0),r.i("S<K.E>")),r=r.i("K.E"),q=0;s.m();){p=s.d
if((p==null?r.a(p):p)===9)++q}return q},
j_(a){var s,r,q
for(s=new A.bP(a),r=t.e,s=new A.S(s,s.gl(0),r.i("S<K.E>")),r=r.i("K.E");s.m();){q=s.d
if(q==null)q=r.a(q)
if(q!==32&&q!==9)return!1}return!0},
aJ(a,b,c){var s,r
c.i("0()").a(a)
s=this.b!=null
if(s&&b!=null)this.r.a+=b
r=a.$0()
if(s&&b!=null)this.r.a+="\x1b[0m"
return r}}
A.mF.prototype={
$0(){return this.a},
$S:106}
A.mn.prototype={
$1(a){var s=t.nR.a(a).d,r=A.D(s)
return new A.y(s,r.i("A(1)").a(new A.mm()),r.i("y<1>")).gl(0)},
$S:109}
A.mm.prototype={
$1(a){var s=t.C.a(a).a
return s.gK().ga3()!==s.gJ().ga3()},
$S:28}
A.mo.prototype={
$1(a){return t.nR.a(a).c},
$S:114}
A.mq.prototype={
$1(a){var s=t.C.a(a).a.gZ()
return s==null?new A.F():s},
$S:117}
A.mr.prototype={
$2(a,b){var s=t.C
return s.a(a).a.a5(0,s.a(b).a)},
$S:119}
A.ms.prototype={
$1(a0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a
t.lO.a(a0)
s=a0.a
r=a0.b
q=A.c([],t.dg)
for(p=J.b3(r),o=p.gD(r),n=t.g7;o.m();){m=o.gp().a
l=m.gaE()
k=A.CZ(l,m.gam(),m.gK().gad())
k.toString
j=B.a.bf("\n",B.a.A(l,0,k)).gl(0)
i=m.gK().ga3()-j
for(m=l.split("\n"),k=m.length,h=0;h<k;++h){g=m[h]
if(q.length===0||i>B.b.ga2(q).b)B.b.t(q,new A.bz(g,i,s,A.c([],n)));++i}}f=A.c([],n)
for(o=q.length,n=t.aP,e=f.$flags|0,d=0,h=0;h<q.length;q.length===o||(0,A.o)(q),++h){g=q[h]
m=n.a(new A.mp(g))
e&1&&A.aC(f,16)
B.b.fK(f,m,!0)
c=f.length
for(m=p.aB(r,d),k=m.$ti,m=new A.S(m,m.gl(0),k.i("S<Q.E>")),b=g.b,k=k.i("Q.E");m.m();){a=m.d
if(a==null)a=k.a(a)
if(a.a.gK().ga3()>b)break
B.b.t(f,a)}d+=f.length-c
B.b.u(g.d,f)}return q},
$S:128}
A.mp.prototype={
$1(a){return t.C.a(a).a.gJ().ga3()<this.a.b},
$S:28}
A.mG.prototype={
$1(a){t.C.a(a)
return!0},
$S:28}
A.mt.prototype={
$0(){this.a.r.a+=B.a.b_("\u2500",2)+">"
return null},
$S:0}
A.mA.prototype={
$0(){var s=this.a.r,r=this.b===this.c.b?"\u250c":"\u2514"
s.a+=r},
$S:10}
A.mB.prototype={
$0(){var s=this.a.r,r=this.b==null?"\u2500":"\u253c"
s.a+=r},
$S:10}
A.mC.prototype={
$0(){this.a.r.a+="\u2500"
return null},
$S:0}
A.mD.prototype={
$0(){var s,r,q=this,p=q.a,o=p.a?"\u253c":"\u2502"
if(q.c!=null)q.b.r.a+=o
else{s=q.e
r=s.b
if(q.d===r){s=q.b
s.aJ(new A.my(p,s),p.b,t.b)
p.a=!0
if(p.b==null)p.b=s.b}else{s=q.r===r&&q.f.a.gJ().gad()===s.a.length
r=q.b
if(s)r.r.a+="\u2514"
else r.aJ(new A.mz(r,o),p.b,t.b)}}},
$S:10}
A.my.prototype={
$0(){var s=this.b.r,r=this.a.a?"\u252c":"\u250c"
s.a+=r},
$S:10}
A.mz.prototype={
$0(){this.a.r.a+=this.b},
$S:10}
A.mu.prototype={
$0(){var s=this
return s.a.d6(B.a.A(s.b,s.c,s.d))},
$S:0}
A.mv.prototype={
$0(){var s,r,q=this.a,p=q.r,o=p.a,n=this.c.a,m=n.gK().gad(),l=n.gJ().gad()
n=this.b.a
s=q.e1(B.a.A(n,0,m))
r=q.e1(B.a.A(n,m,l))
m+=s*3
n=(p.a+=B.a.b_(" ",m))+B.a.b_("^",Math.max(l+(s+r)*3-m,1))
p.a=n
return n.length-o.length},
$S:17}
A.mw.prototype={
$0(){return this.a.jt(this.b,this.c.a.gK().gad())},
$S:0}
A.mx.prototype={
$0(){var s=this,r=s.a,q=r.r,p=q.a
if(s.b)q.a=p+B.a.b_("\u2500",3)
else r.h1(s.c,Math.max(s.d.a.gJ().gad()-1,0),!1)
return q.a.length-p.length},
$S:17}
A.mE.prototype={
$0(){var s=this.b,r=s.r,q=this.a.a
if(q==null)q=""
s=B.a.kC(q,s.d)
s=r.a+=s
q=this.c
r.a=s+(q==null?"\u2502":q)},
$S:10}
A.aM.prototype={
n(a){var s=this.a
s="primary "+(""+s.gK().ga3()+":"+s.gK().gad()+"-"+s.gJ().ga3()+":"+s.gJ().gad())
return s.charCodeAt(0)==0?s:s}}
A.yK.prototype={
$0(){var s,r,q,p,o=this.a
if(!(t.ol.b(o)&&A.CZ(o.gaE(),o.gam(),o.gK().gad())!=null)){s=A.iU(o.gK().gaf(),0,0,o.gZ())
r=o.gJ().gaf()
q=o.gZ()
p=A.M_(o.gam(),10)
o=A.nk(s,A.iU(r,A.FR(o.gam()),p,q),o.gam(),o.gam())}return A.JD(A.JF(A.JE(o)))},
$S:131}
A.bz.prototype={
n(a){return""+this.b+': "'+this.a+'" ('+B.b.B(this.d,", ")+")"}}
A.bX.prototype={
eq(a){var s=this.a
if(!J.j(s,a.gZ()))throw A.l(A.ak('Source URLs "'+A.a(s)+'" and "'+A.a(a.gZ())+"\" don't match.",null))
return Math.abs(this.b-a.gaf())},
a5(a,b){var s
t.hq.a(b)
s=this.a
if(!J.j(s,b.gZ()))throw A.l(A.ak('Source URLs "'+A.a(s)+'" and "'+A.a(b.gZ())+"\" don't match.",null))
return this.b-b.gaf()},
P(a,b){if(b==null)return!1
return t.hq.b(b)&&J.j(this.a,b.gZ())&&this.b===b.gaf()},
gM(a){var s=this.a
s=s==null?null:s.gM(s)
if(s==null)s=0
return s+this.b},
n(a){var s=this,r=A.bL(s).n(0),q=s.a
return"<"+r+": "+s.b+" "+(A.a(q==null?"unknown source":q)+":"+(s.c+1)+":"+(s.d+1))+">"},
$iax:1,
gZ(){return this.a},
gaf(){return this.b},
ga3(){return this.c},
gad(){return this.d}}
A.iV.prototype={
eq(a){if(!J.j(this.a.a,a.gZ()))throw A.l(A.ak('Source URLs "'+A.a(this.gZ())+'" and "'+A.a(a.gZ())+"\" don't match.",null))
return Math.abs(this.b-a.gaf())},
a5(a,b){t.hq.a(b)
if(!J.j(this.a.a,b.gZ()))throw A.l(A.ak('Source URLs "'+A.a(this.gZ())+'" and "'+A.a(b.gZ())+"\" don't match.",null))
return this.b-b.gaf()},
P(a,b){if(b==null)return!1
return t.hq.b(b)&&J.j(this.a.a,b.gZ())&&this.b===b.gaf()},
gM(a){var s=this.a.a
s=s==null?null:s.gM(s)
if(s==null)s=0
return s+this.b},
n(a){var s=A.bL(this).n(0),r=this.b,q=this.a,p=q.a
return"<"+s+": "+r+" "+(A.a(p==null?"unknown source":p)+":"+(q.bW(r)+1)+":"+(q.dJ(r)+1))+">"},
$iax:1,
$ibX:1}
A.iW.prototype={
ir(a,b,c){var s,r=this.b,q=this.a
if(!J.j(r.gZ(),q.gZ()))throw A.l(A.ak('Source URLs "'+A.a(q.gZ())+'" and  "'+A.a(r.gZ())+"\" don't match.",null))
else if(r.gaf()<q.gaf())throw A.l(A.ak("End "+r.n(0)+" must come after start "+q.n(0)+".",null))
else{s=this.c
if(s.length!==q.eq(r))throw A.l(A.ak('Text "'+s+'" must be '+q.eq(r)+" characters long.",null))}},
gK(){return this.a},
gJ(){return this.b},
gam(){return this.c}}
A.iX.prototype={
geI(){return this.a},
n(a){var s,r,q,p=this.b,o="line "+(p.gK().ga3()+1)+", column "+(p.gK().gad()+1)
if(p.gZ()!=null){s=p.gZ()
r=$.EO()
s.toString
s=o+(" of "+r.hv(s))
o=s}o+=": "+this.a
q=p.kd(null)
p=q.length!==0?o+"\n"+q:o
return"Error on "+(p.charCodeAt(0)==0?p:p)},
$iaP:1}
A.eo.prototype={
gaf(){var s=this.b
s=A.DM(s.a,s.b)
return s.b},
$ibj:1,
gcP(){return this.c}}
A.ep.prototype={
gZ(){return this.gK().gZ()},
gl(a){return this.gJ().gaf()-this.gK().gaf()},
a5(a,b){var s
t.hs.a(b)
s=this.gK().a5(0,b.gK())
return s===0?this.gJ().a5(0,b.gJ()):s},
kd(a){var s=this
if(!t.ol.b(s)&&s.gl(s)===0)return""
return A.I4(s,a).kc()},
P(a,b){if(b==null)return!1
return b instanceof A.ep&&this.gK().P(0,b.gK())&&this.gJ().P(0,b.gJ())},
gM(a){return A.cA(this.gK(),this.gJ(),B.o,B.o)},
n(a){var s=this
return"<"+A.bL(s).n(0)+": from "+s.gK().n(0)+" to "+s.gJ().n(0)+' "'+s.gam()+'">'},
$iax:1,
$ica:1}
A.cH.prototype={
gaE(){return this.d}}
A.j1.prototype={
gcP(){return A.n(this.c)}}
A.np.prototype={
geH(){var s=this
if(s.c!==s.e)s.d=null
return s.d},
dL(a){var s,r=this,q=r.d=J.EQ(a,r.b,r.c)
r.e=r.c
s=q!=null
if(s)r.e=r.c=q.gJ()
return s},
hg(a,b){var s
if(this.dL(a))return
if(b==null)if(a instanceof A.c5)b="/"+a.a+"/"
else{s=J.bo(a)
s=A.a7(s,"\\","\\\\")
b='"'+A.a7(s,'"','\\"')+'"'}this.fq(b)},
cn(a){return this.hg(a,null)},
k6(){if(this.c===this.b.length)return
this.fq("no more input")},
k5(a,b,c){var s,r,q,p,o,n=this.b
if(c<0)A.X(A.aX("position must be greater than or equal to 0."))
else if(c>n.length)A.X(A.aX("position must be less than or equal to the string length."))
s=c+b>n.length
if(s)A.X(A.aX("position plus length must not go beyond the end of the string."))
s=this.a
r=A.c([0],t._)
q=n.length
p=new A.nj(s,r,new Uint32Array(q))
p.iq(new A.bP(n),s)
o=c+b
if(o>q)A.X(A.aX("End "+o+u.s+p.gl(0)+"."))
else if(c<0)A.X(A.aX("Start may not be negative, was "+c+"."))
throw A.l(new A.j1(n,a,new A.eD(p,c,o)))},
fq(a){this.k5("expected "+a+".",0,this.c)}}
A.DK.prototype={}
A.fZ.prototype={
bB(a,b,c,d){var s=this.$ti
s.i("~(1)?").a(a)
t.Z.a(c)
return A.FM(this.a,this.b,a,!1,s.c)}}
A.jy.prototype={}
A.h_.prototype={
bg(){var s,r=this,q=A.mj(null,t.H),p=r.b
if(p==null)return q
s=r.d
if(s!=null)p.removeEventListener(r.c,s,!1)
r.d=r.b=null
return q},
$id3:1}
A.vQ.prototype={
$1(a){return this.a.$1(A.m(a))},
$S:5}
A.fD.prototype={
gf_(){return A.e(["filter",this.a,"sort",this.b,"search",this.c],t.N,t.z)},
gbb(){var s,r,q=this,p=A.r(t.N,t.z),o=A.c([],t.t)
for(s=q.a,s=new A.aG(s,A.z(s).i("aG<1,2>")).gD(0);s.m();){r=s.d
B.b.u(o,A.M9(r.a,r.b))}p.j(0,"filter",o)
p.j(0,"sort",q.b)
p.j(0,"search",q.c)
if(q.d)p.j(0,"invalid",!0)
return p},
shY(a,b){this.b=t.p.a(b)}}
A.hP.prototype={
gke(){var s,r,q=A.c([],t._)
for(s=this.as,r=0;s.V(r);++r)B.b.u(q,s.h(0,r).b)
return q},
ga7(){var s,r,q,p,o=this.eu
if(o==null){o=this.cp
if(o==null)o=B.c4
else{s=t.N
s=A.r(s,s)
o=t.g.a(o.h(0,"german"))
if(o==null)o=B.l
o=J.bn(o,t.kS)
r=o.$ti
o=new A.S(o,o.gl(0),r.i("S<K.E>"))
r=r.i("K.E")
while(o.m()){q=o.d
if(q==null)q=r.a(q)
p=J.ad(q)
s.j(0,A.a(p.h(q,0)),A.a(p.h(q,1)))}o=s}o=this.eu=o}return o},
gdu(){var s,r,q,p,o,n,m,l,k,j,i=this,h=null,g="name",f=t.s,e=A.c([],f),d=i.gO()
d=A.G(d==null?h:d.h(0,"columns"))
s=d.length
r=0
for(;r<d.length;d.length===s||(0,A.o)(d),++r)e.push(A.n(d[r].h(0,g)))
d=t.N
s=A.r(d,t.a)
q=i.y
q=A.G(q==null?h:q.h(0,"tables"))
p=q.length
r=0
for(;r<q.length;q.length===p||(0,A.o)(q),++r){o=q[r]
if(J.j(o.h(0,"kind"),"table")||J.j(o.h(0,"kind"),"derived")){n=A.n(o.h(0,g))
m=A.c([],f)
for(l=A.G(o.h(0,"columns")),k=l.length,j=0;j<l.length;l.length===k||(0,A.o)(l),++j)m.push(A.n(l[j].h(0,g)))
s.j(0,n,m)}}f=A.c([],f)
q=i.cp
q=q==null?h:q.h(0,"excel")
p=t.g
p.a(q)
q=J.bn(q==null?B.l:q,d)
n=q.$ti
q=new A.S(q,q.gl(0),n.i("S<K.E>"))
n=n.i("K.E")
while(q.m()){m=q.d
if(m==null)m=n.a(m)
l=i.ga7().h(0,m)
f.push(l==null?m:l)}q=i.cp
q=p.a(q==null?h:q.h(0,"polars"))
return new A.is(e,s,f,J.bn(q==null?B.l:q,d))},
aP(a){var s,r,q,p
try{r=this.b.cF(a)
q=t.N
s=A.mW(J.bn(t.j.a(B.q.bh(r==null?"[]":r,null)),q),q)
return s}catch(p){return A.c7(t.N)}},
be(a,b,c){var s
if(c){s=this.aP(a)
s.t(0,b)}else{s=this.aP(a)
s.U(0,b)}s=A.R(s,t.N)
return this.b.cG(a,B.q.bi(s,null))},
ghq(){return this.gR()&&A.jN(this).a<A.jN(this).b},
gcQ(){if(this.ghq()){var s=this.y
s=J.j(s==null?null:s.h(0,"pending"),!0)}else s=!1
return s},
I(){var s,r,q
for(s=this.dk,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q)s[q].$0()},
k(a){t.dl.a(a)
this.dl=this.dl.bV(new A.ki(a),t.H).d8(new A.kj(this))},
a9(a,b){var s=this,r=new A.dw(b?A.kb(a):a,b)
B.b.t(s.ey,r)
B.b.t(s.hj,A.Fx(A.F3(b?9000:4500),new A.kr(s,r)))
s.I()},
ac(a){return this.a9(a,!1)},
S(a,b){return this.iy(a,t.P.a(b))},
dU(a){return this.S(a,B.D)},
iy(a,b){var s=0,r=A.w(t.P),q,p=2,o=[],n=[],m=this,l
var $async$S=A.x(function(c,d){if(c===1){o.push(d)
s=p}for(;;)switch(s){case 0:++m.aU
m.I()
p=3
if(m.aV==null)l=b
else{l=A.b0(b,t.N,t.z)
J.aO(l,"by",m.aV)
l=l}s=6
return A.h(m.a.$2(a,l),$async$S)
case 6:l=d
q=l
n=[1]
s=4
break
n.push(5)
s=4
break
case 3:n=[2]
case 4:p=2;--m.aU
m.I()
s=n.pop()
break
case 5:case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$S,r)},
ee(a){var s,r=A.r(t.N,t.z)
if(a!=null&&a===this.c.a){s=this.y
s=s==null?null:s.h(0,"version")
if(s!=null)r.j(0,"seen",s)}return r},
G(a,b,c){return this.iC(a,t.P.a(b),t.bo.a(c))},
dV(a,b){return this.G(a,b,null)},
iC(a,a0,a1){var s=0,r=A.w(t.Q),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b
var $async$G=A.x(function(a2,a3){if(a2===1){o.push(a3)
s=p}for(;;)switch(s){case 0:d=null
c=!1
if(n.ghq())if(!n.aP("slow").q(0,n.c.a)){g=a==="patch"||a==="replace"
c=g}m=c
f=new A.nl()
$.EH()
g=$.DX.$0()
f.a=g
f.b=null
l=f
p=4
k=A.r(t.N,t.z)
J.aO(k,"store",n.c.a)
if(m)J.aO(k,"then","run")
j="seen"
g=n.y
i=g==null?null:g.h(0,"version")
if(i!=null)J.aO(k,j,i)
J.kg(k,a0)
s=7
return A.h(n.S(a,k),$async$G)
case 7:d=a3
n.ac(a1!=null?a1.$1(d):n.bl(d))
if(m&&l.gjZ()>2500){k=n.c.a
k.toString
n.be("slow",k,!0)
n.ac("Diese Mappe braucht zum Rechnen l\xe4nger: Sie rechnet von jetzt an erst auf Formeln \u203a Neu berechnen.")}p=2
s=6
break
case 4:p=3
b=o.pop()
h=A.ae(b)
n.a9(A.a(h),!0)
s=6
break
case 3:s=2
break
case 6:n.bO=n.ap=n.co=null
s=8
return A.h(n.a8(),$async$G)
case 8:q=d
s=1
break
case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$G,r)},
i_(){return this.k(this.gcc())},
kX(){return B.b.t(this.hj,A.IE(B.ba,new A.kv(this)))},
bC(){return this.km()},
km(){var s=0,r=A.w(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b
var $async$bC=A.x(function(a,a0){if(a===1){o.push(a0)
s=p}for(;;)switch(s){case 0:g={}
f=n.c.a
e=n.y
d=e==null?null:e.h(0,"version")
if(f==null||d==null||n.aU>0||n.k3!=null||n.hi){s=1
break}g.a=null
p=4
m=A.r(t.N,t.z)
J.aO(m,"store",f)
l="by"
k=n.aV
if(k!=null)J.aO(m,l,k)
b=g
s=7
return A.h(n.a.$2("state",m),$async$bC)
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
if(!J.j(h.h(0,"name"),n.aV))l.push(A.a(h.h(0,"name")))}if(B.b.B(l,",")!==B.b.B(n.dg,",")){n.dg=l
n.I()}if(J.j(g.a.h(0,"version"),d)){m=B.q.bi(g.a.h(0,"newer"),null)
l=n.y
if(m===B.q.bi(l==null?null:l.h(0,"newer"),null)){m=B.q.bi(g.a.h(0,"outside"),null)
l=n.y
m=m!==B.q.bi(l==null?null:l.h(0,"outside"),null)}else m=!0
m=m&&n.aU===0}else m=!1
s=m?8:9
break
case 8:n.k(n.gcc())
s=10
return A.h(n.dl,$async$bC)
case 10:s=1
break
case 9:m=!0
if(!J.j(g.a.h(0,"version"),d))if(n.c.a===f){m=n.y
m=!J.j(m==null?null:m.h(0,"version"),d)||n.aU>0}if(m){s=1
break}n.k(new A.kn(g,n))
s=11
return A.h(n.dl,$async$bC)
case 11:case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$bC,r)},
aN(a){return this.k(new A.km(this,a))},
ak(a){var s=this,r=a.a
if(r!=s.c.a)s.f=!1
s.c=a
s.d=r==null&&s.d
s.e=!1
s.w=null
return s.a8()},
a8(){var s=0,r=A.w(t.H),q=this,p,o,n,m,l,k
var $async$a8=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.dU("workspace"),$async$a8)
case 2:m=b
q.x=m
m.toString
p=A.G(J.a1(m,"stores"))
m=q.c
if(m.a==null&&p.length!==0&&!q.d)m=q.c=new A.a8(A.n(B.b.gC(p).h(0,"name")),B.i,null)
if(!m.P(0,q.ez)){m=t.N
q.Q=new A.fD(A.r(m,m),A.c([],t.t),"")
q.as.aa(0)
q.at.aa(0)
q.ax=null
q.dy.aa(0)
q.bw=q.fr=q.fy=q.k1=q.go=q.k2=q.fx=null
q.id=300
q.ev=""
q.k3=q.k4=q.p4=q.ap=q.co=q.ok=q.dj=q.ew=q.ex=null}m=q.c
q.ez=m
m=m.a
s=m==null?3:5
break
case 3:b=null
s=4
break
case 5:s=6
return A.h(q.S("tables",A.e(["store",m],t.N,t.z)),$async$a8)
case 6:case 4:m=b
q.y=m
s=m!=null&&q.cp==null?7:8
break
case 7:s=9
return A.h(q.dU("words").d8(new A.kk()),$async$a8)
case 9:q.cp=b
q.eu=null
case 8:m=q.y
s=J.j(m==null?null:m.h(0,"workbook"),!0)?10:12
break
case 10:l=A
k=J
s=13
return A.h(q.S("sheets",A.e(["store",q.c.a],t.N,t.z)),$async$a8)
case 13:b=l.G(k.a1(b,"sheets"))
s=11
break
case 12:b=A.c([],t.t)
case 11:o=q.z=b
if(q.y!=null){m=q.c
m=m.c==null&&m.b!==B.F}else m=!1
if(m){m=q.c.b===B.E?o:q.ga4()
n=A.T(m,t.P)
if(n!=null){m=q.c
q.c=q.ez=new A.a8(m.a,m.b,A.n(n.h(0,"name")))}}s=q.y!=null&&q.c.b===B.i?14:15
break
case 14:s=16
return A.h(A.cO(q),$async$a8)
case 16:case 15:s=q.y!=null&&q.c.b===B.i&&q.cq?17:18
break
case 17:s=19
return A.h(A.jo(q),$async$a8)
case 19:case 18:s=q.y!=null&&q.c.b===B.E?20:21
break
case 20:s=22
return A.h(A.ji(q),$async$a8)
case 22:case 21:s=q.y!=null&&q.c.b===B.F?23:24
break
case 23:s=25
return A.h(A.zT(q),$async$a8)
case 25:case 24:q.I()
return A.u(null,r)}})
return A.v($async$a8,r)},
ga4(){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=this.y
if(b==null)return A.c([],t.t)
s=A.G(b.h(0,"tables"))
b=t.P
r=A.R(s,b)
for(q=A.G(this.y.h(0,"stacks")),p=q.length,o=t.N,n=t.z,m=t.t,l=A.D(s),k=l.i("A(1)"),l=l.i("y<1>"),j=0;j<q.length;q.length===p||(0,A.o)(q),++j){i=q[j]
h=i.h(0,"name")
g=A.G(i.h(0,"members"))
f=A.D(g)
f=new A.U(g,f.i("@(1)").a(new A.kt()),f.i("U<1,@>")).B(0,", ")
g=i.h(0,"members")
e=i.h(0,"differs")
d=A.c([A.e(["name","sheet","dtype","String"],o,o)],m)
c=A.T(new A.y(s,k.a(new A.ku(i)),l),b)
B.b.u(d,A.G(c==null?null:J.a1(c,"columns")))
r.push(A.e(["name",h,"kind","stack","sheet",f,"ref","","members",g,"differs",e,"columns",d],o,n))}return r},
gO(){var s=this.ga4(),r=A.D(s)
return A.T(new A.y(s,r.i("A(1)").a(new A.ks(this)),r.i("y<1>")),t.P)},
gR(){var s=this.y
return J.j(s==null?null:s.h(0,"workbook"),!0)},
bl(a){var s,r,q,p,o,n,m,l,k,j=t.P
j.a(a)
s=t.f.b(a.h(0,"then"))?j.a(a.h(0,"then")):a
r=s.h(0,"recalculate")
if(j.b(r)){q=J.aq(t.j.a(r.h(0,"kept")))
j=J.j(r.h(0,"done"),1)?"eine Spalte oder Zelle":A.a(r.h(0,"done"))+" Spalten und Zellen"
if(q===0)p=""
else if(this.gR())p=" "+(q===1?"Eine braucht":""+q+" brauchen")+" die Mappe (Formeln \u203a Neu berechnen)."
else p=" "+q+" nicht berechnet (die Spalte anklicken zeigt, warum)."
return"Neu berechnet: "+j+"."+p}o=s.h(0,"run")
if(j.b(o)){n=B.b.az(A.G(o.h(0,"not_computed")),0,new A.ko(),t.n)
m=t.g.a(o.h(0,"regions_gone"))
if(m==null)m=B.l
j=J.ad(m)
l=j.gL(m)?"":" Achtung: Das Blatt wird jetzt anders gelesen (nicht mehr da: "+j.B(m,", ")+"); \xbbR\xfcckg\xe4ngig\xab stellt den Stand davor wieder her."
j=A.a(o.h(0,"computed"))
p=A.a(o.h(0,"formula_cells"))
k=n>0?" "+A.a(n)+" nicht berechnet.":""
return"Mappe gerechnet: "+j+" von "+p+" Formelzellen."+k+l}return"Erledigt."},
bJ(a,b,c,d,e,f,g,h){return new A.f(null,null,null,t.de.a(c),t.ov.a(f),a,new A.kl(this,b),g,e,!0,b.gdq(),d,h)},
jo(a,b,c,d,e,f,g){return this.bJ(a,b,c,d,e,f,g,B.c)},
jm(a,b,c,d){return this.bJ(a,b,B.d,null,c,null,d,B.c)},
d2(a,b){return this.bJ(a,b,B.d,null,!1,null,null,B.c)},
jn(a,b,c,d){return this.bJ(a,b,B.d,null,!1,null,c,d)},
jl(a,b,c){return this.bJ(a,b,B.d,null,!1,null,null,c)},
fW(a,b,c){return this.bJ(a,b,B.d,null,!1,null,c,B.c)},
kK(a){var s,r=this,q=A.R(r.gbX().a,t.j9),p=r.gbX().b
p=p==null?null:p.gjC()
if(p!=null)B.b.u(q,p)
B.b.u(q,r.gbX().d)
B.b.u(q,A.FP(r))
q=new A.kp().$1(q)
p=A.z(q)
s=A.T(new A.y(q,p.i("A(p.E)").a(new A.kq(a)),p.i("y<p.E>")),t.q)
q=s==null
if(!q)s.r.$0()
return!q},
gbX(){var s=this.gbE()!=="read"?this.gfM():A.Mu(this.gfM())
return s},
gbE(){var s=this.x
s=s==null?null:s.h(0,"role")
return A.a(s==null?"manage":s)},
gfM(){var s,r,q,p,o,n,m,l=this
l.cr.aa(0)
if(l.y==null)s=l.x==null?B.N:A.Jv(l)
else if(l.e){r=A.Ji(l)
s=r}else{if(l.f)r=A.JP(l)
else if(l.w!=null)r=A.IT(l)
else switch(l.c.b.a){case 0:if(l.bw!=null)r=A.Jx(l)
else r=l.ap!=null&&l.co!=null?A.HK(l):A.IZ(l)
break
case 1:r=A.JT(l)
break
case 2:r=A.IR(l)
break
case 3:r=A.K1(l)
break
default:r=null}s=r}r=A.Jn(l)
q=A.Js(l)
p=l.y==null||l.e||l.f||l.c.b!==B.i?B.N:A.Ju(l)
if(l.y==null)o=B.d
else{n=l.c.b
A:{if(B.E===n){o=A.Jt(l)
break A}if(B.i===n||B.B===n){o=l.ap!=null?B.d:A.Jw(l)
break A}if(B.F===n){o=B.d
break A}o=null}}m=A.R(l.ey,t.jT)
return new A.iS(r,q,p,s,o,m,l.aU>0)},
sjU(a){this.r=t.p.a(a)},
si1(a){this.CW=t.P.a(a)},
sjM(a){this.cx=t.p.a(a)},
sht(a){this.fy=t.Q.a(a)},
skE(a){this.go=t.Q.a(a)},
sbY(a){this.k4=t.ak.a(a)},
sem(a){this.p4=t.Q.a(a)},
sdr(a){this.R8=t.Q.a(a)},
seQ(a){this.ry=t.p.a(a)},
skq(a){this.to=t.p.a(a)},
seR(a){this.x1=t.Q.a(a)},
scu(a){this.y2=t.ez.a(a)},
sdD(a){this.bw=t.bz.a(a)},
sdE(a){this.hh=t.Q.a(a)},
sdF(a){this.co=t.Q.a(a)},
sj5(a){this.di=t.bG.a(a)},
sb6(a){this.dj=t.Q.a(a)},
sl1(a){this.bO=t.cR.a(a)},
shu(a){this.ex=t.bN.a(a)}}
A.ki.prototype={
$1(a){return this.a.$0()},
$S:139}
A.kj.prototype={
$1(a){return this.a.a9(A.a(A.bf(a)),!0)},
$S:140}
A.kr.prototype={
$0(){var s=this.a
B.b.U(s.ey,this.b)
s.I()},
$S:0}
A.kv.prototype={
$1(a){t.hU.a(a)
return this.a.bC()},
$S:141}
A.kn.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:m=p.b
l=m.y
l=l==null?null:l.h(0,"version")
o=p.a
if(J.j(l,o.a.h(0,"version"))){s=1
break}m.dy.aa(0)
m.fx=m.k1=null
if(m.ap!=null){m.ap=null
m.ac("Der Verlauf hat sich inzwischen ge\xe4ndert.")}l=o.a.h(0,"by")
n=A.a(l==null?"":l)
if(n.length===0)l="Von anderer Stelle"
else l=n==="Agent"?"Vom Agenten":"Von "+n
m.ac(l+" ge\xe4ndert: "+A.bp(o.a.h(0,"what")))
s=3
return A.h(m.a8(),$async$$0)
case 3:s=m.bw!=null?4:5
break
case 4:m.ac("Daten haben sich ge\xe4ndert: Vorschau neu.")
s=6
return A.h(A.h0(m),$async$$0)
case 6:case 5:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.km.prototype={
$0(){return this.a.ak(this.b)},
$S:1}
A.kk.prototype={
$1(a){A.bf(a)
return A.r(t.N,t.z)},
$S:142}
A.kt.prototype={
$1(a){return t.P.a(a).h(0,"sheet")},
$S:144}
A.ku.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),B.b.gC(A.G(this.a.h(0,"members"))).h(0,"region"))},
$S:2}
A.ks.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.c)},
$S:2}
A.ko.prototype={
$2(a,b){return A.aI(a)+A.aI(t.P.a(b).h(0,"cells"))},
$S:42}
A.kl.prototype={
$0(){return this.a.aN(this.b)},
$S:0}
A.kp.prototype={
hG(a){var s=this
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
return b.h5(s.$1(l.d))
case 9:q=6
break
case 7:q=l instanceof A.M?10:11
break
case 10:q=12
return b.h5(s.$1(l.b))
case 12:case 11:case 6:case 3:r.length===n||(0,A.o)(r),++m
q=2
break
case 4:return 0
case 1:return b.c=o.at(-1),3}}}},
$1(a){return new A.ch(this.hG(t.d7.a(a)),t.h9)},
$S:151}
A.kq.prototype={
$1(a){t.q.a(a)
return a.a===this.a&&a.r!=null},
$S:39}
A.lC.prototype={
$1(a){var s=this.a,r=A.D(s)
return A.T(new A.y(s,r.i("A(1)").a(new A.lD(a)),r.i("y<1>")),t.N)},
$S:48}
A.lD.prototype={
$1(a){return A.n(a).toLowerCase()===B.a.v(this.a).toLowerCase()},
$S:8}
A.lw.prototype={
$0(){var s=this.b
return A.b1(s,new A.lv(this.a,s,this.c))},
$S:0}
A.lv.prototype={
$0(){var s,r=this.b.Q,q=this.c.b,p=q.length
if(2>=p)return A.i(q,2)
s=q[2]
if(s==="enth\xe4lt"){if(3>=p)return A.i(q,3)
q=q[3]
q.toString}else{if(3>=p)return A.i(q,3)
q=A.a(s)+" "+A.a(q[3])}r.a.j(0,this.a.a,q)
return q},
$S:0}
A.lx.prototype={
$0(){var s=this.a
return A.b1(s,new A.lu(s,this.b))},
$S:0}
A.lu.prototype={
$0(){var s=this.a.Q,r=this.b.b
if(1>=r.length)return A.i(r,1)
r=r[1]
r.toString
return s.c=r},
$S:0}
A.ly.prototype={
$0(){var s=this.a
return s.k(new A.lt(s,this.b))},
$S:0}
A.lt.prototype={
$0(){return A.aY(this.a,this.b,null)},
$S:12}
A.lz.prototype={
$0(){var s=this.a
return s.k(new A.ls(s,this.b,this.c))},
$S:0}
A.ls.prototype={
$0(){var s,r=this.a,q=r.c.c
q.toString
s=this.c.b
if(2>=s.length)return A.i(s,2)
s=s[2]
s.toString
return A.c0(r,q,this.b,s)},
$S:1}
A.lI.prototype={
$3(a,b,c){var s,r,q,p,o,n,m=b.f
if(m.length===0||m==="+")return
s=a+m
m=b.r
if(m!=null)B.b.t(this.a,new A.av(s,c,m))
for(m=b.d,r=m.length,q=s+" \u203a ",p=b.a==="book",o=0;o<m.length;m.length===r||(0,A.o)(m),++o){n=m[o]
this.$3(p?a:q,n,c)}},
$S:156}
A.lJ.prototype={
$2(a,b){var s,r,q,p,o,n,m,l,k,j,i,h
t.d7.a(a)
for(s=a.length,r=this.a,q=t.fo,p=0;p<a.length;a.length===s||(0,A.o)(a),++p){o=a[p]
if(o instanceof A.f)r.$3("",o,b)
if(o instanceof A.M){n=o.a===B.az?"Ebene":b
this.$2(o.b,n)}if(o instanceof A.dm&&o.d!=null)for(n=A.aQ(o.a,0,q),m=J.Y(n.a),l=n.b,n=new A.a6(m,l,A.z(n).i("a6<1>")),k=o.d;n.m();){j=n.c
j=j>=0?new A.C(l+j,m.gp()):A.X(A.af())
i=j.b
j=J.Y(i.f?B.d:k.$2(-1,j.a))
h=i.a+" \u203a "
while(j.m())r.$3(h,j.gp(),"Spalte")}}},
$S:157}
A.lA.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.lE.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j
if(a.toLowerCase()===B.a.v(this.a).toLowerCase())return-1
s=B.a.aC(a.toLowerCase(),A.q("[^\\p{L}\\p{N}]+",!0,!1,!0))
r=A.D(s)
q=r.i("y<1>")
p=A.R(new A.y(s,r.i("A(1)").a(new A.lF()),q),q.i("p.E"))
for(s=this.b,r=s.length,o=0,n=0;n<s.length;s.length===r||(0,A.o)(s),++n){m=s[n]
q=m.length
l=q>=5?B.a.A(m,0,q-1):m
k=B.b.bQ(p,new A.lG(m))
j=B.b.bQ(p,new A.lH(l))
if(k<0&&j<0)return null
o+=k>=0?k:j+1}return o},
$S:159}
A.lF.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.lG.prototype={
$1(a){return B.a.E(A.n(a),this.a)},
$S:8}
A.lH.prototype={
$1(a){return B.a.E(A.n(a),this.a)},
$S:8}
A.lB.prototype={
$2(a,b){var s,r=t.bS
r.a(a)
r.a(b)
r=a.a
s=b.a
return r!==s?B.e.a5(r,s):B.e.a5(a.b,b.b)},
$S:163}
A.kR.prototype={
$1(a){var s,r,q,p,o
if(B.a.v(a).length===0)return
s=this.a
r=s.di
q=A.D(r)
p=t.c4
o=A.T(new A.y(r,q.i("A(1)").a(new A.kP(a)),q.i("y<1>")),p)
if(o==null)o=A.T(A.EU(s,a),p)
if(o==null)s.a9("Dazu gibt es hier nichts: \xbb"+a+"\xab.",!0)
else o.c.$0()},
$S:4}
A.kP.prototype={
$1(a){return t.c4.a(a).a===this.a},
$S:170}
A.kQ.prototype={
$2(a,b){var s,r,q,p,o=this.a
o.sj5(A.EU(o,a))
if(o.di.length===0)o=null
else{s=A.c([],t.I)
for(o=o.di,r=o.length,q=0;q<o.length;o.length===r||(0,A.o)(o),++q){p=o[q]
s.push(new A.C(p.a,p.b))}o=new A.cC(0,s)}return o},
$S:14}
A.lr.prototype={
$0(){var s=0,r=A.w(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6
var $async$$0=A.x(function(a7,a8){if(a7===1){o.push(a8)
s=p}for(;;)switch(s){case 0:a4=n.a
a5=a4.k3
if(a5==null){s=1
break}c=a4.gke()
b=t.S
m=A.ah(c,0,A.aF(300,"count",b),A.D(c).c).b8(0)
l=null
p=4
c=a4.c
a=a5.a[1]
a0=a5.a[2]
a1=B.a.v(B.a.W(B.a.v(a5.a[3]),A.q("^=",!0,!1,!1),""))
a2=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
a1=a2.b.test(a1)||B.a.q(a1,"pl.col(")?a1:A.k8(a1,a4.ga7())
a2=t.z
s=7
return A.h(a4.a.$2("preview",A.e(["store",c.a,"region",a,"name",a0,"logic",a1,"rows",m],t.N,a2)),$async$$0)
case 7:k=a8
j=t.g.a(J.a1(k,"values"))
a1=a5.a[3]
if(j==null)i=null
else{i=A.r(b,a2)
for(c=A.aQ(j,0,a2),a=J.Y(c.a),a0=c.b,c=new A.a6(a,a0,A.z(c).i("a6<1>"));c.m();){a2=c.c
h=a2>=0?new A.C(a0+a2,a.gp()):A.X(A.af())
g=null
f=null
e=h
g=e.a
f=e.b
a2=A.cY(m,g,b)
if(a2==null)a2=g
J.aO(i,a2,f)}i=i}l=new A.eJ(a1,i,null)
p=2
s=6
break
case 4:p=3
a6=o.pop()
d=A.ae(a6)
l=new A.eJ(a5.a[3],null,A.a(d))
s=6
break
case 3:s=2
break
case 6:i=a4.k3
i=i==null?null:i.a[3]
if(i!==a5.a[3]){s=1
break}a4.sbY(l)
a4.I()
case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$$0,r)},
$S:1}
A.lq.prototype={
$2(a,b){var s=t.bP
return B.e.a5(s.a(a).a,s.a(b).a)},
$S:174}
A.l9.prototype={
$0(){var s=this.a
return s.k(new A.l8(s,this.b))},
$S:0}
A.l8.prototype={
$0(){var s=this.b.a
return A.c0(this.a,s[1],s[2],s[3])},
$S:1}
A.la.prototype={
$0(){return A.ES(this.a,this.b)},
$S:0}
A.kz.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
if(p.p3===o)o=null
p.p3=o
if(p.ap!=null&&o!=="history"){p.sdF(null)
p.ap=null}s=2
return A.h(A.co(p),$async$$0)
case 2:p.I()
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.l7.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.kL.prototype={
$1(a){return a==="leer"?null:B.a.v(B.a.N(a,1))},
$S:48}
A.kM.prototype={
$4(a,b,c,d){var s,r,q,p,o=this,n=null
if(b!=="leer")s=B.a.E(b,"= ")&&!B.a.q(b," und ")
else s=!0
if(s){r=o.a
r=r==null?n:B.b.q(r,o.b.$1(b))
q=r===!0}else q=o.c===b
r=d===0?0:c/d
p=q?"Abw\xe4hlen":"Dazunehmen: auch diese Zeilen zeigen"
return new A.f(n,r,n,B.d,n,a,new A.kO(o.d,s,o.c,b,o.e,o.a,q,o.b),p,q,!0,n,A.a(c),B.c)},
$S:175}
A.kO.prototype={
$0(){var s=this,r=s.a
return A.b1(r,new A.kN(s.b,s.c,s.d,r,s.e,s.f,s.r,s.w))},
$S:0}
A.kN.prototype={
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
q=o.c
if(o.r)B.b.U(s,r.$1(q))
else B.b.t(s,r.$1(q))
r=s.length
q=o.e
p=o.d.Q
if(r===0)p.a.U(0,q)
else p.a.j(0,q,A.Mr(s))},
$S:0}
A.kD.prototype={
$2(a,b){A.aI(a)
t.P.a(b)
return A.aI(b.h(0,"n"))>a?A.aI(b.h(0,"n")):a},
$S:42}
A.kE.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.kF.prototype={
$1(a){return B.a.q(A.a(t.P.a(a).h(0,"value")).toLowerCase(),this.a)},
$S:2}
A.kG.prototype={
$1(a){var s=this.a
return A.b1(s,new A.kC(s,a))},
$S:4}
A.kC.prototype={
$0(){return this.a.dh=this.b},
$S:0}
A.kH.prototype={
$0(){var s=this.a
return A.b1(s,new A.kB(s,this.b))},
$S:0}
A.kB.prototype={
$0(){return this.a.Q.a.U(0,this.b)},
$S:0}
A.kI.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"n"),0)},
$S:2}
A.kJ.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"n"),0)},
$S:2}
A.kK.prototype={
$0(){var s=this.a
return A.b1(s,new A.kA(s,this.b))},
$S:0}
A.kA.prototype={
$0(){return this.a.Q.a.U(0,this.b)},
$S:0}
A.l5.prototype={
$1(a){var s,r=t.s,q=A.c([],r),p=A.cY(this.a,a,t.P)
if(p!=null){s=p.h(0,"by")
B.b.u(q,A.c([A.a(s==null?"":s),A.kw(p.h(0,"at"))],r))}return new A.y(q,t.k.a(new A.l6()),t.D).B(0,", ")},
$S:27}
A.l6.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.l4.prototype={
$1(a){var s,r="what"
t.P.a(a)
switch(a.h(0,"kind")){case"undo":s="Zur\xfcckgenommen: "+A.bp(a.h(0,r))
break
case"redo":s="Wiederholt: "+A.bp(a.h(0,r))
break
case"restore":s="Version \xbb"+B.a.W(A.a(a.h(0,r)),"version ","")+"\xab wiederhergestellt"
break
case"outside":s="Dateien von au\xdfen \xfcbernommen"
break
default:s=A.bp(a.h(0,r))
break}return s},
$S:3}
A.kZ.prototype={
$0(){var s=this.b
return s.k(new A.kY(this.a,s))},
$S:0}
A.kY.prototype={
$0(){var s=this.a
return this.b.G("redo",A.e(["steps",s.b+1],t.N,t.z),new A.kT(s))},
$S:6}
A.kT.prototype={
$1(a){var s,r
t.P.a(a)
s=this.a
r=s.b
return r===0?"Wiederholt: "+A.bp(s.a):""+(r+1)+" Schritte wiederholt."},
$S:3}
A.l_.prototype={
$0(){var s=this.a
return s.k(new A.kX(s))},
$S:0}
A.kX.prototype={
$0(){return A.e_(this.a,null,null)},
$S:1}
A.l0.prototype={
$0(){var s=this.b
return s.k(new A.kW(this.a,s))},
$S:0}
A.kW.prototype={
$0(){return A.e_(this.b,this.a.a+1,null)},
$S:1}
A.l1.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.l2.prototype={
$0(){var s=this.a
return s.k(new A.kV(s))},
$S:0}
A.kV.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:l=p.a
s=3
return A.h(l.b.aD("Name der Version (z. B. \xbbMonatsende\xab): Sie bleibt, auch wenn alte Schritte gehen."),$async$$0)
case 3:k=b
if(k==null||B.a.v(k).length===0){s=1
break}o=A.r(t.N,t.z)
o.j(0,"store",l.c.a)
n=B.a.v(k)
o.j(0,"name",n)
m=l.aV
if(m!=null)o.j(0,"by",m)
s=4
return A.h(l.S("mark",o),$async$$0)
case 4:l.ac("Version \xbb"+n+"\xab gespeichert.")
s=5
return A.h(l.a8(),$async$$0)
case 5:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.l3.prototype={
$0(){var s=this.a
return s.k(new A.kU(s,this.b))},
$S:0}
A.kU.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.h(o.b.ar("Version \xbb"+A.a(n.h(0,"name"))+"\xab wiederherstellen? Die Daten sind danach wie zu dieser Version; \xbbR\xfcckg\xe4ngig\xab nimmt das zur\xfcck."),$async$$0)
case 3:if(!b){s=1
break}s=4
return A.h(o.G("restore",A.e(["name",n.h(0,"name")],t.N,t.z),new A.kS(n)),$async$$0)
case 4:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.kS.prototype={
$1(a){t.P.a(a)
return"Version \xbb"+A.a(this.a.h(0,"name"))+"\xab wiederhergestellt."},
$S:3}
A.lf.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.lo.prototype={
$1(a){var s=0,r=A.w(t.H),q=this
var $async$$1=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.G("undo",A.e(["steps",a],t.N,t.z),new A.lp(a,q.b)),$async$$1)
case 2:return A.u(null,r)}})
return A.v($async$$1,r)},
$S:73}
A.lp.prototype={
$1(a){var s
t.P.a(a)
s=this.a
return s===1?"Zur\xfcckgenommen: "+A.bp(J.kh(this.b)):""+s+" Schritte zur\xfcckgenommen (\xbbWiederholen\xab holt sie wieder)."},
$S:3}
A.lg.prototype={
$0(){return this.a.k(new A.le(this.b,this.c))},
$S:0}
A.le.prototype={
$0(){return this.a.$1(this.b-1)},
$S:1}
A.lh.prototype={
$0(){return this.a.k(new A.ld(this.b,this.c))},
$S:0}
A.ld.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.li.prototype={
$0(){var s=this.a
return s.k(new A.lc(s))},
$S:0}
A.lc.prototype={
$0(){return A.e_(this.a,null,null)},
$S:1}
A.lj.prototype={
$0(){var s=this.a
return s.k(new A.lb(s,this.b,this.c))},
$S:0}
A.lb.prototype={
$0(){return A.e_(this.a,this.b,A.n(this.c.h(0,"name")))},
$S:1}
A.lk.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.ll.prototype={
$1(a){A.ac(a)},
$S:21}
A.ln.prototype={
$1(a){var s=A.cY(this.a,a,t.S)
if(s==null)s=a
if(typeof s!=="number")return s.cL()
return new A.d2(A.a(s+1),null,!1,null)},
$S:37}
A.lm.prototype={
$2(a,b){var s,r,q,p,o=this,n=null,m=o.a
if(!(a>=0&&a<m.length))return A.i(m,a)
m=m[a]
s=o.b
if(!(b>=0&&b<s.length))return A.i(s,b)
r=m.h(0,s[b])
m=A.cY(o.c,a,t.S)
if(m==null)m=a
if(!(b<s.length))return A.i(s,b)
q=new A.C(m,s[b])
s=A.aA(r)
m=o.d
p=m.V(q)?B.ac:B.A
if(m.V(q)){m=m.h(0,q)
m="vorher: "+A.a(m==null?"leer":m)}else m=n
return new A.b8(s,typeof r=="number",p,n,m,n,n,n,n)},
$S:32}
A.op.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.c)},
$S:2}
A.on.prototype={
$2(a,b){var s=this.a,r=A.D(s)
return A.T(new A.y(s,r.i("A(1)").a(new A.oo(a,b)),r.i("y<1>")),t.jh)},
$S:77}
A.oo.prototype={
$1(a){var s=this.a,r=t.jh.a(a).b.a,q=!1
if(s>=r[0])if(s<=r[2]){s=this.b
s=s>=r[1]&&s<=r[3]}else s=q
else s=q
return s},
$S:78}
A.oj.prototype={
$1(a){var s=this.a
return s.k(new A.oi(s,this.b,this.c,a))},
$S:4}
A.oi.prototype={
$0(){var s,r=this,q=r.a,p=r.b.h(0,"name"),o=r.d
if(B.a.E(o,"=")){o=B.a.N(o,1)
s=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
o="="+(s.b.test(o)||B.a.q(o,"pl.col(")?o:A.k8(o,q.ga7()))}else o=A.hL(o,null)
s=t.N
return q.dV("set_cells",A.e(["sheet",p,"cells",A.c([A.e(["cell",r.c,"value",o],s,t.X)],t.ke)],s,t.z))},
$S:6}
A.ol.prototype={
$1(a){return this.a.h(0,a)},
$S:79}
A.om.prototype={
$2(a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=this,a2=null
if(a1.a.V(new A.C(a3,a4)))return a2
s=a1.b.h(0,new A.C(a3,a4))
r=s==null
if(r)q=B.a4
else{p=t.Y.a(a1.c.h(0,A.a(J.a1(s,4))))
q=p==null?B.a4:p}o=a1.d.$2(a3,a4)
p=o==null
n=p?a2:o.b
m=r?"":A.a(J.a1(s,2))
l=a1.e.h(0,new A.C(a3,a4))
k=J.j(q.h(0,"bold"),!0)
j=J.j(q.h(0,"italic"),!0)
i=A.a5(q.h(0,"fill"))
h=A.a5(q.h(0,"color"))
g=A.a5(q.h(0,"align"))
if(g==null){g=A.q("^-?[\\d.,]+%?$",!0,!1,!1)
g=g.b.test(m)?"right":a2}f=l==null
e=f?a2:l.a
if(e==null)e=1
f=f?a2:l.b
if(f==null)f=1
d=p?a2:B.aE.h(0,o.a.h(0,"kind"))
if(n==null)c=""
else{c=n.a
b=a3===c[0]?"t":""
a=a3===c[2]?"b":""
a0=a4===c[1]?"l":""
c=a4===c[3]?"r":""
c=b+a+a0+c}r=!r&&J.a1(s,3)!=null
b=J.j(a1.f,new A.C(a3,a4))
if(p)p=a2
else{p=o.a
a=p.h(0,"kind")
a0=B.C.h(0,a)
a=a0==null?A.a(a):a0
p=a+" "+A.a(p.h(0,"name"))}return new A.dB(m,k,j,i,h,g,e,f,d,c,r,b,p,new A.og(a1.r,a3,a4))},
$S:80}
A.og.prototype={
$0(){var s=this.a
s.k1=new A.C(this.b,this.c)
s.I()},
$S:0}
A.ok.prototype={
$0(){var s=this.b
return s.k(new A.oh(this.a,s))},
$S:0}
A.oh.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.b
p.id=q.a.a+600
s=2
return A.h(A.ji(p),$async$$0)
case 2:p.I()
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.oC.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.c)},
$S:2}
A.oD.prototype={
$0(){return A.jm(this.a)},
$S:1}
A.ov.prototype={
$1(a){var s
t.P.a(a)
s=this.a.a
return"Tabelle "+s[1]+" erstellt: "+s[3]+"!"+s[2]+"."},
$S:3}
A.ow.prototype={
$1(a){var s=this.a,r=this.b.a,q=A.IU(s,a,r[3])
s.w=new A.d9([r[0],r[1],q.b,q.a])
s.I()},
$S:4}
A.ox.prototype={
$0(){var s=this.a,r=this.b.a,q=r[3],p=r[2]
s.w=new A.d9([!r[0],r[1],p,q])
s.I()},
$S:0}
A.oy.prototype={
$1(a){var s=this.a,r=this.b.a,q=r[3],p=r[2]
s.w=new A.d9([r[0],A.jp(s,a),p,q])
s.I()},
$S:4}
A.oz.prototype={
$0(){var s=this.a
s.w=null
s.I()},
$S:0}
A.oA.prototype={
$0(){var s=this.a
return s.k(A.IV(s))},
$S:0}
A.uZ.prototype={
$0(){var s=0,r=A.w(t.H),q=1,p=[],o=this,n,m,l,k,j,i,h
var $async$$0=A.x(function(a,b){if(a===1){p.push(b)
s=q}for(;;)switch(s){case 0:q=3
m=o.b
l=o.a
k=o.c
s=6
return A.h(m.S("rows",A.e(["store",l.c,"region",l.b,"expand",A.vM(m),"view",l.a,"offset",k*300,"limit",300],t.N,t.z)),$async$$0)
case 6:n=b
j=m.c
if(j.a==l.c&&j.c==l.b&&m.at.q(0,k)){m.as.j(0,k,new A.C(A.G(J.a1(n,"rows")),J.bn(t.j.a(J.a1(n,"index")),t.S)))
A.FG(m,n)}q=1
s=5
break
case 3:q=2
h=p.pop()
o.b.at.U(0,o.c)
s=5
break
case 2:s=1
break
case 5:o.b.I()
return A.u(null,r)
case 1:return A.t(p.at(-1),r)}})
return A.v($async$$0,r)},
$S:1}
A.uY.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:q.a.$0()
p=q.b
s=2
return A.h(A.cO(p),$async$$0)
case 2:p.I()
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.vn.prototype={
$1(a){var s,r,q
t.P.a(a)
s=A.bM(this.b)
r=this.c
q=r===1?"Wert ist":"Werte sind"
return"Spalte "+this.a+" ist jetzt "+s+"; "+(""+r+" "+q)+" leer."},
$S:3}
A.vo.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" ist jetzt "+this.b+"."},
$S:3}
A.uX.prototype={
$1(a){t.P.a(a)
return this.a+"."},
$S:3}
A.oN.prototype={
$2(a,b){var s,r
t.P.a(a)
s=this.a
r=this.b
return s.G("set_column",A.e(["region",s.c.c,"name",r,"set",a],t.N,t.z),new A.oO(r,b))},
$S:33}
A.oO.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": "+this.b+"."},
$S:3}
A.oJ.prototype={
$0(){return this.a.k(new A.oI(this.b,this.c))},
$S:0}
A.oI.prototype={
$0(){return this.a.$2(A.e(["align",J.j(this.b.h(0,"align"),"left")?null:"left"],t.N,t.z),"Linksb\xfcndig")},
$S:1}
A.oK.prototype={
$0(){return this.a.k(new A.oH(this.b,this.c))},
$S:0}
A.oH.prototype={
$0(){return this.a.$2(A.e(["align",J.j(this.b.h(0,"align"),"center")?null:"center"],t.N,t.z),"Zentriert")},
$S:1}
A.oL.prototype={
$0(){return this.a.k(new A.oG(this.b,this.c))},
$S:0}
A.oG.prototype={
$0(){return this.a.$2(A.e(["align",J.j(this.b.h(0,"align"),"right")?null:"right"],t.N,t.z),"Rechtsb\xfcndig")},
$S:1}
A.oM.prototype={
$0(){return this.a.k(new A.oF(this.b,this.c))},
$S:0}
A.oF.prototype={
$0(){return this.a.$2(A.e(["wrap",!J.j(this.b.h(0,"wrap"),!0)||null],t.N,t.z),"Textumbruch")},
$S:1}
A.va.prototype={
$2(a,b){var s,r,q,p,o=t.P
o.a(a)
s=this.a
r=s.c
q=this.b
o=A.R(this.c,o)
o.push(a)
p=t.N
return s.G("set_column",A.e(["region",r.c,"name",q,"set",A.e(["rules",o],p,t.p)],p,t.z),new A.vb(q,b))},
$S:33}
A.vb.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": "+this.b+"."},
$S:3}
A.vc.prototype={
$3(a,b,c){var s=0,r=A.w(t.H),q,p=this,o,n,m
var $async$$3=A.x(function(d,e){if(d===1)return A.t(e,r)
for(;;)switch(s){case 0:s=3
return A.h(p.a.b.a_(a,""),$async$$3)
case 3:m=e
if(m==null||B.a.v(m).length===0){s=1
break}o=B.a.v(m)
n=A.eW(o)
if(n==null)n='"'+A.a7(o,'"','""')+'"'
s=4
return A.h(p.b.$2(A.e(["kind","when","when","=[@"+p.c+"]"+b+A.a(n),"fill","#ffc7ce","color","#9c0006"],t.N,t.z),c+" "+o+" hervorgehoben"),$async$$3)
case 4:case 1:return A.u(q,r)}})
return A.v($async$$3,r)},
$S:82}
A.vd.prototype={
$0(){return this.a.k(new A.v9(this.b))},
$S:0}
A.v9.prototype={
$0(){return this.a.$2(A.e(["kind","bar","fill","#9ecae1"],t.N,t.z),"Datenbalken")},
$S:1}
A.ve.prototype={
$0(){return this.a.k(new A.v8(this.b))},
$S:0}
A.v8.prototype={
$0(){return this.a.$2(A.e(["kind","scale","colors",A.c(["#f8696b","#ffeb84","#63be7b"],t.s)],t.N,t.z),"Farbskala rot\u2013gelb\u2013gr\xfcn")},
$S:1}
A.vf.prototype={
$0(){return this.a.k(new A.v7(this.b))},
$S:0}
A.v7.prototype={
$0(){return this.a.$3("Zellen hervorheben, die gr\xf6\xdfer sind als:",">","gr\xf6\xdfer als")},
$S:1}
A.vg.prototype={
$0(){return this.a.k(new A.v6(this.b))},
$S:0}
A.v6.prototype={
$0(){return this.a.$3("Zellen hervorheben, die kleiner sind als:","<","kleiner als")},
$S:1}
A.vh.prototype={
$0(){return this.a.k(new A.v5(this.b))},
$S:0}
A.v5.prototype={
$0(){return this.a.$3("Zellen hervorheben, die gleich sind:","=","gleich")},
$S:1}
A.vi.prototype={
$0(){return this.a.k(new A.v4(this.b))},
$S:0}
A.v4.prototype={
$0(){return this.a.$2(A.e(["kind","duplicate","fill","#ffc7ce","color","#9c0006"],t.N,t.z),"doppelte Werte hervorgehoben")},
$S:1}
A.vj.prototype={
$0(){return this.a.k(new A.v3(this.b))},
$S:0}
A.v3.prototype={
$0(){return this.a.$2(A.e(["kind","top","n",10,"fill","#c6efce","color","#006100"],t.N,t.z),"obere 10 hervorgehoben")},
$S:1}
A.vk.prototype={
$0(){return this.a.k(new A.v2(this.b))},
$S:0}
A.v2.prototype={
$0(){return this.a.$2(A.e(["kind","top","n",10,"bottom",!0,"fill","#ffc7ce","color","#9c0006"],t.N,t.z),"untere 10 hervorgehoben")},
$S:1}
A.vl.prototype={
$0(){var s=this.a
return s.k(new A.v1(s,this.b,this.c))},
$S:0}
A.v1.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:s=3
return A.h(p.a.b.a_("Neue Regel: eine Formel der Zeile; wo sie WAHR ergibt, wird die Zelle hervorgehoben (z. B. =[@"+p.b+"]>1000):","="),$async$$0)
case 3:n=b
if(n==null||B.a.v(B.a.W(B.a.v(n),"=","")).length===0){s=1
break}o=B.a.v(n)
s=4
return A.h(p.c.$2(A.e(["kind","when","when",o,"fill","#fff2cc","bold",!0],t.N,t.z),"Regel "+o),$async$$0)
case 4:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.vm.prototype={
$0(){var s=this.a
return s.k(new A.v0(s,this.b))},
$S:0}
A.v0.prototype={
$0(){var s=this.a,r=this.b,q=t.N
return s.G("set_column",A.e(["region",s.c.c,"name",r,"set",A.e(["rules",null],q,t.b)],q,t.z),new A.v_(r))},
$S:6}
A.v_.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": keine Regeln mehr."},
$S:3}
A.uO.prototype={
hN(a){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k,j,i,h
var $async$$1=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:h=p.a
if(a==null)o=""
else{o=A.a(a.h(0,"name"))
n=h.gO()
n=A.G(n==null?null:n.h(0,"measures"))
m=A.D(n)
m=A.T(new A.y(n,m.i("A(1)").a(new A.uP(a)),m.i("y<1>")),t.P)
n=m==null?null:J.a1(m,"formula")
n=B.a.W(A.a(n==null?"":n),"=","")
m=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
n=m.b.test(n)||B.a.q(n,"pl.col(")?n:A.aZ(n,h.ga7(),!0,!0)
n=o+" = "+n
o=n}s=3
return A.h(h.b.a_("Kennzahl: Name = Formel \xfcber die Spalten (z. B. Umsatz = SUMME(menge*preis)); leer nach = entfernt sie:",o),$async$$1)
case 3:o=c
l=o==null?null:J.dg(o)
o=l==null
k=o?null:B.a.au(l,"=")
if(k==null)k=-1
if(o||k<=0){s=1
break}j=B.a.v(B.a.A(l,0,k))
i=B.a.v(B.a.N(l,k+1))
o=A.r(t.N,t.z)
o.j(0,"region",p.b)
o.j(0,"name",j)
if(i.length!==0){n=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
o.j(0,"formula","="+(n.b.test(i)||B.a.q(i,"pl.col(")?i:A.k8(i,h.ga7())))}s=4
return A.h(h.G("set_measure",o,new A.uQ(i,j)),$async$$1)
case 4:case 1:return A.u(q,r)}})
return A.v($async$$1,r)},
$1(a){return this.hN(t.Q.a(a))},
$0(){return this.$1(null)},
$S:83}
A.uP.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.h(0,"name"))},
$S:2}
A.uQ.prototype={
$1(a){var s
t.P.a(a)
s="Kennzahl "+this.b
return this.a.length===0?s+" entfernt.":s+" angelegt."},
$S:3}
A.uR.prototype={
$0(){return this.a.k(new A.uN(this.b,this.c))},
$S:0}
A.uN.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.uS.prototype={
$0(){return this.a.k(this.b)},
$S:0}
A.pf.prototype={
hL(a){var s=0,r=A.w(t.H),q=this,p,o,n,m,l,k
var $async$$1=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:m=t.N
l=t.z
k=A.b0(q.a,m,l)
k.u(0,a)
k.hz(0,new A.pg())
p=q.b
o=p.c
n=q.c
s=2
return A.h(p.G("set_column",A.e(["region",o.c,"name",n,"set",A.e(["check",k.a===0?null:k],m,t.Q)],m,l),new A.ph(k,n)),$async$$1)
case 2:if(c!=null&&p.y1>0){m=p.y1
l=m===1?"Zeile verst\xf6\xdft":"Zeilen versto\xdfen"
p.ac(""+m+" "+l+" schon jetzt gegen eine Regel: Sie sind rot umrandet.")}return A.u(null,r)}})
return A.v($async$$1,r)},
$1(a){return this.hL(t.P.a(a))},
$S:34}
A.pg.prototype={
$2(a,b){A.n(a)
return b==null||J.j(b,!1)},
$S:69}
A.ph.prototype={
$1(a){var s,r
t.P.a(a)
s=this.a
r=this.b
return s.a===0?"Spalte "+r+" hat keine Regel mehr.":"Regel f\xfcr "+r+": "+A.GE(s)+"."},
$S:3}
A.p9.prototype={
$0(){return this.a.k(new A.p7(this.b,this.c))},
$S:0}
A.p7.prototype={
$0(){return this.a.$1(A.e(["required",!J.j(this.b.h(0,"required"),!0)],t.N,t.z))},
$S:1}
A.pa.prototype={
$0(){return this.a.k(new A.p6(this.b,this.c))},
$S:0}
A.p6.prototype={
$0(){return this.a.$1(A.e(["unique",!J.j(this.b.h(0,"unique"),!0)],t.N,t.z))},
$S:1}
A.pb.prototype={
$0(){var s=this,r=s.a
return r.k(new A.p5(r,s.b,s.c,s.d))},
$S:0}
A.p5.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:m=p.a
l=A.c([],t.s)
k=p.c
if(k.h(0,"min")!=null)l.push(A.a(k.h(0,"min")))
if(k.h(0,"max")!=null)l.push("bis "+A.a(k.h(0,"max")))
s=3
return A.h(m.b.a_("Erlaubte Werte von "+p.b+" (z. B. \xbb0 bis 100\xab, \xbbab 0\xab, \xbbbis 2026-12-31\xab):",B.b.B(l," ")),$async$$0)
case 3:o=b
if(o==null){s=1
break}n=A.q("^\\s*(?:ab\\s+)?([^\\s]+)?\\s*(?:bis\\s+([^\\s]+))?\\s*$",!0,!1,!1).Y(B.a.v(o))
if(n==null){q=m.a9("\xbb"+o+"\xab ist kein Bereich: z. B. \xbb0 bis 100\xab.",!0)
s=1
break}m=new A.p8()
l=n.b
if(1>=l.length){q=A.i(l,1)
s=1
break}k=m.$1(l[1])
if(2>=l.length){q=A.i(l,2)
s=1
break}s=4
return A.h(p.d.$1(A.e(["min",k,"max",m.$1(l[2])],t.N,t.z)),$async$$0)
case 4:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.p8.prototype={
$1(a){var s,r=a==null?null:A.eW(a)
A:{if(r==null){s=a
break A}if(r===B.f.aY(r)&&Math.abs(r)<1e15){s=B.f.al(r)
break A}s=r
break A}return s},
$S:86}
A.pc.prototype={
$0(){var s=this,r=s.a
return r.k(new A.p4(r,s.b,s.c,s.d))},
$S:0}
A.p4.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k,j
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:l=t.s
k=A.c([],l)
j=t.g.a(p.c.h(0,"among"))
j=J.Y(j==null?B.t:j)
while(j.m())k.push(A.a(j.gp()))
s=3
return A.h(p.a.b.a_("Erlaubte Werte von "+p.b+", mit Komma getrennt:",B.b.B(k,", ")),$async$$0)
case 3:o=b
if(o==null){s=1
break}l=A.c([],l)
for(k=o.split(","),j=k.length,n=0;n<j;++n){m=B.a.v(k[n])
if(m.length!==0)l.push(m)}s=4
return A.h(p.d.$1(A.e(["among",l.length===0?null:l],t.N,t.z)),$async$$0)
case 4:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.pd.prototype={
$0(){var s=this.a
return s.k(new A.p3(s,this.b,this.c))},
$S:0}
A.p3.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:o=p.b.h(0,"when")
s=3
return A.h(p.a.b.a_("Regel als Formel der Zeile, die WAHR ergibt, wo die Zeile stimmt (z. B. =menge<=bestand):",A.a(o==null?"=":o)),$async$$0)
case 3:n=b
if(n==null){s=1
break}o=B.a.v(n)
s=4
return A.h(p.c.$1(A.e(["when",B.a.W(o,A.q("^=\\s*$",!0,!1,!1),"").length===0?null:o],t.N,t.z)),$async$$0)
case 4:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.pe.prototype={
$0(){var s=this.a
return s.k(new A.p2(s,this.b))},
$S:0}
A.p2.prototype={
$0(){var s=this.a,r=this.b,q=t.N
return s.G("set_column",A.e(["region",s.c.c,"name",r,"set",A.e(["check",null],q,t.b)],q,t.z),new A.p1(r))},
$S:6}
A.p1.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" hat keine Regel mehr."},
$S:3}
A.vN.prototype={
$1(a){var s
t.P.a(a)
if(J.j(a.h(0,"name"),this.a))s=a.h(0,"logic")!=null||a.h(0,"expr")!=null||J.j(a.h(0,"derived"),!0)
else s=!1
return s},
$S:2}
A.vL.prototype={
$0(){return A.bZ(this.a)},
$S:12}
A.uK.prototype={
$1(a){return"\xbb"+A.a(t.P.a(a).h(0,"name"))+"\xab"},
$S:3}
A.oP.prototype={
$1(a){t.P.a(a)
return J.j(a.h(0,"name"),this.a)&&a.h(0,"derived")!=null},
$S:2}
A.oE.prototype={
$1(a){var s
t.P.a(a)
s=a.h(0,"recalculate")!=null?this.b.bl(a):""
return"Spalte "+this.a+" angelegt. "+s},
$S:3}
A.vK.prototype={
$1$at(a){return A.dI(this.a,a)},
$0(){return this.$1$at(null)},
$S:87}
A.u3.prototype={
$1(a){t.P.a(a)
return"PivotTable \xbb"+this.a.a+"\xab angelegt: Felder anhaken (Text kommt in \xbbZeilen\xab, Zahlen in \xbbWerte\xab) oder in die Bereiche ziehen. Ein Doppelklick auf ihren Reiter benennt sie um."},
$S:3}
A.uM.prototype={
$1(a){t.P.a(a)
return J.j(a.h(0,"dtype"),"String")&&a.h(0,"logic")==null},
$S:2}
A.vC.prototype={
$1(a){var s=A.q("(^|_)(id|nr|nummer|no|number|jahr|year|monat|month|plz)$",!1,!1,!1)
return s.b.test(a)},
$S:8}
A.vD.prototype={
$4(a,b,c,d){var s,r,q
t.P.a(c)
t.Q.a(d)
s=t.N
r=A.r(s,t.z)
r.j(0,"source",this.a)
r.j(0,"group",A.c([a],t.s))
if(d!=null)r.j(0,"every",d)
q=this.b
r.j(0,"values",A.c([A.e(["name",A.cm("sum",B.b.gC(q)),"column",B.b.gC(q),"how","sum"],s,s)],t.r))
r.j(0,"sort",A.c([A.e(["column",b,"desc",b!==a],s,t.K)],t.ic))
r.j(0,"chart",c)
return r},
$3(a,b,c){return this.$4(a,b,c,null)},
$S:88}
A.vz.prototype={
$1(a){var s=this,r=s.b,q=t.aY.a(a).a
return!s.a.q(0,A.a(r.c.a)+"|"+s.c+"|"+q[0])&&!s.d.q(0,A.jp(r,q[2]).toLowerCase())},
$S:89}
A.vA.prototype={
$0(){var s=this.b
return s.k(new A.vy(this.a,s))},
$S:0}
A.vy.prototype={
$0(){var s=this.a
return A.cc(this.b,s.b,s.a)},
$S:1}
A.vB.prototype={
$0(){var s=this.b
s.be("suggestions",A.a(s.c.a)+"|"+this.c+"|"+this.a.c,!0)
s.I()},
$S:0}
A.oZ.prototype={
$1(a){return t.c0.a(a).b===this.a.h(0,"kind")},
$S:90}
A.p_.prototype={
$1(a){var s,r=A.q("^(\\d{4})-(\\d{2})-(\\d{2})",!0,!1,!1),q=a==null,p=r.Y(A.a(q?"":a))
if(p==null)return q||J.j(a,"")?"(leer)":A.aA(a)
r=this.a
q=J.ci(r)
if(q.P(r,"year")){r=p.b
if(1>=r.length)return A.i(r,1)
r=r[1]
r.toString}else{r=q.P(r,"month")
q=p.b
s=q.length
if(r){if(2>=s)return A.i(q,2)
r=A.a(q[2])+"."+A.a(q[1])}else{if(3>=s)return A.i(q,3)
r=A.a(q[3])+"."+A.a(q[2])+"."+A.a(q[1])}}return r},
$S:13}
A.p0.prototype={
$1(a){return typeof a=="number"?a:0/0},
$S:92}
A.u4.prototype={
$2(a,b){var s
A.n(a)
s=!0
if(b!=null)if(!(t.j.b(b)&&J.cU(b)))s=typeof b=="string"&&b.length===0
return s},
$S:69}
A.u5.prototype={
$1(a){return"PivotTable neu berechnet. "+this.a.bl(t.P.a(a))},
$S:3}
A.vI.prototype={
$1(a){var s=this.a
return s.k(new A.vJ(s,this.b,t.Q.a(a)))},
$S:93}
A.vJ.prototype={
$0(){var s=A.b0(this.b,t.N,t.z)
s.j(0,"chart",this.c)
return A.bI(this.a,s)},
$S:1}
A.vE.prototype={
$0(){var s=this.b
return this.a.$1(A.e(["kind","bar","x",s.gC(s),"y",this.c],t.N,t.z))},
$S:0}
A.vF.prototype={
$0(){var s=this.b
return this.a.$1(A.e(["kind","line","x",s.gC(s),"y",this.c],t.N,t.z))},
$S:0}
A.vG.prototype={
$0(){return this.a.$1(A.e(["kind","spread","y",this.b],t.N,t.z))},
$S:0}
A.vH.prototype={
$0(){return this.a.$1(null)},
$S:0}
A.uc.prototype={
$0(){return A.dh(this.a,"query")},
$S:0}
A.ut.prototype={
$1(a){var s=this.a,r=A.D(s)
r=A.T(new A.y(s,r.i("A(1)").a(new A.uu(a)),r.i("y<1>")),t.P)
return A.G(r==null?null:J.a1(r,"columns"))},
$S:94}
A.uu.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.ux.prototype={
$1(a){var s,r,q,p=A.c([],t.s)
for(s=this.a.$1(a),r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q)p.push(A.n(s[q].h(0,"name")))
return p},
$S:95}
A.uz.prototype={
$1(a){var s=this.a
return s.k(new A.uA(s,this.b,t.P.a(a)))},
$S:31}
A.uA.prototype={
$0(){var s=A.b0(this.b,t.N,t.z)
s.u(0,this.c)
return A.bI(this.a,s)},
$S:1}
A.uv.prototype={
$1(a){var s,r,q,p,o=A.mW(this.a,t.N)
for(s=this.b,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q)o.t(0,A.a(s[q].h(0,"name")))
if(!o.q(0,a))return a
for(s=a+"_",p=2;;++p){r=s+p
if(!o.q(0,r))return r}},
$S:9}
A.ua.prototype={
$1(a){var s,r,q,p,o,n,m,l=this
if(B.b.q(l.a,a)){s=l.b
s=s.q(s,a)}else s=!0
if(s)return
s=t.N
r=A.r(s,t.z)
q=l.b
s=A.R(q,s)
s.push(a)
r.j(0,"group",s)
s=A.c([],t.t)
for(p=l.d,o=p.length,n=0;n<p.length;p.length===o||(0,A.o)(p),++n){m=p[n]
if(!J.j(m.h(0,"column"),a)||J.j(m.h(0,"how"),"count"))s.push(m)}r.j(0,"values",s)
if(q.gl(0)===0)r.j(0,"sort",null)
l.c.$1(r)},
$S:4}
A.ub.prototype={
$1(a){var s,r,q,p,o,n=this,m=a==="#"
if(!m)if(B.b.q(n.a,a)){s=n.b
s=s.q(s,a)}else s=!0
else s=!1
if(s)return
s=t.N
r=A.r(s,t.z)
q=n.d
p=A.R(q,t.P)
o=n.e
p.push(m?A.e(["name",o.$1(A.cm("count",null)),"how","count"],s,s):A.e(["name",o.$1(A.cm("sum",a)),"column",a,"how","sum"],s,s))
r.j(0,"values",p)
if(n.b.gl(0)===0&&q.length===0)r.j(0,"sort",null)
n.c.$1(r)},
$S:4}
A.uy.prototype={
$1(a){var s,r,q,p,o,n=A.c([],t.s)
for(s=this.b,r=s.$ti,s=new A.S(s,s.gl(0),r.i("S<K.E>")),r=r.i("K.E");s.m();){q=s.d
if(q==null)q=r.a(q)
if(q!==a)n.push(q)}s=A.c([],t.t)
for(r=this.c,q=r.length,p=0;p<r.length;r.length===q||(0,A.o)(r),++p){o=r[p]
if(!J.j(o.h(0,"column"),a))s.push(o)}return this.a.$1(A.e(["group",n,"values",s],t.N,t.z))},
$S:4}
A.uw.prototype={
$1(a){var s,r="name",q="column"
t.P.a(a)
if(a.h(0,"expr")!=null||J.j(a.h(0,"how"),"count")||a.h(0,"measure")!=null)s=A.a(a.h(0,r))
else if(J.j(a.h(0,r),A.cm(A.a(a.h(0,"how")),a.h(0,q))))s=A.a(a.h(0,r))
else{s=J.j(a.h(0,r),a.h(0,q))?"":A.a(a.h(0,r))+": "
s+=A.cm(A.a(a.h(0,"how")),a.h(0,q))}return s},
$S:3}
A.ud.prototype={
$1(a){return B.b.q(B.J,t.P.a(a).h(0,"dtype"))},
$S:2}
A.ue.prototype={
$1(a){return J.j(t.P.a(a).h(0,"dtype"),"String")},
$S:2}
A.ul.prototype={
$1(a){return this.a.$1(A.e(["source",a,"join",null,"group",null,"values",null,"filter",null,"filter_text",null,"sort",null],t.N,t.z))},
$S:4}
A.um.prototype={
$1(a){var s,r,q,p,o,n,m,l=this
if(a.length===0)return l.a.$1(A.e(["join",null],t.N,t.z))
s=l.b
r=s.$1(a)
q=s.$1(l.c.h(0,"source"))
s=J.ad(r)
p=A.D(q)
o=t.N
n=A.T(new A.y(q,p.i("A(1)").a(s.gjT(r)),p.i("y<1>")),o)
p=n==null
m=p?B.b.gC(q):n
l.a.$1(A.e(["join",A.e(["table",a,"on",A.c([A.c([m,p?s.gC(r):n],t.s)],t.E)],o,t.K)],o,t.z))},
$S:4}
A.un.prototype={
$1(a){var s=t.N,r=t.z,q=A.b0(this.b,s,r),p=this.c
q.j(0,"on",A.c([A.c([a,p.$ti.y[1].a(J.a1(p.a,1))],t.s)],t.E))
return this.a.$1(A.e(["join",q],s,r))},
$S:4}
A.uo.prototype={
$1(a){var s=t.N,r=t.z,q=A.b0(this.b,s,r),p=this.c
q.j(0,"on",A.c([A.c([p.$ti.y[1].a(J.a1(p.a,0)),a],t.s)],t.E))
return this.a.$1(A.e(["join",q],s,r))},
$S:4}
A.uq.prototype={
$1(a){var s,r,q
try{this.a.$1(A.e(["filter",A.GK(a,this.b),"filter_text",B.a.v(a)],t.N,t.z))}catch(r){q=A.ae(r)
if(t.lW.b(q)){s=q
this.c.a9(s.geI(),!0)}else throw r}},
$S:4}
A.up.prototype={
$2(a,b){return A.Dj(a,b,new A.is(this.a,B.c5,B.O,this.b.gdu().d))},
$S:14}
A.ur.prototype={
$0(){var s,r,q=this,p=null,o=q.a,n=A.n(o.h(0,"name")),m=B.b.q(B.J,o.h(0,"dtype"))
o=q.b
s=o.q(o,n)||B.b.aL(q.c,new A.u8(n))
o=s?"\u2611":"\u2610"
if(s)r="Haken weg: aus \xbbZeilen\xab und \xbbWerte\xab nehmen"
else r=m?"Anhaken: in \xbbWerte\xab, als Summe. Oder in \xbbZeilen\xab ziehen.":"Anhaken: in \xbbZeilen\xab, eine Zeile je Wert. Oder in \xbbWerte\xab ziehen."
return new A.f("field."+n,p,n,B.d,p,o+" "+n,new A.u9(s,q.d,n,m,q.e,q.f),r,s,!1,p,p,B.c)},
$S:16}
A.u8.prototype={
$1(a){return J.j(t.P.a(a).h(0,"column"),this.a)},
$S:2}
A.u9.prototype={
$0(){var s,r=this
if(r.a)s=r.b.$1(r.c)
else{s=r.c
s=r.d?r.e.$1(s):r.f.$1(s)}return s},
$S:0}
A.us.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.h(0,"source"))},
$S:2}
A.uf.prototype={
$0(){var s=this,r=null,q=s.a,p=s.b,o=B.b.aL(q,new A.u6(p)),n=o?"\u2611":"\u2610",m=A.a(p.h(0,"name")),l=A.a(p.h(0,"name")),k=B.a.W(A.a(p.h(0,"formula")),"=",""),j=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
k=j.b.test(k)||B.a.q(k,"pl.col(")?k:A.aZ(k,s.d.ga7(),!0,!0)
return new A.f("field.measure",r,r,B.d,r,n+" \u2211 "+m,new A.u7(s.c,o,q,p),"Kennzahl "+l+" = "+k+": je Gruppe gerechnet",o,!1,r,r,B.c)},
$S:16}
A.u6.prototype={
$1(a){return J.j(t.P.a(a).h(0,"measure"),this.a.h(0,"name"))},
$S:2}
A.u7.prototype={
$0(){var s,r,q,p,o,n,m=this,l="name"
if(m.b){s=A.c([],t.t)
for(r=m.c,q=r.length,p=m.d,o=0;o<r.length;r.length===q||(0,A.o)(r),++o){n=r[o]
if(!J.j(n.h(0,"measure"),p.h(0,l)))s.push(n)}}else{s=A.R(m.c,t.P)
r=m.d
s.push(A.e(["measure",r.h(0,l),"name",r.h(0,l)],t.N,t.z))}return m.a.$1(A.e(["values",s],t.N,t.z))},
$S:0}
A.ug.prototype={
$0(){var s,r,q,p,o=A.c([],t.s)
for(s=this.b,r=s.$ti,s=new A.S(s,s.gl(0),r.i("S<K.E>")),q=this.c,r=r.i("K.E");s.m();){p=s.d
if(p==null)p=r.a(p)
if(p!==q)o.push(p)}return this.a.$1(A.e(["group",o],t.N,t.z))},
$S:0}
A.uh.prototype={
$0(){var s,r,q,p,o,n,m=this,l=A.c([],t.t)
for(s=m.c,r=s.length,q=m.d,p=m.a,o=0;o<s.length;s.length===r||(0,A.o)(s),++o){n=s[o]
l.push(n===q?A.H1(n,p.a):n)}return m.b.$1(A.e(["values",l],t.N,t.z))},
$S:0}
A.ui.prototype={
$0(){var s,r,q,p,o,n=A.c([],t.t)
for(s=this.b,r=s.length,q=this.c,p=0;p<s.length;s.length===r||(0,A.o)(s),++p){o=s[p]
if(o!==q)n.push(o)}return this.a.$1(A.e(["values",n],t.N,t.z))},
$S:0}
A.uj.prototype={
$1(a){return J.j(t.P.a(a).h(0,"how"),"count")},
$S:2}
A.uk.prototype={
$0(){return this.a.$1("#")},
$S:0}
A.tP.prototype={
$1(a){var s=this.a.Q.b,r=A.D(s)
return A.T(new A.y(s,r.i("A(1)").a(new A.tQ(a)),r.i("y<1>")),t.P)},
$S:40}
A.tQ.prototype={
$1(a){return J.j(t.P.a(a).h(0,"column"),this.a)},
$S:2}
A.tT.prototype={
$1(a){var s=this.a,r=this.b
s.be(a,r,!s.aP(a).q(0,r))
s.I()},
$S:4}
A.r8.prototype={
hM(a){var s=0,r=A.w(t.H),q=this,p,o
var $async$$1=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:p=q.a
o=A.r(t.N,t.z)
o.j(0,"store",p.c.a)
o.j(0,"region",p.c.c)
o.u(0,a)
s=2
return A.h(p.S("layout",o),$async$$1)
case 2:s=3
return A.h(p.a8(),$async$$1)
case 3:return A.u(null,r)}})
return A.v($async$$1,r)},
$1(a){return this.hM(t.P.a(a))},
$S:34}
A.r7.prototype={
$1(a){return t.P.a(a).h(0,"logic")!=null},
$S:2}
A.tU.prototype={
$1(a){var s
t.P.a(a)
s=a.h(0,"polars")
return s==null?a.h(0,"dtype"):s},
$S:41}
A.r6.prototype={
$2(a,b){var s,r,q
t.P.a(a)
s=A.k4(this.a.$1(a))
r=B.a.v(b)
q=a.h(0,"polars")
if(B.a.E(A.a(q==null?"":q),"Decimal")&&B.a.q(r,",")&&A.eW(r)!=null)return B.a.W(A.a7(r,".",""),",",".")
if(s==null||r.length===0)return A.hL(b,A.a5(a.h(0,"dtype")))
q=A.LP(b,s)
return q==null?A.X("\xbb"+r+"\xab ist keiner der Werte von "+A.a(a.h(0,"name"))+": "+B.b.B(s,", ")+". (Weitere Werte: im Men\xfc der Spalte unter Typ.)"):q},
$S:101}
A.tt.prototype={
$1(a){var s
t.P.a(a)
s=A.r(t.N,t.z)
if(this.a)s.j(0,"sheet",B.b.ga2(this.b).h(0,"sheet"))
s.u(0,a)
return s},
$0(){return this.$1(B.D)},
$S:102}
A.tu.prototype={
$2(a,b){var s,r,q,p,o,n
t.Q.a(b)
s=this.a
r=s.k3
if(r!=null&&a!==r.a[2]&&!this.b){r=r.a
q=B.e.aq(r[0],0,r[3].length)
p=A.HI(s,a,r[3])
o=r[3]
n=B.a.A(o,0,q)+p+B.a.N(o,q)
o=q+p.length
s.k3=new A.eK([o,r[1],r[2],n])
s.ok=new A.eI(o,++s.p1,n)
A.ET(s)
s.I()
return null}r=s.k2
if((r==null?null:r.a[1])!==a)s.k2=null
r=s.fr
s.fr=a
s.sht(b)
if(a!==r){s.ok=null
s.sbY(null)
s.k3=null
if(s.p3==="card")s.k(new A.tv(s))}if(s.p3==="inspect")s.k(new A.tw(s))
s.I()},
$1(a){return this.$2(a,null)},
$S:103}
A.tv.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.h(A.co(p),$async$$0)
case 2:p.I()
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.tw.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.h(A.h6(p),$async$$0)
case 2:p.I()
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.q1.prototype={
$2(b9,c0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2=this,b3=null,b4="name",b5="logic",b6="^\\s*=?\\s*\\(?pl\\.",b7="pl.col(",b8={}
if(c0>=b2.a){s=b2.b
if(b9<s.ay){r=A.c_(s,b9)
q=r==null?b3:r.b}else q=b3
return new A.b8("",!1,B.A,b3,b3,b3,q==null?b3:new A.q8(s,q),b3,b3)}s=b2.c
if(!(c0>=0&&c0<s.length))return A.i(s,c0)
p=s[c0]
o=A.n(p.h(0,b4))
s=b2.b
if(b9>=s.ay){n=!0
if(b2.d)if(!b2.e.$1(p)){r=b2.f&&o==="sheet"
n=r}s=n?b3:new A.q9(s,b2.w,o,b2.x,p)
return new A.b8("",!1,B.A,b3,b3,new A.qa(b2.r,o),s,b3,b3)}m=A.c_(s,b9)
if(m==null)return B.a7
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
else{j=A.G(i.h(0,"exceptions"))
f=A.D(j)
g=A.T(new A.y(j,f.i("A(1)").a(new A.qb(b8)),f.i("y<1>")),t.P)}if(r)n=o!=="value"||h
else{n=!0
if(!(b2.f&&o==="sheet")){if(!J.j(i.h(0,"derived"),!0))if(h)j=!(g!=null&&g.h(0,b5)==null)
else j=!1
else j=n
n=j}}e=!1
if(h)if(g==null){j=!(b2.f&&o==="sheet")
e=j}d=r?A.n(b8.b.h(0,b4)):o
c=s.x2.h(0,new A.C(b8.a,o))
j=s.xr
b=j.h(0,new A.C(b8.a,o))
if(b==null)b=p.h(0,"of")==null?b3:j.h(0,new A.C(b8.a,A.a(p.h(0,"of"))))
j=t.Y.a(b2.Q.h(0,"style"))
a=J.j(j==null?b3:j.h(0,"banded"),!0)&&(b9&1)===1
if(e){j=i.h(0,b5)
f=A.a(j)
a0=A.q(b6,!0,!1,!1)
a1="= "+(a0.b.test(f)||B.a.q(f,b7)?A.a(j):A.aZ(A.a(j),s.ga7(),!0,!0))}else if(k==null)a1=""
else{if(typeof k=="number")j=A.b2(k)
else if(A.dV(k))j=A.aA(k)
else{if(typeof k=="string"){j=A.q("^(Date|Decimal)",!0,!1,!1)
f=A.a(b2.as.$1(i))
j=j.b.test(f)}else j=!1
j=j?A.hJ(k,b2.as.$1(i)):A.a(k)}a1=j}j=b2.at
if(j!=null&&o===s.k3.a[2]&&j.V(b8.a))return new A.b8(A.aA(j.h(0,b8.a)),typeof j.h(0,b8.a)=="number",B.ay,b3,"Vorschau: Das erg\xe4be die Formel, die gerade getippt wird",new A.qc(b2.r,d,g),b3,b3,b3)
j=A.Er(k,i.h(0,"format"))
if(j==null)j=A.hJ(k,b2.as.$1(i))
a2=n||r?b3:A.k4(b2.as.$1(i))
A:{f={}
f.a=null
a0=b3
if(a2!=null){f.a=a2
f=new A.qd(f,s)
break A}f=a0
break A}a0=g==null
a3=!a0
if(a3)a4=B.ac
else if(!h)a4=B.A
else if(!J.j(i.h(0,"state"),"kept"))a4=B.aa
else a4=s.gcQ()?B.ax:B.ab
a5=c==null
if(a5&&i.h(0,"align")==null&&b==null&&!a)a6=b3
else{a6=A.a5(i.h(0,"align"))
a7=b==null
a8=A.a5(a7?b3:b.h(0,"fill"))
if(a8==null)a8=a?"#eef3f9":b3
a9=A.a5(a7?b3:b.h(0,"color"))
b0=J.j(a7?b3:b.h(0,"bold"),!0)
b1=A.aw(a7?b3:b.h(0,"bar"))
a7=b1==null?b3:b1
a6=new A.m1(a8,a9,b0,a7,!a5,a6)}if(!a5)a0="Verst\xf6\xdft gegen die Regel der Spalte: "+c
else if(h&&a0&&J.j(i.h(0,"state"),"kept")&&s.gcQ()){a0=i.h(0,b5)
a3=A.a(a0)
a5=A.q(b6,!0,!1,!1)
a0="Noch der Wert vor der \xc4nderung: Diese Formel rechnet die Mappe (Formeln \u203a Neu berechnen). = "+(a5.b.test(a3)||B.a.q(a3,b7)?A.a(a0):A.aZ(A.a(a0),s.ga7(),!0,!0))}else if(a3)if(g.h(0,b5)!=null){a0=g.h(0,b5)
a3=A.a(a0)
a5=A.q(b6,!0,!1,!1)
a0="Eigene Formel dieser Zeile: = "+(a5.b.test(a3)||B.a.q(a3,b7)?A.a(a0):A.aZ(A.a(a0),s.ga7(),!0,!0))}else a0="Fester Wert in einer berechneten Spalte"
else if(h){a0=i.h(0,b5)
a3=A.a(a0)
a5=A.q(b6,!0,!1,!1)
a0="= "+(a5.b.test(a3)||B.a.q(a3,b7)?A.a(a0):A.aZ(A.a(a0),s.ga7(),!0,!0))}else if(J.j(i.h(0,"derived"),!0)){a0=b2.ax
a0="Ergibt sich aus "+A.a(a0==null?b3:a0.h(0,"source"))+": dort \xe4ndern"}else a0=b3
r=n&&!e?b3:new A.qe(b8,a1,s,d,e,i,b2.x,r,o)
return new A.b8(j,typeof k=="number",a4,a6,a0,new A.qf(s,b9,o,b2.r,d,g),r,a1,f)},
$S:32}
A.q8.prototype={
$1(a){var s
if(B.a.v(a).length===0)return
s=this.a
s.k(new A.q7(a,s,A.FI(s),this.b))},
$S:4}
A.q7.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o,n,m
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:m=q.a
s=B.a.E(B.a.bo(m),"=")||B.a.E(B.a.bo(m),"pl.")?2:4
break
case 2:s=5
return A.h(A.aY(q.b,q.c+" = "+B.a.W(B.a.v(m),A.q("^=",!0,!1,!1),""),null),$async$$0)
case 5:s=3
break
case 4:p=q.b
o=q.c
s=8
return A.h(A.aY(p,o,null),$async$$0)
case 8:s=b?6:7
break
case 6:n=t.N
s=9
return A.h(A.bx(p,A.e(["set",A.c([A.e(["row",q.d,"column",o,"value",A.hL(m,null)],n,t.X)],t.ke)],n,t.z),null),$async$$0)
case 9:case 7:case 3:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.qa.prototype={
$0(){return this.a.$1(this.b)},
$S:0}
A.q9.prototype={
$1(a){var s,r=this
if(B.a.v(a).length===0)return
s=r.a
s.k(new A.q6(s,r.b,r.c,r.d,r.e,a))},
$S:4}
A.q6.prototype={
$0(){var s=this,r=t.N,q=t.z
return A.bx(s.a,A.e(["insert",A.e(["rows",A.c([s.b.$1(A.e([s.c,s.d.$2(s.e,s.f)],r,q))],t.t)],r,t.p)],r,q),null)},
$S:6}
A.qb.prototype={
$1(a){return J.j(t.P.a(a).h(0,"row"),this.a.a)},
$S:2}
A.qc.prototype={
$0(){return this.a.$2(this.b,this.c)},
$S:0}
A.qd.prototype={
$2(a,b){return A.Mt(a,b,this.a.a,new A.q5(this.b))},
$S:14}
A.q5.prototype={
$2(a,b){return A.Dj(a,b,this.a.gdu())},
$S:14}
A.qf.prototype={
$0(){var s=this
s.a.fx=new A.C(s.b,s.c)
s.d.$2(s.e,s.f)},
$S:0}
A.qe.prototype={
$1(a){var s,r,q,p=this
if(a===p.b)return
if(B.a.E(B.a.bo(a),"=")||B.a.E(B.a.bo(a),"pl.")){s=p.c
r=p.d
s.fr=r
s.k(new A.q2(s,r,a))
return}if(p.e){p.c.a9(p.d+" ist berechnet: Was hier steht, ist eine Formel und beginnt mit =. F\xfcr Werte im Men\xfc der Spalte \xbbIn Daten umwandeln\xab w\xe4hlen.",!0)
return}s=p.f
q=A.a5(s.h(0,"dtype"))
if(s.h(0,"of")!=null){r=p.c
r.k(new A.q3(p.a,r,s,p.r,a))
return}r=p.c
r.k(new A.q4(p.a,r,p.w,a,q,p.x,p.r,s))},
$S:4}
A.q2.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.c0(s,r,this.b,this.c)},
$S:1}
A.q3.prototype={
$0(){var s=this,r=s.c,q=t.N,p=t.z
return A.bx(s.b,A.e(["set",A.c([A.e(["row",s.a.a,"column",r.h(0,"of"),"path",A.ka(A.c([A.a(r.h(0,"field"))],t.J)),"value",s.d.$2(r,s.e)],q,p)],t.t)],q,p),null)},
$S:6}
A.q4.prototype={
$0(){var s=this,r=s.a,q=s.d
if(s.c){r=r.b.h(0,"name")
r=A.e(["name",r,"value",A.hL(q,s.e==="String"?"String":"")],t.N,t.z)}else r=A.e(["row",r.a,"column",s.f,"value",s.r.$2(s.w,q)],t.N,t.X)
return A.bx(s.b,A.e(["set",A.c([r],t.ke)],t.N,t.z),null)},
$S:6}
A.tO.prototype={
$3$add(a,b,c){var s=this.a
return A.b1(s,new A.tS(s,c,a,b))},
$2(a,b){return this.$3$add(a,b,!1)},
$S:104}
A.tS.prototype={
$0(){var s,r,q=this,p=q.a.Q
if(q.b){s=p.b
r=A.D(s)
r=new A.y(s,r.i("A(1)").a(new A.tR(q.c)),r.i("y<1>"))
s=r}else s=B.K
s=A.R(s,t.P)
r=q.d
if(r!=null)s.push(A.e(["column",q.c,"desc",r],t.N,t.z))
p.shY(0,s)},
$S:0}
A.tR.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"column"),this.a)},
$S:2}
A.tV.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i=null
t.P.a(a)
s=A.n(a.h(0,"name"))
r=a.h(0,"polars")
q=A.a(r==null?a.h(0,"dtype"):r)
if(!this.a||a.h(0,"expr")!=null||J.j(a.h(0,"derived"),!0))return B.d
r=this.b
p=new A.u2(q,r,s)
o=A.c([],t.h)
for(n=this.c,m=0;m<10;++m){l={}
k=B.bF[m]
l.a=null
j=l.a=k.a
if(!n.$1(a)||B.b.q(B.bl,j))o.push(new A.f("type."+j,i,i,B.d,i,k.b,new A.u_(l,r,p),"In Polars: "+j,j===q,!1,i,i,B.c))}if(!n.$1(a))o.push(new A.f("enum.of",i,i,B.d,i,"Auswahl aus den Werten, die jetzt darin stehen (Enum)",new A.u0(r,s,p),"Die Spalte nimmt danach nur noch diese Werte an; beim Tippen gen\xfcgt der Anfang",A.k4(q)!=null,!1,i,i,B.c))
if(!n.$1(a))o.push(new A.f("other.type",i,i,B.d,i,"anderer Typ \u2026",new A.u1(r,s,q,p),i,!1,!1,i,i,B.c))
return o},
$S:105}
A.u2.prototype={
$1(a){var s=0,r=A.w(t.H),q,p=this,o
var $async$$1=A.x(function(b,c){if(b===1)return A.t(c,r)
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
return A.h(A.cd(p.b),$async$$1)
case 7:c=!c
case 6:case 4:if(c){s=1
break}s=8
return A.h(A.eA(p.b,p.c,a),$async$$1)
case 8:case 1:return A.u(q,r)}})
return A.v($async$$1,r)},
$S:30}
A.u_.prototype={
$0(){return this.b.k(new A.tZ(this.a,this.c))},
$S:0}
A.tZ.prototype={
$0(){return this.b.$1(this.a.a)},
$S:1}
A.u0.prototype={
$0(){var s=this.a
return s.k(new A.tY(s,this.b,this.c))},
$S:0}
A.tY.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k,j,i,h,g
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:k=p.a
j=k.c
i=p.b
h=t.N
s=3
return A.h(k.S("profile",A.e(["store",j.a,"region",j.c,"column",i,"most",51],h,t.z)),$async$$0)
case 3:g=b
j=A.c([],t.s)
for(o=A.G(g.h(0,"top")),n=o.length,m=0;m<o.length;o.length===n||(0,A.o)(o),++m)j.push(A.a(o[m].h(0,"value")))
B.b.hZ(j)
l=A.T(new A.y(j,t.k.a(new A.tW()),t.D),h)
h=j.length
if(h===0){q=k.a9("Die Spalte "+i+" ist leer: Eine Auswahl braucht Werte. Unter \xbbanderer Typ \u2026\xab l\xe4sst sie sich als Enum(a, b, c) schreiben.",!0)
s=1
break}if(h>50){q=k.a9("Die Spalte "+i+" hat mehr als 50 verschiedene Werte: Das ist keine Auswahl. F\xfcr viele Werte passt \xbbKategorie\xab.",!0)
s=1
break}if(l!=null){q=k.a9("\xbb"+l+"\xab enth\xe4lt ein Komma oder eine Klammer und kann kein Wert einer Auswahl sein.",!0)
s=1
break}s=4
return A.h(p.c.$1("Enum("+B.b.B(j,", ")+")"),$async$$0)
case 4:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.tW.prototype={
$1(a){return B.a.q(A.n(a),A.q("[,()]",!0,!1,!1))},
$S:8}
A.u1.prototype={
$0(){var s=this,r=s.a
return r.k(new A.tX(r,s.b,s.c,s.d))},
$S:0}
A.tX.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.b.a_("Typ der Spalte "+q.b+" (jeder Polars-Typ, z. B. Int32, Decimal(10, 2), Datetime(us, Europe/Berlin), Enum(klein, mittel, gro\xdf), List(String), Struct(a: Int64, b: String)); ihre Werte werden umgewandelt:",q.c),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.h(q.d.$1(B.a.v(p)),$async$$0)
case 5:case 4:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.qO.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this,i=null,h=j.a&&!j.b&&!j.c,g=new A.r4(h),f=A.a(j.d.h(0,"name")),e=A.c([],t.G)
for(s=j.e,r=A.aQ(s,0,t.P),q=J.Y(r.a),p=r.b,r=new A.a6(q,p,A.z(r).i("a6<1>")),o=j.f,n=j.r,m=j.w;r.m();){l={}
k=r.c
k=k>=0?new A.C(p+k,q.gp()):A.X(A.af())
l.a=l.b=null
l.b=k.a
l.a=k.b
e.push(new A.r2(l,o,h,n,m,g,s).$0())}f=A.c([new A.k("Entwurf von "+f+": je Spalte eine Zeile. Die Daten bleiben, wie sie sind.",B.k,i,i),new A.bd(B.bs,e,!0)],t.T)
if(h)f.push(new A.f("design.add",i,i,B.d,i,"+ Spalte \u2026",new A.r3(n),"Eine neue Spalte am Ende",!1,!1,i,i,B.c))
return f},
$S:107}
A.r4.prototype={
$4$tip(a,b,c,d){var s=null
t.eF.a(c)
return this.a?new A.as(s,s,s,!1,s,s,a,new A.r5(a,c),b,d,!1,!1,!1):new A.k(a,B.c,s,s)},
$3(a,b,c){return this.$4$tip(a,b,c,null)},
$S:108}
A.r5.prototype={
$1(a){return a===this.a?null:this.b.$1(a)},
$S:4}
A.r2.prototype={
$0(){var s,r,q,p,o=this,n=null,m=o.a,l=A.n(m.a.h(0,"name")),k=o.b.$1(m.a),j=A.a5(m.a.h(0,"logic")),i=t.T,h=A.c([],i),g=o.c
if(g&&!J.j(m.a.h(0,"derived"),!0))h.push(new A.as(n,n,n,!1,n,n,l,new A.qX(l,o.d),"Name",n,!1,!1,!1))
else h.push(new A.k(l,B.n,n,n))
s=J.aq(k)
r=o.e
q=m.a
if(s!==0)h.push(new A.f("design.type",n,n,k,n,A.bM(r.$1(q)),n,"In Polars: "+A.a(r.$1(m.a)),!1,!1,n,n,B.c))
else h.push(new A.k(A.bM(r.$1(q)),B.c,n,n))
s=o.f
r=j==null
if(r){q=A.a5(m.a.h(0,"expr"))
if(q==null)q=""}else{q=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
p="="+(q.b.test(j)||B.a.q(j,"pl.col(")?j:A.aZ(j,o.d.ga7(),!0,!0))
q=p}p=o.d
h.push(s.$4$tip(q,"Formel",new A.qY(p,l),"Mit = eine Formel wie in Excel, mit pl. ein Ausdruck von Polars; leer: Werte"))
q=m.a.h(0,"format")
h.push(s.$4$tip(A.a(q==null?"":q),"Standard",new A.qZ(p,l),'Ein Zahlenformat, wie Excel es schreibt: #,##0.00 "\u20ac", 0.0%, dd.mm.yyyy'))
if(g&&r&&m.a.h(0,"expr")==null){r=m.a.h(0,"check")==null?"keine":A.GE(t.f.a(m.a.h(0,"check")).H(0,t.N,t.z))
h.push(new A.f("design.check",n,n,A.FH(p,m.a),n,r,n,"Daten\xfcberpr\xfcfung: was in die Spalte darf",!1,!1,n,n,B.c))}else h.push(B.I)
r=m.a.h(0,"about")
h.push(s.$3(A.a(r==null?"":r),"Was die Spalte enth\xe4lt",new A.r_(p,l)))
i=A.c([],i)
if(g&&m.b>0)i.push(new A.f("design.up",n,n,B.d,n,"\u2191",new A.r0(m,p,l),"Eine Stelle nach vorn",!1,!1,n,n,B.c))
if(g&&m.b<o.r.length-1)i.push(new A.f("design.down",n,n,B.d,n,"\u2193",new A.r1(m,p,l),"Eine Stelle nach hinten",!1,!1,n,n,B.c))
h.push(new A.M(B.j,i,n))
return new A.aV(h,!1)},
$S:23}
A.qX.prototype={
$1(a){var s=B.a.v(a),r=this.a
if(s===r||s.length===0)s=null
else{s=this.b
r=s.k(new A.qW(s,r,a))
s=r}return s},
$S:4}
A.qW.prototype={
$0(){return A.ez(this.a,this.b,B.a.v(this.c))},
$S:1}
A.qY.prototype={
$1(a){var s=this.a
return s.k(new A.qV(s,this.b,a))},
$S:4}
A.qV.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.c0(s,r,this.b,this.c)},
$S:1}
A.qZ.prototype={
$1(a){var s=this.a
return s.k(new A.qU(s,this.b,a))},
$S:4}
A.qU.prototype={
$0(){var s=this.a,r=s.c,q=this.b,p=this.c,o=B.a.v(p)
if(o.length===0)o=null
return s.G("set_format",A.e(["region",r.c,"name",q,"format",o],t.N,t.z),new A.qQ(q,p))},
$S:6}
A.qQ.prototype={
$1(a){var s
t.P.a(a)
s=B.a.v(this.b)
if(s.length===0)s="Standard"
return"Spalte "+this.a+": "+s+"."},
$S:3}
A.r_.prototype={
$1(a){var s=this.a
return s.k(new A.qT(s,this.b,a))},
$S:4}
A.qT.prototype={
$0(){var s,r=this.a,q=r.c,p=this.b,o=B.a.v(this.c)
if(o.length===0)o=null
s=t.N
return r.G("set_column",A.e(["region",q.c,"name",p,"set",A.e(["about",o],s,t.u)],s,t.z),new A.qP(p))},
$S:6}
A.qP.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" beschrieben."},
$S:3}
A.r0.prototype={
$0(){var s=this.b
return s.k(new A.qS(this.a,s,this.c))},
$S:0}
A.qS.prototype={
$0(){return A.dJ(this.b,this.c,this.a.b-1)},
$S:1}
A.r1.prototype={
$0(){var s=this.b
return s.k(new A.qR(this.a,s,this.c))},
$S:0}
A.qR.prototype={
$0(){return A.dJ(this.b,this.c,this.a.b+1)},
$S:1}
A.r3.prototype={
$0(){var s=this.a
return s.k(A.FK(s))},
$S:0}
A.tx.prototype={
$2(a,b){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=null
t.P.a(a)
s=A.n(a.h(0,"name"))
r=A.cl(h.a.$1(a)).a
q=h.b
p=q.ax
o=p==null?g:p.gcD()
A:{n=g
p=!1
if(t.kp.b(o)){m=o.a
l=m[2]
n=m[3]
p=l<=b&&b<=n&&n>l}else l=g
if(p){p=A.c([],t.s)
m=h.d
if(typeof n!=="number")return A.hH(n)
k=h.c
j=l
for(;;){if(!(j<=n&&j<k))break
if(!(j>=0&&j<m.length))return A.i(m,j)
p.push(A.n(m[j].h(0,"name")));++j}break A}p=A.c([s],t.s)
break A}i=p.length>1?B.b.B(p,", "):s
m=t.h
k=A.c([],m)
if(r==="Struct")k.push(new A.f("reshape.unnest",g,g,B.d,g,"Struktur in Spalten aufl\xf6sen",new A.tG(q,s),g,!1,!1,g,g,B.c))
if(r==="List"||r==="Array")k.push(new A.f("reshape.explode",g,g,B.d,g,"Liste in Zeilen aufl\xf6sen",new A.tH(q,s),g,!1,!1,g,g,B.c))
if(J.j(a.h(0,"dtype"),"String"))B.b.u(k,A.c([new A.f("reshape.split.columns",g,g,B.d,g,"Spalte teilen \u2026",new A.tI(q,s),g,!1,!1,g,g,B.c),new A.f("reshape.split.list",g,g,B.d,g,"Text in Liste teilen \u2026",new A.tJ(q,s),g,!1,!1,g,g,B.c)],m))
k.push(new A.f("reshape.implode",g,g,B.d,g,"Zeilen zu Listen zusammenfassen",new A.tK(q,p,i),"Je Wert von "+i+" eine Zeile, die \xfcbrigen Spalten als Listen ihrer Werte",!1,!1,g,g,B.c))
k.push(new A.f("reshape.unpivot",g,g,B.d,g,"Spalten entpivotieren",new A.tL(q,p,i),"Die Spalten "+i+" als Zeilen: ihr Name in \xbbAttribut\xab, ihr Wert in \xbbWert\xab",!1,!1,g,g,B.c))
k.push(new A.f("reshape.pivot",g,g,B.d,g,"Spalte pivotieren \u2026",new A.tM(q,s,h.e),g,!1,!1,g,g,B.c))
if(p.length>1)k.push(new A.f("reshape.nest",g,g,B.d,g,"Spalten zu Struktur zusammenfassen \u2026",new A.tN(q,i,p),g,!1,!1,g,g,B.c))
return k},
$S:110}
A.tG.prototype={
$0(){var s=this.a
return s.k(new A.tF(s,this.b))},
$S:0}
A.tF.prototype={
$0(){var s=this.b
return A.by(this.a,A.e(["op","unnest","column",s],t.N,t.z),"Die Felder von "+s+" sind jetzt Spalten")},
$S:1}
A.tH.prototype={
$0(){var s=this.a
return s.k(new A.tE(s,this.b))},
$S:0}
A.tE.prototype={
$0(){var s=this.b
return A.by(this.a,A.e(["op","explode","column",s],t.N,t.z),"Je Element von "+s+" eine Zeile")},
$S:1}
A.tI.prototype={
$0(){var s=this.a
return s.k(new A.tD(s,this.b))},
$S:0}
A.tD.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.h(o.b.a_("Spalte "+n+" teilen an:",","),$async$$0)
case 3:m=b
if(m==null||m.length===0){s=1
break}s=4
return A.h(A.by(o,A.e(["op","split","column",n,"sep",m,"into","columns"],t.N,t.z),n+" ist in Spalten geteilt"),$async$$0)
case 4:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.tJ.prototype={
$0(){var s=this.a
return s.k(new A.tC(s,this.b))},
$S:0}
A.tC.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.h(o.b.a_("Text von "+n+" teilen an:",","),$async$$0)
case 3:m=b
if(m==null||m.length===0){s=1
break}s=4
return A.h(A.by(o,A.e(["op","split","column",n,"sep",m,"into","list"],t.N,t.z),n+" ist jetzt eine Liste"),$async$$0)
case 4:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.tK.prototype={
$0(){var s=this.a
return s.k(new A.tB(s,this.b,this.c))},
$S:0}
A.tB.prototype={
$0(){return A.by(this.a,A.e(["op","implode","by",this.b],t.N,t.z),"Je Wert von "+this.c+" eine Zeile; die anderen Spalten sind Listen")},
$S:1}
A.tL.prototype={
$0(){var s=this.a
return s.k(new A.tA(s,this.b,this.c))},
$S:0}
A.tA.prototype={
$0(){var s=0,r=A.w(t.H),q=this
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:s=2
return A.h(A.by(q.a,A.e(["op","unpivot","on",q.b,"variable","Attribut","value","Wert"],t.N,t.z),q.c+" sind jetzt Zeilen (Attribut, Wert)"),$async$$0)
case 2:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.tM.prototype={
$0(){var s=this.a
return s.k(new A.tz(s,this.b,this.c))},
$S:0}
A.tz.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k,j,i,h
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:j=p.a
i=p.b
h=[]
for(o=p.c,n=o.length,m=0;m<o.length;o.length===n||(0,A.o)(o),++m){l=o[m]
if(!J.j(l.h(0,"name"),i))h.push(l.h(0,"name"))}o=t.z
h=A.DP(h,o)
h=h==null?null:J.bo(h)
if(h==null)h=""
s=3
return A.h(j.b.a_("Spalte "+i+" pivotieren: Welche Spalte liefert die Werte?",h),$async$$0)
case 3:k=b
if(k==null||B.a.v(k).length===0){s=1
break}s=4
return A.h(A.by(j,A.e(["op","pivot","on",i,"values",B.a.v(k)],t.N,o),"Je Wert von "+i+" eine Spalte"),$async$$0)
case 4:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.tN.prototype={
$0(){var s=this.a
return s.k(new A.ty(s,this.b,this.c))},
$S:0}
A.ty.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:n=p.a
m=p.b
l=p.c
s=3
return A.h(n.b.a_("Name der Struktur aus "+m+":",B.b.gC(l)),$async$$0)
case 3:k=b
if(k==null||B.a.v(k).length===0){s=1
break}o=B.a.v(k)
s=4
return A.h(A.by(n,A.e(["op","nest","columns",l,"into",o],t.N,t.z),m+" sind jetzt die Struktur "+o),$async$$0)
case 4:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.r9.prototype={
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
n=B.b.q(a9.d,q)
m=a9.e&&!a9.f&&o
l=J.j(r.h(0,"derived"),!0)
k=!l
j=a9.r
i=A.D(j)
h=A.T(new A.y(j,i.i("A(1)").a(new A.rO(q)),i.i("y<1>")),t.P)
g=new A.ts(a9.w)
i=a9.x
f=p==null
e=!f
d=e&&!J.j(p.h(0,"desc"),!0)
c=t.h
d=A.c([new A.f("sort.up",b1,b1,B.d,b1,"Von A bis Z sortieren",new A.rP(i,q),b1,d,!1,b1,b1,B.c),new A.f("sort.down",b1,b1,B.d,b1,"Von Z bis A sortieren",new A.rQ(i,q),b1,J.j(f?b1:p.h(0,"desc"),!0),!1,b1,b1,B.c)],c)
if(e)d.push(new A.f("unsort",b1,b1,B.d,b1,"Sortierung aufheben",new A.t0(i,q),b1,!1,!1,b1,b1,B.c))
if(!o)B.b.u(d,A.c([B.z,new A.f(b3,b1,b1,B.d,b1,b2,new A.tb(a9.y,r),"Die Felder von "+A.a(r.h(0,"of"))+" wieder in einer Spalte",!1,!1,b1,b1,B.c)],c))
i=r.h(0,"polars")
if(A.eT(i==null?r.h(0,b4):i)!=null&&o&&!a9.f){i=n?b2:"Felder aufklappen"
f=n?b3:"column.open"
e=n?"Die Felder wieder in einer Spalte":"Jedes Feld als eigene Spalte daneben: zu lesen, zu \xe4ndern, zu filtern und zu sortieren; die Daten bleiben, wie sie sind"
B.b.u(d,A.c([B.z,new A.f(f,b1,b1,B.d,b1,i,new A.tm(a9.y,q,n),e,!1,!1,b1,b1,B.c)],c))}if(!a9.f&&o){o=a9.y
i=A.c([B.z,new A.f("filter.values",b1,b1,B.d,b1,"Nach Werten filtern \u2026",new A.tn(o,a9.z,q),"Neben den Daten die Werte der Spalte mit ihrer Anzahl: ankreuzen, was gezeigt wird",!1,!1,b1,b1,B.c)],c)
if(B.b.q(B.J,r.h(0,b4)))B.b.u(i,A.c([new A.f("greater.than",b1,b1,B.d,b1,"Gr\xf6\xdfer als \u2026",new A.to(o,q),b1,!1,!1,b1,b1,B.c),new A.f("less.than",b1,b1,B.d,b1,"Kleiner als \u2026",new A.tp(o,q),b1,!1,!1,b1,b1,B.c),new A.f("between",b1,b1,B.d,b1,"Zwischen \u2026",new A.tq(o,q),b1,!1,!1,b1,b1,B.c)],c))
if(B.b.q(B.aB,r.h(0,b4)))for(b=0;b<3;++b){f={}
e=B.bz[b]
f.a=null
f.a=e.b
i.push(new A.f(b1,b1,b1,B.d,b1,e.a,new A.tr(f,o,q),b1,o.Q.a.h(0,q)===f.a,!1,b1,b1,B.c))}if(o.Q.a.V(q))i.push(new A.f("unfilter",b1,b1,B.d,b1,"Filter l\xf6schen",new A.rR(o,q),b1,!1,!1,b1,b1,B.c))
B.b.u(d,i)}o=a9.Q
i=o===b7+1?"Fixierung l\xf6sen":"Bis hier fixieren"
f=a9.y
d.push(new A.f(b1,b1,b1,B.d,b1,i,new A.rS(f,a9.as,o,b7),"Die Spalten bis zu dieser bleiben beim seitlichen Rollen stehen",!1,!1,b1,b1,B.c))
if(m){if(a9.at){o=a9.ax
o=!o.gL(o)}else o=!1
o=!o}else o=!1
if(o)d.push(new A.f("group.by",b1,b1,B.d,b1,"Gruppieren nach "+q+" \u2026",new A.rT(f,a9.ay,q,s),"Eine neue Tabelle: je Wert von "+q+" eine Zeile mit den Summen der Zahlenspalten. Sie folgt dieser Tabelle.",!1,!1,b1,b1,B.c))
s=a9.at
if(s&&l){o=A.c([B.z],c)
l=a9.ax
if(l.q(l,q))o.push(new A.f("ungroup",b1,b1,B.d,b1,"Gruppierung aufheben",new A.rU(f,g,l,q),b1,!1,!1,b1,b1,B.c))
else if(h!=null){l=A.c([],c)
if(h.h(0,"expr")==null){i=A.c([],c)
for(b=0;b<8;++b){e={}
a=B.a_[b]
e.a=null
e.a=a.a
i.push(new A.f(b1,b1,b1,B.d,b1,a.b,new A.rV(e,f,g,j,h,q),b1,J.j(h.h(0,"how"),e.a),!1,b1,b1,B.c))}l.push(new A.f("sum.as",b1,b1,i,b1,"Werte zusammenfassen nach",b1,b1,!1,!1,b1,b1,B.c))}l.push(new A.f("rename",b1,b1,B.d,b1,b5,new A.rW(f,q,g,j,h),b1,!1,!1,b1,b1,B.c))
l.push(new A.f("out.of.derive",b1,b1,B.d,b1,"Feld entfernen",new A.rX(f,g,j,h),b1,!1,!1,b1,b1,B.c))
B.b.u(o,l)}B.b.u(d,o)}if(m&&k){o=A.c([B.z],c)
s=!s
if(s)o.push(new A.f("insert.left",b1,b1,B.d,b1,"Spalte links einf\xfcgen \u2026",new A.rY(f,b7),b1,!1,!1,b1,b1,B.c))
if(s)o.push(new A.f("insert.right",b1,b1,B.d,b1,"Spalte rechts einf\xfcgen \u2026",new A.rZ(f,b7),b1,!1,!1,b1,b1,B.c))
o.push(new A.f("rename",b1,b1,B.d,b1,b5,new A.t_(f,q),b1,!1,!1,b1,b1,B.c))
a0=a9.ch.$1(r)
l=J.aq(a0)
if(l!==0)o.push(new A.f("type",b1,b1,a0,b1,"Datentyp",b1,b1,!1,!1,b1,b1,B.c))
o.push(new A.f("align",b1,b1,A.IW(f,r),b1,"Ausrichtung",b1,b1,!1,!1,b1,b1,B.c))
o.push(new A.f("cond.format",b1,b1,A.Ja(f,r),b1,"Bedingte Formatierung",b1,"Zellen nach ihrem Wert hervorheben, wie in Excel: Datenbalken, Farbskalen, Regeln",!1,!1,b1,b1,B.c))
l=a9.CW
if(!l.$1(r))o.push(new A.f("data.check",b1,b1,A.FH(f,r),b1,"Daten\xfcberpr\xfcfung",b1,"Was in die Spalte darf, wie in Excels Daten\xfcberpr\xfcfung: Pflichtfeld, eindeutig, Bereich, Liste, Formel",!1,!1,b1,b1,B.c))
if(s&&!l.$1(r))o.push(new A.f("reshape",b1,b1,a9.cx.$2(r,b7),b1,"Umformen",b1,"Die Tabelle aus sich selbst neu bauen, wie in Power Query: Strukturen, Listen, Texte, Spalten und Zeilen",!1,!1,b1,b1,B.c))
if((!f.gR()||A.bY(f,f.c.c))&&B.b.q(B.J,r.h(0,b4))){j=A.c([],c)
for(b=0;b<7;++b){i={}
e=B.bN[b]
i.a=i.b=null
a1=e.a
i.b=a1
i.a=e.b
j.push(new A.f(b1,b1,b1,B.d,b1,a1,new A.t1(i,f,q),b1,J.j(r.h(0,"format"),i.a),!1,b1,b1,B.c))}j.push(new A.f("other.format",b1,b1,B.d,b1,"Weitere Zahlenformate \u2026",new A.t2(f,q,r),b1,!1,!1,b1,b1,B.c))
o.push(new A.f("format",b1,b1,j,b1,"Zahlenformat",b1,b1,!1,!1,b1,b1,B.c))}if(s){j=a9.cy
a2=A.eT(j.$1(r))
a3={}
a3.a=null
if(a2!=null){a3.a=a2
j=A.c([],t.s)
for(i=a3.a,e=i.length,a=q+"_",b=0;b<i.length;i.length===e||(0,A.o)(i),++b)j.push(a+i[b].a)
o.push(new A.f("fields.as.columns",b1,b1,B.d,b1,"Felder als Spalten",new A.t3(a3,f,q),"Je Feld eine berechnete Spalte ("+B.b.B(j,", ")+"): Sie lassen sich filtern, sortieren und in Formeln nennen",!1,!1,b1,b1,B.c))}else if(B.b.q(B.bt,A.cl(j.$1(r)).a)){j="Eine berechnete Spalte "+q
B.b.u(o,A.c([new A.f("count.as.column",b1,b1,B.d,b1,"Anzahl der Elemente als Spalte",new A.t4(f,q),j+"_anzahl: wie viele Elemente die Liste jeder Zeile hat",!1,!1,b1,b1,B.c),new A.f("list.sum",b1,b1,B.d,b1,"Summe der Elemente",new A.t5(f,q),j+"_summe: die Summe der Elemente jeder Zeile",!1,!1,b1,b1,B.c),new A.f("list.first",b1,b1,B.d,b1,"Erstes Element",new A.t6(f,q),j+"_erstes: das erste Element jeder Zeile",!1,!1,b1,b1,B.c)],c))}}if(s&&A.G(a9.ay.h(0,"relations")).length!==0)o.push(new A.f("lookup",b1,b1,A.K6(f),b1,"Spalte aus verbundener Tabelle",b1,"Eine Spalte der verbundenen Tabelle neben diese Zeilen holen (\xfcber die Beziehung)",!1,!1,b1,b1,B.c))
if(s&&B.b.q(B.J,r.h(0,b4)))o.push(new A.f("per.group",b1,b1,A.c([new A.f("group.sum",b1,b1,B.d,b1,"Summe je Gruppe \u2026",new A.t7(f,q),b1,!1,!1,b1,b1,B.c),new A.f("group.share",b1,b1,B.d,b1,"Anteil an der Gruppe \u2026",new A.t8(f,q),b1,!1,!1,b1,b1,B.c),new A.f("group.rank",b1,b1,B.d,b1,"Rang",new A.t9(f,q),b1,!1,!1,b1,b1,B.c),new A.f("group.cumsum",b1,b1,B.d,b1,"Laufende Summe",new A.ta(f,q),b1,!1,!1,b1,b1,B.c),new A.f("group.diff",b1,b1,B.d,b1,"Differenz zur Zeile davor",new A.tc(f,q),b1,!1,!1,b1,b1,B.c)],c),b1,"Berechnung je Gruppe",b1,b1,!1,!1,b1,b1,B.c))
if(l.$1(r)&&s)o.push(new A.f("to.data",b1,b1,B.d,b1,"In Daten umwandeln",new A.td(f,q),"Die Spalte beh\xe4lt ihre Werte und wird nicht mehr berechnet",!1,!1,b1,b1,B.c))
o.push(new A.f("left",b1,b1,B.d,b1,"Nach links",b7===0?b1:new A.te(f,q,b7),b1,!1,!1,b1,b1,B.c))
o.push(new A.f("right",b1,b1,B.d,b1,"Nach rechts",b7===a9.a-1?b1:new A.tf(f,q,b7),b1,!1,!1,b1,b1,B.c))
o.push(B.z)
o.push(new A.f("drop.column",b1,b1,B.d,b1,"Spalte l\xf6schen",new A.tg(f,q),b1,!1,!1,b1,b1,B.c))
B.b.u(d,o)}return d}s=a9.y
if(b6<s.ay){o=A.c_(s,b6)
a4=o==null?b1:o.b}else a4=b1
if(a4==null||!a9.db)return B.d
o=s.dy
a5=o.q(0,a4)&&o.a>1
if(b7>=0&&b7<a9.a){l=a9.b
if(!(b7>=0&&b7<l.length))return A.i(l,b7)
a6=l[b7]}else a6=b1
l=t.h
j=A.c([],l)
if(a6!=null&&!a9.CW.$1(a6)&&!J.j(a6.h(0,"derived"),!0)){a7=A.k4(a9.cy.$1(a6))
if(a7!=null){i=A.a(a6.h(0,b0))
f=A.c([],l)
for(e=a7.length,b=0;b<a7.length;a7.length===e||(0,A.o)(a7),++b){a8=a7[b]
d=A.c_(s,b6)
f.push(new A.f(b1,b1,b1,B.d,b1,a8,new A.th(s,a4,a6,a8),b1,J.j(d==null?b1:d.a.h(0,a6.h(0,b0)),a8),!1,b1,b1,B.c))}B.b.u(j,A.c([new A.f(b1,b1,b1,f,b1,i+" setzen",b1,b1,!1,!1,b1,b1,B.c),B.z],l))}}if(!a9.dx){i=a9.dy
B.b.u(j,A.c([new A.f("row.above",b1,b1,B.d,b1,"Zeile dar\xfcber einf\xfcgen",new A.ti(s,a4,i),b1,!1,!1,b1,b1,B.c),new A.f("row.below",b1,b1,B.d,b1,"Zeile darunter einf\xfcgen",new A.tj(s,a4,i),b1,!1,!1,b1,b1,B.c),new A.f("row.twice",b1,b1,B.d,b1,"Zeile verdoppeln",new A.tk(s,a4,a9.b,a9.CW,b6),b1,!1,!1,b1,b1,B.c),B.z],l))}o=a5?""+o.a+" Zeilen l\xf6schen":"Zeile l\xf6schen"
j.push(new A.f("row.drop",b1,b1,B.d,b1,o,new A.tl(s,a5,a4),b1,!1,!1,b1,b1,B.c))
return j},
$S:44}
A.rO.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.ts.prototype={
$1(a){var s
t.P.a(a)
s=this.a
s.toString
s=A.b0(s,t.N,t.z)
s.u(0,a)
return s},
$S:112}
A.rP.prototype={
$0(){return this.a.$2(this.b,!1)},
$S:0}
A.rQ.prototype={
$0(){return this.a.$2(this.b,!0)},
$S:0}
A.t0.prototype={
$0(){return this.a.$2(this.b,null)},
$S:0}
A.tb.prototype={
$0(){var s=this.a
return s.k(new A.rH(s,this.b))},
$S:0}
A.rH.prototype={
$0(){return A.fW(this.a,A.a(this.b.h(0,"of")),!1)},
$S:1}
A.tm.prototype={
$0(){var s=this.a
return s.k(new A.rG(s,this.b,this.c))},
$S:0}
A.rG.prototype={
$0(){return A.fW(this.a,this.b,!this.c)},
$S:1}
A.tn.prototype={
$0(){var s=this.a
return s.k(new A.rF(this.b,this.c,s))},
$S:0}
A.rF.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:q.a.$1(q.b)
p=q.c
p.p3="card"
s=2
return A.h(A.co(p),$async$$0)
case 2:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.to.prototype={
$0(){var s=this.a
return s.k(new A.rE(s,this.b))},
$S:0}
A.rE.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o,n
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.h(p.b.aD("Nur Zeilen, in denen "+o+" gr\xf6\xdfer ist als:"),$async$$0)
case 2:n=b
s=n!=null&&B.a.v(n).length!==0?3:4
break
case 3:s=5
return A.h(A.fV(p,o,"> "+B.a.v(n)),$async$$0)
case 5:case 4:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.tp.prototype={
$0(){var s=this.a
return s.k(new A.rD(s,this.b))},
$S:0}
A.rD.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o,n
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.h(p.b.aD("Nur Zeilen, in denen "+o+" kleiner ist als:"),$async$$0)
case 2:n=b
s=n!=null&&B.a.v(n).length!==0?3:4
break
case 3:s=5
return A.h(A.fV(p,o,"< "+B.a.v(n)),$async$$0)
case 5:case 4:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.tq.prototype={
$0(){var s=this.a
return s.k(new A.rC(s,this.b))},
$S:0}
A.rC.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k,j,i
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:l=p.a
k=p.b
s=3
return A.h(l.b.aD("Nur Zeilen, in denen "+k+" zwischen zwei Zahlen liegt (beide eingeschlossen), z. B. 10 und 20:"),$async$$0)
case 3:j=b
i=j==null?null:A.q("^\\s*(\\S+)\\s+(?:und|bis|-)\\s+(\\S+)\\s*$",!0,!1,!1).Y(j)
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
return A.h(A.fV(l,k,">= "+A.a(m)+" und <= "+A.a(o[2])),$async$$0)
case 6:case 5:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.tr.prototype={
$0(){var s=this.b
return A.b1(s,new A.rA(this.a,s,this.c))},
$S:0}
A.rA.prototype={
$0(){var s=this.a
this.b.Q.a.j(0,this.c,s.a)
return s.a},
$S:0}
A.rR.prototype={
$0(){var s=this.a
return A.b1(s,new A.rz(s,this.b))},
$S:0}
A.rz.prototype={
$0(){return this.a.Q.a.U(0,this.b)},
$S:0}
A.rS.prototype={
$0(){var s=this
return s.a.k(new A.ry(s.b,s.c,s.d))},
$S:0}
A.ry.prototype={
$0(){var s=this.c+1
return this.a.$1(A.e(["frozen",this.b===s?0:s],t.N,t.z))},
$S:1}
A.rT.prototype={
$0(){var s=this,r=s.a
return r.k(new A.rx(r,s.b,s.c,s.d))},
$S:0}
A.rx.prototype={
$0(){var s=this,r=s.a,q=s.b,p=s.c,o=t.s
return A.cc(r,A.a(q.h(0,"name"))+"_nach_"+p,A.e(["source",q.h(0,"name"),"group",A.c([p],o),"values",A.J1(r,s.d,A.c([p],o))],t.N,t.z))},
$S:1}
A.rU.prototype={
$0(){var s=this,r=s.a
return r.k(new A.rw(r,s.b,s.c,s.d))},
$S:0}
A.rw.prototype={
$0(){var s,r,q,p,o=this,n=A.c([],t.s)
for(s=o.c,r=s.$ti,s=new A.S(s,s.gl(0),r.i("S<K.E>")),q=o.d,r=r.i("K.E");s.m();){p=s.d
if(p==null)p=r.a(p)
if(p!==q)n.push(p)}return A.bI(o.a,o.b.$1(A.e(["group",n],t.N,t.z)))},
$S:1}
A.rV.prototype={
$0(){var s=this,r=s.b
return r.k(new A.rv(s.a,r,s.c,s.d,s.e,s.f))},
$S:0}
A.rv.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=A.c([],t.t)
for(s=h.d,r=s.length,q=h.e,p=h.a,o=t.N,n=t.z,m=h.f,l=0;l<s.length;s.length===r||(0,A.o)(s),++l){k=s[l]
if(k===q){j=A.eg(null,null,o,n)
j.u(0,k)
i=k.h(0,"column")
j.j(0,"column",i==null?m:i)
j=A.H1(j,p.a)}else j=k
g.push(j)}return A.bI(h.b,h.c.$1(A.e(["values",g],o,n)))},
$S:1}
A.rW.prototype={
$0(){var s=this,r=s.a
return r.k(new A.ru(r,s.b,s.c,s.d,s.e))},
$S:0}
A.ru.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f,e
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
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
if(i===m){h=A.eg(null,null,l,k)
h.u(0,i)
h.j(0,"name",B.a.v(e))}else h=i
f.push(h)}s=4
return A.h(A.bI(g,p.c.$1(A.e(["values",f],l,k))),$async$$0)
case 4:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.rX.prototype={
$0(){var s=this,r=s.a
return r.k(new A.rt(r,s.b,s.c,s.d))},
$S:0}
A.rt.prototype={
$0(){var s,r,q,p,o,n=this,m=A.c([],t.t)
for(s=n.c,r=s.length,q=n.d,p=0;p<s.length;s.length===r||(0,A.o)(s),++p){o=s[p]
if(o!==q)m.push(o)}return A.bI(n.a,n.b.$1(A.e(["values",m],t.N,t.z)))},
$S:1}
A.rY.prototype={
$0(){var s=this.a
return s.k(new A.rs(s,this.b))},
$S:0}
A.rs.prototype={
$0(){return A.dI(this.a,this.b)},
$S:1}
A.rZ.prototype={
$0(){var s=this.a
return s.k(new A.rr(s,this.b))},
$S:0}
A.rr.prototype={
$0(){return A.dI(this.a,this.b+1)},
$S:1}
A.t_.prototype={
$0(){var s=this.a
return s.k(new A.rp(s,this.b))},
$S:0}
A.rp.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o,n
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.h(p.b.a_("Neuer Name der Spalte "+o+" (Formeln, die sie nennen, werden mitgeschrieben):",o),$async$$0)
case 2:n=b
s=n!=null?3:4
break
case 3:s=5
return A.h(A.ez(p,o,n),$async$$0)
case 5:case 4:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.t1.prototype={
$0(){var s=this.b
return s.k(new A.ro(this.a,s,this.c))},
$S:0}
A.ro.prototype={
$0(){var s,r,q,p=this.b,o=A.r(t.N,t.z)
o.j(0,"region",p.c.c)
s=this.c
o.j(0,"name",s)
r=this.a
q=r.a
if(q!=null)o.j(0,"format",q)
return p.G("set_format",o,new A.rc(r,s))},
$S:6}
A.rc.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.b+": "+this.a.b+"."},
$S:3}
A.t2.prototype={
$0(){var s=this.a
return s.k(new A.rn(s,this.b,this.c))},
$S:0}
A.rn.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o,n,m
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
n=q.c.h(0,"format")
s=2
return A.h(p.b.a_("Zahlenformat der Spalte "+o+', wie Excel es schreibt (z. B. #,##0.00 "\u20ac", 0.0%, dd.mm.yyyy):',A.a(n==null?"":n)),$async$$0)
case 2:m=b
s=m!=null?3:4
break
case 3:s=5
return A.h(p.G("set_format",A.e(["region",p.c.c,"name",o,"format",B.a.v(m)],t.N,t.z),new A.rb(o,m)),$async$$0)
case 5:case 4:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.rb.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": "+this.b+"."},
$S:3}
A.t3.prototype={
$0(){var s=this.b
return s.k(new A.rm(this.a,s,this.c))},
$S:0}
A.rm.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k,j,i
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:o=p.a.a,n=o.length,m=p.b,l=p.c,k=l+"_",j=0
case 3:if(!(j<o.length)){s=5
break}i=o[j].a
s=6
return A.h(A.aY(m,k+i+' = pl.col("'+l+'").struct.field("'+i+'")',null),$async$$0)
case 6:if(!b){s=1
break}case 4:o.length===n||(0,A.o)(o),++j
s=3
break
case 5:m.fr=l
case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.t4.prototype={
$0(){var s=this.a
return s.k(new A.rl(s,this.b))},
$S:0}
A.rl.prototype={
$0(){var s=this.b
return A.aY(this.a,s+'_anzahl = pl.col("'+s+'").list.len()',null)},
$S:12}
A.t5.prototype={
$0(){var s=this.a
return s.k(new A.rk(s,this.b))},
$S:0}
A.rk.prototype={
$0(){var s=this.b
return A.aY(this.a,s+'_summe = pl.col("'+s+'").list.sum()',null)},
$S:12}
A.t6.prototype={
$0(){var s=this.a
return s.k(new A.rj(s,this.b))},
$S:0}
A.rj.prototype={
$0(){var s=this.b
return A.aY(this.a,s+'_erstes = pl.col("'+s+'").list.first()',null)},
$S:12}
A.t7.prototype={
$0(){var s=this.a
return s.k(new A.ri(s,this.b))},
$S:0}
A.ri.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o,n,m
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.h(p.b.a_("Summe von "+o+" je Wert welcher Spalte?",""),$async$$0)
case 2:n=b
m=n==null?null:J.dg(n)
s=m!=null&&m.length!==0?3:4
break
case 3:s=5
return A.h(A.aY(p,o+"_je_"+m+' = pl.col("'+o+'").sum().over("'+m+'")',null),$async$$0)
case 5:case 4:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.t8.prototype={
$0(){var s=this.a
return s.k(new A.rh(s,this.b))},
$S:0}
A.rh.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.h(o.b.a_("Anteil von "+n+" an der Summe je Wert welcher Spalte? (leer: an der ganzen Spalte)",""),$async$$0)
case 3:m=b
l=m==null?null:J.dg(m)
if(l==null){s=1
break}m=n+'_anteil = pl.col("'+n
s=4
return A.h(A.aY(o,l.length===0?m+'") / pl.col("'+n+'").sum()':m+'") / pl.col("'+n+'").sum().over("'+l+'")',null),$async$$0)
case 4:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.t9.prototype={
$0(){var s=this.a
return s.k(new A.rg(s,this.b))},
$S:0}
A.rg.prototype={
$0(){var s=this.b
return A.aY(this.a,s+'_rang = pl.col("'+s+'").rank("min", descending=True)',null)},
$S:12}
A.ta.prototype={
$0(){var s=this.a
return s.k(new A.rN(s,this.b))},
$S:0}
A.rN.prototype={
$0(){var s=this.b
return A.aY(this.a,s+'_laufend = pl.col("'+s+'").cum_sum()',null)},
$S:12}
A.tc.prototype={
$0(){var s=this.a
return s.k(new A.rM(s,this.b))},
$S:0}
A.rM.prototype={
$0(){var s=this.b
return A.aY(this.a,s+'_diff = pl.col("'+s+'").diff()',null)},
$S:12}
A.td.prototype={
$0(){var s=this.a
return s.k(new A.rL(s,this.b))},
$S:0}
A.rL.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.c0(s,r,this.b,"")},
$S:1}
A.te.prototype={
$0(){var s=this.a
return s.k(new A.rK(s,this.b,this.c))},
$S:0}
A.rK.prototype={
$0(){return A.dJ(this.a,this.b,this.c-1)},
$S:1}
A.tf.prototype={
$0(){var s=this.a
return s.k(new A.rJ(s,this.b,this.c))},
$S:0}
A.rJ.prototype={
$0(){return A.dJ(this.a,this.b,this.c+1)},
$S:1}
A.tg.prototype={
$0(){var s=this.a
return s.k(new A.rI(s,this.b))},
$S:0}
A.rI.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=5
return A.h(o.b.ar("Die Spalte "+n+" l\xf6schen?"),$async$$0)
case 5:m=!b
if(m)b=m
else{s=3
break}s=4
break
case 3:s=6
return A.h(A.cd(o),$async$$0)
case 6:b=!b
case 4:if(b){s=1
break}o.fr=null
s=7
return A.h(o.G("drop_column",A.e(["region",o.c.c,"name",n],t.N,t.z),new A.ra(n)),$async$$0)
case 7:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.ra.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" gel\xf6scht."},
$S:3}
A.th.prototype={
$0(){var s=this,r=s.a
return r.k(new A.rB(r,s.b,s.c,s.d))},
$S:0}
A.rB.prototype={
$0(){var s=this,r=t.N,q=t.z
return A.bx(s.a,A.e(["set",A.c([A.e(["row",s.b,"column",s.c.h(0,"name"),"value",s.d],r,q)],t.t)],r,q),null)},
$S:6}
A.ti.prototype={
$0(){var s=this.a
return s.k(new A.rq(s,this.b,this.c))},
$S:0}
A.rq.prototype={
$0(){var s=t.N
return A.bx(this.a,A.e(["insert",A.e(["at",this.b,"rows",A.c([this.c.$0()],t.t)],s,t.K)],s,t.z),null)},
$S:6}
A.tj.prototype={
$0(){var s=this.a
return s.k(new A.rf(s,this.b,this.c))},
$S:0}
A.rf.prototype={
$0(){var s=t.N
return A.bx(this.a,A.e(["insert",A.e(["at",this.b+1,"rows",A.c([this.c.$0()],t.t)],s,t.K)],s,t.z),null)},
$S:6}
A.tk.prototype={
$0(){var s=this,r=s.a
return r.k(new A.re(r,s.b,s.c,s.d,s.e))},
$S:0}
A.re.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=k.a,i=t.N,h=t.z,g=A.r(i,h)
for(s=k.c,r=s.length,q=k.d,p=k.e,o=0;o<s.length;s.length===r||(0,A.o)(s),++o){n=s[o]
if(!q.$1(n)){m=A.n(n.h(0,"name"))
l=A.c_(j,p)
g.j(0,m,l==null?null:l.a.h(0,n.h(0,"name")))}}return A.bx(j,A.e(["insert",A.e(["at",k.b+1,"rows",A.c([g],t.t)],i,t.K)],i,h),null)},
$S:6}
A.tl.prototype={
$0(){var s=this.a
return s.k(new A.rd(this.b,s,this.c))},
$S:0}
A.rd.prototype={
$0(){var s,r,q=this
if(q.a){s=q.b.dy
r=A.R(s,A.z(s).c)}else r=A.c([q.c],t._)
s=q.b
s.dy.aa(0)
return A.bx(s,A.e(["delete",r],t.N,t.z),null)},
$S:6}
A.qg.prototype={
$0(){var s=this.a
return s.k(new A.pU(s,this.b))},
$S:0}
A.pU.prototype={
$0(){var s=t.N
return A.bx(this.a,A.e(["insert",A.e(["rows",A.c([this.b.$0()],t.t)],s,t.p)],s,t.z),new A.po())},
$S:6}
A.po.prototype={
$1(a){t.P.a(a)
return"Zeile angef\xfcgt."},
$S:3}
A.qh.prototype={
$0(){var s=this.a
return s.k(A.FK(s))},
$S:0}
A.qi.prototype={
$0(){var s=this.a
return s.k(new A.pT(s,this.b))},
$S:0}
A.pT.prototype={
$0(){var s=this.b
return A.cc(this.a,A.a(s.h(0,"name"))+"_Auswertung",A.e(["source",s.h(0,"name")],t.N,t.z))},
$S:1}
A.qt.prototype={
$0(){var s=this.a
return s.k(new A.pS(s))},
$S:0}
A.pS.prototype={
$0(){var s=this.a,r=s.dy,q=A.R(r,A.z(r).c)
r.aa(0)
return A.bx(s,A.e(["delete",q],t.N,t.z),null)},
$S:6}
A.qE.prototype={
$0(){var s=this.a
return s.k(new A.pR(s,this.b))},
$S:0}
A.pR.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k,j
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:k=p.a
j=k.fr
if(j!=null){j=p.b.h(0,j)
j=(j==null?null:j.h(0,"logic"))==null}else j=!1
o=j?k.fr:null
j=k.b
n=o==null
s=3
return A.h(j.aD("Suchen nach ("+(n?"in allen Datenspalten":"in der Spalte "+o)+"; in Text \xfcberall, wo es steht, bei Zahlen die ganze Zahl):"),$async$$0)
case 3:m=b
if(m==null||m.length===0){s=1
break}s=4
return A.h(j.aD("\xbb"+m+"\xab ersetzen durch:"),$async$$0)
case 4:l=b
if(l==null){s=1
break}j=A.r(t.N,t.z)
j.j(0,"region",k.c.c)
j.j(0,"find",m)
j.j(0,"with",l)
if(!n)j.j(0,"column",o)
s=5
return A.h(k.G("replace",j,new A.pn(m,k)),$async$$0)
case 5:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.pn.prototype={
$1(a){var s,r
t.P.a(a)
if(J.j(a.h(0,"changed"),0))s="\xbb"+this.a+"\xab kommt nicht vor."
else{s=A.a(a.h(0,"changed"))
r=a.h(0,"then")==null?"":this.b.bl(a)
r=s+" Werte ersetzt. "+r
s=r}return s},
$S:3}
A.qI.prototype={
$0(){var s=this.a
return s.k(new A.pQ(s))},
$S:0}
A.pQ.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.h(p.b.aD("Name der Ansicht (Filter und Sortierung von jetzt):"),$async$$0)
case 2:o=b
s=o!=null&&o.length!==0?3:4
break
case 3:s=5
return A.h(p.G("save_view",A.e(["name",o,"region",p.c.c,"view",p.Q.gf_()],t.N,t.z),new A.pm(o)),$async$$0)
case 5:case 4:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.pm.prototype={
$1(a){t.P.a(a)
return"Ansicht \xbb"+this.a+"\xab gespeichert."},
$S:3}
A.qJ.prototype={
$0(){var s=this.a
return s.k(new A.pP(s))},
$S:0}
A.pP.prototype={
$0(){var s,r=this.a,q=A.r(t.N,t.z)
q.j(0,"what","xlsx")
q.j(0,"region",r.c.c)
s=r.Q
if(s.a.a!==0||s.c.length!==0||s.b.length!==0)q.j(0,"view",s.gbb())
return A.eE(r,q,new A.pl(r))},
$S:1}
A.pl.prototype={
$1(a){t.P.a(a)
return"Als Excel-Datei gespeichert: "+A.a(a.h(0,"file"))+"."+A.FQ(this.a,A.G(a.h(0,"values")))},
$S:3}
A.qK.prototype={
$0(){var s=this.a
return s.k(new A.pO(s,this.b,this.c))},
$S:0}
A.pO.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a
var $async$$0=A.x(function(a0,a1){if(a0===1)return A.t(a1,r)
for(;;)switch(s){case 0:d=q.a
c=d.c
a=A
s=2
return A.h(d.S("rows",A.e(["store",c.a,"region",c.c,"view",d.Q.gbb(),"limit",1e5],t.N,t.z)),$async$$0)
case 2:b=a.G(a1.h(0,"rows"))
c=t.s
p=A.c([],c)
for(o=q.b,n=o.length,m=0;m<o.length;o.length===n||(0,A.o)(o),++m)p.push(A.n(o[m].h(0,"name")))
p=A.c([B.b.B(p,"\t")],c)
for(n=b.length,l=q.c,m=0;m<b.length;b.length===n||(0,A.o)(b),++m){k=b[m]
j=A.c([],c)
for(i=o.length,h=0;h<o.length;o.length===i||(0,A.o)(o),++h){g=o[h]
f=k.h(0,g.h(0,"name"))
A:{if(typeof f=="number"){e=A.b2(f)
break A}if(A.dV(f)){e=A.aA(f)
break A}if(f==null){e=""
break A}e=A.hJ(f,l.$1(g))
break A}j.push(e)}p.push(B.b.B(j,"\t"))}s=3
return A.h(d.b.bM(B.b.B(p,"\n")),$async$$0)
case 3:c=b.length
p=c===1?"Zeile":"Zeilen"
d.ac(""+c+" "+p+" kopiert: In Excel einf\xfcgen (Strg+V).")
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.qL.prototype={
$0(){var s=this.a
return s.k(new A.pN(s))},
$S:0}
A.pN.prototype={
$0(){var s=this.a
return A.eE(s,A.e(["what","csv_excel","region",s.c.c,"view",s.Q.gbb()],t.N,t.z),new A.pw())},
$S:1}
A.pw.prototype={
$1(a){return"Geschrieben: "+A.a(t.P.a(a).h(0,"file"))+" (Strichpunkt, Dezimalkomma: Excel \xf6ffnet sie mit einem Doppelklick)"},
$S:3}
A.qM.prototype={
$0(){var s=this.a
return s.k(new A.pM(s))},
$S:0}
A.pM.prototype={
$0(){var s=this.a
return A.eE(s,A.e(["what","csv","region",s.c.c,"view",s.Q.gbb()],t.N,t.z),new A.pv())},
$S:1}
A.pv.prototype={
$1(a){return"Geschrieben: "+A.a(t.P.a(a).h(0,"file"))},
$S:3}
A.qN.prototype={
$0(){var s=this.a
return s.k(new A.pL(s))},
$S:0}
A.pL.prototype={
$0(){var s=this.a
return A.eE(s,A.e(["what","parquet","region",s.c.c],t.N,t.z),new A.pu())},
$S:1}
A.pu.prototype={
$1(a){return"Geschrieben: "+A.a(t.P.a(a).h(0,"file"))},
$S:3}
A.qj.prototype={
$0(){return this.a},
$S:16}
A.qk.prototype={
$0(){var s=this.a
return s.k(new A.pJ(s,this.b,this.c))},
$S:0}
A.pJ.prototype={
$0(){var s=this.a,r=s.c,q=t.N,p=A.b0(this.b,q,t.X),o=this.c
p.j(0,"banded",!o)
return s.G("set_table",A.e(["region",r.c,"set",A.e(["style",p],q,t.lb)],q,t.z),new A.pt(o))},
$S:6}
A.pt.prototype={
$1(a){t.P.a(a)
return this.a?"Zeilen ohne B\xe4nder.":"Geb\xe4nderte Zeilen."},
$S:3}
A.ql.prototype={
$0(){return this.a.$1("nototals")},
$S:0}
A.qm.prototype={
$0(){return this.a.$1("nofilters")},
$S:0}
A.qn.prototype={
$0(){var s=this.a
return s.k(new A.pI(s,this.b))},
$S:0}
A.pI.prototype={
$0(){return this.a.G("dedupe",A.e(["region",this.b.h(0,"name")],t.N,t.z),new A.ps())},
$S:6}
A.ps.prototype={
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
A.qo.prototype={
$0(){return this.a.$1("nofields")},
$S:0}
A.qp.prototype={
$0(){var s=this.a
return s.k(new A.pH(s,this.b))},
$S:0}
A.pH.prototype={
$0(){var s=A.r(t.N,t.z),r=this.b
if(r!=null)s.u(0,r)
return A.bI(this.a,s)},
$S:1}
A.qq.prototype={
$0(){var s=this,r=s.a
return r.k(new A.pG(r,s.b,s.c,s.d))},
$S:0}
A.pG.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:f=A.c([],t.s)
for(o=p.a,n=o.ga4(),m=n.length,l=p.b,k=0;k<n.length;n.length===m||(0,A.o)(n),++k){j=n[k]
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
g=A.dY(f)
f=A.b0(f,l,i)
l=A.c([A.e(["op","source","table",B.a.v(h)],l,l)],t.t)
B.b.u(l,A.ah(g,1,null,A.D(g).c))
f.j(0,"steps",l)
s=7
return A.h(A.bI(o,f),$async$$0)
case 7:s=5
break
case 6:f=A.b0(n,l,i)
f.j(0,"source",B.a.v(h))
s=8
return A.h(A.bI(o,f),$async$$0)
case 8:case 5:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.qr.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.fr)},
$S:2}
A.qs.prototype={
$0(){return this.a},
$S:16}
A.qu.prototype={
$1(a){var s=this.a
return A.b1(s,new A.pF(s,a))},
$S:4}
A.pF.prototype={
$0(){return this.a.Q.c=this.b},
$S:0}
A.qv.prototype={
$0(){var s=this.a
return A.b1(s,new A.pE(s,this.b))},
$S:0}
A.pE.prototype={
$0(){return this.a.Q.a.U(0,this.b.a)},
$S:0}
A.qw.prototype={
$0(){var s=this.a
return A.b1(s,new A.pD(s))},
$S:0}
A.pD.prototype={
$0(){var s=this.a.Q
return s.d=!s.d},
$S:0}
A.qx.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j,i,h,g=this,f=null,e="held_rows",d="derived",c=g.a,b=A.n(c.a.h(0,"name")),a=g.b,a0=!a&&c.a.h(0,"logic")!=null,a1=g.c.$1(b),a2=a?B.c8.h(0,b):f
if(a&&b==="value")s=""
else{s=c.a.h(0,"polars")
s=A.bM(s==null?c.a.h(0,"dtype"):s)}if(!a0)r=B.A
else r=J.j(c.a.h(0,"state"),"kept")?B.ab:B.aa
if(a0){q=g.d
p=c.a.h(0,"logic")
o=A.a(p)
n=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
p=n.b.test(o)||B.a.q(o,"pl.col(")?A.a(p):A.aZ(A.a(p),q.ga7(),!0,!0)
if(c.a.h(0,"why")!=null){o=!q.gR()||A.bY(q,q.c.c)?"Nicht berechnet":"Rechnet \xfcber die Excel-Mappe"
o="\n"+o+": "+A.cj(c.a.h(0,"why"))}else o=""
if(c.a.h(0,e)!=null){n=A.I(c.a.h(0,e))
if(!q.gR()||A.bY(q,q.c.c))q=(n===1?"1 Zeile":""+n+" Zeilen")+" nicht berechnet"
else q=(n===1?"1 Zeile rechnet":""+n+" Zeilen rechnen")+" \xfcber die Excel-Mappe"
q="\n"+q+": "+A.cj(c.a.h(0,"held_why"))}else q=""
n=g.e
n=A.dZ(n.$1(c.a)).length===0?"":"\n"+A.dZ(n.$1(c.a))
n="= "+p+o+q+n
q=n}else if(!J.j(c.a.h(0,d),!0)){q=g.e
p=A.dZ(q.$1(c.a)).length===0?"Daten":"Daten \xb7 "+A.dZ(q.$1(c.a))
o=q.$1(c.a)
q=p+(A.a(o==null?"":o).length===0||J.j(q.$1(c.a),"Null")?"":"\nIn Polars: "+A.a(q.$1(c.a)))}else{q=g.f
if(q.q(q,b))q="Gruppe: je Wert eine Zeile"
else{q=g.r
p=A.D(q)
m=A.T(new A.y(q,p.i("A(1)").a(new A.pW(b)),p.i("y<1>")),t.P)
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
q=A.T(new A.y(B.a_,t.kz.a(new A.pX(p)),t.g3),t.O)
q=q==null?f:q.b
q=A.a(q==null?p.a.h(0,"how"):q)+" von "+A.a(p.a.h(0,"column"))+" je Gruppe"
break A}q=g.w
q="aus "+A.a(q==null?f:q.h(0,"source"))
break A}}}if(a1==null)p=""
else p=J.j(a1.h(0,"desc"),!0)?" \u25bc":" \u25b2"
o=g.y.h(0,b)
n=a?f:new A.pY(c,g.d,b,g.z)
if(g.Q)k=J.j(c.a.h(0,d),!0)&&!B.b.aL(g.r,new A.pZ(b))
else k=!0
if(k)k=f
else{k=g.d
k=J.j(c.a.h(0,d),!0)?new A.q_(k,b,g.w,g.r):new A.q0(k,b)}c=a?B.d:g.as.$1(c.a)
j=g.at
i=A.aw(j.h(0,b))
if(i==null)i=f
h=g.d
if(a&&b==="value"||!g.ay)a=f
else{a=h.Q.a.h(0,b)
if(a==null)a=""
a=new A.as(f,f,f,!1,f,f,a,new A.pA(h,b),"Filter","Text enth\xe4lt \u2026, oder =, !=, <, <=, >, >= mit einem Wert, oder \xbbleer\xab",!1,!1,!1)}return A.F1(b,a0,a,!1,r,a2,p,n,k,new A.pB(h,g.ax,j,b),new A.pC(g.x,b,a1),o,q,s,c,i)},
$S:113}
A.pW.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.pX.prototype={
$1(a){return t.O.a(a).a===this.a.a.h(0,"how")},
$S:36}
A.pC.prototype={
$1(a){var s
A.ac(a)
s=this.c
if(s==null)s=!1
else s=!J.j(s.h(0,"desc"),!0)?!0:null
return this.a.$3$add(this.b,s,a)},
$S:21}
A.pY.prototype={
$0(){var s=this,r=s.b,q=r.k3
if(q==null||q.a[2]===s.c){r=r.ax
if(r!=null){r.w=new A.C(r.w.a,s.a.b)
r.x=null}}s.d.$1(s.c)},
$S:0}
A.pZ.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.q_.prototype={
$1(a){var s=this,r=s.a
return r.k(new A.pr(a,s.b,r,s.c,s.d))},
$S:4}
A.pr.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f,e
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:e=B.a.v(p.a)
if(e.length===0||e===p.b){s=1
break}o=p.d
o.toString
n=t.N
m=t.z
o=A.b0(o,n,m)
l=A.c([],t.t)
for(k=p.e,j=k.length,i=p.b,h=0;h<k.length;k.length===j||(0,A.o)(k),++h){g=k[h]
if(J.j(g.h(0,"name"),i)){f=A.eg(null,null,n,m)
f.u(0,g)
f.j(0,"name",e)}else f=g
l.push(f)}o.j(0,"values",l)
s=3
return A.h(A.bI(p.c,o),$async$$0)
case 3:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.q0.prototype={
$1(a){var s=this.a
return s.k(new A.pq(s,this.b,a))},
$S:4}
A.pq.prototype={
$0(){return A.ez(this.a,this.b,this.c)},
$S:1}
A.pB.prototype={
$1(a){var s=this
return s.a.k(new A.pk(s.b,s.c,s.d,a))},
$S:115}
A.pk.prototype={
$0(){var s=this,r=t.N,q=t.z,p=A.b0(s.b,r,q)
p.j(0,s.c,B.f.aq(B.f.aY(s.d),40,900))
return s.a.$1(A.e(["widths",p],r,q))},
$S:1}
A.pA.prototype={
$1(a){var s=this.a
return A.b1(s,new A.pp(s,a,this.b))},
$S:4}
A.pp.prototype={
$0(){var s=this.b
this.a.Q.a.j(0,this.c,s)
return s},
$S:0}
A.qz.prototype={
$1(a){A.ac(a)},
$S:21}
A.qy.prototype={
$1(a){var s=this.a
return s.k(new A.pV(s,a))},
$S:4}
A.pV.prototype={
$0(){return A.aY(this.a,this.b,null)},
$S:12}
A.qH.prototype={
$2(a,b){return A.Dj(a,b,this.a.gdu())},
$S:14}
A.qA.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this.a,i=j.ax.gcD().a,h=i[0],g=i[1],f=i[2],e=i[3]
i=A.c_(j,h)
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
if(!(m>=0&&m<r.length))return A.i(r,m)
if(r[m].h(0,"logic")==null){h=p
for(;;){if(!(h<=g&&h<j.ay))break
l=A.c_(j,h)
k=l==null?null:l.b
if(A.cS(k)){if(!(m<r.length))return A.i(r,m)
l=r[m].h(0,"name")
if(!(m<r.length))return A.i(r,m)
i.push(A.e(["row",k,"column",l,"value",s.h(0,r[m].h(0,"name"))],o,n))}++h}}++m}if(i.length===0)return j.a9("Nichts auszuf\xfcllen: Die gew\xe4hlten Spalten sind berechnet.",!0)
j.k(new A.pK(j,i))},
$S:0}
A.pK.prototype={
$0(){var s=this.a,r=this.b
return A.bx(s,A.e(["set",r],t.N,t.z),new A.pj(r,s))},
$S:6}
A.pj.prototype={
$1(a){t.P.a(a)
return""+this.a.length+" Zellen ausgef\xfcllt. "+this.b.bl(a)},
$S:3}
A.qF.prototype={
$1(a){return this.a.hi=a},
$S:21}
A.qB.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this,i=j.a,h=i.ax.gcD().a,g=h[0],f=h[1],e=h[2],d=h[3]
h=t.s
s=A.c([],h)
r=j.d
q=j.c
p=j.b
o=g
for(;;){if(!(o<=f&&o<i.ay))break
n=A.c([],h)
m=e
for(;;){if(!(m<=d&&m<p))break
l=A.c_(i,o)
if(l==null)k=null
else{l=l.a
if(!(m>=0&&m<q.length))return A.i(q,m)
k=l.h(0,q[m].h(0,"name"))}A:{if(typeof k=="number"){l=A.b2(k)
break A}if(A.dV(k)){l=A.aA(k)
break A}if(k==null){l=""
break A}if(!(m>=0&&m<q.length))return A.i(q,m)
l=A.hJ(k,r.$1(q[m]))
break A}n.push(l);++m}s.push(B.b.B(n,"\t"));++o}return B.b.B(s,"\n")},
$S:116}
A.qC.prototype={
$1(a8){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0={},a1=this.a,a2=a1.ax.w,a3=a2.a,a4=a2.b,a5=t.t,a6=A.c([],a5),a7=A.c([],a5)
a0.a=0
a5=t.s
s=A.c(A.a7(a8,"\r","").split("\n"),a5)
if(s.length!==0&&B.b.ga2(s).length===0){if(0>=s.length)return A.i(s,-1)
s.pop()}for(r=t.N,q=A.aQ(s,0,r),p=J.Y(q.a),o=q.b,q=new A.a6(p,o,A.z(q).i("a6<1>")),n=t.z,m=this.b,l=this.c;q.m();){k=q.c
k=k>=0?new A.C(o+k,p.gp()):A.X(A.af())
j=a3+k.a
i=j>=a1.ay
if(i)h=null
else{j=A.c_(a1,j)
h=j==null?null:j.b}g=A.r(r,n)
for(k=A.aQ(A.c(k.b.split("\t"),a5),0,r),j=J.Y(k.a),f=k.b,k=new A.a6(j,f,A.z(k).i("a6<1>")),e=h==null,d=!i;k.m();){c=k.c
c=c>=0?new A.C(f+c,j.gp()):A.X(A.af())
b=c.b
c=a4+c.a
if(c<m){if(!(c>=0&&c<l.length))return A.i(l,c)
a=l[c]}else a=null
if(e&&d||a==null||a.h(0,"logic")!=null)++a0.a
else if(i)g.j(0,A.n(a.h(0,"name")),A.hL(b,A.a5(a.h(0,"dtype"))))
else B.b.t(a6,A.e(["row",h,"column",a.h(0,"name"),"value",A.hL(b,A.a5(a.h(0,"dtype")))],r,n))}if(g.a!==0)B.b.t(a7,g)}a5=a6.length
if(a5===0&&a7.length===0)return a1.a9("Nichts eingef\xfcgt: Die Zellen sind berechnet oder liegen neben der Tabelle.",!0)
a1.k(new A.py(a0,a1,a6,a7,a5+B.b.az(a7,0,new A.pz(),t.S)))},
$S:4}
A.pz.prototype={
$2(a,b){A.I(a)
t.P.a(b)
return a+b.gl(b)},
$S:46}
A.py.prototype={
$0(){var s=this,r=s.b,q=t.N,p=A.r(q,t.z),o=s.c
if(o.length!==0)p.j(0,"set",o)
o=s.d
if(o.length!==0)p.j(0,"insert",A.e(["rows",o],q,t.p))
return A.bx(r,p,new A.pi(s.a,s.e,o,r))},
$S:6}
A.pi.prototype={
$1(a){var s,r,q=this
t.P.a(a)
s=q.c.length
s=s===0?"":", "+s+" neue Zeilen"
r=q.a.a
r=r>0?", "+r+" ausgelassen (berechnet oder neben der Tabelle)":""
return""+q.b+" Werte eingef\xfcgt"+s+r+". "+q.d.bl(a)},
$S:3}
A.qG.prototype={
$1(a){var s,r,q,p=this.a
if(a>=p.ay)return B.cZ
s=A.c_(p,a)
r=s==null?null:s.b
if(r==null)return B.d_
s=p.dy.q(0,r)
q=this.b?"Zeile w\xe4hlen (zum L\xf6schen); rechte Maustaste: einf\xfcgen, verdoppeln, l\xf6schen":null
return new A.d2(""+(r+1),q,s,new A.px(p,r))},
$S:37}
A.px.prototype={
$0(){var s=this.a,r=s.dy,q=this.b
if(r.q(0,q))r.U(0,q)
else r.t(0,q)
s.I()},
$S:0}
A.qD.prototype={
$0(){var s,r=this,q=null,p=r.a?t.Y.a(r.b.CW.h(0,r.c.h(0,"name"))):q,o=p==null
if(o)s=""
else{s=A.Er(p.h(0,"sum"),r.c.h(0,"format"))
if(s==null)s=A.aA(p.h(0,"sum"))}return new A.b8(s,!0,B.A,q,o?q:"Anzahl "+A.a(p.h(0,"count"))+", Minimum "+A.aA(p.h(0,"min"))+", Maximum "+A.aA(p.h(0,"max")),q,q,q,q)},
$S:118}
A.uW.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.b+" hei\xdft jetzt "+this.a.a+"."},
$S:3}
A.uT.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" verschoben."},
$S:3}
A.uU.prototype={
$2(a,b){return A.aI(a)+A.aI(b)},
$S:179}
A.vx.prototype={
$1(a){return B.a.W(B.b.ga2(A.a(a).split("/")),A.q("\\.parquet$",!0,!1,!1),"")},
$S:13}
A.vu.prototype={
$0(){var s=this.a
return s.k(new A.vt(s,this.b))},
$S:0}
A.vt.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
return A.eF(s,r,A.a(this.b.h(0,"file")))},
$S:1}
A.vv.prototype={
$0(){var s=this.a
return s.k(new A.vs(s))},
$S:0}
A.vs.prototype={
$0(){return this.a.G("outside",A.e(["keep",!0],t.N,t.z),new A.vq())},
$S:6}
A.vq.prototype={
$1(a){t.P.a(a)
return"Die \xc4nderung von au\xdfen ist \xfcbernommen; \xbbR\xfcckg\xe4ngig\xab nimmt sie zur\xfcck."},
$S:3}
A.vw.prototype={
$0(){var s=this.a
return s.k(new A.vr(s))},
$S:0}
A.vr.prototype={
$0(){return this.a.G("outside",A.e(["keep",!1],t.N,t.z),new A.vp())},
$S:6}
A.vp.prototype={
$1(a){t.P.a(a)
return"Die \xc4nderung von au\xdfen ist verworfen: die Daten wie zuvor."},
$S:3}
A.oT.prototype={
$2(a,b){var s
A.I(a)
s=A.aw(t.P.a(b).h(0,"cells"))
s=s==null?null:B.f.aj(s)
return a+(s==null?0:s)},
$S:46}
A.oU.prototype={
$0(){var s=this.a
return s.k(new A.oS(this.b,s))},
$S:0}
A.oS.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o,n,m
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:o=q.a
n=A.a(o.h(0,"cell"))
m=B.a.q(n,"!")?B.a.A(n,0,B.a.cv(n,"!")):null
s=m!=null?2:3
break
case 2:p=q.b
s=4
return A.h(p.ak(new A.a8(p.c.a,B.E,m)),$async$$0)
case 4:case 3:q.b.a9(n+": Excel hat "+A.aA(o.h(0,"excel"))+", hier "+A.aA(o.h(0,"here"))+".",!0)
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.oV.prototype={
$0(){var s=this.a
return s.k(new A.oR(s,this.b))},
$S:0}
A.oR.prototype={
$0(){var s=this.b,r=s.h(0,"as")
return A.cc(this.a,A.a(r==null?s.h(0,"name"):r),t.f.a(s.h(0,"spec")).H(0,t.N,t.X))},
$S:1}
A.oW.prototype={
$0(){var s=this.b
return s.k(new A.oQ(this.a,s))},
$S:0}
A.oQ.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o,n,m
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.b
o=p.c
n=q.a
m=n.b
s=o.c!==m?2:3
break
case 2:s=4
return A.h(p.ak(new A.a8(o.a,B.i,m)),$async$$0)
case 4:case 3:p.fr=A.n(n.a.h(0,"name"))
o=A.a(n.a.h(0,"name"))
n=n.a.h(0,"why")
p.ac("\xbb"+o+"\xab rechnet \xfcber die Excel-Mappe: "+A.cj(B.b.gC(A.a(n==null?"":n).split(":")))+".")
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.oX.prototype={
$0(){var s=this.a
return s.k(A.Jf(s))},
$S:0}
A.oY.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
s.be("closed",r,!0)
s.I()},
$S:0}
A.uH.prototype={
$1(a){var s=this.a
return s.k(new A.uD(s,this.b,a))},
$S:4}
A.uD.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.c0(s,r,this.b,this.c)},
$S:1}
A.uF.prototype={
$2(a,b){return A.HM(this.a,this.b,a,b,this.c)},
$S:120}
A.uE.prototype={
$0(){return A.ES(this.a,this.b)},
$S:0}
A.uG.prototype={
$2(a,b){return A.Dj(a,b,this.a.gdu())},
$S:14}
A.uI.prototype={
$0(){var s=this.a
return s.k(new A.uC(s))},
$S:0}
A.uC.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
o=!p.cq
p.cq=o
s=o?2:3
break
case 2:s=4
return A.h(A.jo(p),$async$$0)
case 4:case 3:p.I()
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.uJ.prototype={
$0(){var s=this.b
return s.k(new A.uB(this.a,s,this.c))},
$S:0}
A.uB.prototype={
$0(){var s=0,r=A.w(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g
var $async$$0=A.x(function(a,b){if(a===1){o.push(b)
s=p}for(;;)switch(s){case 0:h=null
p=4
l=n.b
s=7
return A.h(l.S("as_excel",A.e(["expr",n.a.a,"region",l.c.c],t.N,t.z)),$async$$0)
case 7:h=b
p=2
s=6
break
case 4:p=3
g=o.pop()
m=A.ae(g)
n.b.a9("F\xfcr diesen Ausdruck hat Excel keine Formel: "+A.a(m),!0)
s=1
break
s=6
break
case 3:s=2
break
case 6:l=n.b
j=B.a.W(A.a(J.a1(h,"formula")),"=","")
i=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
j=i.b.test(j)||B.a.q(j,"pl.col(")?j:A.aZ(j,l.ga7(),!0,!0)
s=10
return A.h(l.b.ar("Als Excel-Formel: "+j+". Die Spalte damit rechnen?"),$async$$0)
case 10:s=b?8:9
break
case 8:j=l.c.c
j.toString
s=11
return A.h(A.c0(l,j,n.c,A.a(J.a1(h,"formula"))),$async$$0)
case 11:case 9:case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$$0,r)},
$S:1}
A.uV.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.wk.prototype={
$0(){return A.Jj(this.a)},
$S:0}
A.wg.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a
var $async$$0=A.x(function(a0,a1){if(a0===1)return A.t(a1,r)
for(;;)switch(s){case 0:p=q.a,o=p.ga4(),n=o.length,m=p.dx,l=t.N,k=t.z,j=0
case 2:if(!(j<o.length)){s=4
break}i=o[j]
h=p.c
g=p.y
f=A.a(h.a)+"|"+A.a(g==null?null:g.h(0,"version"))+"|"+A.a(i.h(0,"name"))
s=!m.V(f)?5:6
break
case 5:e=m
d=f
c=B.f
b=A
a=J
s=7
return A.h(p.S("rows",A.e(["store",p.c.a,"region",i.h(0,"name"),"offset",0,"limit",0],l,k)),$async$$0)
case 7:e.j(0,d,c.aj(b.aI(a.a1(a1,"all"))))
case 6:case 3:o.length===n||(0,A.o)(o),++j
s=2
break
case 4:p.e=!0
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.wi.prototype={
$0(){var s=this.a
s.e=!1
s.I()
return null},
$S:0}
A.wl.prototype={
$1(a){return t.P.a(a).h(0,"derived")!=null},
$S:2}
A.wo.prototype={
$0(){var s=this.a
s.e=!1
s.d=!0
s.aN(B.aJ)},
$S:0}
A.wp.prototype={
$0(){var s=this.a
return s.k(new A.wn(s))},
$S:0}
A.wn.prototype={
$0(){var s=this.a
s.e=!1
return A.h1(s)},
$S:1}
A.wq.prototype={
$0(){var s=this.a
return s.k(new A.wm(s))},
$S:0}
A.wm.prototype={
$0(){var s=this.a
s.e=!1
return A.bZ(s)},
$S:12}
A.wj.prototype={
$0(){return A.w6(this.a)},
$S:1}
A.w7.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"kind"),"derived")},
$S:2}
A.w8.prototype={
$1(a){return J.j(t.P.a(a).h(0,"kind"),"table")},
$S:2}
A.w9.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"kind"),"derived")},
$S:2}
A.wa.prototype={
$1(a){return J.j(t.P.a(a).h(0,"kind"),"derived")},
$S:2}
A.wb.prototype={
$0(){var s=this.a
return s.k(A.Jm(s))},
$S:0}
A.wc.prototype={
$0(){var s=this.b
return A.FF(this.a,A.a(s.h(0,"sheet")),A.a(s.h(0,"ref")),A.a(s.h(0,"name")))},
$S:0}
A.wd.prototype={
$0(){return this.a.b.aT(A.e(["file",this.b],t.N,t.z))},
$S:0}
A.we.prototype={
$0(){var s=this.a
s.e=!1
A.dh(s,"history")},
$S:0}
A.wf.prototype={
$0(){var s=this.a
return s.aN(new A.a8(s.c.a,B.F,null))},
$S:0}
A.wh.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
s.be("steps",r,!0)
s.I()},
$S:0}
A.xZ.prototype={
$0(){return A.jF(this.a)},
$S:1}
A.xW.prototype={
$1(a){return"Zur\xfcckgenommen: "+A.bp(t.P.a(a).h(0,"undone"))},
$S:3}
A.wC.prototype={
$0(){return A.dh(this.a,"legend")},
$S:0}
A.wv.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.a)},
$S:2}
A.ww.prototype={
$1(a){var s=this.a
return s.aN(new A.a8(a,s.c.b,null))},
$S:4}
A.wx.prototype={
$0(){var s=this.a
return s.b.aT(s.bO.b)},
$S:0}
A.wy.prototype={
$0(){var s=this.a
return s.k(new A.wu(s))},
$S:0}
A.wu.prototype={
$0(){return this.a.dV("run",A.r(t.N,t.z))},
$S:6}
A.wz.prototype={
$0(){var s=this.a
return s.k(A.JB(s))},
$S:0}
A.wA.prototype={
$0(){var s=this.a
return s.k(new A.wt(s))},
$S:0}
A.wt.prototype={
$0(){return this.a.G("redo",A.r(t.N,t.z),new A.ws())},
$S:6}
A.ws.prototype={
$1(a){return"Wiederholt: "+A.bp(t.P.a(a).h(0,"redone"))},
$S:3}
A.xX.prototype={
$1(a){var s
A.n(a)
s=this.a
s.e=!1
s.b.cG("ribbon",a)
s.I()
return null},
$S:4}
A.wM.prototype={
$3(a,b,c){var s=null,r=this.a.cr.h(0,a)
return r==null?new A.f(a,s,s,B.d,s,b,s,c,!1,!1,s,s,B.c):r},
$2(a,b){return this.$3(a,b,"Zuerst eine Spalte w\xe4hlen: auf ihren Kopf oder eine ihrer Zellen klicken.")},
$S:121}
A.x6.prototype={
$1(a){return this.a.cr.h(0,a)},
$S:122}
A.wN.prototype={
$1(a){return J.j(t.P.a(a).h(0,"store"),this.a.c.a)},
$S:2}
A.wO.prototype={
$1(a){t.P.a(a)
return!J.j(a.h(0,"store"),this.a.c.a)&&!B.a.aG(A.a(a.h(0,"name")).toLowerCase(),".parquet")},
$S:2}
A.wP.prototype={
$0(){var s=this.a
return A.FF(s,A.oB(s).a,A.oB(s).b,null)},
$S:0}
A.wZ.prototype={
$0(){var s=this.a
return s.k(new A.wL(s))},
$S:0}
A.wL.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:o=q.a
s=4
return A.h(A.bZ(o),$async$$0)
case 4:s=b?2:3
break
case 2:p=o.c.a
p.toString
s=5
return A.h(A.dL(o,p,A.E1(o)),$async$$0)
case 5:case 3:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.x_.prototype={
$0(){var s=this.a
return s.k(new A.wK(s,this.b))},
$S:0}
A.wK.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
return A.eF(s,r,A.a(this.b.h(0,"name")))},
$S:1}
A.x0.prototype={
$0(){return A.dh(this.a,"relations")},
$S:0}
A.x1.prototype={
$0(){var s=this.a,r=s.c,q=r.b===B.i?r.c:null
return s.aN(new A.a8(r.a,B.B,q))},
$S:0}
A.x2.prototype={
$0(){var s=this.a
return s.k(new A.wJ(s))},
$S:0}
A.wJ.prototype={
$0(){return this.a.dV("run",A.r(t.N,t.z))},
$S:6}
A.x3.prototype={
$0(){var s=this.a
return s.aN(new A.a8(s.c.a,B.F,null))},
$S:0}
A.x4.prototype={
$1(a){var s=this.a
return s.k(new A.wI(s,a))},
$S:4}
A.wI.prototype={
$0(){var s=this.a
return A.dM(s,A.a(s.gO().h(0,"name")),this.b)},
$S:1}
A.x5.prototype={
$0(){var s=this.a
return s.k(new A.wH(s))},
$S:0}
A.wH.prototype={
$0(){var s=this.a
return A.jO(s,A.a(s.gO().h(0,"name")))},
$S:1}
A.wQ.prototype={
$0(){var s=this.a
return s.k(new A.wG(s))},
$S:0}
A.wG.prototype={
$0(){var s=this.a
return A.cc(s,A.a(s.gO().h(0,"name"))+"_Auswertung",A.e(["source",s.gO().h(0,"name")],t.N,t.z))},
$S:1}
A.wR.prototype={
$0(){var s=this.a
return A.b1(s,new A.wF(s))},
$S:0}
A.wF.prototype={
$0(){var s=this.a
return s.RG=!s.RG},
$S:0}
A.wS.prototype={
$1(a){var s=this.a
return s.k(new A.wE(s,a))},
$S:4}
A.wE.prototype={
$0(){var s=this.a
return A.dM(s,A.a(s.gO().h(0,"name")),this.b)},
$S:1}
A.wT.prototype={
$0(){var s=this.a,r=s.c,q=r.b===B.B?r.c:null
return s.aN(new A.a8(r.a,B.i,q))},
$S:0}
A.wU.prototype={
$0(){var s=this.a
return s.aN(new A.a8(s.c.a,B.E,null))},
$S:0}
A.wV.prototype={
$0(){return A.dh(this.a,"card")},
$S:0}
A.wW.prototype={
$0(){return A.dh(this.a,"query")},
$S:0}
A.wX.prototype={
$0(){return A.dh(this.a,"inspect")},
$S:0}
A.wY.prototype={
$0(){return A.dh(this.a,"history")},
$S:0}
A.wB.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i,h,g
A:{s=!1
if(a instanceof A.f){r=a.a
if(B.a0.h(0,r)!=null){s=a.w
if(s==null)s=""
r=B.a0.h(0,r)
r.toString
r=!B.a.q(s,r)
s=r}q=a}else q=null
if(s){s=q.f
r=q.r
p=q.a
o=q.w
if(o==null)o=s
n=B.a0.h(0,p)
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
$S:123}
A.xY.prototype={
$0(){return A.jE(this.a)},
$S:1}
A.xJ.prototype={
$1(a){var s,r,q,p,o,n
t.P.a(a)
s=A.c([],t.s)
for(r=A.G(a.h(0,"tables")),q=r.length,p=0;p<r.length;r.length===q||(0,A.o)(r),++p){o=r[p]
if(o.h(0,"after")!=null)s.push(A.a(o.h(0,"name"))+": "+A.a(o.h(0,"before"))+" \u2192 "+A.a(o.h(0,"after"))+" Zeilen")}n=B.b.B(s,", ")
return"Daten aus "+this.a.a[0]+" \xfcbernommen. "+n+"."},
$S:3}
A.xL.prototype={
$1(a){var s=this.a
return s.k(new A.xM(s,t.eu.a(a)))},
$S:124}
A.xM.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
p.sdD(q.b)
s=2
return A.h(A.h0(p),$async$$0)
case 2:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.xN.prototype={
$1(a){t.P.a(a)
return J.j(a.h(0,"kind"),"table")&&a.h(0,"derived")==null},
$S:2}
A.xV.prototype={
$1(a){t.P.a(a)
return this.a.a[1]==="replace"?"entf\xe4llt":"bleibt"},
$S:3}
A.xO.prototype={
$0(){var s=this.a
return s.k(new A.xK(s))},
$S:0}
A.xK.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
p.sdD(null)
p.sdE(null)
p.I()
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.xP.prototype={
$0(){var s=this.b.a
return this.a.$1(new A.cg([s[0],"replace",s[2],s[3]]))},
$S:0}
A.xQ.prototype={
$0(){var s=this.b.a
return this.a.$1(new A.cg([s[0],"append",s[2],s[3]]))},
$S:0}
A.xR.prototype={
$0(){var s=this,r=s.b.a,q=r[0],p=r[2]
if(p.length===0&&s.c.length!==0)p=A.c([B.b.gC(s.c)],t.s)
return s.a.$1(new A.cg([q,"upsert",p,r[3]]))},
$S:0}
A.xS.prototype={
$1(a){var s=this.b.a
return this.a.$1(new A.cg([s[0],"upsert",A.c([a],t.s),s[3]]))},
$S:4}
A.xT.prototype={
$0(){var s=this.b.a
return this.a.$1(new A.cg([s[0],s[1],s[2],!s[3]]))},
$S:0}
A.xU.prototype={
$0(){var s=this.a
return s.k(A.JA(s))},
$S:0}
A.wD.prototype={
$1(a){t.P.a(a)
return"Tabelle "+this.b+" hei\xdft jetzt "+this.a.a+"."},
$S:3}
A.xE.prototype={
$1(a){return J.j(t.P.a(a).h(0,"kind"),"stack")},
$S:2}
A.xF.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"kind"),"stack")},
$S:2}
A.xG.prototype={
$0(){var s,r,q,p="kind",o=null,n=this.a,m=A.n(n.h(0,"name")),l=!J.j(n.h(0,p),"stack"),k=this.b,j=new A.xI(k,m),i=k.c,h=n.h(0,p),g=B.C.h(0,h)
h=g==null?A.a(h):g
g=n.h(0,p)
s=B.C.h(0,g)
g=s==null?A.a(g):s
s=l?" \xb7 Doppelklick: umbenennen":""
r=k.c
j=l?j:o
q=A.c([],t.h)
if(l)q.push(new A.f("rename",o,o,B.d,o,"Umbenennen \u2026",new A.xA(k,m),o,!1,!1,o,o,B.c))
if(J.j(n.h(0,p),"table")||J.j(n.h(0,p),"derived"))q.push(new A.f("derive.from",o,o,B.d,o,"Mit PivotTable zusammenfassen",new A.xB(k,m),"Eine neue Tabelle, die sich aus dieser ergibt und ihr folgt: gefiltert, mit einer anderen verbunden, gruppiert",!1,!1,o,o,B.c))
if(l)q.push(new A.f("delete",o,o,B.d,o,"L\xf6schen",new A.xC(k,m),o,!1,!1,o,o,B.c))
return k.jo(m,new A.a8(i.a,i.b,m),q,h,m===r.c,j,g+s)},
$S:16}
A.xI.prototype={
$1(a){var s=this.a
return s.k(new A.xD(s,this.b,a))},
$S:4}
A.xD.prototype={
$0(){return A.dM(this.a,this.b,this.c)},
$S:1}
A.xA.prototype={
$0(){var s=this.a
return s.k(new A.xy(s,this.b))},
$S:0}
A.xy.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o,n
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.h(p.b.a_("Neuer Name der Tabelle "+o+":",o),$async$$0)
case 2:n=b
s=n!=null?3:4
break
case 3:s=5
return A.h(A.dM(p,o,n),$async$$0)
case 5:case 4:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.xB.prototype={
$0(){var s=this.a
return s.k(new A.xx(s,this.b))},
$S:0}
A.xx.prototype={
$0(){var s=this.b
return A.cc(this.a,s+"_Auswertung",A.e(["source",s],t.N,t.z))},
$S:1}
A.xC.prototype={
$0(){var s=this.a
return s.k(new A.xw(s,this.b))},
$S:0}
A.xw.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:n=p.a
m=p.b
s=3
return A.h(n.b.ar("Die Tabelle "+m+" l\xf6schen?"),$async$$0)
case 3:if(!b){s=1
break}o=n.c
s=o.c!==m?4:5
break
case 4:s=6
return A.h(n.ak(new A.a8(o.a,o.b,m)),$async$$0)
case 6:case 5:s=7
return A.h(A.cd(n),$async$$0)
case 7:if(!b){s=1
break}s=10
return A.h(n.G("drop_table",A.e(["region",m],t.N,t.z),new A.xv(m)),$async$$0)
case 10:s=b!=null?8:9
break
case 8:m=n.c
s=11
return A.h(n.ak(new A.a8(m.a,m.b,null)),$async$$0)
case 11:case 9:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.xv.prototype={
$1(a){t.P.a(a)
return"Tabelle "+this.a+" gel\xf6scht."},
$S:3}
A.xH.prototype={
$0(){var s=this.a
return s.k(new A.xz(s))},
$S:0}
A.xz.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:o=q.a
s=4
return A.h(A.bZ(o),$async$$0)
case 4:s=b?2:3
break
case 2:p=o.c.a
p.toString
s=5
return A.h(A.dL(o,p,A.E1(o)),$async$$0)
case 5:case 3:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.wr.prototype={
$1(a){var s
switch(A.a(a)){case"a table made from others":s="Auswertung"
break
case"an expression of Polars":s="Polars-Ausdruck"
break
case"rows with formulas or values of their own":s="Zeilen mit eigener Formel"
break
case"the rows of a view":s="Zeilen einer Ansicht"
break
default:s="Formel, die Excel so nicht hat"
break}return s},
$S:13}
A.x8.prototype={
$0(){var s=this.a
return s.k(new A.x7(s,this.b))},
$S:0}
A.x7.prototype={
$0(){return A.jq(this.a,t.f.a(this.b.b).H(0,t.N,t.z))},
$S:1}
A.xt.prototype={
$1(a){var s=0,r=A.w(t.H),q=this,p,o,n,m
var $async$$1=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:p=q.a
o=t.N
n=t.z
s=2
return A.h(p.S("open",A.e(["file",a],o,n)),$async$$1)
case 2:m=c
s=3
return A.h(p.S("run",A.e(["store",m.h(0,"store")],o,n)),$async$$1)
case 3:p.d=!1
s=4
return A.h(p.ak(new A.a8(A.n(m.h(0,"store")),B.i,null)),$async$$1)
case 4:p.be("closed",A.n(m.h(0,"store")),!1)
if(p.gR())p.ac(a+" ist ge\xf6ffnet.")
return A.u(null,r)}})
return A.v($async$$1,r)},
$S:30}
A.xu.prototype={
hO(a){var s=0,r=A.w(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b
var $async$$1=A.x(function(a0,a1){if(a0===1){o.push(a1)
s=p}for(;;)switch(s){case 0:if(B.a.v(a).length===0){s=1
break}j=t.N
i=A.c7(j)
h=n.a
g=h.x
g=A.G(g==null?null:g.h(0,"stores"))
f=g.length
e=0
for(;e<g.length;g.length===f||(0,A.o)(g),++e)i.t(0,A.a(g[e].h(0,"name")).toLowerCase())
m="Eingef\xfcgt"
for(d=2;i.q(0,m.toLowerCase());++d)m="Eingef\xfcgt "+d
p=4
s=7
return A.h(h.S("new_table",A.e(["store",m,"name","Tabelle1","text",a],j,t.z)),$async$$1)
case 7:l=a1
h.ac("Eingef\xfcgt: "+A.a(J.a1(l,"rows"))+" Zeilen, "+A.a(J.a1(l,"columns"))+" Spalten. Namen und Typen der Spalten lassen sich an ihren K\xf6pfen \xe4ndern.")
p=2
s=6
break
case 4:p=3
b=o.pop()
k=A.ae(b)
j=h.a9("Das Eingef\xfcgte lie\xdf sich nicht als Tabelle lesen: "+A.a(k),!0)
q=j
s=1
break
s=6
break
case 3:s=2
break
case 6:h.d=!1
s=8
return A.h(h.ak(new A.a8(m,B.i,"Tabelle1")),$async$$1)
case 8:case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$$1,r)},
$1(a){return this.hO(a)},
$S:30}
A.xk.prototype={
$1(a){return!B.b.aL(this.a,new A.xj(A.n(a)))},
$S:8}
A.xj.prototype={
$1(a){return J.j(t.P.a(a).h(0,"store"),this.a)},
$S:2}
A.xs.prototype={
$1(a){var s=A.q("\\.(parquet|csv|tsv)$",!0,!1,!1)
return s.b.test(a.toLowerCase())},
$S:8}
A.xm.prototype={
$1(a){return this.a.k(new A.xh(this.b,a))},
$S:4}
A.xh.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.xl.prototype={
$2(a,b){return this.a.k(new A.xi(this.b,a,t.L.a(b),this.c))},
$S:125}
A.xi.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.b
s=2
return A.h(q.a.$2(p,q.c),$async$$0)
case 2:s=3
return A.h(q.d.$1(p),$async$$0)
case 3:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.xn.prototype={
$0(){var s=this.a
return s.k(new A.xg(s,this.b))},
$S:0}
A.xg.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.b
o=A
s=3
return A.h(q.a.dU("sample"),$async$$0)
case 3:s=2
return A.h(p.$1(o.a(b.h(0,"file"))),$async$$0)
case 2:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.xo.prototype={
$0(){var s,r,q,p,o=this,n=null,m=o.a,l=A.n(m.h(0,"name")),k=A.a5(m.h(0,"store"))
m=o.b.h(0,k)
s=J.j(m==null?n:m.h(0,"workbook"),!0)
m=A.c([],t.T)
r=k==null
q=!r
if(q)m.push(o.c.fW(l,new A.a8(k,B.i,n),"Weiterarbeiten, wo man war"))
else m.push(new A.k(l,B.c,n,n))
if(r)p="noch nicht ge\xf6ffnet"
else p=s||o.d.$1(l)?"ge\xf6ffnet":"ge\xf6ffnet, arbeitet ohne die Mappe"
m.push(new A.k(p,B.h,!q||s||o.d.$1(l)?n:"Die Mappe wurde abgel\xf6st: Die Daten mit ihren Formeln sind das Dokument",n))
if(!q||B.a.aG(l.toLowerCase(),".parquet"))m.push(B.I)
else m.push(new A.f("refresh",n,n,B.d,n,"Daten aktualisieren \u2026",new A.xe(o.c,k,l),"Die Datei hat neue Zahlen: Ihre Zeilen kommen in die Tabellen hier. Formeln, Namen und alles, was hier ge\xe4ndert wurde, bleiben",!1,!1,n,n,B.c))
q=r?"\xd6ffnen":"neu einlesen \u2026"
p=r?"open":"reopen"
r=r?n:"Die Datei noch einmal lesen; was hier ge\xe4ndert wurde, wird ersetzt"
m.push(new A.f(p,n,n,B.d,n,q,new A.xf(o.c,k,l,o.e),r,!1,!1,n,n,B.c))
return new A.aV(m,!1)},
$S:23}
A.xe.prototype={
$0(){var s=this.a
return s.k(new A.xa(s,this.b,this.c))},
$S:0}
A.xa.prototype={
$0(){return A.eF(this.a,this.b,this.c)},
$S:1}
A.xf.prototype={
$0(){var s=this,r=s.a
return r.k(new A.x9(s.b,r,s.c,s.d))},
$S:0}
A.x9.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a==null
if(p)b=p
else{s=4
break}s=5
break
case 4:s=6
return A.h(q.b.b.ar(q.c+" neu einlesen? Was hier seit dem \xd6ffnen ge\xe4ndert wurde, wird durch den Inhalt der Datei ersetzt."),$async$$0)
case 6:case 5:s=b?2:3
break
case 2:s=7
return A.h(q.d.$1(q.c),$async$$0)
case 7:case 3:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.xp.prototype={
$0(){var s=this.a
return s.k(new A.xd(s,this.b,this.c))},
$S:0}
A.xd.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:s=3
return A.h(p.a.b.eP(),$async$$0)
case 3:n=b
if(n==null){s=1
break}o=n.a
s=4
return A.h(p.b.$2(o,n.b),$async$$0)
case 4:s=5
return A.h(p.c.$1(o),$async$$0)
case 5:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.xq.prototype={
$0(){var s=this.b
return s.k(new A.xc(this.a,s))},
$S:0}
A.xc.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:s=4
return A.h(q.a.a.$0(),$async$$0)
case 4:s=b?2:3
break
case 2:p=q.b
p.ac("In diesem Ordner wird jetzt gearbeitet: Was sich \xe4ndert, wird dort gespeichert.")
s=5
return A.h(p.a8(),$async$$0)
case 5:case 3:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.xr.prototype={
$0(){var s=this.a
return s.k(new A.xb(s))},
$S:0}
A.xb.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:n=p.a
s=3
return A.h(n.b.aD("Name der neuen Tabelle:"),$async$$0)
case 3:m=b
if(m==null||B.a.v(m).length===0){s=1
break}o=B.a.v(m)
s=6
return A.h(A.dL(n,o,"Tabelle1"),$async$$0)
case 6:s=b?4:5
break
case 4:n.d=!1
s=7
return A.h(n.ak(new A.a8(o,B.i,null)),$async$$0)
case 7:case 5:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.z5.prototype={
$0(){return A.JH(this.a)},
$S:0}
A.yY.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
p.p3="inspect"
s=2
return A.h(A.h6(p),$async$$0)
case 2:p.I()
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.yR.prototype={
hP(a){var s=0,r=A.w(t.H),q=this,p,o,n,m,l
var $async$$1=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:o=t.N
n=t.z
m=A.r(o,n)
l=q.b
m.j(0,"row",l)
p=q.c
m.j(0,"column",p)
m.u(0,a)
s=2
return A.h(A.bx(q.a,A.e(["set",A.c([m],t.t)],o,n),new A.yS(p,l,a)),$async$$1)
case 2:return A.u(null,r)}})
return A.v($async$$1,r)},
$1(a){return this.hP(t.P.a(a))},
$S:34}
A.yS.prototype={
$1(a){var s
t.P.a(a)
s=this.c
s=J.j(s.h(0,"path"),"")?"":" \u203a "+A.a(s.h(0,"path"))
return"Ge\xe4ndert: "+this.a+", Zeile "+(this.b+1)+s+"."},
$S:3}
A.yT.prototype={
$0(){var s=this.a
return A.b1(s,new A.yQ(s))},
$S:0}
A.yQ.prototype={
$0(){var s=A.c([],t.J)
this.a.scu(s)
return s},
$S:0}
A.yU.prototype={
$0(){var s=this.c
return A.b1(s,new A.yP(this.a,this.b,s))},
$S:0}
A.yP.prototype={
$0(){var s=B.b.b0(this.a.a,0,this.b.a+1)
this.c.scu(s)
return s},
$S:0}
A.yV.prototype={
$0(){var s=this
return s.c.k(new A.yO(s.a,s.b,s.d))},
$S:0}
A.yO.prototype={
$0(){var s=A.ka(this.a.a),r=this.b.a
return this.c.$1(A.e(["path",s,"move",A.c([r,r-1],t._)],t.N,t.z))},
$S:1}
A.yW.prototype={
$0(){var s=this
return s.c.k(new A.yN(s.a,s.b,s.d))},
$S:0}
A.yN.prototype={
$0(){return this.c.$1(A.e(["path",A.ka(this.a.a),"remove",this.b.a],t.N,t.z))},
$S:1}
A.yX.prototype={
$0(){return this.b.k(new A.yM(this.a,this.c))},
$S:0}
A.yM.prototype={
$0(){var s,r,q=this.a,p=A.ka(q.a),o=q.b
o=t.j.b(o)?J.aq(o):0
s=t.N
r=t.z
return this.b.$1(A.e(["path",p,"insert",o,"value",A.Ep(t.f.a(q.c.h(0,"of")).H(0,s,r))],s,r))},
$S:1}
A.z1.prototype={
$0(){var s=this.a
return A.b1(s,new A.z0(s,this.b))},
$S:0}
A.z0.prototype={
$0(){var s=this.b
this.a.scu(s)
return s},
$S:0}
A.z4.prototype={
$1(a){var s=this,r=s.a&&s.b.length===0,q=s.c,p=t.N,o=t.z
return r?q.$1(A.e(["value",a],p,o)):q.$1(A.e(["path",s.d,"value",a],p,o))},
$S:126}
A.z2.prototype={
$1(a){return this.a.k(new A.z_(this.b,a))},
$S:4}
A.z_.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.z3.prototype={
$1(a){var s=this
if(a===s.a)return
s.b.k(new A.yZ(s.c,a,s.d))},
$S:4}
A.yZ.prototype={
$0(){return this.a.$1(A.MF(this.b,this.c))},
$S:1}
A.Ca.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.zv.prototype={
$0(){return A.JQ(this.a)},
$S:0}
A.zu.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
o=!p.f
p.f=o
s=o?2:3
break
case 2:s=4
return A.h(A.zj(p),$async$$0)
case 4:case 3:p.I()
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.zq.prototype={
$2(a,b){var s,r,q,p,o,n
t.gi.a(b)
s=this.a
r=s.h(0,a)
if(r!=null)return r
q=this.b
p=A.D(q)
o=A.T(new A.y(q,p.i("A(1)").a(new A.zr(a)),p.i("y<1>")),t.P)
p=A.c([],t.s)
q=o==null?null:o.h(0,"sources")
t.g.a(q)
q=J.Y(q==null?B.t:q)
while(q.m())p.push(A.a(q.gp()))
n=p.length===0||b.q(0,a)?0:1+new A.U(p,t.nI.a(new A.zs(this,b,a)),t.iu).az(0,0,new A.zt(),t.S)
s.j(0,a,n)
return n},
$1(a){return this.$2(a,B.d3)},
$S:127}
A.zr.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.zs.prototype={
$1(a){var s
A.n(a)
s=A.mW(this.b,t.N)
s.t(0,this.c)
return this.a.$2(a,s)},
$S:25}
A.zt.prototype={
$2(a,b){A.I(a)
A.I(b)
return a>b?a:b},
$S:26}
A.zm.prototype={
$2(a,b){var s,r=t.P
r.a(a)
r.a(b)
r=this.a
s=r.h(0,A.a(a.h(0,"name")))
s.toString
r=r.h(0,A.a(b.h(0,"name")))
r.toString
return B.e.a5(s,r)},
$S:129}
A.zn.prototype={
$0(){var s=this.a
return s.k(new A.zk(s,this.b))},
$S:0}
A.zk.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
p.f=!1
s=2
return A.h(p.ak(new A.a8(p.c.a,B.i,q.b)),$async$$0)
case 2:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.zl.prototype={
$2(a,b){var s,r,q=this.a,p=q.h(0,a),o=p.a,n=p.b,m=p.c,l=q.h(0,b),k=l.a,j=l.b,i=l.c
if(k>o)return A.c([new A.C(o+210,n+m/2),new A.C(k,j+i/2)],t.fU)
if(k<o)return A.c([new A.C(o,n+m/2),new A.C(k+210,j+i/2)],t.fU)
q=o+210
s=m/2
r=i/2
return A.c([new A.C(q,n+s),new A.C(q+30,(n+j+s+r)/2),new A.C(k+210,j+r)],t.fU)},
$S:130}
A.zo.prototype={
$2(a,b){A.I(a)
A.I(b)
return a>b?a:b},
$S:26}
A.zp.prototype={
$2(a,b){A.aN(a)
A.aN(b)
return a>b?a:b},
$S:49}
A.zF.prototype={
$1(a){return t.P.a(a).h(0,"logic")!=null},
$S:2}
A.zJ.prototype={
$1(a){return J.j(t.P.a(a).h(0,"state"),"kept")},
$S:2}
A.zI.prototype={
$2(a,b){var s,r
t.P.a(a)
t.kd.a(b)
s=A.G(a.h(0,"columns"))
r=A.D(s)
return new A.y(s,r.i("A(1)").a(b),r.i("y<1>")).gl(0)},
$S:132}
A.zG.prototype={
$0(){var s=this.a
return s.k(new A.zE(s))},
$S:0}
A.zE.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o,n,m
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.a
o=p
n=A
m=J
s=2
return A.h(p.S("verify",A.e(["store",p.c.a],t.N,t.z)),$async$$0)
case 2:o.ev=n.n(m.a1(b,"text"))
p.I()
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.zH.prototype={
$0(){var s=this.a
return s.k(new A.zD(s,this.b))},
$S:0}
A.zD.prototype={
$0(){return A.h9(this.a,A.n(B.b.ga2(A.G(B.b.gC(this.b).h(0,"members"))).h(0,"sheet")))},
$S:1}
A.zL.prototype={
$1(a){return A.G(t.P.a(a).h(0,"columns"))},
$S:133}
A.zM.prototype={
$1(a){return t.P.a(a).h(0,"logic")!=null},
$S:2}
A.zN.prototype={
$1(a){return J.j(t.P.a(a).h(0,"state"),"kept")},
$S:2}
A.zO.prototype={
$2(a,b){var s=t.jA
s.a(a)
return s.a(b).b-a.b},
$S:134}
A.zP.prototype={
$1(a){t.jA.a(a)
return""+a.b+" \xd7 "+a.a},
$S:135}
A.zQ.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"state"),"kept")},
$S:2}
A.zB.prototype={
$0(){var s=this.a
return s.k(new A.zA(s,this.b))},
$S:0}
A.zA.prototype={
$0(){return A.ha(this.a,this.b)},
$S:1}
A.zC.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=this,b="logic",a=null,a0="^\\s*=?\\s*\\(?pl\\.",a1="pl.col(",a2=c.a,a3=A.a5(a2.h(0,b)),a4=A.G(c.b.h(0,"differs")),a5=A.D(a4),a6=A.T(new A.y(a4,a5.i("A(1)").a(new A.zy(a2)),a5.i("y<1>")),t.P),a7=A.G(a2.h(0,"exceptions"))
a4=a3==null
if(!a4){a5=A.q(a0,!0,!1,!1)
s="= "+(a5.b.test(a3)||B.a.q(a3,a1)?a3:A.aZ(a3,c.c.ga7(),!0,!0))}else s=""
a5=t.T
r=A.c([new A.k(A.n(a2.h(0,"name")),B.c,a,a)],a5)
if(a2.h(0,"cell")!=null)r.push(new A.k(A.a(a2.h(0,"cell")),B.h,a,a))
q=a2.h(0,"dtype")
q=A.a(q==null?"":q)
p=A.c([],a5)
if(c.d&&J.j(a2.h(0,"name"),"sheet"))p.push(new A.k(s,B.U,a,a))
else p.push(new A.as(a,a,a,!1,a,a,s,new A.zz(s,c.c,c.e,a2),"Daten",a,!0,!0,!1))
if(a6!=null){o=A.c([],t.s)
for(n=A.aQ(t.j.a(a6.h(0,b)),0,t.z),m=J.Y(n.a),l=n.b,n=new A.a6(m,l,A.z(n).i("a6<1>")),k=c.f,j=c.c;n.m();){i=n.c
i=i>=0?new A.C(l+i,m.gp()):A.X(A.af())
h=i.a
g=i.b
if(!(h>=0&&h<k.length))return A.i(k,h)
i=A.a(k[h].h(0,"sheet"))
if(g!=null){f=A.a(g)
e=A.q(a0,!0,!1,!1)
d="= "+(e.b.test(f)||B.a.q(f,a1)?A.a(g):A.aZ(A.a(g),j.ga7(),!0,!0))
f=d}else f="Daten"
o.push(i+": "+f)}p.push(new A.k("nicht in jedem Blatt gleich: "+B.b.B(o," \xb7 "),B.p,a,a))}r=A.c([new A.M(B.y,r,a),new A.k(q,B.c,a,a),new A.M(B.T,p,a)],a5)
if(a4)r.push(B.eh)
else if(J.j(a2.h(0,"state"),"kept")){a4=c.c.y
a4=J.j(a4==null?a:a4.h(0,"pending"),!0)?B.Q:B.h
r.push(new A.k("rechnet \xfcber die Excel-Mappe",a4,A.cj(a2.h(0,"why")),a))}else r.push(B.aQ)
a4=A.c([],a5)
a2=t.g.a(a2.h(0,"reads"))
a2=J.Y(a2==null?B.l:a2)
q=c.c
while(a2.m())a4.push(A.FJ(q,A.a(a2.gp()),a))
r.push(new A.M(B.y,a4,a))
a2=A.c([],a5)
for(a4=A.ah(a7,0,A.aF(8,"count",t.S),A.D(a7).c),a5=a4.$ti,a4=new A.S(a4,a4.gl(0),a5.i("S<Q.E>")),a5=a5.i("Q.E");a4.m();){p=a4.d
if(p==null)p=a5.a(p)
o=A.I(p.h(0,"row"))
if(p.h(0,b)!=null){p=p.h(0,b)
n=A.a(p)
m=A.q(a0,!0,!1,!1)
p="= "+(m.b.test(n)||B.a.q(n,a1)?A.a(p):A.aZ(A.a(p),q.ga7(),!0,!0))}else p="fester Wert"
a2.push(new A.k("Zeile "+(o+1)+": "+p,B.c,a,a))}a4=a7.length
if(a4>8)a2.push(new A.k("\u2026 und "+(a4-8)+" weitere",B.c,a,a))
r.push(new A.M(B.T,a2,a))
return new A.aV(r,!1)},
$S:23}
A.zy.prototype={
$1(a){return J.j(t.P.a(a).h(0,"column"),this.a.h(0,"name"))},
$S:2}
A.zz.prototype={
$1(a){var s,r=this
if(a===r.a)s=null
else{s=r.b
s=s.k(new A.zx(s,r.c,r.d,a))}return s},
$S:4}
A.zx.prototype={
$0(){var s=this
return A.c0(s.a,s.b,A.n(s.c.h(0,"name")),s.d)},
$S:1}
A.zK.prototype={
$1(a){t.P.a(a)
return"\xbb"+this.a+"\xab hei\xdft jetzt \xbb"+this.b+"\xab."},
$S:3}
A.zw.prototype={
$1(a){return"Blatt \xbb"+this.a+"\xab angelegt: "+J.bC(t.j.a(t.P.a(a).h(0,"regions")),", ")+"."},
$S:3}
A.zX.prototype={
$0(){var s=this.a
return s.k(new A.zW(s))},
$S:0}
A.zW.prototype={
$0(){return A.hh(this.a,!1)},
$S:1}
A.A4.prototype={
$2(a,b){var s=this.a,r=A.D(s)
return new A.y(s,r.i("A(1)").a(new A.A5(a,b)),r.i("y<1>")).gl(0)},
$S:136}
A.A5.prototype={
$1(a){return J.j(t.P.a(a).h(0,this.a),this.b)},
$S:2}
A.zY.prototype={
$1(a){return J.j(t.P.a(a).h(0,"region"),this.a.c.c)},
$S:2}
A.zZ.prototype={
$1(a){t.P.a(a)
return A.a(a.h(0,"region"))+"/"+A.a(a.h(0,"name"))===this.a},
$S:2}
A.A_.prototype={
$0(){var s=this.a
return s.k(new A.zV(s,this.b))},
$S:0}
A.zV.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o,n
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:o=q.a
n=o
s=2
return A.h(o.S("check_port",A.e(["store",o.c.a],t.N,t.z)),$async$$0)
case 2:n.sb6(b)
p=q.b
o.ac("Gepr\xfcft: "+(J.j(p.$2("state","differs"),0)?"keine Abweichung":A.a(p.$2("state","differs"))+" weichen ab")+".")
o.I()
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.A0.prototype={
$0(){var s=this.b
return this.a.b.aT(A.e(["file",s.h(0,"folder"),"url",s.h(0,"url")],t.N,t.z))},
$S:0}
A.A1.prototype={
$0(){var s=this.a
return s.k(new A.zU(s))},
$S:0}
A.zU.prototype={
$0(){return A.hh(this.a,!0)},
$S:1}
A.A2.prototype={
$0(){var s=this.a
s.bx=!s.bx
s.I()},
$S:0}
A.A3.prototype={
$0(){var s=this.a,r=this.b
s.ew=A.a(r.h(0,"region"))+"/"+A.a(r.h(0,"name"))
s.I()},
$S:0}
A.Ad.prototype={
$1(a){t.P.a(a)
return this.a},
$S:3}
A.A9.prototype={
hQ(a,b){var s=0,r=A.w(t.H),q=this,p
var $async$$2=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:p=q.a
p.rx=null
s=2
return A.h(A.jP(p,a,b),$async$$2)
case 2:return A.u(null,r)}})
return A.v($async$$2,r)},
$2(a,b){return this.hQ(t.p.a(a),b)},
$S:137}
A.Aa.prototype={
$0(){var s=this.b
return s.k(new A.A8(this.a,s))},
$S:0}
A.A8.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=q.b
p.rx=q.a.b
s=2
return A.h(A.hi(p),$async$$0)
case 2:p.I()
return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.Ab.prototype={
$0(){var s=this
return s.b.k(new A.A7(s.a,s.c,s.d))},
$S:0}
A.A7.prototype={
$0(){var s,r=this.c,q=this.a,p=A.D(r).c,o=A.R(A.ah(r,0,A.aF(q.b-1,"count",t.S),p),t.P)
o.push(q.a)
s=q.b-1
if(!(s>=0&&s<r.length))return A.i(r,s)
o.push(r[s])
B.b.u(o,A.ah(r,q.b+1,null,p))
return this.b.$2(o,"Schritt "+(q.b+1)+" eine Stelle nach oben.")},
$S:1}
A.Ac.prototype={
$0(){var s=this
return s.b.k(new A.A6(s.a,s.c,s.d))},
$S:0}
A.A6.prototype={
$0(){var s=this.c,r=this.a,q=A.D(s).c,p=A.R(A.ah(s,0,A.aF(r.b,"count",t.S),q),t.P)
B.b.u(p,A.ah(s,r.b+1,null,q))
return this.b.$2(p,"Schritt \xbb"+A.EC(r.a)+"\xab entfernt.")},
$S:1}
A.Aq.prototype={
hR(a,b){var s=0,r=A.w(t.H),q=this,p,o,n,m,l
var $async$$2=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:l=q.a
l.rx=null
p=q.b
o=q.c+1
n=A.D(p).c
m=A.R(A.ah(p,0,A.aF(o,"count",t.S),n),t.P)
m.push(a)
B.b.u(m,A.ah(p,o,null,n))
s=2
return A.h(A.jP(l,m,b),$async$$2)
case 2:return A.u(null,r)}})
return A.v($async$$2,r)},
$2(a,b){return this.hR(t.P.a(a),b)},
$S:33}
A.Ar.prototype={
$2(a,b){var s=0,r=A.w(t.u),q,p=this,o,n
var $async$$2=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:s=3
return A.h(p.a.b.a_(a,b),$async$$2)
case 3:o=d
n=o==null?null:J.dg(o)
q=n==null||n.length===0?null:n
s=1
break
case 1:return A.u(q,r)}})
return A.v($async$$2,r)},
$1(a){return this.$2(a,"")},
$S:138}
A.AF.prototype={
$1(a){var s,r,q,p,o=A.c([],t.s)
for(s=a.split(","),r=s.length,q=0;q<r;++q){p=B.a.v(s[q])
if(p.length!==0)o.push(p)}return o},
$S:50}
A.As.prototype={
$0(){var s=this
return s.a.k(new A.Ah(s.b,s.c,s.d))},
$S:0}
A.Ah.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.$1("Zeilen behalten, f\xfcr die gilt (z. B. \xbbmenge > 2 und region = Nord\xab oder pl.\u2026):"),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.h(q.b.$2(A.e(["op","filter","when",B.a.E(p,"pl.")?p:A.GK(p,q.c),"text",p],t.N,t.z),"Gefiltert: "+p+"."),$async$$0)
case 5:case 4:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.At.prototype={
$0(){return this.a.k(new A.Ap(this.b,this.c))},
$S:0}
A.Ap.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o,n
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.$1('Neue Spalte: Name = Ausdruck von Polars (z. B. netto = pl.col("betrag") / 1.19):'),$async$$0)
case 2:p=b
o=p==null
n=o?null:B.a.au(p,"=")
if(n==null)n=-1
s=!o&&n>0?3:4
break
case 3:o=B.a.v(B.a.A(p,0,n))
s=5
return A.h(q.b.$2(A.e(["op","add","name",o,"expr",B.a.v(B.a.N(p,n+1))],t.N,t.z),"Spalte "+o+" hinzugef\xfcgt."),$async$$0)
case 5:case 4:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.Au.prototype={
$0(){var s=this
return s.a.k(new A.Ao(s.b,s.c,s.d,s.e))},
$S:0}
A.Ao.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.$2("Diese Spalten behalten (mit Komma getrennt):",B.b.B(q.b,", ")),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.h(q.c.$2(A.e(["op","select","columns",q.d.$1(p)],t.N,t.z),"Spalten gew\xe4hlt: "+p+"."),$async$$0)
case 5:case 4:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.Ax.prototype={
$0(){var s=this
return s.a.k(new A.An(s.b,s.c,s.d))},
$S:0}
A.An.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.$1("Diese Spalten entfernen (mit Komma getrennt):"),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.h(q.b.$2(A.e(["op","drop","columns",q.c.$1(p)],t.N,t.z),"Spalten entfernt: "+p+"."),$async$$0)
case 5:case 4:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.Ay.prototype={
$0(){var s=this
return s.a.k(new A.Am(s.b,s.c,s.d))},
$S:0}
A.Am.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k,j,i
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:s=3
return A.h(p.a.$1("Umbenennen: alt = neu (mehrere mit Komma):"),$async$$0)
case 3:i=b
if(i==null){s=1
break}o=t.N
n=A.r(o,o)
for(m=p.b.$1(i),l=m.length,k=0;k<m.length;m.length===l||(0,A.o)(m),++k){j=m[k]
if(B.a.q(j,"="))n.j(0,B.a.v(B.b.gC(j.split("="))),B.a.v(B.b.ga2(j.split("="))))}s=n.a!==0?4:5
break
case 4:s=6
return A.h(p.c.$2(A.e(["op","rename","columns",n],o,t.z),"Umbenannt: "+i+"."),$async$$0)
case 6:case 5:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.Az.prototype={
$0(){return this.a.k(new A.Al(this.b,this.c))},
$S:0}
A.Al.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:s=3
return A.h(p.a.$1("Sortieren nach (Spalte, \xbbabsteigend\xab dahinter f\xfcr gro\xdf nach klein):"),$async$$0)
case 3:m=b
if(m==null){s=1
break}o=B.a.aG(m.toLowerCase(),"absteigend")
n=t.N
s=4
return A.h(p.b.$2(A.e(["op","sort","by",A.c([A.e(["column",B.a.v(B.a.W(m,A.q("\\s*absteigend$",!1,!1,!1),"")),"desc",o],n,t.K)],t.ic)],n,t.z),"Sortiert: "+m+"."),$async$$0)
case 4:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.AA.prototype={
$0(){var s=this
return s.a.k(new A.Ak(s.b,s.c,s.d))},
$S:0}
A.Ak.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.$1("Gruppieren nach (Spalten mit Komma); dazu je Gruppe die Anzahl:"),$async$$0)
case 2:o=b
s=o!=null?3:4
break
case 3:p=t.N
s=5
return A.h(q.b.$2(A.e(["op","group","by",q.c.$1(o),"values",A.c([A.e(["name","Anzahl","how","count"],p,p)],t.r)],p,t.z),"Gruppiert nach "+o+"."),$async$$0)
case 5:case 4:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.AB.prototype={
$0(){var s=this,r=s.a
return r.k(new A.Aj(s.b,r,s.c,s.d))},
$S:0}
A.Aj.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:g=p.a
f=[]
for(o=p.b,n=o.ga4(),m=n.length,l=0;l<n.length;n.length===m||(0,A.o)(n),++l){k=n[l]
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
g.push(B.a.q(h,"=")?A.c([B.a.v(B.b.gC(h.split("="))),B.a.v(B.b.ga2(h.split("=")))],n):A.c([h,h],n))}s=g.length!==0?5:6
break
case 5:s=7
return A.h(p.d.$2(A.e(["op","join","table",j,"on",g],t.N,t.z),"Verbunden mit "+j+"."),$async$$0)
case 7:case 6:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.AC.prototype={
$1(a){var s=t.P,r=s.a(a).h(0,"name")
s=A.T(this.a,s)
return J.j(r,s==null?null:J.a1(s,"table"))},
$S:2}
A.AD.prototype={
$0(){return this.a.k(new A.Ai(this.b,this.c))},
$S:0}
A.Ai.prototype={
$0(){var s=this.b
return this.a.$2(A.e(["op","join","relation",s.h(0,"name")],t.N,t.z),"Verbunden mit "+A.a(s.h(0,"table"))+" \xfcber "+A.a(s.h(0,"name"))+".")},
$S:1}
A.AE.prototype={
$0(){var s=this
return s.a.k(new A.Ag(s.b,s.c,s.d))},
$S:0}
A.Ag.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.$1("Zeilen welcher Tabellen anf\xfcgen? (mit Komma getrennt)"),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.h(q.b.$2(A.e(["op","concat","tables",q.c.$1(p)],t.N,t.z),"Angef\xfcgt: "+p+"."),$async$$0)
case 5:case 4:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.Av.prototype={
$0(){return this.a.k(new A.Af(this.b,this.c))},
$S:0}
A.Af.prototype={
$0(){var s=0,r=A.w(t.H),q=this,p,o
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:s=2
return A.h(q.a.$2("Wie viele Zeilen behalten?","10"),$async$$0)
case 2:p=b
o=A.em(p==null?"":p,null)
s=o!=null&&o>0?3:4
break
case 3:s=5
return A.h(q.b.$2(A.e(["op","head","n",o],t.N,t.z),"Erste "+A.a(o)+" Zeilen."),$async$$0)
case 5:case 4:return A.u(null,r)}})
return A.v($async$$0,r)},
$S:1}
A.Aw.prototype={
$0(){return this.a.k(new A.Ae(this.b))},
$S:0}
A.Ae.prototype={
$0(){return this.a.$2(A.e(["op","unique"],t.N,t.z),"Doppelte Zeilen entfernt.")},
$S:1}
A.Df.prototype={
$1(a){var s=this.a,r=A.D(s)
return A.T(new A.y(s,r.i("A(1)").a(new A.Dg(a)),r.i("y<1>")),t.P)},
$S:40}
A.Dg.prototype={
$1(a){return J.j(t.P.a(a).h(0,"op"),this.a)},
$S:2}
A.Dv.prototype={
$1(a){var s,r,q,p,o=A.c([],t.s)
t.g.a(a)
s=J.Y(a==null?B.t:a)
r=t.f
while(s.m()){q=s.gp()
if(r.b(q)){p=q.h(0,"column")
p=A.a(p==null?q.h(0,"name"):p)}else p=A.a(q)
o.push(p)}return B.b.B(o,", ")},
$S:13}
A.BB.prototype={
$1(a){return t.q.a(a).f.length!==0},
$S:39}
A.Cc.prototype={
$1(a){return t.O.a(a).a===this.a.a.b},
$S:36}
A.Ce.prototype={
$2(a,b){var s=null,r=this.a.a.r.$2(a,b)
return new A.b8(r.a,r.b,r.c,s,r.e,r.f,s,s,s)},
$S:32}
A.Cd.prototype={
$2(a,b){var s,r,q
A.I(a)
A.I(b)
s=A.c([],t.h)
for(r=J.Y(this.a.a.d.$2(a,b));r.m();){q=A.k1(r.gp())
if(q!=null)s.push(q)}return s},
$S:44}
A.AZ.prototype={
$1(a){var s
t.P.a(a)
s=t.j
return J.bC(s.a(a.h(0,"columns")),", ")+" \u2192 "+A.a(a.h(0,"table"))+"["+J.bC(s.a(a.h(0,"to")),", ")+"]"},
$S:3}
A.AV.prototype={
$1(a){var s,r,q,p,o=A.c([],t.s)
for(s=a.split(","),r=s.length,q=0;q<r;++q){p=B.a.v(s[q])
if(p.length!==0)o.push(p)}s=this.a
s.k(new A.AT(s,this.b,o))},
$S:4}
A.AT.prototype={
$0(){var s=this.b,r=this.c
return this.a.G("set_key",A.e(["region",s,"columns",r],t.N,t.z),new A.AP(r,s))},
$S:6}
A.AP.prototype={
$1(a){var s,r
t.P.a(a)
s=this.a
r=this.b
return s.length===0?"Tabelle "+r+" ohne Schl\xfcssel.":"Schl\xfcssel von "+r+": "+B.b.B(s,", ")+"."},
$S:3}
A.AW.prototype={
$0(){var s=this.a
return s.k(new A.AS(s,this.b,this.c))},
$S:0}
A.AS.prototype={
$0(){var s=this.c
return this.a.G("drop_relation",A.e(["region",this.b,"name",s.h(0,"name")],t.N,t.z),new A.AO(s))},
$S:6}
A.AO.prototype={
$1(a){t.P.a(a)
return"Beziehung "+A.a(this.a.h(0,"name"))+" entfernt."},
$S:3}
A.AX.prototype={
$0(){var s=this.a
return s.k(new A.AR(s,this.b))},
$S:0}
A.AR.prototype={
$0(){var s=0,r=A.w(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f,e
var $async$$0=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:i=p.a
h=i.b
g=p.b
s=3
return A.h(h.aD("Neue Beziehung: welche Spalte(n) von "+g+"?"),$async$$0)
case 3:f=b
e=f==null?null:J.dg(f)
if(e==null||e.length===0){s=1
break}f=[]
for(o=i.ga4(),n=o.length,m=0;m<o.length;o.length===n||(0,A.o)(o),++m){l=o[m]
if(!J.j(l.h(0,"name"),g)&&J.j(l.h(0,"kind"),"table"))f.push(l.h(0,"name"))}s=4
return A.h(h.aD("Zu welcher Tabelle? ("+B.b.B(f,", ")+")"),$async$$0)
case 4:f=b
k=f==null?null:J.dg(f)
if(k==null||k.length===0){s=1
break}s=5
return A.h(h.aD("Welche Spalte(n) von "+k+"? (leer: ihr Schl\xfcssel)"),$async$$0)
case 5:h=b
j=h==null?null:J.dg(h)
if(j==null)j=""
h=new A.AU()
f=t.N
o=A.r(f,t.K)
o.j(0,"columns",h.$1(e))
o.j(0,"table",k)
if(j.length!==0)o.j(0,"to",h.$1(j))
s=6
return A.h(i.G("set_relation",A.e(["region",g,"relation",o],f,t.z),new A.AN(g,k)),$async$$0)
case 6:case 1:return A.u(q,r)}})
return A.v($async$$0,r)},
$S:1}
A.AU.prototype={
$1(a){var s,r,q,p,o=A.c([],t.s)
for(s=a.split(","),r=s.length,q=0;q<r;++q){p=B.a.v(s[q])
if(p.length!==0)o.push(p)}return o},
$S:50}
A.AN.prototype={
$1(a){t.P.a(a)
return"Beziehung von "+this.a+" zu "+this.b+" angelegt."},
$S:3}
A.AY.prototype={
$0(){var s=this.a
return s.k(new A.AQ(s,this.b,this.c))},
$S:0}
A.AQ.prototype={
$0(){var s=this.c
return this.a.G("set_relation",A.e(["region",this.b,"relation",s],t.N,t.z),new A.AM(s))},
$S:6}
A.AM.prototype={
$1(a){t.P.a(a)
return"Beziehung "+A.a(this.a.h(0,"name"))+" angelegt."},
$S:3}
A.AJ.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.h(0,"table"))},
$S:2}
A.AK.prototype={
$0(){var s=this,r=s.a
return r.k(new A.AI(r,s.b,s.c,s.d))},
$S:0}
A.AI.prototype={
$0(){var s=this,r="name",q=s.c,p=s.d
return s.a.G("lookup_column",A.e(["region",s.b.h(0,r),"relation",q.h(0,r),"column",p.h(0,r)],t.N,t.z),new A.AH(p,q))},
$S:6}
A.AH.prototype={
$1(a){t.P.a(a)
return"Spalte "+A.a(this.a.h(0,"name"))+" aus "+A.a(this.b.h(0,"table"))+" geholt."},
$S:3}
A.du.prototype={
n(a){return this.a},
$iaP:1}
A.e0.prototype={
geX(){return null},
ghs(){return null}}
A.ih.prototype={
$2(a,b){return this.hI(A.n(a),t.P.a(b))},
$1(a){return this.$2(a,B.D)},
hI(a,b){var s=0,r=A.w(t.P),q,p=this,o,n,m
var $async$$2=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:s=3
return A.h(p.c.cb("POST",p.a.b7("api/"+p.b+"/"+a),null,B.q.bi(b,null),null),$async$$2)
case 3:o=d
n=B.q.bh(B.u.cl(o.w),null)
m=o.b
if(m!==200)throw A.l(A.DL(t.f.b(n)?A.a(n.h(0,"error")):"HTTP "+m))
q=t.P.a(n)
s=1
break
case 1:return A.u(q,r)}})
return A.v($async$$2,r)},
geX(){return new A.mH(this)}}
A.mH.prototype={
$2(a,b){return this.hJ(a,t.L.a(b))},
hJ(a,b){var s=0,r=A.w(t.H),q=this,p,o
var $async$$2=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.h(p.c.cb("PUT",p.a.b7("files/"+p.b+"/"+A.Eg(2,a,B.u,!1)),null,b,null),$async$$2)
case 2:o=d
if(o.b!==200)throw A.l(A.DL(A.M3(A.KH(o.e)).cl(o.w)))
return A.u(null,r)}})
return A.v($async$$2,r)},
$S:51}
A.hZ.prototype={}
A.f5.prototype={}
A.dk.prototype={}
A.Dx.prototype={
$1(a){return A.aN(a)*this.a},
$S:52}
A.Dy.prototype={
$1(a){return A.aN(a)>=this.a},
$S:53}
A.Du.prototype={
$1(a){return isFinite(A.aN(a))},
$S:53}
A.Cy.prototype={
$1(a){var s=this.a,r=this.b
return s.a-(a-B.b.gC(r))/(B.b.ga2(r)-B.b.gC(r))*(s.a-s.b)},
$S:52}
A.Cx.prototype={
$1(a){return a.length>14?B.a.A(a,0,13)+"\u2026":a},
$S:9}
A.Cz.prototype={
$1(a){var s=t.gL
return new A.U(B.bP,s.a(new A.CA(s.a(a))),t.gQ).dt(0)},
$S:143}
A.CA.prototype={
$1(a){var s
A.n(a)
s=this.a
return".xc-f-"+a+"{fill:"+A.a(s.$1(a))+"}.xc-s-"+a+"{stroke:"+A.a(s.$1(a))+"}"},
$S:9}
A.CB.prototype={
$1(a){var s=B.a1.h(0,a)
s.toString
return s},
$S:9}
A.CC.prototype={
$1(a){var s=B.a2.h(0,a)
s.toString
return s},
$S:9}
A.CD.prototype={
$1(a){return"var(--"+a+")"},
$S:9}
A.CE.prototype={
$1(a){var s=B.a2.h(0,a)
s.toString
return s},
$S:9}
A.CF.prototype={
$1(a){var s=B.a1.h(0,a)
s.toString
return s},
$S:9}
A.CG.prototype={
$1(a){t.aL.a(a)
return B.f.an(a.a,1)+","+B.f.an(a.b,1)},
$S:54}
A.i_.prototype={
eT(a,b){var s,r
t.P.a(b)
s=++this.f
r=new A.Z($.W,t.dL)
this.r.j(0,s,new A.aH(r,t.du))
this.a.$1(A.e(["jsonrpc","2.0","id",s,"method",a,"params",b],t.N,t.z))
return r},
hr(a,b){return this.a.$1(A.e(["jsonrpc","2.0","method",a,"params",t.P.a(b)],t.N,t.z))},
kt(a){return this.hr(a,B.D)},
da(){var s=0,r=A.w(t.H),q=this,p,o,n,m
var $async$da=A.x(function(a,b){if(a===1)return A.t(b,r)
for(;;)switch(s){case 0:p=t.N
o=t.z
m=t.Y
s=2
return A.h(q.eT("ui/initialize",A.e(["protocolVersion","2026-01-26","appInfo",A.e(["name","excelinator","version","0.1.0"],p,p),"appCapabilities",A.e(["availableDisplayModes",A.c(["inline","fullscreen"],t.s)],p,t.a)],p,o)),$async$da)
case 2:n=m.a(b.h(0,"hostContext"))
n=n==null?null:n.H(0,p,o)
q.b=n==null?A.r(p,o):n
q.kt("ui/notifications/initialized")
return A.u(null,r)}})
return A.v($async$da,r)},
$2(a,b){return this.hH(A.n(a),t.P.a(b))},
$1(a){return this.$2(a,B.D)},
hH(a,b){var s=0,r=A.w(t.P),q,p=this,o,n,m,l,k,j
var $async$$2=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:k=t.N
s=3
return A.h(p.eT("tools/call",A.e(["name","app_call","arguments",A.e(["op",a,"args",b],k,t.K)],k,t.z)),$async$$2)
case 3:j=d
k=A.c([],t.s)
o=t.g.a(j.h(0,"content"))
o=J.Y(o==null?B.l:o)
n=t.f
while(o.m()){m=n.a(o.gp()).h(0,"text")
k.push(A.a(m==null?"":m))}l=B.b.dt(k)
if(J.j(j.h(0,"isError"),!0))throw A.l(A.DL(l))
q=t.P.a(B.q.bh(l,null))
s=1
break
case 1:return A.u(q,r)}})
return A.v($async$$2,r)},
skx(a){this.c=t.aT.a(a)},
skw(a){this.d=t.Z.a(a)},
skz(a){this.e=t.Z.a(a)},
bq(a){return this.a.$1(a)}}
A.br.prototype={
b1(){return"GridKey."+this.b}}
A.mk.prototype={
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
return new A.cf([p,s,o,q>r?q:r])},
hW(a,b){var s=this,r=s.a
a=B.e.aq(a,0,r>0?r-1:0)
if(a===s.f&&b===s.r)return
s.f=a
s.r=b
s.e.$0()},
kj(a,b,c){var s,r,q,p,o=this,n=o.w,m=n.a,l=n.b,k=o.r,j=k>2?k-1:1
k=o.a-1
s=k-o.c
r=o.b-1-o.d
A:{if(B.ap===a){m=b?0:m-1
break A}if(B.aq===a||B.a9===a){m=b?s:m+1
break A}if(B.ar===a){l=b?0:l-1
break A}if(B.as===a||B.Y===a){l=b?r:l+1
break A}if(B.at===a){m-=j
break A}if(B.au===a){m+=j
break A}if(B.av===a){if(b)m=0
l=0
break A}if(B.aw===a){if(b)m=s
l=r}}k=B.e.aq(m,0,k)
q=B.e.aq(l,0,o.b-1)
p=c&&a!==B.Y&&a!==B.a9
o.fH(new A.C(k,q),p)},
fH(a,b){var s,r,q,p=this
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
A.CK.prototype={
$1(a){return":root{"+t.je.a(a).gae().aW(0,new A.CL(),t.N).B(0,";")+"}"},
$S:145}
A.CL.prototype={
$1(a){t.gc.a(a)
return"--"+a.a+":"+a.b},
$S:43}
A.iS.prototype={}
A.dw.prototype={}
A.ag.prototype={}
A.c6.prototype={
b1(){return"Lay."+this.b}}
A.M.prototype={}
A.aJ.prototype={
b1(){return"Tone."+this.b}}
A.k.prototype={}
A.ee.prototype={}
A.ff.prototype={}
A.bO.prototype={
b1(){return"ChartKind."+this.b}}
A.e3.prototype={}
A.f9.prototype={}
A.i7.prototype={}
A.fa.prototype={}
A.f.prototype={}
A.dA.prototype={
gjN(){var s=this.a,r=A.D(s),q=t.ge
r=A.T(new A.y(s,r.i("A(1)").a(new A.ng(this)),r.i("y<1>")),q)
return r==null?A.T(s,q):r},
gjC(){var s,r,q,p,o,n,m=A.c([],t.T)
for(s=this.a,r=s.length,q=0;q<s.length;s.length===r||(0,A.o)(s),++q)for(p=s[q].b,o=p.length,n=0;n<p.length;p.length===o||(0,A.o)(p),++n)B.b.u(m,p[n].b)
return m}}
A.ng.prototype={
$1(a){return t.ge.a(a).a===this.a.b},
$S:55}
A.aR.prototype={}
A.ai.prototype={}
A.as.prototype={}
A.cC.prototype={}
A.bG.prototype={}
A.bd.prototype={}
A.aV.prototype={}
A.ct.prototype={
b1(){return"Ground."+this.b}}
A.dm.prototype={}
A.bQ.prototype={}
A.d2.prototype={}
A.m1.prototype={}
A.b8.prototype={}
A.fG.prototype={}
A.dB.prototype={}
A.is.prototype={}
A.Dp.prototype={
$2(a,b){t.lX.a(b)
return b.length===0?null:new A.cC(a,b)},
$S:147}
A.Dk.prototype={
$1(a){A.n(a)
return new A.av(a,a+this.a,"Spalte")},
$S:24}
A.Dl.prototype={
$1(a){return B.a.E(A.n(a),"pl.")===B.a.E(this.a,"pl.")},
$S:8}
A.Dm.prototype={
$1(a){var s
A.n(a)
s=B.a.E(a,"pl.")?"Polars":"Methode"
return new A.av(a,a+"(",s)},
$S:24}
A.Dn.prototype={
$1(a){var s
A.n(a)
s=this.a.b
if(1>=s.length)return A.i(s,1)
return a.toLowerCase()===s[1].toLowerCase()},
$S:8}
A.Do.prototype={
$1(a){var s
A.n(a)
s=this.a
s=s==null?"Spalte":"Spalte von "+s
return new A.av(a,a+"]",s)},
$S:24}
A.CH.prototype={
$1(a){return A.n(a).toLowerCase()===this.a},
$S:8}
A.CI.prototype={
$1(a){return B.a.E(A.n(a).toLowerCase(),this.a)},
$S:8}
A.Ds.prototype={
$2(a,b){A.a5(a)
A.n(b)
return a==null||b.length>a.length?b:a},
$S:149}
A.Cf.prototype={
$1(a){return B.a.bm(B.e.n(A.bH(a)),4,"0")+"-"+B.a.bm(B.e.n(A.cB(a)),2,"0")+"-"+B.a.bm(B.e.n(A.fz(a)),2,"0")},
$S:150}
A.CX.prototype={
$1(a){var s,r,q=null
if(!(a==null)){s=A.eW(a)
A:{if(s!=null){q=s===B.f.aY(s)&&Math.abs(s)<1e15?""+B.f.al(s):A.a(s)
break A}r=A.k6(a)
q=r==null?a:r
break A}}return q},
$S:57}
A.CY.prototype={
$1(a){var s,r=A.eW(a)
A:{if(r!=null){s=r===B.f.aY(r)&&Math.abs(r)<1e15?""+B.f.al(r):A.a(r)
break A}s=A.k6(a)
if(s==null)s=a
break A}return s},
$S:9}
A.Dq.prototype={
$1(a){var s=new A.bP(a)
return s.az(s,0,new A.Dr(),t.S)-1},
$S:25}
A.Dr.prototype={
$2(a,b){return A.I(a)*26+A.I(b)-64},
$S:26}
A.bF.prototype={
b1(){return"Level."+this.b}}
A.a8.prototype={
gdq(){var s=this.a,r=A.c([s],t.o)
s=s!=null
if(s)r.push(this.b.b)
if(s)r.push(this.c)
s=t.ia
return"#/"+A.fq(new A.dx(r,s),s.i("b(p.E)").a(A.LX()),s.i("p.E"),t.N).B(0,"/")},
P(a,b){if(b==null)return!1
return b instanceof A.a8&&b.a==this.a&&b.b===this.b&&b.c==this.c},
gM(a){return A.cA(this.a,this.b,this.c,B.o)},
n(a){return this.gdq()}}
A.n9.prototype={
$1(a){var s=this.a,r=s.length
if(r>a&&s[a].length!==0){if(!(a<r))return A.i(s,a)
s=s[a]}else s=null
return s},
$S:58}
A.na.prototype={
$1(a){return t.nB.a(a).b===this.a.$1(1)},
$S:59}
A.Dz.prototype={
$1(a){return t.O.a(a).a===this.a},
$S:36}
A.CV.prototype={
$1(a){var s
A.n(a)
s=this.a.b
if(1>=s.length)return A.i(s,1)
s=s[1]
s.toString
return a.toLowerCase()===B.a.v(s).toLowerCase()},
$S:8}
A.CW.prototype={
$1(a){return"("+A.n(a)+")"},
$S:9}
A.BV.prototype={
$1(a){var s=A.q("[A-Za-z0-9_.$\xc4\xd6\xdc\xe4\xf6\xfc\xdf]",!0,!1,!1)
return s.b.test(a)},
$S:8}
A.D1.prototype={
$1(a){return B.a.bm(B.e.n(a),2,"0")},
$S:27}
A.D_.prototype={
$1(a){return A.n(a)==="0"},
$S:8}
A.D0.prototype={
$1(a){return A.n(a)==="#"},
$S:8}
A.D2.prototype={
$1(a){var s,r,q,p,o,n,m=A.c([],t.s)
for(s=A.q('"([^"]*)"|([\u20ac$\xa3\xa5])',!0,!1,!1).bf(0,a),s=new A.ev(s.a,s.b,s.c),r=t.lu;s.m();){q=s.d
p=(q==null?r.a(q):q).b
o=p.length
if(1>=o)return A.i(p,1)
n=p[1]
if(n==null){if(2>=o)return A.i(p,2)
p=p[2]
p.toString}else p=n
m.push(p)}return B.a.v(B.b.dt(m))},
$S:9}
A.nE.prototype={
$1(a){var s=B.b.gC(t.a.a(a))
if(s.length===0)s="Jemand anderes"
else if(s==="Agent")s="Der Agent"
return"Nicht ge\xe4ndert: "+s+" hat inzwischen etwas ge\xe4ndert. Die Anzeige ist jetzt auf dem neuen Stand; bitte die \xc4nderung noch einmal machen."},
$S:7}
A.nF.prototype={
$1(a){var s
t.a.a(a)
if(B.b.gC(a)==="another program")s="Ein anderes Programm"
else{s=B.b.gC(a)
if(s.length===0)s="Jemand anderes"
else if(s==="Agent")s="Der Agent"}if(1>=a.length)return A.i(a,1)
return"Nicht ge\xe4ndert: "+s+" arbeitet gerade an diesen Daten (seit "+a[1]+" s). Bitte gleich noch einmal versuchen."},
$S:7}
A.nG.prototype={
$1(a){return"Nicht ge\xe4ndert: In diesen Ordner l\xe4sst sich nicht schreiben ("+B.b.gC(t.a.a(a))+")."},
$S:7}
A.nR.prototype={
$1(a){t.a.a(a)
return"Nicht ge\xe4ndert: Dieser Ordner ist in einem anderen Reiter des Browsers offen und wird dort ge\xe4ndert. Hier l\xe4sst er sich nur ansehen; \xe4ndern Sie ihn im anderen Reiter."},
$S:7}
A.nX.prototype={
$1(a){t.a.a(a)
return"Das geht nur ohne die Mappe: Welche Tabellen und Spalten es gibt, bestimmt die Mappe. In der Mappe \xe4ndern, oder \xbbOhne Mappe weiter \u2026\xab."},
$S:7}
A.nY.prototype={
$1(a){return"Es gibt keine Tabelle \xbb"+B.b.gC(t.a.a(a))+"\xab."},
$S:7}
A.nZ.prototype={
$1(a){var s
t.a.a(a)
s=B.b.gC(a)
if(1>=a.length)return A.i(a,1)
return"\xbb"+s+"\xab hat keine Spalte \xbb"+a[1]+"\xab."},
$S:7}
A.o_.prototype={
$1(a){return"Es gibt schon eine Tabelle \xbb"+B.b.gC(t.a.a(a))+"\xab."},
$S:7}
A.o0.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+"\xab kann kein Name einer Tabelle sein: Buchstaben, Ziffern und _, vorn keine Ziffer (Formeln schreiben ihn so)."},
$S:7}
A.o1.prototype={
$1(a){var s
t.a.a(a)
s=B.b.gC(a)
if(1>=a.length)return A.i(a,1)
return s+" ist nicht gebaut wie die Daten hier: "+A.IL(a[1])+". Nichts wurde ge\xe4ndert."},
$S:7}
A.o2.prototype={
$1(a){return B.b.gC(t.a.a(a))+" ist nicht als UTF-8 gespeichert: in Excel als \xbbCSV UTF-8\xab speichern."},
$S:7}
A.nH.prototype={
$1(a){return"Die Formel liest Zellen nach ihrer Adresse ("+B.b.gC(t.a.a(a))+"): Daten haben keine Zellen, nur Spalten und benannte Werte."},
$S:7}
A.nI.prototype={
$1(a){t.a.a(a)
return"Nicht ge\xe4ndert: Mit diesen Daten w\xe4re die Mappe anders gebaut (eine Tabelle stie\xdfe an das, was neben oder unter ihr steht). Die Tabelle anders lang machen oder in der Mappe Platz schaffen."},
$S:7}
A.nJ.prototype={
$1(a){return"Die Datei passt nicht zu "+B.b.gC(t.a.a(a))+": Die Werte dort sind von anderer Art (Text statt Zahl, kein Datum \u2026). Nichts wurde \xfcbernommen."},
$S:7}
A.nK.prototype={
$1(a){return"Die erste Zeile soll die Kopfzeile sein, aber "+B.b.gC(t.a.a(a))+" ist leer: dort einen Namen eintragen, oder \xbbTabelle hat \xdcberschriften\xab abw\xe4hlen."},
$S:7}
A.nL.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+"\xab steht zweimal in der Kopfzeile: Jede Spalte einer Tabelle braucht einen eigenen Namen."},
$S:7}
A.nM.prototype={
$1(a){return B.b.gC(t.a.a(a))+" hat keine Zeile mit Daten."},
$S:7}
A.nN.prototype={
$1(a){var s
t.a.a(a)
s=B.b.gC(a)
if(1>=a.length)return A.i(a,1)
return s+" \xfcberschneidet die Tabelle \xbb"+a[1]+"\xab: Tabellen \xfcberschneiden sich nicht."},
$S:7}
A.nO.prototype={
$1(a){t.a.a(a)
return"Der fr\xfchere Stand l\xe4sst sich nicht zur\xfcckholen: Ein anderes Programm hat an Ort und Stelle in die Dateien geschrieben."},
$S:7}
A.nP.prototype={
$1(a){return B.b.gC(t.a.a(a))+" darf Daten \xe4ndern, aber nicht die Datei als Ganzes: neu \xf6ffnen, ohne Mappe weiter, eine Version wiederherstellen. Das macht, wer sie verwaltet."},
$S:7}
A.nQ.prototype={
$1(a){return B.b.gC(t.a.a(a))+" darf hier nur lesen."},
$S:7}
A.nS.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+'\xab kann kein Name einer Version sein: 1 bis 60 Zeichen, ohne / \\ : * ? " < > |.'},
$S:7}
A.nT.prototype={
$1(a){return"Eine Version \xbb"+B.b.gC(t.a.a(a))+"\xab gibt es schon."},
$S:7}
A.nU.prototype={
$1(a){return"Eine Version \xbb"+B.b.gC(t.a.a(a))+"\xab gibt es nicht."},
$S:7}
A.nV.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+"\xab sind Einzelwerte, keine Zeilen: Eine PivotTable entsteht aus einer Tabelle."},
$S:7}
A.nW.prototype={
$1(a){return"Der Stand vor \xbb"+B.b.gC(t.a.a(a))+"\xab l\xe4sst sich nicht zur\xfcckholen: Ein anderes Programm hat in die Dateien geschrieben."},
$S:7}
A.nD.prototype={
$1(a){var s,r,q,p,o
A.n(a)
s=A.q('^"(.+)": the file has no column (.+)$',!0,!1,!1).Y(a)
if(s!=null){r=s.b
q=r.length
if(1>=q)return A.i(r,1)
p=r[1]
if(2>=q)return A.i(r,2)
r=r[2]
r.toString
return"f\xfcr \xbb"+A.a(p)+"\xab fehlt ihr die Spalte "+A.ED(r,A.q('"([^"]+)"',!0,!1,!1),t.jt.a(t.po.a(new A.nC())),null)}o=A.q('^"(.+)": no table',!0,!1,!1).Y(a)
if(o==null)r=a
else{r=o.b
if(1>=r.length)return A.i(r,1)
r="keine ihrer Tabellen hat die Spalten von \xbb"+A.a(r[1])+"\xab"}return r},
$S:9}
A.nC.prototype={
$1(a){return"\xbb"+A.a(a.h(0,1))+"\xab"},
$S:19}
A.dz.prototype={}
A.dy.prototype={
cZ(a){var s
this.b=a
s=this.c
if(s!=null)s.$0()
return a.d.a},
jE(a){var s,r=this.b
this.b=null
s=this.c
if(s!=null)s.$0()
if(r!=null)r.d.aR(a)},
a_(a,b){return this.cZ(new A.dz(a,b,!0,new A.aH(new A.Z($.W,t.aq),t.jk)))},
aD(a){return this.a_(a,"")},
ar(a){var s=0,r=A.w(t.y),q,p=this
var $async$ar=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:s=3
return A.h(p.cZ(new A.dz(a,"",!1,new A.aH(new A.Z($.W,t.aq),t.jk))),$async$ar)
case 3:q=c!=null
s=1
break
case 1:return A.u(q,r)}})
return A.v($async$ar,r)},
eP(){var s=new A.Z($.W,t.ln),r=new A.aH(s,t.ep),q=A.m(A.m(v.G.document).createElement("input"))
q.type="file"
q.accept=".xlsx,.xlsm,.xls,.parquet,.csv,.tsv"
q.onchange=A.bg(new A.n5(q,r))
q.addEventListener("cancel",A.bg(new A.n6(r)))
q.click()
return s},
cF(a){var s,r,q
try{s=v.G
r=A.a5(A.m(A.m(s.window).localStorage).getItem("excelinator."+a))
if(r==null)s=a==="name"?A.a5(A.m(A.m(s.window).localStorage).getItem("name")):null
else s=r
if(s==null)s=this.d.h(0,a)
return s}catch(q){s=this.d.h(0,a)
return s}},
cG(a,b){var s
this.d.j(0,a,b)
try{A.m(A.m(v.G.window).localStorage).setItem("excelinator."+a,b)}catch(s){}},
bM(a){var s=0,r=A.w(t.H)
var $async$bM=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:s=2
return A.h(A.de(A.m(A.m(A.m(A.m(v.G.window).navigator).clipboard).writeText(a)),t.X),$async$bM)
case 2:return A.u(null,r)}})
return A.v($async$bM,r)},
aT(a){var s=t.P.a(a).h(0,"url")
if(typeof s=="string")this.a.$1(s)},
sjL(a){this.c=t.Z.a(a)},
$iDO:1}
A.n5.prototype={
$1(a){var s,r
A.m(a)
s=A.L(this.a.files)
r=s==null?null:A.L(s.item(0))
if(r==null)return this.b.aR(null)
s=this.b
A.de(A.m(r.arrayBuffer()),t.eb).dG(new A.n4(s,r),s.ghd(),t.H)},
$S:5}
A.n4.prototype={
$1(a){t.eb.a(a)
return this.a.aR(new A.C(A.n(this.b.name),A.DU(a,0,null)))},
$S:61}
A.n6.prototype={
$1(a){A.m(a)
return this.a.aR(null)},
$S:5}
A.hO.prototype={
a_(a,b){return this.a.cZ(new A.dz(a,b,!0,new A.aH(new A.Z($.W,t.aq),t.jk)))},
aD(a){return this.a_(a,"")},
ar(a){return this.a.ar(a)},
eP(){return this.a.eP()},
bM(a){return this.a.bM(a)},
cF(a){return this.a.cF(a)},
cG(a,b){return this.a.cG(a,b)},
aT(a){return this.jX(t.P.a(a))},
jX(a){var s=0,r=A.w(t.H),q,p=this,o,n,m,l
var $async$aT=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:l=a.h(0,"file")
if(typeof l!="string"){s=1
break}s=3
return A.h(p.b.dA(l),$async$aT)
case 3:o=c
if(o==null){s=1
break}n=A.F6()
m=v.G
n.href=A.n(m.URL.createObjectURL(A.m(new m.Blob(A.c([o],t.aA)))))
n.download=B.b.ga2(l.split("/"))
n.click()
m.URL.revokeObjectURL(A.n(n.href))
case 1:return A.u(q,r)}})
return A.v($async$aT,r)},
$iDO:1}
A.BD.prototype={
$1(a){},
$S:4}
A.BE.prototype={
$0(){var s=this.b,r=s.c.gdq(),q=this.a
if(r===q.a||s.aU>0)return
q.a=r
s=this.c
if(A.n(s.hash)!==r)q=!(A.n(s.hash).length===0&&r==="#/")
else q=!1
if(q)s.hash=r},
$S:0}
A.BF.prototype={
$1(a){var s,r
A.m(a)
s=this.b
r=this.a
if(A.n(s.hash)===r.a)return
r.a=A.n(s.hash)
this.c.aN(A.n8(A.n(s.hash)))},
$S:11}
A.BG.prototype={
$1(a){return this.a.a9("Nicht gespeichert: Der Browser hat die \xc4nderung nicht ablegen k\xf6nnen ("+a+"). Bitte die Seite nicht schlie\xdfen und \xbbAls Excel-Datei speichern\xab nutzen.",!0)},
$S:4}
A.BH.prototype={
$1(a){var s
t.a9.a(a)
if(a==null)return this.a.cw("excelinator")
s=this.a
s.skv(new A.BC(this.b))
return s.cg(a.a,a.b)},
$S:158}
A.BC.prototype={
$1(a){var s=this.a
return s.k(s.gcc())},
$S:4}
A.BI.prototype={
$1(a){A.bf(a)},
$S:63}
A.BX.prototype={
$1(a){this.a.href=a
return a},
$S:4}
A.BY.prototype={
$0(){var s=this.b,r=s.c.gdq(),q=this.a
if(r===q.a||s.aU>0)return
q.a=r
s=this.c
if(A.n(s.hash)!==r)q=A.n(s.hash).length===0&&r==="#/"
else q=!0
if(q)return
if(B.a.E(r,A.n(s.hash))&&A.n(s.hash).length>2)A.m(A.m(v.G.window).history).replaceState(null,"",r)
else s.hash=r},
$S:0}
A.BZ.prototype={
$1(a){var s,r
A.m(a)
s=this.b
r=this.a
if(A.n(s.hash)===r.a)return
r.a=A.n(s.hash)
this.c.aN(A.n8(A.n(s.hash)))},
$S:11}
A.C_.prototype={
$1(a){var s,r
t.P.a(a)
if(typeof a.h(0,"who")=="string")return this.a.aV=A.n(a.h(0,"who"))
s=this.a
if(s.aV!=null)return null
r=this.b
return r.cZ(new A.dz("Ihr Name (er steht im Verlauf bei Ihren \xc4nderungen):","",!0,new A.aH(new A.Z($.W,t.aq),t.jk))).bV(new A.BW(r,s),t.u)},
$S:41}
A.BW.prototype={
$1(a){var s
A.a5(a)
if(a==null||B.a.v(a).length===0)return null
s=B.a.v(a)
this.a.cG("name",s)
return this.b.aV=s},
$S:57}
A.C0.prototype={
$1(a){A.bf(a)
return null},
$S:63}
A.C2.prototype={
$1(a){var s,r
t.P.a(a)
s=v.G
r=A.L(A.m(s.window).parent)
return r==null?null:r.postMessage(s.JSON.parse(B.q.bi(a,null)),"*")},
$S:31}
A.C3.prototype={
$1(a){return this.a.aw().eT("ui/open-link",A.e(["url",a],t.N,t.z))},
$S:4}
A.C4.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i=null,h="method"
A.m(a)
s=B.q.bh(A.n(v.G.JSON.stringify(a.data)),i)
if(t.f.b(s)&&J.j(s.h(0,"jsonrpc"),"2.0")){r=this.a.aw()
q=t.N
p=t.z
o=t.P.a(s.H(0,q,p))
n=t.Y
m=n.a(o.h(0,"params"))
l=m==null?i:m.H(0,q,p)
if(l==null)l=A.r(q,p)
if(o.h(0,h)==null){k=r.r.U(0,o.h(0,"id"))
j=o.h(0,"error")
if(t.d2.b(j)){if(k!=null)k.bu(new A.du(A.a(j.h(0,"message"))))}else if(k!=null){r=n.a(o.h(0,"result"))
r=r==null?i:r.H(0,q,p)
k.aR(r==null?A.r(q,p):r)}}else if(J.j(o.h(0,h),"ui/notifications/tool-input")){r=r.c
if(r!=null){o=n.a(l.h(0,"arguments"))
o=o==null?i:o.H(0,q,p)
r.$1(o==null?A.r(q,p):o)}}else if(J.j(o.h(0,h),"ui/notifications/tool-result")){r=r.e
if(r!=null)r.$0()}else if(J.j(o.h(0,h),"ui/notifications/host-context-changed")){q=A.b0(r.b,q,p)
q.u(0,l)
r.b=q
r=r.d
if(r!=null)r.$0()}else if(o.h(0,"id")!=null)r.bq(A.e(["jsonrpc","2.0","id",o.h(0,"id"),"result",A.r(q,p)],q,p))}},
$S:11}
A.C8.prototype={
$0(){var s,r,q,p,o=this.a
$.EN().textContent=A.GG(A.a5(o.aw().b.h(0,"theme")))
s=t.Y.a(o.aw().b.h(0,"containerDimensions"))
if(s==null)s=B.R
r=A.aw(s.h(0,"maxHeight"))
if(r==null)r=640
q=A.aw(s.h(0,"height"))
if(q==null)q=r<640?r:640
p=v.G
A.L(A.m(p.document).documentElement).setAttribute("style","height:"+A.a(q)+"px")
o.aw().hr("ui/notifications/size-changed",A.e(["width",A.I(A.m(p.window).innerWidth),"height",q],t.N,t.z))},
$S:0}
A.C5.prototype={
$0(){return this.a.bC()},
$S:0}
A.C6.prototype={
$1(a){var s,r
t.P.a(a)
s=A.a5(a.h(0,"store"))
r=A.T(new A.y(B.aA,t.ms.a(new A.C1(a)),t.fM),t.nB)
if(r==null)r=B.i
return this.a.aN(new A.a8(s,r,A.a5(a.h(0,"item"))))},
$S:31}
A.C1.prototype={
$1(a){return t.nB.a(a).b===this.a.h(0,"level")},
$S:59}
A.C7.prototype={
$1(a){var s
this.a.$0()
s=this.b
s.k(s.gcc())},
$S:160}
A.D5.prototype={
$1(a){return a!=null&&!J.j(a,"")},
$S:22}
A.CJ.prototype={
$1(a){A.m(a).preventDefault()
this.a.$0()},
$S:5}
A.Cv.prototype={
$1(a){var s,r
A.m(a)
s=this.a.$0()
if(J.cU(s))return
a.preventDefault()
a.stopPropagation()
r=$.eX
if(r!=null)r.$3(A.I(a.clientX),A.I(a.clientY),s)},
$S:5}
A.d4.prototype={
dc(){return new A.hr()}}
A.hr.prototype={
ct(){var s,r=this
r.dS()
B.b.t(r.a.c.dk,t.M.a(new A.Bl(r)))
r.a.d.sjL(new A.Bm(r))
$.eX=new A.Bn(r)
s=v.G
A.m(s.document).addEventListener("keydown",A.bg(new A.Bo(r)))
A.m(s.document).addEventListener("keydown",A.bg(new A.Bp()))},
jk(a){var s,r,q,p,o,n,m,l=null
t.q.a(a)
s=a.f
if(this.e===s&&a.e!=null){r=new A.Bd(this)
return new A.bE(new A.as(l,l,l,!1,l,l,s,new A.Ba(r,a),"",l,!1,!1,!1),"tabname",!0,l,r,new A.bw("name of "+s,t.mN))}r=a.x
q=r?"on":""
p=s==="+"
o=p?"add":""
n=a.z
if(n==null)n="#"
p=p?"Neue Tabelle":l
m=t.N
p=A.e(["class",q+" "+o,"href",n,"title",a.w,"role","tab","aria-selected",""+r,"aria-label",p],m,t.X)
m=A.b0(A.cT(a.r),m,t.v)
if(a.e!=null)m.j(0,"dblclick",new A.Bb(this,a))
m.u(0,A.Cu(new A.Bc(a)))
return A.H("a.tab",p,[s],m,l)},
j2(a2){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=null,a1={}
t.gE.a(a2)
a1.a=a1.b=null
s=a2.a
a1.b=s
r=a2.b
a1.a=r
q=a2.c
p=new A.B2(this)
o=v.G
n=J.ad(q)
m=t.N
l=t.X
o=A.e(["style","left:"+A.a(B.f.aq(s,0,A.I(A.m(o.window).innerWidth)-250))+"px;top:"+A.a(B.f.aq(r,0,B.e.aq(A.I(A.m(o.window).innerHeight)-30*n.gl(q)-16,0,1e5)))+"px","role","menu"],m,l)
k=[]
for(n=n.gD(q),j=t.v;n.m();){i=n.gp()
h=i.f
if(h.length===0)k.push(A.H("hr",B.a3,B.t,a0,a0))
else{g=i.x
f=g?"on":""
e=i.r==null&&i.d.length===0
d=i.w
c=g?"menuitemradio":"menuitem"
g=g?"true":a0
b=i.d
a=b.length!==0?"menu":a0
a=A.e(["class",f,"disabled",e,"title",d,"role",c,"aria-checked",g,"aria-haspopup",a,"data-id",i.a],m,l)
h=[A.H("span",A.r(m,l),[h],a0,a0)]
if(b.length!==0)h.push(A.H("small",A.r(m,l),["\u25b8"],a0,a0))
k.push(A.H("button",a,h,A.e(["click",new A.B4(a1,i,p)],m,j),a0))}}return A.H("div.menuback",A.r(m,l),[A.H("div.menu",o,k,a0,a0)],A.e(["click",new A.B5(p),"keydown",new A.B7(p),"contextmenu",new A.B6(p)],m,j),a0)},
bL(a3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=this,a0=null,a1=a.a.c.gbX(),a2=A.L(A.m(v.G.document).body)
if(a2!=null)A.ac(A.m(a2.classList).toggle("busy",a1.r))
a2=a1.f
s=t.jT
r=A.DP(a2,s)
q=t.N
p=t.X
o=A.e(["id","head"],q,p)
n=a1.a
m=A.D(n)
l=m.i("U<1,ab>")
n=A.R(new A.U(n,m.i("ab(1)").a(A.Dw()),l),l.i("Q.E"))
n=[A.H("div.title",A.r(q,p),n,a0,a0)]
k=a1.b
if(k!=null)n.push(A.dc(k))
o=A.H("header",o,n,a0,a0)
n=A.e(["id","side"],q,p)
m=[]
for(l=a1.c,j=l.length,i=0;i<l.length;l.length===j||(0,A.o)(l),++i){h=l[i]
if(h instanceof A.f)g=A.Lc(h)
else{g=h instanceof A.k
if(g&&h.b===B.h)g=A.H("p.about",A.r(q,p),[h.a],a0,a0)
else g=g&&h.b===B.k?A.H("p.about.hint",A.r(q,p),[h.a],a0,a0):A.dc(h)}m.push(g)}n=A.H("nav",n,m,a0,a0)
m=A.e(["id","main"],q,p)
l=a1.d
j=A.D(l)
l=A.R(new A.U(l,j.i("F?(1)").a(A.Dw()),j.i("U<1,F?>")),p)
j=a1.e
if(j.length!==0){g=A.e(["id","sheets","role","tablist","aria-label","Tabellen"],q,p)
f=A.D(j)
e=f.i("U<1,ab>")
j=A.R(new A.U(j,f.i("ab(1)").a(a.gjj()),e),e.i("Q.E"))
l.push(A.H("div.sheettabs",g,j,a0,a0))}n=A.H("div.body",A.r(q,p),[n,A.H("main",m,l,a0,a0)],a0,a0)
m=A.e(["id","status","role","status","aria-live","polite"],q,p)
l=r==null
j=A.e(["class",(l?a0:r.b)===!0?"error":""],q,p)
if(a1.r)l="Arbeitet \u2026"
else{l=l?a0:r.a
if(l==null)l="Bereit"}l=A.H("footer",m,[A.H("span",j,[l],a0,a0)],a0,a0)
j=A.e(["id","toasts","role","alert"],q,p)
m=[]
g=A.D(a2)
d=A.DP(new A.y(a2,g.i("A(1)").a(new A.Bf()),g.i("y<1>")),s)
if(d!=null)m.push(A.H("div.toast.error",A.r(q,p),[d.a],a0,a0))
a2=A.c([o,n,l,A.H("div",j,m,a0,a0)],t.i)
c=a.d
if(c!=null)a2.push(a.j2(c))
s=a.a.d
b=s.b
if(b!=null)a2.push(A.KN(b,s.gjD()))
return new A.dv(a2,a0)}}
A.Bl.prototype={
$0(){return this.a.ag(new A.Bk())},
$S:0}
A.Bk.prototype={
$0(){},
$S:0}
A.Bm.prototype={
$0(){return this.a.ag(new A.Bj())},
$S:0}
A.Bj.prototype={
$0(){},
$S:0}
A.Bn.prototype={
$3(a,b,c){var s
t.de.a(c)
s=this.a
if(s.d==null)s.f=A.L(A.m(v.G.document).activeElement)
s.ag(new A.Bh(s,a,b,c))
A.DN(new A.Bi(),t.H)},
$S:162}
A.Bh.prototype={
$0(){var s=this
return s.a.d=new A.av(s.b,s.c,s.d)},
$S:0}
A.Bi.prototype={
$0(){var s=A.L(A.m(v.G.document).querySelector(".menu button:not([disabled])"))
return s==null?null:s.focus()},
$S:0}
A.Bo.prototype={
$1(a){var s,r,q,p,o
A.m(a)
s=A.L(A.m(v.G.document).activeElement)
s=s==null?null:A.n(s.tagName)
r=A.ac(a.ctrlKey)||A.ac(a.metaKey)
if(s==="INPUT")s=!(r&&A.n(a.key).toLowerCase()==="s")
else s=!1
if(s)return
s=this.a.a.c
q=A.n(a.key)
p=A.ac(a.shiftKey)
o=A.LT(q,A.ac(a.altKey),r,p)
if(o!=null&&s.kK(o))a.preventDefault()},
$S:11}
A.Bp.prototype={
$1(a){var s,r,q,p,o,n
A.m(a)
if(A.n(a.key)!=="F6")return
a.preventDefault()
s=A.c([],t.kC)
for(r=v.G,q=0;q<3;++q){p=B.bU[q]
s.push(A.L(A.m(r.document).querySelector(p)))}r=t.lJ
o=A.R(new A.dx(s,r),r.i("p.E"))
if(o.length===0)return
n=B.b.bQ(o,new A.Bg())
s=A.ac(a.shiftKey)?o.length-1:1
o[B.e.ao(n+s,o.length)].focus()},
$S:11}
A.Bg.prototype={
$1(a){return A.ac(A.m(a).contains(A.L(A.m(v.G.document).activeElement)))},
$S:20}
A.Bd.prototype={
$0(){var s=this.a
return s.ag(new A.Be(s))},
$S:0}
A.Be.prototype={
$0(){return this.a.e=null},
$S:0}
A.Ba.prototype={
$1(a){this.a.$0()
this.b.e.$1(a)},
$S:4}
A.Bb.prototype={
$1(a){var s
A.m(a)
s=this.a
return s.ag(new A.B9(s,this.b))},
$S:5}
A.B9.prototype={
$0(){return this.a.e=this.b.f},
$S:0}
A.Bc.prototype={
$0(){return this.a.d},
$S:18}
A.B2.prototype={
$0(){var s=this.a
s.ag(new A.B3(s))
s=s.f
if(s!=null)s.focus()},
$S:0}
A.B3.prototype={
$0(){return this.a.d=null},
$S:0}
A.B7.prototype={
$1(a){var s,r,q,p,o,n
A.m(a)
s=A.c([],t.d)
for(r=A.m(A.m(v.G.document).querySelectorAll(".menu button:not([disabled])")),q=0;q<A.I(r.length);++q){p=A.L(r.item(q))
s.push(p==null?A.m(p):p)}o=B.b.bQ(s,new A.B8())
if(A.n(a.key)==="Escape"){a.preventDefault()
this.a.$0()}else{p=s.length
if(p!==0)n=A.n(a.key)==="ArrowDown"||A.n(a.key)==="ArrowUp"||A.n(a.key)==="Tab"
else n=!1
if(n){a.preventDefault()
if(A.n(a.key)!=="ArrowUp")p=A.n(a.key)==="Tab"&&A.ac(a.shiftKey)
else p=!0
p=p?s.length-1:1
s[B.e.ao(o+p,s.length)].focus()}else{n=!1
if(A.n(a.key)==="ArrowRight")if(o>=0){if(!(o<p))return A.i(s,o)
p=A.L(s[o].querySelector("small"))!=null}else p=n
else p=n
if(p){if(!(o>=0&&o<s.length))return A.i(s,o)
s[o].click()}}}},
$S:5}
A.B8.prototype={
$1(a){return A.m(a)===A.L(A.m(v.G.document).activeElement)},
$S:20}
A.B4.prototype={
$1(a){var s,r
A.m(a).stopPropagation()
s=this.b
r=s.d
if(r.length!==0){s=this.a
return $.eX.$3(s.b,s.a,r)}this.c.$0()
s=s.r
if(s!=null)s.$0()},
$S:5}
A.B5.prototype={
$1(a){A.m(a)
return this.a.$0()},
$S:5}
A.B6.prototype={
$1(a){A.m(a).preventDefault()
this.a.$0()},
$S:5}
A.Bf.prototype={
$1(a){return t.jT.a(a).b},
$S:164}
A.BQ.prototype={
$0(){return this.a.$1(null)},
$S:0}
A.BR.prototype={
$0(){return this.a.$1(null)},
$S:0}
A.BS.prototype={
$0(){if(this.b.c){var s=A.L(A.m(v.G.document).querySelector(".dialog input"))
if(s==null)s=A.m(s)
s=A.n(s.value)}else s=""
return this.a.$1(s)},
$S:0}
A.Cb.prototype={
$0(){},
$S:0}
A.CN.prototype={
$1(a){var s
A.m(a)
a.preventDefault()
s=A.L(a.currentTarget)
if(s==null)s=A.m(s)
A.m(s.classList).add("over")},
$S:5}
A.CO.prototype={
$1(a){var s=A.L(A.m(a).currentTarget)
if(s==null)s=A.m(s)
return A.m(s.classList).remove("over")},
$S:5}
A.CP.prototype={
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
A.CQ.prototype={
$1(a){var s,r=A.L(A.m(a).currentTarget)
if(r==null)r=A.m(r)
s=A.m(r.getBoundingClientRect())
r=$.eX
if(r!=null)r.$3(A.aN(s.left),A.aN(s.bottom),this.a.d)},
$S:5}
A.CR.prototype={
$1(a){var s,r=A.L(A.m(a).dataTransfer)
if(r==null)r=null
else{s=this.a.c
s.toString
s=r.setData("text/plain",s)
r=s}return r},
$S:5}
A.CS.prototype={
$1(a){var s,r,q=A.L(A.m(a).target)
if(q==null)q=A.m(q)
s=A.n(q.value)
r=this.a
if(r.b==null)q.value=""
r.c.$1(s)},
$S:5}
A.CT.prototype={
$0(){return A.Lu(this.a)},
$S:0}
A.BP.prototype={
$1(a){var s=A.a7(a,"&","&amp;")
s=A.a7(s,"<","&lt;")
return A.a7(s,">","&gt;")},
$S:9}
A.BO.prototype={
$1(a){t.aL.a(a)
return A.a(a.a)+","+A.a(a.b)},
$S:54}
A.Cp.prototype={
$1(a){var s,r
A.m(a)
s=A.m(A.m(v.G.document).createElement("canvas"))
s.width=1280
s.height=560
r=A.L(s.getContext("2d"))
r.toString
r.drawImage.apply(r,[this.a,0,0,1280,560])
s.toBlob(A.bg(new A.Co(this.b)),"image/png")},
$S:11}
A.Co.prototype={
$1(a){var s,r,q
A.L(a)
if(a==null)return
s=A.F6()
r=v.G
s.href=A.n(r.URL.createObjectURL(a))
q=A.q('[\\\\/:*?"<>|]',!0,!1,!1)
s.download=A.a7(this.a.b,q,"_")+".png"
s.click()
r.URL.revokeObjectURL(A.n(s.href))},
$S:165}
A.bE.prototype={
dc(){return new A.jB("f"+A.dd(new A.F()))}}
A.jB.prototype={
ct(){var s,r=this
r.dS()
r.d=r.a.f
r.h4()
if(r.a.c.e!=null){s=A.bg(new A.w4(r))
r.r=s
A.m(v.G.document).addEventListener("keydown",s)}if(r.a.e)A.DN(new A.w5(r),t.b)},
ep(a){var s=this
t.d9.a(a)
s.im(a)
if(a.c.r!==s.a.c.r)s.d=null
s.h4()},
h4(){var s=this,r=s.a.c.b
if(r==null||r.b===s.f)return
s.f=r.b
s.d=r.c
A.DN(new A.vT(s,r),t.b)},
b3(){var s=this.r
if(s!=null)A.m(v.G.document).removeEventListener("keydown",s)
this.f4()},
d1(){var s,r,q,p=A.L(A.m(v.G.document).getElementById(this.e))
if(p!=null){s=this.a.c.a
if(s!=null){r=A.n(p.value)
q=A.dU(p.selectionStart)
s.$2(r,q==null?A.n(p.value).length:q)}}},
fv(a){var s,r=this
r.d=null
s=A.L(A.m(v.G.document).getElementById(r.e))
if(s!=null){s.value=""
s.blur()}r.ag(new A.vR(r))
r.a.c.w.$1(a)},
hf(){var s,r,q,p,o=this
if(o.w)return
s=o.d
o.x=o.d=null
r=o.a
q=o.w=r.e
p=s==null
if(!p||q){r=r.c
q=p?r.r:s
r.w.$1(q)}},
cY(){var s,r,q,p=this,o=A.L(A.m(v.G.document).getElementById(p.e)),n=p.a.c.f
if(o==null||n==null)s=null
else{r=A.n(o.value)
q=A.dU(o.selectionStart)
s=n.$2(r,q==null?A.n(o.value).length:q)}if(s==null&&p.x==null)return
p.ag(new A.vS(p,s))},
fS(a){var s,r,q,p,o,n,m,l,k=this
if(k.a.c.d){s=k.x.b
if(!(a>=0&&a<s.length))return A.i(s,a)
return k.fv(s[a].a)}s=A.L(A.m(v.G.document).getElementById(k.e))
s.toString
r=k.x
r.toString
q=A.n(s.value)
p=A.dU(s.selectionStart)
if(p==null)p=A.n(s.value).length
o=r.a
n=B.a.A(q,0,o)
r=r.b
if(!(a>=0&&a<r.length))return A.i(r,a)
r=r[a].a
m=n+r+B.a.N(q,p)
l=o+r.length
k.d=m
s.value=m
s.setSelectionRange(l,l)
k.d1()
k.cY()},
bL(a1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=this,d=null,c=e.a,b=c.c,a=e.x,a0=e.e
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
n=A.r(k,l)
n.j(0,"input",new A.vY(e))
if(b.a!=null)n.u(0,A.e(["keyup",new A.vZ(e),"click",new A.w_(e)],k,l))
if(q)n.j(0,"focus",new A.w0(e))
n.j(0,"keydown",new A.w1(e,a,b))
n.j(0,"blur",new A.w2(e,b))
i=A.H("input",m,B.t,n,d)
c=a==null
if(c)h=d
else{a0=A.L(A.m(v.G.document).getElementById(a0))
h=a0==null?d:A.m(a0.getBoundingClientRect())}a0=A.c([i],t.i)
if(!c){c=h==null
s=c?d:A.aN(h.left)
if(s==null)s=0
c=c?d:A.aN(h.bottom)
if(c==null)c=0
c=A.e(["style","left:"+A.a(s)+"px;top:"+A.a(c)+"px"],k,j)
s=[]
for(r=A.aQ(a.b,0,t.O),q=J.Y(r.a),p=r.b,r=new A.a6(q,p,A.z(r).i("a6<1>"));r.m();){o={}
n=r.c
n=n>=0?new A.C(p+n,q.gp()):A.X(A.af())
o.a=null
g=n.a
o.a=g
f=n.b
s.push(A.H("div",A.e(["class",g===e.y?"on":""],k,j),[A.H("code",A.r(k,j),[f.a],d,d),A.H("small",A.r(k,j),[f.b],d,d)],A.e(["mousedown",new A.w3(o,e)],k,l),d))}a0.push(A.H("div.suggest",c,s,d,d))}return new A.dv(a0,d)}}
A.w4.prototype={
$1(a){var s
A.m(a)
if((A.ac(a.ctrlKey)||A.ac(a.metaKey))&&A.n(a.key).toLowerCase()===this.a.a.c.e){a.preventDefault()
s=A.L(A.m(v.G.document).getElementById(this.a.e))
if(s!=null){s.focus()
s.select()}}},
$S:11}
A.w5.prototype={
$0(){var s=this.a,r=A.L(A.m(v.G.document).getElementById(s.e)),q=r==null
if(!q)r.focus()
if(s.a.f==null){if(!q)r.select()}else if(!q)r.setSelectionRange(A.n(r.value).length,A.n(r.value).length)
if(s.a.f!=null)s.cY()},
$S:10}
A.vT.prototype={
$0(){var s,r=A.L(A.m(v.G.document).getElementById(this.a.e))
if(r==null)return
s=this.b
r.value=s.c
r.focus()
s=s.a
r.setSelectionRange(s,s)},
$S:10}
A.vR.prototype={
$0(){return this.a.x=null},
$S:0}
A.vS.prototype={
$0(){var s=this.a
s.x=this.b
s.y=0
s.z=!1},
$S:0}
A.vY.prototype={
$1(a){var s=this.a,r=A.L(A.m(a).target)
if(r==null)r=A.m(r)
s.d=A.n(r.value)
s.d1()
s.cY()},
$S:5}
A.vZ.prototype={
$1(a){A.m(a)
return this.a.d1()},
$S:5}
A.w_.prototype={
$1(a){A.m(a)
return this.a.d1()},
$S:5}
A.w0.prototype={
$1(a){A.m(a)
return this.a.cY()},
$S:5}
A.w1.prototype={
$1(a){var s,r,q,p,o=this
A.m(a)
s=A.n(a.key)
r=o.b
q=r!=null
if(q)p=s==="ArrowDown"||s==="ArrowUp"
else p=!1
if(p){a.preventDefault()
q=o.a
return q.ag(new A.vV(q,s,r))}r=!1
if(q)if(s!=="Tab"){if(s==="Enter")r=o.a.z||o.c.d}else r=!0
if(r){a.preventDefault()
r=o.a
return r.fS(r.y)}if(q&&s==="Escape"){a.stopPropagation()
r=o.a
return r.ag(new A.vW(r))}if(s==="Enter"){r=o.a
if(o.c.d){q=r.d
r.fv(q==null?"":q)}else r.hf()}if(s==="Escape"){r=o.a
r.d=null
r.w=r.a.e
q=o.c
if(q.d){p=A.L(A.m(v.G.document).getElementById(r.e))
if(p!=null)p.blur()}q=q.c
if(q!=null)q.$0()
q=r.a.r
if(q!=null)q.$0()
else r.ag(new A.vX())}},
$S:5}
A.vV.prototype={
$0(){var s=this,r=s.a,q=r.y,p=s.b==="ArrowDown"?1:s.c.b.length-1
r.y=B.e.ao(q+p,s.c.b.length)
r.z=!0},
$S:0}
A.vW.prototype={
$0(){return this.a.x=null},
$S:0}
A.vX.prototype={
$0(){},
$S:0}
A.w2.prototype={
$1(a){var s,r=this
A.m(a)
if(!r.b.as){s=r.a
s=s.d!=null||s.a.e}else s=!1
if(s)r.a.hf()
s=r.a
if(s.c!=null&&s.x!=null)s.ag(new A.vU(s))},
$S:5}
A.vU.prototype={
$0(){return this.a.x=null},
$S:0}
A.w3.prototype={
$1(a){A.m(a).preventDefault()
this.b.fS(this.a.a)},
$S:5}
A.e7.prototype={
dc(){return new A.jH()}}
A.jH.prototype={
fn(a,b){return this.ag(new A.ya(this,a,b))},
fm(a){return this.fn(a,null)},
j0(a){var s,r,q,p,o,n=this,m=null,l=n.a.c,k=l.y,j=!0
if(k!=null)if(n.d==null){j=A.L(a.target)
if(j==null)j=A.m(j)
j=A.n(j.tagName)==="INPUT"}if(j)return
if(k.a>0){j=k.w
s=l.r.$2(j.a,j.b)}else s=m
r=B.c2.h(0,A.n(a.key))
j=!0
if(!(A.n(a.key)==="F10"&&A.ac(a.shiftKey)))if(A.n(a.key)!=="ContextMenu")j=A.n(a.key)==="ArrowDown"&&A.ac(a.altKey)
if(j){a.preventDefault()
j=A.n(a.key)
q=l.d
if(q==null)p=m
else{j=j==="ArrowDown"?-1:k.w.a
j=q.$2(j,k.w.b)
p=j}if(p==null)p=B.d
j=A.L(A.m(v.G.document).querySelector("#grid td.at"))
o=j==null?m:A.m(j.getBoundingClientRect())
if(J.cn(p)&&o!=null){j=$.eX
if(j!=null)j.$3(A.aN(o.left),A.aN(o.bottom),p)}}else if(r!=null){a.preventDefault()
j=A.ac(a.shiftKey)&&r!==B.Y
k.kj(r,A.ac(a.ctrlKey)||A.ac(a.metaKey),j)
n.iV()
if(k.a>0){j=k.w
j=l.r.$2(j.a,j.b).f
if(j!=null)j.$0()}}else if((A.ac(a.ctrlKey)||A.ac(a.metaKey))&&A.n(a.key).toLowerCase()==="d"&&l.at!=null){a.preventDefault()
l.at.$0()}else if(A.n(a.key)==="Escape"){a.preventDefault()
j=A.L(A.m(v.G.document).querySelector("#sheets a.tab.on, #sheets a.tab"))
if(j!=null)j.focus()}else if((s==null?m:s.r)==null)return
else if(A.n(a.key)==="F2"){a.preventDefault()
n.fm(k.w)}else if(A.n(a.key)==="Delete"||A.n(a.key)==="Backspace"){a.preventDefault()
s.r.$1("")}else if(A.n(a.key).length===1&&!A.ac(a.ctrlKey)&&!A.ac(a.metaKey)&&!A.ac(a.altKey)){a.preventDefault()
n.fn(k.w,A.n(a.key))}},
iV(){var s,r,q,p,o=v.G,n=A.L(A.m(o.document).getElementById("grid")),m=this.a.c.y
if(n==null||m==null)return
s=m.w.a*24
r=A.I(n.clientHeight)-92
if(s<A.aN(n.scrollTop))n.scrollTop=s
q=s+24
if(q>A.aN(n.scrollTop)+r)n.scrollTop=q-r
p=A.L(A.m(o.document).querySelector("#grid td.at"))
if(p!=null){if(A.I(p.offsetLeft)-60<A.aN(n.scrollLeft))n.scrollLeft=A.I(p.offsetLeft)-60
if(A.I(p.offsetLeft)+A.I(p.offsetWidth)>A.aN(n.scrollLeft)+A.I(n.clientWidth))n.scrollLeft=A.I(p.offsetLeft)+A.I(p.offsetWidth)-A.I(n.clientWidth)}},
bL(c0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4=this,b5=null,b6={},b7=b4.a.c,b8=b7.y,b9=b7.Q
if(b9!=null)b9.$1(b4.d!=null)
b6.a=b6.b=b6.c=b6.d=null
b9=b8==null
s=b9?b5:b8.gcD()
r=(s==null?B.cY:s).a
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
k=l||b7.ax>0||B.b.aL(b7.a,new A.yv())
j=new A.yH(b7,new A.yJ(b7))
i=new A.yE(b7)
h=l?B.e.aq(b8.f-15,0,b7.b):0
g=b7.b
f=l?B.e.aq(b8.f+b8.r+15,0,g):g
e=new A.yo(b6,b4,b7,b8,m,j)
b9=b9?b5:0
r=k?"long":""
d=t.N
c=t.X
r=A.e(["id","grid","tabindex",b9,"class",r,"aria-label","Tabelle: Pfeiltasten w\xe4hlen eine Zelle, Eingabe \xe4ndert sie, Umschalt+F10 \xf6ffnet ihr Men\xfc, Alt+Pfeil unten das der Spalte, Escape verl\xe4sst die Tabelle"],d,c)
b9=""+(g+3)
b=b7.a
a=A.e(["role","grid","aria-rowcount",b9,"aria-colcount",""+(b.length+1)],d,c)
a0=[A.H("th.corner",A.r(d,c),["#"],b5,b5)]
for(a1=t.fo,a2=A.aQ(b,0,a1),a3=J.Y(a2.a),a4=a2.b,a2=new A.a6(a3,a4,A.z(a2).i("a6<1>"));a2.m();){a5={}
a6=a2.c
a6=a6>=0?new A.C(a4+a6,a3.gp()):A.X(A.af())
a5.a=a5.b=null
a5.b=a6.a
a5.a=a6.b
a0.push(new A.yw(a5,b4,b7,j,i).$0())}a0=[A.H("tr",A.r(d,c),a0,b5,b5)]
if(B.b.aL(b,new A.yx())){a2=[A.H("th",B.a3,B.t,b5,b5)]
for(a1=A.aQ(b,0,a1),a3=J.Y(a1.a),a4=a1.b,a1=new A.a6(a3,a4,A.z(a1).i("a6<1>")),a5=b7.ax,a6=t.mN;a1.m();){a7=a1.c
a7=a7>=0?new A.C(a4+a7,a3.gp()):A.X(A.af())
a8=a7.a
a9=a7.b
a7=a8<a5?"stay":""
a7=A.e(["class",a7,"style",j.$1(a8)],d,c)
b0=[]
b1=a9.at
if(b1!=null)b0.push(new A.bE(b1,"filter",!1,b5,b5,new A.bw(a9.a,a6)))
a2.push(A.H("th",a7,b0,b5,b5))}a0.push(A.H("tr.filters",A.r(d,c),a2,b5,b5))}a0=A.H("thead",A.r(d,c),a0,b5,b5)
a1=[]
if(h>0)a1.push(A.H("tr.room",A.e(["style","height:"+h*24+"px","role","presentation"],d,c),[A.H("td",A.e(["colspan",b.length+1],d,c),B.t,b5,b5)],b5,b5))
for(b2=h;b2<f;++b2)a1.push(new A.yy(b4,b7,b2,e).$0())
if(f<g)a1.push(A.H("tr.room",A.e(["style","height:"+(g-f)*24+"px","role","presentation"],d,c),[A.H("td",A.e(["colspan",b.length+1],d,c),B.t,b5,b5)],b5,b5))
b=A.H("tbody",A.r(d,c),a1,b5,b5)
b9=A.e(["aria-rowindex",b9],d,c)
a1=[A.H("th",A.e(["scope","row"],d,c),["\u03a3"],b5,b5)]
for(a2=b7.w,a3=a2.length,b3=0;b3<a2.length;a2.length===a3||(0,A.o)(a2),++b3){a9=a2[b3]
a1.push(A.H("td.num",A.e(["title",a9.e],d,c),[a9.a],b5,b5))}b9=[A.H("table",a,[a0,b,A.H("tfoot",A.r(d,c),[A.H("tr",b9,a1,b5,b5)],b5,b5)],b5,b5)]
c=b7.x
if(c!=null)b9.push(A.dc(c))
d=A.r(d,t.v)
d.j(0,"keydown",new A.yz(b4))
if(b7.z!=null)d.j(0,"copy",new A.yA(b4,b7))
if(b7.as!=null)d.j(0,"paste",new A.yB(b4,b7))
if(l)d.j(0,"scroll",new A.yC(b4,b8))
return A.H("div.grid",r,b9,d,b5)}}
A.ya.prototype={
$0(){var s=this.a
s.d=this.b
s.e=this.c},
$S:0}
A.yv.prototype={
$1(a){return t.fo.a(a).ax!=null},
$S:65}
A.yJ.prototype={
$1(a){var s=this.a.a
if(!(a<s.length))return A.i(s,a)
s=s[a].ax
return s==null?140:s},
$S:167}
A.yH.prototype={
$1(a){var s,r,q
if(a<this.a.ax){s=A.c([],t.gk)
for(r=this.b,q=0;q<a;++q)s.push(r.$1(q))
s="left:"+A.a(64+B.b.az(s,0,new A.yI(),t.W))+"px"}else s=null
return s},
$S:58}
A.yI.prototype={
$2(a,b){return A.aN(a)+A.aN(b)},
$S:49}
A.yE.prototype={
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
o=A.E0()
n=A.E0()
o.seA(A.bg(new A.yF(m,p,q,r)))
n.seA(A.bg(new A.yG(m,o,n,p,this.a,b)))
m=v.G
A.m(m.document).addEventListener("mousemove",o.aw())
A.m(m.document).addEventListener("mouseup",n.aw())},
$S:168}
A.yF.prototype={
$1(a){var s=this,r=B.e.aq(s.b+A.I(A.m(a).clientX)-s.c,40,900)
s.a.a=r
A.m(s.d.style).width=""+r+"px"},
$S:11}
A.yG.prototype={
$1(a){var s,r,q,p=this
A.m(a)
s=v.G
A.m(s.document).removeEventListener("mousemove",p.b.aw())
A.m(s.document).removeEventListener("mouseup",p.c.aw())
s=p.a.a
if(s!==p.d){r=p.e.a
q=p.f
if(!(q>=0&&q<r.length))return A.i(r,q)
q=r[q].ay
if(q!=null)q.$1(s)}},
$S:11}
A.yo.prototype={
$2(a,b){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=null,f=h.c,e=f.r.$2(a,b),d=h.d,c=d!=null&&d.w.P(0,new A.C(a,b))
d=c?"true":g
s=e.b?"num":""
r=B.aG.h(0,e.c)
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
n=A.Lg(n)
if(n!=null)k.push(n)
n=t.N
i=A.e(["aria-selected",d,"class",s+" "+A.a(r)+" "+q+" "+p+" "+o+" "+m,"title",l,"data-at",""+a+","+b,"style",B.b.B(k,";")],n,t.u)
d=h.b
if(J.j(d.d,new A.C(a,b))&&e.r!=null){s=new A.yt(d)
r=e.w
if(r==null)r=e.a
q=e.x
f=q==null?f.e:q
return A.H("td",i,[new A.bE(new A.as(g,g,g,!1,g,f,r,new A.yp(s,e),"",g,!1,!1,!1),"edit",!0,d.e,s,g)],g,g)}s=e.a
n=A.r(n,t.v)
if(f.d!=null)n.u(0,A.Cu(new A.yq(d,a,b)))
n.j(0,"click",new A.yr(d,a,b))
if(e.r!=null)n.j(0,"dblclick",new A.ys(d,a,b))
return A.H("td",i,[s],n,g)},
$S:169}
A.yt.prototype={
$0(){var s=this.a
s.ag(new A.yu(s))
s=A.L(A.m(v.G.document).getElementById("grid"))
if(s!=null)s.focus()},
$S:0}
A.yu.prototype={
$0(){return this.a.d=null},
$S:0}
A.yp.prototype={
$1(a){this.a.$0()
this.b.r.$1(a)},
$S:4}
A.yq.prototype={
$0(){return this.a.a.c.d.$2(this.b,this.c)},
$S:18}
A.yr.prototype={
$1(a){var s,r,q=this
A.m(a)
s=q.a
r=s.a.c.y
if(r!=null)r.fH(new A.C(q.b,q.c),A.ac(a.shiftKey))
s=s.a.c.r.$2(q.b,q.c).f
if(s!=null)s.$0()},
$S:5}
A.ys.prototype={
$1(a){A.m(a)
return this.a.fm(new A.C(this.b,this.c))},
$S:5}
A.yw.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=null,i=k.b,h=new A.yD(i),g=k.c,f=g.d,e=f==null?j:f.$2(-1,k.a.b)
if(e==null)e=B.d
f=k.a
s=B.aG.h(0,f.a.x)
g=f.b<g.ax?"stay":""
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
if(g===s&&f.a.e!=null)q.push(new A.bE(new A.as(j,j,j,!1,j,j,f.a.a,new A.yf(f,h),"Name",j,!1,!1,!1),"colname",!0,j,h,new A.bw("name of "+s,t.mN)))
else{h=f.a
if(h.f)h="+"
else{g=h.y?"\u0192 ":""
s=h.b
h=g+(s==null?h.a:s)+h.Q}q.push(A.H("span",A.r(m,l),[h],j,j))}h=A.e(["class",f.a.r.length===0?"":"type"],m,l)
g=f.a
s=t.v
r=A.r(m,s)
if(g.r.length!==0)r.j(0,"click",new A.yg(f))
q.push(A.H("small",h,[g.w],r,j))
if(J.cn(e))q.push(A.H("i.more",A.e(["title","Was mit der Spalte geht"],m,l),B.bO,A.e(["click",new A.yh(e)],m,s),j))
if(f.a.ay!=null)q.push(A.H("i.grip",A.e(["title","Breite ziehen"],m,l),B.t,A.e(["mousedown",new A.yi(f,k.e),"click",new A.yj()],m,s),j))
h=A.r(m,s)
h.j(0,"click",new A.yk(f,i))
g=f.a
if(g.e!=null&&!g.f)h.j(0,"dblclick",new A.yl(f,i))
h.u(0,A.Cu(new A.ym(f,i)))
return A.H("th",n,q,h,j)},
$S:66}
A.yD.prototype={
$0(){var s=this.a
return s.ag(new A.yn(s))},
$S:0}
A.yn.prototype={
$0(){return this.a.f=null},
$S:0}
A.yf.prototype={
$1(a){this.b.$0()
this.a.a.e.$1(a)},
$S:4}
A.yg.prototype={
$1(a){var s
A.m(a)
a.stopPropagation()
s=$.eX
if(s!=null)s.$3(A.I(a.clientX),A.I(a.clientY),this.a.a.r)},
$S:5}
A.yh.prototype={
$1(a){var s
A.m(a)
a.stopPropagation()
s=$.eX
if(s!=null)s.$3(A.I(a.clientX),A.I(a.clientY),this.a)},
$S:5}
A.yi.prototype={
$1(a){return this.b.$2(A.m(a),this.a.b)},
$S:5}
A.yj.prototype={
$1(a){return A.m(a).stopPropagation()},
$S:5}
A.yk.prototype={
$1(a){var s,r
A.m(a)
s=this.a
r=s.a
if(r.f){r=this.b
r=r.ag(new A.yc(s,r))
s=r}else{r=r.d
s=(r==null?new A.yd(s,a):r).$0()}return s},
$S:5}
A.yc.prototype={
$0(){return this.b.f=this.a.b},
$S:0}
A.yd.prototype={
$0(){return this.a.a.as.$1(A.ac(this.b.shiftKey))},
$S:0}
A.yl.prototype={
$1(a){var s
A.m(a)
s=this.b
return s.ag(new A.yb(this.a,s))},
$S:5}
A.yb.prototype={
$0(){return this.b.f=this.a.b},
$S:0}
A.ym.prototype={
$0(){var s=this.b.a.c.d
s=s==null?null:s.$2(-1,this.a.b)
return s==null?B.d:s},
$S:18}
A.yx.prototype={
$1(a){return t.fo.a(a).at!=null},
$S:65}
A.yy.prototype={
$0(){var s,r,q,p=this,o=p.b,n=p.c,m=o.f.$1(n),l=m.c,k=l?"picked":"",j=o.c&&n===o.b-1?"fresh":""
l=l?"true":null
s=t.N
r=t.X
l=A.e(["class",k+" "+j,"aria-rowindex",""+(n+3),"aria-selected",l],s,r)
r=A.e(["title",m.b,"scope","row"],s,r)
j=m.a
s=A.b0(A.cT(m.d),s,t.v)
if(o.d!=null)s.u(0,A.Cu(new A.ye(p.a,n)))
k=[A.H("th",r,[j],s,null)]
for(o=o.a,j=p.d,q=0;q<o.length;++q)k.push(j.$2(n,q))
return A.H("tr",l,k,null,new A.bw(n,t.gI))},
$S:66}
A.ye.prototype={
$0(){return this.a.a.c.d.$2(this.b,-1)},
$S:18}
A.yz.prototype={
$1(a){return this.a.j0(A.m(a))},
$S:5}
A.yA.prototype={
$1(a){var s
A.m(a)
if(this.a.d==null){s=A.L(a.target)
if(s==null)s=A.m(s)
s=A.n(s.tagName)==="INPUT"}else s=!0
if(s)return
s=A.L(a.clipboardData)
if(s!=null)s.setData("text/plain",this.b.z.$0())
a.preventDefault()},
$S:5}
A.yB.prototype={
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
A.yC.prototype={
$1(a){var s
A.m(a)
s=A.L(A.m(v.G.document).getElementById("grid"))
this.b.hW(B.f.ai(A.aN(s.scrollTop),24),B.e.ai(A.I(s.clientHeight)-92,24)+1)},
$S:5}
A.Cq.prototype={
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
$S:171}
A.ed.prototype={
dc(){return new A.jL()}}
A.jL.prototype={
ct(){var s,r=this
r.dS()
s=A.bg(new A.zh(r))
r.d!==$&&A.hK()
r.d=s
A.m(v.G.document).addEventListener("paste",s)},
b3(){var s=A.m(v.G.document),r=this.d
r===$&&A.ck()
s.removeEventListener("paste",r)
this.f4()},
bL(a){var s,r,q,p=this,o=p.a.c.c,n=p.e?"over":"",m=t.N
n=A.e(["id","landing","class",n,"tabindex",0],m,t.X)
s=p.a.c
r=t.v
q=A.r(m,r)
if(o!=null)q.u(0,A.e(["dragover",new A.ze(p),"dragleave",new A.zf(p),"drop",new A.zg(p,o)],m,r))
return A.H("div.landing",n,[s.a],q,null)}}
A.zh.prototype={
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
$S:11}
A.ze.prototype={
$1(a){var s
A.m(a).preventDefault()
s=this.a
if(!s.e)s.ag(new A.zd(s))},
$S:5}
A.zd.prototype={
$0(){return this.a.e=!0},
$S:0}
A.zf.prototype={
$1(a){var s
A.m(a)
s=this.a
return s.ag(new A.zc(s))},
$S:5}
A.zc.prototype={
$0(){return this.a.e=!1},
$S:0}
A.zg.prototype={
$1(a){var s,r,q,p
A.m(a)
a.preventDefault()
s=this.a
s.ag(new A.za(s))
r=A.L(a.dataTransfer)
q=r==null?null:A.L(A.m(r.files).item(0))
if(q==null){r=A.L(a.dataTransfer)
p=r==null?null:A.n(r.getData("text/plain"))
if(p==null)p=""
if(B.a.v(p).length!==0)s.a.c.b.$1(p)
return}A.de(A.m(q.arrayBuffer()),t.eb).bV(new A.zb(this.b,q),t.H)},
$S:5}
A.za.prototype={
$0(){return this.a.e=!1},
$S:0}
A.zb.prototype={
$1(a){t.eb.a(a)
return this.a.$2(A.n(this.b.name),A.DU(a,0,null))},
$S:61}
A.Cm.prototype={
$1(a){var s=a.d
return s!=null?s.$0():this.a.c.$1(a.a)},
$S:172}
A.Ck.prototype={
$0(){return this.a.$1(this.b)},
$S:0}
A.Cl.prototype={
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
m=A.R(new A.y(p,o.i("A(1)").a(new A.Ci()),n),n.i("p.E"))
p=this.b
p.toString
l=B.b.au(m,p)
r=r?1:m.length-1
k=m[B.e.ao(l+r,m.length)]
q.c.$1(k.a)
q=A.m(v.G.window)
r=new A.Cj(k)
if(typeof r=="function")A.X(A.ak("Attempting to rewrap a JS function.",null))
j=function(b,c){return function(){return b(c)}}(A.KC,r)
j[$.kd()]=r
A.I(q.setTimeout(j,0))},
$S:5}
A.Ci.prototype={
$1(a){return t.ge.a(a).d==null},
$S:55}
A.Cj.prototype={
$0(){var s=A.L(A.m(v.G.document).querySelector('[data-tab="'+this.a.a+'"]'))
return s==null?null:s.focus()},
$S:0}
A.fO.prototype={
it(a,b,c){var s=this,r=s.b
r.onmessage=A.bg(new A.o3(s))
r.onerror=A.bg(new A.o4(s))
r=s.bI(A.e(["kind","init","wasm",a],t.N,t.X))
s.e!==$&&A.hK()
s.e=r},
bI(a){var s,r,q=this
t.lb.a(a)
s=++q.d
r=new A.Z($.W,t.ny)
q.c.j(0,s,new A.aH(r,t.mE))
s=A.b0(a,t.N,t.X)
s.j(0,"id",q.d)
q.b.postMessage(A.Db(s))
return r},
$2(a,b){return this.hK(A.n(a),t.P.a(b))},
$1(a){return this.$2(a,B.D)},
hK(a,b){var s=0,r=A.w(t.P),q,p=this,o,n,m,l
var $async$$2=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:o=p.e
o===$&&A.ck()
s=3
return A.h(o,$async$$2)
case 3:n=t.P
m=B.q
l=A
s=4
return A.h(p.bI(A.e(["kind","call","fn","app_call","args",A.c(["/work",a,B.q.bi(b,null)],t.s)],t.N,t.X)),$async$$2)
case 4:q=n.a(m.bh(l.n(d),null))
s=1
break
case 1:return A.u(q,r)}})
return A.v($async$$2,r)},
kZ(a,b){return this.bI(A.e(["kind","write","path","/work/"+a,"bytes",new Uint8Array(A.BT(t.L.a(b)))],t.N,t.X))},
dA(a){var s=0,r=A.w(t.nh),q,p=this,o,n
var $async$dA=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:n=t.eo
s=3
return A.h(p.bI(A.e(["kind","read","path","/work/"+a],t.N,t.X)),$async$dA)
case 3:o=n.a(c)
q=o==null?null:o
s=1
break
case 1:return A.u(q,r)}})
return A.v($async$dA,r)},
geX(){return this.gkY()},
cw(a){var s=0,r=A.w(t.H),q=this,p
var $async$cw=A.x(function(b,c){if(b===1)return A.t(c,r)
for(;;)switch(s){case 0:p=q.e
p===$&&A.ck()
s=2
return A.h(p,$async$cw)
case 2:s=3
return A.h(q.bI(A.e(["kind","mount","name",a,"clear",!1],t.N,t.X)),$async$cw)
case 3:return A.u(null,r)}})
return A.v($async$cw,r)},
cg(a,b){var s=0,r=A.w(t.H),q=this,p
var $async$cg=A.x(function(c,d){if(c===1)return A.t(d,r)
for(;;)switch(s){case 0:p=q.e
p===$&&A.ck()
s=2
return A.h(p,$async$cg)
case 2:s=3
return A.h(q.bI(A.e(["kind","attend","url",a,"folder",b],t.N,t.X)),$async$cg)
case 3:return A.u(null,r)}})
return A.v($async$cg,r)},
ghs(){return"showDirectoryPicker" in v.G?new A.o5(this):null},
skv(a){this.r=t.ov.a(a)},
skB(a){this.w=t.ov.a(a)}}
A.o3.prototype={
$1(a){var s,r,q,p=A.m(A.m(a).data)
if(A.Gg(p.readOnly)===!0)return
if(A.a5(p.saveError)!=null){s=this.a.w
if(s==null)s=null
else{r=A.a5(p.saveError)
r.toString
r=s.$1(r)
s=r}return s}if(A.dU(p.id)==null){s=this.a.r
if(s==null)s=null
else{r=A.a5(p.changed)
s=s.$1(r==null?"":r)}return s}q=this.a.c.U(0,A.dU(p.id))
if(A.a5(p.err)==null){if(q!=null)q.aR(p.ok)}else if(q!=null){s=A.a5(p.err)
s.toString
q.bu(new A.du(s))}},
$S:5}
A.o4.prototype={
$1(a){var s,r
A.m(a)
for(s=this.a.c,r=new A.bT(s,s.r,s.e,A.z(s).i("bT<2>"));r.m();)r.d.bu(new A.du("the engine could not be started"))
s.aa(0)},
$S:11}
A.o5.prototype={
$0(){var s=0,r=A.w(t.y),q,p=2,o=[],n=this,m,l,k,j,i,h,g
var $async$$0=A.x(function(a,b){if(a===1){o.push(b)
s=p}for(;;)switch(s){case 0:h=null
p=4
m=t.N
s=7
return A.h(A.de(A.m(v.G.showDirectoryPicker(A.Db(A.e(["mode","readwrite"],m,m)))),t.m),$async$$0)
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
k===$&&A.ck()
s=8
return A.h(k,$async$$0)
case 8:k=++m.d
j=new A.Z($.W,t.ny)
m.c.j(0,k,new A.aH(j,t.mE))
k=A.Db(A.e(["kind","mount","id",m.d],t.N,t.K))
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
case 1:return A.u(q,r)
case 2:return A.t(o.at(-1),r)}})
return A.v($async$$0,r)},
$S:12};(function aliases(){var s=J.d_.prototype
s.ie=s.n
s=A.bk.prototype
s.i7=s.hm
s.i8=s.hn
s.ia=s.hp
s.i9=s.ho
s=A.K.prototype
s.ig=s.br
s=A.f0.prototype
s.i2=s.by
s=A.bD.prototype
s.i4=s.b3
s=A.iR.prototype
s.ij=s.en
s=A.f1.prototype
s.f0=s.aF
s.f1=s.bS
s=A.i2.prototype
s.i3=s.ej
s=A.P.prototype
s.cR=s.cz
s.dO=s.aF
s.dR=s.b9
s.dP=s.cm
s.f3=s.dH
s.i6=s.ck
s.dQ=s.cI
s.i5=s.ef
s.f2=s.de
s=A.fm.prototype
s.ib=s.aF
s=A.fs.prototype
s.ih=s.aF
s=A.ei.prototype
s.ii=s.b9
s=A.ef.prototype
s.ic=s.b9
s=A.be.prototype
s.dS=s.ct
s.im=s.ep
s.f4=s.b3
s=A.ep.prototype
s.il=s.a5
s.ik=s.P})();(function installTearOffs(){var s=hunkHelpers._static_2,r=hunkHelpers._instance_1i,q=hunkHelpers.installInstanceTearOff,p=hunkHelpers._static_0,o=hunkHelpers._static_1,n=hunkHelpers._instance_2u,m=hunkHelpers._instance_0u,l=hunkHelpers._instance_1u,k=hunkHelpers.installStaticTearOff
s(J,"L_","I9",67)
r(J.O.prototype,"gjT","q",22)
q(J.cw.prototype,"gi0",1,1,null,["$2","$1"],["a1","E"],166,0,0)
p(A,"Le","Il",17)
o(A,"Lf","Lh",19)
o(A,"LG","IO",29)
o(A,"LH","IP",29)
o(A,"LI","IQ",29)
p(A,"GB","Lz",0)
s(A,"LK","Lk",62)
p(A,"LJ","Lj",0)
q(A.ew.prototype,"ghd",0,1,null,["$2","$1"],["cj","bu"],76,0,0)
n(A.Z.prototype,"giF","iG",62)
m(A.eB.prototype,"gj6","j7",0)
s(A,"LR","KI",45)
o(A,"LS","KJ",38)
s(A,"LQ","If",67)
o(A,"LW","KK",68)
var j
r(j=A.jj.prototype,"gjB","t",146)
m(j,"gjO","d9",0)
o(A,"LZ","Mf",38)
s(A,"LY","Me",45)
o(A,"LX","IK",9)
o(A,"GF","IJ",9)
o(A,"LL","HQ",9)
m(A.f6.prototype,"gjS","en",0)
s(A,"Es","I1",177)
o(A,"Et","JG",15)
m(A.hY.prototype,"gkH","kI",0)
m(A.jI.prototype,"gjp","jq",0)
o(A,"LF","EC",3)
m(j=A.hP.prototype,"giD","I",0)
m(j,"gK","i_",0)
m(j,"gcc","a8",1)
o(A,"MH","aA",13)
o(A,"H2","C9",13)
o(A,"MG","Eo",27)
l(A.dy.prototype,"gjD","jE",155)
o(A,"Dw","dc",178)
l(A.hr.prototype,"gjj","jk",161)
n(A.fO.prototype,"gkY","kZ",51)
k(A,"Mq",2,null,["$1$2","$2"],["GQ",function(a,b){return A.GQ(a,b,t.n)}],47,0)
k(A,"GO",2,null,["$1$2","$2"],["GP",function(a,b){return A.GP(a,b,t.n)}],47,0)})();(function inheritance(){var s=hunkHelpers.mixin,r=hunkHelpers.mixinHard,q=hunkHelpers.inherit,p=hunkHelpers.inheritMany
q(A.F,null)
p(A.F,[A.DS,J.ik,A.fE,J.bq,A.p,A.f4,A.b9,A.a0,A.an,A.K,A.ni,A.S,A.fr,A.cN,A.fe,A.dF,A.fH,A.fc,A.fQ,A.fx,A.a6,A.at,A.cb,A.fL,A.aT,A.e4,A.dP,A.cF,A.ns,A.iF,A.fd,A.ho,A.mU,A.fo,A.bT,A.fn,A.c5,A.eG,A.ev,A.er,A.jV,A.ot,A.k_,A.bW,A.jG,A.ht,A.hs,A.fR,A.dS,A.b6,A.ew,A.c1,A.Z,A.jh,A.aS,A.eL,A.fS,A.fT,A.cP,A.jr,A.c3,A.eB,A.jT,A.o6,A.h4,A.cQ,A.jM,A.dQ,A.jZ,A.fp,A.cq,A.i4,A.lS,A.z8,A.Bz,A.Bw,A.b_,A.c4,A.vP,A.iG,A.fI,A.jA,A.bj,A.V,A.ao,A.jW,A.nl,A.au,A.hA,A.nx,A.bJ,A.iE,A.a_,A.dl,A.hW,A.f0,A.lP,A.eh,A.jg,A.bD,A.cy,A.cu,A.id,A.ab,A.P,A.ou,A.k0,A.ob,A.hu,A.jY,A.j3,A.iR,A.hY,A.i2,A.cW,A.jI,A.ec,A.bv,A.be,A.m3,A.nq,A.n7,A.iI,A.nj,A.iV,A.ep,A.ml,A.aM,A.bz,A.bX,A.iX,A.np,A.DK,A.h_,A.fD,A.hP,A.du,A.e0,A.hZ,A.f5,A.dk,A.mk,A.iS,A.dw,A.ag,A.i7,A.fa,A.aR,A.ai,A.cC,A.aV,A.bQ,A.d2,A.m1,A.b8,A.dB,A.is,A.a8,A.dz,A.dy,A.hO])
p(J.ik,[J.im,J.fh,J.fi,J.ea,J.eb,J.e9,J.cw])
p(J.fi,[J.d_,J.O,A.d1,A.fu])
p(J.d_,[J.iJ,J.dG,J.cx])
q(J.il,A.fE)
q(J.mO,J.O)
p(J.e9,[J.fg,J.io])
p(A.p,[A.d6,A.N,A.bV,A.y,A.dt,A.dE,A.cG,A.fP,A.dx,A.bS,A.h7,A.jf,A.jU,A.ch])
p(A.d6,[A.di,A.hD])
q(A.fX,A.di)
q(A.fU,A.hD)
p(A.b9,[A.i1,A.m_,A.i0,A.ij,A.j5,A.D7,A.D9,A.od,A.oc,A.BJ,A.y8,A.nm,A.oa,A.o9,A.zi,A.mX,A.Dc,A.Dh,A.Di,A.lW,A.lY,A.lO,A.lQ,A.BL,A.lU,A.n1,A.CU,A.m6,A.m7,A.m9,A.mf,A.mb,A.md,A.me,A.ma,A.yL,A.m4,A.m5,A.Cs,A.mn,A.mm,A.mo,A.mq,A.ms,A.mp,A.mG,A.vQ,A.ki,A.kj,A.kv,A.kk,A.kt,A.ku,A.ks,A.kp,A.kq,A.lC,A.lD,A.lI,A.lA,A.lE,A.lF,A.lG,A.lH,A.kR,A.kP,A.l7,A.kL,A.kM,A.kE,A.kF,A.kG,A.kI,A.kJ,A.l5,A.l6,A.l4,A.kT,A.l1,A.kS,A.lf,A.lo,A.lp,A.lk,A.ll,A.ln,A.op,A.oo,A.oj,A.ol,A.oC,A.ov,A.ow,A.oy,A.vn,A.vo,A.uX,A.oO,A.vb,A.vc,A.v_,A.uO,A.uP,A.uQ,A.pf,A.ph,A.p8,A.p1,A.vN,A.uK,A.oP,A.oE,A.vK,A.u3,A.uM,A.vC,A.vD,A.vz,A.oZ,A.p_,A.p0,A.u5,A.vI,A.ut,A.uu,A.ux,A.uz,A.uv,A.ua,A.ub,A.uy,A.uw,A.ud,A.ue,A.ul,A.um,A.un,A.uo,A.uq,A.u8,A.us,A.u6,A.uj,A.tP,A.tQ,A.tT,A.r8,A.r7,A.tU,A.tt,A.tu,A.q8,A.q9,A.qb,A.qe,A.tO,A.tR,A.tV,A.u2,A.tW,A.r4,A.r5,A.qX,A.qY,A.qZ,A.qQ,A.r_,A.qP,A.rO,A.ts,A.rc,A.rb,A.ra,A.po,A.pn,A.pm,A.pl,A.pw,A.pv,A.pu,A.pt,A.ps,A.qr,A.qu,A.pW,A.pX,A.pC,A.pZ,A.q_,A.q0,A.pB,A.pA,A.qz,A.qy,A.pj,A.qF,A.qC,A.pi,A.qG,A.uW,A.uT,A.vx,A.vq,A.vp,A.uH,A.uV,A.wl,A.w7,A.w8,A.w9,A.wa,A.xW,A.wv,A.ww,A.ws,A.xX,A.wM,A.x6,A.wN,A.wO,A.x4,A.wS,A.wB,A.xJ,A.xL,A.xN,A.xV,A.xS,A.wD,A.xE,A.xF,A.xI,A.xv,A.wr,A.xt,A.xu,A.xk,A.xj,A.xs,A.xm,A.yR,A.yS,A.z4,A.z2,A.z3,A.Ca,A.zq,A.zr,A.zs,A.zF,A.zJ,A.zL,A.zM,A.zN,A.zP,A.zQ,A.zy,A.zz,A.zK,A.zw,A.A5,A.zY,A.zZ,A.Ad,A.Ar,A.AF,A.AC,A.Df,A.Dg,A.Dv,A.BB,A.Cc,A.AZ,A.AV,A.AP,A.AO,A.AU,A.AN,A.AM,A.AJ,A.AH,A.Dx,A.Dy,A.Du,A.Cy,A.Cx,A.Cz,A.CA,A.CB,A.CC,A.CD,A.CE,A.CF,A.CG,A.CK,A.CL,A.ng,A.Dk,A.Dl,A.Dm,A.Dn,A.Do,A.CH,A.CI,A.Cf,A.CX,A.CY,A.Dq,A.n9,A.na,A.Dz,A.CV,A.CW,A.BV,A.D1,A.D_,A.D0,A.D2,A.nE,A.nF,A.nG,A.nR,A.nX,A.nY,A.nZ,A.o_,A.o0,A.o1,A.o2,A.nH,A.nI,A.nJ,A.nK,A.nL,A.nM,A.nN,A.nO,A.nP,A.nQ,A.nS,A.nT,A.nU,A.nV,A.nW,A.nD,A.nC,A.n5,A.n4,A.n6,A.BD,A.BF,A.BG,A.BH,A.BC,A.BI,A.BX,A.BZ,A.C_,A.BW,A.C0,A.C2,A.C3,A.C4,A.C6,A.C1,A.C7,A.D5,A.CJ,A.Cv,A.Bn,A.Bo,A.Bp,A.Bg,A.Ba,A.Bb,A.B7,A.B8,A.B4,A.B5,A.B6,A.Bf,A.CN,A.CO,A.CP,A.CQ,A.CR,A.CS,A.BP,A.BO,A.Cp,A.Co,A.w4,A.vY,A.vZ,A.w_,A.w0,A.w1,A.w2,A.w3,A.yv,A.yJ,A.yH,A.yF,A.yG,A.yp,A.yr,A.ys,A.yf,A.yg,A.yh,A.yi,A.yj,A.yk,A.yl,A.yx,A.yz,A.yA,A.yB,A.yC,A.Cq,A.zh,A.ze,A.zf,A.zg,A.zb,A.Cm,A.Cl,A.Ci,A.o3,A.o4])
p(A.i1,[A.os,A.m0,A.mP,A.D8,A.BK,A.Ct,A.y9,A.mV,A.mZ,A.z9,A.nz,A.lV,A.lX,A.lN,A.n2,A.m8,A.BU,A.mc,A.mr,A.ko,A.lJ,A.lB,A.kQ,A.lq,A.kD,A.lm,A.on,A.om,A.oN,A.va,A.pg,A.u4,A.up,A.r6,A.q1,A.qd,A.q5,A.tx,A.r9,A.qH,A.pz,A.uU,A.oT,A.uF,A.uG,A.xl,A.zt,A.zm,A.zl,A.zo,A.zp,A.zI,A.zO,A.A4,A.A9,A.Aq,A.Ce,A.Cd,A.mH,A.Dp,A.Ds,A.Dr,A.yI,A.yE,A.yo])
q(A.cp,A.fU)
p(A.a0,[A.dj,A.bk,A.h2,A.jJ])
p(A.an,[A.cZ,A.cL,A.ip,A.j8,A.iQ,A.jz,A.fl,A.hT,A.bN,A.fN,A.j7,A.cI,A.i3])
q(A.eu,A.K)
q(A.bP,A.eu)
p(A.i0,[A.De,A.nb,A.oe,A.of,A.Br,A.Bq,A.mi,A.y_,A.y4,A.y3,A.y1,A.y0,A.y7,A.y6,A.y5,A.nn,A.B1,A.B0,A.or,A.oq,A.zS,A.zR,A.o8,A.o7,A.Cn,A.By,A.Bx,A.i5,A.Cg,A.Ch,A.n0,A.nh,A.lR,A.mF,A.mt,A.mA,A.mB,A.mC,A.mD,A.my,A.mz,A.mu,A.mv,A.mw,A.mx,A.mE,A.yK,A.kr,A.kn,A.km,A.kl,A.lw,A.lv,A.lx,A.lu,A.ly,A.lt,A.lz,A.ls,A.lr,A.l9,A.l8,A.la,A.kz,A.kO,A.kN,A.kC,A.kH,A.kB,A.kK,A.kA,A.kZ,A.kY,A.l_,A.kX,A.l0,A.kW,A.l2,A.kV,A.l3,A.kU,A.lg,A.le,A.lh,A.ld,A.li,A.lc,A.lj,A.lb,A.oi,A.og,A.ok,A.oh,A.oD,A.ox,A.oz,A.oA,A.uZ,A.uY,A.oJ,A.oI,A.oK,A.oH,A.oL,A.oG,A.oM,A.oF,A.vd,A.v9,A.ve,A.v8,A.vf,A.v7,A.vg,A.v6,A.vh,A.v5,A.vi,A.v4,A.vj,A.v3,A.vk,A.v2,A.vl,A.v1,A.vm,A.v0,A.uR,A.uN,A.uS,A.p9,A.p7,A.pa,A.p6,A.pb,A.p5,A.pc,A.p4,A.pd,A.p3,A.pe,A.p2,A.vL,A.vA,A.vy,A.vB,A.vJ,A.vE,A.vF,A.vG,A.vH,A.uc,A.uA,A.ur,A.u9,A.uf,A.u7,A.ug,A.uh,A.ui,A.uk,A.tv,A.tw,A.q7,A.qa,A.q6,A.qc,A.qf,A.q2,A.q3,A.q4,A.tS,A.u_,A.tZ,A.u0,A.tY,A.u1,A.tX,A.qO,A.r2,A.qW,A.qV,A.qU,A.qT,A.r0,A.qS,A.r1,A.qR,A.r3,A.tG,A.tF,A.tH,A.tE,A.tI,A.tD,A.tJ,A.tC,A.tK,A.tB,A.tL,A.tA,A.tM,A.tz,A.tN,A.ty,A.rP,A.rQ,A.t0,A.tb,A.rH,A.tm,A.rG,A.tn,A.rF,A.to,A.rE,A.tp,A.rD,A.tq,A.rC,A.tr,A.rA,A.rR,A.rz,A.rS,A.ry,A.rT,A.rx,A.rU,A.rw,A.rV,A.rv,A.rW,A.ru,A.rX,A.rt,A.rY,A.rs,A.rZ,A.rr,A.t_,A.rp,A.t1,A.ro,A.t2,A.rn,A.t3,A.rm,A.t4,A.rl,A.t5,A.rk,A.t6,A.rj,A.t7,A.ri,A.t8,A.rh,A.t9,A.rg,A.ta,A.rN,A.tc,A.rM,A.td,A.rL,A.te,A.rK,A.tf,A.rJ,A.tg,A.rI,A.th,A.rB,A.ti,A.rq,A.tj,A.rf,A.tk,A.re,A.tl,A.rd,A.qg,A.pU,A.qh,A.qi,A.pT,A.qt,A.pS,A.qE,A.pR,A.qI,A.pQ,A.qJ,A.pP,A.qK,A.pO,A.qL,A.pN,A.qM,A.pM,A.qN,A.pL,A.qj,A.qk,A.pJ,A.ql,A.qm,A.qn,A.pI,A.qo,A.qp,A.pH,A.qq,A.pG,A.qs,A.pF,A.qv,A.pE,A.qw,A.pD,A.qx,A.pY,A.pr,A.pq,A.pk,A.pp,A.pV,A.qA,A.pK,A.qB,A.py,A.px,A.qD,A.vu,A.vt,A.vv,A.vs,A.vw,A.vr,A.oU,A.oS,A.oV,A.oR,A.oW,A.oQ,A.oX,A.oY,A.uD,A.uE,A.uI,A.uC,A.uJ,A.uB,A.wk,A.wg,A.wi,A.wo,A.wp,A.wn,A.wq,A.wm,A.wj,A.wb,A.wc,A.wd,A.we,A.wf,A.wh,A.xZ,A.wC,A.wx,A.wy,A.wu,A.wz,A.wA,A.wt,A.wP,A.wZ,A.wL,A.x_,A.wK,A.x0,A.x1,A.x2,A.wJ,A.x3,A.wI,A.x5,A.wH,A.wQ,A.wG,A.wR,A.wF,A.wE,A.wT,A.wU,A.wV,A.wW,A.wX,A.wY,A.xY,A.xM,A.xO,A.xK,A.xP,A.xQ,A.xR,A.xT,A.xU,A.xG,A.xD,A.xA,A.xy,A.xB,A.xx,A.xC,A.xw,A.xH,A.xz,A.x8,A.x7,A.xh,A.xi,A.xn,A.xg,A.xo,A.xe,A.xa,A.xf,A.x9,A.xp,A.xd,A.xq,A.xc,A.xr,A.xb,A.z5,A.yY,A.yT,A.yQ,A.yU,A.yP,A.yV,A.yO,A.yW,A.yN,A.yX,A.yM,A.z1,A.z0,A.z_,A.yZ,A.zv,A.zu,A.zn,A.zk,A.zG,A.zE,A.zH,A.zD,A.zB,A.zA,A.zC,A.zx,A.zX,A.zW,A.A_,A.zV,A.A0,A.A1,A.zU,A.A2,A.A3,A.Aa,A.A8,A.Ab,A.A7,A.Ac,A.A6,A.As,A.Ah,A.At,A.Ap,A.Au,A.Ao,A.Ax,A.An,A.Ay,A.Am,A.Az,A.Al,A.AA,A.Ak,A.AB,A.Aj,A.AD,A.Ai,A.AE,A.Ag,A.Av,A.Af,A.Aw,A.Ae,A.AT,A.AW,A.AS,A.AX,A.AR,A.AY,A.AQ,A.AK,A.AI,A.BE,A.BY,A.C8,A.C5,A.Bl,A.Bk,A.Bm,A.Bj,A.Bh,A.Bi,A.Bd,A.Be,A.B9,A.Bc,A.B2,A.B3,A.BQ,A.BR,A.BS,A.Cb,A.CT,A.w5,A.vT,A.vR,A.vS,A.vV,A.vW,A.vX,A.vU,A.ya,A.yt,A.yu,A.yq,A.yw,A.yD,A.yn,A.yc,A.yd,A.yb,A.ym,A.yy,A.ye,A.zd,A.zc,A.za,A.Ck,A.Cj,A.o5])
p(A.N,[A.Q,A.ds,A.bb,A.bU,A.aG,A.h3])
p(A.Q,[A.dD,A.U,A.cE,A.jK])
q(A.dr,A.bV)
q(A.fb,A.dE)
q(A.e6,A.cG)
q(A.dq,A.bS)
p(A.aT,[A.eH,A.d8,A.ce])
q(A.C,A.eH)
p(A.d8,[A.av,A.eI,A.eJ])
p(A.ce,[A.cf,A.eK,A.cg,A.d9,A.hk])
p(A.e4,[A.a9,A.cs])
p(A.cF,[A.f8,A.hn])
q(A.e5,A.f8)
q(A.cv,A.ij)
q(A.fy,A.cL)
p(A.j5,[A.j_,A.e1])
p(A.bk,[A.fk,A.fj,A.h8])
q(A.d0,A.d1)
p(A.fu,[A.iw,A.aW])
p(A.aW,[A.hd,A.hf])
q(A.he,A.hd)
q(A.ft,A.he)
q(A.hg,A.hf)
q(A.bt,A.hg)
p(A.ft,[A.ix,A.iy])
p(A.bt,[A.iz,A.iA,A.iB,A.iC,A.fv,A.fw,A.cz])
q(A.eM,A.jz)
q(A.aH,A.ew)
p(A.aS,[A.dC,A.hq,A.fY,A.hb,A.fZ])
q(A.d5,A.eL)
q(A.ex,A.hq)
q(A.ey,A.fT)
p(A.cP,[A.dK,A.js])
q(A.hc,A.d5)
q(A.h5,A.h2)
p(A.hn,[A.dO,A.c2])
q(A.hz,A.fp)
q(A.dH,A.hz)
p(A.cq,[A.cX,A.hV,A.iq])
p(A.cX,[A.hS,A.it,A.jd])
p(A.i4,[A.Bt,A.Bs,A.lM,A.mR,A.mQ,A.nB,A.nA])
p(A.Bt,[A.ky,A.mT])
p(A.Bs,[A.kx,A.mS])
q(A.jj,A.lS)
q(A.ir,A.fl)
q(A.z7,A.z8)
p(A.bN,[A.en,A.ii])
q(A.jn,A.hA)
q(A.iN,A.dl)
p(A.vP,[A.ne,A.fF,A.eC,A.br,A.c6,A.aJ,A.bO,A.ct,A.bF])
q(A.hX,A.hW)
q(A.e2,A.dC)
q(A.iM,A.f0)
p(A.lP,[A.iO,A.fJ])
q(A.j0,A.fJ)
q(A.f3,A.a_)
q(A.hQ,A.jg)
q(A.jk,A.hQ)
q(A.f6,A.jk)
p(A.bD,[A.jt,A.ib,A.jv,A.jR,A.jx])
q(A.ju,A.jt)
q(A.i9,A.ju)
q(A.jw,A.jv)
q(A.bR,A.jw)
q(A.jS,A.jR)
q(A.iP,A.jS)
p(A.ab,[A.eq,A.hj,A.dp,A.es,A.dv,A.hl,A.cJ])
q(A.fA,A.eq)
p(A.P,[A.fm,A.f1,A.fs])
q(A.ef,A.fm)
p(A.ef,[A.jQ,A.j6])
q(A.jl,A.k0)
p(A.hu,[A.vO,A.B_])
q(A.j2,A.jY)
q(A.jX,A.j2)
q(A.ei,A.fs)
p(A.ei,[A.ia,A.jD,A.hm])
q(A.i8,A.ia)
q(A.iv,A.ec)
q(A.bw,A.iv)
p(A.f1,[A.iY,A.iZ])
q(A.e8,A.nq)
p(A.e8,[A.iK,A.jc,A.je])
q(A.ie,A.iV)
p(A.ep,[A.eD,A.iW])
q(A.eo,A.iX)
q(A.cH,A.iW)
q(A.j1,A.eo)
q(A.jy,A.fZ)
p(A.e0,[A.ih,A.i_,A.fO])
p(A.ag,[A.M,A.k,A.ee,A.ff,A.e3,A.f9,A.f,A.dA,A.as,A.bG,A.bd,A.dm,A.fG])
p(A.cJ,[A.d4,A.bE,A.e7,A.ed])
p(A.be,[A.hr,A.jB,A.jH,A.jL])
s(A.eu,A.cb)
s(A.hD,A.K)
s(A.hd,A.K)
s(A.he,A.at)
s(A.hf,A.K)
s(A.hg,A.at)
s(A.d5,A.fS)
s(A.hz,A.jZ)
s(A.jk,A.i2)
s(A.jt,A.cy)
s(A.ju,A.cu)
s(A.jv,A.cy)
s(A.jw,A.cu)
s(A.jR,A.cy)
s(A.jS,A.cu)
s(A.k0,A.ou)
s(A.jY,A.j3)
s(A.jg,A.iR)
r(A.ei,A.bv)
r(A.ef,A.bv)})()
var v={G:typeof self!="undefined"?self:globalThis,typeUniverse:{eC:new Map(),tR:{},eT:{},tPV:{},sEA:[]},mangledGlobalNames:{d:"int",J:"double",aa:"num",b:"String",A:"bool",ao:"Null",E:"List",F:"Object",B:"Map",a2:"JSObject"},mangledNames:{},types:["~()","a3<~>()","A(B<b,@>)","b(B<b,@>)","~(b)","~(a2)","a3<B<b,@>?>()","b(E<b>)","A(b)","b(b)","ao()","ao(a2)","a3<A>()","b(F?)","cC?(b,d)","~(P)","f()","d()","E<f>()","b(c8)","A(a2)","~(A)","A(F?)","aV()","+(b,b,b)(b)","d(b)","d(d,d)","b(d)","A(aM)","~(~())","a3<~>(b)","~(B<b,@>)","b8(d,d)","a3<~>(B<b,@>,b)","a3<~>(B<b,@>)","~(@)","A(+(b,b))","d2(d)","d(F?)","A(f)","B<b,@>?(b)","F?(B<b,@>)","aa(aa,B<b,@>)","b(V<b,b>)","E<f>(d,d)","A(F?,F?)","d(d,B<b,@>)","0^(0^,0^)<aa>","b?(b)","J(J,J)","E<b>(b)","a3<~>(b,E<d>)","J(J)","A(J)","b(+(J,J))","A(aR)","@()","b?(b?)","b?(d)","A(bF)","~(F?,F?)","~(d0)","~(F,bl)","ao(F)","ao(@)","A(bQ)","ab()","d(@,@)","@(@)","A(b,@)","~(b,b)","~(E<d>)","eh()","a3<~>(d)","ao(@,bl)","~(d,@)","~(F[bl?])","+(B<b,@>,+(d,d,d,d))?(d,d)","A(+(B<b,@>,+(d,d,d,d)))","J?(d)","dB?(d,d)","ao(~())","a3<~>(b,b,b)","a3<~>([B<b,@>?])","~(b,~(a2))","ao(F,bl)","F?(b?)","a3<~>({at:d?})","B<b,@>(b,b,B<b,@>[B<b,@>?])","A(+(b,b,b,B<b,@>))","A(bO)","V<b,b>(b,b)","J(F?)","~(B<b,@>?)","E<B<b,@>>(F?)","E<b>(F?)","P?(P?)","cW(d,P?)","~(@,@)","@(@,b)","b(b?)","F?(B<b,@>,b)","B<b,@>([B<b,@>])","~(b?[B<b,@>?])","~(b,A?{add:A})","E<f>(B<b,@>)","b?()","E<ag>()","ag(b,b,~(b){tip:b?})","d(bz)","E<f>(B<b,@>,d)","@(b)","B<b,@>(B<b,@>)","bQ()","F(bz)","~(J)","b()","F(aM)","b8()","d(aM,aM)","~(b,d)","f(b,b[b])","f?(b)","ag(ag)","~(+file,how,key,values(b,b,E<b>,A))","~(b,E<d>)","a3<~>(F?)","d(b[c9<b>])","E<bz>(V<F,E<aM>>)","d(B<b,@>,B<b,@>)","E<+(J,J)>(b,b)","cH()","d(B<b,@>,A(B<b,@>))","E<B<b,@>>(B<b,@>)","d(V<b,d>,V<b,d>)","b(V<b,d>)","d(b,b)","a3<~>(E<B<b,@>>,b)","a3<b?>(b[b])","a3<~>(~)","~(F)","~(fM)","B<b,@>(F)","b(b(b))","@(B<b,@>)","b(B<b,b>)","~(F?)","cC?(d,E<+(b,b)>)","0&()","b(b?,b)","b(b_)","p<f>(p<ag>)","0&(b,d?)","F?(F?)","A(b,b)","~(b?)","~(b,f,b)","~(p<ag>,b)","a3<~>(+(b,b?)?)","d?(b)","ao(~)","ab(f)","~(aa,aa,E<f>)","d(+(d,d,+(b,b,~())),+(d,d,+(b,b,~())))","A(dw)","ao(a2?)","A(ej[d])","J(d)","~(a2,d)","ab(d,d)","A(+(b,b,~()))","b?(dB)","~(aR)","ao(b,b[F?])","d(+(d,b),+(d,b))","f(b,b,aa,aa)","~(n3<E<d>>)","d(P,P)","ab(ag)","aa(aa,aa)"],interceptorsByTag:null,leafTags:null,arrayRti:Symbol("$ti"),rttc:{"2;":(a,b)=>c=>c instanceof A.C&&a.b(c.a)&&b.b(c.b),"3;":(a,b,c)=>d=>d instanceof A.av&&a.b(d.a)&&b.b(d.b)&&c.b(d.c),"3;cursor,n,text":(a,b,c)=>d=>d instanceof A.eI&&a.b(d.a)&&b.b(d.b)&&c.b(d.c),"3;text,values,why":(a,b,c)=>d=>d instanceof A.eJ&&a.b(d.a)&&b.b(d.b)&&c.b(d.c),"4;":a=>b=>b instanceof A.cf&&A.k9(a,b.a),"4;cursor,item,name,text":a=>b=>b instanceof A.eK&&A.k9(a,b.a),"4;file,how,key,values":a=>b=>b instanceof A.cg&&A.k9(a,b.a),"4;header,name,range,sheet":a=>b=>b instanceof A.d9&&A.k9(a,b.a),"4;item,name,text,why":a=>b=>b instanceof A.hk&&A.k9(a,b.a)}}
A.Kj(v.typeUniverse,JSON.parse('{"cx":"d_","iJ":"d_","dG":"d_","MQ":"d1","im":{"A":[],"aj":[]},"fh":{"ao":[],"aj":[]},"fi":{"a2":[]},"d_":{"a2":[]},"O":{"E":["1"],"N":["1"],"a2":[],"p":["1"],"aU":["1"]},"il":{"fE":[]},"mO":{"O":["1"],"E":["1"],"N":["1"],"a2":[],"p":["1"],"aU":["1"]},"bq":{"a4":["1"]},"e9":{"J":[],"aa":[],"ax":["aa"]},"fg":{"J":[],"d":[],"aa":[],"ax":["aa"],"aj":[]},"io":{"J":[],"aa":[],"ax":["aa"],"aj":[]},"cw":{"b":[],"ax":["b"],"ej":[],"aU":["@"],"aj":[]},"d6":{"p":["2"]},"f4":{"a4":["2"]},"di":{"d6":["1","2"],"p":["2"],"p.E":"2"},"fX":{"di":["1","2"],"d6":["1","2"],"N":["2"],"p":["2"],"p.E":"2"},"fU":{"K":["2"],"E":["2"],"d6":["1","2"],"N":["2"],"p":["2"]},"cp":{"fU":["1","2"],"K":["2"],"E":["2"],"d6":["1","2"],"N":["2"],"p":["2"],"K.E":"2","p.E":"2"},"dj":{"a0":["3","4"],"B":["3","4"],"a0.K":"3","a0.V":"4"},"cZ":{"an":[]},"bP":{"K":["d"],"cb":["d"],"E":["d"],"N":["d"],"p":["d"],"K.E":"d","cb.E":"d"},"N":{"p":["1"]},"Q":{"N":["1"],"p":["1"]},"dD":{"Q":["1"],"N":["1"],"p":["1"],"p.E":"1","Q.E":"1"},"S":{"a4":["1"]},"bV":{"p":["2"],"p.E":"2"},"dr":{"bV":["1","2"],"N":["2"],"p":["2"],"p.E":"2"},"fr":{"a4":["2"]},"U":{"Q":["2"],"N":["2"],"p":["2"],"p.E":"2","Q.E":"2"},"y":{"p":["1"],"p.E":"1"},"cN":{"a4":["1"]},"dt":{"p":["2"],"p.E":"2"},"fe":{"a4":["2"]},"dE":{"p":["1"],"p.E":"1"},"fb":{"dE":["1"],"N":["1"],"p":["1"],"p.E":"1"},"dF":{"a4":["1"]},"cG":{"p":["1"],"p.E":"1"},"e6":{"cG":["1"],"N":["1"],"p":["1"],"p.E":"1"},"fH":{"a4":["1"]},"ds":{"N":["1"],"p":["1"],"p.E":"1"},"fc":{"a4":["1"]},"fP":{"p":["1"],"p.E":"1"},"fQ":{"a4":["1"]},"dx":{"p":["1"],"p.E":"1"},"fx":{"a4":["1"]},"bS":{"p":["+(d,1)"],"p.E":"+(d,1)"},"dq":{"bS":["1"],"N":["+(d,1)"],"p":["+(d,1)"],"p.E":"+(d,1)"},"a6":{"a4":["+(d,1)"]},"eu":{"K":["1"],"cb":["1"],"E":["1"],"N":["1"],"p":["1"]},"cE":{"Q":["1"],"N":["1"],"p":["1"],"p.E":"1","Q.E":"1"},"C":{"eH":[],"aT":[]},"av":{"d8":[],"aT":[]},"eI":{"d8":[],"aT":[]},"eJ":{"d8":[],"aT":[]},"cf":{"ce":[],"aT":[]},"eK":{"ce":[],"aT":[]},"cg":{"ce":[],"aT":[]},"d9":{"ce":[],"aT":[]},"hk":{"ce":[],"aT":[]},"e4":{"B":["1","2"]},"a9":{"e4":["1","2"],"B":["1","2"]},"h7":{"p":["1"],"p.E":"1"},"dP":{"a4":["1"]},"cs":{"e4":["1","2"],"B":["1","2"]},"f8":{"cF":["1"],"c9":["1"],"N":["1"],"p":["1"]},"e5":{"f8":["1"],"cF":["1"],"c9":["1"],"N":["1"],"p":["1"]},"ij":{"b9":[],"cr":[]},"cv":{"b9":[],"cr":[]},"fy":{"cL":[],"an":[]},"ip":{"an":[]},"j8":{"an":[]},"iF":{"aP":[]},"ho":{"bl":[]},"b9":{"cr":[]},"i0":{"b9":[],"cr":[]},"i1":{"b9":[],"cr":[]},"j5":{"b9":[],"cr":[]},"j_":{"b9":[],"cr":[]},"e1":{"b9":[],"cr":[]},"iQ":{"an":[]},"bk":{"a0":["1","2"],"iu":["1","2"],"B":["1","2"],"a0.K":"1","a0.V":"2"},"bb":{"N":["1"],"p":["1"],"p.E":"1"},"fo":{"a4":["1"]},"bU":{"N":["1"],"p":["1"],"p.E":"1"},"bT":{"a4":["1"]},"aG":{"N":["V<1,2>"],"p":["V<1,2>"],"p.E":"V<1,2>"},"fn":{"a4":["V<1,2>"]},"fk":{"bk":["1","2"],"a0":["1","2"],"iu":["1","2"],"B":["1","2"],"a0.K":"1","a0.V":"2"},"fj":{"bk":["1","2"],"a0":["1","2"],"iu":["1","2"],"B":["1","2"],"a0.K":"1","a0.V":"2"},"eH":{"aT":[]},"d8":{"aT":[]},"ce":{"aT":[]},"c5":{"It":[],"ej":[]},"eG":{"fB":[],"c8":[]},"jf":{"p":["fB"],"p.E":"fB"},"ev":{"a4":["fB"]},"er":{"c8":[]},"jU":{"p":["c8"],"p.E":"c8"},"jV":{"a4":["c8"]},"d0":{"d1":[],"a2":[],"f2":[],"aj":[]},"cz":{"bt":[],"et":[],"K":["d"],"aW":["d"],"E":["d"],"bs":["d"],"N":["d"],"a2":[],"ay":[],"aU":["d"],"p":["d"],"at":["d"],"aj":[],"K.E":"d","at.E":"d"},"d1":{"a2":[],"f2":[],"aj":[]},"fu":{"a2":[],"ay":[]},"k_":{"f2":[]},"iw":{"lT":[],"a2":[],"ay":[],"aj":[]},"aW":{"bs":["1"],"a2":[],"ay":[],"aU":["1"]},"ft":{"K":["J"],"aW":["J"],"E":["J"],"bs":["J"],"N":["J"],"a2":[],"ay":[],"aU":["J"],"p":["J"],"at":["J"]},"bt":{"K":["d"],"aW":["d"],"E":["d"],"bs":["d"],"N":["d"],"a2":[],"ay":[],"aU":["d"],"p":["d"],"at":["d"]},"ix":{"mg":[],"K":["J"],"aW":["J"],"E":["J"],"bs":["J"],"N":["J"],"a2":[],"ay":[],"aU":["J"],"p":["J"],"at":["J"],"aj":[],"K.E":"J","at.E":"J"},"iy":{"mh":[],"K":["J"],"aW":["J"],"E":["J"],"bs":["J"],"N":["J"],"a2":[],"ay":[],"aU":["J"],"p":["J"],"at":["J"],"aj":[],"K.E":"J","at.E":"J"},"iz":{"bt":[],"mJ":[],"K":["d"],"aW":["d"],"E":["d"],"bs":["d"],"N":["d"],"a2":[],"ay":[],"aU":["d"],"p":["d"],"at":["d"],"aj":[],"K.E":"d","at.E":"d"},"iA":{"bt":[],"mK":[],"K":["d"],"aW":["d"],"E":["d"],"bs":["d"],"N":["d"],"a2":[],"ay":[],"aU":["d"],"p":["d"],"at":["d"],"aj":[],"K.E":"d","at.E":"d"},"iB":{"bt":[],"mL":[],"K":["d"],"aW":["d"],"E":["d"],"bs":["d"],"N":["d"],"a2":[],"ay":[],"aU":["d"],"p":["d"],"at":["d"],"aj":[],"K.E":"d","at.E":"d"},"iC":{"bt":[],"nu":[],"K":["d"],"aW":["d"],"E":["d"],"bs":["d"],"N":["d"],"a2":[],"ay":[],"aU":["d"],"p":["d"],"at":["d"],"aj":[],"K.E":"d","at.E":"d"},"fv":{"bt":[],"nv":[],"K":["d"],"aW":["d"],"E":["d"],"bs":["d"],"N":["d"],"a2":[],"ay":[],"aU":["d"],"p":["d"],"at":["d"],"aj":[],"K.E":"d","at.E":"d"},"fw":{"bt":[],"nw":[],"K":["d"],"aW":["d"],"E":["d"],"bs":["d"],"N":["d"],"a2":[],"ay":[],"aU":["d"],"p":["d"],"at":["d"],"aj":[],"K.E":"d","at.E":"d"},"ht":{"IF":[]},"jz":{"an":[]},"eM":{"cL":[],"an":[]},"hs":{"fM":[]},"fR":{"f7":["1"]},"dS":{"a4":["1"]},"ch":{"p":["1"],"p.E":"1"},"b6":{"an":[]},"ew":{"f7":["1"]},"aH":{"ew":["1"],"f7":["1"]},"Z":{"a3":["1"]},"dC":{"aS":["1"]},"eL":{"E8":["1"],"d7":["1"]},"d5":{"fS":["1"],"eL":["1"],"E8":["1"],"d7":["1"]},"ex":{"hq":["1"],"aS":["1"],"aS.T":"1"},"ey":{"fT":["1"],"d3":["1"],"d7":["1"]},"fT":{"d3":["1"],"d7":["1"]},"hq":{"aS":["1"]},"dK":{"cP":["1"]},"js":{"cP":["@"]},"jr":{"cP":["@"]},"eB":{"d3":["1"]},"fY":{"aS":["1"],"aS.T":"1"},"hb":{"aS":["1"],"aS.T":"1"},"hc":{"d5":["1"],"fS":["1"],"eL":["1"],"n3":["1"],"E8":["1"],"d7":["1"]},"h2":{"a0":["1","2"],"B":["1","2"]},"h5":{"h2":["1","2"],"a0":["1","2"],"B":["1","2"],"a0.K":"1","a0.V":"2"},"h3":{"N":["1"],"p":["1"],"p.E":"1"},"h4":{"a4":["1"]},"h8":{"bk":["1","2"],"a0":["1","2"],"iu":["1","2"],"B":["1","2"],"a0.K":"1","a0.V":"2"},"dO":{"cF":["1"],"c9":["1"],"N":["1"],"p":["1"]},"cQ":{"a4":["1"]},"c2":{"cF":["1"],"Fe":["1"],"c9":["1"],"N":["1"],"p":["1"]},"dQ":{"a4":["1"]},"K":{"E":["1"],"N":["1"],"p":["1"]},"a0":{"B":["1","2"]},"fp":{"B":["1","2"]},"dH":{"hz":["1","2"],"fp":["1","2"],"jZ":["1","2"],"B":["1","2"]},"cF":{"c9":["1"],"N":["1"],"p":["1"]},"hn":{"cF":["1"],"c9":["1"],"N":["1"],"p":["1"]},"cX":{"cq":["b","E<d>"]},"jJ":{"a0":["b","@"],"B":["b","@"],"a0.K":"b","a0.V":"@"},"jK":{"Q":["b"],"N":["b"],"p":["b"],"p.E":"b","Q.E":"b"},"hS":{"cX":[],"cq":["b","E<d>"]},"hV":{"cq":["E<d>","b"]},"fl":{"an":[]},"ir":{"an":[]},"iq":{"cq":["F?","b"]},"it":{"cX":[],"cq":["b","E<d>"]},"jd":{"cX":[],"cq":["b","E<d>"]},"b_":{"ax":["b_"]},"J":{"aa":[],"ax":["aa"]},"c4":{"ax":["c4"]},"d":{"aa":[],"ax":["aa"]},"E":{"N":["1"],"p":["1"]},"aa":{"ax":["aa"]},"fB":{"c8":[]},"c9":{"N":["1"],"p":["1"]},"b":{"ax":["b"],"ej":[]},"hT":{"an":[]},"cL":{"an":[]},"bN":{"an":[]},"en":{"an":[]},"ii":{"an":[]},"fN":{"an":[]},"j7":{"an":[]},"cI":{"an":[]},"i3":{"an":[]},"iG":{"an":[]},"fI":{"an":[]},"jA":{"aP":[]},"bj":{"aP":[]},"jW":{"bl":[]},"au":{"IA":[]},"hA":{"j9":[]},"bJ":{"j9":[]},"jn":{"j9":[]},"iE":{"aP":[]},"a_":{"B":["2","3"]},"iN":{"aP":[]},"hW":{"F_":[]},"hX":{"F_":[]},"e2":{"dC":["E<d>"],"aS":["E<d>"],"aS.T":"E<d>","dC.T":"E<d>"},"dl":{"aP":[]},"iM":{"f0":[]},"j0":{"fJ":[]},"f3":{"a_":["b","b","1"],"B":["b","1"],"a_.K":"b","a_.V":"1","a_.C":"b"},"f6":{"hQ":[]},"bD":{"fC":[]},"i9":{"cy":[],"cu":[],"bD":[],"Fr":[],"fC":[]},"ib":{"bD":[],"Ft":[],"fC":[]},"bR":{"cy":[],"cu":[],"bD":[],"Fs":[],"fC":[]},"iP":{"cy":[],"cu":[],"bD":[],"fC":[]},"fA":{"eq":[],"ab":[]},"hj":{"ab":[]},"jQ":{"bv":[],"P":[],"b7":[]},"jx":{"bD":[],"fC":[]},"jX":{"j2":[]},"P":{"b7":[]},"MP":{"P":[],"b7":[]},"MR":{"P":[],"b7":[]},"cJ":{"ab":[]},"f1":{"P":[],"b7":[]},"dp":{"ab":[]},"i8":{"bv":[],"P":[],"b7":[]},"ia":{"bv":[],"P":[],"b7":[]},"es":{"ab":[]},"j6":{"bv":[],"P":[],"b7":[]},"dv":{"ab":[]},"jD":{"bv":[],"P":[],"b7":[]},"hl":{"ab":[]},"hm":{"bv":[],"P":[],"b7":[]},"iv":{"ec":[]},"bw":{"ec":[]},"fm":{"P":[],"b7":[]},"fs":{"P":[],"b7":[]},"ei":{"bv":[],"P":[],"b7":[]},"ef":{"bv":[],"P":[],"b7":[]},"iY":{"P":[],"b7":[]},"eq":{"ab":[]},"iZ":{"P":[],"b7":[]},"iI":{"aP":[]},"iK":{"e8":[]},"jc":{"e8":[]},"je":{"e8":[]},"ie":{"bX":[],"ax":["bX"]},"eD":{"cH":[],"ca":[],"ax":["ca"]},"bX":{"ax":["bX"]},"iV":{"bX":[],"ax":["bX"]},"ca":{"ax":["ca"]},"iW":{"ca":[],"ax":["ca"]},"iX":{"aP":[]},"eo":{"bj":[],"aP":[]},"ep":{"ca":[],"ax":["ca"]},"cH":{"ca":[],"ax":["ca"]},"j1":{"bj":[],"aP":[]},"fZ":{"aS":["1"]},"jy":{"fZ":["1"],"aS":["1"],"aS.T":"1"},"h_":{"d3":["1"]},"du":{"aP":[]},"ih":{"e0":[]},"i_":{"e0":[]},"f":{"ag":[]},"M":{"ag":[]},"k":{"ag":[]},"ee":{"ag":[]},"ff":{"ag":[]},"e3":{"ag":[]},"f9":{"ag":[]},"dA":{"ag":[]},"as":{"ag":[]},"bG":{"ag":[]},"bd":{"ag":[]},"dm":{"ag":[]},"fG":{"ag":[]},"dy":{"DO":[]},"hO":{"DO":[]},"d4":{"cJ":[],"ab":[]},"bE":{"cJ":[],"ab":[]},"e7":{"cJ":[],"ab":[]},"ed":{"cJ":[],"ab":[]},"hr":{"be":["d4"],"be.T":"d4"},"jB":{"be":["bE"],"be.T":"bE"},"jH":{"be":["e7"],"be.T":"e7"},"jL":{"be":["ed"],"be.T":"ed"},"fO":{"e0":[]},"lT":{"ay":[]},"mL":{"E":["d"],"N":["d"],"ay":[],"p":["d"]},"et":{"E":["d"],"N":["d"],"ay":[],"p":["d"]},"nw":{"E":["d"],"N":["d"],"ay":[],"p":["d"]},"mJ":{"E":["d"],"N":["d"],"ay":[],"p":["d"]},"nu":{"E":["d"],"N":["d"],"ay":[],"p":["d"]},"mK":{"E":["d"],"N":["d"],"ay":[],"p":["d"]},"nv":{"E":["d"],"N":["d"],"ay":[],"p":["d"]},"mg":{"E":["J"],"N":["J"],"ay":[],"p":["J"]},"mh":{"E":["J"],"N":["J"],"ay":[],"p":["J"]}}'))
A.Ki(v.typeUniverse,JSON.parse('{"eu":1,"hD":2,"aW":1,"cP":1,"hn":1,"i4":2,"j3":1}'))
var u={v:"\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\u03f6\x00\u0404\u03f4 \u03f4\u03f6\u01f6\u01f6\u03f6\u03fc\u01f4\u03ff\u03ff\u0584\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u05d4\u01f4\x00\u01f4\x00\u0504\u05c4\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u0400\x00\u0400\u0200\u03f7\u0200\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u0200\u0200\u0200\u03f7\x00",s:" must not be greater than the number of characters in the file, ",l:"Cannot extract a file path from a URI with a fragment component",y:"Cannot extract a file path from a URI with a query component",j:"Cannot extract a non-Windows file path from a file URI with an authority",c:"Error handler must accept one Object or one Object and a StackTrace as arguments, and return a value of the returned future's type",x:"Text nodes cannot have children removed from them.",m:"Was die Formel erg\xe4be: Die Spalte zeigt es schon, \xfcbernommen ist es noch nicht. Ein Klick auf einen Spaltenkopf schreibt die Spalte in die Formel."}
var t=(function rtii(){var s=A.az
return{bm:s("@<~>"),q:s("f"),A:s("b6"),lo:s("f2"),fW:s("lT"),kj:s("f3<b>"),c0:s("bO"),e:s("bP"),fo:s("bQ"),ja:s("ax<@>"),d6:s("f7<B<b,@>>"),kn:s("f7<F?>"),aI:s("ab"),w:s("a9<b,b>"),lq:s("e5<b>"),cs:s("b_"),x:s("dp"),jS:s("c4"),V:s("N<@>"),R:s("P"),fz:s("an"),lL:s("id"),mA:s("aP"),d9:s("bE"),pk:s("mg"),kI:s("mh"),lW:s("bj"),gF:s("dv"),c:s("cr"),dl:s("a3<~>()"),fh:s("cu"),id:s("cv<J>"),m6:s("mJ"),jK:s("mK"),jx:s("mL"),d7:s("p<ag>"),bq:s("p<b>"),e7:s("p<@>"),fm:s("p<d>"),h:s("O<f>"),bZ:s("O<b8>"),iT:s("O<bQ>"),i:s("O<ab>"),as:s("O<i7>"),he:s("O<fa>"),il:s("O<P>"),d:s("O<a2>"),G:s("O<aV>"),E:s("O<E<b>>"),ic:s("O<B<b,F>>"),r:s("O<B<b,b>>"),t:s("O<B<b,@>>"),ke:s("O<B<b,F?>>"),kU:s("O<dw>"),aA:s("O<cz>"),J:s("O<F>"),T:s("O<ag>"),bh:s("O<+(B<b,@>,+(d,d,d,d))>"),I:s("O<+(b,b)>"),fU:s("O<+(J,J)>"),n8:s("O<+(d,+(b,b,~()))>"),fR:s("O<+(d,b)>"),cY:s("O<+(b,b,b)>"),gm:s("O<+(b,b,~())>"),mD:s("O<+(b,J,b)>"),jb:s("O<+(d,d,+(b,b,~()))>"),fB:s("O<+(b,b,b,B<b,@>)>"),bW:s("O<ai>"),kN:s("O<aR>"),s:s("O<b>"),n7:s("O<fM>"),g7:s("O<aM>"),dg:s("O<bz>"),gk:s("O<J>"),dG:s("O<@>"),_:s("O<d>"),kC:s("O<a2?>"),dM:s("O<F?>"),o:s("O<b?>"),g2:s("O<aa>"),f7:s("O<~()>"),iy:s("aU<@>"),B:s("fh"),m:s("a2"),U:s("cx"),dX:s("bs<@>"),er:s("ec"),nB:s("bF"),de:s("E<f>"),kT:s("E<ab>"),jB:s("E<P>"),bO:s("E<E<b>>"),p:s("E<B<b,@>>"),ez:s("E<F>"),lX:s("E<+(b,b)>"),bG:s("E<+(b,b,~())>"),a:s("E<b>"),j:s("E<@>"),L:s("E<d>"),kS:s("E<F?>"),eU:s("E<aM?>"),gc:s("V<b,b>"),jA:s("V<b,d>"),lO:s("V<F,E<aM>>"),je:s("B<b,b>"),P:s("B<b,@>"),f:s("B<@,@>"),lb:s("B<b,F?>"),d2:s("B<F?,F?>"),gQ:s("U<b,b>"),iZ:s("U<b,@>"),iu:s("U<b,d>"),aN:s("U<J,J>"),br:s("eh"),jT:s("dw"),mV:s("cy"),o1:s("n3<E<d>>"),eb:s("d0"),aj:s("bt"),hD:s("cz"),lJ:s("dx<a2>"),ia:s("dx<b>"),b:s("ao"),K:s("F"),j9:s("ag"),m4:s("ej"),lZ:s("MS"),aK:s("+()"),gv:s("+(E<B<b,@>>,E<d>)"),jh:s("+(B<b,@>,+(d,d,d,d))"),O:s("+(b,b)"),aL:s("+(J,J)"),hP:s("+(d,+(b,b,~()))"),bP:s("+(d,b)"),gn:s("+(d,d)"),fe:s("+(F?,F?)"),c4:s("+(b,b,~())"),kO:s("+(J,J,J)"),bS:s("+(d,d,+(b,b,~()))"),e0:s("+(F?,F?,F?)"),gE:s("+(aa,aa,E<f>)"),aY:s("+(b,b,b,B<b,@>)"),eu:s("+file,how,key,values(b,b,E<b>,A)"),kp:s("+(F?,F?,F?,F?)"),lu:s("fB"),bY:s("Fr"),mj:s("Fs"),fX:s("bv"),e8:s("Ft"),cD:s("iO"),ge:s("aR"),gi:s("c9<b>"),hq:s("bX"),hs:s("ca"),ol:s("cH"),l:s("bl"),mi:s("cJ"),ft:s("eq"),hL:s("fJ"),N:s("b"),po:s("b(c8)"),gL:s("b(b)"),oI:s("es"),hU:s("fM"),aJ:s("aj"),do:s("cL"),jv:s("ay"),hM:s("nu"),mC:s("nv"),nn:s("nw"),ev:s("et"),cx:s("dG"),ph:s("dH<b,b>"),jJ:s("j9"),mf:s("bw<a2>"),o0:s("bw<dz>"),mN:s("bw<b>"),gI:s("bw<d>"),mX:s("y<f>"),o8:s("y<bO>"),fM:s("y<bF>"),g3:s("y<+(b,b)>"),gV:s("y<+(b,b,b,B<b,@>)>"),D:s("y<b>"),lS:s("fP<b>"),du:s("aH<B<b,@>>"),iq:s("aH<et>"),mE:s("aH<F?>"),ep:s("aH<+(b,E<d>)?>"),jk:s("aH<b?>"),ou:s("aH<~>"),oU:s("d5<E<d>>"),gX:s("jy<a2>"),dL:s("Z<B<b,@>>"),jz:s("Z<et>"),j_:s("Z<@>"),hy:s("Z<d>"),ny:s("Z<F?>"),ln:s("Z<+(b,E<d>)?>"),aq:s("Z<b?>"),cU:s("Z<~>"),C:s("aM"),mp:s("h5<F?,F?>"),nR:s("bz"),e6:s("hb<E<d>>"),pj:s("hj"),cf:s("hl"),d1:s("hp<F?>"),h9:s("ch<f>"),kP:s("ch<a2>"),y:s("A"),cj:s("A(f)"),l4:s("A(bO)"),bD:s("A(a2)"),ms:s("A(bF)"),kd:s("A(B<b,@>)"),iW:s("A(F)"),kz:s("A(+(b,b))"),k7:s("A(+(b,b,b,B<b,@>))"),k:s("A(b)"),aP:s("A(aM)"),W:s("J"),f3:s("J(J)"),z:s("@"),mY:s("@()"),mq:s("@(F)"),ng:s("@(F,bl)"),ha:s("@(b)"),S:s("d"),nI:s("d(b)"),n2:s("bD?"),c_:s("P?"),gK:s("a3<ao>?"),mU:s("a2?"),g:s("E<@>?"),lG:s("B<b,b>?"),Q:s("B<b,@>?"),Y:s("B<@,@>?"),bN:s("B<b,B<b,@>>?"),oq:s("B<b,~(a2)>?"),eo:s("cz?"),X:s("F?"),a9:s("+(b,b?)?"),cR:s("+(b,B<b,@>,b_)?"),ak:s("+text,values,why(b,B<d,@>?,b?)?"),bz:s("+file,how,key,values(b,b,E<b>,A)?"),an:s("c9<P>?"),fw:s("bl?"),u:s("b?"),bo:s("b(B<b,@>)?"),jt:s("b(c8)?"),nh:s("et?"),lT:s("cP<@>?"),F:s("c1<@,@>?"),dd:s("aM?"),nF:s("jM?"),o9:s("A?"),jX:s("J?"),aV:s("d?"),ae:s("aa?"),Z:s("~()?"),aT:s("~(B<b,@>)?"),ov:s("~(b)?"),n:s("aa"),H:s("~"),M:s("~()"),p9:s("~(P)"),v:s("~(a2)"),nw:s("~(E<d>)"),i6:s("~(F)"),b9:s("~(F,bl)"),eF:s("~(b)"),lc:s("~(b,@)"),my:s("~(fM)"),lD:s("~(d,@)")}})();(function constants(){var s=hunkHelpers.makeConstList
B.bb=J.ik.prototype
B.b=J.O.prototype
B.e=J.fg.prototype
B.f=J.e9.prototype
B.a=J.cw.prototype
B.bc=J.cx.prototype
B.bd=J.fi.prototype
B.ae=A.fv.prototype
B.P=A.cz.prototype
B.aK=J.iJ.prototype
B.ai=J.dG.prototype
B.d=s([],t.h)
B.c=new A.aJ(0,"plain")
B.z=new A.f(null,null,null,B.d,null,"",null,null,!1,!1,null,null,B.c)
B.aU=new A.kx(!1,127)
B.aV=new A.ky(127)
B.b6=new A.fY(A.az("fY<E<d>>"))
B.aW=new A.e2(B.b6)
B.ak=new A.cv(A.GO(),t.id)
B.aX=new A.cv(A.GO(),A.az("cv<d>"))
B.aj=new A.cv(A.Mq(),t.id)
B.eV=new A.lM()
B.aY=new A.hV()
B.al=new A.fc(A.az("fc<0&>"))
B.M=new A.ff()
B.am=function getTagFallback(o) {
  var s = Object.prototype.toString.call(o);
  return s.substring(8, s.length - 1);
}
B.aZ=function() {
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
B.b3=function(getTagFallback) {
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
B.b_=function(hooks) {
  if (typeof dartExperimentalFixupGetTag != "function") return hooks;
  hooks.getTag = dartExperimentalFixupGetTag(hooks.getTag);
}
B.b2=function(hooks) {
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
B.b1=function(hooks) {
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
B.b0=function(hooks) {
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

B.q=new A.iq()
B.x=new A.it()
B.b4=new A.iG()
B.o=new A.ni()
B.u=new A.jd()
B.b5=new A.nB()
B.r=new A.o6()
B.f_=new A.vO("em",2)
B.eW=new A.ob()
B.a6=new A.jr()
B.S=new A.jW()
B.eZ=new A.jl("yellow")
B.f0=new A.B_("rem",1)
B.eY=new A.jl("red")
B.b7=new A.jX()
B.A=new A.ct(0,"plain")
B.a7=new A.b8("",!1,B.A,null,null,null,null,null,null)
B.a8=new A.bO(0,"bar")
B.ao=new A.bO(1,"line")
B.X=new A.bO(2,"spread")
B.b8=new A.c4(0)
B.b9=new A.c4(25e4)
B.ba=new A.c4(3e6)
B.ap=new A.br(0,"up")
B.aq=new A.br(1,"down")
B.ar=new A.br(2,"left")
B.as=new A.br(3,"right")
B.at=new A.br(4,"pageUp")
B.au=new A.br(5,"pageDown")
B.av=new A.br(6,"home")
B.aw=new A.br(7,"end")
B.Y=new A.br(8,"tab")
B.a9=new A.br(9,"enter")
B.aa=new A.ct(1,"calc")
B.ab=new A.ct(2,"kept")
B.ac=new A.ct(3,"own")
B.ax=new A.ct(4,"stale")
B.ay=new A.ct(5,"preview")
B.be=new A.mQ(null)
B.bf=new A.mR(null)
B.bg=new A.mS(!1,255)
B.bh=new A.mT(255)
B.j=new A.c6(0,"bar")
B.Z=new A.c6(1,"formula")
B.v=new A.c6(2,"page")
B.T=new A.c6(3,"lines")
B.y=new A.c6(4,"line")
B.az=new A.c6(5,"tabs")
B.ad=new A.c6(6,"well")
B.i=new A.bF(0,"data")
B.B=new A.bF(1,"model")
B.E=new A.bF(2,"book")
B.F=new A.bF(3,"program")
B.m=new A.aJ(3,"heading")
B.ek=new A.k("Spalte",B.m,null,null)
B.k=new A.aJ(6,"hint")
B.dR=new A.k("Eine Spalte anklicken: hier steht, was sie enth\xe4lt. Ein Klick auf einen Wert zeigt nur seine Zeilen.",B.k,null,null)
B.bi=s([B.ek,B.dR],t.T)
B.aT=new A.k("Beziehungen",B.m,null,null)
B.eb=new A.k("Beziehungen hat eine Tabelle mit Daten: zuerst eine zeigen.",B.k,null,null)
B.bj=s([B.aT,B.eb],t.T)
B.aA=s([B.i,B.B,B.E,B.F],A.az("O<bF>"))
B.e4=new A.k("Keine Tabelle dieses Namens.",B.c,null,null)
B.bB=s([B.e4],t.T)
B.ct=new A.M(B.v,B.bB,null)
B.bk=s([B.ct],t.T)
B.bl=s(["Float64","Int64","Date","Datetime","Time","Duration"],t.s)
B.bn=s(["Boolean","Date","Time"],t.s)
B.bo=s(["Tabelle","Art","Zeilen","Spalten","Woher",""],t.s)
B.aB=s(["Date","Datetime"],t.s)
B.cU=new A.C("sum","Summe")
B.cP=new A.C("mean","Mittelwert")
B.cQ=new A.C("median","Median")
B.cR=new A.C("min","Minimum")
B.cO=new A.C("max","Maximum")
B.cK=new A.C("n_unique","Anzahl verschiedener")
B.cJ=new A.C("first","Erster")
B.cN=new A.C("last","Letzter")
B.a_=s([B.cU,B.cP,B.cQ,B.cR,B.cO,B.cK,B.cJ,B.cN],t.I)
B.bq=s(["Feld","Wert"],t.s)
B.dT=new A.k("Abfrage",B.m,null,null)
B.dt=new A.k("Die Schritte einer Abfrage oder PivotTable stehen hier: zuerst eine zeigen.",B.k,null,null)
B.br=s([B.dT,B.dt],t.T)
B.J=s(["Int64","Float64"],t.s)
B.bs=s(["Spalte","Typ","Formel","Zahlenformat","Regel","Beschreibung",""],t.s)
B.bt=s(["List","Array"],t.s)
B.bu=s(["List","Array","Struct"],t.s)
B.aR=new A.k("Zelle",B.m,null,null)
B.dp=new A.k("Eine Zelle anklicken: hier steht ihr Wert mit allen Teilen. Listen und Strukturen lassen sich hier in jeder Tiefe \xe4ndern.",B.k,null,null)
B.bv=s([B.aR,B.dp],t.T)
B.bx=s(["","Wert",""],t.s)
B.cW=new A.C("Dieser Monat","dieser Monat")
B.cL=new A.C("Letzter Monat","letzter Monat")
B.cH=new A.C("Dieses Jahr","dieses Jahr")
B.bz=s([B.cW,B.cL,B.cH],t.I)
B.bA=s(["Time","Duration"],t.s)
B.eS=new A.k("Kein Blatt dieses Namens.",B.c,null,null)
B.bp=s([B.eS],t.T)
B.cq=new A.M(B.v,B.bp,null)
B.bC=s([B.cq],t.T)
B.dJ=new A.k("Die Datenbank hat noch keine Tabellen.",B.k,null,null)
B.bw=s([B.dJ],t.T)
B.cn=new A.M(B.v,B.bw,null)
B.bD=s([B.cn],t.T)
B.cD=new A.C("String","Text")
B.cy=new A.C("Float64","Zahl")
B.cG=new A.C("Int64","Zahl (ganz)")
B.cM=new A.C("Boolean","Wahr/Falsch")
B.cw=new A.C("Date","Datum")
B.cX=new A.C("Datetime","Datum und Zeit")
B.cE=new A.C("Time","Uhrzeit")
B.cx=new A.C("Duration","Dauer")
B.cA=new A.C("Decimal(18, 2)","Dezimalzahl, 2 Stellen")
B.cv=new A.C("Categorical","Kategorie, Werte nach Bedarf")
B.bF=s([B.cD,B.cy,B.cG,B.cM,B.cw,B.cX,B.cE,B.cx,B.cA,B.cv],t.I)
B.bI=s([],A.az("O<MJ>"))
B.K=s([],t.t)
B.bG=s([],t.J)
B.N=s([],t.T)
B.aC=s([],t.bW)
B.bJ=s([],t.kN)
B.O=s([],t.s)
B.l=s([],t.dG)
B.t=s([],t.dM)
B.bK=s([],t.I)
B.bH=s([],t.gm)
B.bL=s([],t.mD)
B.cC=new A.C("Standard",null)
B.cV=new A.C("Zahl: 1.234","#,##0")
B.cT=new A.C("Zahl: 1.234,50","#,##0.00")
B.cS=new A.C("Euro: 1.234,50 \u20ac",'#,##0.00 "\u20ac"')
B.cB=new A.C("Prozent: 12 %","0%")
B.cz=new A.C("Prozent: 12,5 %","0.0%")
B.cF=new A.C("Datum: 31.01.2026","dd.mm.yyyy")
B.bN=s([B.cC,B.cV,B.cT,B.cS,B.cB,B.cz,B.cF],A.az("O<+(b,b?)>"))
B.bO=s(["\u25be"],t.dM)
B.bP=s(["bg","text","soft","line","t0"],t.s)
B.bQ=s(["name","cell","value"],t.s)
B.dN=new A.k("Eine Spalte oder Zelle anklicken: hier steht ihre Formel. Tippen \xe4ndert einen Wert; = beginnt eine Formel f\xfcr die ganze Spalte.",B.k,null,null)
B.bm=s([B.dN],t.T)
B.cr=new A.M(B.Z,B.bm,null)
B.bR=s([B.cr],t.T)
B.bS=s(["Tabelle","Art","Ort in der Mappe","Spalten / Zellen","Formeln","davon brauchen die Mappe"],t.s)
B.ei=new A.k("Zeichen und Farben",B.m,null,null)
B.ec=new A.k("\u0192 vor einem Spaltennamen: Die Spalte wird von einer Formel berechnet; ihre Formel steht in der Zeile \xfcber den Daten.",B.c,null,null)
B.V=new A.aJ(9,"badgeOk")
B.en=new A.k("rechnet sofort",B.V,"Die Formel rechnet hier sofort, mit demselben Ergebnis wie Excel.",null)
B.h=new A.aJ(5,"soft")
B.e3=new A.k("rechnet \xfcber die Excel-Mappe",B.h,"Diese Formel rechnet Excel; ihr Wert kommt aus der Mappe.",null)
B.Q=new A.aJ(8,"badgeWarn")
B.ee=new A.k("wartet auf die Mappe",B.Q,"Die Daten wurden ge\xe4ndert, die Mappe ist noch nicht gerechnet (Formeln \u203a Neu berechnen).",null)
B.eo=new A.k("Kursiv: ein Wert von vor der letzten \xc4nderung, bis die Mappe gerechnet ist.",B.c,null,null)
B.ev=new A.k("Blau hinterlegt: was eine Formel erg\xe4be, w\xe4hrend sie getippt wird.",B.c,null,null)
B.eK=new A.k("\u25b2 \u25bc im Spaltenkopf: sortiert, aufsteigend oder absteigend.",B.c,null,null)
B.dr=new A.k("\xd7 an einer Marke \xfcber den Daten: diesen Filter aufheben.",B.c,null,null)
B.dz=new A.k("+ unter oder neben der Tabelle: eine neue Zeile oder Spalte.",B.c,null,null)
B.eg=new A.k("\u03a3 in der Fu\xdfzeile: die Summe der Zahlen einer Spalte.",B.c,null,null)
B.dV=new A.k("Farbige Rahmen in der Mappe: die Tabellen und Einzelwerte, die erkannt wurden.",B.c,null,null)
B.bT=s([B.ei,B.ec,B.en,B.e3,B.ee,B.eo,B.ev,B.eK,B.dr,B.dz,B.eg,B.dV],t.T)
B.bU=s(["header input.command","#grid","#sheets a.tab"],t.s)
B.bV=s(["source","join","filter","group","sort"],t.s)
B.bW=s([B.a8,B.ao,B.X],A.az("O<bO>"))
B.c9={"volatile function":0,"it reads its own column":1,"it reads rows above or below its own":2,"it reads text as numbers":3,"it depends on how far the sheet reaches":4,"a column it reads holds error values":5,"a cell of the workbook that is not in the data":6,"a range of the workbook that is not in the data":7,"a large range":8,"not calculated":9,"criterion with an operator, wildcard or number as text":10,"wildcard in a lookup key":11}
B.aD=new A.a9(B.c9,["eine Funktion, die sich von selbst \xe4ndert (heute, jetzt, Zufall)","liest die eigene Spalte","liest Zeilen \xfcber oder unter der eigenen","liest Text als Zahl","h\xe4ngt davon ab, wie weit das Blatt reicht","liest eine Spalte mit Fehlerwerten","liest eine Zelle der Mappe, die nicht in den Daten ist","liest einen Bereich der Mappe, der nicht in den Daten ist","liest einen gro\xdfen Bereich quer \xfcber Tabellen","nicht berechnet","ein Suchkriterium mit Platzhalter (* ?), Vergleich (>, <) oder einer Zahl als Text: daf\xfcr rechnet nur Excel richtig","ein Suchwert mit Platzhalter (* ?): daf\xfcr rechnet nur Excel richtig"],t.w)
B.cd={polars:0,plan:1,rest:2}
B.bX=new A.a9(B.cd,["rechnet sofort","rechnet sofort","rechnet \xfcber die Excel-Mappe"],t.w)
B.ci={table:0,cells:1,block:2}
B.ag=new A.aJ(13,"table")
B.aO=new A.aJ(14,"cells")
B.ah=new A.aJ(15,"block")
B.aE=new A.a9(B.ci,[B.ag,B.aO,B.ah],A.az("a9<b,aJ>"))
B.cm={table:0,cells:1,block:2,stack:3,derived:4}
B.C=new A.a9(B.cm,["Tabelle","Einzelwerte","Bereich","Gleiche Bl\xe4tter","PivotTable"],t.w)
B.cc={"date and time":0,date:1,"time of day":2,duration:3}
B.bY=new A.a9(B.cc,["Datum mit Uhrzeit (31.1.2026 12:30 oder 2026-01-31 12:30)","Datum (31.1.2026 oder 2026-01-31)","Uhrzeit (12:30 oder 12:30:15)","Dauer (1d 2h 3m 4s)"],t.w)
B.ca={"insert.table":0,"table.filters":1,run:2,chart:3,replace:4,"to.excel":5}
B.a0=new A.a9(B.ca,["Strg+T","Strg+Umschalt+L","F9","Alt+F1","Strg+H","Strg+S"],t.w)
B.cb={ok:0,differs:1,kept:2,"of the moment":3}
B.bZ=new A.a9(B.cb,["richtig","weicht ab","nicht berechnet","zeitabh\xe4ngig"],t.w)
B.ck={polars:0,plan:1}
B.c_=new A.a9(B.ck,["Lesbar geschrieben, wie man es von Hand schriebe","Als \xdcbersetzung des Rechenkerns: richtig, aber nicht zum Lesen gedacht"],t.w)
B.cf={"data from ":0,"rows of ":1,"logic of ":2,"formula of ":3,"cells of ":4,"values of ":5,"sheet ":6,"name of ":7,"type of ":8,"place of ":9,"column ":10,"table ":11,"the workbook":12}
B.c0=new A.a9(B.cf,["Daten aus ","Zeilen von ","Formel von ","Formel von ","Zellen in ","Werte in ","Blatt ","Name von ","Typ von ","Platz von ","Spalte ","Tabelle ","Mappe abl\xf6sen"],t.w)
B.cj={"iso_8859-1:1987":0,"iso-ir-100":1,"iso_8859-1":2,"iso-8859-1":3,latin1:4,l1:5,ibm819:6,cp819:7,csisolatin1:8,"iso-ir-6":9,"ansi_x3.4-1968":10,"ansi_x3.4-1986":11,"iso_646.irv:1991":12,"iso646-us":13,"us-ascii":14,us:15,ibm367:16,cp367:17,csascii:18,ascii:19,csutf8:20,"utf-8":21}
B.w=new A.hS()
B.c1=new A.a9(B.cj,[B.x,B.x,B.x,B.x,B.x,B.x,B.x,B.x,B.x,B.w,B.w,B.w,B.w,B.w,B.w,B.w,B.w,B.w,B.w,B.w,B.u,B.u],A.az("a9<b,cX>"))
B.cg={ArrowUp:0,ArrowDown:1,ArrowLeft:2,ArrowRight:3,PageUp:4,PageDown:5,Home:6,End:7,Tab:8,Enter:9}
B.c2=new A.a9(B.cg,[B.ap,B.aq,B.ar,B.as,B.at,B.au,B.av,B.aw,B.Y,B.a9],A.az("a9<b,br>"))
B.aI={bg:0,panel:1,line:2,grid:3,head:4,text:5,soft:6,brand:7,onBrand:8,accent:9,link:10,calc:11,kept:12,own:13,pick:14,table:15,cells:16,block:17,warn:18,ok:19,error:20,errorText:21,onAccent:22,edge:23,preview:24,t0:25,t1:26,t2:27,t3:28,t4:29,t5:30}
B.a1=new A.a9(B.aI,["#1f1f1f","#292929","#3d3d3d","#333333","#2b2b2b","#e8e8e8","#a8a8a8","#185c37","#ffffff","#5ec58a","#62abf5","#1f3328","#3a3214","#3d2226","#24452f","#62abf5","#c084fc","#f59e5b","#e0b341","#5ec58a","#c4314b","#f1707b","#0f2417","#7a7a7a","#1d2f44","#62abf5","#f59e5b","#c084fc","#5ec58a","#f1707b","#e0b341"],t.w)
B.a2=new A.a9(B.aI,["#ffffff","#f3f3f3","#d4d4d4","#e1e1e1","#f5f5f5","#242424","#616161","#107c41","#ffffff","#107c41","#0f6cbd","#eef6f1","#fff4ce","#fde7e9","#d3ecdc","#0f6cbd","#8a3ab9","#c4590f","#8a5a00","#107c41","#c4314b","#c4314b","#ffffff","#8a8a8a","#e6f0fb","#0f6cbd","#b04e0c","#8a3ab9","#107c41","#c4314b","#8a5a00"],t.w)
B.G={}
B.c5=new A.a9(B.G,[],A.az("a9<b,E<b>>"))
B.c3=new A.a9(B.G,[],A.az("a9<b,B<b,@>>"))
B.c4=new A.a9(B.G,[],t.w)
B.aF=new A.a9(B.G,[],A.az("a9<b,d>"))
B.D=new A.a9(B.G,[],A.az("a9<b,@>"))
B.a3=new A.a9(B.G,[],A.az("a9<b,F?>"))
B.R=new A.a9(B.G,[],A.az("a9<@,@>"))
B.a4=new A.a9(B.G,[],A.az("a9<F?,F?>"))
B.cl={svg:0,math:1}
B.c6=new A.a9(B.cl,["http://www.w3.org/2000/svg","http://www.w3.org/1998/Math/MathML"],t.w)
B.aG=new A.cs([B.A,"",B.aa,"calc",B.ab,"kept",B.ax,"kept stale",B.ac,"own",B.ay,"preview"],A.az("cs<ct,b>"))
B.c7=new A.cs([B.j,"div.bar",B.Z,"div.formula",B.v,"div.pad",B.T,"div.lines",B.y,"span.line",B.az,"span.tabs",B.ad,"span.well"],A.az("cs<c6,b>"))
B.ch={name:0,cell:1,value:2,sheet:3,dtype:4}
B.c8=new A.a9(B.ch,["Name","Zelle","Wert","Blatt","Typ"],t.w)
B.aN=new A.aJ(1,"brand")
B.H=new A.aJ(2,"title")
B.n=new A.aJ(4,"strong")
B.p=new A.aJ(7,"warn")
B.U=new A.aJ(10,"mono")
B.a5=new A.aJ(11,"report")
B.af=new A.aJ(12,"read")
B.aH=new A.cs([B.c,"span",B.aN,"b.brand",B.H,"h2",B.m,"h3",B.n,"b",B.h,"small",B.k,"span.hint",B.p,"small.warn",B.Q,"span.badge.warn",B.V,"span.badge.ok",B.U,"code",B.a5,"pre",B.af,"span.read",B.ag,"span.chip.table",B.aO,"span.chip.cells",B.ah,"span.chip.block"],A.az("cs<aJ,b>"))
B.dX=new A.k("F\xfcr diese Formel gibt es keinen Polars-Text.",B.k,null,null)
B.by=s([B.dX],t.T)
B.co=new A.M(B.j,B.by,null)
B.e_=new A.k("\u2460 Mappe \xf6ffnen: eine Datei hier unten, die Beispielmappe, oder Zellen aus Excel einf\xfcgen.",B.c,null,null)
B.ej=new A.k("\u2461 Tabellen best\xe4tigen: Die App zeigt, welche Tabellen sie in der Mappe gefunden hat; ein Klick \xfcbernimmt sie.",B.c,null,null)
B.eL=new A.k("\u2462 Auswerten: Einf\xfcgen \u203a PivotTable fasst eine Tabelle zusammen; ein Diagramm dazu unter Einf\xfcgen \u203a Diagramme.",B.c,null,null)
B.bE=s([B.e_,B.ej,B.eL],t.T)
B.cp=new A.M(B.T,B.bE,null)
B.ex=new A.k("Nach diesem Schritt gab es keine Tabelle.",B.c,null,null)
B.bM=s([B.ex],t.T)
B.cs=new A.M(B.v,B.bM,null)
B.aJ=new A.a8(null,B.i,null)
B.cu=new A.C(0,0)
B.cI=new A.C("","\u2013 nichts \u2013")
B.aL=new A.C(null,null)
B.cY=new A.cf([-1,-1,-1,-1])
B.eX=new A.ne(1,"sameOrigin")
B.cZ=new A.d2("+","Neue Zeile: einen Wert in eine ihrer Zellen tippen",!1,null)
B.d_=new A.d2("\u2026",null,!1,null)
B.aM=new A.fF(0,"idle")
B.d0=new A.fF(1,"midFrameCallback")
B.d1=new A.fF(2,"postFrameCallbacks")
B.ce={"all.values":0,"as.polars":1,between:2,book:3,card:4,check:5,close:6,"copy.table":7,data:8,"filter.values":9,"for.developers":10,formulas:11,"gallery.menu":12,"gallery.menu.line":13,"gallery.off":14,"gallery.on":15,"greater.than":16,history:17,legend:18,"less.than":19,program:20,show:21,"show.off":22,"sort.down":23,"sort.up":24,start:25,"state.now":26,unfilter:27,unsort:28,"open.folder":29}
B.d2=new A.e5(B.ce,30,t.lq)
B.d3=new A.e5(B.G,0,t.lq)
B.d4=new A.fL("_clientToken@package:http/src/client.dart")
B.d5=A.bB("f2")
B.d6=A.bB("lT")
B.d7=A.bB("mg")
B.d8=A.bB("mh")
B.d9=A.bB("mJ")
B.da=A.bB("mK")
B.db=A.bB("mL")
B.dc=A.bB("a2")
B.dd=A.bB("F")
B.de=A.bB("b")
B.df=A.bB("nu")
B.dg=A.bB("nv")
B.dh=A.bB("nw")
B.di=A.bB("et")
B.dj=new A.nA(!1)
B.dk=new A.k("Hier gibt es keinen Ordner: Mappen \xf6ffnet der Agent im Gespr\xe4ch und zeigt sie dann hier.",B.k,null,null)
B.I=new A.k("",B.c,null,null)
B.dl=new A.k("F\xfcr Entwickler und Agenten",B.m,null,null)
B.dm=new A.k("\u2462 ausgewertet \u2713",B.h,null,null)
B.dn=new A.k("Hier arbeiten Sie mit den Tabellen Ihrer Excel-Mappen wie in Excel: Werte \xe4ndern, filtern, auswerten. Die Formeln rechnen mit, und was Excel rechnen w\xfcrde, steht daneben. Die Mappe selbst bleibt unver\xe4ndert, bis Sie sie als Excel-Datei speichern.",B.c,null,null)
B.dq=new A.k("Die App hat sie in der Mappe erkannt: je Blatt die Bereiche mit einer Kopfzeile, dazu einzelne Werte mit ihrem Namen. Formeln und Werte bleiben, wie sie sind. Stimmt ein Bereich nicht, \xbb\xc4ndern \u2026\xab in seiner Zeile.",B.k,null,null)
B.ds=new A.k("Liest Werte, die auf die Mappe warten (Formeln \u203a Neu berechnen).",B.p,null,null)
B.du=new A.k("Die Mappe",B.m,null,null)
B.dv=new A.k("Die Formeln dieser Mappe als Programm zum Mitnehmen: Es rechnet dieselben Werte ohne Excel und pr\xfcft sie Wert f\xfcr Wert gegen die Mappe. Gedacht f\xfcr alle, die die Rechnung in eine Anwendung \xfcbernehmen oder einem Agenten zum Weiterbauen geben; zum Arbeiten mit den Daten braucht man es nicht.",B.c,null,null)
B.dw=new A.k("Was sofort rechnet",B.H,null,null)
B.dx=new A.k("Vorschau",B.k,u.m,null)
B.dy=new A.k("In drei Schritten zur Datenbank",B.H,null,null)
B.aP=new A.k("Programm",B.H,null,null)
B.dA=new A.k("Eine Zelle anklicken: hier steht ihr Wert oder ihre Formel und l\xe4sst sich \xe4ndern. Farbige Rahmen sind die erkannten Tabellen und Einzelwerte.",B.k,null,null)
B.dB=new A.k("nur Daten, ohne Mappe",B.h,null,null)
B.dC=new A.k("Willkommen",B.H,null,null)
B.dD=new A.k("Tabelle erstellen",B.H,null,null)
B.dE=new A.k("Keine Elemente.",B.h,null,null)
B.dF=new A.k("Schl\xfcssel:",B.h,null,null)
B.dG=new A.k("jede Zeile f\xfcr sich",B.k,null,null)
B.dH=new A.k("Name der Tabelle:",B.c,null,null)
B.dI=new A.k("Zeilen",B.h,"Wonach gruppiert wird, wie die Zeilen einer Pivot-Tabelle: je Wert eine Zeile",null)
B.dK=new A.k("Informationen",B.m,null,null)
B.dL=new A.k("\u2461 Tabellen \xfcbernommen \u2713",B.h,null,null)
B.dM=new A.k("Mappe nicht aktuell",B.Q,"Die Daten wurden ge\xe4ndert. Werte, die nur die Mappe rechnet, sind noch auf dem Stand davor (im Raster kursiv).",null)
B.dO=new A.k("Diese Daten haben keine Mappe: ein Programm wird aus einer Mappe erzeugt.",B.k,null,null)
B.dP=new A.k("nichts an den Werten der Tabellen",B.h,null,null)
B.dQ=new A.k("In drei Schritten zur Datenbank:",B.h,null,null)
B.dS=new A.k("excelinator",B.aN,null,null)
B.dU=new A.k("Excel-Mappe",B.V,"Die Mappe, aus der die Daten kommen, wie Excel sie zeigt",null)
B.dW=new A.k("PivotTable aus",B.h,null,null)
B.dY=new A.k("liest: ",B.h,null,null)
B.dZ=new A.k("Speichern unter",B.m,null,null)
B.e0=new A.k("Kennzahlen:",B.h,null,null)
B.e1=new A.k("die ersten 50",B.h,null,null)
B.e2=new A.k("Versionsverlauf",B.m,null,null)
B.e5=new A.k("=",B.h,null,null)
B.e6=new A.k("nicht in der Datei: bleibt, wie sie ist",B.c,null,null)
B.e7=new A.k("Im Ordner",B.H,null,null)
B.e8=new A.k("liest sich; die Werte rechnet die Mappe",B.k,"Mit ihrer Mappe rechnet die Mappe: Die Werte stehen da, wenn die Formel \xfcbernommen ist.",null)
B.aQ=new A.k("rechnet sofort",B.V,"Wird aus den Daten allein berechnet, ohne die Mappe, mit demselben Ergebnis",null)
B.e9=new A.k("Noch keine Beziehung.",B.h,null,null)
B.ea=new A.k("Vorschl\xe4ge:",B.h,null,null)
B.ed=new A.k("Wo sind die Daten f\xfcr die Tabelle?",B.c,null,null)
B.ef=new A.k("Werte",B.h,"Was von den Zeilen einer Gruppe gezeigt wird",null)
B.eh=new A.k("Daten",B.c,null,null)
B.el=new A.k("Formeln, Namen und alles andere, was hier ge\xe4ndert wurde, bleiben; \xbbR\xfcckg\xe4ngig\xab holt den Stand von jetzt wieder.",B.k,null,null)
B.em=new A.k("\xfcber",B.h,null,null)
B.ep=new A.k("\xd6ffnen",B.m,null,null)
B.eq=new A.k("verbunden mit",B.h,null,null)
B.er=new A.k("Verlauf",B.m,null,null)
B.es=new A.k("Ansichten",B.m,null,null)
B.et=new A.k("Hinterlegt sind die Zellen, die der Schritt ge\xe4ndert hat; der Wert davor steht im Hinweis der Zelle.",B.k,null,null)
B.eu=new A.k("Alle \xc4nderungen",B.m,null,null)
B.aS=new A.k("Tabellenname:",B.h,null,null)
B.ew=new A.k("\u0192x",B.h,null,null)
B.ey=new A.k("Ihre Datenbank",B.H,null,null)
B.ez=new A.k("Was die Mappe noch braucht, wird in port/calc.py an seiner Zeile durch eigenen Polars-Code ersetzt; check.py sagt danach, ob die Werte stimmen. Die Anleitung f\xfcr Agenten liefert das Werkzeug port_guide.",B.k,null,null)
B.eA=new A.k("Tabellen links, was aus ihnen gemacht ist, rechts davon; durchgezogen die Beziehungen, gestrichelt, woraus eine Abfrage oder PivotTable liest. Ein Klick auf eine Tabelle zeigt sie.",B.k,null,null)
B.eB=new A.k("Eine Mappe wird beim \xd6ffnen gelesen: Ihre Tabellen und Formeln stehen dann hier zum Arbeiten. Die Datei selbst bleibt, wie sie ist; \xbbAls Excel-Datei speichern \u2026\xab schreibt eine neue mit den Daten von dann.",B.c,null,null)
B.eC=new A.k("Versionen",B.m,null,null)
B.eD=new A.k("PivotTable-Felder",B.h,"Anhaken: Text und Datum kommen in \xbbZeilen\xab, Zahlen in \xbbWerte\xab. Oder ein Feld in einen der Bereiche ziehen.",null)
B.eE=new A.k("\u203a",B.h,null,null)
B.eF=new A.k("Die Tabellen sind Parquet-Dateien mit ihren Formeln als Notiz; ein Agent (Claude, Copilot) arbeitet \xfcber den Server xl-mcp an denselben Daten.",B.c,null,null)
B.eG=new A.k("Angewendete Schritte",B.m,null,null)
B.eH=new A.k("\u2026",B.k,null,null)
B.eI=new A.k("Ge\xe4ndert:",B.h,null,null)
B.eJ=new A.k("Noch nichts ge\xe4ndert. Jede \xc4nderung steht hier und l\xe4sst sich ansehen und zur\xfccknehmen.",B.k,null,null)
B.eM=new A.k("Vorgeschlagen",B.h,null,null)
B.eN=new A.k("Der fr\xfchere Stand ist verloren: Das Programm hat an Ort und Stelle geschrieben.",B.h,null,null)
B.eO=new A.k("Jede \xc4nderung ist sofort gespeichert und l\xe4sst sich zur\xfccknehmen; der Verlauf zeigt jeden Stand.",B.c,null,null)
B.eP=new A.k("Was die App in diesem Bereich vorher erkannt hatte, wird um die neue Tabelle herum neu erkannt; die \xfcbrigen Tabellen bleiben, wie sie sind. \xbbR\xfcckg\xe4ngig\xab nimmt es zur\xfcck.",B.k,null,null)
B.eQ=new A.k("Schritt \u2461 von 3: Stimmen diese Tabellen?",B.m,null,null)
B.eR=new A.k("Diese Daten haben keine Mappe: Die Daten mit ihren Formeln sind das Dokument. Formeln schreibt man mit den Namen der Spalten.",B.c,null,null)
B.L=new A.eC(0,"initial")
B.W=new A.eC(1,"active")
B.eT=new A.eC(2,"inactive")
B.eU=new A.eC(3,"defunct")})();(function staticFields(){$.z6=null
$.bA=A.c([],t.J)
$.Fm=null
$.nc=0
$.DX=A.Le()
$.EY=null
$.EX=null
$.GL=null
$.GA=null
$.GU=null
$.CM=null
$.Da=null
$.Ev=null
$.AG=A.c([],A.az("O<E<F>?>"))
$.eO=null
$.hE=null
$.hF=null
$.Ei=!1
$.W=B.r
$.FC=""
$.FD=null
$.ba=1
$.Gi=null
$.BN=null
$.eX=null})();(function lazyInitializers(){var s=hunkHelpers.lazyFinal
s($,"MN","H5",()=>A.D3("_$dart_dartClosure"))
s($,"MM","kd",()=>A.D3("_$dart_dartClosure_dartJSInterop"))
s($,"Nv","Hu",()=>B.r.d0(B.r,t.dl.a(new A.De()),A.az("a3<~>")))
s($,"Nr","Hs",()=>A.c([new J.il()],A.az("O<fE>")))
s($,"MZ","H7",()=>A.cM(A.nt({
toString:function(){return"$receiver$"}})))
s($,"N_","H8",()=>A.cM(A.nt({$method$:null,
toString:function(){return"$receiver$"}})))
s($,"N0","H9",()=>A.cM(A.nt(null)))
s($,"N1","Ha",()=>A.cM(function(){var $argumentsExpr$="$arguments$"
try{null.$method$($argumentsExpr$)}catch(r){return r.message}}()))
s($,"N4","Hd",()=>A.cM(A.nt(void 0)))
s($,"N5","He",()=>A.cM(function(){var $argumentsExpr$="$arguments$"
try{(void 0).$method$($argumentsExpr$)}catch(r){return r.message}}()))
s($,"N3","Hc",()=>A.cM(A.Fz(null)))
s($,"N2","Hb",()=>A.cM(function(){try{null.$method$}catch(r){return r.message}}()))
s($,"N7","Hg",()=>A.cM(A.Fz(void 0)))
s($,"N6","Hf",()=>A.cM(function(){try{(void 0).$method$}catch(r){return r.message}}()))
s($,"N9","EK",()=>A.IN())
s($,"MO","DA",()=>$.Hu())
s($,"Ne","Hl",()=>A.Ii(4096))
s($,"Nc","Hj",()=>new A.By().$0())
s($,"Nd","Hk",()=>new A.Bx().$0())
s($,"Na","Hh",()=>A.Ih(A.BT(A.c([-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-1,-2,-2,-2,-2,-2,62,-2,62,-2,63,52,53,54,55,56,57,58,59,60,61,-2,-2,-2,-1,-2,-2,-2,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,-2,-2,-2,-2,63,-2,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,-2,-2,-2,-2,-2],t._))))
s($,"Nb","Hi",()=>A.q("^[\\-\\.0-9A-Z_a-z~]*$",!0,!1,!1))
s($,"Nn","kf",()=>A.dd(B.dd))
s($,"MT","EH",()=>{A.Ip()
return $.nc})
s($,"MK","H3",()=>A.q("^[\\w!#%&'*+\\-.^`|~]+$",!0,!1,!1))
s($,"Nm","Ho",()=>A.q('["\\x00-\\x1F\\x7F]',!0,!1,!1))
s($,"Nw","Hv",()=>A.q('[^()<>@,;:"\\\\/[\\]?={} \\t\\x00-\\x1F\\x7F]+',!0,!1,!1))
s($,"No","Hp",()=>A.q("(?:\\r\\n)?[ \\t]+",!0,!1,!1))
s($,"Nq","Hr",()=>A.q('"(?:[^"\\x00-\\x1F\\x7F\\\\]|\\\\.)*"',!0,!1,!1))
s($,"Np","Hq",()=>A.q("\\\\(.)",!0,!1,!1))
s($,"Nu","Ht",()=>A.q('[()<>@,;:"\\\\/\\[\\]?={} \\t\\x00-\\x1F\\x7F]',!0,!1,!1))
s($,"Nx","Hw",()=>A.q("(?:"+$.Hp().a+")*",!0,!1,!1))
s($,"ML","H4",()=>new A.f6(A.mj(null,t.H),null,B.aM,A.c([],t.f7)))
s($,"Nf","DB",()=>A.eU(A.eY(),"Element",t.U))
s($,"Ni","DC",()=>A.eU(A.eY(),"HTMLInputElement",t.U))
s($,"Nj","Hm",()=>A.eU(A.eY(),"HTMLSelectElement",t.U))
s($,"Nh","EM",()=>A.eU(A.eY(),"HTMLDialogElement",t.U))
s($,"Ng","EL",()=>A.eU(A.eY(),"HTMLDetailsElement",t.U))
s($,"Nk","Hn",()=>A.eU(A.eY(),"Text",t.U))
s($,"Ns","EO",()=>new A.m3($.EI()))
s($,"MW","H6",()=>new A.iK(A.q("/",!0,!1,!1),A.q("[^/]$",!0,!1,!1),A.q("^/",!0,!1,!1)))
s($,"MY","ke",()=>new A.je(A.q("[/\\\\]",!0,!1,!1),A.q("[^/\\\\]$",!0,!1,!1),A.q("^(\\\\\\\\[^\\\\]+\\\\[^\\\\/]+|[a-zA-Z]:[/\\\\])",!0,!1,!1),A.q("^[/\\\\](?![/\\\\])",!0,!1,!1)))
s($,"MX","hM",()=>new A.jc(A.q("/",!0,!1,!1),A.q("(^[a-zA-Z][-+.a-zA-Z\\d]*://|[^/])$",!0,!1,!1),A.q("[a-zA-Z][-+.a-zA-Z\\d]*://[^/]*",!0,!1,!1),A.q("^/",!0,!1,!1)))
s($,"MV","EI",()=>A.IC())
s($,"N8","EJ",()=>A.e(["changed_meanwhile",new A.nE(),"held",new A.nF(),"not_writable",new A.nG(),"other_tab",new A.nR(),"has_workbook",new A.nX(),"no_table",new A.nY(),"no_column",new A.nZ(),"table_exists",new A.o_(),"table_name",new A.o0(),"not_alike",new A.o1(),"not_utf8",new A.o2(),"by_address",new A.nH(),"regions_change",new A.nI(),"not_fitting",new A.nJ(),"header_empty",new A.nK(),"header_twice",new A.nL(),"table_rows",new A.nM(),"tables_overlap",new A.nN(),"lost_state",new A.nO(),"may_not",new A.nP(),"may_only_read",new A.nQ(),"version_name",new A.nS(),"version_exists",new A.nT(),"no_version",new A.nU(),"derive_cells",new A.nV(),"damaged_step",new A.nW()],t.N,A.az("b(E<b>)")))
s($,"Nl","EN",()=>{var r=t.m
return A.KF(A.eU(A.eY(),"document",r),"createElement","style",r)})})();(function nativeSupport(){!function(){var s=function(a){var m={}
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
hunkHelpers.setOrUpdateInterceptorsByTag({SharedArrayBuffer:A.d1,ArrayBuffer:A.d0,ArrayBufferView:A.fu,DataView:A.iw,Float32Array:A.ix,Float64Array:A.iy,Int16Array:A.iz,Int32Array:A.iA,Int8Array:A.iB,Uint16Array:A.iC,Uint32Array:A.fv,Uint8ClampedArray:A.fw,CanvasPixelArray:A.fw,Uint8Array:A.cz})
hunkHelpers.setOrUpdateLeafTags({SharedArrayBuffer:true,ArrayBuffer:true,ArrayBufferView:false,DataView:true,Float32Array:true,Float64Array:true,Int16Array:true,Int32Array:true,Int8Array:true,Uint16Array:true,Uint32Array:true,Uint8ClampedArray:true,CanvasPixelArray:true,Uint8Array:false})
A.aW.$nativeSuperclassTag="ArrayBufferView"
A.hd.$nativeSuperclassTag="ArrayBufferView"
A.he.$nativeSuperclassTag="ArrayBufferView"
A.ft.$nativeSuperclassTag="ArrayBufferView"
A.hf.$nativeSuperclassTag="ArrayBufferView"
A.hg.$nativeSuperclassTag="ArrayBufferView"
A.bt.$nativeSuperclassTag="ArrayBufferView"})()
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
var s=A.Mo
if(typeof dartMainRunner==="function"){dartMainRunner(s,[])}else{s([])}})})()
//# sourceMappingURL=main.client.dart.js.map
