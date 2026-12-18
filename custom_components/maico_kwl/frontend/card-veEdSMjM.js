function e(e,t,o,s){var r,a=arguments.length,l=a<3?t:null===s?s=Object.getOwnPropertyDescriptor(t,o):s;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)l=Reflect.decorate(e,t,o,s);else for(var c=e.length-1;c>=0;c--)(r=e[c])&&(l=(a<3?r(l):a>3?r(t,o,l):r(t,o))||l);return a>3&&l&&Object.defineProperty(t,o,l),l}"function"==typeof SuppressedError&&SuppressedError;const t=globalThis,o=t.ShadowRoot&&(void 0===t.ShadyCSS||t.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s=Symbol(),r=new WeakMap;let a=class n{constructor(e,t,o){if(this._$cssResult$=!0,o!==s)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const t=this.t;if(o&&void 0===e){const o=void 0!==t&&1===t.length;o&&(e=r.get(t)),void 0===e&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),o&&r.set(t,e))}return e}toString(){return this.cssText}};const l=(e,...t)=>{const o=1===e.length?e[0]:t.reduce((t,o,s)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(o)+e[s+1],e[0]);return new a(o,e,s)},c=o?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t="";for(const o of e.cssRules)t+=o.cssText;return(e=>new a("string"==typeof e?e:e+"",void 0,s))(t)})(e):e,{is:d,defineProperty:h,getOwnPropertyDescriptor:u,getOwnPropertyNames:p,getOwnPropertySymbols:f,getPrototypeOf:_}=Object,m=globalThis,g=m.trustedTypes,v=g?g.emptyScript:"",b=m.reactiveElementPolyfillSupport,$=(e,t)=>e,x={toAttribute(e,t){switch(t){case Boolean:e=e?v:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e)}return e},fromAttribute(e,t){let o=e;switch(t){case Boolean:o=null!==e;break;case Number:o=null===e?null:Number(e);break;case Object:case Array:try{o=JSON.parse(e)}catch(e){o=null}}return o}},w=(e,t)=>!d(e,t),C={attribute:!0,type:String,converter:x,reflect:!1,useDefault:!1,hasChanged:w};Symbol.metadata??=Symbol("metadata"),m.litPropertyMetadata??=new WeakMap;let A=class y extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=C){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const o=Symbol(),s=this.getPropertyDescriptor(e,o,t);void 0!==s&&h(this.prototype,e,s)}}static getPropertyDescriptor(e,t,o){const{get:s,set:r}=u(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:s,set(t){const a=s?.call(this);r?.call(this,t),this.requestUpdate(e,a,o)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??C}static _$Ei(){if(this.hasOwnProperty($("elementProperties")))return;const e=_(this);e.finalize(),void 0!==e.l&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty($("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty($("properties"))){const e=this.properties,t=[...p(e),...f(e)];for(const o of t)this.createProperty(o,e[o])}const e=this[Symbol.metadata];if(null!==e){const t=litPropertyMetadata.get(e);if(void 0!==t)for(const[e,o]of t)this.elementProperties.set(e,o)}this._$Eh=new Map;for(const[e,t]of this.elementProperties){const o=this._$Eu(e,t);void 0!==o&&this._$Eh.set(o,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const o=new Set(e.flat(1/0).reverse());for(const e of o)t.unshift(c(e))}else void 0!==e&&t.push(c(e));return t}static _$Eu(e,t){const o=t.attribute;return!1===o?void 0:"string"==typeof o?o:"string"==typeof e?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),void 0!==this.renderRoot&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const o of t.keys())this.hasOwnProperty(o)&&(e.set(o,this[o]),delete this[o]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((e,s)=>{if(o)e.adoptedStyleSheets=s.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const o of s){const s=document.createElement("style"),r=t.litNonce;void 0!==r&&s.setAttribute("nonce",r),s.textContent=o.cssText,e.appendChild(s)}})(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,o){this._$AK(e,o)}_$ET(e,t){const o=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,o);if(void 0!==s&&!0===o.reflect){const r=(void 0!==o.converter?.toAttribute?o.converter:x).toAttribute(t,o.type);this._$Em=e,null==r?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(e,t){const o=this.constructor,s=o._$Eh.get(e);if(void 0!==s&&this._$Em!==s){const e=o.getPropertyOptions(s),r="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==e.converter?.fromAttribute?e.converter:x;this._$Em=s;const a=r.fromAttribute(t,e.type);this[s]=a??this._$Ej?.get(s)??a,this._$Em=null}}requestUpdate(e,t,o,s=!1,r){if(void 0!==e){const a=this.constructor;if(!1===s&&(r=this[e]),o??=a.getPropertyOptions(e),!((o.hasChanged??w)(r,t)||o.useDefault&&o.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,o))))return;this.C(e,t,o)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:o,reflect:s,wrapped:r},a){o&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==r||void 0!==a)||(this._$AL.has(e)||(this.hasUpdated||o||(t=void 0),this._$AL.set(e,t)),!0===s&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const e=this.scheduleUpdate();return null!=e&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[t,o]of e){const{wrapped:e}=o,s=this[t];!0!==e||this._$AL.has(t)||void 0===s||this.C(t,void 0,o,s)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};A.elementStyles=[],A.shadowRootOptions={mode:"open"},A[$("elementProperties")]=new Map,A[$("finalized")]=new Map,b?.({ReactiveElement:A}),(m.reactiveElementVersions??=[]).push("2.1.2");const M=globalThis,E=e=>e,O=M.trustedTypes,P=O?O.createPolicy("lit-html",{createHTML:e=>e}):void 0,U="$lit$",j=`lit$${Math.random().toFixed(9).slice(2)}$`,T="?"+j,N=`<${T}>`,V=document,B=()=>V.createComment(""),D=e=>null===e||"object"!=typeof e&&"function"!=typeof e,F=Array.isArray,K="[ \t\n\f\r]",W=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,q=/-->/g,G=/>/g,J=RegExp(`>|${K}(?:([^\\s"'>=/]+)(${K}*=${K}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),X=/'/g,Y=/"/g,Q=/^(?:script|style|textarea|title)$/i,ee=e=>(t,...o)=>({_$litType$:e,strings:t,values:o}),te=ee(1),ie=ee(2),oe=Symbol.for("lit-noChange"),ne=Symbol.for("lit-nothing"),se=new WeakMap,re=V.createTreeWalker(V,129);function ae(e,t){if(!F(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==P?P.createHTML(t):t}const le=(e,t)=>{const o=e.length-1,s=[];let r,a=2===t?"<svg>":3===t?"<math>":"",l=W;for(let t=0;t<o;t++){const o=e[t];let c,d,h=-1,u=0;for(;u<o.length&&(l.lastIndex=u,d=l.exec(o),null!==d);)u=l.lastIndex,l===W?"!--"===d[1]?l=q:void 0!==d[1]?l=G:void 0!==d[2]?(Q.test(d[2])&&(r=RegExp("</"+d[2],"g")),l=J):void 0!==d[3]&&(l=J):l===J?">"===d[0]?(l=r??W,h=-1):void 0===d[1]?h=-2:(h=l.lastIndex-d[2].length,c=d[1],l=void 0===d[3]?J:'"'===d[3]?Y:X):l===Y||l===X?l=J:l===q||l===G?l=W:(l=J,r=void 0);const p=l===J&&e[t+1].startsWith("/>")?" ":"";a+=l===W?o+N:h>=0?(s.push(c),o.slice(0,h)+U+o.slice(h)+j+p):o+j+(-2===h?t:p)}return[ae(e,a+(e[o]||"<?>")+(2===t?"</svg>":3===t?"</math>":"")),s]};class S{constructor({strings:e,_$litType$:t},o){let s;this.parts=[];let r=0,a=0;const l=e.length-1,c=this.parts,[d,h]=le(e,t);if(this.el=S.createElement(d,o),re.currentNode=this.el.content,2===t||3===t){const e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;null!==(s=re.nextNode())&&c.length<l;){if(1===s.nodeType){if(s.hasAttributes())for(const e of s.getAttributeNames())if(e.endsWith(U)){const t=h[a++],o=s.getAttribute(e).split(j),l=/([.?@])?(.*)/.exec(t);c.push({type:1,index:r,name:l[2],strings:o,ctor:"."===l[1]?I:"?"===l[1]?L:"@"===l[1]?z:H}),s.removeAttribute(e)}else e.startsWith(j)&&(c.push({type:6,index:r}),s.removeAttribute(e));if(Q.test(s.tagName)){const e=s.textContent.split(j),t=e.length-1;if(t>0){s.textContent=O?O.emptyScript:"";for(let o=0;o<t;o++)s.append(e[o],B()),re.nextNode(),c.push({type:2,index:++r});s.append(e[t],B())}}}else if(8===s.nodeType)if(s.data===T)c.push({type:2,index:r});else{let e=-1;for(;-1!==(e=s.data.indexOf(j,e+1));)c.push({type:7,index:r}),e+=j.length-1}r++}}static createElement(e,t){const o=V.createElement("template");return o.innerHTML=e,o}}function ce(e,t,o=e,s){if(t===oe)return t;let r=void 0!==s?o._$Co?.[s]:o._$Cl;const a=D(t)?void 0:t._$litDirective$;return r?.constructor!==a&&(r?._$AO?.(!1),void 0===a?r=void 0:(r=new a(e),r._$AT(e,o,s)),void 0!==s?(o._$Co??=[])[s]=r:o._$Cl=r),void 0!==r&&(t=ce(e,r._$AS(e,t.values),r,s)),t}class R{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:o}=this._$AD,s=(e?.creationScope??V).importNode(t,!0);re.currentNode=s;let r=re.nextNode(),a=0,l=0,c=o[0];for(;void 0!==c;){if(a===c.index){let t;2===c.type?t=new k(r,r.nextSibling,this,e):1===c.type?t=new c.ctor(r,c.name,c.strings,this,e):6===c.type&&(t=new Z(r,this,e)),this._$AV.push(t),c=o[++l]}a!==c?.index&&(r=re.nextNode(),a++)}return re.currentNode=V,s}p(e){let t=0;for(const o of this._$AV)void 0!==o&&(void 0!==o.strings?(o._$AI(e,o,t),t+=o.strings.length-2):o._$AI(e[t])),t++}}class k{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,o,s){this.type=2,this._$AH=ne,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=o,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return void 0!==t&&11===e?.nodeType&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=ce(this,e,t),D(e)?e===ne||null==e||""===e?(this._$AH!==ne&&this._$AR(),this._$AH=ne):e!==this._$AH&&e!==oe&&this._(e):void 0!==e._$litType$?this.$(e):void 0!==e.nodeType?this.T(e):(e=>F(e)||"function"==typeof e?.[Symbol.iterator])(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==ne&&D(this._$AH)?this._$AA.nextSibling.data=e:this.T(V.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:o}=e,s="number"==typeof o?this._$AC(e):(void 0===o.el&&(o.el=S.createElement(ae(o.h,o.h[0]),this.options)),o);if(this._$AH?._$AD===s)this._$AH.p(t);else{const e=new R(s,this),o=e.u(this.options);e.p(t),this.T(o),this._$AH=e}}_$AC(e){let t=se.get(e.strings);return void 0===t&&se.set(e.strings,t=new S(e)),t}k(e){F(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let o,s=0;for(const r of e)s===t.length?t.push(o=new k(this.O(B()),this.O(B()),this,this.options)):o=t[s],o._$AI(r),s++;s<t.length&&(this._$AR(o&&o._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const t=E(e).nextSibling;E(e).remove(),e=t}}setConnected(e){void 0===this._$AM&&(this._$Cv=e,this._$AP?.(e))}}class H{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,o,s,r){this.type=1,this._$AH=ne,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=r,o.length>2||""!==o[0]||""!==o[1]?(this._$AH=Array(o.length-1).fill(new String),this.strings=o):this._$AH=ne}_$AI(e,t=this,o,s){const r=this.strings;let a=!1;if(void 0===r)e=ce(this,e,t,0),a=!D(e)||e!==this._$AH&&e!==oe,a&&(this._$AH=e);else{const s=e;let l,c;for(e=r[0],l=0;l<r.length-1;l++)c=ce(this,s[o+l],t,l),c===oe&&(c=this._$AH[l]),a||=!D(c)||c!==this._$AH[l],c===ne?e=ne:e!==ne&&(e+=(c??"")+r[l+1]),this._$AH[l]=c}a&&!s&&this.j(e)}j(e){e===ne?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class I extends H{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===ne?void 0:e}}class L extends H{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==ne)}}class z extends H{constructor(e,t,o,s,r){super(e,t,o,s,r),this.type=5}_$AI(e,t=this){if((e=ce(this,e,t,0)??ne)===oe)return;const o=this._$AH,s=e===ne&&o!==ne||e.capture!==o.capture||e.once!==o.once||e.passive!==o.passive,r=e!==ne&&(o===ne||s);s&&this.element.removeEventListener(this.name,this,o),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class Z{constructor(e,t,o){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=o}get _$AU(){return this._$AM._$AU}_$AI(e){ce(this,e)}}const de=M.litHtmlPolyfillSupport;de?.(S,k),(M.litHtmlVersions??=[]).push("3.3.3");const he=globalThis;class i extends A{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,t,o)=>{const s=o?.renderBefore??t;let r=s._$litPart$;if(void 0===r){const e=o?.renderBefore??null;s._$litPart$=r=new k(t.insertBefore(B(),e),e,void 0,o??{})}return r._$AI(e),r})(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return oe}}i._$litElement$=!0,i.finalized=!0,he.litElementHydrateSupport?.({LitElement:i});const ue=he.litElementPolyfillSupport;ue?.({LitElement:i}),(he.litElementVersions??=[]).push("4.2.2");const pe={attribute:!0,type:String,converter:x,reflect:!1,hasChanged:w},fe=(e=pe,t,o)=>{const{kind:s,metadata:r}=o;let a=globalThis.litPropertyMetadata.get(r);if(void 0===a&&globalThis.litPropertyMetadata.set(r,a=new Map),"setter"===s&&((e=Object.create(e)).wrapped=!0),a.set(o.name,e),"accessor"===s){const{name:s}=o;return{set(o){const r=t.get.call(this);t.set.call(this,o),this.requestUpdate(s,r,e,!0,o)},init(t){return void 0!==t&&this.C(s,void 0,e,t),t}}}if("setter"===s){const{name:s}=o;return function(o){const r=this[s];t.call(this,o),this.requestUpdate(s,r,e,!0,o)}}throw Error("Unsupported decorator location: "+s)};function _e(e){return(t,o)=>"object"==typeof o?fe(e,t,o):((e,t,o)=>{const s=t.hasOwnProperty(o);return t.constructor.createProperty(o,e),s?Object.getOwnPropertyDescriptor(t,o):void 0})(e,t,o)}function me(e){return _e({...e,state:!0,attribute:!1})}const ge="maico_kwl",ve=new Set(["unavailable","unknown"]),ye={"°C":{"°C":e=>e,"°F":e=>5*(e-32)/9,K:e=>e-273.15},d:{d:e=>e,w:e=>7*e,h:e=>e/24,min:e=>e/1440,s:e=>e/86400,ms:e=>e/864e5},"m³/h":{"m³/h":e=>e,"m³/min":e=>60*e,"m³/s":e=>3600*e,"L/h":e=>e/1e3,"L/min":e=>60*e/1e3,"L/s":e=>3600*e/1e3,"mL/s":e=>3600*e/1e6,"ft³/min":e=>1.699011*e,"gal/min":e=>.227125*e}},be=new WeakMap;function $e(e){let t=be.get(e.entities);if(!t){t=new Map;for(const o of Object.values(e.entities))o.platform===ge&&o.device_id&&o.translation_key&&(t.has(o.device_id)||t.set(o.device_id,new Map),t.get(o.device_id).set(o.translation_key,o.entity_id));be.set(e.entities,t)}return t}function xe(e){return[...$e(e).keys()]}class KwlDevice{constructor(e,t){this._hass=e,this.deviceId=t,this._entityIds=$e(e).get(t)??new Map}get entityIds(){return[...this._entityIds.values()]}get name(){const e=this._hass.devices[this.deviceId];return e?.name_by_user||e?.name||"Maico KWL"}entityId(e){return this._entityIds.get(e)}has(e){return void 0!==this.stateObj(e)}stateObj(e){const t=this._entityIds.get(e),o=t?this._hass.states[t]:void 0;return o&&!ve.has(o.state)?o:void 0}rawStateObj(e){const t=this._entityIds.get(e);return t?this._hass.states[t]:void 0}state(e){return this.stateObj(e)?.state}number(e){const t=Number(this.state(e));return void 0===this.state(e)||Number.isNaN(t)?void 0:t}numberIn(e,t){const o=this.number(e);if(void 0===o)return;const s=this.attribute(e,"unit_of_measurement");if(void 0===s)return o;const r=ye[t][s];return r?r(o):void 0}isOn(e){const t=this.state(e);return void 0===t?void 0:"on"===t}attribute(e,t){return this.stateObj(e)?.attributes[t]}format(e){const t=this.stateObj(e);return t?this._hass.formatEntityState(t):void 0}present(e){return e.filter(e=>this.has(e))}}const we={en:{card_name:"Maico KWL",card_description:"Airflow, temperatures and controls of a Maico ventilation unit.",no_device:"No Maico KWL unit found.",device_missing:"The selected unit no longer exists.",editor_device:"Unit",editor_hide_controls:"Hide controls",editor_hide_levels:"Hide ventilation levels",editor_hide_modes:"Hide operating modes",editor_disable_more_info:"Don't open entity dialogs",mode_off:"Off",mode_manual:"Manual",mode_auto_time:"Auto time",mode_auto_sensor:"Auto sensor",mode_eco_supply_air:"Eco supply air",mode_eco_exhaust_air:"Eco exhaust air",group_airflow:"Airflow",group_room:"Room",group_controls:"Controls",group_filters:"Filters",group_status:"Status",outdoor_air:"Outdoor air",supply_air:"Supply air",extract_air:"Extract air",exhaust_air:"Exhaust air",bypass_open:"Bypass open",bypass_closed:"Bypass closed",heat_recovery:"Heat recovery",fan_off:"off",ptc_heater:"PTC heater",tile_room:"Room",tile_humidity:"Humidity",tile_air_quality:"Air quality",tile_heat_recovery:"Heat recovery",bus_badge:"BUS",from_source:"from {name}",bus_stale:"no value for {minutes} min",no_value:"no value",sub_extract_air:"extract air",sub_external_sensor:"external sensor",air_good:"good",air_moderate:"moderate",air_poor:"poor",absolute_humidity_extract:"Absolute humidity of the extract air",energy_today:"{value} today",tile_power:"Power",tile_performance_factor:"Annual performance factor",cop_extra:"COP {value}",cop_title:"Coefficient of performance: recovered heat per watt of electricity",spi_title:"Specific fan power: electricity per m³ of air",power_heating:"A heater is on: SPI and COP paused",performance_factor_year:"{year}",performance_factor_today:"{year} · today {value}",energy_title:"Energy today",energy_recovered:"Heat recovered",energy_ventilation:"Electricity ventilation",energy_heating:"Electricity heating",energy_factor:"Factor {value}",ventilation_level:"Ventilation level",operating_mode:"Operating mode",boost:"Boost",season:"Season",level_off:"Off",level_humidity_protection:"Humidity",level_reduced:"Reduced",level_nominal:"Nominal",level_intensive:"Intensive",level_auto_hint:"Level is chosen by {mode}",level_off_hint:"The unit is off",level_boost_hint:"Boost is running",level_running:"Running: {level}",level_override_hint:"A tap overrides {mode} for {minutes} min",level_override_hint_plain:"A tap overrides {mode} for a while",filter_device:"Device filter",filter_outdoor:"Outdoor filter",filter_room:"Room filter",filter_days:"{days} days",filter_due:"due",filter_next_change:"Next change on {date}",notices_one:"1 notice",notices_many:"{count} notices",faults_one:"Fault",faults_many:"{count} faults"},de:{card_name:"Maico KWL",card_description:"Luftströme, Temperaturen und Bedienung eines Maico-Lüftungsgeräts.",no_device:"Kein Maico-KWL-Gerät gefunden.",device_missing:"Das gewählte Gerät gibt es nicht mehr.",editor_device:"Gerät",editor_hide_controls:"Bedienelemente ausblenden",editor_hide_levels:"Lüftungsstufen ausblenden",editor_hide_modes:"Betriebsarten ausblenden",editor_disable_more_info:"Keine Entitätsdialoge öffnen",mode_off:"Aus",mode_manual:"Manuell",mode_auto_time:"Auto Zeit",mode_auto_sensor:"Auto Sensor",mode_eco_supply_air:"Eco Zuluft",mode_eco_exhaust_air:"Eco Abluft",group_airflow:"Luftstrom",group_room:"Raum",group_controls:"Bedienung",group_filters:"Filter",group_status:"Status",outdoor_air:"Außenluft",supply_air:"Zuluft",extract_air:"Abluft",exhaust_air:"Fortluft",bypass_open:"Bypass offen",bypass_closed:"Bypass zu",heat_recovery:"Rückgewinnung",fan_off:"aus",ptc_heater:"PTC-Heizregister",tile_room:"Raum",tile_humidity:"Feuchte",tile_air_quality:"Luftgüte",tile_heat_recovery:"Rückgewinnung",bus_badge:"BUS",from_source:"von {name}",bus_stale:"seit {minutes} min kein Wert",no_value:"kein Wert",sub_extract_air:"Abluft",sub_external_sensor:"externer Fühler",air_good:"gut",air_moderate:"mäßig",air_poor:"schlecht",absolute_humidity_extract:"Absolute Feuchte Abluft",energy_today:"heute {value}",tile_power:"Stromaufnahme",tile_performance_factor:"Jahresarbeitszahl",cop_extra:"COP {value}",cop_title:"Leistungszahl: zurückgewonnene Wärme je Watt Strom",spi_title:"Spezifische Ventilatorleistung: Strom je m³ Luft",power_heating:"Heizung aktiv: SPI und COP pausiert",performance_factor_year:"{year}",performance_factor_today:"{year} · heute {value}",energy_title:"Energie heute",energy_recovered:"Wärme zurückgewonnen",energy_ventilation:"Strom Lüftung",energy_heating:"Strom Heizung",energy_factor:"Faktor {value}",ventilation_level:"Lüftungsstufe",operating_mode:"Betriebsart",boost:"Stoßlüftung",season:"Jahreszeit",level_off:"Aus",level_humidity_protection:"Feuchte",level_reduced:"Reduziert",level_nominal:"Nenn",level_intensive:"Intensiv",level_auto_hint:"Stufe wird von {mode} gewählt",level_off_hint:"Das Gerät ist aus",level_boost_hint:"Stoßlüftung läuft",level_running:"Läuft: {level}",level_override_hint:"Antippen übersteuert {mode} für {minutes} min",level_override_hint_plain:"Antippen übersteuert {mode} vorübergehend",filter_device:"Gerätefilter",filter_outdoor:"Außenluftfilter",filter_room:"Raumfilter",filter_days:"{days} Tage",filter_due:"fällig",filter_next_change:"Nächster Wechsel am {date}",notices_one:"1 Hinweis",notices_many:"{count} Hinweise",faults_one:"Störung",faults_many:"{count} Störungen"}};function ke(e,t,o={}){const s=(e?.locale?.language??e?.language??"en").split("-")[0];return(s in we?we[s]:we.en)[t].replace(/\{(\w+)\}/g,(e,t)=>t in o?String(o[t]):e)}function Ce(e){const t=navigator.language.split("-")[0];return(t in we?we[t]:we.en)[e]}const Ae=["mode","boost","season","level"],Se=["off","humidity_protection","reduced","nominal","intensive"],Me=["off","manual","auto_time","auto_sensor","eco_supply_air","eco_exhaust_air"],Ee={mode:"operating_mode",boost:"boost",season:"season",level:"ventilation_level"},Le={device_id:"editor_device",hide_controls:"editor_hide_controls",hide_levels:"editor_hide_levels",hide_modes:"editor_hide_modes",disable_more_info:"editor_disable_more_info"};function Oe(e,t,o){const s=e[t];if(null==s)return[];if(!Array.isArray(s)||s.some(e=>!o.includes(e)))throw new Error(`Invalid configuration: ${t} must be a list of ${o.join(", ")}, got ${JSON.stringify(s)}.`);return s}function Ie(e){if("object"!=typeof e||null===e||Array.isArray(e))throw new Error("Invalid configuration: expected an object.");Oe(e,"hide_controls",Ae),Oe(e,"hide_levels",Se),Oe(e,"hide_modes",Me);const{disable_more_info:t}=e;if(null!=t&&"boolean"!=typeof t)throw new Error(`Invalid configuration: disable_more_info must be true or false, got ${JSON.stringify(t)}.`);if(void 0===e.device_id||null===e.device_id)return e;if("string"!=typeof e.device_id)throw new Error(`Invalid configuration: device_id must be the id of a Maico KWL unit, got ${JSON.stringify(e.device_id)}.`);if(""===e.device_id.trim()){const{device_id:t,...o}=e;return o}return e}function He(e){const t=(t,o)=>new Set(e?Oe(e,t,o):[]);return{controls:t("hide_controls",Ae),levels:t("hide_levels",Se),modes:t("hide_modes",Me)}}const Pe=(e,t)=>({select:{multiple:!0,mode:"list",options:e.map(e=>({value:e,label:Ce(t(e))}))}});var ze="M20.79,13.95L18.46,14.57L16.46,13.44V10.56L18.46,9.43L20.79,10.05L21.31,8.12L19.54,7.65L20,5.88L18.07,5.36L17.45,7.69L15.45,8.82L13,7.38V5.12L14.71,3.41L13.29,2L12,3.29L10.71,2L9.29,3.41L11,5.12V7.38L8.5,8.82L6.5,7.69L5.92,5.36L4,5.88L4.47,7.65L2.7,8.12L3.22,10.05L5.55,9.43L7.55,10.56V13.45L5.55,14.58L3.22,13.96L2.7,15.89L4.47,16.36L4,18.12L5.93,18.64L6.55,16.31L8.55,15.18L11,16.62V18.88L9.29,20.59L10.71,22L12,20.71L13.29,22L14.7,20.59L13,18.88V16.62L15.5,15.17L17.5,16.3L18.12,18.63L20,18.12L19.53,16.35L21.3,15.88L20.79,13.95M9.5,10.56L12,9.11L14.5,10.56V13.44L12,14.89L9.5,13.44V10.56Z",Ue="M3.55 19.09L4.96 20.5L6.76 18.71L5.34 17.29M12 6C8.69 6 6 8.69 6 12S8.69 18 12 18 18 15.31 18 12C18 8.68 15.31 6 12 6M20 13H23V11H20M17.24 18.71L19.04 20.5L20.45 19.09L18.66 17.29M20.45 5L19.04 3.6L17.24 5.39L18.66 6.81M13 1H11V4H13M6.76 5.39L4.96 3.6L3.55 5L5.34 6.81L6.76 5.39M1 13H4V11H1M13 20H11V23H13";const je="temp_air_intake",Te="temp_supply_air",Re="temp_extract_air",Ne="temp_exhaust_air",Ve="airflow_supply",Be="airflow_exhaust",De="fan_speed_supply",Fe="fan_speed_exhaust",Ke="fan_supply_active",We="fan_exhaust_active",qe="summer_bypass_open",Ge="ptc_heater_active",Ze="heat_recovery_efficiency",Je="heat_recovery_power",Xe="heat_recovery_energy",Ye="specific_fan_power",Qe="coefficient_of_performance",et="ventilation_energy",tt="heating_energy",it="annual_performance_factor",ot="room_temp_source",nt="temp_room",st="temp_room_external",rt="room_temp_bus_sent",at="humidity_exhaust",lt="absolute_humidity_extract",ct="humidity_bus_sent",dt="air_quality_bus_sent",ht="operating_mode",ut="ventilation_level",pt="current_vent_level",ft="boost_ventilation",_t="off_lock",mt="vent_level_duration",gt="season",vt="filter_remaining_device",yt="filter_remaining_outdoor",bt="filter_remaining_room",$t="filter_runtime_device",xt="filter_runtime_outdoor",wt="filter_runtime_room",kt="filter_next_change",Ct="fault_code",At="notice_code",St=["humidity_sensor_1","humidity_sensor_2","humidity_sensor_3","humidity_sensor_4","enocean_humidity_id0","enocean_humidity_id1","enocean_humidity_id2","enocean_humidity_id3","enocean_humidity_id4","enocean_humidity_id5","enocean_humidity_id6","enocean_humidity_id7"],Mt=["co2_sensor_1","co2_sensor_2","co2_sensor_3","co2_sensor_4","enocean_co2_id0","enocean_co2_id1","enocean_co2_id2","enocean_co2_id3","enocean_co2_id4","enocean_co2_id5","enocean_co2_id6","enocean_co2_id7"],Et=["voc_sensor_1","voc_sensor_2","voc_sensor_3","voc_sensor_4","enocean_voc_id0","enocean_voc_id1","enocean_voc_id2","enocean_voc_id3","enocean_voc_id4","enocean_voc_id5","enocean_voc_id6","enocean_voc_id7"],Lt={off:"M12.5,2C9.64,2 8.57,4.55 9.29,7.47L15,13.16C15.87,13.37 16.81,13.81 17.28,14.73C18.46,17.1 22.03,17 22.03,12.5C22.03,8.92 18.05,8.13 14.35,10.13C14.03,9.73 13.61,9.42 13.13,9.22C13.32,8.29 13.76,7.24 14.75,6.75C17.11,5.57 17,2 12.5,2M3.28,4L2,5.27L4.47,7.73C3.22,7.74 2,8.87 2,11.5C2,15.07 5.96,15.85 9.65,13.87C9.97,14.27 10.4,14.59 10.89,14.79C10.69,15.71 10.25,16.75 9.27,17.24C6.91,18.42 7,22 11.5,22C13.8,22 14.94,20.36 14.94,18.21L18.73,22L20,20.72L3.28,4Z",humidity_protection:"M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0,0 18,14C18,10 12,3.25 12,3.25M14.47,9.97L15.53,11.03L9.53,17.03L8.47,15.97M9.75,10A1.25,1.25 0 0,1 11,11.25A1.25,1.25 0 0,1 9.75,12.5A1.25,1.25 0 0,1 8.5,11.25A1.25,1.25 0 0,1 9.75,10M14.25,14.5A1.25,1.25 0 0,1 15.5,15.75A1.25,1.25 0 0,1 14.25,17A1.25,1.25 0 0,1 13,15.75A1.25,1.25 0 0,1 14.25,14.5Z",reduced:"M13 19C13 17.59 13.5 16.3 14.3 15.28C14.17 14.97 14.03 14.65 13.86 14.34C14.26 14 14.57 13.59 14.77 13.11C15.26 13.21 15.78 13.39 16.25 13.67C17.07 13.25 18 13 19 13C20.05 13 21.03 13.27 21.89 13.74C21.95 13.37 22 12.96 22 12.5C22 8.92 18.03 8.13 14.33 10.13C14 9.73 13.59 9.42 13.11 9.22C13.3 8.29 13.74 7.24 14.73 6.75C17.09 5.57 17 2 12.5 2C8.93 2 8.14 5.96 10.13 9.65C9.72 9.97 9.4 10.39 9.21 10.87C8.28 10.68 7.23 10.25 6.73 9.26C5.56 6.89 2 7 2 11.5C2 15.07 5.95 15.85 9.64 13.87C9.96 14.27 10.39 14.59 10.88 14.79C10.68 15.71 10.24 16.75 9.26 17.24C6.9 18.42 7 22 11.5 22C12.31 22 13 21.78 13.5 21.41C13.19 20.67 13 19.86 13 19M12 13C11.43 13 11 12.55 11 12S11.43 11 12 11C12.54 11 13 11.45 13 12S12.54 13 12 13M17 15V17H18V23H20V15H17Z",nominal:"M13 19C13 17.59 13.5 16.3 14.3 15.28C14.17 14.97 14.03 14.65 13.86 14.34C14.26 14 14.57 13.59 14.77 13.11C15.26 13.21 15.78 13.39 16.25 13.67C17.07 13.25 18 13 19 13C20.05 13 21.03 13.27 21.89 13.74C21.95 13.37 22 12.96 22 12.5C22 8.92 18.03 8.13 14.33 10.13C14 9.73 13.59 9.42 13.11 9.22C13.3 8.29 13.74 7.24 14.73 6.75C17.09 5.57 17 2 12.5 2C8.93 2 8.14 5.96 10.13 9.65C9.72 9.97 9.4 10.39 9.21 10.87C8.28 10.68 7.23 10.25 6.73 9.26C5.56 6.89 2 7 2 11.5C2 15.07 5.95 15.85 9.64 13.87C9.96 14.27 10.39 14.59 10.88 14.79C10.68 15.71 10.24 16.75 9.26 17.24C6.9 18.42 7 22 11.5 22C12.31 22 13 21.78 13.5 21.41C13.19 20.67 13 19.86 13 19M12 13C11.43 13 11 12.55 11 12S11.43 11 12 11C12.54 11 13 11.45 13 12S12.54 13 12 13M16 15V17H19V18H18C16.9 18 16 18.9 16 20V23H21V21H18V20H19C20.11 20 21 19.11 21 18V17C21 15.9 20.11 15 19 15H16Z",intensive:"M13 19C13 17.59 13.5 16.3 14.3 15.28C14.17 14.97 14.03 14.65 13.86 14.34C14.26 14 14.57 13.59 14.77 13.11C15.26 13.21 15.78 13.39 16.25 13.67C17.07 13.25 18 13 19 13C20.05 13 21.03 13.27 21.89 13.74C21.95 13.37 22 12.96 22 12.5C22 8.92 18.03 8.13 14.33 10.13C14 9.73 13.59 9.42 13.11 9.22C13.3 8.29 13.74 7.24 14.73 6.75C17.09 5.57 17 2 12.5 2C8.93 2 8.14 5.96 10.13 9.65C9.72 9.97 9.4 10.39 9.21 10.87C8.28 10.68 7.23 10.25 6.73 9.26C5.56 6.89 2 7 2 11.5C2 15.07 5.95 15.85 9.64 13.87C9.96 14.27 10.39 14.59 10.88 14.79C10.68 15.71 10.24 16.75 9.26 17.24C6.9 18.42 7 22 11.5 22C12.31 22 13 21.78 13.5 21.41C13.19 20.67 13 19.86 13 19M12 13C11.43 13 11 12.55 11 12S11.43 11 12 11C12.54 11 13 11.45 13 12S12.54 13 12 13M21 21V20.5C21 19.67 20.33 19 19.5 19C20.33 19 21 18.33 21 17.5V17C21 15.89 20.1 15 19 15H16V17H19V18H17V20H19V21H16V23H19C20.11 23 21 22.11 21 21"},Ot=new Set(["auto_time"]),It=new Set(["auto_sensor"]),Ht=[["filter_device",vt,$t],["filter_outdoor",yt,xt],["filter_room",bt,wt]],Pt={level:e=>e.state(pt)??e.state(ut),mode:e=>e.state(ht),boost:e=>e.state(ft)};function zt(e,t,o,s){const r=e.device.entityId(o);r&&e.change(t,s,()=>e.hass.callService("select","select_option",{entity_id:r,option:s}))}function Ut(e){const{hass:t,device:o}=e,s=(e,o)=>ke(t,e,o),r=o.stateObj(ut),a=Se.filter(t=>!e.hidden.levels.has(t));if(!r||e.hidden.controls.has("level")||!a.length)return ne;const l=o.stateObj(ht),c=e.shown("mode"),d=void 0!==c&&Ot.has(c)&&l?s("level_auto_hint",{mode:t.formatEntityState(l,c)}):"off"===c?s("level_off_hint"):"on"===e.shown("boost")?s("level_boost_hint"):void 0,h=void 0===d&&void 0!==c&&It.has(c)&&l?function(e,t){const o=e.device.number(mt);return void 0!==o&&o>0?ke(e.hass,"level_override_hint",{mode:t,minutes:String(Math.round(o))}):ke(e.hass,"level_override_hint_plain",{mode:t})}(e,t.formatEntityState(l,c)):void 0,u=e.shown("level"),p=e.pending("level"),f=o.isOn(_t)??!1;return te`
    <div class="control levels">
      <div class="control-label" id="kwl-level-label">${s("ventilation_level")}</div>
      <div class=${d?"segments locked":"segments"} role="group" aria-labelledby="kwl-level-label">
        ${a.map(t=>{const o=t===u,r=void 0!==d||"off"===t&&f;return te`<button
            type="button"
            class=${o?p?"segment active pending":"segment active":"segment"}
            aria-pressed=${o?"true":"false"}
            aria-label=${s(`level_${t}`)}
            title=${s(`level_${t}`)}
            ?disabled=${r}
            @click=${()=>zt(e,"level",ut,t)}
          >
            ${e.narrow?te`<svg class="level-icon" viewBox="0 0 24 24" aria-hidden="true">
                  ${ie`<path d=${Lt[t]}></path>`}
                </svg>`:s(`level_${t}`)}
          </button>`})}
      </div>
      ${function(e,t,o){const s=(t,o)=>ke(e.hass,t,o),r=t&&Se.includes(t)?t:void 0,a=[r&&e.hidden.levels.has(r)?s("level_running",{level:s(`level_${r}`)}):r&&e.narrow?s(`level_${r}`):void 0,o].filter(Boolean);return a.length?te`<div class="hint">${a.join(" · ")}</div>`:ne}(e,u,d??h)}
    </div>
  `}function jt(e){const{hass:t,device:o}=e,s=e=>ke(t,e),r=t=>!e.hidden.controls.has(t),a=r("mode")?o.stateObj(ht):void 0,l=r("boost")&&o.has(ft)?o.entityId(ft):void 0,c=r("season")?o.stateObj(gt):void 0;if(!a&&!l&&!c)return ne;const d=e.shown("mode"),h=e.hidden.modes,u=(a?.attributes.options??[]).filter(e=>!h.has(e)||e===d),p="on"===e.shown("boost"),f=["button",p?"active":"",e.pending("boost")?"pending":""].join(" "),_=t=>e.narrow?ne:te`<span>${t}</span>`;return te`
    <div class=${a?"mode-row":"mode-row buttons-only"}>
      ${a?te`<label class="control mode">
            <span class="control-label">${s("operating_mode")}</span>
            <span class="select">
              <select
                class=${e.pending("mode")?"pending":""}
                .value=${d??""}
                @change=${t=>zt(e,"mode",ht,t.target.value)}
              >
                ${u.map(e=>te`<option value=${e} ?selected=${e===d} ?disabled=${h.has(e)}>
                    ${t.formatEntityState(a,e)}
                  </option>`)}
              </select>
              <svg class="chevron" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 10l5 5 5-5"></path>
              </svg>
            </span>
          </label>`:ne}
      ${l?te`<button
            type="button"
            class=${f}
            aria-pressed=${p?"true":"false"}
            aria-label=${s("boost")}
            title=${s("boost")}
            @click=${()=>e.change("boost",p?"off":"on",()=>t.callService("switch",p?"turn_off":"turn_on",{entity_id:l}))}
          >
            <svg viewBox="0 0 18 18" aria-hidden="true" class="stroke-icon">
              <path d="M2 6 H11 A2.5 2.5 0 1 0 8.5 3.5"></path>
              <path d="M2 10 H14 A2.5 2.5 0 1 1 11.5 12.5"></path>
              <path d="M2 14 H7"></path>
            </svg>
            ${_(s("boost"))}
          </button>`:ne}
      ${!c||"summer"!==c.state&&"winter"!==c.state?ne:function(e,t,o){const s=e.hass.formatEntityState(t),r=te`
    <svg viewBox="0 0 24 24" aria-hidden="true" class="fill-icon">
      ${ie`<path d=${"summer"===t.state?Ue:ze}></path>`}
    </svg>
    ${o(s)}
  `,a=e.moreInfo;return a?te`<button type="button" class="button" aria-label=${s} title=${s} @click=${()=>a(gt)}>
        ${r}
      </button>`:te`<div class="button static" role="img" aria-label=${s} title=${s}>${r}</div>`}(e,c,_)}
    </div>
  `}function Tt(e){const{hass:t,device:o}=e,s=(e,o)=>ke(t,e,o),r=Ht.filter(([,e])=>void 0!==o.numberIn(e,"d"));if(!r.length)return ne;const a=function(e,t){const o=t?.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!o)return;const[s,r,a]=o.slice(1).map(Number),l=e.locale?.language??e.language??"en";return new Intl.DateTimeFormat(l,{day:"2-digit",month:"2-digit",year:"numeric"}).format(new Date(s,r-1,a))}(t,o.state(kt))??o.format(kt);return te`
    <div class="filters">
      ${r.map(([t,r,a])=>{const l=Math.max(0,Math.round(o.numberIn(r,"d"))),c=o.number(a),d=c?Math.min(1,l/(30.44*c)):1,h=0===l?"due":l<=14?"soon":"ok",u=te`
            <span class="filter-head">
              <span class="control-label">${s(t)}</span>
              <span class=${`filter-days ${h}`}>
                ${"due"===h?s("filter_due"):s("filter_days",{days:l})}
              </span>
            </span>
            <span class="bar"><span class=${`bar-fill ${h}`} style=${`width: ${100*d}%`}></span></span>
        `,p=e.moreInfo;return p?te`<button type="button" class="filter" @click=${()=>p(r)}>${u}</button>`:te`<div class="filter">${u}</div>`})}
      ${a?te`<div class="hint">${s("filter_next_change",{date:a})}</div>`:ne}
    </div>
  `}const Rt=l`
  .pending {
    animation: kwl-pending 1.2s ease-in-out infinite alternate;
  }
  @keyframes kwl-pending {
    from {
      opacity: 1;
    }
    to {
      opacity: 0.55;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pending {
      animation: none;
      opacity: 0.7;
    }
  }
  .control {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 16px;
  }
  .control-label {
    font-size: 13px;
    font-weight: 500;
    color: var(--secondary-text-color);
  }
  .hint {
    font-size: 12px;
    color: var(--secondary-text-color);
  }
  .segments {
    display: flex;
    gap: 4px;
    padding: 4px;
    border-radius: 12px;
    background: var(--secondary-background-color, #f5f5f5);
  }
  .segment {
    flex: 1 1 0;
    min-width: 0;
    height: 44px;
    padding: 0 4px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 13px;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
  }
  .level-icon {
    width: 22px;
    height: 22px;
    fill: currentColor;
    vertical-align: middle;
  }
  .segment.active {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
  .segment:disabled {
    cursor: default;
  }
  .segments.locked .segment:not(.active),
  .segment:disabled:not(.active) {
    color: var(--secondary-text-color);
    opacity: 0.75;
  }
  .segments.locked .segment.active {
    opacity: 0.7;
  }
  .segment:focus-visible,
  .button:focus-visible,
  .filter:focus-visible,
  select:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .mode-row {
    display: flex;
    align-items: flex-end;
    gap: 8px;
  }
  /* The mode's label holds the space above the row; without it the row does. */
  .buttons-only {
    margin-top: 16px;
  }
  .buttons-only .button {
    flex: 1 1 0;
  }
  .mode {
    flex: 1 1 auto;
    min-width: 0;
  }
  /* Without appearance: none Safari draws its own control and ignores the
     border and background; the arrow is drawn by the card instead. */
  .select {
    position: relative;
    display: flex;
  }
  select {
    flex: 1 1 auto;
    min-width: 0;
    height: 44px;
    padding: 0 36px 0 12px;
    border: 0;
    border-radius: 10px;
    background: var(--secondary-background-color, #f5f5f5);
    color: var(--primary-text-color);
    font: inherit;
    font-size: 14px;
    -webkit-appearance: none;
    appearance: none;
    cursor: pointer;
  }
  .chevron {
    position: absolute;
    top: 50%;
    right: 10px;
    width: 20px;
    height: 20px;
    transform: translateY(-50%);
    fill: none;
    stroke: var(--primary-text-color);
    stroke-width: 2px;
    stroke-linecap: round;
    stroke-linejoin: round;
    pointer-events: none;
  }
  .button {
    display: flex;
    flex-shrink: 0;
    justify-content: center;
    min-width: 44px;
    align-items: center;
    gap: 8px;
    height: 44px;
    padding: 0 16px;
    border: 0;
    border-radius: 10px;
    background: var(--secondary-background-color, #f5f5f5);
    color: var(--primary-text-color);
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    box-sizing: border-box;
  }
  button.button {
    cursor: pointer;
  }
  .button.active {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
  .button svg {
    width: 18px;
    height: 18px;
  }
  .stroke-icon {
    fill: none;
    stroke: currentColor;
    stroke-width: 2px;
    stroke-linecap: round;
  }
  .fill-icon {
    fill: currentColor;
  }
  .filters {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 16px;
  }
  .filter {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--primary-text-color);
    font: inherit;
    text-align: left;
  }
  button.filter {
    cursor: pointer;
  }
  .filter-head {
    display: flex;
    justify-content: space-between;
    font-size: 13px;
  }
  .filter-days.soon,
  .filter-days.due {
    color: var(--kwl-warn-fg);
    font-weight: 500;
  }
  .bar {
    display: block;
    height: 6px;
    border-radius: 3px;
    background: var(--secondary-background-color, #f5f5f5);
    overflow: hidden;
  }
  .bar-fill {
    display: block;
    height: 100%;
    border-radius: 3px;
    background: var(--primary-color);
  }
  .bar-fill.soon,
  .bar-fill.due {
    background: var(--kwl-warn-fg);
  }
`,Nt=[["recovered",Xe],["ventilation",et],["heating",tt]];function Vt(e,t,o){const s=e.locale?.language??e.language??"en";return new Intl.NumberFormat(s,{maximumFractionDigits:o}).format(t)}function Bt(e,t){return`${Vt(e,t,t<10?2:1)} kWh`}function Dt(e,t,o,s){if(!t.entityId(et)||void 0===o?.ventilation)return ne;const r=(t,o)=>ke(e,t,o),a=[];void 0!==o.recovered&&a.push({label:"energy_recovered",key:Xe,value:o.recovered,kind:"recovered"}),a.push({label:"energy_ventilation",key:et,value:o.ventilation,kind:"power"}),void 0!==o.heating&&o.heating>0&&a.push({label:"energy_heating",key:tt,value:o.heating,kind:"heating"});const l=Math.max(...a.map(e=>e.value)),c=function(e){const t=e.attribute(it,"today");return"number"==typeof t?t:void 0}(t);return te`
    <div class="energy">
      <div class="energy-head">
        <span class="control-label">${r("energy_title")}</span>
        ${void 0!==c?te`<span class="hint">${r("energy_factor",{value:Vt(e,c,1)})}</span>`:ne}
      </div>
      ${a.map(t=>{const o=l>0?Math.max(.015,t.value/l):0,a=te`
          <span class="energy-line">
            <span>${r(t.label)}</span>
            <span class="energy-value">${Bt(e,t.value)}</span>
          </span>
          <span class="bar"><span class=${`bar-fill energy-${t.kind}`} style=${`width: ${100*o}%`}></span></span>
        `;return s?te`<button type="button" class="energy-row" @click=${()=>s(t.key)}>${a}</button>`:te`<div class="energy-row">${a}</div>`})}
    </div>
  `}const Ft=l`
  .energy {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 16px;
  }
  .energy-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
  }
  .energy-row {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--primary-text-color);
    font: inherit;
    text-align: left;
  }
  button.energy-row {
    cursor: pointer;
  }
  .energy-row:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .energy-line {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    font-size: 13px;
  }
  .energy-value {
    font-weight: 500;
    white-space: nowrap;
  }
  .bar-fill.energy-recovered {
    background: var(--primary-color);
  }
  .bar-fill.energy-power {
    background: var(--kwl-power);
  }
  .bar-fill.energy-heating {
    background: var(--kwl-heating);
  }
`,Kt=new Set(["bypass_active"]);function Wt(e,t){const o=e.attribute(t,"active");return Array.isArray(o)?o.filter(e=>"string"==typeof e):[]}function qt(e){const{hass:t,device:o}=e,s=function(e,t){const o=[];for(const[s,r]of[["fault",Ct],["notice",At]]){const a=t.stateObj(r);if(a)for(const l of Wt(t,r))"notice"===s&&Kt.has(l)||o.push({kind:s,text:e.formatEntityAttributeValue(a,"active",l)})}return o}(t,o),r=s.filter(e=>"fault"===e.kind).length,a=s.length-r,l=r?1===r?ke(t,"faults_one"):ke(t,"faults_many",{count:r}):1===a?ke(t,"notices_one"):ke(t,"notices_many",{count:a});return te`
    <div class="header">
      <div class="title">${o.name}</div>
      ${s.length?te`<button
            type="button"
            class=${r?"chip fault":"chip notice"}
            aria-expanded=${e.expanded?"true":"false"}
            @click=${e.toggle}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="6.5"></circle>
              <line x1="8" y1="4.5" x2="8" y2="9"></line>
              <line x1="8" y1="11.4" x2="8" y2="11.5"></line>
            </svg>
            ${l}
          </button>`:ne}
    </div>
    ${s.length&&e.expanded?te`<ul class="messages">
          ${s.map(t=>te`<li>
              ${e.moreInfo?te`<button
                    type="button"
                    class=${t.kind}
                    @click=${()=>e.moreInfo("fault"===t.kind?Ct:At)}
                  >
                    ${t.text}
                  </button>`:te`<div class=${t.kind}>${t.text}</div>`}
            </li>`)}
        </ul>`:ne}
  `}const Gt=l`
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 16px 16px 0;
  }
  .title {
    min-width: 0;
    overflow: hidden;
    font-size: 20px;
    font-weight: 400;
    line-height: 28px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .chip {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 12px;
    border: 0;
    border-radius: 16px;
    font: inherit;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
  }
  .chip svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2px;
    stroke-linecap: round;
  }
  .chip.notice {
    background: var(--kwl-warn-bg);
    color: var(--kwl-warn-fg);
  }
  .chip.fault {
    background: var(--kwl-fault-bg);
    color: var(--kwl-fault-fg);
  }
  .chip:focus-visible,
  .messages button:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .messages {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 12px 16px 0;
    padding: 0;
    list-style: none;
  }
  .messages button,
  .messages div {
    box-sizing: border-box;
    width: 100%;
    padding: 8px 12px;
    border: 0;
    border-radius: 8px;
    font: inherit;
    font-size: 13px;
    text-align: left;
  }
  .messages button {
    cursor: pointer;
  }
  .messages .notice {
    background: var(--kwl-warn-bg);
    color: var(--kwl-warn-fg);
  }
  .messages .fault {
    background: var(--kwl-fault-bg);
    color: var(--kwl-fault-fg);
  }
`,Zt=[[-10,"#0d47a1"],[0,"#1976d2"],[10,"#64b5f6"],[20,"#b8b8b8"],[25,"#ffb74d"],[30,"#f57c00"],[35,"#d32f2f"]],Jt=[[-10,"#1e88e5"],[0,"#42a5f5"],[10,"#90caf9"],[20,"#a8a8a8"],[25,"#ffb74d"],[30,"#ff9800"],[35,"#ef5350"]];function Xt(e,t){const o=t?Jt:Zt;if(void 0===e)return function(e){return(e?Jt:Zt)[3][1]}(t);if(e<=o[0][0])return o[0][1];for(let t=1;t<o.length;t++){const[s,r]=o[t],[a,l]=o[t-1];if(e<=s){return`color-mix(in oklab, ${r} ${Math.round((e-a)/(s-a)*100)}%, ${l})`}}return o[o.length-1][1]}function Yt(e,t,o,s=5){return void 0===e||void 0===t?Array.from({length:s},(r,a)=>Xt(a<s/2?e??t:t??e,o)):Array.from({length:s},(r,a)=>Xt(e+(t-e)*a/(s-1),o))}const Qt=62,ei=142,ti=160,ii=260,oi="M96 62 C 128 62, 128 22, 162 22 L 258 22 C 292 22, 292 62, 324 62";const ni=l`
  .schematic {
    display: block;
    width: 100%;
    max-width: 460px;
    margin: 0 auto;
    overflow: visible;
    font-family: inherit;
  }
  .schematic text {
    fill: var(--primary-text-color);
  }
  .schematic .name,
  .schematic .small {
    fill: var(--secondary-text-color);
  }
  .schematic .value,
  .schematic .fan-speed {
    font-weight: 500;
  }
  .exchanger {
    fill: var(--secondary-background-color, #f5f5f5);
    fill-opacity: 0.55;
    stroke: var(--divider-color);
  }
  .exchanger-line {
    stroke: var(--divider-color);
    opacity: 0.6;
  }
  .tube,
  .tube-sheen {
    fill: none;
    stroke-width: 10px;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .tube {
    opacity: 0.32;
  }
  .tube-sheen {
    opacity: 0.45;
  }
  .passage,
  .bypass-closed {
    fill: none;
    stroke: var(--secondary-text-color);
    stroke-width: 2px;
    stroke-dasharray: 3 5;
    opacity: 0.35;
  }
  .bypass-label {
    font-weight: 500;
    fill: var(--secondary-text-color);
  }
  .bypass-label.open {
    fill: var(--primary-text-color);
  }
  .fan-housing {
    fill: var(--card-background-color, #fff);
    stroke: var(--secondary-text-color);
    stroke-width: 1.5px;
  }
  .rotor {
    fill: var(--secondary-text-color);
    transform-box: fill-box;
    transform-origin: center;
  }
  .rotor.spinning {
    animation: kwl-spin linear infinite;
  }
  .ptc rect {
    fill: var(--card-background-color, #fff);
    stroke: var(--secondary-text-color);
    stroke-width: 1.5px;
  }
  .ptc path {
    fill: none;
    stroke: var(--secondary-text-color);
    stroke-width: 1.5px;
    stroke-linejoin: round;
  }
  .ptc.active rect,
  .ptc.active path {
    stroke: #f57c00;
  }
  .sheen {
    animation: kwl-sheen linear infinite;
  }
  .sheen.reverse {
    animation-direction: reverse;
  }
  .clickable {
    cursor: pointer;
    outline: none;
  }
  /* Invisible tap areas: a whole fan or temperature block takes a tap, not
     only its drawn parts, and a finger-wide stroke along the bypass line. */
  .hit-box {
    fill: transparent;
  }
  .hit-area {
    fill: none;
    stroke: transparent;
    stroke-width: 24px;
    pointer-events: stroke;
  }
  .clickable:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  @keyframes kwl-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes kwl-sheen {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(560px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .rotor.spinning,
    .sheen {
      animation: none;
    }
    .sheen-layer {
      display: none;
    }
  }
`;function si(e,t){const o=e.states[t]?.attributes.friendly_name;return"string"==typeof o?o:t}function ri(e,t,o,s,r,a){const l=t.rawStateObj(r),c=l?.attributes.source_entity;if(!l||"unavailable"===l.state||"string"!=typeof c)return;const d=o("from_source",{name:si(e,c)}),h=t.format(r);if(void 0===h)return{label:s,key:r,moreInfo:c,value:o("no_value"),sub:d,bus:{stale:!0}};const u=t.attribute(r,"last_written"),p=u?Math.floor((a-Date.parse(u))/6e4):void 0,f=void 0===p||p>=10;return{label:s,key:r,moreInfo:c,value:h,sub:void 0!==p&&f?o("bus_stale",{minutes:p}):d,bus:{stale:f}}}function ai(e,t,o,s){const r=t.present(s).filter(e=>void 0!==t.number(e));if(!r.length)return;const a=r.reduce((e,o)=>t.number(o)>t.number(e)?o:e),l=t.entityId(a);return{label:o,key:a,moreInfo:l,value:t.format(a),sub:r.length>1?si(e,l):void 0}}function li(e,t,o,s){const r=e.format(o);return void 0===r?void 0:{label:t,key:o,moreInfo:e.entityId(o),value:r,sub:s}}function ci(e,t,o,s){switch(t.state(ot)){case"bus":return ri(e,t,o,"tile_room",rt,s)??li(t,"tile_room",nt);case"external":return li(t,"tile_room",st,o("sub_external_sensor"))??li(t,"tile_room",nt);default:return li(t,"tile_room",nt)}}function di(e,t,o,s){const r=ri(e,t,o,"tile_humidity",ct,s)??ai(e,t,"tile_humidity",St)??li(t,"tile_humidity",at,o("sub_extract_air")),a=t.format(lt);return r&&a&&(r.extra={value:a,title:o("absolute_humidity_extract")}),r}function hi(e,t,o,s){const r=ai(e,t,"tile_air_quality",Mt)??ai(e,t,"tile_air_quality",Et)??ri(e,t,o,"tile_air_quality",dt,s);if(!r)return;const a=t.number(r.key);return void 0!==a&&(r.air=a<=800?"good":a<=1400?"moderate":"poor"),r}function ui(e,t,o,s){const r=li(t,"tile_heat_recovery",Je);if(!r)return;void 0!==s?.recovered&&(r.sub=o("energy_today",{value:Bt(e,s.recovered)}));const a=t.format(Qe);return a&&(r.extra={value:o("cop_extra",{value:a}),title:o("cop_title")}),r}function pi(e,t,o){const s=t.rawStateObj(Ye),r=s?.attributes.power_entity;if(!s||"unavailable"===s.state||"string"!=typeof r)return;const a=e.states[r];if(!a||"unavailable"===a.state||"unknown"===a.state)return;const l={label:"tile_power",key:Ye,moreInfo:r,value:e.formatEntityState(a),external:r},c=t.format(Ye);return c&&(l.extra={value:c,title:o("spi_title")}),!0===s.attributes.heating&&(l.sub=o("power_heating"),l.warn=!0),l}function fi(e,t,o){const s=t.rawStateObj(it);if(!s||"unavailable"===s.state)return;const r=s.attributes.year,a="number"==typeof s.attributes.today?s.attributes.today:void 0;return{label:"tile_performance_factor",key:it,moreInfo:t.entityId(it),value:t.format(it)??o("no_value"),sub:"number"!=typeof r?void 0:void 0===a?o("performance_factor_year",{year:r}):o("performance_factor_today",{year:r,value:Vt(e,a,1)})}}function _i(e,t,o){if(!t.length)return ne;const s=t=>ke(e,t);return te`
    <div class="tiles">
      ${t.map(e=>((e,t)=>o?te`<button class="tile" type="button" @click=${()=>o(e.moreInfo)}>${t}</button>`:te`<div class="tile">${t}</div>`)(e,te`
            <span class="tile-label">
              ${s(e.label)}
              ${e.bus?te`<span class=${e.bus.stale?"badge stale":"badge"}>${s("bus_badge")}</span>`:ne}
            </span>
            <span class="tile-value">
              ${e.air?te`<span class=${`dot air-${e.air}`} title=${s(`air_${e.air}`)}></span>`:ne}
              ${e.value}
              ${e.extra?te`<span class="tile-extra" title=${e.extra.title}>${e.extra.value}</span>`:ne}
            </span>
            ${e.sub?te`<span class=${e.bus?.stale||e.warn?"tile-sub stale":"tile-sub"}>
                  ${e.subIcon?te`<svg class="sub-icon" viewBox="0 0 24 24" aria-hidden="true">
                        ${ie`<path d=${e.subIcon}></path>`}
                      </svg>`:ne}${e.sub}
                </span>`:ne}
          `))}
    </div>
  `}const mi=l`
  .tiles {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-top: 16px;
  }
  .tile {
    display: flex;
    flex-direction: column;
    gap: 2px;
    box-sizing: border-box;
    min-height: 72px;
    padding: 10px 12px;
    border: 0;
    border-radius: 10px;
    background: var(--secondary-background-color, #f5f5f5);
    color: var(--primary-text-color);
    font: inherit;
    text-align: left;
  }
  button.tile {
    cursor: pointer;
  }
  .tile:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .tile-label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: var(--secondary-text-color);
  }
  .tile-value {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 18px;
    font-weight: 500;
  }
  .tile-sub {
    display: -webkit-box;
    overflow: hidden;
    max-width: 100%;
    font-size: 11px;
    line-height: 14px;
    color: var(--secondary-text-color);
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow-wrap: anywhere;
  }
  .tile-extra {
    font-size: 13px;
    font-weight: 400;
    color: var(--secondary-text-color);
    white-space: nowrap;
  }
  .sub-icon {
    width: 14px;
    height: 14px;
    margin-right: 4px;
    fill: currentColor;
    vertical-align: -2px;
  }
  .badge {
    padding: 1px 6px;
    border-radius: 6px;
    background: var(--kwl-bus-bg);
    color: var(--kwl-bus-fg);
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.3px;
  }
  .badge.stale {
    background: var(--kwl-warn-bg);
    color: var(--kwl-warn-fg);
  }
  .tile-sub.stale {
    color: var(--kwl-warn-fg);
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .air-good {
    background: var(--kwl-good);
  }
  .air-moderate {
    background: var(--kwl-moderate);
  }
  .air-poor {
    background: var(--kwl-poor);
  }
`,gi="maico-kwl-card",vi=3e5;class MaicoKwlCard extends i{constructor(){super(...arguments),this._uid=`kwl${Math.random().toString(36).slice(2,10)}`,this._pending=new Map,this._messagesExpanded=!1,this._width=0,this._energyFetchedAt=0,this._watched=[],this._showsBusValues=!1}setConfig(e){(e=Ie(e)).device_id!==this._config?.device_id&&(this._energyToday=void 0,this._energyFetchedAt=0),this._config=e}getCardSize(){const e=this.getBoundingClientRect().height;return e>0?Math.max(1,Math.ceil(e/50)):15}getGridOptions(){return{columns:12,min_columns:9,max_columns:12}}static getConfigForm(){return{schema:[{name:"device_id",selector:{device:{filter:{integration:ge}}}},{name:"hide_controls",selector:Pe(Ae,e=>Ee[e])},{name:"hide_levels",selector:Pe(Se,e=>`level_${e}`)},{name:"hide_modes",selector:Pe(Me,e=>`mode_${e}`)},{name:"disable_more_info",selector:{boolean:{}}}],computeLabel:e=>{const t=Le[e.name];return t?Ce(t):void 0},assertConfig:e=>{Ie(e)}}}static getEntitySuggestion(e,t){const o=e.entities[t];return o?.platform===ge&&o.device_id?{config:{type:`custom:${gi}`,device_id:o.device_id}}:null}static getStubConfig(e){const[t]=xe(e);return t?{device_id:t}:{}}connectedCallback(){super.connectedCallback(),this._clock??=window.setInterval(()=>this._onClock(),6e4),this._resizeObserver??=new ResizeObserver(([e])=>{const t=Math.round(e.contentRect.width);t!==this._width&&requestAnimationFrame(()=>this._width=t)}),this._resizeObserver.observe(this)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._clock),this._clock=void 0,this._resizeObserver?.disconnect();for(const e of[...this._pending.keys()])this._clearPending(e)}willUpdate(e){if(!e.has("hass")||!this._pending.size||!this.hass)return;const t=this._device();if(t)for(const[e,o]of this._pending)Pt[e](t)===o.value&&this._clearPending(e)}shouldUpdate(e){if(!e.has("hass")||e.size>1)return!0;const t=e.get("hass"),o=this.hass;return!t||!o||(t.entities!==o.entities||t.devices!==o.devices||t.language!==o.language||t.locale!==o.locale||t.themes?.darkMode!==o.themes?.darkMode||this._watched.some(e=>t.states[e]!==o.states[e]))}_onClock(){this.hass&&Date.now()-this._energyFetchedAt>vi&&this._fetchEnergyToday(),this._showsBusValues&&this.requestUpdate()}firstUpdated(){const e=Math.round(this.getBoundingClientRect().width);e&&(this._width=e)}updated(e){super.updated(e);(e.has("hass")||e.has("_config"))&&Date.now()-this._energyFetchedAt>vi&&this._fetchEnergyToday()}async _fetchEnergyToday(){this._energyFetchedAt=Date.now();const e=this._energySources();if(!e.length)return void(this._energyToday=void 0);const t=await Promise.all(e.map(async([e,t])=>{try{const o=await this.hass.callWS({type:"recorder/statistic_during_period",statistic_id:t,calendar:{period:"day"},types:["change"]});return[e,"number"==typeof o.change?Math.max(0,o.change):void 0]}catch{return[e,void 0]}})),o={};for(const[e,s]of t)void 0!==s&&(o[e]=s);this._energySourcesKey()===e.map(([,e])=>e).join()&&(this._energyToday=Object.keys(o).length?o:void 0)}_energySources(){const e=this.hass&&this._device();return e?Nt.flatMap(([t,o])=>{const s=e.entityId(o);return s?[[t,s]]:[]}):[]}_energySourcesKey(){return this._energySources().map(([,e])=>e).join()}_clearPending(e,t){const o=this._pending.get(e);!o||t&&o!==t||(window.clearTimeout(o.timer),this._pending.delete(e),this._pending=new Map(this._pending))}_controls(e){return{hass:this.hass,device:e,narrow:this._width>0&&this._width<400,hidden:He(this._config),moreInfo:this._moreInfoFor(e),shown:t=>this._pending.get(t)?.value??Pt[t](e),pending:e=>this._pending.has(e),change:(t,o,s)=>{if(this._clearPending(t),Pt[t](e)===o)return void s().catch(()=>{});const r={value:o,timer:0};r.timer=window.setTimeout(()=>this._clearPending(t,r),35e3),this._pending=new Map(this._pending).set(t,r),s().catch(()=>this._clearPending(t,r))}}}_device(){const e=this._config?.device_id??xe(this.hass)[0];if(e&&this.hass.devices[e])return new KwlDevice(this.hass,e)}render(){if(!this.hass||!this._config)return ne;const e=this._device();if(!e){this._watched=[],this._showsBusValues=!1;const e=this._config.device_id?"device_missing":"no_device";return te`<ha-card><p class="empty">${ke(this.hass,e)}</p></ha-card>`}const t=function(e,t,o,s=Date.now()){const r=(t,o)=>ke(e,t,o);return[ci(e,t,r,s),di(e,t,r,s),hi(e,t,r,s),ui(e,t,r,o),pi(e,t,r),fi(e,t,r)].filter(e=>void 0!==e)}(this.hass,e,this._energyToday),o=t.filter(e=>e.bus&&e.moreInfo).map(e=>e.moreInfo),s=t.filter(e=>e.external).map(e=>e.external);return this._watched=[...e.entityIds,...o,...s],this._showsBusValues=o.length>0,te`
      <ha-card class=${this.hass.themes?.darkMode?"dark":""}>
        ${qt({hass:this.hass,device:e,expanded:this._messagesExpanded,toggle:()=>this._messagesExpanded=!this._messagesExpanded,moreInfo:this._moreInfoFor(e)})}
        <div class="content">
          ${function(e){const{hass:t,device:o,uid:s}=e,r=Math.max(1,e.scale),a=Math.max(12,11*r),l=Math.max(20,17*r),c=Math.max(12,11.5*r),d=Math.max(11,10.5*r),h=Math.max(18,15*r),u=r>1.15,p=Math.max(4,3.2*r),f=176+Math.max(18,1.25*a),_=t.themes?.darkMode??!1,m=e=>ke(t,e),g=o.numberIn(je,"°C"),v=o.numberIn(Te,"°C"),b=o.numberIn(Re,"°C"),$=o.numberIn(Ne,"°C"),x=o.has(qe),w=o.isOn(qe)??!1,C=o.isOn(Ke)??(o.number(Ve)??0)>0,A=o.isOn(We)??(o.number(Be)??0)>0,M=Yt(g,v,_),E=Yt($,b,_),O=Xt(g,_),P=Xt(v,_),U=Xt($,_),j=Xt(b,_),T=w?"M20 62 L96 62 M324 62 L392 62":"M20 62 L392 62",N="M400 142 L28 142",V=e=>`${Math.min(12,Math.max(2,810/Math.max(e??180,1))).toFixed(2)}s`,B=e.moreInfo,D=(e,t,s)=>B&&o.entityId(e)?ie`<g class="clickable" role="button" tabindex="0" aria-label=${s}
          @click=${()=>B(e)}
          @keydown=${t=>{"Enter"!==t.key&&" "!==t.key||(t.preventDefault(),B(e))}}>${t}</g>`:t,F=(e,t,s,r,c,d)=>{const h=o.format(e);if(void 0===h)return ne;const u="left"===r;return D(e,ie`
        <rect class="hit-box" x=${u?16:284} y=${Math.min(c,d)-l}
          width=${120} height=${Math.abs(c-d)+l+6}></rect>
        <text class="name" x=${u?20:400} y=${c} text-anchor=${u?"start":"end"}
          style=${`font-size: ${a}px`}>${t}</text>
        <circle cx=${u?20+p:400-p} cy=${d-.35*l} r=${p}
          style=${`fill: ${s}`}></circle>
        <text class="value" x=${u?26+2*p:394-2*p} y=${d}
          text-anchor=${u?"start":"end"} style=${`font-size: ${l}px`}>${h}</text>
      `,`${t} ${h}`)},K=(e,t,s,r,l,d)=>{const h=1.2*a,u=Math.min(t-15,d-h-c),p=Math.max(t+15,d+4),f=o.number(r),_=f&&f>0?`${(4e3/f).toFixed(2)}s`:"2s",g=s?o.format(r):m("fan_off"),v=s?o.format(l):void 0;return D(r,ie`
        <rect class="hit-box" x=${e-46} y=${u} width="92" height=${p-u}></rect>
        <circle class="fan-housing" cx=${e} cy=${t} r="13"></circle>
        <g class=${s?"rotor spinning":"rotor"} style=${`animation-duration: ${_}`}>
          <circle cx=${e} cy=${t} r="13" fill="none" stroke="none"></circle>
          ${[0,120,240].map(o=>ie`<ellipse cx=${e} cy=${t-6} rx="3" ry="5.5" transform=${`rotate(${o} ${e} ${t})`}></ellipse>`)}
        </g>
        ${g?ie`<text class="fan-speed" x=${e} y=${d-h} text-anchor="middle"
              style=${`font-size: ${c}px`}>${g}</text>`:ne}
        ${v?ie`<text class="small" x=${e} y=${d} text-anchor="middle"
              style=${`font-size: ${a}px`}>${v}</text>`:ne}
      `,`${g??""} ${v??""}`)},W=o.format(Ze);return te`
    <!-- A group, not an img: the children of an img are presentational, and
         its buttons would be hidden from screen readers that follow ARIA. -->
    <svg class="schematic" viewBox="0 -14 420 214" role="group"
      aria-label=${[m("outdoor_air"),m("supply_air"),m("extract_air"),m("exhaust_air")].join(", ")}>
      <defs>
        <linearGradient id=${`${s}-top`} gradientUnits="userSpaceOnUse" x1=${ti} y1="0" x2=${ii} y2="0">
          ${M.map((e,t)=>ie`<stop offset=${t/(M.length-1)} style=${`stop-color: ${e}`}></stop>`)}
        </linearGradient>
        <linearGradient id=${`${s}-bottom`} gradientUnits="userSpaceOnUse" x1=${ti} y1="0" x2=${ii} y2="0">
          ${E.map((e,t)=>ie`<stop offset=${t/(E.length-1)} style=${`stop-color: ${e}`}></stop>`)}
        </linearGradient>
        <linearGradient id=${`${s}-sheen`}>
          <stop offset="0" stop-color="#000"></stop>
          <stop offset="0.5" stop-color="#fff"></stop>
          <stop offset="1" stop-color="#000"></stop>
        </linearGradient>
        <mask id=${`${s}-sheen-right`} maskUnits="userSpaceOnUse" x="0" y="-14" width="420" height="214">
          <rect class="sheen" x="-140" y="-14" width="140" height="214" fill=${`url(#${s}-sheen)`}
            style=${`animation-duration: ${V(o.numberIn(Ve,"m³/h"))}`}></rect>
        </mask>
        <mask id=${`${s}-sheen-left`} maskUnits="userSpaceOnUse" x="0" y="-14" width="420" height="214">
          <rect class="sheen reverse" x="-140" y="-14" width="140" height="214" fill=${`url(#${s}-sheen)`}
            style=${`animation-duration: ${V(o.numberIn(Be,"m³/h"))}`}></rect>
        </mask>
      </defs>

      <rect class="exchanger" x=${ti} y="34" width=${100} height="136" rx="12"></rect>
      <line class="exchanger-line" x1=${ti} y1="34" x2=${ii} y2="170"></line>
      <line class="exchanger-line" x1=${ii} y1="34" x2=${ti} y2="170"></line>

      ${x?D(qe,ie`
              <path class="hit-area" d=${oi}></path>
              <path class=${w?"tube":"bypass-closed"} d=${oi}
                style=${w?`stroke: ${O}`:""}></path>
              <text class=${w?"bypass-label open":"bypass-label"} x="210" y="6" text-anchor="middle"
                style=${`font-size: ${d}px`}>
                ${m(w?"bypass_open":"bypass_closed")}
              </text>`,m(w?"bypass_open":"bypass_closed")):ne}

      <path class="tube" d=${T} stroke=${`url(#${s}-top)`}></path>
      ${w?ie`<path class="passage" d=${"M96 62 L324 62"}></path>`:ne}
      <path class="tube" d=${N} stroke=${`url(#${s}-bottom)`}></path>
      <polygon points="396,57 406,62 396,67" style=${`fill: ${P}`}></polygon>
      <polygon points="24,137 14,142 24,147" style=${`fill: ${U}`}></polygon>

      ${C?ie`<g class="sheen-layer" mask=${`url(#${s}-sheen-right)`}>
            <path class="tube-sheen" d=${T} stroke=${`url(#${s}-top)`}></path>
            ${w?ie`<path class="tube-sheen" d=${oi} style=${`stroke: ${O}`}></path>`:ne}
          </g>`:ne}
      ${A?ie`<g class="sheen-layer" mask=${`url(#${s}-sheen-left)`}>
            <path class="tube-sheen" d=${N} stroke=${`url(#${s}-bottom)`}></path>
          </g>`:ne}

      ${(()=>{if(!o.has(Ge))return ne;const e=o.isOn(Ge)??!1;return D(Ge,ie`<g class=${e?"ptc active":"ptc"}>
        <rect x=${47} y=${53} width="22" height="18" rx="4"></rect>
        <path d=${"M51 62 l3 -4 l4 8 l4 -8 l3 4"}></path>
      </g>`,m("ptc_heater"))})()}

      ${W?D(Ze,ie`
              <rect class="exchanger" x="166" y="80" width="88" height="44" rx="8" stroke="none"></rect>
              ${u?ie`<text class="value" x="210" y=${102+.35*h} text-anchor="middle"
                    style=${`font-size: ${h}px`}>${W}</text>`:ie`<text class="value" x="210" y="102" text-anchor="middle"
                      style=${`font-size: ${h}px`}>${W}</text>
                    <text class="small" x="210" y="117" text-anchor="middle"
                      style=${`font-size: ${a}px`}>${m("heat_recovery")}</text>`}`,`${m("heat_recovery")} ${W}`):ne}

      ${K(340,Qt,C,De,Ve,79+c+1.2*a)}
      ${K(80,ei,A,Fe,Be,120)}

      ${F(je,m("outdoor_air"),O,"left",18,42)}
      ${F(Te,m("supply_air"),P,"right",18,42)}
      ${F(Re,m("extract_air"),j,"right",f,176)}
      ${F(Ne,m("exhaust_air"),U,"left",f,176)}
    </svg>
  `}({hass:this.hass,device:e,uid:this._uid,scale:this._width?420/Math.min(460,this._width-32):1,moreInfo:this._moreInfoFor(e)})}
          ${_i(this.hass,t,this._config.disable_more_info?void 0:e=>this._moreInfo(e))}
          ${Dt(this.hass,e,this._energyToday,this._moreInfoFor(e))}
          ${r=this._controls(e),te`${jt(r)}${Ut(r)}${Tt(r)}`}
        </div>
      </ha-card>
    `;var r}_moreInfoFor(e){if(!this._config?.disable_more_info)return t=>this._moreInfo(e.entityId(t))}_moreInfo(e){e&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}}MaicoKwlCard.styles=[Gt,ni,mi,Ft,Rt,l`
    /* A block, not the default inline: resize observers skip inline boxes. */
    :host {
      display: block;
    }
    ha-card {
      color: var(--primary-text-color);
      --kwl-bus-bg: #dcebf6;
      --kwl-bus-fg: #01497c;
      --kwl-warn-bg: #fff1dc;
      --kwl-warn-fg: #7a4a00;
      --kwl-good: #2e7d32;
      --kwl-moderate: #f9a825;
      --kwl-poor: #c62828;
      --kwl-fault-bg: #fde7e7;
      --kwl-fault-fg: #9b1c1c;
      --kwl-power: #757575;
      --kwl-heating: #e65100;
    }
    ha-card.dark {
      --kwl-bus-bg: #123447;
      --kwl-bus-fg: #8fd3f7;
      --kwl-warn-bg: #3b2c12;
      --kwl-warn-fg: #ffcc80;
      --kwl-good: #81c784;
      --kwl-moderate: #ffd54f;
      --kwl-poor: #ef5350;
      --kwl-fault-bg: #4a1c1c;
      --kwl-fault-fg: #ffb4b4;
      --kwl-power: #b0b0b0;
      --kwl-heating: #ffa040;
    }
    .content {
      padding: 16px;
    }
    .empty {
      padding: 16px;
      margin: 0;
      color: var(--secondary-text-color);
    }
  `],e([_e({attribute:!1})],MaicoKwlCard.prototype,"hass",void 0),e([me()],MaicoKwlCard.prototype,"_config",void 0),e([me()],MaicoKwlCard.prototype,"_pending",void 0),e([me()],MaicoKwlCard.prototype,"_messagesExpanded",void 0),e([me()],MaicoKwlCard.prototype,"_width",void 0),e([me()],MaicoKwlCard.prototype,"_energyToday",void 0),customElements.get(gi)||(customElements.define(gi,MaicoKwlCard),window.customCards=window.customCards??[],window.customCards.push({type:gi,name:Ce("card_name"),description:Ce("card_description"),preview:!0,documentationURL:"https://github.com/mkshb/hass-maico-kwl#dashboard-card",getEntitySuggestion:(e,t)=>MaicoKwlCard.getEntitySuggestion(e,t)}));export{MaicoKwlCard};
