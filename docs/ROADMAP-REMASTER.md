# TsuLiPa⭐World · Remaster 3.2–3.7

A meta artística é reconhecer o trio, o bairro e a atividade numa captura sem logotipo. A referência desta rodada é o comparativo do commit `6be6b28` com a base da PR #135. O artefato 15116771233 contém 83 pares de PNGs e dois vídeos de posturas.

| Etapa | Trabalho desta rodada | Como avaliar |
| --- | --- | --- |
| 3.2 · Recuperação | Verificação das cores das meias nos caminhos de desenho compartilhado e alternativo, revisão de cache do Center⭐Run e restauração dos atalhos no primeiro desenho após Começar. | Fixar Café e Calendário, recarregar, abrir ambos por teclado e conferir o retorno do foco. |
| 3.3 · Identidade dos Idols | Ombros e cintura da camisa trainee, gola com pontas, pescoço curvo e polegar. Os coques da Lirika têm direção de enrolamento e o cabelo longo termina em mechas de comprimentos diferentes. | Comparar cabelo, manga e proporções com o mesmo visual no Perfil, Studio, Camarim, Karaoke e Sora. No mapa, conferir a leitura na escala de passeio. |
| 3.4 · Arquitetura | Ribalta no Star Stage, bancos em volta da fonte da Praça Central, vidro inclinado sobre a entrada da Star Arena e folhagem junto ao acesso do Jardim das Nuvens. As juntas marcam a perspectiva do piso. | Percorrer os quatro bairros e comparar as entradas, os pés dos passantes e a direção da calçada nas capturas compactas. A composição de cada fachada ainda comporta avaliação artística pelo dono. |
| 3.5 · Camarim e fotografia | Distribuição de peso por Idol com pivô no quadril, postura dos pés, resposta do pet ao olhar e relevo dos quadros. No Studio, a flor inclina para fora do coração e o disparo usa a fase do último quadro da prévia. | Comparar as três posturas dos três Idols e as três distâncias da câmera. Conferir haste, dedos e recorte do pulso na prévia e na cena guardada. Flash, guias e moldura de exportação ocupam camadas próprias. |
| 3.6 · Interface e atividades | Perfil compacto, separação dos atalhos fixados, agrupamento de ingredientes no Café e controles de Duo e Karaoke em telas estreitas. O skyline da corrida ganha planos, o salto do Sora alonga a silhueta, o fã desacelera ao chegar, as plantas projetam sombra na terra, a Battle destaca os dois participantes e o cantor sustenta as poses por mais tempo. | Abrir as atividades pelos acessos habituais em temas claro e escuro. Conferir nomes longos, foco, seleção, retorno e resultados. |
| 3.7 · Qualidade e desempenho | URLs de módulos e estilos atualizadas para o cache do service worker, dois gradientes fixos reaproveitados no Karaoke e cópia superficial das opções visuais no desenho do Studio. O teste de idiomas inclui indonésio nos dois tamanhos. | Testar visitante, troca de conta, recarga, movimento reduzido e falha de rede. Comparar sessões longas no Safari em iPhone físico para avaliar memória e fluidez no aparelho. |

A aprovação artística final depende da leitura das capturas pelo dono. A bateria automatizada cobre navegação e persistência com contas de teste. Medições de memória no Safari e compartilhamento pela folha nativa exigem aparelho físico.


## Identity & Soul · 3.8–4.4 (26/11/2026)

Referência: HEAD `a483dd2`, CI anterior aprovado, artefato 15126653397 (86 pares PNG e dois vídeos). Foram examinadas as folhas de contato, os quadros amostrados dos vídeos e detalhes do mapa.

