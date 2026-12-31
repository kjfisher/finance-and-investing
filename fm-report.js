/* Personal Finance: "My report" for labs and games (12/30/2026).
   FMReport.mount(element, {slug, title, unit, prompt, words:[...], frames:{claim,calc,evid,adv}, lines:()=>[["Label","Value"],...], fresh:true|false})
   Students answer the 4-box Make the Call, then Copy (paste into Schoology) or Print / Save as PDF.
   Everything stays on the student's own iPad. Nothing is sent anywhere. */
window.FMReport = (function () {
  var BOX = [
    ["claim", "Claim", "Take a clear side. Say what's smart and what's not."],
    ["calc", "Calculate", "One number that proves it. Show the work and a label."],
    ["evid", "Evidence", "What the number means, plus one more number or fact."],
    ["adv", "Advice", "A specific next step. Use at least 2 words from the word bank."]];
  var FR = { claim: "I say ___. What's smart: ___. What's not: ___.", calc: "___ − ___ = ___", evid: "This number shows ___. Another fact: ___.", adv: "They should ___ because ___." };
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  function css() {
    if (document.getElementById("fmr-css")) return;
    var s = document.createElement("style"); s.id = "fmr-css";
    s.textContent = `
.fmr{--g:var(--money,var(--ok,#0F8B6C));background:var(--surface,#fff);color:var(--ink,#14213D);border:2px solid var(--gold,#E0A800);border-radius:16px;padding:18px 20px;display:grid;gap:14px;min-width:0;font-family:"Atkinson Hyperlegible","Segoe UI",system-ui,sans-serif;font-size:17px;line-height:1.45}
.fmr h2{font-family:"Bricolage Grotesque","Arial Black",system-ui,sans-serif;font-weight:800;font-size:clamp(22px,3.4vw,28px);line-height:1.15;margin:0}
.fmr p{margin:0}.fmr .mu{color:var(--muted,#5A6478);font-size:15px}
.fmr .who{display:grid;grid-template-columns:2fr 1fr 1fr;gap:10px}
.fmr label{display:grid;gap:5px;font-weight:700}.fmr label small{font-weight:400;color:var(--muted,#5A6478);font-size:15px}
.fmr input,.fmr textarea{font:inherit;font-weight:400;width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--muted,#5A6478);background:var(--bg,#F2F4F1);color:var(--ink,#14213D)}
.fmr textarea{min-height:92px;resize:vertical}
.fmr .four{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
@media (max-width:640px){.fmr .four{grid-template-columns:1fr}.fmr .who{grid-template-columns:1fr 1fr}.fmr .who label:first-child{grid-column:1/-1}}
.fmr .say{border-left:4px solid var(--gold,#E0A800);padding:4px 0 4px 12px;font-weight:700}
.fmr .bank{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.fmr .bank span{border:1px solid var(--line,#D3D9D0);border-radius:99px;padding:3px 10px;font-size:15px}.fmr .bank span.on{background:var(--g);border-color:var(--g);color:var(--money-ink,#fff)}
.fmr .bt{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.fmr button{font:700 16px "Atkinson Hyperlegible","Segoe UI",system-ui,sans-serif;padding:12px 16px;min-height:46px;border-radius:12px;border:2px solid var(--line,#D3D9D0);background:var(--surface,#fff);color:var(--ink,#14213D);cursor:pointer}
.fmr button.p{background:var(--gold,#E0A800);border-color:var(--gold,#E0A800);color:#14213D}
.fmr :focus-visible{outline:3px solid var(--gold,#E0A800);outline-offset:2px}
.fmr .msg{font-weight:700}
#fmr-print{display:none}
@media print{@page{size:letter;margin:.55in}
html,body{background:#fff!important;color:#000!important;padding:0!important}
body>*:not(#fmr-print){display:none!important}
#fmr-print{display:block;font:11.5pt/1.4 "Atkinson Hyperlegible","Segoe UI",sans-serif;color:#000}
#fmr-print h1{font:800 20pt/1.1 "Bricolage Grotesque",sans-serif;margin:0 0 2pt}#fmr-print .m{margin:0 0 8pt;border-bottom:2px solid #000;padding-bottom:6pt}
#fmr-print h2{font:800 13pt "Bricolage Grotesque",sans-serif;margin:12pt 0 4pt}#fmr-print table{border-collapse:collapse;width:100%}
#fmr-print td{border-bottom:1px solid #bbb;padding:3pt 6pt 3pt 0;vertical-align:top}#fmr-print td:first-child{width:38%}
#fmr-print .b{border:1px solid #888;border-radius:6pt;padding:6pt 8pt;margin:0 0 7pt;min-height:58pt;break-inside:avoid;white-space:pre-wrap}#fmr-print .b b{display:block}}`;
    document.head.appendChild(s);
  }
  function mount(el, o) {
    css();
    var K = "fm-rpt:" + o.slug, d = {};
    if (!o.fresh) { try { d = JSON.parse(get(K)) || {}; } catch (e) {} }
    var me = {}; try { me = JSON.parse(get("fm-rpt-me")) || {}; } catch (e) {}
    if (!me.n && o.name) me.n = o.name;
    var words = o.words || [], fr = Object.assign({}, FR, o.frames || {});
    el.innerHTML = `<section class="fmr" aria-label="My report"><h2>Make the Call + my report</h2>
      <p class="say">${esc(o.prompt)}</p>
      <div class="who"><label>Name <input data-me="n" maxlength="40" placeholder="First name + last initial" autocomplete="off"></label><label>Block <input data-me="b" maxlength="4" autocomplete="off"></label><label>Caddy # <input data-me="c" maxlength="4" autocomplete="off"></label></div>
      ${words.length ? `<div class="bank"><b>Word bank:</b>${words.map(function (w) { return `<span data-w="${esc(w)}">${esc(w)}</span>`; }).join("")}</div>` : ""}
      <div class="four">${BOX.map(function (b) { return `<label>${b[1]} (1 pt)<small>${b[2]}</small><textarea data-k="${b[0]}"></textarea></label>`; }).join("")}</div>
      <div class="bt"><button type="button" class="p" data-a="copy">Copy my report</button><button type="button" data-a="print">Print / Save as PDF</button><button type="button" data-a="frames">Show sentence starters</button><button type="button" data-a="clear">Clear my writing</button></div>
      <p class="msg" role="status" aria-live="polite"></p>
      <p class="mu">To turn it in: tap Copy, open the Schoology assignment, then press and hold and tap Paste. Your writing saves on this iPad only.</p></section>`;
    var q = function (s) { return el.querySelector(s); }, all = function (s) { return [].slice.call(el.querySelectorAll(s)); }, msg = q(".msg");
    var sec = q(".fmr");
    all("[data-me]").forEach(function (i) { i.value = me[i.dataset.me] || ""; i.oninput = function () { me[i.dataset.me] = i.value; set("fm-rpt-me", JSON.stringify(me)); sync(); }; });
    all("[data-k]").forEach(function (t) { t.value = d[t.dataset.k] || ""; t.oninput = function () { d[t.dataset.k] = t.value; set(K, JSON.stringify(d)); msg.textContent = ""; sync(); }; });
    function stem(w) { return w.toLowerCase(); }
    function lines() { return o.lines().filter(function (l) { return l && l[1] !== "" && l[1] != null; }); }
    function sync() {
      if (!sec.isConnected) return;
      var a = (d.adv || "").toLowerCase(); all("[data-w]").forEach(function (s) { s.classList.toggle("on", a.indexOf(stem(s.dataset.w)) >= 0); });
      var p = document.getElementById("fmr-print"); if (!p) { p = document.createElement("div"); p.id = "fmr-print"; document.body.appendChild(p); }
      p.innerHTML = `<h1>${esc(o.title)}</h1><p class="m">${esc(o.unit)} · Name: ${esc(me.n || "______________")} · Block: ${esc(me.b || "____")} · Caddy #: ${esc(me.c || "____")} · ${today()}</p>
        <h2>My numbers</h2><table>${lines().map(function (l) { return `<tr><td>${esc(l[0])}</td><td>${esc(l[1])}</td></tr>`; }).join("")}</table>
        <h2>Make the Call</h2><p>${esc(o.prompt)}</p>${words.length ? `<p>Word bank: ${words.map(esc).join(" · ")}</p>` : ""}${BOX.map(function (b) { return `<div class="b"><b>${b[1]} (1 pt)</b>${esc(d[b[0]] || "")}</div>`; }).join("")}`;
    }
    function today() { return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }
    function text() {
      return [o.title + " · " + o.unit, "Name: " + (me.n || "") + " · Block: " + (me.b || "") + " · Caddy #: " + (me.c || "") + " · " + today(), "", "MY NUMBERS"]
        .concat(lines().map(function (l) { return "• " + l[0] + ": " + l[1]; }), ["", "MAKE THE CALL", o.prompt, ""], BOX.map(function (b) { return b[1].toUpperCase() + ": " + (d[b[0]] || ""); })).join("\n");
    }
    function missing() {
      var m = []; if (!(me.n || "").trim()) m.push("your name"); BOX.forEach(function (b) { if (!(d[b[0]] || "").trim()) m.push(b[1]); });
      if ((d.calc || "").trim() && !/\d/.test(d.calc)) m.push("a number in Calculate");
      if (words.length && (d.adv || "").trim() && all("[data-w].on").length < 2) m.push("2 word-bank words in Advice");
      return m;
    }
    q("[data-a=copy]").onclick = function () {
      var t = text(), m = missing(), ok = function () { msg.textContent = "Copied. Paste it into Schoology." + (m.length ? " Still missing: " + m.join(", ") + "." : ""); };
      function old() { var x = document.createElement("textarea"); x.value = t; x.style.cssText = "position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(x); x.select(); x.setSelectionRange(0, t.length); var y = false; try { y = document.execCommand("copy"); } catch (e) {} x.remove(); if (y) ok(); else msg.textContent = "This browser blocked copying. Use Print / Save as PDF instead."; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, old); else old();
    };
    q("[data-a=print]").onclick = function () { sync(); window.print(); };
    q("[data-a=frames]").onclick = function (e) { var on = e.target.dataset.on !== "1"; e.target.dataset.on = on ? "1" : ""; e.target.textContent = on ? "Hide sentence starters" : "Show sentence starters"; all("[data-k]").forEach(function (t) { t.placeholder = on ? fr[t.dataset.k] : ""; }); };
    var arm; q("[data-a=clear]").onclick = function (e) { var b = e.target; if (!arm) { b.textContent = "Tap again to clear"; arm = setTimeout(function () { arm = 0; b.textContent = "Clear my writing"; }, 3000); return; } clearTimeout(arm); arm = 0; b.textContent = "Clear my writing"; d = {}; set(K, "{}"); all("[data-k]").forEach(function (t) { t.value = ""; }); sync(); };
    window.addEventListener("beforeprint", sync); sync();
    return { sync: sync, text: text };
  }
  return { mount: mount, unmount: function () { var p = document.getElementById("fmr-print"); if (p) p.remove(); var s = document.getElementById("fmr-css"); if (s) s.remove(); } };
})();
