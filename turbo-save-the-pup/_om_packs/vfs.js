(function(){
"use strict";
var G=window;if(G.__omVfsInit)return;G.__omVfsInit=1;
var V={"packs":[["p0.ompack",114384,1,0],["p1.ompack",82,0,0],["p2.ompack",21386,1,1],["p3.ompack",61961,0,1],["p4.ompack",248339,0,1]],"mimes":["image/png","application/json","application/octet-stream"],"dirs":["assets","assets/internal","assets/internal/import/0b","assets/main","assets/main/import/0b","assets/main/import/7d","assets/main/import/fd","assets/main/native/7d","assets/resources","assets/resources/import/01","assets/resources/import/04","assets/resources/import/05","assets/resources/import/08","assets/resources/import/17","assets/resources/import/3a","assets/resources/import/66","assets/resources/import/76","assets/resources/import/79","assets/resources/import/94","assets/resources/import/bf","assets/resources/import/ef","assets/resources/import/f1","assets/resources/native/01","assets/resources/native/17","assets/resources/native/3a","assets/resources/native/66","assets/resources/native/76","assets/resources/native/79","assets/resources/native/94","assets/resources/native/bf","assets/resources/native/ef","assets/resources/native/f1","cocos-js/assets","src"],"entries":[[0,"cover.png",3,0,61961,0],[1,"config.json",0,0,3122,1],[2,"0b2bbb7a0.json.part0",0,3122,839680,1],[2,"0b2bbb7a0.json.part1",0,842802,198556,1],[3,"config.json",0,1041358,797,1],[4,"0bad13064.json",0,1042155,4082,1],[5,"7d8f9b89-4fd1-4c9f-a3ab-38ec7cded7ca.json",0,1046237,71,1],[5,"7d8f9b89-4fd1-4c9f-a3ab-38ec7cded7ca@6c48a.json",0,1046308,103,1],[6,"fd8ec536-a354-4a17-9c74-4f3883c378c8.json",0,1046411,479,1],[7,"7d8f9b89-4fd1-4c9f-a3ab-38ec7cded7ca.png",1,0,82,0],[8,"config.json",0,1046890,2447,1],[9,"01eadea2-b21e-456a-8af2-0ed91a655781.json",0,1046237,71,1],[9,"01eadea2-b21e-456a-8af2-0ed91a655781@f9941.json",0,1049337,546,1],[10,"0443e9ff0.json",0,1049883,4656,1],[11,"05a19c038.json",0,1054539,462,1],[12,"0840f17ed.json",0,1055001,2687,1],[13,"17d34819-7ef5-48df-bca8-b4072211a9be.json",0,1046237,71,1],[13,"17d34819-7ef5-48df-bca8-b4072211a9be@f9941.json",0,1057688,539,1],[14,"3a60d76b-954e-4372-85c8-29d4563aecfc.json",0,1046237,71,1],[15,"66efe60b-eeec-49e6-81f6-4871e872ecf1.json",0,1046237,71,1],[15,"66efe60b-eeec-49e6-81f6-4871e872ecf1@f9941.json",0,1058227,550,1],[16,"76467621-ea3d-49d9-92d7-e12dad667ad2.json",0,1046237,71,1],[17,"795a0335-ef26-41f4-9bd3-418b835b1dd4.json",0,1046237,71,1],[17,"795a0335-ef26-41f4-9bd3-418b835b1dd4@f9941.json",0,1058777,559,1],[18,"943aefd5-9d74-49b7-b5b6-b61f6ad5fbdc.json",0,1046237,71,1],[19,"bf434a60-2f29-4a3e-952f-09cc003cd910.json",0,1046237,71,1],[19,"bf434a60-2f29-4a3e-952f-09cc003cd910@f9941.json",0,1059336,560,1],[20,"efc231ca-4f6a-4c30-8da5-ec9d6e619905.json",0,1046237,71,1],[21,"f13602b5-8e45-4766-b3e9-ead23da260f2.json",0,1046237,71,1],[22,"01eadea2-b21e-456a-8af2-0ed91a655781.png",4,0,2446,0],[23,"17d34819-7ef5-48df-bca8-b4072211a9be.png",4,2446,6050,0],[24,"3a60d76b-954e-4372-85c8-29d4563aecfc.png",4,8496,5811,0],[25,"66efe60b-eeec-49e6-81f6-4871e872ecf1.png",4,14307,5805,0],[26,"76467621-ea3d-49d9-92d7-e12dad667ad2.png",4,20112,12796,0],[27,"795a0335-ef26-41f4-9bd3-418b835b1dd4.png",4,32908,92145,0],[28,"943aefd5-9d74-49b7-b5b6-b61f6ad5fbdc.png",4,125053,5521,0],[29,"bf434a60-2f29-4a3e-952f-09cc003cd910.png",4,130574,101324,0],[30,"efc231ca-4f6a-4c30-8da5-ec9d6e619905.png",4,231898,12065,0],[31,"f13602b5-8e45-4766-b3e9-ead23da260f2.png",4,243963,4376,0],[32,"spine.js.mem-90a4faeb.bin",2,0,57186,2],[33,"settings.json",0,1059896,2507,1]]};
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