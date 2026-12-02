# Ministério Deus é Vida

## Estabilização do Quiz Show e escala — 30/11/2026
- [x] Confirmar rota, recuperar escala inicial e primeira publicação com concorrência.
- [x] Corrigir localização do PIN, configuração de rodadas, estados e participantes.
- [x] Persistir reconexão segura, pontuação e sincronização; 29 testes direcionados aprovados.
- [ ] Teste no navegador — bloqueado: o banco de dados foi pausado durante a verificação.
- [ ] Verificar criação e controle reais com sessão pastoral autorizada e autenticador.

## PIN personalizado do Quiz Show — 29/11/2026
- [x] Permitir códigos personalizados idênticos na criação, armazenamento e entrada, sem máscaras ou limites de digitação.
- [x] Verificar exemplos e preservação exata em 15 testes; unicidade confirmada no banco; mensagem de código inexistente testada no navegador em computador e celular.
- [ ] Validar criação e entrada de sala real com código personalizado — depende de sessão pastoral autorizada com autenticador; a sessão disponível não corresponde à identidade pastoral protegida.

## Quiz Show — Desafio Bíblico — 25/11/2026
- [x] Acrescentar a terceira opção independente sem modificar o Quiz Bíblico nem o Espaço Kids existentes.
- [x] Implementar partida individual com categorias, dificuldades, cronômetro, pontos, explicações, medalhas, histórico e ranking.
- [x] Implementar salas multiplayer por PIN, participação por apelido, sincronização, pontuação validada no servidor e pódio.
- [x] Acrescentar gestão pastoral própria de perguntas, categorias e partidas, preservando permissões e painéis existentes.
- [x] Partida individual testada no navegador (1280/390px): resposta validada no servidor, pontos, explicação, sem rolagem lateral nem erros.
- [ ] Testar sala por PIN ao vivo e gestão de perguntas — depende de sessão pastoral com autenticador.
- [x] Confirmado: todas as novas implementações e cores, inclusive o vermelho das alternativas, ficam somente na nova seção Quiz Show.

## Décima primeira imagem do banner — 24/11/2026
- [x] Incluir a arte "Campanha da Semente — 365 dias de semear" como décima primeira imagem do banner interativo, na última posição da sequência.
- [x] Navegação conferida no navegador: contador 11 de 11 pela seta anterior, arte carregada por inteiro (1599×583 exibida a 1200×439, proporção preservada, sem cortes nem barras), sem rolagem horizontal em 1280 e 390px. Duzentos e setenta e quatro testes e compilação aprovados.


## Décima imagem do banner — 23/11/2026
- [x] Incluir a arte "Rosh Hashaná 5787 — O Ano da Espada e da Coroa" como décima imagem do banner interativo, na última posição da sequência.
- [x] Navegação conferida no navegador: contador 1/10, ida à décima imagem pela seta anterior, retorno à primeira pela seta seguinte, pausa, arte carregada sem cortes nem rolagem horizontal em 1280 e 390px. Duzentos e setenta e quatro testes e compilação aprovados.


## Painéis de votação e ofertas — 23/11/2026
- [x] Reposicionar a cestinha no espaço superior direito indicado, dentro da faixa da Pregação da Semana.
- [x] Recolher a pergunta e o botão da votação sob o título Pregação da Semana, mantendo o segundo nível de abertura.
- [x] Doze testes aprovados; computador e celular confirmaram posição, abertura em dois níveis, recolhimento total, janela de ofertas, retorno de foco e ausência de rolagem horizontal ou erros.
- [x] Agrupar período, opções, votos e administração da Pregação da Semana em painel recolhível e acessível.
- [x] Substituir o cartão estático de ofertas por uma única cestinha flutuante dourada com janela, cópia da chave e fechamento acessível.
- [x] Adicionar ordenação persistente à lista pastoral, com setas e sem alterar a votação em andamento, o sorteio ou os votos.
- [x] Quinze testes aprovados para painéis, cópia, permissões e ordenação; navegador em 1280/390px confirmou rolagem fixa, teclado, retorno de foco e ausência de transbordamento ou erros.
- [ ] Validar gravação e releitura da ordem com a conta pastoral real — depende de sessão pastoral com autenticador; nenhuma permissão foi alterada para testar.

