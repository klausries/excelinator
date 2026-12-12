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
if(a[b]!==s){A.LG(b)}a[b]=r}var q=a[b]
a[c]=function(){return q}
return q}}function makeConstList(a,b){if(b!=null)A.c(a,b)
a.$flags=7
return a}function convertToFastObject(a){function t(){}t.prototype=a
new t()
return a}function convertAllToFastObject(a){for(var s=0;s<a.length;++s){convertToFastObject(a[s])}}var y=0
function instanceTearOffGetter(a,b){var s=null
return a?function(c){if(s===null)s=A.Dy(b)
return new s(c,this)}:function(){if(s===null)s=A.Dy(b)
return new s(this,null)}}function staticTearOffGetter(a){var s=null
return function(){if(s===null)s=A.Dy(a).prototype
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
DH(a,b,c,d){return{i:a,p:b,e:c,x:d}},
Cf(a){var s,r,q,p,o,n="_$dart_js",m=a[v.dispatchPropertyName]
if(m==null)if($.DF==null){A.Ll()
m=a[v.dispatchPropertyName]}if(m!=null){s=m.p
if(!1===s)return m.i
if(!0===s)return a
r=Object.getPrototypeOf(a)
if(s===r)return m.i
if(m.e===r)throw A.l(A.EL("Return interceptor for "+A.b(s(a,m))))}q=a.constructor
if(q==null)p=null
else{o=$.yR
if(o==null)o=$.yR=A.Ce(n)
p=q[o]}if(p!=null)return p
p=A.Lr(a)
if(p!=null)return p
if(typeof a=="function")return B.bb
s=Object.getPrototypeOf(a)
if(s==null)return B.aI
if(s===Object.prototype)return B.aI
if(typeof q=="function"){o=$.yR
if(o==null)o=$.yR=A.Ce(n)
Object.defineProperty(q,o,{value:B.ag,enumerable:false,writable:true,configurable:true})
return B.ag}return B.ag},
mI(a,b){if(a<0||a>4294967295)throw A.l(A.ap(a,0,4294967295,"length",null))
return J.Ej(new Array(a),b)},
mJ(a,b){if(a<0)throw A.l(A.ak("Length must be a non-negative integer: "+a,null))
return A.c(new Array(a),b.i("N<0>"))},
Ej(a,b){var s=A.c(a,b.i("N<0>"))
s.$flags=1
return s},
Hl(a,b){var s=t.ja
return J.DZ(s.a(a),s.a(b))},
Ek(a){if(a<256)switch(a){case 9:case 10:case 11:case 12:case 13:case 32:case 133:case 160:return!0
default:return!1}switch(a){case 5760:case 8192:case 8193:case 8194:case 8195:case 8196:case 8197:case 8198:case 8199:case 8200:case 8201:case 8202:case 8232:case 8233:case 8239:case 8287:case 12288:case 65279:return!0
default:return!1}},
El(a,b){var s,r
for(s=a.length;b<s;){r=a.charCodeAt(b)
if(r!==32&&r!==13&&!J.Ek(r))break;++b}return b},
Em(a,b){var s,r,q
for(s=a.length;b>0;b=r){r=b-1
if(!(r<s))return A.h(a,r)
q=a.charCodeAt(r)
if(q!==32&&q!==13&&!J.Ek(q))break}return b},
cf(a){if(typeof a=="number"){if(Math.floor(a)==a)return J.fc.prototype
return J.ii.prototype}if(typeof a=="string")return J.cr.prototype
if(a==null)return J.fd.prototype
if(typeof a=="boolean")return J.ih.prototype
if(Array.isArray(a))return J.N.prototype
if(typeof a!="object"){if(typeof a=="function")return J.cs.prototype
if(typeof a=="symbol")return J.e7.prototype
if(typeof a=="bigint")return J.e6.prototype
return a}if(a instanceof A.D)return a
return J.Cf(a)},
ad(a){if(typeof a=="string")return J.cr.prototype
if(a==null)return a
if(Array.isArray(a))return J.N.prototype
if(typeof a!="object"){if(typeof a=="function")return J.cs.prototype
if(typeof a=="symbol")return J.e7.prototype
if(typeof a=="bigint")return J.e6.prototype
return a}if(a instanceof A.D)return a
return J.Cf(a)},
b2(a){if(a==null)return a
if(Array.isArray(a))return J.N.prototype
if(typeof a!="object"){if(typeof a=="function")return J.cs.prototype
if(typeof a=="symbol")return J.e7.prototype
if(typeof a=="bigint")return J.e6.prototype
return a}if(a instanceof A.D)return a
return J.Cf(a)},
Le(a){if(typeof a=="number")return J.e5.prototype
if(typeof a=="string")return J.cr.prototype
if(a==null)return a
if(!(a instanceof A.D))return J.dB.prototype
return a},
hB(a){if(typeof a=="string")return J.cr.prototype
if(a==null)return a
if(!(a instanceof A.D))return J.dB.prototype
return a},
Lf(a){if(a==null)return a
if(typeof a!="object"){if(typeof a=="function")return J.cs.prototype
if(typeof a=="symbol")return J.e7.prototype
if(typeof a=="bigint")return J.e6.prototype
return a}if(a instanceof A.D)return a
return J.Cf(a)},
j(a,b){if(a==null)return b==null
if(typeof a!="object")return b!=null&&a===b
return J.cf(a).N(a,b)},
a5(a,b){if(typeof b==="number")if(Array.isArray(a)||typeof a=="string"||A.Lq(a,a[v.dispatchPropertyName]))if(b>>>0===b&&b<a.length)return a[b]
return J.ad(a).h(a,b)},
aM(a,b,c){return J.b2(a).j(a,b,c)},
eW(a,b){return J.b2(a).t(a,b)},
kb(a,b){return J.b2(a).u(a,b)},
CO(a,b){return J.hB(a).be(a,b)},
GJ(a,b,c){return J.hB(a).d6(a,b,c)},
GK(a,b,c){return J.Lf(a).h3(a,b,c)},
bn(a,b){return J.b2(a).cg(a,b)},
DZ(a,b){return J.Le(a).a6(a,b)},
E_(a,b){return J.ad(a).q(a,b)},
hI(a,b){return J.b2(a).a1(a,b)},
GL(a){return J.b2(a).gkX(a)},
kc(a){return J.b2(a).gC(a)},
b4(a){return J.cf(a).gM(a)},
cP(a){return J.ad(a).gK(a)},
db(a){return J.ad(a).gW(a)},
a0(a){return J.b2(a).gD(a)},
aq(a){return J.ad(a).gl(a)},
CP(a){return J.cf(a).ga9(a)},
hJ(a,b){return J.b2(a).B(a,b)},
CQ(a,b,c){return J.b2(a).aV(a,b,c)},
E0(a,b,c){return J.hB(a).bC(a,b,c)},
GM(a,b){return J.ad(a).sl(a,b)},
eX(a,b){return J.b2(a).aA(a,b)},
E1(a,b){return J.b2(a).aL(a,b)},
GN(a,b){return J.hB(a).E(a,b)},
CR(a,b){return J.b2(a).aQ(a,b)},
GO(a){return J.b2(a).b7(a)},
bo(a){return J.cf(a).n(a)},
kd(a){return J.hB(a).v(a)},
ie:function ie(){},
ih:function ih(){},
fd:function fd(){},
fe:function fe(){},
cW:function cW(){},
iE:function iE(){},
dB:function dB(){},
cs:function cs(){},
e6:function e6(){},
e7:function e7(){},
N:function N(a){this.$ti=a},
ig:function ig(){},
mK:function mK(a){this.$ti=a},
bq:function bq(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
e5:function e5(){},
fc:function fc(){},
ii:function ii(){},
cr:function cr(){}},A={D1:function D1(){},
HP(a){var s,r=a.a
if(!B.a.E(r,"_"))return r
s=B.a.aw(r,"@")
if(s===-1)return r
return B.a.A(r,0,s)},
lV(a,b,c){if(t.V.b(a))return new A.fS(a,b.i("@<0>").F(c).i("fS<1,2>"))
return new A.dc(a,b.i("@<0>").F(c).i("dc<1,2>"))},
Eo(a){return new A.cV("Field '"+a+"' has been assigned during initialization.")},
Hn(a){return new A.cV("Field '"+a+"' has not been initialized.")},
Hm(a){return new A.cV("Field '"+a+"' has already been initialized.")},
Ch(a){var s,r=a^48
if(r<=9)return r
s=a|32
if(97<=s&&s<=102)return s-87
return-1},
cF(a,b){a=a+b&536870911
a=a+((a&524287)<<10)&536870911
return a^a>>>6},
nm(a){a=a+((a&67108863)<<3)&536870911
a^=a>>>11
return a+((a&16383)<<15)&536870911},
aF(a,b,c){return a},
DG(a){var s,r
for(s=$.bA.length,r=0;r<s;++r)if(a===$.bA[r])return!0
return!1},
ag(a,b,c,d){A.aE(b,"start")
if(c!=null){A.aE(c,"end")
if(b>c)A.W(A.ap(b,0,c,"start",null))}return new A.dy(a,b,c,d.i("dy<0>"))},
fm(a,b,c,d){if(t.V.b(a))return new A.dk(a,b,c.i("@<0>").F(d).i("dk<1,2>"))
return new A.bT(a,b,c.i("@<0>").F(d).i("bT<1,2>"))},
j0(a,b,c){var s="takeCount"
A.cQ(b,s,t.S)
A.aE(b,s)
if(t.V.b(a))return new A.f7(a,b,c.i("f7<0>"))
return new A.dz(a,b,c.i("dz<0>"))},
EH(a,b,c){var s="count"
if(t.V.b(a)){A.cQ(b,s,t.S)
A.aE(b,s)
return new A.e2(a,b,c.i("e2<0>"))}A.cQ(b,s,t.S)
A.aE(b,s)
return new A.cB(a,b,c.i("cB<0>"))},
aO(a,b,c){if(t.V.b(a))return new A.dj(a,b,c.i("dj<0>"))
return new A.bR(a,b,c.i("bR<0>"))},
af(){return new A.cD("No element")},
Hj(){return new A.cD("Too many elements")},
Ei(){return new A.cD("Too few elements")},
iP(a,b,c,d,e){if(c-b<=32)A.HJ(a,b,c,d,e)
else A.HI(a,b,c,d,e)},
HJ(a,b,c,d,e){var s,r,q,p,o,n
for(s=b+1,r=J.ad(a);s<=c;++s){q=r.h(a,s)
p=s
for(;;){if(p>b){o=d.$2(r.h(a,p-1),q)
if(typeof o!=="number")return o.aK()
o=o>0}else o=!1
if(!o)break
n=p-1
r.j(a,p,r.h(a,n))
p=n}r.j(a,p,q)}},
HI(a3,a4,a5,a6,a7){var s,r,q,p,o,n,m,l,k,j=B.e.ai(a5-a4+1,6),i=a4+j,h=a5-j,g=B.e.ai(a4+a5,2),f=g-j,e=g+j,d=J.ad(a3),c=d.h(a3,i),b=d.h(a3,f),a=d.h(a3,g),a0=d.h(a3,e),a1=d.h(a3,h),a2=a6.$2(c,b)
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
A.iP(a3,a4,r-2,a6,a7)
A.iP(a3,q+2,a5,a6,a7)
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
break}}A.iP(a3,r,q,a6,a7)}else A.iP(a3,r,q,a6,a7)},
d2:function d2(){},
f1:function f1(a,b){this.a=a
this.$ti=b},
dc:function dc(a,b){this.a=a
this.$ti=b},
fS:function fS(a,b){this.a=a
this.$ti=b},
fP:function fP(){},
on:function on(a,b){this.a=a
this.b=b},
ck:function ck(a,b){this.a=a
this.$ti=b},
dd:function dd(a,b){this.a=a
this.$ti=b},
lX:function lX(a,b){this.a=a
this.b=b},
lW:function lW(a){this.a=a},
cV:function cV(a){this.a=a},
bO:function bO(a){this.a=a},
Cp:function Cp(){},
nd:function nd(){},
M:function M(){},
Q:function Q(){},
dy:function dy(a,b,c,d){var _=this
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
bT:function bT(a,b,c){this.a=a
this.b=b
this.$ti=c},
dk:function dk(a,b,c){this.a=a
this.b=b
this.$ti=c},
fn:function fn(a,b,c){var _=this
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
cI:function cI(a,b,c){this.a=a
this.b=b
this.$ti=c},
dm:function dm(a,b,c){this.a=a
this.b=b
this.$ti=c},
fa:function fa(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
dz:function dz(a,b,c){this.a=a
this.b=b
this.$ti=c},
f7:function f7(a,b,c){this.a=a
this.b=b
this.$ti=c},
dA:function dA(a,b,c){this.a=a
this.b=b
this.$ti=c},
cB:function cB(a,b,c){this.a=a
this.b=b
this.$ti=c},
e2:function e2(a,b,c){this.a=a
this.b=b
this.$ti=c},
fC:function fC(a,b,c){this.a=a
this.b=b
this.$ti=c},
dl:function dl(a){this.$ti=a},
f8:function f8(a){this.$ti=a},
fK:function fK(a,b){this.a=a
this.$ti=b},
fL:function fL(a,b){this.a=a
this.$ti=b},
ds:function ds(a,b){this.a=a
this.$ti=b},
ft:function ft(a,b){this.a=a
this.b=null
this.$ti=b},
bR:function bR(a,b,c){this.a=a
this.b=b
this.$ti=c},
dj:function dj(a,b,c){this.a=a
this.b=b
this.$ti=c},
a4:function a4(a,b,c){var _=this
_.a=a
_.b=b
_.c=-1
_.$ti=c},
ar:function ar(){},
c8:function c8(){},
er:function er(){},
cz:function cz(a,b){this.a=a
this.$ti=b},
fG:function fG(a){this.a=a},
hy:function hy(){},
H8(){throw A.l(A.am("Cannot modify unmodifiable Map"))},
H9(){throw A.l(A.am("Cannot modify constant Set"))},
Gc(a){var s=A.Gb(a)
if(s!=null)return s
return"minified:"+a},
Lq(a,b){var s
if(b!=null){s=b.x
if(s!=null)return s}return t.dX.b(a)},
b(a){var s
if(typeof a=="string")return a
if(typeof a=="number"){if(a!==0)return""+a}else if(!0===a)return"true"
else if(!1===a)return"false"
else if(a==null)return"null"
s=J.bo(a)
return s},
eg(a){var s,r=$.Ex
if(r==null)r=$.Ex=Symbol("identityHashCode")
s=a[r]
if(s==null){s=Math.random()*0x3fffffff|0
a[r]=s}return s},
ei(a,b){var s,r=/^\s*[+-]?((0x[a-f0-9]+)|(\d+)|([a-z0-9]+))\s*$/i.exec(a)
if(r==null)return null
if(3>=r.length)return A.h(r,3)
s=r[3]
if(s!=null)return parseInt(a,10)
if(r[2]!=null)return parseInt(a,16)
return null},
eh(a){var s,r
if(!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(a))return null
s=parseFloat(a)
if(isNaN(s)){r=B.a.v(a)
if(r==="NaN"||r==="+NaN"||r==="-NaN")return s
return null}return s},
iG(a){var s,r,q,p
if(a instanceof A.D)return A.bh(A.aK(a),null)
s=J.cf(a)
if(s===B.ba||s===B.bc||t.cx.b(a)){r=B.ak(a)
if(r!=="Object"&&r!=="")return r
q=a.constructor
if(typeof q=="function"){p=q.name
if(typeof p=="string"&&p!=="Object"&&p!=="")return p}}return A.bh(A.aK(a),null)},
Ey(a){var s,r,q
if(a==null||typeof a=="number"||A.dQ(a))return J.bo(a)
if(typeof a=="string")return JSON.stringify(a)
if(a instanceof A.b8)return a.n(0)
if(a instanceof A.aR)return a.fV(!0)
s=$.GE()
for(r=0;r<1;++r){q=s[r].kM(a)
if(q!=null)return q}return"Instance of '"+A.iG(a)+"'"},
Hx(){return Date.now()},
HB(){var s,r
if($.n7!==0)return
$.n7=1000
if(typeof window=="undefined")return
s=window
if(s==null)return
if(!!s.dartUseDateNowForTicks)return
r=s.performance
if(r==null)return
if(typeof r.now!="function")return
$.n7=1e6
$.D7=new A.n6(r)},
Hw(){if(!!self.location)return self.location.href
return null},
Ew(a){var s,r,q,p,o=a.length
if(o<=500)return String.fromCharCode.apply(null,a)
for(s="",r=0;r<o;r=q){q=r+500
p=q<o?q:o
s+=String.fromCharCode.apply(null,a.slice(r,p))}return s},
HD(a){var s,r,q,p=A.c([],t._)
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.p)(a),++r){q=a[r]
if(!A.cN(q))throw A.l(A.eP(q))
if(q<=65535)B.b.t(p,q)
else if(q<=1114111){B.b.t(p,55296+(B.e.cc(q-65536,10)&1023))
B.b.t(p,56320+(q&1023))}else throw A.l(A.eP(q))}return A.Ew(p)},
HC(a){var s,r,q
for(s=a.length,r=0;r<s;++r){q=a[r]
if(!A.cN(q))throw A.l(A.eP(q))
if(q<0)throw A.l(A.eP(q))
if(q>65535)return A.HD(a)}return A.Ew(a)},
HE(a,b,c){var s,r,q,p
if(c<=500&&b===0&&c===a.length)return String.fromCharCode.apply(null,a)
for(s=b,r="";s<c;s=q){q=s+500
p=q<c?q:c
r+=String.fromCharCode.apply(null,a.subarray(s,p))}return r},
al(a){var s
if(0<=a){if(a<=65535)return String.fromCharCode(a)
if(a<=1114111){s=a-65536
return String.fromCharCode((B.e.cc(s,10)|55296)>>>0,s&1023|56320)}}throw A.l(A.ap(a,0,1114111,null,null))},
EA(a,b,c,d,e,f,g,h,i){var s,r,q,p=b-1
if(0<=a&&a<100){a+=400
p-=4800}s=B.e.an(h,1000)
g+=B.e.ai(h-s,1000)
r=i?Date.UTC(a,p,c,d,e,f,g):new Date(a,p,c,d,e,f,g).valueOf()
q=!0
if(!isNaN(r))if(!(r<-864e13))if(!(r>864e13))q=r===864e13&&s!==0
if(q)return null
return r},
bu(a){if(a.date===void 0)a.date=new Date(a.a)
return a.date},
bG(a){return a.c?A.bu(a).getUTCFullYear()+0:A.bu(a).getFullYear()+0},
cw(a){return a.c?A.bu(a).getUTCMonth()+1:A.bu(a).getMonth()+1},
fv(a){return a.c?A.bu(a).getUTCDate()+0:A.bu(a).getDate()+0},
D5(a){return a.c?A.bu(a).getUTCHours()+0:A.bu(a).getHours()+0},
D6(a){return a.c?A.bu(a).getUTCMinutes()+0:A.bu(a).getMinutes()+0},
HA(a){return a.c?A.bu(a).getUTCSeconds()+0:A.bu(a).getSeconds()+0},
Hz(a){return a.c?A.bu(a).getUTCMilliseconds()+0:A.bu(a).getMilliseconds()+0},
Hy(a){var s=a.$thrownJsError
if(s==null)return null
return A.b3(s)},
Ez(a,b){var s
if(a.$thrownJsError==null){s=new Error()
A.aA(a,s)
a.$thrownJsError=s
s.stack=b.n(0)}},
hC(a){throw A.l(A.eP(a))},
h(a,b){if(a==null)J.aq(a)
throw A.l(A.k3(a,b))},
k3(a,b){var s,r="index"
if(!A.cN(b))return new A.bM(!0,b,r,null)
s=A.J(J.aq(a))
if(b<0||b>=s)return A.mE(b,s,a,r)
return A.n8(b,r)},
L5(a,b,c){if(a<0||a>c)return A.ap(a,0,c,"start",null)
if(b!=null)if(b<a||b>c)return A.ap(b,a,c,"end",null)
return new A.bM(!0,b,"end",null)},
eP(a){return new A.bM(!0,a,null,null)},
KS(a){return a},
l(a){return A.aA(a,new Error())},
aA(a,b){var s
if(a==null)a=new A.cG()
b.dartException=a
s=A.LI
if("defineProperty" in Object){Object.defineProperty(b,"message",{get:s})
b.name=""}else b.toString=s
return b},
LI(){return J.bo(this.dartException)},
W(a,b){throw A.aA(a,b==null?new Error():b)},
aC(a,b,c){var s
if(b==null)b=0
if(c==null)c=0
s=Error()
A.W(A.JQ(a,b,c),s)},
JQ(a,b,c){var s,r,q,p,o,n,m,l,k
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
return new A.fI("'"+s+"': Cannot "+o+" "+l+k+n)},
p(a){throw A.l(A.au(a))},
cH(a){var s,r,q,p,o,n
a=A.DJ(a.replace(String({}),"$receiver$"))
s=a.match(/\\\$[a-zA-Z]+\\\$/g)
if(s==null)s=A.c([],t.s)
r=s.indexOf("\\$arguments\\$")
q=s.indexOf("\\$argumentsExpr\\$")
p=s.indexOf("\\$expr\\$")
o=s.indexOf("\\$method\\$")
n=s.indexOf("\\$receiver\\$")
return new A.nn(a.replace(new RegExp("\\\\\\$arguments\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$argumentsExpr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$expr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$method\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$receiver\\\\\\$","g"),"((?:x|[^x])*)"),r,q,p,o,n)},
no(a){return function($expr$){var $argumentsExpr$="$arguments$"
try{$expr$.$method$($argumentsExpr$)}catch(s){return s.message}}(a)},
EK(a){return function($expr$){try{$expr$.$method$}catch(s){return s.message}}(a)},
D2(a,b){var s=b==null,r=s?null:b.method
return new A.ij(a,r,s?null:b.receiver)},
ae(a){var s
if(a==null)return new A.iA(a)
if(a instanceof A.f9){s=a.a
return A.da(a,s==null?A.be(s):s)}if(typeof a!=="object")return a
if("dartException" in a)return A.da(a,a.dartException)
return A.KH(a)},
da(a,b){if(t.fz.b(b))if(b.$thrownJsError==null)b.$thrownJsError=a
return b},
KH(a){var s,r,q,p,o,n,m,l,k,j,i,h,g
if(!("message" in a))return a
s=a.message
if("number" in a&&typeof a.number=="number"){r=a.number
q=r&65535
if((B.e.cc(r,16)&8191)===10)switch(q){case 438:return A.da(a,A.D2(A.b(s)+" (Error "+q+")",null))
case 445:case 5007:A.b(s)
return A.da(a,new A.fu())}}if(a instanceof TypeError){p=$.Gj()
o=$.Gk()
n=$.Gl()
m=$.Gm()
l=$.Gp()
k=$.Gq()
j=$.Go()
$.Gn()
i=$.Gs()
h=$.Gr()
g=p.aW(s)
if(g!=null)return A.da(a,A.D2(A.n(s),g))
else{g=o.aW(s)
if(g!=null){g.method="call"
return A.da(a,A.D2(A.n(s),g))}else if(n.aW(s)!=null||m.aW(s)!=null||l.aW(s)!=null||k.aW(s)!=null||j.aW(s)!=null||m.aW(s)!=null||i.aW(s)!=null||h.aW(s)!=null){A.n(s)
return A.da(a,new A.fu())}}return A.da(a,new A.j4(typeof s=="string"?s:""))}if(a instanceof RangeError){if(typeof s=="string"&&s.indexOf("call stack")!==-1)return new A.fD()
s=function(b){try{return String(b)}catch(f){}return null}(a)
return A.da(a,new A.bM(!1,null,null,typeof s=="string"?s.replace(/^RangeError:\s*/,""):s))}if(typeof InternalError=="function"&&a instanceof InternalError)if(typeof s=="string"&&s==="too much recursion")return new A.fD()
return a},
b3(a){var s
if(a instanceof A.f9)return a.b
if(a==null)return new A.hj(a)
s=a.$cachedTrace
if(s!=null)return s
s=new A.hj(a)
if(typeof a==="object")a.$cachedTrace=s
return s},
d8(a){if(a==null)return J.b4(a)
if(typeof a=="object")return A.eg(a)
return J.b4(a)},
KY(a){if(typeof a=="number")return B.f.gM(a)
if(a instanceof A.ho)return A.eg(a)
if(a instanceof A.aR)return a.gM(a)
if(a instanceof A.fG)return a.gM(0)
return A.d8(a)},
FU(a,b){var s,r,q,p=a.length
for(s=0;s<p;s=q){r=s+1
q=r+1
b.j(0,a[s],a[r])}return b},
Lb(a,b){var s,r=a.length
for(s=0;s<r;++s)b.t(0,a[s])
return b},
K5(a,b,c,d,e,f){t.c.a(a)
switch(A.J(b)){case 0:return a.$0()
case 1:return a.$1(c)
case 2:return a.$2(c,d)
case 3:return a.$3(c,d,e)
case 4:return a.$4(c,d,e,f)}throw A.l(new A.jw("Unsupported number of arguments for wrapped closure"))},
dR(a,b){var s=a.$identity
if(!!s)return s
s=A.KZ(a,b)
a.$identity=s
return s},
KZ(a,b){var s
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
return function(c,d,e){return function(f,g,h,i){return e(c,d,f,g,h,i)}}(a,b,A.K5)},
H7(a2){var s,r,q,p,o,n,m,l,k,j,i=a2.co,h=a2.iS,g=a2.iI,f=a2.nDA,e=a2.aI,d=a2.fs,c=a2.cs,b=d[0],a=c[0],a0=i[b],a1=a2.fT
a1.toString
s=h?Object.create(new A.iW().constructor.prototype):Object.create(new A.dZ(null,null).constructor.prototype)
s.$initialize=s.constructor
r=h?function static_tear_off(){this.$initialize()}:function tear_off(a3,a4){this.$initialize(a3,a4)}
s.constructor=r
r.prototype=s
s.$_name=b
s.$_target=a0
q=!h
if(q)p=A.Eb(b,a0,g,f)
else{s.$static_name=b
p=a0}s.$S=A.H3(a1,h,g)
s[a]=p
for(o=p,n=1;n<d.length;++n){m=d[n]
if(typeof m=="string"){l=i[m]
k=m
m=l}else k=""
j=c[n]
if(j!=null){if(q)m=A.Eb(k,m,g,f)
s[j]=m}if(n===e)o=m}s.$C=o
s.$R=a2.rC
s.$D=a2.dV
return r},
H3(a,b,c){if(typeof a=="number")return a
if(typeof a=="string"){if(b)throw A.l("Cannot compute signature for static tearoff.")
return function(d,e){return function(){return e(this,d)}}(a,A.H_)}throw A.l("Error in functionType of tearoff")},
H4(a,b,c,d){var s=A.E9
switch(b?-1:a){case 0:return function(e,f){return function(){return f(this)[e]()}}(c,s)
case 1:return function(e,f){return function(g){return f(this)[e](g)}}(c,s)
case 2:return function(e,f){return function(g,h){return f(this)[e](g,h)}}(c,s)
case 3:return function(e,f){return function(g,h,i){return f(this)[e](g,h,i)}}(c,s)
case 4:return function(e,f){return function(g,h,i,j){return f(this)[e](g,h,i,j)}}(c,s)
case 5:return function(e,f){return function(g,h,i,j,k){return f(this)[e](g,h,i,j,k)}}(c,s)
default:return function(e,f){return function(){return e.apply(f(this),arguments)}}(d,s)}},
Eb(a,b,c,d){if(c)return A.H6(a,b,d)
return A.H4(b.length,d,a,b)},
H5(a,b,c,d){var s=A.E9,r=A.H0
switch(b?-1:a){case 0:throw A.l(new A.iM("Intercepted function with no arguments."))
case 1:return function(e,f,g){return function(){return f(this)[e](g(this))}}(c,r,s)
case 2:return function(e,f,g){return function(h){return f(this)[e](g(this),h)}}(c,r,s)
case 3:return function(e,f,g){return function(h,i){return f(this)[e](g(this),h,i)}}(c,r,s)
case 4:return function(e,f,g){return function(h,i,j){return f(this)[e](g(this),h,i,j)}}(c,r,s)
case 5:return function(e,f,g){return function(h,i,j,k){return f(this)[e](g(this),h,i,j,k)}}(c,r,s)
case 6:return function(e,f,g){return function(h,i,j,k,l){return f(this)[e](g(this),h,i,j,k,l)}}(c,r,s)
default:return function(e,f,g){return function(){var q=[g(this)]
Array.prototype.push.apply(q,arguments)
return e.apply(f(this),q)}}(d,r,s)}},
H6(a,b,c){var s,r
if($.E7==null)$.E7=A.E6("interceptor")
if($.E8==null)$.E8=A.E6("receiver")
s=b.length
r=A.H5(s,c,a,b)
return r},
Dy(a){return A.H7(a)},
H_(a,b){return A.ht(v.typeUniverse,A.aK(a.a),b)},
E9(a){return a.a},
H0(a){return a.b},
E6(a){var s,r,q,p=new A.dZ("receiver","interceptor"),o=Object.getOwnPropertyNames(p)
o.$flags=1
s=o
for(o=s.length,r=0;r<o;++r){q=s[r]
if(p[q]===a)return q}throw A.l(A.ak("Field name "+a+" not found.",null))},
Ce(a){return v.getIsolateTag(a)},
eV(){return v.G},
Mx(a,b,c){Object.defineProperty(a,b,{value:c,enumerable:false,writable:true,configurable:true})},
Lr(a){var s,r,q,p,o,n=A.n($.FX.$1(a)),m=$.BW[n]
if(m!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}s=$.Cl[n]
if(s!=null)return s
r=v.interceptorsByTag[n]
if(r==null){q=A.a3($.FL.$2(a,n))
if(q!=null){m=$.BW[q]
if(m!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}s=$.Cl[q]
if(s!=null)return s
r=v.interceptorsByTag[q]
n=q}}if(r==null)return null
s=r.prototype
p=n[0]
if(p==="!"){m=A.Co(s)
$.BW[n]=m
Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}if(p==="~"){$.Cl[n]=s
return s}if(p==="-"){o=A.Co(s)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:o,enumerable:false,writable:true,configurable:true})
return o.i}if(p==="+")return A.G3(a,s)
if(p==="*")throw A.l(A.EL(n))
if(v.leafTags[n]===true){o=A.Co(s)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:o,enumerable:false,writable:true,configurable:true})
return o.i}else return A.G3(a,s)},
G3(a,b){var s=Object.getPrototypeOf(a)
Object.defineProperty(s,v.dispatchPropertyName,{value:J.DH(b,s,null,null),enumerable:false,writable:true,configurable:true})
return b},
Co(a){return J.DH(a,!1,null,!!a.$ibs)},
Lt(a,b,c){var s=b.prototype
if(v.leafTags[a]===true)return A.Co(s)
else return J.DH(s,c,null,null)},
Ll(){if(!0===$.DF)return
$.DF=!0
A.Lm()},
Lm(){var s,r,q,p,o,n,m,l
$.BW=Object.create(null)
$.Cl=Object.create(null)
A.Lk()
s=v.interceptorsByTag
r=Object.getOwnPropertyNames(s)
if(typeof window!="undefined"){window
q=function(){}
for(p=0;p<r.length;++p){o=r[p]
n=$.G5.$1(o)
if(n!=null){m=A.Lt(o,s[o],n)
if(m!=null){Object.defineProperty(n,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
q.prototype=n}}}}for(p=0;p<r.length;++p){o=r[p]
if(/^[A-Za-z_]/.test(o)){l=s[o]
s["!"+o]=l
s["~"+o]=l
s["-"+o]=l
s["+"+o]=l
s["*"+o]=l}}},
Lk(){var s,r,q,p,o,n,m=B.aY()
m=A.eO(B.aZ,A.eO(B.b_,A.eO(B.al,A.eO(B.al,A.eO(B.b0,A.eO(B.b1,A.eO(B.b2(B.ak),m)))))))
if(typeof dartNativeDispatchHooksTransformer!="undefined"){s=dartNativeDispatchHooksTransformer
if(typeof s=="function")s=[s]
if(Array.isArray(s))for(r=0;r<s.length;++r){q=s[r]
if(typeof q=="function")m=q(m)||m}}p=m.getTag
o=m.getUnknownTag
n=m.prototypeForTag
$.FX=new A.Ci(p)
$.FL=new A.Cj(o)
$.G5=new A.Ck(n)},
eO(a,b){return a(b)||b},
Jd(a,b){var s,r
for(s=0;s<a.length;++s){r=a[s]
if(!(s<b.length))return A.h(b,s)
if(!J.j(r,b[s]))return!1}return!0},
L4(a,b){var s=b.length,r=v.rttc[""+s+";"+a]
if(r==null)return null
if(s===0)return r
if(s===r.length)return r.apply(null,b)
return r(b)},
D0(a,b,c,d,e,f){var s=b?"m":"",r=c?"":"i",q=d?"u":"",p=e?"s":"",o=function(g,h){try{return new RegExp(g,h)}catch(n){return n}}(a,s+r+q+p+f)
if(o instanceof RegExp)return o
throw A.l(A.aD("Illegal RegExp pattern ("+String(o)+")",a,null))},
LC(a,b,c){var s
if(typeof b=="string")return a.indexOf(b,c)>=0
else if(b instanceof A.c3){s=B.a.O(a,c)
return b.b.test(s)}else return!J.CO(b,B.a.O(a,c)).gK(0)},
DB(a){if(a.indexOf("$",0)>=0)return a.replace(/\$/g,"$$$$")
return a},
LF(a,b,c,d){var s=b.e5(a,d)
if(s==null)return a
return A.DO(a,s.b.index,s.gI(),c)},
DJ(a){if(/[[\]{}()*+?.\\^$|]/.test(a))return a.replace(/[[\]{}()*+?.\\^$|]/g,"\\$&")
return a},
a8(a,b,c){var s
if(typeof b=="string")return A.LE(a,b,c)
if(b instanceof A.c3){s=b.gfw()
s.lastIndex=0
return a.replace(s,A.DB(c))}return A.LD(a,b,c)},
LD(a,b,c){var s,r,q,p
for(s=J.CO(b,a),s=s.gD(s),r=0,q="";s.m();){p=s.gp()
q=q+a.substring(r,p.gJ())+c
r=p.gI()}s=q+a.substring(r)
return s.charCodeAt(0)==0?s:s},
LE(a,b,c){var s,r,q
if(b===""){if(a==="")return c
s=a.length
for(r=c,q=0;q<s;++q)r=r+a[q]+c
return r.charCodeAt(0)==0?r:r}if(a.indexOf(b,0)<0)return a
if(a.length<500||c.indexOf("$",0)>=0)return a.split(b).join(c)
return a.replace(new RegExp(A.DJ(b),"g"),A.DB(c))},
Kl(a){var s=a.h(0,0)
s.toString
return s},
FI(a){return a},
DN(a,b,c,d){var s,r,q,p,o,n,m
if(c==null)c=A.Kj()
for(s=b.be(0,a),s=new A.es(s.a,s.b,s.c),r=t.lu,q=0,p="";s.m();){o=s.d
if(o==null)o=r.a(o)
n=o.b
m=n.index
p=p+A.b(A.FI(B.a.A(a,q,m)))+A.b(c.$1(o))
q=m+n[0].length}s=p+A.b(A.FI(B.a.O(a,q)))
return s.charCodeAt(0)==0?s:s},
k7(a,b,c,d){var s,r,q,p
if(typeof b=="string"){s=a.indexOf(b,d)
if(s<0)return a
return A.DO(a,s,s+b.length,c)}if(b instanceof A.c3)return d===0?a.replace(b.b,A.DB(c)):A.LF(a,b,c,d)
r=J.GJ(b,a,d)
q=r.gD(r)
if(!q.m())return a
p=q.gp()
return B.a.bn(a,p.gJ(),p.gI(),c)},
DO(a,b,c,d){return a.substring(0,b)+d+a.substring(c)},
C:function C(a,b){this.a=a
this.b=b},
ay:function ay(a,b,c){this.a=a
this.b=b
this.c=c},
eF:function eF(a,b,c){this.a=a
this.b=b
this.c=c},
eG:function eG(a,b,c){this.a=a
this.b=b
this.c=c},
cc:function cc(a){this.a=a},
eH:function eH(a){this.a=a},
cd:function cd(a){this.a=a},
d5:function d5(a){this.a=a},
hf:function hf(a){this.a=a},
e1:function e1(){},
a9:function a9(a,b,c){this.a=a
this.b=b
this.$ti=c},
h2:function h2(a,b){this.a=a
this.$ti=b},
dK:function dK(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
cn:function cn(a,b){this.a=a
this.$ti=b},
f5:function f5(){},
f6:function f6(a,b,c){this.a=a
this.b=b
this.$ti=c},
id:function id(){},
cq:function cq(a,b){this.a=a
this.$ti=b},
n6:function n6(a){this.a=a},
fz:function fz(){},
nn:function nn(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
fu:function fu(){},
ij:function ij(a,b,c){this.a=a
this.b=b
this.c=c},
j4:function j4(a){this.a=a},
iA:function iA(a){this.a=a},
f9:function f9(a,b){this.a=a
this.b=b},
hj:function hj(a){this.a=a
this.b=null},
b8:function b8(){},
hX:function hX(){},
hY:function hY(){},
j1:function j1(){},
iW:function iW(){},
dZ:function dZ(a,b){this.a=a
this.b=b},
iM:function iM(a){this.a=a},
bk:function bk(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
mL:function mL(a){this.a=a},
mQ:function mQ(a,b){var _=this
_.a=a
_.b=b
_.d=_.c=null},
ba:function ba(a,b){this.a=a
this.$ti=b},
fk:function fk(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
dq:function dq(a,b){this.a=a
this.$ti=b},
bS:function bS(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
aG:function aG(a,b){this.a=a
this.$ti=b},
fj:function fj(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
fg:function fg(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
ff:function ff(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
Ci:function Ci(a){this.a=a},
Cj:function Cj(a){this.a=a},
Ck:function Ck(a){this.a=a},
aR:function aR(){},
eE:function eE(){},
d4:function d4(){},
cb:function cb(){},
c3:function c3(a,b){var _=this
_.a=a
_.b=b
_.e=_.d=_.c=null},
eD:function eD(a){this.b=a},
jb:function jb(a,b,c){this.a=a
this.b=b
this.c=c},
es:function es(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=null},
eo:function eo(a,b){this.a=a
this.c=b},
jQ:function jQ(a,b,c){this.a=a
this.b=b
this.c=c},
jR:function jR(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=null},
LG(a){throw A.aA(A.Eo(a),new Error())},
ch(){throw A.aA(A.Hn(""),new Error())},
hF(){throw A.aA(A.Hm(""),new Error())},
G9(){throw A.aA(A.Eo(""),new Error())},
Db(){var s=new A.oo()
return s.b=s},
oo:function oo(){this.b=null},
B2(a){var s,r,q
if(t.iy.b(a))return a
s=J.ad(a)
r=A.bb(s.gl(a),null,!1,t.z)
for(q=0;q<s.gl(a);++q)B.b.j(r,q,s.h(a,q))
return r},
Ht(a){return new Int8Array(a)},
Hu(a){return new Uint8Array(a)},
D4(a,b,c){var s=new Uint8Array(a,b)
return s},
cM(a,b,c){if(a>>>0!==a||a>=c)throw A.l(A.k3(b,a))},
Fs(a,b,c){var s
if(!(a>>>0!==a))if(b==null)s=a>c
else s=b>>>0!==b||a>b||b>c
else s=!0
if(s)throw A.l(A.L5(a,b,c))
if(b==null)return c
return b},
cY:function cY(){},
cX:function cX(){},
fq:function fq(){},
jW:function jW(a){this.a=a},
ir:function ir(){},
aV:function aV(){},
fp:function fp(){},
bt:function bt(){},
is:function is(){},
it:function it(){},
iu:function iu(){},
iv:function iv(){},
iw:function iw(){},
ix:function ix(){},
fr:function fr(){},
fs:function fs(){},
cu:function cu(){},
h8:function h8(){},
h9:function h9(){},
ha:function ha(){},
hb:function hb(){},
D8(a,b){var s=b.c
return s==null?b.c=A.hr(a,"a6",[b.x]):s},
EG(a){var s=a.w
if(s===6||s===7)return A.EG(a.x)
return s===11||s===12},
HH(a){return a.as},
k4(a,b){var s,r=b.length
for(s=0;s<r;++s)if(!a[s].b(b[s]))return!1
return!0},
as(a){return A.AG(v.typeUniverse,a,!1)},
Lo(a,b){var s,r,q,p,o
if(a==null)return null
s=b.y
r=a.Q
if(r==null)r=a.Q=new Map()
q=b.as
p=r.get(q)
if(p!=null)return p
o=A.d7(v.typeUniverse,a.x,s,0)
r.set(q,o)
return o},
d7(a1,a2,a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=a2.w
switch(a0){case 5:case 1:case 2:case 3:case 4:return a2
case 6:s=a2.x
r=A.d7(a1,s,a3,a4)
if(r===s)return a2
return A.F9(a1,r,!0)
case 7:s=a2.x
r=A.d7(a1,s,a3,a4)
if(r===s)return a2
return A.F8(a1,r,!0)
case 8:q=a2.y
p=A.eN(a1,q,a3,a4)
if(p===q)return a2
return A.hr(a1,a2.x,p)
case 9:o=a2.x
n=A.d7(a1,o,a3,a4)
m=a2.y
l=A.eN(a1,m,a3,a4)
if(n===o&&l===m)return a2
return A.Dk(a1,n,l)
case 10:k=a2.x
j=a2.y
i=A.eN(a1,j,a3,a4)
if(i===j)return a2
return A.Fa(a1,k,i)
case 11:h=a2.x
g=A.d7(a1,h,a3,a4)
f=a2.y
e=A.KE(a1,f,a3,a4)
if(g===h&&e===f)return a2
return A.F7(a1,g,e)
case 12:d=a2.y
a4+=d.length
c=A.eN(a1,d,a3,a4)
o=a2.x
n=A.d7(a1,o,a3,a4)
if(c===d&&n===o)return a2
return A.Dl(a1,n,c,!0)
case 13:b=a2.x
if(b<a4)return a2
a=a3[b-a4]
if(a==null)return a2
return a
default:throw A.l(A.hQ("Attempted to substitute unexpected RTI kind "+a0))}},
eN(a,b,c,d){var s,r,q,p,o=b.length,n=A.AM(o)
for(s=!1,r=0;r<o;++r){q=b[r]
p=A.d7(a,q,c,d)
if(p!==q)s=!0
n[r]=p}return s?n:b},
KF(a,b,c,d){var s,r,q,p,o,n,m=b.length,l=A.AM(m)
for(s=!1,r=0;r<m;r+=3){q=b[r]
p=b[r+1]
o=b[r+2]
n=A.d7(a,o,c,d)
if(n!==o)s=!0
l.splice(r,3,q,p,n)}return s?l:b},
KE(a,b,c,d){var s,r=b.a,q=A.eN(a,r,c,d),p=b.b,o=A.eN(a,p,c,d),n=b.c,m=A.KF(a,n,c,d)
if(q===r&&o===p&&m===n)return b
s=new A.jC()
s.a=q
s.b=o
s.c=m
return s},
c(a,b){a[v.arrayRti]=b
return a},
k1(a){var s=a.$S
if(s!=null){if(typeof s=="number")return A.Lg(s)
return a.$S()}return null},
Ln(a,b){var s
if(A.EG(b))if(a instanceof A.b8){s=A.k1(a)
if(s!=null)return s}return A.aK(a)},
aK(a){if(a instanceof A.D)return A.z(a)
if(Array.isArray(a))return A.F(a)
return A.Ds(J.cf(a))},
F(a){var s=a[v.arrayRti],r=t.dG
if(s==null)return r
if(s.constructor!==r.constructor)return r
return s},
z(a){var s=a.$ti
return s!=null?s:A.Ds(a)},
Ds(a){var s=a.constructor,r=s.$ccache
if(r!=null)return r
return A.K1(a,s)},
K1(a,b){var s=a instanceof A.b8?Object.getPrototypeOf(Object.getPrototypeOf(a)).constructor:b,r=A.Jp(v.typeUniverse,s.name)
b.$ccache=r
return r},
Lg(a){var s,r=v.types,q=r[a]
if(typeof q=="string"){s=A.AG(v.typeUniverse,q,!1)
r[a]=s
return s}return q},
bK(a){return A.bi(A.z(a))},
DE(a){var s=A.k1(a)
return A.bi(s==null?A.aK(a):s)},
Dx(a){var s
if(a instanceof A.aR)return a.fq()
s=a instanceof A.b8?A.k1(a):null
if(s!=null)return s
if(t.aJ.b(a))return J.CP(a).a
if(Array.isArray(a))return A.F(a)
return A.aK(a)},
bi(a){var s=a.r
return s==null?a.r=new A.ho(a):s},
L9(a,b){var s,r,q=b,p=q.length
if(p===0)return t.aK
if(0>=p)return A.h(q,0)
s=A.ht(v.typeUniverse,A.Dx(q[0]),"@<0>")
for(r=1;r<p;++r){if(!(r<q.length))return A.h(q,r)
s=A.Fc(v.typeUniverse,s,A.Dx(q[r]))}return A.ht(v.typeUniverse,s,a)},
bB(a){return A.bi(A.AG(v.typeUniverse,a,!1))},
K0(a){var s=this
s.b=A.KC(s)
return s.b(a)},
KC(a){var s,r,q,p,o
if(a===t.K)return A.Kb
if(A.dT(a))return A.Kf
s=a.w
if(s===6)return A.JX
if(s===1)return A.Fz
if(s===7)return A.K6
r=A.KB(a)
if(r!=null)return r
if(s===8){q=a.x
if(a.y.every(A.dT)){a.f="$i"+q
if(q==="E")return A.K9
if(a===t.m)return A.K8
return A.Ke}}else if(s===10){p=A.L4(a.x,a.y)
o=p==null?A.Fz:p
return o==null?A.be(o):o}return A.JV},
KB(a){if(a.w===8){if(a===t.S)return A.cN
if(a===t.d||a===t.n)return A.Ka
if(a===t.N)return A.Kd
if(a===t.y)return A.dQ}return null},
K_(a){var s=this,r=A.JU
if(A.dT(s))r=A.JD
else if(s===t.K)r=A.be
else if(A.eS(s)){r=A.JW
if(s===t.aV)r=A.dP
else if(s===t.u)r=A.a3
else if(s===t.o9)r=A.Fr
else if(s===t.ae)r=A.az
else if(s===t.jX)r=A.JC
else if(s===t.mU)r=A.L}else if(s===t.S)r=A.J
else if(s===t.N)r=A.n
else if(s===t.y)r=A.ac
else if(s===t.n)r=A.aS
else if(s===t.d)r=A.aY
else if(s===t.m)r=A.m
s.a=r
return s.a(a)},
JV(a){var s=this
if(a==null)return A.eS(s)
return A.FZ(v.typeUniverse,A.Ln(a,s),s)},
JX(a){if(a==null)return!0
return this.x.b(a)},
Ke(a){var s,r=this
if(a==null)return A.eS(r)
s=r.f
if(a instanceof A.D)return!!a[s]
return!!J.cf(a)[s]},
K9(a){var s,r=this
if(a==null)return A.eS(r)
if(typeof a!="object")return!1
if(Array.isArray(a))return!0
s=r.f
if(a instanceof A.D)return!!a[s]
return!!J.cf(a)[s]},
K8(a){var s=this
if(a==null)return!1
if(typeof a=="object"){if(a instanceof A.D)return!!a[s.f]
return!0}if(typeof a=="function")return!0
return!1},
Fy(a){if(typeof a=="object"){if(a instanceof A.D)return t.m.b(a)
return!0}if(typeof a=="function")return!0
return!1},
JU(a){var s=this
if(a==null){if(A.eS(s))return a}else if(s.b(a))return a
throw A.aA(A.Fu(a,s),new Error())},
JW(a){var s=this
if(a==null||s.b(a))return a
throw A.aA(A.Fu(a,s),new Error())},
Fu(a,b){return new A.eJ("TypeError: "+A.EW(a,A.bh(b,null)))},
FO(a,b,c,d){if(A.FZ(v.typeUniverse,a,b))return a
throw A.aA(A.Jh("The type argument '"+A.bh(a,null)+"' is not a subtype of the type variable bound '"+A.bh(b,null)+"' of type variable '"+c+"' in '"+d+"'."),new Error())},
EW(a,b){return A.i7(a)+": type '"+A.bh(A.Dx(a),null)+"' is not a subtype of type '"+b+"'"},
Jh(a){return new A.eJ("TypeError: "+a)},
bJ(a,b){return new A.eJ("TypeError: "+A.EW(a,b))},
K6(a){var s=this
return s.x.b(a)||A.D8(v.typeUniverse,s).b(a)},
Kb(a){return a!=null},
be(a){if(a!=null)return a
throw A.aA(A.bJ(a,"Object"),new Error())},
Kf(a){return!0},
JD(a){return a},
Fz(a){return!1},
dQ(a){return!0===a||!1===a},
ac(a){if(!0===a)return!0
if(!1===a)return!1
throw A.aA(A.bJ(a,"bool"),new Error())},
Fr(a){if(!0===a)return!0
if(!1===a)return!1
if(a==null)return a
throw A.aA(A.bJ(a,"bool?"),new Error())},
aY(a){if(typeof a=="number")return a
throw A.aA(A.bJ(a,"double"),new Error())},
JC(a){if(typeof a=="number")return a
if(a==null)return a
throw A.aA(A.bJ(a,"double?"),new Error())},
cN(a){return typeof a=="number"&&Math.floor(a)===a},
J(a){if(typeof a=="number"&&Math.floor(a)===a)return a
throw A.aA(A.bJ(a,"int"),new Error())},
dP(a){if(typeof a=="number"&&Math.floor(a)===a)return a
if(a==null)return a
throw A.aA(A.bJ(a,"int?"),new Error())},
Ka(a){return typeof a=="number"},
aS(a){if(typeof a=="number")return a
throw A.aA(A.bJ(a,"num"),new Error())},
az(a){if(typeof a=="number")return a
if(a==null)return a
throw A.aA(A.bJ(a,"num?"),new Error())},
Kd(a){return typeof a=="string"},
n(a){if(typeof a=="string")return a
throw A.aA(A.bJ(a,"String"),new Error())},
a3(a){if(typeof a=="string")return a
if(a==null)return a
throw A.aA(A.bJ(a,"String?"),new Error())},
m(a){if(A.Fy(a))return a
throw A.aA(A.bJ(a,"JSObject"),new Error())},
L(a){if(a==null)return a
if(A.Fy(a))return a
throw A.aA(A.bJ(a,"JSObject?"),new Error())},
FE(a,b){var s,r,q
for(s="",r="",q=0;q<a.length;++q,r=", ")s+=r+A.bh(a[q],b)
return s},
Kv(a,b){var s,r,q,p,o,n,m=a.x,l=a.y
if(""===m)return"("+A.FE(l,b)+")"
s=l.length
r=m.split(",")
q=r.length-s
for(p="(",o="",n=0;n<s;++n,o=", "){p+=o
if(q===0)p+="{"
p+=A.bh(l[n],b)
if(q>=0)p+=" "+r[q];++q}return p+"})"},
Fv(a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=", ",a2=null
if(a5!=null){s=a5.length
if(a4==null)a4=A.c([],t.s)
else a2=a4.length
r=a4.length
for(q=s;q>0;--q)B.b.t(a4,"T"+(r+q))
for(p=t.X,o="<",n="",q=0;q<s;++q,n=a1){m=a4.length
l=m-1-q
if(!(l>=0))return A.h(a4,l)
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
if(l===8){p=A.KG(a.x)
o=a.y
return o.length>0?p+("<"+A.FE(o,b)+">"):p}if(l===10)return A.Kv(a,b)
if(l===11)return A.Fv(a,b,null)
if(l===12)return A.Fv(a.x,b,a.y)
if(l===13){n=a.x
m=b.length
n=m-1-n
if(!(n>=0&&n<m))return A.h(b,n)
return b[n]}return"?"},
KG(a){var s=A.Gb(a)
if(s!=null)return s
return"minified:"+a},
Jq(a,b){var s=a.tR[b]
while(typeof s=="string")s=a.tR[s]
return s},
Jp(a,b){var s,r,q,p,o,n=a.eT,m=n[b]
if(m==null)return A.AG(a,b,!1)
else if(typeof m=="number"){s=m
r=A.hs(a,5,"#")
q=A.AM(s)
for(p=0;p<s;++p)q[p]=r
o=A.hr(a,b,q)
n[b]=o
return o}else return m},
Jo(a,b){return A.Fp(a.tR,b)},
Jn(a,b){return A.Fp(a.eT,b)},
AG(a,b,c){var s,r=a.eC,q=r.get(b)
if(q!=null)return q
s=A.Fb(a,null,b,!1)
r.set(b,s)
return s},
ht(a,b,c){var s,r,q=b.z
if(q==null)q=b.z=new Map()
s=q.get(c)
if(s!=null)return s
r=A.Fb(a,b,c,!0)
q.set(c,r)
return r},
Fc(a,b,c){var s,r,q,p=b.Q
if(p==null)p=b.Q=new Map()
s=c.as
r=p.get(s)
if(r!=null)return r
q=A.Dk(a,b,c.w===9?c.y:[c])
p.set(s,q)
return q},
Fb(a,b,c,d){return A.J7(A.J1(a,b,c,d))},
d6(a,b){b.a=A.K_
b.b=A.K0
return b},
hs(a,b,c){var s,r,q=a.eC.get(c)
if(q!=null)return q
s=new A.bU(null,null)
s.w=b
s.as=c
r=A.d6(a,s)
a.eC.set(c,r)
return r},
F9(a,b,c){var s,r=b.as+"?",q=a.eC.get(r)
if(q!=null)return q
s=A.Jl(a,b,r,c)
a.eC.set(r,s)
return s},
Jl(a,b,c,d){var s,r,q
if(d){s=b.w
r=!0
if(!A.dT(b))if(!(b===t.b||b===t.B))if(s!==6)r=s===7&&A.eS(b.x)
if(r)return b
else if(s===1)return t.b}q=new A.bU(null,null)
q.w=6
q.x=b
q.as=c
return A.d6(a,q)},
F8(a,b,c){var s,r=b.as+"/",q=a.eC.get(r)
if(q!=null)return q
s=A.Jj(a,b,r,c)
a.eC.set(r,s)
return s},
Jj(a,b,c,d){var s,r
if(d){s=b.w
if(A.dT(b)||b===t.K)return b
else if(s===1)return A.hr(a,"a6",[b])
else if(b===t.b||b===t.B)return t.gK}r=new A.bU(null,null)
r.w=7
r.x=b
r.as=c
return A.d6(a,r)},
Jm(a,b){var s,r,q=""+b+"^",p=a.eC.get(q)
if(p!=null)return p
s=new A.bU(null,null)
s.w=13
s.x=b
s.as=q
r=A.d6(a,s)
a.eC.set(q,r)
return r},
hq(a){var s,r,q,p=a.length
for(s="",r="",q=0;q<p;++q,r=",")s+=r+a[q].as
return s},
Ji(a){var s,r,q,p,o,n=a.length
for(s="",r="",q=0;q<n;q+=3,r=","){p=a[q]
o=a[q+1]?"!":":"
s+=r+p+o+a[q+2].as}return s},
hr(a,b,c){var s,r,q,p=b
if(c.length>0)p+="<"+A.hq(c)+">"
s=a.eC.get(p)
if(s!=null)return s
r=new A.bU(null,null)
r.w=8
r.x=b
r.y=c
if(c.length>0)r.c=c[0]
r.as=p
q=A.d6(a,r)
a.eC.set(p,q)
return q},
Dk(a,b,c){var s,r,q,p,o,n
if(b.w===9){s=b.x
r=b.y.concat(c)}else{r=c
s=b}q=s.as+(";<"+A.hq(r)+">")
p=a.eC.get(q)
if(p!=null)return p
o=new A.bU(null,null)
o.w=9
o.x=s
o.y=r
o.as=q
n=A.d6(a,o)
a.eC.set(q,n)
return n},
Fa(a,b,c){var s,r,q="+"+(b+"("+A.hq(c)+")"),p=a.eC.get(q)
if(p!=null)return p
s=new A.bU(null,null)
s.w=10
s.x=b
s.y=c
s.as=q
r=A.d6(a,s)
a.eC.set(q,r)
return r},
F7(a,b,c){var s,r,q,p,o,n=b.as,m=c.a,l=m.length,k=c.b,j=k.length,i=c.c,h=i.length,g="("+A.hq(m)
if(j>0){s=l>0?",":""
g+=s+"["+A.hq(k)+"]"}if(h>0){s=l>0?",":""
g+=s+"{"+A.Ji(i)+"}"}r=n+(g+")")
q=a.eC.get(r)
if(q!=null)return q
p=new A.bU(null,null)
p.w=11
p.x=b
p.y=c
p.as=r
o=A.d6(a,p)
a.eC.set(r,o)
return o},
Dl(a,b,c,d){var s,r=b.as+("<"+A.hq(c)+">"),q=a.eC.get(r)
if(q!=null)return q
s=A.Jk(a,b,c,r,d)
a.eC.set(r,s)
return s},
Jk(a,b,c,d,e){var s,r,q,p,o,n,m,l
if(e){s=c.length
r=A.AM(s)
for(q=0,p=0;p<s;++p){o=c[p]
if(o.w===1){r[p]=o;++q}}if(q>0){n=A.d7(a,b,r,0)
m=A.eN(a,c,r,0)
return A.Dl(a,n,m,c!==m)}}l=new A.bU(null,null)
l.w=12
l.x=b
l.y=c
l.as=d
return A.d6(a,l)},
J1(a,b,c,d){return{u:a,e:b,r:c,s:[],p:0,n:d}},
J7(a){var s,r,q,p,o,n,m,l=a.r,k=a.s
for(s=l.length,r=0;r<s;){q=l.charCodeAt(r)
if(q>=48&&q<=57)r=A.J3(r+1,q,l,k)
else if((((q|32)>>>0)-97&65535)<26||q===95||q===36||q===124)r=A.F3(a,r,l,k,!1)
else if(q===46)r=A.F3(a,r,l,k,!0)
else{++r
switch(q){case 44:break
case 58:k.push(!1)
break
case 33:k.push(!0)
break
case 59:k.push(A.dM(a.u,a.e,k.pop()))
break
case 94:k.push(A.Jm(a.u,k.pop()))
break
case 35:k.push(A.hs(a.u,5,"#"))
break
case 64:k.push(A.hs(a.u,2,"@"))
break
case 126:k.push(A.hs(a.u,3,"~"))
break
case 60:k.push(a.p)
a.p=k.length
break
case 62:A.J5(a,k)
break
case 38:A.J4(a,k)
break
case 63:p=a.u
k.push(A.F9(p,A.dM(p,a.e,k.pop()),a.n))
break
case 47:p=a.u
k.push(A.F8(p,A.dM(p,a.e,k.pop()),a.n))
break
case 40:k.push(-3)
k.push(a.p)
a.p=k.length
break
case 41:A.J2(a,k)
break
case 91:k.push(a.p)
a.p=k.length
break
case 93:o=k.splice(a.p)
A.F4(a.u,a.e,o)
a.p=k.pop()
k.push(o)
k.push(-1)
break
case 123:k.push(a.p)
a.p=k.length
break
case 125:o=k.splice(a.p)
A.J8(a.u,a.e,o)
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
return A.dM(a.u,a.e,m)},
J3(a,b,c,d){var s,r,q=b-48
for(s=c.length;a<s;++a){r=c.charCodeAt(a)
if(!(r>=48&&r<=57))break
q=q*10+(r-48)}d.push(q)
return a},
F3(a,b,c,d,e){var s,r,q,p,o,n,m=b+1
for(s=c.length;m<s;++m){r=c.charCodeAt(m)
if(r===46){if(e)break
e=!0}else{if(!((((r|32)>>>0)-97&65535)<26||r===95||r===36||r===124))q=r>=48&&r<=57
else q=!0
if(!q)break}}p=c.substring(b,m)
if(e){s=a.u
o=a.e
if(o.w===9)o=o.x
n=A.Jq(s,o.x)[p]
if(n==null)A.W('No "'+p+'" in "'+A.HH(o)+'"')
d.push(A.ht(s,o,n))}else d.push(p)
return m},
J5(a,b){var s,r=a.u,q=A.F2(a,b),p=b.pop()
if(typeof p=="string")b.push(A.hr(r,p,q))
else{s=A.dM(r,a.e,p)
switch(s.w){case 11:b.push(A.Dl(r,s,q,a.n))
break
default:b.push(A.Dk(r,s,q))
break}}},
J2(a,b){var s,r,q,p=a.u,o=b.pop(),n=null,m=null
if(typeof o=="number")switch(o){case-1:n=b.pop()
break
case-2:m=b.pop()
break
default:b.push(o)
break}else b.push(o)
s=A.F2(a,b)
o=b.pop()
switch(o){case-3:o=b.pop()
if(n==null)n=p.sEA
if(m==null)m=p.sEA
r=A.dM(p,a.e,o)
q=new A.jC()
q.a=s
q.b=n
q.c=m
b.push(A.F7(p,r,q))
return
case-4:b.push(A.Fa(p,b.pop(),s))
return
default:throw A.l(A.hQ("Unexpected state under `()`: "+A.b(o)))}},
J4(a,b){var s=b.pop()
if(0===s){b.push(A.hs(a.u,1,"0&"))
return}if(1===s){b.push(A.hs(a.u,4,"1&"))
return}throw A.l(A.hQ("Unexpected extended operation "+A.b(s)))},
F2(a,b){var s=b.splice(a.p)
A.F4(a.u,a.e,s)
a.p=b.pop()
return s},
dM(a,b,c){if(typeof c=="string")return A.hr(a,c,a.sEA)
else if(typeof c=="number"){b.toString
return A.J6(a,b,c)}else return c},
F4(a,b,c){var s,r=c.length
for(s=0;s<r;++s)c[s]=A.dM(a,b,c[s])},
J8(a,b,c){var s,r=c.length
for(s=2;s<r;s+=3)c[s]=A.dM(a,b,c[s])},
J6(a,b,c){var s,r,q=b.w
if(q===9){if(c===0)return b.x
s=b.y
r=s.length
if(c<=r)return s[c-1]
c-=r
b=b.x
q=b.w}else if(c===0)return b
if(q!==8)throw A.l(A.hQ("Indexed base must be an interface type"))
s=b.y
if(c<=s.length)return s[c-1]
throw A.l(A.hQ("Bad index "+c+" for "+b.n(0)))},
FZ(a,b,c){var s,r=b.d
if(r==null)r=b.d=new Map()
s=r.get(c)
if(s==null){s=A.aJ(a,b,null,c,null)
r.set(c,s)}return s},
aJ(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j,i
if(b===d)return!0
if(A.dT(d))return!0
s=b.w
if(s===4)return!0
if(A.dT(b))return!1
if(b.w===1)return!0
r=s===13
if(r)if(A.aJ(a,c[b.x],c,d,e))return!0
q=d.w
p=t.b
if(b===p||b===t.B){if(q===7)return A.aJ(a,b,c,d.x,e)
return d===p||d===t.B||q===6}if(d===t.K){if(s===7)return A.aJ(a,b.x,c,d,e)
return s!==6}if(s===7){if(!A.aJ(a,b.x,c,d,e))return!1
return A.aJ(a,A.D8(a,b),c,d,e)}if(s===6)return A.aJ(a,p,c,d,e)&&A.aJ(a,b.x,c,d,e)
if(q===7){if(A.aJ(a,b,c,d.x,e))return!0
return A.aJ(a,b,c,A.D8(a,d),e)}if(q===6)return A.aJ(a,b,c,p,e)||A.aJ(a,b,c,d.x,e)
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
if(!A.aJ(a,j,c,i,e)||!A.aJ(a,i,e,j,c))return!1}return A.Fx(a,b.x,c,d.x,e)}if(q===11){if(b===t.U)return!0
if(p)return!1
return A.Fx(a,b,c,d,e)}if(s===8){if(q!==8)return!1
return A.K7(a,b,c,d,e)}if(o&&q===10)return A.Kc(a,b,c,d,e)
return!1},
Fx(a3,a4,a5,a6,a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2
if(!A.aJ(a3,a4.x,a5,a6.x,a7))return!1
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
if(!A.aJ(a3,p[h],a7,g,a5))return!1}for(h=0;h<m;++h){g=l[h]
if(!A.aJ(a3,p[o+h],a7,g,a5))return!1}for(h=0;h<i;++h){g=l[m+h]
if(!A.aJ(a3,k[h],a7,g,a5))return!1}f=s.c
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
if(!A.aJ(a3,e[a+2],a7,g,a5))return!1
break}}while(b<d){if(f[b+1])return!1
b+=3}return!0},
K7(a,b,c,d,e){var s,r,q,p,o,n=b.x,m=d.x
while(n!==m){s=a.tR[n]
if(s==null)return!1
if(typeof s=="string"){n=s
continue}r=s[m]
if(r==null)return!1
q=r.length
p=q>0?new Array(q):v.typeUniverse.sEA
for(o=0;o<q;++o)p[o]=A.ht(a,b,r[o])
return A.Fq(a,p,null,c,d.y,e)}return A.Fq(a,b.y,null,c,d.y,e)},
Fq(a,b,c,d,e,f){var s,r=b.length
for(s=0;s<r;++s)if(!A.aJ(a,b[s],d,e[s],f))return!1
return!0},
Kc(a,b,c,d,e){var s,r=b.y,q=d.y,p=r.length
if(p!==q.length)return!1
if(b.x!==d.x)return!1
for(s=0;s<p;++s)if(!A.aJ(a,r[s],c,q[s],e))return!1
return!0},
eS(a){var s=a.w,r=!0
if(!(a===t.b||a===t.B))if(!A.dT(a))if(s!==6)r=s===7&&A.eS(a.x)
return r},
dT(a){var s=a.w
return s===2||s===3||s===4||s===5||a===t.X},
Fp(a,b){var s,r,q=Object.keys(b),p=q.length
for(s=0;s<p;++s){r=q[s]
a[r]=b[r]}},
AM(a){return a>0?new Array(a):v.typeUniverse.sEA},
bU:function bU(a,b){var _=this
_.a=a
_.b=b
_.r=_.f=_.d=_.c=null
_.w=0
_.as=_.Q=_.z=_.y=_.x=null},
jC:function jC(){this.c=this.b=this.a=null},
ho:function ho(a){this.a=a},
jv:function jv(){},
eJ:function eJ(a){this.a=a},
HZ(){var s,r,q
if(self.scheduleImmediate!=null)return A.KK()
if(self.MutationObserver!=null&&self.document!=null){s={}
r=self.document.createElement("div")
q=self.document.createElement("span")
s.a=null
new self.MutationObserver(A.dR(new A.o8(s),1)).observe(r,{childList:true})
return new A.o7(s,r,q)}else if(self.setImmediate!=null)return A.KL()
return A.KM()},
I_(a){self.scheduleImmediate(A.dR(new A.o9(t.M.a(a)),0))},
I0(a){self.setImmediate(A.dR(new A.oa(t.M.a(a)),0))},
I1(a){A.EJ(B.b7,t.M.a(a))},
EJ(a,b){var s=B.e.ai(a.a,1000)
return A.Jf(s<0?0:s,b)},
Jf(a,b){var s=new A.hn(!0)
s.io(a,b)
return s},
Jg(a,b){var s=new A.hn(!1)
s.ip(a,b)
return s},
v(a){return new A.fM(new A.Y($.V,a.i("Y<0>")),a.i("fM<0>"))},
u(a,b){a.$2(0,null)
b.b=!0
return b.a},
i(a,b){A.JE(a,b)},
t(a,b){b.aP(a)},
r(a,b){b.ci(A.ae(a),A.b3(a))},
JE(a,b){var s,r,q=new A.AV(b),p=new A.AW(b)
if(a instanceof A.Y)a.fS(q,p,t.z)
else{s=t.z
if(a instanceof A.Y)a.dF(q,p,s)
else{r=new A.Y($.V,t.j_)
r.a=8
r.c=a
r.fS(q,p,s)}}},
w(a){var s=function(b,c){return function(d,e){while(true){try{b(d,e)
break}catch(q){e=q
d=c}}}}(a,1),r=$.V
return r.ec(r,t.lD.a(new A.BD(s)),t.H,t.S,t.z)},
F6(a,b,c){return 0},
lG(a){var s
if(t.fz.b(a)){s=a.gbZ()
if(s!=null)return s}return B.R},
CX(a,b){var s=new A.Y($.V,b.i("Y<0>"))
A.CE(new A.me(a,s))
return s},
mf(a,b){var s
b.a(a)
s=new A.Y($.V,b.i("Y<0>"))
s.cS(a)
return s},
Fw(a,b){var s=$.V
if(s===B.r)return null
s.iL(s,a,b)
return null},
K2(a,b){if($.V!==B.r)A.Fw(a,b)
if(b==null)if(t.fz.b(a)){b=a.gbZ()
if(b==null){A.Ez(a,B.R)
b=B.R}}else b=B.R
else if(t.fz.b(a))A.Ez(a,b)
return new A.b5(a,b)},
xN(a,b,c){var s,r,q,p,o,n={},m=n.a=a
for(s=t.j_;r=m.a,(r&4)!==0;m=a){a=s.a(m.c)
n.a=a}if(m===b){s=A.HL()
b.cT(new A.b5(new A.bM(!0,m,null,"Cannot complete a future with itself"),s))
return}q=b.a&1
s=m.a=r|q
if((s&24)===0){p=t.F.a(b.c)
b.a=b.a&1|4
b.c=m
m.fF(p)
return}if(!c)if(b.c==null)m=(s&16)===0||q!==0
else m=!1
else m=!0
if(m){p=b.c7()
b.cV(n.a)
A.dI(b,p)
return}b.a^=2
o=b.b
o.c9(o,new A.xO(n,b))},
dI(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e={},d=e.a=a
for(s=t.A,r=t.F;;){q={}
p=d.a
o=(p&16)===0
n=!o
if(b==null){if(n&&(p&1)===0){m=s.a(d.c)
d=d.b
d.bt(d,m.a,m.b)}return}q.a=b
l=b.a
for(d=b;l!=null;d=l,l=k){d.a=null
A.dI(e.a,d)
q.a=l
k=l.a}j=e.a.c
q.b=n
q.c=j
if(o){p=d.c
p=(p&1)!==0||(p&15)===8}else p=!0
if(p){i=d.b.b
h=$.V
if(h!==i)$.V=i
else h=null
d=d.c
if((d&15)===8)new A.xS(q,e,n).$0()
else if(o){if((d&1)!==0)new A.xR(q,j).$0()}else if((d&2)!==0)new A.xQ(e,q).$0()
if(h!=null)$.V=h
d=q.c
if(d instanceof A.Y){p=q.a.$ti
p=p.i("a6<2>").b(d)||!p.y[1].b(d)}else p=!1
if(p){g=q.a.b
if((d.a&24)!==0){f=r.a(g.c)
g.c=null
b=g.cZ(f)
g.a=d.a&30|g.a&1
g.c=d.c
e.a=d
continue}else A.xN(d,g,!0)
return}}g=q.a.b
f=r.a(g.c)
g.c=null
b=g.cZ(f)
d=q.b
p=q.c
if(!d){g.$ti.c.a(p)
g.a=8
g.c=p}else{s.a(p)
g.a=g.a&1|16
g.c=p}e.a=g
d=g}},
FC(a,b){var s=t.ng
if(s.b(a))return b.ec(b,s.a(a),t.z,t.K,t.l)
s=t.mq
if(s.b(a))return b.bG(b,s.a(a),t.z,t.K)
throw A.l(A.hN(a,"onError",u.c))},
Km(){var s,r
for(s=$.eL;s!=null;s=$.eL){$.hA=null
r=s.b
$.eL=r
if(r==null)$.hz=null
s.a.$0()}},
KD(){$.Dt=!0
try{A.Km()}finally{$.hA=null
$.Dt=!1
if($.eL!=null)$.DU().$1(A.FM())}},
FG(a){var s=new A.jd(a),r=$.hz
if(r==null){$.eL=$.hz=s
if(!$.Dt)$.DU().$1(A.FM())}else $.hz=r.b=s},
Kz(a){var s,r,q,p=$.eL
if(p==null){A.FG(a)
$.hA=$.hz
return}s=new A.jd(a)
r=$.hA
if(r==null){s.b=p
$.eL=$.hA=s}else{q=r.b
s.b=q
$.hA=r.b=s
if(q==null)$.hz=s}},
CE(a){var s=$.V
if(B.r===s){A.Du(B.r,a)
return}A.Du(s,s.bF(s,a,t.H))
return},
LY(a,b){A.aF(a,"stream",t.K)
return new A.jP(b.i("jP<0>"))},
Dw(a){var s,r,q,p
if(a==null)return
try{a.$0()}catch(q){s=A.ae(q)
r=A.b3(q)
p=$.V
p.bt(p,A.be(s),t.l.a(r))}},
I3(a,b){if(b==null)b=A.KO()
if(t.b9.b(b))return a.ec(a,t.ng.a(b),t.z,t.K,t.l)
if(t.i6.b(b))return a.bG(a,t.mq.a(b),t.z,t.K)
throw A.l(A.ak("handleError callback must take either an Object (the error), or both an Object (the error) and a StackTrace.",null))},
Ko(a,b){var s
A.be(a)
t.l.a(b)
s=$.V
s.bt(s,a,b)},
Kn(){},
EI(a,b){var s=$.V
if(s===B.r)return s.fi(s,a,t.M.a(b))
return s.fi(s,a,t.M.a(s.jA(b)))},
HQ(a,b){var s=$.V
if(s===B.r)return s.fh(s,a,t.my.a(b))
return s.fh(s,a,t.my.a(s.h7(b,t.hU)))},
Kx(a,b){A.Kz(new A.Bx(a,b))},
Du(a,b){if(B.r!==a)b=a.h6(b,t.H)
A.FG(b)},
o8:function o8(a){this.a=a},
o7:function o7(a,b,c){this.a=a
this.b=b
this.c=c},
o9:function o9(a){this.a=a},
oa:function oa(a){this.a=a},
hn:function hn(a){this.a=a
this.b=null
this.c=0},
AD:function AD(a,b){this.a=a
this.b=b},
AC:function AC(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
fM:function fM(a,b){this.a=a
this.b=!1
this.$ti=b},
AV:function AV(a){this.a=a},
AW:function AW(a){this.a=a},
BD:function BD(a){this.a=a},
dN:function dN(a,b){var _=this
_.a=a
_.e=_.d=_.c=_.b=null
_.$ti=b},
ce:function ce(a,b){this.a=a
this.$ti=b},
b5:function b5(a,b){this.a=a
this.b=b},
me:function me(a,b){this.a=a
this.b=b},
et:function et(){},
aH:function aH(a,b){this.a=a
this.$ti=b},
c_:function c_(a,b,c,d,e){var _=this
_.a=null
_.b=a
_.c=b
_.d=c
_.e=d
_.$ti=e},
Y:function Y(a,b){var _=this
_.a=0
_.b=a
_.c=null
_.$ti=b},
xK:function xK(a,b){this.a=a
this.b=b},
xP:function xP(a,b){this.a=a
this.b=b},
xO:function xO(a,b){this.a=a
this.b=b},
xM:function xM(a,b){this.a=a
this.b=b},
xL:function xL(a,b){this.a=a
this.b=b},
xS:function xS(a,b,c){this.a=a
this.b=b
this.c=c},
xT:function xT(a,b){this.a=a
this.b=b},
xU:function xU(a){this.a=a},
xR:function xR(a,b){this.a=a
this.b=b},
xQ:function xQ(a,b){this.a=a
this.b=b},
jd:function jd(a){this.a=a
this.b=null},
aQ:function aQ(){},
nh:function nh(a,b){this.a=a
this.b=b},
ni:function ni(a,b){this.a=a
this.b=b},
dx:function dx(){},
eI:function eI(){},
Ad:function Ad(a){this.a=a},
Ac:function Ac(a){this.a=a},
fN:function fN(){},
d1:function d1(a,b,c,d,e){var _=this
_.a=null
_.b=0
_.c=null
_.d=a
_.e=b
_.f=c
_.r=d
_.$ti=e},
eu:function eu(a,b){this.a=a
this.$ti=b},
ev:function ev(a,b,c,d,e,f,g){var _=this
_.w=a
_.a=b
_.b=c
_.c=d
_.d=e
_.e=f
_.r=_.f=null
_.$ti=g},
fO:function fO(){},
om:function om(a,b,c){this.a=a
this.b=b
this.c=c},
ol:function ol(a){this.a=a},
hl:function hl(){},
cK:function cK(){},
dF:function dF(a,b){this.b=a
this.a=null
this.$ti=b},
jo:function jo(a,b){this.b=a
this.c=b
this.a=null},
jn:function jn(){},
c1:function c1(a){var _=this
_.a=0
_.c=_.b=null
_.$ti=a},
zp:function zp(a,b){this.a=a
this.b=b},
ey:function ey(a,b){var _=this
_.a=1
_.b=a
_.c=null
_.$ti=b},
jP:function jP(a){this.$ti=a},
fT:function fT(a){this.$ti=a},
h6:function h6(a,b){this.b=a
this.$ti=b},
zo:function zo(a,b){this.a=a
this.b=b},
h7:function h7(a,b,c,d,e){var _=this
_.a=null
_.b=0
_.c=null
_.d=a
_.e=b
_.f=c
_.r=d
_.$ti=e},
o1:function o1(){},
o3:function o3(a,b,c){this.a=a
this.b=b
this.c=c},
o5:function o5(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
o2:function o2(a,b){this.a=a
this.b=b},
o4:function o4(a,b,c){this.a=a
this.b=b
this.c=c},
Bx:function Bx(a,b){this.a=a
this.b=b},
Dd(a,b){var s=a[b]
return s===a?null:s},
Df(a,b,c){if(c==null)a[b]=a
else a[b]=c},
De(){var s=Object.create(null)
A.Df(s,"<non-identifier-key>",s)
delete s["<non-identifier-key>"]
return s},
ec(a,b,c,d){if(b==null){if(a==null)return new A.bk(c.i("@<0>").F(d).i("bk<1,2>"))
b=A.KW()}else{if(A.L2()===b&&A.L1()===a)return new A.fg(c.i("@<0>").F(d).i("fg<1,2>"))
if(a==null)a=A.KV()}return A.IY(a,b,null,c,d)},
e(a,b,c){return b.i("@<0>").F(c).i("ip<1,2>").a(A.FU(a,new A.bk(b.i("@<0>").F(c).i("bk<1,2>"))))},
x(a,b){return new A.bk(a.i("@<0>").F(b).i("bk<1,2>"))},
IY(a,b,c,d,e){return new A.h3(a,b,new A.z2(d),d.i("@<0>").F(e).i("h3<1,2>"))},
ia(a){return new A.dJ(a.i("dJ<0>"))},
Dg(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
Hp(a){return new A.c0(a.i("c0<0>"))},
c5(a){return new A.c0(a.i("c0<0>"))},
Hq(a,b){return b.i("Ep<0>").a(A.Lb(a,new A.c0(b.i("c0<0>"))))},
Di(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
IZ(a,b,c){var s=new A.dL(a,b,c.i("dL<0>"))
s.c=a.e
return s},
JN(a,b){return J.j(a,b)},
JO(a){return J.b4(a)},
X(a,b){var s=J.a0(a)
if(s.m())return s.gp()
return null},
CZ(a,b){var s,r
if(t.V.b(a)){if(a.length===0)return null
return B.b.ga4(a)}s=J.a0(a)
if(!s.m())return null
do r=s.gp()
while(s.m())
return r},
cU(a,b,c){var s
A.aE(b,"index")
s=J.ad(a)
if(b>=s.gl(a))return null
return s.a1(a,b)},
Ho(a,b,c){var s=A.ec(null,null,b,c)
a.a.ah(0,a.$ti.i("~(1,2)").a(new A.mR(s,b,c)))
return s},
b_(a,b,c){var s=A.ec(null,null,b,c)
s.u(0,a)
return s},
D3(a,b){var s=A.Hp(b)
s.u(0,a)
return s},
Hr(a,b){var s=t.ja
return J.DZ(s.a(a),s.a(b))},
mT(a){var s,r
if(A.DG(a))return"{...}"
s=new A.aw("")
try{r={}
B.b.t($.bA,a)
s.a+="{"
r.a=!0
a.ah(0,new A.mU(r,s))
s.a+="}"}finally{if(0>=$.bA.length)return A.h($.bA,-1)
$.bA.pop()}r=s.a
return r.charCodeAt(0)==0?r:r},
fY:function fY(){},
h0:function h0(a){var _=this
_.a=0
_.e=_.d=_.c=_.b=null
_.$ti=a},
fZ:function fZ(a,b){this.a=a
this.$ti=b},
h_:function h_(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
h3:function h3(a,b,c,d){var _=this
_.w=a
_.x=b
_.y=c
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=d},
z2:function z2(a){this.a=a},
dJ:function dJ(a){var _=this
_.a=0
_.e=_.d=_.c=_.b=null
_.$ti=a},
cL:function cL(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
c0:function c0(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
jI:function jI(a){this.a=a
this.c=this.b=null},
dL:function dL(a,b,c){var _=this
_.a=a
_.b=b
_.d=_.c=null
_.$ti=c},
mR:function mR(a,b,c){this.a=a
this.b=b
this.c=c},
I:function I(){},
a_:function a_(){},
mS:function mS(a){this.a=a},
mU:function mU(a,b){this.a=a
this.b=b},
jV:function jV(){},
fl:function fl(){},
dC:function dC(a,b){this.a=a
this.$ti=b},
cA:function cA(){},
hi:function hi(){},
hu:function hu(){},
Kr(a,b){var s,r,q,p=null
try{p=JSON.parse(a)}catch(r){s=A.ae(r)
q=A.aD(String(s),null,null)
throw A.l(q)}q=A.AY(p)
return q},
AY(a){var s
if(a==null)return null
if(typeof a!="object")return a
if(!Array.isArray(a))return new A.jF(a,Object.create(null))
for(s=0;s<a.length;++s)a[s]=A.AY(a[s])
return a},
Jz(a,b,c){var s,r,q,p,o=c-b
if(o<=4096)s=$.Gx()
else s=new Uint8Array(o)
for(r=J.ad(a),q=0;q<o;++q){p=r.h(a,b+q)
if((p&255)!==p)p=255
s[q]=p}return s},
Jy(a,b,c,d){var s=a?$.Gw():$.Gv()
if(s==null)return null
if(0===c&&d===b.length)return A.Fo(s,b)
return A.Fo(s,b.subarray(c,d))},
Fo(a,b){var s,r
try{s=a.decode(b)
return s}catch(r){}return null},
E5(a,b,c,d,e,f){if(B.e.an(f,4)!==0)throw A.l(A.aD("Invalid base64 padding, padded length must be multiple of four, is "+f,a,c))
if(d+e!==f)throw A.l(A.aD("Invalid base64 padding, '=' not at the end",a,b))
if(e>2)throw A.l(A.aD("Invalid base64 padding, more than two '=' characters",a,b))},
Ef(a){return B.bY.h(0,a.toLowerCase())},
En(a,b,c){return new A.fh(a,b)},
JP(a){return a.l3()},
IW(a,b){return new A.yS(a,[],A.L_())},
IX(a,b,c){var s,r=new A.aw(""),q=A.IW(r,b)
q.dH(a)
s=r.a
return s.charCodeAt(0)==0?s:s},
JA(a){switch(a){case 65:return"Missing extension byte"
case 67:return"Unexpected extension byte"
case 69:return"Invalid UTF-8 byte"
case 71:return"Overlong encoding"
case 73:return"Out of unicode range"
case 75:return"Encoded surrogate"
case 77:return"Unfinished UTF-8 octet sequence"
default:return""}},
jF:function jF(a,b){this.a=a
this.b=b
this.c=null},
jG:function jG(a){this.a=a},
AK:function AK(){},
AJ:function AJ(){},
hO:function hO(){},
AF:function AF(){},
ku:function ku(a){this.a=a},
AE:function AE(){},
kt:function kt(a,b){this.a=a
this.b=b},
hR:function hR(){},
lI:function lI(){},
lO:function lO(){},
jf:function jf(a,b){this.a=a
this.b=b
this.c=0},
cl:function cl(){},
i0:function i0(){},
cT:function cT(){},
fh:function fh(a,b){this.a=a
this.b=b},
il:function il(a,b){this.a=a
this.b=b},
ik:function ik(){},
mN:function mN(a){this.b=a},
mM:function mM(a){this.a=a},
yT:function yT(){},
yU:function yU(a,b){this.a=a
this.b=b},
yS:function yS(a,b,c){this.c=a
this.a=b
this.b=c},
io:function io(){},
mP:function mP(a){this.a=a},
mO:function mO(a,b){this.a=a
this.b=b},
j9:function j9(){},
nw:function nw(){},
AL:function AL(a){this.b=0
this.c=a},
nv:function nv(a){this.a=a},
AI:function AI(a){this.a=a
this.b=16
this.c=0},
Lj(a){return A.d8(a)},
hD(a){var s=A.ei(a,null)
if(s!=null)return s
throw A.l(A.aD(a,null,null))},
L6(a){var s=A.eh(a)
if(s!=null)return s
throw A.l(A.aD("Invalid double",a,null))},
He(a,b){a=A.aA(a,new Error())
if(a==null)a=A.be(a)
a.stack=b.n(0)
throw a},
bb(a,b,c,d){var s,r=c?J.mJ(a,d):J.mI(a,d)
if(a!==0&&b!=null)for(s=0;s<r.length;++s)r[s]=b
return r},
Hs(a,b,c){var s,r=A.c([],c.i("N<0>"))
for(s=J.a0(a);s.m();)B.b.t(r,c.a(s.gp()))
r.$flags=1
return r},
S(a,b){var s,r
if(Array.isArray(a))return A.c(a.slice(0),b.i("N<0>"))
s=A.c([],b.i("N<0>"))
for(r=J.a0(a);r.m();)B.b.t(s,r.gp())
return s},
Eq(a,b){var s=A.Hs(a,!1,b)
s.$flags=3
return s},
fF(a,b,c){var s,r
A.aE(b,"start")
s=c!=null
if(s){r=c-b
if(r<0)throw A.l(A.ap(c,b,null,"end",null))
if(r===0)return""}if(t.hD.b(a))return A.HN(a,b,c)
if(s)a=A.ag(a,0,A.aF(c,"count",t.S),A.aK(a).i("I.E"))
if(b>0)a=J.eX(a,b)
s=A.S(a,t.S)
return A.HC(s)},
HN(a,b,c){var s=a.length
if(b>=s)return""
return A.HE(a,b,c==null||c>s?s:c)},
q(a,b,c,d){return new A.c3(a,A.D0(a,!1,b,d,c,""))},
Li(a,b){return a==null?b==null:a===b},
nj(a,b,c){var s=J.a0(b)
if(!s.m())return a
if(c.length===0){do a+=A.b(s.gp())
while(s.m())}else{a+=A.b(s.gp())
while(s.m())a=a+c+A.b(s.gp())}return a},
nt(){var s,r,q=A.Hw()
if(q==null)throw A.l(A.am("'Uri.base' is not supported"))
s=$.EO
if(s!=null&&q===$.EN)return s
r=A.j7(q)
$.EO=r
$.EN=q
return r},
Dr(a,b,c,d){var s,r,q,p,o,n="0123456789ABCDEF"
if(c===B.t){s=$.Gu()
s=s.b.test(b)}else s=!1
if(s)return b
r=c.de(b)
for(s=r.length,q=0,p="";q<s;++q){o=r[q]
if(o<128&&(u.v.charCodeAt(o)&a)!==0)p+=A.al(o)
else p=d&&o===32?p+"+":p+"%"+n[o>>>4&15]+n[o&15]}return p.charCodeAt(0)==0?p:p},
HL(){return A.b3(new Error())},
Hc(a,b){var s="microsecond"
if(b<0||b>999)throw A.l(A.ap(b,0,999,s,null))
if(a<-864e13||a>864e13)throw A.l(A.ap(a,-864e13,864e13,"millisecondsSinceEpoch",null))
if(a===864e13&&b!==0)throw A.l(A.hN(b,s,"Time including microseconds is outside valid range"))
return a},
dh(a,b){var s=A.EA(a,b,1,0,0,0,0,0,!1)
return new A.aZ(s==null?new A.i1(a,b,1,0,0,0,0,0).$0():s,0,!1)},
Ha(a,b,c){var s=A.EA(a,b,c,0,0,0,0,0,!0)
return new A.aZ(s==null?new A.i1(a,b,c,0,0,0,0,0).$0():s,0,!0)},
Hb(a){var s=Math.abs(a),r=a<0?"-":""
if(s>=1000)return""+a
if(s>=100)return r+"0"+s
if(s>=10)return r+"00"+s
return r+"000"+s},
Ed(a){if(a>=100)return""+a
if(a>=10)return"0"+a
return"00"+a},
i2(a){if(a>=10)return""+a
return"0"+a},
Ee(a){return new A.c2(1000*a)},
i7(a){if(typeof a=="number"||A.dQ(a)||a==null)return J.bo(a)
if(typeof a=="string")return JSON.stringify(a)
return A.Ey(a)},
Eg(a,b){A.aF(a,"error",t.K)
A.aF(b,"stackTrace",t.l)
A.He(a,b)},
hQ(a){return new A.hP(a)},
ak(a,b){return new A.bM(!1,null,b,a)},
hN(a,b,c){return new A.bM(!0,a,b,c)},
cQ(a,b,c){return a},
aW(a){var s=null
return new A.ej(s,s,!1,s,s,a)},
n8(a,b){return new A.ej(null,null,!0,a,b,"Value not in range")},
ap(a,b,c,d,e){return new A.ej(b,c,!0,a,d,"Invalid value")},
EB(a,b,c,d){if(a<b||a>c)throw A.l(A.ap(a,b,c,d,null))
return a},
cy(a,b,c){if(0>a||a>c)throw A.l(A.ap(a,0,c,"start",null))
if(b!=null){if(a>b||b>c)throw A.l(A.ap(b,a,c,"end",null))
return b}return c},
aE(a,b){if(a<0)throw A.l(A.ap(a,0,null,b,null))
return a},
mE(a,b,c,d){return new A.ic(b,!0,a,d,"Index out of range")},
am(a){return new A.fI(a)},
EL(a){return new A.j3(a)},
bm(a){return new A.cD(a)},
au(a){return new A.i_(a)},
aD(a,b,c){return new A.bj(a,b,c)},
Hk(a,b,c){var s,r
if(A.DG(a)){if(b==="("&&c===")")return"(...)"
return b+"..."+c}s=A.c([],t.s)
B.b.t($.bA,a)
try{A.Kh(a,s)}finally{if(0>=$.bA.length)return A.h($.bA,-1)
$.bA.pop()}r=A.nj(b,t.e7.a(s),", ")+c
return r.charCodeAt(0)==0?r:r},
D_(a,b,c){var s,r
if(A.DG(a))return b+"..."+c
s=new A.aw(b)
B.b.t($.bA,a)
try{r=s
r.a=A.nj(r.a,a,", ")}finally{if(0>=$.bA.length)return A.h($.bA,-1)
$.bA.pop()}s.a+=c
r=s.a
return r.charCodeAt(0)==0?r:r},
Kh(a,b){var s,r,q,p,o,n,m,l=a.gD(a),k=0,j=0
for(;;){if(!(k<80||j<3))break
if(!l.m())return
s=A.b(l.gp())
B.b.t(b,s)
k+=s.length+2;++j}if(!l.m()){if(j<=5)return
if(0>=b.length)return A.h(b,-1)
r=b.pop()
if(0>=b.length)return A.h(b,-1)
q=b.pop()}else{p=l.gp();++j
if(!l.m()){if(j<=4){B.b.t(b,A.b(p))
return}r=A.b(p)
if(0>=b.length)return A.h(b,-1)
q=b.pop()
k+=r.length+2}else{o=l.gp();++j
for(;l.m();p=o,o=n){n=l.gp();++j
if(j>100){for(;;){if(!(k>75&&j>3))break
if(0>=b.length)return A.h(b,-1)
k-=b.pop().length+2;--j}B.b.t(b,"...")
return}}q=A.b(p)
r=A.b(o)
k+=r.length+q.length+4}}if(j>b.length+2){k+=5
m="..."}else m=null
for(;;){if(!(k>80&&b.length>3))break
if(0>=b.length)return A.h(b,-1)
k-=b.pop().length+2
if(m==null){k+=5
m="..."}}if(m!=null)B.b.t(b,m)
B.b.t(b,q)
B.b.t(b,r)},
Er(a,b,c,d,e){return new A.dd(a,b.i("@<0>").F(c).F(d).F(e).i("dd<1,2,3,4>"))},
cv(a,b,c,d){var s
if(B.o===c){s=J.b4(a)
b=J.b4(b)
return A.nm(A.cF(A.cF($.ka(),s),b))}if(B.o===d){s=J.b4(a)
b=J.b4(b)
c=J.b4(c)
return A.nm(A.cF(A.cF(A.cF($.ka(),s),b),c))}s=J.b4(a)
b=J.b4(b)
c=J.b4(c)
d=J.b4(d)
d=A.nm(A.cF(A.cF(A.cF(A.cF($.ka(),s),b),c),d))
return d},
Eu(a){var s,r,q=$.ka()
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.p)(a),++r)q=A.cF(q,J.b4(a[r]))
return A.nm(q)},
j7(a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3=null,a4=a5.length
if(a4>=5){if(4>=a4)return A.h(a5,4)
s=((a5.charCodeAt(4)^58)*3|a5.charCodeAt(0)^100|a5.charCodeAt(1)^97|a5.charCodeAt(2)^116|a5.charCodeAt(3)^97)>>>0
if(s===0)return A.EM(a4<a4?B.a.A(a5,0,a4):a5,5,a3).ghy()
else if(s===32)return A.EM(B.a.A(a5,5,a4),0,a3).ghy()}r=A.bb(8,0,!1,t.S)
B.b.j(r,0,0)
B.b.j(r,1,-1)
B.b.j(r,2,-1)
B.b.j(r,7,-1)
B.b.j(r,3,0)
B.b.j(r,4,0)
B.b.j(r,5,a4)
B.b.j(r,6,a4)
if(A.FF(a5,0,a4,0,r)>=14)B.b.j(r,7,a4)
q=r[1]
if(q>=0)if(A.FF(a5,0,q,20,r)===20)r[7]=q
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
s=2}a5=g+B.a.A(a5,n,a4)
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
n=e}j="https"}k=!h}}}}if(k)return new A.bI(a4<a5.length?B.a.A(a5,0,a4):a5,q,p,o,n,m,l,j)
if(j==null)if(q>0)j=A.Dn(a5,0,q)
else{if(q===0)A.eK(a5,0,"Invalid empty scheme")
j=""}d=a3
if(p>0){c=q+3
b=c<p?A.Fk(a5,c,p-1):""
a=A.Fh(a5,p,o,!1)
i=o+1
if(i<n){a0=A.ei(B.a.A(a5,i,n),a3)
d=A.AH(a0==null?A.W(A.aD("Invalid port",a5,i)):a0,j)}}else{a=a3
b=""}a1=A.Fi(a5,n,m,a3,j,a!=null)
a2=m<l?A.Fj(a5,m+1,l,a3):a3
return A.hw(j,b,a,d,a1,a2,l<a4?A.Fg(a5,l+1,a4):a3)},
HW(a){return A.Dr(2,A.n(a),B.t,!1)},
HV(a){A.n(a)
return A.Dq(a,0,a.length,B.t,!1)},
j6(a,b,c){throw A.l(A.aD("Illegal IPv4 address, "+a,b,c))},
HS(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j="invalid character"
for(s=a.length,r=b,q=r,p=0,o=0;;){if(q>=c)n=0
else{if(!(q>=0&&q<s))return A.h(a,q)
n=a.charCodeAt(q)}m=n^48
if(m<=9){if(o!==0||q===r){o=o*10+m
if(o<=255){++q
continue}A.j6("each part must be in the range 0..255",a,r)}A.j6("parts must not have leading zeros",a,r)}if(q===r){if(q===c)break
A.j6(j,a,q)}l=p+1
k=e+p
d.$flags&2&&A.aC(d)
if(!(k<16))return A.h(d,k)
d[k]=o
if(n===46){if(l<4){++q
p=l
r=q
o=0
continue}break}if(q===c){if(l===4)return
break}A.j6(j,a,q)
p=l}A.j6("IPv4 address should contain exactly 4 parts",a,q)},
HT(a,b,c){var s
if(b===c)throw A.l(A.aD("Empty IP address",a,b))
if(!(b>=0&&b<a.length))return A.h(a,b)
if(a.charCodeAt(b)===118){s=A.HU(a,b,c)
if(s!=null)throw A.l(s)
return!1}A.EP(a,b,c)
return!0},
HU(a,b,c){var s,r,q,p,o,n="Missing hex-digit in IPvFuture address",m=u.v;++b
for(s=a.length,r=b;;r=q){if(r<c){q=r+1
if(!(r>=0&&r<s))return A.h(a,r)
p=a.charCodeAt(r)
if((p^48)<=9)continue
o=p|32
if(o>=97&&o<=102)continue
if(p===46){if(q-1===b)return new A.bj(n,a,q)
r=q
break}return new A.bj("Unexpected character",a,q-1)}if(r-1===b)return new A.bj(n,a,r)
return new A.bj("Missing '.' in IPvFuture address",a,r)}if(r===c)return new A.bj("Missing address in IPvFuture address, host, cursor",null,null)
for(;;){if(!(r>=0&&r<s))return A.h(a,r)
p=a.charCodeAt(r)
if(!(p<128))return A.h(m,p)
if((m.charCodeAt(p)&16)!==0){++r
if(r<c)continue
return null}return new A.bj("Invalid IPvFuture address character",a,r)}},
EP(a2,a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0="an address must contain at most 8 parts",a1=new A.nu(a2)
if(a4-a3<2)a1.$2("address is too short",null)
s=new Uint8Array(16)
r=a2.length
if(!(a3>=0&&a3<r))return A.h(a2,a3)
q=-1
p=0
if(a2.charCodeAt(a3)===58){o=a3+1
if(!(o<r))return A.h(a2,o)
if(a2.charCodeAt(o)===58){n=a3+2
m=n
q=0
p=1}else{a1.$2("invalid start colon",a3)
n=a3
m=n}}else{n=a3
m=n}for(l=0,k=!0;;){if(n>=a4)j=0
else{if(!(n<r))return A.h(a2,n)
j=a2.charCodeAt(n)}A:{i=j^48
if(i<=9)h=i
else{g=j|32
if(g>=97&&g<=102)h=g-87
else break A
k=!1}if(n<m+4){l=l*16+h;++n
continue}a1.$2("an IPv6 part can contain a maximum of 4 hex digits",m)}if(n>m){if(j===46){if(k){if(p<=6){A.HS(a2,m,a4,s,p*2)
p+=2
n=a4
break}a1.$2(a0,m)}break}o=p*2
f=B.e.cc(l,8)
if(!(o<16))return A.h(s,o)
s[o]=f;++o
if(!(o<16))return A.h(s,o)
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
B.O.jX(s,b,a,0)}}return s},
hw(a,b,c,d,e,f,g){return new A.hv(a,b,c,d,e,f,g)},
Fd(a){if(a==="http")return 80
if(a==="https")return 443
return 0},
eK(a,b,c){throw A.l(A.aD(c,a,b))},
Js(a,b){var s,r,q
for(s=a.length,r=0;r<s;++r){q=a[r]
if(B.a.q(q,"/")){s=A.am("Illegal path character "+q)
throw A.l(s)}}},
AH(a,b){if(a!=null&&a===A.Fd(b))return null
return a},
Fh(a,b,c,d){var s,r,q,p,o,n,m,l,k
if(a==null)return null
if(b===c)return""
s=a.length
if(!(b>=0&&b<s))return A.h(a,b)
if(a.charCodeAt(b)===91){r=c-1
if(!(r>=0&&r<s))return A.h(a,r)
if(a.charCodeAt(r)!==93)A.eK(a,b,"Missing end `]` to match `[` in host")
q=b+1
if(!(q<s))return A.h(a,q)
p=""
if(a.charCodeAt(q)!==118){o=A.Jt(a,q,r)
if(o<r){n=o+1
p=A.Fn(a,B.a.a_(a,"25",n)?o+3:n,r,"%25")}}else o=r
m=A.HT(a,q,o)
l=B.a.A(a,q,o)
return"["+(m?l.toLowerCase():l)+p+"]"}for(k=b;k<c;++k){if(!(k<s))return A.h(a,k)
if(a.charCodeAt(k)===58){o=B.a.b3(a,"%",b)
o=o>=b&&o<c?o:c
if(o<c){n=o+1
p=A.Fn(a,B.a.a_(a,"25",n)?o+3:n,c,"%25")}else p=""
A.EP(a,b,o)
return"["+B.a.A(a,b,o)+p+"]"}}return A.Jw(a,b,c)},
Jt(a,b,c){var s=B.a.b3(a,"%",b)
return s>=b&&s<c?s:c},
Fn(a,b,c,d){var s,r,q,p,o,n,m,l,k,j,i,h=d!==""?new A.aw(d):null
for(s=a.length,r=b,q=r,p=!0;r<c;){if(!(r>=0&&r<s))return A.h(a,r)
o=a.charCodeAt(r)
if(o===37){n=A.Do(a,r,!0)
m=n==null
if(m&&p){r+=3
continue}if(h==null)h=new A.aw("")
l=h.a+=B.a.A(a,q,r)
if(m)n=B.a.A(a,r,r+3)
else if(n==="%")A.eK(a,r,"ZoneID should not contain % anymore")
h.a=l+n
r+=3
q=r
p=!0}else if(o<127&&(u.v.charCodeAt(o)&1)!==0){if(p&&65<=o&&90>=o){if(h==null)h=new A.aw("")
if(q<r){h.a+=B.a.A(a,q,r)
q=r}p=!1}++r}else{k=1
if((o&64512)===55296&&r+1<c){m=r+1
if(!(m<s))return A.h(a,m)
j=a.charCodeAt(m)
if((j&64512)===56320){o=65536+((o&1023)<<10)+(j&1023)
k=2}}i=B.a.A(a,q,r)
if(h==null){h=new A.aw("")
m=h}else m=h
m.a+=i
l=A.Dm(o)
m.a+=l
r+=k
q=r}}if(h==null)return B.a.A(a,b,c)
if(q<c){i=B.a.A(a,q,c)
h.a+=i}s=h.a
return s.charCodeAt(0)==0?s:s},
Jw(a,b,c){var s,r,q,p,o,n,m,l,k,j,i,h,g=u.v
for(s=a.length,r=b,q=r,p=null,o=!0;r<c;){if(!(r>=0&&r<s))return A.h(a,r)
n=a.charCodeAt(r)
if(n===37){m=A.Do(a,r,!0)
l=m==null
if(l&&o){r+=3
continue}if(p==null)p=new A.aw("")
k=B.a.A(a,q,r)
if(!o)k=k.toLowerCase()
j=p.a+=k
i=3
if(l)m=B.a.A(a,r,r+3)
else if(m==="%"){m="%25"
i=1}p.a=j+m
r+=i
q=r
o=!0}else if(n<127&&(g.charCodeAt(n)&32)!==0){if(o&&65<=n&&90>=n){if(p==null)p=new A.aw("")
if(q<r){p.a+=B.a.A(a,q,r)
q=r}o=!1}++r}else if(n<=93&&(g.charCodeAt(n)&1024)!==0)A.eK(a,r,"Invalid character")
else{i=1
if((n&64512)===55296&&r+1<c){l=r+1
if(!(l<s))return A.h(a,l)
h=a.charCodeAt(l)
if((h&64512)===56320){n=65536+((n&1023)<<10)+(h&1023)
i=2}}k=B.a.A(a,q,r)
if(!o)k=k.toLowerCase()
if(p==null){p=new A.aw("")
l=p}else l=p
l.a+=k
j=A.Dm(n)
l.a+=j
r+=i
q=r}}if(p==null)return B.a.A(a,b,c)
if(q<c){k=B.a.A(a,q,c)
if(!o)k=k.toLowerCase()
p.a+=k}s=p.a
return s.charCodeAt(0)==0?s:s},
Dn(a,b,c){var s,r,q,p
if(b===c)return""
s=a.length
if(!(b<s))return A.h(a,b)
if(!A.Ff(a.charCodeAt(b)))A.eK(a,b,"Scheme not starting with alphabetic character")
for(r=b,q=!1;r<c;++r){if(!(r<s))return A.h(a,r)
p=a.charCodeAt(r)
if(!(p<128&&(u.v.charCodeAt(p)&8)!==0))A.eK(a,r,"Illegal scheme character")
if(65<=p&&p<=90)q=!0}a=B.a.A(a,b,c)
return A.Jr(q?a.toLowerCase():a)},
Jr(a){if(a==="http")return"http"
if(a==="file")return"file"
if(a==="https")return"https"
if(a==="package")return"package"
return a},
Fk(a,b,c){if(a==null)return""
return A.hx(a,b,c,16,!1,!1)},
Fi(a,b,c,d,e,f){var s,r=e==="file",q=r||f
if(a==null)return r?"/":""
else s=A.hx(a,b,c,128,!0,!0)
if(s.length===0){if(r)return"/"}else if(q&&!B.a.E(s,"/"))s="/"+s
return A.Jv(s,e,f)},
Jv(a,b,c){var s=b.length===0
if(s&&!c&&!B.a.E(a,"/")&&!B.a.E(a,"\\"))return A.Dp(a,!s||c)
return A.dO(a)},
Fj(a,b,c,d){if(a!=null)return A.hx(a,b,c,256,!0,!1)
return null},
Fg(a,b,c){if(a==null)return null
return A.hx(a,b,c,256,!0,!1)},
Do(a,b,c){var s,r,q,p,o,n,m=u.v,l=b+2,k=a.length
if(l>=k)return"%"
s=b+1
if(!(s>=0&&s<k))return A.h(a,s)
r=a.charCodeAt(s)
if(!(l>=0))return A.h(a,l)
q=a.charCodeAt(l)
p=A.Ch(r)
o=A.Ch(q)
if(p<0||o<0)return"%"
n=p*16+o
if(n<127){if(!(n>=0))return A.h(m,n)
l=(m.charCodeAt(n)&1)!==0}else l=!1
if(l)return A.al(c&&65<=n&&90>=n?(n|32)>>>0:n)
if(r>=97||q>=97)return B.a.A(a,b,b+3).toUpperCase()
return null},
Dm(a){var s,r,q,p,o,n,m,l,k="0123456789ABCDEF"
if(a<=127){s=new Uint8Array(3)
s[0]=37
r=a>>>4
if(!(r<16))return A.h(k,r)
s[1]=k.charCodeAt(r)
s[2]=k.charCodeAt(a&15)}else{if(a>2047)if(a>65535){q=240
p=4}else{q=224
p=3}else{q=192
p=2}r=3*p
s=new Uint8Array(r)
for(o=0;--p,p>=0;q=128){n=B.e.ja(a,6*p)&63|q
if(!(o<r))return A.h(s,o)
s[o]=37
m=o+1
l=n>>>4
if(!(l<16))return A.h(k,l)
if(!(m<r))return A.h(s,m)
s[m]=k.charCodeAt(l)
l=o+2
if(!(l<r))return A.h(s,l)
s[l]=k.charCodeAt(n&15)
o+=3}}return A.fF(s,0,null)},
hx(a,b,c,d,e,f){var s=A.Fm(a,b,c,d,e,f)
return s==null?B.a.A(a,b,c):s},
Fm(a,b,c,d,e,f){var s,r,q,p,o,n,m,l,k,j,i=null,h=u.v
for(s=!e,r=a.length,q=b,p=q,o=i;q<c;){if(!(q>=0&&q<r))return A.h(a,q)
n=a.charCodeAt(q)
if(n<127&&(h.charCodeAt(n)&d)!==0)++q
else{m=1
if(n===37){l=A.Do(a,q,!1)
if(l==null){q+=3
continue}if("%"===l)l="%25"
else m=3}else if(n===92&&f)l="/"
else if(s&&n<=93&&(h.charCodeAt(n)&1024)!==0){A.eK(a,q,"Invalid character")
m=i
l=m}else{if((n&64512)===55296){k=q+1
if(k<c){if(!(k<r))return A.h(a,k)
j=a.charCodeAt(k)
if((j&64512)===56320){n=65536+((n&1023)<<10)+(j&1023)
m=2}}}l=A.Dm(n)}if(o==null){o=new A.aw("")
k=o}else k=o
k.a=(k.a+=B.a.A(a,p,q))+l
if(typeof m!=="number")return A.hC(m)
q+=m
p=q}}if(o==null)return i
if(p<c){s=B.a.A(a,p,c)
o.a+=s}s=o.a
return s.charCodeAt(0)==0?s:s},
Fl(a){if(B.a.E(a,"."))return!0
return B.a.aw(a,"/.")!==-1},
dO(a){var s,r,q,p,o,n,m
if(!A.Fl(a))return a
s=A.c([],t.s)
for(r=a.split("/"),q=r.length,p=!1,o=0;o<q;++o){n=r[o]
if(n===".."){m=s.length
if(m!==0){if(0>=m)return A.h(s,-1)
s.pop()
if(s.length===0)B.b.t(s,"")}p=!0}else{p="."===n
if(!p)B.b.t(s,n)}}if(p)B.b.t(s,"")
return B.b.B(s,"/")},
Dp(a,b){var s,r,q,p,o,n
if(!A.Fl(a))return!b?A.Fe(a):a
s=A.c([],t.s)
for(r=a.split("/"),q=r.length,p=!1,o=0;o<q;++o){n=r[o]
if(".."===n){if(s.length!==0&&B.b.ga4(s)!==".."){if(0>=s.length)return A.h(s,-1)
s.pop()}else B.b.t(s,"..")
p=!0}else{p="."===n
if(!p)B.b.t(s,n.length===0&&s.length===0?"./":n)}}if(s.length===0)return"./"
if(p)B.b.t(s,"")
if(!b){if(0>=s.length)return A.h(s,0)
B.b.j(s,0,A.Fe(s[0]))}return B.b.B(s,"/")},
Fe(a){var s,r,q,p=u.v,o=a.length
if(o>=2&&A.Ff(a.charCodeAt(0)))for(s=1;s<o;++s){r=a.charCodeAt(s)
if(r===58)return B.a.A(a,0,s)+"%3A"+B.a.O(a,s+1)
if(r<=127){if(!(r<128))return A.h(p,r)
q=(p.charCodeAt(r)&8)===0}else q=!0
if(q)break}return a},
Jx(a,b){if(a.ka("package")&&a.c==null)return A.FH(b,0,b.length)
return-1},
Ju(a,b){var s,r,q,p,o
for(s=a.length,r=0,q=0;q<2;++q){p=b+q
if(!(p<s))return A.h(a,p)
o=a.charCodeAt(p)
if(48<=o&&o<=57)r=r*16+o-48
else{o|=32
if(97<=o&&o<=102)r=r*16+o-87
else throw A.l(A.ak("Invalid URL encoding",null))}}return r},
Dq(a,b,c,d,e){var s,r,q,p,o=a.length,n=b
for(;;){if(!(n<c)){s=!0
break}if(!(n<o))return A.h(a,n)
r=a.charCodeAt(n)
if(r<=127)q=r===37
else q=!0
if(q){s=!1
break}++n}if(s)if(B.t===d)return B.a.A(a,b,c)
else p=new A.bO(B.a.A(a,b,c))
else{p=A.c([],t._)
for(n=b;n<c;++n){if(!(n<o))return A.h(a,n)
r=a.charCodeAt(n)
if(r>127)throw A.l(A.ak("Illegal percent encoding in URI",null))
if(r===37){if(n+3>o)throw A.l(A.ak("Truncated URI",null))
B.b.t(p,A.Ju(a,n+1))
n+=2}else B.b.t(p,r)}}return d.ck(p)},
Ff(a){var s=a|32
return 97<=s&&s<=122},
EM(a,b,c){var s,r,q,p,o,n,m,l,k="Invalid MIME type",j=A.c([b-1],t._)
for(s=a.length,r=b,q=-1,p=null;r<s;++r){p=a.charCodeAt(r)
if(p===44||p===59)break
if(p===47){if(q<0){q=r
continue}throw A.l(A.aD(k,a,r))}}if(q<0&&r>b)throw A.l(A.aD(k,a,r))
while(p!==44){B.b.t(j,r);++r
for(o=-1;r<s;++r){if(!(r>=0))return A.h(a,r)
p=a.charCodeAt(r)
if(p===61){if(o<0)o=r}else if(p===59||p===44)break}if(o>=0)B.b.t(j,o)
else{n=B.b.ga4(j)
if(p!==44||r!==n+7||!B.a.a_(a,"base64",n+1))throw A.l(A.aD("Expecting '='",a,r))
break}}B.b.t(j,r)
m=r+1
if((j.length&1)===1)a=B.aX.kk(a,m,s)
else{l=A.Fm(a,m,s,256,!0,!1)
if(l!=null)a=B.a.bn(a,m,s,l)}return new A.ns(a,j,c)},
FF(a,b,c,d,e){var s,r,q,p,o,n='\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe3\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x0e\x03\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xea\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\n\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xeb\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\xeb\xeb\xeb\x8b\xeb\xeb\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\xeb\x83\xeb\xeb\x8b\xeb\x8b\xeb\xcd\x8b\xeb\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x92\x83\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\xeb\x8b\xeb\x8b\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xebD\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x12D\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\xe5\xe5\xe5\x05\xe5D\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe8\x8a\xe5\xe5\x05\xe5\x05\xe5\xcd\x05\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x8a\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05f\x05\xe5\x05\xe5\xac\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\xe5\xe5\xe5\x05\xe5D\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\x8a\xe5\xe5\x05\xe5\x05\xe5\xcd\x05\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x8a\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05f\x05\xe5\x05\xe5\xac\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7D\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\xe7\xe7\xe7\xe7\xe7\xe7\xcd\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\xe7\x07\x07\x07\x07\x07\x07\x07\x07\x07\xe7\xe7\xe7\xe7\xe7\xac\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7D\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\xe7\xe7\xe7\xe7\xe7\xe7\xcd\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\x07\x07\x07\x07\x07\x07\x07\x07\x07\x07\xe7\xe7\xe7\xe7\xe7\xac\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\x05\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x10\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x12\n\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\v\n\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xec\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\xec\xec\xec\f\xec\xec\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\xec\xec\xec\xec\f\xec\f\xec\xcd\f\xec\f\f\f\f\f\f\f\f\f\xec\f\f\f\f\f\f\f\f\f\f\xec\f\xec\f\xec\f\xed\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\xed\xed\xed\r\xed\xed\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\xed\xed\xed\xed\r\xed\r\xed\xed\r\xed\r\r\r\r\r\r\r\r\r\xed\r\r\r\r\r\r\r\r\r\r\xed\r\xed\r\xed\r\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xea\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x0f\xea\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe9\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\t\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x11\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xe9\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\v\t\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x13\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\v\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xf5\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\x15\xf5\x15\x15\xf5\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\xf5\xf5\xf5\xf5\xf5\xf5'
for(s=a.length,r=b;r<c;++r){if(!(r<s))return A.h(a,r)
q=a.charCodeAt(r)^96
if(q>95)q=31
p=d*96+q
if(!(p<2112))return A.h(n,p)
o=n.charCodeAt(p)
d=o&31
B.b.j(e,o>>>5,r)}return d},
F5(a){if(a.b===7&&B.a.E(a.a,"package")&&a.c<=0)return A.FH(a.a,a.e,a.f)
return-1},
FH(a,b,c){var s,r,q,p
for(s=a.length,r=b,q=0;r<c;++r){if(!(r>=0&&r<s))return A.h(a,r)
p=a.charCodeAt(r)
if(p===47)return q!==0?r:-1
if(p===37||p===58)return-1
q|=p^46}return-1},
JL(a,b,c){var s,r,q,p,o,n,m,l
for(s=a.length,r=b.length,q=0,p=0;p<s;++p){o=c+p
if(!(o<r))return A.h(b,o)
n=b.charCodeAt(o)
m=a.charCodeAt(p)^n
if(m!==0){if(m===32){l=n|m
if(97<=l&&l<=122){q=32
continue}}return-1}}return q},
i1:function i1(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
aZ:function aZ(a,b,c){this.a=a
this.b=b
this.c=c},
c2:function c2(a){this.a=a},
vA:function vA(){},
an:function an(){},
hP:function hP(a){this.a=a},
cG:function cG(){},
bM:function bM(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ej:function ej(a,b,c,d,e,f){var _=this
_.e=a
_.f=b
_.a=c
_.b=d
_.c=e
_.d=f},
ic:function ic(a,b,c,d,e){var _=this
_.f=a
_.a=b
_.b=c
_.c=d
_.d=e},
fI:function fI(a){this.a=a},
j3:function j3(a){this.a=a},
cD:function cD(a){this.a=a},
i_:function i_(a){this.a=a},
iB:function iB(){},
fD:function fD(){},
jw:function jw(a){this.a=a},
bj:function bj(a,b,c){this.a=a
this.b=b
this.c=c},
o:function o(){},
T:function T(a,b,c){this.a=a
this.b=b
this.$ti=c},
ao:function ao(){},
D:function D(){},
jS:function jS(){},
ng:function ng(){this.b=this.a=0},
aw:function aw(a){this.a=a},
nu:function nu(a){this.a=a},
hv:function hv(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.y=_.x=_.w=$},
ns:function ns(a,b,c){this.a=a
this.b=b
this.c=c},
bI:function bI(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=null},
jj:function jj(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.y=_.x=_.w=$},
iz:function iz(a){this.a=a},
bg(a){var s
if(typeof a=="function")throw A.l(A.ak("Attempting to rewrap a JS function.",null))
s=function(b,c){return function(d){return b(c,d,arguments.length)}}(A.JI,a)
s[$.k8()]=a
return s},
JH(a){return t.c.a(a).$0()},
JI(a,b,c){t.c.a(a)
if(A.J(c)>=1)return a.$1(b)
return a.$0()},
JJ(a,b,c,d,e){t.c.a(a)
A.J(e)
if(e>=3)return a.$3(b,c,d)
if(e===2)return a.$2(b,c)
if(e===1)return a.$1(b)
return a.$0()},
FA(a){return a==null||A.dQ(a)||typeof a=="number"||typeof a=="string"||t.jx.b(a)||t.ev.b(a)||t.nn.b(a)||t.m6.b(a)||t.hM.b(a)||t.jK.b(a)||t.mC.b(a)||t.pk.b(a)||t.kI.b(a)||t.lo.b(a)||t.fW.b(a)},
Cm(a){if(A.FA(a))return a
return new A.Cn(new A.h0(t.mp)).$1(a)},
eR(a,b,c){return c.a(a[b])},
JK(a,b,c,d){return d.a(a[b](c))},
d9(a,b){var s=new A.Y($.V,b.i("Y<0>")),r=new A.aH(s,b.i("aH<0>"))
a.then(A.dR(new A.Cs(r,b),1),A.dR(new A.Ct(r),1))
return s},
Cn:function Cn(a){this.a=a},
Cs:function Cs(a,b){this.a=a
this.b=b},
Ct:function Ct(a){this.a=a},
Z:function Z(){},
lR:function lR(a){this.a=a},
lS:function lS(a){this.a=a},
lT:function lT(a,b){this.a=a
this.b=b},
lU:function lU(a){this.a=a},
iJ:function iJ(a,b){this.a=a
this.b=b},
hS:function hS(){},
eY:function eY(){},
lJ:function lJ(){},
lK:function lK(){},
lL:function lL(){},
FJ(a,b){var s
if(t.m.b(a)&&"AbortError"===A.n(a.name))return new A.iJ("Request aborted by `abortTrigger`",b)
if(!(a instanceof A.df)){s=J.bo(a)
a=new A.df(B.a.E(s,"TypeError: ")?B.a.O(s,11):s,b)}return a},
FD(a,b,c){A.Eg(A.FJ(a,c),b)},
JF(a,b,c){return new A.h6(new A.AX(a,b,c),t.e6)},
eM(a,b,c,d){return A.Ku(a,b,c,d)},
Ku(a1,a2,a3,a4){var s=0,r=A.v(t.H),q,p=2,o=[],n=[],m,l,k,j,i,h,g,f,e,d,c,b,a,a0
var $async$eM=A.w(function(a5,a6){if(a5===1){o.push(a6)
s=p}for(;;)switch(s){case 0:p=3
i={}
h=A.L(a2.body)
m=h==null?null:A.m(h.getReader())
s=m==null?6:7
break
case 6:s=8
return A.i(a3.d8(),$async$eM)
case 8:n=[1]
s=4
break
case 7:i.a=null
i.b=i.c=!1
a3.sks(new A.Bq(i))
a3.skm(new A.Br(i,a4,m,a1))
h=t.hD,g=a3.$ti.c,f=t.m,e=t.cU,d=t.ou
case 9:l=null
p=12
s=15
return A.i(A.d9(A.m(m.read()),f),$async$eM)
case 15:l=a6
p=3
s=14
break
case 12:p=11
a0=o.pop()
k=A.ae(a0)
j=A.b3(a0)
s=!i.c?16:17
break
case 16:i.b=!0
h=A.FJ(k,a1)
g=t.fw.a(j)
f=a3.b
if(f>=4)A.W(a3.cU())
if((f&1)!==0){f=a3.gcd()
f.ir(h,g==null?B.R:g)}s=18
return A.i(a3.d8(),$async$eM)
case 18:case 17:s=10
break
s=14
break
case 11:s=3
break
case 14:if(A.ac(l.done)){a3.jJ()
s=10
break}else{b=l.value
b.toString
b=g.a(h.a(b))
a=a3.b
if(a>=4)A.W(a3.cU())
if((a&1)!==0)a3.gcd().it(b)}b=a3.b
s=((b&1)!==0?(a3.gcd().e&4)!==0:(b&2)===0)?19:20
break
case 19:b=i.a
s=21
return A.i((b==null?i.a=new A.aH(new A.Y($.V,e),d):b).a,$async$eM)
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
return A.u($async$eM,r)},
n9:function n9(a,b){this.a=a
this.b=b},
hT:function hT(a){this.c=a},
lM:function lM(a){this.a=a},
AX:function AX(a,b,c){this.a=a
this.b=b
this.c=c},
Bq:function Bq(a){this.a=a},
Br:function Br(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
e_:function e_(a){this.a=a},
lQ:function lQ(a){this.a=a},
H2(a,b){return new A.df(a,b)},
df:function df(a,b){this.a=a
this.b=b},
HG(a,b){var s=new Uint8Array(0),r=$.Gf()
if(!r.b.test(a))A.W(A.hN(a,"method","Not a valid method"))
r=t.N
return new A.iI(B.t,s,a,b,A.ec(new A.lJ(),new A.lK(),r,r))},
iI:function iI(a,b,c,d,e){var _=this
_.x=a
_.y=b
_.a=c
_.b=d
_.r=e
_.w=!1},
na(a){var s=0,r=A.v(t.cD),q,p,o,n,m,l,k,j
var $async$na=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:s=3
return A.i(a.w.hw(),$async$na)
case 3:p=c
o=a.b
n=a.a
m=a.e
l=a.c
k=A.DP(p)
j=p.length
k=new A.iK(k,n,o,l,j,m,!1,!0)
k.f2(o,j,m,!1,!0,l,n)
q=k
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$na,r)},
JM(a){var s=a.h(0,"content-type")
if(s!=null)return A.Es(s)
return A.mV("application","octet-stream",null)},
iK:function iK(a,b,c,d,e,f,g,h){var _=this
_.w=a
_.a=b
_.b=c
_.c=d
_.d=e
_.e=f
_.f=g
_.r=h},
fE:function fE(){},
iX:function iX(a,b,c,d,e,f,g,h){var _=this
_.w=a
_.a=b
_.b=c
_.c=d
_.d=e
_.e=f
_.f=g
_.r=h},
H1(a){return A.n(a).toLowerCase()},
f0:function f0(a,b,c){this.a=a
this.c=b
this.$ti=c},
Es(a){return A.LM("media type",a,new A.mW(a),t.br)},
mV(a,b,c){var s=t.N
if(c==null)s=A.x(s,s)
else{s=new A.f0(A.KP(),A.x(s,t.gc),t.kj)
s.u(0,c)}return new A.ed(a.toLowerCase(),b.toLowerCase(),new A.dC(s,t.ph))},
ed:function ed(a,b,c){this.a=a
this.b=b
this.c=c},
mW:function mW(a){this.a=a},
mY:function mY(a){this.a=a},
mX:function mX(){},
La(a){var s
a.hd($.GD(),"quoted string")
s=a.geF().h(0,0)
return A.DN(B.a.A(s,1,s.length-1),$.GC(),t.jt.a(t.po.a(new A.C3())),null)},
C3:function C3(){},
f3:function f3(a,b,c,d){var _=this
_.c=$
_.d=a
_.a$=b
_.b$=c
_.c$=d},
jg:function jg(){},
Hf(a,b,c){var s=new A.i8(b,c)
s.ii(a,b,c)
return s},
lH(a,b,c){if(c==null){if(!A.ac(a.hasAttribute(b)))return
a.removeAttribute(b)}else{if(A.a3(a.getAttribute(b))===c)return
a.setAttribute(b,c)}},
bC:function bC(){},
i4:function i4(a,b,c){var _=this
_.d=$
_.e=null
_.d$=a
_.w$=b
_.x$=c
_.c=_.b=_.a=null},
m2:function m2(a){this.a=a},
m3:function m3(){},
m4:function m4(a,b,c){this.a=a
this.b=b
this.c=c},
i6:function i6(){var _=this
_.d=$
_.c=_.b=_.a=null},
m5:function m5(){},
bQ:function bQ(a,b,c,d){var _=this
_.d=a
_.e=!1
_.d$=b
_.w$=c
_.x$=d
_.c=_.b=_.a=null},
iL:function iL(a,b,c,d){var _=this
_.d=a
_.d$=b
_.w$=c
_.x$=d
_.c=_.b=_.a=null},
ct:function ct(){},
cp:function cp(){},
i8:function i8(a,b){this.a=a
this.b=b
this.c=null},
mb:function mb(a){this.a=a},
jp:function jp(){},
jq:function jq(){},
jr:function jr(){},
js:function js(){},
jN:function jN(){},
jO:function jO(){},
Kp(a){var s,r,q=a.CW
if(q==null)s=null
else{q=q.e$
q.toString
s=q}while(s instanceof A.bC){r=s.gaF()
q=r instanceof $.CM()
if(q)return r
s=s.a}return null},
Kq(a,b){var s,r
if(b!=null){s=A.m(A.m(v.G.document).createRange())
s.selectNodeContents(b)
return A.iy(A.m(A.m(s.createContextualFragment(a)).childNodes))}r=A.m(A.m(v.G.document).createElement("template"))
r.innerHTML=a
return A.iy(A.m(A.m(r.content).childNodes))},
iH:function iH(a,b){this.c=a
this.a=b},
he:function he(a,b){this.b=a
this.a=b},
jM:function jM(a,b,c,d,e,f){var _=this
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
jt:function jt(a){var _=this
_.d=a
_.c=_.b=_.a=null},
op:function op(){},
jh:function jh(a){this.a=a},
jX:function jX(){},
o6:function o6(){},
Et(a){if(a==1/0||a==-1/0)return B.e.n(a).toLowerCase()
return B.e.aX(a)===a?B.e.n(B.e.aj(a)):B.e.n(a)},
hp:function hp(){},
vz:function vz(a,b){this.a=a
this.b=b},
Ab:function Ab(a,b){this.a=a
this.b=b},
JT(a,b){var s=t.N
return a.kg(0,new A.B3(b),s,s)},
iZ:function iZ(){},
j_:function j_(){},
jT:function jT(){},
B3:function B3(a){this.a=a},
jU:function jU(){},
hM:function hM(){},
jc:function jc(){},
fA:function fA(a,b){this.a=a
this.b=b},
iN:function iN(){},
nc:function nc(a,b){this.a=a
this.b=b},
Je(a){var s=A.ia(t.R),r=($.b9+1)%16777215
$.b9=r
return new A.hh(null,!1,!1,s,r,a,B.K)},
lZ(a,b){if(A.bK(a)!==A.bK(b)||!J.j(a.a,b.a))return!1
if(a instanceof A.di&&a.b!==t.x.a(b).b)return!1
return!0},
Hd(a,b){var s,r=t.R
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
IR(a){a.cj()
a.bp(A.DD())},
hU:function hU(a,b){var _=this
_.a=a
_.c=_.b=!1
_.d=b
_.e=null},
lN:function lN(a,b){this.a=a
this.b=b},
eZ:function eZ(){},
di:function di(a,b,c,d,e,f,g){var _=this
_.b=a
_.d=b
_.e=c
_.f=d
_.r=e
_.w=f
_.a=g},
i3:function i3(a,b,c,d,e,f,g){var _=this
_.ry=_.dj=null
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
i5:function i5(){},
ep:function ep(a,b){this.b=a
this.a=b},
j2:function j2(a,b,c,d,e,f){var _=this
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
dp:function dp(a,b){this.b=a
this.a=b},
jz:function jz(a,b,c,d,e,f,g){var _=this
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
hZ:function hZ(){},
hg:function hg(a,b,c){this.b=a
this.c=b
this.a=c},
hh:function hh(a,b,c,d,e,f,g){var _=this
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
ez:function ez(a,b){this.a=a
this.b=b},
P:function P(){},
m7:function m7(a){this.a=a},
m8:function m8(){},
m9:function m9(a){this.a=a},
ma:function ma(a,b){this.a=a
this.b=b},
m6:function m6(){},
cS:function cS(a,b){this.a=null
this.b=a
this.c=b},
jE:function jE(a){this.a=a},
yv:function yv(a){this.a=a},
e8:function e8(){},
iq:function iq(){},
bw:function bw(a,b){this.a=a
this.$ti=b},
fi:function fi(){},
fo:function fo(){},
ee:function ee(){},
eb:function eb(){},
bv:function bv(){},
cE:function cE(){},
bd:function bd(){},
iU:function iU(a,b,c,d){var _=this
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
en:function en(){},
iV:function iV(a,b,c){var _=this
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
FB(a){return a},
FK(a,b){var s,r,q,p,o,n,m,l
for(s=b.length,r=1;r<s;++r){if(b[r]==null||b[r-1]!=null)continue
for(;s>=1;s=q){q=s-1
if(b[q]!=null)break}p=new A.aw("")
o=a+"("
p.a=o
n=A.F(b)
m=n.i("dy<1>")
l=new A.dy(b,0,s,m)
l.il(b,0,s,n.c)
m=o+new A.U(l,m.i("a(Q.E)").a(new A.BC()),m.i("U<Q.E,a>")).B(0,", ")
p.a=m
p.a=m+("): part "+(r-1)+" was null, but part "+r+" was not.")
throw A.l(A.ak(p.n(0),null))}},
m_:function m_(a){this.a=a},
m0:function m0(){},
m1:function m1(){},
BC:function BC(){},
e4:function e4(){},
iC(a,b){var s,r,q,p,o,n,m=b.hM(a)
b.bj(a)
if(m!=null)a=B.a.O(a,m.length)
s=t.s
r=A.c([],s)
q=A.c([],s)
s=a.length
if(s!==0){if(0>=s)return A.h(a,0)
p=b.b4(a.charCodeAt(0))}else p=!1
if(p){if(0>=s)return A.h(a,0)
B.b.t(q,a[0])
o=1}else{B.b.t(q,"")
o=0}for(n=o;n<s;++n)if(b.b4(a.charCodeAt(n))){B.b.t(r,B.a.A(a,o,n))
B.b.t(q,a[n])
o=n+1}if(o<s){B.b.t(r,B.a.O(a,o))
B.b.t(q,"")}return new A.n2(b,m,r,q)},
n2:function n2(a,b,c,d){var _=this
_.a=a
_.b=b
_.d=c
_.e=d},
Ev(a){return new A.iD(a)},
iD:function iD(a){this.a=a},
HO(){var s,r,q,p,o,n,m,l,k=null
if(A.nt().gau()!=="file")return $.hH()
if(!B.a.aE(A.nt().gaI(),"/"))return $.hH()
s=A.Fk(k,0,0)
r=A.Fh(k,0,0,!1)
q=A.Fj(k,0,0,k)
p=A.Fg(k,0,0)
o=A.AH(k,"")
if(r==null)if(s.length===0)n=o!=null
else n=!0
else n=!1
if(n)r=""
n=r==null
m=!n
l=A.Fi("a/b",0,3,k,"",m)
if(n&&!B.a.E(l,"/"))l=A.Dp(l,m)
else l=A.dO(l)
if(A.hw("",s,n&&B.a.E(l,"//")?"":r,o,l,q,p).eT()==="a\\b")return $.k9()
return $.Gi()},
nl:function nl(){},
iF:function iF(a,b,c){this.d=a
this.e=b
this.f=c},
j8:function j8(a,b,c,d){var _=this
_.d=a
_.e=b
_.f=c
_.r=d},
ja:function ja(a,b,c,d){var _=this
_.d=a
_.e=b
_.f=c
_.r=d},
CW(a,b){if(b<0)A.W(A.aW("Offset may not be negative, was "+b+"."))
else if(b>a.c.length)A.W(A.aW("Offset "+b+u.s+a.gl(0)+"."))
return new A.i9(a,b)},
ne:function ne(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=null},
i9:function i9(a,b){this.a=a
this.b=b},
eA:function eA(a,b,c){this.a=a
this.b=b
this.c=c},
Hg(a,b){var s=A.Hh(A.c([A.IN(a,!0)],t.g7)),r=new A.mB(b).$0(),q=B.e.n(B.b.ga4(s).b+1),p=A.Hi(s)?0:3,o=A.F(s)
return new A.mh(s,r,null,1+Math.max(q.length,p),new A.U(s,o.i("d(1)").a(new A.mj()),o.i("U<1,d>")).bS(0,B.aW),!A.Lp(new A.U(s,o.i("D?(1)").a(new A.mk()),o.i("U<1,D?>"))),new A.aw(""))},
Hi(a){var s,r,q
for(s=0;s<a.length-1;){r=a[s];++s
q=a[s]
if(r.b+1!==q.b&&J.j(r.c,q.c))return!1}return!0},
Hh(a){var s,r,q=A.Lh(a,new A.mm(),t.C,t.K)
for(s=A.z(q),r=new A.bS(q,q.r,q.e,s.i("bS<2>"));r.m();)J.E1(r.d,new A.mn())
s=s.i("aG<1,2>")
r=s.i("dm<o.E,bz>")
s=A.S(new A.dm(new A.aG(q,s),s.i("o<bz>(o.E)").a(new A.mo()),r),r.i("o.E"))
return s},
IN(a,b){var s=new A.yu(a).$0()
return new A.aL(s,!0,null)},
IP(a){var s,r,q,p,o,n,m=a.gak()
if(!B.a.q(m,"\r\n"))return a
s=a.gI().gad()
for(r=m.length-1,q=0;q<r;++q)if(m.charCodeAt(q)===13&&m.charCodeAt(q+1)===10)--s
r=a.gJ()
p=a.gZ()
o=a.gI().ga2()
p=A.iQ(s,a.gI().gab(),o,p)
o=A.a8(m,"\r\n","\n")
n=a.gaC()
return A.nf(r,p,o,A.a8(n,"\r\n","\n"))},
IQ(a){var s,r,q,p,o,n,m
if(!B.a.aE(a.gaC(),"\n"))return a
if(B.a.aE(a.gak(),"\n\n"))return a
s=B.a.A(a.gaC(),0,a.gaC().length-1)
r=a.gak()
q=a.gJ()
p=a.gI()
if(B.a.aE(a.gak(),"\n")){o=A.C8(a.gaC(),a.gak(),a.gJ().gab())
o.toString
o=o+a.gJ().gab()+a.gl(a)===a.gaC().length}else o=!1
if(o){r=B.a.A(a.gak(),0,a.gak().length-1)
if(r.length===0)p=q
else{o=a.gI().gad()
n=a.gZ()
m=a.gI().ga2()
p=A.iQ(o-1,A.F1(s),m-1,n)
q=a.gJ().gad()===a.gI().gad()?p:a.gJ()}}return A.nf(q,p,r,s)},
IO(a){var s,r,q,p,o
if(a.gI().gab()!==0)return a
if(a.gI().ga2()===a.gJ().ga2())return a
s=B.a.A(a.gak(),0,a.gak().length-1)
r=a.gJ()
q=a.gI().gad()
p=a.gZ()
o=a.gI().ga2()
p=A.iQ(q-1,s.length-B.a.cu(s,"\n")-1,o-1,p)
return A.nf(r,p,s,B.a.aE(a.gaC(),"\n")?B.a.A(a.gaC(),0,a.gaC().length-1):a.gaC())},
F1(a){var s,r=a.length
if(r===0)return 0
else{s=r-1
if(!(s>=0))return A.h(a,s)
if(a.charCodeAt(s)===10)return r===1?0:r-B.a.dv(a,"\n",r-2)-1
else return r-B.a.cu(a,"\n")-1}},
mh:function mh(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
mB:function mB(a){this.a=a},
mj:function mj(){},
mi:function mi(){},
mk:function mk(){},
mm:function mm(){},
mn:function mn(){},
mo:function mo(){},
ml:function ml(a){this.a=a},
mC:function mC(){},
mp:function mp(a){this.a=a},
mw:function mw(a,b,c){this.a=a
this.b=b
this.c=c},
mx:function mx(a,b){this.a=a
this.b=b},
my:function my(a){this.a=a},
mz:function mz(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
mu:function mu(a,b){this.a=a
this.b=b},
mv:function mv(a,b){this.a=a
this.b=b},
mq:function mq(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
mr:function mr(a,b,c){this.a=a
this.b=b
this.c=c},
ms:function ms(a,b,c){this.a=a
this.b=b
this.c=c},
mt:function mt(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
mA:function mA(a,b,c){this.a=a
this.b=b
this.c=c},
aL:function aL(a,b,c){this.a=a
this.b=b
this.c=c},
yu:function yu(a){this.a=a},
bz:function bz(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
iQ(a,b,c,d){if(a<0)A.W(A.aW("Offset may not be negative, was "+a+"."))
else if(c<0)A.W(A.aW("Line may not be negative, was "+c+"."))
else if(b<0)A.W(A.aW("Column may not be negative, was "+b+"."))
return new A.bV(d,a,c,b)},
bV:function bV(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
iR:function iR(){},
iS:function iS(){},
HK(a,b,c){return new A.el(c,a,b)},
iT:function iT(){},
el:function el(a,b,c){this.c=a
this.a=b
this.b=c},
em:function em(){},
nf(a,b,c,d){var s=new A.cC(d,a,b,c)
s.ik(a,b,c)
if(!B.a.q(d,c))A.W(A.ak('The context line "'+d+'" must contain "'+c+'".',null))
if(A.C8(d,c,a.gab())==null)A.W(A.ak('The span text "'+c+'" must start at column '+(a.gab()+1)+' in a line within "'+d+'".',null))
return s},
cC:function cC(a,b,c,d){var _=this
_.d=a
_.a=b
_.b=c
_.c=d},
iY:function iY(a,b,c){this.c=a
this.a=b
this.b=c},
nk:function nk(a,b){var _=this
_.a=a
_.b=b
_.c=0
_.e=_.d=null},
EX(a,b,c,d,e){var s=A.KI(new A.vB(c),t.m)
s=s==null?null:A.bg(s)
if(s!=null)a.addEventListener(b,s,!1)
return new A.fV(a,b,s,!1,e.i("fV<0>"))},
KI(a,b){var s=$.V
if(s===B.r)return a
return s.h7(a,b)},
CU:function CU(a,b){this.a=a
this.$ti=b},
fU:function fU(){},
ju:function ju(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.$ti=d},
fV:function fV(a,b,c,d,e){var _=this
_.b=a
_.c=b
_.d=c
_.e=d
_.$ti=e},
vB:function vB(a){this.a=a},
EF(a){var s,r,q=t.N
q=A.x(q,q)
s=t.Y.a(a.h(0,"filter"))
s=(s==null?B.Q:s).gac()
s=s.gD(s)
while(s.m()){r=s.gp()
q.j(0,A.b(r.a),A.b(r.b))}s=A.G(a.h(0,"sort"))
r=a.h(0,"search")
return new A.fy(q,s,A.b(r==null?"":r))},
CS(a,b){var s=t.t,r=t.N,q=t.S,p=t.bP
return new A.hL(a,b,B.aH,A.c([],s),new A.fy(A.x(r,r),A.c([],s),""),A.x(q,t.gv),A.c5(q),A.x(r,t.z),B.ad,A.x(r,t.u),A.x(r,q),A.c5(q),A.x(p,r),A.x(p,t.P),B.bC,B.N,B.bD,A.c([],t.kU),A.c([],t.f7),A.c([],t.n7),A.mf(null,t.H),A.x(r,t.q))},
ks(a){var s,r,q,p
if(!A.cN(a)||a===0)return""
s=a*1000
if(s<-864e13||s>864e13)A.W(A.ap(s,-864e13,864e13,"millisecondsSinceEpoch",null))
r=new A.aZ(s,0,!1)
q=new A.aZ(Date.now(),0,!1)
p=""+A.D5(r)+":"+B.a.bm(""+A.D6(r),2,"0")
return A.bG(r)===A.bG(q)&&A.cw(r)===A.cw(q)&&A.fv(r)===A.fv(q)?p:""+A.fv(r)+"."+A.cw(r)+". "+p},
bp(a){var s,r,q,p=A.b(a==null?"":a)
if(p==="run")return"Mappe rechnen"
if(p==="recalculate")return"Neu berechnen"
for(s=B.bX.gac(),s=s.gD(s);s.m();){r=s.gp()
q=r.a
if(B.a.E(p,q))return r.b+B.a.O(p,q.length)}return p},
E4(a5,a6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=null,d=B.a.v(a6),c=t.gm,b=A.c([],c),a=a5.c.b===B.i&&a5.ap==null?a5.gU():e,a0=A.c([],t.s),a1=a==null,a2=A.G(a1?e:a.h(0,"columns")),a3=a2.length,a4=0
for(;a4<a2.length;a2.length===a3||(0,A.p)(a2),++a4)a0.push(A.n(a2[a4].h(0,"name")))
s=new A.ly(a0)
if(!a1&&!J.j(a.h(0,"kind"),"cells")){r=A.q("^(?:filter\\w*|nur)\\s+(.+?)\\s*(<=|>=|!=|=|<|>|enth\xe4lt)\\s*(.+)$",!1,!1,!1).X(d)
if(r!=null){a0=r.b
if(1>=a0.length)return A.h(a0,1)
a2=a0[1]
a2.toString
q=s.$1(a2)
a2={}
a2.a=null
if(typeof q=="string"){a2.a=q
a3=a0.length
if(2>=a3)return A.h(a0,2)
p=a0[2]
if(3>=a3)return A.h(a0,3)
B.b.t(b,new A.ay("Filtern: "+q+" "+A.b(p)+" "+A.b(a0[3]),"Zeilen",new A.ls(a2,a5,r)))}}o=A.q("^such\\w*\\s+(.+)$",!1,!1,!1).X(d)
if(o!=null){a0=o.b
if(1>=a0.length)return A.h(a0,1)
B.b.t(b,new A.ay("Suchen: "+A.b(a0[1]),"Zeilen",new A.lt(a5,o)))}n=A.q("^([\\p{L}_][\\p{L}\\p{N}_]*)\\s*=\\s*(.+)$",!0,!1,!0).X(d)
if(n!=null){a0=n.b
if(1>=a0.length)return A.h(a0,1)
a2=a0[1]
a2.toString
m=s.$1(a2)
a2=a0.length
if(m==null){if(1>=a2)return A.h(a0,1)
a3=a0[1]
if(2>=a2)return A.h(a0,2)
a0=new A.ay("Neue Spalte: "+A.b(a3)+" = "+A.b(a0[2]),"berechnet",new A.lu(a5,d))}else{if(2>=a2)return A.h(a0,2)
a0=new A.ay("Formel f\xfcr "+m+": = "+A.b(a0[2]),"Spalte",new A.lv(a5,m,n))}B.b.t(b,a0)}}l=A.c([],c)
k=new A.lF(new A.lE(l))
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
B.b.t(l,new A.ay("Gehe zu "+i.f,a2,a1))}}c=B.a.aB(d.toLowerCase(),A.q("[^\\p{L}\\p{N}]+",!0,!1,!0))
a0=A.F(c)
a1=a0.i("y<1>")
h=A.S(new A.y(c,a0.i("A(1)").a(new A.lw()),a1),a1.i("o.E"))
g=new A.lA(d,h)
c=A.c([],t.n8)
for(a0=l.length,a4=0;a4<l.length;l.length===a0||(0,A.p)(l),++a4){m=l[a4]
f=g.$1(m.a)
if(A.cN(f))c.push(new A.C(f,m))}a0=A.c([],t.jb)
for(c=A.aO(c,0,t.hP),a1=J.a0(c.a),a2=c.b,c=new A.a4(a1,a2,A.z(c).i("a4<1>"));c.m();){a3=c.c
a3=a3>=0?new A.C(a2+a3,a1.gp()):A.W(A.af())
r=a3.b
a0.push(new A.ay(r.a,a3.a,r.b))}B.b.aL(a0,new A.lx())
c=A.S(b,t.c4)
for(a1=a0.length,a4=0;a4<a0.length;a0.length===a1||(0,A.p)(a0),++a4)c.push(a0[a4].c)
return A.ag(c,0,A.aF(10,"count",t.S),A.F(c).c).b7(0)},
GQ(a){return new A.av(null,null,null,!0,"k",new A.kM(a),"",new A.kN(a),"Befehl \u2026 (Strg/\u2318 K)","Tippen, was geschehen soll: \xbbsortieren menge\xab, \xbbfilter region = nord\xab, \xbbgruppieren region\xab, \xbbbetrag = menge*preis\xab, \xbbsuche m\xfcller\xab, der Name einer Tabelle, eines Knopfs \u2026",!1,!1,!0)},
GY(a,b,c,d,e){var s,r,q=a.k1
if(!B.a.E(B.a.bo(c),"=")){s=A.q("^\\(?pl\\.",!0,!1,!1)
r=B.a.bo(c)
s=s.b.test(r)}else s=!0
if(!s||B.a.v(c)===B.a.v(e)){if(q==null)return
s=a.ok
if(s!=null)s.bf()
a.sbX(null)
a.k1=null
return a.H()}s=a.c.c
s.toString
a.k1=new A.eH([d,s,b,c])
if((q==null?null:q.a[3])===c)return
A.E3(a)
a.H()},
E3(a){var s=a.ok
if(s!=null)s.bf()
a.ok=A.EI(B.b8,new A.ln(a))},
GU(a,b,c){var s=A.q("^=?\\s*\\(?pl\\.",!0,!1,!1),r=B.a.bo(c)
if(s.b.test(r))return'pl.col("'+b+'")'
s=!1
if(!a.gP()||A.bW(a,a.c.c)){r=A.q("^[A-Za-z_][A-Za-z0-9_]*$",!0,!1,!1)
if(r.b.test(b)){s=A.q("^[A-Za-z]{1,3}\\d+$",!0,!1,!1)
s=!s.b.test(b)}}return s?b:"[@["+b+"]]"},
E2(a,b){var s=a.ok
if(s!=null)s.bf()
a.sbX(null)
a.k1=null
a.k3=new A.eF(b.length,++a.k4,b)
a.H()},
GX(a,b,c){var s,r,q,p,o,n,m,l,k
if(b==null)return B.aD
s=A.c([],t.fR)
for(r=c.length,q=0;q<c.length;c.length===r||(0,A.p)(c),++q){p=c[q]
o=A.q("(?<![\\p{L}\\p{N}_])"+A.DJ(p)+"(?![\\p{L}\\p{N}_])",!0,!1,!0).X(b)
n=o==null?null:o.b.index
if(n!=null)B.b.t(s,new A.C(n,p))}B.b.aL(s,new A.lm())
r=A.x(t.N,t.S)
for(o=A.aO(s,0,t.bP),m=J.a0(o.a),l=o.b,o=new A.a4(m,l,A.z(o).i("a4<1>"));o.m();){k=o.c
k=k>=0?new A.C(l+k,m.gp()):A.W(A.af())
r.j(0,k.b.b,B.e.an(k.a,6))}return r},
GV(a,b){var s,r,q,p,o,n,m,l,k=null,j=a.k1
j.toString
s=a.k2
r=s==null?k:s.a
s=r===j.a[3]?s:k
r=s==null
q=k
if(!r){p=s.b
if(!(p==null)){o=A.z(p).i("dq<2>")
o=A.j0(new A.dq(p,o),6,o.i("o.E"))
p=A.z(o)
p=A.fm(o,p.i("a(o.E)").a(A.LL()),p.i("o.E"),t.N)
p=A.S(p,A.z(p).i("o.E"))
q=p}}p=A.c([B.dr],t.T)
if(r)p.push(B.ev)
else{o=s.c
if(o!=null){n=A.k6(o)
m=B.b.gC(B.a.aB(n,A.q("(?<=[.;:])\\s",!0,!1,!1)))
l=m.length
if(l<=90)n=l<n.length?m+" \u2026":m
else n=B.a.kL(B.a.A(m,0,90))+" \u2026"
p.push(new A.k("So nicht: "+n,B.p,A.k6(o),k))}else if(q==null)p.push(B.e_)
else{if(q.length===0)o="keine Zeilen"
else{o=B.b.B(q," \xb7 ")
o+=s.b.a>6?" \u2026":""}p.push(new A.k(o,B.T,u.m,k))}}p.push(new A.f("take",k,k,B.d,k,"\u2713 \xdcbernehmen",(r?k:s.c)!=null?k:new A.l5(a,j),"Enter",!1,!1,k,k,B.c))
p.push(new A.f("discard",k,k,B.d,k,"\u2715 Verwerfen",new A.l6(a,b),"Esc",!1,!1,k,k,B.c))
return p},
dW(a,b){return a.k(new A.kv(a,b))},
cR(a){return A.GS(a)},
GS(a){var s=0,r=A.v(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g
var $async$cR=A.w(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:s=3
return A.i(A.h1(a),$async$cR)
case 3:s=4
return A.i(A.hd(a),$async$cR)
case 4:n=a.dx
l=a.gU()
if(a.p1!=="card"||n==null||l==null||J.j(l.h(0,"kind"),"cells")||!B.b.aO(A.G(l.h(0,"columns")),new A.l3(n))){a.sel(null)
s=1
break}k=A.EF(a.y.geX())
k.a.T(0,n)
m=k
p=6
j=a.p2
j=j==null?null:j.h(0,"column")
if(!J.j(j,n))a.df=""
j=a.c
g=a
s=9
return A.i(a.a.$2("profile",A.e(["store",j.a,"region",j.c,"column",n,"view",m.gba(),"most",50],t.N,t.z)),$async$cR)
case 9:g.sel(c)
p=2
s=8
break
case 6:p=5
h=o.pop()
a.sel(null)
s=8
break
case 5:s=2
break
case 8:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$cR,r)},
GP(b5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=null,b0="value",b1="kind",b2="number",b3=b5.p2,b4=b5.dx
if(b3==null||b4==null||!J.j(b3.h(0,"column"),b4))return B.bh
s=b5.y.a.h(0,b4)
r=B.a.v(s==null?"":s)
q=A.G2(r)
if(q==null)if(r.toLowerCase()==="leer"){s=A.c([null],t.o)
q=s}else{s=B.a.E(r,"=")&&!B.a.E(r,"==")?A.c([B.a.v(B.a.O(r,1))],t.o):a9
q=s}p=new A.kI(q,new A.kH(),r,b5,b4)
o=A.G(b3.h(0,"top"))
n=A.G(b3.h(0,"bins"))
s=t.P
m=A.S(o,s)
B.b.u(m,n)
l=B.b.aU(m,0,new A.kz(),t.n)
k=A.J(b3.h(0,"empty"))
j=A.J(b3.h(0,"distinct"))
m=b5.gU()
m=A.G(m==null?a9:m.h(0,"columns"))
i=A.F(m)
h=A.X(new A.y(m,i.i("A(1)").a(new A.kA(b4)),i.i("y<1>")),s)
m=h==null
g=m?a9:h.h(0,"polars")
if(g==null)g=m?a9:h.h(0,"dtype")
f=A.k0(g)
if(f!=null){m=t.N
i=t.z
e=A.x(m,i)
for(d=o.length,c=0;c<o.length;o.length===d||(0,A.p)(o),++c){b=o[c]
e.j(0,A.b(b.h(0,b0)),b.h(0,"n"))}B.b.a8(o)
d=A.c([],t.t)
for(a=f.length,c=0;c<f.length;f.length===a||(0,A.p)(f),++c){b=f[c]
a0=e.h(0,b)
d.push(A.e(["value",b,"n",a0==null?0:a0],m,i))}B.b.u(o,d)}a1=B.a.v(b5.df).toLowerCase()
m=a1.length===0
i=!m
if(i)B.b.kJ(o,new A.kB(a1))
a2=m?A.ag(o,0,A.aF(12,"count",t.S),A.F(o).c).b7(0):o
e=A.c([new A.k(b4,B.m,a9,a9)],t.T)
if(A.dV(g).length!==0)e.push(new A.k(A.dV(g),B.h,a9,a9))
if(o.length>6||i)e.push(new A.av(a9,a9,a9,!1,a9,a9,b5.df,new A.kC(b5),"Werte suchen \u2026",a9,!1,!1,!1))
if(q!=null)e.push(new A.f("all.values",a9,a9,B.d,a9,"(Alle ausw\xe4hlen)",new A.kD(b5,b4),"Alle Werte zeigen",!1,!1,a9,a9,B.c))
i=A.b(b3.h(0,"count"))
d=k===0?"":" \xb7 "+k+" leer"
e.push(new A.k(i+" Werte \xb7 "+j+" verschiedene"+d,B.h,a9,a9))
if(J.j(b3.h(0,b1),b2)&&b3.h(0,"min")!=null)e.push(new A.k("von "+A.aB(b3.h(0,"min"))+" bis "+A.aB(b3.h(0,"max"))+" \xb7 Mittel "+A.aB(b3.h(0,"mean")),B.h,a9,a9))
for(i=a2.length,c=0;c<a2.length;a2.length===i||(0,A.p)(a2),++c){b=a2[c]
if(J.j(b3.h(0,b1),b2)){a3=B.a.v(A.b(b.h(0,b0)))
d=A.ei(a3,a9)
if(d==null)d=A.eh(a3)
d=A.aB(d==null?b.h(0,b0):d)}else d=A.hE(b.h(0,b0),g)
a3=B.a.v(A.b(b.h(0,b0)))
a4=A.ei(a3,a9)
if(a4==null)a4=A.eh(a3)
A:{if(a4!=null){a=J.j(b3.h(0,b1),b2)
a5=a4}else{a5=a9
a=!1}if(a){a=A.b1(a5)
break A}a=b.h(0,b0)
break A}e.push(p.$4(d,"= "+A.b(a),A.aS(b.h(0,"n")),l))}for(s=A.aO(n,0,s),i=J.a0(s.a),d=s.b,s=new A.a4(i,d,A.z(s).i("a4<1>"));s.m();){a=s.c
a=a>=0?new A.C(d+a,i.gp()):A.W(A.af())
a6=a.b
a0=A.aB(a6.h(0,"from"))
a7=A.aB(a6.h(0,"to"))
a8=A.b1(A.aS(a6.h(0,"from")))
a=a.a===n.length-1?"<=":"<"
e.push(p.$4(a0+" \u2013 "+a7,">= "+a8+" und "+a+" "+A.b1(A.aS(a6.h(0,"to"))),A.aS(a6.h(0,"n")),l))}s=!1
if(n.length===0)if(m){s=A.F(a2)
s=j>new A.y(a2,s.i("A(1)").a(new A.kE()),s.i("y<1>")).gl(0)}if(s){s=A.F(a2)
e.push(new A.k("\u2026 und "+(j-new A.y(a2,s.i("A(1)").a(new A.kF()),s.i("y<1>")).gl(0))+" weitere (suchen)",B.h,a9,a9))}if(k>0)e.push(p.$4("leer","leer",k,l))
if(r.length!==0)e.push(new A.f("unfilter",a9,a9,B.d,a9,"Filter l\xf6schen",new A.kG(b5,b4),a9,!1,!1,a9,a9,B.c))
return e},
dX(a,b,c){return A.GT(a,b,c)},
GT(a,b,c){var s=0,r=A.v(t.H),q=1,p=[],o,n,m,l,k,j
var $async$dX=A.w(function(d,e){if(d===1){p.push(e)
s=q}for(;;)switch(s){case 0:a.ap=b
a.sdE(null)
s=b!=null?2:3
break
case 2:q=5
n=a.c
m=c==null?n.c:c
j=a
s=8
return A.i(a.R("step",A.e(["store",n.a,"back",b,"region",m],t.N,t.z)),$async$dX)
case 8:j.sdE(e)
q=1
s=7
break
case 5:q=4
k=p.pop()
o=A.ae(k)
a.a7(A.b(o),!0)
a.ap=null
s=7
break
case 4:s=1
break
case 7:case 3:a.H()
return A.t(null,r)
case 1:return A.r(p.at(-1),r)}})
return A.u($async$dX,r)},
GR(a8){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5=null,a6="by",a7=a8.w
a7=a7==null?a5:a7.h(0,"undo")
s=t.g
s.a(a7)
r=a7==null?B.l:a7
a7=a8.w
q=s.a(a7==null?a5:a7.h(0,"redo"))
if(q==null)q=B.l
a7=a8.w
p=new A.l1(A.G(a7==null?a5:a7.h(0,"steps")))
a7=a8.w
o=A.az(a7==null?a5:a7.h(0,"kept"))
if(o==null)o=0
a7=a8.w
n=A.G(a7==null?a5:a7.h(0,"versions"))
a7=a8.w
m=A.G(a7==null?a5:a7.h(0,"journal"))
l=new A.l0()
a7=A.c([B.eg],t.T)
if(o>0){if(o<1e6)s=""+B.f.h9(o/1000)+" KB"
else s=o<1e9?""+B.f.aj(o/1e6)+" MB":A.b1(B.f.aj(o/1e8)/10)+" GB"
k=a8.w
k=J.j(k==null?a5:k.h(0,"copies"),!0)?" (jeder Stand eine ganze Kopie: dieses Laufwerk kann Dateien nicht teilen)":""
a7.push(new A.k("belegt "+s+k,B.h,a5,a5))}s=J.ad(r)
if(s.gK(r)&&J.cP(q))a7.push(B.ex)
k=t.z
j=A.aO(q,0,k)
j=A.S(j,A.z(j).i("o.E"))
i=A.F(j).i("cz<1>")
j=new A.cz(j,i)
j=new A.R(j,j.gl(0),i.i("R<Q.E>"))
i=i.i("Q.E")
while(j.m()){h={}
g=j.d
if(g==null)g=i.a(g)
h.a=h.b=null
h.b=g.a
f=g.b
h.a=f
a7.push(new A.f("redo.to",a5,a5,B.d,a5,"\u21b7 "+A.bp(f),new A.kV(h,a8),"Zur\xfcckgenommen. Klick: bis hierher wiederholen",!1,!0,a5,a5,B.h))}if(s.gW(r)||J.db(q)){j=a8.ap==null
a7.push(new A.f("state.now",a5,a5,B.d,a5,"Stand von jetzt",j?a5:new A.kW(a8),a5,j,!0,a5,a5,B.c))}for(k=A.aO(r,0,k),j=J.a0(k.a),i=k.b,k=new A.a4(j,i,A.z(k).i("a4<1>")),h=t.s,g=t.k,e=t.D;k.m();){d={}
c=k.c
c=c>=0?new A.C(i+c,j.gp()):A.W(A.af())
d.a=null
b=c.a
d.a=b
c=A.bp(c.b)
a=a8.ap
a0=s.gl(r)
a1=d.a
a7.push(new A.f(a5,a5,a5,B.d,a5,c,new A.kX(d,a8),"Zeigt den Stand nach diesem Schritt und was er ge\xe4ndert hat",a===b+1,!0,a5,new A.y(A.c([""+(a0-a1),p.$1(a1)],h),g.a(new A.kY()),e).B(0," \xb7 "),B.c))}a7.push(B.eq)
a7.push(new A.f("save.version",a5,a5,B.d,a5,"Version speichern \u2026",new A.kZ(a8),"Den Stand von jetzt unter einem Namen behalten",!1,!1,a5,a5,B.c))
for(s=n.length,a2=0;a2<n.length;n.length===s||(0,A.p)(n),++a2){a3=n[a2]
k=A.b(a3.h(0,"name"))
j=A.c([],h)
if(A.b(a3.h(0,a6)).length!==0)j.push(A.b(a3.h(0,a6)))
j.push(A.ks(a3.h(0,"at")))
a7.push(new A.f("restore",a5,a5,B.d,a5,k,new A.l_(a8,a3),"Diese Version wiederherstellen",!1,!0,a5,B.b.B(j,", "),B.c))}if(m.length!==0)a7.push(B.ej)
for(s=m.length,a2=0;a2<m.length;m.length===s||(0,A.p)(m),++a2){a4=m[a2]
k=l.$1(a4)
j=A.c([],h)
if(A.b(a4.h(0,a6)).length!==0)j.push(A.b(a4.h(0,a6)))
j.push(A.ks(a4.h(0,"at")))
a7.push(new A.k(k,B.c,B.b.B(j,", "),a5))}return a7},
GZ(a){var s,r,q,p,o,n,m,l
if(J.j(a.h(0,"new"),!0))return"neu"
if(J.j(a.h(0,"gone"),!0))return"gel\xf6scht"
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
if(p.gW(r)){m=p.gl(r)===1?"Spalte":"Spalten"
s.push(m+" "+p.B(r,", ")+" neu")}p=J.ad(q)
if(p.gW(q)){m=p.gl(q)===1?"Spalte":"Spalten"
s.push(m+" "+p.B(q,", ")+" weg")}if(o!==0){p=Math.abs(o)
m=p===1?"Zeile":"Zeilen"
l=o>0?"mehr":"weniger"
s.push(A.b(p)+" "+m+" "+l)}if(n>0){p=n===1?"Zelle":"Zellen"
s.push(A.b(n)+" "+p+" anders")}return B.b.B(s,", ")},
GW(a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3=null,a4="cells",a5="name",a6=a7.cn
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
n=r==null?a3:r.G(0,t.N,t.z)
if(n==null)n=A.x(t.N,t.z)
m=A.G(n.h(0,"rows"))
r=q.a(n.h(0,"index"))
if(r==null)r=B.l
l=J.bn(r,t.S)
k=A.G(a6.h(0,"tables"))
r=A.F(k)
q=t.P
j=A.X(new A.y(k,r.i("A(1)").a(new A.lb(o)),r.i("y<1>")),q)
r=t.z
i=A.x(t.bP,r)
h=A.G(j==null?a3:j.h(0,a4))
g=h.length
f=0
for(;f<h.length;h.length===g||(0,A.p)(h),++f){e=h[f]
i.j(0,new A.C(A.J(e.h(0,"row")),A.n(e.h(0,"column"))),e.h(0,"was"))}if(J.j(a6.h(0,"kind"),a4))d=B.bM
else{h=A.c([],t.s)
for(g=A.G(a6.h(0,"columns")),c=g.length,f=0;f<g.length;g.length===c||(0,A.p)(g),++f)h.push(A.n(g[f].h(0,a5)))
d=h}b=A.dP(n.h(0,"total"))
if(b==null)b=0
a=new A.lk(a7,p)
h=s-1
r=A.bp(A.cU(p,h,r))
g=J.ad(p)
c=g.gl(p)
g=g.gl(p)
a0=s===1
a1=a0?a3:new A.lc(a7,a,s)
if(a0)h="Das ist der Stand von jetzt"
else{a0=s===2?"Schritt":"Schritte"
a0="Nimmt zur\xfcck, was danach kam: "+h+" "+a0+" (\xbbWiederholen\xab holt sie wieder)"
h=a0}a0=t.T
h=A.c([new A.k("Stand nach: "+r,B.n,a3,a3),new A.k("Schritt "+(c-s+1)+" von "+g+" \xb7 nur zum Ansehen",B.h,a3,a3),B.L,new A.f("back.here",a3,a3,B.d,a3,"Wiederherstellen",a1,h,!1,!1,a3,a3,B.c),new A.f("also.this",a3,a3,B.d,a3,"Diesen Schritt auch zur\xfccknehmen",new A.ld(a7,a,s),"Zur\xfcck zum Stand vor diesem Schritt",!1,!1,a3,a3,B.c),new A.f("now",a3,a3,B.d,a3,"Zum Stand von jetzt",new A.le(a7),a3,!1,!1,a3,a3,B.c)],a0)
a1=A.c([B.ew],a0)
if(k.length===0)a1.push(B.dH)
for(r=k.length,f=0;f<k.length;k.length===r||(0,A.p)(k),++f){e=k[f]
if(J.j(e.h(0,"gone"),!0))a1.push(new A.k(A.b(e.h(0,a5))+": gel\xf6scht",B.h,a3,a3))
else a1.push(new A.f(a3,a3,a3,B.d,a3,A.b(e.h(0,a5))+": "+A.GZ(e),new A.lf(a7,s,e),a3,J.j(e.h(0,a5),o),!1,a3,a3,B.c))}if(i.a!==0)a1.push(B.ei)
s=A.c([new A.O(B.j,h,a3),new A.O(B.j,a1,a3)],a0)
if(o==null)s.push(B.cn)
else{r=A.c([],t.iT)
for(h=d.length,f=0;f<d.length;d.length===h||(0,A.p)(d),++f){a2=d[f]
if(J.j(a6.h(0,"kind"),a4))g=""
else{g=A.G(a6.h(0,"columns"))
c=A.F(g)
c=A.X(new A.y(g,c.i("A(1)").a(new A.lg(a2)),c.i("y<1>")),q)
g=A.bL(c==null?a3:J.a5(c,"dtype"))}r.push(new A.bP(a2,a3,a3,a3,a3,!1,B.d,g,B.A,!1,a3,"",new A.lh(),a3,a3,a3))}a6=m.length
q=A.c([],t.bZ)
for(h=d.length,f=0;f<d.length;d.length===h||(0,A.p)(d),++f)q.push(B.a6)
h=m.length
h=b>h?new A.f(a3,a3,a3,B.d,a3,"Die ersten "+h+" von "+b+" Zeilen",a3,a3,!1,!1,a3,a3,B.c):a3
s.push(A.CT(new A.li(m,d,l,i),r,a3,a3,a3,q,!1,0,new A.lj(l),a3,h,a3,a3,a6,a3))}return s},
D9(a){var s=a.x,r=A.F(s)
return A.X(new A.y(s,r.i("A(1)").a(new A.ok(a)),r.i("y<1>")),t.P)},
Da(a){var s=A.D9(a),r=A.J(s.h(0,"rows"))+5,q=A.J(s.h(0,"cols"))+2,p=a.fy
if(r<p)p=r
return new A.C(p,q<100?q:100)},
je(a){var s=0,r=A.v(t.H),q,p,o
var $async$je=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:if(A.D9(a)==null){s=1
break}p=a.c
o=a
s=3
return A.i(a.R("cells",A.e(["store",p.a,"sheet",p.c,"top",0,"left",0,"rows",A.Da(a).a,"cols",A.Da(a).b],t.N,t.z)),$async$je)
case 3:o.skw(c)
case 1:return A.t(q,r)}})
return A.u($async$je,r)},
I2(c8){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0=null,c1="name",c2="rows",c3="cols",c4="kind",c5={},c6=A.D9(c8),c7=c8.fx
if(c6==null||c7==null)return B.bz
c5.a=null
s=A.Da(c8)
c5.a=s.a
r=s.b
q=t.gn
p=t.kS
o=A.x(q,p)
for(n=t.j,m=J.bn(n.a(c7.h(0,"cells")),p),l=m.$ti,m=new A.R(m,m.gl(0),l.i("R<I.E>")),l=l.i("I.E");m.m();){k=m.d
if(k==null)k=l.a(k)
j=J.ad(k)
o.j(0,new A.C(A.J(j.h(k,0)),A.J(j.h(k,1))),k)}i=t.f.a(c7.h(0,"styles")).G(0,t.N,t.z)
m=A.c([],t.bh)
for(l=A.G(c6.h(0,"regions")),k=l.length,h=0;h<l.length;l.length===k||(0,A.p)(l),++h){g=l[h]
f=A.G6(A.b(g.h(0,"ref")))
if(f!=null)m.push(new A.C(g,f))}e=A.x(q,q)
d=A.x(q,q)
for(q=J.bn(n.a(c7.h(0,"merges")),p),l=q.$ti,q=new A.R(q,q.gl(0),l.i("R<I.E>")),l=l.i("I.E");q.m();){k=q.d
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
if(!c)throw A.l(A.bm("Pattern matching error"))
if(typeof a!=="number")return a.c_()
if(typeof a5!=="number")return A.hC(a5)
if(typeof a0!=="number")return a0.c_()
if(typeof b!=="number")return A.hC(b)
d.j(0,new A.C(a5,b),new A.C(a-a5+1,a0-b+1))
for(g=a5;g<=a;++g)for(k=g===a5,a6=b;a6<=a0;++a6)if(!k||a6!==b)e.j(0,new A.C(g,a6),new A.C(a5,b))}a7=A.x(t.S,t.d)
for(q=J.bn(n.a(c7.h(0,"widths")),p),p=q.$ti,q=new A.R(q,q.gl(0),p.i("R<I.E>")),p=p.i("I.E");q.m();){n=q.d
if(n==null)n=p.a(n)
for(l=J.ad(n),a6=A.J(l.h(n,0));a6<=A.J(l.h(n,1));++a6)a7.j(0,a6,B.f.aX(A.aS(l.h(n,2))*7+5))}a8=new A.oi(m)
a9=c8.go
q=a9==null
b0=q?c0:o.h(0,a9)
if(q)b1=c0
else{p=a8.$2(a9.a,a9.b)
b1=p==null?c0:p.a}b2=q?"":A.Dz(a9.b)+(a9.a+1)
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
j.push(c8.jh(b4,new A.a7(b5.a,B.i,b6),b8+" "+A.b(g.h(0,"ref"))+" \u2013 in den Daten ansehen",b7))}p=A.c([B.dM,new A.k(p,B.n,c0,c0),new A.k(n+" Zeilen \xd7 "+l+" Spalten",B.h,c0,c0),new A.O(B.y,j,c0)],k)
n=A.c([new A.k(b2,B.n,c0,c0),B.el],k)
if(q)n.push(B.du)
else{if(b0==null)q=""
else{q=J.ad(b0)
if(q.h(b0,3)!=null){q=B.a.Y(A.b(q.h(b0,3)),A.q("^=",!0,!1,!1),"")
m=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
q="="+(m.b.test(q)||B.a.q(q,"pl.col(")?q:A.bf(q,c8.gaf(),!0,!0))}else q=A.b(q.h(b0,2))}q=A.c([new A.av(c0,c0,c0,!1,c0,c0,q,new A.oe(c8,c6,b2),"Wert oder =Formel, dann Enter",c0,!0,!0,!0)],k)
if(b1!=null){m=b1.h(0,c4)
l=B.C.h(0,m)
m=l==null?A.b(m):l
q.push(new A.O(B.y,A.c([new A.k(m+" ",B.h,c0,c0),c8.d1(A.n(b1.h(0,c1)),new A.a7(c8.c.a,B.i,A.n(b1.h(0,c1))))],k),c0))}B.b.u(n,q)}q=c5.a
m=A.J(c6.h(0,c2))
l=c5.a
m=m+5>l?new A.f(c0,c0,c0,B.d,c0,"weitere Zeilen laden ("+l+" von "+A.b(c6.h(0,c2))+")",new A.of(c5,c8),c0,!1,!1,c0,c0,B.c):c0
l=A.J(c6.h(0,c3))+2>r?"Gezeigt sind die ersten "+r+" von "+A.b(c6.h(0,c3))+" Spalten.":c0
return A.c([new A.O(B.j,p,c0),new A.O(B.Y,n,c0),new A.fB(q,r,A.LK(),new A.og(a7),new A.oh(e,o,i,a8,d,a9,c8),a9,m,l)],k)},
ow(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f="ref"
if(a.c.b===B.E){s=a.x
r=A.F(s)
q=A.X(new A.y(s,r.i("A(1)").a(new A.ox(a)),r.i("y<1>")),t.P)
if(q==null)return null
p=a.go
for(s=A.G(q.h(0,"regions")),r=s.length,o=p==null,n=!o,m=0;m<s.length;s.length===r||(0,A.p)(s),++m){l=s[m]
k=A.G6(A.b(l.h(0,f)))
j=!1
if(k!=null)if(n){i=p.a
h=k.a
if(i>=h[0])if(i<=h[2]){j=p.b
j=j>=h[1]&&j<=h[3]}}else j=!0
if(j){s=a.c.c
s.toString
return new A.C(s,A.b(l.h(0,f)))}}s=a.c.c
s.toString
return new A.C(s,o?"A1":A.Dz(p.b)+(p.a+1))}g=a.gU()
s=!0
if(g!=null){r=g.h(0,"sheet")
if(A.b(r==null?"":r).length!==0){s=g.h(0,f)
s=A.b(s==null?"":s).length===0}}if(s)return null
return new A.C(A.b(g.h(0,"sheet")),A.b(g.h(0,f)))},
EQ(a,b,c,d){a.e=!1
a.f=new A.d5([!0,d==null?A.Dc(a):d,c,b])
a.H()},
I5(a,b,c){var s,r=B.a.Y(B.a.v(b),A.q("^=",!0,!1,!1),""),q=A.a8(r,"$",""),p=B.a.cu(q,"!")
if(p<0)return new A.C(c,q.toUpperCase())
s=B.a.A(q,0,p)
if(B.a.E(s,"'")&&B.a.aE(s,"'")&&s.length>1){r=B.a.A(s,1,s.length-1)
s=A.a8(r,"''","'")}return new A.C(s,B.a.O(q,p+1).toUpperCase())},
ji(a){var s=0,r=A.v(t.H),q,p,o,n
var $async$ji=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:n=a.f
if(n==null){s=1
break}p=n.a
s=3
return A.i(a.L("define_table",A.e(["sheet",p[3],"range",p[2],"header",p[0],"name",p[1]],t.N,t.z),new A.oq(n)),$async$ji)
case 3:if(c==null){s=1
break}a.f=null
o=a.c.a
o.toString
a.bd("confirmed",o,!0)
s=4
return A.i(a.ao(new A.a7(a.c.a,B.i,p[1])),$async$ji)
case 4:case 1:return A.t(q,r)}})
return A.u($async$ji,r)},
I6(a){return new A.oy(a)},
I4(a){var s,r,q,p,o,n,m=null,l=a.f
l.toString
s=A.q("^[A-Za-z_][A-Za-z0-9_.]*$",!0,!1,!1)
r=l.a
q=r[3]
if(s.b.test(q))p=r[3]
else{s=r[3]
p="'"+A.a8(s,"'","''")+"'"}s=r[2]
q=r[0]
o=q?"\u2611":"\u2610"
n=t.T
return A.c([new A.O(B.x,A.c([B.dx,B.e2,new A.av(m,m,m,!1,m,m,"="+p+"!"+s,new A.or(a,l),"=Blatt!A1:D20","Der Bereich der Tabelle, mit ihrer Kopfzeile",!0,!1,!1),new A.f("create.header",m,m,B.d,m,o+" Tabelle hat \xdcberschriften",new A.os(a,l),"Die erste Zeile des Bereichs nennt die Spalten; sonst hei\xdfen sie Spalte1, Spalte2, \u2026",q,!1,m,m,B.c),B.dA,new A.av(m,m,m,!1,m,m,r[1],new A.ot(a,l),"Tabelle1","Buchstaben, Ziffern und _; Formeln schreiben ihn so",!1,!1,!1),B.eC,new A.O(B.j,A.c([B.L,new A.f("create.cancel",m,m,B.d,m,"Abbrechen",new A.ou(a),m,!1,!1,m,m,B.c),new A.f("create.ok",m,m,B.d,m,"OK",new A.ov(a),"Die Tabelle erstellen",!1,!1,m,m,B.c)],n),m)],n),m)],n)},
cJ(a){var s=0,r=A.v(t.H),q,p,o,n,m,l,k,j,i,h
var $async$cJ=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:if(a.gU()==null){s=1
break}p=a.c
o=t.N
n=t.z
s=3
return A.i(a.R("rows",A.e(["store",p.a,"region",p.c,"expand",A.vx(a),"view",a.y.gba(),"offset",0,"limit",300,"summary",!0],o,n)),$async$cJ)
case 3:m=c
p=a.z
p.a8(0)
a.Q.a8(0)
a.rx.a8(0)
a.ry.a8(0)
A.ER(a,m)
l=A.az(m.h(0,"broken_rows"))
l=l==null?null:B.f.al(l)
a.to=l==null?0:l
p.j(0,0,new A.C(A.G(m.h(0,"rows")),J.bn(t.j.a(m.h(0,"index")),t.S)))
s=4
return A.i(A.cR(a),$async$cJ)
case 4:a.at=A.J(m.h(0,"total"))
a.ax=A.J(m.h(0,"all"))
p=t.Y
l=p.a(m.h(0,"summary"))
l=l==null?null:l.G(0,o,n)
a.shW(l==null?A.x(o,n):l)
a.sho(null)
p=p.a(a.gU().h(0,"derived"))
k=p==null?null:p.G(0,o,n)
s=(k==null?null:k.h(0,"chart"))==null?5:7
break
case 5:p=B.ad
s=6
break
case 7:s=a.at<=300?8:10
break
case 8:p=A.G(m.h(0,"rows"))
s=9
break
case 10:p=a.c
i=A
h=J
s=11
return A.i(a.R("rows",A.e(["store",p.a,"region",p.c,"view",a.y.gba(),"offset",0,"limit",1000],o,n)),$async$cJ)
case 11:n=i.G(h.a5(c,"rows"))
p=n
case 9:case 6:a.sjG(p)
p=a.c
a.CW=A.b(p.a)+"|"+A.b(p.c)
s=12
return A.i(A.uC(a),$async$cJ)
case 12:j=a.as
p=a.at
o=a.as=new A.mg(p,1,a.gix(),B.cp)
if(j!=null&&j.w.a<p){o.w=j.w
n=j.f
o.f=n<p?n:0
o.r=j.r}case 1:return A.t(q,r)}})
return A.u($async$cJ,r)},
ER(a,b){var s,r,q,p,o,n,m,l,k,j,i,h
for(s=A.G(b.h(0,"broken")),r=s.length,q=a.rx,p=t.s,o=0;o<s.length;s.length===r||(0,A.p)(s),++o){n=s[o]
m=new A.C(B.f.al(A.aS(n.h(0,"row"))),A.b(n.h(0,"column")))
l=A.c([],p)
k=q.h(0,m)
if(k!=null)l.push(k)
l.push(A.b(n.h(0,"said")))
q.j(0,m,B.b.B(l,"\n"))}s=t.Y
r=s.a(b.h(0,"marks"))
r=(r==null?B.Q:r).gac()
r=r.gD(r)
q=a.ry
p=t.f
l=t.N
k=t.z
while(r.m()){j=r.gp()
i=s.a(j.b)
i=(i==null?B.Q:i).gac()
i=i.gD(i)
j=j.a
while(i.m()){h=i.gp()
q.j(0,new A.C(A.hD(A.b(j)),A.b(h.a)),p.a(h.b).G(0,l,k))}}},
bY(a,b){var s,r,q,p,o=B.e.ai(b,300),n=a.z.h(0,o)
if(n==null){if(a.Q.t(0,o)){s={}
s.a=s.b=s.c=null
r=a.c
q=a.y.gba()
s.c=r.a
s.b=r.c
s.a=q
a.k(new A.uK(s,a,o))}return null}p=b-o*300
s=n.a
r=s.length
if(p<r){if(!(p>=0))return A.h(s,p)
s=s[p]
r=n.b
r=new A.C(s,r.$ti.y[1].a(J.a5(r.a,p)))
s=r}else s=null
return s},
fQ(a,b,c){var s=0,r=A.v(t.H)
var $async$fQ=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:a.y.a.j(0,b,c)
s=2
return A.i(A.cJ(a),$async$fQ)
case 2:a.H()
return A.t(null,r)}})
return A.u($async$fQ,r)},
b0(a,b){return a.k(new A.uJ(b,a))},
jm(a,b){var s=0,r=A.v(t.H),q,p,o
var $async$jm=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:q=A.EF(t.f.a(b.h(0,"view")).G(0,t.N,t.z))
p=a.c.c
o=b.h(0,"region")
s=(p==null?o!=null:p!==o)||a.c.b!==B.i?2:3
break
case 2:s=4
return A.i(a.ao(new A.a7(a.c.a,B.i,A.n(b.h(0,"region")))),$async$jm)
case 4:case 3:a.y=q
s=5
return A.i(A.cJ(a),$async$jm)
case 5:a.H()
return A.t(null,r)}})
return A.u($async$jm,r)},
ex(a,b,c){var s=0,r=A.v(t.H),q,p,o,n,m,l,k,j,i,h
var $async$ex=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:s=!A.Ir(a,b)?3:4
break
case 3:p=a.c
o=t.N
n=t.z
s=5
return A.i(a.R("set_type",A.e(["store",p.a,"region",p.c,"name",b,"dtype",c,"dry",!0],o,n)),$async$ex)
case 5:m=e
p=A.az(m.h(0,"misfits"))
l=p==null?null:B.f.al(p)
if(l==null)l=0
s=l>0?6:7
break
case 6:p=A.c([],t.s)
for(k=A.G(m.h(0,"first")),k=A.ag(k,0,A.aF(3,"count",t.S),A.F(k).c),j=k.$ti,k=new A.R(k,k.gl(0),j.i("R<Q.E>")),j=j.i("Q.E");k.m();){i=k.d
if(i==null)i=j.a(i)
p.push("Zeile "+A.b(A.aS(i.h(0,"row"))+1)+": \xbb"+A.b(i.h(0,"value"))+"\xab")}h=B.b.B(p,", ")
p=l===1
k=p?"Wert passt":"Werte passen"
j=A.bL(c)
i=l>3?", \u2026":""
p=p?"Er wird":"Sie werden"
s=8
return A.i(a.b.ar(""+l+" "+k+" nicht zum Typ "+j+" ("+h+i+"). Trotzdem \xe4ndern? "+p+" leer."),$async$ex)
case 8:if(!e){a.aa("Der Typ von "+b+" bleibt, wie er war.")
s=1
break}s=9
return A.i(a.L("set_type",A.e(["region",a.c.c,"name",b,"dtype",c,"force",!0],o,n),new A.v8(b,c,l)),$async$ex)
case 9:s=1
break
case 7:case 4:s=10
return A.i(a.L("set_type",A.e(["region",a.c.c,"name",b,"dtype",c],t.N,t.z),new A.v9(b,c)),$async$ex)
case 10:case 1:return A.t(q,r)}})
return A.u($async$ex,r)},
by(a,b,c){return A.Ik(a,b,c)},
Ik(a,b,a0){var s=0,r=A.v(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e,d,c
var $async$by=A.w(function(a1,a2){if(a1===1){o.push(a2)
s=p}for(;;)switch(s){case 0:s=3
return A.i(A.ca(a),$async$by)
case 3:if(!a2){s=1
break}n=null
p=5
l=a.c
s=8
return A.i(a.R("reshape",A.e(["store",l.a,"region",l.c,"spec",b,"dry",!0],t.N,t.z)),$async$by)
case 8:n=a2
p=2
s=7
break
case 5:p=4
c=o.pop()
m=A.ae(c)
a.a7(A.b(m),!0)
s=1
break
s=7
break
case 4:s=2
break
case 7:l=[]
for(j=A.G(J.a5(n,"columns")),i=j.length,h=0;h<j.length;j.length===i||(0,A.p)(j),++h)l.push(j[h].h(0,"name"))
g=B.b.B(l,", ")
l=A.az(J.a5(n,"rows_before"))
f=l==null?null:B.f.al(l)
if(f==null)f=0
l=A.az(J.a5(n,"rows"))
e=l==null?null:B.f.al(l)
if(e==null)e=0
l=""+e+" "
if(f===e)d=l+(e===1?"Zeile":"Zeilen")+" wie bisher"
else d=l+(e===1?"Zeile":"Zeilen")+" statt "+f
s=9
return A.i(a.b.ar("So sieht die Tabelle danach aus: Spalten "+g+"; "+d+". Umformen? (R\xfcckg\xe4ngig geht danach wie immer.)"),$async$by)
case 9:if(!a2){s=1
break}s=10
return A.i(a.L("reshape",A.e(["region",a.c.c,"spec",b],t.N,t.z),new A.uI(a0)),$async$by)
case 10:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$by,r)},
I7(a,b){var s="align",r=null,q=new A.oI(a,A.n(b.h(0,"name")))
return A.c([new A.f("align.left",r,r,B.d,r,"Linksb\xfcndig",new A.oE(a,q,b),r,J.j(b.h(0,s),"left"),!1,r,r,B.c),new A.f("align.center",r,r,B.d,r,"Zentriert",new A.oF(a,q,b),r,J.j(b.h(0,s),"center"),!1,r,r,B.c),new A.f("align.right",r,r,B.d,r,"Rechtsb\xfcndig",new A.oG(a,q,b),r,J.j(b.h(0,s),"right"),!1,r,r,B.c),new A.f("align.wrap",r,r,B.d,r,"Textumbruch",new A.oH(a,q,b),r,J.j(b.h(0,"wrap"),!0),!1,r,r,B.c)],t.h)},
Il(a,b){var s=null,r=A.n(b.h(0,"name")),q=A.G(b.h(0,"rules")),p=new A.uW(a,r,q),o=new A.uY(a,p,r),n=t.h
n=A.c([new A.f("rule.bar",s,s,B.d,s,"Datenbalken",new A.uZ(a,p),s,!1,!1,s,s,B.c),new A.f("rule.scale",s,s,B.d,s,"Farbskalen",new A.v_(a,p),s,!1,!1,s,s,B.c),new A.f("rule.highlight",s,s,A.c([new A.f("rule.greater",s,s,B.d,s,"Gr\xf6\xdfer als \u2026",new A.v0(a,o),s,!1,!1,s,s,B.c),new A.f("rule.less",s,s,B.d,s,"Kleiner als \u2026",new A.v1(a,o),s,!1,!1,s,s,B.c),new A.f("rule.equal",s,s,B.d,s,"Gleich \u2026",new A.v2(a,o),s,!1,!1,s,s,B.c),new A.f("rule.duplicate",s,s,B.d,s,"Doppelte Werte",new A.v3(a,p),s,!1,!1,s,s,B.c)],n),s,"Regeln zum Hervorheben von Zellen",s,s,!1,!1,s,s,B.c),new A.f("rule.top",s,s,A.c([new A.f("rule.top10",s,s,B.d,s,"Obere 10 Elemente",new A.v4(a,p),s,!1,!1,s,s,B.c),new A.f("rule.bottom10",s,s,B.d,s,"Untere 10 Elemente",new A.v5(a,p),s,!1,!1,s,s,B.c)],n),s,"Obere/untere Regeln",s,s,!1,!1,s,s,B.c),new A.f("rule.formula",s,s,B.d,s,"Neue Regel \u2026",new A.v6(a,r,p),s,!1,!1,s,s,B.c)],n)
if(q.length!==0)n.push(new A.f("rule.clear",s,s,B.d,s,"Regeln l\xf6schen",new A.v7(a,r),s,!1,!1,s,s,B.c))
return n},
ES(a,b){var s,r,q,p=null,o=A.n(b.h(0,"name")),n=t.Y.a(b.h(0,"check")),m=n==null?p:n.G(0,t.N,t.z)
if(m==null)m=A.x(t.N,t.z)
n=new A.pa(m,a,o)
s=J.j(m.h(0,"required"),!0)
r=J.j(m.h(0,"unique"),!0)
q=m.h(0,"min")!=null||m.h(0,"max")!=null
n=A.c([new A.f("check.required",p,p,B.d,p,"Pflichtfeld",new A.p4(a,n,m),"Jede Zeile braucht einen Wert",s,!1,p,p,B.c),new A.f("check.unique",p,p,B.d,p,"Eindeutig",new A.p5(a,n,m),"Kein Wert darf zweimal vorkommen",r,!1,p,p,B.c),new A.f("check.range",p,p,B.d,p,"Bereich \u2026",new A.p6(a,o,m,n),p,q,!1,p,p,B.c),new A.f("check.among",p,p,B.d,p,"Liste \u2026",new A.p7(a,o,m,n),p,m.h(0,"among")!=null,!1,p,p,B.c),new A.f("check.when",p,p,B.d,p,"Benutzerdefiniert (Formel) \u2026",new A.p8(a,m,n),p,m.h(0,"when")!=null,!1,p,p,B.c)],t.h)
if(m.gW(m))n.push(new A.f("check.none",p,p,B.d,p,"Alle l\xf6schen",new A.p9(a,o),p,!1,!1,p,p,B.c))
return n},
Ir(a,b){var s=a.gU()
return B.b.aO(A.G(s==null?null:s.h(0,"columns")),new A.vy(b))},
vx(a){var s,r=A.c([],t.s),q=a.w
q=q==null?null:q.h(0,"layout")
s=t.Y
s.a(q)
q=s.a(q==null?null:q.h(0,a.c.c))
q=q==null?null:q.h(0,"open")
t.g.a(q)
q=J.a0(q==null?B.u:q)
while(q.m())r.push(A.b(q.gp()))
return r},
fR(a,b,c){var s=0,r=A.v(t.H),q,p,o,n,m,l
var $async$fR=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:n=A.vx(a)
m=a.c
l=A.c([],t.s)
for(q=n.length,p=0;p<n.length;n.length===q||(0,A.p)(n),++p){o=n[p]
if(o!==b)l.push(o)}if(c)l.push(b)
s=2
return A.i(a.R("layout",A.e(["store",m.a,"region",m.c,"open",l],t.N,t.z)),$async$fR)
case 2:s=3
return A.i(a.a5(),$async$fR)
case 3:return A.t(null,r)}})
return A.u($async$fR,r)},
bx(a,b,c){return a.L("patch",A.e(["region",a.c.c,"patch",b],t.N,t.z),c)},
bX(a){return A.If(a)},
If(a4){var s=0,r=A.v(t.y),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3
var $async$bX=A.w(function(a5,a6){if(a5===1){o.push(a6)
s=p}for(;;)switch(s){case 0:if(!a4.gP()){q=!0
s=1
break}g=a4.c.a
g.toString
f=B.a.Y(B.b.ga4(B.a.aB(g,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")
n=null
p=4
s=7
return A.i(a4.R("detach_preview",A.e(["store",a4.c.a],t.N,t.z)),$async$bX)
case 7:m=a6
l=A.G(J.a5(m,"kept"))
k=A.jJ(a4).b
if(J.j(k,0))e=""
else if(J.aq(l)===0){g=" "+(J.j(k,1)?"Die Formel rechnet":"Alle "+A.b(k)+" Formeln rechnen")+" danach hier weiter."
e=g}else{g=k
d=J.aq(l)
if(typeof g!=="number"){q=g.c_()
s=1
break}c=A.b(k)
b=l
b=A.ag(b,0,A.aF(3,"count",t.S),A.F(b).c)
a=b.$ti
a=new A.U(b,a.i("a(Q.E)").a(new A.uB()),a.i("U<Q.E,a>")).B(0,", ")
b=J.aq(l)>3?" und "+(J.aq(l)-3)+" weitere":""
a0=J.aq(l)===1?"beh\xe4lt ihren Wert und rechnet":"behalten ihre Werte und rechnen"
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
return A.i(a4.b.ar("Ab hier arbeiten Sie ohne "+f+" weiter: Neue Spalten und Tabellen kommen nicht mehr in diese Mappe."+A.b(n)+" Mit \xbbR\xfcckg\xe4ngig\xab nehmen Sie den Schritt zur\xfcck."),$async$bX)
case 8:if(!a6){q=!1
s=1
break}p=10
j=A.x(t.N,t.z)
J.aM(j,"store",a4.c.a)
J.kb(j,a4.ed(a4.c.a))
s=13
return A.i(a4.R("detach",j),$async$bX)
case 13:i=a6
s=14
return A.i(a4.a5(),$async$bX)
case 14:a4.aa("Die Mappe ist abgel\xf6st. "+a4.bl(i))
p=2
s=12
break
case 10:p=9
a3=o.pop()
h=A.ae(a3)
a4.a7(A.b(h),!0)
s=15
return A.i(a4.a5(),$async$bX)
case 15:s=12
break
case 9:s=2
break
case 12:q=!a4.gP()&&a4.gU()!=null
s=1
break
case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$bX,r)},
Iq(a){return new A.vw(a)},
bW(a,b){return B.b.aO(a.gae(),new A.oK(b))},
ca(a){var s=0,r=A.v(t.y),q,p
var $async$ca=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:p=A.bW(a,a.c.c)
if(p)c=p
else{s=3
break}s=4
break
case 3:s=5
return A.i(A.bX(a),$async$ca)
case 5:case 4:q=c
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$ca,r)},
ET(a){var s,r,q,p=A.c5(t.N),o=a.gU()
o=A.G(o==null?null:o.h(0,"columns"))
s=o.length
r=0
for(;r<o.length;o.length===s||(0,A.p)(o),++r)p.t(0,A.b(o[r].h(0,"name")).toLowerCase())
for(q=p.a+1;;++q){o="spalte"+q
if(!p.q(0,o))return o}},
aX(a,b,c){var s=0,r=A.v(t.y),q,p,o,n,m,l,k
var $async$aX=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:m=B.a.aw(b,"=")
l=B.a.v(m<0?b:B.a.A(b,0,m))
k=B.a.v(B.b.gC(l.split(":")))
if(k.length===0){q=!1
s=1
break}s=3
return A.i(A.ca(a),$async$aX)
case 3:if(!e){q=!1
s=1
break}p=A.x(t.N,t.z)
p.j(0,"region",a.c.c)
p.j(0,"name",k)
if(m>=0){o=B.a.v(B.a.O(b,m+1))
n=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
p.j(0,"logic",n.b.test(o)||B.a.q(o,"pl.col(")?o:A.Cd(o,a.gaf()))}else p.j(0,"dtype",B.a.q(l,":")?B.a.v(B.a.O(l,B.a.aw(l,":")+1)):"Null")
if(c!=null)p.j(0,"at",c)
s=4
return A.i(a.L("add_column",p,new A.oz(k,a)),$async$aX)
case 4:p=e!=null
if(p)a.dx=k
a.H()
q=p
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$aX,r)},
dD(a,b){var s=0,r=A.v(t.H),q,p
var $async$dD=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:s=3
return A.i(A.ca(a),$async$dD)
case 3:if(!d){s=1
break}s=4
return A.i(a.b.a0("Neue Spalte: ihr Name. Mit \xbb= Formel\xab dahinter ist sie berechnet (betrag = menge*preis); mit \xbb: Typ\xab hat sie den Typ von Anfang an (sonst den des ersten Werts).",A.ET(a)),$async$dD)
case 4:p=d
s=p!=null&&B.a.v(p).length!==0?5:6
break
case 5:s=7
return A.i(A.aX(a,p,b),$async$dD)
case 7:case 6:case 1:return A.t(q,r)}})
return A.u($async$dD,r)},
EV(a){return new A.vv(a)},
jl(a,b){var s,r,q=A.q("[^\\p{L}\\p{N}_]+",!0,!1,!0)
q=A.a8(b,q,"_")
s=A.q("^_+|_+$",!0,!1,!1)
r=A.a8(q,s,"")
q=A.q("^\\d",!0,!1,!1)
return q.b.test(r)?"T"+r:r},
c9(a,b,c){return A.Ib(a,b,c)},
Ib(a,b,c){var s=0,r=A.v(t.H),q,p,o,n,m,l,k,j
var $async$c9=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:l={}
k=t.N
j=A.c5(k)
for(q=a.gae(),p=q.length,o=0;o<q.length;q.length===p||(0,A.p)(q),++o)j.t(0,A.b(q[o].h(0,"name")).toLowerCase())
q=l.a=A.jl(a,b)
for(n=2;j.q(0,q.toLowerCase());++n,q=m){q=A.q("[^\\p{L}\\p{N}_]+",!0,!1,!0)
q=A.a8(b,q,"_")
p=A.q("^_+|_+$",!0,!1,!1)
m=A.a8(q,p,"")
q=A.q("^\\d",!0,!1,!1)
m=(q.b.test(m)?"T"+m:m)+"_"+n
l.a=m}s=4
return A.i(a.L("derive",A.e(["name",l.a,"spec",c],k,t.z),new A.tZ(l)),$async$c9)
case 4:s=e!=null?2:3
break
case 2:s=5
return A.i(a.ao(new A.a7(a.c.a,B.i,l.a)),$async$c9)
case 5:case 3:return A.t(null,r)}})
return A.u($async$c9,r)},
Id(a,b,c){var s,r,q,p,o,n="name",m=A.c([],t.t)
for(s=b.length,r=t.N,q=t.z,p=0;p<b.length;b.length===s||(0,A.p)(b),++p){o=b[p]
if(!B.b.q(c,o.h(0,n))&&B.b.q(B.H,o.h(0,"dtype")))m.push(A.e(["name",A.cj("sum",o.h(0,n)),"column",o.h(0,n),"how","sum"],r,q))}m.push(A.e(["name",A.cj("count",null),"how","count"],r,q))
return m},
uC(a){var s=0,r=A.v(t.H),q,p,o,n,m,l,k,j,i,h,g,f,e,d
var $async$uC=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:d=a.gU()
if(d==null||d.h(0,"derived")!=null||!J.j(d.h(0,"kind"),"table")||a.gbD()==="read"){s=1
break}p=a.c
o=A.b(d.h(0,"name"))
n=a.w
m=A.b(p.a)+"|"+o+"|"+A.b(n==null?null:n.h(0,"version"))
p=a.cx
if(p.V(m)){s=1
break}o=A.G(d.h(0,"columns"))
n=A.F(o)
k=n.i("y<1>")
k=A.j0(new A.y(o,n.i("A(1)").a(new A.uD()),k),4,k.i("o.E"))
n=k.a
k=new A.dA(n.gD(n),k.b,A.z(k).i("dA<1>"))
n=a.a
o=t.N
j=t.z
case 3:if(!k.m()){l=null
s=4
break}i=k.gp()
s=5
return A.i(n.$2("profile",A.e(["store",a.c.a,"region",d.h(0,"name"),"column",i.h(0,"name"),"most",1],o,j)),$async$uC)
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
case 1:return A.t(q,r)}})
return A.u($async$uC,r)},
Io(a5,a6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2=null,a3="name",a4="dtype"
if(a5.gbD()==="read"||a6.h(0,"derived")!=null||!J.j(a6.h(0,"kind"),"table"))return B.M
s=A.n(a6.h(0,a3))
r=A.G(a6.h(0,"columns"))
q=new A.vn()
p=t.s
o=A.c([],p)
for(n=r.length,m=0;m<r.length;r.length===n||(0,A.p)(r),++m){l=r[m]
if(B.b.q(B.H,l.h(0,a4))&&!q.$1(A.b(l.h(0,a3))))o.push(A.n(l.h(0,a3)))}n=A.c([],p)
for(k=r.length,m=0;m<r.length;r.length===k||(0,A.p)(r),++m){l=r[m]
if(J.j(l.h(0,a4),"Date")||B.a.E(A.b(l.h(0,a4)),"Datetime"))n.push(A.n(l.h(0,a3)))}k=a5.c
j=a5.w
i=a5.cx.h(0,A.b(k.a)+"|"+s+"|"+A.b(j==null?a2:j.h(0,"version")))
h=a5.aM("suggestions")
k=t.N
j=A.c5(k)
for(g=a5.gae(),f=g.length,m=0;m<g.length;g.length===f||(0,A.p)(g),++m)j.t(0,A.b(g[m].h(0,a3)).toLowerCase())
e=new A.vo(s,o)
d=o.length===0?"":A.cj("sum",B.b.gC(o))
c=A.cj("count",a2)
g=A.c([],t.fB)
f=i!=null
if(f&&o.length!==0)g.push(new A.cc(["sum","Summe von "+B.b.gC(o)+" je "+i,B.b.gC(o)+"_je_"+i,e.$3(i,d,A.e(["kind","bar","x",i,"y",d],k,t.z))]))
if(n.length!==0&&o.length!==0){b=t.z
g.push(new A.cc(["month","Datum erkannt: je Monat auswerten",B.b.gC(o)+"_je_Monat",e.$4(B.b.gC(n),B.b.gC(n),A.e(["kind","line","x",B.b.gC(n),"y",d],k,b),A.e([B.b.gC(n),"month"],k,b))]))}if(f)g.push(new A.cc(["count","Anzahl je "+i,"Anzahl_je_"+i,A.e(["source",s,"group",A.c([i],p),"values",A.c([A.e(["name",c,"how","count"],k,k)],t.r),"sort",A.c([A.e(["column",c,"desc",!0],k,t.K)],t.ic),"chart",A.e(["kind","bar","x",i,"y",c],k,k)],k,t.z)]))
p=t.gV
p=A.j0(new A.y(g,t.k7.a(new A.vk(h,a5,s,j)),p),3,p.i("o.E"))
a=A.S(p,A.z(p).i("o.E"))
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
B.b.u(o,A.c([new A.f(j,a2,a2,B.d,a2,a1,new A.vl(k,a5),"Eine PivotTable mit Diagramm, die den Daten folgt",!1,!0,a2,a2,B.c),new A.f(j+".no",a2,a2,B.d,a2,"\xd7",new A.vm(k,a5,s),"Diesen Vorschlag nicht mehr zeigen",!1,!1,a2,a2,B.c)],p))}return A.c([new A.O(B.j,o,a2)],p)},
I9(a,b){var s,r,q,p,o,n,m,l,k,j=t.Y,i=j.a(b.h(0,"chart")),h=i==null?null:i.G(0,t.N,t.z)
if(h!=null){i=a.CW
s=a.c
s=i!==A.b(s.a)+"|"+A.b(s.c)
i=s}else i=!0
if(i)return null
r=A.X(new A.y(B.bS,t.l4.a(new A.oU(h)),t.o8),t.c0)
if(r==null)r=B.a7
q=A.a3(h.h(0,"x"))
p=A.a3(h.h(0,"y"))
if(p==null)p=""
j=j.a(b.h(0,"every"))
o=new A.oV(j==null?null:j.h(0,q))
n=new A.oW()
if(r===B.W){j=A.c([],t.gk)
for(i=a.ch,s=i.length,m=0;m<i.length;i.length===s||(0,A.p)(i),++m)j.push(n.$1(i[m].h(0,p)))
return new A.e0(r,"Verteilung von "+p,A.LB(j))}j=q==null?"":q
i=A.c([],t.mD)
for(s=a.ch,s=A.ag(s,0,A.aF(200,"count",t.S),A.F(s).c),l=s.$ti,s=new A.R(s,s.gl(0),l.i("R<Q.E>")),l=l.i("Q.E");s.m();){k=s.d
if(k==null)k=l.a(k)
i.push(new A.ay(o.$1(k.h(0,q)),n.$1(k.h(0,p)),A.aB(k.h(0,p))))}return new A.e0(r,p+" je "+j,i)},
bH(a,b){var s=0,r=A.v(t.H)
var $async$bH=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:b.hu(0,new A.u_())
s=2
return A.i(a.L("derive",A.e(["name",a.c.c,"spec",b],t.N,t.z),new A.u0(a)),$async$bH)
case 2:return A.t(null,r)}})
return A.u($async$bH,r)},
Ip(a,b,c,d,e){var s,r,q,p,o,n,m,l=null,k="kind",j=t.Y.a(c.h(0,"chart")),i=j==null?l:j.G(0,t.N,t.z),h=e.length!==0?A.b(B.b.gC(e).h(0,"name")):l
j=A.c([],t.s)
for(s=A.G(b.h(0,"columns")),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
if(B.b.q(B.H,p.h(0,"dtype")))j.push(A.n(p.h(0,"name")))}s=i==null
if(J.j(s?l:i.h(0,k),"spread"))r=B.b.q(j,s?l:i.h(0,"y"))
else r=!1
o=r?A.n(i.h(0,"y")):A.X(j,t.N)
j=new A.vt(a,c)
r=t.h
n=A.c([],r)
if(!d.gK(d)&&h!=null){m=J.j(s?l:i.h(0,k),"bar")
B.b.u(n,A.c([new A.f("chart.bar",l,l,B.d,l,"Balken",new A.vp(j,d,h),l,m,!1,l,l,B.c),new A.f("chart.line",l,l,B.d,l,"Linie",new A.vq(j,d,h),l,J.j(s?l:i.h(0,k),"line"),!1,l,l,B.c)],r))}if(o!=null)n.push(new A.f("chart.spread",l,l,B.d,l,"Histogramm von "+o,new A.vr(j,o),l,J.j(s?l:i.h(0,k),"spread"),!1,l,l,B.c))
if(!s)B.b.u(n,A.c([B.z,new A.f("chart.none",l,l,B.d,l,"Kein Diagramm",new A.vs(j),l,!1,!1,l,l,B.c)],r))
return n},
Ic(c0,c1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1=null,b2="name",b3="table",b4="source",b5="Tabelle \u2026",b6=t.N,b7=t.z,b8=t.f.a(c1.h(0,"derived")).G(0,b6,b7),b9=A.G4(b8)
if(b9==null){b6=A.dU(b8).length
b7=b6===1?"Schritt":"Schritten"
s=A.dU(b8)
r=A.F(s)
q=t.T
r=A.c([new A.k("Abfrage aus "+(""+b6+" "+b7)+": "+new A.U(s,r.i("a(1)").a(A.KJ()),r.i("U<1,a>")).B(0," \u203a "),B.h,b1,b1)],q)
if(c0.p1!=="query")r.push(new A.f("query.open",b1,b1,B.d,b1,"Angewendete Schritte",new A.u5(c0),"Die Schritte neben den Daten: ansehen, \xe4ndern, hinzuf\xfcgen",!1,!1,b1,b1,B.c))
return A.c([new A.O(B.j,r,b1)],q)}s=A.c([],t.t)
for(r=A.G(c0.w.h(0,"tables")),q=r.length,p=0;p<r.length;r.length===q||(0,A.p)(r),++p){o=r[p]
if(!J.j(o.h(0,b2),c1.h(0,b2)))n=J.j(o.h(0,"kind"),b3)||J.j(o.h(0,"kind"),"derived")
else n=!1
if(n)s.push(o)}m=new A.uk(s)
l=new A.uo(m)
r=t.Y.a(b9.h(0,"join"))
k=r==null?b1:r.G(0,b6,b7)
r=k==null
q=r?b1:k.h(0,"on")
n=t.g
n.a(q)
q=n.a(q==null?b1:A.X(q,b7))
j=q==null?b1:J.bn(q,b6)
q=n.a(b9.h(0,"group"))
i=J.bn(q==null?B.l:q,b6)
h=A.G(b9.h(0,"values"))
q=t.P
n=A.S(m.$1(b9.h(0,b4)),q)
g=m.$1(r?b1:k.h(0,b3))
f=g.length
e=j==null
p=0
for(;p<g.length;g.length===f||(0,A.p)(g),++p){d=g[p]
c=d.h(0,b2)
if(!J.j(c,e?b1:j.$ti.y[1].a(J.a5(j.a,1)))){c=A.ec(b1,b1,b6,b7)
c.u(0,d)
c.j(0,b2,J.E_(l.$1(b9.h(0,b4)),d.h(0,b2))?A.b(d.h(0,b2))+"_"+A.b(k.h(0,b3)):d.h(0,b2))
n.push(c)}}b6=t.s
b7=A.c([],b6)
for(g=n.length,p=0;p<n.length;n.length===g||(0,A.p)(n),++p)b7.push(A.n(n[p].h(0,b2)))
b=new A.uq(c0,b9)
a=new A.u3(b7,i,b,h)
a0=new A.u4(b7,i,b,h,new A.um(i,h))
a1=new A.up(b,i,h)
a2=new A.un()
g=A.F(n)
f=g.i("A(1)")
g=g.i("y<1>")
c=A.X(new A.y(n,f.a(new A.u6()),g),q)
a3=c==null?b1:J.a5(c,b2)
q=A.X(new A.y(n,f.a(new A.u7()),g),q)
a4=q==null?b1:J.a5(q,b2)
b6=A.c([],b6)
if(a3!=null)b6.push(A.b(a3)+" > 0")
if(a4!=null)b6.push(A.b(a4)+" = \u2026")
a5=B.b.B(b6," und ")
b6=t.T
q=A.c([],b6)
if(c1.h(0,"failed")!=null)q.push(new A.O(B.j,A.c([new A.k("L\xe4sst sich nicht neu berechnen: "+A.k6(A.n(c1.h(0,"failed")))+" Sie zeigt die Zeilen von vorher.",B.p,b1,b1)],b6),b1))
if(c0.gP()){g=c0.w
g=J.j(g==null?b1:g.h(0,"pending"),!0)}else g=!1
if(g)q.push(new A.O(B.j,A.c([B.dl],b6),b1))
g=t.I
f=A.c([],g)
for(c=s.length,p=0;p<s.length;s.length===c||(0,A.p)(s),++p){o=s[p]
f.push(new A.C(A.n(o.h(0,b2)),A.n(o.h(0,b2))))}c=A.a3(b9.h(0,b4))
a6=A.c([B.cD],g)
for(a7=s.length,p=0;p<s.length;s.length===a7||(0,A.p)(s),++p){o=s[p]
if(!J.j(o.h(0,b2),b9.h(0,b4)))a6.push(new A.C(A.n(o.h(0,b2)),A.n(o.h(0,b2))))}s=A.a3(r?b1:k.h(0,b3))
if(s==null)s=""
s=A.c([B.dO,new A.bF(f,c,new A.uc(b),b5),B.ef,new A.bF(a6,s,new A.ud(b,l,b9),b5)],b6)
if(!r&&!e){r=A.c([],g)
for(f=l.$1(b9.h(0,b4)),e=f.length,p=0;p<f.length;f.length===e||(0,A.p)(f),++p){d=f[p]
r.push(new A.C(d,d))}f=j.a
e=J.ad(f)
c=j.$ti.y[1]
a6=c.a(e.h(f,0))
g=A.c([],g)
for(a7=l.$1(k.h(0,b3)),a8=a7.length,p=0;p<a7.length;a7.length===a8||(0,A.p)(a7),++p){d=a7[p]
g.push(new A.C(d,A.b(k.h(0,b3))+"."+d))}B.b.u(s,A.c([B.eb,new A.bF(r,a6,new A.ue(b,k,j),""),B.dX,new A.bF(g,c.a(e.h(f,1)),new A.uf(b,k,j),"")],b6))}r=b9.h(0,"filter_text")
if(r==null)r=b9.h(0,"filter")
r=A.b(r==null?"":r)
g=a5.length===0?"Filter: nur Zeilen, f\xfcr die gilt \u2026":"Filter, z. B. "+a5
s.push(new A.av(b1,b1,b1,!1,b1,new A.ug(b7,c0),r,new A.uh(b,b7,c0),g,"Bedingungen an die Zeilen der Quelle: Spalte, Vergleich, Wert; mehrere mit \xbbund\xab. Oder ein Polars-Ausdruck, der mit pl. beginnt.",!1,!0,!1))
q.push(new A.O(B.j,s,b1))
s=A.c([B.er],b6)
for(b7=n.length,p=0;p<n.length;n.length===b7||(0,A.p)(n),++p)s.push(new A.ui(n[p],i,h,a1,a0,a).$0())
b7=A.c([B.dB],b6)
if(i.gl(0)===0)b7.push(B.dz)
for(r=i.$ti,n=new A.R(i,i.gl(0),r.i("R<I.E>")),r=r.i("I.E");n.m();){g=n.d
if(g==null)g=r.a(g)
b7.push(new A.f(b1,b1,b1,B.d,b1,g+" \xd7",new A.uj(b,i,g),"Aus \xbbZeilen\xab nehmen",!1,!1,b1,b1,B.c))}s.push(new A.O(B.ac,b7,a))
b6=A.c([B.e4],b6)
if(h.length===0)b6.push(new A.k(i.gl(0)===0?"alle Spalten":"Zahl anhaken oder hierher ziehen",B.k,b1,b1))
for(b7=h.length,r=t.h,p=0;p<h.length;h.length===b7||(0,A.p)(h),++p){a9=h[p]
n=A.b(a2.$1(a9))
g=A.c([],r)
if(a9.h(0,"expr")==null&&!J.j(a9.h(0,"how"),"count"))for(b0=0;b0<8;++b0){f={}
e=B.Z[b0]
f.a=null
f.a=e.a
g.push(new A.f(b1,b1,b1,B.d,b1,e.b,new A.u8(f,b,h,a9),b1,J.j(a9.h(0,"how"),f.a),!1,b1,b1,B.c))}if(a9.h(0,"expr")==null&&!J.j(a9.h(0,"how"),"count"))g.push(B.z)
g.push(new A.f("remove",b1,b1,B.d,b1,"Feld entfernen",new A.u9(b,h,a9),b1,!1,!1,b1,b1,B.c))
b6.push(new A.f(b1,b1,b1,g,b1,n+" \u25be",b1,"Wie zusammengefasst wird; entfernen",!1,!1,b1,b1,B.c))}if((!i.gK(i)||h.length!==0)&&!B.b.aO(h,new A.ua()))b6.push(new A.f("add.count",b1,b1,B.d,b1,"+ Anzahl",new A.ub(a0),"Wie viele Zeilen jede Gruppe hat",!1,!1,b1,b1,B.c))
s.push(new A.O(B.ac,b6,a0))
q.push(new A.O(B.j,s,b1))
return q},
Ia(g3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0,c1,c2,c3,c4,c5,c6,c7,c8,c9,d0,d1,d2,d3,d4,d5,d6,d7,d8,d9,e0,e1,e2,e3,e4,e5,e6,e7,e8,e9=null,f0="kind",f1="name",f2="derived",f3="table",f4="chart",f5="table.banded",f6="table.totals",f7="table.filters",f8="pivot.refresh",f9="pivot.source",g0="Zeile",g1="Zeilen",g2=g3.gU()
if(g2==null)return B.bi
s=J.j(g2.h(0,f0),"cells")
r=J.j(g2.h(0,f0),"stack")
q=A.G(g2.h(0,"columns"))
p=t.N
o=t.P
n=A.x(p,o)
for(m=q.length,l=0;l<q.length;q.length===m||(0,A.p)(q),++l){k=q[l]
n.j(0,A.n(k.h(0,f1)),k)}j=A.vx(g3)
m=t.t
if(s){i=t.z
h=A.c([A.e(["name","name","dtype","String"],p,i),A.e(["name","cell","dtype","String"],p,i),A.e(["name","value","dtype",""],p,i)],m)}else{i=A.c([],m)
for(g=q.length,f=t.z,l=0;l<q.length;q.length===g||(0,A.p)(q),++l){k=q[l]
e=A.c([k],m)
if(B.b.q(j,k.h(0,f1))){d=k.h(0,"polars")
d=A.eQ(d==null?k.h(0,"dtype"):d)
if(d==null)d=B.bG
c=d.length
b=0
for(;b<d.length;d.length===c||(0,A.p)(d),++b){a=d[b]
a0=a.a
a1=a.b
a=A.x(p,f)
a.j(0,f1,A.b(k.h(0,f1))+"."+a0)
a.j(0,"dtype",A.L8(a1))
a.j(0,"polars",a1)
a.j(0,"of",k.h(0,f1))
a.j(0,"field",a0)
if(k.h(0,"logic")!=null||J.j(k.h(0,f2),!0)||k.h(0,"expr")!=null)a.j(0,f2,!0)
e.push(a)}}B.b.u(i,e)}h=i}a2=new A.tK(g3)
a3=J.j(g2.h(0,f0),f3)||r
m=t.Y
i=m.a(g2.h(0,f2))
a4=i==null?e9:i.G(0,p,t.z)
if(a4==null)a5=e9
else{i=A.G4(a4)
if(i==null){i=A.x(p,t.z)
g=A.X(A.dU(a4),o)
i.j(0,"source",g==null?e9:J.a5(g,f3))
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
b2=a3&&g3.as!=null
g=g3.at
b3=g+(b2?1:0)
g=g3.as
if(g!=null){g.b=b1+(a9?1:0)
g.a=b3
g.d=a9?1:0
g.c=b2?1:0}b4=A.b(g3.c.a)+"|"+A.b(g2.h(0,f1))
b5=!g3.aM("nototals").q(0,b4)
b6=!g3.aM("nofilters").q(0,b4)
b7=!g3.aM("nofields").q(0,b4)
b8=new A.tO(g3,b4)
g=g3.w
g=m.a(g==null?e9:g.h(0,"layout"))
g=m.a(g==null?e9:g.h(0,g2.h(0,f1)))
b9=g==null?e9:g.G(0,p,t.z)
if(b9==null)b9=B.D
g=m.a(b9.h(0,"widths"))
c0=g==null?e9:g.G(0,p,t.z)
if(c0==null)c0=B.D
g=A.az(b9.h(0,"frozen"))
c1=g==null?e9:B.f.al(g)
if(c1==null)c1=0
c2=new A.r3(g3)
c3=new A.r2()
c4=new A.tP()
c5=new A.to(r,b0)
c6=new A.tp(g3,s)
if(s)c7=B.aD
else{g=g3.k1
if(g!=null&&g.a[1]===g2.h(0,f1))g=g3.k1.a[3]
else{g=n.h(0,g3.dx)
g=A.a3(g==null?e9:g.h(0,"logic"))}f=A.c([],t.s)
for(e=q.length,l=0;l<q.length;q.length===e||(0,A.p)(q),++l){k=q[l]
if(!J.j(k.h(0,f1),g3.dx))f.push(A.n(k.h(0,f1)))}c7=A.GX(g3,g,f)}g=g3.k1
f=!1
if(g!=null)if(!s)if(g.a[1]===g2.h(0,f1)){g=g3.k2
g=g==null?e9:g.a
g=g===g3.k1.a[3]}else g=f
else g=f
else g=f
c8=g?g3.k2.b:e9
c9=new A.tJ(g3)
d0=new A.tQ(a9,g3,c3)
d1=new A.r4(b1,h,a2,j,a9,s,a8,a5,c9,g3,c6,c1,c2,a6,a7,g2,d0,c3,new A.ts(c4,g3,b1,h,q),c4,a3,r,c5)
g=t.h
f=A.c([],g)
if(a3)f.push(new A.f("add.row",e9,e9,B.d,e9,"+ Zeile",new A.qb(g3,c5),"Eine Zeile am Ende; in die leere Zeile unter der Tabelle zu tippen legt auch eine an",!1,!1,e9,e9,B.c))
if(a9){e=a6?"Eine berechnete Spalte (name = Formel) \xfcber die Zeilen der Auswertung":"Eine Spalte f\xfcr Daten oder eine berechnete; in den leeren Kopf rechts der Tabelle zu tippen legt auch eine an"
f.push(new A.f("add.column",e9,e9,B.d,e9,"+ Spalte \u2026",new A.qc(g3),e,!1,!1,e9,e9,B.c))}if(J.j(g2.h(0,f0),f3))f.push(new A.f("derive",e9,e9,B.d,e9,"PivotTable",new A.qd(g3,g2),"Fasst diese Tabelle zusammen und folgt ihr: Felder anhaken oder in \xbbZeilen\xab und \xbbWerte\xab ziehen, filtern, mit einer anderen Tabelle verbinden",!1,!1,e9,e9,B.c))
if(a3&&g3.db.a!==0)f.push(new A.f("rows.drop",e9,e9,B.d,e9,"\u2212 Zeilen ("+g3.db.a+")",new A.qo(g3),e9,!1,!1,e9,e9,B.c))
g=A.c([],g)
if(a3&&!r)g.push(new A.f("replace",e9,e9,B.d,e9,"Ersetzen \u2026",new A.qz(g3,n),"In den Daten der Tabelle suchen und ersetzen (die gew\xe4hlte Spalte, sonst alle)",!1,!1,e9,e9,B.c))
g.push(new A.f("save.view",e9,e9,B.d,e9,"Neue Ansicht \u2026",new A.qD(g3),"Filter und Sortierung unter einem Namen merken",!1,!1,e9,e9,B.c))
g.push(new A.f("table.to.excel",e9,e9,B.d,e9,"Als Excel-Datei \u2026",new A.qE(g3),"Diese Tabelle (die Zeilen der Ansicht) als Excel-Datei mit einer Excel-Tabelle",!1,!1,e9,e9,B.c))
g.push(new A.f("copy.table",e9,e9,B.d,e9,"Tabelle kopieren",new A.qF(g3,h,c4),"Die ganze Tabelle (die Zeilen der Ansicht) in die Zwischenablage, wie Excel sie einf\xfcgt",!1,!1,e9,e9,B.c))
g.push(new A.f("csv.excel",e9,e9,B.d,e9,"CSV f\xfcr Excel",new A.qG(g3),"Eine CSV-Datei, wie Excel auf Deutsch sie \xf6ffnet",!1,!1,e9,e9,B.c))
g.push(new A.f("csv",e9,e9,B.d,e9,"CSV (UTF-8)",new A.qH(g3),e9,!1,!1,e9,e9,B.c))
e=!r
if(e)g.push(new A.f("parquet",e9,e9,B.d,e9,"Parquet",new A.qI(g3),"Die Parquet-Datei mit ihrer Notiz",!1,!1,e9,e9,B.c))
B.b.u(f,g)
g=f.length
d=g3.cq
l=0
for(;l<f.length;f.length===g||(0,A.p)(f),++l){d2=f[l]
c=d2.a
if(c!=null)d.j(0,c,d2)
for(c=d2.d,a=c.length,b=0;b<c.length;c.length===a||(0,A.p)(c),++b){d3=c[b]
d4=d3.a
if(d4!=null)d.hr(d4,new A.qe(d3))}}if(a9&&!s){m=m.a(g2.h(0,"style"))
if(m==null)m=B.Q
d5=m.G(0,p,t.X)
d6=J.j(d5.h(0,"banded"),!0)
d.j(0,f5,new A.f(f5,e9,e9,B.d,e9,(d6?"\u2611":"\u2610")+" Geb\xe4nderte Zeilen",new A.qf(g3,d5,d6),"Jede zweite Zeile leicht gef\xe4rbt; so steht es auch in der Excel-Datei",d6,!1,e9,e9,B.c))}d.j(0,f6,new A.f(f6,e9,e9,B.d,e9,(b5?"\u2611":"\u2610")+" Ergebniszeile",new A.qg(b8),"Unter der Tabelle die Summe jeder Zahlenspalte",b5,!1,e9,e9,B.c))
p=!s
if(p)d.j(0,f7,new A.f(f7,e9,e9,B.d,e9,(b6?"\u2611":"\u2610")+" Schaltfl\xe4che \xbbFilter\xab",new A.qh(b8),"Im Kopf jeder Spalte ein Feld zum Filtern",b6,!1,e9,e9,B.c))
if(a3&&e&&g3.gbD()!=="read")d.j(0,"dedupe",new A.f("dedupe",e9,e9,B.d,e9,"Duplikate entfernen",new A.qi(g3,g2),"Zeilen, die genau wie eine dar\xfcber sind, fallen weg; die erste bleibt",!1,!1,e9,e9,B.c))
if(a6){d.j(0,"fields",new A.f("fields",e9,e9,B.d,e9,(b7?"\u2611":"\u2610")+" Feldliste",new A.qj(b8),"\xdcber der PivotTable: woraus sie gemacht ist, je Gruppe und Werte",b7,!1,e9,e9,B.c))
d.j(0,f8,new A.f(f8,e9,e9,B.d,e9,"Aktualisieren",new A.qk(g3,a4),"Die PivotTable aus ihrer Quelle neu rechnen",!1,!1,e9,e9,B.c))
d.j(0,f9,new A.f(f9,e9,e9,B.d,e9,"Datenquelle \xe4ndern \u2026",new A.ql(g3,g2,a5,a4),"Die Tabelle, aus der die PivotTable gemacht ist",!1,!1,e9,e9,B.c))}d7=a6?A.Ip(g3,g2,a5,a7,a8):B.d
m=d7.length
if(m!==0)d.j(0,f4,new A.f(f4,e9,e9,d7,e9,"Diagramm \u25be",e9,"Die PivotTable als Diagramm \xfcber ihren Zeilen",!1,!1,e9,e9,B.c))
d8=!p||g3.dx==null?-1:B.b.bP(h,new A.qm(g3))
if(d8>=0)for(m=d1.$2(-1,d8),g=m.length,l=0;l<m.length;m.length===g||(0,A.p)(m),++l){d2=m[l]
f=d2.a
if(f!=null)d.hr(f,new A.qn(d2))}m=A.S(A.Iv(g3),t.j9)
B.b.u(m,A.In(g3))
B.b.u(m,A.I8(g3))
g=A.n(g2.h(0,f1))
f=g2.h(0,f0)
e=B.C.h(0,f)
f=e==null?A.b(f):e
e=g2.h(0,"sheet")
if(A.b(e==null?"":e).length===0)e=""
else{e=A.b(g2.h(0,"sheet"))
d=g2.h(0,"ref")
d=A.b(d==null?"":d).length===0?"":"!"+A.b(g2.h(0,"ref"))
d=" \xb7 "+e+d
e=d}d=a6?"Ergibt sich aus anderen Tabellen und folgt ihnen; ihre Zeilen \xe4ndert man dort":e9
c=g3.y.c
a=g3.at
d4=g3.ax
d9=a===d4
e0=""+d4+" "
if(d9)a=e0+(d4===1?g0:g1)
else{d4=d4===1?g0:g1
d4=""+a+" von "+(e0+d4)
a=d4}d4=d9?B.h:B.n
d9=t.T
d4=A.c([new A.k(g,B.n,e9,e9),new A.k(f+e,B.h,d,e9),new A.av(e9,e9,e9,!1,e9,e9,c,new A.qp(g3),"Suchen \u2026",e9,!1,!1,!1),new A.k(a,d4,e9,e9)],d9)
for(g=g3.y.a,g=new A.aG(g,A.z(g).i("aG<1,2>")).gD(0);g.m();){e1=g.d
d4.push(new A.f(e9,e9,e9,B.d,e9,e1.a+": "+e1.b+" \xd7",new A.qq(g3,e1),"Diesen Filter aufheben",!1,!1,e9,e9,B.c))}e2=A.Ih(g3,h)
if(typeof e2=="string")d4.push(new A.k(e2,B.h,"Die gew\xe4hlten Zellen",e9))
m.push(new A.O(B.j,d4,e9))
if(a6&&b7)B.b.u(m,A.Ic(g3,g2))
else if(i)B.b.u(m,A.Io(g3,g2))
i=i?e9:A.I9(g3,a5)
if(i!=null)m.push(i)
B.b.u(m,A.Ie(g3,n,c7))
e3=g3.dy
i=t.fe
e4=e9
g=!1
if(i.b(e3)){e5=e3.a
e4=e3.b
g=e4===g3.dx&&p}else e5=e9
if(g){g=A.bY(g3,e5)
g=g==null?e9:g.a.h(0,e4)
f=n.h(0,e4)
e6=A.G8(g,c4.$1(f==null?B.D:f))
if(i.b(e6)){e7=t.a.a(e6.a)
e8=t.bO.a(e6.b)
if(typeof e5!=="number")return e5.cK()
i=e8.length
g=i===1?g0:g1
g=A.c([new A.k(A.b(e4)+", Zeile "+(e5+1)+": "+(""+i+" "+g),B.n,e9,e9)],d9)
if(e8.length>50)g.push(B.dT)
if(g3.p1!=="inspect")g.push(new A.f("inspect.open",e9,e9,B.d,e9,"Bearbeiten \u2026",A.IV(g3),"Die Zeilen dieser Zelle neben den Daten \xe4ndern",!1,!1,e9,e9,B.c))
i=A.c([],t.G)
for(f=A.ag(e8,0,A.aF(50,"count",t.S),A.F(e8).c),e=f.$ti,f=new A.R(f,f.gl(0),e.i("R<Q.E>")),e=e.i("Q.E");f.m();){d=f.d
if(d==null)d=e.a(d)
c=A.c([],d9)
for(d=J.a0(d);d.m();)c.push(new A.k(d.gp(),B.c,e9,e9))
i.push(new A.aU(c,!1))}B.b.u(m,A.c([new A.O(B.j,g,e9),new A.bc(e7,i,!1)],d9))}}i=g3.to
if(i>0&&p){g=i===1?"Zeile verst\xf6\xdft":"Zeilen versto\xdfen"
f=g3.y.d
e=f?"Alle Zeilen zeigen":"Nur diese Zeilen zeigen"
m.push(new A.O(B.j,A.c([new A.k(""+i+" "+g+" gegen eine Regel einer Spalte (rot umrandet).",B.p,e9,e9),new A.f("only.broken",e9,e9,B.d,e9,e,new A.qr(g3),e9,f,!1,e9,e9,B.c)],d9),e9))}if(g3.p4&&p)B.b.u(m,new A.qJ(a9,s,r,g2,q,d0,g3,c4).$0())
else{p=A.c([],t.iT)
for(o=A.aO(h,0,o),i=J.a0(o.a),g=o.b,o=new A.a4(i,g,A.z(o).i("a4<1>"));o.m();){f={}
e=o.c
e=e>=0?new A.C(g+e,i.gp()):A.W(A.af())
f.a=f.b=null
f.b=e.a
f.a=e.b
p.push(new A.qs(f,s,a2,g3,c4,a7,a8,a5,c9,c7,c6,a9,d0,c0,c2,b6).$0())}if(a9){o=!g3.gP()||A.bW(g3,g3.c.c)?"":". Danach arbeiten Sie ohne die Mappe weiter (es wird vorher gefragt)."
p.push(A.Ec("",!1,e9,!0,B.A,e9,"",e9,new A.qt(g3),e9,new A.qu(),e9,"Neue Spalte: ihren Namen hier eintippen (mit \xbb= Formel\xab dahinter eine berechnete), oder einen Wert in eine ihrer Zellen"+o,"",B.d,e9))}o=g3.as
i=c1<b1?c1:0
g=o==null
f=!g
e=!f||!a3||r?e9:new A.qv(g3,b1,h)
g=g?e9:new A.qw(g3,b1,h,c4)
f=!f||!a3||r?e9:new A.qx(g3,b1,h)
d=A.c([],t.bZ)
for(c=h.length,l=0;l<h.length;h.length===c||(0,A.p)(h),++l)d.push(new A.qy(b5,g3,h[l]).$0())
if(a9)d.push(B.a6)
m.push(A.CT(new A.pX(b1,g3,h,a3,c3,r,c6,c5,new A.r1(c4),s,n,g2,c4,c8,a5),p,g,new A.qA(g3),e,d,b2,i,new A.qB(g3,a3),d1,e9,o,f,b3,new A.qC(g3)))}return m},
ew(a,b,c){return A.Ij(a,b,c)},
Ij(a,b,c){var s=0,r=A.v(t.H),q,p,o
var $async$ew=A.w(function(d,e){if(d===1)return A.r(e,r)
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
return A.i(A.ca(a),$async$ew)
case 7:e=!e
case 6:case 4:if(e){s=1
break}if(a.dx===b)a.dx=c
s=8
return A.i(a.L("rename_column",A.e(["region",a.c.c,"name",b,"to",c],t.N,t.z),new A.uH(p,b)),$async$ew)
case 8:case 1:return A.t(q,r)}})
return A.u($async$ew,r)},
dE(a,b,c){var s=0,r=A.v(t.H),q
var $async$dE=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:s=3
return A.i(A.ca(a),$async$dE)
case 3:if(!e){s=1
break}s=4
return A.i(a.L("move_column",A.e(["region",a.c.c,"name",b,"at",c],t.N,t.z),new A.uE(b)),$async$dE)
case 4:case 1:return A.t(q,r)}})
return A.u($async$dE,r)},
Ih(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g=null,f=a.as
if(f!=null){s=f.x
s=s==null||s.N(0,f.w)}else s=!0
if(s)return g
s=f.gcC().a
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
if(!(j==null)){j=A.cU(j.a,B.e.an(l,300),n)
if(!(j==null)){if(!(k>=0&&k<b.length))return A.h(b,k)
j=J.a5(j,b[k].h(0,"name"))
i=j}}if(typeof i=="number")s.push(i);++k}}if(s.length===0)return g
h=B.b.aU(s,0,new A.uF(),t.n)
return"Summe "+A.aB(h)+" \xb7 Mittel "+A.aB(h/s.length)+" \xb7 Anzahl "+s.length},
In(a){var s,r,q,p,o,n,m,l=null,k=a.w,j=A.G(k==null?l:k.h(0,"newer"))
k=a.w
k=k==null?l:k.h(0,"outside")
t.Y.a(k)
s=new A.vi()
r=t.T
q=A.c([],r)
for(p=j.length,o=0;o<j.length;j.length===p||(0,A.p)(j),++o){n=j[o]
q.push(new A.O(B.j,A.c([new A.k(A.b(n.h(0,"file"))+" wurde ge\xe4ndert",B.p,"Die Datei, aus der die Daten kommen, ist neuer als die Daten hier",l),new A.f("refresh.newer",l,l,B.d,l,"Daten aktualisieren \u2026",new A.vf(a,n),l,!1,!1,l,l,B.c)],r),l))}if(k!=null){p=A.c([],t.s)
for(m=J.a0(t.j.a(k.h(0,"files")));m.m();)p.push("\xbb"+A.b(s.$1(m.gp()))+"\xab")
r=A.c([new A.k("Au\xdferhalb der App ge\xe4ndert: "+B.b.B(p,", "),B.p,"Ein anderes Programm hat diese Daten geschrieben",l),new A.f("keep.outside",l,l,B.d,l,"\xc4nderung behalten",new A.vg(a),l,!1,!1,l,l,B.c)],r)
if(J.j(k.h(0,"discard"),!0))r.push(new A.f("discard.outside",l,l,B.d,l,"\xc4nderung verwerfen",new A.vh(a),l,!1,!1,l,l,B.c))
else r.push(B.eA)
q.push(new A.O(B.j,r,l))}return q},
Ii(a){var s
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
I8(b1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=null,b0="name"
if(!b1.gP()||b1.aM("closed").q(0,b1.c.a))return B.M
s=A.jJ(b1)
r=b1.c.a
r.toString
q=B.a.Y(B.b.ga4(B.a.aB(r,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")
for(r=A.G(b1.w.h(0,"tables")),p=r.length,o=a9,n=0;n<r.length;r.length===p||(0,A.p)(r),++n){m=r[n]
for(l=A.G(m.h(0,"columns")),k=l.length,j=0;j<l.length;l.length===k||(0,A.p)(l),++j){i=l[j]
if(o==null&&i.h(0,"logic")!=null&&J.j(i.h(0,"state"),"kept"))o=new A.C(A.n(m.h(0,b0)),i)}}h=t.Q.a(b1.w.h(0,"arrival"))
r=h==null
p=A.az(r?a9:h.h(0,"same"))
g=p==null?a9:B.f.al(p)
if(g==null)g=0
p=A.az(r?a9:h.h(0,"different"))
f=p==null?a9:B.f.al(p)
if(f==null)f=0
p=t.P
e=A.X(A.G(r?a9:h.h(0,"first_different")),p)
if(r)d="Noch nicht mit Excel verglichen."
else if(f===0){if(g===0)l="Keine Formel zum Vergleichen."
else l=(g===1?"Der berechnete Wert stimmt":"Alle "+A.b1(g)+" berechneten Werte stimmen")+" mit Excel \xfcberein."
d=l}else{l=(f===1?"Ein Wert weicht":A.b1(f)+" Werte weichen")+" von Excel ab."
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
l.push(""+b+" "+k)}if(J.j(r?a9:h.h(0,"macros"),!0))l.push("Makros")
if(a>0){k=a===1?"Abfrage":"Abfragen"
l.push(""+a+" "+k)}a0=A.G(r?a9:h.h(0,"functions"))
a1=B.b.aU(a0,0,new A.oO(),t.S)
k=A.c5(t.N)
for(a2=a0.length,n=0;n<a0.length;a0.length===a2||(0,A.p)(a0),++n){a3=A.b(a0[n].h(0,"why"))
a3=A.k7(a3,"function ","",0)
a4=A.q("^_XLFN\\.(_XLWS\\.)?",!0,!1,!1)
k.t(0,A.a8(a3,a4,""))}a5=k.B(0,", ")
k=f>0?B.p:B.c
a2=A.G(b1.w.h(0,"tables")).length
a3=a2===1?"Tabelle":"Tabellen"
a4=A.DI(s.a,s.b,"")
if(r)a6=""
else{a6=A.az(h.h(0,"not_compared"))
a6=" ("+A.b1(a6==null?0:a6)+" ohne gespeicherten Wert oder nicht gerechnet)"}a7=t.T
a6=A.c([new A.k("Aus "+q+":",B.n,a9,a9),new A.k(d,k,""+a2+" "+a3+". "+a4+" Verglichen werden die Werte, die Excel in der Datei gespeichert hat, mit denen, die hier gerechnet werden"+a6+".",a9)],a7)
if(e!=null)a6.push(new A.f("show.off",a9,a9,B.d,a9,"zeigen",new A.oP(b1,e),"Zur ersten Zelle, die abweicht",!1,!0,a9,a9,B.c))
if(l.length!==0)a6.push(new A.k("Die Mappe enth\xe4lt "+B.b.B(l,", ")+": Sie bleiben in der Mappe und kommen beim Speichern als Excel-Datei wieder mit.",B.h,a9,a9))
l=A.G(r?a9:h.h(0,"pivot_tables"))
k=l.length
a2=t.f
n=0
for(;n<l.length;l.length===k||(0,A.p)(l),++n){a8=l[n]
if(a2.b(a8.h(0,"spec"))){r=A.b(a8.h(0,b0))
a6.push(new A.f("pivot."+A.b(a8.h(0,b0)),a9,a9,B.d,a9,"PivotTable \u203a"+r+"\u2039 hier \xf6ffnen",new A.oQ(b1,a8),"Eine Auswertung von \xbb"+A.b(a8.h(0,"table"))+"\xab mit denselben Zeilen und Werten. Sie folgt den Daten; die Pivot-Tabelle bleibt in der Mappe.",!1,!0,a9,a9,B.c))}else a6.push(new A.k("Pivot \u203a"+A.b(a8.h(0,b0))+"\u2039 bleibt in der Mappe: "+A.Ii(A.b(a8.h(0,"why")))+".",B.h,a9,a9))}if(a1>0){r=a1===1?"Zelle benutzt":"Zellen benutzen"
a6.push(new A.k(""+a1+" "+r+" Funktionen, die hier nicht gerechnet werden ("+a5+"): Ihre Werte bleiben, wie Excel sie gespeichert hat.",B.h,a9,a9))}r={}
r.a=r.b=null
if(t.fe.b(o)){r.b=o.a
r.a=p.a(o.b)
a6.push(new A.f("show",a9,a9,B.d,a9,"zeigen",new A.oR(r,b1),"Zur ersten Formel, die \xfcber die Excel-Mappe rechnet, mit dem Grund",!1,!0,a9,a9,B.c))}a6.push(B.L)
a6.push(new A.f("detach",a9,a9,B.d,a9,"Ohne Mappe weiter \u2026",new A.oS(b1),"Sagt zuerst, was aus den Formeln wird. Danach sind die Daten mit ihren Formeln das Dokument.",!1,!1,a9,a9,B.c))
a6.push(new A.f("close",a9,a9,B.d,a9,"\xd7",new A.oT(b1),"Diese Zeile schlie\xdfen",!1,!1,a9,a9,B.c))
return A.c([new A.O(B.j,a6,a9)],a7)},
Ie(a5,a6,a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=null,a0="logic",a1="^\\s*=?\\s*\\(?pl\\.",a2="held_rows",a3=a5.dx,a4=a6.h(0,a3)
if(a3==null||a4==null)return B.bN
s=A.a3(a4.h(0,a0))
r=t.g.a(a4.h(0,"reads"))
if(r==null)r=B.l
q=a5.fr
p=a5.id
if(p!=null){o=p.a
o=o[0]===a5.c.c&&o[1]===a3}else o=!1
p=o?p:a
o=s!=null
if(o){n=A.q(a1,!0,!1,!1)
m="= "+(n.b.test(s)||B.a.q(s,"pl.col(")?s:A.bf(s,a5.gaf(),!0,!0))}else m=""
n=a5.k1
if(n!=null){n=n.a
l=n[1]===a5.c.c&&n[2]===a3}else l=!1
n=p==null
k=n?a:p.a[2]
if(k==null)k=m
j=a5.k3
i=l?new A.uv(a5,m):a
h=!(!a5.gP()||A.bW(a5,a5.c.c))?"keine Formel (Daten) \u2013 eine Formel eintragen, z. B. = [@qty]*[@price]":'Daten \u2013 eine Formel eintragen, z. B. = menge*preis, = SUMMEWENN(Andere[schl\xfcssel]; schl\xfcssel; Andere[wert]) oder ein Polars-Ausdruck: pl.col("menge").cum_sum()'
g=t.T
h=A.c([new A.k(a3,B.n,a,a),new A.av(new A.uw(a5,a3,m),j,i,!1,a,new A.ux(a5),k,new A.uy(a5,a3),h,a,!0,!0,!0)],g)
if(l)B.b.u(h,A.GV(a5,m))
else{k=A.c([],g)
if(J.j(a4.h(0,"state"),"kept")){if(!a5.gP()||A.bW(a5,a5.c.c))j="nicht berechnet"
else{j=a5.w
j=J.j(j==null?a:j.h(0,"pending"),!0)?"wartet auf die Mappe":"rechnet \xfcber die Excel-Mappe"}if(!(!a5.gP()||A.bW(a5,a5.c.c))){i=a5.w
i=J.j(i==null?a:i.h(0,"pending"),!0)}else i=!0
i=i?B.P:B.h
k.push(new A.k(j,i,A.cg(a4.h(0,"why")),a))}else if(o&&a4.h(0,a2)!=null){j=A.J(a4.h(0,a2))
if(!a5.gP()||A.bW(a5,a5.c.c))j=(j===1?"1 Zeile":""+j+" Zeilen")+" nicht berechnet"
else j=(j===1?"1 Zeile rechnet":""+j+" Zeilen rechnen")+" \xfcber die Excel-Mappe"
k.push(new A.k(j,B.P,A.cg(a4.h(0,"held_why")),a))}else if(o)k.push(B.aQ)
if(o&&a5.gP())k.push(new A.f("as.polars",a,a,B.d,a,"als Polars",new A.uz(a5),"Zeigt unter der Formel, wie Polars sie schreibt (so steht sie im Programm)",a5.cp,!1,a,a,B.c))
f=a4.h(0,"expr")
e={}
e.a=null
j=!1
if(typeof f=="string"){e.a=f
j=!a5.gP()||A.bW(a5,a5.c.c)}if(j)k.push(new A.f("as.excel",a,a,B.d,a,"Als Excel-Formel",new A.uA(e,a5,a3),"Den Ausdruck von Polars als Formel von Excel schreiben, wo Excel eine daf\xfcr hat",!1,!1,a,a,B.c))
j=J.ad(r)
if(j.gW(r)){i=A.c([B.dQ],g)
for(j=j.gD(r);j.m();){d=j.gp()
i.push(A.EU(a5,A.b(d),a7.h(0,A.b(d))))}k.push(new A.O(B.y,i,a))}if(q!=null){if(q.h(0,a0)!=null){j=q.h(0,a0)
i=A.b(j)
c=A.q(a1,!0,!1,!1)
j="diese Zeile: = "+(c.b.test(i)||B.a.q(i,"pl.col(")?A.b(j):A.bf(A.b(j),a5.gaf(),!0,!0))}else j="diese Zeile: fester Wert"
k.push(new A.k(j,B.h,a,a))}B.b.u(h,k)}k=A.c([new A.O(B.Y,h,a)],g)
j=!l
if(j&&!n)k.push(new A.O(B.j,A.c([new A.k("Nicht \xfcbernommen: "+p.a[3],B.p,a,a)],g),a))
if(j&&a5.cp&&o&&a5.gP()){o=a5.ev
b=o==null?a:o.h(0,A.b(a5.c.c)+"/"+a3)
A:{if(b==null){o=B.cj
break A}o=J.j(b.h(0,"how"),"rest")
if(o){o=new A.O(B.j,A.c([new A.k("Noch nicht in Polars: "+A.cg(b.h(0,"reason")),B.p,a,a)],g),a)
break A}o=new A.k(A.b(b.h(0,"code")),B.a4,a,a)
break A}k.push(o)}return k},
jk(a){return A.Ig(a)},
Ig(a){var s=0,r=A.v(t.H),q=1,p=[],o,n,m,l,k,j,i,h,g,f
var $async$jk=A.w(function(b,c){if(b===1){p.push(c)
s=q}for(;;)switch(s){case 0:q=3
l=t.N
o=A.x(l,t.P)
g=A
f=J
s=6
return A.i(a.R("polars",A.e(["store",a.c.a],l,t.z)),$async$jk)
case 6:l=g.G(f.a5(c,"items")),k=l.length,j=0
case 7:if(!(j<l.length)){s=9
break}n=l[j]
J.aM(o,A.b(J.a5(n,"region"))+"/"+A.b(J.a5(n,"name")),n)
case 8:l.length===k||(0,A.p)(l),++j
s=7
break
case 9:a.shp(o)
q=1
s=5
break
case 3:q=2
h=p.pop()
m=A.ae(h)
a.shp(B.c_)
a.a7(A.b(m),!0)
s=5
break
case 2:s=1
break
case 5:return A.t(null,r)
case 1:return A.r(p.at(-1),r)}})
return A.u($async$jk,r)},
bZ(a,b,c,d){return A.Im(a,b,c,d)},
Im(a,b,c,d){var s=0,r=A.v(t.H),q=1,p=[],o,n,m,l,k,j,i,h
var $async$bZ=A.w(function(e,f){if(e===1){p.push(f)
s=q}for(;;)switch(s){case 0:k=B.a.v(B.a.Y(B.a.v(d),A.q("^=",!0,!1,!1),""))
j=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
i=j.b.test(k)||B.a.q(k,"pl.col(")?k:A.Cd(k,a.gaf())
q=3
o=A.x(t.N,t.z)
J.aM(o,"store",a.c.a)
J.kb(o,a.ed(a.c.a))
J.aM(o,"region",b)
J.aM(o,"name",c)
if(J.aq(i)!==0)J.aM(o,"logic",i)
s=6
return A.i(a.R("set_logic",o),$async$bZ)
case 6:n=f
a.id=null
a.aa(a.bl(n))
q=1
s=5
break
case 3:q=2
h=p.pop()
m=A.ae(h)
a.id=new A.hf([b,c,d,A.b(m)])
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
return A.i(a.a5(),$async$bZ)
case 7:return A.t(null,r)
case 1:return A.r(p.at(-1),r)}})
return A.u($async$bZ,r)},
EU(a,b,c){var s,r,q,p=A.q("^(.+?)(\\.|\\[)",!0,!1,!1).X(b)
if(p==null)s=null
else{p=p.b
if(1>=p.length)return A.h(p,1)
s=p[1]}p=a.gae()
r=A.F(p)
q=A.X(new A.y(p,r.i("A(1)").a(new A.uG(s)),r.i("y<1>")),t.P)
if(q==null)p=new A.k(b,B.af,null,c)
else{p=a.c
p=a.jf(b,new A.a7(p.a,p.b,A.n(q.h(0,"name"))),B.af)}return p},
Iu(a){return a.k(new A.w1(a))},
EY(a){return new A.w5(a)},
Iw(a){return new A.w3(a)},
jy(a){return!a.gP()||a.aM("confirmed").q(0,a.c.a)},
EZ(a){return B.b.aO(a.gae(),new A.w6())},
F_(a){var s,r=null,q=A.c([new A.f("start",r,r,B.d,r,"Alle Dateien",new A.w9(a),"Alle Mappen und Datens\xe4tze des Ordners; hier kommt Neues dazu",!1,!1,r,r,B.c)],t.h)
if(a.w!=null)s=a.c.b===B.i||a.gP()
else s=!1
if(s){s=a.gP()?"Die Mappe in ihrer urspr\xfcnglichen Form mit den Daten von jetzt (Strg/\u2318 S)":"Jede Tabelle ein Blatt mit einer Excel-Tabelle, Formeln, wo Excel sie haben kann"
q.push(new A.f("to.excel",r,r,B.d,r,"Speichern unter \u2026",new A.wa(a),s,!1,!1,r,r,B.c))}if(a.gP())q.push(new A.f("detach",r,r,B.d,r,"Ohne Mappe weiter \u2026",new A.wb(a),"Die Daten mit ihren Formeln sind von da an das Dokument: Tabellen und Spalten lassen sich anlegen, umbenennen und l\xf6schen. Die Mappe wird nicht mehr gebraucht.",!1,!1,r,r,B.c))
return q},
vS(a){var s=0,r=A.v(t.H),q,p,o,n
var $async$vS=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:n=a.c.a
n.toString
a.bd("confirmed",n,!0)
a.e=!1
n=a.gae()
q=A.F(n)
q=new A.y(n,q.i("A(1)").a(new A.vT()),q.i("y<1>")).gl(0)
n=q===1?"Tabelle":"Tabellen"
a.aa(""+q+" "+n+" \xfcbernommen: Sie sind jetzt Ihre Datenbank. Als N\xe4chstes: auswerten (Einf\xfcgen \u203a PivotTable).")
n=a.gae()
q=A.F(n)
p=t.P
o=A.X(new A.y(n,q.i("A(1)").a(new A.vU()),q.i("y<1>")),p)
if(o==null)o=A.X(a.gae(),p)
n=a.c
s=2
return A.i(a.ao(new A.a7(n.a,B.i,A.a3(o==null?null:o.h(0,"name")))),$async$vS)
case 2:return A.t(null,r)}})
return A.u($async$vS,r)},
Ix(a){return new A.w4(a)},
Is(a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=null,a0="PivotTable",a1="name",a2="derived",a3=a7.gae(),a4=A.F(a3),a5=a4.i("y<1>"),a6=A.S(new A.y(a3,a4.i("A(1)").a(new A.vV()),a5),a5.i("o.E"))
a3=a7.gae()
a4=A.F(a3)
a5=a4.i("y<1>")
s=A.S(new A.y(a3,a4.i("A(1)").a(new A.vW()),a5),a5.i("o.E"))
a3=a7.w
a3=a3==null?a:a3.h(0,"folder")
r=A.b(a3==null?"":a3)
a3=a6.length
a4=a3===1?"Tabelle":"Tabellen"
a5=s.length
if(a5===0)a5=""
else{q=a5===1?a0:"PivotTables"
q=" und "+(""+a5+" "+q)
a5=q}q=r.length===0
p=q?"":" "+r
o=t.T
p=A.c([B.en,new A.k(""+a3+" "+a4+a5+", jede als Datei im Ordner"+p+". Andere Programme lesen sie dort (Python, DuckDB, Power BI: Sie finden die Tabellen in catalog.json, f\xfcr DuckDB in connect.sql).",B.c,a,a)],o)
if(a7.gP()&&!A.jy(a7))B.b.u(p,A.c([B.eD,new A.O(B.j,A.c([new A.f("confirm.all",a,a,B.d,a,"Alle \xfcbernehmen",new A.vX(a7),"Die erkannten Tabellen als Ihre Datenbank \xfcbernehmen",!1,!1,a,a,B.c),B.dj],o),a)],o))
a3=A.c([],t.G)
for(a4=a7.gae(),a5=a4.length,n=a7.cy,m=t.f,l=t.N,k=t.z,j=t.P,i=0;i<a4.length;a4.length===a5||(0,A.p)(a4),++i){h=a4[i]
g=a7.fT(A.b(h.h(0,a1)),new A.a7(a7.c.a,B.i,A.b(h.h(0,a1))),"Die Tabelle zeigen")
if(h.h(0,a2)!=null)f=a0
else{f=h.h(0,"kind")
e=B.C.h(0,f)
f=e==null?A.b(f):e}e=a7.c
d=a7.w
e=n.h(0,A.b(e.a)+"|"+A.b(d==null?a:d.h(0,"version"))+"|"+A.b(h.h(0,a1)))
e=A.b(e==null?"":e)
d=A.G(h.h(0,"columns")).length
if(h.h(0,a2)!=null){c=A.X(A.dU(m.a(h.h(0,a2)).G(0,l,k)),j)
c="aus "+A.b(c==null?a:J.a5(c,"table"))}else{c=h.h(0,"sheet")
c=A.b(c==null?"":c)
b=h.h(0,"ref")
c+=A.b(b==null?"":b).length===0?"":"!"+A.b(h.h(0,"ref"))}c=A.c([g,new A.k(f,B.h,a,a),new A.k(e,B.c,a,a),new A.k(""+d,B.c,a,a),new A.k(c,B.h,a,a)],o)
g=a7.w
f=!1
if(J.j(g==null?a:g.h(0,"workbook"),!0))if(J.j(h.h(0,"kind"),"table")){g=h.h(0,"ref")
g=A.b(g==null?"":g).length!==0}else g=f
else g=f
if(g)c.push(new A.f("table.change",a,a,B.d,a,"\xc4ndern \u2026",new A.vY(a7,h),"Wo die Daten dieser Tabelle stehen, anders angeben",!1,!1,a,a,B.c))
else c.push(B.G)
a3.push(new A.aU(c,!1))}p.push(new A.bc(B.bm,a3,!1))
if(!q)p.push(new A.f("show.folder",a,a,B.d,a,"Ordner zeigen",new A.vZ(a7,r),"Der Ordner mit den Dateien der Tabellen",!1,!1,a,a,B.c))
return p},
It(a){var s,r,q,p,o,n,m,l=null,k=A.x(t.u,t.q)
for(s=A.F_(a),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
k.j(0,p.a,p)}s=t.T
r=A.c([new A.f("file.back",l,l,B.d,l,"\u2190 Zur\xfcck",A.Iw(a),"Zur\xfcck zu den Daten",!1,!1,l,l,B.c)],s)
if(a.w!=null){o=A.c([B.dC],s)
B.b.u(o,A.Is(a))
if(a.gP()){n=a.c.a
n.toString
n=A.c([B.dn,new A.k("Die Daten kommen aus "+B.a.Y(B.b.ga4(B.a.aB(n,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")+". Die Datei selbst bleibt, wie sie war; ihre Formeln rechnen hier mit.",B.c,l,l)],s)
m=k.h(0,"detach")
if(m!=null)n.push(m)
B.b.u(o,n)}o.push(B.dU)
o.push(B.eB)
o.push(new A.f("file.history",l,l,B.d,l,"Versionsverlauf",new A.w_(a),"Die \xc4nderungen bisher, neben den Daten",!1,!1,l,l,B.c))
o.push(B.dR)
n=k.h(0,"to.excel")
if(n!=null)o.push(n)
B.b.u(r,o)}r.push(B.ee)
k=k.h(0,"start")
if(k!=null)r.push(k)
r.push(B.df)
r.push(B.et)
if(a.gP())r.push(new A.f("file.program",l,l,B.d,l,"Programm",new A.w0(a),"Die Formeln als Python-Projekt auf Polars",!1,!1,l,l,B.c))
return A.c([new A.O(B.x,r,l)],s)},
Iv(a){var s,r,q,p,o=null,n=!0
if(a.w!=null)if(a.gbD()!=="read")if(!a.aM("steps").q(0,a.c.a))n=A.jy(a)&&A.EZ(a)
if(n)return B.M
s=a.cq.h(0,"derive")
n=a.gP()?"Mappe ge\xf6ffnet":"Daten da"
r=t.T
n=A.c([B.dI,new A.k("\u2460 "+n+" \u2713",B.h,o,o)],r)
if(A.jy(a))n.push(B.dD)
else n.push(new A.f("step.confirm",o,o,B.d,o,"\u2461 Tabellen best\xe4tigen",A.EY(a),"Sehen, welche Tabellen erkannt wurden, und sie \xfcbernehmen",!1,!1,o,o,B.c))
if(A.EZ(a))n.push(B.dg)
else{if(!A.jy(a))q=o
else q=s==null?o:s.r
if(!A.jy(a))p="Zuerst die Tabellen \xfcbernehmen"
else p=s==null?"Zuerst eine Tabelle mit Daten zeigen":"Eine PivotTable aus dieser Tabelle: zusammengefasst je Wert einer Spalte"
n.push(new A.f("step.pivot",o,o,B.d,o,"\u2462 PivotTable einf\xfcgen",q,p,!1,!1,o,o,B.c))}n.push(B.L)
n.push(new A.f("steps.close",o,o,B.d,o,"\xd7",new A.w2(a),"Diese Zeile nicht mehr zeigen",!1,!1,o,o,B.c))
return A.c([new A.O(B.j,n,o)],r)},
jB(a){var s=0,r=A.v(t.H),q,p,o,n,m,l
var $async$jB=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:m=a.w
m=m==null?null:m.h(0,"undo")
t.g.a(m)
p=m==null?B.l:m
m=a.w
m=A.X(A.G(m==null?null:m.h(0,"steps")),t.P)
m=m==null?null:J.a5(m,"by")
o=A.b(m==null?"":m)
m=J.ad(p)
if(m.gK(p)){s=1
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
return A.i(a.b.ar("Das nimmt die \xc4nderung von "+o+" zur\xfcck: "+A.bp(m.gC(p))+". Zur\xfccknehmen?"),$async$jB)
case 9:c=!c
case 8:case 6:case 4:if(c){s=1
break}s=10
return A.i(a.L("undo",A.x(t.N,t.z),new A.xG()),$async$jB)
case 10:case 1:return A.t(q,r)}})
return A.u($async$jB,r)},
IM(a){return new A.xJ(a)},
IA(a){var s=null
return new A.f("legend",s,s,B.d,s,"?",new A.wn(a),"Was die Zeichen und Farben bedeuten",a.p1==="legend",!1,s,s,B.c)},
Iy(a){var s,r,q,p,o,n,m,l,k,j=null,i="\\.store$",h=a.r,g=A.G(h==null?j:h.h(0,"stores"))
h=a.w
h=h==null?j:h.h(0,"undo")
s=t.g
s.a(h)
r=h==null?B.l:h
h=a.w
q=s.a(h==null?j:h.h(0,"redo"))
if(q==null)q=B.l
h=a.c.a
p=h==null?j:B.a.Y(B.b.ga4(B.a.aB(h,A.q("[/\\\\]",!0,!1,!1))),A.q(i,!0,!1,!1),"")
h=A.c([],t.I)
for(s=g.length,o=0;o<g.length;g.length===s||(0,A.p)(g),++o){n=g[o]
m=A.n(n.h(0,"name"))
l=A.n(n.h(0,"name"))
k=A.q(i,!0,!1,!1)
l=A.k7(l,k,"",0)
h.push(new A.C(m,l+(J.j(n.h(0,"workbook"),!0)?"":" (nur Daten)")))}if(a.c.a!=null&&!B.b.aO(g,new A.wg(a))){s=a.c.a
s.toString
p.toString
h.push(new A.C(s,p))}h=A.c([B.dK,new A.bF(h,a.c.a,new A.wh(a),"Daten \u2026"),A.GQ(a)],t.T)
if(a.w!=null){s=a.c.b
s=s===B.B||s===B.F}else s=!1
if(s)h.push(new A.k(a.c.b===B.B?"Formeln im \xdcberblick":"Als Python-Programm auf Polars",B.n,j,j))
h.push(B.L)
if(a.w!=null&&a.y2.length!==0)h.push(new A.k("Auch hier: "+B.b.B(a.y2,", "),B.h,"Sieht sich diese Daten gerade auch an; was sie \xe4ndern, erscheint hier",j))
if(a.w!=null){s=a.gP()?" Die Datei "+A.b(p)+" bleibt, wie sie war.":""
m=a.bN
m=m==null?"":" Als Excel-Datei gespeichert: "+m.a+", "+A.ks(B.e.ai(m.c.a,1000))+"."
h.push(new A.k("Gespeichert",B.h,"Jede \xc4nderung ist sofort gespeichert."+s+m,j))}if(a.w!=null&&a.bN!=null)h.push(new A.f(j,j,j,B.d,j,a.bN.a,new A.wi(a),"Die Excel-Datei, die eben geschrieben wurde",!1,!0,j,j,B.c))
if(a.gcP())h.push(B.dE)
if(a.gcP())h.push(new A.f("run.stale",j,j,B.d,j,"Jetzt rechnen",new A.wj(a),"Alles so rechnen, wie Excel es tut (F9)",!1,!1,j,j,B.c))
if(a.w!=null){s=J.ad(r)
m=s.gK(r)?j:new A.wk(a)
h.push(new A.f("undo",j,j,B.d,j,"\u21b6 R\xfcckg\xe4ngig",m,s.gK(r)?"Nichts zur\xfcckzunehmen":"Zur\xfccknehmen: "+A.bp(s.gC(r))+" (Strg/\u2318 Z)",!1,!1,j,j,B.c))}if(a.w!=null){s=J.ad(q)
m=s.gK(q)?j:new A.wl(a)
h.push(new A.f("redo",j,j,B.d,j,"\u21b7 Wiederholen",m,s.gK(q)?"Nichts zu wiederholen":"Wiederholen: "+A.bp(s.gC(q))+" (Strg/\u2318 Y)",!1,!1,j,j,B.c))}return h},
IK(a){return new A.xH(a)},
ID(b4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=null,b="Ausrichtung",a="Tabelle \u2026",a0="insert.table",a1="PivotTable",a2="Daten",a3="Daten aktualisieren \u2026",a4="name",a5="Programm",a6="derived",a7="kind",a8="table",a9="table.totals",b0="Exportieren",b1="table.to.excel",b2="csv.excel",b3="Anzeigen"
if(b4.w==null)return c
s=b4.c.b===B.i&&b4.gU()!=null
r=s?"Gilt f\xfcr die Tabelle, die gezeigt wird.":"Zuerst eine Tabelle zeigen (Register unten)."
q=new A.wx(b4)
p=new A.wR(b4)
o=b4.r
o=A.G(o==null?c:o.h(0,"files"))
n=A.F(o)
o=A.S(new A.y(o,n.i("A(1)").a(new A.wy(b4)),n.i("y<1>")),t.P)
n=b4.r
n=A.G(n==null?c:n.h(0,"files"))
m=A.F(n)
B.b.u(o,new A.y(n,m.i("A(1)").a(new A.wz(b4)),m.i("y<1>")))
l=A.ag(o,0,A.aF(6,"count",t.S),A.F(o).c).b7(0)
o=A.EY(b4)
m=t.T
n=A.c([q.$3("copy.table","Tabelle kopieren",r)],m)
k=A.c([q.$2("align",b)],m)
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
g=A.c([new A.aj("Zwischenablage",n),new A.aj(b,k),new A.aj("Zahl",j),new A.aj("Formatvorlagen",i),new A.aj("Zellen",h),new A.aj("Bearbeiten",g)],f)
h=A.c([],m)
if(b4.gP()){n=A.ow(b4)==null?c:new A.wA(b4)
h.push(new A.f(a0,c,c,B.d,c,a,n,A.ow(b4)==null?"Zuerst ein Blatt oder eine Tabelle zeigen":"Einen Bereich als Tabelle: wo die Daten stehen, mit oder ohne Kopfzeile",!1,!1,c,c,B.c))}else{n=b4.c.b
if(n===B.i||n===B.B)h.push(new A.f(a0,c,c,B.d,c,a,new A.wJ(b4),"Eine neue, leere Tabelle",!1,!1,c,c,B.c))}h.push(q.$3("derive",a1,"Zuerst eine Tabelle mit Daten zeigen: Eine PivotTable fasst sie zusammen."))
h.push(q.$3("add.column","+ Spalte \u2026",r))
n=A.c([new A.aj("Tabellen",h),new A.aj("Diagramme",A.c([q.$3("chart","Diagramm","Ein Diagramm zeigt eine PivotTable: zuerst eine einf\xfcgen oder zeigen.")],m))],f)
k=A.c([],m)
if(l.length!==0){j=A.c([],t.h)
for(i=l.length,e=0;e<l.length;l.length===i||(0,A.p)(l),++e){d=l[e]
j.push(new A.f("take.from",c,c,B.d,c,"Daten aus "+A.b(d.h(0,a4))+" \xfcbernehmen \u2026",new A.wK(b4,d),"Die Zeilen dieser Datei anstelle der Daten hier, wenn sie gebaut ist wie diese Daten: Formeln, Namen und alles, was hier ge\xe4ndert wurde, bleiben",!1,!1,c,c,B.c))}k.push(new A.f("refresh",c,c,j,c,a3,c,"Die Zeilen einer Datei, die gebaut ist wie diese Daten (die Datei vom n\xe4chsten Monat): Formeln und alles, was hier ge\xe4ndert wurde, bleiben",!1,!1,c,c,B.c))}else k.push(new A.f("refresh",c,c,B.d,c,a3,c,"Im Ordner liegt keine Datei, aus der neue Daten k\xe4men",!1,!1,c,c,B.c))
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
k=A.c([new A.aj("Daten abrufen",k),new A.aj("Sortieren und Filtern",j),new A.aj("Datentools",i)],f)
j=A.c([new A.aj("Formel\xfcberwachung",A.c([new A.f("formulas",c,c,B.d,c,"Formeln anzeigen",new A.wL(b4),"Alle berechneten Spalten und Zellen der Tabellen mit ihrer Logik, auf einen Blick",b4.c.b===B.B,!1,c,c,B.c),q.$3("to.data","In Daten umwandeln","Zuerst eine berechnete Spalte w\xe4hlen (\u0192 im Kopf).")],m))],f)
if(b4.gP())j.push(new A.aj("Berechnung",A.c([new A.f("run",c,c,B.d,c,"Neu berechnen",new A.wM(b4),"Daten und Formeln in die Mappe \xfcbernehmen und alles so rechnen, wie Excel es tut",!1,!1,c,c,B.c)],m)))
if(b4.gP())j.push(new A.aj(a5,A.c([new A.f("program",c,c,B.d,c,a5,new A.wN(b4),"Die Formeln als Python-Projekt auf Polars: wie weit es ohne die Mappe rechnet, zum Mitnehmen und Weiterbauen",b4.c.b===B.F,!1,c,c,B.c)],m)))
o=A.c([new A.aP("Datei",B.aA,!1,o,"Was die Datei ist, speichern unter, ohne die Mappe weiterarbeiten, andere Dateien"),new A.aP("Start",g,!1,c,c),new A.aP("Einf\xfcgen",n,!1,c,c),new A.aP(a2,k,!1,c,c),new A.aP("Formeln",j,!1,c,c)],t.kN)
if(s&&b4.gU().h(0,a6)==null){n=A.c([B.aS],m)
if(J.j(b4.gU().h(0,a7),a8)&&b4.gbD()!=="read")n.push(new A.av(c,c,c,!1,c,c,A.b(b4.gU().h(0,a4)),new A.wO(b4),"Name","Der Name der Tabelle, wie Formeln ihn schreiben",!1,!1,!1))
else n.push(new A.k(A.b(b4.gU().h(0,a4)),B.n,c,c))
k=A.c([],m)
if(J.j(b4.gU().h(0,a7),a8))k.push(new A.f("query.new",c,c,B.d,c,"Abfrage aus Tabelle",new A.wP(b4),"Eine Abfrage aus dieser Tabelle: Schritt f\xfcr Schritt filtern, verbinden, umformen, zusammenfassen; sie folgt der Tabelle",!1,!1,c,c,B.c))
if(J.j(b4.gU().h(0,a7),a8))k.push(new A.f("derive.from",c,c,B.d,c,"Mit PivotTable zusammenfassen",new A.wQ(b4),"Eine PivotTable aus dieser Tabelle, die ihr folgt",!1,!1,c,c,B.c))
j=p.$1("dedupe")
if(j!=null)k.push(j)
j=A.c([new A.f("design.view",c,c,B.d,c,"Entwurfsansicht",new A.wB(b4),"Die Tabelle als Entwurf: je Spalte eine Zeile mit Name, Typ, Formel, Format und Beschreibung",b4.p4,!1,c,c,B.c)],m)
i=A.c([],m)
h=p.$1(a9)
if(h!=null)i.push(h)
h=p.$1("table.filters")
if(h!=null)i.push(h)
h=p.$1("table.banded")
if(h!=null)i.push(h)
h=A.c([],m)
g=p.$1(b1)
if(g!=null)h.push(g)
g=p.$1(b2)
if(g!=null)h.push(g)
g=p.$1("csv")
if(g!=null)h.push(g)
g=p.$1("parquet")
if(g!=null)h.push(g)
o.push(new A.aP("Tabellenentwurf",A.c([new A.aj("Eigenschaften",n),new A.aj("Tools",k),new A.aj("Ansicht",j),new A.aj("Tabellenformatoptionen",i),new A.aj(b0,h)],f),!0,c,"Die Tabelle, die gezeigt wird"))}if(s&&b4.gU().h(0,a6)!=null){n=A.c([B.aS],m)
if(b4.gbD()!=="read")n.push(new A.av(c,c,c,!1,c,c,A.b(b4.gU().h(0,a4)),new A.wC(b4),"Name","Der Name der PivotTable",!1,!1,!1))
else n.push(new A.k(A.b(b4.gU().h(0,a4)),B.n,c,c))
k=A.c([],m)
j=p.$1("pivot.refresh")
if(j!=null)k.push(j)
j=p.$1("pivot.source")
if(j!=null)k.push(j)
j=A.c([],m)
i=p.$1("fields")
if(i!=null)j.push(i)
i=p.$1(a9)
if(i!=null)j.push(i)
i=A.c([],m)
h=p.$1(b1)
if(h!=null)i.push(h)
h=p.$1(b2)
if(h!=null)i.push(h)
h=p.$1("csv")
if(h!=null)i.push(h)
o.push(new A.aP("PivotTable-Analyse",A.c([new A.aj(a1,n),new A.aj(a2,k),new A.aj(b3,j),new A.aj(b0,i)],f),!0,c,"Die PivotTable, die gezeigt wird"))}n=b4.c
k=b4.gP()?"Die Tabellen der Mappe mit ihren Formeln: hier wird gearbeitet":"Die Tabellen"
n=A.c([new A.f("data",c,c,B.d,c,a2,new A.wD(b4),k,n.b===B.i,!1,c,c,B.c)],m)
if(b4.gP())n.push(new A.f("book",c,c,B.d,c,"Mappe",new A.wE(b4),"Die Bl\xe4tter, wie Excel sie zeigt, mit den Tabellen darin",b4.c.b===B.E,!1,c,c,B.c))
k=A.c([],m)
if(b4.c.b===B.i)k.push(new A.f("card",c,c,B.d,c,"Spalte",new A.wF(b4),"Zeigt neben den Daten, was die gew\xe4hlte Spalte enth\xe4lt: ihre h\xe4ufigsten Werte oder wie sie sich verteilen; ein Klick auf einen Wert filtert",b4.p1==="card",!1,c,c,B.c))
if(b4.c.b===B.i){j=b4.gU()
j=(j==null?c:j.h(0,a6))!=null}else j=!1
if(j)k.push(new A.f("query",c,c,B.d,c,"Angewendete Schritte",new A.wG(b4),"Neben den Daten die Schritte, aus denen die Abfrage oder PivotTable gemacht ist",b4.p1==="query",!1,c,c,B.c))
if(b4.c.b===B.i)k.push(new A.f("inspect",c,c,B.d,c,"Zelle",new A.wH(b4),"Zeigt neben den Daten den Wert der gew\xe4hlten Zelle mit allen Teilen: Listen und Strukturen lassen sich dort in jeder Tiefe \xe4ndern",b4.p1==="inspect",!1,c,c,B.c))
if(b4.c.b===B.i)k.push(new A.f("history",c,c,B.d,c,"Versionsverlauf",new A.wI(b4),"Zeigt neben den Daten die \xc4nderungen bisher: jede l\xe4sst sich ansehen, und man kann zu jedem Stand zur\xfcck",b4.p1==="history",!1,c,c,B.c))
k.push(A.IA(b4))
o.push(new A.aP("Ansicht",A.c([new A.aj("Arbeitsmappenansichten",n),new A.aj(b3,k),new A.aj("Blattansicht",A.c([q.$3("save.view","Neue Ansicht \u2026",r)],m))],f),!1,c,c))
if(b4.e)n="Datei"
else{n=b4.b.cE("ribbon")
if(n==null)n="Start"}return A.Iz(b4,new A.dv(o,n,A.IK(b4)))},
Iz(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=new A.wm(),c=A.c([],t.kN)
for(s=b.a,r=s.length,q=t.T,p=t.bW,o=0;o<s.length;s.length===r||(0,A.p)(s),++o){n=s[o]
m=A.c([],p)
for(l=n.b,k=l.length,j=0;j<l.length;l.length===k||(0,A.p)(l),++j){i=l[j]
h=A.c([],q)
for(g=i.b,f=g.length,e=0;e<g.length;g.length===f||(0,A.p)(g),++e)h.push(d.$1(g[e]))
m.push(new A.aj(i.a,h))}c.push(new A.aP(n.a,m,n.c,n.d,n.e))}return new A.dv(c,b.b,b.c)},
eC(a,b,c){var s=0,r=A.v(t.H)
var $async$eC=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:a.d=!1
a.sdE(null)
a.ap=null
s=a.c.a!==b?2:3
break
case 2:s=4
return A.i(a.ao(new A.a7(b,B.i,null)),$async$eC)
case 4:case 3:a.sdC(new A.cd([c,"replace",B.N,!1]))
s=5
return A.i(A.fW(a),$async$eC)
case 5:return A.t(null,r)}})
return A.u($async$eC,r)},
fW(a){return A.IJ(a)},
IJ(a){var s=0,r=A.v(t.H),q,p=2,o=[],n,m,l,k,j
var $async$fW=A.w(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:l=a.x2
if(l==null){s=1
break}p=4
j=a
s=7
return A.i(a.R("refresh_preview",A.e(["store",a.c.a,"file",l.a[0],"how",l.a[1],"key",l.a[2],"values",l.a[3]],t.N,t.z)),$async$fW)
case 7:j.sdD(c)
a.y1=null
p=2
s=6
break
case 4:p=3
k=o.pop()
n=A.ae(k)
a.sdD(null)
a.y1=A.k6(A.b(n))
s=6
break
case 3:s=2
break
case 6:a.H()
case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$fW,r)},
jA(a){var s=0,r=A.v(t.H),q,p,o
var $async$jA=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:o=a.x2
if(o==null){s=1
break}p=o.a
s=5
return A.i(a.L("refresh",A.e(["file",p[0],"how",p[1],"key",p[2],"values",p[3]],t.N,t.z),new A.xt(o)),$async$jA)
case 5:s=c!=null?3:4
break
case 3:a.sdC(null)
a.sdD(null)
s=6
return A.i(a.a5(),$async$jA)
case 6:case 4:case 1:return A.t(q,r)}})
return A.u($async$jA,r)},
IL(a){return new A.xI(a)},
II(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0=null,b1="changed",b2=b3.x2
b2.toString
s=b3.xr
r=new A.xv(b3)
q=b3.gae()
p=A.F(q)
o=A.X(new A.y(q,p.i("A(1)").a(new A.xx()),p.i("y<1>")),t.P)
p=t.s
q=A.c([],p)
n=A.G(o==null?b0:o.h(0,"columns"))
m=n.length
l=0
for(;l<n.length;n.length===m||(0,A.p)(n),++l){k=n[l]
if(k.h(0,"logic")==null)q.push(A.n(k.h(0,"name")))}j=new A.xF(b2)
n=b2.a
m=t.T
i=A.c([new A.k("Daten aktualisieren aus "+n[0],B.n,b0,b0),B.L,new A.f("cancel.take",b0,b0,B.d,b0,"Abbrechen",new A.xy(b3),b0,!1,!1,b0,b0,B.c)],m)
h=n[1]
h=A.c([new A.f("how.replace",b0,b0,B.d,b0,"Alle Zeilen ersetzen",new A.xz(r,b2),"Die Zeilen der Datei ersetzen die Zeilen hier",h==="replace",!1,b0,b0,B.c),new A.f("how.append",b0,b0,B.d,b0,"Neue Zeilen unten anf\xfcgen",new A.xA(r,b2),"Die Zeilen der Datei kommen unter die Zeilen hier",h==="append",!1,b0,b0,B.c),new A.f("how.upsert",b0,b0,B.d,b0,"Zeilen abgleichen",new A.xB(r,b2,q),"Zeilen, die es hier schon gibt, werden ersetzt, wo sie sind; neue kommen unten dazu; die \xfcbrigen bleiben",h==="upsert",!1,b0,b0,B.c)],m)
if(n[1]==="upsert"){g=A.c([],t.I)
for(f=q.length,l=0;l<q.length;q.length===f||(0,A.p)(q),++l){e=q[l]
g.push(new A.C(e,e))}h.push(new A.bF(g,A.X(n[2],t.N),new A.xC(r,b2),"erkannt an \u2026"))}h.push(new A.f("also.values",b0,b0,B.d,b0,"Auch Einzelwerte",new A.xD(r,b2),"Auch die Einzelwerte der Datei \xfcbernehmen, jeden nach seinem Namen",n[3],!1,b0,b0,B.c))
b2=A.c([new A.O(B.j,i,b0),new A.O(B.y,h,b0)],m)
q=b3.y1
if(q!=null)b2.push(new A.O(B.j,A.c([new A.k(q,B.p,b0,b0)],m),b0))
q=s==null
if(!q){n=A.c(["Tabelle","vorher","nachher","neu","ge\xe4ndert","unver\xe4ndert","nur hier","leer werdend"],p)
i=A.c([],t.G)
for(h=A.G(s.h(0,"tables")),g=h.length,f=t.j,l=0;l<h.length;h.length===g||(0,A.p)(h),++l){d=h[l]
c=A.c([new A.k(A.b(d.h(0,"name")),B.n,b0,b0)],m)
if(!J.j(d.h(0,"found"),!0)){b=A.c([B.dY],m)
for(e=0;e<6;++e)b.push(B.G)
B.b.u(c,b)}else if(J.j(d.h(0,"cells"),!0)){b=A.c([new A.k(A.G(d.h(0,b1)).length===0?"Einzelwerte: unver\xe4ndert":"Einzelwerte: "+J.hJ(f.a(d.h(0,b1)),", "),B.c,b0,b0)],m)
for(e=0;e<6;++e)b.push(B.G)
B.b.u(c,b)}else if(d.h(0,"missing")!=null){b=A.c([new A.k("der Datei fehlt "+J.hJ(f.a(d.h(0,"missing")),", "),B.p,b0,b0)],m)
for(e=0;e<6;++e)b.push(B.G)
B.b.u(c,b)}else{b=A.b(d.h(0,"before"))
a=A.b(d.h(0,"after"))
a0=A.b(d.h(0,"new"))
a1=A.b(d.h(0,b1))
a2=A.b(d.h(0,"same"))
a3=A.b(d.h(0,"here"))
a4=A.b(j.$1(d))
a5=A.c([],p)
for(a6=A.G(d.h(0,"lost")),a7=a6.length,a8=0;a8<a6.length;a6.length===a7||(0,A.p)(a6),++a8){a9=a6[a8]
a5.push(A.b(a9.h(0,"column"))+": "+A.b(a9.h(0,"empty")))}B.b.u(c,A.c([new A.k(b,B.c,b0,b0),new A.k(a,B.c,b0,b0),new A.k(a0,B.c,b0,b0),new A.k(a1,B.c,b0,b0),new A.k(a2,B.c,b0,b0),new A.k(a3+" ("+a4+")",B.c,b0,b0),new A.k(B.b.B(a5,", "),B.c,b0,b0)],m))}i.push(new A.aU(c,!1))}b2.push(new A.bc(n,i,!1))}b2.push(new A.O(B.j,A.c([B.ea,B.L,new A.f("take.in",b0,b0,B.d,b0,"\xdcbernehmen",q?b0:new A.xE(b3),b0,!1,!1,b0,b0,B.c)],m),b0))
return b2},
Dc(a){var s,r,q,p,o=A.c5(t.N)
for(s=a.gae(),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q)o.t(0,A.b(s[q].h(0,"name")).toLowerCase())
for(p=o.a+1;;++p){s=""+p
if(!o.q(0,"tabelle"+s))return"Tabelle"+s}},
dG(a,b,c){return A.IB(a,b,c)},
IB(a,b,c){var s=0,r=A.v(t.y),q,p=2,o=[],n,m,l,k,j,i
var $async$dG=A.w(function(d,e){if(d===1){o.push(e)
s=p}for(;;)switch(s){case 0:s=3
return A.i(a.b.a0("Name der Tabelle (Buchstaben, Ziffern und _; Formeln schreiben ihn so):",c),$async$dG)
case 3:k=e
j=A.jl(a,k==null?"":k)
if(J.aq(j)===0){q=!1
s=1
break}p=5
k=t.N
n=A.x(k,t.z)
J.aM(n,"store",b)
J.kb(n,a.ed(b))
J.aM(n,"name",j)
J.aM(n,"columns",A.c([A.e(["name","spalte1","dtype","Null"],k,k)],t.r))
s=8
return A.i(a.R("new_table",n),$async$dG)
case 8:p=2
s=7
break
case 5:p=4
i=o.pop()
m=A.ae(i)
a.a7(A.b(m),!0)
q=!1
s=1
break
s=7
break
case 4:s=2
break
case 7:a.aa("Tabelle \xbb"+A.b(j)+"\xab angelegt: Werte eintippen; der leere Kopf rechts legt weitere Spalten an.")
s=a.c.a===b?9:10
break
case 9:s=11
return A.i(a.ao(new A.a7(b,B.i,j)),$async$dG)
case 11:case 10:q=!0
s=1
break
case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$dG,r)},
dH(a,b,c){return A.IC(a,b,c)},
IC(a,b,c){var s=0,r=A.v(t.H),q,p,o,n
var $async$dH=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:n={}
n.a=c
p=a.gP()&&!A.bW(a,b)
c=p?B.a.v(c):A.jl(a,c)
n.a=c
if(c.length===0||c===b){s=1
break}o=p?"rename":"rename_table"
s=5
return A.i(a.L(o,A.e(["region",b,p?"name":"to",c],t.N,t.z),new A.wo(n,b)),$async$dH)
case 5:s=e!=null&&a.c.c===b?3:4
break
case 3:o=a.c
s=6
return A.i(a.ao(new A.a7(o.a,o.b,n.a)),$async$dH)
case 6:case 4:case 1:return A.t(q,r)}})
return A.u($async$dH,r)},
IH(a){var s,r,q=null,p=A.c([],t.h),o=a.gae(),n=A.F(o)
o=A.S(new A.y(o,n.i("A(1)").a(new A.xo()),n.i("y<1>")),t.P)
n=a.gae()
s=A.F(n)
B.b.u(o,new A.y(n,s.i("A(1)").a(new A.xp()),s.i("y<1>")))
s=o.length
r=0
for(;r<o.length;o.length===s||(0,A.p)(o),++r)p.push(new A.xq(o[r],a).$0())
p.push(new A.f("new.table",q,q,B.d,q,"+",new A.xr(a),"Neue Tabelle",!1,!1,q,q,B.c))
return p},
eB(a,b,c){var s=0,r=A.v(t.H),q,p
var $async$eB=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:p=A.x(t.N,t.z)
p.j(0,"store",a.c.a)
p.u(0,b)
s=2
return A.i(a.R("export",p),$async$eB)
case 2:q=e
a.aa(c.$1(q))
a.b.aS(q)
return A.t(null,r)}})
return A.u($async$eB,r)},
F0(a,b){var s,r,q,p,o
if(b.length===0)return""
s=new A.wc()
r=A.c([],t.s)
for(q=A.ag(b,0,A.aF(4,"count",t.S),A.F(b).c),p=q.$ti,q=new A.R(q,q.gl(0),p.i("R<Q.E>")),p=p.i("Q.E");q.m();){o=q.d
if(o==null)o=p.a(o)
r.push(A.b(o.h(0,"table"))+"["+A.b(o.h(0,"column"))+"] ("+A.b(s.$1(o.h(0,"why")))+")")}r=B.b.B(r,", ")
q=b.length
q=q>4?" und "+(q-4)+" weitere":""
return" Als Werte statt als Formel: "+r+q+"."},
fX(a){var s=0,r=A.v(t.H),q,p,o,n,m,l,k,j,i,h,g,f,e
var $async$fX=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:e=a.c.a
e.toString
p=B.a.Y(B.b.ga4(B.a.aB(e,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")
e=a.b
s=3
return A.i(e.a0("Als Excel-Datei speichern unter:",B.a.Y(p,A.q("\\.(xlsx|xlsm|xls)$",!1,!1,!1),"")+" (bearbeitet).xlsx"),$async$fX)
case 3:o=c
n=o==null?null:J.kd(o)
if(n==null||n.length===0){s=1
break}if(n.toLowerCase()===p.toLowerCase()){a.a7("Die Datei "+p+" bleibt, wie sie war: bitte einen anderen Namen w\xe4hlen.",!0)
s=1
break}o=a.c
m=B.a.aE(n.toLowerCase(),".xlsx")?n:n+".xlsx"
l=t.N
k=t.z
s=4
return A.i(a.R("export",A.e(["store",o.a,"path",m],l,k)),$async$fX)
case 4:j=c
i=t.Y.a(j.h(0,"analyses"))
m=A.b(j.h(0,"file"))
o=j.h(0,"run")!=null?" (vorher gerechnet)":""
h=i==null
g=h?"":" Die Auswertungen stehen in "+A.b(i.h(0,"file"))+"."
f=A.S(A.G(j.h(0,"values")),t.P)
B.b.u(f,A.G(h?null:i.h(0,"values")))
a.aa("Als Excel-Datei gespeichert: "+m+o+"."+g+A.F0(a,f))
e.aS(j)
if(!h)e.aS(i.G(0,l,k))
a.skU(new A.ay(A.b(j.h(0,"file")),j,new A.aZ(Date.now(),0,!1)))
s=5
return A.i(a.a5(),$async$fX)
case 5:case 1:return A.t(q,r)}})
return A.u($async$fX,r)},
IF(a){var s,r,q,p,o,n=null
if(a.c.b===B.i){s=t.Y.a(a.w.h(0,"views"))
r=s==null?B.a3:s}else r=B.a3
s=A.c([],t.T)
if(a.p1==="card"&&a.ap==null)B.b.u(s,A.GP(a))
if(a.p1==="history")B.b.u(s,A.GR(a))
if(a.p1==="inspect")B.b.u(s,A.IT(a))
if(a.p1==="query")B.b.u(s,A.Jb(a))
if(a.p1==="legend")B.b.u(s,B.bP)
if(r.gW(r))s.push(B.eh)
for(q=r.gac(),q=q.gD(q),p=t.f;q.m();){o=q.gp()
s.push(new A.f(n,n,n,B.d,n,A.b(o.a),new A.wT(a,o),n,!1,!0,n,A.b(p.a(o.b).h(0,"region")),B.c))}return s},
IE(a){var s,r,q,p,o,n,m,l,k,j="name",i=A.c([],t.h)
for(s=a.x,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
o=A.n(p.h(0,j))
n=a.c
m=A.n(p.h(0,j))
l=A.b(p.h(0,"rows"))
k=A.b(p.h(0,"cols"))
i.push(a.jg(o,new A.a7(n.a,B.E,m),J.j(p.h(0,j),a.c.c),l+" Zeilen \xd7 "+k+" Spalten"))}return i},
IG(a){var s,r,q,p,o,n,m,l,k,j,i,h=null,g=new A.xd(a),f=a.a,e=f.geU(),d=A.x(t.N,t.P)
for(s=A.G(a.r.h(0,"stores")),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
d.j(0,A.n(p.h(0,"name")),p)}o=A.G(a.r.h(0,"files"))
s=d.$ti.i("ba<1>")
r=s.i("y<o.E>")
n=A.S(new A.y(new A.ba(d,s),s.i("A(o.E)").a(new A.x4(o)),r),r.i("o.E"))
m=new A.xc()
s=e==null
r=s?"":", oder eine Datei hierher ziehen (Excel oder CSV)"
l=s?h:new A.x5(a,e,g)
k=t.T
l=A.c([new A.ea("Hier beginnen: Zellen in Excel kopieren und hier einf\xfcgen (Strg/\u2318 V)"+r+". Daraus wird sofort eine Tabelle.",new A.x6(a,new A.xe(a)),l)],k)
if(o.length===0&&d.a===0&&!s)B.b.u(l,A.c([B.dw,B.dh,new A.f("sample",h,h,B.d,h,"Beispielmappe \xf6ffnen",new A.x7(a,g),"Eine kleine Mappe mit Ums\xe4tzen und Formeln, zum Ausprobieren",!1,!1,h,h,B.c)],k))
l.push(B.ds)
l.push(B.ck)
l.push(B.dZ)
l.push(B.ep)
if(s&&o.length===0)l.push(B.de)
r=A.c([],t.G)
for(j=o.length,q=0;q<o.length;o.length===j||(0,A.p)(o),++q)r.push(new A.x8(o[q],d,a,m,g).$0())
for(d=n.length,q=0;q<n.length;n.length===d||(0,A.p)(n),++q){p=n[q]
r.push(new A.aU(A.c([a.d1(p,new A.a7(p,B.i,h)),B.dv,B.G,B.G],k),!1))}l.push(new A.bc(B.N,r,!1))
if(!s)l.push(new A.f("add.book",h,h,B.d,h,"Mappe hinzuf\xfcgen \u2026",new A.x9(a,e,g),"Eine Excel-Mappe, eine Parquet-Datei oder eine CSV-Datei",!1,!1,h,h,B.c))
i=f.ghn()
f={}
f.a=null
if(i!=null){f.a=i
l.push(new A.f("open.folder",h,h,B.d,h,"Ordner \xf6ffnen \u2026",new A.xa(f,a),"In einem Ordner dieses Rechners arbeiten: Mappen, Parquet- und CSV-Dateien darin \xf6ffnen, \xc4nderungen werden dort gespeichert",!1,!1,h,h,B.c))}l.push(new A.f("new.set",h,h,B.d,h,"Neue Tabelle \u2026",new A.xb(a),"Tabellen mit Formeln, ohne Excel-Mappe",!1,!1,h,h,B.c))
return A.c([new A.O(B.x,l,h)],k)},
h1(a){return A.IU(a)},
IU(a){var s=0,r=A.v(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g,f
var $async$h1=A.w(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:h=a.dy
g=a.gU()
if(a.p1!=="inspect"||h==null||g==null||J.j(g.h(0,"kind"),"cells")){a.sdq(null)
s=1
break}l=A.bY(a,h.a)
n=l==null?null:l.b
if(n==null){a.sdq(null)
s=1
break}p=4
l=a.c
s=7
return A.i(a.a.$2("cell",A.e(["store",l.a,"region",l.c,"row",n,"column",h.b],t.N,t.z)),$async$h1)
case 7:m=c
l=J.a5(m,"column")
k=a.p3
j=!0
if(J.j(l,k==null?null:k.h(0,"column"))){l=J.a5(m,"row")
k=a.p3
if(J.j(l,k==null?null:k.h(0,"row"))){l=J.a5(m,"region")
k=a.p3
l=!J.j(l,k==null?null:k.h(0,"region"))}else l=j}else l=j
if(l)a.sct(A.c([],t.J))
a.sdq(m)
p=2
s=6
break
case 4:p=3
f=o.pop()
a.sdq(null)
s=6
break
case 3:s=2
break
case 6:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$h1,r)},
IS(a){return a.k(new A.yI(a))},
IV(a){return new A.yQ(a)},
IT(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=null,b0="name",b1={},b2=b3.p3
if(b2==null)return B.bt
s=A.b(b2.h(0,"column"))
r=B.f.al(A.aS(b2.h(0,"row")))
q=t.f
p=t.N
o=t.z
n=q.a(b2.h(0,"type")).G(0,p,o)
b1.a=A.c([],t.J)
m=b1.b=b2.h(0,"value")
b1.c=n
for(l=b3.x1,k=l.length,j=t.K,i=n,h=0;h<l.length;l.length===k||(0,A.p)(l),++h,i=d,m=e){g=l[h]
f=A.K4(m,i,g)
e=f.a
d=f.b
if(d==null)break
m=A.S(b1.a,j)
m.push(g)
b1.a=m
b1.b=e
b1.c=d}b3.sct(b1.a)
c=new A.yB(b3,r,s)
m=t.T
l=A.c([new A.f("inspect.top",a9,a9,B.d,a9,s,new A.yD(b3),a9,b1.a.length===0,!0,a9,a9,B.c)],m)
for(k=A.aO(b1.a,0,j),i=J.a0(k.a),b=k.b,k=new A.a4(i,b,A.z(k).i("a4<1>"));k.m();){a={}
a0=k.c
a0=a0>=0?new A.C(b+a0,i.gp()):A.W(A.af())
a.a=null
a1=a0.a
a.a=a1
g=a0.b
a0=A.cN(g)?""+(g+1)+".":A.b(g)
B.b.u(l,A.c([B.es,new A.f(a9,a9,a9,B.d,a9,a0,new A.yE(b1,a,b3),a9,a1===b1.a.length-1,!0,a9,a9,B.c)],m))}a2=A.b(b1.c.h(0,"kind"))
k=A.c([B.aR,new A.k(s+", Zeile "+(r+1),B.n,a9,a9),new A.k(A.DQ(n),B.h,a9,a9)],m)
if(!J.j(n.h(0,"kind"),"plain")||b1.a.length!==0)k.push(new A.O(B.y,l,a9))
if(a2==="struct"){l=A.c([],t.G)
for(i=A.G(b1.c.h(0,"fields")),b=i.length,h=0;h<i.length;i.length===b||(0,A.p)(i),++h){a3=i[h]
a=A.b(a3.h(0,b0))
a0=b1.b
a0=q.b(a0)?a0.h(0,a3.h(0,b0)):a9
a4=q.a(a3.h(0,"type")).G(0,p,o)
a5=A.S(b1.a,j)
a5.push(A.b(a3.h(0,b0)))
l.push(new A.aU(A.c([new A.k(a,B.n,a9,a9),A.Dh(b3,a0,a4,a5,c,!1)],m),!1))}k.push(new A.bc(B.bo,l,!1))}else{l=a2==="list"
if(l||a2==="array"){i=A.c([],m)
b=b1.b
a=t.j
if(!a.b(b)||J.cP(b))i.push(B.dy)
b=b1.b
if(a.b(b)&&J.db(b)){b=A.c([],t.G)
for(a=A.aO(b1.b,0,o),a0=J.a0(a.a),a4=a.b,a=new A.a4(a0,a4,A.z(a).i("a4<1>"));a.m();){a5={}
a6=a.c
a6=a6>=0?new A.C(a4+a6,a0.gp()):A.W(A.af())
a5.a=null
a1=a5.a=a6.a
a7=q.a(b1.c.h(0,"of")).G(0,p,o)
a8=A.S(b1.a,j)
a8.push(a1)
a6=A.c([new A.k(""+(a1+1)+".",B.h,a9,a9),A.Dh(b3,a6.b,a7,a8,c,!1)],m)
if(l){a7=A.c([],m)
if(a1>0)a7.push(new A.f("inspect.up",a9,a9,B.d,a9,"\u2191",new A.yF(b1,a5,b3,c),"Ein Element nach oben",!1,!1,a9,a9,B.c))
a7.push(new A.f("inspect.remove",a9,a9,B.d,a9,"\u2715",new A.yG(b1,a5,b3,c),"Dieses Element entfernen",!1,!1,a9,a9,B.c))
a6.push(new A.O(B.j,a7,a9))}else a6.push(B.G)
b.push(new A.aU(a6,!1))}i.push(new A.bc(B.bu,b,!1))}if(l)i.push(new A.f("inspect.add",a9,a9,B.d,a9,"+ Element",new A.yH(b1,b3,c),"Ein neues, leeres Element am Ende der Liste",!1,!1,a9,a9,B.c))
B.b.u(k,i)}else{q=A.c([A.Dh(b3,b1.b,b1.c,b1.a,c,!0)],m)
if(b2.h(0,"format")!=null)q.push(new A.k("Format: "+A.b(b2.h(0,"format")),B.h,a9,a9))
if(b2.h(0,"logic")!=null){p=A.b(b2.h(0,"logic"))
o=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
q.push(new A.k("Formel: ="+(o.b.test(p)||B.a.q(p,"pl.col(")?p:A.bf(p,b3.gaf(),!0,!0)),B.h,a9,a9))}B.b.u(k,q)}}return k},
Dh(a,b,c,d,e,f){var s,r,q,p,o,n,m,l,k=null,j=A.b(c.h(0,"kind"))
if(j==="struct"||j==="list"||j==="array"){s=A.DL(b,c,0)
r=s.length===0?"(leer) \u2026":s+" \u2026"
return new A.f(k,k,k,B.d,k,r,new A.yM(a,d),"\xd6ffnen: "+A.DQ(c),!1,!0,k,k,B.c)}q=new A.yP(f,d,e,A.k5(d))
if(j==="enum"){r=A.c([],t.I)
for(p=A.G(c.h(0,"values")),o=p.length,n=0;n<p.length;p.length===o||(0,A.p)(p),++n){m=p[n]
r.push(new A.C(m.n(0),m.n(0)))}p=b==null?k:J.bo(b)
return new A.bF(r,p,new A.yN(a,q),"")}l=b==null?"":A.b(b)
return new A.av(k,k,k,!1,k,k,l,new A.yO(l,a,q,c),A.DQ(c),k,!1,f,!1)},
K4(a,b,c){var s,r,q,p=null,o=b.h(0,"kind")
if(A.cN(c)){s=J.cf(o)
s=s.N(o,"list")||s.N(o,"array")}else s=!1
if(s){s=t.j.b(a)
r=s&&c<J.aq(a)?J.a5(a,c):p
return new A.C(r,s&&c<J.aq(a)?t.f.a(b.h(0,"of")).G(0,t.N,t.X):p)}if(typeof c=="string"&&J.j(o,"struct")){s=A.G(b.h(0,"fields"))
r=A.F(s)
q=A.X(new A.y(s,r.i("A(1)").a(new A.Bk(c)),r.i("y<1>")),t.P)
s=t.f
r=s.b(a)?a.h(0,c):p
return new A.C(r,q==null?p:s.a(q.h(0,"type")).G(0,t.N,t.X))}return B.aJ},
k5(a){var s,r,q,p,o,n=new A.aw("")
for(s=a.length,r=0,q="";r<a.length;a.length===s||(0,A.p)(a),++r){p=a[r]
if(A.cN(p)){q+="["+A.b(p)+"]"
n.a=q
continue}o=A.b(p)
q=n.a
if(q.length!==0)n.a=q+"."
q=!0
if(o.length!==0)if(B.a.v(o)===o){q=A.q('[.\\[\\]"\\\\]',!0,!1,!1)
q=q.b.test(o)}if(q){q=A.a8(o,"\\","\\\\")
q='"'+A.a8(q,'"','\\"')+'"'}else q=o
q=n.a+=q}return n.n(0)},
DA(a){var s,r,q,p,o,n,m,l
switch(a.h(0,"kind")){case"list":s=[]
break
case"array":s=A.az(a.h(0,"size"))
s=s==null?null:B.f.al(s)
if(s==null)s=0
s=A.bb(s,A.DA(t.f.a(a.h(0,"of")).G(0,t.N,t.z)),!1,t.X)
break
case"struct":s=t.N
r=A.x(s,t.X)
for(q=A.G(a.h(0,"fields")),p=q.length,o=t.f,n=t.z,m=0;m<q.length;q.length===p||(0,A.p)(q),++m){l=q[m]
r.j(0,A.b(l.h(0,"name")),A.DA(o.a(l.h(0,"type")).G(0,s,n)))}s=r
break
default:s=null
break}return s},
LJ(a,b){var s,r,q,p=B.a.v(a)
if(p.length===0)return null
s=b.h(0,"name")
r=A.b(s==null?"":s)
s=A.q("^U?Int(8|16|32|64|128)$",!0,!1,!1)
if(s.b.test(r)){s=A.ei(p,null)
return s==null?p:s}if(r==="Float32"||r==="Float64"){s=A.eh(A.a8(p,",","."))
return s==null?p:s}if(r==="Boolean"){q=p.toLowerCase()
A:{if("wahr"===q||"true"===q||"ja"===q){s=!0
break A}if("falsch"===q||"false"===q||"nein"===q){s=!1
break A}s=p
break A}return s}return a},
DL(a,b,c){var s,r,q,p,o,n,m,l,k,j,i,h,g,f="name"
if(a==null)return""
s=b.h(0,"kind")
r=J.cf(s)
if((r.N(s,"list")||r.N(s,"array"))&&t.j.b(a)){q=t.f.a(b.h(0,"of")).G(0,t.N,t.X)
r=A.c([],t.s)
for(p=J.b2(a),o=p.aQ(a,6),n=o.$ti,o=new A.R(o,o.gl(0),n.i("R<Q.E>")),m=c+1,n=n.i("Q.E");o.m();){l=o.d
r.push(A.DL(l==null?n.a(l):l,q,m))}r=B.b.B(r,", ")
k=r+(p.gl(a)>6?", \u2026":"")
if(c===0){r=p.gl(a)
p=p.gl(a)===1?"Wert":"Werte"
p=""+r+" "+p+": "+k
r=p}else r="["+k+"]"
return r}if(r.N(s,"struct")&&t.f.b(a)){r=A.c([],t.s)
for(p=A.G(b.h(0,"fields")),o=p.length,n=t.f,m=t.N,j=t.z,i=c+1,h=0;h<p.length;p.length===o||(0,A.p)(p),++h){g=p[h]
if(a.h(0,g.h(0,f))!=null)r.push(A.b(g.h(0,f))+": "+A.DL(a.h(0,g.h(0,f)),n.a(g.h(0,"type")).G(0,m,j),i))}k=B.b.B(r,", ")
return c===0?k:"{"+k+"}"}return A.b(a)},
DQ(a){var s=a.h(0,"text")
if(s==null)s=a.h(0,"name")
return A.bL(A.b(s==null?"":s))},
L8(a){var s="Datetime",r="Duration",q=A.q("^U?Int(8|16|32|64)$",!0,!1,!1)
if(q.b.test(a))return"Int64"
if(a==="Float32"||a==="Float64")return"Float64"
if(B.b.q(B.bl,a))return a
if(B.a.E(a,s))return s
if(B.a.E(a,r))return r
return"String"},
FP(a){var s=t.s,r=A.c([],s)
if(J.j(a.h(0,"required"),!0))r.push("Pflichtfeld")
if(J.j(a.h(0,"unique"),!0))r.push("eindeutig")
if(a.h(0,"min")!=null||a.h(0,"max")!=null){s=A.c([],s)
if(a.h(0,"min")!=null)s.push("ab "+A.b(a.h(0,"min")))
if(a.h(0,"max")!=null)s.push("bis "+A.b(a.h(0,"max")))
r.push(B.b.B(s," "))}s=t.j
if(s.b(a.h(0,"among")))r.push("einer von "+J.hJ(s.a(a.h(0,"among")),", "))
if(a.h(0,"when")!=null)r.push(A.b(a.h(0,"when")))
return B.b.B(r,", ")},
J0(a1){var s,r,q,p,o,n,m,l,k=null,j="name",i="sheet",h=a1.gU(),g=new A.zc(),f=new A.zg(),e=new A.zf(),d=A.jJ(a1),c=A.G(a1.w.h(0,"stacks")),b=A.DI(d.a,d.b,d.c),a=t.T,a0=A.c([],a)
if(a1.gP())a0.push(new A.f("check.data",k,k,B.d,k,"Daten gegen die Mappe pr\xfcfen",new A.zd(a1),k,!1,!1,k,k,B.c))
else a0.push(B.eE)
if(a1.gP()&&c.length!==0)a0.push(new A.f("add.sheet",k,k,B.d,k,"Blatt hinzuf\xfcgen \u2026",new A.ze(a1,c),k,!1,!1,k,k,B.c))
b=A.c([B.dq,new A.k(b,B.c,k,k),new A.O(B.y,a0,k)],a)
a0=a1.es
if(a0.length!==0)b.push(new A.k(a0,B.a4,k,k))
a0=A.c([],t.G)
for(s=a1.gae(),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
o=a1.d1(A.n(p.h(0,j)),new A.a7(a1.c.a,B.B,A.n(p.h(0,j))))
n=p.h(0,"kind")
m=B.C.h(0,n)
n=m==null?A.b(n):m
if(p.h(0,i)==null)m="\u2013"
else{m=A.b(p.h(0,i))
l=p.h(0,"ref")
m+=A.b(l==null?"":l).length===0?"":"!"+A.b(p.h(0,"ref"))}l=p.h(0,i)==null?"Nicht aus der Mappe: hier angelegt":k
a0.push(new A.aU(A.c([o,new A.k(n,B.c,k,k),new A.k(m,B.c,l,k),new A.k(""+A.G(p.h(0,"columns")).length,B.c,k,k),new A.k(A.b(e.$2(p,g)),B.c,k,k),new A.k(A.b(e.$2(p,f)),B.c,k,k)],a),J.j(p.h(0,j),a1.c.c)))}b.push(new A.bc(B.bO,a0,!1))
if(h!=null)B.b.u(b,A.J_(a1,h))
return A.c([new A.O(B.x,b,k)],a)},
jJ(a){var s,r,q,p,o,n,m,l,k=a.w
k=A.G(k==null?null:k.h(0,"tables"))
s=A.F(k)
r=s.i("dm<1,B<a,@>>")
q=r.i("y<o.E>")
p=A.S(new A.y(new A.dm(k,s.i("o<B<a,@>>(1)").a(new A.zi()),r),r.i("A(o.E)").a(new A.zj()),q),q.i("o.E"))
o=A.x(t.N,t.S)
for(k=A.F(p),s=k.i("A(1)"),r=s.a(new A.zk()),q=B.b.gD(p),r=new A.cI(q,r,k.i("cI<1>"));r.m();){n=q.gp().h(0,"why")
m=A.cg(B.b.gC(A.b(n==null?"":n).split(":")))
n=o.h(0,m)
o.j(0,m,(n==null?0:n)+1)}r=o.$ti.i("aG<1,2>")
r=A.S(new A.aG(o,r),r.i("o.E"))
B.b.aL(r,new A.zl())
q=A.F(r)
l=new A.U(r,q.i("a(1)").a(new A.zm()),q.i("U<1,a>")).B(0,", ")
return new A.ay(new A.y(p,s.a(new A.zn()),k.i("y<1>")).gl(0),p.length,l)},
J_(a,b){var s,r,q,p,o,n="kind",m=null,l=J.j(b.h(0,n),"stack"),k=A.n(b.h(0,"name")),j=A.G(b.h(0,"members")),i=b.h(0,n),h=B.C.h(0,i)
i=h==null?A.b(i):h
h=t.T
i=A.c([new A.k(k+" \u2013 "+i,B.m,m,m)],h)
if(l)i.push(new A.k("gleich gebaute Bl\xe4tter: "+A.b(b.h(0,"sheet")),B.h,m,m))
if(a.gP()&&!l)i.push(new A.f("rename.item",m,m,B.d,m,"umbenennen \u2026",new A.z8(a,k),"Der Region einen Namen geben, der sagt, was sie ist. Die Mappe selbst \xe4ndert sich dadurch nicht.",!1,!1,m,m,B.c))
s=A.c([J.j(b.h(0,n),"cells")?"Zelle":"Spalte","Typ","Formel","Stand","liest","Ausnahmen"],t.s)
r=A.c([],t.G)
for(q=A.G(b.h(0,"columns")),p=q.length,o=0;o<q.length;q.length===p||(0,A.p)(q),++o)r.push(new A.z9(q[o],b,a,l,k,j).$0())
return A.c([new A.O(B.y,i,m),new A.bc(s,r,!0)],h)},
h5(a,b){var s=0,r=A.v(t.H),q,p
var $async$h5=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:s=3
return A.i(a.b.a0("Neuer Name f\xfcr \xbb"+b+"\xab:",b),$async$h5)
case 3:p=d
if(p==null||p.length===0||p===b){s=1
break}s=6
return A.i(a.L("rename",A.e(["region",b,"name",p],t.N,t.z),new A.zh(b,p)),$async$h5)
case 6:s=d!=null?4:5
break
case 4:s=7
return A.i(a.ao(new A.a7(a.c.a,B.B,p)),$async$h5)
case 7:case 5:case 1:return A.t(q,r)}})
return A.u($async$h5,r)},
h4(a,b){var s=0,r=A.v(t.H),q,p,o,n
var $async$h4=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:o=a.b
s=3
return A.i(o.a0("Welches Blatt soll kopiert werden?",b),$async$h4)
case 3:n=d
if(n==null||n.length===0){s=1
break}s=4
return A.i(o.aR("Name des neuen Blatts:"),$async$h4)
case 4:p=d
if(p==null||p.length===0){s=1
break}s=5
return A.i(a.L("add_sheet",A.e(["like",n,"name",p],t.N,t.z),new A.z3(p)),$async$h4)
case 5:case 1:return A.t(q,r)}})
return A.u($async$h4,r)},
zq(a){var s=0,r=A.v(t.H),q
var $async$zq=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:q=a
s=2
return A.i(a.R("port",A.e(["store",a.c.a],t.N,t.z)),$async$zq)
case 2:q.sb5(c)
return A.t(null,r)}})
return A.u($async$zq,r)},
hc(a,b){var s=0,r=A.v(t.H),q,p
var $async$hc=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:p=b
if(p){s=3
break}else d=p
s=4
break
case 3:s=5
return A.i(a.b.ar("Das Programm neu schreiben? Was darin von Hand ge\xe4ndert wurde, geht verloren."),$async$hc)
case 5:d=!d
case 4:if(d){s=1
break}p=a
s=6
return A.i(a.R("export_port",A.e(["store",a.c.a,"replace",b],t.N,t.z)),$async$hc)
case 6:p.sb5(d)
a.aa("Programm geschrieben: "+A.b(a.dh.h(0,"folder")))
a.H()
case 1:return A.t(q,r)}})
return A.u($async$hc,r)},
J9(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5=null,a6="how",a7="name",a8="region",a9="state",b0="can_check",b1="reason",b2=b3.dh
if(b2==null)return B.M
if(!J.j(b2.h(0,"exists"),!0)){s=t.T
r=A.c([B.aP,B.dp],s)
if(b3.gP())r.push(new A.f("make.program",a5,a5,B.d,a5,"Programm erzeugen",new A.zu(b3),"Schreibt ein Python-Projekt auf Polars in den Ordner "+A.b(b2.h(0,"folder")),!1,!1,a5,a5,B.c))
else r.push(B.dG)
return A.c([new A.O(B.x,r,a5)],s)}q=A.G(b2.h(0,"items"))
p=new A.zC(q)
s=p.$2(a6,"polars")
r=p.$2(a6,"plan")
if(typeof s!=="number")return s.cK()
if(typeof r!=="number")return A.hC(r)
if(b3.c.c==null)o=q
else{n=A.F(q)
m=n.i("y<1>")
o=A.S(new A.y(q,n.i("A(1)").a(new A.zv(b3)),m),m.i("o.E"))}l=b3.eu
n=A.F(q)
k=A.X(new A.y(q,n.i("A(1)").a(new A.zw(l)),n.i("y<1>")),t.P)
j=J.j(b2.h(0,"checked"),!0)
n=A.c5(t.N)
m=b3.w
m=A.G(m==null?a5:m.h(0,"tables"))
i=m.length
h=0
for(;h<m.length;m.length===i||(0,A.p)(m),++h){g=m[h]
for(f=A.G(g.h(0,"columns")),e=f.length,d=0;d<f.length;f.length===e||(0,A.p)(f),++d){c=f[d]
n.t(0,A.b(g.h(0,a7))+"["+A.b(c.h(0,a7))+"]")}}m=t.s
i=A.c([],m)
for(f=q.length,h=0;e=q.length,h<e;q.length===f||(0,A.p)(q),++h){b=q[h]
if(!n.q(0,A.b(b.h(0,a8))+"["+A.b(b.h(0,a7))+"]"))i.push(A.b(b.h(0,a8))+"["+A.b(b.h(0,a7))+"]")}s=A.DI(s+r,e,"")
if(j)r=" Letzte Pr\xfcfung gegen die Mappe: richtig "+A.b(p.$2(a9,"ok"))+", abweichend "+A.b(p.$2(a9,"differs"))+", nicht berechnet "+A.b(p.$2(a9,"kept"))+"."
else r=J.j(b2.h(0,b0),!0)?" Noch nicht gegen die Mappe gepr\xfcft.":""
n=t.T
r=A.c([B.aP,new A.k(s+r,B.c,a5,a5)],n)
if(i.length!==0)r.push(new A.k("Das Programm ist \xe4lter als die Daten: Es nennt "+B.b.B(i,", ")+", was es hier nicht mehr gibt. \xbbNeu erzeugen\xab schreibt es f\xfcr den Stand von jetzt.",B.p,a5,a5))
s=A.c([],n)
if(J.j(b2.h(0,b0),!0))s.push(new A.f("check",a5,a5,B.d,a5,"Pr\xfcfen",new A.zx(b3,p),"check.py des Programms ausf\xfchren: jeden Wert gegen die Mappe",!1,!1,a5,a5,B.c))
i=b2.h(0,"url")!=null?"Herunterladen":"Ordner zeigen"
s.push(new A.f("program.deliver",a5,a5,B.d,a5,i,new A.zy(b3,b2),a5,!1,!1,a5,a5,B.c))
s.push(new A.f("remake",a5,a5,B.d,a5,"Neu erzeugen \u2026",b3.gP()?new A.zz(b3):a5,a5,!1,!1,a5,a5,B.c))
i=b3.c
if(i.c!=null)s.push(b3.d1("alle Tabellen",new A.a7(i.a,B.F,a5)))
s.push(new A.f("for.developers",a5,a5,B.d,a5,"F\xfcr Entwickler und Agenten",new A.zA(b3),"Wo das Programm liegt, wie es geschrieben ist und wie man es weiterbaut",b3.bw,!1,a5,a5,B.c))
r.push(new A.O(B.y,s,a5))
if(b3.bw)r.push(new A.O(B.S,A.c([new A.k("Ordner: "+A.b(b2.h(0,"folder"))+" \xb7 "+A.b(p.$2(a6,"polars"))+" lesbar geschrieben, "+A.b(p.$2(a6,"plan"))+" als \xdcbersetzung des Rechenkerns.",B.k,a5,a5),B.eo],n),a5))
s=A.c(["Tabelle","Spalte oder Zelle","Formel","Stand","Gepr\xfcft"],m)
if(b3.bw)s.push("Zeile")
m=A.c([],t.G)
for(i=o.length,h=0;h<o.length;o.length===i||(0,A.p)(o),++h){b=o[h]
f=A.b(b.h(0,a8))
e=A.b(b.h(0,a7))
if(b.h(0,"logic")!=null){a=b.h(0,"logic")
a0=A.b(a)
a1=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
a=a1.b.test(a0)||B.a.q(a0,"pl.col(")?A.b(a):A.bf(A.b(a),b3.gaf(),!0,!0)}else a=A.b(b.h(0,"formula"))
a0=B.bT.h(0,b.h(0,a6))
if(a0==null)a0=A.b(b.h(0,a6))
a1=J.j(b.h(0,a6),"rest")?B.P:B.U
a2=b.h(0,b1)==null?B.bW.h(0,b.h(0,a6)):A.cg(b.h(0,b1))
a3=B.bV.h(0,b.h(0,a9))
if(a3==null)a3="\u2013"
a4=J.j(b.h(0,a9),"differs")?B.p:B.c
a4=A.c([new A.k(f,B.c,a5,a5),new A.f(a5,a5,a5,B.d,a5,e,new A.zB(b3,b),a5,!1,!0,a5,a5,B.c),new A.k(a,B.T,a5,a5),new A.k(a0,a1,a2,a5),new A.k(a3,a4,a5,a5)],n)
if(b3.bw)a4.push(new A.k(A.b(b.h(0,"line")),B.c,a5,a5))
m.push(new A.aU(a4,A.b(b.h(0,a8))+"/"+A.b(b.h(0,a7))===l))}r.push(new A.bc(s,m,!0))
if(k!=null){s=A.b(k.h(0,a8))
m=A.b(k.h(0,a7))
i=b3.bw?": port/calc.py, Zeile "+A.b(k.h(0,"line")):", wie das Programm es rechnet"
i=A.c([new A.k(s+" \xb7 "+m+i,B.m,a5,a5)],n)
if(k.h(0,b1)!=null)i.push(new A.k(A.cg(k.h(0,b1)),B.k,a5,a5))
i.push(new A.k(A.b(k.h(0,"code")),B.a4,a5,a5))
B.b.u(r,i)}return A.c([new A.O(B.x,r,a5)],n)},
hd(a){return A.Ja(a)},
Ja(a){var s=0,r=A.v(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e,d
var $async$hd=A.w(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:f=a.gU()
if(a.p1!=="query"||f==null||f.h(0,"derived")==null){a.seO(null)
s=1
break}k=t.N
j=t.z
n=t.f.a(f.h(0,"derived")).G(0,k,j)
i=A.dU(n)
h=a.R8
if(h==null)h=i.length-1
m=B.e.aq(h,0,i.length-1)+1
p=4
d=a
s=7
return A.i(a.a.$2("query_preview",A.e(["store",a.c.a,"name",f.h(0,"name"),"spec",n,"upto",m,"limit",8],k,j)),$async$hd)
case 7:d.seO(c)
p=2
s=6
break
case 4:p=3
e=o.pop()
l=A.ae(e)
a.seO(A.e(["error",A.b(l)],k,j))
s=6
break
case 3:s=2
break
case 6:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$hd,r)},
jL(a,b,c){var s=0,r=A.v(t.H),q,p,o,n,m,l
var $async$jL=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:p=t.N
o=t.z
n=t.f.a(a.gU().h(0,"derived")).G(0,p,o)
m=a.c
l=A.x(p,o)
l.j(0,"steps",b)
q=n.h(0,"chart")
if(q!=null)l.j(0,"chart",q)
s=2
return A.i(a.L("derive",A.e(["name",m.c,"spec",l],p,o),new A.zL(c)),$async$jL)
case 2:return A.t(null,r)}})
return A.u($async$jL,r)},
Jb(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=null,b0="error",b1="rows",b2=b3.gU()
if(b2==null||b2.h(0,"derived")==null)return B.bp
s=t.f
r=A.dU(s.a(b2.h(0,"derived")).G(0,t.N,t.z))
q=b3.R8
if(q==null)q=r.length-1
p=B.e.aq(q,0,r.length-1)
o=b3.RG
q=o==null
n=A.G(q?a9:o.h(0,"steps"))
m=new A.zH(b3)
l=t.T
k=A.c([B.eu],l)
for(j=t.P,i=A.aO(r,0,j),h=J.a0(i.a),g=i.b,i=new A.a4(h,g,A.z(i).i("a4<1>"));i.m();){f={}
e=i.c
e=e>=0?new A.C(g+e,h.gp()):A.W(A.af())
f.a=f.b=null
d=f.b=e.a
c=e.b
f.a=c
e=A.DM(c)
b=A.cU(n,d,j)
A:{a=s.b(b)
if(a)a0=b.h(0,b0)!=null
else a0=!1
if(a0){a="Fehler"
break A}if(a){a=A.b(b.h(0,b1))+" Z."
break A}a=a9
break A}a=A.c([new A.f("query.step",a9,a9,B.d,a9,""+(d+1)+". "+e,new A.zI(f,b3),a9,d===p,!0,a9,a,B.c)],l)
if(f.b>1)a.push(new A.f("query.up",a9,a9,B.d,a9,"\u2191",new A.zJ(f,b3,m,r),"Eine Stelle fr\xfcher",!1,!1,a9,a9,B.c))
if(f.b>0)a.push(new A.f("query.remove",a9,a9,B.d,a9,"\u2715",new A.zK(f,b3,m,r),"Diesen Schritt entfernen",!1,!1,a9,a9,B.c))
k.push(new A.O(B.j,a,a9))}k.push(new A.f("query.add",a9,a9,A.Jc(b3,r,p),a9,"+ Schritt",a9,a9,!1,!1,a9,a9,B.c))
if((q?a9:o.h(0,b0))!=null)k.push(new A.k(A.b(o.h(0,b0)),B.p,a9,a9))
a1=A.cU(n,p,j)
if(s.b(a1)){i=a1.h(0,b0)!=null
a2=a1}else{a2=a9
i=!1}if(i)k.push(new A.k("Schritt "+(p+1)+": "+A.b(a2.h(0,b0)),B.p,a9,a9))
a3=A.cU(n,p,j)
if(s.b(a3)){s=a3.h(0,b1)!=null
a2=a3}else{a2=a9
s=!1}if(s){s=A.aS(a2.h(0,b1))
j=s===1?"Zeile":"Zeilen"
j=A.c([new A.k("Nach Schritt "+(p+1)+": "+(A.b(s)+" "+j),B.n,a9,a9)],l)
a4=A.G(q?a9:o.h(0,b1))
s=a4.length
if(s!==0){s=A.c([],t.s)
for(q=A.G(a2.h(0,"columns")),i=q.length,a5=0;a5<q.length;q.length===i||(0,A.p)(q),++a5)s.push(A.b(q[a5].h(0,"name")))
q=A.c([],t.G)
for(i=a4.length,a5=0;a5<a4.length;a4.length===i||(0,A.p)(a4),++a5){a6=a4[a5]
h=A.c([],l)
for(g=A.G(a2.h(0,"columns")),e=g.length,a7=0;a7<g.length;g.length===e||(0,A.p)(g),++a7){a8=g[a7]
h.push(new A.k(A.hE(a6.h(0,a8.h(0,"name")),a8.h(0,"dtype")),B.c,a9,a9))}q.push(new A.aU(h,!1))}j.push(new A.bc(s,q,!1))}B.b.u(k,j)}return k},
Jc(a,b,c){var s,r,q,p,o=null,n=A.c([],t.s),m=a.gU()
m=A.G(m==null?o:m.h(0,"columns"))
s=m.length
r=0
for(;r<m.length;m.length===s||(0,A.p)(m),++r){q=m[r]
if(J.j(q.h(0,"derived"),!0))n.push(A.b(q.h(0,"name")))}m=new A.zX(a,b,c)
s=new A.zY(a)
p=new A.A9()
return A.c([new A.f("query.filter",o,o,B.d,o,"Zeilen filtern \u2026",new A.zZ(a,s,m,n),o,!1,!1,o,o,B.c),new A.f("query.add.column",o,o,B.d,o,"Benutzerdefinierte Spalte \u2026",new A.A_(a,s,m),o,!1,!1,o,o,B.c),new A.f("query.select",o,o,B.d,o,"Spalten ausw\xe4hlen \u2026",new A.A0(a,s,n,m,p),o,!1,!1,o,o,B.c),new A.f("query.drop",o,o,B.d,o,"Spalten entfernen \u2026",new A.A1(a,s,m,p),o,!1,!1,o,o,B.c),new A.f("query.rename",o,o,B.d,o,"Umbenennen \u2026",new A.A2(a,s,p,m),o,!1,!1,o,o,B.c),new A.f("query.sort",o,o,B.d,o,"Sortieren \u2026",new A.A3(a,s,m),o,!1,!1,o,o,B.c),new A.f("query.group",o,o,B.d,o,"Gruppieren nach \u2026",new A.A4(a,s,m,p),o,!1,!1,o,o,B.c),new A.f("query.join",o,o,B.d,o,"Abfragen zusammenf\xfchren \u2026",new A.A5(a,s,p,m),o,!1,!1,o,o,B.c),new A.f("query.concat",o,o,B.d,o,"Abfragen anf\xfcgen \u2026",new A.A6(a,s,m,p),o,!1,!1,o,o,B.c),new A.f("query.head",o,o,B.d,o,"Erste Zeilen beibehalten \u2026",new A.A7(a,s,m),o,!1,!1,o,o,B.c),new A.f("query.unique",o,o,B.d,o,"Duplikate entfernen",new A.A8(a,m),o,!1,!1,o,o,B.c)],t.h)},
jK(a,b){var s=0,r=A.v(t.H),q
var $async$jK=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:q=t.N
s=2
return A.i(A.c9(a,b+"_Abfrage",A.e(["steps",A.c([A.e(["op","source","table",b],q,q)],t.r)],q,t.z)),$async$jK)
case 2:a.p1="query"
a.R8=null
s=3
return A.i(A.hd(a),$async$jK)
case 3:return A.t(null,r)}})
return A.u($async$jK,r)},
dU(a){var s,r,q,p="join",o="filter",n="values",m="group"
if(t.j.b(a.h(0,"steps")))return A.G(a.h(0,"steps"))
s=A.c([],t.t)
if(a.h(0,"source")!=null)s.push(A.e(["op","source","table",a.h(0,"source")],t.N,t.z))
r=t.Y.a(a.h(0,p))
if((r==null?null:r.h(0,"table"))!=null){r=t.N
q=A.x(r,t.z)
q.j(0,"op",p)
q.u(0,t.f.a(a.h(0,p)).G(0,r,t.X))
s.push(q)}r=a.h(0,o)
if(B.a.v(A.b(r==null?"":r)).length!==0){r=A.x(t.N,t.z)
r.j(0,"op",o)
r.j(0,"when",a.h(0,o))
q=a.h(0,"filter_text")
if(q!=null)r.j(0,"text",q)
s.push(r)}if(A.G(a.h(0,n)).length===0){r=t.g.a(a.h(0,m))
r=J.db(r==null?B.l:r)}else r=!0
if(r){r=A.x(t.N,t.z)
r.j(0,"op",m)
q=a.h(0,m)
r.j(0,"by",q==null?B.u:q)
q=a.h(0,n)
r.j(0,n,q==null?B.u:q)
q=a.h(0,"every")
if(q!=null)r.j(0,"every",q)
s.push(r)}r=t.g.a(a.h(0,"sort"))
if(J.db(r==null?B.l:r))s.push(A.e(["op","sort","by",a.h(0,"sort")],t.N,t.z))
return s},
G4(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f
if(!t.j.b(a.h(0,"steps")))return a
s=A.dU(a)
for(r=s.length,q=-1,p=0;p<s.length;s.length===r||(0,A.p)(s),++p,q=o){o=B.b.aw(B.bR,A.b(s[p].h(0,"op")))
if(o<=q)return null}r=new A.Cq(s)
n=t.N
m=t.z
l=A.x(n,m)
k=r.$1("source")
l.j(0,"source",k==null?null:J.a5(k,"table"))
j=r.$1("join")
if(j!=null)l.j(0,"join",A.e(["table",j.h(0,"table"),"on",j.h(0,"on")],n,m))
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
DM(a){var s,r,q,p,o="columns",n="column",m="by"
t.P.a(a)
s=new A.CG()
switch(a.h(0,"op")){case"source":r="Quelle: "+A.b(a.h(0,"table"))
break
case"join":r="Verbunden mit "+A.b(a.h(0,"table"))
break
case"filter":r=a.h(0,"text")
r="Gefilterte Zeilen: "+A.b(r==null?a.h(0,"when"):r)
break
case"add":r="Spalte "+A.b(a.h(0,"name"))+" hinzugef\xfcgt"
break
case"select":r="Spalten gew\xe4hlt: "+A.b(s.$1(a.h(0,o)))
break
case"drop":r="Spalten entfernt: "+A.b(s.$1(a.h(0,o)))
break
case"rename":r=A.c([],t.s)
q=t.Y.a(a.h(0,o))
q=(q==null?B.Q:q).gac()
q=q.gD(q)
while(q.m()){p=q.gp()
r.push(A.b(p.a)+" \u2192 "+A.b(p.b))}r="Umbenannt: "+B.b.B(r,", ")
break
case"cast":r="Typ von "+A.b(a.h(0,n))+": "+A.bL(A.b(a.h(0,"dtype")))
break
case"group":r=J.aq(s.$1(a.h(0,m)))===0?"Zusammengefasst":"Gruppiert nach "+A.b(s.$1(a.h(0,m)))
break
case"unnest":r="Struktur "+A.b(a.h(0,n))+" aufgel\xf6st"
break
case"nest":r="Struktur "+A.b(a.h(0,"into"))+" gebildet"
break
case"explode":r="Liste "+A.b(a.h(0,n))+" in Zeilen"
break
case"implode":r="Zu Listen je "+A.b(s.$1(a.h(0,m)))
break
case"split":r="Spalte "+A.b(a.h(0,n))+" geteilt"
break
case"unpivot":r="Entpivotiert: "+A.b(s.$1(a.h(0,"on")))
break
case"pivot":r="Pivotiert: "+A.b(a.h(0,"on"))
break
case"sort":r="Sortiert: "+A.b(s.$1(a.h(0,m)))
break
case"unique":r="Duplikate entfernt"
break
case"head":r="Erste "+A.b(a.h(0,"n"))+" Zeilen"
break
case"concat":r="Angef\xfcgt: "+A.b(s.$1(a.h(0,"tables")))
break
default:r=A.b(a.h(0,"op"))
break}return r},
Ly(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f=A.k_(a.a,!0),e=a.b
A:{s=null
if(e!=null){s=A.c([],t.kN)
for(r=e.a,q=r.length,p=t.bW,o=0;o<r.length;r.length===q||(0,A.p)(r),++o){n=r[o]
m=A.c([],p)
for(l=n.b,k=l.length,j=0;j<l.length;l.length===k||(0,A.p)(l),++j){i=l[j]
h=A.k_(i.b,!1)
g=h.length
if(g!==0)m.push(new A.aj(i.a,h))}s.push(new A.aP(n.a,m,n.c,n.d,n.e))}s=new A.dv(s,e.b,e.c)
break A}break A}r=A.k_(a.c,!1)
q=A.k_(a.d,!1)
p=A.c([],t.h)
for(m=a.e,l=m.length,o=0;o<m.length;m.length===l||(0,A.p)(m),++o){k=A.jY(m[o])
if(k!=null)p.push(k)}return new A.iO(f,s,r,q,p,a.f,a.r)},
jY(a){var s,r,q,p,o,n=null,m=a.a
if(m!=null&&!B.cY.q(0,m))return n
s=A.c([],t.h)
for(r=a.d,q=r.length,p=0;o=r.length,p<o;r.length===q||(0,A.p)(r),++p){o=A.jY(r[p])
if(o!=null)s.push(o)}r=a.r
if(r==null&&o!==0&&!new A.y(s,t.cj.a(new A.AN()),t.mX).gD(0).m())return n
return new A.f(m,a.b,n,s,n,a.f,r,a.w,a.x,a.y,a.z,a.Q,a.as)},
k_(a,b){var s,r,q,p=A.c([],t.T)
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.p)(a),++r){q=A.Ks(a[r],b)
if(q!=null)p.push(q)}return p},
Ks(a,b){var s,r,q,p,o,n,m,l,k,j,i,h=null
A:{if(a instanceof A.f){s=A.jY(a)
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
r=new A.k(s,r,a.y,h)
s=r}break A}if(a instanceof A.O){s=new A.O(a.a,A.k_(a.b,b),h)
break A}s=a instanceof A.bF
if(s){r=b
o=a}else{o=r
r=!1}if(r){s=o
break A}n={}
n.a=null
if(s){n.a=a
s=a.a
r=A.F(s)
r=A.X(new A.y(s,r.i("A(1)").a(new A.Bm(n)),r.i("y<1>")),t.O)
s=r==null?h:r.b
s=new A.k(s==null?"":s,B.h,h,h)
break A}if(a instanceof A.ea){s=new A.k(a.a,B.k,h,h)
break A}m={}
m.a=null
if(a instanceof A.dg){m.a=a
s=A.c([],t.iT)
for(r=a.a,q=r.length,l=0;l<r.length;r.length===q||(0,A.p)(r),++l){k=r[l]
if(!k.f)s.push(new A.bP(k.a,k.b,k.c,k.d,h,!1,B.d,k.w,k.x,k.y,k.z,k.Q,k.as,k.at,k.ax,k.ay))}r=m.a
q=r.x
q=q==null?h:A.jY(q)
j=m.a
i=j.d==null?h:new A.Bn(m)
r=A.CT(new A.Bo(m),s,j.z,j.Q,h,r.w,!1,j.ax,r.f,i,q,j.y,h,r.b,h)
s=r
break A}s=a
break A}return s},
fy:function fy(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=!1},
hL:function hL(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,a0,a1,a2){var _=this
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
_.RG=_.R8=null
_.rx=m
_.ry=n
_.to=0
_.x1=o
_.y1=_.xr=_.x2=null
_.y2=p
_.he=!1
_.df=""
_.cn=_.ap=null
_.dg=q
_.er=_.co=null
_.es=""
_.eu=_.dh=null
_.cp=_.bw=!1
_.ev=_.bN=null
_.bi=0
_.ew=r
_.aT=null
_.di=s
_.dj=a0
_.dk=a1
_.ex=null
_.cq=a2},
ke:function ke(a){this.a=a},
kf:function kf(a){this.a=a},
kn:function kn(a,b){this.a=a
this.b=b},
kr:function kr(a){this.a=a},
kj:function kj(a,b){this.a=a
this.b=b},
ki:function ki(a,b){this.a=a
this.b=b},
kg:function kg(){},
kp:function kp(){},
kq:function kq(a){this.a=a},
ko:function ko(a){this.a=a},
kk:function kk(){},
kh:function kh(a,b){this.a=a
this.b=b},
kl:function kl(){},
km:function km(a){this.a=a},
ly:function ly(a){this.a=a},
lz:function lz(a){this.a=a},
ls:function ls(a,b,c){this.a=a
this.b=b
this.c=c},
lr:function lr(a,b,c){this.a=a
this.b=b
this.c=c},
lt:function lt(a,b){this.a=a
this.b=b},
lq:function lq(a,b){this.a=a
this.b=b},
lu:function lu(a,b){this.a=a
this.b=b},
lp:function lp(a,b){this.a=a
this.b=b},
lv:function lv(a,b,c){this.a=a
this.b=b
this.c=c},
lo:function lo(a,b,c){this.a=a
this.b=b
this.c=c},
lE:function lE(a){this.a=a},
lF:function lF(a){this.a=a},
lw:function lw(){},
lA:function lA(a,b){this.a=a
this.b=b},
lB:function lB(){},
lC:function lC(a){this.a=a},
lD:function lD(a){this.a=a},
lx:function lx(){},
kN:function kN(a){this.a=a},
kL:function kL(a){this.a=a},
kM:function kM(a){this.a=a},
ln:function ln(a){this.a=a},
lm:function lm(){},
l5:function l5(a,b){this.a=a
this.b=b},
l4:function l4(a,b){this.a=a
this.b=b},
l6:function l6(a,b){this.a=a
this.b=b},
kv:function kv(a,b){this.a=a
this.b=b},
l3:function l3(a){this.a=a},
kH:function kH(){},
kI:function kI(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
kK:function kK(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
kJ:function kJ(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
kz:function kz(){},
kA:function kA(a){this.a=a},
kB:function kB(a){this.a=a},
kC:function kC(a){this.a=a},
ky:function ky(a,b){this.a=a
this.b=b},
kD:function kD(a,b){this.a=a
this.b=b},
kx:function kx(a,b){this.a=a
this.b=b},
kE:function kE(){},
kF:function kF(){},
kG:function kG(a,b){this.a=a
this.b=b},
kw:function kw(a,b){this.a=a
this.b=b},
l1:function l1(a){this.a=a},
l2:function l2(){},
l0:function l0(){},
kV:function kV(a,b){this.a=a
this.b=b},
kU:function kU(a,b){this.a=a
this.b=b},
kP:function kP(a){this.a=a},
kW:function kW(a){this.a=a},
kT:function kT(a){this.a=a},
kX:function kX(a,b){this.a=a
this.b=b},
kS:function kS(a,b){this.a=a
this.b=b},
kY:function kY(){},
kZ:function kZ(a){this.a=a},
kR:function kR(a){this.a=a},
l_:function l_(a,b){this.a=a
this.b=b},
kQ:function kQ(a,b){this.a=a
this.b=b},
kO:function kO(a){this.a=a},
lb:function lb(a){this.a=a},
lk:function lk(a,b){this.a=a
this.b=b},
ll:function ll(a,b){this.a=a
this.b=b},
lc:function lc(a,b,c){this.a=a
this.b=b
this.c=c},
la:function la(a,b){this.a=a
this.b=b},
ld:function ld(a,b,c){this.a=a
this.b=b
this.c=c},
l9:function l9(a,b){this.a=a
this.b=b},
le:function le(a){this.a=a},
l8:function l8(a){this.a=a},
lf:function lf(a,b,c){this.a=a
this.b=b
this.c=c},
l7:function l7(a,b,c){this.a=a
this.b=b
this.c=c},
lg:function lg(a){this.a=a},
lh:function lh(){},
lj:function lj(a){this.a=a},
li:function li(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ok:function ok(a){this.a=a},
oi:function oi(a){this.a=a},
oj:function oj(a,b){this.a=a
this.b=b},
oe:function oe(a,b,c){this.a=a
this.b=b
this.c=c},
od:function od(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
og:function og(a){this.a=a},
oh:function oh(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
ob:function ob(a,b,c){this.a=a
this.b=b
this.c=c},
of:function of(a,b){this.a=a
this.b=b},
oc:function oc(a,b){this.a=a
this.b=b},
ox:function ox(a){this.a=a},
oy:function oy(a){this.a=a},
oq:function oq(a){this.a=a},
or:function or(a,b){this.a=a
this.b=b},
os:function os(a,b){this.a=a
this.b=b},
ot:function ot(a,b){this.a=a
this.b=b},
ou:function ou(a){this.a=a},
ov:function ov(a){this.a=a},
uK:function uK(a,b,c){this.a=a
this.b=b
this.c=c},
uJ:function uJ(a,b){this.a=a
this.b=b},
v8:function v8(a,b,c){this.a=a
this.b=b
this.c=c},
v9:function v9(a,b){this.a=a
this.b=b},
uI:function uI(a){this.a=a},
oI:function oI(a,b){this.a=a
this.b=b},
oJ:function oJ(a,b){this.a=a
this.b=b},
oE:function oE(a,b,c){this.a=a
this.b=b
this.c=c},
oD:function oD(a,b){this.a=a
this.b=b},
oF:function oF(a,b,c){this.a=a
this.b=b
this.c=c},
oC:function oC(a,b){this.a=a
this.b=b},
oG:function oG(a,b,c){this.a=a
this.b=b
this.c=c},
oB:function oB(a,b){this.a=a
this.b=b},
oH:function oH(a,b,c){this.a=a
this.b=b
this.c=c},
oA:function oA(a,b){this.a=a
this.b=b},
uW:function uW(a,b,c){this.a=a
this.b=b
this.c=c},
uX:function uX(a,b){this.a=a
this.b=b},
uY:function uY(a,b,c){this.a=a
this.b=b
this.c=c},
uZ:function uZ(a,b){this.a=a
this.b=b},
uV:function uV(a){this.a=a},
v_:function v_(a,b){this.a=a
this.b=b},
uU:function uU(a){this.a=a},
v0:function v0(a,b){this.a=a
this.b=b},
uT:function uT(a){this.a=a},
v1:function v1(a,b){this.a=a
this.b=b},
uS:function uS(a){this.a=a},
v2:function v2(a,b){this.a=a
this.b=b},
uR:function uR(a){this.a=a},
v3:function v3(a,b){this.a=a
this.b=b},
uQ:function uQ(a){this.a=a},
v4:function v4(a,b){this.a=a
this.b=b},
uP:function uP(a){this.a=a},
v5:function v5(a,b){this.a=a
this.b=b},
uO:function uO(a){this.a=a},
v6:function v6(a,b,c){this.a=a
this.b=b
this.c=c},
uN:function uN(a,b,c){this.a=a
this.b=b
this.c=c},
v7:function v7(a,b){this.a=a
this.b=b},
uM:function uM(a,b){this.a=a
this.b=b},
uL:function uL(a){this.a=a},
pa:function pa(a,b,c){this.a=a
this.b=b
this.c=c},
pb:function pb(){},
pc:function pc(a,b){this.a=a
this.b=b},
p4:function p4(a,b,c){this.a=a
this.b=b
this.c=c},
p2:function p2(a,b){this.a=a
this.b=b},
p5:function p5(a,b,c){this.a=a
this.b=b
this.c=c},
p1:function p1(a,b){this.a=a
this.b=b},
p6:function p6(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
p0:function p0(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
p3:function p3(){},
p7:function p7(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
p_:function p_(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
p8:function p8(a,b,c){this.a=a
this.b=b
this.c=c},
oZ:function oZ(a,b,c){this.a=a
this.b=b
this.c=c},
p9:function p9(a,b){this.a=a
this.b=b},
oY:function oY(a,b){this.a=a
this.b=b},
oX:function oX(a){this.a=a},
vy:function vy(a){this.a=a},
vw:function vw(a){this.a=a},
uB:function uB(){},
oK:function oK(a){this.a=a},
oz:function oz(a,b){this.a=a
this.b=b},
vv:function vv(a){this.a=a},
tZ:function tZ(a){this.a=a},
uD:function uD(){},
vn:function vn(){},
vo:function vo(a,b){this.a=a
this.b=b},
vk:function vk(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
vl:function vl(a,b){this.a=a
this.b=b},
vj:function vj(a,b){this.a=a
this.b=b},
vm:function vm(a,b,c){this.a=a
this.b=b
this.c=c},
oU:function oU(a){this.a=a},
oV:function oV(a){this.a=a},
oW:function oW(){},
u_:function u_(){},
u0:function u0(a){this.a=a},
vt:function vt(a,b){this.a=a
this.b=b},
vu:function vu(a,b,c){this.a=a
this.b=b
this.c=c},
vp:function vp(a,b,c){this.a=a
this.b=b
this.c=c},
vq:function vq(a,b,c){this.a=a
this.b=b
this.c=c},
vr:function vr(a,b){this.a=a
this.b=b},
vs:function vs(a){this.a=a},
u5:function u5(a){this.a=a},
uk:function uk(a){this.a=a},
ul:function ul(a){this.a=a},
uo:function uo(a){this.a=a},
uq:function uq(a,b){this.a=a
this.b=b},
ur:function ur(a,b,c){this.a=a
this.b=b
this.c=c},
um:function um(a,b){this.a=a
this.b=b},
u3:function u3(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
u4:function u4(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
up:function up(a,b,c){this.a=a
this.b=b
this.c=c},
un:function un(){},
u6:function u6(){},
u7:function u7(){},
uc:function uc(a){this.a=a},
ud:function ud(a,b,c){this.a=a
this.b=b
this.c=c},
ue:function ue(a,b,c){this.a=a
this.b=b
this.c=c},
uf:function uf(a,b,c){this.a=a
this.b=b
this.c=c},
uh:function uh(a,b,c){this.a=a
this.b=b
this.c=c},
ug:function ug(a,b){this.a=a
this.b=b},
ui:function ui(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
u1:function u1(a){this.a=a},
u2:function u2(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
uj:function uj(a,b,c){this.a=a
this.b=b
this.c=c},
u8:function u8(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
u9:function u9(a,b,c){this.a=a
this.b=b
this.c=c},
ua:function ua(){},
ub:function ub(a){this.a=a},
tK:function tK(a){this.a=a},
tL:function tL(a){this.a=a},
tO:function tO(a,b){this.a=a
this.b=b},
r3:function r3(a){this.a=a},
r2:function r2(){},
tP:function tP(){},
r1:function r1(a){this.a=a},
to:function to(a,b){this.a=a
this.b=b},
tp:function tp(a,b){this.a=a
this.b=b},
tq:function tq(a){this.a=a},
tr:function tr(a){this.a=a},
pX:function pX(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o){var _=this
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
q3:function q3(a,b){this.a=a
this.b=b},
q2:function q2(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
q5:function q5(a,b){this.a=a
this.b=b},
q4:function q4(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
q1:function q1(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
q6:function q6(a){this.a=a},
q7:function q7(a,b,c){this.a=a
this.b=b
this.c=c},
q8:function q8(a,b){this.a=a
this.b=b},
q0:function q0(a){this.a=a},
qa:function qa(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
q9:function q9(a,b,c,d,e,f,g,h,i){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i},
pY:function pY(a,b,c){this.a=a
this.b=b
this.c=c},
pZ:function pZ(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
q_:function q_(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
tJ:function tJ(a){this.a=a},
tN:function tN(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
tM:function tM(a){this.a=a},
tQ:function tQ(a,b,c){this.a=a
this.b=b
this.c=c},
tY:function tY(a,b,c){this.a=a
this.b=b
this.c=c},
tV:function tV(a,b,c){this.a=a
this.b=b
this.c=c},
tU:function tU(a,b){this.a=a
this.b=b},
tW:function tW(a,b,c){this.a=a
this.b=b
this.c=c},
tT:function tT(a,b,c){this.a=a
this.b=b
this.c=c},
tR:function tR(){},
tX:function tX(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
tS:function tS(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qJ:function qJ(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
r_:function r_(a){this.a=a},
r0:function r0(a,b){this.a=a
this.b=b},
qY:function qY(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
qS:function qS(a,b){this.a=a
this.b=b},
qR:function qR(a,b,c){this.a=a
this.b=b
this.c=c},
qT:function qT(a,b){this.a=a
this.b=b},
qQ:function qQ(a,b,c){this.a=a
this.b=b
this.c=c},
qU:function qU(a,b){this.a=a
this.b=b},
qP:function qP(a,b,c){this.a=a
this.b=b
this.c=c},
qL:function qL(a,b){this.a=a
this.b=b},
qV:function qV(a,b){this.a=a
this.b=b},
qO:function qO(a,b,c){this.a=a
this.b=b
this.c=c},
qK:function qK(a){this.a=a},
qW:function qW(a,b,c){this.a=a
this.b=b
this.c=c},
qN:function qN(a,b,c){this.a=a
this.b=b
this.c=c},
qX:function qX(a,b,c){this.a=a
this.b=b
this.c=c},
qM:function qM(a,b,c){this.a=a
this.b=b
this.c=c},
qZ:function qZ(a){this.a=a},
ts:function ts(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
tB:function tB(a,b){this.a=a
this.b=b},
tA:function tA(a,b){this.a=a
this.b=b},
tC:function tC(a,b){this.a=a
this.b=b},
tz:function tz(a,b){this.a=a
this.b=b},
tD:function tD(a,b){this.a=a
this.b=b},
ty:function ty(a,b){this.a=a
this.b=b},
tE:function tE(a,b){this.a=a
this.b=b},
tx:function tx(a,b){this.a=a
this.b=b},
tF:function tF(a,b,c){this.a=a
this.b=b
this.c=c},
tw:function tw(a,b,c){this.a=a
this.b=b
this.c=c},
tG:function tG(a,b,c){this.a=a
this.b=b
this.c=c},
tv:function tv(a,b,c){this.a=a
this.b=b
this.c=c},
tH:function tH(a,b,c){this.a=a
this.b=b
this.c=c},
tu:function tu(a,b,c){this.a=a
this.b=b
this.c=c},
tI:function tI(a,b,c){this.a=a
this.b=b
this.c=c},
tt:function tt(a,b,c){this.a=a
this.b=b
this.c=c},
r4:function r4(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,a0,a1,a2,a3){var _=this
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
rJ:function rJ(a){this.a=a},
tn:function tn(a){this.a=a},
rK:function rK(a,b){this.a=a
this.b=b},
rL:function rL(a,b){this.a=a
this.b=b},
rW:function rW(a,b){this.a=a
this.b=b},
t6:function t6(a,b){this.a=a
this.b=b},
rC:function rC(a,b){this.a=a
this.b=b},
th:function th(a,b,c){this.a=a
this.b=b
this.c=c},
rB:function rB(a,b,c){this.a=a
this.b=b
this.c=c},
ti:function ti(a,b,c){this.a=a
this.b=b
this.c=c},
rA:function rA(a,b,c){this.a=a
this.b=b
this.c=c},
tj:function tj(a,b){this.a=a
this.b=b},
rz:function rz(a,b){this.a=a
this.b=b},
tk:function tk(a,b){this.a=a
this.b=b},
ry:function ry(a,b){this.a=a
this.b=b},
tl:function tl(a,b){this.a=a
this.b=b},
rx:function rx(a,b){this.a=a
this.b=b},
tm:function tm(a,b,c){this.a=a
this.b=b
this.c=c},
rv:function rv(a,b,c){this.a=a
this.b=b
this.c=c},
rM:function rM(a,b){this.a=a
this.b=b},
ru:function ru(a,b){this.a=a
this.b=b},
rN:function rN(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rt:function rt(a,b,c){this.a=a
this.b=b
this.c=c},
rO:function rO(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rs:function rs(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rP:function rP(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rr:function rr(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rQ:function rQ(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
rq:function rq(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
rR:function rR(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
rp:function rp(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
rS:function rS(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ro:function ro(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rT:function rT(a,b){this.a=a
this.b=b},
rn:function rn(a,b){this.a=a
this.b=b},
rU:function rU(a,b){this.a=a
this.b=b},
rm:function rm(a,b){this.a=a
this.b=b},
rV:function rV(a,b){this.a=a
this.b=b},
rk:function rk(a,b){this.a=a
this.b=b},
rX:function rX(a,b,c){this.a=a
this.b=b
this.c=c},
rj:function rj(a,b,c){this.a=a
this.b=b
this.c=c},
r7:function r7(a,b){this.a=a
this.b=b},
rY:function rY(a,b,c){this.a=a
this.b=b
this.c=c},
ri:function ri(a,b,c){this.a=a
this.b=b
this.c=c},
r6:function r6(a,b){this.a=a
this.b=b},
rZ:function rZ(a,b,c){this.a=a
this.b=b
this.c=c},
rh:function rh(a,b,c){this.a=a
this.b=b
this.c=c},
t_:function t_(a,b){this.a=a
this.b=b},
rg:function rg(a,b){this.a=a
this.b=b},
t0:function t0(a,b){this.a=a
this.b=b},
rf:function rf(a,b){this.a=a
this.b=b},
t1:function t1(a,b){this.a=a
this.b=b},
re:function re(a,b){this.a=a
this.b=b},
t2:function t2(a,b){this.a=a
this.b=b},
rd:function rd(a,b){this.a=a
this.b=b},
t3:function t3(a,b){this.a=a
this.b=b},
rc:function rc(a,b){this.a=a
this.b=b},
t4:function t4(a,b){this.a=a
this.b=b},
rb:function rb(a,b){this.a=a
this.b=b},
t5:function t5(a,b){this.a=a
this.b=b},
rI:function rI(a,b){this.a=a
this.b=b},
t7:function t7(a,b){this.a=a
this.b=b},
rH:function rH(a,b){this.a=a
this.b=b},
t8:function t8(a,b){this.a=a
this.b=b},
rG:function rG(a,b){this.a=a
this.b=b},
t9:function t9(a,b,c){this.a=a
this.b=b
this.c=c},
rF:function rF(a,b,c){this.a=a
this.b=b
this.c=c},
ta:function ta(a,b,c){this.a=a
this.b=b
this.c=c},
rE:function rE(a,b,c){this.a=a
this.b=b
this.c=c},
tb:function tb(a,b){this.a=a
this.b=b},
rD:function rD(a,b){this.a=a
this.b=b},
r5:function r5(a){this.a=a},
tc:function tc(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rw:function rw(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
td:function td(a,b,c){this.a=a
this.b=b
this.c=c},
rl:function rl(a,b,c){this.a=a
this.b=b
this.c=c},
te:function te(a,b,c){this.a=a
this.b=b
this.c=c},
ra:function ra(a,b,c){this.a=a
this.b=b
this.c=c},
tf:function tf(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
r9:function r9(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
tg:function tg(a,b,c){this.a=a
this.b=b
this.c=c},
r8:function r8(a,b,c){this.a=a
this.b=b
this.c=c},
qb:function qb(a,b){this.a=a
this.b=b},
pP:function pP(a,b){this.a=a
this.b=b},
pj:function pj(){},
qc:function qc(a){this.a=a},
qd:function qd(a,b){this.a=a
this.b=b},
pO:function pO(a,b){this.a=a
this.b=b},
qo:function qo(a){this.a=a},
pN:function pN(a){this.a=a},
qz:function qz(a,b){this.a=a
this.b=b},
pM:function pM(a,b){this.a=a
this.b=b},
pi:function pi(a,b){this.a=a
this.b=b},
qD:function qD(a){this.a=a},
pL:function pL(a){this.a=a},
ph:function ph(a){this.a=a},
qE:function qE(a){this.a=a},
pK:function pK(a){this.a=a},
pg:function pg(a){this.a=a},
qF:function qF(a,b,c){this.a=a
this.b=b
this.c=c},
pJ:function pJ(a,b,c){this.a=a
this.b=b
this.c=c},
qG:function qG(a){this.a=a},
pI:function pI(a){this.a=a},
pr:function pr(){},
qH:function qH(a){this.a=a},
pH:function pH(a){this.a=a},
pq:function pq(){},
qI:function qI(a){this.a=a},
pG:function pG(a){this.a=a},
pp:function pp(){},
qe:function qe(a){this.a=a},
qf:function qf(a,b,c){this.a=a
this.b=b
this.c=c},
pE:function pE(a,b,c){this.a=a
this.b=b
this.c=c},
po:function po(a){this.a=a},
qg:function qg(a){this.a=a},
qh:function qh(a){this.a=a},
qi:function qi(a,b){this.a=a
this.b=b},
pD:function pD(a,b){this.a=a
this.b=b},
pn:function pn(){},
qj:function qj(a){this.a=a},
qk:function qk(a,b){this.a=a
this.b=b},
pC:function pC(a,b){this.a=a
this.b=b},
ql:function ql(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pB:function pB(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qm:function qm(a){this.a=a},
qn:function qn(a){this.a=a},
qp:function qp(a){this.a=a},
pA:function pA(a,b){this.a=a
this.b=b},
qq:function qq(a,b){this.a=a
this.b=b},
pz:function pz(a,b){this.a=a
this.b=b},
qr:function qr(a){this.a=a},
py:function py(a){this.a=a},
qs:function qs(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){var _=this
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
pR:function pR(a){this.a=a},
pS:function pS(a){this.a=a},
px:function px(a,b,c){this.a=a
this.b=b
this.c=c},
pT:function pT(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pU:function pU(a){this.a=a},
pV:function pV(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pm:function pm(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
pW:function pW(a,b){this.a=a
this.b=b},
pl:function pl(a,b,c){this.a=a
this.b=b
this.c=c},
pw:function pw(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pf:function pf(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pv:function pv(a,b){this.a=a
this.b=b},
pk:function pk(a,b,c){this.a=a
this.b=b
this.c=c},
qu:function qu(){},
qt:function qt(a){this.a=a},
pQ:function pQ(a,b){this.a=a
this.b=b},
qC:function qC(a){this.a=a},
qv:function qv(a,b,c){this.a=a
this.b=b
this.c=c},
pF:function pF(a,b){this.a=a
this.b=b},
pe:function pe(a,b){this.a=a
this.b=b},
qA:function qA(a){this.a=a},
qw:function qw(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qx:function qx(a,b,c){this.a=a
this.b=b
this.c=c},
pu:function pu(){},
pt:function pt(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
pd:function pd(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qB:function qB(a,b){this.a=a
this.b=b},
ps:function ps(a,b){this.a=a
this.b=b},
qy:function qy(a,b,c){this.a=a
this.b=b
this.c=c},
uH:function uH(a,b){this.a=a
this.b=b},
uE:function uE(a){this.a=a},
uF:function uF(){},
vi:function vi(){},
vf:function vf(a,b){this.a=a
this.b=b},
ve:function ve(a,b){this.a=a
this.b=b},
vg:function vg(a){this.a=a},
vd:function vd(a){this.a=a},
vb:function vb(){},
vh:function vh(a){this.a=a},
vc:function vc(a){this.a=a},
va:function va(){},
oO:function oO(){},
oP:function oP(a,b){this.a=a
this.b=b},
oN:function oN(a,b){this.a=a
this.b=b},
oQ:function oQ(a,b){this.a=a
this.b=b},
oM:function oM(a,b){this.a=a
this.b=b},
oR:function oR(a,b){this.a=a
this.b=b},
oL:function oL(a,b){this.a=a
this.b=b},
oS:function oS(a){this.a=a},
oT:function oT(a){this.a=a},
uy:function uy(a,b){this.a=a
this.b=b},
uu:function uu(a,b,c){this.a=a
this.b=b
this.c=c},
uw:function uw(a,b,c){this.a=a
this.b=b
this.c=c},
uv:function uv(a,b){this.a=a
this.b=b},
ux:function ux(a){this.a=a},
uz:function uz(a){this.a=a},
ut:function ut(a){this.a=a},
uA:function uA(a,b,c){this.a=a
this.b=b
this.c=c},
us:function us(a,b,c){this.a=a
this.b=b
this.c=c},
uG:function uG(a){this.a=a},
w5:function w5(a){this.a=a},
w1:function w1(a){this.a=a},
w3:function w3(a){this.a=a},
w6:function w6(){},
w9:function w9(a){this.a=a},
wa:function wa(a){this.a=a},
w8:function w8(a){this.a=a},
wb:function wb(a){this.a=a},
w7:function w7(a){this.a=a},
w4:function w4(a){this.a=a},
vT:function vT(){},
vU:function vU(){},
vV:function vV(){},
vW:function vW(){},
vX:function vX(a){this.a=a},
vY:function vY(a,b){this.a=a
this.b=b},
vZ:function vZ(a,b){this.a=a
this.b=b},
w_:function w_(a){this.a=a},
w0:function w0(a){this.a=a},
w2:function w2(a){this.a=a},
xJ:function xJ(a){this.a=a},
xG:function xG(){},
wn:function wn(a){this.a=a},
wg:function wg(a){this.a=a},
wh:function wh(a){this.a=a},
wi:function wi(a){this.a=a},
wj:function wj(a){this.a=a},
wf:function wf(a){this.a=a},
wk:function wk(a){this.a=a},
wl:function wl(a){this.a=a},
we:function we(a){this.a=a},
wd:function wd(){},
xH:function xH(a){this.a=a},
wx:function wx(a){this.a=a},
wR:function wR(a){this.a=a},
wy:function wy(a){this.a=a},
wz:function wz(a){this.a=a},
wA:function wA(a){this.a=a},
wJ:function wJ(a){this.a=a},
ww:function ww(a){this.a=a},
wK:function wK(a,b){this.a=a
this.b=b},
wv:function wv(a,b){this.a=a
this.b=b},
wL:function wL(a){this.a=a},
wM:function wM(a){this.a=a},
wu:function wu(a){this.a=a},
wN:function wN(a){this.a=a},
wO:function wO(a){this.a=a},
wt:function wt(a,b){this.a=a
this.b=b},
wP:function wP(a){this.a=a},
ws:function ws(a){this.a=a},
wQ:function wQ(a){this.a=a},
wr:function wr(a){this.a=a},
wB:function wB(a){this.a=a},
wq:function wq(a){this.a=a},
wC:function wC(a){this.a=a},
wp:function wp(a,b){this.a=a
this.b=b},
wD:function wD(a){this.a=a},
wE:function wE(a){this.a=a},
wF:function wF(a){this.a=a},
wG:function wG(a){this.a=a},
wH:function wH(a){this.a=a},
wI:function wI(a){this.a=a},
wm:function wm(){},
xI:function xI(a){this.a=a},
xt:function xt(a){this.a=a},
xv:function xv(a){this.a=a},
xw:function xw(a,b){this.a=a
this.b=b},
xx:function xx(){},
xF:function xF(a){this.a=a},
xy:function xy(a){this.a=a},
xu:function xu(a){this.a=a},
xz:function xz(a,b){this.a=a
this.b=b},
xA:function xA(a,b){this.a=a
this.b=b},
xB:function xB(a,b,c){this.a=a
this.b=b
this.c=c},
xC:function xC(a,b){this.a=a
this.b=b},
xD:function xD(a,b){this.a=a
this.b=b},
xE:function xE(a){this.a=a},
wo:function wo(a,b){this.a=a
this.b=b},
xo:function xo(){},
xp:function xp(){},
xq:function xq(a,b){this.a=a
this.b=b},
xs:function xs(a,b){this.a=a
this.b=b},
xn:function xn(a,b,c){this.a=a
this.b=b
this.c=c},
xk:function xk(a,b){this.a=a
this.b=b},
xi:function xi(a,b){this.a=a
this.b=b},
xl:function xl(a,b){this.a=a
this.b=b},
xh:function xh(a,b){this.a=a
this.b=b},
xm:function xm(a,b){this.a=a
this.b=b},
xg:function xg(a,b){this.a=a
this.b=b},
xf:function xf(a){this.a=a},
xr:function xr(a){this.a=a},
xj:function xj(a){this.a=a},
wc:function wc(){},
wT:function wT(a,b){this.a=a
this.b=b},
wS:function wS(a,b){this.a=a
this.b=b},
xd:function xd(a){this.a=a},
xe:function xe(a){this.a=a},
x4:function x4(a){this.a=a},
x3:function x3(a){this.a=a},
xc:function xc(){},
x6:function x6(a,b){this.a=a
this.b=b},
x1:function x1(a,b){this.a=a
this.b=b},
x5:function x5(a,b,c){this.a=a
this.b=b
this.c=c},
x2:function x2(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
x7:function x7(a,b){this.a=a
this.b=b},
x0:function x0(a,b){this.a=a
this.b=b},
x8:function x8(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
wZ:function wZ(a,b,c){this.a=a
this.b=b
this.c=c},
wV:function wV(a,b,c){this.a=a
this.b=b
this.c=c},
x_:function x_(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
wU:function wU(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
x9:function x9(a,b,c){this.a=a
this.b=b
this.c=c},
wY:function wY(a,b,c){this.a=a
this.b=b
this.c=c},
xa:function xa(a,b){this.a=a
this.b=b},
wX:function wX(a,b){this.a=a
this.b=b},
xb:function xb(a){this.a=a},
wW:function wW(a){this.a=a},
yQ:function yQ(a){this.a=a},
yI:function yI(a){this.a=a},
yB:function yB(a,b,c){this.a=a
this.b=b
this.c=c},
yC:function yC(a,b,c){this.a=a
this.b=b
this.c=c},
yD:function yD(a){this.a=a},
yA:function yA(a){this.a=a},
yE:function yE(a,b,c){this.a=a
this.b=b
this.c=c},
yz:function yz(a,b,c){this.a=a
this.b=b
this.c=c},
yF:function yF(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
yy:function yy(a,b,c){this.a=a
this.b=b
this.c=c},
yG:function yG(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
yx:function yx(a,b,c){this.a=a
this.b=b
this.c=c},
yH:function yH(a,b,c){this.a=a
this.b=b
this.c=c},
yw:function yw(a,b){this.a=a
this.b=b},
yM:function yM(a,b){this.a=a
this.b=b},
yL:function yL(a,b){this.a=a
this.b=b},
yP:function yP(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
yN:function yN(a,b){this.a=a
this.b=b},
yK:function yK(a,b){this.a=a
this.b=b},
yO:function yO(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
yJ:function yJ(a,b,c){this.a=a
this.b=b
this.c=c},
Bk:function Bk(a){this.a=a},
zc:function zc(){},
zg:function zg(){},
zf:function zf(){},
zd:function zd(a){this.a=a},
zb:function zb(a){this.a=a},
ze:function ze(a,b){this.a=a
this.b=b},
za:function za(a,b){this.a=a
this.b=b},
zi:function zi(){},
zj:function zj(){},
zk:function zk(){},
zl:function zl(){},
zm:function zm(){},
zn:function zn(){},
z8:function z8(a,b){this.a=a
this.b=b},
z7:function z7(a,b){this.a=a
this.b=b},
z9:function z9(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
z5:function z5(a){this.a=a},
z6:function z6(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
z4:function z4(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zh:function zh(a,b){this.a=a
this.b=b},
z3:function z3(a){this.a=a},
zu:function zu(a){this.a=a},
zt:function zt(a){this.a=a},
zC:function zC(a){this.a=a},
zD:function zD(a,b){this.a=a
this.b=b},
zv:function zv(a){this.a=a},
zw:function zw(a){this.a=a},
zx:function zx(a,b){this.a=a
this.b=b},
zs:function zs(a,b){this.a=a
this.b=b},
zy:function zy(a,b){this.a=a
this.b=b},
zz:function zz(a){this.a=a},
zr:function zr(a){this.a=a},
zA:function zA(a){this.a=a},
zB:function zB(a,b){this.a=a
this.b=b},
zL:function zL(a){this.a=a},
zH:function zH(a){this.a=a},
zI:function zI(a,b){this.a=a
this.b=b},
zG:function zG(a,b){this.a=a
this.b=b},
zJ:function zJ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zF:function zF(a,b,c){this.a=a
this.b=b
this.c=c},
zK:function zK(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zE:function zE(a,b,c){this.a=a
this.b=b
this.c=c},
zX:function zX(a,b,c){this.a=a
this.b=b
this.c=c},
zY:function zY(a){this.a=a},
A9:function A9(){},
zZ:function zZ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zW:function zW(a,b,c){this.a=a
this.b=b
this.c=c},
A_:function A_(a,b,c){this.a=a
this.b=b
this.c=c},
zV:function zV(a,b){this.a=a
this.b=b},
A0:function A0(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
zU:function zU(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
A1:function A1(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zT:function zT(a,b,c){this.a=a
this.b=b
this.c=c},
A2:function A2(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zS:function zS(a,b,c){this.a=a
this.b=b
this.c=c},
A3:function A3(a,b,c){this.a=a
this.b=b
this.c=c},
zR:function zR(a,b){this.a=a
this.b=b},
A4:function A4(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zQ:function zQ(a,b,c){this.a=a
this.b=b
this.c=c},
A5:function A5(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zP:function zP(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
A6:function A6(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zO:function zO(a,b,c){this.a=a
this.b=b
this.c=c},
A7:function A7(a,b,c){this.a=a
this.b=b
this.c=c},
zN:function zN(a,b){this.a=a
this.b=b},
A8:function A8(a,b){this.a=a
this.b=b},
zM:function zM(a){this.a=a},
Cq:function Cq(a){this.a=a},
Cr:function Cr(a){this.a=a},
CG:function CG(){},
AN:function AN(){},
Bm:function Bm(a){this.a=a},
Bo:function Bo(a){this.a=a},
Bn:function Bn(a){this.a=a},
CV(a){return new A.dn(a)},
dn:function dn(a){this.a=a},
dY:function dY(){},
ib:function ib(a,b,c){this.a=a
this.b=b
this.c=c},
mD:function mD(a){this.a=a},
BG(a){var s=Math.abs(a)
if(s>=1e9)return A.b1(A.Dv(a/1e9))+" Mrd."
if(s>=1e6)return A.b1(A.Dv(a/1e6))+" Mio."
return A.b1(A.Dv(a))},
Dv(a){return a===B.f.aX(a)?B.f.aj(a):B.f.aj(a*100)/100},
Ga(a,b){var s,r,q,p,o,n,m
if(b<=a)b=a+1
s=(b-a)/5
r=Math.pow(10,B.f.bO(Math.log(s)/2.302585092994046))
q=t.gk
p=new A.U(A.c([1,2,5,10],q),t.f3.a(new A.CI(r)),t.aN).jY(0,new A.CJ(s))
o=B.f.bO(a/p)*p
n=A.c([],q)
for(q=b+p*1e-9,m=o;m<=q;m+=p)B.b.t(n,B.f.aj(m/p)*p)
if(B.b.ga4(n)<b)B.b.t(n,B.b.ga4(n)+p)
return n},
LB(a){var s,r,q,p,o,n,m,l,k,j,i,h,g=A.F(a),f=g.i("y<1>"),e=A.S(new A.y(a,g.i("A(1)").a(new A.CF()),f),f.i("o.E"))
if(e.length===0)return B.bH
s=B.b.bS(e,B.ah)
r=B.b.bS(e,B.ai)
if(s===r){g=A.BG(s)
f=e.length
return A.c([new A.ay(g,f,A.b1(f))],t.mD)}q=A.Ga(s,r)
if(1>=q.length)return A.h(q,1)
p=(q[1]-q[0])/2
o=B.f.bO(s/p)*p
n=Math.min(B.f.bO((r-o)/p)+1,50)
m=A.bb(n,0,!1,t.S)
for(g=e.length,f=n-1,l=0;l<e.length;e.length===g||(0,A.p)(e),++l){k=Math.min(B.f.bO((e[l]-o)/p),f)
B.b.j(m,k,B.b.h(m,k)+1)}g=A.c([],t.mD)
for(j=0;j<n;j=i){f=A.BG(o+j*p)
i=j+1
k=A.BG(o+i*p)
h=m[j]
g.push(new A.ay(f+" \u2013 "+k,h,A.b1(h)))}return g},
KR(a){var s,r,q,p,o,n,m
switch(a.a.a){case 0:s="Balkendiagramm"
break
case 1:s="Liniendiagramm"
break
case 2:s="Verteilung"
break
default:s=null}r=a.c
q=A.c([],t.s)
for(p=A.ag(r,0,A.aF(12,"count",t.S),A.F(r).c),o=p.$ti,p=new A.R(p,p.gl(0),o.i("R<Q.E>")),o=o.i("Q.E");p.m();){n=p.d
if(n==null)n=o.a(n)
q.push(n.a+": "+n.c)}m=B.b.B(q,"; ")
q=r.length
if(q===0)q=" ohne Werte"
else{q=q>12?" und "+(q-12)+" weitere":""
q=": "+m+q}return s+" \xbb"+a.b+"\xab"+q+"."},
KQ(a5,a6,a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2="soft",a3={},a4=A.c([],t.J)
a4.push(new A.de(8,16,a5.b,"start","text",13,!0))
s=a5.c
if(s.length===0){a4=A.S(a4,t.K)
a4.push(new A.de(a6/2,a7/2,"Keine Werte","middle",a2,11,!1))
return a4}r=A.c([],t.gk)
for(q=s.length,p=0;p<s.length;s.length===q||(0,A.p)(s),++p){o=s[p].b
r.push(isFinite(o)?o:0)}n=A.Ga(Math.min(0,B.b.bS(r,B.ah)),Math.max(0,B.b.bS(r,B.ai)))
a3.a=a3.b=null
q=[56,a6-12,30,a7-34]
m=q[0]
l=q[1]
a3.b=q[2]
a3.a=q[3]
k=new A.BI(a3,n)
for(q=n.length,o=m-6,j=t.fU,p=0;p<n.length;n.length===q||(0,A.p)(n),++p){i=n[p]
h=A.c([new A.C(m,k.$1(i)),new A.C(l,k.$1(i))],j)
B.b.t(a4,new A.f2(h,i===0?a2:"line",1,!1))
h=k.$1(i)
if(typeof h!=="number")return h.cK()
B.b.t(a4,new A.de(o,h+4,A.BG(i),"end",a2,11,!1))}g=s.length
q=l-m
f=q/g
e=Math.max(1,B.f.h9(g*70/q))
d=new A.BH()
for(c=0;c<g;++c)if(B.e.an(c,e)===0){q=a3.a
if(!(c<s.length))return A.h(s,c)
B.b.t(a4,new A.de(m+f*(c+0.5),q+16,d.$1(s[c].a),"middle",a2,11,!1))}b=k.$1(Math.max(0,B.b.gC(n)))
A:{a=a5.a
if(B.a7===a||B.W===a){a0=a===B.W?1:Math.min(f*0.25,12)
for(q=a0/2,o=f-a0,c=0;c<g;++c){if(!(c<r.length))return A.h(r,c)
a1=Math.min(A.KS(k.$1(r[c])),b)
if(!(c<r.length))return A.h(r,c)
j=k.$1(r[c])
if(typeof j!=="number")return j.c_()
B.b.t(a4,new A.hV(m+f*c+q,a1,Math.max(o,1),Math.abs(j-b)))}break A}if(B.am===a){q=A.c([],j)
for(c=0;c<g;++c){if(!(c<r.length))return A.h(r,c)
q.push(new A.C(m+f*(c+0.5),k.$1(r[c])))}B.b.t(a4,new A.f2(q,"t0",2,g<=60))}}return a4},
JS(a){var s=A.a8(a,"&","&amp;")
s=A.a8(s,"<","&lt;")
s=A.a8(s,">","&gt;")
return A.a8(s,'"',"&quot;")},
FN(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g=new A.BJ()
switch(b){case"dark":s=g.$1(new A.BL())
break
case"light":s=g.$1(new A.BM())
break
case"vars":s=g.$1(new A.BN())
break
default:s=A.b(g.$1(new A.BO()))+"@media(prefers-color-scheme:dark){"+A.b(g.$1(new A.BP()))+"}"
break}r=new A.aw("")
q='<svg xmlns="http://www.w3.org/2000/svg" width="'+B.e.am(640,1)+'" height="'+B.e.am(280,1)+'" viewBox="0 0 '+B.e.am(640,1)+" "+B.e.am(280,1)+'" class="xc" role="img">'
r.a=q
s=q+("<title>"+A.JS(A.KR(a))+"</title><style>"+s+' .xc text{font-family:system-ui,-apple-system,"Segoe UI",sans-serif}</style>')
r.a=s
r.a=s+'<rect class="xc-f-bg" width="100%" height="100%"/>'
for(s=A.KQ(a,640,280),q=s.length,p=0;p<s.length;s.length===q||(0,A.p)(s),++p){o=s[p]
if(o instanceof A.hV){n='<rect class="xc-f-t0" x="'+B.f.am(o.a,1)+'" y="'+B.f.am(o.b,1)+'" width="'+B.f.am(o.c,1)+'" height="'+B.f.am(o.d,1)+'"/>'
r.a+=n
continue}if(o instanceof A.f2){n=o.b
m=o.a
l=A.F(m)
l='<polyline class="xc-s-'+n+'" fill="none" stroke-width="'+B.e.am(o.c,1)+'" points="'+new A.U(m,l.i("a(1)").a(new A.BQ()),l.i("U<1,a>")).B(0," ")+'"/>'
l=r.a+=l
if(o.d)for(k=m.length,n='<circle class="xc-f-'+n+'" cx="',j=0;j<m.length;m.length===k||(0,A.p)(m),++j){i=m[j]
l+=n+B.f.am(i.a,1)+'" cy="'+B.f.am(i.b,1)+'" r="3"/>'
r.a=l}continue}if(o instanceof A.de){n=B.f.am(o.a,1)
m=B.f.am(o.b,1)
l=B.e.am(o.f,1)
k=o.r?' font-weight="600"':""
h=A.a8(o.c,"&","&amp;")
h=A.a8(h,"<","&lt;")
h=A.a8(h,">","&gt;")
n='<text class="xc-f-'+o.e+'" x="'+n+'" y="'+m+'" text-anchor="'+o.d+'" font-size="'+l+'"'+k+">"+A.a8(h,'"',"&quot;")+"</text>"
r.a+=n}}s=r.a+="</svg>"
return s.charCodeAt(0)==0?s:s},
hV:function hV(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
f2:function f2(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
de:function de(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
CI:function CI(a){this.a=a},
CJ:function CJ(a){this.a=a},
CF:function CF(){},
BI:function BI(a,b){this.a=a
this.b=b},
BH:function BH(){},
BJ:function BJ(){},
BK:function BK(a){this.a=a},
BL:function BL(){},
BM:function BM(){},
BN:function BN(){},
BO:function BO(){},
BP:function BP(){},
BQ:function BQ(){},
hW:function hW(a,b,c){var _=this
_.a=a
_.b=b
_.e=_.d=_.c=null
_.f=0
_.r=c},
br:function br(a,b){this.a=a
this.b=b},
mg:function mg(a,b,c,d){var _=this
_.a=a
_.b=b
_.d=_.c=0
_.e=c
_.f=0
_.r=30
_.w=d
_.x=null},
FR(a){var s,r=new A.BU()
switch(a){case"dark":s=r.$1(B.a0)
break
case"light":s=r.$1(B.a1)
break
default:s=A.b(r.$1(B.a1))+"@media(prefers-color-scheme:dark){"+A.b(r.$1(B.a0))+"}"
break}return s},
BU:function BU(){},
BV:function BV(){},
CT(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o){return new A.dg(b,n,g,j,o,i,a,f,k,l,c,d,m,e,h)},
Ec(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){return new A.bP(a,f,l,h,i,d,o,n,e,b,m,g,k,c,p,j)},
iO:function iO(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
dr:function dr(a,b){this.a=a
this.b=b},
ah:function ah(){},
c4:function c4(a,b){this.a=a
this.b=b},
O:function O(a,b,c){this.a=a
this.b=b
this.c=c},
aI:function aI(a,b){this.a=a
this.b=b},
k:function k(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ea:function ea(a,b,c){this.a=a
this.b=b
this.c=c},
fb:function fb(){},
bN:function bN(a,b){this.a=a
this.b=b},
e0:function e0(a,b,c){this.a=a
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
dv:function dv(a,b,c){this.a=a
this.b=b
this.c=c},
nb:function nb(a){this.a=a},
aP:function aP(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
aj:function aj(a,b){this.a=a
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
cx:function cx(a,b){this.a=a
this.b=b},
bF:function bF(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
bc:function bc(a,b,c){this.a=a
this.b=b
this.c=c},
aU:function aU(a,b){this.a=a
this.b=b},
co:function co(a,b){this.a=a
this.b=b},
dg:function dg(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o){var _=this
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
bP:function bP(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){var _=this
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
cZ:function cZ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
lY:function lY(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
b7:function b7(a,b,c,d,e,f,g,h,i){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i},
fB:function fB(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.r=f
_.w=g
_.x=h},
dw:function dw(a,b,c,d,e,f,g,h,i,j,k,l,m,n){var _=this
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
BB(a,b){var s,r,q,p,o,n,m=b.toLowerCase(),l=A.c([],t.I)
for(s=J.a0(a),r=m.length;s.m();){q=s.gp()
p=q.a
o=q.b
n=q.c
if(B.a.E(p.toLowerCase(),m)&&p.length>r)l.push(new A.C(o,n))}return A.ag(l,0,A.aF(8,"count",t.S),t.O).b7(0)},
Cu(a,a0,a1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null
if(a0<0||a0>a.length)return b
s=B.a.A(a,0,a0)
r=B.a.bo(s)
q=A.q("^=?\\s*\\(?pl\\.",!0,!1,!1)
p=q.b.test(r)
if(!p&&!B.a.E(r,"="))return b
o=new A.CA()
if(p){n=A.q("[\"']([^\"']*)$",!0,!1,!1).X(s)
if(n!=null&&(A.q("[\"']",!0,!1,!1).be(0,s).gl(0)&1)===1){q=n.b
m=q.index
if(!(m>=0&&m<s.length))return A.h(s,m)
l=a1.a
k=A.F(l)
j=k.i("+(a,a,a)(1)").a(new A.Cv(s[m]))
if(1>=q.length)return A.h(q,1)
q=q[1]
q.toString
return o.$2(m+1,A.BB(new A.U(l,j,k.i("U<1,+(a,a,a)>")),q))}i=A.q("(pl\\.[a-z_]*|(\\.(str|dt|list|arr|struct|cat|name|bin))?\\.[a-z_0-9]*)$",!0,!1,!1).X(s)
if(i==null)return b
q=i.b
if(0>=q.length)return A.h(q,0)
m=q[0]
m.toString
l=a1.d
k=l.$ti
return o.$2(q.index,A.BB(new A.bT(new A.y(l,k.i("A(I.E)").a(new A.Cw(m)),k.i("y<I.E>")),k.i("+(a,a,a)(I.E)").a(new A.Cx()),k.i("bT<I.E,+(a,a,a)>")),m))}h=A.q("([A-Za-z_][A-Za-z0-9_]*)?\\[@?\\[?([^\\[\\]]*)$",!0,!1,!1).X(s)
if(h!=null){q=h.b
if(1>=q.length)return A.h(q,1)
if(q[1]==null)g=b
else{m=a1.b.ga3()
l=A.z(m)
g=A.X(new A.y(m,l.i("A(o.E)").a(new A.Cy(h)),l.i("y<o.E>")),t.N)}if(1>=q.length)return A.h(q,1)
if(q[1]==null)f=a1.a
else{m=a1.b.h(0,g)
f=m==null?B.N:m}if(2>=q.length)return A.h(q,2)
q=q[2]
m=q.length
l=A.F(f)
k=l.i("+(a,a,a)(1)").a(new A.Cz(g))
q=q
q.toString
return o.$2(a0-m,A.BB(new A.U(f,k,l.i("U<1,+(a,a,a)>")),q))}i=A.q("[A-Za-z\xc4\xd6\xdc\xe4\xf6\xfc\xdf_][A-Za-z0-9_.\xc4\xd6\xdc\xe4\xf6\xfc\xdf]*$",!0,!1,!1).X(s)
if(i==null)return b
if((B.a.be('"',s).gl(0)&1)===1)return b
q=i.b
m=A.c([],t.cY)
for(l=a1.a,k=l.length,e=0;e<l.length;l.length===k||(0,A.p)(l),++e){d=l[e]
j=A.q("^[A-Za-z_][A-Za-z0-9_]*$",!0,!1,!1)
m.push(new A.ay(d,j.b.test(d)?d:"[@["+d+"]]","Spalte"))}for(l=a1.b.ga3(),l=l.gD(l);l.m();){k=l.gp()
m.push(new A.ay(k,k+"[","Tabelle"))}for(l=a1.c,k=l.length,e=0;e<l.length;l.length===k||(0,A.p)(l),++e){c=l[e]
m.push(new A.ay(c,c+"(","Funktion"))}if(0>=q.length)return A.h(q,0)
l=q[0]
l.toString
return o.$2(q.index,A.BB(m,l))},
Lx(a,b,c,d){var s,r,q,p,o,n=B.a.v(a).toLowerCase()
if(B.a.E(n,"=")||B.a.E(n,"pl.")){s=d.$2(a,b)
return s}s=A.c([],t.I)
for(r=c.length,q=0;q<c.length;c.length===r||(0,A.p)(c),++q){p=c[q]
if(B.a.E(p.toLowerCase(),n)&&p.toLowerCase()!==n)s.push(new A.C(p,"Wert"))}o=A.ag(s,0,A.aF(8,"count",t.S),t.O).b7(0)
return o.length===0?null:new A.cx(0,o)},
im:function im(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
CA:function CA(){},
Cv:function Cv(a){this.a=a},
Cw:function Cw(a){this.a=a},
Cx:function Cx(){},
Cy:function Cy(a){this.a=a},
Cz:function Cz(a){this.a=a},
G(a){var s,r,q,p,o=A.c([],t.t)
t.g.a(a)
s=J.a0(a==null?B.l:a)
r=t.f
q=t.N
p=t.z
while(s.m())o.push(r.a(s.gp()).G(0,q,p))
return o},
ci(a){var s,r,q,p,o,n,m,l=B.a.v(A.b(a==null?"":a)),k=B.a.aw(l,"(")
if(k<0||!B.a.aE(l,")"))return new A.C(l,B.N)
s=B.a.A(l,k+1,l.length-1)
r=A.c([],t.s)
for(q=s.length,p=0,o=0,n=0;n<q;++n){m=s[n]
if(m==="(")++p
if(m===")")--p
if(m===","&&p===0){B.b.t(r,B.a.v(B.a.A(s,o,n)))
o=n+1}}q=B.a.v(B.a.O(s,o))
if(q.length!==0)B.b.t(r,q)
return new A.C(B.a.A(l,0,k),r)},
k0(a){var s,r,q=A.ci(a)
A:{if("Enum"===q.a){s=q.b
r=s
break A}r=null
break A}return r},
eQ(a){var s,r,q,p,o,n,m,l,k=A.ci(a)
A:{if("Struct"===k.a){s=k.b
r=A.c([],t.I)
for(q=s.length,p=t.s,o=0;o<s.length;s.length===q||(0,A.p)(s),++o){n=A.c(s[o].split(":"),p)
if(n.length>=1){m=n[0]
l=B.b.c0(n,1)
r.push(new A.C(B.a.v(m),B.a.v(B.b.B(l,":"))))}}break A}r=null
break A}return r},
bL(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=null,d=A.ci(a)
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
if(0>=r.length)return A.h(r,0)
m=r[0]
l=m
r="Liste von "+A.bL(l)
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
p=!0}if(0>=r.length)return A.h(r,0)
m=r[0]
l=m
r=p?o:d.b
if(1>=r.length)return A.h(r,1)
h=r[1]
g=h
r=g+" \xd7 "+A.bL(l)
break A}if("Decimal"===s)if(k)r=j
else{if(i)r=n
else{if(p)r=o
else{o=d.b
r=o
p=!0}n=r.length
r=n}j=r===2
r=j}else r=!1
if(r){r=p?o:d.b
if(1>=r.length)return A.h(r,1)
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
dV(a0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null,a=A.ci(a0)
A:{s=a.a
if("Enum"===s){r="Auswahl aus: "+B.b.B(a.b,", ")
break A}if("Struct"===s){r=A.c([],t.s)
for(q=A.eQ(a0),p=q.length,o=0;o<q.length;q.length===p||(0,A.p)(q),++o){n=q[o]
r.push(n.a+" ("+A.bL(n.b)+")")}r="Felder: "+B.b.B(r,", ")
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
if(r){if(0>=j.length)return A.h(j,0)
h=j[0]
f=h
r=A.eQ(f)!=null
g=!0}else r=q
e=!0
d=!0}else{r=q
e=!1
d=!1}if(r){r=A.c([],t.s)
for(q=A.eQ(f),p=q.length,o=0;o<q.length;q.length===p||(0,A.p)(q),++o){n=q[o]
r.push(n.a+" ("+A.bL(n.b)+")")}r="Je Zeile eine Tabelle mit den Spalten "+B.b.B(r,", ")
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
e=c}if(0>=q.length)return A.h(q,0)
h=q[0]
f=h
g=!0}q=A.dV(f).length!==0}else q=p}else q=p
if(q){r="Liste, jedes Element \u2013 "+A.dV(f)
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
if(0>=r.length)return A.h(r,0)
h=r[0]
f=h}r="Liste von "+A.bL(f)
break A}r=""
break A}return r},
aB(a){if(a==null)return""
if(A.dQ(a))return a?"WAHR":"FALSCH"
if(typeof a!="number")return A.b(a)
if(!isFinite(a))return A.b(a)
return A.b1(a===B.f.aX(a)&&Math.abs(a)<1e15?B.f.aj(a):B.f.aj(a*1e6)/1e6)},
b1(a){var s,r,q,p,o,n,m,l,k=B.f.n(Math.abs(a))
if(B.a.q(k,"e")||B.a.q(k,"E")){s=a<0?"-":""
return s+B.a.Y(k,".",",")}r=A.c(k.split("."),t.s)
s=r.length>=1
if(s){q=r[0]
p=B.b.c0(r,1)}else{q=null
p=null}if(!s)throw A.l(A.bm("Pattern matching error"))
o=new A.aw("")
for(s=q.length,n=0,m="";n<s;++n){if(n>0&&B.e.an(s-n,3)===0)m=o.a=m+"."
m+=q[n]
o.a=m}l=p.length===0||B.b.gC(p)==="0"?"":","+B.b.gC(p)
s=a<0?"-":""
return s+o.n(0)+l},
eT(a){var s=B.a.v(a),r=A.q("^[-+]?\\d{1,3}(\\.\\d{3})+(,\\d+)?$",!0,!1,!1)
if(r.b.test(s))return A.eh(B.a.Y(A.a8(s,".",""),",","."))
r=A.q("^[-+]?\\d*,\\d+$",!0,!1,!1)
if(r.b.test(s))return A.eh(B.a.Y(s,",","."))
r=A.q("^[-+]?(\\d+\\.?\\d*|\\.\\d+)([eE][-+]?\\d+)?$",!0,!1,!1)
if(r.b.test(s))return A.eh(s)
return null},
k2(a){var s,r,q,p,o,n=A.q("^(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})(\\s+.*)?$",!0,!1,!1).X(B.a.v(a))
if(n==null)return null
s=n.b
r=s.length
if(3>=r)return A.h(s,3)
q=s[3]
p=s[2]
p.toString
p=B.a.bm(p,2,"0")
o=s[1]
o.toString
o=B.a.bm(o,2,"0")
if(4>=r)return A.h(s,4)
s=s[4]
if(s==null)s=""
return A.b(q)+"-"+p+"-"+o+s},
hE(a8,a9){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7=typeof a8=="string"
if(a7)l=A.ci(a9).a==="Date"||A.ci(a9).a==="Datetime"
else l=!1
if(l){p=A.q("^(\\d{4})-(\\d{2})-(\\d{2})(.*)$",!0,!1,!1).X(a8)
if(p==null)s=a8
else{s=p.b
o=s.length
if(3>=o)return A.h(s,3)
a7=s[3]
l=s[2]
k=s[1]
if(4>=o)return A.h(s,4)
s=s[4]
s.toString
s=A.b(a7)+"."+A.b(l)+"."+A.b(k)+B.a.Y(s,"T"," ")}return s}l=!1
if(a7)if(A.ci(a9).a==="Decimal"){l=A.q("^-?\\d+(\\.\\d+)?$",!0,!1,!1)
l=l.b.test(a8)}if(l){j=A.c(a8.split("."),t.s)
s=j.length>=1
if(s){i=j[0]
h=B.b.c0(j,1)}else{i=null
h=null}if(!s)throw A.l(A.bm("Pattern matching error"))
g=A.hD(i)
s=g===0&&J.GN(i,"-")?"-":""
o=A.b1(g)
a7=h.length===0?"":","+B.b.gC(h)
return s+o+a7}if(!a7||!B.b.q(B.bs,A.ci(a9).a))return A.aB(a8)
f=A.G8(a8,a9)
if(t.fe.b(f)){e=t.a.a(f.a)
d=t.bO.a(f.b)
s=d.length
if(s===0)s="keine Zeilen"
else{o=s===1?"Zeile":"Zeilen"
a7=t.s
l=A.c([],a7)
for(k=d.length,c=t.N,b=0;b<d.length;d.length===k||(0,A.p)(d),++b){a=d[b]
a0=A.c([],a7)
for(a1=A.aO(a,0,c),a2=J.a0(a1.a),a3=a1.b,a1=new A.a4(a2,a3,A.z(a1).i("a4<1>"));a1.m();){a4=a1.c
a4=a4>=0?new A.C(a3+a4,a2.gp()):A.W(A.af())
a5=a4.a
if(!(a5>=0&&a5<e.length))return A.h(e,a5)
a0.push(e[a5]+" "+a4.b)}l.push(B.b.B(a0,", "))}s=""+s+" "+o+": "+B.b.B(l,"; ")}return s}try{s=null
r=B.q.bg(a8,null)
A:{q=null
if(t.kS.b(r)){q=r
s=J.cP(q)?"[ ]":J.CQ(q,A.Ge(),t.N).B(0," \xb7 ")
break A}p=null
if(t.d2.b(r)){p=r
o=A.c([],t.s)
for(a7=p.gac(),a7=a7.gD(a7);a7.m();){n=a7.gp()
J.eW(o,A.b(n.a)+" "+A.b(A.Bj(n.b)))}s=J.hJ(o," \xb7 ")
break A}m=null
m=r
s=A.aB(m)
break A}s=s
return s}catch(a6){if(t.lW.b(A.ae(a6)))return a8
else throw a6}},
Bj(a){var s,r,q
A:{if(a==null){s="\u2013"
break A}if(t.j.b(a)){s="["+J.CQ(a,A.Ge(),t.N).B(0,", ")+"]"
break A}if(t.f.b(a)){s=A.c([],t.s)
for(r=a.gac(),r=r.gD(r);r.m();){q=r.gp()
s.push(A.b(q.a)+" "+A.Bj(q.b))}s="{"+B.b.B(s,", ")+"}"
break A}if(""===a){s='""'
break A}s=A.aB(a)
break A}return s},
G8(a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=null,a2=A.ci(a4)
A:{h=a2.a
if("List"!==h)g="Array"===h
else g=!0
if(g){f=a2.b
e=f.length>=1}else{f=a1
e=!1}if(e){e=g?f:a2.b
if(0>=e.length)return A.h(e,0)
e=A.eQ(e[0])
break A}e=a1
break A}s=e
if(s==null||typeof a3!="string")return a1
try{r=B.q.bg(a3,a1)
if(!t.j.b(r))return a1
e=t.s
q=A.c([],e)
for(d=s,c=d.length,b=0;b<d.length;d.length===c||(0,A.p)(d),++b){p=d[b]
o=null
n=p
o=n.a
J.eW(q,o)}m=q
l=A.c([],t.E)
for(q=J.a0(r),p=t.f;q.m();){k=q.gp()
j=A.c([],e)
for(d=m,c=d.length,b=0;b<d.length;d.length===c||(0,A.p)(d),++b){i=d[b]
a=p.b(k)&&k.h(0,i)!=null?A.Bj(k.h(0,i)):""
J.eW(j,a)}J.eW(l,j)}return new A.C(m,l)}catch(a0){if(t.lW.b(A.ae(a0)))return a1
else throw a0}},
hG(a,b){var s,r,q,p=B.a.v(a)
if(p.length===0)return null
if(B.b.q(B.az,b)){s=A.k2(p)
return s==null?p:s}if(B.b.q(B.bx,b))return p
r=A.q("^(true|false|wahr|falsch)$",!1,!1,!1)
if(r.b.test(p))s=b==null||b.length===0||b==="Null"||b==="Boolean"
else s=!1
if(s){s=A.q("^(true|wahr)$",!1,!1,!1)
return s.b.test(p)}if((b==null||b.length===0||b==="Null")&&A.k2(p)!=null)return A.k2(p)
q=b==="String"?null:A.eT(p)
if(q==null||isNaN(q))return a
return q===B.f.aX(q)&&Math.abs(q)<1e15?B.f.aj(q):q},
KT(a,b){var s,r,q,p,o,n=B.a.v(a),m=n.toLowerCase()
if(B.b.q(b,n))return n
s=A.F(b)
r=s.i("A(1)")
s=s.i("y<1>")
q=s.i("o.E")
p=A.S(new A.y(b,r.a(new A.BR(m)),s),q)
if(p.length===1)return B.b.gdM(p)
o=A.S(new A.y(b,r.a(new A.BS(m)),s),q)
return n.length!==0&&o.length===1?B.b.gdM(o):null},
cg(a){var s,r,q,p,o,n=A.q(" \\(row (\\d+) and (\\d+) more\\)$",!0,!1,!1),m=a==null,l=n.X(A.b(m?"":a))
if(l!=null){n=l.b
if(2>=n.length)return A.h(n,2)
s=n[2]
s.toString
r=A.hD(s)
s=A.cg(B.a.A(A.b(m?"":a),0,n.index))
if(1>=n.length)return A.h(n,1)
n=n[1]
m=r===0?"":" und "+r+" weitere"
return s+" (Zeile "+A.b(n)+m+")"}q=A.b(m?"":a)
p=A.q("^it depends on the value of ([A-Z]+\\d+)",!0,!1,!1).X(q)
if(p!=null){n=p.b
if(1>=n.length)return A.h(n,1)
return"rechnet mit dem Wert, der beim \xd6ffnen in "+A.b(n[1])+" stand"}n=B.aB.ga3()
m=A.z(n)
o=new A.y(n,m.i("A(o.E)").a(B.a.ghV(q)),m.i("y<o.E>")).aU(0,null,new A.CD(),t.u)
if(o==null)n=q
else{n=B.aB.h(0,o)
n.toString
m=o.length
n+=q.length>m&&q[m]===":"?B.a.O(q,m):""}return n},
DI(a,b,c){var s,r,q,p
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
Lz(a){var s,r,q,p,o=A.q("(?:^|: )([a-z0-9_]+)\\((.*?)\\): (.*)$",!0,!0,!1).X(a)
if(o!=null){s=$.DT()
r=o.b
if(1>=r.length)return A.h(r,1)
r=!s.V(r[1])
s=r}else s=!0
if(s)return null
s=o.b
r=s.length
if(1>=r)return A.h(s,1)
q=s[1]
q.toString
if(2>=r)return A.h(s,2)
r=s[2]
p=t.s
r=r.length===0?A.c([],p):A.c(r.split("|"),p)
if(3>=s.length)return A.h(s,3)
s=s[3]
s.toString
return new A.ay(q,r,s)},
k6(a){var s,r,q,p,o,n,m,l,k,j,i=A.Lz(a)
if(t.e0.b(i)){s=i.a
r=t.a.a(i.b)
return $.DT().h(0,s).$1(r)}q=B.a.Y(a,A.q("^cannot write [^:]+: ",!0,!1,!1),"")
p=A.q("^(.+?): (.*) is no (date and time|date|time of day|duration) \\(",!0,!1,!1).X(q)
if(p!=null){o=p.b
n=o.length
if(1>=n)return A.h(o,1)
m=o[1]
if(2>=n)return A.h(o,2)
l=o[2]
if(3>=n)return A.h(o,3)
o=o[3]
n=o==="date"||o==="date and time"?"":"e"
return A.b(m)+": \xbb"+A.b(l)+"\xab ist kein"+n+" "+A.b(B.bU.h(0,o))+". Nichts wurde ge\xe4ndert."}k=A.q("^(.*?)(pl\\.\\w+|the method \\S+) is not read here(.*)$",!0,!0,!1).X(q)
if(k!=null){o=k.b
n=o.length
if(1>=n)return A.h(o,1)
m=o[1]
if(2>=n)return A.h(o,2)
n=o[2]
n.toString
n=B.a.Y(n,"the method ","Die Methode ")
if(3>=o.length)return A.h(o,3)
o=o[3]
o.toString
return A.b(m)+n+" wird hier nicht gelesen"+B.a.Y(o,"; did you mean","; gemeint vielleicht")}if(A.q("\\b(the|is|not|no|of|cannot|has|be|for|with|are|was)\\b",!0,!1,!1).be(0,q).gl(0)>=2){o=A.q("[\xe4\xf6\xfc\xc4\xd6\xdc\xdf\xbb]",!0,!1,!1)
j=!o.b.test(q)}else j=!1
return j?"Technischer Hinweis: "+q:q},
Ld(a,b){var s,r,q,p,o,n,m=t.t,l=A.c([],m)
for(s=B.a.aB(b,A.q("\\s+(?:und|and)\\s+",!1,!1,!1)),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
o=B.a.v(p)
if(o.length!==0){n=Date.now()
o=A.Kt(a,o,new A.aZ(n,0,!1))
B.b.u(l,o==null?A.c([A.Lc(a,p)],m):o)}}return l},
Kt(a,b,c){var s,r,q,p,o=new A.Bp()
switch(b.toLowerCase()){case"dieser monat":s=new A.C(A.dh(A.bG(c),A.cw(c)),A.dh(A.bG(c),A.cw(c)+1))
break
case"letzter monat":s=new A.C(A.dh(A.bG(c),A.cw(c)-1),A.dh(A.bG(c),A.cw(c)))
break
case"dieses jahr":s=new A.C(A.dh(A.bG(c),1),A.dh(A.bG(c)+1,1))
break
case"letztes jahr":s=new A.C(A.dh(A.bG(c)-1,1),A.dh(A.bG(c),1))
break
default:s=B.aJ
break}r=s.a
q=s.b
if(r==null||q==null)return null
s=t.N
p=t.z
return A.c([A.e(["column",a,"op",">=","value",o.$1(r)],s,p),A.e(["column",a,"op","<","value",o.$1(q)],s,p)],t.t)},
G2(a){var s,r,q,p,o,n,m=B.a.v(a)
if(!B.a.E(m,"="))return null
s=A.c([],t.s)
for(r=B.a.O(m,1).split(";"),q=r.length,p=0;p<q;++p)s.push(B.a.v(r[p]))
if(s.length<2){r=A.q("^leer$",!1,!1,!1)
q=B.b.gC(s)
r=!r.b.test(q)}else r=!1
if(r)return null
r=A.c([],t.o)
for(q=s.length,p=0;p<s.length;s.length===q||(0,A.p)(s),++p){o=s[p]
if(o.length!==0){n=A.q("^leer$",!1,!1,!1)
r.push(n.b.test(o)?null:o)}}return r},
Lv(a){var s,r,q,p
if(a.length===1&&B.b.gC(a)==null)s="leer"
else{s=A.c([],t.s)
for(r=a.length,q=0;q<a.length;a.length===r||(0,A.p)(a),++q){p=a[q]
s.push(p==null?"leer":p)}s="= "+B.b.B(s,"; ")}return s},
Lc(a,b){var s,r,q,p,o,n,m,l,k=B.a.v(b),j=A.G2(k)
if(j!=null){s=new A.C6()
r=A.c([],t.o)
for(q=j.length,p=0;p<j.length;j.length===q||(0,A.p)(j),++p)r.push(s.$1(j[p]))
return A.e(["column",a,"op","in","value",r],t.N,t.z)}r=A.q("^(leer|empty)$",!1,!1,!1)
if(r.b.test(k))return A.e(["column",a,"op","empty"],t.N,t.z)
r=A.q("^(nicht leer|not empty)$",!1,!1,!1)
if(r.b.test(k))return A.e(["column",a,"op","not empty"],t.N,t.z)
o=A.q("^(<=|>=|!=|=|<|>)\\s*(.*)$",!0,!1,!1).X(k)
r=t.N
q=t.z
if(o!=null){n=o.b
m=n.length
if(1>=m)return A.h(n,1)
l=n[1]
if(2>=m)return A.h(n,2)
n=n[2]
n.toString
q=A.e(["column",a,"op",l,"value",new A.C7().$1(n)],r,q)
r=q}else r=A.e(["column",a,"op","contains","value",k],r,q)
return r},
Dz(a){var s,r
for(a=A.J(a)+1,s="";a>0;a=B.e.ai(r,26)){r=a-1
s=A.al(65+B.e.an(r,26))+s}return s},
G6(a){var s,r,q,p,o,n=A.q("^([A-Z]+)(\\d+):([A-Z]+)(\\d+)$",!0,!1,!1).X(a)
if(n==null)return null
s=new A.CB()
r=n.b
if(2>=r.length)return A.h(r,2)
q=r[2]
q.toString
q=A.hD(q)
if(1>=r.length)return A.h(r,1)
p=r[1]
p.toString
p=s.$1(p)
if(4>=r.length)return A.h(r,4)
o=r[4]
o.toString
o=A.hD(o)
if(3>=r.length)return A.h(r,3)
r=r[3]
r.toString
return new A.cc([q-1,p,o-1,s.$1(r)])},
n3(a){var s,r=null,q=A.ag(A.c(a.split("/"),t.s),1,r,t.N),p=q.$ti,o=p.i("U<Q.E,a>"),n=A.S(new A.U(q,p.i("a(Q.E)").a(A.FQ()),o),o.i("Q.E"))
q=new A.n4(n)
s=A.X(new A.y(B.ay,t.ms.a(new A.n5(q)),t.fM),t.nB)
if(s==null)s=B.i
p=q.$1(0)
if(n.length>2)q=q.$1(2)==null?r:A.ag(n,2,r,A.F(n).c).B(0,"/")
else q=r
return new A.a7(p,s,q)},
cj(a,b){var s
if(a==="count")s="Anzahl"
else{s=A.X(new A.y(B.Z,t.kz.a(new A.CK(a)),t.g3),t.O)
s=s==null?null:s.b
if(s==null)s=a
s=s+" von "+A.b(b)}return s},
Gd(a,b){var s,r,q=A.b_(a,t.N,t.z)
q.j(0,"how",b)
s=a.h(0,"name")
r=a.h(0,"how")
if(J.j(s,A.cj(A.b(r==null?"sum":r),a.h(0,"column"))))q.j(0,"name",A.cj(b,a.h(0,"column")))
return q},
FV(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=B.a.v(a)
if(c.length===0||B.a.E(c,"pl.")||B.a.E(c,"("))return c
s=A.c([],t.s)
for(r=B.a.aB(c,A.q("\\s+(?:und|and)\\s+|\\s*&\\s*",!1,!1,!1)),q=r.length,p=A.F(b),o=p.i("A(1)"),p=p.i("y<1>"),n=t.N,m=0;m<r.length;r.length===q||(0,A.p)(r),++m){l=r[m]
k=A.q("^(.+?)\\s*(<=|>=|!=|<>|==|=|<|>)\\s*(.*)$",!0,!1,!1).X(B.a.v(l))
j=k==null
i=j?null:A.X(new A.y(b,o.a(new A.C4(k)),p),n)
if(j||i==null)throw A.l(A.aD("\xbb"+l+"\xab ist keine Bedingung: eine Spalte ("+B.b.B(b,", ")+"), dann =, !=, <, <=, > oder >=, dann ein Wert; mehrere mit \xbbund\xab.",null,null))
j=k.b
h=j.length
if(2>=h)return A.h(j,2)
g=j[2]
g.toString
A:{if("="===g||"=="===g){g="=="
break A}if("<>"===g||"!="===g){g="!="
break A}break A}if(3>=h)return A.h(j,3)
j=j[3]
j.toString
f=B.a.v(j)
j=A.a8(i,"\\","\\\\")
e="pl.col("+('"'+A.a8(j,'"','\\"')+'"')+")"
j=A.q("^(leer|empty)$",!1,!1,!1)
if(j.b.test(f))j=g==="=="||g==="!="
else j=!1
if(j){j=g==="=="?"is_null":"is_not_null"
B.b.t(s,e+"."+j+"()")}else{d=A.eT(f)
if(d!=null){j=d===B.f.aX(d)&&Math.abs(d)<1e15?B.f.aj(d):d
B.b.t(s,e+" "+g+" "+A.b(j))}else{j=A.q("^(true|false|wahr|falsch)$",!1,!1,!1)
h=e+" "+g
if(j.b.test(f)){j=A.q("^(true|wahr)$",!1,!1,!1)
j=j.b.test(f)?"True":"False"
B.b.t(s,h+" "+j)}else{j=A.q("^[\"']|[\"']$",!0,!1,!1)
j=A.a8(f,j,"")
j=A.a8(j,"\\","\\\\")
B.b.t(s,h+" "+('"'+A.a8(j,'"','\\"')+'"'))}}}}return s.length===1?B.b.gdM(s):new A.U(s,t.gL.a(new A.C5()),t.gQ).B(0," & ")},
Cd(a,b){var s,r,q=t.N
q=A.x(q,q)
for(s=b.gac(),s=s.gD(s);s.m();){r=s.gp()
q.j(0,r.b,r.a)}return A.bf(a,q,B.a.q(a,";"),!1)},
bf(a,b,c,d){var s,r,q,p,o,n,m,l,k,j,i,h,g="^\\d+(\\.\\d+)?([eE][-+]?\\d+)?",f=new A.aw(""),e=t.N
e=A.x(e,e)
for(s=b.gac(),s=s.gD(s);s.m();){r=s.gp()
e.j(0,r.a.toUpperCase(),r.b)}q=new A.B4()
for(s=a.length,r=!d,p=0;p<s;){if(!(p>=0))return A.h(a,p)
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
if(!(m>=0))return A.h(a,m)
m=!q.$1(a[m])}else m=!0
else m=!1
if(m){if(d)m=g
else m=c?"^\\d+(,\\d+)?([eE][-+]?\\d+)?":g
m=A.q(m,!0,!1,!1).X(B.a.O(a,p)).b
if(0>=m.length)return A.h(m,0)
m=m[0]
m.toString
if(d)i=A.k7(m,".",",",0)
else i=A.k7(m,",",".",0)
f.a+=i
p+=m.length
continue}m=A.q("[A-Za-z\xc4\xd6\xdc\xe4\xf6\xfc\xdf_]",!0,!1,!1)
if(m.b.test(o))if(p!==0){m=p-1
if(!(m>=0))return A.h(a,m)
m=!q.$1(a[m])}else m=!0
else m=!1
if(m){m=A.q("^[A-Za-z0-9_.\xc4\xd6\xdc\xe4\xf6\xfc\xdf]+",!0,!1,!1).X(B.a.O(a,p)).b
if(0>=m.length)return A.h(m,0)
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
FW(b4,b5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2=null,b3=1000
if(typeof b4!="number"||typeof b5!="string"||b5.length===0||b5==="General"||!isFinite(b4))return b2
s=B.b.gC(b5.split(";"))
r=A.q("\\[\\$([^\\]\\-]*)(-[^\\]]*)?\\]",!0,!1,!1).X(s)
if(r!=null){q=r.b
if(1>=q.length)return A.h(q,1)
p=q[1]
q=q[0]
q.toString
s=B.a.Y(s,q,p.length===0?"":'"'+p+'"')}q=A.q("\\[[^\\]]*\\]",!0,!1,!1)
s=A.a8(s,q,"")
q=A.q('"[^"]*"',!0,!1,!1)
q=A.a8(s,q,"")
o=A.q("\\\\.",!0,!1,!1)
q=A.a8(q,o,"")
o=A.q("[_*].",!0,!1,!1)
n=A.a8(q,o,"")
q=A.q("[dyh]|mmm|m+[-./]|[-./]m+",!1,!1,!1)
if(q.b.test(n)&&!B.a.q(n,"0")){q=A.Ha(1899,12,30)
o=A.Ee(B.f.aj(b4*864e5)).a
m=B.e.an(o,b3)
l=B.e.ai(o-m,b3)
k=q.b+m
j=B.e.an(k,b3)
i=new A.aZ(A.Hc(q.a+B.e.ai(k-j,b3)+l,j),j,q.c)
q=new A.Cb()
o=A.b(q.$1(A.fv(i)))
h=A.b(q.$1(A.cw(i)))
g=A.b(q.$1(A.D5(i)))
q=A.b(q.$1(A.D6(i)))
f=A.q("[dy]",!1,!1,!1)
e=f.b.test(n)||B.a.q(n.toLowerCase(),"mm-dd")
f=A.q("h",!1,!1,!1)
d=f.b.test(n)
f=A.c([],t.s)
if(e)f.push(o+"."+h+"."+A.bG(i))
if(d)f.push(g+":"+q)
return B.b.B(f," ")}c=A.q("[#0,]*[0#](\\.[0#]+)?",!0,!1,!1).X(n)
if(c==null)return b2
b=B.a.q(n,"%")
q=c.b
if(1>=q.length)return A.h(q,1)
o=q[1]
if(o==null)a=0
else{o=o
o.toString
a=new A.y(A.c(B.a.O(o,1).split(""),t.s),t.k.a(new A.C9()),t.D).gl(0)}if(1>=q.length)return A.h(q,1)
o=q[1]
if(o==null)a0=0
else{o=o
o.toString
a0=new A.y(A.c(B.a.O(o,1).split(""),t.s),t.k.a(new A.Ca()),t.D).gl(0)}if(0>=q.length)return A.h(q,0)
a1=B.a.q(B.b.gC(q[0].split(".")),",")
a2=B.f.am(Math.abs(b?b4*100:b4),a+a0)
if(a0>0)a2=B.a.Y(B.a.Y(a2,A.q("0{1,"+a0+"}$",!0,!1,!1),""),A.q("\\.$",!0,!1,!1),"")
q=t.s
a3=A.c(a2.split("."),q)
o=a3.length>=1
if(o){a4=a3[0]
a5=B.b.c0(a3,1)}else{a5=b2
a4=a5}if(!o)throw A.l(A.bm("Pattern matching error"))
a6=new A.aw("")
for(o=a4.length,a7=0,h="";a7<o;++a7){if(a1&&a7>0&&B.e.an(o-a7,3)===0)h=a6.a=h+"."
h+=a4[a7]
a6.a=h}o=(b?b4*100:b4)<0&&A.L6(a2)!==0?"-":""
h=a6.n(0)
g=a5.length===0?"":","+B.b.gC(a5)
a8=B.a.aw(s,A.q("[#0]",!0,!1,!1))
f=new A.Cc()
a9=a8<0
b0=f.$1(B.a.A(s,0,a9?0:a8))
b1=f.$1(B.a.O(s,a9?0:a8))
q=A.c([],q)
if(b0.length!==0)q.push(b0)
f=b?" %":""
q.push(o+h+g+f)
if(b1.length!==0)q.push(b1)
return B.b.B(q," ")},
BR:function BR(a){this.a=a},
BS:function BS(a){this.a=a},
CD:function CD(){},
Bp:function Bp(){},
C6:function C6(){},
C7:function C7(){},
CB:function CB(){},
CC:function CC(){},
bE:function bE(a,b){this.a=a
this.b=b},
a7:function a7(a,b,c){this.a=a
this.b=b
this.c=c},
n4:function n4(a){this.a=a},
n5:function n5(a){this.a=a},
CK:function CK(a){this.a=a},
C4:function C4(a){this.a=a},
C5:function C5(){},
B4:function B4(){},
Cb:function Cb(){},
C9:function C9(){},
Ca:function Ca(){},
Cc:function Cc(){},
HX(a){return new A.U(A.c(a.split("; "),t.s),t.gL.a(new A.ny()),t.gQ).B(0,"; ")},
KX(a,b,c,d){var s,r,q=A.c([],t.s)
if(c)q.push("Strg")
if(d)q.push("Umschalt")
if(b)q.push("Alt")
q.push(a.length===1?a.toUpperCase():a)
s=B.b.B(q,"+")
for(q=B.a_.gac(),q=q.gD(q);q.m();){r=q.gp()
if(r.b===s)return r.a}return null},
nz:function nz(){},
nA:function nA(){},
nB:function nB(){},
nM:function nM(){},
nS:function nS(){},
nT:function nT(){},
nU:function nU(){},
nV:function nV(){},
nW:function nW(){},
nX:function nX(){},
nY:function nY(){},
nC:function nC(){},
nD:function nD(){},
nE:function nE(){},
nF:function nF(){},
nG:function nG(){},
nH:function nH(){},
nI:function nI(){},
nJ:function nJ(){},
nK:function nK(){},
nL:function nL(){},
nN:function nN(){},
nO:function nO(){},
nP:function nP(){},
nQ:function nQ(){},
nR:function nR(){},
ny:function ny(){},
nx:function nx(){},
du:function du(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
dt:function dt(a,b){var _=this
_.a=a
_.c=_.b=null
_.d=b},
n0:function n0(a,b){this.a=a
this.b=b},
n_:function n_(a,b){this.a=a
this.b=b},
n1:function n1(a){this.a=a},
hK:function hK(a,b){this.a=a
this.b=b},
JB(){var s,r,q,p,o={},n=A.nt(),m=n.b6("engine.js").n(0),l=A.HY(n.b6("xlcells.wasm").n(0),m)
m=t.N
s=new A.dt(new A.AP(),A.x(m,m))
r=A.CS(l,new A.hK(s,l))
m=v.G
q=A.m(A.m(m.window).location)
o.a=A.n(q.hash)
B.b.t(r.di,t.M.a(new A.AQ(o,r,q)))
A.m(m.window).addEventListener("hashchange",A.bg(new A.AR(o,q,r)))
r.c=A.n3(A.n(q.hash))
A.DK(new A.d0(r,s,null))
o=A.L(A.m(m.document).head)
o.toString
p=A.m(A.m(m.document).createElement("link"))
p.rel="manifest"
p.href=n.b6("manifest.webmanifest").n(0)
o.append(p)
if(A.ac(A.m(m.window).isSecureContext))A.m(A.m(A.m(A.m(m.window).navigator).serviceWorker).register(n.b6("sw.js").n(0)))
l.skt(new A.AS(r))
A.jZ(n.b6("bridge/")).bU(new A.AT(l,r),t.H).d7(new A.AU()).cJ(r.gJ())},
jZ(a){return A.JG(a)},
JG(a){var s=0,r=A.v(t.a9),q,p=2,o=[],n,m,l,k,j,i
var $async$jZ=A.w(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:p=4
s=7
return A.i(A.d9(A.m(A.m(v.G.window).fetch(a.n(0)+"hello")),t.m),$async$jZ)
case 7:n=c
if(!A.ac(n.ok)){q=null
s=1
break}i=B.q
s=8
return A.i(A.d9(A.m(n.text()),t.N),$async$jZ)
case 8:m=i.bg(c,null)
l=t.f.b(m)&&J.j(m.h(0,"bridge"),"excelinator")?new A.C(a.n(0),A.a3(m.h(0,"folder"))):null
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
return A.u($async$jZ,r)},
JY(a){var s,r,q,p,o={},n=v.G,m=A.m(A.m(n.window).location),l=t.N,k=new A.dt(new A.B6(m),A.x(l,l))
l=A.j7(A.n(m.origin)+"/")
s=a==="local"
r=s?"local":"me"
$.V.h(0,B.cZ)
q=new A.hT(A.c([],t.W))
p=A.CS(new A.ib(l,r,q),k)
o.a=A.n(m.hash)
B.b.t(p.di,t.M.a(new A.B7(o,p,m)))
A.m(n.window).addEventListener("hashchange",A.bg(new A.B8(o,m,p)))
if(!s){p.aT=k.cE("name")
p.a.$1("workspace").bU(new A.B9(p,k),t.X).d7(new A.Ba())}p.c=A.n3(A.n(m.hash))
p.k(p.gcb())
p.kP()
A.DK(new A.d0(p,k,null))},
JZ(){var s,r,q=A.Db(),p=t.N
q.sey(new A.hW(new A.Bc(),A.x(p,t.z),A.x(t.S,t.d6)))
s=new A.dt(new A.Bd(q),A.x(p,p))
r=A.CS(q.av(),s)
A.m(v.G.window).addEventListener("message",A.bg(new A.Be(q)))
p=new A.Bi(q)
q.av().sko(p)
q.av().skr(new A.Bf(r))
q.av().skp(new A.Bg(r))
A.DK(new A.d0(r,s,null))
q.av().d9().bU(new A.Bh(p,r),t.b)},
AP:function AP(){},
AQ:function AQ(a,b,c){this.a=a
this.b=b
this.c=c},
AR:function AR(a,b,c){this.a=a
this.b=b
this.c=c},
AS:function AS(a){this.a=a},
AT:function AT(a,b){this.a=a
this.b=b},
AO:function AO(a){this.a=a},
AU:function AU(){},
B6:function B6(a){this.a=a},
B7:function B7(a,b,c){this.a=a
this.b=b
this.c=c},
B8:function B8(a,b,c){this.a=a
this.b=b
this.c=c},
B9:function B9(a,b){this.a=a
this.b=b},
B5:function B5(a,b){this.a=a
this.b=b},
Ba:function Ba(){},
Bc:function Bc(){},
Bd:function Bd(a){this.a=a},
Be:function Be(a){this.a=a},
Bi:function Bi(a){this.a=a},
Bf:function Bf(a){this.a=a},
Bg:function Bg(a){this.a=a},
Bb:function Bb(a){this.a=a},
Bh:function Bh(a,b){this.a=a
this.b=b},
H(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j=null,i=A.c(a.split("."),t.s),h=i.length>=1
if(h){s=i[0]
r=B.b.c0(i,1)}else{r=j
s=r}if(!h)throw A.l(A.bm("Pattern matching error"))
h=A.S(r,t.X)
h.push(b.h(0,"class"))
q=A.F(h)
q=new A.y(h,q.i("A(1)").a(new A.Cg()),q.i("y<1>")).B(0," ")
h=q.length===0?j:q
q=t.N
q=A.x(q,q)
for(p=b.gac(),p=p.gD(p);p.m();){o=p.gp()
n=o.a
if(n!=="class"){m=o.b
m=m!=null&&!J.j(m,!1)}else m=!1
if(m){o=o.b
q.j(0,n,J.j(o,!0)?"":A.b(o))}}p=A.c([],t.i)
for(o=c.length,l=0;l<c.length;c.length===o||(0,A.p)(c),++l){k=c[l]
if(k instanceof A.ab)p.push(k)
else if(k!=null)p.push(new A.ep(A.b(k),j))}return new A.di(s,h,j,q,d,p,e)},
cO(a){var s=A.x(t.N,t.v)
if(a!=null)s.j(0,"click",new A.BT(a))
return s},
BE(a){return A.e(["contextmenu",new A.BF(a)],t.N,t.v)},
JR(a,b){var s=null,r=t.N,q=t.X,p=[A.H("p",A.x(r,q),[a.a],s,s)]
if(a.c)p.push(new A.bD(new A.av(s,s,s,!1,s,s,a.b,b,"",s,!1,!1,!0),"",!0,s,new A.B_(b),new A.bw(a,t.o0)))
p.push(A.H("div.buttons",A.x(r,q),[A.H("button",A.x(r,q),["Abbrechen"],A.cO(new A.B0(b)),s),A.H("button.on",A.x(r,q),["OK"],A.cO(new A.B1(b,a)),s)],s,s))
return A.H("div.modal",A.x(r,q),[A.H("div.dialog",A.x(r,q),p,s,s)],s,s)},
Kg(a){var s,r,q,p,o,n,m,l,k,j=null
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
m=A.e(["class",s+" "+r+" "+o,"href",n,"title",a.w,"style",m],l,k)
n=[A.H("span",A.x(l,k),[a.f],j,j)]
s=a.Q
if(s!=null)n.push(A.H("small",A.x(l,k),[s],j,j))
s=A.H("a.item",m,n,A.cO(p?new A.Bl():q),j)}else s=A.H("div.sidebutton",A.x(t.N,t.X),[A.dS(a)],j,j)
return s},
dS(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=null
t.j9.a(a)
A:{s=a instanceof A.O
if(s&&B.x===a.a){s=t.N
r=t.X
q=[]
for(p=a.b,o=p.length,n=0;n<p.length;p.length===o||(0,A.p)(p),++n){m=p[n]
q.push(m instanceof A.k&&m.b===B.c?A.H("p",A.x(s,r),[m.a],d,d):A.dS(m))}s=A.H("div.pad",A.x(s,r),q,d,d)
break A}if(s){s=B.c3.h(0,a.a)
s.toString
r=t.N
q=a.b
p=A.F(q)
o=p.i("U<1,ab>")
q=A.S(new A.U(q,p.i("ab(1)").a(A.CH()),o),o.i("Q.E"))
p=t.v
o=A.x(r,p)
if(a.c!=null)o.u(0,A.e(["dragover",new A.BX(),"dragleave",new A.BY(),"drop",new A.BZ(a)],r,p))
s=A.H(s,A.x(r,t.X),q,o,d)
break A}if(a instanceof A.k){s=B.aF.h(0,a.b)
s.toString
r=a.d
r=r==null?"":"tint t"+A.b(r)
r=A.H(s,A.e(["title",a.c,"class",r],t.N,t.X),[a.a],d,d)
s=r
break A}if(a instanceof A.ea){s=new A.e9(a,d)
break A}if(a instanceof A.fb){s=A.H("span.grow",B.a2,B.u,d,d)
break A}s=a instanceof A.f
if(s&&a.y){s=t.N
r=A.ag(A.c(B.aF.h(0,a.as).split("."),t.s),1,d,s).B(0," ")
q=a.z
if(q==null)q="#"
s=A.H("a",A.e(["class",r,"href",q,"title",a.w,"data-id",a.a],s,t.X),[a.f],A.cO(a.r),d)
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
r=A.e(["class",s+" "+o,"disabled",j,"title",a.w,"draggable",q,"data-drag",r,"data-id",a.a],i,t.X)
i=A.x(i,t.v)
if(!k)i.u(0,A.cO(l))
else if(a.d.length!==0)i.j(0,"click",new A.C_(a))
if(p)i.j(0,"dragstart",new A.C0(a))
s=A.H("button",r,[a.f],i,d)
break A}if(a instanceof A.av){s=new A.bD(a,"",!1,d,d,d)
break A}if(a instanceof A.dv){s=A.Kw(a)
break A}if(a instanceof A.bF){s=a.d
r=t.N
q=t.X
p=A.e(["title",s],r,q)
o=a.b
s=[A.H("option",A.e(["value","","disabled",!0,"selected",o==null],r,q),[s],d,d)]
for(l=a.a,k=l.length,n=0;n<l.length;l.length===k||(0,A.p)(l),++n){j=l[n]
h=j.a
s.push(A.H("option",A.e(["value",h,"selected",h===o],r,q),[j.b],d,d))}s=A.H("select",p,s,A.e(["change",new A.C1(a)],r,t.v),d)
break A}if(a instanceof A.bc){s=a.c?"wide":""
r=t.N
q=t.X
s=A.e(["class",s],r,q)
p=[]
o=a.a
l=o.length
if(l!==0){k=[]
for(j=A.F(o),l=new J.bq(o,l,j.i("bq<1>")),j=j.c;l.m();){o=l.d
if(o==null)o=j.a(o)
k.push(A.H("th",A.x(r,q),[o],d,d))}p.push(A.H("tr",A.x(r,q),k,d,d))}for(o=a.b,l=A.F(o),o=new J.bq(o,o.length,l.i("bq<1>")),l=l.c;o.m();){k=o.d
if(k==null)k=l.a(k)
j=A.e(["class",k.b?"on":""],r,q)
i=[]
for(k=k.a,g=k.length,n=0;n<k.length;k.length===g||(0,A.p)(k),++n){f=k[n]
if(f instanceof A.k){e=A.q("^\\d+$",!0,!1,!1)
e=e.b.test(f.a)}else e=!1
i.push(A.H("td",A.e(["class",e?"num":""],r,q),[A.dS(f)],d,d))}p.push(A.H("tr",j,i,d,d))}s=A.H("table.plain",s,p,d,d)
break A}if(a instanceof A.dg){s=new A.e3(a,d)
break A}if(a instanceof A.fB){s=A.KA(a)
break A}if(a instanceof A.e0){s=t.N
r=t.X
r=A.H("figure.chart",A.x(s,r),[new A.iH(A.FN(a,"vars"),d),A.H("button.save",A.e(["data-id","chart.save","title","Als PNG-Bild in hellen Farben"],s,r),["Diagramm als Bild speichern"],A.cO(new A.C2(a)),d)],d,d)
s=r
break A}s=d}return s},
Ky(a){var s=A.m(A.m(v.G.document).createElement("img"))
s.onload=A.bg(new A.Bz(s,a))
s.setAttribute("src","data:image/svg+xml;charset=utf-8,"+A.Dr(2,A.FN(a,"light"),B.t,!1))},
Kk(a){var s,r,q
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
KA(a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=null,a0=new A.BA(),a1=t.N,a2=t.X,a3=A.e(["id","grid"],a1,a2),a4=[A.H("th.corner",B.a2,B.u,a,a)]
for(s=a5.b,r=a5.c,q=a5.d,p=a5.r,o=0;o<s;++o){n=(p==null?a:p.b)===o?"at":""
a4.push(A.H("th",A.e(["class",n,"style",q.$1(o)==null?a:"min-width:"+A.b(q.$1(o))+"px"],a1,a2),[r.$1(o)],a,a))}a4=A.H("thead",A.x(a1,a2),[A.H("tr",A.x(a1,a2),a4,a,a)],a,a)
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
k.push(A.H("td",A.e(["class",h+" "+g+" "+f+" "+e,"style",d,"rowspan",c,"colspan",b,"title",i.as,"data-at",j+o],a1,a2),[i.a],A.cO(i.at),a))}}r.push(A.H("tr",A.x(a1,a2),k,a,a))}a4=[A.H("table",A.x(a1,a2),[a4,A.H("tbody",A.x(a1,a2),r,a,a)],a,a)]
s=a5.w
if(s!=null)a4.push(A.dS(s))
s=a5.x
if(s!=null)a4.push(A.H("p.hint",A.x(a1,a2),[s],a,a))
return A.H("div.grid.sheet",a3,a4,a,a)},
Kw(a0){var s,r,q,p,o,n,m,l,k,j,i,h=null,g=a0.gjH(),f=new A.Bw(a0),e=t.N,d=t.X,c=A.e(["id","band"],e,d),b=A.e(["role","tablist","aria-label","Men\xfcband"],e,d),a=[]
for(s=a0.a,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
o=p===g
n=o?"on":""
m=p.c?"context":""
l=p.d!=null?"file":""
o=o?"true":"false"
k=p.a
a.push(A.H("button",A.e(["class",n+" "+m+" "+l,"role","tab","aria-selected",o,"title",p.e,"data-tab",k],e,d),[k],A.cO(new A.Bu(f,p)),h))}b=A.H("div.bandtabs",b,a,A.e(["keydown",new A.Bv(a0,g)],e,t.v),h)
a=g==null
s=a?h:g.a
s=A.e(["role","tabpanel","aria-label",s==null?"":s],e,d)
r=[]
a=a?h:g.b
if(a==null)a=B.aA
o=a.length
q=0
for(;q<a.length;a.length===o||(0,A.p)(a),++q){j=a[q]
n=j.a
m=A.e(["role","group","aria-label",n],e,d)
l=j.b
k=A.F(l)
i=k.i("U<1,ab>")
l=A.S(new A.U(l,k.i("ab(1)").a(A.CH()),i),i.i("Q.E"))
r.push(A.H("div.bandgroup",m,[A.H("div.bandparts",A.x(e,d),l,h,h),A.H("small.bandname",A.x(e,d),[n],h,h)],h,h))}return A.H("div.band",c,[b,A.H("div.bandrow",s,r,h,h)],h,h)},
Cg:function Cg(){},
BT:function BT(a){this.a=a},
BF:function BF(a){this.a=a},
d0:function d0(a,b,c){this.c=a
this.d=b
this.a=c},
hm:function hm(){var _=this
_.c=_.a=_.f=_.e=_.d=null},
Ax:function Ax(a){this.a=a},
Aw:function Aw(){},
Ay:function Ay(a){this.a=a},
Av:function Av(){},
Az:function Az(a){this.a=a},
At:function At(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
Au:function Au(){},
AA:function AA(a){this.a=a},
AB:function AB(){},
As:function As(){},
Ap:function Ap(a){this.a=a},
Aq:function Aq(a){this.a=a},
Am:function Am(a,b){this.a=a
this.b=b},
An:function An(a,b){this.a=a
this.b=b},
Al:function Al(a,b){this.a=a
this.b=b},
Ao:function Ao(a){this.a=a},
Ae:function Ae(a){this.a=a},
Af:function Af(a){this.a=a},
Aj:function Aj(a){this.a=a},
Ak:function Ak(){},
Ag:function Ag(a,b,c){this.a=a
this.b=b
this.c=c},
Ah:function Ah(a){this.a=a},
Ai:function Ai(a){this.a=a},
Ar:function Ar(){},
B_:function B_(a){this.a=a},
B0:function B0(a){this.a=a},
B1:function B1(a,b){this.a=a
this.b=b},
Bl:function Bl(){},
BX:function BX(){},
BY:function BY(){},
BZ:function BZ(a){this.a=a},
C_:function C_(a){this.a=a},
C0:function C0(a){this.a=a},
C1:function C1(a){this.a=a},
C2:function C2(a){this.a=a},
Bz:function Bz(a,b){this.a=a
this.b=b},
By:function By(a){this.a=a},
bD:function bD(a,b,c,d,e,f){var _=this
_.c=a
_.d=b
_.e=c
_.f=d
_.r=e
_.a=f},
jx:function jx(a){var _=this
_.d=null
_.e=a
_.r=_.f=null
_.w=!1
_.x=null
_.y=0
_.z=!1
_.c=_.a=null},
vQ:function vQ(a){this.a=a},
vR:function vR(a){this.a=a},
vE:function vE(a,b){this.a=a
this.b=b},
vC:function vC(a){this.a=a},
vD:function vD(a,b){this.a=a
this.b=b},
vJ:function vJ(a){this.a=a},
vK:function vK(a){this.a=a},
vL:function vL(a){this.a=a},
vM:function vM(a){this.a=a},
vN:function vN(a,b,c){this.a=a
this.b=b
this.c=c},
vG:function vG(a,b,c){this.a=a
this.b=b
this.c=c},
vH:function vH(a){this.a=a},
vI:function vI(){},
vO:function vO(a,b){this.a=a
this.b=b},
vF:function vF(a){this.a=a},
vP:function vP(a,b){this.a=a
this.b=b},
e3:function e3(a,b){this.c=a
this.a=b},
jD:function jD(){var _=this
_.c=_.a=_.f=_.e=_.d=null},
xV:function xV(a,b,c){this.a=a
this.b=b
this.c=c},
yf:function yf(){},
yt:function yt(a){this.a=a},
yr:function yr(a,b){this.a=a
this.b=b},
ys:function ys(){},
yo:function yo(a){this.a=a},
yp:function yp(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
yq:function yq(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
y8:function y8(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
yd:function yd(a){this.a=a},
ye:function ye(a){this.a=a},
y9:function y9(a,b){this.a=a
this.b=b},
ya:function ya(a,b,c){this.a=a
this.b=b
this.c=c},
yb:function yb(a,b,c){this.a=a
this.b=b
this.c=c},
yc:function yc(a,b,c){this.a=a
this.b=b
this.c=c},
yg:function yg(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
yn:function yn(a){this.a=a},
y7:function y7(a){this.a=a},
y_:function y_(a,b){this.a=a
this.b=b},
y0:function y0(a){this.a=a},
y1:function y1(a){this.a=a},
y2:function y2(a,b){this.a=a
this.b=b},
y3:function y3(){},
y4:function y4(a,b){this.a=a
this.b=b},
xX:function xX(a,b){this.a=a
this.b=b},
xY:function xY(a,b){this.a=a
this.b=b},
y5:function y5(a,b){this.a=a
this.b=b},
xW:function xW(a,b){this.a=a
this.b=b},
y6:function y6(a,b){this.a=a
this.b=b},
yh:function yh(){},
yi:function yi(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
xZ:function xZ(a,b){this.a=a
this.b=b},
yj:function yj(a){this.a=a},
yk:function yk(a,b){this.a=a
this.b=b},
yl:function yl(a,b){this.a=a
this.b=b},
ym:function ym(a,b){this.a=a
this.b=b},
BA:function BA(){},
e9:function e9(a,b){this.c=a
this.a=b},
jH:function jH(){var _=this
_.d=$
_.e=!1
_.c=_.a=null},
z1:function z1(a){this.a=a},
yZ:function yZ(a){this.a=a},
yY:function yY(a){this.a=a},
z_:function z_(a){this.a=a},
yX:function yX(a){this.a=a},
z0:function z0(a,b){this.a=a
this.b=b},
yV:function yV(a){this.a=a},
yW:function yW(a,b){this.a=a
this.b=b},
Bw:function Bw(a){this.a=a},
Bu:function Bu(a,b){this.a=a
this.b=b},
Bv:function Bv(a,b){this.a=a
this.b=b},
Bs:function Bs(){},
Bt:function Bt(a){this.a=a},
HY(a,b){var s=new A.fJ(A.m(new v.G.Worker(b)),A.x(t.S,t.kn))
s.im(a,b,"/work")
return s},
fJ:function fJ(a,b){var _=this
_.b=a
_.c=b
_.d=0
_.e=$
_.w=_.r=null},
nZ:function nZ(a){this.a=a},
o_:function o_(a){this.a=a},
o0:function o0(a){this.a=a},
Gb(a){return v.mangledGlobalNames[a]},
Lw(a){if(typeof dartPrint=="function"){dartPrint(a)
return}if(typeof console=="object"&&typeof console.log!="undefined"){console.log(a)
return}if(typeof print=="function"){print(a)
return}throw"Unable to print message: "+String(a)},
G1(a,b,c){A.FO(c,t.n,"T","min")
return Math.min(c.a(a),c.a(b))},
G0(a,b,c){A.FO(c,t.n,"T","max")
return Math.max(c.a(a),c.a(b))},
Lh(a,b,c,d){var s,r,q,p,o,n=A.x(d,c.i("E<0>"))
for(s=c.i("N<0>"),r=0;r<1;++r){q=a[r]
p=b.$1(q)
o=n.h(0,p)
if(o==null){o=A.c([],s)
n.j(0,p,o)
p=o}else p=o
J.eW(p,q)}return n},
L7(a){var s,r=a.c.a.h(0,"charset")
if(a.a==="application"&&a.b==="json"&&r==null)return B.t
if(r!=null){s=A.Ef(r)
if(s==null)s=B.w}else s=B.w
return s},
DP(a){if(t.ev.b(a))return a
if(t.jv.b(a))return J.GK(B.O.gjD(a),0,null)
return new Uint8Array(A.B2(a))},
LH(a){return new A.e_(a)},
LM(a,b,c,d){var s,r,q,p
try{q=c.$0()
return q}catch(p){q=A.ae(p)
if(q instanceof A.el){s=q
throw A.l(A.HK("Invalid "+a+": "+s.a,s.b,s.gcO()))}else if(t.lW.b(q)){r=q
throw A.l(A.aD("Invalid "+a+' "'+b+'": '+r.geG(),r.gcO(),r.gad()))}else throw p}},
DK(a){var s=$.Gg()
if(s.a$!=null)A.W(A.bm("A root component is already mounted. Call detachRootComponent() before mounting another."))
s.c="body"
s.hY(a)
return s},
iy(a){return new A.ce(A.Hv(a),t.kP)},
Hv(a){return function(){var s=a
var r=0,q=1,p=[],o,n
return function $async$iy(b,c,d){if(c===1){p.push(d)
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
FS(){var s,r,q,p,o=null
try{o=A.nt()}catch(s){if(t.mA.b(A.ae(s))){r=$.AZ
if(r!=null)return r
throw s}else throw s}if(J.j(o,$.Ft)){r=$.AZ
r.toString
return r}$.Ft=o
if($.DS()===$.hH())r=$.AZ=o.b6(".").n(0)
else{q=o.eT()
p=q.length-1
r=$.AZ=p===0?q:B.a.A(q,0,p)}return r},
FY(a){var s
if(!(a>=65&&a<=90))s=a>=97&&a<=122
else s=!0
return s},
FT(a,b){var s,r,q=null,p=a.length,o=b+2
if(p<o)return q
if(!(b>=0&&b<p))return A.h(a,b)
if(!A.FY(a.charCodeAt(b)))return q
s=b+1
if(!(s<p))return A.h(a,s)
if(a.charCodeAt(s)!==58){r=b+4
if(p<r)return q
if(B.a.A(a,s,r).toLowerCase()!=="%3a")return q
b=o}s=b+2
if(p===s)return s
if(!(s>=0&&s<p))return A.h(a,s)
if(a.charCodeAt(s)!==47)return q
return b+3},
Lp(a){var s,r,q,p
if(a.gl(0)===0)return!0
s=a.gC(0)
for(r=A.ag(a,1,null,a.$ti.i("Q.E")),q=r.$ti,r=new A.R(r,r.gl(0),q.i("R<Q.E>")),q=q.i("Q.E");r.m();){p=r.d
if(!J.j(p==null?q.a(p):p,s))return!1}return!0},
LA(a,b,c){var s=B.b.aw(a,null)
if(s<0)throw A.l(A.ak(A.b(a)+" contains no null elements.",null))
B.b.j(a,s,b)},
G7(a,b,c){var s=B.b.aw(a,b)
if(s<0)throw A.l(A.ak(A.b(a)+" contains no elements matching "+b.n(0)+".",null))
B.b.j(a,s,null)},
L3(a,b){var s,r,q,p
for(s=new A.bO(a),r=t.e,s=new A.R(s,s.gl(0),r.i("R<I.E>")),r=r.i("I.E"),q=0;s.m();){p=s.d
if((p==null?r.a(p):p)===b)++q}return q},
C8(a,b,c){var s,r,q
if(b.length===0)for(s=0;;){r=B.a.b3(a,"\n",s)
if(r===-1)return a.length-s>=c?s:null
if(r-s>=c)return s
s=r+1}r=B.a.aw(a,b)
while(r!==-1){q=r===0?0:B.a.dv(a,"\n",r-1)+1
if(c===r-q)return q
r=B.a.b3(a,b,r+1)}return null},
Eh(){return A.m(A.m(v.G.document).createElement("a"))},
Ls(){var s,r,q=v.G,p=A.L(A.m(q.document).head)
p.toString
s=$.DX()
s.textContent=A.FR(null)
p.append(s)
s=A.q("/app/([^/]+)/",!0,!1,!1).X(A.n(A.m(A.m(q.window).location).pathname))
if(s==null)r=null
else{p=s.b
if(1>=p.length)return A.h(p,1)
r=p[1]}if(r!=null)A.JY(r)
else if(A.L(A.m(q.window).parent)!=null&&A.L(A.m(q.window).parent)!==A.m(q.window))A.JZ()
else A.JB()}},B={}
var w=[A,J,B]
var $={}
A.D1.prototype={}
J.ie.prototype={
N(a,b){return a===b},
gM(a){return A.eg(a)},
n(a){return"Instance of '"+A.iG(a)+"'"},
ga9(a){return A.bi(A.Ds(this))}}
J.ih.prototype={
n(a){return String(a)},
gM(a){return a?519018:218159},
ga9(a){return A.bi(t.y)},
$iai:1,
$iA:1}
J.fd.prototype={
N(a,b){return null==b},
n(a){return"null"},
gM(a){return 0},
$iai:1,
$iao:1}
J.fe.prototype={$ia1:1}
J.cW.prototype={
gM(a){return 0},
ga9(a){return B.d6},
n(a){return String(a)}}
J.iE.prototype={}
J.dB.prototype={}
J.cs.prototype={
n(a){var s=a[$.Gh()]
if(s==null)s=a[$.k8()]
if(s==null)return this.i7(a)
return"JavaScript function for "+J.bo(s)},
$icm:1}
J.e6.prototype={
gM(a){return 0},
n(a){return String(a)}}
J.e7.prototype={
gM(a){return 0},
n(a){return String(a)}}
J.N.prototype={
cg(a,b){return new A.ck(a,A.F(a).i("@<1>").F(b).i("ck<1,2>"))},
t(a,b){A.F(a).c.a(b)
a.$flags&1&&A.aC(a,29)
a.push(b)},
dA(a,b){var s
a.$flags&1&&A.aC(a,"removeAt",1)
s=a.length
if(b>=s)throw A.l(A.n8(b,null))
return a.splice(b,1)[0]},
k9(a,b,c){var s
A.F(a).c.a(c)
a.$flags&1&&A.aC(a,"insert",2)
s=a.length
if(b>s)throw A.l(A.n8(b,null))
a.splice(b,0,c)},
eD(a,b,c){var s,r
A.F(a).i("o<1>").a(c)
a.$flags&1&&A.aC(a,"insertAll",2)
A.EB(b,0,a.length,"index")
if(!t.V.b(c))c=J.GO(c)
s=J.aq(c)
a.length=a.length+s
r=b+s
this.br(a,r,a.length,a,b)
this.cM(a,b,r,c)},
hs(a){a.$flags&1&&A.aC(a,"removeLast",1)
if(a.length===0)throw A.l(A.k3(a,-1))
return a.pop()},
T(a,b){var s
a.$flags&1&&A.aC(a,"remove",1)
for(s=0;s<a.length;++s)if(J.j(a[s],b)){a.splice(s,1)
return!0}return!1},
kJ(a,b){A.F(a).i("A(1)").a(b)
a.$flags&1&&A.aC(a,17)
this.fH(a,b,!1)},
fH(a,b,c){var s,r,q,p,o
A.F(a).i("A(1)").a(b)
s=[]
r=a.length
for(q=0;q<r;++q){p=a[q]
if(!b.$1(p)===c)s.push(p)
if(a.length!==r)throw A.l(A.au(a))}o=s.length
if(o===r)return
this.sl(a,o)
for(q=0;q<s.length;++q)a[q]=s[q]},
u(a,b){var s
A.F(a).i("o<1>").a(b)
a.$flags&1&&A.aC(a,"addAll",2)
if(Array.isArray(b)){this.iq(a,b)
return}for(s=J.a0(b);s.m();)a.push(s.gp())},
iq(a,b){var s,r
t.dG.a(b)
s=b.length
if(s===0)return
if(a===b)throw A.l(A.au(a))
for(r=0;r<s;++r)a.push(b[r])},
a8(a){a.$flags&1&&A.aC(a,"clear","clear")
a.length=0},
aV(a,b,c){var s=A.F(a)
return new A.U(a,s.F(c).i("1(2)").a(b),s.i("@<1>").F(c).i("U<1,2>"))},
B(a,b){var s,r=A.bb(a.length,"",!1,t.N)
for(s=0;s<a.length;++s)this.j(r,s,A.b(a[s]))
return r.join(b)},
ds(a){return this.B(a,"")},
aQ(a,b){return A.ag(a,0,A.aF(b,"count",t.S),A.F(a).c)},
aA(a,b){return A.ag(a,b,null,A.F(a).c)},
bS(a,b){var s,r,q
A.F(a).i("1(1,1)").a(b)
s=a.length
if(s===0)throw A.l(A.af())
if(0>=s)return A.h(a,0)
r=a[0]
for(q=1;q<s;++q){r=b.$2(r,a[q])
if(s!==a.length)throw A.l(A.au(a))}return r},
aU(a,b,c,d){var s,r,q
d.a(b)
A.F(a).F(d).i("1(1,2)").a(c)
s=a.length
for(r=b,q=0;q<s;++q){r=c.$2(r,a[q])
if(a.length!==s)throw A.l(A.au(a))}return r},
a1(a,b){if(!(b>=0&&b<a.length))return A.h(a,b)
return a[b]},
b_(a,b,c){var s=a.length
if(b>s)throw A.l(A.ap(b,0,s,"start",null))
if(c==null)c=s
else if(c<b||c>s)throw A.l(A.ap(c,b,s,"end",null))
if(b===c)return A.c([],A.F(a))
return A.c(a.slice(b,c),A.F(a))},
c0(a,b){return this.b_(a,b,null)},
gC(a){if(a.length>0)return a[0]
throw A.l(A.af())},
ga4(a){var s=a.length
if(s>0)return a[s-1]
throw A.l(A.af())},
gdM(a){var s=a.length
if(s===1){if(0>=s)return A.h(a,0)
return a[0]}if(s===0)throw A.l(A.af())
throw A.l(A.Hj())},
br(a,b,c,d,e){var s,r,q,p,o
A.F(a).i("o<1>").a(d)
a.$flags&2&&A.aC(a,5)
A.cy(b,c,a.length)
s=c-b
if(s===0)return
A.aE(e,"skipCount")
if(t.j.b(d)){r=d
q=e}else{r=J.eX(d,e).aY(0,!1)
q=0}p=J.ad(r)
if(q+s>p.gl(r))throw A.l(A.Ei())
if(q<b)for(o=s-1;o>=0;--o)a[b+o]=p.h(r,q+o)
else for(o=0;o<s;++o)a[b+o]=p.h(r,q+o)},
cM(a,b,c,d){return this.br(a,b,c,d,0)},
aO(a,b){var s,r
A.F(a).i("A(1)").a(b)
s=a.length
for(r=0;r<s;++r){if(b.$1(a[r]))return!0
if(a.length!==s)throw A.l(A.au(a))}return!1},
aL(a,b){var s,r,q,p,o,n=A.F(a)
n.i("d(1,1)?").a(b)
a.$flags&2&&A.aC(a,"sort")
s=a.length
if(s<2)return
if(b==null)b=J.K3()
if(s===2){r=a[0]
q=a[1]
n=b.$2(r,q)
if(typeof n!=="number")return n.aK()
if(n>0){a[0]=q
a[1]=r}return}p=0
if(n.c.b(null))for(o=0;o<a.length;++o)if(a[o]===void 0){a[o]=null;++p}a.sort(A.dR(b,2))
if(p>0)this.j5(a,p)},
hT(a){return this.aL(a,null)},
j5(a,b){var s,r=a.length
for(;s=r-1,r>0;r=s)if(a[s]===null){a[s]=void 0;--b
if(b===0)break}},
aw(a,b){var s,r=a.length
if(0>=r)return-1
for(s=0;s<r;++s){if(!(s<a.length))return A.h(a,s)
if(J.j(a[s],b))return s}return-1},
q(a,b){var s
for(s=0;s<a.length;++s)if(J.j(a[s],b))return!0
return!1},
gK(a){return a.length===0},
gW(a){return a.length!==0},
n(a){return A.D_(a,"[","]")},
aY(a,b){var s=A.F(a)
return b?A.c(a.slice(0),s):J.Ej(a.slice(0),s.c)},
b7(a){return this.aY(a,!0)},
gD(a){return new J.bq(a,a.length,A.F(a).i("bq<1>"))},
gM(a){return A.eg(a)},
gl(a){return a.length},
sl(a,b){a.$flags&1&&A.aC(a,"set length","change the length of")
if(b<0)throw A.l(A.ap(b,0,null,"newLength",null))
if(b>a.length)A.F(a).c.a(null)
a.length=b},
h(a,b){A.J(b)
if(!(b>=0&&b<a.length))throw A.l(A.k3(a,b))
return a[b]},
j(a,b,c){A.F(a).c.a(c)
a.$flags&2&&A.aC(a)
if(!(b>=0&&b<a.length))throw A.l(A.k3(a,b))
a[b]=c},
bP(a,b){var s
A.F(a).i("A(1)").a(b)
if(0>=a.length)return-1
for(s=0;s<a.length;++s)if(b.$1(a[s]))return s
return-1},
ga9(a){return A.bi(A.F(a))},
$iaT:1,
$iM:1,
$io:1,
$iE:1}
J.ig.prototype={
kM(a){var s,r,q
if(!Array.isArray(a))return null
s=a.$flags|0
if((s&4)!==0)r="const, "
else if((s&2)!==0)r="unmodifiable, "
else r=(s&1)!==0?"fixed, ":""
q="Instance of '"+A.iG(a)+"'"
if(r==="")return q
return q+" ("+r+"length: "+a.length+")"}}
J.mK.prototype={}
J.bq.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s,r=this,q=r.a,p=q.length
if(r.b!==p){q=A.p(q)
throw A.l(q)}s=r.c
if(s>=p){r.d=null
return!1}r.d=q[s]
r.c=s+1
return!0},
$ia2:1}
J.e5.prototype={
a6(a,b){var s
A.aS(b)
if(a<b)return-1
else if(a>b)return 1
else if(a===b){if(a===0){s=this.gdr(b)
if(this.gdr(a)===s)return 0
if(this.gdr(a))return-1
return 1}return 0}else if(isNaN(a)){if(isNaN(b))return 0
return 1}else return-1},
gdr(a){return a===0?1/a<0:a<0},
al(a){var s
if(a>=-2147483648&&a<=2147483647)return a|0
if(isFinite(a)){s=a<0?Math.ceil(a):Math.floor(a)
return s+0}throw A.l(A.am(""+a+".toInt()"))},
h9(a){var s,r
if(a>=0){if(a<=2147483647){s=a|0
return a===s?s:s+1}}else if(a>=-2147483648)return a|0
r=Math.ceil(a)
if(isFinite(r))return r
throw A.l(A.am(""+a+".ceil()"))},
bO(a){var s,r
if(a>=0){if(a<=2147483647)return a|0}else if(a>=-2147483648){s=a|0
return a===s?s:s-1}r=Math.floor(a)
if(isFinite(r))return r
throw A.l(A.am(""+a+".floor()"))},
aj(a){if(a>0){if(a!==1/0)return Math.round(a)}else if(a>-1/0)return 0-Math.round(0-a)
throw A.l(A.am(""+a+".round()"))},
aX(a){if(a<0)return-Math.round(-a)
else return Math.round(a)},
aq(a,b,c){if(B.e.a6(b,c)>0)throw A.l(A.eP(b))
if(this.a6(a,b)<0)return b
if(this.a6(a,c)>0)return c
return a},
am(a,b){var s
if(b>20)throw A.l(A.ap(b,0,20,"fractionDigits",null))
s=a.toFixed(b)
if(a===0&&this.gdr(a))return"-"+s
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
an(a,b){var s=a%b
if(s===0)return 0
if(s>0)return s
if(b<0)return s-b
else return s+b},
ih(a,b){if((a|0)===a)if(b>=1||b<-1)return a/b|0
return this.fQ(a,b)},
ai(a,b){return(a|0)===a?a/b|0:this.fQ(a,b)},
fQ(a,b){var s=a/b
if(s>=-2147483648&&s<=2147483647)return s|0
if(s>0){if(s!==1/0)return Math.floor(s)}else if(s>-1/0)return Math.ceil(s)
throw A.l(A.am("Result of truncating division is "+A.b(s)+": "+A.b(a)+" ~/ "+b))},
cc(a,b){var s
if(a>0)s=this.fN(a,b)
else{s=b>31?31:b
s=a>>s>>>0}return s},
ja(a,b){if(0>b)throw A.l(A.eP(b))
return this.fN(a,b)},
fN(a,b){return b>31?0:a>>>b},
ga9(a){return A.bi(t.n)},
$iat:1,
$iK:1,
$iaa:1}
J.fc.prototype={
ga9(a){return A.bi(t.S)},
$iai:1,
$id:1}
J.ii.prototype={
ga9(a){return A.bi(t.d)},
$iai:1}
J.cr.prototype={
d6(a,b,c){var s=b.length
if(c>s)throw A.l(A.ap(c,0,s,null,null))
return new A.jQ(b,a,c)},
be(a,b){return this.d6(a,b,0)},
bC(a,b,c){var s,r,q,p,o=null
if(c<0||c>b.length)throw A.l(A.ap(c,0,b.length,o,o))
s=a.length
r=b.length
if(c+s>r)return o
for(q=0;q<s;++q){p=c+q
if(!(p>=0&&p<r))return A.h(b,p)
if(b.charCodeAt(p)!==a.charCodeAt(q))return o}return new A.eo(c,a)},
aE(a,b){var s=b.length,r=a.length
if(s>r)return!1
return b===this.O(a,r-s)},
Y(a,b,c){A.EB(0,0,a.length,"startIndex")
return A.k7(a,b,c,0)},
aB(a,b){var s
if(typeof b=="string")return A.c(a.split(b),t.s)
else{if(b instanceof A.c3){s=b.e
s=!(s==null?b.e=b.iD():s)}else s=!1
if(s)return A.c(a.split(b.b),t.s)
else return this.iJ(a,b)}},
bn(a,b,c,d){var s=A.cy(b,c,a.length)
return A.DO(a,b,s,d)},
iJ(a,b){var s,r,q,p,o,n,m=A.c([],t.s)
for(s=J.CO(b,a),s=s.gD(s),r=0,q=1;s.m();){p=s.gp()
o=p.gJ()
n=p.gI()
q=n-o
if(q===0&&r===o)continue
B.b.t(m,this.A(a,r,o))
r=n}if(r<a.length||q>0)B.b.t(m,this.O(a,r))
return m},
a_(a,b,c){var s
t.m4.a(b)
if(c<0||c>a.length)throw A.l(A.ap(c,0,a.length,null,null))
if(typeof b=="string"){s=c+b.length
if(s>a.length)return!1
return b===a.substring(c,s)}return J.E0(b,a,c)!=null},
E(a,b){return this.a_(a,b,0)},
A(a,b,c){A.dP(c)
return a.substring(b,A.cy(b,c,a.length))},
O(a,b){return this.A(a,b,null)},
v(a){var s,r,q,p=a.trim(),o=p.length
if(o===0)return p
if(0>=o)return A.h(p,0)
if(p.charCodeAt(0)===133){s=J.El(p,1)
if(s===o)return""}else s=0
r=o-1
if(!(r>=0))return A.h(p,r)
q=p.charCodeAt(r)===133?J.Em(p,r):o
if(s===0&&q===o)return p
return p.substring(s,q)},
bo(a){var s=a.trimStart(),r=s.length
if(r===0)return s
if(0>=r)return A.h(s,0)
if(s.charCodeAt(0)!==133)return s
return s.substring(J.El(s,1))},
kL(a){var s,r=a.trimEnd(),q=r.length
if(q===0)return r
s=q-1
if(!(s>=0))return A.h(r,s)
if(r.charCodeAt(s)!==133)return r
return r.substring(0,J.Em(r,s))},
aZ(a,b){var s,r
if(0>=b)return""
if(b===1||a.length===0)return a
if(b!==b>>>0)throw A.l(B.b3)
for(s=a,r="";;){if((b&1)===1)r=s+r
b=b>>>1
if(b===0)break
s+=s}return r},
bm(a,b,c){var s=b-a.length
if(s<=0)return a
return this.aZ(c,s)+a},
ku(a,b){var s=b-a.length
if(s<=0)return a
return a+this.aZ(" ",s)},
b3(a,b,c){var s,r,q,p
if(c<0||c>a.length)throw A.l(A.ap(c,0,a.length,null,null))
if(typeof b=="string")return a.indexOf(b,c)
if(b instanceof A.c3){s=b.e5(a,c)
return s==null?-1:s.b.index}for(r=a.length,q=J.hB(b),p=c;p<=r;++p)if(q.bC(b,a,p)!=null)return p
return-1},
aw(a,b){return this.b3(a,b,0)},
dv(a,b,c){var s,r
if(c==null)c=a.length
else if(c<0||c>a.length)throw A.l(A.ap(c,0,a.length,null,null))
s=b.length
r=a.length
if(c+s>r)c=r-s
return a.lastIndexOf(b,c)},
cu(a,b){return this.dv(a,b,null)},
q(a,b){return A.LC(a,b,0)},
a6(a,b){var s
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
ga9(a){return A.bi(t.N)},
gl(a){return a.length},
$iaT:1,
$iai:1,
$iat:1,
$ief:1,
$ia:1}
A.d2.prototype={
gD(a){return new A.f1(J.a0(this.gaN()),A.z(this).i("f1<1,2>"))},
gl(a){return J.aq(this.gaN())},
gK(a){return J.cP(this.gaN())},
gW(a){return J.db(this.gaN())},
aA(a,b){var s=A.z(this)
return A.lV(J.eX(this.gaN(),b),s.c,s.y[1])},
aQ(a,b){var s=A.z(this)
return A.lV(J.CR(this.gaN(),b),s.c,s.y[1])},
a1(a,b){return A.z(this).y[1].a(J.hI(this.gaN(),b))},
gC(a){return A.z(this).y[1].a(J.kc(this.gaN()))},
q(a,b){return J.E_(this.gaN(),b)},
n(a){return J.bo(this.gaN())}}
A.f1.prototype={
m(){return this.a.m()},
gp(){return this.$ti.y[1].a(this.a.gp())},
$ia2:1}
A.dc.prototype={
gaN(){return this.a}}
A.fS.prototype={$iM:1}
A.fP.prototype={
h(a,b){return this.$ti.y[1].a(J.a5(this.a,A.J(b)))},
j(a,b,c){var s=this.$ti
J.aM(this.a,b,s.c.a(s.y[1].a(c)))},
sl(a,b){J.GM(this.a,b)},
t(a,b){var s=this.$ti
J.eW(this.a,s.c.a(s.y[1].a(b)))},
aL(a,b){var s
this.$ti.i("d(2,2)?").a(b)
s=b==null?null:new A.on(this,b)
J.E1(this.a,s)},
$iM:1,
$iE:1}
A.on.prototype={
$2(a,b){var s=this.a.$ti,r=s.c
r.a(a)
r.a(b)
s=s.y[1]
return this.b.$2(s.a(a),s.a(b))},
$S(){return this.a.$ti.i("d(1,1)")}}
A.ck.prototype={
cg(a,b){return new A.ck(this.a,this.$ti.i("@<1>").F(b).i("ck<1,2>"))},
gaN(){return this.a}}
A.dd.prototype={
G(a,b,c){return new A.dd(this.a,this.$ti.i("@<1,2>").F(b).F(c).i("dd<1,2,3,4>"))},
V(a){return this.a.V(a)},
h(a,b){return this.$ti.i("4?").a(this.a.h(0,b))},
T(a,b){return this.$ti.i("4?").a(this.a.T(0,b))},
ah(a,b){this.a.ah(0,new A.lX(this,this.$ti.i("~(3,4)").a(b)))},
ga3(){var s=this.$ti
return A.lV(this.a.ga3(),s.c,s.y[2])},
gl(a){var s=this.a
return s.gl(s)},
gK(a){var s=this.a
return s.gK(s)},
gW(a){var s=this.a
return s.gW(s)},
gac(){return this.a.gac().aV(0,new A.lW(this),this.$ti.i("T<3,4>"))}}
A.lX.prototype={
$2(a,b){var s=this.a.$ti
s.c.a(a)
s.y[1].a(b)
this.b.$2(s.y[2].a(a),s.y[3].a(b))},
$S(){return this.a.$ti.i("~(1,2)")}}
A.lW.prototype={
$1(a){var s=this.a.$ti
s.i("T<1,2>").a(a)
return new A.T(s.y[2].a(a.a),s.y[3].a(a.b),s.i("T<3,4>"))},
$S(){return this.a.$ti.i("T<3,4>(T<1,2>)")}}
A.cV.prototype={
n(a){return"LateInitializationError: "+this.a}}
A.bO.prototype={
gl(a){return this.a.length},
h(a,b){var s
A.J(b)
s=this.a
if(!(b>=0&&b<s.length))return A.h(s,b)
return s.charCodeAt(b)}}
A.Cp.prototype={
$0(){return A.mf(null,t.H)},
$S:1}
A.nd.prototype={}
A.M.prototype={}
A.Q.prototype={
gD(a){var s=this
return new A.R(s,s.gl(s),A.z(s).i("R<Q.E>"))},
gK(a){return this.gl(this)===0},
gC(a){if(this.gl(this)===0)throw A.l(A.af())
return this.a1(0,0)},
q(a,b){var s,r=this,q=r.gl(r)
for(s=0;s<q;++s){if(J.j(r.a1(0,s),b))return!0
if(q!==r.gl(r))throw A.l(A.au(r))}return!1},
jY(a,b){var s,r,q,p=this
A.z(p).i("A(Q.E)").a(b)
s=p.gl(p)
for(r=0;r<s;++r){q=p.a1(0,r)
if(b.$1(q))return q
if(s!==p.gl(p))throw A.l(A.au(p))}throw A.l(A.af())},
B(a,b){var s,r,q,p=this,o=p.gl(p)
if(b.length!==0){if(o===0)return""
s=A.b(p.a1(0,0))
if(o!==p.gl(p))throw A.l(A.au(p))
for(r=s,q=1;q<o;++q){r=r+b+A.b(p.a1(0,q))
if(o!==p.gl(p))throw A.l(A.au(p))}return r.charCodeAt(0)==0?r:r}else{for(q=0,r="";q<o;++q){r+=A.b(p.a1(0,q))
if(o!==p.gl(p))throw A.l(A.au(p))}return r.charCodeAt(0)==0?r:r}},
ds(a){return this.B(0,"")},
aV(a,b,c){var s=A.z(this)
return new A.U(this,s.F(c).i("1(Q.E)").a(b),s.i("@<Q.E>").F(c).i("U<1,2>"))},
bS(a,b){var s,r,q,p=this
A.z(p).i("Q.E(Q.E,Q.E)").a(b)
s=p.gl(p)
if(s===0)throw A.l(A.af())
r=p.a1(0,0)
for(q=1;q<s;++q){r=b.$2(r,p.a1(0,q))
if(s!==p.gl(p))throw A.l(A.au(p))}return r},
aA(a,b){return A.ag(this,b,null,A.z(this).i("Q.E"))},
aQ(a,b){return A.ag(this,0,A.aF(b,"count",t.S),A.z(this).i("Q.E"))},
aY(a,b){var s=A.z(this).i("Q.E")
if(b)s=A.S(this,s)
else{s=A.S(this,s)
s.$flags=1
s=s}return s}}
A.dy.prototype={
il(a,b,c,d){var s,r=this.b
A.aE(r,"start")
s=this.c
if(s!=null){A.aE(s,"end")
if(r>s)throw A.l(A.ap(r,0,s,"start",null))}},
giK(){var s=J.aq(this.a),r=this.c
if(r==null||r>s)return s
return r},
gjc(){var s=J.aq(this.a),r=this.b
if(r>s)return s
return r},
gl(a){var s,r=J.aq(this.a),q=this.b
if(q>=r)return 0
s=this.c
if(s==null||s>=r)return r-q
return s-q},
a1(a,b){var s=this,r=s.gjc()+b
if(b<0||r>=s.giK())throw A.l(A.mE(b,s.gl(0),s,"index"))
return J.hI(s.a,r)},
aA(a,b){var s,r,q=this
A.aE(b,"count")
s=q.b+b
r=q.c
if(r!=null&&s>=r)return new A.dl(q.$ti.i("dl<1>"))
return A.ag(q.a,s,r,q.$ti.c)},
aQ(a,b){var s,r,q,p=this
A.aE(b,"count")
s=p.c
r=p.b
q=r+b
if(s==null)return A.ag(p.a,r,q,p.$ti.c)
else{if(s<q)return p
return A.ag(p.a,r,q,p.$ti.c)}},
aY(a,b){var s,r,q,p=this,o=p.b,n=p.a,m=J.ad(n),l=m.gl(n),k=p.c
if(k!=null&&k<l)l=k
s=l-o
if(s<=0){n=p.$ti.c
return b?J.mJ(0,n):J.mI(0,n)}r=A.bb(s,m.a1(n,o),b,p.$ti.c)
for(q=1;q<s;++q){B.b.j(r,q,m.a1(n,o+q))
if(m.gl(n)<l)throw A.l(A.au(p))}return r},
b7(a){return this.aY(0,!0)}}
A.R.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s,r=this,q=r.a,p=J.ad(q),o=p.gl(q)
if(r.b!==o)throw A.l(A.au(q))
s=r.c
if(s>=o){r.d=null
return!1}r.d=p.a1(q,s);++r.c
return!0},
$ia2:1}
A.bT.prototype={
gD(a){return new A.fn(J.a0(this.a),this.b,A.z(this).i("fn<1,2>"))},
gl(a){return J.aq(this.a)},
gK(a){return J.cP(this.a)},
gC(a){return this.b.$1(J.kc(this.a))},
a1(a,b){return this.b.$1(J.hI(this.a,b))}}
A.dk.prototype={$iM:1}
A.fn.prototype={
m(){var s=this,r=s.b
if(r.m()){s.a=s.c.$1(r.gp())
return!0}s.a=null
return!1},
gp(){var s=this.a
return s==null?this.$ti.y[1].a(s):s},
$ia2:1}
A.U.prototype={
gl(a){return J.aq(this.a)},
a1(a,b){return this.b.$1(J.hI(this.a,b))}}
A.y.prototype={
gD(a){return new A.cI(J.a0(this.a),this.b,this.$ti.i("cI<1>"))},
aV(a,b,c){var s=this.$ti
return new A.bT(this,s.F(c).i("1(2)").a(b),s.i("@<1>").F(c).i("bT<1,2>"))}}
A.cI.prototype={
m(){var s,r
for(s=this.a,r=this.b;s.m();)if(r.$1(s.gp()))return!0
return!1},
gp(){return this.a.gp()},
$ia2:1}
A.dm.prototype={
gD(a){return new A.fa(J.a0(this.a),this.b,B.aj,this.$ti.i("fa<1,2>"))}}
A.fa.prototype={
gp(){var s=this.d
return s==null?this.$ti.y[1].a(s):s},
m(){var s,r,q=this,p=q.c
if(p==null)return!1
for(s=q.a,r=q.b;!p.m();){q.d=null
if(s.m()){q.c=null
p=J.a0(r.$1(s.gp()))
q.c=p}else return!1}q.d=q.c.gp()
return!0},
$ia2:1}
A.dz.prototype={
gD(a){var s=this.a
return new A.dA(s.gD(s),this.b,A.z(this).i("dA<1>"))}}
A.f7.prototype={
gl(a){var s=this.a,r=s.gl(s)
s=this.b
if(r>s)return s
return r},
$iM:1}
A.dA.prototype={
m(){if(--this.b>=0)return this.a.m()
this.b=-1
return!1},
gp(){if(this.b<0){this.$ti.c.a(null)
return null}return this.a.gp()},
$ia2:1}
A.cB.prototype={
aA(a,b){A.cQ(b,"count",t.S)
A.aE(b,"count")
return new A.cB(this.a,this.b+b,A.z(this).i("cB<1>"))},
gD(a){var s=this.a
return new A.fC(s.gD(s),this.b,A.z(this).i("fC<1>"))}}
A.e2.prototype={
gl(a){var s=this.a,r=s.gl(s)-this.b
if(r>=0)return r
return 0},
aA(a,b){A.cQ(b,"count",t.S)
A.aE(b,"count")
return new A.e2(this.a,this.b+b,this.$ti)},
$iM:1}
A.fC.prototype={
m(){var s,r
for(s=this.a,r=0;r<this.b;++r)s.m()
this.b=0
return s.m()},
gp(){return this.a.gp()},
$ia2:1}
A.dl.prototype={
gD(a){return B.aj},
gK(a){return!0},
gl(a){return 0},
gC(a){throw A.l(A.af())},
a1(a,b){throw A.l(A.ap(b,0,0,"index",null))},
q(a,b){return!1},
aV(a,b,c){this.$ti.F(c).i("1(2)").a(b)
return new A.dl(c.i("dl<0>"))},
aA(a,b){A.aE(b,"count")
return this},
aQ(a,b){A.aE(b,"count")
return this},
aY(a,b){var s=this.$ti.c
return b?J.mJ(0,s):J.mI(0,s)}}
A.f8.prototype={
m(){return!1},
gp(){throw A.l(A.af())},
$ia2:1}
A.fK.prototype={
gD(a){return new A.fL(J.a0(this.a),this.$ti.i("fL<1>"))}}
A.fL.prototype={
m(){var s,r
for(s=this.a,r=this.$ti.c;s.m();)if(r.b(s.gp()))return!0
return!1},
gp(){return this.$ti.c.a(this.a.gp())},
$ia2:1}
A.ds.prototype={
ge6(){var s,r,q,p
for(s=this.a,r=s.length,q=0;q<r;++q){p=s[q]
if(p!=null)return p}return null},
gK(a){return this.ge6()==null},
gW(a){return this.ge6()!=null},
gC(a){var s=this.ge6()
return s==null?A.W(A.af()):s},
gD(a){var s=this.a
return new A.ft(new J.bq(s,s.length,A.F(s).i("bq<1>")),this.$ti.i("ft<1>"))}}
A.ft.prototype={
m(){var s,r,q
this.b=null
for(s=this.a,r=s.$ti.c;s.m();){q=s.d
if(q==null)q=r.a(q)
if(q!=null){this.b=q
return!0}}return!1},
gp(){var s=this.b
return s==null?A.W(A.af()):s},
$ia2:1}
A.bR.prototype={
gl(a){return J.aq(this.a)},
gK(a){return J.cP(this.a)},
gW(a){return J.db(this.a)},
gC(a){return new A.C(this.b,J.kc(this.a))},
a1(a,b){return new A.C(b+this.b,J.hI(this.a,b))},
q(a,b){return!1},
aQ(a,b){A.cQ(b,"count",t.S)
A.aE(b,"count")
return new A.bR(J.CR(this.a,b),this.b,A.z(this).i("bR<1>"))},
aA(a,b){A.cQ(b,"count",t.S)
A.aE(b,"count")
return new A.bR(J.eX(this.a,b),b+this.b,A.z(this).i("bR<1>"))},
gD(a){return new A.a4(J.a0(this.a),this.b,A.z(this).i("a4<1>"))}}
A.dj.prototype={
q(a,b){return!1},
aQ(a,b){A.cQ(b,"count",t.S)
A.aE(b,"count")
return new A.dj(J.CR(this.a,b),this.b,this.$ti)},
aA(a,b){A.cQ(b,"count",t.S)
A.aE(b,"count")
return new A.dj(J.eX(this.a,b),this.b+b,this.$ti)},
$iM:1}
A.a4.prototype={
m(){if(++this.c>=0&&this.a.m())return!0
this.c=-2
return!1},
gp(){var s=this.c
return s>=0?new A.C(this.b+s,this.a.gp()):A.W(A.af())},
$ia2:1}
A.ar.prototype={
sl(a,b){throw A.l(A.am("Cannot change the length of a fixed-length list"))},
t(a,b){A.aK(a).i("ar.E").a(b)
throw A.l(A.am("Cannot add to a fixed-length list"))}}
A.c8.prototype={
j(a,b,c){A.z(this).i("c8.E").a(c)
throw A.l(A.am("Cannot modify an unmodifiable list"))},
sl(a,b){throw A.l(A.am("Cannot change the length of an unmodifiable list"))},
t(a,b){A.z(this).i("c8.E").a(b)
throw A.l(A.am("Cannot add to an unmodifiable list"))},
aL(a,b){A.z(this).i("d(c8.E,c8.E)?").a(b)
throw A.l(A.am("Cannot modify an unmodifiable list"))}}
A.er.prototype={}
A.cz.prototype={
gl(a){return J.aq(this.a)},
a1(a,b){var s=this.a,r=J.ad(s)
return r.a1(s,r.gl(s)-1-b)}}
A.fG.prototype={
gM(a){var s=this._hashCode
if(s!=null)return s
s=664597*B.a.gM(this.a)&536870911
this._hashCode=s
return s},
n(a){return'Symbol("'+A.HP(this)+'")'},
N(a,b){if(b==null)return!1
return b instanceof A.fG&&this.a===b.a}}
A.hy.prototype={}
A.C.prototype={$r:"+(1,2)",$s:1}
A.ay.prototype={$r:"+(1,2,3)",$s:3}
A.eF.prototype={$r:"+cursor,n,text(1,2,3)",$s:4}
A.eG.prototype={$r:"+text,values,why(1,2,3)",$s:5}
A.cc.prototype={$r:"+(1,2,3,4)",$s:6}
A.eH.prototype={$r:"+cursor,item,name,text(1,2,3,4)",$s:7}
A.cd.prototype={$r:"+file,how,key,values(1,2,3,4)",$s:8}
A.d5.prototype={$r:"+header,name,range,sheet(1,2,3,4)",$s:9}
A.hf.prototype={$r:"+item,name,text,why(1,2,3,4)",$s:10}
A.e1.prototype={
G(a,b,c){var s=A.z(this)
return A.Er(this,s.c,s.y[1],b,c)},
gK(a){return this.gl(this)===0},
gW(a){return this.gl(this)!==0},
n(a){return A.mT(this)},
T(a,b){A.H8()},
gac(){return new A.ce(this.jU(),A.z(this).i("ce<T<1,2>>"))},
jU(){var s=this
return function(){var r=0,q=1,p=[],o,n,m,l,k
return function $async$gac(a,b,c){if(b===1){p.push(c)
r=q}for(;;)switch(r){case 0:o=s.ga3(),o=o.gD(o),n=A.z(s),m=n.y[1],n=n.i("T<1,2>")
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
A.a9.prototype={
gl(a){return this.b.length},
gfu(){var s=this.$keys
if(s==null){s=Object.keys(this.a)
this.$keys=s}return s},
V(a){if(typeof a!="string")return!1
if("__proto__"===a)return!1
return this.a.hasOwnProperty(a)},
h(a,b){if(!this.V(b))return null
return this.b[this.a[b]]},
ah(a,b){var s,r,q,p
this.$ti.i("~(1,2)").a(b)
s=this.gfu()
r=this.b
for(q=s.length,p=0;p<q;++p)b.$2(s[p],r[p])},
ga3(){return new A.h2(this.gfu(),this.$ti.i("h2<1>"))}}
A.h2.prototype={
gl(a){return this.a.length},
gK(a){return 0===this.a.length},
gW(a){return 0!==this.a.length},
gD(a){var s=this.a
return new A.dK(s,s.length,this.$ti.i("dK<1>"))}}
A.dK.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s=this,r=s.c
if(r>=s.b){s.d=null
return!1}s.d=s.a[r]
s.c=r+1
return!0},
$ia2:1}
A.cn.prototype={
c5(){var s=this,r=s.$map
if(r==null){r=new A.ff(s.$ti.i("ff<1,2>"))
A.FU(s.a,r)
s.$map=r}return r},
V(a){return this.c5().V(a)},
h(a,b){return this.c5().h(0,b)},
ah(a,b){this.$ti.i("~(1,2)").a(b)
this.c5().ah(0,b)},
ga3(){var s=this.c5()
return new A.ba(s,A.z(s).i("ba<1>"))},
gl(a){return this.c5().a}}
A.f5.prototype={
t(a,b){A.z(this).c.a(b)
A.H9()}}
A.f6.prototype={
gl(a){return this.b},
gK(a){return this.b===0},
gW(a){return this.b!==0},
gD(a){var s,r=this,q=r.$keys
if(q==null){q=Object.keys(r.a)
r.$keys=q}s=q
return new A.dK(s,s.length,r.$ti.i("dK<1>"))},
q(a,b){if(typeof b!="string")return!1
if("__proto__"===b)return!1
return this.a.hasOwnProperty(b)}}
A.id.prototype={
N(a,b){if(b==null)return!1
return b instanceof A.cq&&this.a.N(0,b.a)&&A.DE(this)===A.DE(b)},
gM(a){return A.cv(this.a,A.DE(this),B.o,B.o)},
n(a){var s=B.b.B([A.bi(this.$ti.c)],", ")
return this.a.n(0)+" with "+("<"+s+">")}}
A.cq.prototype={
$2(a,b){return this.a.$1$2(a,b,this.$ti.y[0])},
$S(){return A.Lo(A.k1(this.a),this.$ti)}}
A.n6.prototype={
$0(){return B.f.bO(1000*this.a.now())},
$S:16}
A.fz.prototype={}
A.nn.prototype={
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
A.fu.prototype={
n(a){return"Null check operator used on a null value"}}
A.ij.prototype={
n(a){var s,r=this,q="NoSuchMethodError: method not found: '",p=r.b
if(p==null)return"NoSuchMethodError: "+r.a
s=r.c
if(s==null)return q+p+"' ("+r.a+")"
return q+p+"' on '"+s+"' ("+r.a+")"}}
A.j4.prototype={
n(a){var s=this.a
return s.length===0?"Error":"Error: "+s}}
A.iA.prototype={
n(a){return"Throw of null ('"+(this.a===null?"null":"undefined")+"' from JavaScript)"},
$iaN:1}
A.f9.prototype={}
A.hj.prototype={
n(a){var s,r=this.b
if(r!=null)return r
r=this.a
s=r!==null&&typeof r==="object"?r.stack:null
return this.b=s==null?"":s},
$ibl:1}
A.b8.prototype={
n(a){var s=this.constructor,r=s==null?null:s.name
return"Closure '"+A.Gc(r==null?"unknown":r)+"'"},
ga9(a){var s=A.k1(this)
return A.bi(s==null?A.aK(this):s)},
$icm:1,
gkV(){return this},
$C:"$1",
$R:1,
$D:null}
A.hX.prototype={$C:"$0",$R:0}
A.hY.prototype={$C:"$2",$R:2}
A.j1.prototype={}
A.iW.prototype={
n(a){var s=this.$static_name
if(s==null)return"Closure of unknown static method"
return"Closure '"+A.Gc(s)+"'"}}
A.dZ.prototype={
N(a,b){if(b==null)return!1
if(this===b)return!0
if(!(b instanceof A.dZ))return!1
return this.$_target===b.$_target&&this.a===b.a},
gM(a){return(A.d8(this.a)^A.eg(this.$_target))>>>0},
n(a){return"Closure '"+this.$_name+"' of "+("Instance of '"+A.iG(this.a)+"'")}}
A.iM.prototype={
n(a){return"RuntimeError: "+this.a}}
A.bk.prototype={
gl(a){return this.a},
gK(a){return this.a===0},
gW(a){return this.a!==0},
ga3(){return new A.ba(this,A.z(this).i("ba<1>"))},
gac(){return new A.aG(this,A.z(this).i("aG<1,2>"))},
V(a){var s,r
if(typeof a=="string"){s=this.b
if(s==null)return!1
return s[a]!=null}else if(typeof a=="number"&&(a&0x3fffffff)===a){r=this.c
if(r==null)return!1
return r[a]!=null}else return this.hh(a)},
hh(a){var s=this.d
if(s==null)return!1
return this.bz(this.fp(s,a),a)>=0},
u(a,b){A.z(this).i("B<1,2>").a(b).ah(0,new A.mL(this))},
h(a,b){var s,r,q,p,o=null
if(typeof b=="string"){s=this.b
if(s==null)return o
r=s[b]
q=r==null?o:r.b
return q}else if(typeof b=="number"&&(b&0x3fffffff)===b){p=this.c
if(p==null)return o
r=p[b]
q=r==null?o:r.b
return q}else return this.hi(b)},
hi(a){var s,r,q=this.d
if(q==null)return null
s=this.fp(q,a)
r=this.bz(s,a)
if(r<0)return null
return s[r].b},
j(a,b,c){var s,r,q=this,p=A.z(q)
p.c.a(b)
p.y[1].a(c)
if(typeof b=="string"){s=q.b
q.f3(s==null?q.b=q.e9():s,b,c)}else if(typeof b=="number"&&(b&0x3fffffff)===b){r=q.c
q.f3(r==null?q.c=q.e9():r,b,c)}else q.hk(b,c)},
hk(a,b){var s,r,q,p,o=this,n=A.z(o)
n.c.a(a)
n.y[1].a(b)
s=o.d
if(s==null)s=o.d=o.e9()
r=o.bQ(a)
q=s[r]
if(q==null)s[r]=[o.ea(a,b)]
else{p=o.bz(q,a)
if(p>=0)q[p].b=b
else q.push(o.ea(a,b))}},
hr(a,b){var s,r,q=this,p=A.z(q)
p.c.a(a)
p.i("2()").a(b)
if(q.V(a)){s=q.h(0,a)
return s==null?p.y[1].a(s):s}r=b.$0()
q.j(0,a,r)
return r},
T(a,b){var s=this
if(typeof b=="string")return s.fG(s.b,b)
else if(typeof b=="number"&&(b&0x3fffffff)===b)return s.fG(s.c,b)
else return s.hj(b)},
hj(a){var s,r,q,p,o=this,n=o.d
if(n==null)return null
s=o.bQ(a)
r=n[s]
q=o.bz(r,a)
if(q<0)return null
p=r.splice(q,1)[0]
o.fW(p)
if(r.length===0)delete n[s]
return p.b},
a8(a){var s=this
if(s.a>0){s.b=s.c=s.d=s.e=s.f=null
s.a=0
s.e8()}},
ah(a,b){var s,r,q=this
A.z(q).i("~(1,2)").a(b)
s=q.e
r=q.r
while(s!=null){b.$2(s.a,s.b)
if(r!==q.r)throw A.l(A.au(q))
s=s.c}},
f3(a,b,c){var s,r=A.z(this)
r.c.a(b)
r.y[1].a(c)
s=a[b]
if(s==null)a[b]=this.ea(b,c)
else s.b=c},
fG(a,b){var s
if(a==null)return null
s=a[b]
if(s==null)return null
this.fW(s)
delete a[b]
return s.b},
e8(){this.r=this.r+1&1073741823},
ea(a,b){var s=this,r=A.z(s),q=new A.mQ(r.c.a(a),r.y[1].a(b))
if(s.e==null)s.e=s.f=q
else{r=s.f
r.toString
q.d=r
s.f=r.c=q}++s.a
s.e8()
return q},
fW(a){var s=this,r=a.d,q=a.c
if(r==null)s.e=q
else r.c=q
if(q==null)s.f=r
else q.d=r;--s.a
s.e8()},
bQ(a){return J.b4(a)&1073741823},
fp(a,b){return a[this.bQ(b)]},
bz(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r].a,b))return r
return-1},
n(a){return A.mT(this)},
e9(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
$iip:1}
A.mL.prototype={
$2(a,b){var s=this.a,r=A.z(s)
s.j(0,r.c.a(a),r.y[1].a(b))},
$S(){return A.z(this.a).i("~(1,2)")}}
A.mQ.prototype={}
A.ba.prototype={
gl(a){return this.a.a},
gK(a){return this.a.a===0},
gD(a){var s=this.a
return new A.fk(s,s.r,s.e,this.$ti.i("fk<1>"))},
q(a,b){return this.a.V(b)}}
A.fk.prototype={
gp(){return this.d},
m(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.l(A.au(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=s.a
r.c=s.c
return!0}},
$ia2:1}
A.dq.prototype={
gl(a){return this.a.a},
gK(a){return this.a.a===0},
gD(a){var s=this.a
return new A.bS(s,s.r,s.e,this.$ti.i("bS<1>"))}}
A.bS.prototype={
gp(){return this.d},
m(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.l(A.au(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=s.b
r.c=s.c
return!0}},
$ia2:1}
A.aG.prototype={
gl(a){return this.a.a},
gK(a){return this.a.a===0},
gD(a){var s=this.a
return new A.fj(s,s.r,s.e,this.$ti.i("fj<1,2>"))}}
A.fj.prototype={
gp(){var s=this.d
s.toString
return s},
m(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.l(A.au(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=new A.T(s.a,s.b,r.$ti.i("T<1,2>"))
r.c=s.c
return!0}},
$ia2:1}
A.fg.prototype={
bQ(a){return A.d8(a)&1073741823},
bz(a,b){var s,r,q
if(a==null)return-1
s=a.length
for(r=0;r<s;++r){q=a[r].a
if(q==null?b==null:q===b)return r}return-1}}
A.ff.prototype={
bQ(a){return A.KY(a)&1073741823},
bz(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r].a,b))return r
return-1}}
A.Ci.prototype={
$1(a){return this.a(a)},
$S:37}
A.Cj.prototype={
$2(a,b){return this.a(a,b)},
$S:152}
A.Ck.prototype={
$1(a){return this.a(A.n(a))},
$S:142}
A.aR.prototype={
ga9(a){return A.bi(this.fq())},
fq(){return A.L9(this.$r,this.cW())},
n(a){return this.fV(!1)},
fV(a){var s,r,q,p,o,n=this.iN(),m=this.cW(),l=(a?"Record ":"")+"("
for(s=n.length,r="",q=0;q<s;++q,r=", "){l+=r
p=n[q]
if(typeof p=="string")l=l+p+": "
if(!(q<m.length))return A.h(m,q)
o=m[q]
l=a?l+A.Ey(o):l+A.b(o)}l+=")"
return l.charCodeAt(0)==0?l:l},
iN(){var s,r=this.$s
while($.Aa.length<=r)B.b.t($.Aa,null)
s=$.Aa[r]
if(s==null){s=this.iC()
B.b.j($.Aa,r,s)}return s},
iC(){var s,r,q,p=this.$r,o=p.indexOf("("),n=p.substring(1,o),m=p.substring(o),l=m==="()"?0:m.replace(/[^,]/g,"").length+1,k=A.c(new Array(l),t.J)
for(s=0;s<l;++s)k[s]=s
if(n!==""){r=n.split(",")
s=r.length
for(q=l;s>0;){--q;--s
B.b.j(k,q,r[s])}}return A.Eq(k,t.K)}}
A.eE.prototype={
cW(){return[this.a,this.b]},
N(a,b){if(b==null)return!1
return b instanceof A.eE&&this.$s===b.$s&&J.j(this.a,b.a)&&J.j(this.b,b.b)},
gM(a){return A.cv(this.$s,this.a,this.b,B.o)}}
A.d4.prototype={
cW(){return[this.a,this.b,this.c]},
N(a,b){var s=this
if(b==null)return!1
return b instanceof A.d4&&s.$s===b.$s&&J.j(s.a,b.a)&&J.j(s.b,b.b)&&J.j(s.c,b.c)},
gM(a){var s=this
return A.cv(s.$s,s.a,s.b,s.c)}}
A.cb.prototype={
cW(){return this.a},
N(a,b){if(b==null)return!1
return b instanceof A.cb&&this.$s===b.$s&&A.Jd(this.a,b.a)},
gM(a){return A.cv(this.$s,A.Eu(this.a),B.o,B.o)}}
A.c3.prototype={
n(a){return"RegExp/"+this.a+"/"+this.b.flags},
gfw(){var s=this,r=s.c
if(r!=null)return r
r=s.b
return s.c=A.D0(s.a,r.multiline,!r.ignoreCase,r.unicode,r.dotAll,"g")},
giY(){var s=this,r=s.d
if(r!=null)return r
r=s.b
return s.d=A.D0(s.a,r.multiline,!r.ignoreCase,r.unicode,r.dotAll,"y")},
iD(){var s,r=this.a
if(!B.a.q(r,"("))return!1
s=this.b.unicode?"u":""
return new RegExp("(?:)|"+r,s).exec("").length>1},
X(a){var s=this.b.exec(a)
if(s==null)return null
return new A.eD(s)},
d6(a,b,c){var s=b.length
if(c>s)throw A.l(A.ap(c,0,s,null,null))
return new A.jb(this,b,c)},
be(a,b){return this.d6(0,b,0)},
e5(a,b){var s,r=this.gfw()
if(r==null)r=A.be(r)
r.lastIndex=b
s=r.exec(a)
if(s==null)return null
return new A.eD(s)},
iM(a,b){var s,r=this.giY()
if(r==null)r=A.be(r)
r.lastIndex=b
s=r.exec(a)
if(s==null)return null
return new A.eD(s)},
bC(a,b,c){if(c<0||c>b.length)throw A.l(A.ap(c,0,b.length,null,null))
return this.iM(b,c)},
$ief:1,
$iHF:1}
A.eD.prototype={
gJ(){return this.b.index},
gI(){var s=this.b
return s.index+s[0].length},
h(a,b){var s
A.J(b)
s=this.b
if(!(b>=0&&b<s.length))return A.h(s,b)
return s[b]},
$ic6:1,
$ifw:1}
A.jb.prototype={
gD(a){return new A.es(this.a,this.b,this.c)}}
A.es.prototype={
gp(){var s=this.d
return s==null?t.lu.a(s):s},
m(){var s,r,q,p,o,n,m=this,l=m.b
if(l==null)return!1
s=m.c
r=l.length
if(s<=r){q=m.a
p=q.e5(l,s)
if(p!=null){m.d=p
o=p.gI()
if(p.b.index===o){s=!1
if(q.b.unicode){q=m.c
n=q+1
if(n<r){if(!(q>=0&&q<r))return A.h(l,q)
q=l.charCodeAt(q)
if(q>=55296&&q<=56319){if(!(n>=0))return A.h(l,n)
s=l.charCodeAt(n)
s=s>=56320&&s<=57343}}}o=(s?o+1:o)+1}m.c=o
return!0}}m.b=m.d=null
return!1},
$ia2:1}
A.eo.prototype={
gI(){return this.a+this.c.length},
h(a,b){A.J(b)
if(b!==0)throw A.l(A.n8(b,null))
return this.c},
$ic6:1,
gJ(){return this.a}}
A.jQ.prototype={
gD(a){return new A.jR(this.a,this.b,this.c)},
gC(a){var s=this.b,r=this.a.indexOf(s,this.c)
if(r>=0)return new A.eo(r,s)
throw A.l(A.af())}}
A.jR.prototype={
m(){var s,r,q=this,p=q.c,o=q.b,n=o.length,m=q.a,l=m.length
if(p+n>l){q.d=null
return!1}s=m.indexOf(o,p)
if(s<0){q.c=l+1
q.d=null
return!1}r=s+n
q.d=new A.eo(s,o)
q.c=r===q.c?r+1:r
return!0},
gp(){var s=this.d
s.toString
return s},
$ia2:1}
A.oo.prototype={
av(){var s=this.b
if(s===this)throw A.l(new A.cV("Local '' has not been initialized."))
return s},
sey(a){if(this.b!==this)throw A.l(new A.cV("Local '' has already been initialized."))
this.b=a}}
A.cY.prototype={
ga9(a){return B.d_},
h3(a,b,c){var s=new Uint8Array(a,b)
return s},
$iai:1,
$icY:1,
$if_:1}
A.cX.prototype={$icX:1}
A.fq.prototype={
gjD(a){if(((a.$flags|0)&2)!==0)return new A.jW(a.buffer)
else return a.buffer},
iS(a,b,c,d){var s=A.ap(b,0,c,d,null)
throw A.l(s)},
f7(a,b,c,d){if(b>>>0!==b||b>c)this.iS(a,b,c,d)},
$iax:1}
A.jW.prototype={
h3(a,b,c){var s=A.D4(this.a,b,c)
s.$flags=3
return s},
$if_:1}
A.ir.prototype={
ga9(a){return B.d0},
$iai:1,
$ilP:1}
A.aV.prototype={
gl(a){return a.length},
j9(a,b,c,d,e){var s,r,q=a.length
this.f7(a,b,q,"start")
this.f7(a,c,q,"end")
if(b>c)throw A.l(A.ap(b,0,c,null,null))
s=c-b
if(e<0)throw A.l(A.ak(e,null))
r=d.length
if(r-e<s)throw A.l(A.bm("Not enough elements"))
if(e!==0||r!==s)d=d.subarray(e,e+s)
a.set(d,b)},
$iaT:1,
$ibs:1}
A.fp.prototype={
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
j(a,b,c){A.aY(c)
a.$flags&2&&A.aC(a)
A.cM(b,a,a.length)
a[b]=c},
$iM:1,
$io:1,
$iE:1}
A.bt.prototype={
j(a,b,c){A.J(c)
a.$flags&2&&A.aC(a)
A.cM(b,a,a.length)
a[b]=c},
br(a,b,c,d,e){t.fm.a(d)
a.$flags&2&&A.aC(a,5)
if(t.aj.b(d)){this.j9(a,b,c,d,e)
return}this.i8(a,b,c,d,e)},
cM(a,b,c,d){return this.br(a,b,c,d,0)},
$iM:1,
$io:1,
$iE:1}
A.is.prototype={
ga9(a){return B.d1},
$iai:1,
$imc:1}
A.it.prototype={
ga9(a){return B.d2},
$iai:1,
$imd:1}
A.iu.prototype={
ga9(a){return B.d3},
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
$iai:1,
$imF:1}
A.iv.prototype={
ga9(a){return B.d4},
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
$iai:1,
$imG:1}
A.iw.prototype={
ga9(a){return B.d5},
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
$iai:1,
$imH:1}
A.ix.prototype={
ga9(a){return B.d9},
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
$iai:1,
$inp:1}
A.fr.prototype={
ga9(a){return B.da},
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
b_(a,b,c){return new Uint32Array(a.subarray(b,A.Fs(b,c,a.length)))},
$iai:1,
$inq:1}
A.fs.prototype={
ga9(a){return B.db},
gl(a){return a.length},
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
$iai:1,
$inr:1}
A.cu.prototype={
ga9(a){return B.dc},
gl(a){return a.length},
h(a,b){A.J(b)
A.cM(b,a,a.length)
return a[b]},
b_(a,b,c){return new Uint8Array(a.subarray(b,A.Fs(b,c,a.length)))},
$iai:1,
$icu:1,
$ieq:1}
A.h8.prototype={}
A.h9.prototype={}
A.ha.prototype={}
A.hb.prototype={}
A.bU.prototype={
i(a){return A.ht(v.typeUniverse,this,a)},
F(a){return A.Fc(v.typeUniverse,this,a)}}
A.jC.prototype={}
A.ho.prototype={
n(a){return A.bh(this.a,null)},
$iHR:1}
A.jv.prototype={
n(a){return this.a}}
A.eJ.prototype={$icG:1}
A.o8.prototype={
$1(a){var s=this.a,r=s.a
s.a=null
r.$0()},
$S:45}
A.o7.prototype={
$1(a){var s,r
this.a.a=t.M.a(a)
s=this.b
r=this.c
s.firstChild?s.removeChild(r):s.appendChild(r)},
$S:170}
A.o9.prototype={
$0(){this.a.$0()},
$S:11}
A.oa.prototype={
$0(){this.a.$0()},
$S:11}
A.hn.prototype={
io(a,b){if(self.setTimeout!=null)this.b=self.setTimeout(A.dR(new A.AD(this,b),0),a)
else throw A.l(A.am("`setTimeout()` not found."))},
ip(a,b){if(self.setTimeout!=null)this.b=self.setInterval(A.dR(new A.AC(this,a,Date.now(),b),0),a)
else throw A.l(A.am("Periodic timer."))},
bf(){if(self.setTimeout!=null){var s=this.b
if(s==null)return
if(this.a)self.clearTimeout(s)
else self.clearInterval(s)
this.b=null}else throw A.l(A.am("Canceling a timer."))},
$ifH:1}
A.AD.prototype={
$0(){var s=this.a
s.b=null
s.c=1
this.b.$0()},
$S:0}
A.AC.prototype={
$0(){var s,r=this,q=r.a,p=q.c+1,o=r.b
if(o>0){s=Date.now()-r.c
if(s>(p+1)*o)p=B.e.ih(s,o)}q.c=p
r.d.$1(q)},
$S:11}
A.fM.prototype={
aP(a){var s,r=this,q=r.$ti
q.i("1/?").a(a)
if(a==null)a=q.c.a(a)
if(!r.b)r.a.cS(a)
else{s=r.a
if(q.i("a6<1>").b(a))s.f5(a)
else s.ff(a)}},
ci(a,b){var s
if(b==null)b=A.lG(a)
s=this.a
if(this.b)s.c3(new A.b5(a,b))
else s.cT(new A.b5(a,b))},
bu(a){return this.ci(a,null)},
$if4:1}
A.AV.prototype={
$1(a){return this.a.$2(0,a)},
$S:22}
A.AW.prototype={
$2(a,b){this.a.$2(1,new A.f9(a,t.l.a(b)))},
$S:108}
A.BD.prototype={
$2(a,b){this.a(A.J(a),b)},
$S:98}
A.dN.prototype={
gp(){var s=this.b
return s==null?this.$ti.c.a(s):s},
j6(a,b){var s,r,q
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
o.d=null}q=o.j6(m,n)
if(1===q)return!0
if(0===q){o.b=null
p=o.e
if(p==null||p.length===0){o.a=A.F6
return!1}if(0>=p.length)return A.h(p,-1)
o.a=p.pop()
m=0
n=null
continue}if(2===q){m=0
n=null
continue}if(3===q){n=o.c
o.c=null
p=o.e
if(p==null||p.length===0){o.b=null
o.a=A.F6
throw n
return!1}if(0>=p.length)return A.h(p,-1)
o.a=p.pop()
m=1
continue}throw A.l(A.bm("sync*"))}return!1},
h2(a){var s,r,q=this
if(a instanceof A.ce){s=a.a()
r=q.e
if(r==null)r=q.e=[]
B.b.t(r,q.a)
q.a=s
return 2}else{q.d=J.a0(a)
return 2}},
$ia2:1}
A.ce.prototype={
gD(a){return new A.dN(this.a(),this.$ti.i("dN<1>"))}}
A.b5.prototype={
n(a){return A.b(this.a)},
$ian:1,
gbZ(){return this.b}}
A.me.prototype={
$0(){var s,r,q,p,o,n,m=null
try{m=this.a.$0()}catch(q){s=A.ae(q)
r=A.b3(q)
p=s
o=r
n=A.Fw(p,o)
p=new A.b5(p,o)
this.b.c3(p)
return}this.b.fe(m)},
$S:0}
A.et.prototype={
ci(a,b){var s
A.be(a)
t.fw.a(b)
s=this.a
if((s.a&30)!==0)throw A.l(A.bm("Future already completed"))
s.cT(A.K2(a,b))},
bu(a){return this.ci(a,null)},
$if4:1}
A.aH.prototype={
aP(a){var s,r=this.$ti
r.i("1/?").a(a)
s=this.a
if((s.a&30)!==0)throw A.l(A.bm("Future already completed"))
s.cS(r.i("1/").a(a))},
jL(){return this.aP(null)}}
A.c_.prototype={
ki(a){var s
if((this.c&15)!==6)return!0
s=this.b.b
return s.c8(s,t.iW.a(this.d),a.a,t.y,t.K)},
k0(a){var s,r=this,q=r.e,p=null,o=t.z,n=t.K,m=a.a,l=r.b.b
if(t.ng.b(q))p=l.fI(l,q,m,a.b,o,n,t.l)
else p=l.c8(l,t.mq.a(q),m,o,n)
try{o=r.$ti.i("2/").a(p)
return o}catch(s){if(t.do.b(A.ae(s))){if((r.c&1)!==0)throw A.l(A.ak("The error handler of Future.then must return a value of the returned future's type","onError"))
throw A.l(A.ak("The error handler of Future.catchError must return a value of the future's type","onError"))}else throw s}}}
A.Y.prototype={
dF(a,b,c){var s,r,q,p=this.$ti
p.F(c).i("1/(2)").a(a)
s=$.V
if(s===B.r){if(b!=null&&!t.ng.b(b)&&!t.mq.b(b))throw A.l(A.hN(b,"onError",u.c))}else{r=p.c
a=s.bG(s,c.i("@<0/>").F(r).i("1(2)").a(a),c.i("0/"),r)
if(b!=null)b=A.FC(b,s)}q=new A.Y(s,c.i("Y<0>"))
r=b==null?1:3
this.c1(new A.c_(q,r,a,b,p.i("@<1>").F(c).i("c_<1,2>")))
return q},
bU(a,b){return this.dF(a,null,b)},
fS(a,b,c){var s,r=this.$ti
r.F(c).i("1/(2)").a(a)
s=new A.Y($.V,c.i("Y<0>"))
this.c1(new A.c_(s,19,a,b,r.i("@<1>").F(c).i("c_<1,2>")))
return s},
d7(a){var s=this.$ti,r=$.V,q=new A.Y(r,s)
if(r!==B.r)a=A.FC(a,r)
this.c1(new A.c_(q,2,null,a,s.i("c_<1,1>")))
return q},
cJ(a){var s,r,q
t.mY.a(a)
s=this.$ti
r=$.V
q=new A.Y(r,s)
if(r!==B.r)a=r.bF(r,a,t.z)
this.c1(new A.c_(q,8,a,null,s.i("c_<1,1>")))
return q},
j7(a){this.a=this.a&1|16
this.c=a},
cV(a){this.a=a.a&30|this.a&1
this.c=a.c},
c1(a){var s,r=this,q=r.a
if(q<=3){a.a=t.F.a(r.c)
r.c=a}else{if((q&4)!==0){s=t.j_.a(r.c)
if((s.a&24)===0){s.c1(a)
return}r.cV(s)}q=r.b
q.c9(q,new A.xK(r,a))}},
fF(a){var s,r,q,p,o,n,m=this,l={}
l.a=a
if(a==null)return
s=m.a
if(s<=3){r=t.F.a(m.c)
m.c=a
if(r!=null){q=a.a
for(p=a;q!=null;p=q,q=o)o=q.a
p.a=r}}else{if((s&4)!==0){n=t.j_.a(m.c)
if((n.a&24)===0){n.fF(a)
return}m.cV(n)}l.a=m.cZ(a)
s=m.b
s.c9(s,new A.xP(l,m))}},
c7(){var s=t.F.a(this.c)
this.c=null
return this.cZ(s)},
cZ(a){var s,r,q
for(s=a,r=null;s!=null;r=s,s=q){q=s.a
s.a=r}return r},
fe(a){var s,r=this,q=r.$ti
q.i("1/").a(a)
if(q.i("a6<1>").b(a))A.xN(a,r,!0)
else{s=r.c7()
q.c.a(a)
r.a=8
r.c=a
A.dI(r,s)}},
ff(a){var s,r=this
r.$ti.c.a(a)
s=r.c7()
r.a=8
r.c=a
A.dI(r,s)},
iB(a){var s=this.c7()
this.cV(a)
A.dI(this,s)},
c3(a){var s=this.c7()
this.j7(a)
A.dI(this,s)},
iA(a,b){A.be(a)
t.l.a(b)
this.c3(new A.b5(a,b))},
cS(a){var s=this.$ti
s.i("1/").a(a)
if(s.i("a6<1>").b(a)){this.f5(a)
return}this.iu(a)},
iu(a){var s,r=this
r.$ti.c.a(a)
r.a^=2
s=r.b
s.c9(s,new A.xM(r,a))},
f5(a){A.xN(this.$ti.i("a6<1>").a(a),this,!1)
return},
cT(a){var s
this.a^=2
s=this.b
s.c9(s,new A.xL(this,a))},
$ia6:1}
A.xK.prototype={
$0(){A.dI(this.a,this.b)},
$S:0}
A.xP.prototype={
$0(){A.dI(this.b,this.a.a)},
$S:0}
A.xO.prototype={
$0(){A.xN(this.a.a,this.b,!0)},
$S:0}
A.xM.prototype={
$0(){this.a.ff(this.b)},
$S:0}
A.xL.prototype={
$0(){this.a.c3(this.b)},
$S:0}
A.xS.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=null
try{q=k.a.a
p=q.b.b
j=p.d_(p,t.mY.a(q.d),t.z)}catch(o){s=A.ae(o)
r=A.b3(o)
if(k.c&&t.A.a(k.b.a.c).a===s){q=k.a
q.c=t.A.a(k.b.a.c)}else{q=s
p=r
if(p==null)p=A.lG(q)
n=k.a
n.c=new A.b5(q,p)
q=n}q.b=!0
return}if(j instanceof A.Y&&(j.a&24)!==0){if((j.a&16)!==0){q=k.a
q.c=t.A.a(j.c)
q.b=!0}return}if(j instanceof A.Y){m=k.b.a
l=new A.Y(m.b,m.$ti)
j.dF(new A.xT(l,m),new A.xU(l),t.H)
q=k.a
q.c=l
q.b=!1}},
$S:0}
A.xT.prototype={
$1(a){this.a.iB(this.b)},
$S:45}
A.xU.prototype={
$2(a,b){A.be(a)
t.l.a(b)
this.a.c3(new A.b5(a,b))},
$S:67}
A.xR.prototype={
$0(){var s,r,q,p,o,n,m,l,k
try{q=this.a
p=q.a
o=p.$ti
n=o.c
m=n.a(this.b)
l=p.b.b
q.c=l.c8(l,o.i("2/(1)").a(p.d),m,o.i("2/"),n)}catch(k){s=A.ae(k)
r=A.b3(k)
q=s
p=r
if(p==null)p=A.lG(q)
o=this.a
o.c=new A.b5(q,p)
o.b=!0}},
$S:0}
A.xQ.prototype={
$0(){var s,r,q,p,o,n,m,l=this
try{s=t.A.a(l.a.a.c)
p=l.b
if(p.a.ki(s)&&p.a.e!=null){p.c=p.a.k0(s)
p.b=!1}}catch(o){r=A.ae(o)
q=A.b3(o)
p=t.A.a(l.a.a.c)
if(p.a===r){n=l.b
n.c=p
p=n}else{p=r
n=q
if(n==null)n=A.lG(p)
m=l.b
m.c=new A.b5(p,n)
p=m}p.b=!0}},
$S:0}
A.jd.prototype={}
A.aQ.prototype={
gl(a){var s={},r=new A.Y($.V,t.hy)
s.a=0
this.bA(new A.nh(s,this),!0,new A.ni(s,r),r.giz())
return r}}
A.nh.prototype={
$1(a){A.z(this.b).i("aQ.T").a(a);++this.a.a},
$S(){return A.z(this.b).i("~(aQ.T)")}}
A.ni.prototype={
$0(){this.b.fe(this.a.a)},
$S:0}
A.dx.prototype={
bA(a,b,c,d){return this.a.bA(A.z(this).i("~(dx.T)?").a(a),b,t.Z.a(c),d)}}
A.eI.prototype={
gj2(){var s,r=this
if((r.b&8)===0)return A.z(r).i("c1<1>?").a(r.a)
s=A.z(r)
return s.i("c1<1>?").a(s.i("hk<1>").a(r.a).gef())},
fm(){var s,r,q=this
if((q.b&8)===0){s=q.a
if(s==null)s=q.a=new A.c1(A.z(q).i("c1<1>"))
return A.z(q).i("c1<1>").a(s)}r=A.z(q)
s=r.i("hk<1>").a(q.a).gef()
return r.i("c1<1>").a(s)},
gcd(){var s=this.a
if((this.b&8)!==0)s=t.d1.a(s).gef()
return A.z(this).i("ev<1>").a(s)},
cU(){if((this.b&4)!==0)return new A.cD("Cannot add event after closing")
return new A.cD("Cannot add event while adding a stream")},
fl(){var s=this.c
if(s==null)s=this.c=(this.b&2)!==0?$.CL():new A.Y($.V,t.cU)
return s},
d8(){var s=this,r=s.b
if((r&4)!==0)return s.fl()
if(r>=4)throw A.l(s.cU())
s.f9()
return s.fl()},
f9(){var s=this.b|=4
if((s&1)!==0)this.gcd().cR(B.a5)
else if((s&3)===0)this.fm().t(0,B.a5)},
fO(a,b,c,d){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=A.z(h)
g.i("~(1)?").a(a)
t.Z.a(c)
if((h.b&3)!==0)throw A.l(A.bm("Stream has already been listened to."))
s=g.c
r=$.V
q=d?1:0
p=b!=null?32:0
o=t.H
s=r.bG(r,t.bm.F(s).i("1(2)").a(a),o,s)
n=A.I3(r,b)
m=c==null?A.KN():c
l=t.M
k=new A.ev(h,s,n,r.bF(r,l.a(m),o),r,q|p,g.i("ev<1>"))
j=h.gj2()
if(((h.b|=1)&8)!==0){i=g.i("hk<1>").a(h.a)
i.sef(k)
i.kI()}else h.a=k
k.j8(j)
g=l.a(new A.Ad(h))
s=k.e
k.e=s|64
g.$0()
k.e&=4294967231
k.dW((s&4)!==0)
return k},
j4(a){var s,r,q,p,o,n,m,l,k=this,j=A.z(k)
j.i("d_<1>").a(a)
s=null
if((k.b&8)!==0)s=j.i("hk<1>").a(k.a).bf()
k.a=null
k.b=k.b&4294967286|2
r=k.r
if(r!=null)if(s==null)try{q=r.$0()
if(q instanceof A.Y)s=q}catch(n){p=A.ae(n)
o=A.b3(n)
m=new A.Y($.V,t.cU)
j=A.be(p)
l=t.l.a(o)
m.cT(new A.b5(j,l))
s=m}else s=s.cJ(r)
j=new A.Ac(k)
if(s!=null)s=s.cJ(j)
else j.$0()
return s},
skq(a){this.d=t.Z.a(a)},
sks(a){this.f=t.Z.a(a)},
skm(a){this.r=t.Z.a(a)},
$iDj:1,
$id3:1}
A.Ad.prototype={
$0(){A.Dw(this.a.d)},
$S:0}
A.Ac.prototype={
$0(){var s=this.a.c
if(s!=null&&(s.a&30)===0)s.cS(null)},
$S:0}
A.fN.prototype={}
A.d1.prototype={}
A.eu.prototype={
gM(a){return(A.eg(this.a)^892482866)>>>0},
N(a,b){if(b==null)return!1
if(this===b)return!0
return b instanceof A.eu&&b.a===this.a}}
A.ev.prototype={
fA(){return this.w.j4(this)},
fB(){var s=this.w,r=A.z(s)
r.i("d_<1>").a(this)
if((s.b&8)!==0)r.i("hk<1>").a(s.a).l2()
A.Dw(s.e)},
fC(){var s=this.w,r=A.z(s)
r.i("d_<1>").a(this)
if((s.b&8)!==0)r.i("hk<1>").a(s.a).kI()
A.Dw(s.f)}}
A.fO.prototype={
j8(a){var s=this
A.z(s).i("c1<1>?").a(a)
if(a==null)return
s.r=a
if(a.c!=null){s.e|=128
a.dL(s)}},
f4(){var s,r=this,q=r.e|=8
if((q&128)!==0){s=r.r
if(s.a===1)s.a=3}if((q&64)===0)r.r=null
r.f=r.fA()},
it(a){var s,r=this,q=A.z(r)
q.c.a(a)
s=r.e
if((s&8)!==0)return
if(s<64)r.fK(a)
else r.cR(new A.dF(a,q.i("dF<1>")))},
ir(a,b){var s=this.e
if((s&8)!==0)return
if(s<64)this.fM(a,b)
else this.cR(new A.jo(a,b))},
iy(){var s=this,r=s.e
if((r&8)!==0)return
r|=2
s.e=r
if(r<64)s.fL()
else s.cR(B.a5)},
fB(){},
fC(){},
fA(){return null},
cR(a){var s,r=this,q=r.r
if(q==null)q=r.r=new A.c1(A.z(r).i("c1<1>"))
q.t(0,a)
s=r.e
if((s&128)===0){s|=128
r.e=s
if(s<256)q.dL(r)}},
fK(a){var s,r=this,q=A.z(r).c
q.a(a)
s=r.e
r.e=s|64
r.d.eS(r.a,a,q)
r.e&=4294967231
r.dW((s&4)!==0)},
fM(a,b){var s,r=this,q=r.e,p=new A.om(r,a,b)
if((q&1)!==0){r.e=q|16
r.f4()
s=r.f
if(s!=null&&s!==$.CL())s.cJ(p)
else p.$0()}else{p.$0()
r.dW((q&4)!==0)}},
fL(){var s,r=this,q=new A.ol(r)
r.f4()
r.e|=16
s=r.f
if(s!=null&&s!==$.CL())s.cJ(q)
else q.$0()},
dW(a){var s,r,q=this,p=q.e
if((p&128)!==0&&q.r.c==null){p=q.e=p&4294967167
s=!1
if((p&4)!==0)if(p<256){s=q.r
s=s==null?null:s.c==null
s=s!==!1}if(s){p&=4294967291
q.e=p}}for(;;a=r){if((p&8)!==0){q.r=null
return}r=(p&4)!==0
if(a===r)break
q.e=p^64
if(r)q.fB()
else q.fC()
p=q.e&=4294967231}if((p&128)!==0&&p<256)q.r.dL(q)},
$id_:1,
$id3:1}
A.om.prototype={
$0(){var s,r,q,p=this.a,o=p.e
if((o&8)!==0&&(o&16)===0)return
p.e=o|64
s=p.b
o=this.b
r=t.K
q=p.d
if(t.b9.b(s))q.kK(s,o,this.c,r,t.l)
else q.eS(t.i6.a(s),o,r)
p.e&=4294967231},
$S:0}
A.ol.prototype={
$0(){var s=this.a,r=s.e
if((r&16)===0)return
s.e=r|74
s.d.eR(s.c)
s.e&=4294967231},
$S:0}
A.hl.prototype={
bA(a,b,c,d){var s=this.$ti
s.i("~(1)?").a(a)
t.Z.a(c)
return this.a.fO(s.i("~(1)?").a(a),d,c,b===!0)}}
A.cK.prototype={
scA(a){this.a=t.lT.a(a)},
gcA(){return this.a}}
A.dF.prototype={
eL(a){this.$ti.i("d3<1>").a(a).fK(this.b)}}
A.jo.prototype={
eL(a){a.fM(this.b,this.c)}}
A.jn.prototype={
eL(a){a.fL()},
gcA(){return null},
scA(a){throw A.l(A.bm("No events after a done."))},
$icK:1}
A.c1.prototype={
dL(a){var s,r=this
r.$ti.i("d3<1>").a(a)
s=r.a
if(s===1)return
if(s>=1){r.a=1
return}A.CE(new A.zp(r,a))
r.a=1},
t(a,b){var s=this,r=s.c
if(r==null)s.b=s.c=b
else{r.scA(b)
s.c=b}}}
A.zp.prototype={
$0(){var s,r,q,p=this.a,o=p.a
p.a=0
if(o===3)return
s=p.$ti.i("d3<1>").a(this.b)
r=p.b
q=r.gcA()
p.b=q
if(q==null)p.c=null
r.eL(s)},
$S:0}
A.ey.prototype={
j1(){var s,r=this,q=r.a-1
if(q===0){r.a=-1
s=r.c
if(s!=null){r.c=null
r.b.eR(s)}}else r.a=q},
$id_:1}
A.jP.prototype={}
A.fT.prototype={
bA(a,b,c,d){var s,r=this.$ti
r.i("~(1)?").a(a)
t.Z.a(c)
s=$.V
r=new A.ey(s,r.i("ey<1>"))
A.CE(r.gj0())
if(c!=null)r.c=s.bF(s,t.M.a(c),t.H)
return r}}
A.h6.prototype={
bA(a,b,c,d){var s,r=null,q=this.$ti
q.i("~(1)?").a(a)
t.Z.a(c)
s=new A.h7(r,r,r,r,q.i("h7<1>"))
s.skq(new A.zo(this,s))
return s.fO(a,d,c,b===!0)}}
A.zo.prototype={
$0(){this.a.b.$1(this.b)},
$S:0}
A.h7.prototype={
jJ(){var s=this,r=s.b
if((r&4)!==0)return
if(r>=4)throw A.l(s.cU())
r|=4
s.b=r
if((r&1)!==0)s.gcd().iy()},
$imZ:1}
A.o1.prototype={
eR(a){var s,r,q,p,o=this
t.M.a(a)
try{q=o.d_(o,a,t.H)
return q}catch(p){s=A.ae(p)
r=A.b3(p)
o.bt(o,s,r)}},
eS(a,b,c){var s,r,q,p,o=this
c.i("~(0)").a(a)
c.a(b)
try{q=o.c8(o,a,b,t.H,c)
return q}catch(p){s=A.ae(p)
r=A.b3(p)
o.bt(o,s,r)}},
kK(a,b,c,d,e){var s,r,q,p,o=this
d.i("@<0>").F(e).i("~(1,2)").a(a)
d.a(b)
e.a(c)
try{q=o.fI(o,a,b,c,t.H,d,e)
return q}catch(p){s=A.ae(p)
r=A.b3(p)
o.bt(o,s,r)}},
h6(a,b){return new A.o3(this,this.bF(this,b.i("0()").a(a),b),b)},
jB(a,b,c){return new A.o5(this,this.bG(this,b.i("@<0>").F(c).i("1(2)").a(a),b,c),c,b)},
jA(a){return new A.o2(this,this.bF(this,t.M.a(a),t.H))},
h7(a,b){return new A.o4(this,this.bG(this,b.i("~(0)").a(a),t.H,b),b)},
h(a,b){var s
while(!1){s=null.gl1(null).h(0,b)
return s}return null},
bt(a,b,c){var s,r,q,p,o,n,m,l
t.l.a(c)
s=null
if(s==null){A.Kx(b,c)
return}r=s.geW()
q=r.gkW()
p=$.V
try{$.V=q
s.k_(r,r.geb(),a,b,c)
$.V=p}catch(m){o=A.ae(m)
n=A.b3(m)
$.V=p
l=b===o?c:n
q.bt(r,o,l)}},
d_(a,b,c){var s,r,q
c.i("0()").a(b)
r=$.V
if(r===a)return b.$0()
s=r
$.V=a
try{r=b.$0()
return r}finally{$.V=s}q=null.geW()
return null.l_(q,q.geb(),a,b)},
c8(a,b,c,d,e){var s,r,q
d.i("@<0>").F(e).i("1(2)").a(b)
e.a(c)
r=$.V
if(r===a)return b.$1(c)
s=r
$.V=a
try{r=b.$1(c)
return r}finally{$.V=s}q=null.geW()
return null.k_(q,q.geb(),a,b,c)},
fI(a,b,c,d,e,f,g){var s,r,q
e.i("@<0>").F(f).F(g).i("1(2,3)").a(b)
f.a(c)
g.a(d)
r=$.V
if(r===a)return b.$2(c,d)
s=r
$.V=a
try{r=b.$2(c,d)
return r}finally{$.V=s}q=null.geW()
return null.l0(q,q.geb(),a,b,c,d)},
bF(a,b,c){c.i("0()").a(b)
return b},
bG(a,b,c,d){c.i("@<0>").F(d).i("1(2)").a(b)
return b},
ec(a,b,c,d,e){c.i("@<0>").F(d).F(e).i("1(2,3)").a(b)
return b},
iL(a,b,c){return null},
c9(a,b){A.Du(a,t.M.a(b))
return},
fi(a,b,c){t.M.a(c)
return A.EJ(b,B.r!==a?a.h6(c,t.H):c)},
fh(a,b,c){var s
t.my.a(c)
if(B.r!==a)c=a.jB(c,t.H,t.hU)
s=B.e.ai(b.a,1000)
return A.Jg(s<0?0:s,c)}}
A.o3.prototype={
$0(){var s=this.a
return s.d_(s,this.b,this.c)},
$S(){return this.c.i("0()")}}
A.o5.prototype={
$1(a){var s=this,r=s.c,q=s.a
return q.c8(q,s.b,r.a(a),s.d,r)},
$S(){return this.d.i("@<0>").F(this.c).i("1(2)")}}
A.o2.prototype={
$0(){return this.a.eR(this.b)},
$S:0}
A.o4.prototype={
$1(a){var s=this.c
return this.a.eS(this.b,s.a(a),s)},
$S(){return this.c.i("~(0)")}}
A.Bx.prototype={
$0(){A.Eg(this.a,this.b)},
$S:0}
A.fY.prototype={
gl(a){return this.a},
gK(a){return this.a===0},
gW(a){return this.a!==0},
ga3(){return new A.fZ(this,this.$ti.i("fZ<1>"))},
V(a){var s,r
if(typeof a=="string"&&a!=="__proto__"){s=this.b
return s==null?!1:s[a]!=null}else if(typeof a=="number"&&(a&1073741823)===a){r=this.c
return r==null?!1:r[a]!=null}else return this.iF(a)},
iF(a){var s=this.d
if(s==null)return!1
return this.aH(this.fc(s,a),a)>=0},
h(a,b){var s,r,q
if(typeof b=="string"&&b!=="__proto__"){s=this.b
r=s==null?null:A.Dd(s,b)
return r}else if(typeof b=="number"&&(b&1073741823)===b){q=this.c
r=q==null?null:A.Dd(q,b)
return r}else return this.iQ(b)},
iQ(a){var s,r,q=this.d
if(q==null)return null
s=this.fc(q,a)
r=this.aH(s,a)
return r<0?null:s[r+1]},
j(a,b,c){var s,r,q,p,o,n,m=this,l=m.$ti
l.c.a(b)
l.y[1].a(c)
if(typeof b=="string"&&b!=="__proto__"){s=m.b
m.fa(s==null?m.b=A.De():s,b,c)}else if(typeof b=="number"&&(b&1073741823)===b){r=m.c
m.fa(r==null?m.c=A.De():r,b,c)}else{q=m.d
if(q==null)q=m.d=A.De()
p=A.d8(b)&1073741823
o=q[p]
if(o==null){A.Df(q,p,[b,c]);++m.a
m.e=null}else{n=m.aH(o,b)
if(n>=0)o[n+1]=c
else{o.push(b,c);++m.a
m.e=null}}}},
T(a,b){var s=this
if(typeof b=="string"&&b!=="__proto__")return s.bb(s.b,b)
else if(typeof b=="number"&&(b&1073741823)===b)return s.bb(s.c,b)
else return s.c6(b)},
c6(a){var s,r,q,p,o=this,n=o.d
if(n==null)return null
s=A.d8(a)&1073741823
r=n[s]
q=o.aH(r,a)
if(q<0)return null;--o.a
o.e=null
p=r.splice(q,2)[1]
if(0===r.length)delete n[s]
return p},
ah(a,b){var s,r,q,p,o,n,m=this,l=m.$ti
l.i("~(1,2)").a(b)
s=m.fb()
for(r=s.length,q=l.c,l=l.y[1],p=0;p<r;++p){o=s[p]
q.a(o)
n=m.h(0,o)
b.$2(o,n==null?l.a(n):n)
if(s!==m.e)throw A.l(A.au(m))}},
fb(){var s,r,q,p,o,n,m,l,k,j,i=this,h=i.e
if(h!=null)return h
h=A.bb(i.a,null,!1,t.z)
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
fa(a,b,c){var s=this.$ti
s.c.a(b)
s.y[1].a(c)
if(a[b]==null){++this.a
this.e=null}A.Df(a,b,c)},
bb(a,b){var s
if(a!=null&&a[b]!=null){s=this.$ti.y[1].a(A.Dd(a,b))
delete a[b];--this.a
this.e=null
return s}else return null},
fc(a,b){return a[A.d8(b)&1073741823]}}
A.h0.prototype={
aH(a,b){var s,r,q
if(a==null)return-1
s=a.length
for(r=0;r<s;r+=2){q=a[r]
if(q==null?b==null:q===b)return r}return-1}}
A.fZ.prototype={
gl(a){return this.a.a},
gK(a){return this.a.a===0},
gW(a){return this.a.a!==0},
gD(a){var s=this.a
return new A.h_(s,s.fb(),this.$ti.i("h_<1>"))},
q(a,b){return this.a.V(b)}}
A.h_.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s=this,r=s.b,q=s.c,p=s.a
if(r!==p.e)throw A.l(A.au(p))
else if(q>=r.length){s.d=null
return!1}else{s.d=r[q]
s.c=q+1
return!0}},
$ia2:1}
A.h3.prototype={
h(a,b){if(!this.y.$1(b))return null
return this.i2(b)},
j(a,b,c){var s=this.$ti
this.i4(s.c.a(b),s.y[1].a(c))},
V(a){if(!this.y.$1(a))return!1
return this.i1(a)},
T(a,b){if(!this.y.$1(b))return null
return this.i3(b)},
bQ(a){return this.x.$1(this.$ti.c.a(a))&1073741823},
bz(a,b){var s,r,q,p
if(a==null)return-1
s=a.length
for(r=this.$ti.c,q=this.w,p=0;p<s;++p)if(q.$2(r.a(a[p].a),r.a(b)))return p
return-1}}
A.z2.prototype={
$1(a){return this.a.b(a)},
$S:27}
A.dJ.prototype={
fz(){return new A.dJ(A.z(this).i("dJ<1>"))},
gD(a){return new A.cL(this,this.dZ(),A.z(this).i("cL<1>"))},
gl(a){return this.a},
gK(a){return this.a===0},
gW(a){return this.a!==0},
q(a,b){var s,r
if(typeof b=="string"&&b!=="__proto__"){s=this.b
return s==null?!1:s[b]!=null}else{r=this.e_(b)
return r}},
e_(a){var s=this.d
if(s==null)return!1
return this.aH(s[this.bs(a)],a)>=0},
t(a,b){var s,r,q=this
A.z(q).c.a(b)
if(typeof b=="string"&&b!=="__proto__"){s=q.b
return q.c2(s==null?q.b=A.Dg():s,b)}else if(typeof b=="number"&&(b&1073741823)===b){r=q.c
return q.c2(r==null?q.c=A.Dg():r,b)}else return q.dS(b)},
dS(a){var s,r,q,p=this
A.z(p).c.a(a)
s=p.d
if(s==null)s=p.d=A.Dg()
r=p.bs(a)
q=s[r]
if(q==null)s[r]=[a]
else{if(p.aH(q,a)>=0)return!1
q.push(a)}++p.a
p.e=null
return!0},
T(a,b){var s=this
if(typeof b=="string"&&b!=="__proto__")return s.bb(s.b,b)
else if(typeof b=="number"&&(b&1073741823)===b)return s.bb(s.c,b)
else return s.c6(b)},
c6(a){var s,r,q,p=this,o=p.d
if(o==null)return!1
s=p.bs(a)
r=o[s]
q=p.aH(r,a)
if(q<0)return!1;--p.a
p.e=null
r.splice(q,1)
if(0===r.length)delete o[s]
return!0},
a8(a){var s=this
if(s.a>0){s.b=s.c=s.d=s.e=null
s.a=0}},
dZ(){var s,r,q,p,o,n,m,l,k,j,i=this,h=i.e
if(h!=null)return h
h=A.bb(i.a,null,!1,t.z)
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
c2(a,b){A.z(this).c.a(b)
if(a[b]!=null)return!1
a[b]=0;++this.a
this.e=null
return!0},
bb(a,b){if(a!=null&&a[b]!=null){delete a[b];--this.a
this.e=null
return!0}else return!1},
bs(a){return J.b4(a)&1073741823},
aH(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r],b))return r
return-1}}
A.cL.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s=this,r=s.b,q=s.c,p=s.a
if(r!==p.e)throw A.l(A.au(p))
else if(q>=r.length){s.d=null
return!1}else{s.d=r[q]
s.c=q+1
return!0}},
$ia2:1}
A.c0.prototype={
fz(){return new A.c0(A.z(this).i("c0<1>"))},
gD(a){var s=this,r=new A.dL(s,s.r,A.z(s).i("dL<1>"))
r.c=s.e
return r},
gl(a){return this.a},
gK(a){return this.a===0},
gW(a){return this.a!==0},
q(a,b){var s,r
if(typeof b=="string"&&b!=="__proto__"){s=this.b
if(s==null)return!1
return t.nF.a(s[b])!=null}else if(typeof b=="number"&&(b&1073741823)===b){r=this.c
if(r==null)return!1
return t.nF.a(r[b])!=null}else return this.e_(b)},
e_(a){var s=this.d
if(s==null)return!1
return this.aH(s[this.bs(a)],a)>=0},
gC(a){var s=this.e
if(s==null)throw A.l(A.bm("No elements"))
return A.z(this).c.a(s.a)},
t(a,b){var s,r,q=this
A.z(q).c.a(b)
if(typeof b=="string"&&b!=="__proto__"){s=q.b
return q.c2(s==null?q.b=A.Di():s,b)}else if(typeof b=="number"&&(b&1073741823)===b){r=q.c
return q.c2(r==null?q.c=A.Di():r,b)}else return q.dS(b)},
dS(a){var s,r,q,p=this
A.z(p).c.a(a)
s=p.d
if(s==null)s=p.d=A.Di()
r=p.bs(a)
q=s[r]
if(q==null)s[r]=[p.dY(a)]
else{if(p.aH(q,a)>=0)return!1
q.push(p.dY(a))}return!0},
T(a,b){var s=this
if(typeof b=="string"&&b!=="__proto__")return s.bb(s.b,b)
else if(typeof b=="number"&&(b&1073741823)===b)return s.bb(s.c,b)
else return s.c6(b)},
c6(a){var s,r,q,p,o=this,n=o.d
if(n==null)return!1
s=o.bs(a)
r=n[s]
q=o.aH(r,a)
if(q<0)return!1
p=r.splice(q,1)[0]
if(0===r.length)delete n[s]
o.fd(p)
return!0},
a8(a){var s=this
if(s.a>0){s.b=s.c=s.d=s.e=s.f=null
s.a=0
s.dX()}},
c2(a,b){A.z(this).c.a(b)
if(t.nF.a(a[b])!=null)return!1
a[b]=this.dY(b)
return!0},
bb(a,b){var s
if(a==null)return!1
s=t.nF.a(a[b])
if(s==null)return!1
this.fd(s)
delete a[b]
return!0},
dX(){this.r=this.r+1&1073741823},
dY(a){var s,r=this,q=new A.jI(A.z(r).c.a(a))
if(r.e==null)r.e=r.f=q
else{s=r.f
s.toString
q.c=s
r.f=s.b=q}++r.a
r.dX()
return q},
fd(a){var s=this,r=a.c,q=a.b
if(r==null)s.e=q
else r.b=q
if(q==null)s.f=r
else q.c=r;--s.a
s.dX()},
bs(a){return J.b4(a)&1073741823},
aH(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r].a,b))return r
return-1},
$iEp:1}
A.jI.prototype={}
A.dL.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
m(){var s=this,r=s.c,q=s.a
if(s.b!==q.r)throw A.l(A.au(q))
else if(r==null){s.d=null
return!1}else{s.d=s.$ti.i("1?").a(r.a)
s.c=r.b
return!0}},
$ia2:1}
A.mR.prototype={
$2(a,b){this.a.j(0,this.b.a(a),this.c.a(b))},
$S:70}
A.I.prototype={
gD(a){return new A.R(a,this.gl(a),A.aK(a).i("R<I.E>"))},
a1(a,b){return this.h(a,b)},
gK(a){return this.gl(a)===0},
gW(a){return!this.gK(a)},
gC(a){if(this.gl(a)===0)throw A.l(A.af())
return this.h(a,0)},
q(a,b){var s,r=this.gl(a)
for(s=0;s<r;++s){if(J.j(this.h(a,s),b))return!0
if(r!==this.gl(a))throw A.l(A.au(a))}return!1},
B(a,b){var s
if(this.gl(a)===0)return""
s=A.nj("",a,b)
return s.charCodeAt(0)==0?s:s},
aV(a,b,c){var s=A.aK(a)
return new A.U(a,s.F(c).i("1(I.E)").a(b),s.i("@<I.E>").F(c).i("U<1,2>"))},
aU(a,b,c,d){var s,r,q
d.a(b)
A.aK(a).F(d).i("1(1,I.E)").a(c)
s=this.gl(a)
for(r=b,q=0;q<s;++q){r=c.$2(r,this.h(a,q))
if(s!==this.gl(a))throw A.l(A.au(a))}return r},
aA(a,b){return A.ag(a,b,null,A.aK(a).i("I.E"))},
aQ(a,b){return A.ag(a,0,A.aF(b,"count",t.S),A.aK(a).i("I.E"))},
aY(a,b){var s,r,q,p,o=this
if(o.gK(a)){s=A.aK(a).i("I.E")
return b?J.mJ(0,s):J.mI(0,s)}r=o.h(a,0)
q=A.bb(o.gl(a),r,b,A.aK(a).i("I.E"))
for(p=1;p<o.gl(a);++p)B.b.j(q,p,o.h(a,p))
return q},
t(a,b){var s
A.aK(a).i("I.E").a(b)
s=this.gl(a)
this.sl(a,s+1)
this.j(a,s,b)},
cg(a,b){return new A.ck(a,A.aK(a).i("@<I.E>").F(b).i("ck<1,2>"))},
aL(a,b){var s,r=A.aK(a)
r.i("d(I.E,I.E)?").a(b)
s=b==null?A.KU():b
A.iP(a,0,this.gl(a)-1,s,r.i("I.E"))},
jX(a,b,c,d){var s,r,q=A.aK(a)
q.i("I.E?").a(d)
s=d==null?q.i("I.E").a(d):d
A.cy(b,c,this.gl(a))
for(r=b;r<c;++r)this.j(a,r,s)},
br(a,b,c,d,e){var s,r,q,p,o
A.aK(a).i("o<I.E>").a(d)
A.cy(b,c,this.gl(a))
s=c-b
if(s===0)return
A.aE(e,"skipCount")
if(t.j.b(d)){r=e
q=d}else{p=J.eX(d,e)
q=p.aY(p,!1)
r=0}p=J.ad(q)
if(r+s>p.gl(q))throw A.l(A.Ei())
if(r<b)for(o=s-1;o>=0;--o)this.j(a,b+o,p.h(q,r+o))
else for(o=0;o<s;++o)this.j(a,b+o,p.h(q,r+o))},
n(a){return A.D_(a,"[","]")},
$iM:1,
$io:1,
$iE:1}
A.a_.prototype={
G(a,b,c){var s=A.z(this)
return A.Er(this,s.i("a_.K"),s.i("a_.V"),b,c)},
ah(a,b){var s,r,q,p=A.z(this)
p.i("~(a_.K,a_.V)").a(b)
for(s=this.ga3(),s=s.gD(s),p=p.i("a_.V");s.m();){r=s.gp()
q=this.h(0,r)
b.$2(r,q==null?p.a(q):q)}},
gac(){return this.ga3().aV(0,new A.mS(this),A.z(this).i("T<a_.K,a_.V>"))},
kg(a,b,c,d){var s,r,q,p,o,n=A.z(this)
n.F(c).F(d).i("T<1,2>(a_.K,a_.V)").a(b)
s=A.x(c,d)
for(r=this.ga3(),r=r.gD(r),n=n.i("a_.V");r.m();){q=r.gp()
p=this.h(0,q)
o=b.$2(q,p==null?n.a(p):p)
s.j(0,o.a,o.b)}return s},
hu(a,b){var s,r,q,p,o,n=this,m=A.z(n)
m.i("A(a_.K,a_.V)").a(b)
s=A.c([],m.i("N<a_.K>"))
for(r=n.ga3(),r=r.gD(r),m=m.i("a_.V");r.m();){q=r.gp()
p=n.h(0,q)
if(b.$2(q,p==null?m.a(p):p))B.b.t(s,q)}for(m=s.length,o=0;o<s.length;s.length===m||(0,A.p)(s),++o)n.T(0,s[o])},
V(a){return this.ga3().q(0,a)},
gl(a){var s=this.ga3()
return s.gl(s)},
gK(a){var s=this.ga3()
return s.gK(s)},
gW(a){var s=this.ga3()
return s.gW(s)},
n(a){return A.mT(this)},
$iB:1}
A.mS.prototype={
$1(a){var s=this.a,r=A.z(s)
r.i("a_.K").a(a)
s=s.h(0,a)
if(s==null)s=r.i("a_.V").a(s)
return new A.T(a,s,r.i("T<a_.K,a_.V>"))},
$S(){return A.z(this.a).i("T<a_.K,a_.V>(a_.K)")}}
A.mU.prototype={
$2(a,b){var s,r=this.a
if(!r.a)this.b.a+=", "
r.a=!1
r=this.b
s=A.b(a)
r.a=(r.a+=s)+": "
s=A.b(b)
r.a+=s},
$S:64}
A.jV.prototype={}
A.fl.prototype={
G(a,b,c){return this.a.G(0,b,c)},
h(a,b){return this.a.h(0,b)},
ah(a,b){this.a.ah(0,A.z(this).i("~(1,2)").a(b))},
gK(a){var s=this.a
return s.gK(s)},
gW(a){var s=this.a
return s.gW(s)},
gl(a){var s=this.a
return s.gl(s)},
ga3(){return this.a.ga3()},
n(a){return this.a.n(0)},
gac(){return this.a.gac()},
$iB:1}
A.dC.prototype={
G(a,b,c){return new A.dC(this.a.G(0,b,c),b.i("@<0>").F(c).i("dC<1,2>"))}}
A.cA.prototype={
gK(a){return this.gl(this)===0},
gW(a){return this.gl(this)!==0},
u(a,b){var s
for(s=J.a0(A.z(this).i("o<1>").a(b));s.m();)this.t(0,s.gp())},
aV(a,b,c){var s=A.z(this)
return new A.dk(this,s.F(c).i("1(2)").a(b),s.i("@<1>").F(c).i("dk<1,2>"))},
n(a){return A.D_(this,"{","}")},
B(a,b){var s,r,q=this.gD(this)
if(!q.m())return""
s=J.bo(q.gp())
if(!q.m())return s
if(b.length===0){r=s
do r+=A.b(q.gp())
while(q.m())}else{r=s
do r=r+b+A.b(q.gp())
while(q.m())}return r.charCodeAt(0)==0?r:r},
aQ(a,b){return A.j0(this,b,A.z(this).c)},
aA(a,b){return A.EH(this,b,A.z(this).c)},
gC(a){var s=this.gD(this)
if(!s.m())throw A.l(A.af())
return s.gp()},
a1(a,b){var s,r
A.aE(b,"index")
s=this.gD(this)
for(r=b;s.m();){if(r===0)return s.gp();--r}throw A.l(A.mE(b,b-r,this,"index"))},
$iM:1,
$io:1,
$iek:1}
A.hi.prototype={
jR(a){var s,r,q=this.fz()
for(s=this.gD(this);s.m();){r=s.gp()
if(!a.q(0,r))q.t(0,r)}return q}}
A.hu.prototype={}
A.jF.prototype={
h(a,b){var s,r=this.b
if(r==null)return this.c.h(0,b)
else if(typeof b!="string")return null
else{s=r[b]
return typeof s=="undefined"?this.j3(b):s}},
gl(a){return this.b==null?this.c.a:this.c4().length},
gK(a){return this.gl(0)===0},
gW(a){return this.gl(0)>0},
ga3(){if(this.b==null){var s=this.c
return new A.ba(s,A.z(s).i("ba<1>"))}return new A.jG(this)},
V(a){if(this.b==null)return this.c.V(a)
if(typeof a!="string")return!1
return Object.prototype.hasOwnProperty.call(this.a,a)},
T(a,b){if(this.b!=null&&!this.V(b))return null
return this.jm().T(0,b)},
ah(a,b){var s,r,q,p,o=this
t.lc.a(b)
if(o.b==null)return o.c.ah(0,b)
s=o.c4()
for(r=0;r<s.length;++r){q=s[r]
p=o.b[q]
if(typeof p=="undefined"){p=A.AY(o.a[q])
o.b[q]=p}b.$2(q,p)
if(s!==o.c)throw A.l(A.au(o))}},
c4(){var s=t.g.a(this.c)
if(s==null)s=this.c=A.c(Object.keys(this.a),t.s)
return s},
jm(){var s,r,q,p,o,n=this
if(n.b==null)return n.c
s=A.x(t.N,t.z)
r=n.c4()
for(q=0;p=r.length,q<p;++q){o=r[q]
s.j(0,o,n.h(0,o))}if(p===0)B.b.t(r,"")
else B.b.a8(r)
n.a=n.b=null
return n.c=s},
j3(a){var s
if(!Object.prototype.hasOwnProperty.call(this.a,a))return null
s=A.AY(this.a[a])
return this.b[a]=s}}
A.jG.prototype={
gl(a){return this.a.gl(0)},
a1(a,b){var s=this.a
if(s.b==null)s=s.ga3().a1(0,b)
else{s=s.c4()
if(!(b>=0&&b<s.length))return A.h(s,b)
s=s[b]}return s},
gD(a){var s=this.a
if(s.b==null){s=s.ga3()
s=s.gD(s)}else{s=s.c4()
s=new J.bq(s,s.length,A.F(s).i("bq<1>"))}return s},
q(a,b){return this.a.V(b)}}
A.AK.prototype={
$0(){var s,r
try{s=new TextDecoder("utf-8",{fatal:true})
return s}catch(r){}return null},
$S:63}
A.AJ.prototype={
$0(){var s,r
try{s=new TextDecoder("utf-8",{fatal:false})
return s}catch(r){}return null},
$S:63}
A.hO.prototype={
gbk(){return"us-ascii"},
de(a){return B.aU.b1(a)},
ck(a){var s
t.L.a(a)
s=B.aT.b1(a)
return s}}
A.AF.prototype={
b1(a){var s,r,q,p=a.length,o=A.cy(0,null,p),n=new Uint8Array(o)
for(s=~this.a,r=0;r<o;++r){if(!(r<p))return A.h(a,r)
q=a.charCodeAt(r)
if((q&s)!==0)throw A.l(A.hN(a,"string","Contains invalid characters."))
if(!(r<o))return A.h(n,r)
n[r]=q}return n}}
A.ku.prototype={}
A.AE.prototype={
b1(a){var s,r,q,p,o
t.L.a(a)
s=a.length
r=A.cy(0,null,s)
for(q=~this.b,p=0;p<r;++p){if(!(p<s))return A.h(a,p)
o=a[p]
if((o&q)!==0){if(!this.a)throw A.l(A.aD("Invalid value in input: "+o,null,null))
return this.iH(a,0,r)}}return A.fF(a,0,r)},
iH(a,b,c){var s,r,q,p,o
t.L.a(a)
for(s=~this.b,r=a.length,q=b,p="";q<c;++q){if(!(q<r))return A.h(a,q)
o=a[q]
p+=A.al((o&s)!==0?65533:o)}return p.charCodeAt(0)==0?p:p}}
A.kt.prototype={}
A.hR.prototype={
kk(a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",a1="Invalid base64 encoding length ",a2=a3.length
a5=A.cy(a4,a5,a2)
s=$.Gt()
for(r=s.length,q=a4,p=q,o=null,n=-1,m=-1,l=0;q<a5;q=k){k=q+1
if(!(q<a2))return A.h(a3,q)
j=a3.charCodeAt(q)
if(j===37){i=k+2
if(i<=a5){if(!(k<a2))return A.h(a3,k)
h=A.Ch(a3.charCodeAt(k))
g=k+1
if(!(g<a2))return A.h(a3,g)
f=A.Ch(a3.charCodeAt(g))
e=h*16+f-(f&256)
if(e===37)e=-1
k=i}else e=-1}else e=j
if(0<=e&&e<=127){if(!(e>=0&&e<r))return A.h(s,e)
d=s[e]
if(d>=0){if(!(d<64))return A.h(a0,d)
e=a0.charCodeAt(d)
if(e===j)continue
j=e}else{if(d===-1){if(n<0){g=o==null?null:o.a.length
if(g==null)g=0
n=g+(q-p)
m=q}++l
if(j===61)continue}j=e}if(d!==-2){if(o==null){o=new A.aw("")
g=o}else g=o
g.a+=B.a.A(a3,p,q)
c=A.al(j)
g.a+=c
p=k
continue}}throw A.l(A.aD("Invalid base64 data",a3,q))}if(o!=null){a2=B.a.A(a3,p,a5)
a2=o.a+=a2
r=a2.length
if(n>=0)A.E5(a3,m,a5,n,l,r)
else{b=B.e.an(r-1,4)+1
if(b===1)throw A.l(A.aD(a1,a3,a5))
while(b<4){a2+="="
o.a=a2;++b}}a2=o.a
return B.a.bn(a3,a4,a5,a2.charCodeAt(0)==0?a2:a2)}a=a5-a4
if(n>=0)A.E5(a3,m,a5,n,l,a)
else{b=B.e.an(a,4)
if(b===1)throw A.l(A.aD(a1,a3,a5))
if(b>1)a3=B.a.bn(a3,a5,a5,b===2?"==":"=")}return a3}}
A.lI.prototype={}
A.lO.prototype={}
A.jf.prototype={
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
B.O.cM(o,0,s.length,s)
n.b=o}s=n.b
r=n.c
B.O.cM(s,r,r+q.gl(b),b)
n.c=n.c+q.gl(b)},
d8(){this.a.$1(B.O.b_(this.b,0,this.c))}}
A.cl.prototype={}
A.i0.prototype={}
A.cT.prototype={}
A.fh.prototype={
n(a){var s=A.i7(this.a)
return(this.b!=null?"Converting object to an encodable object failed:":"Converting object did not return an encodable object:")+" "+s}}
A.il.prototype={
n(a){return"Cyclic error in JSON stringify"}}
A.ik.prototype={
bg(a,b){var s=A.Kr(a,this.gjP().a)
return s},
bh(a,b){var s=A.IX(a,this.gjT().b,null)
return s},
gjT(){return B.be},
gjP(){return B.bd}}
A.mN.prototype={}
A.mM.prototype={}
A.yT.prototype={
hA(a){var s,r,q,p,o,n,m=a.length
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
dV(a){var s,r,q,p
for(s=this.a,r=s.length,q=0;q<r;++q){p=s[q]
if(a==null?p==null:a===p)throw A.l(new A.il(a,null))}B.b.t(s,a)},
dH(a){var s,r,q,p,o=this
if(o.hz(a))return
o.dV(a)
try{s=o.b.$1(a)
if(!o.hz(s)){q=A.En(a,null,o.gfD())
throw A.l(q)}q=o.a
if(0>=q.length)return A.h(q,-1)
q.pop()}catch(p){r=A.ae(p)
q=A.En(a,r,o.gfD())
throw A.l(q)}},
hz(a){var s,r,q=this
if(typeof a=="number"){if(!isFinite(a))return!1
q.c.a+=B.f.n(a)
return!0}else if(a===!0){q.c.a+="true"
return!0}else if(a===!1){q.c.a+="false"
return!0}else if(a==null){q.c.a+="null"
return!0}else if(typeof a=="string"){s=q.c
s.a+='"'
q.hA(a)
s.a+='"'
return!0}else if(t.j.b(a)){q.dV(a)
q.kS(a)
s=q.a
if(0>=s.length)return A.h(s,-1)
s.pop()
return!0}else if(t.f.b(a)){q.dV(a)
r=q.kT(a)
s=q.a
if(0>=s.length)return A.h(s,-1)
s.pop()
return r}else return!1},
kS(a){var s,r,q=this.c
q.a+="["
s=J.ad(a)
if(s.gW(a)){this.dH(s.h(a,0))
for(r=1;r<s.gl(a);++r){q.a+=","
this.dH(s.h(a,r))}}q.a+="]"},
kT(a){var s,r,q,p,o,n,m=this,l={}
if(a.gK(a)){m.c.a+="{}"
return!0}s=a.gl(a)*2
r=A.bb(s,null,!1,t.X)
q=l.a=0
l.b=!0
a.ah(0,new A.yU(l,r))
if(!l.b)return!1
p=m.c
p.a+="{"
for(o='"';q<s;q+=2,o=',"'){p.a+=o
m.hA(A.n(r[q]))
p.a+='":'
n=q+1
if(!(n<s))return A.h(r,n)
m.dH(r[n])}p.a+="}"
return!0}}
A.yU.prototype={
$2(a,b){var s,r
if(typeof a!="string")this.a.b=!1
s=this.b
r=this.a
B.b.j(s,r.a++,a)
B.b.j(s,r.a++,b)},
$S:64}
A.yS.prototype={
gfD(){var s=this.c.a
return s.charCodeAt(0)==0?s:s}}
A.io.prototype={
gbk(){return"iso-8859-1"},
de(a){return B.bg.b1(a)},
ck(a){var s
t.L.a(a)
s=B.bf.b1(a)
return s}}
A.mP.prototype={}
A.mO.prototype={}
A.j9.prototype={
gbk(){return"utf-8"},
ck(a){t.L.a(a)
return B.dd.b1(a)},
de(a){return B.b4.b1(a)}}
A.nw.prototype={
b1(a){var s,r,q,p=a.length,o=A.cy(0,null,p)
if(o===0)return new Uint8Array(0)
s=new Uint8Array(o*3)
r=new A.AL(s)
if(r.iO(a,0,o)!==o){q=o-1
if(!(q>=0&&q<p))return A.h(a,q)
r.eg()}return B.O.b_(s,0,r.b)}}
A.AL.prototype={
eg(){var s,r=this,q=r.c,p=r.b,o=r.b=p+1
q.$flags&2&&A.aC(q)
s=q.length
if(!(p<s))return A.h(q,p)
q[p]=239
p=r.b=o+1
if(!(o<s))return A.h(q,o)
q[o]=191
r.b=p+1
if(!(p<s))return A.h(q,p)
q[p]=189},
jt(a,b){var s,r,q,p,o,n=this
if((b&64512)===56320){s=65536+((a&1023)<<10)|b&1023
r=n.c
q=n.b
p=n.b=q+1
r.$flags&2&&A.aC(r)
o=r.length
if(!(q<o))return A.h(r,q)
r[q]=s>>>18|240
q=n.b=p+1
if(!(p<o))return A.h(r,p)
r[p]=s>>>12&63|128
p=n.b=q+1
if(!(q<o))return A.h(r,q)
r[q]=s>>>6&63|128
n.b=p+1
if(!(p<o))return A.h(r,p)
r[p]=s&63|128
return!0}else{n.eg()
return!1}},
iO(a,b,c){var s,r,q,p,o,n,m,l,k=this
if(b!==c){s=c-1
if(!(s>=0&&s<a.length))return A.h(a,s)
s=(a.charCodeAt(s)&64512)===55296}else s=!1
if(s)--c
for(s=k.c,r=s.$flags|0,q=s.length,p=a.length,o=b;o<c;++o){if(!(o<p))return A.h(a,o)
n=a.charCodeAt(o)
if(n<=127){m=k.b
if(m>=q)break
k.b=m+1
r&2&&A.aC(s)
s[m]=n}else{m=n&64512
if(m===55296){if(k.b+4>q)break
m=o+1
if(!(m<p))return A.h(a,m)
if(k.jt(n,a.charCodeAt(m)))o=m}else if(m===56320){if(k.b+3>q)break
k.eg()}else if(n<=2047){m=k.b
l=m+1
if(l>=q)break
k.b=l
r&2&&A.aC(s)
if(!(m<q))return A.h(s,m)
s[m]=n>>>6|192
k.b=l+1
s[l]=n&63|128}else{m=k.b
if(m+2>=q)break
l=k.b=m+1
r&2&&A.aC(s)
if(!(m<q))return A.h(s,m)
s[m]=n>>>12|224
m=k.b=l+1
if(!(l<q))return A.h(s,l)
s[l]=n>>>6&63|128
k.b=m+1
if(!(m<q))return A.h(s,m)
s[m]=n&63|128}}}return o}}
A.nv.prototype={
b1(a){return new A.AI(this.a).iG(t.L.a(a),0,null,!0)}}
A.AI.prototype={
iG(a,b,c,d){var s,r,q,p,o,n,m,l=this
t.L.a(a)
s=A.cy(b,c,J.aq(a))
if(b===s)return""
if(a instanceof Uint8Array){r=a
q=r
p=0}else{q=A.Jz(a,b,s)
s-=b
p=b
b=0}if(s-b>=15){o=l.a
n=A.Jy(o,q,b,s)
if(n!=null){if(!o)return n
if(n.indexOf("\ufffd")<0)return n}}n=l.e2(q,b,s,!0)
o=l.b
if((o&1)!==0){m=A.JA(o)
l.b=0
throw A.l(A.aD(m,a,p+l.c))}return n},
e2(a,b,c,d){var s,r,q=this
if(c-b>1000){s=B.e.ai(b+c,2)
r=q.e2(a,b,s,!1)
if((q.b&1)!==0)return r
return r+q.e2(a,s,c,d)}return q.jO(a,b,c,d)},
jO(a,b,a0,a1){var s,r,q,p,o,n,m,l,k=this,j="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFFFFFFFFFFFFFFFFGGGGGGGGGGGGGGGGHHHHHHHHHHHHHHHHHHHHHHHHHHHIHHHJEEBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKCCCCCCCCCCCCDCLONNNMEEEEEEEEEEE",i=" \x000:XECCCCCN:lDb \x000:XECCCCCNvlDb \x000:XECCCCCN:lDb AAAAA\x00\x00\x00\x00\x00AAAAA00000AAAAA:::::AAAAAGG000AAAAA00KKKAAAAAG::::AAAAA:IIIIAAAAA000\x800AAAAA\x00\x00\x00\x00 AAAAA",h=65533,g=k.b,f=k.c,e=new A.aw(""),d=b+1,c=a.length
if(!(b>=0&&b<c))return A.h(a,b)
s=a[b]
A:for(r=k.a;;){for(;;d=o){if(!(s>=0&&s<256))return A.h(j,s)
q=j.charCodeAt(s)&31
f=g<=32?s&61694>>>q:(s&63|f<<6)>>>0
p=g+q
if(!(p>=0&&p<144))return A.h(i,p)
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
if(!(d>=0&&d<c))return A.h(a,d)
s=a[d]}o=d+1
if(!(d>=0&&d<c))return A.h(a,d)
s=a[d]
if(s<128){for(;;){if(!(o<a0)){n=a0
break}m=o+1
if(!(o>=0&&o<c))return A.h(a,o)
s=a[o]
if(s>=128){n=m-1
o=m
break}o=m}if(n-d<20)for(l=d;l<n;++l){if(!(l<c))return A.h(a,l)
p=A.al(a[l])
e.a+=p}else{p=A.fF(a,d,n)
e.a+=p}if(n===a0)break A
d=o}else d=o}if(a1&&g>32)if(r){c=A.al(h)
e.a+=c}else{k.b=77
k.c=a0
return""}k.b=g
k.c=f
c=e.a
return c.charCodeAt(0)==0?c:c}}
A.i1.prototype={
$0(){var s=this
return A.W(A.ak("("+s.a+", "+s.b+", "+s.c+", "+s.d+", "+s.e+", "+s.f+", "+s.r+", "+s.w+")",null))},
$S:76}
A.aZ.prototype={
N(a,b){if(b==null)return!1
return b instanceof A.aZ&&this.a===b.a&&this.b===b.b&&this.c===b.c},
gM(a){return A.cv(this.a,this.b,B.o,B.o)},
a6(a,b){var s
t.cs.a(b)
s=B.e.a6(this.a,b.a)
if(s!==0)return s
return B.e.a6(this.b,b.b)},
n(a){var s=this,r=A.Hb(A.bG(s)),q=A.i2(A.cw(s)),p=A.i2(A.fv(s)),o=A.i2(A.D5(s)),n=A.i2(A.D6(s)),m=A.i2(A.HA(s)),l=A.Ed(A.Hz(s)),k=s.b,j=k===0?"":A.Ed(k)
k=r+"-"+q
if(s.c)return k+"-"+p+" "+o+":"+n+":"+m+"."+l+j+"Z"
else return k+"-"+p+" "+o+":"+n+":"+m+"."+l+j},
$iat:1}
A.c2.prototype={
N(a,b){if(b==null)return!1
return b instanceof A.c2&&this.a===b.a},
gM(a){return B.e.gM(this.a)},
a6(a,b){return B.e.a6(this.a,t.jS.a(b).a)},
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
A.vA.prototype={
n(a){return this.b0()}}
A.an.prototype={
gbZ(){return A.Hy(this)}}
A.hP.prototype={
n(a){var s=this.a
if(s!=null)return"Assertion failed: "+A.i7(s)
return"Assertion failed"}}
A.cG.prototype={}
A.bM.prototype={
ge4(){return"Invalid argument"+(!this.a?"(s)":"")},
ge3(){return""},
n(a){var s=this,r=s.c,q=r==null?"":" ("+r+")",p=s.d,o=p==null?"":": "+A.b(p),n=s.ge4()+q+o
if(!s.a)return n
return n+s.ge3()+": "+A.i7(s.geE())},
geE(){return this.b}}
A.ej.prototype={
geE(){return A.az(this.b)},
ge4(){return"RangeError"},
ge3(){var s,r=this.e,q=this.f
if(r==null)s=q!=null?": Not less than or equal to "+A.b(q):""
else if(q==null)s=": Not greater than or equal to "+A.b(r)
else if(q>r)s=": Not in inclusive range "+A.b(r)+".."+A.b(q)
else s=q<r?": Valid value range is empty":": Only valid value is "+A.b(r)
return s}}
A.ic.prototype={
geE(){return A.J(this.b)},
ge4(){return"RangeError"},
ge3(){if(A.J(this.b)<0)return": index must not be negative"
var s=this.f
if(s===0)return": no indices are valid"
return": index should be less than "+s},
gl(a){return this.f}}
A.fI.prototype={
n(a){return"Unsupported operation: "+this.a}}
A.j3.prototype={
n(a){return"UnimplementedError: "+this.a}}
A.cD.prototype={
n(a){return"Bad state: "+this.a}}
A.i_.prototype={
n(a){var s=this.a
if(s==null)return"Concurrent modification during iteration."
return"Concurrent modification during iteration: "+A.i7(s)+"."}}
A.iB.prototype={
n(a){return"Out of Memory"},
gbZ(){return null},
$ian:1}
A.fD.prototype={
n(a){return"Stack Overflow"},
gbZ(){return null},
$ian:1}
A.jw.prototype={
n(a){return"Exception: "+this.a},
$iaN:1}
A.bj.prototype={
n(a){var s,r,q,p,o,n,m,l,k,j,i,h=this.a,g=""!==h?"FormatException: "+h:"FormatException",f=this.c,e=this.b
if(typeof e=="string"){if(f!=null)s=f<0||f>e.length
else s=!1
if(s)f=null
if(f==null){if(e.length>78)e=B.a.A(e,0,75)+"..."
return g+"\n"+e}for(r=e.length,q=1,p=0,o=!1,n=0;n<f;++n){if(!(n<r))return A.h(e,n)
m=e.charCodeAt(n)
if(m===10){if(p!==n||!o)++q
p=n+1
o=!1}else if(m===13){++q
p=n+1
o=!0}}g=q>1?g+(" (at line "+q+", character "+(f-p+1)+")\n"):g+(" (at character "+(f+1)+")\n")
for(n=f;n<r;++n){if(!(n>=0))return A.h(e,n)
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
k=""}return g+l+B.a.A(e,i,j)+k+"\n"+B.a.aZ(" ",f-i+l.length)+"^\n"}else return f!=null?g+(" (at offset "+A.b(f)+")"):g},
$iaN:1,
geG(){return this.a},
gcO(){return this.b},
gad(){return this.c}}
A.o.prototype={
cg(a,b){return A.lV(this,A.z(this).i("o.E"),b)},
aV(a,b,c){var s=A.z(this)
return A.fm(this,s.F(c).i("1(o.E)").a(b),s.i("o.E"),c)},
q(a,b){var s
for(s=this.gD(this);s.m();)if(J.j(s.gp(),b))return!0
return!1},
aU(a,b,c,d){var s,r
d.a(b)
A.z(this).F(d).i("1(1,o.E)").a(c)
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
aY(a,b){var s=A.z(this).i("o.E")
if(b)s=A.S(this,s)
else{s=A.S(this,s)
s.$flags=1
s=s}return s},
b7(a){return this.aY(0,!0)},
gl(a){var s,r=this.gD(this)
for(s=0;r.m();)++s
return s},
gK(a){return!this.gD(this).m()},
gW(a){return!this.gK(this)},
aQ(a,b){return A.j0(this,b,A.z(this).i("o.E"))},
aA(a,b){return A.EH(this,b,A.z(this).i("o.E"))},
gC(a){var s=this.gD(this)
if(!s.m())throw A.l(A.af())
return s.gp()},
a1(a,b){var s,r
A.aE(b,"index")
s=this.gD(this)
for(r=b;s.m();){if(r===0)return s.gp();--r}throw A.l(A.mE(b,b-r,this,"index"))},
n(a){return A.Hk(this,"(",")")}}
A.T.prototype={
n(a){return"MapEntry("+A.b(this.a)+": "+A.b(this.b)+")"}}
A.ao.prototype={
gM(a){return A.D.prototype.gM.call(this,0)},
n(a){return"null"}}
A.D.prototype={$iD:1,
N(a,b){return this===b},
gM(a){return A.eg(this)},
n(a){return"Instance of '"+A.iG(this)+"'"},
ga9(a){return A.bK(this)},
toString(){return this.n(this)}}
A.jS.prototype={
n(a){return""},
$ibl:1}
A.ng.prototype={
gjS(){var s,r=this.b
if(r==null)r=$.D7.$0()
s=r-this.a
if($.DR()===1000)return s
return B.e.ai(s,1000)}}
A.aw.prototype={
gl(a){return this.a.length},
n(a){var s=this.a
return s.charCodeAt(0)==0?s:s},
$iHM:1}
A.nu.prototype={
$2(a,b){throw A.l(A.aD("Illegal IPv6 address, "+a,this.a,b))},
$S:81}
A.hv.prototype={
gfR(){var s,r,q,p,o=this,n=o.w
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
gky(){var s,r,q,p=this,o=p.x
if(o===$){s=p.e
r=s.length
if(r!==0){if(0>=r)return A.h(s,0)
r=s.charCodeAt(0)===47}else r=!1
if(r)s=B.a.O(s,1)
q=s.length===0?B.N:A.Eq(new A.U(A.c(s.split("/"),t.s),t.ha.a(A.FQ()),t.iZ),t.N)
p.x!==$&&A.G9()
o=p.x=q}return o},
gM(a){var s,r=this,q=r.y
if(q===$){s=B.a.gM(r.gfR())
r.y!==$&&A.G9()
r.y=s
q=s}return q},
geV(){return this.b},
gby(){var s=this.c
if(s==null)return""
if(B.a.E(s,"[")&&!B.a.a_(s,"v",1))return B.a.A(s,1,s.length-1)
return s},
gb5(){var s=this.d
return s==null?A.Fd(this.a):s},
gcB(){var s=this.f
return s==null?"":s},
gdl(){var s=this.r
return s==null?"":s},
ka(a){var s=this.a
if(a.length!==s.length)return!1
return A.JL(a,s,0)>=0},
hv(a){var s,r,q,p,o,n,m,l,k=this,j=k.a
if(a!=null){a=A.Dn(a,0,a.length)
s=a!==j}else{a=j
s=!1}r=a==="file"
q=k.b
p=k.d
if(s)p=A.AH(p,a)
o=k.c
if(!(o!=null))o=q.length!==0||p!=null||r?"":null
n=k.e
if(!r)m=o!=null&&n.length!==0
else m=!0
if(m&&!B.a.E(n,"/"))n="/"+n
l=n
return A.hw(a,q,o,p,l,k.f,k.r)},
fv(a,b){var s,r,q,p,o,n,m,l,k
for(s=0,r=0;B.a.a_(b,"../",r);){r+=3;++s}q=B.a.cu(a,"/")
p=a.length
for(;;){if(!(q>0&&s>0))break
o=B.a.dv(a,"/",q-1)
if(o<0)break
n=q-o
m=n!==2
l=!1
if(!m||n===3){k=o+1
if(!(k<p))return A.h(a,k)
if(a.charCodeAt(k)===46)if(m){m=o+2
if(!(m<p))return A.h(a,m)
m=a.charCodeAt(m)===46}else m=!0
else m=l}else m=l
if(m)break;--s
q=o}return B.a.bn(a,q+1,null,B.a.O(b,r-3*s))},
b6(a){return this.cG(A.j7(a))},
cG(a){var s,r,q,p,o,n,m,l,k,j,i,h=this
if(a.gau().length!==0)return a
else{s=h.a
if(a.geA()){r=a.hv(s)
return r}else{q=h.b
p=h.c
o=h.d
n=h.e
if(a.ghf())m=a.gdm()?a.gcB():h.f
else{l=A.Jx(h,n)
if(l>0){k=B.a.A(n,0,l)
n=a.gez()?k+A.dO(a.gaI()):k+A.dO(h.fv(B.a.O(n,k.length),a.gaI()))}else if(a.gez())n=A.dO(a.gaI())
else if(n.length===0)if(p==null)n=s.length===0?a.gaI():A.dO(a.gaI())
else n=A.dO("/"+a.gaI())
else{j=h.fv(n,a.gaI())
r=s.length===0
if(!r||p!=null||B.a.E(n,"/"))n=A.dO(j)
else n=A.Dp(j,!r||p!=null)}m=a.gdm()?a.gcB():null}}}i=a.geB()?a.gdl():null
return A.hw(s,q,p,o,n,m,i)},
geA(){return this.c!=null},
gdm(){return this.f!=null},
geB(){return this.r!=null},
ghf(){return this.e.length===0},
gez(){return B.a.E(this.e,"/")},
eT(){var s,r=this,q=r.a
if(q!==""&&q!=="file")throw A.l(A.am("Cannot extract a file path from a "+q+" URI"))
q=r.f
if((q==null?"":q)!=="")throw A.l(A.am(u.y))
q=r.r
if((q==null?"":q)!=="")throw A.l(A.am(u.l))
if(r.c!=null&&r.gby()!=="")A.W(A.am(u.j))
s=r.gky()
A.Js(s,!1)
q=A.nj(B.a.E(r.e,"/")?"/":"",s,"/")
q=q.charCodeAt(0)==0?q:q
return q},
n(a){return this.gfR()},
N(a,b){var s,r,q,p=this
if(b==null)return!1
if(p===b)return!0
s=!1
if(t.jJ.b(b))if(p.a===b.gau())if(p.c!=null===b.geA())if(p.b===b.geV())if(p.gby()===b.gby())if(p.gb5()===b.gb5())if(p.e===b.gaI()){r=p.f
q=r==null
if(!q===b.gdm()){if(q)r=""
if(r===b.gcB()){r=p.r
q=r==null
if(!q===b.geB()){s=q?"":r
s=s===b.gdl()}}}}return s},
$ij5:1,
gau(){return this.a},
gaI(){return this.e}}
A.ns.prototype={
ghy(){var s,r,q,p,o=this,n=null,m=o.c
if(m==null){m=o.b
if(0>=m.length)return A.h(m,0)
s=o.a
m=m[0]+1
r=B.a.b3(s,"?",m)
q=s.length
if(r>=0){p=A.hx(s,r+1,q,256,!1,!1)
q=r}else p=n
m=o.c=new A.jj("data","",n,n,A.hx(s,m,q,128,!1,!1),p,n)}return m},
n(a){var s,r=this.b
if(0>=r.length)return A.h(r,0)
s=this.a
return r[0]===-1?"data:"+s:s}}
A.bI.prototype={
geA(){return this.c>0},
geC(){return this.c>0&&this.d+1<this.e},
gdm(){return this.f<this.r},
geB(){return this.r<this.a.length},
gez(){return B.a.a_(this.a,"/",this.e)},
ghf(){return this.e===this.f},
gau(){var s=this.w
return s==null?this.w=this.iE():s},
iE(){var s,r=this,q=r.b
if(q<=0)return""
s=q===4
if(s&&B.a.E(r.a,"http"))return"http"
if(q===5&&B.a.E(r.a,"https"))return"https"
if(s&&B.a.E(r.a,"file"))return"file"
if(q===7&&B.a.E(r.a,"package"))return"package"
return B.a.A(r.a,0,q)},
geV(){var s=this.c,r=this.b+3
return s>r?B.a.A(this.a,r,s-1):""},
gby(){var s=this.c
return s>0?B.a.A(this.a,s,this.d):""},
gb5(){var s,r=this
if(r.geC())return A.hD(B.a.A(r.a,r.d+1,r.e))
s=r.b
if(s===4&&B.a.E(r.a,"http"))return 80
if(s===5&&B.a.E(r.a,"https"))return 443
return 0},
gaI(){return B.a.A(this.a,this.e,this.f)},
gcB(){var s=this.f,r=this.r
return s<r?B.a.A(this.a,s+1,r):""},
gdl(){var s=this.r,r=this.a
return s<r.length?B.a.O(r,s+1):""},
ft(a){var s=this.d+1
return s+a.length===this.e&&B.a.a_(this.a,a,s)},
kG(){var s=this,r=s.r,q=s.a
if(r>=q.length)return s
return new A.bI(B.a.A(q,0,r),s.b,s.c,s.d,s.e,s.f,r,s.w)},
hv(a){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=null
if(a!=null){a=A.Dn(a,0,a.length)
s=!(h.b===a.length&&B.a.E(h.a,a))}else{a=h.gau()
s=!1}r=a==="file"
q=h.c
p=q>0?B.a.A(h.a,h.b+3,q):""
o=h.geC()?h.gb5():g
if(s)o=A.AH(o,a)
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
i=m<q.length?B.a.O(q,m+1):g
return A.hw(a,p,n,o,l,j,i)},
b6(a){return this.cG(A.j7(a))},
cG(a){if(a instanceof A.bI)return this.jb(this,a)
return this.fU().cG(a)},
jb(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=b.b
if(c>0)return b
s=b.c
if(s>0){r=a.b
if(r<=0)return b
q=r===4
if(q&&B.a.E(a.a,"file"))p=b.e!==b.f
else if(q&&B.a.E(a.a,"http"))p=!b.ft("80")
else p=!(r===5&&B.a.E(a.a,"https"))||!b.ft("443")
if(p){o=r+1
return new A.bI(B.a.A(a.a,0,o)+B.a.O(b.a,c+1),r,s+o,b.d+o,b.e+o,b.f+o,b.r+o,a.w)}else return this.fU().cG(b)}n=b.e
c=b.f
if(n===c){s=b.r
if(c<s){r=a.f
o=r-c
return new A.bI(B.a.A(a.a,0,r)+B.a.O(b.a,c),a.b,a.c,a.d,a.e,c+o,s+o,a.w)}c=b.a
if(s<c.length){r=a.r
return new A.bI(B.a.A(a.a,0,r)+B.a.O(c,s),a.b,a.c,a.d,a.e,a.f,s+(r-s),a.w)}return a.kG()}s=b.a
if(B.a.a_(s,"/",n)){m=a.e
l=A.F5(this)
k=l>0?l:m
o=k-n
return new A.bI(B.a.A(a.a,0,k)+B.a.O(s,n),a.b,a.c,a.d,m,c+o,b.r+o,a.w)}j=a.e
i=a.f
if(j===i&&a.c>0){while(B.a.a_(s,"../",n))n+=3
o=j-n+1
return new A.bI(B.a.A(a.a,0,j)+"/"+B.a.O(s,n),a.b,a.c,a.d,j,c+o,b.r+o,a.w)}h=a.a
l=A.F5(this)
if(l>=0)g=l
else for(g=j;B.a.a_(h,"../",g);)g+=3
f=0
for(;;){e=n+3
if(!(e<=c&&B.a.a_(s,"../",n)))break;++f
n=e}for(r=h.length,d="";i>g;){--i
if(!(i>=0&&i<r))return A.h(h,i)
if(h.charCodeAt(i)===47){if(f===0){d="/"
break}--f
d="/"}}if(i===g&&a.b<=0&&!B.a.a_(h,"/",j)){n-=f*3
d=""}o=i-n+d.length
return new A.bI(B.a.A(h,0,i)+d+B.a.O(s,n),a.b,a.c,a.d,j,c+o,b.r+o,a.w)},
eT(){var s,r=this,q=r.b
if(q>=0){s=!(q===4&&B.a.E(r.a,"file"))
q=s}else q=!1
if(q)throw A.l(A.am("Cannot extract a file path from a "+r.gau()+" URI"))
q=r.f
s=r.a
if(q<s.length){if(q<r.r)throw A.l(A.am(u.y))
throw A.l(A.am(u.l))}if(r.c<r.d)A.W(A.am(u.j))
q=B.a.A(s,r.e,q)
return q},
gM(a){var s=this.x
return s==null?this.x=B.a.gM(this.a):s},
N(a,b){if(b==null)return!1
if(this===b)return!0
return t.jJ.b(b)&&this.a===b.n(0)},
fU(){var s=this,r=null,q=s.gau(),p=s.geV(),o=s.c>0?s.gby():r,n=s.geC()?s.gb5():r,m=s.a,l=s.f,k=B.a.A(m,s.e,l),j=s.r
l=l<j?s.gcB():r
return A.hw(q,p,o,n,k,l,j<m.length?s.gdl():r)},
n(a){return this.a},
$ij5:1}
A.jj.prototype={}
A.iz.prototype={
n(a){return"Promise was rejected with a value of `"+(this.a?"undefined":"null")+"`."},
$iaN:1}
A.Cn.prototype={
$1(a){var s,r,q,p
if(A.FA(a))return a
s=this.a
if(s.V(a))return s.h(0,a)
if(t.f.b(a)){r={}
s.j(0,a,r)
for(s=a.ga3(),s=s.gD(s);s.m();){q=s.gp()
r[q]=this.$1(a.h(0,q))}return r}else if(t.e7.b(a)){p=[]
s.j(0,a,p)
B.b.u(p,J.CQ(a,this,t.z))
return p}else return a},
$S:83}
A.Cs.prototype={
$1(a){return this.a.aP(this.b.i("0/?").a(a))},
$S:22}
A.Ct.prototype={
$1(a){if(a==null)return this.a.bu(new A.iz(a===undefined))
return this.a.bu(a)},
$S:22}
A.Z.prototype={
h(a,b){var s,r=this
if(!r.e7(b))return null
s=r.c.h(0,r.a.$1(r.$ti.i("Z.K").a(b)))
return s==null?null:s.b},
j(a,b,c){var s=this,r=s.$ti
r.i("Z.K").a(b)
r.i("Z.V").a(c)
if(!s.e7(b))return
s.c.j(0,s.a.$1(b),new A.T(b,c,r.i("T<Z.K,Z.V>")))},
u(a,b){this.$ti.i("B<Z.K,Z.V>").a(b).ah(0,new A.lR(this))},
G(a,b,c){return this.c.G(0,b,c)},
V(a){var s=this
if(!s.e7(a))return!1
return s.c.V(s.a.$1(s.$ti.i("Z.K").a(a)))},
gac(){var s=this.c,r=A.z(s).i("aG<1,2>"),q=this.$ti.i("T<Z.K,Z.V>")
return A.fm(new A.aG(s,r),r.F(q).i("1(o.E)").a(new A.lS(this)),r.i("o.E"),q)},
ah(a,b){this.c.ah(0,new A.lT(this,this.$ti.i("~(Z.K,Z.V)").a(b)))},
gK(a){return this.c.a===0},
gW(a){return this.c.a!==0},
ga3(){var s=this.c,r=A.z(s).i("dq<2>"),q=this.$ti.i("Z.K")
return A.fm(new A.dq(s,r),r.F(q).i("1(o.E)").a(new A.lU(this)),r.i("o.E"),q)},
gl(a){return this.c.a},
n(a){return A.mT(this)},
e7(a){return this.$ti.i("Z.K").b(a)},
$iB:1}
A.lR.prototype={
$2(a,b){var s=this.a,r=s.$ti
r.i("Z.K").a(a)
r.i("Z.V").a(b)
s.j(0,a,b)
return b},
$S(){return this.a.$ti.i("~(Z.K,Z.V)")}}
A.lS.prototype={
$1(a){var s=this.a.$ti,r=s.i("T<Z.C,T<Z.K,Z.V>>").a(a).b
return new A.T(r.a,r.b,s.i("T<Z.K,Z.V>"))},
$S(){return this.a.$ti.i("T<Z.K,Z.V>(T<Z.C,T<Z.K,Z.V>>)")}}
A.lT.prototype={
$2(a,b){var s=this.a.$ti
s.i("Z.C").a(a)
s.i("T<Z.K,Z.V>").a(b)
return this.b.$2(b.a,b.b)},
$S(){return this.a.$ti.i("~(Z.C,T<Z.K,Z.V>)")}}
A.lU.prototype={
$1(a){return this.a.$ti.i("T<Z.K,Z.V>").a(a).a},
$S(){return this.a.$ti.i("Z.K(T<Z.K,Z.V>)")}}
A.iJ.prototype={}
A.hS.prototype={
ca(a,b,c,d,e){var s=0,r=A.v(t.cD),q,p=this,o,n,m
var $async$ca=A.w(function(f,g){if(f===1)return A.r(g,r)
for(;;)switch(s){case 0:n=A.HG(a,b)
if(typeof d=="string")n.sjC(d)
else if(t.j.b(d)){o=t.L.a(J.bn(d,t.S))
n.f6()
n.y=A.DP(o)}else{o=A.ak('Invalid request body "'+A.b(d)+'".',null)
throw A.l(o)}m=A
s=3
return A.i(p.bq(n),$async$ca)
case 3:q=m.na(g)
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$ca,r)},
$iEa:1}
A.eY.prototype={
bx(){if(this.w)throw A.l(A.bm("Can't finalize a finalized Request."))
this.w=!0
return B.aV},
n(a){return this.a+" "+this.b.n(0)}}
A.lJ.prototype={
$2(a,b){return A.n(a).toLowerCase()===A.n(b).toLowerCase()},
$S:90}
A.lK.prototype={
$1(a){return B.a.gM(A.n(a).toLowerCase())},
$S:60}
A.lL.prototype={
f2(a,b,c,d,e,f,g){var s=this.b
if(s<100)throw A.l(A.ak("Invalid status code "+s+".",null))
else{s=this.d
if(s!=null&&s<0)throw A.l(A.ak("Invalid content length "+A.b(s)+".",null))}}}
A.n9.prototype={
b0(){return"RequestCredentials."+this.b}}
A.hT.prototype={
bq(a){return this.hR(a)},
hR(b6){var s=0,r=A.v(t.hL),q,p=2,o=[],n=[],m=this,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5
var $async$bq=A.w(function(b7,b8){if(b7===1){o.push(b8)
s=p}for(;;)switch(s){case 0:b2=v.G
b3=A.m(new b2.AbortController())
b4=m.c
B.b.t(b4,b3)
l=null
b6.hX()
a4=t.oU
a5=new A.d1(null,null,null,null,a4)
a6=a4.c.a(b6.y)
a5.fm().t(0,new A.dF(a6,a4.i("dF<1>")))
a5.f9()
s=3
return A.i(new A.e_(new A.eu(a5,a4.i("eu<1>"))).hw(),$async$bq)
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
f=A.x(a6,t.K)
e=b6.y.length
d=null
if(e!=null){d=e
J.aM(f,"content-length",d)}for(a8=b6.r,a8=new A.aG(a8,A.z(a8).i("aG<1,2>")).gD(0);a8.m();){a9=a8.d
a9.toString
c=a9
J.aM(f,c.a,c.b)}f=A.Cm(f)
f.toString
A.m(f)
a8=A.m(b3.signal)
s=8
return A.i(A.d9(A.m(b2.fetch(a7,{method:b6.a,headers:f,body:a5,credentials:"same-origin",redirect:"follow",signal:a8})),t.m),$async$bq)
case 8:b=b8
a=A.a3(A.m(b.headers).get("content-length"))
a0=a!=null?A.ei(a,null):null
if(a0==null&&a!=null){f=A.H2("Invalid content-length header ["+a+"].",a4)
throw A.l(f)}a1=A.x(a6,a6)
f=A.m(b.headers)
b2=new A.lM(a1)
if(typeof b2=="function")A.W(A.ak("Attempting to rewrap a JS function.",null))
b0=function(b9,c0){return function(c1,c2,c3){return b9(c0,c1,c2,c3,arguments.length)}}(A.JJ,b2)
b0[$.k8()]=b2
f.forEach(b0)
f=l
f=f==null?null:J.GL(f)
f=A.JF(a4,b,f)
a4=A.J(b.status)
b2=a1
a5=a0
A.j7(A.n(b.url))
a6=A.n(b.statusText)
f=new A.iX(A.LH(f),b6,a4,a6,a5,b2,!1,!0)
f.f2(a4,a5,b2,!1,!0,a6,b6)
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
a3=A.b3(b5)
f=l
if(f!=null)f.a=null
A.FD(a2,a3,b6.b)
n.push(7)
s=6
break
case 4:n=[2]
case 6:p=2
B.b.T(b4,b3)
s=n.pop()
break
case 7:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$bq,r)}}
A.lM.prototype={
$3(a,b,c){A.n(a)
this.a.j(0,A.n(b).toLowerCase(),a)},
$2(a,b){return this.$3(a,b,null)},
$S:96}
A.AX.prototype={
$1(a){return A.eM(this.a,this.b,t.o1.a(a),this.c)},
$S:97}
A.Bq.prototype={
$0(){var s=this.a,r=s.a,q=null
if(r!=null){q=r
s.a=null
q.jL()}},
$S:0}
A.Br.prototype={
$0(){var s=0,r=A.v(t.H),q=1,p=[],o=this,n,m,l,k,j
var $async$$0=A.w(function(a,b){if(a===1){p.push(b)
s=q}for(;;)switch(s){case 0:k=o.b
if(k!=null)k.$0()
q=3
o.a.c=!0
s=6
return A.i(A.d9(A.m(o.c.cancel()),t.X),$async$$0)
case 6:q=1
s=5
break
case 3:q=2
j=p.pop()
n=A.ae(j)
m=A.b3(j)
if(!o.a.b)A.FD(n,m,o.d)
s=5
break
case 2:s=1
break
case 5:return A.t(null,r)
case 1:return A.r(p.at(-1),r)}})
return A.u($async$$0,r)},
$S:1}
A.e_.prototype={
hw(){var s=new A.Y($.V,t.jz),r=new A.aH(s,t.iq),q=new A.jf(new A.lQ(r),new Uint8Array(1024))
this.bA(t.nw.a(q.gjv(q)),!0,q.gjI(),r.gha())
return s}}
A.lQ.prototype={
$1(a){return this.a.aP(new Uint8Array(A.B2(t.L.a(a))))},
$S:174}
A.df.prototype={
n(a){var s=this.b.n(0)
return"ClientException: "+this.a+", uri="+s},
$iaN:1}
A.iI.prototype={
geq(){var s,r,q=this
if(q.gbc()==null||!q.gbc().c.a.V("charset"))return q.x
s=q.gbc().c.a.h(0,"charset")
s.toString
r=A.Ef(s)
return r==null?A.W(A.aD('Unsupported encoding "'+s+'".',null,null)):r},
sjC(a){var s,r,q=this,p=t.L.a(q.geq().de(a))
q.f6()
q.y=A.DP(p)
s=q.gbc()
if(s==null){p=t.N
q.sbc(A.mV("text","plain",A.e(["charset",q.geq().gbk()],p,p)))}else{p=q.gbc()
if(p!=null){r=p.a
if(r!=="text"){p=r+"/"+p.b
p=p==="application/xml"||p==="application/xml-external-parsed-entity"||p==="application/xml-dtd"||B.a.aE(p,"+xml")}else p=!0}else p=!1
if(p&&!s.c.a.V("charset")){p=t.N
q.sbc(s.jE(A.e(["charset",q.geq().gbk()],p,p)))}}},
gbc(){var s=this.r.h(0,"content-type")
if(s==null)return null
return A.Es(s)},
sbc(a){this.r.j(0,"content-type",a.n(0))},
f6(){if(!this.w)return
throw A.l(A.bm("Can't modify a finalized Request."))}}
A.iK.prototype={}
A.fE.prototype={}
A.iX.prototype={}
A.f0.prototype={}
A.ed.prototype={
jE(a){var s,r
t.lG.a(a)
s=t.N
r=A.Ho(this.c,s,s)
r.u(0,a)
return A.mV(this.a,this.b,r)},
n(a){var s=new A.aw(""),r=this.a
s.a=r
r+="/"
s.a=r
s.a=r+this.b
r=this.c
r.a.ah(0,r.$ti.i("~(1,2)").a(new A.mY(s)))
r=s.a
return r.charCodeAt(0)==0?r:r}}
A.mW.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this.a,i=new A.nk(null,j),h=$.GI()
i.dK(h)
s=$.GH()
i.cm(s)
r=i.geF().h(0,0)
r.toString
i.cm("/")
i.cm(s)
q=i.geF().h(0,0)
q.toString
i.dK(h)
p=t.N
o=A.x(p,p)
for(;;){p=i.d=B.a.bC(";",j,i.c)
n=i.e=i.c
m=p!=null
p=m?i.e=i.c=p.gI():n
if(!m)break
p=i.d=h.bC(0,j,p)
i.e=i.c
if(p!=null)i.e=i.c=p.gI()
i.cm(s)
if(i.c!==i.e)i.d=null
p=i.d.h(0,0)
p.toString
i.cm("=")
n=i.d=s.bC(0,j,i.c)
l=i.e=i.c
m=n!=null
if(m){n=i.e=i.c=n.gI()
l=n}else n=l
if(m){if(n!==l)i.d=null
n=i.d.h(0,0)
n.toString
k=n}else k=A.La(i)
n=i.d=h.bC(0,j,i.c)
i.e=i.c
if(n!=null)i.e=i.c=n.gI()
o.j(0,p,k)}i.jW()
return A.mV(r,q,o)},
$S:87}
A.mY.prototype={
$2(a,b){var s,r,q
A.n(a)
A.n(b)
s=this.a
s.a+="; "+a+"="
r=$.GF()
r=r.b.test(b)
q=s.a
if(r){s.a=q+'"'
r=A.DN(b,$.GA(),t.jt.a(t.po.a(new A.mX())),null)
s.a=(s.a+=r)+'"'}else s.a=q+b},
$S:113}
A.mX.prototype={
$1(a){return"\\"+A.b(a.h(0,0))},
$S:17}
A.C3.prototype={
$1(a){var s=a.h(0,1)
s.toString
return s},
$S:17}
A.f3.prototype={
em(){this.a$.e$.bx()
this.ib()},
kH(a,b,c){t.l.a(c)
A.m(v.G.console).error("Error while building "+A.bK(a.gS()).n(0)+":\n"+A.b(b)+"\n\n"+c.n(0))}}
A.jg.prototype={}
A.bC.prototype={
b2(){},
skv(a){this.a=t.n2.a(a)},
$ifx:1}
A.i4.prototype={
gaF(){var s=this.d
s===$&&A.ch()
return s},
e1(a){var s,r,q=this,p=B.c2.h(0,a)
if(p==null){s=q.a
if(s==null)s=null
else s=s.gaF() instanceof $.CM()
s=s===!0}else s=!1
if(s){s=q.a
s=s==null?null:s.gaF()
if(s==null)s=A.m(s)
p=A.a3(s.namespaceURI)}s=q.a
r=s==null?null:s.dB(new A.m2(a))
if(r!=null){q.d!==$&&A.hF()
q.d=r
s=A.iy(A.m(r.childNodes))
s=A.S(s,s.$ti.i("o.E"))
q.d$=s
return}s=q.iI(a,p)
q.d!==$&&A.hF()
q.d=s},
iI(a,b){if(b!=null&&b!=="http://www.w3.org/1999/xhtml")return A.m(A.m(v.G.document).createElementNS(b,a))
return A.m(A.m(v.G.document).createElement(a))},
kN(a,b,a0,a1,a2){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=this,c=t.lG
c.a(a0)
c.a(a1)
t.oq.a(a2)
c=t.N
s=A.c5(c)
r=0
for(;;){q=d.d
q===$&&A.ch()
if(!(r<A.J(A.m(q.attributes).length)))break
s.t(0,A.n(A.L(A.m(q.attributes).item(r)).name));++r}A.lH(q,"id",a)
A.lH(q,"class",b==null||b.length===0?null:b)
if(a0==null||a0.a===0)p=null
else{p=A.z(a0).i("aG<1,2>")
p=A.fm(new A.aG(a0,p),p.i("a(o.E)").a(new A.m3()),p.i("o.E"),c).B(0,"; ")}A.lH(q,"style",p)
p=a1==null
if(!p&&a1.a!==0)for(o=new A.aG(a1,A.z(a1).i("aG<1,2>")).gD(0);o.m();){n=o.d
m=n.a
l=n.b
if(m==="value"){n=q instanceof $.Gy()
if(n){if(A.n(q.value)!==l)q.value=l
continue}n=q instanceof $.CN()
if(n){if(A.n(q.value)!==l)q.value=l
continue}}else if(m==="checked"){n=q instanceof $.CN()
if(n){k=A.n(q.type)
if("checkbox"===k||"radio"===k){j=l==="true"
if(A.ac(q.checked)!==j){q.checked=j
if(!j&&A.ac(q.hasAttribute("checked")))q.removeAttribute("checked")}continue}}}else if(m==="indeterminate"){n=q instanceof $.CN()
if(n)if(A.n(q.type)==="checkbox"){i=l==="true"
if(A.ac(q.indeterminate)!==i){q.indeterminate=i
if(!i&&A.ac(q.hasAttribute("indeterminate")))q.removeAttribute("indeterminate")}continue}}else{if(m==="open")n=l==="true"||l==="false"
else n=!1
if(n){h=l==="true"
n=q instanceof $.DW()
if(n){if(A.ac(q.open)!==h)if(h)q.open=!0
else q.close()
continue}n=q instanceof $.DV()
if(n){if(A.ac(q.open)!==h)q.open=h
continue}}}A.lH(q,m,l)}o=A.Hq(["id","class","style"],t.X)
p=p?null:new A.ba(a1,A.z(a1).i("ba<1>"))
if(p!=null)o.u(0,p)
g=s.jR(o)
if(g.q(0,"open")){s=q instanceof $.DW()
if(!s)s=q instanceof $.DV()
else s=!0}else s=!1
if(s)g.T(0,"open")
for(s=g.gD(g);s.m();)q.removeAttribute(s.gp())
if(a2!=null&&a2.a!==0){f=d.e
if(f==null)f=d.e=A.x(c,t.lL)
c=A.z(f).i("ba<1>")
e=A.D3(new A.ba(f,c),c.i("o.E"))
a2.ah(0,new A.m4(d,e,f))
for(c=A.IZ(e,e.r,A.z(e).c),s=c.$ti.c;c.m();){q=c.d
q=f.T(0,q==null?s.a(q):q)
if(q!=null){p=q.c
if(p!=null)p.bf()
q.c=null}}}else d.f8()},
b2(){this.f8()
this.hZ()},
f8(){var s,r,q,p=this.e
if(p!=null){for(s=new A.bS(p,p.r,p.e,A.z(p).i("bS<2>"));s.m();){r=s.d
q=r.c
if(q!=null)q.bf()
r.c=null}this.e=null}},
ce(a,b){this.h4(a,b)},
T(a,b){this.eP(b)},
$iEC:1}
A.m2.prototype={
$1(a){var s=a instanceof $.CM()
return s&&A.n(a.tagName).toLowerCase()===this.a},
$S:18}
A.m3.prototype={
$1(a){t.gc.a(a)
return a.a+": "+a.b},
$S:44}
A.m4.prototype={
$2(a,b){var s,r,q
A.n(a)
t.v.a(b)
this.b.T(0,a)
s=this.c
r=s.h(0,a)
if(r!=null)r.sjZ(b)
else{q=this.a.d
q===$&&A.ch()
s.j(0,a,A.Hf(q,a,b))}},
$S:158}
A.i6.prototype={
gaF(){var s=this.d
s===$&&A.ch()
return s},
e1(a){var s=this,r=s.a,q=r==null?null:r.dB(new A.m5())
if(q!=null){s.d!==$&&A.hF()
s.d=q
if(A.a3(q.textContent)!==a)q.textContent=a
return}r=A.m(new v.G.Text(a))
s.d!==$&&A.hF()
s.d=r},
ce(a,b){throw A.l(A.am("Text nodes cannot have children attached to them."))},
T(a,b){throw A.l(A.am(u.x))},
dB(a){t.bD.a(a)
return null},
bx(){},
$iEE:1}
A.m5.prototype={
$1(a){var s=a instanceof $.Gz()
return s},
$S:18}
A.bQ.prototype={
gcr(){var s,r
for(s=this.w$;s!=null;s=s.c){r=s instanceof A.bQ?s.gcr():s.gaF()
if(r!=null||s===this.x$)return r}return null},
gdu(){var s,r
for(s=this.x$;s!=null;s=s.b){r=s instanceof A.bQ?s.gdu():s.gaF()
if(r!=null||s===this.w$)return r}return null},
ce(a,b){var s=this.gcr()
this.h5(a,b,s==null?null:A.L(s.previousSibling))},
kj(a,b,c){var s,r,q,p,o=this.gcr()
if(o==null)return
s=A.L(o.previousSibling)
if((s==null?c==null:s===c)&&A.L(o.parentNode)===b)return
r=this.gdu()
q=c==null?A.L(A.m(b.childNodes).item(0)):A.L(c.nextSibling)
for(;r!=null;q=r,r=p){p=r!==o?A.L(r.previousSibling):null
A.m(b.insertBefore(r,q))}},
kF(a){var s,r,q,p,o=this,n=o.gcr()
if(n==null)return
s=o.gdu()
for(r=o.d,q=null;s!=null;q=s,s=p){p=s!==n?A.L(s.previousSibling):null
A.m(r.insertBefore(s,q))}o.e=!1},
T(a,b){this.eP(b)},
bx(){this.e=!0},
$iED:1,
gaF(){return this.d}}
A.iL.prototype={
gaF(){return this.d},
ce(a,b){this.h4(a,b)},
T(a,b){this.eP(b)}}
A.ct.prototype={
gej(){var s=this
if(s instanceof A.bQ&&s.e)return t.mV.a(s.a).gej()
return s.gaF()},
dJ(a){var s,r=this
if(a instanceof A.bQ){s=a.gdu()
if(s!=null)return s
else return r.dJ(a.b)}if(a!=null)return a.gaF()
if(r instanceof A.bQ&&r.e)return t.mV.a(r.a).dJ(r.b)
return null},
h5(a,b,c){var s,r,q,p,o,n,m,l=this
a.skv(l)
s=l.gej()
l.iW(a,b)
p=l.dJ(b)
r=p==null?c:p
o=a instanceof A.bQ
if(o&&a.e){a.kj(l,s,r)
return}try{q=a.gaF()
n=A.L(q.previousSibling)
m=r
if(n==null?m==null:n===m){n=A.L(q.parentNode)
m=s
m=n==null?m==null:n===m
n=m}else n=!1
if(n)return
if(r==null)A.m(s.insertBefore(q,A.L(A.m(s.childNodes).item(0))))
else A.m(s.insertBefore(q,A.L(r.nextSibling)))
if(o)a.gcr()}finally{a.bx()}},
h4(a,b){return this.h5(a,b,null)},
eP(a){if(a instanceof A.bQ&&a.e)a.kF(this)
else A.m(this.gej().removeChild(a.gaF()))
this.fX(a)
a.a=null},
iW(a,b){var s,r,q=this
if(a.b==b)s=(b==null?q.w$:b.c)===a
else s=!1
if(s)return
q.fX(a)
s=b==null
r=s?q.w$:b.c
a.b=b
a.c=r
if(s)q.w$=a
else b.c=a
if(r==null)q.x$=a
else r.b=a},
fX(a){var s=this,r=a.b,q=a.c
if(r!=null)r.c=q
else if(s.w$===a)s.w$=q
if(q!=null)q.b=r
else if(s.x$===a)s.x$=r
a.c=a.b=null}}
A.cp.prototype={
dB(a){var s,r,q,p
t.bD.a(a)
s=this.d$
r=s.length
if(r!==0)for(q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
if(a.$1(p)){B.b.T(this.d$,p)
return p}}return null},
bx(){var s,r,q,p
for(s=this.d$,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
A.m(A.L(p.parentNode).removeChild(p))}B.b.a8(this.d$)}}
A.i8.prototype={
ii(a,b,c){var s=t.gX
this.c=A.EX(a,this.a,s.i("~(1)?").a(new A.mb(this)),!1,s.c)},
sjZ(a){this.b=t.v.a(a)}}
A.mb.prototype={
$1(a){this.a.b.$1(a)},
$S:5}
A.jp.prototype={}
A.jq.prototype={}
A.jr.prototype={}
A.js.prototype={}
A.jN.prototype={}
A.jO.prototype={}
A.iH.prototype={
bK(a){var s,r,q,p,o=A.c([],t.i)
for(s=A.Kq(this.c,A.Kp(a)),r=s.$ti,s=new A.dN(s.a(),r.i("dN<1>")),q=t.mf,r=r.c;s.m();){p=s.b
if(p==null)p=r.a(p)
o.push(new A.he(p,new A.bw(p,q)))}return new A.dp(o,null)}}
A.he.prototype={
bv(){var s=($.b9+1)%16777215
$.b9=s
return new A.jM(null,!1,!1,s,this,B.K)}}
A.jM.prototype={
gS(){return t.pj.a(A.P.prototype.gS.call(this))},
b8(a){this.i6(t.pj.a(a))},
bM(){var s,r=this.CW.e$
r.toString
s=new A.jt(t.pj.a(A.P.prototype.gS.call(this)).b)
s.a=r
return s},
b9(a){}}
A.jt.prototype={
ce(a,b){throw A.l(A.am("Raw nodes cannot have children attached to them."))},
T(a,b){throw A.l(A.am(u.x))},
bx(){},
dB(a){t.bD.a(a)
return null},
gaF(){return this.d}}
A.op.prototype={}
A.jh.prototype={
n(a){return"Color("+this.a+")"}}
A.jX.prototype={}
A.o6.prototype={}
A.hp.prototype={
N(a,b){var s,r,q,p=this
if(b==null)return!1
s=!0
if(p!==b){r=p.b
if(r===0)q=b instanceof A.hp&&b.b===0
else q=!1
if(!q)s=b instanceof A.hp&&A.bK(p)===A.bK(b)&&p.a===b.a&&r===b.b}return s},
gM(a){var s=this.b
return s===0?0:A.cv(this.a,s,B.o,B.o)}}
A.vz.prototype={}
A.Ab.prototype={}
A.iZ.prototype={}
A.j_.prototype={}
A.jT.prototype={
gkD(){var s=t.N,r=A.x(s,s)
s=A.JT(A.e(["",A.Et(2)+"em"],s,s),"padding")
r.u(0,s)
r.j(0,"color","yellow")
s=A.Et(1)
r.j(0,"font-size",s+"rem")
r.j(0,"background-color","red")
return r}}
A.B3.prototype={
$2(a,b){var s
A.n(a)
A.n(b)
s=a.length!==0?"-"+a:""
return new A.T(this.a+s,b,t.gc)},
$S:82}
A.jU.prototype={}
A.hM.prototype={}
A.jc.prototype={}
A.fA.prototype={
b0(){return"SchedulerPhase."+this.b}}
A.iN.prototype={
hO(a){var s=t.M
A.CE(s.a(new A.nc(this,s.a(a))))},
em(){this.fo()},
fo(){var s,r=this.c$,q=A.S(r,t.M)
B.b.a8(r)
for(r=q.length,s=0;s<q.length;q.length===r||(0,A.p)(q),++s)q[s].$0()}}
A.nc.prototype={
$0(){var s=this.a,r=t.M.a(this.b)
s.b$=B.cW
r.$0()
s.b$=B.cX
s.fo()
s.b$=B.aK
return null},
$S:0}
A.hU.prototype={
hP(a){var s=this
if(a.ax){s.e=!0
return}B.b.t(s.a,a)
a.ax=!0
if(!s.b){s.b=!0
a.r.hO(s.gkz())}},
dw(a){return this.ke(t.mY.a(a))},
ke(a){var s=0,r=A.v(t.H),q=1,p=[],o=[],n
var $async$dw=A.w(function(b,c){if(b===1){p.push(c)
s=q}for(;;)switch(s){case 0:q=2
n=a.$0()
s=n instanceof A.Y?5:6
break
case 5:s=7
return A.i(n,$async$dw)
case 7:case 6:o.push(4)
s=3
break
case 2:o=[1]
case 3:q=1
s=o.pop()
break
case 4:return A.t(null,r)
case 1:return A.r(p.at(-1),r)}})
return A.u($async$dw,r)},
eM(a,b){return this.kB(a,t.M.a(b))},
kB(a,b){var s=0,r=A.v(t.H),q=this
var $async$eM=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:q.c=!0
a.cQ(null,new A.cS(null,0))
a.aD()
t.M.a(new A.lN(q,b)).$0()
return A.t(null,r)}})
return A.u($async$eM,r)},
kA(){var s,r,q,p,o,n,m,l,k,j,i,h=this
try{n=h.a
B.b.aL(n,A.DC())
h.e=!1
s=n.length
r=0
for(;;){m=r
l=s
if(typeof m!=="number")return m.hN()
if(typeof l!=="number")return A.hC(l)
if(!(m<l))break
q=B.b.h(n,r)
try{q.cD()
q.toString}catch(k){p=A.ae(k)
n=A.b(p)
A.Lw("Error on rebuilding component: "+n)
throw k}m=r
if(typeof m!=="number")return m.cK()
r=m+1
m=s
l=n.length
if(typeof m!=="number")return m.hN()
if(!(m<l)){m=h.e
m.toString}else m=!0
if(m){B.b.aL(n,A.DC())
m=h.e=!1
j=n.length
s=j
for(;;){l=r
if(typeof l!=="number")return l.aK()
if(l>0){l=r
if(typeof l!=="number")return l.c_();--l
if(l>>>0!==l||l>=j)return A.h(n,l)
l=n[l].at}else l=m
if(!l)break
l=r
if(typeof l!=="number")return l.c_()
r=l-1}}}}finally{for(n=h.a,m=n.length,i=0;i<m;++i){o=n[i]
o.ax=!1}B.b.a8(n)
h.e=null
h.dw(h.d.gjj())
h.b=!1}}}
A.lN.prototype={
$0(){this.a.c=!1
this.b.$0()},
$S:0}
A.eZ.prototype={
cw(a,b){this.cQ(a,b)},
aD(){this.cD()
this.dN()},
bY(a){return!0},
bR(){var s,r,q,p,o,n,m=this,l=null,k=null
try{k=m.h8()}catch(q){s=A.ae(q)
r=A.b3(q)
k=new A.di("div",l,B.b6,l,l,A.c([new A.ep("Error on building component: "+A.b(s),l)],t.i),l)
m.r.kH(m,s,r)}finally{m.at=!1}p=m.cy
o=k
n=m.c
n.toString
m.cy=m.cI(p,o,n)},
bp(a){var s
t.p9.a(a)
s=this.cy
if(s!=null)a.$1(s)}}
A.di.prototype={
bv(){var s=A.ia(t.R),r=($.b9+1)%16777215
$.b9=r
return new A.i3(null,!1,!1,s,r,this,B.K)}}
A.i3.prototype={
gS(){return t.x.a(A.P.prototype.gS.call(this))},
ek(){var s=t.x.a(A.P.prototype.gS.call(this))
return s.w},
b8(a){this.ia(t.x.a(a))},
cN(a){var s=this,r=t.x
r.a(a)
r.a(A.P.prototype.gS.call(s))
return r.a(A.P.prototype.gS.call(s)).d!=a.d||r.a(A.P.prototype.gS.call(s)).e!=a.e||r.a(A.P.prototype.gS.call(s)).f!=a.f||r.a(A.P.prototype.gS.call(s)).r!=a.r},
bM(){var s,r,q=this.CW.e$
q.toString
s=t.x.a(A.P.prototype.gS.call(this))
r=new A.i4(A.c([],t.W),null,null)
r.a=q
r.e1(s.b)
this.b9(r)
return r},
b9(a){var s,r,q,p,o=this
t.bY.a(a)
o.dj=null
s=t.x
s.a(A.P.prototype.gS.call(o))
r=s.a(A.P.prototype.gS.call(o))
q=s.a(A.P.prototype.gS.call(o)).e
p=q==null?null:q.gkD()
q=s.a(A.P.prototype.gS.call(o))
s=s.a(A.P.prototype.gS.call(o))
o.k8(a)
a.kN(null,r.d,p,q.f,s.r)}}
A.i5.prototype={
ee(){this.i_()
this.ry=null},
k8(a){return B.bE}}
A.ep.prototype={
bv(){var s=($.b9+1)%16777215
$.b9=s
return new A.j2(null,!1,!1,s,this,B.K)}}
A.j2.prototype={
gS(){return t.oI.a(A.P.prototype.gS.call(this))},
cN(a){var s=t.oI
s.a(a)
return s.a(A.P.prototype.gS.call(this)).b!==a.b},
bM(){var s,r,q=this.CW.e$
q.toString
s=t.oI.a(A.P.prototype.gS.call(this))
r=new A.i6()
r.a=q
r.e1(s.b)
return r},
b9(a){var s,r
t.e8.a(a)
s=t.oI.a(A.P.prototype.gS.call(this)).b
r=a.d
r===$&&A.ch()
if(A.a3(r.textContent)!==s)r.textContent=s}}
A.dp.prototype={
bv(){var s=A.ia(t.R),r=($.b9+1)%16777215
$.b9=r
return new A.jz(null,!1,!1,s,r,this,B.K)}}
A.jz.prototype={
ek(){var s=this.f
s.toString
return t.gF.a(s).b},
bM(){var s,r,q=this.CW.e$
q.toString
s=t.W
r=new A.bQ(A.m(A.m(v.G.document).createDocumentFragment()),A.c([],s),null,null)
r.a=q
q=t.fh.b(q)?q.d$:A.c([],s)
r.d$=q
return r},
b9(a){t.mj.a(a)}}
A.hZ.prototype={
ei(a){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$ei=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:n=q.a$
m=n==null?null:n.w
if(m==null)m=new A.hU(A.c([],t.il),new A.jE(A.ia(t.R)))
n=A.m(v.G.document)
p=q.c
p===$&&A.ch()
p=A.L(n.querySelector(p))
p.toString
n=new A.iL(p,A.c([],t.W),null,null)
p=A.S(A.iy(A.m(p.childNodes)),t.m)
n.d$=p
o=A.Je(new A.hg(a,n,null))
o.r=q
o.w=m
q.a$=o
m.eM(o,q.gjM())
return A.t(null,r)}})
return A.u($async$ei,r)}}
A.hg.prototype={
bv(){var s=A.ia(t.R),r=($.b9+1)%16777215
$.b9=r
return new A.hh(null,!1,!1,s,r,this,B.K)}}
A.hh.prototype={
ek(){var s=this.f
s.toString
return A.c([t.cf.a(s).b],t.i)},
bM(){var s=this.f
s.toString
return t.cf.a(s).c},
b9(a){}}
A.ab.prototype={}
A.ez.prototype={
b0(){return"_ElementLifecycle."+this.b}}
A.P.prototype={
N(a,b){if(b==null)return!1
return this===b},
gM(a){return this.d},
gS(){var s=this.f
s.toString
return s},
cI(a,b,c){var s,r,q,p=this
if(b==null){if(a!=null)p.hb(a)
return null}if(a!=null)if(a.f===b){s=a.c.N(0,c)
if(!s)p.hx(a,c)
p.w.toString
r=a}else{s=A.lZ(a.gS(),b)
if(s){s=a.c.N(0,c)
if(!s)p.hx(a,c)
q=a.gS()
a.b8(b)
p.w.toString
a.cl(q)
r=a}else{p.hb(a)
r=p.hg(b,c)}}else r=p.hg(b,c)
return r},
kO(a4,a5,a6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2=this,a3=null
t.jB.a(a4)
t.kT.a(a5)
s=new A.m7(t.an.a(a6))
r=new A.m8()
q=J.ad(a4)
if(q.gl(a4)<=1&&a5.length<=1){p=a2.cI(s.$1(A.X(a4,t.R)),A.X(a5,t.aI),new A.cS(a3,0))
q=A.c([],t.il)
if(p!=null)q.push(p)
return q}o=a5.length-1
n=q.gl(a4)-1
m=q.gl(a4)
l=a5.length
k=m===l?a4:A.bb(l,a3,!0,t.c_)
m=J.b2(k)
j=a3
i=0
h=0
for(;;){if(!(h<=n&&i<=o))break
g=s.$1(q.h(a4,h))
if(!(i<a5.length))return A.h(a5,i)
f=a5[i]
if(g==null||!A.lZ(g.gS(),f))break
l=a2.cI(g,f,r.$2(i,j))
l.toString
m.j(k,i,l);++i;++h
j=l}for(;;){l=h<=n
if(!(l&&i<=o))break
g=s.$1(q.h(a4,n))
if(!(o>=0&&o<a5.length))return A.h(a5,o)
f=a5[o]
if(g==null||!A.lZ(g.gS(),f))break;--n;--o}e=a3
if(i<=o&&l){l=t.er
d=A.x(l,t.aI)
for(c=i;c<=o;){if(!(c<a5.length))return A.h(a5,c)
f=a5[c]
b=f.a
if(b!=null)d.j(0,b,f);++c}if(d.a!==0){e=A.x(l,t.R)
for(a=h;a<=n;){g=s.$1(q.h(a4,a))
if(g!=null){b=g.gS().a
if(b!=null){f=d.h(0,b)
if(f!=null&&A.lZ(g.gS(),f))e.j(0,b,g)}}++a}}}for(l=e==null,a0=!l;h<=n;){g=s.$1(q.h(a4,h))
if(g!=null){b=g.gS().a
if(b==null||!a0||!e.V(b)){g.a=null
g.c.a=null
a1=a2.w.d
if(g.x===B.V){g.dc()
g.cj()
g.bp(A.DD())}a1.a.t(0,g)}}++h}for(;i<=o;j=a0){if(!(i<a5.length))return A.h(a5,i)
f=a5[i]
b=f.a
if(b!=null)g=l?a3:e.h(0,b)
else g=a3
a0=a2.cI(g,f,r.$2(i,j))
a0.toString
m.j(k,i,a0);++i}o=a5.length-1
n=q.gl(a4)-1
for(;;){if(!(h<=n&&i<=o))break
g=q.h(a4,h)
if(!(i<a5.length))return A.h(a5,i)
l=a2.cI(g,a5[i],r.$2(i,j))
l.toString
m.j(k,i,l);++i;++h
j=l}return m.cg(k,t.R)},
cw(a,b){var s,r,q=this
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
q.r=s}q.gS()
q.ee()
q.jl()
q.jz()},
aD(){},
b8(a){if(this.bY(a))this.at=!0
this.f=a},
cl(a){if(this.at)this.cD()},
hx(a,b){new A.m9(b).$1(a)},
dG(a){this.c=a
if(t.fX.b(this))a.a=this},
hg(a,b){var s=a.bv()
s.cw(this,b)
s.aD()
return s},
hb(a){var s
a.a=null
a.c.a=null
s=this.w.d
if(a.x===B.V){a.dc()
a.cj()
a.bp(A.DD())}s.a.t(0,a)},
cj(){var s,r,q=this,p=q.Q
if(p!=null&&p.a!==0)for(s=A.z(p),p=new A.cL(p,p.dZ(),s.i("cL<1>")),s=s.c;p.m();){r=p.d;(r==null?s.a(r):r).kY(q)}q.z=null
q.x=B.eG},
cH(){var s=this
s.gS()
s.Q=s.f=s.CW=null
s.x=B.eH},
ee(){var s=this.a
this.z=s==null?null:s.z},
jl(){var s=this.a
this.y=s==null?null:s.y},
jz(){var s=this.a
this.b=s==null?null:s.b},
kh(){var s=this
if(s.x!==B.V)return
if(s.at)return
s.at=!0
s.w.hP(s)},
cD(){var s=this
if(s.x!==B.V||!s.at)return
s.w.toString
s.bR()
s.dd()},
dd(){var s,r,q=this.Q
if(q!=null&&q.a!==0)for(s=A.z(q),q=new A.cL(q,q.dZ(),s.i("cL<1>")),s=s.c;q.m();){r=q.d;(r==null?s.a(r):r).kZ(this)}},
dc(){this.bp(new A.m6())},
$ib6:1}
A.m7.prototype={
$1(a){return a!=null&&this.a.q(0,a)?null:a},
$S:172}
A.m8.prototype={
$2(a,b){return new A.cS(b,a)},
$S:171}
A.m9.prototype={
$1(a){var s
a.dG(this.a)
if(!t.fX.b(a)){s={}
s.a=null
a.bp(new A.ma(s,this))}},
$S:15}
A.ma.prototype={
$1(a){this.a.a=a
this.b.$1(a)},
$S:15}
A.m6.prototype={
$1(a){a.dc()},
$S:15}
A.cS.prototype={
N(a,b){if(b==null)return!1
if(J.CP(b)!==A.bK(this))return!1
return b instanceof A.cS&&this.c===b.c&&J.j(this.b,b.b)},
gM(a){return A.cv(this.c,this.b,B.o,B.o)}}
A.jE.prototype={
fY(a){a.bp(new A.yv(this))
a.cH()},
jk(){var s,r,q=this.a,p=A.S(q,A.z(q).c)
B.b.aL(p,A.DC())
q.a8(0)
for(q=A.F(p).i("cz<1>"),s=new A.cz(p,q),s=new A.R(s,s.gl(0),q.i("R<Q.E>")),q=q.i("Q.E");s.m();){r=s.d
this.fY(r==null?q.a(r):r)}}}
A.yv.prototype={
$1(a){this.a.fY(a)},
$S:15}
A.e8.prototype={}
A.iq.prototype={}
A.bw.prototype={
N(a,b){if(b==null)return!1
return J.CP(b)===A.bK(this)&&this.$ti.b(b)&&b.a===this.a},
gM(a){return A.Eu([A.bK(this),this.a])},
n(a){var s=this.$ti,r=s.c,q=this.a,p=A.bi(r)===B.d8?"<'"+A.b(q)+"'>":"<"+A.b(q)+">"
if(A.bK(this)===A.bi(s))return"["+p+"]"
return"["+A.bi(r).n(0)+" "+p+"]"}}
A.fi.prototype={
cw(a,b){this.cQ(a,b)},
aD(){this.cD()
this.dN()},
bY(a){return!1},
bR(){this.at=!1},
bp(a){t.p9.a(a)}}
A.fo.prototype={
cw(a,b){this.cQ(a,b)},
aD(){this.cD()
this.dN()},
bY(a){return!0},
bR(){var s,r,q,p=this
p.at=!1
s=p.ek()
r=p.cy
if(r==null)r=A.c([],t.il)
q=p.db
p.cy=p.kO(r,s,q)
q.a8(0)},
bp(a){var s,r,q,p
t.p9.a(a)
s=this.cy
if(s!=null)for(r=J.a0(s),q=this.db;r.m();){p=r.gp()
if(!q.q(0,p))a.$1(p)}}}
A.ee.prototype={
aD(){var s=this
if(s.e$==null)s.e$=s.bM()
s.i9()},
dd(){var s,r=this
r.f_()
if(!r.r$)r.bJ()
if(r.f$){r.f$=!1
s=r.e$
s.toString
r.b9(s)}},
b8(a){if(this.cN(a))this.f$=!0
this.dQ(a)},
cl(a){var s,r=this
r.dO(a)
if(r.f$){r.f$=!1
if(!r.r$)r.bJ()
s=r.e$
s.toString
r.b9(s)}},
dG(a){this.f0(a)
this.w.toString
this.bJ()},
cH(){var s=this.e$
if(s!=null)s.b2()
this.dP()}}
A.eb.prototype={
aD(){var s=this
if(s.e$==null)s.e$=s.bM()
s.i5()},
dd(){var s,r=this
r.f_()
if(!r.r$)r.bJ()
if(r.f$){r.f$=!1
s=r.e$
s.toString
r.b9(s)}},
b8(a){if(this.cN(a))this.f$=!0
this.dQ(a)},
cl(a){var s,r=this
r.dO(a)
if(r.f$){r.f$=!1
if(!r.r$)r.bJ()
s=r.e$
s.toString
r.b9(s)}},
dG(a){this.f0(a)
this.w.toString
this.bJ()},
cH(){var s=this.e$
if(s!=null)s.b2()
this.dP()}}
A.bv.prototype={
cN(a){return!0},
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
dc(){var s=this.e$,r=s.a
if(r!=null)r.T(0,s)
this.r$=!1}}
A.cE.prototype={
bv(){var s=this.da(),r=($.b9+1)%16777215
$.b9=r
r=new A.iU(s,r,this,B.K)
s.c=r
s.sfg(this)
return r}}
A.bd.prototype={
cs(){},
eo(a){A.z(this).i("bd.T").a(a)},
ag(a){t.M.a(a).$0()
this.c.kh()},
b2(){},
sfg(a){this.a=A.z(this).i("bd.T?").a(a)}}
A.iU.prototype={
h8(){return this.ry.bK(this)},
aD(){var s=this
if(s.w.c)s.ry.toString
s.iR()
s.eY()},
iR(){try{this.ry.cs()}finally{}this.ry.toString},
bR(){var s=this
s.w.toString
if(s.x1){s.ry.toString
s.x1=!1}s.eZ()},
bY(a){var s
t.mi.a(a)
s=this.ry
s.toString
A.z(s).i("bd.T").a(a)
return!0},
b8(a){t.mi.a(a)
this.dQ(a)
this.ry.sfg(a)},
cl(a){t.mi.a(a)
try{this.ry.eo(a)}finally{}this.dO(a)},
cj(){this.ry.toString
this.i0()},
cH(){var s=this
s.dP()
s.ry.b2()
s.ry=s.ry.c=null}}
A.en.prototype={
bv(){var s=($.b9+1)%16777215
$.b9=s
return new A.iV(s,this,B.K)}}
A.iV.prototype={
gS(){return t.ft.a(A.P.prototype.gS.call(this))},
aD(){if(this.w.c)this.r.toString
this.eY()},
bY(a){t.ft.a(A.P.prototype.gS.call(this))
return!0},
h8(){return t.ft.a(A.P.prototype.gS.call(this)).bK(this)},
bR(){this.w.toString
this.eZ()}}
A.m_.prototype={
ju(a){var s,r,q=t.o
A.FK("absolute",A.c([a,null,null,null,null,null,null,null,null,null,null,null,null,null,null],q))
s=this.a
s=s.az(a)>0&&!s.bj(a)
if(s)return a
s=A.FS()
r=A.c([s,a,null,null,null,null,null,null,null,null,null,null,null,null,null,null],q)
A.FK("join",r)
return this.kb(new A.fK(r,t.lS))},
kb(a){var s,r,q,p,o,n,m,l,k,j
t.bq.a(a)
for(s=a.$ti,r=s.i("A(o.E)").a(new A.m0()),q=a.gD(0),s=new A.cI(q,r,s.i("cI<o.E>")),r=this.a,p=!1,o=!1,n="";s.m();){m=q.gp()
if(r.bj(m)&&o){l=A.iC(m,r)
k=n.charCodeAt(0)==0?n:n
n=B.a.A(k,0,r.bT(k,!0))
l.b=n
if(r.cz(n))B.b.j(l.e,0,r.gbE())
n=l.n(0)}else if(r.az(m)>0){o=!r.bj(m)
n=m}else{j=m.length
if(j!==0){if(0>=j)return A.h(m,0)
j=r.en(m[0])}else j=!1
if(!j)if(p)n+=r.gbE()
n+=m}p=r.cz(m)}return n.charCodeAt(0)==0?n:n},
aB(a,b){var s=A.iC(b,this.a),r=s.d,q=A.F(r),p=q.i("y<1>")
r=A.S(new A.y(r,q.i("A(1)").a(new A.m1()),p),p.i("o.E"))
s.skx(r)
r=s.b
if(r!=null)B.b.k9(s.d,0,r)
return s.d},
eI(a){var s
if(!this.iZ(a))return a
s=A.iC(a,this.a)
s.eH()
return s.n(0)},
iZ(a){var s,r,q,p,o,n,m,l=this.a,k=l.az(a)
if(k!==0){if(l===$.k9())for(s=a.length,r=0;r<k;++r){if(!(r<s))return A.h(a,r)
if(a.charCodeAt(r)===47)return!0}q=k
p=47}else{q=0
p=null}for(s=a.length,r=q,o=null;r<s;++r,o=p,p=n){if(!(r>=0))return A.h(a,r)
n=a.charCodeAt(r)
if(l.b4(n)){if(l===$.k9()&&n===47)return!0
if(p!=null&&l.b4(p))return!0
if(p===46)m=o==null||o===46||l.b4(o)
else m=!1
if(m)return!0}}if(p==null)return!0
if(l.b4(p))return!0
if(p===46)l=o==null||l.b4(o)||o===46
else l=!1
if(l)return!0
return!1},
kE(a){var s,r,q,p,o,n,m,l=this,k='Unable to find a path to "',j=l.a,i=j.az(a)
if(i<=0)return l.eI(a)
s=A.FS()
if(j.az(s)<=0&&j.az(a)>0)return l.eI(a)
if(j.az(a)<=0||j.bj(a))a=l.ju(a)
if(j.az(a)<=0&&j.az(s)>0)throw A.l(A.Ev(k+a+'" from "'+s+'".'))
r=A.iC(s,j)
r.eH()
q=A.iC(a,j)
q.eH()
i=r.d
p=i.length
if(p!==0){if(0>=p)return A.h(i,0)
i=i[0]==="."}else i=!1
if(i)return q.n(0)
i=r.b
p=q.b
if(i!=p)i=i==null||p==null||!j.eK(i,p)
else i=!1
if(i)return q.n(0)
for(;;){i=r.d
p=i.length
o=!1
if(p!==0){n=q.d
m=n.length
if(m!==0){if(0>=p)return A.h(i,0)
i=i[0]
if(0>=m)return A.h(n,0)
n=j.eK(i,n[0])
i=n}else i=o}else i=o
if(!i)break
B.b.dA(r.d,0)
B.b.dA(r.e,1)
B.b.dA(q.d,0)
B.b.dA(q.e,1)}i=r.d
p=i.length
if(p!==0){if(0>=p)return A.h(i,0)
i=i[0]===".."}else i=!1
if(i)throw A.l(A.Ev(k+a+'" from "'+s+'".'))
i=t.N
B.b.eD(q.d,0,A.bb(p,"..",!1,i))
B.b.j(q.e,0,"")
B.b.eD(q.e,1,A.bb(r.d.length,j.gbE(),!1,i))
j=q.d
i=j.length
if(i===0)return"."
if(i>1&&B.b.ga4(j)==="."){B.b.hs(q.d)
j=q.e
if(0>=j.length)return A.h(j,-1)
j.pop()
if(0>=j.length)return A.h(j,-1)
j.pop()
B.b.t(j,"")}q.b=""
q.ht()
return q.n(0)},
hq(a){var s,r,q=this,p=A.FB(a)
if(p.gau()==="file"&&q.a===$.hH())return p.n(0)
else if(p.gau()!=="file"&&p.gau()!==""&&q.a!==$.hH())return p.n(0)
s=q.eI(q.a.eJ(A.FB(p)))
r=q.kE(s)
return q.aB(0,r).length>q.aB(0,s).length?s:r}}
A.m0.prototype={
$1(a){return A.n(a)!==""},
$S:8}
A.m1.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.BC.prototype={
$1(a){A.a3(a)
return a==null?"null":'"'+a+'"'},
$S:166}
A.e4.prototype={
hM(a){var s,r=this.az(a)
if(r>0)return B.a.A(a,0,r)
if(this.bj(a)){if(0>=a.length)return A.h(a,0)
s=a[0]}else s=null
return s},
eK(a,b){return a===b}}
A.n2.prototype={
ht(){var s,r,q=this
for(;;){s=q.d
if(!(s.length!==0&&B.b.ga4(s)===""))break
B.b.hs(q.d)
s=q.e
if(0>=s.length)return A.h(s,-1)
s.pop()}s=q.e
r=s.length
if(r!==0)B.b.j(s,r-1,"")},
eH(){var s,r,q,p,o,n,m=this,l=A.c([],t.s)
for(s=m.d,r=s.length,q=0,p=0;p<s.length;s.length===r||(0,A.p)(s),++p){o=s[p]
if(!(o==="."||o===""))if(o===".."){n=l.length
if(n!==0){if(0>=n)return A.h(l,-1)
l.pop()}else ++q}else B.b.t(l,o)}if(m.b==null)B.b.eD(l,0,A.bb(q,"..",!1,t.N))
if(l.length===0&&m.b==null)B.b.t(l,".")
m.d=l
s=m.a
m.e=A.bb(l.length+1,s.gbE(),!0,t.N)
r=m.b
if(r==null||l.length===0||!s.cz(r))B.b.j(m.e,0,"")
r=m.b
if(r!=null&&s===$.k9())m.b=A.a8(r,"/","\\")
m.ht()},
n(a){var s,r,q,p,o,n=this.b
n=n!=null?n:""
for(s=this.d,r=s.length,q=this.e,p=q.length,o=0;o<r;++o){if(!(o<p))return A.h(q,o)
n=n+q[o]+s[o]}n+=B.b.ga4(q)
return n.charCodeAt(0)==0?n:n},
skx(a){this.d=t.a.a(a)}}
A.iD.prototype={
n(a){return"PathException: "+this.a},
$iaN:1}
A.nl.prototype={
n(a){return this.gbk()}}
A.iF.prototype={
en(a){return B.a.q(a,"/")},
b4(a){return a===47},
cz(a){var s,r=a.length
if(r!==0){s=r-1
if(!(s>=0))return A.h(a,s)
s=a.charCodeAt(s)!==47
r=s}else r=!1
return r},
bT(a,b){var s=a.length
if(s!==0){if(0>=s)return A.h(a,0)
s=a.charCodeAt(0)===47}else s=!1
if(s)return 1
return 0},
az(a){return this.bT(a,!1)},
bj(a){return!1},
eJ(a){var s
if(a.gau()===""||a.gau()==="file"){s=a.gaI()
return A.Dq(s,0,s.length,B.t,!1)}throw A.l(A.ak("Uri "+a.n(0)+" must have scheme 'file:'.",null))},
gbk(){return"posix"},
gbE(){return"/"}}
A.j8.prototype={
en(a){return B.a.q(a,"/")},
b4(a){return a===47},
cz(a){var s,r=a.length
if(r===0)return!1
s=r-1
if(!(s>=0))return A.h(a,s)
if(a.charCodeAt(s)!==47)return!0
return B.a.aE(a,"://")&&this.az(a)===r},
bT(a,b){var s,r,q,p=a.length
if(p===0)return 0
if(0>=p)return A.h(a,0)
if(a.charCodeAt(0)===47)return 1
for(s=0;s<p;++s){r=a.charCodeAt(s)
if(r===47)return 0
if(r===58){if(s===0)return 0
q=B.a.b3(a,"/",B.a.a_(a,"//",s+1)?s+3:s)
if(q<=0)return p
if(!b||p<q+3)return q
if(!B.a.E(a,"file://"))return q
p=A.FT(a,q+1)
return p==null?q:p}}return 0},
az(a){return this.bT(a,!1)},
bj(a){var s=a.length
if(s!==0){if(0>=s)return A.h(a,0)
s=a.charCodeAt(0)===47}else s=!1
return s},
eJ(a){return a.n(0)},
gbk(){return"url"},
gbE(){return"/"}}
A.ja.prototype={
en(a){return B.a.q(a,"/")},
b4(a){return a===47||a===92},
cz(a){var s,r=a.length
if(r===0)return!1
s=r-1
if(!(s>=0))return A.h(a,s)
s=a.charCodeAt(s)
return!(s===47||s===92)},
bT(a,b){var s,r,q=a.length
if(q===0)return 0
if(0>=q)return A.h(a,0)
if(a.charCodeAt(0)===47)return 1
if(a.charCodeAt(0)===92){if(q>=2){if(1>=q)return A.h(a,1)
s=a.charCodeAt(1)!==92}else s=!0
if(s)return 1
r=B.a.b3(a,"\\",2)
if(r>0){r=B.a.b3(a,"\\",r+1)
if(r>0)return r}return q}if(q<3)return 0
if(!A.FY(a.charCodeAt(0)))return 0
if(a.charCodeAt(1)!==58)return 0
q=a.charCodeAt(2)
if(!(q===47||q===92))return 0
return 3},
az(a){return this.bT(a,!1)},
bj(a){return this.az(a)===1},
eJ(a){var s,r
if(a.gau()!==""&&a.gau()!=="file")throw A.l(A.ak("Uri "+a.n(0)+" must have scheme 'file:'.",null))
s=a.gaI()
if(a.gby()===""){if(s.length>=3&&B.a.E(s,"/")&&A.FT(s,1)!=null)s=B.a.Y(s,"/","")}else s="\\\\"+a.gby()+s
r=A.a8(s,"/","\\")
return A.Dq(r,0,r.length,B.t,!1)},
jK(a,b){var s
if(a===b)return!0
if(a===47)return b===92
if(a===92)return b===47
if((a^b)!==32)return!1
s=a|32
return s>=97&&s<=122},
eK(a,b){var s,r,q
if(a===b)return!0
s=a.length
r=b.length
if(s!==r)return!1
for(q=0;q<s;++q){if(!(q<r))return A.h(b,q)
if(!this.jK(a.charCodeAt(q),b.charCodeAt(q)))return!1}return!0},
gbk(){return"windows"},
gbE(){return"\\"}}
A.ne.prototype={
gl(a){return this.c.length},
gkd(){return this.b.length},
ij(a,b){var s,r,q,p,o,n,m,l,k,j
for(s=this.c,r=s.length,q=a.a,p=q.length,o=s.$flags|0,n=this.b,m=0;m<r;++m){if(!(m<p))return A.h(q,m)
l=q.charCodeAt(m)
o&2&&A.aC(s)
s[m]=l
if(l===13){k=m+1
if(k<p){if(!(k<p))return A.h(q,k)
j=q.charCodeAt(k)!==10}else j=!0
if(j)l=10}if(l===10)B.b.t(n,m+1)}},
bV(a){var s,r=this
if(a<0)throw A.l(A.aW("Offset may not be negative, was "+a+"."))
else if(a>r.c.length)throw A.l(A.aW("Offset "+a+u.s+r.gl(0)+"."))
s=r.b
if(a<B.b.gC(s))return-1
if(a>=B.b.ga4(s))return s.length-1
if(r.iT(a)){s=r.d
s.toString
return s}return r.d=r.iv(a)-1},
iT(a){var s,r,q,p=this.d
if(p==null)return!1
s=this.b
r=s.length
if(p>>>0!==p||p>=r)return A.h(s,p)
if(a<s[p])return!1
if(!(p>=r-1)){q=p+1
if(!(q<r))return A.h(s,q)
q=a<s[q]}else q=!0
if(q)return!0
if(!(p>=r-2)){q=p+2
if(!(q<r))return A.h(s,q)
q=a<s[q]
s=q}else s=!0
if(s){this.d=p+1
return!0}return!1},
iv(a){var s,r,q=this.b,p=q.length,o=p-1
for(s=0;s<o;){r=s+B.e.ai(o-s,2)
if(!(r>=0&&r<p))return A.h(q,r)
if(q[r]>a)o=r
else s=r+1}return o},
dI(a){var s,r,q,p=this
if(a<0)throw A.l(A.aW("Offset may not be negative, was "+a+"."))
else if(a>p.c.length)throw A.l(A.aW("Offset "+a+" must be not be greater than the number of characters in the file, "+p.gl(0)+"."))
s=p.bV(a)
r=p.b
if(!(s>=0&&s<r.length))return A.h(r,s)
q=r[s]
if(q>a)throw A.l(A.aW("Line "+s+" comes after offset "+a+"."))
return a-q},
cL(a){var s,r,q,p
if(a<0)throw A.l(A.aW("Line may not be negative, was "+a+"."))
else{s=this.b
r=s.length
if(a>=r)throw A.l(A.aW("Line "+a+" must be less than the number of lines in the file, "+this.gkd()+"."))}q=s[a]
if(q<=this.c.length){p=a+1
s=p<r&&q>=s[p]}else s=!0
if(s)throw A.l(A.aW("Line "+a+" doesn't have 0 columns."))
return q}}
A.i9.prototype={
gZ(){return this.a.a},
ga2(){return this.a.bV(this.b)},
gab(){return this.a.dI(this.b)},
gad(){return this.b}}
A.eA.prototype={
gZ(){return this.a.a},
gl(a){return this.c-this.b},
gJ(){return A.CW(this.a,this.b)},
gI(){return A.CW(this.a,this.c)},
gak(){return A.fF(B.ae.b_(this.a.c,this.b,this.c),0,null)},
gaC(){var s=this,r=s.a,q=s.c,p=r.bV(q)
if(r.dI(q)===0&&p!==0){if(q-s.b===0)return p===r.b.length-1?"":A.fF(B.ae.b_(r.c,r.cL(p),r.cL(p+1)),0,null)}else q=p===r.b.length-1?r.c.length:r.cL(p+1)
return A.fF(B.ae.b_(r.c,r.cL(r.bV(s.b)),q),0,null)},
a6(a,b){var s
t.hs.a(b)
if(!(b instanceof A.eA))return this.ie(0,b)
s=B.e.a6(this.b,b.b)
return s===0?B.e.a6(this.c,b.c):s},
N(a,b){var s=this
if(b==null)return!1
if(!(b instanceof A.eA))return s.ic(0,b)
return s.b===b.b&&s.c===b.c&&J.j(s.a.a,b.a.a)},
gM(a){return A.cv(this.b,this.c,this.a.a,B.o)},
$icC:1}
A.mh.prototype={
k5(){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=this,a0=null,a1=a.a
a.h_(B.b.gC(a1).c)
s=a.e
r=A.bb(s,a0,!1,t.dd)
for(q=a.r,s=s!==0,p=a.b,o=0;o<a1.length;++o){n=a1[o]
if(o>0){m=a1[o-1]
l=n.c
if(!J.j(m.c,l)){a.d3("\u2575")
q.a+="\n"
a.h_(l)}else if(m.b+1!==n.b){a.js("...")
q.a+="\n"}}for(l=n.d,k=A.F(l).i("cz<1>"),j=new A.cz(l,k),j=new A.R(j,j.gl(0),k.i("R<Q.E>")),k=k.i("Q.E"),i=n.b,h=n.a;j.m();){g=j.d
if(g==null)g=k.a(g)
f=g.a
if(f.gJ().ga2()!==f.gI().ga2()&&f.gJ().ga2()===i&&a.iU(B.a.A(h,0,f.gJ().gab()))){e=B.b.aw(r,a0)
if(e<0)A.W(A.ak(A.b(r)+" contains no null elements.",a0))
B.b.j(r,e,g)}}a.jr(i)
q.a+=" "
a.jq(n,r)
if(s)q.a+=" "
d=B.b.bP(l,new A.mC())
if(d===-1)c=a0
else{if(!(d>=0&&d<l.length))return A.h(l,d)
c=l[d]}k=c!=null
if(k){j=c.a
g=j.gJ().ga2()===i?j.gJ().gab():0
a.jo(h,g,j.gI().ga2()===i?j.gI().gab():h.length,p)}else a.d5(h)
q.a+="\n"
if(k)a.jp(n,c,r)
for(l=l.length,b=0;b<l;++b)continue}a.d3("\u2575")
a1=q.a
return a1.charCodeAt(0)==0?a1:a1},
h_(a){var s,r,q=this
if(!q.f||!t.jJ.b(a))q.d3("\u2577")
else{q.d3("\u250c")
q.aG(new A.mp(q),"\x1b[34m",t.H)
s=q.r
r=" "+$.DY().hq(a)
s.a+=r}q.r.a+="\n"},
d2(a,b,c){var s,r,q,p,o,n,m,l,k,j,i,h,g,f=this,e={}
t.eU.a(b)
e.a=!1
e.b=null
s=c==null
if(s)r=null
else r=f.b
for(q=b.length,p=t.b,o=f.b,s=!s,n=f.r,m=t.H,l=!1,k=0;k<q;++k){j=b[k]
i=j==null
h=i?null:j.a.gJ().ga2()
g=i?null:j.a.gI().ga2()
if(s&&j===c){f.aG(new A.mw(f,h,a),r,p)
l=!0}else if(l)f.aG(new A.mx(f,j),r,p)
else if(i)if(e.a)f.aG(new A.my(f),e.b,m)
else n.a+=" "
else f.aG(new A.mz(e,f,c,h,a,j,g),o,p)}},
jq(a,b){return this.d2(a,b,null)},
jo(a,b,c,d){var s=this
s.d5(B.a.A(a,0,b))
s.aG(new A.mq(s,a,b,c),d,t.H)
s.d5(B.a.A(a,c,a.length))},
jp(a,b,c){var s,r,q,p=this
t.eU.a(c)
s=p.b
r=b.a
if(r.gJ().ga2()===r.gI().ga2()){p.eh()
r=p.r
r.a+=" "
p.d2(a,c,b)
if(c.length!==0)r.a+=" "
p.h0(b,c,p.aG(new A.mr(p,a,b),s,t.S))}else{q=a.b
if(r.gJ().ga2()===q){if(B.b.q(c,b))return
A.LA(c,b,t.C)
p.eh()
r=p.r
r.a+=" "
p.d2(a,c,b)
p.aG(new A.ms(p,a,b),s,t.H)
r.a+="\n"}else if(r.gI().ga2()===q){r=r.gI().gab()
if(r===a.a.length){A.G7(c,b,t.C)
return}p.eh()
p.r.a+=" "
p.d2(a,c,b)
p.h0(b,c,p.aG(new A.mt(p,!1,a,b),s,t.S))
A.G7(c,b,t.C)}}},
fZ(a,b,c){var s=c?0:1,r=this.r
s=B.a.aZ("\u2500",1+b+this.e0(B.a.A(a.a,0,b+s))*3)
r.a=(r.a+=s)+"^"},
jn(a,b){return this.fZ(a,b,!0)},
h0(a,b,c){t.eU.a(b)
this.r.a+="\n"
return},
d5(a){var s,r,q,p
for(s=new A.bO(a),r=t.e,s=new A.R(s,s.gl(0),r.i("R<I.E>")),q=this.r,r=r.i("I.E");s.m();){p=s.d
if(p==null)p=r.a(p)
if(p===9)q.a+=B.a.aZ(" ",4)
else{p=A.al(p)
q.a+=p}}},
d4(a,b,c){var s={}
s.a=c
if(b!=null)s.a=B.e.n(b+1)
this.aG(new A.mA(s,this,a),"\x1b[34m",t.b)},
d3(a){return this.d4(a,null,null)},
js(a){return this.d4(null,null,a)},
jr(a){return this.d4(null,a,null)},
eh(){return this.d4(null,null,null)},
e0(a){var s,r,q,p
for(s=new A.bO(a),r=t.e,s=new A.R(s,s.gl(0),r.i("R<I.E>")),r=r.i("I.E"),q=0;s.m();){p=s.d
if((p==null?r.a(p):p)===9)++q}return q},
iU(a){var s,r,q
for(s=new A.bO(a),r=t.e,s=new A.R(s,s.gl(0),r.i("R<I.E>")),r=r.i("I.E");s.m();){q=s.d
if(q==null)q=r.a(q)
if(q!==32&&q!==9)return!1}return!0},
aG(a,b,c){var s,r
c.i("0()").a(a)
s=this.b!=null
if(s&&b!=null)this.r.a+=b
r=a.$0()
if(s&&b!=null)this.r.a+="\x1b[0m"
return r}}
A.mB.prototype={
$0(){return this.a},
$S:161}
A.mj.prototype={
$1(a){var s=t.nR.a(a).d,r=A.F(s)
return new A.y(s,r.i("A(1)").a(new A.mi()),r.i("y<1>")).gl(0)},
$S:154}
A.mi.prototype={
$1(a){var s=t.C.a(a).a
return s.gJ().ga2()!==s.gI().ga2()},
$S:24}
A.mk.prototype={
$1(a){return t.nR.a(a).c},
$S:149}
A.mm.prototype={
$1(a){var s=t.C.a(a).a.gZ()
return s==null?new A.D():s},
$S:148}
A.mn.prototype={
$2(a,b){var s=t.C
return s.a(a).a.a6(0,s.a(b).a)},
$S:147}
A.mo.prototype={
$1(a0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a
t.lO.a(a0)
s=a0.a
r=a0.b
q=A.c([],t.dg)
for(p=J.b2(r),o=p.gD(r),n=t.g7;o.m();){m=o.gp().a
l=m.gaC()
k=A.C8(l,m.gak(),m.gJ().gab())
k.toString
j=B.a.be("\n",B.a.A(l,0,k)).gl(0)
i=m.gJ().ga2()-j
for(m=l.split("\n"),k=m.length,h=0;h<k;++h){g=m[h]
if(q.length===0||i>B.b.ga4(q).b)B.b.t(q,new A.bz(g,i,s,A.c([],n)));++i}}f=A.c([],n)
for(o=q.length,n=t.aP,e=f.$flags|0,d=0,h=0;h<q.length;q.length===o||(0,A.p)(q),++h){g=q[h]
m=n.a(new A.ml(g))
e&1&&A.aC(f,16)
B.b.fH(f,m,!0)
c=f.length
for(m=p.aA(r,d),k=m.$ti,m=new A.R(m,m.gl(0),k.i("R<Q.E>")),b=g.b,k=k.i("Q.E");m.m();){a=m.d
if(a==null)a=k.a(a)
if(a.a.gJ().ga2()>b)break
B.b.t(f,a)}d+=f.length-c
B.b.u(g.d,f)}return q},
$S:145}
A.ml.prototype={
$1(a){return t.C.a(a).a.gI().ga2()<this.a.b},
$S:24}
A.mC.prototype={
$1(a){t.C.a(a)
return!0},
$S:24}
A.mp.prototype={
$0(){this.a.r.a+=B.a.aZ("\u2500",2)+">"
return null},
$S:0}
A.mw.prototype={
$0(){var s=this.a.r,r=this.b===this.c.b?"\u250c":"\u2514"
s.a+=r},
$S:11}
A.mx.prototype={
$0(){var s=this.a.r,r=this.b==null?"\u2500":"\u253c"
s.a+=r},
$S:11}
A.my.prototype={
$0(){this.a.r.a+="\u2500"
return null},
$S:0}
A.mz.prototype={
$0(){var s,r,q=this,p=q.a,o=p.a?"\u253c":"\u2502"
if(q.c!=null)q.b.r.a+=o
else{s=q.e
r=s.b
if(q.d===r){s=q.b
s.aG(new A.mu(p,s),p.b,t.b)
p.a=!0
if(p.b==null)p.b=s.b}else{s=q.r===r&&q.f.a.gI().gab()===s.a.length
r=q.b
if(s)r.r.a+="\u2514"
else r.aG(new A.mv(r,o),p.b,t.b)}}},
$S:11}
A.mu.prototype={
$0(){var s=this.b.r,r=this.a.a?"\u252c":"\u250c"
s.a+=r},
$S:11}
A.mv.prototype={
$0(){this.a.r.a+=this.b},
$S:11}
A.mq.prototype={
$0(){var s=this
return s.a.d5(B.a.A(s.b,s.c,s.d))},
$S:0}
A.mr.prototype={
$0(){var s,r,q=this.a,p=q.r,o=p.a,n=this.c.a,m=n.gJ().gab(),l=n.gI().gab()
n=this.b.a
s=q.e0(B.a.A(n,0,m))
r=q.e0(B.a.A(n,m,l))
m+=s*3
n=(p.a+=B.a.aZ(" ",m))+B.a.aZ("^",Math.max(l+(s+r)*3-m,1))
p.a=n
return n.length-o.length},
$S:16}
A.ms.prototype={
$0(){return this.a.jn(this.b,this.c.a.gJ().gab())},
$S:0}
A.mt.prototype={
$0(){var s=this,r=s.a,q=r.r,p=q.a
if(s.b)q.a=p+B.a.aZ("\u2500",3)
else r.fZ(s.c,Math.max(s.d.a.gI().gab()-1,0),!1)
return q.a.length-p.length},
$S:16}
A.mA.prototype={
$0(){var s=this.b,r=s.r,q=this.a.a
if(q==null)q=""
s=B.a.ku(q,s.d)
s=r.a+=s
q=this.c
r.a=s+(q==null?"\u2502":q)},
$S:11}
A.aL.prototype={
n(a){var s=this.a
s="primary "+(""+s.gJ().ga2()+":"+s.gJ().gab()+"-"+s.gI().ga2()+":"+s.gI().gab())
return s.charCodeAt(0)==0?s:s}}
A.yu.prototype={
$0(){var s,r,q,p,o=this.a
if(!(t.ol.b(o)&&A.C8(o.gaC(),o.gak(),o.gJ().gab())!=null)){s=A.iQ(o.gJ().gad(),0,0,o.gZ())
r=o.gI().gad()
q=o.gZ()
p=A.L3(o.gak(),10)
o=A.nf(s,A.iQ(r,A.F1(o.gak()),p,q),o.gak(),o.gak())}return A.IO(A.IQ(A.IP(o)))},
$S:140}
A.bz.prototype={
n(a){return""+this.b+': "'+this.a+'" ('+B.b.B(this.d,", ")+")"}}
A.bV.prototype={
ep(a){var s=this.a
if(!J.j(s,a.gZ()))throw A.l(A.ak('Source URLs "'+A.b(s)+'" and "'+A.b(a.gZ())+"\" don't match.",null))
return Math.abs(this.b-a.gad())},
a6(a,b){var s
t.hq.a(b)
s=this.a
if(!J.j(s,b.gZ()))throw A.l(A.ak('Source URLs "'+A.b(s)+'" and "'+A.b(b.gZ())+"\" don't match.",null))
return this.b-b.gad()},
N(a,b){if(b==null)return!1
return t.hq.b(b)&&J.j(this.a,b.gZ())&&this.b===b.gad()},
gM(a){var s=this.a
s=s==null?null:s.gM(s)
if(s==null)s=0
return s+this.b},
n(a){var s=this,r=A.bK(s).n(0),q=s.a
return"<"+r+": "+s.b+" "+(A.b(q==null?"unknown source":q)+":"+(s.c+1)+":"+(s.d+1))+">"},
$iat:1,
gZ(){return this.a},
gad(){return this.b},
ga2(){return this.c},
gab(){return this.d}}
A.iR.prototype={
ep(a){if(!J.j(this.a.a,a.gZ()))throw A.l(A.ak('Source URLs "'+A.b(this.gZ())+'" and "'+A.b(a.gZ())+"\" don't match.",null))
return Math.abs(this.b-a.gad())},
a6(a,b){t.hq.a(b)
if(!J.j(this.a.a,b.gZ()))throw A.l(A.ak('Source URLs "'+A.b(this.gZ())+'" and "'+A.b(b.gZ())+"\" don't match.",null))
return this.b-b.gad()},
N(a,b){if(b==null)return!1
return t.hq.b(b)&&J.j(this.a.a,b.gZ())&&this.b===b.gad()},
gM(a){var s=this.a.a
s=s==null?null:s.gM(s)
if(s==null)s=0
return s+this.b},
n(a){var s=A.bK(this).n(0),r=this.b,q=this.a,p=q.a
return"<"+s+": "+r+" "+(A.b(p==null?"unknown source":p)+":"+(q.bV(r)+1)+":"+(q.dI(r)+1))+">"},
$iat:1,
$ibV:1}
A.iS.prototype={
ik(a,b,c){var s,r=this.b,q=this.a
if(!J.j(r.gZ(),q.gZ()))throw A.l(A.ak('Source URLs "'+A.b(q.gZ())+'" and  "'+A.b(r.gZ())+"\" don't match.",null))
else if(r.gad()<q.gad())throw A.l(A.ak("End "+r.n(0)+" must come after start "+q.n(0)+".",null))
else{s=this.c
if(s.length!==q.ep(r))throw A.l(A.ak('Text "'+s+'" must be '+q.ep(r)+" characters long.",null))}},
gJ(){return this.a},
gI(){return this.b},
gak(){return this.c}}
A.iT.prototype={
geG(){return this.a},
n(a){var s,r,q,p=this.b,o="line "+(p.gJ().ga2()+1)+", column "+(p.gJ().gab()+1)
if(p.gZ()!=null){s=p.gZ()
r=$.DY()
s.toString
s=o+(" of "+r.hq(s))
o=s}o+=": "+this.a
q=p.k6(null)
p=q.length!==0?o+"\n"+q:o
return"Error on "+(p.charCodeAt(0)==0?p:p)},
$iaN:1}
A.el.prototype={
gad(){var s=this.b
s=A.CW(s.a,s.b)
return s.b},
$ibj:1,
gcO(){return this.c}}
A.em.prototype={
gZ(){return this.gJ().gZ()},
gl(a){return this.gI().gad()-this.gJ().gad()},
a6(a,b){var s
t.hs.a(b)
s=this.gJ().a6(0,b.gJ())
return s===0?this.gI().a6(0,b.gI()):s},
k6(a){var s=this
if(!t.ol.b(s)&&s.gl(s)===0)return""
return A.Hg(s,a).k5()},
N(a,b){if(b==null)return!1
return b instanceof A.em&&this.gJ().N(0,b.gJ())&&this.gI().N(0,b.gI())},
gM(a){return A.cv(this.gJ(),this.gI(),B.o,B.o)},
n(a){var s=this
return"<"+A.bK(s).n(0)+": from "+s.gJ().n(0)+" to "+s.gI().n(0)+' "'+s.gak()+'">'},
$iat:1,
$ic7:1}
A.cC.prototype={
gaC(){return this.d}}
A.iY.prototype={
gcO(){return A.n(this.c)}}
A.nk.prototype={
geF(){var s=this
if(s.c!==s.e)s.d=null
return s.d},
dK(a){var s,r=this,q=r.d=J.E0(a,r.b,r.c)
r.e=r.c
s=q!=null
if(s)r.e=r.c=q.gI()
return s},
hd(a,b){var s
if(this.dK(a))return
if(b==null)if(a instanceof A.c3)b="/"+a.a+"/"
else{s=J.bo(a)
s=A.a8(s,"\\","\\\\")
b='"'+A.a8(s,'"','\\"')+'"'}this.fn(b)},
cm(a){return this.hd(a,null)},
jW(){if(this.c===this.b.length)return
this.fn("no more input")},
jV(a,b,c){var s,r,q,p,o,n=this.b
if(c<0)A.W(A.aW("position must be greater than or equal to 0."))
else if(c>n.length)A.W(A.aW("position must be less than or equal to the string length."))
s=c+b>n.length
if(s)A.W(A.aW("position plus length must not go beyond the end of the string."))
s=this.a
r=A.c([0],t._)
q=n.length
p=new A.ne(s,r,new Uint32Array(q))
p.ij(new A.bO(n),s)
o=c+b
if(o>q)A.W(A.aW("End "+o+u.s+p.gl(0)+"."))
else if(c<0)A.W(A.aW("Start may not be negative, was "+c+"."))
throw A.l(new A.iY(n,a,new A.eA(p,c,o)))},
fn(a){this.jV("expected "+a+".",0,this.c)}}
A.CU.prototype={}
A.fU.prototype={
bA(a,b,c,d){var s=this.$ti
s.i("~(1)?").a(a)
t.Z.a(c)
return A.EX(this.a,this.b,a,!1,s.c)}}
A.ju.prototype={}
A.fV.prototype={
bf(){var s,r=this,q=A.mf(null,t.H),p=r.b
if(p==null)return q
s=r.d
if(s!=null)p.removeEventListener(r.c,s,!1)
r.d=r.b=null
return q},
$id_:1}
A.vB.prototype={
$1(a){return this.a.$1(A.m(a))},
$S:5}
A.fy.prototype={
geX(){return A.e(["filter",this.a,"sort",this.b,"search",this.c],t.N,t.z)},
gba(){var s,r,q=this,p=A.x(t.N,t.z),o=A.c([],t.t)
for(s=q.a,s=new A.aG(s,A.z(s).i("aG<1,2>")).gD(0);s.m();){r=s.d
B.b.u(o,A.Ld(r.a,r.b))}p.j(0,"filter",o)
p.j(0,"sort",q.b)
p.j(0,"search",q.c)
if(q.d)p.j(0,"invalid",!0)
return p},
shS(a,b){this.b=t.p.a(b)}}
A.hL.prototype={
gk7(){var s,r,q=A.c([],t._)
for(s=this.z,r=0;s.V(r);++r)B.b.u(q,s.h(0,r).b)
return q},
gaf(){var s,r,q,p,o=this.er
if(o==null){o=this.co
if(o==null)o=B.c0
else{s=t.N
s=A.x(s,s)
o=t.g.a(o.h(0,"german"))
if(o==null)o=B.l
o=J.bn(o,t.kS)
r=o.$ti
o=new A.R(o,o.gl(0),r.i("R<I.E>"))
r=r.i("I.E")
while(o.m()){q=o.d
if(q==null)q=r.a(q)
p=J.ad(q)
s.j(0,A.b(p.h(q,0)),A.b(p.h(q,1)))}o=s}o=this.er=o}return o},
gdt(){var s,r,q,p,o,n,m,l,k,j,i=this,h=null,g="name",f=t.s,e=A.c([],f),d=i.gU()
d=A.G(d==null?h:d.h(0,"columns"))
s=d.length
r=0
for(;r<d.length;d.length===s||(0,A.p)(d),++r)e.push(A.n(d[r].h(0,g)))
d=t.N
s=A.x(d,t.a)
q=i.w
q=A.G(q==null?h:q.h(0,"tables"))
p=q.length
r=0
for(;r<q.length;q.length===p||(0,A.p)(q),++r){o=q[r]
if(J.j(o.h(0,"kind"),"table")||J.j(o.h(0,"kind"),"derived")){n=A.n(o.h(0,g))
m=A.c([],f)
for(l=A.G(o.h(0,"columns")),k=l.length,j=0;j<l.length;l.length===k||(0,A.p)(l),++j)m.push(A.n(l[j].h(0,g)))
s.j(0,n,m)}}f=A.c([],f)
q=i.co
q=q==null?h:q.h(0,"excel")
p=t.g
p.a(q)
q=J.bn(q==null?B.l:q,d)
n=q.$ti
q=new A.R(q,q.gl(0),n.i("R<I.E>"))
n=n.i("I.E")
while(q.m()){m=q.d
if(m==null)m=n.a(m)
l=i.gaf().h(0,m)
f.push(l==null?m:l)}q=i.co
q=p.a(q==null?h:q.h(0,"polars"))
return new A.im(e,s,f,J.bn(q==null?B.l:q,d))},
aM(a){var s,r,q,p
try{r=this.b.cE(a)
q=t.N
s=A.D3(J.bn(t.j.a(B.q.bg(r==null?"[]":r,null)),q),q)
return s}catch(p){return A.c5(t.N)}},
bd(a,b,c){var s
if(c){s=this.aM(a)
s.t(0,b)}else{s=this.aM(a)
s.T(0,b)}s=A.S(s,t.N)
return this.b.cF(a,B.q.bh(s,null))},
ghl(){return this.gP()&&A.jJ(this).a<A.jJ(this).b},
gcP(){if(this.ghl()){var s=this.w
s=J.j(s==null?null:s.h(0,"pending"),!0)}else s=!1
return s},
H(){var s,r,q
for(s=this.di,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q)s[q].$0()},
k(a){t.dl.a(a)
this.dk=this.dk.bU(new A.ke(a),t.H).d7(new A.kf(this))},
a7(a,b){var s=this,r=new A.dr(b?A.k6(a):a,b)
B.b.t(s.ew,r)
B.b.t(s.dj,A.EI(A.Ee(b?9000:4500),new A.kn(s,r)))
s.H()},
aa(a){return this.a7(a,!1)},
R(a,b){return this.is(a,t.P.a(b))},
dT(a){return this.R(a,B.D)},
is(a,b){var s=0,r=A.v(t.P),q,p=2,o=[],n=[],m=this,l
var $async$R=A.w(function(c,d){if(c===1){o.push(d)
s=p}for(;;)switch(s){case 0:++m.bi
m.H()
p=3
if(m.aT==null)l=b
else{l=A.b_(b,t.N,t.z)
J.aM(l,"by",m.aT)
l=l}s=6
return A.i(m.a.$2(a,l),$async$R)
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
case 5:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$R,r)},
ed(a){var s,r=A.x(t.N,t.z)
if(a!=null&&a===this.c.a){s=this.w
s=s==null?null:s.h(0,"version")
if(s!=null)r.j(0,"seen",s)}return r},
L(a,b,c){return this.iw(a,t.P.a(b),t.bo.a(c))},
dU(a,b){return this.L(a,b,null)},
iw(a,a0,a1){var s=0,r=A.v(t.Q),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b
var $async$L=A.w(function(a2,a3){if(a2===1){o.push(a3)
s=p}for(;;)switch(s){case 0:d=null
c=!1
if(n.ghl())if(!n.aM("slow").q(0,n.c.a)){g=a==="patch"||a==="replace"
c=g}m=c
f=new A.ng()
$.DR()
g=$.D7.$0()
f.a=g
f.b=null
l=f
p=4
k=A.x(t.N,t.z)
J.aM(k,"store",n.c.a)
if(m)J.aM(k,"then","run")
j="seen"
g=n.w
i=g==null?null:g.h(0,"version")
if(i!=null)J.aM(k,j,i)
J.kb(k,a0)
s=7
return A.i(n.R(a,k),$async$L)
case 7:d=a3
n.aa(a1!=null?a1.$1(d):n.bl(d))
if(m&&l.gjS()>2500){k=n.c.a
k.toString
n.bd("slow",k,!0)
n.aa("Diese Mappe braucht zum Rechnen l\xe4nger: Sie rechnet von jetzt an erst auf Formeln \u203a Neu berechnen.")}p=2
s=6
break
case 4:p=3
b=o.pop()
h=A.ae(b)
n.a7(A.b(h),!0)
s=6
break
case 3:s=2
break
case 6:n.bN=n.ap=n.cn=null
s=8
return A.i(n.a5(),$async$L)
case 8:q=d
s=1
break
case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$L,r)},
hU(){return this.k(this.gcb())},
kP(){return B.b.t(this.dj,A.HQ(B.b9,new A.kr(this)))},
bB(){return this.kf()},
kf(){var s=0,r=A.v(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b
var $async$bB=A.w(function(a,a0){if(a===1){o.push(a0)
s=p}for(;;)switch(s){case 0:g={}
f=n.c.a
e=n.w
d=e==null?null:e.h(0,"version")
if(f==null||d==null||n.bi>0||n.k1!=null||n.he){s=1
break}g.a=null
p=4
m=A.x(t.N,t.z)
J.aM(m,"store",f)
l="by"
k=n.aT
if(k!=null)J.aM(m,l,k)
b=g
s=7
return A.i(n.a.$2("state",m),$async$bB)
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
for(m=A.G(m.h(0,"here")),k=m.length,i=0;i<m.length;m.length===k||(0,A.p)(m),++i){h=m[i]
if(!J.j(h.h(0,"name"),n.aT))l.push(A.b(h.h(0,"name")))}if(B.b.B(l,",")!==B.b.B(n.y2,",")){n.y2=l
n.H()}if(J.j(g.a.h(0,"version"),d)){m=B.q.bh(g.a.h(0,"newer"),null)
l=n.w
if(m===B.q.bh(l==null?null:l.h(0,"newer"),null)){m=B.q.bh(g.a.h(0,"outside"),null)
l=n.w
m=m!==B.q.bh(l==null?null:l.h(0,"outside"),null)}else m=!0
m=m&&n.bi===0}else m=!1
s=m?8:9
break
case 8:n.k(n.gcb())
s=10
return A.i(n.dk,$async$bB)
case 10:s=1
break
case 9:m=!0
if(!J.j(g.a.h(0,"version"),d))if(n.c.a===f){m=n.w
m=!J.j(m==null?null:m.h(0,"version"),d)||n.bi>0}if(m){s=1
break}n.k(new A.kj(g,n))
s=11
return A.i(n.dk,$async$bB)
case 11:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$bB,r)},
aJ(a){return this.k(new A.ki(this,a))},
ao(a){var s=this
s.c=a
s.d=a.a==null&&s.d
s.e=!1
s.f=null
return s.a5()},
a5(){var s=0,r=A.v(t.H),q=this,p,o,n,m,l,k
var $async$a5=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.i(q.dT("workspace"),$async$a5)
case 2:m=b
q.r=m
m.toString
p=A.G(J.a5(m,"stores"))
m=q.c
if(m.a==null&&p.length!==0&&!q.d)m=q.c=new A.a7(A.n(B.b.gC(p).h(0,"name")),B.i,null)
if(!m.N(0,q.ex)){m=t.N
q.y=new A.fy(A.x(m,m),A.c([],t.t),"")
q.z.a8(0)
q.Q.a8(0)
q.as=null
q.db.a8(0)
q.x2=q.dx=q.fr=q.go=q.fx=q.id=q.dy=null
q.fy=300
q.es=""
q.k1=q.k2=q.p2=q.ap=q.cn=q.k3=q.dh=q.eu=q.ev=null}m=q.c
q.ex=m
m=m.a
s=m==null?3:5
break
case 3:b=null
s=4
break
case 5:s=6
return A.i(q.R("tables",A.e(["store",m],t.N,t.z)),$async$a5)
case 6:case 4:m=b
q.w=m
s=m!=null&&q.co==null?7:8
break
case 7:s=9
return A.i(q.dT("words").d7(new A.kg()),$async$a5)
case 9:q.co=b
q.er=null
case 8:m=q.w
s=J.j(m==null?null:m.h(0,"workbook"),!0)?10:12
break
case 10:l=A
k=J
s=13
return A.i(q.R("sheets",A.e(["store",q.c.a],t.N,t.z)),$async$a5)
case 13:b=l.G(k.a5(b,"sheets"))
s=11
break
case 12:b=A.c([],t.t)
case 11:o=q.x=b
if(q.w!=null){m=q.c
m=m.c==null&&m.b!==B.F}else m=!1
if(m){m=q.c.b===B.E?o:q.gae()
n=A.X(m,t.P)
if(n!=null){m=q.c
q.c=q.ex=new A.a7(m.a,m.b,A.n(n.h(0,"name")))}}s=q.w!=null&&q.c.b===B.i?14:15
break
case 14:s=16
return A.i(A.cJ(q),$async$a5)
case 16:case 15:s=q.w!=null&&q.c.b===B.i&&q.cp?17:18
break
case 17:s=19
return A.i(A.jk(q),$async$a5)
case 19:case 18:s=q.w!=null&&q.c.b===B.E?20:21
break
case 20:s=22
return A.i(A.je(q),$async$a5)
case 22:case 21:s=q.w!=null&&q.c.b===B.F?23:24
break
case 23:s=25
return A.i(A.zq(q),$async$a5)
case 25:case 24:q.H()
return A.t(null,r)}})
return A.u($async$a5,r)},
gae(){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=this.w
if(b==null)return A.c([],t.t)
s=A.G(b.h(0,"tables"))
b=t.P
r=A.S(s,b)
for(q=A.G(this.w.h(0,"stacks")),p=q.length,o=t.N,n=t.z,m=t.t,l=A.F(s),k=l.i("A(1)"),l=l.i("y<1>"),j=0;j<q.length;q.length===p||(0,A.p)(q),++j){i=q[j]
h=i.h(0,"name")
g=A.G(i.h(0,"members"))
f=A.F(g)
f=new A.U(g,f.i("@(1)").a(new A.kp()),f.i("U<1,@>")).B(0,", ")
g=i.h(0,"members")
e=i.h(0,"differs")
d=A.c([A.e(["name","sheet","dtype","String"],o,o)],m)
c=A.X(new A.y(s,k.a(new A.kq(i)),l),b)
B.b.u(d,A.G(c==null?null:J.a5(c,"columns")))
r.push(A.e(["name",h,"kind","stack","sheet",f,"ref","","members",g,"differs",e,"columns",d],o,n))}return r},
gU(){var s=this.gae(),r=A.F(s)
return A.X(new A.y(s,r.i("A(1)").a(new A.ko(this)),r.i("y<1>")),t.P)},
gP(){var s=this.w
return J.j(s==null?null:s.h(0,"workbook"),!0)},
bl(a){var s,r,q,p,o,n,m,l,k,j=t.P
j.a(a)
s=t.f.b(a.h(0,"then"))?j.a(a.h(0,"then")):a
r=s.h(0,"recalculate")
if(j.b(r)){q=J.aq(t.j.a(r.h(0,"kept")))
j=J.j(r.h(0,"done"),1)?"eine Spalte oder Zelle":A.b(r.h(0,"done"))+" Spalten und Zellen"
if(q===0)p=""
else if(this.gP())p=" "+(q===1?"Eine braucht":""+q+" brauchen")+" die Mappe (Formeln \u203a Neu berechnen)."
else p=" "+q+" nicht berechnet (die Spalte anklicken zeigt, warum)."
return"Neu berechnet: "+j+"."+p}o=s.h(0,"run")
if(j.b(o)){n=B.b.aU(A.G(o.h(0,"not_computed")),0,new A.kk(),t.n)
m=t.g.a(o.h(0,"regions_gone"))
if(m==null)m=B.l
j=J.ad(m)
l=j.gK(m)?"":" Achtung: Das Blatt wird jetzt anders gelesen (nicht mehr da: "+j.B(m,", ")+"); \xbbR\xfcckg\xe4ngig\xab stellt den Stand davor wieder her."
j=A.b(o.h(0,"computed"))
p=A.b(o.h(0,"formula_cells"))
k=n>0?" "+A.b(n)+" nicht berechnet.":""
return"Mappe gerechnet: "+j+" von "+p+" Formelzellen."+k+l}return"Erledigt."},
bI(a,b,c,d,e,f,g,h){return new A.f(null,null,null,t.de.a(c),t.ov.a(f),a,new A.kh(this,b),g,e,!0,b.gdn(),d,h)},
ji(a,b,c,d,e,f,g){return this.bI(a,b,c,d,e,f,g,B.c)},
jg(a,b,c,d){return this.bI(a,b,B.d,null,c,null,d,B.c)},
d1(a,b){return this.bI(a,b,B.d,null,!1,null,null,B.c)},
jh(a,b,c,d){return this.bI(a,b,B.d,null,!1,null,c,d)},
jf(a,b,c){return this.bI(a,b,B.d,null,!1,null,null,c)},
fT(a,b,c){return this.bI(a,b,B.d,null,!1,null,c,B.c)},
kC(a){var s,r=this,q=A.S(r.gbW().a,t.j9),p=r.gbW().b
p=p==null?null:p.gjw()
if(p!=null)B.b.u(q,p)
B.b.u(q,r.gbW().d)
B.b.u(q,A.F_(r))
q=new A.kl().$1(q)
p=A.z(q)
s=A.X(new A.y(q,p.i("A(o.E)").a(new A.km(a)),p.i("y<o.E>")),t.q)
q=s==null
if(!q)s.r.$0()
return!q},
gbW(){var s=this.gbD()!=="read"?this.gfJ():A.Ly(this.gfJ())
return s},
gbD(){var s=this.r
s=s==null?null:s.h(0,"role")
return A.b(s==null?"manage":s)},
gfJ(){var s,r,q,p,o,n,m,l=this
l.cq.a8(0)
if(l.w==null)s=l.r==null?B.M:A.IG(l)
else if(l.e){r=A.It(l)
s=r}else{if(l.f!=null)r=A.I4(l)
else switch(l.c.b.a){case 0:if(l.x2!=null)r=A.II(l)
else r=l.ap!=null&&l.cn!=null?A.GW(l):A.Ia(l)
break
case 1:r=A.J0(l)
break
case 2:r=A.I2(l)
break
case 3:r=A.J9(l)
break
default:r=null}s=r}r=A.Iy(l)
q=A.ID(l)
p=l.w==null||l.e||l.c.b!==B.i?B.M:A.IF(l)
if(l.w==null)o=B.d
else{n=l.c.b
A:{if(B.E===n){o=A.IE(l)
break A}if(B.i===n||B.B===n){o=l.ap!=null?B.d:A.IH(l)
break A}if(B.F===n){o=B.d
break A}o=null}}m=A.S(l.ew,t.jT)
return new A.iO(r,q,p,s,o,m,l.bi>0)},
shW(a){this.ay=t.P.a(a)},
sjG(a){this.ch=t.p.a(a)},
sho(a){this.fr=t.Q.a(a)},
skw(a){this.fx=t.Q.a(a)},
sbX(a){this.k2=t.ak.a(a)},
sel(a){this.p2=t.Q.a(a)},
sdq(a){this.p3=t.Q.a(a)},
seO(a){this.RG=t.Q.a(a)},
sct(a){this.x1=t.ez.a(a)},
sdC(a){this.x2=t.bz.a(a)},
sdD(a){this.xr=t.Q.a(a)},
sdE(a){this.cn=t.Q.a(a)},
sj_(a){this.dg=t.bG.a(a)},
sb5(a){this.dh=t.Q.a(a)},
skU(a){this.bN=t.cR.a(a)},
shp(a){this.ev=t.bN.a(a)}}
A.ke.prototype={
$1(a){return this.a.$0()},
$S:136}
A.kf.prototype={
$1(a){return this.a.a7(A.b(A.be(a)),!0)},
$S:135}
A.kn.prototype={
$0(){var s=this.a
B.b.T(s.ew,this.b)
s.H()},
$S:0}
A.kr.prototype={
$1(a){t.hU.a(a)
return this.a.bB()},
$S:134}
A.kj.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:m=p.b
l=m.w
l=l==null?null:l.h(0,"version")
o=p.a
if(J.j(l,o.a.h(0,"version"))){s=1
break}m.db.a8(0)
m.dy=m.go=null
if(m.ap!=null){m.ap=null
m.aa("Der Verlauf hat sich inzwischen ge\xe4ndert.")}l=o.a.h(0,"by")
n=A.b(l==null?"":l)
if(n.length===0)l="Von anderer Stelle"
else l=n==="Agent"?"Vom Agenten":"Von "+n
m.aa(l+" ge\xe4ndert: "+A.bp(o.a.h(0,"what")))
s=3
return A.i(m.a5(),$async$$0)
case 3:s=m.x2!=null?4:5
break
case 4:m.aa("Daten haben sich ge\xe4ndert: Vorschau neu.")
s=6
return A.i(A.fW(m),$async$$0)
case 6:case 5:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.ki.prototype={
$0(){return this.a.ao(this.b)},
$S:1}
A.kg.prototype={
$1(a){A.be(a)
return A.x(t.N,t.z)},
$S:116}
A.kp.prototype={
$1(a){return t.P.a(a).h(0,"sheet")},
$S:110}
A.kq.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),B.b.gC(A.G(this.a.h(0,"members"))).h(0,"region"))},
$S:2}
A.ko.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.c)},
$S:2}
A.kk.prototype={
$2(a,b){return A.aS(a)+A.aS(t.P.a(b).h(0,"cells"))},
$S:38}
A.kh.prototype={
$0(){return this.a.aJ(this.b)},
$S:0}
A.kl.prototype={
hB(a){var s=this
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
return b.h2(s.$1(l.d))
case 9:q=6
break
case 7:q=l instanceof A.O?10:11
break
case 10:q=12
return b.h2(s.$1(l.b))
case 12:case 11:case 6:case 3:r.length===n||(0,A.p)(r),++m
q=2
break
case 4:return 0
case 1:return b.c=o.at(-1),3}}}},
$1(a){return new A.ce(this.hB(t.d7.a(a)),t.h9)},
$S:99}
A.km.prototype={
$1(a){t.q.a(a)
return a.a===this.a&&a.r!=null},
$S:55}
A.ly.prototype={
$1(a){var s=this.a,r=A.F(s)
return A.X(new A.y(s,r.i("A(1)").a(new A.lz(a)),r.i("y<1>")),t.N)},
$S:39}
A.lz.prototype={
$1(a){return A.n(a).toLowerCase()===B.a.v(this.a).toLowerCase()},
$S:8}
A.ls.prototype={
$0(){var s=this.b
return A.b0(s,new A.lr(this.a,s,this.c))},
$S:0}
A.lr.prototype={
$0(){var s,r=this.b.y,q=this.c.b,p=q.length
if(2>=p)return A.h(q,2)
s=q[2]
if(s==="enth\xe4lt"){if(3>=p)return A.h(q,3)
q=q[3]
q.toString}else{if(3>=p)return A.h(q,3)
q=A.b(s)+" "+A.b(q[3])}r.a.j(0,this.a.a,q)
return q},
$S:0}
A.lt.prototype={
$0(){var s=this.a
return A.b0(s,new A.lq(s,this.b))},
$S:0}
A.lq.prototype={
$0(){var s=this.a.y,r=this.b.b
if(1>=r.length)return A.h(r,1)
r=r[1]
r.toString
return s.c=r},
$S:0}
A.lu.prototype={
$0(){var s=this.a
return s.k(new A.lp(s,this.b))},
$S:0}
A.lp.prototype={
$0(){return A.aX(this.a,this.b,null)},
$S:12}
A.lv.prototype={
$0(){var s=this.a
return s.k(new A.lo(s,this.b,this.c))},
$S:0}
A.lo.prototype={
$0(){var s,r=this.a,q=r.c.c
q.toString
s=this.c.b
if(2>=s.length)return A.h(s,2)
s=s[2]
s.toString
return A.bZ(r,q,this.b,s)},
$S:1}
A.lE.prototype={
$3(a,b,c){var s,r,q,p,o,n,m=b.f
if(m.length===0||m==="+")return
s=a+m
m=b.r
if(m!=null)B.b.t(this.a,new A.ay(s,c,m))
for(m=b.d,r=m.length,q=s+" \u203a ",p=b.a==="book",o=0;o<m.length;m.length===r||(0,A.p)(m),++o){n=m[o]
this.$3(p?a:q,n,c)}},
$S:84}
A.lF.prototype={
$2(a,b){var s,r,q,p,o,n,m,l,k,j,i,h
t.d7.a(a)
for(s=a.length,r=this.a,q=t.fo,p=0;p<a.length;a.length===s||(0,A.p)(a),++p){o=a[p]
if(o instanceof A.f)r.$3("",o,b)
if(o instanceof A.O){n=o.a===B.ax?"Ebene":b
this.$2(o.b,n)}if(o instanceof A.dg&&o.d!=null)for(n=A.aO(o.a,0,q),m=J.a0(n.a),l=n.b,n=new A.a4(m,l,A.z(n).i("a4<1>")),k=o.d;n.m();){j=n.c
j=j>=0?new A.C(l+j,m.gp()):A.W(A.af())
i=j.b
j=J.a0(i.f?B.d:k.$2(-1,j.a))
h=i.a+" \u203a "
while(j.m())r.$3(h,j.gp(),"Spalte")}}},
$S:75}
A.lw.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.lA.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j
if(a.toLowerCase()===B.a.v(this.a).toLowerCase())return-1
s=B.a.aB(a.toLowerCase(),A.q("[^\\p{L}\\p{N}]+",!0,!1,!0))
r=A.F(s)
q=r.i("y<1>")
p=A.S(new A.y(s,r.i("A(1)").a(new A.lB()),q),q.i("o.E"))
for(s=this.b,r=s.length,o=0,n=0;n<s.length;s.length===r||(0,A.p)(s),++n){m=s[n]
q=m.length
l=q>=5?B.a.A(m,0,q-1):m
k=B.b.bP(p,new A.lC(m))
j=B.b.bP(p,new A.lD(l))
if(k<0&&j<0)return null
o+=k>=0?k:j+1}return o},
$S:72}
A.lB.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.lC.prototype={
$1(a){return B.a.E(A.n(a),this.a)},
$S:8}
A.lD.prototype={
$1(a){return B.a.E(A.n(a),this.a)},
$S:8}
A.lx.prototype={
$2(a,b){var s,r=t.bS
r.a(a)
r.a(b)
r=a.a
s=b.a
return r!==s?B.e.a6(r,s):B.e.a6(a.b,b.b)},
$S:71}
A.kN.prototype={
$1(a){var s,r,q,p,o
if(B.a.v(a).length===0)return
s=this.a
r=s.dg
q=A.F(r)
p=t.c4
o=A.X(new A.y(r,q.i("A(1)").a(new A.kL(a)),q.i("y<1>")),p)
if(o==null)o=A.X(A.E4(s,a),p)
if(o==null)s.a7("Dazu gibt es hier nichts: \xbb"+a+"\xab.",!0)
else o.c.$0()},
$S:4}
A.kL.prototype={
$1(a){return t.c4.a(a).a===this.a},
$S:66}
A.kM.prototype={
$2(a,b){var s,r,q,p,o=this.a
o.sj_(A.E4(o,a))
if(o.dg.length===0)o=null
else{s=A.c([],t.I)
for(o=o.dg,r=o.length,q=0;q<o.length;o.length===r||(0,A.p)(o),++q){p=o[q]
s.push(new A.C(p.a,p.b))}o=new A.cx(0,s)}return o},
$S:13}
A.ln.prototype={
$0(){var s=0,r=A.v(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6
var $async$$0=A.w(function(a7,a8){if(a7===1){o.push(a8)
s=p}for(;;)switch(s){case 0:a4=n.a
a5=a4.k1
if(a5==null){s=1
break}c=a4.gk7()
b=t.S
m=A.ag(c,0,A.aF(300,"count",b),A.F(c).c).b7(0)
l=null
p=4
c=a4.c
a=a5.a[1]
a0=a5.a[2]
a1=B.a.v(B.a.Y(B.a.v(a5.a[3]),A.q("^=",!0,!1,!1),""))
a2=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
a1=a2.b.test(a1)||B.a.q(a1,"pl.col(")?a1:A.Cd(a1,a4.gaf())
a2=t.z
s=7
return A.i(a4.a.$2("preview",A.e(["store",c.a,"region",a,"name",a0,"logic",a1,"rows",m],t.N,a2)),$async$$0)
case 7:k=a8
j=t.g.a(J.a5(k,"values"))
a1=a5.a[3]
if(j==null)i=null
else{i=A.x(b,a2)
for(c=A.aO(j,0,a2),a=J.a0(c.a),a0=c.b,c=new A.a4(a,a0,A.z(c).i("a4<1>"));c.m();){a2=c.c
h=a2>=0?new A.C(a0+a2,a.gp()):A.W(A.af())
g=null
f=null
e=h
g=e.a
f=e.b
a2=A.cU(m,g,b)
if(a2==null)a2=g
J.aM(i,a2,f)}i=i}l=new A.eG(a1,i,null)
p=2
s=6
break
case 4:p=3
a6=o.pop()
d=A.ae(a6)
l=new A.eG(a5.a[3],null,A.b(d))
s=6
break
case 3:s=2
break
case 6:i=a4.k1
i=i==null?null:i.a[3]
if(i!==a5.a[3]){s=1
break}a4.sbX(l)
a4.H()
case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$$0,r)},
$S:1}
A.lm.prototype={
$2(a,b){var s=t.bP
return B.e.a6(s.a(a).a,s.a(b).a)},
$S:68}
A.l5.prototype={
$0(){var s=this.a
return s.k(new A.l4(s,this.b))},
$S:0}
A.l4.prototype={
$0(){var s=this.b.a
return A.bZ(this.a,s[1],s[2],s[3])},
$S:1}
A.l6.prototype={
$0(){return A.E2(this.a,this.b)},
$S:0}
A.kv.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
if(p.p1===o)o=null
p.p1=o
if(p.ap!=null&&o!=="history"){p.sdE(null)
p.ap=null}s=2
return A.i(A.cR(p),$async$$0)
case 2:p.H()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.l3.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.kH.prototype={
$1(a){return a==="leer"?null:B.a.v(B.a.O(a,1))},
$S:39}
A.kI.prototype={
$4(a,b,c,d){var s,r,q,p,o=this,n=null
if(b!=="leer")s=B.a.E(b,"= ")&&!B.a.q(b," und ")
else s=!0
if(s){r=o.a
r=r==null?n:B.b.q(r,o.b.$1(b))
q=r===!0}else q=o.c===b
r=d===0?0:c/d
p=q?"Abw\xe4hlen":"Dazunehmen: auch diese Zeilen zeigen"
return new A.f(n,r,n,B.d,n,a,new A.kK(o.d,s,o.c,b,o.e,o.a,q,o.b),p,q,!0,n,A.b(c),B.c)},
$S:69}
A.kK.prototype={
$0(){var s=this,r=s.a
return A.b0(r,new A.kJ(s.b,s.c,s.d,r,s.e,s.f,s.r,s.w))},
$S:0}
A.kJ.prototype={
$0(){var s,r,q,p,o=this
if(!o.a){s=o.c
r=o.e
q=o.d.y
if(o.b===s)q.a.T(0,r)
else q.a.j(0,r,s)
return}s=A.c([],t.o)
r=o.f
if(r!=null)B.b.u(s,r)
r=o.w
q=o.c
if(o.r)B.b.T(s,r.$1(q))
else B.b.t(s,r.$1(q))
r=s.length
q=o.e
p=o.d.y
if(r===0)p.a.T(0,q)
else p.a.j(0,q,A.Lv(s))},
$S:0}
A.kz.prototype={
$2(a,b){A.aS(a)
t.P.a(b)
return A.aS(b.h(0,"n"))>a?A.aS(b.h(0,"n")):a},
$S:38}
A.kA.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.kB.prototype={
$1(a){return B.a.q(A.b(t.P.a(a).h(0,"value")).toLowerCase(),this.a)},
$S:2}
A.kC.prototype={
$1(a){var s=this.a
return A.b0(s,new A.ky(s,a))},
$S:4}
A.ky.prototype={
$0(){return this.a.df=this.b},
$S:0}
A.kD.prototype={
$0(){var s=this.a
return A.b0(s,new A.kx(s,this.b))},
$S:0}
A.kx.prototype={
$0(){return this.a.y.a.T(0,this.b)},
$S:0}
A.kE.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"n"),0)},
$S:2}
A.kF.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"n"),0)},
$S:2}
A.kG.prototype={
$0(){var s=this.a
return A.b0(s,new A.kw(s,this.b))},
$S:0}
A.kw.prototype={
$0(){return this.a.y.a.T(0,this.b)},
$S:0}
A.l1.prototype={
$1(a){var s,r=t.s,q=A.c([],r),p=A.cU(this.a,a,t.P)
if(p!=null){s=p.h(0,"by")
B.b.u(q,A.c([A.b(s==null?"":s),A.ks(p.h(0,"at"))],r))}return new A.y(q,t.k.a(new A.l2()),t.D).B(0,", ")},
$S:33}
A.l2.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.l0.prototype={
$1(a){var s,r="what"
t.P.a(a)
switch(a.h(0,"kind")){case"undo":s="Zur\xfcckgenommen: "+A.bp(a.h(0,r))
break
case"redo":s="Wiederholt: "+A.bp(a.h(0,r))
break
case"restore":s="Version \xbb"+B.a.Y(A.b(a.h(0,r)),"version ","")+"\xab wiederhergestellt"
break
case"outside":s="Dateien von au\xdfen \xfcbernommen"
break
default:s=A.bp(a.h(0,r))
break}return s},
$S:3}
A.kV.prototype={
$0(){var s=this.b
return s.k(new A.kU(this.a,s))},
$S:0}
A.kU.prototype={
$0(){var s=this.a
return this.b.L("redo",A.e(["steps",s.b+1],t.N,t.z),new A.kP(s))},
$S:6}
A.kP.prototype={
$1(a){var s,r
t.P.a(a)
s=this.a
r=s.b
return r===0?"Wiederholt: "+A.bp(s.a):""+(r+1)+" Schritte wiederholt."},
$S:3}
A.kW.prototype={
$0(){var s=this.a
return s.k(new A.kT(s))},
$S:0}
A.kT.prototype={
$0(){return A.dX(this.a,null,null)},
$S:1}
A.kX.prototype={
$0(){var s=this.b
return s.k(new A.kS(this.a,s))},
$S:0}
A.kS.prototype={
$0(){return A.dX(this.b,this.a.a+1,null)},
$S:1}
A.kY.prototype={
$1(a){return A.n(a).length!==0},
$S:8}
A.kZ.prototype={
$0(){var s=this.a
return s.k(new A.kR(s))},
$S:0}
A.kR.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:l=p.a
s=3
return A.i(l.b.aR("Name der Version (z. B. \xbbMonatsende\xab): Sie bleibt, auch wenn alte Schritte gehen."),$async$$0)
case 3:k=b
if(k==null||B.a.v(k).length===0){s=1
break}o=A.x(t.N,t.z)
o.j(0,"store",l.c.a)
n=B.a.v(k)
o.j(0,"name",n)
m=l.aT
if(m!=null)o.j(0,"by",m)
s=4
return A.i(l.R("mark",o),$async$$0)
case 4:l.aa("Version \xbb"+n+"\xab gespeichert.")
s=5
return A.i(l.a5(),$async$$0)
case 5:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.l_.prototype={
$0(){var s=this.a
return s.k(new A.kQ(s,this.b))},
$S:0}
A.kQ.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.i(o.b.ar("Version \xbb"+A.b(n.h(0,"name"))+"\xab wiederherstellen? Die Daten sind danach wie zu dieser Version; \xbbR\xfcckg\xe4ngig\xab nimmt das zur\xfcck."),$async$$0)
case 3:if(!b){s=1
break}s=4
return A.i(o.L("restore",A.e(["name",n.h(0,"name")],t.N,t.z),new A.kO(n)),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.kO.prototype={
$1(a){t.P.a(a)
return"Version \xbb"+A.b(this.a.h(0,"name"))+"\xab wiederhergestellt."},
$S:3}
A.lb.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.lk.prototype={
$1(a){var s=0,r=A.v(t.H),q=this
var $async$$1=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:s=2
return A.i(q.a.L("undo",A.e(["steps",a],t.N,t.z),new A.ll(a,q.b)),$async$$1)
case 2:return A.t(null,r)}})
return A.u($async$$1,r)},
$S:73}
A.ll.prototype={
$1(a){var s
t.P.a(a)
s=this.a
return s===1?"Zur\xfcckgenommen: "+A.bp(J.kc(this.b)):""+s+" Schritte zur\xfcckgenommen (\xbbWiederholen\xab holt sie wieder)."},
$S:3}
A.lc.prototype={
$0(){return this.a.k(new A.la(this.b,this.c))},
$S:0}
A.la.prototype={
$0(){return this.a.$1(this.b-1)},
$S:1}
A.ld.prototype={
$0(){return this.a.k(new A.l9(this.b,this.c))},
$S:0}
A.l9.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.le.prototype={
$0(){var s=this.a
return s.k(new A.l8(s))},
$S:0}
A.l8.prototype={
$0(){return A.dX(this.a,null,null)},
$S:1}
A.lf.prototype={
$0(){var s=this.a
return s.k(new A.l7(s,this.b,this.c))},
$S:0}
A.l7.prototype={
$0(){return A.dX(this.a,this.b,A.n(this.c.h(0,"name")))},
$S:1}
A.lg.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.lh.prototype={
$1(a){A.ac(a)},
$S:19}
A.lj.prototype={
$1(a){var s=A.cU(this.a,a,t.S)
if(s==null)s=a
if(typeof s!=="number")return s.cK()
return new A.cZ(A.b(s+1),null,!1,null)},
$S:62}
A.li.prototype={
$2(a,b){var s,r,q,p,o=this,n=null,m=o.a
if(!(a>=0&&a<m.length))return A.h(m,a)
m=m[a]
s=o.b
if(!(b>=0&&b<s.length))return A.h(s,b)
r=m.h(0,s[b])
m=A.cU(o.c,a,t.S)
if(m==null)m=a
if(!(b<s.length))return A.h(s,b)
q=new A.C(m,s[b])
s=A.aB(r)
m=o.d
p=m.V(q)?B.ab:B.A
if(m.V(q)){m=m.h(0,q)
m="vorher: "+A.b(m==null?"leer":m)}else m=n
return new A.b7(s,typeof r=="number",p,n,m,n,n,n,n)},
$S:32}
A.ok.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.c)},
$S:2}
A.oi.prototype={
$2(a,b){var s=this.a,r=A.F(s)
return A.X(new A.y(s,r.i("A(1)").a(new A.oj(a,b)),r.i("y<1>")),t.jh)},
$S:77}
A.oj.prototype={
$1(a){var s=this.a,r=t.jh.a(a).b.a,q=!1
if(s>=r[0])if(s<=r[2]){s=this.b
s=s>=r[1]&&s<=r[3]}else s=q
else s=q
return s},
$S:78}
A.oe.prototype={
$1(a){var s=this.a
return s.k(new A.od(s,this.b,this.c,a))},
$S:4}
A.od.prototype={
$0(){var s,r=this,q=r.a,p=r.b.h(0,"name"),o=r.d
if(B.a.E(o,"=")){o=B.a.O(o,1)
s=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
o="="+(s.b.test(o)||B.a.q(o,"pl.col(")?o:A.Cd(o,q.gaf()))}else o=A.hG(o,null)
s=t.N
return q.dU("set_cells",A.e(["sheet",p,"cells",A.c([A.e(["cell",r.c,"value",o],s,t.X)],t.ke)],s,t.z))},
$S:6}
A.og.prototype={
$1(a){return this.a.h(0,a)},
$S:79}
A.oh.prototype={
$2(a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=this,a2=null
if(a1.a.V(new A.C(a3,a4)))return a2
s=a1.b.h(0,new A.C(a3,a4))
r=s==null
if(r)q=B.a3
else{p=t.Y.a(a1.c.h(0,A.b(J.a5(s,4))))
q=p==null?B.a3:p}o=a1.d.$2(a3,a4)
p=o==null
n=p?a2:o.b
m=r?"":A.b(J.a5(s,2))
l=a1.e.h(0,new A.C(a3,a4))
k=J.j(q.h(0,"bold"),!0)
j=J.j(q.h(0,"italic"),!0)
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
c=b+a+a0+c}r=!r&&J.a5(s,3)!=null
b=J.j(a1.f,new A.C(a3,a4))
if(p)p=a2
else{p=o.a
a=p.h(0,"kind")
a0=B.C.h(0,a)
a=a0==null?A.b(a):a0
p=a+" "+A.b(p.h(0,"name"))}return new A.dw(m,k,j,i,h,g,e,f,d,c,r,b,p,new A.ob(a1.r,a3,a4))},
$S:80}
A.ob.prototype={
$0(){var s=this.a
s.go=new A.C(this.b,this.c)
s.H()},
$S:0}
A.of.prototype={
$0(){var s=this.b
return s.k(new A.oc(this.a,s))},
$S:0}
A.oc.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.b
p.fy=q.a.a+600
s=2
return A.i(A.je(p),$async$$0)
case 2:p.H()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.ox.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.c)},
$S:2}
A.oy.prototype={
$0(){return A.ji(this.a)},
$S:1}
A.oq.prototype={
$1(a){var s
t.P.a(a)
s=this.a.a
return"Tabelle "+s[1]+" erstellt: "+s[3]+"!"+s[2]+"."},
$S:3}
A.or.prototype={
$1(a){var s=this.a,r=this.b.a,q=A.I5(s,a,r[3])
s.f=new A.d5([r[0],r[1],q.b,q.a])
s.H()},
$S:4}
A.os.prototype={
$0(){var s=this.a,r=this.b.a,q=r[3],p=r[2]
s.f=new A.d5([!r[0],r[1],p,q])
s.H()},
$S:0}
A.ot.prototype={
$1(a){var s=this.a,r=this.b.a,q=r[3],p=r[2]
s.f=new A.d5([r[0],A.jl(s,a),p,q])
s.H()},
$S:4}
A.ou.prototype={
$0(){var s=this.a
s.f=null
s.H()},
$S:0}
A.ov.prototype={
$0(){var s=this.a
return s.k(A.I6(s))},
$S:0}
A.uK.prototype={
$0(){var s=0,r=A.v(t.H),q=1,p=[],o=this,n,m,l,k,j,i,h
var $async$$0=A.w(function(a,b){if(a===1){p.push(b)
s=q}for(;;)switch(s){case 0:q=3
m=o.b
l=o.a
k=o.c
s=6
return A.i(m.R("rows",A.e(["store",l.c,"region",l.b,"expand",A.vx(m),"view",l.a,"offset",k*300,"limit",300],t.N,t.z)),$async$$0)
case 6:n=b
j=m.c
if(j.a==l.c&&j.c==l.b&&m.Q.q(0,k)){m.z.j(0,k,new A.C(A.G(J.a5(n,"rows")),J.bn(t.j.a(J.a5(n,"index")),t.S)))
A.ER(m,n)}q=1
s=5
break
case 3:q=2
h=p.pop()
o.b.Q.T(0,o.c)
s=5
break
case 2:s=1
break
case 5:o.b.H()
return A.t(null,r)
case 1:return A.r(p.at(-1),r)}})
return A.u($async$$0,r)},
$S:1}
A.uJ.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:q.a.$0()
p=q.b
s=2
return A.i(A.cJ(p),$async$$0)
case 2:p.H()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.v8.prototype={
$1(a){var s,r,q
t.P.a(a)
s=A.bL(this.b)
r=this.c
q=r===1?"Wert ist":"Werte sind"
return"Spalte "+this.a+" ist jetzt "+s+"; "+(""+r+" "+q)+" leer."},
$S:3}
A.v9.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" ist jetzt "+this.b+"."},
$S:3}
A.uI.prototype={
$1(a){t.P.a(a)
return this.a+"."},
$S:3}
A.oI.prototype={
$2(a,b){var s,r
t.P.a(a)
s=this.a
r=this.b
return s.L("set_column",A.e(["region",s.c.c,"name",r,"set",a],t.N,t.z),new A.oJ(r,b))},
$S:34}
A.oJ.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": "+this.b+"."},
$S:3}
A.oE.prototype={
$0(){return this.a.k(new A.oD(this.b,this.c))},
$S:0}
A.oD.prototype={
$0(){return this.a.$2(A.e(["align",J.j(this.b.h(0,"align"),"left")?null:"left"],t.N,t.z),"Linksb\xfcndig")},
$S:1}
A.oF.prototype={
$0(){return this.a.k(new A.oC(this.b,this.c))},
$S:0}
A.oC.prototype={
$0(){return this.a.$2(A.e(["align",J.j(this.b.h(0,"align"),"center")?null:"center"],t.N,t.z),"Zentriert")},
$S:1}
A.oG.prototype={
$0(){return this.a.k(new A.oB(this.b,this.c))},
$S:0}
A.oB.prototype={
$0(){return this.a.$2(A.e(["align",J.j(this.b.h(0,"align"),"right")?null:"right"],t.N,t.z),"Rechtsb\xfcndig")},
$S:1}
A.oH.prototype={
$0(){return this.a.k(new A.oA(this.b,this.c))},
$S:0}
A.oA.prototype={
$0(){return this.a.$2(A.e(["wrap",!J.j(this.b.h(0,"wrap"),!0)||null],t.N,t.z),"Textumbruch")},
$S:1}
A.uW.prototype={
$2(a,b){var s,r,q,p,o=t.P
o.a(a)
s=this.a
r=s.c
q=this.b
o=A.S(this.c,o)
o.push(a)
p=t.N
return s.L("set_column",A.e(["region",r.c,"name",q,"set",A.e(["rules",o],p,t.p)],p,t.z),new A.uX(q,b))},
$S:34}
A.uX.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": "+this.b+"."},
$S:3}
A.uY.prototype={
$3(a,b,c){var s=0,r=A.v(t.H),q,p=this,o,n,m
var $async$$3=A.w(function(d,e){if(d===1)return A.r(e,r)
for(;;)switch(s){case 0:s=3
return A.i(p.a.b.a0(a,""),$async$$3)
case 3:m=e
if(m==null||B.a.v(m).length===0){s=1
break}o=B.a.v(m)
n=A.eT(o)
if(n==null)n='"'+A.a8(o,'"','""')+'"'
s=4
return A.i(p.b.$2(A.e(["kind","when","when","=[@"+p.c+"]"+b+A.b(n),"fill","#ffc7ce","color","#9c0006"],t.N,t.z),c+" "+o+" hervorgehoben"),$async$$3)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$3,r)},
$S:105}
A.uZ.prototype={
$0(){return this.a.k(new A.uV(this.b))},
$S:0}
A.uV.prototype={
$0(){return this.a.$2(A.e(["kind","bar","fill","#9ecae1"],t.N,t.z),"Datenbalken")},
$S:1}
A.v_.prototype={
$0(){return this.a.k(new A.uU(this.b))},
$S:0}
A.uU.prototype={
$0(){return this.a.$2(A.e(["kind","scale","colors",A.c(["#f8696b","#ffeb84","#63be7b"],t.s)],t.N,t.z),"Farbskala rot\u2013gelb\u2013gr\xfcn")},
$S:1}
A.v0.prototype={
$0(){return this.a.k(new A.uT(this.b))},
$S:0}
A.uT.prototype={
$0(){return this.a.$3("Zellen hervorheben, die gr\xf6\xdfer sind als:",">","gr\xf6\xdfer als")},
$S:1}
A.v1.prototype={
$0(){return this.a.k(new A.uS(this.b))},
$S:0}
A.uS.prototype={
$0(){return this.a.$3("Zellen hervorheben, die kleiner sind als:","<","kleiner als")},
$S:1}
A.v2.prototype={
$0(){return this.a.k(new A.uR(this.b))},
$S:0}
A.uR.prototype={
$0(){return this.a.$3("Zellen hervorheben, die gleich sind:","=","gleich")},
$S:1}
A.v3.prototype={
$0(){return this.a.k(new A.uQ(this.b))},
$S:0}
A.uQ.prototype={
$0(){return this.a.$2(A.e(["kind","duplicate","fill","#ffc7ce","color","#9c0006"],t.N,t.z),"doppelte Werte hervorgehoben")},
$S:1}
A.v4.prototype={
$0(){return this.a.k(new A.uP(this.b))},
$S:0}
A.uP.prototype={
$0(){return this.a.$2(A.e(["kind","top","n",10,"fill","#c6efce","color","#006100"],t.N,t.z),"obere 10 hervorgehoben")},
$S:1}
A.v5.prototype={
$0(){return this.a.k(new A.uO(this.b))},
$S:0}
A.uO.prototype={
$0(){return this.a.$2(A.e(["kind","top","n",10,"bottom",!0,"fill","#ffc7ce","color","#9c0006"],t.N,t.z),"untere 10 hervorgehoben")},
$S:1}
A.v6.prototype={
$0(){var s=this.a
return s.k(new A.uN(s,this.b,this.c))},
$S:0}
A.uN.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=3
return A.i(p.a.b.a0("Neue Regel: eine Formel der Zeile; wo sie WAHR ergibt, wird die Zelle hervorgehoben (z. B. =[@"+p.b+"]>1000):","="),$async$$0)
case 3:n=b
if(n==null||B.a.v(B.a.Y(B.a.v(n),"=","")).length===0){s=1
break}o=B.a.v(n)
s=4
return A.i(p.c.$2(A.e(["kind","when","when",o,"fill","#fff2cc","bold",!0],t.N,t.z),"Regel "+o),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.v7.prototype={
$0(){var s=this.a
return s.k(new A.uM(s,this.b))},
$S:0}
A.uM.prototype={
$0(){var s=this.a,r=this.b,q=t.N
return s.L("set_column",A.e(["region",s.c.c,"name",r,"set",A.e(["rules",null],q,t.b)],q,t.z),new A.uL(r))},
$S:6}
A.uL.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": keine Regeln mehr."},
$S:3}
A.pa.prototype={
hG(a){var s=0,r=A.v(t.H),q=this,p,o,n,m,l,k
var $async$$1=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:m=t.N
l=t.z
k=A.b_(q.a,m,l)
k.u(0,a)
k.hu(0,new A.pb())
p=q.b
o=p.c
n=q.c
s=2
return A.i(p.L("set_column",A.e(["region",o.c,"name",n,"set",A.e(["check",k.a===0?null:k],m,t.Q)],m,l),new A.pc(k,n)),$async$$1)
case 2:if(c!=null&&p.to>0){m=p.to
l=m===1?"Zeile verst\xf6\xdft":"Zeilen versto\xdfen"
p.aa(""+m+" "+l+" schon jetzt gegen eine Regel: Sie sind rot umrandet.")}return A.t(null,r)}})
return A.u($async$$1,r)},
$1(a){return this.hG(t.P.a(a))},
$S:23}
A.pb.prototype={
$2(a,b){A.n(a)
return b==null||J.j(b,!1)},
$S:61}
A.pc.prototype={
$1(a){var s,r
t.P.a(a)
s=this.a
r=this.b
return s.a===0?"Spalte "+r+" hat keine Regel mehr.":"Regel f\xfcr "+r+": "+A.FP(s)+"."},
$S:3}
A.p4.prototype={
$0(){return this.a.k(new A.p2(this.b,this.c))},
$S:0}
A.p2.prototype={
$0(){return this.a.$1(A.e(["required",!J.j(this.b.h(0,"required"),!0)],t.N,t.z))},
$S:1}
A.p5.prototype={
$0(){return this.a.k(new A.p1(this.b,this.c))},
$S:0}
A.p1.prototype={
$0(){return this.a.$1(A.e(["unique",!J.j(this.b.h(0,"unique"),!0)],t.N,t.z))},
$S:1}
A.p6.prototype={
$0(){var s=this,r=s.a
return r.k(new A.p0(r,s.b,s.c,s.d))},
$S:0}
A.p0.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:m=p.a
l=A.c([],t.s)
k=p.c
if(k.h(0,"min")!=null)l.push(A.b(k.h(0,"min")))
if(k.h(0,"max")!=null)l.push("bis "+A.b(k.h(0,"max")))
s=3
return A.i(m.b.a0("Erlaubte Werte von "+p.b+" (z. B. \xbb0 bis 100\xab, \xbbab 0\xab, \xbbbis 2026-12-31\xab):",B.b.B(l," ")),$async$$0)
case 3:o=b
if(o==null){s=1
break}n=A.q("^\\s*(?:ab\\s+)?([^\\s]+)?\\s*(?:bis\\s+([^\\s]+))?\\s*$",!0,!1,!1).X(B.a.v(o))
if(n==null){q=m.a7("\xbb"+o+"\xab ist kein Bereich: z. B. \xbb0 bis 100\xab.",!0)
s=1
break}m=new A.p3()
l=n.b
if(1>=l.length){q=A.h(l,1)
s=1
break}k=m.$1(l[1])
if(2>=l.length){q=A.h(l,2)
s=1
break}s=4
return A.i(p.d.$1(A.e(["min",k,"max",m.$1(l[2])],t.N,t.z)),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.p3.prototype={
$1(a){var s,r=a==null?null:A.eT(a)
A:{if(r==null){s=a
break A}if(r===B.f.aX(r)&&Math.abs(r)<1e15){s=B.f.aj(r)
break A}s=r
break A}return s},
$S:85}
A.p7.prototype={
$0(){var s=this,r=s.a
return r.k(new A.p_(r,s.b,s.c,s.d))},
$S:0}
A.p_.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:l=t.s
k=A.c([],l)
j=t.g.a(p.c.h(0,"among"))
j=J.a0(j==null?B.u:j)
while(j.m())k.push(A.b(j.gp()))
s=3
return A.i(p.a.b.a0("Erlaubte Werte von "+p.b+", mit Komma getrennt:",B.b.B(k,", ")),$async$$0)
case 3:o=b
if(o==null){s=1
break}l=A.c([],l)
for(k=o.split(","),j=k.length,n=0;n<j;++n){m=B.a.v(k[n])
if(m.length!==0)l.push(m)}s=4
return A.i(p.d.$1(A.e(["among",l.length===0?null:l],t.N,t.z)),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.p8.prototype={
$0(){var s=this.a
return s.k(new A.oZ(s,this.b,this.c))},
$S:0}
A.oZ.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=p.b.h(0,"when")
s=3
return A.i(p.a.b.a0("Regel als Formel der Zeile, die WAHR ergibt, wo die Zeile stimmt (z. B. =menge<=bestand):",A.b(o==null?"=":o)),$async$$0)
case 3:n=b
if(n==null){s=1
break}o=B.a.v(n)
s=4
return A.i(p.c.$1(A.e(["when",B.a.Y(o,A.q("^=\\s*$",!0,!1,!1),"").length===0?null:o],t.N,t.z)),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.p9.prototype={
$0(){var s=this.a
return s.k(new A.oY(s,this.b))},
$S:0}
A.oY.prototype={
$0(){var s=this.a,r=this.b,q=t.N
return s.L("set_column",A.e(["region",s.c.c,"name",r,"set",A.e(["check",null],q,t.b)],q,t.z),new A.oX(r))},
$S:6}
A.oX.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" hat keine Regel mehr."},
$S:3}
A.vy.prototype={
$1(a){var s
t.P.a(a)
if(J.j(a.h(0,"name"),this.a))s=a.h(0,"logic")!=null||a.h(0,"expr")!=null||J.j(a.h(0,"derived"),!0)
else s=!1
return s},
$S:2}
A.vw.prototype={
$0(){return A.bX(this.a)},
$S:12}
A.uB.prototype={
$1(a){return"\xbb"+A.b(t.P.a(a).h(0,"name"))+"\xab"},
$S:3}
A.oK.prototype={
$1(a){t.P.a(a)
return J.j(a.h(0,"name"),this.a)&&a.h(0,"derived")!=null},
$S:2}
A.oz.prototype={
$1(a){var s
t.P.a(a)
s=a.h(0,"recalculate")!=null?this.b.bl(a):""
return"Spalte "+this.a+" angelegt. "+s},
$S:3}
A.vv.prototype={
$1$at(a){return A.dD(this.a,a)},
$0(){return this.$1$at(null)},
$S:86}
A.tZ.prototype={
$1(a){t.P.a(a)
return"PivotTable \xbb"+this.a.a+"\xab angelegt: Felder anhaken (Text kommt in \xbbZeilen\xab, Zahlen in \xbbWerte\xab) oder in die Bereiche ziehen. Ein Doppelklick auf ihren Reiter benennt sie um."},
$S:3}
A.uD.prototype={
$1(a){t.P.a(a)
return J.j(a.h(0,"dtype"),"String")&&a.h(0,"logic")==null},
$S:2}
A.vn.prototype={
$1(a){var s=A.q("(^|_)(id|nr|nummer|no|number|jahr|year|monat|month|plz)$",!1,!1,!1)
return s.b.test(a)},
$S:8}
A.vo.prototype={
$4(a,b,c,d){var s,r,q
t.P.a(c)
t.Q.a(d)
s=t.N
r=A.x(s,t.z)
r.j(0,"source",this.a)
r.j(0,"group",A.c([a],t.s))
if(d!=null)r.j(0,"every",d)
q=this.b
r.j(0,"values",A.c([A.e(["name",A.cj("sum",B.b.gC(q)),"column",B.b.gC(q),"how","sum"],s,s)],t.r))
r.j(0,"sort",A.c([A.e(["column",b,"desc",b!==a],s,t.K)],t.ic))
r.j(0,"chart",c)
return r},
$3(a,b,c){return this.$4(a,b,c,null)},
$S:175}
A.vk.prototype={
$1(a){var s=this,r=s.b,q=t.aY.a(a).a
return!s.a.q(0,A.b(r.c.a)+"|"+s.c+"|"+q[0])&&!s.d.q(0,A.jl(r,q[2]).toLowerCase())},
$S:88}
A.vl.prototype={
$0(){var s=this.b
return s.k(new A.vj(this.a,s))},
$S:0}
A.vj.prototype={
$0(){var s=this.a
return A.c9(this.b,s.b,s.a)},
$S:1}
A.vm.prototype={
$0(){var s=this.b
s.bd("suggestions",A.b(s.c.a)+"|"+this.c+"|"+this.a.c,!0)
s.H()},
$S:0}
A.oU.prototype={
$1(a){return t.c0.a(a).b===this.a.h(0,"kind")},
$S:89}
A.oV.prototype={
$1(a){var s,r=A.q("^(\\d{4})-(\\d{2})-(\\d{2})",!0,!1,!1),q=a==null,p=r.X(A.b(q?"":a))
if(p==null)return q||J.j(a,"")?"(leer)":A.aB(a)
r=this.a
q=J.cf(r)
if(q.N(r,"year")){r=p.b
if(1>=r.length)return A.h(r,1)
r=r[1]
r.toString}else{r=q.N(r,"month")
q=p.b
s=q.length
if(r){if(2>=s)return A.h(q,2)
r=A.b(q[2])+"."+A.b(q[1])}else{if(3>=s)return A.h(q,3)
r=A.b(q[3])+"."+A.b(q[2])+"."+A.b(q[1])}}return r},
$S:14}
A.oW.prototype={
$1(a){return typeof a=="number"?a:0/0},
$S:91}
A.u_.prototype={
$2(a,b){var s
A.n(a)
s=!0
if(b!=null)if(!(t.j.b(b)&&J.cP(b)))s=typeof b=="string"&&b.length===0
return s},
$S:61}
A.u0.prototype={
$1(a){return"PivotTable neu berechnet. "+this.a.bl(t.P.a(a))},
$S:3}
A.vt.prototype={
$1(a){var s=this.a
return s.k(new A.vu(s,this.b,t.Q.a(a)))},
$S:92}
A.vu.prototype={
$0(){var s=A.b_(this.b,t.N,t.z)
s.j(0,"chart",this.c)
return A.bH(this.a,s)},
$S:1}
A.vp.prototype={
$0(){var s=this.b
return this.a.$1(A.e(["kind","bar","x",s.gC(s),"y",this.c],t.N,t.z))},
$S:0}
A.vq.prototype={
$0(){var s=this.b
return this.a.$1(A.e(["kind","line","x",s.gC(s),"y",this.c],t.N,t.z))},
$S:0}
A.vr.prototype={
$0(){return this.a.$1(A.e(["kind","spread","y",this.b],t.N,t.z))},
$S:0}
A.vs.prototype={
$0(){return this.a.$1(null)},
$S:0}
A.u5.prototype={
$0(){return A.dW(this.a,"query")},
$S:0}
A.uk.prototype={
$1(a){var s=this.a,r=A.F(s)
r=A.X(new A.y(s,r.i("A(1)").a(new A.ul(a)),r.i("y<1>")),t.P)
return A.G(r==null?null:J.a5(r,"columns"))},
$S:93}
A.ul.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.uo.prototype={
$1(a){var s,r,q,p=A.c([],t.s)
for(s=this.a.$1(a),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q)p.push(A.n(s[q].h(0,"name")))
return p},
$S:94}
A.uq.prototype={
$1(a){var s=this.a
return s.k(new A.ur(s,this.b,t.P.a(a)))},
$S:25}
A.ur.prototype={
$0(){var s=A.b_(this.b,t.N,t.z)
s.u(0,this.c)
return A.bH(this.a,s)},
$S:1}
A.um.prototype={
$1(a){var s,r,q,p,o=A.D3(this.a,t.N)
for(s=this.b,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q)o.t(0,A.b(s[q].h(0,"name")))
if(!o.q(0,a))return a
for(s=a+"_",p=2;;++p){r=s+p
if(!o.q(0,r))return r}},
$S:9}
A.u3.prototype={
$1(a){var s,r,q,p,o,n,m,l=this
if(B.b.q(l.a,a)){s=l.b
s=s.q(s,a)}else s=!0
if(s)return
s=t.N
r=A.x(s,t.z)
q=l.b
s=A.S(q,s)
s.push(a)
r.j(0,"group",s)
s=A.c([],t.t)
for(p=l.d,o=p.length,n=0;n<p.length;p.length===o||(0,A.p)(p),++n){m=p[n]
if(!J.j(m.h(0,"column"),a)||J.j(m.h(0,"how"),"count"))s.push(m)}r.j(0,"values",s)
if(q.gl(0)===0)r.j(0,"sort",null)
l.c.$1(r)},
$S:4}
A.u4.prototype={
$1(a){var s,r,q,p,o,n=this,m=a==="#"
if(!m)if(B.b.q(n.a,a)){s=n.b
s=s.q(s,a)}else s=!0
else s=!1
if(s)return
s=t.N
r=A.x(s,t.z)
q=n.d
p=A.S(q,t.P)
o=n.e
p.push(m?A.e(["name",o.$1(A.cj("count",null)),"how","count"],s,s):A.e(["name",o.$1(A.cj("sum",a)),"column",a,"how","sum"],s,s))
r.j(0,"values",p)
if(n.b.gl(0)===0&&q.length===0)r.j(0,"sort",null)
n.c.$1(r)},
$S:4}
A.up.prototype={
$1(a){var s,r,q,p,o,n=A.c([],t.s)
for(s=this.b,r=s.$ti,s=new A.R(s,s.gl(0),r.i("R<I.E>")),r=r.i("I.E");s.m();){q=s.d
if(q==null)q=r.a(q)
if(q!==a)n.push(q)}s=A.c([],t.t)
for(r=this.c,q=r.length,p=0;p<r.length;r.length===q||(0,A.p)(r),++p){o=r[p]
if(!J.j(o.h(0,"column"),a))s.push(o)}return this.a.$1(A.e(["group",n,"values",s],t.N,t.z))},
$S:4}
A.un.prototype={
$1(a){var s,r="name",q="column"
t.P.a(a)
if(a.h(0,"expr")!=null||J.j(a.h(0,"how"),"count"))s=A.b(a.h(0,r))
else if(J.j(a.h(0,r),A.cj(A.b(a.h(0,"how")),a.h(0,q))))s=A.b(a.h(0,r))
else{s=J.j(a.h(0,r),a.h(0,q))?"":A.b(a.h(0,r))+": "
s+=A.cj(A.b(a.h(0,"how")),a.h(0,q))}return s},
$S:3}
A.u6.prototype={
$1(a){return B.b.q(B.H,t.P.a(a).h(0,"dtype"))},
$S:2}
A.u7.prototype={
$1(a){return J.j(t.P.a(a).h(0,"dtype"),"String")},
$S:2}
A.uc.prototype={
$1(a){return this.a.$1(A.e(["source",a,"join",null,"group",null,"values",null,"filter",null,"filter_text",null,"sort",null],t.N,t.z))},
$S:4}
A.ud.prototype={
$1(a){var s,r,q,p,o,n,m,l=this
if(a.length===0)return l.a.$1(A.e(["join",null],t.N,t.z))
s=l.b
r=s.$1(a)
q=s.$1(l.c.h(0,"source"))
s=J.ad(r)
p=A.F(q)
o=t.N
n=A.X(new A.y(q,p.i("A(1)").a(s.gjN(r)),p.i("y<1>")),o)
p=n==null
m=p?B.b.gC(q):n
l.a.$1(A.e(["join",A.e(["table",a,"on",A.c([A.c([m,p?s.gC(r):n],t.s)],t.E)],o,t.K)],o,t.z))},
$S:4}
A.ue.prototype={
$1(a){var s=t.N,r=t.z,q=A.b_(this.b,s,r),p=this.c
q.j(0,"on",A.c([A.c([a,p.$ti.y[1].a(J.a5(p.a,1))],t.s)],t.E))
return this.a.$1(A.e(["join",q],s,r))},
$S:4}
A.uf.prototype={
$1(a){var s=t.N,r=t.z,q=A.b_(this.b,s,r),p=this.c
q.j(0,"on",A.c([A.c([p.$ti.y[1].a(J.a5(p.a,0)),a],t.s)],t.E))
return this.a.$1(A.e(["join",q],s,r))},
$S:4}
A.uh.prototype={
$1(a){var s,r,q
try{this.a.$1(A.e(["filter",A.FV(a,this.b),"filter_text",B.a.v(a)],t.N,t.z))}catch(r){q=A.ae(r)
if(t.lW.b(q)){s=q
this.c.a7(s.geG(),!0)}else throw r}},
$S:4}
A.ug.prototype={
$2(a,b){return A.Cu(a,b,new A.im(this.a,B.c1,B.N,this.b.gdt().d))},
$S:13}
A.ui.prototype={
$0(){var s,r,q=this,p=null,o=q.a,n=A.n(o.h(0,"name")),m=B.b.q(B.H,o.h(0,"dtype"))
o=q.b
s=o.q(o,n)||B.b.aO(q.c,new A.u1(n))
o=s?"\u2611":"\u2610"
if(s)r="Haken weg: aus \xbbZeilen\xab und \xbbWerte\xab nehmen"
else r=m?"Anhaken: in \xbbWerte\xab, als Summe. Oder in \xbbZeilen\xab ziehen.":"Anhaken: in \xbbZeilen\xab, eine Zeile je Wert. Oder in \xbbWerte\xab ziehen."
return new A.f("field."+n,p,n,B.d,p,o+" "+n,new A.u2(s,q.d,n,m,q.e,q.f),r,s,!1,p,p,B.c)},
$S:21}
A.u1.prototype={
$1(a){return J.j(t.P.a(a).h(0,"column"),this.a)},
$S:2}
A.u2.prototype={
$0(){var s,r=this
if(r.a)s=r.b.$1(r.c)
else{s=r.c
s=r.d?r.e.$1(s):r.f.$1(s)}return s},
$S:0}
A.uj.prototype={
$0(){var s,r,q,p,o=A.c([],t.s)
for(s=this.b,r=s.$ti,s=new A.R(s,s.gl(0),r.i("R<I.E>")),q=this.c,r=r.i("I.E");s.m();){p=s.d
if(p==null)p=r.a(p)
if(p!==q)o.push(p)}return this.a.$1(A.e(["group",o],t.N,t.z))},
$S:0}
A.u8.prototype={
$0(){var s,r,q,p,o,n,m=this,l=A.c([],t.t)
for(s=m.c,r=s.length,q=m.d,p=m.a,o=0;o<s.length;s.length===r||(0,A.p)(s),++o){n=s[o]
l.push(n===q?A.Gd(n,p.a):n)}return m.b.$1(A.e(["values",l],t.N,t.z))},
$S:0}
A.u9.prototype={
$0(){var s,r,q,p,o,n=A.c([],t.t)
for(s=this.b,r=s.length,q=this.c,p=0;p<s.length;s.length===r||(0,A.p)(s),++p){o=s[p]
if(o!==q)n.push(o)}return this.a.$1(A.e(["values",n],t.N,t.z))},
$S:0}
A.ua.prototype={
$1(a){return J.j(t.P.a(a).h(0,"how"),"count")},
$S:2}
A.ub.prototype={
$0(){return this.a.$1("#")},
$S:0}
A.tK.prototype={
$1(a){var s=this.a.y.b,r=A.F(s)
return A.X(new A.y(s,r.i("A(1)").a(new A.tL(a)),r.i("y<1>")),t.P)},
$S:58}
A.tL.prototype={
$1(a){return J.j(t.P.a(a).h(0,"column"),this.a)},
$S:2}
A.tO.prototype={
$1(a){var s=this.a,r=this.b
s.bd(a,r,!s.aM(a).q(0,r))
s.H()},
$S:4}
A.r3.prototype={
hH(a){var s=0,r=A.v(t.H),q=this,p,o
var $async$$1=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:p=q.a
o=A.x(t.N,t.z)
o.j(0,"store",p.c.a)
o.j(0,"region",p.c.c)
o.u(0,a)
s=2
return A.i(p.R("layout",o),$async$$1)
case 2:s=3
return A.i(p.a5(),$async$$1)
case 3:return A.t(null,r)}})
return A.u($async$$1,r)},
$1(a){return this.hH(t.P.a(a))},
$S:23}
A.r2.prototype={
$1(a){return t.P.a(a).h(0,"logic")!=null},
$S:2}
A.tP.prototype={
$1(a){var s
t.P.a(a)
s=a.h(0,"polars")
return s==null?a.h(0,"dtype"):s},
$S:57}
A.r1.prototype={
$2(a,b){var s,r,q
t.P.a(a)
s=A.k0(this.a.$1(a))
r=B.a.v(b)
q=a.h(0,"polars")
if(B.a.E(A.b(q==null?"":q),"Decimal")&&B.a.q(r,",")&&A.eT(r)!=null)return B.a.Y(A.a8(r,".",""),",",".")
if(s==null||r.length===0)return A.hG(b,A.a3(a.h(0,"dtype")))
q=A.KT(b,s)
return q==null?A.W("\xbb"+r+"\xab ist keiner der Werte von "+A.b(a.h(0,"name"))+": "+B.b.B(s,", ")+". (Weitere Werte: im Men\xfc der Spalte unter Typ.)"):q},
$S:100}
A.to.prototype={
$1(a){var s
t.P.a(a)
s=A.x(t.N,t.z)
if(this.a)s.j(0,"sheet",B.b.ga4(this.b).h(0,"sheet"))
s.u(0,a)
return s},
$0(){return this.$1(B.D)},
$S:101}
A.tp.prototype={
$2(a,b){var s,r,q,p,o,n
t.Q.a(b)
s=this.a
r=s.k1
if(r!=null&&a!==r.a[2]&&!this.b){r=r.a
q=B.e.aq(r[0],0,r[3].length)
p=A.GU(s,a,r[3])
o=r[3]
n=B.a.A(o,0,q)+p+B.a.O(o,q)
o=q+p.length
s.k1=new A.eH([o,r[1],r[2],n])
s.k3=new A.eF(o,++s.k4,n)
A.E3(s)
s.H()
return null}r=s.id
if((r==null?null:r.a[1])!==a)s.id=null
r=s.dx
s.dx=a
s.sho(b)
if(a!==r){s.k3=null
s.sbX(null)
s.k1=null
if(s.p1==="card")s.k(new A.tq(s))}if(s.p1==="inspect")s.k(new A.tr(s))
s.H()},
$1(a){return this.$2(a,null)},
$S:102}
A.tq.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.i(A.cR(p),$async$$0)
case 2:p.H()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.tr.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.i(A.h1(p),$async$$0)
case 2:p.H()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.pX.prototype={
$2(b9,c0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2=this,b3=null,b4="name",b5="logic",b6="^\\s*=?\\s*\\(?pl\\.",b7="pl.col(",b8={}
if(c0>=b2.a){s=b2.b
if(b9<s.at){r=A.bY(s,b9)
q=r==null?b3:r.b}else q=b3
return new A.b7("",!1,B.A,b3,b3,b3,q==null?b3:new A.q3(s,q),b3,b3)}s=b2.c
if(!(c0>=0&&c0<s.length))return A.h(s,c0)
p=s[c0]
o=A.n(p.h(0,b4))
s=b2.b
if(b9>=s.at){n=!0
if(b2.d)if(!b2.e.$1(p)){r=b2.f&&o==="sheet"
n=r}s=n?b3:new A.q4(s,b2.w,o,b2.x,p)
return new A.b7("",!1,B.A,b3,b3,new A.q5(b2.r,o),s,b3,b3)}m=A.bY(s,b9)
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
else{j=A.G(i.h(0,"exceptions"))
f=A.F(j)
g=A.X(new A.y(j,f.i("A(1)").a(new A.q6(b8)),f.i("y<1>")),t.P)}if(r)n=o!=="value"||h
else{n=!0
if(!(b2.f&&o==="sheet")){if(!J.j(i.h(0,"derived"),!0))if(h)j=!(g!=null&&g.h(0,b5)==null)
else j=!1
else j=n
n=j}}e=!1
if(h)if(g==null){j=!(b2.f&&o==="sheet")
e=j}d=r?A.n(b8.b.h(0,b4)):o
c=s.rx.h(0,new A.C(b8.a,o))
j=s.ry
b=j.h(0,new A.C(b8.a,o))
if(b==null)b=p.h(0,"of")==null?b3:j.h(0,new A.C(b8.a,A.b(p.h(0,"of"))))
j=t.Y.a(b2.Q.h(0,"style"))
a=J.j(j==null?b3:j.h(0,"banded"),!0)&&(b9&1)===1
if(e){j=i.h(0,b5)
f=A.b(j)
a0=A.q(b6,!0,!1,!1)
a1="= "+(a0.b.test(f)||B.a.q(f,b7)?A.b(j):A.bf(A.b(j),s.gaf(),!0,!0))}else if(k==null)a1=""
else{if(typeof k=="number")j=A.b1(k)
else if(A.dQ(k))j=A.aB(k)
else{if(typeof k=="string"){j=A.q("^(Date|Decimal)",!0,!1,!1)
f=A.b(b2.as.$1(i))
j=j.b.test(f)}else j=!1
j=j?A.hE(k,b2.as.$1(i)):A.b(k)}a1=j}j=b2.at
if(j!=null&&o===s.k1.a[2]&&j.V(b8.a))return new A.b7(A.aB(j.h(0,b8.a)),typeof j.h(0,b8.a)=="number",B.aw,b3,"Vorschau: Das erg\xe4be die Formel, die gerade getippt wird",new A.q7(b2.r,d,g),b3,b3,b3)
j=A.FW(k,i.h(0,"format"))
if(j==null)j=A.hE(k,b2.as.$1(i))
a2=n||r?b3:A.k0(b2.as.$1(i))
A:{f={}
f.a=null
a0=b3
if(a2!=null){f.a=a2
f=new A.q8(f,s)
break A}f=a0
break A}a0=g==null
a3=!a0
if(a3)a4=B.ab
else if(!h)a4=B.A
else if(!J.j(i.h(0,"state"),"kept"))a4=B.a9
else a4=s.gcP()?B.av:B.aa
a5=c==null
if(a5&&i.h(0,"align")==null&&b==null&&!a)a6=b3
else{a6=A.a3(i.h(0,"align"))
a7=b==null
a8=A.a3(a7?b3:b.h(0,"fill"))
if(a8==null)a8=a?"#eef3f9":b3
a9=A.a3(a7?b3:b.h(0,"color"))
b0=J.j(a7?b3:b.h(0,"bold"),!0)
b1=A.az(a7?b3:b.h(0,"bar"))
a7=b1==null?b3:b1
a6=new A.lY(a8,a9,b0,a7,!a5,a6)}if(!a5)a0="Verst\xf6\xdft gegen die Regel der Spalte: "+c
else if(h&&a0&&J.j(i.h(0,"state"),"kept")&&s.gcP()){a0=i.h(0,b5)
a3=A.b(a0)
a5=A.q(b6,!0,!1,!1)
a0="Noch der Wert vor der \xc4nderung: Diese Formel rechnet die Mappe (Formeln \u203a Neu berechnen). = "+(a5.b.test(a3)||B.a.q(a3,b7)?A.b(a0):A.bf(A.b(a0),s.gaf(),!0,!0))}else if(a3)if(g.h(0,b5)!=null){a0=g.h(0,b5)
a3=A.b(a0)
a5=A.q(b6,!0,!1,!1)
a0="Eigene Formel dieser Zeile: = "+(a5.b.test(a3)||B.a.q(a3,b7)?A.b(a0):A.bf(A.b(a0),s.gaf(),!0,!0))}else a0="Fester Wert in einer berechneten Spalte"
else if(h){a0=i.h(0,b5)
a3=A.b(a0)
a5=A.q(b6,!0,!1,!1)
a0="= "+(a5.b.test(a3)||B.a.q(a3,b7)?A.b(a0):A.bf(A.b(a0),s.gaf(),!0,!0))}else if(J.j(i.h(0,"derived"),!0)){a0=b2.ax
a0="Ergibt sich aus "+A.b(a0==null?b3:a0.h(0,"source"))+": dort \xe4ndern"}else a0=b3
r=n&&!e?b3:new A.q9(b8,a1,s,d,e,i,b2.x,r,o)
return new A.b7(j,typeof k=="number",a4,a6,a0,new A.qa(s,b9,o,b2.r,d,g),r,a1,f)},
$S:32}
A.q3.prototype={
$1(a){var s
if(B.a.v(a).length===0)return
s=this.a
s.k(new A.q2(a,s,A.ET(s),this.b))},
$S:4}
A.q2.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:m=q.a
s=B.a.E(B.a.bo(m),"=")||B.a.E(B.a.bo(m),"pl.")?2:4
break
case 2:s=5
return A.i(A.aX(q.b,q.c+" = "+B.a.Y(B.a.v(m),A.q("^=",!0,!1,!1),""),null),$async$$0)
case 5:s=3
break
case 4:p=q.b
o=q.c
s=8
return A.i(A.aX(p,o,null),$async$$0)
case 8:s=b?6:7
break
case 6:n=t.N
s=9
return A.i(A.bx(p,A.e(["set",A.c([A.e(["row",q.d,"column",o,"value",A.hG(m,null)],n,t.X)],t.ke)],n,t.z),null),$async$$0)
case 9:case 7:case 3:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.q5.prototype={
$0(){return this.a.$1(this.b)},
$S:0}
A.q4.prototype={
$1(a){var s,r=this
if(B.a.v(a).length===0)return
s=r.a
s.k(new A.q1(s,r.b,r.c,r.d,r.e,a))},
$S:4}
A.q1.prototype={
$0(){var s=this,r=t.N,q=t.z
return A.bx(s.a,A.e(["insert",A.e(["rows",A.c([s.b.$1(A.e([s.c,s.d.$2(s.e,s.f)],r,q))],t.t)],r,t.p)],r,q),null)},
$S:6}
A.q6.prototype={
$1(a){return J.j(t.P.a(a).h(0,"row"),this.a.a)},
$S:2}
A.q7.prototype={
$0(){return this.a.$2(this.b,this.c)},
$S:0}
A.q8.prototype={
$2(a,b){return A.Lx(a,b,this.a.a,new A.q0(this.b))},
$S:13}
A.q0.prototype={
$2(a,b){return A.Cu(a,b,this.a.gdt())},
$S:13}
A.qa.prototype={
$0(){var s=this
s.a.dy=new A.C(s.b,s.c)
s.d.$2(s.e,s.f)},
$S:0}
A.q9.prototype={
$1(a){var s,r,q,p=this
if(a===p.b)return
if(B.a.E(B.a.bo(a),"=")||B.a.E(B.a.bo(a),"pl.")){s=p.c
r=p.d
s.dx=r
s.k(new A.pY(s,r,a))
return}if(p.e){p.c.a7(p.d+" ist berechnet: Was hier steht, ist eine Formel und beginnt mit =. F\xfcr Werte im Men\xfc der Spalte \xbbIn Daten umwandeln\xab w\xe4hlen.",!0)
return}s=p.f
q=A.a3(s.h(0,"dtype"))
if(s.h(0,"of")!=null){r=p.c
r.k(new A.pZ(p.a,r,s,p.r,a))
return}r=p.c
r.k(new A.q_(p.a,r,p.w,a,q,p.x,p.r,s))},
$S:4}
A.pY.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.bZ(s,r,this.b,this.c)},
$S:1}
A.pZ.prototype={
$0(){var s=this,r=s.c,q=t.N,p=t.z
return A.bx(s.b,A.e(["set",A.c([A.e(["row",s.a.a,"column",r.h(0,"of"),"path",A.k5(A.c([A.b(r.h(0,"field"))],t.J)),"value",s.d.$2(r,s.e)],q,p)],t.t)],q,p),null)},
$S:6}
A.q_.prototype={
$0(){var s=this,r=s.a,q=s.d
if(s.c){r=r.b.h(0,"name")
r=A.e(["name",r,"value",A.hG(q,s.e==="String"?"String":"")],t.N,t.z)}else r=A.e(["row",r.a,"column",s.f,"value",s.r.$2(s.w,q)],t.N,t.X)
return A.bx(s.b,A.e(["set",A.c([r],t.ke)],t.N,t.z),null)},
$S:6}
A.tJ.prototype={
$3$add(a,b,c){var s=this.a
return A.b0(s,new A.tN(s,c,a,b))},
$2(a,b){return this.$3$add(a,b,!1)},
$S:103}
A.tN.prototype={
$0(){var s,r,q=this,p=q.a.y
if(q.b){s=p.b
r=A.F(s)
r=new A.y(s,r.i("A(1)").a(new A.tM(q.c)),r.i("y<1>"))
s=r}else s=B.ad
s=A.S(s,t.P)
r=q.d
if(r!=null)s.push(A.e(["column",q.c,"desc",r],t.N,t.z))
p.shS(0,s)},
$S:0}
A.tM.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"column"),this.a)},
$S:2}
A.tQ.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i=null
t.P.a(a)
s=A.n(a.h(0,"name"))
r=a.h(0,"polars")
q=A.b(r==null?a.h(0,"dtype"):r)
if(!this.a||a.h(0,"expr")!=null||J.j(a.h(0,"derived"),!0))return B.d
r=this.b
p=new A.tY(q,r,s)
o=A.c([],t.h)
for(n=this.c,m=0;m<10;++m){l={}
k=B.bB[m]
l.a=null
j=l.a=k.a
if(!n.$1(a)||B.b.q(B.bj,j))o.push(new A.f("type."+j,i,i,B.d,i,k.b,new A.tV(l,r,p),"In Polars: "+j,j===q,!1,i,i,B.c))}if(!n.$1(a))o.push(new A.f("enum.of",i,i,B.d,i,"Auswahl aus den Werten, die jetzt darin stehen (Enum)",new A.tW(r,s,p),"Die Spalte nimmt danach nur noch diese Werte an; beim Tippen gen\xfcgt der Anfang",A.k0(q)!=null,!1,i,i,B.c))
if(!n.$1(a))o.push(new A.f("other.type",i,i,B.d,i,"anderer Typ \u2026",new A.tX(r,s,q,p),i,!1,!1,i,i,B.c))
return o},
$S:104}
A.tY.prototype={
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
return A.i(A.ca(p.b),$async$$1)
case 7:c=!c
case 6:case 4:if(c){s=1
break}s=8
return A.i(A.ex(p.b,p.c,a),$async$$1)
case 8:case 1:return A.t(q,r)}})
return A.u($async$$1,r)},
$S:28}
A.tV.prototype={
$0(){return this.b.k(new A.tU(this.a,this.c))},
$S:0}
A.tU.prototype={
$0(){return this.b.$1(this.a.a)},
$S:1}
A.tW.prototype={
$0(){var s=this.a
return s.k(new A.tT(s,this.b,this.c))},
$S:0}
A.tT.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h,g
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:k=p.a
j=k.c
i=p.b
h=t.N
s=3
return A.i(k.R("profile",A.e(["store",j.a,"region",j.c,"column",i,"most",51],h,t.z)),$async$$0)
case 3:g=b
j=A.c([],t.s)
for(o=A.G(g.h(0,"top")),n=o.length,m=0;m<o.length;o.length===n||(0,A.p)(o),++m)j.push(A.b(o[m].h(0,"value")))
B.b.hT(j)
l=A.X(new A.y(j,t.k.a(new A.tR()),t.D),h)
h=j.length
if(h===0){q=k.a7("Die Spalte "+i+" ist leer: Eine Auswahl braucht Werte. Unter \xbbanderer Typ \u2026\xab l\xe4sst sie sich als Enum(a, b, c) schreiben.",!0)
s=1
break}if(h>50){q=k.a7("Die Spalte "+i+" hat mehr als 50 verschiedene Werte: Das ist keine Auswahl. F\xfcr viele Werte passt \xbbKategorie\xab.",!0)
s=1
break}if(l!=null){q=k.a7("\xbb"+l+"\xab enth\xe4lt ein Komma oder eine Klammer und kann kein Wert einer Auswahl sein.",!0)
s=1
break}s=4
return A.i(p.c.$1("Enum("+B.b.B(j,", ")+")"),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.tR.prototype={
$1(a){return B.a.q(A.n(a),A.q("[,()]",!0,!1,!1))},
$S:8}
A.tX.prototype={
$0(){var s=this,r=s.a
return r.k(new A.tS(r,s.b,s.c,s.d))},
$S:0}
A.tS.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.i(q.a.b.a0("Typ der Spalte "+q.b+" (jeder Polars-Typ, z. B. Int32, Decimal(10, 2), Datetime(us, Europe/Berlin), Enum(klein, mittel, gro\xdf), List(String), Struct(a: Int64, b: String)); ihre Werte werden umgewandelt:",q.c),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.i(q.d.$1(B.a.v(p)),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.qJ.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this,i=null,h=j.a&&!j.b&&!j.c,g=new A.r_(h),f=A.b(j.d.h(0,"name")),e=A.c([],t.G)
for(s=j.e,r=A.aO(s,0,t.P),q=J.a0(r.a),p=r.b,r=new A.a4(q,p,A.z(r).i("a4<1>")),o=j.f,n=j.r,m=j.w;r.m();){l={}
k=r.c
k=k>=0?new A.C(p+k,q.gp()):A.W(A.af())
l.a=l.b=null
l.b=k.a
l.a=k.b
e.push(new A.qY(l,o,h,n,m,g,s).$0())}f=A.c([new A.k("Entwurf von "+f+": je Spalte eine Zeile. Die Daten bleiben, wie sie sind.",B.k,i,i),new A.bc(B.bq,e,!0)],t.T)
if(h)f.push(new A.f("design.add",i,i,B.d,i,"+ Spalte \u2026",new A.qZ(n),"Eine neue Spalte am Ende",!1,!1,i,i,B.c))
return f},
$S:106}
A.r_.prototype={
$4$tip(a,b,c,d){var s=null
t.eF.a(c)
return this.a?new A.av(s,s,s,!1,s,s,a,new A.r0(a,c),b,d,!1,!1,!1):new A.k(a,B.c,s,s)},
$3(a,b,c){return this.$4$tip(a,b,c,null)},
$S:107}
A.r0.prototype={
$1(a){return a===this.a?null:this.b.$1(a)},
$S:4}
A.qY.prototype={
$0(){var s,r,q,p,o=this,n=null,m=o.a,l=A.n(m.a.h(0,"name")),k=o.b.$1(m.a),j=A.a3(m.a.h(0,"logic")),i=t.T,h=A.c([],i),g=o.c
if(g&&!J.j(m.a.h(0,"derived"),!0))h.push(new A.av(n,n,n,!1,n,n,l,new A.qS(l,o.d),"Name",n,!1,!1,!1))
else h.push(new A.k(l,B.n,n,n))
s=J.aq(k)
r=o.e
q=m.a
if(s!==0)h.push(new A.f("design.type",n,n,k,n,A.bL(r.$1(q)),n,"In Polars: "+A.b(r.$1(m.a)),!1,!1,n,n,B.c))
else h.push(new A.k(A.bL(r.$1(q)),B.c,n,n))
s=o.f
r=j==null
if(r){q=A.a3(m.a.h(0,"expr"))
if(q==null)q=""}else{q=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
p="="+(q.b.test(j)||B.a.q(j,"pl.col(")?j:A.bf(j,o.d.gaf(),!0,!0))
q=p}p=o.d
h.push(s.$4$tip(q,"Formel",new A.qT(p,l),"Mit = eine Formel wie in Excel, mit pl. ein Ausdruck von Polars; leer: Werte"))
q=m.a.h(0,"format")
h.push(s.$4$tip(A.b(q==null?"":q),"Standard",new A.qU(p,l),'Ein Zahlenformat, wie Excel es schreibt: #,##0.00 "\u20ac", 0.0%, dd.mm.yyyy'))
if(g&&r&&m.a.h(0,"expr")==null){r=m.a.h(0,"check")==null?"keine":A.FP(t.f.a(m.a.h(0,"check")).G(0,t.N,t.z))
h.push(new A.f("design.check",n,n,A.ES(p,m.a),n,r,n,"Daten\xfcberpr\xfcfung: was in die Spalte darf",!1,!1,n,n,B.c))}else h.push(B.G)
r=m.a.h(0,"about")
h.push(s.$3(A.b(r==null?"":r),"Was die Spalte enth\xe4lt",new A.qV(p,l)))
i=A.c([],i)
if(g&&m.b>0)i.push(new A.f("design.up",n,n,B.d,n,"\u2191",new A.qW(m,p,l),"Eine Stelle nach vorn",!1,!1,n,n,B.c))
if(g&&m.b<o.r.length-1)i.push(new A.f("design.down",n,n,B.d,n,"\u2193",new A.qX(m,p,l),"Eine Stelle nach hinten",!1,!1,n,n,B.c))
h.push(new A.O(B.j,i,n))
return new A.aU(h,!1)},
$S:29}
A.qS.prototype={
$1(a){var s=B.a.v(a),r=this.a
if(s===r||s.length===0)s=null
else{s=this.b
r=s.k(new A.qR(s,r,a))
s=r}return s},
$S:4}
A.qR.prototype={
$0(){return A.ew(this.a,this.b,B.a.v(this.c))},
$S:1}
A.qT.prototype={
$1(a){var s=this.a
return s.k(new A.qQ(s,this.b,a))},
$S:4}
A.qQ.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.bZ(s,r,this.b,this.c)},
$S:1}
A.qU.prototype={
$1(a){var s=this.a
return s.k(new A.qP(s,this.b,a))},
$S:4}
A.qP.prototype={
$0(){var s=this.a,r=s.c,q=this.b,p=this.c,o=B.a.v(p)
if(o.length===0)o=null
return s.L("set_format",A.e(["region",r.c,"name",q,"format",o],t.N,t.z),new A.qL(q,p))},
$S:6}
A.qL.prototype={
$1(a){var s
t.P.a(a)
s=B.a.v(this.b)
if(s.length===0)s="Standard"
return"Spalte "+this.a+": "+s+"."},
$S:3}
A.qV.prototype={
$1(a){var s=this.a
return s.k(new A.qO(s,this.b,a))},
$S:4}
A.qO.prototype={
$0(){var s,r=this.a,q=r.c,p=this.b,o=B.a.v(this.c)
if(o.length===0)o=null
s=t.N
return r.L("set_column",A.e(["region",q.c,"name",p,"set",A.e(["about",o],s,t.u)],s,t.z),new A.qK(p))},
$S:6}
A.qK.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" beschrieben."},
$S:3}
A.qW.prototype={
$0(){var s=this.b
return s.k(new A.qN(this.a,s,this.c))},
$S:0}
A.qN.prototype={
$0(){return A.dE(this.b,this.c,this.a.b-1)},
$S:1}
A.qX.prototype={
$0(){var s=this.b
return s.k(new A.qM(this.a,s,this.c))},
$S:0}
A.qM.prototype={
$0(){return A.dE(this.b,this.c,this.a.b+1)},
$S:1}
A.qZ.prototype={
$0(){var s=this.a
return s.k(A.EV(s))},
$S:0}
A.ts.prototype={
$2(a,b){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=null
t.P.a(a)
s=A.n(a.h(0,"name"))
r=A.ci(h.a.$1(a)).a
q=h.b
p=q.as
o=p==null?g:p.gcC()
A:{n=g
p=!1
if(t.kp.b(o)){m=o.a
l=m[2]
n=m[3]
p=l<=b&&b<=n&&n>l}else l=g
if(p){p=A.c([],t.s)
m=h.d
if(typeof n!=="number")return A.hC(n)
k=h.c
j=l
for(;;){if(!(j<=n&&j<k))break
if(!(j>=0&&j<m.length))return A.h(m,j)
p.push(A.n(m[j].h(0,"name")));++j}break A}p=A.c([s],t.s)
break A}i=p.length>1?B.b.B(p,", "):s
m=t.h
k=A.c([],m)
if(r==="Struct")k.push(new A.f("reshape.unnest",g,g,B.d,g,"Struktur in Spalten aufl\xf6sen",new A.tB(q,s),g,!1,!1,g,g,B.c))
if(r==="List"||r==="Array")k.push(new A.f("reshape.explode",g,g,B.d,g,"Liste in Zeilen aufl\xf6sen",new A.tC(q,s),g,!1,!1,g,g,B.c))
if(J.j(a.h(0,"dtype"),"String"))B.b.u(k,A.c([new A.f("reshape.split.columns",g,g,B.d,g,"Spalte teilen \u2026",new A.tD(q,s),g,!1,!1,g,g,B.c),new A.f("reshape.split.list",g,g,B.d,g,"Text in Liste teilen \u2026",new A.tE(q,s),g,!1,!1,g,g,B.c)],m))
k.push(new A.f("reshape.implode",g,g,B.d,g,"Zeilen zu Listen zusammenfassen",new A.tF(q,p,i),"Je Wert von "+i+" eine Zeile, die \xfcbrigen Spalten als Listen ihrer Werte",!1,!1,g,g,B.c))
k.push(new A.f("reshape.unpivot",g,g,B.d,g,"Spalten entpivotieren",new A.tG(q,p,i),"Die Spalten "+i+" als Zeilen: ihr Name in \xbbAttribut\xab, ihr Wert in \xbbWert\xab",!1,!1,g,g,B.c))
k.push(new A.f("reshape.pivot",g,g,B.d,g,"Spalte pivotieren \u2026",new A.tH(q,s,h.e),g,!1,!1,g,g,B.c))
if(p.length>1)k.push(new A.f("reshape.nest",g,g,B.d,g,"Spalten zu Struktur zusammenfassen \u2026",new A.tI(q,i,p),g,!1,!1,g,g,B.c))
return k},
$S:109}
A.tB.prototype={
$0(){var s=this.a
return s.k(new A.tA(s,this.b))},
$S:0}
A.tA.prototype={
$0(){var s=this.b
return A.by(this.a,A.e(["op","unnest","column",s],t.N,t.z),"Die Felder von "+s+" sind jetzt Spalten")},
$S:1}
A.tC.prototype={
$0(){var s=this.a
return s.k(new A.tz(s,this.b))},
$S:0}
A.tz.prototype={
$0(){var s=this.b
return A.by(this.a,A.e(["op","explode","column",s],t.N,t.z),"Je Element von "+s+" eine Zeile")},
$S:1}
A.tD.prototype={
$0(){var s=this.a
return s.k(new A.ty(s,this.b))},
$S:0}
A.ty.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.i(o.b.a0("Spalte "+n+" teilen an:",","),$async$$0)
case 3:m=b
if(m==null||m.length===0){s=1
break}s=4
return A.i(A.by(o,A.e(["op","split","column",n,"sep",m,"into","columns"],t.N,t.z),n+" ist in Spalten geteilt"),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.tE.prototype={
$0(){var s=this.a
return s.k(new A.tx(s,this.b))},
$S:0}
A.tx.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.i(o.b.a0("Text von "+n+" teilen an:",","),$async$$0)
case 3:m=b
if(m==null||m.length===0){s=1
break}s=4
return A.i(A.by(o,A.e(["op","split","column",n,"sep",m,"into","list"],t.N,t.z),n+" ist jetzt eine Liste"),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.tF.prototype={
$0(){var s=this.a
return s.k(new A.tw(s,this.b,this.c))},
$S:0}
A.tw.prototype={
$0(){return A.by(this.a,A.e(["op","implode","by",this.b],t.N,t.z),"Je Wert von "+this.c+" eine Zeile; die anderen Spalten sind Listen")},
$S:1}
A.tG.prototype={
$0(){var s=this.a
return s.k(new A.tv(s,this.b,this.c))},
$S:0}
A.tv.prototype={
$0(){var s=0,r=A.v(t.H),q=this
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.i(A.by(q.a,A.e(["op","unpivot","on",q.b,"variable","Attribut","value","Wert"],t.N,t.z),q.c+" sind jetzt Zeilen (Attribut, Wert)"),$async$$0)
case 2:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.tH.prototype={
$0(){var s=this.a
return s.k(new A.tu(s,this.b,this.c))},
$S:0}
A.tu.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:j=p.a
i=p.b
h=[]
for(o=p.c,n=o.length,m=0;m<o.length;o.length===n||(0,A.p)(o),++m){l=o[m]
if(!J.j(l.h(0,"name"),i))h.push(l.h(0,"name"))}o=t.z
h=A.CZ(h,o)
h=h==null?null:J.bo(h)
if(h==null)h=""
s=3
return A.i(j.b.a0("Spalte "+i+" pivotieren: Welche Spalte liefert die Werte?",h),$async$$0)
case 3:k=b
if(k==null||B.a.v(k).length===0){s=1
break}s=4
return A.i(A.by(j,A.e(["op","pivot","on",i,"values",B.a.v(k)],t.N,o),"Je Wert von "+i+" eine Spalte"),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.tI.prototype={
$0(){var s=this.a
return s.k(new A.tt(s,this.b,this.c))},
$S:0}
A.tt.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:n=p.a
m=p.b
l=p.c
s=3
return A.i(n.b.a0("Name der Struktur aus "+m+":",B.b.gC(l)),$async$$0)
case 3:k=b
if(k==null||B.a.v(k).length===0){s=1
break}o=B.a.v(k)
s=4
return A.i(A.by(n,A.e(["op","nest","columns",l,"into",o],t.N,t.z),m+" sind jetzt die Struktur "+o),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.r4.prototype={
$2(b6,b7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=this,b0="name",b1=null,b2="Felder zuklappen",b3="column.close",b4="dtype",b5="Umbenennen \u2026"
A.J(b6)
A.J(b7)
if(b6<0){if(b7<0||b7>=a9.a)return B.d
s=a9.b
if(!(b7>=0&&b7<s.length))return A.h(s,b7)
r=s[b7]
q=A.n(r.h(0,b0))
p=a9.c.$1(q)
o=r.h(0,"of")==null
n=B.b.q(a9.d,q)
m=a9.e&&!a9.f&&o
l=J.j(r.h(0,"derived"),!0)
k=!l
j=a9.r
i=A.F(j)
h=A.X(new A.y(j,i.i("A(1)").a(new A.rJ(q)),i.i("y<1>")),t.P)
g=new A.tn(a9.w)
i=a9.x
f=p==null
e=!f
d=e&&!J.j(p.h(0,"desc"),!0)
c=t.h
d=A.c([new A.f("sort.up",b1,b1,B.d,b1,"Von A bis Z sortieren",new A.rK(i,q),b1,d,!1,b1,b1,B.c),new A.f("sort.down",b1,b1,B.d,b1,"Von Z bis A sortieren",new A.rL(i,q),b1,J.j(f?b1:p.h(0,"desc"),!0),!1,b1,b1,B.c)],c)
if(e)d.push(new A.f("unsort",b1,b1,B.d,b1,"Sortierung aufheben",new A.rW(i,q),b1,!1,!1,b1,b1,B.c))
if(!o)B.b.u(d,A.c([B.z,new A.f(b3,b1,b1,B.d,b1,b2,new A.t6(a9.y,r),"Die Felder von "+A.b(r.h(0,"of"))+" wieder in einer Spalte",!1,!1,b1,b1,B.c)],c))
i=r.h(0,"polars")
if(A.eQ(i==null?r.h(0,b4):i)!=null&&o&&!a9.f){i=n?b2:"Felder aufklappen"
f=n?b3:"column.open"
e=n?"Die Felder wieder in einer Spalte":"Jedes Feld als eigene Spalte daneben: zu lesen, zu \xe4ndern, zu filtern und zu sortieren; die Daten bleiben, wie sie sind"
B.b.u(d,A.c([B.z,new A.f(f,b1,b1,B.d,b1,i,new A.th(a9.y,q,n),e,!1,!1,b1,b1,B.c)],c))}if(!a9.f&&o){o=a9.y
i=A.c([B.z,new A.f("filter.values",b1,b1,B.d,b1,"Nach Werten filtern \u2026",new A.ti(o,a9.z,q),"Neben den Daten die Werte der Spalte mit ihrer Anzahl: ankreuzen, was gezeigt wird",!1,!1,b1,b1,B.c)],c)
if(B.b.q(B.H,r.h(0,b4)))B.b.u(i,A.c([new A.f("greater.than",b1,b1,B.d,b1,"Gr\xf6\xdfer als \u2026",new A.tj(o,q),b1,!1,!1,b1,b1,B.c),new A.f("less.than",b1,b1,B.d,b1,"Kleiner als \u2026",new A.tk(o,q),b1,!1,!1,b1,b1,B.c),new A.f("between",b1,b1,B.d,b1,"Zwischen \u2026",new A.tl(o,q),b1,!1,!1,b1,b1,B.c)],c))
if(B.b.q(B.az,r.h(0,b4)))for(b=0;b<3;++b){f={}
e=B.bw[b]
f.a=null
f.a=e.b
i.push(new A.f(b1,b1,b1,B.d,b1,e.a,new A.tm(f,o,q),b1,o.y.a.h(0,q)===f.a,!1,b1,b1,B.c))}if(o.y.a.V(q))i.push(new A.f("unfilter",b1,b1,B.d,b1,"Filter l\xf6schen",new A.rM(o,q),b1,!1,!1,b1,b1,B.c))
B.b.u(d,i)}o=a9.Q
i=o===b7+1?"Fixierung l\xf6sen":"Bis hier fixieren"
f=a9.y
d.push(new A.f(b1,b1,b1,B.d,b1,i,new A.rN(f,a9.as,o,b7),"Die Spalten bis zu dieser bleiben beim seitlichen Rollen stehen",!1,!1,b1,b1,B.c))
if(m){if(a9.at){o=a9.ax
o=!o.gK(o)}else o=!1
o=!o}else o=!1
if(o)d.push(new A.f("group.by",b1,b1,B.d,b1,"Gruppieren nach "+q+" \u2026",new A.rO(f,a9.ay,q,s),"Eine neue Tabelle: je Wert von "+q+" eine Zeile mit den Summen der Zahlenspalten. Sie folgt dieser Tabelle.",!1,!1,b1,b1,B.c))
s=a9.at
if(s&&l){o=A.c([B.z],c)
l=a9.ax
if(l.q(l,q))o.push(new A.f("ungroup",b1,b1,B.d,b1,"Gruppierung aufheben",new A.rP(f,g,l,q),b1,!1,!1,b1,b1,B.c))
else if(h!=null){l=A.c([],c)
if(h.h(0,"expr")==null){i=A.c([],c)
for(b=0;b<8;++b){e={}
a=B.Z[b]
e.a=null
e.a=a.a
i.push(new A.f(b1,b1,b1,B.d,b1,a.b,new A.rQ(e,f,g,j,h,q),b1,J.j(h.h(0,"how"),e.a),!1,b1,b1,B.c))}l.push(new A.f("sum.as",b1,b1,i,b1,"Werte zusammenfassen nach",b1,b1,!1,!1,b1,b1,B.c))}l.push(new A.f("rename",b1,b1,B.d,b1,b5,new A.rR(f,q,g,j,h),b1,!1,!1,b1,b1,B.c))
l.push(new A.f("out.of.derive",b1,b1,B.d,b1,"Feld entfernen",new A.rS(f,g,j,h),b1,!1,!1,b1,b1,B.c))
B.b.u(o,l)}B.b.u(d,o)}if(m&&k){o=A.c([B.z],c)
s=!s
if(s)o.push(new A.f("insert.left",b1,b1,B.d,b1,"Spalte links einf\xfcgen \u2026",new A.rT(f,b7),b1,!1,!1,b1,b1,B.c))
if(s)o.push(new A.f("insert.right",b1,b1,B.d,b1,"Spalte rechts einf\xfcgen \u2026",new A.rU(f,b7),b1,!1,!1,b1,b1,B.c))
o.push(new A.f("rename",b1,b1,B.d,b1,b5,new A.rV(f,q),b1,!1,!1,b1,b1,B.c))
a0=a9.ch.$1(r)
l=J.aq(a0)
if(l!==0)o.push(new A.f("type",b1,b1,a0,b1,"Datentyp",b1,b1,!1,!1,b1,b1,B.c))
o.push(new A.f("align",b1,b1,A.I7(f,r),b1,"Ausrichtung",b1,b1,!1,!1,b1,b1,B.c))
o.push(new A.f("cond.format",b1,b1,A.Il(f,r),b1,"Bedingte Formatierung",b1,"Zellen nach ihrem Wert hervorheben, wie in Excel: Datenbalken, Farbskalen, Regeln",!1,!1,b1,b1,B.c))
l=a9.CW
if(!l.$1(r))o.push(new A.f("data.check",b1,b1,A.ES(f,r),b1,"Daten\xfcberpr\xfcfung",b1,"Was in die Spalte darf, wie in Excels Daten\xfcberpr\xfcfung: Pflichtfeld, eindeutig, Bereich, Liste, Formel",!1,!1,b1,b1,B.c))
if(s&&!l.$1(r))o.push(new A.f("reshape",b1,b1,a9.cx.$2(r,b7),b1,"Umformen",b1,"Die Tabelle aus sich selbst neu bauen, wie in Power Query: Strukturen, Listen, Texte, Spalten und Zeilen",!1,!1,b1,b1,B.c))
if((!f.gP()||A.bW(f,f.c.c))&&B.b.q(B.H,r.h(0,b4))){j=A.c([],c)
for(b=0;b<7;++b){i={}
e=B.bJ[b]
i.a=i.b=null
a1=e.a
i.b=a1
i.a=e.b
j.push(new A.f(b1,b1,b1,B.d,b1,a1,new A.rX(i,f,q),b1,J.j(r.h(0,"format"),i.a),!1,b1,b1,B.c))}j.push(new A.f("other.format",b1,b1,B.d,b1,"Weitere Zahlenformate \u2026",new A.rY(f,q,r),b1,!1,!1,b1,b1,B.c))
o.push(new A.f("format",b1,b1,j,b1,"Zahlenformat",b1,b1,!1,!1,b1,b1,B.c))}if(s){j=a9.cy
a2=A.eQ(j.$1(r))
a3={}
a3.a=null
if(a2!=null){a3.a=a2
j=A.c([],t.s)
for(i=a3.a,e=i.length,a=q+"_",b=0;b<i.length;i.length===e||(0,A.p)(i),++b)j.push(a+i[b].a)
o.push(new A.f("fields.as.columns",b1,b1,B.d,b1,"Felder als Spalten",new A.rZ(a3,f,q),"Je Feld eine berechnete Spalte ("+B.b.B(j,", ")+"): Sie lassen sich filtern, sortieren und in Formeln nennen",!1,!1,b1,b1,B.c))}else if(B.b.q(B.br,A.ci(j.$1(r)).a)){j="Eine berechnete Spalte "+q
B.b.u(o,A.c([new A.f("count.as.column",b1,b1,B.d,b1,"Anzahl der Elemente als Spalte",new A.t_(f,q),j+"_anzahl: wie viele Elemente die Liste jeder Zeile hat",!1,!1,b1,b1,B.c),new A.f("list.sum",b1,b1,B.d,b1,"Summe der Elemente",new A.t0(f,q),j+"_summe: die Summe der Elemente jeder Zeile",!1,!1,b1,b1,B.c),new A.f("list.first",b1,b1,B.d,b1,"Erstes Element",new A.t1(f,q),j+"_erstes: das erste Element jeder Zeile",!1,!1,b1,b1,B.c)],c))}}if(s&&B.b.q(B.H,r.h(0,b4)))o.push(new A.f("per.group",b1,b1,A.c([new A.f("group.sum",b1,b1,B.d,b1,"Summe je Gruppe \u2026",new A.t2(f,q),b1,!1,!1,b1,b1,B.c),new A.f("group.share",b1,b1,B.d,b1,"Anteil an der Gruppe \u2026",new A.t3(f,q),b1,!1,!1,b1,b1,B.c),new A.f("group.rank",b1,b1,B.d,b1,"Rang",new A.t4(f,q),b1,!1,!1,b1,b1,B.c),new A.f("group.cumsum",b1,b1,B.d,b1,"Laufende Summe",new A.t5(f,q),b1,!1,!1,b1,b1,B.c),new A.f("group.diff",b1,b1,B.d,b1,"Differenz zur Zeile davor",new A.t7(f,q),b1,!1,!1,b1,b1,B.c)],c),b1,"Berechnung je Gruppe",b1,b1,!1,!1,b1,b1,B.c))
if(l.$1(r)&&s)o.push(new A.f("to.data",b1,b1,B.d,b1,"In Daten umwandeln",new A.t8(f,q),"Die Spalte beh\xe4lt ihre Werte und wird nicht mehr berechnet",!1,!1,b1,b1,B.c))
o.push(new A.f("left",b1,b1,B.d,b1,"Nach links",b7===0?b1:new A.t9(f,q,b7),b1,!1,!1,b1,b1,B.c))
o.push(new A.f("right",b1,b1,B.d,b1,"Nach rechts",b7===a9.a-1?b1:new A.ta(f,q,b7),b1,!1,!1,b1,b1,B.c))
o.push(B.z)
o.push(new A.f("drop.column",b1,b1,B.d,b1,"Spalte l\xf6schen",new A.tb(f,q),b1,!1,!1,b1,b1,B.c))
B.b.u(d,o)}return d}s=a9.y
if(b6<s.at){o=A.bY(s,b6)
a4=o==null?b1:o.b}else a4=b1
if(a4==null||!a9.db)return B.d
o=s.db
a5=o.q(0,a4)&&o.a>1
if(b7>=0&&b7<a9.a){l=a9.b
if(!(b7>=0&&b7<l.length))return A.h(l,b7)
a6=l[b7]}else a6=b1
l=t.h
j=A.c([],l)
if(a6!=null&&!a9.CW.$1(a6)&&!J.j(a6.h(0,"derived"),!0)){a7=A.k0(a9.cy.$1(a6))
if(a7!=null){i=A.b(a6.h(0,b0))
f=A.c([],l)
for(e=a7.length,b=0;b<a7.length;a7.length===e||(0,A.p)(a7),++b){a8=a7[b]
d=A.bY(s,b6)
f.push(new A.f(b1,b1,b1,B.d,b1,a8,new A.tc(s,a4,a6,a8),b1,J.j(d==null?b1:d.a.h(0,a6.h(0,b0)),a8),!1,b1,b1,B.c))}B.b.u(j,A.c([new A.f(b1,b1,b1,f,b1,i+" setzen",b1,b1,!1,!1,b1,b1,B.c),B.z],l))}}if(!a9.dx){i=a9.dy
B.b.u(j,A.c([new A.f("row.above",b1,b1,B.d,b1,"Zeile dar\xfcber einf\xfcgen",new A.td(s,a4,i),b1,!1,!1,b1,b1,B.c),new A.f("row.below",b1,b1,B.d,b1,"Zeile darunter einf\xfcgen",new A.te(s,a4,i),b1,!1,!1,b1,b1,B.c),new A.f("row.twice",b1,b1,B.d,b1,"Zeile verdoppeln",new A.tf(s,a4,a9.b,a9.CW,b6),b1,!1,!1,b1,b1,B.c),B.z],l))}o=a5?""+o.a+" Zeilen l\xf6schen":"Zeile l\xf6schen"
j.push(new A.f("row.drop",b1,b1,B.d,b1,o,new A.tg(s,a5,a4),b1,!1,!1,b1,b1,B.c))
return j},
$S:54}
A.rJ.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.tn.prototype={
$1(a){var s
t.P.a(a)
s=this.a
s.toString
s=A.b_(s,t.N,t.z)
s.u(0,a)
return s},
$S:111}
A.rK.prototype={
$0(){return this.a.$2(this.b,!1)},
$S:0}
A.rL.prototype={
$0(){return this.a.$2(this.b,!0)},
$S:0}
A.rW.prototype={
$0(){return this.a.$2(this.b,null)},
$S:0}
A.t6.prototype={
$0(){var s=this.a
return s.k(new A.rC(s,this.b))},
$S:0}
A.rC.prototype={
$0(){return A.fR(this.a,A.b(this.b.h(0,"of")),!1)},
$S:1}
A.th.prototype={
$0(){var s=this.a
return s.k(new A.rB(s,this.b,this.c))},
$S:0}
A.rB.prototype={
$0(){return A.fR(this.a,this.b,!this.c)},
$S:1}
A.ti.prototype={
$0(){var s=this.a
return s.k(new A.rA(this.b,this.c,s))},
$S:0}
A.rA.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:q.a.$1(q.b)
p=q.c
p.p1="card"
s=2
return A.i(A.cR(p),$async$$0)
case 2:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.tj.prototype={
$0(){var s=this.a
return s.k(new A.rz(s,this.b))},
$S:0}
A.rz.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.i(p.b.aR("Nur Zeilen, in denen "+o+" gr\xf6\xdfer ist als:"),$async$$0)
case 2:n=b
s=n!=null&&B.a.v(n).length!==0?3:4
break
case 3:s=5
return A.i(A.fQ(p,o,"> "+B.a.v(n)),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.tk.prototype={
$0(){var s=this.a
return s.k(new A.ry(s,this.b))},
$S:0}
A.ry.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.i(p.b.aR("Nur Zeilen, in denen "+o+" kleiner ist als:"),$async$$0)
case 2:n=b
s=n!=null&&B.a.v(n).length!==0?3:4
break
case 3:s=5
return A.i(A.fQ(p,o,"< "+B.a.v(n)),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.tl.prototype={
$0(){var s=this.a
return s.k(new A.rx(s,this.b))},
$S:0}
A.rx.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:l=p.a
k=p.b
s=3
return A.i(l.b.aR("Nur Zeilen, in denen "+k+" zwischen zwei Zahlen liegt (beide eingeschlossen), z. B. 10 und 20:"),$async$$0)
case 3:j=b
i=j==null?null:A.q("^\\s*(\\S+)\\s+(?:und|bis|-)\\s+(\\S+)\\s*$",!0,!1,!1).X(j)
s=i!=null?4:5
break
case 4:o=i.b
n=o.length
if(1>=n){q=A.h(o,1)
s=1
break}m=o[1]
if(2>=n){q=A.h(o,2)
s=1
break}s=6
return A.i(A.fQ(l,k,">= "+A.b(m)+" und <= "+A.b(o[2])),$async$$0)
case 6:case 5:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.tm.prototype={
$0(){var s=this.b
return A.b0(s,new A.rv(this.a,s,this.c))},
$S:0}
A.rv.prototype={
$0(){var s=this.a
this.b.y.a.j(0,this.c,s.a)
return s.a},
$S:0}
A.rM.prototype={
$0(){var s=this.a
return A.b0(s,new A.ru(s,this.b))},
$S:0}
A.ru.prototype={
$0(){return this.a.y.a.T(0,this.b)},
$S:0}
A.rN.prototype={
$0(){var s=this
return s.a.k(new A.rt(s.b,s.c,s.d))},
$S:0}
A.rt.prototype={
$0(){var s=this.c+1
return this.a.$1(A.e(["frozen",this.b===s?0:s],t.N,t.z))},
$S:1}
A.rO.prototype={
$0(){var s=this,r=s.a
return r.k(new A.rs(r,s.b,s.c,s.d))},
$S:0}
A.rs.prototype={
$0(){var s=this,r=s.a,q=s.b,p=s.c,o=t.s
return A.c9(r,A.b(q.h(0,"name"))+"_nach_"+p,A.e(["source",q.h(0,"name"),"group",A.c([p],o),"values",A.Id(r,s.d,A.c([p],o))],t.N,t.z))},
$S:1}
A.rP.prototype={
$0(){var s=this,r=s.a
return r.k(new A.rr(r,s.b,s.c,s.d))},
$S:0}
A.rr.prototype={
$0(){var s,r,q,p,o=this,n=A.c([],t.s)
for(s=o.c,r=s.$ti,s=new A.R(s,s.gl(0),r.i("R<I.E>")),q=o.d,r=r.i("I.E");s.m();){p=s.d
if(p==null)p=r.a(p)
if(p!==q)n.push(p)}return A.bH(o.a,o.b.$1(A.e(["group",n],t.N,t.z)))},
$S:1}
A.rQ.prototype={
$0(){var s=this,r=s.b
return r.k(new A.rq(s.a,r,s.c,s.d,s.e,s.f))},
$S:0}
A.rq.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=A.c([],t.t)
for(s=h.d,r=s.length,q=h.e,p=h.a,o=t.N,n=t.z,m=h.f,l=0;l<s.length;s.length===r||(0,A.p)(s),++l){k=s[l]
if(k===q){j=A.ec(null,null,o,n)
j.u(0,k)
i=k.h(0,"column")
j.j(0,"column",i==null?m:i)
j=A.Gd(j,p.a)}else j=k
g.push(j)}return A.bH(h.b,h.c.$1(A.e(["values",g],o,n)))},
$S:1}
A.rR.prototype={
$0(){var s=this,r=s.a
return r.k(new A.rp(r,s.b,s.c,s.d,s.e))},
$S:0}
A.rp.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f,e
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:g=p.a
f=p.b
s=3
return A.i(g.b.a0("Neuer Name des Werts "+f+":",f),$async$$0)
case 3:e=b
if(e!=null){o=B.a.v(e)
f=o.length===0||o===f}else f=!0
if(f){s=1
break}f=A.c([],t.t)
for(o=p.d,n=o.length,m=p.e,l=t.N,k=t.z,j=0;j<o.length;o.length===n||(0,A.p)(o),++j){i=o[j]
if(i===m){h=A.ec(null,null,l,k)
h.u(0,i)
h.j(0,"name",B.a.v(e))}else h=i
f.push(h)}s=4
return A.i(A.bH(g,p.c.$1(A.e(["values",f],l,k))),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.rS.prototype={
$0(){var s=this,r=s.a
return r.k(new A.ro(r,s.b,s.c,s.d))},
$S:0}
A.ro.prototype={
$0(){var s,r,q,p,o,n=this,m=A.c([],t.t)
for(s=n.c,r=s.length,q=n.d,p=0;p<s.length;s.length===r||(0,A.p)(s),++p){o=s[p]
if(o!==q)m.push(o)}return A.bH(n.a,n.b.$1(A.e(["values",m],t.N,t.z)))},
$S:1}
A.rT.prototype={
$0(){var s=this.a
return s.k(new A.rn(s,this.b))},
$S:0}
A.rn.prototype={
$0(){return A.dD(this.a,this.b)},
$S:1}
A.rU.prototype={
$0(){var s=this.a
return s.k(new A.rm(s,this.b))},
$S:0}
A.rm.prototype={
$0(){return A.dD(this.a,this.b+1)},
$S:1}
A.rV.prototype={
$0(){var s=this.a
return s.k(new A.rk(s,this.b))},
$S:0}
A.rk.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.i(p.b.a0("Neuer Name der Spalte "+o+" (Formeln, die sie nennen, werden mitgeschrieben):",o),$async$$0)
case 2:n=b
s=n!=null?3:4
break
case 3:s=5
return A.i(A.ew(p,o,n),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.rX.prototype={
$0(){var s=this.b
return s.k(new A.rj(this.a,s,this.c))},
$S:0}
A.rj.prototype={
$0(){var s,r,q,p=this.b,o=A.x(t.N,t.z)
o.j(0,"region",p.c.c)
s=this.c
o.j(0,"name",s)
r=this.a
q=r.a
if(q!=null)o.j(0,"format",q)
return p.L("set_format",o,new A.r7(r,s))},
$S:6}
A.r7.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.b+": "+this.a.b+"."},
$S:3}
A.rY.prototype={
$0(){var s=this.a
return s.k(new A.ri(s,this.b,this.c))},
$S:0}
A.ri.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
n=q.c.h(0,"format")
s=2
return A.i(p.b.a0("Zahlenformat der Spalte "+o+', wie Excel es schreibt (z. B. #,##0.00 "\u20ac", 0.0%, dd.mm.yyyy):',A.b(n==null?"":n)),$async$$0)
case 2:m=b
s=m!=null?3:4
break
case 3:s=5
return A.i(p.L("set_format",A.e(["region",p.c.c,"name",o,"format",B.a.v(m)],t.N,t.z),new A.r6(o,m)),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.r6.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": "+this.b+"."},
$S:3}
A.rZ.prototype={
$0(){var s=this.b
return s.k(new A.rh(this.a,s,this.c))},
$S:0}
A.rh.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=p.a.a,n=o.length,m=p.b,l=p.c,k=l+"_",j=0
case 3:if(!(j<o.length)){s=5
break}i=o[j].a
s=6
return A.i(A.aX(m,k+i+' = pl.col("'+l+'").struct.field("'+i+'")',null),$async$$0)
case 6:if(!b){s=1
break}case 4:o.length===n||(0,A.p)(o),++j
s=3
break
case 5:m.dx=l
case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.t_.prototype={
$0(){var s=this.a
return s.k(new A.rg(s,this.b))},
$S:0}
A.rg.prototype={
$0(){var s=this.b
return A.aX(this.a,s+'_anzahl = pl.col("'+s+'").list.len()',null)},
$S:12}
A.t0.prototype={
$0(){var s=this.a
return s.k(new A.rf(s,this.b))},
$S:0}
A.rf.prototype={
$0(){var s=this.b
return A.aX(this.a,s+'_summe = pl.col("'+s+'").list.sum()',null)},
$S:12}
A.t1.prototype={
$0(){var s=this.a
return s.k(new A.re(s,this.b))},
$S:0}
A.re.prototype={
$0(){var s=this.b
return A.aX(this.a,s+'_erstes = pl.col("'+s+'").list.first()',null)},
$S:12}
A.t2.prototype={
$0(){var s=this.a
return s.k(new A.rd(s,this.b))},
$S:0}
A.rd.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.i(p.b.a0("Summe von "+o+" je Wert welcher Spalte?",""),$async$$0)
case 2:n=b
m=n==null?null:J.kd(n)
s=m!=null&&m.length!==0?3:4
break
case 3:s=5
return A.i(A.aX(p,o+"_je_"+m+' = pl.col("'+o+'").sum().over("'+m+'")',null),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.t3.prototype={
$0(){var s=this.a
return s.k(new A.rc(s,this.b))},
$S:0}
A.rc.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.i(o.b.a0("Anteil von "+n+" an der Summe je Wert welcher Spalte? (leer: an der ganzen Spalte)",""),$async$$0)
case 3:m=b
l=m==null?null:J.kd(m)
if(l==null){s=1
break}m=n+'_anteil = pl.col("'+n
s=4
return A.i(A.aX(o,l.length===0?m+'") / pl.col("'+n+'").sum()':m+'") / pl.col("'+n+'").sum().over("'+l+'")',null),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.t4.prototype={
$0(){var s=this.a
return s.k(new A.rb(s,this.b))},
$S:0}
A.rb.prototype={
$0(){var s=this.b
return A.aX(this.a,s+'_rang = pl.col("'+s+'").rank("min", descending=True)',null)},
$S:12}
A.t5.prototype={
$0(){var s=this.a
return s.k(new A.rI(s,this.b))},
$S:0}
A.rI.prototype={
$0(){var s=this.b
return A.aX(this.a,s+'_laufend = pl.col("'+s+'").cum_sum()',null)},
$S:12}
A.t7.prototype={
$0(){var s=this.a
return s.k(new A.rH(s,this.b))},
$S:0}
A.rH.prototype={
$0(){var s=this.b
return A.aX(this.a,s+'_diff = pl.col("'+s+'").diff()',null)},
$S:12}
A.t8.prototype={
$0(){var s=this.a
return s.k(new A.rG(s,this.b))},
$S:0}
A.rG.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.bZ(s,r,this.b,"")},
$S:1}
A.t9.prototype={
$0(){var s=this.a
return s.k(new A.rF(s,this.b,this.c))},
$S:0}
A.rF.prototype={
$0(){return A.dE(this.a,this.b,this.c-1)},
$S:1}
A.ta.prototype={
$0(){var s=this.a
return s.k(new A.rE(s,this.b,this.c))},
$S:0}
A.rE.prototype={
$0(){return A.dE(this.a,this.b,this.c+1)},
$S:1}
A.tb.prototype={
$0(){var s=this.a
return s.k(new A.rD(s,this.b))},
$S:0}
A.rD.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=5
return A.i(o.b.ar("Die Spalte "+n+" l\xf6schen?"),$async$$0)
case 5:m=!b
if(m)b=m
else{s=3
break}s=4
break
case 3:s=6
return A.i(A.ca(o),$async$$0)
case 6:b=!b
case 4:if(b){s=1
break}o.dx=null
s=7
return A.i(o.L("drop_column",A.e(["region",o.c.c,"name",n],t.N,t.z),new A.r5(n)),$async$$0)
case 7:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.r5.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" gel\xf6scht."},
$S:3}
A.tc.prototype={
$0(){var s=this,r=s.a
return r.k(new A.rw(r,s.b,s.c,s.d))},
$S:0}
A.rw.prototype={
$0(){var s=this,r=t.N,q=t.z
return A.bx(s.a,A.e(["set",A.c([A.e(["row",s.b,"column",s.c.h(0,"name"),"value",s.d],r,q)],t.t)],r,q),null)},
$S:6}
A.td.prototype={
$0(){var s=this.a
return s.k(new A.rl(s,this.b,this.c))},
$S:0}
A.rl.prototype={
$0(){var s=t.N
return A.bx(this.a,A.e(["insert",A.e(["at",this.b,"rows",A.c([this.c.$0()],t.t)],s,t.K)],s,t.z),null)},
$S:6}
A.te.prototype={
$0(){var s=this.a
return s.k(new A.ra(s,this.b,this.c))},
$S:0}
A.ra.prototype={
$0(){var s=t.N
return A.bx(this.a,A.e(["insert",A.e(["at",this.b+1,"rows",A.c([this.c.$0()],t.t)],s,t.K)],s,t.z),null)},
$S:6}
A.tf.prototype={
$0(){var s=this,r=s.a
return r.k(new A.r9(r,s.b,s.c,s.d,s.e))},
$S:0}
A.r9.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=k.a,i=t.N,h=t.z,g=A.x(i,h)
for(s=k.c,r=s.length,q=k.d,p=k.e,o=0;o<s.length;s.length===r||(0,A.p)(s),++o){n=s[o]
if(!q.$1(n)){m=A.n(n.h(0,"name"))
l=A.bY(j,p)
g.j(0,m,l==null?null:l.a.h(0,n.h(0,"name")))}}return A.bx(j,A.e(["insert",A.e(["at",k.b+1,"rows",A.c([g],t.t)],i,t.K)],i,h),null)},
$S:6}
A.tg.prototype={
$0(){var s=this.a
return s.k(new A.r8(this.b,s,this.c))},
$S:0}
A.r8.prototype={
$0(){var s,r,q=this
if(q.a){s=q.b.db
r=A.S(s,A.z(s).c)}else r=A.c([q.c],t._)
s=q.b
s.db.a8(0)
return A.bx(s,A.e(["delete",r],t.N,t.z),null)},
$S:6}
A.qb.prototype={
$0(){var s=this.a
return s.k(new A.pP(s,this.b))},
$S:0}
A.pP.prototype={
$0(){var s=t.N
return A.bx(this.a,A.e(["insert",A.e(["rows",A.c([this.b.$0()],t.t)],s,t.p)],s,t.z),new A.pj())},
$S:6}
A.pj.prototype={
$1(a){t.P.a(a)
return"Zeile angef\xfcgt."},
$S:3}
A.qc.prototype={
$0(){var s=this.a
return s.k(A.EV(s))},
$S:0}
A.qd.prototype={
$0(){var s=this.a
return s.k(new A.pO(s,this.b))},
$S:0}
A.pO.prototype={
$0(){var s=this.b
return A.c9(this.a,A.b(s.h(0,"name"))+"_Auswertung",A.e(["source",s.h(0,"name")],t.N,t.z))},
$S:1}
A.qo.prototype={
$0(){var s=this.a
return s.k(new A.pN(s))},
$S:0}
A.pN.prototype={
$0(){var s=this.a,r=s.db,q=A.S(r,A.z(r).c)
r.a8(0)
return A.bx(s,A.e(["delete",q],t.N,t.z),null)},
$S:6}
A.qz.prototype={
$0(){var s=this.a
return s.k(new A.pM(s,this.b))},
$S:0}
A.pM.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:k=p.a
j=k.dx
if(j!=null){j=p.b.h(0,j)
j=(j==null?null:j.h(0,"logic"))==null}else j=!1
o=j?k.dx:null
j=k.b
n=o==null
s=3
return A.i(j.aR("Suchen nach ("+(n?"in allen Datenspalten":"in der Spalte "+o)+"; in Text \xfcberall, wo es steht, bei Zahlen die ganze Zahl):"),$async$$0)
case 3:m=b
if(m==null||m.length===0){s=1
break}s=4
return A.i(j.aR("\xbb"+m+"\xab ersetzen durch:"),$async$$0)
case 4:l=b
if(l==null){s=1
break}j=A.x(t.N,t.z)
j.j(0,"region",k.c.c)
j.j(0,"find",m)
j.j(0,"with",l)
if(!n)j.j(0,"column",o)
s=5
return A.i(k.L("replace",j,new A.pi(m,k)),$async$$0)
case 5:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.pi.prototype={
$1(a){var s,r
t.P.a(a)
if(J.j(a.h(0,"changed"),0))s="\xbb"+this.a+"\xab kommt nicht vor."
else{s=A.b(a.h(0,"changed"))
r=a.h(0,"then")==null?"":this.b.bl(a)
r=s+" Werte ersetzt. "+r
s=r}return s},
$S:3}
A.qD.prototype={
$0(){var s=this.a
return s.k(new A.pL(s))},
$S:0}
A.pL.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.i(p.b.aR("Name der Ansicht (Filter und Sortierung von jetzt):"),$async$$0)
case 2:o=b
s=o!=null&&o.length!==0?3:4
break
case 3:s=5
return A.i(p.L("save_view",A.e(["name",o,"region",p.c.c,"view",p.y.geX()],t.N,t.z),new A.ph(o)),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.ph.prototype={
$1(a){t.P.a(a)
return"Ansicht \xbb"+this.a+"\xab gespeichert."},
$S:3}
A.qE.prototype={
$0(){var s=this.a
return s.k(new A.pK(s))},
$S:0}
A.pK.prototype={
$0(){var s,r=this.a,q=A.x(t.N,t.z)
q.j(0,"what","xlsx")
q.j(0,"region",r.c.c)
s=r.y
if(s.a.a!==0||s.c.length!==0||s.b.length!==0)q.j(0,"view",s.gba())
return A.eB(r,q,new A.pg(r))},
$S:1}
A.pg.prototype={
$1(a){t.P.a(a)
return"Als Excel-Datei gespeichert: "+A.b(a.h(0,"file"))+"."+A.F0(this.a,A.G(a.h(0,"values")))},
$S:3}
A.qF.prototype={
$0(){var s=this.a
return s.k(new A.pJ(s,this.b,this.c))},
$S:0}
A.pJ.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a
var $async$$0=A.w(function(a0,a1){if(a0===1)return A.r(a1,r)
for(;;)switch(s){case 0:d=q.a
c=d.c
a=A
s=2
return A.i(d.R("rows",A.e(["store",c.a,"region",c.c,"view",d.y.gba(),"limit",1e5],t.N,t.z)),$async$$0)
case 2:b=a.G(a1.h(0,"rows"))
c=t.s
p=A.c([],c)
for(o=q.b,n=o.length,m=0;m<o.length;o.length===n||(0,A.p)(o),++m)p.push(A.n(o[m].h(0,"name")))
p=A.c([B.b.B(p,"\t")],c)
for(n=b.length,l=q.c,m=0;m<b.length;b.length===n||(0,A.p)(b),++m){k=b[m]
j=A.c([],c)
for(i=o.length,h=0;h<o.length;o.length===i||(0,A.p)(o),++h){g=o[h]
f=k.h(0,g.h(0,"name"))
A:{if(typeof f=="number"){e=A.b1(f)
break A}if(A.dQ(f)){e=A.aB(f)
break A}if(f==null){e=""
break A}e=A.hE(f,l.$1(g))
break A}j.push(e)}p.push(B.b.B(j,"\t"))}s=3
return A.i(d.b.bL(B.b.B(p,"\n")),$async$$0)
case 3:c=b.length
p=c===1?"Zeile":"Zeilen"
d.aa(""+c+" "+p+" kopiert: In Excel einf\xfcgen (Strg+V).")
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.qG.prototype={
$0(){var s=this.a
return s.k(new A.pI(s))},
$S:0}
A.pI.prototype={
$0(){var s=this.a
return A.eB(s,A.e(["what","csv_excel","region",s.c.c,"view",s.y.gba()],t.N,t.z),new A.pr())},
$S:1}
A.pr.prototype={
$1(a){return"Geschrieben: "+A.b(t.P.a(a).h(0,"file"))+" (Strichpunkt, Dezimalkomma: Excel \xf6ffnet sie mit einem Doppelklick)"},
$S:3}
A.qH.prototype={
$0(){var s=this.a
return s.k(new A.pH(s))},
$S:0}
A.pH.prototype={
$0(){var s=this.a
return A.eB(s,A.e(["what","csv","region",s.c.c,"view",s.y.gba()],t.N,t.z),new A.pq())},
$S:1}
A.pq.prototype={
$1(a){return"Geschrieben: "+A.b(t.P.a(a).h(0,"file"))},
$S:3}
A.qI.prototype={
$0(){var s=this.a
return s.k(new A.pG(s))},
$S:0}
A.pG.prototype={
$0(){var s=this.a
return A.eB(s,A.e(["what","parquet","region",s.c.c],t.N,t.z),new A.pp())},
$S:1}
A.pp.prototype={
$1(a){return"Geschrieben: "+A.b(t.P.a(a).h(0,"file"))},
$S:3}
A.qe.prototype={
$0(){return this.a},
$S:21}
A.qf.prototype={
$0(){var s=this.a
return s.k(new A.pE(s,this.b,this.c))},
$S:0}
A.pE.prototype={
$0(){var s=this.a,r=s.c,q=t.N,p=A.b_(this.b,q,t.X),o=this.c
p.j(0,"banded",!o)
return s.L("set_table",A.e(["region",r.c,"set",A.e(["style",p],q,t.lb)],q,t.z),new A.po(o))},
$S:6}
A.po.prototype={
$1(a){t.P.a(a)
return this.a?"Zeilen ohne B\xe4nder.":"Geb\xe4nderte Zeilen."},
$S:3}
A.qg.prototype={
$0(){return this.a.$1("nototals")},
$S:0}
A.qh.prototype={
$0(){return this.a.$1("nofilters")},
$S:0}
A.qi.prototype={
$0(){var s=this.a
return s.k(new A.pD(s,this.b))},
$S:0}
A.pD.prototype={
$0(){return this.a.L("dedupe",A.e(["region",this.b.h(0,"name")],t.N,t.z),new A.pn())},
$S:6}
A.pn.prototype={
$1(a){var s,r,q,p
t.P.a(a)
if(J.j(a.h(0,"removed"),0))s="Keine doppelten Zeilen: Jede Zeile kommt nur einmal vor."
else{s=A.J(a.h(0,"removed"))
r=s===1?"doppelte Zeile":"doppelte Zeilen"
q=A.J(a.h(0,"rows"))
p=q===1?"Zeile bleibt":"Zeilen bleiben"
p=""+s+" "+r+" entfernt; "+(""+q+" "+p)+"."
s=p}return s},
$S:3}
A.qj.prototype={
$0(){return this.a.$1("nofields")},
$S:0}
A.qk.prototype={
$0(){var s=this.a
return s.k(new A.pC(s,this.b))},
$S:0}
A.pC.prototype={
$0(){var s=A.x(t.N,t.z),r=this.b
if(r!=null)s.u(0,r)
return A.bH(this.a,s)},
$S:1}
A.ql.prototype={
$0(){var s=this,r=s.a
return r.k(new A.pB(r,s.b,s.c,s.d))},
$S:0}
A.pB.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:f=A.c([],t.s)
for(o=p.a,n=o.gae(),m=n.length,l=p.b,k=0;k<n.length;n.length===m||(0,A.p)(n),++k){j=n[k]
if(!J.j(j.h(0,"name"),l.h(0,"name")))i=J.j(j.h(0,"kind"),"table")||J.j(j.h(0,"kind"),"derived")
else i=!1
if(i)f.push(A.b(j.h(0,"name")))}n=p.c
s=3
return A.i(o.b.a0("Aus welcher Tabelle? ("+B.b.B(f,", ")+")",A.b(n.h(0,"source"))),$async$$0)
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
g=A.dU(f)
f=A.b_(f,l,i)
l=A.c([A.e(["op","source","table",B.a.v(h)],l,l)],t.t)
B.b.u(l,A.ag(g,1,null,A.F(g).c))
f.j(0,"steps",l)
s=7
return A.i(A.bH(o,f),$async$$0)
case 7:s=5
break
case 6:f=A.b_(n,l,i)
f.j(0,"source",B.a.v(h))
s=8
return A.i(A.bH(o,f),$async$$0)
case 8:case 5:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.qm.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.dx)},
$S:2}
A.qn.prototype={
$0(){return this.a},
$S:21}
A.qp.prototype={
$1(a){var s=this.a
return A.b0(s,new A.pA(s,a))},
$S:4}
A.pA.prototype={
$0(){return this.a.y.c=this.b},
$S:0}
A.qq.prototype={
$0(){var s=this.a
return A.b0(s,new A.pz(s,this.b))},
$S:0}
A.pz.prototype={
$0(){return this.a.y.a.T(0,this.b.a)},
$S:0}
A.qr.prototype={
$0(){var s=this.a
return A.b0(s,new A.py(s))},
$S:0}
A.py.prototype={
$0(){var s=this.a.y
return s.d=!s.d},
$S:0}
A.qs.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j,i,h,g=this,f=null,e="held_rows",d="derived",c=g.a,b=A.n(c.a.h(0,"name")),a=g.b,a0=!a&&c.a.h(0,"logic")!=null,a1=g.c.$1(b),a2=a?B.c4.h(0,b):f
if(a&&b==="value")s=""
else{s=c.a.h(0,"polars")
s=A.bL(s==null?c.a.h(0,"dtype"):s)}if(!a0)r=B.A
else r=J.j(c.a.h(0,"state"),"kept")?B.aa:B.a9
if(a0){q=g.d
p=c.a.h(0,"logic")
o=A.b(p)
n=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
p=n.b.test(o)||B.a.q(o,"pl.col(")?A.b(p):A.bf(A.b(p),q.gaf(),!0,!0)
if(c.a.h(0,"why")!=null){o=!q.gP()||A.bW(q,q.c.c)?"Nicht berechnet":"Rechnet \xfcber die Excel-Mappe"
o="\n"+o+": "+A.cg(c.a.h(0,"why"))}else o=""
if(c.a.h(0,e)!=null){n=A.J(c.a.h(0,e))
if(!q.gP()||A.bW(q,q.c.c))q=(n===1?"1 Zeile":""+n+" Zeilen")+" nicht berechnet"
else q=(n===1?"1 Zeile rechnet":""+n+" Zeilen rechnen")+" \xfcber die Excel-Mappe"
q="\n"+q+": "+A.cg(c.a.h(0,"held_why"))}else q=""
n=g.e
n=A.dV(n.$1(c.a)).length===0?"":"\n"+A.dV(n.$1(c.a))
n="= "+p+o+q+n
q=n}else if(!J.j(c.a.h(0,d),!0)){q=g.e
p=A.dV(q.$1(c.a)).length===0?"Daten":"Daten \xb7 "+A.dV(q.$1(c.a))
o=q.$1(c.a)
q=p+(A.b(o==null?"":o).length===0||J.j(q.$1(c.a),"Null")?"":"\nIn Polars: "+A.b(q.$1(c.a)))}else{q=g.f
if(q.q(q,b))q="Gruppe: je Wert eine Zeile"
else{q=g.r
p=A.F(q)
m=A.X(new A.y(q,p.i("A(1)").a(new A.pR(b)),p.i("y<1>")),t.P)
A:{q=t.f.b(m)
if(q){p=m.h(0,"expr")!=null
l=m}else{l=f
p=!1}if(p){q="= "+A.b(l.h(0,"expr"))+" je Gruppe"
break A}if(q)p=J.j(m.h(0,"how"),"count")
else p=!1
if(p){q="Anzahl der Zeilen je Gruppe"
break A}p={}
p.a=null
if(q){p.a=m
q=A.X(new A.y(B.Z,t.kz.a(new A.pS(p)),t.g3),t.O)
q=q==null?f:q.b
q=A.b(q==null?p.a.h(0,"how"):q)+" von "+A.b(p.a.h(0,"column"))+" je Gruppe"
break A}q=g.w
q="aus "+A.b(q==null?f:q.h(0,"source"))
break A}}}if(a1==null)p=""
else p=J.j(a1.h(0,"desc"),!0)?" \u25bc":" \u25b2"
o=g.y.h(0,b)
n=a?f:new A.pT(c,g.d,b,g.z)
if(g.Q)k=J.j(c.a.h(0,d),!0)&&!B.b.aO(g.r,new A.pU(b))
else k=!0
if(k)k=f
else{k=g.d
k=J.j(c.a.h(0,d),!0)?new A.pV(k,b,g.w,g.r):new A.pW(k,b)}c=a?B.d:g.as.$1(c.a)
j=g.at
i=A.az(j.h(0,b))
if(i==null)i=f
h=g.d
if(a&&b==="value"||!g.ay)a=f
else{a=h.y.a.h(0,b)
if(a==null)a=""
a=new A.av(f,f,f,!1,f,f,a,new A.pv(h,b),"Filter","Text enth\xe4lt \u2026, oder =, !=, <, <=, >, >= mit einem Wert, oder \xbbleer\xab",!1,!1,!1)}return A.Ec(b,a0,a,!1,r,a2,p,n,k,new A.pw(h,g.ax,j,b),new A.px(g.x,b,a1),o,q,s,c,i)},
$S:112}
A.pR.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.pS.prototype={
$1(a){return t.O.a(a).a===this.a.a.h(0,"how")},
$S:30}
A.px.prototype={
$1(a){var s
A.ac(a)
s=this.c
if(s==null)s=!1
else s=!J.j(s.h(0,"desc"),!0)?!0:null
return this.a.$3$add(this.b,s,a)},
$S:19}
A.pT.prototype={
$0(){var s=this,r=s.b,q=r.k1
if(q==null||q.a[2]===s.c){r=r.as
if(r!=null){r.w=new A.C(r.w.a,s.a.b)
r.x=null}}s.d.$1(s.c)},
$S:0}
A.pU.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.pV.prototype={
$1(a){var s=this,r=s.a
return r.k(new A.pm(a,s.b,r,s.c,s.d))},
$S:4}
A.pm.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f,e
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:e=B.a.v(p.a)
if(e.length===0||e===p.b){s=1
break}o=p.d
o.toString
n=t.N
m=t.z
o=A.b_(o,n,m)
l=A.c([],t.t)
for(k=p.e,j=k.length,i=p.b,h=0;h<k.length;k.length===j||(0,A.p)(k),++h){g=k[h]
if(J.j(g.h(0,"name"),i)){f=A.ec(null,null,n,m)
f.u(0,g)
f.j(0,"name",e)}else f=g
l.push(f)}o.j(0,"values",l)
s=3
return A.i(A.bH(p.c,o),$async$$0)
case 3:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.pW.prototype={
$1(a){var s=this.a
return s.k(new A.pl(s,this.b,a))},
$S:4}
A.pl.prototype={
$0(){return A.ew(this.a,this.b,this.c)},
$S:1}
A.pw.prototype={
$1(a){var s=this
return s.a.k(new A.pf(s.b,s.c,s.d,a))},
$S:114}
A.pf.prototype={
$0(){var s=this,r=t.N,q=t.z,p=A.b_(s.b,r,q)
p.j(0,s.c,B.f.aq(B.f.aX(s.d),40,900))
return s.a.$1(A.e(["widths",p],r,q))},
$S:1}
A.pv.prototype={
$1(a){var s=this.a
return A.b0(s,new A.pk(s,a,this.b))},
$S:4}
A.pk.prototype={
$0(){var s=this.b
this.a.y.a.j(0,this.c,s)
return s},
$S:0}
A.qu.prototype={
$1(a){A.ac(a)},
$S:19}
A.qt.prototype={
$1(a){var s=this.a
return s.k(new A.pQ(s,a))},
$S:4}
A.pQ.prototype={
$0(){return A.aX(this.a,this.b,null)},
$S:12}
A.qC.prototype={
$2(a,b){return A.Cu(a,b,this.a.gdt())},
$S:13}
A.qv.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this.a,i=j.as.gcC().a,h=i[0],g=i[1],f=i[2],e=i[3]
i=A.bY(j,h)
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
if(!(m>=0&&m<r.length))return A.h(r,m)
if(r[m].h(0,"logic")==null){h=p
for(;;){if(!(h<=g&&h<j.at))break
l=A.bY(j,h)
k=l==null?null:l.b
if(A.cN(k)){if(!(m<r.length))return A.h(r,m)
l=r[m].h(0,"name")
if(!(m<r.length))return A.h(r,m)
i.push(A.e(["row",k,"column",l,"value",s.h(0,r[m].h(0,"name"))],o,n))}++h}}++m}if(i.length===0)return j.a7("Nichts auszuf\xfcllen: Die gew\xe4hlten Spalten sind berechnet.",!0)
j.k(new A.pF(j,i))},
$S:0}
A.pF.prototype={
$0(){var s=this.a,r=this.b
return A.bx(s,A.e(["set",r],t.N,t.z),new A.pe(r,s))},
$S:6}
A.pe.prototype={
$1(a){t.P.a(a)
return""+this.a.length+" Zellen ausgef\xfcllt. "+this.b.bl(a)},
$S:3}
A.qA.prototype={
$1(a){return this.a.he=a},
$S:19}
A.qw.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this,i=j.a,h=i.as.gcC().a,g=h[0],f=h[1],e=h[2],d=h[3]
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
l=A.bY(i,o)
if(l==null)k=null
else{l=l.a
if(!(m>=0&&m<q.length))return A.h(q,m)
k=l.h(0,q[m].h(0,"name"))}A:{if(typeof k=="number"){l=A.b1(k)
break A}if(A.dQ(k)){l=A.aB(k)
break A}if(k==null){l=""
break A}if(!(m>=0&&m<q.length))return A.h(q,m)
l=A.hE(k,r.$1(q[m]))
break A}n.push(l);++m}s.push(B.b.B(n,"\t"));++o}return B.b.B(s,"\n")},
$S:115}
A.qx.prototype={
$1(a8){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0={},a1=this.a,a2=a1.as.w,a3=a2.a,a4=a2.b,a5=t.t,a6=A.c([],a5),a7=A.c([],a5)
a0.a=0
a5=t.s
s=A.c(A.a8(a8,"\r","").split("\n"),a5)
if(s.length!==0&&B.b.ga4(s).length===0){if(0>=s.length)return A.h(s,-1)
s.pop()}for(r=t.N,q=A.aO(s,0,r),p=J.a0(q.a),o=q.b,q=new A.a4(p,o,A.z(q).i("a4<1>")),n=t.z,m=this.b,l=this.c;q.m();){k=q.c
k=k>=0?new A.C(o+k,p.gp()):A.W(A.af())
j=a3+k.a
i=j>=a1.at
if(i)h=null
else{j=A.bY(a1,j)
h=j==null?null:j.b}g=A.x(r,n)
for(k=A.aO(A.c(k.b.split("\t"),a5),0,r),j=J.a0(k.a),f=k.b,k=new A.a4(j,f,A.z(k).i("a4<1>")),e=h==null,d=!i;k.m();){c=k.c
c=c>=0?new A.C(f+c,j.gp()):A.W(A.af())
b=c.b
c=a4+c.a
if(c<m){if(!(c>=0&&c<l.length))return A.h(l,c)
a=l[c]}else a=null
if(e&&d||a==null||a.h(0,"logic")!=null)++a0.a
else if(i)g.j(0,A.n(a.h(0,"name")),A.hG(b,A.a3(a.h(0,"dtype"))))
else B.b.t(a6,A.e(["row",h,"column",a.h(0,"name"),"value",A.hG(b,A.a3(a.h(0,"dtype")))],r,n))}if(g.a!==0)B.b.t(a7,g)}a5=a6.length
if(a5===0&&a7.length===0)return a1.a7("Nichts eingef\xfcgt: Die Zellen sind berechnet oder liegen neben der Tabelle.",!0)
a1.k(new A.pt(a0,a1,a6,a7,a5+B.b.aU(a7,0,new A.pu(),t.S)))},
$S:4}
A.pu.prototype={
$2(a,b){A.J(a)
t.P.a(b)
return a+b.gl(b)},
$S:35}
A.pt.prototype={
$0(){var s=this,r=s.b,q=t.N,p=A.x(q,t.z),o=s.c
if(o.length!==0)p.j(0,"set",o)
o=s.d
if(o.length!==0)p.j(0,"insert",A.e(["rows",o],q,t.p))
return A.bx(r,p,new A.pd(s.a,s.e,o,r))},
$S:6}
A.pd.prototype={
$1(a){var s,r,q=this
t.P.a(a)
s=q.c.length
s=s===0?"":", "+s+" neue Zeilen"
r=q.a.a
r=r>0?", "+r+" ausgelassen (berechnet oder neben der Tabelle)":""
return""+q.b+" Werte eingef\xfcgt"+s+r+". "+q.d.bl(a)},
$S:3}
A.qB.prototype={
$1(a){var s,r,q,p=this.a
if(a>=p.at)return B.cU
s=A.bY(p,a)
r=s==null?null:s.b
if(r==null)return B.cV
s=p.db.q(0,r)
q=this.b?"Zeile w\xe4hlen (zum L\xf6schen); rechte Maustaste: einf\xfcgen, verdoppeln, l\xf6schen":null
return new A.cZ(""+(r+1),q,s,new A.ps(p,r))},
$S:62}
A.ps.prototype={
$0(){var s=this.a,r=s.db,q=this.b
if(r.q(0,q))r.T(0,q)
else r.t(0,q)
s.H()},
$S:0}
A.qy.prototype={
$0(){var s,r=this,q=null,p=r.a?t.Y.a(r.b.ay.h(0,r.c.h(0,"name"))):q,o=p==null
if(o)s=""
else{s=A.FW(p.h(0,"sum"),r.c.h(0,"format"))
if(s==null)s=A.aB(p.h(0,"sum"))}return new A.b7(s,!0,B.A,q,o?q:"Anzahl "+A.b(p.h(0,"count"))+", Minimum "+A.aB(p.h(0,"min"))+", Maximum "+A.aB(p.h(0,"max")),q,q,q,q)},
$S:117}
A.uH.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.b+" hei\xdft jetzt "+this.a.a+"."},
$S:3}
A.uE.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" verschoben."},
$S:3}
A.uF.prototype={
$2(a,b){return A.aS(a)+A.aS(b)},
$S:118}
A.vi.prototype={
$1(a){return B.a.Y(B.b.ga4(A.b(a).split("/")),A.q("\\.parquet$",!0,!1,!1),"")},
$S:14}
A.vf.prototype={
$0(){var s=this.a
return s.k(new A.ve(s,this.b))},
$S:0}
A.ve.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
return A.eC(s,r,A.b(this.b.h(0,"file")))},
$S:1}
A.vg.prototype={
$0(){var s=this.a
return s.k(new A.vd(s))},
$S:0}
A.vd.prototype={
$0(){return this.a.L("outside",A.e(["keep",!0],t.N,t.z),new A.vb())},
$S:6}
A.vb.prototype={
$1(a){t.P.a(a)
return"Die \xc4nderung von au\xdfen ist \xfcbernommen; \xbbR\xfcckg\xe4ngig\xab nimmt sie zur\xfcck."},
$S:3}
A.vh.prototype={
$0(){var s=this.a
return s.k(new A.vc(s))},
$S:0}
A.vc.prototype={
$0(){return this.a.L("outside",A.e(["keep",!1],t.N,t.z),new A.va())},
$S:6}
A.va.prototype={
$1(a){t.P.a(a)
return"Die \xc4nderung von au\xdfen ist verworfen: die Daten wie zuvor."},
$S:3}
A.oO.prototype={
$2(a,b){var s
A.J(a)
s=A.az(t.P.a(b).h(0,"cells"))
s=s==null?null:B.f.al(s)
return a+(s==null?0:s)},
$S:35}
A.oP.prototype={
$0(){var s=this.a
return s.k(new A.oN(this.b,s))},
$S:0}
A.oN.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=q.a
n=A.b(o.h(0,"cell"))
m=B.a.q(n,"!")?B.a.A(n,0,B.a.cu(n,"!")):null
s=m!=null?2:3
break
case 2:p=q.b
s=4
return A.i(p.ao(new A.a7(p.c.a,B.E,m)),$async$$0)
case 4:case 3:q.b.a7(n+": Excel hat "+A.aB(o.h(0,"excel"))+", hier "+A.aB(o.h(0,"here"))+".",!0)
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.oQ.prototype={
$0(){var s=this.a
return s.k(new A.oM(s,this.b))},
$S:0}
A.oM.prototype={
$0(){var s=this.b,r=s.h(0,"as")
return A.c9(this.a,A.b(r==null?s.h(0,"name"):r),t.f.a(s.h(0,"spec")).G(0,t.N,t.X))},
$S:1}
A.oR.prototype={
$0(){var s=this.b
return s.k(new A.oL(this.a,s))},
$S:0}
A.oL.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.b
o=p.c
n=q.a
m=n.b
s=o.c!==m?2:3
break
case 2:s=4
return A.i(p.ao(new A.a7(o.a,B.i,m)),$async$$0)
case 4:case 3:p.dx=A.n(n.a.h(0,"name"))
o=A.b(n.a.h(0,"name"))
n=n.a.h(0,"why")
p.aa("\xbb"+o+"\xab rechnet \xfcber die Excel-Mappe: "+A.cg(B.b.gC(A.b(n==null?"":n).split(":")))+".")
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.oS.prototype={
$0(){var s=this.a
return s.k(A.Iq(s))},
$S:0}
A.oT.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
s.bd("closed",r,!0)
s.H()},
$S:0}
A.uy.prototype={
$1(a){var s=this.a
return s.k(new A.uu(s,this.b,a))},
$S:4}
A.uu.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.bZ(s,r,this.b,this.c)},
$S:1}
A.uw.prototype={
$2(a,b){return A.GY(this.a,this.b,a,b,this.c)},
$S:119}
A.uv.prototype={
$0(){return A.E2(this.a,this.b)},
$S:0}
A.ux.prototype={
$2(a,b){return A.Cu(a,b,this.a.gdt())},
$S:13}
A.uz.prototype={
$0(){var s=this.a
return s.k(new A.ut(s))},
$S:0}
A.ut.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=!p.cp
p.cp=o
s=o?2:3
break
case 2:s=4
return A.i(A.jk(p),$async$$0)
case 4:case 3:p.H()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.uA.prototype={
$0(){var s=this.b
return s.k(new A.us(this.a,s,this.c))},
$S:0}
A.us.prototype={
$0(){var s=0,r=A.v(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g
var $async$$0=A.w(function(a,b){if(a===1){o.push(b)
s=p}for(;;)switch(s){case 0:h=null
p=4
l=n.b
s=7
return A.i(l.R("as_excel",A.e(["expr",n.a.a,"region",l.c.c],t.N,t.z)),$async$$0)
case 7:h=b
p=2
s=6
break
case 4:p=3
g=o.pop()
m=A.ae(g)
n.b.a7("F\xfcr diesen Ausdruck hat Excel keine Formel: "+A.b(m),!0)
s=1
break
s=6
break
case 3:s=2
break
case 6:l=n.b
j=B.a.Y(A.b(J.a5(h,"formula")),"=","")
i=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
j=i.b.test(j)||B.a.q(j,"pl.col(")?j:A.bf(j,l.gaf(),!0,!0)
s=10
return A.i(l.b.ar("Als Excel-Formel: "+j+". Die Spalte damit rechnen?"),$async$$0)
case 10:s=b?8:9
break
case 8:j=l.c.c
j.toString
s=11
return A.i(A.bZ(l,j,n.c,A.b(J.a5(h,"formula"))),$async$$0)
case 11:case 9:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$$0,r)},
$S:1}
A.uG.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.w5.prototype={
$0(){return A.Iu(this.a)},
$S:0}
A.w1.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a
var $async$$0=A.w(function(a0,a1){if(a0===1)return A.r(a1,r)
for(;;)switch(s){case 0:p=q.a,o=p.gae(),n=o.length,m=p.cy,l=t.N,k=t.z,j=0
case 2:if(!(j<o.length)){s=4
break}i=o[j]
h=p.c
g=p.w
f=A.b(h.a)+"|"+A.b(g==null?null:g.h(0,"version"))+"|"+A.b(i.h(0,"name"))
s=!m.V(f)?5:6
break
case 5:e=m
d=f
c=B.f
b=A
a=J
s=7
return A.i(p.R("rows",A.e(["store",p.c.a,"region",i.h(0,"name"),"offset",0,"limit",0],l,k)),$async$$0)
case 7:e.j(0,d,c.al(b.aS(a.a5(a1,"all"))))
case 6:case 3:o.length===n||(0,A.p)(o),++j
s=2
break
case 4:p.e=!0
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.w3.prototype={
$0(){var s=this.a
s.e=!1
s.H()
return null},
$S:0}
A.w6.prototype={
$1(a){return t.P.a(a).h(0,"derived")!=null},
$S:2}
A.w9.prototype={
$0(){var s=this.a
s.e=!1
s.d=!0
s.aJ(B.aH)},
$S:0}
A.wa.prototype={
$0(){var s=this.a
return s.k(new A.w8(s))},
$S:0}
A.w8.prototype={
$0(){var s=this.a
s.e=!1
return A.fX(s)},
$S:1}
A.wb.prototype={
$0(){var s=this.a
return s.k(new A.w7(s))},
$S:0}
A.w7.prototype={
$0(){var s=this.a
s.e=!1
return A.bX(s)},
$S:12}
A.w4.prototype={
$0(){return A.vS(this.a)},
$S:1}
A.vT.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"kind"),"derived")},
$S:2}
A.vU.prototype={
$1(a){return J.j(t.P.a(a).h(0,"kind"),"table")},
$S:2}
A.vV.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"kind"),"derived")},
$S:2}
A.vW.prototype={
$1(a){return J.j(t.P.a(a).h(0,"kind"),"derived")},
$S:2}
A.vX.prototype={
$0(){var s=this.a
return s.k(A.Ix(s))},
$S:0}
A.vY.prototype={
$0(){var s=this.b
return A.EQ(this.a,A.b(s.h(0,"sheet")),A.b(s.h(0,"ref")),A.b(s.h(0,"name")))},
$S:0}
A.vZ.prototype={
$0(){return this.a.b.aS(A.e(["file",this.b],t.N,t.z))},
$S:0}
A.w_.prototype={
$0(){var s=this.a
s.e=!1
A.dW(s,"history")},
$S:0}
A.w0.prototype={
$0(){var s=this.a
return s.aJ(new A.a7(s.c.a,B.F,null))},
$S:0}
A.w2.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
s.bd("steps",r,!0)
s.H()},
$S:0}
A.xJ.prototype={
$0(){return A.jB(this.a)},
$S:1}
A.xG.prototype={
$1(a){return"Zur\xfcckgenommen: "+A.bp(t.P.a(a).h(0,"undone"))},
$S:3}
A.wn.prototype={
$0(){return A.dW(this.a,"legend")},
$S:0}
A.wg.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.a)},
$S:2}
A.wh.prototype={
$1(a){var s=this.a
return s.aJ(new A.a7(a,s.c.b,null))},
$S:4}
A.wi.prototype={
$0(){var s=this.a
return s.b.aS(s.bN.b)},
$S:0}
A.wj.prototype={
$0(){var s=this.a
return s.k(new A.wf(s))},
$S:0}
A.wf.prototype={
$0(){return this.a.dU("run",A.x(t.N,t.z))},
$S:6}
A.wk.prototype={
$0(){var s=this.a
return s.k(A.IM(s))},
$S:0}
A.wl.prototype={
$0(){var s=this.a
return s.k(new A.we(s))},
$S:0}
A.we.prototype={
$0(){return this.a.L("redo",A.x(t.N,t.z),new A.wd())},
$S:6}
A.wd.prototype={
$1(a){return"Wiederholt: "+A.bp(t.P.a(a).h(0,"redone"))},
$S:3}
A.xH.prototype={
$1(a){var s
A.n(a)
s=this.a
s.e=!1
s.b.cF("ribbon",a)
s.H()
return null},
$S:4}
A.wx.prototype={
$3(a,b,c){var s=null,r=this.a.cq.h(0,a)
return r==null?new A.f(a,s,s,B.d,s,b,s,c,!1,!1,s,s,B.c):r},
$2(a,b){return this.$3(a,b,"Zuerst eine Spalte w\xe4hlen: auf ihren Kopf oder eine ihrer Zellen klicken.")},
$S:120}
A.wR.prototype={
$1(a){return this.a.cq.h(0,a)},
$S:121}
A.wy.prototype={
$1(a){return J.j(t.P.a(a).h(0,"store"),this.a.c.a)},
$S:2}
A.wz.prototype={
$1(a){t.P.a(a)
return!J.j(a.h(0,"store"),this.a.c.a)&&!B.a.aE(A.b(a.h(0,"name")).toLowerCase(),".parquet")},
$S:2}
A.wA.prototype={
$0(){var s=this.a
return A.EQ(s,A.ow(s).a,A.ow(s).b,null)},
$S:0}
A.wJ.prototype={
$0(){var s=this.a
return s.k(new A.ww(s))},
$S:0}
A.ww.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=q.a
s=4
return A.i(A.bX(o),$async$$0)
case 4:s=b?2:3
break
case 2:p=o.c.a
p.toString
s=5
return A.i(A.dG(o,p,A.Dc(o)),$async$$0)
case 5:case 3:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.wK.prototype={
$0(){var s=this.a
return s.k(new A.wv(s,this.b))},
$S:0}
A.wv.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
return A.eC(s,r,A.b(this.b.h(0,"name")))},
$S:1}
A.wL.prototype={
$0(){var s=this.a,r=s.c,q=r.b===B.i?r.c:null
return s.aJ(new A.a7(r.a,B.B,q))},
$S:0}
A.wM.prototype={
$0(){var s=this.a
return s.k(new A.wu(s))},
$S:0}
A.wu.prototype={
$0(){return this.a.dU("run",A.x(t.N,t.z))},
$S:6}
A.wN.prototype={
$0(){var s=this.a
return s.aJ(new A.a7(s.c.a,B.F,null))},
$S:0}
A.wO.prototype={
$1(a){var s=this.a
return s.k(new A.wt(s,a))},
$S:4}
A.wt.prototype={
$0(){var s=this.a
return A.dH(s,A.b(s.gU().h(0,"name")),this.b)},
$S:1}
A.wP.prototype={
$0(){var s=this.a
return s.k(new A.ws(s))},
$S:0}
A.ws.prototype={
$0(){var s=this.a
return A.jK(s,A.b(s.gU().h(0,"name")))},
$S:1}
A.wQ.prototype={
$0(){var s=this.a
return s.k(new A.wr(s))},
$S:0}
A.wr.prototype={
$0(){var s=this.a
return A.c9(s,A.b(s.gU().h(0,"name"))+"_Auswertung",A.e(["source",s.gU().h(0,"name")],t.N,t.z))},
$S:1}
A.wB.prototype={
$0(){var s=this.a
return A.b0(s,new A.wq(s))},
$S:0}
A.wq.prototype={
$0(){var s=this.a
return s.p4=!s.p4},
$S:0}
A.wC.prototype={
$1(a){var s=this.a
return s.k(new A.wp(s,a))},
$S:4}
A.wp.prototype={
$0(){var s=this.a
return A.dH(s,A.b(s.gU().h(0,"name")),this.b)},
$S:1}
A.wD.prototype={
$0(){var s=this.a,r=s.c,q=r.b===B.B?r.c:null
return s.aJ(new A.a7(r.a,B.i,q))},
$S:0}
A.wE.prototype={
$0(){var s=this.a
return s.aJ(new A.a7(s.c.a,B.E,null))},
$S:0}
A.wF.prototype={
$0(){return A.dW(this.a,"card")},
$S:0}
A.wG.prototype={
$0(){return A.dW(this.a,"query")},
$S:0}
A.wH.prototype={
$0(){return A.dW(this.a,"inspect")},
$S:0}
A.wI.prototype={
$0(){return A.dW(this.a,"history")},
$S:0}
A.wm.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i,h,g
A:{s=!1
if(a instanceof A.f){r=a.a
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
i=new A.f(p,q.b,q.c,h,g,s,r,o+" ("+A.b(n)+")",m,l,k,j,i)
s=i
break A}s=a
break A}return s},
$S:122}
A.xI.prototype={
$0(){return A.jA(this.a)},
$S:1}
A.xt.prototype={
$1(a){var s,r,q,p,o,n
t.P.a(a)
s=A.c([],t.s)
for(r=A.G(a.h(0,"tables")),q=r.length,p=0;p<r.length;r.length===q||(0,A.p)(r),++p){o=r[p]
if(o.h(0,"after")!=null)s.push(A.b(o.h(0,"name"))+": "+A.b(o.h(0,"before"))+" \u2192 "+A.b(o.h(0,"after"))+" Zeilen")}n=B.b.B(s,", ")
return"Daten aus "+this.a.a[0]+" \xfcbernommen. "+n+"."},
$S:3}
A.xv.prototype={
$1(a){var s=this.a
return s.k(new A.xw(s,t.eu.a(a)))},
$S:123}
A.xw.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
p.sdC(q.b)
s=2
return A.i(A.fW(p),$async$$0)
case 2:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.xx.prototype={
$1(a){t.P.a(a)
return J.j(a.h(0,"kind"),"table")&&a.h(0,"derived")==null},
$S:2}
A.xF.prototype={
$1(a){t.P.a(a)
return this.a.a[1]==="replace"?"entf\xe4llt":"bleibt"},
$S:3}
A.xy.prototype={
$0(){var s=this.a
return s.k(new A.xu(s))},
$S:0}
A.xu.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
p.sdC(null)
p.sdD(null)
p.H()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.xz.prototype={
$0(){var s=this.b.a
return this.a.$1(new A.cd([s[0],"replace",s[2],s[3]]))},
$S:0}
A.xA.prototype={
$0(){var s=this.b.a
return this.a.$1(new A.cd([s[0],"append",s[2],s[3]]))},
$S:0}
A.xB.prototype={
$0(){var s=this,r=s.b.a,q=r[0],p=r[2]
if(p.length===0&&s.c.length!==0)p=A.c([B.b.gC(s.c)],t.s)
return s.a.$1(new A.cd([q,"upsert",p,r[3]]))},
$S:0}
A.xC.prototype={
$1(a){var s=this.b.a
return this.a.$1(new A.cd([s[0],"upsert",A.c([a],t.s),s[3]]))},
$S:4}
A.xD.prototype={
$0(){var s=this.b.a
return this.a.$1(new A.cd([s[0],s[1],s[2],!s[3]]))},
$S:0}
A.xE.prototype={
$0(){var s=this.a
return s.k(A.IL(s))},
$S:0}
A.wo.prototype={
$1(a){t.P.a(a)
return"Tabelle "+this.b+" hei\xdft jetzt "+this.a.a+"."},
$S:3}
A.xo.prototype={
$1(a){return J.j(t.P.a(a).h(0,"kind"),"stack")},
$S:2}
A.xp.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"kind"),"stack")},
$S:2}
A.xq.prototype={
$0(){var s,r,q,p="kind",o=null,n=this.a,m=A.n(n.h(0,"name")),l=!J.j(n.h(0,p),"stack"),k=this.b,j=new A.xs(k,m),i=k.c,h=n.h(0,p),g=B.C.h(0,h)
h=g==null?A.b(h):g
g=n.h(0,p)
s=B.C.h(0,g)
g=s==null?A.b(g):s
s=l?" \xb7 Doppelklick: umbenennen":""
r=k.c
j=l?j:o
q=A.c([],t.h)
if(l)q.push(new A.f("rename",o,o,B.d,o,"Umbenennen \u2026",new A.xk(k,m),o,!1,!1,o,o,B.c))
if(J.j(n.h(0,p),"table")||J.j(n.h(0,p),"derived"))q.push(new A.f("derive.from",o,o,B.d,o,"Mit PivotTable zusammenfassen",new A.xl(k,m),"Eine neue Tabelle, die sich aus dieser ergibt und ihr folgt: gefiltert, mit einer anderen verbunden, gruppiert",!1,!1,o,o,B.c))
if(l)q.push(new A.f("delete",o,o,B.d,o,"L\xf6schen",new A.xm(k,m),o,!1,!1,o,o,B.c))
return k.ji(m,new A.a7(i.a,i.b,m),q,h,m===r.c,j,g+s)},
$S:21}
A.xs.prototype={
$1(a){var s=this.a
return s.k(new A.xn(s,this.b,a))},
$S:4}
A.xn.prototype={
$0(){return A.dH(this.a,this.b,this.c)},
$S:1}
A.xk.prototype={
$0(){var s=this.a
return s.k(new A.xi(s,this.b))},
$S:0}
A.xi.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.i(p.b.a0("Neuer Name der Tabelle "+o+":",o),$async$$0)
case 2:n=b
s=n!=null?3:4
break
case 3:s=5
return A.i(A.dH(p,o,n),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.xl.prototype={
$0(){var s=this.a
return s.k(new A.xh(s,this.b))},
$S:0}
A.xh.prototype={
$0(){var s=this.b
return A.c9(this.a,s+"_Auswertung",A.e(["source",s],t.N,t.z))},
$S:1}
A.xm.prototype={
$0(){var s=this.a
return s.k(new A.xg(s,this.b))},
$S:0}
A.xg.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:n=p.a
m=p.b
s=3
return A.i(n.b.ar("Die Tabelle "+m+" l\xf6schen?"),$async$$0)
case 3:if(!b){s=1
break}o=n.c
s=o.c!==m?4:5
break
case 4:s=6
return A.i(n.ao(new A.a7(o.a,o.b,m)),$async$$0)
case 6:case 5:s=7
return A.i(A.ca(n),$async$$0)
case 7:if(!b){s=1
break}s=10
return A.i(n.L("drop_table",A.e(["region",m],t.N,t.z),new A.xf(m)),$async$$0)
case 10:s=b!=null?8:9
break
case 8:m=n.c
s=11
return A.i(n.ao(new A.a7(m.a,m.b,null)),$async$$0)
case 11:case 9:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.xf.prototype={
$1(a){t.P.a(a)
return"Tabelle "+this.a+" gel\xf6scht."},
$S:3}
A.xr.prototype={
$0(){var s=this.a
return s.k(new A.xj(s))},
$S:0}
A.xj.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=q.a
s=4
return A.i(A.bX(o),$async$$0)
case 4:s=b?2:3
break
case 2:p=o.c.a
p.toString
s=5
return A.i(A.dG(o,p,A.Dc(o)),$async$$0)
case 5:case 3:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.wc.prototype={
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
$S:14}
A.wT.prototype={
$0(){var s=this.a
return s.k(new A.wS(s,this.b))},
$S:0}
A.wS.prototype={
$0(){return A.jm(this.a,t.f.a(this.b.b).G(0,t.N,t.z))},
$S:1}
A.xd.prototype={
$1(a){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$1=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:p=q.a
o=t.N
n=t.z
s=2
return A.i(p.R("open",A.e(["file",a],o,n)),$async$$1)
case 2:m=c
s=3
return A.i(p.R("run",A.e(["store",m.h(0,"store")],o,n)),$async$$1)
case 3:p.d=!1
s=4
return A.i(p.ao(new A.a7(A.n(m.h(0,"store")),B.i,null)),$async$$1)
case 4:p.bd("closed",A.n(m.h(0,"store")),!1)
if(p.gP())p.aa(a+" ist ge\xf6ffnet.")
return A.t(null,r)}})
return A.u($async$$1,r)},
$S:28}
A.xe.prototype={
hI(a){var s=0,r=A.v(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b
var $async$$1=A.w(function(a0,a1){if(a0===1){o.push(a1)
s=p}for(;;)switch(s){case 0:if(B.a.v(a).length===0){s=1
break}j=t.N
i=A.c5(j)
h=n.a
g=h.r
g=A.G(g==null?null:g.h(0,"stores"))
f=g.length
e=0
for(;e<g.length;g.length===f||(0,A.p)(g),++e)i.t(0,A.b(g[e].h(0,"name")).toLowerCase())
m="Eingef\xfcgt"
for(d=2;i.q(0,m.toLowerCase());++d)m="Eingef\xfcgt "+d
p=4
s=7
return A.i(h.R("new_table",A.e(["store",m,"name","Tabelle1","text",a],j,t.z)),$async$$1)
case 7:l=a1
h.aa("Eingef\xfcgt: "+A.b(J.a5(l,"rows"))+" Zeilen, "+A.b(J.a5(l,"columns"))+" Spalten. Namen und Typen der Spalten lassen sich an ihren K\xf6pfen \xe4ndern.")
p=2
s=6
break
case 4:p=3
b=o.pop()
k=A.ae(b)
j=h.a7("Das Eingef\xfcgte lie\xdf sich nicht als Tabelle lesen: "+A.b(k),!0)
q=j
s=1
break
s=6
break
case 3:s=2
break
case 6:h.d=!1
s=8
return A.i(h.ao(new A.a7(m,B.i,"Tabelle1")),$async$$1)
case 8:case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$$1,r)},
$1(a){return this.hI(a)},
$S:28}
A.x4.prototype={
$1(a){return!B.b.aO(this.a,new A.x3(A.n(a)))},
$S:8}
A.x3.prototype={
$1(a){return J.j(t.P.a(a).h(0,"store"),this.a)},
$S:2}
A.xc.prototype={
$1(a){var s=A.q("\\.(parquet|csv|tsv)$",!0,!1,!1)
return s.b.test(a.toLowerCase())},
$S:8}
A.x6.prototype={
$1(a){return this.a.k(new A.x1(this.b,a))},
$S:4}
A.x1.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.x5.prototype={
$2(a,b){return this.a.k(new A.x2(this.b,a,t.L.a(b),this.c))},
$S:124}
A.x2.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.b
s=2
return A.i(q.a.$2(p,q.c),$async$$0)
case 2:s=3
return A.i(q.d.$1(p),$async$$0)
case 3:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.x7.prototype={
$0(){var s=this.a
return s.k(new A.x0(s,this.b))},
$S:0}
A.x0.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.b
o=A
s=3
return A.i(q.a.dT("sample"),$async$$0)
case 3:s=2
return A.i(p.$1(o.b(b.h(0,"file"))),$async$$0)
case 2:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.x8.prototype={
$0(){var s,r,q,p,o=this,n=null,m=o.a,l=A.n(m.h(0,"name")),k=A.a3(m.h(0,"store"))
m=o.b.h(0,k)
s=J.j(m==null?n:m.h(0,"workbook"),!0)
m=A.c([],t.T)
r=k==null
q=!r
if(q)m.push(o.c.fT(l,new A.a7(k,B.i,n),"Weiterarbeiten, wo man war"))
else m.push(new A.k(l,B.c,n,n))
if(r)p="noch nicht ge\xf6ffnet"
else p=s||o.d.$1(l)?"ge\xf6ffnet":"ge\xf6ffnet, arbeitet ohne die Mappe"
m.push(new A.k(p,B.h,!q||s||o.d.$1(l)?n:"Die Mappe wurde abgel\xf6st: Die Daten mit ihren Formeln sind das Dokument",n))
if(!q||B.a.aE(l.toLowerCase(),".parquet"))m.push(B.G)
else m.push(new A.f("refresh",n,n,B.d,n,"Daten aktualisieren \u2026",new A.wZ(o.c,k,l),"Die Datei hat neue Zahlen: Ihre Zeilen kommen in die Tabellen hier. Formeln, Namen und alles, was hier ge\xe4ndert wurde, bleiben",!1,!1,n,n,B.c))
q=r?"\xd6ffnen":"neu einlesen \u2026"
p=r?"open":"reopen"
r=r?n:"Die Datei noch einmal lesen; was hier ge\xe4ndert wurde, wird ersetzt"
m.push(new A.f(p,n,n,B.d,n,q,new A.x_(o.c,k,l,o.e),r,!1,!1,n,n,B.c))
return new A.aU(m,!1)},
$S:29}
A.wZ.prototype={
$0(){var s=this.a
return s.k(new A.wV(s,this.b,this.c))},
$S:0}
A.wV.prototype={
$0(){return A.eC(this.a,this.b,this.c)},
$S:1}
A.x_.prototype={
$0(){var s=this,r=s.a
return r.k(new A.wU(s.b,r,s.c,s.d))},
$S:0}
A.wU.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a==null
if(p)b=p
else{s=4
break}s=5
break
case 4:s=6
return A.i(q.b.b.ar(q.c+" neu einlesen? Was hier seit dem \xd6ffnen ge\xe4ndert wurde, wird durch den Inhalt der Datei ersetzt."),$async$$0)
case 6:case 5:s=b?2:3
break
case 2:s=7
return A.i(q.d.$1(q.c),$async$$0)
case 7:case 3:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.x9.prototype={
$0(){var s=this.a
return s.k(new A.wY(s,this.b,this.c))},
$S:0}
A.wY.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=3
return A.i(p.a.b.eN(),$async$$0)
case 3:n=b
if(n==null){s=1
break}o=n.a
s=4
return A.i(p.b.$2(o,n.b),$async$$0)
case 4:s=5
return A.i(p.c.$1(o),$async$$0)
case 5:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.xa.prototype={
$0(){var s=this.b
return s.k(new A.wX(this.a,s))},
$S:0}
A.wX.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=4
return A.i(q.a.a.$0(),$async$$0)
case 4:s=b?2:3
break
case 2:p=q.b
p.aa("In diesem Ordner wird jetzt gearbeitet: Was sich \xe4ndert, wird dort gespeichert.")
s=5
return A.i(p.a5(),$async$$0)
case 5:case 3:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.xb.prototype={
$0(){var s=this.a
return s.k(new A.wW(s))},
$S:0}
A.wW.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:n=p.a
s=3
return A.i(n.b.aR("Name der neuen Tabelle:"),$async$$0)
case 3:m=b
if(m==null||B.a.v(m).length===0){s=1
break}o=B.a.v(m)
s=6
return A.i(A.dG(n,o,"Tabelle1"),$async$$0)
case 6:s=b?4:5
break
case 4:n.d=!1
s=7
return A.i(n.ao(new A.a7(o,B.i,null)),$async$$0)
case 7:case 5:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.yQ.prototype={
$0(){return A.IS(this.a)},
$S:0}
A.yI.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
p.p1="inspect"
s=2
return A.i(A.h1(p),$async$$0)
case 2:p.H()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.yB.prototype={
hJ(a){var s=0,r=A.v(t.H),q=this,p,o,n,m,l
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
return A.i(A.bx(q.a,A.e(["set",A.c([m],t.t)],o,n),new A.yC(p,l,a)),$async$$1)
case 2:return A.t(null,r)}})
return A.u($async$$1,r)},
$1(a){return this.hJ(t.P.a(a))},
$S:23}
A.yC.prototype={
$1(a){var s
t.P.a(a)
s=this.c
s=J.j(s.h(0,"path"),"")?"":" \u203a "+A.b(s.h(0,"path"))
return"Ge\xe4ndert: "+this.a+", Zeile "+(this.b+1)+s+"."},
$S:3}
A.yD.prototype={
$0(){var s=this.a
return A.b0(s,new A.yA(s))},
$S:0}
A.yA.prototype={
$0(){var s=A.c([],t.J)
this.a.sct(s)
return s},
$S:0}
A.yE.prototype={
$0(){var s=this.c
return A.b0(s,new A.yz(this.a,this.b,s))},
$S:0}
A.yz.prototype={
$0(){var s=B.b.b_(this.a.a,0,this.b.a+1)
this.c.sct(s)
return s},
$S:0}
A.yF.prototype={
$0(){var s=this
return s.c.k(new A.yy(s.a,s.b,s.d))},
$S:0}
A.yy.prototype={
$0(){var s=A.k5(this.a.a),r=this.b.a
return this.c.$1(A.e(["path",s,"move",A.c([r,r-1],t._)],t.N,t.z))},
$S:1}
A.yG.prototype={
$0(){var s=this
return s.c.k(new A.yx(s.a,s.b,s.d))},
$S:0}
A.yx.prototype={
$0(){return this.c.$1(A.e(["path",A.k5(this.a.a),"remove",this.b.a],t.N,t.z))},
$S:1}
A.yH.prototype={
$0(){return this.b.k(new A.yw(this.a,this.c))},
$S:0}
A.yw.prototype={
$0(){var s,r,q=this.a,p=A.k5(q.a),o=q.b
o=t.j.b(o)?J.aq(o):0
s=t.N
r=t.z
return this.b.$1(A.e(["path",p,"insert",o,"value",A.DA(t.f.a(q.c.h(0,"of")).G(0,s,r))],s,r))},
$S:1}
A.yM.prototype={
$0(){var s=this.a
return A.b0(s,new A.yL(s,this.b))},
$S:0}
A.yL.prototype={
$0(){var s=this.b
this.a.sct(s)
return s},
$S:0}
A.yP.prototype={
$1(a){var s=this,r=s.a&&s.b.length===0,q=s.c,p=t.N,o=t.z
return r?q.$1(A.e(["value",a],p,o)):q.$1(A.e(["path",s.d,"value",a],p,o))},
$S:125}
A.yN.prototype={
$1(a){return this.a.k(new A.yK(this.b,a))},
$S:4}
A.yK.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.yO.prototype={
$1(a){var s=this
if(a===s.a)return
s.b.k(new A.yJ(s.c,a,s.d))},
$S:4}
A.yJ.prototype={
$0(){return this.a.$1(A.LJ(this.b,this.c))},
$S:1}
A.Bk.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.zc.prototype={
$1(a){return t.P.a(a).h(0,"logic")!=null},
$S:2}
A.zg.prototype={
$1(a){return J.j(t.P.a(a).h(0,"state"),"kept")},
$S:2}
A.zf.prototype={
$2(a,b){var s,r
t.P.a(a)
t.kd.a(b)
s=A.G(a.h(0,"columns"))
r=A.F(s)
return new A.y(s,r.i("A(1)").a(b),r.i("y<1>")).gl(0)},
$S:126}
A.zd.prototype={
$0(){var s=this.a
return s.k(new A.zb(s))},
$S:0}
A.zb.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.a
o=p
n=A
m=J
s=2
return A.i(p.R("verify",A.e(["store",p.c.a],t.N,t.z)),$async$$0)
case 2:o.es=n.n(m.a5(b,"text"))
p.H()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.ze.prototype={
$0(){var s=this.a
return s.k(new A.za(s,this.b))},
$S:0}
A.za.prototype={
$0(){return A.h4(this.a,A.n(B.b.ga4(A.G(B.b.gC(this.b).h(0,"members"))).h(0,"sheet")))},
$S:1}
A.zi.prototype={
$1(a){return A.G(t.P.a(a).h(0,"columns"))},
$S:127}
A.zj.prototype={
$1(a){return t.P.a(a).h(0,"logic")!=null},
$S:2}
A.zk.prototype={
$1(a){return J.j(t.P.a(a).h(0,"state"),"kept")},
$S:2}
A.zl.prototype={
$2(a,b){var s=t.jA
s.a(a)
return s.a(b).b-a.b},
$S:151}
A.zm.prototype={
$1(a){t.jA.a(a)
return""+a.b+" \xd7 "+a.a},
$S:129}
A.zn.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"state"),"kept")},
$S:2}
A.z8.prototype={
$0(){var s=this.a
return s.k(new A.z7(s,this.b))},
$S:0}
A.z7.prototype={
$0(){return A.h5(this.a,this.b)},
$S:1}
A.z9.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=this,b="logic",a=null,a0="^\\s*=?\\s*\\(?pl\\.",a1="pl.col(",a2=c.a,a3=A.a3(a2.h(0,b)),a4=A.G(c.b.h(0,"differs")),a5=A.F(a4),a6=A.X(new A.y(a4,a5.i("A(1)").a(new A.z5(a2)),a5.i("y<1>")),t.P),a7=A.G(a2.h(0,"exceptions"))
a4=a3==null
if(!a4){a5=A.q(a0,!0,!1,!1)
s="= "+(a5.b.test(a3)||B.a.q(a3,a1)?a3:A.bf(a3,c.c.gaf(),!0,!0))}else s=""
a5=t.T
r=A.c([new A.k(A.n(a2.h(0,"name")),B.c,a,a)],a5)
if(a2.h(0,"cell")!=null)r.push(new A.k(A.b(a2.h(0,"cell")),B.h,a,a))
q=a2.h(0,"dtype")
q=A.b(q==null?"":q)
p=A.c([],a5)
if(c.d&&J.j(a2.h(0,"name"),"sheet"))p.push(new A.k(s,B.T,a,a))
else p.push(new A.av(a,a,a,!1,a,a,s,new A.z6(s,c.c,c.e,a2),"Daten",a,!0,!0,!1))
if(a6!=null){o=A.c([],t.s)
for(n=A.aO(t.j.a(a6.h(0,b)),0,t.z),m=J.a0(n.a),l=n.b,n=new A.a4(m,l,A.z(n).i("a4<1>")),k=c.f,j=c.c;n.m();){i=n.c
i=i>=0?new A.C(l+i,m.gp()):A.W(A.af())
h=i.a
g=i.b
if(!(h>=0&&h<k.length))return A.h(k,h)
i=A.b(k[h].h(0,"sheet"))
if(g!=null){f=A.b(g)
e=A.q(a0,!0,!1,!1)
d="= "+(e.b.test(f)||B.a.q(f,a1)?A.b(g):A.bf(A.b(g),j.gaf(),!0,!0))
f=d}else f="Daten"
o.push(i+": "+f)}p.push(new A.k("nicht in jedem Blatt gleich: "+B.b.B(o," \xb7 "),B.p,a,a))}r=A.c([new A.O(B.y,r,a),new A.k(q,B.c,a,a),new A.O(B.S,p,a)],a5)
if(a4)r.push(B.e6)
else if(J.j(a2.h(0,"state"),"kept")){a4=c.c.w
a4=J.j(a4==null?a:a4.h(0,"pending"),!0)?B.P:B.h
r.push(new A.k("rechnet \xfcber die Excel-Mappe",a4,A.cg(a2.h(0,"why")),a))}else r.push(B.aQ)
a4=A.c([],a5)
a2=t.g.a(a2.h(0,"reads"))
a2=J.a0(a2==null?B.l:a2)
q=c.c
while(a2.m())a4.push(A.EU(q,A.b(a2.gp()),a))
r.push(new A.O(B.y,a4,a))
a2=A.c([],a5)
for(a4=A.ag(a7,0,A.aF(8,"count",t.S),A.F(a7).c),a5=a4.$ti,a4=new A.R(a4,a4.gl(0),a5.i("R<Q.E>")),a5=a5.i("Q.E");a4.m();){p=a4.d
if(p==null)p=a5.a(p)
o=A.J(p.h(0,"row"))
if(p.h(0,b)!=null){p=p.h(0,b)
n=A.b(p)
m=A.q(a0,!0,!1,!1)
p="= "+(m.b.test(n)||B.a.q(n,a1)?A.b(p):A.bf(A.b(p),q.gaf(),!0,!0))}else p="fester Wert"
a2.push(new A.k("Zeile "+(o+1)+": "+p,B.c,a,a))}a4=a7.length
if(a4>8)a2.push(new A.k("\u2026 und "+(a4-8)+" weitere",B.c,a,a))
r.push(new A.O(B.S,a2,a))
return new A.aU(r,!1)},
$S:29}
A.z5.prototype={
$1(a){return J.j(t.P.a(a).h(0,"column"),this.a.h(0,"name"))},
$S:2}
A.z6.prototype={
$1(a){var s,r=this
if(a===r.a)s=null
else{s=r.b
s=s.k(new A.z4(s,r.c,r.d,a))}return s},
$S:4}
A.z4.prototype={
$0(){var s=this
return A.bZ(s.a,s.b,A.n(s.c.h(0,"name")),s.d)},
$S:1}
A.zh.prototype={
$1(a){t.P.a(a)
return"\xbb"+this.a+"\xab hei\xdft jetzt \xbb"+this.b+"\xab."},
$S:3}
A.z3.prototype={
$1(a){return"Blatt \xbb"+this.a+"\xab angelegt: "+J.hJ(t.j.a(t.P.a(a).h(0,"regions")),", ")+"."},
$S:3}
A.zu.prototype={
$0(){var s=this.a
return s.k(new A.zt(s))},
$S:0}
A.zt.prototype={
$0(){return A.hc(this.a,!1)},
$S:1}
A.zC.prototype={
$2(a,b){var s=this.a,r=A.F(s)
return new A.y(s,r.i("A(1)").a(new A.zD(a,b)),r.i("y<1>")).gl(0)},
$S:130}
A.zD.prototype={
$1(a){return J.j(t.P.a(a).h(0,this.a),this.b)},
$S:2}
A.zv.prototype={
$1(a){return J.j(t.P.a(a).h(0,"region"),this.a.c.c)},
$S:2}
A.zw.prototype={
$1(a){t.P.a(a)
return A.b(a.h(0,"region"))+"/"+A.b(a.h(0,"name"))===this.a},
$S:2}
A.zx.prototype={
$0(){var s=this.a
return s.k(new A.zs(s,this.b))},
$S:0}
A.zs.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:o=q.a
n=o
s=2
return A.i(o.R("check_port",A.e(["store",o.c.a],t.N,t.z)),$async$$0)
case 2:n.sb5(b)
p=q.b
o.aa("Gepr\xfcft: "+(J.j(p.$2("state","differs"),0)?"keine Abweichung":A.b(p.$2("state","differs"))+" weichen ab")+".")
o.H()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.zy.prototype={
$0(){var s=this.b
return this.a.b.aS(A.e(["file",s.h(0,"folder"),"url",s.h(0,"url")],t.N,t.z))},
$S:0}
A.zz.prototype={
$0(){var s=this.a
return s.k(new A.zr(s))},
$S:0}
A.zr.prototype={
$0(){return A.hc(this.a,!0)},
$S:1}
A.zA.prototype={
$0(){var s=this.a
s.bw=!s.bw
s.H()},
$S:0}
A.zB.prototype={
$0(){var s=this.a,r=this.b
s.eu=A.b(r.h(0,"region"))+"/"+A.b(r.h(0,"name"))
s.H()},
$S:0}
A.zL.prototype={
$1(a){t.P.a(a)
return this.a},
$S:3}
A.zH.prototype={
hK(a,b){var s=0,r=A.v(t.H),q=this,p
var $async$$2=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:p=q.a
p.R8=null
s=2
return A.i(A.jL(p,a,b),$async$$2)
case 2:return A.t(null,r)}})
return A.u($async$$2,r)},
$2(a,b){return this.hK(t.p.a(a),b)},
$S:131}
A.zI.prototype={
$0(){var s=this.b
return s.k(new A.zG(this.a,s))},
$S:0}
A.zG.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=q.b
p.R8=q.a.b
s=2
return A.i(A.hd(p),$async$$0)
case 2:p.H()
return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.zJ.prototype={
$0(){var s=this
return s.b.k(new A.zF(s.a,s.c,s.d))},
$S:0}
A.zF.prototype={
$0(){var s,r=this.c,q=this.a,p=A.F(r).c,o=A.S(A.ag(r,0,A.aF(q.b-1,"count",t.S),p),t.P)
o.push(q.a)
s=q.b-1
if(!(s>=0&&s<r.length))return A.h(r,s)
o.push(r[s])
B.b.u(o,A.ag(r,q.b+1,null,p))
return this.b.$2(o,"Schritt "+(q.b+1)+" eine Stelle nach oben.")},
$S:1}
A.zK.prototype={
$0(){var s=this
return s.b.k(new A.zE(s.a,s.c,s.d))},
$S:0}
A.zE.prototype={
$0(){var s=this.c,r=this.a,q=A.F(s).c,p=A.S(A.ag(s,0,A.aF(r.b,"count",t.S),q),t.P)
B.b.u(p,A.ag(s,r.b+1,null,q))
return this.b.$2(p,"Schritt \xbb"+A.DM(r.a)+"\xab entfernt.")},
$S:1}
A.zX.prototype={
hL(a,b){var s=0,r=A.v(t.H),q=this,p,o,n,m,l
var $async$$2=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:l=q.a
l.R8=null
p=q.b
o=q.c+1
n=A.F(p).c
m=A.S(A.ag(p,0,A.aF(o,"count",t.S),n),t.P)
m.push(a)
B.b.u(m,A.ag(p,o,null,n))
s=2
return A.i(A.jL(l,m,b),$async$$2)
case 2:return A.t(null,r)}})
return A.u($async$$2,r)},
$2(a,b){return this.hL(t.P.a(a),b)},
$S:34}
A.zY.prototype={
$2(a,b){var s=0,r=A.v(t.u),q,p=this,o,n
var $async$$2=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:s=3
return A.i(p.a.b.a0(a,b),$async$$2)
case 3:o=d
n=o==null?null:J.kd(o)
q=n==null||n.length===0?null:n
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$$2,r)},
$1(a){return this.$2(a,"")},
$S:132}
A.A9.prototype={
$1(a){var s,r,q,p,o=A.c([],t.s)
for(s=a.split(","),r=s.length,q=0;q<r;++q){p=B.a.v(s[q])
if(p.length!==0)o.push(p)}return o},
$S:133}
A.zZ.prototype={
$0(){var s=this
return s.a.k(new A.zW(s.b,s.c,s.d))},
$S:0}
A.zW.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.i(q.a.$1("Zeilen behalten, f\xfcr die gilt (z. B. \xbbmenge > 2 und region = Nord\xab oder pl.\u2026):"),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.i(q.b.$2(A.e(["op","filter","when",B.a.E(p,"pl.")?p:A.FV(p,q.c),"text",p],t.N,t.z),"Gefiltert: "+p+"."),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.A_.prototype={
$0(){return this.a.k(new A.zV(this.b,this.c))},
$S:0}
A.zV.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o,n
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.i(q.a.$1('Neue Spalte: Name = Ausdruck von Polars (z. B. netto = pl.col("betrag") / 1.19):'),$async$$0)
case 2:p=b
o=p==null
n=o?null:B.a.aw(p,"=")
if(n==null)n=-1
s=!o&&n>0?3:4
break
case 3:o=B.a.v(B.a.A(p,0,n))
s=5
return A.i(q.b.$2(A.e(["op","add","name",o,"expr",B.a.v(B.a.O(p,n+1))],t.N,t.z),"Spalte "+o+" hinzugef\xfcgt."),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.A0.prototype={
$0(){var s=this
return s.a.k(new A.zU(s.b,s.c,s.d,s.e))},
$S:0}
A.zU.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.i(q.a.$2("Diese Spalten behalten (mit Komma getrennt):",B.b.B(q.b,", ")),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.i(q.c.$2(A.e(["op","select","columns",q.d.$1(p)],t.N,t.z),"Spalten gew\xe4hlt: "+p+"."),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.A1.prototype={
$0(){var s=this
return s.a.k(new A.zT(s.b,s.c,s.d))},
$S:0}
A.zT.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.i(q.a.$1("Diese Spalten entfernen (mit Komma getrennt):"),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.i(q.b.$2(A.e(["op","drop","columns",q.c.$1(p)],t.N,t.z),"Spalten entfernt: "+p+"."),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.A2.prototype={
$0(){var s=this
return s.a.k(new A.zS(s.b,s.c,s.d))},
$S:0}
A.zS.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=3
return A.i(p.a.$1("Umbenennen: alt = neu (mehrere mit Komma):"),$async$$0)
case 3:i=b
if(i==null){s=1
break}o=t.N
n=A.x(o,o)
for(m=p.b.$1(i),l=m.length,k=0;k<m.length;m.length===l||(0,A.p)(m),++k){j=m[k]
if(B.a.q(j,"="))n.j(0,B.a.v(B.b.gC(j.split("="))),B.a.v(B.b.ga4(j.split("="))))}s=n.a!==0?4:5
break
case 4:s=6
return A.i(p.c.$2(A.e(["op","rename","columns",n],o,t.z),"Umbenannt: "+i+"."),$async$$0)
case 6:case 5:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.A3.prototype={
$0(){return this.a.k(new A.zR(this.b,this.c))},
$S:0}
A.zR.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=3
return A.i(p.a.$1("Sortieren nach (Spalte, \xbbabsteigend\xab dahinter f\xfcr gro\xdf nach klein):"),$async$$0)
case 3:m=b
if(m==null){s=1
break}o=B.a.aE(m.toLowerCase(),"absteigend")
n=t.N
s=4
return A.i(p.b.$2(A.e(["op","sort","by",A.c([A.e(["column",B.a.v(B.a.Y(m,A.q("\\s*absteigend$",!1,!1,!1),"")),"desc",o],n,t.K)],t.ic)],n,t.z),"Sortiert: "+m+"."),$async$$0)
case 4:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.A4.prototype={
$0(){var s=this
return s.a.k(new A.zQ(s.b,s.c,s.d))},
$S:0}
A.zQ.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.i(q.a.$1("Gruppieren nach (Spalten mit Komma); dazu je Gruppe die Anzahl:"),$async$$0)
case 2:o=b
s=o!=null?3:4
break
case 3:p=t.N
s=5
return A.i(q.b.$2(A.e(["op","group","by",q.c.$1(o),"values",A.c([A.e(["name","Anzahl","how","count"],p,p)],t.r)],p,t.z),"Gruppiert nach "+o+"."),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.A5.prototype={
$0(){var s=this,r=s.a
return r.k(new A.zP(s.b,r,s.c,s.d))},
$S:0}
A.zP.prototype={
$0(){var s=0,r=A.v(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:g=p.a
f=[]
for(o=p.b,n=o.gae(),m=n.length,l=0;l<n.length;n.length===m||(0,A.p)(n),++l){k=n[l]
if(!J.j(k.h(0,"name"),o.c.c))f.push(k.h(0,"name"))}s=3
return A.i(g.$1("Verbinden mit welcher Tabelle? ("+B.b.B(f,", ")+")"),$async$$0)
case 3:j=b
if(j==null){s=1
break}s=4
return A.i(g.$1("\xdcber welche Spalten? eigene = ihre (z. B. kunde = id):"),$async$$0)
case 4:i=b
g=A.c([],t.E)
f=i==null?"":i
f=p.c.$1(f)
o=f.length
n=t.s
l=0
for(;l<f.length;f.length===o||(0,A.p)(f),++l){h=f[l]
g.push(B.a.q(h,"=")?A.c([B.a.v(B.b.gC(h.split("="))),B.a.v(B.b.ga4(h.split("=")))],n):A.c([h,h],n))}s=g.length!==0?5:6
break
case 5:s=7
return A.i(p.d.$2(A.e(["op","join","table",j,"on",g],t.N,t.z),"Verbunden mit "+j+"."),$async$$0)
case 7:case 6:case 1:return A.t(q,r)}})
return A.u($async$$0,r)},
$S:1}
A.A6.prototype={
$0(){var s=this
return s.a.k(new A.zO(s.b,s.c,s.d))},
$S:0}
A.zO.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.i(q.a.$1("Zeilen welcher Tabellen anf\xfcgen? (mit Komma getrennt)"),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.i(q.b.$2(A.e(["op","concat","tables",q.c.$1(p)],t.N,t.z),"Angef\xfcgt: "+p+"."),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.A7.prototype={
$0(){return this.a.k(new A.zN(this.b,this.c))},
$S:0}
A.zN.prototype={
$0(){var s=0,r=A.v(t.H),q=this,p,o
var $async$$0=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:s=2
return A.i(q.a.$2("Wie viele Zeilen behalten?","10"),$async$$0)
case 2:p=b
o=A.ei(p==null?"":p,null)
s=o!=null&&o>0?3:4
break
case 3:s=5
return A.i(q.b.$2(A.e(["op","head","n",o],t.N,t.z),"Erste "+A.b(o)+" Zeilen."),$async$$0)
case 5:case 4:return A.t(null,r)}})
return A.u($async$$0,r)},
$S:1}
A.A8.prototype={
$0(){return this.a.k(new A.zM(this.b))},
$S:0}
A.zM.prototype={
$0(){return this.a.$2(A.e(["op","unique"],t.N,t.z),"Doppelte Zeilen entfernt.")},
$S:1}
A.Cq.prototype={
$1(a){var s=this.a,r=A.F(s)
return A.X(new A.y(s,r.i("A(1)").a(new A.Cr(a)),r.i("y<1>")),t.P)},
$S:58}
A.Cr.prototype={
$1(a){return J.j(t.P.a(a).h(0,"op"),this.a)},
$S:2}
A.CG.prototype={
$1(a){var s,r,q,p,o=A.c([],t.s)
t.g.a(a)
s=J.a0(a==null?B.u:a)
r=t.f
while(s.m()){q=s.gp()
if(r.b(q)){p=q.h(0,"column")
p=A.b(p==null?q.h(0,"name"):p)}else p=A.b(q)
o.push(p)}return B.b.B(o,", ")},
$S:14}
A.AN.prototype={
$1(a){return t.q.a(a).f.length!==0},
$S:55}
A.Bm.prototype={
$1(a){return t.O.a(a).a===this.a.a.b},
$S:30}
A.Bo.prototype={
$2(a,b){var s=null,r=this.a.a.r.$2(a,b)
return new A.b7(r.a,r.b,r.c,s,r.e,r.f,s,s,s)},
$S:32}
A.Bn.prototype={
$2(a,b){var s,r,q
A.J(a)
A.J(b)
s=A.c([],t.h)
for(r=J.a0(this.a.a.d.$2(a,b));r.m();){q=A.jY(r.gp())
if(q!=null)s.push(q)}return s},
$S:54}
A.dn.prototype={
n(a){return this.a},
$iaN:1}
A.dY.prototype={
geU(){return null},
ghn(){return null}}
A.ib.prototype={
$2(a,b){return this.hD(A.n(a),t.P.a(b))},
$1(a){return this.$2(a,B.D)},
hD(a,b){var s=0,r=A.v(t.P),q,p=this,o,n,m
var $async$$2=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:s=3
return A.i(p.c.ca("POST",p.a.b6("api/"+p.b+"/"+a),null,B.q.bh(b,null),null),$async$$2)
case 3:o=d
n=B.q.bg(B.t.ck(o.w),null)
m=o.b
if(m!==200)throw A.l(A.CV(t.f.b(n)?A.b(n.h(0,"error")):"HTTP "+m))
q=t.P.a(n)
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$$2,r)},
geU(){return new A.mD(this)}}
A.mD.prototype={
$2(a,b){return this.hE(a,t.L.a(b))},
hE(a,b){var s=0,r=A.v(t.H),q=this,p,o
var $async$$2=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.i(p.c.ca("PUT",p.a.b6("files/"+p.b+"/"+A.Dr(2,a,B.t,!1)),null,b,null),$async$$2)
case 2:o=d
if(o.b!==200)throw A.l(A.CV(A.L7(A.JM(o.e)).ck(o.w)))
return A.t(null,r)}})
return A.u($async$$2,r)},
$S:52}
A.hV.prototype={}
A.f2.prototype={}
A.de.prototype={}
A.CI.prototype={
$1(a){return A.aY(a)*this.a},
$S:51}
A.CJ.prototype={
$1(a){return A.aY(a)>=this.a},
$S:50}
A.CF.prototype={
$1(a){return isFinite(A.aY(a))},
$S:50}
A.BI.prototype={
$1(a){var s=this.a,r=this.b
return s.a-(a-B.b.gC(r))/(B.b.ga4(r)-B.b.gC(r))*(s.a-s.b)},
$S:51}
A.BH.prototype={
$1(a){return a.length>14?B.a.A(a,0,13)+"\u2026":a},
$S:9}
A.BJ.prototype={
$1(a){var s=t.gL
return new A.U(B.bL,s.a(new A.BK(s.a(a))),t.gQ).ds(0)},
$S:137}
A.BK.prototype={
$1(a){var s
A.n(a)
s=this.a
return".xc-f-"+a+"{fill:"+A.b(s.$1(a))+"}.xc-s-"+a+"{stroke:"+A.b(s.$1(a))+"}"},
$S:9}
A.BL.prototype={
$1(a){var s=B.a0.h(0,a)
s.toString
return s},
$S:9}
A.BM.prototype={
$1(a){var s=B.a1.h(0,a)
s.toString
return s},
$S:9}
A.BN.prototype={
$1(a){return"var(--"+a+")"},
$S:9}
A.BO.prototype={
$1(a){var s=B.a1.h(0,a)
s.toString
return s},
$S:9}
A.BP.prototype={
$1(a){var s=B.a0.h(0,a)
s.toString
return s},
$S:9}
A.BQ.prototype={
$1(a){t.aL.a(a)
return B.f.am(a.a,1)+","+B.f.am(a.b,1)},
$S:138}
A.hW.prototype={
eQ(a,b){var s,r
t.P.a(b)
s=++this.f
r=new A.Y($.V,t.dL)
this.r.j(0,s,new A.aH(r,t.du))
this.a.$1(A.e(["jsonrpc","2.0","id",s,"method",a,"params",b],t.N,t.z))
return r},
hm(a,b){return this.a.$1(A.e(["jsonrpc","2.0","method",a,"params",t.P.a(b)],t.N,t.z))},
kl(a){return this.hm(a,B.D)},
d9(){var s=0,r=A.v(t.H),q=this,p,o,n,m
var $async$d9=A.w(function(a,b){if(a===1)return A.r(b,r)
for(;;)switch(s){case 0:p=t.N
o=t.z
m=t.Y
s=2
return A.i(q.eQ("ui/initialize",A.e(["protocolVersion","2026-01-26","appInfo",A.e(["name","excelinator","version","0.1.0"],p,p),"appCapabilities",A.e(["availableDisplayModes",A.c(["inline","fullscreen"],t.s)],p,t.a)],p,o)),$async$d9)
case 2:n=m.a(b.h(0,"hostContext"))
n=n==null?null:n.G(0,p,o)
q.b=n==null?A.x(p,o):n
q.kl("ui/notifications/initialized")
return A.t(null,r)}})
return A.u($async$d9,r)},
$2(a,b){return this.hC(A.n(a),t.P.a(b))},
$1(a){return this.$2(a,B.D)},
hC(a,b){var s=0,r=A.v(t.P),q,p=this,o,n,m,l,k,j
var $async$$2=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:k=t.N
s=3
return A.i(p.eQ("tools/call",A.e(["name","app_call","arguments",A.e(["op",a,"args",b],k,t.K)],k,t.z)),$async$$2)
case 3:j=d
k=A.c([],t.s)
o=t.g.a(j.h(0,"content"))
o=J.a0(o==null?B.l:o)
n=t.f
while(o.m()){m=n.a(o.gp()).h(0,"text")
k.push(A.b(m==null?"":m))}l=B.b.ds(k)
if(J.j(j.h(0,"isError"),!0))throw A.l(A.CV(l))
q=t.P.a(B.q.bg(l,null))
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$$2,r)},
skp(a){this.c=t.aT.a(a)},
sko(a){this.d=t.Z.a(a)},
skr(a){this.e=t.Z.a(a)},
bq(a){return this.a.$1(a)}}
A.br.prototype={
b0(){return"GridKey."+this.b}}
A.mg.prototype={
gcC(){var s,r,q,p,o,n=this.x
if(n==null)n=this.w
s=n.a
r=this.w
q=r.a
p=s<q?s:q
s=s>q?s:q
q=n.b
r=r.b
o=q<r?q:r
return new A.cc([p,s,o,q>r?q:r])},
hQ(a,b){var s=this,r=s.a
a=B.e.aq(a,0,r>0?r-1:0)
if(a===s.f&&b===s.r)return
s.f=a
s.r=b
s.e.$0()},
kc(a,b,c){var s,r,q,p,o=this,n=o.w,m=n.a,l=n.b,k=o.r,j=k>2?k-1:1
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
l=r}}k=B.e.aq(m,0,k)
q=B.e.aq(l,0,o.b-1)
p=c&&a!==B.X&&a!==B.a8
o.fE(new A.C(k,q),p)},
fE(a,b){var s,r,q,p=this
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
A.BU.prototype={
$1(a){return":root{"+t.je.a(a).gac().aV(0,new A.BV(),t.N).B(0,";")+"}"},
$S:139}
A.BV.prototype={
$1(a){t.gc.a(a)
return"--"+a.a+":"+a.b},
$S:44}
A.iO.prototype={}
A.dr.prototype={}
A.ah.prototype={}
A.c4.prototype={
b0(){return"Lay."+this.b}}
A.O.prototype={}
A.aI.prototype={
b0(){return"Tone."+this.b}}
A.k.prototype={}
A.ea.prototype={}
A.fb.prototype={}
A.bN.prototype={
b0(){return"ChartKind."+this.b}}
A.e0.prototype={}
A.f.prototype={}
A.dv.prototype={
gjH(){var s=this.a,r=A.F(s),q=t.ge
r=A.X(new A.y(s,r.i("A(1)").a(new A.nb(this)),r.i("y<1>")),q)
return r==null?A.X(s,q):r},
gjw(){var s,r,q,p,o,n,m=A.c([],t.T)
for(s=this.a,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q)for(p=s[q].b,o=p.length,n=0;n<p.length;p.length===o||(0,A.p)(p),++n)B.b.u(m,p[n].b)
return m}}
A.nb.prototype={
$1(a){return t.ge.a(a).a===this.a.b},
$S:49}
A.aP.prototype={}
A.aj.prototype={}
A.av.prototype={}
A.cx.prototype={}
A.bF.prototype={}
A.bc.prototype={}
A.aU.prototype={}
A.co.prototype={
b0(){return"Ground."+this.b}}
A.dg.prototype={}
A.bP.prototype={}
A.cZ.prototype={}
A.lY.prototype={}
A.b7.prototype={}
A.fB.prototype={}
A.dw.prototype={}
A.im.prototype={}
A.CA.prototype={
$2(a,b){t.lX.a(b)
return b.length===0?null:new A.cx(a,b)},
$S:141}
A.Cv.prototype={
$1(a){A.n(a)
return new A.ay(a,a+this.a,"Spalte")},
$S:31}
A.Cw.prototype={
$1(a){return B.a.E(A.n(a),"pl.")===B.a.E(this.a,"pl.")},
$S:8}
A.Cx.prototype={
$1(a){var s
A.n(a)
s=B.a.E(a,"pl.")?"Polars":"Methode"
return new A.ay(a,a+"(",s)},
$S:31}
A.Cy.prototype={
$1(a){var s
A.n(a)
s=this.a.b
if(1>=s.length)return A.h(s,1)
return a.toLowerCase()===s[1].toLowerCase()},
$S:8}
A.Cz.prototype={
$1(a){var s
A.n(a)
s=this.a
s=s==null?"Spalte":"Spalte von "+s
return new A.ay(a,a+"]",s)},
$S:31}
A.BR.prototype={
$1(a){return A.n(a).toLowerCase()===this.a},
$S:8}
A.BS.prototype={
$1(a){return B.a.E(A.n(a).toLowerCase(),this.a)},
$S:8}
A.CD.prototype={
$2(a,b){A.a3(a)
A.n(b)
return a==null||b.length>a.length?b:a},
$S:143}
A.Bp.prototype={
$1(a){return B.a.bm(B.e.n(A.bG(a)),4,"0")+"-"+B.a.bm(B.e.n(A.cw(a)),2,"0")+"-"+B.a.bm(B.e.n(A.fv(a)),2,"0")},
$S:144}
A.C6.prototype={
$1(a){var s,r,q=null
if(!(a==null)){s=A.eT(a)
A:{if(s!=null){q=s===B.f.aX(s)&&Math.abs(s)<1e15?""+B.f.aj(s):A.b(s)
break A}r=A.k2(a)
q=r==null?a:r
break A}}return q},
$S:48}
A.C7.prototype={
$1(a){var s,r=A.eT(a)
A:{if(r!=null){s=r===B.f.aX(r)&&Math.abs(r)<1e15?""+B.f.aj(r):A.b(r)
break A}s=A.k2(a)
if(s==null)s=a
break A}return s},
$S:9}
A.CB.prototype={
$1(a){var s=new A.bO(a)
return s.aU(s,0,new A.CC(),t.S)-1},
$S:60}
A.CC.prototype={
$2(a,b){return A.J(a)*26+A.J(b)-64},
$S:146}
A.bE.prototype={
b0(){return"Level."+this.b}}
A.a7.prototype={
gdn(){var s=this.a,r=A.c([s],t.o)
s=s!=null
if(s)r.push(this.b.b)
if(s)r.push(this.c)
s=t.ia
return"#/"+A.fm(new A.ds(r,s),s.i("a(o.E)").a(A.L0()),s.i("o.E"),t.N).B(0,"/")},
N(a,b){if(b==null)return!1
return b instanceof A.a7&&b.a==this.a&&b.b===this.b&&b.c==this.c},
gM(a){return A.cv(this.a,this.b,this.c,B.o)},
n(a){return this.gdn()}}
A.n4.prototype={
$1(a){var s=this.a,r=s.length
if(r>a&&s[a].length!==0){if(!(a<r))return A.h(s,a)
s=s[a]}else s=null
return s},
$S:47}
A.n5.prototype={
$1(a){return t.nB.a(a).b===this.a.$1(1)},
$S:46}
A.CK.prototype={
$1(a){return t.O.a(a).a===this.a},
$S:30}
A.C4.prototype={
$1(a){var s
A.n(a)
s=this.a.b
if(1>=s.length)return A.h(s,1)
s=s[1]
s.toString
return a.toLowerCase()===B.a.v(s).toLowerCase()},
$S:8}
A.C5.prototype={
$1(a){return"("+A.n(a)+")"},
$S:9}
A.B4.prototype={
$1(a){var s=A.q("[A-Za-z0-9_.$\xc4\xd6\xdc\xe4\xf6\xfc\xdf]",!0,!1,!1)
return s.b.test(a)},
$S:8}
A.Cb.prototype={
$1(a){return B.a.bm(B.e.n(a),2,"0")},
$S:33}
A.C9.prototype={
$1(a){return A.n(a)==="0"},
$S:8}
A.Ca.prototype={
$1(a){return A.n(a)==="#"},
$S:8}
A.Cc.prototype={
$1(a){var s,r,q,p,o,n,m=A.c([],t.s)
for(s=A.q('"([^"]*)"|([\u20ac$\xa3\xa5])',!0,!1,!1).be(0,a),s=new A.es(s.a,s.b,s.c),r=t.lu;s.m();){q=s.d
p=(q==null?r.a(q):q).b
o=p.length
if(1>=o)return A.h(p,1)
n=p[1]
if(n==null){if(2>=o)return A.h(p,2)
p=p[2]
p.toString}else p=n
m.push(p)}return B.a.v(B.b.ds(m))},
$S:9}
A.nz.prototype={
$1(a){var s=B.b.gC(t.a.a(a))
if(s.length===0)s="Jemand anderes"
else if(s==="Agent")s="Der Agent"
return"Nicht ge\xe4ndert: "+s+" hat inzwischen etwas ge\xe4ndert. Die Anzeige ist jetzt auf dem neuen Stand; bitte die \xc4nderung noch einmal machen."},
$S:7}
A.nA.prototype={
$1(a){var s
t.a.a(a)
if(B.b.gC(a)==="another program")s="Ein anderes Programm"
else{s=B.b.gC(a)
if(s.length===0)s="Jemand anderes"
else if(s==="Agent")s="Der Agent"}if(1>=a.length)return A.h(a,1)
return"Nicht ge\xe4ndert: "+s+" arbeitet gerade an diesen Daten (seit "+a[1]+" s). Bitte gleich noch einmal versuchen."},
$S:7}
A.nB.prototype={
$1(a){return"Nicht ge\xe4ndert: In diesen Ordner l\xe4sst sich nicht schreiben ("+B.b.gC(t.a.a(a))+")."},
$S:7}
A.nM.prototype={
$1(a){t.a.a(a)
return"Nicht ge\xe4ndert: Dieser Ordner ist in einem anderen Reiter des Browsers offen und wird dort ge\xe4ndert. Hier l\xe4sst er sich nur ansehen; \xe4ndern Sie ihn im anderen Reiter."},
$S:7}
A.nS.prototype={
$1(a){t.a.a(a)
return"Das geht nur ohne die Mappe: Welche Tabellen und Spalten es gibt, bestimmt die Mappe. In der Mappe \xe4ndern, oder \xbbOhne Mappe weiter \u2026\xab."},
$S:7}
A.nT.prototype={
$1(a){return"Es gibt keine Tabelle \xbb"+B.b.gC(t.a.a(a))+"\xab."},
$S:7}
A.nU.prototype={
$1(a){var s
t.a.a(a)
s=B.b.gC(a)
if(1>=a.length)return A.h(a,1)
return"\xbb"+s+"\xab hat keine Spalte \xbb"+a[1]+"\xab."},
$S:7}
A.nV.prototype={
$1(a){return"Es gibt schon eine Tabelle \xbb"+B.b.gC(t.a.a(a))+"\xab."},
$S:7}
A.nW.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+"\xab kann kein Name einer Tabelle sein: Buchstaben, Ziffern und _, vorn keine Ziffer (Formeln schreiben ihn so)."},
$S:7}
A.nX.prototype={
$1(a){var s
t.a.a(a)
s=B.b.gC(a)
if(1>=a.length)return A.h(a,1)
return s+" ist nicht gebaut wie die Daten hier: "+A.HX(a[1])+". Nichts wurde ge\xe4ndert."},
$S:7}
A.nY.prototype={
$1(a){return B.b.gC(t.a.a(a))+" ist nicht als UTF-8 gespeichert: in Excel als \xbbCSV UTF-8\xab speichern."},
$S:7}
A.nC.prototype={
$1(a){return"Die Formel liest Zellen nach ihrer Adresse ("+B.b.gC(t.a.a(a))+"): Daten haben keine Zellen, nur Spalten und benannte Werte."},
$S:7}
A.nD.prototype={
$1(a){t.a.a(a)
return"Nicht ge\xe4ndert: Mit diesen Daten w\xe4re die Mappe anders gebaut (eine Tabelle stie\xdfe an das, was neben oder unter ihr steht). Die Tabelle anders lang machen oder in der Mappe Platz schaffen."},
$S:7}
A.nE.prototype={
$1(a){return"Die Datei passt nicht zu "+B.b.gC(t.a.a(a))+": Die Werte dort sind von anderer Art (Text statt Zahl, kein Datum \u2026). Nichts wurde \xfcbernommen."},
$S:7}
A.nF.prototype={
$1(a){return"Die erste Zeile soll die Kopfzeile sein, aber "+B.b.gC(t.a.a(a))+" ist leer: dort einen Namen eintragen, oder \xbbTabelle hat \xdcberschriften\xab abw\xe4hlen."},
$S:7}
A.nG.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+"\xab steht zweimal in der Kopfzeile: Jede Spalte einer Tabelle braucht einen eigenen Namen."},
$S:7}
A.nH.prototype={
$1(a){return B.b.gC(t.a.a(a))+" hat keine Zeile mit Daten."},
$S:7}
A.nI.prototype={
$1(a){var s
t.a.a(a)
s=B.b.gC(a)
if(1>=a.length)return A.h(a,1)
return s+" \xfcberschneidet die Tabelle \xbb"+a[1]+"\xab: Tabellen \xfcberschneiden sich nicht."},
$S:7}
A.nJ.prototype={
$1(a){t.a.a(a)
return"Der fr\xfchere Stand l\xe4sst sich nicht zur\xfcckholen: Ein anderes Programm hat an Ort und Stelle in die Dateien geschrieben."},
$S:7}
A.nK.prototype={
$1(a){return B.b.gC(t.a.a(a))+" darf Daten \xe4ndern, aber nicht die Datei als Ganzes: neu \xf6ffnen, ohne Mappe weiter, eine Version wiederherstellen. Das macht, wer sie verwaltet."},
$S:7}
A.nL.prototype={
$1(a){return B.b.gC(t.a.a(a))+" darf hier nur lesen."},
$S:7}
A.nN.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+'\xab kann kein Name einer Version sein: 1 bis 60 Zeichen, ohne / \\ : * ? " < > |.'},
$S:7}
A.nO.prototype={
$1(a){return"Eine Version \xbb"+B.b.gC(t.a.a(a))+"\xab gibt es schon."},
$S:7}
A.nP.prototype={
$1(a){return"Eine Version \xbb"+B.b.gC(t.a.a(a))+"\xab gibt es nicht."},
$S:7}
A.nQ.prototype={
$1(a){return"\xbb"+B.b.gC(t.a.a(a))+"\xab sind Einzelwerte, keine Zeilen: Eine PivotTable entsteht aus einer Tabelle."},
$S:7}
A.nR.prototype={
$1(a){return"Der Stand vor \xbb"+B.b.gC(t.a.a(a))+"\xab l\xe4sst sich nicht zur\xfcckholen: Ein anderes Programm hat in die Dateien geschrieben."},
$S:7}
A.ny.prototype={
$1(a){var s,r,q,p,o
A.n(a)
s=A.q('^"(.+)": the file has no column (.+)$',!0,!1,!1).X(a)
if(s!=null){r=s.b
q=r.length
if(1>=q)return A.h(r,1)
p=r[1]
if(2>=q)return A.h(r,2)
r=r[2]
r.toString
return"f\xfcr \xbb"+A.b(p)+"\xab fehlt ihr die Spalte "+A.DN(r,A.q('"([^"]+)"',!0,!1,!1),t.jt.a(t.po.a(new A.nx())),null)}o=A.q('^"(.+)": no table',!0,!1,!1).X(a)
if(o==null)r=a
else{r=o.b
if(1>=r.length)return A.h(r,1)
r="keine ihrer Tabellen hat die Spalten von \xbb"+A.b(r[1])+"\xab"}return r},
$S:9}
A.nx.prototype={
$1(a){return"\xbb"+A.b(a.h(0,1))+"\xab"},
$S:17}
A.du.prototype={}
A.dt.prototype={
cY(a){var s
this.b=a
s=this.c
if(s!=null)s.$0()
return a.d.a},
jy(a){var s,r=this.b
this.b=null
s=this.c
if(s!=null)s.$0()
if(r!=null)r.d.aP(a)},
a0(a,b){return this.cY(new A.du(a,b,!0,new A.aH(new A.Y($.V,t.aq),t.jk)))},
aR(a){return this.a0(a,"")},
ar(a){var s=0,r=A.v(t.y),q,p=this
var $async$ar=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:s=3
return A.i(p.cY(new A.du(a,"",!1,new A.aH(new A.Y($.V,t.aq),t.jk))),$async$ar)
case 3:q=c!=null
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$ar,r)},
eN(){var s=new A.Y($.V,t.ln),r=new A.aH(s,t.ep),q=A.m(A.m(v.G.document).createElement("input"))
q.type="file"
q.accept=".xlsx,.xlsm,.xls,.parquet,.csv,.tsv"
q.onchange=A.bg(new A.n0(q,r))
q.addEventListener("cancel",A.bg(new A.n1(r)))
q.click()
return s},
cE(a){var s,r,q
try{s=v.G
r=A.a3(A.m(A.m(s.window).localStorage).getItem("excelinator."+a))
if(r==null)s=a==="name"?A.a3(A.m(A.m(s.window).localStorage).getItem("name")):null
else s=r
if(s==null)s=this.d.h(0,a)
return s}catch(q){s=this.d.h(0,a)
return s}},
cF(a,b){var s
this.d.j(0,a,b)
try{A.m(A.m(v.G.window).localStorage).setItem("excelinator."+a,b)}catch(s){}},
bL(a){var s=0,r=A.v(t.H)
var $async$bL=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:s=2
return A.i(A.d9(A.m(A.m(A.m(A.m(v.G.window).navigator).clipboard).writeText(a)),t.X),$async$bL)
case 2:return A.t(null,r)}})
return A.u($async$bL,r)},
aS(a){var s=t.P.a(a).h(0,"url")
if(typeof s=="string")this.a.$1(s)},
sjF(a){this.c=t.Z.a(a)},
$iCY:1}
A.n0.prototype={
$1(a){var s,r
A.m(a)
s=A.L(this.a.files)
r=s==null?null:A.L(s.item(0))
if(r==null)return this.b.aP(null)
s=this.b
A.d9(A.m(r.arrayBuffer()),t.eb).dF(new A.n_(s,r),s.gha(),t.H)},
$S:5}
A.n_.prototype={
$1(a){t.eb.a(a)
return this.a.aP(new A.C(A.n(this.b.name),A.D4(a,0,null)))},
$S:36}
A.n1.prototype={
$1(a){A.m(a)
return this.a.aP(null)},
$S:5}
A.hK.prototype={
a0(a,b){return this.a.cY(new A.du(a,b,!0,new A.aH(new A.Y($.V,t.aq),t.jk)))},
aR(a){return this.a0(a,"")},
ar(a){return this.a.ar(a)},
eN(){return this.a.eN()},
bL(a){return this.a.bL(a)},
cE(a){return this.a.cE(a)},
cF(a,b){return this.a.cF(a,b)},
aS(a){return this.jQ(t.P.a(a))},
jQ(a){var s=0,r=A.v(t.H),q,p=this,o,n,m,l
var $async$aS=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:l=a.h(0,"file")
if(typeof l!="string"){s=1
break}s=3
return A.i(p.b.dz(l),$async$aS)
case 3:o=c
if(o==null){s=1
break}n=A.Eh()
m=v.G
n.href=A.n(m.URL.createObjectURL(A.m(new m.Blob(A.c([o],t.aA)))))
n.download=B.b.ga4(l.split("/"))
n.click()
m.URL.revokeObjectURL(A.n(n.href))
case 1:return A.t(q,r)}})
return A.u($async$aS,r)},
$iCY:1}
A.AP.prototype={
$1(a){},
$S:4}
A.AQ.prototype={
$0(){var s=this.b,r=s.c.gdn(),q=this.a
if(r===q.a||s.bi>0)return
q.a=r
s=this.c
if(A.n(s.hash)!==r)q=!(A.n(s.hash).length===0&&r==="#/")
else q=!1
if(q)s.hash=r},
$S:0}
A.AR.prototype={
$1(a){var s,r
A.m(a)
s=this.b
r=this.a
if(A.n(s.hash)===r.a)return
r.a=A.n(s.hash)
this.c.aJ(A.n3(A.n(s.hash)))},
$S:10}
A.AS.prototype={
$1(a){return this.a.a7("Nicht gespeichert: Der Browser hat die \xc4nderung nicht ablegen k\xf6nnen ("+a+"). Bitte die Seite nicht schlie\xdfen und \xbbAls Excel-Datei speichern\xab nutzen.",!0)},
$S:4}
A.AT.prototype={
$1(a){var s
t.a9.a(a)
if(a==null)return this.a.cv("excelinator")
s=this.a
s.skn(new A.AO(this.b))
return s.cf(a.a,a.b)},
$S:153}
A.AO.prototype={
$1(a){var s=this.a
return s.k(s.gcb())},
$S:4}
A.AU.prototype={
$1(a){A.be(a)},
$S:43}
A.B6.prototype={
$1(a){this.a.href=a
return a},
$S:4}
A.B7.prototype={
$0(){var s=this.b,r=s.c.gdn(),q=this.a
if(r===q.a||s.bi>0)return
q.a=r
s=this.c
if(A.n(s.hash)!==r)q=A.n(s.hash).length===0&&r==="#/"
else q=!0
if(q)return
if(B.a.E(r,A.n(s.hash))&&A.n(s.hash).length>2)A.m(A.m(v.G.window).history).replaceState(null,"",r)
else s.hash=r},
$S:0}
A.B8.prototype={
$1(a){var s,r
A.m(a)
s=this.b
r=this.a
if(A.n(s.hash)===r.a)return
r.a=A.n(s.hash)
this.c.aJ(A.n3(A.n(s.hash)))},
$S:10}
A.B9.prototype={
$1(a){var s,r
t.P.a(a)
if(typeof a.h(0,"who")=="string")return this.a.aT=A.n(a.h(0,"who"))
s=this.a
if(s.aT!=null)return null
r=this.b
return r.cY(new A.du("Ihr Name (er steht im Verlauf bei Ihren \xc4nderungen):","",!0,new A.aH(new A.Y($.V,t.aq),t.jk))).bU(new A.B5(r,s),t.u)},
$S:57}
A.B5.prototype={
$1(a){var s
A.a3(a)
if(a==null||B.a.v(a).length===0)return null
s=B.a.v(a)
this.a.cF("name",s)
return this.b.aT=s},
$S:48}
A.Ba.prototype={
$1(a){A.be(a)
return null},
$S:43}
A.Bc.prototype={
$1(a){var s,r
t.P.a(a)
s=v.G
r=A.L(A.m(s.window).parent)
return r==null?null:r.postMessage(s.JSON.parse(B.q.bh(a,null)),"*")},
$S:25}
A.Bd.prototype={
$1(a){return this.a.av().eQ("ui/open-link",A.e(["url",a],t.N,t.z))},
$S:4}
A.Be.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i=null,h="method"
A.m(a)
s=B.q.bg(A.n(v.G.JSON.stringify(a.data)),i)
if(t.f.b(s)&&J.j(s.h(0,"jsonrpc"),"2.0")){r=this.a.av()
q=t.N
p=t.z
o=t.P.a(s.G(0,q,p))
n=t.Y
m=n.a(o.h(0,"params"))
l=m==null?i:m.G(0,q,p)
if(l==null)l=A.x(q,p)
if(o.h(0,h)==null){k=r.r.T(0,o.h(0,"id"))
j=o.h(0,"error")
if(t.d2.b(j)){if(k!=null)k.bu(new A.dn(A.b(j.h(0,"message"))))}else if(k!=null){r=n.a(o.h(0,"result"))
r=r==null?i:r.G(0,q,p)
k.aP(r==null?A.x(q,p):r)}}else if(J.j(o.h(0,h),"ui/notifications/tool-input")){r=r.c
if(r!=null){o=n.a(l.h(0,"arguments"))
o=o==null?i:o.G(0,q,p)
r.$1(o==null?A.x(q,p):o)}}else if(J.j(o.h(0,h),"ui/notifications/tool-result")){r=r.e
if(r!=null)r.$0()}else if(J.j(o.h(0,h),"ui/notifications/host-context-changed")){q=A.b_(r.b,q,p)
q.u(0,l)
r.b=q
r=r.d
if(r!=null)r.$0()}else if(o.h(0,"id")!=null)r.bq(A.e(["jsonrpc","2.0","id",o.h(0,"id"),"result",A.x(q,p)],q,p))}},
$S:10}
A.Bi.prototype={
$0(){var s,r,q,p,o=this.a
$.DX().textContent=A.FR(A.a3(o.av().b.h(0,"theme")))
s=t.Y.a(o.av().b.h(0,"containerDimensions"))
if(s==null)s=B.Q
r=A.az(s.h(0,"maxHeight"))
if(r==null)r=640
q=A.az(s.h(0,"height"))
if(q==null)q=r<640?r:640
p=v.G
A.L(A.m(p.document).documentElement).setAttribute("style","height:"+A.b(q)+"px")
o.av().hm("ui/notifications/size-changed",A.e(["width",A.J(A.m(p.window).innerWidth),"height",q],t.N,t.z))},
$S:0}
A.Bf.prototype={
$0(){return this.a.bB()},
$S:0}
A.Bg.prototype={
$1(a){var s,r
t.P.a(a)
s=A.a3(a.h(0,"store"))
r=A.X(new A.y(B.ay,t.ms.a(new A.Bb(a)),t.fM),t.nB)
if(r==null)r=B.i
return this.a.aJ(new A.a7(s,r,A.a3(a.h(0,"item"))))},
$S:25}
A.Bb.prototype={
$1(a){return t.nB.a(a).b===this.a.h(0,"level")},
$S:46}
A.Bh.prototype={
$1(a){var s
this.a.$0()
s=this.b
s.k(s.gcb())},
$S:155}
A.Cg.prototype={
$1(a){return a!=null&&!J.j(a,"")},
$S:27}
A.BT.prototype={
$1(a){A.m(a).preventDefault()
this.a.$0()},
$S:5}
A.BF.prototype={
$1(a){var s,r
A.m(a)
s=this.a.$0()
if(J.cP(s))return
a.preventDefault()
a.stopPropagation()
r=$.eU
if(r!=null)r.$3(A.J(a.clientX),A.J(a.clientY),s)},
$S:5}
A.d0.prototype={
da(){return new A.hm()}}
A.hm.prototype={
cs(){var s,r=this
r.dR()
B.b.t(r.a.c.di,t.M.a(new A.Ax(r)))
r.a.d.sjF(new A.Ay(r))
$.eU=new A.Az(r)
s=v.G
A.m(s.document).addEventListener("keydown",A.bg(new A.AA(r)))
A.m(s.document).addEventListener("keydown",A.bg(new A.AB()))},
je(a){var s,r,q,p,o,n,m,l=null
t.q.a(a)
s=a.f
if(this.e===s&&a.e!=null){r=new A.Ap(this)
return new A.bD(new A.av(l,l,l,!1,l,l,s,new A.Am(r,a),"",l,!1,!1,!1),"tabname",!0,l,r,new A.bw("name of "+s,t.mN))}r=a.x
q=r?"on":""
p=s==="+"
o=p?"add":""
n=a.z
if(n==null)n="#"
p=p?"Neue Tabelle":l
m=t.N
p=A.e(["class",q+" "+o,"href",n,"title",a.w,"role","tab","aria-selected",""+r,"aria-label",p],m,t.X)
m=A.b_(A.cO(a.r),m,t.v)
if(a.e!=null)m.j(0,"dblclick",new A.An(this,a))
m.u(0,A.BE(new A.Ao(a)))
return A.H("a.tab",p,[s],m,l)},
iX(a2){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=null,a1={}
t.gE.a(a2)
a1.a=a1.b=null
s=a2.a
a1.b=s
r=a2.b
a1.a=r
q=a2.c
p=new A.Ae(this)
o=v.G
n=J.ad(q)
m=t.N
l=t.X
o=A.e(["style","left:"+A.b(B.f.aq(s,0,A.J(A.m(o.window).innerWidth)-250))+"px;top:"+A.b(B.f.aq(r,0,B.e.aq(A.J(A.m(o.window).innerHeight)-30*n.gl(q)-16,0,1e5)))+"px","role","menu"],m,l)
k=[]
for(n=n.gD(q),j=t.v;n.m();){i=n.gp()
h=i.f
if(h.length===0)k.push(A.H("hr",B.a2,B.u,a0,a0))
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
k.push(A.H("button",a,h,A.e(["click",new A.Ag(a1,i,p)],m,j),a0))}}return A.H("div.menuback",A.x(m,l),[A.H("div.menu",o,k,a0,a0)],A.e(["click",new A.Ah(p),"keydown",new A.Aj(p),"contextmenu",new A.Ai(p)],m,j),a0)},
bK(a3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=this,a0=null,a1=a.a.c.gbW(),a2=A.L(A.m(v.G.document).body)
if(a2!=null)A.ac(A.m(a2.classList).toggle("busy",a1.r))
a2=a1.f
s=t.jT
r=A.CZ(a2,s)
q=t.N
p=t.X
o=A.e(["id","head"],q,p)
n=a1.a
m=A.F(n)
l=m.i("U<1,ab>")
n=A.S(new A.U(n,m.i("ab(1)").a(A.CH()),l),l.i("Q.E"))
n=[A.H("div.title",A.x(q,p),n,a0,a0)]
k=a1.b
if(k!=null)n.push(A.dS(k))
o=A.H("header",o,n,a0,a0)
n=A.e(["id","side"],q,p)
m=[]
for(l=a1.c,j=l.length,i=0;i<l.length;l.length===j||(0,A.p)(l),++i){h=l[i]
if(h instanceof A.f)g=A.Kg(h)
else{g=h instanceof A.k
if(g&&h.b===B.h)g=A.H("p.about",A.x(q,p),[h.a],a0,a0)
else g=g&&h.b===B.k?A.H("p.about.hint",A.x(q,p),[h.a],a0,a0):A.dS(h)}m.push(g)}n=A.H("nav",n,m,a0,a0)
m=A.e(["id","main"],q,p)
l=a1.d
j=A.F(l)
l=A.S(new A.U(l,j.i("D?(1)").a(A.CH()),j.i("U<1,D?>")),p)
j=a1.e
if(j.length!==0){g=A.e(["id","sheets","role","tablist","aria-label","Tabellen"],q,p)
f=A.F(j)
e=f.i("U<1,ab>")
j=A.S(new A.U(j,f.i("ab(1)").a(a.gjd()),e),e.i("Q.E"))
l.push(A.H("div.sheettabs",g,j,a0,a0))}n=A.H("div.body",A.x(q,p),[n,A.H("main",m,l,a0,a0)],a0,a0)
m=A.e(["id","status","role","status","aria-live","polite"],q,p)
l=r==null
j=A.e(["class",(l?a0:r.b)===!0?"error":""],q,p)
if(a1.r)l="Arbeitet \u2026"
else{l=l?a0:r.a
if(l==null)l="Bereit"}l=A.H("footer",m,[A.H("span",j,[l],a0,a0)],a0,a0)
j=A.e(["id","toasts","role","alert"],q,p)
m=[]
g=A.F(a2)
d=A.CZ(new A.y(a2,g.i("A(1)").a(new A.Ar()),g.i("y<1>")),s)
if(d!=null)m.push(A.H("div.toast.error",A.x(q,p),[d.a],a0,a0))
a2=A.c([o,n,l,A.H("div",j,m,a0,a0)],t.i)
c=a.d
if(c!=null)a2.push(a.iX(c))
s=a.a.d
b=s.b
if(b!=null)a2.push(A.JR(b,s.gjx()))
return new A.dp(a2,a0)}}
A.Ax.prototype={
$0(){return this.a.ag(new A.Aw())},
$S:0}
A.Aw.prototype={
$0(){},
$S:0}
A.Ay.prototype={
$0(){return this.a.ag(new A.Av())},
$S:0}
A.Av.prototype={
$0(){},
$S:0}
A.Az.prototype={
$3(a,b,c){var s
t.de.a(c)
s=this.a
if(s.d==null)s.f=A.L(A.m(v.G.document).activeElement)
s.ag(new A.At(s,a,b,c))
A.CX(new A.Au(),t.H)},
$S:157}
A.At.prototype={
$0(){var s=this
return s.a.d=new A.ay(s.b,s.c,s.d)},
$S:0}
A.Au.prototype={
$0(){var s=A.L(A.m(v.G.document).querySelector(".menu button:not([disabled])"))
return s==null?null:s.focus()},
$S:0}
A.AA.prototype={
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
o=A.KX(q,A.ac(a.altKey),r,p)
if(o!=null&&s.kC(o))a.preventDefault()},
$S:10}
A.AB.prototype={
$1(a){var s,r,q,p,o,n
A.m(a)
if(A.n(a.key)!=="F6")return
a.preventDefault()
s=A.c([],t.kC)
for(r=v.G,q=0;q<3;++q){p=B.bQ[q]
s.push(A.L(A.m(r.document).querySelector(p)))}r=t.lJ
o=A.S(new A.ds(s,r),r.i("o.E"))
if(o.length===0)return
n=B.b.bP(o,new A.As())
s=A.ac(a.shiftKey)?o.length-1:1
o[B.e.an(n+s,o.length)].focus()},
$S:10}
A.As.prototype={
$1(a){return A.ac(A.m(a).contains(A.L(A.m(v.G.document).activeElement)))},
$S:18}
A.Ap.prototype={
$0(){var s=this.a
return s.ag(new A.Aq(s))},
$S:0}
A.Aq.prototype={
$0(){return this.a.e=null},
$S:0}
A.Am.prototype={
$1(a){this.a.$0()
this.b.e.$1(a)},
$S:4}
A.An.prototype={
$1(a){var s
A.m(a)
s=this.a
return s.ag(new A.Al(s,this.b))},
$S:5}
A.Al.prototype={
$0(){return this.a.e=this.b.f},
$S:0}
A.Ao.prototype={
$0(){return this.a.d},
$S:20}
A.Ae.prototype={
$0(){var s=this.a
s.ag(new A.Af(s))
s=s.f
if(s!=null)s.focus()},
$S:0}
A.Af.prototype={
$0(){return this.a.d=null},
$S:0}
A.Aj.prototype={
$1(a){var s,r,q,p,o,n
A.m(a)
s=A.c([],t.W)
for(r=A.m(A.m(v.G.document).querySelectorAll(".menu button:not([disabled])")),q=0;q<A.J(r.length);++q){p=A.L(r.item(q))
s.push(p==null?A.m(p):p)}o=B.b.bP(s,new A.Ak())
if(A.n(a.key)==="Escape"){a.preventDefault()
this.a.$0()}else{p=s.length
if(p!==0)n=A.n(a.key)==="ArrowDown"||A.n(a.key)==="ArrowUp"||A.n(a.key)==="Tab"
else n=!1
if(n){a.preventDefault()
if(A.n(a.key)!=="ArrowUp")p=A.n(a.key)==="Tab"&&A.ac(a.shiftKey)
else p=!0
p=p?s.length-1:1
s[B.e.an(o+p,s.length)].focus()}else{n=!1
if(A.n(a.key)==="ArrowRight")if(o>=0){if(!(o<p))return A.h(s,o)
p=A.L(s[o].querySelector("small"))!=null}else p=n
else p=n
if(p){if(!(o>=0&&o<s.length))return A.h(s,o)
s[o].click()}}}},
$S:5}
A.Ak.prototype={
$1(a){return A.m(a)===A.L(A.m(v.G.document).activeElement)},
$S:18}
A.Ag.prototype={
$1(a){var s,r
A.m(a).stopPropagation()
s=this.b
r=s.d
if(r.length!==0){s=this.a
return $.eU.$3(s.b,s.a,r)}this.c.$0()
s=s.r
if(s!=null)s.$0()},
$S:5}
A.Ah.prototype={
$1(a){A.m(a)
return this.a.$0()},
$S:5}
A.Ai.prototype={
$1(a){A.m(a).preventDefault()
this.a.$0()},
$S:5}
A.Ar.prototype={
$1(a){return t.jT.a(a).b},
$S:159}
A.B_.prototype={
$0(){return this.a.$1(null)},
$S:0}
A.B0.prototype={
$0(){return this.a.$1(null)},
$S:0}
A.B1.prototype={
$0(){if(this.b.c){var s=A.L(A.m(v.G.document).querySelector(".dialog input"))
if(s==null)s=A.m(s)
s=A.n(s.value)}else s=""
return this.a.$1(s)},
$S:0}
A.Bl.prototype={
$0(){},
$S:0}
A.BX.prototype={
$1(a){var s
A.m(a)
a.preventDefault()
s=A.L(a.currentTarget)
if(s==null)s=A.m(s)
A.m(s.classList).add("over")},
$S:5}
A.BY.prototype={
$1(a){var s=A.L(A.m(a).currentTarget)
if(s==null)s=A.m(s)
return A.m(s.classList).remove("over")},
$S:5}
A.BZ.prototype={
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
A.C_.prototype={
$1(a){var s,r=A.L(A.m(a).currentTarget)
if(r==null)r=A.m(r)
s=A.m(r.getBoundingClientRect())
r=$.eU
if(r!=null)r.$3(A.aY(s.left),A.aY(s.bottom),this.a.d)},
$S:5}
A.C0.prototype={
$1(a){var s,r=A.L(A.m(a).dataTransfer)
if(r==null)r=null
else{s=this.a.c
s.toString
s=r.setData("text/plain",s)
r=s}return r},
$S:5}
A.C1.prototype={
$1(a){var s,r,q=A.L(A.m(a).target)
if(q==null)q=A.m(q)
s=A.n(q.value)
r=this.a
if(r.b==null)q.value=""
r.c.$1(s)},
$S:5}
A.C2.prototype={
$0(){return A.Ky(this.a)},
$S:0}
A.Bz.prototype={
$1(a){var s,r
A.m(a)
s=A.m(A.m(v.G.document).createElement("canvas"))
s.width=1280
s.height=560
r=A.L(s.getContext("2d"))
r.toString
r.drawImage.apply(r,[this.a,0,0,1280,560])
s.toBlob(A.bg(new A.By(this.b)),"image/png")},
$S:10}
A.By.prototype={
$1(a){var s,r,q
A.L(a)
if(a==null)return
s=A.Eh()
r=v.G
s.href=A.n(r.URL.createObjectURL(a))
q=A.q('[\\\\/:*?"<>|]',!0,!1,!1)
s.download=A.a8(this.a.b,q,"_")+".png"
s.click()
r.URL.revokeObjectURL(A.n(s.href))},
$S:160}
A.bD.prototype={
da(){return new A.jx("f"+A.d8(new A.D()))}}
A.jx.prototype={
cs(){var s,r=this
r.dR()
r.d=r.a.f
r.h1()
if(r.a.c.e!=null){s=A.bg(new A.vQ(r))
r.r=s
A.m(v.G.document).addEventListener("keydown",s)}if(r.a.e)A.CX(new A.vR(r),t.b)},
eo(a){var s=this
t.d9.a(a)
s.ig(a)
if(a.c.r!==s.a.c.r)s.d=null
s.h1()},
h1(){var s=this,r=s.a.c.b
if(r==null||r.b===s.f)return
s.f=r.b
s.d=r.c
A.CX(new A.vE(s,r),t.b)},
b2(){var s=this.r
if(s!=null)A.m(v.G.document).removeEventListener("keydown",s)
this.f1()},
d0(){var s,r,q,p=A.L(A.m(v.G.document).getElementById(this.e))
if(p!=null){s=this.a.c.a
if(s!=null){r=A.n(p.value)
q=A.dP(p.selectionStart)
s.$2(r,q==null?A.n(p.value).length:q)}}},
fs(a){var s,r=this
r.d=null
s=A.L(A.m(v.G.document).getElementById(r.e))
if(s!=null){s.value=""
s.blur()}r.ag(new A.vC(r))
r.a.c.w.$1(a)},
hc(){var s,r,q,p,o=this
if(o.w)return
s=o.d
o.x=o.d=null
r=o.a
q=o.w=r.e
p=s==null
if(!p||q){r=r.c
q=p?r.r:s
r.w.$1(q)}},
cX(){var s,r,q,p=this,o=A.L(A.m(v.G.document).getElementById(p.e)),n=p.a.c.f
if(o==null||n==null)s=null
else{r=A.n(o.value)
q=A.dP(o.selectionStart)
s=n.$2(r,q==null?A.n(o.value).length:q)}if(s==null&&p.x==null)return
p.ag(new A.vD(p,s))},
fP(a){var s,r,q,p,o,n,m,l,k=this
if(k.a.c.d){s=k.x.b
if(!(a>=0&&a<s.length))return A.h(s,a)
return k.fs(s[a].a)}s=A.L(A.m(v.G.document).getElementById(k.e))
s.toString
r=k.x
r.toString
q=A.n(s.value)
p=A.dP(s.selectionStart)
if(p==null)p=A.n(s.value).length
o=r.a
n=B.a.A(q,0,o)
r=r.b
if(!(a>=0&&a<r.length))return A.h(r,a)
r=r[a].a
m=n+r+B.a.O(q,p)
l=o+r.length
k.d=m
s.value=m
s.setSelectionRange(l,l)
k.d0()
k.cX()},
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
m=A.e(["id",a0,"class",c+" "+s+" "+r+" "+p,"value",o,"placeholder",n,"aria-label",l,"title",m,"disabled",!1,"autocomplete","off","spellcheck","false"],k,j)
l=t.v
n=A.x(k,l)
n.j(0,"input",new A.vJ(e))
if(b.a!=null)n.u(0,A.e(["keyup",new A.vK(e),"click",new A.vL(e)],k,l))
if(q)n.j(0,"focus",new A.vM(e))
n.j(0,"keydown",new A.vN(e,a,b))
n.j(0,"blur",new A.vO(e,b))
i=A.H("input",m,B.u,n,d)
c=a==null
if(c)h=d
else{a0=A.L(A.m(v.G.document).getElementById(a0))
h=a0==null?d:A.m(a0.getBoundingClientRect())}a0=A.c([i],t.i)
if(!c){c=h==null
s=c?d:A.aY(h.left)
if(s==null)s=0
c=c?d:A.aY(h.bottom)
if(c==null)c=0
c=A.e(["style","left:"+A.b(s)+"px;top:"+A.b(c)+"px"],k,j)
s=[]
for(r=A.aO(a.b,0,t.O),q=J.a0(r.a),p=r.b,r=new A.a4(q,p,A.z(r).i("a4<1>"));r.m();){o={}
n=r.c
n=n>=0?new A.C(p+n,q.gp()):A.W(A.af())
o.a=null
g=n.a
o.a=g
f=n.b
s.push(A.H("div",A.e(["class",g===e.y?"on":""],k,j),[A.H("code",A.x(k,j),[f.a],d,d),A.H("small",A.x(k,j),[f.b],d,d)],A.e(["mousedown",new A.vP(o,e)],k,l),d))}a0.push(A.H("div.suggest",c,s,d,d))}return new A.dp(a0,d)}}
A.vQ.prototype={
$1(a){var s
A.m(a)
if((A.ac(a.ctrlKey)||A.ac(a.metaKey))&&A.n(a.key).toLowerCase()===this.a.a.c.e){a.preventDefault()
s=A.L(A.m(v.G.document).getElementById(this.a.e))
if(s!=null){s.focus()
s.select()}}},
$S:10}
A.vR.prototype={
$0(){var s=this.a,r=A.L(A.m(v.G.document).getElementById(s.e)),q=r==null
if(!q)r.focus()
if(s.a.f==null){if(!q)r.select()}else if(!q)r.setSelectionRange(A.n(r.value).length,A.n(r.value).length)
if(s.a.f!=null)s.cX()},
$S:11}
A.vE.prototype={
$0(){var s,r=A.L(A.m(v.G.document).getElementById(this.a.e))
if(r==null)return
s=this.b
r.value=s.c
r.focus()
s=s.a
r.setSelectionRange(s,s)},
$S:11}
A.vC.prototype={
$0(){return this.a.x=null},
$S:0}
A.vD.prototype={
$0(){var s=this.a
s.x=this.b
s.y=0
s.z=!1},
$S:0}
A.vJ.prototype={
$1(a){var s=this.a,r=A.L(A.m(a).target)
if(r==null)r=A.m(r)
s.d=A.n(r.value)
s.d0()
s.cX()},
$S:5}
A.vK.prototype={
$1(a){A.m(a)
return this.a.d0()},
$S:5}
A.vL.prototype={
$1(a){A.m(a)
return this.a.d0()},
$S:5}
A.vM.prototype={
$1(a){A.m(a)
return this.a.cX()},
$S:5}
A.vN.prototype={
$1(a){var s,r,q,p,o=this
A.m(a)
s=A.n(a.key)
r=o.b
q=r!=null
if(q)p=s==="ArrowDown"||s==="ArrowUp"
else p=!1
if(p){a.preventDefault()
q=o.a
return q.ag(new A.vG(q,s,r))}r=!1
if(q)if(s!=="Tab"){if(s==="Enter")r=o.a.z||o.c.d}else r=!0
if(r){a.preventDefault()
r=o.a
return r.fP(r.y)}if(q&&s==="Escape"){a.stopPropagation()
r=o.a
return r.ag(new A.vH(r))}if(s==="Enter"){r=o.a
if(o.c.d){q=r.d
r.fs(q==null?"":q)}else r.hc()}if(s==="Escape"){r=o.a
r.d=null
r.w=r.a.e
q=o.c
if(q.d){p=A.L(A.m(v.G.document).getElementById(r.e))
if(p!=null)p.blur()}q=q.c
if(q!=null)q.$0()
q=r.a.r
if(q!=null)q.$0()
else r.ag(new A.vI())}},
$S:5}
A.vG.prototype={
$0(){var s=this,r=s.a,q=r.y,p=s.b==="ArrowDown"?1:s.c.b.length-1
r.y=B.e.an(q+p,s.c.b.length)
r.z=!0},
$S:0}
A.vH.prototype={
$0(){return this.a.x=null},
$S:0}
A.vI.prototype={
$0(){},
$S:0}
A.vO.prototype={
$1(a){var s,r=this
A.m(a)
if(!r.b.as){s=r.a
s=s.d!=null||s.a.e}else s=!1
if(s)r.a.hc()
s=r.a
if(s.c!=null&&s.x!=null)s.ag(new A.vF(s))},
$S:5}
A.vF.prototype={
$0(){return this.a.x=null},
$S:0}
A.vP.prototype={
$1(a){A.m(a).preventDefault()
this.b.fP(this.a.a)},
$S:5}
A.e3.prototype={
da(){return new A.jD()}}
A.jD.prototype={
fk(a,b){return this.ag(new A.xV(this,a,b))},
fj(a){return this.fk(a,null)},
iV(a){var s,r,q,p,o,n=this,m=null,l=n.a.c,k=l.y,j=!0
if(k!=null)if(n.d==null){j=A.L(a.target)
if(j==null)j=A.m(j)
j=A.n(j.tagName)==="INPUT"}if(j)return
if(k.a>0){j=k.w
s=l.r.$2(j.a,j.b)}else s=m
r=B.bZ.h(0,A.n(a.key))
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
if(J.db(p)&&o!=null){j=$.eU
if(j!=null)j.$3(A.aY(o.left),A.aY(o.bottom),p)}}else if(r!=null){a.preventDefault()
j=A.ac(a.shiftKey)&&r!==B.X
k.kc(r,A.ac(a.ctrlKey)||A.ac(a.metaKey),j)
n.iP()
if(k.a>0){j=k.w
j=l.r.$2(j.a,j.b).f
if(j!=null)j.$0()}}else if((A.ac(a.ctrlKey)||A.ac(a.metaKey))&&A.n(a.key).toLowerCase()==="d"&&l.at!=null){a.preventDefault()
l.at.$0()}else if(A.n(a.key)==="Escape"){a.preventDefault()
j=A.L(A.m(v.G.document).querySelector("#sheets a.tab.on, #sheets a.tab"))
if(j!=null)j.focus()}else if((s==null?m:s.r)==null)return
else if(A.n(a.key)==="F2"){a.preventDefault()
n.fj(k.w)}else if(A.n(a.key)==="Delete"||A.n(a.key)==="Backspace"){a.preventDefault()
s.r.$1("")}else if(A.n(a.key).length===1&&!A.ac(a.ctrlKey)&&!A.ac(a.metaKey)&&!A.ac(a.altKey)){a.preventDefault()
n.fk(k.w,A.n(a.key))}},
iP(){var s,r,q,p,o=v.G,n=A.L(A.m(o.document).getElementById("grid")),m=this.a.c.y
if(n==null||m==null)return
s=m.w.a*24
r=A.J(n.clientHeight)-92
if(s<A.aY(n.scrollTop))n.scrollTop=s
q=s+24
if(q>A.aY(n.scrollTop)+r)n.scrollTop=q-r
p=A.L(A.m(o.document).querySelector("#grid td.at"))
if(p!=null){if(A.J(p.offsetLeft)-60<A.aY(n.scrollLeft))n.scrollLeft=A.J(p.offsetLeft)-60
if(A.J(p.offsetLeft)+A.J(p.offsetWidth)>A.aY(n.scrollLeft)+A.J(n.clientWidth))n.scrollLeft=A.J(p.offsetLeft)+A.J(p.offsetWidth)-A.J(n.clientWidth)}},
bK(c0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4=this,b5=null,b6={},b7=b4.a.c,b8=b7.y,b9=b7.Q
if(b9!=null)b9.$1(b4.d!=null)
b6.a=b6.b=b6.c=b6.d=null
b9=b8==null
s=b9?b5:b8.gcC()
r=(s==null?B.cT:s).a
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
k=l||b7.ax>0||B.b.aO(b7.a,new A.yf())
j=new A.yr(b7,new A.yt(b7))
i=new A.yo(b7)
h=l?B.e.aq(b8.f-15,0,b7.b):0
g=b7.b
f=l?B.e.aq(b8.f+b8.r+15,0,g):g
e=new A.y8(b6,b4,b7,b8,m,j)
b9=b9?b5:0
r=k?"long":""
d=t.N
c=t.X
r=A.e(["id","grid","tabindex",b9,"class",r,"aria-label","Tabelle: Pfeiltasten w\xe4hlen eine Zelle, Eingabe \xe4ndert sie, Umschalt+F10 \xf6ffnet ihr Men\xfc, Alt+Pfeil unten das der Spalte, Escape verl\xe4sst die Tabelle"],d,c)
b9=""+(g+3)
b=b7.a
a=A.e(["role","grid","aria-rowcount",b9,"aria-colcount",""+(b.length+1)],d,c)
a0=[A.H("th.corner",A.x(d,c),["#"],b5,b5)]
for(a1=t.fo,a2=A.aO(b,0,a1),a3=J.a0(a2.a),a4=a2.b,a2=new A.a4(a3,a4,A.z(a2).i("a4<1>"));a2.m();){a5={}
a6=a2.c
a6=a6>=0?new A.C(a4+a6,a3.gp()):A.W(A.af())
a5.a=a5.b=null
a5.b=a6.a
a5.a=a6.b
a0.push(new A.yg(a5,b4,b7,j,i).$0())}a0=[A.H("tr",A.x(d,c),a0,b5,b5)]
if(B.b.aO(b,new A.yh())){a2=[A.H("th",B.a2,B.u,b5,b5)]
for(a1=A.aO(b,0,a1),a3=J.a0(a1.a),a4=a1.b,a1=new A.a4(a3,a4,A.z(a1).i("a4<1>")),a5=b7.ax,a6=t.mN;a1.m();){a7=a1.c
a7=a7>=0?new A.C(a4+a7,a3.gp()):A.W(A.af())
a8=a7.a
a9=a7.b
a7=a8<a5?"stay":""
a7=A.e(["class",a7,"style",j.$1(a8)],d,c)
b0=[]
b1=a9.at
if(b1!=null)b0.push(new A.bD(b1,"filter",!1,b5,b5,new A.bw(a9.a,a6)))
a2.push(A.H("th",a7,b0,b5,b5))}a0.push(A.H("tr.filters",A.x(d,c),a2,b5,b5))}a0=A.H("thead",A.x(d,c),a0,b5,b5)
a1=[]
if(h>0)a1.push(A.H("tr.room",A.e(["style","height:"+h*24+"px","role","presentation"],d,c),[A.H("td",A.e(["colspan",b.length+1],d,c),B.u,b5,b5)],b5,b5))
for(b2=h;b2<f;++b2)a1.push(new A.yi(b4,b7,b2,e).$0())
if(f<g)a1.push(A.H("tr.room",A.e(["style","height:"+(g-f)*24+"px","role","presentation"],d,c),[A.H("td",A.e(["colspan",b.length+1],d,c),B.u,b5,b5)],b5,b5))
b=A.H("tbody",A.x(d,c),a1,b5,b5)
b9=A.e(["aria-rowindex",b9],d,c)
a1=[A.H("th",A.e(["scope","row"],d,c),["\u03a3"],b5,b5)]
for(a2=b7.w,a3=a2.length,b3=0;b3<a2.length;a2.length===a3||(0,A.p)(a2),++b3){a9=a2[b3]
a1.push(A.H("td.num",A.e(["title",a9.e],d,c),[a9.a],b5,b5))}b9=[A.H("table",a,[a0,b,A.H("tfoot",A.x(d,c),[A.H("tr",b9,a1,b5,b5)],b5,b5)],b5,b5)]
c=b7.x
if(c!=null)b9.push(A.dS(c))
d=A.x(d,t.v)
d.j(0,"keydown",new A.yj(b4))
if(b7.z!=null)d.j(0,"copy",new A.yk(b4,b7))
if(b7.as!=null)d.j(0,"paste",new A.yl(b4,b7))
if(l)d.j(0,"scroll",new A.ym(b4,b8))
return A.H("div.grid",r,b9,d,b5)}}
A.xV.prototype={
$0(){var s=this.a
s.d=this.b
s.e=this.c},
$S:0}
A.yf.prototype={
$1(a){return t.fo.a(a).ax!=null},
$S:42}
A.yt.prototype={
$1(a){var s=this.a.a
if(!(a<s.length))return A.h(s,a)
s=s[a].ax
return s==null?140:s},
$S:162}
A.yr.prototype={
$1(a){var s,r,q
if(a<this.a.ax){s=A.c([],t.gk)
for(r=this.b,q=0;q<a;++q)s.push(r.$1(q))
s="left:"+A.b(64+B.b.aU(s,0,new A.ys(),t.d))+"px"}else s=null
return s},
$S:47}
A.ys.prototype={
$2(a,b){return A.aY(a)+A.aY(b)},
$S:163}
A.yo.prototype={
$2(a,b){var s,r,q,p,o,n,m={}
a.preventDefault()
a.stopPropagation()
s=A.L(a.target)
if(s==null)s=A.m(s)
r=A.L(s.parentElement)
if(r==null)r=A.m(r)
q=A.J(a.clientX)
p=A.J(r.offsetWidth)
m.a=p
o=A.Db()
n=A.Db()
o.sey(A.bg(new A.yp(m,p,q,r)))
n.sey(A.bg(new A.yq(m,o,n,p,this.a,b)))
m=v.G
A.m(m.document).addEventListener("mousemove",o.av())
A.m(m.document).addEventListener("mouseup",n.av())},
$S:164}
A.yp.prototype={
$1(a){var s=this,r=B.e.aq(s.b+A.J(A.m(a).clientX)-s.c,40,900)
s.a.a=r
A.m(s.d.style).width=""+r+"px"},
$S:10}
A.yq.prototype={
$1(a){var s,r,q,p=this
A.m(a)
s=v.G
A.m(s.document).removeEventListener("mousemove",p.b.av())
A.m(s.document).removeEventListener("mouseup",p.c.av())
s=p.a.a
if(s!==p.d){r=p.e.a
q=p.f
if(!(q>=0&&q<r.length))return A.h(r,q)
q=r[q].ay
if(q!=null)q.$1(s)}},
$S:10}
A.y8.prototype={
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
n=A.Kk(n)
if(n!=null)k.push(n)
n=t.N
i=A.e(["aria-selected",d,"class",s+" "+A.b(r)+" "+q+" "+p+" "+o+" "+m,"title",l,"data-at",""+a+","+b,"style",B.b.B(k,";")],n,t.u)
d=h.b
if(J.j(d.d,new A.C(a,b))&&e.r!=null){s=new A.yd(d)
r=e.w
if(r==null)r=e.a
q=e.x
f=q==null?f.e:q
return A.H("td",i,[new A.bD(new A.av(g,g,g,!1,g,f,r,new A.y9(s,e),"",g,!1,!1,!1),"edit",!0,d.e,s,g)],g,g)}s=e.a
n=A.x(n,t.v)
if(f.d!=null)n.u(0,A.BE(new A.ya(d,a,b)))
n.j(0,"click",new A.yb(d,a,b))
if(e.r!=null)n.j(0,"dblclick",new A.yc(d,a,b))
return A.H("td",i,[s],n,g)},
$S:165}
A.yd.prototype={
$0(){var s=this.a
s.ag(new A.ye(s))
s=A.L(A.m(v.G.document).getElementById("grid"))
if(s!=null)s.focus()},
$S:0}
A.ye.prototype={
$0(){return this.a.d=null},
$S:0}
A.y9.prototype={
$1(a){this.a.$0()
this.b.r.$1(a)},
$S:4}
A.ya.prototype={
$0(){return this.a.a.c.d.$2(this.b,this.c)},
$S:20}
A.yb.prototype={
$1(a){var s,r,q=this
A.m(a)
s=q.a
r=s.a.c.y
if(r!=null)r.fE(new A.C(q.b,q.c),A.ac(a.shiftKey))
s=s.a.c.r.$2(q.b,q.c).f
if(s!=null)s.$0()},
$S:5}
A.yc.prototype={
$1(a){A.m(a)
return this.a.fj(new A.C(this.b,this.c))},
$S:5}
A.yg.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=null,i=k.b,h=new A.yn(i),g=k.c,f=g.d,e=f==null?j:f.$2(-1,k.a.b)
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
n=A.e(["class",A.b(s)+" "+g+" "+p+" "+o,"title",r.z,"data-col",q,"style",n],m,l)
q=[]
g=i.f
s=f.b
if(g===s&&f.a.e!=null)q.push(new A.bD(new A.av(j,j,j,!1,j,j,f.a.a,new A.y_(f,h),"Name",j,!1,!1,!1),"colname",!0,j,h,new A.bw("name of "+s,t.mN)))
else{h=f.a
if(h.f)h="+"
else{g=h.y?"\u0192 ":""
s=h.b
h=g+(s==null?h.a:s)+h.Q}q.push(A.H("span",A.x(m,l),[h],j,j))}h=A.e(["class",f.a.r.length===0?"":"type"],m,l)
g=f.a
s=t.v
r=A.x(m,s)
if(g.r.length!==0)r.j(0,"click",new A.y0(f))
q.push(A.H("small",h,[g.w],r,j))
if(J.db(e))q.push(A.H("i.more",A.e(["title","Was mit der Spalte geht"],m,l),B.bK,A.e(["click",new A.y1(e)],m,s),j))
if(f.a.ay!=null)q.push(A.H("i.grip",A.e(["title","Breite ziehen"],m,l),B.u,A.e(["mousedown",new A.y2(f,k.e),"click",new A.y3()],m,s),j))
h=A.x(m,s)
h.j(0,"click",new A.y4(f,i))
g=f.a
if(g.e!=null&&!g.f)h.j(0,"dblclick",new A.y5(f,i))
h.u(0,A.BE(new A.y6(f,i)))
return A.H("th",n,q,h,j)},
$S:41}
A.yn.prototype={
$0(){var s=this.a
return s.ag(new A.y7(s))},
$S:0}
A.y7.prototype={
$0(){return this.a.f=null},
$S:0}
A.y_.prototype={
$1(a){this.b.$0()
this.a.a.e.$1(a)},
$S:4}
A.y0.prototype={
$1(a){var s
A.m(a)
a.stopPropagation()
s=$.eU
if(s!=null)s.$3(A.J(a.clientX),A.J(a.clientY),this.a.a.r)},
$S:5}
A.y1.prototype={
$1(a){var s
A.m(a)
a.stopPropagation()
s=$.eU
if(s!=null)s.$3(A.J(a.clientX),A.J(a.clientY),this.a)},
$S:5}
A.y2.prototype={
$1(a){return this.b.$2(A.m(a),this.a.b)},
$S:5}
A.y3.prototype={
$1(a){return A.m(a).stopPropagation()},
$S:5}
A.y4.prototype={
$1(a){var s,r
A.m(a)
s=this.a
r=s.a
if(r.f){r=this.b
r=r.ag(new A.xX(s,r))
s=r}else{r=r.d
s=(r==null?new A.xY(s,a):r).$0()}return s},
$S:5}
A.xX.prototype={
$0(){return this.b.f=this.a.b},
$S:0}
A.xY.prototype={
$0(){return this.a.a.as.$1(A.ac(this.b.shiftKey))},
$S:0}
A.y5.prototype={
$1(a){var s
A.m(a)
s=this.b
return s.ag(new A.xW(this.a,s))},
$S:5}
A.xW.prototype={
$0(){return this.b.f=this.a.b},
$S:0}
A.y6.prototype={
$0(){var s=this.b.a.c.d
s=s==null?null:s.$2(-1,this.a.b)
return s==null?B.d:s},
$S:20}
A.yh.prototype={
$1(a){return t.fo.a(a).at!=null},
$S:42}
A.yi.prototype={
$0(){var s,r,q,p=this,o=p.b,n=p.c,m=o.f.$1(n),l=m.c,k=l?"picked":"",j=o.c&&n===o.b-1?"fresh":""
l=l?"true":null
s=t.N
r=t.X
l=A.e(["class",k+" "+j,"aria-rowindex",""+(n+3),"aria-selected",l],s,r)
r=A.e(["title",m.b,"scope","row"],s,r)
j=m.a
s=A.b_(A.cO(m.d),s,t.v)
if(o.d!=null)s.u(0,A.BE(new A.xZ(p.a,n)))
k=[A.H("th",r,[j],s,null)]
for(o=o.a,j=p.d,q=0;q<o.length;++q)k.push(j.$2(n,q))
return A.H("tr",l,k,null,new A.bw(n,t.gI))},
$S:41}
A.xZ.prototype={
$0(){return this.a.a.c.d.$2(this.b,-1)},
$S:20}
A.yj.prototype={
$1(a){return this.a.iV(A.m(a))},
$S:5}
A.yk.prototype={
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
A.yl.prototype={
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
A.ym.prototype={
$1(a){var s
A.m(a)
s=A.L(A.m(v.G.document).getElementById("grid"))
this.b.hQ(B.f.ai(A.aY(s.scrollTop),24),B.e.ai(A.J(s.clientHeight)-92,24)+1)},
$S:5}
A.BA.prototype={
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
$S:167}
A.e9.prototype={
da(){return new A.jH()}}
A.jH.prototype={
cs(){var s,r=this
r.dR()
s=A.bg(new A.z1(r))
r.d!==$&&A.hF()
r.d=s
A.m(v.G.document).addEventListener("paste",s)},
b2(){var s=A.m(v.G.document),r=this.d
r===$&&A.ch()
s.removeEventListener("paste",r)
this.f1()},
bK(a){var s,r,q,p=this,o=p.a.c.c,n=p.e?"over":"",m=t.N
n=A.e(["id","landing","class",n,"tabindex",0],m,t.X)
s=p.a.c
r=t.v
q=A.x(m,r)
if(o!=null)q.u(0,A.e(["dragover",new A.yZ(p),"dragleave",new A.z_(p),"drop",new A.z0(p,o)],m,r))
return A.H("div.landing",n,[s.a],q,null)}}
A.z1.prototype={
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
$S:10}
A.yZ.prototype={
$1(a){var s
A.m(a).preventDefault()
s=this.a
if(!s.e)s.ag(new A.yY(s))},
$S:5}
A.yY.prototype={
$0(){return this.a.e=!0},
$S:0}
A.z_.prototype={
$1(a){var s
A.m(a)
s=this.a
return s.ag(new A.yX(s))},
$S:5}
A.yX.prototype={
$0(){return this.a.e=!1},
$S:0}
A.z0.prototype={
$1(a){var s,r,q,p
A.m(a)
a.preventDefault()
s=this.a
s.ag(new A.yV(s))
r=A.L(a.dataTransfer)
q=r==null?null:A.L(A.m(r.files).item(0))
if(q==null){r=A.L(a.dataTransfer)
p=r==null?null:A.n(r.getData("text/plain"))
if(p==null)p=""
if(B.a.v(p).length!==0)s.a.c.b.$1(p)
return}A.d9(A.m(q.arrayBuffer()),t.eb).bU(new A.yW(this.b,q),t.H)},
$S:5}
A.yV.prototype={
$0(){return this.a.e=!1},
$S:0}
A.yW.prototype={
$1(a){t.eb.a(a)
return this.a.$2(A.n(this.b.name),A.D4(a,0,null))},
$S:36}
A.Bw.prototype={
$1(a){var s=a.d
return s!=null?s.$0():this.a.c.$1(a.a)},
$S:168}
A.Bu.prototype={
$0(){return this.a.$1(this.b)},
$S:0}
A.Bv.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j
A.m(a)
s=A.n(a.key)
r=s==="ArrowRight"
if(!r&&s!=="ArrowLeft")return
a.preventDefault()
q=this.a
p=q.a
o=A.F(p)
n=o.i("y<1>")
m=A.S(new A.y(p,o.i("A(1)").a(new A.Bs()),n),n.i("o.E"))
p=this.b
p.toString
l=B.b.aw(m,p)
r=r?1:m.length-1
k=m[B.e.an(l+r,m.length)]
q.c.$1(k.a)
q=A.m(v.G.window)
r=new A.Bt(k)
if(typeof r=="function")A.W(A.ak("Attempting to rewrap a JS function.",null))
j=function(b,c){return function(){return b(c)}}(A.JH,r)
j[$.k8()]=r
A.J(q.setTimeout(j,0))},
$S:5}
A.Bs.prototype={
$1(a){return t.ge.a(a).d==null},
$S:49}
A.Bt.prototype={
$0(){var s=A.L(A.m(v.G.document).querySelector('[data-tab="'+this.a.a+'"]'))
return s==null?null:s.focus()},
$S:0}
A.fJ.prototype={
im(a,b,c){var s=this,r=s.b
r.onmessage=A.bg(new A.nZ(s))
r.onerror=A.bg(new A.o_(s))
r=s.bH(A.e(["kind","init","wasm",a],t.N,t.X))
s.e!==$&&A.hF()
s.e=r},
bH(a){var s,r,q=this
t.lb.a(a)
s=++q.d
r=new A.Y($.V,t.ny)
q.c.j(0,s,new A.aH(r,t.mE))
s=A.b_(a,t.N,t.X)
s.j(0,"id",q.d)
q.b.postMessage(A.Cm(s))
return r},
$2(a,b){return this.hF(A.n(a),t.P.a(b))},
$1(a){return this.$2(a,B.D)},
hF(a,b){var s=0,r=A.v(t.P),q,p=this,o,n,m,l
var $async$$2=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:o=p.e
o===$&&A.ch()
s=3
return A.i(o,$async$$2)
case 3:n=t.P
m=B.q
l=A
s=4
return A.i(p.bH(A.e(["kind","call","fn","app_call","args",A.c(["/work",a,B.q.bh(b,null)],t.s)],t.N,t.X)),$async$$2)
case 4:q=n.a(m.bg(l.n(d),null))
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$$2,r)},
kR(a,b){return this.bH(A.e(["kind","write","path","/work/"+a,"bytes",new Uint8Array(A.B2(t.L.a(b)))],t.N,t.X))},
dz(a){var s=0,r=A.v(t.nh),q,p=this,o,n
var $async$dz=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:n=t.eo
s=3
return A.i(p.bH(A.e(["kind","read","path","/work/"+a],t.N,t.X)),$async$dz)
case 3:o=n.a(c)
q=o==null?null:o
s=1
break
case 1:return A.t(q,r)}})
return A.u($async$dz,r)},
geU(){return this.gkQ()},
cv(a){var s=0,r=A.v(t.H),q=this,p
var $async$cv=A.w(function(b,c){if(b===1)return A.r(c,r)
for(;;)switch(s){case 0:p=q.e
p===$&&A.ch()
s=2
return A.i(p,$async$cv)
case 2:s=3
return A.i(q.bH(A.e(["kind","mount","name",a,"clear",!1],t.N,t.X)),$async$cv)
case 3:return A.t(null,r)}})
return A.u($async$cv,r)},
cf(a,b){var s=0,r=A.v(t.H),q=this,p
var $async$cf=A.w(function(c,d){if(c===1)return A.r(d,r)
for(;;)switch(s){case 0:p=q.e
p===$&&A.ch()
s=2
return A.i(p,$async$cf)
case 2:s=3
return A.i(q.bH(A.e(["kind","attend","url",a,"folder",b],t.N,t.X)),$async$cf)
case 3:return A.t(null,r)}})
return A.u($async$cf,r)},
ghn(){return"showDirectoryPicker" in v.G?new A.o0(this):null},
skn(a){this.r=t.ov.a(a)},
skt(a){this.w=t.ov.a(a)}}
A.nZ.prototype={
$1(a){var s,r,q,p=A.m(A.m(a).data)
if(A.Fr(p.readOnly)===!0)return
if(A.a3(p.saveError)!=null){s=this.a.w
if(s==null)s=null
else{r=A.a3(p.saveError)
r.toString
r=s.$1(r)
s=r}return s}if(A.dP(p.id)==null){s=this.a.r
if(s==null)s=null
else{r=A.a3(p.changed)
s=s.$1(r==null?"":r)}return s}q=this.a.c.T(0,A.dP(p.id))
if(A.a3(p.err)==null){if(q!=null)q.aP(p.ok)}else if(q!=null){s=A.a3(p.err)
s.toString
q.bu(new A.dn(s))}},
$S:5}
A.o_.prototype={
$1(a){var s,r
A.m(a)
for(s=this.a.c,r=new A.bS(s,s.r,s.e,A.z(s).i("bS<2>"));r.m();)r.d.bu(new A.dn("the engine could not be started"))
s.a8(0)},
$S:10}
A.o0.prototype={
$0(){var s=0,r=A.v(t.y),q,p=2,o=[],n=this,m,l,k,j,i,h,g
var $async$$0=A.w(function(a,b){if(a===1){o.push(b)
s=p}for(;;)switch(s){case 0:h=null
p=4
m=t.N
s=7
return A.i(A.d9(A.m(v.G.showDirectoryPicker(A.Cm(A.e(["mode","readwrite"],m,m)))),t.m),$async$$0)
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
k===$&&A.ch()
s=8
return A.i(k,$async$$0)
case 8:k=++m.d
j=new A.Y($.V,t.ny)
m.c.j(0,k,new A.aH(j,t.mE))
k=A.Cm(A.e(["kind","mount","id",m.d],t.N,t.K))
k.toString
i=h
A.m(k)
k.folder=i
m.b.postMessage(k)
s=9
return A.i(j,$async$$0)
case 9:q=!0
s=1
break
case 1:return A.t(q,r)
case 2:return A.r(o.at(-1),r)}})
return A.u($async$$0,r)},
$S:12};(function aliases(){var s=J.cW.prototype
s.i7=s.n
s=A.bk.prototype
s.i1=s.hh
s.i2=s.hi
s.i4=s.hk
s.i3=s.hj
s=A.I.prototype
s.i8=s.br
s=A.eY.prototype
s.hX=s.bx
s=A.bC.prototype
s.hZ=s.b2
s=A.iN.prototype
s.ib=s.em
s=A.eZ.prototype
s.eY=s.aD
s.eZ=s.bR
s=A.hZ.prototype
s.hY=s.ei
s=A.P.prototype
s.cQ=s.cw
s.dN=s.aD
s.dQ=s.b8
s.dO=s.cl
s.f0=s.dG
s.i0=s.cj
s.dP=s.cH
s.i_=s.ee
s.f_=s.dd
s=A.fi.prototype
s.i5=s.aD
s=A.fo.prototype
s.i9=s.aD
s=A.ee.prototype
s.ia=s.b8
s=A.eb.prototype
s.i6=s.b8
s=A.bd.prototype
s.dR=s.cs
s.ig=s.eo
s.f1=s.b2
s=A.em.prototype
s.ie=s.a6
s.ic=s.N})();(function installTearOffs(){var s=hunkHelpers._static_2,r=hunkHelpers._instance_1i,q=hunkHelpers.installInstanceTearOff,p=hunkHelpers._static_0,o=hunkHelpers._static_1,n=hunkHelpers._instance_2u,m=hunkHelpers._instance_0u,l=hunkHelpers._instance_1u,k=hunkHelpers.installStaticTearOff
s(J,"K3","Hl",59)
r(J.N.prototype,"gjN","q",27)
q(J.cr.prototype,"ghV",1,1,null,["$2","$1"],["a_","E"],169,0,0)
p(A,"Ki","Hx",16)
o(A,"Kj","Kl",17)
o(A,"KK","I_",26)
o(A,"KL","I0",26)
o(A,"KM","I1",26)
p(A,"FM","KD",0)
s(A,"KO","Ko",40)
p(A,"KN","Kn",0)
q(A.et.prototype,"gha",0,1,null,["$2","$1"],["ci","bu"],95,0,0)
n(A.Y.prototype,"giz","iA",40)
m(A.ey.prototype,"gj0","j1",0)
s(A,"KV","JN",56)
o(A,"KW","JO",65)
s(A,"KU","Hr",59)
o(A,"L_","JP",37)
var j
r(j=A.jf.prototype,"gjv","t",74)
m(j,"gjI","d8",0)
o(A,"L2","Lj",65)
s(A,"L1","Li",56)
o(A,"L0","HW",9)
o(A,"FQ","HV",9)
o(A,"KP","H1",9)
m(A.f3.prototype,"gjM","em",0)
s(A,"DC","Hd",173)
o(A,"DD","IR",15)
m(A.hU.prototype,"gkz","kA",0)
m(A.jE.prototype,"gjj","jk",0)
o(A,"KJ","DM",3)
m(j=A.hL.prototype,"gix","H",0)
m(j,"gJ","hU",0)
m(j,"gcb","a5",1)
o(A,"LL","aB",14)
o(A,"Ge","Bj",14)
o(A,"LK","Dz",33)
l(A.dt.prototype,"gjx","jy",150)
o(A,"CH","dS",128)
l(A.hm.prototype,"gjd","je",156)
n(A.fJ.prototype,"gkQ","kR",52)
k(A,"Lu",2,null,["$1$2","$2"],["G1",function(a,b){return A.G1(a,b,t.n)}],53,0)
k(A,"G_",2,null,["$1$2","$2"],["G0",function(a,b){return A.G0(a,b,t.n)}],53,0)})();(function inheritance(){var s=hunkHelpers.mixin,r=hunkHelpers.mixinHard,q=hunkHelpers.inherit,p=hunkHelpers.inheritMany
q(A.D,null)
p(A.D,[A.D1,J.ie,A.fz,J.bq,A.o,A.f1,A.b8,A.a_,A.an,A.I,A.nd,A.R,A.fn,A.cI,A.fa,A.dA,A.fC,A.f8,A.fL,A.ft,A.a4,A.ar,A.c8,A.fG,A.aR,A.e1,A.dK,A.cA,A.nn,A.iA,A.f9,A.hj,A.mQ,A.fk,A.bS,A.fj,A.c3,A.eD,A.es,A.eo,A.jR,A.oo,A.jW,A.bU,A.jC,A.ho,A.hn,A.fM,A.dN,A.b5,A.et,A.c_,A.Y,A.jd,A.aQ,A.eI,A.fN,A.fO,A.cK,A.jn,A.c1,A.ey,A.jP,A.o1,A.h_,A.cL,A.jI,A.dL,A.jV,A.fl,A.cl,A.i0,A.lO,A.yT,A.AL,A.AI,A.aZ,A.c2,A.vA,A.iB,A.fD,A.jw,A.bj,A.T,A.ao,A.jS,A.ng,A.aw,A.hv,A.ns,A.bI,A.iz,A.Z,A.df,A.hS,A.eY,A.lL,A.ed,A.jc,A.bC,A.ct,A.cp,A.i8,A.ab,A.P,A.op,A.jX,A.o6,A.hp,A.jU,A.j_,A.iN,A.hU,A.hZ,A.cS,A.jE,A.e8,A.bv,A.bd,A.m_,A.nl,A.n2,A.iD,A.ne,A.iR,A.em,A.mh,A.aL,A.bz,A.bV,A.iT,A.nk,A.CU,A.fV,A.fy,A.hL,A.dn,A.dY,A.hV,A.f2,A.de,A.mg,A.iO,A.dr,A.ah,A.aP,A.aj,A.cx,A.aU,A.bP,A.cZ,A.lY,A.b7,A.dw,A.im,A.a7,A.du,A.dt,A.hK])
p(J.ie,[J.ih,J.fd,J.fe,J.e6,J.e7,J.e5,J.cr])
p(J.fe,[J.cW,J.N,A.cY,A.fq])
p(J.cW,[J.iE,J.dB,J.cs])
q(J.ig,A.fz)
q(J.mK,J.N)
p(J.e5,[J.fc,J.ii])
p(A.o,[A.d2,A.M,A.bT,A.y,A.dm,A.dz,A.cB,A.fK,A.ds,A.bR,A.h2,A.jb,A.jQ,A.ce])
p(A.d2,[A.dc,A.hy])
q(A.fS,A.dc)
q(A.fP,A.hy)
p(A.b8,[A.hY,A.lW,A.hX,A.id,A.j1,A.Ci,A.Ck,A.o8,A.o7,A.AV,A.xT,A.nh,A.o5,A.o4,A.z2,A.mS,A.Cn,A.Cs,A.Ct,A.lS,A.lU,A.lK,A.lM,A.AX,A.lQ,A.mX,A.C3,A.m2,A.m3,A.m5,A.mb,A.m7,A.m9,A.ma,A.m6,A.yv,A.m0,A.m1,A.BC,A.mj,A.mi,A.mk,A.mm,A.mo,A.ml,A.mC,A.vB,A.ke,A.kf,A.kr,A.kg,A.kp,A.kq,A.ko,A.kl,A.km,A.ly,A.lz,A.lE,A.lw,A.lA,A.lB,A.lC,A.lD,A.kN,A.kL,A.l3,A.kH,A.kI,A.kA,A.kB,A.kC,A.kE,A.kF,A.l1,A.l2,A.l0,A.kP,A.kY,A.kO,A.lb,A.lk,A.ll,A.lg,A.lh,A.lj,A.ok,A.oj,A.oe,A.og,A.ox,A.oq,A.or,A.ot,A.v8,A.v9,A.uI,A.oJ,A.uX,A.uY,A.uL,A.pa,A.pc,A.p3,A.oX,A.vy,A.uB,A.oK,A.oz,A.vv,A.tZ,A.uD,A.vn,A.vo,A.vk,A.oU,A.oV,A.oW,A.u0,A.vt,A.uk,A.ul,A.uo,A.uq,A.um,A.u3,A.u4,A.up,A.un,A.u6,A.u7,A.uc,A.ud,A.ue,A.uf,A.uh,A.u1,A.ua,A.tK,A.tL,A.tO,A.r3,A.r2,A.tP,A.to,A.tp,A.q3,A.q4,A.q6,A.q9,A.tJ,A.tM,A.tQ,A.tY,A.tR,A.r_,A.r0,A.qS,A.qT,A.qU,A.qL,A.qV,A.qK,A.rJ,A.tn,A.r7,A.r6,A.r5,A.pj,A.pi,A.ph,A.pg,A.pr,A.pq,A.pp,A.po,A.pn,A.qm,A.qp,A.pR,A.pS,A.px,A.pU,A.pV,A.pW,A.pw,A.pv,A.qu,A.qt,A.pe,A.qA,A.qx,A.pd,A.qB,A.uH,A.uE,A.vi,A.vb,A.va,A.uy,A.uG,A.w6,A.vT,A.vU,A.vV,A.vW,A.xG,A.wg,A.wh,A.wd,A.xH,A.wx,A.wR,A.wy,A.wz,A.wO,A.wC,A.wm,A.xt,A.xv,A.xx,A.xF,A.xC,A.wo,A.xo,A.xp,A.xs,A.xf,A.wc,A.xd,A.xe,A.x4,A.x3,A.xc,A.x6,A.yB,A.yC,A.yP,A.yN,A.yO,A.Bk,A.zc,A.zg,A.zi,A.zj,A.zk,A.zm,A.zn,A.z5,A.z6,A.zh,A.z3,A.zD,A.zv,A.zw,A.zL,A.zY,A.A9,A.Cq,A.Cr,A.CG,A.AN,A.Bm,A.CI,A.CJ,A.CF,A.BI,A.BH,A.BJ,A.BK,A.BL,A.BM,A.BN,A.BO,A.BP,A.BQ,A.BU,A.BV,A.nb,A.Cv,A.Cw,A.Cx,A.Cy,A.Cz,A.BR,A.BS,A.Bp,A.C6,A.C7,A.CB,A.n4,A.n5,A.CK,A.C4,A.C5,A.B4,A.Cb,A.C9,A.Ca,A.Cc,A.nz,A.nA,A.nB,A.nM,A.nS,A.nT,A.nU,A.nV,A.nW,A.nX,A.nY,A.nC,A.nD,A.nE,A.nF,A.nG,A.nH,A.nI,A.nJ,A.nK,A.nL,A.nN,A.nO,A.nP,A.nQ,A.nR,A.ny,A.nx,A.n0,A.n_,A.n1,A.AP,A.AR,A.AS,A.AT,A.AO,A.AU,A.B6,A.B8,A.B9,A.B5,A.Ba,A.Bc,A.Bd,A.Be,A.Bg,A.Bb,A.Bh,A.Cg,A.BT,A.BF,A.Az,A.AA,A.AB,A.As,A.Am,A.An,A.Aj,A.Ak,A.Ag,A.Ah,A.Ai,A.Ar,A.BX,A.BY,A.BZ,A.C_,A.C0,A.C1,A.Bz,A.By,A.vQ,A.vJ,A.vK,A.vL,A.vM,A.vN,A.vO,A.vP,A.yf,A.yt,A.yr,A.yp,A.yq,A.y9,A.yb,A.yc,A.y_,A.y0,A.y1,A.y2,A.y3,A.y4,A.y5,A.yh,A.yj,A.yk,A.yl,A.ym,A.BA,A.z1,A.yZ,A.z_,A.z0,A.yW,A.Bw,A.Bv,A.Bs,A.nZ,A.o_])
p(A.hY,[A.on,A.lX,A.mL,A.Cj,A.AW,A.BD,A.xU,A.mR,A.mU,A.yU,A.nu,A.lR,A.lT,A.lJ,A.mY,A.m4,A.B3,A.m8,A.mn,A.kk,A.lF,A.lx,A.kM,A.lm,A.kz,A.li,A.oi,A.oh,A.oI,A.uW,A.pb,A.u_,A.ug,A.r1,A.pX,A.q8,A.q0,A.ts,A.r4,A.qC,A.pu,A.uF,A.oO,A.uw,A.ux,A.x5,A.zf,A.zl,A.zC,A.zH,A.zX,A.Bo,A.Bn,A.mD,A.CA,A.CD,A.CC,A.ys,A.yo,A.y8])
q(A.ck,A.fP)
p(A.a_,[A.dd,A.bk,A.fY,A.jF])
p(A.an,[A.cV,A.cG,A.ij,A.j4,A.iM,A.jv,A.fh,A.hP,A.bM,A.fI,A.j3,A.cD,A.i_])
q(A.er,A.I)
q(A.bO,A.er)
p(A.hX,[A.Cp,A.n6,A.o9,A.oa,A.AD,A.AC,A.me,A.xK,A.xP,A.xO,A.xM,A.xL,A.xS,A.xR,A.xQ,A.ni,A.Ad,A.Ac,A.om,A.ol,A.zp,A.zo,A.o3,A.o2,A.Bx,A.AK,A.AJ,A.i1,A.Bq,A.Br,A.mW,A.nc,A.lN,A.mB,A.mp,A.mw,A.mx,A.my,A.mz,A.mu,A.mv,A.mq,A.mr,A.ms,A.mt,A.mA,A.yu,A.kn,A.kj,A.ki,A.kh,A.ls,A.lr,A.lt,A.lq,A.lu,A.lp,A.lv,A.lo,A.ln,A.l5,A.l4,A.l6,A.kv,A.kK,A.kJ,A.ky,A.kD,A.kx,A.kG,A.kw,A.kV,A.kU,A.kW,A.kT,A.kX,A.kS,A.kZ,A.kR,A.l_,A.kQ,A.lc,A.la,A.ld,A.l9,A.le,A.l8,A.lf,A.l7,A.od,A.ob,A.of,A.oc,A.oy,A.os,A.ou,A.ov,A.uK,A.uJ,A.oE,A.oD,A.oF,A.oC,A.oG,A.oB,A.oH,A.oA,A.uZ,A.uV,A.v_,A.uU,A.v0,A.uT,A.v1,A.uS,A.v2,A.uR,A.v3,A.uQ,A.v4,A.uP,A.v5,A.uO,A.v6,A.uN,A.v7,A.uM,A.p4,A.p2,A.p5,A.p1,A.p6,A.p0,A.p7,A.p_,A.p8,A.oZ,A.p9,A.oY,A.vw,A.vl,A.vj,A.vm,A.vu,A.vp,A.vq,A.vr,A.vs,A.u5,A.ur,A.ui,A.u2,A.uj,A.u8,A.u9,A.ub,A.tq,A.tr,A.q2,A.q5,A.q1,A.q7,A.qa,A.pY,A.pZ,A.q_,A.tN,A.tV,A.tU,A.tW,A.tT,A.tX,A.tS,A.qJ,A.qY,A.qR,A.qQ,A.qP,A.qO,A.qW,A.qN,A.qX,A.qM,A.qZ,A.tB,A.tA,A.tC,A.tz,A.tD,A.ty,A.tE,A.tx,A.tF,A.tw,A.tG,A.tv,A.tH,A.tu,A.tI,A.tt,A.rK,A.rL,A.rW,A.t6,A.rC,A.th,A.rB,A.ti,A.rA,A.tj,A.rz,A.tk,A.ry,A.tl,A.rx,A.tm,A.rv,A.rM,A.ru,A.rN,A.rt,A.rO,A.rs,A.rP,A.rr,A.rQ,A.rq,A.rR,A.rp,A.rS,A.ro,A.rT,A.rn,A.rU,A.rm,A.rV,A.rk,A.rX,A.rj,A.rY,A.ri,A.rZ,A.rh,A.t_,A.rg,A.t0,A.rf,A.t1,A.re,A.t2,A.rd,A.t3,A.rc,A.t4,A.rb,A.t5,A.rI,A.t7,A.rH,A.t8,A.rG,A.t9,A.rF,A.ta,A.rE,A.tb,A.rD,A.tc,A.rw,A.td,A.rl,A.te,A.ra,A.tf,A.r9,A.tg,A.r8,A.qb,A.pP,A.qc,A.qd,A.pO,A.qo,A.pN,A.qz,A.pM,A.qD,A.pL,A.qE,A.pK,A.qF,A.pJ,A.qG,A.pI,A.qH,A.pH,A.qI,A.pG,A.qe,A.qf,A.pE,A.qg,A.qh,A.qi,A.pD,A.qj,A.qk,A.pC,A.ql,A.pB,A.qn,A.pA,A.qq,A.pz,A.qr,A.py,A.qs,A.pT,A.pm,A.pl,A.pf,A.pk,A.pQ,A.qv,A.pF,A.qw,A.pt,A.ps,A.qy,A.vf,A.ve,A.vg,A.vd,A.vh,A.vc,A.oP,A.oN,A.oQ,A.oM,A.oR,A.oL,A.oS,A.oT,A.uu,A.uv,A.uz,A.ut,A.uA,A.us,A.w5,A.w1,A.w3,A.w9,A.wa,A.w8,A.wb,A.w7,A.w4,A.vX,A.vY,A.vZ,A.w_,A.w0,A.w2,A.xJ,A.wn,A.wi,A.wj,A.wf,A.wk,A.wl,A.we,A.wA,A.wJ,A.ww,A.wK,A.wv,A.wL,A.wM,A.wu,A.wN,A.wt,A.wP,A.ws,A.wQ,A.wr,A.wB,A.wq,A.wp,A.wD,A.wE,A.wF,A.wG,A.wH,A.wI,A.xI,A.xw,A.xy,A.xu,A.xz,A.xA,A.xB,A.xD,A.xE,A.xq,A.xn,A.xk,A.xi,A.xl,A.xh,A.xm,A.xg,A.xr,A.xj,A.wT,A.wS,A.x1,A.x2,A.x7,A.x0,A.x8,A.wZ,A.wV,A.x_,A.wU,A.x9,A.wY,A.xa,A.wX,A.xb,A.wW,A.yQ,A.yI,A.yD,A.yA,A.yE,A.yz,A.yF,A.yy,A.yG,A.yx,A.yH,A.yw,A.yM,A.yL,A.yK,A.yJ,A.zd,A.zb,A.ze,A.za,A.z8,A.z7,A.z9,A.z4,A.zu,A.zt,A.zx,A.zs,A.zy,A.zz,A.zr,A.zA,A.zB,A.zI,A.zG,A.zJ,A.zF,A.zK,A.zE,A.zZ,A.zW,A.A_,A.zV,A.A0,A.zU,A.A1,A.zT,A.A2,A.zS,A.A3,A.zR,A.A4,A.zQ,A.A5,A.zP,A.A6,A.zO,A.A7,A.zN,A.A8,A.zM,A.AQ,A.B7,A.Bi,A.Bf,A.Ax,A.Aw,A.Ay,A.Av,A.At,A.Au,A.Ap,A.Aq,A.Al,A.Ao,A.Ae,A.Af,A.B_,A.B0,A.B1,A.Bl,A.C2,A.vR,A.vE,A.vC,A.vD,A.vG,A.vH,A.vI,A.vF,A.xV,A.yd,A.ye,A.ya,A.yg,A.yn,A.y7,A.xX,A.xY,A.xW,A.y6,A.yi,A.xZ,A.yY,A.yX,A.yV,A.Bu,A.Bt,A.o0])
p(A.M,[A.Q,A.dl,A.ba,A.dq,A.aG,A.fZ])
p(A.Q,[A.dy,A.U,A.cz,A.jG])
q(A.dk,A.bT)
q(A.f7,A.dz)
q(A.e2,A.cB)
q(A.dj,A.bR)
p(A.aR,[A.eE,A.d4,A.cb])
q(A.C,A.eE)
p(A.d4,[A.ay,A.eF,A.eG])
p(A.cb,[A.cc,A.eH,A.cd,A.d5,A.hf])
p(A.e1,[A.a9,A.cn])
p(A.cA,[A.f5,A.hi])
q(A.f6,A.f5)
q(A.cq,A.id)
q(A.fu,A.cG)
p(A.j1,[A.iW,A.dZ])
p(A.bk,[A.fg,A.ff,A.h3])
q(A.cX,A.cY)
p(A.fq,[A.ir,A.aV])
p(A.aV,[A.h8,A.ha])
q(A.h9,A.h8)
q(A.fp,A.h9)
q(A.hb,A.ha)
q(A.bt,A.hb)
p(A.fp,[A.is,A.it])
p(A.bt,[A.iu,A.iv,A.iw,A.ix,A.fr,A.fs,A.cu])
q(A.eJ,A.jv)
q(A.aH,A.et)
p(A.aQ,[A.dx,A.hl,A.fT,A.h6,A.fU])
q(A.d1,A.eI)
q(A.eu,A.hl)
q(A.ev,A.fO)
p(A.cK,[A.dF,A.jo])
q(A.h7,A.d1)
q(A.h0,A.fY)
p(A.hi,[A.dJ,A.c0])
q(A.hu,A.fl)
q(A.dC,A.hu)
p(A.cl,[A.cT,A.hR,A.ik])
p(A.cT,[A.hO,A.io,A.j9])
p(A.i0,[A.AF,A.AE,A.lI,A.mN,A.mM,A.nw,A.nv])
p(A.AF,[A.ku,A.mP])
p(A.AE,[A.kt,A.mO])
q(A.jf,A.lO)
q(A.il,A.fh)
q(A.yS,A.yT)
p(A.bM,[A.ej,A.ic])
q(A.jj,A.hv)
q(A.iJ,A.df)
p(A.vA,[A.n9,A.fA,A.ez,A.br,A.c4,A.aI,A.bN,A.co,A.bE])
q(A.hT,A.hS)
q(A.e_,A.dx)
q(A.iI,A.eY)
p(A.lL,[A.iK,A.fE])
q(A.iX,A.fE)
q(A.f0,A.Z)
q(A.hM,A.jc)
q(A.jg,A.hM)
q(A.f3,A.jg)
p(A.bC,[A.jp,A.i6,A.jr,A.jN,A.jt])
q(A.jq,A.jp)
q(A.i4,A.jq)
q(A.js,A.jr)
q(A.bQ,A.js)
q(A.jO,A.jN)
q(A.iL,A.jO)
p(A.ab,[A.en,A.he,A.di,A.ep,A.dp,A.hg,A.cE])
q(A.iH,A.en)
p(A.P,[A.fi,A.eZ,A.fo])
q(A.eb,A.fi)
p(A.eb,[A.jM,A.j2])
q(A.jh,A.jX)
p(A.hp,[A.vz,A.Ab])
q(A.iZ,A.jU)
q(A.jT,A.iZ)
q(A.ee,A.fo)
p(A.ee,[A.i5,A.jz,A.hh])
q(A.i3,A.i5)
q(A.iq,A.e8)
q(A.bw,A.iq)
p(A.eZ,[A.iU,A.iV])
q(A.e4,A.nl)
p(A.e4,[A.iF,A.j8,A.ja])
q(A.i9,A.iR)
p(A.em,[A.eA,A.iS])
q(A.el,A.iT)
q(A.cC,A.iS)
q(A.iY,A.el)
q(A.ju,A.fU)
p(A.dY,[A.ib,A.hW,A.fJ])
p(A.ah,[A.O,A.k,A.ea,A.fb,A.e0,A.f,A.dv,A.av,A.bF,A.bc,A.dg,A.fB])
p(A.cE,[A.d0,A.bD,A.e3,A.e9])
p(A.bd,[A.hm,A.jx,A.jD,A.jH])
s(A.er,A.c8)
s(A.hy,A.I)
s(A.h8,A.I)
s(A.h9,A.ar)
s(A.ha,A.I)
s(A.hb,A.ar)
s(A.d1,A.fN)
s(A.hu,A.jV)
s(A.jg,A.hZ)
s(A.jp,A.ct)
s(A.jq,A.cp)
s(A.jr,A.ct)
s(A.js,A.cp)
s(A.jN,A.ct)
s(A.jO,A.cp)
s(A.jX,A.op)
s(A.jU,A.j_)
s(A.jc,A.iN)
r(A.ee,A.bv)
r(A.eb,A.bv)})()
var v={G:typeof self!="undefined"?self:globalThis,typeUniverse:{eC:new Map(),tR:{},eT:{},tPV:{},sEA:[]},mangledGlobalNames:{d:"int",K:"double",aa:"num",a:"String",A:"bool",ao:"Null",E:"List",D:"Object",B:"Map",a1:"JSObject"},mangledNames:{},types:["~()","a6<~>()","A(B<a,@>)","a(B<a,@>)","~(a)","~(a1)","a6<B<a,@>?>()","a(E<a>)","A(a)","a(a)","ao(a1)","ao()","a6<A>()","cx?(a,d)","a(D?)","~(P)","d()","a(c6)","A(a1)","~(A)","E<f>()","f()","~(@)","a6<~>(B<a,@>)","A(aL)","~(B<a,@>)","~(~())","A(D?)","a6<~>(a)","aU()","A(+(a,a))","+(a,a,a)(a)","b7(d,d)","a(d)","a6<~>(B<a,@>,a)","d(d,B<a,@>)","~(cX)","@(@)","aa(aa,B<a,@>)","a?(a)","~(D,bl)","ab()","A(bP)","ao(D)","a(T<a,a>)","ao(@)","A(bE)","a?(d)","a?(a?)","A(aP)","A(K)","K(K)","a6<~>(a,E<d>)","0^(0^,0^)<aa>","E<f>(d,d)","A(f)","A(D?,D?)","D?(B<a,@>)","B<a,@>?(a)","d(@,@)","d(a)","A(a,@)","cZ(d)","@()","~(D?,D?)","d(D?)","A(+(a,a,~()))","ao(D,bl)","d(+(d,a),+(d,a))","f(a,a,aa,aa)","~(@,@)","d(+(d,d,+(a,a,~())),+(d,d,+(a,a,~())))","d?(a)","a6<~>(d)","~(D?)","~(o<ah>,a)","0&()","+(B<a,@>,+(d,d,d,d))?(d,d)","A(+(B<a,@>,+(d,d,d,d)))","K?(d)","dw?(d,d)","0&(a,d?)","T<a,a>(a,a)","D?(D?)","~(a,f,a)","D?(a?)","a6<~>({at:d?})","ed()","A(+(a,a,a,B<a,@>))","A(bN)","A(a,a)","K(D?)","~(B<a,@>?)","E<B<a,@>>(D?)","E<a>(D?)","~(D[bl?])","ao(a,a[D?])","~(mZ<E<d>>)","~(d,@)","o<f>(o<ah>)","D?(B<a,@>,a)","B<a,@>([B<a,@>])","~(a?[B<a,@>?])","~(a,A?{add:A})","E<f>(B<a,@>)","a6<~>(a,a,a)","E<ah>()","ah(a,a,~(a){tip:a?})","ao(@,bl)","E<f>(B<a,@>,d)","@(B<a,@>)","B<a,@>(B<a,@>)","bP()","~(a,a)","~(K)","a()","B<a,@>(D)","b7()","aa(aa,aa)","~(a,d)","f(a,a[a])","f?(a)","ah(ah)","~(+file,how,key,values(a,a,E<a>,A))","~(a,E<d>)","a6<~>(D?)","d(B<a,@>,A(B<a,@>))","E<B<a,@>>(B<a,@>)","ab(ah)","a(T<a,d>)","d(a,a)","a6<~>(E<B<a,@>>,a)","a6<a?>(a[a])","E<a>(a)","~(fH)","~(D)","a6<~>(~)","a(a(a))","a(+(K,K))","a(B<a,a>)","cC()","cx?(d,E<+(a,a)>)","@(a)","a(a?,a)","a(aZ)","E<bz>(T<D,E<aL>>)","d(d,d)","d(aL,aL)","D(aL)","D(bz)","~(a?)","d(T<a,d>,T<a,d>)","@(@,a)","a6<~>(+(a,a?)?)","d(bz)","ao(~)","ab(f)","~(aa,aa,E<f>)","~(a,~(a1))","A(dr)","ao(a1?)","a?()","K(d)","K(K,K)","~(a1,d)","ab(d,d)","a(a?)","a?(dw)","~(aP)","A(ef[d])","ao(~())","cS(d,P?)","P?(P?)","d(P,P)","~(E<d>)","B<a,@>(a,a,B<a,@>[B<a,@>?])"],interceptorsByTag:null,leafTags:null,arrayRti:Symbol("$ti"),rttc:{"2;":(a,b)=>c=>c instanceof A.C&&a.b(c.a)&&b.b(c.b),"3;":(a,b,c)=>d=>d instanceof A.ay&&a.b(d.a)&&b.b(d.b)&&c.b(d.c),"3;cursor,n,text":(a,b,c)=>d=>d instanceof A.eF&&a.b(d.a)&&b.b(d.b)&&c.b(d.c),"3;text,values,why":(a,b,c)=>d=>d instanceof A.eG&&a.b(d.a)&&b.b(d.b)&&c.b(d.c),"4;":a=>b=>b instanceof A.cc&&A.k4(a,b.a),"4;cursor,item,name,text":a=>b=>b instanceof A.eH&&A.k4(a,b.a),"4;file,how,key,values":a=>b=>b instanceof A.cd&&A.k4(a,b.a),"4;header,name,range,sheet":a=>b=>b instanceof A.d5&&A.k4(a,b.a),"4;item,name,text,why":a=>b=>b instanceof A.hf&&A.k4(a,b.a)}}
A.Jo(v.typeUniverse,JSON.parse('{"cs":"cW","iE":"cW","dB":"cW","LU":"cY","ih":{"A":[],"ai":[]},"fd":{"ao":[],"ai":[]},"fe":{"a1":[]},"cW":{"a1":[]},"N":{"E":["1"],"M":["1"],"a1":[],"o":["1"],"aT":["1"]},"ig":{"fz":[]},"mK":{"N":["1"],"E":["1"],"M":["1"],"a1":[],"o":["1"],"aT":["1"]},"bq":{"a2":["1"]},"e5":{"K":[],"aa":[],"at":["aa"]},"fc":{"K":[],"d":[],"aa":[],"at":["aa"],"ai":[]},"ii":{"K":[],"aa":[],"at":["aa"],"ai":[]},"cr":{"a":[],"at":["a"],"ef":[],"aT":["@"],"ai":[]},"d2":{"o":["2"]},"f1":{"a2":["2"]},"dc":{"d2":["1","2"],"o":["2"],"o.E":"2"},"fS":{"dc":["1","2"],"d2":["1","2"],"M":["2"],"o":["2"],"o.E":"2"},"fP":{"I":["2"],"E":["2"],"d2":["1","2"],"M":["2"],"o":["2"]},"ck":{"fP":["1","2"],"I":["2"],"E":["2"],"d2":["1","2"],"M":["2"],"o":["2"],"I.E":"2","o.E":"2"},"dd":{"a_":["3","4"],"B":["3","4"],"a_.K":"3","a_.V":"4"},"cV":{"an":[]},"bO":{"I":["d"],"c8":["d"],"E":["d"],"M":["d"],"o":["d"],"I.E":"d","c8.E":"d"},"M":{"o":["1"]},"Q":{"M":["1"],"o":["1"]},"dy":{"Q":["1"],"M":["1"],"o":["1"],"o.E":"1","Q.E":"1"},"R":{"a2":["1"]},"bT":{"o":["2"],"o.E":"2"},"dk":{"bT":["1","2"],"M":["2"],"o":["2"],"o.E":"2"},"fn":{"a2":["2"]},"U":{"Q":["2"],"M":["2"],"o":["2"],"o.E":"2","Q.E":"2"},"y":{"o":["1"],"o.E":"1"},"cI":{"a2":["1"]},"dm":{"o":["2"],"o.E":"2"},"fa":{"a2":["2"]},"dz":{"o":["1"],"o.E":"1"},"f7":{"dz":["1"],"M":["1"],"o":["1"],"o.E":"1"},"dA":{"a2":["1"]},"cB":{"o":["1"],"o.E":"1"},"e2":{"cB":["1"],"M":["1"],"o":["1"],"o.E":"1"},"fC":{"a2":["1"]},"dl":{"M":["1"],"o":["1"],"o.E":"1"},"f8":{"a2":["1"]},"fK":{"o":["1"],"o.E":"1"},"fL":{"a2":["1"]},"ds":{"o":["1"],"o.E":"1"},"ft":{"a2":["1"]},"bR":{"o":["+(d,1)"],"o.E":"+(d,1)"},"dj":{"bR":["1"],"M":["+(d,1)"],"o":["+(d,1)"],"o.E":"+(d,1)"},"a4":{"a2":["+(d,1)"]},"er":{"I":["1"],"c8":["1"],"E":["1"],"M":["1"],"o":["1"]},"cz":{"Q":["1"],"M":["1"],"o":["1"],"o.E":"1","Q.E":"1"},"C":{"eE":[],"aR":[]},"ay":{"d4":[],"aR":[]},"eF":{"d4":[],"aR":[]},"eG":{"d4":[],"aR":[]},"cc":{"cb":[],"aR":[]},"eH":{"cb":[],"aR":[]},"cd":{"cb":[],"aR":[]},"d5":{"cb":[],"aR":[]},"hf":{"cb":[],"aR":[]},"e1":{"B":["1","2"]},"a9":{"e1":["1","2"],"B":["1","2"]},"h2":{"o":["1"],"o.E":"1"},"dK":{"a2":["1"]},"cn":{"e1":["1","2"],"B":["1","2"]},"f5":{"cA":["1"],"ek":["1"],"M":["1"],"o":["1"]},"f6":{"f5":["1"],"cA":["1"],"ek":["1"],"M":["1"],"o":["1"]},"id":{"b8":[],"cm":[]},"cq":{"b8":[],"cm":[]},"fu":{"cG":[],"an":[]},"ij":{"an":[]},"j4":{"an":[]},"iA":{"aN":[]},"hj":{"bl":[]},"b8":{"cm":[]},"hX":{"b8":[],"cm":[]},"hY":{"b8":[],"cm":[]},"j1":{"b8":[],"cm":[]},"iW":{"b8":[],"cm":[]},"dZ":{"b8":[],"cm":[]},"iM":{"an":[]},"bk":{"a_":["1","2"],"ip":["1","2"],"B":["1","2"],"a_.K":"1","a_.V":"2"},"ba":{"M":["1"],"o":["1"],"o.E":"1"},"fk":{"a2":["1"]},"dq":{"M":["1"],"o":["1"],"o.E":"1"},"bS":{"a2":["1"]},"aG":{"M":["T<1,2>"],"o":["T<1,2>"],"o.E":"T<1,2>"},"fj":{"a2":["T<1,2>"]},"fg":{"bk":["1","2"],"a_":["1","2"],"ip":["1","2"],"B":["1","2"],"a_.K":"1","a_.V":"2"},"ff":{"bk":["1","2"],"a_":["1","2"],"ip":["1","2"],"B":["1","2"],"a_.K":"1","a_.V":"2"},"eE":{"aR":[]},"d4":{"aR":[]},"cb":{"aR":[]},"c3":{"HF":[],"ef":[]},"eD":{"fw":[],"c6":[]},"jb":{"o":["fw"],"o.E":"fw"},"es":{"a2":["fw"]},"eo":{"c6":[]},"jQ":{"o":["c6"],"o.E":"c6"},"jR":{"a2":["c6"]},"cX":{"cY":[],"a1":[],"f_":[],"ai":[]},"cu":{"bt":[],"eq":[],"I":["d"],"aV":["d"],"E":["d"],"bs":["d"],"M":["d"],"a1":[],"ax":[],"aT":["d"],"o":["d"],"ar":["d"],"ai":[],"I.E":"d","ar.E":"d"},"cY":{"a1":[],"f_":[],"ai":[]},"fq":{"a1":[],"ax":[]},"jW":{"f_":[]},"ir":{"lP":[],"a1":[],"ax":[],"ai":[]},"aV":{"bs":["1"],"a1":[],"ax":[],"aT":["1"]},"fp":{"I":["K"],"aV":["K"],"E":["K"],"bs":["K"],"M":["K"],"a1":[],"ax":[],"aT":["K"],"o":["K"],"ar":["K"]},"bt":{"I":["d"],"aV":["d"],"E":["d"],"bs":["d"],"M":["d"],"a1":[],"ax":[],"aT":["d"],"o":["d"],"ar":["d"]},"is":{"mc":[],"I":["K"],"aV":["K"],"E":["K"],"bs":["K"],"M":["K"],"a1":[],"ax":[],"aT":["K"],"o":["K"],"ar":["K"],"ai":[],"I.E":"K","ar.E":"K"},"it":{"md":[],"I":["K"],"aV":["K"],"E":["K"],"bs":["K"],"M":["K"],"a1":[],"ax":[],"aT":["K"],"o":["K"],"ar":["K"],"ai":[],"I.E":"K","ar.E":"K"},"iu":{"bt":[],"mF":[],"I":["d"],"aV":["d"],"E":["d"],"bs":["d"],"M":["d"],"a1":[],"ax":[],"aT":["d"],"o":["d"],"ar":["d"],"ai":[],"I.E":"d","ar.E":"d"},"iv":{"bt":[],"mG":[],"I":["d"],"aV":["d"],"E":["d"],"bs":["d"],"M":["d"],"a1":[],"ax":[],"aT":["d"],"o":["d"],"ar":["d"],"ai":[],"I.E":"d","ar.E":"d"},"iw":{"bt":[],"mH":[],"I":["d"],"aV":["d"],"E":["d"],"bs":["d"],"M":["d"],"a1":[],"ax":[],"aT":["d"],"o":["d"],"ar":["d"],"ai":[],"I.E":"d","ar.E":"d"},"ix":{"bt":[],"np":[],"I":["d"],"aV":["d"],"E":["d"],"bs":["d"],"M":["d"],"a1":[],"ax":[],"aT":["d"],"o":["d"],"ar":["d"],"ai":[],"I.E":"d","ar.E":"d"},"fr":{"bt":[],"nq":[],"I":["d"],"aV":["d"],"E":["d"],"bs":["d"],"M":["d"],"a1":[],"ax":[],"aT":["d"],"o":["d"],"ar":["d"],"ai":[],"I.E":"d","ar.E":"d"},"fs":{"bt":[],"nr":[],"I":["d"],"aV":["d"],"E":["d"],"bs":["d"],"M":["d"],"a1":[],"ax":[],"aT":["d"],"o":["d"],"ar":["d"],"ai":[],"I.E":"d","ar.E":"d"},"ho":{"HR":[]},"jv":{"an":[]},"eJ":{"cG":[],"an":[]},"hn":{"fH":[]},"fM":{"f4":["1"]},"dN":{"a2":["1"]},"ce":{"o":["1"],"o.E":"1"},"b5":{"an":[]},"et":{"f4":["1"]},"aH":{"et":["1"],"f4":["1"]},"Y":{"a6":["1"]},"dx":{"aQ":["1"]},"eI":{"Dj":["1"],"d3":["1"]},"d1":{"fN":["1"],"eI":["1"],"Dj":["1"],"d3":["1"]},"eu":{"hl":["1"],"aQ":["1"],"aQ.T":"1"},"ev":{"fO":["1"],"d_":["1"],"d3":["1"]},"fO":{"d_":["1"],"d3":["1"]},"hl":{"aQ":["1"]},"dF":{"cK":["1"]},"jo":{"cK":["@"]},"jn":{"cK":["@"]},"ey":{"d_":["1"]},"fT":{"aQ":["1"],"aQ.T":"1"},"h6":{"aQ":["1"],"aQ.T":"1"},"h7":{"d1":["1"],"fN":["1"],"eI":["1"],"mZ":["1"],"Dj":["1"],"d3":["1"]},"fY":{"a_":["1","2"],"B":["1","2"]},"h0":{"fY":["1","2"],"a_":["1","2"],"B":["1","2"],"a_.K":"1","a_.V":"2"},"fZ":{"M":["1"],"o":["1"],"o.E":"1"},"h_":{"a2":["1"]},"h3":{"bk":["1","2"],"a_":["1","2"],"ip":["1","2"],"B":["1","2"],"a_.K":"1","a_.V":"2"},"dJ":{"cA":["1"],"ek":["1"],"M":["1"],"o":["1"]},"cL":{"a2":["1"]},"c0":{"cA":["1"],"Ep":["1"],"ek":["1"],"M":["1"],"o":["1"]},"dL":{"a2":["1"]},"I":{"E":["1"],"M":["1"],"o":["1"]},"a_":{"B":["1","2"]},"fl":{"B":["1","2"]},"dC":{"hu":["1","2"],"fl":["1","2"],"jV":["1","2"],"B":["1","2"]},"cA":{"ek":["1"],"M":["1"],"o":["1"]},"hi":{"cA":["1"],"ek":["1"],"M":["1"],"o":["1"]},"cT":{"cl":["a","E<d>"]},"jF":{"a_":["a","@"],"B":["a","@"],"a_.K":"a","a_.V":"@"},"jG":{"Q":["a"],"M":["a"],"o":["a"],"o.E":"a","Q.E":"a"},"hO":{"cT":[],"cl":["a","E<d>"]},"hR":{"cl":["E<d>","a"]},"fh":{"an":[]},"il":{"an":[]},"ik":{"cl":["D?","a"]},"io":{"cT":[],"cl":["a","E<d>"]},"j9":{"cT":[],"cl":["a","E<d>"]},"aZ":{"at":["aZ"]},"K":{"aa":[],"at":["aa"]},"c2":{"at":["c2"]},"d":{"aa":[],"at":["aa"]},"E":{"M":["1"],"o":["1"]},"aa":{"at":["aa"]},"fw":{"c6":[]},"a":{"at":["a"],"ef":[]},"hP":{"an":[]},"cG":{"an":[]},"bM":{"an":[]},"ej":{"an":[]},"ic":{"an":[]},"fI":{"an":[]},"j3":{"an":[]},"cD":{"an":[]},"i_":{"an":[]},"iB":{"an":[]},"fD":{"an":[]},"jw":{"aN":[]},"bj":{"aN":[]},"jS":{"bl":[]},"aw":{"HM":[]},"hv":{"j5":[]},"bI":{"j5":[]},"jj":{"j5":[]},"iz":{"aN":[]},"Z":{"B":["2","3"]},"iJ":{"aN":[]},"hS":{"Ea":[]},"hT":{"Ea":[]},"e_":{"dx":["E<d>"],"aQ":["E<d>"],"aQ.T":"E<d>","dx.T":"E<d>"},"df":{"aN":[]},"iI":{"eY":[]},"iX":{"fE":[]},"f0":{"Z":["a","a","1"],"B":["a","1"],"Z.K":"a","Z.V":"1","Z.C":"a"},"f3":{"hM":[]},"bC":{"fx":[]},"i4":{"ct":[],"cp":[],"bC":[],"EC":[],"fx":[]},"i6":{"bC":[],"EE":[],"fx":[]},"bQ":{"ct":[],"cp":[],"bC":[],"ED":[],"fx":[]},"iL":{"ct":[],"cp":[],"bC":[],"fx":[]},"iH":{"en":[],"ab":[]},"he":{"ab":[]},"jM":{"bv":[],"P":[],"b6":[]},"jt":{"bC":[],"fx":[]},"jT":{"iZ":[]},"P":{"b6":[]},"LT":{"P":[],"b6":[]},"LV":{"P":[],"b6":[]},"cE":{"ab":[]},"eZ":{"P":[],"b6":[]},"di":{"ab":[]},"i3":{"bv":[],"P":[],"b6":[]},"i5":{"bv":[],"P":[],"b6":[]},"ep":{"ab":[]},"j2":{"bv":[],"P":[],"b6":[]},"dp":{"ab":[]},"jz":{"bv":[],"P":[],"b6":[]},"hg":{"ab":[]},"hh":{"bv":[],"P":[],"b6":[]},"iq":{"e8":[]},"bw":{"e8":[]},"fi":{"P":[],"b6":[]},"fo":{"P":[],"b6":[]},"ee":{"bv":[],"P":[],"b6":[]},"eb":{"bv":[],"P":[],"b6":[]},"iU":{"P":[],"b6":[]},"en":{"ab":[]},"iV":{"P":[],"b6":[]},"iD":{"aN":[]},"iF":{"e4":[]},"j8":{"e4":[]},"ja":{"e4":[]},"i9":{"bV":[],"at":["bV"]},"eA":{"cC":[],"c7":[],"at":["c7"]},"bV":{"at":["bV"]},"iR":{"bV":[],"at":["bV"]},"c7":{"at":["c7"]},"iS":{"c7":[],"at":["c7"]},"iT":{"aN":[]},"el":{"bj":[],"aN":[]},"em":{"c7":[],"at":["c7"]},"cC":{"c7":[],"at":["c7"]},"iY":{"bj":[],"aN":[]},"fU":{"aQ":["1"]},"ju":{"fU":["1"],"aQ":["1"],"aQ.T":"1"},"fV":{"d_":["1"]},"dn":{"aN":[]},"ib":{"dY":[]},"hW":{"dY":[]},"f":{"ah":[]},"O":{"ah":[]},"k":{"ah":[]},"ea":{"ah":[]},"fb":{"ah":[]},"e0":{"ah":[]},"dv":{"ah":[]},"av":{"ah":[]},"bF":{"ah":[]},"bc":{"ah":[]},"dg":{"ah":[]},"fB":{"ah":[]},"dt":{"CY":[]},"hK":{"CY":[]},"d0":{"cE":[],"ab":[]},"bD":{"cE":[],"ab":[]},"e3":{"cE":[],"ab":[]},"e9":{"cE":[],"ab":[]},"hm":{"bd":["d0"],"bd.T":"d0"},"jx":{"bd":["bD"],"bd.T":"bD"},"jD":{"bd":["e3"],"bd.T":"e3"},"jH":{"bd":["e9"],"bd.T":"e9"},"fJ":{"dY":[]},"lP":{"ax":[]},"mH":{"E":["d"],"M":["d"],"ax":[],"o":["d"]},"eq":{"E":["d"],"M":["d"],"ax":[],"o":["d"]},"nr":{"E":["d"],"M":["d"],"ax":[],"o":["d"]},"mF":{"E":["d"],"M":["d"],"ax":[],"o":["d"]},"np":{"E":["d"],"M":["d"],"ax":[],"o":["d"]},"mG":{"E":["d"],"M":["d"],"ax":[],"o":["d"]},"nq":{"E":["d"],"M":["d"],"ax":[],"o":["d"]},"mc":{"E":["K"],"M":["K"],"ax":[],"o":["K"]},"md":{"E":["K"],"M":["K"],"ax":[],"o":["K"]}}'))
A.Jn(v.typeUniverse,JSON.parse('{"er":1,"hy":2,"aV":1,"cK":1,"hi":1,"i0":2,"j_":1}'))
var u={v:"\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\u03f6\x00\u0404\u03f4 \u03f4\u03f6\u01f6\u01f6\u03f6\u03fc\u01f4\u03ff\u03ff\u0584\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u05d4\u01f4\x00\u01f4\x00\u0504\u05c4\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u0400\x00\u0400\u0200\u03f7\u0200\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u0200\u0200\u0200\u03f7\x00",s:" must not be greater than the number of characters in the file, ",l:"Cannot extract a file path from a URI with a fragment component",y:"Cannot extract a file path from a URI with a query component",j:"Cannot extract a non-Windows file path from a file URI with an authority",c:"Error handler must accept one Object or one Object and a StackTrace as arguments, and return a value of the returned future's type",x:"Text nodes cannot have children removed from them.",m:"Was die Formel erg\xe4be: Die Spalte zeigt es schon, \xfcbernommen ist es noch nicht. Ein Klick auf einen Spaltenkopf schreibt die Spalte in die Formel."}
var t=(function rtii(){var s=A.as
return{bm:s("@<~>"),q:s("f"),A:s("b5"),lo:s("f_"),fW:s("lP"),kj:s("f0<a>"),c0:s("bN"),e:s("bO"),fo:s("bP"),ja:s("at<@>"),d6:s("f4<B<a,@>>"),kn:s("f4<D?>"),aI:s("ab"),w:s("a9<a,a>"),cs:s("aZ"),x:s("di"),jS:s("c2"),V:s("M<@>"),R:s("P"),fz:s("an"),lL:s("i8"),mA:s("aN"),d9:s("bD"),pk:s("mc"),kI:s("md"),lW:s("bj"),gF:s("dp"),c:s("cm"),dl:s("a6<~>()"),fh:s("cp"),id:s("cq<K>"),m6:s("mF"),jK:s("mG"),jx:s("mH"),d7:s("o<ah>"),bq:s("o<a>"),e7:s("o<@>"),fm:s("o<d>"),h:s("N<f>"),bZ:s("N<b7>"),iT:s("N<bP>"),i:s("N<ab>"),il:s("N<P>"),W:s("N<a1>"),G:s("N<aU>"),E:s("N<E<a>>"),ic:s("N<B<a,D>>"),r:s("N<B<a,a>>"),t:s("N<B<a,@>>"),ke:s("N<B<a,D?>>"),kU:s("N<dr>"),aA:s("N<cu>"),J:s("N<D>"),T:s("N<ah>"),bh:s("N<+(B<a,@>,+(d,d,d,d))>"),I:s("N<+(a,a)>"),fU:s("N<+(K,K)>"),n8:s("N<+(d,+(a,a,~()))>"),fR:s("N<+(d,a)>"),cY:s("N<+(a,a,a)>"),gm:s("N<+(a,a,~())>"),mD:s("N<+(a,K,a)>"),jb:s("N<+(d,d,+(a,a,~()))>"),fB:s("N<+(a,a,a,B<a,@>)>"),bW:s("N<aj>"),kN:s("N<aP>"),s:s("N<a>"),n7:s("N<fH>"),g7:s("N<aL>"),dg:s("N<bz>"),gk:s("N<K>"),dG:s("N<@>"),_:s("N<d>"),kC:s("N<a1?>"),dM:s("N<D?>"),o:s("N<a?>"),g2:s("N<aa>"),f7:s("N<~()>"),iy:s("aT<@>"),B:s("fd"),m:s("a1"),U:s("cs"),dX:s("bs<@>"),er:s("e8"),nB:s("bE"),de:s("E<f>"),kT:s("E<ab>"),jB:s("E<P>"),bO:s("E<E<a>>"),p:s("E<B<a,@>>"),ez:s("E<D>"),lX:s("E<+(a,a)>"),bG:s("E<+(a,a,~())>"),a:s("E<a>"),j:s("E<@>"),L:s("E<d>"),kS:s("E<D?>"),eU:s("E<aL?>"),gc:s("T<a,a>"),jA:s("T<a,d>"),lO:s("T<D,E<aL>>"),je:s("B<a,a>"),P:s("B<a,@>"),f:s("B<@,@>"),lb:s("B<a,D?>"),d2:s("B<D?,D?>"),gQ:s("U<a,a>"),iZ:s("U<a,@>"),aN:s("U<K,K>"),br:s("ed"),jT:s("dr"),mV:s("ct"),o1:s("mZ<E<d>>"),eb:s("cX"),aj:s("bt"),hD:s("cu"),lJ:s("ds<a1>"),ia:s("ds<a>"),b:s("ao"),K:s("D"),j9:s("ah"),m4:s("ef"),lZ:s("LW"),aK:s("+()"),gv:s("+(E<B<a,@>>,E<d>)"),jh:s("+(B<a,@>,+(d,d,d,d))"),O:s("+(a,a)"),aL:s("+(K,K)"),hP:s("+(d,+(a,a,~()))"),bP:s("+(d,a)"),gn:s("+(d,d)"),fe:s("+(D?,D?)"),c4:s("+(a,a,~())"),bS:s("+(d,d,+(a,a,~()))"),e0:s("+(D?,D?,D?)"),gE:s("+(aa,aa,E<f>)"),aY:s("+(a,a,a,B<a,@>)"),eu:s("+file,how,key,values(a,a,E<a>,A)"),kp:s("+(D?,D?,D?,D?)"),lu:s("fw"),bY:s("EC"),mj:s("ED"),fX:s("bv"),e8:s("EE"),cD:s("iK"),ge:s("aP"),hq:s("bV"),hs:s("c7"),ol:s("cC"),l:s("bl"),mi:s("cE"),ft:s("en"),hL:s("fE"),N:s("a"),po:s("a(c6)"),gL:s("a(a)"),oI:s("ep"),hU:s("fH"),aJ:s("ai"),do:s("cG"),jv:s("ax"),hM:s("np"),mC:s("nq"),nn:s("nr"),ev:s("eq"),cx:s("dB"),ph:s("dC<a,a>"),jJ:s("j5"),mf:s("bw<a1>"),o0:s("bw<du>"),mN:s("bw<a>"),gI:s("bw<d>"),mX:s("y<f>"),o8:s("y<bN>"),fM:s("y<bE>"),g3:s("y<+(a,a)>"),gV:s("y<+(a,a,a,B<a,@>)>"),D:s("y<a>"),lS:s("fK<a>"),du:s("aH<B<a,@>>"),iq:s("aH<eq>"),mE:s("aH<D?>"),ep:s("aH<+(a,E<d>)?>"),jk:s("aH<a?>"),ou:s("aH<~>"),oU:s("d1<E<d>>"),gX:s("ju<a1>"),dL:s("Y<B<a,@>>"),jz:s("Y<eq>"),j_:s("Y<@>"),hy:s("Y<d>"),ny:s("Y<D?>"),ln:s("Y<+(a,E<d>)?>"),aq:s("Y<a?>"),cU:s("Y<~>"),C:s("aL"),mp:s("h0<D?,D?>"),nR:s("bz"),e6:s("h6<E<d>>"),pj:s("he"),cf:s("hg"),d1:s("hk<D?>"),h9:s("ce<f>"),kP:s("ce<a1>"),y:s("A"),cj:s("A(f)"),l4:s("A(bN)"),bD:s("A(a1)"),ms:s("A(bE)"),kd:s("A(B<a,@>)"),iW:s("A(D)"),kz:s("A(+(a,a))"),k7:s("A(+(a,a,a,B<a,@>))"),k:s("A(a)"),aP:s("A(aL)"),d:s("K"),f3:s("K(K)"),z:s("@"),mY:s("@()"),mq:s("@(D)"),ng:s("@(D,bl)"),ha:s("@(a)"),S:s("d"),n2:s("bC?"),c_:s("P?"),gK:s("a6<ao>?"),mU:s("a1?"),g:s("E<@>?"),lG:s("B<a,a>?"),Q:s("B<a,@>?"),Y:s("B<@,@>?"),bN:s("B<a,B<a,@>>?"),oq:s("B<a,~(a1)>?"),eo:s("cu?"),X:s("D?"),a9:s("+(a,a?)?"),cR:s("+(a,B<a,@>,aZ)?"),ak:s("+text,values,why(a,B<d,@>?,a?)?"),bz:s("+file,how,key,values(a,a,E<a>,A)?"),an:s("ek<P>?"),fw:s("bl?"),u:s("a?"),bo:s("a(B<a,@>)?"),jt:s("a(c6)?"),nh:s("eq?"),lT:s("cK<@>?"),F:s("c_<@,@>?"),dd:s("aL?"),nF:s("jI?"),o9:s("A?"),jX:s("K?"),aV:s("d?"),ae:s("aa?"),Z:s("~()?"),aT:s("~(B<a,@>)?"),ov:s("~(a)?"),n:s("aa"),H:s("~"),M:s("~()"),p9:s("~(P)"),v:s("~(a1)"),nw:s("~(E<d>)"),i6:s("~(D)"),b9:s("~(D,bl)"),eF:s("~(a)"),lc:s("~(a,@)"),my:s("~(fH)"),lD:s("~(d,@)")}})();(function constants(){var s=hunkHelpers.makeConstList
B.ba=J.ie.prototype
B.b=J.N.prototype
B.e=J.fc.prototype
B.f=J.e5.prototype
B.a=J.cr.prototype
B.bb=J.cs.prototype
B.bc=J.fe.prototype
B.ae=A.fr.prototype
B.O=A.cu.prototype
B.aI=J.iE.prototype
B.ag=J.dB.prototype
B.d=s([],t.h)
B.c=new A.aI(0,"plain")
B.z=new A.f(null,null,null,B.d,null,"",null,null,!1,!1,null,null,B.c)
B.aT=new A.kt(!1,127)
B.aU=new A.ku(127)
B.b5=new A.fT(A.as("fT<E<d>>"))
B.aV=new A.e_(B.b5)
B.ai=new A.cq(A.G_(),t.id)
B.aW=new A.cq(A.G_(),A.as("cq<d>"))
B.ah=new A.cq(A.Lu(),t.id)
B.eI=new A.lI()
B.aX=new A.hR()
B.aj=new A.f8(A.as("f8<0&>"))
B.L=new A.fb()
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

B.q=new A.ik()
B.w=new A.io()
B.b3=new A.iB()
B.o=new A.nd()
B.t=new A.j9()
B.b4=new A.nw()
B.r=new A.o1()
B.eN=new A.vz("em",2)
B.eJ=new A.o6()
B.a5=new A.jn()
B.R=new A.jS()
B.eM=new A.jh("yellow")
B.eO=new A.Ab("rem",1)
B.eL=new A.jh("red")
B.b6=new A.jT()
B.A=new A.co(0,"plain")
B.a6=new A.b7("",!1,B.A,null,null,null,null,null,null)
B.a7=new A.bN(0,"bar")
B.am=new A.bN(1,"line")
B.W=new A.bN(2,"spread")
B.b7=new A.c2(0)
B.b8=new A.c2(25e4)
B.b9=new A.c2(3e6)
B.an=new A.br(0,"up")
B.ao=new A.br(1,"down")
B.ap=new A.br(2,"left")
B.aq=new A.br(3,"right")
B.ar=new A.br(4,"pageUp")
B.as=new A.br(5,"pageDown")
B.at=new A.br(6,"home")
B.au=new A.br(7,"end")
B.X=new A.br(8,"tab")
B.a8=new A.br(9,"enter")
B.a9=new A.co(1,"calc")
B.aa=new A.co(2,"kept")
B.ab=new A.co(3,"own")
B.av=new A.co(4,"stale")
B.aw=new A.co(5,"preview")
B.bd=new A.mM(null)
B.be=new A.mN(null)
B.bf=new A.mO(!1,255)
B.bg=new A.mP(255)
B.j=new A.c4(0,"bar")
B.Y=new A.c4(1,"formula")
B.x=new A.c4(2,"page")
B.S=new A.c4(3,"lines")
B.y=new A.c4(4,"line")
B.ax=new A.c4(5,"tabs")
B.ac=new A.c4(6,"well")
B.i=new A.bE(0,"data")
B.B=new A.bE(1,"model")
B.E=new A.bE(2,"book")
B.F=new A.bE(3,"program")
B.m=new A.aI(3,"heading")
B.e9=new A.k("Spalte",B.m,null,null)
B.k=new A.aI(6,"hint")
B.dJ=new A.k("Eine Spalte anklicken: hier steht, was sie enth\xe4lt. Ein Klick auf einen Wert zeigt nur seine Zeilen.",B.k,null,null)
B.bh=s([B.e9,B.dJ],t.T)
B.ay=s([B.i,B.B,B.E,B.F],A.as("N<bE>"))
B.dW=new A.k("Keine Tabelle dieses Namens.",B.c,null,null)
B.by=s([B.dW],t.T)
B.co=new A.O(B.x,B.by,null)
B.bi=s([B.co],t.T)
B.bj=s(["Float64","Int64","Date","Datetime","Time","Duration"],t.s)
B.bl=s(["Boolean","Date","Time"],t.s)
B.bm=s(["Tabelle","Art","Zeilen","Spalten","Woher",""],t.s)
B.az=s(["Date","Datetime"],t.s)
B.cP=new A.C("sum","Summe")
B.cK=new A.C("mean","Mittelwert")
B.cL=new A.C("median","Median")
B.cM=new A.C("min","Minimum")
B.cJ=new A.C("max","Maximum")
B.cF=new A.C("n_unique","Anzahl verschiedener")
B.cE=new A.C("first","Erster")
B.cI=new A.C("last","Letzter")
B.Z=s([B.cP,B.cK,B.cL,B.cM,B.cJ,B.cF,B.cE,B.cI],t.I)
B.bo=s(["Feld","Wert"],t.s)
B.dL=new A.k("Abfrage",B.m,null,null)
B.dm=new A.k("Die Schritte einer Abfrage oder PivotTable stehen hier: zuerst eine zeigen.",B.k,null,null)
B.bp=s([B.dL,B.dm],t.T)
B.H=s(["Int64","Float64"],t.s)
B.bq=s(["Spalte","Typ","Formel","Zahlenformat","Regel","Beschreibung",""],t.s)
B.br=s(["List","Array"],t.s)
B.bs=s(["List","Array","Struct"],t.s)
B.aR=new A.k("Zelle",B.m,null,null)
B.di=new A.k("Eine Zelle anklicken: hier steht ihr Wert mit allen Teilen. Listen und Strukturen lassen sich hier in jeder Tiefe \xe4ndern.",B.k,null,null)
B.bt=s([B.aR,B.di],t.T)
B.bu=s(["","Wert",""],t.s)
B.cR=new A.C("Dieser Monat","dieser Monat")
B.cG=new A.C("Letzter Monat","letzter Monat")
B.cC=new A.C("Dieses Jahr","dieses Jahr")
B.bw=s([B.cR,B.cG,B.cC],t.I)
B.bx=s(["Time","Duration"],t.s)
B.eF=new A.k("Kein Blatt dieses Namens.",B.c,null,null)
B.bn=s([B.eF],t.T)
B.cl=new A.O(B.x,B.bn,null)
B.bz=s([B.cl],t.T)
B.cy=new A.C("String","Text")
B.ct=new A.C("Float64","Zahl")
B.cB=new A.C("Int64","Zahl (ganz)")
B.cH=new A.C("Boolean","Wahr/Falsch")
B.cr=new A.C("Date","Datum")
B.cS=new A.C("Datetime","Datum und Zeit")
B.cz=new A.C("Time","Uhrzeit")
B.cs=new A.C("Duration","Dauer")
B.cv=new A.C("Decimal(18, 2)","Dezimalzahl, 2 Stellen")
B.cq=new A.C("Categorical","Kategorie, Werte nach Bedarf")
B.bB=s([B.cy,B.ct,B.cB,B.cH,B.cr,B.cS,B.cz,B.cs,B.cv,B.cq],t.I)
B.bE=s([],A.as("N<LN>"))
B.ad=s([],t.t)
B.bC=s([],t.J)
B.M=s([],t.T)
B.aA=s([],t.bW)
B.bF=s([],t.kN)
B.N=s([],t.s)
B.l=s([],t.dG)
B.u=s([],t.dM)
B.bG=s([],t.I)
B.bD=s([],t.gm)
B.bH=s([],t.mD)
B.cx=new A.C("Standard",null)
B.cQ=new A.C("Zahl: 1.234","#,##0")
B.cO=new A.C("Zahl: 1.234,50","#,##0.00")
B.cN=new A.C("Euro: 1.234,50 \u20ac",'#,##0.00 "\u20ac"')
B.cw=new A.C("Prozent: 12 %","0%")
B.cu=new A.C("Prozent: 12,5 %","0.0%")
B.cA=new A.C("Datum: 31.01.2026","dd.mm.yyyy")
B.bJ=s([B.cx,B.cQ,B.cO,B.cN,B.cw,B.cu,B.cA],A.as("N<+(a,a?)>"))
B.bK=s(["\u25be"],t.dM)
B.bL=s(["bg","text","soft","line","t0"],t.s)
B.bM=s(["name","cell","value"],t.s)
B.dF=new A.k("Eine Spalte oder Zelle anklicken: hier steht ihre Formel. Tippen \xe4ndert einen Wert; = beginnt eine Formel f\xfcr die ganze Spalte.",B.k,null,null)
B.bk=s([B.dF],t.T)
B.cm=new A.O(B.Y,B.bk,null)
B.bN=s([B.cm],t.T)
B.bO=s(["Tabelle","Art","Ort in der Mappe","Spalten / Zellen","Formeln","davon brauchen die Mappe"],t.s)
B.e7=new A.k("Zeichen und Farben",B.m,null,null)
B.e1=new A.k("\u0192 vor einem Spaltennamen: Die Spalte wird von einer Formel berechnet; ihre Formel steht in der Zeile \xfcber den Daten.",B.c,null,null)
B.U=new A.aI(9,"badgeOk")
B.ec=new A.k("rechnet sofort",B.U,"Die Formel rechnet hier sofort, mit demselben Ergebnis wie Excel.",null)
B.h=new A.aI(5,"soft")
B.dV=new A.k("rechnet \xfcber die Excel-Mappe",B.h,"Diese Formel rechnet Excel; ihr Wert kommt aus der Mappe.",null)
B.P=new A.aI(8,"badgeWarn")
B.e3=new A.k("wartet auf die Mappe",B.P,"Die Daten wurden ge\xe4ndert, die Mappe ist noch nicht gerechnet (Formeln \u203a Neu berechnen).",null)
B.ed=new A.k("Kursiv: ein Wert von vor der letzten \xc4nderung, bis die Mappe gerechnet ist.",B.c,null,null)
B.ek=new A.k("Blau hinterlegt: was eine Formel erg\xe4be, w\xe4hrend sie getippt wird.",B.c,null,null)
B.ey=new A.k("\u25b2 \u25bc im Spaltenkopf: sortiert, aufsteigend oder absteigend.",B.c,null,null)
B.dk=new A.k("\xd7 an einer Marke \xfcber den Daten: diesen Filter aufheben.",B.c,null,null)
B.dt=new A.k("+ unter oder neben der Tabelle: eine neue Zeile oder Spalte.",B.c,null,null)
B.e5=new A.k("\u03a3 in der Fu\xdfzeile: die Summe der Zahlen einer Spalte.",B.c,null,null)
B.dN=new A.k("Farbige Rahmen in der Mappe: die Tabellen und Einzelwerte, die erkannt wurden.",B.c,null,null)
B.bP=s([B.e7,B.e1,B.ec,B.dV,B.e3,B.ed,B.ek,B.ey,B.dk,B.dt,B.e5,B.dN],t.T)
B.bQ=s(["header input.command","#grid","#sheets a.tab"],t.s)
B.bR=s(["source","join","filter","group","sort"],t.s)
B.bS=s([B.a7,B.am,B.W],A.as("N<bN>"))
B.c5={"volatile function":0,"it reads its own column":1,"it reads rows above or below its own":2,"it reads text as numbers":3,"it depends on how far the sheet reaches":4,"a column it reads holds error values":5,"a cell of the workbook that is not in the data":6,"a range of the workbook that is not in the data":7,"a large range":8,"not calculated":9,"criterion with an operator, wildcard or number as text":10,"wildcard in a lookup key":11}
B.aB=new A.a9(B.c5,["eine Funktion, die sich von selbst \xe4ndert (heute, jetzt, Zufall)","liest die eigene Spalte","liest Zeilen \xfcber oder unter der eigenen","liest Text als Zahl","h\xe4ngt davon ab, wie weit das Blatt reicht","liest eine Spalte mit Fehlerwerten","liest eine Zelle der Mappe, die nicht in den Daten ist","liest einen Bereich der Mappe, der nicht in den Daten ist","liest einen gro\xdfen Bereich quer \xfcber Tabellen","nicht berechnet","ein Suchkriterium mit Platzhalter (* ?), Vergleich (>, <) oder einer Zahl als Text: daf\xfcr rechnet nur Excel richtig","ein Suchwert mit Platzhalter (* ?): daf\xfcr rechnet nur Excel richtig"],t.w)
B.c9={polars:0,plan:1,rest:2}
B.bT=new A.a9(B.c9,["rechnet sofort","rechnet sofort","rechnet \xfcber die Excel-Mappe"],t.w)
B.ce={table:0,cells:1,block:2}
B.aM=new A.aI(13,"table")
B.aN=new A.aI(14,"cells")
B.aO=new A.aI(15,"block")
B.aC=new A.a9(B.ce,[B.aM,B.aN,B.aO],A.as("a9<a,aI>"))
B.ci={table:0,cells:1,block:2,stack:3,derived:4}
B.C=new A.a9(B.ci,["Tabelle","Einzelwerte","Bereich","Gleiche Bl\xe4tter","PivotTable"],t.w)
B.c8={"date and time":0,date:1,"time of day":2,duration:3}
B.bU=new A.a9(B.c8,["Datum mit Uhrzeit (31.1.2026 12:30 oder 2026-01-31 12:30)","Datum (31.1.2026 oder 2026-01-31)","Uhrzeit (12:30 oder 12:30:15)","Dauer (1d 2h 3m 4s)"],t.w)
B.c6={"insert.table":0,"table.filters":1,run:2,chart:3,replace:4,"to.excel":5}
B.a_=new A.a9(B.c6,["Strg+T","Strg+Umschalt+L","F9","Alt+F1","Strg+H","Strg+S"],t.w)
B.c7={ok:0,differs:1,kept:2,"of the moment":3}
B.bV=new A.a9(B.c7,["richtig","weicht ab","nicht berechnet","zeitabh\xe4ngig"],t.w)
B.cg={polars:0,plan:1}
B.bW=new A.a9(B.cg,["Lesbar geschrieben, wie man es von Hand schriebe","Als \xdcbersetzung des Rechenkerns: richtig, aber nicht zum Lesen gedacht"],t.w)
B.cb={"data from ":0,"rows of ":1,"logic of ":2,"formula of ":3,"cells of ":4,"values of ":5,"sheet ":6,"name of ":7,"type of ":8,"place of ":9,"column ":10,"table ":11,"the workbook":12}
B.bX=new A.a9(B.cb,["Daten aus ","Zeilen von ","Formel von ","Formel von ","Zellen in ","Werte in ","Blatt ","Name von ","Typ von ","Platz von ","Spalte ","Tabelle ","Mappe abl\xf6sen"],t.w)
B.cf={"iso_8859-1:1987":0,"iso-ir-100":1,"iso_8859-1":2,"iso-8859-1":3,latin1:4,l1:5,ibm819:6,cp819:7,csisolatin1:8,"iso-ir-6":9,"ansi_x3.4-1968":10,"ansi_x3.4-1986":11,"iso_646.irv:1991":12,"iso646-us":13,"us-ascii":14,us:15,ibm367:16,cp367:17,csascii:18,ascii:19,csutf8:20,"utf-8":21}
B.v=new A.hO()
B.bY=new A.a9(B.cf,[B.w,B.w,B.w,B.w,B.w,B.w,B.w,B.w,B.w,B.v,B.v,B.v,B.v,B.v,B.v,B.v,B.v,B.v,B.v,B.v,B.t,B.t],A.as("a9<a,cT>"))
B.cc={ArrowUp:0,ArrowDown:1,ArrowLeft:2,ArrowRight:3,PageUp:4,PageDown:5,Home:6,End:7,Tab:8,Enter:9}
B.bZ=new A.a9(B.cc,[B.an,B.ao,B.ap,B.aq,B.ar,B.as,B.at,B.au,B.X,B.a8],A.as("a9<a,br>"))
B.aG={bg:0,panel:1,line:2,grid:3,head:4,text:5,soft:6,brand:7,onBrand:8,accent:9,link:10,calc:11,kept:12,own:13,pick:14,table:15,cells:16,block:17,warn:18,ok:19,error:20,errorText:21,onAccent:22,edge:23,preview:24,t0:25,t1:26,t2:27,t3:28,t4:29,t5:30}
B.a0=new A.a9(B.aG,["#1f1f1f","#292929","#3d3d3d","#333333","#2b2b2b","#e8e8e8","#a8a8a8","#185c37","#ffffff","#5ec58a","#62abf5","#1f3328","#3a3214","#3d2226","#24452f","#62abf5","#c084fc","#f59e5b","#e0b341","#5ec58a","#c4314b","#f1707b","#0f2417","#7a7a7a","#1d2f44","#62abf5","#f59e5b","#c084fc","#5ec58a","#f1707b","#e0b341"],t.w)
B.a1=new A.a9(B.aG,["#ffffff","#f3f3f3","#d4d4d4","#e1e1e1","#f5f5f5","#242424","#616161","#107c41","#ffffff","#107c41","#0f6cbd","#eef6f1","#fff4ce","#fde7e9","#d3ecdc","#0f6cbd","#8a3ab9","#c4590f","#8a5a00","#107c41","#c4314b","#c4314b","#ffffff","#8a8a8a","#e6f0fb","#0f6cbd","#b04e0c","#8a3ab9","#107c41","#c4314b","#8a5a00"],t.w)
B.I={}
B.c1=new A.a9(B.I,[],A.as("a9<a,E<a>>"))
B.c_=new A.a9(B.I,[],A.as("a9<a,B<a,@>>"))
B.c0=new A.a9(B.I,[],t.w)
B.aD=new A.a9(B.I,[],A.as("a9<a,d>"))
B.D=new A.a9(B.I,[],A.as("a9<a,@>"))
B.a2=new A.a9(B.I,[],A.as("a9<a,D?>"))
B.Q=new A.a9(B.I,[],A.as("a9<@,@>"))
B.a3=new A.a9(B.I,[],A.as("a9<D?,D?>"))
B.ch={svg:0,math:1}
B.c2=new A.a9(B.ch,["http://www.w3.org/2000/svg","http://www.w3.org/1998/Math/MathML"],t.w)
B.aE=new A.cn([B.A,"",B.a9,"calc",B.aa,"kept",B.av,"kept stale",B.ab,"own",B.aw,"preview"],A.as("cn<co,a>"))
B.c3=new A.cn([B.j,"div.bar",B.Y,"div.formula",B.x,"div.pad",B.S,"div.lines",B.y,"span.line",B.ax,"span.tabs",B.ac,"span.well"],A.as("cn<c4,a>"))
B.cd={name:0,cell:1,value:2,sheet:3,dtype:4}
B.c4=new A.a9(B.cd,["Name","Zelle","Wert","Blatt","Typ"],t.w)
B.aL=new A.aI(1,"brand")
B.J=new A.aI(2,"title")
B.n=new A.aI(4,"strong")
B.p=new A.aI(7,"warn")
B.T=new A.aI(10,"mono")
B.a4=new A.aI(11,"report")
B.af=new A.aI(12,"read")
B.aF=new A.cn([B.c,"span",B.aL,"b.brand",B.J,"h2",B.m,"h3",B.n,"b",B.h,"small",B.k,"span.hint",B.p,"small.warn",B.P,"span.badge.warn",B.U,"span.badge.ok",B.T,"code",B.a4,"pre",B.af,"span.read",B.aM,"span.chip.table",B.aN,"span.chip.cells",B.aO,"span.chip.block"],A.as("cn<aI,a>"))
B.dP=new A.k("F\xfcr diese Formel gibt es keinen Polars-Text.",B.k,null,null)
B.bv=s([B.dP],t.T)
B.cj=new A.O(B.j,B.bv,null)
B.dS=new A.k("\u2460 Mappe \xf6ffnen: eine Datei hier unten, die Beispielmappe, oder Zellen aus Excel einf\xfcgen.",B.c,null,null)
B.e8=new A.k("\u2461 Tabellen best\xe4tigen: Die App zeigt, welche Tabellen sie in der Mappe gefunden hat; ein Klick \xfcbernimmt sie.",B.c,null,null)
B.ez=new A.k("\u2462 Auswerten: Einf\xfcgen \u203a PivotTable fasst eine Tabelle zusammen; ein Diagramm dazu unter Einf\xfcgen \u203a Diagramme.",B.c,null,null)
B.bA=s([B.dS,B.e8,B.ez],t.T)
B.ck=new A.O(B.S,B.bA,null)
B.em=new A.k("Nach diesem Schritt gab es keine Tabelle.",B.c,null,null)
B.bI=s([B.em],t.T)
B.cn=new A.O(B.x,B.bI,null)
B.aH=new A.a7(null,B.i,null)
B.cp=new A.C(0,0)
B.cD=new A.C("","\u2013 nichts \u2013")
B.aJ=new A.C(null,null)
B.cT=new A.cc([-1,-1,-1,-1])
B.eK=new A.n9(1,"sameOrigin")
B.cU=new A.cZ("+","Neue Zeile: einen Wert in eine ihrer Zellen tippen",!1,null)
B.cV=new A.cZ("\u2026",null,!1,null)
B.aK=new A.fA(0,"idle")
B.cW=new A.fA(1,"midFrameCallback")
B.cX=new A.fA(2,"postFrameCallbacks")
B.ca={"all.values":0,"as.polars":1,between:2,book:3,card:4,check:5,close:6,"copy.table":7,data:8,"filter.values":9,"for.developers":10,formulas:11,"gallery.menu":12,"gallery.menu.line":13,"gallery.off":14,"gallery.on":15,"greater.than":16,history:17,legend:18,"less.than":19,program:20,show:21,"show.off":22,"sort.down":23,"sort.up":24,start:25,"state.now":26,unfilter:27,unsort:28,"open.folder":29}
B.cY=new A.f6(B.ca,30,A.as("f6<a>"))
B.cZ=new A.fG("_clientToken@package:http/src/client.dart")
B.d_=A.bB("f_")
B.d0=A.bB("lP")
B.d1=A.bB("mc")
B.d2=A.bB("md")
B.d3=A.bB("mF")
B.d4=A.bB("mG")
B.d5=A.bB("mH")
B.d6=A.bB("a1")
B.d7=A.bB("D")
B.d8=A.bB("a")
B.d9=A.bB("np")
B.da=A.bB("nq")
B.db=A.bB("nr")
B.dc=A.bB("eq")
B.dd=new A.nv(!1)
B.de=new A.k("Hier gibt es keinen Ordner: Mappen \xf6ffnet der Agent im Gespr\xe4ch und zeigt sie dann hier.",B.k,null,null)
B.G=new A.k("",B.c,null,null)
B.df=new A.k("F\xfcr Entwickler und Agenten",B.m,null,null)
B.dg=new A.k("\u2462 ausgewertet \u2713",B.h,null,null)
B.dh=new A.k("Hier arbeiten Sie mit den Tabellen Ihrer Excel-Mappen wie in Excel: Werte \xe4ndern, filtern, auswerten. Die Formeln rechnen mit, und was Excel rechnen w\xfcrde, steht daneben. Die Mappe selbst bleibt unver\xe4ndert, bis Sie sie als Excel-Datei speichern.",B.c,null,null)
B.dj=new A.k("Die App hat sie in der Mappe erkannt: je Blatt die Bereiche mit einer Kopfzeile, dazu einzelne Werte mit ihrem Namen. Formeln und Werte bleiben, wie sie sind. Stimmt ein Bereich nicht, \xbb\xc4ndern \u2026\xab in seiner Zeile.",B.k,null,null)
B.dl=new A.k("Liest Werte, die auf die Mappe warten (Formeln \u203a Neu berechnen).",B.p,null,null)
B.dn=new A.k("Die Mappe",B.m,null,null)
B.dp=new A.k("Die Formeln dieser Mappe als Programm zum Mitnehmen: Es rechnet dieselben Werte ohne Excel und pr\xfcft sie Wert f\xfcr Wert gegen die Mappe. Gedacht f\xfcr alle, die die Rechnung in eine Anwendung \xfcbernehmen oder einem Agenten zum Weiterbauen geben; zum Arbeiten mit den Daten braucht man es nicht.",B.c,null,null)
B.dq=new A.k("Was sofort rechnet",B.J,null,null)
B.dr=new A.k("Vorschau",B.k,u.m,null)
B.ds=new A.k("In drei Schritten zur Datenbank",B.J,null,null)
B.aP=new A.k("Programm",B.J,null,null)
B.du=new A.k("Eine Zelle anklicken: hier steht ihr Wert oder ihre Formel und l\xe4sst sich \xe4ndern. Farbige Rahmen sind die erkannten Tabellen und Einzelwerte.",B.k,null,null)
B.dv=new A.k("nur Daten, ohne Mappe",B.h,null,null)
B.dw=new A.k("Willkommen",B.J,null,null)
B.dx=new A.k("Tabelle erstellen",B.J,null,null)
B.dy=new A.k("Keine Elemente.",B.h,null,null)
B.dz=new A.k("jede Zeile f\xfcr sich",B.k,null,null)
B.dA=new A.k("Name der Tabelle:",B.c,null,null)
B.dB=new A.k("Zeilen",B.h,"Wonach gruppiert wird, wie die Zeilen einer Pivot-Tabelle: je Wert eine Zeile",null)
B.dC=new A.k("Informationen",B.m,null,null)
B.dD=new A.k("\u2461 Tabellen \xfcbernommen \u2713",B.h,null,null)
B.dE=new A.k("Mappe nicht aktuell",B.P,"Die Daten wurden ge\xe4ndert. Werte, die nur die Mappe rechnet, sind noch auf dem Stand davor (im Raster kursiv).",null)
B.dG=new A.k("Diese Daten haben keine Mappe: ein Programm wird aus einer Mappe erzeugt.",B.k,null,null)
B.dH=new A.k("nichts an den Werten der Tabellen",B.h,null,null)
B.dI=new A.k("In drei Schritten zur Datenbank:",B.h,null,null)
B.dK=new A.k("excelinator",B.aL,null,null)
B.dM=new A.k("Excel-Mappe",B.U,"Die Mappe, aus der die Daten kommen, wie Excel sie zeigt",null)
B.dO=new A.k("PivotTable aus",B.h,null,null)
B.dQ=new A.k("liest: ",B.h,null,null)
B.dR=new A.k("Speichern unter",B.m,null,null)
B.dT=new A.k("die ersten 50",B.h,null,null)
B.dU=new A.k("Versionsverlauf",B.m,null,null)
B.dX=new A.k("=",B.h,null,null)
B.dY=new A.k("nicht in der Datei: bleibt, wie sie ist",B.c,null,null)
B.dZ=new A.k("Im Ordner",B.J,null,null)
B.e_=new A.k("liest sich; die Werte rechnet die Mappe",B.k,"Mit ihrer Mappe rechnet die Mappe: Die Werte stehen da, wenn die Formel \xfcbernommen ist.",null)
B.aQ=new A.k("rechnet sofort",B.U,"Wird aus den Daten allein berechnet, ohne die Mappe, mit demselben Ergebnis",null)
B.e0=new A.k("Vorschl\xe4ge:",B.h,null,null)
B.e2=new A.k("Wo sind die Daten f\xfcr die Tabelle?",B.c,null,null)
B.e4=new A.k("Werte",B.h,"Was von den Zeilen einer Gruppe gezeigt wird",null)
B.e6=new A.k("Daten",B.c,null,null)
B.ea=new A.k("Formeln, Namen und alles andere, was hier ge\xe4ndert wurde, bleiben; \xbbR\xfcckg\xe4ngig\xab holt den Stand von jetzt wieder.",B.k,null,null)
B.eb=new A.k("\xfcber",B.h,null,null)
B.ee=new A.k("\xd6ffnen",B.m,null,null)
B.ef=new A.k("verbunden mit",B.h,null,null)
B.eg=new A.k("Verlauf",B.m,null,null)
B.eh=new A.k("Ansichten",B.m,null,null)
B.ei=new A.k("Hinterlegt sind die Zellen, die der Schritt ge\xe4ndert hat; der Wert davor steht im Hinweis der Zelle.",B.k,null,null)
B.ej=new A.k("Alle \xc4nderungen",B.m,null,null)
B.aS=new A.k("Tabellenname:",B.h,null,null)
B.el=new A.k("\u0192x",B.h,null,null)
B.en=new A.k("Ihre Datenbank",B.J,null,null)
B.eo=new A.k("Was die Mappe noch braucht, wird in port/calc.py an seiner Zeile durch eigenen Polars-Code ersetzt; check.py sagt danach, ob die Werte stimmen. Die Anleitung f\xfcr Agenten liefert das Werkzeug port_guide.",B.k,null,null)
B.ep=new A.k("Eine Mappe wird beim \xd6ffnen gelesen: Ihre Tabellen und Formeln stehen dann hier zum Arbeiten. Die Datei selbst bleibt, wie sie ist; \xbbAls Excel-Datei speichern \u2026\xab schreibt eine neue mit den Daten von dann.",B.c,null,null)
B.eq=new A.k("Versionen",B.m,null,null)
B.er=new A.k("PivotTable-Felder",B.h,"Anhaken: Text und Datum kommen in \xbbZeilen\xab, Zahlen in \xbbWerte\xab. Oder ein Feld in einen der Bereiche ziehen.",null)
B.es=new A.k("\u203a",B.h,null,null)
B.et=new A.k("Die Tabellen sind Parquet-Dateien mit ihren Formeln als Notiz; ein Agent (Claude, Copilot) arbeitet \xfcber den Server xl-mcp an denselben Daten.",B.c,null,null)
B.eu=new A.k("Angewendete Schritte",B.m,null,null)
B.ev=new A.k("\u2026",B.k,null,null)
B.ew=new A.k("Ge\xe4ndert:",B.h,null,null)
B.ex=new A.k("Noch nichts ge\xe4ndert. Jede \xc4nderung steht hier und l\xe4sst sich ansehen und zur\xfccknehmen.",B.k,null,null)
B.eA=new A.k("Der fr\xfchere Stand ist verloren: Das Programm hat an Ort und Stelle geschrieben.",B.h,null,null)
B.eB=new A.k("Jede \xc4nderung ist sofort gespeichert und l\xe4sst sich zur\xfccknehmen; der Verlauf zeigt jeden Stand.",B.c,null,null)
B.eC=new A.k("Was die App in diesem Bereich vorher erkannt hatte, wird um die neue Tabelle herum neu erkannt; die \xfcbrigen Tabellen bleiben, wie sie sind. \xbbR\xfcckg\xe4ngig\xab nimmt es zur\xfcck.",B.k,null,null)
B.eD=new A.k("Schritt \u2461 von 3: Stimmen diese Tabellen?",B.m,null,null)
B.eE=new A.k("Diese Daten haben keine Mappe: Die Daten mit ihren Formeln sind das Dokument. Formeln schreibt man mit den Namen der Spalten.",B.c,null,null)
B.K=new A.ez(0,"initial")
B.V=new A.ez(1,"active")
B.eG=new A.ez(2,"inactive")
B.eH=new A.ez(3,"defunct")})();(function staticFields(){$.yR=null
$.bA=A.c([],t.J)
$.Ex=null
$.n7=0
$.D7=A.Ki()
$.E8=null
$.E7=null
$.FX=null
$.FL=null
$.G5=null
$.BW=null
$.Cl=null
$.DF=null
$.Aa=A.c([],A.as("N<E<D>?>"))
$.eL=null
$.hz=null
$.hA=null
$.Dt=!1
$.V=B.r
$.EN=""
$.EO=null
$.b9=1
$.Ft=null
$.AZ=null
$.eU=null})();(function lazyInitializers(){var s=hunkHelpers.lazyFinal
s($,"LR","Gh",()=>A.Ce("_$dart_dartClosure"))
s($,"LQ","k8",()=>A.Ce("_$dart_dartClosure_dartJSInterop"))
s($,"Mz","GG",()=>B.r.d_(B.r,t.dl.a(new A.Cp()),A.as("a6<~>")))
s($,"Mv","GE",()=>A.c([new J.ig()],A.as("N<fz>")))
s($,"M2","Gj",()=>A.cH(A.no({
toString:function(){return"$receiver$"}})))
s($,"M3","Gk",()=>A.cH(A.no({$method$:null,
toString:function(){return"$receiver$"}})))
s($,"M4","Gl",()=>A.cH(A.no(null)))
s($,"M5","Gm",()=>A.cH(function(){var $argumentsExpr$="$arguments$"
try{null.$method$($argumentsExpr$)}catch(r){return r.message}}()))
s($,"M8","Gp",()=>A.cH(A.no(void 0)))
s($,"M9","Gq",()=>A.cH(function(){var $argumentsExpr$="$arguments$"
try{(void 0).$method$($argumentsExpr$)}catch(r){return r.message}}()))
s($,"M7","Go",()=>A.cH(A.EK(null)))
s($,"M6","Gn",()=>A.cH(function(){try{null.$method$}catch(r){return r.message}}()))
s($,"Mb","Gs",()=>A.cH(A.EK(void 0)))
s($,"Ma","Gr",()=>A.cH(function(){try{(void 0).$method$}catch(r){return r.message}}()))
s($,"Md","DU",()=>A.HZ())
s($,"LS","CL",()=>$.GG())
s($,"Mi","Gx",()=>A.Hu(4096))
s($,"Mg","Gv",()=>new A.AK().$0())
s($,"Mh","Gw",()=>new A.AJ().$0())
s($,"Me","Gt",()=>A.Ht(A.B2(A.c([-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-1,-2,-2,-2,-2,-2,62,-2,62,-2,63,52,53,54,55,56,57,58,59,60,61,-2,-2,-2,-1,-2,-2,-2,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,-2,-2,-2,-2,63,-2,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,-2,-2,-2,-2,-2],t._))))
s($,"Mf","Gu",()=>A.q("^[\\-\\.0-9A-Z_a-z~]*$",!0,!1,!1))
s($,"Mr","ka",()=>A.d8(B.d7))
s($,"LX","DR",()=>{A.HB()
return $.n7})
s($,"LO","Gf",()=>A.q("^[\\w!#%&'*+\\-.^`|~]+$",!0,!1,!1))
s($,"Mq","GA",()=>A.q('["\\x00-\\x1F\\x7F]',!0,!1,!1))
s($,"MA","GH",()=>A.q('[^()<>@,;:"\\\\/[\\]?={} \\t\\x00-\\x1F\\x7F]+',!0,!1,!1))
s($,"Ms","GB",()=>A.q("(?:\\r\\n)?[ \\t]+",!0,!1,!1))
s($,"Mu","GD",()=>A.q('"(?:[^"\\x00-\\x1F\\x7F\\\\]|\\\\.)*"',!0,!1,!1))
s($,"Mt","GC",()=>A.q("\\\\(.)",!0,!1,!1))
s($,"My","GF",()=>A.q('[()<>@,;:"\\\\/\\[\\]?={} \\t\\x00-\\x1F\\x7F]',!0,!1,!1))
s($,"MB","GI",()=>A.q("(?:"+$.GB().a+")*",!0,!1,!1))
s($,"LP","Gg",()=>new A.f3(A.mf(null,t.H),null,B.aK,A.c([],t.f7)))
s($,"Mj","CM",()=>A.eR(A.eV(),"Element",t.U))
s($,"Mm","CN",()=>A.eR(A.eV(),"HTMLInputElement",t.U))
s($,"Mn","Gy",()=>A.eR(A.eV(),"HTMLSelectElement",t.U))
s($,"Ml","DW",()=>A.eR(A.eV(),"HTMLDialogElement",t.U))
s($,"Mk","DV",()=>A.eR(A.eV(),"HTMLDetailsElement",t.U))
s($,"Mo","Gz",()=>A.eR(A.eV(),"Text",t.U))
s($,"Mw","DY",()=>new A.m_($.DS()))
s($,"M_","Gi",()=>new A.iF(A.q("/",!0,!1,!1),A.q("[^/]$",!0,!1,!1),A.q("^/",!0,!1,!1)))
s($,"M1","k9",()=>new A.ja(A.q("[/\\\\]",!0,!1,!1),A.q("[^/\\\\]$",!0,!1,!1),A.q("^(\\\\\\\\[^\\\\]+\\\\[^\\\\/]+|[a-zA-Z]:[/\\\\])",!0,!1,!1),A.q("^[/\\\\](?![/\\\\])",!0,!1,!1)))
s($,"M0","hH",()=>new A.j8(A.q("/",!0,!1,!1),A.q("(^[a-zA-Z][-+.a-zA-Z\\d]*://|[^/])$",!0,!1,!1),A.q("[a-zA-Z][-+.a-zA-Z\\d]*://[^/]*",!0,!1,!1),A.q("^/",!0,!1,!1)))
s($,"LZ","DS",()=>A.HO())
s($,"Mc","DT",()=>A.e(["changed_meanwhile",new A.nz(),"held",new A.nA(),"not_writable",new A.nB(),"other_tab",new A.nM(),"has_workbook",new A.nS(),"no_table",new A.nT(),"no_column",new A.nU(),"table_exists",new A.nV(),"table_name",new A.nW(),"not_alike",new A.nX(),"not_utf8",new A.nY(),"by_address",new A.nC(),"regions_change",new A.nD(),"not_fitting",new A.nE(),"header_empty",new A.nF(),"header_twice",new A.nG(),"table_rows",new A.nH(),"tables_overlap",new A.nI(),"lost_state",new A.nJ(),"may_not",new A.nK(),"may_only_read",new A.nL(),"version_name",new A.nN(),"version_exists",new A.nO(),"no_version",new A.nP(),"derive_cells",new A.nQ(),"damaged_step",new A.nR()],t.N,A.as("a(E<a>)")))
s($,"Mp","DX",()=>{var r=t.m
return A.JK(A.eR(A.eV(),"document",r),"createElement","style",r)})})();(function nativeSupport(){!function(){var s=function(a){var m={}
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
hunkHelpers.setOrUpdateInterceptorsByTag({SharedArrayBuffer:A.cY,ArrayBuffer:A.cX,ArrayBufferView:A.fq,DataView:A.ir,Float32Array:A.is,Float64Array:A.it,Int16Array:A.iu,Int32Array:A.iv,Int8Array:A.iw,Uint16Array:A.ix,Uint32Array:A.fr,Uint8ClampedArray:A.fs,CanvasPixelArray:A.fs,Uint8Array:A.cu})
hunkHelpers.setOrUpdateLeafTags({SharedArrayBuffer:true,ArrayBuffer:true,ArrayBufferView:false,DataView:true,Float32Array:true,Float64Array:true,Int16Array:true,Int32Array:true,Int8Array:true,Uint16Array:true,Uint32Array:true,Uint8ClampedArray:true,CanvasPixelArray:true,Uint8Array:false})
A.aV.$nativeSuperclassTag="ArrayBufferView"
A.h8.$nativeSuperclassTag="ArrayBufferView"
A.h9.$nativeSuperclassTag="ArrayBufferView"
A.fp.$nativeSuperclassTag="ArrayBufferView"
A.ha.$nativeSuperclassTag="ArrayBufferView"
A.hb.$nativeSuperclassTag="ArrayBufferView"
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
var s=A.Ls
if(typeof dartMainRunner==="function"){dartMainRunner(s,[])}else{s([])}})})()
//# sourceMappingURL=main.client.dart.js.map