| Etapa | Implementado no código desta rodada | Validação pendente |
| --- | --- | --- |
| 3.8 · Idol Art Direction | Silhuetas de franja, coques e Chanel redesenhadas com curvas, mãos com polegar e dedos mais definidos, cintura e ombro mais naturais. Renderizador compartilhado mantido. | Conferir o trio e o vestuário personalizado em todas as superfícies. |
| 3.9 · Figurinos | Contorno da camisa, pinças, mangas curvas nos braços erguidos, recorte do entrepernas e caimento. | Conferir poses e sobreposição dos acessórios. |
| 4.0 · Living World | Proscênio do Star Stage, pavimento da Praça Central, estrutura da cobertura da Star Arena, floreiras do Jardim das Nuvens. | Conferir profundidade, entradas e sobreposição com os passantes. |
| 4.1 · Cozy Camarim | Apoio dos pés sentados, menor recolhimento do pé, respiração por rotação no quadril em vez de flutuação vertical. | Conferir contato com assento e transições nos vídeos, pet e decoração preservados. |
| 4.2 · Photo Studio | Distância realmente distinta no retrato/meio-corpo com objeto e aceno; oscilação da câmera reduzida; mão esquerda espelhada anatomicamente e dedos diferenciados. Caminho de salvamento preservado. | Comparar pixels renderizados e fotografia guardada. |
| 4.3 · Clean UI | Quebra de texto e acomodação dos botões do Studio e dos jogos no celular; versões de cache atualizadas. | Conferir seis idiomas, claro/escuro, teclado e acessibilidade. |
| 4.4 · Game Feel | Cornijas e faces laterais no Center Run e Sora; painéis da sala do Karaoke e Café; piso do Handshake; topografia do Bloom; postura do Pet; pilares da Battle; piso em perspectiva do Moon Duo. Memórias Eternas recebe apenas o refinamento compartilhado dos avatares onde estes são redesenhados, sem alterar fotos já gravadas. | Revisão artística das dez atividades; novas animações e revisão específica das Memórias ainda incompletas. |

Verificação disponível antes do commit: análise sintática dos módulos JS alterados; quatro casos geométricos do enquadramento (normal, V, aceno e coração), com relação estrita retrato > meio-corpo > inteiro e punho dentro do retrato. Teste de regressão do Studio reforçado. Não houve clone local devido à indisponibilidade de DNS para GitHub no ambiente executor; testes completos em Chromium/WebKit, persistência e isolamento e novas capturas dependem da execução do CI existente sobre este commit. Não declarar aprovação artística ou conclusão integral antes dessas evidências. O comparativo padrão do CI usa a base da PR; o artefato da revisão anterior permite a comparação adicional entre rodadas.

Sem mudanças de mecânicas, economia, recompensas, dados salvos, banco, SQL ou Supabase. Sem publicação, merge ou nova PR.


### Continuação — revisão de 7f8f0c0 (26/11/2026)

CI anterior: execução 45855779885, Chromium, WebKit, comparação visual e PostgreSQL isolado aprovados; 127/130 verificações rápidas, com três falhas. Artefato 15136142616 baixado: 86 pares de PNGs, dois vídeos. As capturas do trio e quadros do vídeo mostram que o apoio e a silhueta sentada ainda precisavam ser diferenciados.

- 3.8–3.9: franja reta com seis mechas curvas no renderizador compartilhado, preservando o bicolor, e ritmos visuais individuais nos Idols oficiais; correção do teste de mangas para registrar os pontos finais das curvas, sem retirar as verificações de encaixe.
- 4.0: banco da praça com encosto, assento e espessura; pregas do proscênio, preservando coordenadas e acessos. Jardim e Arena mantêm a reconstrução da rodada anterior.
- 4.1: pernas afuniladas e coxas ligadas ao quadril, inclinação e respiração individuais por postura; apoio unilateral no descanso, teste de apoio e de contorno da saia adaptado à geometria curva.
- 4.2: cortinas com volume, amarração e pregas; fase congelada do retrato quando movimento reduzido está ativo. O salvamento continua usando a captura limpa e não o flash/visor.
- 4.3: chips e foco do Studio, escala e passe-partout das Memórias em tela estreita, versões de cache incrementadas.
- 4.4: cadências de corrida, alongamento na subida e compressão na descida do Sora, piscadas fora de fase do trio no Karaoke, passos e desaceleração em Café/Handshake, animação por espécie no Bloom, apoio do Pet/Camarim, reação finita na Battle, resposta ligeiramente defasada no Duo; galeria e quadro de Memórias agora têm tratamento próprio e defesa de conta no desenho. Nenhum registro histórico regravado.
- Testes: as três falhas anteriores foram tratadas no código/testes, sem suprimir os casos; novos testes verificam mechas, âncoras do Duo, isolamento da galeria e fase da fotografia. A validação integral do novo commit e as capturas em 320×640, 390×844 e desktop dependem do CI, não do resultado anterior. Clone local indisponível (DNS). Aprovação visual final continua pendente, especialmente em iPhone físico.

Sem novos textos de interface, mecânicas, mudanças de recompensas, economia, SQL, Supabase, merge, deploy manual ou PR adicional.


## Signature World — Remaster 5.1–5.9

Referência: commit 2ed2825bc758db6d28dd4365a737c0ce8467de11, CI 45871345689 (9/9 jobs, 131/131 verificações estáticas), artefato 15141904791. Seleção revisada: trio, home, perfil, Studio, mapa, Camarim e fotos, Café, Handshake, loja, álbum, modo escuro e quatro bairros. Os personagens ainda compartilham parte da grade; os cenários ainda são estilizados.

