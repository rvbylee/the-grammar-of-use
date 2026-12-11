/* The Grammar of Use — static, local-first artifact atlas. D3 is bundled. */
(() => {
  "use strict";
  const data = window.GRAMMAR_ARTIFACTS, $ = id => document.getElementById(id);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = u => /^https?:\/\//i.test(u || "") ? esc(u) : "#";
  const ids = new Map(data.map(d => [d.id, d]));
  const counts = {}; data.forEach(d => d.actions.forEach(v => counts[v] = (counts[v] || 0) + 1));
  const verbs = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b));
  const byName = [...data].sort((a, b) => a.name.localeCompare(b.name));
  const totalActions = Object.values(counts).reduce((a, b) => a + b, 0);
  const allEdges = [];
  for (let i = 0; i < data.length; i++)for (let j = i + 1; j < data.length; j++) {
    const a = data[i], b = data[j], shared = a.actions.filter(v => b.actions.includes(v));
    if (shared.length) allEdges.push({ source: a.id, target: b.id, shared, key: [a.id, b.id].sort().join('|') });
  }
  const edgeByKey = new Map(allEdges.map(e => [e.key, e]));
  const keys = new Set();
  const add = (a, b) => { const k = [a.id, b.id].sort().join('|'); if (edgeByKey.has(k)) keys.add(k) };
  // A sparse, deterministic backbone: each verb forms a chain and multi-verb pairs are preserved.
  // All shared-action links appear on selection/filter, including those not drawn in the default view.
  verbs.forEach(v => {
    const items = data.filter(d => d.actions.includes(v)).sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
    for (let i = 1; i < items.length; i++)add(items[i - 1], items[i]);
  });
  allEdges.filter(e => e.shared.length >= 2).forEach(e => keys.add(e.key));
  const backbone = allEdges.filter(e => keys.has(e.key));
  let selected = null, activeVerb = null, searchText = "";
  const svg = d3.select("#network-svg"), stage = svg.append("g").attr("class", "stage"), edgeLayer = stage.append("g"), nodesLayer = stage.append("g");
  const W = 1200, H = 820;
  data.forEach((d, i) => { d.x = 160 + (i % 8) * 125; d.y = 75 + Math.floor(i / 8) * 110; d.size = 60 + (i % 5) * 3; });
  const layoutLinks = backbone.map(e => ({ ...e, source: e.source, target: e.target }));
  const simulation = d3.forceSimulation(data).stop()
    .force("link", d3.forceLink(layoutLinks).id(d => d.id).distance(e => e.shared.length > 1 ? 115 : 162).strength(e => e.shared.length > 1 ? .28 : .085))
    .force("charge", d3.forceManyBody().strength(-410).distanceMax(600))
    .force("collision", d3.forceCollide(d => d.size / 2 + 12).iterations(3))
    .force("x", d3.forceX(W / 2).strength(.026))
    .force("y", d3.forceY(H / 2).strength(.04));
  for (let i = 0; i < 320; i++)simulation.tick();
  const xmin = d3.min(data, d => d.x - d.size / 2), xmax = d3.max(data, d => d.x + d.size / 2);
  const ymin = d3.min(data, d => d.y - d.size / 2), ymax = d3.max(data, d => d.y + d.size / 2);
  const dx = xmax - xmin, dy = ymax - ymin;
  // Normalize the node positions into a wide field, preserving spacing; silhouettes do not scale non-uniformly.
  data.forEach(d => { d.x = 75 + (d.x - xmin) * (W - 150) / dx; d.y = 80 + (d.y - ymin) * (H - 160) / dy; d.anchorX = d.x; d.anchorY = d.y; d.vx = 0; d.vy = 0 });
  // A second collision pass in rendered coordinate space prevents compression
  // of the initial force layout from making silhouettes overlap.
  const polish = d3.forceSimulation(data).stop().force("collision", d3.forceCollide(d => d.size / 2 + 10).strength(1).iterations(5))
    .force("x", d3.forceX(d => d.anchorX).strength(.06)).force("y", d3.forceY(d => d.anchorY).strength(.06));
  for (let i = 0; i < 220; i++) { polish.tick(); data.forEach(d => { d.x = Math.max(61, Math.min(W - 61, d.x)); d.y = Math.max(64, Math.min(H - 64, d.y)); }); }
  const zoom = d3.zoom().scaleExtent([.65, 5]).on("zoom", () => { stage.attr("transform", d3.event.transform); hideHover() });
  svg.call(zoom).on("dblclick.zoom", null);
  $("zoom-in").onclick = () => svg.transition().duration(180).call(zoom.scaleBy, 1.25);
  $("zoom-out").onclick = () => svg.transition().duration(180).call(zoom.scaleBy, .8);
  $("reset-view").onclick = () => svg.transition().duration(200).call(zoom.transform, d3.zoomIdentity);
  const lines = edgeLayer.selectAll("line").data(allEdges, d => d.key).enter().append("line")
    .attr("class", "edge").attr("x1", e => ids.get(e.source).x).attr("y1", e => ids.get(e.source).y)
    .attr("x2", e => ids.get(e.target).x).attr("y2", e => ids.get(e.target).y);
  const nodes = nodesLayer.selectAll("g").data(data, d => d.id).enter().append("g")
    .attr("class", "node").attr("transform", d => `translate(${d.x},${d.y})`)
    .attr("tabindex", 0).attr("role", "button").attr("aria-label", d => d.name + " — " + d.actions.join(", "))
    .on("click", d => { d3.event.stopPropagation(); select(d.id) })
    .on("keydown", d => { if (d3.event.key === "Enter" || d3.event.key === " ") { d3.event.preventDefault(); select(d.id) } })
    .on("mouseenter", d => showHover(d, d3.event)).on("mousemove", d => positionHover(d3.event)).on("mouseleave", hideHover);
  nodes.append("rect").attr("class", "hit").attr("x", d => -d.size / 2 - 8).attr("y", d => -d.size / 2 - 8).attr("width", d => d.size + 16).attr("height", d => d.size + 16);
  nodes.append("rect").attr("class", "selection-ring").attr("x", d => -d.size / 2 - 3).attr("y", d => -d.size / 2 - 3).attr("width", d => d.size + 6).attr("height", d => d.size + 6);
  nodes.append("image").attr("href", d => d.silhouette).attr("xlink:href", d => d.silhouette).attr("x", d => -d.size / 2).attr("y", d => -d.size / 2).attr("width", d => d.size).attr("height", d => d.size).attr("preserveAspectRatio", "xMidYMid meet");
  nodes.append("text").attr("y", d => d.size / 2 + 13).text(d => d.name.toUpperCase());
  svg.on("click", () => { if (d3.event.defaultPrevented) return; selected = null; $("record").hidden = true; refresh() });
  const list = $("object-list");
  byName.forEach(d => {
    const li = document.createElement("li"), btn = document.createElement("button");
    btn.className = "object-btn"; btn.dataset.id = d.id; btn.innerHTML = `<span class="num">${d.no}</span><span>${esc(d.name)}</span>`;
    btn.addEventListener("click", () => select(d.id)); li.append(btn); list.append(li);
  });
  verbs.forEach(v => {
    const b = document.createElement("button"); b.className = "action-btn"; b.dataset.verb = v;
    b.innerHTML = `${esc(v)}<b>${counts[v]}</b>`; b.setAttribute("aria-pressed", "false"); b.onclick = () => setVerb(v); $("action-list").append(b);
  });
  function setVerb(v) { activeVerb = activeVerb === v ? null : v; selected = null; $("record").hidden = true; refresh() }
  $("search").oninput = e => { searchText = e.target.value.trim().toLowerCase(); if (selected && !matches(ids.get(selected))) { selected = null; $("record").hidden = true; } refresh(); };
  $("clear-filter").onclick = () => { searchText = ""; activeVerb = null; selected = null; $("search").value = ""; $("record").hidden = true; refresh() };
  $("close-record").onclick = () => { selected = null; $("record").hidden = true; refresh() };
  function matches(d) { return (!activeVerb || d.actions.includes(activeVerb)) && (!searchText || [d.name, d.category, ...d.actions, d.purpose].join(" ").toLowerCase().includes(searchText)) }
  function refresh() {
    const filtered = data.filter(matches), vis = new Set(filtered.map(d => d.id)), related = new Set(selected ? [selected, ...allEdges.filter(e => e.source === selected || e.target === selected).flatMap(e => [e.source, e.target])] : data.map(d => d.id));
    list.querySelectorAll("li").forEach(li => { let b = li.firstChild; li.hidden = !vis.has(b.dataset.id); b.classList.toggle("selected", b.dataset.id === selected); b.setAttribute("aria-pressed", String(b.dataset.id === selected)) });
    $("result-count").textContent = filtered.length + " / " + data.length;
    $("clear-filter").hidden = !searchText && !activeVerb && !selected;
    $("graph-status").textContent = selected ? ids.get(selected).name + " / " + (related.size - 1) + " linked" : activeVerb ? `${filtered.length} artifacts / ${activeVerb.toUpperCase()}` : `${filtered.length} artifacts · shared actions`;
    $("empty-state").hidden = !!filtered.length;
    document.querySelectorAll(".action-btn").forEach(b => { const a = b.dataset.verb === activeVerb; b.classList.toggle("active", a); b.setAttribute("aria-pressed", String(a)) });
    nodes.classed("active", d => d.id === selected).classed("dim", d => !vis.has(d.id) || (selected && !related.has(d.id)));
    lines.style("display", e => {
      const connected = selected && (e.source === selected || e.target === selected);
      const verbConnection = activeVerb && e.shared.includes(activeVerb) && vis.has(e.source) && vis.has(e.target);
      return keys.has(e.key) || connected || verbConnection ? null : "none";
    }).classed("focus", e => !!((selected && (e.source === selected || e.target === selected)) || (activeVerb && e.shared.includes(activeVerb) && vis.has(e.source) && vis.has(e.target))))
      .classed("dim", e => !!(selected && e.source !== selected && e.target !== selected) || !vis.has(e.source) || !vis.has(e.target) || (activeVerb && !e.shared.includes(activeVerb)));
  }
  function showHover(d, e) {
    if (selected === d.id) return;
    const h = $("hover-card"); h.innerHTML = `<img src="${esc(d.photo?.path || d.silhouette)}" alt=""><strong>${esc(d.name)}</strong><small>${esc(d.actions.join(" · "))}</small>`; h.hidden = false; positionHover(e);
  }
  function positionHover(e) {
    const h = $("hover-card"); if (h.hidden) return;
    const r = document.querySelector(".network").getBoundingClientRect();
    let x = e.clientX - r.left + 16, y = e.clientY - r.top + 16;
    x = Math.max(5, Math.min(x, r.width - h.offsetWidth - 8)); y = Math.max(5, Math.min(y, r.height - h.offsetHeight - 8));
    h.style.left = x + "px"; h.style.top = y + "px";
  }
  function hideHover() { $("hover-card").hidden = true }
  function select(id) {
    selected = id; const d = ids.get(id); if (!matches(d)) { activeVerb = null; searchText = ""; $("search").value = "" }
    hideHover(); $("record").hidden = false;
    $("record-no").textContent = `ARTIFACT ${d.no} / ${data.length}`;
    const connected = allEdges.filter(e => e.source === id || e.target === id).map(e => ({ d: ids.get(e.source === id ? e.target : e.source), shared: e.shared })).sort((a, b) => b.shared.length - a.shared.length || a.d.name.localeCompare(b.d.name));
    const photo = d.photo;
    $("record-body").innerHTML = `
 <div class="record-meta">${esc(d.category)}</div>
 <h2 class="record-title">${esc(d.name)}</h2>
 <div class="photo-row">
 <figure><img src="${esc(d.silhouette)}" alt="Red silhouette of ${esc(d.name)}"><figcaption>${d.extracted ? "Photo derived mask" : "Schematic"}</figcaption></figure>
 <figure><img src="${esc(photo?.path || d.silhouette)}" alt="${photo ? "Reference photograph" : "Schematic drawing"}"><figcaption>${photo ? "Reference image" : "No verified photo"}</figcaption></figure></div>
 ${photo ? `<div class="credit">${esc(photo.author)} · <a href="${safeUrl(photo.licenseUrl || photo.source)}" target="_blank" rel="noopener">${esc(photo.license)}</a> · <a href="${safeUrl(photo.source)}" target="_blank" rel="noopener">Original image</a></div>` : '<div class="credit">Original schematic; no reference image included.</div>'}
 <section class="record-section"><h3>01 / Intended use</h3><p>${esc(d.purpose)}</p></section>
 <section class="record-section"><h3>02 / Condition of use</h3><p>${esc(d.condition)}</p></section>
 <section class="record-section"><h3>03 / Grammar of action</h3><div class="verb-row">${d.actions.map(v => `<button class="verb-chip" data-v="${esc(v)}">${esc(v)}</button>`).join('<span aria-hidden="true">·</span>')}</div></section>
 <details class="break-box" open><summary>04 / Break the grammar</summary><p><i>Deviation:</i> ${esc(d.deviation)}</p><p><i>Possible consequence:</i> ${esc(d.consequence)}</p></details>
 <section class="record-section"><h3>05 / Shared actions · ${connected.length} related</h3><div class="related-list">${connected.map(o => `<button class="related-btn" data-id="${esc(o.d.id)}" title="${esc(o.shared.join(', '))}">${esc(o.d.name)} <small>(${esc(o.shared.join(', '))})</small></button>`).join("") || "No shared action in this sample."}</div></section>
<section class="record-section"><h3>Prescription</h3><p>${esc(d.projectRelevance)}</p></section>`;
    $("record-body").querySelectorAll("[data-v]").forEach(b => b.onclick = () => setVerb(b.dataset.v));
    $("record-body").querySelectorAll("[data-id]").forEach(b => b.onclick = () => select(b.dataset.id));
    $("record-body").scrollTop = 0;
    refresh();
  }
  const method = `
<h2>Objects are scripts.</h2><p><i>An experimental index of the actions that designed objects ask of us.</i></p>
<p>We typically ask what a machine does for us. This project reverses the question: what does a machine require of the body, the person or the surrounding environment in order to become useful? The atlas assembles fifty artifacts and treats their expected patterns of action as a visual vocabulary.</p>
<div class="method-grid">
 <div class="method-cell"><span class="mono">01 — Sara Ahmed</span><h3>Identify intended use</h3><blockquote>“Use is distributed between persons and things.”</blockquote><p><small><i>What's the Use?</i>, p. 7.</small></p><p>Record the intended function and the conditions that make use possible.</p></div>
 <div class="method-cell"><span class="mono">02 — Langdon Winner</span><h3>Locate the constraint</h3><blockquote>“technical arrangements that precede the use of the things in question”</blockquote><p><small>“Do Artifacts Have Politics?”, p. 125.</small></p><p>Examine how material or technical arrangements privilege some ways of acting over others.</p></div>
 <div class="method-cell"><span class="mono">03 — Philip E. Agre</span><h3>Encode the action</h3><blockquote>“The resulting grammar is then given a normative force.”</blockquote><p><small>“Surveillance and Capture,” p. 110.</small></p><p>Represent observable actions as discrete verbs, inspired by Agre's grammar of capture. Not every artifact actually records data.</p></div>
</div>
<h3>From reading to atlas</h3><ol><li>Collect a purposive sample of 50 recognizable artifact types across six everyday domains.</li><li>For each one, identify its intended use, conditions of use, and a small set of actions in a controlled vocabulary.</li><li>Consider one hypothetical deviation and the consequence it might produce.</li><li>Connect objects when they share a coded action. All possible connections are present in the data; the default graph uses a sparse chain per verb plus multi-verb links to keep the field readable. Selecting a node reveals every shared-action relationship.</li><li>Extract the foreground of reference photographs when the resulting silhouette is recognizable. When the object is not isolated cleanly, use an original schematic instead.</li></ol>
<h3>Descriptive data</h3><p>${data.length} artifact types · ${verbs.length} distinct action words · ${totalActions} coded action assignments · ${allEdges.length} object pairings with at least one common verb. These are counts of this project's interpretive coding, not frequencies of real-world behavior. The network layout is a visual arrangement, not a statistical model.</p>
<p>The codebook intentionally selects only some observable actions. Terms apply to the relevant participant or system (e.g. RECORD for a camera). The same action does not imply the same outcome or political significance. No users were tested; the use cases and consequences are speculative examples.</p>
<h3>Useful / useless</h3><p>A machine is useful when it enables a desired action, and becomes useless to a person when its design makes that action inaccessible.</p>
<h3>Why a machine?</h3><p>This website is itself a classificatory machine: it takes the research records as input, encodes them as action labels, and generates relationships as output. Its usefulness is critical rather than productive: it reveals assumptions built into objects but doesn't optimize or automate the everyday activities it depicts.</p>`;
  const bibliography = `
  <h2>Sources & attribution</h2>

  <h3>References</h3>
  <ul>
    <li>
      Ahmed, Sara. <i>What's the Use? On the Uses of Use.</i>
      Duke University Press, 2019.
    </li>
    <li>
      Winner, Langdon. “Do Artifacts Have Politics?”
      <i>Daedalus</i>, vol. 109, no. 1, 1980.
    </li>
    <li>
      Agre, Philip E. “Surveillance and Capture: Two Models of Privacy.”
      <i>The Information Society</i>, vol. 10, no. 2, 1994.
    </li>
  </ul>

  <h3>Supporting Readings</h3>
  <ul>
    <li>
      Marx, Leo. “Technology: The Emergence of a Hazardous Concept.”
      <i>Technology and Culture</i>, vol. 51, no. 3, 2010, pp. 561–577.
    </li>
    <li>
      Larkin, Brian. “The Politics and Poetics of Infrastructure.”
      <i>Annual Review of Anthropology</i>, vol. 42, 2013, pp. 327–343.
    </li>
  </ul><h3>Reference photographs</h3><p>Freely licensed reference images were collected via Wikimedia APIs. Titles, authors, source pages, and license links are listed below. Images are resized and, for selected silhouettes, the foreground is extracted and recolored red; applicable attribution and share-alike terms are preserved for derivatives. Photos illustrate artifact types, not necessarily the particular model in the scenario. No photographs are collected from visitors.</p><ol class="source-list">${byName.map(d => `<li><b>${esc(d.name)}</b> — ${d.photo ? `<a href="${safeUrl(d.photo.source)}" target="_blank" rel="noopener">${esc(d.photo.title)}</a><small>${esc(d.photo.author)} · <a href="${safeUrl(d.photo.licenseUrl || d.photo.source)}" target="_blank" rel="noopener">${esc(d.photo.license)}</a> · resized${d.extracted ? ", foreground extracted, red recolor" : ""}</small>` : "Original vector illustration; no external photo."}</li>`).join("")}</ol>`;
  const dialog = $("info-dialog");
  function openInfo(k, html) { $("info-kicker").textContent = k; $("info-content").innerHTML = html; dialog.showModal(); $("info-content").scrollTop = 0 }
  $("method-btn").onclick = () => openInfo("RESEARCH / METHODOLOGY", method);
  $("sources-btn").onclick = () => openInfo("RESEARCH / BIBLIOGRAPHY", bibliography);
  $("atlas-btn").onclick = () => dialog.open && dialog.close();
  $("close-dialog").onclick = () => dialog.close();
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close() });
  $("footer-stat").textContent = `${data.length} OBJECTS / ${verbs.length} ACTIONS / ${allEdges.length} CONNECTIONS`;
  refresh();
})();