## Escala permanente — 19/11/2026
- [x] Revisões imutáveis e sequência oficial iniciada em 18/11 persistidas; ajustes futuros, validação pastoral e proteção contra gravação desatualizada.
- [x] Próximo culto automático, semanas atuais/futuras e histórico recolhível; edição individual, temas, ciclo e prévia conectados às páginas existentes.
- [x] 20 testes aprovados: oito datas iniciais, continuidade em 2027, preservação histórica, prévia/confirmação/cancelamento/falha e bloqueio comum. Página real em 1280/390px, histórico e conta de membro conferidos sem erros ou transbordamento; compilação aprovada.
- [ ] Validar gravação e releitura pela conta pastoral real — depende da sessão pastoral com autenticador; não foram concedidas permissões para testar.

## Versículo do Dia — 16/11/2026
- [x] Quatorze passagens NTLH conferidas na YouVersion/SBB com fontes registradas e reflexões separadas do texto bíblico.
- [x] Seção existente atualizada diariamente em São Paulo, com ordem aleatória estável e sem repetir sete dias recentes; conteúdo editorial antigo preservado sem bloquear a troca diária.
- [x] Nove testes passaram: mudança de dia com página aberta, retorno após suspensão, recarga estável e exclusão recente ao longo de 800 dias. Leitura e compartilhamento em 1280/768/390px sem erros ou transbordamento; compilação aprovada.

## Botão Baixar aplicativo — 14/11/2026
- [x] Revisão transversal: instalação/retorno após entrada e impressão seguem a regra; relatórios CSV revogavam a URL imediatamente. Prévia de foto e mídias não são downloads; resumos e notificações automáticos não entregam arquivos. Auditoria e autorização de relatórios preservadas.
- [x] Vinte testes aprovados: entrega compartilhada, limpeza tardia, bloqueio e mensagens; arquivo CSV recebido e aberto em 1280/390px com nome/extensão preservados, usando só conteúdo de teste em memória.
- [ ] Validar geração e download no painel pastoral real — depende de sessão pastoral com duas etapas; nenhum acesso ou registro foi alterado para testar.
- [x] Diagnóstico: botão de instalação, não arquivo; consulta de entrada antecedia prompt nativo, com risco de perda da ativação do toque e sem bloqueio/feedback.
- [x] Verificar entrada antes do clique, bloquear repetição, tratar cancelamento/falha e confirmar instalação somente pelo dispositivo; manter manifesto sem cache e entrada obrigatória.
- [x] Nove testes aprovados; manifesto acessível, clique autenticado e orientações em 1280/768/390px sem erros ou transbordamento.
- [ ] Confirmar instalação real em iPhone/Android/Edge — depende de aparelho e navegador fora da prévia; não existe arquivo APK nem link de loja configurado.

## Louvores no Spotify — 13/11/2026
- [x] URL oficial salva nos contatos existentes; seção pública após vídeos, player oficial em tema neutro e alternativa externa permanente.
- [x] Player carregou a playlist “Playlist Deus é Vida #1”; link externo confirmado em nova aba e telas de 1280, 768 e 390px sem transbordamento ou erros. Reprodução sujeita às limitações do Spotify.

## Abertura da votação oficial — 13/11/2026
- [x] Votação oficial autorizada aberta com os três temas da imagem, encerramento em 14/11/2026 às 20h de São Paulo e resultados após votar; configuração confirmada no banco, sem votos artificiais.
- [x] Conta do solicitante em 1280, 768 e 390px: clique na borda, toque e teclado selecionam um único tema dourado e habilitam Confirmar meu voto, sem erros ou rolagem horizontal. 16 testes aprovados.
- [ ] Conferir envio e leitura de um voto oficial — depende de participação voluntária do titular; não enviar voto na conta dele nem contaminar resultados com testes.