| Etapa | Alteração desta rodada | Critério ainda a conferir |
|---|---|---|
| 5.1 Signature Idols | Silhuetas de cintura/joelhos e olhos oficiais diferentes; pixie lateral reconstruído com curvas. | Identidade nas três cópias e nas poses, sem alteração de looks personalizados. |
| 5.2 Fashion Atelier | Lapelas e recortes Cheeky/City Pop; costuras próprias Estrelado, Sweet e Zipper; camisa com silhueta por Idol. | Todos os figurinos, âncoras e cores, inclusive ranks. |
| 5.3 Architectural Identity | Pedestal da fonte, pavilhão lunar, travessa do proscênio e contrafortes da Arena. | Fachadas e acessos visíveis nas quatro regiões. |
| 5.4 A Place to Belong | Carcaça e almofada do sofá, tampo e lateral de mesa/estante; postura individual. | Apoio do corpo, decoração salva e contato com Pet. |
| 5.5 Idol Photography | Ciclorama, piso da janela, microfone com cápsula; espelhamento apenas da mão, não do arranjo. | Retratos, mão e adereços nos três enquadramentos. |
| 5.6 Premium UI | Hierarquia de Vitrine, Loja, Studio e Memórias, menos bordas pesadas e sombras. | Modo escuro, seis idiomas e navegação móvel. |
| 5.7 Animação | Assinatura de postura e passada, joelhos com âncoras estáveis, dança Duo com amplitudes diferentes. | Naturalidade e movimento reduzido. |
| 5.8 Atividades | Fachadas Center Run, casco/plataforma Sora, painéis acústicos Karaoke, marcenaria Café, pórticos Handshake, caixotes Bloom, sofá Pet, treliça Battle, composição Duo e acabamento das Memórias. | Capturas e vídeos; não implica reconstrução integral de todas as cenas. |
| 5.9 Auditoria | Novo teste de geometria/expressão/espelho; CI compara main, 2ed2825 e HEAD nos mesmos tamanhos. | CI completo, capturas novas e iPhone físico; aprovação visual não automática. |

Sem novos textos de interface, estados, mecânicas, recompensas, economia, SQL ou alteração de Supabase. Fotos armazenadas não são regravadas. Sem merge, nova PR ou publicação manual.


### Revisão corretiva de b888ead — 26/11/2026

CI 45877813312 concluído: 8/9 jobs, 129/132 verificações rápidas. Navegadores e comparação visual aprovados. Artefato 15146367158: manifesto confirma main, anterior 2ed2825 e PR b888ead, todos com código 0; 86 PNG por versão e vídeos do Camarim. Revisão visual anterior/PR nas 86 telas: a evolução é discreta nas silhuetas sentadas e no pavilhão lunar, com maior diferença no ciclorama fotográfico. O retrato com aceno sem objeto tinha enquadramento horizontal que não reservava a largura da mão levantada. Nesta rodada:
- ML1.6 exige o mesmo fallback e cor de meias, agora com c na chamada de pernas; roupas Center Run conserva todas as verificações de recordes, ranks e renderização e exige versão lateral >=8; teste de rosto importa a propriedade CommonJS real. Nenhum cenário de teste removido.
- Foto: todos os retratos com aceno reservam a largura e centro adequados independentemente de adereço; novo caso verifica os dois braços, zoom e fases da animação. PNGs históricos não regravados.
- Moon Duo no Jardim das Nuvens: reconstrução da base, fustes, capitéis, cobertura e degrau na régua do SVG, sem alterar acessos.
- A comparação tripla do CI permanece ativa; novas capturas e iPhone físico ainda precisam de validação. Sem merge, publicação manual, SQL, Supabase ou alterações de regras.


## Signature World 5.10–5.15 — construção e coerência

Base e58256f66d6cc1cd17c167545ea45a7ecdca7882: CI 45881694854, 9/9 jobs e 132/132 verificações estáticas. Artefato 15148850802 confirma 86 capturas por revisão (main, 2ed2825, e58256f), código 0 no manifesto. Revisão por amostragem dos bairros, do trio, Camarim, telas compactas/desktop e três enquadramentos: cenário e poses continuam estilizados; o último refinamento do pavilhão é visível, os olhos/contornos ainda precisam de coerência.

