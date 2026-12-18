window.CKM = window.CKM || {};
CKM.currentTrack = null;
CKM.queue = [];
CKM.queueIndex = -1;
CKM.ytPlayer = null;
CKM.playerReady = false;
CKM.isShuffle = false;
CKM.repeatMode = 0; // 0 desligado, 1 repetir faixa
window.onYouTubeIframeAPIReady = function() {
  CKM.ytPlayer = new YT.Player("youtubePlayer", {
    height: "169", width: "300", videoId: "",
    playerVars: {playsinline:1, rel:0, modestbranding:1},
    events: {
      onReady: () => { CKM.playerReady = true; },
      onStateChange: event => {
        if (event.data === YT.PlayerState.PLAYING) {
          document.getElementById("playPauseButton").textContent = "Ⅱ";
          document.getElementById("youtubeStage").classList.add("visible");
          CKM.updateLikeButton();
        }
        if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) {
          document.getElementById("playPauseButton").textContent = "▶";
        }
        if (event.data === YT.PlayerState.ENDED) {
          if (CKM.repeatMode === 1) CKM.playCurrent();
          else CKM.next();
        }
      }
    }
  });
};
CKM.playTrack = function(track, queue = null, index = -1) {
  CKM.currentTrack = track;
  if (queue) { CKM.queue = queue; CKM.queueIndex = index; }
  CKM.renderNowPlaying();
  document.getElementById("youtubeStage").classList.add("visible");
  if (CKM.playerReady) CKM.ytPlayer.loadVideoById(track.id);
  else CKM.toast("Carregando o player do YouTube…");
};
CKM.playCurrent = function() { if (CKM.currentTrack && CKM.playerReady) CKM.ytPlayer.loadVideoById(CKM.currentTrack.id); };
CKM.togglePlayback = function() {
  if (!CKM.currentTrack) { CKM.toast("Pesquise e escolha uma música primeiro."); return; }
  if (!CKM.playerReady) return;
  const state = CKM.ytPlayer.getPlayerState();
  if (state === YT.PlayerState.PLAYING) CKM.ytPlayer.pauseVideo(); else CKM.ytPlayer.playVideo();
};
CKM.next = function() {
  if (!CKM.queue.length) return;
  let next = CKM.isShuffle ? Math.floor(Math.random()*CKM.queue.length) : (CKM.queueIndex + 1) % CKM.queue.length;
  CKM.queueIndex = next; CKM.playTrack(CKM.queue[next], CKM.queue, next);
};
CKM.previous = function() {
  if (!CKM.queue.length) return;
  let prev = (CKM.queueIndex - 1 + CKM.queue.length) % CKM.queue.length;
  CKM.queueIndex = prev; CKM.playTrack(CKM.queue[prev], CKM.queue, prev);
};
CKM.formatTime = seconds => {
  if (!Number.isFinite(seconds)) return "0:00";
  const m = Math.floor(seconds/60), s = Math.floor(seconds%60);
  return `${m}:${String(s).padStart(2,"0")}`;
};
CKM.renderNowPlaying = function() {
  const t = CKM.currentTrack; if (!t) return;
  document.getElementById("nowTitle").textContent = t.title;
  document.getElementById("nowArtist").textContent = t.artist;
  const cover = document.getElementById("nowCover");
  cover.innerHTML = t.image ? `<img src="${CKM.escapeHTML(t.image)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:4px">` : "♫";
  CKM.updateLikeButton();
};
CKM.updateProgress = function() {
  if (!CKM.playerReady || !CKM.currentTrack) return;
  const current = CKM.ytPlayer.getCurrentTime() || 0, duration = CKM.ytPlayer.getDuration() || 0;
  document.getElementById("currentTime").textContent = CKM.formatTime(current);
  document.getElementById("duration").textContent = CKM.formatTime(duration);
  document.getElementById("progressFill").style.width = duration ? `${current/duration*100}%` : "0%";
};
setInterval(() => { if (window.CKM?.updateProgress) CKM.updateProgress(); }, 700);