## Revalidação de banner, votação e Spotify — 12/11/2026
- [x] Manter bloqueado um voto já confirmado mesmo sem resultados atualizados; priorizar votação aberta agora sobre abertura futura. 19 testes passaram, incluindo seleção única e votações programadas/encerradas.
- [x] Banner em movimento e estados indisponíveis conferidos em 1280, 768 e 390px, preservando artes e ordem, sem erros nem rolagem horizontal; compilação aprovada.
- [x] Destino real do Spotify fornecido e conferido em 13/11; votação oficial autorizada aberta e controles conferidos.

## Correção de banner, votação e Spotify — 11/11/2026
- [x] Reaproximar o banner do topo, preservando votação acima e oração imediatamente abaixo; Dicas para Mulheres após oração.
- [x] Corrigir seleção única por votação, prioridade do voto salvo e bloqueio imediato de envio repetido; área inteira da opção clicável e foco visível.
- [x] Verificar carrossel com nove artes e movimento reduzido em 1280, 768 e 390px; navegação manual funcional e sem erros.
- [x] Votação oficial autorizada aberta em 13/11: toque, clique e teclado conferidos com conta real; confirmação coberta por testes isolados. Envio real aguarda participação voluntária do titular.
- [x] Destino oficial do Spotify cadastrado e conferido em 13/11.

## Spotify — 11/11/2026
- [x] Preparar ícone no topo e campo de playlist nos contatos oficiais, reaproveitando a gravação pastoral e validação no servidor.
- [x] Ícone e foco conferidos em 1280, 977, 768, 390 e 360px, sem transbordamento ou erros; 16 testes aprovados.
- [x] Playlist oficial fornecida e confirmada em 13/11, sem links inventados.

## Participação semanal — 11/11/2026
- [x] Votação acima do banner: três temas, voto único persistente, prazos e gestão pastoral; exemplo público sem votos fictícios.
- [x] Escala automática de quatro semanas na programação e na página inicial; data-base demonstrativa 09/11/2026 ajustável pela liderança.
- [x] Dicas Gospel para Mulheres abaixo da votação; reutiliza Conteúdos para imagens, revisão, programação, destaque pela ordem e histórico.
- [x] Avisos com inscrição autorizada, worker sem cache, VAPID criptografado, deduplicação e monitoramento agendado a cada 15 minutos, inicialmente desligado; alternativa manual no site e teste por dispositivo.
- [x] 19 testes selecionados e telas em 1280, 768 e 390px; voto real na conta de membro persistiu após atualizar e ficou bloqueado, acesso pastoral negado ao membro; votação temporária removida.
- [ ] Ativar monitoramento real — Google rejeita YOUTUBE_API_KEY com API_KEY_INVALID; depende de chave válida e publicação do novo callback e segredo.
- [ ] Testar criação/edição pastoral e recebimento push em aparelho instalado — depende de sessão pastoral AAL2 e permissão em dispositivo suportado; nenhuma autoridade foi concedida para testar.

## Quiz Bíblico — 11/11/2026
- [x] Três corações dourados, avisos imediatos, bloqueio após três erros e reinício de vidas, pontos e progresso sem registrar a tentativa interrompida.
- [x] Sons curtos distintos somente após respostas, com controle acessível mantido durante a sessão; áudio independente do Espaço Kids.
- [x] Navegador em 1280, 768 e 360px: três erros, bloqueio, nenhuma gravação no ranking, reinício, acerto sem perda de vida e silêncio ao desativar; sem erros ou rolagem horizontal. 34 testes aprovados; aparelhos físicos não testados.

## Armadura de Deus — 11/11/2026
- [x] Composição completa original e seis camadas extraídas da mesma arte; guerreiro sério com túnica antiga e início descalço, couraça no tórax e escudo original inspirado na referência.
- [x] Seis encaixes, conclusão, reinício, imagens carregadas e dimensões estáveis verificados no navegador em 1280, 768 e 360px, incluindo toque; sem erros ou transbordamento. Demais jogos preservados; aparelhos físicos não testados.

## Armadura de Deus — 10/11/2026
- [x] Guerreiro 3D vestido harmonizado com as peças originais; seis encaixes proporcionais sem deformação, com rosto preservado sob o capacete.
- [x] Seleção, seis encaixes, conclusão e reinício verificados no navegador em 1280, 768 e 360px, incluindo toque; sem transbordamento ou erros. 32 testes aprovados. Aparelhos físicos não testados.