- 5.10: identidade oficial local por referência e WeakMap no Perfil e cópias do trio do celular, sem reconhecer nomes de avatares recebidos, sem campos persistentes novos. Vista lateral reutiliza olhos compartilhados.
- 5.11: braços do aceno/coração com cotovelo curvo na frente; perna lateral com joelho articulado e flexão do cotovelo na passada, mantendo âncoras dos sapatos.
- 5.12: saia e bermuda laterais com recortes curvos; padrão sem escolha segue bermuda da frente; escolhas Sweet/Zipper/Estrelado correspondem à frente, e no Camarim.
- 5.13: partes estáticas de fonte, proscênio, contrafortes e pavilhão transferidas do Canvas para as quatro artes SVG e seu gerador, mantendo coordenadas e placas. Outros detalhes e efeitos animados permanecem no Canvas.
- 5.14: costura da almofada responde ao peso do quadril; saia/bermuda seguem a escolha. Não altera posições salvas, hitboxes nem as regras de convívio.
- 5.15: cabeçalhos de controles do Studio alinhados, abas da loja com menos efeitos, controles compactos e área de foto preservada.

Testes de identidade local/normalização, escolha dos figurinos, traçado lateral, SVG e Camarim; o CI agora compara main, e58256f e HEAD. Capturas e validação física no iPhone ainda pendentes; não implica reconstrução integral de todos os figurinos, fachadas ou poses. Sem nova PR, merge, publicação manual, force push, SQL, Supabase, economia ou novas mecânicas.


### Revisão corretiva 5.15

Base 5dd9a1e: CI 45885973874, 8/9 jobs e 130/132 verificações; comparação 15150570568 contém 86 PNGs por revisão e manifesto main/anterior/PR com saída 0. Revisão das capturas confirma a continuidade das fachadas e das telas; o sofá e a saia sentada ainda parecem planos. Corrigido o carregamento declarativo do Perfil por inicialização preguiçosa do WeakMap, sem modificar o teste index-modules; versão do celular no teste de cache atualizada para 80, preservando as demais verificações. Encosto em duas peças e braços do sofá redesenhados com superfícies próprias e mesma oclusão; barra e pregas da saia sentada acompanham os joelhos; tronco lateral recebe a assinatura corporal frontal sem deslocar manga/gola. Novos comparativos usam 5dd9a1e como anterior. A aprovação visual da nova geometria e o iPhone físico continuam pendentes. Nenhum dado persistido ou regra alterados.

## Living Canvas 6.0 · pilotos do Camarim e Photo Studio

Base da rodada: 538973a, CI 45888241919 aprovado. O manifesto de 15150538137 identifica main, 5dd9a1e e 538973a. A amostra das posturas e das fotos mostrou braços pendentes no sofá e pouco espaço entre o antebraço e a manga no coração.

| Etapa | Implementado | Como conferir |
| --- | --- | --- |
| 6.1 | [Prancha de construção do trio](living-canvas-modelos.svg) em quatro vistas, com articulações, nuca e volumes do cabelo. Ombros e cinturas individuais na camisa compartilhada, correção do contorno da franja bagunçada. | Comparar o trio sem cor. Três quartos e costas são vistas de estudo. O piloto usa os renderizadores frontal e lateral existentes. |
| 6.2 | Um traçado por segmentos liga ombro, cotovelo e punho. No sofá, a mão esquerda sobe no descanso e a direita se estende em direção ao Pet no convívio. A interpolação usa a posição visual corrente, inclusive ao levantar. Nas seis poses fotográficas, o punho mantém a âncora anterior. | Comparar o cotovelo no coração, as mãos em repouso e em convívio e a continuidade das transições em movimento reduzido. |
| 6.3 | Eixo de manga e punho do tecido seguem o braço superior. A bermuda ganha aberturas separadas e largura de quadril própria. A barra e as pregas da saia sentada acompanham o lado de apoio. | Conferir os três enquadramentos e os figurinos em pé, de perfil e no sofá. Roupas especiais ainda usam cortes próprios. |

A suíte local executa os testes de geometria, âncoras e integração. O CI produz o novo comparativo com 538973a como revisão anterior. A aprovação artística e a verificação física no iPhone permanecem abertas. Cidade, interiores, composição fotográfica e interface (6.4–6.7) continuam no planejamento.

### Living Canvas 6.4–6.7 · Praça Central e interiores

Base b47c798, CI 45891407621 aprovado em nove jobs, 132 verificações locais. O comparativo 15152406139 mostra a caixa de correio isolada, a arara e o balcão vistos de frente, a parede listrada do Café e categorias de edição que disputam atenção com a prévia do Studio.

