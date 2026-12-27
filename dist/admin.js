(()=>{"use strict";var e={799(e,t){var r="function"==typeof Symbol&&Symbol.for,n=r?Symbol.for("react.element"):60103,i=r?Symbol.for("react.portal"):60106,s=r?Symbol.for("react.fragment"):60107,a=r?Symbol.for("react.strict_mode"):60108,o=r?Symbol.for("react.profiler"):60114,l=r?Symbol.for("react.provider"):60109,c=r?Symbol.for("react.context"):60110,d=r?Symbol.for("react.async_mode"):60111,u=r?Symbol.for("react.concurrent_mode"):60111,p=r?Symbol.for("react.forward_ref"):60112,h=r?Symbol.for("react.suspense"):60113,f=r?Symbol.for("react.suspense_list"):60120,m=r?Symbol.for("react.memo"):60115,x=r?Symbol.for("react.lazy"):60116,g=r?Symbol.for("react.block"):60121,y=r?Symbol.for("react.fundamental"):60117,b=r?Symbol.for("react.responder"):60118,v=r?Symbol.for("react.scope"):60119;function _(e){if("object"==typeof e&&null!==e){var t=e.$$typeof;switch(t){case n:switch(e=e.type){case d:case u:case s:case o:case a:case h:return e;default:switch(e=e&&e.$$typeof){case c:case p:case x:case m:case l:return e;default:return t}}case i:return t}}}function w(e){return _(e)===u}t.AsyncMode=d,t.ConcurrentMode=u,t.ContextConsumer=c,t.ContextProvider=l,t.Element=n,t.ForwardRef=p,t.Fragment=s,t.Lazy=x,t.Memo=m,t.Portal=i,t.Profiler=o,t.StrictMode=a,t.Suspense=h,t.isAsyncMode=function(e){return w(e)||_(e)===d},t.isConcurrentMode=w,t.isContextConsumer=function(e){return _(e)===c},t.isContextProvider=function(e){return _(e)===l},t.isElement=function(e){return"object"==typeof e&&null!==e&&e.$$typeof===n},t.isForwardRef=function(e){return _(e)===p},t.isFragment=function(e){return _(e)===s},t.isLazy=function(e){return _(e)===x},t.isMemo=function(e){return _(e)===m},t.isPortal=function(e){return _(e)===i},t.isProfiler=function(e){return _(e)===o},t.isStrictMode=function(e){return _(e)===a},t.isSuspense=function(e){return _(e)===h},t.isValidElementType=function(e){return"string"==typeof e||"function"==typeof e||e===s||e===u||e===o||e===a||e===h||e===f||"object"==typeof e&&null!==e&&(e.$$typeof===x||e.$$typeof===m||e.$$typeof===l||e.$$typeof===c||e.$$typeof===p||e.$$typeof===y||e.$$typeof===b||e.$$typeof===v||e.$$typeof===g)},t.typeOf=_},363(e,t,r){e.exports=r(799)}};const t={};function r(n){const i=t[n];if(void 0!==i)return i.exports;const s=t[n]={exports:{}};return e[n](s,s.exports,r),s.exports}r.n=e=>{const t=e&&e.__esModule?()=>e.default:()=>e;return r.d(t,{a:t}),t},r.cw=e=>{var t;return()=>{if(e){var r=e;e=0,t={exports:{}},r.call(t.exports,t,t.exports)}return t.exports}},r.d=(e,t)=>{for(var n in t)r.o(t,n)&&!r.o(e,n)&&Object.defineProperty(e,n,{enumerable:!0,get:t[n]})},r.o=(e,t)=>Object.hasOwn(e,t);var n=r.cw(function(e,t){var r=i(),n={childContextTypes:!0,contextType:!0,contextTypes:!0,defaultProps:!0,displayName:!0,getDefaultProps:!0,getDerivedStateFromError:!0,getDerivedStateFromProps:!0,mixins:!0,propTypes:!0,type:!0},s={name:!0,length:!0,prototype:!0,caller:!0,callee:!0,arguments:!0,arity:!0},a={$$typeof:!0,compare:!0,defaultProps:!0,displayName:!0,propTypes:!0,type:!0},o={};function l(e){return r.isMemo(e)?a:o[e.$$typeof]||n}o[r.ForwardRef]={$$typeof:!0,render:!0,defaultProps:!0,displayName:!0,propTypes:!0},o[r.Memo]=a;var c=Object.defineProperty,d=Object.getOwnPropertyNames,u=Object.getOwnPropertySymbols,p=Object.getOwnPropertyDescriptor,h=Object.getPrototypeOf,f=Object.prototype;e.exports=function e(t,r,n){if("string"!=typeof r){if(f){var i=h(r);i&&i!==f&&e(t,i,n)}var a=d(r);u&&(a=a.concat(u(r)));for(var o=l(t),m=l(r),x=0;x<a.length;++x){var g=a[x];if(!(s[g]||n&&n[g]||m&&m[g]||o&&o[g])){var y=p(r,g);try{c(t,g,y)}catch(e){}}}}return t}}),i=()=>r(363);const s=window.wp.element,a=window.React;var o=r.n(a);const l=window.ReactJSXRuntime,c=a.createContext(void 0),d=e=>{const t=a.useContext(c);if(e)return e;if(!t)throw new Error("No QueryClient set, use QueryClientProvider to set one");return t},u=({client:e,children:t})=>(a.useEffect(()=>(e.mount(),()=>{e.unmount()}),[e]),(0,l.jsx)(c.Provider,{value:e,children:t}));function p(){return p=Object.assign?Object.assign.bind():function(e){for(var t=1;t<arguments.length;t++){var r=arguments[t];for(var n in r)({}).hasOwnProperty.call(r,n)&&(e[n]=r[n])}return e},p.apply(null,arguments)}var h;!function(e){e.Pop="POP",e.Push="PUSH",e.Replace="REPLACE"}(h||(h={}));const f="popstate";function m(e,t){if(!1===e||null==e)throw new Error(t)}function x(e,t){if(!e){"undefined"!=typeof console&&console.warn(t);try{throw new Error(t)}catch(e){}}}function g(e,t){return{usr:e.state,key:e.key,idx:t}}function y(e,t,r,n){return void 0===r&&(r=null),p({pathname:"string"==typeof e?e:e.pathname,search:"",hash:""},"string"==typeof t?v(t):t,{state:r,key:t&&t.key||n||Math.random().toString(36).substr(2,8)})}function b(e){let{pathname:t="/",search:r="",hash:n=""}=e;return r&&"?"!==r&&(t+="?"===r.charAt(0)?r:"?"+r),n&&"#"!==n&&(t+="#"===n.charAt(0)?n:"#"+n),t}function v(e){let t={};if(e){let r=e.indexOf("#");r>=0&&(t.hash=e.substr(r),e=e.substr(0,r));let n=e.indexOf("?");n>=0&&(t.search=e.substr(n),e=e.substr(0,n)),e&&(t.pathname=e)}return t}var _;function w(e,t,r){return void 0===r&&(r="/"),function(e,t,r,n){let i=A(("string"==typeof t?v(t):t).pathname||"/",r);if(null==i)return null;let s=j(e);!function(e){e.sort((e,t)=>e.score!==t.score?t.score-e.score:function(e,t){return e.length===t.length&&e.slice(0,-1).every((e,r)=>e===t[r])?e[e.length-1]-t[t.length-1]:0}(e.routesMeta.map(e=>e.childrenIndex),t.routesMeta.map(e=>e.childrenIndex)))}(s);let a=null,o=function(e){try{return e.split("/").map(e=>decodeURIComponent(e).replace(/\//g,"%2F")).join("/")}catch(t){return x(!1,'The URL path "'+e+'" could not be decoded because it is is a malformed URL segment. This is probably due to a bad percent encoding ('+t+")."),e}}(i);for(let e=0;null==a&&e<s.length;++e)a=L(s[e],o,n);return a}(e,t,r,!1)}function j(e,t,r,n){void 0===t&&(t=[]),void 0===r&&(r=[]),void 0===n&&(n="");let i=(e,i,s)=>{let a={relativePath:void 0===s?e.path||"":s,caseSensitive:!0===e.caseSensitive,childrenIndex:i,route:e};a.relativePath.startsWith("/")&&(m(a.relativePath.startsWith(n),'Absolute route path "'+a.relativePath+'" nested under path "'+n+'" is not valid. An absolute child route path must start with the combined path of all its parent routes.'),a.relativePath=a.relativePath.slice(n.length));let o=q([n,a.relativePath]),l=r.concat(a);e.children&&e.children.length>0&&(m(!0!==e.index,'Index routes must not have child routes. Please remove all child routes from route path "'+o+'".'),j(e.children,t,l,o)),(null!=e.path||e.index)&&t.push({path:o,score:F(o,e.index),routesMeta:l})};return e.forEach((e,t)=>{var r;if(""!==e.path&&null!=(r=e.path)&&r.includes("?"))for(let r of k(e.path))i(e,t,r);else i(e,t)}),t}function k(e){let t=e.split("/");if(0===t.length)return[];let[r,...n]=t,i=r.endsWith("?"),s=r.replace(/\?$/,"");if(0===n.length)return i?[s,""]:[s];let a=k(n.join("/")),o=[];return o.push(...a.map(e=>""===e?s:[s,e].join("/"))),i&&o.push(...a),o.map(t=>e.startsWith("/")&&""===t?"/":t)}!function(e){e.data="data",e.deferred="deferred",e.redirect="redirect",e.error="error"}(_||(_={})),new Set(["lazy","caseSensitive","path","id","index","children"]);const $=/^:[\w-]+$/,C=3,S=2,E=1,T=10,O=-2,P=e=>"*"===e;function F(e,t){let r=e.split("/"),n=r.length;return r.some(P)&&(n+=O),t&&(n+=S),r.filter(e=>!P(e)).reduce((e,t)=>e+($.test(t)?C:""===t?E:T),n)}function L(e,t,r){void 0===r&&(r=!1);let{routesMeta:n}=e,i={},s="/",a=[];for(let e=0;e<n.length;++e){let o=n[e],l=e===n.length-1,c="/"===s?t:t.slice(s.length)||"/",d=R({path:o.relativePath,caseSensitive:o.caseSensitive,end:l},c),u=o.route;if(!d&&l&&r&&!n[n.length-1].route.index&&(d=R({path:o.relativePath,caseSensitive:o.caseSensitive,end:!1},c)),!d)return null;Object.assign(i,d.params),a.push({params:i,pathname:q([s,d.pathname]),pathnameBase:U(q([s,d.pathnameBase])),route:u}),"/"!==d.pathnameBase&&(s=q([s,d.pathnameBase]))}return a}function R(e,t){"string"==typeof e&&(e={path:e,caseSensitive:!1,end:!0});let[r,n]=function(e,t,r){void 0===t&&(t=!1),void 0===r&&(r=!0),x("*"===e||!e.endsWith("*")||e.endsWith("/*"),'Route path "'+e+'" will be treated as if it were "'+e.replace(/\*$/,"/*")+'" because the `*` character must always follow a `/` in the pattern. To get rid of this warning, please change the route path to "'+e.replace(/\*$/,"/*")+'".');let n=[],i="^"+e.replace(/\/*\*?$/,"").replace(/^\/*/,"/").replace(/[\\.*+^${}|()[\]]/g,"\\$&").replace(/\/:([\w-]+)(\?)?/g,(e,t,r)=>(n.push({paramName:t,isOptional:null!=r}),r?"/?([^\\/]+)?":"/([^\\/]+)"));return e.endsWith("*")?(n.push({paramName:"*"}),i+="*"===e||"/*"===e?"(.*)$":"(?:\\/(.+)|\\/*)$"):r?i+="\\/*$":""!==e&&"/"!==e&&(i+="(?:(?=\\/|$))"),[new RegExp(i,t?void 0:"i"),n]}(e.path,e.caseSensitive,e.end),i=t.match(r);if(!i)return null;let s=i[0],a=s.replace(/(.)\/+$/,"$1"),o=i.slice(1);return{params:n.reduce((e,t,r)=>{let{paramName:n,isOptional:i}=t;if("*"===n){let e=o[r]||"";a=s.slice(0,s.length-e.length).replace(/(.)\/+$/,"$1")}const l=o[r];return e[n]=i&&!l?void 0:(l||"").replace(/%2F/g,"/"),e},{}),pathname:s,pathnameBase:a,pattern:e}}function A(e,t){if("/"===t)return e;if(!e.toLowerCase().startsWith(t.toLowerCase()))return null;let r=t.endsWith("/")?t.length-1:t.length,n=e.charAt(r);return n&&"/"!==n?null:e.slice(r)||"/"}function M(e,t){let r=t.replace(/\/+$/,"").split("/");return e.split("/").forEach(e=>{".."===e?r.length>1&&r.pop():"."!==e&&r.push(e)}),r.length>1?r.join("/"):"/"}function I(e,t,r,n){return"Cannot include a '"+e+"' character in a manually specified `to."+t+"` field ["+JSON.stringify(n)+"].  Please separate it out to the `to."+r+'` field. Alternatively you may provide the full path as a string in <Link to="..."> and the router will parse it for you.'}function N(e,t){let r=function(e){return e.filter((e,t)=>0===t||e.route.path&&e.route.path.length>0)}(e);return t?r.map((e,t)=>t===r.length-1?e.pathname:e.pathnameBase):r.map(e=>e.pathnameBase)}function D(e,t,r,n){let i;void 0===n&&(n=!1),"string"==typeof e?i=v(e):(i=p({},e),m(!i.pathname||!i.pathname.includes("?"),I("?","pathname","search",i)),m(!i.pathname||!i.pathname.includes("#"),I("#","pathname","hash",i)),m(!i.search||!i.search.includes("#"),I("#","search","hash",i)));let s,a=""===e||""===i.pathname,o=a?"/":i.pathname;if(null==o)s=r;else{let e=t.length-1;if(!n&&o.startsWith("..")){let t=o.split("/");for(;".."===t[0];)t.shift(),e-=1;i.pathname=t.join("/")}s=e>=0?t[e]:"/"}let l=function(e,t){void 0===t&&(t="/");let r,{pathname:n,search:i="",hash:s=""}="string"==typeof e?v(e):e;return n?(n=z(n),r=n.startsWith("/")?M(n.substring(1),"/"):M(n,t)):r=t,{pathname:r,search:H(i),hash:B(s)}}(i,s),c=o&&"/"!==o&&o.endsWith("/"),d=(a||"."===o)&&r.endsWith("/");return l.pathname.endsWith("/")||!c&&!d||(l.pathname+="/"),l}const z=e=>e.replace(/\/\/+/g,"/"),q=e=>z(e.join("/")),U=e=>e.replace(/\/+$/,"").replace(/^\/*/,"/"),H=e=>e&&"?"!==e?e.startsWith("?")?e:"?"+e:"",B=e=>e&&"#"!==e?e.startsWith("#")?e:"#"+e:"";Error;const W=["post","put","patch","delete"],Q=(new Set(W),["get",...W]);function K(){return K=Object.assign?Object.assign.bind():function(e){for(var t=1;t<arguments.length;t++){var r=arguments[t];for(var n in r)({}).hasOwnProperty.call(r,n)&&(e[n]=r[n])}return e},K.apply(null,arguments)}new Set(Q),new Set([301,302,303,307,308]),new Set([307,308]),Symbol("deferred");const V=a.createContext(null),G=a.createContext(null),Z=a.createContext(null),Y=a.createContext(null),X=a.createContext({outlet:null,matches:[],isDataRoute:!1}),J=a.createContext(null);function ee(){return null!=a.useContext(Y)}function te(){return ee()||m(!1),a.useContext(Y).location}function re(e){a.useContext(Z).static||a.useLayoutEffect(e)}function ne(){let{isDataRoute:e}=a.useContext(X);return e?function(){let{router:e}=function(){let e=a.useContext(V);return e||m(!1),e}(de.UseNavigateStable),t=pe(ue.UseNavigateStable),r=a.useRef(!1);return re(()=>{r.current=!0}),a.useCallback(function(n,i){void 0===i&&(i={}),r.current&&("number"==typeof n?e.navigate(n):e.navigate(n,K({fromRouteId:t},i)))},[e,t])}():function(){ee()||m(!1);let e=a.useContext(V),{basename:t,future:r,navigator:n}=a.useContext(Z),{matches:i}=a.useContext(X),{pathname:s}=te(),o=JSON.stringify(N(i,r.v7_relativeSplatPath)),l=a.useRef(!1);return re(()=>{l.current=!0}),a.useCallback(function(r,i){if(void 0===i&&(i={}),!l.current)return;if("number"==typeof r)return void n.go(r);let a=D(r,JSON.parse(o),s,"path"===i.relative);null==e&&"/"!==t&&(a.pathname="/"===a.pathname?t:q([t,a.pathname])),(i.replace?n.replace:n.push)(a,i.state,i)},[t,n,o,s,e])}()}function ie(e,t){let{relative:r}=void 0===t?{}:t,{future:n}=a.useContext(Z),{matches:i}=a.useContext(X),{pathname:s}=te(),o=JSON.stringify(N(i,n.v7_relativeSplatPath));return a.useMemo(()=>D(e,JSON.parse(o),s,"path"===r),[e,o,s,r])}function se(e,t,r,n){ee()||m(!1);let{navigator:i}=a.useContext(Z),{matches:s}=a.useContext(X),o=s[s.length-1],l=o?o.params:{},c=(o&&o.pathname,o?o.pathnameBase:"/");o&&o.route;let d,u=te();if(t){var p;let e="string"==typeof t?v(t):t;"/"===c||(null==(p=e.pathname)?void 0:p.startsWith(c))||m(!1),d=e}else d=u;let f=d.pathname||"/",x=f;if("/"!==c){let e=c.replace(/^\//,"").split("/");x="/"+f.replace(/^\//,"").split("/").slice(e.length).join("/")}let g=w(e,{pathname:x}),y=function(e,t,r,n){var i;if(void 0===t&&(t=[]),void 0===r&&(r=null),void 0===n&&(n=null),null==e){var s;if(!r)return null;if(r.errors)e=r.matches;else{if(!(null!=(s=n)&&s.v7_partialHydration&&0===t.length&&!r.initialized&&r.matches.length>0))return null;e=r.matches}}let o=e,l=null==(i=r)?void 0:i.errors;if(null!=l){let e=o.findIndex(e=>e.route.id&&void 0!==(null==l?void 0:l[e.route.id]));e>=0||m(!1),o=o.slice(0,Math.min(o.length,e+1))}let c=!1,d=-1;if(r&&n&&n.v7_partialHydration)for(let e=0;e<o.length;e++){let t=o[e];if((t.route.HydrateFallback||t.route.hydrateFallbackElement)&&(d=e),t.route.id){let{loaderData:e,errors:n}=r,i=t.route.loader&&void 0===e[t.route.id]&&(!n||void 0===n[t.route.id]);if(t.route.lazy||i){c=!0,o=d>=0?o.slice(0,d+1):[o[0]];break}}}return o.reduceRight((e,n,i)=>{let s,u=!1,p=null,h=null;var f;r&&(s=l&&n.route.id?l[n.route.id]:void 0,p=n.route.errorElement||oe,c&&(d<0&&0===i?(he[f="route-fallback"]||(he[f]=!0),u=!0,h=null):d===i&&(u=!0,h=n.route.hydrateFallbackElement||null)));let m=t.concat(o.slice(0,i+1)),x=()=>{let t;return t=s?p:u?h:n.route.Component?a.createElement(n.route.Component,null):n.route.element?n.route.element:e,a.createElement(ce,{match:n,routeContext:{outlet:e,matches:m,isDataRoute:null!=r},children:t})};return r&&(n.route.ErrorBoundary||n.route.errorElement||0===i)?a.createElement(le,{location:r.location,revalidation:r.revalidation,component:p,error:s,children:x(),routeContext:{outlet:null,matches:m,isDataRoute:!0}}):x()},null)}(g&&g.map(e=>Object.assign({},e,{params:Object.assign({},l,e.params),pathname:q([c,i.encodeLocation?i.encodeLocation(e.pathname).pathname:e.pathname]),pathnameBase:"/"===e.pathnameBase?c:q([c,i.encodeLocation?i.encodeLocation(e.pathnameBase).pathname:e.pathnameBase])})),s,r,n);return t&&y?a.createElement(Y.Provider,{value:{location:K({pathname:"/",search:"",hash:"",state:null,key:"default"},d),navigationType:h.Pop}},y):y}function ae(){let e=function(){var e;let t=a.useContext(J),r=function(){let e=a.useContext(G);return e||m(!1),e}(ue.UseRouteError),n=pe(ue.UseRouteError);return void 0!==t?t:null==(e=r.errors)?void 0:e[n]}(),t=function(e){return null!=e&&"number"==typeof e.status&&"string"==typeof e.statusText&&"boolean"==typeof e.internal&&"data"in e}(e)?e.status+" "+e.statusText:e instanceof Error?e.message:JSON.stringify(e),r=e instanceof Error?e.stack:null,n={padding:"0.5rem",backgroundColor:"rgba(200,200,200, 0.5)"};return a.createElement(a.Fragment,null,a.createElement("h2",null,"Unexpected Application Error!"),a.createElement("h3",{style:{fontStyle:"italic"}},t),r?a.createElement("pre",{style:n},r):null,null)}const oe=a.createElement(ae,null);class le extends a.Component{constructor(e){super(e),this.state={location:e.location,revalidation:e.revalidation,error:e.error}}static getDerivedStateFromError(e){return{error:e}}static getDerivedStateFromProps(e,t){return t.location!==e.location||"idle"!==t.revalidation&&"idle"===e.revalidation?{error:e.error,location:e.location,revalidation:e.revalidation}:{error:void 0!==e.error?e.error:t.error,location:t.location,revalidation:e.revalidation||t.revalidation}}componentDidCatch(e,t){console.error("React Router caught the following error during render",e,t)}render(){return void 0!==this.state.error?a.createElement(X.Provider,{value:this.props.routeContext},a.createElement(J.Provider,{value:this.state.error,children:this.props.component})):this.props.children}}function ce(e){let{routeContext:t,match:r,children:n}=e,i=a.useContext(V);return i&&i.static&&i.staticContext&&(r.route.errorElement||r.route.ErrorBoundary)&&(i.staticContext._deepestRenderedBoundaryId=r.route.id),a.createElement(X.Provider,{value:t},n)}var de=function(e){return e.UseBlocker="useBlocker",e.UseRevalidator="useRevalidator",e.UseNavigateStable="useNavigate",e}(de||{}),ue=function(e){return e.UseBlocker="useBlocker",e.UseLoaderData="useLoaderData",e.UseActionData="useActionData",e.UseRouteError="useRouteError",e.UseNavigation="useNavigation",e.UseRouteLoaderData="useRouteLoaderData",e.UseMatches="useMatches",e.UseRevalidator="useRevalidator",e.UseNavigateStable="useNavigate",e.UseRouteId="useRouteId",e}(ue||{});function pe(e){let t=function(){let e=a.useContext(X);return e||m(!1),e}(),r=t.matches[t.matches.length-1];return r.route.id||m(!1),r.route.id}const he={};function fe(e){m(!1)}function me(e){let{basename:t="/",children:r=null,location:n,navigationType:i=h.Pop,navigator:s,static:o=!1,future:l}=e;ee()&&m(!1);let c=t.replace(/^\/*/,"/"),d=a.useMemo(()=>({basename:c,navigator:s,static:o,future:K({v7_relativeSplatPath:!1},l)}),[c,l,s,o]);"string"==typeof n&&(n=v(n));let{pathname:u="/",search:p="",hash:f="",state:x=null,key:g="default"}=n,y=a.useMemo(()=>{let e=A(u,c);return null==e?null:{location:{pathname:e,search:p,hash:f,state:x,key:g},navigationType:i}},[c,u,p,f,x,g,i]);return null==y?null:a.createElement(Z.Provider,{value:d},a.createElement(Y.Provider,{children:r,value:y}))}function xe(e){let{children:t,location:r}=e;return function(e,t){return se(e,t)}(ge(t),r)}function ge(e,t){void 0===t&&(t=[]);let r=[];return a.Children.forEach(e,(e,n)=>{if(!a.isValidElement(e))return;let i=[...t,n];if(e.type===a.Fragment)return void r.push.apply(r,ge(e.props.children,i));e.type!==fe&&m(!1),e.props.index&&e.props.children&&m(!1);let s={id:e.props.id||i.join("-"),caseSensitive:e.props.caseSensitive,element:e.props.element,Component:e.props.Component,index:e.props.index,path:e.props.path,loader:e.props.loader,action:e.props.action,errorElement:e.props.errorElement,ErrorBoundary:e.props.ErrorBoundary,hasErrorBoundary:null!=e.props.ErrorBoundary||null!=e.props.errorElement,shouldRevalidate:e.props.shouldRevalidate,handle:e.props.handle,lazy:e.props.lazy};e.props.children&&(s.children=ge(e.props.children,i)),r.push(s)}),r}a.startTransition,new Promise(()=>{}),a.Component;const ye=window.ReactDOM;function be(){return be=Object.assign?Object.assign.bind():function(e){for(var t=1;t<arguments.length;t++){var r=arguments[t];for(var n in r)({}).hasOwnProperty.call(r,n)&&(e[n]=r[n])}return e},be.apply(null,arguments)}function ve(e,t){if(null==e)return{};var r={};for(var n in e)if({}.hasOwnProperty.call(e,n)){if(-1!==t.indexOf(n))continue;r[n]=e[n]}return r}new Set(["application/x-www-form-urlencoded","multipart/form-data","text/plain"]);const _e=["onClick","relative","reloadDocument","replace","state","target","to","preventScrollReset","viewTransition"],we=["aria-current","caseSensitive","className","end","style","to","viewTransition","children"];try{window.__reactRouterVersion="6"}catch(e){}const je=a.createContext({isTransitioning:!1});new Map;const ke=a.startTransition;function $e(e){let{basename:t,children:r,future:n,window:i}=e,s=a.useRef();var o;null==s.current&&(s.current=(void 0===(o={window:i,v5Compat:!0})&&(o={}),function(e,t,r,n){void 0===n&&(n={});let{window:i=document.defaultView,v5Compat:s=!1}=n,a=i.history,o=h.Pop,l=null,c=d();function d(){return(a.state||{idx:null}).idx}function u(){o=h.Pop;let e=d(),t=null==e?null:e-c;c=e,l&&l({action:o,location:v.location,delta:t})}function x(e){let t="null"!==i.location.origin?i.location.origin:i.location.href,r="string"==typeof e?e:b(e);return r=r.replace(/ $/,"%20"),m(t,"No window.location.(origin|href) available to create URL for href: "+r),new URL(r,t)}null==c&&(c=0,a.replaceState(p({},a.state,{idx:c}),""));let v={get action(){return o},get location(){return e(i,a)},listen(e){if(l)throw new Error("A history only accepts one active listener");return i.addEventListener(f,u),l=e,()=>{i.removeEventListener(f,u),l=null}},createHref:e=>t(i,e),createURL:x,encodeLocation(e){let t=x(e);return{pathname:t.pathname,search:t.search,hash:t.hash}},push:function(e,t){o=h.Push;let n=y(v.location,e,t);r&&r(n,e),c=d()+1;let u=g(n,c),p=v.createHref(n);try{a.pushState(u,"",p)}catch(e){if(e instanceof DOMException&&"DataCloneError"===e.name)throw e;i.location.assign(p)}s&&l&&l({action:o,location:v.location,delta:1})},replace:function(e,t){o=h.Replace;let n=y(v.location,e,t);r&&r(n,e),c=d();let i=g(n,c),u=v.createHref(n);a.replaceState(i,"",u),s&&l&&l({action:o,location:v.location,delta:0})},go:e=>a.go(e)};return v}(function(e,t){let{pathname:r="/",search:n="",hash:i=""}=v(e.location.hash.substr(1));return r.startsWith("/")||r.startsWith(".")||(r="/"+r),y("",{pathname:r,search:n,hash:i},t.state&&t.state.usr||null,t.state&&t.state.key||"default")},function(e,t){let r=e.document.querySelector("base"),n="";if(r&&r.getAttribute("href")){let t=e.location.href,r=t.indexOf("#");n=-1===r?t:t.slice(0,r)}return n+"#"+("string"==typeof t?t:b(t))},function(e,t){x("/"===e.pathname.charAt(0),"relative pathnames are not supported in hash history.push("+JSON.stringify(t)+")")},o)));let l=s.current,[c,d]=a.useState({action:l.action,location:l.location}),{v7_startTransition:u}=n||{},_=a.useCallback(e=>{u&&ke?ke(()=>d(e)):d(e)},[d,u]);return a.useLayoutEffect(()=>l.listen(_),[l,_]),a.useEffect(()=>{return null==(e=n)||e.v7_startTransition,void 0===(null==e?void 0:e.v7_relativeSplatPath)&&(!t||t.v7_relativeSplatPath),void(t&&(t.v7_fetcherPersist,t.v7_normalizeFormMethod,t.v7_partialHydration,t.v7_skipActionErrorRevalidation));var e,t},[n]),a.createElement(me,{basename:t,children:r,location:c.location,navigationType:c.action,navigator:l,future:n})}ye.flushSync,a.useId;const Ce="undefined"!=typeof window&&void 0!==window.document&&void 0!==window.document.createElement,Se=/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i,Ee=a.forwardRef(function(e,t){let r,{onClick:n,relative:i,reloadDocument:s,replace:o,state:l,target:c,to:d,preventScrollReset:u,viewTransition:p}=e,h=ve(e,_e),{basename:f}=a.useContext(Z),x=!1;if("string"==typeof d&&Se.test(d)&&(r=d,Ce))try{let e=new URL(window.location.href),t=d.startsWith("//")?new URL(e.protocol+d):new URL(d),r=A(t.pathname,f);t.origin===e.origin&&null!=r?d=r+t.search+t.hash:x=!0}catch(e){}let g=function(e,t){let{relative:r}=void 0===t?{}:t;ee()||m(!1);let{basename:n,navigator:i}=a.useContext(Z),{hash:s,pathname:o,search:l}=ie(e,{relative:r}),c=o;return"/"!==n&&(c="/"===o?n:q([n,o])),i.createHref({pathname:c,search:l,hash:s})}(d,{relative:i}),y=function(e,t){let{target:r,replace:n,state:i,preventScrollReset:s,relative:o,viewTransition:l}=void 0===t?{}:t,c=ne(),d=te(),u=ie(e,{relative:o});return a.useCallback(t=>{if(function(e,t){return!(0!==e.button||t&&"_self"!==t||function(e){return!!(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)}(e))}(t,r)){t.preventDefault();let r=void 0!==n?n:b(d)===b(u);c(e,{replace:r,state:i,preventScrollReset:s,relative:o,viewTransition:l})}},[d,c,u,n,i,r,e,s,o,l])}(d,{replace:o,state:l,target:c,preventScrollReset:u,relative:i,viewTransition:p});return a.createElement("a",be({},h,{href:r||g,onClick:x||s?n:function(e){n&&n(e),e.defaultPrevented||y(e)},ref:t,target:c}))}),Te=a.forwardRef(function(e,t){let{"aria-current":r="page",caseSensitive:n=!1,className:i="",end:s=!1,style:o,to:l,viewTransition:c,children:d}=e,u=ve(e,we),p=ie(l,{relative:u.relative}),h=te(),f=a.useContext(G),{navigator:x,basename:g}=a.useContext(Z),y=null!=f&&function(e,t){void 0===t&&(t={});let r=a.useContext(je);null==r&&m(!1);let{basename:n}=function(){let e=a.useContext(V);return e||m(!1),e}(Oe.useViewTransitionState),i=ie(e,{relative:t.relative});if(!r.isTransitioning)return!1;let s=A(r.currentLocation.pathname,n)||r.currentLocation.pathname,o=A(r.nextLocation.pathname,n)||r.nextLocation.pathname;return null!=R(i.pathname,o)||null!=R(i.pathname,s)}(p)&&!0===c,b=x.encodeLocation?x.encodeLocation(p).pathname:p.pathname,v=h.pathname,_=f&&f.navigation&&f.navigation.location?f.navigation.location.pathname:null;n||(v=v.toLowerCase(),_=_?_.toLowerCase():null,b=b.toLowerCase()),_&&g&&(_=A(_,g)||_);const w="/"!==b&&b.endsWith("/")?b.length-1:b.length;let j,k=v===b||!s&&v.startsWith(b)&&"/"===v.charAt(w),$=null!=_&&(_===b||!s&&_.startsWith(b)&&"/"===_.charAt(b.length)),C={isActive:k,isPending:$,isTransitioning:y},S=k?r:void 0;j="function"==typeof i?i(C):[i,k?"active":null,$?"pending":null,y?"transitioning":null].filter(Boolean).join(" ");let E="function"==typeof o?o(C):o;return a.createElement(Ee,be({},u,{"aria-current":S,className:j,ref:t,style:E,to:l,viewTransition:c}),"function"==typeof d?d(C):d)});var Oe,Pe;function Fe(e){var t,r,n="";if("string"==typeof e||"number"==typeof e)n+=e;else if("object"==typeof e)if(Array.isArray(e)){var i=e.length;for(t=0;t<i;t++)e[t]&&(r=Fe(e[t]))&&(n&&(n+=" "),n+=r)}else for(r in e)e[r]&&(n&&(n+=" "),n+=r);return n}(function(e){e.UseScrollRestoration="useScrollRestoration",e.UseSubmit="useSubmit",e.UseSubmitFetcher="useSubmitFetcher",e.UseFetcher="useFetcher",e.useViewTransitionState="useViewTransitionState"})(Oe||(Oe={})),function(e){e.UseFetcher="useFetcher",e.UseFetchers="useFetchers",e.UseScrollRestoration="useScrollRestoration"}(Pe||(Pe={}));const Le=function(){for(var e,t,r=0,n="",i=arguments.length;r<i;r++)(e=arguments[r])&&(t=Fe(e))&&(n&&(n+=" "),n+=t);return n},Re=e=>"number"==typeof e&&!isNaN(e),Ae=e=>"string"==typeof e,Me=e=>"function"==typeof e,Ie=e=>Ae(e)||Me(e)?e:null,Ne=e=>(0,a.isValidElement)(e)||Ae(e)||Me(e)||Re(e);function De(e){let{enter:t,exit:r,appendPosition:n=!1,collapse:i=!0,collapseDuration:s=300}=e;return function(e){let{children:o,position:l,preventExitTransition:c,done:d,nodeRef:u,isIn:p,playToast:h}=e;const f=n?`${t}--${l}`:t,m=n?`${r}--${l}`:r,x=(0,a.useRef)(0);return(0,a.useLayoutEffect)(()=>{const e=u.current,t=f.split(" "),r=n=>{n.target===u.current&&(h(),e.removeEventListener("animationend",r),e.removeEventListener("animationcancel",r),0===x.current&&"animationcancel"!==n.type&&e.classList.remove(...t))};e.classList.add(...t),e.addEventListener("animationend",r),e.addEventListener("animationcancel",r)},[]),(0,a.useEffect)(()=>{const e=u.current,t=()=>{e.removeEventListener("animationend",t),i?function(e,t,r){void 0===r&&(r=300);const{scrollHeight:n,style:i}=e;requestAnimationFrame(()=>{i.minHeight="initial",i.height=n+"px",i.transition=`all ${r}ms`,requestAnimationFrame(()=>{i.height="0",i.padding="0",i.margin="0",setTimeout(t,r)})})}(e,d,s):d()};p||(c?t():(x.current=1,e.className+=` ${m}`,e.addEventListener("animationend",t)))},[p]),a.createElement(a.Fragment,null,o)}}function ze(e,t){return null!=e?{content:e.content,containerId:e.props.containerId,id:e.props.toastId,theme:e.props.theme,type:e.props.type,data:e.props.data||{},isLoading:e.props.isLoading,icon:e.props.icon,status:t}:{}}const qe=new Map;let Ue=[];const He=new Set,Be=e=>He.forEach(t=>t(e)),We=()=>qe.size>0;function Qe(e,t){var r;if(t)return!(null==(r=qe.get(t))||!r.isToastActive(e));let n=!1;return qe.forEach(t=>{t.isToastActive(e)&&(n=!0)}),n}function Ke(e,t){Ne(e)&&(We()||Ue.push({content:e,options:t}),qe.forEach(r=>{r.buildToast(e,t)}))}function Ve(e,t){qe.forEach(r=>{null!=t&&null!=t&&t.containerId?(null==t?void 0:t.containerId)===r.id&&r.toggle(e,null==t?void 0:t.id):r.toggle(e,null==t?void 0:t.id)})}function Ge(e){const{subscribe:t,getSnapshot:r,setProps:n}=(0,a.useRef)(function(e){const t=e.containerId||1;return{subscribe(r){const n=function(e,t,r){let n=1,i=0,s=[],o=[],l=[],c=t;const d=new Map,u=new Set,p=()=>{l=Array.from(d.values()),u.forEach(e=>e())},h=e=>{o=null==e?[]:o.filter(t=>t!==e),p()},f=e=>{const{toastId:t,onOpen:n,updateId:i,children:s}=e.props,l=null==i;e.staleId&&d.delete(e.staleId),d.set(t,e),o=[...o,e.props.toastId].filter(t=>t!==e.staleId),p(),r(ze(e,l?"added":"updated")),l&&Me(n)&&n((0,a.isValidElement)(s)&&s.props)};return{id:e,props:c,observe:e=>(u.add(e),()=>u.delete(e)),toggle:(e,t)=>{d.forEach(r=>{null!=t&&t!==r.props.toastId||Me(r.toggle)&&r.toggle(e)})},removeToast:h,toasts:d,clearQueue:()=>{i-=s.length,s=[]},buildToast:(t,o)=>{if((t=>{let{containerId:r,toastId:n,updateId:i}=t;const s=r?r!==e:1!==e,a=d.has(n)&&null==i;return s||a})(o))return;const{toastId:l,updateId:u,data:m,staleId:x,delay:g}=o,y=()=>{h(l)},b=null==u;b&&i++;const v={...c,style:c.toastStyle,key:n++,...Object.fromEntries(Object.entries(o).filter(e=>{let[t,r]=e;return null!=r})),toastId:l,updateId:u,data:m,closeToast:y,isIn:!1,className:Ie(o.className||c.toastClassName),bodyClassName:Ie(o.bodyClassName||c.bodyClassName),progressClassName:Ie(o.progressClassName||c.progressClassName),autoClose:!o.isLoading&&(_=o.autoClose,w=c.autoClose,!1===_||Re(_)&&_>0?_:w),deleteToast(){const e=d.get(l),{onClose:t,children:n}=e.props;Me(t)&&t((0,a.isValidElement)(n)&&n.props),r(ze(e,"removed")),d.delete(l),i--,i<0&&(i=0),s.length>0?f(s.shift()):p()}};var _,w;v.closeButton=c.closeButton,!1===o.closeButton||Ne(o.closeButton)?v.closeButton=o.closeButton:!0===o.closeButton&&(v.closeButton=!Ne(c.closeButton)||c.closeButton);let j=t;(0,a.isValidElement)(t)&&!Ae(t.type)?j=(0,a.cloneElement)(t,{closeToast:y,toastProps:v,data:m}):Me(t)&&(j=t({closeToast:y,toastProps:v,data:m}));const k={content:j,props:v,staleId:x};c.limit&&c.limit>0&&i>c.limit&&b?s.push(k):Re(g)?setTimeout(()=>{f(k)},g):f(k)},setProps(e){c=e},setToggle:(e,t)=>{d.get(e).toggle=t},isToastActive:e=>o.some(t=>t===e),getSnapshot:()=>l}}(t,e,Be);qe.set(t,n);const i=n.observe(r);return Ue.forEach(e=>Ke(e.content,e.options)),Ue=[],()=>{i(),qe.delete(t)}},setProps(e){var r;null==(r=qe.get(t))||r.setProps(e)},getSnapshot(){var e;return null==(e=qe.get(t))?void 0:e.getSnapshot()}}}(e)).current;n(e);const i=(0,a.useSyncExternalStore)(t,r,r);return{getToastToRender:function(t){if(!i)return[];const r=new Map;return e.newestOnTop&&i.reverse(),i.forEach(e=>{const{position:t}=e.props;r.has(t)||r.set(t,[]),r.get(t).push(e)}),Array.from(r,e=>t(e[0],e[1]))},isToastActive:Qe,count:null==i?void 0:i.length}}function Ze(e){const[t,r]=(0,a.useState)(!1),[n,i]=(0,a.useState)(!1),s=(0,a.useRef)(null),o=(0,a.useRef)({start:0,delta:0,removalDistance:0,canCloseOnClick:!0,canDrag:!1,didMove:!1}).current,{autoClose:l,pauseOnHover:c,closeToast:d,onClick:u,closeOnClick:p}=e;var h,f;function m(){r(!0)}function x(){r(!1)}function g(r){const n=s.current;o.canDrag&&n&&(o.didMove=!0,t&&x(),o.delta="x"===e.draggableDirection?r.clientX-o.start:r.clientY-o.start,o.start!==r.clientX&&(o.canCloseOnClick=!1),n.style.transform=`translate3d(${"x"===e.draggableDirection?`${o.delta}px, var(--y)`:`0, calc(${o.delta}px + var(--y))`},0)`,n.style.opacity=""+(1-Math.abs(o.delta/o.removalDistance)))}function y(){document.removeEventListener("pointermove",g),document.removeEventListener("pointerup",y);const t=s.current;if(o.canDrag&&o.didMove&&t){if(o.canDrag=!1,Math.abs(o.delta)>o.removalDistance)return i(!0),e.closeToast(),void e.collapseAll();t.style.transition="transform 0.2s, opacity 0.2s",t.style.removeProperty("transform"),t.style.removeProperty("opacity")}}null==(f=qe.get((h={id:e.toastId,containerId:e.containerId,fn:r}).containerId||1))||f.setToggle(h.id,h.fn),(0,a.useEffect)(()=>{if(e.pauseOnFocusLoss)return document.hasFocus()||x(),window.addEventListener("focus",m),window.addEventListener("blur",x),()=>{window.removeEventListener("focus",m),window.removeEventListener("blur",x)}},[e.pauseOnFocusLoss]);const b={onPointerDown:function(t){if(!0===e.draggable||e.draggable===t.pointerType){o.didMove=!1,document.addEventListener("pointermove",g),document.addEventListener("pointerup",y);const r=s.current;o.canCloseOnClick=!0,o.canDrag=!0,r.style.transition="none","x"===e.draggableDirection?(o.start=t.clientX,o.removalDistance=r.offsetWidth*(e.draggablePercent/100)):(o.start=t.clientY,o.removalDistance=r.offsetHeight*(80===e.draggablePercent?1.5*e.draggablePercent:e.draggablePercent)/100)}},onPointerUp:function(t){const{top:r,bottom:n,left:i,right:a}=s.current.getBoundingClientRect();"touchend"!==t.nativeEvent.type&&e.pauseOnHover&&t.clientX>=i&&t.clientX<=a&&t.clientY>=r&&t.clientY<=n?x():m()}};return l&&c&&(b.onMouseEnter=x,e.stacked||(b.onMouseLeave=m)),p&&(b.onClick=e=>{u&&u(e),o.canCloseOnClick&&d()}),{playToast:m,pauseToast:x,isRunning:t,preventExitTransition:n,toastRef:s,eventHandlers:b}}function Ye(e){let{delay:t,isRunning:r,closeToast:n,type:i="default",hide:s,className:o,style:l,controlledProgress:c,progress:d,rtl:u,isIn:p,theme:h}=e;const f=s||c&&0===d,m={...l,animationDuration:`${t}ms`,animationPlayState:r?"running":"paused"};c&&(m.transform=`scaleX(${d})`);const x=Le("Toastify__progress-bar",c?"Toastify__progress-bar--controlled":"Toastify__progress-bar--animated",`Toastify__progress-bar-theme--${h}`,`Toastify__progress-bar--${i}`,{"Toastify__progress-bar--rtl":u}),g=Me(o)?o({rtl:u,type:i,defaultClassName:x}):Le(x,o),y={[c&&d>=1?"onTransitionEnd":"onAnimationEnd"]:c&&d<1?null:()=>{p&&n()}};return a.createElement("div",{className:"Toastify__progress-bar--wrp","data-hidden":f},a.createElement("div",{className:`Toastify__progress-bar--bg Toastify__progress-bar-theme--${h} Toastify__progress-bar--${i}`}),a.createElement("div",{role:"progressbar","aria-hidden":f?"true":"false","aria-label":"notification timer",className:g,style:m,...y}))}let Xe=1;const Je=()=>""+Xe++;function et(e){return e&&(Ae(e.toastId)||Re(e.toastId))?e.toastId:Je()}function tt(e,t){return Ke(e,t),t.toastId}function rt(e,t){return{...t,type:t&&t.type||e,toastId:et(t)}}function nt(e){return(t,r)=>tt(t,rt(e,r))}function it(e,t){return tt(e,rt("default",t))}it.loading=(e,t)=>tt(e,rt("default",{isLoading:!0,autoClose:!1,closeOnClick:!1,closeButton:!1,draggable:!1,...t})),it.promise=function(e,t,r){let n,{pending:i,error:s,success:a}=t;i&&(n=Ae(i)?it.loading(i,r):it.loading(i.render,{...r,...i}));const o={isLoading:null,autoClose:null,closeOnClick:null,closeButton:null,draggable:null},l=(e,t,i)=>{if(null==t)return void it.dismiss(n);const s={type:e,...o,...r,data:i},a=Ae(t)?{render:t}:t;return n?it.update(n,{...s,...a}):it(a.render,{...s,...a}),i},c=Me(e)?e():e;return c.then(e=>l("success",a,e)).catch(e=>l("error",s,e)),c},it.success=nt("success"),it.info=nt("info"),it.error=nt("error"),it.warning=nt("warning"),it.warn=it.warning,it.dark=(e,t)=>tt(e,rt("default",{theme:"dark",...t})),it.dismiss=function(e){!function(e){var t;if(We()){if(null==e||Ae(t=e)||Re(t))qe.forEach(t=>{t.removeToast(e)});else if(e&&("containerId"in e||"id"in e)){const t=qe.get(e.containerId);t?t.removeToast(e.id):qe.forEach(t=>{t.removeToast(e.id)})}}else Ue=Ue.filter(t=>null!=e&&t.options.toastId!==e)}(e)},it.clearWaitingQueue=function(e){void 0===e&&(e={}),qe.forEach(t=>{!t.props.limit||e.containerId&&t.id!==e.containerId||t.clearQueue()})},it.isActive=Qe,it.update=function(e,t){void 0===t&&(t={});const r=((e,t)=>{var r;let{containerId:n}=t;return null==(r=qe.get(n||1))?void 0:r.toasts.get(e)})(e,t);if(r){const{props:n,content:i}=r,s={delay:100,...n,...t,toastId:t.toastId||e,updateId:Je()};s.toastId!==e&&(s.staleId=e);const a=s.render||i;delete s.render,tt(a,s)}},it.done=e=>{it.update(e,{progress:1})},it.onChange=function(e){return He.add(e),()=>{He.delete(e)}},it.play=e=>Ve(!0,e),it.pause=e=>Ve(!1,e);const st="undefined"!=typeof window?a.useLayoutEffect:a.useEffect,at=e=>{let{theme:t,type:r,isLoading:n,...i}=e;return a.createElement("svg",{viewBox:"0 0 24 24",width:"100%",height:"100%",fill:"colored"===t?"currentColor":`var(--toastify-icon-color-${r})`,...i})},ot={info:function(e){return a.createElement(at,{...e},a.createElement("path",{d:"M12 0a12 12 0 1012 12A12.013 12.013 0 0012 0zm.25 5a1.5 1.5 0 11-1.5 1.5 1.5 1.5 0 011.5-1.5zm2.25 13.5h-4a1 1 0 010-2h.75a.25.25 0 00.25-.25v-4.5a.25.25 0 00-.25-.25h-.75a1 1 0 010-2h1a2 2 0 012 2v4.75a.25.25 0 00.25.25h.75a1 1 0 110 2z"}))},warning:function(e){return a.createElement(at,{...e},a.createElement("path",{d:"M23.32 17.191L15.438 2.184C14.728.833 13.416 0 11.996 0c-1.42 0-2.733.833-3.443 2.184L.533 17.448a4.744 4.744 0 000 4.368C1.243 23.167 2.555 24 3.975 24h16.05C22.22 24 24 22.044 24 19.632c0-.904-.251-1.746-.68-2.44zm-9.622 1.46c0 1.033-.724 1.823-1.698 1.823s-1.698-.79-1.698-1.822v-.043c0-1.028.724-1.822 1.698-1.822s1.698.79 1.698 1.822v.043zm.039-12.285l-.84 8.06c-.057.581-.408.943-.897.943-.49 0-.84-.367-.896-.942l-.84-8.065c-.057-.624.25-1.095.779-1.095h1.91c.528.005.84.476.784 1.1z"}))},success:function(e){return a.createElement(at,{...e},a.createElement("path",{d:"M12 0a12 12 0 1012 12A12.014 12.014 0 0012 0zm6.927 8.2l-6.845 9.289a1.011 1.011 0 01-1.43.188l-4.888-3.908a1 1 0 111.25-1.562l4.076 3.261 6.227-8.451a1 1 0 111.61 1.183z"}))},error:function(e){return a.createElement(at,{...e},a.createElement("path",{d:"M11.983 0a12.206 12.206 0 00-8.51 3.653A11.8 11.8 0 000 12.207 11.779 11.779 0 0011.8 24h.214A12.111 12.111 0 0024 11.791 11.766 11.766 0 0011.983 0zM10.5 16.542a1.476 1.476 0 011.449-1.53h.027a1.527 1.527 0 011.523 1.47 1.475 1.475 0 01-1.449 1.53h-.027a1.529 1.529 0 01-1.523-1.47zM11 12.5v-6a1 1 0 012 0v6a1 1 0 11-2 0z"}))},spinner:function(){return a.createElement("div",{className:"Toastify__spinner"})}},lt=e=>{const{isRunning:t,preventExitTransition:r,toastRef:n,eventHandlers:i,playToast:s}=Ze(e),{closeButton:o,children:l,autoClose:c,onClick:d,type:u,hideProgressBar:p,closeToast:h,transition:f,position:m,className:x,style:g,bodyClassName:y,bodyStyle:b,progressClassName:v,progressStyle:_,updateId:w,role:j,progress:k,rtl:$,toastId:C,deleteToast:S,isIn:E,isLoading:T,closeOnClick:O,theme:P}=e,F=Le("Toastify__toast",`Toastify__toast-theme--${P}`,`Toastify__toast--${u}`,{"Toastify__toast--rtl":$},{"Toastify__toast--close-on-click":O}),L=Me(x)?x({rtl:$,position:m,type:u,defaultClassName:F}):Le(F,x),R=function(e){let{theme:t,type:r,isLoading:n,icon:i}=e,s=null;const o={theme:t,type:r};return!1===i||(Me(i)?s=i({...o,isLoading:n}):(0,a.isValidElement)(i)?s=(0,a.cloneElement)(i,o):n?s=ot.spinner():(e=>e in ot)(r)&&(s=ot[r](o))),s}(e),A=!!k||!c,M={closeToast:h,type:u,theme:P};let I=null;return!1===o||(I=Me(o)?o(M):(0,a.isValidElement)(o)?(0,a.cloneElement)(o,M):function(e){let{closeToast:t,theme:r,ariaLabel:n="close"}=e;return a.createElement("button",{className:`Toastify__close-button Toastify__close-button--${r}`,type:"button",onClick:e=>{e.stopPropagation(),t(e)},"aria-label":n},a.createElement("svg",{"aria-hidden":"true",viewBox:"0 0 14 16"},a.createElement("path",{fillRule:"evenodd",d:"M7.71 8.23l3.75 3.75-1.48 1.48-3.75-3.75-3.75 3.75L1 11.98l3.75-3.75L1 4.48 2.48 3l3.75 3.75L9.98 3l1.48 1.48-3.75 3.75z"})))}(M)),a.createElement(f,{isIn:E,done:S,position:m,preventExitTransition:r,nodeRef:n,playToast:s},a.createElement("div",{id:C,onClick:d,"data-in":E,className:L,...i,style:g,ref:n},a.createElement("div",{...E&&{role:j},className:Me(y)?y({type:u}):Le("Toastify__toast-body",y),style:b},null!=R&&a.createElement("div",{className:Le("Toastify__toast-icon",{"Toastify--animate-icon Toastify__zoom-enter":!T})},R),a.createElement("div",null,l)),I,a.createElement(Ye,{...w&&!A?{key:`pb-${w}`}:{},rtl:$,theme:P,delay:c,isRunning:t,isIn:E,closeToast:h,hide:p,type:u,style:_,className:v,controlledProgress:A,progress:k||0})))},ct=function(e,t){return void 0===t&&(t=!1),{enter:`Toastify--animate Toastify__${e}-enter`,exit:`Toastify--animate Toastify__${e}-exit`,appendPosition:t}},dt=De(ct("bounce",!0)),ut=(De(ct("slide",!0)),De(ct("zoom")),De(ct("flip")),{position:"top-right",transition:dt,autoClose:5e3,closeButton:!0,pauseOnHover:!0,pauseOnFocusLoss:!0,draggable:"touch",draggablePercent:80,draggableDirection:"x",role:"alert",theme:"light"});function pt(e){let t={...ut,...e};const r=e.stacked,[n,i]=(0,a.useState)(!0),s=(0,a.useRef)(null),{getToastToRender:o,isToastActive:l,count:c}=Ge(t),{className:d,style:u,rtl:p,containerId:h}=t;function f(e){const t=Le("Toastify__toast-container",`Toastify__toast-container--${e}`,{"Toastify__toast-container--rtl":p});return Me(d)?d({position:e,rtl:p,defaultClassName:t}):Le(t,Ie(d))}function m(){r&&(i(!0),it.play())}return st(()=>{if(r){var e;const r=s.current.querySelectorAll('[data-in="true"]'),i=12,a=null==(e=t.position)?void 0:e.includes("top");let o=0,l=0;Array.from(r).reverse().forEach((e,t)=>{const r=e;r.classList.add("Toastify__toast--stacked"),t>0&&(r.dataset.collapsed=`${n}`),r.dataset.pos||(r.dataset.pos=a?"top":"bot");const s=o*(n?.2:1)+(n?0:i*t);r.style.setProperty("--y",`${a?s:-1*s}px`),r.style.setProperty("--g",`${i}`),r.style.setProperty("--s",""+(1-(n?l:0))),o+=r.offsetHeight,l+=.025})}},[n,c,r]),a.createElement("div",{ref:s,className:"Toastify",id:h,onMouseEnter:()=>{r&&(i(!1),it.pause())},onMouseLeave:m},o((e,t)=>{const n=t.length?{...u}:{...u,pointerEvents:"none"};return a.createElement("div",{className:f(e),style:n,key:`container-${e}`},t.map(e=>{let{content:t,props:n}=e;return a.createElement(lt,{...n,stacked:r,collapseAll:m,isIn:l(n.toastId,n.containerId),style:n.style,key:`toast-${n.key}`},t)}))}))}function ht(){return ht=Object.assign?Object.assign.bind():function(e){for(var t=1;t<arguments.length;t++){var r=arguments[t];for(var n in r)({}).hasOwnProperty.call(r,n)&&(e[n]=r[n])}return e},ht.apply(null,arguments)}var ft=function(){function e(e){var t=this;this._insertTag=function(e){var r;r=0===t.tags.length?t.insertionPoint?t.insertionPoint.nextSibling:t.prepend?t.container.firstChild:t.before:t.tags[t.tags.length-1].nextSibling,t.container.insertBefore(e,r),t.tags.push(e)},this.isSpeedy=void 0===e.speedy||e.speedy,this.tags=[],this.ctr=0,this.nonce=e.nonce,this.key=e.key,this.container=e.container,this.prepend=e.prepend,this.insertionPoint=e.insertionPoint,this.before=null}var t=e.prototype;return t.hydrate=function(e){e.forEach(this._insertTag)},t.insert=function(e){this.ctr%(this.isSpeedy?65e3:1)==0&&this._insertTag(function(e){var t=document.createElement("style");return t.setAttribute("data-emotion",e.key),void 0!==e.nonce&&t.setAttribute("nonce",e.nonce),t.appendChild(document.createTextNode("")),t.setAttribute("data-s",""),t}(this));var t=this.tags[this.tags.length-1];if(this.isSpeedy){var r=function(e){if(e.sheet)return e.sheet;for(var t=0;t<document.styleSheets.length;t++)if(document.styleSheets[t].ownerNode===e)return document.styleSheets[t]}(t);try{r.insertRule(e,r.cssRules.length)}catch(e){}}else t.appendChild(document.createTextNode(e));this.ctr++},t.flush=function(){this.tags.forEach(function(e){var t;return null==(t=e.parentNode)?void 0:t.removeChild(e)}),this.tags=[],this.ctr=0},e}(),mt=Math.abs,xt=String.fromCharCode,gt=Object.assign;function yt(e){return e.trim()}function bt(e,t,r){return e.replace(t,r)}function vt(e,t){return e.indexOf(t)}function _t(e,t){return 0|e.charCodeAt(t)}function wt(e,t,r){return e.slice(t,r)}function jt(e){return e.length}function kt(e){return e.length}function $t(e,t){return t.push(e),e}var Ct=1,St=1,Et=0,Tt=0,Ot=0,Pt="";function Ft(e,t,r,n,i,s,a){return{value:e,root:t,parent:r,type:n,props:i,children:s,line:Ct,column:St,length:a,return:""}}function Lt(e,t){return gt(Ft("",null,null,"",null,null,0),e,{length:-e.length},t)}function Rt(){return Ot=Tt>0?_t(Pt,--Tt):0,St--,10===Ot&&(St=1,Ct--),Ot}function At(){return Ot=Tt<Et?_t(Pt,Tt++):0,St++,10===Ot&&(St=1,Ct++),Ot}function Mt(){return _t(Pt,Tt)}function It(){return Tt}function Nt(e,t){return wt(Pt,e,t)}function Dt(e){switch(e){case 0:case 9:case 10:case 13:case 32:return 5;case 33:case 43:case 44:case 47:case 62:case 64:case 126:case 59:case 123:case 125:return 4;case 58:return 3;case 34:case 39:case 40:case 91:return 2;case 41:case 93:return 1}return 0}function zt(e){return Ct=St=1,Et=jt(Pt=e),Tt=0,[]}function qt(e){return Pt="",e}function Ut(e){return yt(Nt(Tt-1,Wt(91===e?e+2:40===e?e+1:e)))}function Ht(e){for(;(Ot=Mt())&&Ot<33;)At();return Dt(e)>2||Dt(Ot)>3?"":" "}function Bt(e,t){for(;--t&&At()&&!(Ot<48||Ot>102||Ot>57&&Ot<65||Ot>70&&Ot<97););return Nt(e,It()+(t<6&&32==Mt()&&32==At()))}function Wt(e){for(;At();)switch(Ot){case e:return Tt;case 34:case 39:34!==e&&39!==e&&Wt(Ot);break;case 40:41===e&&Wt(e);break;case 92:At()}return Tt}function Qt(e,t){for(;At()&&e+Ot!==57&&(e+Ot!==84||47!==Mt()););return"/*"+Nt(t,Tt-1)+"*"+xt(47===e?e:At())}function Kt(e){for(;!Dt(Mt());)At();return Nt(e,Tt)}var Vt="-ms-",Gt="-moz-",Zt="-webkit-",Yt="comm",Xt="rule",Jt="decl",er="@keyframes";function tr(e,t){for(var r="",n=kt(e),i=0;i<n;i++)r+=t(e[i],i,e,t)||"";return r}function rr(e,t,r,n){switch(e.type){case"@layer":if(e.children.length)break;case"@import":case Jt:return e.return=e.return||e.value;case Yt:return"";case er:return e.return=e.value+"{"+tr(e.children,n)+"}";case Xt:e.value=e.props.join(",")}return jt(r=tr(e.children,n))?e.return=e.value+"{"+r+"}":""}function nr(e){return qt(ir("",null,null,null,[""],e=zt(e),0,[0],e))}function ir(e,t,r,n,i,s,a,o,l){for(var c=0,d=0,u=a,p=0,h=0,f=0,m=1,x=1,g=1,y=0,b="",v=i,_=s,w=n,j=b;x;)switch(f=y,y=At()){case 40:if(108!=f&&58==_t(j,u-1)){-1!=vt(j+=bt(Ut(y),"&","&\f"),"&\f")&&(g=-1);break}case 34:case 39:case 91:j+=Ut(y);break;case 9:case 10:case 13:case 32:j+=Ht(f);break;case 92:j+=Bt(It()-1,7);continue;case 47:switch(Mt()){case 42:case 47:$t(ar(Qt(At(),It()),t,r),l);break;default:j+="/"}break;case 123*m:o[c++]=jt(j)*g;case 125*m:case 59:case 0:switch(y){case 0:case 125:x=0;case 59+d:-1==g&&(j=bt(j,/\f/g,"")),h>0&&jt(j)-u&&$t(h>32?or(j+";",n,r,u-1):or(bt(j," ","")+";",n,r,u-2),l);break;case 59:j+=";";default:if($t(w=sr(j,t,r,c,d,i,o,b,v=[],_=[],u),s),123===y)if(0===d)ir(j,t,w,w,v,s,u,o,_);else switch(99===p&&110===_t(j,3)?100:p){case 100:case 108:case 109:case 115:ir(e,w,w,n&&$t(sr(e,w,w,0,0,i,o,b,i,v=[],u),_),i,_,u,o,n?v:_);break;default:ir(j,w,w,w,[""],_,0,o,_)}}c=d=h=0,m=g=1,b=j="",u=a;break;case 58:u=1+jt(j),h=f;default:if(m<1)if(123==y)--m;else if(125==y&&0==m++&&125==Rt())continue;switch(j+=xt(y),y*m){case 38:g=d>0?1:(j+="\f",-1);break;case 44:o[c++]=(jt(j)-1)*g,g=1;break;case 64:45===Mt()&&(j+=Ut(At())),p=Mt(),d=u=jt(b=j+=Kt(It())),y++;break;case 45:45===f&&2==jt(j)&&(m=0)}}return s}function sr(e,t,r,n,i,s,a,o,l,c,d){for(var u=i-1,p=0===i?s:[""],h=kt(p),f=0,m=0,x=0;f<n;++f)for(var g=0,y=wt(e,u+1,u=mt(m=a[f])),b=e;g<h;++g)(b=yt(m>0?p[g]+" "+y:bt(y,/&\f/g,p[g])))&&(l[x++]=b);return Ft(e,t,r,0===i?Xt:o,l,c,d)}function ar(e,t,r){return Ft(e,t,r,Yt,xt(Ot),wt(e,2,-2),0)}function or(e,t,r,n){return Ft(e,t,r,Jt,wt(e,0,n),wt(e,n+1,-1),n)}var lr=function(e,t,r){for(var n=0,i=0;n=i,i=Mt(),38===n&&12===i&&(t[r]=1),!Dt(i);)At();return Nt(e,Tt)},cr=new WeakMap,dr=function(e){if("rule"===e.type&&e.parent&&!(e.length<1)){for(var t=e.value,r=e.parent,n=e.column===r.column&&e.line===r.line;"rule"!==r.type;)if(!(r=r.parent))return;if((1!==e.props.length||58===t.charCodeAt(0)||cr.get(r))&&!n){cr.set(e,!0);for(var i=[],s=function(e,t){return qt(function(e,t){var r=-1,n=44;do{switch(Dt(n)){case 0:38===n&&12===Mt()&&(t[r]=1),e[r]+=lr(Tt-1,t,r);break;case 2:e[r]+=Ut(n);break;case 4:if(44===n){e[++r]=58===Mt()?"&\f":"",t[r]=e[r].length;break}default:e[r]+=xt(n)}}while(n=At());return e}(zt(e),t))}(t,i),a=r.props,o=0,l=0;o<s.length;o++)for(var c=0;c<a.length;c++,l++)e.props[l]=i[o]?s[o].replace(/&\f/g,a[c]):a[c]+" "+s[o]}}},ur=function(e){if("decl"===e.type){var t=e.value;108===t.charCodeAt(0)&&98===t.charCodeAt(2)&&(e.return="",e.value="")}};function pr(e,t){switch(function(e,t){return 45^_t(e,0)?(((t<<2^_t(e,0))<<2^_t(e,1))<<2^_t(e,2))<<2^_t(e,3):0}(e,t)){case 5103:return Zt+"print-"+e+e;case 5737:case 4201:case 3177:case 3433:case 1641:case 4457:case 2921:case 5572:case 6356:case 5844:case 3191:case 6645:case 3005:case 6391:case 5879:case 5623:case 6135:case 4599:case 4855:case 4215:case 6389:case 5109:case 5365:case 5621:case 3829:return Zt+e+e;case 5349:case 4246:case 4810:case 6968:case 2756:return Zt+e+Gt+e+Vt+e+e;case 6828:case 4268:return Zt+e+Vt+e+e;case 6165:return Zt+e+Vt+"flex-"+e+e;case 5187:return Zt+e+bt(e,/(\w+).+(:[^]+)/,Zt+"box-$1$2"+Vt+"flex-$1$2")+e;case 5443:return Zt+e+Vt+"flex-item-"+bt(e,/flex-|-self/,"")+e;case 4675:return Zt+e+Vt+"flex-line-pack"+bt(e,/align-content|flex-|-self/,"")+e;case 5548:return Zt+e+Vt+bt(e,"shrink","negative")+e;case 5292:return Zt+e+Vt+bt(e,"basis","preferred-size")+e;case 6060:return Zt+"box-"+bt(e,"-grow","")+Zt+e+Vt+bt(e,"grow","positive")+e;case 4554:return Zt+bt(e,/([^-])(transform)/g,"$1"+Zt+"$2")+e;case 6187:return bt(bt(bt(e,/(zoom-|grab)/,Zt+"$1"),/(image-set)/,Zt+"$1"),e,"")+e;case 5495:case 3959:return bt(e,/(image-set\([^]*)/,Zt+"$1$`$1");case 4968:return bt(bt(e,/(.+:)(flex-)?(.*)/,Zt+"box-pack:$3"+Vt+"flex-pack:$3"),/s.+-b[^;]+/,"justify")+Zt+e+e;case 4095:case 3583:case 4068:case 2532:return bt(e,/(.+)-inline(.+)/,Zt+"$1$2")+e;case 8116:case 7059:case 5753:case 5535:case 5445:case 5701:case 4933:case 4677:case 5533:case 5789:case 5021:case 4765:if(jt(e)-1-t>6)switch(_t(e,t+1)){case 109:if(45!==_t(e,t+4))break;case 102:return bt(e,/(.+:)(.+)-([^]+)/,"$1"+Zt+"$2-$3$1"+Gt+(108==_t(e,t+3)?"$3":"$2-$3"))+e;case 115:return~vt(e,"stretch")?pr(bt(e,"stretch","fill-available"),t)+e:e}break;case 4949:if(115!==_t(e,t+1))break;case 6444:switch(_t(e,jt(e)-3-(~vt(e,"!important")&&10))){case 107:return bt(e,":",":"+Zt)+e;case 101:return bt(e,/(.+:)([^;!]+)(;|!.+)?/,"$1"+Zt+(45===_t(e,14)?"inline-":"")+"box$3$1"+Zt+"$2$3$1"+Vt+"$2box$3")+e}break;case 5936:switch(_t(e,t+11)){case 114:return Zt+e+Vt+bt(e,/[svh]\w+-[tblr]{2}/,"tb")+e;case 108:return Zt+e+Vt+bt(e,/[svh]\w+-[tblr]{2}/,"tb-rl")+e;case 45:return Zt+e+Vt+bt(e,/[svh]\w+-[tblr]{2}/,"lr")+e}return Zt+e+Vt+e+e}return e}var hr=[function(e,t,r,n){if(e.length>-1&&!e.return)switch(e.type){case Jt:e.return=pr(e.value,e.length);break;case er:return tr([Lt(e,{value:bt(e.value,"@","@"+Zt)})],n);case Xt:if(e.length)return function(e,t){return e.map(t).join("")}(e.props,function(t){switch(function(e){return(e=/(::plac\w+|:read-\w+)/.exec(e))?e[0]:e}(t)){case":read-only":case":read-write":return tr([Lt(e,{props:[bt(t,/:(read-\w+)/,":-moz-$1")]})],n);case"::placeholder":return tr([Lt(e,{props:[bt(t,/:(plac\w+)/,":"+Zt+"input-$1")]}),Lt(e,{props:[bt(t,/:(plac\w+)/,":-moz-$1")]}),Lt(e,{props:[bt(t,/:(plac\w+)/,Vt+"input-$1")]})],n)}return""})}}],fr=function(e){var t=e.key;if("css"===t){var r=document.querySelectorAll("style[data-emotion]:not([data-s])");Array.prototype.forEach.call(r,function(e){-1!==e.getAttribute("data-emotion").indexOf(" ")&&(document.head.appendChild(e),e.setAttribute("data-s",""))})}var n,i,s=e.stylisPlugins||hr,a={},o=[];n=e.container||document.head,Array.prototype.forEach.call(document.querySelectorAll('style[data-emotion^="'+t+' "]'),function(e){for(var t=e.getAttribute("data-emotion").split(" "),r=1;r<t.length;r++)a[t[r]]=!0;o.push(e)});var l,c,d,u,p=[rr,(u=function(e){l.insert(e)},function(e){e.root||(e=e.return)&&u(e)})],h=(c=[dr,ur].concat(s,p),d=kt(c),function(e,t,r,n){for(var i="",s=0;s<d;s++)i+=c[s](e,t,r,n)||"";return i});i=function(e,t,r,n){l=r,tr(nr(e?e+"{"+t.styles+"}":t.styles),h),n&&(f.inserted[t.name]=!0)};var f={key:t,sheet:new ft({key:t,container:n,nonce:e.nonce,speedy:e.speedy,prepend:e.prepend,insertionPoint:e.insertionPoint}),nonce:e.nonce,inserted:a,registered:{},insert:i};return f.sheet.hydrate(o),f};function mr(e,t,r){var n="";return r.split(" ").forEach(function(r){void 0!==e[r]?t.push(e[r]+";"):r&&(n+=r+" ")}),n}var xr=function(e,t,r){var n=e.key+"-"+t.name;!1===r&&void 0===e.registered[n]&&(e.registered[n]=t.styles)},gr=function(e,t,r){xr(e,t,r);var n=e.key+"-"+t.name;if(void 0===e.inserted[t.name]){var i=t;do{e.insert(t===i?"."+n:"",i,e.sheet,!0),i=i.next}while(void 0!==i)}},yr={animationIterationCount:1,aspectRatio:1,borderImageOutset:1,borderImageSlice:1,borderImageWidth:1,boxFlex:1,boxFlexGroup:1,boxOrdinalGroup:1,columnCount:1,columns:1,flex:1,flexGrow:1,flexPositive:1,flexShrink:1,flexNegative:1,flexOrder:1,gridRow:1,gridRowEnd:1,gridRowSpan:1,gridRowStart:1,gridColumn:1,gridColumnEnd:1,gridColumnSpan:1,gridColumnStart:1,msGridRow:1,msGridRowSpan:1,msGridColumn:1,msGridColumnSpan:1,fontWeight:1,lineHeight:1,opacity:1,order:1,orphans:1,scale:1,tabSize:1,widows:1,zIndex:1,zoom:1,WebkitLineClamp:1,fillOpacity:1,floodOpacity:1,stopOpacity:1,strokeDasharray:1,strokeDashoffset:1,strokeMiterlimit:1,strokeOpacity:1,strokeWidth:1};function br(e){var t=Object.create(null);return function(r){return void 0===t[r]&&(t[r]=e(r)),t[r]}}var vr=/[A-Z]|^ms/g,_r=/_EMO_([^_]+?)_([^]*?)_EMO_/g,wr=function(e){return 45===e.charCodeAt(1)},jr=function(e){return null!=e&&"boolean"!=typeof e},kr=br(function(e){return wr(e)?e:e.replace(vr,"-$&").toLowerCase()}),$r=function(e,t){switch(e){case"animation":case"animationName":if("string"==typeof t)return t.replace(_r,function(e,t,r){return Sr={name:t,styles:r,next:Sr},t})}return 1===yr[e]||wr(e)||"number"!=typeof t||0===t?t:t+"px"};function Cr(e,t,r){if(null==r)return"";var n=r;if(void 0!==n.__emotion_styles)return n;switch(typeof r){case"boolean":return"";case"object":var i=r;if(1===i.anim)return Sr={name:i.name,styles:i.styles,next:Sr},i.name;var s=r;if(void 0!==s.styles){var a=s.next;if(void 0!==a)for(;void 0!==a;)Sr={name:a.name,styles:a.styles,next:Sr},a=a.next;return s.styles+";"}return function(e,t,r){var n="";if(Array.isArray(r))for(var i=0;i<r.length;i++)n+=Cr(e,t,r[i])+";";else for(var s in r){var a=r[s];if("object"!=typeof a){var o=a;null!=t&&void 0!==t[o]?n+=s+"{"+t[o]+"}":jr(o)&&(n+=kr(s)+":"+$r(s,o)+";")}else if(!Array.isArray(a)||"string"!=typeof a[0]||null!=t&&void 0!==t[a[0]]){var l=Cr(e,t,a);switch(s){case"animation":case"animationName":n+=kr(s)+":"+l+";";break;default:n+=s+"{"+l+"}"}}else for(var c=0;c<a.length;c++)jr(a[c])&&(n+=kr(s)+":"+$r(s,a[c])+";")}return n}(e,t,r);case"function":if(void 0!==e){var o=Sr,l=r(e);return Sr=o,Cr(e,t,l)}}var c=r;if(null==t)return c;var d=t[c];return void 0!==d?d:c}var Sr,Er=/label:\s*([^\s;{]+)\s*(;|$)/g;function Tr(e,t,r){if(1===e.length&&"object"==typeof e[0]&&null!==e[0]&&void 0!==e[0].styles)return e[0];var n=!0,i="";Sr=void 0;var s=e[0];null==s||void 0===s.raw?(n=!1,i+=Cr(r,t,s)):i+=s[0];for(var a=1;a<e.length;a++)i+=Cr(r,t,e[a]),n&&(i+=s[a]);Er.lastIndex=0;for(var o,l="";null!==(o=Er.exec(i));)l+="-"+o[1];var c=function(e){for(var t,r=0,n=0,i=e.length;i>=4;++n,i-=4)t=1540483477*(65535&(t=255&e.charCodeAt(n)|(255&e.charCodeAt(++n))<<8|(255&e.charCodeAt(++n))<<16|(255&e.charCodeAt(++n))<<24))+(59797*(t>>>16)<<16),r=1540483477*(65535&(t^=t>>>24))+(59797*(t>>>16)<<16)^1540483477*(65535&r)+(59797*(r>>>16)<<16);switch(i){case 3:r^=(255&e.charCodeAt(n+2))<<16;case 2:r^=(255&e.charCodeAt(n+1))<<8;case 1:r=1540483477*(65535&(r^=255&e.charCodeAt(n)))+(59797*(r>>>16)<<16)}return(((r=1540483477*(65535&(r^=r>>>13))+(59797*(r>>>16)<<16))^r>>>15)>>>0).toString(36)}(i)+l;return{name:c,styles:i,next:Sr}}var Or=!!a.useInsertionEffect&&a.useInsertionEffect,Pr=Or||function(e){return e()},Fr=Or||a.useLayoutEffect,Lr=a.createContext("undefined"!=typeof HTMLElement?fr({key:"css"}):null),Rr=(Lr.Provider,function(e){return(0,a.forwardRef)(function(t,r){var n=(0,a.useContext)(Lr);return e(t,n,r)})}),Ar=a.createContext({}),Mr={}.hasOwnProperty,Ir="__EMOTION_TYPE_PLEASE_DO_NOT_USE__",Nr=function(e){var t=e.cache,r=e.serialized,n=e.isStringTag;return xr(t,r,n),Pr(function(){return gr(t,r,n)}),null},Dr=Rr(function(e,t,r){var n=e.css;"string"==typeof n&&void 0!==t.registered[n]&&(n=t.registered[n]);var i=e[Ir],s=[n],o="";"string"==typeof e.className?o=mr(t.registered,s,e.className):null!=e.className&&(o=e.className+" ");var l=Tr(s,void 0,a.useContext(Ar));o+=t.key+"-"+l.name;var c={};for(var d in e)Mr.call(e,d)&&"css"!==d&&d!==Ir&&(c[d]=e[d]);return c.className=o,r&&(c.ref=r),a.createElement(a.Fragment,null,a.createElement(Nr,{cache:t,serialized:l,isStringTag:"string"==typeof i}),a.createElement(i,c))}),zr=/^((children|dangerouslySetInnerHTML|key|ref|autoFocus|defaultValue|defaultChecked|innerHTML|suppressContentEditableWarning|suppressHydrationWarning|valueLink|abbr|accept|acceptCharset|accessKey|action|allow|allowUserMedia|allowPaymentRequest|allowFullScreen|allowTransparency|alt|async|autoComplete|autoPlay|capture|cellPadding|cellSpacing|challenge|charSet|checked|cite|classID|className|cols|colSpan|content|contentEditable|contextMenu|controls|controlsList|coords|crossOrigin|data|dateTime|decoding|default|defer|dir|disabled|disablePictureInPicture|disableRemotePlayback|download|draggable|encType|enterKeyHint|fetchpriority|fetchPriority|form|formAction|formEncType|formMethod|formNoValidate|formTarget|frameBorder|headers|height|hidden|high|href|hrefLang|htmlFor|httpEquiv|id|inputMode|integrity|is|keyParams|keyType|kind|label|lang|list|loading|loop|low|marginHeight|marginWidth|max|maxLength|media|mediaGroup|method|min|minLength|multiple|muted|name|nonce|noValidate|open|optimum|pattern|placeholder|playsInline|popover|popoverTarget|popoverTargetAction|poster|preload|profile|radioGroup|readOnly|referrerPolicy|rel|required|reversed|role|rows|rowSpan|sandbox|scope|scoped|scrolling|seamless|selected|shape|size|sizes|slot|span|spellCheck|src|srcDoc|srcLang|srcSet|start|step|style|summary|tabIndex|target|title|translate|type|useMap|value|width|wmode|wrap|about|datatype|inlist|prefix|property|resource|typeof|vocab|autoCapitalize|autoCorrect|autoSave|color|incremental|fallback|inert|itemProp|itemScope|itemType|itemID|itemRef|on|option|results|security|unselectable|accentHeight|accumulate|additive|alignmentBaseline|allowReorder|alphabetic|amplitude|arabicForm|ascent|attributeName|attributeType|autoReverse|azimuth|baseFrequency|baselineShift|baseProfile|bbox|begin|bias|by|calcMode|capHeight|clip|clipPathUnits|clipPath|clipRule|colorInterpolation|colorInterpolationFilters|colorProfile|colorRendering|contentScriptType|contentStyleType|cursor|cx|cy|d|decelerate|descent|diffuseConstant|direction|display|divisor|dominantBaseline|dur|dx|dy|edgeMode|elevation|enableBackground|end|exponent|externalResourcesRequired|fill|fillOpacity|fillRule|filter|filterRes|filterUnits|floodColor|floodOpacity|focusable|fontFamily|fontSize|fontSizeAdjust|fontStretch|fontStyle|fontVariant|fontWeight|format|from|fr|fx|fy|g1|g2|glyphName|glyphOrientationHorizontal|glyphOrientationVertical|glyphRef|gradientTransform|gradientUnits|hanging|horizAdvX|horizOriginX|ideographic|imageRendering|in|in2|intercept|k|k1|k2|k3|k4|kernelMatrix|kernelUnitLength|kerning|keyPoints|keySplines|keyTimes|lengthAdjust|letterSpacing|lightingColor|limitingConeAngle|local|markerEnd|markerMid|markerStart|markerHeight|markerUnits|markerWidth|mask|maskContentUnits|maskUnits|mathematical|mode|numOctaves|offset|opacity|operator|order|orient|orientation|origin|overflow|overlinePosition|overlineThickness|panose1|paintOrder|pathLength|patternContentUnits|patternTransform|patternUnits|pointerEvents|points|pointsAtX|pointsAtY|pointsAtZ|preserveAlpha|preserveAspectRatio|primitiveUnits|r|radius|refX|refY|renderingIntent|repeatCount|repeatDur|requiredExtensions|requiredFeatures|restart|result|rotate|rx|ry|scale|seed|shapeRendering|slope|spacing|specularConstant|specularExponent|speed|spreadMethod|startOffset|stdDeviation|stemh|stemv|stitchTiles|stopColor|stopOpacity|strikethroughPosition|strikethroughThickness|string|stroke|strokeDasharray|strokeDashoffset|strokeLinecap|strokeLinejoin|strokeMiterlimit|strokeOpacity|strokeWidth|surfaceScale|systemLanguage|tableValues|targetX|targetY|textAnchor|textDecoration|textRendering|textLength|to|transform|u1|u2|underlinePosition|underlineThickness|unicode|unicodeBidi|unicodeRange|unitsPerEm|vAlphabetic|vHanging|vIdeographic|vMathematical|values|vectorEffect|version|vertAdvY|vertOriginX|vertOriginY|viewBox|viewTarget|visibility|widths|wordSpacing|writingMode|x|xHeight|x1|x2|xChannelSelector|xlinkActuate|xlinkArcrole|xlinkHref|xlinkRole|xlinkShow|xlinkTitle|xlinkType|xmlBase|xmlns|xmlnsXlink|xmlLang|xmlSpace|y|y1|y2|yChannelSelector|z|zoomAndPan|for|class|autofocus)|(([Dd][Aa][Tt][Aa]|[Aa][Rr][Ii][Aa]|x)-.*))$/,qr=br(function(e){return zr.test(e)||111===e.charCodeAt(0)&&110===e.charCodeAt(1)&&e.charCodeAt(2)<91}),Ur=function(e){return"theme"!==e},Hr=function(e){return"string"==typeof e&&e.charCodeAt(0)>96?qr:Ur},Br=function(e,t,r){var n;if(t){var i=t.shouldForwardProp;n=e.__emotion_forwardProp&&i?function(t){return e.__emotion_forwardProp(t)&&i(t)}:i}return"function"!=typeof n&&r&&(n=e.__emotion_forwardProp),n},Wr=function(e){var t=e.cache,r=e.serialized,n=e.isStringTag;return xr(t,r,n),Pr(function(){return gr(t,r,n)}),null},Qr=function e(t,r){var n,i,s=t.__emotion_real===t,o=s&&t.__emotion_base||t;void 0!==r&&(n=r.label,i=r.target);var l=Br(t,r,s),c=l||Hr(o),d=!c("as");return function(){var u=arguments,p=s&&void 0!==t.__emotion_styles?t.__emotion_styles.slice(0):[];if(void 0!==n&&p.push("label:"+n+";"),null==u[0]||void 0===u[0].raw)p.push.apply(p,u);else{var h=u[0];p.push(h[0]);for(var f=u.length,m=1;m<f;m++)p.push(u[m],h[m])}var x=Rr(function(e,t,r){var n=d&&e.as||o,s="",u=[],h=e;if(null==e.theme){for(var f in h={},e)h[f]=e[f];h.theme=a.useContext(Ar)}"string"==typeof e.className?s=mr(t.registered,u,e.className):null!=e.className&&(s=e.className+" ");var m=Tr(p.concat(u),t.registered,h);s+=t.key+"-"+m.name,void 0!==i&&(s+=" "+i);var x=d&&void 0===l?Hr(n):c,g={};for(var y in e)d&&"as"===y||x(y)&&(g[y]=e[y]);return g.className=s,r&&(g.ref=r),a.createElement(a.Fragment,null,a.createElement(Wr,{cache:t,serialized:m,isStringTag:"string"==typeof n}),a.createElement(n,g))});return x.displayName=void 0!==n?n:"Styled("+("string"==typeof o?o:o.displayName||o.name||"Component")+")",x.defaultProps=t.defaultProps,x.__emotion_real=x,x.__emotion_base=o,x.__emotion_styles=p,x.__emotion_forwardProp=l,Object.defineProperty(x,"toString",{value:function(){return"."+i}}),x.withComponent=function(t,n){return e(t,ht({},r,n,{shouldForwardProp:Br(x,n,!0)})).apply(void 0,p)},x}}.bind(null);["a","abbr","address","area","article","aside","audio","b","base","bdi","bdo","big","blockquote","body","br","button","canvas","caption","cite","code","col","colgroup","data","datalist","dd","del","details","dfn","dialog","div","dl","dt","em","embed","fieldset","figcaption","figure","footer","form","h1","h2","h3","h4","h5","h6","head","header","hgroup","hr","html","i","iframe","img","input","ins","kbd","keygen","label","legend","li","link","main","map","mark","marquee","menu","menuitem","meta","meter","nav","noscript","object","ol","optgroup","option","output","p","param","picture","pre","progress","q","rp","rt","ruby","s","samp","script","section","select","small","source","span","strong","style","sub","summary","sup","table","tbody","td","textarea","tfoot","th","thead","time","title","tr","track","u","ul","var","video","wbr","circle","clipPath","defs","ellipse","foreignObject","g","image","line","linearGradient","mask","path","pattern","polygon","polyline","radialGradient","rect","stop","svg","text","tspan"].forEach(function(e){Qr[e]=Qr(e)});const Kr={setTimeout:(e,t)=>setTimeout(e,t),clearTimeout:e=>clearTimeout(e),setInterval:(e,t)=>setInterval(e,t),clearInterval:e=>clearInterval(e)},Vr=new class{#e=Kr;#t=!1;setTimeoutProvider(e){this.#e=e}setTimeout(e,t){return this.#e.setTimeout(e,t)}clearTimeout(e){this.#e.clearTimeout(e)}setInterval(e,t){return this.#e.setInterval(e,t)}clearInterval(e){this.#e.clearInterval(e)}},Gr="undefined"==typeof window||"Deno"in globalThis;function Zr(){}function Yr(e){return"number"==typeof e&&e>=0&&e!==1/0}function Xr(e,t){return Math.max(e+(t||0)-Date.now(),0)}function Jr(e,t){return"function"==typeof e?e(t):e}function en(e,t){const{type:r="all",exact:n,fetchStatus:i,predicate:s,queryKey:a,stale:o}=e;if(a)if(n){if(t.queryHash!==rn(a,t.options))return!1}else if(!sn(t.queryKey,a))return!1;if("all"!==r){const e=t.isActive();if("active"===r&&!e)return!1;if("inactive"===r&&e)return!1}return!("boolean"==typeof o&&t.isStale()!==o||i&&i!==t.state.fetchStatus||s&&!s(t))}function tn(e,t){const{exact:r,status:n,predicate:i,mutationKey:s}=e;if(s){if(!t.options.mutationKey)return!1;if(r){if(nn(t.options.mutationKey)!==nn(s))return!1}else if(!sn(t.options.mutationKey,s))return!1}return!(n&&t.state.status!==n||i&&!i(t))}function rn(e,t){return(t?.queryKeyHashFn||nn)(e)}function nn(e){return JSON.stringify(e,(e,t)=>dn(t)?Object.keys(t).sort().reduce((e,r)=>(e[r]=t[r],e),{}):t)}function sn(e,t){if(e===t)return!0;if(typeof e!=typeof t)return!1;if(e&&t&&"object"==typeof e&&"object"==typeof t){if(Array.isArray(e)&&Array.isArray(t)){for(let r=0;r<t.length;r++)if(!sn(e[r],t[r]))return!1;return!0}const r=Object.keys(t);for(const n of r)if(!sn(e[n],t[n]))return!1;return!0}return!1}const an=Object.prototype.hasOwnProperty;function on(e,t,r=0){if(e===t)return e;if(r>500)return t;const n=cn(e)&&cn(t);if(!(n||dn(e)&&dn(t)))return t;const i=(n?e:Object.keys(e)).length,s=n?t:Object.keys(t),a=s.length,o=n?new Array(a):{};let l=0;for(let c=0;c<a;c++){const a=n?c:s[c],d=e[a],u=t[a];if(d===u){o[a]=d,(n?c<i:an.call(e,a))&&l++;continue}if(null===d||null===u||"object"!=typeof d||"object"!=typeof u){o[a]=u;continue}const p=on(d,u,r+1);o[a]=p,p===d&&l++}return i===a&&l===i?e:o}function ln(e,t){if(!t||Object.keys(e).length!==Object.keys(t).length)return!1;for(const r in e)if(e[r]!==t[r])return!1;return!0}function cn(e){return Array.isArray(e)&&e.length===Object.keys(e).length}function dn(e){if(!un(e))return!1;const t=e.constructor;if(void 0===t)return!0;const r=t.prototype;return!!un(r)&&!!r.hasOwnProperty("isPrototypeOf")&&Object.getPrototypeOf(e)===Object.prototype}function un(e){return"[object Object]"===Object.prototype.toString.call(e)}function pn(e,t,r){return"function"==typeof r.structuralSharing?r.structuralSharing(e,t):!1!==r.structuralSharing?on(e,t):t}function hn(e){return e}function fn(e,t,r=0){const n=[...e,t];return r&&n.length>r?n.slice(1):n}function mn(e,t,r=0){const n=[t,...e];return r&&n.length>r?n.slice(0,-1):n}const xn=Symbol();function gn(e,t){return!e.queryFn&&t?.initialPromise?()=>t.initialPromise:e.queryFn&&e.queryFn!==xn?e.queryFn:()=>Promise.reject(new Error(`Missing queryFn: '${e.queryHash}'`))}function yn(e,t){return"function"==typeof e?e(...t):!!e}var bn=class{constructor(){this.listeners=new Set,this.subscribe=this.subscribe.bind(this)}subscribe(e){return this.listeners.add(e),this.onSubscribe(),()=>{this.listeners.delete(e),this.onUnsubscribe()}}hasListeners(){return this.listeners.size>0}onSubscribe(){}onUnsubscribe(){}};const vn=new class extends bn{#r;#n;#i;constructor(){super(),this.#i=e=>{if("undefined"!=typeof window&&window.addEventListener){const t=()=>e();return window.addEventListener("visibilitychange",t,!1),()=>{window.removeEventListener("visibilitychange",t)}}}}onSubscribe(){this.#n||this.setEventListener(this.#i)}onUnsubscribe(){this.hasListeners()||(this.#n?.(),this.#n=void 0)}setEventListener(e){this.#i=e,this.#n?.(),this.#n=e(e=>{"boolean"==typeof e?this.setFocused(e):this.onFocus()})}setFocused(e){this.#r!==e&&(this.#r=e,this.onFocus())}onFocus(){const e=this.isFocused();this.listeners.forEach(t=>{t(e)})}isFocused(){return"boolean"==typeof this.#r?this.#r:"hidden"!==globalThis.document?.visibilityState}},wn=function(e){setTimeout(e,0)},jn=function(){let e=[],t=0,r=e=>{e()},n=e=>{e()},i=wn;const s=n=>{t?e.push(n):i(()=>{r(n)})};return{batch:s=>{let a;t++;try{a=s()}finally{t--,t||(()=>{const t=e;e=[],t.length&&i(()=>{n(()=>{t.forEach(e=>{r(e)})})})})()}return a},batchCalls:e=>(...t)=>{s(()=>{e(...t)})},schedule:s,setNotifyFunction:e=>{r=e},setBatchNotifyFunction:e=>{n=e},setScheduler:e=>{i=e}}}(),kn=new class extends bn{#s=!0;#n;#i;constructor(){super(),this.#i=e=>{if("undefined"!=typeof window&&window.addEventListener){const t=()=>e(!0),r=()=>e(!1);return window.addEventListener("online",t,!1),window.addEventListener("offline",r,!1),()=>{window.removeEventListener("online",t),window.removeEventListener("offline",r)}}}}onSubscribe(){this.#n||this.setEventListener(this.#i)}onUnsubscribe(){this.hasListeners()||(this.#n?.(),this.#n=void 0)}setEventListener(e){this.#i=e,this.#n?.(),this.#n=e(this.setOnline.bind(this))}setOnline(e){this.#s!==e&&(this.#s=e,this.listeners.forEach(t=>{t(e)}))}isOnline(){return this.#s}};const $n=()=>Gr;function Cn(e){return Math.min(1e3*2**e,3e4)}function Sn(e){return"online"!==(e??"online")||kn.isOnline()}var En=class extends Error{constructor(e){super("CancelledError"),this.revert=e?.revert,this.silent=e?.silent}};function Tn(e){let t,r,n,i=!1,s=0,a="pending";const o=new Promise((e,t)=>{r=e,n=t});o.catch(Zr);const l=()=>"pending"!==a,c=()=>vn.isFocused()&&("always"===e.networkMode||kn.isOnline())&&e.canRun(),d=()=>Sn(e.networkMode)&&e.canRun(),u=e=>{l()||(t?.(),a="resolved",r(e))},p=e=>{l()||(t?.(),a="rejected",n(e))},h=()=>new Promise(r=>{t=e=>{(l()||c())&&r(e)},e.onPause?.()}).then(()=>{t=void 0,l()||e.onContinue?.()}),f=()=>{if(l())return;let t;const r=0===s?e.initialPromise:void 0;try{t=r??e.fn()}catch(e){t=Promise.reject(e)}Promise.resolve(t).then(u).catch(t=>{if(l())return;const r=e.retry??($n()?0:3),n=e.retryDelay??Cn,a="function"==typeof n?n(s,t):n,o=!0===r||"number"==typeof r&&s<r||"function"==typeof r&&r(s,t);var d;!i&&o?(s++,e.onFail?.(s,t),(d=a,new Promise(e=>{Vr.setTimeout(e,d)})).then(()=>c()?void 0:h()).then(()=>{i?p(t):f()})):p(t)})};return{promise:o,status:()=>a,cancel:t=>{if(!l()){const r=new En(t);p(r),e.onCancel?.(r)}},continue:()=>(t?.(),o),cancelRetry:()=>{i=!0},continueRetry:()=>{i=!1},canStart:d,start:()=>(d()?f():h().then(f),o)}}var On=class{#a;destroy(){this.clearGcTimeout()}scheduleGc(){this.clearGcTimeout(),Yr(this.gcTime)&&(this.#a=Vr.setTimeout(()=>{this.optionalRemove()},this.gcTime))}updateGcTime(e){this.gcTime=Math.max(this.gcTime||0,e??($n()?1/0:3e5))}clearGcTimeout(){void 0!==this.#a&&(Vr.clearTimeout(this.#a),this.#a=void 0)}},Pn=class extends On{#o;#l;#c;#d;constructor(e){super(),this.#o=e.client,this.mutationId=e.mutationId,this.#c=e.mutationCache,this.#l=[],this.state=e.state||{context:void 0,data:void 0,error:null,failureCount:0,failureReason:null,isPaused:!1,status:"idle",variables:void 0,submittedAt:0},this.setOptions(e.options),this.scheduleGc()}setOptions(e){this.options=e,this.updateGcTime(this.options.gcTime)}get meta(){return this.options.meta}addObserver(e){this.#l.includes(e)||(this.#l.push(e),this.clearGcTimeout(),this.#c.notify({type:"observerAdded",mutation:this,observer:e}))}removeObserver(e){this.#l=this.#l.filter(t=>t!==e),this.scheduleGc(),this.#c.notify({type:"observerRemoved",mutation:this,observer:e})}optionalRemove(){this.#l.length||("pending"===this.state.status?this.scheduleGc():this.#c.remove(this))}continue(){return this.#d?.continue()??("pending"===this.state.status?this.execute(this.state.variables):Promise.resolve())}async execute(e){const t=()=>{this.#u({type:"continue"})},r={client:this.#o,meta:this.options.meta,mutationKey:this.options.mutationKey},n=this.#d=Tn({fn:()=>this.options.mutationFn?this.options.mutationFn(e,r):Promise.reject(new Error("No mutationFn found")),onFail:(e,t)=>{this.#u({type:"failed",failureCount:e,error:t})},onPause:()=>{this.#u({type:"pause"})},onContinue:t,retry:this.options.retry??0,retryDelay:this.options.retryDelay,networkMode:this.options.networkMode,canRun:()=>this.#c.canRun(this)}),i="pending"===this.state.status,s=!n.canStart();try{if(i)t();else{this.#u({type:"pending",variables:e,isPaused:s}),this.#c.config.onMutate&&await this.#c.config.onMutate(e,this,r);const t=await(this.options.onMutate?.(e,r));t!==this.state.context&&this.#u({type:"pending",context:t,variables:e,isPaused:s})}const a=await n.start();return await(this.#c.config.onSuccess?.(a,e,this.state.context,this,r)),await(this.options.onSuccess?.(a,e,this.state.context,r)),await(this.#c.config.onSettled?.(a,null,this.state.variables,this.state.context,this,r)),await(this.options.onSettled?.(a,null,e,this.state.context,r)),this.#u({type:"success",data:a}),a}catch(t){try{await(this.#c.config.onError?.(t,e,this.state.context,this,r))}catch(e){Promise.reject(e)}try{await(this.options.onError?.(t,e,this.state.context,r))}catch(e){Promise.reject(e)}try{await(this.#c.config.onSettled?.(void 0,t,this.state.variables,this.state.context,this,r))}catch(e){Promise.reject(e)}try{await(this.options.onSettled?.(void 0,t,e,this.state.context,r))}catch(e){Promise.reject(e)}throw this.#u({type:"error",error:t}),t}finally{this.#d===n&&(this.#d=void 0),this.#c.runNext(this)}}#u(e){this.state=(t=>{switch(e.type){case"failed":return{...t,failureCount:e.failureCount,failureReason:e.error};case"pause":return{...t,isPaused:!0};case"continue":return{...t,isPaused:!1};case"pending":return{...t,context:e.context,data:void 0,failureCount:0,failureReason:null,error:null,isPaused:e.isPaused,status:"pending",variables:e.variables,submittedAt:Date.now()};case"success":return{...t,data:e.data,failureCount:0,failureReason:null,error:null,status:"success",isPaused:!1};case"error":return{...t,data:void 0,error:e.error,failureCount:t.failureCount+1,failureReason:e.error,isPaused:!1,status:"error"}}})(this.state),jn.batch(()=>{this.#l.forEach(t=>{t.onMutationUpdate(e)}),this.#c.notify({mutation:this,type:"updated",action:e})})}},Fn=class extends bn{#p;#h;#f;constructor(e={}){super(),this.config=e,this.#p=new Set,this.#h=new Map,this.#f=0}build(e,t,r){const n=new Pn({client:e,mutationCache:this,mutationId:++this.#f,options:e.defaultMutationOptions(t),state:r});return this.add(n),n}add(e){this.#p.add(e);const t=Ln(e);if("string"==typeof t){const r=this.#h.get(t);r?r.push(e):this.#h.set(t,[e])}this.notify({type:"added",mutation:e})}remove(e){if(this.#p.delete(e)){const t=Ln(e);if("string"==typeof t){const r=this.#h.get(t);if(r)if(r.length>1){const t=r.indexOf(e);-1!==t&&r.splice(t,1)}else r[0]===e&&this.#h.delete(t)}}this.notify({type:"removed",mutation:e})}canRun(e){const t=Ln(e);if("string"==typeof t){const r=this.#h.get(t)?.find(e=>"pending"===e.state.status);return!r||r===e}return!0}runNext(e){const t=Ln(e);return"string"==typeof t?(this.#h.get(t)?.find(t=>t!==e&&t.state.isPaused))?.continue()??Promise.resolve():Promise.resolve()}clear(){jn.batch(()=>{this.#p.forEach(e=>{this.notify({type:"removed",mutation:e})}),this.#p.clear(),this.#h.clear()})}getAll(){return Array.from(this.#p)}find(e){const t={exact:!0,...e};return this.getAll().find(e=>tn(t,e))}findAll(e={}){return this.getAll().filter(t=>tn(e,t))}notify(e){jn.batch(()=>{this.listeners.forEach(t=>{t(e)})})}resumePausedMutations(){const e=this.getAll().filter(e=>e.state.isPaused);return jn.batch(()=>Promise.all(e.map(e=>e.continue().catch(Zr))))}};function Ln(e){return e.options.scope?.id}function Rn(e){return{onFetch:(t,r)=>{const n=t.options,i=t.fetchOptions?.meta?.fetchMore?.direction,s=t.state.data?.pages||[],a=t.state.data?.pageParams||[];let o={pages:[],pageParams:[]},l=0;const c=async()=>{let r=!1;const c=e=>{!function(e,r,n){let i,s=!1;Object.defineProperty(e,"signal",{enumerable:!0,get:()=>(i??=t.signal,s||(s=!0,i.aborted?n():i.addEventListener("abort",n,{once:!0})),i)})}(e,0,()=>r=!0)},d=gn(t.options,t.fetchOptions),u=async(e,n,i)=>{if(r)return Promise.reject(t.signal.reason);if(null==n&&e.pages.length)return Promise.resolve(e);const s=(()=>{const e={client:t.client,queryKey:t.queryKey,pageParam:n,direction:i?"backward":"forward",meta:t.options.meta};return c(e),e})(),a=await d(s),{maxPages:o}=t.options,l=i?mn:fn;return{pages:l(e.pages,a,o),pageParams:l(e.pageParams,n,o)}};if(i&&s.length){const e="backward"===i,t=e?Mn:An,r={pages:s,pageParams:a};o=await u(r,t(n,r),e)}else{const t=e??s.length;do{const e=0===l?a[0]??n.initialPageParam:An(n,o);if(l>0&&null==e)break;o=await u(o,e),l++}while(l<t)}return o};t.options.persister?t.fetchFn=()=>t.options.persister?.(c,{client:t.client,queryKey:t.queryKey,meta:t.options.meta,signal:t.signal},r):t.fetchFn=c}}}function An(e,{pages:t,pageParams:r}){const n=t.length-1;return t.length>0?e.getNextPageParam(t[n],t,r[n],r):void 0}function Mn(e,{pages:t,pageParams:r}){return t.length>0?e.getPreviousPageParam?.(t[0],t,r[0],r):void 0}var In=class extends On{#m;#x;#g;#y;#o;#d;#b;#v;constructor(e){super(),this.#v=!1,this.#b=e.defaultOptions,this.setOptions(e.options),this.observers=[],this.#o=e.client,this.#y=this.#o.getQueryCache(),this.queryKey=e.queryKey,this.queryHash=e.queryHash,this.#x=zn(this.options),this.state=e.state??this.#x,this.scheduleGc()}get meta(){return this.options.meta}get queryType(){return this.#m}get promise(){return this.#d?.promise}setOptions(e){if(this.options={...this.#b,...e},e?._type&&(this.#m=e._type),this.updateGcTime(this.options.gcTime),this.state&&void 0===this.state.data){const e=zn(this.options);void 0!==e.data&&(this.setState(Dn(e.data,e.dataUpdatedAt)),this.#x=e)}}optionalRemove(){this.observers.length||"idle"!==this.state.fetchStatus||this.#y.remove(this)}setData(e,t){const r=pn(this.state.data,e,this.options);return this.#u({data:r,type:"success",dataUpdatedAt:t?.updatedAt,manual:t?.manual}),r}setState(e){this.#u({type:"setState",state:e})}cancel(e){const t=this.#d?.promise;return this.#d?.cancel(e),t?t.then(Zr).catch(Zr):Promise.resolve()}destroy(){super.destroy(),this.cancel({silent:!0})}get resetState(){return this.#x}reset(){this.destroy(),this.setState(this.resetState)}isActive(){return this.observers.some(e=>!1!==Jr(e.options.enabled,this))}isDisabled(){return this.getObserversCount()>0?!this.isActive():this.options.queryFn===xn||!this.isFetched()}isFetched(){return this.state.dataUpdateCount+this.state.errorUpdateCount>0}isStatic(){return this.getObserversCount()>0&&this.observers.some(e=>"static"===Jr(e.options.staleTime,this))}isStale(){return this.getObserversCount()>0?this.observers.some(e=>e.getCurrentResult().isStale):void 0===this.state.data||this.state.isInvalidated}isStaleByTime(e=0){return void 0===this.state.data||"static"!==e&&(!!this.state.isInvalidated||!Xr(this.state.dataUpdatedAt,e))}onFocus(){this.observers.find(e=>e.shouldFetchOnWindowFocus())?.refetch({cancelRefetch:!1}),this.#d?.continue()}onOnline(){this.observers.find(e=>e.shouldFetchOnReconnect())?.refetch({cancelRefetch:!1}),this.#d?.continue()}addObserver(e){this.observers.includes(e)||(this.observers.push(e),this.clearGcTimeout(),this.#y.notify({type:"observerAdded",query:this,observer:e}))}removeObserver(e){const t=this.observers.indexOf(e);-1!==t&&(this.observers.splice(t,1),this.observers.length||(this.#d&&(this.#v||"paused"===this.state.fetchStatus&&"pending"===this.state.status?this.#d.cancel({revert:!0}):this.#d.cancelRetry()),this.scheduleGc()),this.#y.notify({type:"observerRemoved",query:this,observer:e}))}getObserversCount(){return this.observers.length}invalidate(){this.state.isInvalidated||this.#u({type:"invalidate"})}async fetch(e,t){if("idle"!==this.state.fetchStatus&&"rejected"!==this.#d?.status())if(void 0!==this.state.data&&t?.cancelRefetch)this.cancel({silent:!0});else if(this.#d)return this.#d.continueRetry(),this.#d.promise;if(e&&this.setOptions(e),!this.options.queryFn){const e=this.observers.find(e=>e.options.queryFn);e&&this.setOptions(e.options)}const r=new AbortController,n=e=>{Object.defineProperty(e,"signal",{enumerable:!0,get:()=>(this.#v=!0,r.signal)})},i=()=>{const e=gn(this.options,t),r=(()=>{const e={client:this.#o,queryKey:this.queryKey,meta:this.meta};return n(e),e})();return this.#v=!1,this.options.persister?this.options.persister(e,r,this):e(r)},s=(()=>{const e={fetchOptions:t,options:this.options,queryKey:this.queryKey,client:this.#o,state:this.state,fetchFn:i};return n(e),e})();("infinite"===this.#m?Rn(this.options.pages):this.options.behavior)?.onFetch(s,this),this.#g=this.state,"idle"!==this.state.fetchStatus&&this.state.fetchMeta===s.fetchOptions?.meta||this.#u({type:"fetch",meta:s.fetchOptions?.meta});const a=this.#d=Tn({initialPromise:t?.initialPromise,fn:s.fetchFn,onCancel:e=>{e instanceof En&&e.revert&&this.setState({...this.#g,fetchStatus:"idle"}),r.abort()},onFail:(e,t)=>{this.#u({type:"failed",failureCount:e,error:t})},onPause:()=>{this.#u({type:"pause"})},onContinue:()=>{this.#u({type:"continue"})},retry:s.options.retry,retryDelay:s.options.retryDelay,networkMode:s.options.networkMode,canRun:()=>!0});try{const e=await a.start();if(void 0===e)throw new Error(`${this.queryHash} data is undefined`);return this.setData(e),this.#y.config.onSuccess?.(e,this),this.#y.config.onSettled?.(e,this.state.error,this),e}catch(e){if(e instanceof En){if(e.silent)return this.#d.promise;if(e.revert){if(void 0===this.state.data)throw e;return this.state.data}}throw this.#u({type:"error",error:e}),this.#y.config.onError?.(e,this),this.#y.config.onSettled?.(this.state.data,e,this),e}finally{this.#d===a&&(this.#d=void 0),this.scheduleGc()}}#u(e){this.state=(t=>{switch(e.type){case"failed":return{...t,fetchFailureCount:e.failureCount,fetchFailureReason:e.error};case"pause":return{...t,fetchStatus:"paused"};case"continue":return{...t,fetchStatus:"fetching"};case"fetch":return{...t,...Nn(t.data,this.options),fetchMeta:e.meta??null};case"success":const r={...t,...Dn(e.data,e.dataUpdatedAt),dataUpdateCount:t.dataUpdateCount+1,...!e.manual&&{fetchStatus:"idle",fetchFailureCount:0,fetchFailureReason:null}};return this.#g=e.manual?r:void 0,r;case"error":const n=e.error;return{...t,error:n,errorUpdateCount:t.errorUpdateCount+1,errorUpdatedAt:Date.now(),fetchFailureCount:t.fetchFailureCount+1,fetchFailureReason:n,fetchStatus:"idle",status:"error",isInvalidated:!0};case"invalidate":return{...t,isInvalidated:!0};case"setState":return{...t,...e.state}}})(this.state),jn.batch(()=>{this.observers.slice().forEach(e=>{e.onQueryUpdate()}),this.#y.notify({query:this,type:"updated",action:e})})}};function Nn(e,t){return{fetchFailureCount:0,fetchFailureReason:null,fetchStatus:Sn(t.networkMode)?"fetching":"paused",...void 0===e&&{error:null,status:"pending"}}}function Dn(e,t){return{data:e,dataUpdatedAt:t??Date.now(),error:null,isInvalidated:!1,status:"success"}}function zn(e){const t="function"==typeof e.initialData?e.initialData():e.initialData,r=void 0!==t,n=r?"function"==typeof e.initialDataUpdatedAt?e.initialDataUpdatedAt():e.initialDataUpdatedAt:0;return{data:t,dataUpdateCount:0,dataUpdatedAt:r?n??Date.now():0,error:null,errorUpdateCount:0,errorUpdatedAt:0,fetchFailureCount:0,fetchFailureReason:null,fetchMeta:null,isInvalidated:!1,status:r?"success":"pending",fetchStatus:"idle"}}var qn=class extends bn{#_;constructor(e={}){super(),this.config=e,this.#_=new Map}build(e,t,r){const n=t.queryKey,i=t.queryHash??rn(n,t);let s=this.get(i);return s||(s=new In({client:e,queryKey:n,queryHash:i,options:e.defaultQueryOptions(t),state:r,defaultOptions:e.getQueryDefaults(n)}),this.add(s)),s}add(e){this.#_.has(e.queryHash)||(this.#_.set(e.queryHash,e),this.notify({type:"added",query:e}))}remove(e){const t=this.#_.get(e.queryHash);t&&(e.destroy(),t===e&&this.#_.delete(e.queryHash),this.notify({type:"removed",query:e}))}clear(){jn.batch(()=>{this.getAll().forEach(e=>{this.remove(e)})})}get(e){return this.#_.get(e)}getAll(){return[...this.#_.values()]}find(e){const t={exact:!0,...e};return this.getAll().find(e=>en(t,e))}findAll(e={}){const t=this.getAll();return Object.keys(e).length>0?t.filter(t=>en(e,t)):t}notify(e){jn.batch(()=>{this.listeners.forEach(t=>{t(e)})})}onFocus(){jn.batch(()=>{this.getAll().forEach(e=>{e.onFocus()})})}onOnline(){jn.batch(()=>{this.getAll().forEach(e=>{e.onOnline()})})}};const Un=new class{#w;#c;#b;#j;#k;#$;#C;#S;constructor(e={}){this.#w=e.queryCache||new qn,this.#c=e.mutationCache||new Fn,this.#b=e.defaultOptions||{},this.#j=new Map,this.#k=new Map,this.#$=0}mount(){this.#$++,1===this.#$&&(this.#C=vn.subscribe(async e=>{e&&(await this.resumePausedMutations(),this.#w.onFocus())}),this.#S=kn.subscribe(async e=>{e&&(await this.resumePausedMutations(),this.#w.onOnline())}))}unmount(){this.#$--,0===this.#$&&(this.#C?.(),this.#C=void 0,this.#S?.(),this.#S=void 0)}isFetching(e){return this.#w.findAll({...e,fetchStatus:"fetching"}).length}isMutating(e){return this.#c.findAll({...e,status:"pending"}).length}getQueryData(e){const t=this.defaultQueryOptions({queryKey:e});return this.#w.get(t.queryHash)?.state.data}ensureQueryData(e){const t=this.defaultQueryOptions(e),r=this.#w.build(this,t),n=r.state.data;return void 0===n?this.fetchQuery(e):(e.revalidateIfStale&&r.isStaleByTime(Jr(t.staleTime,r))&&this.prefetchQuery(t),Promise.resolve(n))}getQueriesData(e){return this.#w.findAll(e).map(({queryKey:e,state:t})=>[e,t.data])}setQueryData(e,t,r){const n=this.defaultQueryOptions({queryKey:e}),i=this.#w.get(n.queryHash)?.state.data,s=function(e,t){return"function"==typeof e?e(t):e}(t,i);if(void 0!==s)return this.#w.build(this,n).setData(s,{...r,manual:!0})}setQueriesData(e,t,r){return jn.batch(()=>this.#w.findAll(e).map(({queryKey:e})=>[e,this.setQueryData(e,t,r)]))}getQueryState(e){const t=this.defaultQueryOptions({queryKey:e});return this.#w.get(t.queryHash)?.state}removeQueries(e){const t=this.#w;jn.batch(()=>{t.findAll(e).forEach(e=>{t.remove(e)})})}resetQueries(e,t){const r=this.#w;return jn.batch(()=>{const n=r.findAll(e),i=new Set(n);return n.forEach(e=>{e.reset()}),this.refetchQueries({type:"active",predicate:e=>i.has(e)},t)})}cancelQueries(e,t={}){const r={revert:!0,...t},n=jn.batch(()=>this.#w.findAll(e).map(e=>e.cancel(r)));return Promise.all(n).then(Zr).catch(Zr)}invalidateQueries(e,t={}){return jn.batch(()=>(this.#w.findAll(e).forEach(e=>{e.invalidate()}),"none"===e?.refetchType?Promise.resolve():this.refetchQueries({...e,type:e?.refetchType??e?.type??"active"},t)))}refetchQueries(e,t={}){const r={...t,cancelRefetch:t.cancelRefetch??!0},n=jn.batch(()=>this.#w.findAll(e).filter(e=>!e.isDisabled()&&!e.isStatic()).map(e=>{let t=e.fetch(void 0,r);return r.throwOnError||(t=t.catch(Zr)),"paused"===e.state.fetchStatus?Promise.resolve():t}));return Promise.all(n).then(Zr)}async query(e){const t=this.defaultQueryOptions(e);void 0===t.retry&&(t.retry=!1);const r=this.#w.build(this,t),n=r.isStaleByTime(Jr(t.staleTime,r))?await r.fetch(t):r.state.data,i=t.select;return i?i(n):n}fetchQuery(e){const t=this.defaultQueryOptions(e);void 0===t.retry&&(t.retry=!1);const r=this.#w.build(this,t);return r.isStaleByTime(Jr(t.staleTime,r))?r.fetch(t):Promise.resolve(r.state.data)}prefetchQuery(e){return this.fetchQuery(e).then(Zr).catch(Zr)}infiniteQuery(e){return e._type="infinite",this.query(e)}fetchInfiniteQuery(e){return e._type="infinite",this.fetchQuery(e)}prefetchInfiniteQuery(e){return this.fetchInfiniteQuery(e).then(Zr).catch(Zr)}ensureInfiniteQueryData(e){return e._type="infinite",this.ensureQueryData(e)}resumePausedMutations(){return kn.isOnline()?this.#c.resumePausedMutations():Promise.resolve()}getQueryCache(){return this.#w}getMutationCache(){return this.#c}getDefaultOptions(){return this.#b}setDefaultOptions(e){this.#b=e}setQueryDefaults(e,t){this.#j.set(nn(e),{queryKey:e,defaultOptions:t})}getQueryDefaults(e){const t=[...this.#j.values()],r={};return t.forEach(t=>{sn(e,t.queryKey)&&Object.assign(r,t.defaultOptions)}),r}setMutationDefaults(e,t){this.#k.set(nn(e),{mutationKey:e,defaultOptions:t})}getMutationDefaults(e){const t=[...this.#k.values()],r={};return t.forEach(t=>{sn(e,t.mutationKey)&&Object.assign(r,t.defaultOptions)}),r}defaultQueryOptions(e){if(e._defaulted)return e;const t={...this.#b.queries,...this.getQueryDefaults(e.queryKey),...e,_defaulted:!0};return t.queryHash||(t.queryHash=rn(t.queryKey,t)),void 0===t.refetchOnReconnect&&(t.refetchOnReconnect="always"!==t.networkMode),void 0===t.throwOnError&&(t.throwOnError=!!t.suspense),!t.networkMode&&t.persister&&(t.networkMode="offlineFirst"),t.queryFn===xn&&(t.enabled=!1),t}defaultMutationOptions(e){return e?._defaulted?e:{...this.#b.mutations,...e?.mutationKey&&this.getMutationDefaults(e.mutationKey),...e,_defaulted:!0}}clear(){this.#w.clear(),this.#c.clear()}}({defaultOptions:{queries:{staleTime:3e4,gcTime:3e5,retry:1,refetchOnWindowFocus:!1},mutations:{retry:0}}}),Hn=Un,Bn={colors:{primary:"#0F172A",primarySoft:"#1E293B",onPrimary:"#FFFFFF",accent:"#0369A1",accentDark:"#075985",accentWash:"#EFF6FB",bg:"#F8FAFC",card:"#FFFFFF",fg:"#020617",muted:"#E8ECF1",mutedFg:"#475569",border:"#E2E8F0",borderStrong:"#CBD5E1"},status:{new:{fg:"#0369A1",wash:"#EFF6FB"},update:{fg:"#B45309",wash:"#FEF6EC"},skip:{fg:"#64748B",wash:"#F1F5F9"},danger:{fg:"#DC2626",wash:"#FEF2F2"},ok:{fg:"#15803D",wash:"#F0FDF4"}},space:{s1:"4px",s2:"8px",s3:"12px",s4:"16px",s5:"24px",s6:"32px"},radiusSm:"4px",radius:"6px",radiusLg:"8px",radiusPill:"999px",shadow:"0 1px 2px rgba(15, 23, 42, .06)",shadowLift:"0 4px 12px rgba(15, 23, 42, .10)",font:{sans:'-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',mono:'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace'},ease:"200ms cubic-bezier(.2, 0, .2, 1)",breakpoints:{wide:"1200px",medium:"960px",small:"782px"}},Wn=(0,s.createContext)(null),Qn=({children:e})=>{const t=(0,s.useMemo)(()=>{const e=window.transtrix||{};return{colors:Bn.colors,status:Bn.status,slug:e.slug||"transtrix",textDomain:e.textDomain||"transtrix",adminUrl:e.adminUrl||""}},[]);return(0,l.jsx)(Wn.Provider,{value:t,children:e})};n();var Kn,Vn,Gn=function(e,t){var r=arguments;if(null==t||!Mr.call(t,"css"))return a.createElement.apply(void 0,r);var n=r.length,i=new Array(n);i[0]=Dr,i[1]=function(e,t){var r={};for(var n in t)Mr.call(t,n)&&(r[n]=t[n]);return r[Ir]=e,r}(e,t);for(var s=2;s<n;s++)i[s]=r[s];return a.createElement.apply(null,i)};Kn=Gn||(Gn={}),Vn||(Vn=Kn.JSX||(Kn.JSX={}));var Zn=Rr(function(e,t){var r=Tr([e.styles],void 0,a.useContext(Ar)),n=a.useRef();return Fr(function(){var e=t.key+"-global",i=new t.sheet.constructor({key:e,nonce:t.sheet.nonce,container:t.sheet.container,speedy:t.sheet.isSpeedy}),s=!1,a=document.querySelector('style[data-emotion="'+e+" "+r.name+'"]');return t.sheet.tags.length&&(i.before=t.sheet.tags[0]),null!==a&&(s=!0,a.setAttribute("data-emotion",e),i.hydrate([a])),n.current=[i,s],function(){i.flush()}},[t]),Fr(function(){var e=n.current,i=e[0];if(e[1])e[1]=!1;else{if(void 0!==r.next&&gr(t,r.next,!0),i.tags.length){var s=i.tags[i.tags.length-1].nextElementSibling;i.before=s,i.flush()}t.insert("",r,i,!1)}},[t,r.name]),null});function Yn(){for(var e=arguments.length,t=new Array(e),r=0;r<e;r++)t[r]=arguments[r];return Tr(t)}const Xn=()=>(0,l.jsx)(Zn,{styles:Yn`
			/* This stylesheet loads on our screen only, so wp-admin's gutters are
			   ours to remove: the app is the canvas, edge to edge. */
			#wpcontent {
				padding-left: 0;
			}

			#wpbody-content {
				padding-bottom: 0;
			}

			#wpbody-content > .wrap:empty,
			#wpbody-content > .clear {
				display: none;
			}

			/* Colored toasts in our status palette, not toastify's pastels. */
			:root {
				--toastify-color-success: ${Bn.status.ok.fg};
				--toastify-color-error: ${Bn.status.danger.fg};
				--toastify-color-info: ${Bn.status.new.fg};
				--toastify-color-warning: ${Bn.status.update.fg};
			}

			#transtrix-app {
				margin: 0;
				min-height: calc( 100vh - 32px );
				background: ${Bn.colors.bg};
				color: ${Bn.colors.fg};
				font-family: ${Bn.font.sans};
				font-size: 14px;
				line-height: 1.5;
			}

			#transtrix-app *,
			#transtrix-app *::before,
			#transtrix-app *::after {
				box-sizing: border-box;
			}

			#transtrix-app a:not( [data-variant] ) {
				color: ${Bn.colors.accent};
				text-decoration: none;
			}

			#transtrix-app a:not( [data-variant] ):hover {
				color: ${Bn.colors.accentDark};
			}

			/* Underline on hover belongs to prose links only — never to tabs,
			   buttons or anything that already reads as a control. */
			#transtrix-app :where( p, li, td, dd, caption ) a:hover {
				text-decoration: underline;
			}

			/* wp-admin paints a blue box-shadow ring on every focused control.
			   Ours is the outline below, and only for keyboard focus. */
			#transtrix-app a:focus,
			#transtrix-app button:focus,
			#transtrix-app input:focus,
			#transtrix-app select:focus {
				box-shadow: none;
				outline: none;
			}

			#transtrix-app :focus-visible {
				outline: 2px solid ${Bn.colors.accent};
				outline-offset: 2px;
				border-radius: 3px;
			}

			#transtrix-app input[type='checkbox'],
			#transtrix-app input[type='radio'] {
				accent-color: ${Bn.colors.accent};
			}

			/* Drawn here, not by wp-admin: its radio has an off-centre dot and
			   the focus ring above would square its corners. */
			#transtrix-app input[type='radio'] {
				appearance: none;
				display: inline-grid;
				place-content: center;
				border: 1.5px solid ${Bn.colors.borderStrong};
				border-radius: 50%;
				background: ${Bn.colors.card};
				box-shadow: none;
				cursor: pointer;
				transition: border-color ${Bn.ease};
			}

			#transtrix-app input[type='radio']::before {
				content: '';
				float: none;
				width: 8px;
				height: 8px;
				margin: 0;
				border-radius: 50%;
				background: ${Bn.colors.accent};
				transform: scale( 0 );
				transition: transform ${Bn.ease};
			}

			#transtrix-app input[type='radio']:checked {
				border-color: ${Bn.colors.accent};
			}

			#transtrix-app input[type='radio']:checked::before {
				transform: scale( 1 );
			}

			#transtrix-app input[type='radio']:disabled {
				opacity: 0.5;
				cursor: not-allowed;
			}

			/* Tracking in em, not px, so it scales with each heading's own
			   size instead of being one fixed value for every level. */
			#transtrix-app h1,
			#transtrix-app h2,
			#transtrix-app h3 {
				letter-spacing: -0.01em;
				line-height: 1.3;
			}

			/* wp-admin injects notices above the mount point; keep them off the canvas edge. */
			#wpbody-content > .notice,
			#wpbody-content > .updated,
			#wpbody-content > .error {
				margin: ${Bn.space.s3} ${Bn.space.s5};
			}

			@media ( prefers-reduced-motion: reduce ) {
				#transtrix-app * {
					transition: none !important;
					animation: none !important;
				}
			}
		`}),Jn=Qr.button`
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 7px;
	min-height: 36px;
	padding: 7px ${Bn.space.s4};
	border-radius: ${Bn.radius};
	border: 1px solid ${Bn.colors.borderStrong};
	background: ${Bn.colors.card};
	color: ${Bn.colors.primary};
	font: inherit;
	font-weight: 500;
	line-height: 1.4;
	text-decoration: none;
	cursor: pointer;
	transition:
		background ${Bn.ease},
		border-color ${Bn.ease},
		color ${Bn.ease},
		transform 100ms ease-out;

	&:hover:not( :disabled ) {
		background: ${Bn.colors.muted};
		color: ${Bn.colors.primary};
		text-decoration: none;
	}

	/* Feedback lives on the press, not the release — a button that only
	   reacts on click-up reads as unresponsive while held. */
	&:active:not( :disabled ) {
		transform: scale( 0.97 );
	}

	@media ( prefers-reduced-motion: reduce ) {
		&:active:not( :disabled ) {
			transform: none;
		}
	}

	&[data-size='sm'] {
		min-height: 30px;
		padding: 4px ${Bn.space.s3};
		font-size: 12.5px;
	}

	&[data-size='lg'] {
		min-height: 44px;
		padding: 10px ${Bn.space.s5};
		font-size: 15px;
	}

	&[data-variant='primary'] {
		background: ${Bn.colors.accent};
		border-color: ${Bn.colors.accent};
		color: ${Bn.colors.onPrimary};
	}

	&[data-variant='primary']:hover:not( :disabled ) {
		background: ${Bn.colors.accentDark};
		border-color: ${Bn.colors.accentDark};
		color: ${Bn.colors.onPrimary};
	}

	&[data-variant='danger'] {
		color: ${Bn.status.danger.fg};
		border-color: #f5cfcf;
		background: ${Bn.colors.card};
	}

	&[data-variant='danger']:hover:not( :disabled ) {
		background: ${Bn.status.danger.wash};
		color: ${Bn.status.danger.fg};
	}

	&:disabled,
	&[aria-disabled='true'] {
		opacity: 0.5;
		cursor: not-allowed;
		pointer-events: none;
	}
`,ei=Qr.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${Bn.space.s3};
	align-items: center;
`,ti=({variant:e="secondary",size:t="md",as:r,...n})=>(0,l.jsx)(Jn,{as:r,"data-variant":e,"data-size":t,...n}),ri=Qr.section`
	background: ${Bn.colors.card};
	border: 1px solid ${Bn.colors.border};
	border-radius: ${Bn.radiusLg};
	box-shadow: ${Bn.shadow};
	padding: ${Bn.space.s5};
	min-width: 0;
	overflow-wrap: anywhere;
	transition:
		box-shadow ${Bn.ease},
		border-color ${Bn.ease};

	&:hover {
		box-shadow: ${Bn.shadowLift};
		border-color: ${Bn.colors.borderStrong};
	}

	> h2:first-of-type,
	> h3:first-of-type {
		margin-top: 0;
	}
`,ni=Qr.span`
	display: inline-block;
	padding: 5px 10px;
	border-radius: ${Bn.radiusSm};
	font-size: 13px;
	line-height: 1.4;
	white-space: nowrap;
	background: #f1f5f9;
	color: ${Bn.colors.mutedFg};
	border: 1px solid ${Bn.colors.border};

	b {
		margin-right: 4px;
		font-weight: 700;
		color: ${Bn.colors.primary};
	}
`,ii=(Qr.span`
	font-family: ${Bn.font.mono};
	font-size: 12.5px;
	color: ${Bn.colors.mutedFg};
`,ni),si=window.wp.i18n,ai={"plus-circle":"M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z","arrow-path":"M16.023 9.348h4.992V4.356m0 4.992-3.181-3.183a8.25 8.25 0 0 0-13.803 3.7M2.985 14.652H7.98v4.992m-4.994-4.992 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7","minus-circle":"M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z",warning:"M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z",copy:"M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75",check:"m4.5 12.75 6 6 9-13.5","check-circle":"M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",info:"m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z",download:"M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3",upload:"M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M7.5 7.5 12 3m0 0 4.5 4.5M12 3v13.5",globe:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0 0c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3 7.5 7.03 7.5 12s2.015 9 4.5 9ZM3.6 9h16.8M3.6 15h16.8","arrow-right":"M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3",layers:"m3.75 7.5 8.25-4.5 8.25 4.5-8.25 4.5L3.75 7.5Zm0 4.5 8.25 4.5 8.25-4.5m-16.5 4.5 8.25 4.5 8.25-4.5",database:"M12 7.5c4.556 0 8.25-1.231 8.25-2.75S16.556 2 12 2 3.75 3.231 3.75 4.75 7.444 7.5 12 7.5Zm8.25-2.75v14.5c0 1.519-3.694 2.75-8.25 2.75s-8.25-1.231-8.25-2.75V4.75M20.25 12c0 1.519-3.694 2.75-8.25 2.75S3.75 13.519 3.75 12",archive:"m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z",wordpress:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0 0a8.949 8.949 0 0 0 4.951-1.488A3.987 3.987 0 0 0 13 16h-2a3.987 3.987 0 0 0-3.951 3.512A8.949 8.949 0 0 0 12 21Zm3-11.25a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",map:"M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z",puzzle:"M14.25 6.087c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.036-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959v0a.64.64 0 0 1-.657.643 48.39 48.39 0 0 1-4.163-.3c.186 1.613.293 3.25.315 4.907a.656.656 0 0 1-.658.663v0c-.355 0-.676-.186-.959-.401a1.647 1.647 0 0 0-1.003-.349c-1.036 0-1.875 1.007-1.875 2.25s.84 2.25 1.875 2.25c.369 0 .713-.128 1.003-.349.283-.215.604-.401.959-.401v0c.31 0 .555.26.532.57a48.039 48.039 0 0 1-.642 5.056c1.518.19 3.058.309 4.616.354a.64.64 0 0 0 .657-.643v0c0-.355-.186-.676-.401-.959a1.647 1.647 0 0 1-.349-1.003c0-1.035 1.008-1.875 2.25-1.875 1.243 0 2.25.84 2.25 1.875 0 .369-.128.713-.349 1.003-.215.283-.4.604-.4.959v0c0 .333.277.599.61.58a48.1 48.1 0 0 0 5.427-.63 48.05 48.05 0 0 0 .582-4.717.532.532 0 0 0-.533-.57v0c-.355 0-.676.186-.959.401-.29.221-.634.349-1.003.349-1.035 0-1.875-1.007-1.875-2.25s.84-2.25 1.875-2.25c.369 0 .713.128 1.003.349.283.215.604.401.959.401v0a.656.656 0 0 0 .658-.663 48.422 48.422 0 0 0-.37-5.36c-1.886.342-3.81.574-5.766.689a.578.578 0 0 1-.61-.58v0Z",cart:"M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z",layout:"M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z",structure:"M6.429 9.75 2.25 12l4.179 2.25m0-4.5 5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0 4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0-5.571 3-5.571-3",tag:"M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3Z M6 6h.008v.008H6V6Z",collection:"M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 0 1 0 3.75H5.625a1.875 1.875 0 0 1 0-3.75Z",eye:"M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",search:"m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z",clock:"M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",cog:"M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.03 7.03 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z","chevron-right":"m8.25 4.5 7.5 7.5-7.5 7.5","chevron-down":"m19.5 8.25-7.5 7.5-7.5-7.5","chevron-up":"m4.5 15.75 7.5-7.5 7.5 7.5","arrow-left":"M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18",photo:"m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M18 6.75h.008v.008H18V6.75Z M2.25 19.5V4.5a2.25 2.25 0 0 1 2.25-2.25h15A2.25 2.25 0 0 1 21.75 4.5v15a2.25 2.25 0 0 1-2.25 2.25h-15A2.25 2.25 0 0 1 2.25 19.5Z",link:"M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244",x:"M6 18 18 6M6 6l12 12",trash:"m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0",lock:"M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z",undo:"M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3",key:"M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z",transfer:"M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5",play:"M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 0 1 0 1.971l-11.54 6.347a1.125 1.125 0 0 1-1.667-.985V5.653Z",doc:"M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25M9 16.5v.75m3-3v3M15 12v5.25m-4.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"},oi=Qr.svg`
	flex: none;
	display: block;
`,li=({name:e,size:t=16,...r})=>{const n=ai[e];return n?(0,l.jsx)(oi,{viewBox:"0 0 24 24",width:t,height:t,fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",focusable:"false",...r,children:(0,l.jsx)("path",{d:n})}):null};function ci(e){if(null==e)return window;if("[object Window]"!==e.toString()){var t=e.ownerDocument;return t&&t.defaultView||window}return e}function di(e){return e instanceof ci(e).Element||e instanceof Element}function ui(e){return e instanceof ci(e).HTMLElement||e instanceof HTMLElement}function pi(e){return"undefined"!=typeof ShadowRoot&&(e instanceof ci(e).ShadowRoot||e instanceof ShadowRoot)}var hi=Math.max,fi=Math.min,mi=Math.round;function xi(){var e=navigator.userAgentData;return null!=e&&e.brands&&Array.isArray(e.brands)?e.brands.map(function(e){return e.brand+"/"+e.version}).join(" "):navigator.userAgent}function gi(){return!/^((?!chrome|android).)*safari/i.test(xi())}function yi(e,t,r){void 0===t&&(t=!1),void 0===r&&(r=!1);var n=e.getBoundingClientRect(),i=1,s=1;t&&ui(e)&&(i=e.offsetWidth>0&&mi(n.width)/e.offsetWidth||1,s=e.offsetHeight>0&&mi(n.height)/e.offsetHeight||1);var a=(di(e)?ci(e):window).visualViewport,o=!gi()&&r,l=(n.left+(o&&a?a.offsetLeft:0))/i,c=(n.top+(o&&a?a.offsetTop:0))/s,d=n.width/i,u=n.height/s;return{width:d,height:u,top:c,right:l+d,bottom:c+u,left:l,x:l,y:c}}function bi(e){var t=ci(e);return{scrollLeft:t.pageXOffset,scrollTop:t.pageYOffset}}function vi(e){return e?(e.nodeName||"").toLowerCase():null}function _i(e){return((di(e)?e.ownerDocument:e.document)||window.document).documentElement}function wi(e){return yi(_i(e)).left+bi(e).scrollLeft}function ji(e){return ci(e).getComputedStyle(e)}function ki(e){var t=ji(e),r=t.overflow,n=t.overflowX,i=t.overflowY;return/auto|scroll|overlay|hidden/.test(r+i+n)}function $i(e,t,r){void 0===r&&(r=!1);var n=ui(t),i=ui(t)&&function(e){var t=e.getBoundingClientRect(),r=mi(t.width)/e.offsetWidth||1,n=mi(t.height)/e.offsetHeight||1;return 1!==r||1!==n}(t),s=_i(t),a=yi(e,i,r),o={scrollLeft:0,scrollTop:0},l={x:0,y:0};return(n||!n&&!r)&&(("body"!==vi(t)||ki(s))&&(o=function(e){return e!==ci(e)&&ui(e)?{scrollLeft:(t=e).scrollLeft,scrollTop:t.scrollTop}:bi(e);var t}(t)),ui(t)?((l=yi(t,!0)).x+=t.clientLeft,l.y+=t.clientTop):s&&(l.x=wi(s))),{x:a.left+o.scrollLeft-l.x,y:a.top+o.scrollTop-l.y,width:a.width,height:a.height}}function Ci(e){var t=yi(e),r=e.offsetWidth,n=e.offsetHeight;return Math.abs(t.width-r)<=1&&(r=t.width),Math.abs(t.height-n)<=1&&(n=t.height),{x:e.offsetLeft,y:e.offsetTop,width:r,height:n}}function Si(e){return"html"===vi(e)?e:e.assignedSlot||e.parentNode||(pi(e)?e.host:null)||_i(e)}function Ei(e){return["html","body","#document"].indexOf(vi(e))>=0?e.ownerDocument.body:ui(e)&&ki(e)?e:Ei(Si(e))}function Ti(e,t){var r;void 0===t&&(t=[]);var n=Ei(e),i=n===(null==(r=e.ownerDocument)?void 0:r.body),s=ci(n),a=i?[s].concat(s.visualViewport||[],ki(n)?n:[]):n,o=t.concat(a);return i?o:o.concat(Ti(Si(a)))}function Oi(e){return["table","td","th"].indexOf(vi(e))>=0}function Pi(e){return ui(e)&&"fixed"!==ji(e).position?e.offsetParent:null}function Fi(e){for(var t=ci(e),r=Pi(e);r&&Oi(r)&&"static"===ji(r).position;)r=Pi(r);return r&&("html"===vi(r)||"body"===vi(r)&&"static"===ji(r).position)?t:r||function(e){var t=/firefox/i.test(xi());if(/Trident/i.test(xi())&&ui(e)&&"fixed"===ji(e).position)return null;var r=Si(e);for(pi(r)&&(r=r.host);ui(r)&&["html","body"].indexOf(vi(r))<0;){var n=ji(r);if("none"!==n.transform||"none"!==n.perspective||"paint"===n.contain||-1!==["transform","perspective"].indexOf(n.willChange)||t&&"filter"===n.willChange||t&&n.filter&&"none"!==n.filter)return r;r=r.parentNode}return null}(e)||t}var Li="top",Ri="bottom",Ai="right",Mi="left",Ii="auto",Ni=[Li,Ri,Ai,Mi],Di="start",zi="end",qi="viewport",Ui="popper",Hi=Ni.reduce(function(e,t){return e.concat([t+"-"+Di,t+"-"+zi])},[]),Bi=[].concat(Ni,[Ii]).reduce(function(e,t){return e.concat([t,t+"-"+Di,t+"-"+zi])},[]),Wi=["beforeRead","read","afterRead","beforeMain","main","afterMain","beforeWrite","write","afterWrite"];function Qi(e){var t=new Map,r=new Set,n=[];function i(e){r.add(e.name),[].concat(e.requires||[],e.requiresIfExists||[]).forEach(function(e){if(!r.has(e)){var n=t.get(e);n&&i(n)}}),n.push(e)}return e.forEach(function(e){t.set(e.name,e)}),e.forEach(function(e){r.has(e.name)||i(e)}),n}var Ki={placement:"bottom",modifiers:[],strategy:"absolute"};function Vi(){for(var e=arguments.length,t=new Array(e),r=0;r<e;r++)t[r]=arguments[r];return!t.some(function(e){return!(e&&"function"==typeof e.getBoundingClientRect)})}function Gi(e){void 0===e&&(e={});var t=e,r=t.defaultModifiers,n=void 0===r?[]:r,i=t.defaultOptions,s=void 0===i?Ki:i;return function(e,t,r){void 0===r&&(r=s);var i,a,o={placement:"bottom",orderedModifiers:[],options:Object.assign({},Ki,s),modifiersData:{},elements:{reference:e,popper:t},attributes:{},styles:{}},l=[],c=!1,d={state:o,setOptions:function(r){var i="function"==typeof r?r(o.options):r;u(),o.options=Object.assign({},s,o.options,i),o.scrollParents={reference:di(e)?Ti(e):e.contextElement?Ti(e.contextElement):[],popper:Ti(t)};var a,c,p=function(e){var t=Qi(e);return Wi.reduce(function(e,r){return e.concat(t.filter(function(e){return e.phase===r}))},[])}((a=[].concat(n,o.options.modifiers),c=a.reduce(function(e,t){var r=e[t.name];return e[t.name]=r?Object.assign({},r,t,{options:Object.assign({},r.options,t.options),data:Object.assign({},r.data,t.data)}):t,e},{}),Object.keys(c).map(function(e){return c[e]})));return o.orderedModifiers=p.filter(function(e){return e.enabled}),o.orderedModifiers.forEach(function(e){var t=e.name,r=e.options,n=void 0===r?{}:r,i=e.effect;if("function"==typeof i){var s=i({state:o,name:t,instance:d,options:n});l.push(s||function(){})}}),d.update()},forceUpdate:function(){if(!c){var e=o.elements,t=e.reference,r=e.popper;if(Vi(t,r)){o.rects={reference:$i(t,Fi(r),"fixed"===o.options.strategy),popper:Ci(r)},o.reset=!1,o.placement=o.options.placement,o.orderedModifiers.forEach(function(e){return o.modifiersData[e.name]=Object.assign({},e.data)});for(var n=0;n<o.orderedModifiers.length;n++)if(!0!==o.reset){var i=o.orderedModifiers[n],s=i.fn,a=i.options,l=void 0===a?{}:a,u=i.name;"function"==typeof s&&(o=s({state:o,options:l,name:u,instance:d})||o)}else o.reset=!1,n=-1}}},update:(i=function(){return new Promise(function(e){d.forceUpdate(),e(o)})},function(){return a||(a=new Promise(function(e){Promise.resolve().then(function(){a=void 0,e(i())})})),a}),destroy:function(){u(),c=!0}};if(!Vi(e,t))return d;function u(){l.forEach(function(e){return e()}),l=[]}return d.setOptions(r).then(function(e){!c&&r.onFirstUpdate&&r.onFirstUpdate(e)}),d}}var Zi={passive:!0};function Yi(e){return e.split("-")[0]}function Xi(e){return e.split("-")[1]}function Ji(e){return["top","bottom"].indexOf(e)>=0?"x":"y"}function es(e){var t,r=e.reference,n=e.element,i=e.placement,s=i?Yi(i):null,a=i?Xi(i):null,o=r.x+r.width/2-n.width/2,l=r.y+r.height/2-n.height/2;switch(s){case Li:t={x:o,y:r.y-n.height};break;case Ri:t={x:o,y:r.y+r.height};break;case Ai:t={x:r.x+r.width,y:l};break;case Mi:t={x:r.x-n.width,y:l};break;default:t={x:r.x,y:r.y}}var c=s?Ji(s):null;if(null!=c){var d="y"===c?"height":"width";switch(a){case Di:t[c]=t[c]-(r[d]/2-n[d]/2);break;case zi:t[c]=t[c]+(r[d]/2-n[d]/2)}}return t}var ts={top:"auto",right:"auto",bottom:"auto",left:"auto"};function rs(e){var t,r=e.popper,n=e.popperRect,i=e.placement,s=e.variation,a=e.offsets,o=e.position,l=e.gpuAcceleration,c=e.adaptive,d=e.roundOffsets,u=e.isFixed,p=a.x,h=void 0===p?0:p,f=a.y,m=void 0===f?0:f,x="function"==typeof d?d({x:h,y:m}):{x:h,y:m};h=x.x,m=x.y;var g=a.hasOwnProperty("x"),y=a.hasOwnProperty("y"),b=Mi,v=Li,_=window;if(c){var w=Fi(r),j="clientHeight",k="clientWidth";w===ci(r)&&"static"!==ji(w=_i(r)).position&&"absolute"===o&&(j="scrollHeight",k="scrollWidth"),(i===Li||(i===Mi||i===Ai)&&s===zi)&&(v=Ri,m-=(u&&w===_&&_.visualViewport?_.visualViewport.height:w[j])-n.height,m*=l?1:-1),i!==Mi&&(i!==Li&&i!==Ri||s!==zi)||(b=Ai,h-=(u&&w===_&&_.visualViewport?_.visualViewport.width:w[k])-n.width,h*=l?1:-1)}var $,C=Object.assign({position:o},c&&ts),S=!0===d?function(e,t){var r=e.x,n=e.y,i=t.devicePixelRatio||1;return{x:mi(r*i)/i||0,y:mi(n*i)/i||0}}({x:h,y:m},ci(r)):{x:h,y:m};return h=S.x,m=S.y,l?Object.assign({},C,(($={})[v]=y?"0":"",$[b]=g?"0":"",$.transform=(_.devicePixelRatio||1)<=1?"translate("+h+"px, "+m+"px)":"translate3d("+h+"px, "+m+"px, 0)",$)):Object.assign({},C,((t={})[v]=y?m+"px":"",t[b]=g?h+"px":"",t.transform="",t))}const ns={name:"applyStyles",enabled:!0,phase:"write",fn:function(e){var t=e.state;Object.keys(t.elements).forEach(function(e){var r=t.styles[e]||{},n=t.attributes[e]||{},i=t.elements[e];ui(i)&&vi(i)&&(Object.assign(i.style,r),Object.keys(n).forEach(function(e){var t=n[e];!1===t?i.removeAttribute(e):i.setAttribute(e,!0===t?"":t)}))})},effect:function(e){var t=e.state,r={popper:{position:t.options.strategy,left:"0",top:"0",margin:"0"},arrow:{position:"absolute"},reference:{}};return Object.assign(t.elements.popper.style,r.popper),t.styles=r,t.elements.arrow&&Object.assign(t.elements.arrow.style,r.arrow),function(){Object.keys(t.elements).forEach(function(e){var n=t.elements[e],i=t.attributes[e]||{},s=Object.keys(t.styles.hasOwnProperty(e)?t.styles[e]:r[e]).reduce(function(e,t){return e[t]="",e},{});ui(n)&&vi(n)&&(Object.assign(n.style,s),Object.keys(i).forEach(function(e){n.removeAttribute(e)}))})}},requires:["computeStyles"]},is={name:"offset",enabled:!0,phase:"main",requires:["popperOffsets"],fn:function(e){var t=e.state,r=e.options,n=e.name,i=r.offset,s=void 0===i?[0,0]:i,a=Bi.reduce(function(e,r){return e[r]=function(e,t,r){var n=Yi(e),i=[Mi,Li].indexOf(n)>=0?-1:1,s="function"==typeof r?r(Object.assign({},t,{placement:e})):r,a=s[0],o=s[1];return a=a||0,o=(o||0)*i,[Mi,Ai].indexOf(n)>=0?{x:o,y:a}:{x:a,y:o}}(r,t.rects,s),e},{}),o=a[t.placement],l=o.x,c=o.y;null!=t.modifiersData.popperOffsets&&(t.modifiersData.popperOffsets.x+=l,t.modifiersData.popperOffsets.y+=c),t.modifiersData[n]=a}};var ss={left:"right",right:"left",bottom:"top",top:"bottom"};function as(e){return e.replace(/left|right|bottom|top/g,function(e){return ss[e]})}var os={start:"end",end:"start"};function ls(e){return e.replace(/start|end/g,function(e){return os[e]})}function cs(e,t){var r=t.getRootNode&&t.getRootNode();if(e.contains(t))return!0;if(r&&pi(r)){var n=t;do{if(n&&e.isSameNode(n))return!0;n=n.parentNode||n.host}while(n)}return!1}function ds(e){return Object.assign({},e,{left:e.x,top:e.y,right:e.x+e.width,bottom:e.y+e.height})}function us(e,t,r){return t===qi?ds(function(e,t){var r=ci(e),n=_i(e),i=r.visualViewport,s=n.clientWidth,a=n.clientHeight,o=0,l=0;if(i){s=i.width,a=i.height;var c=gi();(c||!c&&"fixed"===t)&&(o=i.offsetLeft,l=i.offsetTop)}return{width:s,height:a,x:o+wi(e),y:l}}(e,r)):di(t)?function(e,t){var r=yi(e,!1,"fixed"===t);return r.top=r.top+e.clientTop,r.left=r.left+e.clientLeft,r.bottom=r.top+e.clientHeight,r.right=r.left+e.clientWidth,r.width=e.clientWidth,r.height=e.clientHeight,r.x=r.left,r.y=r.top,r}(t,r):ds(function(e){var t,r=_i(e),n=bi(e),i=null==(t=e.ownerDocument)?void 0:t.body,s=hi(r.scrollWidth,r.clientWidth,i?i.scrollWidth:0,i?i.clientWidth:0),a=hi(r.scrollHeight,r.clientHeight,i?i.scrollHeight:0,i?i.clientHeight:0),o=-n.scrollLeft+wi(e),l=-n.scrollTop;return"rtl"===ji(i||r).direction&&(o+=hi(r.clientWidth,i?i.clientWidth:0)-s),{width:s,height:a,x:o,y:l}}(_i(e)))}function ps(e){return Object.assign({},{top:0,right:0,bottom:0,left:0},e)}function hs(e,t){return t.reduce(function(t,r){return t[r]=e,t},{})}function fs(e,t){void 0===t&&(t={});var r=t,n=r.placement,i=void 0===n?e.placement:n,s=r.strategy,a=void 0===s?e.strategy:s,o=r.boundary,l=void 0===o?"clippingParents":o,c=r.rootBoundary,d=void 0===c?qi:c,u=r.elementContext,p=void 0===u?Ui:u,h=r.altBoundary,f=void 0!==h&&h,m=r.padding,x=void 0===m?0:m,g=ps("number"!=typeof x?x:hs(x,Ni)),y=p===Ui?"reference":Ui,b=e.rects.popper,v=e.elements[f?y:p],_=function(e,t,r,n){var i="clippingParents"===t?function(e){var t=Ti(Si(e)),r=["absolute","fixed"].indexOf(ji(e).position)>=0&&ui(e)?Fi(e):e;return di(r)?t.filter(function(e){return di(e)&&cs(e,r)&&"body"!==vi(e)}):[]}(e):[].concat(t),s=[].concat(i,[r]),a=s[0],o=s.reduce(function(t,r){var i=us(e,r,n);return t.top=hi(i.top,t.top),t.right=fi(i.right,t.right),t.bottom=fi(i.bottom,t.bottom),t.left=hi(i.left,t.left),t},us(e,a,n));return o.width=o.right-o.left,o.height=o.bottom-o.top,o.x=o.left,o.y=o.top,o}(di(v)?v:v.contextElement||_i(e.elements.popper),l,d,a),w=yi(e.elements.reference),j=es({reference:w,element:b,strategy:"absolute",placement:i}),k=ds(Object.assign({},b,j)),$=p===Ui?k:w,C={top:_.top-$.top+g.top,bottom:$.bottom-_.bottom+g.bottom,left:_.left-$.left+g.left,right:$.right-_.right+g.right},S=e.modifiersData.offset;if(p===Ui&&S){var E=S[i];Object.keys(C).forEach(function(e){var t=[Ai,Ri].indexOf(e)>=0?1:-1,r=[Li,Ri].indexOf(e)>=0?"y":"x";C[e]+=E[r]*t})}return C}const ms={name:"flip",enabled:!0,phase:"main",fn:function(e){var t=e.state,r=e.options,n=e.name;if(!t.modifiersData[n]._skip){for(var i=r.mainAxis,s=void 0===i||i,a=r.altAxis,o=void 0===a||a,l=r.fallbackPlacements,c=r.padding,d=r.boundary,u=r.rootBoundary,p=r.altBoundary,h=r.flipVariations,f=void 0===h||h,m=r.allowedAutoPlacements,x=t.options.placement,g=Yi(x),y=l||(g!==x&&f?function(e){if(Yi(e)===Ii)return[];var t=as(e);return[ls(e),t,ls(t)]}(x):[as(x)]),b=[x].concat(y).reduce(function(e,r){return e.concat(Yi(r)===Ii?function(e,t){void 0===t&&(t={});var r=t,n=r.placement,i=r.boundary,s=r.rootBoundary,a=r.padding,o=r.flipVariations,l=r.allowedAutoPlacements,c=void 0===l?Bi:l,d=Xi(n),u=d?o?Hi:Hi.filter(function(e){return Xi(e)===d}):Ni,p=u.filter(function(e){return c.indexOf(e)>=0});0===p.length&&(p=u);var h=p.reduce(function(t,r){return t[r]=fs(e,{placement:r,boundary:i,rootBoundary:s,padding:a})[Yi(r)],t},{});return Object.keys(h).sort(function(e,t){return h[e]-h[t]})}(t,{placement:r,boundary:d,rootBoundary:u,padding:c,flipVariations:f,allowedAutoPlacements:m}):r)},[]),v=t.rects.reference,_=t.rects.popper,w=new Map,j=!0,k=b[0],$=0;$<b.length;$++){var C=b[$],S=Yi(C),E=Xi(C)===Di,T=[Li,Ri].indexOf(S)>=0,O=T?"width":"height",P=fs(t,{placement:C,boundary:d,rootBoundary:u,altBoundary:p,padding:c}),F=T?E?Ai:Mi:E?Ri:Li;v[O]>_[O]&&(F=as(F));var L=as(F),R=[];if(s&&R.push(P[S]<=0),o&&R.push(P[F]<=0,P[L]<=0),R.every(function(e){return e})){k=C,j=!1;break}w.set(C,R)}if(j)for(var A=function(e){var t=b.find(function(t){var r=w.get(t);if(r)return r.slice(0,e).every(function(e){return e})});if(t)return k=t,"break"},M=f?3:1;M>0&&"break"!==A(M);M--);t.placement!==k&&(t.modifiersData[n]._skip=!0,t.placement=k,t.reset=!0)}},requiresIfExists:["offset"],data:{_skip:!1}};function xs(e,t,r){return hi(e,fi(t,r))}const gs={name:"preventOverflow",enabled:!0,phase:"main",fn:function(e){var t=e.state,r=e.options,n=e.name,i=r.mainAxis,s=void 0===i||i,a=r.altAxis,o=void 0!==a&&a,l=r.boundary,c=r.rootBoundary,d=r.altBoundary,u=r.padding,p=r.tether,h=void 0===p||p,f=r.tetherOffset,m=void 0===f?0:f,x=fs(t,{boundary:l,rootBoundary:c,padding:u,altBoundary:d}),g=Yi(t.placement),y=Xi(t.placement),b=!y,v=Ji(g),_="x"===v?"y":"x",w=t.modifiersData.popperOffsets,j=t.rects.reference,k=t.rects.popper,$="function"==typeof m?m(Object.assign({},t.rects,{placement:t.placement})):m,C="number"==typeof $?{mainAxis:$,altAxis:$}:Object.assign({mainAxis:0,altAxis:0},$),S=t.modifiersData.offset?t.modifiersData.offset[t.placement]:null,E={x:0,y:0};if(w){if(s){var T,O="y"===v?Li:Mi,P="y"===v?Ri:Ai,F="y"===v?"height":"width",L=w[v],R=L+x[O],A=L-x[P],M=h?-k[F]/2:0,I=y===Di?j[F]:k[F],N=y===Di?-k[F]:-j[F],D=t.elements.arrow,z=h&&D?Ci(D):{width:0,height:0},q=t.modifiersData["arrow#persistent"]?t.modifiersData["arrow#persistent"].padding:{top:0,right:0,bottom:0,left:0},U=q[O],H=q[P],B=xs(0,j[F],z[F]),W=b?j[F]/2-M-B-U-C.mainAxis:I-B-U-C.mainAxis,Q=b?-j[F]/2+M+B+H+C.mainAxis:N+B+H+C.mainAxis,K=t.elements.arrow&&Fi(t.elements.arrow),V=K?"y"===v?K.clientTop||0:K.clientLeft||0:0,G=null!=(T=null==S?void 0:S[v])?T:0,Z=L+Q-G,Y=xs(h?fi(R,L+W-G-V):R,L,h?hi(A,Z):A);w[v]=Y,E[v]=Y-L}if(o){var X,J="x"===v?Li:Mi,ee="x"===v?Ri:Ai,te=w[_],re="y"===_?"height":"width",ne=te+x[J],ie=te-x[ee],se=-1!==[Li,Mi].indexOf(g),ae=null!=(X=null==S?void 0:S[_])?X:0,oe=se?ne:te-j[re]-k[re]-ae+C.altAxis,le=se?te+j[re]+k[re]-ae-C.altAxis:ie,ce=h&&se?function(e,t,r){var n=xs(e,t,r);return n>r?r:n}(oe,te,le):xs(h?oe:ne,te,h?le:ie);w[_]=ce,E[_]=ce-te}t.modifiersData[n]=E}},requiresIfExists:["offset"]};function ys(e,t,r){return void 0===r&&(r={x:0,y:0}),{top:e.top-t.height-r.y,right:e.right-t.width+r.x,bottom:e.bottom-t.height+r.y,left:e.left-t.width-r.x}}function bs(e){return[Li,Ai,Ri,Mi].some(function(t){return e[t]>=0})}var vs=Gi({defaultModifiers:[{name:"eventListeners",enabled:!0,phase:"write",fn:function(){},effect:function(e){var t=e.state,r=e.instance,n=e.options,i=n.scroll,s=void 0===i||i,a=n.resize,o=void 0===a||a,l=ci(t.elements.popper),c=[].concat(t.scrollParents.reference,t.scrollParents.popper);return s&&c.forEach(function(e){e.addEventListener("scroll",r.update,Zi)}),o&&l.addEventListener("resize",r.update,Zi),function(){s&&c.forEach(function(e){e.removeEventListener("scroll",r.update,Zi)}),o&&l.removeEventListener("resize",r.update,Zi)}},data:{}},{name:"popperOffsets",enabled:!0,phase:"read",fn:function(e){var t=e.state,r=e.name;t.modifiersData[r]=es({reference:t.rects.reference,element:t.rects.popper,strategy:"absolute",placement:t.placement})},data:{}},{name:"computeStyles",enabled:!0,phase:"beforeWrite",fn:function(e){var t=e.state,r=e.options,n=r.gpuAcceleration,i=void 0===n||n,s=r.adaptive,a=void 0===s||s,o=r.roundOffsets,l=void 0===o||o,c={placement:Yi(t.placement),variation:Xi(t.placement),popper:t.elements.popper,popperRect:t.rects.popper,gpuAcceleration:i,isFixed:"fixed"===t.options.strategy};null!=t.modifiersData.popperOffsets&&(t.styles.popper=Object.assign({},t.styles.popper,rs(Object.assign({},c,{offsets:t.modifiersData.popperOffsets,position:t.options.strategy,adaptive:a,roundOffsets:l})))),null!=t.modifiersData.arrow&&(t.styles.arrow=Object.assign({},t.styles.arrow,rs(Object.assign({},c,{offsets:t.modifiersData.arrow,position:"absolute",adaptive:!1,roundOffsets:l})))),t.attributes.popper=Object.assign({},t.attributes.popper,{"data-popper-placement":t.placement})},data:{}},ns,is,ms,gs,{name:"arrow",enabled:!0,phase:"main",fn:function(e){var t,r=e.state,n=e.name,i=e.options,s=r.elements.arrow,a=r.modifiersData.popperOffsets,o=Yi(r.placement),l=Ji(o),c=[Mi,Ai].indexOf(o)>=0?"height":"width";if(s&&a){var d=function(e,t){return ps("number"!=typeof(e="function"==typeof e?e(Object.assign({},t.rects,{placement:t.placement})):e)?e:hs(e,Ni))}(i.padding,r),u=Ci(s),p="y"===l?Li:Mi,h="y"===l?Ri:Ai,f=r.rects.reference[c]+r.rects.reference[l]-a[l]-r.rects.popper[c],m=a[l]-r.rects.reference[l],x=Fi(s),g=x?"y"===l?x.clientHeight||0:x.clientWidth||0:0,y=f/2-m/2,b=d[p],v=g-u[c]-d[h],_=g/2-u[c]/2+y,w=xs(b,_,v),j=l;r.modifiersData[n]=((t={})[j]=w,t.centerOffset=w-_,t)}},effect:function(e){var t=e.state,r=e.options.element,n=void 0===r?"[data-popper-arrow]":r;null!=n&&("string"!=typeof n||(n=t.elements.popper.querySelector(n)))&&cs(t.elements.popper,n)&&(t.elements.arrow=n)},requires:["popperOffsets"],requiresIfExists:["preventOverflow"]},{name:"hide",enabled:!0,phase:"main",requiresIfExists:["preventOverflow"],fn:function(e){var t=e.state,r=e.name,n=t.rects.reference,i=t.rects.popper,s=t.modifiersData.preventOverflow,a=fs(t,{elementContext:"reference"}),o=fs(t,{altBoundary:!0}),l=ys(a,n),c=ys(o,i,s),d=bs(l),u=bs(c);t.modifiersData[r]={referenceClippingOffsets:l,popperEscapeOffsets:c,isReferenceHidden:d,hasPopperEscaped:u},t.attributes.popper=Object.assign({},t.attributes.popper,{"data-popper-reference-hidden":d,"data-popper-escaped":u})}}]}),_s="tippy-content",ws="tippy-arrow",js="tippy-svg-arrow",ks={passive:!0,capture:!0},$s=function(){return document.body};function Cs(e,t,r){return Array.isArray(e)?e[t]??(Array.isArray(r)?r[t]:r):e}function Ss(e,t){var r={}.toString.call(e);return 0===r.indexOf("[object")&&r.indexOf(t+"]")>-1}function Es(e,t){return"function"==typeof e?e.apply(void 0,t):e}function Ts(e,t){return 0===t?e:function(n){clearTimeout(r),r=setTimeout(function(){e(n)},t)};var r}function Os(e){return[].concat(e)}function Ps(e,t){-1===e.indexOf(t)&&e.push(t)}function Fs(e){return[].slice.call(e)}function Ls(e){return Object.keys(e).reduce(function(t,r){return void 0!==e[r]&&(t[r]=e[r]),t},{})}function Rs(){return document.createElement("div")}function As(e){return["Element","Fragment"].some(function(t){return Ss(e,t)})}function Ms(e,t){e.forEach(function(e){e&&(e.style.transitionDuration=t+"ms")})}function Is(e,t){e.forEach(function(e){e&&e.setAttribute("data-state",t)})}function Ns(e,t,r){var n=t+"EventListener";["transitionend","webkitTransitionEnd"].forEach(function(t){e[n](t,r)})}function Ds(e,t){for(var r=t;r;){var n;if(e.contains(r))return!0;r=null==r.getRootNode||null==(n=r.getRootNode())?void 0:n.host}return!1}var zs={isTouch:!1},qs=0;function Us(){zs.isTouch||(zs.isTouch=!0,window.performance&&document.addEventListener("mousemove",Hs))}function Hs(){var e=performance.now();e-qs<20&&(zs.isTouch=!1,document.removeEventListener("mousemove",Hs)),qs=e}function Bs(){var e,t=document.activeElement;if((e=t)&&e._tippy&&e._tippy.reference===e){var r=t._tippy;t.blur&&!r.state.isVisible&&t.blur()}}var Ws=!("undefined"==typeof window||"undefined"==typeof document||!window.msCrypto),Qs=Object.assign({appendTo:$s,aria:{content:"auto",expanded:"auto"},delay:0,duration:[300,250],getReferenceClientRect:null,hideOnClick:!0,ignoreAttributes:!1,interactive:!1,interactiveBorder:2,interactiveDebounce:0,moveTransition:"",offset:[0,10],onAfterUpdate:function(){},onBeforeUpdate:function(){},onCreate:function(){},onDestroy:function(){},onHidden:function(){},onHide:function(){},onMount:function(){},onShow:function(){},onShown:function(){},onTrigger:function(){},onUntrigger:function(){},onClickOutside:function(){},placement:"top",plugins:[],popperOptions:{},render:null,showOnCreate:!1,touch:!0,trigger:"mouseenter focus",triggerTarget:null},{animateFill:!1,followCursor:!1,inlinePositioning:!1,sticky:!1},{allowHTML:!1,animation:"fade",arrow:!0,content:"",inertia:!1,maxWidth:350,role:"tooltip",theme:"",zIndex:9999}),Ks=Object.keys(Qs);function Vs(e){var t=(e.plugins||[]).reduce(function(t,r){var n,i=r.name,s=r.defaultValue;return i&&(t[i]=void 0!==e[i]?e[i]:null!=(n=Qs[i])?n:s),t},{});return Object.assign({},e,t)}function Gs(e,t){var r=Object.assign({},t,{content:Es(t.content,[e])},t.ignoreAttributes?{}:function(e,t){return(t?Object.keys(Vs(Object.assign({},Qs,{plugins:t}))):Ks).reduce(function(t,r){var n=(e.getAttribute("data-tippy-"+r)||"").trim();if(!n)return t;if("content"===r)t[r]=n;else try{t[r]=JSON.parse(n)}catch(e){t[r]=n}return t},{})}(e,t.plugins));return r.aria=Object.assign({},Qs.aria,r.aria),r.aria={expanded:"auto"===r.aria.expanded?t.interactive:r.aria.expanded,content:"auto"===r.aria.content?t.interactive?null:"describedby":r.aria.content},r}function Zs(e,t){e.innerHTML=t}function Ys(e){var t=Rs();return!0===e?t.className=ws:(t.className=js,As(e)?t.appendChild(e):Zs(t,e)),t}function Xs(e,t){As(t.content)?(Zs(e,""),e.appendChild(t.content)):"function"!=typeof t.content&&(t.allowHTML?Zs(e,t.content):e.textContent=t.content)}function Js(e){var t=e.firstElementChild,r=Fs(t.children);return{box:t,content:r.find(function(e){return e.classList.contains(_s)}),arrow:r.find(function(e){return e.classList.contains(ws)||e.classList.contains(js)}),backdrop:r.find(function(e){return e.classList.contains("tippy-backdrop")})}}function ea(e){var t=Rs(),r=Rs();r.className="tippy-box",r.setAttribute("data-state","hidden"),r.setAttribute("tabindex","-1");var n=Rs();function i(r,n){var i=Js(t),s=i.box,a=i.content,o=i.arrow;n.theme?s.setAttribute("data-theme",n.theme):s.removeAttribute("data-theme"),"string"==typeof n.animation?s.setAttribute("data-animation",n.animation):s.removeAttribute("data-animation"),n.inertia?s.setAttribute("data-inertia",""):s.removeAttribute("data-inertia"),s.style.maxWidth="number"==typeof n.maxWidth?n.maxWidth+"px":n.maxWidth,n.role?s.setAttribute("role",n.role):s.removeAttribute("role"),r.content===n.content&&r.allowHTML===n.allowHTML||Xs(a,e.props),n.arrow?o?r.arrow!==n.arrow&&(s.removeChild(o),s.appendChild(Ys(n.arrow))):s.appendChild(Ys(n.arrow)):o&&s.removeChild(o)}return n.className=_s,n.setAttribute("data-state","hidden"),Xs(n,e.props),t.appendChild(r),r.appendChild(n),i(e.props,e.props),{popper:t,onUpdate:i}}ea.$$tippy=!0;var ta=1,ra=[],na=[];function ia(e,t){var r,n,i,s,a,o,l,c,d=Gs(e,Object.assign({},Qs,Vs(Ls(t)))),u=!1,p=!1,h=!1,f=!1,m=[],x=Ts(K,d.interactiveDebounce),g=ta++,y=(c=d.plugins).filter(function(e,t){return c.indexOf(e)===t}),b={id:g,reference:e,popper:Rs(),popperInstance:null,props:d,state:{isEnabled:!0,isVisible:!1,isDestroyed:!1,isMounted:!1,isShown:!1},plugins:y,clearDelayTimeouts:function(){clearTimeout(r),clearTimeout(n),cancelAnimationFrame(i)},setProps:function(t){if(!b.state.isDestroyed){L("onBeforeUpdate",[b,t]),W();var r=b.props,n=Gs(e,Object.assign({},r,Ls(t),{ignoreAttributes:!0}));b.props=n,B(),r.interactiveDebounce!==n.interactiveDebounce&&(M(),x=Ts(K,n.interactiveDebounce)),r.triggerTarget&&!n.triggerTarget?Os(r.triggerTarget).forEach(function(e){e.removeAttribute("aria-expanded")}):n.triggerTarget&&e.removeAttribute("aria-expanded"),A(),F(),w&&w(r,n),b.popperInstance&&(Y(),J().forEach(function(e){requestAnimationFrame(e._tippy.popperInstance.forceUpdate)})),L("onAfterUpdate",[b,t])}},setContent:function(e){b.setProps({content:e})},show:function(){var e=b.state.isVisible,t=b.state.isDestroyed,r=!b.state.isEnabled,n=zs.isTouch&&!b.props.touch,i=Cs(b.props.duration,0,Qs.duration);if(!(e||t||r||n||E().hasAttribute("disabled")||(L("onShow",[b],!1),!1===b.props.onShow(b)))){if(b.state.isVisible=!0,S()&&(_.style.visibility="visible"),F(),z(),b.state.isMounted||(_.style.transition="none"),S()){var s=O();Ms([s.box,s.content],0)}o=function(){var e;if(b.state.isVisible&&!f){if(f=!0,_.offsetHeight,_.style.transition=b.props.moveTransition,S()&&b.props.animation){var t=O(),r=t.box,n=t.content;Ms([r,n],i),Is([r,n],"visible")}R(),A(),Ps(na,b),null==(e=b.popperInstance)||e.forceUpdate(),L("onMount",[b]),b.props.animation&&S()&&function(e){U(e,function(){b.state.isShown=!0,L("onShown",[b])})}(i)}},function(){var e,t=b.props.appendTo,r=E();(e=b.props.interactive&&t===$s||"parent"===t?r.parentNode:Es(t,[r])).contains(_)||e.appendChild(_),b.state.isMounted=!0,Y()}()}},hide:function(){var e=!b.state.isVisible,t=b.state.isDestroyed,r=!b.state.isEnabled,n=Cs(b.props.duration,1,Qs.duration);if(!(e||t||r)&&(L("onHide",[b],!1),!1!==b.props.onHide(b))){if(b.state.isVisible=!1,b.state.isShown=!1,f=!1,u=!1,S()&&(_.style.visibility="hidden"),M(),q(),F(!0),S()){var i=O(),s=i.box,a=i.content;b.props.animation&&(Ms([s,a],n),Is([s,a],"hidden"))}R(),A(),b.props.animation?S()&&function(e,t){U(e,function(){!b.state.isVisible&&_.parentNode&&_.parentNode.contains(_)&&t()})}(n,b.unmount):b.unmount()}},hideWithInteractivity:function(e){T().addEventListener("mousemove",x),Ps(ra,x),x(e)},enable:function(){b.state.isEnabled=!0},disable:function(){b.hide(),b.state.isEnabled=!1},unmount:function(){b.state.isVisible&&b.hide(),b.state.isMounted&&(X(),J().forEach(function(e){e._tippy.unmount()}),_.parentNode&&_.parentNode.removeChild(_),na=na.filter(function(e){return e!==b}),b.state.isMounted=!1,L("onHidden",[b]))},destroy:function(){b.state.isDestroyed||(b.clearDelayTimeouts(),b.unmount(),W(),delete e._tippy,b.state.isDestroyed=!0,L("onDestroy",[b]))}};if(!d.render)return b;var v=d.render(b),_=v.popper,w=v.onUpdate;_.setAttribute("data-tippy-root",""),_.id="tippy-"+b.id,b.popper=_,e._tippy=b,_._tippy=b;var j=y.map(function(e){return e.fn(b)}),k=e.hasAttribute("aria-expanded");return B(),A(),F(),L("onCreate",[b]),d.showOnCreate&&ee(),_.addEventListener("mouseenter",function(){b.props.interactive&&b.state.isVisible&&b.clearDelayTimeouts()}),_.addEventListener("mouseleave",function(){b.props.interactive&&b.props.trigger.indexOf("mouseenter")>=0&&T().addEventListener("mousemove",x)}),b;function $(){var e=b.props.touch;return Array.isArray(e)?e:[e,0]}function C(){return"hold"===$()[0]}function S(){var e;return!(null==(e=b.props.render)||!e.$$tippy)}function E(){return l||e}function T(){var e,t,r=E().parentNode;return r?null!=(t=Os(r)[0])&&null!=(e=t.ownerDocument)&&e.body?t.ownerDocument:document:document}function O(){return Js(_)}function P(e){return b.state.isMounted&&!b.state.isVisible||zs.isTouch||s&&"focus"===s.type?0:Cs(b.props.delay,e?0:1,Qs.delay)}function F(e){void 0===e&&(e=!1),_.style.pointerEvents=b.props.interactive&&!e?"":"none",_.style.zIndex=""+b.props.zIndex}function L(e,t,r){var n;void 0===r&&(r=!0),j.forEach(function(r){r[e]&&r[e].apply(r,t)}),r&&(n=b.props)[e].apply(n,t)}function R(){var t=b.props.aria;if(t.content){var r="aria-"+t.content,n=_.id;Os(b.props.triggerTarget||e).forEach(function(e){var t=e.getAttribute(r);if(b.state.isVisible)e.setAttribute(r,t?t+" "+n:n);else{var i=t&&t.replace(n,"").trim();i?e.setAttribute(r,i):e.removeAttribute(r)}})}}function A(){!k&&b.props.aria.expanded&&Os(b.props.triggerTarget||e).forEach(function(e){b.props.interactive?e.setAttribute("aria-expanded",b.state.isVisible&&e===E()?"true":"false"):e.removeAttribute("aria-expanded")})}function M(){T().removeEventListener("mousemove",x),ra=ra.filter(function(e){return e!==x})}function I(t){if(!zs.isTouch||!h&&"mousedown"!==t.type){var r=t.composedPath&&t.composedPath()[0]||t.target;if(!b.props.interactive||!Ds(_,r)){if(Os(b.props.triggerTarget||e).some(function(e){return Ds(e,r)})){if(zs.isTouch)return;if(b.state.isVisible&&b.props.trigger.indexOf("click")>=0)return}else L("onClickOutside",[b,t]);!0===b.props.hideOnClick&&(b.clearDelayTimeouts(),b.hide(),p=!0,setTimeout(function(){p=!1}),b.state.isMounted||q())}}}function N(){h=!0}function D(){h=!1}function z(){var e=T();e.addEventListener("mousedown",I,!0),e.addEventListener("touchend",I,ks),e.addEventListener("touchstart",D,ks),e.addEventListener("touchmove",N,ks)}function q(){var e=T();e.removeEventListener("mousedown",I,!0),e.removeEventListener("touchend",I,ks),e.removeEventListener("touchstart",D,ks),e.removeEventListener("touchmove",N,ks)}function U(e,t){var r=O().box;function n(e){e.target===r&&(Ns(r,"remove",n),t())}if(0===e)return t();Ns(r,"remove",a),Ns(r,"add",n),a=n}function H(t,r,n){void 0===n&&(n=!1),Os(b.props.triggerTarget||e).forEach(function(e){e.addEventListener(t,r,n),m.push({node:e,eventType:t,handler:r,options:n})})}function B(){var e;C()&&(H("touchstart",Q,{passive:!0}),H("touchend",V,{passive:!0})),(e=b.props.trigger,e.split(/\s+/).filter(Boolean)).forEach(function(e){if("manual"!==e)switch(H(e,Q),e){case"mouseenter":H("mouseleave",V);break;case"focus":H(Ws?"focusout":"blur",G);break;case"focusin":H("focusout",G)}})}function W(){m.forEach(function(e){var t=e.node,r=e.eventType,n=e.handler,i=e.options;t.removeEventListener(r,n,i)}),m=[]}function Q(e){var t,r=!1;if(b.state.isEnabled&&!Z(e)&&!p){var n="focus"===(null==(t=s)?void 0:t.type);s=e,l=e.currentTarget,A(),!b.state.isVisible&&Ss(e,"MouseEvent")&&ra.forEach(function(t){return t(e)}),"click"===e.type&&(b.props.trigger.indexOf("mouseenter")<0||u)&&!1!==b.props.hideOnClick&&b.state.isVisible?r=!0:ee(e),"click"===e.type&&(u=!r),r&&!n&&te(e)}}function K(e){var t=e.target,r=E().contains(t)||_.contains(t);if("mousemove"!==e.type||!r){var n=J().concat(_).map(function(e){var t,r=null==(t=e._tippy.popperInstance)?void 0:t.state;return r?{popperRect:e.getBoundingClientRect(),popperState:r,props:d}:null}).filter(Boolean);(function(e,t){var r=t.clientX,n=t.clientY;return e.every(function(e){var t=e.popperRect,i=e.popperState,s=e.props.interactiveBorder,a=i.placement.split("-")[0],o=i.modifiersData.offset;if(!o)return!0;var l="bottom"===a?o.top.y:0,c="top"===a?o.bottom.y:0,d="right"===a?o.left.x:0,u="left"===a?o.right.x:0,p=t.top-n+l>s,h=n-t.bottom-c>s,f=t.left-r+d>s,m=r-t.right-u>s;return p||h||f||m})})(n,e)&&(M(),te(e))}}function V(e){Z(e)||b.props.trigger.indexOf("click")>=0&&u||(b.props.interactive?b.hideWithInteractivity(e):te(e))}function G(e){b.props.trigger.indexOf("focusin")<0&&e.target!==E()||b.props.interactive&&e.relatedTarget&&_.contains(e.relatedTarget)||te(e)}function Z(e){return!!zs.isTouch&&C()!==e.type.indexOf("touch")>=0}function Y(){X();var t=b.props,r=t.popperOptions,n=t.placement,i=t.offset,s=t.getReferenceClientRect,a=t.moveTransition,l=S()?Js(_).arrow:null,c=s?{getBoundingClientRect:s,contextElement:s.contextElement||E()}:e,d=[{name:"offset",options:{offset:i}},{name:"preventOverflow",options:{padding:{top:2,bottom:2,left:5,right:5}}},{name:"flip",options:{padding:5}},{name:"computeStyles",options:{adaptive:!a}},{name:"$$tippy",enabled:!0,phase:"beforeWrite",requires:["computeStyles"],fn:function(e){var t=e.state;if(S()){var r=O().box;["placement","reference-hidden","escaped"].forEach(function(e){"placement"===e?r.setAttribute("data-placement",t.placement):t.attributes.popper["data-popper-"+e]?r.setAttribute("data-"+e,""):r.removeAttribute("data-"+e)}),t.attributes.popper={}}}}];S()&&l&&d.push({name:"arrow",options:{element:l,padding:3}}),d.push.apply(d,(null==r?void 0:r.modifiers)||[]),b.popperInstance=vs(c,_,Object.assign({},r,{placement:n,onFirstUpdate:o,modifiers:d}))}function X(){b.popperInstance&&(b.popperInstance.destroy(),b.popperInstance=null)}function J(){return Fs(_.querySelectorAll("[data-tippy-root]"))}function ee(e){b.clearDelayTimeouts(),e&&L("onTrigger",[b,e]),z();var t=P(!0),n=$(),i=n[0],s=n[1];zs.isTouch&&"hold"===i&&s&&(t=s),t?r=setTimeout(function(){b.show()},t):b.show()}function te(e){if(b.clearDelayTimeouts(),L("onUntrigger",[b,e]),b.state.isVisible){if(!(b.props.trigger.indexOf("mouseenter")>=0&&b.props.trigger.indexOf("click")>=0&&["mouseleave","mousemove"].indexOf(e.type)>=0&&u)){var t=P(!1);t?n=setTimeout(function(){b.state.isVisible&&b.hide()},t):i=requestAnimationFrame(function(){b.hide()})}}else q()}}function sa(e,t){void 0===t&&(t={});var r=Qs.plugins.concat(t.plugins||[]);document.addEventListener("touchstart",Us,ks),window.addEventListener("blur",Bs);var n,i=Object.assign({},t,{plugins:r}),s=(n=e,As(n)?[n]:function(e){return Ss(e,"NodeList")}(n)?Fs(n):Array.isArray(n)?n:Fs(document.querySelectorAll(n))).reduce(function(e,t){var r=t&&ia(t,i);return r&&e.push(r),e},[]);return As(e)?s[0]:s}sa.defaultProps=Qs,sa.setDefaultProps=function(e){Object.keys(e).forEach(function(t){Qs[t]=e[t]})},sa.currentInput=zs,Object.assign({},ns,{effect:function(e){var t=e.state,r={popper:{position:t.options.strategy,left:"0",top:"0",margin:"0"},arrow:{position:"absolute"},reference:{}};Object.assign(t.elements.popper.style,r.popper),t.styles=r,t.elements.arrow&&Object.assign(t.elements.arrow.style,r.arrow)}}),sa.setDefaultProps({render:ea});const aa=sa;function oa(e,t){if(null==e)return{};var r,n,i={},s=Object.keys(e);for(n=0;n<s.length;n++)r=s[n],t.indexOf(r)>=0||(i[r]=e[r]);return i}var la="undefined"!=typeof window&&"undefined"!=typeof document;function ca(e,t){e&&("function"==typeof e&&e(t),{}.hasOwnProperty.call(e,"current")&&(e.current=t))}function da(){return la&&document.createElement("div")}function ua(e,t){if(e===t)return!0;if("object"==typeof e&&null!=e&&"object"==typeof t&&null!=t){if(Object.keys(e).length!==Object.keys(t).length)return!1;for(var r in e){if(!t.hasOwnProperty(r))return!1;if(!ua(e[r],t[r]))return!1}return!0}return!1}function pa(e){var t=[];return e.forEach(function(e){t.find(function(t){return ua(e,t)})||t.push(e)}),t}var ha=la?a.useLayoutEffect:a.useEffect;function fa(e,t,r){r.split(/\s+/).forEach(function(r){r&&e.classList[t](r)})}var ma={name:"className",defaultValue:"",fn:function(e){var t=e.popper.firstElementChild,r=function(){var t;return!!(null==(t=e.props.render)?void 0:t.$$tippy)};function n(){e.props.className&&!r()||fa(t,"add",e.props.className)}return{onCreate:n,onBeforeUpdate:function(){r()&&fa(t,"remove",e.props.className)},onAfterUpdate:n}}};function xa(e){return function(t){var r,n,i=t.children,s=t.content,l=t.visible,c=t.singleton,d=t.render,u=t.reference,p=t.disabled,h=void 0!==p&&p,f=t.ignoreAttributes,m=void 0===f||f,x=(t.__source,t.__self,oa(t,["children","content","visible","singleton","render","reference","disabled","ignoreAttributes","__source","__self"])),g=void 0!==l,y=void 0!==c,b=(0,a.useState)(!1),v=b[0],_=b[1],w=(0,a.useState)({}),j=w[0],k=w[1],$=(0,a.useState)(),C=$[0],S=$[1],E=(r=function(){return{container:da(),renders:1}},(n=(0,a.useRef)()).current||(n.current="function"==typeof r?r():r),n.current),T=Object.assign({ignoreAttributes:m},x,{content:E.container});g&&(T.trigger="manual",T.hideOnClick=!1),y&&(h=!0);var O=T,P=T.plugins||[];d&&(O=Object.assign({},T,{plugins:y&&null!=c.data?[].concat(P,[{fn:function(){return{onTrigger:function(e,t){var r=c.data.children.find(function(e){return e.instance.reference===t.currentTarget});e.state.$$activeSingletonInstance=r.instance,S(r.content)}}}}]):P,render:function(){return{popper:E.container}}}));var F=[u].concat(i?[i.type]:[]);return ha(function(){var t=u;u&&u.hasOwnProperty("current")&&(t=u.current);var r=e(t||E.ref||da(),Object.assign({},O,{plugins:[ma].concat(T.plugins||[])}));return E.instance=r,h&&r.disable(),l&&r.show(),y&&c.hook({instance:r,content:s,props:O,setSingletonContent:S}),_(!0),function(){r.destroy(),null==c||c.cleanup(r)}},F),ha(function(){var e,t,r,n,i;if(1!==E.renders){var a=E.instance;a.setProps((t=a.props,r=O,Object.assign({},r,{popperOptions:Object.assign({},t.popperOptions,r.popperOptions,{modifiers:pa([].concat((null==(n=t.popperOptions)?void 0:n.modifiers)||[],(null==(i=r.popperOptions)?void 0:i.modifiers)||[]))})}))),null==(e=a.popperInstance)||e.forceUpdate(),h?a.disable():a.enable(),g&&(l?a.show():a.hide()),y&&c.hook({instance:a,content:s,props:O,setSingletonContent:S})}else E.renders++}),ha(function(){var e;if(d){var t=E.instance;t.setProps({popperOptions:Object.assign({},t.props.popperOptions,{modifiers:[].concat(((null==(e=t.props.popperOptions)?void 0:e.modifiers)||[]).filter(function(e){return"$$tippyReact"!==e.name}),[{name:"$$tippyReact",enabled:!0,phase:"beforeWrite",requires:["computeStyles"],fn:function(e){var t,r=e.state,n=null==(t=r.modifiersData)?void 0:t.hide;j.placement===r.placement&&j.referenceHidden===(null==n?void 0:n.isReferenceHidden)&&j.escaped===(null==n?void 0:n.hasPopperEscaped)||k({placement:r.placement,referenceHidden:null==n?void 0:n.isReferenceHidden,escaped:null==n?void 0:n.hasPopperEscaped}),r.attributes.popper={}}}])})})}},[j.placement,j.referenceHidden,j.escaped].concat(F)),o().createElement(o().Fragment,null,i?(0,a.cloneElement)(i,{ref:function(e){E.ref=e,ca(i.ref,e)}}):null,v&&(0,ye.createPortal)(d?d(function(e){var t={"data-placement":e.placement};return e.referenceHidden&&(t["data-reference-hidden"]=""),e.escaped&&(t["data-escaped"]=""),t}(j),C,E.instance):s,E.container))}}var ga=function(e,t){return(0,a.forwardRef)(function(r,n){var i=r.children,s=oa(r,["children"]);return o().createElement(e,Object.assign({},t,s),i?(0,a.cloneElement)(i,{ref:function(e){ca(n,e),ca(i.ref,e)}}):null)})};const ya=ga(xa(aa)),ba=({label:e,children:t})=>(0,l.jsx)(ya,{content:e,delay:[200,0],children:t}),va=Qr.div`
	display: flex;
	align-items: stretch;
	overflow: hidden;
	background: ${Bn.colors.bg};
	border: 1px solid ${Bn.colors.borderStrong};
	border-radius: ${Bn.radius};

	code {
		flex: 1;
		min-width: 0;
		align-self: center;
		padding: ${Bn.space.s2} ${Bn.space.s3};
		background: none;
		font-family: ${Bn.font.mono};
		font-size: 12.5px;
		line-height: 1.6;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		color: ${Bn.colors.fg};
	}

	button {
		flex: none;
		display: grid;
		place-items: center;
		width: 40px;
		padding: 0;
		border: 0;
		border-left: 1px solid ${Bn.colors.borderStrong};
		border-radius: 0;
		background: none;
		color: ${Bn.colors.accent};
		cursor: pointer;

		&:hover {
			color: ${Bn.colors.accentDark};
			background: ${Bn.colors.accentWash};
		}

		&[data-copied] {
			color: ${Bn.status.ok.fg};
		}

		&:focus-visible {
			outline: 2px solid ${Bn.colors.accentDark};
			outline-offset: -4px;
		}
	}
`,_a=({value:e})=>{const[t,r]=(0,s.useState)(!1);(0,s.useEffect)(()=>{if(!t)return;const e=setTimeout(()=>r(!1),1500);return()=>clearTimeout(e)},[t]);const n=t?(0,si.__)("Copied","transtrix"):(0,si.__)("Copy","transtrix");return(0,l.jsxs)(va,{children:[(0,l.jsx)("code",{title:e,children:e}),(0,l.jsx)(ba,{label:n,children:(0,l.jsx)("button",{type:"button",onClick:async()=>{try{await window.navigator.clipboard.writeText(e),r(!0)}catch{it.error((0,si.__)("Could not copy. Select the text instead.","transtrix"))}},"aria-label":n,"data-copied":t||void 0,children:(0,l.jsx)(li,{name:t?"check":"copy",size:16})})}),(0,l.jsx)("span",{className:"screen-reader-text","aria-live":"polite",children:t?n:""})]})},wa=({title:e,meta:t})=>(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)("span",{className:"t-title",children:e}),t&&(0,l.jsx)("span",{className:"t-meta",children:t})]}),ja=Qr.button`
	display: inline-flex;
	align-items: center;
	gap: 6px;
	border: 0;
	padding: 0;
	background: none;
	font: inherit;
	color: inherit;
	text-transform: inherit;
	letter-spacing: inherit;
	cursor: pointer;

	span {
		font-size: 9px;
		opacity: 0.65;
	}

	&:hover span {
		opacity: 1;
	}
`,ka=Qr.div`
	overflow-x: auto;
	background: ${Bn.colors.card};
	border: 1px solid ${Bn.colors.border};
	border-radius: ${Bn.radiusLg};
`,$a=Qr.table`
	width: 100%;
	border-collapse: collapse;
	font-size: 13.5px;

	caption {
		text-align: left;
		padding: ${Bn.space.s3} ${Bn.space.s4} 0;
		color: ${Bn.colors.mutedFg};
		font-size: 13px;
	}

	th,
	td {
		text-align: left;
		padding: 10px ${Bn.space.s4};
		height: 40px;
		border-bottom: 1px solid ${Bn.colors.border};
		vertical-align: middle;
	}

	thead th {
		background: ${Bn.colors.muted};
		border-bottom: 1px solid ${Bn.colors.borderStrong};
		color: ${Bn.colors.mutedFg};
		font-size: 12px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		white-space: nowrap;
	}

	tbody tr:last-child td {
		border-bottom: 0;
	}

	tbody tr:hover {
		background: #fbfcfd;
	}

	td.num {
		font-family: ${Bn.font.mono};
		text-align: right;
		white-space: nowrap;
	}

	td.is-empty {
		text-align: center;
		color: ${Bn.colors.mutedFg};
		padding: ${Bn.space.s5};
	}

	.t-title {
		font-weight: 500;
		color: ${Bn.colors.primary};
	}

	.t-meta {
		display: block;
		font-size: 12px;
		color: ${Bn.colors.mutedFg};
		font-family: ${Bn.font.mono};
	}
`,Ca=({columns:e,rows:t,rowKey:r=e=>e.id,caption:n,empty:i,defaultSort:a})=>{const[o,c]=(0,s.useState)(a??{key:null,dir:"desc"}),d=(0,s.useMemo)(()=>{const r=e.find(e=>e.key===o.key);if(!r)return t;const n=r.sortValue??(e=>e[r.key]),i="asc"===o.dir?1:-1;return[...t].sort((e,t)=>{const r=n(e),s=n(t);return r===s?0:(r>s?1:-1)*i})},[t,e,o]);return(0,l.jsx)(ka,{children:(0,l.jsxs)($a,{children:[n&&(0,l.jsx)("caption",{children:n}),(0,l.jsx)("thead",{children:(0,l.jsx)("tr",{children:e.map(e=>(0,l.jsx)("th",{scope:"col","aria-sort":o.key===e.key?"asc"===o.dir?"ascending":"descending":void 0,style:e.width?{width:e.width}:void 0,children:e.sortable?(0,l.jsxs)(ja,{type:"button",onClick:()=>{return t=e.key,c(e=>({key:t,dir:e.key===t&&"asc"===e.dir?"desc":"asc"}));var t},"aria-label":e.label,children:[e.label,(0,l.jsx)("span",{"aria-hidden":"true",children:o.key===e.key?"asc"===o.dir?"▲":"▼":"⇅"})]}):e.label},e.key))})}),(0,l.jsx)("tbody",{children:d.length?d.map((t,n)=>(0,l.jsx)("tr",{children:e.map(e=>(0,l.jsx)("td",{className:e.numeric?"num":void 0,children:e.render?e.render(t):t[e.key]},e.key))},r(t,n))):(0,l.jsx)("tr",{children:(0,l.jsx)("td",{colSpan:e.length,className:"is-empty",children:i})})})]})})},Sa=Qr.dl`
	display: grid;
	grid-template-columns: max-content minmax( 0, 1fr );
	gap: 0 ${Bn.space.s4};
	margin: 0;

	@media ( max-width: ${Bn.breakpoints.small} ) {
		grid-template-columns: 1fr;
	}
`,Ea=Qr.div`
	display: contents;

	dt {
		grid-column: 1;
		color: ${Bn.colors.mutedFg};
		font-size: 13px;
		padding: ${Bn.space.s2} 0;
		display: flex;
		align-items: center;
		gap: ${Bn.space.s2};
	}

	dd {
		grid-column: 2;
		margin: 0;
		min-width: 0;
		font-size: 13px;
		color: ${Bn.colors.primary};
		padding: ${Bn.space.s2} 0;
		/* Filesystem paths have no spaces to break on. */
		overflow-wrap: anywhere;
		word-break: break-word;
	}

	/* Machine values (ids, paths, versions) opt in to monospace. */
	dd code {
		font-family: ${Bn.font.mono};
		background: none;
		padding: 0;
	}

	& + & dt,
	& + & dd {
		border-top: 1px solid ${Bn.colors.border};
	}

	@media ( max-width: ${Bn.breakpoints.small} ) {
		dt,
		dd {
			grid-column: 1;
			padding: 0;
		}

		dt {
			padding-top: ${Bn.space.s2};
		}

		dd {
			padding-bottom: ${Bn.space.s2};
		}

		& + & dt {
			border-top: 1px solid ${Bn.colors.border};
		}

		& + & dd {
			border-top: none;
		}
	}
`,Ta=({items:e})=>(0,l.jsx)(Sa,{children:e.map(([e,t,r])=>(0,l.jsxs)(Ea,{children:[(0,l.jsxs)("dt",{children:[r&&(0,l.jsx)(li,{name:r,size:14}),e]}),(0,l.jsx)("dd",{children:t})]},e))}),Oa=Qr.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	flex: 1;
	gap: ${Bn.space.s3};
	padding: ${Bn.space.s6} ${Bn.space.s5};
	text-align: center;
	background: ${Bn.colors.card};
	border: 2px dashed ${Bn.colors.borderStrong};
	border-radius: ${Bn.radiusLg};
	transition:
		border-color ${Bn.ease},
		background ${Bn.ease};

	&:hover,
	&[data-over='yes'] {
		border-color: ${Bn.colors.accent};
		background: ${Bn.colors.accentWash};
	}

	> svg {
		color: ${Bn.colors.mutedFg};
	}

	h3 {
		margin: 0;
		font-size: 16px;
		color: ${Bn.colors.primary};
	}

	p {
		margin: 0;
		font-size: 13px;
		color: ${Bn.colors.mutedFg};
	}
`,Pa=({onFile:e,accept:t=".zip",busy:r=!1,title:n,hint:i})=>{const a=(0,s.useRef)(null),[o,c]=(0,s.useState)(!1),d=t=>{t&&!r&&e(t)};return(0,l.jsxs)(Oa,{"data-over":o?"yes":"no",onDragOver:e=>{e.preventDefault(),c(!0)},onDragLeave:()=>c(!1),onDrop:e=>{e.preventDefault(),c(!1),d(e.dataTransfer.files?.[0])},children:[(0,l.jsx)(li,{name:"upload",size:40}),(0,l.jsx)("h3",{children:n||(0,si.__)("Drop a package here, or choose a file","transtrix")}),i&&(0,l.jsx)("p",{children:i}),(0,l.jsx)(ti,{variant:"primary",disabled:r,onClick:()=>a.current?.click(),children:r?(0,si.__)("Uploading…","transtrix"):(0,si.__)("Choose file","transtrix")}),(0,l.jsx)("input",{ref:a,type:"file",accept:t,hidden:!0,onChange:e=>{d(e.target.files?.[0]),e.target.value=""}})]})},Fa=Qr.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: ${Bn.space.s2};
	padding: ${Bn.space.s6};
	text-align: center;
	border: 1px dashed ${Bn.colors.borderStrong};
	border-radius: ${Bn.radiusLg};
	background: ${Bn.colors.card};
	color: ${Bn.colors.mutedFg};

	> svg {
		color: ${Bn.colors.borderStrong};
	}

	h3 {
		margin: 0;
		font-size: 15px;
		color: ${Bn.colors.primary};
	}

	p {
		margin: 0 0 ${Bn.space.s2};
		max-width: 46ch;
	}
`,La=({title:e,description:t,action:r,icon:n="archive"})=>(0,l.jsxs)(Fa,{children:[(0,l.jsx)(li,{name:n,size:32}),(0,l.jsx)("h3",{children:e}),t&&(0,l.jsx)("p",{children:t}),r]}),Ra=window.transtrix||{restUrl:"",restNonce:""},Aa=e=>403===e||401===e?(0,si.__)("Your session expired. Reload the page and try again.","transtrix"):413===e?(0,si.__)("This server’s upload limit is lower than this file needs. Ask your host to raise it, then try again.","transtrix"):e>=500?(0,si.__)("The server did not finish this request. Try again.","transtrix"):(0,si.__)("Could not reach the server. Check your connection and try again.","transtrix");class Ma extends Error{constructor(e,t,r){super(e),this.name="ApiError",this.status=t,this.code=r&&r.code?r.code:"",this.payload=r}}const Ia=async(e,{method:t="GET",body:r,query:n,formData:i,keepalive:s,timeout:a}={})=>{const o={"X-WP-Nonce":Ra.restNonce};i||(o["Content-Type"]="application/json");const l=a?new AbortController:null,c=l?setTimeout(()=>l.abort(),a):null;let d,u;try{d=await fetch(((e,t)=>{const r=`${Ra.restUrl.replace(/\/$/,"")}${e.startsWith("/")?e:`/${e}`}`;if(!t)return r;const n=Object.fromEntries(Object.entries(t).filter(([,e])=>void 0!==e&&""!==e&&null!==e)),i=new URLSearchParams(n).toString();return i?`${r}${r.includes("?")?"&":"?"}${i}`:r})(e,n),{method:t,headers:o,body:i||(void 0!==r?JSON.stringify(r):void 0),credentials:"same-origin",keepalive:s,signal:l?l.signal:void 0}),u=await(async e=>{const t=await e.text();if(!t)return null;try{return JSON.parse(t)}catch(e){return t}})(d)}catch(e){if(l&&l.signal.aborted)throw new Ma(Aa(0),0,null);throw e}finally{clearTimeout(c)}if(!d.ok){const e=u&&"object"==typeof u&&"internal_server_error"===u.code&&(0,si.__)("The server hit an error and stopped. Try again. If it happens again, the site’s PHP error log shows the cause.","transtrix")||u&&"object"==typeof u&&u.message||Aa(d.status);throw new Ma(e,d.status,u)}return u},Na=Ra,Da=(e,t,r)=>[.866*(e-t),.5*(e+t)-r],za=e=>Math.round(100*e)/100,qa=e=>e.map(([e,t])=>`${za(e)},${za(t)}`).join(" "),Ua={t:"#7DD3FC",l:"#0EA5E9",r:"#0369A1"},Ha={dark:{bg:["#1E293B","#0F172A"],line:"#E2E8F0",second:{t:"#FFFFFF",l:"#E2E8F0",r:"#94A3B8"}},light:{bg:["#FFFFFF","#EFF6FB"],line:"#0F172A",second:{t:"#475569",l:"#1E293B",r:"#0F172A"}}};Ha.none={...Ha.light,bg:null,second:Ha.dark.second};const Ba=({x:e,y:t,s:r,color:n})=>{const i=qa([Da(0,0,r),Da(r,0,r),Da(r,r,r),Da(0,r,r)]),s=qa([Da(0,r,r),Da(r,r,r),Da(r,r,0),Da(0,r,0)]),a=qa([Da(r,r,r),Da(r,0,r),Da(r,0,0),Da(r,r,0)]);return(0,l.jsxs)("g",{transform:`translate(${e} ${t})`,children:[(0,l.jsx)("ellipse",{cy:.5*r+1.5,rx:.866*r,ry:.54*r,fill:"#000",opacity:".45",filter:"url(#tx-blur)"}),(0,l.jsx)("polygon",{points:s,fill:n.l}),(0,l.jsx)("polygon",{points:s,fill:"url(#tx-gloss-side)"}),(0,l.jsx)("polygon",{points:a,fill:n.r}),(0,l.jsx)("polygon",{points:a,fill:"url(#tx-shade)"}),(0,l.jsx)("polygon",{points:i,fill:n.t}),(0,l.jsx)("polygon",{points:i,fill:"url(#tx-gloss-top)"}),(0,l.jsx)("polyline",{points:qa([Da(0,r,r),Da(r,r,r),Da(r,0,r)]),fill:"none",stroke:"#fff",strokeOpacity:".6",strokeWidth:".8",strokeLinejoin:"round"}),(0,l.jsx)("line",{y2:r,stroke:"#fff",strokeOpacity:".35",strokeWidth:".8"})]})},Wa=({x:e,y:t,line:r,animate:n})=>(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)("circle",{cx:e,cy:t,r:"3.2",fill:"none",stroke:r,strokeWidth:"1.8"}),(0,l.jsx)("circle",{cx:e,cy:t,r:"1.4",fill:Ua.t,children:n&&(0,l.jsx)("animate",{attributeName:"r",values:"1.4;1.4;2.6;1.4;1.4;2.6;1.4",keyTimes:"0;.43;.48;.56;.93;.98;1",dur:"4.4s",repeatCount:"indefinite"})})]}),Qa=({path:e,children:t})=>(0,l.jsxs)("g",{children:[t,(0,l.jsx)("animateMotion",{path:e,keyPoints:"0;0;.5;.5;1;1",keyTimes:"0;.18;.43;.68;.93;1",calcMode:"spline",keySplines:"0 0 1 1;.65 0 .35 1;0 0 1 1;.65 0 .35 1;0 0 1 1",dur:"4.4s",repeatCount:"indefinite"})]}),Ka=({size:e=40,tile:t="dark",label:r,animate:n=!1})=>{const i=Ha[t]||Ha.dark,s=`tx-bg-${t}`,a=n&&!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;return(0,l.jsxs)("svg",{viewBox:i.bg||a?"0 0 64 64":"8 10 48 48",width:e,height:e,role:r?"img":void 0,"aria-label":r,"aria-hidden":r?void 0:"true",focusable:"false",style:{display:"block",flex:"none"},children:[(0,l.jsxs)("defs",{children:[i.bg&&(0,l.jsxs)("linearGradient",{id:s,x1:"0",y1:"0",x2:"0",y2:"1",children:[(0,l.jsx)("stop",{offset:"0",stopColor:i.bg[0]}),(0,l.jsx)("stop",{offset:"1",stopColor:i.bg[1]})]}),(0,l.jsxs)("linearGradient",{id:"tx-gloss-top",x1:"0",y1:"0",x2:"0",y2:"1",children:[(0,l.jsx)("stop",{offset:"0",stopColor:"#fff",stopOpacity:".6"}),(0,l.jsx)("stop",{offset:"1",stopColor:"#fff",stopOpacity:".05"})]}),(0,l.jsxs)("linearGradient",{id:"tx-gloss-side",x1:"0",y1:"0",x2:"0",y2:"1",children:[(0,l.jsx)("stop",{offset:"0",stopColor:"#fff",stopOpacity:".28"}),(0,l.jsx)("stop",{offset:"1",stopColor:"#fff",stopOpacity:"0"})]}),(0,l.jsxs)("linearGradient",{id:"tx-shade",x1:"0",y1:"0",x2:"0",y2:"1",children:[(0,l.jsx)("stop",{offset:"0",stopColor:"#000",stopOpacity:".05"}),(0,l.jsx)("stop",{offset:"1",stopColor:"#000",stopOpacity:".3"})]}),(0,l.jsx)("filter",{id:"tx-blur",x:"-50%",y:"-50%",width:"200%",height:"200%",children:(0,l.jsx)("feGaussianBlur",{stdDeviation:"1.6"})})]}),i.bg&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)("rect",{width:"64",height:"64",rx:"14",fill:`url(#${s})`}),(0,l.jsx)("rect",{x:"1",y:"1",width:"62",height:"30",rx:"13",fill:"#fff",opacity:".06"}),(0,l.jsx)("rect",{x:".5",y:".5",width:"63",height:"63",rx:"13.5",fill:"none",stroke:"light"===t?"#0F172A":"#fff",strokeOpacity:".1"})]}),(0,l.jsxs)("g",{fill:"none",stroke:i.line,strokeWidth:"3",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,l.jsx)("path",{d:"M34 13H42A8 8 0 0 1 50 21V29"}),(0,l.jsx)("path",{d:"M46 25.5 50 29.5 54 25.5"}),(0,l.jsx)("path",{d:"M30 55H22A8 8 0 0 1 14 47V39"}),(0,l.jsx)("path",{d:"M10 42.5 14 38.5 18 42.5"}),a&&(0,l.jsx)("animate",{attributeName:"opacity",values:"1;1;0;0;1;1;0;0;1;1",keyTimes:"0;.18;.22;.39;.43;.68;.72;.89;.93;1",dur:"4.4s",repeatCount:"indefinite"})]}),(0,l.jsx)(Wa,{x:32,y:34,line:i.line,animate:a}),a?(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(Qa,{path:"M20 23.5Q50.9 13.9 44 45.5Q13.1 55.1 20 23.5",children:(0,l.jsx)(Ba,{x:0,y:0,s:11,color:Ua})}),(0,l.jsx)(Qa,{path:"M44 45.5Q13.1 55.1 20 23.5Q50.9 13.9 44 45.5",children:(0,l.jsx)(Ba,{x:0,y:0,s:11,color:i.second})})]}):(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(Ba,{x:20,y:23.5,s:11,color:Ua}),(0,l.jsx)(Ba,{x:44,y:45.5,s:11,color:i.second})]})]})},Va=({size:e=40})=>(0,l.jsxs)(Ga,{children:[(0,l.jsx)(Ka,{size:e,tile:"none"}),(0,l.jsxs)("span",{children:[(0,l.jsx)("span",{className:"trans",children:"Trans"}),"trix"]})]}),Ga=Qr.span`
	display: inline-flex;
	align-items: center;
	gap: 10px;
	font-size: 22px;
	font-weight: 700;
	letter-spacing: -0.02em;
	color: ${Bn.colors.primary};

	.trans {
		color: #0284c7;
	}
`,Za=Ka,Ya={};Ya.wordpress=(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)("circle",{cx:"36",cy:"36",r:"36",fill:"#fff"}),(0,l.jsx)("g",{transform:"translate(6 6) scale(2.5)",fill:"#21759B",children:(0,l.jsx)("path",{d:"M21.469 6.825c.84 1.537 1.318 3.3 1.318 5.175 0 3.979-2.156 7.456-5.363 9.325l3.295-9.527c.615-1.54.82-2.771.82-3.864 0-.405-.026-.78-.07-1.11m-7.981.105c.647-.03 1.232-.105 1.232-.105.582-.075.514-.93-.067-.899 0 0-1.755.135-2.88.135-1.064 0-2.85-.15-2.85-.15-.585-.03-.661.855-.075.885 0 0 .54.061 1.125.09l1.68 4.605-2.37 7.08L5.354 6.9c.649-.03 1.234-.1 1.234-.1.585-.075.516-.93-.065-.896 0 0-1.746.138-2.874.138-.2 0-.438-.008-.69-.015C4.911 3.15 8.235 1.215 12 1.215c2.809 0 5.365 1.072 7.286 2.833-.046-.003-.091-.009-.141-.009-1.06 0-1.812.923-1.812 1.914 0 .89.513 1.643 1.06 2.531.411.72.89 1.643.89 2.977 0 .915-.354 1.994-.821 3.479l-1.075 3.585-3.9-11.61.001.014zM12 22.784c-1.059 0-2.081-.153-3.048-.437l3.237-9.406 3.315 9.087c.024.053.05.101.078.149-1.12.393-2.325.609-3.582.609M1.211 12c0-1.564.336-3.05.935-4.39L7.29 21.709C3.694 19.96 1.212 16.271 1.211 12M12 0C5.385 0 0 5.385 0 12s5.385 12 12 12 12-5.385 12-12S18.615 0 12 0"})})]}),Ya["wp-core"]=Ya.wordpress,Ya.core=Ya.wordpress,Ya["full-site"]=Ya.wordpress;const Xa={wptravelengine:"wp-travel-engine.png","wp-travel-engine":"wp-travel-engine.png",woocommerce:"woocommerce.svg",edd:"easy-digital-downloads.svg",acf:"advanced-custom-fields.svg"},Ja=({moduleId:e,size:t=72})=>Xa[e]&&Na.logosUrl?(0,l.jsx)("img",{src:Na.logosUrl+Xa[e],alt:"",width:t,height:t,style:{display:"block",margin:"0 auto",borderRadius:Math.round(.22*t)}}):!Ya[e]&&Na.siteLogo?(0,l.jsx)("img",{src:Na.siteLogo,alt:"",width:t,height:t,style:{display:"block",margin:"0 auto",borderRadius:16,objectFit:"contain"}}):Ya[e]?(0,l.jsx)("svg",{viewBox:"0 0 72 72",width:t,height:t,"aria-hidden":"true",style:{display:"block",margin:"0 auto"},children:Ya[e]}):(0,l.jsx)("div",{style:{width:t,margin:"0 auto"},children:(0,l.jsx)(Za,{size:t})}),eo=Qr.div`
	display: flex;
	flex-direction: column;
	gap: 5px;

	> label {
		font-size: 12px;
		font-weight: 600;
		color: ${Bn.colors.mutedFg};
	}

	.hint {
		font-size: 12px;
		color: ${Bn.colors.mutedFg};
	}
`,to=`\n\tmin-height: 36px;\n\tpadding: 6px 10px;\n\tborder: 1px solid ${Bn.colors.borderStrong};\n\tborder-radius: ${Bn.radiusLg};\n\tbackground: ${Bn.colors.card};\n\tcolor: ${Bn.colors.fg};\n\tfont: inherit;\n\tfont-size: 13.5px;\n\tmax-width: 100%;\n\n\t&:focus {\n\t\tborder-color: ${Bn.colors.accent};\n\t\tbox-shadow: 0 0 0 3px ${Bn.colors.accentWash};\n\t\toutline: none;\n\t}\n`,ro=Qr.input`
	${to}
`,no=Qr.select`
	${to}
`,io=Qr.div`
	position: relative;
	display: flex;
	align-items: center;

	svg {
		position: absolute;
		left: 10px;
		width: 15px;
		height: 15px;
		color: ${Bn.colors.mutedFg};
		pointer-events: none;
	}
`,so=({placeholder:e,...t})=>(0,l.jsxs)(io,{children:[(0,l.jsx)(li,{name:"search"}),(0,l.jsx)(ro,{type:"search",placeholder:e,style:{paddingLeft:32},...t})]}),ao=Qr.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${Bn.space.s3};
	align-items: flex-end;
	padding: ${Bn.space.s4};
	margin-bottom: ${Bn.space.s3};
	background: ${Bn.colors.card};
	border: 1px solid ${Bn.colors.border};
	border-radius: ${Bn.radiusLg};
`,oo=({label:e,htmlFor:t,hint:r,children:n,...i})=>(0,l.jsxs)(eo,{...i,children:[e&&(0,l.jsx)("label",{htmlFor:t,children:e}),n,r&&(0,l.jsx)("span",{className:"hint",children:r})]}),lo=Qr.div`
	position: fixed;
	inset: 0;
	background: rgba( 15, 23, 42, 0.45 );
	backdrop-filter: blur( 3px );
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 100000;
	padding: ${Bn.space.s4};
	animation: transtrix-modal-dim 160ms ease-out;

	@keyframes transtrix-modal-dim {
		from {
			background: rgba( 15, 23, 42, 0 );
			backdrop-filter: blur( 0 );
		}
	}

	@media ( prefers-reduced-transparency: reduce ) {
		background: rgba( 15, 23, 42, 0.7 );
		backdrop-filter: none;
	}

	@media ( prefers-reduced-motion: reduce ) {
		animation: none;
	}
`,co=({onClick:e,disabled:t=!1})=>(0,l.jsx)(uo,{type:"button",onClick:e,disabled:t,"aria-label":(0,si.__)("Close","transtrix"),children:(0,l.jsx)(li,{name:"x"})}),uo=Qr.button`
	position: absolute;
	top: ${Bn.space.s3};
	right: ${Bn.space.s3};
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 32px;
	height: 32px;
	padding: 0;
	border: 0;
	border-radius: ${Bn.radius};
	background: transparent;
	color: ${Bn.colors.mutedFg};
	cursor: pointer;

	svg {
		width: 18px;
		height: 18px;
	}

	&:hover:not( :disabled ) {
		background: ${Bn.colors.muted};
		color: ${Bn.colors.fg};
	}

	&:focus-visible {
		outline: 2px solid ${Bn.colors.accent};
		outline-offset: 2px;
	}

	&:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}
`,po=Qr.div`
	position: relative;
	background: ${Bn.colors.card};
	border-radius: ${Bn.radiusLg};
	box-shadow: ${Bn.shadowLift};
	padding: ${Bn.space.s5};
	width: min( 520px, 100% );
	max-height: calc( 100vh - 32px );
	display: flex;
	flex-direction: column;
	animation: transtrix-modal-in 180ms cubic-bezier( 0.2, 0.8, 0.4, 1 );

	/* Materializes rather than just fading — scale and opacity together read
	   as a surface arriving, not a flat cross-fade. */
	@keyframes transtrix-modal-in {
		from {
			opacity: 0;
			transform: scale( 0.96 );
		}
	}

	@media ( prefers-reduced-motion: reduce ) {
		animation: none;
	}

	h2 {
		display: flex;
		align-items: center;
		gap: ${Bn.space.s3};
		margin: 0 0 ${Bn.space.s3};
		padding-right: ${Bn.space.s6};
		font-size: 18px;
	}
`,ho=Qr.div`
	color: ${Bn.colors.mutedFg};
	margin-bottom: ${Bn.space.s5};
	min-height: 0;
	overflow-y: auto;
	overscroll-behavior: contain;
`,fo=Qr.div`
	display: flex;
	justify-content: flex-end;
	gap: ${Bn.space.s3};
`,mo=({title:e,icon:t,children:r,onClose:n,onConfirm:i,confirmLabel:a,busy:o=!1,tone:c="primary",closeLabel:d})=>((0,s.useEffect)(()=>{const e=e=>{"Escape"===e.key&&n()};return document.addEventListener("keydown",e),()=>document.removeEventListener("keydown",e)},[n]),(0,l.jsx)(lo,{onMouseDown:n,children:(0,l.jsxs)(po,{role:"dialog","aria-modal":"true","aria-label":e,onMouseDown:e=>e.stopPropagation(),children:[(0,l.jsx)(co,{onClick:n,disabled:o}),(0,l.jsxs)("h2",{children:[t,e]}),(0,l.jsx)(ho,{children:r}),(0,l.jsxs)(fo,{children:[(0,l.jsx)(ti,{onClick:n,disabled:o,children:d??(0,si.__)("Cancel","transtrix")}),i&&(0,l.jsx)(ti,{autoFocus:!0,variant:c,onClick:i,disabled:o,children:o?(0,si.__)("Working…","transtrix"):a})]})]})})),xo={info:{color:Bn.colors.accent,wash:Bn.colors.accentWash,icon:"info"},warn:{color:Bn.status.update.fg,wash:Bn.status.update.wash,icon:"warning"},danger:{color:Bn.status.danger.fg,wash:Bn.status.danger.wash,icon:"warning"},ok:{color:Bn.status.ok.fg,wash:Bn.status.ok.wash,icon:"check-circle"},quiet:{color:Bn.status.skip.fg,wash:Bn.status.skip.wash,icon:"info"},tip:{color:Bn.colors.primarySoft,wash:Bn.colors.card,icon:"puzzle"}},go=Qr.div`
	position: relative;
	display: flex;
	align-items: flex-start;
	gap: ${Bn.space.s3};
	padding: ${Bn.space.s3} ${Bn.space.s4};
	border: 1px solid
		color-mix( in srgb, var( --transtrix-notice-color ) 35%, transparent );
	border-radius: ${Bn.radiusLg};
	background: var( --transtrix-notice-wash );
	line-height: 1.6;
	margin-bottom: ${Bn.space.s4};

	&[data-dismissible] {
		padding-right: 52px;
	}

	p {
		margin: 0;
	}

	p + p {
		margin-top: ${Bn.space.s2};
		color: ${Bn.colors.mutedFg};
	}

	strong {
		color: ${Bn.colors.primary};
		font-weight: 600;
	}

	/* Id-scoped to outrank the global app link colour. */
	#transtrix-app & a {
		color: var( --transtrix-notice-color );
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
	}
`,yo=Qr.span`
	display: grid;
	place-items: center;
	flex: none;
	width: 24px;
	height: 24px;
	border-radius: ${Bn.radius};
	background: var( --transtrix-notice-color );
	color: #fff;
`,bo=({tone:e="quiet",icon:t,onDismiss:r,children:n,...i})=>{const s=xo[e]||xo.quiet;return(0,l.jsxs)(go,{style:{"--transtrix-notice-color":s.color,"--transtrix-notice-wash":s.wash},"data-dismissible":r?"yes":void 0,...i,children:[(0,l.jsx)(yo,{children:(0,l.jsx)(li,{name:t||s.icon,size:15})}),(0,l.jsx)("div",{children:n}),r&&(0,l.jsx)(co,{onClick:r})]})},vo=Qr.div`
	display: flex;
	flex-direction: column;
	border: 1px solid ${Bn.colors.border};
	border-radius: ${Bn.radiusLg};
	background: ${Bn.colors.card};
	overflow: hidden;
`,_o=Qr.label`
	display: flex;
	gap: ${Bn.space.s3};
	align-items: flex-start;
	padding: ${Bn.space.s3} ${Bn.space.s4};
	min-height: 44px;
	border-bottom: 1px solid ${Bn.colors.border};
	cursor: pointer;
	transition: background ${Bn.ease};

	&:last-child {
		border-bottom: 0;
	}

	&:hover {
		background: #fbfcfd;
	}

	/* The chosen radio row reads as selected, not just its dot. */
	&[data-picked='yes'] {
		background: ${Bn.colors.accentWash};
		box-shadow: inset 3px 0 0 ${Bn.colors.accent};
	}

	&[data-locked='yes'] {
		cursor: not-allowed;
		background: #fcfdfe;
	}

	&[data-locked='yes'] .ot {
		color: ${Bn.colors.mutedFg};
	}

	input {
		flex: none;
		margin: 2px 0 0;
		width: 17px;
		height: 17px;
		accent-color: ${Bn.colors.accent};
	}

	.ot {
		display: flex;
		align-items: center;
		gap: ${Bn.space.s2};
		font-weight: 500;
		color: ${Bn.colors.primary};
	}

	.od {
		display: block;
		margin-top: 2px;
		font-size: 12.5px;
		color: ${Bn.colors.mutedFg};
	}
`,wo=({title:e,description:t,locked:r=!1,...n})=>(0,l.jsxs)(_o,{"data-locked":r?"yes":"no","data-picked":"radio"===n.type&&n.checked?"yes":"no",children:[(0,l.jsx)("input",{type:"checkbox",disabled:r,...n}),(0,l.jsxs)("span",{children:[(0,l.jsx)("span",{className:"ot",children:e}),t&&(0,l.jsx)("span",{className:"od",children:t})]})]}),jo=Qr.header`
	display: flex;
	align-items: center;
	gap: ${Bn.space.s4};
	padding: ${Bn.space.s5} ${Bn.space.s6} ${Bn.space.s4};
	background: ${Bn.colors.card};
	border-bottom: 1px solid ${Bn.colors.border};
	flex-wrap: wrap;

	.lead {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: ${Bn.space.s4};
		min-width: 0;
	}

	h1 {
		margin: 0;
		padding: 0;
		font-size: 20px;
		font-weight: 600;
		letter-spacing: -0.01em;
		color: ${Bn.colors.primary};
	}

	@media ( max-width: ${Bn.breakpoints.medium} ) {
		padding-left: ${Bn.space.s4};
		padding-right: ${Bn.space.s4};
	}
`,ko=Qr.nav`
	display: flex;
	align-items: center;
	padding-left: ${Bn.space.s4};
	border-left: 1px solid ${Bn.colors.border};
	line-height: 24px;
	font-size: 13px;
	color: ${Bn.colors.mutedFg};

	> span {
		display: inline-flex;
		align-items: center;
	}

	a {
		color: ${Bn.colors.mutedFg};
		text-decoration: none;
	}

	a:hover {
		color: ${Bn.colors.accent};
	}

	.sep {
		margin: 0 6px;
		opacity: 0.5;
	}

	[aria-current] {
		color: ${Bn.colors.primary};
		font-weight: 600;
	}
`,$o=Qr.span`
	margin-left: auto;
	flex: none;
	font-family: ${Bn.font.mono};
	font-size: 12px;
	color: ${Bn.colors.mutedFg};
	border: 1px solid ${Bn.colors.border};
	border-radius: ${Bn.radiusPill};
	padding: 2px 10px;
`,Co=({title:e,crumbs:t=[],version:r,actions:n})=>(0,l.jsxs)(jo,{children:[(0,l.jsxs)("div",{className:"lead",children:[(0,l.jsx)("h1",{children:e}),!!t.length&&(0,l.jsx)(ko,{"aria-label":(0,si.__)("Breadcrumb","transtrix"),children:t.map((e,r)=>{const n=r===t.length-1;return(0,l.jsxs)("span",{children:[0!==r&&(0,l.jsx)(li,{name:"chevron-right",size:12,className:"sep"}),n||!e.to?(0,l.jsx)("span",{"aria-current":n?"page":void 0,children:e.label}):(0,l.jsx)(Ee,{to:e.to,children:e.label})]},e.label)})})]}),n,r&&(0,l.jsxs)($o,{children:["v",r]})]}),So=Qr.section`
	margin-bottom: ${Bn.space.s6};
`,Eo=Qr.header`
	display: flex;
	align-items: flex-start;
	gap: ${Bn.space.s4};
	margin-bottom: ${Bn.space.s4};

	h2 {
		margin: 0;
		font-size: 16px;
		font-weight: 600;
		color: ${Bn.colors.primary};
	}

	p {
		margin: ${Bn.space.s1} 0 0;
		font-size: 13px;
		color: ${Bn.colors.mutedFg};
	}

	.actions {
		margin-left: auto;
	}
`,To=Qr.div`
	display: grid;
	grid-template-columns: minmax( 0, 1fr ) minmax( 0, 400px );
	gap: ${Bn.space.s5};
	align-items: start;

	@media ( max-width: ${Bn.breakpoints.wide} ) {
		grid-template-columns: 1fr;
	}
`,Oo=`calc( 16px * 1.3 + ${Bn.space.s1} + 13px * 1.5 + ${Bn.space.s4} )`,Po=Qr.aside`
	display: flex;
	flex-direction: column;
	gap: ${Bn.space.s4};
	min-width: 0;

	/* Opt-in: start level with the first card, not with the section heading beside it. */
	&[data-offset] {
		margin-top: ${Oo};

		@media ( max-width: ${Bn.breakpoints.wide} ) {
			margin-top: 0;
		}
	}

	h3 {
		margin: 0 0 ${Bn.space.s3};
		font-size: 13px;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: ${Bn.colors.mutedFg};
	}

	ul {
		margin: 0;
		padding-left: 18px;
		color: ${Bn.colors.mutedFg};
		font-size: 13px;
	}

	li + li {
		margin-top: ${Bn.space.s3};
	}

	ul[data-ticks] {
		list-style: none;
		padding-left: 0;
	}

	ul[data-ticks] li {
		position: relative;
		padding-left: 24px;
		line-height: 1.5;
	}

	ul[data-ticks] li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 1px;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: ${Bn.status.ok.wash}
			url( "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%2315803D' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3.5 8.5l3 3 6-6'/%3E%3C/svg%3E" )
			center / 12px no-repeat;
	}
`,Fo=Qr.div`
	display: grid;
	grid-template-columns: repeat(
		${e=>e.columns||2},
		minmax( 0, 1fr )
	);
	gap: ${Bn.space.s4};

	@media ( max-width: ${Bn.breakpoints.medium} ) {
		grid-template-columns: 1fr;
	}
`,Lo=({title:e,sub:t,actions:r,children:n,...i})=>(0,l.jsxs)(So,{...i,children:[(e||r)&&(0,l.jsxs)(Eo,{children:[(0,l.jsxs)("div",{children:[e&&(0,l.jsx)("h2",{children:e}),t&&(0,l.jsx)("p",{children:t})]}),r&&(0,l.jsx)("div",{className:"actions",children:r})]}),n]}),Ro=window.wp.date,Ao=e=>{if(!e)return"";const t=e instanceof Date?e:new Date(e);if(Number.isNaN(t.getTime()))return"";const{formats:r}=(0,Ro.getSettings)();return(0,Ro.dateI18n)(`${r.date} ${r.time}`,t)},Mo=e=>{const t=["B","KB","MB","GB"];let r=Number(e)||0,n=0;for(;r>=1024&&n<t.length-1;)r/=1024,n+=1;return`${r.toFixed(0===n?0:1)} ${t[n]}`},Io=e=>String(e).replace(/[-_]+/g," ").trim().replace(/\b\w/g,e=>e.toUpperCase()),No={guid:"Unique ID",checksum:"File content",slug:"URL slug",title:"Title",sku:"SKU"},Do=e=>No[e]??Io(e),zo=(e,t)=>e?.[t]||Io(t),qo=[{id:"database",label:(0,si.__)("Database","transtrix"),description:(0,si.__)("All content and settings. Temporary data and spam are left out.","transtrix")},{id:"uploads",label:(0,si.__)("Media uploads","transtrix"),description:(0,si.__)("Everything in the uploads folder.","transtrix")},{id:"themes",label:(0,si.__)("Themes","transtrix"),description:(0,si.__)("The active theme, and its parent when it has one.","transtrix")},{id:"plugins",label:(0,si.__)("Plugins","transtrix"),description:(0,si.__)("Installed plugins, so the new site has the same features.","transtrix")}],Uo=e=>qo.find(t=>e===t.id)?.label??Io(e),Ho=[{value:"publish",label:(0,si.__)("Published","transtrix")},{value:"draft",label:(0,si.__)("Draft","transtrix")},{value:"pending",label:(0,si.__)("Pending","transtrix")},{value:"private",label:(0,si.__)("Private","transtrix")},{value:"future",label:(0,si.__)("Scheduled","transtrix")}],Bo=e=>Ho.find(t=>e===t.value)?.label??Io(e),Wo={created:(0,si.__)("Created","transtrix"),updated:(0,si.__)("Updated","transtrix"),skipped:(0,si.__)("Skipped","transtrix"),failed:(0,si.__)("Failed","transtrix"),media:(0,si.__)("Media","transtrix"),items:(0,si.__)("Items","transtrix"),entries:(0,si.__)("Files","transtrix"),bytes:(0,si.__)("Size","transtrix")},Qo=e=>Wo[e]??Io(e),Ko=()=>(0,l.jsxs)(ri,{children:[(0,l.jsx)("h3",{children:(0,si.__)("This site","transtrix")}),(0,l.jsx)(Ta,{items:[[(0,si.__)("Site","transtrix"),(0,l.jsx)("code",{children:(Na.homeUrl||"").replace(/^https?:\/\//,"").replace(/\/$/,"")},"site")],[(0,si.__)("WordPress","transtrix"),(0,l.jsx)("code",{children:Na.wpVersion},"wp")],[(0,si.__)("PHP","transtrix"),(0,l.jsx)("code",{children:Na.phpVersion},"php")],[(0,si.__)("Max upload size","transtrix"),(0,l.jsx)("code",{children:Mo(Na.maxUpload)},"upload")],[(0,si.__)("Max execution time","transtrix"),(0,l.jsx)("code",{children:Na.maxExecution?(0,si.sprintf)(/* translators: %d: number of seconds. */ /* translators: %d: number of seconds. */
(0,si.__)("%ds","transtrix"),Na.maxExecution):(0,si.__)("No limit","transtrix")},"time")]]})]}),Vo=Qr.span`
	display: block;
	width: ${e=>e.width||"100%"};
	height: ${e=>e.height||"14px"};
	border-radius: ${Bn.radiusSm};
	background: linear-gradient(
		90deg,
		${Bn.colors.muted} 25%,
		#f1f5f9 50%,
		${Bn.colors.muted} 75%
	);
	background-size: 200% 100%;
	animation: transtrix-shimmer 1200ms linear infinite;

	@keyframes transtrix-shimmer {
		to {
			background-position: -200% 0;
		}
	}
`,Go=({columns:e=4,rows:t=5,caption:r})=>(0,l.jsxs)(al,{"aria-busy":"true","aria-live":"polite",children:[(0,l.jsx)("span",{className:"sr",children:r}),(0,l.jsx)(ll,{children:Array.from({length:e}).map((e,t)=>(0,l.jsx)(Vo,{height:"10px",width:0===t?"60%":"40%"},t))}),Array.from({length:t}).map((t,r)=>(0,l.jsx)(ol,{style:{"--transtrix-columns":e},children:Array.from({length:e}).map((__,e)=>(0,l.jsx)(Vo,{width:0===e?"70%":35+(r+e)%3*15+"%"},e))},r))]}),Zo=({sections:e=3})=>(0,l.jsx)("div",{"aria-busy":"true","aria-live":"polite",children:Array.from({length:e}).map((e,t)=>(0,l.jsxs)(il,{children:[(0,l.jsx)(Vo,{width:"120px",height:"16px"}),(0,l.jsxs)(sl,{children:[(0,l.jsx)(Vo,{width:"180px",height:"10px"}),(0,l.jsx)(Vo,{width:"min( 460px, 100% )",height:"36px"}),(0,l.jsx)(Vo,{width:"min( 320px, 100% )",height:"10px"})]})]},t))}),Yo=({cards:e=2})=>(0,l.jsx)("div",{"aria-busy":"true","aria-live":"polite",style:{display:"contents"},children:Array.from({length:e}).map((e,t)=>(0,l.jsxs)(Xo,{children:[(0,l.jsxs)(Jo,{children:[(0,l.jsx)(Vo,{width:"40px",height:"40px"}),(0,l.jsxs)("div",{children:[(0,l.jsx)(Vo,{width:"150px",height:"16px"}),(0,l.jsx)(Vo,{width:"110px",height:"10px"})]})]}),(0,l.jsx)(Vo,{height:"10px"}),(0,l.jsx)(Vo,{width:"80%",height:"10px"}),(0,l.jsxs)(el,{children:[(0,l.jsx)(Vo,{width:"72px",height:"26px"}),(0,l.jsx)(Vo,{width:"104px",height:"26px"}),(0,l.jsx)(Vo,{width:"88px",height:"26px"})]}),(0,l.jsxs)(tl,{children:[(0,l.jsx)(Vo,{width:"130px",height:"18px"}),(0,l.jsx)(Vo,{width:"150px",height:"36px"})]})]},t))}),Xo=Qr.div`
	display: flex;
	flex-direction: column;
	gap: ${Bn.space.s3};
	padding: ${Bn.space.s5};
	background: ${Bn.colors.card};
	border: 1px solid ${Bn.colors.border};
	border-radius: ${Bn.radiusLg};
`,Jo=Qr.div`
	display: flex;
	align-items: center;
	gap: ${Bn.space.s3};
	margin-bottom: ${Bn.space.s2};

	> div {
		display: flex;
		flex-direction: column;
		gap: ${Bn.space.s2};
		flex: 1;
	}
`,el=Qr.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${Bn.space.s2};
	margin-top: ${Bn.space.s2};
`,tl=Qr.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: ${Bn.space.s4};
	margin-top: ${Bn.space.s3};
	padding-top: ${Bn.space.s4};
	border-top: 1px solid ${Bn.colors.border};
`,rl=({tiles:e=0,lines:t=4,panels:r=1})=>(0,l.jsxs)("div",{"aria-busy":"true","aria-live":"polite",children:[!!e&&(0,l.jsx)(nl,{style:{"--transtrix-tiles":e},children:Array.from({length:e}).map((e,t)=>(0,l.jsxs)(Xo,{children:[(0,l.jsx)(Vo,{width:"60%",height:"10px"}),(0,l.jsx)(Vo,{width:"45%",height:"24px"})]},t))}),Array.from({length:r}).map((e,r)=>(0,l.jsxs)(Xo,{style:{marginBottom:16},children:[(0,l.jsx)(Vo,{width:"180px",height:"16px"}),Array.from({length:t}).map((__,e)=>(0,l.jsx)(Vo,{width:90-e%3*20+"%",height:"10px"},e))]},r))]}),nl=Qr.div`
	display: grid;
	grid-template-columns: repeat(
		var( --transtrix-tiles, 3 ),
		minmax( 0, 1fr )
	);
	gap: ${Bn.space.s4};
	margin-bottom: ${Bn.space.s5};

	@media ( max-width: ${Bn.breakpoints.medium} ) {
		grid-template-columns: 1fr;
	}
`,il=Qr.section`
	margin-bottom: ${Bn.space.s6};
	display: flex;
	flex-direction: column;
	gap: ${Bn.space.s4};
`,sl=Qr.div`
	display: flex;
	flex-direction: column;
	gap: ${Bn.space.s3};
	padding: ${Bn.space.s5};
	background: ${Bn.colors.card};
	border: 1px solid ${Bn.colors.border};
	border-radius: ${Bn.radiusLg};
`,al=Qr.div`
	background: ${Bn.colors.card};
	border: 1px solid ${Bn.colors.border};
	border-radius: ${Bn.radiusLg};
	overflow: hidden;

	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect( 0 0 0 0 );
		white-space: nowrap;
	}
`,ol=Qr.div`
	display: grid;
	grid-template-columns: repeat(
		var( --transtrix-columns, 4 ),
		minmax( 0, 1fr )
	);
	gap: ${Bn.space.s4};
	align-items: center;
	height: 40px;
	padding: 0 ${Bn.space.s4};
	border-bottom: 1px solid ${Bn.colors.border};

	&:last-child {
		border-bottom: 0;
	}
`,ll=Qr(ol)`
	background: #f1f5f9;
`,cl=Vo,dl={new:{fg:Bn.status.new.fg,icon:"plus-circle"},update:{fg:Bn.status.update.fg,icon:"arrow-path"},skip:{fg:Bn.status.skip.fg,icon:"minus-circle"},danger:{fg:Bn.status.danger.fg,icon:"warning"},ok:{fg:Bn.status.ok.fg,icon:"check-circle"}},ul=Qr.div`
	display: grid;
	grid-template-columns: repeat(
		${e=>e.columns||4},
		minmax( 0, 1fr )
	);
	gap: ${Bn.space.s3};

	@media ( max-width: ${Bn.breakpoints.medium} ) {
		grid-template-columns: repeat( 2, minmax( 0, 1fr ) );
	}

	@media ( max-width: ${Bn.breakpoints.small} ) {
		grid-template-columns: 1fr;
	}
`,pl=Qr.div`
	background: ${Bn.colors.card};
	border: 1px solid ${Bn.colors.border};
	border-top: 3px solid ${Bn.colors.borderStrong};
	border-radius: ${Bn.radius};
	padding: ${Bn.space.s4};

	.n {
		display: block;
		font-family: ${Bn.font.mono};
		font-size: 28px;
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.02em;
		color: ${Bn.colors.primary};
	}

	.l {
		display: flex;
		align-items: center;
		gap: 5px;
		margin-top: ${Bn.space.s2};
		font-size: 12.5px;
		font-weight: 600;
	}

	.h {
		margin: ${Bn.space.s1} 0 0;
		font-size: 12px;
		font-weight: 400;
		color: ${Bn.colors.mutedFg};
	}
`,hl=({label:e,value:t,hint:r,tone:n="skip",icon:i})=>{const s=dl[n]||dl.skip;return(0,l.jsxs)(pl,{style:{borderTopColor:s.fg},children:[(0,l.jsx)("span",{className:"n",children:t}),(0,l.jsxs)("span",{className:"l",style:{color:s.fg},children:[(0,l.jsx)(li,{name:i||s.icon,size:14}),e]}),r&&(0,l.jsx)("p",{className:"h",children:r})]})},fl={new:{fg:Bn.status.new.fg,wash:Bn.status.new.wash,border:"#CFE4F1",icon:"plus-circle"},update:{fg:Bn.status.update.fg,wash:Bn.status.update.wash,border:"#F2DFC4",icon:"arrow-path"},skip:{fg:Bn.status.skip.fg,wash:Bn.status.skip.wash,border:Bn.colors.border,icon:"minus-circle"},danger:{fg:Bn.status.danger.fg,wash:Bn.status.danger.wash,border:"#F5CFCF",icon:"warning"},ok:{fg:Bn.status.ok.fg,wash:Bn.status.ok.wash,border:"#C9EBD4",icon:"check-circle"}},ml={complete:{tone:"ok",label:(0,si.__)("Complete","transtrix")},running:{tone:"new",label:(0,si.__)("Running","transtrix")},queued:{tone:"skip",label:(0,si.__)("Queued","transtrix")},failed:{tone:"danger",label:(0,si.__)("Failed","transtrix")},cancelled:{tone:"skip",label:(0,si.__)("Cancelled","transtrix")},"rolled-back":{tone:"update",label:(0,si.__)("Undone","transtrix"),icon:"undo"},create:{tone:"new",label:(0,si.__)("New","transtrix")},created:{tone:"ok",label:(0,si.__)("Created","transtrix")},update:{tone:"update",label:(0,si.__)("Update","transtrix")},updated:{tone:"ok",label:(0,si.__)("Updated","transtrix")},skip:{tone:"skip",label:(0,si.__)("Skip","transtrix")},skipped:{tone:"skip",label:(0,si.__)("Skipped","transtrix")},conflict:{tone:"danger",label:(0,si.__)("Already exists","transtrix")},media:{tone:"new",label:(0,si.__)("Media","transtrix")}},xl=Qr.span`
	display: inline-flex;
	align-items: center;
	gap: 5px;
	padding: 2px 9px 2px 7px;
	border-radius: ${Bn.radiusPill};
	border: 1px solid transparent;
	font-size: 12px;
	font-weight: 600;
	white-space: nowrap;
`,gl=({status:e,tone:t,icon:r,children:n})=>{const i=ml[e]||{},s=fl[t||i.tone||"skip"];return(0,l.jsxs)(xl,{style:{color:s.fg,background:s.wash,borderColor:s.border},children:[(0,l.jsx)(li,{name:r||i.icon||s.icon,size:13}),n||i.label||e||""]})},yl=[{to:"/",end:!0,icon:"layers",label:(0,si.__)("Selected content","transtrix"),hint:(0,si.__)("Choose the content to move. Nothing else on the site is included.","transtrix")},{to:"/whole-site",end:!1,icon:"globe",label:(0,si.__)("Entire site","transtrix"),hint:(0,si.__)("Everything: database, media uploads, themes and plugins.","transtrix")}],bl=Qr.nav`
	margin: 0 0 ${Bn.space.s5};
	padding: ${Bn.space.s4};
	background: ${Bn.colors.accentWash};
	border: 1px solid ${Bn.colors.borderStrong};
	border-radius: ${Bn.radiusLg};
`,vl=Qr.h2`
	margin: 0 0 ${Bn.space.s3};
	font-size: 13px;
	font-weight: 700;
	letter-spacing: 0.04em;
	text-transform: uppercase;
	color: ${Bn.colors.accentDark};
`,_l=Qr.div`
	display: grid;
	grid-template-columns: repeat( 2, minmax( 0, 1fr ) );
	gap: ${Bn.space.s3};

	@media ( max-width: ${Bn.breakpoints.small} ) {
		grid-template-columns: 1fr;
	}

	a {
		display: flex;
		align-items: center;
		gap: ${Bn.space.s3};
		padding: ${Bn.space.s3} ${Bn.space.s4};
		background: ${Bn.colors.card};
		border: 2px solid ${Bn.colors.border};
		border-radius: ${Bn.radius};
		color: ${Bn.colors.fg};
		text-decoration: none;
		transition:
			border-color ${Bn.ease},
			box-shadow ${Bn.ease};
	}

	a:hover {
		border-color: ${Bn.colors.accent};
		box-shadow: ${Bn.shadowLift};
	}

	a:focus-visible {
		outline: 2px solid ${Bn.colors.accent};
		outline-offset: 2px;
		box-shadow: none;
	}

	a[aria-current='page'] {
		border-color: ${Bn.colors.accent};
		box-shadow: ${Bn.shadow};
	}

	@media ( prefers-reduced-motion: reduce ) {
		a {
			transition: none;
		}
	}
`,wl=Qr.span`
	display: inline-flex;
	flex: none;
	align-items: center;
	justify-content: center;
	width: 40px;
	height: 40px;
	border-radius: ${Bn.radius};
	background: ${Bn.colors.muted};
	color: ${Bn.colors.mutedFg};

	a[aria-current='page'] & {
		background: ${Bn.colors.accent};
		color: ${Bn.colors.onPrimary};
	}
`,jl=Qr.span`
	display: flex;
	flex: 1;
	flex-direction: column;
	gap: 2px;

	strong {
		font-size: 14.5px;
		font-weight: 600;
	}

	span {
		font-size: 13px;
		color: ${Bn.colors.mutedFg};
	}
`,kl=Qr.span`
	flex: none;
	width: 18px;
	height: 18px;
	border: 2px solid ${Bn.colors.borderStrong};
	border-radius: ${Bn.radiusPill};

	a[aria-current='page'] & {
		border: 5px solid ${Bn.colors.accent};
	}
`,$l=({active:e})=>(0,l.jsxs)(bl,{"aria-labelledby":"transtrix-mode-heading",children:[(0,l.jsx)(vl,{id:"transtrix-mode-heading",children:(0,si.__)("What do you want to export?","transtrix")}),(0,l.jsx)(_l,{children:yl.map(t=>{const r=t.to===e;return(0,l.jsxs)(Te,{to:t.to,end:t.end,"aria-current":r?"page":void 0,children:[(0,l.jsx)(wl,{children:(0,l.jsx)(li,{name:t.icon,size:20})}),(0,l.jsxs)(jl,{children:[(0,l.jsx)("strong",{children:t.label}),(0,l.jsx)("span",{children:t.hint})]}),(0,l.jsx)(kl,{"aria-hidden":"true"})]},t.to)})})]}),Cl=e=>(new Intl.NumberFormat).format(e),Sl=Qr.article`
	display: flex;
	flex-direction: column;
	padding: ${Bn.space.s5};
	background: ${Bn.colors.card};
	border: 1px solid ${Bn.colors.border};
	border-radius: ${Bn.radiusLg};
	box-shadow: ${Bn.shadow};
	transition:
		box-shadow ${Bn.ease},
		border-color ${Bn.ease};

	&:hover {
		box-shadow: ${Bn.shadowLift};
		border-color: ${Bn.colors.borderStrong};
	}

	&[data-available='no'] {
		background: #fcfdfe;
		border-style: dashed;
		box-shadow: none;
	}

	&[data-available='no'] .ico {
		filter: grayscale( 1 );
		opacity: 0.6;
	}

	&[data-available='no'] h3 {
		color: ${Bn.colors.mutedFg};
	}
`,El=Qr.header`
	display: flex;
	align-items: center;
	gap: ${Bn.space.s3};

	.ico {
		flex: none;
		width: 44px;
		height: 44px;
		border-radius: ${Bn.radius};
		display: grid;
		place-items: center;
	}

	.id {
		flex: 1 1 auto;
		min-width: 0;
	}

	.row {
		display: flex;
		align-items: center;
		gap: ${Bn.space.s3};
	}

	.row > span {
		margin-left: auto;
	}

	h3 {
		margin: 0;
		font-size: 17px;
		font-weight: 700;
		letter-spacing: -0.01em;
		color: ${Bn.colors.primary};
	}

	.source {
		margin: 2px 0 0;
		font-size: 13px;
		color: ${Bn.colors.mutedFg};
	}
`,Tl=Qr.p`
	margin: ${Bn.space.s4} 0 0;
	font-size: 13.5px;
	line-height: 1.55;
	color: ${Bn.colors.mutedFg};
`,Ol=Qr.div`
	margin-top: auto;
`,Pl=Qr.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${Bn.space.s2};
	margin: ${Bn.space.s4} 0 ${Bn.space.s5};
`,Fl=Qr.span`
	display: flex;
	flex-direction: column;
	white-space: nowrap;
	font-size: 13px;
	color: ${Bn.colors.mutedFg};

	b {
		line-height: 1.2;
		font-size: 20px;
		font-weight: 700;
		color: ${Bn.colors.primary};
	}
`,Ll=Qr.footer`
	margin-top: auto;
	padding-top: ${Bn.space.s4};
	border-top: 1px solid ${Bn.colors.border};
	display: flex;
	align-items: center;
	gap: ${Bn.space.s3};

	> :last-child {
		margin-left: auto;
		white-space: nowrap;
	}
`,Rl=({module:e})=>{const t=e.counts||{},r=e.post_types||Object.keys(t),n=r.reduce((e,r)=>e+Number(t[r]||0),0);return(0,l.jsxs)(Sl,{"data-available":e.available?"yes":"no",children:[(0,l.jsxs)(El,{children:[(0,l.jsx)("span",{className:"ico",children:(0,l.jsx)(Ja,{moduleId:e.id,size:44})}),(0,l.jsxs)("div",{className:"id",children:[(0,l.jsxs)("div",{className:"row",children:[(0,l.jsx)("h3",{children:e.label}),e.available?(0,l.jsx)(gl,{tone:"ok",children:(0,si.__)("Available","transtrix")}):(0,l.jsx)(gl,{tone:"skip",icon:"x",children:(0,si.__)("Not active","transtrix")})]}),!!e.source&&(0,l.jsx)("p",{className:"source",children:e.source})]})]}),!!e.description&&(0,l.jsx)(Tl,{children:e.description}),(0,l.jsxs)(Ol,{children:[!!r.length&&(0,l.jsx)(Pl,{children:r.map(r=>(0,l.jsxs)(ii,{title:r,children:[void 0!==t[r]&&(0,l.jsx)("b",{children:Cl(t[r])}),zo(e.type_labels,r)]},r))}),(0,l.jsxs)(Ll,{children:[(0,l.jsxs)(Fl,{children:[(0,l.jsx)("b",{children:Cl(n)}),(0,si.__)("items to export","transtrix")]}),e.available&&(0,l.jsxs)(ti,{as:Ee,to:`/export/${e.id}`,variant:"primary",children:[(0,si.__)("Configure export","transtrix"),(0,l.jsx)(li,{name:"arrow-right",size:15})]})]})]})]})},Al=a.createContext(!1);Al.Provider;const Ml=a.createContext(function(){let e=!1;return{clearReset:()=>{e=!1},reset:()=>{e=!0},isReset:()=>e}}());var Il=class extends bn{#o;#E=void 0;#T=void 0;#O=void 0;#P;#F;#L;#R;#A;#M;#I;#N;#D;#z=new Set;constructor(e,t){super(),this.options=t,this.#o=e,this.#L=null,this.bindMethods(),this.setOptions(t)}bindMethods(){this.refetch=this.refetch.bind(this)}onSubscribe(){1===this.listeners.size&&(this.#E.addObserver(this),Nl(this.#E,this.options)?this.#q():this.updateResult(),this.#U())}onUnsubscribe(){this.hasListeners()||this.destroy()}shouldFetchOnReconnect(){return Dl(this.#E,this.options,this.options.refetchOnReconnect)}shouldFetchOnWindowFocus(){return Dl(this.#E,this.options,this.options.refetchOnWindowFocus)}destroy(){this.listeners=new Set,this.#H(),this.#B(),this.#E.removeObserver(this)}setOptions(e){const t=this.options,r=this.#E;if(this.options=this.#o.defaultQueryOptions(e),void 0!==this.options.enabled&&"boolean"!=typeof this.options.enabled&&"function"!=typeof this.options.enabled&&"boolean"!=typeof Jr(this.options.enabled,this.#E))throw new Error("Expected enabled to be a boolean or a callback that returns a boolean");this.#W(),this.#E.setOptions(this.options),t._defaulted&&!ln(this.options,t)&&this.#o.getQueryCache().notify({type:"observerOptionsUpdated",query:this.#E,observer:this});const n=this.hasListeners();n&&zl(this.#E,r,this.options,t)&&this.#q(),this.updateResult(),!n||this.#E===r&&Jr(this.options.enabled,this.#E)===Jr(t.enabled,this.#E)&&Jr(this.options.staleTime,this.#E)===Jr(t.staleTime,this.#E)||this.#Q();const i=this.#K();!n||this.#E===r&&Jr(this.options.enabled,this.#E)===Jr(t.enabled,this.#E)&&i===this.#D||this.#V(i)}getOptimisticResult(e){const t=this.#o.getQueryCache().build(this.#o,e),r=this.createResult(t,e);return ln(this.getCurrentResult(),r)||(this.#O=r,this.#F=this.options,this.#P=this.#E.state),r}getCurrentResult(){return this.#O}trackResult(e,t){return new Proxy(e,{get:(e,r)=>(this.trackProp(r),t?.(r),Reflect.get(e,r))})}trackProp(e){this.#z.add(e)}getCurrentQuery(){return this.#E}refetch({...e}={}){return this.fetch({...e})}fetchOptimistic(e){const t=this.#o.defaultQueryOptions(e),r=this.#o.getQueryCache().build(this.#o,t);let n,i=()=>{};const s=new Promise(e=>{n=e,i=this.#o.getQueryCache().subscribe(n=>{"updated"===n.type&&n.query.queryHash===r.queryHash&&void 0!==r.state.data&&(i(),e(this.createResult(r,t)))})});return Promise.race([r.fetch().then(()=>{const e=this.createResult(r,t);return n?.(e),e}).finally(()=>{i()}),s])}fetch(e){return this.#q({...e,cancelRefetch:e.cancelRefetch??!0}).then(()=>(this.updateResult(),this.#O))}#q(e){this.#W();let t=this.#E.fetch(this.options,e);return e?.throwOnError||(t=t.catch(Zr)),t}#G(e){return!$n()&&!1!==Jr(this.options.enabled,this.#E)&&Yr(e)}#Q(){this.#H();const e=Jr(this.options.staleTime,this.#E);if(this.#O.isStale||!this.#G(e))return;const t=Xr(this.#O.dataUpdatedAt,e)+1;this.#I=Vr.setTimeout(()=>{this.#O.isStale||this.updateResult()},t)}#K(){return("function"==typeof this.options.refetchInterval?this.options.refetchInterval(this.#E):this.options.refetchInterval)??!1}#V(e){this.#B(),this.#D=e,0!==this.#D&&this.#G(this.#D)&&(this.#N=Vr.setInterval(()=>{(this.options.refetchIntervalInBackground||vn.isFocused())&&this.#q()},this.#D))}#U(){this.#Q(),this.#V(this.#K())}#H(){void 0!==this.#I&&(Vr.clearTimeout(this.#I),this.#I=void 0)}#B(){void 0!==this.#N&&(Vr.clearInterval(this.#N),this.#N=void 0)}createResult(e,t){const r=this.#E,n=this.options,i=this.#O,s=this.#P,a=this.#F,o=e!==r?e.state:this.#T,{state:l}=e;let c,d={...l},u=!1;if(t._optimisticResults){const i=this.hasListeners(),s=!i&&Nl(e,t),a=i&&zl(e,r,t,n);(s||a)&&(d={...d,...Nn(l.data,e.options)}),"isRestoring"===t._optimisticResults&&(d.fetchStatus="idle")}let{error:p,errorUpdatedAt:h,status:f}=d;c=d.data;let m=!1;if(void 0!==t.placeholderData&&void 0===c&&"pending"===f){let e;i?.isPlaceholderData&&t.placeholderData===a?.placeholderData?(e=i.data,m=!0):e="function"==typeof t.placeholderData?t.placeholderData(this.#M?.state.data,this.#M):t.placeholderData,void 0!==e&&(f="success",c=pn(i?.data,e,t),u=!0)}if(t.select&&void 0!==c&&!m)if(i&&c===s?.data&&t.select===this.#R)c=this.#A;else try{this.#R=t.select,c=t.select(c),c=pn(i?.data,c,t),this.#A=c,this.#L=null}catch(e){this.#L=e}else void 0===c&&(this.#L=null);this.#L&&(p=this.#L,c=this.#A,h=Date.now(),f="error",u=!1);const x="fetching"===d.fetchStatus,g="pending"===f,y="error"===f,b=g&&x,v=void 0!==c;return{status:f,fetchStatus:d.fetchStatus,isPending:g,isSuccess:"success"===f,isError:y,isInitialLoading:b,isLoading:b,data:c,dataUpdatedAt:d.dataUpdatedAt,error:p,errorUpdatedAt:h,failureCount:d.fetchFailureCount,failureReason:d.fetchFailureReason,errorUpdateCount:d.errorUpdateCount,isFetched:e.isFetched(),isFetchedAfterMount:d.dataUpdateCount>o.dataUpdateCount||d.errorUpdateCount>o.errorUpdateCount,isFetching:x,isRefetching:x&&!g,isLoadingError:y&&!v,isPaused:"paused"===d.fetchStatus,isPlaceholderData:u,isRefetchError:y&&v,isStale:ql(e,t),refetch:this.refetch,isEnabled:!1!==Jr(t.enabled,e)}}updateResult(){const e=this.#O,t=this.createResult(this.#E,this.options);if(this.#P=this.#E.state,this.#F=this.options,void 0!==this.#P.data&&(this.#M=this.#E),ln(t,e))return;this.#O=t;const r=(()=>{if(!e)return!0;const{notifyOnChangeProps:t}=this.options,r="function"==typeof t?t():t;if("all"===r||!r&&!this.#z.size)return!0;const n=new Set(r??this.#z);return this.options.throwOnError&&n.add("error"),Object.keys(this.#O).some(t=>{const r=t;return this.#O[r]!==e[r]&&n.has(r)})})();jn.batch(()=>{r&&this.listeners.forEach(e=>{e(this.#O)}),this.#o.getQueryCache().notify({query:this.#E,type:"observerResultsUpdated"})})}#W(){const e=this.#o.getQueryCache().build(this.#o,this.options);if(e===this.#E)return;const t=this.#E;this.#E=e,this.#T=e.state,this.hasListeners()&&(t?.removeObserver(this),e.addObserver(this))}onQueryUpdate(){this.updateResult(),this.hasListeners()&&this.#U()}};function Nl(e,t){return function(e,t){return!1!==Jr(t.enabled,e)&&void 0===e.state.data&&!("error"===e.state.status&&!1===Jr(t.retryOnMount,e))}(e,t)||void 0!==e.state.data&&Dl(e,t,t.refetchOnMount)}function Dl(e,t,r){if(!1!==Jr(t.enabled,e)&&"static"!==Jr(t.staleTime,e)){const n="function"==typeof r?r(e):r;return"always"===n||!1!==n&&ql(e,t)}return!1}function zl(e,t,r,n){return(e!==t||!1===Jr(n.enabled,e))&&(!r.suspense||"error"!==e.state.status)&&ql(e,r)}function ql(e,t){return!1!==Jr(t.enabled,e)&&e.isStaleByTime(Jr(t.staleTime,e))}function Ul(e,t){return function(e,t,r){const n=a.useContext(Al),i=a.useContext(Ml),s=d(r),o=s.defaultQueryOptions(e),l=s.getQueryCache().get(o.queryHash),c=!1!==e.subscribed;o._optimisticResults=n?"isRestoring":c?"optimistic":void 0,(e=>{if(e.suspense){const t=1e3,r=e=>"static"===e?e:Math.max(e??t,t),n=e.staleTime;e.staleTime="function"==typeof n?(...e)=>r(n(...e)):r(n),"number"==typeof e.gcTime&&(e.gcTime=Math.max(e.gcTime,t))}})(o),((e,t,r)=>{const n=r?.state.error&&"function"==typeof e.throwOnError?yn(e.throwOnError,[r.state.error,r]):e.throwOnError;(e.suspense||n)&&(t.isReset()||(e.retryOnMount=!1))})(o,i,l),(e=>{a.useEffect(()=>{e.clearReset()},[e])})(i);const[u]=a.useState(()=>new t(s,o)),p=u.getOptimisticResult(o),h=!n&&c;if(a.useSyncExternalStore(a.useCallback(e=>{const t=h?u.subscribe(jn.batchCalls(e)):Zr;return u.updateResult(),t},[u,h]),()=>u.getCurrentResult(),()=>u.getCurrentResult()),a.useEffect(()=>{u.setOptions(o)},[o,u]),((e,t)=>e?.suspense&&t.isPending)(o,p))throw((e,t,r)=>t.fetchOptimistic(e).catch(()=>{r.clearReset()}))(o,u,i);if((({result:e,errorResetBoundary:t,throwOnError:r,query:n,suspense:i})=>e.isError&&!t.isReset()&&!e.isFetching&&n&&(i&&void 0===e.data||yn(r,[e.error,n])))({result:p,errorResetBoundary:i,throwOnError:o.throwOnError,query:l,suspense:o.suspense}))throw p.error;return o.notifyOnChangeProps?p:u.trackResult(p)}(e,Il,t)}const Hl=e=>["objects",e],Bl=Qr.div`
	border-bottom: 1px solid ${Bn.colors.border};

	&:last-child {
		border-bottom: 0;
	}

	&[data-open='yes'] {
		background: #fbfcfd;
	}
`,Wl=Qr.div`
	display: flex;
	align-items: center;
	gap: ${Bn.space.s3};
	padding: ${Bn.space.s3} ${Bn.space.s4};
	min-height: 44px;

	label {
		display: flex;
		align-items: flex-start;
		gap: ${Bn.space.s3};
		flex: 1;
		cursor: pointer;
	}

	input {
		margin-top: 2px;
		width: 16px;
		height: 16px;
		accent-color: ${Bn.colors.accent};
	}

	.ot {
		font-weight: 500;
		color: ${Bn.colors.primary};
	}

	.od {
		display: block;
		margin-top: 2px;
		font-size: 12.5px;
		color: ${Bn.colors.mutedFg};
	}
`,Ql=Qr.div`
	padding: 0 ${Bn.space.s4} ${Bn.space.s4} 44px;
`,Kl=Qr.div`
	display: flex;
	gap: ${Bn.space.s2};
	align-items: stretch;
	margin-bottom: ${Bn.space.s3};

	input {
		max-width: 320px;
	}
`,Vl=Qr.label`
	display: flex;
	align-items: center;
	cursor: pointer;

	input {
		width: 16px;
		height: 16px;
		accent-color: ${Bn.colors.accent};
	}

	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect( 0 0 0 0 );
		white-space: nowrap;
	}
`,Gl=Qr.div`
	table {
		table-layout: fixed;
	}

	th,
	td {
		padding: 6px ${Bn.space.s3};
		height: 36px;
	}

	.rt {
		display: block;
		color: ${Bn.colors.primary};
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.rid,
	.rd {
		font-family: ${Bn.font.mono};
		font-size: 12px;
		color: ${Bn.colors.mutedFg};
	}

	.rid {
		text-decoration: none;
	}

	.rid:hover,
	.rid:focus-visible {
		color: ${Bn.colors.accent};
		text-decoration: underline;
	}
`,Zl=Qr.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: ${Bn.space.s3};
	margin-top: ${Bn.space.s3};
	font-size: 12.5px;
	color: ${Bn.colors.mutedFg};

	.btns {
		display: flex;
		gap: ${Bn.space.s2};
	}
`,Yl=({moduleId:e,type:t,label:r,count:n,included:i,picks:a=[],onToggle:o,onPicks:c,pickable:d=!0})=>{const[u,p]=(0,s.useState)(!1),[h,f]=(0,s.useState)(""),[m,x]=(0,s.useState)(1),[g,y]=(0,s.useState)(""),b={module_id:e,post_type:t,search:h,status:g,page:m,per_page:10},{data:v,isFetching:_,isPending:w}=((e,t=!0)=>Ul({queryKey:Hl(e),queryFn:()=>(e=>Ia("/objects",{query:e}))(e),enabled:t,placeholderData:hn,select:e=>({rows:e?.rows||[],total:Number(e?.total||0)})}))(b,u),j=v?.rows||[],k=v?.total||0,$=Math.max(1,Math.ceil(k/10)),C=j.map(e=>e.id),S=!!C.length&&C.every(e=>a.includes(e));return(0,l.jsxs)(Bl,{"data-open":u?"yes":"no",children:[(0,l.jsxs)(Wl,{children:[(0,l.jsxs)("label",{children:[(0,l.jsx)("input",{type:"checkbox",checked:i,onChange:o}),(0,l.jsxs)("span",{children:[(0,l.jsx)("span",{className:"ot",title:t,children:r}),(0,l.jsx)("span",{className:"od",children:a.length?(0,si.sprintf)(
// translators: 1: number chosen, 2: number available.
// translators: 1: number chosen, 2: number available.
(0,si.__)("%1$d of %2$d chosen","transtrix"),a.length,n):(0,si.sprintf)(
// translators: %d: number of items on this site.
// translators: %d: number of items on this site.
(0,si.__)("%d on this site · all included","transtrix"),n)})]})]}),d&&(0,l.jsxs)(ti,{size:"sm",onClick:()=>{p(e=>!e),u||i||o()},"aria-expanded":u,children:[u?(0,si.__)("Done choosing","transtrix"):(0,si.__)("Choose items","transtrix"),(0,l.jsx)(li,{name:u?"chevron-up":"chevron-down",size:14})]})]}),u&&(0,l.jsxs)(Ql,{children:[(0,l.jsxs)(Kl,{children:[(0,l.jsx)(so,{value:h,placeholder:(0,si.__)("Search by title…","transtrix"),onChange:e=>{f(e.target.value),x(1)}}),(0,l.jsxs)(no,{value:g,"aria-label":(0,si.__)("Filter by status","transtrix"),onChange:e=>{y(e.target.value),x(1)},children:[(0,l.jsx)("option",{value:"",children:(0,si.__)("Any status","transtrix")}),Ho.map(e=>(0,l.jsx)("option",{value:e.value,children:e.label},e.value))]}),!!a.length&&(0,l.jsx)(ti,{onClick:()=>c([]),children:(0,si.sprintf)(
// translators: %d: number of chosen items.
// translators: %d: number of chosen items.
(0,si.__)("Clear %d","transtrix"),a.length)})]}),w||_?(0,l.jsx)(Go,{columns:5,rows:j.length||10,caption:(0,si.__)("Loading items…","transtrix")}):(0,l.jsx)(Gl,{children:(0,l.jsx)(Ca,{rows:j,empty:(0,si.__)("Nothing matches that search.","transtrix"),columns:[{key:"pick",width:"44px",label:(0,l.jsxs)(Vl,{as:"label",title:(0,si.__)("Select everything on this page","transtrix"),children:[(0,l.jsx)("input",{type:"checkbox",checked:S,disabled:!C.length,onChange:()=>c(S?a.filter(e=>!C.includes(e)):[...new Set([...a,...C])])}),(0,l.jsx)("span",{className:"sr",children:(0,si.__)("Select everything on this page","transtrix")})]}),render:e=>(0,l.jsxs)(Vl,{children:[(0,l.jsx)("input",{type:"checkbox",checked:a.includes(e.id),onChange:()=>{return t=e.id,c(a.includes(t)?a.filter(e=>e!==t):[...a,t]);var t}}),(0,l.jsx)("span",{className:"sr",children:(0,si.sprintf)(
// translators: %s: item title.
// translators: %s: item title.
(0,si.__)("Include %s","transtrix"),e.title)})]})},{key:"title",label:(0,si.__)("Title","transtrix"),render:e=>(0,l.jsx)("span",{className:"rt",children:e.title})},{key:"id",width:"92px",label:(0,si.__)("ID","transtrix"),render:e=>(0,l.jsxs)("a",{className:"rid",href:e.edit_url,target:"_blank",rel:"noreferrer",title:(0,si.sprintf)(
// translators: %s: item id, e.g. #42.
// translators: %s: item id, e.g. #42.
(0,si.__)("Open %s in a new tab","transtrix"),`#${e.id}`),children:["#",e.id]})},{key:"status",width:"124px",label:(0,si.__)("Status","transtrix"),render:e=>(0,l.jsx)(gl,{tone:"publish"===e.status?"ok":"skip",children:Bo(e.status)})},{key:"date",width:"116px",label:(0,si.__)("Date","transtrix"),render:e=>(0,l.jsx)("span",{className:"rd",children:e.date.slice(0,10)})}]})}),(0,l.jsxs)(Zl,{children:[(0,l.jsx)("span",{children:(0,si.sprintf)(
// translators: 1: current page, 2: total pages, 3: total items.
// translators: 1: current page, 2: total pages, 3: total items.
(0,si.__)("Page %1$d of %2$d · %3$d items","transtrix"),m,$,k)}),(0,l.jsxs)("span",{className:"btns",children:[(0,l.jsxs)(ti,{size:"sm",disabled:m<=1,onClick:()=>x(m-1),children:[(0,l.jsx)(li,{name:"arrow-left",size:14}),(0,si.__)("Previous","transtrix")]}),(0,l.jsxs)(ti,{size:"sm",disabled:m>=$,onClick:()=>x(m+1),children:[(0,si.__)("Next","transtrix"),(0,l.jsx)(li,{name:"arrow-right",size:14})]})]})]})]})]})},Xl=()=>Ia("/modules"),Jl={all:["modules"]},ec=()=>Ul({queryKey:Jl.all,queryFn:Xl,select:e=>e||[]}),tc=()=>{const{data:e=[],isLoading:t,error:r}=ec();if(r)return(0,l.jsxs)(bo,{tone:"danger",children:[(0,l.jsx)("p",{children:(0,l.jsx)("strong",{children:(0,si.__)("Could not load your modules.","transtrix")})}),(0,l.jsx)("p",{children:r.message})]});const n=e.filter(e=>e.available),i=e.filter(e=>!e.available);return(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)($l,{active:"/"}),(0,l.jsxs)(To,{children:[(0,l.jsxs)("div",{children:[(0,l.jsxs)(Lo,{title:(0,si.__)("Detected modules","transtrix"),sub:t?(0,si.__)("Scanning this site…","transtrix"):(0,si.sprintf)(/* translators: %d: number of modules found. */ /* translators: %d: number of modules found. */
(0,si._n)("%d module found on this site","%d modules found on this site",n.length,"transtrix"),n.length),children:[t&&(0,l.jsx)(Fo,{children:(0,l.jsx)(Yo,{})}),!t&&(n.length?(0,l.jsx)(Fo,{children:n.map(e=>(0,l.jsx)(Rl,{module:e},e.id))}):(0,l.jsx)(La,{title:(0,si.__)("No modules found","transtrix"),description:(0,si.__)("Activate a supported plugin, or export your WordPress content.","transtrix")}))]}),!t&&!!i.length&&(0,l.jsx)(Lo,{title:(0,si.__)("Not available here","transtrix"),sub:(0,si.__)("These need their plugin active before they can export anything.","transtrix"),children:(0,l.jsx)(Fo,{children:i.map(e=>(0,l.jsx)(Rl,{module:e},e.id))})})]}),(0,l.jsxs)(Po,{"data-offset":!0,children:[(0,l.jsx)(Ko,{}),(0,l.jsxs)(ri,{children:[(0,l.jsx)("h3",{children:(0,si.__)("What travels automatically","transtrix")}),(0,l.jsxs)("ul",{"data-ticks":!0,children:[(0,l.jsx)("li",{children:(0,si.__)("Categories and tags used by the selected content","transtrix")}),(0,l.jsx)("li",{children:(0,si.__)("Featured images and gallery attachments","transtrix")}),(0,l.jsx)("li",{children:(0,si.__)("Links between the items you selected","transtrix")})]})]})]})]})]})},rc=(e,{keepalive:t}={})=>Ia(`/jobs/${encodeURIComponent(e)}/cancel`,{method:"POST",keepalive:t}),nc=e=>Ia(`/jobs/${encodeURIComponent(e)}`,{method:"DELETE"}),ic=(e=20)=>Ia("/history",{query:{limit:e}}),sc=(e,t)=>{(0,s.useEffect)(()=>{if(!e)return;const r=e=>{e.preventDefault(),e.returnValue=""},n=()=>{t&&rc(t,{keepalive:!0}).catch(()=>{})};return window.addEventListener("beforeunload",r),window.addEventListener("pagehide",n),()=>{window.removeEventListener("beforeunload",r),window.removeEventListener("pagehide",n)}},[e,t])},ac="@media ( prefers-reduced-motion: reduce )",oc=2*Math.PI*42,lc=({name:e,meta:t})=>(0,l.jsxs)(Dc,{children:[(0,l.jsx)(li,{name:"archive"}),(0,l.jsx)("strong",{children:e||(0,si.__)("Export package","transtrix")}),(0,l.jsx)("span",{children:t})]}),cc=({items:e})=>(0,l.jsx)(mc,{children:e.map(([e,t,r])=>(0,l.jsxs)("div",{className:r||"",children:[(0,l.jsx)("b",{children:t??0}),(0,l.jsx)("span",{children:e})]},e))}),dc=({children:e,tone:t})=>(0,l.jsx)(zc,{tone:t,children:e}),uc=e=>`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`,pc=["#0369A1","#15803D","#F59E0B","#EC4899","#8B5CF6"],hc=()=>(0,l.jsx)(qc,{"aria-hidden":"true",children:Array.from({length:40},(e,t)=>(0,l.jsx)("i",{style:{left:37*t%100+"%",background:pc[t%pc.length],animationDelay:7*t%10/16+"s"}},t))}),fc=Qr.p`
	margin: ${Bn.space.s4} 0 0;
	text-align: center;
	font-size: 13px;
	color: ${Bn.colors.mutedFg};
`,mc=Qr.div`
	display: grid;
	grid-template-columns: repeat( auto-fit, minmax( 110px, 1fr ) );
	gap: 10px;
	margin: 0 0 ${Bn.space.s4};

	div {
		background: ${Bn.colors.bg};
		border-radius: 12px;
		padding: 12px;
		text-align: center;
	}

	b {
		display: block;
		font-size: 22px;
		color: ${Bn.colors.primary};
	}

	.bad b {
		color: ${Bn.status.danger.fg};
	}

	span {
		font-size: 12px;
		color: ${Bn.colors.mutedFg};
	}
`,xc=Qr.div`
	position: fixed;
	inset: 0;
	background: rgba( 15, 23, 42, 0.55 );
	backdrop-filter: blur( 3px );
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 100000;
	padding: ${Bn.space.s4};

	@media ( prefers-reduced-transparency: reduce ) {
		background: rgba( 15, 23, 42, 0.7 );
		backdrop-filter: none;
	}
`,gc=Qr.div`
	position: relative;
	background: ${Bn.colors.card};
	border-radius: 14px;
	box-shadow: 0 20px 50px rgba( 15, 23, 42, 0.18 );
	padding: 28px 32px;
	width: min( 680px, 100% );
	max-height: calc( 100vh - 32px );
	overflow: auto;
	animation: transtrix-modal-in 220ms cubic-bezier( 0.2, 0.9, 0.3, 1.2 );

	@keyframes transtrix-modal-in {
		from {
			opacity: 0;
			transform: scale( 0.96 );
		}
	}

	@media ( max-width: ${Bn.breakpoints.small} ) {
		padding: 24px 18px;
	}

	&[data-settled='yes'],
	${ac} {
		animation: none;
	}
`,yc=Qr.div`
	display: flex;
	gap: 6px;
	margin-bottom: 20px;

	i {
		width: 30px;
		height: 4px;
		border-radius: 3px;
		background: ${Bn.colors.border};
		transition: background 300ms;
	}

	.done {
		background: ${Bn.colors.primary};
	}

	.cur {
		background: ${Bn.colors.accent};
	}
`,bc=Qr.div`
	display: flex;
	justify-content: center;
`,vc=Qr.div`
	text-align: center;
`,_c=Qr.h2`
	margin: 12px 0 6px;
	font-size: 20px;
	text-align: center;
	color: ${Bn.colors.primary};
`,wc=Qr.p`
	margin: 0 auto 18px;
	max-width: 460px;
	text-align: center;
	font-size: 13px;
	color: ${Bn.colors.mutedFg};
`,jc=Qr.ul`
	list-style: none;
	margin: 0;
	padding: 0;

	li {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px 0;
		border-bottom: 1px solid ${Bn.colors.border};
		font-size: 13.5px;
	}

	li:last-child {
		border: 0;
	}

	.n {
		flex: 1;
		font-weight: 600;
		color: ${Bn.colors.fg};
	}

	&.steps li {
		padding: 7px 0;
		border: 0;
		font-size: 13px;
	}

	&.steps .n {
		font-weight: 400;
		color: ${Bn.colors.mutedFg};
	}

	&.steps .run .n {
		font-weight: 700;
		color: ${Bn.colors.fg};
	}

	&.steps .done .n {
		color: ${Bn.colors.fg};
	}
`,kc=Qr.span`
	font-size: 11.5px;
	font-weight: 600;
	padding: 2px 8px;
	border-radius: ${Bn.radiusPill};
	background: ${Bn.colors.bg};
	color: ${Bn.colors.mutedFg};
	font-family: ${Bn.font.mono};
`,$c=Qr.span`
	width: 22px;
	height: 22px;
	flex: none;
	border-radius: 50%;
	display: grid;
	place-items: center;
	font-size: 12px;
	color: #fff;
	border: 2px solid ${Bn.colors.borderStrong};

	&.warn {
		border-color: ${Bn.status.update.fg};
		background: ${Bn.status.update.fg};
	}

	&.ok,
	&.done {
		border-color: ${Bn.status.ok.fg};
		background: ${Bn.status.ok.fg};
	}

	&.done {
		animation: transtrix-pop 250ms;
	}

	&.run {
		border: 2.5px solid ${Bn.colors.accentWash};
		border-top-color: ${Bn.colors.accent};
		animation: transtrix-spin 0.8s linear infinite;
	}

	@keyframes transtrix-spin {
		to {
			transform: rotate( 360deg );
		}
	}

	@keyframes transtrix-pop {
		from {
			transform: scale( 0.5 );
		}
	}

	${ac} {
		animation: none !important;
	}
`,Cc=Qr.div`
	display: flex;
	justify-content: center;
	flex-wrap: wrap;
	gap: 8px;
	margin: 0 0 ${Bn.space.s5};

	span {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 4px 12px;
		border-radius: ${Bn.radiusPill};
		background: ${Bn.colors.bg};
		border: 1px solid ${Bn.colors.border};
		font-size: 12.5px;
		color: ${Bn.colors.mutedFg};
	}

	.live {
		background: ${Bn.colors.accentWash};
		border-color: transparent;
		color: ${Bn.colors.accent};
	}

	b {
		font-family: ${Bn.font.mono};
		font-size: 13px;
		font-variant-numeric: tabular-nums;
		color: ${Bn.colors.primary};
	}

	i {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: ${Bn.colors.accent};
		animation: transtrix-blink 1.4s ease-in-out infinite;
	}

	@keyframes transtrix-blink {
		50% {
			opacity: 0.25;
		}
	}

	${ac} {
		i {
			animation: none;
		}
	}
`,Sc=Qr.span`
	position: absolute;
	width: 1px;
	height: 1px;
	overflow: hidden;
	clip: rect( 0 0 0 0 );
`,Ec=Qr.div`
	display: grid;
	grid-template-columns: 1.1fr 1fr;
	gap: 24px;
	align-items: center;

	@media ( max-width: ${Bn.breakpoints.small} ) {
		grid-template-columns: 1fr;
	}
`,Tc=Qr.div`
	position: relative;
	height: 260px;
	border: 1px solid ${Bn.colors.border};
	border-radius: 12px;
	background: linear-gradient( 180deg, ${Bn.colors.bg}, #fff );
	overflow: hidden;

	@media ( max-width: ${Bn.breakpoints.small} ) {
		height: 200px;
	}

	&.in .site {
		left: auto;
		right: 14px;
	}

	&.in .zip {
		right: auto;
		left: 14px;
	}
`,Oc=Qr.div`
	position: absolute;
	left: 14px;
	top: 50%;
	transform: translateY( -60% );
	width: 104px;
	border: 1px solid ${Bn.colors.border};
	border-radius: 8px;
	background: #fff;
	padding: 6px;
	display: grid;
	gap: 4px;
	overflow: hidden;

	i {
		display: block;
		height: 10px;
		border-radius: 3px;
		background: ${Bn.colors.muted};
	}

	i:first-of-type {
		background: ${Bn.colors.primary};
	}

	i.big {
		height: 28px;
		background: ${Bn.colors.accentWash};
	}

	small {
		font-size: 10px;
		color: ${Bn.colors.mutedFg};
		text-align: center;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
`,Pc=Qr.div`
	position: absolute;
	right: 14px;
	top: 50%;
	transform: translateY( -60% );
	width: 104px;
	border: 1px solid ${Bn.colors.border};
	border-radius: 8px;
	background: #fff;
	padding: 6px;
	display: grid;
	gap: 4px;
	overflow: hidden;
	transition: border-color 300ms;

	i,
	small {
		position: relative;
	}

	i {
		display: block;
		height: 10px;
		border-radius: 3px;
		background: ${Bn.colors.muted};
	}

	i:first-of-type {
		background: ${Bn.colors.primary};
	}

	i.big {
		height: 28px;
		background: ${Bn.colors.accentWash};
	}

	small {
		font-size: 10px;
		color: ${Bn.colors.mutedFg};
		text-align: center;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.fill {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		background: ${Bn.colors.accentWash};
		opacity: 0.6;
		transition: height 400ms;
	}

	&.closed {
		border-color: ${Bn.status.ok.fg};
	}
`,Fc=Qr.span`
	position: absolute;
	left: 0;
	right: 0;
	top: 0;
	height: 14px;
	background: linear-gradient(
		180deg,
		transparent,
		${Bn.colors.accentWash},
		transparent
	);
	border-bottom: 2px solid ${Bn.colors.accent};
	animation: transtrix-scan 1.4s ease-in-out infinite alternate;

	@keyframes transtrix-scan {
		to {
			top: calc( 100% - 14px );
		}
	}

	${ac} {
		animation: none;
		top: 50%;
	}
`,Lc=Qr.span`
	position: absolute;
	left: 96px;
	top: calc( 42% + ( var( --i ) - 1 ) * 18px );
	padding: 3px 8px;
	border-radius: 6px;
	background: #fff;
	border: 1px solid ${Bn.colors.border};
	box-shadow: 0 4px 10px rgba( 15, 23, 42, 0.08 );
	font-size: 11px;
	white-space: nowrap;
	max-width: 110px;
	overflow: hidden;
	text-overflow: ellipsis;
	opacity: 0;
	animation: transtrix-fly 1.8s cubic-bezier( 0.5, 0, 0.5, 1 ) infinite;
	animation-delay: calc( var( --i ) * 0.6s );

	@keyframes transtrix-fly {
		0% {
			transform: translateX( 0 ) scale( 0.85 );
			opacity: 0;
		}
		15% {
			opacity: 1;
		}
		50% {
			transform: translate( 60px, -14px ) scale( 1 );
		}
		85% {
			opacity: 1;
		}
		100% {
			transform: translate( 112px, 0 ) scale( 0.3 );
			opacity: 0;
		}
	}

	${ac} {
		display: none;
	}
`,Rc=Qr.div`
	&[hidden] {
		display: none;
	}

	position: absolute;
	right: 14px;
	top: 50%;
	transform: translateY( -60% );
	width: 104px;
	height: 106px;
	border: 1px solid ${Bn.colors.border};
	border-radius: 8px;
	background: #fff;
	overflow: hidden;
	display: grid;
	place-items: center;
	align-content: center;
	gap: 6px;
	transition: border-color 300ms;

	svg {
		position: relative;
		width: 40px;
		height: 48px;
	}

	.body {
		fill: #e8c48a;
	}

	.fold {
		fill: #d9ae68;
	}

	.zipper {
		fill: none;
		stroke: #b98c45;
		stroke-width: 2;
	}

	.pull {
		fill: ${Bn.colors.accent};
	}

	small {
		position: relative;
		font: 700 10px ${Bn.font.mono};
		color: ${Bn.colors.mutedFg};
	}

	.fill {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		background: ${Bn.colors.accentWash};
		transition: height 400ms;
	}

	&.closed {
		border-color: ${Bn.status.ok.fg};
	}

	${ac} {
		.fill {
			transition: none;
		}
	}
`,Ac=Qr.div`
	position: absolute;
	left: 14px;
	right: 14px;
	bottom: 12px;
	font-size: 11.5px;
	color: ${Bn.colors.mutedFg};
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	font-family: ${Bn.font.mono};

	b {
		color: ${Bn.colors.fg};
		font-family: ${Bn.font.sans};
	}
`,Mc=Qr.div`
	position: relative;
	width: 96px;
	height: 96px;
	margin: 0 auto 10px;

	svg {
		width: 100%;
		height: 100%;
		transform: rotate( -90deg );
	}

	circle {
		fill: none;
		stroke-width: 9;
	}

	.bg {
		stroke: ${Bn.colors.bg};
	}

	.fg {
		stroke: ${Bn.colors.accent};
		stroke-linecap: round;
		transition: stroke-dashoffset 400ms;
	}

	b {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font-size: 19px;
		color: ${Bn.colors.primary};
		font-variant-numeric: tabular-nums;
	}
`,Ic=Qr.svg`
	width: 72px;
	height: 72px;
	display: block;
	margin: 0 auto;

	circle {
		fill: ${Bn.status.ok.wash};
		stroke: ${Bn.status.ok.fg};
		stroke-width: 3;
		stroke-dasharray: 240;
		stroke-dashoffset: 240;
		animation: transtrix-draw 600ms forwards;
	}

	path {
		fill: none;
		stroke: ${Bn.status.ok.fg};
		stroke-width: 5;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 60;
		stroke-dashoffset: 60;
		animation: transtrix-draw 400ms 500ms forwards;
	}

	@keyframes transtrix-draw {
		to {
			stroke-dashoffset: 0;
		}
	}

	${ac} {
		circle,
		path {
			animation: none;
			stroke-dashoffset: 0;
		}
	}
`,Nc=Qr.span`
	display: grid;
	place-items: center;
	width: 64px;
	height: 64px;
	margin: 0 auto;
	border-radius: 50%;
	background: ${Bn.status.danger.wash};
	color: ${Bn.status.danger.fg};

	svg {
		width: 30px;
		height: 30px;
	}
`,Dc=Qr.div`
	display: flex;
	align-items: center;
	gap: ${Bn.space.s3};
	padding: ${Bn.space.s3};
	margin-bottom: ${Bn.space.s4};
	border: 1px solid ${Bn.colors.border};
	border-radius: 8px;
	background: ${Bn.colors.bg};

	svg {
		width: 18px;
		height: 18px;
		flex: none;
		color: ${Bn.colors.mutedFg};
	}

	strong {
		flex: 1;
		font-size: 13.5px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	span {
		flex: none;
		font-size: 12.5px;
		color: ${Bn.colors.mutedFg};
		font-family: ${Bn.font.mono};
	}
`,zc=Qr.p`
	margin: ${Bn.space.s3} 0 ${Bn.space.s4};
	padding: 10px 12px;
	border-radius: 8px;
	font-size: 13px;
	line-height: 1.5;
	background: ${({tone:e})=>"danger"===e?Bn.status.danger.wash:Bn.status.update.wash};
	color: ${Bn.colors.fg};
`,qc=Qr.div`
	position: absolute;
	inset: 0;
	pointer-events: none;
	overflow: hidden;
	border-radius: 18px;

	i {
		position: absolute;
		top: -12px;
		width: 8px;
		height: 14px;
		border-radius: 2px;
		animation: transtrix-fall 2.4s ease-in forwards;
	}

	@keyframes transtrix-fall {
		to {
			transform: translateY( 640px ) rotate( 540deg );
			opacity: 0;
		}
	}

	${ac} {
		display: none;
	}
`,Uc=({state:e,direction:t="export",logo:r,sceneLabel:n,target:i,text:a,tone:o="primary",rows:c=[],confirmNote:d,before:u,body:p,confirmDisabled:h=!1,cancelLabel:f,locked:m=!1,settled:x=!1,progress:g={steps:[],pct:0},result:y,actions:b,footer:v,error:_,retryLabel:w,failExtra:j,onConfirm:k,onClose:$,onRetry:C})=>{const S=g.steps||[],E=((e,t)=>{const[r,n]=(0,s.useState)(-1),i=(0,s.useRef)(e);return(0,s.useEffect)(()=>{const r=i.current;if(i.current=e,"done"!==e||"running"!==r)return void("done"!==e&&n(-1));let s=0;n(0);const a=setInterval(()=>{s++,n(s>t?1/0:s),s>t&&clearInterval(a)},180);return()=>clearInterval(a)},[e,t]),"done"===e&&"running"===i.current?0:r})(e,S.length),T=(0,s.useRef)(new Set),O="confirm"===e,P="done"===e&&E>=0&&E!==1/0,F="running"===e||P,L="done"===e&&!P,R="error"===e,A=(e=>{const[t,r]=(0,s.useState)(0);return(0,s.useEffect)(()=>{if(!e)return;const t=Date.now();r(0);const n=setInterval(()=>r(Math.round((Date.now()-t)/1e3)),1e3);return()=>clearInterval(n)},[e]),t})("running"===e),M=(0,s.useRef)(null),I=!F&&!m;sc("running"===e||m),O&&(T.current=new Set),"running"===e&&S.forEach(e=>{"done"===e.status&&T.current.add(e.key)}),(0,s.useEffect)(()=>{const e=M.current?.querySelector("[data-primary]")??M.current;e?.focus()},[e,L]),(0,s.useEffect)(()=>{const e=e=>{"Escape"===e.key&&I&&$()};return document.addEventListener("keydown",e),()=>document.removeEventListener("keydown",e)},[I,$]);const N=P?S.map((e,t)=>{const r=T.current.has(e.key)||t<E;return{...e,status:(r?"done":t===E&&"run")||"wait"}}):S,D=P?Math.max(g.pct||0,Math.min(100,Math.round(E/S.length*100))):g.pct||0,z=P?N.find(e=>"run"===e.status):g.current,q="run"===N[N.length-1]?.status&&!g.scanning,U=F?1:2;return(0,l.jsx)(xc,{onMouseDown:I?$:void 0,children:(0,l.jsxs)(gc,{ref:M,tabIndex:-1,role:"dialog","aria-modal":"true","aria-labelledby":"transtrix-job-title","aria-busy":F,"data-settled":x?"yes":void 0,onMouseDown:e=>e.stopPropagation(),children:[L&&(0,l.jsx)(hc,{}),I&&(0,l.jsx)(co,{onClick:$}),(0,l.jsx)(yc,{"aria-hidden":"true",children:[0,1,2].map(e=>(0,l.jsx)("i",{className:(e<U||L?"done":e===U&&"cur")||""},e))}),O&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsxs)(vc,{children:[r?(0,l.jsx)(Ja,{moduleId:r}):(0,l.jsx)(bc,{children:(0,l.jsx)(Za,{size:96,tile:"none",animate:!0})}),(0,l.jsx)(_c,{id:"transtrix-job-title",children:a.confirmTitle}),(0,l.jsx)(wc,{children:a.confirmLead})]}),u,p,(0,l.jsx)(jc,{hidden:!!p,children:c.map(e=>(0,l.jsxs)("li",{children:[(0,l.jsx)("span",{className:"n",children:e.label}),""!==(e.tag??"")&&(0,l.jsx)(kc,{children:e.tag}),(0,l.jsx)($c,{className:e.warn?"warn":"ok","aria-hidden":"true",children:e.warn?"!":"✓"})]},e.key))}),d&&(0,l.jsx)(zc,{tone:"danger"===o?"danger":"",children:d}),(0,l.jsxs)(ei,{style:{justifyContent:"center",marginTop:Bn.space.s5},children:[(0,l.jsx)(ti,{onClick:$,disabled:m,children:f||(0,si.__)("Cancel","transtrix")}),(0,l.jsxs)(ti,{"data-primary":!0,variant:o,onClick:k,disabled:h,children:[a.confirmLabel,(0,l.jsx)(li,{name:"arrow-right"})]})]})]}),F&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(_c,{id:"transtrix-job-title",children:a.runTitle}),(0,l.jsx)(wc,{style:{marginBottom:Bn.space.s3},children:g.lead||a.runLead}),(0,l.jsxs)(Cc,{children:[(0,l.jsxs)("span",{className:"live",children:[(0,l.jsx)("i",{"aria-hidden":"true"}),(0,l.jsx)(li,{name:"clock",size:14}),(0,l.jsx)("b",{children:uc(A)}),(0,si.__)("elapsed","transtrix")]}),D>5&&D<100&&(0,l.jsx)("span",{children:(0,si.sprintf)(/* translators: %s: remaining time, m:ss. */ /* translators: %s: remaining time, m:ss. */
(0,si.__)("about %s left","transtrix"),uc(Math.round(A/D*(100-D))))})]}),(0,l.jsxs)(Ec,{children:[(0,l.jsxs)(Tc,{"aria-hidden":"true",className:"import"===t?"in":"",children:[(0,l.jsxs)(Oc,{className:"site",children:[(0,l.jsx)("i",{}),(0,l.jsx)("i",{className:"big"}),(0,l.jsx)("i",{}),(0,l.jsx)("i",{}),(0,l.jsx)("small",{children:n}),g.scanning&&(0,l.jsx)(Fc,{})]}),!q&&!g.scanning&&[0,1,2].map(e=>(0,l.jsx)(Lc,{style:{"--i":e},children:z?.label||(0,si.__)("Item","transtrix")},e)),i&&(0,l.jsxs)(Pc,{className:"zip "+(q?"closed":""),children:[(0,l.jsx)("span",{className:"fill",style:{height:`${D}%`}}),(0,l.jsx)("i",{}),(0,l.jsx)("i",{className:"big"}),(0,l.jsx)("i",{}),(0,l.jsx)("i",{}),(0,l.jsx)("small",{children:i})]}),(0,l.jsxs)(Rc,{hidden:!!i,className:"zip "+(q?"closed":""),children:[(0,l.jsx)("span",{className:"fill",style:{height:`${"import"===t?100-D:D}%`}}),(0,l.jsxs)("svg",{viewBox:"0 0 48 56",children:[(0,l.jsx)("path",{className:"body",d:"M6 2h26l12 12v38a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"}),(0,l.jsx)("path",{className:"fold",d:"M32 2v12h12"}),(0,l.jsx)("path",{className:"zipper",d:"M24 2v30",strokeDasharray:"3 3"}),(0,l.jsx)("rect",{className:"pull",x:"20",y:"32",width:"8",height:"12",rx:"2"})]}),(0,l.jsx)("small",{children:".zip"})]}),(0,l.jsx)(Ac,{children:z&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)("b",{children:z.label})," ",z.tag]})||(0,si.__)("Getting started…","transtrix")})]}),(0,l.jsxs)("div",{children:[(0,l.jsxs)(Mc,{role:"progressbar","aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":D,children:[(0,l.jsxs)("svg",{viewBox:"0 0 100 100","aria-hidden":"true",children:[(0,l.jsx)("circle",{className:"bg",cx:"50",cy:"50",r:"42"}),(0,l.jsx)("circle",{className:"fg",cx:"50",cy:"50",r:"42",strokeDasharray:oc,strokeDashoffset:oc*(1-D/100)})]}),(0,l.jsxs)("b",{children:[D,"%"]})]}),(0,l.jsx)(jc,{className:"steps",children:N.map(e=>(0,l.jsxs)("li",{className:e.status,children:[(0,l.jsx)("span",{className:"n",children:e.label}),e.tag&&(0,l.jsx)(kc,{children:e.tag}),(0,l.jsx)($c,{className:e.status,"aria-hidden":"true",children:"done"===e.status&&"✓"}),(0,l.jsx)(Sc,{children:"done"===e.status&&(0,si.__)("done","transtrix")||"run"===e.status&&(0,si.__)("in progress","transtrix")||(0,si.__)("waiting","transtrix")})]},e.key))})]})]}),(0,l.jsx)("div",{style:{marginTop:Bn.space.s4},children:(0,l.jsx)(bo,{tone:"warn",children:(0,l.jsxs)("p",{children:[(0,l.jsx)("strong",{children:(0,si.__)("Keep this tab open until it finishes.","transtrix")})," ",(0,si.__)("Closing or reloading the tab, or letting your computer sleep, stops it. Large sites can take a while.","transtrix")]})})})]}),L&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsxs)(vc,{children:[(0,l.jsxs)(Ic,{viewBox:"0 0 72 72","aria-hidden":"true",children:[(0,l.jsx)("circle",{cx:"36",cy:"36",r:"32"}),(0,l.jsx)("path",{d:"M22 37l9 9 19-20"})]}),(0,l.jsx)(_c,{id:"transtrix-job-title",children:a.doneTitle}),(0,l.jsx)(wc,{"aria-live":"polite",children:a.doneLead})]}),y,(0,l.jsx)(ei,{style:{justifyContent:"center"},children:b}),v&&(0,l.jsx)(fc,{children:v})]}),R&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsxs)(vc,{children:[(0,l.jsx)(Nc,{"aria-hidden":"true",children:(0,l.jsx)(li,{name:"warning"})}),(0,l.jsx)(_c,{id:"transtrix-job-title",children:a.failTitle}),(0,l.jsx)(wc,{"aria-live":"assertive",children:a.failLead})]}),_?.message&&(0,l.jsxs)(zc,{tone:"danger",children:[(0,l.jsx)("strong",{children:(0,si.__)("What happened:","transtrix")})," ",_.message]}),(0,l.jsxs)(ei,{style:{justifyContent:"center"},children:[(0,l.jsx)(ti,{onClick:$,children:(0,si.__)("Close","transtrix")}),j,C&&(0,l.jsxs)(ti,{"data-primary":!0,variant:"primary",onClick:C,children:[(0,l.jsx)(li,{name:"arrow-path"}),w||(0,si.__)("Try again","transtrix")]})]})]})]})})};var Hc=class extends bn{#o;#O=void 0;#Z;#Y;constructor(e,t){super(),this.#o=e,this.setOptions(t),this.bindMethods(),this.#X()}bindMethods(){this.mutate=this.mutate.bind(this),this.reset=this.reset.bind(this)}setOptions(e){const t=this.options;this.options=this.#o.defaultMutationOptions(e),ln(this.options,t)||this.#o.getMutationCache().notify({type:"observerOptionsUpdated",mutation:this.#Z,observer:this}),t?.mutationKey&&this.options.mutationKey&&nn(t.mutationKey)!==nn(this.options.mutationKey)?this.reset():"pending"===this.#Z?.state.status&&this.#Z.setOptions(this.options)}onSubscribe(){1===this.listeners.size&&this.#Z&&(this.#Z.addObserver(this),this.#X())}onUnsubscribe(){this.hasListeners()||this.#Z?.removeObserver(this)}onMutationUpdate(e){this.#X(),this.#J(e)}getCurrentResult(){return this.#O}reset(){this.#Z?.removeObserver(this),this.#Z=void 0,this.#X(),this.#J()}mutate(e,t){return this.#Y=t,this.#Z?.removeObserver(this),this.#Z=this.#o.getMutationCache().build(this.#o,this.options),this.#Z.addObserver(this),this.#Z.execute(e)}#X(){const e=this.#Z?.state??{context:void 0,data:void 0,error:null,failureCount:0,failureReason:null,isPaused:!1,status:"idle",variables:void 0,submittedAt:0};this.#O={...e,isPending:"pending"===e.status,isSuccess:"success"===e.status,isError:"error"===e.status,isIdle:"idle"===e.status,mutate:this.mutate,reset:this.reset}}#J(e){jn.batch(()=>{if(this.#Y&&this.hasListeners()){const t=this.#O.variables,r=this.#O.context,n={client:this.#o,meta:this.options.meta,mutationKey:this.options.mutationKey};if("success"===e?.type){try{this.#Y.onSuccess?.(e.data,t,r,n)}catch(e){Promise.reject(e)}try{this.#Y.onSettled?.(e.data,null,t,r,n)}catch(e){Promise.reject(e)}}else if("error"===e?.type){try{this.#Y.onError?.(e.error,t,r,n)}catch(e){Promise.reject(e)}try{this.#Y.onSettled?.(void 0,e.error,t,r,n)}catch(e){Promise.reject(e)}}}this.listeners.forEach(e=>{e(this.#O)})})}};function Bc(e,t){const r=d(t),[n]=a.useState(()=>new Hc(r,e));a.useEffect(()=>{n.setOptions(e)},[n,e]);const i=a.useSyncExternalStore(a.useCallback(e=>n.subscribe(jn.batchCalls(e)),[n]),()=>n.getCurrentResult(),()=>n.getCurrentResult()),s=a.useCallback((...e)=>{n.mutate(e[0],e[1]).catch(Zr)},[n]);if(i.error&&yn(n.options.throwOnError,[i.error]))throw i.error;return{...i,mutate:s,mutateAsync:i.mutate}}const Wc=Qr.div`
	display: grid;
	grid-template-columns:
		minmax( 0, 1fr ) minmax( 110px, 150px )
		minmax( 0, 1fr );
	align-items: center;
	margin: 0 0 ${Bn.space.s4};

	.line {
		position: absolute;
		left: 0;
		right: 0;
		top: 50%;
		border-top: 2px dashed ${Bn.colors.borderStrong};
	}

	&[data-tone='new'] .line {
		border-top: 2px solid ${Bn.colors.accent};
	}

	&[data-tone='ok'] .line {
		border-top: 2px solid ${Bn.status.ok.fg};
	}

	&[data-tone='danger'] .line {
		border-top: 2px dashed ${Bn.status.danger.fg};
	}

	@media ( max-width: ${Bn.breakpoints.small} ) {
		grid-template-columns: 1fr;
		gap: ${Bn.space.s2};

		.line {
			display: none;
		}
	}
`,Qc=Qr.div`
	display: flex;
	align-items: center;
	gap: ${Bn.space.s2};
	min-width: 0;
	padding: ${Bn.space.s2} ${Bn.space.s3};
	background: ${Bn.colors.bg};
	border: 1px solid ${Bn.colors.border};
	border-radius: ${Bn.radiusLg};
	text-align: left;

	&[data-empty] {
		background: transparent;
		border-style: dashed;
		border-color: ${Bn.colors.borderStrong};
	}

	.ico {
		display: grid;
		place-items: center;
		flex: none;
		width: 28px;
		height: 28px;
		border-radius: ${Bn.radius};
		background: ${Bn.colors.accentWash};
		color: ${Bn.colors.accent};
	}

	&[data-empty] .ico {
		background: ${Bn.colors.muted};
		color: ${Bn.colors.mutedFg};
	}

	.txt {
		min-width: 0;
		flex: 1 1 auto;
	}

	.k {
		display: block;
		font-size: 12px;
		color: ${Bn.colors.mutedFg};
	}

	.n {
		display: block;
		font-family: ${Bn.font.mono};
		font-size: 12.5px;
		font-weight: 600;
		color: ${Bn.colors.primary};
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	&[data-empty] .n {
		font-family: ${Bn.font.sans};
		font-weight: 500;
		color: ${Bn.colors.mutedFg};
	}
`,Kc=Qr.div`
	position: relative;
	display: grid;
	place-items: center;
	height: 36px;

	.pill {
		position: relative;
		padding: 0 ${Bn.space.s2};
		background: ${Bn.colors.card};
	}

	@media ( max-width: ${Bn.breakpoints.small} ) {
		height: auto;
		justify-items: start;
	}
`,Vc=({from:e,fromLabel:t,to:r,toLabel:n,empty:i,loading:s=!1,tone:a="skip",icon:o,label:c})=>(0,l.jsxs)(Wc,{role:"group","data-tone":a,children:[(0,l.jsxs)(Qc,{children:[(0,l.jsx)("span",{className:"ico",children:(0,l.jsx)(li,{name:"globe",size:16})}),(0,l.jsxs)("span",{className:"txt",children:[(0,l.jsx)("span",{className:"k",children:t}),(0,l.jsx)("span",{className:"n",children:e})]})]}),(0,l.jsxs)(Kc,{children:[(0,l.jsx)("span",{className:"line","aria-hidden":"true"}),(0,l.jsx)("span",{className:"pill","aria-live":"polite",children:(0,l.jsx)(gl,{tone:a,icon:o,children:c})})]}),(0,l.jsxs)(Qc,{"data-empty":r||s?void 0:"yes","aria-busy":s||void 0,children:[(0,l.jsx)("span",{className:"ico",children:(0,l.jsx)(li,{name:"globe",size:16})}),(0,l.jsxs)("span",{className:"txt",children:[(0,l.jsx)("span",{className:"k",children:n}),s?(0,l.jsx)(cl,{width:"120px",height:"13px"}):(0,l.jsx)("span",{className:"n",children:r||i})]})]})]}),Gc=e=>Ia("/send/connect",{method:"POST",body:e}),Zc=()=>Ia("/receive"),Yc=()=>Ia("/receive/key",{method:"POST"}),Xc=()=>Ia("/receive/key",{method:"DELETE"}),Jc=e=>Ia("/export",{method:"POST",body:e}),ed=e=>{const t=`${Na.restUrl.replace(/\/$/,"")}/export/${e}/download`;return`${t}${t.includes("?")?"&":"?"}_wpnonce=${Na.restNonce}`},td=1048576,rd=262144,nd=e=>new Promise(t=>setTimeout(t,e)),id=e=>Ia("/export/full",{method:"POST",body:e}),sd=(e,t)=>Ia(`/jobs/${e}/step`,{method:"POST",body:{token:t}}),ad=e=>Ia(`/import/${e}/preflight`,{method:"POST"}),od=e=>["job",e],ld=e=>["history",{limit:e}],cd=(e,t,r)=>{const{data:n}=Ul({queryKey:["running-job",t],queryFn:()=>ic(5),enabled:r,refetchInterval:1e3,gcTime:0}),i=r&&n?n.find(t=>"running"===t.status&&e(t)):void 0;return sc(r,i?.id),i},dd=e=>new Promise(t=>setTimeout(t,e)),ud=()=>{const e=d(),[t,r]=(0,s.useState)(null),[n,i]=(0,s.useState)(!1),[a,o]=(0,s.useState)("");sc(n,a);const l=(0,s.useCallback)(async t=>{i(!0),o(t);let n="",s=0,a=0;try{for(;;){let i;try{i=await sd(t,n)}catch(e){if(e.status&&429!==e.status&&!(e.status>=500)||++s>5)throw e;await dd(1e3*2**s);continue}if(s=0,n=i.token,r(i),!i.busy||i.complete){if(i.detail?.stalled){if(++a>=3){const e=new Error(i.detail.message);throw e.stalled=!0,e}await dd(2e3*a)}else a=0;if(i.complete&&"complete"!==i.status)throw new Error("cancelled"===i.status?(0,si.__)("This was stopped.","transtrix"):(i.failures||[]).slice(-1)[0]?.reason);if(i.complete)return e.invalidateQueries({queryKey:ld(20)}),e.setQueryData(od(t),e=>({...e,...i})),i}else await dd(3e3)}}catch(e){if(e.stalled)throw e;throw it.error(e.message||(0,si.__)("This stopped before it finished. Start it again to try once more.","transtrix")),e}finally{i(!1)}},[e]);return{run:l,progress:t,running:n,reset:()=>r(null)}},pd=e=>(e||"").replace(/^https?:\/\//,"").replace(/\/.*$/,""),hd=Qr(ro)`
	width: 100%;
	font-family: ${Bn.font.mono};

	&[aria-invalid] {
		border-color: ${Bn.status.danger.fg};
	}
`,fd=Qr.span`
	font-size: 12.5px;
	font-weight: 500;
	color: ${Bn.status.danger.fg};
`,md=Qr.div`
	display: grid;
	grid-template-columns: repeat( 2, minmax( 0, 1fr ) );
	gap: ${Bn.space.s3};

	input {
		width: 100%;
	}

	@media ( max-width: ${Bn.breakpoints.small} ) {
		grid-template-columns: 1fr;
	}
`,xd=({kind:e,moduleId:t="",what:r,sendLabel:n,logo:i,rows:a,bytes:o=0,build:c,buildProgress:d,arrivesAs:u,onClose:p})=>{const[h,f]=(0,s.useState)("key"),[m,x]=(0,s.useState)(""),[g,y]=(0,s.useState)({username:"",password:""}),[b,v]=(0,s.useState)(""),[_,w]=(0,s.useState)(null),[j,k]=(0,s.useState)(null),$=ud(),C=Bc({mutationFn:Gc,onSuccess:()=>f("confirm"),onError:e=>{"basic_auth"===e.payload?.data?.fix&&f("fix")}}),S=C.data?.remote,E=C.data?.findings||[],T=!!C.data?.blocked,O=pd(Na.homeUrl),P=S?.host||(e=>{try{const t=e.trim().replace(/^ttx-/,""),r=window.atob(t.replace(/-/g,"+").replace(/_/g,"/"));return pd(JSON.parse(r).u)}catch(e){return""}})(m),F="full-site"===e,L=!!S?.auto,R=()=>C.mutate({key:m.trim(),kind:e,bytes:o,module:t,...g}),A=async()=>{k(null),f("running");try{let t=b;t||(t=await c(),v(t));let r=_;r||(r=await(e={package_id:t,connection_id:C.data.connection_id},Ia("/send",{method:"POST",body:e})),w(r)),await $.run(r.id),f("done")}catch(e){k(e),f("error")}var e},M=!!_&&"running"===h,I=$.progress?.detail?.sent||0,N=$.progress?.detail?.total||_?.total||0,D=d||{steps:[],pct:0},z=$.progress?.detail||{},q=M&&"apply"===z.phase,U=z.remote||{},H=z.held||"",B="apply"===z.phase&&!H,W=(0,si.sprintf)(/* translators: %s: host name of the other site. */
F?(0,si.__)("Replacing %s","transtrix"):(0,si.__)("Importing on %s","transtrix"),P),Q=100/(L?3:2),K=(e,t)=>t?Math.min(1,e/t):0,V={...D,lead:M?"":D.lead,scanning:!M&&D.scanning,current:q&&W||M&&(0,si.sprintf)(/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Sending to %s","transtrix"),P)||D.current,pct:Math.round(q&&2*Q+K(U.done,U.total)*Q||M&&Q+K(I,N)*Q||(D.pct||0)/100*Q),steps:[...(D.steps||[]).map(e=>M?{...e,status:"done"}:e),{key:"_send",label:(0,si.sprintf)(/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Sending to %s","transtrix"),P),tag:M&&N?`${Mo(I)} / ${Mo(N)}`:"",status:(q?"done":M&&"run")||"wait"},...L?[{key:"_apply",label:W,tag:q&&U.total?`${U.done}/${U.total}`:"",status:q?"run":"wait"}]:[]]},G=!!j?.stalled,Z={key:{confirmTitle:(0,si.sprintf)(/* translators: %s: what is being sent, e.g. "the entire site". */ /* translators: %s: what is being sent, e.g. "the entire site". */
(0,si.__)("Send %s to another site","transtrix"),r),confirmLead:(0,si.__)("Paste a connection key from the site you are sending to. The two sites connect directly.","transtrix"),confirmLabel:C.isPending?(0,si.__)("Connecting…","transtrix"):(0,si.__)("Connect","transtrix")},fix:{confirmTitle:(0,si.__)("One thing to fix first","transtrix"),confirmLead:C.error?.message,confirmLabel:C.isPending?(0,si.__)("Checking…","transtrix"):(0,si.__)("Check again","transtrix")},confirm:{confirmTitle:T?(0,si.__)("This can’t be sent yet","transtrix"):(0,si.sprintf)(/* translators: %s: what is being sent. */ /* translators: %s: what is being sent. */
(0,si.__)("Get ready to send %s","transtrix"),r),confirmLead:T?(0,si.__)("Fix what is listed below, then connect again.","transtrix"):(0,si.sprintf)(L&&F&&/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Everything on %s is replaced with this site: its database, media uploads, themes and plugins. Nothing on this site changes.","transtrix")||L&&/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("It goes straight to %s and is imported there as soon as it arrives. Nothing on this site changes.","transtrix")||/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("It goes straight to %s. Nothing on this site changes.","transtrix"),P),confirmLabel:L&&F?(0,si.sprintf)(/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Replace %s","transtrix"),P):n}}[h]||{},Y={from:O,fromLabel:(0,si.__)("This site","transtrix"),to:"key"===h?"":P,toLabel:(0,si.__)("To","transtrix"),empty:(0,si.__)("No site yet","transtrix")},X={key:(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(Vc,{...Y,loading:C.isPending,tone:C.isPending?"update":"skip",icon:C.isPending?"clock":"minus-circle",label:C.isPending?(0,si.__)("Connecting…","transtrix"):(0,si.__)("Not connected","transtrix")}),(0,l.jsxs)(oo,{label:(0,si.__)("Connection key","transtrix"),htmlFor:"transtrix-send-key",hint:(0,si.__)("Get a key on the other site: open Transtrix, then Import, then Receive from another site.","transtrix"),children:[(0,l.jsx)(hd,{id:"transtrix-send-key","data-primary":!0,type:"text",autoComplete:"off",spellCheck:"false",placeholder:(0,si.__)("Paste the key from the other site","transtrix"),value:m,disabled:C.isPending,"aria-invalid":C.isError||void 0,"aria-describedby":"transtrix-send-key-error",onChange:e=>x(e.target.value),onKeyDown:e=>"Enter"===e.key&&m.trim()&&R()}),C.isError&&(0,l.jsx)(fd,{id:"transtrix-send-key-error",role:"alert",children:C.error.message})]})]}),fix:(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(Vc,{...Y,tone:"danger",icon:"warning",label:(0,si.__)("Blocked","transtrix")}),(0,l.jsxs)(md,{children:[(0,l.jsx)(oo,{label:(0,si.__)("Username","transtrix"),htmlFor:"transtrix-send-user",children:(0,l.jsx)(ro,{id:"transtrix-send-user","data-primary":!0,type:"text",autoComplete:"off",value:g.username,onChange:e=>y({...g,username:e.target.value})})}),(0,l.jsx)(oo,{label:(0,si.__)("Password","transtrix"),htmlFor:"transtrix-send-pass",children:(0,l.jsx)(ro,{id:"transtrix-send-pass",type:"password",autoComplete:"off",value:g.password,onChange:e=>y({...g,password:e.target.value})})})]})]}),confirm:(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(Vc,{...Y,tone:T?"danger":"new",icon:T?"warning":"link",label:T?(0,si.__)("Blocked","transtrix"):(0,si.__)("Connected","transtrix")}),E.map(e=>(0,l.jsx)(bo,{tone:"blocker"===e.level?"danger":"warn",children:(0,l.jsx)("p",{children:e.message})},e.code))]})}[h],J={key:R,fix:R,confirm:T?()=>{C.reset(),y({username:"",password:""}),f("key")}:A}[h];return(0,l.jsx)(Uc,{state:["key","fix","confirm"].includes(h)?"confirm":h,direction:"export",logo:i,sceneLabel:O,target:P,text:{...Z,confirmLabel:"confirm"===h&&T?(0,si.__)("Use a different site","transtrix"):Z.confirmLabel,runTitle:(0,si.sprintf)(/* translators: %s: what is being sent. */ /* translators: %s: what is being sent. */
(0,si.__)("Sending %s","transtrix"),r),runLead:(0,si.sprintf)(L?/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("It is packed here, sent straight to %s, and imported there. Keep this tab open.","transtrix"):/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("It is packed here, then sent straight to %s. Keep this tab open.","transtrix"),P),doneTitle:(0,si.sprintf)(H&&/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Delivered to %s, not imported","transtrix")||B&&F&&/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("%s now matches this site","transtrix")||B&&/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Imported on %s","transtrix")||/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Delivered to %s","transtrix"),P),doneLead:H&&(0,si.sprintf)(/* translators: 1: why it was not imported, 2: host name of the other site. */ /* translators: 1: why it was not imported, 2: host name of the other site. */
(0,si.__)("%1$s It is stored on %2$s: fix that there, then import it from Transtrix, Import.","transtrix"),H,P)||B&&F&&(0,si.sprintf)(/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Log in to %s with a username and password from this site. What was there before was moved aside, not deleted.","transtrix"),P)||B&&(0,si.sprintf)(/* translators: %s: host name of the other site. */
U.warnings?.length?/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Sent and imported, with what was left out listed below. The report, and Undo, are in History on %s.","transtrix"):/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Everything was sent and imported. The report, and Undo, are in History on %s.","transtrix"),P)||(0,si.sprintf)(u,P),failTitle:G?(0,si.__)("Sending stopped","transtrix"):(0,si.__)("Could not send","transtrix"),failLead:G&&"apply"===z.phase&&(0,si.sprintf)(/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("The import on %s is paused where it was. Resume to carry on.","transtrix"),P)||G&&(0,si.sprintf)(/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Nothing on %s has changed. What was already sent is kept there for a day, so you can carry on from the same place.","transtrix"),P)||"apply"===z.phase&&F&&(0,si.sprintf)(/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Replacing %s stopped before anything was swapped in, so that site was not changed. Open Transtrix, History there for the reason.","transtrix"),P)||"apply"===z.phase&&(0,si.sprintf)(/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("The import on %s stopped part way. Open Transtrix, History there to see what was added and to undo it.","transtrix"),P)||(0,si.__)("Nothing on either site has changed.","transtrix")},rows:"confirm"!==h||T?[]:a,before:X,tone:"confirm"===h&&!T&&L&&F?"danger":"primary",confirmNote:"confirm"!==h||T?void 0:(0,si.sprintf)(L&&F&&/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Afterwards, log in to %s with a username and password from this site. Once replacing starts there, it can’t be stopped.","transtrix")||L&&/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Items already on %s are handled by that site’s own rule (kept, unless it was changed there). The import can be undone there from History.","transtrix")||/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Nothing changes on %s until someone there reviews what arrived.","transtrix"),P),confirmDisabled:C.isPending||"key"===h&&!m.trim()||"fix"===h&&!g.username,locked:C.isPending,progress:V,result:(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(lc,{name:P,meta:N?Mo(N):""}),B&&!!U.warnings?.length&&(0,l.jsx)(dc,{children:U.warnings.map(e=>/[.!?]$/.test(e)?e:`${e}.`).join(" ")})]}),actions:(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(ti,{onClick:p,children:(0,si.__)("Close","transtrix")}),S?.url&&(0,l.jsx)(ti,{as:"a","data-primary":!0,variant:"primary",href:`${S.url.replace(/\/$/,"")}${(B&&F?"/wp-login.php":B&&"/wp-admin/admin.php?page=transtrix#/history")||"/wp-admin/admin.php?page=transtrix#/import"}`,target:"_blank",rel:"noreferrer",children:(0,si.sprintf)(B&&F&&/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Log in to %s","transtrix")||B&&/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Open History on %s","transtrix")||/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Open Import on %s","transtrix"),P)})]}),footer:(0,si.__)("This send is in History. The same key works for the next send until it expires or is cancelled on the other site.","transtrix"),error:j,retryLabel:G&&"apply"===z.phase&&(0,si.__)("Resume","transtrix")||(G&&I?(0,si.sprintf)(/* translators: %s: amount already sent, e.g. 154 MB. */ /* translators: %s: amount already sent, e.g. 154 MB. */
(0,si.__)("Resume from %s","transtrix"),Mo(I)):void 0),failExtra:G&&"apply"!==z.phase&&b&&(0,l.jsxs)(ti,{as:"a",href:ed(b),children:[(0,l.jsx)(li,{name:"download"}),(0,si.__)("Download package","transtrix")]}),onConfirm:J,onRetry:G?A:void 0,onClose:p})},gd=()=>{const e=d();return Bc({mutationFn:Jc,onSuccess:t=>{e.invalidateQueries({queryKey:ld(20)}),e.setQueryData(od(t.id),t)},onError:e=>it.error(e.message)})},yd=()=>Ia("/settings"),bd=e=>Ia("/settings",{method:"POST",body:e}),vd={all:["settings"]},_d=()=>Ul({queryKey:vd.all,queryFn:yd}),wd=(e,t,r)=>{const n=e?.phase||"",i=e?.plan||{},s=e?.progress||{},a="complete"===e?.status,o=Object.keys(i).length?Object.keys(i).map(e=>({key:e,label:r(e),count:i[e]})):t,l="write"===n,c=a||"settings"===n||l,d=o.find(e=>(s[e.key]||0)<e.count),u=e?.total||o.reduce((e,t)=>e+t.count,0),p=[...o.map(e=>{const t=a?e.count:s[e.key]||0;return{key:e.key,label:e.label,tag:`${t}/${e.count}`,status:(c||t>=e.count?"done":n&&d?.key===e.key&&"run")||"wait"}}),{key:"_media",label:(0,si.__)("Images and files","transtrix"),tag:String(e?.media||0),status:(c?"done":n&&"run")||"wait"},{key:"_zip",label:(0,si.__)("Packing into the .zip","transtrix"),tag:"",status:(a?"done":l&&"run")||"wait"}];return{steps:p,pct:u?Math.min(l?99:95,Math.round((e?.done||0)/u*95)):0,current:p.find(e=>"run"===e.status)}},jd=(e,t)=>{const r=t?.phase||"",n=t?.detail||{},i=n.files||{},s=n.totals||{},a="complete"===r||!!t?.complete,o=e.filter(e=>"database"!==e.id),l=o.reduce((e,t,r)=>i[t.id]?r:e,"files"===r?0:-1),c=e.map(e=>{if("database"===e.id){const t=n.tables||{};return{key:e.id,label:e.label,tag:t.total?`${t.done}/${t.total}`:"",status:(a||"files"===r?"done":"database"===r&&"run")||"wait"}}const t=o.indexOf(e);return{key:e.id,label:e.label,tag:s[e.id]?(0,si.sprintf)(
// translators: 1: files packed, 2: files in this part.
// translators: 1: files packed, 2: files in this part.
(0,si.__)("%1$d/%2$d files","transtrix"),a?s[e.id]:i[e.id]||0,s[e.id]):(0,si.sprintf)(
// translators: %d: number of files in the package.
// translators: %d: number of files in the package.
(0,si.__)("%d files","transtrix"),i[e.id]||0),status:(a||l>=0&&t<l?"done":t===l&&"run")||"wait"}});c.push({key:"_zip",label:(0,si.__)("Packing into the .zip","transtrix"),tag:"",status:a?"done":"wait"});const d=!t;c.unshift({key:"_scan",label:(0,si.__)("Finding files","transtrix"),tag:"",status:d?"run":"done"});const u=t?.total||0;return{scanning:d,steps:c,pct:u?Math.min(99,Math.round((t?.done||0)/u*100)):0,current:c.find(e=>"run"===e.status)}},kd=[["create",(0,si.__)("Adding content and images","transtrix")],["remap",(0,si.__)("Reconnecting links between them","transtrix")],["link",(0,si.__)("Rebuilding menus and categories","transtrix")],["restore-point",(0,si.__)("Saving a way to undo this import","transtrix")]],$d=(e,t)=>{const r=t?kd.length:Math.max(0,kd.findIndex(([t])=>t===e)),n=kd.map(([e,t],n)=>({key:e,label:t,tag:"",status:(n<r?"done":n===r&&"run")||"wait"}));return{steps:n,pct:Math.round(r/kd.length*100),current:n.find(e=>"run"===e.status)}},Cd=(e,t)=>{const r=e?.phase||"",n="complete"===r||!!e?.complete,i=[...t?[["database",(0,si.__)("Loading the database","transtrix")]]:[],["files",(0,si.__)("Unpacking files","transtrix")],["swap",(0,si.__)("Putting your site in place","transtrix")]],s=n?i.length:Math.max(0,i.findIndex(([e])=>e===r)),a=e?.detail||{},o={database:[a.db_done,a.db_total],files:[a.files_done,a.files_total]},l=([e,t]=[])=>t?Math.min(1,(e||0)/t):0,c=i.map(([e,t],r)=>({key:e,label:t,tag:r===s&&o[e]?.[1]?`${o[e][0]||0}/${o[e][1]}`:"",status:(r<s?"done":r===s&&"run")||"wait"})),d=t?50:0;let u=0;return n?u=100:"swap"===r?u=95:"files"===r?u=d+l(o.files)*(95-d):"database"===r&&(u=l(o.database)*d),{steps:c,pct:Math.min(n?100:99,Math.round(u)),current:c.find(e=>"run"===e.status),lead:"swap"===r?(0,si.__)("Writing the site into place. This part cannot be stopped.","transtrix"):""}},Sd=Qr.span`
	display: flex;
	flex-wrap: wrap;
	gap: ${Bn.space.s1};
	font-family: ${Bn.font.sans};
`,Ed=()=>{const{module:e}=function(){let{matches:e}=a.useContext(X),t=e[e.length-1];return t?t.params:{}}(),{data:t=[],isLoading:r}=ec(),n=gd(),[i,o]=(0,s.useState)(null),[c,d]=(0,s.useState)({}),[u,p]=(0,s.useState)(!1),[h,f]=(0,s.useState)(!1),{data:m}=_d(),x=cd(t=>"export"===t.type&&e===t.module_id,`export-${e}`,n.isPending);if(r)return(0,l.jsx)(rl,{tiles:3,lines:5,panels:2});const g=t.find(t=>t.id===e);if(!g)return(0,l.jsx)(La,{icon:"warning",title:(0,si.__)("Module not found","transtrix"),description:(0,si.__)("This module isn’t available here. Its plugin may need to be activated.","transtrix"),action:(0,l.jsx)(ti,{as:Ee,to:"/",children:(0,si.__)("Back to export","transtrix")})});const y=g.counts||{},b=g.post_types||Object.keys(y),v=g.dependent_post_types||[],_=g.taxonomies||[],w=g.type_labels||{},j=e=>zo(w,e),k=i??b,$=k.filter(e=>(c[e]||[]).length),C=k.filter(e=>!(c[e]||[]).length),S=$.flatMap(e=>c[e]),E=C.reduce((e,t)=>e+Number(y[t]||0),0)+S.length,T=n.data,O=(n.isIdle?"confirm":n.isPending&&"running")||n.isError&&"error"||"done",P=k.map(e=>({key:e,label:j(e),count:(c[e]||[]).length||Number(y[e]||0)})),F=()=>n.mutate({module_id:g.id,post_types:C,post_ids:S}),L="file"!==m?.send_default,R=P.reduce((e,t)=>e+t.count,0);return(0,l.jsxs)(l.Fragment,{children:[h&&(0,l.jsx)(xd,{kind:"module",moduleId:g.id,what:g.label,sendLabel:(0,si.sprintf)(/* translators: %d: number of items. */ /* translators: %d: number of items. */
(0,si.__)("Send %d items","transtrix"),R),logo:g.id,rows:P.map(e=>({key:e.key,label:e.label,tag:e.count})),build:async()=>(await n.mutateAsync({module_id:g.id,post_types:C,post_ids:S})).package_id,buildProgress:wd(n.isSuccess?T:x,P,j),arrivesAs:(0,si.__)(
// translators: %s: host name of the other site.
"It is on %s and nothing is written there yet. Log in there, open Transtrix, then Import, and review what will change.","transtrix"),onClose:()=>f(!1)}),u&&(0,l.jsx)(Uc,{state:O,direction:"export",logo:g.id,sceneLabel:g.label,text:{confirmTitle:(0,si.sprintf)(/* translators: %s: module name. */ /* translators: %s: module name. */
(0,si.__)("Get ready to export %s","transtrix"),g.label),confirmLead:(()=>{const e=P.reduce((e,t)=>e+t.count,0);return(0,si.sprintf)(/* translators: %d: number of items. */ /* translators: %d: number of items. */
(0,si._n)("The %d item you picked goes into one package, with the images and linked items it uses. Nothing on this site changes.","The %d items you picked go into one package, with the images and linked items they use. Nothing on this site changes.",e,"transtrix"),e)})(),confirmLabel:(0,si.__)("Build package","transtrix"),runTitle:(0,si.sprintf)(/* translators: %s: module name. */ /* translators: %s: module name. */
(0,si.__)("Packing %s","transtrix"),g.label),runLead:(0,si.__)("Each item is copied into the package. Keep this tab open.","transtrix"),doneTitle:(0,si.__)("Package ready","transtrix"),doneLead:(0,si.sprintf)(/* translators: 1: item count, 2: image count, 3: source name. */ /* translators: 1: item count, 2: image count, 3: source name. */
(0,si.__)("%1$d items and %2$d images from %3$s are in the file, ready to import on another site.","transtrix"),T?.total??T?.counts?.created??0,T?.media??0,g.label),failTitle:(0,si.__)("Build stopped","transtrix"),failLead:(0,si.__)("The package was not written. Nothing on this site changed.","transtrix")},rows:P.map(e=>({key:e.key,label:e.label,tag:e.count})),progress:wd(n.isSuccess?T:x,P,j),result:T&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(lc,{name:T.package_name,meta:T.size?Mo(T.size):""}),(!!T.counts?.failed||!!T.counts?.skipped)&&(0,l.jsx)(dc,{children:T.counts.failed?(0,si.sprintf)(/* translators: %d: items that could not be read. */ /* translators: %d: items that could not be read. */
(0,si.__)("%d items could not be read and were left out. Close this to see which ones. The package is still usable.","transtrix"),T.counts.failed):(0,si.sprintf)(/* translators: %d: items left out. */ /* translators: %d: items left out. */
(0,si.__)("%d related items were left out because none of the content you selected links to them.","transtrix"),T.counts.skipped)})]}),actions:(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(ti,{onClick:()=>p(!1),children:(0,si.__)("Close","transtrix")}),T?.package_id&&(0,l.jsxs)(ti,{as:"a","data-primary":!0,variant:"primary",href:ed(T.package_id),onClick:()=>setTimeout(()=>p(!1),400),children:[(0,l.jsx)(li,{name:"download"}),(0,si.__)("Download package","transtrix")]})]}),error:n.error,onClose:()=>p(!1),onConfirm:F,onRetry:F}),(0,l.jsxs)(To,{children:[(0,l.jsxs)("div",{children:[(0,l.jsx)(Lo,{title:(0,si.sprintf)(/* translators: %s: module name. */ /* translators: %s: module name. */
(0,si.__)("Export from %s","transtrix"),g.label),sub:(0,si.__)("Every content type is included until you uncheck it. Open one to pick single items.","transtrix"),children:(0,l.jsx)(vo,{children:b.map(e=>(0,l.jsx)(Yl,{moduleId:g.id,type:e,label:j(e),count:Number(y[e]||0),included:k.includes(e),picks:c[e]||[],pickable:!(g.payload_types||[]).includes(e),onToggle:()=>(e=>o(t=>{const r=t??b;return r.includes(e)?r.filter(t=>t!==e):[...r,e]}))(e),onPicks:t=>((e,t)=>d(r=>({...r,[e]:t})))(e,t)},e))})}),!!T&&!u&&!h&&(0,l.jsxs)(Lo,{style:{marginTop:32},children:[(0,l.jsx)(bo,{tone:T.counts?.failed?"warn":"ok",children:(0,l.jsx)("p",{children:(0,l.jsx)("strong",{children:(0,si.sprintf)(/* translators: 1: package name, 2: item count. */ /* translators: 1: package name, 2: item count. */
(0,si.__)("%1$s is ready — %2$d items.","transtrix"),T.package_name||(0,si.__)("The package","transtrix"),T.counts?.created??0)})})}),!!T.failures?.length&&(0,l.jsxs)(bo,{tone:"danger",style:{marginTop:16},children:[(0,l.jsx)("p",{children:(0,l.jsx)("strong",{children:(0,si.__)("Failed","transtrix")})}),(0,l.jsx)("ul",{children:T.failures.map((e,t)=>(0,l.jsxs)("li",{children:[(0,l.jsx)("strong",{children:e.item}),": ",e.reason]},`${e.item}-${t}`))})]}),!!T.package_id&&(0,l.jsxs)(ei,{style:{marginTop:16},children:[(0,l.jsxs)(ti,{as:"a",variant:"primary",href:ed(T.package_id),children:[(0,l.jsx)(li,{name:"download"}),(0,si.__)("Download package","transtrix")]}),(0,l.jsxs)(ti,{as:Ee,to:"/history",children:[(0,l.jsx)(li,{name:"clock"}),(0,si.__)("View in History","transtrix")]})]})]})]}),(0,l.jsxs)(Po,{"data-offset":!0,style:{position:"sticky",top:48,alignSelf:"start"},children:[(0,l.jsxs)(ri,{children:[(0,l.jsx)("h3",{children:(0,si.__)("This export","transtrix")}),(0,l.jsx)(Ta,{items:[[(0,si.__)("Module","transtrix"),g.label],[(0,si.__)("Selected content","transtrix"),k.length?(0,l.jsx)(Sd,{children:k.map(e=>(0,l.jsx)(ii,{children:j(e)},e))}):(0,si.__)("Nothing selected","transtrix")],[(0,si.__)("Items","transtrix"),String(E)],...T?.size?[[(0,si.__)("Package size","transtrix"),Mo(T.size)]]:[]]}),(0,l.jsxs)(ei,{style:{marginTop:16,flexDirection:L?"column":"column-reverse",alignItems:"stretch",gap:8},children:[(0,l.jsxs)(ti,{variant:L?"primary":"secondary",size:"lg",disabled:n.isPending||!k.length,onClick:()=>{n.reset(),f(!0)},children:[(0,l.jsx)(li,{name:"transfer"}),(0,si.__)("Send to another site","transtrix")]}),(0,l.jsxs)(ti,{variant:L?"secondary":"primary",size:"lg",disabled:n.isPending||!k.length,onClick:()=>{n.reset(),p(!0)},children:[(0,l.jsx)(li,{name:"archive"}),n.isPending?(0,si.__)("Building package…","transtrix"):(0,si.__)("Build package","transtrix")]})]})]}),(0,l.jsxs)(ri,{children:[(0,l.jsx)("h3",{children:(0,si.__)("What travels automatically","transtrix")}),(0,l.jsxs)("ul",{"data-ticks":!0,children:[!!v.length&&(0,l.jsx)("li",{children:(0,si.sprintf)(/* translators: %s: dependent content types, e.g. "Trip packages". */ /* translators: %s: dependent content types, e.g. "Trip packages". */
(0,si.__)("%s that belong to the content you selected","transtrix"),v.map(j).join(", "))}),!!_.length&&(0,l.jsx)("li",{children:(0,si.sprintf)(/* translators: %s: taxonomy names, e.g. "Destination, Activities, Trip types". */ /* translators: %s: taxonomy names, e.g. "Destination, Activities, Trip types". */
(0,si.__)("%s used by the content you selected","transtrix"),_.map(j).join(", "))}),(0,l.jsx)("li",{children:(0,si.__)("Featured images and gallery attachments","transtrix")}),(0,l.jsx)("li",{children:(0,si.__)("Links between the items you selected, so they still point at each other on the new site","transtrix")})]})]})]})]})]})},Td=Qr.label`
	display: flex;
	align-items: flex-start;
	gap: ${Bn.space.s3};
	padding: ${Bn.space.s4} 0;
	cursor: pointer;

	& + & {
		border-top: 1px solid ${Bn.colors.border};
	}

	> input {
		margin: 3px 0 0;
		width: 16px;
		height: 16px;
		flex: none;
		accent-color: ${Bn.colors.accent};
	}

	.body {
		flex: 1 1 auto;
		min-width: 0;
	}

	h3 {
		margin: 0;
		font-size: 14px;
		font-weight: 600;
		color: ${Bn.colors.primary};
	}

	p {
		margin: ${Bn.space.s1} 0 0;
		font-size: 13px;
		color: ${Bn.colors.mutedFg};
	}

	.size {
		font-size: 12px;
		color: ${Bn.colors.mutedFg};
		white-space: nowrap;
		font-family: ${Bn.font.mono};
	}
`,Od=({title:e,description:t,size:r,...n})=>(0,l.jsxs)(Td,{children:[(0,l.jsx)("input",{type:"checkbox",...n}),(0,l.jsxs)("span",{className:"body",children:[(0,l.jsx)("h3",{children:e}),(0,l.jsx)("p",{children:t})]}),!!r&&(0,l.jsx)("span",{className:"size",children:r})]}),Pd=Qr.div`
	display: flex;
	flex-direction: column;
	gap: ${Bn.space.s3};
	text-align: left;

	/* Doubled to outrank each child's own margin; the gap spaces them. */
	&& > * {
		margin: 0;
	}
`,Fd=({pkg:e,onBack:t,settled:r})=>{const n=Bc({mutationFn:ad,onError:e=>it.error(e.message)}),i=(()=>{const e=d();return Bc({mutationFn:({packageId:e,layers:t})=>((e,t)=>Ia(`/import/${e}/restore`,{method:"POST",body:t}))(e,{layers:t}),onSuccess:t=>{it.success((0,si.__)("Restore started. Keep this tab open until it finishes.","transtrix")),e.setQueryData(od(t.id),t),e.invalidateQueries({queryKey:ld(20)})},onError:e=>it.error(e.message)})})(),{run:a,progress:o}=ud(),[c,u]=(0,s.useState)([]),[p,h]=(0,s.useState)("confirm"),[f,m]=(0,s.useState)(null),[x,g]=(0,s.useState)(null);(0,s.useEffect)(()=>{n.mutate(e.package_id,{onSuccess:e=>u(e.layers||[])})},[e.package_id]);const y=n.data,b=(y?.findings||[]).filter(e=>"prefix"!==e.code).sort((e,t)=>("blocker"===t.level)-("blocker"===e.level)),v=b.find(e=>"blocker"===e.level);let _=(0,si.__)("Once replacing starts, it can’t be stopped. Stopping halfway would leave your site broken.","transtrix");v?_=v.message:y&&!c.length&&(_=(0,si.__)("Choose at least one part to restore.","transtrix"));const w=async()=>{h("running"),g(null);try{const t=await i.mutateAsync({packageId:e.package_id,layers:c});m(await a(t.id)),h("done")}catch(e){g(e),h("error")}},j=(0,l.jsxs)(Pd,{children:[(0,l.jsx)(bo,{tone:"info",icon:"archive",children:(0,l.jsxs)("p",{children:[(0,l.jsx)("strong",{children:e.filename})," —"," ",Mo(e.size)]})}),n.isPending&&(0,l.jsx)(rl,{lines:4}),n.isError&&(0,l.jsx)(bo,{tone:"danger",children:(0,l.jsx)("p",{children:n.error?.message})}),y&&(0,l.jsxs)(l.Fragment,{children:[b.map(e=>(0,l.jsx)(bo,{tone:"blocker"===e.level?"danger":"warn",children:(0,l.jsx)("p",{children:e.message})},e.code)),(0,l.jsx)(ri,{children:(0,l.jsx)(Ta,{items:[[(0,si.__)("From","transtrix"),y.source?.home_url||"—"],[(0,si.__)("WordPress","transtrix"),y.source?.wp||"—"],[(0,si.__)("PHP","transtrix"),y.source?.php||"—"],[(0,si.__)("Table prefix","transtrix"),y.source?.prefix||"—"]]})}),(0,l.jsx)("h3",{children:(0,si.__)("What to restore","transtrix")}),(0,l.jsx)(ri,{children:(y.layers||[]).map(e=>(0,l.jsx)(Od,{title:Uo(e),description:(0,si.__)("Replaces what is on this site.","transtrix"),checked:c.includes(e),onChange:()=>{return t=e,u(e=>e.includes(t)?e.filter(e=>e!==t):[...e,t]);var t}},e))}),!!y.snapshot?.note&&(0,l.jsx)(bo,{tone:"quiet",children:(0,l.jsx)("p",{children:y.snapshot.note})})]})]});return(0,l.jsx)(Uc,{state:p,settled:r,body:j,cancelLabel:(0,si.__)("Back","transtrix"),confirmDisabled:!y||y.blocked||!c.length,direction:"import",logo:"wordpress",tone:"danger",sceneLabel:(0,si.__)("Your site","transtrix"),text:{confirmTitle:(0,si.__)("Replace this site?","transtrix"),confirmLead:(0,si.__)("The parts below are replaced with the contents of the package. This can’t be undone. To go back, restore a different package.","transtrix"),confirmLabel:(0,si.__)("Replace this site","transtrix"),runTitle:(0,si.__)("Restoring your site","transtrix"),runLead:(0,si.__)("Preparing files. Nothing on your site has been replaced yet. Keep this tab open.","transtrix"),doneTitle:(0,si.__)("Site restored","transtrix"),doneLead:(0,si.sprintf)(
// translators: %d: number of items restored.
// translators: %d: number of items restored.
(0,si.__)("%d items restored. The previous files were moved aside rather than deleted — check the site before removing them.","transtrix"),f?.done||0),failTitle:(0,si.__)("The restore stopped","transtrix"),failLead:(0,si.__)("It did not finish. History shows where it stopped. Start the restore again to try once more.","transtrix")},rows:c.map(e=>({key:e,label:Uo(e),tag:"",warn:!0})),confirmNote:_,progress:Cd(o,c.includes("database")),actions:(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(ti,{onClick:t,children:(0,si.__)("Close","transtrix")}),Na.homeUrl&&(0,l.jsx)(ti,{as:"a","data-primary":!0,variant:"primary",href:Na.homeUrl,target:"_blank",rel:"noreferrer",children:(0,si.__)("View site","transtrix")})]}),error:x,onConfirm:w,onRetry:w,onClose:t})},Ld=Qr.p`
	margin: ${Bn.space.s1} 0 0;
	font-size: 26px;
	font-weight: 700;
	color: ${Bn.colors.primary};
	font-family: ${Bn.font.mono};
`,Rd=Qr.button`
	align-self: flex-start;
	margin-top: ${Bn.space.s2};
	padding: 0;
	border: 0;
	background: none;
	color: ${Bn.colors.mutedFg};
	font: inherit;
	font-size: 12.5px;
	text-decoration: underline;
	cursor: pointer;

	&:disabled {
		cursor: default;
		opacity: 0.6;
	}
`,Ad=Qr(ri)`
	border-color: ${Bn.status.ok.fg};
	background: ${Bn.status.ok.wash};

	h3 {
		display: flex;
		align-items: center;
		gap: 6px;
		color: ${Bn.status.ok.fg};
	}

	p {
		margin: ${Bn.space.s1} 0 0;
		font-family: ${Bn.font.mono};
		font-size: 13px;
	}

	.hint {
		margin-top: ${Bn.space.s3};
		font-family: ${Bn.font.sans};
		font-size: 12.5px;
		color: ${Bn.colors.mutedFg};
	}
`,Md=Qr(ri)`
	display: flex;
	flex-direction: column;
	align-items: stretch;

	> p {
		margin: 0;
	}

	> p + button,
	> p:last-of-type {
		margin-top: ${Bn.space.s3};
	}
`,Id=Qr(ti)`
	width: 100%;
	margin-top: ${Bn.space.s2};
`,Nd=()=>{const e=Bc({mutationFn:(e=!0)=>((e=!1)=>Ia("/export/full/estimate",{query:{fresh:e?"1":void 0}}))(e),onError:e=>it.error(e.message)}),t=(()=>{const e=d();return Bc({mutationFn:id,onSuccess:t=>{e.setQueryData(od(t.id),t),e.invalidateQueries({queryKey:ld(20)})},onError:e=>it.error(e.message)})})(),{run:r,progress:n,running:i}=ud(),[a,o]=(0,s.useState)(qo.map(e=>e.id)),[c,u]=(0,s.useState)(null),[p,h]=(0,s.useState)(null),[f,m]=(0,s.useState)(null),[x,g]=(0,s.useState)(!1),{data:y}=_d(),b="file"!==y?.send_default,v=(0,s.useMemo)(()=>{const t={};return(e.data?.layers||[]).forEach(e=>{t[e.id]=e.bytes}),t},[e.data]),_=void 0!==v.database,w=a.reduce((e,t)=>e+(v[t]||0),0),j=async()=>{u("running"),h(null),m(null);try{const e=await t.mutateAsync({layers:a}),n=await r(e.id);h({...e,...n}),u("done")}catch(e){m(e),u("error")}},k=qo.filter(e=>a.includes(e.id));return(0,l.jsxs)(l.Fragment,{children:[!!c&&(0,l.jsx)(Uc,{state:c,direction:"export",logo:"wordpress",sceneLabel:(0,si.__)("Your site","transtrix"),text:{confirmTitle:(0,si.__)("Get ready to export the whole site","transtrix"),confirmLead:_?(0,si.sprintf)(
// translators: %s: estimated package size.
// translators: %s: estimated package size.
(0,si.__)("About %s goes into one package. Keep it as a backup of this site, or restore it on another one. Nothing on this site changes.","transtrix"),Mo(w)):(0,si.__)("Everything below goes into one package. Keep it as a backup of this site, or restore it on another one. Nothing on this site changes.","transtrix"),confirmLabel:(0,si.__)("Build package","transtrix"),runTitle:(0,si.__)("Packing the whole site","transtrix"),runLead:(0,si.__)("Each file is copied into the package. Keep this tab open.","transtrix"),doneTitle:(0,si.__)("Package ready","transtrix"),doneLead:(0,si.__)("Your whole site is in one file. To roll this site back later, restore it from History. Or restore it on another site.","transtrix"),failTitle:(0,si.__)("Build stopped","transtrix"),failLead:(0,si.__)("The package was not finished. Nothing on this site changed.","transtrix")},rows:k.map(e=>({key:e.id,label:e.label,tag:void 0===v[e.id]?"":Mo(v[e.id])})),progress:{...jd(k,n),lead:n?"":(0,si.__)("Finding every file to include. Large sites can take a minute. Keep this tab open.","transtrix")},result:p&&(0,l.jsx)(lc,{name:p.package_name,meta:[p.counts?.bytes?Mo(p.counts.bytes):null,(0,si.sprintf)(
// translators: %d: number of files in the package.
// translators: %d: number of files in the package.
(0,si.__)("%d files","transtrix"),p.counts?.entries??0)].filter(Boolean).join(" · ")}),actions:(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(ti,{onClick:()=>u(null),children:(0,si.__)("Close","transtrix")}),p?.package_id&&(0,l.jsxs)(ti,{as:"a","data-primary":!0,variant:"primary",href:ed(p.package_id),children:[(0,l.jsx)(li,{name:"download"}),(0,si.__)("Download package","transtrix")]})]}),error:f,onConfirm:j,onRetry:j,onClose:()=>u(null)}),x&&(0,l.jsx)(xd,{kind:"full-site",what:(0,si.__)("the entire site","transtrix"),sendLabel:(0,si.__)("Send entire site","transtrix"),logo:"wordpress",rows:k.map(e=>({key:e.id,label:e.label,tag:void 0===v[e.id]?"":Mo(v[e.id])})),bytes:_?w:0,build:async()=>{const e=await t.mutateAsync({layers:a});return await r(e.id),e.package_id},buildProgress:jd(k,n),arrivesAs:(0,si.__)(
// translators: %s: host name of the other site.
"The entire site is on %s and nothing there has changed yet. Log in there, open Transtrix, then Import, and choose Replace this site.","transtrix"),onClose:()=>g(!1)}),(0,l.jsx)($l,{active:"/whole-site"}),(0,l.jsxs)(To,{children:[(0,l.jsxs)("div",{children:[(0,l.jsx)(Lo,{title:(0,si.__)("What goes in the package","transtrix"),sub:(0,si.__)("Uncheck anything you want to leave out.","transtrix"),children:(0,l.jsx)(ri,{children:qo.map(e=>(0,l.jsx)(Od,{title:e.label,description:e.description,size:void 0===v[e.id]?"":Mo(v[e.id]),checked:a.includes(e.id),onChange:()=>{return t=e.id,o(e=>e.includes(t)?e.filter(e=>e!==t):[...e,t]);var t},disabled:i},e.id))})}),(0,l.jsx)(Lo,{title:(0,si.__)("Moving to a different domain?","transtrix"),sub:(0,si.__)("Nothing to set here. When you restore this package on another site, Transtrix updates every link to that site’s address, including links saved inside theme and plugin settings.","transtrix")})]}),(0,l.jsxs)(Po,{"data-offset":!0,children:[!!p?.package_id&&"done"!==c&&(0,l.jsxs)(Ad,{children:[(0,l.jsxs)("h3",{children:[(0,l.jsx)(li,{name:"check",size:16}),(0,si.__)("Your package is ready","transtrix")]}),(0,l.jsx)("p",{children:[p.counts?.bytes?Mo(p.counts.bytes):null,(0,si.sprintf)(
// translators: %d: number of files in the package.
// translators: %d: number of files in the package.
(0,si.__)("%d files","transtrix"),p.counts?.entries??0)].filter(Boolean).join(" · ")}),(0,l.jsxs)(Id,{as:"a",variant:"primary",size:"lg",href:ed(p.package_id),children:[(0,l.jsx)(li,{name:"download",size:16}),(0,si.__)("Download package","transtrix")]}),(0,l.jsx)("p",{className:"hint",children:(0,si.__)("It also stays in History, so you can download it later.","transtrix")})]}),(0,l.jsxs)(Md,{children:[(0,l.jsx)("h3",{children:_?(0,si.__)("Estimated size","transtrix"):(0,si.__)("Send it","transtrix")}),!!_&&(0,l.jsx)(Ld,{children:Mo(w)}),(0,l.jsx)("p",{children:(0,si.__)("Straight to another site, or as one .zip you download. The exact size is reported when it is built.","transtrix")}),(0,l.jsxs)(Id,{variant:b?"primary":"secondary",size:"lg",style:{order:b?0:1},disabled:!a.length||i||t.isPending,onClick:()=>g(!0),children:[(0,l.jsx)(li,{name:"transfer",size:16}),(0,si.__)("Send to another site","transtrix")]}),(0,l.jsxs)(Id,{variant:b?"secondary":"primary",size:"lg",disabled:!a.length||i||t.isPending,onClick:()=>u("confirm"),children:[(0,l.jsx)(li,{name:"download",size:16}),(0,si.__)("Build package","transtrix")]}),(0,l.jsx)("p",{style:{order:2},children:(0,si.__)("Nothing on this site is modified.","transtrix")}),(0,l.jsx)(Rd,{type:"button",style:{order:2},onClick:()=>e.mutate(!0),disabled:e.isPending||i,children:e.isPending?(0,si.__)("Measuring…","transtrix"):(0,si.__)("Estimate size first","transtrix")})]}),(0,l.jsxs)(ri,{children:[(0,l.jsx)("h3",{children:(0,si.__)("What this mode is for","transtrix")}),(0,l.jsxs)("ul",{"data-ticks":!0,children:[(0,l.jsx)("li",{children:(0,si.__)("Moving or backing up an entire site in one file.","transtrix")}),(0,l.jsx)("li",{children:(0,si.__)("There is no preview and no undo. Restoring replaces what is on the other site.","transtrix")}),(0,l.jsx)("li",{children:(0,si.__)("To move only some content, use Selected content, which previews every change first.","transtrix")})]})]})]})]})]})},Dd=Qr(bo)`
	margin-bottom: ${Bn.space.s4};
`,zd=Qr(bo)`
	margin-top: ${Bn.space.s4};

	ul {
		margin: ${Bn.space.s3} 0;
		padding-left: 18px;
		font-family: ${Bn.font.mono};
		font-size: 12.5px;
		color: ${Bn.colors.mutedFg};
	}
`,qd=({preview:e,skipped:t=[]})=>{const r=e.counts||{},n=Object.entries(e.unresolved||{}),i=e.blockers||[],a=e.skippable||[],o=e=>e.map(Io).join(", "),c=e.refused||[],[d,u]=(0,s.useState)(!1),[p,h]=(0,s.useState)(!1),f=d?n:n.slice(0,3),m=p?c:c.slice(0,3),x=[...new Set(c.map(e=>(String(e).split(".").pop()||"").toUpperCase()))].filter(Boolean).join(", ");return i.length?(0,l.jsxs)(bo,{tone:"danger",icon:"lock",children:[(0,l.jsx)("p",{children:(0,l.jsx)("strong",{children:(0,si.__)("This package can’t be imported here yet.","transtrix")})}),i.map(e=>(0,l.jsx)("p",{children:e},e)),!!a.length&&(0,l.jsx)("p",{children:(0,si.sprintf)(/* translators: %s: comma-separated content type names. */ /* translators: %s: comma-separated content type names. */
(0,si.__)("Or import everything else and leave out: %s.","transtrix"),o(a))})]}):(0,l.jsxs)(l.Fragment,{children:[!!t.length&&(0,l.jsxs)(Dd,{tone:"info",icon:"archive",children:[(0,l.jsx)("p",{children:(0,l.jsx)("strong",{children:(0,si.sprintf)(/* translators: %s: comma-separated content type names. */ /* translators: %s: comma-separated content type names. */
(0,si.__)("Left out: %s.","transtrix"),o(t))})}),(0,l.jsx)("p",{children:(0,si.__)("This site has no place to store them, so they are not imported. Everything else is.","transtrix")})]}),(0,l.jsxs)(ul,{children:[(0,l.jsx)(hl,{tone:"new",label:(0,si.__)("New","transtrix"),value:r.create??0,hint:(0,si.__)("Will be added","transtrix")}),(0,l.jsx)(hl,{tone:"update",label:(0,si.__)("Replaced","transtrix"),value:r.update??0,hint:(0,si.__)("Already here, will be overwritten","transtrix")}),(0,l.jsx)(hl,{tone:"skip",label:(0,si.__)("No change","transtrix"),value:r.skip??0,hint:(0,si.__)("Already here, left as is","transtrix")}),(0,l.jsx)(hl,{tone:n.length?"danger":"ok",label:n.length?(0,si.__)("Broken links","transtrix"):(0,si.__)("Images and files","transtrix"),value:n.length||r.media||0,hint:n.length?(0,si.__)("Links that point nowhere","transtrix"):(0,si.__)("Reused if already uploaded here","transtrix")})]}),!!c.length&&(0,l.jsxs)(zd,{tone:"warn",icon:"warning",children:[(0,l.jsx)("p",{children:(0,l.jsx)("strong",{children:(0,si.sprintf)(/* translators: %d: number of files. */ /* translators: %d: number of files. */
(0,si._n)("%d file will be left out","%d files will be left out",c.length,"transtrix"),c.length)})}),(0,l.jsx)("p",{children:(0,si.sprintf)(/* translators: %s: file types in capitals, for example SVG. */ /* translators: %s: file types in capitals, for example SVG. */
(0,si.__)("This site does not allow %s uploads.","transtrix"),x)}),(0,l.jsx)("ul",{id:"transtrix-refused",children:m.map(e=>(0,l.jsx)("li",{children:e},e))}),c.length>3&&(0,l.jsx)(ti,{size:"sm","aria-expanded":p,"aria-controls":"transtrix-refused",onClick:()=>h(!p),children:p?(0,si.__)("Show fewer","transtrix"):(0,si.sprintf)(/* translators: %d: number of files. */ /* translators: %d: number of files. */
(0,si.__)("Show all %d","transtrix"),c.length)})]}),!!n.length&&(0,l.jsxs)(zd,{tone:"danger",icon:"link",children:[(0,l.jsx)("p",{children:(0,l.jsx)("strong",{children:(0,si.__)("Some links point to content that is missing from both sites.","transtrix")})}),(0,l.jsx)("p",{children:(0,si.__)("Keeping them would point to unrelated content on this site, so they are removed instead. The report names each one.","transtrix")}),(0,l.jsx)("ul",{id:"transtrix-unresolved",children:f.map(([e,t])=>(0,l.jsxs)("li",{children:[(0,l.jsx)("strong",{children:e})," —"," ",(0,si.sprintf)(
// translators: %s: comma-separated list of ids.
// translators: %s: comma-separated list of ids.
(0,si.__)("missing: %s","transtrix"),[].concat(t).join(", "))]},e))}),n.length>3&&(0,l.jsx)(ti,{size:"sm","aria-expanded":d,"aria-controls":"transtrix-unresolved",onClick:()=>u(!d),children:d?(0,si.__)("Show fewer","transtrix"):(0,si.sprintf)(/* translators: %d: number of broken links. */ /* translators: %d: number of broken links. */
(0,si.__)("Show all %d","transtrix"),n.length)})]})]})},Ud=Qr("section",{shouldForwardProp:e=>"tone"!==e})`
	margin-top: ${Bn.space.s4};
	border: 1px solid ${Bn.colors.border};
	border-radius: ${Bn.radius};
	overflow: hidden;

	h3 {
		display: flex;
		align-items: center;
		gap: ${Bn.space.s2};
		margin: 0;
		padding: ${Bn.space.s2} ${Bn.space.s3};
		font-size: 13px;
		color: ${({tone:e})=>Bn.status[e].fg};
		background: ${({tone:e})=>Bn.status[e].wash};
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		flex-direction: column;
		gap: 2px;
		margin: 0;
		padding: ${Bn.space.s2} ${Bn.space.s3};
		font-size: 13px;
		color: ${Bn.colors.fg};
	}

	li + li {
		border-top: 1px solid ${Bn.colors.border};
	}

	code {
		font-family: ${Bn.font.mono};
		font-size: 12px;
		color: ${Bn.colors.mutedFg};
		background: none;
		padding: 0;
	}
`,Hd=Qr.button`
	display: block;
	width: 100%;
	padding: ${Bn.space.s2} ${Bn.space.s3};
	border: 0;
	border-top: 1px solid ${Bn.colors.border};
	background: transparent;
	color: ${Bn.colors.accent};
	font-size: 13px;
	font-weight: 600;
	text-align: left;
	cursor: pointer;

	&:hover {
		background: ${Bn.colors.muted};
	}

	&:focus-visible {
		outline: 2px solid ${Bn.colors.accent};
		outline-offset: -2px;
	}
`,Bd=({title:e,items:t,tone:r="update"})=>{const[n,i]=(0,s.useState)(!1),a=n?t:t.slice(0,5);return(0,l.jsxs)(Ud,{tone:r,children:[(0,l.jsxs)("h3",{children:[(0,l.jsx)(li,{name:"warning",size:16}),e]}),(0,l.jsx)("ul",{children:a.map((e,t)=>(0,l.jsxs)("li",{children:[(0,l.jsx)("span",{children:e.reason}),(0,l.jsx)("code",{children:e.item})]},`${e.item}-${t}`))}),t.length>5&&(0,l.jsx)(Hd,{type:"button","aria-expanded":n,onClick:()=>i(!n),children:n?(0,si.__)("Show fewer","transtrix"):(0,si.sprintf)(
// translators: %d: total number of items in the list.
// translators: %d: total number of items in the list.
(0,si.__)("Show all %d","transtrix"),t.length)})]})},Wd=({counts:e={},failures:t=[],warnings:r=[]})=>(0,l.jsxs)(l.Fragment,{children:[(0,l.jsxs)(ul,{children:[(0,l.jsx)(hl,{tone:"ok",label:(0,si.__)("Created","transtrix"),value:e.created??0}),(0,l.jsx)(hl,{tone:"update",label:(0,si.__)("Updated","transtrix"),value:e.updated??0}),(0,l.jsx)(hl,{tone:"skip",label:(0,si.__)("Skipped","transtrix"),value:e.skipped??0}),(0,l.jsx)(hl,{tone:e.failed?"danger":"ok",label:(0,si.__)("Failed","transtrix"),value:e.failed??t.length,hint:t.length?(0,si.__)("Listed below by name","transtrix"):(0,si.__)("Nothing failed","transtrix")})]}),!!t.length&&(0,l.jsx)(Lo,{title:(0,si.__)("What failed","transtrix"),sub:(0,si.__)("Each row says what failed and why.","transtrix"),style:{marginTop:24,marginBottom:0},children:(0,l.jsx)(Ca,{rows:t,rowKey:(e,t)=>`${e.item}-${t}`,columns:[{key:"item",label:(0,si.__)("Item","transtrix"),render:e=>(0,l.jsx)(wa,{title:e.item,meta:e.type})},{key:"reason",label:(0,si.__)("Why","transtrix"),render:e=>(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(gl,{tone:"danger",children:(0,si.__)("Failed","transtrix")}),(0,l.jsx)("span",{className:"t-meta",children:e.reason})]})},{key:"effect",label:(0,si.__)("Effect on the site","transtrix")}]})}),!!r.length&&(0,l.jsx)(Bd,{title:(0,si.sprintf)(
// translators: %d: number of warnings.
// translators: %d: number of warnings.
(0,si.__)("Warnings (%d)","transtrix"),r.length),items:r})]}),Qd=e=>{const[t,r]=(0,s.useState)(()=>Date.now());(0,s.useEffect)(()=>{const e=setInterval(()=>r(Date.now()),1e3);return()=>clearInterval(e)},[]);const n=Math.max(0,Math.round(e-t/1e3)),i=Math.floor(n/3600),a=Math.floor(n%3600/60),o=String(n%60).padStart(2,"0");return i?`${i}:${String(a).padStart(2,"0")}:${o}`:`${a}:${o}`},Kd=Qr.span`
	display: grid;
	place-items: center;
	width: 32px;
	height: 32px;
	border-radius: ${Bn.radiusPill};
	background: ${Bn.colors.accentWash};
	color: ${Bn.colors.accent};
`,Vd=Qr.div`
	display: flex;
	align-items: stretch;
	overflow: hidden;
	margin: ${Bn.space.s4} 0 ${Bn.space.s3};
	background: ${Bn.colors.bg};
	border: 1px solid ${Bn.colors.borderStrong};
	border-radius: ${Bn.radius};

	code {
		flex: 1;
		min-width: 0;
		align-self: center;
		padding: ${Bn.space.s3} ${Bn.space.s4};
		background: none;
		font-family: ${Bn.font.mono};
		font-size: 13px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		color: ${Bn.colors.fg};
	}

	button {
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 0 ${Bn.space.s4};
		border: 0;
		background: ${Bn.colors.accent};
		color: ${Bn.colors.onPrimary};
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}

	button:hover {
		background: ${Bn.colors.accentDark};
	}

	button:focus-visible {
		outline: 2px solid ${Bn.colors.accentDark};
		outline-offset: -4px;
	}
`,Gd=Qr.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${Bn.space.s2};
	margin: 0 0 ${Bn.space.s4};

	span {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 4px 12px;
		border-radius: ${Bn.radiusPill};
		background: ${Bn.colors.bg};
		border: 1px solid ${Bn.colors.border};
		font-size: 12.5px;
		color: ${Bn.colors.mutedFg};
		font-variant-numeric: tabular-nums;
	}

	.live {
		background: ${Bn.colors.accentWash};
		border-color: transparent;
		color: ${Bn.colors.accent};
	}

	i {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: ${Bn.colors.accent};
	}
`,Zd=Qr.ol`
	margin: 0 0 ${Bn.space.s4};
	padding: 0;
	list-style: none;
	display: flex;
	flex-direction: column;
	gap: ${Bn.space.s3};

	li {
		display: grid;
		grid-template-columns: 24px minmax( 0, 1fr );
		gap: ${Bn.space.s3};
		align-items: start;
		margin: 0;
	}

	.num {
		display: grid;
		place-items: center;
		width: 24px;
		height: 24px;
		border-radius: ${Bn.radiusPill};
		background: ${Bn.colors.accentWash};
		color: ${Bn.colors.accent};
		font-size: 12px;
		font-weight: 700;
		font-family: ${Bn.font.mono};
	}
`,Yd=Qr.p`
	margin: 0;
	font-size: 12.5px;
`,Xd=Qr.button`
	padding: 0;
	border: 0;
	background: none;
	color: ${Bn.status.danger.fg};
	font: inherit;
	font-weight: 600;
	text-decoration: underline;
	text-underline-offset: 2px;
	cursor: pointer;

	&:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
`,Jd=({text:e,expiresAt:t,auto:r,busy:n,onCancel:i,onClose:a})=>{const[o,c]=(0,s.useState)(!1),d=Qd(t);return(0,l.jsxs)(mo,{title:(0,si.__)("Your connection key","transtrix"),icon:(0,l.jsx)(Kd,{"aria-hidden":"true",children:(0,l.jsx)(li,{name:"key",size:18})}),onClose:a,onConfirm:a,confirmLabel:(0,si.__)("Done","transtrix"),closeLabel:(0,si.__)("Close","transtrix"),busy:n,children:[(0,l.jsx)("p",{children:(0,si.__)("Paste it on the site you are bringing content from. That site then sends straight to this one.","transtrix")}),(0,l.jsxs)(Vd,{children:[(0,l.jsx)("code",{title:e,children:e}),(0,l.jsxs)("button",{type:"button",onClick:async()=>{try{await window.navigator.clipboard.writeText(e),c(!0),setTimeout(()=>c(!1),1500)}catch{it.error((0,si.__)("Could not copy. Select the text instead.","transtrix"))}},children:[(0,l.jsx)(li,{name:o?"check":"copy"}),o?(0,si.__)("Copied","transtrix"):(0,si.__)("Copy","transtrix")]}),(0,l.jsx)("span",{className:"screen-reader-text","aria-live":"polite",children:o?(0,si.__)("Copied","transtrix"):""})]}),(0,l.jsxs)(Gd,{children:[(0,l.jsxs)("span",{className:"live",children:[(0,l.jsx)("i",{"aria-hidden":"true"}),t?(0,si.sprintf)(/* translators: %s: time left, m:ss. */ /* translators: %s: time left, m:ss. */
(0,si.__)("expires in %s","transtrix"),d):(0,si.__)("does not expire, cancel it when done","transtrix")]}),(0,l.jsx)("span",{children:(0,si.__)("works for every send","transtrix")})]}),(0,l.jsxs)(Zd,{children:[(0,l.jsxs)("li",{children:[(0,l.jsx)("span",{className:"num",children:"1"}),(0,l.jsx)("span",{children:(0,si.__)("On the other site, open Transtrix, then Export, and pick what to send.","transtrix")})]}),(0,l.jsxs)("li",{children:[(0,l.jsx)("span",{className:"num",children:"2"}),(0,l.jsx)("span",{children:(0,si.__)("Choose “Send to another site” and paste this key.","transtrix")})]}),(0,l.jsxs)("li",{children:[(0,l.jsx)("span",{className:"num",children:"3"}),(0,l.jsx)("span",{children:r?(0,si.__)("That is all. What arrives is imported here by itself; an entire site replaces this one.","transtrix"):(0,si.__)("Come back here. What arrives waits for your review; nothing is written before that.","transtrix")})]})]}),(0,l.jsxs)(Yd,{children:[r?(0,si.__)("Anyone with this key can add content to this site, or replace it entirely, as often as they like until it expires or you cancel it. Share it only with the person moving the content.","transtrix"):(0,si.__)("Anyone with this key can send to this site until it expires or you cancel it. Share it only with the person moving the content.","transtrix")," ",(0,l.jsx)(Xd,{type:"button",onClick:i,disabled:n,children:(0,si.__)("Cancel this key","transtrix")})]})]})},eu={all:["receive"]},tu=()=>{const e=d();return Bc({mutationFn:Xc,onSuccess:()=>e.invalidateQueries({queryKey:eu.all}),onError:e=>it.error(e.message)})},ru="transtrix-dismissed-arrivals",nu=()=>{try{return JSON.parse(window.localStorage.getItem(ru))||[]}catch(e){return[]}},iu=({expiresAt:e})=>Qd(e),su=Qr(ri)`
	display: flex;
	align-items: center;
	gap: ${Bn.space.s4};
	margin-top: ${Bn.space.s4};
	padding: ${Bn.space.s4} ${Bn.space.s5};

	&[data-quiet] {
		background: #fcfdfe;
		border-style: dashed;
		box-shadow: none;
	}

	.tile {
		display: grid;
		place-items: center;
		flex: none;
		width: 40px;
		height: 40px;
		border-radius: ${Bn.radius};
		background: ${Bn.colors.accentWash};
		color: ${Bn.colors.accent};
	}

	&[data-quiet] .tile {
		background: ${Bn.colors.muted};
		color: ${Bn.colors.mutedFg};
	}

	.body {
		flex: 1 1 auto;
		min-width: 0;
	}

	h3 {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: ${Bn.space.s2};
		margin: 0;
		font-size: 14.5px;
		font-weight: 600;
		color: ${Bn.colors.primary};
	}

	p {
		margin: 2px 0 0;
		font-size: 13px;
		color: ${Bn.colors.mutedFg};
	}

	> button,
	> a {
		flex: none;
	}

	@media ( max-width: ${Bn.breakpoints.small} ) {
		flex-wrap: wrap;
	}
`,au=Qr(ri)`
	margin-top: ${Bn.space.s4};
	border-color: ${Bn.status.ok.fg};
	background: ${Bn.status.ok.wash};

	&:hover {
		border-color: ${Bn.status.ok.fg};
	}

	h3 {
		display: flex;
		align-items: center;
		gap: 6px;
		margin: 0;
		font-size: 15px;
		color: ${Bn.status.ok.fg};
	}

	.meta {
		margin: ${Bn.space.s1} 0 0;
		font-size: 13px;
	}

	.hint {
		margin: ${Bn.space.s3} 0 0;
		font-size: 12.5px;
		color: ${Bn.colors.mutedFg};
	}
`,ou=Qr.progress`
	display: block;
	width: 100%;
	height: 8px;
	margin: ${Bn.space.s2} 0 ${Bn.space.s1};
	border: 0;
	border-radius: ${Bn.radiusPill};
	background: ${Bn.colors.muted};
	overflow: hidden;
	appearance: none;

	&::-webkit-progress-bar {
		background: ${Bn.colors.muted};
	}

	&::-webkit-progress-value {
		background: ${Bn.colors.accent};
	}

	&::-moz-progress-bar {
		background: ${Bn.colors.accent};
	}
`,lu=({onOpen:e})=>{const{data:t,isLoading:r,isError:n}=Ul({queryKey:eu.all,queryFn:Zc,refetchInterval:e=>!!e?.state?.data?.key&&3e3}),i=(()=>{const e=d();return Bc({mutationFn:Yc,onSuccess:()=>e.invalidateQueries({queryKey:eu.all}),onError:e=>it.error(e.message)})})(),a=tu(),[o,c]=(0,s.useState)(null),[u,p]=(0,s.useState)(nu),[h,f]=(0,s.useState)(!1),m=d();if(r)return(0,l.jsxs)(su,{"aria-busy":"true","aria-live":"polite",children:[(0,l.jsx)(cl,{width:"40px",height:"40px"}),(0,l.jsxs)("div",{className:"body",children:[(0,l.jsx)(cl,{width:"220px",height:"14px"}),(0,l.jsx)(cl,{width:"70%",height:"12px",style:{marginTop:8}})]}),(0,l.jsx)(cl,{width:"180px",height:"36px"})]});if(n||!t)return null;const{enabled:x,auto:g,key:y,incoming:b,applying:v,arrived:_}=t,w=()=>i.mutate(void 0,{onSuccess:e=>c(e)}),j=()=>a.mutate(void 0,{onSuccess:()=>c(null)}),k=o&&y&&(0,l.jsx)(Jd,{text:o.text,expiresAt:o.expires_at,auto:g,busy:a.isPending,onCancel:j,onClose:()=>c(null)});if(y&&v)return(0,l.jsxs)(su,{"aria-live":"polite",children:[(0,l.jsx)("span",{className:"tile",children:(0,l.jsx)(li,{name:"transfer",size:20})}),(0,l.jsxs)("div",{className:"body",children:[(0,l.jsxs)("h3",{children:[(0,si.sprintf)(/* translators: %s: host name of the sending site. */
"full-site"===v.kind?(0,si.__)("Replacing this site with %s","transtrix"):(0,si.__)("Importing what %s sent","transtrix"),y.claimed_by),(0,l.jsx)(gl,{tone:"new",icon:"arrow-path",children:(0,si.__)("Running","transtrix")})]}),(0,l.jsx)(ou,{value:v.done,max:v.total||1,"aria-label":(0,si.__)("Importing","transtrix")}),(0,l.jsx)("p",{children:(0,si.__)("Started from the other site with your key. Don’t edit this site until it finishes; the result will be in History.","transtrix")})]})]});if(_&&!u.includes(_.package_id)){const t="full-site"===_.kind,r=()=>{(e=>{try{window.localStorage.setItem(ru,JSON.stringify([...nu(),e].slice(-20)))}catch(e){}})(_.package_id),p(nu())},n=async()=>{f(!0);try{await nc(_.job_id),m.invalidateQueries({queryKey:eu.all})}catch(e){it.error(e.message)}finally{f(!1)}};return(0,l.jsxs)(au,{role:"status",children:[(0,l.jsxs)("h3",{children:[(0,l.jsx)(li,{name:"check",size:16}),t?(0,si.sprintf)(/* translators: %s: host name of the sending site. */ /* translators: %s: host name of the sending site. */
(0,si.__)("An entire site arrived from %s","transtrix"),_.from):(0,si.sprintf)(/* translators: %s: host name of the sending site. */ /* translators: %s: host name of the sending site. */
(0,si.__)("Arrived from %s","transtrix"),_.from)]}),(0,l.jsx)("p",{className:"meta",children:[t?null:Uo(_.module_id),Mo(_.size),t?(0,si.__)("This site has not changed.","transtrix"):(0,si.__)("Nothing is written yet.","transtrix")].filter(Boolean).join(" · ")}),!!_.missing&&(0,l.jsx)(bo,{tone:"warn",style:{margin:"12px 0 0"},children:(0,l.jsx)("p",{children:(0,si.sprintf)(/* translators: %s: name of a plugin, e.g. WooCommerce. */ /* translators: %s: name of a plugin, e.g. WooCommerce. */
(0,si.__)("%s is not active on this site, so this can’t be imported here. Activate it and review again, or delete it.","transtrix"),_.missing)})}),(0,l.jsxs)(ei,{style:{marginTop:16},children:[(0,l.jsx)(ti,{variant:t?"danger":"primary",size:"lg",disabled:!!_.missing||h,onClick:()=>e({package_id:_.package_id,filename:_.filename,size:_.size,kind:_.kind}),children:t?(0,si.__)("Replace this site","transtrix"):(0,si.__)("Review what will change","transtrix")}),(0,l.jsx)(ti,{onClick:r,disabled:h,children:(0,si.__)("Not now","transtrix")}),(0,l.jsx)(ti,{variant:"danger",onClick:n,disabled:h,children:h?(0,si.__)("Deleting…","transtrix"):(0,si.__)("Delete it","transtrix")})]}),(0,l.jsxs)("p",{className:"hint",children:[(0,si.__)("It also stays in History, where you can open or delete it later.","transtrix")," ",(0,l.jsx)(Ee,{to:"/history",children:(0,si.__)("View in History","transtrix")})]})]})}if(!x)return(0,l.jsxs)(su,{"data-quiet":!0,children:[(0,l.jsx)("span",{className:"tile",children:(0,l.jsx)(li,{name:"lock",size:20})}),(0,l.jsxs)("div",{className:"body",children:[(0,l.jsx)("h3",{children:(0,si.__)("Receiving from another site is turned off","transtrix")}),(0,l.jsx)("p",{children:(0,si.__)("No key can be created. Uploading a package still works.","transtrix")})]}),(0,l.jsx)(ti,{as:Ee,to:"/settings",children:(0,si.__)("Change in Settings","transtrix")})]});if(y&&b){const e=b.total?Math.floor(b.received/b.total*100):0;return(0,l.jsxs)(su,{"aria-live":"polite",children:[(0,l.jsx)("span",{className:"tile",children:(0,l.jsx)(li,{name:"transfer",size:20})}),(0,l.jsxs)("div",{className:"body",children:[(0,l.jsxs)("h3",{children:[y.claimed_by?(0,si.sprintf)(/* translators: %s: host name of the sending site. */ /* translators: %s: host name of the sending site. */
(0,si.__)("Receiving from %s","transtrix"),y.claimed_by):(0,si.__)("Receiving","transtrix"),(0,l.jsx)(gl,{tone:"new",icon:"arrow-right",children:`${e}%`})]}),(0,l.jsx)(ou,{value:b.received,max:b.total||1,"aria-label":(0,si.__)("Receiving","transtrix")}),(0,l.jsx)("p",{children:(0,si.sprintf)(/* translators: 1: amount received, 2: total size. */ /* translators: 1: amount received, 2: total size. */
(0,si.__)("%1$s of %2$s. Nothing on this site changes while it arrives.","transtrix"),Mo(b.received),Mo(b.total))})]}),(0,l.jsx)(ti,{variant:"danger",disabled:a.isPending,onClick:j,children:(0,si.__)("Stop","transtrix")})]})}return y?(0,l.jsxs)(l.Fragment,{children:[k,(0,l.jsxs)(su,{"aria-live":"polite",children:[(0,l.jsx)("span",{className:"tile",children:(0,l.jsx)(li,{name:"key",size:20})}),(0,l.jsxs)("div",{className:"body",children:[(0,l.jsxs)("h3",{children:[(0,si.__)("Waiting for the other site","transtrix"),(0,l.jsx)(gl,{tone:"update",icon:"clock",children:y.expires_at?(0,l.jsxs)(l.Fragment,{children:[(0,si.__)("Key expires in","transtrix")," ",(0,l.jsx)(iu,{expiresAt:y.expires_at})]}):(0,si.__)("Key does not expire","transtrix")})]}),(0,l.jsx)("p",{children:g?(0,si.__)("What arrives is imported by itself. This page shows it as it happens.","transtrix"):(0,si.__)("This page updates by itself when something arrives. Nothing is written until you review it.","transtrix")})]}),(0,l.jsx)(ti,{disabled:i.isPending,onClick:w,children:i.isPending?(0,si.__)("Creating…","transtrix"):(0,si.__)("New key","transtrix")}),(0,l.jsx)(ti,{variant:"danger",disabled:a.isPending,onClick:j,children:(0,si.__)("Cancel key","transtrix")})]})]}):(0,l.jsxs)(su,{children:[(0,l.jsx)("span",{className:"tile",children:(0,l.jsx)(li,{name:"transfer",size:20})}),(0,l.jsxs)("div",{className:"body",children:[(0,l.jsx)("h3",{children:(0,si.__)("Or receive from another site","transtrix")}),(0,l.jsx)("p",{children:g?(0,si.__)("No file to move. Create a key, paste it on the other site, and it sends and imports straight here.","transtrix"):(0,si.__)("No file to move. Create a key, paste it on the other site, and it sends straight here.","transtrix")})]}),(0,l.jsxs)(ti,{disabled:i.isPending,onClick:w,children:[(0,l.jsx)(li,{name:"key"}),i.isPending?(0,si.__)("Creating…","transtrix"):(0,si.__)("Create connection key","transtrix")]})]})},cu=()=>{const e=d();return Bc({mutationFn:({packageId:e,jobId:t})=>((e,t)=>Ia(`/import/${e}/rollback`,{method:"POST",body:{job_id:t}}))(e,t),onSuccess:()=>{it.success((0,si.__)("Import undone.","transtrix")),e.invalidateQueries({queryKey:ld(20)})},onError:e=>it.error(e.message)})},du=[{value:"skip",title:(0,si.__)("Keep what is already here (recommended)","transtrix"),description:(0,si.__)("Items that already exist stay exactly as they are. Only new items are added.","transtrix")},{value:"update",title:(0,si.__)("Replace with the package version","transtrix"),description:(0,si.__)("Items that already exist are overwritten. Edits made on this site to those items are lost.","transtrix")},{value:"create-new",title:(0,si.__)("Add everything as a copy","transtrix"),description:(0,si.__)("Nothing is overwritten, but items that already exist will appear twice.","transtrix")}],uu=Qr.button`
	padding: 0;
	border: 0;
	background: none;
	color: ${Bn.colors.accent};
	text-decoration: underline;
	font: inherit;
	cursor: pointer;
`,pu=Qr.progress`
	display: block;
	width: 100%;
	height: 4px;
	margin-top: 10px;
	border: 0;
	border-radius: 2px;
	overflow: hidden;
	background: ${Bn.colors.border};
	appearance: none;

	&::-webkit-progress-bar {
		background: ${Bn.colors.border};
	}

	&::-webkit-progress-value {
		background: ${Bn.colors.accent};
		transition: width 0.2s ease;
	}

	&::-moz-progress-bar {
		background: ${Bn.colors.accent};
	}
`,hu=Qr.div`
	display: flex;
	gap: ${Bn.space.s3};
	padding: ${Bn.space.s3} ${Bn.space.s4};
	min-height: 68px;
	border-bottom: 1px solid ${Bn.colors.border};

	&:last-child {
		border-bottom: 0;
	}

	> span:first-of-type {
		border-radius: 50%;
		flex: none;
	}

	> span:last-child {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
`,fu=Qr.ol`
	margin: 0;
	padding: 0;
	list-style: none;
	display: flex;
	flex-direction: column;
	gap: ${Bn.space.s4};

	li {
		display: grid;
		grid-template-columns: 24px minmax( 0, 1fr );
		gap: ${Bn.space.s3};
		align-items: start;
	}

	.num {
		display: grid;
		place-items: center;
		width: 24px;
		height: 24px;
		border-radius: ${Bn.radiusPill};
		background: ${Bn.colors.accentWash};
		color: ${Bn.colors.accent};
		font-size: 12px;
		font-weight: 700;
		font-family: ${Bn.font.mono};
	}

	strong {
		color: ${Bn.colors.primary};
	}
`,mu=()=>{const{data:e}=_d(),t=(()=>{const e=d(),[t,r]=(0,s.useState)(0);return{...Bc({mutationFn:e=>(r(0),(async(e,t=()=>{})=>{const r=Number(Na.maxUpload||2*td),n=Number(Na.maxChunk||8*td);let i=Math.max(td,Math.min(r-td,n));const s=(e=>{const t=`${e.name}|${e.size}|${e.lastModified}`;return[1,2,3,4].map(e=>{let r=2166136261^e;for(let e=0;e<t.length;e++)r=Math.imul(r^t.charCodeAt(e),16777619);return(r>>>0).toString(16).padStart(8,"0")}).join("")})(e);let a=0,o=0;for(;;){const r=new FormData;r.append("chunk",e.slice(a,a+i)),r.append("upload_id",s),r.append("offset",String(a)),r.append("total",String(e.size)),r.append("name",e.name);try{const n=await Ia("/import/upload-chunk",{method:"POST",formData:r,timeout:12e4});if(o=0,void 0===n?.received)return t(e.size),n;a=n.received,t(a)}catch(r){const n=r.payload?.data?.received;if("transtrix_upload_out_of_order"===r.code&&Number.isInteger(n)&&n!==a&&n<e.size){a=n,t(a);continue}if(413===r.status&&i>rd){i=Math.max(rd,Math.floor(i/2));continue}if(r.status&&!(r.status>=500)||++o>5)throw r;r.status||(i=Math.max(rd,Math.floor(i/2))),await nd(1e3*2**o)}}})(e,r)),onSuccess:()=>e.invalidateQueries({queryKey:ld(20)})}),sent:t}})(),r=Bc({mutationFn:({packageId:e,...t})=>((e,t)=>Ia(`/import/${e}/dry-run`,{method:"POST",body:t}))(e,t)}),n=(()=>{const e=d();return Bc({mutationFn:({packageId:e,...t})=>(async(e,t)=>{const r=await Ia(`/import/${e}/run`,{method:"POST",body:t});let n="",i=0;for(;;){let t;try{t=await Ia(`/import/${e}/step`,{method:"POST",body:{job_id:r.id,token:n}})}catch(e){if(e.status&&!(e.status>=500)||++i>5)throw e;await nd(1e3*2**i);continue}if(i=0,n=t.token,t.complete){if("complete"===t.status)return t;throw new Error("cancelled"===t.status?(0,si.__)("The import stopped because its page was closed. Nothing it added was kept.","transtrix"):(t.failures||[]).slice(-1)[0]?.reason||(0,si.__)("The import stopped before it finished.","transtrix"))}}})(e,t),onSuccess:t=>{e.invalidateQueries({queryKey:ld(20)}),e.setQueryData(od(t.id),t)}})})(),i=cu(),[a,o]=(0,s.useState)(null),[c,u]=(0,s.useState)(null),[p,h]=(0,s.useState)([]),[f,m]=(0,s.useState)(null),[x,g]=(0,s.useState)(!1),y=t.variables?.size||0,b=c||e?.default_conflict||"skip",v=r.data,_=n.data,w=(j=a?.package_id,k=n.isPending,cd(e=>"import"===e.type&&j===e.package_id,`import-${j}`,Boolean(k&&j))?.phase||"");var j,k;const $=!!v?.blockers?.length&&!!v?.skippable?.length,C=()=>n.mutate({packageId:a.package_id,conflict:b,skip_missing:!!p.length}),S=()=>{g(!1),o(null),u(null),h([]),t.reset(),r.reset(),n.reset(),i.reset()},{state:E}=te(),T=ne();(0,s.useEffect)(()=>{E?.pkg&&e&&(T("/import",{replace:!0,state:null}),o(E.pkg),g(!0),r.mutate({packageId:E.pkg.package_id,conflict:b}))},[E,e]);const O=(0,l.jsxs)(Pd,{children:[a?(0,l.jsxs)(bo,{tone:"info",icon:"archive",children:[(0,l.jsxs)("p",{children:[(0,l.jsx)("strong",{children:a.filename})," —"," ",Mo(a.size)]}),r.isPending&&(0,l.jsx)("p",{role:"status",children:(0,si.__)("Checking it against this site…","transtrix")})]}):(0,l.jsxs)(bo,{tone:"info",icon:"search",children:[(0,l.jsx)("p",{role:"status",children:(0,l.jsx)("strong",{children:y?(0,si.sprintf)(/* translators: %d: percent uploaded. */ /* translators: %d: percent uploaded. */
(0,si.__)("Uploading your package… %d%%","transtrix"),Math.floor(t.sent/y*100)):(0,si.__)("Uploading your package…","transtrix")})}),(0,l.jsx)("p",{children:y?(0,si.sprintf)(/* translators: 1: bytes sent, 2: file size. */ /* translators: 1: bytes sent, 2: file size. */
(0,si.__)("%1$s of %2$s sent. Keep this tab open. Nothing on this site is changed yet.","transtrix"),Mo(t.sent),Mo(y)):(0,si.__)("Nothing on this site is changed yet.","transtrix")}),(0,l.jsx)(pu,{value:t.sent,max:y||1,"aria-label":(0,si.__)("Upload progress","transtrix")})]}),(0,l.jsx)("h3",{children:(0,si.__)("If an item is already on this site","transtrix")}),a?(0,l.jsx)(vo,{children:du.map(e=>(0,l.jsx)(wo,{title:e.title,description:e.description,type:"radio",name:"transtrix-conflict",checked:b===e.value,onChange:()=>{return t=e.value,u(t),void r.mutate({packageId:a.package_id,conflict:t,skip_missing:!!p.length});var t}},e.value))}):(0,l.jsx)(vo,{"aria-busy":"true","aria-live":"polite",children:du.map(e=>(0,l.jsxs)(hu,{children:[(0,l.jsx)(cl,{width:"17px",height:"17px"}),(0,l.jsxs)("span",{children:[(0,l.jsx)(cl,{width:"45%",height:"12px"}),(0,l.jsx)(cl,{width:"75%",height:"10px"})]})]},e.value))}),(0,l.jsx)("h3",{children:(0,si.__)("What this import will do","transtrix")}),r.isError&&(0,l.jsx)(bo,{tone:"danger",children:(0,l.jsx)("p",{children:r.error?.message})}),v&&!r.isPending?(0,l.jsx)(qd,{preview:v,skipped:p}):!r.isError&&(0,l.jsx)(rl,{tiles:4,lines:0,panels:0})]}),P="full-site"===a?.kind;let F={title:(0,si.__)("The import stopped","transtrix"),lead:(0,si.__)("It did not finish. History shows what was added, and you can undo it from there.","transtrix")};return t.isError&&(F={title:(0,si.__)("This package could not be read","transtrix"),lead:(0,si.__)("Nothing on this site has changed. Check that the file is a .zip built by Transtrix.","transtrix")}),t.isError&&413===t.error?.status&&(F={title:(0,si.__)("This file is too large for this server","transtrix"),lead:(0,si.__)("Nothing on this site has changed. The server, or a service in front of it, refused even a small piece of the file. Ask your host to raise the upload limit, then try again.","transtrix")}),(0,l.jsxs)(To,{style:_?void 0:{alignItems:"stretch"},children:[(0,l.jsxs)("div",{style:_?void 0:{display:"flex",flexDirection:"column"},children:[!_&&(0,l.jsx)(Lo,{style:{display:"flex",minHeight:300,marginBottom:0},children:(0,l.jsx)(Pa,{onFile:e=>{g(!0),t.mutate(e,{onSuccess:e=>{o(e),"full-site"!==e.kind&&r.mutate({packageId:e.package_id,conflict:b})}})},busy:t.isPending,hint:(0,si.__)("A .zip built by Transtrix. Uploading changes nothing on this site.","transtrix")})}),!_&&!x&&(0,l.jsx)(lu,{onOpen:e=>{o(e),g(!0),"full-site"!==e.kind&&r.mutate({packageId:e.package_id,conflict:b})}}),_&&(0,l.jsxs)(Lo,{title:(0,si.__)("Report","transtrix"),sub:(0,si.__)("What actually happened, including what did not work.","transtrix"),actions:(0,l.jsx)(gl,{status:i.isSuccess?"rolled-back":_.status}),children:[(0,l.jsx)(Wd,{counts:_.counts,failures:_.failures,warnings:_.warnings}),(0,l.jsxs)(ei,{style:{marginTop:24},children:[(0,l.jsxs)(ti,{onClick:S,children:[(0,l.jsx)(li,{name:"upload"}),(0,si.__)("Import another package","transtrix")]}),!i.isSuccess&&(0,l.jsxs)(ti,{variant:"danger",onClick:()=>m("rollback"),disabled:i.isPending,children:[(0,l.jsx)(li,{name:"undo"}),(0,si.__)("Undo this import","transtrix")]})]})]})]}),(0,l.jsxs)(Po,{children:[(0,l.jsx)(Ko,{}),!a&&(0,l.jsxs)(ri,{children:[(0,l.jsx)("h3",{children:(0,si.__)("How an import runs","transtrix")}),(0,l.jsxs)(fu,{children:[(0,l.jsxs)("li",{children:[(0,l.jsx)("span",{className:"num",children:"1"}),(0,l.jsxs)("span",{children:[(0,l.jsx)("strong",{children:(0,si.__)("Read","transtrix")}),(0,si.__)(". The package is checked against this site’s plugins and versions.","transtrix")]})]}),(0,l.jsxs)("li",{children:[(0,l.jsx)("span",{className:"num",children:"2"}),(0,l.jsxs)("span",{children:[(0,l.jsx)("strong",{children:(0,si.__)("Preview","transtrix")}),(0,si.__)(". What will be created, updated and left alone, before anything happens.","transtrix")]})]}),(0,l.jsxs)("li",{children:[(0,l.jsx)("span",{className:"num",children:"3"}),(0,l.jsxs)("span",{children:[(0,l.jsx)("strong",{children:(0,si.__)("Write","transtrix")}),(0,si.__)(". Content is added, then links between items are updated to match this site.","transtrix")]})]}),(0,l.jsxs)("li",{children:[(0,l.jsx)("span",{className:"num",children:"4"}),(0,l.jsxs)("span",{children:[(0,l.jsx)("strong",{children:(0,si.__)("Report","transtrix")}),(0,si.__)(". Including whatever failed, by name and reason.","transtrix")]})]})]})]}),!!Object.keys(v?.matched_by||{}).length&&(0,l.jsxs)(ri,{children:[(0,l.jsx)("h3",{children:(0,si.__)("How existing items were found","transtrix")}),(0,l.jsx)(Ta,{items:Object.entries(v.matched_by||{}).map(([e,t])=>[Do(e),String(t)])}),(0,l.jsx)("p",{style:{margin:"12px 0 0",fontSize:"12.5px"},children:(0,si.__)("Matching by title is the least reliable, so it is only ever used as a last resort.","transtrix")})]}),(0,l.jsxs)(ri,{children:[(0,l.jsx)("h3",{children:(0,si.__)("Safe to try","transtrix")}),(0,l.jsxs)("ul",{"data-ticks":!0,children:[(0,l.jsx)("li",{children:(0,si.__)("You can undo this import from History at any time.","transtrix")}),(0,l.jsx)("li",{children:(0,si.__)("Nothing already on this site is deleted.","transtrix")})]})]})]}),x&&P&&(0,l.jsx)(Fd,{pkg:a,onBack:S,settled:!0}),x&&!P&&(0,l.jsx)(Uc,{state:(t.isError?"error":n.isIdle&&"confirm")||n.isPending&&"running"||n.isError&&"error"||"done",body:O,cancelLabel:(0,si.__)("Back","transtrix"),locked:t.isPending,confirmDisabled:!v||r.isPending||!!v.blockers?.length&&!$,direction:"import",sceneLabel:(0,si.__)("Your site","transtrix"),text:{confirmTitle:(0,si.__)("Get ready to import","transtrix"),confirmLead:(0,si.__)("Choose what happens to items already on this site, then check what will change. Nothing changes until you run the import.","transtrix"),confirmLabel:$?(0,si.__)("Continue without them","transtrix"):(0,si.__)("Run import","transtrix"),runTitle:(0,si.__)("Importing your package","transtrix"),runLead:(0,si.__)("Each item is added to this site. Keep this tab open.","transtrix"),doneTitle:_?.counts?.failed?(0,si.__)("Import finished, with some problems","transtrix"):(0,si.__)("Import complete","transtrix"),doneLead:_?.counts?.failed&&(0,si.sprintf)(/* translators: %d: items that failed. */ /* translators: %d: items that failed. */
(0,si.__)("%d items could not be added. The report lists each one and why.","transtrix"),_.counts.failed)||_?.warnings?.length&&(0,si.__)("Your content was added, with some warnings. The report lists each one.","transtrix")||(0,si.__)("Everything was added. You can start making it your own.","transtrix"),failTitle:F.title,failLead:F.lead},rows:[{key:"create",label:(0,si.__)("New items","transtrix"),tag:v?.counts?.create??0},{key:"update",label:(0,si.__)("Items replaced","transtrix"),tag:v?.counts?.update??0,warn:!!v?.counts?.update},{key:"skip",label:(0,si.__)("Items left as they are","transtrix"),tag:v?.counts?.skip??0},{key:"media",label:(0,si.__)("Images and files","transtrix"),tag:v?.counts?.media??0}],progress:$d(w,n.isSuccess),result:_&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(cc,{items:[[(0,si.__)("Added","transtrix"),_.counts?.created],[(0,si.__)("Updated","transtrix"),_.counts?.updated],[(0,si.__)("Left as is","transtrix"),_.counts?.skipped],[(0,si.__)("Failed","transtrix"),_.counts?.failed,_.counts?.failed?"bad":""]]}),(0,l.jsx)(dc,{children:(0,si.__)("Demo images may only be licensed for personal use. Replace them with your own before your site goes live.","transtrix")})]}),actions:(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(ti,{onClick:()=>g(!1),children:(0,si.__)("See full report","transtrix")}),Na.homeUrl&&(0,l.jsxs)(ti,{as:"a","data-primary":!0,variant:"primary",href:Na.homeUrl,target:"_blank",rel:"noreferrer",children:[(0,si.__)("View site","transtrix"),(0,l.jsx)(li,{name:"arrow-right"})]})]}),footer:(0,l.jsxs)(l.Fragment,{children:[(0,si.__)("Changed your mind?","transtrix")," ",(0,l.jsx)(uu,{type:"button",onClick:()=>{g(!1),m("rollback")},children:(0,si.__)("Undo this import","transtrix")})]}),error:t.error||n.error,onConfirm:$?()=>{return e=v.skippable,h(e),void r.mutate({packageId:a.package_id,conflict:b,skip_missing:!0});var e}:C,onClose:n.isSuccess?()=>g(!1):S,onRetry:t.isError?void 0:C}),"rollback"===f&&(0,l.jsx)(mo,{title:(0,si.__)("Undo this import?","transtrix"),confirmLabel:(0,si.__)("Undo import","transtrix"),tone:"danger",busy:i.isPending,onClose:()=>m(null),onConfirm:()=>i.mutate({packageId:a.package_id,jobId:_.id},{onSettled:()=>m(null)}),children:(0,si.__)("Everything this import created is deleted and everything it changed is restored. Anything you have edited since will be lost. This cannot be undone.","transtrix")})]})},xu=(e=20)=>Ul({queryKey:ld(e),queryFn:()=>ic(e),select:e=>e||[],refetchOnWindowFocus:"always"}),gu=["complete","failed","cancelled","rolled-back"],yu=e=>Number(e.size||e.counts?.bytes||0),bu=e=>["export","upload"].includes(e.type)&&"complete"===e.status&&Boolean(e.stored),vu=e=>"upload"===e.type&&"complete"!==e.status,_u=e=>"upload"===e.type&&bu(e),wu=e=>"import"===e.type&&["failed","cancelled"].includes(e.status)&&Boolean(e.stored),ju=e=>(new Intl.NumberFormat).format(e),ku={export:(0,si.__)("Export","transtrix"),import:(0,si.__)("Import","transtrix"),upload:(0,si.__)("Upload","transtrix")},$u={export:"upload",import:"download",upload:"archive"},Cu=Qr.span`
	display: inline-flex;
	align-items: center;
	justify-content: center;
	flex: none;
	width: 36px;
	height: 36px;
	border-radius: ${Bn.radius};
	background: ${Bn.colors.accentWash};
	color: ${Bn.colors.accent};

	svg {
		width: 20px;
		height: 20px;
	}
`,Su=Qr.span`
	display: inline-flex;
	align-items: center;
	gap: ${Bn.space.s2};
	font-weight: 600;
`,Eu=Qr.div`
	display: grid;
	grid-template-columns: repeat( 4, 30px );
	align-items: center;
	gap: ${Bn.space.s2};
	white-space: nowrap;
`,Tu=Qr.div`
	display: flex;
	gap: ${Bn.space.s2};
`,Ou=Qr.span`
	white-space: nowrap;
`,Pu=Qr.button`
	display: flex;
	align-items: center;
	gap: ${Bn.space.s2};
	padding: 4px 8px 4px 4px;
	margin: -4px 0 -4px -4px;
	border: 0;
	border-radius: ${Bn.radius};
	background: none;
	font: inherit;
	color: inherit;
	text-align: left;
	cursor: pointer;

	.tile {
		display: grid;
		place-items: center;
		flex: none;
		width: 28px;
		height: 28px;
	}

	b {
		display: block;
		font-weight: 600;
	}

	small {
		display: block;
		color: ${Bn.colors.mutedFg};
		font-family: ${Bn.font.mono};
		font-size: 11px;
	}

	&:hover {
		background: ${Bn.colors.bg};
	}

	&:hover .tile {
		background: ${Bn.colors.accent};
		color: ${Bn.colors.onPrimary};
	}

	&:focus-visible {
		outline: 2px solid ${Bn.colors.accent};
		outline-offset: 2px;
	}
`,Fu=Qr.button`
	display: grid;
	place-items: center;
	width: 30px;
	height: 30px;
	border: 1px solid ${Bn.colors.border};
	border-radius: ${Bn.radius};
	background: ${Bn.colors.card};
	color: ${Bn.colors.mutedFg};
	cursor: pointer;

	&:hover {
		border-color: ${Bn.colors.borderStrong};
		color: ${Bn.colors.primary};
	}

	&[data-tone='danger']:hover {
		border-color: ${Bn.status.danger.fg};
		color: ${Bn.status.danger.fg};
	}

	&:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	svg {
		width: 16px;
		height: 16px;
	}
`,Lu=()=>{const{data:e=[],isLoading:t,isError:r,error:n,refetch:i,isFetching:a}=xu(20),[o,c]=(0,s.useState)(!0),[u,p]=(0,s.useState)(""),[h,f]=(0,s.useState)("all"),[m,x]=(0,s.useState)("all"),[g,y]=(0,s.useState)(null),[b,v]=(0,s.useState)(null),[_,w]=(0,s.useState)(null),[j,k]=(0,s.useState)(null),[$,C]=(0,s.useState)(null),[S,E]=(0,s.useState)(()=>new Set),[T,O]=(0,s.useState)(""),[P,F]=(0,s.useState)(!1),L=(({onSuccess:e}={})=>{const t=d();return Bc({mutationFn:e=>nc(e.id),onSuccess:(r,n)=>{t.invalidateQueries({queryKey:["history"]}),it.success("import"===n.type?(0,si.__)("Import deleted.","transtrix"):(0,si.__)("Export deleted.","transtrix")),e?.()},onError:e=>it.error(e.message)})})({onSuccess:()=>v(null)}),R=(({onSuccess:e}={})=>{const t=d();return Bc({mutationFn:e=>rc(e.id),onSuccess:()=>{t.invalidateQueries({queryKey:["history"]}),it.success((0,si.__)("Stopped. You can delete it now.","transtrix")),e?.()},onError:e=>it.error(e.message)})})({onSuccess:()=>w(null)}),A=cu(),M=(({onSuccess:e}={})=>{const t=d();return Bc({mutationFn:async e=>{let t=0;for(const r of e)try{await nc(r.id)}catch(e){t++}return t},onSuccess:(r,n)=>{t.invalidateQueries({queryKey:["history"]}),r?it.error((0,si.sprintf)(
// translators: 1: items not deleted, 2: items selected.
// translators: 1: items not deleted, 2: items selected.
(0,si.__)("%1$d of %2$d could not be deleted.","transtrix"),r,n.length)):it.success((0,si.sprintf)(
// translators: %d: number of items deleted.
// translators: %d: number of items deleted.
(0,si._n)("%d item deleted.","%d items deleted.",n.length,"transtrix"),n.length)),e?.()}})})({onSuccess:()=>{F(!1),E(new Set),O("")}}),{data:I=[]}=ec(),N=ne(),D=e=>{y(null),"full-site"!==e.kind?N("/import",{state:{pkg:{package_id:e.package_id,filename:e.package_name,size:yu(e),kind:e.kind}}}):C(e)},z=e=>"full-site"===e.kind?(0,si.__)("Restore this site","transtrix"):(0,si.__)("Import package","transtrix"),q=e=>"full-site"===e&&(0,si.__)("Entire site","transtrix")||I.find(t=>t.id===e)?.label||e,U=(0,s.useMemo)(()=>{const t=u.trim().toLowerCase();return e.filter(e=>("all"===h||e.type===h)&&("all"===m||e.status===m)&&(!t||[e.module_id,e.type,e.status,e.package_id,e.id].join(" ").toLowerCase().includes(t)))},[e,u,h,m]),H=U.filter(e=>gu.includes(e.status)),B=H.filter(e=>S.has(e.id)),W=H.length>0&&B.length===H.length;if(r&&!e.length)return(0,l.jsxs)(bo,{tone:"danger",children:[(0,l.jsx)("p",{children:n?.message||(0,si.__)("History could not be loaded.","transtrix")}),(0,l.jsx)(ei,{children:(0,l.jsx)(ti,{onClick:()=>i(),disabled:a,children:a?(0,si.__)("Loading…","transtrix"):(0,si.__)("Try again","transtrix")})})]});if(!t&&!e.length)return(0,l.jsx)(La,{icon:"clock",title:(0,si.__)("No exports or imports yet","transtrix"),description:(0,si.__)("Exports and imports appear here, including ones started from WP-CLI.","transtrix")});const Q=[{key:"select",width:"1%",label:(0,l.jsx)("input",{type:"checkbox",checked:W,ref:e=>{e&&(e.indeterminate=B.length>0&&!W)},disabled:!H.length,onChange:()=>E(W?new Set:new Set(H.map(e=>e.id))),"aria-label":(0,si.__)("Select all","transtrix")}),render:e=>(0,l.jsx)("input",{type:"checkbox",checked:S.has(e.id),disabled:!gu.includes(e.status),onChange:()=>{return t=e.id,E(e=>{const r=new Set(e);return r.has(t)?r.delete(t):r.add(t),r});var t},"aria-label":(0,si.sprintf)(
// translators: 1: what ran, 2: when it started.
// translators: 1: what ran, 2: when it started.
(0,si.__)("Select %1$s from %2$s","transtrix"),ku[e.type]||e.type,Ao(e.created_at))})},{key:"module_id",label:(0,si.__)("Module","transtrix"),sortable:!0,render:e=>(0,l.jsx)(ba,{label:(0,si.__)("Show only this source","transtrix"),children:(0,l.jsxs)(Pu,{type:"button",onClick:()=>p(e.module_id),children:[(0,l.jsx)("span",{className:"tile","aria-hidden":"true",children:(0,l.jsx)(Ja,{moduleId:e.module_id,size:28})}),(0,l.jsxs)("span",{children:[(0,l.jsx)("b",{children:q(e.module_id)}),e.package_name&&(0,l.jsx)("small",{children:e.package_name}),e.sent_to&&(0,l.jsx)("small",{children:"complete"===e.status?(0,si.sprintf)(/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Sent to %s","transtrix"),e.sent_to):(0,si.sprintf)(/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Send to %s","transtrix"),e.sent_to)}),e.received_from&&(0,l.jsx)("small",{children:(0,si.sprintf)(/* translators: %s: host name of the other site. */ /* translators: %s: host name of the other site. */
(0,si.__)("Received from %s","transtrix"),e.received_from)})]})]})})},{key:"type",label:(0,si.__)("What ran","transtrix"),sortable:!0,render:e=>ku[e.type]||e.type},{key:"size",label:(0,si.__)("Size","transtrix"),sortable:!0,numeric:!0,sortValue:yu,render:e=>yu(e)?Mo(yu(e)):"—"},{key:"created_at",label:(0,si.__)("When","transtrix"),sortable:!0,render:e=>(0,l.jsx)(Ou,{children:Ao(e.created_at)})},{key:"status",label:(0,si.__)("Result","transtrix"),sortable:!0,render:e=>(0,l.jsx)(gl,{status:e.status})},{key:"actions",label:(0,si.__)("Actions","transtrix"),width:"1%",render:e=>(0,l.jsxs)(Eu,{children:[bu(e)&&(0,l.jsx)(ba,{label:(0,si.__)("Download package","transtrix"),children:(0,l.jsx)(Fu,{as:"a",href:ed(e.package_id),"aria-label":(0,si.__)("Download package","transtrix"),children:(0,l.jsx)(li,{name:"download"})})}),!bu(e)&&(0,l.jsx)("span",{"aria-hidden":"true"}),_u(e)&&(0,l.jsx)(ba,{label:z(e),children:(0,l.jsx)(Fu,{type:"button",onClick:()=>D(e),"aria-label":z(e),children:(0,l.jsx)(li,{name:"play"})})}),wu(e)&&(0,l.jsx)(ba,{label:(0,si.__)("Try again","transtrix"),children:(0,l.jsx)(Fu,{type:"button",onClick:()=>D(e),"aria-label":(0,si.__)("Try again","transtrix"),children:(0,l.jsx)(li,{name:"arrow-path"})})}),!_u(e)&&!wu(e)&&(0,l.jsx)("span",{"aria-hidden":"true"}),(0,l.jsx)(ba,{label:(0,si.__)("View details","transtrix"),children:(0,l.jsx)(Fu,{type:"button",onClick:()=>y(e),"aria-label":(0,si.__)("View details","transtrix"),children:(0,l.jsx)(li,{name:"eye"})})}),gu.includes(e.status)&&(0,l.jsx)(ba,{label:(0,si.__)("Delete","transtrix"),children:(0,l.jsx)(Fu,{type:"button","data-tone":"danger",onClick:()=>v(e),"aria-label":(0,si.__)("Delete","transtrix"),children:(0,l.jsx)(li,{name:"trash"})})}),!gu.includes(e.status)&&(0,l.jsx)(ba,{label:(0,si.__)("Stop","transtrix"),children:(0,l.jsx)(Fu,{type:"button","data-tone":"danger",onClick:()=>w(e),"aria-label":(0,si.__)("Stop","transtrix"),children:(0,l.jsx)(li,{name:"x"})})})]})}];return(0,l.jsxs)(l.Fragment,{children:[o&&(0,l.jsx)(bo,{tone:"info",onDismiss:()=>c(!1),children:(0,l.jsx)("p",{children:(0,si.__)("Every export and import keeps its report, so you can see exactly what changed. Imports can be undone later. Entire site exports also work as backups. Open one to download it or restore this site.","transtrix")})}),(0,l.jsxs)(Lo,{title:(0,si.__)("Activity","transtrix"),sub:(0,si.__)("The 20 most recent.","transtrix"),children:[(0,l.jsxs)(ao,{children:[(0,l.jsx)(oo,{label:(0,si.__)("Bulk actions","transtrix"),htmlFor:"transtrix-history-bulk",children:(0,l.jsxs)(Tu,{children:[(0,l.jsxs)(no,{id:"transtrix-history-bulk",value:T,onChange:e=>O(e.target.value),children:[(0,l.jsx)("option",{value:"",children:(0,si.__)("Choose an action","transtrix")}),(0,l.jsx)("option",{value:"delete",children:(0,si.__)("Delete","transtrix")})]}),(0,l.jsx)(ti,{disabled:!T||!B.length,onClick:()=>F(!0),children:(0,si.__)("Apply","transtrix")})]})}),(0,l.jsx)(oo,{label:(0,si.__)("Show","transtrix"),htmlFor:"transtrix-history-type",children:(0,l.jsxs)(no,{id:"transtrix-history-type",value:h,onChange:e=>f(e.target.value),children:[(0,l.jsx)("option",{value:"all",children:(0,si.__)("All activity","transtrix")}),(0,l.jsx)("option",{value:"export",children:(0,si.__)("Exports","transtrix")}),(0,l.jsx)("option",{value:"import",children:(0,si.__)("Imports","transtrix")}),(0,l.jsx)("option",{value:"upload",children:(0,si.__)("Uploads","transtrix")})]})}),(0,l.jsx)(oo,{label:(0,si.__)("Result","transtrix"),htmlFor:"transtrix-history-status",children:(0,l.jsxs)(no,{id:"transtrix-history-status",value:m,onChange:e=>x(e.target.value),children:[(0,l.jsx)("option",{value:"all",children:(0,si.__)("Any result","transtrix")}),(0,l.jsx)("option",{value:"complete",children:(0,si.__)("Complete","transtrix")}),(0,l.jsx)("option",{value:"running",children:(0,si.__)("Running","transtrix")}),(0,l.jsx)("option",{value:"failed",children:(0,si.__)("Failed","transtrix")}),(0,l.jsx)("option",{value:"rolled-back",children:(0,si.__)("Undone","transtrix")})]})}),(0,l.jsx)(oo,{label:(0,si.__)("Search","transtrix"),htmlFor:"transtrix-history-search",style:{marginLeft:"auto",minWidth:220},children:(0,l.jsx)(so,{id:"transtrix-history-search",value:u,placeholder:(0,si.__)("Module or package…","transtrix"),onChange:e=>p(e.target.value)})})]}),t?(0,l.jsx)(Go,{columns:7,rows:5,caption:(0,si.__)("Loading activity…","transtrix")}):(0,l.jsx)(Ca,{columns:Q,rows:U,defaultSort:{key:"created_at",dir:"desc"},empty:(0,si.__)("Nothing matches those filters.","transtrix")})]}),P&&(0,l.jsx)(mo,{title:(0,si.sprintf)(
// translators: %d: number of selected items.
// translators: %d: number of selected items.
(0,si._n)("Delete %d item?","Delete %d items?",B.length,"transtrix"),B.length),tone:"danger",confirmLabel:M.isPending?(0,si.__)("Deleting…","transtrix"):(0,si.__)("Delete","transtrix"),busy:M.isPending,onConfirm:()=>M.mutate(B),onClose:()=>!M.isPending&&F(!1),children:(0,l.jsx)("p",{children:(0,si.__)("They are removed from History, and any package or uploaded file they kept is deleted from this site. Download anything you still need first. This cannot be undone.","transtrix")})}),b&&(0,l.jsx)(mo,{title:"import"===b.type&&(0,si.__)("Delete this import?","transtrix")||"upload"===b.type&&(0,si.__)("Delete this upload?","transtrix")||(0,si.__)("Delete this export?","transtrix"),tone:"danger",confirmLabel:L.isPending?(0,si.__)("Deleting…","transtrix"):(0,si.__)("Delete","transtrix"),busy:L.isPending,onConfirm:()=>L.mutate(b),onClose:()=>!L.isPending&&v(null),children:(0,l.jsx)("p",{children:"upload"===b.type&&(0,si.__)("It is removed from History and the uploaded file is deleted from this site. To import it later, upload it again. This cannot be undone.","transtrix")||(b.package_id?(0,si.__)("It is removed from History and its package file is deleted from this site. Download it first if you still need it. This cannot be undone.","transtrix"):(0,si.__)("It is removed from History. This cannot be undone.","transtrix"))})}),_&&(0,l.jsx)(mo,{title:(0,si.__)("Stop this?","transtrix"),tone:"danger",confirmLabel:R.isPending?(0,si.__)("Stopping…","transtrix"):(0,si.__)("Stop","transtrix"),busy:R.isPending,onConfirm:()=>R.mutate(_),onClose:()=>!R.isPending&&w(null),children:(0,l.jsx)("p",{children:(0,si.__)("Use this when the page that started it was closed. If it is still open in another tab, it stops there too. Nothing on this site is changed, and anything it had prepared is deleted.","transtrix")})}),j&&(0,l.jsx)(mo,{title:(0,si.__)("Undo this import?","transtrix"),confirmLabel:A.isPending?(0,si.__)("Undoing…","transtrix"):(0,si.__)("Undo import","transtrix"),tone:"danger",busy:A.isPending,onClose:()=>!A.isPending&&k(null),onConfirm:()=>A.mutate({packageId:j.package_id,jobId:j.id},{onSettled:()=>k(null)}),children:(0,l.jsx)("p",{children:(0,si.__)("Everything this import created is deleted and everything it changed is restored. Anything you have edited since will be lost. This cannot be undone.","transtrix")})}),g&&(0,l.jsxs)(mo,{title:ku[g.type]||g.type,icon:(0,l.jsx)(Cu,{"aria-hidden":"true",children:(0,l.jsx)(li,{name:$u[g.type]||"upload"})}),closeLabel:(0,si.__)("Close","transtrix"),onClose:()=>y(null),children:[(0,l.jsx)(Ta,{items:[[(0,si.__)("Content","transtrix"),(0,l.jsxs)(Su,{children:[(0,l.jsx)(Ja,{moduleId:g.module_id,size:18}),q(g.module_id)]},"content"),"layers"],[(0,si.__)("Started","transtrix"),Ao(g.created_at),"clock"],...g.finished_at?[[(0,si.__)("Finished","transtrix"),Ao(g.finished_at),"check"]]:[],[(0,si.__)("Result","transtrix"),(0,l.jsx)(gl,{status:g.status},"status"),"info"],...Object.entries(g.counts||{}).map(([e,t])=>[Qo(e),"bytes"===e?Mo(t):ju(t),"bytes"===e?"database":"layers"]),...g.size?[[(0,si.__)("Package size","transtrix"),Mo(g.size),"database"]]:[],...g.package_name?[[(0,si.__)("File name","transtrix"),g.package_name,"archive"]]:[],...g.package_path?[[(0,si.__)("Stored at","transtrix"),(0,l.jsx)(_a,{value:g.package_path},"path"),"doc"]]:[],...vu(g)?[[(0,si.__)("Uploaded","transtrix"),(0,si.sprintf)(/* translators: 1: bytes received, 2: file size. */ /* translators: 1: bytes received, 2: file size. */
(0,si.__)("%1$s of %2$s","transtrix"),Mo(g.done||0),Mo(g.total||0)),"archive"]]:[],...!g.package_id||g.stored||vu(g)?[]:[[(0,si.__)("Stored at","transtrix"),(0,si.__)("Deleted from this site","transtrix"),"doc"]]]}),bu(g)&&(0,l.jsxs)(ei,{style:{marginTop:16},children:[_u(g)&&"full-site"!==g.kind&&(0,l.jsxs)(ti,{variant:"primary",onClick:()=>D(g),children:[(0,l.jsx)(li,{name:"play"}),(0,si.__)("Import package","transtrix")]}),(0,l.jsxs)(ti,{as:"a",variant:_u(g)&&"full-site"!==g.kind?"secondary":"primary",href:ed(g.package_id),children:[(0,l.jsx)(li,{name:"download"}),(0,si.__)("Download package","transtrix")]}),"full-site"===g.kind&&(0,l.jsxs)(ti,{variant:"danger",onClick:()=>D(g),children:[(0,l.jsx)(li,{name:"undo"}),(0,si.__)("Restore this site","transtrix")]})]}),"export"===g.type&&bu(g)&&"full-site"===g.kind&&(0,l.jsx)("div",{style:{marginTop:12},children:(0,l.jsx)(bo,{tone:"warn",children:(0,l.jsx)("p",{children:(0,si.__)("This package is stored on this site. If the server fails, it goes too, so download a copy and keep it somewhere else.","transtrix")})})}),wu(g)&&(0,l.jsx)(ei,{style:{marginTop:16},children:(0,l.jsxs)(ti,{variant:"primary",onClick:()=>D(g),children:[(0,l.jsx)(li,{name:"arrow-path"}),(0,si.__)("Try again","transtrix")]})}),(K=g,"import"===K.type&&("complete"===K.status||"failed"===K.status&&K.done>0)&&"full-site"!==K.kind&&Boolean(K.package_id)&&(0,l.jsx)(ei,{style:{marginTop:16},children:(0,l.jsxs)(ti,{variant:"secondary",onClick:()=>{k(g),y(null)},children:[(0,l.jsx)(li,{name:"undo"}),(0,si.__)("Undo this import","transtrix")]})})),!!g.failures?.length&&(0,l.jsx)(Bd,{tone:"danger",title:(0,si.sprintf)(
// translators: %d: number of items left out.
// translators: %d: number of items left out.
(0,si.__)("Left out (%d)","transtrix"),g.failures.length),items:g.failures}),!!g.warnings?.length&&(0,l.jsx)(Bd,{title:(0,si.sprintf)(
// translators: %d: number of warnings.
// translators: %d: number of warnings.
(0,si.__)("Warnings (%d)","transtrix"),g.warnings.length),items:g.warnings})]}),$&&(0,l.jsx)(Fd,{pkg:{package_id:$.package_id,filename:$.package_name,size:yu($)},onBack:()=>C(null)})]});var K},Ru=Qr.div`
	display: grid;
	grid-template-columns: minmax( 0, 220px ) minmax( 0, 1fr );
	gap: ${Bn.space.s5};
	align-items: start;

	@media ( max-width: ${Bn.breakpoints.medium} ) {
		grid-template-columns: minmax( 0, 1fr );
	}
`,Au=()=>{const{data:e,isLoading:t}=_d(),r=(()=>{const e=d();return Bc({mutationFn:bd,onSuccess:t=>{it.success((0,si.__)("Settings saved.","transtrix")),e.setQueryData(vd.all,t)},onError:e=>it.error(e.message)})})(),[n,i]=(0,s.useState)(null);if((0,s.useEffect)(()=>{e&&!n&&i(e)},[e,n]),t||!n)return(0,l.jsx)(Zo,{sections:5});const a=(e,t)=>i(r=>({...r,[e]:t}));return(0,l.jsxs)(To,{children:[(0,l.jsxs)("div",{children:[(0,l.jsx)(Lo,{title:(0,si.__)("Defaults","transtrix"),sub:(0,si.__)("Starting values for every new export and import. Each one can override them.","transtrix"),children:(0,l.jsx)(ri,{children:(0,l.jsx)(oo,{label:(0,si.__)("If an item is already on this site","transtrix"),htmlFor:"transtrix-conflict",hint:(0,si.__)("Keeping what is already here is the only choice that can’t overwrite someone’s work.","transtrix"),style:{maxWidth:460},children:(0,l.jsxs)(no,{id:"transtrix-conflict",value:n.default_conflict,onChange:e=>a("default_conflict",e.target.value),children:[(0,l.jsx)("option",{value:"skip",children:(0,si.__)("Keep what is already here (recommended)","transtrix")}),(0,l.jsx)("option",{value:"update",children:(0,si.__)("Replace with the package version","transtrix")}),(0,l.jsx)("option",{value:"create-new",children:(0,si.__)("Add everything as a copy","transtrix")})]})})})}),(0,l.jsxs)(Lo,{title:(0,si.__)("Sending and receiving","transtrix"),sub:(0,si.__)("How an export leaves this site, and whether another site may send to this one.","transtrix"),children:[(0,l.jsx)(ri,{children:(0,l.jsxs)(Ru,{style:{gridTemplateColumns:"minmax( 0, 300px ) minmax( 0, 220px )"},children:[(0,l.jsx)(oo,{label:(0,si.__)("Send exports to","transtrix"),htmlFor:"transtrix-send-default",hint:(0,si.__)("The choice each export leads with. Either one can still be picked every time.","transtrix"),children:(0,l.jsxs)(no,{id:"transtrix-send-default",value:n.send_default,onChange:e=>a("send_default",e.target.value),children:[(0,l.jsx)("option",{value:"site",children:(0,si.__)("Another site (recommended)","transtrix")}),(0,l.jsx)("option",{value:"file",children:(0,si.__)("A package file","transtrix")})]})}),(0,l.jsx)(oo,{label:(0,si.__)("Connection keys expire after","transtrix"),htmlFor:"transtrix-key-life",hint:0===n.key_lifetime_minutes?(0,si.__)("The key keeps working until you cancel it on the Import screen. Anyone who gets hold of it can send to this site, and with automatic import change it, until then.","transtrix"):(0,si.__)("Until then a key works for any number of sends. Cancel it on the Import screen any time.","transtrix"),children:(0,l.jsxs)(no,{id:"transtrix-key-life",value:n.key_lifetime_minutes,onChange:e=>a("key_lifetime_minutes",Number(e.target.value)),children:[(0,l.jsx)("option",{value:"15",children:(0,si.__)("15 minutes","transtrix")}),(0,l.jsx)("option",{value:"30",children:(0,si.__)("30 minutes","transtrix")}),(0,l.jsx)("option",{value:"60",children:(0,si.__)("1 hour","transtrix")}),(0,l.jsx)("option",{value:"480",children:(0,si.__)("8 hours","transtrix")}),(0,l.jsx)("option",{value:"1440",children:(0,si.__)("24 hours","transtrix")}),(0,l.jsx)("option",{value:"0",children:(0,si.__)("Never","transtrix")})]})})]})}),(0,l.jsxs)(vo,{style:{marginTop:16},children:[(0,l.jsx)(wo,{title:(0,si.__)("Let another site send to this one","transtrix"),description:(0,si.__)("Turning this off stops every connection key at once, including keys already created. Uploading a package still works.","transtrix"),checked:!!n.allow_receive,onChange:e=>a("allow_receive",e.target.checked)}),(0,l.jsx)(wo,{title:(0,si.__)("Import what arrives automatically","transtrix"),description:(0,si.__)("On: content is added with the rule above for items already here, and an entire site replaces this one, as soon as it arrives. A connection key is then all it takes to change this site. Off: everything waits on the Import screen for you to review.","transtrix"),checked:!!n.auto_import,disabled:!n.allow_receive,onChange:e=>a("auto_import",e.target.checked)})]})]}),(0,l.jsx)(Lo,{title:(0,si.__)("Storage","transtrix"),children:(0,l.jsx)(ri,{children:(0,l.jsxs)(Ru,{children:[(0,l.jsx)(oo,{label:(0,si.__)("Days you can undo an import","transtrix"),htmlFor:"transtrix-keep",hint:(0,si.__)("After this many days, an import can no longer be undone.","transtrix"),children:(0,l.jsx)(ro,{id:"transtrix-keep",type:"number",min:"1",max:"365",value:n.restore_retention_days,onChange:e=>a("restore_retention_days",Number(e.target.value))})}),(0,l.jsx)(oo,{label:(0,si.__)("Package folder","transtrix"),hint:(0,si.__)("Packages can include unpublished content. Make sure visitors can’t browse this folder.","transtrix"),children:(0,l.jsx)(_a,{value:n.package_dir})}),(0,l.jsx)(oo,{label:(0,si.__)("Entire site packages to keep","transtrix"),htmlFor:"transtrix-packages",hint:(0,si.__)("Older ones are deleted from this site once a day. Their reports stay in History.","transtrix"),children:(0,l.jsx)(ro,{id:"transtrix-packages",type:"number",min:"1",max:"50",value:n.full_site_packages,onChange:e=>a("full_site_packages",Number(e.target.value))})})]})})}),(0,l.jsx)(Lo,{title:(0,si.__)("Access","transtrix"),children:(0,l.jsx)(ri,{children:(0,l.jsx)(oo,{label:(0,si.__)("Who can import and export","transtrix"),htmlFor:"transtrix-cap",hint:(0,si.__)("Importing can create and change any content on this site. Only allow editors if you trust them with that.","transtrix"),style:{maxWidth:400},children:(0,l.jsxs)(no,{id:"transtrix-cap",value:n.capability,onChange:e=>a("capability",e.target.value),children:[(0,l.jsx)("option",{value:"manage_options",children:(0,si.__)("Administrators only","transtrix")}),(0,l.jsx)("option",{value:"edit_others_posts",children:(0,si.__)("Editors and administrators","transtrix")})]})})})}),(0,l.jsx)(Lo,{title:(0,si.__)("On uninstall","transtrix"),children:(0,l.jsxs)(vo,{children:[(0,l.jsx)(wo,{title:(0,si.__)("Delete packages, reports and undo data","transtrix"),description:(0,si.__)("Off by default, so deleting the plugin doesn’t delete your backups.","transtrix"),checked:!!n.delete_on_uninstall,onChange:e=>a("delete_on_uninstall",e.target.checked)}),(0,l.jsx)(wo,{locked:!0,title:(0,si.__)("Remove Transtrix IDs from content","transtrix"),description:(0,si.__)("Transtrix adds an ID to each item so it can recognise it on other sites. Without them, future imports can’t reliably find items that already exist.","transtrix")})]})}),(0,l.jsxs)(ei,{children:[(0,l.jsx)(ti,{variant:"primary",disabled:r.isPending,onClick:()=>r.mutate({default_conflict:n.default_conflict,restore_retention_days:n.restore_retention_days,full_site_packages:n.full_site_packages,capability:n.capability,delete_on_uninstall:n.delete_on_uninstall,send_default:n.send_default,key_lifetime_minutes:n.key_lifetime_minutes,allow_receive:n.allow_receive,auto_import:n.auto_import}),children:r.isPending?(0,si.__)("Saving…","transtrix"):(0,si.__)("Save changes","transtrix")}),(0,l.jsx)(ti,{onClick:()=>i(e),disabled:r.isPending,children:(0,si.__)("Discard changes","transtrix")})]})]}),(0,l.jsx)(Po,{"data-offset":!0,children:(0,l.jsxs)(ri,{children:[(0,l.jsx)("h3",{children:(0,si.__)("WP-CLI","transtrix")}),(0,l.jsxs)("div",{style:{display:"grid",gap:Bn.space.s2},children:[(0,l.jsx)(_a,{value:"wp transtrix export --module=wptravelengine"}),(0,l.jsx)(_a,{value:"wp transtrix import pkg.zip --dry-run"})]}),(0,l.jsx)("p",{style:{margin:"8px 0 0",fontSize:"12.5px"},children:(0,si.__)("On very large sites, use WP-CLI. Browser requests can time out, even in small batches.","transtrix")})]})})]})},Mu=()=>(0,l.jsx)(La,{title:(0,si.__)("Nothing here","transtrix"),description:(0,si.__)("This page doesn’t exist.","transtrix"),action:(0,l.jsx)(Ee,{to:"/",children:(0,si.__)("Back to export","transtrix")})}),Iu=()=>(0,l.jsxs)(xe,{children:[(0,l.jsx)(fe,{path:"/",element:(0,l.jsx)(tc,{})}),(0,l.jsx)(fe,{path:"/whole-site",element:(0,l.jsx)(Nd,{})}),(0,l.jsx)(fe,{path:"/export/:module",element:(0,l.jsx)(Ed,{})}),(0,l.jsx)(fe,{path:"/import",element:(0,l.jsx)(mu,{})}),(0,l.jsx)(fe,{path:"/history",element:(0,l.jsx)(Lu,{})}),(0,l.jsx)(fe,{path:"/settings",element:(0,l.jsx)(Au,{})}),(0,l.jsx)(fe,{path:"*",element:(0,l.jsx)(Mu,{})})]}),Nu={"":{label:(0,si.__)("Export","transtrix"),to:"/"},"whole-site":{label:(0,si.__)("Export","transtrix"),to:"/"},export:{label:(0,si.__)("Export","transtrix"),to:"/"},import:{label:(0,si.__)("Import","transtrix"),to:"/import"},history:{label:(0,si.__)("History","transtrix"),to:"/history"},settings:{label:(0,si.__)("Settings","transtrix"),to:"/settings"}},Du=[{to:"/",label:(0,si.__)("Export","transtrix"),icon:"upload",owns:["/export","/whole-site"]},{to:"/import",label:(0,si.__)("Import","transtrix"),icon:"download"},{to:"/history",label:(0,si.__)("History","transtrix"),icon:"clock",badge:!0},{to:"/settings",label:(0,si.__)("Settings","transtrix"),icon:"cog"}],zu=window.transtrix||{},qu=Du.filter(e=>"/settings"!==e.to||Boolean(zu.canManageOptions)),Uu=()=>{const{data:e}=xu(20),t=(()=>{const{pathname:e}=te(),[t,r]=e.replace(/^\//,"").split("/"),{data:n=[]}=ec(),i=Nu[t];if(!i)return[];const s=[{label:i.label,to:i.to}];if("whole-site"===t&&s.push({label:(0,si.__)("Entire site","transtrix")}),"export"===t&&r){const e=n.find(e=>e.id===r);s.push({label:e?e.label:r})}return s})(),{pathname:r}=te(),n=qu.find(e=>r===e.to||"/"!==e.to&&r.startsWith(e.to)||(e.owns||[]).some(e=>r.startsWith(e)))||qu[0];return i=n.to,a=n.label,(0,s.useEffect)(()=>{document.querySelectorAll("#toplevel_page_transtrix .wp-submenu li").forEach(e=>{const t=e.querySelector("a");if(!t)return;const r=t.getAttribute("href").split("#")[1],n="/"===i?!r:r===i;e.classList.toggle("current",n),t.classList.toggle("current",n),n?t.setAttribute("aria-current","page"):t.removeAttribute("aria-current")});const[,...e]=document.title.split(" ‹ ");e.length&&(document.title=[a,...e].join(" ‹ "))},[i,a]),(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(Xn,{}),(0,l.jsx)(Co,{title:(0,l.jsx)(Va,{}),crumbs:t,version:zu.version}),(0,l.jsx)(Bu,{"aria-label":(0,si.__)("Transtrix","transtrix"),children:qu.map(t=>(0,l.jsxs)(Te,{to:t.to,end:!!t.owns,className:({isActive:e})=>e||(t.owns||[]).some(e=>r.startsWith(e))?"active":void 0,children:[(0,l.jsx)(li,{name:t.icon,size:16}),t.label,!!t.badge&&!!e?.length&&(0,l.jsx)(Hu,{children:e.length})]},t.to))}),(0,l.jsx)(Wu,{children:(0,l.jsx)(Iu,{})})]});var i,a},Hu=Qr.span`
	margin-left: 6px;
	padding: 1px 7px;
	border-radius: 999px;
	background: ${Bn.colors.muted};
	color: ${Bn.colors.mutedFg};
	font-size: 11px;
	font-weight: 700;
`,Bu=Qr.nav`
	display: flex;
	gap: ${Bn.space.s2};
	flex-wrap: wrap;
	padding: 0 ${Bn.space.s6};
	background: ${Bn.colors.card};
	border-bottom: 1px solid ${Bn.colors.border};

	a {
		display: flex;
		align-items: center;
		gap: 7px;
		min-height: 44px;
		padding: 10px ${Bn.space.s4};
		color: ${Bn.colors.mutedFg};
		font-weight: 500;
		text-decoration: none;
		border-bottom: 2px solid transparent;
		margin-bottom: -1px;
		transition:
			color ${Bn.ease},
			border-color ${Bn.ease};
	}

	a:hover,
	a:focus {
		color: ${Bn.colors.primary};
		text-decoration: none;
		box-shadow: none;
		outline: none;
	}

	a:focus-visible {
		outline: 2px solid ${Bn.colors.accent};
		outline-offset: -4px;
	}

	a.active {
		color: ${Bn.colors.accent};
		border-bottom-color: ${Bn.colors.accent};
	}

	@media ( max-width: ${Bn.breakpoints.medium} ) {
		padding: 0 ${Bn.space.s4};
	}
`,Wu=Qr.main`
	padding: ${Bn.space.s5} ${Bn.space.s6} ${Bn.space.s6};

	@media ( max-width: ${Bn.breakpoints.medium} ) {
		padding: ${Bn.space.s4};
	}
`,Qu=()=>(0,l.jsx)(u,{client:Hn,children:(0,l.jsx)($e,{children:(0,l.jsxs)(Qn,{children:[(0,l.jsx)(Uu,{}),(0,l.jsx)(pt,{position:"bottom-right",autoClose:4e3,newestOnTop:!0,theme:"colored",style:{"--toastify-z-index":100001}})]})})}),Ku=()=>{const e=document.getElementById("transtrix-app");e&&(0,s.createRoot)(e).render((0,l.jsx)(Qu,{}))};"loading"===document.readyState?document.addEventListener("DOMContentLoaded",Ku):Ku()})();