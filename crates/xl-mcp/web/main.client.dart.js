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
if(a[b]!==s){A.I4(b)}a[b]=r}var q=a[b]
a[c]=function(){return q}
return q}}function makeConstList(a,b){if(b!=null)A.c(a,b)
a.$flags=7
return a}function convertToFastObject(a){function t(){}t.prototype=a
new t()
return a}function convertAllToFastObject(a){for(var s=0;s<a.length;++s){convertToFastObject(a[s])}}var y=0
function instanceTearOffGetter(a,b){var s=null
return a?function(c){if(s===null)s=A.Ak(b)
return new s(c,this)}:function(){if(s===null)s=A.Ak(b)
return new s(this,null)}}function staticTearOffGetter(a){var s=null
return function(){if(s===null)s=A.Ak(a).prototype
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
Ar(a,b,c,d){return{i:a,p:b,e:c,x:d}},
z5(a){var s,r,q,p,o,n="_$dart_js",m=a[v.dispatchPropertyName]
if(m==null)if($.Ap==null){A.HK()
m=a[v.dispatchPropertyName]}if(m!=null){s=m.p
if(!1===s)return m.i
if(!0===s)return a
r=Object.getPrototypeOf(a)
if(s===r)return m.i
if(m.e===r)throw A.f(A.Bs("Return interceptor for "+A.b(s(a,m))))}q=a.constructor
if(q==null)p=null
else{o=$.wd
if(o==null)o=$.wd=A.z4(n)
p=q[o]}if(p!=null)return p
p=A.HQ(a)
if(p!=null)return p
if(typeof a=="function")return B.b9
s=Object.getPrototypeOf(a)
if(s==null)return B.aH
if(s===Object.prototype)return B.aH
if(typeof q=="function"){o=$.wd
if(o==null)o=$.wd=A.z4(n)
Object.defineProperty(q,o,{value:B.af,enumerable:false,writable:true,configurable:true})
return B.af}return B.af},
ms(a,b){if(a<0||a>4294967295)throw A.f(A.ao(a,0,4294967295,"length",null))
return J.B_(new Array(a),b)},
mt(a,b){if(a<0)throw A.f(A.ae("Length must be a non-negative integer: "+a,null))
return A.c(new Array(a),b.i("N<0>"))},
B_(a,b){var s=A.c(a,b.i("N<0>"))
s.$flags=1
return s},
DY(a,b){var s=t.ja
return J.AE(s.a(a),s.a(b))},
B0(a){if(a<256)switch(a){case 9:case 10:case 11:case 12:case 13:case 32:case 133:case 160:return!0
default:return!1}switch(a){case 5760:case 8192:case 8193:case 8194:case 8195:case 8196:case 8197:case 8198:case 8199:case 8200:case 8201:case 8202:case 8232:case 8233:case 8239:case 8287:case 12288:case 65279:return!0
default:return!1}},
B1(a,b){var s,r
for(s=a.length;b<s;){r=a.charCodeAt(b)
if(r!==32&&r!==13&&!J.B0(r))break;++b}return b},
B2(a,b){var s,r,q
for(s=a.length;b>0;b=r){r=b-1
if(!(r<s))return A.e(a,r)
q=a.charCodeAt(r)
if(q!==32&&q!==13&&!J.B0(q))break}return b},
d_(a){if(typeof a=="number"){if(Math.floor(a)==a)return J.f_.prototype
return J.i0.prototype}if(typeof a=="string")return J.ci.prototype
if(a==null)return J.f0.prototype
if(typeof a=="boolean")return J.i_.prototype
if(Array.isArray(a))return J.N.prototype
if(typeof a!="object"){if(typeof a=="function")return J.cj.prototype
if(typeof a=="symbol")return J.e_.prototype
if(typeof a=="bigint")return J.dZ.prototype
return a}if(a instanceof A.E)return a
return J.z5(a)},
a8(a){if(typeof a=="string")return J.ci.prototype
if(a==null)return a
if(Array.isArray(a))return J.N.prototype
if(typeof a!="object"){if(typeof a=="function")return J.cj.prototype
if(typeof a=="symbol")return J.e_.prototype
if(typeof a=="bigint")return J.dZ.prototype
return a}if(a instanceof A.E)return a
return J.z5(a)},
bs(a){if(a==null)return a
if(Array.isArray(a))return J.N.prototype
if(typeof a!="object"){if(typeof a=="function")return J.cj.prototype
if(typeof a=="symbol")return J.e_.prototype
if(typeof a=="bigint")return J.dZ.prototype
return a}if(a instanceof A.E)return a
return J.z5(a)},
HD(a){if(typeof a=="number")return J.dY.prototype
if(typeof a=="string")return J.ci.prototype
if(a==null)return a
if(!(a instanceof A.E))return J.ds.prototype
return a},
ho(a){if(typeof a=="string")return J.ci.prototype
if(a==null)return a
if(!(a instanceof A.E))return J.ds.prototype
return a},
HE(a){if(a==null)return a
if(typeof a!="object"){if(typeof a=="function")return J.cj.prototype
if(typeof a=="symbol")return J.e_.prototype
if(typeof a=="bigint")return J.dZ.prototype
return a}if(a instanceof A.E)return a
return J.z5(a)},
j(a,b){if(a==null)return b==null
if(typeof a!="object")return b!=null&&a===b
return J.d_(a).P(a,b)},
am(a,b){if(typeof b==="number")if(Array.isArray(a)||typeof a=="string"||A.HP(a,a[v.dispatchPropertyName]))if(b>>>0===b&&b<a.length)return a[b]
return J.a8(a).h(a,b)},
aJ(a,b,c){return J.bs(a).j(a,b,c)},
eI(a,b){return J.bs(a).q(a,b)},
jY(a,b){return J.bs(a).v(a,b)},
zA(a,b){return J.ho(a).bb(a,b)},
Dj(a,b,c){return J.ho(a).cZ(a,b,c)},
Dk(a,b,c){return J.HE(a).fO(a,b,c)},
bt(a,b){return J.bs(a).cd(a,b)},
AE(a,b){return J.HD(a).a3(a,b)},
AF(a,b){return J.a8(a).t(a,b)},
hs(a,b){return J.bs(a).Z(a,b)},
jZ(a){return J.bs(a).gA(a)},
aU(a){return J.d_(a).gK(a)},
d2(a){return J.a8(a).gH(a)},
ht(a){return J.a8(a).gV(a)},
a3(a){return J.bs(a).gB(a)},
az(a){return J.a8(a).gk(a)},
zB(a){return J.d_(a).ga6(a)},
k_(a,b){return J.bs(a).C(a,b)},
zC(a,b,c){return J.bs(a).aS(a,b,c)},
AG(a,b,c){return J.ho(a).bx(a,b,c)},
Dl(a,b){return J.a8(a).sk(a,b)},
eJ(a,b){return J.bs(a).au(a,b)},
AH(a,b){return J.bs(a).aJ(a,b)},
Dm(a,b){return J.ho(a).E(a,b)},
Dn(a){return J.bs(a).b3(a)},
bC(a){return J.d_(a).m(a)},
Do(a){return J.ho(a).D(a)},
hY:function hY(){},
i_:function i_(){},
f0:function f0(){},
f1:function f1(){},
cN:function cN(){},
im:function im(){},
ds:function ds(){},
cj:function cj(){},
dZ:function dZ(){},
e_:function e_(){},
N:function N(a){this.$ti=a},
hZ:function hZ(){},
mu:function mu(a){this.$ti=a},
bg:function bg(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
dY:function dY(){},
f_:function f_(){},
i0:function i0(){},
ci:function ci(){}},A={zO:function zO(){},
Es(a){var s,r=a.a
if(!B.a.E(r,"_"))return r
s=B.a.aF(r,"@")
if(s===-1)return r
return B.a.u(r,0,s)},
zE(a,b,c){if(t.U.b(a))return new A.fH(a,b.i("@<0>").F(c).i("fH<1,2>"))
return new A.d3(a,b.i("@<0>").F(c).i("d3<1,2>"))},
B4(a){return new A.cM("Field '"+a+"' has been assigned during initialization.")},
E_(a){return new A.cM("Field '"+a+"' has not been initialized.")},
DZ(a){return new A.cM("Field '"+a+"' has already been initialized.")},
z7(a){var s,r=a^48
if(r<=9)return r
s=a|32
if(97<=s&&s<=102)return s-87
return-1},
cw(a,b){a=a+b&536870911
a=a+((a&524287)<<10)&536870911
return a^a>>>6},
n5(a){a=a+((a&67108863)<<3)&536870911
a^=a>>>11
return a+((a&16383)<<15)&536870911},
b6(a,b,c){return a},
Aq(a){var s,r
for(s=$.br.length,r=0;r<s;++r)if(a===$.br[r])return!0
return!1},
aE(a,b,c,d){A.aL(b,"start")
if(c!=null){A.aL(c,"end")
if(b>c)A.a_(A.ao(b,0,c,"start",null))}return new A.dp(a,b,c,d.i("dp<0>"))},
f9(a,b,c,d){if(t.U.b(a))return new A.d9(a,b,c.i("@<0>").F(d).i("d9<1,2>"))
return new A.bL(a,b,c.i("@<0>").F(d).i("bL<1,2>"))},
zW(a,b,c){var s="takeCount"
A.dM(b,s,t.S)
A.aL(b,s)
if(t.U.b(a))return new A.eU(a,b,c.i("eU<0>"))
return new A.dq(a,b,c.i("dq<0>"))},
Bn(a,b,c){var s="count"
if(t.U.b(a)){A.dM(b,s,t.S)
A.aL(b,s)
return new A.dV(a,b,c.i("dV<0>"))}A.dM(b,s,t.S)
A.aL(b,s)
return new A.cs(a,b,c.i("cs<0>"))},
ba(a,b,c){return new A.dU(a,b,c.i("dU<0>"))},
ag(){return new A.cu("No element")},
DW(){return new A.cu("Too many elements")},
AY(){return new A.cu("Too few elements")},
iz(a,b,c,d,e){if(c-b<=32)A.Em(a,b,c,d,e)
else A.El(a,b,c,d,e)},
Em(a,b,c,d,e){var s,r,q,p,o,n
for(s=b+1,r=J.a8(a);s<=c;++s){q=r.h(a,s)
p=s
for(;;){if(p>b){o=d.$2(r.h(a,p-1),q)
if(typeof o!=="number")return o.aI()
o=o>0}else o=!1
if(!o)break
n=p-1
r.j(a,p,r.h(a,n))
p=n}r.j(a,p,q)}},
El(a3,a4,a5,a6,a7){var s,r,q,p,o,n,m,l,k,j=B.e.ae(a5-a4+1,6),i=a4+j,h=a5-j,g=B.e.ae(a4+a5,2),f=g-j,e=g+j,d=J.a8(a3),c=d.h(a3,i),b=d.h(a3,f),a=d.h(a3,g),a0=d.h(a3,e),a1=d.h(a3,h),a2=a6.$2(c,b)
if(typeof a2!=="number")return a2.aI()
if(a2>0){s=b
b=c
c=s}a2=a6.$2(a0,a1)
if(typeof a2!=="number")return a2.aI()
if(a2>0){s=a1
a1=a0
a0=s}a2=a6.$2(c,a)
if(typeof a2!=="number")return a2.aI()
if(a2>0){s=a
a=c
c=s}a2=a6.$2(b,a)
if(typeof a2!=="number")return a2.aI()
if(a2>0){s=a
a=b
b=s}a2=a6.$2(c,a0)
if(typeof a2!=="number")return a2.aI()
if(a2>0){s=a0
a0=c
c=s}a2=a6.$2(a,a0)
if(typeof a2!=="number")return a2.aI()
if(a2>0){s=a0
a0=a
a=s}a2=a6.$2(b,a1)
if(typeof a2!=="number")return a2.aI()
if(a2>0){s=a1
a1=b
b=s}a2=a6.$2(b,a)
if(typeof a2!=="number")return a2.aI()
if(a2>0){s=a
a=b
b=s}a2=a6.$2(a0,a1)
if(typeof a2!=="number")return a2.aI()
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
A.iz(a3,a4,r-2,a6,a7)
A.iz(a3,q+2,a5,a6,a7)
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
break}}A.iz(a3,r,q,a6,a7)}else A.iz(a3,r,q,a6,a7)},
cU:function cU(){},
eO:function eO(a,b){this.a=a
this.$ti=b},
d3:function d3(a,b){this.a=a
this.$ti=b},
fH:function fH(a,b){this.a=a
this.$ti=b},
fD:function fD(){},
o6:function o6(a,b){this.a=a
this.b=b},
cb:function cb(a,b){this.a=a
this.$ti=b},
d4:function d4(a,b){this.a=a
this.$ti=b},
lJ:function lJ(a,b){this.a=a
this.b=b},
lI:function lI(a){this.a=a},
cM:function cM(a){this.a=a},
bF:function bF(a){this.a=a},
zf:function zf(){},
mX:function mX(){},
M:function M(){},
Q:function Q(){},
dp:function dp(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.$ti=d},
T:function T(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
bL:function bL(a,b,c){this.a=a
this.b=b
this.$ti=c},
d9:function d9(a,b,c){this.a=a
this.b=b
this.$ti=c},
fa:function fa(a,b,c){var _=this
_.a=null
_.b=a
_.c=b
_.$ti=c},
Y:function Y(a,b,c){this.a=a
this.b=b
this.$ti=c},
t:function t(a,b,c){this.a=a
this.b=b
this.$ti=c},
cz:function cz(a,b,c){this.a=a
this.b=b
this.$ti=c},
db:function db(a,b,c){this.a=a
this.b=b
this.$ti=c},
eX:function eX(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
dq:function dq(a,b,c){this.a=a
this.b=b
this.$ti=c},
eU:function eU(a,b,c){this.a=a
this.b=b
this.$ti=c},
dr:function dr(a,b,c){this.a=a
this.b=b
this.$ti=c},
cs:function cs(a,b,c){this.a=a
this.b=b
this.$ti=c},
dV:function dV(a,b,c){this.a=a
this.b=b
this.$ti=c},
fq:function fq(a,b,c){this.a=a
this.b=b
this.$ti=c},
da:function da(a){this.$ti=a},
eV:function eV(a){this.$ti=a},
fy:function fy(a,b){this.a=a
this.$ti=b},
fz:function fz(a,b){this.a=a
this.$ti=b},
di:function di(a,b){this.a=a
this.$ti=b},
fg:function fg(a,b){this.a=a
this.b=null
this.$ti=b},
de:function de(a,b,c){this.a=a
this.b=b
this.$ti=c},
dU:function dU(a,b,c){this.a=a
this.b=b
this.$ti=c},
aa:function aa(a,b,c){var _=this
_.a=a
_.b=b
_.c=-1
_.$ti=c},
ap:function ap(){},
c2:function c2(){},
eg:function eg(){},
cq:function cq(a,b){this.a=a
this.$ti=b},
fu:function fu(a){this.a=a},
hk:function hk(){},
DJ(){throw A.f(A.ai("Cannot modify unmodifiable Map"))},
DK(){throw A.f(A.ai("Cannot modify constant Set"))},
CP(a){var s=A.CO(a)
if(s!=null)return s
return"minified:"+a},
HP(a,b){var s
if(b!=null){s=b.x
if(s!=null)return s}return t.dX.b(a)},
b(a){var s
if(typeof a=="string")return a
if(typeof a=="number"){if(a!==0)return""+a}else if(!0===a)return"true"
else if(!1===a)return"false"
else if(a==null)return"null"
s=J.bC(a)
return s},
e7(a){var s,r=$.Bd
if(r==null)r=$.Bd=Symbol("identityHashCode")
s=a[r]
if(s==null){s=Math.random()*0x3fffffff|0
a[r]=s}return s},
iq(a,b){var s,r=/^\s*[+-]?((0x[a-f0-9]+)|(\d+)|([a-z0-9]+))\s*$/i.exec(a)
if(r==null)return null
if(3>=r.length)return A.e(r,3)
s=r[3]
if(s!=null)return parseInt(a,10)
if(r[2]!=null)return parseInt(a,16)
return null},
fj(a){var s,r
if(!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(a))return null
s=parseFloat(a)
if(isNaN(s)){r=B.a.D(a)
if(r==="NaN"||r==="+NaN"||r==="-NaN")return s
return null}return s},
ip(a){var s,r,q,p
if(a instanceof A.E)return A.b5(A.aI(a),null)
s=J.d_(a)
if(s===B.b8||s===B.ba||t.cx.b(a)){r=B.aj(a)
if(r!=="Object"&&r!=="")return r
q=a.constructor
if(typeof q=="function"){p=q.name
if(typeof p=="string"&&p!=="Object"&&p!=="")return p}}return A.b5(A.aI(a),null)},
Be(a){var s,r,q
if(a==null||typeof a=="number"||A.dH(a))return J.bC(a)
if(typeof a=="string")return JSON.stringify(a)
if(a instanceof A.b_)return a.m(0)
if(a instanceof A.aO)return a.fG(!0)
s=$.De()
for(r=0;r<1;++r){q=s[r].kt(a)
if(q!=null)return q}return"Instance of '"+A.ip(a)+"'"},
E9(){return Date.now()},
Ed(){var s,r
if($.mS!==0)return
$.mS=1000
if(typeof window=="undefined")return
s=window
if(s==null)return
if(!!s.dartUseDateNowForTicks)return
r=s.performance
if(r==null)return
if(typeof r.now!="function")return
$.mS=1e6
$.zU=new A.mR(r)},
E8(){if(!!self.location)return self.location.href
return null},
Bc(a){var s,r,q,p,o=a.length
if(o<=500)return String.fromCharCode.apply(null,a)
for(s="",r=0;r<o;r=q){q=r+500
p=q<o?q:o
s+=String.fromCharCode.apply(null,a.slice(r,p))}return s},
Ef(a){var s,r,q,p=A.c([],t._)
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.p)(a),++r){q=a[r]
if(!A.ey(q))throw A.f(A.eD(q))
if(q<=65535)B.b.q(p,q)
else if(q<=1114111){B.b.q(p,55296+(B.e.c9(q-65536,10)&1023))
B.b.q(p,56320+(q&1023))}else throw A.f(A.eD(q))}return A.Bc(p)},
Ee(a){var s,r,q
for(s=a.length,r=0;r<s;++r){q=a[r]
if(!A.ey(q))throw A.f(A.eD(q))
if(q<0)throw A.f(A.eD(q))
if(q>65535)return A.Ef(a)}return A.Bc(a)},
Eg(a,b,c){var s,r,q,p
if(c<=500&&b===0&&c===a.length)return String.fromCharCode.apply(null,a)
for(s=b,r="";s<c;s=q){q=s+500
p=q<c?q:c
r+=String.fromCharCode.apply(null,a.subarray(s,p))}return r},
ah(a){var s
if(0<=a){if(a<=65535)return String.fromCharCode(a)
if(a<=1114111){s=a-65536
return String.fromCharCode((B.e.c9(s,10)|55296)>>>0,s&1023|56320)}}throw A.f(A.ao(a,0,1114111,null,null))},
Bg(a,b,c,d,e,f,g,h,i){var s,r,q,p=b-1
if(0<=a&&a<100){a+=400
p-=4800}s=B.e.ak(h,1000)
g+=B.e.ae(h-s,1000)
r=i?Date.UTC(a,p,c,d,e,f,g):new Date(a,p,c,d,e,f,g).valueOf()
q=!0
if(!isNaN(r))if(!(r<-864e13))if(!(r>864e13))q=r===864e13&&s!==0
if(q)return null
return r},
bm(a){if(a.date===void 0)a.date=new Date(a.a)
return a.date},
bw(a){return a.c?A.bm(a).getUTCFullYear()+0:A.bm(a).getFullYear()+0},
cn(a){return a.c?A.bm(a).getUTCMonth()+1:A.bm(a).getMonth()+1},
fi(a){return a.c?A.bm(a).getUTCDate()+0:A.bm(a).getDate()+0},
zS(a){return a.c?A.bm(a).getUTCHours()+0:A.bm(a).getHours()+0},
zT(a){return a.c?A.bm(a).getUTCMinutes()+0:A.bm(a).getMinutes()+0},
Ec(a){return a.c?A.bm(a).getUTCSeconds()+0:A.bm(a).getSeconds()+0},
Eb(a){return a.c?A.bm(a).getUTCMilliseconds()+0:A.bm(a).getMilliseconds()+0},
Ea(a){var s=a.$thrownJsError
if(s==null)return null
return A.aX(s)},
Bf(a,b){var s
if(a.$thrownJsError==null){s=new Error()
A.aw(a,s)
a.$thrownJsError=s
s.stack=b.m(0)}},
jN(a){throw A.f(A.eD(a))},
e(a,b){if(a==null)J.az(a)
throw A.f(A.hn(a,b))},
hn(a,b){var s,r="index"
if(!A.ey(b))return new A.bD(!0,b,r,null)
s=A.I(J.az(a))
if(b<0||b>=s)return A.mo(b,s,a,r)
return A.mT(b,r)},
Hu(a,b,c){if(a<0||a>c)return A.ao(a,0,c,"start",null)
if(b!=null)if(b<a||b>c)return A.ao(b,a,c,"end",null)
return new A.bD(!0,b,"end",null)},
eD(a){return new A.bD(!0,a,null,null)},
Hg(a){return a},
f(a){return A.aw(a,new Error())},
aw(a,b){var s
if(a==null)a=new A.cx()
b.dartException=a
s=A.I6
if("defineProperty" in Object){Object.defineProperty(b,"message",{get:s})
b.name=""}else b.toString=s
return b},
I6(){return J.bC(this.dartException)},
a_(a,b){throw A.aw(a,b==null?new Error():b)},
ay(a,b,c){var s
if(b==null)b=0
if(c==null)c=0
s=Error()
A.a_(A.Gh(a,b,c),s)},
Gh(a,b,c){var s,r,q,p,o,n,m,l,k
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
return new A.fw("'"+s+"': Cannot "+o+" "+l+k+n)},
p(a){throw A.f(A.ar(a))},
cy(a){var s,r,q,p,o,n
a=A.At(a.replace(String({}),"$receiver$"))
s=a.match(/\\\$[a-zA-Z]+\\\$/g)
if(s==null)s=A.c([],t.s)
r=s.indexOf("\\$arguments\\$")
q=s.indexOf("\\$argumentsExpr\\$")
p=s.indexOf("\\$expr\\$")
o=s.indexOf("\\$method\\$")
n=s.indexOf("\\$receiver\\$")
return new A.n6(a.replace(new RegExp("\\\\\\$arguments\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$argumentsExpr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$expr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$method\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$receiver\\\\\\$","g"),"((?:x|[^x])*)"),r,q,p,o,n)},
n7(a){return function($expr$){var $argumentsExpr$="$arguments$"
try{$expr$.$method$($argumentsExpr$)}catch(s){return s.message}}(a)},
Br(a){return function($expr$){try{$expr$.$method$}catch(s){return s.message}}(a)},
zP(a,b){var s=b==null,r=s?null:b.method
return new A.i1(a,r,s?null:b.receiver)},
ad(a){var s
if(a==null)return new A.ii(a)
if(a instanceof A.eW){s=a.a
return A.d1(a,s==null?A.b3(s):s)}if(typeof a!=="object")return a
if("dartException" in a)return A.d1(a,a.dartException)
return A.H6(a)},
d1(a,b){if(t.fz.b(b))if(b.$thrownJsError==null)b.$thrownJsError=a
return b},
H6(a){var s,r,q,p,o,n,m,l,k,j,i,h,g
if(!("message" in a))return a
s=a.message
if("number" in a&&typeof a.number=="number"){r=a.number
q=r&65535
if((B.e.c9(r,16)&8191)===10)switch(q){case 438:return A.d1(a,A.zP(A.b(s)+" (Error "+q+")",null))
case 445:case 5007:A.b(s)
return A.d1(a,new A.fh())}}if(a instanceof TypeError){p=$.CU()
o=$.CV()
n=$.CW()
m=$.CX()
l=$.D_()
k=$.D0()
j=$.CZ()
$.CY()
i=$.D2()
h=$.D1()
g=p.aT(s)
if(g!=null)return A.d1(a,A.zP(A.l(s),g))
else{g=o.aT(s)
if(g!=null){g.method="call"
return A.d1(a,A.zP(A.l(s),g))}else if(n.aT(s)!=null||m.aT(s)!=null||l.aT(s)!=null||k.aT(s)!=null||j.aT(s)!=null||m.aT(s)!=null||i.aT(s)!=null||h.aT(s)!=null){A.l(s)
return A.d1(a,new A.fh())}}return A.d1(a,new A.iO(typeof s=="string"?s:""))}if(a instanceof RangeError){if(typeof s=="string"&&s.indexOf("call stack")!==-1)return new A.fr()
s=function(b){try{return String(b)}catch(f){}return null}(a)
return A.d1(a,new A.bD(!1,null,null,typeof s=="string"?s.replace(/^RangeError:\s*/,""):s))}if(typeof InternalError=="function"&&a instanceof InternalError)if(typeof s=="string"&&s==="too much recursion")return new A.fr()
return a},
aX(a){var s
if(a instanceof A.eW)return a.b
if(a==null)return new A.h5(a)
s=a.$cachedTrace
if(s!=null)return s
s=new A.h5(a)
if(typeof a==="object")a.$cachedTrace=s
return s},
eF(a){if(a==null)return J.aU(a)
if(typeof a=="object")return A.e7(a)
return J.aU(a)},
Hm(a){if(typeof a=="number")return B.f.gK(a)
if(a instanceof A.ha)return A.e7(a)
if(a instanceof A.aO)return a.gK(a)
if(a instanceof A.fu)return a.gK(0)
return A.eF(a)},
Cy(a,b){var s,r,q,p=a.length
for(s=0;s<p;s=q){r=s+1
q=r+1
b.j(0,a[s],a[r])}return b},
Hz(a,b){var s,r=a.length
for(s=0;s<r;++s)b.q(0,a[s])
return b},
Gw(a,b,c,d,e,f){t.c.a(a)
switch(A.I(b)){case 0:return a.$0()
case 1:return a.$1(c)
case 2:return a.$2(c,d)
case 3:return a.$3(c,d,e)
case 4:return a.$4(c,d,e,f)}throw A.f(new A.jf("Unsupported number of arguments for wrapped closure"))},
dI(a,b){var s=a.$identity
if(!!s)return s
s=A.Hn(a,b)
a.$identity=s
return s},
Hn(a,b){var s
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
return function(c,d,e){return function(f,g,h,i){return e(c,d,f,g,h,i)}}(a,b,A.Gw)},
DI(a2){var s,r,q,p,o,n,m,l,k,j,i=a2.co,h=a2.iS,g=a2.iI,f=a2.nDA,e=a2.aI,d=a2.fs,c=a2.cs,b=d[0],a=c[0],a0=i[b],a1=a2.fT
a1.toString
s=h?Object.create(new A.iG().constructor.prototype):Object.create(new A.dQ(null,null).constructor.prototype)
s.$initialize=s.constructor
r=h?function static_tear_off(){this.$initialize()}:function tear_off(a3,a4){this.$initialize(a3,a4)}
s.constructor=r
r.prototype=s
s.$_name=b
s.$_target=a0
q=!h
if(q)p=A.AR(b,a0,g,f)
else{s.$static_name=b
p=a0}s.$S=A.DE(a1,h,g)
s[a]=p
for(o=p,n=1;n<d.length;++n){m=d[n]
if(typeof m=="string"){l=i[m]
k=m
m=l}else k=""
j=c[n]
if(j!=null){if(q)m=A.AR(k,m,g,f)
s[j]=m}if(n===e)o=m}s.$C=o
s.$R=a2.rC
s.$D=a2.dV
return r},
DE(a,b,c){if(typeof a=="number")return a
if(typeof a=="string"){if(b)throw A.f("Cannot compute signature for static tearoff.")
return function(d,e){return function(){return e(this,d)}}(a,A.DA)}throw A.f("Error in functionType of tearoff")},
DF(a,b,c,d){var s=A.AP
switch(b?-1:a){case 0:return function(e,f){return function(){return f(this)[e]()}}(c,s)
case 1:return function(e,f){return function(g){return f(this)[e](g)}}(c,s)
case 2:return function(e,f){return function(g,h){return f(this)[e](g,h)}}(c,s)
case 3:return function(e,f){return function(g,h,i){return f(this)[e](g,h,i)}}(c,s)
case 4:return function(e,f){return function(g,h,i,j){return f(this)[e](g,h,i,j)}}(c,s)
case 5:return function(e,f){return function(g,h,i,j,k){return f(this)[e](g,h,i,j,k)}}(c,s)
default:return function(e,f){return function(){return e.apply(f(this),arguments)}}(d,s)}},
AR(a,b,c,d){if(c)return A.DH(a,b,d)
return A.DF(b.length,d,a,b)},
DG(a,b,c,d){var s=A.AP,r=A.DB
switch(b?-1:a){case 0:throw A.f(new A.iw("Intercepted function with no arguments."))
case 1:return function(e,f,g){return function(){return f(this)[e](g(this))}}(c,r,s)
case 2:return function(e,f,g){return function(h){return f(this)[e](g(this),h)}}(c,r,s)
case 3:return function(e,f,g){return function(h,i){return f(this)[e](g(this),h,i)}}(c,r,s)
case 4:return function(e,f,g){return function(h,i,j){return f(this)[e](g(this),h,i,j)}}(c,r,s)
case 5:return function(e,f,g){return function(h,i,j,k){return f(this)[e](g(this),h,i,j,k)}}(c,r,s)
case 6:return function(e,f,g){return function(h,i,j,k,l){return f(this)[e](g(this),h,i,j,k,l)}}(c,r,s)
default:return function(e,f,g){return function(){var q=[g(this)]
Array.prototype.push.apply(q,arguments)
return e.apply(f(this),q)}}(d,r,s)}},
DH(a,b,c){var s,r
if($.AN==null)$.AN=A.AM("interceptor")
if($.AO==null)$.AO=A.AM("receiver")
s=b.length
r=A.DG(s,c,a,b)
return r},
Ak(a){return A.DI(a)},
DA(a,b){return A.hf(v.typeUniverse,A.aI(a.a),b)},
AP(a){return a.a},
DB(a){return a.b},
AM(a){var s,r,q,p=new A.dQ("receiver","interceptor"),o=Object.getOwnPropertyNames(p)
o.$flags=1
s=o
for(o=s.length,r=0;r<o;++r){q=s[r]
if(p[q]===a)return q}throw A.f(A.ae("Field name "+a+" not found.",null))},
z4(a){return v.getIsolateTag(a)},
jT(){return v.G},
IQ(a,b,c){Object.defineProperty(a,b,{value:c,enumerable:false,writable:true,configurable:true})},
HQ(a){var s,r,q,p,o,n=A.l($.CA.$1(a)),m=$.yL[n]
if(m!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}s=$.zb[n]
if(s!=null)return s
r=v.interceptorsByTag[n]
if(r==null){q=A.a4($.Cq.$2(a,n))
if(q!=null){m=$.yL[q]
if(m!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}s=$.zb[q]
if(s!=null)return s
r=v.interceptorsByTag[q]
n=q}}if(r==null)return null
s=r.prototype
p=n[0]
if(p==="!"){m=A.ze(s)
$.yL[n]=m
Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}if(p==="~"){$.zb[n]=s
return s}if(p==="-"){o=A.ze(s)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:o,enumerable:false,writable:true,configurable:true})
return o.i}if(p==="+")return A.CH(a,s)
if(p==="*")throw A.f(A.Bs(n))
if(v.leafTags[n]===true){o=A.ze(s)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:o,enumerable:false,writable:true,configurable:true})
return o.i}else return A.CH(a,s)},
CH(a,b){var s=Object.getPrototypeOf(a)
Object.defineProperty(s,v.dispatchPropertyName,{value:J.Ar(b,s,null,null),enumerable:false,writable:true,configurable:true})
return b},
ze(a){return J.Ar(a,!1,null,!!a.$ibi)},
HS(a,b,c){var s=b.prototype
if(v.leafTags[a]===true)return A.ze(s)
else return J.Ar(s,c,null,null)},
HK(){if(!0===$.Ap)return
$.Ap=!0
A.HL()},
HL(){var s,r,q,p,o,n,m,l
$.yL=Object.create(null)
$.zb=Object.create(null)
A.HJ()
s=v.interceptorsByTag
r=Object.getOwnPropertyNames(s)
if(typeof window!="undefined"){window
q=function(){}
for(p=0;p<r.length;++p){o=r[p]
n=$.CI.$1(o)
if(n!=null){m=A.HS(o,s[o],n)
if(m!=null){Object.defineProperty(n,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
q.prototype=n}}}}for(p=0;p<r.length;++p){o=r[p]
if(/^[A-Za-z_]/.test(o)){l=s[o]
s["!"+o]=l
s["~"+o]=l
s["-"+o]=l
s["+"+o]=l
s["*"+o]=l}}},
HJ(){var s,r,q,p,o,n,m=B.aW()
m=A.eC(B.aX,A.eC(B.aY,A.eC(B.ak,A.eC(B.ak,A.eC(B.aZ,A.eC(B.b_,A.eC(B.b0(B.aj),m)))))))
if(typeof dartNativeDispatchHooksTransformer!="undefined"){s=dartNativeDispatchHooksTransformer
if(typeof s=="function")s=[s]
if(Array.isArray(s))for(r=0;r<s.length;++r){q=s[r]
if(typeof q=="function")m=q(m)||m}}p=m.getTag
o=m.getUnknownTag
n=m.prototypeForTag
$.CA=new A.z8(p)
$.Cq=new A.z9(o)
$.CI=new A.za(n)},
eC(a,b){return a(b)||b},
FE(a,b){var s,r
for(s=0;s<a.length;++s){r=a[s]
if(!(s<b.length))return A.e(b,s)
if(!J.j(r,b[s]))return!1}return!0},
Ht(a,b){var s=b.length,r=v.rttc[""+s+";"+a]
if(r==null)return null
if(s===0)return r
if(s===r.length)return r.apply(null,b)
return r(b)},
zN(a,b,c,d,e,f){var s=b?"m":"",r=c?"":"i",q=d?"u":"",p=e?"s":"",o=function(g,h){try{return new RegExp(g,h)}catch(n){return n}}(a,s+r+q+p+f)
if(o instanceof RegExp)return o
throw A.f(A.aA("Illegal RegExp pattern ("+String(o)+")",a,null))},
I0(a,b,c){var s
if(typeof b=="string")return a.indexOf(b,c)>=0
else if(b instanceof A.bY){s=B.a.L(a,c)
return b.b.test(s)}else return!J.zA(b,B.a.L(a,c)).gH(0)},
Am(a){if(a.indexOf("$",0)>=0)return a.replace(/\$/g,"$$$$")
return a},
I3(a,b,c,d){var s=b.dT(a,d)
if(s==null)return a
return A.Aw(a,s.b.index,s.gG(),c)},
At(a){if(/[[\]{}()*+?.\\^$|]/.test(a))return a.replace(/[[\]{}()*+?.\\^$|]/g,"\\$&")
return a},
a9(a,b,c){var s
if(typeof b=="string")return A.I2(a,b,c)
if(b instanceof A.bY){s=b.gfg()
s.lastIndex=0
return a.replace(s,A.Am(c))}return A.I1(a,b,c)},
I1(a,b,c){var s,r,q,p
for(s=J.zA(b,a),s=s.gB(s),r=0,q="";s.l();){p=s.gp()
q=q+a.substring(r,p.gI())+c
r=p.gG()}s=q+a.substring(r)
return s.charCodeAt(0)==0?s:s},
I2(a,b,c){var s,r,q
if(b===""){if(a==="")return c
s=a.length
for(r=c,q=0;q<s;++q)r=r+a[q]+c
return r.charCodeAt(0)==0?r:r}if(a.indexOf(b,0)<0)return a
if(a.length<500||c.indexOf("$",0)>=0)return a.split(b).join(c)
return a.replace(new RegExp(A.At(b),"g"),A.Am(c))},
GL(a){var s=a.h(0,0)
s.toString
return s},
Cn(a){return a},
Av(a,b,c,d){var s,r,q,p,o,n,m
if(c==null)c=A.GK()
for(s=b.bb(0,a),s=new A.eh(s.a,s.b,s.c),r=t.lu,q=0,p="";s.l();){o=s.d
if(o==null)o=r.a(o)
n=o.b
m=n.index
p=p+A.b(A.Cn(B.a.u(a,q,m)))+A.b(c.$1(o))
q=m+n[0].length}s=p+A.b(A.Cn(B.a.L(a,q)))
return s.charCodeAt(0)==0?s:s},
jU(a,b,c,d){var s,r,q,p
if(typeof b=="string"){s=a.indexOf(b,d)
if(s<0)return a
return A.Aw(a,s,s+b.length,c)}if(b instanceof A.bY)return d===0?a.replace(b.b,A.Am(c)):A.I3(a,b,c,d)
r=J.Dj(b,a,d)
q=r.gB(r)
if(!q.l())return a
p=q.gp()
return B.a.bk(a,p.gI(),p.gG(),c)},
Aw(a,b,c,d){return a.substring(0,b)+d+a.substring(c)},
x:function x(a,b){this.a=a
this.b=b},
at:function at(a,b,c){this.a=a
this.b=b
this.c=c},
es:function es(a,b,c){this.a=a
this.b=b
this.c=c},
et:function et(a,b,c){this.a=a
this.b=b
this.c=c},
c7:function c7(a){this.a=a},
eu:function eu(a){this.a=a},
c8:function c8(a){this.a=a},
cX:function cX(a){this.a=a},
h1:function h1(a){this.a=a},
dT:function dT(){},
a7:function a7(a,b,c){this.a=a
this.b=b
this.$ti=c},
fQ:function fQ(a,b){this.a=a
this.$ti=b},
dB:function dB(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
ce:function ce(a,b){this.a=a
this.$ti=b},
eS:function eS(){},
eT:function eT(a,b,c){this.a=a
this.b=b
this.$ti=c},
hX:function hX(){},
ch:function ch(a,b){this.a=a
this.$ti=b},
mR:function mR(a){this.a=a},
fn:function fn(){},
n6:function n6(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
fh:function fh(){},
i1:function i1(a,b,c){this.a=a
this.b=b
this.c=c},
iO:function iO(a){this.a=a},
ii:function ii(a){this.a=a},
eW:function eW(a,b){this.a=a
this.b=b},
h5:function h5(a){this.a=a
this.b=null},
b_:function b_(){},
hH:function hH(){},
hI:function hI(){},
iL:function iL(){},
iG:function iG(){},
dQ:function dQ(a,b){this.a=a
this.b=b},
iw:function iw(a){this.a=a},
bb:function bb(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
mv:function mv(a){this.a=a},
mA:function mA(a,b){var _=this
_.a=a
_.b=b
_.d=_.c=null},
b1:function b1(a,b){this.a=a
this.$ti=b},
f7:function f7(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
df:function df(a,b){this.a=a
this.$ti=b},
bJ:function bJ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
aC:function aC(a,b){this.a=a
this.$ti=b},
f6:function f6(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
f3:function f3(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
f2:function f2(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
z8:function z8(a){this.a=a},
z9:function z9(a){this.a=a},
za:function za(a){this.a=a},
aO:function aO(){},
er:function er(){},
cW:function cW(){},
c6:function c6(){},
bY:function bY(a,b){var _=this
_.a=a
_.b=b
_.e=_.d=_.c=null},
eq:function eq(a){this.b=a},
iV:function iV(a,b,c){this.a=a
this.b=b
this.c=c},
eh:function eh(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=null},
ed:function ed(a,b){this.a=a
this.c=b},
jx:function jx(a,b,c){this.a=a
this.b=b
this.c=c},
jy:function jy(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=null},
I4(a){throw A.aw(A.B4(a),new Error())},
bW(){throw A.aw(A.E_(""),new Error())},
hp(){throw A.aw(A.DZ(""),new Error())},
CM(){throw A.aw(A.B4(""),new Error())},
zZ(){var s=new A.o7()
return s.b=s},
o7:function o7(){this.b=null},
xT(a){var s,r,q
if(t.iy.b(a))return a
s=J.a8(a)
r=A.bc(s.gk(a),null,!1,t.z)
for(q=0;q<s.gk(a);++q)B.b.j(r,q,s.h(a,q))
return r},
E5(a){return new Int8Array(a)},
E6(a){return new Uint8Array(a)},
zR(a,b,c){var s=new Uint8Array(a,b)
return s},
cG(a,b,c){if(a>>>0!==a||a>=c)throw A.f(A.hn(b,a))},
C7(a,b,c){var s
if(!(a>>>0!==a))if(b==null)s=a>c
else s=b>>>0!==b||a>b||b>c
else s=!0
if(s)throw A.f(A.Hu(a,b,c))
if(b==null)return c
return b},
cP:function cP(){},
cO:function cO(){},
fd:function fd(){},
jD:function jD(a){this.a=a},
i8:function i8(){},
aR:function aR(){},
fc:function fc(){},
bl:function bl(){},
i9:function i9(){},
ia:function ia(){},
ib:function ib(){},
ic:function ic(){},
id:function id(){},
ie:function ie(){},
fe:function fe(){},
ff:function ff(){},
cl:function cl(){},
fW:function fW(){},
fX:function fX(){},
fY:function fY(){},
fZ:function fZ(){},
zV(a,b){var s=b.c
return s==null?b.c=A.hd(a,"af",[b.x]):s},
Bm(a){var s=a.w
if(s===6||s===7)return A.Bm(a.x)
return s===11||s===12},
Ek(a){return a.as},
jQ(a,b){var s,r=b.length
for(s=0;s<r;++s)if(!a[s].b(b[s]))return!1
return!0},
av(a){return A.xw(v.typeUniverse,a,!1)},
HN(a,b){var s,r,q,p,o
if(a==null)return null
s=b.y
r=a.Q
if(r==null)r=a.Q=new Map()
q=b.as
p=r.get(q)
if(p!=null)return p
o=A.cZ(v.typeUniverse,a.x,s,0)
r.set(q,o)
return o},
cZ(a1,a2,a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=a2.w
switch(a0){case 5:case 1:case 2:case 3:case 4:return a2
case 6:s=a2.x
r=A.cZ(a1,s,a3,a4)
if(r===s)return a2
return A.BP(a1,r,!0)
case 7:s=a2.x
r=A.cZ(a1,s,a3,a4)
if(r===s)return a2
return A.BO(a1,r,!0)
case 8:q=a2.y
p=A.eB(a1,q,a3,a4)
if(p===q)return a2
return A.hd(a1,a2.x,p)
case 9:o=a2.x
n=A.cZ(a1,o,a3,a4)
m=a2.y
l=A.eB(a1,m,a3,a4)
if(n===o&&l===m)return a2
return A.A6(a1,n,l)
case 10:k=a2.x
j=a2.y
i=A.eB(a1,j,a3,a4)
if(i===j)return a2
return A.BQ(a1,k,i)
case 11:h=a2.x
g=A.cZ(a1,h,a3,a4)
f=a2.y
e=A.H3(a1,f,a3,a4)
if(g===h&&e===f)return a2
return A.BN(a1,g,e)
case 12:d=a2.y
a4+=d.length
c=A.eB(a1,d,a3,a4)
o=a2.x
n=A.cZ(a1,o,a3,a4)
if(c===d&&n===o)return a2
return A.A7(a1,n,c,!0)
case 13:b=a2.x
if(b<a4)return a2
a=a3[b-a4]
if(a==null)return a2
return a
default:throw A.f(A.hA("Attempted to substitute unexpected RTI kind "+a0))}},
eB(a,b,c,d){var s,r,q,p,o=b.length,n=A.xC(o)
for(s=!1,r=0;r<o;++r){q=b[r]
p=A.cZ(a,q,c,d)
if(p!==q)s=!0
n[r]=p}return s?n:b},
H4(a,b,c,d){var s,r,q,p,o,n,m=b.length,l=A.xC(m)
for(s=!1,r=0;r<m;r+=3){q=b[r]
p=b[r+1]
o=b[r+2]
n=A.cZ(a,o,c,d)
if(n!==o)s=!0
l.splice(r,3,q,p,n)}return s?l:b},
H3(a,b,c,d){var s,r=b.a,q=A.eB(a,r,c,d),p=b.b,o=A.eB(a,p,c,d),n=b.c,m=A.H4(a,n,c,d)
if(q===r&&o===p&&m===n)return b
s=new A.jl()
s.a=q
s.b=o
s.c=m
return s},
c(a,b){a[v.arrayRti]=b
return a},
jJ(a){var s=a.$S
if(s!=null){if(typeof s=="number")return A.HF(s)
return a.$S()}return null},
HM(a,b){var s
if(A.Bm(b))if(a instanceof A.b_){s=A.jJ(a)
if(s!=null)return s}return A.aI(a)},
aI(a){if(a instanceof A.E)return A.r(a)
if(Array.isArray(a))return A.F(a)
return A.Ae(J.d_(a))},
F(a){var s=a[v.arrayRti],r=t.dG
if(s==null)return r
if(s.constructor!==r.constructor)return r
return s},
r(a){var s=a.$ti
return s!=null?s:A.Ae(a)},
Ae(a){var s=a.constructor,r=s.$ccache
if(r!=null)return r
return A.Gt(a,s)},
Gt(a,b){var s=a instanceof A.b_?Object.getPrototypeOf(Object.getPrototypeOf(a)).constructor:b,r=A.FQ(v.typeUniverse,s.name)
b.$ccache=r
return r},
HF(a){var s,r=v.types,q=r[a]
if(typeof q=="string"){s=A.xw(v.typeUniverse,q,!1)
r[a]=s
return s}return q},
bB(a){return A.b7(A.r(a))},
Ao(a){var s=A.jJ(a)
return A.b7(s==null?A.aI(a):s)},
Aj(a){var s
if(a instanceof A.aO)return a.fb()
s=a instanceof A.b_?A.jJ(a):null
if(s!=null)return s
if(t.aJ.b(a))return J.zB(a).a
if(Array.isArray(a))return A.F(a)
return A.aI(a)},
b7(a){var s=a.r
return s==null?a.r=new A.ha(a):s},
Hx(a,b){var s,r,q=b,p=q.length
if(p===0)return t.aK
if(0>=p)return A.e(q,0)
s=A.hf(v.typeUniverse,A.Aj(q[0]),"@<0>")
for(r=1;r<p;++r){if(!(r<q.length))return A.e(q,r)
s=A.BS(v.typeUniverse,s,A.Aj(q[r]))}return A.hf(v.typeUniverse,s,a)},
be(a){return A.b7(A.xw(v.typeUniverse,a,!1))},
Gs(a){var s=this
s.b=A.H1(s)
return s.b(a)},
H1(a){var s,r,q,p,o
if(a===t.K)return A.GC
if(A.dK(a))return A.GG
s=a.w
if(s===6)return A.Go
if(s===1)return A.Ce
if(s===7)return A.Gx
r=A.H0(a)
if(r!=null)return r
if(s===8){q=a.x
if(a.y.every(A.dK)){a.f="$i"+q
if(q==="y")return A.GA
if(a===t.m)return A.Gz
return A.GF}}else if(s===10){p=A.Ht(a.x,a.y)
o=p==null?A.Ce:p
return o==null?A.b3(o):o}return A.Gm},
H0(a){if(a.w===8){if(a===t.S)return A.ey
if(a===t.d||a===t.n)return A.GB
if(a===t.N)return A.GE
if(a===t.y)return A.dH}return null},
Gr(a){var s=this,r=A.Gl
if(A.dK(s))r=A.G4
else if(s===t.K)r=A.b3
else if(A.eE(s)){r=A.Gn
if(s===t.aV)r=A.dG
else if(s===t.x)r=A.a4
else if(s===t.o9)r=A.C6
else if(s===t.ae)r=A.aP
else if(s===t.jX)r=A.G3
else if(s===t.mU)r=A.L}else if(s===t.S)r=A.I
else if(s===t.N)r=A.l
else if(s===t.y)r=A.ab
else if(s===t.n)r=A.bq
else if(s===t.d)r=A.aT
else if(s===t.m)r=A.i
s.a=r
return s.a(a)},
Gm(a){var s=this
if(a==null)return A.eE(s)
return A.CC(v.typeUniverse,A.HM(a,s),s)},
Go(a){if(a==null)return!0
return this.x.b(a)},
GF(a){var s,r=this
if(a==null)return A.eE(r)
s=r.f
if(a instanceof A.E)return!!a[s]
return!!J.d_(a)[s]},
GA(a){var s,r=this
if(a==null)return A.eE(r)
if(typeof a!="object")return!1
if(Array.isArray(a))return!0
s=r.f
if(a instanceof A.E)return!!a[s]
return!!J.d_(a)[s]},
Gz(a){var s=this
if(a==null)return!1
if(typeof a=="object"){if(a instanceof A.E)return!!a[s.f]
return!0}if(typeof a=="function")return!0
return!1},
Cd(a){if(typeof a=="object"){if(a instanceof A.E)return t.m.b(a)
return!0}if(typeof a=="function")return!0
return!1},
Gl(a){var s=this
if(a==null){if(A.eE(s))return a}else if(s.b(a))return a
throw A.aw(A.C9(a,s),new Error())},
Gn(a){var s=this
if(a==null||s.b(a))return a
throw A.aw(A.C9(a,s),new Error())},
C9(a,b){return new A.ew("TypeError: "+A.BB(a,A.b5(b,null)))},
Ct(a,b,c,d){if(A.CC(v.typeUniverse,a,b))return a
throw A.aw(A.FI("The type argument '"+A.b5(a,null)+"' is not a subtype of the type variable bound '"+A.b5(b,null)+"' of type variable '"+c+"' in '"+d+"'."),new Error())},
BB(a,b){return A.hR(a)+": type '"+A.b5(A.Aj(a),null)+"' is not a subtype of type '"+b+"'"},
FI(a){return new A.ew("TypeError: "+a)},
bz(a,b){return new A.ew("TypeError: "+A.BB(a,b))},
Gx(a){var s=this
return s.x.b(a)||A.zV(v.typeUniverse,s).b(a)},
GC(a){return a!=null},
b3(a){if(a!=null)return a
throw A.aw(A.bz(a,"Object"),new Error())},
GG(a){return!0},
G4(a){return a},
Ce(a){return!1},
dH(a){return!0===a||!1===a},
ab(a){if(!0===a)return!0
if(!1===a)return!1
throw A.aw(A.bz(a,"bool"),new Error())},
C6(a){if(!0===a)return!0
if(!1===a)return!1
if(a==null)return a
throw A.aw(A.bz(a,"bool?"),new Error())},
aT(a){if(typeof a=="number")return a
throw A.aw(A.bz(a,"double"),new Error())},
G3(a){if(typeof a=="number")return a
if(a==null)return a
throw A.aw(A.bz(a,"double?"),new Error())},
ey(a){return typeof a=="number"&&Math.floor(a)===a},
I(a){if(typeof a=="number"&&Math.floor(a)===a)return a
throw A.aw(A.bz(a,"int"),new Error())},
dG(a){if(typeof a=="number"&&Math.floor(a)===a)return a
if(a==null)return a
throw A.aw(A.bz(a,"int?"),new Error())},
GB(a){return typeof a=="number"},
bq(a){if(typeof a=="number")return a
throw A.aw(A.bz(a,"num"),new Error())},
aP(a){if(typeof a=="number")return a
if(a==null)return a
throw A.aw(A.bz(a,"num?"),new Error())},
GE(a){return typeof a=="string"},
l(a){if(typeof a=="string")return a
throw A.aw(A.bz(a,"String"),new Error())},
a4(a){if(typeof a=="string")return a
if(a==null)return a
throw A.aw(A.bz(a,"String?"),new Error())},
i(a){if(A.Cd(a))return a
throw A.aw(A.bz(a,"JSObject"),new Error())},
L(a){if(a==null)return a
if(A.Cd(a))return a
throw A.aw(A.bz(a,"JSObject?"),new Error())},
Cj(a,b){var s,r,q
for(s="",r="",q=0;q<a.length;++q,r=", ")s+=r+A.b5(a[q],b)
return s},
GV(a,b){var s,r,q,p,o,n,m=a.x,l=a.y
if(""===m)return"("+A.Cj(l,b)+")"
s=l.length
r=m.split(",")
q=r.length-s
for(p="(",o="",n=0;n<s;++n,o=", "){p+=o
if(q===0)p+="{"
p+=A.b5(l[n],b)
if(q>=0)p+=" "+r[q];++q}return p+"})"},
Ca(a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=", ",a2=null
if(a5!=null){s=a5.length
if(a4==null)a4=A.c([],t.s)
else a2=a4.length
r=a4.length
for(q=s;q>0;--q)B.b.q(a4,"T"+(r+q))
for(p=t.X,o="<",n="",q=0;q<s;++q,n=a1){m=a4.length
l=m-1-q
if(!(l>=0))return A.e(a4,l)
o=o+n+a4[l]
k=a5[q]
j=k.w
if(!(j===2||j===3||j===4||j===5||k===p))o+=" extends "+A.b5(k,a4)}o+=">"}else o=""
p=a3.x
i=a3.y
h=i.a
g=h.length
f=i.b
e=f.length
d=i.c
c=d.length
b=A.b5(p,a4)
for(a="",a0="",q=0;q<g;++q,a0=a1)a+=a0+A.b5(h[q],a4)
if(e>0){a+=a0+"["
for(a0="",q=0;q<e;++q,a0=a1)a+=a0+A.b5(f[q],a4)
a+="]"}if(c>0){a+=a0+"{"
for(a0="",q=0;q<c;q+=3,a0=a1){a+=a0
if(d[q+1])a+="required "
a+=A.b5(d[q+2],a4)+" "+d[q]}a+="}"}if(a2!=null){a4.toString
a4.length=a2}return o+"("+a+") => "+b},
b5(a,b){var s,r,q,p,o,n,m,l=a.w
if(l===5)return"erased"
if(l===2)return"dynamic"
if(l===3)return"void"
if(l===1)return"Never"
if(l===4)return"any"
if(l===6){s=a.x
r=A.b5(s,b)
q=s.w
return(q===11||q===12?"("+r+")":r)+"?"}if(l===7)return"FutureOr<"+A.b5(a.x,b)+">"
if(l===8){p=A.H5(a.x)
o=a.y
return o.length>0?p+("<"+A.Cj(o,b)+">"):p}if(l===10)return A.GV(a,b)
if(l===11)return A.Ca(a,b,null)
if(l===12)return A.Ca(a.x,b,a.y)
if(l===13){n=a.x
m=b.length
n=m-1-n
if(!(n>=0&&n<m))return A.e(b,n)
return b[n]}return"?"},
H5(a){var s=A.CO(a)
if(s!=null)return s
return"minified:"+a},
FR(a,b){var s=a.tR[b]
while(typeof s=="string")s=a.tR[s]
return s},
FQ(a,b){var s,r,q,p,o,n=a.eT,m=n[b]
if(m==null)return A.xw(a,b,!1)
else if(typeof m=="number"){s=m
r=A.he(a,5,"#")
q=A.xC(s)
for(p=0;p<s;++p)q[p]=r
o=A.hd(a,b,q)
n[b]=o
return o}else return m},
FP(a,b){return A.C4(a.tR,b)},
FO(a,b){return A.C4(a.eT,b)},
xw(a,b,c){var s,r=a.eC,q=r.get(b)
if(q!=null)return q
s=A.BR(a,null,b,!1)
r.set(b,s)
return s},
hf(a,b,c){var s,r,q=b.z
if(q==null)q=b.z=new Map()
s=q.get(c)
if(s!=null)return s
r=A.BR(a,b,c,!0)
q.set(c,r)
return r},
BS(a,b,c){var s,r,q,p=b.Q
if(p==null)p=b.Q=new Map()
s=c.as
r=p.get(s)
if(r!=null)return r
q=A.A6(a,b,c.w===9?c.y:[c])
p.set(s,q)
return q},
BR(a,b,c,d){return A.FB(A.Fv(a,b,c,d))},
cY(a,b){b.a=A.Gr
b.b=A.Gs
return b},
he(a,b,c){var s,r,q=a.eC.get(c)
if(q!=null)return q
s=new A.bN(null,null)
s.w=b
s.as=c
r=A.cY(a,s)
a.eC.set(c,r)
return r},
BP(a,b,c){var s,r=b.as+"?",q=a.eC.get(r)
if(q!=null)return q
s=A.FM(a,b,r,c)
a.eC.set(r,s)
return s},
FM(a,b,c,d){var s,r,q
if(d){s=b.w
r=!0
if(!A.dK(b))if(!(b===t.b||b===t.A))if(s!==6)r=s===7&&A.eE(b.x)
if(r)return b
else if(s===1)return t.b}q=new A.bN(null,null)
q.w=6
q.x=b
q.as=c
return A.cY(a,q)},
BO(a,b,c){var s,r=b.as+"/",q=a.eC.get(r)
if(q!=null)return q
s=A.FK(a,b,r,c)
a.eC.set(r,s)
return s},
FK(a,b,c,d){var s,r
if(d){s=b.w
if(A.dK(b)||b===t.K)return b
else if(s===1)return A.hd(a,"af",[b])
else if(b===t.b||b===t.A)return t.gK}r=new A.bN(null,null)
r.w=7
r.x=b
r.as=c
return A.cY(a,r)},
FN(a,b){var s,r,q=""+b+"^",p=a.eC.get(q)
if(p!=null)return p
s=new A.bN(null,null)
s.w=13
s.x=b
s.as=q
r=A.cY(a,s)
a.eC.set(q,r)
return r},
hc(a){var s,r,q,p=a.length
for(s="",r="",q=0;q<p;++q,r=",")s+=r+a[q].as
return s},
FJ(a){var s,r,q,p,o,n=a.length
for(s="",r="",q=0;q<n;q+=3,r=","){p=a[q]
o=a[q+1]?"!":":"
s+=r+p+o+a[q+2].as}return s},
hd(a,b,c){var s,r,q,p=b
if(c.length>0)p+="<"+A.hc(c)+">"
s=a.eC.get(p)
if(s!=null)return s
r=new A.bN(null,null)
r.w=8
r.x=b
r.y=c
if(c.length>0)r.c=c[0]
r.as=p
q=A.cY(a,r)
a.eC.set(p,q)
return q},
A6(a,b,c){var s,r,q,p,o,n
if(b.w===9){s=b.x
r=b.y.concat(c)}else{r=c
s=b}q=s.as+(";<"+A.hc(r)+">")
p=a.eC.get(q)
if(p!=null)return p
o=new A.bN(null,null)
o.w=9
o.x=s
o.y=r
o.as=q
n=A.cY(a,o)
a.eC.set(q,n)
return n},
BQ(a,b,c){var s,r,q="+"+(b+"("+A.hc(c)+")"),p=a.eC.get(q)
if(p!=null)return p
s=new A.bN(null,null)
s.w=10
s.x=b
s.y=c
s.as=q
r=A.cY(a,s)
a.eC.set(q,r)
return r},
BN(a,b,c){var s,r,q,p,o,n=b.as,m=c.a,l=m.length,k=c.b,j=k.length,i=c.c,h=i.length,g="("+A.hc(m)
if(j>0){s=l>0?",":""
g+=s+"["+A.hc(k)+"]"}if(h>0){s=l>0?",":""
g+=s+"{"+A.FJ(i)+"}"}r=n+(g+")")
q=a.eC.get(r)
if(q!=null)return q
p=new A.bN(null,null)
p.w=11
p.x=b
p.y=c
p.as=r
o=A.cY(a,p)
a.eC.set(r,o)
return o},
A7(a,b,c,d){var s,r=b.as+("<"+A.hc(c)+">"),q=a.eC.get(r)
if(q!=null)return q
s=A.FL(a,b,c,r,d)
a.eC.set(r,s)
return s},
FL(a,b,c,d,e){var s,r,q,p,o,n,m,l
if(e){s=c.length
r=A.xC(s)
for(q=0,p=0;p<s;++p){o=c[p]
if(o.w===1){r[p]=o;++q}}if(q>0){n=A.cZ(a,b,r,0)
m=A.eB(a,c,r,0)
return A.A7(a,n,m,c!==m)}}l=new A.bN(null,null)
l.w=12
l.x=b
l.y=c
l.as=d
return A.cY(a,l)},
Fv(a,b,c,d){return{u:a,e:b,r:c,s:[],p:0,n:d}},
FB(a){var s,r,q,p,o,n,m,l=a.r,k=a.s
for(s=l.length,r=0;r<s;){q=l.charCodeAt(r)
if(q>=48&&q<=57)r=A.Fx(r+1,q,l,k)
else if((((q|32)>>>0)-97&65535)<26||q===95||q===36||q===124)r=A.BJ(a,r,l,k,!1)
else if(q===46)r=A.BJ(a,r,l,k,!0)
else{++r
switch(q){case 44:break
case 58:k.push(!1)
break
case 33:k.push(!0)
break
case 59:k.push(A.dD(a.u,a.e,k.pop()))
break
case 94:k.push(A.FN(a.u,k.pop()))
break
case 35:k.push(A.he(a.u,5,"#"))
break
case 64:k.push(A.he(a.u,2,"@"))
break
case 126:k.push(A.he(a.u,3,"~"))
break
case 60:k.push(a.p)
a.p=k.length
break
case 62:A.Fz(a,k)
break
case 38:A.Fy(a,k)
break
case 63:p=a.u
k.push(A.BP(p,A.dD(p,a.e,k.pop()),a.n))
break
case 47:p=a.u
k.push(A.BO(p,A.dD(p,a.e,k.pop()),a.n))
break
case 40:k.push(-3)
k.push(a.p)
a.p=k.length
break
case 41:A.Fw(a,k)
break
case 91:k.push(a.p)
a.p=k.length
break
case 93:o=k.splice(a.p)
A.BK(a.u,a.e,o)
a.p=k.pop()
k.push(o)
k.push(-1)
break
case 123:k.push(a.p)
a.p=k.length
break
case 125:o=k.splice(a.p)
A.FC(a.u,a.e,o)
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
return A.dD(a.u,a.e,m)},
Fx(a,b,c,d){var s,r,q=b-48
for(s=c.length;a<s;++a){r=c.charCodeAt(a)
if(!(r>=48&&r<=57))break
q=q*10+(r-48)}d.push(q)
return a},
BJ(a,b,c,d,e){var s,r,q,p,o,n,m=b+1
for(s=c.length;m<s;++m){r=c.charCodeAt(m)
if(r===46){if(e)break
e=!0}else{if(!((((r|32)>>>0)-97&65535)<26||r===95||r===36||r===124))q=r>=48&&r<=57
else q=!0
if(!q)break}}p=c.substring(b,m)
if(e){s=a.u
o=a.e
if(o.w===9)o=o.x
n=A.FR(s,o.x)[p]
if(n==null)A.a_('No "'+p+'" in "'+A.Ek(o)+'"')
d.push(A.hf(s,o,n))}else d.push(p)
return m},
Fz(a,b){var s,r=a.u,q=A.BI(a,b),p=b.pop()
if(typeof p=="string")b.push(A.hd(r,p,q))
else{s=A.dD(r,a.e,p)
switch(s.w){case 11:b.push(A.A7(r,s,q,a.n))
break
default:b.push(A.A6(r,s,q))
break}}},
Fw(a,b){var s,r,q,p=a.u,o=b.pop(),n=null,m=null
if(typeof o=="number")switch(o){case-1:n=b.pop()
break
case-2:m=b.pop()
break
default:b.push(o)
break}else b.push(o)
s=A.BI(a,b)
o=b.pop()
switch(o){case-3:o=b.pop()
if(n==null)n=p.sEA
if(m==null)m=p.sEA
r=A.dD(p,a.e,o)
q=new A.jl()
q.a=s
q.b=n
q.c=m
b.push(A.BN(p,r,q))
return
case-4:b.push(A.BQ(p,b.pop(),s))
return
default:throw A.f(A.hA("Unexpected state under `()`: "+A.b(o)))}},
Fy(a,b){var s=b.pop()
if(0===s){b.push(A.he(a.u,1,"0&"))
return}if(1===s){b.push(A.he(a.u,4,"1&"))
return}throw A.f(A.hA("Unexpected extended operation "+A.b(s)))},
BI(a,b){var s=b.splice(a.p)
A.BK(a.u,a.e,s)
a.p=b.pop()
return s},
dD(a,b,c){if(typeof c=="string")return A.hd(a,c,a.sEA)
else if(typeof c=="number"){b.toString
return A.FA(a,b,c)}else return c},
BK(a,b,c){var s,r=c.length
for(s=0;s<r;++s)c[s]=A.dD(a,b,c[s])},
FC(a,b,c){var s,r=c.length
for(s=2;s<r;s+=3)c[s]=A.dD(a,b,c[s])},
FA(a,b,c){var s,r,q=b.w
if(q===9){if(c===0)return b.x
s=b.y
r=s.length
if(c<=r)return s[c-1]
c-=r
b=b.x
q=b.w}else if(c===0)return b
if(q!==8)throw A.f(A.hA("Indexed base must be an interface type"))
s=b.y
if(c<=s.length)return s[c-1]
throw A.f(A.hA("Bad index "+c+" for "+b.m(0)))},
CC(a,b,c){var s,r=b.d
if(r==null)r=b.d=new Map()
s=r.get(c)
if(s==null){s=A.aG(a,b,null,c,null)
r.set(c,s)}return s},
aG(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j,i
if(b===d)return!0
if(A.dK(d))return!0
s=b.w
if(s===4)return!0
if(A.dK(b))return!1
if(b.w===1)return!0
r=s===13
if(r)if(A.aG(a,c[b.x],c,d,e))return!0
q=d.w
p=t.b
if(b===p||b===t.A){if(q===7)return A.aG(a,b,c,d.x,e)
return d===p||d===t.A||q===6}if(d===t.K){if(s===7)return A.aG(a,b.x,c,d,e)
return s!==6}if(s===7){if(!A.aG(a,b.x,c,d,e))return!1
return A.aG(a,A.zV(a,b),c,d,e)}if(s===6)return A.aG(a,p,c,d,e)&&A.aG(a,b.x,c,d,e)
if(q===7){if(A.aG(a,b,c,d.x,e))return!0
return A.aG(a,b,c,A.zV(a,d),e)}if(q===6)return A.aG(a,b,c,p,e)||A.aG(a,b,c,d.x,e)
if(r)return!1
p=s!==11
if((!p||s===12)&&d===t.c)return!0
o=s===10
if(o&&d===t.lZ)return!0
if(q===12){if(b===t.V)return!0
if(s!==12)return!1
n=b.y
m=d.y
l=n.length
if(l!==m.length)return!1
c=c==null?n:n.concat(c)
e=e==null?m:m.concat(e)
for(k=0;k<l;++k){j=n[k]
i=m[k]
if(!A.aG(a,j,c,i,e)||!A.aG(a,i,e,j,c))return!1}return A.Cc(a,b.x,c,d.x,e)}if(q===11){if(b===t.V)return!0
if(p)return!1
return A.Cc(a,b,c,d,e)}if(s===8){if(q!==8)return!1
return A.Gy(a,b,c,d,e)}if(o&&q===10)return A.GD(a,b,c,d,e)
return!1},
Cc(a3,a4,a5,a6,a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2
if(!A.aG(a3,a4.x,a5,a6.x,a7))return!1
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
if(!A.aG(a3,p[h],a7,g,a5))return!1}for(h=0;h<m;++h){g=l[h]
if(!A.aG(a3,p[o+h],a7,g,a5))return!1}for(h=0;h<i;++h){g=l[m+h]
if(!A.aG(a3,k[h],a7,g,a5))return!1}f=s.c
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
if(!A.aG(a3,e[a+2],a7,g,a5))return!1
break}}while(b<d){if(f[b+1])return!1
b+=3}return!0},
Gy(a,b,c,d,e){var s,r,q,p,o,n=b.x,m=d.x
while(n!==m){s=a.tR[n]
if(s==null)return!1
if(typeof s=="string"){n=s
continue}r=s[m]
if(r==null)return!1
q=r.length
p=q>0?new Array(q):v.typeUniverse.sEA
for(o=0;o<q;++o)p[o]=A.hf(a,b,r[o])
return A.C5(a,p,null,c,d.y,e)}return A.C5(a,b.y,null,c,d.y,e)},
C5(a,b,c,d,e,f){var s,r=b.length
for(s=0;s<r;++s)if(!A.aG(a,b[s],d,e[s],f))return!1
return!0},
GD(a,b,c,d,e){var s,r=b.y,q=d.y,p=r.length
if(p!==q.length)return!1
if(b.x!==d.x)return!1
for(s=0;s<p;++s)if(!A.aG(a,r[s],c,q[s],e))return!1
return!0},
eE(a){var s=a.w,r=!0
if(!(a===t.b||a===t.A))if(!A.dK(a))if(s!==6)r=s===7&&A.eE(a.x)
return r},
dK(a){var s=a.w
return s===2||s===3||s===4||s===5||a===t.X},
C4(a,b){var s,r,q=Object.keys(b),p=q.length
for(s=0;s<p;++s){r=q[s]
a[r]=b[r]}},
xC(a){return a>0?new Array(a):v.typeUniverse.sEA},
bN:function bN(a,b){var _=this
_.a=a
_.b=b
_.r=_.f=_.d=_.c=null
_.w=0
_.as=_.Q=_.z=_.y=_.x=null},
jl:function jl(){this.c=this.b=this.a=null},
ha:function ha(a){this.a=a},
je:function je(){},
ew:function ew(a){this.a=a},
EB(){var s,r,q
if(self.scheduleImmediate!=null)return A.H8()
if(self.MutationObserver!=null&&self.document!=null){s={}
r=self.document.createElement("div")
q=self.document.createElement("span")
s.a=null
new self.MutationObserver(A.dI(new A.nS(s),1)).observe(r,{childList:true})
return new A.nR(s,r,q)}else if(self.setImmediate!=null)return A.H9()
return A.Ha()},
EC(a){self.scheduleImmediate(A.dI(new A.nT(t.M.a(a)),0))},
ED(a){self.setImmediate(A.dI(new A.nU(t.M.a(a)),0))},
EE(a){A.Bp(B.b5,t.M.a(a))},
Bp(a,b){var s=B.e.ae(a.a,1000)
return A.FG(s<0?0:s,b)},
FG(a,b){var s=new A.h9(!0)
s.i_(a,b)
return s},
FH(a,b){var s=new A.h9(!1)
s.i0(a,b)
return s},
C(a){return new A.fA(new A.W($.V,a.i("W<0>")),a.i("fA<0>"))},
B(a,b){a.$2(0,null)
b.b=!0
return b.a},
n(a,b){A.G5(a,b)},
A(a,b){b.aM(a)},
z(a,b){b.ce(A.ad(a),A.aX(a))},
G5(a,b){var s,r,q=new A.xL(b),p=new A.xM(b)
if(a instanceof A.W)a.fD(q,p,t.z)
else{s=t.z
if(a instanceof A.W)a.dr(q,p,s)
else{r=new A.W($.V,t.j_)
r.a=8
r.c=a
r.fD(q,p,s)}}},
D(a){var s=function(b,c){return function(d,e){while(true){try{b(d,e)
break}catch(q){e=q
d=c}}}}(a,1),r=$.V
return r.e_(r,t.lD.a(new A.ys(s)),t.H,t.S,t.z)},
BM(a,b,c){return 0},
lt(a){var s
if(t.fz.b(a)){s=a.gbW()
if(s!=null)return s}return B.S},
zJ(a,b){var s=new A.W($.V,b.i("W<0>"))
A.zs(new A.m_(a,s))
return s},
zK(a,b){var s
b.a(a)
s=new A.W($.V,b.i("W<0>"))
s.cK(a)
return s},
Cb(a,b){var s=$.V
if(s===B.o)return null
s.ip(s,a,b)
return null},
Gu(a,b){if($.V!==B.o)A.Cb(a,b)
if(b==null)if(t.fz.b(a)){b=a.gbW()
if(b==null){A.Bf(a,B.S)
b=B.S}}else b=B.S
else if(t.fz.b(a))A.Bf(a,b)
return new A.aY(a,b)},
vt(a,b,c){var s,r,q,p,o,n={},m=n.a=a
for(s=t.j_;r=m.a,(r&4)!==0;m=a){a=s.a(m.c)
n.a=a}if(m===b){s=A.Eo()
b.cL(new A.aY(new A.bD(!0,m,null,"Cannot complete a future with itself"),s))
return}q=b.a&1
s=m.a=r|q
if((s&24)===0){p=t.F.a(b.c)
b.a=b.a&1|4
b.c=m
m.fn(p)
return}if(!c)if(b.c==null)m=(s&16)===0||q!==0
else m=!1
else m=!0
if(m){p=b.c4()
b.cN(n.a)
A.dy(b,p)
return}b.a^=2
o=b.b
o.c6(o,new A.vu(n,b))},
dy(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e={},d=e.a=a
for(s=t.u,r=t.F;;){q={}
p=d.a
o=(p&16)===0
n=!o
if(b==null){if(n&&(p&1)===0){m=s.a(d.c)
d=d.b
d.bo(d,m.a,m.b)}return}q.a=b
l=b.a
for(d=b;l!=null;d=l,l=k){d.a=null
A.dy(e.a,d)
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
if((d&15)===8)new A.vy(q,e,n).$0()
else if(o){if((d&1)!==0)new A.vx(q,j).$0()}else if((d&2)!==0)new A.vw(e,q).$0()
if(h!=null)$.V=h
d=q.c
if(d instanceof A.W){p=q.a.$ti
p=p.i("af<2>").b(d)||!p.y[1].b(d)}else p=!1
if(p){g=q.a.b
if((d.a&24)!==0){f=r.a(g.c)
g.c=null
b=g.cR(f)
g.a=d.a&30|g.a&1
g.c=d.c
e.a=d
continue}else A.vt(d,g,!0)
return}}g=q.a.b
f=r.a(g.c)
g.c=null
b=g.cR(f)
d=q.b
p=q.c
if(!d){g.$ti.c.a(p)
g.a=8
g.c=p}else{s.a(p)
g.a=g.a&1|16
g.c=p}e.a=g
d=g}},
Ch(a,b){var s=t.ng
if(s.b(a))return b.e_(b,s.a(a),t.z,t.K,t.l)
s=t.mq
if(s.b(a))return b.bC(b,s.a(a),t.z,t.K)
throw A.f(A.hx(a,"onError",u.c))},
GM(){var s,r
for(s=$.ez;s!=null;s=$.ez){$.hm=null
r=s.b
$.ez=r
if(r==null)$.hl=null
s.a.$0()}},
H2(){$.Af=!0
try{A.GM()}finally{$.hm=null
$.Af=!1
if($.ez!=null)$.AB().$1(A.Cr())}},
Cl(a){var s=new A.iX(a),r=$.hl
if(r==null){$.ez=$.hl=s
if(!$.Af)$.AB().$1(A.Cr())}else $.hl=r.b=s},
GZ(a){var s,r,q,p=$.ez
if(p==null){A.Cl(a)
$.hm=$.hl
return}s=new A.iX(a)
r=$.hm
if(r==null){s.b=p
$.ez=$.hm=s}else{q=r.b
s.b=q
$.hm=r.b=s
if(q==null)$.hl=s}},
zs(a){var s=$.V
if(B.o===s){A.Ag(B.o,a)
return}A.Ag(s,s.bB(s,a,t.H))
return},
Ii(a,b){A.b6(a,"stream",t.K)
return new A.jw(b.i("jw<0>"))},
Ai(a){var s,r,q,p
if(a==null)return
try{a.$0()}catch(q){s=A.ad(q)
r=A.aX(q)
p=$.V
p.bo(p,A.b3(s),t.l.a(r))}},
EG(a,b){if(b==null)b=A.Hc()
if(t.b9.b(b))return a.e_(a,t.ng.a(b),t.z,t.K,t.l)
if(t.i6.b(b))return a.bC(a,t.mq.a(b),t.z,t.K)
throw A.f(A.ae("handleError callback must take either an Object (the error), or both an Object (the error) and a StackTrace.",null))},
GO(a,b){var s
A.b3(a)
t.l.a(b)
s=$.V
s.bo(s,a,b)},
GN(){},
Bo(a,b){var s=$.V
if(s===B.o)return s.f3(s,a,t.M.a(b))
return s.f3(s,a,t.M.a(s.jf(b)))},
Et(a,b){var s=$.V
if(s===B.o)return s.f2(s,a,t.my.a(b))
return s.f2(s,a,t.my.a(s.fR(b,t.hU)))},
GX(a,b){A.GZ(new A.ym(a,b))},
Ag(a,b){if(B.o!==a)b=a.fQ(b,t.H)
A.Cl(b)},
nS:function nS(a){this.a=a},
nR:function nR(a,b,c){this.a=a
this.b=b
this.c=c},
nT:function nT(a){this.a=a},
nU:function nU(a){this.a=a},
h9:function h9(a){this.a=a
this.b=null
this.c=0},
xt:function xt(a,b){this.a=a
this.b=b},
xs:function xs(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
fA:function fA(a,b){this.a=a
this.b=!1
this.$ti=b},
xL:function xL(a){this.a=a},
xM:function xM(a){this.a=a},
ys:function ys(a){this.a=a},
dE:function dE(a,b){var _=this
_.a=a
_.e=_.d=_.c=_.b=null
_.$ti=b},
c9:function c9(a,b){this.a=a
this.$ti=b},
aY:function aY(a,b){this.a=a
this.b=b},
m_:function m_(a,b){this.a=a
this.b=b},
ei:function ei(){},
aD:function aD(a,b){this.a=a
this.$ti=b},
bT:function bT(a,b,c,d,e){var _=this
_.a=null
_.b=a
_.c=b
_.d=c
_.e=d
_.$ti=e},
W:function W(a,b){var _=this
_.a=0
_.b=a
_.c=null
_.$ti=b},
vq:function vq(a,b){this.a=a
this.b=b},
vv:function vv(a,b){this.a=a
this.b=b},
vu:function vu(a,b){this.a=a
this.b=b},
vs:function vs(a,b){this.a=a
this.b=b},
vr:function vr(a,b){this.a=a
this.b=b},
vy:function vy(a,b,c){this.a=a
this.b=b
this.c=c},
vz:function vz(a,b){this.a=a
this.b=b},
vA:function vA(a){this.a=a},
vx:function vx(a,b){this.a=a
this.b=b},
vw:function vw(a,b){this.a=a
this.b=b},
iX:function iX(a){this.a=a
this.b=null},
aN:function aN(){},
n0:function n0(a,b){this.a=a
this.b=b},
n1:function n1(a,b){this.a=a
this.b=b},
dn:function dn(){},
ev:function ev(){},
x3:function x3(a){this.a=a},
x2:function x2(a){this.a=a},
fB:function fB(){},
cT:function cT(a,b,c,d,e){var _=this
_.a=null
_.b=0
_.c=null
_.d=a
_.e=b
_.f=c
_.r=d
_.$ti=e},
ej:function ej(a,b){this.a=a
this.$ti=b},
ek:function ek(a,b,c,d,e,f,g){var _=this
_.w=a
_.a=b
_.b=c
_.c=d
_.d=e
_.e=f
_.r=_.f=null
_.$ti=g},
fC:function fC(){},
o5:function o5(a,b,c){this.a=a
this.b=b
this.c=c},
o4:function o4(a){this.a=a},
h7:function h7(){},
cE:function cE(){},
dv:function dv(a,b){this.b=a
this.a=null
this.$ti=b},
j7:function j7(a,b){this.b=a
this.c=b
this.a=null},
j6:function j6(){},
bV:function bV(a){var _=this
_.a=0
_.c=_.b=null
_.$ti=a},
wM:function wM(a,b){this.a=a
this.b=b},
el:function el(a,b){var _=this
_.a=1
_.b=a
_.c=null
_.$ti=b},
jw:function jw(a){this.$ti=a},
fI:function fI(a){this.$ti=a},
fU:function fU(a,b){this.b=a
this.$ti=b},
wL:function wL(a,b){this.a=a
this.b=b},
fV:function fV(a,b,c,d,e){var _=this
_.a=null
_.b=0
_.c=null
_.d=a
_.e=b
_.f=c
_.r=d
_.$ti=e},
nL:function nL(){},
nN:function nN(a,b,c){this.a=a
this.b=b
this.c=c},
nP:function nP(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
nM:function nM(a,b){this.a=a
this.b=b},
nO:function nO(a,b,c){this.a=a
this.b=b
this.c=c},
ym:function ym(a,b){this.a=a
this.b=b},
DR(a,b){return new A.dz(a.i("@<0>").F(b).i("dz<1,2>"))},
A0(a,b){var s=a[b]
return s===a?null:s},
A2(a,b,c){if(c==null)a[b]=a
else a[b]=c},
A1(){var s=Object.create(null)
A.A2(s,"<non-identifier-key>",s)
delete s["<non-identifier-key>"]
return s},
dg(a,b,c,d){if(b==null){if(a==null)return new A.bb(c.i("@<0>").F(d).i("bb<1,2>"))
b=A.Hk()}else{if(A.Hr()===b&&A.Hq()===a)return new A.f3(c.i("@<0>").F(d).i("f3<1,2>"))
if(a==null)a=A.Hj()}return A.Fr(a,b,null,c,d)},
h(a,b,c){return b.i("@<0>").F(c).i("i6<1,2>").a(A.Cy(a,new A.bb(b.i("@<0>").F(c).i("bb<1,2>"))))},
v(a,b){return new A.bb(a.i("@<0>").F(b).i("bb<1,2>"))},
Fr(a,b,c,d,e){return new A.fR(a,b,new A.wp(d),d.i("@<0>").F(e).i("fR<1,2>"))},
hU(a){return new A.dA(a.i("dA<0>"))},
A3(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
E1(a){return new A.bU(a.i("bU<0>"))},
c_(a){return new A.bU(a.i("bU<0>"))},
E2(a,b){return b.i("B5<0>").a(A.Hz(a,new A.bU(b.i("bU<0>"))))},
A4(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
Fs(a,b,c){var s=new A.dC(a,b,c.i("dC<0>"))
s.c=a.e
return s},
Ge(a,b){return J.j(a,b)},
Gf(a){return J.aU(a)},
a0(a,b){var s=J.a3(a)
if(s.l())return s.gp()
return null},
AZ(a,b){var s,r
if(t.U.b(a)){if(a.length===0)return null
return B.b.ga5(a)}s=J.a3(a)
if(!s.l())return null
do r=s.gp()
while(s.l())
return r},
eZ(a,b,c){var s
A.aL(b,"index")
s=J.a8(a)
if(b>=s.gk(a))return null
return s.Z(a,b)},
E0(a,b,c){var s=A.dg(null,null,b,c)
a.a.a8(0,a.$ti.i("~(1,2)").a(new A.mB(s,b,c)))
return s},
bj(a,b,c){var s=A.dg(null,null,b,c)
s.v(0,a)
return s},
zQ(a,b){var s=A.E1(b)
s.v(0,a)
return s},
E3(a,b){var s=t.ja
return J.AE(s.a(a),s.a(b))},
mD(a){var s,r
if(A.Aq(a))return"{...}"
s=new A.au("")
try{r={}
B.b.q($.br,a)
s.a+="{"
r.a=!0
a.a8(0,new A.mE(r,s))
s.a+="}"}finally{if(0>=$.br.length)return A.e($.br,-1)
$.br.pop()}r=s.a
return r.charCodeAt(0)==0?r:r},
dz:function dz(a){var _=this
_.a=0
_.e=_.d=_.c=_.b=null
_.$ti=a},
wa:function wa(a){this.a=a},
fP:function fP(a){var _=this
_.a=0
_.e=_.d=_.c=_.b=null
_.$ti=a},
fN:function fN(a,b){this.a=a
this.$ti=b},
fO:function fO(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
fR:function fR(a,b,c,d){var _=this
_.w=a
_.x=b
_.y=c
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=d},
wp:function wp(a){this.a=a},
dA:function dA(a){var _=this
_.a=0
_.e=_.d=_.c=_.b=null
_.$ti=a},
cF:function cF(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
bU:function bU(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
jr:function jr(a){this.a=a
this.c=this.b=null},
dC:function dC(a,b,c){var _=this
_.a=a
_.b=b
_.d=_.c=null
_.$ti=c},
mB:function mB(a,b,c){this.a=a
this.b=b
this.c=c},
J:function J(){},
U:function U(){},
mC:function mC(a){this.a=a},
mE:function mE(a,b){this.a=a
this.b=b},
jC:function jC(){},
f8:function f8(){},
dt:function dt(a,b){this.a=a
this.$ti=b},
cr:function cr(){},
h4:function h4(){},
hg:function hg(){},
GR(a,b){var s,r,q,p=null
try{p=JSON.parse(a)}catch(r){s=A.ad(r)
q=A.aA(String(s),null,null)
throw A.f(q)}q=A.xO(p)
return q},
xO(a){var s
if(a==null)return null
if(typeof a!="object")return a
if(!Array.isArray(a))return new A.jo(a,Object.create(null))
for(s=0;s<a.length;++s)a[s]=A.xO(a[s])
return a},
G_(a,b,c){var s,r,q,p,o=c-b
if(o<=4096)s=$.D7()
else s=new Uint8Array(o)
for(r=J.a8(a),q=0;q<o;++q){p=r.h(a,b+q)
if((p&255)!==p)p=255
s[q]=p}return s},
FZ(a,b,c,d){var s=a?$.D6():$.D5()
if(s==null)return null
if(0===c&&d===b.length)return A.C3(s,b)
return A.C3(s,b.subarray(c,d))},
C3(a,b){var s,r
try{s=a.decode(b)
return s}catch(r){}return null},
AL(a,b,c,d,e,f){if(B.e.ak(f,4)!==0)throw A.f(A.aA("Invalid base64 padding, padded length must be multiple of four, is "+f,a,c))
if(d+e!==f)throw A.f(A.aA("Invalid base64 padding, '=' not at the end",a,b))
if(e>2)throw A.f(A.aA("Invalid base64 padding, more than two '=' characters",a,b))},
AV(a){return B.bM.h(0,a.toLowerCase())},
B3(a,b,c){return new A.f4(a,b)},
Gg(a){return a.kK()},
Fp(a,b){return new A.we(a,[],A.Ho())},
Fq(a,b,c){var s,r=new A.au(""),q=A.Fp(r,b)
q.dt(a)
s=r.a
return s.charCodeAt(0)==0?s:s},
G0(a){switch(a){case 65:return"Missing extension byte"
case 67:return"Unexpected extension byte"
case 69:return"Invalid UTF-8 byte"
case 71:return"Overlong encoding"
case 73:return"Out of unicode range"
case 75:return"Encoded surrogate"
case 77:return"Unfinished UTF-8 octet sequence"
default:return""}},
jo:function jo(a,b){this.a=a
this.b=b
this.c=null},
jp:function jp(a){this.a=a},
xA:function xA(){},
xz:function xz(){},
hy:function hy(){},
xv:function xv(){},
kg:function kg(a){this.a=a},
xu:function xu(){},
kf:function kf(a,b){this.a=a
this.b=b},
hB:function hB(){},
lv:function lv(){},
lB:function lB(){},
iZ:function iZ(a,b){this.a=a
this.b=b
this.c=0},
cc:function cc(){},
hL:function hL(){},
cL:function cL(){},
f4:function f4(a,b){this.a=a
this.b=b},
i3:function i3(a,b){this.a=a
this.b=b},
i2:function i2(){},
mx:function mx(a){this.b=a},
mw:function mw(a){this.a=a},
wf:function wf(){},
wg:function wg(a,b){this.a=a
this.b=b},
we:function we(a,b,c){this.c=a
this.a=b
this.b=c},
i5:function i5(){},
mz:function mz(a){this.a=a},
my:function my(a,b){this.a=a
this.b=b},
iT:function iT(){},
nf:function nf(){},
xB:function xB(a){this.b=0
this.c=a},
ne:function ne(a){this.a=a},
xy:function xy(a){this.a=a
this.b=16
this.c=0},
HI(a){return A.eF(a)},
jO(a){var s=A.iq(a,null)
if(s!=null)return s
throw A.f(A.aA(a,null,null))},
Hv(a){var s=A.fj(a)
if(s!=null)return s
throw A.f(A.aA("Invalid double",a,null))},
DP(a,b){a=A.aw(a,new Error())
if(a==null)a=A.b3(a)
a.stack=b.m(0)
throw a},
bc(a,b,c,d){var s,r=c?J.mt(a,d):J.ms(a,d)
if(a!==0&&b!=null)for(s=0;s<r.length;++s)r[s]=b
return r},
E4(a,b,c){var s,r=A.c([],c.i("N<0>"))
for(s=J.a3(a);s.l();)B.b.q(r,c.a(s.gp()))
r.$flags=1
return r},
S(a,b){var s,r
if(Array.isArray(a))return A.c(a.slice(0),b.i("N<0>"))
s=A.c([],b.i("N<0>"))
for(r=J.a3(a);r.l();)B.b.q(s,r.gp())
return s},
B6(a,b){var s=A.E4(a,!1,b)
s.$flags=3
return s},
ft(a,b,c){var s,r
A.aL(b,"start")
s=c!=null
if(s){r=c-b
if(r<0)throw A.f(A.ao(c,b,null,"end",null))
if(r===0)return""}if(t.hD.b(a))return A.Eq(a,b,c)
if(s)a=A.aE(a,0,A.b6(c,"count",t.S),A.aI(a).i("J.E"))
if(b>0)a=J.eJ(a,b)
s=A.S(a,t.S)
return A.Ee(s)},
Eq(a,b,c){var s=a.length
if(b>=s)return""
return A.Eg(a,b,c==null||c>s?s:c)},
q(a,b,c,d){return new A.bY(a,A.zN(a,!1,b,d,c,""))},
HH(a,b){return a==null?b==null:a===b},
n2(a,b,c){var s=J.a3(b)
if(!s.l())return a
if(c.length===0){do a+=A.b(s.gp())
while(s.l())}else{a+=A.b(s.gp())
while(s.l())a=a+c+A.b(s.gp())}return a},
nc(){var s,r,q=A.E8()
if(q==null)throw A.f(A.ai("'Uri.base' is not supported"))
s=$.Bv
if(s!=null&&q===$.Bu)return s
r=A.iR(q)
$.Bv=r
$.Bu=q
return r},
Ad(a,b,c,d){var s,r,q,p,o,n="0123456789ABCDEF"
if(c===B.t){s=$.D4()
s=s.b.test(b)}else s=!1
if(s)return b
r=c.d6(b)
for(s=r.length,q=0,p="";q<s;++q){o=r[q]
if(o<128&&(u.v.charCodeAt(o)&a)!==0)p+=A.ah(o)
else p=d&&o===32?p+"+":p+"%"+n[o>>>4&15]+n[o&15]}return p.charCodeAt(0)==0?p:p},
Eo(){return A.aX(new Error())},
DN(a,b){var s="microsecond"
if(b<0||b>999)throw A.f(A.ao(b,0,999,s,null))
if(a<-864e13||a>864e13)throw A.f(A.ao(a,-864e13,864e13,"millisecondsSinceEpoch",null))
if(a===864e13&&b!==0)throw A.f(A.hx(b,s,"Time including microseconds is outside valid range"))
return a},
d8(a,b){var s=A.Bg(a,b,1,0,0,0,0,0,!1)
return new A.aV(s==null?new A.hM(a,b,1,0,0,0,0,0).$0():s,0,!1)},
DL(a,b,c){var s=A.Bg(a,b,c,0,0,0,0,0,!0)
return new A.aV(s==null?new A.hM(a,b,c,0,0,0,0,0).$0():s,0,!0)},
DM(a){var s=Math.abs(a),r=a<0?"-":""
if(s>=1000)return""+a
if(s>=100)return r+"0"+s
if(s>=10)return r+"00"+s
return r+"000"+s},
AT(a){if(a>=100)return""+a
if(a>=10)return"0"+a
return"00"+a},
hN(a){if(a>=10)return""+a
return"0"+a},
AU(a){return new A.bX(1000*a)},
hR(a){if(typeof a=="number"||A.dH(a)||a==null)return J.bC(a)
if(typeof a=="string")return JSON.stringify(a)
return A.Be(a)},
AW(a,b){A.b6(a,"error",t.K)
A.b6(b,"stackTrace",t.l)
A.DP(a,b)},
hA(a){return new A.hz(a)},
ae(a,b){return new A.bD(!1,null,b,a)},
hx(a,b,c){return new A.bD(!0,a,b,c)},
dM(a,b,c){return a},
aS(a){var s=null
return new A.e8(s,s,!1,s,s,a)},
mT(a,b){return new A.e8(null,null,!0,a,b,"Value not in range")},
ao(a,b,c,d,e){return new A.e8(b,c,!0,a,d,"Invalid value")},
Bh(a,b,c,d){if(a<b||a>c)throw A.f(A.ao(a,b,c,d,null))
return a},
cp(a,b,c){if(0>a||a>c)throw A.f(A.ao(a,0,c,"start",null))
if(b!=null){if(a>b||b>c)throw A.f(A.ao(b,a,c,"end",null))
return b}return c},
aL(a,b){if(a<0)throw A.f(A.ao(a,0,null,b,null))
return a},
mo(a,b,c,d){return new A.hW(b,!0,a,d,"Index out of range")},
ai(a){return new A.fw(a)},
Bs(a){return new A.iN(a)},
bn(a){return new A.cu(a)},
ar(a){return new A.hK(a)},
aA(a,b,c){return new A.b9(a,b,c)},
DX(a,b,c){var s,r
if(A.Aq(a)){if(b==="("&&c===")")return"(...)"
return b+"..."+c}s=A.c([],t.s)
B.b.q($.br,a)
try{A.GI(a,s)}finally{if(0>=$.br.length)return A.e($.br,-1)
$.br.pop()}r=A.n2(b,t.e7.a(s),", ")+c
return r.charCodeAt(0)==0?r:r},
zM(a,b,c){var s,r
if(A.Aq(a))return b+"..."+c
s=new A.au(b)
B.b.q($.br,a)
try{r=s
r.a=A.n2(r.a,a,", ")}finally{if(0>=$.br.length)return A.e($.br,-1)
$.br.pop()}s.a+=c
r=s.a
return r.charCodeAt(0)==0?r:r},
GI(a,b){var s,r,q,p,o,n,m,l=a.gB(a),k=0,j=0
for(;;){if(!(k<80||j<3))break
if(!l.l())return
s=A.b(l.gp())
B.b.q(b,s)
k+=s.length+2;++j}if(!l.l()){if(j<=5)return
if(0>=b.length)return A.e(b,-1)
r=b.pop()
if(0>=b.length)return A.e(b,-1)
q=b.pop()}else{p=l.gp();++j
if(!l.l()){if(j<=4){B.b.q(b,A.b(p))
return}r=A.b(p)
if(0>=b.length)return A.e(b,-1)
q=b.pop()
k+=r.length+2}else{o=l.gp();++j
for(;l.l();p=o,o=n){n=l.gp();++j
if(j>100){for(;;){if(!(k>75&&j>3))break
if(0>=b.length)return A.e(b,-1)
k-=b.pop().length+2;--j}B.b.q(b,"...")
return}}q=A.b(p)
r=A.b(o)
k+=r.length+q.length+4}}if(j>b.length+2){k+=5
m="..."}else m=null
for(;;){if(!(k>80&&b.length>3))break
if(0>=b.length)return A.e(b,-1)
k-=b.pop().length+2
if(m==null){k+=5
m="..."}}if(m!=null)B.b.q(b,m)
B.b.q(b,q)
B.b.q(b,r)},
B7(a,b,c,d,e){return new A.d4(a,b.i("@<0>").F(c).F(d).F(e).i("d4<1,2,3,4>"))},
cm(a,b,c,d){var s
if(B.m===c){s=J.aU(a)
b=J.aU(b)
return A.n5(A.cw(A.cw($.jX(),s),b))}if(B.m===d){s=J.aU(a)
b=J.aU(b)
c=J.aU(c)
return A.n5(A.cw(A.cw(A.cw($.jX(),s),b),c))}s=J.aU(a)
b=J.aU(b)
c=J.aU(c)
d=J.aU(d)
d=A.n5(A.cw(A.cw(A.cw(A.cw($.jX(),s),b),c),d))
return d},
Ba(a){var s,r,q=$.jX()
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.p)(a),++r)q=A.cw(q,J.aU(a[r]))
return A.n5(q)},
iR(a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3=null,a4=a5.length
if(a4>=5){if(4>=a4)return A.e(a5,4)
s=((a5.charCodeAt(4)^58)*3|a5.charCodeAt(0)^100|a5.charCodeAt(1)^97|a5.charCodeAt(2)^116|a5.charCodeAt(3)^97)>>>0
if(s===0)return A.Bt(a4<a4?B.a.u(a5,0,a4):a5,5,a3).ghg()
else if(s===32)return A.Bt(B.a.u(a5,5,a4),0,a3).ghg()}r=A.bc(8,0,!1,t.S)
B.b.j(r,0,0)
B.b.j(r,1,-1)
B.b.j(r,2,-1)
B.b.j(r,7,-1)
B.b.j(r,3,0)
B.b.j(r,4,0)
B.b.j(r,5,a4)
B.b.j(r,6,a4)
if(A.Ck(a5,0,a4,0,r)>=14)B.b.j(r,7,a4)
q=r[1]
if(q>=0)if(A.Ck(a5,0,q,20,r)===20)r[7]=q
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
if(!(i&&o+1===n)){if(!B.a.Y(a5,"\\",n))if(p>0)h=B.a.Y(a5,"\\",p-1)||B.a.Y(a5,"\\",p-2)
else h=!1
else h=!0
if(!h){if(!(m<a4&&m===n+2&&B.a.Y(a5,"..",n)))h=m>n+2&&B.a.Y(a5,"/..",m-3)
else h=!0
if(!h)if(q===4){if(B.a.Y(a5,"file",0)){if(p<=0){if(!B.a.Y(a5,"/",n)){g="file:///"
s=3}else{g="file://"
s=2}a5=g+B.a.u(a5,n,a4)
m+=s
l+=s
a4=a5.length
p=7
o=7
n=7}else if(n===m){++l
f=m+1
a5=B.a.bk(a5,n,m,"/");++a4
m=f}j="file"}else if(B.a.Y(a5,"http",0)){if(i&&o+3===n&&B.a.Y(a5,"80",o+1)){l-=3
e=n-3
m-=3
a5=B.a.bk(a5,o,n,"")
a4-=3
n=e}j="http"}}else if(q===5&&B.a.Y(a5,"https",0)){if(i&&o+4===n&&B.a.Y(a5,"443",o+1)){l-=4
e=n-4
m-=4
a5=B.a.bk(a5,o,n,"")
a4-=3
n=e}j="https"}k=!h}}}}if(k)return new A.by(a4<a5.length?B.a.u(a5,0,a4):a5,q,p,o,n,m,l,j)
if(j==null)if(q>0)j=A.A9(a5,0,q)
else{if(q===0)A.ex(a5,0,"Invalid empty scheme")
j=""}d=a3
if(p>0){c=q+3
b=c<p?A.C_(a5,c,p-1):""
a=A.BX(a5,p,o,!1)
i=o+1
if(i<n){a0=A.iq(B.a.u(a5,i,n),a3)
d=A.xx(a0==null?A.a_(A.aA("Invalid port",a5,i)):a0,j)}}else{a=a3
b=""}a1=A.BY(a5,n,m,a3,j,a!=null)
a2=m<l?A.BZ(a5,m+1,l,a3):a3
return A.hi(j,b,a,d,a1,a2,l<a4?A.BW(a5,l+1,a4):a3)},
Ey(a){return A.Ad(2,A.l(a),B.t,!1)},
Ex(a){A.l(a)
return A.Ac(a,0,a.length,B.t,!1)},
iQ(a,b,c){throw A.f(A.aA("Illegal IPv4 address, "+a,b,c))},
Eu(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j="invalid character"
for(s=a.length,r=b,q=r,p=0,o=0;;){if(q>=c)n=0
else{if(!(q>=0&&q<s))return A.e(a,q)
n=a.charCodeAt(q)}m=n^48
if(m<=9){if(o!==0||q===r){o=o*10+m
if(o<=255){++q
continue}A.iQ("each part must be in the range 0..255",a,r)}A.iQ("parts must not have leading zeros",a,r)}if(q===r){if(q===c)break
A.iQ(j,a,q)}l=p+1
k=e+p
d.$flags&2&&A.ay(d)
if(!(k<16))return A.e(d,k)
d[k]=o
if(n===46){if(l<4){++q
p=l
r=q
o=0
continue}break}if(q===c){if(l===4)return
break}A.iQ(j,a,q)
p=l}A.iQ("IPv4 address should contain exactly 4 parts",a,q)},
Ev(a,b,c){var s
if(b===c)throw A.f(A.aA("Empty IP address",a,b))
if(!(b>=0&&b<a.length))return A.e(a,b)
if(a.charCodeAt(b)===118){s=A.Ew(a,b,c)
if(s!=null)throw A.f(s)
return!1}A.Bw(a,b,c)
return!0},
Ew(a,b,c){var s,r,q,p,o,n="Missing hex-digit in IPvFuture address",m=u.v;++b
for(s=a.length,r=b;;r=q){if(r<c){q=r+1
if(!(r>=0&&r<s))return A.e(a,r)
p=a.charCodeAt(r)
if((p^48)<=9)continue
o=p|32
if(o>=97&&o<=102)continue
if(p===46){if(q-1===b)return new A.b9(n,a,q)
r=q
break}return new A.b9("Unexpected character",a,q-1)}if(r-1===b)return new A.b9(n,a,r)
return new A.b9("Missing '.' in IPvFuture address",a,r)}if(r===c)return new A.b9("Missing address in IPvFuture address, host, cursor",null,null)
for(;;){if(!(r>=0&&r<s))return A.e(a,r)
p=a.charCodeAt(r)
if(!(p<128))return A.e(m,p)
if((m.charCodeAt(p)&16)!==0){++r
if(r<c)continue
return null}return new A.b9("Invalid IPvFuture address character",a,r)}},
Bw(a2,a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0="an address must contain at most 8 parts",a1=new A.nd(a2)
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
continue}a1.$2("an IPv6 part can contain a maximum of 4 hex digits",m)}if(n>m){if(j===46){if(k){if(p<=6){A.Eu(a2,m,a4,s,p*2)
p+=2
n=a4
break}a1.$2(a0,m)}break}o=p*2
f=B.e.c9(l,8)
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
B.L.bn(s,a,16,s,b)
B.L.jD(s,b,a,0)}}return s},
hi(a,b,c,d,e,f,g){return new A.hh(a,b,c,d,e,f,g)},
BT(a){if(a==="http")return 80
if(a==="https")return 443
return 0},
ex(a,b,c){throw A.f(A.aA(c,a,b))},
FT(a,b){var s,r,q
for(s=a.length,r=0;r<s;++r){q=a[r]
if(B.a.t(q,"/")){s=A.ai("Illegal path character "+q)
throw A.f(s)}}},
xx(a,b){if(a!=null&&a===A.BT(b))return null
return a},
BX(a,b,c,d){var s,r,q,p,o,n,m,l,k
if(a==null)return null
if(b===c)return""
s=a.length
if(!(b>=0&&b<s))return A.e(a,b)
if(a.charCodeAt(b)===91){r=c-1
if(!(r>=0&&r<s))return A.e(a,r)
if(a.charCodeAt(r)!==93)A.ex(a,b,"Missing end `]` to match `[` in host")
q=b+1
if(!(q<s))return A.e(a,q)
p=""
if(a.charCodeAt(q)!==118){o=A.FU(a,q,r)
if(o<r){n=o+1
p=A.C2(a,B.a.Y(a,"25",n)?o+3:n,r,"%25")}}else o=r
m=A.Ev(a,q,o)
l=B.a.u(a,q,o)
return"["+(m?l.toLowerCase():l)+p+"]"}for(k=b;k<c;++k){if(!(k<s))return A.e(a,k)
if(a.charCodeAt(k)===58){o=B.a.aY(a,"%",b)
o=o>=b&&o<c?o:c
if(o<c){n=o+1
p=A.C2(a,B.a.Y(a,"25",n)?o+3:n,c,"%25")}else p=""
A.Bw(a,b,o)
return"["+B.a.u(a,b,o)+p+"]"}}return A.FX(a,b,c)},
FU(a,b,c){var s=B.a.aY(a,"%",b)
return s>=b&&s<c?s:c},
C2(a,b,c,d){var s,r,q,p,o,n,m,l,k,j,i,h=d!==""?new A.au(d):null
for(s=a.length,r=b,q=r,p=!0;r<c;){if(!(r>=0&&r<s))return A.e(a,r)
o=a.charCodeAt(r)
if(o===37){n=A.Aa(a,r,!0)
m=n==null
if(m&&p){r+=3
continue}if(h==null)h=new A.au("")
l=h.a+=B.a.u(a,q,r)
if(m)n=B.a.u(a,r,r+3)
else if(n==="%")A.ex(a,r,"ZoneID should not contain % anymore")
h.a=l+n
r+=3
q=r
p=!0}else if(o<127&&(u.v.charCodeAt(o)&1)!==0){if(p&&65<=o&&90>=o){if(h==null)h=new A.au("")
if(q<r){h.a+=B.a.u(a,q,r)
q=r}p=!1}++r}else{k=1
if((o&64512)===55296&&r+1<c){m=r+1
if(!(m<s))return A.e(a,m)
j=a.charCodeAt(m)
if((j&64512)===56320){o=65536+((o&1023)<<10)+(j&1023)
k=2}}i=B.a.u(a,q,r)
if(h==null){h=new A.au("")
m=h}else m=h
m.a+=i
l=A.A8(o)
m.a+=l
r+=k
q=r}}if(h==null)return B.a.u(a,b,c)
if(q<c){i=B.a.u(a,q,c)
h.a+=i}s=h.a
return s.charCodeAt(0)==0?s:s},
FX(a,b,c){var s,r,q,p,o,n,m,l,k,j,i,h,g=u.v
for(s=a.length,r=b,q=r,p=null,o=!0;r<c;){if(!(r>=0&&r<s))return A.e(a,r)
n=a.charCodeAt(r)
if(n===37){m=A.Aa(a,r,!0)
l=m==null
if(l&&o){r+=3
continue}if(p==null)p=new A.au("")
k=B.a.u(a,q,r)
if(!o)k=k.toLowerCase()
j=p.a+=k
i=3
if(l)m=B.a.u(a,r,r+3)
else if(m==="%"){m="%25"
i=1}p.a=j+m
r+=i
q=r
o=!0}else if(n<127&&(g.charCodeAt(n)&32)!==0){if(o&&65<=n&&90>=n){if(p==null)p=new A.au("")
if(q<r){p.a+=B.a.u(a,q,r)
q=r}o=!1}++r}else if(n<=93&&(g.charCodeAt(n)&1024)!==0)A.ex(a,r,"Invalid character")
else{i=1
if((n&64512)===55296&&r+1<c){l=r+1
if(!(l<s))return A.e(a,l)
h=a.charCodeAt(l)
if((h&64512)===56320){n=65536+((n&1023)<<10)+(h&1023)
i=2}}k=B.a.u(a,q,r)
if(!o)k=k.toLowerCase()
if(p==null){p=new A.au("")
l=p}else l=p
l.a+=k
j=A.A8(n)
l.a+=j
r+=i
q=r}}if(p==null)return B.a.u(a,b,c)
if(q<c){k=B.a.u(a,q,c)
if(!o)k=k.toLowerCase()
p.a+=k}s=p.a
return s.charCodeAt(0)==0?s:s},
A9(a,b,c){var s,r,q,p
if(b===c)return""
s=a.length
if(!(b<s))return A.e(a,b)
if(!A.BV(a.charCodeAt(b)))A.ex(a,b,"Scheme not starting with alphabetic character")
for(r=b,q=!1;r<c;++r){if(!(r<s))return A.e(a,r)
p=a.charCodeAt(r)
if(!(p<128&&(u.v.charCodeAt(p)&8)!==0))A.ex(a,r,"Illegal scheme character")
if(65<=p&&p<=90)q=!0}a=B.a.u(a,b,c)
return A.FS(q?a.toLowerCase():a)},
FS(a){if(a==="http")return"http"
if(a==="file")return"file"
if(a==="https")return"https"
if(a==="package")return"package"
return a},
C_(a,b,c){if(a==null)return""
return A.hj(a,b,c,16,!1,!1)},
BY(a,b,c,d,e,f){var s,r=e==="file",q=r||f
if(a==null)return r?"/":""
else s=A.hj(a,b,c,128,!0,!0)
if(s.length===0){if(r)return"/"}else if(q&&!B.a.E(s,"/"))s="/"+s
return A.FW(s,e,f)},
FW(a,b,c){var s=b.length===0
if(s&&!c&&!B.a.E(a,"/")&&!B.a.E(a,"\\"))return A.Ab(a,!s||c)
return A.dF(a)},
BZ(a,b,c,d){if(a!=null)return A.hj(a,b,c,256,!0,!1)
return null},
BW(a,b,c){if(a==null)return null
return A.hj(a,b,c,256,!0,!1)},
Aa(a,b,c){var s,r,q,p,o,n,m=u.v,l=b+2,k=a.length
if(l>=k)return"%"
s=b+1
if(!(s>=0&&s<k))return A.e(a,s)
r=a.charCodeAt(s)
if(!(l>=0))return A.e(a,l)
q=a.charCodeAt(l)
p=A.z7(r)
o=A.z7(q)
if(p<0||o<0)return"%"
n=p*16+o
if(n<127){if(!(n>=0))return A.e(m,n)
l=(m.charCodeAt(n)&1)!==0}else l=!1
if(l)return A.ah(c&&65<=n&&90>=n?(n|32)>>>0:n)
if(r>=97||q>=97)return B.a.u(a,b,b+3).toUpperCase()
return null},
A8(a){var s,r,q,p,o,n,m,l,k="0123456789ABCDEF"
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
for(o=0;--p,p>=0;q=128){n=B.e.iP(a,6*p)&63|q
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
o+=3}}return A.ft(s,0,null)},
hj(a,b,c,d,e,f){var s=A.C1(a,b,c,d,e,f)
return s==null?B.a.u(a,b,c):s},
C1(a,b,c,d,e,f){var s,r,q,p,o,n,m,l,k,j,i=null,h=u.v
for(s=!e,r=a.length,q=b,p=q,o=i;q<c;){if(!(q>=0&&q<r))return A.e(a,q)
n=a.charCodeAt(q)
if(n<127&&(h.charCodeAt(n)&d)!==0)++q
else{m=1
if(n===37){l=A.Aa(a,q,!1)
if(l==null){q+=3
continue}if("%"===l)l="%25"
else m=3}else if(n===92&&f)l="/"
else if(s&&n<=93&&(h.charCodeAt(n)&1024)!==0){A.ex(a,q,"Invalid character")
m=i
l=m}else{if((n&64512)===55296){k=q+1
if(k<c){if(!(k<r))return A.e(a,k)
j=a.charCodeAt(k)
if((j&64512)===56320){n=65536+((n&1023)<<10)+(j&1023)
m=2}}}l=A.A8(n)}if(o==null){o=new A.au("")
k=o}else k=o
k.a=(k.a+=B.a.u(a,p,q))+l
if(typeof m!=="number")return A.jN(m)
q+=m
p=q}}if(o==null)return i
if(p<c){s=B.a.u(a,p,c)
o.a+=s}s=o.a
return s.charCodeAt(0)==0?s:s},
C0(a){if(B.a.E(a,"."))return!0
return B.a.aF(a,"/.")!==-1},
dF(a){var s,r,q,p,o,n,m
if(!A.C0(a))return a
s=A.c([],t.s)
for(r=a.split("/"),q=r.length,p=!1,o=0;o<q;++o){n=r[o]
if(n===".."){m=s.length
if(m!==0){if(0>=m)return A.e(s,-1)
s.pop()
if(s.length===0)B.b.q(s,"")}p=!0}else{p="."===n
if(!p)B.b.q(s,n)}}if(p)B.b.q(s,"")
return B.b.C(s,"/")},
Ab(a,b){var s,r,q,p,o,n
if(!A.C0(a))return!b?A.BU(a):a
s=A.c([],t.s)
for(r=a.split("/"),q=r.length,p=!1,o=0;o<q;++o){n=r[o]
if(".."===n){if(s.length!==0&&B.b.ga5(s)!==".."){if(0>=s.length)return A.e(s,-1)
s.pop()}else B.b.q(s,"..")
p=!0}else{p="."===n
if(!p)B.b.q(s,n.length===0&&s.length===0?"./":n)}}if(s.length===0)return"./"
if(p)B.b.q(s,"")
if(!b){if(0>=s.length)return A.e(s,0)
B.b.j(s,0,A.BU(s[0]))}return B.b.C(s,"/")},
BU(a){var s,r,q,p=u.v,o=a.length
if(o>=2&&A.BV(a.charCodeAt(0)))for(s=1;s<o;++s){r=a.charCodeAt(s)
if(r===58)return B.a.u(a,0,s)+"%3A"+B.a.L(a,s+1)
if(r<=127){if(!(r<128))return A.e(p,r)
q=(p.charCodeAt(r)&8)===0}else q=!0
if(q)break}return a},
FY(a,b){if(a.jM("package")&&a.c==null)return A.Cm(b,0,b.length)
return-1},
FV(a,b){var s,r,q,p,o
for(s=a.length,r=0,q=0;q<2;++q){p=b+q
if(!(p<s))return A.e(a,p)
o=a.charCodeAt(p)
if(48<=o&&o<=57)r=r*16+o-48
else{o|=32
if(97<=o&&o<=102)r=r*16+o-87
else throw A.f(A.ae("Invalid URL encoding",null))}}return r},
Ac(a,b,c,d,e){var s,r,q,p,o=a.length,n=b
for(;;){if(!(n<c)){s=!0
break}if(!(n<o))return A.e(a,n)
r=a.charCodeAt(n)
if(r<=127)q=r===37
else q=!0
if(q){s=!1
break}++n}if(s)if(B.t===d)return B.a.u(a,b,c)
else p=new A.bF(B.a.u(a,b,c))
else{p=A.c([],t._)
for(n=b;n<c;++n){if(!(n<o))return A.e(a,n)
r=a.charCodeAt(n)
if(r>127)throw A.f(A.ae("Illegal percent encoding in URI",null))
if(r===37){if(n+3>o)throw A.f(A.ae("Truncated URI",null))
B.b.q(p,A.FV(a,n+1))
n+=2}else B.b.q(p,r)}}return d.cf(p)},
BV(a){var s=a|32
return 97<=s&&s<=122},
Bt(a,b,c){var s,r,q,p,o,n,m,l,k="Invalid MIME type",j=A.c([b-1],t._)
for(s=a.length,r=b,q=-1,p=null;r<s;++r){p=a.charCodeAt(r)
if(p===44||p===59)break
if(p===47){if(q<0){q=r
continue}throw A.f(A.aA(k,a,r))}}if(q<0&&r>b)throw A.f(A.aA(k,a,r))
while(p!==44){B.b.q(j,r);++r
for(o=-1;r<s;++r){if(!(r>=0))return A.e(a,r)
p=a.charCodeAt(r)
if(p===61){if(o<0)o=r}else if(p===59||p===44)break}if(o>=0)B.b.q(j,o)
else{n=B.b.ga5(j)
if(p!==44||r!==n+7||!B.a.Y(a,"base64",n+1))throw A.f(A.aA("Expecting '='",a,r))
break}}B.b.q(j,r)
m=r+1
if((j.length&1)===1)a=B.aV.jX(a,m,s)
else{l=A.C1(a,m,s,256,!0,!1)
if(l!=null)a=B.a.bk(a,m,s,l)}return new A.nb(a,j,c)},
Ck(a,b,c,d,e){var s,r,q,p,o,n='\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe3\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x0e\x03\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xea\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\n\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xeb\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\xeb\xeb\xeb\x8b\xeb\xeb\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\xeb\x83\xeb\xeb\x8b\xeb\x8b\xeb\xcd\x8b\xeb\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x92\x83\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\x8b\xeb\x8b\xeb\x8b\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xebD\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x12D\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\xe5\xe5\xe5\x05\xe5D\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe8\x8a\xe5\xe5\x05\xe5\x05\xe5\xcd\x05\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x8a\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05f\x05\xe5\x05\xe5\xac\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05\xe5\xe5\xe5\x05\xe5D\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\xe5\x8a\xe5\xe5\x05\xe5\x05\xe5\xcd\x05\xe5\x05\x05\x05\x05\x05\x05\x05\x05\x05\x8a\x05\x05\x05\x05\x05\x05\x05\x05\x05\x05f\x05\xe5\x05\xe5\xac\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7D\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\xe7\xe7\xe7\xe7\xe7\xe7\xcd\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\xe7\x07\x07\x07\x07\x07\x07\x07\x07\x07\xe7\xe7\xe7\xe7\xe7\xac\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7D\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\xe7\xe7\xe7\xe7\xe7\xe7\xcd\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\xe7\x8a\x07\x07\x07\x07\x07\x07\x07\x07\x07\x07\xe7\xe7\xe7\xe7\xe7\xac\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\x05\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\b\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x10\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x12\n\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\v\n\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xec\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\xec\xec\xec\f\xec\xec\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\f\xec\xec\xec\xec\f\xec\f\xec\xcd\f\xec\f\f\f\f\f\f\f\f\f\xec\f\f\f\f\f\f\f\f\f\f\xec\f\xec\f\xec\f\xed\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\xed\xed\xed\r\xed\xed\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\xed\xed\xed\xed\r\xed\r\xed\xed\r\xed\r\r\r\r\r\r\r\r\r\xed\r\r\r\r\r\r\r\r\r\r\xed\r\xed\r\xed\r\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xea\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x0f\xea\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe1\xe1\x01\xe1\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01\xe1\xe9\xe1\xe1\x01\xe1\x01\xe1\xcd\x01\xe1\x01\x01\x01\x01\x01\x01\x01\x01\x01\t\x01\x01\x01\x01\x01\x01\x01\x01\x01\x01"\x01\xe1\x01\xe1\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x11\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xe9\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\v\t\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\x13\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xeb\xeb\v\xeb\xeb\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\v\xeb\xea\xeb\xeb\v\xeb\v\xeb\xcd\v\xeb\v\v\v\v\v\v\v\v\v\xea\v\v\v\v\v\v\v\v\v\v\xeb\v\xeb\v\xeb\xac\xf5\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\xf5\x15\xf5\x15\x15\xf5\x15\x15\x15\x15\x15\x15\x15\x15\x15\x15\xf5\xf5\xf5\xf5\xf5\xf5'
for(s=a.length,r=b;r<c;++r){if(!(r<s))return A.e(a,r)
q=a.charCodeAt(r)^96
if(q>95)q=31
p=d*96+q
if(!(p<2112))return A.e(n,p)
o=n.charCodeAt(p)
d=o&31
B.b.j(e,o>>>5,r)}return d},
BL(a){if(a.b===7&&B.a.E(a.a,"package")&&a.c<=0)return A.Cm(a.a,a.e,a.f)
return-1},
Cm(a,b,c){var s,r,q,p
for(s=a.length,r=b,q=0;r<c;++r){if(!(r>=0&&r<s))return A.e(a,r)
p=a.charCodeAt(r)
if(p===47)return q!==0?r:-1
if(p===37||p===58)return-1
q|=p^46}return-1},
Gc(a,b,c){var s,r,q,p,o,n,m,l
for(s=a.length,r=b.length,q=0,p=0;p<s;++p){o=c+p
if(!(o<r))return A.e(b,o)
n=b.charCodeAt(o)
m=a.charCodeAt(p)^n
if(m!==0){if(m===32){l=n|m
if(97<=l&&l<=122){q=32
continue}}return-1}}return q},
hM:function hM(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
aV:function aV(a,b,c){this.a=a
this.b=b
this.c=c},
bX:function bX(a){this.a=a},
tn:function tn(){},
aj:function aj(){},
hz:function hz(a){this.a=a},
cx:function cx(){},
bD:function bD(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
e8:function e8(a,b,c,d,e,f){var _=this
_.e=a
_.f=b
_.a=c
_.b=d
_.c=e
_.d=f},
hW:function hW(a,b,c,d,e){var _=this
_.f=a
_.a=b
_.b=c
_.c=d
_.d=e},
fw:function fw(a){this.a=a},
iN:function iN(a){this.a=a},
cu:function cu(a){this.a=a},
hK:function hK(a){this.a=a},
ij:function ij(){},
fr:function fr(){},
jf:function jf(a){this.a=a},
b9:function b9(a,b,c){this.a=a
this.b=b
this.c=c},
o:function o(){},
R:function R(a,b,c){this.a=a
this.b=b
this.$ti=c},
an:function an(){},
E:function E(){},
jz:function jz(){},
n_:function n_(){this.b=this.a=0},
au:function au(a){this.a=a},
nd:function nd(a){this.a=a},
hh:function hh(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.y=_.x=_.w=$},
nb:function nb(a,b,c){this.a=a
this.b=b
this.c=c},
by:function by(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=null},
j2:function j2(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.y=_.x=_.w=$},
ih:function ih(a){this.a=a},
b4(a){var s
if(typeof a=="function")throw A.f(A.ae("Attempting to rewrap a JS function.",null))
s=function(b,c){return function(d){return b(c,d,arguments.length)}}(A.G9,a)
s[$.jV()]=a
return s},
G8(a){return t.c.a(a).$0()},
G9(a,b,c){t.c.a(a)
if(A.I(c)>=1)return a.$1(b)
return a.$0()},
Ga(a,b,c,d,e){t.c.a(a)
A.I(e)
if(e>=3)return a.$3(b,c,d)
if(e===2)return a.$2(b,c)
if(e===1)return a.$1(b)
return a.$0()},
Cf(a){return a==null||A.dH(a)||typeof a=="number"||typeof a=="string"||t.jx.b(a)||t.ev.b(a)||t.nn.b(a)||t.m6.b(a)||t.hM.b(a)||t.jK.b(a)||t.mC.b(a)||t.pk.b(a)||t.kI.b(a)||t.lo.b(a)||t.fW.b(a)},
zc(a){if(A.Cf(a))return a
return new A.zd(new A.fP(t.mp)).$1(a)},
jM(a,b,c){return c.a(a[b])},
Gb(a,b,c,d){return d.a(a[b](c))},
d0(a,b){var s=new A.W($.V,b.i("W<0>")),r=new A.aD(s,b.i("aD<0>"))
a.then(A.dI(new A.zg(r,b),1),A.dI(new A.zh(r),1))
return s},
zd:function zd(a){this.a=a},
zg:function zg(a,b){this.a=a
this.b=b},
zh:function zh(a){this.a=a},
X:function X(){},
lE:function lE(a){this.a=a},
lF:function lF(a){this.a=a},
lG:function lG(a,b){this.a=a
this.b=b},
lH:function lH(a){this.a=a},
it:function it(a,b){this.a=a
this.b=b},
hC:function hC(){},
eK:function eK(){},
lw:function lw(){},
lx:function lx(){},
ly:function ly(){},
Co(a,b){var s
if(t.m.b(a)&&"AbortError"===A.l(a.name))return new A.it("Request aborted by `abortTrigger`",b.b)
if(!(a instanceof A.d6)){s=J.bC(a)
if(B.a.E(s,"TypeError: "))s=B.a.L(s,11)
a=new A.d6(s,b.b)}return a},
Ci(a,b,c){A.AW(A.Co(a,c),b)},
G6(a,b){return new A.fU(new A.xN(a,b),t.e6)},
eA(a,b,c){return A.GU(a,b,c)},
GU(a0,a1,a2){var s=0,r=A.C(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e,d,c,b,a
var $async$eA=A.D(function(a3,a4){if(a3===1){o.push(a4)
s=p}for(;;)switch(s){case 0:d={}
c=A.L(a1.body)
b=c==null?null:A.i(c.getReader())
s=b==null?3:4
break
case 3:s=5
return A.n(a2.d1(),$async$eA)
case 5:s=1
break
case 4:d.a=null
d.b=d.c=!1
a2.sk8(new A.yf(d))
a2.sjZ(new A.yg(d,b,a0))
c=t.hD,k=a2.$ti.c,j=t.m,i=t.cU,h=t.ou
case 6:n=null
p=9
s=12
return A.n(A.d0(A.i(b.read()),j),$async$eA)
case 12:n=a4
p=2
s=11
break
case 9:p=8
a=o.pop()
m=A.ad(a)
l=A.aX(a)
s=!d.c?13:14
break
case 13:d.b=!0
c=A.Co(m,a0)
k=t.fw.a(l)
j=a2.b
if(j>=4)A.a_(a2.cM())
if((j&1)!==0){j=a2.gca()
j.i2(c,k==null?B.S:k)}s=15
return A.n(a2.d1(),$async$eA)
case 15:case 14:s=7
break
s=11
break
case 8:s=2
break
case 11:if(A.ab(n.done)){a2.jo()
s=7
break}else{f=n.value
f.toString
f=k.a(c.a(f))
e=a2.b
if(e>=4)A.a_(a2.cM())
if((e&1)!==0)a2.gca().i4(f)}f=a2.b
s=((f&1)!==0?(a2.gca().e&4)!==0:(f&2)===0)?16:17
break
case 16:f=d.a
s=18
return A.n((f==null?d.a=new A.aD(new A.W($.V,i),h):f).a,$async$eA)
case 18:case 17:if((a2.b&1)===0){s=7
break}s=6
break
case 7:case 1:return A.A(q,r)
case 2:return A.z(o.at(-1),r)}})
return A.B($async$eA,r)},
hD:function hD(a){this.c=a},
lz:function lz(a){this.a=a},
xN:function xN(a,b){this.a=a
this.b=b},
yf:function yf(a){this.a=a},
yg:function yg(a,b,c){this.a=a
this.b=b
this.c=c},
dR:function dR(a){this.a=a},
lD:function lD(a){this.a=a},
DD(a,b){return new A.d6(a,b)},
d6:function d6(a,b){this.a=a
this.b=b},
Ei(a,b){var s=new Uint8Array(0),r=$.CR()
if(!r.b.test(a))A.a_(A.hx(a,"method","Not a valid method"))
r=t.N
return new A.is(B.t,s,a,b,A.dg(new A.lw(),new A.lx(),r,r))},
is:function is(a,b,c,d,e){var _=this
_.x=a
_.y=b
_.a=c
_.b=d
_.r=e
_.w=!1},
mU(a){var s=0,r=A.C(t.cD),q,p,o,n,m,l,k,j
var $async$mU=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:s=3
return A.n(a.w.he(),$async$mU)
case 3:p=c
o=a.b
n=a.a
m=a.e
l=a.c
k=A.Ax(p)
j=p.length
k=new A.iu(k,n,o,l,j,m,!1,!0)
k.eP(o,j,m,!1,!0,l,n)
q=k
s=1
break
case 1:return A.A(q,r)}})
return A.B($async$mU,r)},
Gd(a){var s=a.h(0,"content-type")
if(s!=null)return A.B8(s)
return A.mF("application","octet-stream",null)},
iu:function iu(a,b,c,d,e,f,g,h){var _=this
_.w=a
_.a=b
_.b=c
_.c=d
_.d=e
_.e=f
_.f=g
_.r=h},
fs:function fs(){},
iH:function iH(a,b,c,d,e,f,g,h){var _=this
_.w=a
_.a=b
_.b=c
_.c=d
_.d=e
_.e=f
_.f=g
_.r=h},
DC(a){return A.l(a).toLowerCase()},
eN:function eN(a,b,c){this.a=a
this.c=b
this.$ti=c},
B8(a){return A.I9("media type",a,new A.mG(a),t.br)},
mF(a,b,c){var s=t.N
if(c==null)s=A.v(s,s)
else{s=new A.eN(A.Hd(),A.v(s,t.q),t.kj)
s.v(0,c)}return new A.e4(a.toLowerCase(),b.toLowerCase(),new A.dt(s,t.ph))},
e4:function e4(a,b,c){this.a=a
this.b=b
this.c=c},
mG:function mG(a){this.a=a},
mI:function mI(a){this.a=a},
mH:function mH(){},
Hy(a){var s
a.fX($.Dd(),"quoted string")
s=a.geq().h(0,0)
return A.Av(B.a.u(s,1,s.length-1),$.Dc(),t.jt.a(t.po.a(new A.yT())),null)},
yT:function yT(){},
eQ:function eQ(a,b,c){var _=this
_.c=$
_.d=null
_.c$=a
_.a$=b
_.b$=c},
j_:function j_(){},
Ej(a,b){var s=new A.iv(a,A.c([],t.W)),r=b==null?A.ig(A.i(a.childNodes)):b,q=t.m
r=A.S(r,q)
s.y$=r
r=A.a0(r,q)
s.e=r==null?null:A.L(r.previousSibling)
return s},
DQ(a,b,c){var s=new A.hS(b,c)
s.hV(a,b,c)
return s},
lu(a,b,c){if(c==null){if(!A.ab(a.hasAttribute(b)))return
a.removeAttribute(b)}else{if(A.a4(a.getAttribute(b))===c)return
a.setAttribute(b,c)}},
bI:function bI(){},
hP:function hP(a){var _=this
_.d=$
_.e=null
_.y$=a
_.c=_.b=_.a=null},
lO:function lO(a){this.a=a},
lP:function lP(){},
lQ:function lQ(a,b,c){this.a=a
this.b=b
this.c=c},
hQ:function hQ(){var _=this
_.d=$
_.c=_.b=_.a=null},
lR:function lR(){},
bH:function bH(a,b){var _=this
_.d=a
_.e=!1
_.r=_.f=null
_.y$=b
_.c=_.b=_.a=null},
iv:function iv(a,b){var _=this
_.d=a
_.e=$
_.y$=b
_.c=_.b=_.a=null},
ck:function ck(){},
cg:function cg(){},
hS:function hS(a,b){this.a=a
this.b=b
this.c=null},
lX:function lX(a){this.a=a},
j8:function j8(){},
j9:function j9(){},
ja:function ja(){},
jb:function jb(){},
ju:function ju(){},
jv:function jv(){},
GP(a){var s,r,q=a.CW
if(q==null)s=null
else{q=q.d$
q.toString
s=q}while(s instanceof A.bI){r=s.gaq()
q=r instanceof $.zy()
if(q)return r
s=s.a}return null},
GQ(a,b){var s,r
if(b!=null){s=A.i(A.i(v.G.document).createRange())
s.selectNodeContents(b)
return A.ig(A.i(A.i(s.createContextualFragment(a)).childNodes))}r=A.i(A.i(v.G.document).createElement("template"))
r.innerHTML=a
return A.ig(A.i(A.i(r.content).childNodes))},
ir:function ir(a,b){this.c=a
this.a=b},
h0:function h0(a,b){this.b=a
this.a=b},
jt:function jt(a,b,c,d,e,f){var _=this
_.d$=a
_.e$=b
_.f$=c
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
jc:function jc(a){var _=this
_.d=a
_.c=_.b=_.a=null},
o8:function o8(){},
j0:function j0(a){this.a=a},
jE:function jE(){},
nQ:function nQ(){},
B9(a){if(a==1/0||a==-1/0)return B.e.m(a).toLowerCase()
return B.e.b1(a)===a?B.e.m(B.e.am(a)):B.e.m(a)},
hb:function hb(){},
tm:function tm(a,b){this.a=a
this.b=b},
x1:function x1(a,b){this.a=a
this.b=b},
Gk(a,b){var s=t.N
return a.jS(0,new A.xU(b),s,s)},
iJ:function iJ(){},
iK:function iK(){},
jA:function jA(){},
xU:function xU(a){this.a=a},
jB:function jB(){},
hw:function hw(){},
iW:function iW(){},
fo:function fo(a,b){this.a=a
this.b=b},
ix:function ix(){},
mW:function mW(a,b){this.a=a
this.b=b},
FF(a){var s=A.hU(t.R),r=($.b0+1)%16777215
$.b0=r
return new A.h3(null,!1,!1,s,r,a,B.H)},
lK(a,b){if(A.bB(a)!==A.bB(b)||!J.j(a.a,b.a))return!1
if(a instanceof A.cJ&&a.b!==t.J.a(b).b)return!1
return!0},
DO(a,b){var s,r=t.R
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
Fo(a){a.bI()
a.b5(A.z3())},
hE:function hE(a,b){var _=this
_.a=a
_.c=_.b=!1
_.d=b
_.e=null},
lA:function lA(a,b){this.a=a
this.b=b},
eL:function eL(){},
cJ:function cJ(a,b,c,d,e,f,g){var _=this
_.b=a
_.d=b
_.e=c
_.f=d
_.r=e
_.w=f
_.a=g},
hO:function hO(a,b,c,d,e,f,g){var _=this
_.ry=null
_.d$=a
_.e$=b
_.f$=c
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
ee:function ee(a,b){this.b=a
this.a=b},
iM:function iM(a,b,c,d,e,f){var _=this
_.d$=a
_.e$=b
_.f$=c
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
dd:function dd(a,b){this.b=a
this.a=b},
ji:function ji(a,b,c,d,e,f,g){var _=this
_.d$=a
_.e$=b
_.f$=c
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
hJ:function hJ(){},
h2:function h2(a,b,c){this.b=a
this.c=b
this.a=c},
h3:function h3(a,b,c,d,e,f,g){var _=this
_.d$=a
_.e$=b
_.f$=c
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
a6:function a6(){},
em:function em(a,b){this.a=a
this.b=b},
O:function O(){},
lT:function lT(a){this.a=a},
lU:function lU(){},
lV:function lV(a){this.a=a},
lW:function lW(a,b){this.a=a
this.b=b},
lS:function lS(){},
cK:function cK(a,b){this.a=null
this.b=a
this.c=b},
jn:function jn(a){this.a=a},
wc:function wc(a){this.a=a},
e0:function e0(){},
i7:function i7(){},
bo:function bo(a,b){this.a=a
this.$ti=b},
f5:function f5(){},
fb:function fb(){},
e5:function e5(){},
e3:function e3(){},
bx:function bx(){},
cv:function cv(){},
b2:function b2(){},
iE:function iE(a,b,c,d){var _=this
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
ec:function ec(){},
iF:function iF(a,b,c){var _=this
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
Cg(a){return a},
Cp(a,b){var s,r,q,p,o,n,m,l
for(s=b.length,r=1;r<s;++r){if(b[r]==null||b[r-1]!=null)continue
for(;s>=1;s=q){q=s-1
if(b[q]!=null)break}p=new A.au("")
o=a+"("
p.a=o
n=A.F(b)
m=n.i("dp<1>")
l=new A.dp(b,0,s,m)
l.hY(b,0,s,n.c)
m=o+new A.Y(l,m.i("a(Q.E)").a(new A.yr()),m.i("Y<Q.E,a>")).C(0,", ")
p.a=m
p.a=m+("): part "+(r-1)+" was null, but part "+r+" was not.")
throw A.f(A.ae(p.m(0),null))}},
lL:function lL(a){this.a=a},
lM:function lM(){},
lN:function lN(){},
yr:function yr(){},
dX:function dX(){},
ik(a,b){var s,r,q,p,o,n,m=b.hq(a)
b.bg(a)
if(m!=null)a=B.a.L(a,m.length)
s=t.s
r=A.c([],s)
q=A.c([],s)
s=a.length
if(s!==0){if(0>=s)return A.e(a,0)
p=b.aZ(a.charCodeAt(0))}else p=!1
if(p){if(0>=s)return A.e(a,0)
B.b.q(q,a[0])
o=1}else{B.b.q(q,"")
o=0}for(n=o;n<s;++n)if(b.aZ(a.charCodeAt(n))){B.b.q(r,B.a.u(a,o,n))
B.b.q(q,a[n])
o=n+1}if(o<s){B.b.q(r,B.a.L(a,o))
B.b.q(q,"")}return new A.mN(b,m,r,q)},
mN:function mN(a,b,c,d){var _=this
_.a=a
_.b=b
_.d=c
_.e=d},
Bb(a){return new A.il(a)},
il:function il(a){this.a=a},
Er(){var s,r,q,p,o,n,m,l,k=null
if(A.nc().gan()!=="file")return $.hr()
if(!B.a.aE(A.nc().gaG(),"/"))return $.hr()
s=A.C_(k,0,0)
r=A.BX(k,0,0,!1)
q=A.BZ(k,0,0,k)
p=A.BW(k,0,0)
o=A.xx(k,"")
if(r==null)if(s.length===0)n=o!=null
else n=!0
else n=!1
if(n)r=""
n=r==null
m=!n
l=A.BY("a/b",0,3,k,"",m)
if(n&&!B.a.E(l,"/"))l=A.Ab(l,m)
else l=A.dF(l)
if(A.hi("",s,n&&B.a.E(l,"//")?"":r,o,l,q,p).eE()==="a\\b")return $.jW()
return $.CT()},
n4:function n4(){},
io:function io(a,b,c){this.d=a
this.e=b
this.f=c},
iS:function iS(a,b,c,d){var _=this
_.d=a
_.e=b
_.f=c
_.r=d},
iU:function iU(a,b,c,d){var _=this
_.d=a
_.e=b
_.f=c
_.r=d},
zI(a,b){if(b<0)A.a_(A.aS("Offset may not be negative, was "+b+"."))
else if(b>a.c.length)A.a_(A.aS("Offset "+b+u.s+a.gk(0)+"."))
return new A.hT(a,b)},
mY:function mY(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.d=null},
hT:function hT(a,b){this.a=a
this.b=b},
en:function en(a,b,c){this.a=a
this.b=b
this.c=c},
DS(a,b){var s=A.DT(A.c([A.Fk(a,!0)],t.g7)),r=new A.ml(b).$0(),q=B.e.m(B.b.ga5(s).b+1),p=A.DU(s)?0:3,o=A.F(s)
return new A.m1(s,r,null,1+Math.max(q.length,p),new A.Y(s,o.i("d(1)").a(new A.m3()),o.i("Y<1,d>")).bP(0,B.aU),!A.HO(new A.Y(s,o.i("E?(1)").a(new A.m4()),o.i("Y<1,E?>"))),new A.au(""))},
DU(a){var s,r,q
for(s=0;s<a.length-1;){r=a[s];++s
q=a[s]
if(r.b+1!==q.b&&J.j(r.c,q.c))return!1}return!0},
DT(a){var s,r,q=A.HG(a,new A.m6(),t.C,t.K)
for(s=A.r(q),r=new A.bJ(q,q.r,q.e,s.i("bJ<2>"));r.l();)J.AH(r.d,new A.m7())
s=s.i("aC<1,2>")
r=s.i("db<o.E,bp>")
s=A.S(new A.db(new A.aC(q,s),s.i("o<bp>(o.E)").a(new A.m8()),r),r.i("o.E"))
return s},
Fk(a,b){var s=new A.wb(a).$0()
return new A.aH(s,!0,null)},
Fm(a){var s,r,q,p,o,n,m=a.gai()
if(!B.a.t(m,"\r\n"))return a
s=a.gG().ga9()
for(r=m.length-1,q=0;q<r;++q)if(m.charCodeAt(q)===13&&m.charCodeAt(q+1)===10)--s
r=a.gI()
p=a.gW()
o=a.gG().ga_()
p=A.iA(s,a.gG().ga7(),o,p)
o=A.a9(m,"\r\n","\n")
n=a.gaz()
return A.mZ(r,p,o,A.a9(n,"\r\n","\n"))},
Fn(a){var s,r,q,p,o,n,m
if(!B.a.aE(a.gaz(),"\n"))return a
if(B.a.aE(a.gai(),"\n\n"))return a
s=B.a.u(a.gaz(),0,a.gaz().length-1)
r=a.gai()
q=a.gI()
p=a.gG()
if(B.a.aE(a.gai(),"\n")){o=A.yY(a.gaz(),a.gai(),a.gI().ga7())
o.toString
o=o+a.gI().ga7()+a.gk(a)===a.gaz().length}else o=!1
if(o){r=B.a.u(a.gai(),0,a.gai().length-1)
if(r.length===0)p=q
else{o=a.gG().ga9()
n=a.gW()
m=a.gG().ga_()
p=A.iA(o-1,A.BH(s),m-1,n)
q=a.gI().ga9()===a.gG().ga9()?p:a.gI()}}return A.mZ(q,p,r,s)},
Fl(a){var s,r,q,p,o
if(a.gG().ga7()!==0)return a
if(a.gG().ga_()===a.gI().ga_())return a
s=B.a.u(a.gai(),0,a.gai().length-1)
r=a.gI()
q=a.gG().ga9()
p=a.gW()
o=a.gG().ga_()
p=A.iA(q-1,s.length-B.a.co(s,"\n")-1,o-1,p)
return A.mZ(r,p,s,B.a.aE(a.gaz(),"\n")?B.a.u(a.gaz(),0,a.gaz().length-1):a.gaz())},
BH(a){var s,r=a.length
if(r===0)return 0
else{s=r-1
if(!(s>=0))return A.e(a,s)
if(a.charCodeAt(s)===10)return r===1?0:r-B.a.dg(a,"\n",r-2)-1
else return r-B.a.co(a,"\n")-1}},
m1:function m1(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
ml:function ml(a){this.a=a},
m3:function m3(){},
m2:function m2(){},
m4:function m4(){},
m6:function m6(){},
m7:function m7(){},
m8:function m8(){},
m5:function m5(a){this.a=a},
mm:function mm(){},
m9:function m9(a){this.a=a},
mg:function mg(a,b,c){this.a=a
this.b=b
this.c=c},
mh:function mh(a,b){this.a=a
this.b=b},
mi:function mi(a){this.a=a},
mj:function mj(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
me:function me(a,b){this.a=a
this.b=b},
mf:function mf(a,b){this.a=a
this.b=b},
ma:function ma(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
mb:function mb(a,b,c){this.a=a
this.b=b
this.c=c},
mc:function mc(a,b,c){this.a=a
this.b=b
this.c=c},
md:function md(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
mk:function mk(a,b,c){this.a=a
this.b=b
this.c=c},
aH:function aH(a,b,c){this.a=a
this.b=b
this.c=c},
wb:function wb(a){this.a=a},
bp:function bp(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
iA(a,b,c,d){if(a<0)A.a_(A.aS("Offset may not be negative, was "+a+"."))
else if(c<0)A.a_(A.aS("Line may not be negative, was "+c+"."))
else if(b<0)A.a_(A.aS("Column may not be negative, was "+b+"."))
return new A.bO(d,a,c,b)},
bO:function bO(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
iB:function iB(){},
iC:function iC(){},
En(a,b,c){return new A.ea(c,a,b)},
iD:function iD(){},
ea:function ea(a,b,c){this.c=a
this.a=b
this.b=c},
eb:function eb(){},
mZ(a,b,c,d){var s=new A.ct(d,a,b,c)
s.hX(a,b,c)
if(!B.a.t(d,c))A.a_(A.ae('The context line "'+d+'" must contain "'+c+'".',null))
if(A.yY(d,c,a.ga7())==null)A.a_(A.ae('The span text "'+c+'" must start at column '+(a.ga7()+1)+' in a line within "'+d+'".',null))
return s},
ct:function ct(a,b,c,d){var _=this
_.d=a
_.a=b
_.b=c
_.c=d},
iI:function iI(a,b,c){this.c=a
this.a=b
this.b=c},
n3:function n3(a,b){var _=this
_.a=a
_.b=b
_.c=0
_.e=_.d=null},
BC(a,b,c,d,e){var s=A.H7(new A.to(c),t.m)
s=s==null?null:A.b4(s)
if(s!=null)a.addEventListener(b,s,!1)
return new A.fK(a,b,s,!1,e.i("fK<0>"))},
H7(a,b){var s=$.V
if(s===B.o)return a
return s.fR(a,b)},
zG:function zG(a,b){this.a=a
this.$ti=b},
fJ:function fJ(){},
jd:function jd(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.$ti=d},
fK:function fK(a,b,c,d,e){var _=this
_.b=a
_.c=b
_.d=c
_.e=d
_.$ti=e},
to:function to(a){this.a=a},
Bl(a){var s,r,q=t.N
q=A.v(q,q)
s=t.Y.a(a.h(0,"filter"))
s=(s==null?B.Q:s).gag()
s=s.gB(s)
while(s.l()){r=s.gp()
q.j(0,A.b(r.a),A.b(r.b))}s=A.H(a.h(0,"sort"))
r=a.h(0,"search")
return new A.fm(q,s,A.b(r==null?"":r))},
zD(a,b){var s=t.t,r=t.N,q=t.S
return new A.hv(a,b,B.aG,A.c([],s),new A.fm(A.v(r,r),A.c([],s),""),A.v(q,t.gv),A.c_(q),A.v(r,t.z),B.ac,A.v(r,t.x),A.c_(q),B.K,B.bv,A.c([],t.kU),A.c([],t.f7),A.c([],t.n7),A.zK(null,t.H),A.v(r,t.p))},
ke(a){var s,r,q,p
if(!A.ey(a)||a===0)return""
s=a*1000
if(s<-864e13||s>864e13)A.a_(A.ao(s,-864e13,864e13,"millisecondsSinceEpoch",null))
r=new A.aV(s,0,!1)
q=new A.aV(Date.now(),0,!1)
p=""+A.zS(r)+":"+B.a.bj(""+A.zT(r),2,"0")
return A.bw(r)===A.bw(q)&&A.cn(r)===A.cn(q)&&A.fi(r)===A.fi(q)?p:""+A.fi(r)+"."+A.cn(r)+". "+p},
bf(a){var s,r,q,p=A.b(a==null?"":a)
if(p==="run")return"Mappe rechnen"
if(p==="recalculate")return"Neu berechnen"
for(s=B.bL.gag(),s=s.gB(s);s.l();){r=s.gp()
q=r.a
if(B.a.E(p,q))return r.b+B.a.L(p,q.length)}return p},
AK(a5,a6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=null,d=B.a.D(a6),c=t.b2,b=A.c([],c),a=a5.c.b===B.i&&a5.ry==null?a5.ga1():e,a0=A.c([],t.s),a1=a==null,a2=A.H(a1?e:a.h(0,"columns")),a3=a2.length,a4=0
for(;a4<a2.length;a2.length===a3||(0,A.p)(a2),++a4)a0.push(A.l(a2[a4].h(0,"name")))
s=new A.ll(a0)
if(!a1&&!J.j(a.h(0,"kind"),"cells")){r=A.q("^(?:filter\\w*|nur)\\s+(.+?)\\s*(<=|>=|!=|=|<|>|enth\xe4lt)\\s*(.+)$",!1,!1,!1).X(d)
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
B.b.q(b,new A.at("Filtern: "+q+" "+A.b(p)+" "+A.b(a0[3]),"Zeilen",new A.lf(a2,a5,r)))}}o=A.q("^such\\w*\\s+(.+)$",!1,!1,!1).X(d)
if(o!=null){a0=o.b
if(1>=a0.length)return A.e(a0,1)
B.b.q(b,new A.at("Suchen: "+A.b(a0[1]),"Zeilen",new A.lg(a5,o)))}n=A.q("^([\\p{L}_][\\p{L}\\p{N}_]*)\\s*=\\s*(.+)$",!0,!1,!0).X(d)
if(n!=null){a0=n.b
if(1>=a0.length)return A.e(a0,1)
a2=a0[1]
a2.toString
m=s.$1(a2)
a2=a0.length
if(m==null){if(1>=a2)return A.e(a0,1)
a3=a0[1]
if(2>=a2)return A.e(a0,2)
a0=new A.at("Neue Spalte: "+A.b(a3)+" = "+A.b(a0[2]),"berechnet",new A.lh(a5,d))}else{if(2>=a2)return A.e(a0,2)
a0=new A.at("Formel f\xfcr "+m+": = "+A.b(a0[2]),"Spalte",new A.li(a5,m,n))}B.b.q(b,a0)}}l=A.c([],c)
k=new A.ls(new A.lr(l))
o=a5.gbT()
c=a1?e:a.h(0,"kind")
if(c==null)c="table"
a0=B.A.h(0,c)
c=a0==null?A.b(c):a0
k.$2(o.d,c)
k.$2(o.a,"")
c=o.b
c=c==null?e:c.a
if(c==null)c=B.bt
a0=c.length
a4=0
for(;a4<c.length;c.length===a0||(0,A.p)(c),++a4){a=c[a4]
for(a1=a.b,a2=a1.length,a3=a.a,j=0;j<a1.length;a1.length===a2||(0,A.p)(a1),++j)k.$2(a1[j].b,a3)}for(c=o.e,a0=c.length,a4=0;a4<c.length;c.length===a0||(0,A.p)(c),++a4){i=c[a4]
a1=i.r
if(a1!=null&&i.f!=="+"&&!i.x){a2=i.Q
if(a2==null)a2="Blatt"
B.b.q(l,new A.at("Gehe zu "+i.f,a2,a1))}}c=B.a.av(d.toLowerCase(),A.q("[^\\p{L}\\p{N}]+",!0,!1,!0))
a0=A.F(c)
a1=a0.i("t<1>")
h=A.S(new A.t(c,a0.i("u(1)").a(new A.lj()),a1),a1.i("o.E"))
g=new A.ln(d,h)
c=A.c([],t.n8)
for(a0=l.length,a4=0;a4<l.length;l.length===a0||(0,A.p)(l),++a4){m=l[a4]
f=g.$1(m.a)
if(A.ey(f))c.push(new A.x(f,m))}a0=A.c([],t.jb)
for(c=A.ba(c,0,t.hP),a1=J.a3(c.a),a2=c.b,c=new A.aa(a1,a2,A.r(c).i("aa<1>"));c.l();){a3=c.c
a3=a3>=0?new A.x(a2+a3,a1.gp()):A.a_(A.ag())
r=a3.b
a0.push(new A.at(r.a,a3.a,r.b))}B.b.aJ(a0,new A.lk())
c=A.S(b,t.c4)
for(a1=a0.length,a4=0;a4<a0.length;a0.length===a1||(0,A.p)(a0),++a4)c.push(a0[a4].c)
return A.aE(c,0,A.b6(10,"count",t.S),A.F(c).c).b3(0)},
Dq(a){return new A.aB(null,null,null,!0,"k",new A.kz(a),"",new A.kA(a),"Befehl \u2026 (Strg/\u2318 K)","Tippen, was geschehen soll: \xbbsortieren menge\xab, \xbbfilter region = nord\xab, \xbbgruppieren region\xab, \xbbbetrag = menge*preis\xab, \xbbsuche m\xfcller\xab, der Name einer Tabelle, eines Knopfs \u2026",!1,!1,!0)},
Dy(a,b,c,d,e){var s,r,q=a.id
if(!B.a.E(B.a.bl(c),"=")){s=A.q("^\\(?pl\\.",!0,!1,!1)
r=B.a.bl(c)
s=s.b.test(r)}else s=!0
if(!s||B.a.D(c)===B.a.D(e)){if(q==null)return
s=a.k4
if(s!=null)s.bc()
a.sbU(null)
a.id=null
return a.J()}s=a.c.c
s.toString
a.id=new A.eu([d,s,b,c])
if((q==null?null:q.a[3])===c)return
A.AJ(a)
a.J()},
AJ(a){var s=a.k4
if(s!=null)s.bc()
a.k4=A.Bo(B.b6,new A.la(a))},
Du(a,b,c){var s=A.q("^=?\\s*\\(?pl\\.",!0,!1,!1),r=B.a.bl(c)
if(s.b.test(r))return'pl.col("'+b+'")'
s=!1
if(!a.gM()||A.c4(a,a.c.c)){r=A.q("^[A-Za-z_][A-Za-z0-9_]*$",!0,!1,!1)
if(r.b.test(b)){s=A.q("^[A-Za-z]{1,3}\\d+$",!0,!1,!1)
s=!s.b.test(b)}}return s?b:"[@["+b+"]]"},
AI(a,b){var s=a.k4
if(s!=null)s.bc()
a.sbU(null)
a.id=null
a.k2=new A.es(b.length,++a.k3,b)
a.J()},
Dx(a,b,c){var s,r,q,p,o,n,m,l,k
if(b==null)return B.aC
s=A.c([],t.fR)
for(r=c.length,q=0;q<c.length;c.length===r||(0,A.p)(c),++q){p=c[q]
o=A.q("(?<![\\p{L}\\p{N}_])"+A.At(p)+"(?![\\p{L}\\p{N}_])",!0,!1,!0).X(b)
n=o==null?null:o.b.index
if(n!=null)B.b.q(s,new A.x(n,p))}B.b.aJ(s,new A.l9())
r=A.v(t.N,t.S)
for(o=A.ba(s,0,t.bP),m=J.a3(o.a),l=o.b,o=new A.aa(m,l,A.r(o).i("aa<1>"));o.l();){k=o.c
k=k>=0?new A.x(l+k,m.gp()):A.a_(A.ag())
r.j(0,k.b.b,B.e.ak(k.a,6))}return r},
Dv(a,b){var s,r,q,p,o,n,m,l,k=null,j=a.id
j.toString
s=a.k1
r=s==null?k:s.a
s=r===j.a[3]?s:k
r=s==null
q=k
if(!r){p=s.b
if(!(p==null)){o=A.r(p).i("df<2>")
o=A.zW(new A.df(p,o),6,o.i("o.E"))
p=A.r(o)
p=A.f9(o,p.i("a(o.E)").a(A.I8()),p.i("o.E"),t.N)
p=A.S(p,A.r(p).i("o.E"))
q=p}}p=A.c([B.dc],t.T)
if(r)p.push(B.ee)
else{o=s.c
if(o!=null){n=A.jR(o)
m=B.b.gA(B.a.av(n,A.q("(?<=[.;:])\\s",!0,!1,!1)))
l=m.length
if(l<=90)n=l<n.length?m+" \u2026":m
else n=B.a.ks(B.a.u(m,0,90))+" \u2026"
p.push(new A.m("So nicht: "+n,B.r,A.jR(o),k))}else if(q==null)p.push(B.dL)
else{if(q.length===0)o="keine Zeilen"
else{o=B.b.C(q," \xb7 ")
o+=s.b.a>6?" \u2026":""}p.push(new A.m(o,B.U,u.m,k))}}p.push(new A.k("take",k,k,B.d,k,"\u2713 \xdcbernehmen",(r?k:s.c)!=null?k:new A.kT(a,j),"Enter",!1,!1,k,k,B.c))
p.push(new A.k("discard",k,k,B.d,k,"\u2715 Verwerfen",new A.kU(a,b),"Esc",!1,!1,k,k,B.c))
return p},
kh(a,b){return a.n(new A.ki(a,b))},
dN(a){return A.Ds(a)},
Ds(a){var s=0,r=A.C(t.H),q,p=2,o=[],n,m,l,k,j,i,h,g
var $async$dN=A.D(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:j=a.db
i=a.ga1()
if(a.ok!=="card"||j==null||i==null||J.j(i.h(0,"kind"),"cells")||!B.b.aW(A.H(i.h(0,"columns")),new A.kR(j))){a.se9(null)
s=1
break}m=A.Bl(a.y.geJ())
m.a.O(0,j)
n=m
p=4
l=a.p1
l=l==null?null:l.h(0,"column")
if(!J.j(l,j))a.rx=""
l=a.c
g=a
s=7
return A.n(a.a.$2("profile",A.h(["store",l.a,"region",l.c,"column",j,"view",n.gb6(),"most",50],t.N,t.z)),$async$dN)
case 7:g.se9(c)
p=2
s=6
break
case 4:p=3
h=o.pop()
a.se9(null)
s=6
break
case 3:s=2
break
case 6:case 1:return A.A(q,r)
case 2:return A.z(o.at(-1),r)}})
return A.B($async$dN,r)},
Dp(b5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=null,b0="value",b1="kind",b2="number",b3=b5.p1,b4=b5.db
if(b3==null||b4==null||!J.j(b3.h(0,"column"),b4))return B.bf
s=b5.y.a.h(0,b4)
r=B.a.D(s==null?"":s)
q=A.CG(r)
if(q==null)if(r.toLowerCase()==="leer"){s=A.c([null],t.o)
q=s}else{s=B.a.E(r,"=")&&!B.a.E(r,"==")?A.c([B.a.D(B.a.L(r,1))],t.o):a9
q=s}p=new A.kv(q,new A.ku(),r,b5,b4)
o=A.H(b3.h(0,"top"))
n=A.H(b3.h(0,"bins"))
s=t.P
m=A.S(o,s)
B.b.v(m,n)
l=B.b.aR(m,0,new A.km(),t.n)
k=A.I(b3.h(0,"empty"))
j=A.I(b3.h(0,"distinct"))
m=b5.ga1()
m=A.H(m==null?a9:m.h(0,"columns"))
i=A.F(m)
h=A.a0(new A.t(m,i.i("u(1)").a(new A.kn(b4)),i.i("t<1>")),s)
m=h==null
g=m?a9:h.h(0,"polars")
if(g==null)g=m?a9:h.h(0,"dtype")
f=A.jI(g)
if(f!=null){m=t.N
i=t.z
e=A.v(m,i)
for(d=o.length,c=0;c<o.length;o.length===d||(0,A.p)(o),++c){b=o[c]
e.j(0,A.b(b.h(0,b0)),b.h(0,"n"))}B.b.ac(o)
d=A.c([],t.t)
for(a=f.length,c=0;c<f.length;f.length===a||(0,A.p)(f),++c){b=f[c]
a0=e.h(0,b)
d.push(A.h(["value",b,"n",a0==null?0:a0],m,i))}B.b.v(o,d)}a1=B.a.D(b5.rx).toLowerCase()
m=a1.length===0
i=!m
if(i)B.b.kq(o,new A.ko(a1))
a2=m?A.aE(o,0,A.b6(12,"count",t.S),A.F(o).c).b3(0):o
e=A.c([new A.m(b4,B.p,a9,a9)],t.T)
if(A.dL(g).length!==0)e.push(new A.m(A.dL(g),B.h,a9,a9))
if(o.length>6||i)e.push(new A.aB(a9,a9,a9,!1,a9,a9,b5.rx,new A.kp(b5),"Werte suchen \u2026",a9,!1,!1,!1))
if(q!=null)e.push(new A.k("all.values",a9,a9,B.d,a9,"(Alle ausw\xe4hlen)",new A.kq(b5,b4),"Alle Werte zeigen",!1,!1,a9,a9,B.c))
i=A.b(b3.h(0,"count"))
d=k===0?"":" \xb7 "+k+" leer"
e.push(new A.m(i+" Werte \xb7 "+j+" verschiedene"+d,B.h,a9,a9))
if(J.j(b3.h(0,b1),b2)&&b3.h(0,"min")!=null)e.push(new A.m("von "+A.ax(b3.h(0,"min"))+" bis "+A.ax(b3.h(0,"max"))+" \xb7 Mittel "+A.ax(b3.h(0,"mean")),B.h,a9,a9))
for(i=a2.length,c=0;c<a2.length;a2.length===i||(0,A.p)(a2),++c){b=a2[c]
if(J.j(b3.h(0,b1),b2)){a3=B.a.D(A.b(b.h(0,b0)))
d=A.iq(a3,a9)
if(d==null)d=A.fj(a3)
d=A.ax(d==null?b.h(0,b0):d)}else d=A.jS(b.h(0,b0),g)
a3=B.a.D(A.b(b.h(0,b0)))
a4=A.iq(a3,a9)
if(a4==null)a4=A.fj(a3)
A:{if(a4!=null){a=J.j(b3.h(0,b1),b2)
a5=a4}else{a5=a9
a=!1}if(a){a=A.aW(a5)
break A}a=b.h(0,b0)
break A}e.push(p.$4(d,"= "+A.b(a),A.bq(b.h(0,"n")),l))}for(s=A.ba(n,0,s),i=J.a3(s.a),d=s.b,s=new A.aa(i,d,A.r(s).i("aa<1>"));s.l();){a=s.c
a=a>=0?new A.x(d+a,i.gp()):A.a_(A.ag())
a6=a.b
a0=A.ax(a6.h(0,"from"))
a7=A.ax(a6.h(0,"to"))
a8=A.aW(A.bq(a6.h(0,"from")))
a=a.a===n.length-1?"<=":"<"
e.push(p.$4(a0+" \u2013 "+a7,">= "+a8+" und "+a+" "+A.aW(A.bq(a6.h(0,"to"))),A.bq(a6.h(0,"n")),l))}s=!1
if(n.length===0)if(m){s=A.F(a2)
s=j>new A.t(a2,s.i("u(1)").a(new A.kr()),s.i("t<1>")).gk(0)}if(s){s=A.F(a2)
e.push(new A.m("\u2026 und "+(j-new A.t(a2,s.i("u(1)").a(new A.ks()),s.i("t<1>")).gk(0))+" weitere (suchen)",B.h,a9,a9))}if(k>0)e.push(p.$4("leer","leer",k,l))
if(r.length!==0)e.push(new A.k("unfilter",a9,a9,B.d,a9,"Filter l\xf6schen",new A.kt(b5,b4),a9,!1,!1,a9,a9,B.c))
return e},
dO(a,b,c){return A.Dt(a,b,c)},
Dt(a,b,c){var s=0,r=A.C(t.H),q=1,p=[],o,n,m,l,k,j
var $async$dO=A.D(function(d,e){if(d===1){p.push(e)
s=q}for(;;)switch(s){case 0:a.ry=b
a.sdq(null)
s=b!=null?2:3
break
case 2:q=5
n=a.c
m=c==null?n.c:c
j=a
s=8
return A.n(a.S("step",A.h(["store",n.a,"back",b,"region",m],t.N,t.z)),$async$dO)
case 8:j.sdq(e)
q=1
s=7
break
case 5:q=4
k=p.pop()
o=A.ad(k)
a.aa(A.b(o),!0)
a.ry=null
s=7
break
case 4:s=1
break
case 7:case 3:a.J()
return A.A(null,r)
case 1:return A.z(p.at(-1),r)}})
return A.B($async$dO,r)},
Dr(a8){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5=null,a6="by",a7=a8.w
a7=a7==null?a5:a7.h(0,"undo")
s=t.g
s.a(a7)
r=a7==null?B.l:a7
a7=a8.w
q=s.a(a7==null?a5:a7.h(0,"redo"))
if(q==null)q=B.l
a7=a8.w
p=new A.kP(A.H(a7==null?a5:a7.h(0,"steps")))
a7=a8.w
o=A.aP(a7==null?a5:a7.h(0,"kept"))
if(o==null)o=0
a7=a8.w
n=A.H(a7==null?a5:a7.h(0,"versions"))
a7=a8.w
m=A.H(a7==null?a5:a7.h(0,"journal"))
l=new A.kO()
a7=A.c([B.e1],t.T)
if(o>0){if(o<1e6)s=""+B.f.fT(o/1000)+" KB"
else s=o<1e9?""+B.f.am(o/1e6)+" MB":A.aW(B.f.am(o/1e8)/10)+" GB"
k=a8.w
k=J.j(k==null?a5:k.h(0,"copies"),!0)?" (jeder Stand eine ganze Kopie: dieses Laufwerk kann Dateien nicht teilen)":""
a7.push(new A.m("belegt "+s+k,B.h,a5,a5))}s=J.a8(r)
if(s.gH(r)&&J.d2(q))a7.push(B.eg)
k=t.z
j=A.ba(q,0,k)
j=A.S(j,A.r(j).i("o.E"))
i=A.F(j).i("cq<1>")
j=new A.cq(j,i)
j=new A.T(j,j.gk(0),i.i("T<Q.E>"))
i=i.i("Q.E")
while(j.l()){h={}
g=j.d
if(g==null)g=i.a(g)
h.a=h.b=null
h.b=g.a
f=g.b
h.a=f
a7.push(new A.k("redo.to",a5,a5,B.d,a5,"\u21b7 "+A.bf(f),new A.kI(h,a8),"Zur\xfcckgenommen. Klick: bis hierher wiederholen",!1,!0,a5,a5,B.h))}if(s.gV(r)||J.ht(q)){j=a8.ry==null
a7.push(new A.k("state.now",a5,a5,B.d,a5,"Stand von jetzt",j?a5:new A.kJ(a8),a5,j,!0,a5,a5,B.c))}for(k=A.ba(r,0,k),j=J.a3(k.a),i=k.b,k=new A.aa(j,i,A.r(k).i("aa<1>")),h=t.s,g=t.k,e=t.B;k.l();){d={}
c=k.c
c=c>=0?new A.x(i+c,j.gp()):A.a_(A.ag())
d.a=null
b=c.a
d.a=b
c=A.bf(c.b)
a=a8.ry
a0=s.gk(r)
a1=d.a
a7.push(new A.k(a5,a5,a5,B.d,a5,c,new A.kK(d,a8),"Zeigt den Stand nach diesem Schritt und was er ge\xe4ndert hat",a===b+1,!0,a5,new A.t(A.c([""+(a0-a1),p.$1(a1)],h),g.a(new A.kL()),e).C(0," \xb7 "),B.c))}a7.push(B.eb)
a7.push(new A.k("save.version",a5,a5,B.d,a5,"Version speichern \u2026",new A.kM(a8),"Den Stand von jetzt unter einem Namen behalten",!1,!1,a5,a5,B.c))
for(s=n.length,a2=0;a2<n.length;n.length===s||(0,A.p)(n),++a2){a3=n[a2]
k=A.b(a3.h(0,"name"))
j=A.c([],h)
if(A.b(a3.h(0,a6)).length!==0)j.push(A.b(a3.h(0,a6)))
j.push(A.ke(a3.h(0,"at")))
a7.push(new A.k("restore",a5,a5,B.d,a5,k,new A.kN(a8,a3),"Diese Version wiederherstellen",!1,!0,a5,B.b.C(j,", "),B.c))}if(m.length!==0)a7.push(B.e4)
for(s=m.length,a2=0;a2<m.length;m.length===s||(0,A.p)(m),++a2){a4=m[a2]
k=l.$1(a4)
j=A.c([],h)
if(A.b(a4.h(0,a6)).length!==0)j.push(A.b(a4.h(0,a6)))
j.push(A.ke(a4.h(0,"at")))
a7.push(new A.m(k,B.c,B.b.C(j,", "),a5))}return a7},
Dz(a){var s,r,q,p,o,n,m,l
if(J.j(a.h(0,"new"),!0))return"neu"
if(J.j(a.h(0,"gone"),!0))return"gel\xf6scht"
s=t.g
r=s.a(a.h(0,"added"))
if(r==null)r=B.l
q=s.a(a.h(0,"removed"))
if(q==null)q=B.l
s=A.aP(a.h(0,"after"))
if(s==null)s=0
p=A.aP(a.h(0,"before"))
o=s-(p==null?0:p)
n=A.aP(a.h(0,"count"))
if(n==null)n=0
s=A.c([],t.s)
p=J.a8(r)
if(p.gV(r)){m=p.gk(r)===1?"Spalte":"Spalten"
s.push(m+" "+p.C(r,", ")+" neu")}p=J.a8(q)
if(p.gV(q)){m=p.gk(q)===1?"Spalte":"Spalten"
s.push(m+" "+p.C(q,", ")+" weg")}if(o!==0){p=Math.abs(o)
m=p===1?"Zeile":"Zeilen"
l=o>0?"mehr":"weniger"
s.push(A.b(p)+" "+m+" "+l)}if(n>0){p=n===1?"Zelle":"Zellen"
s.push(A.b(n)+" "+p+" anders")}return B.b.C(s,", ")},
Dw(a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3=null,a4="cells",a5="name",a6=a7.to
a6.toString
s=a7.ry
s.toString
r=a7.w
r=r==null?a3:r.h(0,"undo")
q=t.g
q.a(r)
p=r==null?B.l:r
o=A.a4(a6.h(0,"region"))
r=t.Y.a(a6.h(0,"rows"))
n=r==null?a3:r.U(0,t.N,t.z)
if(n==null)n=A.v(t.N,t.z)
m=A.H(n.h(0,"rows"))
r=q.a(n.h(0,"index"))
if(r==null)r=B.l
l=J.bt(r,t.S)
k=A.H(a6.h(0,"tables"))
r=A.F(k)
q=t.P
j=A.a0(new A.t(k,r.i("u(1)").a(new A.kZ(o)),r.i("t<1>")),q)
r=t.z
i=A.v(t.bP,r)
h=A.H(j==null?a3:j.h(0,a4))
g=h.length
f=0
for(;f<h.length;h.length===g||(0,A.p)(h),++f){e=h[f]
i.j(0,new A.x(A.I(e.h(0,"row")),A.l(e.h(0,"column"))),e.h(0,"was"))}if(J.j(a6.h(0,"kind"),a4))d=B.bB
else{h=A.c([],t.s)
for(g=A.H(a6.h(0,"columns")),c=g.length,f=0;f<g.length;g.length===c||(0,A.p)(g),++f)h.push(A.l(g[f].h(0,a5)))
d=h}b=A.dG(n.h(0,"total"))
if(b==null)b=0
a=new A.l7(a7,p)
h=s-1
r=A.bf(A.eZ(p,h,r))
g=J.a8(p)
c=g.gk(p)
g=g.gk(p)
a0=s===1
a1=a0?a3:new A.l_(a7,a,s)
if(a0)h="Das ist der Stand von jetzt"
else{a0=s===2?"Schritt":"Schritte"
a0="Nimmt zur\xfcck, was danach kam: "+h+" "+a0+" (\xbbWiederholen\xab holt sie wieder)"
h=a0}a0=t.T
h=A.c([new A.m("Stand nach: "+r,B.q,a3,a3),new A.m("Schritt "+(c-s+1)+" von "+g+" \xb7 nur zum Ansehen",B.h,a3,a3),B.I,new A.k("back.here",a3,a3,B.d,a3,"Wiederherstellen",a1,h,!1,!1,a3,a3,B.c),new A.k("also.this",a3,a3,B.d,a3,"Diesen Schritt auch zur\xfccknehmen",new A.l0(a7,a,s),"Zur\xfcck zum Stand vor diesem Schritt",!1,!1,a3,a3,B.c),new A.k("now",a3,a3,B.d,a3,"Zum Stand von jetzt",new A.l1(a7),a3,!1,!1,a3,a3,B.c)],a0)
a1=A.c([B.ef],a0)
if(k.length===0)a1.push(B.dt)
for(r=k.length,f=0;f<k.length;k.length===r||(0,A.p)(k),++f){e=k[f]
if(J.j(e.h(0,"gone"),!0))a1.push(new A.m(A.b(e.h(0,a5))+": gel\xf6scht",B.h,a3,a3))
else a1.push(new A.k(a3,a3,a3,B.d,a3,A.b(e.h(0,a5))+": "+A.Dz(e),new A.l2(a7,s,e),a3,J.j(e.h(0,a5),o),!1,a3,a3,B.c))}if(i.a!==0)a1.push(B.e3)
s=A.c([new A.P(B.j,h,a3),new A.P(B.j,a1,a3)],a0)
if(o==null)s.push(B.cb)
else{r=A.c([],t.iT)
for(h=d.length,f=0;f<d.length;d.length===h||(0,A.p)(d),++f){a2=d[f]
if(J.j(a6.h(0,"kind"),a4))g=""
else{g=A.H(a6.h(0,"columns"))
c=A.F(g)
c=A.a0(new A.t(g,c.i("u(1)").a(new A.l3(a2)),c.i("t<1>")),q)
g=A.eH(c==null?a3:J.am(c,"dtype"))}r.push(new A.bG(a2,a3,a3,a3,a3,!1,B.d,g,B.x,!1,a3,"",new A.l4(),a3,a3,a3))}a6=m.length
q=A.c([],t.bZ)
for(h=d.length,f=0;f<d.length;d.length===h||(0,A.p)(d),++f)q.push(B.a5)
h=m.length
h=b>h?new A.k(a3,a3,a3,B.d,a3,"Die ersten "+h+" von "+b+" Zeilen",a3,a3,!1,!1,a3,a3,B.c):a3
s.push(A.zF(new A.l5(m,d,l,i),r,a3,a3,a3,q,!1,0,new A.l6(l),a3,h,a3,a3,a6,a3))}return s},
zX(a){var s=a.x,r=A.F(s)
return A.a0(new A.t(s,r.i("u(1)").a(new A.o3(a)),r.i("t<1>")),t.P)},
zY(a){var s=A.zX(a),r=A.I(s.h(0,"rows"))+5,q=A.I(s.h(0,"cols"))+2,p=a.fx
if(r<p)p=r
return new A.x(p,q<100?q:100)},
iY(a){var s=0,r=A.C(t.H),q,p,o
var $async$iY=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:if(A.zX(a)==null){s=1
break}p=a.c
o=a
s=3
return A.n(a.S("cells",A.h(["store",p.a,"sheet",p.c,"top",0,"left",0,"rows",A.zY(a).a,"cols",A.zY(a).b],t.N,t.z)),$async$iY)
case 3:o.skc(c)
case 1:return A.A(q,r)}})
return A.B($async$iY,r)},
EF(c8){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0=null,c1="name",c2="rows",c3="cols",c4="kind",c5={},c6=A.zX(c8),c7=c8.fr
if(c6==null||c7==null)return B.br
c5.a=null
s=A.zY(c8)
c5.a=s.a
r=s.b
q=t.gn
p=t.j
o=A.v(q,p)
for(n=J.bt(p.a(c7.h(0,"cells")),p),m=n.$ti,n=new A.T(n,n.gk(0),m.i("T<J.E>")),m=m.i("J.E");n.l();){l=n.d
if(l==null)l=m.a(l)
k=J.a8(l)
o.j(0,new A.x(A.I(k.h(l,0)),A.I(k.h(l,1))),l)}j=t.f.a(c7.h(0,"styles")).U(0,t.N,t.z)
n=A.c([],t.bh)
for(m=A.H(c6.h(0,"regions")),l=m.length,i=0;i<m.length;m.length===l||(0,A.p)(m),++i){h=m[i]
g=A.CJ(A.b(h.h(0,"ref")))
if(g!=null)n.push(new A.x(h,g))}f=A.v(q,q)
e=A.v(q,q)
for(q=J.bt(p.a(c7.h(0,"merges")),p),m=q.$ti,q=new A.T(q,q.gk(0),m.i("T<J.E>")),m=m.i("J.E");q.l();){l=q.d
if(l==null)l=m.a(l)
k=J.a8(l)
d=k.gk(l)===4
c=c0
b=c0
a=c0
if(d){a0=k.h(l,0)
A.I(a0)
a1=k.h(l,1)
A.I(a1)
a2=k.h(l,2)
A.I(a2)
a3=k.h(l,3)
A.I(a3)
a=a3
b=a2
c=a1
a4=a0}else a4=c0
if(!d)throw A.f(A.bn("Pattern matching error"))
if(typeof b!=="number")return b.bX()
if(typeof a4!=="number")return A.jN(a4)
if(typeof a!=="number")return a.bX()
if(typeof c!=="number")return A.jN(c)
e.j(0,new A.x(a4,c),new A.x(b-a4+1,a-c+1))
for(h=a4;h<=b;++h)for(l=h===a4,a5=c;a5<=a;++a5)if(!l||a5!==c)f.j(0,new A.x(h,a5),new A.x(a4,c))}a6=A.v(t.S,t.d)
for(q=J.bt(p.a(c7.h(0,"widths")),p),p=q.$ti,q=new A.T(q,q.gk(0),p.i("T<J.E>")),p=p.i("J.E");q.l();){m=q.d
if(m==null)m=p.a(m)
for(l=J.a8(m),a5=A.I(l.h(m,0));a5<=A.I(l.h(m,1));++a5)a6.j(0,a5,B.f.b1(A.bq(l.h(m,2))*7+5))}a7=new A.o1(n)
a8=c8.fy
q=a8==null
a9=q?c0:o.h(0,a8)
if(q)b0=c0
else{p=a7.$2(a8.a,a8.b)
b0=p==null?c0:p.a}b1=q?"":A.Al(a8.b)+(a8.a+1)
p=A.l(c6.h(0,c1))
m=A.b(c6.h(0,c2))
l=A.b(c6.h(0,c3))
k=t.T
b2=A.c([],k)
for(b3=n.length,i=0;i<n.length;n.length===b3||(0,A.p)(n),++i){h=n[i].a
b4=A.l(h.h(0,c1))
b5=c8.c
b6=A.l(h.h(0,c1))
b7=B.aB.h(0,h.h(0,c4))
if(b7==null)b7=B.c
b8=h.h(0,c4)
b9=B.A.h(0,b8)
b8=b9==null?A.b(b8):b9
b2.push(c8.iW(b4,new A.a2(b5.a,B.i,b6),b8+" "+A.b(h.h(0,"ref"))+" \u2013 in den Daten ansehen",b7))}p=A.c([B.dx,new A.m(p,B.q,c0,c0),new A.m(m+" Zeilen \xd7 "+l+" Spalten",B.h,c0,c0),new A.P(B.y,b2,c0)],k)
n=A.c([new A.m(b1,B.q,c0,c0),B.e6],k)
if(q)n.push(B.df)
else{if(a9==null)q=""
else{q=J.a8(a9)
if(q.h(a9,3)!=null){q=B.a.a0(A.b(q.h(a9,3)),A.q("^=",!0,!1,!1),"")
m=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
q="="+(m.b.test(q)||B.a.t(q,"pl.col(")?q:A.bA(q,c8.gah(),!0,!0))}else q=A.b(q.h(a9,2))}q=A.c([new A.aB(c0,c0,c0,!1,c0,c0,q,new A.nY(c8,c6,b1),"Wert oder =Formel, dann Enter",c0,!0,!0,!0)],k)
if(b0!=null){m=b0.h(0,c4)
l=B.A.h(0,m)
m=l==null?A.b(m):l
q.push(new A.P(B.y,A.c([new A.m(m+" ",B.h,c0,c0),c8.cU(A.l(b0.h(0,c1)),new A.a2(c8.c.a,B.i,A.l(b0.h(0,c1))))],k),c0))}B.b.v(n,q)}q=c5.a
m=A.I(c6.h(0,c2))
l=c5.a
m=m+5>l?new A.k(c0,c0,c0,B.d,c0,"weitere Zeilen laden ("+l+" von "+A.b(c6.h(0,c2))+")",new A.nZ(c5,c8),c0,!1,!1,c0,c0,B.c):c0
l=A.I(c6.h(0,c3))+2>r?"Gezeigt sind die ersten "+r+" von "+A.b(c6.h(0,c3))+" Spalten.":c0
return A.c([new A.P(B.j,p,c0),new A.P(B.Y,n,c0),new A.fp(q,r,A.I7(),new A.o_(a6),new A.o0(f,o,j,a7,e,a8,c8),a8,m,l)],k)},
of(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f="ref"
if(a.c.b===B.C){s=a.x
r=A.F(s)
q=A.a0(new A.t(s,r.i("u(1)").a(new A.og(a)),r.i("t<1>")),t.P)
if(q==null)return null
p=a.fy
for(s=A.H(q.h(0,"regions")),r=s.length,o=p==null,n=!o,m=0;m<s.length;s.length===r||(0,A.p)(s),++m){l=s[m]
k=A.CJ(A.b(l.h(0,f)))
j=!1
if(k!=null)if(n){i=p.a
h=k.a
if(i>=h[0])if(i<=h[2]){j=p.b
j=j>=h[1]&&j<=h[3]}}else j=!0
if(j){s=a.c.c
s.toString
return new A.x(s,A.b(l.h(0,f)))}}s=a.c.c
s.toString
return new A.x(s,o?"A1":A.Al(p.b)+(p.a+1))}g=a.ga1()
s=!0
if(g!=null){r=g.h(0,"sheet")
if(A.b(r==null?"":r).length!==0){s=g.h(0,f)
s=A.b(s==null?"":s).length===0}}if(s)return null
return new A.x(A.b(g.h(0,"sheet")),A.b(g.h(0,f)))},
Bx(a,b,c,d){a.e=!1
a.f=new A.cX([!0,d==null?A.A_(a):d,c,b])
a.J()},
EI(a,b,c){var s,r=B.a.a0(B.a.D(b),A.q("^=",!0,!1,!1),""),q=A.a9(r,"$",""),p=B.a.co(q,"!")
if(p<0)return new A.x(c,q.toUpperCase())
s=B.a.u(q,0,p)
if(B.a.E(s,"'")&&B.a.aE(s,"'")&&s.length>1){r=B.a.u(s,1,s.length-1)
s=A.a9(r,"''","'")}return new A.x(s,B.a.L(q,p+1).toUpperCase())},
j1(a){var s=0,r=A.C(t.H),q,p,o,n
var $async$j1=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:n=a.f
if(n==null){s=1
break}p=n.a
s=3
return A.n(a.T("define_table",A.h(["sheet",p[3],"range",p[2],"header",p[0],"name",p[1]],t.N,t.z),new A.o9(n)),$async$j1)
case 3:if(c==null){s=1
break}a.f=null
o=a.c.a
o.toString
a.ba("confirmed",o,!0)
s=4
return A.n(a.al(new A.a2(a.c.a,B.i,p[1])),$async$j1)
case 4:case 1:return A.A(q,r)}})
return A.B($async$j1,r)},
EJ(a){return new A.oh(a)},
EH(a){var s,r,q,p,o,n,m=null,l=a.f
l.toString
s=A.q("^[A-Za-z_][A-Za-z0-9_.]*$",!0,!1,!1)
r=l.a
q=r[3]
if(s.b.test(q))p=r[3]
else{s=r[3]
p="'"+A.a9(s,"'","''")+"'"}s=r[2]
q=r[0]
o=q?"\u2611":"\u2610"
n=t.T
return A.c([new A.P(B.w,A.c([B.di,B.dO,new A.aB(m,m,m,!1,m,m,"="+p+"!"+s,new A.oa(a,l),"=Blatt!A1:D20","Der Bereich der Tabelle, mit ihrer Kopfzeile",!0,!1,!1),new A.k("create.header",m,m,B.d,m,o+" Tabelle hat \xdcberschriften",new A.ob(a,l),"Die erste Zeile des Bereichs nennt die Spalten; sonst hei\xdfen sie Spalte1, Spalte2, \u2026",q,!1,m,m,B.c),B.dl,new A.aB(m,m,m,!1,m,m,r[1],new A.oc(a,l),"Tabelle1","Buchstaben, Ziffern und _; Formeln schreiben ihn so",!1,!1,!1),B.el,new A.P(B.j,A.c([B.I,new A.k("create.cancel",m,m,B.d,m,"Abbrechen",new A.od(a),m,!1,!1,m,m,B.c),new A.k("create.ok",m,m,B.d,m,"OK",new A.oe(a),"Die Tabelle erstellen",!1,!1,m,m,B.c)],n),m)],n),m)],n)},
cC(a){var s=0,r=A.C(t.H),q,p,o,n,m,l,k,j,i,h
var $async$cC=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:if(a.ga1()==null){s=1
break}p=a.c
o=t.N
n=t.z
s=3
return A.n(a.S("rows",A.h(["store",p.a,"region",p.c,"view",a.y.gb6(),"offset",0,"limit",300,"summary",!0],o,n)),$async$cC)
case 3:m=c
p=a.z
p.ac(0)
a.Q.ac(0)
p.j(0,0,new A.x(A.H(m.h(0,"rows")),J.bt(t.j.a(m.h(0,"index")),t.S)))
s=4
return A.n(A.dN(a),$async$cC)
case 4:a.at=A.I(m.h(0,"total"))
a.ax=A.I(m.h(0,"all"))
p=t.Y
l=p.a(m.h(0,"summary"))
l=l==null?null:l.U(0,o,n)
a.shA(l==null?A.v(o,n):l)
a.sh7(null)
p=p.a(a.ga1().h(0,"derived"))
k=p==null?null:p.U(0,o,n)
s=(k==null?null:k.h(0,"chart"))==null?5:7
break
case 5:p=B.ac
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
return A.n(a.S("rows",A.h(["store",p.a,"region",p.c,"view",a.y.gb6(),"offset",0,"limit",1000],o,n)),$async$cC)
case 11:n=i.H(h.am(c,"rows"))
p=n
case 9:case 6:a.sjl(p)
p=a.c
a.CW=A.b(p.a)+"|"+A.b(p.c)
s=12
return A.n(A.rS(a),$async$cC)
case 12:j=a.as
p=a.at
o=a.as=new A.m0(p,1,a.gi8(),B.cd)
if(j!=null&&j.w.a<p){o.w=j.w
n=j.f
o.f=n<p?n:0
o.r=j.r}case 1:return A.A(q,r)}})
return A.B($async$cC,r)},
c5(a,b){var s,r,q,p,o=B.e.ae(b,300),n=a.z.h(0,o)
if(n==null){if(a.Q.q(0,o)){s={}
s.a=s.b=s.c=null
r=a.c
q=a.y.gb6()
s.c=r.a
s.b=r.c
s.a=q
a.n(new A.rZ(s,a,o))}return null}p=b-o*300
s=n.a
r=s.length
if(p<r){if(!(p>=0))return A.e(s,p)
s=s[p]
r=n.b
r=new A.x(s,r.$ti.y[1].a(J.am(r.a,p)))
s=r}else s=null
return s},
fE(a,b,c){var s=0,r=A.C(t.H)
var $async$fE=A.D(function(d,e){if(d===1)return A.z(e,r)
for(;;)switch(s){case 0:a.y.a.j(0,b,c)
s=2
return A.n(A.cC(a),$async$fE)
case 2:a.J()
return A.A(null,r)}})
return A.B($async$fE,r)},
bS(a,b){return a.n(new A.rY(b,a))},
j5(a,b){var s=0,r=A.C(t.H),q,p,o
var $async$j5=A.D(function(c,d){if(c===1)return A.z(d,r)
for(;;)switch(s){case 0:q=A.Bl(t.f.a(b.h(0,"view")).U(0,t.N,t.z))
p=a.c.c
o=b.h(0,"region")
s=(p==null?o!=null:p!==o)||a.c.b!==B.i?2:3
break
case 2:s=4
return A.n(a.al(new A.a2(a.c.a,B.i,A.l(b.h(0,"region")))),$async$j5)
case 4:case 3:a.y=q
s=5
return A.n(A.cC(a),$async$j5)
case 5:a.J()
return A.A(null,r)}})
return A.B($async$j5,r)},
bR(a,b,c){return a.T("patch",A.h(["region",a.c.c,"patch",b],t.N,t.z),c)},
bQ(a){return A.EQ(a)},
EQ(a4){var s=0,r=A.C(t.y),q,p=2,o=[],n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3
var $async$bQ=A.D(function(a5,a6){if(a5===1){o.push(a6)
s=p}for(;;)switch(s){case 0:if(!a4.gM()){q=!0
s=1
break}g=a4.c.a
g.toString
f=B.a.a0(B.b.ga5(B.a.av(g,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")
n=null
p=4
s=7
return A.n(a4.S("detach_preview",A.h(["store",a4.c.a],t.N,t.z)),$async$bQ)
case 7:m=a6
l=A.H(J.am(m,"kept"))
k=A.js(a4).b
if(J.j(k,0))e=""
else if(J.az(l)===0){g=" "+(J.j(k,1)?"Die Formel rechnet":"Alle "+A.b(k)+" Formeln rechnen")+" danach hier weiter."
e=g}else{g=k
d=J.az(l)
if(typeof g!=="number"){q=g.bX()
s=1
break}c=A.b(k)
b=l
b=A.aE(b,0,A.b6(3,"count",t.S),A.F(b).c)
a=b.$ti
a=new A.Y(b,a.i("a(Q.E)").a(new A.rR()),a.i("Y<Q.E,a>")).C(0,", ")
b=J.az(l)>3?" und "+(J.az(l)-3)+" weitere":""
a0=J.az(l)===1?"beh\xe4lt ihren Wert und rechnet":"behalten ihre Werte und rechnen"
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
return A.n(a4.b.aD("Ab hier arbeiten Sie ohne "+f+" weiter: Neue Spalten und Tabellen kommen nicht mehr in diese Mappe."+A.b(n)+" Mit \xbbR\xfcckg\xe4ngig\xab nehmen Sie den Schritt zur\xfcck."),$async$bQ)
case 8:if(!a6){q=!1
s=1
break}p=10
j=A.v(t.N,t.z)
J.aJ(j,"store",a4.c.a)
J.jY(j,a4.e1(a4.c.a))
s=13
return A.n(a4.S("detach",j),$async$bQ)
case 13:i=a6
s=14
return A.n(a4.a4(),$async$bQ)
case 14:a4.ad("Die Mappe ist abgel\xf6st. "+a4.bi(i))
p=2
s=12
break
case 10:p=9
a3=o.pop()
h=A.ad(a3)
a4.aa(A.b(h),!0)
s=15
return A.n(a4.a4(),$async$bQ)
case 15:s=12
break
case 9:s=2
break
case 12:q=!a4.gM()&&a4.ga1()!=null
s=1
break
case 1:return A.A(q,r)
case 2:return A.z(o.at(-1),r)}})
return A.B($async$bQ,r)},
F_(a){return new A.tl(a)},
c4(a,b){return B.b.aW(a.gaf(),new A.oj(b))},
cB(a){var s=0,r=A.C(t.y),q,p
var $async$cB=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:p=A.c4(a,a.c.c)
if(p)c=p
else{s=3
break}s=4
break
case 3:s=5
return A.n(A.bQ(a),$async$cB)
case 5:case 4:q=c
s=1
break
case 1:return A.A(q,r)}})
return A.B($async$cB,r)},
Bz(a){var s,r,q,p=A.c_(t.N),o=a.ga1()
o=A.H(o==null?null:o.h(0,"columns"))
s=o.length
r=0
for(;r<o.length;o.length===s||(0,A.p)(o),++r)p.q(0,A.b(o[r].h(0,"name")).toLowerCase())
for(q=p.a+1;;++q){o="spalte"+q
if(!p.t(0,o))return o}},
c3(a,b,c){var s=0,r=A.C(t.y),q,p,o,n,m,l,k
var $async$c3=A.D(function(d,e){if(d===1)return A.z(e,r)
for(;;)switch(s){case 0:m=B.a.aF(b,"=")
l=B.a.D(m<0?b:B.a.u(b,0,m))
k=B.a.D(B.b.gA(l.split(":")))
if(k.length===0){q=!1
s=1
break}s=3
return A.n(A.cB(a),$async$c3)
case 3:if(!e){q=!1
s=1
break}p=A.v(t.N,t.z)
p.j(0,"region",a.c.c)
p.j(0,"name",k)
if(m>=0){o=B.a.D(B.a.L(b,m+1))
n=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
p.j(0,"logic",n.b.test(o)||B.a.t(o,"pl.col(")?o:A.z2(o,a.gah()))}else p.j(0,"dtype",B.a.t(l,":")?B.a.D(B.a.L(l,B.a.aF(l,":")+1)):"Null")
if(c!=null)p.j(0,"at",c)
s=4
return A.n(a.T("add_column",p,new A.oi(k,a)),$async$c3)
case 4:p=e!=null
if(p)a.db=k
a.J()
q=p
s=1
break
case 1:return A.A(q,r)}})
return A.B($async$c3,r)},
du(a,b){var s=0,r=A.C(t.H),q,p
var $async$du=A.D(function(c,d){if(c===1)return A.z(d,r)
for(;;)switch(s){case 0:s=3
return A.n(A.cB(a),$async$du)
case 3:if(!d){s=1
break}s=4
return A.n(a.b.ap("Neue Spalte: ihr Name. Mit \xbb= Formel\xab dahinter ist sie berechnet (betrag = menge*preis); mit \xbb: Typ\xab hat sie den Typ von Anfang an (sonst den des ersten Werts).",A.Bz(a)),$async$du)
case 4:p=d
s=p!=null&&B.a.D(p).length!==0?5:6
break
case 5:s=7
return A.n(A.c3(a,p,b),$async$du)
case 7:case 6:case 1:return A.A(q,r)}})
return A.B($async$du,r)},
EZ(a){return new A.tk(a)},
j4(a,b){var s,r,q=A.q("[^\\p{L}\\p{N}_]+",!0,!1,!0)
q=A.a9(b,q,"_")
s=A.q("^_+|_+$",!0,!1,!1)
r=A.a9(q,s,"")
q=A.q("^\\d",!0,!1,!1)
return q.b.test(r)?"T"+r:r},
cA(a,b,c){return A.EN(a,b,c)},
EN(a,b,c){var s=0,r=A.C(t.H),q,p,o,n,m,l,k,j
var $async$cA=A.D(function(d,e){if(d===1)return A.z(e,r)
for(;;)switch(s){case 0:l={}
k=t.N
j=A.c_(k)
for(q=a.gaf(),p=q.length,o=0;o<q.length;q.length===p||(0,A.p)(q),++o)j.q(0,A.b(q[o].h(0,"name")).toLowerCase())
q=l.a=A.j4(a,b)
for(n=2;j.t(0,q.toLowerCase());++n,q=m){q=A.q("[^\\p{L}\\p{N}_]+",!0,!1,!0)
q=A.a9(b,q,"_")
p=A.q("^_+|_+$",!0,!1,!1)
m=A.a9(q,p,"")
q=A.q("^\\d",!0,!1,!1)
m=(q.b.test(m)?"T"+m:m)+"_"+n
l.a=m}s=4
return A.n(a.T("derive",A.h(["name",l.a,"spec",c],k,t.z),new A.rk(l)),$async$cA)
case 4:s=e!=null?2:3
break
case 2:s=5
return A.n(a.al(new A.a2(a.c.a,B.i,l.a)),$async$cA)
case 5:case 3:return A.A(null,r)}})
return A.B($async$cA,r)},
By(a,b,c){var s,r,q,p,o,n="name",m=A.c([],t.t)
for(s=b.length,r=t.N,q=t.z,p=0;p<b.length;b.length===s||(0,A.p)(b),++p){o=b[p]
if(!B.b.t(c,o.h(0,n))&&B.b.t(B.P,o.h(0,"dtype")))m.push(A.h(["name",o.h(0,n),"column",o.h(0,n),"how","sum"],r,q))}m.push(A.h(["name","anzahl","how","count"],r,q))
return m},
rS(a){var s=0,r=A.C(t.H),q,p,o,n,m,l,k,j,i,h,g,f,e,d
var $async$rS=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:d=a.ga1()
if(d==null||d.h(0,"derived")!=null||!J.j(d.h(0,"kind"),"table")||a.gby()==="read"){s=1
break}p=a.c
o=A.b(d.h(0,"name"))
n=a.w
m=A.b(p.a)+"|"+o+"|"+A.b(n==null?null:n.h(0,"version"))
p=a.cx
if(p.R(m)){s=1
break}o=A.H(d.h(0,"columns"))
n=A.F(o)
k=n.i("t<1>")
k=A.zW(new A.t(o,n.i("u(1)").a(new A.rT()),k),4,k.i("o.E"))
n=k.a
k=new A.dr(n.gB(n),k.b,A.r(k).i("dr<1>"))
n=a.a
o=t.N
j=t.z
case 3:if(!k.l()){l=null
s=4
break}i=k.gp()
s=5
return A.n(n.$2("profile",A.h(["store",a.c.a,"region",d.h(0,"name"),"column",i.h(0,"name"),"most",1],o,j)),$async$rS)
case 5:h=c
g=A.aP(h.h(0,"distinct"))
f=g==null?null:B.f.b2(g)
if(f==null)f=0
g=A.aP(h.h(0,"rows"))
e=g==null?null:B.f.b2(g)
if(e==null)e=0
if(f>=2&&f<=30&&f<e){l=A.l(i.h(0,"name"))
s=4
break}s=3
break
case 4:p.j(0,m,l)
case 1:return A.A(q,r)}})
return A.B($async$rS,r)},
EX(a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=null,a1="name",a2="dtype"
if(a3.gby()==="read"||a4.h(0,"derived")!=null||!J.j(a4.h(0,"kind"),"table"))return B.J
s=A.l(a4.h(0,a1))
r=A.H(a4.h(0,"columns"))
q=new A.tc()
p=t.s
o=A.c([],p)
for(n=r.length,m=0;m<r.length;r.length===n||(0,A.p)(r),++m){l=r[m]
if(B.b.t(B.P,l.h(0,a2))&&!q.$1(A.b(l.h(0,a1))))o.push(A.l(l.h(0,a1)))}n=A.c([],p)
for(k=r.length,m=0;m<r.length;r.length===k||(0,A.p)(r),++m){l=r[m]
if(J.j(l.h(0,a2),"Date")||B.a.E(A.b(l.h(0,a2)),"Datetime"))n.push(A.l(l.h(0,a1)))}k=a3.c
j=a3.w
i=a3.cx.h(0,A.b(k.a)+"|"+s+"|"+A.b(j==null?a0:j.h(0,"version")))
h=a3.aL("suggestions")
k=t.N
j=A.c_(k)
for(g=a3.gaf(),f=g.length,m=0;m<g.length;g.length===f||(0,A.p)(g),++m)j.q(0,A.b(g[m].h(0,a1)).toLowerCase())
e=new A.td(s,o)
g=A.c([],t.fB)
f=i!=null
if(f&&o.length!==0)g.push(new A.c7(["sum","Summe von "+B.b.gA(o)+" je "+i,B.b.gA(o)+"_je_"+i,e.$3(i,B.b.gA(o),A.h(["kind","bar","x",i,"y",B.b.gA(o)],k,t.z))]))
if(n.length!==0&&o.length!==0){d=t.z
g.push(new A.c7(["month","Datum erkannt: je Monat auswerten",B.b.gA(o)+"_je_Monat",e.$4(B.b.gA(n),B.b.gA(n),A.h(["kind","line","x",B.b.gA(n),"y",B.b.gA(o)],k,d),A.h([B.b.gA(n),"month"],k,d))]))}if(f)g.push(new A.c7(["count","Anzahl je "+i,"Anzahl_je_"+i,A.h(["source",s,"group",A.c([i],p),"values",A.c([A.h(["name","anzahl","how","count"],k,k)],t.gm),"sort",A.c([A.h(["column","anzahl","desc",!0],k,t.K)],t.ic),"chart",A.h(["kind","bar","x",i,"y","anzahl"],k,k)],k,t.z)]))
p=t.gV
p=A.zW(new A.t(g,t.k7.a(new A.t9(h,a3,s,j)),p),3,p.i("o.E"))
c=A.S(p,A.r(p).i("o.E"))
if(c.length===0)return B.J
p=t.T
o=A.c([B.dM],p)
for(n=c.length,m=0;m<c.length;c.length===n||(0,A.p)(c),++m){k={}
j=c[m]
k.a=k.b=k.c=null
j=j.a
b=j[0]
k.c=b
a=j[1]
k.b=j[2]
k.a=j[3]
j="suggest."+b
B.b.v(o,A.c([new A.k(j,a0,a0,B.d,a0,a,new A.ta(k,a3),"Eine PivotTable mit Diagramm, die den Daten folgt",!1,!0,a0,a0,B.c),new A.k(j+".no",a0,a0,B.d,a0,"\xd7",new A.tb(k,a3,s),"Diesen Vorschlag nicht mehr zeigen",!1,!1,a0,a0,B.c)],p))}return A.c([new A.P(B.j,o,a0)],p)},
EL(a,b){var s,r,q,p,o,n,m,l,k,j=t.Y,i=j.a(b.h(0,"chart")),h=i==null?null:i.U(0,t.N,t.z)
if(h!=null){i=a.CW
s=a.c
s=i!==A.b(s.a)+"|"+A.b(s.c)
i=s}else i=!0
if(i)return null
r=A.a0(new A.t(B.bG,t.l4.a(new A.ot(h)),t.o8),t.c0)
if(r==null)r=B.a6
q=A.a4(h.h(0,"x"))
p=A.a4(h.h(0,"y"))
if(p==null)p=""
j=j.a(b.h(0,"every"))
o=new A.ou(j==null?null:j.h(0,q))
n=new A.ov()
if(r===B.W){j=A.c([],t.gk)
for(i=a.ch,s=i.length,m=0;m<i.length;i.length===s||(0,A.p)(i),++m)j.push(n.$1(i[m].h(0,p)))
return new A.dS(r,"Verteilung von "+p,A.I_(j))}j=q==null?"":q
i=A.c([],t.mD)
for(s=a.ch,s=A.aE(s,0,A.b6(200,"count",t.S),A.F(s).c),l=s.$ti,s=new A.T(s,s.gk(0),l.i("T<Q.E>")),l=l.i("Q.E");s.l();){k=s.d
if(k==null)k=l.a(k)
i.push(new A.at(o.$1(k.h(0,q)),n.$1(k.h(0,p)),A.ax(k.h(0,p))))}return new A.dS(r,p+" je "+j,i)},
bP(a,b){var s=0,r=A.C(t.H)
var $async$bP=A.D(function(c,d){if(c===1)return A.z(d,r)
for(;;)switch(s){case 0:b.kn(0,new A.rl())
s=2
return A.n(a.T("derive",A.h(["name",a.c.c,"spec",b],t.N,t.z),new A.rm(a)),$async$bP)
case 2:return A.A(null,r)}})
return A.B($async$bP,r)},
EY(a,b,c,d,e){var s,r,q,p,o,n,m,l=null,k="kind",j=t.Y.a(c.h(0,"chart")),i=j==null?l:j.U(0,t.N,t.z),h=e.length!==0?A.b(B.b.gA(e).h(0,"name")):l
j=A.c([],t.s)
for(s=A.H(b.h(0,"columns")),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
if(B.b.t(B.P,p.h(0,"dtype")))j.push(A.l(p.h(0,"name")))}s=i==null
if(J.j(s?l:i.h(0,k),"spread"))r=B.b.t(j,s?l:i.h(0,"y"))
else r=!1
o=r?A.l(i.h(0,"y")):A.a0(j,t.N)
j=new A.ti(a,c)
r=t.h
n=A.c([],r)
if(!d.gH(d)&&h!=null){m=J.j(s?l:i.h(0,k),"bar")
B.b.v(n,A.c([new A.k("chart.bar",l,l,B.d,l,"Balken",new A.te(j,d,h),l,m,!1,l,l,B.c),new A.k("chart.line",l,l,B.d,l,"Linie",new A.tf(j,d,h),l,J.j(s?l:i.h(0,k),"line"),!1,l,l,B.c)],r))}if(o!=null)n.push(new A.k("chart.spread",l,l,B.d,l,"Histogramm von "+o,new A.tg(j,o),l,J.j(s?l:i.h(0,k),"spread"),!1,l,l,B.c))
if(!s)B.b.v(n,A.c([B.E,new A.k("chart.none",l,l,B.d,l,"Kein Diagramm",new A.th(j),l,!1,!1,l,l,B.c)],r))
return n},
EO(b5,b6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6="name",a7="table",a8=null,a9="source",b0="Tabelle \u2026",b1=t.N,b2=t.z,b3=t.f.a(b6.h(0,"derived")).U(0,b1,b2),b4=A.c([],t.t)
for(s=A.H(b5.w.h(0,"tables")),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
if(!J.j(p.h(0,a6),b6.h(0,a6)))o=J.j(p.h(0,"kind"),a7)||J.j(p.h(0,"kind"),"derived")
else o=!1
if(o)b4.push(p)}n=new A.rC(b4)
m=new A.rH(n)
s=t.Y.a(b3.h(0,"join"))
l=s==null?a8:s.U(0,b1,b2)
s=l==null
r=s?a8:l.h(0,"on")
o=t.g
o.a(r)
r=o.a(r==null?a8:A.a0(r,b2))
k=r==null?a8:J.bt(r,b1)
r=o.a(b3.h(0,"group"))
j=J.bt(r==null?B.l:r,b1)
i=A.H(b3.h(0,"values"))
r=A.S(n.$1(b3.h(0,a9)),t.P)
o=n.$1(s?a8:l.h(0,a7))
h=o.length
g=k==null
q=0
for(;q<o.length;o.length===h||(0,A.p)(o),++q){f=o[q]
e=f.h(0,a6)
if(!J.j(e,g?a8:k.$ti.y[1].a(J.am(k.a,1)))){e=A.dg(a8,a8,b1,b2)
e.v(0,f)
e.j(0,a6,J.AF(m.$1(b3.h(0,a9)),f.h(0,a6))?A.b(f.h(0,a6))+"_"+A.b(l.h(0,a7)):f.h(0,a6))
r.push(e)}}b1=A.c([],t.s)
for(b2=r.length,q=0;q<r.length;r.length===b2||(0,A.p)(r),++q)b1.push(A.l(r[q].h(0,a6)))
d=new A.rI(b5,b3)
c=new A.ro(b1,j,d,b5,r,i)
b=new A.rp(j,b5,b1,d,i,new A.rE(j,i))
a=new A.rF()
b2=t.T
o=A.c([],b2)
if(b6.h(0,"failed")!=null)o.push(new A.P(B.j,A.c([new A.m("L\xe4sst sich nicht neu berechnen: "+A.jR(A.l(b6.h(0,"failed")))+" Sie zeigt die Zeilen von vorher.",B.r,a8,a8)],b2),a8))
if(b5.gM()){h=b5.w
h=J.j(h==null?a8:h.h(0,"pending"),!0)}else h=!1
if(h)o.push(new A.P(B.j,A.c([B.d8],b2),a8))
h=t.I
e=A.c([],h)
for(a0=b4.length,q=0;q<b4.length;b4.length===a0||(0,A.p)(b4),++q){p=b4[q]
e.push(new A.x(A.l(p.h(0,a6)),A.l(p.h(0,a6))))}a0=A.a4(b3.h(0,a9))
a1=A.c([B.cr],h)
for(a2=b4.length,q=0;q<b4.length;b4.length===a2||(0,A.p)(b4),++q){p=b4[q]
if(!J.j(p.h(0,a6),b3.h(0,a9)))a1.push(new A.x(A.l(p.h(0,a6)),A.l(p.h(0,a6))))}b4=A.a4(s?a8:l.h(0,a7))
if(b4==null)b4=""
b4=A.c([B.dz,new A.bM(e,a0,new A.rq(d),b0),B.e0,new A.bM(a1,b4,new A.rr(d,m,b3),b0)],b2)
if(!s&&!g){s=A.c([],h)
for(g=m.$1(b3.h(0,a9)),e=g.length,q=0;q<g.length;g.length===e||(0,A.p)(g),++q){f=g[q]
s.push(new A.x(f,f))}g=k.a
e=J.a8(g)
a0=k.$ti.y[1]
a1=a0.a(e.h(g,0))
h=A.c([],h)
for(a2=m.$1(l.h(0,a7)),a3=a2.length,q=0;q<a2.length;a2.length===a3||(0,A.p)(a2),++q){f=a2[q]
h.push(new A.x(f,A.b(l.h(0,a7))+"."+f))}B.b.v(b4,A.c([B.dX,new A.bM(s,a1,new A.rs(d,l,k),""),B.dI,new A.bM(h,a0.a(e.h(g,1)),new A.ru(d,l,k),"")],b2))}s=b3.h(0,"filter_text")
if(s==null)s=b3.h(0,"filter")
b4.push(new A.aB(a8,a8,a8,!1,a8,new A.rv(b1,b5),A.b(s==null?"":s),new A.rw(d,b1,b5),"nur Zeilen, f\xfcr die gilt: menge > 2 und region = nord","Bedingungen an die Zeilen der Quelle: Spalte, Vergleich, Wert; mehrere mit \xbbund\xab. Oder ein Polars-Ausdruck, der mit pl. beginnt.",!1,!0,!1))
o.push(new A.P(B.j,b4,a8))
b1=A.c([B.dj],b2)
for(b4=r.length,q=0;q<r.length;r.length===b4||(0,A.p)(r),++q){f=r[q]
if(!j.t(j,f.h(0,a6)))b1.push(new A.rx(f,j,b,c).$0())}b4=A.c([B.dm],b2)
if(j.gk(0)===0)b4.push(B.dk)
for(s=j.$ti,r=new A.T(j,j.gk(0),s.i("T<J.E>")),s=s.i("J.E");r.l();){h=r.d
if(h==null)h=s.a(h)
b4.push(new A.k(a8,a8,a8,B.d,a8,h+" \xd7",new A.ry(d,j,h),"Aus der Gruppierung nehmen",!1,!1,a8,a8,B.c))}b1.push(new A.P(B.ab,b4,c))
b2=A.c([B.dQ],b2)
if(i.length===0)b2.push(new A.m(j.gk(0)===0?"alle Spalten":"hierher ziehen",B.k,a8,a8))
for(b4=i.length,s=t.h,q=0;q<i.length;i.length===b4||(0,A.p)(i),++q){a4=i[q]
r=A.b(a.$1(a4))
h=A.c([],s)
if(a4.h(0,"expr")==null&&!J.j(a4.h(0,"how"),"count"))for(a5=0;a5<8;++a5){g={}
e=B.Z[a5]
g.a=null
g.a=e.a
h.push(new A.k(a8,a8,a8,B.d,a8,e.b,new A.rz(g,d,i,a4),a8,J.j(a4.h(0,"how"),g.a),!1,a8,a8,B.c))}if(a4.h(0,"expr")==null&&!J.j(a4.h(0,"how"),"count"))h.push(B.E)
h.push(new A.k("remove",a8,a8,B.d,a8,"Feld entfernen",new A.rA(d,i,a4),a8,!1,!1,a8,a8,B.c))
b2.push(new A.k(a8,a8,a8,h,a8,r+" \u25be",a8,"Wie zusammengefasst wird; entfernen",!1,!1,a8,a8,B.c))}if(!j.gH(j)&&!B.b.aW(i,new A.rB()))b2.push(new A.k("add.count",a8,a8,B.d,a8,"+ Anzahl",new A.rt(b),"Wie viele Zeilen jede Gruppe hat",!1,!1,a8,a8,B.c))
b1.push(new A.P(B.ab,b2,b))
o.push(new A.P(B.j,b1,a8))
return o},
EM(f5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0,c1,c2,c3,c4,c5,c6,c7,c8,c9,d0,d1,d2,d3,d4,d5,d6,d7,d8,d9,e0,e1,e2,e3,e4=null,e5="kind",e6="name",e7="table",e8="table.totals",e9="table.filters",f0="pivot.refresh",f1="pivot.source",f2="Zeile",f3="Zeilen",f4=f5.ga1()
if(f4==null)return B.bg
s=J.j(f4.h(0,e5),"cells")
r=J.j(f4.h(0,e5),"stack")
q=A.H(f4.h(0,"columns"))
p=t.N
o=t.P
n=A.v(p,o)
for(m=q.length,l=0;l<q.length;q.length===m||(0,A.p)(q),++l){k=q[l]
n.j(0,A.l(k.h(0,e6)),k)}if(s){m=t.z
j=A.c([A.h(["name","name","dtype","String"],p,m),A.h(["name","cell","dtype","String"],p,m),A.h(["name","value","dtype",""],p,m)],t.t)}else j=q
i=new A.r4(f5)
h=J.j(f4.h(0,e5),e7)||r
m=t.Y
g=m.a(f4.h(0,"derived"))
f=g==null?e4:g.U(0,p,t.z)
g=f==null
e=!g
d=g?e4:f.h(0,"group")
t.g.a(d)
c=J.bt(d==null?B.l:d,p)
b=A.H(g?e4:f.h(0,"values"))
a=J.j(f4.h(0,e5),e7)||e
a0=A.H(f4.h(0,"members"))
a1=j.length
a2=h&&f5.as!=null
d=f5.at
a3=d+(a2?1:0)
d=f5.as
if(d!=null){d.b=a1+(a?1:0)
d.a=a3
d.d=a?1:0
d.c=a2?1:0}a4=A.b(f5.c.a)+"|"+A.b(f4.h(0,e6))
a5=!f5.aL("nototals").t(0,a4)
a6=!f5.aL("nofilters").t(0,a4)
a7=!f5.aL("nofields").t(0,a4)
a8=new A.r8(f5,a4)
d=f5.w
d=m.a(d==null?e4:d.h(0,"layout"))
d=m.a(d==null?e4:d.h(0,f4.h(0,e6)))
a9=d==null?e4:d.U(0,p,t.z)
if(a9==null)a9=B.B
m=m.a(a9.h(0,"widths"))
b0=m==null?e4:m.U(0,p,t.z)
if(b0==null)b0=B.B
p=A.aP(a9.h(0,"frozen"))
b1=p==null?e4:B.f.b2(p)
if(b1==null)b1=0
b2=new A.pY(f5)
b3=new A.pX()
b4=new A.r9()
b5=new A.r0(r,a0)
b6=new A.r1(f5,s)
if(s)b7=B.aC
else{p=f5.id
if(p!=null&&p.a[1]===f4.h(0,e6))p=f5.id.a[3]
else{p=n.h(0,f5.db)
p=A.a4(p==null?e4:p.h(0,"logic"))}m=A.c([],t.s)
for(d=q.length,l=0;l<q.length;q.length===d||(0,A.p)(q),++l){k=q[l]
if(!J.j(k.h(0,e6),f5.db))m.push(A.l(k.h(0,e6)))}b7=A.Dx(f5,p,m)}p=f5.id
m=!1
if(p!=null)if(!s)if(p.a[1]===f4.h(0,e6)){p=f5.k1
p=p==null?e4:p.a
p=p===f5.id.a[3]}else p=m
else p=m
else p=m
b8=p?f5.k1.b:e4
b9=new A.r3(f5)
c0=new A.ra(a,f5,b3)
c1=new A.pZ(a1,j,i,a,s,b,f,b9,f5,b6,b1,b2,e,c,f4,c0,b4,b3,h,r,b5)
p=t.h
m=A.c([],p)
if(h)m.push(new A.k("add.row",e4,e4,B.d,e4,"+ Zeile",new A.pq(f5,b5),"Eine Zeile am Ende; in die leere Zeile unter der Tabelle zu tippen legt auch eine an",!1,!1,e4,e4,B.c))
if(a){d=e?"Eine berechnete Spalte (name = Formel) \xfcber die Zeilen der Auswertung":"Eine Spalte f\xfcr Daten oder eine berechnete; in den leeren Kopf rechts der Tabelle zu tippen legt auch eine an"
m.push(new A.k("add.column",e4,e4,B.d,e4,"+ Spalte \u2026",new A.pr(f5),d,!1,!1,e4,e4,B.c))}if(J.j(f4.h(0,e5),e7))m.push(new A.k("derive",e4,e4,B.d,e4,"PivotTable",new A.ps(f5,f4),"Wie eine Pivot-Tabelle: eine neue Tabelle, die sich aus dieser ergibt und ihr folgt; Spalten in \xbbZeilen\xab und \xbbWerte\xab ziehen, filtern, mit einer anderen Tabelle verbinden",!1,!1,e4,e4,B.c))
if(h&&f5.cy.a!==0)m.push(new A.k("rows.drop",e4,e4,B.d,e4,"\u2212 Zeilen ("+f5.cy.a+")",new A.pD(f5),e4,!1,!1,e4,e4,B.c))
p=A.c([],p)
if(h&&!r)p.push(new A.k("replace",e4,e4,B.d,e4,"Ersetzen \u2026",new A.pO(f5,n),"In den Daten der Tabelle suchen und ersetzen (die gew\xe4hlte Spalte, sonst alle)",!1,!1,e4,e4,B.c))
p.push(new A.k("save.view",e4,e4,B.d,e4,"Neue Ansicht \u2026",new A.pQ(f5),"Filter und Sortierung unter einem Namen merken",!1,!1,e4,e4,B.c))
p.push(new A.k("table.to.excel",e4,e4,B.d,e4,"Als Excel-Datei \u2026",new A.pR(f5),"Diese Tabelle (die Zeilen der Ansicht) als Excel-Datei mit einer Excel-Tabelle",!1,!1,e4,e4,B.c))
p.push(new A.k("copy.table",e4,e4,B.d,e4,"Tabelle kopieren",new A.pS(f5,j,b4),"Die ganze Tabelle (die Zeilen der Ansicht) in die Zwischenablage, wie Excel sie einf\xfcgt",!1,!1,e4,e4,B.c))
p.push(new A.k("csv.excel",e4,e4,B.d,e4,"CSV f\xfcr Excel",new A.pT(f5),"Eine CSV-Datei, wie Excel auf Deutsch sie \xf6ffnet",!1,!1,e4,e4,B.c))
p.push(new A.k("csv",e4,e4,B.d,e4,"CSV (UTF-8)",new A.pU(f5),e4,!1,!1,e4,e4,B.c))
d=!r
if(d)p.push(new A.k("parquet",e4,e4,B.d,e4,"Parquet",new A.pV(f5),"Die Parquet-Datei mit ihrer Notiz",!1,!1,e4,e4,B.c))
B.b.v(m,p)
p=m.length
c2=f5.cl
l=0
for(;l<m.length;m.length===p||(0,A.p)(m),++l){c3=m[l]
c4=c3.a
if(c4!=null)c2.j(0,c4,c3)
for(c4=c3.d,c5=c4.length,c6=0;c6<c4.length;c4.length===c5||(0,A.p)(c4),++c6){c7=c4[c6]
c8=c7.a
if(c8!=null)c2.ha(c8,new A.pt(c7))}}c2.j(0,e8,new A.k(e8,e4,e4,B.d,e4,(a5?"\u2611":"\u2610")+" Ergebniszeile",new A.pu(a8),"Unter der Tabelle die Summe jeder Zahlenspalte",a5,!1,e4,e4,B.c))
p=!s
if(p)c2.j(0,e9,new A.k(e9,e4,e4,B.d,e4,(a6?"\u2611":"\u2610")+" Schaltfl\xe4che \xbbFilter\xab",new A.pv(a8),"Im Kopf jeder Spalte ein Feld zum Filtern",a6,!1,e4,e4,B.c))
if(h&&d&&f5.gby()!=="read")c2.j(0,"dedupe",new A.k("dedupe",e4,e4,B.d,e4,"Duplikate entfernen",new A.pw(f5,f4),"Zeilen, die genau wie eine dar\xfcber sind, fallen weg; die erste bleibt",!1,!1,e4,e4,B.c))
if(e){c2.j(0,"fields",new A.k("fields",e4,e4,B.d,e4,(a7?"\u2611":"\u2610")+" Feldliste",new A.px(a8),"\xdcber der PivotTable: woraus sie gemacht ist, je Gruppe und Werte",a7,!1,e4,e4,B.c))
c2.j(0,f0,new A.k(f0,e4,e4,B.d,e4,"Aktualisieren",new A.py(f5,f),"Die PivotTable aus ihrer Quelle neu rechnen",!1,!1,e4,e4,B.c))
c2.j(0,f1,new A.k(f1,e4,e4,B.d,e4,"Datenquelle \xe4ndern \u2026",new A.pz(f5,f4,f),"Die Tabelle, aus der die PivotTable gemacht ist",!1,!1,e4,e4,B.c))}c9=e?A.EY(f5,f4,f,c,b):B.d
m=c9.length
if(m!==0)c2.j(0,"chart",new A.k("chart",e4,e4,c9,e4,"Diagramm \u25be",e4,"Die PivotTable als Diagramm \xfcber ihren Zeilen",!1,!1,e4,e4,B.c))
d0=!p||f5.db==null?-1:B.b.bM(j,new A.pA(f5))
if(d0>=0)for(m=c1.$2(-1,d0),d=m.length,l=0;l<m.length;m.length===d||(0,A.p)(m),++l){c3=m[l]
c4=c3.a
if(c4!=null)c2.ha(c4,new A.pB(c3))}m=A.S(A.F2(f5),t.j9)
B.b.v(m,A.EW(f5))
B.b.v(m,A.EK(f5))
d=A.l(f4.h(0,e6))
c2=f4.h(0,e5)
c4=B.A.h(0,c2)
c2=c4==null?A.b(c2):c4
c4=f4.h(0,"sheet")
if(A.b(c4==null?"":c4).length===0)c4=""
else{c4=A.b(f4.h(0,"sheet"))
c5=f4.h(0,"ref")
c5=A.b(c5==null?"":c5).length===0?"":"!"+A.b(f4.h(0,"ref"))
c5=" \xb7 "+c4+c5
c4=c5}c5=e?"Ergibt sich aus anderen Tabellen und folgt ihnen; ihre Zeilen \xe4ndert man dort":e4
c8=f5.y.c
d1=f5.at
d2=f5.ax
d3=d1===d2
d4=""+d2+" "
if(d3)d1=d4+(d2===1?f2:f3)
else{d2=d2===1?f2:f3
d2=""+d1+" von "+(d4+d2)
d1=d2}d2=d3?B.h:B.q
d3=t.T
d2=A.c([new A.m(d,B.q,e4,e4),new A.m(c2+c4,B.h,c5,e4),new A.aB(e4,e4,e4,!1,e4,e4,c8,new A.pC(f5),"Suchen \u2026",e4,!1,!1,!1),new A.m(d1,d2,e4,e4)],d3)
for(d=f5.y.a,d=new A.aC(d,A.r(d).i("aC<1,2>")).gB(0);d.l();){d5=d.d
d2.push(new A.k(e4,e4,e4,B.d,e4,d5.a+": "+d5.b+" \xd7",new A.pE(f5,d5),"Diesen Filter aufheben",!1,!1,e4,e4,B.c))}d6=A.ES(f5,j)
if(typeof d6=="string")d2.push(new A.m(d6,B.h,"Die gew\xe4hlten Zellen",e4))
m.push(new A.P(B.j,d2,e4))
if(e&&a7)B.b.v(m,A.EO(f5,f4))
else if(g)B.b.v(m,A.EX(f5,f4))
d7=g?e4:A.EL(f5,f)
if(d7!=null)m.push(d7)
B.b.v(m,A.EP(f5,n,b7))
d8=f5.dx
g=t.fe
d9=e4
d=!1
if(g.b(d8)){e0=d8.a
d9=d8.b
p=d9===f5.db&&p}else{p=d
e0=e4}if(p){p=A.c5(f5,e0)
p=p==null?e4:p.a.h(0,d9)
d=n.h(0,d9)
e1=A.CL(p,b4.$1(d==null?B.B:d))
if(g.b(e1)){e2=t.a.a(e1.a)
e3=t.bO.a(e1.b)
if(typeof e0!=="number")return e0.cC()
p=e3.length
g=p===1?f2:f3
g=A.c([new A.m(A.b(d9)+", Zeile "+(e0+1)+": "+(""+p+" "+g),B.q,e4,e4)],d3)
if(e3.length>50)g.push(B.dE)
p=A.c([],t.G)
for(d=A.aE(e3,0,A.b6(50,"count",t.S),A.F(e3).c),c2=d.$ti,d=new A.T(d,d.gk(0),c2.i("T<Q.E>")),c2=c2.i("Q.E");d.l();){c4=d.d
if(c4==null)c4=c2.a(c4)
c5=A.c([],d3)
for(c4=J.a3(c4);c4.l();)c5.push(new A.m(c4.gp(),B.c,e4,e4))
p.push(new A.bk(c5,!1))}B.b.v(m,A.c([new A.P(B.j,g,e4),new A.bK(e2,p,!1)],d3))}}p=A.c([],t.iT)
for(o=A.ba(j,0,o),g=J.a3(o.a),d=o.b,o=new A.aa(g,d,A.r(o).i("aa<1>"));o.l();){c2={}
c4=o.c
c4=c4>=0?new A.x(d+c4,g.gp()):A.a_(A.ag())
c2.a=c2.b=null
c2.b=c4.a
c2.a=c4.b
p.push(new A.pF(c2,s,i,f5,b4,c,b,f,b9,b7,b6,a,c0,b0,b2,a6).$0())}if(a){o=!f5.gM()||A.c4(f5,f5.c.c)?"":". Danach arbeiten Sie ohne die Mappe weiter (es wird vorher gefragt)."
p.push(A.AS("",!1,e4,!0,B.x,e4,"",e4,new A.pG(f5),e4,new A.pH(),e4,"Neue Spalte: ihren Namen hier eintippen (mit \xbb= Formel\xab dahinter eine berechnete), oder einen Wert in eine ihrer Zellen"+o,"",B.d,e4))}o=f5.as
g=b1<a1?b1:0
d=o==null
c2=!d
c4=!c2||!h||r?e4:new A.pI(f5,a1,j)
d=d?e4:new A.pJ(f5,a1,j,b4)
c2=!c2||!h||r?e4:new A.pK(f5,a1,j)
c5=A.c([],t.bZ)
for(c8=j.length,l=0;l<j.length;j.length===c8||(0,A.p)(j),++l)c5.push(new A.pL(a5,f5,j[l]).$0())
if(a)c5.push(B.a5)
m.push(A.zF(new A.pc(a1,f5,j,h,b3,r,b6,b5,new A.pW(b4),s,n,b4,b8,f),p,d,new A.pM(f5),c4,c5,a2,g,new A.pN(f5,h),c1,e4,o,c2,a3,new A.pP(f5)))
return m},
fG(a,b,c){return A.EU(a,b,c)},
EU(a,b,c){var s=0,r=A.C(t.H),q,p,o
var $async$fG=A.D(function(d,e){if(d===1)return A.z(e,r)
for(;;)switch(s){case 0:p={}
p.a=c
c=p.a=B.a.D(c)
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
return A.n(A.cB(a),$async$fG)
case 7:e=!e
case 6:case 4:if(e){s=1
break}if(a.db===b)a.db=c
s=8
return A.n(a.T("rename_column",A.h(["region",a.c.c,"name",b,"to",c],t.N,t.z),new A.rX(p,b)),$async$fG)
case 8:case 1:return A.A(q,r)}})
return A.B($async$fG,r)},
fF(a,b,c){var s=0,r=A.C(t.H),q
var $async$fF=A.D(function(d,e){if(d===1)return A.z(e,r)
for(;;)switch(s){case 0:s=3
return A.n(A.cB(a),$async$fF)
case 3:if(!e){s=1
break}s=4
return A.n(a.T("move_column",A.h(["region",a.c.c,"name",b,"at",c],t.N,t.z),new A.rU(b)),$async$fF)
case 4:case 1:return A.A(q,r)}})
return A.B($async$fF,r)},
ES(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g=null,f=a.as
if(f!=null){s=f.x
s=s==null||s.P(0,f.w)}else s=!0
if(s)return g
s=f.gdi().a
r=s[0]
q=s[1]
p=s[2]
o=s[3]
if(q-r>5000)return g
s=A.c([],t.g2)
for(n=t.P,m=a.z,l=r;l<=q;++l){k=p
for(;;){if(!(k<=o&&k<b.length))break
j=m.h(0,B.e.ae(l,300))
i=g
if(!(j==null)){j=A.eZ(j.a,B.e.ak(l,300),n)
if(!(j==null)){if(!(k>=0&&k<b.length))return A.e(b,k)
j=J.am(j,b[k].h(0,"name"))
i=j}}if(typeof i=="number")s.push(i);++k}}if(s.length===0)return g
h=B.b.aR(s,0,new A.rV(),t.n)
return"Summe "+A.ax(h)+" \xb7 Mittel "+A.ax(h/s.length)+" \xb7 Anzahl "+s.length},
EW(a){var s,r,q,p,o,n,m,l=null,k=a.w,j=A.H(k==null?l:k.h(0,"newer"))
k=a.w
k=k==null?l:k.h(0,"outside")
t.Y.a(k)
s=new A.t7()
r=t.T
q=A.c([],r)
for(p=j.length,o=0;o<j.length;j.length===p||(0,A.p)(j),++o){n=j[o]
q.push(new A.P(B.j,A.c([new A.m(A.b(n.h(0,"file"))+" wurde ge\xe4ndert",B.r,"Die Datei, aus der die Daten kommen, ist neuer als die Daten hier",l),new A.k("refresh.newer",l,l,B.d,l,"Daten aktualisieren \u2026",new A.t4(a,n),l,!1,!1,l,l,B.c)],r),l))}if(k!=null){p=A.c([],t.s)
for(m=J.a3(t.j.a(k.h(0,"files")));m.l();)p.push("\xbb"+A.b(s.$1(m.gp()))+"\xab")
r=A.c([new A.m("Au\xdferhalb der App ge\xe4ndert: "+B.b.C(p,", "),B.r,"Ein anderes Programm hat diese Daten geschrieben",l),new A.k("keep.outside",l,l,B.d,l,"\xc4nderung behalten",new A.t5(a),l,!1,!1,l,l,B.c)],r)
if(J.j(k.h(0,"discard"),!0))r.push(new A.k("discard.outside",l,l,B.d,l,"\xc4nderung verwerfen",new A.t6(a),l,!1,!1,l,l,B.c))
else r.push(B.ej)
q.push(new A.P(B.j,r,l))}return q},
ET(a){var s
A:{if("columns"===a){s="Sie verteilt Werte auf Spalten"
break A}if("calculated"===a){s="Sie hat berechnete Felder oder Elemente"
break A}if("filtered"===a){s="Sie zeigt nur einen Teil der Zeilen (Filter)"
break A}if("grouped"===a){s="Sie fasst Datumswerte oder Zahlen zu Gruppen zusammen"
break A}if("shown_as"===a){s="Sie zeigt Werte als Anteile oder Differenzen"
break A}if("source"===a){s="Ihre Daten kommen aus einer anderen Datei oder Abfrage"
break A}if("no_table"===a){s="Ihre Daten sind hier keine Tabelle"
break A}s=B.a.E(a,"function ")
if(s){s="Sie fasst Werte mit \u203a"+B.a.L(a,9)+"\u2039 zusammen"
break A}s="Sie ist hier nicht nachzubauen"
break A}return s},
EK(b1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9=null,b0="name"
if(!b1.gM()||b1.aL("closed").t(0,b1.c.a))return B.J
s=A.js(b1)
r=b1.c.a
r.toString
q=B.a.a0(B.b.ga5(B.a.av(r,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")
for(r=A.H(b1.w.h(0,"tables")),p=r.length,o=a9,n=0;n<r.length;r.length===p||(0,A.p)(r),++n){m=r[n]
for(l=A.H(m.h(0,"columns")),k=l.length,j=0;j<l.length;l.length===k||(0,A.p)(l),++j){i=l[j]
if(o==null&&i.h(0,"logic")!=null&&J.j(i.h(0,"state"),"kept"))o=new A.x(A.l(m.h(0,b0)),i)}}h=t.Q.a(b1.w.h(0,"arrival"))
r=h==null
p=A.aP(r?a9:h.h(0,"same"))
g=p==null?a9:B.f.b2(p)
if(g==null)g=0
p=A.aP(r?a9:h.h(0,"different"))
f=p==null?a9:B.f.b2(p)
if(f==null)f=0
p=t.P
e=A.a0(A.H(r?a9:h.h(0,"first_different")),p)
if(r)d="Noch nicht mit Excel verglichen."
else if(f===0){if(g===0)l="Keine Formel zum Vergleichen."
else l=(g===1?"Der berechnete Wert stimmt":"Alle "+A.aW(g)+" berechneten Werte stimmen")+" mit Excel \xfcberein."
d=l}else{l=(f===1?"Ein Wert weicht":A.aW(f)+" Werte weichen")+" von Excel ab."
d=l}l=A.aP(r?a9:h.h(0,"charts"))
c=l==null?a9:B.f.b2(l)
if(c==null)c=0
l=A.aP(r?a9:h.h(0,"pivots"))
b=l==null?a9:B.f.b2(l)
if(b==null)b=0
l=A.aP(r?a9:h.h(0,"queries"))
a=l==null?a9:B.f.b2(l)
if(a==null)a=0
l=A.c([],t.s)
if(c>0){k=c===1?"Diagramm":"Diagramme"
l.push(""+c+" "+k)}if(b>0){k=b===1?"Pivot-Tabelle":"Pivot-Tabellen"
l.push(""+b+" "+k)}if(J.j(r?a9:h.h(0,"macros"),!0))l.push("Makros")
if(a>0){k=a===1?"Abfrage":"Abfragen"
l.push(""+a+" "+k)}a0=A.H(r?a9:h.h(0,"functions"))
a1=B.b.aR(a0,0,new A.on(),t.S)
k=A.c_(t.N)
for(a2=a0.length,n=0;n<a0.length;a0.length===a2||(0,A.p)(a0),++n){a3=A.b(a0[n].h(0,"why"))
a3=A.jU(a3,"function ","",0)
a4=A.q("^_XLFN\\.(_XLWS\\.)?",!0,!1,!1)
k.q(0,A.a9(a3,a4,""))}a5=k.C(0,", ")
k=f>0?B.r:B.c
a2=A.H(b1.w.h(0,"tables")).length
a3=a2===1?"Tabelle":"Tabellen"
a4=A.As(s.a,s.b,"")
if(r)a6=""
else{a6=A.aP(h.h(0,"not_compared"))
a6=" ("+A.aW(a6==null?0:a6)+" ohne gespeicherten Wert oder nicht gerechnet)"}a7=t.T
a6=A.c([new A.m("Aus "+q+":",B.q,a9,a9),new A.m(d,k,""+a2+" "+a3+". "+a4+" Verglichen werden die Werte, die Excel in der Datei gespeichert hat, mit denen, die hier gerechnet werden"+a6+".",a9)],a7)
if(e!=null)a6.push(new A.k("show.off",a9,a9,B.d,a9,"zeigen",new A.oo(b1,e),"Zur ersten Zelle, die abweicht",!1,!0,a9,a9,B.c))
if(l.length!==0)a6.push(new A.m("Die Mappe enth\xe4lt "+B.b.C(l,", ")+": Sie bleiben in der Mappe und kommen beim Speichern als Excel-Datei wieder mit.",B.h,a9,a9))
l=A.H(r?a9:h.h(0,"pivot_tables"))
k=l.length
a2=t.f
n=0
for(;n<l.length;l.length===k||(0,A.p)(l),++n){a8=l[n]
if(a2.b(a8.h(0,"spec"))){r=A.b(a8.h(0,b0))
a6.push(new A.k("pivot."+A.b(a8.h(0,b0)),a9,a9,B.d,a9,"PivotTable \u203a"+r+"\u2039 hier \xf6ffnen",new A.op(b1,a8),"Eine Auswertung von \xbb"+A.b(a8.h(0,"table"))+"\xab mit denselben Zeilen und Werten. Sie folgt den Daten; die Pivot-Tabelle bleibt in der Mappe.",!1,!0,a9,a9,B.c))}else a6.push(new A.m("Pivot \u203a"+A.b(a8.h(0,b0))+"\u2039 bleibt in der Mappe: "+A.ET(A.b(a8.h(0,"why")))+".",B.h,a9,a9))}if(a1>0){r=a1===1?"Zelle benutzt":"Zellen benutzen"
a6.push(new A.m(""+a1+" "+r+" Funktionen, die hier nicht gerechnet werden ("+a5+"): Ihre Werte bleiben, wie Excel sie gespeichert hat.",B.h,a9,a9))}r={}
r.a=r.b=null
if(t.fe.b(o)){r.b=o.a
r.a=p.a(o.b)
a6.push(new A.k("show",a9,a9,B.d,a9,"zeigen",new A.oq(r,b1),"Zur ersten Formel, die \xfcber die Excel-Mappe rechnet, mit dem Grund",!1,!0,a9,a9,B.c))}a6.push(B.I)
a6.push(new A.k("detach",a9,a9,B.d,a9,"Ohne Mappe weiter \u2026",new A.or(b1),"Sagt zuerst, was aus den Formeln wird. Danach sind die Daten mit ihren Formeln das Dokument.",!1,!1,a9,a9,B.c))
a6.push(new A.k("close",a9,a9,B.d,a9,"\xd7",new A.os(b1),"Diese Zeile schlie\xdfen",!1,!1,a9,a9,B.c))
return A.c([new A.P(B.j,a6,a9)],a7)},
EP(a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=null,b="logic",a="^\\s*=?\\s*\\(?pl\\.",a0="held_rows",a1=a3.db,a2=a4.h(0,a1)
if(a1==null||a2==null)return B.bC
s=A.a4(a2.h(0,b))
r=t.g.a(a2.h(0,"reads"))
if(r==null)r=B.l
q=a3.dy
p=a3.go
if(p!=null){o=p.a
o=o[0]===a3.c.c&&o[1]===a1}else o=!1
p=o?p:c
o=s!=null
if(o){n=A.q(a,!0,!1,!1)
m="= "+(n.b.test(s)||B.a.t(s,"pl.col(")?s:A.bA(s,a3.gah(),!0,!0))}else m=""
n=a3.id
if(n!=null){n=n.a
l=n[1]===a3.c.c&&n[2]===a1}else l=!1
n=p==null
k=n?c:p.a[2]
if(k==null)k=m
j=a3.k2
i=l?new A.rM(a3,m):c
h=!(!a3.gM()||A.c4(a3,a3.c.c))?"keine Formel (Daten) \u2013 eine Formel eintragen, z. B. = [@qty]*[@price]":'Daten \u2013 eine Formel eintragen, z. B. = menge*preis, = SUMMEWENN(Andere[schl\xfcssel]; schl\xfcssel; Andere[wert]) oder ein Polars-Ausdruck: pl.col("menge").cum_sum()'
g=t.T
h=A.c([new A.m(a1,B.q,c,c),new A.aB(new A.rN(a3,a1,m),j,i,!1,c,new A.rO(a3),k,new A.rP(a3,a1),h,c,!0,!0,!0)],g)
if(l)B.b.v(h,A.Dv(a3,m))
else{k=A.c([],g)
if(J.j(a2.h(0,"state"),"kept")){if(!a3.gM()||A.c4(a3,a3.c.c))j="nicht berechnet"
else{j=a3.w
j=J.j(j==null?c:j.h(0,"pending"),!0)?"wartet auf die Mappe":"rechnet \xfcber die Excel-Mappe"}if(!(!a3.gM()||A.c4(a3,a3.c.c))){i=a3.w
i=J.j(i==null?c:i.h(0,"pending"),!0)}else i=!0
i=i?B.N:B.h
k.push(new A.m(j,i,A.ca(a2.h(0,"why")),c))}else if(o&&a2.h(0,a0)!=null){j=A.I(a2.h(0,a0))
if(!a3.gM()||A.c4(a3,a3.c.c))j=(j===1?"1 Zeile":""+j+" Zeilen")+" nicht berechnet"
else j=(j===1?"1 Zeile rechnet":""+j+" Zeilen rechnen")+" \xfcber die Excel-Mappe"
k.push(new A.m(j,B.N,A.ca(a2.h(0,"held_why")),c))}else if(o)k.push(B.aP)
if(o&&a3.gM())k.push(new A.k("as.polars",c,c,B.d,c,"als Polars",new A.rQ(a3),"Zeigt unter der Formel, wie Polars sie schreibt (so steht sie im Programm)",a3.ck,!1,c,c,B.c))
j=J.a8(r)
if(j.gV(r)){i=A.c([B.dB],g)
for(j=j.gB(r);j.l();){f=j.gp()
i.push(A.BA(a3,A.b(f),a5.h(0,A.b(f))))}k.push(new A.P(B.y,i,c))}if(q!=null){if(q.h(0,b)!=null){j=q.h(0,b)
i=A.b(j)
e=A.q(a,!0,!1,!1)
j="diese Zeile: = "+(e.b.test(i)||B.a.t(i,"pl.col(")?A.b(j):A.bA(A.b(j),a3.gah(),!0,!0))}else j="diese Zeile: fester Wert"
k.push(new A.m(j,B.h,c,c))}B.b.v(h,k)}k=A.c([new A.P(B.Y,h,c)],g)
j=!l
if(j&&!n)k.push(new A.P(B.j,A.c([new A.m("Nicht \xfcbernommen: "+p.a[3],B.r,c,c)],g),c))
if(j&&a3.ck&&o&&a3.gM()){o=a3.eg
d=o==null?c:o.h(0,A.b(a3.c.c)+"/"+a1)
A:{if(d==null){o=B.c7
break A}o=J.j(d.h(0,"how"),"rest")
if(o){o=new A.P(B.j,A.c([new A.m("Noch nicht in Polars: "+A.ca(d.h(0,"reason")),B.r,c,c)],g),c)
break A}o=new A.m(A.b(d.h(0,"code")),B.a3,c,c)
break A}k.push(o)}return k},
j3(a){return A.ER(a)},
ER(a){var s=0,r=A.C(t.H),q=1,p=[],o,n,m,l,k,j,i,h,g,f
var $async$j3=A.D(function(b,c){if(b===1){p.push(c)
s=q}for(;;)switch(s){case 0:q=3
l=t.N
o=A.v(l,t.P)
g=A
f=J
s=6
return A.n(a.S("polars",A.h(["store",a.c.a],l,t.z)),$async$j3)
case 6:l=g.H(f.am(c,"items")),k=l.length,j=0
case 7:if(!(j<l.length)){s=9
break}n=l[j]
J.aJ(o,A.b(J.am(n,"region"))+"/"+A.b(J.am(n,"name")),n)
case 8:l.length===k||(0,A.p)(l),++j
s=7
break
case 9:a.sh8(o)
q=1
s=5
break
case 3:q=2
h=p.pop()
m=A.ad(h)
a.sh8(B.bO)
a.aa(A.b(m),!0)
s=5
break
case 2:s=1
break
case 5:return A.A(null,r)
case 1:return A.z(p.at(-1),r)}})
return A.B($async$j3,r)},
cD(a,b,c,d){return A.EV(a,b,c,d)},
EV(a,b,c,d){var s=0,r=A.C(t.H),q=1,p=[],o,n,m,l,k,j,i,h
var $async$cD=A.D(function(e,f){if(e===1){p.push(f)
s=q}for(;;)switch(s){case 0:k=B.a.D(B.a.a0(B.a.D(d),A.q("^=",!0,!1,!1),""))
j=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
i=j.b.test(k)||B.a.t(k,"pl.col(")?k:A.z2(k,a.gah())
q=3
o=A.v(t.N,t.z)
J.aJ(o,"store",a.c.a)
J.jY(o,a.e1(a.c.a))
J.aJ(o,"region",b)
J.aJ(o,"name",c)
if(J.az(i)!==0)J.aJ(o,"logic",i)
s=6
return A.n(a.S("set_logic",o),$async$cD)
case 6:n=f
a.go=null
a.ad(a.bi(n))
q=1
s=5
break
case 3:q=2
h=p.pop()
m=A.ad(h)
a.go=new A.h1([b,c,d,A.b(m)])
s=5
break
case 2:s=1
break
case 5:o=a.k4
if(o!=null)o.bc()
a.k2=null
a.sbU(null)
a.id=null
s=7
return A.n(a.a4(),$async$cD)
case 7:return A.A(null,r)
case 1:return A.z(p.at(-1),r)}})
return A.B($async$cD,r)},
BA(a,b,c){var s,r,q,p=A.q("^(.+?)(\\.|\\[)",!0,!1,!1).X(b)
if(p==null)s=null
else{p=p.b
if(1>=p.length)return A.e(p,1)
s=p[1]}p=a.gaf()
r=A.F(p)
q=A.a0(new A.t(p,r.i("u(1)").a(new A.rW(s)),r.i("t<1>")),t.P)
if(q==null)p=new A.m(b,B.ae,null,c)
else{p=a.c
p=a.iU(b,new A.a2(p.a,p.b,A.l(q.h(0,"name"))),B.ae)}return p},
BD(a){return new A.tS(a)},
F3(a){return new A.tQ(a)},
jh(a){return!a.gM()||a.aL("confirmed").t(0,a.c.a)},
BE(a){return B.b.aW(a.gaf(),new A.tT())},
BF(a){var s,r=null,q=A.c([new A.k("start",r,r,B.d,r,"Alle Dateien",new A.tW(a),"Alle Mappen und Datens\xe4tze des Ordners; hier kommt Neues dazu",!1,!1,r,r,B.c)],t.h)
if(a.w!=null)s=a.c.b===B.i||a.gM()
else s=!1
if(s){s=a.gM()?"Die Mappe in ihrer urspr\xfcnglichen Form mit den Daten von jetzt (Strg/\u2318 S)":"Jede Tabelle ein Blatt mit einer Excel-Tabelle, Formeln, wo Excel sie haben kann"
q.push(new A.k("to.excel",r,r,B.d,r,"Speichern unter \u2026",new A.tX(a),s,!1,!1,r,r,B.c))}if(a.gM())q.push(new A.k("detach",r,r,B.d,r,"Ohne Mappe weiter \u2026",new A.tY(a),"Die Daten mit ihren Formeln sind von da an das Dokument: Tabellen und Spalten lassen sich anlegen, umbenennen und l\xf6schen. Die Mappe wird nicht mehr gebraucht.",!1,!1,r,r,B.c))
return q},
tF(a){var s=0,r=A.C(t.H),q,p,o,n
var $async$tF=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:n=a.c.a
n.toString
a.ba("confirmed",n,!0)
a.e=!1
n=a.gaf()
q=A.F(n)
q=new A.t(n,q.i("u(1)").a(new A.tG()),q.i("t<1>")).gk(0)
n=q===1?"Tabelle":"Tabellen"
a.ad(""+q+" "+n+" \xfcbernommen: Sie sind jetzt Ihre Datenbank. Als N\xe4chstes: auswerten (Einf\xfcgen \u203a PivotTable).")
n=a.gaf()
q=A.F(n)
p=t.P
o=A.a0(new A.t(n,q.i("u(1)").a(new A.tH()),q.i("t<1>")),p)
if(o==null)o=A.a0(a.gaf(),p)
n=a.c
s=2
return A.n(a.al(new A.a2(n.a,B.i,A.a4(o==null?null:o.h(0,"name")))),$async$tF)
case 2:return A.A(null,r)}})
return A.B($async$tF,r)},
F4(a){return new A.tR(a)},
F0(a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null,a="PivotTable",a0="derived",a1=a5.gaf(),a2=A.F(a1),a3=a2.i("t<1>"),a4=A.S(new A.t(a1,a2.i("u(1)").a(new A.tI()),a3),a3.i("o.E"))
a1=a5.gaf()
a2=A.F(a1)
a3=a2.i("t<1>")
s=A.S(new A.t(a1,a2.i("u(1)").a(new A.tJ()),a3),a3.i("o.E"))
a1=a5.w
a1=a1==null?b:a1.h(0,"folder")
r=A.b(a1==null?"":a1)
a1=a4.length
a2=a1===1?"Tabelle":"Tabellen"
a3=s.length
if(a3===0)a3=""
else{q=a3===1?a:"PivotTables"
q=" und "+(""+a3+" "+q)
a3=q}q=r.length===0
p=q?"":" "+r
o=A.c([],t.G)
for(n=a5.gaf(),m=n.length,l=t.T,k=t.f,j=0;j<n.length;n.length===m||(0,A.p)(n),++j){i=n[j]
h=a5.fE(A.b(i.h(0,"name")),new A.a2(a5.c.a,B.i,A.b(i.h(0,"name"))),"Die Tabelle zeigen")
if(i.h(0,a0)!=null)g=a
else{g=i.h(0,"kind")
f=B.A.h(0,g)
g=f==null?A.b(g):f}f=i.h(0,"rows")
f=A.b(f==null?"":f)
e=A.H(i.h(0,"columns")).length
if(i.h(0,a0)!=null)d="aus "+A.b(k.a(i.h(0,a0)).h(0,"source"))
else{d=i.h(0,"sheet")
d=A.b(d==null?"":d)
c=i.h(0,"ref")
d+=A.b(c==null?"":c).length===0?"":"!"+A.b(i.h(0,"ref"))}d=A.c([h,new A.m(g,B.h,b,b),new A.m(f,B.c,b,b),new A.m(""+e,B.c,b,b),new A.m(d,B.h,b,b)],l)
h=a5.w
g=!1
if(J.j(h==null?b:h.h(0,"workbook"),!0))if(J.j(i.h(0,"kind"),"table")){h=i.h(0,"ref")
h=A.b(h==null?"":h).length!==0}else h=g
else h=g
if(h)d.push(new A.k("table.change",b,b,B.d,b,"\xc4ndern \u2026",new A.tK(a5,i),"Wo die Daten dieser Tabelle stehen, anders angeben",!1,!1,b,b,B.c))
else d.push(B.O)
o.push(new A.bk(d,!1))}a1=A.c([B.e8,new A.m(""+a1+" "+a2+a3+", jede als Datei im Ordner"+p+". Andere Programme lesen sie dort (Python, DuckDB, Power BI: Sie finden die Tabellen in catalog.json, f\xfcr DuckDB in connect.sql).",B.c,b,b),new A.bK(B.bj,o,!1)],l)
if(a5.gM()&&!A.jh(a5))B.b.v(a1,A.c([B.ei,new A.k("confirm.all",b,b,B.d,b,"Alle \xfcbernehmen",new A.tL(a5),"Die erkannten Tabellen als Ihre Datenbank \xfcbernehmen",!1,!1,b,b,B.c)],l))
if(!q)a1.push(new A.k("show.folder",b,b,B.d,b,"Ordner zeigen",new A.tM(a5,r),"Der Ordner mit den Dateien der Tabellen",!1,!1,b,b,B.c))
return a1},
F1(a){var s,r,q,p,o,n,m,l=null,k=A.v(t.x,t.p)
for(s=A.BF(a),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
k.j(0,p.a,p)}s=t.T
r=A.c([new A.k("file.back",l,l,B.d,l,"\u2190 Zur\xfcck",A.F3(a),"Zur\xfcck zu den Daten",!1,!1,l,l,B.c)],s)
if(a.w!=null){o=A.c([B.dn],s)
B.b.v(o,A.F0(a))
if(a.gM()){n=a.c.a
n.toString
n=A.c([B.d9,new A.m("Die Daten kommen aus "+B.a.a0(B.b.ga5(B.a.av(n,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")+". Die Datei selbst bleibt, wie sie war; ihre Formeln rechnen hier mit.",B.c,l,l)],s)
m=k.h(0,"detach")
if(m!=null)n.push(m)
B.b.v(o,n)}o.push(B.dF)
o.push(B.ek)
o.push(new A.k("file.history",l,l,B.d,l,"Versionsverlauf",new A.tN(a),"Die \xc4nderungen bisher, neben den Daten",!1,!1,l,l,B.c))
o.push(B.dC)
n=k.h(0,"to.excel")
if(n!=null)o.push(n)
B.b.v(r,o)}r.push(B.e_)
k=k.h(0,"start")
if(k!=null)r.push(k)
r.push(B.d4)
r.push(B.ec)
if(a.gM())r.push(new A.k("file.program",l,l,B.d,l,"Programm",new A.tO(a),"Die Formeln als Python-Projekt auf Polars",!1,!1,l,l,B.c))
return A.c([new A.P(B.w,r,l)],s)},
F2(a){var s,r,q,p,o=null,n=!0
if(a.w!=null)if(a.gby()!=="read")if(!a.aL("steps").t(0,a.c.a))n=A.jh(a)&&A.BE(a)
if(n)return B.J
s=a.cl.h(0,"derive")
n=a.gM()?"Mappe ge\xf6ffnet":"Daten da"
r=t.T
n=A.c([B.du,new A.m("\u2460 "+n+" \u2713",B.h,o,o)],r)
if(A.jh(a))n.push(B.dp)
else n.push(new A.k("step.confirm",o,o,B.d,o,"\u2461 Tabellen best\xe4tigen",A.BD(a),"Sehen, welche Tabellen erkannt wurden, und sie \xfcbernehmen",!1,!1,o,o,B.c))
if(A.BE(a))n.push(B.d5)
else{if(!A.jh(a))q=o
else q=s==null?o:s.r
if(!A.jh(a))p="Zuerst die Tabellen \xfcbernehmen"
else p=s==null?"Zuerst eine Tabelle mit Daten zeigen":"Eine PivotTable aus dieser Tabelle: zusammengefasst je Wert einer Spalte"
n.push(new A.k("step.pivot",o,o,B.d,o,"\u2462 PivotTable einf\xfcgen",q,p,!1,!1,o,o,B.c))}n.push(B.I)
n.push(new A.k("steps.close",o,o,B.d,o,"\xd7",new A.tP(a),"Diese Zeile nicht mehr zeigen",!1,!1,o,o,B.c))
return A.c([new A.P(B.j,n,o)],r)},
jk(a){var s=0,r=A.C(t.H),q,p,o,n,m,l
var $async$jk=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:m=a.w
m=m==null?null:m.h(0,"undo")
t.g.a(m)
p=m==null?B.l:m
m=a.w
m=A.a0(A.H(m==null?null:m.h(0,"steps")),t.P)
m=m==null?null:J.am(m,"by")
o=A.b(m==null?"":m)
m=J.a8(p)
if(m.gH(p)){s=1
break}n=a.aQ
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
return A.n(a.b.aD("Das nimmt die \xc4nderung von "+o+" zur\xfcck: "+A.bf(m.gA(p))+". Zur\xfccknehmen?"),$async$jk)
case 9:c=!c
case 8:case 6:case 4:if(c){s=1
break}s=10
return A.n(a.T("undo",A.v(t.N,t.z),new A.vm()),$async$jk)
case 10:case 1:return A.A(q,r)}})
return A.B($async$jk,r)},
Fj(a){return new A.vp(a)},
F7(a){var s=null
return new A.k("legend",s,s,B.d,s,"?",new A.u9(a),"Was die Zeichen und Farben bedeuten",a.ok==="legend",!1,s,s,B.c)},
F5(a){var s,r,q,p,o,n,m,l,k,j=null,i="\\.store$",h=a.r,g=A.H(h==null?j:h.h(0,"stores"))
h=a.w
h=h==null?j:h.h(0,"undo")
s=t.g
s.a(h)
r=h==null?B.l:h
h=a.w
q=s.a(h==null?j:h.h(0,"redo"))
if(q==null)q=B.l
h=a.c.a
p=h==null?j:B.a.a0(B.b.ga5(B.a.av(h,A.q("[/\\\\]",!0,!1,!1))),A.q(i,!0,!1,!1),"")
h=A.c([],t.I)
for(s=g.length,o=0;o<g.length;g.length===s||(0,A.p)(g),++o){n=g[o]
m=A.l(n.h(0,"name"))
l=A.l(n.h(0,"name"))
k=A.q(i,!0,!1,!1)
l=A.jU(l,k,"",0)
h.push(new A.x(m,l+(J.j(n.h(0,"workbook"),!0)?"":" (nur Daten)")))}if(a.c.a!=null&&!B.b.aW(g,new A.u2(a))){s=a.c.a
s.toString
p.toString
h.push(new A.x(s,p))}h=A.c([B.dw,new A.bM(h,a.c.a,new A.u3(a),"Daten \u2026"),A.Dq(a)],t.T)
if(a.w!=null){s=a.c.b
s=s===B.z||s===B.D}else s=!1
if(s)h.push(new A.m(a.c.b===B.z?"Formeln im \xdcberblick":"Als Python-Programm auf Polars",B.q,j,j))
h.push(B.I)
if(a.w!=null&&a.R8.length!==0)h.push(new A.m("Auch hier: "+B.b.C(a.R8,", "),B.h,"Sieht sich diese Daten gerade auch an; was sie \xe4ndern, erscheint hier",j))
if(a.w!=null){s=a.gM()?" Die Datei "+A.b(p)+" bleibt, wie sie war.":""
m=a.bJ
m=m==null?"":" Als Excel-Datei gespeichert: "+m.a+", "+A.ke(B.e.ae(m.c.a,1000))+"."
h.push(new A.m("Gespeichert",B.h,"Jede \xc4nderung ist sofort gespeichert."+s+m,j))}if(a.w!=null&&a.bJ!=null)h.push(new A.k(j,j,j,B.d,j,a.bJ.a,new A.u4(a),"Die Excel-Datei, die eben geschrieben wurde",!1,!0,j,j,B.c))
if(a.gcH())h.push(B.dq)
if(a.gcH())h.push(new A.k("run.stale",j,j,B.d,j,"Jetzt rechnen",new A.u5(a),"Alles so rechnen, wie Excel es tut (F9)",!1,!1,j,j,B.c))
if(a.w!=null){s=J.a8(r)
m=s.gH(r)?j:new A.u6(a)
h.push(new A.k("undo",j,j,B.d,j,"\u21b6 R\xfcckg\xe4ngig",m,s.gH(r)?"Nichts zur\xfcckzunehmen":"Zur\xfccknehmen: "+A.bf(s.gA(r))+" (Strg/\u2318 Z)",!1,!1,j,j,B.c))}if(a.w!=null){s=J.a8(q)
m=s.gH(q)?j:new A.u7(a)
h.push(new A.k("redo",j,j,B.d,j,"\u21b7 Wiederholen",m,s.gH(q)?"Nichts zu wiederholen":"Wiederholen: "+A.bf(s.gA(q))+" (Strg/\u2318 Y)",!1,!1,j,j,B.c))}return h},
Fh(a){return new A.vn(a)},
Fa(b0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=null,b="Tabelle \u2026",a="insert.table",a0="PivotTable",a1="Daten",a2="Daten aktualisieren \u2026",a3="name",a4="Programm",a5="table.totals",a6="Exportieren",a7="table.to.excel",a8="csv.excel",a9="Anzeigen"
if(b0.w==null)return c
s=b0.c.b===B.i&&b0.ga1()!=null
r=s?"Gilt f\xfcr die Tabelle, die gezeigt wird.":"Zuerst eine Tabelle zeigen (Register unten)."
q=new A.uh(b0)
p=new A.ux(b0)
o=b0.r
o=A.H(o==null?c:o.h(0,"files"))
n=A.F(o)
o=A.S(new A.t(o,n.i("u(1)").a(new A.ui(b0)),n.i("t<1>")),t.P)
n=b0.r
n=A.H(n==null?c:n.h(0,"files"))
m=A.F(n)
B.b.v(o,new A.t(n,m.i("u(1)").a(new A.uj(b0)),m.i("t<1>")))
l=A.aE(o,0,A.b6(6,"count",t.S),A.F(o).c).b3(0)
o=A.BD(b0)
m=t.T
n=A.c([q.$3("copy.table","Tabelle kopieren",r)],m)
k=A.c([q.$3("format","Zahlenformat","Zuerst eine Spalte mit Zahlen w\xe4hlen.")],m)
j=A.c([q.$3("add.row","+ Zeile",r),q.$3("rows.drop","\u2212 Zeilen","Zuerst Zeilen w\xe4hlen: auf ihre Nummer links klicken (mit Umschalt mehrere)."),q.$2("insert.left","Spalte links einf\xfcgen \u2026"),q.$2("insert.right","Spalte rechts einf\xfcgen \u2026"),q.$2("drop.column","Spalte l\xf6schen")],m)
i=A.c([q.$2("sort.up","Von A bis Z sortieren"),q.$2("sort.down","Von Z bis A sortieren")],m)
h=p.$1("unsort")
if(h!=null)i.push(h)
h=p.$1("unfilter")
if(h!=null)i.push(h)
i.push(q.$3("replace","Ersetzen \u2026",r))
h=t.bW
i=A.c([new A.al("Zwischenablage",n),new A.al("Zahl",k),new A.al("Zellen",j),new A.al("Bearbeiten",i)],h)
j=A.c([],m)
if(b0.gM()){n=A.of(b0)==null?c:new A.uk(b0)
j.push(new A.k(a,c,c,B.d,c,b,n,A.of(b0)==null?"Zuerst ein Blatt oder eine Tabelle zeigen":"Einen Bereich als Tabelle: wo die Daten stehen, mit oder ohne Kopfzeile",!1,!1,c,c,B.c))}else{n=b0.c.b
if(n===B.i||n===B.z)j.push(new A.k(a,c,c,B.d,c,b,new A.up(b0),"Eine neue, leere Tabelle",!1,!1,c,c,B.c))}j.push(q.$3("derive",a0,"Zuerst eine Tabelle mit Daten zeigen: Eine PivotTable fasst sie zusammen."))
j.push(q.$3("add.column","+ Spalte \u2026",r))
n=A.c([new A.al("Tabellen",j),new A.al("Diagramme",A.c([q.$3("chart","Diagramm","Ein Diagramm zeigt eine PivotTable: zuerst eine einf\xfcgen oder zeigen.")],m))],h)
k=A.c([],m)
if(l.length!==0){j=A.c([],t.h)
for(g=l.length,f=0;f<l.length;l.length===g||(0,A.p)(l),++f){e=l[f]
j.push(new A.k("take.from",c,c,B.d,c,"Daten aus "+A.b(e.h(0,a3))+" \xfcbernehmen \u2026",new A.uq(b0,e),"Die Zeilen dieser Datei anstelle der Daten hier, wenn sie gebaut ist wie diese Daten: Formeln, Namen und alles, was hier ge\xe4ndert wurde, bleiben",!1,!1,c,c,B.c))}k.push(new A.k("refresh",c,c,j,c,a2,c,"Die Zeilen einer Datei, die gebaut ist wie diese Daten (die Datei vom n\xe4chsten Monat): Formeln und alles, was hier ge\xe4ndert wurde, bleiben",!1,!1,c,c,B.c))}else k.push(new A.k("refresh",c,c,B.d,c,a2,c,"Im Ordner liegt keine Datei, aus der neue Daten k\xe4men",!1,!1,c,c,B.c))
j=A.c([q.$2("filter.values","Nach Werten filtern \u2026")],m)
g=p.$1("greater.than")
if(g!=null)j.push(g)
g=p.$1("less.than")
if(g!=null)j.push(g)
g=p.$1("between")
if(g!=null)j.push(g)
g=A.c([q.$2("type","Datentyp")],m)
d=p.$1("fields.as.columns")
if(d!=null)g.push(d)
d=p.$1("count.as.column")
if(d!=null)g.push(d)
k=A.c([new A.al("Daten abrufen",k),new A.al("Sortieren und Filtern",j),new A.al("Datentools",g)],h)
j=A.c([new A.al("Formel\xfcberwachung",A.c([new A.k("formulas",c,c,B.d,c,"Formeln anzeigen",new A.ur(b0),"Alle berechneten Spalten und Zellen der Tabellen mit ihrer Logik, auf einen Blick",b0.c.b===B.z,!1,c,c,B.c),q.$3("to.data","In Daten umwandeln","Zuerst eine berechnete Spalte w\xe4hlen (\u0192 im Kopf).")],m))],h)
if(b0.gM())j.push(new A.al("Berechnung",A.c([new A.k("run",c,c,B.d,c,"Neu berechnen",new A.us(b0),"Daten und Formeln in die Mappe \xfcbernehmen und alles so rechnen, wie Excel es tut",!1,!1,c,c,B.c)],m)))
if(b0.gM())j.push(new A.al(a4,A.c([new A.k("program",c,c,B.d,c,a4,new A.ut(b0),"Die Formeln als Python-Projekt auf Polars: wie weit es ohne die Mappe rechnet, zum Mitnehmen und Weiterbauen",b0.c.b===B.D,!1,c,c,B.c)],m)))
o=A.c([new A.aM("Datei",B.az,!1,o,"Was die Datei ist, speichern unter, ohne die Mappe weiterarbeiten, andere Dateien"),new A.aM("Start",i,!1,c,c),new A.aM("Einf\xfcgen",n,!1,c,c),new A.aM(a1,k,!1,c,c),new A.aM("Formeln",j,!1,c,c)],t.kN)
if(s&&b0.ga1().h(0,"derived")==null){n=A.c([B.aQ],m)
if(J.j(b0.ga1().h(0,"kind"),"table")&&b0.gby()!=="read")n.push(new A.aB(c,c,c,!1,c,c,A.b(b0.ga1().h(0,a3)),new A.uu(b0),"Name","Der Name der Tabelle, wie Formeln ihn schreiben",!1,!1,!1))
else n.push(new A.m(A.b(b0.ga1().h(0,a3)),B.q,c,c))
k=A.c([],m)
if(J.j(b0.ga1().h(0,"kind"),"table"))k.push(new A.k("derive.from",c,c,B.d,c,"Mit PivotTable zusammenfassen",new A.uv(b0),"Eine PivotTable aus dieser Tabelle, die ihr folgt",!1,!1,c,c,B.c))
j=p.$1("dedupe")
if(j!=null)k.push(j)
j=A.c([],m)
i=p.$1(a5)
if(i!=null)j.push(i)
i=p.$1("table.filters")
if(i!=null)j.push(i)
i=A.c([],m)
g=p.$1(a7)
if(g!=null)i.push(g)
g=p.$1(a8)
if(g!=null)i.push(g)
g=p.$1("csv")
if(g!=null)i.push(g)
g=p.$1("parquet")
if(g!=null)i.push(g)
o.push(new A.aM("Tabellenentwurf",A.c([new A.al("Eigenschaften",n),new A.al("Tools",k),new A.al("Tabellenformatoptionen",j),new A.al(a6,i)],h),!0,c,"Die Tabelle, die gezeigt wird"))}if(s&&b0.ga1().h(0,"derived")!=null){n=A.c([B.aQ],m)
if(b0.gby()!=="read")n.push(new A.aB(c,c,c,!1,c,c,A.b(b0.ga1().h(0,a3)),new A.uw(b0),"Name","Der Name der PivotTable",!1,!1,!1))
else n.push(new A.m(A.b(b0.ga1().h(0,a3)),B.q,c,c))
k=A.c([],m)
j=p.$1("pivot.refresh")
if(j!=null)k.push(j)
j=p.$1("pivot.source")
if(j!=null)k.push(j)
j=A.c([],m)
i=p.$1("fields")
if(i!=null)j.push(i)
i=p.$1(a5)
if(i!=null)j.push(i)
i=A.c([],m)
g=p.$1(a7)
if(g!=null)i.push(g)
g=p.$1(a8)
if(g!=null)i.push(g)
g=p.$1("csv")
if(g!=null)i.push(g)
o.push(new A.aM("PivotTable-Analyse",A.c([new A.al(a0,n),new A.al(a1,k),new A.al(a9,j),new A.al(a6,i)],h),!0,c,"Die PivotTable, die gezeigt wird"))}n=b0.c
k=b0.gM()?"Die Tabellen der Mappe mit ihren Formeln: hier wird gearbeitet":"Die Tabellen"
n=A.c([new A.k("data",c,c,B.d,c,a1,new A.ul(b0),k,n.b===B.i,!1,c,c,B.c)],m)
if(b0.gM())n.push(new A.k("book",c,c,B.d,c,"Mappe",new A.um(b0),"Die Bl\xe4tter, wie Excel sie zeigt, mit den Tabellen darin",b0.c.b===B.C,!1,c,c,B.c))
k=A.c([],m)
if(b0.c.b===B.i)k.push(new A.k("card",c,c,B.d,c,"Spalte",new A.un(b0),"Zeigt neben den Daten, was die gew\xe4hlte Spalte enth\xe4lt: ihre h\xe4ufigsten Werte oder wie sie sich verteilen; ein Klick auf einen Wert filtert",b0.ok==="card",!1,c,c,B.c))
if(b0.c.b===B.i)k.push(new A.k("history",c,c,B.d,c,"Versionsverlauf",new A.uo(b0),"Zeigt neben den Daten die \xc4nderungen bisher: jede l\xe4sst sich ansehen, und man kann zu jedem Stand zur\xfcck",b0.ok==="history",!1,c,c,B.c))
k.push(A.F7(b0))
o.push(new A.aM("Ansicht",A.c([new A.al("Arbeitsmappenansichten",n),new A.al(a9,k),new A.al("Blattansicht",A.c([q.$3("save.view","Neue Ansicht \u2026",r)],m))],h),!1,c,c))
if(b0.e)n="Datei"
else{n=b0.b.cv("ribbon")
if(n==null)n="Start"}return A.F6(b0,new A.dl(o,n,A.Fh(b0)))},
F6(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=new A.u8(),c=A.c([],t.kN)
for(s=b.a,r=s.length,q=t.T,p=t.bW,o=0;o<s.length;s.length===r||(0,A.p)(s),++o){n=s[o]
m=A.c([],p)
for(l=n.b,k=l.length,j=0;j<l.length;l.length===k||(0,A.p)(l),++j){i=l[j]
h=A.c([],q)
for(g=i.b,f=g.length,e=0;e<g.length;g.length===f||(0,A.p)(g),++e)h.push(d.$1(g[e]))
m.push(new A.al(i.a,h))}c.push(new A.aM(n.a,m,n.c,n.d,n.e))}return new A.dl(c,b.b,b.c)},
ep(a,b,c){var s=0,r=A.C(t.H)
var $async$ep=A.D(function(d,e){if(d===1)return A.z(e,r)
for(;;)switch(s){case 0:a.d=!1
a.sdq(null)
a.ry=null
s=a.c.a!==b?2:3
break
case 2:s=4
return A.n(a.al(new A.a2(b,B.i,null)),$async$ep)
case 4:case 3:a.sdm(new A.c8([c,"replace",B.K,!1]))
s=5
return A.n(A.fL(a),$async$ep)
case 5:return A.A(null,r)}})
return A.B($async$ep,r)},
fL(a){return A.Fg(a)},
Fg(a){var s=0,r=A.C(t.H),q,p=2,o=[],n,m,l,k,j
var $async$fL=A.D(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:l=a.p2
if(l==null){s=1
break}p=4
j=a
s=7
return A.n(a.S("refresh_preview",A.h(["store",a.c.a,"file",l.a[0],"how",l.a[1],"key",l.a[2],"values",l.a[3]],t.N,t.z)),$async$fL)
case 7:j.sdn(c)
a.p4=null
p=2
s=6
break
case 4:p=3
k=o.pop()
n=A.ad(k)
a.sdn(null)
a.p4=A.jR(A.b(n))
s=6
break
case 3:s=2
break
case 6:a.J()
case 1:return A.A(q,r)
case 2:return A.z(o.at(-1),r)}})
return A.B($async$fL,r)},
jj(a){var s=0,r=A.C(t.H),q,p,o
var $async$jj=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:o=a.p2
if(o==null){s=1
break}p=o.a
s=5
return A.n(a.T("refresh",A.h(["file",p[0],"how",p[1],"key",p[2],"values",p[3]],t.N,t.z),new A.v9(o)),$async$jj)
case 5:s=c!=null?3:4
break
case 3:a.sdm(null)
a.sdn(null)
s=6
return A.n(a.a4(),$async$jj)
case 6:case 4:case 1:return A.A(q,r)}})
return A.B($async$jj,r)},
Fi(a){return new A.vo(a)},
Ff(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0=null,b1="changed",b2=b3.p2
b2.toString
s=b3.p3
r=new A.vb(b3)
q=b3.gaf()
p=A.F(q)
o=A.a0(new A.t(q,p.i("u(1)").a(new A.vd()),p.i("t<1>")),t.P)
p=t.s
q=A.c([],p)
n=A.H(o==null?b0:o.h(0,"columns"))
m=n.length
l=0
for(;l<n.length;n.length===m||(0,A.p)(n),++l){k=n[l]
if(k.h(0,"logic")==null)q.push(A.l(k.h(0,"name")))}j=new A.vl(b2)
n=b2.a
m=t.T
i=A.c([new A.m("Daten aktualisieren aus "+n[0],B.q,b0,b0),B.I,new A.k("cancel.take",b0,b0,B.d,b0,"Abbrechen",new A.ve(b3),b0,!1,!1,b0,b0,B.c)],m)
h=n[1]
h=A.c([new A.k("how.replace",b0,b0,B.d,b0,"Alle Zeilen ersetzen",new A.vf(r,b2),"Die Zeilen der Datei ersetzen die Zeilen hier",h==="replace",!1,b0,b0,B.c),new A.k("how.append",b0,b0,B.d,b0,"Neue Zeilen unten anf\xfcgen",new A.vg(r,b2),"Die Zeilen der Datei kommen unter die Zeilen hier",h==="append",!1,b0,b0,B.c),new A.k("how.upsert",b0,b0,B.d,b0,"Zeilen abgleichen",new A.vh(r,b2,q),"Zeilen, die es hier schon gibt, werden ersetzt, wo sie sind; neue kommen unten dazu; die \xfcbrigen bleiben",h==="upsert",!1,b0,b0,B.c)],m)
if(n[1]==="upsert"){g=A.c([],t.I)
for(f=q.length,l=0;l<q.length;q.length===f||(0,A.p)(q),++l){e=q[l]
g.push(new A.x(e,e))}h.push(new A.bM(g,A.a0(n[2],t.N),new A.vi(r,b2),"erkannt an \u2026"))}h.push(new A.k("also.values",b0,b0,B.d,b0,"Auch Einzelwerte",new A.vj(r,b2),"Auch die Einzelwerte der Datei \xfcbernehmen, jeden nach seinem Namen",n[3],!1,b0,b0,B.c))
b2=A.c([new A.P(B.j,i,b0),new A.P(B.y,h,b0)],m)
q=b3.p4
if(q!=null)b2.push(new A.P(B.j,A.c([new A.m(q,B.r,b0,b0)],m),b0))
q=s==null
if(!q){n=A.c(["Tabelle","vorher","nachher","neu","ge\xe4ndert","unver\xe4ndert","nur hier","leer werdend"],p)
i=A.c([],t.G)
for(h=A.H(s.h(0,"tables")),g=h.length,f=t.j,l=0;l<h.length;h.length===g||(0,A.p)(h),++l){d=h[l]
c=A.c([new A.m(A.b(d.h(0,"name")),B.q,b0,b0)],m)
if(!J.j(d.h(0,"found"),!0)){b=A.c([B.dJ],m)
for(e=0;e<6;++e)b.push(B.O)
B.b.v(c,b)}else if(J.j(d.h(0,"cells"),!0)){b=A.c([new A.m(A.H(d.h(0,b1)).length===0?"Einzelwerte: unver\xe4ndert":"Einzelwerte: "+J.k_(f.a(d.h(0,b1)),", "),B.c,b0,b0)],m)
for(e=0;e<6;++e)b.push(B.O)
B.b.v(c,b)}else if(d.h(0,"missing")!=null){b=A.c([new A.m("der Datei fehlt "+J.k_(f.a(d.h(0,"missing")),", "),B.r,b0,b0)],m)
for(e=0;e<6;++e)b.push(B.O)
B.b.v(c,b)}else{b=A.b(d.h(0,"before"))
a=A.b(d.h(0,"after"))
a0=A.b(d.h(0,"new"))
a1=A.b(d.h(0,b1))
a2=A.b(d.h(0,"same"))
a3=A.b(d.h(0,"here"))
a4=A.b(j.$1(d))
a5=A.c([],p)
for(a6=A.H(d.h(0,"lost")),a7=a6.length,a8=0;a8<a6.length;a6.length===a7||(0,A.p)(a6),++a8){a9=a6[a8]
a5.push(A.b(a9.h(0,"column"))+": "+A.b(a9.h(0,"empty")))}B.b.v(c,A.c([new A.m(b,B.c,b0,b0),new A.m(a,B.c,b0,b0),new A.m(a0,B.c,b0,b0),new A.m(a1,B.c,b0,b0),new A.m(a2,B.c,b0,b0),new A.m(a3+" ("+a4+")",B.c,b0,b0),new A.m(B.b.C(a5,", "),B.c,b0,b0)],m))}i.push(new A.bk(c,!1))}b2.push(new A.bK(n,i,!1))}b2.push(new A.P(B.j,A.c([B.dW,B.I,new A.k("take.in",b0,b0,B.d,b0,"\xdcbernehmen",q?b0:new A.vk(b3),b0,!1,!1,b0,b0,B.c)],m),b0))
return b2},
A_(a){var s,r,q,p,o=A.c_(t.N)
for(s=a.gaf(),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q)o.q(0,A.b(s[q].h(0,"name")).toLowerCase())
for(p=o.a+1;;++p){s=""+p
if(!o.t(0,"tabelle"+s))return"Tabelle"+s}},
dw(a,b,c){return A.F8(a,b,c)},
F8(a,b,c){var s=0,r=A.C(t.y),q,p=2,o=[],n,m,l,k,j,i
var $async$dw=A.D(function(d,e){if(d===1){o.push(e)
s=p}for(;;)switch(s){case 0:s=3
return A.n(a.b.ap("Name der Tabelle (Buchstaben, Ziffern und _; Formeln schreiben ihn so):",c),$async$dw)
case 3:k=e
j=A.j4(a,k==null?"":k)
if(J.az(j)===0){q=!1
s=1
break}p=5
k=t.N
n=A.v(k,t.z)
J.aJ(n,"store",b)
J.jY(n,a.e1(b))
J.aJ(n,"name",j)
J.aJ(n,"columns",A.c([A.h(["name","spalte1","dtype","Null"],k,k)],t.gm))
s=8
return A.n(a.S("new_table",n),$async$dw)
case 8:p=2
s=7
break
case 5:p=4
i=o.pop()
m=A.ad(i)
a.aa(A.b(m),!0)
q=!1
s=1
break
s=7
break
case 4:s=2
break
case 7:a.ad("Tabelle \xbb"+A.b(j)+"\xab angelegt: Werte eintippen; der leere Kopf rechts legt weitere Spalten an.")
s=a.c.a===b?9:10
break
case 9:s=11
return A.n(a.al(new A.a2(b,B.i,j)),$async$dw)
case 11:case 10:q=!0
s=1
break
case 1:return A.A(q,r)
case 2:return A.z(o.at(-1),r)}})
return A.B($async$dw,r)},
dx(a,b,c){return A.F9(a,b,c)},
F9(a,b,c){var s=0,r=A.C(t.H),q,p,o,n
var $async$dx=A.D(function(d,e){if(d===1)return A.z(e,r)
for(;;)switch(s){case 0:n={}
n.a=c
p=a.gM()&&!A.c4(a,b)
c=p?B.a.D(c):A.j4(a,c)
n.a=c
if(c.length===0||c===b){s=1
break}o=p?"rename":"rename_table"
s=5
return A.n(a.T(o,A.h(["region",b,p?"name":"to",c],t.N,t.z),new A.ua(n,b)),$async$dx)
case 5:s=e!=null&&a.c.c===b?3:4
break
case 3:o=a.c
s=6
return A.n(a.al(new A.a2(o.a,o.b,n.a)),$async$dx)
case 6:case 4:case 1:return A.A(q,r)}})
return A.B($async$dx,r)},
Fe(a){var s,r,q=null,p=A.c([],t.h),o=a.gaf(),n=A.F(o)
o=A.S(new A.t(o,n.i("u(1)").a(new A.v4()),n.i("t<1>")),t.P)
n=a.gaf()
s=A.F(n)
B.b.v(o,new A.t(n,s.i("u(1)").a(new A.v5()),s.i("t<1>")))
s=o.length
r=0
for(;r<o.length;o.length===s||(0,A.p)(o),++r)p.push(new A.v6(o[r],a).$0())
p.push(new A.k("new.table",q,q,B.d,q,"+",new A.v7(a),"Neue Tabelle",!1,!1,q,q,B.c))
return p},
eo(a,b,c){var s=0,r=A.C(t.H),q,p
var $async$eo=A.D(function(d,e){if(d===1)return A.z(e,r)
for(;;)switch(s){case 0:p=A.v(t.N,t.z)
p.j(0,"store",a.c.a)
p.v(0,b)
s=2
return A.n(a.S("export",p),$async$eo)
case 2:q=e
a.ad(c.$1(q))
a.b.aP(q)
return A.A(null,r)}})
return A.B($async$eo,r)},
BG(a,b){var s,r,q,p,o
if(b.length===0)return""
s=new A.tZ()
r=A.c([],t.s)
for(q=A.aE(b,0,A.b6(4,"count",t.S),A.F(b).c),p=q.$ti,q=new A.T(q,q.gk(0),p.i("T<Q.E>")),p=p.i("Q.E");q.l();){o=q.d
if(o==null)o=p.a(o)
r.push(A.b(o.h(0,"table"))+"["+A.b(o.h(0,"column"))+"] ("+A.b(s.$1(o.h(0,"why")))+")")}r=B.b.C(r,", ")
q=b.length
q=q>4?" und "+(q-4)+" weitere":""
return" Als Werte statt als Formel: "+r+q+"."},
fM(a){var s=0,r=A.C(t.H),q,p,o,n,m,l,k,j,i,h,g,f,e
var $async$fM=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:e=a.c.a
e.toString
p=B.a.a0(B.b.ga5(B.a.av(e,A.q("[/\\\\]",!0,!1,!1))),A.q("\\.store$",!0,!1,!1),"")
e=a.b
s=3
return A.n(e.ap("Als Excel-Datei speichern unter:",B.a.a0(p,A.q("\\.(xlsx|xlsm|xls)$",!1,!1,!1),"")+" (bearbeitet).xlsx"),$async$fM)
case 3:o=c
n=o==null?null:J.Do(o)
if(n==null||n.length===0){s=1
break}if(n.toLowerCase()===p.toLowerCase()){a.aa("Die Datei "+p+" bleibt, wie sie war: bitte einen anderen Namen w\xe4hlen.",!0)
s=1
break}o=a.c
m=B.a.aE(n.toLowerCase(),".xlsx")?n:n+".xlsx"
l=t.N
k=t.z
s=4
return A.n(a.S("export",A.h(["store",o.a,"path",m],l,k)),$async$fM)
case 4:j=c
i=t.Y.a(j.h(0,"analyses"))
m=A.b(j.h(0,"file"))
o=j.h(0,"run")!=null?" (vorher gerechnet)":""
h=i==null
g=h?"":" Die Auswertungen stehen in "+A.b(i.h(0,"file"))+"."
f=A.S(A.H(j.h(0,"values")),t.P)
B.b.v(f,A.H(h?null:i.h(0,"values")))
a.ad("Als Excel-Datei gespeichert: "+m+o+"."+g+A.BG(a,f))
e.aP(j)
if(!h)e.aP(i.U(0,l,k))
a.skB(new A.at(A.b(j.h(0,"file")),j,new A.aV(Date.now(),0,!1)))
s=5
return A.n(a.a4(),$async$fM)
case 5:case 1:return A.A(q,r)}})
return A.B($async$fM,r)},
Fc(a){var s,r,q,p,o=null
if(a.c.b===B.i){s=t.Y.a(a.w.h(0,"views"))
r=s==null?B.Q:s}else r=B.Q
s=A.c([],t.T)
if(a.ok==="card"&&a.ry==null)B.b.v(s,A.Dp(a))
if(a.ok==="history")B.b.v(s,A.Dr(a))
if(a.ok==="legend")B.b.v(s,B.bE)
if(r.gV(r))s.push(B.e2)
for(q=r.gag(),q=q.gB(q);q.l();){p=q.gp()
s.push(new A.k(o,o,o,B.d,o,A.b(p.a),new A.uz(a,p),o,!1,!0,o,A.b(J.am(p.b,"region")),B.c))}return s},
Fb(a){var s,r,q,p,o,n,m,l,k,j="name",i=A.c([],t.h)
for(s=a.x,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
o=A.l(p.h(0,j))
n=a.c
m=A.l(p.h(0,j))
l=A.b(p.h(0,"rows"))
k=A.b(p.h(0,"cols"))
i.push(a.iV(o,new A.a2(n.a,B.C,m),J.j(p.h(0,j),a.c.c),l+" Zeilen \xd7 "+k+" Spalten"))}return i},
Fd(a){var s,r,q,p,o,n,m,l,k,j,i,h=null,g=new A.uU(a),f=a.a,e=f.geG(),d=A.v(t.N,t.P)
for(s=A.H(a.r.h(0,"stores")),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
d.j(0,A.l(p.h(0,"name")),p)}o=A.H(a.r.h(0,"files"))
s=d.$ti.i("b1<1>")
r=s.i("t<o.E>")
n=A.S(new A.t(new A.b1(d,s),s.i("u(o.E)").a(new A.uL(o)),r),r.i("o.E"))
m=new A.uT()
s=e==null
r=s?"":", oder eine Datei hierher ziehen (Excel oder CSV)"
l=s?h:new A.uM(a,e,g)
k=t.T
l=A.c([new A.e2("Hier beginnen: Zellen in Excel kopieren und hier einf\xfcgen (Strg/\u2318 V)"+r+". Daraus wird sofort eine Tabelle.",new A.uN(a,new A.uV(a)),l)],k)
if(o.length===0&&d.a===0&&!s)B.b.v(l,A.c([B.dh,B.d6,new A.k("sample",h,h,B.d,h,"Beispielmappe \xf6ffnen",new A.uO(a,g),"Eine kleine Mappe mit Ums\xe4tzen und Formeln, zum Ausprobieren",!1,!1,h,h,B.c)],k))
l.push(B.dd)
l.push(B.c9)
l.push(B.dK)
l.push(B.ea)
if(s&&o.length===0)l.push(B.d3)
r=A.c([],t.G)
for(j=o.length,q=0;q<o.length;o.length===j||(0,A.p)(o),++q)r.push(new A.uP(o[q],d,a,m,g).$0())
for(d=n.length,q=0;q<n.length;n.length===d||(0,A.p)(n),++q){p=n[q]
r.push(new A.bk(A.c([a.cU(p,new A.a2(p,B.i,h)),B.dg,B.O,B.O],k),!1))}l.push(new A.bK(B.K,r,!1))
if(!s)l.push(new A.k("add.book",h,h,B.d,h,"Mappe hinzuf\xfcgen \u2026",new A.uQ(a,e,g),"Eine Excel-Mappe, eine Parquet-Datei oder eine CSV-Datei",!1,!1,h,h,B.c))
i=f.gh6()
f={}
f.a=null
if(i!=null){f.a=i
l.push(new A.k("open.folder",h,h,B.d,h,"Ordner \xf6ffnen \u2026",new A.uR(f,a),"In einem Ordner dieses Rechners arbeiten: Mappen, Parquet- und CSV-Dateien darin \xf6ffnen, \xc4nderungen werden dort gespeichert",!1,!1,h,h,B.c))}l.push(new A.k("new.set",h,h,B.d,h,"Neue Tabelle \u2026",new A.uS(a),"Tabellen mit Formeln, ohne Excel-Mappe",!1,!1,h,h,B.c))
return A.c([new A.P(B.w,l,h)],k)},
Fu(a1){var s,r,q,p,o,n,m,l,k=null,j="name",i="sheet",h=a1.ga1(),g=new A.wz(),f=new A.wD(),e=new A.wC(),d=A.js(a1),c=A.H(a1.w.h(0,"stacks")),b=A.As(d.a,d.b,d.c),a=t.T,a0=A.c([],a)
if(a1.gM())a0.push(new A.k("check.data",k,k,B.d,k,"Daten gegen die Mappe pr\xfcfen",new A.wA(a1),k,!1,!1,k,k,B.c))
else a0.push(B.em)
if(a1.gM()&&c.length!==0)a0.push(new A.k("add.sheet",k,k,B.d,k,"Blatt hinzuf\xfcgen \u2026",new A.wB(a1,c),k,!1,!1,k,k,B.c))
b=A.c([B.db,new A.m(b,B.c,k,k),new A.P(B.y,a0,k)],a)
a0=a1.y1
if(a0.length!==0)b.push(new A.m(a0,B.a3,k,k))
a0=A.c([],t.G)
for(s=a1.gaf(),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
o=a1.cU(A.l(p.h(0,j)),new A.a2(a1.c.a,B.z,A.l(p.h(0,j))))
n=p.h(0,"kind")
m=B.A.h(0,n)
n=m==null?A.b(n):m
if(p.h(0,i)==null)m="\u2013"
else{m=A.b(p.h(0,i))
l=p.h(0,"ref")
m+=A.b(l==null?"":l).length===0?"":"!"+A.b(p.h(0,"ref"))}l=p.h(0,i)==null?"Nicht aus der Mappe: hier angelegt":k
a0.push(new A.bk(A.c([o,new A.m(n,B.c,k,k),new A.m(m,B.c,l,k),new A.m(""+A.H(p.h(0,"columns")).length,B.c,k,k),new A.m(A.b(e.$2(p,g)),B.c,k,k),new A.m(A.b(e.$2(p,f)),B.c,k,k)],a),J.j(p.h(0,j),a1.c.c)))}b.push(new A.bK(B.bD,a0,!1))
if(h!=null)B.b.v(b,A.Ft(a1,h))
return A.c([new A.P(B.w,b,k)],a)},
js(a){var s,r,q,p,o,n,m,l,k=a.w
k=A.H(k==null?null:k.h(0,"tables"))
s=A.F(k)
r=s.i("db<1,w<a,@>>")
q=r.i("t<o.E>")
p=A.S(new A.t(new A.db(k,s.i("o<w<a,@>>(1)").a(new A.wF()),r),r.i("u(o.E)").a(new A.wG()),q),q.i("o.E"))
o=A.v(t.N,t.S)
for(k=A.F(p),s=k.i("u(1)"),r=s.a(new A.wH()),q=B.b.gB(p),r=new A.cz(q,r,k.i("cz<1>"));r.l();){n=q.gp().h(0,"why")
m=A.ca(B.b.gA(A.b(n==null?"":n).split(":")))
n=o.h(0,m)
o.j(0,m,(n==null?0:n)+1)}r=o.$ti.i("aC<1,2>")
r=A.S(new A.aC(o,r),r.i("o.E"))
B.b.aJ(r,new A.wI())
q=A.F(r)
l=new A.Y(r,q.i("a(1)").a(new A.wJ()),q.i("Y<1,a>")).C(0,", ")
return new A.at(new A.t(p,s.a(new A.wK()),k.i("t<1>")).gk(0),p.length,l)},
Ft(a,b){var s,r,q,p,o,n="kind",m=null,l=J.j(b.h(0,n),"stack"),k=A.l(b.h(0,"name")),j=A.H(b.h(0,"members")),i=b.h(0,n),h=B.A.h(0,i)
i=h==null?A.b(i):h
h=t.T
i=A.c([new A.m(k+" \u2013 "+i,B.p,m,m)],h)
if(l)i.push(new A.m("gleich gebaute Bl\xe4tter: "+A.b(b.h(0,"sheet")),B.h,m,m))
if(a.gM()&&!l)i.push(new A.k("rename.item",m,m,B.d,m,"umbenennen \u2026",new A.wv(a,k),"Der Region einen Namen geben, der sagt, was sie ist. Die Mappe selbst \xe4ndert sich dadurch nicht.",!1,!1,m,m,B.c))
s=A.c([J.j(b.h(0,n),"cells")?"Zelle":"Spalte","Typ","Formel","Stand","liest","Ausnahmen"],t.s)
r=A.c([],t.G)
for(q=A.H(b.h(0,"columns")),p=q.length,o=0;o<q.length;q.length===p||(0,A.p)(q),++o)r.push(new A.ww(q[o],b,a,l,k,j).$0())
return A.c([new A.P(B.y,i,m),new A.bK(s,r,!0)],h)},
fT(a,b){var s=0,r=A.C(t.H),q,p
var $async$fT=A.D(function(c,d){if(c===1)return A.z(d,r)
for(;;)switch(s){case 0:s=3
return A.n(a.b.ap("Neuer Name f\xfcr \xbb"+b+"\xab:",b),$async$fT)
case 3:p=d
if(p==null||p.length===0||p===b){s=1
break}s=6
return A.n(a.T("rename",A.h(["region",b,"name",p],t.N,t.z),new A.wE(b,p)),$async$fT)
case 6:s=d!=null?4:5
break
case 4:s=7
return A.n(a.al(new A.a2(a.c.a,B.z,p)),$async$fT)
case 7:case 5:case 1:return A.A(q,r)}})
return A.B($async$fT,r)},
fS(a,b){var s=0,r=A.C(t.H),q,p,o,n
var $async$fS=A.D(function(c,d){if(c===1)return A.z(d,r)
for(;;)switch(s){case 0:o=a.b
s=3
return A.n(o.ap("Welches Blatt soll kopiert werden?",b),$async$fS)
case 3:n=d
if(n==null||n.length===0){s=1
break}s=4
return A.n(o.aO("Name des neuen Blatts:"),$async$fS)
case 4:p=d
if(p==null||p.length===0){s=1
break}s=5
return A.n(a.T("add_sheet",A.h(["like",n,"name",p],t.N,t.z),new A.wq(p)),$async$fS)
case 5:case 1:return A.A(q,r)}})
return A.B($async$fS,r)},
wN(a){var s=0,r=A.C(t.H),q
var $async$wN=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:q=a
s=2
return A.n(a.S("port",A.h(["store",a.c.a],t.N,t.z)),$async$wN)
case 2:q.sb_(c)
return A.A(null,r)}})
return A.B($async$wN,r)},
h_(a,b){var s=0,r=A.C(t.H),q,p
var $async$h_=A.D(function(c,d){if(c===1)return A.z(d,r)
for(;;)switch(s){case 0:p=b
if(p){s=3
break}else d=p
s=4
break
case 3:s=5
return A.n(a.b.aD("Das Programm neu schreiben? Was darin von Hand ge\xe4ndert wurde, geht verloren."),$async$h_)
case 5:d=!d
case 4:if(d){s=1
break}p=a
s=6
return A.n(a.S("export_port",A.h(["store",a.c.a,"replace",b],t.N,t.z)),$async$h_)
case 6:p.sb_(d)
a.ad("Programm geschrieben: "+A.b(a.y2.h(0,"folder")))
a.J()
case 1:return A.A(q,r)}})
return A.B($async$h_,r)},
FD(b3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5=null,a6="how",a7="name",a8="region",a9="state",b0="can_check",b1="reason",b2=b3.y2
if(b2==null)return B.J
if(!J.j(b2.h(0,"exists"),!0)){s=t.T
r=A.c([B.aO,B.da],s)
if(b3.gM())r.push(new A.k("make.program",a5,a5,B.d,a5,"Programm erzeugen",new A.wR(b3),"Schreibt ein Python-Projekt auf Polars in den Ordner "+A.b(b2.h(0,"folder")),!1,!1,a5,a5,B.c))
else r.push(B.ds)
return A.c([new A.P(B.w,r,a5)],s)}q=A.H(b2.h(0,"items"))
p=new A.wZ(q)
s=p.$2(a6,"polars")
r=p.$2(a6,"plan")
if(typeof s!=="number")return s.cC()
if(typeof r!=="number")return A.jN(r)
if(b3.c.c==null)o=q
else{n=A.F(q)
m=n.i("t<1>")
o=A.S(new A.t(q,n.i("u(1)").a(new A.wS(b3)),m),m.i("o.E"))}l=b3.ef
n=A.F(q)
k=A.a0(new A.t(q,n.i("u(1)").a(new A.wT(l)),n.i("t<1>")),t.P)
j=J.j(b2.h(0,"checked"),!0)
n=A.c_(t.N)
m=b3.w
m=A.H(m==null?a5:m.h(0,"tables"))
i=m.length
h=0
for(;h<m.length;m.length===i||(0,A.p)(m),++h){g=m[h]
for(f=A.H(g.h(0,"columns")),e=f.length,d=0;d<f.length;f.length===e||(0,A.p)(f),++d){c=f[d]
n.q(0,A.b(g.h(0,a7))+"["+A.b(c.h(0,a7))+"]")}}m=t.s
i=A.c([],m)
for(f=q.length,h=0;e=q.length,h<e;q.length===f||(0,A.p)(q),++h){b=q[h]
if(!n.t(0,A.b(b.h(0,a8))+"["+A.b(b.h(0,a7))+"]"))i.push(A.b(b.h(0,a8))+"["+A.b(b.h(0,a7))+"]")}s=A.As(s+r,e,"")
if(j)r=" Letzte Pr\xfcfung gegen die Mappe: richtig "+A.b(p.$2(a9,"ok"))+", abweichend "+A.b(p.$2(a9,"differs"))+", nicht berechnet "+A.b(p.$2(a9,"kept"))+"."
else r=J.j(b2.h(0,b0),!0)?" Noch nicht gegen die Mappe gepr\xfcft.":""
n=t.T
r=A.c([B.aO,new A.m(s+r,B.c,a5,a5)],n)
if(i.length!==0)r.push(new A.m("Das Programm ist \xe4lter als die Daten: Es nennt "+B.b.C(i,", ")+", was es hier nicht mehr gibt. \xbbNeu erzeugen\xab schreibt es f\xfcr den Stand von jetzt.",B.r,a5,a5))
s=A.c([],n)
if(J.j(b2.h(0,b0),!0))s.push(new A.k("check",a5,a5,B.d,a5,"Pr\xfcfen",new A.wU(b3,p),"check.py des Programms ausf\xfchren: jeden Wert gegen die Mappe",!1,!1,a5,a5,B.c))
i=b2.h(0,"url")!=null?"Herunterladen":"Ordner zeigen"
s.push(new A.k("program.deliver",a5,a5,B.d,a5,i,new A.wV(b3,b2),a5,!1,!1,a5,a5,B.c))
s.push(new A.k("remake",a5,a5,B.d,a5,"Neu erzeugen \u2026",b3.gM()?new A.wW(b3):a5,a5,!1,!1,a5,a5,B.c))
i=b3.c
if(i.c!=null)s.push(b3.cU("alle Tabellen",new A.a2(i.a,B.D,a5)))
s.push(new A.k("for.developers",a5,a5,B.d,a5,"F\xfcr Entwickler und Agenten",new A.wX(b3),"Wo das Programm liegt, wie es geschrieben ist und wie man es weiterbaut",b3.br,!1,a5,a5,B.c))
r.push(new A.P(B.y,s,a5))
if(b3.br)r.push(new A.P(B.T,A.c([new A.m("Ordner: "+A.b(b2.h(0,"folder"))+" \xb7 "+A.b(p.$2(a6,"polars"))+" lesbar geschrieben, "+A.b(p.$2(a6,"plan"))+" als \xdcbersetzung des Rechenkerns.",B.k,a5,a5),B.e9],n),a5))
s=A.c(["Tabelle","Spalte oder Zelle","Formel","Stand","Gepr\xfcft"],m)
if(b3.br)s.push("Zeile")
m=A.c([],t.G)
for(i=o.length,h=0;h<o.length;o.length===i||(0,A.p)(o),++h){b=o[h]
f=A.b(b.h(0,a8))
e=A.b(b.h(0,a7))
if(b.h(0,"logic")!=null){a=b.h(0,"logic")
a0=A.b(a)
a1=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
a=a1.b.test(a0)||B.a.t(a0,"pl.col(")?A.b(a):A.bA(A.b(a),b3.gah(),!0,!0)}else a=A.b(b.h(0,"formula"))
a0=B.bH.h(0,b.h(0,a6))
if(a0==null)a0=A.b(b.h(0,a6))
a1=J.j(b.h(0,a6),"rest")?B.N:B.V
a2=b.h(0,b1)==null?B.bK.h(0,b.h(0,a6)):A.ca(b.h(0,b1))
a3=B.bJ.h(0,b.h(0,a9))
if(a3==null)a3="\u2013"
a4=J.j(b.h(0,a9),"differs")?B.r:B.c
a4=A.c([new A.m(f,B.c,a5,a5),new A.k(a5,a5,a5,B.d,a5,e,new A.wY(b3,b),a5,!1,!0,a5,a5,B.c),new A.m(a,B.U,a5,a5),new A.m(a0,a1,a2,a5),new A.m(a3,a4,a5,a5)],n)
if(b3.br)a4.push(new A.m(A.b(b.h(0,"line")),B.c,a5,a5))
m.push(new A.bk(a4,A.b(b.h(0,a8))+"/"+A.b(b.h(0,a7))===l))}r.push(new A.bK(s,m,!0))
if(k!=null){s=A.b(k.h(0,a8))
m=A.b(k.h(0,a7))
i=b3.br?": port/calc.py, Zeile "+A.b(k.h(0,"line")):", wie das Programm es rechnet"
i=A.c([new A.m(s+" \xb7 "+m+i,B.p,a5,a5)],n)
if(k.h(0,b1)!=null)i.push(new A.m(A.ca(k.h(0,b1)),B.k,a5,a5))
i.push(new A.m(A.b(k.h(0,"code")),B.a3,a5,a5))
B.b.v(r,i)}return A.c([new A.P(B.w,r,a5)],n)},
HX(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f=A.jH(a.a,!0),e=a.b
A:{s=null
if(e!=null){s=A.c([],t.kN)
for(r=e.a,q=r.length,p=t.bW,o=0;o<r.length;r.length===q||(0,A.p)(r),++o){n=r[o]
m=A.c([],p)
for(l=n.b,k=l.length,j=0;j<l.length;l.length===k||(0,A.p)(l),++j){i=l[j]
h=A.jH(i.b,!1)
g=h.length
if(g!==0)m.push(new A.al(i.a,h))}s.push(new A.aM(n.a,m,n.c,n.d,n.e))}s=new A.dl(s,e.b,e.c)
break A}break A}r=A.jH(a.c,!1)
q=A.jH(a.d,!1)
p=A.c([],t.h)
for(m=a.e,l=m.length,o=0;o<m.length;m.length===l||(0,A.p)(m),++o){k=A.jF(m[o])
if(k!=null)p.push(k)}return new A.iy(f,s,r,q,p,a.f,a.r)},
jF(a){var s,r,q,p,o,n=null,m=a.a
if(m!=null&&!B.cN.t(0,m))return n
s=A.c([],t.h)
for(r=a.d,q=r.length,p=0;o=r.length,p<o;r.length===q||(0,A.p)(r),++p){o=A.jF(r[p])
if(o!=null)s.push(o)}r=a.r
if(r==null&&o!==0&&!new A.t(s,t.cj.a(new A.xD()),t.mX).gB(0).l())return n
return new A.k(m,a.b,n,s,n,a.f,r,a.w,a.x,a.y,a.z,a.Q,a.as)},
jH(a,b){var s,r,q,p=A.c([],t.T)
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.p)(a),++r){q=A.GS(a[r],b)
if(q!=null)p.push(q)}return p},
GS(a,b){var s,r,q,p,o,n,m,l,k,j,i,h=null
A:{if(a instanceof A.k){s=A.jF(a)
break A}s=a instanceof A.aB
r=h
q=!1
if(s){if(a.e==null){q=a.x
q=B.a.E(q,"Suchen")||B.a.E(q,"Werte suchen")}else q=!0
p=a}else p=r
if(q){s=p
break A}if(s){s=a.r
if(s.length===0)s=r
else{r=a.z?B.U:B.c
r=new A.m(s,r,a.y,h)
s=r}break A}if(a instanceof A.P){s=new A.P(a.a,A.jH(a.b,b),h)
break A}s=a instanceof A.bM
if(s){r=b
o=a}else{o=r
r=!1}if(r){s=o
break A}n={}
n.a=null
if(s){n.a=a
s=a.a
r=A.F(s)
r=A.a0(new A.t(s,r.i("u(1)").a(new A.yb(n)),r.i("t<1>")),t.O)
s=r==null?h:r.b
s=new A.m(s==null?"":s,B.h,h,h)
break A}if(a instanceof A.e2){s=new A.m(a.a,B.k,h,h)
break A}m={}
m.a=null
if(a instanceof A.d7){m.a=a
s=A.c([],t.iT)
for(r=a.a,q=r.length,l=0;l<r.length;r.length===q||(0,A.p)(r),++l){k=r[l]
if(!k.f)s.push(new A.bG(k.a,k.b,k.c,k.d,h,!1,B.d,k.w,k.x,k.y,k.z,k.Q,k.as,k.at,k.ax,k.ay))}r=m.a
q=r.x
q=q==null?h:A.jF(q)
j=m.a
i=j.d==null?h:new A.yc(m)
r=A.zF(new A.yd(m),s,j.z,j.Q,h,r.w,!1,j.ax,r.f,i,q,j.y,h,r.b,h)
s=r
break A}s=a
break A}return s},
fm:function fm(a,b,c){this.a=a
this.b=b
this.c=c},
hv:function hv(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r){var _=this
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
_.fr=_.dy=_.dx=_.db=null
_.fx=300
_.k2=_.k1=_.id=_.go=_.fy=null
_.k3=0
_.p4=_.p3=_.p2=_.p1=_.ok=_.k4=null
_.R8=l
_.RG=!1
_.rx=""
_.to=_.ry=null
_.x1=m
_.xr=_.x2=null
_.y1=""
_.ef=_.y2=null
_.ck=_.br=!1
_.eg=_.bJ=null
_.bf=0
_.eh=n
_.aQ=null
_.d7=o
_.fY=p
_.d8=q
_.ei=null
_.cl=r},
k0:function k0(a){this.a=a},
k1:function k1(a){this.a=a},
k9:function k9(a,b){this.a=a
this.b=b},
kd:function kd(a){this.a=a},
k5:function k5(a,b){this.a=a
this.b=b},
k4:function k4(a,b){this.a=a
this.b=b},
k2:function k2(){},
kb:function kb(){},
kc:function kc(a){this.a=a},
ka:function ka(a){this.a=a},
k6:function k6(){},
k3:function k3(a,b){this.a=a
this.b=b},
k7:function k7(){},
k8:function k8(a){this.a=a},
ll:function ll(a){this.a=a},
lm:function lm(a){this.a=a},
lf:function lf(a,b,c){this.a=a
this.b=b
this.c=c},
le:function le(a,b,c){this.a=a
this.b=b
this.c=c},
lg:function lg(a,b){this.a=a
this.b=b},
ld:function ld(a,b){this.a=a
this.b=b},
lh:function lh(a,b){this.a=a
this.b=b},
lc:function lc(a,b){this.a=a
this.b=b},
li:function li(a,b,c){this.a=a
this.b=b
this.c=c},
lb:function lb(a,b,c){this.a=a
this.b=b
this.c=c},
lr:function lr(a){this.a=a},
ls:function ls(a){this.a=a},
lj:function lj(){},
ln:function ln(a,b){this.a=a
this.b=b},
lo:function lo(){},
lp:function lp(a){this.a=a},
lq:function lq(a){this.a=a},
lk:function lk(){},
kA:function kA(a){this.a=a},
ky:function ky(a){this.a=a},
kz:function kz(a){this.a=a},
la:function la(a){this.a=a},
l9:function l9(){},
kT:function kT(a,b){this.a=a
this.b=b},
kS:function kS(a,b){this.a=a
this.b=b},
kU:function kU(a,b){this.a=a
this.b=b},
ki:function ki(a,b){this.a=a
this.b=b},
kR:function kR(a){this.a=a},
ku:function ku(){},
kv:function kv(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
kx:function kx(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
kw:function kw(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
km:function km(){},
kn:function kn(a){this.a=a},
ko:function ko(a){this.a=a},
kp:function kp(a){this.a=a},
kl:function kl(a,b){this.a=a
this.b=b},
kq:function kq(a,b){this.a=a
this.b=b},
kk:function kk(a,b){this.a=a
this.b=b},
kr:function kr(){},
ks:function ks(){},
kt:function kt(a,b){this.a=a
this.b=b},
kj:function kj(a,b){this.a=a
this.b=b},
kP:function kP(a){this.a=a},
kQ:function kQ(){},
kO:function kO(){},
kI:function kI(a,b){this.a=a
this.b=b},
kH:function kH(a,b){this.a=a
this.b=b},
kC:function kC(a){this.a=a},
kJ:function kJ(a){this.a=a},
kG:function kG(a){this.a=a},
kK:function kK(a,b){this.a=a
this.b=b},
kF:function kF(a,b){this.a=a
this.b=b},
kL:function kL(){},
kM:function kM(a){this.a=a},
kE:function kE(a){this.a=a},
kN:function kN(a,b){this.a=a
this.b=b},
kD:function kD(a,b){this.a=a
this.b=b},
kB:function kB(a){this.a=a},
kZ:function kZ(a){this.a=a},
l7:function l7(a,b){this.a=a
this.b=b},
l8:function l8(a,b){this.a=a
this.b=b},
l_:function l_(a,b,c){this.a=a
this.b=b
this.c=c},
kY:function kY(a,b){this.a=a
this.b=b},
l0:function l0(a,b,c){this.a=a
this.b=b
this.c=c},
kX:function kX(a,b){this.a=a
this.b=b},
l1:function l1(a){this.a=a},
kW:function kW(a){this.a=a},
l2:function l2(a,b,c){this.a=a
this.b=b
this.c=c},
kV:function kV(a,b,c){this.a=a
this.b=b
this.c=c},
l3:function l3(a){this.a=a},
l4:function l4(){},
l6:function l6(a){this.a=a},
l5:function l5(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
o3:function o3(a){this.a=a},
o1:function o1(a){this.a=a},
o2:function o2(a,b){this.a=a
this.b=b},
nY:function nY(a,b,c){this.a=a
this.b=b
this.c=c},
nX:function nX(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
o_:function o_(a){this.a=a},
o0:function o0(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
nV:function nV(a,b,c){this.a=a
this.b=b
this.c=c},
nZ:function nZ(a,b){this.a=a
this.b=b},
nW:function nW(a,b){this.a=a
this.b=b},
og:function og(a){this.a=a},
oh:function oh(a){this.a=a},
o9:function o9(a){this.a=a},
oa:function oa(a,b){this.a=a
this.b=b},
ob:function ob(a,b){this.a=a
this.b=b},
oc:function oc(a,b){this.a=a
this.b=b},
od:function od(a){this.a=a},
oe:function oe(a){this.a=a},
rZ:function rZ(a,b,c){this.a=a
this.b=b
this.c=c},
rY:function rY(a,b){this.a=a
this.b=b},
tl:function tl(a){this.a=a},
rR:function rR(){},
oj:function oj(a){this.a=a},
oi:function oi(a,b){this.a=a
this.b=b},
tk:function tk(a){this.a=a},
rk:function rk(a){this.a=a},
rT:function rT(){},
tc:function tc(){},
td:function td(a,b){this.a=a
this.b=b},
t9:function t9(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
ta:function ta(a,b){this.a=a
this.b=b},
t8:function t8(a,b){this.a=a
this.b=b},
tb:function tb(a,b,c){this.a=a
this.b=b
this.c=c},
ot:function ot(a){this.a=a},
ou:function ou(a){this.a=a},
ov:function ov(){},
rl:function rl(){},
rm:function rm(a){this.a=a},
ti:function ti(a,b){this.a=a
this.b=b},
tj:function tj(a,b,c){this.a=a
this.b=b
this.c=c},
te:function te(a,b,c){this.a=a
this.b=b
this.c=c},
tf:function tf(a,b,c){this.a=a
this.b=b
this.c=c},
tg:function tg(a,b){this.a=a
this.b=b},
th:function th(a){this.a=a},
rC:function rC(a){this.a=a},
rD:function rD(a){this.a=a},
rH:function rH(a){this.a=a},
rI:function rI(a,b){this.a=a
this.b=b},
rJ:function rJ(a,b,c){this.a=a
this.b=b
this.c=c},
rE:function rE(a,b){this.a=a
this.b=b},
ro:function ro(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
rp:function rp(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
rF:function rF(){},
rG:function rG(a){this.a=a},
rq:function rq(a){this.a=a},
rr:function rr(a,b,c){this.a=a
this.b=b
this.c=c},
rs:function rs(a,b,c){this.a=a
this.b=b
this.c=c},
ru:function ru(a,b,c){this.a=a
this.b=b
this.c=c},
rw:function rw(a,b,c){this.a=a
this.b=b
this.c=c},
rv:function rv(a,b){this.a=a
this.b=b},
rx:function rx(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rn:function rn(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
ry:function ry(a,b,c){this.a=a
this.b=b
this.c=c},
rz:function rz(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rA:function rA(a,b,c){this.a=a
this.b=b
this.c=c},
rB:function rB(){},
rt:function rt(a){this.a=a},
r4:function r4(a){this.a=a},
r5:function r5(a){this.a=a},
r8:function r8(a,b){this.a=a
this.b=b},
pY:function pY(a){this.a=a},
pX:function pX(){},
r9:function r9(){},
pW:function pW(a){this.a=a},
r0:function r0(a,b){this.a=a
this.b=b},
r1:function r1(a,b){this.a=a
this.b=b},
r2:function r2(a){this.a=a},
pc:function pc(a,b,c,d,e,f,g,h,i,j,k,l,m,n){var _=this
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
pi:function pi(a,b){this.a=a
this.b=b},
ph:function ph(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pk:function pk(a,b){this.a=a
this.b=b},
pj:function pj(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
pg:function pg(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
pl:function pl(a){this.a=a},
pm:function pm(a,b,c){this.a=a
this.b=b
this.c=c},
pn:function pn(a,b){this.a=a
this.b=b},
pf:function pf(a){this.a=a},
pp:function pp(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
po:function po(a,b,c,d,e,f,g,h,i){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i},
pd:function pd(a,b,c){this.a=a
this.b=b
this.c=c},
pe:function pe(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
r3:function r3(a){this.a=a},
r7:function r7(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
r6:function r6(a){this.a=a},
ra:function ra(a,b,c){this.a=a
this.b=b
this.c=c},
ri:function ri(a,b,c){this.a=a
this.b=b
this.c=c},
rj:function rj(a,b){this.a=a
this.b=b},
rf:function rf(a,b,c){this.a=a
this.b=b
this.c=c},
re:function re(a,b){this.a=a
this.b=b},
rg:function rg(a,b,c){this.a=a
this.b=b
this.c=c},
rd:function rd(a,b,c){this.a=a
this.b=b
this.c=c},
rb:function rb(){},
rh:function rh(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
rc:function rc(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pZ:function pZ(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,a0,a1){var _=this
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
_.db=a1},
qu:function qu(a){this.a=a},
r_:function r_(a){this.a=a},
qv:function qv(a,b){this.a=a
this.b=b},
qw:function qw(a,b){this.a=a
this.b=b},
qH:function qH(a,b){this.a=a
this.b=b},
qS:function qS(a,b,c){this.a=a
this.b=b
this.c=c},
qm:function qm(a,b,c){this.a=a
this.b=b
this.c=c},
qU:function qU(a,b){this.a=a
this.b=b},
ql:function ql(a,b){this.a=a
this.b=b},
qV:function qV(a,b){this.a=a
this.b=b},
qk:function qk(a,b){this.a=a
this.b=b},
qW:function qW(a,b){this.a=a
this.b=b},
qj:function qj(a,b){this.a=a
this.b=b},
qX:function qX(a,b,c){this.a=a
this.b=b
this.c=c},
qi:function qi(a,b,c){this.a=a
this.b=b
this.c=c},
qY:function qY(a,b){this.a=a
this.b=b},
qh:function qh(a,b){this.a=a
this.b=b},
qZ:function qZ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qg:function qg(a,b,c){this.a=a
this.b=b
this.c=c},
qx:function qx(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qe:function qe(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qy:function qy(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qd:function qd(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qz:function qz(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
qc:function qc(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
qA:function qA(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
qb:function qb(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
qB:function qB(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qa:function qa(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qC:function qC(a,b){this.a=a
this.b=b},
q9:function q9(a,b){this.a=a
this.b=b},
qD:function qD(a,b){this.a=a
this.b=b},
q8:function q8(a,b){this.a=a
this.b=b},
qE:function qE(a,b){this.a=a
this.b=b},
q7:function q7(a,b){this.a=a
this.b=b},
qF:function qF(a,b,c){this.a=a
this.b=b
this.c=c},
q6:function q6(a,b,c){this.a=a
this.b=b
this.c=c},
q1:function q1(a,b){this.a=a
this.b=b},
qG:function qG(a,b,c){this.a=a
this.b=b
this.c=c},
q5:function q5(a,b,c){this.a=a
this.b=b
this.c=c},
q0:function q0(a,b){this.a=a
this.b=b},
qI:function qI(a,b,c){this.a=a
this.b=b
this.c=c},
qt:function qt(a,b,c){this.a=a
this.b=b
this.c=c},
qJ:function qJ(a,b){this.a=a
this.b=b},
qs:function qs(a,b){this.a=a
this.b=b},
qK:function qK(a,b){this.a=a
this.b=b},
qr:function qr(a,b){this.a=a
this.b=b},
qL:function qL(a,b,c){this.a=a
this.b=b
this.c=c},
qq:function qq(a,b,c){this.a=a
this.b=b
this.c=c},
qM:function qM(a,b,c){this.a=a
this.b=b
this.c=c},
qp:function qp(a,b,c){this.a=a
this.b=b
this.c=c},
qN:function qN(a,b){this.a=a
this.b=b},
qo:function qo(a,b){this.a=a
this.b=b},
q_:function q_(a){this.a=a},
qO:function qO(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qn:function qn(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
qP:function qP(a,b,c){this.a=a
this.b=b
this.c=c},
qf:function qf(a,b,c){this.a=a
this.b=b
this.c=c},
qQ:function qQ(a,b,c){this.a=a
this.b=b
this.c=c},
q4:function q4(a,b,c){this.a=a
this.b=b
this.c=c},
qR:function qR(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
q3:function q3(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
qT:function qT(a,b,c){this.a=a
this.b=b
this.c=c},
q2:function q2(a,b,c){this.a=a
this.b=b
this.c=c},
pq:function pq(a,b){this.a=a
this.b=b},
p4:function p4(a,b){this.a=a
this.b=b},
oB:function oB(){},
pr:function pr(a){this.a=a},
ps:function ps(a,b){this.a=a
this.b=b},
p3:function p3(a,b){this.a=a
this.b=b},
pD:function pD(a){this.a=a},
p2:function p2(a){this.a=a},
pO:function pO(a,b){this.a=a
this.b=b},
p1:function p1(a,b){this.a=a
this.b=b},
oA:function oA(a,b){this.a=a
this.b=b},
pQ:function pQ(a){this.a=a},
p0:function p0(a){this.a=a},
oz:function oz(a){this.a=a},
pR:function pR(a){this.a=a},
p_:function p_(a){this.a=a},
oJ:function oJ(a){this.a=a},
pS:function pS(a,b,c){this.a=a
this.b=b
this.c=c},
oZ:function oZ(a,b,c){this.a=a
this.b=b
this.c=c},
pT:function pT(a){this.a=a},
oY:function oY(a){this.a=a},
oI:function oI(){},
pU:function pU(a){this.a=a},
oW:function oW(a){this.a=a},
oH:function oH(){},
pV:function pV(a){this.a=a},
oV:function oV(a){this.a=a},
oG:function oG(){},
pt:function pt(a){this.a=a},
pu:function pu(a){this.a=a},
pv:function pv(a){this.a=a},
pw:function pw(a,b){this.a=a
this.b=b},
oU:function oU(a,b){this.a=a
this.b=b},
oF:function oF(){},
px:function px(a){this.a=a},
py:function py(a,b){this.a=a
this.b=b},
oT:function oT(a,b){this.a=a
this.b=b},
pz:function pz(a,b,c){this.a=a
this.b=b
this.c=c},
oS:function oS(a,b,c){this.a=a
this.b=b
this.c=c},
pA:function pA(a){this.a=a},
pB:function pB(a){this.a=a},
pC:function pC(a){this.a=a},
oR:function oR(a,b){this.a=a
this.b=b},
pE:function pE(a,b){this.a=a
this.b=b},
oQ:function oQ(a,b){this.a=a
this.b=b},
pF:function pF(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){var _=this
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
p6:function p6(a){this.a=a},
p7:function p7(a){this.a=a},
oP:function oP(a,b,c){this.a=a
this.b=b
this.c=c},
p8:function p8(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
p9:function p9(a){this.a=a},
pa:function pa(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
oE:function oE(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
pb:function pb(a,b){this.a=a
this.b=b},
oD:function oD(a,b,c){this.a=a
this.b=b
this.c=c},
oO:function oO(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
oy:function oy(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
oN:function oN(a,b){this.a=a
this.b=b},
oC:function oC(a,b,c){this.a=a
this.b=b
this.c=c},
pH:function pH(){},
pG:function pG(a){this.a=a},
p5:function p5(a,b){this.a=a
this.b=b},
pP:function pP(a){this.a=a},
pI:function pI(a,b,c){this.a=a
this.b=b
this.c=c},
oX:function oX(a,b){this.a=a
this.b=b},
ox:function ox(a,b){this.a=a
this.b=b},
pM:function pM(a){this.a=a},
pJ:function pJ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pK:function pK(a,b,c){this.a=a
this.b=b
this.c=c},
oM:function oM(){},
oL:function oL(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
ow:function ow(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
pN:function pN(a,b){this.a=a
this.b=b},
oK:function oK(a,b){this.a=a
this.b=b},
pL:function pL(a,b,c){this.a=a
this.b=b
this.c=c},
rX:function rX(a,b){this.a=a
this.b=b},
rU:function rU(a){this.a=a},
rV:function rV(){},
t7:function t7(){},
t4:function t4(a,b){this.a=a
this.b=b},
t3:function t3(a,b){this.a=a
this.b=b},
t5:function t5(a){this.a=a},
t2:function t2(a){this.a=a},
t0:function t0(){},
t6:function t6(a){this.a=a},
t1:function t1(a){this.a=a},
t_:function t_(){},
on:function on(){},
oo:function oo(a,b){this.a=a
this.b=b},
om:function om(a,b){this.a=a
this.b=b},
op:function op(a,b){this.a=a
this.b=b},
ol:function ol(a,b){this.a=a
this.b=b},
oq:function oq(a,b){this.a=a
this.b=b},
ok:function ok(a,b){this.a=a
this.b=b},
or:function or(a){this.a=a},
os:function os(a){this.a=a},
rP:function rP(a,b){this.a=a
this.b=b},
rL:function rL(a,b,c){this.a=a
this.b=b
this.c=c},
rN:function rN(a,b,c){this.a=a
this.b=b
this.c=c},
rM:function rM(a,b){this.a=a
this.b=b},
rO:function rO(a){this.a=a},
rQ:function rQ(a){this.a=a},
rK:function rK(a){this.a=a},
rW:function rW(a){this.a=a},
tS:function tS(a){this.a=a},
tQ:function tQ(a){this.a=a},
tT:function tT(){},
tW:function tW(a){this.a=a},
tX:function tX(a){this.a=a},
tV:function tV(a){this.a=a},
tY:function tY(a){this.a=a},
tU:function tU(a){this.a=a},
tR:function tR(a){this.a=a},
tG:function tG(){},
tH:function tH(){},
tI:function tI(){},
tJ:function tJ(){},
tK:function tK(a,b){this.a=a
this.b=b},
tL:function tL(a){this.a=a},
tM:function tM(a,b){this.a=a
this.b=b},
tN:function tN(a){this.a=a},
tO:function tO(a){this.a=a},
tP:function tP(a){this.a=a},
vp:function vp(a){this.a=a},
vm:function vm(){},
u9:function u9(a){this.a=a},
u2:function u2(a){this.a=a},
u3:function u3(a){this.a=a},
u4:function u4(a){this.a=a},
u5:function u5(a){this.a=a},
u1:function u1(a){this.a=a},
u6:function u6(a){this.a=a},
u7:function u7(a){this.a=a},
u0:function u0(a){this.a=a},
u_:function u_(){},
vn:function vn(a){this.a=a},
uh:function uh(a){this.a=a},
ux:function ux(a){this.a=a},
ui:function ui(a){this.a=a},
uj:function uj(a){this.a=a},
uk:function uk(a){this.a=a},
up:function up(a){this.a=a},
ug:function ug(a){this.a=a},
uq:function uq(a,b){this.a=a
this.b=b},
uf:function uf(a,b){this.a=a
this.b=b},
ur:function ur(a){this.a=a},
us:function us(a){this.a=a},
ue:function ue(a){this.a=a},
ut:function ut(a){this.a=a},
uu:function uu(a){this.a=a},
ud:function ud(a,b){this.a=a
this.b=b},
uv:function uv(a){this.a=a},
uc:function uc(a){this.a=a},
uw:function uw(a){this.a=a},
ub:function ub(a,b){this.a=a
this.b=b},
ul:function ul(a){this.a=a},
um:function um(a){this.a=a},
un:function un(a){this.a=a},
uo:function uo(a){this.a=a},
u8:function u8(){},
vo:function vo(a){this.a=a},
v9:function v9(a){this.a=a},
vb:function vb(a){this.a=a},
vc:function vc(a,b){this.a=a
this.b=b},
vd:function vd(){},
vl:function vl(a){this.a=a},
ve:function ve(a){this.a=a},
va:function va(a){this.a=a},
vf:function vf(a,b){this.a=a
this.b=b},
vg:function vg(a,b){this.a=a
this.b=b},
vh:function vh(a,b,c){this.a=a
this.b=b
this.c=c},
vi:function vi(a,b){this.a=a
this.b=b},
vj:function vj(a,b){this.a=a
this.b=b},
vk:function vk(a){this.a=a},
ua:function ua(a,b){this.a=a
this.b=b},
v4:function v4(){},
v5:function v5(){},
v6:function v6(a,b){this.a=a
this.b=b},
v8:function v8(a,b){this.a=a
this.b=b},
v3:function v3(a,b,c){this.a=a
this.b=b
this.c=c},
v0:function v0(a,b){this.a=a
this.b=b},
uZ:function uZ(a,b){this.a=a
this.b=b},
v1:function v1(a,b){this.a=a
this.b=b},
uY:function uY(a,b){this.a=a
this.b=b},
v2:function v2(a,b){this.a=a
this.b=b},
uX:function uX(a,b){this.a=a
this.b=b},
uW:function uW(a){this.a=a},
v7:function v7(a){this.a=a},
v_:function v_(a){this.a=a},
tZ:function tZ(){},
uz:function uz(a,b){this.a=a
this.b=b},
uy:function uy(a,b){this.a=a
this.b=b},
uU:function uU(a){this.a=a},
uV:function uV(a){this.a=a},
uL:function uL(a){this.a=a},
uK:function uK(a){this.a=a},
uT:function uT(){},
uN:function uN(a,b){this.a=a
this.b=b},
uI:function uI(a,b){this.a=a
this.b=b},
uM:function uM(a,b,c){this.a=a
this.b=b
this.c=c},
uJ:function uJ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
uO:function uO(a,b){this.a=a
this.b=b},
uH:function uH(a,b){this.a=a
this.b=b},
uP:function uP(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
uF:function uF(a,b,c){this.a=a
this.b=b
this.c=c},
uB:function uB(a,b,c){this.a=a
this.b=b
this.c=c},
uG:function uG(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
uA:function uA(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
uQ:function uQ(a,b,c){this.a=a
this.b=b
this.c=c},
uE:function uE(a,b,c){this.a=a
this.b=b
this.c=c},
uR:function uR(a,b){this.a=a
this.b=b},
uD:function uD(a,b){this.a=a
this.b=b},
uS:function uS(a){this.a=a},
uC:function uC(a){this.a=a},
wz:function wz(){},
wD:function wD(){},
wC:function wC(){},
wA:function wA(a){this.a=a},
wy:function wy(a){this.a=a},
wB:function wB(a,b){this.a=a
this.b=b},
wx:function wx(a,b){this.a=a
this.b=b},
wF:function wF(){},
wG:function wG(){},
wH:function wH(){},
wI:function wI(){},
wJ:function wJ(){},
wK:function wK(){},
wv:function wv(a,b){this.a=a
this.b=b},
wu:function wu(a,b){this.a=a
this.b=b},
ww:function ww(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
ws:function ws(a){this.a=a},
wt:function wt(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
wr:function wr(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
wE:function wE(a,b){this.a=a
this.b=b},
wq:function wq(a){this.a=a},
wR:function wR(a){this.a=a},
wQ:function wQ(a){this.a=a},
wZ:function wZ(a){this.a=a},
x_:function x_(a,b){this.a=a
this.b=b},
wS:function wS(a){this.a=a},
wT:function wT(a){this.a=a},
wU:function wU(a,b){this.a=a
this.b=b},
wP:function wP(a,b){this.a=a
this.b=b},
wV:function wV(a,b){this.a=a
this.b=b},
wW:function wW(a){this.a=a},
wO:function wO(a){this.a=a},
wX:function wX(a){this.a=a},
wY:function wY(a,b){this.a=a
this.b=b},
xD:function xD(){},
yb:function yb(a){this.a=a},
yd:function yd(a){this.a=a},
yc:function yc(a){this.a=a},
zH(a){return new A.dc(a)},
dc:function dc(a){this.a=a},
dP:function dP(){},
hV:function hV(a,b,c){this.a=a
this.b=b
this.c=c},
mn:function mn(a){this.a=a},
yv(a){var s=Math.abs(a)
if(s>=1e9)return A.aW(A.Ah(a/1e9))+" Mrd."
if(s>=1e6)return A.aW(A.Ah(a/1e6))+" Mio."
return A.aW(A.Ah(a))},
Ah(a){return a===B.f.b1(a)?B.f.am(a):B.f.am(a*100)/100},
CN(a,b){var s,r,q,p,o,n,m
if(b<=a)b=a+1
s=(b-a)/5
r=Math.pow(10,B.f.bL(Math.log(s)/2.302585092994046))
q=t.gk
p=new A.Y(A.c([1,2,5,10],q),t.f3.a(new A.zv(r)),t.aN).jE(0,new A.zw(s))
o=B.f.bL(a/p)*p
n=A.c([],q)
for(q=b+p*1e-9,m=o;m<=q;m+=p)B.b.q(n,B.f.am(m/p)*p)
if(B.b.ga5(n)<b)B.b.q(n,B.b.ga5(n)+p)
return n},
I_(a){var s,r,q,p,o,n,m,l,k,j,i,h,g=A.F(a),f=g.i("t<1>"),e=A.S(new A.t(a,g.i("u(1)").a(new A.zt()),f),f.i("o.E"))
if(e.length===0)return B.bu
s=B.b.bP(e,B.ag)
r=B.b.bP(e,B.ah)
if(s===r){g=A.yv(s)
f=e.length
return A.c([new A.at(g,f,A.aW(f))],t.mD)}q=A.CN(s,r)
if(1>=q.length)return A.e(q,1)
p=(q[1]-q[0])/2
o=B.f.bL(s/p)*p
n=Math.min(B.f.bL((r-o)/p)+1,50)
m=A.bc(n,0,!1,t.S)
for(g=e.length,f=n-1,l=0;l<e.length;e.length===g||(0,A.p)(e),++l){k=Math.min(B.f.bL((e[l]-o)/p),f)
B.b.j(m,k,B.b.h(m,k)+1)}g=A.c([],t.mD)
for(j=0;j<n;j=i){f=A.yv(o+j*p)
i=j+1
k=A.yv(o+i*p)
h=m[j]
g.push(new A.at(f+" \u2013 "+k,h,A.aW(h)))}return g},
Hf(a){var s,r,q,p,o,n,m
switch(a.a.a){case 0:s="Balkendiagramm"
break
case 1:s="Liniendiagramm"
break
case 2:s="Verteilung"
break
default:s=null}r=a.c
q=A.c([],t.s)
for(p=A.aE(r,0,A.b6(12,"count",t.S),A.F(r).c),o=p.$ti,p=new A.T(p,p.gk(0),o.i("T<Q.E>")),o=o.i("Q.E");p.l();){n=p.d
if(n==null)n=o.a(n)
q.push(n.a+": "+n.c)}m=B.b.C(q,"; ")
q=r.length
if(q===0)q=" ohne Werte"
else{q=q>12?" und "+(q-12)+" weitere":""
q=": "+m+q}return s+" \xbb"+a.b+"\xab"+q+"."},
He(a5,a6,a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2="soft",a3={},a4=A.c([],t.hf)
a4.push(new A.d5(8,16,a5.b,"start","text",13,!0))
s=a5.c
if(s.length===0){a4=A.S(a4,t.K)
a4.push(new A.d5(a6/2,a7/2,"Keine Werte","middle",a2,11,!1))
return a4}r=A.c([],t.gk)
for(q=s.length,p=0;p<s.length;s.length===q||(0,A.p)(s),++p){o=s[p].b
r.push(isFinite(o)?o:0)}n=A.CN(Math.min(0,B.b.bP(r,B.ag)),Math.max(0,B.b.bP(r,B.ah)))
a3.a=a3.b=null
q=[56,a6-12,30,a7-34]
m=q[0]
l=q[1]
a3.b=q[2]
a3.a=q[3]
k=new A.yx(a3,n)
for(q=n.length,o=m-6,j=t.fU,p=0;p<n.length;n.length===q||(0,A.p)(n),++p){i=n[p]
h=A.c([new A.x(m,k.$1(i)),new A.x(l,k.$1(i))],j)
B.b.q(a4,new A.eP(h,i===0?a2:"line",1,!1))
h=k.$1(i)
if(typeof h!=="number")return h.cC()
B.b.q(a4,new A.d5(o,h+4,A.yv(i),"end",a2,11,!1))}g=s.length
q=l-m
f=q/g
e=Math.max(1,B.f.fT(g*70/q))
d=new A.yw()
for(c=0;c<g;++c)if(B.e.ak(c,e)===0){q=a3.a
if(!(c<s.length))return A.e(s,c)
B.b.q(a4,new A.d5(m+f*(c+0.5),q+16,d.$1(s[c].a),"middle",a2,11,!1))}b=k.$1(Math.max(0,B.b.gA(n)))
A:{a=a5.a
if(B.a6===a||B.W===a){a0=a===B.W?1:Math.min(f*0.25,12)
for(q=a0/2,o=f-a0,c=0;c<g;++c){if(!(c<r.length))return A.e(r,c)
a1=Math.min(A.Hg(k.$1(r[c])),b)
if(!(c<r.length))return A.e(r,c)
j=k.$1(r[c])
if(typeof j!=="number")return j.bX()
B.b.q(a4,new A.hF(m+f*c+q,a1,Math.max(o,1),Math.abs(j-b)))}break A}if(B.al===a){q=A.c([],j)
for(c=0;c<g;++c){if(!(c<r.length))return A.e(r,c)
q.push(new A.x(m+f*(c+0.5),k.$1(r[c])))}B.b.q(a4,new A.eP(q,"t0",2,g<=60))}}return a4},
Gj(a){var s=A.a9(a,"&","&amp;")
s=A.a9(s,"<","&lt;")
s=A.a9(s,">","&gt;")
return A.a9(s,'"',"&quot;")},
Cs(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g=new A.yy()
switch(b){case"dark":s=g.$1(new A.yA())
break
case"light":s=g.$1(new A.yB())
break
case"vars":s=g.$1(new A.yC())
break
default:s=A.b(g.$1(new A.yD()))+"@media(prefers-color-scheme:dark){"+A.b(g.$1(new A.yE()))+"}"
break}r=new A.au("")
q='<svg xmlns="http://www.w3.org/2000/svg" width="'+B.e.aj(640,1)+'" height="'+B.e.aj(280,1)+'" viewBox="0 0 '+B.e.aj(640,1)+" "+B.e.aj(280,1)+'" class="xc" role="img">'
r.a=q
s=q+("<title>"+A.Gj(A.Hf(a))+"</title><style>"+s+' .xc text{font-family:system-ui,-apple-system,"Segoe UI",sans-serif}</style>')
r.a=s
r.a=s+'<rect class="xc-f-bg" width="100%" height="100%"/>'
for(s=A.He(a,640,280),q=s.length,p=0;p<s.length;s.length===q||(0,A.p)(s),++p){o=s[p]
if(o instanceof A.hF){n='<rect class="xc-f-t0" x="'+B.f.aj(o.a,1)+'" y="'+B.f.aj(o.b,1)+'" width="'+B.f.aj(o.c,1)+'" height="'+B.f.aj(o.d,1)+'"/>'
r.a+=n
continue}if(o instanceof A.eP){n=o.b
m=o.a
l=A.F(m)
l='<polyline class="xc-s-'+n+'" fill="none" stroke-width="'+B.e.aj(o.c,1)+'" points="'+new A.Y(m,l.i("a(1)").a(new A.yF()),l.i("Y<1,a>")).C(0," ")+'"/>'
l=r.a+=l
if(o.d)for(k=m.length,n='<circle class="xc-f-'+n+'" cx="',j=0;j<m.length;m.length===k||(0,A.p)(m),++j){i=m[j]
l+=n+B.f.aj(i.a,1)+'" cy="'+B.f.aj(i.b,1)+'" r="3"/>'
r.a=l}continue}if(o instanceof A.d5){n=B.f.aj(o.a,1)
m=B.f.aj(o.b,1)
l=B.e.aj(o.f,1)
k=o.r?' font-weight="600"':""
h=A.a9(o.c,"&","&amp;")
h=A.a9(h,"<","&lt;")
h=A.a9(h,">","&gt;")
n='<text class="xc-f-'+o.e+'" x="'+n+'" y="'+m+'" text-anchor="'+o.d+'" font-size="'+l+'"'+k+">"+A.a9(h,'"',"&quot;")+"</text>"
r.a+=n}}s=r.a+="</svg>"
return s.charCodeAt(0)==0?s:s},
hF:function hF(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
eP:function eP(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
d5:function d5(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
zv:function zv(a){this.a=a},
zw:function zw(a){this.a=a},
zt:function zt(){},
yx:function yx(a,b){this.a=a
this.b=b},
yw:function yw(){},
yy:function yy(){},
yz:function yz(a){this.a=a},
yA:function yA(){},
yB:function yB(){},
yC:function yC(){},
yD:function yD(){},
yE:function yE(){},
yF:function yF(){},
hG:function hG(a,b,c){var _=this
_.a=a
_.b=b
_.e=_.d=_.c=null
_.f=0
_.r=c},
bh:function bh(a,b){this.a=a
this.b=b},
m0:function m0(a,b,c,d){var _=this
_.a=a
_.b=b
_.d=_.c=0
_.e=c
_.f=0
_.r=30
_.w=d
_.x=null},
Cv(a){var s,r=new A.yJ()
switch(a){case"dark":s=r.$1(B.a0)
break
case"light":s=r.$1(B.a1)
break
default:s=A.b(r.$1(B.a1))+"@media(prefers-color-scheme:dark){"+A.b(r.$1(B.a0))+"}"
break}return s},
yJ:function yJ(){},
yK:function yK(){},
zF(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o){return new A.d7(b,n,g,j,o,i,a,f,k,l,c,d,m,e,h)},
AS(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){return new A.bG(a,f,l,h,i,d,o,n,e,b,m,g,k,c,p,j)},
iy:function iy(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
dh:function dh(a,b){this.a=a
this.b=b},
ak:function ak(){},
bZ:function bZ(a,b){this.a=a
this.b=b},
P:function P(a,b,c){this.a=a
this.b=b
this.c=c},
aF:function aF(a,b){this.a=a
this.b=b},
m:function m(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
e2:function e2(a,b,c){this.a=a
this.b=b
this.c=c},
eY:function eY(){},
bE:function bE(a,b){this.a=a
this.b=b},
dS:function dS(a,b,c){this.a=a
this.b=b
this.c=c},
k:function k(a,b,c,d,e,f,g,h,i,j,k,l,m){var _=this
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
dl:function dl(a,b,c){this.a=a
this.b=b
this.c=c},
mV:function mV(a){this.a=a},
aM:function aM(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
al:function al(a,b){this.a=a
this.b=b},
aB:function aB(a,b,c,d,e,f,g,h,i,j,k,l,m){var _=this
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
co:function co(a,b){this.a=a
this.b=b},
bM:function bM(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
bK:function bK(a,b,c){this.a=a
this.b=b
this.c=c},
bk:function bk(a,b){this.a=a
this.b=b},
cf:function cf(a,b){this.a=a
this.b=b},
d7:function d7(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o){var _=this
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
bG:function bG(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p){var _=this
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
cQ:function cQ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
aZ:function aZ(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h},
fp:function fp(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.r=f
_.w=g
_.x=h},
dm:function dm(a,b,c,d,e,f,g,h,i,j,k,l,m,n){var _=this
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
yq(a,b){var s,r,q,p,o,n,m=b.toLowerCase(),l=A.c([],t.I)
for(s=J.a3(a),r=m.length;s.l();){q=s.gp()
p=q.a
o=q.b
n=q.c
if(B.a.E(p.toLowerCase(),m)&&p.length>r)l.push(new A.x(o,n))}return A.aE(l,0,A.b6(8,"count",t.S),t.O).b3(0)},
zi(a,a0,a1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null
if(a0<0||a0>a.length)return b
s=B.a.u(a,0,a0)
r=B.a.bl(s)
q=A.q("^=?\\s*\\(?pl\\.",!0,!1,!1)
p=q.b.test(r)
if(!p&&!B.a.E(r,"="))return b
o=new A.zo()
if(p){n=A.q("[\"']([^\"']*)$",!0,!1,!1).X(s)
if(n!=null&&(A.q("[\"']",!0,!1,!1).bb(0,s).gk(0)&1)===1){q=n.b
m=q.index
if(!(m>=0&&m<s.length))return A.e(s,m)
l=a1.a
k=A.F(l)
j=k.i("+(a,a,a)(1)").a(new A.zj(s[m]))
if(1>=q.length)return A.e(q,1)
q=q[1]
q.toString
return o.$2(m+1,A.yq(new A.Y(l,j,k.i("Y<1,+(a,a,a)>")),q))}i=A.q("(pl\\.[a-z_]*|(\\.(str|dt|list|arr|struct|cat|name|bin))?\\.[a-z_0-9]*)$",!0,!1,!1).X(s)
if(i==null)return b
q=i.b
if(0>=q.length)return A.e(q,0)
m=q[0]
m.toString
l=a1.d
k=l.$ti
return o.$2(q.index,A.yq(new A.bL(new A.t(l,k.i("u(J.E)").a(new A.zk(m)),k.i("t<J.E>")),k.i("+(a,a,a)(J.E)").a(new A.zl()),k.i("bL<J.E,+(a,a,a)>")),m))}h=A.q("([A-Za-z_][A-Za-z0-9_]*)?\\[@?\\[?([^\\[\\]]*)$",!0,!1,!1).X(s)
if(h!=null){q=h.b
if(1>=q.length)return A.e(q,1)
if(q[1]==null)g=b
else{m=a1.b.ga2()
l=A.r(m)
g=A.a0(new A.t(m,l.i("u(o.E)").a(new A.zm(h)),l.i("t<o.E>")),t.N)}if(1>=q.length)return A.e(q,1)
if(q[1]==null)f=a1.a
else{m=a1.b.h(0,g)
f=m==null?B.K:m}if(2>=q.length)return A.e(q,2)
q=q[2]
m=q.length
l=A.F(f)
k=l.i("+(a,a,a)(1)").a(new A.zn(g))
q=q
q.toString
return o.$2(a0-m,A.yq(new A.Y(f,k,l.i("Y<1,+(a,a,a)>")),q))}i=A.q("[A-Za-z\xc4\xd6\xdc\xe4\xf6\xfc\xdf_][A-Za-z0-9_.\xc4\xd6\xdc\xe4\xf6\xfc\xdf]*$",!0,!1,!1).X(s)
if(i==null)return b
if((B.a.bb('"',s).gk(0)&1)===1)return b
q=i.b
m=A.c([],t.cY)
for(l=a1.a,k=l.length,e=0;e<l.length;l.length===k||(0,A.p)(l),++e){d=l[e]
j=A.q("^[A-Za-z_][A-Za-z0-9_]*$",!0,!1,!1)
m.push(new A.at(d,j.b.test(d)?d:"[@["+d+"]]","Spalte"))}for(l=a1.b.ga2(),l=l.gB(l);l.l();){k=l.gp()
m.push(new A.at(k,k+"[","Tabelle"))}for(l=a1.c,k=l.length,e=0;e<l.length;l.length===k||(0,A.p)(l),++e){c=l[e]
m.push(new A.at(c,c+"(","Funktion"))}if(0>=q.length)return A.e(q,0)
l=q[0]
l.toString
return o.$2(q.index,A.yq(m,l))},
HW(a,b,c,d){var s,r,q,p,o,n=B.a.D(a).toLowerCase()
if(B.a.E(n,"=")||B.a.E(n,"pl.")){s=d.$2(a,b)
return s}s=A.c([],t.I)
for(r=c.length,q=0;q<c.length;c.length===r||(0,A.p)(c),++q){p=c[q]
if(B.a.E(p.toLowerCase(),n)&&p.toLowerCase()!==n)s.push(new A.x(p,"Wert"))}o=A.aE(s,0,A.b6(8,"count",t.S),t.O).b3(0)
return o.length===0?null:new A.co(0,o)},
i4:function i4(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
zo:function zo(){},
zj:function zj(a){this.a=a},
zk:function zk(a){this.a=a},
zl:function zl(){},
zm:function zm(a){this.a=a},
zn:function zn(a){this.a=a},
H(a){var s,r,q,p,o=A.c([],t.t)
t.g.a(a)
s=J.a3(a==null?B.l:a)
r=t.f
q=t.N
p=t.z
while(s.l())o.push(r.a(s.gp()).U(0,q,p))
return o},
cI(a){var s,r,q,p,o,n,m,l=B.a.D(A.b(a==null?"":a)),k=B.a.aF(l,"(")
if(k<0||!B.a.aE(l,")"))return new A.x(l,B.K)
s=B.a.u(l,k+1,l.length-1)
r=A.c([],t.s)
for(q=s.length,p=0,o=0,n=0;n<q;++n){m=s[n]
if(m==="(")++p
if(m===")")--p
if(m===","&&p===0){B.b.q(r,B.a.D(B.a.u(s,o,n)))
o=n+1}}q=B.a.D(B.a.L(s,o))
if(q.length!==0)B.b.q(r,q)
return new A.x(B.a.u(l,0,k),r)},
jI(a){var s,r,q=A.cI(a)
A:{if("Enum"===q.a){s=q.b
r=s
break A}r=null
break A}return r},
jL(a){var s,r,q,p,o,n,m,l,k=A.cI(a)
A:{if("Struct"===k.a){s=k.b
r=A.c([],t.I)
for(q=s.length,p=t.s,o=0;o<s.length;s.length===q||(0,A.p)(s),++o){n=A.c(s[o].split(":"),p)
if(n.length>=1){m=n[0]
l=B.b.bY(n,1)
r.push(new A.x(B.a.D(m),B.a.D(B.b.C(l,":"))))}}break A}r=null
break A}return r},
eH(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=null,d=A.cI(a)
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
r="Liste von "+A.eH(l)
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
r=g+" \xd7 "+A.eH(l)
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
dL(a0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null,a=A.cI(a0)
A:{s=a.a
if("Enum"===s){r="Auswahl aus: "+B.b.C(a.b,", ")
break A}if("Struct"===s){r=A.c([],t.s)
for(q=A.jL(a0),p=q.length,o=0;o<q.length;q.length===p||(0,A.p)(q),++o){n=q[o]
r.push(n.a+" ("+A.eH(n.b)+")")}r="Felder: "+B.b.C(r,", ")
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
r=A.jL(f)!=null
g=!0}else r=q
e=!0
d=!0}else{r=q
e=!1
d=!1}if(r){r=A.c([],t.s)
for(q=A.jL(f),p=q.length,o=0;o<q.length;q.length===p||(0,A.p)(q),++o){n=q[o]
r.push(n.a+" ("+A.eH(n.b)+")")}r="Je Zeile eine Tabelle mit den Spalten "+B.b.C(r,", ")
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
g=!0}q=A.dL(f).length!==0}else q=p}else q=p
if(q){r="Liste, jedes Element \u2013 "+A.dL(f)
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
f=h}r="Liste von "+A.eH(f)
break A}r=""
break A}return r},
ax(a){if(a==null)return""
if(A.dH(a))return a?"WAHR":"FALSCH"
if(typeof a!="number")return A.b(a)
if(!isFinite(a))return A.b(a)
return A.aW(a===B.f.b1(a)&&Math.abs(a)<1e15?B.f.am(a):B.f.am(a*1e6)/1e6)},
aW(a){var s,r,q,p,o,n,m,l,k=B.f.m(Math.abs(a))
if(B.a.t(k,"e")||B.a.t(k,"E")){s=a<0?"-":""
return s+B.a.a0(k,".",",")}r=A.c(k.split("."),t.s)
s=r.length>=1
if(s){q=r[0]
p=B.b.bY(r,1)}else{q=null
p=null}if(!s)throw A.f(A.bn("Pattern matching error"))
o=new A.au("")
for(s=q.length,n=0,m="";n<s;++n){if(n>0&&B.e.ak(s-n,3)===0)m=o.a=m+"."
m+=q[n]
o.a=m}l=p.length===0||B.b.gA(p)==="0"?"":","+B.b.gA(p)
s=a<0?"-":""
return s+o.m(0)+l},
jP(a){var s=B.a.D(a),r=A.q("^[-+]?\\d{1,3}(\\.\\d{3})+(,\\d+)?$",!0,!1,!1)
if(r.b.test(s))return A.fj(B.a.a0(A.a9(s,".",""),",","."))
r=A.q("^[-+]?\\d*,\\d+$",!0,!1,!1)
if(r.b.test(s))return A.fj(B.a.a0(s,",","."))
r=A.q("^[-+]?(\\d+\\.?\\d*|\\.\\d+)([eE][-+]?\\d+)?$",!0,!1,!1)
if(r.b.test(s))return A.fj(s)
return null},
jK(a){var s,r,q,p,o,n=A.q("^(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})(\\s+.*)?$",!0,!1,!1).X(B.a.D(a))
if(n==null)return null
s=n.b
r=s.length
if(3>=r)return A.e(s,3)
q=s[3]
p=s[2]
p.toString
p=B.a.bj(p,2,"0")
o=s[1]
o.toString
o=B.a.bj(o,2,"0")
if(4>=r)return A.e(s,4)
s=s[4]
if(s==null)s=""
return A.b(q)+"-"+p+"-"+o+s},
jS(a8,a9){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7=typeof a8=="string"
if(a7)l=A.cI(a9).a==="Date"||A.cI(a9).a==="Datetime"
else l=!1
if(l){p=A.q("^(\\d{4})-(\\d{2})-(\\d{2})(.*)$",!0,!1,!1).X(a8)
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
s=A.b(a7)+"."+A.b(l)+"."+A.b(k)+B.a.a0(s,"T"," ")}return s}l=!1
if(a7)if(A.cI(a9).a==="Decimal"){l=A.q("^-?\\d+(\\.\\d+)?$",!0,!1,!1)
l=l.b.test(a8)}if(l){j=A.c(a8.split("."),t.s)
s=j.length>=1
if(s){i=j[0]
h=B.b.bY(j,1)}else{i=null
h=null}if(!s)throw A.f(A.bn("Pattern matching error"))
g=A.jO(i)
s=g===0&&J.Dm(i,"-")?"-":""
o=A.aW(g)
a7=h.length===0?"":","+B.b.gA(h)
return s+o+a7}if(!a7||!B.b.t(B.bm,A.cI(a9).a))return A.ax(a8)
f=A.CL(a8,a9)
if(t.fe.b(f)){e=t.a.a(f.a)
d=t.bO.a(f.b)
s=d.length
if(s===0)s="keine Zeilen"
else{o=s===1?"Zeile":"Zeilen"
a7=t.s
l=A.c([],a7)
for(k=d.length,c=t.N,b=0;b<d.length;d.length===k||(0,A.p)(d),++b){a=d[b]
a0=A.c([],a7)
for(a1=A.ba(a,0,c),a2=J.a3(a1.a),a3=a1.b,a1=new A.aa(a2,a3,A.r(a1).i("aa<1>"));a1.l();){a4=a1.c
a4=a4>=0?new A.x(a3+a4,a2.gp()):A.a_(A.ag())
a5=a4.a
if(!(a5>=0&&a5<e.length))return A.e(e,a5)
a0.push(e[a5]+" "+a4.b)}l.push(B.b.C(a0,", "))}s=""+s+" "+o+": "+B.b.C(l,"; ")}return s}try{s=null
r=B.n.bd(a8,null)
A:{q=null
if(t.j.b(r)){q=r
s=J.d2(q)?"[ ]":J.zC(q,A.CQ(),t.N).C(0," \xb7 ")
break A}p=null
if(t.f.b(r)){p=r
o=A.c([],t.s)
for(a7=p.gag(),a7=a7.gB(a7);a7.l();){n=a7.gp()
J.eI(o,A.b(n.a)+" "+A.b(A.y9(n.b)))}s=J.k_(o," \xb7 ")
break A}m=null
m=r
s=A.ax(m)
break A}s=s
return s}catch(a6){if(t.lW.b(A.ad(a6)))return a8
else throw a6}},
y9(a){var s,r,q
A:{if(a==null){s="\u2013"
break A}if(t.j.b(a)){s="["+J.zC(a,A.CQ(),t.N).C(0,", ")+"]"
break A}if(t.f.b(a)){s=A.c([],t.s)
for(r=a.gag(),r=r.gB(r);r.l();){q=r.gp()
s.push(A.b(q.a)+" "+A.y9(q.b))}s="{"+B.b.C(s,", ")+"}"
break A}if(""===a){s='""'
break A}s=A.ax(a)
break A}return s},
CL(a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=null,a2=A.cI(a4)
A:{h=a2.a
if("List"!==h)g="Array"===h
else g=!0
if(g){f=a2.b
e=f.length>=1}else{f=a1
e=!1}if(e){e=g?f:a2.b
if(0>=e.length)return A.e(e,0)
e=A.jL(e[0])
break A}e=a1
break A}s=e
if(s==null||typeof a3!="string")return a1
try{r=B.n.bd(a3,a1)
if(!t.j.b(r))return a1
e=t.s
q=A.c([],e)
for(d=s,c=d.length,b=0;b<d.length;d.length===c||(0,A.p)(d),++b){p=d[b]
o=null
n=p
o=n.a
J.eI(q,o)}m=q
l=A.c([],t.E)
for(q=J.a3(r),p=t.f;q.l();){k=q.gp()
j=A.c([],e)
for(d=m,c=d.length,b=0;b<d.length;d.length===c||(0,A.p)(d),++b){i=d[b]
a=p.b(k)&&k.h(0,i)!=null?A.y9(k.h(0,i)):""
J.eI(j,a)}J.eI(l,j)}return new A.x(m,l)}catch(a0){if(t.lW.b(A.ad(a0)))return a1
else throw a0}},
hq(a,b){var s,r,q,p=B.a.D(a)
if(p.length===0)return null
if(B.b.t(B.ay,b)){s=A.jK(p)
return s==null?p:s}if(B.b.t(B.bp,b))return p
r=A.q("^(true|false|wahr|falsch)$",!1,!1,!1)
if(r.b.test(p))s=b==null||b.length===0||b==="Null"||b==="Boolean"
else s=!1
if(s){s=A.q("^(true|wahr)$",!1,!1,!1)
return s.b.test(p)}if((b==null||b.length===0||b==="Null")&&A.jK(p)!=null)return A.jK(p)
q=b==="String"?null:A.jP(p)
if(q==null||isNaN(q))return a
return q===B.f.b1(q)&&Math.abs(q)<1e15?B.f.am(q):q},
Hh(a,b){var s,r,q,p,o,n=B.a.D(a),m=n.toLowerCase()
if(B.b.t(b,n))return n
s=A.F(b)
r=s.i("u(1)")
s=s.i("t<1>")
q=s.i("o.E")
p=A.S(new A.t(b,r.a(new A.yG(m)),s),q)
if(p.length===1)return B.b.gdA(p)
o=A.S(new A.t(b,r.a(new A.yH(m)),s),q)
return n.length!==0&&o.length===1?B.b.gdA(o):null},
ca(a){var s,r,q,p,o,n=A.q(" \\(row (\\d+) and (\\d+) more\\)$",!0,!1,!1),m=a==null,l=n.X(A.b(m?"":a))
if(l!=null){n=l.b
if(2>=n.length)return A.e(n,2)
s=n[2]
s.toString
r=A.jO(s)
s=A.ca(B.a.u(A.b(m?"":a),0,n.index))
if(1>=n.length)return A.e(n,1)
n=n[1]
m=r===0?"":" und "+r+" weitere"
return s+" (Zeile "+A.b(n)+m+")"}q=A.b(m?"":a)
p=A.q("^it depends on the value of ([A-Z]+\\d+)",!0,!1,!1).X(q)
if(p!=null){n=p.b
if(1>=n.length)return A.e(n,1)
return"rechnet mit dem Wert, der beim \xd6ffnen in "+A.b(n[1])+" stand"}n=B.aA.ga2()
m=A.r(n)
o=new A.t(n,m.i("u(o.E)").a(B.a.ghz(q)),m.i("t<o.E>")).aR(0,null,new A.zr(),t.x)
if(o==null)n=q
else{n=B.aA.h(0,o)
n.toString
m=o.length
n+=q.length>m&&q[m]===":"?B.a.L(q,m):""}return n},
As(a,b,c){var s,r,q,p
if(b===0)s="Keine Formeln: alles sind Daten."
else{s=b===1?"Formel rechnet":"Formeln rechnen"
r=B.f.am(100*a/b)
if(a===b)q="."
else{q=b-a
q=q===1?"eine rechnet":""+q+" rechnen"
p=c.length===0?"":": "+c
p="; "+q+" \xfcber die Excel-Mappe"+p+"."
q=p}q=""+a+" von "+b+" "+s+" sofort ("+r+" %)"+q
s=q}return s},
HY(a){var s,r,q,p,o=A.q("(?:^|: )([a-z0-9_]+)\\((.*?)\\): (.*)$",!0,!0,!1).X(a)
if(o!=null){s=$.AA()
r=o.b
if(1>=r.length)return A.e(r,1)
r=!s.R(r[1])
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
return new A.at(q,r,s)},
jR(a){var s,r,q,p,o,n,m,l,k,j,i=A.HY(a)
if(t.e0.b(i)){s=i.a
r=t.a.a(i.b)
return $.AA().h(0,s).$1(r)}q=B.a.a0(a,A.q("^cannot write [^:]+: ",!0,!1,!1),"")
p=A.q("^(.+?): (.*) is no (date and time|date|time of day|duration) \\(",!0,!1,!1).X(q)
if(p!=null){o=p.b
n=o.length
if(1>=n)return A.e(o,1)
m=o[1]
if(2>=n)return A.e(o,2)
l=o[2]
if(3>=n)return A.e(o,3)
o=o[3]
n=o==="date"||o==="date and time"?"":"e"
return A.b(m)+": \xbb"+A.b(l)+"\xab ist kein"+n+" "+A.b(B.bI.h(0,o))+". Nichts wurde ge\xe4ndert."}k=A.q("^(.*?)(pl\\.\\w+|the method \\S+) is not read here(.*)$",!0,!0,!1).X(q)
if(k!=null){o=k.b
n=o.length
if(1>=n)return A.e(o,1)
m=o[1]
if(2>=n)return A.e(o,2)
n=o[2]
n.toString
n=B.a.a0(n,"the method ","Die Methode ")
if(3>=o.length)return A.e(o,3)
o=o[3]
o.toString
return A.b(m)+n+" wird hier nicht gelesen"+B.a.a0(o,"; did you mean","; gemeint vielleicht")}if(A.q("\\b(the|is|not|no|of|cannot|has|be|for|with|are|was)\\b",!0,!1,!1).bb(0,q).gk(0)>=2){o=A.q("[\xe4\xf6\xfc\xc4\xd6\xdc\xdf\xbb]",!0,!1,!1)
j=!o.b.test(q)}else j=!1
return j?"Technischer Hinweis: "+q:q},
HC(a,b){var s,r,q,p,o,n,m=t.t,l=A.c([],m)
for(s=B.a.av(b,A.q("\\s+(?:und|and)\\s+",!1,!1,!1)),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
o=B.a.D(p)
if(o.length!==0){n=Date.now()
o=A.GT(a,o,new A.aV(n,0,!1))
B.b.v(l,o==null?A.c([A.HB(a,p)],m):o)}}return l},
GT(a,b,c){var s,r,q,p,o=new A.ye()
switch(b.toLowerCase()){case"dieser monat":s=new A.x(A.d8(A.bw(c),A.cn(c)),A.d8(A.bw(c),A.cn(c)+1))
break
case"letzter monat":s=new A.x(A.d8(A.bw(c),A.cn(c)-1),A.d8(A.bw(c),A.cn(c)))
break
case"dieses jahr":s=new A.x(A.d8(A.bw(c),1),A.d8(A.bw(c)+1,1))
break
case"letztes jahr":s=new A.x(A.d8(A.bw(c)-1,1),A.d8(A.bw(c),1))
break
default:s=B.cC
break}r=s.a
q=s.b
if(r==null||q==null)return null
s=t.N
p=t.z
return A.c([A.h(["column",a,"op",">=","value",o.$1(r)],s,p),A.h(["column",a,"op","<","value",o.$1(q)],s,p)],t.t)},
CG(a){var s,r,q,p,o,n,m=B.a.D(a)
if(!B.a.E(m,"="))return null
s=A.c([],t.s)
for(r=B.a.L(m,1).split(";"),q=r.length,p=0;p<q;++p)s.push(B.a.D(r[p]))
if(s.length<2){r=A.q("^leer$",!1,!1,!1)
q=B.b.gA(s)
r=!r.b.test(q)}else r=!1
if(r)return null
r=A.c([],t.o)
for(q=s.length,p=0;p<s.length;s.length===q||(0,A.p)(s),++p){o=s[p]
if(o.length!==0){n=A.q("^leer$",!1,!1,!1)
r.push(n.b.test(o)?null:o)}}return r},
HU(a){var s,r,q,p
if(a.length===1&&B.b.gA(a)==null)s="leer"
else{s=A.c([],t.s)
for(r=a.length,q=0;q<a.length;a.length===r||(0,A.p)(a),++q){p=a[q]
s.push(p==null?"leer":p)}s="= "+B.b.C(s,"; ")}return s},
HB(a,b){var s,r,q,p,o,n,m,l,k=B.a.D(b),j=A.CG(k)
if(j!=null){s=new A.yW()
r=A.c([],t.o)
for(q=j.length,p=0;p<j.length;j.length===q||(0,A.p)(j),++p)r.push(s.$1(j[p]))
return A.h(["column",a,"op","in","value",r],t.N,t.z)}r=A.q("^(leer|empty)$",!1,!1,!1)
if(r.b.test(k))return A.h(["column",a,"op","empty"],t.N,t.z)
r=A.q("^(nicht leer|not empty)$",!1,!1,!1)
if(r.b.test(k))return A.h(["column",a,"op","not empty"],t.N,t.z)
o=A.q("^(<=|>=|!=|=|<|>)\\s*(.*)$",!0,!1,!1).X(k)
r=t.N
q=t.z
if(o!=null){n=o.b
m=n.length
if(1>=m)return A.e(n,1)
l=n[1]
if(2>=m)return A.e(n,2)
n=n[2]
n.toString
q=A.h(["column",a,"op",l,"value",new A.yX().$1(n)],r,q)
r=q}else r=A.h(["column",a,"op","contains","value",k],r,q)
return r},
Al(a){var s,r
for(a=A.I(a)+1,s="";a>0;a=B.e.ae(r,26)){r=a-1
s=A.ah(65+B.e.ak(r,26))+s}return s},
CJ(a){var s,r,q,p,o,n=A.q("^([A-Z]+)(\\d+):([A-Z]+)(\\d+)$",!0,!1,!1).X(a)
if(n==null)return null
s=new A.zp()
r=n.b
if(2>=r.length)return A.e(r,2)
q=r[2]
q.toString
q=A.jO(q)
if(1>=r.length)return A.e(r,1)
p=r[1]
p.toString
p=s.$1(p)
if(4>=r.length)return A.e(r,4)
o=r[4]
o.toString
o=A.jO(o)
if(3>=r.length)return A.e(r,3)
r=r[3]
r.toString
return new A.c7([q-1,p,o-1,s.$1(r)])},
mO(a){var s,r=null,q=A.aE(A.c(a.split("/"),t.s),1,r,t.N),p=q.$ti,o=p.i("Y<Q.E,a>"),n=A.S(new A.Y(q,p.i("a(Q.E)").a(A.Cu()),o),o.i("Q.E"))
q=new A.mP(n)
s=A.a0(new A.t(B.ax,t.ms.a(new A.mQ(q)),t.fM),t.nB)
if(s==null)s=B.i
p=q.$1(0)
if(n.length>2)q=q.$1(2)==null?r:A.aE(n,2,r,A.F(n).c).C(0,"/")
else q=r
return new A.a2(p,s,q)},
HA(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=B.a.D(a)
if(c.length===0||B.a.E(c,"pl.")||B.a.E(c,"("))return c
s=A.c([],t.s)
for(r=B.a.av(c,A.q("\\s+(?:und|and)\\s+|\\s*&\\s*",!1,!1,!1)),q=r.length,p=A.F(b),o=p.i("u(1)"),p=p.i("t<1>"),n=t.N,m=0;m<r.length;r.length===q||(0,A.p)(r),++m){l=r[m]
k=A.q("^(.+?)\\s*(<=|>=|!=|<>|==|=|<|>)\\s*(.*)$",!0,!1,!1).X(B.a.D(l))
j=k==null
i=j?null:A.a0(new A.t(b,o.a(new A.yU(k)),p),n)
if(j||i==null)throw A.f(A.aA("\xbb"+l+"\xab ist keine Bedingung: eine Spalte ("+B.b.C(b,", ")+"), dann =, !=, <, <=, > oder >=, dann ein Wert; mehrere mit \xbbund\xab.",null,null))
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
f=B.a.D(j)
j=A.a9(i,"\\","\\\\")
e="pl.col("+('"'+A.a9(j,'"','\\"')+'"')+")"
j=A.q("^(leer|empty)$",!1,!1,!1)
if(j.b.test(f))j=g==="=="||g==="!="
else j=!1
if(j){j=g==="=="?"is_null":"is_not_null"
B.b.q(s,e+"."+j+"()")}else{d=A.jP(f)
if(d!=null){j=d===B.f.b1(d)&&Math.abs(d)<1e15?B.f.am(d):d
B.b.q(s,e+" "+g+" "+A.b(j))}else{j=A.q("^(true|false|wahr|falsch)$",!1,!1,!1)
h=e+" "+g
if(j.b.test(f)){j=A.q("^(true|wahr)$",!1,!1,!1)
j=j.b.test(f)?"True":"False"
B.b.q(s,h+" "+j)}else{j=A.q("^[\"']|[\"']$",!0,!1,!1)
j=A.a9(f,j,"")
j=A.a9(j,"\\","\\\\")
B.b.q(s,h+" "+('"'+A.a9(j,'"','\\"')+'"'))}}}}return s.length===1?B.b.gdA(s):new A.Y(s,t.gL.a(new A.yV()),t.gQ).C(0," & ")},
z2(a,b){var s,r,q=t.N
q=A.v(q,q)
for(s=b.gag(),s=s.gB(s);s.l();){r=s.gp()
q.j(0,r.b,r.a)}return A.bA(a,q,B.a.t(a,";"),!1)},
bA(a,b,c,d){var s,r,q,p,o,n,m,l,k,j,i,h,g="^\\d+(\\.\\d+)?([eE][-+]?\\d+)?",f=new A.au(""),e=t.N
e=A.v(e,e)
for(s=b.gag(),s=s.gB(s);s.l();){r=s.gp()
e.j(0,r.a.toUpperCase(),r.b)}q=new A.xV()
for(s=a.length,r=!d,p=0;p<s;){if(!(p>=0))return A.e(a,p)
o=a[p]
if(o==='"'||o==="'"){n=p+1
for(;;){m=!1
if(n<s)if(a[n]===o){l=n+1
if(l<s){m=a[l]===o
if(m)n=l}}else m=!0
if(!m)break;++n}k=n+1
m=B.a.u(a,p,B.e.aw(k,0,s))
f.a+=m
p=k
continue}if(o==="["){for(n=p,j=0;n<s;++n){m=a[n]
if(m==="[")++j
if(m==="]"){--j
m=j===0}else m=!1
if(m)break}k=n+1
m=B.a.u(a,p,B.e.aw(k,0,s))
f.a+=m
p=k
continue}m=A.q("[0-9]",!0,!1,!1)
if(m.b.test(o))if(p!==0){m=p-1
if(!(m>=0))return A.e(a,m)
m=!q.$1(a[m])}else m=!0
else m=!1
if(m){if(d)m=g
else m=c?"^\\d+(,\\d+)?([eE][-+]?\\d+)?":g
m=A.q(m,!0,!1,!1).X(B.a.L(a,p)).b
if(0>=m.length)return A.e(m,0)
m=m[0]
m.toString
if(d)i=A.jU(m,".",",",0)
else i=A.jU(m,",",".",0)
f.a+=i
p+=m.length
continue}m=A.q("[A-Za-z\xc4\xd6\xdc\xe4\xf6\xfc\xdf_]",!0,!1,!1)
if(m.b.test(o))if(p!==0){m=p-1
if(!(m>=0))return A.e(a,m)
m=!q.$1(a[m])}else m=!0
else m=!1
if(m){m=A.q("^[A-Za-z0-9_.\xc4\xd6\xdc\xe4\xf6\xfc\xdf]+",!0,!1,!1).X(B.a.L(a,p)).b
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
Cz(b4,b5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2=null,b3=1000
if(typeof b4!="number"||typeof b5!="string"||b5.length===0||b5==="General"||!isFinite(b4))return b2
s=B.b.gA(b5.split(";"))
r=A.q("\\[\\$([^\\]\\-]*)(-[^\\]]*)?\\]",!0,!1,!1).X(s)
if(r!=null){q=r.b
if(1>=q.length)return A.e(q,1)
p=q[1]
q=q[0]
q.toString
s=B.a.a0(s,q,p.length===0?"":'"'+p+'"')}q=A.q("\\[[^\\]]*\\]",!0,!1,!1)
s=A.a9(s,q,"")
q=A.q('"[^"]*"',!0,!1,!1)
q=A.a9(s,q,"")
o=A.q("\\\\.",!0,!1,!1)
q=A.a9(q,o,"")
o=A.q("[_*].",!0,!1,!1)
n=A.a9(q,o,"")
q=A.q("[dyh]|mmm|m+[-./]|[-./]m+",!1,!1,!1)
if(q.b.test(n)&&!B.a.t(n,"0")){q=A.DL(1899,12,30)
o=A.AU(B.f.am(b4*864e5)).a
m=B.e.ak(o,b3)
l=B.e.ae(o-m,b3)
k=q.b+m
j=B.e.ak(k,b3)
i=new A.aV(A.DN(q.a+B.e.ae(k-j,b3)+l,j),j,q.c)
q=new A.z0()
o=A.b(q.$1(A.fi(i)))
h=A.b(q.$1(A.cn(i)))
g=A.b(q.$1(A.zS(i)))
q=A.b(q.$1(A.zT(i)))
f=A.q("[dy]",!1,!1,!1)
e=f.b.test(n)||B.a.t(n.toLowerCase(),"mm-dd")
f=A.q("h",!1,!1,!1)
d=f.b.test(n)
f=A.c([],t.s)
if(e)f.push(o+"."+h+"."+A.bw(i))
if(d)f.push(g+":"+q)
return B.b.C(f," ")}c=A.q("[#0,]*[0#](\\.[0#]+)?",!0,!1,!1).X(n)
if(c==null)return b2
b=B.a.t(n,"%")
q=c.b
if(1>=q.length)return A.e(q,1)
o=q[1]
if(o==null)a=0
else{o=o
o.toString
a=new A.t(A.c(B.a.L(o,1).split(""),t.s),t.k.a(new A.yZ()),t.B).gk(0)}if(1>=q.length)return A.e(q,1)
o=q[1]
if(o==null)a0=0
else{o=o
o.toString
a0=new A.t(A.c(B.a.L(o,1).split(""),t.s),t.k.a(new A.z_()),t.B).gk(0)}if(0>=q.length)return A.e(q,0)
a1=B.a.t(B.b.gA(q[0].split(".")),",")
a2=B.f.aj(Math.abs(b?b4*100:b4),a+a0)
if(a0>0)a2=B.a.a0(B.a.a0(a2,A.q("0{1,"+a0+"}$",!0,!1,!1),""),A.q("\\.$",!0,!1,!1),"")
q=t.s
a3=A.c(a2.split("."),q)
o=a3.length>=1
if(o){a4=a3[0]
a5=B.b.bY(a3,1)}else{a5=b2
a4=a5}if(!o)throw A.f(A.bn("Pattern matching error"))
a6=new A.au("")
for(o=a4.length,a7=0,h="";a7<o;++a7){if(a1&&a7>0&&B.e.ak(o-a7,3)===0)h=a6.a=h+"."
h+=a4[a7]
a6.a=h}o=(b?b4*100:b4)<0&&A.Hv(a2)!==0?"-":""
h=a6.m(0)
g=a5.length===0?"":","+B.b.gA(a5)
a8=B.a.aF(s,A.q("[#0]",!0,!1,!1))
f=new A.z1()
a9=a8<0
b0=f.$1(B.a.u(s,0,a9?0:a8))
b1=f.$1(B.a.L(s,a9?0:a8))
q=A.c([],q)
if(b0.length!==0)q.push(b0)
f=b?" %":""
q.push(o+h+g+f)
if(b1.length!==0)q.push(b1)
return B.b.C(q," ")},
yG:function yG(a){this.a=a},
yH:function yH(a){this.a=a},
zr:function zr(){},
ye:function ye(){},
yW:function yW(){},
yX:function yX(){},
zp:function zp(){},
zq:function zq(){},
bv:function bv(a,b){this.a=a
this.b=b},
a2:function a2(a,b,c){this.a=a
this.b=b
this.c=c},
mP:function mP(a){this.a=a},
mQ:function mQ(a){this.a=a},
yU:function yU(a){this.a=a},
yV:function yV(){},
xV:function xV(){},
z0:function z0(){},
yZ:function yZ(){},
z_:function z_(){},
z1:function z1(){},
Ez(a){return new A.Y(A.c(a.split("; "),t.s),t.gL.a(new A.nh()),t.gQ).C(0,"; ")},
Hl(a,b,c,d){var s,r,q=A.c([],t.s)
if(c)q.push("Strg")
if(d)q.push("Umschalt")
if(b)q.push("Alt")
q.push(a.length===1?a.toUpperCase():a)
s=B.b.C(q,"+")
for(q=B.a_.gag(),q=q.gB(q);q.l();){r=q.gp()
if(r.b===s)return r.a}return null},
ni:function ni(){},
nj:function nj(){},
nk:function nk(){},
nv:function nv(){},
nB:function nB(){},
nC:function nC(){},
nD:function nD(){},
nE:function nE(){},
nF:function nF(){},
nG:function nG(){},
nH:function nH(){},
nl:function nl(){},
nm:function nm(){},
nn:function nn(){},
no:function no(){},
np:function np(){},
nq:function nq(){},
nr:function nr(){},
ns:function ns(){},
nt:function nt(){},
nu:function nu(){},
nw:function nw(){},
nx:function nx(){},
ny:function ny(){},
nz:function nz(){},
nA:function nA(){},
nh:function nh(){},
ng:function ng(){},
dk:function dk(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
dj:function dj(a,b){var _=this
_.a=a
_.c=_.b=null
_.d=b},
mL:function mL(a,b){this.a=a
this.b=b},
mK:function mK(a,b){this.a=a
this.b=b},
mM:function mM(a){this.a=a},
hu:function hu(a,b){this.a=a
this.b=b},
G2(){var s,r,q,p,o={},n=A.nc(),m=n.b0("engine.js").m(0),l=A.EA(n.b0("xlcells.wasm").m(0),m)
m=t.N
s=new A.dj(new A.xF(),A.v(m,m))
r=A.zD(l,new A.hu(s,l))
m=v.G
q=A.i(A.i(m.window).location)
o.a=A.l(q.hash)
B.b.q(r.d7,t.M.a(new A.xG(o,r,q)))
A.i(m.window).addEventListener("hashchange",A.b4(new A.xH(o,q,r)))
r.c=A.mO(A.l(q.hash))
A.Au(new A.cS(r,s,null))
o=A.L(A.i(m.document).head)
o.toString
p=A.i(A.i(m.document).createElement("link"))
p.rel="manifest"
p.href=n.b0("manifest.webmanifest").m(0)
o.append(p)
if(A.ab(A.i(m.window).isSecureContext))A.i(A.i(A.i(A.i(m.window).navigator).serviceWorker).register(n.b0("sw.js").m(0)))
l.sk9(new A.xI(r))
A.jG(n.b0("bridge/")).bR(new A.xJ(l,r),t.H).d0(new A.xK()).cB(r.gI())},
jG(a){return A.G7(a)},
G7(a){var s=0,r=A.C(t.a9),q,p=2,o=[],n,m,l,k,j,i
var $async$jG=A.D(function(b,c){if(b===1){o.push(c)
s=p}for(;;)switch(s){case 0:p=4
s=7
return A.n(A.d0(A.i(A.i(v.G.window).fetch(a.m(0)+"hello")),t.m),$async$jG)
case 7:n=c
if(!A.ab(n.ok)){q=null
s=1
break}i=B.n
s=8
return A.n(A.d0(A.i(n.text()),t.N),$async$jG)
case 8:m=i.bd(c,null)
l=t.f.b(m)&&J.j(m.h(0,"bridge"),"excelinator")?new A.x(a.m(0),A.a4(m.h(0,"folder"))):null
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
case 6:case 1:return A.A(q,r)
case 2:return A.z(o.at(-1),r)}})
return A.B($async$jG,r)},
Gp(a){var s,r,q,p,o={},n=v.G,m=A.i(A.i(n.window).location),l=t.N,k=new A.dj(new A.xX(m),A.v(l,l))
l=A.iR(A.l(m.origin)+"/")
s=a==="local"
r=s?"local":"me"
$.V.h(0,B.cO)
q=new A.hD(A.c([],t.W))
p=A.zD(new A.hV(l,r,q),k)
o.a=A.l(m.hash)
B.b.q(p.d7,t.M.a(new A.xY(o,p,m)))
A.i(n.window).addEventListener("hashchange",A.b4(new A.xZ(o,m,p)))
if(!s){p.aQ=k.cv("name")
p.a.$1("workspace").bR(new A.y_(p,k),t.X).d0(new A.y0())}p.c=A.mO(A.l(m.hash))
p.n(p.gc8())
p.kw()
A.Au(new A.cS(p,k,null))},
Gq(){var s,r,q=A.zZ(),p=t.N
q.sej(new A.hG(new A.y2(),A.v(p,t.z),A.v(t.S,t.d6)))
s=new A.dj(new A.y3(q),A.v(p,p))
r=A.zD(q.ao(),s)
A.i(v.G.window).addEventListener("message",A.b4(new A.y4(q)))
p=new A.y8(q)
q.ao().sk0(p)
q.ao().sk7(new A.y5(r))
q.ao().sk5(new A.y6(r))
A.Au(new A.cS(r,s,null))
q.ao().d2().bR(new A.y7(p,r),t.b)},
xF:function xF(){},
xG:function xG(a,b,c){this.a=a
this.b=b
this.c=c},
xH:function xH(a,b,c){this.a=a
this.b=b
this.c=c},
xI:function xI(a){this.a=a},
xJ:function xJ(a,b){this.a=a
this.b=b},
xE:function xE(a){this.a=a},
xK:function xK(){},
xX:function xX(a){this.a=a},
xY:function xY(a,b,c){this.a=a
this.b=b
this.c=c},
xZ:function xZ(a,b,c){this.a=a
this.b=b
this.c=c},
y_:function y_(a,b){this.a=a
this.b=b},
xW:function xW(a,b){this.a=a
this.b=b},
y0:function y0(){},
y2:function y2(){},
y3:function y3(a){this.a=a},
y4:function y4(a){this.a=a},
y8:function y8(a){this.a=a},
y5:function y5(a){this.a=a},
y6:function y6(a){this.a=a},
y1:function y1(a){this.a=a},
y7:function y7(a,b){this.a=a
this.b=b},
G(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j=null,i=A.c(a.split("."),t.s),h=i.length>=1
if(h){s=i[0]
r=B.b.bY(i,1)}else{r=j
s=r}if(!h)throw A.f(A.bn("Pattern matching error"))
h=A.S(r,t.X)
h.push(b.h(0,"class"))
q=A.F(h)
q=new A.t(h,q.i("u(1)").a(new A.z6()),q.i("t<1>")).C(0," ")
h=q.length===0?j:q
q=t.N
q=A.v(q,q)
for(p=b.gag(),p=p.gB(p);p.l();){o=p.gp()
n=o.a
if(n!=="class"){m=o.b
m=m!=null&&!J.j(m,!1)}else m=!1
if(m){o=o.b
q.j(0,n,J.j(o,!0)?"":A.b(o))}}p=A.c([],t.i)
for(o=c.length,l=0;l<c.length;c.length===o||(0,A.p)(c),++l){k=c[l]
if(k instanceof A.a6)p.push(k)
else if(k!=null)p.push(new A.ee(A.b(k),j))}return new A.cJ(s,h,j,q,d,p,e)},
cH(a){var s=A.v(t.N,t.v)
if(a!=null)s.j(0,"click",new A.yI(a))
return s},
yt(a){return A.h(["contextmenu",new A.yu(a)],t.N,t.v)},
Gi(a,b){var s=null,r=t.N,q=t.X,p=[A.G("p",A.v(r,q),[a.a],s,s)]
if(a.c)p.push(new A.bu(new A.aB(s,s,s,!1,s,s,a.b,b,"",s,!1,!1,!0),"",!0,s,new A.xQ(b),new A.bo(a,t.o0)))
p.push(A.G("div.buttons",A.v(r,q),[A.G("button",A.v(r,q),["Abbrechen"],A.cH(new A.xR(b)),s),A.G("button.on",A.v(r,q),["OK"],A.cH(new A.xS(b,a)),s)],s,s))
return A.G("div.modal",A.v(r,q),[A.G("div.dialog",A.v(r,q),p,s,s)],s,s)},
GH(a){var s,r,q,p,o,n,m,l,k,j=null
if(a.y){s=a.x?"on":""
r=a.as===B.h?"soft":""
q=a.r
p=q==null
o=p?"still":""
n=a.z
if(n==null)n="#"
m=a.b
if(m==null)m=j
else{m=""+B.f.am(m*100)
m="background-image:linear-gradient(to right,var(--pick) "+m+"%,transparent "+m+"%)"}l=t.N
k=t.X
m=A.h(["class",s+" "+r+" "+o,"href",n,"title",a.w,"style",m],l,k)
n=[A.G("span",A.v(l,k),[a.f],j,j)]
s=a.Q
if(s!=null)n.push(A.G("small",A.v(l,k),[s],j,j))
s=A.G("a.item",m,n,A.cH(p?new A.ya():q),j)}else s=A.G("div.sidebutton",A.v(t.N,t.X),[A.dJ(a)],j,j)
return s},
dJ(a){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=null
t.j9.a(a)
A:{s=a instanceof A.P
if(s&&B.w===a.a){s=t.N
r=t.X
q=[]
for(p=a.b,o=p.length,n=0;n<p.length;p.length===o||(0,A.p)(p),++n){m=p[n]
q.push(m instanceof A.m&&m.b===B.c?A.G("p",A.v(s,r),[m.a],d,d):A.dJ(m))}s=A.G("div.pad",A.v(s,r),q,d,d)
break A}if(s){s=B.bS.h(0,a.a)
s.toString
r=t.N
q=a.b
p=A.F(q)
o=p.i("Y<1,a6>")
q=A.S(new A.Y(q,p.i("a6(1)").a(A.zu()),o),o.i("Q.E"))
p=t.v
o=A.v(r,p)
if(a.c!=null)o.v(0,A.h(["dragover",new A.yM(),"dragleave",new A.yN(),"drop",new A.yO(a)],r,p))
s=A.G(s,A.v(r,t.X),q,o,d)
break A}if(a instanceof A.m){s=B.aE.h(0,a.b)
s.toString
r=a.d
r=r==null?"":"tint t"+A.b(r)
r=A.G(s,A.h(["title",a.c,"class",r],t.N,t.X),[a.a],d,d)
s=r
break A}if(a instanceof A.e2){s=new A.e1(a,d)
break A}if(a instanceof A.eY){s=A.G("span.grow",B.a2,B.F,d,d)
break A}s=a instanceof A.k
if(s&&a.y){s=t.N
r=A.aE(A.c(B.aE.h(0,a.as).split("."),t.s),1,d,s).C(0," ")
q=a.z
if(q==null)q="#"
s=A.G("a",A.h(["class",r,"href",q,"title",a.w,"data-id",a.a],s,t.X),[a.f],A.cH(a.r),d)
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
r=A.h(["class",s+" "+o,"disabled",j,"title",a.w,"draggable",q,"data-drag",r,"data-id",a.a],i,t.X)
i=A.v(i,t.v)
if(!k)i.v(0,A.cH(l))
else if(a.d.length!==0)i.j(0,"click",new A.yP(a))
if(p)i.j(0,"dragstart",new A.yQ(a))
s=A.G("button",r,[a.f],i,d)
break A}if(a instanceof A.aB){s=new A.bu(a,"",!1,d,d,d)
break A}if(a instanceof A.dl){s=A.GW(a)
break A}if(a instanceof A.bM){s=a.d
r=t.N
q=t.X
p=A.h(["title",s],r,q)
o=a.b
s=[A.G("option",A.h(["value","","disabled",!0,"selected",o==null],r,q),[s],d,d)]
for(l=a.a,k=l.length,n=0;n<l.length;l.length===k||(0,A.p)(l),++n){j=l[n]
h=j.a
s.push(A.G("option",A.h(["value",h,"selected",h===o],r,q),[j.b],d,d))}s=A.G("select",p,s,A.h(["change",new A.yR(a)],r,t.v),d)
break A}if(a instanceof A.bK){s=a.c?"wide":""
r=t.N
q=t.X
s=A.h(["class",s],r,q)
p=[]
o=a.a
l=o.length
if(l!==0){k=[]
for(j=A.F(o),l=new J.bg(o,l,j.i("bg<1>")),j=j.c;l.l();){o=l.d
if(o==null)o=j.a(o)
k.push(A.G("th",A.v(r,q),[o],d,d))}p.push(A.G("tr",A.v(r,q),k,d,d))}for(o=a.b,l=A.F(o),o=new J.bg(o,o.length,l.i("bg<1>")),l=l.c;o.l();){k=o.d
if(k==null)k=l.a(k)
j=A.h(["class",k.b?"on":""],r,q)
i=[]
for(k=k.a,g=k.length,n=0;n<k.length;k.length===g||(0,A.p)(k),++n){f=k[n]
if(f instanceof A.m){e=A.q("^\\d+$",!0,!1,!1)
e=e.b.test(f.a)}else e=!1
i.push(A.G("td",A.h(["class",e?"num":""],r,q),[A.dJ(f)],d,d))}p.push(A.G("tr",j,i,d,d))}s=A.G("table.plain",s,p,d,d)
break A}if(a instanceof A.d7){s=new A.dW(a,d)
break A}if(a instanceof A.fp){s=A.H_(a)
break A}if(a instanceof A.dS){s=t.N
r=t.X
r=A.G("figure.chart",A.v(s,r),[new A.ir(A.Cs(a,"vars"),d),A.G("button.save",A.h(["data-id","chart.save","title","Als PNG-Bild in hellen Farben"],s,r),["Diagramm als Bild speichern"],A.cH(new A.yS(a)),d)],d,d)
s=r
break A}s=d}return s},
GY(a){var s=A.i(A.i(v.G.document).createElement("img"))
s.onload=A.b4(new A.yo(s,a))
s.setAttribute("src","data:image/svg+xml;charset=utf-8,"+A.Ad(2,A.Cs(a,"light"),B.t,!1))},
H_(a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=null,a0=new A.yp(),a1=t.N,a2=t.X,a3=A.h(["id","grid"],a1,a2),a4=[A.G("th.corner",B.a2,B.F,a,a)]
for(s=a5.b,r=a5.c,q=a5.d,p=a5.r,o=0;o<s;++o){n=(p==null?a:p.b)===o?"at":""
a4.push(A.G("th",A.h(["class",n,"style",q.$1(o)==null?a:"min-width:"+A.b(q.$1(o))+"px"],a1,a2),[r.$1(o)],a,a))}a4=A.G("thead",A.v(a1,a2),[A.G("tr",A.v(a1,a2),a4,a,a)],a,a)
r=[]
for(q=a5.a,n=a5.e,m=0;m<q;m=l){l=m+1
k=[A.G("th",A.h(["class",(p==null?a:p.a)===m?"at":""],a1,a2),[""+l],a,a)]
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
k.push(A.G("td",A.h(["class",h+" "+g+" "+f+" "+e,"style",d,"rowspan",c,"colspan",b,"title",i.as,"data-at",j+o],a1,a2),[i.a],A.cH(i.at),a))}}r.push(A.G("tr",A.v(a1,a2),k,a,a))}a4=[A.G("table",A.v(a1,a2),[a4,A.G("tbody",A.v(a1,a2),r,a,a)],a,a)]
s=a5.w
if(s!=null)a4.push(A.dJ(s))
s=a5.x
if(s!=null)a4.push(A.G("p.hint",A.v(a1,a2),[s],a,a))
return A.G("div.grid.sheet",a3,a4,a,a)},
GW(a0){var s,r,q,p,o,n,m,l,k,j,i,h=null,g=a0.gjm(),f=new A.yl(a0),e=t.N,d=t.X,c=A.h(["id","band"],e,d),b=A.h(["role","tablist","aria-label","Men\xfcband"],e,d),a=[]
for(s=a0.a,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
o=p===g
n=o?"on":""
m=p.c?"context":""
l=p.d!=null?"file":""
o=o?"true":"false"
k=p.a
a.push(A.G("button",A.h(["class",n+" "+m+" "+l,"role","tab","aria-selected",o,"title",p.e,"data-tab",k],e,d),[k],A.cH(new A.yj(f,p)),h))}b=A.G("div.bandtabs",b,a,A.h(["keydown",new A.yk(a0,g)],e,t.v),h)
a=g==null
s=a?h:g.a
s=A.h(["role","tabpanel","aria-label",s==null?"":s],e,d)
r=[]
a=a?h:g.b
if(a==null)a=B.az
o=a.length
q=0
for(;q<a.length;a.length===o||(0,A.p)(a),++q){j=a[q]
n=j.a
m=A.h(["role","group","aria-label",n],e,d)
l=j.b
k=A.F(l)
i=k.i("Y<1,a6>")
l=A.S(new A.Y(l,k.i("a6(1)").a(A.zu()),i),i.i("Q.E"))
r.push(A.G("div.bandgroup",m,[A.G("div.bandparts",A.v(e,d),l,h,h),A.G("small.bandname",A.v(e,d),[n],h,h)],h,h))}return A.G("div.band",c,[b,A.G("div.bandrow",s,r,h,h)],h,h)},
z6:function z6(){},
yI:function yI(a){this.a=a},
yu:function yu(a){this.a=a},
cS:function cS(a,b,c){this.c=a
this.d=b
this.a=c},
h8:function h8(){var _=this
_.c=_.a=_.f=_.e=_.d=null},
xn:function xn(a){this.a=a},
xm:function xm(){},
xo:function xo(a){this.a=a},
xl:function xl(){},
xp:function xp(a){this.a=a},
xj:function xj(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
xk:function xk(){},
xq:function xq(a){this.a=a},
xr:function xr(){},
xi:function xi(){},
xf:function xf(a){this.a=a},
xg:function xg(a){this.a=a},
xc:function xc(a,b){this.a=a
this.b=b},
xd:function xd(a,b){this.a=a
this.b=b},
xb:function xb(a,b){this.a=a
this.b=b},
xe:function xe(a){this.a=a},
x4:function x4(a){this.a=a},
x5:function x5(a){this.a=a},
x9:function x9(a){this.a=a},
xa:function xa(){},
x6:function x6(a,b,c){this.a=a
this.b=b
this.c=c},
x7:function x7(a){this.a=a},
x8:function x8(a){this.a=a},
xh:function xh(){},
xQ:function xQ(a){this.a=a},
xR:function xR(a){this.a=a},
xS:function xS(a,b){this.a=a
this.b=b},
ya:function ya(){},
yM:function yM(){},
yN:function yN(){},
yO:function yO(a){this.a=a},
yP:function yP(a){this.a=a},
yQ:function yQ(a){this.a=a},
yR:function yR(a){this.a=a},
yS:function yS(a){this.a=a},
yo:function yo(a,b){this.a=a
this.b=b},
yn:function yn(a){this.a=a},
bu:function bu(a,b,c,d,e,f){var _=this
_.c=a
_.d=b
_.e=c
_.f=d
_.r=e
_.a=f},
jg:function jg(a){var _=this
_.d=null
_.e=a
_.r=_.f=null
_.w=!1
_.x=null
_.y=0
_.z=!1
_.c=_.a=null},
tD:function tD(a){this.a=a},
tE:function tE(a){this.a=a},
tr:function tr(a,b){this.a=a
this.b=b},
tp:function tp(a){this.a=a},
tq:function tq(a,b){this.a=a
this.b=b},
tw:function tw(a){this.a=a},
tx:function tx(a){this.a=a},
ty:function ty(a){this.a=a},
tz:function tz(a){this.a=a},
tA:function tA(a,b,c){this.a=a
this.b=b
this.c=c},
tt:function tt(a,b,c){this.a=a
this.b=b
this.c=c},
tu:function tu(a){this.a=a},
tv:function tv(){},
tB:function tB(a,b){this.a=a
this.b=b},
ts:function ts(a){this.a=a},
tC:function tC(a,b){this.a=a
this.b=b},
dW:function dW(a,b){this.c=a
this.a=b},
jm:function jm(){var _=this
_.c=_.a=_.f=_.e=_.d=null},
vB:function vB(a,b,c){this.a=a
this.b=b
this.c=c},
vW:function vW(){},
w9:function w9(a){this.a=a},
w7:function w7(a,b){this.a=a
this.b=b},
w8:function w8(){},
w4:function w4(a){this.a=a},
w5:function w5(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
w6:function w6(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
vP:function vP(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
vU:function vU(a){this.a=a},
vV:function vV(a){this.a=a},
vQ:function vQ(a,b){this.a=a
this.b=b},
vR:function vR(a,b,c){this.a=a
this.b=b
this.c=c},
vS:function vS(a,b,c){this.a=a
this.b=b
this.c=c},
vT:function vT(a,b,c){this.a=a
this.b=b
this.c=c},
vX:function vX(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
w3:function w3(a){this.a=a},
vO:function vO(a){this.a=a},
vG:function vG(a,b){this.a=a
this.b=b},
vH:function vH(a){this.a=a},
vI:function vI(a){this.a=a},
vJ:function vJ(a,b){this.a=a
this.b=b},
vK:function vK(){},
vL:function vL(a,b){this.a=a
this.b=b},
vD:function vD(a,b){this.a=a
this.b=b},
vE:function vE(a,b){this.a=a
this.b=b},
vM:function vM(a,b){this.a=a
this.b=b},
vC:function vC(a,b){this.a=a
this.b=b},
vN:function vN(a,b){this.a=a
this.b=b},
vY:function vY(){},
vZ:function vZ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
vF:function vF(a,b){this.a=a
this.b=b},
w_:function w_(a){this.a=a},
w0:function w0(a,b){this.a=a
this.b=b},
w1:function w1(a,b){this.a=a
this.b=b},
w2:function w2(a,b){this.a=a
this.b=b},
yp:function yp(){},
e1:function e1(a,b){this.c=a
this.a=b},
jq:function jq(){var _=this
_.d=$
_.e=!1
_.c=_.a=null},
wo:function wo(a){this.a=a},
wl:function wl(a){this.a=a},
wk:function wk(a){this.a=a},
wm:function wm(a){this.a=a},
wj:function wj(a){this.a=a},
wn:function wn(a,b){this.a=a
this.b=b},
wh:function wh(a){this.a=a},
wi:function wi(a,b){this.a=a
this.b=b},
yl:function yl(a){this.a=a},
yj:function yj(a,b){this.a=a
this.b=b},
yk:function yk(a,b){this.a=a
this.b=b},
yh:function yh(){},
yi:function yi(a){this.a=a},
EA(a,b){var s=new A.fx(A.i(new v.G.Worker(b)),A.v(t.S,t.kn))
s.hZ(a,b,"/work")
return s},
fx:function fx(a,b){var _=this
_.b=a
_.c=b
_.d=0
_.e=$
_.w=_.r=null},
nI:function nI(a){this.a=a},
nJ:function nJ(a){this.a=a},
nK:function nK(a){this.a=a},
CO(a){return v.mangledGlobalNames[a]},
HV(a){if(typeof dartPrint=="function"){dartPrint(a)
return}if(typeof console=="object"&&typeof console.log!="undefined"){console.log(a)
return}if(typeof print=="function"){print(a)
return}throw"Unable to print message: "+String(a)},
CF(a,b,c){A.Ct(c,t.n,"T","min")
return Math.min(c.a(a),c.a(b))},
CE(a,b,c){A.Ct(c,t.n,"T","max")
return Math.max(c.a(a),c.a(b))},
HG(a,b,c,d){var s,r,q,p,o,n=A.v(d,c.i("y<0>"))
for(s=c.i("N<0>"),r=0;r<1;++r){q=a[r]
p=b.$1(q)
o=n.h(0,p)
if(o==null){o=A.c([],s)
n.j(0,p,o)
p=o}else p=o
J.eI(p,q)}return n},
Hw(a){var s,r=a.c.a.h(0,"charset")
if(a.a==="application"&&a.b==="json"&&r==null)return B.t
if(r!=null){s=A.AV(r)
if(s==null)s=B.v}else s=B.v
return s},
Ax(a){if(t.ev.b(a))return a
if(t.jv.b(a))return J.Dk(B.L.gji(a),0,null)
return new Uint8Array(A.xT(a))},
I5(a){return new A.dR(a)},
I9(a,b,c,d){var s,r,q,p
try{q=c.$0()
return q}catch(p){q=A.ad(p)
if(q instanceof A.ea){s=q
throw A.f(A.En("Invalid "+a+": "+s.a,s.b,s.gcG()))}else if(t.lW.b(q)){r=q
throw A.f(A.aA("Invalid "+a+' "'+b+'": '+r.ger(),r.gcG(),r.ga9()))}else throw p}},
Au(a){var s=new A.eQ(null,B.aI,A.c([],t.f7))
s.c="body"
s.hC(a)
return s},
ig(a){return new A.c9(A.E7(a),t.kP)},
E7(a){return function(){var s=a
var r=0,q=1,p=[],o,n
return function $async$ig(b,c,d){if(c===1){p.push(d)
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
Cw(){var s,r,q,p,o=null
try{o=A.nc()}catch(s){if(t.mA.b(A.ad(s))){r=$.xP
if(r!=null)return r
throw s}else throw s}if(J.j(o,$.C8)){r=$.xP
r.toString
return r}$.C8=o
if($.Az()===$.hr())r=$.xP=o.b0(".").m(0)
else{q=o.eE()
p=q.length-1
r=$.xP=p===0?q:B.a.u(q,0,p)}return r},
CB(a){var s
if(!(a>=65&&a<=90))s=a>=97&&a<=122
else s=!0
return s},
Cx(a,b){var s,r,q=null,p=a.length,o=b+2
if(p<o)return q
if(!(b>=0&&b<p))return A.e(a,b)
if(!A.CB(a.charCodeAt(b)))return q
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
HO(a){var s,r,q,p
if(a.gk(0)===0)return!0
s=a.gA(0)
for(r=A.aE(a,1,null,a.$ti.i("Q.E")),q=r.$ti,r=new A.T(r,r.gk(0),q.i("T<Q.E>")),q=q.i("Q.E");r.l();){p=r.d
if(!J.j(p==null?q.a(p):p,s))return!1}return!0},
HZ(a,b,c){var s=B.b.aF(a,null)
if(s<0)throw A.f(A.ae(A.b(a)+" contains no null elements.",null))
B.b.j(a,s,b)},
CK(a,b,c){var s=B.b.aF(a,b)
if(s<0)throw A.f(A.ae(A.b(a)+" contains no elements matching "+b.m(0)+".",null))
B.b.j(a,s,null)},
Hs(a,b){var s,r,q,p
for(s=new A.bF(a),r=t.e,s=new A.T(s,s.gk(0),r.i("T<J.E>")),r=r.i("J.E"),q=0;s.l();){p=s.d
if((p==null?r.a(p):p)===b)++q}return q},
yY(a,b,c){var s,r,q
if(b.length===0)for(s=0;;){r=B.a.aY(a,"\n",s)
if(r===-1)return a.length-s>=c?s:null
if(r-s>=c)return s
s=r+1}r=B.a.aF(a,b)
while(r!==-1){q=r===0?0:B.a.dg(a,"\n",r-1)+1
if(c===r-q)return q
r=B.a.aY(a,b,r+1)}return null},
AX(){return A.i(A.i(v.G.document).createElement("a"))},
HR(){var s,r,q=v.G,p=A.L(A.i(q.document).head)
p.toString
s=$.AC()
s.textContent=A.Cv(null)
p.append(s)
s=A.q("/app/([^/]+)/",!0,!1,!1).X(A.l(A.i(A.i(q.window).location).pathname))
if(s==null)r=null
else{p=s.b
if(1>=p.length)return A.e(p,1)
r=p[1]}if(r!=null)A.Gp(r)
else if(A.L(A.i(q.window).parent)!=null&&A.L(A.i(q.window).parent)!==A.i(q.window))A.Gq()
else A.G2()}},B={}
var w=[A,J,B]
var $={}
A.zO.prototype={}
J.hY.prototype={
P(a,b){return a===b},
gK(a){return A.e7(a)},
m(a){return"Instance of '"+A.ip(a)+"'"},
ga6(a){return A.b7(A.Ae(this))}}
J.i_.prototype={
m(a){return String(a)},
gK(a){return a?519018:218159},
ga6(a){return A.b7(t.y)},
$iac:1,
$iu:1}
J.f0.prototype={
P(a,b){return null==b},
m(a){return"null"},
gK(a){return 0},
$iac:1,
$ian:1}
J.f1.prototype={$iZ:1}
J.cN.prototype={
gK(a){return 0},
ga6(a){return B.cW},
m(a){return String(a)}}
J.im.prototype={}
J.ds.prototype={}
J.cj.prototype={
m(a){var s=a[$.CS()]
if(s==null)s=a[$.jV()]
if(s==null)return this.hM(a)
return"JavaScript function for "+J.bC(s)},
$icd:1}
J.dZ.prototype={
gK(a){return 0},
m(a){return String(a)}}
J.e_.prototype={
gK(a){return 0},
m(a){return String(a)}}
J.N.prototype={
cd(a,b){return new A.cb(a,A.F(a).i("@<1>").F(b).i("cb<1,2>"))},
q(a,b){A.F(a).c.a(b)
a.$flags&1&&A.ay(a,29)
a.push(b)},
dk(a,b){var s
a.$flags&1&&A.ay(a,"removeAt",1)
s=a.length
if(b>=s)throw A.f(A.mT(b,null))
return a.splice(b,1)[0]},
jL(a,b,c){var s
A.F(a).c.a(c)
a.$flags&1&&A.ay(a,"insert",2)
s=a.length
if(b>s)throw A.f(A.mT(b,null))
a.splice(b,0,c)},
eo(a,b,c){var s,r
A.F(a).i("o<1>").a(c)
a.$flags&1&&A.ay(a,"insertAll",2)
A.Bh(b,0,a.length,"index")
if(!t.U.b(c))c=J.Dn(c)
s=J.az(c)
a.length=a.length+s
r=b+s
this.bn(a,r,a.length,a,b)
this.cE(a,b,r,c)},
hb(a){a.$flags&1&&A.ay(a,"removeLast",1)
if(a.length===0)throw A.f(A.hn(a,-1))
return a.pop()},
O(a,b){var s
a.$flags&1&&A.ay(a,"remove",1)
for(s=0;s<a.length;++s)if(J.j(a[s],b)){a.splice(s,1)
return!0}return!1},
kq(a,b){A.F(a).i("u(1)").a(b)
a.$flags&1&&A.ay(a,17)
this.fp(a,b,!1)},
fp(a,b,c){var s,r,q,p,o
A.F(a).i("u(1)").a(b)
s=[]
r=a.length
for(q=0;q<r;++q){p=a[q]
if(!b.$1(p)===c)s.push(p)
if(a.length!==r)throw A.f(A.ar(a))}o=s.length
if(o===r)return
this.sk(a,o)
for(q=0;q<s.length;++q)a[q]=s[q]},
v(a,b){var s
A.F(a).i("o<1>").a(b)
a.$flags&1&&A.ay(a,"addAll",2)
if(Array.isArray(b)){this.i1(a,b)
return}for(s=J.a3(b);s.l();)a.push(s.gp())},
i1(a,b){var s,r
t.dG.a(b)
s=b.length
if(s===0)return
if(a===b)throw A.f(A.ar(a))
for(r=0;r<s;++r)a.push(b[r])},
ac(a){a.$flags&1&&A.ay(a,"clear","clear")
a.length=0},
aS(a,b,c){var s=A.F(a)
return new A.Y(a,s.F(c).i("1(2)").a(b),s.i("@<1>").F(c).i("Y<1,2>"))},
C(a,b){var s,r=A.bc(a.length,"",!1,t.N)
for(s=0;s<a.length;++s)this.j(r,s,A.b(a[s]))
return r.join(b)},
de(a){return this.C(a,"")},
au(a,b){return A.aE(a,b,null,A.F(a).c)},
bP(a,b){var s,r,q
A.F(a).i("1(1,1)").a(b)
s=a.length
if(s===0)throw A.f(A.ag())
if(0>=s)return A.e(a,0)
r=a[0]
for(q=1;q<s;++q){r=b.$2(r,a[q])
if(s!==a.length)throw A.f(A.ar(a))}return r},
aR(a,b,c,d){var s,r,q
d.a(b)
A.F(a).F(d).i("1(1,2)").a(c)
s=a.length
for(r=b,q=0;q<s;++q){r=c.$2(r,a[q])
if(a.length!==s)throw A.f(A.ar(a))}return r},
Z(a,b){if(!(b>=0&&b<a.length))return A.e(a,b)
return a[b]},
b7(a,b,c){var s=a.length
if(b>s)throw A.f(A.ao(b,0,s,"start",null))
if(b===s)return A.c([],A.F(a))
return A.c(a.slice(b,s),A.F(a))},
bY(a,b){return this.b7(a,b,null)},
gA(a){if(a.length>0)return a[0]
throw A.f(A.ag())},
ga5(a){var s=a.length
if(s>0)return a[s-1]
throw A.f(A.ag())},
gdA(a){var s=a.length
if(s===1){if(0>=s)return A.e(a,0)
return a[0]}if(s===0)throw A.f(A.ag())
throw A.f(A.DW())},
bn(a,b,c,d,e){var s,r,q,p,o
A.F(a).i("o<1>").a(d)
a.$flags&2&&A.ay(a,5)
A.cp(b,c,a.length)
s=c-b
if(s===0)return
A.aL(e,"skipCount")
if(t.j.b(d)){r=d
q=e}else{r=J.eJ(d,e).aU(0,!1)
q=0}p=J.a8(r)
if(q+s>p.gk(r))throw A.f(A.AY())
if(q<b)for(o=s-1;o>=0;--o)a[b+o]=p.h(r,q+o)
else for(o=0;o<s;++o)a[b+o]=p.h(r,q+o)},
cE(a,b,c,d){return this.bn(a,b,c,d,0)},
aW(a,b){var s,r
A.F(a).i("u(1)").a(b)
s=a.length
for(r=0;r<s;++r){if(b.$1(a[r]))return!0
if(a.length!==s)throw A.f(A.ar(a))}return!1},
aJ(a,b){var s,r,q,p,o,n=A.F(a)
n.i("d(1,1)?").a(b)
a.$flags&2&&A.ay(a,"sort")
s=a.length
if(s<2)return
if(b==null)b=J.Gv()
if(s===2){r=a[0]
q=a[1]
n=b.$2(r,q)
if(typeof n!=="number")return n.aI()
if(n>0){a[0]=q
a[1]=r}return}p=0
if(n.c.b(null))for(o=0;o<a.length;++o)if(a[o]===void 0){a[o]=null;++p}a.sort(A.dI(b,2))
if(p>0)this.iJ(a,p)},
hx(a){return this.aJ(a,null)},
iJ(a,b){var s,r=a.length
for(;s=r-1,r>0;r=s)if(a[s]===null){a[s]=void 0;--b
if(b===0)break}},
aF(a,b){var s,r=a.length
if(0>=r)return-1
for(s=0;s<r;++s){if(!(s<a.length))return A.e(a,s)
if(J.j(a[s],b))return s}return-1},
t(a,b){var s
for(s=0;s<a.length;++s)if(J.j(a[s],b))return!0
return!1},
gH(a){return a.length===0},
gV(a){return a.length!==0},
m(a){return A.zM(a,"[","]")},
aU(a,b){var s=A.F(a)
return b?A.c(a.slice(0),s):J.B_(a.slice(0),s.c)},
b3(a){return this.aU(a,!0)},
gB(a){return new J.bg(a,a.length,A.F(a).i("bg<1>"))},
gK(a){return A.e7(a)},
gk(a){return a.length},
sk(a,b){a.$flags&1&&A.ay(a,"set length","change the length of")
if(b<0)throw A.f(A.ao(b,0,null,"newLength",null))
if(b>a.length)A.F(a).c.a(null)
a.length=b},
h(a,b){A.I(b)
if(!(b>=0&&b<a.length))throw A.f(A.hn(a,b))
return a[b]},
j(a,b,c){A.F(a).c.a(c)
a.$flags&2&&A.ay(a)
if(!(b>=0&&b<a.length))throw A.f(A.hn(a,b))
a[b]=c},
bM(a,b){var s
A.F(a).i("u(1)").a(b)
if(0>=a.length)return-1
for(s=0;s<a.length;++s)if(b.$1(a[s]))return s
return-1},
ga6(a){return A.b7(A.F(a))},
$iaQ:1,
$iM:1,
$io:1,
$iy:1}
J.hZ.prototype={
kt(a){var s,r,q
if(!Array.isArray(a))return null
s=a.$flags|0
if((s&4)!==0)r="const, "
else if((s&2)!==0)r="unmodifiable, "
else r=(s&1)!==0?"fixed, ":""
q="Instance of '"+A.ip(a)+"'"
if(r==="")return q
return q+" ("+r+"length: "+a.length+")"}}
J.mu.prototype={}
J.bg.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s,r=this,q=r.a,p=q.length
if(r.b!==p){q=A.p(q)
throw A.f(q)}s=r.c
if(s>=p){r.d=null
return!1}r.d=q[s]
r.c=s+1
return!0},
$ia1:1}
J.dY.prototype={
a3(a,b){var s
A.bq(b)
if(a<b)return-1
else if(a>b)return 1
else if(a===b){if(a===0){s=this.gdd(b)
if(this.gdd(a)===s)return 0
if(this.gdd(a))return-1
return 1}return 0}else if(isNaN(a)){if(isNaN(b))return 0
return 1}else return-1},
gdd(a){return a===0?1/a<0:a<0},
b2(a){var s
if(a>=-2147483648&&a<=2147483647)return a|0
if(isFinite(a)){s=a<0?Math.ceil(a):Math.floor(a)
return s+0}throw A.f(A.ai(""+a+".toInt()"))},
fT(a){var s,r
if(a>=0){if(a<=2147483647){s=a|0
return a===s?s:s+1}}else if(a>=-2147483648)return a|0
r=Math.ceil(a)
if(isFinite(r))return r
throw A.f(A.ai(""+a+".ceil()"))},
bL(a){var s,r
if(a>=0){if(a<=2147483647)return a|0}else if(a>=-2147483648){s=a|0
return a===s?s:s-1}r=Math.floor(a)
if(isFinite(r))return r
throw A.f(A.ai(""+a+".floor()"))},
am(a){if(a>0){if(a!==1/0)return Math.round(a)}else if(a>-1/0)return 0-Math.round(0-a)
throw A.f(A.ai(""+a+".round()"))},
b1(a){if(a<0)return-Math.round(-a)
else return Math.round(a)},
aw(a,b,c){if(B.e.a3(b,c)>0)throw A.f(A.eD(b))
if(this.a3(a,b)<0)return b
if(this.a3(a,c)>0)return c
return a},
aj(a,b){var s
if(b>20)throw A.f(A.ao(b,0,20,"fractionDigits",null))
s=a.toFixed(b)
if(a===0&&this.gdd(a))return"-"+s
return s},
m(a){if(a===0&&1/a<0)return"-0.0"
else return""+a},
gK(a){var s,r,q,p,o=a|0
if(a===o)return o&536870911
s=Math.abs(a)
r=Math.log(s)/0.6931471805599453|0
q=Math.pow(2,r)
p=s<1?s/q:q/s
return((p*9007199254740992|0)+(p*3542243181176521|0))*599197+r*1259&536870911},
ak(a,b){var s=a%b
if(s===0)return 0
if(s>0)return s
if(b<0)return s-b
else return s+b},
hU(a,b){if((a|0)===a)if(b>=1||b<-1)return a/b|0
return this.fB(a,b)},
ae(a,b){return(a|0)===a?a/b|0:this.fB(a,b)},
fB(a,b){var s=a/b
if(s>=-2147483648&&s<=2147483647)return s|0
if(s>0){if(s!==1/0)return Math.floor(s)}else if(s>-1/0)return Math.ceil(s)
throw A.f(A.ai("Result of truncating division is "+A.b(s)+": "+A.b(a)+" ~/ "+b))},
c9(a,b){var s
if(a>0)s=this.fw(a,b)
else{s=b>31?31:b
s=a>>s>>>0}return s},
iP(a,b){if(0>b)throw A.f(A.eD(b))
return this.fw(a,b)},
fw(a,b){return b>31?0:a>>>b},
ga6(a){return A.b7(t.n)},
$iaq:1,
$iK:1,
$ia5:1}
J.f_.prototype={
ga6(a){return A.b7(t.S)},
$iac:1,
$id:1}
J.i0.prototype={
ga6(a){return A.b7(t.d)},
$iac:1}
J.ci.prototype={
cZ(a,b,c){var s=b.length
if(c>s)throw A.f(A.ao(c,0,s,null,null))
return new A.jx(b,a,c)},
bb(a,b){return this.cZ(a,b,0)},
bx(a,b,c){var s,r,q,p,o=null
if(c<0||c>b.length)throw A.f(A.ao(c,0,b.length,o,o))
s=a.length
r=b.length
if(c+s>r)return o
for(q=0;q<s;++q){p=c+q
if(!(p>=0&&p<r))return A.e(b,p)
if(b.charCodeAt(p)!==a.charCodeAt(q))return o}return new A.ed(c,a)},
aE(a,b){var s=b.length,r=a.length
if(s>r)return!1
return b===this.L(a,r-s)},
a0(a,b,c){A.Bh(0,0,a.length,"startIndex")
return A.jU(a,b,c,0)},
av(a,b){var s
if(typeof b=="string")return A.c(a.split(b),t.s)
else{if(b instanceof A.bY){s=b.e
s=!(s==null?b.e=b.ig():s)}else s=!1
if(s)return A.c(a.split(b.b),t.s)
else return this.im(a,b)}},
bk(a,b,c,d){var s=A.cp(b,c,a.length)
return A.Aw(a,b,s,d)},
im(a,b){var s,r,q,p,o,n,m=A.c([],t.s)
for(s=J.zA(b,a),s=s.gB(s),r=0,q=1;s.l();){p=s.gp()
o=p.gI()
n=p.gG()
q=n-o
if(q===0&&r===o)continue
B.b.q(m,this.u(a,r,o))
r=n}if(r<a.length||q>0)B.b.q(m,this.L(a,r))
return m},
Y(a,b,c){var s
t.m4.a(b)
if(c<0||c>a.length)throw A.f(A.ao(c,0,a.length,null,null))
if(typeof b=="string"){s=c+b.length
if(s>a.length)return!1
return b===a.substring(c,s)}return J.AG(b,a,c)!=null},
E(a,b){return this.Y(a,b,0)},
u(a,b,c){A.dG(c)
return a.substring(b,A.cp(b,c,a.length))},
L(a,b){return this.u(a,b,null)},
D(a){var s,r,q,p=a.trim(),o=p.length
if(o===0)return p
if(0>=o)return A.e(p,0)
if(p.charCodeAt(0)===133){s=J.B1(p,1)
if(s===o)return""}else s=0
r=o-1
if(!(r>=0))return A.e(p,r)
q=p.charCodeAt(r)===133?J.B2(p,r):o
if(s===0&&q===o)return p
return p.substring(s,q)},
bl(a){var s=a.trimStart(),r=s.length
if(r===0)return s
if(0>=r)return A.e(s,0)
if(s.charCodeAt(0)!==133)return s
return s.substring(J.B1(s,1))},
ks(a){var s,r=a.trimEnd(),q=r.length
if(q===0)return r
s=q-1
if(!(s>=0))return A.e(r,s)
if(r.charCodeAt(s)!==133)return r
return r.substring(0,J.B2(r,s))},
aV(a,b){var s,r
if(0>=b)return""
if(b===1||a.length===0)return a
if(b!==b>>>0)throw A.f(B.b1)
for(s=a,r="";;){if((b&1)===1)r=s+r
b=b>>>1
if(b===0)break
s+=s}return r},
bj(a,b,c){var s=b-a.length
if(s<=0)return a
return this.aV(c,s)+a},
ka(a,b){var s=b-a.length
if(s<=0)return a
return a+this.aV(" ",s)},
aY(a,b,c){var s,r,q,p
if(c<0||c>a.length)throw A.f(A.ao(c,0,a.length,null,null))
if(typeof b=="string")return a.indexOf(b,c)
if(b instanceof A.bY){s=b.dT(a,c)
return s==null?-1:s.b.index}for(r=a.length,q=J.ho(b),p=c;p<=r;++p)if(q.bx(b,a,p)!=null)return p
return-1},
aF(a,b){return this.aY(a,b,0)},
dg(a,b,c){var s,r
if(c==null)c=a.length
else if(c<0||c>a.length)throw A.f(A.ao(c,0,a.length,null,null))
s=b.length
r=a.length
if(c+s>r)c=r-s
return a.lastIndexOf(b,c)},
co(a,b){return this.dg(a,b,null)},
t(a,b){return A.I0(a,b,0)},
a3(a,b){var s
A.l(b)
if(a===b)s=0
else s=a<b?-1:1
return s},
m(a){return a},
gK(a){var s,r,q
for(s=a.length,r=0,q=0;q<s;++q){r=r+a.charCodeAt(q)&536870911
r=r+((r&524287)<<10)&536870911
r^=r>>6}r=r+((r&67108863)<<3)&536870911
r^=r>>11
return r+((r&16383)<<15)&536870911},
ga6(a){return A.b7(t.N)},
gk(a){return a.length},
h(a,b){A.I(b)
if(!(b>=0&&b<a.length))throw A.f(A.hn(a,b))
return a[b]},
$iaQ:1,
$iac:1,
$iaq:1,
$ie6:1,
$ia:1}
A.cU.prototype={
gB(a){return new A.eO(J.a3(this.gaN()),A.r(this).i("eO<1,2>"))},
gk(a){return J.az(this.gaN())},
gH(a){return J.d2(this.gaN())},
gV(a){return J.ht(this.gaN())},
au(a,b){var s=A.r(this)
return A.zE(J.eJ(this.gaN(),b),s.c,s.y[1])},
Z(a,b){return A.r(this).y[1].a(J.hs(this.gaN(),b))},
gA(a){return A.r(this).y[1].a(J.jZ(this.gaN()))},
t(a,b){return J.AF(this.gaN(),b)},
m(a){return J.bC(this.gaN())}}
A.eO.prototype={
l(){return this.a.l()},
gp(){return this.$ti.y[1].a(this.a.gp())},
$ia1:1}
A.d3.prototype={
gaN(){return this.a}}
A.fH.prototype={$iM:1}
A.fD.prototype={
h(a,b){return this.$ti.y[1].a(J.am(this.a,A.I(b)))},
j(a,b,c){var s=this.$ti
J.aJ(this.a,b,s.c.a(s.y[1].a(c)))},
sk(a,b){J.Dl(this.a,b)},
q(a,b){var s=this.$ti
J.eI(this.a,s.c.a(s.y[1].a(b)))},
aJ(a,b){var s
this.$ti.i("d(2,2)?").a(b)
s=b==null?null:new A.o6(this,b)
J.AH(this.a,s)},
$iM:1,
$iy:1}
A.o6.prototype={
$2(a,b){var s=this.a.$ti,r=s.c
r.a(a)
r.a(b)
s=s.y[1]
return this.b.$2(s.a(a),s.a(b))},
$S(){return this.a.$ti.i("d(1,1)")}}
A.cb.prototype={
cd(a,b){return new A.cb(this.a,this.$ti.i("@<1>").F(b).i("cb<1,2>"))},
gaN(){return this.a}}
A.d4.prototype={
U(a,b,c){return new A.d4(this.a,this.$ti.i("@<1,2>").F(b).F(c).i("d4<1,2,3,4>"))},
R(a){return this.a.R(a)},
h(a,b){return this.$ti.i("4?").a(this.a.h(0,b))},
O(a,b){return this.$ti.i("4?").a(this.a.O(0,b))},
a8(a,b){this.a.a8(0,new A.lJ(this,this.$ti.i("~(3,4)").a(b)))},
ga2(){var s=this.$ti
return A.zE(this.a.ga2(),s.c,s.y[2])},
gk(a){var s=this.a
return s.gk(s)},
gH(a){var s=this.a
return s.gH(s)},
gV(a){var s=this.a
return s.gV(s)},
gag(){return this.a.gag().aS(0,new A.lI(this),this.$ti.i("R<3,4>"))}}
A.lJ.prototype={
$2(a,b){var s=this.a.$ti
s.c.a(a)
s.y[1].a(b)
this.b.$2(s.y[2].a(a),s.y[3].a(b))},
$S(){return this.a.$ti.i("~(1,2)")}}
A.lI.prototype={
$1(a){var s=this.a.$ti
s.i("R<1,2>").a(a)
return new A.R(s.y[2].a(a.a),s.y[3].a(a.b),s.i("R<3,4>"))},
$S(){return this.a.$ti.i("R<3,4>(R<1,2>)")}}
A.cM.prototype={
m(a){return"LateInitializationError: "+this.a}}
A.bF.prototype={
gk(a){return this.a.length},
h(a,b){var s
A.I(b)
s=this.a
if(!(b>=0&&b<s.length))return A.e(s,b)
return s.charCodeAt(b)}}
A.zf.prototype={
$0(){return A.zK(null,t.H)},
$S:1}
A.mX.prototype={}
A.M.prototype={}
A.Q.prototype={
gB(a){var s=this
return new A.T(s,s.gk(s),A.r(s).i("T<Q.E>"))},
gH(a){return this.gk(this)===0},
gA(a){if(this.gk(this)===0)throw A.f(A.ag())
return this.Z(0,0)},
t(a,b){var s,r=this,q=r.gk(r)
for(s=0;s<q;++s){if(J.j(r.Z(0,s),b))return!0
if(q!==r.gk(r))throw A.f(A.ar(r))}return!1},
jE(a,b){var s,r,q,p=this
A.r(p).i("u(Q.E)").a(b)
s=p.gk(p)
for(r=0;r<s;++r){q=p.Z(0,r)
if(b.$1(q))return q
if(s!==p.gk(p))throw A.f(A.ar(p))}throw A.f(A.ag())},
C(a,b){var s,r,q,p=this,o=p.gk(p)
if(b.length!==0){if(o===0)return""
s=A.b(p.Z(0,0))
if(o!==p.gk(p))throw A.f(A.ar(p))
for(r=s,q=1;q<o;++q){r=r+b+A.b(p.Z(0,q))
if(o!==p.gk(p))throw A.f(A.ar(p))}return r.charCodeAt(0)==0?r:r}else{for(q=0,r="";q<o;++q){r+=A.b(p.Z(0,q))
if(o!==p.gk(p))throw A.f(A.ar(p))}return r.charCodeAt(0)==0?r:r}},
de(a){return this.C(0,"")},
aS(a,b,c){var s=A.r(this)
return new A.Y(this,s.F(c).i("1(Q.E)").a(b),s.i("@<Q.E>").F(c).i("Y<1,2>"))},
bP(a,b){var s,r,q,p=this
A.r(p).i("Q.E(Q.E,Q.E)").a(b)
s=p.gk(p)
if(s===0)throw A.f(A.ag())
r=p.Z(0,0)
for(q=1;q<s;++q){r=b.$2(r,p.Z(0,q))
if(s!==p.gk(p))throw A.f(A.ar(p))}return r},
au(a,b){return A.aE(this,b,null,A.r(this).i("Q.E"))},
aU(a,b){var s=A.r(this).i("Q.E")
if(b)s=A.S(this,s)
else{s=A.S(this,s)
s.$flags=1
s=s}return s}}
A.dp.prototype={
hY(a,b,c,d){var s,r=this.b
A.aL(r,"start")
s=this.c
if(s!=null){A.aL(s,"end")
if(r>s)throw A.f(A.ao(r,0,s,"start",null))}},
gio(){var s=J.az(this.a),r=this.c
if(r==null||r>s)return s
return r},
giR(){var s=J.az(this.a),r=this.b
if(r>s)return s
return r},
gk(a){var s,r=J.az(this.a),q=this.b
if(q>=r)return 0
s=this.c
if(s==null||s>=r)return r-q
return s-q},
Z(a,b){var s=this,r=s.giR()+b
if(b<0||r>=s.gio())throw A.f(A.mo(b,s.gk(0),s,"index"))
return J.hs(s.a,r)},
au(a,b){var s,r,q=this
A.aL(b,"count")
s=q.b+b
r=q.c
if(r!=null&&s>=r)return new A.da(q.$ti.i("da<1>"))
return A.aE(q.a,s,r,q.$ti.c)},
aU(a,b){var s,r,q,p=this,o=p.b,n=p.a,m=J.a8(n),l=m.gk(n),k=p.c
if(k!=null&&k<l)l=k
s=l-o
if(s<=0){n=p.$ti.c
return b?J.mt(0,n):J.ms(0,n)}r=A.bc(s,m.Z(n,o),b,p.$ti.c)
for(q=1;q<s;++q){B.b.j(r,q,m.Z(n,o+q))
if(m.gk(n)<l)throw A.f(A.ar(p))}return r},
b3(a){return this.aU(0,!0)}}
A.T.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s,r=this,q=r.a,p=J.a8(q),o=p.gk(q)
if(r.b!==o)throw A.f(A.ar(q))
s=r.c
if(s>=o){r.d=null
return!1}r.d=p.Z(q,s);++r.c
return!0},
$ia1:1}
A.bL.prototype={
gB(a){return new A.fa(J.a3(this.a),this.b,A.r(this).i("fa<1,2>"))},
gk(a){return J.az(this.a)},
gH(a){return J.d2(this.a)},
gA(a){return this.b.$1(J.jZ(this.a))},
Z(a,b){return this.b.$1(J.hs(this.a,b))}}
A.d9.prototype={$iM:1}
A.fa.prototype={
l(){var s=this,r=s.b
if(r.l()){s.a=s.c.$1(r.gp())
return!0}s.a=null
return!1},
gp(){var s=this.a
return s==null?this.$ti.y[1].a(s):s},
$ia1:1}
A.Y.prototype={
gk(a){return J.az(this.a)},
Z(a,b){return this.b.$1(J.hs(this.a,b))}}
A.t.prototype={
gB(a){return new A.cz(J.a3(this.a),this.b,this.$ti.i("cz<1>"))},
aS(a,b,c){var s=this.$ti
return new A.bL(this,s.F(c).i("1(2)").a(b),s.i("@<1>").F(c).i("bL<1,2>"))}}
A.cz.prototype={
l(){var s,r
for(s=this.a,r=this.b;s.l();)if(r.$1(s.gp()))return!0
return!1},
gp(){return this.a.gp()},
$ia1:1}
A.db.prototype={
gB(a){return new A.eX(J.a3(this.a),this.b,B.ai,this.$ti.i("eX<1,2>"))}}
A.eX.prototype={
gp(){var s=this.d
return s==null?this.$ti.y[1].a(s):s},
l(){var s,r,q=this,p=q.c
if(p==null)return!1
for(s=q.a,r=q.b;!p.l();){q.d=null
if(s.l()){q.c=null
p=J.a3(r.$1(s.gp()))
q.c=p}else return!1}q.d=q.c.gp()
return!0},
$ia1:1}
A.dq.prototype={
gB(a){var s=this.a
return new A.dr(s.gB(s),this.b,A.r(this).i("dr<1>"))}}
A.eU.prototype={
gk(a){var s=this.a,r=s.gk(s)
s=this.b
if(r>s)return s
return r},
$iM:1}
A.dr.prototype={
l(){if(--this.b>=0)return this.a.l()
this.b=-1
return!1},
gp(){if(this.b<0){this.$ti.c.a(null)
return null}return this.a.gp()},
$ia1:1}
A.cs.prototype={
au(a,b){A.dM(b,"count",t.S)
A.aL(b,"count")
return new A.cs(this.a,this.b+b,A.r(this).i("cs<1>"))},
gB(a){var s=this.a
return new A.fq(s.gB(s),this.b,A.r(this).i("fq<1>"))}}
A.dV.prototype={
gk(a){var s=this.a,r=s.gk(s)-this.b
if(r>=0)return r
return 0},
au(a,b){A.dM(b,"count",t.S)
A.aL(b,"count")
return new A.dV(this.a,this.b+b,this.$ti)},
$iM:1}
A.fq.prototype={
l(){var s,r
for(s=this.a,r=0;r<this.b;++r)s.l()
this.b=0
return s.l()},
gp(){return this.a.gp()},
$ia1:1}
A.da.prototype={
gB(a){return B.ai},
gH(a){return!0},
gk(a){return 0},
gA(a){throw A.f(A.ag())},
Z(a,b){throw A.f(A.ao(b,0,0,"index",null))},
t(a,b){return!1},
aS(a,b,c){this.$ti.F(c).i("1(2)").a(b)
return new A.da(c.i("da<0>"))},
au(a,b){A.aL(b,"count")
return this},
aU(a,b){var s=this.$ti.c
return b?J.mt(0,s):J.ms(0,s)}}
A.eV.prototype={
l(){return!1},
gp(){throw A.f(A.ag())},
$ia1:1}
A.fy.prototype={
gB(a){return new A.fz(J.a3(this.a),this.$ti.i("fz<1>"))}}
A.fz.prototype={
l(){var s,r
for(s=this.a,r=this.$ti.c;s.l();)if(r.b(s.gp()))return!0
return!1},
gp(){return this.$ti.c.a(this.a.gp())},
$ia1:1}
A.di.prototype={
gdU(){var s,r,q,p
for(s=this.a,r=s.length,q=0;q<r;++q){p=s[q]
if(p!=null)return p}return null},
gH(a){return this.gdU()==null},
gV(a){return this.gdU()!=null},
gA(a){var s=this.gdU()
return s==null?A.a_(A.ag()):s},
gB(a){var s=this.a
return new A.fg(new J.bg(s,s.length,A.F(s).i("bg<1>")),this.$ti.i("fg<1>"))}}
A.fg.prototype={
l(){var s,r,q
this.b=null
for(s=this.a,r=s.$ti.c;s.l();){q=s.d
if(q==null)q=r.a(q)
if(q!=null){this.b=q
return!0}}return!1},
gp(){var s=this.b
return s==null?A.a_(A.ag()):s},
$ia1:1}
A.de.prototype={
gk(a){return J.az(this.a)},
gH(a){return J.d2(this.a)},
gV(a){return J.ht(this.a)},
gA(a){return new A.x(this.b,J.jZ(this.a))},
Z(a,b){return new A.x(b+this.b,J.hs(this.a,b))},
t(a,b){return!1},
au(a,b){A.dM(b,"count",t.S)
A.aL(b,"count")
return new A.de(J.eJ(this.a,b),b+this.b,A.r(this).i("de<1>"))},
gB(a){return new A.aa(J.a3(this.a),this.b,A.r(this).i("aa<1>"))}}
A.dU.prototype={
t(a,b){return!1},
au(a,b){A.dM(b,"count",t.S)
A.aL(b,"count")
return new A.dU(J.eJ(this.a,b),this.b+b,this.$ti)},
$iM:1}
A.aa.prototype={
l(){if(++this.c>=0&&this.a.l())return!0
this.c=-2
return!1},
gp(){var s=this.c
return s>=0?new A.x(this.b+s,this.a.gp()):A.a_(A.ag())},
$ia1:1}
A.ap.prototype={
sk(a,b){throw A.f(A.ai("Cannot change the length of a fixed-length list"))},
q(a,b){A.aI(a).i("ap.E").a(b)
throw A.f(A.ai("Cannot add to a fixed-length list"))}}
A.c2.prototype={
j(a,b,c){A.r(this).i("c2.E").a(c)
throw A.f(A.ai("Cannot modify an unmodifiable list"))},
sk(a,b){throw A.f(A.ai("Cannot change the length of an unmodifiable list"))},
q(a,b){A.r(this).i("c2.E").a(b)
throw A.f(A.ai("Cannot add to an unmodifiable list"))},
aJ(a,b){A.r(this).i("d(c2.E,c2.E)?").a(b)
throw A.f(A.ai("Cannot modify an unmodifiable list"))}}
A.eg.prototype={}
A.cq.prototype={
gk(a){return J.az(this.a)},
Z(a,b){var s=this.a,r=J.a8(s)
return r.Z(s,r.gk(s)-1-b)}}
A.fu.prototype={
gK(a){var s=this._hashCode
if(s!=null)return s
s=664597*B.a.gK(this.a)&536870911
this._hashCode=s
return s},
m(a){return'Symbol("'+A.Es(this)+'")'},
P(a,b){if(b==null)return!1
return b instanceof A.fu&&this.a===b.a}}
A.hk.prototype={}
A.x.prototype={$r:"+(1,2)",$s:1}
A.at.prototype={$r:"+(1,2,3)",$s:2}
A.es.prototype={$r:"+cursor,n,text(1,2,3)",$s:3}
A.et.prototype={$r:"+text,values,why(1,2,3)",$s:4}
A.c7.prototype={$r:"+(1,2,3,4)",$s:5}
A.eu.prototype={$r:"+cursor,item,name,text(1,2,3,4)",$s:6}
A.c8.prototype={$r:"+file,how,key,values(1,2,3,4)",$s:7}
A.cX.prototype={$r:"+header,name,range,sheet(1,2,3,4)",$s:8}
A.h1.prototype={$r:"+item,name,text,why(1,2,3,4)",$s:9}
A.dT.prototype={
U(a,b,c){var s=A.r(this)
return A.B7(this,s.c,s.y[1],b,c)},
gH(a){return this.gk(this)===0},
gV(a){return this.gk(this)!==0},
m(a){return A.mD(this)},
O(a,b){A.DJ()},
gag(){return new A.c9(this.jA(),A.r(this).i("c9<R<1,2>>"))},
jA(){var s=this
return function(){var r=0,q=1,p=[],o,n,m,l,k
return function $async$gag(a,b,c){if(b===1){p.push(c)
r=q}for(;;)switch(r){case 0:o=s.ga2(),o=o.gB(o),n=A.r(s),m=n.y[1],n=n.i("R<1,2>")
case 2:if(!o.l()){r=3
break}l=o.gp()
k=s.h(0,l)
r=4
return a.b=new A.R(l,k==null?m.a(k):k,n),1
case 4:r=2
break
case 3:return 0
case 1:return a.c=p.at(-1),3}}}},
$iw:1}
A.a7.prototype={
gk(a){return this.b.length},
gfe(){var s=this.$keys
if(s==null){s=Object.keys(this.a)
this.$keys=s}return s},
R(a){if(typeof a!="string")return!1
if("__proto__"===a)return!1
return this.a.hasOwnProperty(a)},
h(a,b){if(!this.R(b))return null
return this.b[this.a[b]]},
a8(a,b){var s,r,q,p
this.$ti.i("~(1,2)").a(b)
s=this.gfe()
r=this.b
for(q=s.length,p=0;p<q;++p)b.$2(s[p],r[p])},
ga2(){return new A.fQ(this.gfe(),this.$ti.i("fQ<1>"))}}
A.fQ.prototype={
gk(a){return this.a.length},
gH(a){return 0===this.a.length},
gV(a){return 0!==this.a.length},
gB(a){var s=this.a
return new A.dB(s,s.length,this.$ti.i("dB<1>"))}}
A.dB.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s=this,r=s.c
if(r>=s.b){s.d=null
return!1}s.d=s.a[r]
s.c=r+1
return!0},
$ia1:1}
A.ce.prototype={
c3(){var s=this,r=s.$map
if(r==null){r=new A.f2(s.$ti.i("f2<1,2>"))
A.Cy(s.a,r)
s.$map=r}return r},
R(a){return this.c3().R(a)},
h(a,b){return this.c3().h(0,b)},
a8(a,b){this.$ti.i("~(1,2)").a(b)
this.c3().a8(0,b)},
ga2(){var s=this.c3()
return new A.b1(s,A.r(s).i("b1<1>"))},
gk(a){return this.c3().a}}
A.eS.prototype={
q(a,b){A.r(this).c.a(b)
A.DK()}}
A.eT.prototype={
gk(a){return this.b},
gH(a){return this.b===0},
gV(a){return this.b!==0},
gB(a){var s,r=this,q=r.$keys
if(q==null){q=Object.keys(r.a)
r.$keys=q}s=q
return new A.dB(s,s.length,r.$ti.i("dB<1>"))},
t(a,b){if(typeof b!="string")return!1
if("__proto__"===b)return!1
return this.a.hasOwnProperty(b)}}
A.hX.prototype={
P(a,b){if(b==null)return!1
return b instanceof A.ch&&this.a.P(0,b.a)&&A.Ao(this)===A.Ao(b)},
gK(a){return A.cm(this.a,A.Ao(this),B.m,B.m)},
m(a){var s=B.b.C([A.b7(this.$ti.c)],", ")
return this.a.m(0)+" with "+("<"+s+">")}}
A.ch.prototype={
$2(a,b){return this.a.$1$2(a,b,this.$ti.y[0])},
$S(){return A.HN(A.jJ(this.a),this.$ti)}}
A.mR.prototype={
$0(){return B.f.bL(1000*this.a.now())},
$S:16}
A.fn.prototype={}
A.n6.prototype={
aT(a){var s,r,q=this,p=new RegExp(q.a).exec(a)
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
A.fh.prototype={
m(a){return"Null check operator used on a null value"}}
A.i1.prototype={
m(a){var s,r=this,q="NoSuchMethodError: method not found: '",p=r.b
if(p==null)return"NoSuchMethodError: "+r.a
s=r.c
if(s==null)return q+p+"' ("+r.a+")"
return q+p+"' on '"+s+"' ("+r.a+")"}}
A.iO.prototype={
m(a){var s=this.a
return s.length===0?"Error":"Error: "+s}}
A.ii.prototype={
m(a){return"Throw of null ('"+(this.a===null?"null":"undefined")+"' from JavaScript)"},
$iaK:1}
A.eW.prototype={}
A.h5.prototype={
m(a){var s,r=this.b
if(r!=null)return r
r=this.a
s=r!==null&&typeof r==="object"?r.stack:null
return this.b=s==null?"":s},
$ibd:1}
A.b_.prototype={
m(a){var s=this.constructor,r=s==null?null:s.name
return"Closure '"+A.CP(r==null?"unknown":r)+"'"},
ga6(a){var s=A.jJ(this)
return A.b7(s==null?A.aI(this):s)},
$icd:1,
gkC(){return this},
$C:"$1",
$R:1,
$D:null}
A.hH.prototype={$C:"$0",$R:0}
A.hI.prototype={$C:"$2",$R:2}
A.iL.prototype={}
A.iG.prototype={
m(a){var s=this.$static_name
if(s==null)return"Closure of unknown static method"
return"Closure '"+A.CP(s)+"'"}}
A.dQ.prototype={
P(a,b){if(b==null)return!1
if(this===b)return!0
if(!(b instanceof A.dQ))return!1
return this.$_target===b.$_target&&this.a===b.a},
gK(a){return(A.eF(this.a)^A.e7(this.$_target))>>>0},
m(a){return"Closure '"+this.$_name+"' of "+("Instance of '"+A.ip(this.a)+"'")}}
A.iw.prototype={
m(a){return"RuntimeError: "+this.a}}
A.bb.prototype={
gk(a){return this.a},
gH(a){return this.a===0},
gV(a){return this.a!==0},
ga2(){return new A.b1(this,A.r(this).i("b1<1>"))},
gag(){return new A.aC(this,A.r(this).i("aC<1,2>"))},
R(a){var s,r
if(typeof a=="string"){s=this.b
if(s==null)return!1
return s[a]!=null}else if(typeof a=="number"&&(a&0x3fffffff)===a){r=this.c
if(r==null)return!1
return r[a]!=null}else return this.h0(a)},
h0(a){var s=this.d
if(s==null)return!1
return this.bu(this.fa(s,a),a)>=0},
v(a,b){A.r(this).i("w<1,2>").a(b).a8(0,new A.mv(this))},
h(a,b){var s,r,q,p,o=null
if(typeof b=="string"){s=this.b
if(s==null)return o
r=s[b]
q=r==null?o:r.b
return q}else if(typeof b=="number"&&(b&0x3fffffff)===b){p=this.c
if(p==null)return o
r=p[b]
q=r==null?o:r.b
return q}else return this.h1(b)},
h1(a){var s,r,q=this.d
if(q==null)return null
s=this.fa(q,a)
r=this.bu(s,a)
if(r<0)return null
return s[r].b},
j(a,b,c){var s,r,q=this,p=A.r(q)
p.c.a(b)
p.y[1].a(c)
if(typeof b=="string"){s=q.b
q.eQ(s==null?q.b=q.dX():s,b,c)}else if(typeof b=="number"&&(b&0x3fffffff)===b){r=q.c
q.eQ(r==null?q.c=q.dX():r,b,c)}else q.h3(b,c)},
h3(a,b){var s,r,q,p,o=this,n=A.r(o)
n.c.a(a)
n.y[1].a(b)
s=o.d
if(s==null)s=o.d=o.dX()
r=o.bN(a)
q=s[r]
if(q==null)s[r]=[o.dY(a,b)]
else{p=o.bu(q,a)
if(p>=0)q[p].b=b
else q.push(o.dY(a,b))}},
ha(a,b){var s,r,q=this,p=A.r(q)
p.c.a(a)
p.i("2()").a(b)
if(q.R(a)){s=q.h(0,a)
return s==null?p.y[1].a(s):s}r=b.$0()
q.j(0,a,r)
return r},
O(a,b){var s=this
if(typeof b=="string")return s.fo(s.b,b)
else if(typeof b=="number"&&(b&0x3fffffff)===b)return s.fo(s.c,b)
else return s.h2(b)},
h2(a){var s,r,q,p,o=this,n=o.d
if(n==null)return null
s=o.bN(a)
r=n[s]
q=o.bu(r,a)
if(q<0)return null
p=r.splice(q,1)[0]
o.fH(p)
if(r.length===0)delete n[s]
return p.b},
ac(a){var s=this
if(s.a>0){s.b=s.c=s.d=s.e=s.f=null
s.a=0
s.dW()}},
a8(a,b){var s,r,q=this
A.r(q).i("~(1,2)").a(b)
s=q.e
r=q.r
while(s!=null){b.$2(s.a,s.b)
if(r!==q.r)throw A.f(A.ar(q))
s=s.c}},
eQ(a,b,c){var s,r=A.r(this)
r.c.a(b)
r.y[1].a(c)
s=a[b]
if(s==null)a[b]=this.dY(b,c)
else s.b=c},
fo(a,b){var s
if(a==null)return null
s=a[b]
if(s==null)return null
this.fH(s)
delete a[b]
return s.b},
dW(){this.r=this.r+1&1073741823},
dY(a,b){var s=this,r=A.r(s),q=new A.mA(r.c.a(a),r.y[1].a(b))
if(s.e==null)s.e=s.f=q
else{r=s.f
r.toString
q.d=r
s.f=r.c=q}++s.a
s.dW()
return q},
fH(a){var s=this,r=a.d,q=a.c
if(r==null)s.e=q
else r.c=q
if(q==null)s.f=r
else q.d=r;--s.a
s.dW()},
bN(a){return J.aU(a)&1073741823},
fa(a,b){return a[this.bN(b)]},
bu(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r].a,b))return r
return-1},
m(a){return A.mD(this)},
dX(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
$ii6:1}
A.mv.prototype={
$2(a,b){var s=this.a,r=A.r(s)
s.j(0,r.c.a(a),r.y[1].a(b))},
$S(){return A.r(this.a).i("~(1,2)")}}
A.mA.prototype={}
A.b1.prototype={
gk(a){return this.a.a},
gH(a){return this.a.a===0},
gB(a){var s=this.a
return new A.f7(s,s.r,s.e,this.$ti.i("f7<1>"))},
t(a,b){return this.a.R(b)}}
A.f7.prototype={
gp(){return this.d},
l(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.f(A.ar(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=s.a
r.c=s.c
return!0}},
$ia1:1}
A.df.prototype={
gk(a){return this.a.a},
gH(a){return this.a.a===0},
gB(a){var s=this.a
return new A.bJ(s,s.r,s.e,this.$ti.i("bJ<1>"))}}
A.bJ.prototype={
gp(){return this.d},
l(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.f(A.ar(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=s.b
r.c=s.c
return!0}},
$ia1:1}
A.aC.prototype={
gk(a){return this.a.a},
gH(a){return this.a.a===0},
gB(a){var s=this.a
return new A.f6(s,s.r,s.e,this.$ti.i("f6<1,2>"))}}
A.f6.prototype={
gp(){var s=this.d
s.toString
return s},
l(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.f(A.ar(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=new A.R(s.a,s.b,r.$ti.i("R<1,2>"))
r.c=s.c
return!0}},
$ia1:1}
A.f3.prototype={
bN(a){return A.eF(a)&1073741823},
bu(a,b){var s,r,q
if(a==null)return-1
s=a.length
for(r=0;r<s;++r){q=a[r].a
if(q==null?b==null:q===b)return r}return-1}}
A.f2.prototype={
bN(a){return A.Hm(a)&1073741823},
bu(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r].a,b))return r
return-1}}
A.z8.prototype={
$1(a){return this.a(a)},
$S:34}
A.z9.prototype={
$2(a,b){return this.a(a,b)},
$S:72}
A.za.prototype={
$1(a){return this.a(A.l(a))},
$S:103}
A.aO.prototype={
ga6(a){return A.b7(this.fb())},
fb(){return A.Hx(this.$r,this.cO())},
m(a){return this.fG(!1)},
fG(a){var s,r,q,p,o,n=this.ir(),m=this.cO(),l=(a?"Record ":"")+"("
for(s=n.length,r="",q=0;q<s;++q,r=", "){l+=r
p=n[q]
if(typeof p=="string")l=l+p+": "
if(!(q<m.length))return A.e(m,q)
o=m[q]
l=a?l+A.Be(o):l+A.b(o)}l+=")"
return l.charCodeAt(0)==0?l:l},
ir(){var s,r=this.$s
while($.x0.length<=r)B.b.q($.x0,null)
s=$.x0[r]
if(s==null){s=this.ie()
B.b.j($.x0,r,s)}return s},
ie(){var s,r,q,p=this.$r,o=p.indexOf("("),n=p.substring(1,o),m=p.substring(o),l=m==="()"?0:m.replace(/[^,]/g,"").length+1,k=A.c(new Array(l),t.hf)
for(s=0;s<l;++s)k[s]=s
if(n!==""){r=n.split(",")
s=r.length
for(q=l;s>0;){--q;--s
B.b.j(k,q,r[s])}}return A.B6(k,t.K)}}
A.er.prototype={
cO(){return[this.a,this.b]},
P(a,b){if(b==null)return!1
return b instanceof A.er&&this.$s===b.$s&&J.j(this.a,b.a)&&J.j(this.b,b.b)},
gK(a){return A.cm(this.$s,this.a,this.b,B.m)}}
A.cW.prototype={
cO(){return[this.a,this.b,this.c]},
P(a,b){var s=this
if(b==null)return!1
return b instanceof A.cW&&s.$s===b.$s&&J.j(s.a,b.a)&&J.j(s.b,b.b)&&J.j(s.c,b.c)},
gK(a){var s=this
return A.cm(s.$s,s.a,s.b,s.c)}}
A.c6.prototype={
cO(){return this.a},
P(a,b){if(b==null)return!1
return b instanceof A.c6&&this.$s===b.$s&&A.FE(this.a,b.a)},
gK(a){return A.cm(this.$s,A.Ba(this.a),B.m,B.m)}}
A.bY.prototype={
m(a){return"RegExp/"+this.a+"/"+this.b.flags},
gfg(){var s=this,r=s.c
if(r!=null)return r
r=s.b
return s.c=A.zN(s.a,r.multiline,!r.ignoreCase,r.unicode,r.dotAll,"g")},
giB(){var s=this,r=s.d
if(r!=null)return r
r=s.b
return s.d=A.zN(s.a,r.multiline,!r.ignoreCase,r.unicode,r.dotAll,"y")},
ig(){var s,r=this.a
if(!B.a.t(r,"("))return!1
s=this.b.unicode?"u":""
return new RegExp("(?:)|"+r,s).exec("").length>1},
X(a){var s=this.b.exec(a)
if(s==null)return null
return new A.eq(s)},
cZ(a,b,c){var s=b.length
if(c>s)throw A.f(A.ao(c,0,s,null,null))
return new A.iV(this,b,c)},
bb(a,b){return this.cZ(0,b,0)},
dT(a,b){var s,r=this.gfg()
if(r==null)r=A.b3(r)
r.lastIndex=b
s=r.exec(a)
if(s==null)return null
return new A.eq(s)},
iq(a,b){var s,r=this.giB()
if(r==null)r=A.b3(r)
r.lastIndex=b
s=r.exec(a)
if(s==null)return null
return new A.eq(s)},
bx(a,b,c){if(c<0||c>b.length)throw A.f(A.ao(c,0,b.length,null,null))
return this.iq(b,c)},
$ie6:1,
$iEh:1}
A.eq.prototype={
gI(){return this.b.index},
gG(){var s=this.b
return s.index+s[0].length},
h(a,b){var s
A.I(b)
s=this.b
if(!(b<s.length))return A.e(s,b)
return s[b]},
$ic0:1,
$ifk:1}
A.iV.prototype={
gB(a){return new A.eh(this.a,this.b,this.c)}}
A.eh.prototype={
gp(){var s=this.d
return s==null?t.lu.a(s):s},
l(){var s,r,q,p,o,n,m=this,l=m.b
if(l==null)return!1
s=m.c
r=l.length
if(s<=r){q=m.a
p=q.dT(l,s)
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
$ia1:1}
A.ed.prototype={
gG(){return this.a+this.c.length},
h(a,b){A.I(b)
if(b!==0)throw A.f(A.mT(b,null))
return this.c},
$ic0:1,
gI(){return this.a}}
A.jx.prototype={
gB(a){return new A.jy(this.a,this.b,this.c)},
gA(a){var s=this.b,r=this.a.indexOf(s,this.c)
if(r>=0)return new A.ed(r,s)
throw A.f(A.ag())}}
A.jy.prototype={
l(){var s,r,q=this,p=q.c,o=q.b,n=o.length,m=q.a,l=m.length
if(p+n>l){q.d=null
return!1}s=m.indexOf(o,p)
if(s<0){q.c=l+1
q.d=null
return!1}r=s+n
q.d=new A.ed(s,o)
q.c=r===q.c?r+1:r
return!0},
gp(){var s=this.d
s.toString
return s},
$ia1:1}
A.o7.prototype={
ao(){var s=this.b
if(s===this)throw A.f(new A.cM("Local '' has not been initialized."))
return s},
sej(a){if(this.b!==this)throw A.f(new A.cM("Local '' has already been initialized."))
this.b=a}}
A.cP.prototype={
ga6(a){return B.cP},
fO(a,b,c){var s=new Uint8Array(a,b)
return s},
$iac:1,
$icP:1,
$ieM:1}
A.cO.prototype={$icO:1}
A.fd.prototype={
gji(a){if(((a.$flags|0)&2)!==0)return new A.jD(a.buffer)
else return a.buffer},
iw(a,b,c,d){var s=A.ao(b,0,c,d,null)
throw A.f(s)},
eU(a,b,c,d){if(b>>>0!==b||b>c)this.iw(a,b,c,d)},
$ias:1}
A.jD.prototype={
fO(a,b,c){var s=A.zR(this.a,b,c)
s.$flags=3
return s},
$ieM:1}
A.i8.prototype={
ga6(a){return B.cQ},
$iac:1,
$ilC:1}
A.aR.prototype={
gk(a){return a.length},
iO(a,b,c,d,e){var s,r,q=a.length
this.eU(a,b,q,"start")
this.eU(a,c,q,"end")
if(b>c)throw A.f(A.ao(b,0,c,null,null))
s=c-b
if(e<0)throw A.f(A.ae(e,null))
r=d.length
if(r-e<s)throw A.f(A.bn("Not enough elements"))
if(e!==0||r!==s)d=d.subarray(e,e+s)
a.set(d,b)},
$iaQ:1,
$ibi:1}
A.fc.prototype={
h(a,b){A.I(b)
A.cG(b,a,a.length)
return a[b]},
j(a,b,c){A.aT(c)
a.$flags&2&&A.ay(a)
A.cG(b,a,a.length)
a[b]=c},
$iM:1,
$io:1,
$iy:1}
A.bl.prototype={
j(a,b,c){A.I(c)
a.$flags&2&&A.ay(a)
A.cG(b,a,a.length)
a[b]=c},
bn(a,b,c,d,e){t.fm.a(d)
a.$flags&2&&A.ay(a,5)
if(t.aj.b(d)){this.iO(a,b,c,d,e)
return}this.hN(a,b,c,d,e)},
cE(a,b,c,d){return this.bn(a,b,c,d,0)},
$iM:1,
$io:1,
$iy:1}
A.i9.prototype={
ga6(a){return B.cR},
$iac:1,
$ilY:1}
A.ia.prototype={
ga6(a){return B.cS},
$iac:1,
$ilZ:1}
A.ib.prototype={
ga6(a){return B.cT},
h(a,b){A.I(b)
A.cG(b,a,a.length)
return a[b]},
$iac:1,
$imp:1}
A.ic.prototype={
ga6(a){return B.cU},
h(a,b){A.I(b)
A.cG(b,a,a.length)
return a[b]},
$iac:1,
$imq:1}
A.id.prototype={
ga6(a){return B.cV},
h(a,b){A.I(b)
A.cG(b,a,a.length)
return a[b]},
$iac:1,
$imr:1}
A.ie.prototype={
ga6(a){return B.cZ},
h(a,b){A.I(b)
A.cG(b,a,a.length)
return a[b]},
$iac:1,
$in8:1}
A.fe.prototype={
ga6(a){return B.d_},
h(a,b){A.I(b)
A.cG(b,a,a.length)
return a[b]},
b7(a,b,c){return new Uint32Array(a.subarray(b,A.C7(b,c,a.length)))},
$iac:1,
$in9:1}
A.ff.prototype={
ga6(a){return B.d0},
gk(a){return a.length},
h(a,b){A.I(b)
A.cG(b,a,a.length)
return a[b]},
$iac:1,
$ina:1}
A.cl.prototype={
ga6(a){return B.d1},
gk(a){return a.length},
h(a,b){A.I(b)
A.cG(b,a,a.length)
return a[b]},
b7(a,b,c){return new Uint8Array(a.subarray(b,A.C7(b,c,a.length)))},
$iac:1,
$icl:1,
$ief:1}
A.fW.prototype={}
A.fX.prototype={}
A.fY.prototype={}
A.fZ.prototype={}
A.bN.prototype={
i(a){return A.hf(v.typeUniverse,this,a)},
F(a){return A.BS(v.typeUniverse,this,a)}}
A.jl.prototype={}
A.ha.prototype={
m(a){return A.b5(this.a,null)},
$iBq:1}
A.je.prototype={
m(a){return this.a}}
A.ew.prototype={$icx:1}
A.nS.prototype={
$1(a){var s=this.a,r=s.a
s.a=null
r.$0()},
$S:57}
A.nR.prototype={
$1(a){var s,r
this.a.a=t.M.a(a)
s=this.b
r=this.c
s.firstChild?s.removeChild(r):s.appendChild(r)},
$S:160}
A.nT.prototype={
$0(){this.a.$0()},
$S:10}
A.nU.prototype={
$0(){this.a.$0()},
$S:10}
A.h9.prototype={
i_(a,b){if(self.setTimeout!=null)this.b=self.setTimeout(A.dI(new A.xt(this,b),0),a)
else throw A.f(A.ai("`setTimeout()` not found."))},
i0(a,b){if(self.setTimeout!=null)this.b=self.setInterval(A.dI(new A.xs(this,a,Date.now(),b),0),a)
else throw A.f(A.ai("Periodic timer."))},
bc(){if(self.setTimeout!=null){var s=this.b
if(s==null)return
if(this.a)self.clearTimeout(s)
else self.clearInterval(s)
this.b=null}else throw A.f(A.ai("Canceling a timer."))},
$ifv:1}
A.xt.prototype={
$0(){var s=this.a
s.b=null
s.c=1
this.b.$0()},
$S:0}
A.xs.prototype={
$0(){var s,r=this,q=r.a,p=q.c+1,o=r.b
if(o>0){s=Date.now()-r.c
if(s>(p+1)*o)p=B.e.hU(s,o)}q.c=p
r.d.$1(q)},
$S:10}
A.fA.prototype={
aM(a){var s,r=this,q=r.$ti
q.i("1/?").a(a)
if(a==null)a=q.c.a(a)
if(!r.b)r.a.cK(a)
else{s=r.a
if(q.i("af<1>").b(a))s.eS(a)
else s.f0(a)}},
ce(a,b){var s
if(b==null)b=A.lt(a)
s=this.a
if(this.b)s.c1(new A.aY(a,b))
else s.cL(new A.aY(a,b))},
bp(a){return this.ce(a,null)},
$ieR:1}
A.xL.prototype={
$1(a){return this.a.$2(0,a)},
$S:23}
A.xM.prototype={
$2(a,b){this.a.$2(1,new A.eW(a,t.l.a(b)))},
$S:93}
A.ys.prototype={
$2(a,b){this.a(A.I(a),b)},
$S:141}
A.dE.prototype={
gp(){var s=this.b
return s==null?this.$ti.c.a(s):s},
iK(a,b){var s,r,q
a=A.I(a)
b=b
s=this.a
for(;;)try{r=s(this,a,b)
return r}catch(q){b=q
a=1}},
l(){var s,r,q,p,o=this,n=null,m=0
for(;;){s=o.d
if(s!=null)try{if(s.l()){o.b=s.gp()
return!0}else o.d=null}catch(r){n=r
m=1
o.d=null}q=o.iK(m,n)
if(1===q)return!0
if(0===q){o.b=null
p=o.e
if(p==null||p.length===0){o.a=A.BM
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
o.a=A.BM
throw n
return!1}if(0>=p.length)return A.e(p,-1)
o.a=p.pop()
m=1
continue}throw A.f(A.bn("sync*"))}return!1},
fN(a){var s,r,q=this
if(a instanceof A.c9){s=a.a()
r=q.e
if(r==null)r=q.e=[]
B.b.q(r,q.a)
q.a=s
return 2}else{q.d=J.a3(a)
return 2}},
$ia1:1}
A.c9.prototype={
gB(a){return new A.dE(this.a(),this.$ti.i("dE<1>"))}}
A.aY.prototype={
m(a){return A.b(this.a)},
$iaj:1,
gbW(){return this.b}}
A.m_.prototype={
$0(){var s,r,q,p,o,n,m=null
try{m=this.a.$0()}catch(q){s=A.ad(q)
r=A.aX(q)
p=s
o=r
n=A.Cb(p,o)
p=new A.aY(p,o)
this.b.c1(p)
return}this.b.f_(m)},
$S:0}
A.ei.prototype={
ce(a,b){var s
A.b3(a)
t.fw.a(b)
s=this.a
if((s.a&30)!==0)throw A.f(A.bn("Future already completed"))
s.cL(A.Gu(a,b))},
bp(a){return this.ce(a,null)},
$ieR:1}
A.aD.prototype={
aM(a){var s,r=this.$ti
r.i("1/?").a(a)
s=this.a
if((s.a&30)!==0)throw A.f(A.bn("Future already completed"))
s.cK(r.i("1/").a(a))},
jq(){return this.aM(null)}}
A.bT.prototype={
jU(a){var s
if((this.c&15)!==6)return!0
s=this.b.b
return s.c5(s,t.iW.a(this.d),a.a,t.y,t.K)},
jH(a){var s,r=this,q=r.e,p=null,o=t.z,n=t.K,m=a.a,l=r.b.b
if(t.ng.b(q))p=l.fq(l,q,m,a.b,o,n,t.l)
else p=l.c5(l,t.mq.a(q),m,o,n)
try{o=r.$ti.i("2/").a(p)
return o}catch(s){if(t.do.b(A.ad(s))){if((r.c&1)!==0)throw A.f(A.ae("The error handler of Future.then must return a value of the returned future's type","onError"))
throw A.f(A.ae("The error handler of Future.catchError must return a value of the future's type","onError"))}else throw s}}}
A.W.prototype={
dr(a,b,c){var s,r,q,p=this.$ti
p.F(c).i("1/(2)").a(a)
s=$.V
if(s===B.o){if(b!=null&&!t.ng.b(b)&&!t.mq.b(b))throw A.f(A.hx(b,"onError",u.c))}else{r=p.c
a=s.bC(s,c.i("@<0/>").F(r).i("1(2)").a(a),c.i("0/"),r)
if(b!=null)b=A.Ch(b,s)}q=new A.W(s,c.i("W<0>"))
r=b==null?1:3
this.bZ(new A.bT(q,r,a,b,p.i("@<1>").F(c).i("bT<1,2>")))
return q},
bR(a,b){return this.dr(a,null,b)},
fD(a,b,c){var s,r=this.$ti
r.F(c).i("1/(2)").a(a)
s=new A.W($.V,c.i("W<0>"))
this.bZ(new A.bT(s,19,a,b,r.i("@<1>").F(c).i("bT<1,2>")))
return s},
d0(a){var s=this.$ti,r=$.V,q=new A.W(r,s)
if(r!==B.o)a=A.Ch(a,r)
this.bZ(new A.bT(q,2,null,a,s.i("bT<1,1>")))
return q},
cB(a){var s,r,q
t.mY.a(a)
s=this.$ti
r=$.V
q=new A.W(r,s)
if(r!==B.o)a=r.bB(r,a,t.z)
this.bZ(new A.bT(q,8,a,null,s.i("bT<1,1>")))
return q},
iM(a){this.a=this.a&1|16
this.c=a},
cN(a){this.a=a.a&30|this.a&1
this.c=a.c},
bZ(a){var s,r=this,q=r.a
if(q<=3){a.a=t.F.a(r.c)
r.c=a}else{if((q&4)!==0){s=t.j_.a(r.c)
if((s.a&24)===0){s.bZ(a)
return}r.cN(s)}q=r.b
q.c6(q,new A.vq(r,a))}},
fn(a){var s,r,q,p,o,n,m=this,l={}
l.a=a
if(a==null)return
s=m.a
if(s<=3){r=t.F.a(m.c)
m.c=a
if(r!=null){q=a.a
for(p=a;q!=null;p=q,q=o)o=q.a
p.a=r}}else{if((s&4)!==0){n=t.j_.a(m.c)
if((n.a&24)===0){n.fn(a)
return}m.cN(n)}l.a=m.cR(a)
s=m.b
s.c6(s,new A.vv(l,m))}},
c4(){var s=t.F.a(this.c)
this.c=null
return this.cR(s)},
cR(a){var s,r,q
for(s=a,r=null;s!=null;r=s,s=q){q=s.a
s.a=r}return r},
f_(a){var s,r=this,q=r.$ti
q.i("1/").a(a)
if(q.i("af<1>").b(a))A.vt(a,r,!0)
else{s=r.c4()
q.c.a(a)
r.a=8
r.c=a
A.dy(r,s)}},
f0(a){var s,r=this
r.$ti.c.a(a)
s=r.c4()
r.a=8
r.c=a
A.dy(r,s)},
ic(a){var s=this.c4()
this.cN(a)
A.dy(this,s)},
c1(a){var s=this.c4()
this.iM(a)
A.dy(this,s)},
ib(a,b){A.b3(a)
t.l.a(b)
this.c1(new A.aY(a,b))},
cK(a){var s=this.$ti
s.i("1/").a(a)
if(s.i("af<1>").b(a)){this.eS(a)
return}this.i5(a)},
i5(a){var s,r=this
r.$ti.c.a(a)
r.a^=2
s=r.b
s.c6(s,new A.vs(r,a))},
eS(a){A.vt(this.$ti.i("af<1>").a(a),this,!1)
return},
cL(a){var s
this.a^=2
s=this.b
s.c6(s,new A.vr(this,a))},
$iaf:1}
A.vq.prototype={
$0(){A.dy(this.a,this.b)},
$S:0}
A.vv.prototype={
$0(){A.dy(this.b,this.a.a)},
$S:0}
A.vu.prototype={
$0(){A.vt(this.a.a,this.b,!0)},
$S:0}
A.vs.prototype={
$0(){this.a.f0(this.b)},
$S:0}
A.vr.prototype={
$0(){this.a.c1(this.b)},
$S:0}
A.vy.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=null
try{q=k.a.a
p=q.b.b
j=p.cS(p,t.mY.a(q.d),t.z)}catch(o){s=A.ad(o)
r=A.aX(o)
if(k.c&&t.u.a(k.b.a.c).a===s){q=k.a
q.c=t.u.a(k.b.a.c)}else{q=s
p=r
if(p==null)p=A.lt(q)
n=k.a
n.c=new A.aY(q,p)
q=n}q.b=!0
return}if(j instanceof A.W&&(j.a&24)!==0){if((j.a&16)!==0){q=k.a
q.c=t.u.a(j.c)
q.b=!0}return}if(j instanceof A.W){m=k.b.a
l=new A.W(m.b,m.$ti)
j.dr(new A.vz(l,m),new A.vA(l),t.H)
q=k.a
q.c=l
q.b=!1}},
$S:0}
A.vz.prototype={
$1(a){this.a.ic(this.b)},
$S:57}
A.vA.prototype={
$2(a,b){A.b3(a)
t.l.a(b)
this.a.c1(new A.aY(a,b))},
$S:67}
A.vx.prototype={
$0(){var s,r,q,p,o,n,m,l,k
try{q=this.a
p=q.a
o=p.$ti
n=o.c
m=n.a(this.b)
l=p.b.b
q.c=l.c5(l,o.i("2/(1)").a(p.d),m,o.i("2/"),n)}catch(k){s=A.ad(k)
r=A.aX(k)
q=s
p=r
if(p==null)p=A.lt(q)
o=this.a
o.c=new A.aY(q,p)
o.b=!0}},
$S:0}
A.vw.prototype={
$0(){var s,r,q,p,o,n,m,l=this
try{s=t.u.a(l.a.a.c)
p=l.b
if(p.a.jU(s)&&p.a.e!=null){p.c=p.a.jH(s)
p.b=!1}}catch(o){r=A.ad(o)
q=A.aX(o)
p=t.u.a(l.a.a.c)
if(p.a===r){n=l.b
n.c=p
p=n}else{p=r
n=q
if(n==null)n=A.lt(p)
m=l.b
m.c=new A.aY(p,n)
p=m}p.b=!0}},
$S:0}
A.iX.prototype={}
A.aN.prototype={
gk(a){var s={},r=new A.W($.V,t.hy)
s.a=0
this.bv(new A.n0(s,this),!0,new A.n1(s,r),r.gia())
return r}}
A.n0.prototype={
$1(a){A.r(this.b).i("aN.T").a(a);++this.a.a},
$S(){return A.r(this.b).i("~(aN.T)")}}
A.n1.prototype={
$0(){this.b.f_(this.a.a)},
$S:0}
A.dn.prototype={
bv(a,b,c,d){return this.a.bv(A.r(this).i("~(dn.T)?").a(a),b,t.Z.a(c),d)}}
A.ev.prototype={
giG(){var s,r=this
if((r.b&8)===0)return A.r(r).i("bV<1>?").a(r.a)
s=A.r(r)
return s.i("bV<1>?").a(s.i("h6<1>").a(r.a).ge3())},
f7(){var s,r,q=this
if((q.b&8)===0){s=q.a
if(s==null)s=q.a=new A.bV(A.r(q).i("bV<1>"))
return A.r(q).i("bV<1>").a(s)}r=A.r(q)
s=r.i("h6<1>").a(q.a).ge3()
return r.i("bV<1>").a(s)},
gca(){var s=this.a
if((this.b&8)!==0)s=t.d1.a(s).ge3()
return A.r(this).i("ek<1>").a(s)},
cM(){if((this.b&4)!==0)return new A.cu("Cannot add event after closing")
return new A.cu("Cannot add event while adding a stream")},
f6(){var s=this.c
if(s==null)s=this.c=(this.b&2)!==0?$.zx():new A.W($.V,t.cU)
return s},
d1(){var s=this,r=s.b
if((r&4)!==0)return s.f6()
if(r>=4)throw A.f(s.cM())
s.eV()
return s.f6()},
eV(){var s=this.b|=4
if((s&1)!==0)this.gca().cJ(B.a4)
else if((s&3)===0)this.f7().q(0,B.a4)},
fz(a,b,c,d){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=A.r(h)
g.i("~(1)?").a(a)
t.Z.a(c)
if((h.b&3)!==0)throw A.f(A.bn("Stream has already been listened to."))
s=g.c
r=$.V
q=d?1:0
p=b!=null?32:0
o=t.H
s=r.bC(r,t.bm.F(s).i("1(2)").a(a),o,s)
n=A.EG(r,b)
m=c==null?A.Hb():c
l=t.M
k=new A.ek(h,s,n,r.bB(r,l.a(m),o),r,q|p,g.i("ek<1>"))
j=h.giG()
if(((h.b|=1)&8)!==0){i=g.i("h6<1>").a(h.a)
i.se3(k)
i.kp()}else h.a=k
k.iN(j)
g=l.a(new A.x3(h))
s=k.e
k.e=s|64
g.$0()
k.e&=4294967231
k.dJ((s&4)!==0)
return k},
iI(a){var s,r,q,p,o,n,m,l,k=this,j=A.r(k)
j.i("cR<1>").a(a)
s=null
if((k.b&8)!==0)s=j.i("h6<1>").a(k.a).bc()
k.a=null
k.b=k.b&4294967286|2
r=k.r
if(r!=null)if(s==null)try{q=r.$0()
if(q instanceof A.W)s=q}catch(n){p=A.ad(n)
o=A.aX(n)
m=new A.W($.V,t.cU)
j=A.b3(p)
l=t.l.a(o)
m.cL(new A.aY(j,l))
s=m}else s=s.cB(r)
j=new A.x2(k)
if(s!=null)s=s.cB(j)
else j.$0()
return s},
sk6(a){this.d=t.Z.a(a)},
sk8(a){this.f=t.Z.a(a)},
sjZ(a){this.r=t.Z.a(a)},
$iA5:1,
$icV:1}
A.x3.prototype={
$0(){A.Ai(this.a.d)},
$S:0}
A.x2.prototype={
$0(){var s=this.a.c
if(s!=null&&(s.a&30)===0)s.cK(null)},
$S:0}
A.fB.prototype={}
A.cT.prototype={}
A.ej.prototype={
gK(a){return(A.e7(this.a)^892482866)>>>0},
P(a,b){if(b==null)return!1
if(this===b)return!0
return b instanceof A.ej&&b.a===this.a}}
A.ek.prototype={
fi(){return this.w.iI(this)},
fj(){var s=this.w,r=A.r(s)
r.i("cR<1>").a(this)
if((s.b&8)!==0)r.i("h6<1>").a(s.a).kJ()
A.Ai(s.e)},
fk(){var s=this.w,r=A.r(s)
r.i("cR<1>").a(this)
if((s.b&8)!==0)r.i("h6<1>").a(s.a).kp()
A.Ai(s.f)}}
A.fC.prototype={
iN(a){var s=this
A.r(s).i("bV<1>?").a(a)
if(a==null)return
s.r=a
if(a.c!=null){s.e|=128
a.dz(s)}},
eR(){var s,r=this,q=r.e|=8
if((q&128)!==0){s=r.r
if(s.a===1)s.a=3}if((q&64)===0)r.r=null
r.f=r.fi()},
i4(a){var s,r=this,q=A.r(r)
q.c.a(a)
s=r.e
if((s&8)!==0)return
if(s<64)r.ft(a)
else r.cJ(new A.dv(a,q.i("dv<1>")))},
i2(a,b){var s=this.e
if((s&8)!==0)return
if(s<64)this.fv(a,b)
else this.cJ(new A.j7(a,b))},
i9(){var s=this,r=s.e
if((r&8)!==0)return
r|=2
s.e=r
if(r<64)s.fu()
else s.cJ(B.a4)},
fj(){},
fk(){},
fi(){return null},
cJ(a){var s,r=this,q=r.r
if(q==null)q=r.r=new A.bV(A.r(r).i("bV<1>"))
q.q(0,a)
s=r.e
if((s&128)===0){s|=128
r.e=s
if(s<256)q.dz(r)}},
ft(a){var s,r=this,q=A.r(r).c
q.a(a)
s=r.e
r.e=s|64
r.d.eD(r.a,a,q)
r.e&=4294967231
r.dJ((s&4)!==0)},
fv(a,b){var s,r=this,q=r.e,p=new A.o5(r,a,b)
if((q&1)!==0){r.e=q|16
r.eR()
s=r.f
if(s!=null&&s!==$.zx())s.cB(p)
else p.$0()}else{p.$0()
r.dJ((q&4)!==0)}},
fu(){var s,r=this,q=new A.o4(r)
r.eR()
r.e|=16
s=r.f
if(s!=null&&s!==$.zx())s.cB(q)
else q.$0()},
dJ(a){var s,r,q=this,p=q.e
if((p&128)!==0&&q.r.c==null){p=q.e=p&4294967167
s=!1
if((p&4)!==0)if(p<256){s=q.r
s=s==null?null:s.c==null
s=s!==!1}if(s){p&=4294967291
q.e=p}}for(;;a=r){if((p&8)!==0){q.r=null
return}r=(p&4)!==0
if(a===r)break
q.e=p^64
if(r)q.fj()
else q.fk()
p=q.e&=4294967231}if((p&128)!==0&&p<256)q.r.dz(q)},
$icR:1,
$icV:1}
A.o5.prototype={
$0(){var s,r,q,p=this.a,o=p.e
if((o&8)!==0&&(o&16)===0)return
p.e=o|64
s=p.b
o=this.b
r=t.K
q=p.d
if(t.b9.b(s))q.kr(s,o,this.c,r,t.l)
else q.eD(t.i6.a(s),o,r)
p.e&=4294967231},
$S:0}
A.o4.prototype={
$0(){var s=this.a,r=s.e
if((r&16)===0)return
s.e=r|74
s.d.eC(s.c)
s.e&=4294967231},
$S:0}
A.h7.prototype={
bv(a,b,c,d){var s=this.$ti
s.i("~(1)?").a(a)
t.Z.a(c)
return this.a.fz(s.i("~(1)?").a(a),d,c,b===!0)}}
A.cE.prototype={
scs(a){this.a=t.lT.a(a)},
gcs(){return this.a}}
A.dv.prototype={
ex(a){this.$ti.i("cV<1>").a(a).ft(this.b)}}
A.j7.prototype={
ex(a){a.fv(this.b,this.c)}}
A.j6.prototype={
ex(a){a.fu()},
gcs(){return null},
scs(a){throw A.f(A.bn("No events after a done."))},
$icE:1}
A.bV.prototype={
dz(a){var s,r=this
r.$ti.i("cV<1>").a(a)
s=r.a
if(s===1)return
if(s>=1){r.a=1
return}A.zs(new A.wM(r,a))
r.a=1},
q(a,b){var s=this,r=s.c
if(r==null)s.b=s.c=b
else{r.scs(b)
s.c=b}}}
A.wM.prototype={
$0(){var s,r,q,p=this.a,o=p.a
p.a=0
if(o===3)return
s=p.$ti.i("cV<1>").a(this.b)
r=p.b
q=r.gcs()
p.b=q
if(q==null)p.c=null
r.ex(s)},
$S:0}
A.el.prototype={
iF(){var s,r=this,q=r.a-1
if(q===0){r.a=-1
s=r.c
if(s!=null){r.c=null
r.b.eC(s)}}else r.a=q},
$icR:1}
A.jw.prototype={}
A.fI.prototype={
bv(a,b,c,d){var s,r=this.$ti
r.i("~(1)?").a(a)
t.Z.a(c)
s=$.V
r=new A.el(s,r.i("el<1>"))
A.zs(r.giE())
if(c!=null)r.c=s.bB(s,t.M.a(c),t.H)
return r}}
A.fU.prototype={
bv(a,b,c,d){var s,r=null,q=this.$ti
q.i("~(1)?").a(a)
t.Z.a(c)
s=new A.fV(r,r,r,r,q.i("fV<1>"))
s.sk6(new A.wL(this,s))
return s.fz(a,d,c,b===!0)}}
A.wL.prototype={
$0(){this.a.b.$1(this.b)},
$S:0}
A.fV.prototype={
jo(){var s=this,r=s.b
if((r&4)!==0)return
if(r>=4)throw A.f(s.cM())
r|=4
s.b=r
if((r&1)!==0)s.gca().i9()},
$imJ:1}
A.nL.prototype={
eC(a){var s,r,q,p,o=this
t.M.a(a)
try{q=o.cS(o,a,t.H)
return q}catch(p){s=A.ad(p)
r=A.aX(p)
o.bo(o,s,r)}},
eD(a,b,c){var s,r,q,p,o=this
c.i("~(0)").a(a)
c.a(b)
try{q=o.c5(o,a,b,t.H,c)
return q}catch(p){s=A.ad(p)
r=A.aX(p)
o.bo(o,s,r)}},
kr(a,b,c,d,e){var s,r,q,p,o=this
d.i("@<0>").F(e).i("~(1,2)").a(a)
d.a(b)
e.a(c)
try{q=o.fq(o,a,b,c,t.H,d,e)
return q}catch(p){s=A.ad(p)
r=A.aX(p)
o.bo(o,s,r)}},
fQ(a,b){return new A.nN(this,this.bB(this,b.i("0()").a(a),b),b)},
jg(a,b,c){return new A.nP(this,this.bC(this,b.i("@<0>").F(c).i("1(2)").a(a),b,c),c,b)},
jf(a){return new A.nM(this,this.bB(this,t.M.a(a),t.H))},
fR(a,b){return new A.nO(this,this.bC(this,b.i("~(0)").a(a),t.H,b),b)},
h(a,b){var s
while(!1){s=null.gkI(null).h(0,b)
return s}return null},
bo(a,b,c){var s,r,q,p,o,n,m,l
t.l.a(c)
s=null
if(s==null){A.GX(b,c)
return}r=s.geI()
q=r.gkD()
p=$.V
try{$.V=q
s.jG(r,r.gdZ(),a,b,c)
$.V=p}catch(m){o=A.ad(m)
n=A.aX(m)
$.V=p
l=b===o?c:n
q.bo(r,o,l)}},
cS(a,b,c){var s,r,q
c.i("0()").a(b)
r=$.V
if(r===a)return b.$0()
s=r
$.V=a
try{r=b.$0()
return r}finally{$.V=s}q=null.geI()
return null.kG(q,q.gdZ(),a,b)},
c5(a,b,c,d,e){var s,r,q
d.i("@<0>").F(e).i("1(2)").a(b)
e.a(c)
r=$.V
if(r===a)return b.$1(c)
s=r
$.V=a
try{r=b.$1(c)
return r}finally{$.V=s}q=null.geI()
return null.jG(q,q.gdZ(),a,b,c)},
fq(a,b,c,d,e,f,g){var s,r,q
e.i("@<0>").F(f).F(g).i("1(2,3)").a(b)
f.a(c)
g.a(d)
r=$.V
if(r===a)return b.$2(c,d)
s=r
$.V=a
try{r=b.$2(c,d)
return r}finally{$.V=s}q=null.geI()
return null.kH(q,q.gdZ(),a,b,c,d)},
bB(a,b,c){c.i("0()").a(b)
return b},
bC(a,b,c,d){c.i("@<0>").F(d).i("1(2)").a(b)
return b},
e_(a,b,c,d,e){c.i("@<0>").F(d).F(e).i("1(2,3)").a(b)
return b},
ip(a,b,c){return null},
c6(a,b){A.Ag(a,t.M.a(b))
return},
f3(a,b,c){t.M.a(c)
return A.Bp(b,B.o!==a?a.fQ(c,t.H):c)},
f2(a,b,c){var s
t.my.a(c)
if(B.o!==a)c=a.jg(c,t.H,t.hU)
s=B.e.ae(b.a,1000)
return A.FH(s<0?0:s,c)}}
A.nN.prototype={
$0(){var s=this.a
return s.cS(s,this.b,this.c)},
$S(){return this.c.i("0()")}}
A.nP.prototype={
$1(a){var s=this,r=s.c,q=s.a
return q.c5(q,s.b,r.a(a),s.d,r)},
$S(){return this.d.i("@<0>").F(this.c).i("1(2)")}}
A.nM.prototype={
$0(){return this.a.eC(this.b)},
$S:0}
A.nO.prototype={
$1(a){var s=this.c
return this.a.eD(this.b,s.a(a),s)},
$S(){return this.c.i("~(0)")}}
A.ym.prototype={
$0(){A.AW(this.a,this.b)},
$S:0}
A.dz.prototype={
gk(a){return this.a},
gH(a){return this.a===0},
gV(a){return this.a!==0},
ga2(){return new A.fN(this,A.r(this).i("fN<1>"))},
R(a){var s,r
if(typeof a=="string"&&a!=="__proto__"){s=this.b
return s==null?!1:s[a]!=null}else if(typeof a=="number"&&(a&1073741823)===a){r=this.c
return r==null?!1:r[a]!=null}else return this.ii(a)},
ii(a){var s=this.d
if(s==null)return!1
return this.aC(this.eY(s,a),a)>=0},
v(a,b){A.r(this).i("w<1,2>").a(b).a8(0,new A.wa(this))},
h(a,b){var s,r,q
if(typeof b=="string"&&b!=="__proto__"){s=this.b
r=s==null?null:A.A0(s,b)
return r}else if(typeof b=="number"&&(b&1073741823)===b){q=this.c
r=q==null?null:A.A0(q,b)
return r}else return this.iu(b)},
iu(a){var s,r,q=this.d
if(q==null)return null
s=this.eY(q,a)
r=this.aC(s,a)
return r<0?null:s[r+1]},
j(a,b,c){var s,r,q=this,p=A.r(q)
p.c.a(b)
p.y[1].a(c)
if(typeof b=="string"&&b!=="__proto__"){s=q.b
q.eW(s==null?q.b=A.A1():s,b,c)}else if(typeof b=="number"&&(b&1073741823)===b){r=q.c
q.eW(r==null?q.c=A.A1():r,b,c)}else q.iL(b,c)},
iL(a,b){var s,r,q,p,o=this,n=A.r(o)
n.c.a(a)
n.y[1].a(b)
s=o.d
if(s==null)s=o.d=A.A1()
r=o.aK(a)
q=s[r]
if(q==null){A.A2(s,r,[a,b]);++o.a
o.e=null}else{p=o.aC(q,a)
if(p>=0)q[p+1]=b
else{q.push(a,b);++o.a
o.e=null}}},
O(a,b){var s=this
if(typeof b=="string"&&b!=="__proto__")return s.c0(s.b,b)
else if(typeof b=="number"&&(b&1073741823)===b)return s.c0(s.c,b)
else return s.e0(b)},
e0(a){var s,r,q,p,o=this,n=o.d
if(n==null)return null
s=o.aK(a)
r=n[s]
q=o.aC(r,a)
if(q<0)return null;--o.a
o.e=null
p=r.splice(q,2)[1]
if(0===r.length)delete n[s]
return p},
a8(a,b){var s,r,q,p,o,n,m=this,l=A.r(m)
l.i("~(1,2)").a(b)
s=m.eX()
for(r=s.length,q=l.c,l=l.y[1],p=0;p<r;++p){o=s[p]
q.a(o)
n=m.h(0,o)
b.$2(o,n==null?l.a(n):n)
if(s!==m.e)throw A.f(A.ar(m))}},
eX(){var s,r,q,p,o,n,m,l,k,j,i=this,h=i.e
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
eW(a,b,c){var s=A.r(this)
s.c.a(b)
s.y[1].a(c)
if(a[b]==null){++this.a
this.e=null}A.A2(a,b,c)},
c0(a,b){var s
if(a!=null&&a[b]!=null){s=A.r(this).y[1].a(A.A0(a,b))
delete a[b];--this.a
this.e=null
return s}else return null},
aK(a){return J.aU(a)&1073741823},
eY(a,b){return a[this.aK(b)]},
aC(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;r+=2)if(J.j(a[r],b))return r
return-1}}
A.wa.prototype={
$2(a,b){var s=this.a,r=A.r(s)
s.j(0,r.c.a(a),r.y[1].a(b))},
$S(){return A.r(this.a).i("~(1,2)")}}
A.fP.prototype={
aK(a){return A.eF(a)&1073741823},
aC(a,b){var s,r,q
if(a==null)return-1
s=a.length
for(r=0;r<s;r+=2){q=a[r]
if(q==null?b==null:q===b)return r}return-1}}
A.fN.prototype={
gk(a){return this.a.a},
gH(a){return this.a.a===0},
gV(a){return this.a.a!==0},
gB(a){var s=this.a
return new A.fO(s,s.eX(),this.$ti.i("fO<1>"))},
t(a,b){return this.a.R(b)}}
A.fO.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s=this,r=s.b,q=s.c,p=s.a
if(r!==p.e)throw A.f(A.ar(p))
else if(q>=r.length){s.d=null
return!1}else{s.d=r[q]
s.c=q+1
return!0}},
$ia1:1}
A.fR.prototype={
h(a,b){if(!this.y.$1(b))return null
return this.hH(b)},
j(a,b,c){var s=this.$ti
this.hJ(s.c.a(b),s.y[1].a(c))},
R(a){if(!this.y.$1(a))return!1
return this.hG(a)},
O(a,b){if(!this.y.$1(b))return null
return this.hI(b)},
bN(a){return this.x.$1(this.$ti.c.a(a))&1073741823},
bu(a,b){var s,r,q,p
if(a==null)return-1
s=a.length
for(r=this.$ti.c,q=this.w,p=0;p<s;++p)if(q.$2(r.a(a[p].a),r.a(b)))return p
return-1}}
A.wp.prototype={
$1(a){return this.a.b(a)},
$S:25}
A.dA.prototype={
fh(){return new A.dA(A.r(this).i("dA<1>"))},
gB(a){return new A.cF(this,this.dM(),A.r(this).i("cF<1>"))},
gk(a){return this.a},
gH(a){return this.a===0},
gV(a){return this.a!==0},
t(a,b){var s,r
if(typeof b=="string"&&b!=="__proto__"){s=this.b
return s==null?!1:s[b]!=null}else{r=this.dN(b)
return r}},
dN(a){var s=this.d
if(s==null)return!1
return this.aC(s[this.aK(a)],a)>=0},
q(a,b){var s,r,q=this
A.r(q).c.a(b)
if(typeof b=="string"&&b!=="__proto__"){s=q.b
return q.c_(s==null?q.b=A.A3():s,b)}else if(typeof b=="number"&&(b&1073741823)===b){r=q.c
return q.c_(r==null?q.c=A.A3():r,b)}else return q.dF(b)},
dF(a){var s,r,q,p=this
A.r(p).c.a(a)
s=p.d
if(s==null)s=p.d=A.A3()
r=p.aK(a)
q=s[r]
if(q==null)s[r]=[a]
else{if(p.aC(q,a)>=0)return!1
q.push(a)}++p.a
p.e=null
return!0},
ac(a){var s=this
if(s.a>0){s.b=s.c=s.d=s.e=null
s.a=0}},
dM(){var s,r,q,p,o,n,m,l,k,j,i=this,h=i.e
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
c_(a,b){A.r(this).c.a(b)
if(a[b]!=null)return!1
a[b]=0;++this.a
this.e=null
return!0},
aK(a){return J.aU(a)&1073741823},
aC(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r],b))return r
return-1}}
A.cF.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s=this,r=s.b,q=s.c,p=s.a
if(r!==p.e)throw A.f(A.ar(p))
else if(q>=r.length){s.d=null
return!1}else{s.d=r[q]
s.c=q+1
return!0}},
$ia1:1}
A.bU.prototype={
fh(){return new A.bU(A.r(this).i("bU<1>"))},
gB(a){var s=this,r=new A.dC(s,s.r,A.r(s).i("dC<1>"))
r.c=s.e
return r},
gk(a){return this.a},
gH(a){return this.a===0},
gV(a){return this.a!==0},
t(a,b){var s,r
if(typeof b=="string"&&b!=="__proto__"){s=this.b
if(s==null)return!1
return t.nF.a(s[b])!=null}else if(typeof b=="number"&&(b&1073741823)===b){r=this.c
if(r==null)return!1
return t.nF.a(r[b])!=null}else return this.dN(b)},
dN(a){var s=this.d
if(s==null)return!1
return this.aC(s[this.aK(a)],a)>=0},
gA(a){var s=this.e
if(s==null)throw A.f(A.bn("No elements"))
return A.r(this).c.a(s.a)},
q(a,b){var s,r,q=this
A.r(q).c.a(b)
if(typeof b=="string"&&b!=="__proto__"){s=q.b
return q.c_(s==null?q.b=A.A4():s,b)}else if(typeof b=="number"&&(b&1073741823)===b){r=q.c
return q.c_(r==null?q.c=A.A4():r,b)}else return q.dF(b)},
dF(a){var s,r,q,p=this
A.r(p).c.a(a)
s=p.d
if(s==null)s=p.d=A.A4()
r=p.aK(a)
q=s[r]
if(q==null)s[r]=[p.dL(a)]
else{if(p.aC(q,a)>=0)return!1
q.push(p.dL(a))}return!0},
O(a,b){var s=this
if(typeof b=="string"&&b!=="__proto__")return s.c0(s.b,b)
else if(typeof b=="number"&&(b&1073741823)===b)return s.c0(s.c,b)
else return s.e0(b)},
e0(a){var s,r,q,p,o=this,n=o.d
if(n==null)return!1
s=o.aK(a)
r=n[s]
q=o.aC(r,a)
if(q<0)return!1
p=r.splice(q,1)[0]
if(0===r.length)delete n[s]
o.eZ(p)
return!0},
ac(a){var s=this
if(s.a>0){s.b=s.c=s.d=s.e=s.f=null
s.a=0
s.dK()}},
c_(a,b){A.r(this).c.a(b)
if(t.nF.a(a[b])!=null)return!1
a[b]=this.dL(b)
return!0},
c0(a,b){var s
if(a==null)return!1
s=t.nF.a(a[b])
if(s==null)return!1
this.eZ(s)
delete a[b]
return!0},
dK(){this.r=this.r+1&1073741823},
dL(a){var s,r=this,q=new A.jr(A.r(r).c.a(a))
if(r.e==null)r.e=r.f=q
else{s=r.f
s.toString
q.c=s
r.f=s.b=q}++r.a
r.dK()
return q},
eZ(a){var s=this,r=a.c,q=a.b
if(r==null)s.e=q
else r.b=q
if(q==null)s.f=r
else q.c=r;--s.a
s.dK()},
aK(a){return J.aU(a)&1073741823},
aC(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.j(a[r].a,b))return r
return-1},
$iB5:1}
A.jr.prototype={}
A.dC.prototype={
gp(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s=this,r=s.c,q=s.a
if(s.b!==q.r)throw A.f(A.ar(q))
else if(r==null){s.d=null
return!1}else{s.d=s.$ti.i("1?").a(r.a)
s.c=r.b
return!0}},
$ia1:1}
A.mB.prototype={
$2(a,b){this.a.j(0,this.b.a(a),this.c.a(b))},
$S:70}
A.J.prototype={
gB(a){return new A.T(a,this.gk(a),A.aI(a).i("T<J.E>"))},
Z(a,b){return this.h(a,b)},
gH(a){return this.gk(a)===0},
gV(a){return!this.gH(a)},
gA(a){if(this.gk(a)===0)throw A.f(A.ag())
return this.h(a,0)},
t(a,b){var s,r=this.gk(a)
for(s=0;s<r;++s){if(J.j(this.h(a,s),b))return!0
if(r!==this.gk(a))throw A.f(A.ar(a))}return!1},
C(a,b){var s
if(this.gk(a)===0)return""
s=A.n2("",a,b)
return s.charCodeAt(0)==0?s:s},
aS(a,b,c){var s=A.aI(a)
return new A.Y(a,s.F(c).i("1(J.E)").a(b),s.i("@<J.E>").F(c).i("Y<1,2>"))},
aR(a,b,c,d){var s,r,q
d.a(b)
A.aI(a).F(d).i("1(1,J.E)").a(c)
s=this.gk(a)
for(r=b,q=0;q<s;++q){r=c.$2(r,this.h(a,q))
if(s!==this.gk(a))throw A.f(A.ar(a))}return r},
au(a,b){return A.aE(a,b,null,A.aI(a).i("J.E"))},
aU(a,b){var s,r,q,p,o=this
if(o.gH(a)){s=A.aI(a).i("J.E")
return b?J.mt(0,s):J.ms(0,s)}r=o.h(a,0)
q=A.bc(o.gk(a),r,b,A.aI(a).i("J.E"))
for(p=1;p<o.gk(a);++p)B.b.j(q,p,o.h(a,p))
return q},
q(a,b){var s
A.aI(a).i("J.E").a(b)
s=this.gk(a)
this.sk(a,s+1)
this.j(a,s,b)},
cd(a,b){return new A.cb(a,A.aI(a).i("@<J.E>").F(b).i("cb<1,2>"))},
aJ(a,b){var s,r=A.aI(a)
r.i("d(J.E,J.E)?").a(b)
s=b==null?A.Hi():b
A.iz(a,0,this.gk(a)-1,s,r.i("J.E"))},
jD(a,b,c,d){var s,r,q=A.aI(a)
q.i("J.E?").a(d)
s=d==null?q.i("J.E").a(d):d
A.cp(b,c,this.gk(a))
for(r=b;r<c;++r)this.j(a,r,s)},
bn(a,b,c,d,e){var s,r,q,p,o
A.aI(a).i("o<J.E>").a(d)
A.cp(b,c,this.gk(a))
s=c-b
if(s===0)return
A.aL(e,"skipCount")
if(t.j.b(d)){r=e
q=d}else{p=J.eJ(d,e)
q=p.aU(p,!1)
r=0}p=J.a8(q)
if(r+s>p.gk(q))throw A.f(A.AY())
if(r<b)for(o=s-1;o>=0;--o)this.j(a,b+o,p.h(q,r+o))
else for(o=0;o<s;++o)this.j(a,b+o,p.h(q,r+o))},
m(a){return A.zM(a,"[","]")},
$iM:1,
$io:1,
$iy:1}
A.U.prototype={
U(a,b,c){var s=A.r(this)
return A.B7(this,s.i("U.K"),s.i("U.V"),b,c)},
a8(a,b){var s,r,q,p=A.r(this)
p.i("~(U.K,U.V)").a(b)
for(s=this.ga2(),s=s.gB(s),p=p.i("U.V");s.l();){r=s.gp()
q=this.h(0,r)
b.$2(r,q==null?p.a(q):q)}},
gag(){return this.ga2().aS(0,new A.mC(this),A.r(this).i("R<U.K,U.V>"))},
jS(a,b,c,d){var s,r,q,p,o,n=A.r(this)
n.F(c).F(d).i("R<1,2>(U.K,U.V)").a(b)
s=A.v(c,d)
for(r=this.ga2(),r=r.gB(r),n=n.i("U.V");r.l();){q=r.gp()
p=this.h(0,q)
o=b.$2(q,p==null?n.a(p):p)
s.j(0,o.a,o.b)}return s},
kn(a,b){var s,r,q,p,o,n=this,m=A.r(n)
m.i("u(U.K,U.V)").a(b)
s=A.c([],m.i("N<U.K>"))
for(r=n.ga2(),r=r.gB(r),m=m.i("U.V");r.l();){q=r.gp()
p=n.h(0,q)
if(b.$2(q,p==null?m.a(p):p))B.b.q(s,q)}for(m=s.length,o=0;o<s.length;s.length===m||(0,A.p)(s),++o)n.O(0,s[o])},
R(a){return this.ga2().t(0,a)},
gk(a){var s=this.ga2()
return s.gk(s)},
gH(a){var s=this.ga2()
return s.gH(s)},
gV(a){var s=this.ga2()
return s.gV(s)},
m(a){return A.mD(this)},
$iw:1}
A.mC.prototype={
$1(a){var s=this.a,r=A.r(s)
r.i("U.K").a(a)
s=s.h(0,a)
if(s==null)s=r.i("U.V").a(s)
return new A.R(a,s,r.i("R<U.K,U.V>"))},
$S(){return A.r(this.a).i("R<U.K,U.V>(U.K)")}}
A.mE.prototype={
$2(a,b){var s,r=this.a
if(!r.a)this.b.a+=", "
r.a=!1
r=this.b
s=A.b(a)
r.a=(r.a+=s)+": "
s=A.b(b)
r.a+=s},
$S:39}
A.jC.prototype={}
A.f8.prototype={
U(a,b,c){return this.a.U(0,b,c)},
h(a,b){return this.a.h(0,b)},
a8(a,b){this.a.a8(0,A.r(this).i("~(1,2)").a(b))},
gH(a){var s=this.a
return s.gH(s)},
gV(a){var s=this.a
return s.gV(s)},
gk(a){var s=this.a
return s.gk(s)},
ga2(){return this.a.ga2()},
m(a){return this.a.m(0)},
gag(){return this.a.gag()},
$iw:1}
A.dt.prototype={
U(a,b,c){return new A.dt(this.a.U(0,b,c),b.i("@<0>").F(c).i("dt<1,2>"))}}
A.cr.prototype={
gH(a){return this.gk(this)===0},
gV(a){return this.gk(this)!==0},
v(a,b){var s
A.r(this).i("o<1>").a(b)
for(s=b.gB(b);s.l();)this.q(0,s.gp())},
aS(a,b,c){var s=A.r(this)
return new A.d9(this,s.F(c).i("1(2)").a(b),s.i("@<1>").F(c).i("d9<1,2>"))},
m(a){return A.zM(this,"{","}")},
C(a,b){var s,r,q=this.gB(this)
if(!q.l())return""
s=J.bC(q.gp())
if(!q.l())return s
if(b.length===0){r=s
do r+=A.b(q.gp())
while(q.l())}else{r=s
do r=r+b+A.b(q.gp())
while(q.l())}return r.charCodeAt(0)==0?r:r},
au(a,b){return A.Bn(this,b,A.r(this).c)},
gA(a){var s=this.gB(this)
if(!s.l())throw A.f(A.ag())
return s.gp()},
Z(a,b){var s,r
A.aL(b,"index")
s=this.gB(this)
for(r=b;s.l();){if(r===0)return s.gp();--r}throw A.f(A.mo(b,b-r,this,"index"))},
$iM:1,
$io:1,
$ie9:1}
A.h4.prototype={
jx(a){var s,r,q=this.fh()
for(s=this.gB(this);s.l();){r=s.gp()
if(!a.t(0,r))q.q(0,r)}return q}}
A.hg.prototype={}
A.jo.prototype={
h(a,b){var s,r=this.b
if(r==null)return this.c.h(0,b)
else if(typeof b!="string")return null
else{s=r[b]
return typeof s=="undefined"?this.iH(b):s}},
gk(a){return this.b==null?this.c.a:this.c2().length},
gH(a){return this.gk(0)===0},
gV(a){return this.gk(0)>0},
ga2(){if(this.b==null){var s=this.c
return new A.b1(s,A.r(s).i("b1<1>"))}return new A.jp(this)},
R(a){if(this.b==null)return this.c.R(a)
if(typeof a!="string")return!1
return Object.prototype.hasOwnProperty.call(this.a,a)},
O(a,b){if(this.b!=null&&!this.R(b))return null
return this.j0().O(0,b)},
a8(a,b){var s,r,q,p,o=this
t.lc.a(b)
if(o.b==null)return o.c.a8(0,b)
s=o.c2()
for(r=0;r<s.length;++r){q=s[r]
p=o.b[q]
if(typeof p=="undefined"){p=A.xO(o.a[q])
o.b[q]=p}b.$2(q,p)
if(s!==o.c)throw A.f(A.ar(o))}},
c2(){var s=t.g.a(this.c)
if(s==null)s=this.c=A.c(Object.keys(this.a),t.s)
return s},
j0(){var s,r,q,p,o,n=this
if(n.b==null)return n.c
s=A.v(t.N,t.z)
r=n.c2()
for(q=0;p=r.length,q<p;++q){o=r[q]
s.j(0,o,n.h(0,o))}if(p===0)B.b.q(r,"")
else B.b.ac(r)
n.a=n.b=null
return n.c=s},
iH(a){var s
if(!Object.prototype.hasOwnProperty.call(this.a,a))return null
s=A.xO(this.a[a])
return this.b[a]=s}}
A.jp.prototype={
gk(a){return this.a.gk(0)},
Z(a,b){var s=this.a
if(s.b==null)s=s.ga2().Z(0,b)
else{s=s.c2()
if(!(b>=0&&b<s.length))return A.e(s,b)
s=s[b]}return s},
gB(a){var s=this.a
if(s.b==null){s=s.ga2()
s=s.gB(s)}else{s=s.c2()
s=new J.bg(s,s.length,A.F(s).i("bg<1>"))}return s},
t(a,b){return this.a.R(b)}}
A.xA.prototype={
$0(){var s,r
try{s=new TextDecoder("utf-8",{fatal:true})
return s}catch(r){}return null},
$S:40}
A.xz.prototype={
$0(){var s,r
try{s=new TextDecoder("utf-8",{fatal:false})
return s}catch(r){}return null},
$S:40}
A.hy.prototype={
gbh(){return"us-ascii"},
d6(a){return B.aS.aX(a)},
cf(a){var s
t.L.a(a)
s=B.aR.aX(a)
return s}}
A.xv.prototype={
aX(a){var s,r,q,p=a.length,o=A.cp(0,null,p),n=new Uint8Array(o)
for(s=~this.a,r=0;r<o;++r){if(!(r<p))return A.e(a,r)
q=a.charCodeAt(r)
if((q&s)!==0)throw A.f(A.hx(a,"string","Contains invalid characters."))
if(!(r<o))return A.e(n,r)
n[r]=q}return n}}
A.kg.prototype={}
A.xu.prototype={
aX(a){var s,r,q,p,o
t.L.a(a)
s=a.length
r=A.cp(0,null,s)
for(q=~this.b,p=0;p<r;++p){if(!(p<s))return A.e(a,p)
o=a[p]
if((o&q)!==0){if(!this.a)throw A.f(A.aA("Invalid value in input: "+o,null,null))
return this.ik(a,0,r)}}return A.ft(a,0,r)},
ik(a,b,c){var s,r,q,p,o
t.L.a(a)
for(s=~this.b,r=a.length,q=b,p="";q<c;++q){if(!(q<r))return A.e(a,q)
o=a[q]
p+=A.ah((o&s)!==0?65533:o)}return p.charCodeAt(0)==0?p:p}}
A.kf.prototype={}
A.hB.prototype={
jX(a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",a1="Invalid base64 encoding length ",a2=a3.length
a5=A.cp(a4,a5,a2)
s=$.D3()
for(r=s.length,q=a4,p=q,o=null,n=-1,m=-1,l=0;q<a5;q=k){k=q+1
if(!(q<a2))return A.e(a3,q)
j=a3.charCodeAt(q)
if(j===37){i=k+2
if(i<=a5){if(!(k<a2))return A.e(a3,k)
h=A.z7(a3.charCodeAt(k))
g=k+1
if(!(g<a2))return A.e(a3,g)
f=A.z7(a3.charCodeAt(g))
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
if(j===61)continue}j=e}if(d!==-2){if(o==null){o=new A.au("")
g=o}else g=o
g.a+=B.a.u(a3,p,q)
c=A.ah(j)
g.a+=c
p=k
continue}}throw A.f(A.aA("Invalid base64 data",a3,q))}if(o!=null){a2=B.a.u(a3,p,a5)
a2=o.a+=a2
r=a2.length
if(n>=0)A.AL(a3,m,a5,n,l,r)
else{b=B.e.ak(r-1,4)+1
if(b===1)throw A.f(A.aA(a1,a3,a5))
while(b<4){a2+="="
o.a=a2;++b}}a2=o.a
return B.a.bk(a3,a4,a5,a2.charCodeAt(0)==0?a2:a2)}a=a5-a4
if(n>=0)A.AL(a3,m,a5,n,l,a)
else{b=B.e.ak(a,4)
if(b===1)throw A.f(A.aA(a1,a3,a5))
if(b>1)a3=B.a.bk(a3,a5,a5,b===2?"==":"=")}return a3}}
A.lv.prototype={}
A.lB.prototype={}
A.iZ.prototype={
q(a,b){var s,r,q,p,o,n=this
t.fm.a(b)
s=n.b
r=n.c
q=J.a8(b)
if(q.gk(b)>s.length-r){s=n.b
p=q.gk(b)+s.length-1
p|=B.e.c9(p,1)
p|=p>>>2
p|=p>>>4
p|=p>>>8
o=new Uint8Array((((p|p>>>16)>>>0)+1)*2)
s=n.b
B.L.cE(o,0,s.length,s)
n.b=o}s=n.b
r=n.c
B.L.cE(s,r,r+q.gk(b),b)
n.c=n.c+q.gk(b)},
d1(){this.a.$1(B.L.b7(this.b,0,this.c))}}
A.cc.prototype={}
A.hL.prototype={}
A.cL.prototype={}
A.f4.prototype={
m(a){var s=A.hR(this.a)
return(this.b!=null?"Converting object to an encodable object failed:":"Converting object did not return an encodable object:")+" "+s}}
A.i3.prototype={
m(a){return"Cyclic error in JSON stringify"}}
A.i2.prototype={
bd(a,b){var s=A.GR(a,this.gjv().a)
return s},
be(a,b){var s=A.Fq(a,this.gjz().b,null)
return s},
gjz(){return B.bc},
gjv(){return B.bb}}
A.mx.prototype={}
A.mw.prototype={}
A.wf.prototype={
hi(a){var s,r,q,p,o,n,m=a.length
for(s=this.c,r=0,q=0;q<m;++q){p=a.charCodeAt(q)
if(p>92){if(p>=55296){o=p&64512
if(o===55296){n=q+1
n=!(n<m&&(a.charCodeAt(n)&64512)===56320)}else n=!1
if(!n)if(o===56320){o=q-1
o=!(o>=0&&(a.charCodeAt(o)&64512)===55296)}else o=!1
else o=!0
if(o){if(q>r)s.a+=B.a.u(a,r,q)
r=q+1
o=A.ah(92)
s.a+=o
o=A.ah(117)
s.a+=o
o=A.ah(100)
s.a+=o
o=p>>>8&15
o=A.ah(o<10?48+o:87+o)
s.a+=o
o=p>>>4&15
o=A.ah(o<10?48+o:87+o)
s.a+=o
o=p&15
o=A.ah(o<10?48+o:87+o)
s.a+=o}}continue}if(p<32){if(q>r)s.a+=B.a.u(a,r,q)
r=q+1
o=A.ah(92)
s.a+=o
switch(p){case 8:o=A.ah(98)
s.a+=o
break
case 9:o=A.ah(116)
s.a+=o
break
case 10:o=A.ah(110)
s.a+=o
break
case 12:o=A.ah(102)
s.a+=o
break
case 13:o=A.ah(114)
s.a+=o
break
default:o=A.ah(117)
s.a+=o
o=A.ah(48)
s.a=(s.a+=o)+o
o=p>>>4&15
o=A.ah(o<10?48+o:87+o)
s.a+=o
o=p&15
o=A.ah(o<10?48+o:87+o)
s.a+=o
break}}else if(p===34||p===92){if(q>r)s.a+=B.a.u(a,r,q)
r=q+1
o=A.ah(92)
s.a+=o
o=A.ah(p)
s.a+=o}}if(r===0)s.a+=a
else if(r<m)s.a+=B.a.u(a,r,m)},
dI(a){var s,r,q,p
for(s=this.a,r=s.length,q=0;q<r;++q){p=s[q]
if(a==null?p==null:a===p)throw A.f(new A.i3(a,null))}B.b.q(s,a)},
dt(a){var s,r,q,p,o=this
if(o.hh(a))return
o.dI(a)
try{s=o.b.$1(a)
if(!o.hh(s)){q=A.B3(a,null,o.gfl())
throw A.f(q)}q=o.a
if(0>=q.length)return A.e(q,-1)
q.pop()}catch(p){r=A.ad(p)
q=A.B3(a,r,o.gfl())
throw A.f(q)}},
hh(a){var s,r,q=this
if(typeof a=="number"){if(!isFinite(a))return!1
q.c.a+=B.f.m(a)
return!0}else if(a===!0){q.c.a+="true"
return!0}else if(a===!1){q.c.a+="false"
return!0}else if(a==null){q.c.a+="null"
return!0}else if(typeof a=="string"){s=q.c
s.a+='"'
q.hi(a)
s.a+='"'
return!0}else if(t.j.b(a)){q.dI(a)
q.kz(a)
s=q.a
if(0>=s.length)return A.e(s,-1)
s.pop()
return!0}else if(t.f.b(a)){q.dI(a)
r=q.kA(a)
s=q.a
if(0>=s.length)return A.e(s,-1)
s.pop()
return r}else return!1},
kz(a){var s,r,q=this.c
q.a+="["
s=J.a8(a)
if(s.gV(a)){this.dt(s.h(a,0))
for(r=1;r<s.gk(a);++r){q.a+=","
this.dt(s.h(a,r))}}q.a+="]"},
kA(a){var s,r,q,p,o,n,m=this,l={}
if(a.gH(a)){m.c.a+="{}"
return!0}s=a.gk(a)*2
r=A.bc(s,null,!1,t.X)
q=l.a=0
l.b=!0
a.a8(0,new A.wg(l,r))
if(!l.b)return!1
p=m.c
p.a+="{"
for(o='"';q<s;q+=2,o=',"'){p.a+=o
m.hi(A.l(r[q]))
p.a+='":'
n=q+1
if(!(n<s))return A.e(r,n)
m.dt(r[n])}p.a+="}"
return!0}}
A.wg.prototype={
$2(a,b){var s,r
if(typeof a!="string")this.a.b=!1
s=this.b
r=this.a
B.b.j(s,r.a++,a)
B.b.j(s,r.a++,b)},
$S:39}
A.we.prototype={
gfl(){var s=this.c.a
return s.charCodeAt(0)==0?s:s}}
A.i5.prototype={
gbh(){return"iso-8859-1"},
d6(a){return B.be.aX(a)},
cf(a){var s
t.L.a(a)
s=B.bd.aX(a)
return s}}
A.mz.prototype={}
A.my.prototype={}
A.iT.prototype={
gbh(){return"utf-8"},
cf(a){t.L.a(a)
return B.d2.aX(a)},
d6(a){return B.b2.aX(a)}}
A.nf.prototype={
aX(a){var s,r,q,p=a.length,o=A.cp(0,null,p)
if(o===0)return new Uint8Array(0)
s=new Uint8Array(o*3)
r=new A.xB(s)
if(r.is(a,0,o)!==o){q=o-1
if(!(q>=0&&q<p))return A.e(a,q)
r.e4()}return B.L.b7(s,0,r.b)}}
A.xB.prototype={
e4(){var s,r=this,q=r.c,p=r.b,o=r.b=p+1
q.$flags&2&&A.ay(q)
s=q.length
if(!(p<s))return A.e(q,p)
q[p]=239
p=r.b=o+1
if(!(o<s))return A.e(q,o)
q[o]=191
r.b=p+1
if(!(p<s))return A.e(q,p)
q[p]=189},
j7(a,b){var s,r,q,p,o,n=this
if((b&64512)===56320){s=65536+((a&1023)<<10)|b&1023
r=n.c
q=n.b
p=n.b=q+1
r.$flags&2&&A.ay(r)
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
return!0}else{n.e4()
return!1}},
is(a,b,c){var s,r,q,p,o,n,m,l,k=this
if(b!==c){s=c-1
if(!(s>=0&&s<a.length))return A.e(a,s)
s=(a.charCodeAt(s)&64512)===55296}else s=!1
if(s)--c
for(s=k.c,r=s.$flags|0,q=s.length,p=a.length,o=b;o<c;++o){if(!(o<p))return A.e(a,o)
n=a.charCodeAt(o)
if(n<=127){m=k.b
if(m>=q)break
k.b=m+1
r&2&&A.ay(s)
s[m]=n}else{m=n&64512
if(m===55296){if(k.b+4>q)break
m=o+1
if(!(m<p))return A.e(a,m)
if(k.j7(n,a.charCodeAt(m)))o=m}else if(m===56320){if(k.b+3>q)break
k.e4()}else if(n<=2047){m=k.b
l=m+1
if(l>=q)break
k.b=l
r&2&&A.ay(s)
if(!(m<q))return A.e(s,m)
s[m]=n>>>6|192
k.b=l+1
s[l]=n&63|128}else{m=k.b
if(m+2>=q)break
l=k.b=m+1
r&2&&A.ay(s)
if(!(m<q))return A.e(s,m)
s[m]=n>>>12|224
m=k.b=l+1
if(!(l<q))return A.e(s,l)
s[l]=n>>>6&63|128
k.b=m+1
if(!(m<q))return A.e(s,m)
s[m]=n&63|128}}}return o}}
A.ne.prototype={
aX(a){return new A.xy(this.a).ij(t.L.a(a),0,null,!0)}}
A.xy.prototype={
ij(a,b,c,d){var s,r,q,p,o,n,m,l=this
t.L.a(a)
s=A.cp(b,c,J.az(a))
if(b===s)return""
if(a instanceof Uint8Array){r=a
q=r
p=0}else{q=A.G_(a,b,s)
s-=b
p=b
b=0}if(s-b>=15){o=l.a
n=A.FZ(o,q,b,s)
if(n!=null){if(!o)return n
if(n.indexOf("\ufffd")<0)return n}}n=l.dQ(q,b,s,!0)
o=l.b
if((o&1)!==0){m=A.G0(o)
l.b=0
throw A.f(A.aA(m,a,p+l.c))}return n},
dQ(a,b,c,d){var s,r,q=this
if(c-b>1000){s=B.e.ae(b+c,2)
r=q.dQ(a,b,s,!1)
if((q.b&1)!==0)return r
return r+q.dQ(a,s,c,d)}return q.ju(a,b,c,d)},
ju(a,b,a0,a1){var s,r,q,p,o,n,m,l,k=this,j="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFFFFFFFFFFFFFFFFGGGGGGGGGGGGGGGGHHHHHHHHHHHHHHHHHHHHHHHHHHHIHHHJEEBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKCCCCCCCCCCCCDCLONNNMEEEEEEEEEEE",i=" \x000:XECCCCCN:lDb \x000:XECCCCCNvlDb \x000:XECCCCCN:lDb AAAAA\x00\x00\x00\x00\x00AAAAA00000AAAAA:::::AAAAAGG000AAAAA00KKKAAAAAG::::AAAAA:IIIIAAAAA000\x800AAAAA\x00\x00\x00\x00 AAAAA",h=65533,g=k.b,f=k.c,e=new A.au(""),d=b+1,c=a.length
if(!(b>=0&&b<c))return A.e(a,b)
s=a[b]
A:for(r=k.a;;){for(;;d=o){if(!(s>=0&&s<256))return A.e(j,s)
q=j.charCodeAt(s)&31
f=g<=32?s&61694>>>q:(s&63|f<<6)>>>0
p=g+q
if(!(p>=0&&p<144))return A.e(i,p)
g=i.charCodeAt(p)
if(g===0){p=A.ah(f)
e.a+=p
if(d===a0)break A
break}else if((g&1)!==0){if(r)switch(g){case 69:case 67:p=A.ah(h)
e.a+=p
break
case 65:p=A.ah(h)
e.a+=p;--d
break
default:p=A.ah(h)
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
p=A.ah(a[l])
e.a+=p}else{p=A.ft(a,d,n)
e.a+=p}if(n===a0)break A
d=o}else d=o}if(a1&&g>32)if(r){c=A.ah(h)
e.a+=c}else{k.b=77
k.c=a0
return""}k.b=g
k.c=f
c=e.a
return c.charCodeAt(0)==0?c:c}}
A.hM.prototype={
$0(){var s=this
return A.a_(A.ae("("+s.a+", "+s.b+", "+s.c+", "+s.d+", "+s.e+", "+s.f+", "+s.r+", "+s.w+")",null))},
$S:62}
A.aV.prototype={
P(a,b){if(b==null)return!1
return b instanceof A.aV&&this.a===b.a&&this.b===b.b&&this.c===b.c},
gK(a){return A.cm(this.a,this.b,B.m,B.m)},
a3(a,b){var s
t.cs.a(b)
s=B.e.a3(this.a,b.a)
if(s!==0)return s
return B.e.a3(this.b,b.b)},
m(a){var s=this,r=A.DM(A.bw(s)),q=A.hN(A.cn(s)),p=A.hN(A.fi(s)),o=A.hN(A.zS(s)),n=A.hN(A.zT(s)),m=A.hN(A.Ec(s)),l=A.AT(A.Eb(s)),k=s.b,j=k===0?"":A.AT(k)
k=r+"-"+q
if(s.c)return k+"-"+p+" "+o+":"+n+":"+m+"."+l+j+"Z"
else return k+"-"+p+" "+o+":"+n+":"+m+"."+l+j},
$iaq:1}
A.bX.prototype={
P(a,b){if(b==null)return!1
return b instanceof A.bX&&this.a===b.a},
gK(a){return B.e.gK(this.a)},
a3(a,b){return B.e.a3(this.a,t.jS.a(b).a)},
m(a){var s,r,q,p,o,n=this.a,m=B.e.ae(n,36e8),l=n%36e8
if(n<0){m=0-m
n=0-l
s="-"}else{n=l
s=""}r=B.e.ae(n,6e7)
n%=6e7
q=r<10?"0":""
p=B.e.ae(n,1e6)
o=p<10?"0":""
return s+m+":"+q+r+":"+o+p+"."+B.a.bj(B.e.m(n%1e6),6,"0")},
$iaq:1}
A.tn.prototype={
m(a){return this.b9()}}
A.aj.prototype={
gbW(){return A.Ea(this)}}
A.hz.prototype={
m(a){var s=this.a
if(s!=null)return"Assertion failed: "+A.hR(s)
return"Assertion failed"}}
A.cx.prototype={}
A.bD.prototype={
gdS(){return"Invalid argument"+(!this.a?"(s)":"")},
gdR(){return""},
m(a){var s=this,r=s.c,q=r==null?"":" ("+r+")",p=s.d,o=p==null?"":": "+A.b(p),n=s.gdS()+q+o
if(!s.a)return n
return n+s.gdR()+": "+A.hR(s.gep())},
gep(){return this.b}}
A.e8.prototype={
gep(){return A.aP(this.b)},
gdS(){return"RangeError"},
gdR(){var s,r=this.e,q=this.f
if(r==null)s=q!=null?": Not less than or equal to "+A.b(q):""
else if(q==null)s=": Not greater than or equal to "+A.b(r)
else if(q>r)s=": Not in inclusive range "+A.b(r)+".."+A.b(q)
else s=q<r?": Valid value range is empty":": Only valid value is "+A.b(r)
return s}}
A.hW.prototype={
gep(){return A.I(this.b)},
gdS(){return"RangeError"},
gdR(){if(A.I(this.b)<0)return": index must not be negative"
var s=this.f
if(s===0)return": no indices are valid"
return": index should be less than "+s},
gk(a){return this.f}}
A.fw.prototype={
m(a){return"Unsupported operation: "+this.a}}
A.iN.prototype={
m(a){return"UnimplementedError: "+this.a}}
A.cu.prototype={
m(a){return"Bad state: "+this.a}}
A.hK.prototype={
m(a){var s=this.a
if(s==null)return"Concurrent modification during iteration."
return"Concurrent modification during iteration: "+A.hR(s)+"."}}
A.ij.prototype={
m(a){return"Out of Memory"},
gbW(){return null},
$iaj:1}
A.fr.prototype={
m(a){return"Stack Overflow"},
gbW(){return null},
$iaj:1}
A.jf.prototype={
m(a){return"Exception: "+this.a},
$iaK:1}
A.b9.prototype={
m(a){var s,r,q,p,o,n,m,l,k,j,i,h=this.a,g=""!==h?"FormatException: "+h:"FormatException",f=this.c,e=this.b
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
k=""}return g+l+B.a.u(e,i,j)+k+"\n"+B.a.aV(" ",f-i+l.length)+"^\n"}else return f!=null?g+(" (at offset "+A.b(f)+")"):g},
$iaK:1,
ger(){return this.a},
gcG(){return this.b},
ga9(){return this.c}}
A.o.prototype={
cd(a,b){return A.zE(this,A.r(this).i("o.E"),b)},
aS(a,b,c){var s=A.r(this)
return A.f9(this,s.F(c).i("1(o.E)").a(b),s.i("o.E"),c)},
t(a,b){var s
for(s=this.gB(this);s.l();)if(J.j(s.gp(),b))return!0
return!1},
aR(a,b,c,d){var s,r
d.a(b)
A.r(this).F(d).i("1(1,o.E)").a(c)
for(s=this.gB(this),r=b;s.l();)r=c.$2(r,s.gp())
return r},
C(a,b){var s,r,q=this.gB(this)
if(!q.l())return""
s=J.bC(q.gp())
if(!q.l())return s
if(b.length===0){r=s
do r+=J.bC(q.gp())
while(q.l())}else{r=s
do r=r+b+J.bC(q.gp())
while(q.l())}return r.charCodeAt(0)==0?r:r},
aU(a,b){var s=A.r(this).i("o.E")
if(b)s=A.S(this,s)
else{s=A.S(this,s)
s.$flags=1
s=s}return s},
b3(a){return this.aU(0,!0)},
gk(a){var s,r=this.gB(this)
for(s=0;r.l();)++s
return s},
gH(a){return!this.gB(this).l()},
gV(a){return!this.gH(this)},
au(a,b){return A.Bn(this,b,A.r(this).i("o.E"))},
gA(a){var s=this.gB(this)
if(!s.l())throw A.f(A.ag())
return s.gp()},
Z(a,b){var s,r
A.aL(b,"index")
s=this.gB(this)
for(r=b;s.l();){if(r===0)return s.gp();--r}throw A.f(A.mo(b,b-r,this,"index"))},
m(a){return A.DX(this,"(",")")}}
A.R.prototype={
m(a){return"MapEntry("+A.b(this.a)+": "+A.b(this.b)+")"}}
A.an.prototype={
gK(a){return A.E.prototype.gK.call(this,0)},
m(a){return"null"}}
A.E.prototype={$iE:1,
P(a,b){return this===b},
gK(a){return A.e7(this)},
m(a){return"Instance of '"+A.ip(this)+"'"},
ga6(a){return A.bB(this)},
toString(){return this.m(this)}}
A.jz.prototype={
m(a){return""},
$ibd:1}
A.n_.prototype={
gjy(){var s,r=this.b
if(r==null)r=$.zU.$0()
s=r-this.a
if($.Ay()===1000)return s
return B.e.ae(s,1000)}}
A.au.prototype={
gk(a){return this.a.length},
m(a){var s=this.a
return s.charCodeAt(0)==0?s:s},
$iEp:1}
A.nd.prototype={
$2(a,b){throw A.f(A.aA("Illegal IPv6 address, "+a,this.a,b))},
$S:85}
A.hh.prototype={
gfC(){var s,r,q,p,o=this,n=o.w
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
gke(){var s,r,q,p=this,o=p.x
if(o===$){s=p.e
r=s.length
if(r!==0){if(0>=r)return A.e(s,0)
r=s.charCodeAt(0)===47}else r=!1
if(r)s=B.a.L(s,1)
q=s.length===0?B.K:A.B6(new A.Y(A.c(s.split("/"),t.s),t.f5.a(A.Cu()),t.iZ),t.N)
p.x!==$&&A.CM()
o=p.x=q}return o},
gK(a){var s,r=this,q=r.y
if(q===$){s=B.a.gK(r.gfC())
r.y!==$&&A.CM()
r.y=s
q=s}return q},
geH(){return this.b},
gbt(){var s=this.c
if(s==null)return""
if(B.a.E(s,"[")&&!B.a.Y(s,"v",1))return B.a.u(s,1,s.length-1)
return s},
gb_(){var s=this.d
return s==null?A.BT(this.a):s},
gct(){var s=this.f
return s==null?"":s},
gd9(){var s=this.r
return s==null?"":s},
jM(a){var s=this.a
if(a.length!==s.length)return!1
return A.Gc(a,s,0)>=0},
hd(a){var s,r,q,p,o,n,m,l,k=this,j=k.a
if(a!=null){a=A.A9(a,0,a.length)
s=a!==j}else{a=j
s=!1}r=a==="file"
q=k.b
p=k.d
if(s)p=A.xx(p,a)
o=k.c
if(!(o!=null))o=q.length!==0||p!=null||r?"":null
n=k.e
if(!r)m=o!=null&&n.length!==0
else m=!0
if(m&&!B.a.E(n,"/"))n="/"+n
l=n
return A.hi(a,q,o,p,l,k.f,k.r)},
ff(a,b){var s,r,q,p,o,n,m,l,k
for(s=0,r=0;B.a.Y(b,"../",r);){r+=3;++s}q=B.a.co(a,"/")
p=a.length
for(;;){if(!(q>0&&s>0))break
o=B.a.dg(a,"/",q-1)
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
q=o}return B.a.bk(a,q+1,null,B.a.L(b,r-3*s))},
b0(a){return this.cz(A.iR(a))},
cz(a){var s,r,q,p,o,n,m,l,k,j,i,h=this
if(a.gan().length!==0)return a
else{s=h.a
if(a.gel()){r=a.hd(s)
return r}else{q=h.b
p=h.c
o=h.d
n=h.e
if(a.gfZ())m=a.gda()?a.gct():h.f
else{l=A.FY(h,n)
if(l>0){k=B.a.u(n,0,l)
n=a.gek()?k+A.dF(a.gaG()):k+A.dF(h.ff(B.a.L(n,k.length),a.gaG()))}else if(a.gek())n=A.dF(a.gaG())
else if(n.length===0)if(p==null)n=s.length===0?a.gaG():A.dF(a.gaG())
else n=A.dF("/"+a.gaG())
else{j=h.ff(n,a.gaG())
r=s.length===0
if(!r||p!=null||B.a.E(n,"/"))n=A.dF(j)
else n=A.Ab(j,!r||p!=null)}m=a.gda()?a.gct():null}}}i=a.gem()?a.gd9():null
return A.hi(s,q,p,o,n,m,i)},
gel(){return this.c!=null},
gda(){return this.f!=null},
gem(){return this.r!=null},
gfZ(){return this.e.length===0},
gek(){return B.a.E(this.e,"/")},
eE(){var s,r=this,q=r.a
if(q!==""&&q!=="file")throw A.f(A.ai("Cannot extract a file path from a "+q+" URI"))
q=r.f
if((q==null?"":q)!=="")throw A.f(A.ai(u.y))
q=r.r
if((q==null?"":q)!=="")throw A.f(A.ai(u.l))
if(r.c!=null&&r.gbt()!=="")A.a_(A.ai(u.j))
s=r.gke()
A.FT(s,!1)
q=A.n2(B.a.E(r.e,"/")?"/":"",s,"/")
q=q.charCodeAt(0)==0?q:q
return q},
m(a){return this.gfC()},
P(a,b){var s,r,q,p=this
if(b==null)return!1
if(p===b)return!0
s=!1
if(t.jJ.b(b))if(p.a===b.gan())if(p.c!=null===b.gel())if(p.b===b.geH())if(p.gbt()===b.gbt())if(p.gb_()===b.gb_())if(p.e===b.gaG()){r=p.f
q=r==null
if(!q===b.gda()){if(q)r=""
if(r===b.gct()){r=p.r
q=r==null
if(!q===b.gem()){s=q?"":r
s=s===b.gd9()}}}}return s},
$iiP:1,
gan(){return this.a},
gaG(){return this.e}}
A.nb.prototype={
ghg(){var s,r,q,p,o=this,n=null,m=o.c
if(m==null){m=o.b
if(0>=m.length)return A.e(m,0)
s=o.a
m=m[0]+1
r=B.a.aY(s,"?",m)
q=s.length
if(r>=0){p=A.hj(s,r+1,q,256,!1,!1)
q=r}else p=n
m=o.c=new A.j2("data","",n,n,A.hj(s,m,q,128,!1,!1),p,n)}return m},
m(a){var s,r=this.b
if(0>=r.length)return A.e(r,0)
s=this.a
return r[0]===-1?"data:"+s:s}}
A.by.prototype={
gel(){return this.c>0},
gen(){return this.c>0&&this.d+1<this.e},
gda(){return this.f<this.r},
gem(){return this.r<this.a.length},
gek(){return B.a.Y(this.a,"/",this.e)},
gfZ(){return this.e===this.f},
gan(){var s=this.w
return s==null?this.w=this.ih():s},
ih(){var s,r=this,q=r.b
if(q<=0)return""
s=q===4
if(s&&B.a.E(r.a,"http"))return"http"
if(q===5&&B.a.E(r.a,"https"))return"https"
if(s&&B.a.E(r.a,"file"))return"file"
if(q===7&&B.a.E(r.a,"package"))return"package"
return B.a.u(r.a,0,q)},
geH(){var s=this.c,r=this.b+3
return s>r?B.a.u(this.a,r,s-1):""},
gbt(){var s=this.c
return s>0?B.a.u(this.a,s,this.d):""},
gb_(){var s,r=this
if(r.gen())return A.jO(B.a.u(r.a,r.d+1,r.e))
s=r.b
if(s===4&&B.a.E(r.a,"http"))return 80
if(s===5&&B.a.E(r.a,"https"))return 443
return 0},
gaG(){return B.a.u(this.a,this.e,this.f)},
gct(){var s=this.f,r=this.r
return s<r?B.a.u(this.a,s+1,r):""},
gd9(){var s=this.r,r=this.a
return s<r.length?B.a.L(r,s+1):""},
fd(a){var s=this.d+1
return s+a.length===this.e&&B.a.Y(this.a,a,s)},
km(){var s=this,r=s.r,q=s.a
if(r>=q.length)return s
return new A.by(B.a.u(q,0,r),s.b,s.c,s.d,s.e,s.f,r,s.w)},
hd(a){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=null
if(a!=null){a=A.A9(a,0,a.length)
s=!(h.b===a.length&&B.a.E(h.a,a))}else{a=h.gan()
s=!1}r=a==="file"
q=h.c
p=q>0?B.a.u(h.a,h.b+3,q):""
o=h.gen()?h.gb_():g
if(s)o=A.xx(o,a)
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
i=m<q.length?B.a.L(q,m+1):g
return A.hi(a,p,n,o,l,j,i)},
b0(a){return this.cz(A.iR(a))},
cz(a){if(a instanceof A.by)return this.iQ(this,a)
return this.fF().cz(a)},
iQ(a,b){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=b.b
if(c>0)return b
s=b.c
if(s>0){r=a.b
if(r<=0)return b
q=r===4
if(q&&B.a.E(a.a,"file"))p=b.e!==b.f
else if(q&&B.a.E(a.a,"http"))p=!b.fd("80")
else p=!(r===5&&B.a.E(a.a,"https"))||!b.fd("443")
if(p){o=r+1
return new A.by(B.a.u(a.a,0,o)+B.a.L(b.a,c+1),r,s+o,b.d+o,b.e+o,b.f+o,b.r+o,a.w)}else return this.fF().cz(b)}n=b.e
c=b.f
if(n===c){s=b.r
if(c<s){r=a.f
o=r-c
return new A.by(B.a.u(a.a,0,r)+B.a.L(b.a,c),a.b,a.c,a.d,a.e,c+o,s+o,a.w)}c=b.a
if(s<c.length){r=a.r
return new A.by(B.a.u(a.a,0,r)+B.a.L(c,s),a.b,a.c,a.d,a.e,a.f,s+(r-s),a.w)}return a.km()}s=b.a
if(B.a.Y(s,"/",n)){m=a.e
l=A.BL(this)
k=l>0?l:m
o=k-n
return new A.by(B.a.u(a.a,0,k)+B.a.L(s,n),a.b,a.c,a.d,m,c+o,b.r+o,a.w)}j=a.e
i=a.f
if(j===i&&a.c>0){while(B.a.Y(s,"../",n))n+=3
o=j-n+1
return new A.by(B.a.u(a.a,0,j)+"/"+B.a.L(s,n),a.b,a.c,a.d,j,c+o,b.r+o,a.w)}h=a.a
l=A.BL(this)
if(l>=0)g=l
else for(g=j;B.a.Y(h,"../",g);)g+=3
f=0
for(;;){e=n+3
if(!(e<=c&&B.a.Y(s,"../",n)))break;++f
n=e}for(r=h.length,d="";i>g;){--i
if(!(i>=0&&i<r))return A.e(h,i)
if(h.charCodeAt(i)===47){if(f===0){d="/"
break}--f
d="/"}}if(i===g&&a.b<=0&&!B.a.Y(h,"/",j)){n-=f*3
d=""}o=i-n+d.length
return new A.by(B.a.u(h,0,i)+d+B.a.L(s,n),a.b,a.c,a.d,j,c+o,b.r+o,a.w)},
eE(){var s,r=this,q=r.b
if(q>=0){s=!(q===4&&B.a.E(r.a,"file"))
q=s}else q=!1
if(q)throw A.f(A.ai("Cannot extract a file path from a "+r.gan()+" URI"))
q=r.f
s=r.a
if(q<s.length){if(q<r.r)throw A.f(A.ai(u.y))
throw A.f(A.ai(u.l))}if(r.c<r.d)A.a_(A.ai(u.j))
q=B.a.u(s,r.e,q)
return q},
gK(a){var s=this.x
return s==null?this.x=B.a.gK(this.a):s},
P(a,b){if(b==null)return!1
if(this===b)return!0
return t.jJ.b(b)&&this.a===b.m(0)},
fF(){var s=this,r=null,q=s.gan(),p=s.geH(),o=s.c>0?s.gbt():r,n=s.gen()?s.gb_():r,m=s.a,l=s.f,k=B.a.u(m,s.e,l),j=s.r
l=l<j?s.gct():r
return A.hi(q,p,o,n,k,l,j<m.length?s.gd9():r)},
m(a){return this.a},
$iiP:1}
A.j2.prototype={}
A.ih.prototype={
m(a){return"Promise was rejected with a value of `"+(this.a?"undefined":"null")+"`."},
$iaK:1}
A.zd.prototype={
$1(a){var s,r,q,p
if(A.Cf(a))return a
s=this.a
if(s.R(a))return s.h(0,a)
if(t.f.b(a)){r={}
s.j(0,a,r)
for(s=a.ga2(),s=s.gB(s);s.l();){q=s.gp()
r[q]=this.$1(a.h(0,q))}return r}else if(t.e7.b(a)){p=[]
s.j(0,a,p)
B.b.v(p,J.zC(a,this,t.z))
return p}else return a},
$S:91}
A.zg.prototype={
$1(a){return this.a.aM(this.b.i("0/?").a(a))},
$S:23}
A.zh.prototype={
$1(a){if(a==null)return this.a.bp(new A.ih(a===undefined))
return this.a.bp(a)},
$S:23}
A.X.prototype={
h(a,b){var s,r=this
if(!r.dV(b))return null
s=r.c.h(0,r.a.$1(r.$ti.i("X.K").a(b)))
return s==null?null:s.b},
j(a,b,c){var s=this,r=s.$ti
r.i("X.K").a(b)
r.i("X.V").a(c)
if(!s.dV(b))return
s.c.j(0,s.a.$1(b),new A.R(b,c,r.i("R<X.K,X.V>")))},
v(a,b){this.$ti.i("w<X.K,X.V>").a(b).a8(0,new A.lE(this))},
U(a,b,c){return this.c.U(0,b,c)},
R(a){var s=this
if(!s.dV(a))return!1
return s.c.R(s.a.$1(s.$ti.i("X.K").a(a)))},
gag(){var s=this.c,r=A.r(s).i("aC<1,2>"),q=this.$ti.i("R<X.K,X.V>")
return A.f9(new A.aC(s,r),r.F(q).i("1(o.E)").a(new A.lF(this)),r.i("o.E"),q)},
a8(a,b){this.c.a8(0,new A.lG(this,this.$ti.i("~(X.K,X.V)").a(b)))},
gH(a){return this.c.a===0},
gV(a){return this.c.a!==0},
ga2(){var s=this.c,r=A.r(s).i("df<2>"),q=this.$ti.i("X.K")
return A.f9(new A.df(s,r),r.F(q).i("1(o.E)").a(new A.lH(this)),r.i("o.E"),q)},
gk(a){return this.c.a},
m(a){return A.mD(this)},
dV(a){return this.$ti.i("X.K").b(a)},
$iw:1}
A.lE.prototype={
$2(a,b){var s=this.a,r=s.$ti
r.i("X.K").a(a)
r.i("X.V").a(b)
s.j(0,a,b)
return b},
$S(){return this.a.$ti.i("~(X.K,X.V)")}}
A.lF.prototype={
$1(a){var s=this.a.$ti,r=s.i("R<X.C,R<X.K,X.V>>").a(a).b
return new A.R(r.a,r.b,s.i("R<X.K,X.V>"))},
$S(){return this.a.$ti.i("R<X.K,X.V>(R<X.C,R<X.K,X.V>>)")}}
A.lG.prototype={
$2(a,b){var s=this.a.$ti
s.i("X.C").a(a)
s.i("R<X.K,X.V>").a(b)
return this.b.$2(b.a,b.b)},
$S(){return this.a.$ti.i("~(X.C,R<X.K,X.V>)")}}
A.lH.prototype={
$1(a){return this.a.$ti.i("R<X.K,X.V>").a(a).a},
$S(){return this.a.$ti.i("X.K(R<X.K,X.V>)")}}
A.it.prototype={}
A.hC.prototype={
c7(a,b,c,d,e){var s=0,r=A.C(t.cD),q,p=this,o,n,m
var $async$c7=A.D(function(f,g){if(f===1)return A.z(g,r)
for(;;)switch(s){case 0:n=A.Ei(a,b)
if(typeof d=="string")n.sjh(d)
else if(t.j.b(d)){o=t.L.a(J.bt(d,t.S))
n.eT()
n.y=A.Ax(o)}else{o=A.ae('Invalid request body "'+A.b(d)+'".',null)
throw A.f(o)}m=A
s=3
return A.n(p.bm(n),$async$c7)
case 3:q=m.mU(g)
s=1
break
case 1:return A.A(q,r)}})
return A.B($async$c7,r)},
$iAQ:1}
A.eK.prototype={
bs(){if(this.w)throw A.f(A.bn("Can't finalize a finalized Request."))
this.w=!0
return B.aT},
m(a){return this.a+" "+this.b.m(0)}}
A.lw.prototype={
$2(a,b){return A.l(a).toLowerCase()===A.l(b).toLowerCase()},
$S:92}
A.lx.prototype={
$1(a){return B.a.gK(A.l(a).toLowerCase())},
$S:44}
A.ly.prototype={
eP(a,b,c,d,e,f,g){var s=this.b
if(s<100)throw A.f(A.ae("Invalid status code "+s+".",null))
else{s=this.d
if(s!=null&&s<0)throw A.f(A.ae("Invalid content length "+A.b(s)+".",null))}}}
A.hD.prototype={
bm(a){return this.hv(a)},
hv(b5){var s=0,r=A.C(t.hL),q,p=2,o=[],n=[],m=this,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4
var $async$bm=A.D(function(b6,b7){if(b6===1){o.push(b7)
s=p}for(;;)switch(s){case 0:b1=v.G
b2=A.i(new b1.AbortController())
b3=m.c
B.b.q(b3,b2)
b5.hB()
a3=t.oU
a4=new A.cT(null,null,null,null,a3)
a5=a3.c.a(b5.y)
a4.f7().q(0,new A.dv(a5,a3.i("dv<1>")))
a4.eV()
s=3
return A.n(new A.dR(new A.ej(a4,a3.i("ej<1>"))).he(),$async$bm)
case 3:l=b7
p=5
k=b5
j=null
i=!1
h=null
a3=b5.b
a6=a3.m(0)
a4=!J.d2(l)?l:null
a5=t.N
g=A.v(a5,t.K)
f=b5.y.length
e=null
if(f!=null){e=f
J.aJ(g,"content-length",e)}for(a7=b5.r,a7=new A.aC(a7,A.r(a7).i("aC<1,2>")).gB(0);a7.l();){a8=a7.d
a8.toString
d=a8
J.aJ(g,d.a,d.b)}g=A.zc(g)
g.toString
A.i(g)
a7=A.i(b2.signal)
s=8
return A.n(A.d0(A.i(b1.fetch(a6,{method:b5.a,headers:g,body:a4,credentials:"same-origin",redirect:"follow",signal:a7})),t.m),$async$bm)
case 8:c=b7
b=A.a4(A.i(c.headers).get("content-length"))
a=b!=null?A.iq(b,null):null
if(a==null&&b!=null){g=A.DD("Invalid content-length header ["+b+"].",a3)
throw A.f(g)}a0=A.v(a5,a5)
g=A.i(c.headers)
b1=new A.lz(a0)
if(typeof b1=="function")A.a_(A.ae("Attempting to rewrap a JS function.",null))
a9=function(b8,b9){return function(c0,c1,c2){return b8(b9,c0,c1,c2,arguments.length)}}(A.Ga,b1)
a9[$.jV()]=b1
g.forEach(a9)
g=A.G6(b5,c)
b1=A.I(c.status)
a3=a0
a4=a
A.iR(A.l(c.url))
a5=A.l(c.statusText)
g=new A.iH(A.I5(g),b5,b1,a5,a4,a3,!1,!0)
g.eP(b1,a4,a3,!1,!0,a5,b5)
q=g
n=[1]
s=6
break
n.push(7)
s=6
break
case 5:p=4
b4=o.pop()
a1=A.ad(b4)
a2=A.aX(b4)
A.Ci(a1,a2,b5)
n.push(7)
s=6
break
case 4:n=[2]
case 6:p=2
B.b.O(b3,b2)
s=n.pop()
break
case 7:case 1:return A.A(q,r)
case 2:return A.z(o.at(-1),r)}})
return A.B($async$bm,r)}}
A.lz.prototype={
$3(a,b,c){A.l(a)
this.a.j(0,A.l(b).toLowerCase(),a)},
$2(a,b){return this.$3(a,b,null)},
$S:94}
A.xN.prototype={
$1(a){return A.eA(this.a,this.b,t.o1.a(a))},
$S:138}
A.yf.prototype={
$0(){var s=this.a,r=s.a
if(r!=null){s.a=null
r.jq()}},
$S:0}
A.yg.prototype={
$0(){var s=0,r=A.C(t.H),q=1,p=[],o=this,n,m,l,k
var $async$$0=A.D(function(a,b){if(a===1){p.push(b)
s=q}for(;;)switch(s){case 0:q=3
o.a.c=!0
s=6
return A.n(A.d0(A.i(o.b.cancel()),t.X),$async$$0)
case 6:q=1
s=5
break
case 3:q=2
k=p.pop()
n=A.ad(k)
m=A.aX(k)
if(!o.a.b)A.Ci(n,m,o.c)
s=5
break
case 2:s=1
break
case 5:return A.A(null,r)
case 1:return A.z(p.at(-1),r)}})
return A.B($async$$0,r)},
$S:1}
A.dR.prototype={
he(){var s=new A.W($.V,t.jz),r=new A.aD(s,t.iq),q=new A.iZ(new A.lD(r),new Uint8Array(1024))
this.bv(t.nw.a(q.gj9(q)),!0,q.gjn(),r.gfU())
return s}}
A.lD.prototype={
$1(a){return this.a.aM(new Uint8Array(A.xT(t.L.a(a))))},
$S:132}
A.d6.prototype={
m(a){var s=this.b.m(0)
return"ClientException: "+this.a+", uri="+s},
$iaK:1}
A.is.prototype={
gee(){var s,r,q=this
if(q.gb8()==null||!q.gb8().c.a.R("charset"))return q.x
s=q.gb8().c.a.h(0,"charset")
s.toString
r=A.AV(s)
return r==null?A.a_(A.aA('Unsupported encoding "'+s+'".',null,null)):r},
sjh(a){var s,r,q=this,p=t.L.a(q.gee().d6(a))
q.eT()
q.y=A.Ax(p)
s=q.gb8()
if(s==null){p=t.N
q.sb8(A.mF("text","plain",A.h(["charset",q.gee().gbh()],p,p)))}else{p=q.gb8()
if(p!=null){r=p.a
if(r!=="text"){p=r+"/"+p.b
p=p==="application/xml"||p==="application/xml-external-parsed-entity"||p==="application/xml-dtd"||B.a.aE(p,"+xml")}else p=!0}else p=!1
if(p&&!s.c.a.R("charset")){p=t.N
q.sb8(s.jj(A.h(["charset",q.gee().gbh()],p,p)))}}},
gb8(){var s=this.r.h(0,"content-type")
if(s==null)return null
return A.B8(s)},
sb8(a){this.r.j(0,"content-type",a.m(0))},
eT(){if(!this.w)return
throw A.f(A.bn("Can't modify a finalized Request."))}}
A.iu.prototype={}
A.fs.prototype={}
A.iH.prototype={}
A.eN.prototype={}
A.e4.prototype={
jj(a){var s,r
t.lG.a(a)
s=t.N
r=A.E0(this.c,s,s)
r.v(0,a)
return A.mF(this.a,this.b,r)},
m(a){var s=new A.au(""),r=this.a
s.a=r
r+="/"
s.a=r
s.a=r+this.b
r=this.c
r.a.a8(0,r.$ti.i("~(1,2)").a(new A.mI(s)))
r=s.a
return r.charCodeAt(0)==0?r:r}}
A.mG.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this.a,i=new A.n3(null,j),h=$.Di()
i.dw(h)
s=$.Dh()
i.cj(s)
r=i.geq().h(0,0)
r.toString
i.cj("/")
i.cj(s)
q=i.geq().h(0,0)
q.toString
i.dw(h)
p=t.N
o=A.v(p,p)
for(;;){p=i.d=B.a.bx(";",j,i.c)
n=i.e=i.c
m=p!=null
p=m?i.e=i.c=p.gG():n
if(!m)break
p=i.d=h.bx(0,j,p)
i.e=i.c
if(p!=null)i.e=i.c=p.gG()
i.cj(s)
if(i.c!==i.e)i.d=null
p=i.d.h(0,0)
p.toString
i.cj("=")
n=i.d=s.bx(0,j,i.c)
l=i.e=i.c
m=n!=null
if(m){n=i.e=i.c=n.gG()
l=n}else n=l
if(m){if(n!==l)i.d=null
n=i.d.h(0,0)
n.toString
k=n}else k=A.Hy(i)
n=i.d=h.bx(0,j,i.c)
i.e=i.c
if(n!=null)i.e=i.c=n.gG()
o.j(0,p,k)}i.jC()
return A.mF(r,q,o)},
$S:139}
A.mI.prototype={
$2(a,b){var s,r,q
A.l(a)
A.l(b)
s=this.a
s.a+="; "+a+"="
r=$.Df()
r=r.b.test(b)
q=s.a
if(r){s.a=q+'"'
r=A.Av(b,$.Da(),t.jt.a(t.po.a(new A.mH())),null)
s.a=(s.a+=r)+'"'}else s.a=q+b},
$S:142}
A.mH.prototype={
$1(a){return"\\"+A.b(a.h(0,0))},
$S:17}
A.yT.prototype={
$1(a){var s=a.h(0,1)
s.toString
return s},
$S:17}
A.eQ.prototype={
jt(){var s=A.i(v.G.document),r=this.c
r===$&&A.bW()
r=A.L(s.querySelector(r))
r.toString
r=A.Ej(r,null)
return r},
ea(){this.c$.d$.bs()
this.hQ()},
ko(a,b,c){t.l.a(c)
A.i(v.G.console).error("Error while building "+A.bB(a.gN()).m(0)+":\n"+A.b(b)+"\n\n"+c.m(0))}}
A.j_.prototype={}
A.bI.prototype={
skb(a){this.a=t.n2.a(a)},
sjW(a){this.c=t.n2.a(a)},
$ifl:1}
A.hP.prototype={
gaq(){var s=this.d
s===$&&A.bW()
return s},
dP(a){var s,r,q=this,p=B.bR.h(0,a)
if(p==null){s=q.a
if(s==null)s=null
else s=s.gaq() instanceof $.zy()
s=s===!0}else s=!1
if(s){s=q.a
s=s==null?null:s.gaq()
if(s==null)s=A.i(s)
p=A.a4(s.namespaceURI)}s=q.a
r=s==null?null:s.dl(new A.lO(a))
if(r!=null){q.d!==$&&A.hp()
q.d=r
s=A.ig(A.i(r.childNodes))
s=A.S(s,s.$ti.i("o.E"))
q.y$=s
return}s=q.il(a,p)
q.d!==$&&A.hp()
q.d=s},
il(a,b){if(b!=null&&b!=="http://www.w3.org/1999/xhtml")return A.i(A.i(v.G.document).createElementNS(b,a))
return A.i(A.i(v.G.document).createElement(a))},
ku(a,b,c,a0,a1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=this,d=t.lG
d.a(c)
d.a(a0)
t.oq.a(a1)
d=t.N
s=A.c_(d)
r=0
for(;;){q=e.d
q===$&&A.bW()
if(!(r<A.I(A.i(q.attributes).length)))break
s.q(0,A.l(A.L(A.i(q.attributes).item(r)).name));++r}A.lu(q,"id",a)
A.lu(q,"class",b==null||b.length===0?null:b)
if(c==null||c.a===0)p=null
else{p=A.r(c).i("aC<1,2>")
p=A.f9(new A.aC(c,p),p.i("a(o.E)").a(new A.lP()),p.i("o.E"),d).C(0,"; ")}A.lu(q,"style",p)
p=a0==null
if(!p&&a0.a!==0)for(o=new A.aC(a0,A.r(a0).i("aC<1,2>")).gB(0);o.l();){n=o.d
m=n.a
l=n.b
if(m==="value"){n=q instanceof $.D8()
if(n){if(A.l(q.value)!==l)q.value=l
continue}n=q instanceof $.zz()
if(n){if(A.l(q.value)!==l)q.value=l
continue}}else if(m==="checked"){n=q instanceof $.zz()
if(n){k=A.l(q.type)
if("checkbox"===k||"radio"===k){j=l==="true"
if(A.ab(q.checked)!==j){q.checked=j
if(!j&&A.ab(q.hasAttribute("checked")))q.removeAttribute("checked")}continue}}}else if(m==="indeterminate"){n=q instanceof $.zz()
if(n)if(A.l(q.type)==="checkbox"){i=l==="true"
if(A.ab(q.indeterminate)!==i){q.indeterminate=i
if(!i&&A.ab(q.hasAttribute("indeterminate")))q.removeAttribute("indeterminate")}continue}}A.lu(q,m,l)}o=A.E2(["id","class","style"],t.X)
p=p?null:new A.b1(a0,A.r(a0).i("b1<1>"))
if(p!=null)o.v(0,p)
h=s.jx(o)
for(s=h.gB(h);s.l();)q.removeAttribute(s.gp())
s=a1!=null&&a1.a!==0
g=e.e
if(s){if(g==null)g=e.e=A.v(d,t.lL)
d=A.r(g).i("b1<1>")
f=A.zQ(new A.b1(g,d),d.i("o.E"))
a1.a8(0,new A.lQ(e,f,g))
for(d=A.Fs(f,f.r,A.r(f).c),s=d.$ti.c;d.l();){q=d.d
q=g.O(0,q==null?s.a(q):q)
if(q!=null){p=q.c
if(p!=null)p.bc()
q.c=null}}}else if(g!=null){for(d=new A.bJ(g,g.r,g.e,A.r(g).i("bJ<2>"));d.l();){s=d.d
q=s.c
if(q!=null)q.bc()
s.c=null}e.e=null}},
cb(a,b){this.jd(a,b)},
O(a,b){this.eA(b)},
$iBi:1}
A.lO.prototype={
$1(a){var s=a instanceof $.zy()
return s&&A.l(a.tagName).toLowerCase()===this.a},
$S:18}
A.lP.prototype={
$1(a){t.q.a(a)
return a.a+": "+a.b},
$S:42}
A.lQ.prototype={
$2(a,b){var s,r,q
A.l(a)
t.v.a(b)
this.b.O(0,a)
s=this.c
r=s.h(0,a)
if(r!=null)r.sjF(b)
else{q=this.a.d
q===$&&A.bW()
s.j(0,a,A.DQ(q,a,b))}},
$S:71}
A.hQ.prototype={
gaq(){var s=this.d
s===$&&A.bW()
return s},
dP(a){var s=this,r=s.a,q=r==null?null:r.dl(new A.lR())
if(q!=null){s.d!==$&&A.hp()
s.d=q
if(A.a4(q.textContent)!==a)q.textContent=a
return}r=A.i(new v.G.Text(a))
s.d!==$&&A.hp()
s.d=r},
cb(a,b){throw A.f(A.ai("Text nodes cannot have children attached to them."))},
O(a,b){throw A.f(A.ai(u.x))},
dl(a){t.bD.a(a)
return null},
bs(){},
$iBk:1}
A.lR.prototype={
$1(a){var s=a instanceof $.D9()
return s},
$S:18}
A.bH.prototype={
gbK(){var s=this.f
if(s!=null){if(s instanceof A.bH)return s.gcn()
return s.gaq()}return null},
gcn(){var s=this.r
if(s!=null){if(s instanceof A.bH)return s.gcn()
return s.gaq()}return null},
cb(a,b){var s=this,r=s.gbK()
s.e6(a,b,r==null?null:A.L(r.previousSibling))
if(b==null)s.f=a
if(b==s.r)s.r=a},
jV(a,b,c){var s,r,q,p,o=this.gbK()
if(o==null)return
s=A.L(o.previousSibling)
if((s==null?c==null:s===c)&&A.L(o.parentNode)===b)return
r=this.gcn()
q=c==null?A.L(A.i(b.childNodes).item(0)):A.L(c.nextSibling)
for(;r!=null;q=r,r=p){p=r!==this.gbK()?A.L(r.previousSibling):null
A.i(b.insertBefore(r,q))}},
kl(a){var s,r,q,p,o=this
if(o.gbK()==null)return
s=o.gcn()
for(r=o.d,q=null;s!=null;q=s,s=p){p=s!==o.gbK()?A.L(s.previousSibling):null
A.i(r.insertBefore(s,q))}o.e=!1},
O(a,b){var s=this
if(b===s.f)s.f=b.c
if(b===s.r)s.r=b.b
if(!s.e)s.eA(b)
else s.a.O(0,b)},
bs(){this.e=!0},
$iBj:1,
gaq(){return this.d}}
A.iv.prototype={
cb(a,b){var s=this.e
s===$&&A.bW()
this.e6(a,b,s)},
O(a,b){this.eA(b)},
gaq(){return this.d}}
A.ck.prototype={
gfP(){var s=this
if(s instanceof A.bH&&s.e)return t.mV.a(s.a).gfP()
return s.gaq()},
dv(a){var s,r=this
if(a instanceof A.bH){s=a.gcn()
if(s!=null)return s
else return r.dv(a.b)}if(a!=null)return a.gaq()
if(r instanceof A.bH&&r.e)return t.mV.a(r.a).dv(r.b)
return null},
e6(a,b,c){var s,r,q,p,o,n,m,l,k=this
a.skb(k)
s=k.gfP()
o=k.dv(b)
r=o==null?c:o
n=a instanceof A.bH
if(n&&a.e){a.jV(k,s,r)
return}try{q=a.gaq()
m=A.L(q.previousSibling)
l=r
if(m==null?l==null:m===l){m=A.L(q.parentNode)
l=s
l=m==null?l==null:m===l
m=l}else m=!1
if(m)return
if(r==null)A.i(s.insertBefore(q,A.L(A.i(s.childNodes).item(0))))
else A.i(s.insertBefore(q,A.L(r.nextSibling)))
if(n)a.gbK()
n=b==null
p=n?null:b.c
a.b=b
if(!n)b.c=a
a.sjW(p)
n=p
if(n!=null)n.b=a}finally{a.bs()}},
jd(a,b){return this.e6(a,b,null)},
eA(a){var s,r
if(a instanceof A.bH&&a.e)a.kl(this)
else A.i(this.gaq().removeChild(a.gaq()))
s=a.b
r=a.c
if(s!=null)s.c=r
if(r!=null)r.b=s
a.a=a.c=a.b=null}}
A.cg.prototype={
dl(a){var s,r,q,p
t.bD.a(a)
s=this.y$
r=s.length
if(r!==0)for(q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
if(a.$1(p)){B.b.O(this.y$,p)
return p}}return null},
bs(){var s,r,q,p
for(s=this.y$,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q){p=s[q]
A.i(A.L(p.parentNode).removeChild(p))}B.b.ac(this.y$)}}
A.hS.prototype={
hV(a,b,c){var s=t.gX
this.c=A.BC(a,this.a,s.i("~(1)?").a(new A.lX(this)),!1,s.c)},
sjF(a){this.b=t.v.a(a)}}
A.lX.prototype={
$1(a){this.a.b.$1(a)},
$S:3}
A.j8.prototype={}
A.j9.prototype={}
A.ja.prototype={}
A.jb.prototype={}
A.ju.prototype={}
A.jv.prototype={}
A.ir.prototype={
bF(a){var s,r,q,p,o=A.c([],t.i)
for(s=A.GQ(this.c,A.GP(a)),r=s.$ti,s=new A.dE(s.a(),r.i("dE<1>")),q=t.mf,r=r.c;s.l();){p=s.b
if(p==null)p=r.a(p)
o.push(new A.h0(p,new A.bo(p,q)))}return new A.dd(o,null)}}
A.h0.prototype={
bq(){var s=($.b0+1)%16777215
$.b0=s
return new A.jt(null,!1,!1,s,this,B.H)}}
A.jt.prototype={
gN(){return t.pj.a(A.O.prototype.gN.call(this))},
b4(a){this.hL(t.pj.a(a))},
bH(){var s,r=this.CW.d$
r.toString
s=new A.jc(t.pj.a(A.O.prototype.gN.call(this)).b)
s.a=r
return s},
bz(a){}}
A.jc.prototype={
cb(a,b){throw A.f(A.ai("Raw nodes cannot have children attached to them."))},
O(a,b){throw A.f(A.ai(u.x))},
bs(){},
dl(a){t.bD.a(a)
return null},
gaq(){return this.d}}
A.o8.prototype={}
A.j0.prototype={
m(a){return"Color("+this.a+")"}}
A.jE.prototype={}
A.nQ.prototype={}
A.hb.prototype={
P(a,b){var s,r,q,p=this
if(b==null)return!1
s=!0
if(p!==b){r=p.b
if(r===0)q=b instanceof A.hb&&b.b===0
else q=!1
if(!q)s=b instanceof A.hb&&A.bB(p)===A.bB(b)&&p.a===b.a&&r===b.b}return s},
gK(a){var s=this.b
return s===0?0:A.cm(this.a,s,B.m,B.m)}}
A.tm.prototype={}
A.x1.prototype={}
A.iJ.prototype={}
A.iK.prototype={}
A.jA.prototype={
gkj(){var s=t.N,r=A.v(s,s)
s=A.Gk(A.h(["",A.B9(2)+"em"],s,s),"padding")
r.v(0,s)
r.j(0,"color","yellow")
s=A.B9(1)
r.j(0,"font-size",s+"rem")
r.j(0,"background-color","red")
return r}}
A.xU.prototype={
$2(a,b){var s
A.l(a)
A.l(b)
s=a.length!==0?"-"+a:""
return new A.R(this.a+s,b,t.q)},
$S:151}
A.jB.prototype={}
A.hw.prototype={}
A.iW.prototype={}
A.fo.prototype={
b9(){return"SchedulerPhase."+this.b}}
A.ix.prototype={
hs(a){var s=t.M
A.zs(s.a(new A.mW(this,s.a(a))))},
ea(){this.f9()},
f9(){var s,r=this.b$,q=A.S(r,t.M)
B.b.ac(r)
for(r=q.length,s=0;s<q.length;q.length===r||(0,A.p)(q),++s)q[s].$0()}}
A.mW.prototype={
$0(){var s=this.a,r=t.M.a(this.b)
s.a$=B.cL
r.$0()
s.a$=B.cM
s.f9()
s.a$=B.aI
return null},
$S:0}
A.hE.prototype={
ht(a){var s=this
if(a.ax){s.e=!0
return}if(!s.b){a.r.hs(s.gkf())
s.b=!0}B.b.q(s.a,a)
a.ax=!0},
dh(a){return this.jQ(t.mY.a(a))},
jQ(a){var s=0,r=A.C(t.H),q=1,p=[],o=[],n
var $async$dh=A.D(function(b,c){if(b===1){p.push(c)
s=q}for(;;)switch(s){case 0:q=2
n=a.$0()
s=n instanceof A.W?5:6
break
case 5:s=7
return A.n(n,$async$dh)
case 7:case 6:o.push(4)
s=3
break
case 2:o=[1]
case 3:q=1
s=o.pop()
break
case 4:return A.A(null,r)
case 1:return A.z(p.at(-1),r)}})
return A.B($async$dh,r)},
ey(a,b){return this.kh(a,t.M.a(b))},
kh(a,b){var s=0,r=A.C(t.H),q=this
var $async$ey=A.D(function(c,d){if(c===1)return A.z(d,r)
for(;;)switch(s){case 0:q.c=!0
a.cI(null,new A.cK(null,0))
a.aA()
t.M.a(new A.lA(q,b)).$0()
return A.A(null,r)}})
return A.B($async$ey,r)},
kg(){var s,r,q,p,o,n,m,l,k,j,i,h=this
try{n=h.a
B.b.aJ(n,A.An())
h.e=!1
s=n.length
r=0
for(;;){m=r
l=s
if(typeof m!=="number")return m.hr()
if(typeof l!=="number")return A.jN(l)
if(!(m<l))break
q=B.b.h(n,r)
try{q.cu()
q.toString}catch(k){p=A.ad(k)
n=A.b(p)
A.HV("Error on rebuilding component: "+n)
throw k}m=r
if(typeof m!=="number")return m.cC()
r=m+1
m=s
l=n.length
if(typeof m!=="number")return m.hr()
if(!(m<l)){m=h.e
m.toString}else m=!0
if(m){B.b.aJ(n,A.An())
m=h.e=!1
j=n.length
s=j
for(;;){l=r
if(typeof l!=="number")return l.aI()
if(l>0){l=r
if(typeof l!=="number")return l.bX();--l
if(l>>>0!==l||l>=j)return A.e(n,l)
l=n[l].at}else l=m
if(!l)break
l=r
if(typeof l!=="number")return l.bX()
r=l-1}}}}finally{for(n=h.a,m=n.length,i=0;i<m;++i){o=n[i]
o.ax=!1}B.b.ac(n)
h.e=null
h.dh(h.d.giY())
h.b=!1}}}
A.lA.prototype={
$0(){this.a.c=!1
this.b.$0()},
$S:0}
A.eL.prototype={
cq(a,b){this.cI(a,b)},
aA(){this.cu()
this.dB()},
bV(a){return!0},
bO(){var s,r,q,p,o,n,m=this,l=null,k=null
try{k=m.fS()}catch(q){s=A.ad(q)
r=A.aX(q)
k=new A.cJ("div",l,B.b4,l,l,A.c([new A.ee("Error on building component: "+A.b(s),l)],t.i),l)
m.r.ko(m,s,r)}finally{m.at=!1}p=m.cy
o=k
n=m.c
n.toString
m.cy=m.cA(p,o,n)},
b5(a){var s
t.p9.a(a)
s=this.cy
if(s!=null)a.$1(s)}}
A.cJ.prototype={
bq(){var s=A.hU(t.R),r=($.b0+1)%16777215
$.b0=r
return new A.hO(null,!1,!1,s,r,this,B.H)}}
A.hO.prototype={
gN(){return t.J.a(A.O.prototype.gN.call(this))},
e8(){var s=t.J.a(A.O.prototype.gN.call(this))
return s.w},
e2(){var s,r,q,p,o=this
o.hD()
s=o.z
if(s!=null){r=s.R(B.aN)
q=s}else{q=null
r=!1}if(r){p=A.DR(t.ha,t.a3)
p.v(0,q)
o.ry=p.O(0,B.aN)
o.z=p
return}o.ry=null},
b4(a){this.hP(t.J.a(a))},
cF(a){var s=this,r=t.J
r.a(a)
r.a(A.O.prototype.gN.call(s))
return r.a(A.O.prototype.gN.call(s)).d!=a.d||r.a(A.O.prototype.gN.call(s)).e!=a.e||r.a(A.O.prototype.gN.call(s)).f!=a.f||r.a(A.O.prototype.gN.call(s)).r!=a.r},
bH(){var s,r,q=this.CW.d$
q.toString
s=t.J.a(A.O.prototype.gN.call(this))
r=new A.hP(A.c([],t.W))
r.a=q
r.dP(s.b)
this.bz(r)
return r},
bz(a){var s,r,q,p=this
t.bY.a(a)
s=t.J
s.a(A.O.prototype.gN.call(p))
r=s.a(A.O.prototype.gN.call(p))
q=s.a(A.O.prototype.gN.call(p)).e
q=q==null?null:q.gkj()
a.ku(null,r.d,q,s.a(A.O.prototype.gN.call(p)).f,s.a(A.O.prototype.gN.call(p)).r)}}
A.ee.prototype={
bq(){var s=($.b0+1)%16777215
$.b0=s
return new A.iM(null,!1,!1,s,this,B.H)}}
A.iM.prototype={
gN(){return t.oI.a(A.O.prototype.gN.call(this))},
cF(a){var s=t.oI
s.a(a)
return s.a(A.O.prototype.gN.call(this)).b!==a.b},
bH(){var s,r,q=this.CW.d$
q.toString
s=t.oI.a(A.O.prototype.gN.call(this))
r=new A.hQ()
r.a=q
r.dP(s.b)
return r},
bz(a){var s,r
t.e8.a(a)
s=t.oI.a(A.O.prototype.gN.call(this)).b
r=a.d
r===$&&A.bW()
if(A.a4(r.textContent)!==s)r.textContent=s}}
A.dd.prototype={
bq(){var s=A.hU(t.R),r=($.b0+1)%16777215
$.b0=r
return new A.ji(null,!1,!1,s,r,this,B.H)}}
A.ji.prototype={
e8(){var s=this.f
s.toString
return t.gF.a(s).b},
bH(){var s,r,q=this.CW.d$
q.toString
s=t.W
r=new A.bH(A.i(A.i(v.G.document).createDocumentFragment()),A.c([],s))
r.a=q
q=t.fh.b(q)?q.y$:A.c([],s)
r.y$=q
return r},
bz(a){t.mj.a(a)}}
A.hJ.prototype={
e7(a){var s=0,r=A.C(t.H),q=this,p,o,n
var $async$e7=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:o=q.c$
n=o==null?null:o.w
if(n==null)n=new A.hE(A.c([],t.il),new A.jn(A.hU(t.R)))
p=A.FF(new A.h2(a,q.jt(),null))
p.r=q
p.w=n
q.c$=p
n.ey(p,q.gjr())
return A.A(null,r)}})
return A.B($async$e7,r)}}
A.h2.prototype={
bq(){var s=A.hU(t.R),r=($.b0+1)%16777215
$.b0=r
return new A.h3(null,!1,!1,s,r,this,B.H)}}
A.h3.prototype={
e8(){var s=this.f
s.toString
return A.c([t.cf.a(s).b],t.i)},
bH(){var s=this.f
s.toString
return t.cf.a(s).c},
bz(a){}}
A.a6.prototype={}
A.em.prototype={
b9(){return"_ElementLifecycle."+this.b}}
A.O.prototype={
P(a,b){if(b==null)return!1
return this===b},
gK(a){return this.d},
gN(){var s=this.f
s.toString
return s},
cA(a,b,c){var s,r,q,p=this
if(b==null){if(a!=null)p.fV(a)
return null}if(a!=null)if(a.f===b){s=a.c.P(0,c)
if(!s)p.hf(a,c)
r=a}else{s=A.lK(a.gN(),b)
if(s){s=a.c.P(0,c)
if(!s)p.hf(a,c)
q=a.gN()
a.b4(b)
a.ci(q)
r=a}else{p.fV(a)
r=p.h_(b,c)}}else r=p.h_(b,c)
return r},
kv(a4,a5,a6){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2=this,a3=null
t.jB.a(a4)
t.kT.a(a5)
s=new A.lT(t.an.a(a6))
r=new A.lU()
q=J.a8(a4)
if(q.gk(a4)<=1&&a5.length<=1){p=a2.cA(s.$1(A.a0(a4,t.R)),A.a0(a5,t.aI),new A.cK(a3,0))
q=A.c([],t.il)
if(p!=null)q.push(p)
return q}o=a5.length-1
n=q.gk(a4)-1
m=q.gk(a4)
l=a5.length
k=m===l?a4:A.bc(l,a3,!0,t.c_)
m=J.bs(k)
j=a3
i=0
h=0
for(;;){if(!(h<=n&&i<=o))break
g=s.$1(q.h(a4,h))
if(!(i<a5.length))return A.e(a5,i)
f=a5[i]
if(g==null||!A.lK(g.gN(),f))break
l=a2.cA(g,f,r.$2(i,j))
l.toString
m.j(k,i,l);++i;++h
j=l}for(;;){l=h<=n
if(!(l&&i<=o))break
g=s.$1(q.h(a4,n))
if(!(o>=0&&o<a5.length))return A.e(a5,o)
f=a5[o]
if(g==null||!A.lK(g.gN(),f))break;--n;--o}e=a3
if(i<=o&&l){l=t.er
d=A.v(l,t.aI)
for(c=i;c<=o;){if(!(c<a5.length))return A.e(a5,c)
f=a5[c]
b=f.a
if(b!=null)d.j(0,b,f);++c}if(d.a!==0){e=A.v(l,t.R)
for(a=h;a<=n;){g=s.$1(q.h(a4,a))
if(g!=null){b=g.gN().a
if(b!=null){f=d.h(0,b)
if(f!=null&&A.lK(g.gN(),f))e.j(0,b,g)}}++a}}}for(l=e==null,a0=!l;i<=o;j=a1){if(h<=n){g=s.$1(q.h(a4,h))
if(g!=null){b=g.gN().a
if(b==null||!a0||!e.R(b)){g.a=null
g.c.a=null
a1=a2.w.d
if(g.x===B.R){g.cg()
g.bI()
g.b5(A.z3())}a1.a.q(0,g)}}++h}if(!(i<a5.length))return A.e(a5,i)
f=a5[i]
b=f.a
if(b!=null)g=l?a3:e.h(0,b)
else g=a3
a1=a2.cA(g,f,r.$2(i,j))
a1.toString
m.j(k,i,a1);++i}while(h<=n){g=s.$1(q.h(a4,h))
if(g!=null){b=g.gN().a
if(b==null||!a0||!e.R(b)){g.a=null
g.c.a=null
l=a2.w.d
if(g.x===B.R){g.cg()
g.bI()
g.b5(A.z3())}l.a.q(0,g)}}++h}o=a5.length-1
n=q.gk(a4)-1
for(;;){if(!(h<=n&&i<=o))break
g=q.h(a4,h)
if(!(i<a5.length))return A.e(a5,i)
l=a2.cA(g,a5[i],r.$2(i,j))
l.toString
m.j(k,i,l);++i;++h
j=l}return m.cd(k,t.R)},
cq(a,b){var s,r,q=this
q.a=a
s=t.fX
if(s.b(a))r=a
else r=a==null?null:a.CW
q.CW=r
q.c=b
if(s.b(q))b.a=q
q.x=B.R
s=a!=null
if(s){r=a.e
r.toString;++r}else r=1
q.e=r
if(s){s=a.w
s.toString
q.w=s
s=a.r
s.toString
q.r=s}q.gN()
q.e2()
q.j_()
q.je()},
aA(){},
b4(a){if(this.bV(a))this.at=!0
this.f=a},
ci(a){if(this.at)this.cu()},
hf(a,b){new A.lV(b).$1(a)},
ds(a){this.c=a
if(t.fX.b(this))a.a=this},
h_(a,b){var s=a.bq()
s.cq(this,b)
s.aA()
return s},
fV(a){var s
a.a=null
a.c.a=null
s=this.w.d
if(a.x===B.R){a.cg()
a.bI()
a.b5(A.z3())}s.a.q(0,a)},
bI(){var s,r,q=this,p=q.Q
if(p!=null&&p.a!==0)for(s=A.r(p),p=new A.cF(p,p.dM(),s.i("cF<1>")),s=s.c;p.l();){r=p.d;(r==null?s.a(r):r).kE(q)}q.z=null
q.x=B.eo},
eF(){var s=this
s.gN()
s.Q=s.f=s.CW=null
s.x=B.ep},
e2(){var s=this.a
this.z=s==null?null:s.z},
j_(){var s=this.a
this.y=s==null?null:s.y},
je(){var s=this.a
this.b=s==null?null:s.b},
jT(){var s=this
if(s.x!==B.R)return
if(s.at)return
s.at=!0
s.w.ht(s)},
cu(){var s=this
if(s.x!==B.R||!s.at)return
s.w.toString
s.bO()
s.d4()},
d4(){var s,r,q=this.Q
if(q!=null&&q.a!==0)for(s=A.r(q),q=new A.cF(q,q.dM(),s.i("cF<1>")),s=s.c;q.l();){r=q.d;(r==null?s.a(r):r).kF(this)}},
cg(){this.b5(new A.lS())},
$ib8:1}
A.lT.prototype={
$1(a){return a!=null&&this.a.t(0,a)?null:a},
$S:156}
A.lU.prototype={
$2(a,b){return new A.cK(b,a)},
$S:65}
A.lV.prototype={
$1(a){var s
a.ds(this.a)
if(!t.fX.b(a)){s={}
s.a=null
a.b5(new A.lW(s,this))}},
$S:14}
A.lW.prototype={
$1(a){this.a.a=a
this.b.$1(a)},
$S:14}
A.lS.prototype={
$1(a){a.cg()},
$S:14}
A.cK.prototype={
P(a,b){if(b==null)return!1
if(J.zB(b)!==A.bB(this))return!1
return b instanceof A.cK&&this.c===b.c&&J.j(this.b,b.b)},
gK(a){return A.cm(this.c,this.b,B.m,B.m)}}
A.jn.prototype={
fI(a){a.b5(new A.wc(this))
a.eF()},
iZ(){var s,r,q=this.a,p=A.S(q,A.r(q).c)
B.b.aJ(p,A.An())
q.ac(0)
for(q=A.F(p).i("cq<1>"),s=new A.cq(p,q),s=new A.T(s,s.gk(0),q.i("T<Q.E>")),q=q.i("Q.E");s.l();){r=s.d
this.fI(r==null?q.a(r):r)}}}
A.wc.prototype={
$1(a){this.a.fI(a)},
$S:14}
A.e0.prototype={}
A.i7.prototype={}
A.bo.prototype={
P(a,b){if(b==null)return!1
return J.zB(b)===A.bB(this)&&this.$ti.b(b)&&b.a===this.a},
gK(a){return A.Ba([A.bB(this),this.a])},
m(a){var s=this.$ti,r=s.c,q=this.a,p=A.b7(r)===B.cY?"<'"+A.b(q)+"'>":"<"+A.b(q)+">"
if(A.bB(this)===A.b7(s))return"["+p+"]"
return"["+A.b7(r).m(0)+" "+p+"]"}}
A.f5.prototype={
cq(a,b){this.cI(a,b)},
aA(){this.cu()
this.dB()},
bV(a){return!1},
bO(){this.at=!1},
b5(a){t.p9.a(a)}}
A.fb.prototype={
cq(a,b){this.cI(a,b)},
aA(){this.cu()
this.dB()},
bV(a){return!0},
bO(){var s,r,q,p=this
p.at=!1
s=p.e8()
r=p.cy
if(r==null)r=A.c([],t.il)
q=p.db
p.cy=p.kv(r,s,q)
q.ac(0)},
b5(a){var s,r,q,p
t.p9.a(a)
s=this.cy
if(s!=null)for(r=J.a3(s),q=this.db;r.l();){p=r.gp()
if(!q.t(0,p))a.$1(p)}}}
A.e5.prototype={
aA(){var s=this
if(s.d$==null)s.d$=s.bH()
s.hO()},
d4(){this.eM()
if(!this.f$)this.d_()},
b4(a){if(this.cF(a))this.e$=!0
this.dD(a)},
ci(a){var s,r=this
if(r.e$){r.e$=!1
s=r.d$
s.toString
r.bz(s)}r.dC(a)},
ds(a){this.eN(a)
this.d_()}}
A.e3.prototype={
aA(){var s=this
if(s.d$==null)s.d$=s.bH()
s.hK()},
d4(){this.eM()
if(!this.f$)this.d_()},
b4(a){if(this.cF(a))this.e$=!0
this.dD(a)},
ci(a){var s,r=this
if(r.e$){r.e$=!1
s=r.d$
s.toString
r.bz(s)}r.dC(a)},
ds(a){this.eN(a)
this.d_()}}
A.bx.prototype={
cF(a){return!0},
d_(){var s,r,q,p=this,o=p.CW
if(o==null)s=null
else{o=o.d$
o.toString
s=o}if(s!=null){o=p.c.b
r=o==null?null:o.c.a
o=p.d$
o.toString
if(r==null)q=null
else{q=r.d$
q.toString}s.cb(o,q)}p.f$=!0},
cg(){var s,r=this.CW
if(r==null)s=null
else{r=r.d$
r.toString
s=r}if(s!=null){r=this.d$
r.toString
s.O(0,r)}this.f$=!1}}
A.cv.prototype={
bq(){var s=this.d3(),r=($.b0+1)%16777215
$.b0=r
r=new A.iE(s,r,this,B.H)
s.c=r
s.sf1(this)
return r}}
A.b2.prototype={
cm(){},
ec(a){A.r(this).i("b2.T").a(a)},
ab(a){t.M.a(a).$0()
this.c.jT()},
d5(){},
sf1(a){this.a=A.r(this).i("b2.T?").a(a)}}
A.iE.prototype={
fS(){return this.ry.bF(this)},
aA(){var s=this
if(s.w.c)s.ry.toString
s.iv()
s.eK()},
iv(){try{this.ry.cm()}finally{}this.ry.toString},
bO(){var s=this
s.w.toString
if(s.x1){s.ry.toString
s.x1=!1}s.eL()},
bV(a){var s
t.mi.a(a)
s=this.ry
s.toString
A.r(s).i("b2.T").a(a)
return!0},
b4(a){t.mi.a(a)
this.dD(a)
this.ry.sf1(a)},
ci(a){t.mi.a(a)
try{this.ry.ec(a)}finally{}this.dC(a)},
bI(){this.ry.toString
this.hE()},
eF(){var s=this
s.hF()
s.ry.d5()
s.ry=s.ry.c=null}}
A.ec.prototype={
bq(){var s=($.b0+1)%16777215
$.b0=s
return new A.iF(s,this,B.H)}}
A.iF.prototype={
gN(){return t.ft.a(A.O.prototype.gN.call(this))},
aA(){if(this.w.c)this.r.toString
this.eK()},
bV(a){t.ft.a(A.O.prototype.gN.call(this))
return!0},
fS(){return t.ft.a(A.O.prototype.gN.call(this)).bF(this)},
bO(){this.w.toString
this.eL()}}
A.lL.prototype={
j8(a){var s,r,q=t.o
A.Cp("absolute",A.c([a,null,null,null,null,null,null,null,null,null,null,null,null,null,null],q))
s=this.a
s=s.ar(a)>0&&!s.bg(a)
if(s)return a
s=A.Cw()
r=A.c([s,a,null,null,null,null,null,null,null,null,null,null,null,null,null,null],q)
A.Cp("join",r)
return this.jN(new A.fy(r,t.lS))},
jN(a){var s,r,q,p,o,n,m,l,k,j
t.bq.a(a)
for(s=a.$ti,r=s.i("u(o.E)").a(new A.lM()),q=a.gB(0),s=new A.cz(q,r,s.i("cz<o.E>")),r=this.a,p=!1,o=!1,n="";s.l();){m=q.gp()
if(r.bg(m)&&o){l=A.ik(m,r)
k=n.charCodeAt(0)==0?n:n
n=B.a.u(k,0,r.bQ(k,!0))
l.b=n
if(r.cr(n))B.b.j(l.e,0,r.gbA())
n=l.m(0)}else if(r.ar(m)>0){o=!r.bg(m)
n=m}else{j=m.length
if(j!==0){if(0>=j)return A.e(m,0)
j=r.eb(m[0])}else j=!1
if(!j)if(p)n+=r.gbA()
n+=m}p=r.cr(m)}return n.charCodeAt(0)==0?n:n},
av(a,b){var s=A.ik(b,this.a),r=s.d,q=A.F(r),p=q.i("t<1>")
r=A.S(new A.t(r,q.i("u(1)").a(new A.lN()),p),p.i("o.E"))
s.skd(r)
r=s.b
if(r!=null)B.b.jL(s.d,0,r)
return s.d},
eu(a){var s
if(!this.iC(a))return a
s=A.ik(a,this.a)
s.es()
return s.m(0)},
iC(a){var s,r,q,p,o,n,m,l=this.a,k=l.ar(a)
if(k!==0){if(l===$.jW())for(s=a.length,r=0;r<k;++r){if(!(r<s))return A.e(a,r)
if(a.charCodeAt(r)===47)return!0}q=k
p=47}else{q=0
p=null}for(s=a.length,r=q,o=null;r<s;++r,o=p,p=n){if(!(r>=0))return A.e(a,r)
n=a.charCodeAt(r)
if(l.aZ(n)){if(l===$.jW()&&n===47)return!0
if(p!=null&&l.aZ(p))return!0
if(p===46)m=o==null||o===46||l.aZ(o)
else m=!1
if(m)return!0}}if(p==null)return!0
if(l.aZ(p))return!0
if(p===46)l=o==null||l.aZ(o)||o===46
else l=!1
if(l)return!0
return!1},
kk(a){var s,r,q,p,o,n,m,l=this,k='Unable to find a path to "',j=l.a,i=j.ar(a)
if(i<=0)return l.eu(a)
s=A.Cw()
if(j.ar(s)<=0&&j.ar(a)>0)return l.eu(a)
if(j.ar(a)<=0||j.bg(a))a=l.j8(a)
if(j.ar(a)<=0&&j.ar(s)>0)throw A.f(A.Bb(k+a+'" from "'+s+'".'))
r=A.ik(s,j)
r.es()
q=A.ik(a,j)
q.es()
i=r.d
p=i.length
if(p!==0){if(0>=p)return A.e(i,0)
i=i[0]==="."}else i=!1
if(i)return q.m(0)
i=r.b
p=q.b
if(i!=p)i=i==null||p==null||!j.ew(i,p)
else i=!1
if(i)return q.m(0)
for(;;){i=r.d
p=i.length
o=!1
if(p!==0){n=q.d
m=n.length
if(m!==0){if(0>=p)return A.e(i,0)
i=i[0]
if(0>=m)return A.e(n,0)
n=j.ew(i,n[0])
i=n}else i=o}else i=o
if(!i)break
B.b.dk(r.d,0)
B.b.dk(r.e,1)
B.b.dk(q.d,0)
B.b.dk(q.e,1)}i=r.d
p=i.length
if(p!==0){if(0>=p)return A.e(i,0)
i=i[0]===".."}else i=!1
if(i)throw A.f(A.Bb(k+a+'" from "'+s+'".'))
i=t.N
B.b.eo(q.d,0,A.bc(p,"..",!1,i))
B.b.j(q.e,0,"")
B.b.eo(q.e,1,A.bc(r.d.length,j.gbA(),!1,i))
j=q.d
i=j.length
if(i===0)return"."
if(i>1&&B.b.ga5(j)==="."){B.b.hb(q.d)
j=q.e
if(0>=j.length)return A.e(j,-1)
j.pop()
if(0>=j.length)return A.e(j,-1)
j.pop()
B.b.q(j,"")}q.b=""
q.hc()
return q.m(0)},
h9(a){var s,r,q=this,p=A.Cg(a)
if(p.gan()==="file"&&q.a===$.hr())return p.m(0)
else if(p.gan()!=="file"&&p.gan()!==""&&q.a!==$.hr())return p.m(0)
s=q.eu(q.a.ev(A.Cg(p)))
r=q.kk(s)
return q.av(0,r).length>q.av(0,s).length?s:r}}
A.lM.prototype={
$1(a){return A.l(a)!==""},
$S:7}
A.lN.prototype={
$1(a){return A.l(a).length!==0},
$S:7}
A.yr.prototype={
$1(a){A.a4(a)
return a==null?"null":'"'+a+'"'},
$S:75}
A.dX.prototype={
hq(a){var s,r=this.ar(a)
if(r>0)return B.a.u(a,0,r)
if(this.bg(a)){if(0>=a.length)return A.e(a,0)
s=a[0]}else s=null
return s},
ew(a,b){return a===b}}
A.mN.prototype={
hc(){var s,r,q=this
for(;;){s=q.d
if(!(s.length!==0&&B.b.ga5(s)===""))break
B.b.hb(q.d)
s=q.e
if(0>=s.length)return A.e(s,-1)
s.pop()}s=q.e
r=s.length
if(r!==0)B.b.j(s,r-1,"")},
es(){var s,r,q,p,o,n,m=this,l=A.c([],t.s)
for(s=m.d,r=s.length,q=0,p=0;p<s.length;s.length===r||(0,A.p)(s),++p){o=s[p]
if(!(o==="."||o===""))if(o===".."){n=l.length
if(n!==0){if(0>=n)return A.e(l,-1)
l.pop()}else ++q}else B.b.q(l,o)}if(m.b==null)B.b.eo(l,0,A.bc(q,"..",!1,t.N))
if(l.length===0&&m.b==null)B.b.q(l,".")
m.d=l
s=m.a
m.e=A.bc(l.length+1,s.gbA(),!0,t.N)
r=m.b
if(r==null||l.length===0||!s.cr(r))B.b.j(m.e,0,"")
r=m.b
if(r!=null&&s===$.jW())m.b=A.a9(r,"/","\\")
m.hc()},
m(a){var s,r,q,p,o,n=this.b
n=n!=null?n:""
for(s=this.d,r=s.length,q=this.e,p=q.length,o=0;o<r;++o){if(!(o<p))return A.e(q,o)
n=n+q[o]+s[o]}n+=B.b.ga5(q)
return n.charCodeAt(0)==0?n:n},
skd(a){this.d=t.a.a(a)}}
A.il.prototype={
m(a){return"PathException: "+this.a},
$iaK:1}
A.n4.prototype={
m(a){return this.gbh()}}
A.io.prototype={
eb(a){return B.a.t(a,"/")},
aZ(a){return a===47},
cr(a){var s,r=a.length
if(r!==0){s=r-1
if(!(s>=0))return A.e(a,s)
s=a.charCodeAt(s)!==47
r=s}else r=!1
return r},
bQ(a,b){var s=a.length
if(s!==0){if(0>=s)return A.e(a,0)
s=a.charCodeAt(0)===47}else s=!1
if(s)return 1
return 0},
ar(a){return this.bQ(a,!1)},
bg(a){return!1},
ev(a){var s
if(a.gan()===""||a.gan()==="file"){s=a.gaG()
return A.Ac(s,0,s.length,B.t,!1)}throw A.f(A.ae("Uri "+a.m(0)+" must have scheme 'file:'.",null))},
gbh(){return"posix"},
gbA(){return"/"}}
A.iS.prototype={
eb(a){return B.a.t(a,"/")},
aZ(a){return a===47},
cr(a){var s,r=a.length
if(r===0)return!1
s=r-1
if(!(s>=0))return A.e(a,s)
if(a.charCodeAt(s)!==47)return!0
return B.a.aE(a,"://")&&this.ar(a)===r},
bQ(a,b){var s,r,q,p=a.length
if(p===0)return 0
if(0>=p)return A.e(a,0)
if(a.charCodeAt(0)===47)return 1
for(s=0;s<p;++s){r=a.charCodeAt(s)
if(r===47)return 0
if(r===58){if(s===0)return 0
q=B.a.aY(a,"/",B.a.Y(a,"//",s+1)?s+3:s)
if(q<=0)return p
if(!b||p<q+3)return q
if(!B.a.E(a,"file://"))return q
p=A.Cx(a,q+1)
return p==null?q:p}}return 0},
ar(a){return this.bQ(a,!1)},
bg(a){var s=a.length
if(s!==0){if(0>=s)return A.e(a,0)
s=a.charCodeAt(0)===47}else s=!1
return s},
ev(a){return a.m(0)},
gbh(){return"url"},
gbA(){return"/"}}
A.iU.prototype={
eb(a){return B.a.t(a,"/")},
aZ(a){return a===47||a===92},
cr(a){var s,r=a.length
if(r===0)return!1
s=r-1
if(!(s>=0))return A.e(a,s)
s=a.charCodeAt(s)
return!(s===47||s===92)},
bQ(a,b){var s,r,q=a.length
if(q===0)return 0
if(0>=q)return A.e(a,0)
if(a.charCodeAt(0)===47)return 1
if(a.charCodeAt(0)===92){if(q>=2){if(1>=q)return A.e(a,1)
s=a.charCodeAt(1)!==92}else s=!0
if(s)return 1
r=B.a.aY(a,"\\",2)
if(r>0){r=B.a.aY(a,"\\",r+1)
if(r>0)return r}return q}if(q<3)return 0
if(!A.CB(a.charCodeAt(0)))return 0
if(a.charCodeAt(1)!==58)return 0
q=a.charCodeAt(2)
if(!(q===47||q===92))return 0
return 3},
ar(a){return this.bQ(a,!1)},
bg(a){return this.ar(a)===1},
ev(a){var s,r
if(a.gan()!==""&&a.gan()!=="file")throw A.f(A.ae("Uri "+a.m(0)+" must have scheme 'file:'.",null))
s=a.gaG()
if(a.gbt()===""){if(s.length>=3&&B.a.E(s,"/")&&A.Cx(s,1)!=null)s=B.a.a0(s,"/","")}else s="\\\\"+a.gbt()+s
r=A.a9(s,"/","\\")
return A.Ac(r,0,r.length,B.t,!1)},
jp(a,b){var s
if(a===b)return!0
if(a===47)return b===92
if(a===92)return b===47
if((a^b)!==32)return!1
s=a|32
return s>=97&&s<=122},
ew(a,b){var s,r,q
if(a===b)return!0
s=a.length
r=b.length
if(s!==r)return!1
for(q=0;q<s;++q){if(!(q<r))return A.e(b,q)
if(!this.jp(a.charCodeAt(q),b.charCodeAt(q)))return!1}return!0},
gbh(){return"windows"},
gbA(){return"\\"}}
A.mY.prototype={
gk(a){return this.c.length},
gjP(){return this.b.length},
hW(a,b){var s,r,q,p,o,n,m,l,k,j
for(s=this.c,r=s.length,q=a.a,p=q.length,o=s.$flags|0,n=this.b,m=0;m<r;++m){if(!(m<p))return A.e(q,m)
l=q.charCodeAt(m)
o&2&&A.ay(s)
s[m]=l
if(l===13){k=m+1
if(k<p){if(!(k<p))return A.e(q,k)
j=q.charCodeAt(k)!==10}else j=!0
if(j)l=10}if(l===10)B.b.q(n,m+1)}},
bS(a){var s,r=this
if(a<0)throw A.f(A.aS("Offset may not be negative, was "+a+"."))
else if(a>r.c.length)throw A.f(A.aS("Offset "+a+u.s+r.gk(0)+"."))
s=r.b
if(a<B.b.gA(s))return-1
if(a>=B.b.ga5(s))return s.length-1
if(r.ix(a)){s=r.d
s.toString
return s}return r.d=r.i6(a)-1},
ix(a){var s,r,q,p=this.d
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
i6(a){var s,r,q=this.b,p=q.length,o=p-1
for(s=0;s<o;){r=s+B.e.ae(o-s,2)
if(!(r>=0&&r<p))return A.e(q,r)
if(q[r]>a)o=r
else s=r+1}return o},
du(a){var s,r,q,p=this
if(a<0)throw A.f(A.aS("Offset may not be negative, was "+a+"."))
else if(a>p.c.length)throw A.f(A.aS("Offset "+a+" must be not be greater than the number of characters in the file, "+p.gk(0)+"."))
s=p.bS(a)
r=p.b
if(!(s>=0&&s<r.length))return A.e(r,s)
q=r[s]
if(q>a)throw A.f(A.aS("Line "+s+" comes after offset "+a+"."))
return a-q},
cD(a){var s,r,q,p
if(a<0)throw A.f(A.aS("Line may not be negative, was "+a+"."))
else{s=this.b
r=s.length
if(a>=r)throw A.f(A.aS("Line "+a+" must be less than the number of lines in the file, "+this.gjP()+"."))}q=s[a]
if(q<=this.c.length){p=a+1
s=p<r&&q>=s[p]}else s=!0
if(s)throw A.f(A.aS("Line "+a+" doesn't have 0 columns."))
return q}}
A.hT.prototype={
gW(){return this.a.a},
ga_(){return this.a.bS(this.b)},
ga7(){return this.a.du(this.b)},
ga9(){return this.b}}
A.en.prototype={
gW(){return this.a.a},
gk(a){return this.c-this.b},
gI(){return A.zI(this.a,this.b)},
gG(){return A.zI(this.a,this.c)},
gai(){return A.ft(B.ad.b7(this.a.c,this.b,this.c),0,null)},
gaz(){var s=this,r=s.a,q=s.c,p=r.bS(q)
if(r.du(q)===0&&p!==0){if(q-s.b===0)return p===r.b.length-1?"":A.ft(B.ad.b7(r.c,r.cD(p),r.cD(p+1)),0,null)}else q=p===r.b.length-1?r.c.length:r.cD(p+1)
return A.ft(B.ad.b7(r.c,r.cD(r.bS(s.b)),q),0,null)},
a3(a,b){var s
t.hs.a(b)
if(!(b instanceof A.en))return this.hS(0,b)
s=B.e.a3(this.b,b.b)
return s===0?B.e.a3(this.c,b.c):s},
P(a,b){var s=this
if(b==null)return!1
if(!(b instanceof A.en))return s.hR(0,b)
return s.b===b.b&&s.c===b.c&&J.j(s.a.a,b.a.a)},
gK(a){return A.cm(this.b,this.c,this.a.a,B.m)},
$ict:1}
A.m1.prototype={
jI(){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=this,a0=null,a1=a.a
a.fK(B.b.gA(a1).c)
s=a.e
r=A.bc(s,a0,!1,t.dd)
for(q=a.r,s=s!==0,p=a.b,o=0;o<a1.length;++o){n=a1[o]
if(o>0){m=a1[o-1]
l=n.c
if(!J.j(m.c,l)){a.cW("\u2575")
q.a+="\n"
a.fK(l)}else if(m.b+1!==n.b){a.j6("...")
q.a+="\n"}}for(l=n.d,k=A.F(l).i("cq<1>"),j=new A.cq(l,k),j=new A.T(j,j.gk(0),k.i("T<Q.E>")),k=k.i("Q.E"),i=n.b,h=n.a;j.l();){g=j.d
if(g==null)g=k.a(g)
f=g.a
if(f.gI().ga_()!==f.gG().ga_()&&f.gI().ga_()===i&&a.iy(B.a.u(h,0,f.gI().ga7()))){e=B.b.aF(r,a0)
if(e<0)A.a_(A.ae(A.b(r)+" contains no null elements.",a0))
B.b.j(r,e,g)}}a.j5(i)
q.a+=" "
a.j4(n,r)
if(s)q.a+=" "
d=B.b.bM(l,new A.mm())
if(d===-1)c=a0
else{if(!(d>=0&&d<l.length))return A.e(l,d)
c=l[d]}k=c!=null
if(k){j=c.a
g=j.gI().ga_()===i?j.gI().ga7():0
a.j2(h,g,j.gG().ga_()===i?j.gG().ga7():h.length,p)}else a.cY(h)
q.a+="\n"
if(k)a.j3(n,c,r)
for(l=l.length,b=0;b<l;++b)continue}a.cW("\u2575")
a1=q.a
return a1.charCodeAt(0)==0?a1:a1},
fK(a){var s,r,q=this
if(!q.f||!t.jJ.b(a))q.cW("\u2577")
else{q.cW("\u250c")
q.aB(new A.m9(q),"\x1b[34m",t.H)
s=q.r
r=" "+$.AD().h9(a)
s.a+=r}q.r.a+="\n"},
cV(a,b,c){var s,r,q,p,o,n,m,l,k,j,i,h,g,f=this,e={}
t.eU.a(b)
e.a=!1
e.b=null
s=c==null
if(s)r=null
else r=f.b
for(q=b.length,p=t.b,o=f.b,s=!s,n=f.r,m=t.H,l=!1,k=0;k<q;++k){j=b[k]
i=j==null
h=i?null:j.a.gI().ga_()
g=i?null:j.a.gG().ga_()
if(s&&j===c){f.aB(new A.mg(f,h,a),r,p)
l=!0}else if(l)f.aB(new A.mh(f,j),r,p)
else if(i)if(e.a)f.aB(new A.mi(f),e.b,m)
else n.a+=" "
else f.aB(new A.mj(e,f,c,h,a,j,g),o,p)}},
j4(a,b){return this.cV(a,b,null)},
j2(a,b,c,d){var s=this
s.cY(B.a.u(a,0,b))
s.aB(new A.ma(s,a,b,c),d,t.H)
s.cY(B.a.u(a,c,a.length))},
j3(a,b,c){var s,r,q,p=this
t.eU.a(c)
s=p.b
r=b.a
if(r.gI().ga_()===r.gG().ga_()){p.e5()
r=p.r
r.a+=" "
p.cV(a,c,b)
if(c.length!==0)r.a+=" "
p.fL(b,c,p.aB(new A.mb(p,a,b),s,t.S))}else{q=a.b
if(r.gI().ga_()===q){if(B.b.t(c,b))return
A.HZ(c,b,t.C)
p.e5()
r=p.r
r.a+=" "
p.cV(a,c,b)
p.aB(new A.mc(p,a,b),s,t.H)
r.a+="\n"}else if(r.gG().ga_()===q){r=r.gG().ga7()
if(r===a.a.length){A.CK(c,b,t.C)
return}p.e5()
p.r.a+=" "
p.cV(a,c,b)
p.fL(b,c,p.aB(new A.md(p,!1,a,b),s,t.S))
A.CK(c,b,t.C)}}},
fJ(a,b,c){var s=c?0:1,r=this.r
s=B.a.aV("\u2500",1+b+this.dO(B.a.u(a.a,0,b+s))*3)
r.a=(r.a+=s)+"^"},
j1(a,b){return this.fJ(a,b,!0)},
fL(a,b,c){t.eU.a(b)
this.r.a+="\n"
return},
cY(a){var s,r,q,p
for(s=new A.bF(a),r=t.e,s=new A.T(s,s.gk(0),r.i("T<J.E>")),q=this.r,r=r.i("J.E");s.l();){p=s.d
if(p==null)p=r.a(p)
if(p===9)q.a+=B.a.aV(" ",4)
else{p=A.ah(p)
q.a+=p}}},
cX(a,b,c){var s={}
s.a=c
if(b!=null)s.a=B.e.m(b+1)
this.aB(new A.mk(s,this,a),"\x1b[34m",t.b)},
cW(a){return this.cX(a,null,null)},
j6(a){return this.cX(null,null,a)},
j5(a){return this.cX(null,a,null)},
e5(){return this.cX(null,null,null)},
dO(a){var s,r,q,p
for(s=new A.bF(a),r=t.e,s=new A.T(s,s.gk(0),r.i("T<J.E>")),r=r.i("J.E"),q=0;s.l();){p=s.d
if((p==null?r.a(p):p)===9)++q}return q},
iy(a){var s,r,q
for(s=new A.bF(a),r=t.e,s=new A.T(s,s.gk(0),r.i("T<J.E>")),r=r.i("J.E");s.l();){q=s.d
if(q==null)q=r.a(q)
if(q!==32&&q!==9)return!1}return!0},
aB(a,b,c){var s,r
c.i("0()").a(a)
s=this.b!=null
if(s&&b!=null)this.r.a+=b
r=a.$0()
if(s&&b!=null)this.r.a+="\x1b[0m"
return r}}
A.ml.prototype={
$0(){return this.a},
$S:76}
A.m3.prototype={
$1(a){var s=t.nR.a(a).d,r=A.F(s)
return new A.t(s,r.i("u(1)").a(new A.m2()),r.i("t<1>")).gk(0)},
$S:82}
A.m2.prototype={
$1(a){var s=t.C.a(a).a
return s.gI().ga_()!==s.gG().ga_()},
$S:24}
A.m4.prototype={
$1(a){return t.nR.a(a).c},
$S:97}
A.m6.prototype={
$1(a){var s=t.C.a(a).a.gW()
return s==null?new A.E():s},
$S:104}
A.m7.prototype={
$2(a,b){var s=t.C
return s.a(a).a.a3(0,s.a(b).a)},
$S:109}
A.m8.prototype={
$1(a0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a
t.lO.a(a0)
s=a0.a
r=a0.b
q=A.c([],t.dg)
for(p=J.bs(r),o=p.gB(r),n=t.g7;o.l();){m=o.gp().a
l=m.gaz()
k=A.yY(l,m.gai(),m.gI().ga7())
k.toString
j=B.a.bb("\n",B.a.u(l,0,k)).gk(0)
i=m.gI().ga_()-j
for(m=l.split("\n"),k=m.length,h=0;h<k;++h){g=m[h]
if(q.length===0||i>B.b.ga5(q).b)B.b.q(q,new A.bp(g,i,s,A.c([],n)));++i}}f=A.c([],n)
for(o=q.length,n=t.aP,e=f.$flags|0,d=0,h=0;h<q.length;q.length===o||(0,A.p)(q),++h){g=q[h]
m=n.a(new A.m5(g))
e&1&&A.ay(f,16)
B.b.fp(f,m,!0)
c=f.length
for(m=p.au(r,d),k=m.$ti,m=new A.T(m,m.gk(0),k.i("T<Q.E>")),b=g.b,k=k.i("Q.E");m.l();){a=m.d
if(a==null)a=k.a(a)
if(a.a.gI().ga_()>b)break
B.b.q(f,a)}d+=f.length-c
B.b.v(g.d,f)}return q},
$S:118}
A.m5.prototype={
$1(a){return t.C.a(a).a.gG().ga_()<this.a.b},
$S:24}
A.mm.prototype={
$1(a){t.C.a(a)
return!0},
$S:24}
A.m9.prototype={
$0(){this.a.r.a+=B.a.aV("\u2500",2)+">"
return null},
$S:0}
A.mg.prototype={
$0(){var s=this.a.r,r=this.b===this.c.b?"\u250c":"\u2514"
s.a+=r},
$S:10}
A.mh.prototype={
$0(){var s=this.a.r,r=this.b==null?"\u2500":"\u253c"
s.a+=r},
$S:10}
A.mi.prototype={
$0(){this.a.r.a+="\u2500"
return null},
$S:0}
A.mj.prototype={
$0(){var s,r,q=this,p=q.a,o=p.a?"\u253c":"\u2502"
if(q.c!=null)q.b.r.a+=o
else{s=q.e
r=s.b
if(q.d===r){s=q.b
s.aB(new A.me(p,s),p.b,t.b)
p.a=!0
if(p.b==null)p.b=s.b}else{s=q.r===r&&q.f.a.gG().ga7()===s.a.length
r=q.b
if(s)r.r.a+="\u2514"
else r.aB(new A.mf(r,o),p.b,t.b)}}},
$S:10}
A.me.prototype={
$0(){var s=this.b.r,r=this.a.a?"\u252c":"\u250c"
s.a+=r},
$S:10}
A.mf.prototype={
$0(){this.a.r.a+=this.b},
$S:10}
A.ma.prototype={
$0(){var s=this
return s.a.cY(B.a.u(s.b,s.c,s.d))},
$S:0}
A.mb.prototype={
$0(){var s,r,q=this.a,p=q.r,o=p.a,n=this.c.a,m=n.gI().ga7(),l=n.gG().ga7()
n=this.b.a
s=q.dO(B.a.u(n,0,m))
r=q.dO(B.a.u(n,m,l))
m+=s*3
n=(p.a+=B.a.aV(" ",m))+B.a.aV("^",Math.max(l+(s+r)*3-m,1))
p.a=n
return n.length-o.length},
$S:16}
A.mc.prototype={
$0(){return this.a.j1(this.b,this.c.a.gI().ga7())},
$S:0}
A.md.prototype={
$0(){var s=this,r=s.a,q=r.r,p=q.a
if(s.b)q.a=p+B.a.aV("\u2500",3)
else r.fJ(s.c,Math.max(s.d.a.gG().ga7()-1,0),!1)
return q.a.length-p.length},
$S:16}
A.mk.prototype={
$0(){var s=this.b,r=s.r,q=this.a.a
if(q==null)q=""
s=B.a.ka(q,s.d)
s=r.a+=s
q=this.c
r.a=s+(q==null?"\u2502":q)},
$S:10}
A.aH.prototype={
m(a){var s=this.a
s="primary "+(""+s.gI().ga_()+":"+s.gI().ga7()+"-"+s.gG().ga_()+":"+s.gG().ga7())
return s.charCodeAt(0)==0?s:s}}
A.wb.prototype={
$0(){var s,r,q,p,o=this.a
if(!(t.ol.b(o)&&A.yY(o.gaz(),o.gai(),o.gI().ga7())!=null)){s=A.iA(o.gI().ga9(),0,0,o.gW())
r=o.gG().ga9()
q=o.gW()
p=A.Hs(o.gai(),10)
o=A.mZ(s,A.iA(r,A.BH(o.gai()),p,q),o.gai(),o.gai())}return A.Fl(A.Fn(A.Fm(o)))},
$S:124}
A.bp.prototype={
m(a){return""+this.b+': "'+this.a+'" ('+B.b.C(this.d,", ")+")"}}
A.bO.prototype={
ed(a){var s=this.a
if(!J.j(s,a.gW()))throw A.f(A.ae('Source URLs "'+A.b(s)+'" and "'+A.b(a.gW())+"\" don't match.",null))
return Math.abs(this.b-a.ga9())},
a3(a,b){var s
t.hq.a(b)
s=this.a
if(!J.j(s,b.gW()))throw A.f(A.ae('Source URLs "'+A.b(s)+'" and "'+A.b(b.gW())+"\" don't match.",null))
return this.b-b.ga9()},
P(a,b){if(b==null)return!1
return t.hq.b(b)&&J.j(this.a,b.gW())&&this.b===b.ga9()},
gK(a){var s=this.a
s=s==null?null:s.gK(s)
if(s==null)s=0
return s+this.b},
m(a){var s=this,r=A.bB(s).m(0),q=s.a
return"<"+r+": "+s.b+" "+(A.b(q==null?"unknown source":q)+":"+(s.c+1)+":"+(s.d+1))+">"},
$iaq:1,
gW(){return this.a},
ga9(){return this.b},
ga_(){return this.c},
ga7(){return this.d}}
A.iB.prototype={
ed(a){if(!J.j(this.a.a,a.gW()))throw A.f(A.ae('Source URLs "'+A.b(this.gW())+'" and "'+A.b(a.gW())+"\" don't match.",null))
return Math.abs(this.b-a.ga9())},
a3(a,b){t.hq.a(b)
if(!J.j(this.a.a,b.gW()))throw A.f(A.ae('Source URLs "'+A.b(this.gW())+'" and "'+A.b(b.gW())+"\" don't match.",null))
return this.b-b.ga9()},
P(a,b){if(b==null)return!1
return t.hq.b(b)&&J.j(this.a.a,b.gW())&&this.b===b.ga9()},
gK(a){var s=this.a.a
s=s==null?null:s.gK(s)
if(s==null)s=0
return s+this.b},
m(a){var s=A.bB(this).m(0),r=this.b,q=this.a,p=q.a
return"<"+s+": "+r+" "+(A.b(p==null?"unknown source":p)+":"+(q.bS(r)+1)+":"+(q.du(r)+1))+">"},
$iaq:1,
$ibO:1}
A.iC.prototype={
hX(a,b,c){var s,r=this.b,q=this.a
if(!J.j(r.gW(),q.gW()))throw A.f(A.ae('Source URLs "'+A.b(q.gW())+'" and  "'+A.b(r.gW())+"\" don't match.",null))
else if(r.ga9()<q.ga9())throw A.f(A.ae("End "+r.m(0)+" must come after start "+q.m(0)+".",null))
else{s=this.c
if(s.length!==q.ed(r))throw A.f(A.ae('Text "'+s+'" must be '+q.ed(r)+" characters long.",null))}},
gI(){return this.a},
gG(){return this.b},
gai(){return this.c}}
A.iD.prototype={
ger(){return this.a},
m(a){var s,r,q,p=this.b,o="line "+(p.gI().ga_()+1)+", column "+(p.gI().ga7()+1)
if(p.gW()!=null){s=p.gW()
r=$.AD()
s.toString
s=o+(" of "+r.h9(s))
o=s}o+=": "+this.a
q=p.jJ(null)
p=q.length!==0?o+"\n"+q:o
return"Error on "+(p.charCodeAt(0)==0?p:p)},
$iaK:1}
A.ea.prototype={
ga9(){var s=this.b
s=A.zI(s.a,s.b)
return s.b},
$ib9:1,
gcG(){return this.c}}
A.eb.prototype={
gW(){return this.gI().gW()},
gk(a){return this.gG().ga9()-this.gI().ga9()},
a3(a,b){var s
t.hs.a(b)
s=this.gI().a3(0,b.gI())
return s===0?this.gG().a3(0,b.gG()):s},
jJ(a){var s=this
if(!t.ol.b(s)&&s.gk(s)===0)return""
return A.DS(s,a).jI()},
P(a,b){if(b==null)return!1
return b instanceof A.eb&&this.gI().P(0,b.gI())&&this.gG().P(0,b.gG())},
gK(a){return A.cm(this.gI(),this.gG(),B.m,B.m)},
m(a){var s=this
return"<"+A.bB(s).m(0)+": from "+s.gI().m(0)+" to "+s.gG().m(0)+' "'+s.gai()+'">'},
$iaq:1,
$ic1:1}
A.ct.prototype={
gaz(){return this.d}}
A.iI.prototype={
gcG(){return A.l(this.c)}}
A.n3.prototype={
geq(){var s=this
if(s.c!==s.e)s.d=null
return s.d},
dw(a){var s,r=this,q=r.d=J.AG(a,r.b,r.c)
r.e=r.c
s=q!=null
if(s)r.e=r.c=q.gG()
return s},
fX(a,b){var s
if(this.dw(a))return
if(b==null)if(a instanceof A.bY)b="/"+a.a+"/"
else{s=J.bC(a)
s=A.a9(s,"\\","\\\\")
b='"'+A.a9(s,'"','\\"')+'"'}this.f8(b)},
cj(a){return this.fX(a,null)},
jC(){if(this.c===this.b.length)return
this.f8("no more input")},
jB(a,b,c){var s,r,q,p,o,n=this.b
if(c<0)A.a_(A.aS("position must be greater than or equal to 0."))
else if(c>n.length)A.a_(A.aS("position must be less than or equal to the string length."))
s=c+b>n.length
if(s)A.a_(A.aS("position plus length must not go beyond the end of the string."))
s=this.a
r=A.c([0],t._)
q=n.length
p=new A.mY(s,r,new Uint32Array(q))
p.hW(new A.bF(n),s)
o=c+b
if(o>q)A.a_(A.aS("End "+o+u.s+p.gk(0)+"."))
else if(c<0)A.a_(A.aS("Start may not be negative, was "+c+"."))
throw A.f(new A.iI(n,a,new A.en(p,c,o)))},
f8(a){this.jB("expected "+a+".",0,this.c)}}
A.zG.prototype={}
A.fJ.prototype={
bv(a,b,c,d){var s=this.$ti
s.i("~(1)?").a(a)
t.Z.a(c)
return A.BC(this.a,this.b,a,!1,s.c)}}
A.jd.prototype={}
A.fK.prototype={
bc(){var s,r=this,q=A.zK(null,t.H),p=r.b
if(p==null)return q
s=r.d
if(s!=null)p.removeEventListener(r.c,s,!1)
r.d=r.b=null
return q},
$icR:1}
A.to.prototype={
$1(a){return this.a.$1(A.i(a))},
$S:3}
A.fm.prototype={
geJ(){return A.h(["filter",this.a,"sort",this.b,"search",this.c],t.N,t.z)},
gb6(){var s,r,q=A.c([],t.t)
for(s=this.a,s=new A.aC(s,A.r(s).i("aC<1,2>")).gB(0);s.l();){r=s.d
B.b.v(q,A.HC(r.a,r.b))}return A.h(["filter",q,"sort",this.b,"search",this.c],t.N,t.z)},
shw(a,b){this.b=t.D.a(b)}}
A.hv.prototype={
gjK(){var s,r,q=A.c([],t._)
for(s=this.z,r=0;s.R(r);++r)B.b.v(q,s.h(0,r).b)
return q},
gah(){var s,r,q,p=this.xr
if(p==null){p=this.x2
if(p==null)p=B.bP
else{s=t.N
s=A.v(s,s)
p=t.g.a(p.h(0,"german"))
p=J.a3(p==null?B.l:p)
while(p.l()){r=p.gp()
q=J.a8(r)
s.j(0,A.b(q.h(r,0)),A.b(q.h(r,1)))}p=s}p=this.xr=p}return p},
gdf(){var s,r,q,p,o,n,m,l,k,j,i=this,h=null,g="name",f=t.s,e=A.c([],f),d=i.ga1()
d=A.H(d==null?h:d.h(0,"columns"))
s=d.length
r=0
for(;r<d.length;d.length===s||(0,A.p)(d),++r)e.push(A.l(d[r].h(0,g)))
d=t.N
s=A.v(d,t.a)
q=i.w
q=A.H(q==null?h:q.h(0,"tables"))
p=q.length
r=0
for(;r<q.length;q.length===p||(0,A.p)(q),++r){o=q[r]
if(J.j(o.h(0,"kind"),"table")||J.j(o.h(0,"kind"),"derived")){n=A.l(o.h(0,g))
m=A.c([],f)
for(l=A.H(o.h(0,"columns")),k=l.length,j=0;j<l.length;l.length===k||(0,A.p)(l),++j)m.push(A.l(l[j].h(0,g)))
s.j(0,n,m)}}f=A.c([],f)
q=i.x2
q=q==null?h:q.h(0,"excel")
p=t.g
p.a(q)
q=J.bt(q==null?B.l:q,d)
n=q.$ti
q=new A.T(q,q.gk(0),n.i("T<J.E>"))
n=n.i("J.E")
while(q.l()){m=q.d
if(m==null)m=n.a(m)
l=i.gah().h(0,m)
f.push(l==null?m:l)}q=i.x2
q=p.a(q==null?h:q.h(0,"polars"))
return new A.i4(e,s,f,J.bt(q==null?B.l:q,d))},
aL(a){var s,r,q,p
try{r=this.b.cv(a)
q=t.N
s=A.zQ(J.bt(t.j.a(B.n.bd(r==null?"[]":r,null)),q),q)
return s}catch(p){return A.c_(t.N)}},
ba(a,b,c){var s
if(c){s=this.aL(a)
s.q(0,b)}else{s=this.aL(a)
s.O(0,b)}s=A.S(s,t.N)
return this.b.cw(a,B.n.be(s,null))},
gh4(){return this.gM()&&A.js(this).a<A.js(this).b},
gcH(){if(this.gh4()){var s=this.w
s=J.j(s==null?null:s.h(0,"pending"),!0)}else s=!1
return s},
J(){var s,r,q
for(s=this.d7,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q)s[q].$0()},
n(a){t.dl.a(a)
this.d8=this.d8.bR(new A.k0(a),t.H).d0(new A.k1(this))},
aa(a,b){var s=this,r=new A.dh(b?A.jR(a):a,b)
B.b.q(s.eh,r)
B.b.q(s.fY,A.Bo(A.AU(b?9000:4500),new A.k9(s,r)))
s.J()},
ad(a){return this.aa(a,!1)},
S(a,b){return this.i3(a,t.P.a(b))},
dG(a){return this.S(a,B.B)},
i3(a,b){var s=0,r=A.C(t.P),q,p=2,o=[],n=[],m=this,l
var $async$S=A.D(function(c,d){if(c===1){o.push(d)
s=p}for(;;)switch(s){case 0:++m.bf
m.J()
p=3
if(m.aQ==null)l=b
else{l=A.bj(b,t.N,t.z)
J.aJ(l,"by",m.aQ)
l=l}s=6
return A.n(m.a.$2(a,l),$async$S)
case 6:l=d
q=l
n=[1]
s=4
break
n.push(5)
s=4
break
case 3:n=[2]
case 4:p=2;--m.bf
m.J()
s=n.pop()
break
case 5:case 1:return A.A(q,r)
case 2:return A.z(o.at(-1),r)}})
return A.B($async$S,r)},
e1(a){var s,r=A.v(t.N,t.z)
if(a!=null&&a===this.c.a){s=this.w
s=s==null?null:s.h(0,"version")
if(s!=null)r.j(0,"seen",s)}return r},
T(a,b,c){return this.i7(a,t.P.a(b),t.bo.a(c))},
dH(a,b){return this.T(a,b,null)},
i7(a,a0,a1){var s=0,r=A.C(t.Q),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b
var $async$T=A.D(function(a2,a3){if(a2===1){o.push(a3)
s=p}for(;;)switch(s){case 0:d=null
c=!1
if(n.gh4())if(!n.aL("slow").t(0,n.c.a)){g=a==="patch"||a==="replace"
c=g}m=c
f=new A.n_()
$.Ay()
g=$.zU.$0()
f.a=g
f.b=null
l=f
p=4
k=A.v(t.N,t.z)
J.aJ(k,"store",n.c.a)
if(m)J.aJ(k,"then","run")
j="seen"
g=n.w
i=g==null?null:g.h(0,"version")
if(i!=null)J.aJ(k,j,i)
J.jY(k,a0)
s=7
return A.n(n.S(a,k),$async$T)
case 7:d=a3
n.ad(a1!=null?a1.$1(d):n.bi(d))
if(m&&l.gjy()>2500){k=n.c.a
k.toString
n.ba("slow",k,!0)
n.ad("Diese Mappe braucht zum Rechnen l\xe4nger: Sie rechnet von jetzt an erst auf Formeln \u203a Neu berechnen.")}p=2
s=6
break
case 4:p=3
b=o.pop()
h=A.ad(b)
n.aa(A.b(h),!0)
s=6
break
case 3:s=2
break
case 6:n.bJ=n.ry=n.to=null
s=8
return A.n(n.a4(),$async$T)
case 8:q=d
s=1
break
case 1:return A.A(q,r)
case 2:return A.z(o.at(-1),r)}})
return A.B($async$T,r)},
hy(){return this.n(this.gc8())},
kw(){return B.b.q(this.fY,A.Et(B.b7,new A.kd(this)))},
bw(){return this.jR()},
jR(){var s=0,r=A.C(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b
var $async$bw=A.D(function(a,a0){if(a===1){o.push(a0)
s=p}for(;;)switch(s){case 0:g={}
f=n.c.a
e=n.w
d=e==null?null:e.h(0,"version")
if(f==null||d==null||n.bf>0||n.id!=null||n.RG){s=1
break}g.a=null
p=4
m=A.v(t.N,t.z)
J.aJ(m,"store",f)
l="by"
k=n.aQ
if(k!=null)J.aJ(m,l,k)
b=g
s=7
return A.n(n.a.$2("state",m),$async$bw)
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
if(!J.j(h.h(0,"name"),n.aQ))l.push(A.b(h.h(0,"name")))}if(B.b.C(l,",")!==B.b.C(n.R8,",")){n.R8=l
n.J()}if(J.j(g.a.h(0,"version"),d)){m=B.n.be(g.a.h(0,"newer"),null)
l=n.w
if(m===B.n.be(l==null?null:l.h(0,"newer"),null)){m=B.n.be(g.a.h(0,"outside"),null)
l=n.w
m=m!==B.n.be(l==null?null:l.h(0,"outside"),null)}else m=!0
m=m&&n.bf===0}else m=!1
s=m?8:9
break
case 8:n.n(n.gc8())
s=10
return A.n(n.d8,$async$bw)
case 10:s=1
break
case 9:m=!0
if(!J.j(g.a.h(0,"version"),d))if(n.c.a===f){m=n.w
m=!J.j(m==null?null:m.h(0,"version"),d)||n.bf>0}if(m){s=1
break}n.n(new A.k5(g,n))
s=11
return A.n(n.d8,$async$bw)
case 11:case 1:return A.A(q,r)
case 2:return A.z(o.at(-1),r)}})
return A.B($async$bw,r)},
aH(a){return this.n(new A.k4(this,a))},
al(a){var s=this
s.c=a
s.d=a.a==null&&s.d
s.e=!1
s.f=null
return s.a4()},
a4(){var s=0,r=A.C(t.H),q=this,p,o,n,m,l,k
var $async$a4=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:s=2
return A.n(q.dG("workspace"),$async$a4)
case 2:m=b
q.r=m
m.toString
p=A.H(J.am(m,"stores"))
m=q.c
if(m.a==null&&p.length!==0&&!q.d)m=q.c=new A.a2(A.l(B.b.gA(p).h(0,"name")),B.i,null)
if(!m.P(0,q.ei)){m=t.N
q.y=new A.fm(A.v(m,m),A.c([],t.t),"")
q.z.ac(0)
q.Q.ac(0)
q.as=null
q.cy.ac(0)
q.p2=q.db=q.dy=q.fy=q.fr=q.go=q.dx=null
q.fx=300
q.y1=""
q.id=q.k1=q.p1=q.ry=q.to=q.k2=q.y2=q.ef=q.eg=null}m=q.c
q.ei=m
m=m.a
s=m==null?3:5
break
case 3:b=null
s=4
break
case 5:s=6
return A.n(q.S("tables",A.h(["store",m],t.N,t.z)),$async$a4)
case 6:case 4:m=b
q.w=m
s=m!=null&&q.x2==null?7:8
break
case 7:s=9
return A.n(q.dG("words").d0(new A.k2()),$async$a4)
case 9:q.x2=b
q.xr=null
case 8:m=q.w
s=J.j(m==null?null:m.h(0,"workbook"),!0)?10:12
break
case 10:l=A
k=J
s=13
return A.n(q.S("sheets",A.h(["store",q.c.a],t.N,t.z)),$async$a4)
case 13:b=l.H(k.am(b,"sheets"))
s=11
break
case 12:b=A.c([],t.t)
case 11:o=q.x=b
if(q.w!=null){m=q.c
m=m.c==null&&m.b!==B.D}else m=!1
if(m){m=q.c.b===B.C?o:q.gaf()
n=A.a0(m,t.P)
if(n!=null){m=q.c
q.c=q.ei=new A.a2(m.a,m.b,A.l(n.h(0,"name")))}}s=q.w!=null&&q.c.b===B.i?14:15
break
case 14:s=16
return A.n(A.cC(q),$async$a4)
case 16:case 15:s=q.w!=null&&q.c.b===B.i&&q.ck?17:18
break
case 17:s=19
return A.n(A.j3(q),$async$a4)
case 19:case 18:s=q.w!=null&&q.c.b===B.C?20:21
break
case 20:s=22
return A.n(A.iY(q),$async$a4)
case 22:case 21:s=q.w!=null&&q.c.b===B.D?23:24
break
case 23:s=25
return A.n(A.wN(q),$async$a4)
case 25:case 24:q.J()
return A.A(null,r)}})
return A.B($async$a4,r)},
gaf(){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=this.w
if(b==null)return A.c([],t.t)
s=A.H(b.h(0,"tables"))
b=t.P
r=A.S(s,b)
for(q=A.H(this.w.h(0,"stacks")),p=q.length,o=t.N,n=t.z,m=t.t,l=A.F(s),k=l.i("u(1)"),l=l.i("t<1>"),j=0;j<q.length;q.length===p||(0,A.p)(q),++j){i=q[j]
h=i.h(0,"name")
g=A.H(i.h(0,"members"))
f=A.F(g)
f=new A.Y(g,f.i("@(1)").a(new A.kb()),f.i("Y<1,@>")).C(0,", ")
g=i.h(0,"members")
e=i.h(0,"differs")
d=A.c([A.h(["name","sheet","dtype","String"],o,o)],m)
c=A.a0(new A.t(s,k.a(new A.kc(i)),l),b)
B.b.v(d,A.H(c==null?null:J.am(c,"columns")))
r.push(A.h(["name",h,"kind","stack","sheet",f,"ref","","members",g,"differs",e,"columns",d],o,n))}return r},
ga1(){var s=this.gaf(),r=A.F(s)
return A.a0(new A.t(s,r.i("u(1)").a(new A.ka(this)),r.i("t<1>")),t.P)},
gM(){var s=this.w
return J.j(s==null?null:s.h(0,"workbook"),!0)},
bi(a){var s,r,q,p,o,n,m,l,k,j=t.P
j.a(a)
s=t.f.b(a.h(0,"then"))?j.a(a.h(0,"then")):a
r=s.h(0,"recalculate")
if(j.b(r)){q=J.az(t.j.a(r.h(0,"kept")))
j=J.j(r.h(0,"done"),1)?"eine Spalte oder Zelle":A.b(r.h(0,"done"))+" Spalten und Zellen"
if(q===0)p=""
else if(this.gM())p=" "+(q===1?"Eine braucht":""+q+" brauchen")+" die Mappe (Formeln \u203a Neu berechnen)."
else p=" "+q+" nicht berechnet (die Spalte anklicken zeigt, warum)."
return"Neu berechnet: "+j+"."+p}o=s.h(0,"run")
if(j.b(o)){n=B.b.aR(A.H(o.h(0,"not_computed")),0,new A.k6(),t.n)
m=t.g.a(o.h(0,"regions_gone"))
if(m==null)m=B.l
j=J.a8(m)
l=j.gH(m)?"":" Achtung: Das Blatt wird jetzt anders gelesen (nicht mehr da: "+j.C(m,", ")+"); \xbbR\xfcckg\xe4ngig\xab stellt den Stand davor wieder her."
j=A.b(o.h(0,"computed"))
p=A.b(o.h(0,"formula_cells"))
k=n>0?" "+A.b(n)+" nicht berechnet.":""
return"Mappe gerechnet: "+j+" von "+p+" Formelzellen."+k+l}return"Erledigt."},
bE(a,b,c,d,e,f,g,h){return new A.k(null,null,null,t.de.a(c),t.ov.a(f),a,new A.k3(this,b),g,e,!0,b.gdc(),d,h)},
iX(a,b,c,d,e,f,g){return this.bE(a,b,c,d,e,f,g,B.c)},
iV(a,b,c,d){return this.bE(a,b,B.d,null,c,null,d,B.c)},
cU(a,b){return this.bE(a,b,B.d,null,!1,null,null,B.c)},
iW(a,b,c,d){return this.bE(a,b,B.d,null,!1,null,c,d)},
iU(a,b,c){return this.bE(a,b,B.d,null,!1,null,null,c)},
fE(a,b,c){return this.bE(a,b,B.d,null,!1,null,c,B.c)},
ki(a){var s,r=this,q=A.S(r.gbT().a,t.j9),p=r.gbT().b
p=p==null?null:p.gja()
if(p!=null)B.b.v(q,p)
B.b.v(q,r.gbT().d)
B.b.v(q,A.BF(r))
q=new A.k7().$1(q)
p=A.r(q)
s=A.a0(new A.t(q,p.i("u(o.E)").a(new A.k8(a)),p.i("t<o.E>")),t.p)
q=s==null
if(!q)s.r.$0()
return!q},
gbT(){var s=this.gby()!=="read"?this.gfs():A.HX(this.gfs())
return s},
gby(){var s=this.r
s=s==null?null:s.h(0,"role")
return A.b(s==null?"manage":s)},
gfs(){var s,r,q,p,o,n,m,l=this
l.cl.ac(0)
if(l.w==null)s=l.r==null?B.J:A.Fd(l)
else if(l.e){r=A.F1(l)
s=r}else{if(l.f!=null)r=A.EH(l)
else switch(l.c.b.a){case 0:if(l.p2!=null)r=A.Ff(l)
else r=l.ry!=null&&l.to!=null?A.Dw(l):A.EM(l)
break
case 1:r=A.Fu(l)
break
case 2:r=A.EF(l)
break
case 3:r=A.FD(l)
break
default:r=null}s=r}r=A.F5(l)
q=A.Fa(l)
p=l.w==null||l.e||l.c.b!==B.i?B.J:A.Fc(l)
if(l.w==null)o=B.d
else{n=l.c.b
A:{if(B.C===n){o=A.Fb(l)
break A}if(B.i===n||B.z===n){o=l.ry!=null?B.d:A.Fe(l)
break A}if(B.D===n){o=B.d
break A}o=null}}m=A.S(l.eh,t.jT)
return new A.iy(r,q,p,s,o,m,l.bf>0)},
shA(a){this.ay=t.P.a(a)},
sjl(a){this.ch=t.D.a(a)},
sh7(a){this.dy=t.Q.a(a)},
skc(a){this.fr=t.Q.a(a)},
sbU(a){this.k1=t.ak.a(a)},
se9(a){this.p1=t.Q.a(a)},
sdm(a){this.p2=t.bz.a(a)},
sdn(a){this.p3=t.Q.a(a)},
sdq(a){this.to=t.Q.a(a)},
siD(a){this.x1=t.bG.a(a)},
sb_(a){this.y2=t.Q.a(a)},
skB(a){this.bJ=t.cR.a(a)},
sh8(a){this.eg=t.bN.a(a)}}
A.k0.prototype={
$1(a){return this.a.$0()},
$S:125}
A.k1.prototype={
$1(a){return this.a.aa(A.b(A.b3(a)),!0)},
$S:126}
A.k9.prototype={
$0(){var s=this.a
B.b.O(s.eh,this.b)
s.J()},
$S:0}
A.kd.prototype={
$1(a){t.hU.a(a)
return this.a.bw()},
$S:130}
A.k5.prototype={
$0(){var s=0,r=A.C(t.H),q,p=this,o,n,m,l
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:m=p.b
l=m.w
l=l==null?null:l.h(0,"version")
o=p.a
if(J.j(l,o.a.h(0,"version"))){s=1
break}m.cy.ac(0)
m.dx=m.fy=null
if(m.ry!=null){m.ry=null
m.ad("Der Verlauf hat sich inzwischen ge\xe4ndert.")}l=o.a.h(0,"by")
n=A.b(l==null?"":l)
if(n.length===0)l="Von anderer Stelle"
else l=n==="Agent"?"Vom Agenten":"Von "+n
m.ad(l+" ge\xe4ndert: "+A.bf(o.a.h(0,"what")))
s=3
return A.n(m.a4(),$async$$0)
case 3:s=m.p2!=null?4:5
break
case 4:m.ad("Daten haben sich ge\xe4ndert: Vorschau neu.")
s=6
return A.n(A.fL(m),$async$$0)
case 6:case 5:case 1:return A.A(q,r)}})
return A.B($async$$0,r)},
$S:1}
A.k4.prototype={
$0(){return this.a.al(this.b)},
$S:1}
A.k2.prototype={
$1(a){A.b3(a)
return A.v(t.N,t.z)},
$S:135}
A.kb.prototype={
$1(a){return t.P.a(a).h(0,"sheet")},
$S:137}
A.kc.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),B.b.gA(A.H(this.a.h(0,"members"))).h(0,"region"))},
$S:2}
A.ka.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.c)},
$S:2}
A.k6.prototype={
$2(a,b){return A.bq(a)+A.bq(t.P.a(b).h(0,"cells"))},
$S:35}
A.k3.prototype={
$0(){return this.a.aH(this.b)},
$S:0}
A.k7.prototype={
hj(a){var s=this
return function(){var r=a
var q=0,p=1,o=[],n,m,l
return function $async$$1(b,c,d){if(c===1){o.push(d)
q=p}for(;;)switch(q){case 0:n=r.length,m=0
case 2:if(!(m<r.length)){q=4
break}l=r[m]
q=l instanceof A.k?5:7
break
case 5:q=8
return b.b=l,1
case 8:q=9
return b.fN(s.$1(l.d))
case 9:q=6
break
case 7:q=l instanceof A.P?10:11
break
case 10:q=12
return b.fN(s.$1(l.b))
case 12:case 11:case 6:case 3:r.length===n||(0,A.p)(r),++m
q=2
break
case 4:return 0
case 1:return b.c=o.at(-1),3}}}},
$1(a){return new A.c9(this.hj(t.d7.a(a)),t.h9)},
$S:148}
A.k8.prototype={
$1(a){t.p.a(a)
return a.a===this.a&&a.r!=null},
$S:36}
A.ll.prototype={
$1(a){var s=this.a,r=A.F(s)
return A.a0(new A.t(s,r.i("u(1)").a(new A.lm(a)),r.i("t<1>")),t.N)},
$S:37}
A.lm.prototype={
$1(a){return A.l(a).toLowerCase()===B.a.D(this.a).toLowerCase()},
$S:7}
A.lf.prototype={
$0(){var s=this.b
return A.bS(s,new A.le(this.a,s,this.c))},
$S:0}
A.le.prototype={
$0(){var s,r=this.b.y,q=this.c.b,p=q.length
if(2>=p)return A.e(q,2)
s=q[2]
if(s==="enth\xe4lt"){if(3>=p)return A.e(q,3)
q=q[3]
q.toString}else{if(3>=p)return A.e(q,3)
q=A.b(s)+" "+A.b(q[3])}r.a.j(0,this.a.a,q)
return q},
$S:0}
A.lg.prototype={
$0(){var s=this.a
return A.bS(s,new A.ld(s,this.b))},
$S:0}
A.ld.prototype={
$0(){var s=this.a.y,r=this.b.b
if(1>=r.length)return A.e(r,1)
r=r[1]
r.toString
return s.c=r},
$S:0}
A.lh.prototype={
$0(){var s=this.a
return s.n(new A.lc(s,this.b))},
$S:0}
A.lc.prototype={
$0(){return A.c3(this.a,this.b,null)},
$S:12}
A.li.prototype={
$0(){var s=this.a
return s.n(new A.lb(s,this.b,this.c))},
$S:0}
A.lb.prototype={
$0(){var s,r=this.a,q=r.c.c
q.toString
s=this.c.b
if(2>=s.length)return A.e(s,2)
s=s[2]
s.toString
return A.cD(r,q,this.b,s)},
$S:1}
A.lr.prototype={
$3(a,b,c){var s,r,q,p,o,n,m=b.f
if(m.length===0||m==="+")return
s=a+m
m=b.r
if(m!=null)B.b.q(this.a,new A.at(s,c,m))
for(m=b.d,r=m.length,q=s+" \u203a ",p=b.a==="book",o=0;o<m.length;m.length===r||(0,A.p)(m),++o){n=m[o]
this.$3(p?a:q,n,c)}},
$S:161}
A.ls.prototype={
$2(a,b){var s,r,q,p,o,n,m,l,k,j,i,h
t.d7.a(a)
for(s=a.length,r=this.a,q=t.r,p=0;p<a.length;a.length===s||(0,A.p)(a),++p){o=a[p]
if(o instanceof A.k)r.$3("",o,b)
if(o instanceof A.P){n=o.a===B.aw?"Ebene":b
this.$2(o.b,n)}if(o instanceof A.d7&&o.d!=null)for(n=A.ba(o.a,0,q),m=J.a3(n.a),l=n.b,n=new A.aa(m,l,A.r(n).i("aa<1>")),k=o.d;n.l();){j=n.c
j=j>=0?new A.x(l+j,m.gp()):A.a_(A.ag())
i=j.b
j=J.a3(i.f?B.d:k.$2(-1,j.a))
h=i.a+" \u203a "
while(j.l())r.$3(h,j.gp(),"Spalte")}}},
$S:162}
A.lj.prototype={
$1(a){return A.l(a).length!==0},
$S:7}
A.ln.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j
if(a.toLowerCase()===B.a.D(this.a).toLowerCase())return-1
s=B.a.av(a.toLowerCase(),A.q("[^\\p{L}\\p{N}]+",!0,!1,!0))
r=A.F(s)
q=r.i("t<1>")
p=A.S(new A.t(s,r.i("u(1)").a(new A.lo()),q),q.i("o.E"))
for(s=this.b,r=s.length,o=0,n=0;n<s.length;s.length===r||(0,A.p)(s),++n){m=s[n]
q=m.length
l=q>=5?B.a.u(m,0,q-1):m
k=B.b.bM(p,new A.lp(m))
j=B.b.bM(p,new A.lq(l))
if(k<0&&j<0)return null
o+=k>=0?k:j+1}return o},
$S:63}
A.lo.prototype={
$1(a){return A.l(a).length!==0},
$S:7}
A.lp.prototype={
$1(a){return B.a.E(A.l(a),this.a)},
$S:7}
A.lq.prototype={
$1(a){return B.a.E(A.l(a),this.a)},
$S:7}
A.lk.prototype={
$2(a,b){var s,r=t.bS
r.a(a)
r.a(b)
r=a.a
s=b.a
return r!==s?B.e.a3(r,s):B.e.a3(a.b,b.b)},
$S:64}
A.kA.prototype={
$1(a){var s,r,q,p,o
if(B.a.D(a).length===0)return
s=this.a
r=s.x1
q=A.F(r)
p=t.c4
o=A.a0(new A.t(r,q.i("u(1)").a(new A.ky(a)),q.i("t<1>")),p)
if(o==null)o=A.a0(A.AK(s,a),p)
if(o==null)s.aa("Dazu gibt es hier nichts: \xbb"+a+"\xab.",!0)
else o.c.$0()},
$S:4}
A.ky.prototype={
$1(a){return t.c4.a(a).a===this.a},
$S:66}
A.kz.prototype={
$2(a,b){var s,r,q,p,o=this.a
o.siD(A.AK(o,a))
if(o.x1.length===0)o=null
else{s=A.c([],t.I)
for(o=o.x1,r=o.length,q=0;q<o.length;o.length===r||(0,A.p)(o),++q){p=o[q]
s.push(new A.x(p.a,p.b))}o=new A.co(0,s)}return o},
$S:13}
A.la.prototype={
$0(){var s=0,r=A.C(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6
var $async$$0=A.D(function(a7,a8){if(a7===1){o.push(a8)
s=p}for(;;)switch(s){case 0:a4=n.a
a5=a4.id
if(a5==null){s=1
break}c=a4.gjK()
b=t.S
m=A.aE(c,0,A.b6(300,"count",b),A.F(c).c).b3(0)
l=null
p=4
c=a4.c
a=a5.a[1]
a0=a5.a[2]
a1=B.a.D(B.a.a0(B.a.D(a5.a[3]),A.q("^=",!0,!1,!1),""))
a2=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
a1=a2.b.test(a1)||B.a.t(a1,"pl.col(")?a1:A.z2(a1,a4.gah())
a2=t.z
s=7
return A.n(a4.a.$2("preview",A.h(["store",c.a,"region",a,"name",a0,"logic",a1,"rows",m],t.N,a2)),$async$$0)
case 7:k=a8
j=t.g.a(J.am(k,"values"))
a1=a5.a[3]
if(j==null)i=null
else{i=A.v(b,a2)
for(c=A.ba(j,0,a2),a=J.a3(c.a),a0=c.b,c=new A.aa(a,a0,A.r(c).i("aa<1>"));c.l();){a2=c.c
h=a2>=0?new A.x(a0+a2,a.gp()):A.a_(A.ag())
g=null
f=null
e=h
g=e.a
f=e.b
a2=A.eZ(m,g,b)
if(a2==null)a2=g
J.aJ(i,a2,f)}i=i}l=new A.et(a1,i,null)
p=2
s=6
break
case 4:p=3
a6=o.pop()
d=A.ad(a6)
l=new A.et(a5.a[3],null,A.b(d))
s=6
break
case 3:s=2
break
case 6:i=a4.id
i=i==null?null:i.a[3]
if(i!==a5.a[3]){s=1
break}a4.sbU(l)
a4.J()
case 1:return A.A(q,r)
case 2:return A.z(o.at(-1),r)}})
return A.B($async$$0,r)},
$S:1}
A.l9.prototype={
$2(a,b){var s=t.bP
return B.e.a3(s.a(a).a,s.a(b).a)},
$S:68}
A.kT.prototype={
$0(){var s=this.a
return s.n(new A.kS(s,this.b))},
$S:0}
A.kS.prototype={
$0(){var s=this.b.a
return A.cD(this.a,s[1],s[2],s[3])},
$S:1}
A.kU.prototype={
$0(){return A.AI(this.a,this.b)},
$S:0}
A.ki.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
if(p.ok===o)o=null
p.ok=o
if(p.ry!=null&&o!=="history"){p.sdq(null)
p.ry=null}s=2
return A.n(A.dN(p),$async$$0)
case 2:p.J()
return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.kR.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.ku.prototype={
$1(a){return a==="leer"?null:B.a.D(B.a.L(a,1))},
$S:37}
A.kv.prototype={
$4(a,b,c,d){var s,r,q,p,o=this,n=null
if(b!=="leer")s=B.a.E(b,"= ")&&!B.a.t(b," und ")
else s=!0
if(s){r=o.a
r=r==null?n:B.b.t(r,o.b.$1(b))
q=r===!0}else q=o.c===b
r=d===0?0:c/d
p=q?"Abw\xe4hlen":"Dazunehmen: auch diese Zeilen zeigen"
return new A.k(n,r,n,B.d,n,a,new A.kx(o.d,s,o.c,b,o.e,o.a,q,o.b),p,q,!0,n,A.b(c),B.c)},
$S:69}
A.kx.prototype={
$0(){var s=this,r=s.a
return A.bS(r,new A.kw(s.b,s.c,s.d,r,s.e,s.f,s.r,s.w))},
$S:0}
A.kw.prototype={
$0(){var s,r,q,p,o=this
if(!o.a){s=o.c
r=o.e
q=o.d.y
if(o.b===s)q.a.O(0,r)
else q.a.j(0,r,s)
return}s=A.c([],t.o)
r=o.f
if(r!=null)B.b.v(s,r)
r=o.w
q=o.c
if(o.r)B.b.O(s,r.$1(q))
else B.b.q(s,r.$1(q))
r=s.length
q=o.e
p=o.d.y
if(r===0)p.a.O(0,q)
else p.a.j(0,q,A.HU(s))},
$S:0}
A.km.prototype={
$2(a,b){A.bq(a)
t.P.a(b)
return A.bq(b.h(0,"n"))>a?A.bq(b.h(0,"n")):a},
$S:35}
A.kn.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.ko.prototype={
$1(a){return B.a.t(A.b(t.P.a(a).h(0,"value")).toLowerCase(),this.a)},
$S:2}
A.kp.prototype={
$1(a){var s=this.a
return A.bS(s,new A.kl(s,a))},
$S:4}
A.kl.prototype={
$0(){return this.a.rx=this.b},
$S:0}
A.kq.prototype={
$0(){var s=this.a
return A.bS(s,new A.kk(s,this.b))},
$S:0}
A.kk.prototype={
$0(){return this.a.y.a.O(0,this.b)},
$S:0}
A.kr.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"n"),0)},
$S:2}
A.ks.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"n"),0)},
$S:2}
A.kt.prototype={
$0(){var s=this.a
return A.bS(s,new A.kj(s,this.b))},
$S:0}
A.kj.prototype={
$0(){return this.a.y.a.O(0,this.b)},
$S:0}
A.kP.prototype={
$1(a){var s,r=t.s,q=A.c([],r),p=A.eZ(this.a,a,t.P)
if(p!=null){s=p.h(0,"by")
B.b.v(q,A.c([A.b(s==null?"":s),A.ke(p.h(0,"at"))],r))}return new A.t(q,t.k.a(new A.kQ()),t.B).C(0,", ")},
$S:26}
A.kQ.prototype={
$1(a){return A.l(a).length!==0},
$S:7}
A.kO.prototype={
$1(a){var s,r="what"
t.P.a(a)
switch(a.h(0,"kind")){case"undo":s="Zur\xfcckgenommen: "+A.bf(a.h(0,r))
break
case"redo":s="Wiederholt: "+A.bf(a.h(0,r))
break
case"restore":s="Version \xbb"+B.a.a0(A.b(a.h(0,r)),"version ","")+"\xab wiederhergestellt"
break
case"outside":s="Dateien von au\xdfen \xfcbernommen"
break
default:s=A.bf(a.h(0,r))
break}return s},
$S:5}
A.kI.prototype={
$0(){var s=this.b
return s.n(new A.kH(this.a,s))},
$S:0}
A.kH.prototype={
$0(){var s=this.a
return this.b.T("redo",A.h(["steps",s.b+1],t.N,t.z),new A.kC(s))},
$S:8}
A.kC.prototype={
$1(a){var s,r
t.P.a(a)
s=this.a
r=s.b
return r===0?"Wiederholt: "+A.bf(s.a):""+(r+1)+" Schritte wiederholt."},
$S:5}
A.kJ.prototype={
$0(){var s=this.a
return s.n(new A.kG(s))},
$S:0}
A.kG.prototype={
$0(){return A.dO(this.a,null,null)},
$S:1}
A.kK.prototype={
$0(){var s=this.b
return s.n(new A.kF(this.a,s))},
$S:0}
A.kF.prototype={
$0(){return A.dO(this.b,this.a.a+1,null)},
$S:1}
A.kL.prototype={
$1(a){return A.l(a).length!==0},
$S:7}
A.kM.prototype={
$0(){var s=this.a
return s.n(new A.kE(s))},
$S:0}
A.kE.prototype={
$0(){var s=0,r=A.C(t.H),q,p=this,o,n,m,l,k
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:l=p.a
s=3
return A.n(l.b.aO("Name der Version (z. B. \xbbMonatsende\xab): Sie bleibt, auch wenn alte Schritte gehen."),$async$$0)
case 3:k=b
if(k==null||B.a.D(k).length===0){s=1
break}o=A.v(t.N,t.z)
o.j(0,"store",l.c.a)
n=B.a.D(k)
o.j(0,"name",n)
m=l.aQ
if(m!=null)o.j(0,"by",m)
s=4
return A.n(l.S("mark",o),$async$$0)
case 4:l.ad("Version \xbb"+n+"\xab gespeichert.")
s=5
return A.n(l.a4(),$async$$0)
case 5:case 1:return A.A(q,r)}})
return A.B($async$$0,r)},
$S:1}
A.kN.prototype={
$0(){var s=this.a
return s.n(new A.kD(s,this.b))},
$S:0}
A.kD.prototype={
$0(){var s=0,r=A.C(t.H),q,p=this,o,n
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=3
return A.n(o.b.aD("Version \xbb"+A.b(n.h(0,"name"))+"\xab wiederherstellen? Die Daten sind danach wie zu dieser Version; \xbbR\xfcckg\xe4ngig\xab nimmt das zur\xfcck."),$async$$0)
case 3:if(!b){s=1
break}s=4
return A.n(o.T("restore",A.h(["name",n.h(0,"name")],t.N,t.z),new A.kB(n)),$async$$0)
case 4:case 1:return A.A(q,r)}})
return A.B($async$$0,r)},
$S:1}
A.kB.prototype={
$1(a){t.P.a(a)
return"Version \xbb"+A.b(this.a.h(0,"name"))+"\xab wiederhergestellt."},
$S:5}
A.kZ.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.l7.prototype={
$1(a){var s=0,r=A.C(t.H),q=this
var $async$$1=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:s=2
return A.n(q.a.T("undo",A.h(["steps",a],t.N,t.z),new A.l8(a,q.b)),$async$$1)
case 2:return A.A(null,r)}})
return A.B($async$$1,r)},
$S:73}
A.l8.prototype={
$1(a){var s
t.P.a(a)
s=this.a
return s===1?"Zur\xfcckgenommen: "+A.bf(J.jZ(this.b)):""+s+" Schritte zur\xfcckgenommen (\xbbWiederholen\xab holt sie wieder)."},
$S:5}
A.l_.prototype={
$0(){return this.a.n(new A.kY(this.b,this.c))},
$S:0}
A.kY.prototype={
$0(){return this.a.$1(this.b-1)},
$S:1}
A.l0.prototype={
$0(){return this.a.n(new A.kX(this.b,this.c))},
$S:0}
A.kX.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.l1.prototype={
$0(){var s=this.a
return s.n(new A.kW(s))},
$S:0}
A.kW.prototype={
$0(){return A.dO(this.a,null,null)},
$S:1}
A.l2.prototype={
$0(){var s=this.a
return s.n(new A.kV(s,this.b,this.c))},
$S:0}
A.kV.prototype={
$0(){return A.dO(this.a,this.b,A.l(this.c.h(0,"name")))},
$S:1}
A.l3.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.l4.prototype={
$1(a){A.ab(a)},
$S:19}
A.l6.prototype={
$1(a){var s=A.eZ(this.a,a,t.S)
if(s==null)s=a
if(typeof s!=="number")return s.cC()
return new A.cQ(A.b(s+1),null,!1,null)},
$S:41}
A.l5.prototype={
$2(a,b){var s,r,q,p,o=this,n=null,m=o.a
if(!(a>=0&&a<m.length))return A.e(m,a)
m=m[a]
s=o.b
if(!(b>=0&&b<s.length))return A.e(s,b)
r=m.h(0,s[b])
m=A.eZ(o.c,a,t.S)
if(m==null)m=a
if(!(b<s.length))return A.e(s,b)
q=new A.x(m,s[b])
s=A.ax(r)
m=o.d
p=m.R(q)?B.aa:B.x
if(m.R(q)){m=m.h(0,q)
m="vorher: "+A.b(m==null?"leer":m)}else m=n
return new A.aZ(s,typeof r=="number",p,m,n,n,n,n)},
$S:27}
A.o3.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.c)},
$S:2}
A.o1.prototype={
$2(a,b){var s=this.a,r=A.F(s)
return A.a0(new A.t(s,r.i("u(1)").a(new A.o2(a,b)),r.i("t<1>")),t.jh)},
$S:77}
A.o2.prototype={
$1(a){var s=this.a,r=t.jh.a(a).b.a,q=!1
if(s>=r[0])if(s<=r[2]){s=this.b
s=s>=r[1]&&s<=r[3]}else s=q
else s=q
return s},
$S:78}
A.nY.prototype={
$1(a){var s=this.a
return s.n(new A.nX(s,this.b,this.c,a))},
$S:4}
A.nX.prototype={
$0(){var s,r=this,q=r.a,p=r.b.h(0,"name"),o=r.d
if(B.a.E(o,"=")){o=B.a.L(o,1)
s=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
o="="+(s.b.test(o)||B.a.t(o,"pl.col(")?o:A.z2(o,q.gah()))}else o=A.hq(o,null)
s=t.N
return q.dH("set_cells",A.h(["sheet",p,"cells",A.c([A.h(["cell",r.c,"value",o],s,t.X)],t.ke)],s,t.z))},
$S:8}
A.o_.prototype={
$1(a){return this.a.h(0,a)},
$S:79}
A.o0.prototype={
$2(a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=this,a2=null
if(a1.a.R(new A.x(a3,a4)))return a2
s=a1.b.h(0,new A.x(a3,a4))
r=s==null
if(r)q=B.Q
else{p=t.Y.a(a1.c.h(0,A.b(J.am(s,4))))
q=p==null?B.Q:p}o=a1.d.$2(a3,a4)
p=o==null
n=p?a2:o.b
m=r?"":A.b(J.am(s,2))
l=a1.e.h(0,new A.x(a3,a4))
k=J.j(q.h(0,"bold"),!0)
j=J.j(q.h(0,"italic"),!0)
i=A.a4(q.h(0,"fill"))
h=A.a4(q.h(0,"color"))
g=A.a4(q.h(0,"align"))
if(g==null){g=A.q("^-?[\\d.,]+%?$",!0,!1,!1)
g=g.b.test(m)?"right":a2}f=l==null
e=f?a2:l.a
if(e==null)e=1
f=f?a2:l.b
if(f==null)f=1
d=p?a2:B.aB.h(0,o.a.h(0,"kind"))
if(n==null)c=""
else{c=n.a
b=a3===c[0]?"t":""
a=a3===c[2]?"b":""
a0=a4===c[1]?"l":""
c=a4===c[3]?"r":""
c=b+a+a0+c}r=!r&&J.am(s,3)!=null
b=J.j(a1.f,new A.x(a3,a4))
if(p)p=a2
else{p=o.a
a=p.h(0,"kind")
a0=B.A.h(0,a)
a=a0==null?A.b(a):a0
p=a+" "+A.b(p.h(0,"name"))}return new A.dm(m,k,j,i,h,g,e,f,d,c,r,b,p,new A.nV(a1.r,a3,a4))},
$S:80}
A.nV.prototype={
$0(){var s=this.a
s.fy=new A.x(this.b,this.c)
s.J()},
$S:0}
A.nZ.prototype={
$0(){var s=this.b
return s.n(new A.nW(this.a,s))},
$S:0}
A.nW.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.b
p.fx=q.a.a+600
s=2
return A.n(A.iY(p),$async$$0)
case 2:p.J()
return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.og.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.c)},
$S:2}
A.oh.prototype={
$0(){return A.j1(this.a)},
$S:1}
A.o9.prototype={
$1(a){var s
t.P.a(a)
s=this.a.a
return"Tabelle "+s[1]+" erstellt: "+s[3]+"!"+s[2]+"."},
$S:5}
A.oa.prototype={
$1(a){var s=this.a,r=this.b.a,q=A.EI(s,a,r[3])
s.f=new A.cX([r[0],r[1],q.b,q.a])
s.J()},
$S:4}
A.ob.prototype={
$0(){var s=this.a,r=this.b.a,q=r[3],p=r[2]
s.f=new A.cX([!r[0],r[1],p,q])
s.J()},
$S:0}
A.oc.prototype={
$1(a){var s=this.a,r=this.b.a,q=r[3],p=r[2]
s.f=new A.cX([r[0],A.j4(s,a),p,q])
s.J()},
$S:4}
A.od.prototype={
$0(){var s=this.a
s.f=null
s.J()},
$S:0}
A.oe.prototype={
$0(){var s=this.a
return s.n(A.EJ(s))},
$S:0}
A.rZ.prototype={
$0(){var s=0,r=A.C(t.H),q=1,p=[],o=this,n,m,l,k,j,i,h
var $async$$0=A.D(function(a,b){if(a===1){p.push(b)
s=q}for(;;)switch(s){case 0:q=3
m=o.b
l=o.a
k=o.c
s=6
return A.n(m.S("rows",A.h(["store",l.c,"region",l.b,"view",l.a,"offset",k*300,"limit",300],t.N,t.z)),$async$$0)
case 6:n=b
j=m.c
if(j.a==l.c&&j.c==l.b&&m.Q.t(0,k))m.z.j(0,k,new A.x(A.H(J.am(n,"rows")),J.bt(t.j.a(J.am(n,"index")),t.S)))
q=1
s=5
break
case 3:q=2
h=p.pop()
o.b.Q.O(0,o.c)
s=5
break
case 2:s=1
break
case 5:o.b.J()
return A.A(null,r)
case 1:return A.z(p.at(-1),r)}})
return A.B($async$$0,r)},
$S:1}
A.rY.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:q.a.$0()
p=q.b
s=2
return A.n(A.cC(p),$async$$0)
case 2:p.J()
return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.tl.prototype={
$0(){return A.bQ(this.a)},
$S:12}
A.rR.prototype={
$1(a){return"\xbb"+A.b(t.P.a(a).h(0,"name"))+"\xab"},
$S:5}
A.oj.prototype={
$1(a){t.P.a(a)
return J.j(a.h(0,"name"),this.a)&&a.h(0,"derived")!=null},
$S:2}
A.oi.prototype={
$1(a){var s
t.P.a(a)
s=a.h(0,"recalculate")!=null?this.b.bi(a):""
return"Spalte "+this.a+" angelegt. "+s},
$S:5}
A.tk.prototype={
$1$at(a){return A.du(this.a,a)},
$0(){return this.$1$at(null)},
$S:81}
A.rk.prototype={
$1(a){t.P.a(a)
return"PivotTable \xbb"+this.a.a+"\xab angelegt: Felder in \xbbZeilen\xab und \xbbWerte\xab ziehen. Ein Doppelklick auf ihren Reiter benennt sie um."},
$S:5}
A.rT.prototype={
$1(a){t.P.a(a)
return J.j(a.h(0,"dtype"),"String")&&a.h(0,"logic")==null},
$S:2}
A.tc.prototype={
$1(a){var s=A.q("(^|_)(id|nr|nummer|no|number|jahr|year|monat|month|plz)$",!1,!1,!1)
return s.b.test(a)},
$S:7}
A.td.prototype={
$4(a,b,c,d){var s,r,q
t.P.a(c)
t.Q.a(d)
s=t.N
r=A.v(s,t.z)
r.j(0,"source",this.a)
r.j(0,"group",A.c([a],t.s))
if(d!=null)r.j(0,"every",d)
q=this.b
r.j(0,"values",A.c([A.h(["name",B.b.gA(q),"column",B.b.gA(q),"how","sum"],s,s)],t.gm))
r.j(0,"sort",A.c([A.h(["column",b,"desc",b!==a],s,t.K)],t.ic))
r.j(0,"chart",c)
return r},
$3(a,b,c){return this.$4(a,b,c,null)},
$S:165}
A.t9.prototype={
$1(a){var s=this,r=s.b,q=t.aY.a(a).a
return!s.a.t(0,A.b(r.c.a)+"|"+s.c+"|"+q[0])&&!s.d.t(0,A.j4(r,q[2]).toLowerCase())},
$S:83}
A.ta.prototype={
$0(){var s=this.b
return s.n(new A.t8(this.a,s))},
$S:0}
A.t8.prototype={
$0(){var s=this.a
return A.cA(this.b,s.b,s.a)},
$S:1}
A.tb.prototype={
$0(){var s=this.b
s.ba("suggestions",A.b(s.c.a)+"|"+this.c+"|"+this.a.c,!0)
s.J()},
$S:0}
A.ot.prototype={
$1(a){return t.c0.a(a).b===this.a.h(0,"kind")},
$S:84}
A.ou.prototype={
$1(a){var s,r=A.q("^(\\d{4})-(\\d{2})-(\\d{2})",!0,!1,!1),q=a==null,p=r.X(A.b(q?"":a))
if(p==null)return q||J.j(a,"")?"(leer)":A.ax(a)
r=this.a
q=J.d_(r)
if(q.P(r,"year")){r=p.b
if(1>=r.length)return A.e(r,1)
r=r[1]
r.toString}else{r=q.P(r,"month")
q=p.b
s=q.length
if(r){if(2>=s)return A.e(q,2)
r=A.b(q[2])+"."+A.b(q[1])}else{if(3>=s)return A.e(q,3)
r=A.b(q[3])+"."+A.b(q[2])+"."+A.b(q[1])}}return r},
$S:15}
A.ov.prototype={
$1(a){return typeof a=="number"?a:0/0},
$S:86}
A.rl.prototype={
$2(a,b){var s
A.l(a)
s=!0
if(b!=null)if(!(t.j.b(b)&&J.d2(b)))s=typeof b=="string"&&b.length===0
return s},
$S:87}
A.rm.prototype={
$1(a){return"PivotTable neu berechnet. "+this.a.bi(t.P.a(a))},
$S:5}
A.ti.prototype={
$1(a){var s=this.a
return s.n(new A.tj(s,this.b,t.Q.a(a)))},
$S:88}
A.tj.prototype={
$0(){var s=A.bj(this.b,t.N,t.z)
s.j(0,"chart",this.c)
return A.bP(this.a,s)},
$S:1}
A.te.prototype={
$0(){var s=this.b
return this.a.$1(A.h(["kind","bar","x",s.gA(s),"y",this.c],t.N,t.z))},
$S:0}
A.tf.prototype={
$0(){var s=this.b
return this.a.$1(A.h(["kind","line","x",s.gA(s),"y",this.c],t.N,t.z))},
$S:0}
A.tg.prototype={
$0(){return this.a.$1(A.h(["kind","spread","y",this.b],t.N,t.z))},
$S:0}
A.th.prototype={
$0(){return this.a.$1(null)},
$S:0}
A.rC.prototype={
$1(a){var s=this.a,r=A.F(s)
r=A.a0(new A.t(s,r.i("u(1)").a(new A.rD(a)),r.i("t<1>")),t.P)
return A.H(r==null?null:J.am(r,"columns"))},
$S:89}
A.rD.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.rH.prototype={
$1(a){var s,r,q,p=A.c([],t.s)
for(s=this.a.$1(a),r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q)p.push(A.l(s[q].h(0,"name")))
return p},
$S:90}
A.rI.prototype={
$1(a){var s=this.a
return s.n(new A.rJ(s,this.b,t.P.a(a)))},
$S:28}
A.rJ.prototype={
$0(){var s=A.bj(this.b,t.N,t.z)
s.v(0,this.c)
return A.bP(this.a,s)},
$S:1}
A.rE.prototype={
$1(a){var s,r,q,p,o=A.zQ(this.a,t.N)
for(s=this.b,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q)o.q(0,A.b(s[q].h(0,"name")))
if(!o.t(0,a))return a
for(s=a+"_",p=2;;++p){r=s+p
if(!o.t(0,r))return r}},
$S:9}
A.ro.prototype={
$1(a){var s,r,q,p,o,n,m,l=this
if(B.b.t(l.a,a)){s=l.b
s=s.t(s,a)}else s=!0
if(s)return
s=t.N
r=A.v(s,t.z)
q=l.b
s=A.S(q,s)
s.push(a)
r.j(0,"group",s)
if(q.gk(0)===0)s=A.By(l.d,l.e,A.c([a],t.s))
else{s=A.c([],t.t)
for(p=l.f,o=p.length,n=0;n<p.length;p.length===o||(0,A.p)(p),++n){m=p[n]
if(!J.j(m.h(0,"column"),a)||J.j(m.h(0,"how"),"count"))s.push(m)}}r.j(0,"values",s)
if(q.gk(0)===0)r.j(0,"sort",null)
l.c.$1(r)},
$S:4}
A.rp.prototype={
$1(a){var s,r,q,p=this,o=p.a
if(o.gk(0)===0)return p.b.aa("Erst eine Spalte in \xbbje\xab legen: Werte fassen die Zeilen einer Gruppe zusammen.",!0)
s=a==="#"
if(!s)o=!B.b.t(p.c,a)||o.t(o,a)
else o=!1
if(o)return
o=A.S(p.e,t.P)
r=p.f
q=t.N
o.push(s?A.h(["name",r.$1("anzahl"),"how","count"],q,q):A.h(["name",r.$1(a),"column",a,"how","sum"],q,q))
p.d.$1(A.h(["values",o],q,t.z))},
$S:4}
A.rF.prototype={
$1(a){var s,r,q="name"
t.P.a(a)
if(a.h(0,"expr")!=null)s=A.b(a.h(0,q))
else if(J.j(a.h(0,"how"),"count"))s="Anzahl"
else{s=J.j(a.h(0,q),a.h(0,"column"))?"":A.b(a.h(0,q))+": "
r=A.a0(new A.t(B.Z,t.kz.a(new A.rG(a)),t.g3),t.O)
r=r==null?null:r.b
s=s+A.b(r==null?a.h(0,"how"):r)+" "+A.b(a.h(0,"column"))}return s},
$S:5}
A.rG.prototype={
$1(a){return t.O.a(a).a===this.a.h(0,"how")},
$S:29}
A.rq.prototype={
$1(a){return this.a.$1(A.h(["source",a,"join",null,"group",null,"values",null,"filter",null,"filter_text",null,"sort",null],t.N,t.z))},
$S:4}
A.rr.prototype={
$1(a){var s,r,q,p,o,n,m,l=this
if(a.length===0)return l.a.$1(A.h(["join",null],t.N,t.z))
s=l.b
r=s.$1(a)
q=s.$1(l.c.h(0,"source"))
s=J.a8(r)
p=A.F(q)
o=t.N
n=A.a0(new A.t(q,p.i("u(1)").a(s.gjs(r)),p.i("t<1>")),o)
p=n==null
m=p?B.b.gA(q):n
l.a.$1(A.h(["join",A.h(["table",a,"on",A.c([A.c([m,p?s.gA(r):n],t.s)],t.E)],o,t.K)],o,t.z))},
$S:4}
A.rs.prototype={
$1(a){var s=t.N,r=t.z,q=A.bj(this.b,s,r),p=this.c
q.j(0,"on",A.c([A.c([a,p.$ti.y[1].a(J.am(p.a,1))],t.s)],t.E))
return this.a.$1(A.h(["join",q],s,r))},
$S:4}
A.ru.prototype={
$1(a){var s=t.N,r=t.z,q=A.bj(this.b,s,r),p=this.c
q.j(0,"on",A.c([A.c([p.$ti.y[1].a(J.am(p.a,0)),a],t.s)],t.E))
return this.a.$1(A.h(["join",q],s,r))},
$S:4}
A.rw.prototype={
$1(a){var s,r,q
try{this.a.$1(A.h(["filter",A.HA(a,this.b),"filter_text",B.a.D(a)],t.N,t.z))}catch(r){q=A.ad(r)
if(t.lW.b(q)){s=q
this.c.aa(s.ger(),!0)}else throw r}},
$S:4}
A.rv.prototype={
$2(a,b){return A.zi(a,b,new A.i4(this.a,B.bQ,B.K,this.b.gdf().d))},
$S:13}
A.rx.prototype={
$0(){var s=this,r=null,q=s.a,p=A.l(q.h(0,"name"))
return new A.k(r,r,p,B.d,r,p,new A.rn(B.b.t(B.P,q.h(0,"dtype")),s.b,s.c,p,s.d),"Ziehen: in \xbbje\xab (eine Zeile je Wert) oder in \xbbWerte\xab (zusammengefasst je Gruppe)",!1,!1,r,r,B.c)},
$S:20}
A.rn.prototype={
$0(){var s,r,q=this
if(q.a){s=q.b
s=!s.gH(s)}else s=!1
r=q.d
return s?q.c.$1(r):q.e.$1(r)},
$S:0}
A.ry.prototype={
$0(){var s,r,q,p,o,n=A.v(t.N,t.z),m=A.c([],t.s)
for(s=this.b,r=s.$ti,q=new A.T(s,s.gk(0),r.i("T<J.E>")),p=this.c,r=r.i("J.E");q.l();){o=q.d
if(o==null)o=r.a(o)
if(o!==p)m.push(o)}n.j(0,"group",m)
if(J.az(s.a)===1)n.j(0,"values",null)
return this.a.$1(n)},
$S:0}
A.rz.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this,i=A.c([],t.t)
for(s=j.c,r=s.length,q=j.d,p=t.N,o=t.z,n=j.a,m=0;m<s.length;s.length===r||(0,A.p)(s),++m){l=s[m]
if(l===q){k=A.dg(null,null,p,o)
k.v(0,l)
k.j(0,"how",n.a)}else k=l
i.push(k)}return j.b.$1(A.h(["values",i],p,o))},
$S:0}
A.rA.prototype={
$0(){var s,r,q,p,o,n=A.c([],t.t)
for(s=this.b,r=s.length,q=this.c,p=0;p<s.length;s.length===r||(0,A.p)(s),++p){o=s[p]
if(o!==q)n.push(o)}return this.a.$1(A.h(["values",n],t.N,t.z))},
$S:0}
A.rB.prototype={
$1(a){return J.j(t.P.a(a).h(0,"how"),"count")},
$S:2}
A.rt.prototype={
$0(){return this.a.$1("#")},
$S:0}
A.r4.prototype={
$1(a){var s=this.a.y.b,r=A.F(s)
return A.a0(new A.t(s,r.i("u(1)").a(new A.r5(a)),r.i("t<1>")),t.P)},
$S:95}
A.r5.prototype={
$1(a){return J.j(t.P.a(a).h(0,"column"),this.a)},
$S:2}
A.r8.prototype={
$1(a){var s=this.a,r=this.b
s.ba(a,r,!s.aL(a).t(0,r))
s.J()},
$S:4}
A.pY.prototype={
ho(a){var s=0,r=A.C(t.H),q=this,p,o
var $async$$1=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:p=q.a
o=A.v(t.N,t.z)
o.j(0,"store",p.c.a)
o.j(0,"region",p.c.c)
o.v(0,a)
s=2
return A.n(p.S("layout",o),$async$$1)
case 2:s=3
return A.n(p.a4(),$async$$1)
case 3:return A.A(null,r)}})
return A.B($async$$1,r)},
$1(a){return this.ho(t.P.a(a))},
$S:96}
A.pX.prototype={
$1(a){return t.P.a(a).h(0,"logic")!=null},
$S:2}
A.r9.prototype={
$1(a){var s
t.P.a(a)
s=a.h(0,"polars")
return s==null?a.h(0,"dtype"):s},
$S:45}
A.pW.prototype={
$2(a,b){var s,r,q
t.P.a(a)
s=A.jI(this.a.$1(a))
r=B.a.D(b)
q=a.h(0,"polars")
if(B.a.E(A.b(q==null?"":q),"Decimal")&&B.a.t(r,",")&&A.jP(r)!=null)return B.a.a0(A.a9(r,".",""),",",".")
if(s==null||r.length===0)return A.hq(b,A.a4(a.h(0,"dtype")))
q=A.Hh(b,s)
return q==null?A.a_("\xbb"+r+"\xab ist keiner der Werte von "+A.b(a.h(0,"name"))+": "+B.b.C(s,", ")+". (Weitere Werte: im Men\xfc der Spalte unter Typ.)"):q},
$S:98}
A.r0.prototype={
$1(a){var s
t.P.a(a)
s=A.v(t.N,t.z)
if(this.a)s.j(0,"sheet",B.b.ga5(this.b).h(0,"sheet"))
s.v(0,a)
return s},
$0(){return this.$1(B.B)},
$S:99}
A.r1.prototype={
$2(a,b){var s,r,q,p,o,n
t.Q.a(b)
s=this.a
r=s.id
if(r!=null&&a!==r.a[2]&&!this.b){r=r.a
q=B.e.aw(r[0],0,r[3].length)
p=A.Du(s,a,r[3])
o=r[3]
n=B.a.u(o,0,q)+p+B.a.L(o,q)
o=q+p.length
s.id=new A.eu([o,r[1],r[2],n])
s.k2=new A.es(o,++s.k3,n)
A.AJ(s)
s.J()
return null}r=s.go
if((r==null?null:r.a[1])!==a)s.go=null
r=s.db
s.db=a
s.sh7(b)
if(a!==r){s.k2=null
s.sbU(null)
s.id=null
if(s.ok==="card")s.n(new A.r2(s))}s.J()},
$1(a){return this.$2(a,null)},
$S:100}
A.r2.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.n(A.dN(p),$async$$0)
case 2:p.J()
return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.pc.prototype={
$2(b0,b1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3=this,a4=null,a5="name",a6="logic",a7="^\\s*=?\\s*\\(?pl\\.",a8="pl.col(",a9={}
if(b1>=a3.a){s=a3.b
if(b0<s.at){r=A.c5(s,b0)
q=r==null?a4:r.b}else q=a4
return new A.aZ("",!1,B.x,a4,a4,q==null?a4:new A.pi(s,q),a4,a4)}s=a3.c
if(!(b1>=0&&b1<s.length))return A.e(s,b1)
p=s[b1]
o=A.l(p.h(0,a5))
s=a3.b
if(b0>=s.at){n=!0
if(a3.d)if(!a3.e.$1(p)){r=a3.f&&o==="sheet"
n=r}s=n?a4:new A.pj(s,a3.w,o,a3.x,p)
return new A.aZ("",!1,B.x,a4,new A.pk(a3.r,o),s,a4,a4)}m=A.c5(s,b0)
if(m==null)return B.a5
a9.a=a9.b=null
l=a9.b=m.a
a9.a=m.b
k=l.h(0,o)
r=a3.y
if(r){j=a3.z.h(0,l.h(0,a5))
i=j==null?B.B:j}else i=p
if(i.h(0,a6)!=null)h=!r||o==="value"
else h=!1
if(r)g=a4
else{j=A.H(i.h(0,"exceptions"))
f=A.F(j)
g=A.a0(new A.t(j,f.i("u(1)").a(new A.pl(a9)),f.i("t<1>")),t.P)}if(r)n=o!=="value"||h
else{n=!0
if(!(a3.f&&o==="sheet")){if(!J.j(i.h(0,"derived"),!0))if(h)j=!(g!=null&&g.h(0,a6)==null)
else j=!1
else j=n
n=j}}e=!1
if(h)if(g==null){j=!(a3.f&&o==="sheet")
e=j}d=r?A.l(a9.b.h(0,a5)):o
if(e){j=i.h(0,a6)
f=A.b(j)
c=A.q(a7,!0,!1,!1)
b="= "+(c.b.test(f)||B.a.t(f,a8)?A.b(j):A.bA(A.b(j),s.gah(),!0,!0))}else if(k==null)b=""
else{if(typeof k=="number")j=A.aW(k)
else if(A.dH(k))j=A.ax(k)
else{if(typeof k=="string"){j=A.q("^(Date|Decimal)",!0,!1,!1)
f=A.b(a3.Q.$1(i))
j=j.b.test(f)}else j=!1
j=j?A.jS(k,a3.Q.$1(i)):A.b(k)}b=j}j=a3.as
if(j!=null&&o===s.id.a[2]&&j.R(a9.a))return new A.aZ(A.ax(j.h(0,a9.a)),typeof j.h(0,a9.a)=="number",B.av,"Vorschau: Das erg\xe4be die Formel, die gerade getippt wird",new A.pm(a3.r,d,g),a4,a4,a4)
j=A.Cz(k,i.h(0,"format"))
if(j==null)j=A.jS(k,a3.Q.$1(i))
a=n||r?a4:A.jI(a3.Q.$1(i))
A:{f={}
f.a=null
c=a4
if(a!=null){f.a=a
f=new A.pn(f,s)
break A}f=c
break A}c=g==null
a0=!c
if(a0)a1=B.aa
else if(!h)a1=B.x
else if(!J.j(i.h(0,"state"),"kept"))a1=B.a8
else a1=s.gcH()?B.au:B.a9
if(h&&c&&J.j(i.h(0,"state"),"kept")&&s.gcH()){c=i.h(0,a6)
a0=A.b(c)
a2=A.q(a7,!0,!1,!1)
c="Noch der Wert vor der \xc4nderung: Diese Formel rechnet die Mappe (Formeln \u203a Neu berechnen). = "+(a2.b.test(a0)||B.a.t(a0,a8)?A.b(c):A.bA(A.b(c),s.gah(),!0,!0))}else if(a0)if(g.h(0,a6)!=null){c=g.h(0,a6)
a0=A.b(c)
a2=A.q(a7,!0,!1,!1)
c="Eigene Formel dieser Zeile: = "+(a2.b.test(a0)||B.a.t(a0,a8)?A.b(c):A.bA(A.b(c),s.gah(),!0,!0))}else c="Fester Wert in einer berechneten Spalte"
else if(h){c=i.h(0,a6)
a0=A.b(c)
a2=A.q(a7,!0,!1,!1)
c="= "+(a2.b.test(a0)||B.a.t(a0,a8)?A.b(c):A.bA(A.b(c),s.gah(),!0,!0))}else if(J.j(i.h(0,"derived"),!0)){c=a3.at
c="Ergibt sich aus "+A.b(c==null?a4:c.h(0,"source"))+": dort \xe4ndern"}else c=a4
r=n&&!e?a4:new A.po(a9,b,s,d,e,i,r,o,a3.x)
return new A.aZ(j,typeof k=="number",a1,c,new A.pp(s,b0,o,a3.r,d,g),r,b,f)},
$S:27}
A.pi.prototype={
$1(a){var s
if(B.a.D(a).length===0)return
s=this.a
s.n(new A.ph(a,s,A.Bz(s),this.b))},
$S:4}
A.ph.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o,n,m
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:m=q.a
s=B.a.E(B.a.bl(m),"=")||B.a.E(B.a.bl(m),"pl.")?2:4
break
case 2:s=5
return A.n(A.c3(q.b,q.c+" = "+B.a.a0(B.a.D(m),A.q("^=",!0,!1,!1),""),null),$async$$0)
case 5:s=3
break
case 4:p=q.b
o=q.c
s=8
return A.n(A.c3(p,o,null),$async$$0)
case 8:s=b?6:7
break
case 6:n=t.N
s=9
return A.n(A.bR(p,A.h(["set",A.c([A.h(["row",q.d,"column",o,"value",A.hq(m,null)],n,t.X)],t.ke)],n,t.z),null),$async$$0)
case 9:case 7:case 3:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.pk.prototype={
$0(){return this.a.$1(this.b)},
$S:0}
A.pj.prototype={
$1(a){var s,r=this
if(B.a.D(a).length===0)return
s=r.a
s.n(new A.pg(s,r.b,r.c,r.d,r.e,a))},
$S:4}
A.pg.prototype={
$0(){var s=this,r=t.N,q=t.z
return A.bR(s.a,A.h(["insert",A.h(["rows",A.c([s.b.$1(A.h([s.c,s.d.$2(s.e,s.f)],r,q))],t.t)],r,t.D)],r,q),null)},
$S:8}
A.pl.prototype={
$1(a){return J.j(t.P.a(a).h(0,"row"),this.a.a)},
$S:2}
A.pm.prototype={
$0(){return this.a.$2(this.b,this.c)},
$S:0}
A.pn.prototype={
$2(a,b){return A.HW(a,b,this.a.a,new A.pf(this.b))},
$S:13}
A.pf.prototype={
$2(a,b){return A.zi(a,b,this.a.gdf())},
$S:13}
A.pp.prototype={
$0(){var s=this
s.a.dx=new A.x(s.b,s.c)
s.d.$2(s.e,s.f)},
$S:0}
A.po.prototype={
$1(a){var s,r,q=this
if(a===q.b)return
if(B.a.E(B.a.bl(a),"=")||B.a.E(B.a.bl(a),"pl.")){s=q.c
r=q.d
s.db=r
s.n(new A.pd(s,r,a))
return}if(q.e){q.c.aa(q.d+" ist berechnet: Was hier steht, ist eine Formel und beginnt mit =. F\xfcr Werte im Men\xfc der Spalte \xbbIn Daten umwandeln\xab w\xe4hlen.",!0)
return}s=q.f
r=q.c
r.n(new A.pe(q.a,r,q.r,a,A.a4(s.h(0,"dtype")),q.w,q.x,s))},
$S:4}
A.pd.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.cD(s,r,this.b,this.c)},
$S:1}
A.pe.prototype={
$0(){var s=this,r=s.a,q=s.d
if(s.c){r=r.b.h(0,"name")
r=A.h(["name",r,"value",A.hq(q,s.e==="String"?"String":"")],t.N,t.z)}else r=A.h(["row",r.a,"column",s.f,"value",s.r.$2(s.w,q)],t.N,t.X)
return A.bR(s.b,A.h(["set",A.c([r],t.ke)],t.N,t.z),null)},
$S:8}
A.r3.prototype={
$3$add(a,b,c){var s=this.a
return A.bS(s,new A.r7(s,c,a,b))},
$2(a,b){return this.$3$add(a,b,!1)},
$S:101}
A.r7.prototype={
$0(){var s,r,q=this,p=q.a.y
if(q.b){s=p.b
r=A.F(s)
r=new A.t(s,r.i("u(1)").a(new A.r6(q.c)),r.i("t<1>"))
s=r}else s=B.ac
s=A.S(s,t.P)
r=q.d
if(r!=null)s.push(A.h(["column",q.c,"desc",r],t.N,t.z))
p.shw(0,s)},
$S:0}
A.r6.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"column"),this.a)},
$S:2}
A.ra.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i=null
t.P.a(a)
s=A.l(a.h(0,"name"))
r=a.h(0,"polars")
q=A.b(r==null?a.h(0,"dtype"):r)
if(!this.a||a.h(0,"expr")!=null||J.j(a.h(0,"derived"),!0))return B.d
r=this.b
p=new A.ri(q,r,s)
o=A.c([],t.h)
for(n=this.c,m=0;m<10;++m){l={}
k=B.bs[m]
l.a=null
j=l.a=k.a
if(!n.$1(a)||B.b.t(B.bh,j))o.push(new A.k("type."+j,i,i,B.d,i,k.b,new A.rf(l,r,p),"In Polars: "+j,j===q,!1,i,i,B.c))}if(!n.$1(a))o.push(new A.k("enum.of",i,i,B.d,i,"Auswahl aus den Werten, die jetzt darin stehen (Enum)",new A.rg(r,s,p),"Die Spalte nimmt danach nur noch diese Werte an; beim Tippen gen\xfcgt der Anfang",A.jI(q)!=null,!1,i,i,B.c))
if(!n.$1(a))o.push(new A.k("other.type",i,i,B.d,i,"anderer Typ \u2026",new A.rh(r,s,q,p),i,!1,!1,i,i,B.c))
return o},
$S:102}
A.ri.prototype={
$1(a){var s=0,r=A.C(t.H),q,p=this,o,n,m
var $async$$1=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:m=a.length===0
if(m)c=m
else{s=3
break}s=4
break
case 3:m=a===p.a
if(m)c=m
else{s=5
break}s=6
break
case 5:s=7
return A.n(A.cB(p.b),$async$$1)
case 7:c=!c
case 6:case 4:if(c){s=1
break}o=p.b
n=p.c
s=8
return A.n(o.T("set_type",A.h(["region",o.c.c,"name",n,"dtype",a],t.N,t.z),new A.rj(n,a)),$async$$1)
case 8:case 1:return A.A(q,r)}})
return A.B($async$$1,r)},
$S:30}
A.rj.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" ist jetzt "+this.b+"."},
$S:5}
A.rf.prototype={
$0(){return this.b.n(new A.re(this.a,this.c))},
$S:0}
A.re.prototype={
$0(){return this.b.$1(this.a.a)},
$S:1}
A.rg.prototype={
$0(){var s=this.a
return s.n(new A.rd(s,this.b,this.c))},
$S:0}
A.rd.prototype={
$0(){var s=0,r=A.C(t.H),q,p=this,o,n,m,l,k,j,i,h,g
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:k=p.a
j=k.c
i=p.b
h=t.N
s=3
return A.n(k.S("profile",A.h(["store",j.a,"region",j.c,"column",i,"most",51],h,t.z)),$async$$0)
case 3:g=b
j=A.c([],t.s)
for(o=A.H(g.h(0,"top")),n=o.length,m=0;m<o.length;o.length===n||(0,A.p)(o),++m)j.push(A.b(o[m].h(0,"value")))
B.b.hx(j)
l=A.a0(new A.t(j,t.k.a(new A.rb()),t.B),h)
h=j.length
if(h===0){q=k.aa("Die Spalte "+i+" ist leer: Eine Auswahl braucht Werte. Unter \xbbanderer Typ \u2026\xab l\xe4sst sie sich als Enum(a, b, c) schreiben.",!0)
s=1
break}if(h>50){q=k.aa("Die Spalte "+i+" hat mehr als 50 verschiedene Werte: Das ist keine Auswahl. F\xfcr viele Werte passt \xbbKategorie\xab.",!0)
s=1
break}if(l!=null){q=k.aa("\xbb"+l+"\xab enth\xe4lt ein Komma oder eine Klammer und kann kein Wert einer Auswahl sein.",!0)
s=1
break}s=4
return A.n(p.c.$1("Enum("+B.b.C(j,", ")+")"),$async$$0)
case 4:case 1:return A.A(q,r)}})
return A.B($async$$0,r)},
$S:1}
A.rb.prototype={
$1(a){return B.a.t(A.l(a),A.q("[,()]",!0,!1,!1))},
$S:7}
A.rh.prototype={
$0(){var s=this,r=s.a
return r.n(new A.rc(r,s.b,s.c,s.d))},
$S:0}
A.rc.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:s=2
return A.n(q.a.b.ap("Typ der Spalte "+q.b+" (jeder Polars-Typ, z. B. Int32, Decimal(10, 2), Datetime(us, Europe/Berlin), Enum(klein, mittel, gro\xdf), List(String), Struct(a: Int64, b: String)); ihre Werte werden umgewandelt:",q.c),$async$$0)
case 2:p=b
s=p!=null?3:4
break
case 3:s=5
return A.n(q.d.$1(B.a.D(p)),$async$$0)
case 5:case 4:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.pZ.prototype={
$2(b3,b4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8=this,a9="name",b0=null,b1="dtype",b2="Umbenennen \u2026"
A.I(b3)
A.I(b4)
if(b3<0){if(b4<0||b4>=a8.a)return B.d
s=a8.b
if(!(b4>=0&&b4<s.length))return A.e(s,b4)
r=s[b4]
q=A.l(r.h(0,a9))
p=a8.c.$1(q)
o=a8.d&&!a8.e
n=J.j(r.h(0,"derived"),!0)
m=!n
l=a8.f
k=A.F(l)
j=A.a0(new A.t(l,k.i("u(1)").a(new A.qu(q)),k.i("t<1>")),t.P)
i=new A.r_(a8.r)
k=a8.w
h=p==null
g=!h
f=g&&!J.j(p.h(0,"desc"),!0)
e=t.h
f=A.c([new A.k("sort.up",b0,b0,B.d,b0,"Von A bis Z sortieren",new A.qv(k,q),b0,f,!1,b0,b0,B.c),new A.k("sort.down",b0,b0,B.d,b0,"Von Z bis A sortieren",new A.qw(k,q),b0,J.j(h?b0:p.h(0,"desc"),!0),!1,b0,b0,B.c)],e)
if(g)f.push(new A.k("unsort",b0,b0,B.d,b0,"Sortierung aufheben",new A.qH(k,q),b0,!1,!1,b0,b0,B.c))
if(!a8.e){k=a8.x
h=A.c([B.E,new A.k("filter.values",b0,b0,B.d,b0,"Nach Werten filtern \u2026",new A.qS(k,a8.y,q),"Neben den Daten die Werte der Spalte mit ihrer Anzahl: ankreuzen, was gezeigt wird",!1,!1,b0,b0,B.c)],e)
if(B.b.t(B.P,r.h(0,b1)))B.b.v(h,A.c([new A.k("greater.than",b0,b0,B.d,b0,"Gr\xf6\xdfer als \u2026",new A.qU(k,q),b0,!1,!1,b0,b0,B.c),new A.k("less.than",b0,b0,B.d,b0,"Kleiner als \u2026",new A.qV(k,q),b0,!1,!1,b0,b0,B.c),new A.k("between",b0,b0,B.d,b0,"Zwischen \u2026",new A.qW(k,q),b0,!1,!1,b0,b0,B.c)],e))
if(B.b.t(B.ay,r.h(0,b1)))for(d=0;d<3;++d){g={}
c=B.bo[d]
g.a=null
g.a=c.b
h.push(new A.k(b0,b0,b0,B.d,b0,c.a,new A.qX(g,k,q),b0,k.y.a.h(0,q)===g.a,!1,b0,b0,B.c))}if(k.y.a.R(q))h.push(new A.k("unfilter",b0,b0,B.d,b0,"Filter l\xf6schen",new A.qY(k,q),b0,!1,!1,b0,b0,B.c))
B.b.v(f,h)}k=a8.z
h=k===b4+1?"Fixierung l\xf6sen":"Bis hier fixieren"
g=a8.x
f.push(new A.k(b0,b0,b0,B.d,b0,h,new A.qZ(g,a8.Q,k,b4),"Die Spalten bis zu dieser bleiben beim seitlichen Rollen stehen",!1,!1,b0,b0,B.c))
if(o){if(a8.as){k=a8.at
k=!k.gH(k)}else k=!1
k=!k}else k=!1
if(k)f.push(new A.k("group.by",b0,b0,B.d,b0,"Gruppieren nach "+q+" \u2026",new A.qx(g,a8.ax,q,s),"Eine neue Tabelle: je Wert von "+q+" eine Zeile mit den Summen der Zahlenspalten. Sie folgt dieser Tabelle.",!1,!1,b0,b0,B.c))
s=a8.as
if(s&&n){n=A.c([B.E],e)
k=a8.at
if(k.t(k,q))n.push(new A.k("ungroup",b0,b0,B.d,b0,"Gruppierung aufheben",new A.qy(g,i,k,q),b0,!1,!1,b0,b0,B.c))
else if(j!=null){k=A.c([],e)
if(j.h(0,"expr")==null){h=A.c([],e)
for(d=0;d<8;++d){c={}
b=B.Z[d]
c.a=null
c.a=b.a
h.push(new A.k(b0,b0,b0,B.d,b0,b.b,new A.qz(c,g,i,l,j,q),b0,J.j(j.h(0,"how"),c.a),!1,b0,b0,B.c))}k.push(new A.k("sum.as",b0,b0,h,b0,"Werte zusammenfassen nach",b0,b0,!1,!1,b0,b0,B.c))}k.push(new A.k("rename",b0,b0,B.d,b0,b2,new A.qA(g,q,i,l,j),b0,!1,!1,b0,b0,B.c))
k.push(new A.k("out.of.derive",b0,b0,B.d,b0,"Feld entfernen",new A.qB(g,i,l,j),b0,!1,!1,b0,b0,B.c))
B.b.v(n,k)}B.b.v(f,n)}if(o&&m){n=A.c([B.E],e)
s=!s
if(s)n.push(new A.k("insert.left",b0,b0,B.d,b0,"Spalte links einf\xfcgen \u2026",new A.qC(g,b4),b0,!1,!1,b0,b0,B.c))
if(s)n.push(new A.k("insert.right",b0,b0,B.d,b0,"Spalte rechts einf\xfcgen \u2026",new A.qD(g,b4),b0,!1,!1,b0,b0,B.c))
n.push(new A.k("rename",b0,b0,B.d,b0,b2,new A.qE(g,q),b0,!1,!1,b0,b0,B.c))
a=a8.ay.$1(r)
l=J.az(a)
if(l!==0)n.push(new A.k("type",b0,b0,a,b0,"Datentyp",b0,b0,!1,!1,b0,b0,B.c))
if((!g.gM()||A.c4(g,g.c.c))&&B.b.t(B.P,r.h(0,b1))){l=A.c([],e)
for(d=0;d<7;++d){k={}
h=B.by[d]
k.a=k.b=null
a0=h.a
k.b=a0
k.a=h.b
l.push(new A.k(b0,b0,b0,B.d,b0,a0,new A.qF(k,g,q),b0,J.j(r.h(0,"format"),k.a),!1,b0,b0,B.c))}l.push(new A.k("other.format",b0,b0,B.d,b0,"Weitere Zahlenformate \u2026",new A.qG(g,q,r),b0,!1,!1,b0,b0,B.c))
n.push(new A.k("format",b0,b0,l,b0,"Zahlenformat",b0,b0,!1,!1,b0,b0,B.c))}if(s){l=a8.ch
a1=A.jL(l.$1(r))
a2={}
a2.a=null
if(a1!=null){a2.a=a1
l=A.c([],t.s)
for(k=a2.a,h=k.length,e=q+"_",d=0;d<k.length;k.length===h||(0,A.p)(k),++d)l.push(e+k[d].a)
n.push(new A.k("fields.as.columns",b0,b0,B.d,b0,"Felder als Spalten",new A.qI(a2,g,q),"Je Feld eine berechnete Spalte ("+B.b.C(l,", ")+"): Sie lassen sich filtern, sortieren und in Formeln nennen",!1,!1,b0,b0,B.c))}else if(B.b.t(B.bl,A.cI(l.$1(r)).a))n.push(new A.k("count.as.column",b0,b0,B.d,b0,"Anzahl der Elemente als Spalte",new A.qJ(g,q),"Eine berechnete Spalte "+q+"_anzahl: wie viele Elemente die Liste jeder Zeile hat",!1,!1,b0,b0,B.c))}if(a8.CW.$1(r)&&s)n.push(new A.k("to.data",b0,b0,B.d,b0,"In Daten umwandeln",new A.qK(g,q),"Die Spalte beh\xe4lt ihre Werte und wird nicht mehr berechnet",!1,!1,b0,b0,B.c))
n.push(new A.k("left",b0,b0,B.d,b0,"Nach links",b4===0?b0:new A.qL(g,q,b4),b0,!1,!1,b0,b0,B.c))
n.push(new A.k("right",b0,b0,B.d,b0,"Nach rechts",b4===a8.a-1?b0:new A.qM(g,q,b4),b0,!1,!1,b0,b0,B.c))
n.push(B.E)
n.push(new A.k("drop.column",b0,b0,B.d,b0,"Spalte l\xf6schen",new A.qN(g,q),b0,!1,!1,b0,b0,B.c))
B.b.v(f,n)}return f}s=a8.x
if(b3<s.at){n=A.c5(s,b3)
a3=n==null?b0:n.b}else a3=b0
if(a3==null||!a8.cx)return B.d
n=s.cy
a4=n.t(0,a3)&&n.a>1
if(b4>=0&&b4<a8.a){l=a8.b
if(!(b4>=0&&b4<l.length))return A.e(l,b4)
a5=l[b4]}else a5=b0
l=t.h
k=A.c([],l)
if(a5!=null&&!a8.CW.$1(a5)&&!J.j(a5.h(0,"derived"),!0)){a6=A.jI(a8.ch.$1(a5))
if(a6!=null){h=A.b(a5.h(0,a9))
g=A.c([],l)
for(f=a6.length,d=0;d<a6.length;a6.length===f||(0,A.p)(a6),++d){a7=a6[d]
e=A.c5(s,b3)
g.push(new A.k(b0,b0,b0,B.d,b0,a7,new A.qO(s,a3,a5,a7),b0,J.j(e==null?b0:e.a.h(0,a5.h(0,a9)),a7),!1,b0,b0,B.c))}B.b.v(k,A.c([new A.k(b0,b0,b0,g,b0,h+" setzen",b0,b0,!1,!1,b0,b0,B.c),B.E],l))}}if(!a8.cy){h=a8.db
B.b.v(k,A.c([new A.k("row.above",b0,b0,B.d,b0,"Zeile dar\xfcber einf\xfcgen",new A.qP(s,a3,h),b0,!1,!1,b0,b0,B.c),new A.k("row.below",b0,b0,B.d,b0,"Zeile darunter einf\xfcgen",new A.qQ(s,a3,h),b0,!1,!1,b0,b0,B.c),new A.k("row.twice",b0,b0,B.d,b0,"Zeile verdoppeln",new A.qR(s,a3,a8.b,a8.CW,b3),b0,!1,!1,b0,b0,B.c),B.E],l))}n=a4?""+n.a+" Zeilen l\xf6schen":"Zeile l\xf6schen"
k.push(new A.k("row.drop",b0,b0,B.d,b0,n,new A.qT(s,a4,a3),b0,!1,!1,b0,b0,B.c))
return k},
$S:46}
A.qu.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.r_.prototype={
$1(a){var s
t.P.a(a)
s=this.a
s.toString
s=A.bj(s,t.N,t.z)
s.v(0,a)
return s},
$S:105}
A.qv.prototype={
$0(){return this.a.$2(this.b,!1)},
$S:0}
A.qw.prototype={
$0(){return this.a.$2(this.b,!0)},
$S:0}
A.qH.prototype={
$0(){return this.a.$2(this.b,null)},
$S:0}
A.qS.prototype={
$0(){var s=this.a
return s.n(new A.qm(this.b,this.c,s))},
$S:0}
A.qm.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:q.a.$1(q.b)
p=q.c
p.ok="card"
s=2
return A.n(A.dN(p),$async$$0)
case 2:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.qU.prototype={
$0(){var s=this.a
return s.n(new A.ql(s,this.b))},
$S:0}
A.ql.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o,n
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.n(p.b.aO("Nur Zeilen, in denen "+o+" gr\xf6\xdfer ist als:"),$async$$0)
case 2:n=b
s=n!=null&&B.a.D(n).length!==0?3:4
break
case 3:s=5
return A.n(A.fE(p,o,"> "+B.a.D(n)),$async$$0)
case 5:case 4:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.qV.prototype={
$0(){var s=this.a
return s.n(new A.qk(s,this.b))},
$S:0}
A.qk.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o,n
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.n(p.b.aO("Nur Zeilen, in denen "+o+" kleiner ist als:"),$async$$0)
case 2:n=b
s=n!=null&&B.a.D(n).length!==0?3:4
break
case 3:s=5
return A.n(A.fE(p,o,"< "+B.a.D(n)),$async$$0)
case 5:case 4:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.qW.prototype={
$0(){var s=this.a
return s.n(new A.qj(s,this.b))},
$S:0}
A.qj.prototype={
$0(){var s=0,r=A.C(t.H),q,p=this,o,n,m,l,k,j,i
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:l=p.a
k=p.b
s=3
return A.n(l.b.aO("Nur Zeilen, in denen "+k+" zwischen zwei Zahlen liegt (beide eingeschlossen), z. B. 10 und 20:"),$async$$0)
case 3:j=b
i=j==null?null:A.q("^\\s*(\\S+)\\s+(?:und|bis|-)\\s+(\\S+)\\s*$",!0,!1,!1).X(j)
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
return A.n(A.fE(l,k,">= "+A.b(m)+" und <= "+A.b(o[2])),$async$$0)
case 6:case 5:case 1:return A.A(q,r)}})
return A.B($async$$0,r)},
$S:1}
A.qX.prototype={
$0(){var s=this.b
return A.bS(s,new A.qi(this.a,s,this.c))},
$S:0}
A.qi.prototype={
$0(){var s=this.a
this.b.y.a.j(0,this.c,s.a)
return s.a},
$S:0}
A.qY.prototype={
$0(){var s=this.a
return A.bS(s,new A.qh(s,this.b))},
$S:0}
A.qh.prototype={
$0(){return this.a.y.a.O(0,this.b)},
$S:0}
A.qZ.prototype={
$0(){var s=this
return s.a.n(new A.qg(s.b,s.c,s.d))},
$S:0}
A.qg.prototype={
$0(){var s=this.c+1
return this.a.$1(A.h(["frozen",this.b===s?0:s],t.N,t.z))},
$S:1}
A.qx.prototype={
$0(){var s=this,r=s.a
return r.n(new A.qe(r,s.b,s.c,s.d))},
$S:0}
A.qe.prototype={
$0(){var s=this,r=s.a,q=s.b,p=s.c,o=t.s
return A.cA(r,A.b(q.h(0,"name"))+"_nach_"+p,A.h(["source",q.h(0,"name"),"group",A.c([p],o),"values",A.By(r,s.d,A.c([p],o))],t.N,t.z))},
$S:1}
A.qy.prototype={
$0(){var s=this,r=s.a
return r.n(new A.qd(r,s.b,s.c,s.d))},
$S:0}
A.qd.prototype={
$0(){var s,r,q,p,o,n=this,m=A.v(t.N,t.z),l=A.c([],t.s)
for(s=n.c,r=s.$ti,q=new A.T(s,s.gk(0),r.i("T<J.E>")),p=n.d,r=r.i("J.E");q.l();){o=q.d
if(o==null)o=r.a(o)
if(o!==p)l.push(o)}m.j(0,"group",l)
if(J.az(s.a)===1)m.j(0,"values",null)
return A.bP(n.a,n.b.$1(m))},
$S:1}
A.qz.prototype={
$0(){var s=this,r=s.b
return r.n(new A.qc(s.a,r,s.c,s.d,s.e,s.f))},
$S:0}
A.qc.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j,i,h=this,g=A.c([],t.t)
for(s=h.d,r=s.length,q=h.e,p=t.N,o=t.z,n=h.a,m=h.f,l=0;l<s.length;s.length===r||(0,A.p)(s),++l){k=s[l]
if(k===q){j=A.dg(null,null,p,o)
j.v(0,k)
j.j(0,"how",n.a)
i=k.h(0,"column")
j.j(0,"column",i==null?m:i)}else j=k
g.push(j)}return A.bP(h.b,h.c.$1(A.h(["values",g],p,o)))},
$S:1}
A.qA.prototype={
$0(){var s=this,r=s.a
return r.n(new A.qb(r,s.b,s.c,s.d,s.e))},
$S:0}
A.qb.prototype={
$0(){var s=0,r=A.C(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f,e
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:g=p.a
f=p.b
s=3
return A.n(g.b.ap("Neuer Name des Werts "+f+":",f),$async$$0)
case 3:e=b
if(e!=null){o=B.a.D(e)
f=o.length===0||o===f}else f=!0
if(f){s=1
break}f=A.c([],t.t)
for(o=p.d,n=o.length,m=p.e,l=t.N,k=t.z,j=0;j<o.length;o.length===n||(0,A.p)(o),++j){i=o[j]
if(i===m){h=A.dg(null,null,l,k)
h.v(0,i)
h.j(0,"name",B.a.D(e))}else h=i
f.push(h)}s=4
return A.n(A.bP(g,p.c.$1(A.h(["values",f],l,k))),$async$$0)
case 4:case 1:return A.A(q,r)}})
return A.B($async$$0,r)},
$S:1}
A.qB.prototype={
$0(){var s=this,r=s.a
return r.n(new A.qa(r,s.b,s.c,s.d))},
$S:0}
A.qa.prototype={
$0(){var s,r,q,p,o,n=this,m=A.c([],t.t)
for(s=n.c,r=s.length,q=n.d,p=0;p<s.length;s.length===r||(0,A.p)(s),++p){o=s[p]
if(o!==q)m.push(o)}return A.bP(n.a,n.b.$1(A.h(["values",m],t.N,t.z)))},
$S:1}
A.qC.prototype={
$0(){var s=this.a
return s.n(new A.q9(s,this.b))},
$S:0}
A.q9.prototype={
$0(){return A.du(this.a,this.b)},
$S:1}
A.qD.prototype={
$0(){var s=this.a
return s.n(new A.q8(s,this.b))},
$S:0}
A.q8.prototype={
$0(){return A.du(this.a,this.b+1)},
$S:1}
A.qE.prototype={
$0(){var s=this.a
return s.n(new A.q7(s,this.b))},
$S:0}
A.q7.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o,n
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.n(p.b.ap("Neuer Name der Spalte "+o+" (Formeln, die sie nennen, werden mitgeschrieben):",o),$async$$0)
case 2:n=b
s=n!=null?3:4
break
case 3:s=5
return A.n(A.fG(p,o,n),$async$$0)
case 5:case 4:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.qF.prototype={
$0(){var s=this.b
return s.n(new A.q6(this.a,s,this.c))},
$S:0}
A.q6.prototype={
$0(){var s,r,q,p=this.b,o=A.v(t.N,t.z)
o.j(0,"region",p.c.c)
s=this.c
o.j(0,"name",s)
r=this.a
q=r.a
if(q!=null)o.j(0,"format",q)
return p.T("set_format",o,new A.q1(r,s))},
$S:8}
A.q1.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.b+": "+this.a.b+"."},
$S:5}
A.qG.prototype={
$0(){var s=this.a
return s.n(new A.q5(s,this.b,this.c))},
$S:0}
A.q5.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o,n,m
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
n=q.c.h(0,"format")
s=2
return A.n(p.b.ap("Zahlenformat der Spalte "+o+', wie Excel es schreibt (z. B. #,##0.00 "\u20ac", 0.0%, dd.mm.yyyy):',A.b(n==null?"":n)),$async$$0)
case 2:m=b
s=m!=null?3:4
break
case 3:s=5
return A.n(p.T("set_format",A.h(["region",p.c.c,"name",o,"format",B.a.D(m)],t.N,t.z),new A.q0(o,m)),$async$$0)
case 5:case 4:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.q0.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+": "+this.b+"."},
$S:5}
A.qI.prototype={
$0(){var s=this.b
return s.n(new A.qt(this.a,s,this.c))},
$S:0}
A.qt.prototype={
$0(){var s=0,r=A.C(t.H),q,p=this,o,n,m,l,k,j,i
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:o=p.a.a,n=o.length,m=p.b,l=p.c,k=l+"_",j=0
case 3:if(!(j<o.length)){s=5
break}i=o[j].a
s=6
return A.n(A.c3(m,k+i+' = pl.col("'+l+'").struct.field("'+i+'")',null),$async$$0)
case 6:if(!b){s=1
break}case 4:o.length===n||(0,A.p)(o),++j
s=3
break
case 5:m.db=l
case 1:return A.A(q,r)}})
return A.B($async$$0,r)},
$S:1}
A.qJ.prototype={
$0(){var s=this.a
return s.n(new A.qs(s,this.b))},
$S:0}
A.qs.prototype={
$0(){var s=this.b
return A.c3(this.a,s+'_anzahl = pl.col("'+s+'").list.len()',null)},
$S:12}
A.qK.prototype={
$0(){var s=this.a
return s.n(new A.qr(s,this.b))},
$S:0}
A.qr.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.cD(s,r,this.b,"")},
$S:1}
A.qL.prototype={
$0(){var s=this.a
return s.n(new A.qq(s,this.b,this.c))},
$S:0}
A.qq.prototype={
$0(){return A.fF(this.a,this.b,this.c-1)},
$S:1}
A.qM.prototype={
$0(){var s=this.a
return s.n(new A.qp(s,this.b,this.c))},
$S:0}
A.qp.prototype={
$0(){return A.fF(this.a,this.b,this.c+1)},
$S:1}
A.qN.prototype={
$0(){var s=this.a
return s.n(new A.qo(s,this.b))},
$S:0}
A.qo.prototype={
$0(){var s=0,r=A.C(t.H),q,p=this,o,n,m
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:o=p.a
n=p.b
s=5
return A.n(o.b.aD("Die Spalte "+n+" l\xf6schen?"),$async$$0)
case 5:m=!b
if(m)b=m
else{s=3
break}s=4
break
case 3:s=6
return A.n(A.cB(o),$async$$0)
case 6:b=!b
case 4:if(b){s=1
break}o.db=null
s=7
return A.n(o.T("drop_column",A.h(["region",o.c.c,"name",n],t.N,t.z),new A.q_(n)),$async$$0)
case 7:case 1:return A.A(q,r)}})
return A.B($async$$0,r)},
$S:1}
A.q_.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" gel\xf6scht."},
$S:5}
A.qO.prototype={
$0(){var s=this,r=s.a
return r.n(new A.qn(r,s.b,s.c,s.d))},
$S:0}
A.qn.prototype={
$0(){var s=this,r=t.N,q=t.z
return A.bR(s.a,A.h(["set",A.c([A.h(["row",s.b,"column",s.c.h(0,"name"),"value",s.d],r,q)],t.t)],r,q),null)},
$S:8}
A.qP.prototype={
$0(){var s=this.a
return s.n(new A.qf(s,this.b,this.c))},
$S:0}
A.qf.prototype={
$0(){var s=t.N
return A.bR(this.a,A.h(["insert",A.h(["at",this.b,"rows",A.c([this.c.$0()],t.t)],s,t.K)],s,t.z),null)},
$S:8}
A.qQ.prototype={
$0(){var s=this.a
return s.n(new A.q4(s,this.b,this.c))},
$S:0}
A.q4.prototype={
$0(){var s=t.N
return A.bR(this.a,A.h(["insert",A.h(["at",this.b+1,"rows",A.c([this.c.$0()],t.t)],s,t.K)],s,t.z),null)},
$S:8}
A.qR.prototype={
$0(){var s=this,r=s.a
return r.n(new A.q3(r,s.b,s.c,s.d,s.e))},
$S:0}
A.q3.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=k.a,i=t.N,h=t.z,g=A.v(i,h)
for(s=k.c,r=s.length,q=k.d,p=k.e,o=0;o<s.length;s.length===r||(0,A.p)(s),++o){n=s[o]
if(!q.$1(n)){m=A.l(n.h(0,"name"))
l=A.c5(j,p)
g.j(0,m,l==null?null:l.a.h(0,n.h(0,"name")))}}return A.bR(j,A.h(["insert",A.h(["at",k.b+1,"rows",A.c([g],t.t)],i,t.K)],i,h),null)},
$S:8}
A.qT.prototype={
$0(){var s=this.a
return s.n(new A.q2(this.b,s,this.c))},
$S:0}
A.q2.prototype={
$0(){var s,r,q=this
if(q.a){s=q.b.cy
r=A.S(s,A.r(s).c)}else r=A.c([q.c],t._)
s=q.b
s.cy.ac(0)
return A.bR(s,A.h(["delete",r],t.N,t.z),null)},
$S:8}
A.pq.prototype={
$0(){var s=this.a
return s.n(new A.p4(s,this.b))},
$S:0}
A.p4.prototype={
$0(){var s=t.N
return A.bR(this.a,A.h(["insert",A.h(["rows",A.c([this.b.$0()],t.t)],s,t.D)],s,t.z),new A.oB())},
$S:8}
A.oB.prototype={
$1(a){t.P.a(a)
return"Zeile angef\xfcgt."},
$S:5}
A.pr.prototype={
$0(){var s=this.a
return s.n(A.EZ(s))},
$S:0}
A.ps.prototype={
$0(){var s=this.a
return s.n(new A.p3(s,this.b))},
$S:0}
A.p3.prototype={
$0(){var s=this.b
return A.cA(this.a,A.b(s.h(0,"name"))+"_Auswertung",A.h(["source",s.h(0,"name")],t.N,t.z))},
$S:1}
A.pD.prototype={
$0(){var s=this.a
return s.n(new A.p2(s))},
$S:0}
A.p2.prototype={
$0(){var s=this.a,r=s.cy,q=A.S(r,A.r(r).c)
r.ac(0)
return A.bR(s,A.h(["delete",q],t.N,t.z),null)},
$S:8}
A.pO.prototype={
$0(){var s=this.a
return s.n(new A.p1(s,this.b))},
$S:0}
A.p1.prototype={
$0(){var s=0,r=A.C(t.H),q,p=this,o,n,m,l,k,j
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:k=p.a
j=k.db
if(j!=null){j=p.b.h(0,j)
j=(j==null?null:j.h(0,"logic"))==null}else j=!1
o=j?k.db:null
j=k.b
n=o==null
s=3
return A.n(j.aO("Suchen nach ("+(n?"in allen Datenspalten":"in der Spalte "+o)+"; in Text \xfcberall, wo es steht, bei Zahlen die ganze Zahl):"),$async$$0)
case 3:m=b
if(m==null||m.length===0){s=1
break}s=4
return A.n(j.aO("\xbb"+m+"\xab ersetzen durch:"),$async$$0)
case 4:l=b
if(l==null){s=1
break}j=A.v(t.N,t.z)
j.j(0,"region",k.c.c)
j.j(0,"find",m)
j.j(0,"with",l)
if(!n)j.j(0,"column",o)
s=5
return A.n(k.T("replace",j,new A.oA(m,k)),$async$$0)
case 5:case 1:return A.A(q,r)}})
return A.B($async$$0,r)},
$S:1}
A.oA.prototype={
$1(a){var s,r
t.P.a(a)
if(J.j(a.h(0,"changed"),0))s="\xbb"+this.a+"\xab kommt nicht vor."
else{s=A.b(a.h(0,"changed"))
r=a.h(0,"then")==null?"":this.b.bi(a)
r=s+" Werte ersetzt. "+r
s=r}return s},
$S:5}
A.pQ.prototype={
$0(){var s=this.a
return s.n(new A.p0(s))},
$S:0}
A.p0.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.n(p.b.aO("Name der Ansicht (Filter und Sortierung von jetzt):"),$async$$0)
case 2:o=b
s=o!=null&&o.length!==0?3:4
break
case 3:s=5
return A.n(p.T("save_view",A.h(["name",o,"region",p.c.c,"view",p.y.geJ()],t.N,t.z),new A.oz(o)),$async$$0)
case 5:case 4:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.oz.prototype={
$1(a){t.P.a(a)
return"Ansicht \xbb"+this.a+"\xab gespeichert."},
$S:5}
A.pR.prototype={
$0(){var s=this.a
return s.n(new A.p_(s))},
$S:0}
A.p_.prototype={
$0(){var s,r=this.a,q=A.v(t.N,t.z)
q.j(0,"what","xlsx")
q.j(0,"region",r.c.c)
s=r.y
if(s.a.a!==0||s.c.length!==0||s.b.length!==0)q.j(0,"view",s.gb6())
return A.eo(r,q,new A.oJ(r))},
$S:1}
A.oJ.prototype={
$1(a){t.P.a(a)
return"Als Excel-Datei gespeichert: "+A.b(a.h(0,"file"))+"."+A.BG(this.a,A.H(a.h(0,"values")))},
$S:5}
A.pS.prototype={
$0(){var s=this.a
return s.n(new A.oZ(s,this.b,this.c))},
$S:0}
A.oZ.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a
var $async$$0=A.D(function(a0,a1){if(a0===1)return A.z(a1,r)
for(;;)switch(s){case 0:d=q.a
c=d.c
a=A
s=2
return A.n(d.S("rows",A.h(["store",c.a,"region",c.c,"view",d.y.gb6(),"limit",1e5],t.N,t.z)),$async$$0)
case 2:b=a.H(a1.h(0,"rows"))
c=t.s
p=A.c([],c)
for(o=q.b,n=o.length,m=0;m<o.length;o.length===n||(0,A.p)(o),++m)p.push(A.l(o[m].h(0,"name")))
p=A.c([B.b.C(p,"\t")],c)
for(n=b.length,l=q.c,m=0;m<b.length;b.length===n||(0,A.p)(b),++m){k=b[m]
j=A.c([],c)
for(i=o.length,h=0;h<o.length;o.length===i||(0,A.p)(o),++h){g=o[h]
f=k.h(0,g.h(0,"name"))
A:{if(typeof f=="number"){e=A.aW(f)
break A}if(A.dH(f)){e=A.ax(f)
break A}if(f==null){e=""
break A}e=A.jS(f,l.$1(g))
break A}j.push(e)}p.push(B.b.C(j,"\t"))}s=3
return A.n(d.b.bG(B.b.C(p,"\n")),$async$$0)
case 3:c=b.length
p=c===1?"Zeile":"Zeilen"
d.ad(""+c+" "+p+" kopiert: In Excel einf\xfcgen (Strg+V).")
return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.pT.prototype={
$0(){var s=this.a
return s.n(new A.oY(s))},
$S:0}
A.oY.prototype={
$0(){var s=this.a
return A.eo(s,A.h(["what","csv_excel","region",s.c.c,"view",s.y.gb6()],t.N,t.z),new A.oI())},
$S:1}
A.oI.prototype={
$1(a){return"Geschrieben: "+A.b(t.P.a(a).h(0,"file"))+" (Strichpunkt, Dezimalkomma: Excel \xf6ffnet sie mit einem Doppelklick)"},
$S:5}
A.pU.prototype={
$0(){var s=this.a
return s.n(new A.oW(s))},
$S:0}
A.oW.prototype={
$0(){var s=this.a
return A.eo(s,A.h(["what","csv","region",s.c.c,"view",s.y.gb6()],t.N,t.z),new A.oH())},
$S:1}
A.oH.prototype={
$1(a){return"Geschrieben: "+A.b(t.P.a(a).h(0,"file"))},
$S:5}
A.pV.prototype={
$0(){var s=this.a
return s.n(new A.oV(s))},
$S:0}
A.oV.prototype={
$0(){var s=this.a
return A.eo(s,A.h(["what","parquet","region",s.c.c],t.N,t.z),new A.oG())},
$S:1}
A.oG.prototype={
$1(a){return"Geschrieben: "+A.b(t.P.a(a).h(0,"file"))},
$S:5}
A.pt.prototype={
$0(){return this.a},
$S:20}
A.pu.prototype={
$0(){return this.a.$1("nototals")},
$S:0}
A.pv.prototype={
$0(){return this.a.$1("nofilters")},
$S:0}
A.pw.prototype={
$0(){var s=this.a
return s.n(new A.oU(s,this.b))},
$S:0}
A.oU.prototype={
$0(){return this.a.T("dedupe",A.h(["region",this.b.h(0,"name")],t.N,t.z),new A.oF())},
$S:8}
A.oF.prototype={
$1(a){var s,r,q,p
t.P.a(a)
if(J.j(a.h(0,"removed"),0))s="Keine doppelten Zeilen: Jede Zeile kommt nur einmal vor."
else{s=A.I(a.h(0,"removed"))
r=s===1?"doppelte Zeile":"doppelte Zeilen"
q=A.I(a.h(0,"rows"))
p=q===1?"Zeile bleibt":"Zeilen bleiben"
p=""+s+" "+r+" entfernt; "+(""+q+" "+p)+"."
s=p}return s},
$S:5}
A.px.prototype={
$0(){return this.a.$1("nofields")},
$S:0}
A.py.prototype={
$0(){var s=this.a
return s.n(new A.oT(s,this.b))},
$S:0}
A.oT.prototype={
$0(){return A.bP(this.a,A.bj(this.b,t.N,t.z))},
$S:1}
A.pz.prototype={
$0(){var s=this.a
return s.n(new A.oS(s,this.b,this.c))},
$S:0}
A.oS.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o,n,m,l,k,j,i,h
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:h=A.c([],t.s)
for(p=q.a,o=p.gaf(),n=o.length,m=q.b,l=0;l<o.length;o.length===n||(0,A.p)(o),++l){k=o[l]
if(!J.j(k.h(0,"name"),m.h(0,"name")))j=J.j(k.h(0,"kind"),"table")||J.j(k.h(0,"kind"),"derived")
else j=!1
if(j)h.push(A.b(k.h(0,"name")))}o=q.c
s=2
return A.n(p.b.ap("Aus welcher Tabelle? ("+B.b.C(h,", ")+")",A.b(o.h(0,"source"))),$async$$0)
case 2:i=b
if(i!=null){h=B.a.D(i)
h=h.length!==0&&h!==o.h(0,"source")}else h=!1
s=h?3:4
break
case 3:h=A.bj(o,t.N,t.z)
h.j(0,"source",B.a.D(i))
s=5
return A.n(A.bP(p,h),$async$$0)
case 5:case 4:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.pA.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.db)},
$S:2}
A.pB.prototype={
$0(){return this.a},
$S:20}
A.pC.prototype={
$1(a){var s=this.a
return A.bS(s,new A.oR(s,a))},
$S:4}
A.oR.prototype={
$0(){return this.a.y.c=this.b},
$S:0}
A.pE.prototype={
$0(){var s=this.a
return A.bS(s,new A.oQ(s,this.b))},
$S:0}
A.oQ.prototype={
$0(){return this.a.y.a.O(0,this.b.a)},
$S:0}
A.pF.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j,i,h,g=this,f=null,e="held_rows",d="derived",c=g.a,b=A.l(c.a.h(0,"name")),a=g.b,a0=!a&&c.a.h(0,"logic")!=null,a1=g.c.$1(b),a2=a?B.bT.h(0,b):f
if(a&&b==="value")s=""
else{s=c.a.h(0,"polars")
s=A.eH(s==null?c.a.h(0,"dtype"):s)}if(!a0)r=B.x
else r=J.j(c.a.h(0,"state"),"kept")?B.a9:B.a8
if(a0){q=g.d
p=c.a.h(0,"logic")
o=A.b(p)
n=A.q("^\\s*=?\\s*\\(?pl\\.",!0,!1,!1)
p=n.b.test(o)||B.a.t(o,"pl.col(")?A.b(p):A.bA(A.b(p),q.gah(),!0,!0)
if(c.a.h(0,"why")!=null){o=!q.gM()||A.c4(q,q.c.c)?"Nicht berechnet":"Rechnet \xfcber die Excel-Mappe"
o="\n"+o+": "+A.ca(c.a.h(0,"why"))}else o=""
if(c.a.h(0,e)!=null){n=A.I(c.a.h(0,e))
if(!q.gM()||A.c4(q,q.c.c))q=(n===1?"1 Zeile":""+n+" Zeilen")+" nicht berechnet"
else q=(n===1?"1 Zeile rechnet":""+n+" Zeilen rechnen")+" \xfcber die Excel-Mappe"
q="\n"+q+": "+A.ca(c.a.h(0,"held_why"))}else q=""
n=g.e
n=A.dL(n.$1(c.a)).length===0?"":"\n"+A.dL(n.$1(c.a))
n="= "+p+o+q+n
q=n}else if(!J.j(c.a.h(0,d),!0)){q=g.e
p=A.dL(q.$1(c.a)).length===0?"Daten":"Daten \xb7 "+A.dL(q.$1(c.a))
o=q.$1(c.a)
q=p+(A.b(o==null?"":o).length===0||J.j(q.$1(c.a),"Null")?"":"\nIn Polars: "+A.b(q.$1(c.a)))}else{q=g.f
if(q.t(q,b))q="Gruppe: je Wert eine Zeile"
else{q=g.r
p=A.F(q)
m=A.a0(new A.t(q,p.i("u(1)").a(new A.p6(b)),p.i("t<1>")),t.P)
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
q=A.a0(new A.t(B.Z,t.kz.a(new A.p7(p)),t.g3),t.O)
q=q==null?f:q.b
q=A.b(q==null?p.a.h(0,"how"):q)+" von "+A.b(p.a.h(0,"column"))+" je Gruppe"
break A}q=g.w
q="aus "+A.b(q==null?f:q.h(0,"source"))
break A}}}if(a1==null)p=""
else p=J.j(a1.h(0,"desc"),!0)?" \u25bc":" \u25b2"
o=g.y.h(0,b)
n=a?f:new A.p8(c,g.d,b,g.z)
if(g.Q)k=J.j(c.a.h(0,d),!0)&&!B.b.aW(g.r,new A.p9(b))
else k=!0
if(k)k=f
else{k=g.d
k=J.j(c.a.h(0,d),!0)?new A.pa(k,b,g.w,g.r):new A.pb(k,b)}c=a?B.d:g.as.$1(c.a)
j=g.at
i=A.aP(j.h(0,b))
if(i==null)i=f
h=g.d
if(a&&b==="value"||!g.ay)a=f
else{a=h.y.a.h(0,b)
if(a==null)a=""
a=new A.aB(f,f,f,!1,f,f,a,new A.oN(h,b),"Filter","Text enth\xe4lt \u2026, oder =, !=, <, <=, >, >= mit einem Wert, oder \xbbleer\xab",!1,!1,!1)}return A.AS(b,a0,a,!1,r,a2,p,n,k,new A.oO(h,g.ax,j,b),new A.oP(g.x,b,a1),o,q,s,c,i)},
$S:106}
A.p6.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.p7.prototype={
$1(a){return t.O.a(a).a===this.a.a.h(0,"how")},
$S:29}
A.oP.prototype={
$1(a){var s
A.ab(a)
s=this.c
if(s==null)s=!1
else s=!J.j(s.h(0,"desc"),!0)?!0:null
return this.a.$3$add(this.b,s,a)},
$S:19}
A.p8.prototype={
$0(){var s=this,r=s.b,q=r.id
if(q==null||q.a[2]===s.c){r=r.as
if(r!=null){r.w=new A.x(r.w.a,s.a.b)
r.x=null}}s.d.$1(s.c)},
$S:0}
A.p9.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.pa.prototype={
$1(a){var s=this,r=s.a
return r.n(new A.oE(a,s.b,r,s.c,s.d))},
$S:4}
A.oE.prototype={
$0(){var s=0,r=A.C(t.H),q,p=this,o,n,m,l,k,j,i,h,g,f,e
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:e=B.a.D(p.a)
if(e.length===0||e===p.b){s=1
break}o=p.d
o.toString
n=t.N
m=t.z
o=A.bj(o,n,m)
l=A.c([],t.t)
for(k=p.e,j=k.length,i=p.b,h=0;h<k.length;k.length===j||(0,A.p)(k),++h){g=k[h]
if(J.j(g.h(0,"name"),i)){f=A.dg(null,null,n,m)
f.v(0,g)
f.j(0,"name",e)}else f=g
l.push(f)}o.j(0,"values",l)
s=3
return A.n(A.bP(p.c,o),$async$$0)
case 3:case 1:return A.A(q,r)}})
return A.B($async$$0,r)},
$S:1}
A.pb.prototype={
$1(a){var s=this.a
return s.n(new A.oD(s,this.b,a))},
$S:4}
A.oD.prototype={
$0(){return A.fG(this.a,this.b,this.c)},
$S:1}
A.oO.prototype={
$1(a){var s=this
return s.a.n(new A.oy(s.b,s.c,s.d,a))},
$S:107}
A.oy.prototype={
$0(){var s=this,r=t.N,q=t.z,p=A.bj(s.b,r,q)
p.j(0,s.c,B.f.aw(B.f.b1(s.d),40,900))
return s.a.$1(A.h(["widths",p],r,q))},
$S:1}
A.oN.prototype={
$1(a){var s=this.a
return A.bS(s,new A.oC(s,a,this.b))},
$S:4}
A.oC.prototype={
$0(){var s=this.b
this.a.y.a.j(0,this.c,s)
return s},
$S:0}
A.pH.prototype={
$1(a){A.ab(a)},
$S:19}
A.pG.prototype={
$1(a){var s=this.a
return s.n(new A.p5(s,a))},
$S:4}
A.p5.prototype={
$0(){return A.c3(this.a,this.b,null)},
$S:12}
A.pP.prototype={
$2(a,b){return A.zi(a,b,this.a.gdf())},
$S:13}
A.pI.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this.a,i=j.as.gdi().a,h=i[0],g=i[1],f=i[2],e=i[3]
i=A.c5(j,h)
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
l=A.c5(j,h)
k=l==null?null:l.b
if(A.ey(k)){if(!(m<r.length))return A.e(r,m)
l=r[m].h(0,"name")
if(!(m<r.length))return A.e(r,m)
i.push(A.h(["row",k,"column",l,"value",s.h(0,r[m].h(0,"name"))],o,n))}++h}}++m}if(i.length===0)return j.aa("Nichts auszuf\xfcllen: Die gew\xe4hlten Spalten sind berechnet.",!0)
j.n(new A.oX(j,i))},
$S:0}
A.oX.prototype={
$0(){var s=this.a,r=this.b
return A.bR(s,A.h(["set",r],t.N,t.z),new A.ox(r,s))},
$S:8}
A.ox.prototype={
$1(a){t.P.a(a)
return""+this.a.length+" Zellen ausgef\xfcllt. "+this.b.bi(a)},
$S:5}
A.pM.prototype={
$1(a){return this.a.RG=a},
$S:19}
A.pJ.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j=this,i=j.a,h=i.as.gdi().a,g=h[0],f=h[1],e=h[2],d=h[3]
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
l=A.c5(i,o)
if(l==null)k=null
else{l=l.a
if(!(m>=0&&m<q.length))return A.e(q,m)
k=l.h(0,q[m].h(0,"name"))}A:{if(typeof k=="number"){l=A.aW(k)
break A}if(A.dH(k)){l=A.ax(k)
break A}if(k==null){l=""
break A}if(!(m>=0&&m<q.length))return A.e(q,m)
l=A.jS(k,r.$1(q[m]))
break A}n.push(l);++m}s.push(B.b.C(n,"\t"));++o}return B.b.C(s,"\n")},
$S:108}
A.pK.prototype={
$1(a8){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0={},a1=this.a,a2=a1.as.w,a3=a2.a,a4=a2.b,a5=t.t,a6=A.c([],a5),a7=A.c([],a5)
a0.a=0
a5=t.s
s=A.c(A.a9(a8,"\r","").split("\n"),a5)
if(s.length!==0&&B.b.ga5(s).length===0){if(0>=s.length)return A.e(s,-1)
s.pop()}for(r=t.N,q=A.ba(s,0,r),p=J.a3(q.a),o=q.b,q=new A.aa(p,o,A.r(q).i("aa<1>")),n=t.z,m=this.b,l=this.c;q.l();){k=q.c
k=k>=0?new A.x(o+k,p.gp()):A.a_(A.ag())
j=a3+k.a
i=j>=a1.at
if(i)h=null
else{j=A.c5(a1,j)
h=j==null?null:j.b}g=A.v(r,n)
for(k=A.ba(A.c(k.b.split("\t"),a5),0,r),j=J.a3(k.a),f=k.b,k=new A.aa(j,f,A.r(k).i("aa<1>")),e=h==null,d=!i;k.l();){c=k.c
c=c>=0?new A.x(f+c,j.gp()):A.a_(A.ag())
b=c.b
c=a4+c.a
if(c<m){if(!(c>=0&&c<l.length))return A.e(l,c)
a=l[c]}else a=null
if(e&&d||a==null||a.h(0,"logic")!=null)++a0.a
else if(i)g.j(0,A.l(a.h(0,"name")),A.hq(b,A.a4(a.h(0,"dtype"))))
else B.b.q(a6,A.h(["row",h,"column",a.h(0,"name"),"value",A.hq(b,A.a4(a.h(0,"dtype")))],r,n))}if(g.a!==0)B.b.q(a7,g)}a5=a6.length
if(a5===0&&a7.length===0)return a1.aa("Nichts eingef\xfcgt: Die Zellen sind berechnet oder liegen neben der Tabelle.",!0)
a1.n(new A.oL(a0,a1,a6,a7,a5+B.b.aR(a7,0,new A.oM(),t.S)))},
$S:4}
A.oM.prototype={
$2(a,b){A.I(a)
t.P.a(b)
return a+b.gk(b)},
$S:43}
A.oL.prototype={
$0(){var s=this,r=s.b,q=t.N,p=A.v(q,t.z),o=s.c
if(o.length!==0)p.j(0,"set",o)
o=s.d
if(o.length!==0)p.j(0,"insert",A.h(["rows",o],q,t.D))
return A.bR(r,p,new A.ow(s.a,s.e,o,r))},
$S:8}
A.ow.prototype={
$1(a){var s,r,q=this
t.P.a(a)
s=q.c.length
s=s===0?"":", "+s+" neue Zeilen"
r=q.a.a
r=r>0?", "+r+" ausgelassen (berechnet oder neben der Tabelle)":""
return""+q.b+" Werte eingef\xfcgt"+s+r+". "+q.d.bi(a)},
$S:5}
A.pN.prototype={
$1(a){var s,r,q,p=this.a
if(a>=p.at)return B.cJ
s=A.c5(p,a)
r=s==null?null:s.b
if(r==null)return B.cK
s=p.cy.t(0,r)
q=this.b?"Zeile w\xe4hlen (zum L\xf6schen); rechte Maustaste: einf\xfcgen, verdoppeln, l\xf6schen":null
return new A.cQ(""+(r+1),q,s,new A.oK(p,r))},
$S:41}
A.oK.prototype={
$0(){var s=this.a,r=s.cy,q=this.b
if(r.t(0,q))r.O(0,q)
else r.q(0,q)
s.J()},
$S:0}
A.pL.prototype={
$0(){var s,r=this,q=null,p=r.a?t.Y.a(r.b.ay.h(0,r.c.h(0,"name"))):q,o=p==null
if(o)s=""
else{s=A.Cz(p.h(0,"sum"),r.c.h(0,"format"))
if(s==null)s=A.ax(p.h(0,"sum"))}return new A.aZ(s,!0,B.x,o?q:"Anzahl "+A.b(p.h(0,"count"))+", Minimum "+A.ax(p.h(0,"min"))+", Maximum "+A.ax(p.h(0,"max")),q,q,q,q)},
$S:110}
A.rX.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.b+" hei\xdft jetzt "+this.a.a+"."},
$S:5}
A.rU.prototype={
$1(a){t.P.a(a)
return"Spalte "+this.a+" verschoben."},
$S:5}
A.rV.prototype={
$2(a,b){return A.bq(a)+A.bq(b)},
$S:111}
A.t7.prototype={
$1(a){return B.a.a0(B.b.ga5(A.b(a).split("/")),A.q("\\.parquet$",!0,!1,!1),"")},
$S:15}
A.t4.prototype={
$0(){var s=this.a
return s.n(new A.t3(s,this.b))},
$S:0}
A.t3.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
return A.ep(s,r,A.b(this.b.h(0,"file")))},
$S:1}
A.t5.prototype={
$0(){var s=this.a
return s.n(new A.t2(s))},
$S:0}
A.t2.prototype={
$0(){return this.a.T("outside",A.h(["keep",!0],t.N,t.z),new A.t0())},
$S:8}
A.t0.prototype={
$1(a){t.P.a(a)
return"Die \xc4nderung von au\xdfen ist \xfcbernommen; \xbbR\xfcckg\xe4ngig\xab nimmt sie zur\xfcck."},
$S:5}
A.t6.prototype={
$0(){var s=this.a
return s.n(new A.t1(s))},
$S:0}
A.t1.prototype={
$0(){return this.a.T("outside",A.h(["keep",!1],t.N,t.z),new A.t_())},
$S:8}
A.t_.prototype={
$1(a){t.P.a(a)
return"Die \xc4nderung von au\xdfen ist verworfen: die Daten wie zuvor."},
$S:5}
A.on.prototype={
$2(a,b){var s
A.I(a)
s=A.aP(t.P.a(b).h(0,"cells"))
s=s==null?null:B.f.b2(s)
return a+(s==null?0:s)},
$S:43}
A.oo.prototype={
$0(){var s=this.a
return s.n(new A.om(this.b,s))},
$S:0}
A.om.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o,n,m
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:o=q.a
n=A.b(o.h(0,"cell"))
m=B.a.t(n,"!")?B.a.u(n,0,B.a.co(n,"!")):null
s=m!=null?2:3
break
case 2:p=q.b
s=4
return A.n(p.al(new A.a2(p.c.a,B.C,m)),$async$$0)
case 4:case 3:q.b.aa(n+": Excel hat "+A.ax(o.h(0,"excel"))+", hier "+A.ax(o.h(0,"here"))+".",!0)
return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.op.prototype={
$0(){var s=this.a
return s.n(new A.ol(s,this.b))},
$S:0}
A.ol.prototype={
$0(){var s=this.b,r=s.h(0,"as")
return A.cA(this.a,A.b(r==null?s.h(0,"name"):r),t.f.a(s.h(0,"spec")).U(0,t.N,t.X))},
$S:1}
A.oq.prototype={
$0(){var s=this.b
return s.n(new A.ok(this.a,s))},
$S:0}
A.ok.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o,n,m
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.b
o=p.c
n=q.a
m=n.b
s=o.c!==m?2:3
break
case 2:s=4
return A.n(p.al(new A.a2(o.a,B.i,m)),$async$$0)
case 4:case 3:p.db=A.l(n.a.h(0,"name"))
o=A.b(n.a.h(0,"name"))
n=n.a.h(0,"why")
p.ad("\xbb"+o+"\xab rechnet \xfcber die Excel-Mappe: "+A.ca(B.b.gA(A.b(n==null?"":n).split(":")))+".")
return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.or.prototype={
$0(){var s=this.a
return s.n(A.F_(s))},
$S:0}
A.os.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
s.ba("closed",r,!0)
s.J()},
$S:0}
A.rP.prototype={
$1(a){var s=this.a
return s.n(new A.rL(s,this.b,a))},
$S:4}
A.rL.prototype={
$0(){var s=this.a,r=s.c.c
r.toString
return A.cD(s,r,this.b,this.c)},
$S:1}
A.rN.prototype={
$2(a,b){return A.Dy(this.a,this.b,a,b,this.c)},
$S:112}
A.rM.prototype={
$0(){return A.AI(this.a,this.b)},
$S:0}
A.rO.prototype={
$2(a,b){return A.zi(a,b,this.a.gdf())},
$S:13}
A.rQ.prototype={
$0(){var s=this.a
return s.n(new A.rK(s))},
$S:0}
A.rK.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.a
o=!p.ck
p.ck=o
s=o?2:3
break
case 2:s=4
return A.n(A.j3(p),$async$$0)
case 4:case 3:p.J()
return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.rW.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a)},
$S:2}
A.tS.prototype={
$0(){var s=this.a
s.e=!0
s.J()
return null},
$S:0}
A.tQ.prototype={
$0(){var s=this.a
s.e=!1
s.J()
return null},
$S:0}
A.tT.prototype={
$1(a){return t.P.a(a).h(0,"derived")!=null},
$S:2}
A.tW.prototype={
$0(){var s=this.a
s.e=!1
s.d=!0
s.aH(B.aG)},
$S:0}
A.tX.prototype={
$0(){var s=this.a
return s.n(new A.tV(s))},
$S:0}
A.tV.prototype={
$0(){var s=this.a
s.e=!1
return A.fM(s)},
$S:1}
A.tY.prototype={
$0(){var s=this.a
return s.n(new A.tU(s))},
$S:0}
A.tU.prototype={
$0(){var s=this.a
s.e=!1
return A.bQ(s)},
$S:12}
A.tR.prototype={
$0(){return A.tF(this.a)},
$S:1}
A.tG.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"kind"),"derived")},
$S:2}
A.tH.prototype={
$1(a){return J.j(t.P.a(a).h(0,"kind"),"table")},
$S:2}
A.tI.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"kind"),"derived")},
$S:2}
A.tJ.prototype={
$1(a){return J.j(t.P.a(a).h(0,"kind"),"derived")},
$S:2}
A.tK.prototype={
$0(){var s=this.b
return A.Bx(this.a,A.b(s.h(0,"sheet")),A.b(s.h(0,"ref")),A.b(s.h(0,"name")))},
$S:0}
A.tL.prototype={
$0(){var s=this.a
return s.n(A.F4(s))},
$S:0}
A.tM.prototype={
$0(){return this.a.b.aP(A.h(["file",this.b],t.N,t.z))},
$S:0}
A.tN.prototype={
$0(){var s=this.a
s.e=!1
A.kh(s,"history")},
$S:0}
A.tO.prototype={
$0(){var s=this.a
return s.aH(new A.a2(s.c.a,B.D,null))},
$S:0}
A.tP.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
s.ba("steps",r,!0)
s.J()},
$S:0}
A.vp.prototype={
$0(){return A.jk(this.a)},
$S:1}
A.vm.prototype={
$1(a){return"Zur\xfcckgenommen: "+A.bf(t.P.a(a).h(0,"undone"))},
$S:5}
A.u9.prototype={
$0(){return A.kh(this.a,"legend")},
$S:0}
A.u2.prototype={
$1(a){return J.j(t.P.a(a).h(0,"name"),this.a.c.a)},
$S:2}
A.u3.prototype={
$1(a){var s=this.a
return s.aH(new A.a2(a,s.c.b,null))},
$S:4}
A.u4.prototype={
$0(){var s=this.a
return s.b.aP(s.bJ.b)},
$S:0}
A.u5.prototype={
$0(){var s=this.a
return s.n(new A.u1(s))},
$S:0}
A.u1.prototype={
$0(){return this.a.dH("run",A.v(t.N,t.z))},
$S:8}
A.u6.prototype={
$0(){var s=this.a
return s.n(A.Fj(s))},
$S:0}
A.u7.prototype={
$0(){var s=this.a
return s.n(new A.u0(s))},
$S:0}
A.u0.prototype={
$0(){return this.a.T("redo",A.v(t.N,t.z),new A.u_())},
$S:8}
A.u_.prototype={
$1(a){return"Wiederholt: "+A.bf(t.P.a(a).h(0,"redone"))},
$S:5}
A.vn.prototype={
$1(a){var s
A.l(a)
s=this.a
s.e=!1
s.b.cw("ribbon",a)
s.J()
return null},
$S:4}
A.uh.prototype={
$3(a,b,c){var s=null,r=this.a.cl.h(0,a)
return r==null?new A.k(a,s,s,B.d,s,b,s,c,!1,!1,s,s,B.c):r},
$2(a,b){return this.$3(a,b,"Zuerst eine Spalte w\xe4hlen: auf ihren Kopf oder eine ihrer Zellen klicken.")},
$S:113}
A.ux.prototype={
$1(a){return this.a.cl.h(0,a)},
$S:114}
A.ui.prototype={
$1(a){return J.j(t.P.a(a).h(0,"store"),this.a.c.a)},
$S:2}
A.uj.prototype={
$1(a){t.P.a(a)
return!J.j(a.h(0,"store"),this.a.c.a)&&!B.a.aE(A.b(a.h(0,"name")).toLowerCase(),".parquet")},
$S:2}
A.uk.prototype={
$0(){var s=this.a
return A.Bx(s,A.of(s).a,A.of(s).b,null)},
$S:0}
A.up.prototype={
$0(){var s=this.a
return s.n(new A.ug(s))},
$S:0}
A.ug.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:o=q.a
s=4
return A.n(A.bQ(o),$async$$0)
case 4:s=b?2:3
break
case 2:p=o.c.a
p.toString
s=5
return A.n(A.dw(o,p,A.A_(o)),$async$$0)
case 5:case 3:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.uq.prototype={
$0(){var s=this.a
return s.n(new A.uf(s,this.b))},
$S:0}
A.uf.prototype={
$0(){var s=this.a,r=s.c.a
r.toString
return A.ep(s,r,A.b(this.b.h(0,"name")))},
$S:1}
A.ur.prototype={
$0(){var s=this.a,r=s.c,q=r.b===B.i?r.c:null
return s.aH(new A.a2(r.a,B.z,q))},
$S:0}
A.us.prototype={
$0(){var s=this.a
return s.n(new A.ue(s))},
$S:0}
A.ue.prototype={
$0(){return this.a.dH("run",A.v(t.N,t.z))},
$S:8}
A.ut.prototype={
$0(){var s=this.a
return s.aH(new A.a2(s.c.a,B.D,null))},
$S:0}
A.uu.prototype={
$1(a){var s=this.a
return s.n(new A.ud(s,a))},
$S:4}
A.ud.prototype={
$0(){var s=this.a
return A.dx(s,A.b(s.ga1().h(0,"name")),this.b)},
$S:1}
A.uv.prototype={
$0(){var s=this.a
return s.n(new A.uc(s))},
$S:0}
A.uc.prototype={
$0(){var s=this.a
return A.cA(s,A.b(s.ga1().h(0,"name"))+"_Auswertung",A.h(["source",s.ga1().h(0,"name")],t.N,t.z))},
$S:1}
A.uw.prototype={
$1(a){var s=this.a
return s.n(new A.ub(s,a))},
$S:4}
A.ub.prototype={
$0(){var s=this.a
return A.dx(s,A.b(s.ga1().h(0,"name")),this.b)},
$S:1}
A.ul.prototype={
$0(){var s=this.a,r=s.c,q=r.b===B.z?r.c:null
return s.aH(new A.a2(r.a,B.i,q))},
$S:0}
A.um.prototype={
$0(){var s=this.a
return s.aH(new A.a2(s.c.a,B.C,null))},
$S:0}
A.un.prototype={
$0(){return A.kh(this.a,"card")},
$S:0}
A.uo.prototype={
$0(){return A.kh(this.a,"history")},
$S:0}
A.u8.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i,h,g
A:{s=!1
if(a instanceof A.k){r=a.a
if(B.a_.h(0,r)!=null){s=a.w
if(s==null)s=""
r=B.a_.h(0,r)
r.toString
r=!B.a.t(s,r)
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
i=new A.k(p,q.b,q.c,h,g,s,r,o+" ("+A.b(n)+")",m,l,k,j,i)
s=i
break A}s=a
break A}return s},
$S:115}
A.vo.prototype={
$0(){return A.jj(this.a)},
$S:1}
A.v9.prototype={
$1(a){var s,r,q,p,o,n
t.P.a(a)
s=A.c([],t.s)
for(r=A.H(a.h(0,"tables")),q=r.length,p=0;p<r.length;r.length===q||(0,A.p)(r),++p){o=r[p]
if(o.h(0,"after")!=null)s.push(A.b(o.h(0,"name"))+": "+A.b(o.h(0,"before"))+" \u2192 "+A.b(o.h(0,"after"))+" Zeilen")}n=B.b.C(s,", ")
return"Daten aus "+this.a.a[0]+" \xfcbernommen. "+n+"."},
$S:5}
A.vb.prototype={
$1(a){var s=this.a
return s.n(new A.vc(s,t.eu.a(a)))},
$S:116}
A.vc.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.a
p.sdm(q.b)
s=2
return A.n(A.fL(p),$async$$0)
case 2:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.vd.prototype={
$1(a){t.P.a(a)
return J.j(a.h(0,"kind"),"table")&&a.h(0,"derived")==null},
$S:2}
A.vl.prototype={
$1(a){t.P.a(a)
return this.a.a[1]==="replace"?"entf\xe4llt":"bleibt"},
$S:5}
A.ve.prototype={
$0(){var s=this.a
return s.n(new A.va(s))},
$S:0}
A.va.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.a
p.sdm(null)
p.sdn(null)
p.J()
return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.vf.prototype={
$0(){var s=this.b.a
return this.a.$1(new A.c8([s[0],"replace",s[2],s[3]]))},
$S:0}
A.vg.prototype={
$0(){var s=this.b.a
return this.a.$1(new A.c8([s[0],"append",s[2],s[3]]))},
$S:0}
A.vh.prototype={
$0(){var s=this,r=s.b.a,q=r[0],p=r[2]
if(p.length===0&&s.c.length!==0)p=A.c([B.b.gA(s.c)],t.s)
return s.a.$1(new A.c8([q,"upsert",p,r[3]]))},
$S:0}
A.vi.prototype={
$1(a){var s=this.b.a
return this.a.$1(new A.c8([s[0],"upsert",A.c([a],t.s),s[3]]))},
$S:4}
A.vj.prototype={
$0(){var s=this.b.a
return this.a.$1(new A.c8([s[0],s[1],s[2],!s[3]]))},
$S:0}
A.vk.prototype={
$0(){var s=this.a
return s.n(A.Fi(s))},
$S:0}
A.ua.prototype={
$1(a){t.P.a(a)
return"Tabelle "+this.b+" hei\xdft jetzt "+this.a.a+"."},
$S:5}
A.v4.prototype={
$1(a){return J.j(t.P.a(a).h(0,"kind"),"stack")},
$S:2}
A.v5.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"kind"),"stack")},
$S:2}
A.v6.prototype={
$0(){var s,r,q,p="kind",o=null,n=this.a,m=A.l(n.h(0,"name")),l=!J.j(n.h(0,p),"stack"),k=this.b,j=new A.v8(k,m),i=k.c,h=n.h(0,p),g=B.A.h(0,h)
h=g==null?A.b(h):g
g=n.h(0,p)
s=B.A.h(0,g)
g=s==null?A.b(g):s
s=l?" \xb7 Doppelklick: umbenennen":""
r=k.c
j=l?j:o
q=A.c([],t.h)
if(l)q.push(new A.k("rename",o,o,B.d,o,"Umbenennen \u2026",new A.v0(k,m),o,!1,!1,o,o,B.c))
if(J.j(n.h(0,p),"table")||J.j(n.h(0,p),"derived"))q.push(new A.k("derive.from",o,o,B.d,o,"Mit PivotTable zusammenfassen",new A.v1(k,m),"Eine neue Tabelle, die sich aus dieser ergibt und ihr folgt: gefiltert, mit einer anderen verbunden, gruppiert",!1,!1,o,o,B.c))
if(l)q.push(new A.k("delete",o,o,B.d,o,"L\xf6schen",new A.v2(k,m),o,!1,!1,o,o,B.c))
return k.iX(m,new A.a2(i.a,i.b,m),q,h,m===r.c,j,g+s)},
$S:20}
A.v8.prototype={
$1(a){var s=this.a
return s.n(new A.v3(s,this.b,a))},
$S:4}
A.v3.prototype={
$0(){return A.dx(this.a,this.b,this.c)},
$S:1}
A.v0.prototype={
$0(){var s=this.a
return s.n(new A.uZ(s,this.b))},
$S:0}
A.uZ.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o,n
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.a
o=q.b
s=2
return A.n(p.b.ap("Neuer Name der Tabelle "+o+":",o),$async$$0)
case 2:n=b
s=n!=null?3:4
break
case 3:s=5
return A.n(A.dx(p,o,n),$async$$0)
case 5:case 4:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.v1.prototype={
$0(){var s=this.a
return s.n(new A.uY(s,this.b))},
$S:0}
A.uY.prototype={
$0(){var s=this.b
return A.cA(this.a,s+"_Auswertung",A.h(["source",s],t.N,t.z))},
$S:1}
A.v2.prototype={
$0(){var s=this.a
return s.n(new A.uX(s,this.b))},
$S:0}
A.uX.prototype={
$0(){var s=0,r=A.C(t.H),q,p=this,o,n,m
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:n=p.a
m=p.b
s=3
return A.n(n.b.aD("Die Tabelle "+m+" l\xf6schen?"),$async$$0)
case 3:if(!b){s=1
break}o=n.c
s=o.c!==m?4:5
break
case 4:s=6
return A.n(n.al(new A.a2(o.a,o.b,m)),$async$$0)
case 6:case 5:s=7
return A.n(A.cB(n),$async$$0)
case 7:if(!b){s=1
break}s=10
return A.n(n.T("drop_table",A.h(["region",m],t.N,t.z),new A.uW(m)),$async$$0)
case 10:s=b!=null?8:9
break
case 8:m=n.c
s=11
return A.n(n.al(new A.a2(m.a,m.b,null)),$async$$0)
case 11:case 9:case 1:return A.A(q,r)}})
return A.B($async$$0,r)},
$S:1}
A.uW.prototype={
$1(a){t.P.a(a)
return"Tabelle "+this.a+" gel\xf6scht."},
$S:5}
A.v7.prototype={
$0(){var s=this.a
return s.n(new A.v_(s))},
$S:0}
A.v_.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:o=q.a
s=4
return A.n(A.bQ(o),$async$$0)
case 4:s=b?2:3
break
case 2:p=o.c.a
p.toString
s=5
return A.n(A.dw(o,p,A.A_(o)),$async$$0)
case 5:case 3:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.tZ.prototype={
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
A.uz.prototype={
$0(){var s=this.a
return s.n(new A.uy(s,this.b))},
$S:0}
A.uy.prototype={
$0(){return A.j5(this.a,t.f.a(this.b.b).U(0,t.N,t.z))},
$S:1}
A.uU.prototype={
$1(a){var s=0,r=A.C(t.H),q=this,p,o,n,m
var $async$$1=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:p=q.a
o=t.N
n=t.z
s=2
return A.n(p.S("open",A.h(["file",a],o,n)),$async$$1)
case 2:m=c
s=3
return A.n(p.S("run",A.h(["store",m.h(0,"store")],o,n)),$async$$1)
case 3:p.d=!1
s=4
return A.n(p.al(new A.a2(A.l(m.h(0,"store")),B.i,null)),$async$$1)
case 4:p.ba("closed",A.l(m.h(0,"store")),!1)
if(p.gM())p.ad(a+" ist ge\xf6ffnet.")
return A.A(null,r)}})
return A.B($async$$1,r)},
$S:30}
A.uV.prototype={
hp(a){var s=0,r=A.C(t.H),q,p=2,o=[],n=this,m,l,k,j,i,h,g,f,e,d,c,b
var $async$$1=A.D(function(a0,a1){if(a0===1){o.push(a1)
s=p}for(;;)switch(s){case 0:if(B.a.D(a).length===0){s=1
break}j=t.N
i=A.c_(j)
h=n.a
g=h.r
g=A.H(g==null?null:g.h(0,"stores"))
f=g.length
e=0
for(;e<g.length;g.length===f||(0,A.p)(g),++e)i.q(0,A.b(g[e].h(0,"name")).toLowerCase())
m="Eingef\xfcgt"
for(d=2;i.t(0,m.toLowerCase());++d)m="Eingef\xfcgt "+d
p=4
s=7
return A.n(h.S("new_table",A.h(["store",m,"name","Tabelle1","text",a],j,t.z)),$async$$1)
case 7:l=a1
h.ad("Eingef\xfcgt: "+A.b(J.am(l,"rows"))+" Zeilen, "+A.b(J.am(l,"columns"))+" Spalten. Namen und Typen der Spalten lassen sich an ihren K\xf6pfen \xe4ndern.")
p=2
s=6
break
case 4:p=3
b=o.pop()
k=A.ad(b)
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
return A.n(h.al(new A.a2(m,B.i,"Tabelle1")),$async$$1)
case 8:case 1:return A.A(q,r)
case 2:return A.z(o.at(-1),r)}})
return A.B($async$$1,r)},
$1(a){return this.hp(a)},
$S:30}
A.uL.prototype={
$1(a){return!B.b.aW(this.a,new A.uK(A.l(a)))},
$S:7}
A.uK.prototype={
$1(a){return J.j(t.P.a(a).h(0,"store"),this.a)},
$S:2}
A.uT.prototype={
$1(a){var s=A.q("\\.(parquet|csv|tsv)$",!0,!1,!1)
return s.b.test(a.toLowerCase())},
$S:7}
A.uN.prototype={
$1(a){return this.a.n(new A.uI(this.b,a))},
$S:4}
A.uI.prototype={
$0(){return this.a.$1(this.b)},
$S:1}
A.uM.prototype={
$2(a,b){return this.a.n(new A.uJ(this.b,a,t.L.a(b),this.c))},
$S:117}
A.uJ.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.b
s=2
return A.n(q.a.$2(p,q.c),$async$$0)
case 2:s=3
return A.n(q.d.$1(p),$async$$0)
case 3:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.uO.prototype={
$0(){var s=this.a
return s.n(new A.uH(s,this.b))},
$S:0}
A.uH.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.b
o=A
s=3
return A.n(q.a.dG("sample"),$async$$0)
case 3:s=2
return A.n(p.$1(o.b(b.h(0,"file"))),$async$$0)
case 2:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.uP.prototype={
$0(){var s,r,q,p,o=this,n=null,m=o.a,l=A.l(m.h(0,"name")),k=A.a4(m.h(0,"store"))
m=o.b.h(0,k)
s=J.j(m==null?n:m.h(0,"workbook"),!0)
m=A.c([],t.T)
r=k==null
q=!r
if(q)m.push(o.c.fE(l,new A.a2(k,B.i,n),"Weiterarbeiten, wo man war"))
else m.push(new A.m(l,B.c,n,n))
if(r)p="noch nicht ge\xf6ffnet"
else p=s||o.d.$1(l)?"ge\xf6ffnet":"ge\xf6ffnet, arbeitet ohne die Mappe"
m.push(new A.m(p,B.h,!q||s||o.d.$1(l)?n:"Die Mappe wurde abgel\xf6st: Die Daten mit ihren Formeln sind das Dokument",n))
if(!q||B.a.aE(l.toLowerCase(),".parquet"))m.push(B.O)
else m.push(new A.k("refresh",n,n,B.d,n,"Daten aktualisieren \u2026",new A.uF(o.c,k,l),"Die Datei hat neue Zahlen: Ihre Zeilen kommen in die Tabellen hier. Formeln, Namen und alles, was hier ge\xe4ndert wurde, bleiben",!1,!1,n,n,B.c))
q=r?"\xd6ffnen":"neu einlesen \u2026"
p=r?"open":"reopen"
r=r?n:"Die Datei noch einmal lesen; was hier ge\xe4ndert wurde, wird ersetzt"
m.push(new A.k(p,n,n,B.d,n,q,new A.uG(o.c,k,l,o.e),r,!1,!1,n,n,B.c))
return new A.bk(m,!1)},
$S:48}
A.uF.prototype={
$0(){var s=this.a
return s.n(new A.uB(s,this.b,this.c))},
$S:0}
A.uB.prototype={
$0(){return A.ep(this.a,this.b,this.c)},
$S:1}
A.uG.prototype={
$0(){var s=this,r=s.a
return r.n(new A.uA(s.b,r,s.c,s.d))},
$S:0}
A.uA.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.a==null
if(p)b=p
else{s=4
break}s=5
break
case 4:s=6
return A.n(q.b.b.aD(q.c+" neu einlesen? Was hier seit dem \xd6ffnen ge\xe4ndert wurde, wird durch den Inhalt der Datei ersetzt."),$async$$0)
case 6:case 5:s=b?2:3
break
case 2:s=7
return A.n(q.d.$1(q.c),$async$$0)
case 7:case 3:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.uQ.prototype={
$0(){var s=this.a
return s.n(new A.uE(s,this.b,this.c))},
$S:0}
A.uE.prototype={
$0(){var s=0,r=A.C(t.H),q,p=this,o,n
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:s=3
return A.n(p.a.b.ez(),$async$$0)
case 3:n=b
if(n==null){s=1
break}o=n.a
s=4
return A.n(p.b.$2(o,n.b),$async$$0)
case 4:s=5
return A.n(p.c.$1(o),$async$$0)
case 5:case 1:return A.A(q,r)}})
return A.B($async$$0,r)},
$S:1}
A.uR.prototype={
$0(){var s=this.b
return s.n(new A.uD(this.a,s))},
$S:0}
A.uD.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:s=4
return A.n(q.a.a.$0(),$async$$0)
case 4:s=b?2:3
break
case 2:p=q.b
p.ad("In diesem Ordner wird jetzt gearbeitet: Was sich \xe4ndert, wird dort gespeichert.")
s=5
return A.n(p.a4(),$async$$0)
case 5:case 3:return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.uS.prototype={
$0(){var s=this.a
return s.n(new A.uC(s))},
$S:0}
A.uC.prototype={
$0(){var s=0,r=A.C(t.H),q,p=this,o,n,m
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:n=p.a
s=3
return A.n(n.b.aO("Name der neuen Tabelle:"),$async$$0)
case 3:m=b
if(m==null||B.a.D(m).length===0){s=1
break}o=B.a.D(m)
s=6
return A.n(A.dw(n,o,"Tabelle1"),$async$$0)
case 6:s=b?4:5
break
case 4:n.d=!1
s=7
return A.n(n.al(new A.a2(o,B.i,null)),$async$$0)
case 7:case 5:case 1:return A.A(q,r)}})
return A.B($async$$0,r)},
$S:1}
A.wz.prototype={
$1(a){return t.P.a(a).h(0,"logic")!=null},
$S:2}
A.wD.prototype={
$1(a){return J.j(t.P.a(a).h(0,"state"),"kept")},
$S:2}
A.wC.prototype={
$2(a,b){var s,r
t.P.a(a)
t.kd.a(b)
s=A.H(a.h(0,"columns"))
r=A.F(s)
return new A.t(s,r.i("u(1)").a(b),r.i("t<1>")).gk(0)},
$S:119}
A.wA.prototype={
$0(){var s=this.a
return s.n(new A.wy(s))},
$S:0}
A.wy.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o,n,m
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=q.a
o=p
n=A
m=J
s=2
return A.n(p.S("verify",A.h(["store",p.c.a],t.N,t.z)),$async$$0)
case 2:o.y1=n.l(m.am(b,"text"))
p.J()
return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.wB.prototype={
$0(){var s=this.a
return s.n(new A.wx(s,this.b))},
$S:0}
A.wx.prototype={
$0(){return A.fS(this.a,A.l(B.b.ga5(A.H(B.b.gA(this.b).h(0,"members"))).h(0,"sheet")))},
$S:1}
A.wF.prototype={
$1(a){return A.H(t.P.a(a).h(0,"columns"))},
$S:164}
A.wG.prototype={
$1(a){return t.P.a(a).h(0,"logic")!=null},
$S:2}
A.wH.prototype={
$1(a){return J.j(t.P.a(a).h(0,"state"),"kept")},
$S:2}
A.wI.prototype={
$2(a,b){var s=t.jA
s.a(a)
return s.a(b).b-a.b},
$S:121}
A.wJ.prototype={
$1(a){t.jA.a(a)
return""+a.b+" \xd7 "+a.a},
$S:122}
A.wK.prototype={
$1(a){return!J.j(t.P.a(a).h(0,"state"),"kept")},
$S:2}
A.wv.prototype={
$0(){var s=this.a
return s.n(new A.wu(s,this.b))},
$S:0}
A.wu.prototype={
$0(){return A.fT(this.a,this.b)},
$S:1}
A.ww.prototype={
$0(){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=this,b="logic",a=null,a0="^\\s*=?\\s*\\(?pl\\.",a1="pl.col(",a2=c.a,a3=A.a4(a2.h(0,b)),a4=A.H(c.b.h(0,"differs")),a5=A.F(a4),a6=A.a0(new A.t(a4,a5.i("u(1)").a(new A.ws(a2)),a5.i("t<1>")),t.P),a7=A.H(a2.h(0,"exceptions"))
a4=a3==null
if(!a4){a5=A.q(a0,!0,!1,!1)
s="= "+(a5.b.test(a3)||B.a.t(a3,a1)?a3:A.bA(a3,c.c.gah(),!0,!0))}else s=""
a5=t.T
r=A.c([new A.m(A.l(a2.h(0,"name")),B.c,a,a)],a5)
if(a2.h(0,"cell")!=null)r.push(new A.m(A.b(a2.h(0,"cell")),B.h,a,a))
q=a2.h(0,"dtype")
q=A.b(q==null?"":q)
p=A.c([],a5)
if(c.d&&J.j(a2.h(0,"name"),"sheet"))p.push(new A.m(s,B.U,a,a))
else p.push(new A.aB(a,a,a,!1,a,a,s,new A.wt(s,c.c,c.e,a2),"Daten",a,!0,!0,!1))
if(a6!=null){o=A.c([],t.s)
for(n=A.ba(t.j.a(a6.h(0,b)),0,t.z),m=J.a3(n.a),l=n.b,n=new A.aa(m,l,A.r(n).i("aa<1>")),k=c.f,j=c.c;n.l();){i=n.c
i=i>=0?new A.x(l+i,m.gp()):A.a_(A.ag())
h=i.a
g=i.b
if(!(h>=0&&h<k.length))return A.e(k,h)
i=A.b(k[h].h(0,"sheet"))
if(g!=null){f=A.b(g)
e=A.q(a0,!0,!1,!1)
d="= "+(e.b.test(f)||B.a.t(f,a1)?A.b(g):A.bA(A.b(g),j.gah(),!0,!0))
f=d}else f="Daten"
o.push(i+": "+f)}p.push(new A.m("nicht in jedem Blatt gleich: "+B.b.C(o," \xb7 "),B.r,a,a))}r=A.c([new A.P(B.y,r,a),new A.m(q,B.c,a,a),new A.P(B.T,p,a)],a5)
if(a4)r.push(B.dS)
else if(J.j(a2.h(0,"state"),"kept")){a4=c.c.w
a4=J.j(a4==null?a:a4.h(0,"pending"),!0)?B.N:B.h
r.push(new A.m("rechnet \xfcber die Excel-Mappe",a4,A.ca(a2.h(0,"why")),a))}else r.push(B.aP)
a4=A.c([],a5)
a2=t.g.a(a2.h(0,"reads"))
a2=J.a3(a2==null?B.l:a2)
q=c.c
while(a2.l())a4.push(A.BA(q,A.b(a2.gp()),a))
r.push(new A.P(B.y,a4,a))
a2=A.c([],a5)
for(a4=A.aE(a7,0,A.b6(8,"count",t.S),A.F(a7).c),a5=a4.$ti,a4=new A.T(a4,a4.gk(0),a5.i("T<Q.E>")),a5=a5.i("Q.E");a4.l();){p=a4.d
if(p==null)p=a5.a(p)
o=A.I(p.h(0,"row"))
if(p.h(0,b)!=null){p=p.h(0,b)
n=A.b(p)
m=A.q(a0,!0,!1,!1)
p="= "+(m.b.test(n)||B.a.t(n,a1)?A.b(p):A.bA(A.b(p),q.gah(),!0,!0))}else p="fester Wert"
a2.push(new A.m("Zeile "+(o+1)+": "+p,B.c,a,a))}a4=a7.length
if(a4>8)a2.push(new A.m("\u2026 und "+(a4-8)+" weitere",B.c,a,a))
r.push(new A.P(B.T,a2,a))
return new A.bk(r,!1)},
$S:48}
A.ws.prototype={
$1(a){return J.j(t.P.a(a).h(0,"column"),this.a.h(0,"name"))},
$S:2}
A.wt.prototype={
$1(a){var s,r=this
if(a===r.a)s=null
else{s=r.b
s=s.n(new A.wr(s,r.c,r.d,a))}return s},
$S:4}
A.wr.prototype={
$0(){var s=this
return A.cD(s.a,s.b,A.l(s.c.h(0,"name")),s.d)},
$S:1}
A.wE.prototype={
$1(a){t.P.a(a)
return"\xbb"+this.a+"\xab hei\xdft jetzt \xbb"+this.b+"\xab."},
$S:5}
A.wq.prototype={
$1(a){return"Blatt \xbb"+this.a+"\xab angelegt: "+J.k_(t.j.a(t.P.a(a).h(0,"regions")),", ")+"."},
$S:5}
A.wR.prototype={
$0(){var s=this.a
return s.n(new A.wQ(s))},
$S:0}
A.wQ.prototype={
$0(){return A.h_(this.a,!1)},
$S:1}
A.wZ.prototype={
$2(a,b){var s=this.a,r=A.F(s)
return new A.t(s,r.i("u(1)").a(new A.x_(a,b)),r.i("t<1>")).gk(0)},
$S:123}
A.x_.prototype={
$1(a){return J.j(t.P.a(a).h(0,this.a),this.b)},
$S:2}
A.wS.prototype={
$1(a){return J.j(t.P.a(a).h(0,"region"),this.a.c.c)},
$S:2}
A.wT.prototype={
$1(a){t.P.a(a)
return A.b(a.h(0,"region"))+"/"+A.b(a.h(0,"name"))===this.a},
$S:2}
A.wU.prototype={
$0(){var s=this.a
return s.n(new A.wP(s,this.b))},
$S:0}
A.wP.prototype={
$0(){var s=0,r=A.C(t.H),q=this,p,o,n
var $async$$0=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:o=q.a
n=o
s=2
return A.n(o.S("check_port",A.h(["store",o.c.a],t.N,t.z)),$async$$0)
case 2:n.sb_(b)
p=q.b
o.ad("Gepr\xfcft: "+(J.j(p.$2("state","differs"),0)?"keine Abweichung":A.b(p.$2("state","differs"))+" weichen ab")+".")
o.J()
return A.A(null,r)}})
return A.B($async$$0,r)},
$S:1}
A.wV.prototype={
$0(){var s=this.b
return this.a.b.aP(A.h(["file",s.h(0,"folder"),"url",s.h(0,"url")],t.N,t.z))},
$S:0}
A.wW.prototype={
$0(){var s=this.a
return s.n(new A.wO(s))},
$S:0}
A.wO.prototype={
$0(){return A.h_(this.a,!0)},
$S:1}
A.wX.prototype={
$0(){var s=this.a
s.br=!s.br
s.J()},
$S:0}
A.wY.prototype={
$0(){var s=this.a,r=this.b
s.ef=A.b(r.h(0,"region"))+"/"+A.b(r.h(0,"name"))
s.J()},
$S:0}
A.xD.prototype={
$1(a){return t.p.a(a).f.length!==0},
$S:36}
A.yb.prototype={
$1(a){return t.O.a(a).a===this.a.a.b},
$S:29}
A.yd.prototype={
$2(a,b){var s=this.a.a.r.$2(a,b)
return new A.aZ(s.a,s.b,s.c,s.d,s.e,null,null,null)},
$S:27}
A.yc.prototype={
$2(a,b){var s,r,q
A.I(a)
A.I(b)
s=A.c([],t.h)
for(r=J.a3(this.a.a.d.$2(a,b));r.l();){q=A.jF(r.gp())
if(q!=null)s.push(q)}return s},
$S:46}
A.dc.prototype={
m(a){return this.a},
$iaK:1}
A.dP.prototype={
geG(){return null},
gh6(){return null}}
A.hV.prototype={
$2(a,b){return this.hl(A.l(a),t.P.a(b))},
$1(a){return this.$2(a,B.B)},
hl(a,b){var s=0,r=A.C(t.P),q,p=this,o,n,m
var $async$$2=A.D(function(c,d){if(c===1)return A.z(d,r)
for(;;)switch(s){case 0:s=3
return A.n(p.c.c7("POST",p.a.b0("api/"+p.b+"/"+a),null,B.n.be(b,null),null),$async$$2)
case 3:o=d
n=B.n.bd(B.t.cf(o.w),null)
m=o.b
if(m!==200)throw A.f(A.zH(t.f.b(n)?A.b(n.h(0,"error")):"HTTP "+m))
q=t.P.a(n)
s=1
break
case 1:return A.A(q,r)}})
return A.B($async$$2,r)},
geG(){return new A.mn(this)}}
A.mn.prototype={
$2(a,b){return this.hm(a,t.L.a(b))},
hm(a,b){var s=0,r=A.C(t.H),q=this,p,o
var $async$$2=A.D(function(c,d){if(c===1)return A.z(d,r)
for(;;)switch(s){case 0:p=q.a
s=2
return A.n(p.c.c7("PUT",p.a.b0("files/"+p.b+"/"+A.Ad(2,a,B.t,!1)),null,b,null),$async$$2)
case 2:o=d
if(o.b!==200)throw A.f(A.zH(A.Hw(A.Gd(o.e)).cf(o.w)))
return A.A(null,r)}})
return A.B($async$$2,r)},
$S:49}
A.hF.prototype={}
A.eP.prototype={}
A.d5.prototype={}
A.zv.prototype={
$1(a){return A.aT(a)*this.a},
$S:50}
A.zw.prototype={
$1(a){return A.aT(a)>=this.a},
$S:51}
A.zt.prototype={
$1(a){return isFinite(A.aT(a))},
$S:51}
A.yx.prototype={
$1(a){var s=this.a,r=this.b
return s.a-(a-B.b.gA(r))/(B.b.ga5(r)-B.b.gA(r))*(s.a-s.b)},
$S:50}
A.yw.prototype={
$1(a){return a.length>14?B.a.u(a,0,13)+"\u2026":a},
$S:9}
A.yy.prototype={
$1(a){var s=t.gL
return new A.Y(B.bA,s.a(new A.yz(s.a(a))),t.gQ).de(0)},
$S:127}
A.yz.prototype={
$1(a){var s
A.l(a)
s=this.a
return".xc-f-"+a+"{fill:"+A.b(s.$1(a))+"}.xc-s-"+a+"{stroke:"+A.b(s.$1(a))+"}"},
$S:9}
A.yA.prototype={
$1(a){var s=B.a0.h(0,a)
s.toString
return s},
$S:9}
A.yB.prototype={
$1(a){var s=B.a1.h(0,a)
s.toString
return s},
$S:9}
A.yC.prototype={
$1(a){return"var(--"+a+")"},
$S:9}
A.yD.prototype={
$1(a){var s=B.a1.h(0,a)
s.toString
return s},
$S:9}
A.yE.prototype={
$1(a){var s=B.a0.h(0,a)
s.toString
return s},
$S:9}
A.yF.prototype={
$1(a){t.aL.a(a)
return B.f.aj(a.a,1)+","+B.f.aj(a.b,1)},
$S:128}
A.hG.prototype={
eB(a,b){var s,r
t.P.a(b)
s=++this.f
r=new A.W($.V,t.dL)
this.r.j(0,s,new A.aD(r,t.du))
this.a.$1(A.h(["jsonrpc","2.0","id",s,"method",a,"params",b],t.N,t.z))
return r},
h5(a,b){return this.a.$1(A.h(["jsonrpc","2.0","method",a,"params",t.P.a(b)],t.N,t.z))},
jY(a){return this.h5(a,B.B)},
d2(){var s=0,r=A.C(t.H),q=this,p,o,n,m
var $async$d2=A.D(function(a,b){if(a===1)return A.z(b,r)
for(;;)switch(s){case 0:p=t.N
o=t.z
m=t.Y
s=2
return A.n(q.eB("ui/initialize",A.h(["protocolVersion","2026-01-26","appInfo",A.h(["name","excelinator","version","0.1.0"],p,p),"appCapabilities",A.h(["availableDisplayModes",A.c(["inline","fullscreen"],t.s)],p,t.a)],p,o)),$async$d2)
case 2:n=m.a(b.h(0,"hostContext"))
n=n==null?null:n.U(0,p,o)
q.b=n==null?A.v(p,o):n
q.jY("ui/notifications/initialized")
return A.A(null,r)}})
return A.B($async$d2,r)},
$2(a,b){return this.hk(A.l(a),t.P.a(b))},
$1(a){return this.$2(a,B.B)},
hk(a,b){var s=0,r=A.C(t.P),q,p=this,o,n,m,l,k
var $async$$2=A.D(function(c,d){if(c===1)return A.z(d,r)
for(;;)switch(s){case 0:l=t.N
s=3
return A.n(p.eB("tools/call",A.h(["name","app_call","arguments",A.h(["op",a,"args",b],l,t.K)],l,t.z)),$async$$2)
case 3:k=d
l=A.c([],t.s)
o=t.g.a(k.h(0,"content"))
o=J.a3(o==null?B.l:o)
while(o.l()){n=J.am(o.gp(),"text")
l.push(A.b(n==null?"":n))}m=B.b.de(l)
if(J.j(k.h(0,"isError"),!0))throw A.f(A.zH(m))
q=t.P.a(B.n.bd(m,null))
s=1
break
case 1:return A.A(q,r)}})
return A.B($async$$2,r)},
sk5(a){this.c=t.aT.a(a)},
sk0(a){this.d=t.Z.a(a)},
sk7(a){this.e=t.Z.a(a)},
bm(a){return this.a.$1(a)}}
A.bh.prototype={
b9(){return"GridKey."+this.b}}
A.m0.prototype={
gdi(){var s,r,q,p,o,n=this.x
if(n==null)n=this.w
s=n.a
r=this.w
q=r.a
p=s<q?s:q
s=s>q?s:q
q=n.b
r=r.b
o=q<r?q:r
return new A.c7([p,s,o,q>r?q:r])},
hu(a,b){var s=this,r=s.a
a=B.e.aw(a,0,r>0?r-1:0)
if(a===s.f&&b===s.r)return
s.f=a
s.r=b
s.e.$0()},
jO(a,b,c){var s,r,q,p,o=this,n=o.w,m=n.a,l=n.b,k=o.r,j=k>2?k-1:1
k=o.a-1
s=k-o.c
r=o.b-1-o.d
A:{if(B.am===a){m=b?0:m-1
break A}if(B.an===a||B.a7===a){m=b?s:m+1
break A}if(B.ao===a){l=b?0:l-1
break A}if(B.ap===a||B.X===a){l=b?r:l+1
break A}if(B.aq===a){m-=j
break A}if(B.ar===a){m+=j
break A}if(B.as===a){if(b)m=0
l=0
break A}if(B.at===a){if(b)m=s
l=r}}k=B.e.aw(m,0,k)
q=B.e.aw(l,0,o.b-1)
p=c&&a!==B.X&&a!==B.a7
o.fm(new A.x(k,q),p)},
fm(a,b){var s,r,q,p=this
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
A.yJ.prototype={
$1(a){return":root{"+t.je.a(a).gag().aS(0,new A.yK(),t.N).C(0,";")+"}"},
$S:129}
A.yK.prototype={
$1(a){t.q.a(a)
return"--"+a.a+":"+a.b},
$S:42}
A.iy.prototype={}
A.dh.prototype={}
A.ak.prototype={}
A.bZ.prototype={
b9(){return"Lay."+this.b}}
A.P.prototype={}
A.aF.prototype={
b9(){return"Tone."+this.b}}
A.m.prototype={}
A.e2.prototype={}
A.eY.prototype={}
A.bE.prototype={
b9(){return"ChartKind."+this.b}}
A.dS.prototype={}
A.k.prototype={}
A.dl.prototype={
gjm(){var s=this.a,r=A.F(s),q=t.ge
r=A.a0(new A.t(s,r.i("u(1)").a(new A.mV(this)),r.i("t<1>")),q)
return r==null?A.a0(s,q):r},
gja(){var s,r,q,p,o,n,m=A.c([],t.T)
for(s=this.a,r=s.length,q=0;q<s.length;s.length===r||(0,A.p)(s),++q)for(p=s[q].b,o=p.length,n=0;n<p.length;p.length===o||(0,A.p)(p),++n)B.b.v(m,p[n].b)
return m}}
A.mV.prototype={
$1(a){return t.ge.a(a).a===this.a.b},
$S:52}
A.aM.prototype={}
A.al.prototype={}
A.aB.prototype={}
A.co.prototype={}
A.bM.prototype={}
A.bK.prototype={}
A.bk.prototype={}
A.cf.prototype={
b9(){return"Ground."+this.b}}
A.d7.prototype={}
A.bG.prototype={}
A.cQ.prototype={}
A.aZ.prototype={}
A.fp.prototype={}
A.dm.prototype={}
A.i4.prototype={}
A.zo.prototype={
$2(a,b){t.lX.a(b)
return b.length===0?null:new A.co(a,b)},
$S:131}
A.zj.prototype={
$1(a){A.l(a)
return new A.at(a,a+this.a,"Spalte")},
$S:31}
A.zk.prototype={
$1(a){return B.a.E(A.l(a),"pl.")===B.a.E(this.a,"pl.")},
$S:7}
A.zl.prototype={
$1(a){var s
A.l(a)
s=B.a.E(a,"pl.")?"Polars":"Methode"
return new A.at(a,a+"(",s)},
$S:31}
A.zm.prototype={
$1(a){var s
A.l(a)
s=this.a.b
if(1>=s.length)return A.e(s,1)
return a.toLowerCase()===s[1].toLowerCase()},
$S:7}
A.zn.prototype={
$1(a){var s
A.l(a)
s=this.a
s=s==null?"Spalte":"Spalte von "+s
return new A.at(a,a+"]",s)},
$S:31}
A.yG.prototype={
$1(a){return A.l(a).toLowerCase()===this.a},
$S:7}
A.yH.prototype={
$1(a){return B.a.E(A.l(a).toLowerCase(),this.a)},
$S:7}
A.zr.prototype={
$2(a,b){A.a4(a)
A.l(b)
return a==null||b.length>a.length?b:a},
$S:133}
A.ye.prototype={
$1(a){return B.a.bj(B.e.m(A.bw(a)),4,"0")+"-"+B.a.bj(B.e.m(A.cn(a)),2,"0")+"-"+B.a.bj(B.e.m(A.fi(a)),2,"0")},
$S:134}
A.yW.prototype={
$1(a){var s,r,q=null
if(!(a==null)){s=A.jP(a)
A:{if(s!=null){q=s===B.f.b1(s)&&Math.abs(s)<1e15?""+B.f.am(s):A.b(s)
break A}r=A.jK(a)
q=r==null?a:r
break A}}return q},
$S:53}
A.yX.prototype={
$1(a){var s,r=A.jP(a)
A:{if(r!=null){s=r===B.f.b1(r)&&Math.abs(r)<1e15?""+B.f.am(r):A.b(r)
break A}s=A.jK(a)
if(s==null)s=a
break A}return s},
$S:9}
A.zp.prototype={
$1(a){var s=new A.bF(a)
return s.aR(s,0,new A.zq(),t.S)-1},
$S:44}
A.zq.prototype={
$2(a,b){return A.I(a)*26+A.I(b)-64},
$S:136}
A.bv.prototype={
b9(){return"Level."+this.b}}
A.a2.prototype={
gdc(){var s=this.a,r=A.c([s],t.o)
s=s!=null
if(s)r.push(this.b.b)
if(s)r.push(this.c)
s=t.kS
return"#/"+A.f9(new A.di(r,s),s.i("a(o.E)").a(A.Hp()),s.i("o.E"),t.N).C(0,"/")},
P(a,b){if(b==null)return!1
return b instanceof A.a2&&b.a==this.a&&b.b===this.b&&b.c==this.c},
gK(a){return A.cm(this.a,this.b,this.c,B.m)},
m(a){return this.gdc()}}
A.mP.prototype={
$1(a){var s=this.a,r=s.length
if(r>a&&s[a].length!==0){if(!(a<r))return A.e(s,a)
s=s[a]}else s=null
return s},
$S:54}
A.mQ.prototype={
$1(a){return t.nB.a(a).b===this.a.$1(1)},
$S:32}
A.yU.prototype={
$1(a){var s
A.l(a)
s=this.a.b
if(1>=s.length)return A.e(s,1)
s=s[1]
s.toString
return a.toLowerCase()===B.a.D(s).toLowerCase()},
$S:7}
A.yV.prototype={
$1(a){return"("+A.l(a)+")"},
$S:9}
A.xV.prototype={
$1(a){var s=A.q("[A-Za-z0-9_.$\xc4\xd6\xdc\xe4\xf6\xfc\xdf]",!0,!1,!1)
return s.b.test(a)},
$S:7}
A.z0.prototype={
$1(a){return B.a.bj(B.e.m(a),2,"0")},
$S:26}
A.yZ.prototype={
$1(a){return A.l(a)==="0"},
$S:7}
A.z_.prototype={
$1(a){return A.l(a)==="#"},
$S:7}
A.z1.prototype={
$1(a){var s,r,q,p,o,n,m=A.c([],t.s)
for(s=A.q('"([^"]*)"|([\u20ac$\xa3\xa5])',!0,!1,!1).bb(0,a),s=new A.eh(s.a,s.b,s.c),r=t.lu;s.l();){q=s.d
p=(q==null?r.a(q):q).b
o=p.length
if(1>=o)return A.e(p,1)
n=p[1]
if(n==null){if(2>=o)return A.e(p,2)
p=p[2]
p.toString}else p=n
m.push(p)}return B.a.D(B.b.de(m))},
$S:9}
A.ni.prototype={
$1(a){var s=B.b.gA(t.a.a(a))
if(s.length===0)s="Jemand anderes"
else if(s==="Agent")s="Der Agent"
return"Nicht ge\xe4ndert: "+s+" hat inzwischen etwas ge\xe4ndert. Die Anzeige ist jetzt auf dem neuen Stand; bitte die \xc4nderung noch einmal machen."},
$S:6}
A.nj.prototype={
$1(a){var s
t.a.a(a)
if(B.b.gA(a)==="another program")s="Ein anderes Programm"
else{s=B.b.gA(a)
if(s.length===0)s="Jemand anderes"
else if(s==="Agent")s="Der Agent"}if(1>=a.length)return A.e(a,1)
return"Nicht ge\xe4ndert: "+s+" arbeitet gerade an diesen Daten (seit "+a[1]+" s). Bitte gleich noch einmal versuchen."},
$S:6}
A.nk.prototype={
$1(a){return"Nicht ge\xe4ndert: In diesen Ordner l\xe4sst sich nicht schreiben ("+B.b.gA(t.a.a(a))+")."},
$S:6}
A.nv.prototype={
$1(a){t.a.a(a)
return"Nicht ge\xe4ndert: Dieser Ordner ist in einem anderen Reiter des Browsers offen und wird dort ge\xe4ndert. Hier l\xe4sst er sich nur ansehen; \xe4ndern Sie ihn im anderen Reiter."},
$S:6}
A.nB.prototype={
$1(a){t.a.a(a)
return"Das geht nur ohne die Mappe: Welche Tabellen und Spalten es gibt, bestimmt die Mappe. In der Mappe \xe4ndern, oder \xbbOhne Mappe weiter \u2026\xab."},
$S:6}
A.nC.prototype={
$1(a){return"Es gibt keine Tabelle \xbb"+B.b.gA(t.a.a(a))+"\xab."},
$S:6}
A.nD.prototype={
$1(a){var s
t.a.a(a)
s=B.b.gA(a)
if(1>=a.length)return A.e(a,1)
return"\xbb"+s+"\xab hat keine Spalte \xbb"+a[1]+"\xab."},
$S:6}
A.nE.prototype={
$1(a){return"Es gibt schon eine Tabelle \xbb"+B.b.gA(t.a.a(a))+"\xab."},
$S:6}
A.nF.prototype={
$1(a){return"\xbb"+B.b.gA(t.a.a(a))+"\xab kann kein Name einer Tabelle sein: Buchstaben, Ziffern und _, vorn keine Ziffer (Formeln schreiben ihn so)."},
$S:6}
A.nG.prototype={
$1(a){var s
t.a.a(a)
s=B.b.gA(a)
if(1>=a.length)return A.e(a,1)
return s+" ist nicht gebaut wie die Daten hier: "+A.Ez(a[1])+". Nichts wurde ge\xe4ndert."},
$S:6}
A.nH.prototype={
$1(a){return B.b.gA(t.a.a(a))+" ist nicht als UTF-8 gespeichert: in Excel als \xbbCSV UTF-8\xab speichern."},
$S:6}
A.nl.prototype={
$1(a){return"Die Formel liest Zellen nach ihrer Adresse ("+B.b.gA(t.a.a(a))+"): Daten haben keine Zellen, nur Spalten und benannte Werte."},
$S:6}
A.nm.prototype={
$1(a){t.a.a(a)
return"Nicht ge\xe4ndert: Mit diesen Daten w\xe4re die Mappe anders gebaut (eine Tabelle stie\xdfe an das, was neben oder unter ihr steht). Die Tabelle anders lang machen oder in der Mappe Platz schaffen."},
$S:6}
A.nn.prototype={
$1(a){return"Die Datei passt nicht zu "+B.b.gA(t.a.a(a))+": Die Werte dort sind von anderer Art (Text statt Zahl, kein Datum \u2026). Nichts wurde \xfcbernommen."},
$S:6}
A.no.prototype={
$1(a){return"Die erste Zeile soll die Kopfzeile sein, aber "+B.b.gA(t.a.a(a))+" ist leer: dort einen Namen eintragen, oder \xbbTabelle hat \xdcberschriften\xab abw\xe4hlen."},
$S:6}
A.np.prototype={
$1(a){return"\xbb"+B.b.gA(t.a.a(a))+"\xab steht zweimal in der Kopfzeile: Jede Spalte einer Tabelle braucht einen eigenen Namen."},
$S:6}
A.nq.prototype={
$1(a){return B.b.gA(t.a.a(a))+" hat keine Zeile mit Daten."},
$S:6}
A.nr.prototype={
$1(a){var s
t.a.a(a)
s=B.b.gA(a)
if(1>=a.length)return A.e(a,1)
return s+" \xfcberschneidet die Tabelle \xbb"+a[1]+"\xab: Tabellen \xfcberschneiden sich nicht."},
$S:6}
A.ns.prototype={
$1(a){t.a.a(a)
return"Der fr\xfchere Stand l\xe4sst sich nicht zur\xfcckholen: Ein anderes Programm hat an Ort und Stelle in die Dateien geschrieben."},
$S:6}
A.nt.prototype={
$1(a){return B.b.gA(t.a.a(a))+" darf Daten \xe4ndern, aber nicht die Datei als Ganzes: neu \xf6ffnen, ohne Mappe weiter, eine Version wiederherstellen. Das macht, wer sie verwaltet."},
$S:6}
A.nu.prototype={
$1(a){return B.b.gA(t.a.a(a))+" darf hier nur lesen."},
$S:6}
A.nw.prototype={
$1(a){return"\xbb"+B.b.gA(t.a.a(a))+'\xab kann kein Name einer Version sein: 1 bis 60 Zeichen, ohne / \\ : * ? " < > |.'},
$S:6}
A.nx.prototype={
$1(a){return"Eine Version \xbb"+B.b.gA(t.a.a(a))+"\xab gibt es schon."},
$S:6}
A.ny.prototype={
$1(a){return"Eine Version \xbb"+B.b.gA(t.a.a(a))+"\xab gibt es nicht."},
$S:6}
A.nz.prototype={
$1(a){return"\xbb"+B.b.gA(t.a.a(a))+"\xab sind Einzelwerte, keine Zeilen: Eine PivotTable entsteht aus einer Tabelle."},
$S:6}
A.nA.prototype={
$1(a){return"Der Stand vor \xbb"+B.b.gA(t.a.a(a))+"\xab l\xe4sst sich nicht zur\xfcckholen: Ein anderes Programm hat in die Dateien geschrieben."},
$S:6}
A.nh.prototype={
$1(a){var s,r,q,p,o
A.l(a)
s=A.q('^"(.+)": the file has no column (.+)$',!0,!1,!1).X(a)
if(s!=null){r=s.b
q=r.length
if(1>=q)return A.e(r,1)
p=r[1]
if(2>=q)return A.e(r,2)
r=r[2]
r.toString
return"f\xfcr \xbb"+A.b(p)+"\xab fehlt ihr die Spalte "+A.Av(r,A.q('"([^"]+)"',!0,!1,!1),t.jt.a(t.po.a(new A.ng())),null)}o=A.q('^"(.+)": no table',!0,!1,!1).X(a)
if(o==null)r=a
else{r=o.b
if(1>=r.length)return A.e(r,1)
r="keine ihrer Tabellen hat die Spalten von \xbb"+A.b(r[1])+"\xab"}return r},
$S:9}
A.ng.prototype={
$1(a){return"\xbb"+A.b(a.h(0,1))+"\xab"},
$S:17}
A.dk.prototype={}
A.dj.prototype={
cQ(a){var s
this.b=a
s=this.c
if(s!=null)s.$0()
return a.d.a},
jc(a){var s,r=this.b
this.b=null
s=this.c
if(s!=null)s.$0()
if(r!=null)r.d.aM(a)},
ap(a,b){return this.cQ(new A.dk(a,b,!0,new A.aD(new A.W($.V,t.aq),t.jk)))},
aO(a){return this.ap(a,"")},
aD(a){var s=0,r=A.C(t.y),q,p=this
var $async$aD=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:s=3
return A.n(p.cQ(new A.dk(a,"",!1,new A.aD(new A.W($.V,t.aq),t.jk))),$async$aD)
case 3:q=c!=null
s=1
break
case 1:return A.A(q,r)}})
return A.B($async$aD,r)},
ez(){var s=new A.W($.V,t.ln),r=new A.aD(s,t.ep),q=A.i(A.i(v.G.document).createElement("input"))
q.type="file"
q.accept=".xlsx,.xlsm,.xls,.parquet,.csv,.tsv"
q.onchange=A.b4(new A.mL(q,r))
q.addEventListener("cancel",A.b4(new A.mM(r)))
q.click()
return s},
cv(a){var s,r,q
try{s=v.G
r=A.a4(A.i(A.i(s.window).localStorage).getItem("excelinator."+a))
if(r==null)s=a==="name"?A.a4(A.i(A.i(s.window).localStorage).getItem("name")):null
else s=r
if(s==null)s=this.d.h(0,a)
return s}catch(q){s=this.d.h(0,a)
return s}},
cw(a,b){var s
this.d.j(0,a,b)
try{A.i(A.i(v.G.window).localStorage).setItem("excelinator."+a,b)}catch(s){}},
bG(a){var s=0,r=A.C(t.H)
var $async$bG=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:s=2
return A.n(A.d0(A.i(A.i(A.i(A.i(v.G.window).navigator).clipboard).writeText(a)),t.X),$async$bG)
case 2:return A.A(null,r)}})
return A.B($async$bG,r)},
aP(a){var s=t.P.a(a).h(0,"url")
if(typeof s=="string")this.a.$1(s)},
sjk(a){this.c=t.Z.a(a)},
$izL:1}
A.mL.prototype={
$1(a){var s,r
A.i(a)
s=A.L(this.a.files)
r=s==null?null:A.L(s.item(0))
if(r==null)return this.b.aM(null)
s=this.b
A.d0(A.i(r.arrayBuffer()),t.eb).dr(new A.mK(s,r),s.gfU(),t.H)},
$S:3}
A.mK.prototype={
$1(a){t.eb.a(a)
return this.a.aM(new A.x(A.l(this.b.name),A.zR(a,0,null)))},
$S:55}
A.mM.prototype={
$1(a){A.i(a)
return this.a.aM(null)},
$S:3}
A.hu.prototype={
ap(a,b){return this.a.cQ(new A.dk(a,b,!0,new A.aD(new A.W($.V,t.aq),t.jk)))},
aO(a){return this.ap(a,"")},
aD(a){return this.a.aD(a)},
ez(){return this.a.ez()},
bG(a){return this.a.bG(a)},
cv(a){return this.a.cv(a)},
cw(a,b){return this.a.cw(a,b)},
aP(a){return this.jw(t.P.a(a))},
jw(a){var s=0,r=A.C(t.H),q,p=this,o,n,m,l
var $async$aP=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:l=a.h(0,"file")
if(typeof l!="string"){s=1
break}s=3
return A.n(p.b.dj(l),$async$aP)
case 3:o=c
if(o==null){s=1
break}n=A.AX()
m=v.G
n.href=A.l(m.URL.createObjectURL(A.i(new m.Blob(A.c([o],t.aA)))))
n.download=B.b.ga5(l.split("/"))
n.click()
m.URL.revokeObjectURL(A.l(n.href))
case 1:return A.A(q,r)}})
return A.B($async$aP,r)},
$izL:1}
A.xF.prototype={
$1(a){},
$S:4}
A.xG.prototype={
$0(){var s=this.b,r=s.c.gdc(),q=this.a
if(r===q.a||s.bf>0)return
q.a=r
s=this.c
if(A.l(s.hash)!==r)q=!(A.l(s.hash).length===0&&r==="#/")
else q=!1
if(q)s.hash=r},
$S:0}
A.xH.prototype={
$1(a){var s,r
A.i(a)
s=this.b
r=this.a
if(A.l(s.hash)===r.a)return
r.a=A.l(s.hash)
this.c.aH(A.mO(A.l(s.hash)))},
$S:11}
A.xI.prototype={
$1(a){return this.a.aa("Nicht gespeichert: Der Browser hat die \xc4nderung nicht ablegen k\xf6nnen ("+a+"). Bitte die Seite nicht schlie\xdfen und \xbbAls Excel-Datei speichern\xab nutzen.",!0)},
$S:4}
A.xJ.prototype={
$1(a){var s
t.a9.a(a)
if(a==null)return this.a.cp("excelinator")
s=this.a
s.sk_(new A.xE(this.b))
return s.cc(a.a,a.b)},
$S:143}
A.xE.prototype={
$1(a){var s=this.a
return s.n(s.gc8())},
$S:4}
A.xK.prototype={
$1(a){A.b3(a)},
$S:56}
A.xX.prototype={
$1(a){this.a.href=a
return a},
$S:4}
A.xY.prototype={
$0(){var s=this.b,r=s.c.gdc(),q=this.a
if(r===q.a||s.bf>0)return
q.a=r
s=this.c
if(A.l(s.hash)!==r)q=A.l(s.hash).length===0&&r==="#/"
else q=!0
if(q)return
if(B.a.E(r,A.l(s.hash))&&A.l(s.hash).length>2)A.i(A.i(v.G.window).history).replaceState(null,"",r)
else s.hash=r},
$S:0}
A.xZ.prototype={
$1(a){var s,r
A.i(a)
s=this.b
r=this.a
if(A.l(s.hash)===r.a)return
r.a=A.l(s.hash)
this.c.aH(A.mO(A.l(s.hash)))},
$S:11}
A.y_.prototype={
$1(a){var s,r
t.P.a(a)
if(typeof a.h(0,"who")=="string")return this.a.aQ=A.l(a.h(0,"who"))
s=this.a
if(s.aQ!=null)return null
r=this.b
return r.cQ(new A.dk("Ihr Name (er steht im Verlauf bei Ihren \xc4nderungen):","",!0,new A.aD(new A.W($.V,t.aq),t.jk))).bR(new A.xW(r,s),t.x)},
$S:45}
A.xW.prototype={
$1(a){var s
A.a4(a)
if(a==null||B.a.D(a).length===0)return null
s=B.a.D(a)
this.a.cw("name",s)
return this.b.aQ=s},
$S:53}
A.y0.prototype={
$1(a){A.b3(a)
return null},
$S:56}
A.y2.prototype={
$1(a){var s,r
t.P.a(a)
s=v.G
r=A.L(A.i(s.window).parent)
return r==null?null:r.postMessage(s.JSON.parse(B.n.be(a,null)),"*")},
$S:28}
A.y3.prototype={
$1(a){return this.a.ao().eB("ui/open-link",A.h(["url",a],t.N,t.z))},
$S:4}
A.y4.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j,i,h=null,g="method"
A.i(a)
s=B.n.bd(A.l(v.G.JSON.stringify(a.data)),h)
r=t.f
if(r.b(s)&&J.j(s.h(0,"jsonrpc"),"2.0")){q=this.a.ao()
p=t.N
o=t.z
n=t.P.a(s.U(0,p,o))
m=t.Y
l=m.a(n.h(0,"params"))
k=l==null?h:l.U(0,p,o)
if(k==null)k=A.v(p,o)
if(n.h(0,g)==null){j=q.r.O(0,n.h(0,"id"))
i=n.h(0,"error")
if(r.b(i)){if(j!=null)j.bp(new A.dc(A.b(i.h(0,"message"))))}else if(j!=null){r=m.a(n.h(0,"result"))
r=r==null?h:r.U(0,p,o)
j.aM(r==null?A.v(p,o):r)}}else if(J.j(n.h(0,g),"ui/notifications/tool-input")){r=q.c
if(r!=null){q=m.a(k.h(0,"arguments"))
q=q==null?h:q.U(0,p,o)
r.$1(q==null?A.v(p,o):q)}}else if(J.j(n.h(0,g),"ui/notifications/tool-result")){r=q.e
if(r!=null)r.$0()}else if(J.j(n.h(0,g),"ui/notifications/host-context-changed")){r=A.bj(q.b,p,o)
r.v(0,k)
q.b=r
q=q.d
if(q!=null)q.$0()}else if(n.h(0,"id")!=null)q.bm(A.h(["jsonrpc","2.0","id",n.h(0,"id"),"result",A.v(p,o)],p,o))}},
$S:11}
A.y8.prototype={
$0(){var s,r,q,p,o=this.a
$.AC().textContent=A.Cv(A.a4(o.ao().b.h(0,"theme")))
s=t.Y.a(o.ao().b.h(0,"containerDimensions"))
if(s==null)s=B.Q
r=A.aP(s.h(0,"maxHeight"))
if(r==null)r=640
q=A.aP(s.h(0,"height"))
if(q==null)q=r<640?r:640
p=v.G
A.L(A.i(p.document).documentElement).setAttribute("style","height:"+A.b(q)+"px")
o.ao().h5("ui/notifications/size-changed",A.h(["width",A.I(A.i(p.window).innerWidth),"height",q],t.N,t.z))},
$S:0}
A.y5.prototype={
$0(){return this.a.bw()},
$S:0}
A.y6.prototype={
$1(a){var s,r
t.P.a(a)
s=A.a4(a.h(0,"store"))
r=A.a0(new A.t(B.ax,t.ms.a(new A.y1(a)),t.fM),t.nB)
if(r==null)r=B.i
return this.a.aH(new A.a2(s,r,A.a4(a.h(0,"item"))))},
$S:28}
A.y1.prototype={
$1(a){return t.nB.a(a).b===this.a.h(0,"level")},
$S:32}
A.y7.prototype={
$1(a){var s
this.a.$0()
s=this.b
s.n(s.gc8())},
$S:145}
A.z6.prototype={
$1(a){return a!=null&&!J.j(a,"")},
$S:25}
A.yI.prototype={
$1(a){A.i(a).preventDefault()
this.a.$0()},
$S:3}
A.yu.prototype={
$1(a){var s,r
A.i(a)
s=this.a.$0()
if(J.d2(s))return
a.preventDefault()
a.stopPropagation()
r=$.eG
if(r!=null)r.$3(A.I(a.clientX),A.I(a.clientY),s)},
$S:3}
A.cS.prototype={
d3(){return new A.h8()}}
A.h8.prototype={
cm(){var s,r=this
r.dE()
B.b.q(r.a.c.d7,t.M.a(new A.xn(r)))
r.a.d.sjk(new A.xo(r))
$.eG=new A.xp(r)
s=v.G
A.i(s.document).addEventListener("keydown",A.b4(new A.xq(r)))
A.i(s.document).addEventListener("keydown",A.b4(new A.xr()))},
iT(a){var s,r,q,p,o,n,m,l=null
t.p.a(a)
s=a.f
if(this.e===s&&a.e!=null){r=new A.xf(this)
return new A.bu(new A.aB(l,l,l,!1,l,l,s,new A.xc(r,a),"",l,!1,!1,!1),"tabname",!0,l,r,new A.bo("name of "+s,t.mN))}r=a.x
q=r?"on":""
p=s==="+"
o=p?"add":""
n=a.z
if(n==null)n="#"
p=p?"Neue Tabelle":l
m=t.N
p=A.h(["class",q+" "+o,"href",n,"title",a.w,"role","tab","aria-selected",""+r,"aria-label",p],m,t.X)
m=A.bj(A.cH(a.r),m,t.v)
if(a.e!=null)m.j(0,"dblclick",new A.xd(this,a))
m.v(0,A.yt(new A.xe(a)))
return A.G("a.tab",p,[s],m,l)},
iA(a2){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=null,a1={}
t.gE.a(a2)
a1.a=a1.b=null
s=a2.a
a1.b=s
r=a2.b
a1.a=r
q=a2.c
p=new A.x4(this)
o=v.G
n=J.a8(q)
m=t.N
l=t.X
o=A.h(["style","left:"+A.b(B.f.aw(s,0,A.I(A.i(o.window).innerWidth)-250))+"px;top:"+A.b(B.f.aw(r,0,B.e.aw(A.I(A.i(o.window).innerHeight)-30*n.gk(q)-16,0,1e5)))+"px","role","menu"],m,l)
k=[]
for(n=n.gB(q),j=t.v;n.l();){i=n.gp()
h=i.f
if(h.length===0)k.push(A.G("hr",B.a2,B.F,a0,a0))
else{g=i.x
f=g?"on":""
e=i.r==null&&i.d.length===0
d=i.w
c=g?"menuitemradio":"menuitem"
g=g?"true":a0
b=i.d
a=b.length!==0?"menu":a0
a=A.h(["class",f,"disabled",e,"title",d,"role",c,"aria-checked",g,"aria-haspopup",a,"data-id",i.a],m,l)
h=[A.G("span",A.v(m,l),[h],a0,a0)]
if(b.length!==0)h.push(A.G("small",A.v(m,l),["\u25b8"],a0,a0))
k.push(A.G("button",a,h,A.h(["click",new A.x6(a1,i,p)],m,j),a0))}}return A.G("div.menuback",A.v(m,l),[A.G("div.menu",o,k,a0,a0)],A.h(["click",new A.x7(p),"keydown",new A.x9(p),"contextmenu",new A.x8(p)],m,j),a0)},
bF(a3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=this,a0=null,a1=a.a.c.gbT(),a2=A.L(A.i(v.G.document).body)
if(a2!=null)A.ab(A.i(a2.classList).toggle("busy",a1.r))
a2=a1.f
s=t.jT
r=A.AZ(a2,s)
q=t.N
p=t.X
o=A.h(["id","head"],q,p)
n=a1.a
m=A.F(n)
l=m.i("Y<1,a6>")
n=A.S(new A.Y(n,m.i("a6(1)").a(A.zu()),l),l.i("Q.E"))
n=[A.G("div.title",A.v(q,p),n,a0,a0)]
k=a1.b
if(k!=null)n.push(A.dJ(k))
o=A.G("header",o,n,a0,a0)
n=A.h(["id","side"],q,p)
m=[]
for(l=a1.c,j=l.length,i=0;i<l.length;l.length===j||(0,A.p)(l),++i){h=l[i]
if(h instanceof A.k)g=A.GH(h)
else{g=h instanceof A.m
if(g&&h.b===B.h)g=A.G("p.about",A.v(q,p),[h.a],a0,a0)
else g=g&&h.b===B.k?A.G("p.about.hint",A.v(q,p),[h.a],a0,a0):A.dJ(h)}m.push(g)}n=A.G("nav",n,m,a0,a0)
m=A.h(["id","main"],q,p)
l=a1.d
j=A.F(l)
l=A.S(new A.Y(l,j.i("E?(1)").a(A.zu()),j.i("Y<1,E?>")),p)
j=a1.e
if(j.length!==0){g=A.h(["id","sheets","role","tablist","aria-label","Tabellen"],q,p)
f=A.F(j)
e=f.i("Y<1,a6>")
j=A.S(new A.Y(j,f.i("a6(1)").a(a.giS()),e),e.i("Q.E"))
l.push(A.G("div.sheettabs",g,j,a0,a0))}n=A.G("div.body",A.v(q,p),[n,A.G("main",m,l,a0,a0)],a0,a0)
m=A.h(["id","status","role","status","aria-live","polite"],q,p)
l=r==null
j=A.h(["class",(l?a0:r.b)===!0?"error":""],q,p)
if(a1.r)l="Arbeitet \u2026"
else{l=l?a0:r.a
if(l==null)l="Bereit"}l=A.G("footer",m,[A.G("span",j,[l],a0,a0)],a0,a0)
j=A.h(["id","toasts","role","alert"],q,p)
m=[]
g=A.F(a2)
d=A.AZ(new A.t(a2,g.i("u(1)").a(new A.xh()),g.i("t<1>")),s)
if(d!=null)m.push(A.G("div.toast.error",A.v(q,p),[d.a],a0,a0))
a2=A.c([o,n,l,A.G("div",j,m,a0,a0)],t.i)
c=a.d
if(c!=null)a2.push(a.iA(c))
s=a.a.d
b=s.b
if(b!=null)a2.push(A.Gi(b,s.gjb()))
return new A.dd(a2,a0)}}
A.xn.prototype={
$0(){return this.a.ab(new A.xm())},
$S:0}
A.xm.prototype={
$0(){},
$S:0}
A.xo.prototype={
$0(){return this.a.ab(new A.xl())},
$S:0}
A.xl.prototype={
$0(){},
$S:0}
A.xp.prototype={
$3(a,b,c){var s
t.de.a(c)
s=this.a
if(s.d==null)s.f=A.L(A.i(v.G.document).activeElement)
s.ab(new A.xj(s,a,b,c))
A.zJ(new A.xk(),t.H)},
$S:147}
A.xj.prototype={
$0(){var s=this
return s.a.d=new A.at(s.b,s.c,s.d)},
$S:0}
A.xk.prototype={
$0(){var s=A.L(A.i(v.G.document).querySelector(".menu button:not([disabled])"))
return s==null?null:s.focus()},
$S:0}
A.xq.prototype={
$1(a){var s,r,q,p,o
A.i(a)
s=A.L(A.i(v.G.document).activeElement)
s=s==null?null:A.l(s.tagName)
r=A.ab(a.ctrlKey)||A.ab(a.metaKey)
if(s==="INPUT")s=!(r&&A.l(a.key).toLowerCase()==="s")
else s=!1
if(s)return
s=this.a.a.c
q=A.l(a.key)
p=A.ab(a.shiftKey)
o=A.Hl(q,A.ab(a.altKey),r,p)
if(o!=null&&s.ki(o))a.preventDefault()},
$S:11}
A.xr.prototype={
$1(a){var s,r,q,p,o,n
A.i(a)
if(A.l(a.key)!=="F6")return
a.preventDefault()
s=A.c([],t.kC)
for(r=v.G,q=0;q<3;++q){p=B.bF[q]
s.push(A.L(A.i(r.document).querySelector(p)))}r=t.lJ
o=A.S(new A.di(s,r),r.i("o.E"))
if(o.length===0)return
n=B.b.bM(o,new A.xi())
s=A.ab(a.shiftKey)?o.length-1:1
o[B.e.ak(n+s,o.length)].focus()},
$S:11}
A.xi.prototype={
$1(a){return A.ab(A.i(a).contains(A.L(A.i(v.G.document).activeElement)))},
$S:18}
A.xf.prototype={
$0(){var s=this.a
return s.ab(new A.xg(s))},
$S:0}
A.xg.prototype={
$0(){return this.a.e=null},
$S:0}
A.xc.prototype={
$1(a){this.a.$0()
this.b.e.$1(a)},
$S:4}
A.xd.prototype={
$1(a){var s
A.i(a)
s=this.a
return s.ab(new A.xb(s,this.b))},
$S:3}
A.xb.prototype={
$0(){return this.a.e=this.b.f},
$S:0}
A.xe.prototype={
$0(){return this.a.d},
$S:21}
A.x4.prototype={
$0(){var s=this.a
s.ab(new A.x5(s))
s=s.f
if(s!=null)s.focus()},
$S:0}
A.x5.prototype={
$0(){return this.a.d=null},
$S:0}
A.x9.prototype={
$1(a){var s,r,q,p,o,n
A.i(a)
s=A.c([],t.W)
for(r=A.i(A.i(v.G.document).querySelectorAll(".menu button:not([disabled])")),q=0;q<A.I(r.length);++q){p=A.L(r.item(q))
s.push(p==null?A.i(p):p)}o=B.b.bM(s,new A.xa())
if(A.l(a.key)==="Escape"){a.preventDefault()
this.a.$0()}else{p=s.length
if(p!==0)n=A.l(a.key)==="ArrowDown"||A.l(a.key)==="ArrowUp"||A.l(a.key)==="Tab"
else n=!1
if(n){a.preventDefault()
if(A.l(a.key)!=="ArrowUp")p=A.l(a.key)==="Tab"&&A.ab(a.shiftKey)
else p=!0
p=p?s.length-1:1
s[B.e.ak(o+p,s.length)].focus()}else{n=!1
if(A.l(a.key)==="ArrowRight")if(o>=0){if(!(o<p))return A.e(s,o)
p=A.L(s[o].querySelector("small"))!=null}else p=n
else p=n
if(p){if(!(o>=0&&o<s.length))return A.e(s,o)
s[o].click()}}}},
$S:3}
A.xa.prototype={
$1(a){return A.i(a)===A.L(A.i(v.G.document).activeElement)},
$S:18}
A.x6.prototype={
$1(a){var s,r
A.i(a).stopPropagation()
s=this.b
r=s.d
if(r.length!==0){s=this.a
return $.eG.$3(s.b,s.a,r)}this.c.$0()
s=s.r
if(s!=null)s.$0()},
$S:3}
A.x7.prototype={
$1(a){A.i(a)
return this.a.$0()},
$S:3}
A.x8.prototype={
$1(a){A.i(a).preventDefault()
this.a.$0()},
$S:3}
A.xh.prototype={
$1(a){return t.jT.a(a).b},
$S:149}
A.xQ.prototype={
$0(){return this.a.$1(null)},
$S:0}
A.xR.prototype={
$0(){return this.a.$1(null)},
$S:0}
A.xS.prototype={
$0(){if(this.b.c){var s=A.L(A.i(v.G.document).querySelector(".dialog input"))
if(s==null)s=A.i(s)
s=A.l(s.value)}else s=""
return this.a.$1(s)},
$S:0}
A.ya.prototype={
$0(){},
$S:0}
A.yM.prototype={
$1(a){var s
A.i(a)
a.preventDefault()
s=A.L(a.currentTarget)
if(s==null)s=A.i(s)
A.i(s.classList).add("over")},
$S:3}
A.yN.prototype={
$1(a){var s=A.L(A.i(a).currentTarget)
if(s==null)s=A.i(s)
return A.i(s.classList).remove("over")},
$S:3}
A.yO.prototype={
$1(a){var s,r
A.i(a)
a.preventDefault()
s=A.L(a.currentTarget)
if(s==null)s=A.i(s)
A.i(s.classList).remove("over")
s=A.L(a.dataTransfer)
r=s==null?null:A.l(s.getData("text/plain"))
if(r==null)r=""
if(r.length!==0)this.a.c.$1(r)},
$S:3}
A.yP.prototype={
$1(a){var s,r=A.L(A.i(a).currentTarget)
if(r==null)r=A.i(r)
s=A.i(r.getBoundingClientRect())
r=$.eG
if(r!=null)r.$3(A.aT(s.left),A.aT(s.bottom),this.a.d)},
$S:3}
A.yQ.prototype={
$1(a){var s,r=A.L(A.i(a).dataTransfer)
if(r==null)r=null
else{s=this.a.c
s.toString
s=r.setData("text/plain",s)
r=s}return r},
$S:3}
A.yR.prototype={
$1(a){var s,r,q=A.L(A.i(a).target)
if(q==null)q=A.i(q)
s=A.l(q.value)
r=this.a
if(r.b==null)q.value=""
r.c.$1(s)},
$S:3}
A.yS.prototype={
$0(){return A.GY(this.a)},
$S:0}
A.yo.prototype={
$1(a){var s,r
A.i(a)
s=A.i(A.i(v.G.document).createElement("canvas"))
s.width=1280
s.height=560
r=A.L(s.getContext("2d"))
r.toString
r.drawImage.apply(r,[this.a,0,0,1280,560])
s.toBlob(A.b4(new A.yn(this.b)),"image/png")},
$S:11}
A.yn.prototype={
$1(a){var s,r,q
A.L(a)
if(a==null)return
s=A.AX()
r=v.G
s.href=A.l(r.URL.createObjectURL(a))
q=A.q('[\\\\/:*?"<>|]',!0,!1,!1)
s.download=A.a9(this.a.b,q,"_")+".png"
s.click()
r.URL.revokeObjectURL(A.l(s.href))},
$S:150}
A.bu.prototype={
d3(){return new A.jg("f"+A.eF(new A.E()))}}
A.jg.prototype={
cm(){var s,r=this
r.dE()
r.d=r.a.f
r.fM()
if(r.a.c.e!=null){s=A.b4(new A.tD(r))
r.r=s
A.i(v.G.document).addEventListener("keydown",s)}if(r.a.e)A.zJ(new A.tE(r),t.b)},
ec(a){var s=this
t.d9.a(a)
s.hT(a)
if(a.c.r!==s.a.c.r)s.d=null
s.fM()},
fM(){var s=this,r=s.a.c.b
if(r==null||r.b===s.f)return
s.f=r.b
s.d=r.c
A.zJ(new A.tr(s,r),t.b)},
d5(){var s=this.r
if(s!=null)A.i(v.G.document).removeEventListener("keydown",s)
this.eO()},
cT(){var s,r,q,p=A.L(A.i(v.G.document).getElementById(this.e))
if(p!=null){s=this.a.c.a
if(s!=null){r=A.l(p.value)
q=A.dG(p.selectionStart)
s.$2(r,q==null?A.l(p.value).length:q)}}},
fc(a){var s,r=this
r.d=null
s=A.L(A.i(v.G.document).getElementById(r.e))
if(s!=null){s.value=""
s.blur()}r.ab(new A.tp(r))
r.a.c.w.$1(a)},
fW(){var s,r,q,p,o=this
if(o.w)return
s=o.d
o.x=o.d=null
r=o.a
q=o.w=r.e
p=s==null
if(!p||q){r=r.c
q=p?r.r:s
r.w.$1(q)}},
cP(){var s,r,q,p=this,o=A.L(A.i(v.G.document).getElementById(p.e)),n=p.a.c.f
if(o==null||n==null)s=null
else{r=A.l(o.value)
q=A.dG(o.selectionStart)
s=n.$2(r,q==null?A.l(o.value).length:q)}if(s==null&&p.x==null)return
p.ab(new A.tq(p,s))},
fA(a){var s,r,q,p,o,n,m,l,k=this
if(k.a.c.d){s=k.x.b
if(!(a>=0&&a<s.length))return A.e(s,a)
return k.fc(s[a].a)}s=A.L(A.i(v.G.document).getElementById(k.e))
s.toString
r=k.x
r.toString
q=A.l(s.value)
p=A.dG(s.selectionStart)
if(p==null)p=A.l(s.value).length
o=r.a
n=B.a.u(q,0,o)
r=r.b
if(!(a>=0&&a<r.length))return A.e(r,a)
r=r[a].a
m=n+r+B.a.L(q,p)
l=o+r.length
k.d=m
s.value=m
s.setSelectionRange(l,l)
k.cT()
k.cP()},
bF(a1){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=this,d=null,c=e.a,b=c.c,a=e.x,a0=e.e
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
m=A.h(["id",a0,"class",c+" "+s+" "+r+" "+p,"value",o,"placeholder",n,"aria-label",l,"title",m,"disabled",!1,"autocomplete","off","spellcheck","false"],k,j)
l=t.v
n=A.v(k,l)
n.j(0,"input",new A.tw(e))
if(b.a!=null)n.v(0,A.h(["keyup",new A.tx(e),"click",new A.ty(e)],k,l))
if(q)n.j(0,"focus",new A.tz(e))
n.j(0,"keydown",new A.tA(e,a,b))
n.j(0,"blur",new A.tB(e,b))
i=A.G("input",m,B.F,n,d)
c=a==null
if(c)h=d
else{a0=A.L(A.i(v.G.document).getElementById(a0))
h=a0==null?d:A.i(a0.getBoundingClientRect())}a0=A.c([i],t.i)
if(!c){c=h==null
s=c?d:A.aT(h.left)
if(s==null)s=0
c=c?d:A.aT(h.bottom)
if(c==null)c=0
c=A.h(["style","left:"+A.b(s)+"px;top:"+A.b(c)+"px"],k,j)
s=[]
for(r=A.ba(a.b,0,t.O),q=J.a3(r.a),p=r.b,r=new A.aa(q,p,A.r(r).i("aa<1>"));r.l();){o={}
n=r.c
n=n>=0?new A.x(p+n,q.gp()):A.a_(A.ag())
o.a=null
g=n.a
o.a=g
f=n.b
s.push(A.G("div",A.h(["class",g===e.y?"on":""],k,j),[A.G("code",A.v(k,j),[f.a],d,d),A.G("small",A.v(k,j),[f.b],d,d)],A.h(["mousedown",new A.tC(o,e)],k,l),d))}a0.push(A.G("div.suggest",c,s,d,d))}return new A.dd(a0,d)}}
A.tD.prototype={
$1(a){var s
A.i(a)
if((A.ab(a.ctrlKey)||A.ab(a.metaKey))&&A.l(a.key).toLowerCase()===this.a.a.c.e){a.preventDefault()
s=A.L(A.i(v.G.document).getElementById(this.a.e))
if(s!=null){s.focus()
s.select()}}},
$S:11}
A.tE.prototype={
$0(){var s=this.a,r=A.L(A.i(v.G.document).getElementById(s.e)),q=r==null
if(!q)r.focus()
if(s.a.f==null){if(!q)r.select()}else if(!q)r.setSelectionRange(A.l(r.value).length,A.l(r.value).length)
if(s.a.f!=null)s.cP()},
$S:10}
A.tr.prototype={
$0(){var s,r=A.L(A.i(v.G.document).getElementById(this.a.e))
if(r==null)return
s=this.b
r.value=s.c
r.focus()
s=s.a
r.setSelectionRange(s,s)},
$S:10}
A.tp.prototype={
$0(){return this.a.x=null},
$S:0}
A.tq.prototype={
$0(){var s=this.a
s.x=this.b
s.y=0
s.z=!1},
$S:0}
A.tw.prototype={
$1(a){var s=this.a,r=A.L(A.i(a).target)
if(r==null)r=A.i(r)
s.d=A.l(r.value)
s.cT()
s.cP()},
$S:3}
A.tx.prototype={
$1(a){A.i(a)
return this.a.cT()},
$S:3}
A.ty.prototype={
$1(a){A.i(a)
return this.a.cT()},
$S:3}
A.tz.prototype={
$1(a){A.i(a)
return this.a.cP()},
$S:3}
A.tA.prototype={
$1(a){var s,r,q,p,o=this
A.i(a)
s=A.l(a.key)
r=o.b
q=r!=null
if(q)p=s==="ArrowDown"||s==="ArrowUp"
else p=!1
if(p){a.preventDefault()
q=o.a
return q.ab(new A.tt(q,s,r))}r=!1
if(q)if(s!=="Tab"){if(s==="Enter")r=o.a.z||o.c.d}else r=!0
if(r){a.preventDefault()
r=o.a
return r.fA(r.y)}if(q&&s==="Escape"){a.stopPropagation()
r=o.a
return r.ab(new A.tu(r))}if(s==="Enter"){r=o.a
if(o.c.d){q=r.d
r.fc(q==null?"":q)}else r.fW()}if(s==="Escape"){r=o.a
r.d=null
r.w=r.a.e
q=o.c
if(q.d){p=A.L(A.i(v.G.document).getElementById(r.e))
if(p!=null)p.blur()}q=q.c
if(q!=null)q.$0()
q=r.a.r
if(q!=null)q.$0()
else r.ab(new A.tv())}},
$S:3}
A.tt.prototype={
$0(){var s=this,r=s.a,q=r.y,p=s.b==="ArrowDown"?1:s.c.b.length-1
r.y=B.e.ak(q+p,s.c.b.length)
r.z=!0},
$S:0}
A.tu.prototype={
$0(){return this.a.x=null},
$S:0}
A.tv.prototype={
$0(){},
$S:0}
A.tB.prototype={
$1(a){var s,r=this
A.i(a)
if(!r.b.as){s=r.a
s=s.d!=null||s.a.e}else s=!1
if(s)r.a.fW()
s=r.a
if(s.c!=null&&s.x!=null)s.ab(new A.ts(s))},
$S:3}
A.ts.prototype={
$0(){return this.a.x=null},
$S:0}
A.tC.prototype={
$1(a){A.i(a).preventDefault()
this.b.fA(this.a.a)},
$S:3}
A.dW.prototype={
d3(){return new A.jm()}}
A.jm.prototype={
f5(a,b){return this.ab(new A.vB(this,a,b))},
f4(a){return this.f5(a,null)},
iz(a){var s,r,q,p,o,n=this,m=null,l=n.a.c,k=l.y,j=!0
if(k!=null)if(n.d==null){j=A.L(a.target)
if(j==null)j=A.i(j)
j=A.l(j.tagName)==="INPUT"}if(j)return
if(k.a>0){j=k.w
s=l.r.$2(j.a,j.b)}else s=m
r=B.bN.h(0,A.l(a.key))
j=!0
if(!(A.l(a.key)==="F10"&&A.ab(a.shiftKey)))if(A.l(a.key)!=="ContextMenu")j=A.l(a.key)==="ArrowDown"&&A.ab(a.altKey)
if(j){a.preventDefault()
j=A.l(a.key)
q=l.d
if(q==null)p=m
else{j=j==="ArrowDown"?-1:k.w.a
j=q.$2(j,k.w.b)
p=j}if(p==null)p=B.d
j=A.L(A.i(v.G.document).querySelector("#grid td.at"))
o=j==null?m:A.i(j.getBoundingClientRect())
if(J.ht(p)&&o!=null){j=$.eG
if(j!=null)j.$3(A.aT(o.left),A.aT(o.bottom),p)}}else if(r!=null){a.preventDefault()
j=A.ab(a.shiftKey)&&r!==B.X
k.jO(r,A.ab(a.ctrlKey)||A.ab(a.metaKey),j)
n.it()
if(k.a>0){j=k.w
j=l.r.$2(j.a,j.b).e
if(j!=null)j.$0()}}else if((A.ab(a.ctrlKey)||A.ab(a.metaKey))&&A.l(a.key).toLowerCase()==="d"&&l.at!=null){a.preventDefault()
l.at.$0()}else if(A.l(a.key)==="Escape"){a.preventDefault()
j=A.L(A.i(v.G.document).querySelector("#sheets a.tab.on, #sheets a.tab"))
if(j!=null)j.focus()}else if((s==null?m:s.f)==null)return
else if(A.l(a.key)==="F2"){a.preventDefault()
n.f4(k.w)}else if(A.l(a.key)==="Delete"||A.l(a.key)==="Backspace"){a.preventDefault()
s.f.$1("")}else if(A.l(a.key).length===1&&!A.ab(a.ctrlKey)&&!A.ab(a.metaKey)&&!A.ab(a.altKey)){a.preventDefault()
n.f5(k.w,A.l(a.key))}},
it(){var s,r,q,p,o=v.G,n=A.L(A.i(o.document).getElementById("grid")),m=this.a.c.y
if(n==null||m==null)return
s=m.w.a*24
r=A.I(n.clientHeight)-92
if(s<A.aT(n.scrollTop))n.scrollTop=s
q=s+24
if(q>A.aT(n.scrollTop)+r)n.scrollTop=q-r
p=A.L(A.i(o.document).querySelector("#grid td.at"))
if(p!=null){if(A.I(p.offsetLeft)-60<A.aT(n.scrollLeft))n.scrollLeft=A.I(p.offsetLeft)-60
if(A.I(p.offsetLeft)+A.I(p.offsetWidth)>A.aT(n.scrollLeft)+A.I(n.clientWidth))n.scrollLeft=A.I(p.offsetLeft)+A.I(p.offsetWidth)-A.I(n.clientWidth)}},
bF(c0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4=this,b5=null,b6={},b7=b4.a.c,b8=b7.y,b9=b7.Q
if(b9!=null)b9.$1(b4.d!=null)
b6.a=b6.b=b6.c=b6.d=null
b9=b8==null
s=b9?b5:b8.gdi()
r=(s==null?B.cI:s).a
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
k=l||b7.ax>0||B.b.aW(b7.a,new A.vW())
j=new A.w7(b7,new A.w9(b7))
i=new A.w4(b7)
h=l?B.e.aw(b8.f-15,0,b7.b):0
g=b7.b
f=l?B.e.aw(b8.f+b8.r+15,0,g):g
e=new A.vP(b6,b4,b7,b8,m,j)
b9=b9?b5:0
r=k?"long":""
d=t.N
c=t.X
r=A.h(["id","grid","tabindex",b9,"class",r,"aria-label","Tabelle: Pfeiltasten w\xe4hlen eine Zelle, Eingabe \xe4ndert sie, Umschalt+F10 \xf6ffnet ihr Men\xfc, Alt+Pfeil unten das der Spalte, Escape verl\xe4sst die Tabelle"],d,c)
b9=""+(g+3)
b=b7.a
a=A.h(["role","grid","aria-rowcount",b9,"aria-colcount",""+(b.length+1)],d,c)
a0=[A.G("th.corner",A.v(d,c),["#"],b5,b5)]
for(a1=t.r,a2=A.ba(b,0,a1),a3=J.a3(a2.a),a4=a2.b,a2=new A.aa(a3,a4,A.r(a2).i("aa<1>"));a2.l();){a5={}
a6=a2.c
a6=a6>=0?new A.x(a4+a6,a3.gp()):A.a_(A.ag())
a5.a=a5.b=null
a5.b=a6.a
a5.a=a6.b
a0.push(new A.vX(a5,b4,b7,j,i).$0())}a0=[A.G("tr",A.v(d,c),a0,b5,b5)]
if(B.b.aW(b,new A.vY())){a2=[A.G("th",B.a2,B.F,b5,b5)]
for(a1=A.ba(b,0,a1),a3=J.a3(a1.a),a4=a1.b,a1=new A.aa(a3,a4,A.r(a1).i("aa<1>")),a5=b7.ax,a6=t.mN;a1.l();){a7=a1.c
a7=a7>=0?new A.x(a4+a7,a3.gp()):A.a_(A.ag())
a8=a7.a
a9=a7.b
a7=a8<a5?"stay":""
a7=A.h(["class",a7,"style",j.$1(a8)],d,c)
b0=[]
b1=a9.at
if(b1!=null)b0.push(new A.bu(b1,"filter",!1,b5,b5,new A.bo(a9.a,a6)))
a2.push(A.G("th",a7,b0,b5,b5))}a0.push(A.G("tr.filters",A.v(d,c),a2,b5,b5))}a0=A.G("thead",A.v(d,c),a0,b5,b5)
a1=[]
if(h>0)a1.push(A.G("tr.room",A.h(["style","height:"+h*24+"px","role","presentation"],d,c),[A.G("td",A.h(["colspan",b.length+1],d,c),B.F,b5,b5)],b5,b5))
for(b2=h;b2<f;++b2)a1.push(new A.vZ(b4,b7,b2,e).$0())
if(f<g)a1.push(A.G("tr.room",A.h(["style","height:"+(g-f)*24+"px","role","presentation"],d,c),[A.G("td",A.h(["colspan",b.length+1],d,c),B.F,b5,b5)],b5,b5))
b=A.G("tbody",A.v(d,c),a1,b5,b5)
b9=A.h(["aria-rowindex",b9],d,c)
a1=[A.G("th",A.h(["scope","row"],d,c),["\u03a3"],b5,b5)]
for(a2=b7.w,a3=a2.length,b3=0;b3<a2.length;a2.length===a3||(0,A.p)(a2),++b3){a9=a2[b3]
a1.push(A.G("td.num",A.h(["title",a9.d],d,c),[a9.a],b5,b5))}b9=[A.G("table",a,[a0,b,A.G("tfoot",A.v(d,c),[A.G("tr",b9,a1,b5,b5)],b5,b5)],b5,b5)]
c=b7.x
if(c!=null)b9.push(A.dJ(c))
d=A.v(d,t.v)
d.j(0,"keydown",new A.w_(b4))
if(b7.z!=null)d.j(0,"copy",new A.w0(b4,b7))
if(b7.as!=null)d.j(0,"paste",new A.w1(b4,b7))
if(l)d.j(0,"scroll",new A.w2(b4,b8))
return A.G("div.grid",r,b9,d,b5)}}
A.vB.prototype={
$0(){var s=this.a
s.d=this.b
s.e=this.c},
$S:0}
A.vW.prototype={
$1(a){return t.r.a(a).ax!=null},
$S:58}
A.w9.prototype={
$1(a){var s=this.a.a
if(!(a<s.length))return A.e(s,a)
s=s[a].ax
return s==null?140:s},
$S:152}
A.w7.prototype={
$1(a){var s,r,q
if(a<this.a.ax){s=A.c([],t.gk)
for(r=this.b,q=0;q<a;++q)s.push(r.$1(q))
s="left:"+A.b(64+B.b.aR(s,0,new A.w8(),t.d))+"px"}else s=null
return s},
$S:54}
A.w8.prototype={
$2(a,b){return A.aT(a)+A.aT(b)},
$S:153}
A.w4.prototype={
$2(a,b){var s,r,q,p,o,n,m={}
a.preventDefault()
a.stopPropagation()
s=A.L(a.target)
if(s==null)s=A.i(s)
r=A.L(s.parentElement)
if(r==null)r=A.i(r)
q=A.I(a.clientX)
p=A.I(r.offsetWidth)
m.a=p
o=A.zZ()
n=A.zZ()
o.sej(A.b4(new A.w5(m,p,q,r)))
n.sej(A.b4(new A.w6(m,o,n,p,this.a,b)))
m=v.G
A.i(m.document).addEventListener("mousemove",o.ao())
A.i(m.document).addEventListener("mouseup",n.ao())},
$S:154}
A.w5.prototype={
$1(a){var s=this,r=B.e.aw(s.b+A.I(A.i(a).clientX)-s.c,40,900)
s.a.a=r
A.i(s.d.style).width=""+r+"px"},
$S:11}
A.w6.prototype={
$1(a){var s,r,q,p=this
A.i(a)
s=v.G
A.i(s.document).removeEventListener("mousemove",p.b.ao())
A.i(s.document).removeEventListener("mouseup",p.c.ao())
s=p.a.a
if(s!==p.d){r=p.e.a
q=p.f
if(!(q>=0&&q<r.length))return A.e(r,q)
q=r[q].ay
if(q!=null)q.$1(s)}},
$S:11}
A.vP.prototype={
$2(a,b){var s,r,q,p,o,n,m,l=this,k=null,j=l.c,i=j.r.$2(a,b),h=l.d,g=h!=null&&h.w.P(0,new A.x(a,b))
h=g?"true":k
s=i.b?"num":""
r=B.aD.h(0,i.c)
q=g?"at":""
if(l.e){p=l.a
p=a>=p.d&&a<=p.c&&b>=p.b&&b<=p.a}else p=!1
p=p?"sel":""
o=b<j.ax?"stay":""
n=t.N
m=A.h(["aria-selected",h,"class",s+" "+A.b(r)+" "+q+" "+p+" "+o,"title",i.d,"data-at",""+a+","+b,"style",l.f.$1(b)],n,t.x)
h=l.b
if(J.j(h.d,new A.x(a,b))&&i.f!=null){s=new A.vU(h)
r=i.r
if(r==null)r=i.a
q=i.w
j=q==null?j.e:q
return A.G("td",m,[new A.bu(new A.aB(k,k,k,!1,k,j,r,new A.vQ(s,i),"",k,!1,!1,!1),"edit",!0,h.e,s,k)],k,k)}s=i.a
n=A.v(n,t.v)
if(j.d!=null)n.v(0,A.yt(new A.vR(h,a,b)))
n.j(0,"click",new A.vS(h,a,b))
if(i.f!=null)n.j(0,"dblclick",new A.vT(h,a,b))
return A.G("td",m,[s],n,k)},
$S:155}
A.vU.prototype={
$0(){var s=this.a
s.ab(new A.vV(s))
s=A.L(A.i(v.G.document).getElementById("grid"))
if(s!=null)s.focus()},
$S:0}
A.vV.prototype={
$0(){return this.a.d=null},
$S:0}
A.vQ.prototype={
$1(a){this.a.$0()
this.b.f.$1(a)},
$S:4}
A.vR.prototype={
$0(){return this.a.a.c.d.$2(this.b,this.c)},
$S:21}
A.vS.prototype={
$1(a){var s,r,q=this
A.i(a)
s=q.a
r=s.a.c.y
if(r!=null)r.fm(new A.x(q.b,q.c),A.ab(a.shiftKey))
s=s.a.c.r.$2(q.b,q.c).e
if(s!=null)s.$0()},
$S:3}
A.vT.prototype={
$1(a){A.i(a)
return this.a.f4(new A.x(this.b,this.c))},
$S:3}
A.vX.prototype={
$0(){var s,r,q,p,o,n,m,l,k=this,j=null,i=k.b,h=new A.w3(i),g=k.c,f=g.d,e=f==null?j:f.$2(-1,k.a.b)
if(e==null)e=B.d
f=k.a
s=B.aD.h(0,f.a.x)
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
n=B.b.C(n,";")
if(n.length===0)n=j
m=t.N
l=t.X
n=A.h(["class",A.b(s)+" "+g+" "+p+" "+o,"title",r.z,"data-col",q,"style",n],m,l)
q=[]
g=i.f
s=f.b
if(g===s&&f.a.e!=null)q.push(new A.bu(new A.aB(j,j,j,!1,j,j,f.a.a,new A.vG(f,h),"Name",j,!1,!1,!1),"colname",!0,j,h,new A.bo("name of "+s,t.mN)))
else{h=f.a
if(h.f)h="+"
else{g=h.y?"\u0192 ":""
s=h.b
h=g+(s==null?h.a:s)+h.Q}q.push(A.G("span",A.v(m,l),[h],j,j))}h=A.h(["class",f.a.r.length===0?"":"type"],m,l)
g=f.a
s=t.v
r=A.v(m,s)
if(g.r.length!==0)r.j(0,"click",new A.vH(f))
q.push(A.G("small",h,[g.w],r,j))
if(J.ht(e))q.push(A.G("i.more",A.h(["title","Was mit der Spalte geht"],m,l),B.bz,A.h(["click",new A.vI(e)],m,s),j))
if(f.a.ay!=null)q.push(A.G("i.grip",A.h(["title","Breite ziehen"],m,l),B.F,A.h(["mousedown",new A.vJ(f,k.e),"click",new A.vK()],m,s),j))
h=A.v(m,s)
h.j(0,"click",new A.vL(f,i))
g=f.a
if(g.e!=null&&!g.f)h.j(0,"dblclick",new A.vM(f,i))
h.v(0,A.yt(new A.vN(f,i)))
return A.G("th",n,q,h,j)},
$S:59}
A.w3.prototype={
$0(){var s=this.a
return s.ab(new A.vO(s))},
$S:0}
A.vO.prototype={
$0(){return this.a.f=null},
$S:0}
A.vG.prototype={
$1(a){this.b.$0()
this.a.a.e.$1(a)},
$S:4}
A.vH.prototype={
$1(a){var s
A.i(a)
a.stopPropagation()
s=$.eG
if(s!=null)s.$3(A.I(a.clientX),A.I(a.clientY),this.a.a.r)},
$S:3}
A.vI.prototype={
$1(a){var s
A.i(a)
a.stopPropagation()
s=$.eG
if(s!=null)s.$3(A.I(a.clientX),A.I(a.clientY),this.a)},
$S:3}
A.vJ.prototype={
$1(a){return this.b.$2(A.i(a),this.a.b)},
$S:3}
A.vK.prototype={
$1(a){return A.i(a).stopPropagation()},
$S:3}
A.vL.prototype={
$1(a){var s,r
A.i(a)
s=this.a
r=s.a
if(r.f){r=this.b
r=r.ab(new A.vD(s,r))
s=r}else{r=r.d
s=(r==null?new A.vE(s,a):r).$0()}return s},
$S:3}
A.vD.prototype={
$0(){return this.b.f=this.a.b},
$S:0}
A.vE.prototype={
$0(){return this.a.a.as.$1(A.ab(this.b.shiftKey))},
$S:0}
A.vM.prototype={
$1(a){var s
A.i(a)
s=this.b
return s.ab(new A.vC(this.a,s))},
$S:3}
A.vC.prototype={
$0(){return this.b.f=this.a.b},
$S:0}
A.vN.prototype={
$0(){var s=this.b.a.c.d
s=s==null?null:s.$2(-1,this.a.b)
return s==null?B.d:s},
$S:21}
A.vY.prototype={
$1(a){return t.r.a(a).at!=null},
$S:58}
A.vZ.prototype={
$0(){var s,r,q,p=this,o=p.b,n=p.c,m=o.f.$1(n),l=m.c,k=l?"picked":"",j=o.c&&n===o.b-1?"fresh":""
l=l?"true":null
s=t.N
r=t.X
l=A.h(["class",k+" "+j,"aria-rowindex",""+(n+3),"aria-selected",l],s,r)
r=A.h(["title",m.b,"scope","row"],s,r)
j=m.a
s=A.bj(A.cH(m.d),s,t.v)
if(o.d!=null)s.v(0,A.yt(new A.vF(p.a,n)))
k=[A.G("th",r,[j],s,null)]
for(o=o.a,j=p.d,q=0;q<o.length;++q)k.push(j.$2(n,q))
return A.G("tr",l,k,null,new A.bo(n,t.gI))},
$S:59}
A.vF.prototype={
$0(){return this.a.a.c.d.$2(this.b,-1)},
$S:21}
A.w_.prototype={
$1(a){return this.a.iz(A.i(a))},
$S:3}
A.w0.prototype={
$1(a){var s
A.i(a)
if(this.a.d==null){s=A.L(a.target)
if(s==null)s=A.i(s)
s=A.l(s.tagName)==="INPUT"}else s=!0
if(s)return
s=A.L(a.clipboardData)
if(s!=null)s.setData("text/plain",this.b.z.$0())
a.preventDefault()},
$S:3}
A.w1.prototype={
$1(a){var s,r
A.i(a)
if(this.a.d==null){s=A.L(a.target)
if(s==null)s=A.i(s)
s=A.l(s.tagName)==="INPUT"}else s=!0
if(s)return
s=A.L(a.clipboardData)
r=s==null?null:A.l(s.getData("text/plain"))
if(r==null)r=""
if(r.length!==0)this.b.as.$1(r)
a.preventDefault()},
$S:3}
A.w2.prototype={
$1(a){var s
A.i(a)
s=A.L(A.i(v.G.document).getElementById("grid"))
this.b.hu(B.f.ae(A.aT(s.scrollTop),24),B.e.ae(A.I(s.clientHeight)-92,24)+1)},
$S:3}
A.yp.prototype={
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
q=B.b.C(q,";")
return q.length===0?null:q},
$S:157}
A.e1.prototype={
d3(){return new A.jq()}}
A.jq.prototype={
cm(){var s,r=this
r.dE()
s=A.b4(new A.wo(r))
r.d!==$&&A.hp()
r.d=s
A.i(v.G.document).addEventListener("paste",s)},
d5(){var s=A.i(v.G.document),r=this.d
r===$&&A.bW()
s.removeEventListener("paste",r)
this.eO()},
bF(a){var s,r,q,p=this,o=p.a.c.c,n=p.e?"over":"",m=t.N
n=A.h(["id","landing","class",n,"tabindex",0],m,t.X)
s=p.a.c
r=t.v
q=A.v(m,r)
if(o!=null)q.v(0,A.h(["dragover",new A.wl(p),"dragleave",new A.wm(p),"drop",new A.wn(p,o)],m,r))
return A.G("div.landing",n,[s.a],q,null)}}
A.wo.prototype={
$1(a){var s,r,q
A.i(a)
s=A.L(a.target)
r=s==null?null:A.l(s.tagName)
if(r==="INPUT"||r==="TEXTAREA")return
s=A.L(a.clipboardData)
q=s==null?null:A.l(s.getData("text/plain"))
if(q==null)q=""
if(B.a.D(q).length===0)return
a.preventDefault()
this.a.a.c.b.$1(q)},
$S:11}
A.wl.prototype={
$1(a){var s
A.i(a).preventDefault()
s=this.a
if(!s.e)s.ab(new A.wk(s))},
$S:3}
A.wk.prototype={
$0(){return this.a.e=!0},
$S:0}
A.wm.prototype={
$1(a){var s
A.i(a)
s=this.a
return s.ab(new A.wj(s))},
$S:3}
A.wj.prototype={
$0(){return this.a.e=!1},
$S:0}
A.wn.prototype={
$1(a){var s,r,q,p
A.i(a)
a.preventDefault()
s=this.a
s.ab(new A.wh(s))
r=A.L(a.dataTransfer)
q=r==null?null:A.L(A.i(r.files).item(0))
if(q==null){r=A.L(a.dataTransfer)
p=r==null?null:A.l(r.getData("text/plain"))
if(p==null)p=""
if(B.a.D(p).length!==0)s.a.c.b.$1(p)
return}A.d0(A.i(q.arrayBuffer()),t.eb).bR(new A.wi(this.b,q),t.H)},
$S:3}
A.wh.prototype={
$0(){return this.a.e=!1},
$S:0}
A.wi.prototype={
$1(a){t.eb.a(a)
return this.a.$2(A.l(this.b.name),A.zR(a,0,null))},
$S:55}
A.yl.prototype={
$1(a){var s=a.d
return s!=null?s.$0():this.a.c.$1(a.a)},
$S:158}
A.yj.prototype={
$0(){return this.a.$1(this.b)},
$S:0}
A.yk.prototype={
$1(a){var s,r,q,p,o,n,m,l,k,j
A.i(a)
s=A.l(a.key)
r=s==="ArrowRight"
if(!r&&s!=="ArrowLeft")return
a.preventDefault()
q=this.a
p=q.a
o=A.F(p)
n=o.i("t<1>")
m=A.S(new A.t(p,o.i("u(1)").a(new A.yh()),n),n.i("o.E"))
p=this.b
p.toString
l=B.b.aF(m,p)
r=r?1:m.length-1
k=m[B.e.ak(l+r,m.length)]
q.c.$1(k.a)
q=A.i(v.G.window)
r=new A.yi(k)
if(typeof r=="function")A.a_(A.ae("Attempting to rewrap a JS function.",null))
j=function(b,c){return function(){return b(c)}}(A.G8,r)
j[$.jV()]=r
A.I(q.setTimeout(j,0))},
$S:3}
A.yh.prototype={
$1(a){return t.ge.a(a).d==null},
$S:52}
A.yi.prototype={
$0(){var s=A.L(A.i(v.G.document).querySelector('[data-tab="'+this.a.a+'"]'))
return s==null?null:s.focus()},
$S:0}
A.fx.prototype={
hZ(a,b,c){var s=this,r=s.b
r.onmessage=A.b4(new A.nI(s))
r.onerror=A.b4(new A.nJ(s))
r=s.bD(A.h(["kind","init","wasm",a],t.N,t.X))
s.e!==$&&A.hp()
s.e=r},
bD(a){var s,r,q=this
t.lb.a(a)
s=++q.d
r=new A.W($.V,t.ny)
q.c.j(0,s,new A.aD(r,t.mE))
s=A.bj(a,t.N,t.X)
s.j(0,"id",q.d)
q.b.postMessage(A.zc(s))
return r},
$2(a,b){return this.hn(A.l(a),t.P.a(b))},
$1(a){return this.$2(a,B.B)},
hn(a,b){var s=0,r=A.C(t.P),q,p=this,o,n,m,l
var $async$$2=A.D(function(c,d){if(c===1)return A.z(d,r)
for(;;)switch(s){case 0:o=p.e
o===$&&A.bW()
s=3
return A.n(o,$async$$2)
case 3:n=t.P
m=B.n
l=A
s=4
return A.n(p.bD(A.h(["kind","call","fn","app_call","args",A.c(["/work",a,B.n.be(b,null)],t.s)],t.N,t.X)),$async$$2)
case 4:q=n.a(m.bd(l.l(d),null))
s=1
break
case 1:return A.A(q,r)}})
return A.B($async$$2,r)},
ky(a,b){return this.bD(A.h(["kind","write","path","/work/"+a,"bytes",new Uint8Array(A.xT(t.L.a(b)))],t.N,t.X))},
dj(a){var s=0,r=A.C(t.nh),q,p=this,o,n
var $async$dj=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:n=t.eo
s=3
return A.n(p.bD(A.h(["kind","read","path","/work/"+a],t.N,t.X)),$async$dj)
case 3:o=n.a(c)
q=o==null?null:o
s=1
break
case 1:return A.A(q,r)}})
return A.B($async$dj,r)},
geG(){return this.gkx()},
cp(a){var s=0,r=A.C(t.H),q=this,p
var $async$cp=A.D(function(b,c){if(b===1)return A.z(c,r)
for(;;)switch(s){case 0:p=q.e
p===$&&A.bW()
s=2
return A.n(p,$async$cp)
case 2:s=3
return A.n(q.bD(A.h(["kind","mount","name",a,"clear",!1],t.N,t.X)),$async$cp)
case 3:return A.A(null,r)}})
return A.B($async$cp,r)},
cc(a,b){var s=0,r=A.C(t.H),q=this,p
var $async$cc=A.D(function(c,d){if(c===1)return A.z(d,r)
for(;;)switch(s){case 0:p=q.e
p===$&&A.bW()
s=2
return A.n(p,$async$cc)
case 2:s=3
return A.n(q.bD(A.h(["kind","attend","url",a,"folder",b],t.N,t.X)),$async$cc)
case 3:return A.A(null,r)}})
return A.B($async$cc,r)},
gh6(){return"showDirectoryPicker" in v.G?new A.nK(this):null},
sk_(a){this.r=t.ov.a(a)},
sk9(a){this.w=t.ov.a(a)}}
A.nI.prototype={
$1(a){var s,r,q,p=A.i(A.i(a).data)
if(A.C6(p.readOnly)===!0)return
if(A.a4(p.saveError)!=null){s=this.a.w
if(s==null)s=null
else{r=A.a4(p.saveError)
r.toString
r=s.$1(r)
s=r}return s}if(A.dG(p.id)==null){s=this.a.r
if(s==null)s=null
else{r=A.a4(p.changed)
s=s.$1(r==null?"":r)}return s}q=this.a.c.O(0,A.dG(p.id))
if(A.a4(p.err)==null){if(q!=null)q.aM(p.ok)}else if(q!=null){s=A.a4(p.err)
s.toString
q.bp(new A.dc(s))}},
$S:3}
A.nJ.prototype={
$1(a){var s,r
A.i(a)
for(s=this.a.c,r=new A.bJ(s,s.r,s.e,A.r(s).i("bJ<2>"));r.l();)r.d.bp(new A.dc("the engine could not be started"))
s.ac(0)},
$S:11}
A.nK.prototype={
$0(){var s=0,r=A.C(t.y),q,p=2,o=[],n=this,m,l,k,j,i,h,g
var $async$$0=A.D(function(a,b){if(a===1){o.push(b)
s=p}for(;;)switch(s){case 0:h=null
p=4
m=t.N
s=7
return A.n(A.d0(A.i(v.G.showDirectoryPicker(A.zc(A.h(["mode","readwrite"],m,m)))),t.m),$async$$0)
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
k===$&&A.bW()
s=8
return A.n(k,$async$$0)
case 8:k=++m.d
j=new A.W($.V,t.ny)
m.c.j(0,k,new A.aD(j,t.mE))
k=A.zc(A.h(["kind","mount","id",m.d],t.N,t.K))
k.toString
i=h
A.i(k)
k.folder=i
m.b.postMessage(k)
s=9
return A.n(j,$async$$0)
case 9:q=!0
s=1
break
case 1:return A.A(q,r)
case 2:return A.z(o.at(-1),r)}})
return A.B($async$$0,r)},
$S:12};(function aliases(){var s=J.cN.prototype
s.hM=s.m
s=A.bb.prototype
s.hG=s.h0
s.hH=s.h1
s.hJ=s.h3
s.hI=s.h2
s=A.J.prototype
s.hN=s.bn
s=A.eK.prototype
s.hB=s.bs
s=A.ix.prototype
s.hQ=s.ea
s=A.eL.prototype
s.eK=s.aA
s.eL=s.bO
s=A.hJ.prototype
s.hC=s.e7
s=A.O.prototype
s.cI=s.cq
s.dB=s.aA
s.dD=s.b4
s.dC=s.ci
s.eN=s.ds
s.hE=s.bI
s.hF=s.eF
s.hD=s.e2
s.eM=s.d4
s=A.f5.prototype
s.hK=s.aA
s=A.fb.prototype
s.hO=s.aA
s=A.e5.prototype
s.hP=s.b4
s=A.e3.prototype
s.hL=s.b4
s=A.b2.prototype
s.dE=s.cm
s.hT=s.ec
s.eO=s.d5
s=A.eb.prototype
s.hS=s.a3
s.hR=s.P})();(function installTearOffs(){var s=hunkHelpers._static_2,r=hunkHelpers._instance_1i,q=hunkHelpers.installInstanceTearOff,p=hunkHelpers._static_0,o=hunkHelpers._static_1,n=hunkHelpers._instance_2u,m=hunkHelpers._instance_0u,l=hunkHelpers._instance_1u,k=hunkHelpers.installStaticTearOff
s(J,"Gv","DY",60)
r(J.N.prototype,"gjs","t",25)
q(J.ci.prototype,"ghz",1,1,null,["$2","$1"],["Y","E"],144,0,0)
p(A,"GJ","E9",16)
o(A,"GK","GL",17)
o(A,"H8","EC",22)
o(A,"H9","ED",22)
o(A,"Ha","EE",22)
p(A,"Cr","H2",0)
s(A,"Hc","GO",38)
p(A,"Hb","GN",0)
q(A.ei.prototype,"gfU",0,1,null,["$2","$1"],["ce","bp"],159,0,0)
n(A.W.prototype,"gia","ib",38)
m(A.el.prototype,"giE","iF",0)
s(A,"Hj","Ge",61)
o(A,"Hk","Gf",33)
s(A,"Hi","E3",60)
o(A,"Ho","Gg",34)
var j
r(j=A.iZ.prototype,"gj9","q",74)
m(j,"gjn","d1",0)
o(A,"Hr","HI",33)
s(A,"Hq","HH",61)
o(A,"Hp","Ey",9)
o(A,"Cu","Ex",9)
o(A,"Hd","DC",9)
m(A.eQ.prototype,"gjr","ea",0)
s(A,"An","DO",163)
o(A,"z3","Fo",14)
m(A.hE.prototype,"gkf","kg",0)
m(A.jn.prototype,"giY","iZ",0)
m(j=A.hv.prototype,"gi8","J",0)
m(j,"gI","hy",0)
m(j,"gc8","a4",1)
o(A,"I8","ax",15)
o(A,"CQ","y9",15)
o(A,"I7","Al",26)
l(A.dj.prototype,"gjb","jc",140)
o(A,"zu","dJ",120)
l(A.h8.prototype,"giS","iT",146)
n(A.fx.prototype,"gkx","ky",49)
k(A,"HT",2,null,["$1$2","$2"],["CF",function(a,b){return A.CF(a,b,t.n)}],47,0)
k(A,"CD",2,null,["$1$2","$2"],["CE",function(a,b){return A.CE(a,b,t.n)}],47,0)})();(function inheritance(){var s=hunkHelpers.mixin,r=hunkHelpers.mixinHard,q=hunkHelpers.inherit,p=hunkHelpers.inheritMany
q(A.E,null)
p(A.E,[A.zO,J.hY,A.fn,J.bg,A.o,A.eO,A.b_,A.U,A.aj,A.J,A.mX,A.T,A.fa,A.cz,A.eX,A.dr,A.fq,A.eV,A.fz,A.fg,A.aa,A.ap,A.c2,A.fu,A.aO,A.dT,A.dB,A.cr,A.n6,A.ii,A.eW,A.h5,A.mA,A.f7,A.bJ,A.f6,A.bY,A.eq,A.eh,A.ed,A.jy,A.o7,A.jD,A.bN,A.jl,A.ha,A.h9,A.fA,A.dE,A.aY,A.ei,A.bT,A.W,A.iX,A.aN,A.ev,A.fB,A.fC,A.cE,A.j6,A.bV,A.el,A.jw,A.nL,A.fO,A.cF,A.jr,A.dC,A.jC,A.f8,A.cc,A.hL,A.lB,A.wf,A.xB,A.xy,A.aV,A.bX,A.tn,A.ij,A.fr,A.jf,A.b9,A.R,A.an,A.jz,A.n_,A.au,A.hh,A.nb,A.by,A.ih,A.X,A.d6,A.hC,A.eK,A.ly,A.e4,A.iW,A.bI,A.ck,A.cg,A.hS,A.a6,A.O,A.o8,A.jE,A.nQ,A.hb,A.jB,A.iK,A.ix,A.hE,A.hJ,A.cK,A.jn,A.e0,A.bx,A.b2,A.lL,A.n4,A.mN,A.il,A.mY,A.iB,A.eb,A.m1,A.aH,A.bp,A.bO,A.iD,A.n3,A.zG,A.fK,A.fm,A.hv,A.dc,A.dP,A.hF,A.eP,A.d5,A.m0,A.iy,A.dh,A.ak,A.aM,A.al,A.co,A.bk,A.bG,A.cQ,A.aZ,A.dm,A.i4,A.a2,A.dk,A.dj,A.hu])
p(J.hY,[J.i_,J.f0,J.f1,J.dZ,J.e_,J.dY,J.ci])
p(J.f1,[J.cN,J.N,A.cP,A.fd])
p(J.cN,[J.im,J.ds,J.cj])
q(J.hZ,A.fn)
q(J.mu,J.N)
p(J.dY,[J.f_,J.i0])
p(A.o,[A.cU,A.M,A.bL,A.t,A.db,A.dq,A.cs,A.fy,A.di,A.de,A.fQ,A.iV,A.jx,A.c9])
p(A.cU,[A.d3,A.hk])
q(A.fH,A.d3)
q(A.fD,A.hk)
p(A.b_,[A.hI,A.lI,A.hH,A.hX,A.iL,A.z8,A.za,A.nS,A.nR,A.xL,A.vz,A.n0,A.nP,A.nO,A.wp,A.mC,A.zd,A.zg,A.zh,A.lF,A.lH,A.lx,A.lz,A.xN,A.lD,A.mH,A.yT,A.lO,A.lP,A.lR,A.lX,A.lT,A.lV,A.lW,A.lS,A.wc,A.lM,A.lN,A.yr,A.m3,A.m2,A.m4,A.m6,A.m8,A.m5,A.mm,A.to,A.k0,A.k1,A.kd,A.k2,A.kb,A.kc,A.ka,A.k7,A.k8,A.ll,A.lm,A.lr,A.lj,A.ln,A.lo,A.lp,A.lq,A.kA,A.ky,A.kR,A.ku,A.kv,A.kn,A.ko,A.kp,A.kr,A.ks,A.kP,A.kQ,A.kO,A.kC,A.kL,A.kB,A.kZ,A.l7,A.l8,A.l3,A.l4,A.l6,A.o3,A.o2,A.nY,A.o_,A.og,A.o9,A.oa,A.oc,A.rR,A.oj,A.oi,A.tk,A.rk,A.rT,A.tc,A.td,A.t9,A.ot,A.ou,A.ov,A.rm,A.ti,A.rC,A.rD,A.rH,A.rI,A.rE,A.ro,A.rp,A.rF,A.rG,A.rq,A.rr,A.rs,A.ru,A.rw,A.rB,A.r4,A.r5,A.r8,A.pY,A.pX,A.r9,A.r0,A.r1,A.pi,A.pj,A.pl,A.po,A.r3,A.r6,A.ra,A.ri,A.rj,A.rb,A.qu,A.r_,A.q1,A.q0,A.q_,A.oB,A.oA,A.oz,A.oJ,A.oI,A.oH,A.oG,A.oF,A.pA,A.pC,A.p6,A.p7,A.oP,A.p9,A.pa,A.pb,A.oO,A.oN,A.pH,A.pG,A.ox,A.pM,A.pK,A.ow,A.pN,A.rX,A.rU,A.t7,A.t0,A.t_,A.rP,A.rW,A.tT,A.tG,A.tH,A.tI,A.tJ,A.vm,A.u2,A.u3,A.u_,A.vn,A.uh,A.ux,A.ui,A.uj,A.uu,A.uw,A.u8,A.v9,A.vb,A.vd,A.vl,A.vi,A.ua,A.v4,A.v5,A.v8,A.uW,A.tZ,A.uU,A.uV,A.uL,A.uK,A.uT,A.uN,A.wz,A.wD,A.wF,A.wG,A.wH,A.wJ,A.wK,A.ws,A.wt,A.wE,A.wq,A.x_,A.wS,A.wT,A.xD,A.yb,A.zv,A.zw,A.zt,A.yx,A.yw,A.yy,A.yz,A.yA,A.yB,A.yC,A.yD,A.yE,A.yF,A.yJ,A.yK,A.mV,A.zj,A.zk,A.zl,A.zm,A.zn,A.yG,A.yH,A.ye,A.yW,A.yX,A.zp,A.mP,A.mQ,A.yU,A.yV,A.xV,A.z0,A.yZ,A.z_,A.z1,A.ni,A.nj,A.nk,A.nv,A.nB,A.nC,A.nD,A.nE,A.nF,A.nG,A.nH,A.nl,A.nm,A.nn,A.no,A.np,A.nq,A.nr,A.ns,A.nt,A.nu,A.nw,A.nx,A.ny,A.nz,A.nA,A.nh,A.ng,A.mL,A.mK,A.mM,A.xF,A.xH,A.xI,A.xJ,A.xE,A.xK,A.xX,A.xZ,A.y_,A.xW,A.y0,A.y2,A.y3,A.y4,A.y6,A.y1,A.y7,A.z6,A.yI,A.yu,A.xp,A.xq,A.xr,A.xi,A.xc,A.xd,A.x9,A.xa,A.x6,A.x7,A.x8,A.xh,A.yM,A.yN,A.yO,A.yP,A.yQ,A.yR,A.yo,A.yn,A.tD,A.tw,A.tx,A.ty,A.tz,A.tA,A.tB,A.tC,A.vW,A.w9,A.w7,A.w5,A.w6,A.vQ,A.vS,A.vT,A.vG,A.vH,A.vI,A.vJ,A.vK,A.vL,A.vM,A.vY,A.w_,A.w0,A.w1,A.w2,A.yp,A.wo,A.wl,A.wm,A.wn,A.wi,A.yl,A.yk,A.yh,A.nI,A.nJ])
p(A.hI,[A.o6,A.lJ,A.mv,A.z9,A.xM,A.ys,A.vA,A.wa,A.mB,A.mE,A.wg,A.nd,A.lE,A.lG,A.lw,A.mI,A.lQ,A.xU,A.lU,A.m7,A.k6,A.ls,A.lk,A.kz,A.l9,A.km,A.l5,A.o1,A.o0,A.rl,A.rv,A.pW,A.pc,A.pn,A.pf,A.pZ,A.pP,A.oM,A.rV,A.on,A.rN,A.rO,A.uM,A.wC,A.wI,A.wZ,A.yd,A.yc,A.mn,A.zo,A.zr,A.zq,A.w8,A.w4,A.vP])
q(A.cb,A.fD)
p(A.U,[A.d4,A.bb,A.dz,A.jo])
p(A.aj,[A.cM,A.cx,A.i1,A.iO,A.iw,A.je,A.f4,A.hz,A.bD,A.fw,A.iN,A.cu,A.hK])
q(A.eg,A.J)
q(A.bF,A.eg)
p(A.hH,[A.zf,A.mR,A.nT,A.nU,A.xt,A.xs,A.m_,A.vq,A.vv,A.vu,A.vs,A.vr,A.vy,A.vx,A.vw,A.n1,A.x3,A.x2,A.o5,A.o4,A.wM,A.wL,A.nN,A.nM,A.ym,A.xA,A.xz,A.hM,A.yf,A.yg,A.mG,A.mW,A.lA,A.ml,A.m9,A.mg,A.mh,A.mi,A.mj,A.me,A.mf,A.ma,A.mb,A.mc,A.md,A.mk,A.wb,A.k9,A.k5,A.k4,A.k3,A.lf,A.le,A.lg,A.ld,A.lh,A.lc,A.li,A.lb,A.la,A.kT,A.kS,A.kU,A.ki,A.kx,A.kw,A.kl,A.kq,A.kk,A.kt,A.kj,A.kI,A.kH,A.kJ,A.kG,A.kK,A.kF,A.kM,A.kE,A.kN,A.kD,A.l_,A.kY,A.l0,A.kX,A.l1,A.kW,A.l2,A.kV,A.nX,A.nV,A.nZ,A.nW,A.oh,A.ob,A.od,A.oe,A.rZ,A.rY,A.tl,A.ta,A.t8,A.tb,A.tj,A.te,A.tf,A.tg,A.th,A.rJ,A.rx,A.rn,A.ry,A.rz,A.rA,A.rt,A.r2,A.ph,A.pk,A.pg,A.pm,A.pp,A.pd,A.pe,A.r7,A.rf,A.re,A.rg,A.rd,A.rh,A.rc,A.qv,A.qw,A.qH,A.qS,A.qm,A.qU,A.ql,A.qV,A.qk,A.qW,A.qj,A.qX,A.qi,A.qY,A.qh,A.qZ,A.qg,A.qx,A.qe,A.qy,A.qd,A.qz,A.qc,A.qA,A.qb,A.qB,A.qa,A.qC,A.q9,A.qD,A.q8,A.qE,A.q7,A.qF,A.q6,A.qG,A.q5,A.qI,A.qt,A.qJ,A.qs,A.qK,A.qr,A.qL,A.qq,A.qM,A.qp,A.qN,A.qo,A.qO,A.qn,A.qP,A.qf,A.qQ,A.q4,A.qR,A.q3,A.qT,A.q2,A.pq,A.p4,A.pr,A.ps,A.p3,A.pD,A.p2,A.pO,A.p1,A.pQ,A.p0,A.pR,A.p_,A.pS,A.oZ,A.pT,A.oY,A.pU,A.oW,A.pV,A.oV,A.pt,A.pu,A.pv,A.pw,A.oU,A.px,A.py,A.oT,A.pz,A.oS,A.pB,A.oR,A.pE,A.oQ,A.pF,A.p8,A.oE,A.oD,A.oy,A.oC,A.p5,A.pI,A.oX,A.pJ,A.oL,A.oK,A.pL,A.t4,A.t3,A.t5,A.t2,A.t6,A.t1,A.oo,A.om,A.op,A.ol,A.oq,A.ok,A.or,A.os,A.rL,A.rM,A.rQ,A.rK,A.tS,A.tQ,A.tW,A.tX,A.tV,A.tY,A.tU,A.tR,A.tK,A.tL,A.tM,A.tN,A.tO,A.tP,A.vp,A.u9,A.u4,A.u5,A.u1,A.u6,A.u7,A.u0,A.uk,A.up,A.ug,A.uq,A.uf,A.ur,A.us,A.ue,A.ut,A.ud,A.uv,A.uc,A.ub,A.ul,A.um,A.un,A.uo,A.vo,A.vc,A.ve,A.va,A.vf,A.vg,A.vh,A.vj,A.vk,A.v6,A.v3,A.v0,A.uZ,A.v1,A.uY,A.v2,A.uX,A.v7,A.v_,A.uz,A.uy,A.uI,A.uJ,A.uO,A.uH,A.uP,A.uF,A.uB,A.uG,A.uA,A.uQ,A.uE,A.uR,A.uD,A.uS,A.uC,A.wA,A.wy,A.wB,A.wx,A.wv,A.wu,A.ww,A.wr,A.wR,A.wQ,A.wU,A.wP,A.wV,A.wW,A.wO,A.wX,A.wY,A.xG,A.xY,A.y8,A.y5,A.xn,A.xm,A.xo,A.xl,A.xj,A.xk,A.xf,A.xg,A.xb,A.xe,A.x4,A.x5,A.xQ,A.xR,A.xS,A.ya,A.yS,A.tE,A.tr,A.tp,A.tq,A.tt,A.tu,A.tv,A.ts,A.vB,A.vU,A.vV,A.vR,A.vX,A.w3,A.vO,A.vD,A.vE,A.vC,A.vN,A.vZ,A.vF,A.wk,A.wj,A.wh,A.yj,A.yi,A.nK])
p(A.M,[A.Q,A.da,A.b1,A.df,A.aC,A.fN])
p(A.Q,[A.dp,A.Y,A.cq,A.jp])
q(A.d9,A.bL)
q(A.eU,A.dq)
q(A.dV,A.cs)
q(A.dU,A.de)
p(A.aO,[A.er,A.cW,A.c6])
q(A.x,A.er)
p(A.cW,[A.at,A.es,A.et])
p(A.c6,[A.c7,A.eu,A.c8,A.cX,A.h1])
p(A.dT,[A.a7,A.ce])
p(A.cr,[A.eS,A.h4])
q(A.eT,A.eS)
q(A.ch,A.hX)
q(A.fh,A.cx)
p(A.iL,[A.iG,A.dQ])
p(A.bb,[A.f3,A.f2,A.fR])
q(A.cO,A.cP)
p(A.fd,[A.i8,A.aR])
p(A.aR,[A.fW,A.fY])
q(A.fX,A.fW)
q(A.fc,A.fX)
q(A.fZ,A.fY)
q(A.bl,A.fZ)
p(A.fc,[A.i9,A.ia])
p(A.bl,[A.ib,A.ic,A.id,A.ie,A.fe,A.ff,A.cl])
q(A.ew,A.je)
q(A.aD,A.ei)
p(A.aN,[A.dn,A.h7,A.fI,A.fU,A.fJ])
q(A.cT,A.ev)
q(A.ej,A.h7)
q(A.ek,A.fC)
p(A.cE,[A.dv,A.j7])
q(A.fV,A.cT)
q(A.fP,A.dz)
p(A.h4,[A.dA,A.bU])
q(A.hg,A.f8)
q(A.dt,A.hg)
p(A.cc,[A.cL,A.hB,A.i2])
p(A.cL,[A.hy,A.i5,A.iT])
p(A.hL,[A.xv,A.xu,A.lv,A.mx,A.mw,A.nf,A.ne])
p(A.xv,[A.kg,A.mz])
p(A.xu,[A.kf,A.my])
q(A.iZ,A.lB)
q(A.i3,A.f4)
q(A.we,A.wf)
p(A.bD,[A.e8,A.hW])
q(A.j2,A.hh)
q(A.it,A.d6)
q(A.hD,A.hC)
q(A.dR,A.dn)
q(A.is,A.eK)
p(A.ly,[A.iu,A.fs])
q(A.iH,A.fs)
q(A.eN,A.X)
q(A.hw,A.iW)
q(A.j_,A.hw)
q(A.eQ,A.j_)
p(A.bI,[A.j8,A.hQ,A.ja,A.ju,A.jc])
q(A.j9,A.j8)
q(A.hP,A.j9)
q(A.jb,A.ja)
q(A.bH,A.jb)
q(A.jv,A.ju)
q(A.iv,A.jv)
p(A.a6,[A.ec,A.h0,A.cJ,A.ee,A.dd,A.h2,A.cv])
q(A.ir,A.ec)
p(A.O,[A.f5,A.eL,A.fb])
q(A.e3,A.f5)
p(A.e3,[A.jt,A.iM])
q(A.j0,A.jE)
p(A.hb,[A.tm,A.x1])
q(A.iJ,A.jB)
q(A.jA,A.iJ)
p(A.tn,[A.fo,A.em,A.bh,A.bZ,A.aF,A.bE,A.cf,A.bv])
q(A.e5,A.fb)
p(A.e5,[A.hO,A.ji,A.h3])
q(A.i7,A.e0)
q(A.bo,A.i7)
p(A.eL,[A.iE,A.iF])
q(A.dX,A.n4)
p(A.dX,[A.io,A.iS,A.iU])
q(A.hT,A.iB)
p(A.eb,[A.en,A.iC])
q(A.ea,A.iD)
q(A.ct,A.iC)
q(A.iI,A.ea)
q(A.jd,A.fJ)
p(A.dP,[A.hV,A.hG,A.fx])
p(A.ak,[A.P,A.m,A.e2,A.eY,A.dS,A.k,A.dl,A.aB,A.bM,A.bK,A.d7,A.fp])
p(A.cv,[A.cS,A.bu,A.dW,A.e1])
p(A.b2,[A.h8,A.jg,A.jm,A.jq])
s(A.eg,A.c2)
s(A.hk,A.J)
s(A.fW,A.J)
s(A.fX,A.ap)
s(A.fY,A.J)
s(A.fZ,A.ap)
s(A.cT,A.fB)
s(A.hg,A.jC)
s(A.j_,A.hJ)
s(A.j8,A.ck)
s(A.j9,A.cg)
s(A.ja,A.ck)
s(A.jb,A.cg)
s(A.ju,A.ck)
s(A.jv,A.cg)
s(A.jE,A.o8)
s(A.jB,A.iK)
s(A.iW,A.ix)
r(A.e5,A.bx)
r(A.e3,A.bx)})()
var v={G:typeof self!="undefined"?self:globalThis,typeUniverse:{eC:new Map(),tR:{},eT:{},tPV:{},sEA:[]},mangledGlobalNames:{d:"int",K:"double",a5:"num",a:"String",u:"bool",an:"Null",y:"List",E:"Object",w:"Map",Z:"JSObject"},mangledNames:{},types:["~()","af<~>()","u(w<a,@>)","~(Z)","~(a)","a(w<a,@>)","a(y<a>)","u(a)","af<w<a,@>?>()","a(a)","an()","an(Z)","af<u>()","co?(a,d)","~(O)","a(E?)","d()","a(c0)","u(Z)","~(u)","k()","y<k>()","~(~())","~(@)","u(aH)","u(E?)","a(d)","aZ(d,d)","~(w<a,@>)","u(+(a,a))","af<~>(a)","+(a,a,a)(a)","u(bv)","d(E?)","@(@)","a5(a5,w<a,@>)","u(k)","a?(a)","~(E,bd)","~(E?,E?)","@()","cQ(d)","a(R<a,a>)","d(d,w<a,@>)","d(a)","E?(w<a,@>)","y<k>(d,d)","0^(0^,0^)<a5>","bk()","af<~>(a,y<d>)","K(K)","u(K)","u(aM)","a?(a?)","a?(d)","~(cO)","an(E)","an(@)","u(bG)","a6()","d(@,@)","u(E?,E?)","0&()","d?(a)","d(+(d,d,+(a,a,~())),+(d,d,+(a,a,~())))","cK(d,O?)","u(+(a,a,~()))","an(E,bd)","d(+(d,a),+(d,a))","k(a,a,a5,a5)","~(@,@)","~(a,~(Z))","@(@,a)","af<~>(d)","~(E?)","a(a?)","a?()","+(w<a,@>,+(d,d,d,d))?(d,d)","u(+(w<a,@>,+(d,d,d,d)))","K?(d)","dm?(d,d)","af<~>({at:d?})","d(bp)","u(+(a,a,a,w<a,@>))","u(bE)","0&(a,d?)","K(E?)","u(a,@)","~(w<a,@>?)","y<w<a,@>>(E?)","y<a>(E?)","E?(E?)","u(a,a)","an(@,bd)","an(a,a[E?])","w<a,@>?(a)","af<~>(w<a,@>)","E(bp)","E?(w<a,@>,a)","w<a,@>([w<a,@>])","~(a?[w<a,@>?])","~(a,u?{add:u})","y<k>(w<a,@>)","@(a)","E(aH)","w<a,@>(w<a,@>)","bG()","~(K)","a()","d(aH,aH)","aZ()","a5(a5,a5)","~(a,d)","k(a,a[a])","k?(a)","ak(ak)","~(+file,how,key,values(a,a,y<a>,u))","~(a,y<d>)","y<bp>(R<E,y<aH>>)","d(w<a,@>,u(w<a,@>))","a6(ak)","d(R<a,d>,R<a,d>)","a(R<a,d>)","d(a,a)","ct()","af<~>(~)","~(E)","a(a(a))","a(+(K,K))","a(w<a,a>)","~(fv)","co?(d,y<+(a,a)>)","~(y<d>)","a(a?,a)","a(aV)","w<a,@>(E)","d(d,d)","@(w<a,@>)","~(mJ<y<d>>)","e4()","~(a?)","~(d,@)","~(a,a)","af<~>(+(a,a?)?)","u(e6[d])","an(~)","a6(k)","~(a5,a5,y<k>)","o<k>(o<ak>)","u(dh)","an(Z?)","R<a,a>(a,a)","K(d)","K(K,K)","~(Z,d)","a6(d,d)","O?(O?)","a?(dm)","~(aM)","~(E[bd?])","an(~())","~(a,k,a)","~(o<ak>,a)","d(O,O)","y<w<a,@>>(w<a,@>)","w<a,@>(a,a,w<a,@>[w<a,@>?])"],interceptorsByTag:null,leafTags:null,arrayRti:Symbol("$ti"),rttc:{"2;":(a,b)=>c=>c instanceof A.x&&a.b(c.a)&&b.b(c.b),"3;":(a,b,c)=>d=>d instanceof A.at&&a.b(d.a)&&b.b(d.b)&&c.b(d.c),"3;cursor,n,text":(a,b,c)=>d=>d instanceof A.es&&a.b(d.a)&&b.b(d.b)&&c.b(d.c),"3;text,values,why":(a,b,c)=>d=>d instanceof A.et&&a.b(d.a)&&b.b(d.b)&&c.b(d.c),"4;":a=>b=>b instanceof A.c7&&A.jQ(a,b.a),"4;cursor,item,name,text":a=>b=>b instanceof A.eu&&A.jQ(a,b.a),"4;file,how,key,values":a=>b=>b instanceof A.c8&&A.jQ(a,b.a),"4;header,name,range,sheet":a=>b=>b instanceof A.cX&&A.jQ(a,b.a),"4;item,name,text,why":a=>b=>b instanceof A.h1&&A.jQ(a,b.a)}}
A.FP(v.typeUniverse,JSON.parse('{"cj":"cN","im":"cN","ds":"cN","Ie":"cP","i_":{"u":[],"ac":[]},"f0":{"an":[],"ac":[]},"f1":{"Z":[]},"cN":{"Z":[]},"N":{"y":["1"],"M":["1"],"Z":[],"o":["1"],"aQ":["1"]},"hZ":{"fn":[]},"mu":{"N":["1"],"y":["1"],"M":["1"],"Z":[],"o":["1"],"aQ":["1"]},"bg":{"a1":["1"]},"dY":{"K":[],"a5":[],"aq":["a5"]},"f_":{"K":[],"d":[],"a5":[],"aq":["a5"],"ac":[]},"i0":{"K":[],"a5":[],"aq":["a5"],"ac":[]},"ci":{"a":[],"aq":["a"],"e6":[],"aQ":["@"],"ac":[]},"cU":{"o":["2"]},"eO":{"a1":["2"]},"d3":{"cU":["1","2"],"o":["2"],"o.E":"2"},"fH":{"d3":["1","2"],"cU":["1","2"],"M":["2"],"o":["2"],"o.E":"2"},"fD":{"J":["2"],"y":["2"],"cU":["1","2"],"M":["2"],"o":["2"]},"cb":{"fD":["1","2"],"J":["2"],"y":["2"],"cU":["1","2"],"M":["2"],"o":["2"],"J.E":"2","o.E":"2"},"d4":{"U":["3","4"],"w":["3","4"],"U.K":"3","U.V":"4"},"cM":{"aj":[]},"bF":{"J":["d"],"c2":["d"],"y":["d"],"M":["d"],"o":["d"],"J.E":"d","c2.E":"d"},"M":{"o":["1"]},"Q":{"M":["1"],"o":["1"]},"dp":{"Q":["1"],"M":["1"],"o":["1"],"o.E":"1","Q.E":"1"},"T":{"a1":["1"]},"bL":{"o":["2"],"o.E":"2"},"d9":{"bL":["1","2"],"M":["2"],"o":["2"],"o.E":"2"},"fa":{"a1":["2"]},"Y":{"Q":["2"],"M":["2"],"o":["2"],"o.E":"2","Q.E":"2"},"t":{"o":["1"],"o.E":"1"},"cz":{"a1":["1"]},"db":{"o":["2"],"o.E":"2"},"eX":{"a1":["2"]},"dq":{"o":["1"],"o.E":"1"},"eU":{"dq":["1"],"M":["1"],"o":["1"],"o.E":"1"},"dr":{"a1":["1"]},"cs":{"o":["1"],"o.E":"1"},"dV":{"cs":["1"],"M":["1"],"o":["1"],"o.E":"1"},"fq":{"a1":["1"]},"da":{"M":["1"],"o":["1"],"o.E":"1"},"eV":{"a1":["1"]},"fy":{"o":["1"],"o.E":"1"},"fz":{"a1":["1"]},"di":{"o":["1"],"o.E":"1"},"fg":{"a1":["1"]},"de":{"o":["+(d,1)"],"o.E":"+(d,1)"},"dU":{"de":["1"],"M":["+(d,1)"],"o":["+(d,1)"],"o.E":"+(d,1)"},"aa":{"a1":["+(d,1)"]},"eg":{"J":["1"],"c2":["1"],"y":["1"],"M":["1"],"o":["1"]},"cq":{"Q":["1"],"M":["1"],"o":["1"],"o.E":"1","Q.E":"1"},"x":{"er":[],"aO":[]},"at":{"cW":[],"aO":[]},"es":{"cW":[],"aO":[]},"et":{"cW":[],"aO":[]},"c7":{"c6":[],"aO":[]},"eu":{"c6":[],"aO":[]},"c8":{"c6":[],"aO":[]},"cX":{"c6":[],"aO":[]},"h1":{"c6":[],"aO":[]},"dT":{"w":["1","2"]},"a7":{"dT":["1","2"],"w":["1","2"]},"fQ":{"o":["1"],"o.E":"1"},"dB":{"a1":["1"]},"ce":{"dT":["1","2"],"w":["1","2"]},"eS":{"cr":["1"],"e9":["1"],"M":["1"],"o":["1"]},"eT":{"eS":["1"],"cr":["1"],"e9":["1"],"M":["1"],"o":["1"]},"hX":{"b_":[],"cd":[]},"ch":{"b_":[],"cd":[]},"fh":{"cx":[],"aj":[]},"i1":{"aj":[]},"iO":{"aj":[]},"ii":{"aK":[]},"h5":{"bd":[]},"b_":{"cd":[]},"hH":{"b_":[],"cd":[]},"hI":{"b_":[],"cd":[]},"iL":{"b_":[],"cd":[]},"iG":{"b_":[],"cd":[]},"dQ":{"b_":[],"cd":[]},"iw":{"aj":[]},"bb":{"U":["1","2"],"i6":["1","2"],"w":["1","2"],"U.K":"1","U.V":"2"},"b1":{"M":["1"],"o":["1"],"o.E":"1"},"f7":{"a1":["1"]},"df":{"M":["1"],"o":["1"],"o.E":"1"},"bJ":{"a1":["1"]},"aC":{"M":["R<1,2>"],"o":["R<1,2>"],"o.E":"R<1,2>"},"f6":{"a1":["R<1,2>"]},"f3":{"bb":["1","2"],"U":["1","2"],"i6":["1","2"],"w":["1","2"],"U.K":"1","U.V":"2"},"f2":{"bb":["1","2"],"U":["1","2"],"i6":["1","2"],"w":["1","2"],"U.K":"1","U.V":"2"},"er":{"aO":[]},"cW":{"aO":[]},"c6":{"aO":[]},"bY":{"Eh":[],"e6":[]},"eq":{"fk":[],"c0":[]},"iV":{"o":["fk"],"o.E":"fk"},"eh":{"a1":["fk"]},"ed":{"c0":[]},"jx":{"o":["c0"],"o.E":"c0"},"jy":{"a1":["c0"]},"cO":{"cP":[],"Z":[],"eM":[],"ac":[]},"cl":{"bl":[],"ef":[],"J":["d"],"aR":["d"],"y":["d"],"bi":["d"],"M":["d"],"Z":[],"as":[],"aQ":["d"],"o":["d"],"ap":["d"],"ac":[],"J.E":"d","ap.E":"d"},"cP":{"Z":[],"eM":[],"ac":[]},"fd":{"Z":[],"as":[]},"jD":{"eM":[]},"i8":{"lC":[],"Z":[],"as":[],"ac":[]},"aR":{"bi":["1"],"Z":[],"as":[],"aQ":["1"]},"fc":{"J":["K"],"aR":["K"],"y":["K"],"bi":["K"],"M":["K"],"Z":[],"as":[],"aQ":["K"],"o":["K"],"ap":["K"]},"bl":{"J":["d"],"aR":["d"],"y":["d"],"bi":["d"],"M":["d"],"Z":[],"as":[],"aQ":["d"],"o":["d"],"ap":["d"]},"i9":{"lY":[],"J":["K"],"aR":["K"],"y":["K"],"bi":["K"],"M":["K"],"Z":[],"as":[],"aQ":["K"],"o":["K"],"ap":["K"],"ac":[],"J.E":"K","ap.E":"K"},"ia":{"lZ":[],"J":["K"],"aR":["K"],"y":["K"],"bi":["K"],"M":["K"],"Z":[],"as":[],"aQ":["K"],"o":["K"],"ap":["K"],"ac":[],"J.E":"K","ap.E":"K"},"ib":{"bl":[],"mp":[],"J":["d"],"aR":["d"],"y":["d"],"bi":["d"],"M":["d"],"Z":[],"as":[],"aQ":["d"],"o":["d"],"ap":["d"],"ac":[],"J.E":"d","ap.E":"d"},"ic":{"bl":[],"mq":[],"J":["d"],"aR":["d"],"y":["d"],"bi":["d"],"M":["d"],"Z":[],"as":[],"aQ":["d"],"o":["d"],"ap":["d"],"ac":[],"J.E":"d","ap.E":"d"},"id":{"bl":[],"mr":[],"J":["d"],"aR":["d"],"y":["d"],"bi":["d"],"M":["d"],"Z":[],"as":[],"aQ":["d"],"o":["d"],"ap":["d"],"ac":[],"J.E":"d","ap.E":"d"},"ie":{"bl":[],"n8":[],"J":["d"],"aR":["d"],"y":["d"],"bi":["d"],"M":["d"],"Z":[],"as":[],"aQ":["d"],"o":["d"],"ap":["d"],"ac":[],"J.E":"d","ap.E":"d"},"fe":{"bl":[],"n9":[],"J":["d"],"aR":["d"],"y":["d"],"bi":["d"],"M":["d"],"Z":[],"as":[],"aQ":["d"],"o":["d"],"ap":["d"],"ac":[],"J.E":"d","ap.E":"d"},"ff":{"bl":[],"na":[],"J":["d"],"aR":["d"],"y":["d"],"bi":["d"],"M":["d"],"Z":[],"as":[],"aQ":["d"],"o":["d"],"ap":["d"],"ac":[],"J.E":"d","ap.E":"d"},"ha":{"Bq":[]},"je":{"aj":[]},"ew":{"cx":[],"aj":[]},"h9":{"fv":[]},"fA":{"eR":["1"]},"dE":{"a1":["1"]},"c9":{"o":["1"],"o.E":"1"},"aY":{"aj":[]},"ei":{"eR":["1"]},"aD":{"ei":["1"],"eR":["1"]},"W":{"af":["1"]},"dn":{"aN":["1"]},"ev":{"A5":["1"],"cV":["1"]},"cT":{"fB":["1"],"ev":["1"],"A5":["1"],"cV":["1"]},"ej":{"h7":["1"],"aN":["1"],"aN.T":"1"},"ek":{"fC":["1"],"cR":["1"],"cV":["1"]},"fC":{"cR":["1"],"cV":["1"]},"h7":{"aN":["1"]},"dv":{"cE":["1"]},"j7":{"cE":["@"]},"j6":{"cE":["@"]},"el":{"cR":["1"]},"fI":{"aN":["1"],"aN.T":"1"},"fU":{"aN":["1"],"aN.T":"1"},"fV":{"cT":["1"],"fB":["1"],"ev":["1"],"mJ":["1"],"A5":["1"],"cV":["1"]},"dz":{"U":["1","2"],"w":["1","2"],"U.K":"1","U.V":"2"},"fP":{"dz":["1","2"],"U":["1","2"],"w":["1","2"],"U.K":"1","U.V":"2"},"fN":{"M":["1"],"o":["1"],"o.E":"1"},"fO":{"a1":["1"]},"fR":{"bb":["1","2"],"U":["1","2"],"i6":["1","2"],"w":["1","2"],"U.K":"1","U.V":"2"},"dA":{"cr":["1"],"e9":["1"],"M":["1"],"o":["1"]},"cF":{"a1":["1"]},"bU":{"cr":["1"],"B5":["1"],"e9":["1"],"M":["1"],"o":["1"]},"dC":{"a1":["1"]},"J":{"y":["1"],"M":["1"],"o":["1"]},"U":{"w":["1","2"]},"f8":{"w":["1","2"]},"dt":{"hg":["1","2"],"f8":["1","2"],"jC":["1","2"],"w":["1","2"]},"cr":{"e9":["1"],"M":["1"],"o":["1"]},"h4":{"cr":["1"],"e9":["1"],"M":["1"],"o":["1"]},"cL":{"cc":["a","y<d>"]},"jo":{"U":["a","@"],"w":["a","@"],"U.K":"a","U.V":"@"},"jp":{"Q":["a"],"M":["a"],"o":["a"],"o.E":"a","Q.E":"a"},"hy":{"cL":[],"cc":["a","y<d>"]},"hB":{"cc":["y<d>","a"]},"f4":{"aj":[]},"i3":{"aj":[]},"i2":{"cc":["E?","a"]},"i5":{"cL":[],"cc":["a","y<d>"]},"iT":{"cL":[],"cc":["a","y<d>"]},"aV":{"aq":["aV"]},"K":{"a5":[],"aq":["a5"]},"bX":{"aq":["bX"]},"d":{"a5":[],"aq":["a5"]},"y":{"M":["1"],"o":["1"]},"a5":{"aq":["a5"]},"fk":{"c0":[]},"a":{"aq":["a"],"e6":[]},"hz":{"aj":[]},"cx":{"aj":[]},"bD":{"aj":[]},"e8":{"aj":[]},"hW":{"aj":[]},"fw":{"aj":[]},"iN":{"aj":[]},"cu":{"aj":[]},"hK":{"aj":[]},"ij":{"aj":[]},"fr":{"aj":[]},"jf":{"aK":[]},"b9":{"aK":[]},"jz":{"bd":[]},"au":{"Ep":[]},"hh":{"iP":[]},"by":{"iP":[]},"j2":{"iP":[]},"ih":{"aK":[]},"X":{"w":["2","3"]},"it":{"aK":[]},"hC":{"AQ":[]},"hD":{"AQ":[]},"dR":{"dn":["y<d>"],"aN":["y<d>"],"aN.T":"y<d>","dn.T":"y<d>"},"d6":{"aK":[]},"is":{"eK":[]},"iH":{"fs":[]},"eN":{"X":["a","a","1"],"w":["a","1"],"X.K":"a","X.V":"1","X.C":"a"},"eQ":{"hw":[]},"bI":{"fl":[]},"hP":{"ck":[],"cg":[],"bI":[],"Bi":[],"fl":[]},"hQ":{"bI":[],"Bk":[],"fl":[]},"bH":{"ck":[],"cg":[],"bI":[],"Bj":[],"fl":[]},"iv":{"ck":[],"cg":[],"bI":[],"fl":[]},"ir":{"ec":[],"a6":[]},"h0":{"a6":[]},"jt":{"bx":[],"O":[],"b8":[]},"jc":{"bI":[],"fl":[]},"jA":{"iJ":[]},"G1":{"cJ":[],"a6":[]},"O":{"b8":[]},"DV":{"O":[],"b8":[]},"If":{"O":[],"b8":[]},"cv":{"a6":[]},"eL":{"O":[],"b8":[]},"cJ":{"a6":[]},"hO":{"bx":[],"O":[],"b8":[]},"ee":{"a6":[]},"iM":{"bx":[],"O":[],"b8":[]},"dd":{"a6":[]},"ji":{"bx":[],"O":[],"b8":[]},"h2":{"a6":[]},"h3":{"bx":[],"O":[],"b8":[]},"i7":{"e0":[]},"bo":{"e0":[]},"f5":{"O":[],"b8":[]},"fb":{"O":[],"b8":[]},"e5":{"bx":[],"O":[],"b8":[]},"e3":{"bx":[],"O":[],"b8":[]},"iE":{"O":[],"b8":[]},"ec":{"a6":[]},"iF":{"O":[],"b8":[]},"il":{"aK":[]},"io":{"dX":[]},"iS":{"dX":[]},"iU":{"dX":[]},"hT":{"bO":[],"aq":["bO"]},"en":{"ct":[],"c1":[],"aq":["c1"]},"bO":{"aq":["bO"]},"iB":{"bO":[],"aq":["bO"]},"c1":{"aq":["c1"]},"iC":{"c1":[],"aq":["c1"]},"iD":{"aK":[]},"ea":{"b9":[],"aK":[]},"eb":{"c1":[],"aq":["c1"]},"ct":{"c1":[],"aq":["c1"]},"iI":{"b9":[],"aK":[]},"fJ":{"aN":["1"]},"jd":{"fJ":["1"],"aN":["1"],"aN.T":"1"},"fK":{"cR":["1"]},"dc":{"aK":[]},"hV":{"dP":[]},"hG":{"dP":[]},"k":{"ak":[]},"P":{"ak":[]},"m":{"ak":[]},"e2":{"ak":[]},"eY":{"ak":[]},"dS":{"ak":[]},"dl":{"ak":[]},"aB":{"ak":[]},"bM":{"ak":[]},"bK":{"ak":[]},"d7":{"ak":[]},"fp":{"ak":[]},"dj":{"zL":[]},"hu":{"zL":[]},"cS":{"cv":[],"a6":[]},"bu":{"cv":[],"a6":[]},"dW":{"cv":[],"a6":[]},"e1":{"cv":[],"a6":[]},"h8":{"b2":["cS"],"b2.T":"cS"},"jg":{"b2":["bu"],"b2.T":"bu"},"jm":{"b2":["dW"],"b2.T":"dW"},"jq":{"b2":["e1"],"b2.T":"e1"},"fx":{"dP":[]},"lC":{"as":[]},"mr":{"y":["d"],"M":["d"],"as":[],"o":["d"]},"ef":{"y":["d"],"M":["d"],"as":[],"o":["d"]},"na":{"y":["d"],"M":["d"],"as":[],"o":["d"]},"mp":{"y":["d"],"M":["d"],"as":[],"o":["d"]},"n8":{"y":["d"],"M":["d"],"as":[],"o":["d"]},"mq":{"y":["d"],"M":["d"],"as":[],"o":["d"]},"n9":{"y":["d"],"M":["d"],"as":[],"o":["d"]},"lY":{"y":["K"],"M":["K"],"as":[],"o":["K"]},"lZ":{"y":["K"],"M":["K"],"as":[],"o":["K"]}}'))
A.FO(v.typeUniverse,JSON.parse('{"eg":1,"hk":2,"aR":1,"cE":1,"h4":1,"hL":2,"iK":1}'))
var u={v:"\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\u03f6\x00\u0404\u03f4 \u03f4\u03f6\u01f6\u01f6\u03f6\u03fc\u01f4\u03ff\u03ff\u0584\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u05d4\u01f4\x00\u01f4\x00\u0504\u05c4\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u0400\x00\u0400\u0200\u03f7\u0200\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u03ff\u0200\u0200\u0200\u03f7\x00",s:" must not be greater than the number of characters in the file, ",l:"Cannot extract a file path from a URI with a fragment component",y:"Cannot extract a file path from a URI with a query component",j:"Cannot extract a non-Windows file path from a file URI with an authority",c:"Error handler must accept one Object or one Object and a StackTrace as arguments, and return a value of the returned future's type",x:"Text nodes cannot have children removed from them.",m:"Was die Formel erg\xe4be: Die Spalte zeigt es schon, \xfcbernommen ist es noch nicht. Ein Klick auf einen Spaltenkopf schreibt die Spalte in die Formel."}
var t=(function rtii(){var s=A.av
return{bm:s("@<~>"),p:s("k"),u:s("aY"),lo:s("eM"),fW:s("lC"),kj:s("eN<a>"),c0:s("bE"),e:s("bF"),r:s("bG"),ja:s("aq<@>"),d6:s("eR<w<a,@>>"),kn:s("eR<E?>"),aI:s("a6"),w:s("a7<a,a>"),cs:s("aV"),J:s("cJ"),jS:s("bX"),U:s("M<@>"),R:s("O"),fz:s("aj"),lL:s("hS"),mA:s("aK"),d9:s("bu"),pk:s("lY"),kI:s("lZ"),lW:s("b9"),gF:s("dd"),c:s("cd"),dl:s("af<~>()"),fh:s("cg"),a3:s("DV"),id:s("ch<K>"),m6:s("mp"),jK:s("mq"),jx:s("mr"),d7:s("o<ak>"),bq:s("o<a>"),e7:s("o<@>"),fm:s("o<d>"),h:s("N<k>"),bZ:s("N<aZ>"),iT:s("N<bG>"),i:s("N<a6>"),il:s("N<O>"),W:s("N<Z>"),G:s("N<bk>"),E:s("N<y<a>>"),ic:s("N<w<a,E>>"),gm:s("N<w<a,a>>"),t:s("N<w<a,@>>"),ke:s("N<w<a,E?>>"),kU:s("N<dh>"),aA:s("N<cl>"),hf:s("N<E>"),T:s("N<ak>"),bh:s("N<+(w<a,@>,+(d,d,d,d))>"),I:s("N<+(a,a)>"),fU:s("N<+(K,K)>"),n8:s("N<+(d,+(a,a,~()))>"),fR:s("N<+(d,a)>"),cY:s("N<+(a,a,a)>"),b2:s("N<+(a,a,~())>"),mD:s("N<+(a,K,a)>"),jb:s("N<+(d,d,+(a,a,~()))>"),fB:s("N<+(a,a,a,w<a,@>)>"),bW:s("N<al>"),kN:s("N<aM>"),s:s("N<a>"),n7:s("N<fv>"),g7:s("N<aH>"),dg:s("N<bp>"),gk:s("N<K>"),dG:s("N<@>"),_:s("N<d>"),kC:s("N<Z?>"),dM:s("N<E?>"),o:s("N<a?>"),g2:s("N<a5>"),f7:s("N<~()>"),iy:s("aQ<@>"),A:s("f0"),m:s("Z"),V:s("cj"),dX:s("bi<@>"),er:s("e0"),nB:s("bv"),de:s("y<k>"),kT:s("y<a6>"),jB:s("y<O>"),bO:s("y<y<a>>"),D:s("y<w<a,@>>"),lX:s("y<+(a,a)>"),bG:s("y<+(a,a,~())>"),a:s("y<a>"),j:s("y<@>"),L:s("y<d>"),eU:s("y<aH?>"),q:s("R<a,a>"),jA:s("R<a,d>"),lO:s("R<E,y<aH>>"),je:s("w<a,a>"),P:s("w<a,@>"),f:s("w<@,@>"),lb:s("w<a,E?>"),gQ:s("Y<a,a>"),iZ:s("Y<a,@>"),aN:s("Y<K,K>"),br:s("e4"),jT:s("dh"),mV:s("ck"),o1:s("mJ<y<d>>"),eb:s("cO"),aj:s("bl"),hD:s("cl"),lJ:s("di<Z>"),kS:s("di<a>"),b:s("an"),K:s("E"),j9:s("ak"),m4:s("e6"),lZ:s("Ig"),aK:s("+()"),gv:s("+(y<w<a,@>>,y<d>)"),jh:s("+(w<a,@>,+(d,d,d,d))"),O:s("+(a,a)"),aL:s("+(K,K)"),hP:s("+(d,+(a,a,~()))"),bP:s("+(d,a)"),gn:s("+(d,d)"),fe:s("+(E?,E?)"),c4:s("+(a,a,~())"),bS:s("+(d,d,+(a,a,~()))"),e0:s("+(E?,E?,E?)"),gE:s("+(a5,a5,y<k>)"),aY:s("+(a,a,a,w<a,@>)"),eu:s("+file,how,key,values(a,a,y<a>,u)"),lu:s("fk"),bY:s("Bi"),mj:s("Bj"),fX:s("bx"),e8:s("Bk"),cD:s("iu"),ge:s("aM"),hq:s("bO"),hs:s("c1"),ol:s("ct"),l:s("bd"),mi:s("cv"),ft:s("ec"),hL:s("fs"),N:s("a"),po:s("a(c0)"),gL:s("a(a)"),oI:s("ee"),hU:s("fv"),aJ:s("ac"),ha:s("Bq"),do:s("cx"),jv:s("as"),hM:s("n8"),mC:s("n9"),nn:s("na"),ev:s("ef"),cx:s("ds"),ph:s("dt<a,a>"),jJ:s("iP"),mf:s("bo<Z>"),o0:s("bo<dk>"),mN:s("bo<a>"),gI:s("bo<d>"),mX:s("t<k>"),o8:s("t<bE>"),fM:s("t<bv>"),g3:s("t<+(a,a)>"),gV:s("t<+(a,a,a,w<a,@>)>"),B:s("t<a>"),lS:s("fy<a>"),du:s("aD<w<a,@>>"),iq:s("aD<ef>"),mE:s("aD<E?>"),ep:s("aD<+(a,y<d>)?>"),jk:s("aD<a?>"),ou:s("aD<~>"),oU:s("cT<y<d>>"),gX:s("jd<Z>"),dL:s("W<w<a,@>>"),jz:s("W<ef>"),j_:s("W<@>"),hy:s("W<d>"),ny:s("W<E?>"),ln:s("W<+(a,y<d>)?>"),aq:s("W<a?>"),cU:s("W<~>"),C:s("aH"),mp:s("fP<E?,E?>"),nR:s("bp"),e6:s("fU<y<d>>"),pj:s("h0"),cf:s("h2"),d1:s("h6<E?>"),h9:s("c9<k>"),kP:s("c9<Z>"),y:s("u"),cj:s("u(k)"),l4:s("u(bE)"),bD:s("u(Z)"),ms:s("u(bv)"),kd:s("u(w<a,@>)"),iW:s("u(E)"),kz:s("u(+(a,a))"),k7:s("u(+(a,a,a,w<a,@>))"),k:s("u(a)"),aP:s("u(aH)"),d:s("K"),f3:s("K(K)"),z:s("@"),mY:s("@()"),mq:s("@(E)"),ng:s("@(E,bd)"),f5:s("@(a)"),S:s("d"),n2:s("bI?"),c_:s("O?"),gK:s("af<an>?"),mU:s("Z?"),g:s("y<@>?"),lG:s("w<a,a>?"),Q:s("w<a,@>?"),Y:s("w<@,@>?"),bN:s("w<a,w<a,@>>?"),oq:s("w<a,~(Z)>?"),eo:s("cl?"),X:s("E?"),a9:s("+(a,a?)?"),cR:s("+(a,w<a,@>,aV)?"),ak:s("+text,values,why(a,w<d,@>?,a?)?"),bz:s("+file,how,key,values(a,a,y<a>,u)?"),an:s("e9<O>?"),fw:s("bd?"),x:s("a?"),bo:s("a(w<a,@>)?"),jt:s("a(c0)?"),nh:s("ef?"),lT:s("cE<@>?"),F:s("bT<@,@>?"),dd:s("aH?"),nF:s("jr?"),o9:s("u?"),jX:s("K?"),aV:s("d?"),ae:s("a5?"),Z:s("~()?"),aT:s("~(w<a,@>)?"),ov:s("~(a)?"),n:s("a5"),H:s("~"),M:s("~()"),p9:s("~(O)"),v:s("~(Z)"),nw:s("~(y<d>)"),i6:s("~(E)"),b9:s("~(E,bd)"),lc:s("~(a,@)"),my:s("~(fv)"),lD:s("~(d,@)")}})();(function constants(){var s=hunkHelpers.makeConstList
B.b8=J.hY.prototype
B.b=J.N.prototype
B.e=J.f_.prototype
B.f=J.dY.prototype
B.a=J.ci.prototype
B.b9=J.cj.prototype
B.ba=J.f1.prototype
B.ad=A.fe.prototype
B.L=A.cl.prototype
B.aH=J.im.prototype
B.af=J.ds.prototype
B.d=s([],t.h)
B.c=new A.aF(0,"plain")
B.E=new A.k(null,null,null,B.d,null,"",null,null,!1,!1,null,null,B.c)
B.aR=new A.kf(!1,127)
B.aS=new A.kg(127)
B.b3=new A.fI(A.av("fI<y<d>>"))
B.aT=new A.dR(B.b3)
B.ah=new A.ch(A.CD(),t.id)
B.aU=new A.ch(A.CD(),A.av("ch<d>"))
B.ag=new A.ch(A.HT(),t.id)
B.eq=new A.lv()
B.aV=new A.hB()
B.ai=new A.eV(A.av("eV<0&>"))
B.I=new A.eY()
B.aj=function getTagFallback(o) {
  var s = Object.prototype.toString.call(o);
  return s.substring(8, s.length - 1);
}
B.aW=function() {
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
B.b0=function(getTagFallback) {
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
B.aX=function(hooks) {
  if (typeof dartExperimentalFixupGetTag != "function") return hooks;
  hooks.getTag = dartExperimentalFixupGetTag(hooks.getTag);
}
B.b_=function(hooks) {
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
B.aZ=function(hooks) {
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
B.aY=function(hooks) {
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
B.ak=function(hooks) { return hooks; }

B.n=new A.i2()
B.v=new A.i5()
B.b1=new A.ij()
B.m=new A.mX()
B.t=new A.iT()
B.b2=new A.nf()
B.o=new A.nL()
B.eu=new A.tm("em",2)
B.er=new A.nQ()
B.a4=new A.j6()
B.S=new A.jz()
B.et=new A.j0("yellow")
B.ev=new A.x1("rem",1)
B.es=new A.j0("red")
B.b4=new A.jA()
B.x=new A.cf(0,"plain")
B.a5=new A.aZ("",!1,B.x,null,null,null,null,null)
B.a6=new A.bE(0,"bar")
B.al=new A.bE(1,"line")
B.W=new A.bE(2,"spread")
B.b5=new A.bX(0)
B.b6=new A.bX(25e4)
B.b7=new A.bX(3e6)
B.am=new A.bh(0,"up")
B.an=new A.bh(1,"down")
B.ao=new A.bh(2,"left")
B.ap=new A.bh(3,"right")
B.aq=new A.bh(4,"pageUp")
B.ar=new A.bh(5,"pageDown")
B.as=new A.bh(6,"home")
B.at=new A.bh(7,"end")
B.X=new A.bh(8,"tab")
B.a7=new A.bh(9,"enter")
B.a8=new A.cf(1,"calc")
B.a9=new A.cf(2,"kept")
B.aa=new A.cf(3,"own")
B.au=new A.cf(4,"stale")
B.av=new A.cf(5,"preview")
B.bb=new A.mw(null)
B.bc=new A.mx(null)
B.bd=new A.my(!1,255)
B.be=new A.mz(255)
B.j=new A.bZ(0,"bar")
B.Y=new A.bZ(1,"formula")
B.w=new A.bZ(2,"page")
B.T=new A.bZ(3,"lines")
B.y=new A.bZ(4,"line")
B.aw=new A.bZ(5,"tabs")
B.ab=new A.bZ(6,"well")
B.i=new A.bv(0,"data")
B.z=new A.bv(1,"model")
B.C=new A.bv(2,"book")
B.D=new A.bv(3,"program")
B.p=new A.aF(3,"heading")
B.dV=new A.m("Spalte",B.p,null,null)
B.k=new A.aF(6,"hint")
B.dv=new A.m("Eine Spalte anklicken: hier steht, was sie enth\xe4lt. Ein Klick auf einen Wert zeigt nur seine Zeilen.",B.k,null,null)
B.bf=s([B.dV,B.dv],t.T)
B.ax=s([B.i,B.z,B.C,B.D],A.av("N<bv>"))
B.dH=new A.m("Keine Tabelle dieses Namens.",B.c,null,null)
B.bq=s([B.dH],t.T)
B.cc=new A.P(B.w,B.bq,null)
B.bg=s([B.cc],t.T)
B.bh=s(["Float64","Int64","Date","Datetime","Time","Duration"],t.s)
B.bj=s(["Tabelle","Art","Zeilen","Spalten","Woher",""],t.s)
B.ay=s(["Date","Datetime"],t.s)
B.P=s(["Int64","Float64"],t.s)
B.bl=s(["List","Array"],t.s)
B.bm=s(["List","Array","Struct"],t.s)
B.cG=new A.x("Dieser Monat","dieser Monat")
B.cu=new A.x("Letzter Monat","letzter Monat")
B.cq=new A.x("Dieses Jahr","dieses Jahr")
B.bo=s([B.cG,B.cu,B.cq],t.I)
B.bp=s(["Time","Duration"],t.s)
B.en=new A.m("Kein Blatt dieses Namens.",B.c,null,null)
B.bk=s([B.en],t.T)
B.c8=new A.P(B.w,B.bk,null)
B.br=s([B.c8],t.T)
B.cm=new A.x("String","Text")
B.ch=new A.x("Float64","Zahl")
B.cp=new A.x("Int64","Zahl (ganz)")
B.cv=new A.x("Boolean","Wahr/Falsch")
B.cf=new A.x("Date","Datum")
B.cH=new A.x("Datetime","Datum und Zeit")
B.cn=new A.x("Time","Uhrzeit")
B.cg=new A.x("Duration","Dauer")
B.cj=new A.x("Decimal(18, 2)","Dezimalzahl, 2 Stellen")
B.ce=new A.x("Categorical","Kategorie, Werte nach Bedarf")
B.bs=s([B.cm,B.ch,B.cp,B.cv,B.cf,B.cH,B.cn,B.cg,B.cj,B.ce],t.I)
B.ac=s([],t.t)
B.J=s([],t.T)
B.az=s([],t.bW)
B.bt=s([],t.kN)
B.K=s([],t.s)
B.l=s([],t.dG)
B.F=s([],t.dM)
B.bv=s([],t.b2)
B.bu=s([],t.mD)
B.cl=new A.x("Standard",null)
B.cF=new A.x("Zahl: 1.234","#,##0")
B.cD=new A.x("Zahl: 1.234,50","#,##0.00")
B.cB=new A.x("Euro: 1.234,50 \u20ac",'#,##0.00 "\u20ac"')
B.ck=new A.x("Prozent: 12 %","0%")
B.ci=new A.x("Prozent: 12,5 %","0.0%")
B.co=new A.x("Datum: 31.01.2026","dd.mm.yyyy")
B.by=s([B.cl,B.cF,B.cD,B.cB,B.ck,B.ci,B.co],A.av("N<+(a,a?)>"))
B.bz=s(["\u25be"],t.dM)
B.cE=new A.x("sum","Summe")
B.cy=new A.x("mean","Mittel")
B.cz=new A.x("median","Median")
B.cA=new A.x("min","Minimum")
B.cx=new A.x("max","Maximum")
B.ct=new A.x("n_unique","Anzahl verschiedener")
B.cs=new A.x("first","Erster")
B.cw=new A.x("last","Letzter")
B.Z=s([B.cE,B.cy,B.cz,B.cA,B.cx,B.ct,B.cs,B.cw],t.I)
B.bA=s(["bg","text","soft","line","t0"],t.s)
B.bB=s(["name","cell","value"],t.s)
B.dr=new A.m("Eine Spalte oder Zelle anklicken: hier steht ihre Formel. Tippen \xe4ndert einen Wert; = beginnt eine Formel f\xfcr die ganze Spalte.",B.k,null,null)
B.bi=s([B.dr],t.T)
B.ca=new A.P(B.Y,B.bi,null)
B.bC=s([B.ca],t.T)
B.bD=s(["Tabelle","Art","Ort in der Mappe","Spalten / Zellen","Formeln","davon brauchen die Mappe"],t.s)
B.dT=new A.m("Zeichen und Farben",B.p,null,null)
B.dN=new A.m("\u0192 vor einem Spaltennamen: Die Spalte wird von einer Formel berechnet; ihre Formel steht in der Zeile \xfcber den Daten.",B.c,null,null)
B.V=new A.aF(9,"badgeOk")
B.dY=new A.m("rechnet sofort",B.V,"Die Formel rechnet hier sofort, mit demselben Ergebnis wie Excel.",null)
B.h=new A.aF(5,"soft")
B.dG=new A.m("rechnet \xfcber die Excel-Mappe",B.h,"Diese Formel rechnet Excel; ihr Wert kommt aus der Mappe.",null)
B.N=new A.aF(8,"badgeWarn")
B.dP=new A.m("wartet auf die Mappe",B.N,"Die Daten wurden ge\xe4ndert, die Mappe ist noch nicht gerechnet (Formeln \u203a Neu berechnen).",null)
B.dZ=new A.m("Kursiv: ein Wert von vor der letzten \xc4nderung, bis die Mappe gerechnet ist.",B.c,null,null)
B.e5=new A.m("Blau hinterlegt: was eine Formel erg\xe4be, w\xe4hrend sie getippt wird.",B.c,null,null)
B.eh=new A.m("\u25b2 \u25bc im Spaltenkopf: sortiert, aufsteigend oder absteigend.",B.c,null,null)
B.d7=new A.m("\xd7 an einer Marke \xfcber den Daten: diesen Filter aufheben.",B.c,null,null)
B.de=new A.m("+ unter oder neben der Tabelle: eine neue Zeile oder Spalte.",B.c,null,null)
B.dR=new A.m("\u03a3 in der Fu\xdfzeile: die Summe der Zahlen einer Spalte.",B.c,null,null)
B.dy=new A.m("Farbige Rahmen in der Mappe: die Tabellen und Einzelwerte, die erkannt wurden.",B.c,null,null)
B.bE=s([B.dT,B.dN,B.dY,B.dG,B.dP,B.dZ,B.e5,B.eh,B.d7,B.de,B.dR,B.dy],t.T)
B.bF=s(["header input.command","#grid","#sheets a.tab"],t.s)
B.bG=s([B.a6,B.al,B.W],A.av("N<bE>"))
B.bU={"volatile function":0,"it reads its own column":1,"it reads rows above or below its own":2,"it reads text as numbers":3,"it depends on how far the sheet reaches":4,"a column it reads holds error values":5,"a cell of the workbook that is not in the data":6,"a range of the workbook that is not in the data":7,"a large range":8,"not calculated":9,"criterion with an operator, wildcard or number as text":10,"wildcard in a lookup key":11}
B.aA=new A.a7(B.bU,["eine Funktion, die sich von selbst \xe4ndert (heute, jetzt, Zufall)","liest die eigene Spalte","liest Zeilen \xfcber oder unter der eigenen","liest Text als Zahl","h\xe4ngt davon ab, wie weit das Blatt reicht","liest eine Spalte mit Fehlerwerten","liest eine Zelle der Mappe, die nicht in den Daten ist","liest einen Bereich der Mappe, der nicht in den Daten ist","liest einen gro\xdfen Bereich quer \xfcber Tabellen","nicht berechnet","ein Suchkriterium mit Platzhalter (* ?), Vergleich (>, <) oder einer Zahl als Text: daf\xfcr rechnet nur Excel richtig","ein Suchwert mit Platzhalter (* ?): daf\xfcr rechnet nur Excel richtig"],t.w)
B.bY={polars:0,plan:1,rest:2}
B.bH=new A.a7(B.bY,["rechnet sofort","rechnet sofort","rechnet \xfcber die Excel-Mappe"],t.w)
B.c2={table:0,cells:1,block:2}
B.aK=new A.aF(13,"table")
B.aL=new A.aF(14,"cells")
B.aM=new A.aF(15,"block")
B.aB=new A.a7(B.c2,[B.aK,B.aL,B.aM],A.av("a7<a,aF>"))
B.c6={table:0,cells:1,block:2,stack:3,derived:4}
B.A=new A.a7(B.c6,["Tabelle","Einzelwerte","Bereich","Gleiche Bl\xe4tter","PivotTable"],t.w)
B.bX={"date and time":0,date:1,"time of day":2,duration:3}
B.bI=new A.a7(B.bX,["Datum mit Uhrzeit (31.1.2026 12:30 oder 2026-01-31 12:30)","Datum (31.1.2026 oder 2026-01-31)","Uhrzeit (12:30 oder 12:30:15)","Dauer (1d 2h 3m 4s)"],t.w)
B.bV={"insert.table":0,"table.filters":1,run:2,chart:3,replace:4,"to.excel":5}
B.a_=new A.a7(B.bV,["Strg+T","Strg+Umschalt+L","F9","Alt+F1","Strg+H","Strg+S"],t.w)
B.bW={ok:0,differs:1,kept:2,"of the moment":3}
B.bJ=new A.a7(B.bW,["richtig","weicht ab","nicht berechnet","zeitabh\xe4ngig"],t.w)
B.c4={polars:0,plan:1}
B.bK=new A.a7(B.c4,["Lesbar geschrieben, wie man es von Hand schriebe","Als \xdcbersetzung des Rechenkerns: richtig, aber nicht zum Lesen gedacht"],t.w)
B.c_={"data from ":0,"rows of ":1,"logic of ":2,"formula of ":3,"cells of ":4,"values of ":5,"sheet ":6,"name of ":7,"type of ":8,"place of ":9,"column ":10,"table ":11,"the workbook":12}
B.bL=new A.a7(B.c_,["Daten aus ","Zeilen von ","Formel von ","Formel von ","Zellen in ","Werte in ","Blatt ","Name von ","Typ von ","Platz von ","Spalte ","Tabelle ","Mappe abl\xf6sen"],t.w)
B.c3={"iso_8859-1:1987":0,"iso-ir-100":1,"iso_8859-1":2,"iso-8859-1":3,latin1:4,l1:5,ibm819:6,cp819:7,csisolatin1:8,"iso-ir-6":9,"ansi_x3.4-1968":10,"ansi_x3.4-1986":11,"iso_646.irv:1991":12,"iso646-us":13,"us-ascii":14,us:15,ibm367:16,cp367:17,csascii:18,ascii:19,csutf8:20,"utf-8":21}
B.u=new A.hy()
B.bM=new A.a7(B.c3,[B.v,B.v,B.v,B.v,B.v,B.v,B.v,B.v,B.v,B.u,B.u,B.u,B.u,B.u,B.u,B.u,B.u,B.u,B.u,B.u,B.t,B.t],A.av("a7<a,cL>"))
B.c0={ArrowUp:0,ArrowDown:1,ArrowLeft:2,ArrowRight:3,PageUp:4,PageDown:5,Home:6,End:7,Tab:8,Enter:9}
B.bN=new A.a7(B.c0,[B.am,B.an,B.ao,B.ap,B.aq,B.ar,B.as,B.at,B.X,B.a7],A.av("a7<a,bh>"))
B.aF={bg:0,panel:1,line:2,grid:3,head:4,text:5,soft:6,brand:7,onBrand:8,accent:9,link:10,calc:11,kept:12,own:13,pick:14,table:15,cells:16,block:17,warn:18,ok:19,error:20,errorText:21,onAccent:22,edge:23,preview:24,t0:25,t1:26,t2:27,t3:28,t4:29,t5:30}
B.a0=new A.a7(B.aF,["#1f1f1f","#292929","#3d3d3d","#333333","#2b2b2b","#e8e8e8","#a8a8a8","#185c37","#ffffff","#5ec58a","#62abf5","#1f3328","#3a3214","#3d2226","#24452f","#62abf5","#c084fc","#f59e5b","#e0b341","#5ec58a","#c4314b","#f1707b","#0f2417","#7a7a7a","#1d2f44","#62abf5","#f59e5b","#c084fc","#5ec58a","#f1707b","#e0b341"],t.w)
B.a1=new A.a7(B.aF,["#ffffff","#f3f3f3","#d4d4d4","#e1e1e1","#f5f5f5","#242424","#616161","#107c41","#ffffff","#107c41","#0f6cbd","#eef6f1","#fff4ce","#fde7e9","#d3ecdc","#0f6cbd","#8a3ab9","#c4590f","#8a5a00","#107c41","#c4314b","#c4314b","#ffffff","#8a8a8a","#e6f0fb","#0f6cbd","#b04e0c","#8a3ab9","#107c41","#c4314b","#8a5a00"],t.w)
B.M={}
B.bQ=new A.a7(B.M,[],A.av("a7<a,y<a>>"))
B.bO=new A.a7(B.M,[],A.av("a7<a,w<a,@>>"))
B.bP=new A.a7(B.M,[],t.w)
B.aC=new A.a7(B.M,[],A.av("a7<a,d>"))
B.B=new A.a7(B.M,[],A.av("a7<a,@>"))
B.a2=new A.a7(B.M,[],A.av("a7<a,E?>"))
B.Q=new A.a7(B.M,[],A.av("a7<@,@>"))
B.c5={svg:0,math:1}
B.bR=new A.a7(B.c5,["http://www.w3.org/2000/svg","http://www.w3.org/1998/Math/MathML"],t.w)
B.aD=new A.ce([B.x,"",B.a8,"calc",B.a9,"kept",B.au,"kept stale",B.aa,"own",B.av,"preview"],A.av("ce<cf,a>"))
B.bS=new A.ce([B.j,"div.bar",B.Y,"div.formula",B.w,"div.pad",B.T,"div.lines",B.y,"span.line",B.aw,"span.tabs",B.ab,"span.well"],A.av("ce<bZ,a>"))
B.c1={name:0,cell:1,value:2,sheet:3,dtype:4}
B.bT=new A.a7(B.c1,["Name","Zelle","Wert","Blatt","Typ"],t.w)
B.aJ=new A.aF(1,"brand")
B.G=new A.aF(2,"title")
B.q=new A.aF(4,"strong")
B.r=new A.aF(7,"warn")
B.U=new A.aF(10,"mono")
B.a3=new A.aF(11,"report")
B.ae=new A.aF(12,"read")
B.aE=new A.ce([B.c,"span",B.aJ,"b.brand",B.G,"h2",B.p,"h3",B.q,"b",B.h,"small",B.k,"span.hint",B.r,"small.warn",B.N,"span.badge.warn",B.V,"span.badge.ok",B.U,"code",B.a3,"pre",B.ae,"span.read",B.aK,"span.chip.table",B.aL,"span.chip.cells",B.aM,"span.chip.block"],A.av("ce<aF,a>"))
B.dA=new A.m("F\xfcr diese Formel gibt es keinen Polars-Text.",B.k,null,null)
B.bn=s([B.dA],t.T)
B.c7=new A.P(B.j,B.bn,null)
B.dD=new A.m("\u2460 Mappe \xf6ffnen: eine Datei hier unten, die Beispielmappe, oder Zellen aus Excel einf\xfcgen.",B.c,null,null)
B.dU=new A.m("\u2461 Tabellen best\xe4tigen: Die App zeigt, welche Tabellen sie in der Mappe gefunden hat; ein Klick \xfcbernimmt sie.",B.c,null,null)
B.ed=new A.m("\u2462 Auswerten: Einf\xfcgen \u203a PivotTable fasst eine Tabelle zusammen, mit Diagramm.",B.c,null,null)
B.bx=s([B.dD,B.dU,B.ed],t.T)
B.c9=new A.P(B.T,B.bx,null)
B.e7=new A.m("Nach diesem Schritt gab es keine Tabelle.",B.c,null,null)
B.bw=s([B.e7],t.T)
B.cb=new A.P(B.w,B.bw,null)
B.aG=new A.a2(null,B.i,null)
B.cd=new A.x(0,0)
B.cr=new A.x("","\u2013 nichts \u2013")
B.cC=new A.x(null,null)
B.cI=new A.c7([-1,-1,-1,-1])
B.cJ=new A.cQ("+","Neue Zeile: einen Wert in eine ihrer Zellen tippen",!1,null)
B.cK=new A.cQ("\u2026",null,!1,null)
B.aI=new A.fo(0,"idle")
B.cL=new A.fo(1,"midFrameCallback")
B.cM=new A.fo(2,"postFrameCallbacks")
B.bZ={"all.values":0,"as.polars":1,between:2,book:3,card:4,check:5,close:6,"copy.table":7,data:8,"filter.values":9,"for.developers":10,formulas:11,"gallery.menu":12,"gallery.menu.line":13,"gallery.off":14,"gallery.on":15,"greater.than":16,history:17,legend:18,"less.than":19,program:20,show:21,"show.off":22,"sort.down":23,"sort.up":24,start:25,"state.now":26,unfilter:27,unsort:28,"open.folder":29}
B.cN=new A.eT(B.bZ,30,A.av("eT<a>"))
B.cO=new A.fu("_clientToken@package:http/src/client.dart")
B.cP=A.be("eM")
B.cQ=A.be("lC")
B.cR=A.be("lY")
B.cS=A.be("lZ")
B.cT=A.be("mp")
B.cU=A.be("mq")
B.cV=A.be("mr")
B.cW=A.be("Z")
B.cX=A.be("E")
B.cY=A.be("a")
B.cZ=A.be("n8")
B.d_=A.be("n9")
B.d0=A.be("na")
B.d1=A.be("ef")
B.aN=A.be("G1")
B.d2=new A.ne(!1)
B.d3=new A.m("Hier gibt es keinen Ordner: Mappen \xf6ffnet der Agent im Gespr\xe4ch und zeigt sie dann hier.",B.k,null,null)
B.O=new A.m("",B.c,null,null)
B.d4=new A.m("F\xfcr Entwickler und Agenten",B.p,null,null)
B.d5=new A.m("\u2462 ausgewertet \u2713",B.h,null,null)
B.d6=new A.m("Hier arbeiten Sie mit den Tabellen Ihrer Excel-Mappen wie in Excel: Werte \xe4ndern, filtern, auswerten. Die Formeln rechnen mit, und was Excel rechnen w\xfcrde, steht daneben. Die Mappe selbst bleibt unver\xe4ndert, bis Sie sie als Excel-Datei speichern.",B.c,null,null)
B.d8=new A.m("Liest Werte, die auf die Mappe warten (Formeln \u203a Neu berechnen).",B.r,null,null)
B.d9=new A.m("Die Mappe",B.p,null,null)
B.da=new A.m("Die Formeln dieser Mappe als Programm zum Mitnehmen: Es rechnet dieselben Werte ohne Excel und pr\xfcft sie Wert f\xfcr Wert gegen die Mappe. Gedacht f\xfcr alle, die die Rechnung in eine Anwendung \xfcbernehmen oder einem Agenten zum Weiterbauen geben; zum Arbeiten mit den Daten braucht man es nicht.",B.c,null,null)
B.db=new A.m("Was sofort rechnet",B.G,null,null)
B.dc=new A.m("Vorschau",B.k,u.m,null)
B.dd=new A.m("In drei Schritten zur Datenbank",B.G,null,null)
B.aO=new A.m("Programm",B.G,null,null)
B.df=new A.m("Eine Zelle anklicken: hier steht ihr Wert oder ihre Formel und l\xe4sst sich \xe4ndern. Farbige Rahmen sind die erkannten Tabellen und Einzelwerte.",B.k,null,null)
B.dg=new A.m("nur Daten, ohne Mappe",B.h,null,null)
B.dh=new A.m("Willkommen",B.G,null,null)
B.di=new A.m("Tabelle erstellen",B.G,null,null)
B.dj=new A.m("Spalten",B.h,"In \xbbje\xab oder \xbbWerte\xab ziehen. Ein Klick legt sie in \xbbje\xab, Zahlen in \xbbWerte\xab, sobald gruppiert ist.",null)
B.dk=new A.m("jede Zeile f\xfcr sich",B.k,null,null)
B.dl=new A.m("Name der Tabelle:",B.c,null,null)
B.dm=new A.m("Zeilen",B.h,"Wonach gruppiert wird, wie die Zeilen einer Pivot-Tabelle: je Wert eine Zeile",null)
B.dn=new A.m("Informationen",B.p,null,null)
B.dp=new A.m("\u2461 Tabellen \xfcbernommen \u2713",B.h,null,null)
B.dq=new A.m("Mappe nicht aktuell",B.N,"Die Daten wurden ge\xe4ndert. Werte, die nur die Mappe rechnet, sind noch auf dem Stand davor (im Raster kursiv).",null)
B.ds=new A.m("Diese Daten haben keine Mappe: ein Programm wird aus einer Mappe erzeugt.",B.k,null,null)
B.dt=new A.m("nichts an den Werten der Tabellen",B.h,null,null)
B.du=new A.m("In drei Schritten zur Datenbank:",B.h,null,null)
B.dw=new A.m("excelinator",B.aJ,null,null)
B.dx=new A.m("Excel-Mappe",B.V,"Die Mappe, aus der die Daten kommen, wie Excel sie zeigt",null)
B.dz=new A.m("PivotTable aus",B.h,null,null)
B.dB=new A.m("liest: ",B.h,null,null)
B.dC=new A.m("Speichern unter",B.p,null,null)
B.dE=new A.m("die ersten 50",B.h,null,null)
B.dF=new A.m("Versionsverlauf",B.p,null,null)
B.dI=new A.m("=",B.h,null,null)
B.dJ=new A.m("nicht in der Datei: bleibt, wie sie ist",B.c,null,null)
B.dK=new A.m("Im Ordner",B.G,null,null)
B.dL=new A.m("liest sich; die Werte rechnet die Mappe",B.k,"Mit ihrer Mappe rechnet die Mappe: Die Werte stehen da, wenn die Formel \xfcbernommen ist.",null)
B.aP=new A.m("rechnet sofort",B.V,"Wird aus den Daten allein berechnet, ohne die Mappe, mit demselben Ergebnis",null)
B.dM=new A.m("Vorschl\xe4ge:",B.h,null,null)
B.dO=new A.m("Wo sind die Daten f\xfcr die Tabelle?",B.c,null,null)
B.dQ=new A.m("Werte",B.h,"Was von den Zeilen einer Gruppe gezeigt wird",null)
B.dS=new A.m("Daten",B.c,null,null)
B.dW=new A.m("Formeln, Namen und alles andere, was hier ge\xe4ndert wurde, bleiben; \xbbR\xfcckg\xe4ngig\xab holt den Stand von jetzt wieder.",B.k,null,null)
B.dX=new A.m("\xfcber",B.h,null,null)
B.e_=new A.m("\xd6ffnen",B.p,null,null)
B.e0=new A.m("verbunden mit",B.h,null,null)
B.e1=new A.m("Verlauf",B.p,null,null)
B.e2=new A.m("Ansichten",B.p,null,null)
B.e3=new A.m("Hinterlegt sind die Zellen, die der Schritt ge\xe4ndert hat; der Wert davor steht im Hinweis der Zelle.",B.k,null,null)
B.e4=new A.m("Alle \xc4nderungen",B.p,null,null)
B.aQ=new A.m("Tabellenname:",B.h,null,null)
B.e6=new A.m("\u0192x",B.h,null,null)
B.e8=new A.m("Ihre Datenbank",B.G,null,null)
B.e9=new A.m("Was die Mappe noch braucht, wird in port/calc.py an seiner Zeile durch eigenen Polars-Code ersetzt; check.py sagt danach, ob die Werte stimmen. Die Anleitung f\xfcr Agenten liefert das Werkzeug port_guide.",B.k,null,null)
B.ea=new A.m("Eine Mappe wird beim \xd6ffnen gelesen: Ihre Tabellen und Formeln stehen dann hier zum Arbeiten. Die Datei selbst bleibt, wie sie ist; \xbbAls Excel-Datei speichern \u2026\xab schreibt eine neue mit den Daten von dann.",B.c,null,null)
B.eb=new A.m("Versionen",B.p,null,null)
B.ec=new A.m("Die Tabellen sind Parquet-Dateien mit ihren Formeln als Notiz; ein Agent (Claude, Copilot) arbeitet \xfcber den Server xl-mcp an denselben Daten.",B.c,null,null)
B.ee=new A.m("\u2026",B.k,null,null)
B.ef=new A.m("Ge\xe4ndert:",B.h,null,null)
B.eg=new A.m("Noch nichts ge\xe4ndert. Jede \xc4nderung steht hier und l\xe4sst sich ansehen und zur\xfccknehmen.",B.k,null,null)
B.ei=new A.m("Die Tabellen hat die App in der Mappe erkannt: je Blatt die Bereiche mit einer Kopfzeile, dazu einzelne Werte mit ihrem Namen. Stimmt das, \xfcbernehmen Sie sie mit einem Klick; Formeln und Werte bleiben, wie sie sind.",B.k,null,null)
B.ej=new A.m("Der fr\xfchere Stand ist verloren: Das Programm hat an Ort und Stelle geschrieben.",B.h,null,null)
B.ek=new A.m("Jede \xc4nderung ist sofort gespeichert und l\xe4sst sich zur\xfccknehmen; der Verlauf zeigt jeden Stand.",B.c,null,null)
B.el=new A.m("Was die App in diesem Bereich vorher erkannt hatte, wird um die neue Tabelle herum neu erkannt; die \xfcbrigen Tabellen bleiben, wie sie sind. \xbbR\xfcckg\xe4ngig\xab nimmt es zur\xfcck.",B.k,null,null)
B.em=new A.m("Diese Daten haben keine Mappe: Die Daten mit ihren Formeln sind das Dokument. Formeln schreibt man mit den Namen der Spalten.",B.c,null,null)
B.H=new A.em(0,"initial")
B.R=new A.em(1,"active")
B.eo=new A.em(2,"inactive")
B.ep=new A.em(3,"defunct")})();(function staticFields(){$.wd=null
$.br=A.c([],t.hf)
$.Bd=null
$.mS=0
$.zU=A.GJ()
$.AO=null
$.AN=null
$.CA=null
$.Cq=null
$.CI=null
$.yL=null
$.zb=null
$.Ap=null
$.x0=A.c([],A.av("N<y<E>?>"))
$.ez=null
$.hl=null
$.hm=null
$.Af=!1
$.V=B.o
$.Bu=""
$.Bv=null
$.b0=1
$.C8=null
$.xP=null
$.eG=null})();(function lazyInitializers(){var s=hunkHelpers.lazyFinal
s($,"Ic","CS",()=>A.z4("_$dart_dartClosure"))
s($,"Ib","jV",()=>A.z4("_$dart_dartClosure_dartJSInterop"))
s($,"IS","Dg",()=>B.o.cS(B.o,t.dl.a(new A.zf()),A.av("af<~>")))
s($,"IO","De",()=>A.c([new J.hZ()],A.av("N<fn>")))
s($,"In","CU",()=>A.cy(A.n7({
toString:function(){return"$receiver$"}})))
s($,"Io","CV",()=>A.cy(A.n7({$method$:null,
toString:function(){return"$receiver$"}})))
s($,"Ip","CW",()=>A.cy(A.n7(null)))
s($,"Iq","CX",()=>A.cy(function(){var $argumentsExpr$="$arguments$"
try{null.$method$($argumentsExpr$)}catch(r){return r.message}}()))
s($,"It","D_",()=>A.cy(A.n7(void 0)))
s($,"Iu","D0",()=>A.cy(function(){var $argumentsExpr$="$arguments$"
try{(void 0).$method$($argumentsExpr$)}catch(r){return r.message}}()))
s($,"Is","CZ",()=>A.cy(A.Br(null)))
s($,"Ir","CY",()=>A.cy(function(){try{null.$method$}catch(r){return r.message}}()))
s($,"Iw","D2",()=>A.cy(A.Br(void 0)))
s($,"Iv","D1",()=>A.cy(function(){try{(void 0).$method$}catch(r){return r.message}}()))
s($,"Iy","AB",()=>A.EB())
s($,"Id","zx",()=>$.Dg())
s($,"ID","D7",()=>A.E6(4096))
s($,"IB","D5",()=>new A.xA().$0())
s($,"IC","D6",()=>new A.xz().$0())
s($,"Iz","D3",()=>A.E5(A.xT(A.c([-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-1,-2,-2,-2,-2,-2,62,-2,62,-2,63,52,53,54,55,56,57,58,59,60,61,-2,-2,-2,-1,-2,-2,-2,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,-2,-2,-2,-2,63,-2,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,-2,-2,-2,-2,-2],t._))))
s($,"IA","D4",()=>A.q("^[\\-\\.0-9A-Z_a-z~]*$",!0,!1,!1))
s($,"IK","jX",()=>A.eF(B.cX))
s($,"Ih","Ay",()=>{A.Ed()
return $.mS})
s($,"Ia","CR",()=>A.q("^[\\w!#%&'*+\\-.^`|~]+$",!0,!1,!1))
s($,"IJ","Da",()=>A.q('["\\x00-\\x1F\\x7F]',!0,!1,!1))
s($,"IT","Dh",()=>A.q('[^()<>@,;:"\\\\/[\\]?={} \\t\\x00-\\x1F\\x7F]+',!0,!1,!1))
s($,"IL","Db",()=>A.q("(?:\\r\\n)?[ \\t]+",!0,!1,!1))
s($,"IN","Dd",()=>A.q('"(?:[^"\\x00-\\x1F\\x7F\\\\]|\\\\.)*"',!0,!1,!1))
s($,"IM","Dc",()=>A.q("\\\\(.)",!0,!1,!1))
s($,"IR","Df",()=>A.q('[()<>@,;:"\\\\/\\[\\]?={} \\t\\x00-\\x1F\\x7F]',!0,!1,!1))
s($,"IU","Di",()=>A.q("(?:"+$.Db().a+")*",!0,!1,!1))
s($,"IE","zy",()=>A.jM(A.jT(),"Element",t.V))
s($,"IF","zz",()=>A.jM(A.jT(),"HTMLInputElement",t.V))
s($,"IG","D8",()=>A.jM(A.jT(),"HTMLSelectElement",t.V))
s($,"IH","D9",()=>A.jM(A.jT(),"Text",t.V))
s($,"IP","AD",()=>new A.lL($.Az()))
s($,"Ik","CT",()=>new A.io(A.q("/",!0,!1,!1),A.q("[^/]$",!0,!1,!1),A.q("^/",!0,!1,!1)))
s($,"Im","jW",()=>new A.iU(A.q("[/\\\\]",!0,!1,!1),A.q("[^/\\\\]$",!0,!1,!1),A.q("^(\\\\\\\\[^\\\\]+\\\\[^\\\\/]+|[a-zA-Z]:[/\\\\])",!0,!1,!1),A.q("^[/\\\\](?![/\\\\])",!0,!1,!1)))
s($,"Il","hr",()=>new A.iS(A.q("/",!0,!1,!1),A.q("(^[a-zA-Z][-+.a-zA-Z\\d]*://|[^/])$",!0,!1,!1),A.q("[a-zA-Z][-+.a-zA-Z\\d]*://[^/]*",!0,!1,!1),A.q("^/",!0,!1,!1)))
s($,"Ij","Az",()=>A.Er())
s($,"Ix","AA",()=>A.h(["changed_meanwhile",new A.ni(),"held",new A.nj(),"not_writable",new A.nk(),"other_tab",new A.nv(),"has_workbook",new A.nB(),"no_table",new A.nC(),"no_column",new A.nD(),"table_exists",new A.nE(),"table_name",new A.nF(),"not_alike",new A.nG(),"not_utf8",new A.nH(),"by_address",new A.nl(),"regions_change",new A.nm(),"not_fitting",new A.nn(),"header_empty",new A.no(),"header_twice",new A.np(),"table_rows",new A.nq(),"tables_overlap",new A.nr(),"lost_state",new A.ns(),"may_not",new A.nt(),"may_only_read",new A.nu(),"version_name",new A.nw(),"version_exists",new A.nx(),"no_version",new A.ny(),"derive_cells",new A.nz(),"damaged_step",new A.nA()],t.N,A.av("a(y<a>)")))
s($,"II","AC",()=>{var r=t.m
return A.Gb(A.jM(A.jT(),"document",r),"createElement","style",r)})})();(function nativeSupport(){!function(){var s=function(a){var m={}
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
hunkHelpers.setOrUpdateInterceptorsByTag({SharedArrayBuffer:A.cP,ArrayBuffer:A.cO,ArrayBufferView:A.fd,DataView:A.i8,Float32Array:A.i9,Float64Array:A.ia,Int16Array:A.ib,Int32Array:A.ic,Int8Array:A.id,Uint16Array:A.ie,Uint32Array:A.fe,Uint8ClampedArray:A.ff,CanvasPixelArray:A.ff,Uint8Array:A.cl})
hunkHelpers.setOrUpdateLeafTags({SharedArrayBuffer:true,ArrayBuffer:true,ArrayBufferView:false,DataView:true,Float32Array:true,Float64Array:true,Int16Array:true,Int32Array:true,Int8Array:true,Uint16Array:true,Uint32Array:true,Uint8ClampedArray:true,CanvasPixelArray:true,Uint8Array:false})
A.aR.$nativeSuperclassTag="ArrayBufferView"
A.fW.$nativeSuperclassTag="ArrayBufferView"
A.fX.$nativeSuperclassTag="ArrayBufferView"
A.fc.$nativeSuperclassTag="ArrayBufferView"
A.fY.$nativeSuperclassTag="ArrayBufferView"
A.fZ.$nativeSuperclassTag="ArrayBufferView"
A.bl.$nativeSuperclassTag="ArrayBufferView"})()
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
var s=A.HR
if(typeof dartMainRunner==="function"){dartMainRunner(s,[])}else{s([])}})})()
//# sourceMappingURL=main.client.dart.js.map