| Etapa | Alteração | Evidência a conferir no comparativo |
| --- | --- | --- |
| 6.4 | Varanda do correio e lateral da banca em torno das artes originais. Calçada com juntas que convergem em direção à fonte. A geração conservou exatamente os textos, coordenadas e transformações das placas. | Capturas compactas da Praça e da extremidade da banca. |
| 6.5 | Camarim com tábuas projetadas sob os móveis, Café com vão de atendimento e soleira, Zipper com paredes laterais, piso recuado e tampo à frente da atendente. | Cena de cada atividade, poses do trio e decoração personalizada. |
| 6.6 | Nos ensaios locais, a câmera aproxima cenário e balões para rosto e meio corpo. O disparo reutiliza a lente e o instante da prévia. Fotos publicáveis, Mural e capa compartilham a projeção histórica, pois o formato público armazena escolhas e fase. | Três PNGs exportados, comparados com as prévias. |
| 6.7 | Categorias do Studio em grade com seleção sublinhada, área de captura contínua e mais largura para a foto no desktop. | Telas de 320 px, 390 px, desktop e tema escuro. |

As bermudas Sweet e Zipper têm duas aberturas e barra recortada no contorno. A Praça continua sendo o piloto urbano. Aprovação artística dos figurinos em todos os ângulos, textos longos nos seis idiomas e validação em iPhone físico permanecem abertas.

### Estudo do trio em ação · sofá, silhuetas e figurino

O CI de 3bddff4 passou nos nove jobs. No artefato 15184189253, Tsu sentado tinha canelas paralelas e pouca coxa aparente. A manta cobria parte das pernas de Lirika e a manga e o punho de Pati se sobrepunham durante o convívio.

- Camarim. A coxa se projeta do quadril até um joelho próprio. A canela inclina em torno do tornozelo com sola horizontal. A inclinação interpolada da pose governa o apoio durante trocas rápidas. Cores conhecidas vêm do figurino; o caminho de amostragem permanece para os demais. Sweet conserva a renda, Zipper mostra o short sob as abas e Estrelado conserva a barra e as polainas.
- Trio. A nuca do pixie usa curvas contínuas nos três desenhos frontais e termina mais alta no perfil. O chanel abre na altura do maxilar, com os coques mais separados da cabeça. O corte reto tem uma borda própria em frente e perfil. As alterações acompanham os cortes selecionados pelo jogador.
- Photo Studio. Flores usam a pinça do indicador e do polegar; o cabo do microfone e o lightstick mantêm a pega cilíndrica. A cópia de um avatar oficial feita no disparo preserva sua identificação pela referência local até gerar o PNG. O registro público continua passando pelo filtro existente.
- Comparativo. A referência anterior passa a ser 3bddff4. A suíte visual inclui silhuetas em uma imagem de 320 px e os três figurinos em pé, sentados e em PNG com tulipa. As vistas de três quartos e costas da prancha são referências de construção. Conferência em iPhone físico e aprovação artística pelo dono continuam pendentes.

### Living Canvas 6.8 — Restore the Soul (correção de direção artística)

Referências: main d2a3cb9 e revisão cc22799. O dono rejeitou a fragmentação dos cabelos, o olhar apagado e a anatomia alongada. Recuperação seletiva: olhos clássicos com os dois brilhos pixel a pixel, massas contínuas de franja/nuca e coques originais, corpo mais compacto e cintura menos marcada, braços de contorno único com articulação suave, menos pinças e dobras decorativas, apoio sentado com menor amplitude. Mantidas as escolhas de rosto e figurino, âncoras de punhos e pés, identidade local, câmera, fotos, navegação, persistência e economia. As dimensões lógicas do avatar continuam 30×44. Os testes de traçado foram alinhados ao novo critério artístico explícito, sem remover testes funcionais. O comparativo agora confronta main, cc22799 e HEAD. Aprovação artística depende da inspeção das capturas e do dono; iPhone físico pendente. Nenhum merge, publicação manual ou SQL.

## Living Canvas — Identity Restoration (rodada corretiva do Remaster 6.0)

Base: HEAD c037fdf (6.8), CI 45977099318 aprovado (9/9 jobs). O artefato do CI não pôde ser baixado nesta sessão (host de armazenamento bloqueado), então a auditoria refez as capturas localmente com o mesmo `tests/visual-comparativo.cjs` (main d2a3cb9 · anterior cc22799 · PR c037fdf, 97 pares, saída 0) e com uma folha nova por revisão (`tools/avatar/folha-revisoes.cjs`) em sete pontos do histórico: d2a3cb9, 8245018, 7f8f0c0, b888ead, b47c798, cc22799 e c037fdf.

