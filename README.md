# CodigoKidMusic

Interface musical inspirada no Spotify, com pesquisa de vídeos musicais no YouTube e reprodução pelo YouTube IFrame Player.

## Como executar
1. Extraia o ZIP.
2. Abra `js/config.js` e coloque sua chave da YouTube Data API v3 em `YOUTUBE_API_KEY`.
3. Execute o projeto por um servidor local (recomendado: extensão Live Server do VS Code). Não abra por `file://`.
4. Acesse o endereço local fornecido pelo Live Server.

## Configurar a API do YouTube
1. Acesse https://console.cloud.google.com/
2. Crie ou selecione um projeto no Google Cloud.
3. Ative **YouTube Data API v3**.
4. Crie uma chave de API.
5. Restrinja a chave por HTTP referrer para os domínios em que o site será publicado e restrinja a API permitida para YouTube Data API v3.
6. Cole a chave em `js/config.js`.

## Recursos incluídos
- Pesquisa de vídeos/canais musicais usando YouTube Data API v3.
- Reprodução pelo YouTube IFrame Player API.
- Curtidas e playlists armazenadas no LocalStorage.
- Player com play/pause, próximo/anterior na fila, aleatório, repetir e volume.
- Layout responsivo para desktop e celular.

## Observações importantes
- O YouTube Data API não fornece um serviço oficial de streaming de áudio do YouTube Music. A pesquisa retorna vídeos do YouTube e a reprodução acontece no player oficial incorporado.
- Alguns vídeos podem não permitir reprodução incorporada, estar indisponíveis por região ou ter restrições impostas pelo titular dos direitos.
- A chave usada no frontend pode ser vista por visitantes. Restrinja-a por HTTP referrer e monitore cotas. Para um projeto público/comercial, prefira um backend que intermedeie as chamadas à API e proteja credenciais.
- A busca usa a cota da YouTube Data API; cada pesquisa `search.list` consome cota. Consulte os limites e termos atuais do YouTube API Services.
- Playlists e curtidas ficam apenas no navegador atual; ainda não há contas/sincronização entre dispositivos.
