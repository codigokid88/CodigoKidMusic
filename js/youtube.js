window.CKM = window.CKM || {};
CKM.searchYouTube = async function(query) {
  const key = window.CKM_CONFIG?.YOUTUBE_API_KEY;
  if (!key || key === "COLOQUE_SUA_CHAVE_AQUI") {
    throw new Error("Adicione sua chave da YouTube Data API v3 no arquivo js/config.js.");
  }
  const params = new URLSearchParams({
    part: "snippet", type: "video", videoCategoryId: "10",
    q: query, maxResults: String(window.CKM_CONFIG.MAX_RESULTS || 12),
    key
  });
  const response = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "Não foi possível pesquisar no YouTube.");
  return (data.items || []).map(item => ({
    id: item.id.videoId,
    title: item.snippet.title,
    artist: item.snippet.channelTitle,
    image: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.medium?.url || "",
    publishedAt: item.snippet.publishedAt
  })).filter(item => item.id);
};