**Diagnóstico pelas imagens** ([pranchas](qa/identity-restoration-20261127/))

| Elemento | main d2a3cb9 | cc22799 (6.7) | c037fdf (6.8) | Decisão |
| --- | --- | --- | --- | --- |
| Olhos | Olho clássico de pixel com dois brilhos, legível a 1,6× | Olho de anime com pálpebra e íris oval desde b888ead (5.1); perde a leitura no celular e iguala os três | Clássico restaurado, idêntico à main | Manter o clássico. Personalidade vem da cor do olho, franja e expressão; não houve ganho visível em mexer de novo |
| Cabelos | Massas inteiras | Coques com aro interno, costeletas da Tsu abertas para fora, franjas serrilhadas | Massas da main recuperadas; nuca e chanel de perfil coerentes | Manter 6.8 |
| Braços em pé | Retângulos encostados no tronco, dobra da palma | Cotovelo dobrado e punho fechado na cintura (pose de boneco articulado) | Cápsulas soltas: a cintura afinada abre um vão claro entre braço e camisa; a ponta não se lê como mão | **Corrigido nesta rodada** |
| Bermuda/saia | Bloco liso | Aberturas e pregas | Aberturas e pregas mantidas | Melhoria real: manter |
| Camarim e Studio | Corpo em pé colado ao sofá; braços em retângulo cruzando o peito na foto | Coxa e canela no sofá, mãos no colo, pega da flor | Igual a 6.7 com menos amplitude | Melhoria funcional: manter; revisar mãos em rodada própria |

**Implementado**

- `camisa`: a cintura individual passa a ser só sugerida (≈4,4 Tsu, 4,7 Lirika, 4,5 Pati, antes 5,8–6,5). A camisa volta a encostar nos braços, como o bloco 4–26 da main, e os três contornos continuam distintos.
- `formaBracos`: um só contorno encostado no tronco, punho levemente recolhido e mão arredondada, com as mesmas âncoras (ombro y+24, ponta da mão y+33,4).
- `bracos`: volta a dobra da palma da main, que faz a ponta ser lida como mão no celular; a luz da pele cobre a nova silhueta.
- Comparativo do CI: a revisão "anterior" passa a ser c037fdf, para julgar esta rodada contra a 6.8.
- Versão `tw-avatar-roupa.js?v=25` nas três páginas.

**Resultado:** 132/132 verificações locais. Pranchas main × 6.8 × agora em `docs/qa/identity-restoration-20261127/`. Poses do Camarim, do Studio e a vista de lado não usam esses caminhos e não mudaram.

**Pendente:** figurinos (mangas e punhos dos três looks de palco em todas as poses), mãos do Studio, Praça e demais bairros, interface. Aprovação artística da dona e iPhone físico continuam abertos. Sem merge, publicação, SQL, Supabase, economia ou chaves novas.

### Identity Restoration — Living Eyes e anel de brilho (27/11, segunda rodada)

A dona considerou a rodada anterior abaixo do esperado e enviou a biblioteca de referências (Link! Like! Love Live!, BarbieGirls, Neopets, LPS Online, The Sims; linhas Chibi Anatomy, Hair Identity, Living Eyes, Doll Fashion). Diante dela, a volta da 6.8 ao olho de pixel 3×4 e ao oval branco no cabelo não atende "olhar vivo" nem "boneca idol". Estudo aprovado pela dona com dois ajustes: Tsu e Pati menos femininas e franja reta mantida.

- `tw-avatar-rosto.js`: rosto próprio de Tsu, Lirika e Pati quando olho e boca não foram escolhidos (íris em degradê, pupila, dois brilhos, pálpebra cheia, sobrancelha, boca). Tsu: canto levantado, sobrancelha reta, meio sorriso. Lirika: cílio, linha inferior, sorriso suave. Pati: olho redondo, sorriso aberto. Neutra, sorriso e piscadinha. A identidade vem de `c.n`, que não é campo de save: avatares de jogadores continuam pixel a pixel.
- `tw-lado.js`: o mesmo olho de lado (mais estreito) e o sorrisinho na neutra.
- Anel de brilho no cabelo: testado e **desfeito** a pedido da dona (o brilho redondo original era melhor).
- Franja reta inalterada.
- Versões: `tw-avatar-rosto.js?v=12`, `tw-avatar-roupa.js?v=27`, `tw-lado.js?v=13`, `centerrun.js?v=54`.

Pendente: corpo (Chibi Anatomy: tronco arredondado, mãos pequenas, pernas mais curtas), olho vivo nas expressões surpresa/choro/apaixonado, figurinos, cenários e interface.

