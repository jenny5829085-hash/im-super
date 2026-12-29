/* I’m Super 品牌網址分享中心 v2 — 保留此共用檔案及兩頁掛接，不影響正常問卷提交。 */
(function () {
  "use strict";
  var endpoint = "https://script.google.com/macros/s/AKfycbz4zJeI-eNsRrWoEMlG3YJGFGJXB8mUETk1t1UGLgYaGctcDId9TsVD_Q7KT7XsBC-KQg/exec";
  var params = new URLSearchParams(window.location.search);
  var allowedSources = ["ig_bio","ig_story","ig_dm","ig","threads_bio","threads_dm","threads","facebook","fb_dm","line_group","line_dm","line","event","business","friend","direct"];
  var allowedWords = ["養好","凍齡","睡眠","氣色","狀態","經期","測驗","升級","收入","合作","活動","見面","社群","成長","清單"];
  var keyword = (params.get("keyword") || params.get("kw") || "").trim();
  if (allowedWords.indexOf(keyword) < 0) keyword = "";
  var source = (params.get("src") || "").trim().toLowerCase();
  var from = (params.get("from") || "").trim().toLowerCase();
  if (from === "instagram") from = "ig";
  if (from === "facebook") from = "fb";
  if (["ig","threads","fb","line"].indexOf(from) < 0) from = "";
  if (allowedSources.indexOf(source) < 0 && !/^p_[a-f0-9]{24}$/.test(source)) {
    source = from === "ig" ? (keyword ? "ig_dm" : "ig")
      : from === "threads" ? (keyword ? "threads_dm" : "threads")
      : from === "fb" ? (keyword ? "fb_dm" : "facebook")
      : from === "line" ? (keyword ? "line_dm" : "line")
      : (params.get("entry") === "business-intro" || params.get("entry") === "business") ? "business" : "direct";
  }
  if (!from) {
    from = /^ig(?:_|$)/.test(source) ? "ig" : /^threads(?:_|$)/.test(source) ? "threads" :
      /^(?:fb_|facebook$)/.test(source) ? "fb" : /^line(?:_|$)/.test(source) ? "line" : "";
  }
  var invite = (params.get("invite") || "").trim().toLowerCase();
  if (!/^i_[a-f0-9]{24}$/.test(invite)) invite = "";
  var key = "im-super-visit-v1:" + source + ":" + invite + ":" + keyword;
  var inherited = params.get("entry") === "business-intro" ? params.get("visit") : "";
  function visitId() {
    var vid = /^v_[a-f0-9]{32}$/.test(inherited || "") ? inherited : "";
    try { if (!vid) vid = sessionStorage.getItem(key) || ""; } catch (e) {}
    if (!/^v_[a-f0-9]{32}$/.test(vid)) {
      vid = "v_";
      try {
        var bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        for (var i = 0; i < bytes.length; i++) vid += ("0" + bytes[i].toString(16)).slice(-2);
      } catch (e) { for (var j = 0; j < 32; j++) vid += Math.floor(Math.random() * 16).toString(16); }
    }
    try { sessionStorage.setItem(key,vid); } catch (e) {}
    return vid;
  }
  var visit = visitId();
  /* 接續訪次後移除網址上的匿名訪次碼，避免再分享時沿用同一訪次。 */
  if (params.has("visit")) {
    try { var clean = new URL(window.location.href); clean.searchParams.delete("visit"); history.replaceState(history.state,"",clean.toString()); } catch (e) {}
  }
  function meta(path) {
    return {visitId:visit,source:source,invite:invite,path:["health","business","both"].indexOf(path)>=0?path:"",keyword:keyword};
  }
  function event(stage,path) {
    if (["intro","view","start"].indexOf(stage)<0) return;
    try {
      var body = JSON.stringify({eventType:"im_analytics_v1",stage:stage,tracking:meta(path)});
      fetch(endpoint,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain;charset=utf-8"},body:body}).catch(function(){});
    } catch (e) {}
  }
  function businessLinks() {
    var links = document.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      try {
        var url = new URL(links[i].href);
        if (url.origin!==window.location.origin || ["/im-super/","/im-super/index.html"].indexOf(url.pathname)<0) continue;
        url.searchParams.set("src",source);
        if (from) url.searchParams.set("from",from);
        if (keyword) url.searchParams.set("keyword",keyword);
        if (invite) url.searchParams.set("invite",invite);
        url.searchParams.set("entry","business-intro");
        url.searchParams.set("visit",visit);
        links[i].href = url.toString();
      } catch (e) {}
    }
  }
  window.ImSuperTracking = {meta:meta,event:event,businessLinks:businessLinks};
})();