## Revisão dos jogos — 10/11/2026
- [x] Corrigir enquadramento, elementos e seleção das sete diferenças nos dez cenários existentes: fundo inteiro 3:2, sem faixa cobrindo a cena, elementos proporcionais e marcadores sem preenchimento.
- [x] Revisar na tela os onze desenhos do Colorir, ampliar cores para 48px, permitir ampliar o desenho e corrigir árvores escondidas pelo terreno, sem trocar a coleção.
- [x] Navegador em 1280, 768 e 360px: sete acertos e reinício nos dez cenários; todas as regiões dos onze desenhos pintadas; desfazer, limpar, reinício e ampliação aprovados. Toque e pintura por números também verificados; 32 testes aprovados, sem erros. Não testado em aparelho físico.

## Auditoria de formulários — 05/11/2026
- [x] Mensagem única "Dados salvos com sucesso!" só após confirmação do servidor; campos de novos registros limpos apenas no sucesso e mantidos em falha; bloqueio de cliques repetidos (pedidos, testemunhos, registros pastorais, financeiro, planos, conteúdo, contatos, contribuição). Meus dados testado no navegador: limpa, mostra mensagem e dados voltam após atualizar. 109 testes aprovados.
- [ ] Testar formulários da liderança com conta pastoral AAL2 — nenhuma conta pastoral provisionada.

## Conteúdo e eventos — 30/10/2026
- [x] Remover Estudos Bíblicos da navegação, do rodapé, da página inicial e da página Igreja; rota /estudos-biblicos retirada (sem conteúdos cadastrados nesse tipo).
- [x] Remover Encontro de Varões da agenda; os demais encontros em preparação permanecem.
- [x] Remover a seção Louvores: item de navegação, página /playlists e pesquisa de louvores retirados; Leituras Cristãs (/ebooks) preservada (sem conteúdos cadastrados em playlist).
- [x] Painel administrativo de eventos: campo Categoria passa a sugerir Apresentação de Natal, Festa do Chocolate, Festa do Milho e Festa Tropical (com liberdade para digitar outros), e novo campo Local do evento, salvo no banco e usado pela agenda; título, descrição, imagem, data, horário, edição, publicação e exclusão já existentes foram preservados.

## Cadastro e mídia — 28/10/2026
- [x] Conta da imagem já existe e está confirmada; logs históricos não revelaram a causa anterior. Mensagens seguras distinguem erros de acesso, limites e confirmação; campos preservados em falha.
- [x] Controles de envio privado, prévia, substituição, remoção, exclusão múltipla, ordem e publicação integrados ao editor existente; nova Galeria de Vídeos separada da galeria de fotos. Arquivos privados só recebem leitura assinada após publicação autorizada.
- [x] Salvamento dos mesmos dados da própria conta confirmado com HTTP 200 e leitura após atualizar em 1280px e 390px; sucesso junto ao botão e acesso pastoral negado ao membro comum.
- [ ] Validar criação/confirmação de nova conta e Google com o titular; a causa específica da falha anterior não foi recuperada nos logs.
- [ ] Validar envio/substituição/exclusão/publicação real de mídias no painel com conta pastoral AAL2 — nenhuma identidade pastoral provisionada; não conceder permissões a conta comum para testar.

## Banner — 25–26/10/2026

- [x] 26/10 — primeira imagem substituída pela arte 1920×703 "Minha família nas mãos de Deus" (banner-minha-familia-1.jpeg) e contêiner do banner ajustado para aspect-ratio 1920/703, largura 100%, sem cortes nem rolagem horizontal
- [x] Substituir a primeira imagem do banner pela arte "Minha família nas mãos de Deus" enviada em 25/10: primeira imagem trocada no navegador, proporção preservada, sequência de nove, sem erros.
- [x] Incluir o cartaz vertical "Posso orar por você?" (Tiago 5:16) enviado em 26/10 como décima imagem, sem alterar as demais. Dez imagens conferidas no navegador: primeira e décima carregadas por inteiro, proporção preservada, troca a cada 3 segundos, sem transbordamento no celular; 103 testes aprovados.