### Identity Restoration — decisão da dona: desenho da main + arte em camadas (27/11, terceira rodada)

**O que aconteceu nesta fase.** Três tentativas de melhorar o desenho por código (braços, olhar vivo com anel de brilho, contorno) e um estudo de "boneca chibi" foram mostrados à dona. O anel e o estudo foram rejeitados. Comparando o trio em dez fases do histórico (`linha-do-tempo-fases.png`), a dona concluiu que **a main está melhor** e que os estilos gerados por código, inclusive os desta fase, têm aparência de IA.

**Diagnóstico.** O avatar é desenhado por formas geométricas calculadas. Para chegar ao nível de um criador de avatar como o Charat, as peças precisam ser **desenhadas à mão** e empilhadas em camadas. Código não substitui o traço do ilustrador.

**Implementado nesta rodada**

- **Desenho dos personagens = main.** `tw-avatar-rosto.js` e `tw-lado.js` voltaram ao da main (d2a3cb9). O `drawChar` das três cópias está **idêntico ao da main, linha a linha**. A conferência por imagem deu pixel a pixel igual para o trio de frente e de lado, figurinos, rostos, o "Você" e o tamanho do celular (`main-x-restaurado-identicos.png`). O olhar vivo, os braços e o anel desta fase saíram junto.
- **Funcionamento preservado.** `tw-avatar-roupa.js` = arquivo da main + só o bloco das poses articuladas (`assinatura`, `articulacao`, `membro`, tabela própria `BRACOS_POSE`), que o Camarim (sentar), o Studio (flor, microfone, coração) e o Karaokê chamam. A manga continua com a tabela `BRACOS` da main.
- **Motor de camadas** `tw-avatar-camadas.js`: empilha peças PNG/SVG de 768 × 1024 num molde comum e pinta as peças cinza com a cor escolhida (cabelo, pele, olhos, roupa, meias), sem mexer no save.
  - Só liga com `?arte=<pacote>` na URL.
  - Não lê nem grava localStorage, banco, saldo ou inventário.
  - Se faltar qualquer peça, expressão, mecha bicolor, óculos ou pose de foto, aquele avatar inteiro usa o `drawChar` da main.
  - Envolve o `drawChar` por fora, sem mudar o texto dele.
- **Pacote de exemplo** `arte/avatar/prototipo/` (19 peças **provisórias**, formas simples): prova o encaixe, a pintura de cor e a troca de expressão. O "Você", sem a franja lateral, cai no desenho atual (`motor-camadas-prototipo.png`).
- **Molde** `docs/arte/molde-avatar.svg` (+ `.png`) e **guia** `docs/arte/MOLDE-AVATAR.md`: folha, linhas de encaixe, regras de cinza para a cor, ordem das camadas, 7 expressões, lista completa das peças do editor e prioridade (trio no uniforme primeiro).
- **Testes:** `tests/avatar-camadas.test.js` (7 verificações do motor). Os três testes que conferiam o desenho desfeito (`avatar-roupa`, `identity-soul`, `signature-world`) passam a conferir a volta à main. `meu-camarim-life-ml16` voltou à asserção que já tinha na main. Total local: 133/133.
- Versões: `tw-avatar-roupa.js?v=28`, `tw-avatar-rosto.js?v=13`, `tw-lado.js?v=14`, `centerrun.js?v=56`, `tw-avatar-camadas.js?v=1`.

**Pendente:** a arte de verdade (dona, ilustrador encomendado ou kit licenciado), seguindo o guia. Depois, segunda etapa do motor: folhas de pose (Studio e Camarim), vista de lado e mecha bicolor. Karaokê e Sora ainda não carregam o motor. iPhone físico continua pendente.

## Clean UI — auditoria e acabamento da interface (28/11/2026)

A dona deixou o visual dos personagens para depois e pediu as quatro frentes de interface: Clean UI, experiência, qualidade e atividades.

**Auditoria** (`tools/auditoria-interface.cjs`): 23 telas (Início, Jogos, TsuLiPa, Ajustes, Calendário, News, Novidades, Álbum, Mapa, Perfil, Loja, Pet e as atividades) em iPhone 390 px (3×), iPhone 320 px e computador 1440 px, claro e escuro, mais os cinco outros idiomas. Mede rolagem lateral, toques menores que 32 px, erros de JavaScript, títulos repetidos, cartões, tempo de carga e textos iguais ao português.

