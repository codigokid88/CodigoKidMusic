window.CKM = window.CKM || {};
CKM.liked = JSON.parse(localStorage.getItem("ckm_liked") || "[]");
CKM.playlists = JSON.parse(localStorage.getItem("ckm_playlists") || "[]");
CKM.escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
CKM.save = () => { localStorage.setItem("ckm_liked", JSON.stringify(CKM.liked)); localStorage.setItem("ckm_playlists", JSON.stringify(CKM.playlists)); };
CKM.toast = message => {
  const el = document.getElementById("toastMessage"); el.textContent = message; el.classList.add("show");
  clearTimeout(CKM.toastTimer); CKM.toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
};
CKM.showView = function(name) {
  document.querySelectorAll(".content-view").forEach(el => el.classList.add("hidden"));
  const view = document.getElementById(name+"View"); if (view) view.classList.remove("hidden");
  document.querySelectorAll(".nav-link").forEach(el => el.classList.toggle("active", el.dataset.view === name));
  if (name === "library") CKM.renderLibrary();
  if (name === "liked") CKM.renderLiked();
};
CKM.trackKey = t => t.id;
CKM.isLiked = t => CKM.liked.some(x => x.id === t.id);
CKM.toggleLike = function(track) {
  if (!track) return;
  if (CKM.isLiked(track)) CKM.liked = CKM.liked.filter(x => x.id !== track.id);
  else CKM.liked.unshift(track);
  CKM.save(); CKM.updateLikeButton(); CKM.renderLiked(); CKM.renderLibrary();
  CKM.toast(CKM.isLiked(track) ? "Adicionada às músicas curtidas." : "Removida das músicas curtidas.");
};
CKM.updateLikeButton = function() {
  const b = document.getElementById("nowLike"); const liked = CKM.currentTrack && CKM.isLiked(CKM.currentTrack);
  b.textContent = liked ? "♥" : "♡"; b.classList.toggle("liked", !!liked);
};
CKM.renderResults = function(tracks, containerId="resultsList") {
  const container = document.getElementById(containerId);
  if (!tracks.length) { container.innerHTML = '<div class="empty-state"><div>♫</div><strong>Nenhum resultado encontrado</strong><p>Tente pesquisar por outro nome.</p></div>'; return; }
  container.innerHTML = tracks.map((t,i)=>`
    <div class="result-row">
      <img class="result-thumb" src="${CKM.escapeHTML(t.image)}" alt="" loading="lazy">
      <div class="result-info"><strong>${CKM.escapeHTML(t.title)}</strong><span>${CKM.escapeHTML(t.artist)}</span></div>
      <button class="row-like" data-like="${i}" title="Curtir">${CKM.isLiked(t)?"♥":"♡"}</button>
      <button class="row-play" data-play="${i}" title="Reproduzir">▶</button>
    </div>`).join("");
  container.querySelectorAll("[data-play]").forEach(b=>b.addEventListener("click",()=>CKM.playTrack(tracks[Number(b.dataset.play)],tracks,Number(b.dataset.play))));
  container.querySelectorAll("[data-like]").forEach(b=>b.addEventListener("click",()=>{CKM.toggleLike(tracks[Number(b.dataset.like)]);CKM.renderResults(tracks,containerId);}));
};
CKM.search = async function(query) {
  if (!query.trim()) return;
  CKM.showView("search");
  document.getElementById("searchInput").value = query;
  document.getElementById("largeSearchInput").value = query;
  document.getElementById("resultsTitle").textContent = `Resultados para “${query}”`;
  document.getElementById("resultCount").textContent = "Pesquisando…";
  document.getElementById("resultsList").innerHTML = '<div class="empty-state"><div>♫</div><strong>Buscando no YouTube…</strong><p>Aguarde um instante.</p></div>';
  try {
    const tracks = await CKM.searchYouTube(query);
    CKM.lastResults = tracks;
    document.getElementById("resultCount").textContent = `${tracks.length} resultados`;
    CKM.renderResults(tracks);
    if (!tracks.length) CKM.toast("Não encontramos resultados para essa pesquisa.");
  } catch (error) {
    document.getElementById("resultCount").textContent = "";
    document.getElementById("resultsList").innerHTML = `<div class="empty-state"><div>!</div><strong>Não foi possível pesquisar</strong><p>${CKM.escapeHTML(error.message)}</p></div>`;
  }
};
CKM.renderLiked = function() {
  document.getElementById("likedMeta").textContent = `${CKM.liked.length} ${CKM.liked.length===1?"música":"músicas"}`;
  CKM.renderResults(CKM.liked,"likedList");
  document.getElementById("libraryLikedCount").textContent = CKM.liked.length;
};
CKM.renderLibrary = function() {
  document.getElementById("libraryLikedCount").textContent = CKM.liked.length;
  document.getElementById("libraryPlaylistCount").textContent = CKM.playlists.length;
  const grid = document.getElementById("playlistGrid");
  grid.innerHTML = CKM.playlists.length ? CKM.playlists.map((p,i)=>`<button class="playlist-card" data-playlist="${i}"><div class="playlist-art">♫</div><strong>${CKM.escapeHTML(p.name)}</strong><span>${p.tracks.length} músicas</span></button>`).join("") : '<div class="empty-state"><div>▤</div><strong>Suas playlists aparecerão aqui</strong><p>Crie uma playlist para organizar suas músicas.</p></div>';
  grid.querySelectorAll("[data-playlist]").forEach(b=>b.addEventListener("click",()=>CKM.openPlaylist(Number(b.dataset.playlist))));
};
CKM.createPlaylist = function() {
  const name = prompt("Qual será o nome da playlist?");
  if (!name || !name.trim()) return;
  CKM.playlists.push({name:name.trim(),tracks:[]}); CKM.save(); CKM.renderLibrary(); CKM.toast("Playlist criada!");
};
CKM.openPlaylist = function(index) {
  const p = CKM.playlists[index]; if (!p) return;
  const title = prompt(`Playlist: ${p.name}\nDigite 1 para adicionar a música atual ou 2 para voltar.`);
  if (title === "1" && CKM.currentTrack) {
    if (!p.tracks.some(t=>t.id===CKM.currentTrack.id)) p.tracks.push(CKM.currentTrack);
    CKM.save(); CKM.renderLibrary(); CKM.toast("Música adicionada à playlist.");
  } else if (p.tracks.length) {
    CKM.showView("search"); document.getElementById("resultsTitle").textContent=p.name; CKM.renderResults(p.tracks);
  }
};
document.addEventListener("DOMContentLoaded",()=>{
  document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>CKM.showView(b.dataset.view)));
  const doSearch=()=>CKM.search(document.getElementById("searchInput").value);
  document.getElementById("searchButton").addEventListener("click",doSearch);
  document.getElementById("searchInput").addEventListener("keydown",e=>{if(e.key==="Enter")doSearch();});
  const largeSearch=()=>CKM.search(document.getElementById("largeSearchInput").value);
  document.getElementById("largeSearchButton").addEventListener("click",largeSearch);
  document.getElementById("largeSearchInput").addEventListener("keydown",e=>{if(e.key==="Enter")largeSearch();});
  ["heroSearch","quickSearch"].forEach(id=>document.getElementById(id).addEventListener("click",()=>{CKM.showView("search");document.getElementById("largeSearchInput").focus();}));
  document.getElementById("topSearch").addEventListener("click",()=>document.getElementById("searchInput").focus());
  document.querySelectorAll("[data-query]").forEach(b=>b.addEventListener("click",()=>CKM.search(b.dataset.query)));
  document.getElementById("popularSearch").addEventListener("click",()=>CKM.search("músicas populares 2026"));
  ["createPlaylist","libraryCreate"].forEach(id=>document.getElementById(id).addEventListener("click",CKM.createPlaylist));
  document.getElementById("nowLike").addEventListener("click",()=>CKM.toggleLike(CKM.currentTrack));
  document.getElementById("playPauseButton").addEventListener("click",CKM.togglePlayback);
  document.getElementById("nextButton").addEventListener("click",CKM.next);
  document.getElementById("previousButton").addEventListener("click",CKM.previous);
  document.getElementById("shuffleButton").addEventListener("click",e=>{CKM.isShuffle=!CKM.isShuffle;e.currentTarget.classList.toggle("control-active",CKM.isShuffle);CKM.toast(CKM.isShuffle?"Modo aleatório ativado.":"Modo aleatório desativado.");});
  document.getElementById("repeatButton").addEventListener("click",e=>{CKM.repeatMode=CKM.repeatMode?0:1;e.currentTarget.classList.toggle("control-active",!!CKM.repeatMode);CKM.toast(CKM.repeatMode?"Repetir música ativado.":"Repetição desativada.");});
  document.getElementById("volumeControl").addEventListener("input",e=>{if(CKM.playerReady)CKM.ytPlayer.setVolume(Number(e.target.value));});
  document.getElementById("closePlayer").addEventListener("click",()=>document.getElementById("youtubeStage").classList.remove("visible"));
  CKM.renderLibrary(); CKM.renderLiked();
});