## Autenticação e acesso — 25/10/2026
- [x] Cadastro com nome completo, senhas iguais e termos/privacidade; retorno privado validado sem alterar o guard existente; recuperação em /reset-password; Baixar aplicativo pede entrada. E-mail e Google já habilitados, confirmação de e-mail não alterada; site institucional público.
- [x] Quinze testes aprovados; navegador com conta real confirmou leitura de Meus dados, bloqueio pastoral para membro comum, visitante redirecionado e histórico sem dados após saída. Computador e celular sem transbordamento ou erros; aplicação compilada.
- [ ] Validar criação/confirmação de uma nova conta, entrada por senha, conclusão/cancelamento do Google e troca de senha por link recebido — exigem interação do titular com e-mail/Google; não criar conta fictícia nem alterar a senha da conta existente. Recuperação sem link e validações do cadastro verificadas.

## Cartaz no banner — 24/10/2026
- [x] Incluir o cartaz vertical do Aniversário do Pastor Saulo Ramos (01/11/2026, 9h, com café da manhã) como segunda imagem do banner principal, sem duplicar nem alterar as demais artes. Nove imagens, carregamento integral, proporção preservada, troca a cada 3 segundos, pausa e navegação manual conferidas em computador e celular, sem cortes; teste do banner e 97 testes aprovados.

## Ritmo do banner — 21/10/2026
- [x] Primeira troca vinculada ao carregamento da imagem, sem espera adicional de hidratação; seguintes a cada 3 segundos, transição de 500ms, loop reposicionando a primeira imagem original sem duplicação. Teste e navegador confirmaram ciclo completo, pausa, oito imagens carregadas e dimensões estáveis em computador e celular; sem erros.

## Navegação agrupada — 20/10/2026
- [x] Agrupar Igreja, Agenda e Eventos, Comunidade, Conteúdo e Apoie-nos, preservando Início e Contato; Israel possui submenu de Rosh Hashaná e Yom Kippur. Todos os destinos reutilizados, sem páginas novas; nove testes existentes aprovados. Navegação real por teclado e celular, fechamento, seleção e ausência de transbordamento confirmados; aplicação sem erros.

## Velocidade do banner — 20/10/2026
- [x] Reduzir intervalo de oito para seis segundos e preservar transição de 600ms; retorno à primeira imagem usa cópia de continuidade sem percurso reverso. Navegador confirmou tempo, loop completo, pausa, todas as imagens carregadas e dimensões estáveis em computador e celular, sem transbordamento; aplicação sem erros.

## Instalação por dispositivo — 20/10/2026
- [x] Substituir instruções genéricas por orientação curta para iPhone/Safari, Android e computador; manter instalação nativa quando oferecida e nunca anunciar instalação sem confirmação. Manifesto e ícones conferidos, sem cache de serviço; cinco testes e telas em navegador aprovados, sem cortes ou erros. Instalação em aparelho físico não verificada; nenhum link oficial de loja disponível.

## Meus dados — 20/10/2026
- [x] Confirmar automaticamente o vínculo ao salvar o cadastro: novo cadastro entra como membro ativo com entrada registrada; cadastro pendente existente confirmado; avisos reformulados. Novo cadastro real ainda não testado no navegador.

## Resumo semanal pastoral — 20/10/2026
- [x] Acrescentar totais reais de membros, visitantes e contribuições com destaques por Lovable AI, sem dados pessoais; primeiro resumo de 12–18/10 salvo e chamada confirmada com HTTP 200.
- [x] Persistir resumos privados e proteger leitura pastoral; agenda autenticada criada para segundas às 8h de São Paulo, com bloqueio de duplicidade e pausas por falha.
- [x] Testar cálculo e operações (11 testes), integração AI Gateway e bloqueio público (redirecionamento para entrada e callback 401); aplicação sem erros.
- [ ] Disponibilizar o novo callback na versão publicada — depende de publicar estas alterações; agenda cadastrada, mas execução publicada ainda não verificada.
- [ ] Validar leitura e retomada na área pastoral com sessão real — nenhuma identidade pastoral cadastrada; preservar acesso fechado com autenticador.

