# Prompts que falharam: correções e validação

Durante o desenvolvimento do Experience Manager, a equipe comparou as alterações produzidas pelo agente de IA com o comportamento esperado no dashboard e no player. Os três casos abaixo mostram como uma instrução aparentemente suficiente deixou margem para um resultado incorreto — e como a equipe reformulou o pedido para tornar a correção verificável.

Os relatos se baseiam nas sessões do Claude Code e nos documentos das trilhas de implementação. Os commits vinculados permitem consultar as alterações correspondentes.

## 1. O marcador saltava ao iniciar o arraste

**Pedido original — etapa 4 da planta interativa.** Permitir que o gestor reposicionasse os marcadores dos monitores no modo **Editar posições**, mantendo cada marcador dentro dos limites da planta.

**Falha observada.** Ao clicar na borda de um marcador e começar a arrastá-lo, seu centro saltava para o cursor. O marcador permanecia dentro da planta, mas o gestor perdia o ponto exato pelo qual o havia segurado. A instrução definia *até onde* o marcador podia ir e deixava em aberto *como* ele deveria acompanhar o ponteiro.

**Como o prompt foi corrigido.** Na etapa 8.1, a equipe especificou que o componente deveria registrar, no `pointerdown`, a distância entre o ponteiro e o centro do marcador (`grabOffset`), considerando o zoom atual. Durante o arraste, essa distância deveria ser descontada da posição do ponteiro antes de aplicar os limites da planta. O prompt também pediu que o agente verificasse se a renderização e o salvamento usavam a mesma referência de posição.

**Como o resultado foi conferido.** O diagnóstico do agente identificou o cálculo que igualava o centro do marcador à posição do ponteiro. O lint e o build passaram. Para a conferência visual, o roteiro definiu um gesto reproduzível: segurar o marcador pela borda e arrastá-lo com e sem zoom. O critério de aceite era que o ponto escolhido permanecesse sob o cursor desde o primeiro movimento.

**Registro da correção:** [commit `74258c4` · 28/11/2026](https://github.com/JoaoPedro071/Squad10_Project_RiseUP_Accenture/commit/74258c4)

## 2. O título “Experience Manager” desapareceu do cabeçalho

**Pedido original — etapa DS3 da identidade visual.** Ao solicitar a aplicação da marca oficial, o prompt dizia: “Cabeçalho: só o símbolo ‘>’, sem caixa em volta”.

**Falha observada.** O agente interpretou “só o símbolo” como autorização para retirar também o nome do produto. O símbolo passou a aparecer sem a caixa, como solicitado, mas o título **Experience Manager** desapareceu da interface e permaneceu apenas no `aria-label`. A intenção era mudar o tratamento visual do símbolo e preservar a identificação do produto.

**Como o prompt foi corrigido.** Na etapa A4.1, a equipe indicou a versão de `BrandMark.tsx` na `main` como referência e explicitou três condições: manter símbolo e título lado a lado, ocultar visualmente o texto somente quando o espaço fosse insuficiente e evitar que o leitor de tela anunciasse o nome duas vezes.

**Como o resultado foi conferido.** A revisão do código após o push confirmou a presença do título no cabeçalho, no menu e no login. Em larguras inferiores a 300 px, o texto fica visualmente oculto e continua disponível para tecnologias assistivas. O link tem o nome acessível “Experience Manager, ir para a planta”.

**Registro da correção:** [commit `c5747af` · 03/12/2026](https://github.com/JoaoPedro071/Squad10_Project_RiseUP_Accenture/commit/c5747af)

## 3. A instrução sobre animações deixou controles sem cobertura

**Pedido original — etapa A2.** “Todos os botões encolhem levemente ao clicar, em uma classe compartilhada.”

**Falha observada.** A regra descrevia o efeito de pressionar um botão, mas alguns controles também precisavam comunicar uma *mudança de estado*. O indicador do seletor de tema saltava entre as opções, o cadeado do marcador ficou sem a classe `interactive` e os ícones de cópia e de estado mudavam abruptamente.

**Como o prompt foi corrigido.** Na etapa A4.2, a equipe passou a nomear cada componente, seu arquivo, o comportamento observado e a transição esperada. Para o seletor de tema, por exemplo, especificou um único indicador que desliza entre as opções com `translateX`. Assim, o requisito passou a descrever o que o usuário deveria perceber em cada interação.

**Situação da validação.** A busca por botões sem `interactive` ou sem uma classe compartilhada de `ui.*` ajudou a localizar as exceções. No fechamento deste registro, a etapa A4.2 ainda aguardava integração à `main` e conferência visual final.

## Aprendizado da equipe

Cada falha revelou uma lacuna diferente na instrução: a referência geométrica do arraste, um elemento da marca que precisava ser preservado e os estados específicos de cada controle. A prática adotada foi registrar no prompt **o sintoma reproduzível, o comportamento esperado e o critério de aceite**. Lint e build verificam a integridade técnica; a revisão do código e a conferência da interação verificam se a alteração resolveu o problema percebido pelo usuário.
