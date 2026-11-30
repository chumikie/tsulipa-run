# Propostas de SQL — o que aplicar, em que ordem e o que já não serve

Atualizado em 30/11/2026 (PR #135). Nada aqui está aplicado em produção só por estar nesta pasta.
A leitura do banco foi negada nesta sessão, então a coluna "Situação" vem do repositório (`supabase/sql/aplicado/`,
`supabase/migrations/`) e do que o site já chama. **Antes de aplicar qualquer arquivo, ler a função atual com
`pg_get_functiondef`** e comparar com o que o arquivo espera.

## 1. Fila recomendada (PR #135, testadas no Postgres local e no CI)

| Ordem | Arquivo | O que destrava no jogo | Depende de | Teste |
|---|---|---|---|---|
| 1 | `../../migrations/20261129120000_auditoria_indices_e_medicao.sql` | Medição da abertura (tempo até a 1ª tela, por sorteio, sem dado pessoal). Primeiro porque dá números para decidir o resto. | — | `auditoria_20261129_pg.sh` |
| 2 | `20261129_passatempos_cinco.sql` | Passatempos com 5 tipos; os 3 primeiros do dia pagam. Hoje o site já mostra 5 e conta no aparelho. | — | `novidades_20261129_pg.sh` |
| 3 | `20261130_battle_plano_b.sql` | Plano B do Idol⭐Battle! calculado no servidor. Sem ele o botão some (modo antigo). | `battle_jogar(jsonb,uuid)` igual à de `battle/setup.sql` | `battle/rodar.sh` |
| 4 | `20261129_insignias_jogos.sql` | Insígnias Voz de Ouro, Mão Verde, Arena Invicta, Clique Perfeito, Aperto de Mão. | — | `novidades_20261129_pg.sh` |
| 5 | `20261130_semana_herbario_insignias.sql` | Missões da semana e herbário valendo em qualquer aparelho; insígnias Semana cheia, Plano certeiro, Botânica. | 3 (para Plano certeiro contar) | `semana_herbario_20261130_pg.sh` |
| 6 | `20261130_insignias_somar.sql` | Faz as insígnias de 4 e 5 aparecerem no perfil (encaixa as somas na `insignias()` que estiver no banco; para se não reconhecer a função). | 4 e/ou 5 | `propostas_cadeia_20261130_pg.sh` |
| 7 | `20261130_studio_concurso.sql` | Concurso semanal do Studio: votos e vencedor da semana no servidor. Sem ele o concurso fica só no aparelho. | `private.studio_mural` | `studio_concurso_20261130_pg.sh` |

Os itens 2 a 7 são independentes do 1. O 6 é o único que reescreve uma função existente; os outros só criam
funções/tabelas novas.

## 2. Antigas que ainda fariam diferença (precisam de revisão antes)

| Arquivo | Para quê | Atenção |
|---|---|---|
| `20261117_studio_memorias_eternas.sql` | Guarda o retrato do Idol junto da foto do mural. | Mexe em `studio_mural` (coluna nova); conferir com o 7 se ambos forem aplicados. |
| `20261115_battle_lightsticks_premio.sql` | Prêmio de verdade para o lightstick do Battle. | Dá recompensa; precisa do OK sobre a economia. |
| `20261103150000_idol_news_posts.sql` | Idol⭐News! com posts da admin (o `jornal.js` já chama). | Imagem em data URL; conferir tamanho. |
| `20261103160000_times_semana.sql` | Meta semanal dos Teams (o `jornal.js` já chama). | Só leitura. |
| `20261102140312_acessorios_tulipa_laco_fundo_cafe.sql` | Preços dos acessórios tulipa/coelho/torrada/palha em `visual_preco`. | Para sozinho se `visual_preco` mudou; vários desses itens já aparecem em migrações posteriores — conferir se ainda falta algo. |
| `admin_player_profile_proposal.sql` | Ficha do jogador no Backstage Admin. | Só admin. |

## 3. Já aplicadas (cópia de revisão; a versão que vale está em `../aplicado/`)

`20261103170000_pedidos_de_fa`, `20261103180000_troca_de_cards`, `20261103190000_festival_e_ensaio_trio`,
`20261103200000_handshake_premio`, `20261103210000_missoes_handshake_cafe`,
`PR71_RECORDES_ONLINE_E_INSIGNIAS_REVIEW_ONLY` (aplicada como `20261103231720_pr71_recordes_online_insignias_verificados`).
Ficam aqui porque testes antigos leem estas cópias. **Não aplicar de novo.**

## 4. Não aplicar

| Arquivo | Motivo |
|---|---|
| `20261103220000_conquistas_jogos_novos.sql` | Superada (o próprio arquivo diz); referencia tabela que não existe. |
| `tw_weekly_podium_proposal.sql` | Rascunho da PR #33, substituído pelo pódio da semana já no ar. |
| `album_cards_REVIEW_ONLY.sql` | O álbum já é servido por funções aplicadas (`troca_de_cards`, `gacha_po_garantia`). |
| `encerrar_credito_legado_camarim.sql` | A auditoria de 20/11 já trocou o crédito do camarim por início + fim no servidor. Conferir no banco antes de descartar de vez. |
| `20261102140310_grupos_nacionais.sql`, `20261102140311_avisos_grupo_e_roupa_sku.sql`, `admin_montar_idol_indonesia.sql` | Grupos nacionais nunca entraram no site (nenhum script usa `idol_grupos`). A camisa da Indonésia já está no catálogo pela migração de 21/11. Só reabrir se a dona quiser grupos por país. |