## Louvores — 20/10/2026
- [ ] Atender documento recebido às 19h22: mostrar miniaturas oficiais junto aos títulos, preservar vídeo selecionado se nova busca falhar e substituir chave pelo formulário seguro; validar pesquisa e reprodução após salvar.
- [x] Reavaliar a chave já salva e testar pesquisa real por adoração gospel: Google retornou HTTP 400 / API_KEY_INVALID e a página não exibiu resultados. Corrigir diagnóstico público com mensagens seguras, sem repassar credenciais ou resposta bruta do Google.
- [x] Revisar integração oficial: pesquisa pela YouTube Data API v3 e player por vídeo; remover busca externa genérica e combinar termo com categoria selecionada. Sem chave, informar indisponibilidade sem simular resultados.
- [x] Ampliar somente o coração existente para 240px no computador e 200px no celular; apresentação do fallback existente conferida isoladamente, sem deformação, novos recursos ou atrasos. A abertura normal foi rápida demais para capturar o estado transitório.
- [x] Trocar ícone por nota musical e organizar as oito categorias gospel; nenhum botão de pesquisa externa em Louvores.
- [ ] Confirmar resultados e reprodução reais dentro da página — YOUTUBE_API_KEY está salva, mas o Google a rejeita como inválida; depende de substituir por uma chave de API válida da YouTube Data API v3. Sem resultados reais, não foi possível testar reprodução; não simular nem anunciar ativação.
- [x] Testar navegação, categorias e apresentação no computador e celular; 14 testes de pesquisa passaram, sem erros de execução ou transbordamento; estado real sem chave verificado. Resultados/reprodução reais não verificados, pois falta a credencial.

## Imagens no banner principal — 20/10/2026
- [x] Incluir as sete imagens autorizadas no banner principal, preservando a campanha existente, proporções e datas originais; oito imagens e navegação circular conferidas em computador e celular, sem cortes ou erros. Seis testes relacionados aprovados.

## Ajustes enviados em 20/10/2026 — aplicativo e perfil
- [x] Acrescentar instalação no cabeçalho, nome autenticado e foto privada persistente do perfil; leitura protegida conferida com conta real. Envio de foto própria aguarda seleção pelo titular; instalação em aparelho real não verificada, sem endereço de loja configurado.
- [x] Ampliar coração de carregamento e incorporar os três vídeos oficiais; QR existente confirmado carregado nas três páginas. Reprodução audiovisual integral não verificada no navegador automático.
- [x] Restringir demonstração ao acesso pastoral e remover identificação pública da Lovable nas configurações de publicação; visitante redirecionado e membro comum bloqueado.
- [x] Verificar salvamento confirmado e leitura após atualizar com conta real; 69 testes aprovados e navegação sem transbordamento no celular.
- [ ] Liberar e testar gestão pastoral — depende de confirmação explícita da conta/e-mail autorizado e verificação em duas etapas; identidade pastoral não configurada, acesso negado por padrão.

## Revisão integral solicitada em 20/10/2026
- [x] Comparar pedidos da conversa e documentos com páginas, cadastro e gestão existentes; páginas institucionais, ficha, contribuições, segurança e demonstração inspecionadas.
- [x] Corrigir contribuição, mapa compartilhado dentro do aplicativo, faixa contínua de banners autorizados, status pausado e filtro de departamento. Acrescentar registros pastorais de vínculos, batismos realizados e presenças separados, responsável nas solicitações e relatórios CSV/impressão PDF com auditoria.
- [x] Executar testes e navegação pública em computador e celular; QR reservado e janela do mapa verificados. Fluxos pastorais autenticados não verificados: nenhuma conta cadastrada.
- [ ] Publicação e uploads de mídias — aguardam autorização editorial e liberação de armazenamento público nas configurações de privacidade do workspace; área privada criada, mas o envio e publicação não estão completos.
- [ ] Validar uso real dos novos registros e relatórios — aguardando cadastro, autorização pastoral e sessão com duas etapas.
- [ ] Completar perfis editor/consulta, alertas, retenção e recuperação — dependem de responsáveis autorizados, canais e regras institucionais.

