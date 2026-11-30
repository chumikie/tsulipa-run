# Propostas de SQL — situação no banco

Atualizado em 30/11/2026, depois da aplicação em produção (projeto `fsggtvgbyhchblyazgmt`), conferida pela lista de
migrações do próprio Supabase. Os arquivos continuam nesta pasta porque os testes leem estes caminhos; a primeira
linha de cada um diz se ele foi aplicado. **Antes de aplicar qualquer coisa nova, ler a função atual com
`pg_get_functiondef`** e comparar com a base que o arquivo espera.

## 1. Aplicadas em 30/11/2026

Cada uma foi conferida antes contra a versão em produção (byte a byte quando o arquivo dizia a base) e depois chamada
com uma conta real, só leitura.

| Ordem | Arquivo | Migração no Supabase | O que ligou no jogo |
|---|---|---|---|
| 1 | `../../migrations/20261129120000_auditoria_indices_e_medicao.sql` | `auditoria_indices_e_medicao_20261129` | Medição da abertura (1 em 5 visitas, sem dado pessoal) e 4 índices |
| 2 | `20261129_passatempos_cinco.sql` | `passatempos_cinco_20261129` | 5 passatempos; os 3 primeiros do dia pagam (★15 por dia, como antes) |
| 3 | `20261130_battle_plano_b.sql` | `battle_plano_b_20261130` | Plano B do Idol⭐Battle! calculado no servidor |
| 4 | `20261129_insignias_jogos.sql` | `insignias_jogos_20261129` | Voz de Ouro, Mão Verde, Arena Invicta, Clique Perfeito, Aperto de Mão |
| 5 | `20261130_semana_herbario_insignias.sql` | `semana_herbario_insignias_20261130` | Missões da semana e herbário em qualquer aparelho; Semana cheia, Plano certeiro, Botânica |
| 6 | `20261130_insignias_somar.sql` | `insignias_somar_20261130` | As insígnias de 4 e 5 aparecem no perfil |
| 7 | `20261130_studio_concurso.sql` | `studio_concurso_20261130` | Placar do concurso semanal do Studio e pódio da semana passada |
| 8 | `20261117_studio_memorias_eternas.sql` | `studio_memorias_eternas_20261130` | O mural guarda o retrato do Idol no dia da foto |

Na 8 houve um ajuste antes de aplicar: um retrato que não passa na conferência de posse (peça ganha de presente, por
rank ou pela admin) **não barra mais a foto**; a foto entra e só o retrato fica de fora (`retrato_guardado=false`,
que o `studio.js` já avisa). O teste `supabase/tests/studio-mural/rodar.sh --memorias` cobre isso.

## 2. Já estavam aplicadas antes (cópias de revisão)

`20261102140310_grupos_nacionais`, `20261102140311_avisos_grupo_e_roupa_sku`, `20261102140312_acessorios_tulipa_laco_fundo_cafe`,
`admin_montar_idol_indonesia`, `album_cards_REVIEW_ONLY`, `20261103150000_idol_news_posts`, `20261103160000_times_semana`,
`20261103170000_pedidos_de_fa`, `20261103180000_troca_de_cards`, `20261103190000_festival_e_ensaio_trio`,
`20261103200000_handshake_premio`, `20261103210000_missoes_handshake_cafe`, `PR71_RECORDES_ONLINE_E_INSIGNIAS_REVIEW_ONLY`,
`encerrar_credito_legado_camarim` (o `ganhar_minijogo` já não pode ser chamado por ninguém; o Camarim usa `mini_run_start`/`mini_run_finish`).
**Não aplicar de novo.**

## 3. Não aplicadas, de propósito

| Arquivo | Por quê |
|---|---|
| `20261115_battle_lightsticks_premio.sql` | Nenhuma tela chama `battle_ritmo_premio`, e o prêmio confiaria na nota mandada pelo aparelho. Só faz sentido com o botão no Battle e com a dona aceitando esse ★2. |
| `admin_player_profile_proposal.sql` | O Backstage Admin ainda não tem a tela que chama `admin_ficha_jogador`. Aplicar junto com essa tela. |
| `20261103220000_conquistas_jogos_novos.sql` | Superada pela 4 (o próprio arquivo avisa). |
| `tw_weekly_podium_proposal.sql` | Rascunho antigo; o pódio da semana no ar usa outras funções. |
