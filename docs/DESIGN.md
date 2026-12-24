# Interface WZY

## Identidade

A interface segue o site da WZY. A fonte é a Geist, servida pelo próprio app. O fundo é névoa no tema claro e noite no escuro. Água é o único destaque: marca o item ativo, a ação principal no escuro e o cavalo. Verde e vermelho ficam reservados a dinheiro e alertas. As superfícies são sólidas, sem vidro fosco, degradê ou relevo.

O elemento de assinatura é o cartão de saldo: uma parede de células que forma o cavalo, monta-se uma vez e fica quieta. Não repetir esse efeito em outros cartões; ele também aparece só na tela de entrada.

## Onde fica cada estilo

| Arquivo em `app/styles/` | Responsabilidade |
| --- | --- |
| `tokens.css` | Cores dos dois temas, raios, curva de movimento |
| `base.css` | Fonte, elementos nativos, foco, animações compartilhadas |
| `components.css` | Botões, campos, tabelas, janelas, abas, skeletons |
| `shell.css` | Menu, topo, cabeçalho da página, barra inferior |
| `screens.css` | O que pertence a uma tela |
| `auth.css` | Entrada, cadastro e recuperação |

Componentes usam os tokens; não escrever cores soltas. Um seletor tem um único arquivo dono: ajustar ali, em vez de sobrescrever em outro.

## Conteúdo e navegação

Cada tela deve explicar o próximo passo, oferecer estado vazio útil, carregamento perceptível e erro com recuperação. O primeiro lançamento pode criar a conta financeira sem abandonar os campos preenchidos. A palavra “conta” precisa indicar se significa acesso ao WZY ou onde o dinheiro está.

A navegação respeita ordem e favoritos salvos por usuário, inclui busca e rótulos por tarefa. URLs guardam página, mês e seção quando disponíveis. Abas respondem a setas, Home e End. Diálogos têm foco contido, Escape, retorno do foco e restauração da rolagem.

## Movimento

O movimento mostra o que mudou e nunca segura a pessoa. Trocar de tela não tem espera. Transições não atrasam gravações financeiras: a linha excluída só sai da tela depois que o servidor confirma.

- `Indicator`: marca que desliza até o item ativo.
- `Money`: conta até o novo valor, sempre em centavos inteiros, e termina exato.
- `useListMotion`: linhas entram, saem e reacomodam quando parte da lista permanece.
- `CellWall`: parede de células do cavalo.

Ao trocar de mês, os valores atuais esperam pelos novos. Mês e números mudam juntos, e a tela fica inativa durante a espera.

Tudo respeita `prefers-reduced-motion`. Como não há superfícies translúcidas atrás de texto, `prefers-reduced-transparency` não exige variação.

## Carregamento

`PageSkeleton` tem um desenho por tela, com as medidas dos blocos reais, e só aparece se a espera for perceptível. Não preencher telas com dados fictícios quando a sessão real falhar.

## Gráficos

As duas séries foram escolhidas para distinguir-se também por quem tem daltonismo: `--chart-income` e `--chart-expense`, com valores próprios em cada tema. Mudou a cor, validar de novo contraste e separação.

## Aceitação visual

390 e 412 px, desktop de 1440 px, temas claro/escuro, zoom, teclado, conteúdo longo, tela administrativa e modal rolável. Automação verifica parte desses estados; testes em aparelhos físicos e leitores de tela continuam necessários.