## Reformulação do documento mestre — 16/10/2026
- [x] Adaptar Pão Diário à proporção original, priorizando 9:16; testes de proporção aprovados. Reprodução H.264 não verificada: navegador automático sem suporte ao codec; mensagens ainda aguardam publicação autorizada.
- [x] Acrescentar TikTok ao cabeçalho com perfil oficial cadastrado; clique abre nova aba no computador e celular, preservando a página atual.
- [x] Reservar área central para o QR Code oficial da Igreja na contribuição; sem código simulado até a liderança publicar e validar a imagem oficial.
- [x] Aplicar correção global do Google Maps: janela dentro do aplicativo, fechamento e opção externa secundária; endereço preservado.
- [x] Inspecionar a campanha, dez artes do ZIP e quadros do vídeo; preservar originais e cartazes datados.
- [x] Criar demonstração isolada com cadastro, gráficos e operações persistidas, sem nomes reais.
- [x] Aplicar arte inteira da campanha, liderança corrigida e Varoas Valorosas com flor rosa.
- [x] Criar Recados, Galeria e Pão Diário; preparar versículos e mídias para publicação autorizada.
- [ ] Publicar mídias recebidas, galeria e versículos diários — aguardando classificação editorial e autorização; cartazes antigos preservados sem datas alteradas.
- [ ] Validar gestão real e uploads pastorais — aguardando primeiro cadastro e autorização pastoral.
- [ ] Completar perfis editor/consulta e cadastro pastoral sem conta — requer definição de responsabilidade e fluxo institucional.
- [x] Conferir Igreja, história, liderança, departamentos e Mulheres existentes; marca e URLs preservadas.
- [x] Destaques editáveis e faixa contínua implementados; calendário com Santa Ceia e Café com Jesus e Google Agenda. Outros encontros permanecem sem data até confirmação.
- [x] Conferir separação de ações sociais, dízimos/ofertas e construção; dados bancários oficiais continuam ausentes.
- [x] Conferir testemunhos com consentimento, revisão e retirada; relato inicial privado. Salvamento/moderação reais não verificados sem conta pastoral.
- [x] Conferir busca real e alternativas externas; YouTube interno depende de chave e Google Books pode ficar indisponível.
- [ ] Concluir envio de arquivos e perfis editor/consulta; editor por endereços de mídia e contatos já existe. Bloqueios: publicação de arquivos restrita pelo workspace e responsabilidades ainda não definidas.
- [x] Inspecionar títulos próprios das páginas, termos públicos, sitemap e instalação sem cache privado; navegação pública testada. Domínio oficial, revisão jurídica e instalação em aparelho real permanecem pendentes de confirmação/teste externo.
- [ ] Verificar salvamento e moderação com conta pastoral — depende de cadastro e autorização.
- [ ] Configurar YouTube, PIX/provedor, domínio e revisões editorial/jurídica — depende de informações externas.

## Aprimoramento profissional solicitado em 14/10/2026
- [x] Diagnosticar administração e preservar autorização pastoral com duas etapas; confirmação financeira por clique bloqueada.
- [x] Ampliar métricas reais por mês, trimestre e ano e gráficos financeiros com comparações.
- [x] Completar Plano de Ação editável e cenários de Culto no Lar separados dos indicadores; projeções anteriores preservadas.
- [x] Personalizar símbolos dos departamentos e organizar Israel e as sete festas bíblicas.
- [x] Verificar Maps, manifesto, ícones e navegação pública em 360px, 390px e computador; sem erros de execução ou transbordamento.
- [ ] Testar criação, leitura, edição, exclusão e MFA da gestão com conta pastoral real — não há contas nem administrador atribuído.
- [ ] Confirmar Google OAuth e e-mail em uma entrada real — aguardando cadastro/entrada do responsável.
- [ ] Revisão editorial institucional das festas e confirmação financeira por provedor — aguardando liderança e credenciais do provedor escolhido.

