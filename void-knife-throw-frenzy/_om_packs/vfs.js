(function(){
"use strict";
var G=window;if(G.__omVfsInit)return;G.__omVfsInit=1;
var V={"packs":[["p0.ompack",453736,1,0],["p1.ompack",561313,1,0],["p2.ompack",174070,0,0],["p3.ompack",469722,0,1],["p4.ompack",41489,0,2]],"mimes":["image/webp","application/json","image/png","font/ttf","application/xml; charset=utf-8","audio/mpeg"],"dirs":["assets","assets/internal","assets/internal/import/09","assets/internal/native/02","assets/main","assets/main/import/02","assets/main/import/0d","assets/main/native/0a","assets/main/native/0d/0d3f11d8-5429-4ce6-80a6-0fc9fb2696f0","assets/main/native/1e","assets/main/native/26","assets/main/native/2b","assets/main/native/31","assets/main/native/3e","assets/main/native/42","assets/main/native/47","assets/main/native/49","assets/main/native/56","assets/main/native/5e","assets/main/native/64","assets/main/native/69","assets/main/native/74","assets/main/native/7b","assets/main/native/b2","assets/main/native/c7","assets/main/native/cb","assets/main/native/d0","assets/main/native/e8","assets/resources","assets/resources/import/2b","assets/resources/import/70","assets/resources/import/77","assets/resources/import/f5","assets/resources/native/2b","assets/resources/native/70","assets/resources/native/77","assets/resources/native/f5"],"entries":[[0,"cover.png",3,0,469722,0],[1,"config.json",0,0,1367,1],[2,"0967b326a.json",0,1367,57712,1],[3,"0275e94c-56a7-410f-bd1a-fc7483f7d14a.png",2,0,82,2],[4,"config.json",0,59079,1643,1],[5,"0221c6d29.json",0,60722,602,1],[6,"0d0c61d56.json",0,61324,23506,1],[7,"0a843942-c7eb-44d7-a73c-914318f37841.png",2,82,2576,2],[8,"FANGZHENGCUTANHEIJIANTI941.ttf.part0",0,84830,839680,3],[8,"FANGZHENGCUTANHEIJIANTI941.ttf.part1",1,0,839680,3],[8,"FANGZHENGCUTANHEIJIANTI941.ttf.part2",1,839680,267216,3],[9,"1e74eaec-6edd-47d5-a400-b12663a5af7b.png",2,2658,422,2],[10,"2606ecb9-a35c-478e-842e-19ee2589a47a.png",2,3080,3517,2],[11,"2b375302-4e44-4215-989f-c5ccae803da4.png",2,6597,143,2],[12,"318b4412-86e2-448b-9d7f-b4c794c612cf.png",2,6740,11062,2],[13,"3ef2f97f-fe18-473a-bd71-750fe6d5dc24.png",2,17802,1220,2],[14,"42dadc6d-31b3-4f39-b4ef-1f491a01565f.png",2,19022,3982,2],[15,"47f81584-633e-49ad-8870-8b27f9a63f1e.png",2,23004,2341,2],[16,"49a183b3-5a49-48eb-94b4-698f6fb86031.png",2,25345,5299,2],[17,"567dcd80-8bf4-4535-8a5a-313f1caf078a.png",2,30644,380,2],[18,"5e142f34-f4f3-4ab9-a620-945cce13369e.png",2,31024,3294,2],[19,"64c06cbb-cbe4-460d-95e8-c6b5e1b270b5.png",2,34318,3793,2],[20,"69368d3a-3c7d-4189-ae13-8aaf29c68b25.png",2,38111,3121,2],[21,"741d77d6-e761-40b5-8479-9676964bd510.png",2,41232,109954,2],[22,"7b67f836-ccb3-40b9-aa20-036406327d36.png",2,151186,2787,2],[23,"b2687ac4-099e-403c-a192-ff477686f4f5.plist",1,1106896,3479,4],[24,"c79f6c74-331d-484c-92d5-6bcc4891ad0f.png",2,153973,3222,2],[25,"cba5cdc4-bab8-42fd-9f4b-34886be66981.png",2,157195,2397,2],[26,"d0a82d39-bede-46c4-b698-c81ff0dedfff.png",2,159592,425,2],[27,"e8be74b9-4295-4120-8613-8de8de47e73f.png",2,160017,14053,2],[28,"config.json",1,1110375,404,1],[29,"2b6f5508-45ef-4464-b03c-4f5b2db8d887.json",1,1110779,116,1],[30,"7068bb4b-7ed1-4c3b-a88d-84616bb7edc8.json",1,1110895,124,1],[31,"771593be-3abd-4cc2-8642-9b40c14d3230.json",1,1111019,123,1],[32,"f5ebd70b-af16-468e-b7e1-876096af25c1.json",1,1111142,121,1],[33,"2b6f5508-45ef-4464-b03c-4f5b2db8d887.mp3",4,0,6351,5],[34,"7068bb4b-7ed1-4c3b-a88d-84616bb7edc8.mp3",4,6351,8926,5],[35,"771593be-3abd-4cc2-8642-9b40c14d3230.mp3",4,15277,11016,5],[36,"f5ebd70b-af16-468e-b7e1-876096af25c1.mp3",4,26293,15196,5]]};
var P=V.packs,M=V.mimes,D=V.dirs,E=V.entries;
var B="";
try{
  var cs=document.currentScript;
  if(cs&&cs.src){B=cs.src.split(/[?#]/)[0].replace(/\/_om_packs\/vfs\.js$/i,"/");}
}catch(e){}
if(!B){
  try{var bu=String(document.baseURI||G.location.href||"").split(/[?#]/)[0];B=bu.slice(0,bu.lastIndexOf("/")+1);}catch(e){}
}
var DM=Object.create(null);
for(var i=0;i<E.length;i++){
  var e=E[i],dn=D[e[0]],fp=dn?dn+"/"+e[1]:e[1];
  DM[fp]=[e[2],e[3],e[4],e[5]];
}
function cleanRel(raw){
  if(typeof raw!=="string"||!raw)return null;
  if(/^(?:data:|blob:|mailto:|javascript:|about:)/i.test(raw))return null;
  var s=raw.split(/[?#]/)[0];
  if(!s)return null;
  if(/^(?:https?:)?\/\//i.test(s)){
    try{
      if(B&&s.indexOf(B)===0){s=s.slice(B.length);}
      else{
        var u=new URL(s,B||G.location.href);
        if(B&&/^https?:/i.test(B)){
          var bp=new URL(B);
          if(u.origin!==bp.origin)return null;
          s=u.pathname.indexOf(bp.pathname)===0?u.pathname.slice(bp.pathname.length):u.pathname.replace(/^\/+/, "");
        }else{
          s=u.pathname.replace(/^\/+/, "");
        }
      }
    }catch(err){return null;}
  }else if(B&&/^https?:/i.test(B)&&s.charAt(0)==="/"){
    try{
      var bp2=new URL(B);
      s=s.indexOf(bp2.pathname)===0?s.slice(bp2.pathname.length):s.replace(/^\/+/, "");
    }catch(err){s=s.replace(/^\/+/, "");}
  }else{
    s=s.replace(/^\.\//,"").replace(/^\/+/, "");
  }
  if(!s||s.indexOf("_om_packs/")===0)return null;
  var segs=s.split("/"),out=[];
  for(var k=0;k<segs.length;k++){
    var seg=segs[k];
    if(!seg||seg===".")continue;
    if(seg===".."){if(out.length)out.pop();continue;}
    try{out.push(decodeURIComponent(seg));}catch(err){out.push(seg);}
  }
  var key=out.join("/");
  return DM[key]?key:null;
}
var OF=typeof G.fetch==="function"?G.fetch.bind(G):null;
var PC=new Array(P.length),PP=new Array(P.length),BC=Object.create(null);
function lp(idx){
  if(PC[idx])return Promise.resolve(PC[idx]);
  if(PP[idx])return PP[idx];
  var meta=P[idx],url=(B?B:"./")+"_om_packs/"+meta[0];
  var pr=(OF?OF(url):Promise.reject(new Error("no fetch"))).then(function(res){
    if(!res.ok)throw new Error("Pack "+idx+" HTTP "+res.status);
    if(!meta[2])return res.arrayBuffer();
    if(res.body&&typeof DecompressionStream!=="undefined"){
      return new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    }
    return res.arrayBuffer().then(function(buf){
      if(typeof DecompressionStream!=="undefined"){
        return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
      }
      throw new Error("DecompressionStream unavailable");
    });
  }).then(function(buf){
    var u8=new Uint8Array(buf);PC[idx]=u8;PP[idx]=null;return u8;
  },function(err){
    PP[idx]=null;throw err;
  });
  PP[idx]=pr;
  return pr;
}
function gf(key){
  var rec=DM[key];
  return lp(rec[0]).then(function(pack){
    var off=rec[1],len=rec[2],view=pack.subarray(off,off+len);
    return {bytes:view,mime:M[rec[3]]||"application/octet-stream"};
  });
}
function gurl(key){
  if(BC[key])return Promise.resolve(BC[key]);
  return gf(key).then(function(r){
    if(BC[key])return BC[key];
    var ab=r.bytes.buffer.slice(r.bytes.byteOffset,r.bytes.byteOffset+r.bytes.byteLength);
    var u=URL.createObjectURL(new Blob([ab],{type:r.mime}));
    BC[key]=u;return u;
  });
}
for(var pi=0;pi<P.length;pi++){if(P[pi][3]===0)void lp(pi);}
function prefetchScene(){
  var q=[];for(var j=0;j<P.length;j++){if(P[j][3]===1&&!PC[j]&&!PP[j])q.push(j);}
  function step(){if(!q.length)return;var id=q.shift();lp(id).then(step,step);}
  step();
}
G.addEventListener("load",function(){
  if(typeof G.requestIdleCallback==="function")G.requestIdleCallback(prefetchScene,{timeout:1500});
  else setTimeout(prefetchScene,700);
},{once:true});
if(OF){
  G.fetch=function(input,init){
    var u=typeof input==="string"?input:(input&&typeof input==="object"&&input.url)||"";
    var method=(init&&init.method)||(input&&typeof input==="object"&&input.method)||"GET";
    var mUpper=String(method).toUpperCase();
    var k=(mUpper==="GET"||mUpper==="HEAD")?cleanRel(u):null;
    if(!k)return OF(input,init);
    return gf(k).then(function(r){
      var hdrs={"Content-Type":r.mime,"Content-Length":String(r.bytes.byteLength)};
      if(mUpper==="HEAD")return new Response(null,{status:200,headers:hdrs});
      var ab=r.bytes.buffer.slice(r.bytes.byteOffset,r.bytes.byteOffset+r.bytes.byteLength);
      return new Response(ab,{status:200,headers:hdrs});
    });
  };
}
if(typeof XMLHttpRequest!=="undefined"){
  var X=XMLHttpRequest,OP=X.prototype.open,SP=X.prototype.send,AP=X.prototype.abort;
  var GRP=X.prototype.getResponseHeader,GARP=X.prototype.getAllResponseHeaders,OMP=X.prototype.overrideMimeType;
  X.prototype.open=function(m,u){
    this.__omUrl=u;this.__omMethod=String(m||"GET").toUpperCase();
    this.__omKey=(this.__omMethod==="GET"||this.__omMethod==="HEAD")?cleanRel(typeof u==="string"?u:String(u||"")):null;
    this.__omAbort=false;this.__omHdrs=null;
    return OP.apply(this,arguments);
  };
  X.prototype.overrideMimeType=function(mt){
    this.__omOverrideMime=mt;
    if(!this.__omKey&&OMP)return OMP.apply(this,arguments);
  };
  X.prototype.abort=function(){
    this.__omAbort=true;
    if(this.__omKey){
      try{Object.defineProperty(this,"readyState",{configurable:true,value:0});}catch(e){}
      try{this.dispatchEvent(new Event("abort"));}catch(e){}
      try{this.dispatchEvent(new Event("loadend"));}catch(e){}
      return;
    }
    return AP.apply(this,arguments);
  };
  X.prototype.getResponseHeader=function(name){
    if(this.__omHdrs&&name)return this.__omHdrs[String(name).toLowerCase()]||null;
    return GRP?GRP.apply(this,arguments):null;
  };
  X.prototype.getAllResponseHeaders=function(){
    if(this.__omHdrs){
      var lines=[];for(var h in this.__omHdrs)lines.push(h+": "+this.__omHdrs[h]);
      return lines.join("\r\n");
    }
    return GARP?GARP.apply(this,arguments):"";
  };
  X.prototype.send=function(){
    var self=this,key=self.__omKey;
    if(!key)return SP.apply(self,arguments);
    self.__omAbort=false;
    gf(key).then(function(r){
      if(self.__omAbort)return;
      var mime=self.__omOverrideMime||r.mime;
      self.__omHdrs={"content-type":mime,"content-length":String(r.bytes.byteLength)};
      var ab=r.bytes.buffer.slice(r.bytes.byteOffset,r.bytes.byteOffset+r.bytes.byteLength);
      var rt=self.responseType||"",val=ab;
      if(self.__omMethod==="HEAD"){
        val=(rt===""||rt==="text")?"":null;
      }else if(rt===""||rt==="text"){
        val=new TextDecoder("utf-8").decode(r.bytes);
      }else if(rt==="json"){
        try{val=JSON.parse(new TextDecoder("utf-8").decode(r.bytes));}catch(e){val=null;}
      }else if(rt==="blob"){
        val=new Blob([ab],{type:mime});
      }else if(rt==="document"){
        try{val=new DOMParser().parseFromString(new TextDecoder("utf-8").decode(r.bytes),mime.indexOf("svg")>=0?"image/svg+xml":"text/html");}catch(e){val=null;}
      }
      var absUrl=String(self.__omUrl||"");
      try{absUrl=new URL(absUrl,B||G.location.href).href;}catch(e){}
      Object.defineProperty(self,"readyState",{configurable:true,value:4});
      Object.defineProperty(self,"status",{configurable:true,value:200});
      Object.defineProperty(self,"statusText",{configurable:true,value:"OK"});
      Object.defineProperty(self,"responseURL",{configurable:true,value:absUrl});
      Object.defineProperty(self,"response",{configurable:true,value:val});
      if(rt===""||rt==="text"){Object.defineProperty(self,"responseText",{configurable:true,value:val});}
      try{self.dispatchEvent(new ProgressEvent("progress",{lengthComputable:true,loaded:r.bytes.byteLength,total:r.bytes.byteLength}));}catch(e){}
      self.dispatchEvent(new Event("readystatechange"));
      self.dispatchEvent(new Event("load"));
      try{self.dispatchEvent(new Event("loadend"));}catch(e){}
    },function(){
      if(self.__omAbort)return;
      Object.defineProperty(self,"readyState",{configurable:true,value:4});
      Object.defineProperty(self,"status",{configurable:true,value:404});
      self.dispatchEvent(new Event("readystatechange"));
      self.dispatchEvent(new Event("error"));
      try{self.dispatchEvent(new Event("loadend"));}catch(e){}
    });
  };
}
function wrapSrc(Proto,isMedia){
  var sd=Object.getOwnPropertyDescriptor(Proto,"src"),sa=Proto.setAttribute,ga=Proto.getAttribute;
  if(!sd||!sd.set||!sd.get)return;
  function apply(el,val){
    var key=cleanRel(val);
    if(!key){
      el.__omRawSrc=undefined;
      return sd.set.call(el,val);
    }
    el.__omRawSrc=String(val);
    var seq=(el.__omSeq=(el.__omSeq||0)+1);
    if(BC[key]){
      sd.set.call(el,BC[key]);
      if(isMedia&&el.__omWantPlay){el.__omWantPlay=false;try{origPlay&&origPlay.call(el);}catch(e){}}
      return;
    }
    gurl(key).then(function(u){
      if(el.__omSeq!==seq)return;
      sd.set.call(el,u);
      if(isMedia){
        if(el.__omWantLoad){el.__omWantLoad=false;try{origLoad&&origLoad.call(el);}catch(e){}}
        if(el.__omWantPlay){el.__omWantPlay=false;try{origPlay&&origPlay.call(el);}catch(e){}}
      }
    },function(){
      if(el.__omSeq!==seq)return;
      sd.set.call(el,val);
    });
  }
  Object.defineProperty(Proto,"src",{
    configurable:true,enumerable:true,
    get:function(){return this.__omRawSrc!==undefined?this.__omRawSrc:sd.get.call(this);},
    set:function(v){apply(this,v);}
  });
  Proto.setAttribute=function(n,v){
    if(String(n).toLowerCase()==="src"){
      if(cleanRel(v)){apply(this,v);return;}
      this.__omRawSrc=undefined;
    }
    return sa.call(this,n,v);
  };
  Proto.getAttribute=function(n){
    if(String(n).toLowerCase()==="src"&&this.__omRawSrc!==undefined)return this.__omRawSrc;
    return ga.call(this,n);
  };
}
if(typeof HTMLImageElement!=="undefined")wrapSrc(HTMLImageElement.prototype,false);
var origLoad=typeof HTMLMediaElement!=="undefined"?HTMLMediaElement.prototype.load:null;
var origPlay=typeof HTMLMediaElement!=="undefined"?HTMLMediaElement.prototype.play:null;
if(typeof HTMLMediaElement!=="undefined"){
  wrapSrc(HTMLMediaElement.prototype,true);
  HTMLMediaElement.prototype.load=function(){
    if(this.__omRawSrc&&!sdReady(this)){this.__omWantLoad=true;return;}
    return origLoad?origLoad.apply(this,arguments):undefined;
  };
  HTMLMediaElement.prototype.play=function(){
    if(this.__omRawSrc&&!sdReady(this)){this.__omWantPlay=true;return Promise.resolve();}
    return origPlay?origPlay.apply(this,arguments):Promise.resolve();
  };
}
function sdReady(el){
  try{var d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,"currentSrc")||Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,"src");return Boolean(el.currentSrc||(d&&d.get&&String(d.get.call(el)||"").indexOf("blob:")===0));}catch(e){return true;}
}
var OA=Node.prototype.appendChild,OI=Node.prototype.insertBefore;
function handleScript(parent,el,ref,origFn){
  if(el&&el.tagName==="SCRIPT"){
    var src=el.getAttribute?el.getAttribute("src"):el.src;
    var key=cleanRel(src);
    if(key){
      el.removeAttribute("src");
      gf(key).then(function(r){
        el.textContent=new TextDecoder("utf-8").decode(r.bytes);
        origFn.call(parent,el,ref);
        try{el.dispatchEvent(new Event("load"));}catch(e){}
      },function(){
        try{el.dispatchEvent(new Event("error"));}catch(e){}
      });
      return el;
    }
  }
  return origFn.call(parent,el,ref);
}
Node.prototype.appendChild=function(el){return handleScript(this,el,undefined,function(c){return OA.call(this,c);});};
Node.prototype.insertBefore=function(el,ref){return handleScript(this,el,ref,OI);};
})();