**Resultado antes:** nenhuma rolagem lateral e nenhum erro de JavaScript em nenhum tamanho ou tema. Achados reais:
- barra de baixo 10% transparente, com o conteúdo embaralhado atrás de Voltar e Início;
- títulos de seção em cartão-bandeira de 86% com sombra e estrelinhas, mais uma caixa competindo com o conteúdo;
- estrelinhas "✦ ♡ ✧" piscando sem parar nos cantos da Loja, News, Álbum, Pedido de fã e Handshake;
- no Studio, "Enquadramento" quebrava no meio da palavra;
- toques pequenos: som (13 px) e volume (16 px) nos Ajustes, 🌷 (28 px) e privacidade (16 px) no Center⭐Run!, sugestões do Moon⭐Duo! (31 px);
- o "Hoje" mostrava "0/5" sem dizer o quê;
- traduções: o item de inventário do Perfil sem indonésio e "Ver a loja" sem tradução.

**Implementado**
- `tw-celular.css`: barra de baixo opaca; título de seção direto no fundo (claro e escuro); som e volume com área de toque de 44 e 36 px.
- `atualizacao2.css`: saíram as estrelinhas piscando (fica o coraçãozinho dos títulos internos).
- `hub-polish.css`: categorias do Studio em 3 colunas a 390 px e 2 a 320 px, quebrando só entre palavras.
- `hub.css`, `centerrun.css`, `duo.css`: 🌷 com 40 px, link de privacidade com área maior, sugestões com 40 px.
- `tw-celular.js`: "0 de 5 feitos" no Hoje, nos seis idiomas.
- `karaoke-tickets.js`: dicionário indonésio completo (23 textos); `shop.js`: "Ver a loja" nos seis idiomas.
- Versões: `tw-celular.css?v=66`, `tw-celular.js?v=81`, `hub-polish.css?v=65`, `atualizacao2.css?v=9`, `hub.css?v=13`, `centerrun.css?v=21`, `duo.css?v=9`, `shop.js?v=18`, `karaoke-tickets.js?v=3`.

**Avaliado e mantido:**
- O caminho até as atividades já é de dois toques (porta Jogos → jogo).
- Os jogos com cadeado abrem "Entre para jogar" ao toque.
- "Team" no Perfil é a faixa de ranking (450–999), não um erro.
- As frases da ficha do trio são citações do blog oficial e ficam no original.
- Missões não têm porta própria no Menu nesse estado e ficam dentro do Hoje.

**Depois:** sem rolagem, sem erros e sem toques pequenos no iPhone; resta o "Ver ranking" de 28 px só no computador. Pranchas em `docs/qa/clean-ui-20261128/`.

**Pendente (resolvido na segunda rodada, abaixo).**

### Clean UI — segunda rodada (28/11/2026)

- **Peso no celular (Pet e Gacha), com perfil de CPU no iPhone 3× e CPU desacelerada 4×:**
  - A maior parte do tempo era pintura do próprio navegador de teste (sem placa de vídeo), não JavaScript do jogo.
  - O Gacha já desenha a 30 quadros por segundo no celular, e o palco da tela inicial pausa quando fica coberto.
  - O desperdício real era `perfCharContorno`: o boneco com contorno (dois `drawImage` com `shadowBlur`) refeito a cada quadro com o boneco parado no Gacha, banner, vitrine, Loja e Perfil. Agora o resultado fica guardado (até cerca de 6 milhões de pixels) e só é refeito quando mudam avatar, pose, expressão, item, ranking ou escala.
  - Quadro a quadro continuam: corrida, andar, poderes, faixa de campeã, roupas de rank 10+ e a vista de lado do trio em modo jogo.
  - Imagem conferida pixel a pixel contra o commit anterior (Gacha, Loja, Perfil): idêntica, exceto a posição do trio pulando.
- **Perfil:** números (Estrelas, Corridas, Centers) numa faixa só, com divisórias, no lugar de três cartões com degradês; vitrine vazia como convite leve (texto e botão numa linha, borda tracejada).
- **Títulos unificados:** as abas usam o mesmo título das janelas (centralizado, Mochiy 24 px, #5a2bc4 / #e6d6ff no escuro). Corrigida a caixa escura que ainda aparecia atrás do título no tema escuro.
- **Computador:** "Ver ranking" com 36 px.
- Versões: `perfil.js?v=54`, `perfil.css?v=6`, `tw-celular.css?v=67`, `hub.css?v=14`.
- Conferido: 133/133, `telas.browser.cjs`, auditoria completa sem rolagem, sem erros e sem toques pequenos. Prancha `docs/qa/clean-ui-20261128/rodada2-antes-depois.png`.
- Pendente: iPhone físico (a medição de peso real só vale no aparelho).