- [x] Manter acesso rápido com preenchimento automático e permitir completar a ficha depois: conversão, batismo, serviço atual/anterior, departamentos e funções.
- [x] Mostrar aniversariantes do mês e oferecer lembrete no Google Agenda.
- [ ] Verificar salvamento e leitura da ficha com conta real; aguardando primeiro cadastro e entrada no aplicativo.

- [x] Atualizar departamentos oficiais, descrições, campanha de alimentos e textos de cadastro.
- [x] Acrescentar vínculos ministeriais confirmados, batismos realizados, presenças e relatórios com acesso pastoral e auditoria; uso real aguarda conta autorizada. Histórico anterior não inventado.
- [ ] Preparar integração financeira e notificações; dependem de provedor, credenciais e canais autorizados.

- [x] Aplicar a marca oficial enviada sem fundo e sem legenda, retirar título repetido, atualizar boas-vindas e usar mãos unidas nos atalhos de oração.

- [x] Unificar a frase na faixa superior, retirar “Ministério” e a legenda da marca e trocar apenas o desenho do V.

- [x] Retirar o fundo preto do logotipo e conferir o cabeçalho conforme a captura enviada.
- [x] Remover a reunião de domingo às 15h de todas as informações atuais.
- [x] Aplicar fonte Edwardian ao nome da igreja, com alternativa caligráfica disponível, e verificar a leitura.

- [x] Verificar conteúdo e imagens dos canais oficiais.
- [x] Criar identidade e site público com todas as seções solicitadas.
- [x] Conectar formulários confidenciais e cadastros ao Lovable Cloud.
- [x] Implementar área do membro e gestão pastoral com autorização.
- [x] Verificar navegação, formulários, segurança e apresentação.
- [x] Revisar comandos em português, simplificar navegação e conferir a visualização real do site.
- [ ] Confirmar dados de contribuição e revisão institucional/legal; aguardando informações da igreja.
- [ ] Atribuir acesso pastoral; aguardando identificação da conta autorizada pelo responsável.
- [x] Preservar o logotipo enviado e melhorar nitidez e brilho.
- [x] Acrescentar gráficos reais de crescimento, diminuição de membros e ganhos.
- [x] Criar plano de ação com sugestões e projeções de culto no lar através de células, separadas de dados reais.
## Ajustes de 31/10/2026
- [x] Remover Leituras Cristãs do menu Conteúdo e do site.
- [x] Corrigir cadastro: senhas vazadas e e-mail já cadastrado agora têm aviso claro; cadastro, confirmação e entrada testados com conta temporária (apagada).
- [ ] Liberar Gestão pastoral para sauloft1@gmail.com — aguarda o pastor criar e confirmar a conta; a liberação é automática.

## Armadura de Deus — cavaleiro medieval (11/11/2026)
- [x] Guerreiro substituído por cavaleiro medieval de armadura completa (arte-mestre 1024×1536, sem pele exposta, expressão séria)
- [x] Base sem as seis peças derivada da própria arte-mestre (mesma pose e proporção); camadas recortadas pixel a pixel
- [x] Zonas de toque realinhadas às novas proporções; indicação "Orando em todo o tempo — Efésios 6:18" junto aos joelhos (texto espiritual, não peça)
- [x] Verificado em 1280/768/360: 6 peças encaixam, vitória e recomeço funcionam; 183 testes e build OK

## Quiz Bíblico — etapa introdutória (11/11/2026)
- [x] Ficha de participação agora abre um quiz introdutório independente de 12 perguntas fáceis e originais (src/lib/quiz-intro.ts), uma por vez, com progresso "Pergunta X de 12", feedback e explicação
- [x] Conclusão com comemoração, mensagem do presente ("Retire o seu presente na igreja com o pastor") e opções "Jogar novamente as 12 perguntas" / "Iniciar o Quiz completo de 100 perguntas"
- [x] Quiz de 100 perguntas preservado intacto: pontuação, medalhas, três vidas e ranking só valem para a partida completa; intro não pontua nem entra no ranking
- [x] Verificado no navegador em 1280 e 360: fluxo completo, replay e início do quiz completo; 193 testes e build OK
