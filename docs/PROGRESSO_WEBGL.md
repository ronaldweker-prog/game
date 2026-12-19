# RENASCER · Registro do desenvolvimento WebGL

O ponto de entrada é index.html na branch desenvolvimento-renascer. Os APKs e os testes Godot documentados em STATUS_E_TESTES.md são históricos.

## 15 de dezembro de 2026

- Campanha local com duas decisões finais, navegação livre após o desfecho, quatro entrepostos, estoques, contratos, estaleiro e hidroponia. Os salvamentos anteriores recebem valores iniciais para os novos campos.
- Em 090f2d6, um dia dura oito minutos de jogo. O PAC informa horário e previsão. A chuva agita o mar e reduz a velocidade das embarcações. No Ártico neva. A caverna fica protegida. O jogador pode descansar no abrigo ou na base móvel até as 7h e alternar a lanterna pelo relógio ou com F.
- Resolução adaptativa sobre o canvas 3D com opção de resolução fixa e contador de quadros. O tamanho da interface permanece independente da resolução interna.
- Verificações locais em JavaScript com DOM e chamadas WebGL substituídos para exercitar lógica de progressão, duas escolhas finais, contrato sem pagamento duplicado, clima, descanso e ajuste de resolução com tempos simulados. Compilação dos shaders e renderização de céu, ambiente e água em OpenGL ES via EGL. Falta verificar o aplicativo no navegador real, inclusive precipitação, multitoque, desempenho e consumo no POCO M7 Pro.

### Personagem · 59ad19e

- Traje com capacete, visor, reguladores, cilindros e luvas. Mãos em primeira pessoa, joelhos articulados, corrida, caminhada, salto, amortecimento, balanço e braçadas em terceira pessoa. Interpolação sobre os triângulos do terreno, inércia e velocidade em aclives.
- Conferências em JavaScript com entradas simuladas e renderização em OpenGL ES de sete poses, incluindo nado e alcance. Percurso da campanha, dois finais, entrega, clima e resolução adaptativa continuam passando no exercício local. Ainda falta testar num celular. Naquele marco, o rosto ficava oculto pelo capacete. A passada original usava ciclos sem apoio fixo.

### Apoio, câmera e personalização

- A passada alterna apoio em coordenadas do mundo e retorno. O agachamento com C ou ⇣ reduz a altura e a velocidade. A câmera de terceira pessoa tem distância e altura ajustáveis, observação independente com B ou ◎ e recuo limitado pelo terreno e por obstáculos. Cápsulas, palmeiras, colunas e parte das paredes ganharam colisões simplificadas.
- Em Mochila → Personalizar tripulante, a prévia 3D permite variar pele, cor e corte de cabelo, detalhes do traje e capacete. O modo automático exibe o rosto em terra e fecha o visor durante o nado e no Ártico. Salvamentos antigos recebem os padrões ao abrir o editor.
- Verificação local com entradas simuladas a 60 Hz, em linha reta. Os pés mantiveram a posição em 207, 203 e 87 pares de quadros consecutivos de apoio a 1, 2,1 e 5,6 m/s. Exercitados agachamento, órbita, aproximação da cápsula, persistência visual, campanha, dois finais, comércio e clima. Renderização OpenGL ES do rosto, cortes, visor e poses. O navegador e o POCO ainda precisam de verificação física, inclusive multitoque, editor, FPS e subidas irregulares.

### Embarque e pilotagem no WebGL

- O personagem vai até o convés da jangada próxima. A seleção e o rumo persistem no save. A saída exige baixa velocidade e busca uma margem ou água livre ao lado ou atrás. O alcance permite reembarcar pela popa da base.
- Aceleração, ré, inércia, leme e sondagem do fundo com teclado ou direcional. Mãos no comando, casco e piloto acompanham a ondulação. A cobertura acompanha o rumo para proteger da chuva e sai da vista do piloto em terceira pessoa.
- Verificados em simulação local seleção entre duas jangadas, movimento, bloqueio de saída, recarga com e sem identificador, desembarque, abrigo girado e regressões de campanha, economia e avatar. Inspeção de imagens OpenGL ES dos três níveis e correção da câmera sob o teto. Pendem embarque com apoio individual das mãos, validação no navegador e POCO.
- Colisões entre embarcações usam retângulos orientados, incluindo flutuadores, durante manobras, construção, ampliação e escolha do ponto de saída. Simulados bloqueio lateral, rotação, falta de espaço no estaleiro e separação de cascos sobrepostos de saves antigos. A aproximação retangular pode limitar manobras junto às pontas estreitas.

### Apoio em rampas

- Em terceira pessoa, cada bota gira pelo tornozelo conforme a diferença de altura entre calcanhar e ponta. A inclinação diminui ao levantar o pé, saltar ou nadar e fica desativada no convés e nas transferências.
- Simulação local em 832 posições da primeira varredura, com 817 inclinações acima de 0,01 rad em módulo. Conferidos limites, peso zero, vértices finitos, regressões de campanha e pilotagem e renderização da ilha em OpenGL ES. Faltam inclinação lateral, degraus e avaliação em movimento no aparelho.

### PAC · mapa de superfície e frota

- No arquipélago, tecla M ou Mapa e frota no relógio. Relevo amostrado, jogador, objetivo, barcos, abrigos, portos no modo livre e marca persistente na bússola sem trocar a missão.
- Catamarã e base navegável atendem a uma chamada em linha reta ao ponto solicitado. Verificam carga, casco, tempestade, profundidade, obstáculos e outros barcos. Pilotagem manual recarrega. Impactos fortes em baixios e outros cascos reduzem integridade e velocidade. Reparo próximo com liga. Saves antigos começam com casco e carga cheios.
- Simulação local com DOM substituído confirmou marca, aproximação dos dois modelos, interrupções, impacto com dano salvo, reparo e regressões da campanha. Pendentes navegador, POCO, desvio automático, chamada de nave aérea, danos por componente e resgates completos.

### Perspectiva e mãos · orientação atual de Ronald

- Exploração a pé e mergulho em primeira pessoa. A troca livre anterior fica restrita à pilotagem com V ou botão de câmera, com órbita por B ou ◎. Desembarque e resgate restauram a primeira pessoa. A preferência externa anterior do save vale para o piloto. Cenas e retrato do editor mantêm enquadramento próprio.
- Luvas com três segmentos por dedo, polegar em oposição, proteção e cor do traje. Flexão varia com corrida, alcance, nado e leme. PAC no pulso da exploração indica oxigênio em 12 segmentos e direção da marca ou objetivo.
- Simulação local de save anterior, bloqueio da troca a pé, órbita, troca a bordo, saída e regressões de campanha, PAC e frota. Imagens OpenGL ES de repouso, alcance, nado e leme. Pendentes contato preciso dos dedos com objetos, anatomia facial, ferramentas equipadas, câmera de inspeção contextual e desempenho no navegador e POCO. A referência visual de Ronald ainda não foi alcançada.

### Coleta na ilha e carga de convés

- Depois do respirador, E ou ação de toque recolhe fibra ou liga a pé quando a missão e o embarque não têm prioridade. Seleção por distância, direção e obstrução do cenário. A mochila fabrica um coletor por uma liga, com alcance de 6 m em vez de 4 m. Dedos, pinça e amostra acompanham o gesto. O crédito é imediato para preservar saves durante a animação.
- Cada embarcação aceita um baú de 16 unidades por uma fibra. Transferências individuais de liga e fibra persistem por barco. Uma faixa luminosa indica a ocupação.
- Simulação local confirmou alcance, obstáculo, orientação, coleta dos dois materiais, bloqueio de duplicação, limite do baú, retirada, recarga e separação da carga. Regressões de campanha e frota passaram. Renderizações OpenGL ES da ferramenta, amostras e baú. Pendentes validação por toque no POCO, desempenho e contato físico preciso. A animação aproxima a amostra na tela e não simula física de objetos soltos.

### Oficina · construção na superfície

- Prévia de abrigo e jangada acompanha a posição e a direção do jogador. Botões de toque ou Q para girar 15°, E para confirmar, Esc para cancelar. O jogo verifica materiais, inclinação, profundidade, limites da região, obstáculos e sobreposição antes de descontar os recursos. A prévia não entra no save.
- Abrigo com pilares sólidos, tecido segmentado, travessas, sapatas e luminária. A orientação determina a área de proteção e cura. Geometria estática por região com descarte fora da vista, separada dos objetos animados.
- Simulação local confirmou rotação, cancelamento sem custo, recusa de sobreposição, construção de jangada, recarga, colisão com pilar, proteção e troca de região. Verificados os dois finais e regressões de frota e coleta. Renderizações OpenGL ES da prévia e do abrigo. Pendentes encaixes modulares, interiores, iluminação local, multitoque real e medição de desempenho no POCO.

### Módulo agrícola do abrigo

- Dentro do abrigo, a mochila permite encaixar uma horta por uma fibra e uma liga. Q ou Trocar lado alterna entre as duas laterais. Posição, reservatório e crescimento persistem com o abrigo. A água da chuva na ilha irriga o cultivo mesmo quando o jogador está em outra região. O ciclo pausa sem água e não acumula safras durante o descanso.
- E ou botão contextual ao olhar para a horta abre o painel. Cada colheita fornece dois frutos e uma fibra. Comer um fruto recupera até 15 de vida e 30 de fôlego. Valores de balanceamento propostos para este módulo.
- Simulação local com DOM substituído verificou encaixe, cancelamento, seca, chuva, descanso, troca de região, salvamento, interação, consumo e prevenção de colheita duplicada. Renderização OpenGL ES da prévia e dos frutos maduros. Pendentes navegador, POCO, processamento de alimentos, distribuição de água e agricultura das demais regiões.

### Cozinha de campo e provisões

- A cozinha ocupa uma lateral livre do abrigo por uma fibra e uma liga. Acesse pela mochila ou olhando para a bancada. Dois frutos rendem uma ração após 30 segundos no calendário do jogo. A luz muda de âmbar para turquesa quando o preparo termina. Cada cozinha armazena uma porção por vez.
- Frutos e rações compartilham os 16 espaços do baú com os materiais. Em terra, o personagem leva a comida à boca. A ração recupera até 30 de vida e 60 de fôlego e reduz pela metade o custo de correr por 90 segundos sem acumular efeitos. Valores propostos para balanceamento.
- Simulação local confirmou encaixe sem sobrepor a horta, recarga durante o preparo, proteção contra duplicação, consumo, custo de corrida e transferências em baú antigo. Regressões de campanha, movimento, frota e agricultura passaram. Renderizações OpenGL ES da bancada e dos gestos. Pendentes validação de toque, desempenho no POCO, receitas adicionais e abastecimento de água potável.

### Água potável e expedições

- Purificador preso ao pilar do abrigo por uma fibra. Acesso pela mochila ou mirando no aparelho. Recebe chuva automaticamente e água salgada coletada pelo jogador na superfície ou a bordo. Filtragem em 15 segundos de jogo e dessalinização em 40, com prioridade para a água salgada na próxima porção. A reserva comporta quatro porções para cantis e irrigação.
- Cantis ocupam espaço nos baús. Beber em terra recupera 40 de fôlego e dobra a recuperação por 60 segundos, com gesto em primeira pessoa. Valores de balanceamento propostos. Os saves antigos podem instalar o equipamento sem conversão.
- Simulação local confirmou seca, fila de tratamento, recarga durante a dessalinização, produção em outra região, limite de estoque, irrigação, acesso pela mira, consumo, recuperação e transferência de cantis. Regressões de campanha, frota e agricultura passaram. Imagens OpenGL ES do aparelho e do cantil. Pendentes saneamento de comunidades, reúso, tratamento de contaminação, validação no navegador e no POCO.

### Peso e mergulho em primeira pessoa

- O shader atualiza a posição das mãos com a câmera mesmo nos quadros que reutilizam a malha. Ombros e punhos acompanham aceleração, frenagem, giro, corrida, salto e pouso. O controle Balanço da câmera vai de zero a um.
- A entrada na água conserva o arco do salto e amortece a queda. Ritmo e amplitude das braçadas respondem à velocidade horizontal e vertical. A expiração libera até 12 bolhas por ciclo, que sobem no mundo sem acompanhar o giro da câmera.
- Simulação local com DOM substituído verificou entrada na água a 60 Hz, transição repouso/nado vertical, giro entre atualizações da malha, persistência do balanço zero e regressões de campanha, pés, frota e abrigo. Shaders compilados e cenas de corrida, repouso, mergulho e leme renderizadas em OpenGL ES. Pendem navegador real, multitoque e custo no POCO, especialmente durante o mergulho.

### Tripulante e personalização

- Rosto com anatomia revisada, pálpebras, íris em quatro cores e três penteados. Giro de 360° por arraste, setas ou botões. Enquadramentos de rosto, traje e corpo inteiro usam o mesmo modelo articulado da partida com mais detalhes.
- Em terceira pessoa, a cabeça acompanha a inclinação do olhar, o agachamento e o mergulho, com amplitude menor de capacete. Ajustados joelhos em repouso, ombreiras, alças, botas e posição das mãos. Reuso da malha do torso entre poses. O piscar no editor atualiza somente a faixa das pálpebras.
- Verificação local com DOM simulado cobriu save sem cor dos olhos, persistência, dois ponteiros, teclado, troca de enquadramento, integridade do cache e regressões de campanha, locomoção, frota e sobrevivência. Renderizações em OpenGL ES de dez vistas do editor e quatro cenas em primeira pessoa. Visual ainda estilizado. Faltam navegador real, medição no POCO e revisão das articulações em movimento.

### Braços e embarque

- Cotovelos calculados a partir do ombro e do alvo do pulso. A inclinação do tronco preserva o comprimento dos braços. As duas câmeras usam os mesmos pontos de contato no leme. Aproximação alternada, dedos fechando ao alcançar as manoplas, soltura e giro gradual da visão em primeira pessoa ao embarcar.
- Ajustados antebraços e fechamento da mão na coleta em primeira pessoa. A malha externa também acompanha material, coletor, alimento e cantil. Fora da pilotagem a câmera continua em primeira pessoa. Essas poses externas foram verificadas isoladamente.
- Simulação local conferiu 8.192 soluções dos braços, 200 pares de poses nas duas câmeras, transições de pilotagem, giro cruzando ±180°, proteção contra coleta duplicada e regressões anteriores. Renderização em OpenGL ES de coleta, consumo e leme. Pendem validação visual contínua em dispositivo, transição para a câmera externa e ajuste fino dos dedos e do contato da boca.

## 16 de dezembro de 2026

### Piso elevado, apoio e áudio

- Dentro de um abrigo, o PAC oferece um piso opcional com duas escadas por 1 fibra e 1 liga. O encaixe verifica o desnível local. Abrigos antigos mantêm o solo original até a instalação. A malha e o apoio usam as mesmas alturas. Horta e cozinha acompanham a plataforma. A construção limpa a vegetação baixa sem regenerar a ilha.
- Passos mais curtos nos degraus, elevação dos pés, amortecimento vertical da câmera e limite de salto sob o telhado. Impactos de bota sintetizados para sete superfícies, com volume por postura, corrida e pouso.
- Verificação repetível com `node tests/abrigo.cjs` usando DOM, áudio e WebGL simulados. Inclui travessia de ida e volta por teclado e toque, borda alta, teto, custo único, recarga, troca de zona, módulos e silêncio. Também passaram as simulações locais de campanha, frota, animação e sobrevivência. Renderizações OpenGL ES conferidas com e sem módulos. Pendentes escuta real, desempenho no POCO e avaliação de colisões nos extremos de inclinação.

### Corrimãos e mãos em primeira pessoa

- Dois corrimãos por escada, com colisão e marcação luminosa. Uma mão livre se apoia automaticamente ao passar perto da lateral olhando ao longo da escada. Ao virar ou saltar, solta o apoio. O coletor, a refeição e a coleta têm prioridade na mão direita.
- Verificados os oito casos de entrada, sentido e mão, a colisão lateral, a liberação e a continuidade ao atualizar a malha do abrigo. A instalação recusa posições sobre o corrimão sem gastar material. Conferidos enquadramentos em OpenGL ES. Falta validar contato quadro a quadro em aparelho real e com ângulos extremos.

### Trabalho manual no abrigo

- Em primeira pessoa, mirar de perto e usar E ou o botão de ação permite colher frutos, retirar a ração da bandeja e encher o cantil na torneira interna. A mão esquerda trabalha quando o coletor ocupa a direita. Os menus do PAC continuam disponíveis. O inventário só muda no contato ou ao concluir o enchimento.
- `node tests/abrigo.cjs` verifica as três ações, interrupção por giro, obstáculo e menu, duplo comando, reconstrução da horta durante o gesto e recarga do save. Passaram também as simulações locais de campanha, frota, provisões, braços e personalização. Conferidas cenas em OpenGL ES por software. Ainda falta avaliar a precisão dos dedos e o desempenho em aparelhos reais.

### Lia e a cena do resgate

- Lia usa traje articulado próprio e capacete no Ártico. Os pés acompanham o terreno. Ela respira, pisca, olha para quem se aproxima e dá pistas por texto com E ou toque. No resgate, abre os olhos, confere a pulseira e oferece a chave. A câmera acompanha os gestos e se ajusta à largura da tela. As legendas acompanham a cena em quatro trechos. A pose distante fica em um buffer próprio.
- `node tests/lia.cjs` cobre resgate, enquadramento da chave em quatro proporções de tela, legendas, recarga, interação, colisão, postura e descarte fora da câmera. `node tests/abrigo.cjs` e as simulações locais de campanha, frota e personagem passaram. Cenas conferidas em OpenGL ES por software. Faltam voz, sincronização labial e validação em hardware real.

### Lia como guia na campanha

- Lia avança com o jogador por rotas próprias na câmara, na plataforma e no Ártico. Contorna a cápsula, para diante do jogador e salta os pulsos. O PAC permite pedir que espere ou retome o percurso. O save guarda apenas zona, posição na rota, direção e ordem de espera.
- Passos com apoio alternado, ajuste da bacia ao alcance das pernas, giro, balanço dos braços, pouso e áudio direcional. A malha distante é reutilizada em repouso e atualizada com frequência reduzida em movimento.
- `node tests/lia.cjs` percorreu as três rotas com teclado, verificando obstáculos, pés plantados, extensão das pernas, salto, bloqueio, retomada e saves antigos. Passaram abrigo, campanha, frota e animações. Quadros em OpenGL ES por software conferidos. Lia ainda usa rotas fixas, sem navegação livre ou rotina de colônia. Falta medir custo e ouvir os passos no celular e no PC.

### Pulso do Observador e plataformas

- A frente luminosa acompanha o relevo e a faixa laranja marca a largura do pulso. O PAC estima a aproximação e destaca a hora de saltar no toque e teclado. O intervalo de reutilização da Clarividência persiste ao recarregar. As bases dos três terminais têm rampas, apoio conforme a malha, sombra de contato e passos metálicos.
- `node tests/lia.cjs` verifica subida, salto parado, andando e correndo com intervalos de atualização equivalentes a 24, 30 e 60 quadros por segundo, dano único e recarga durante a onda. Abrigo e simulações locais de campanha, frota, braços e editor passaram. Renderização do gelo e da plataforma conferida via OpenGL ES por software. Esses intervalos simulados não medem a taxa de quadros do aparelho.

### Observador · sinais e Convergência

- No Ártico, a silhueta alada ganha membranas articuladas, filamentos e luz que percorre as asas antes da emissão. O PAC conta as emissões, permite ouvir o sinal e informa o intervalo após duas ocorrências. A câmera acompanha a abertura das asas em VISÃO V. A aparência continua em aberto no cânone.
- Passaram `node tests/lia.cjs`, `node tests/abrigo.cjs` e simulações locais de campanha, frota e personagem. Conferidos enquadramentos em OpenGL ES por software. Áudio simulado, sem medição de desempenho ou escuta em equipamento físico.

### Corpo em primeira pessoa

- Ao olhar para baixo a pé, aparecem colete, cinto, calça, joelheiras e botas com as cores do traje. A bacia acompanha a passada e a flexão das pernas. O giro em repouso alterna o pé de apoio e o pé que se reposiciona. A cabeça avança ao baixar o olhar. O jogo evita montar essa malha olhando à frente, nadando, embarcando e pilotando.
- `node tests/passos.cjs` verifica caminhada nas quatro direções, corrida, pivôs, agachamento, salto, comprimento das pernas, apoio e descarte. Passaram também Lia, abrigo e as simulações de campanha, braços, frota e editor. Enquadramento conferido em OpenGL ES por software em duas orientações. Faltam validação física no POCO e refinamento nas bordas altas.

### Mãos e pilotagem em telas estreitas

- Os braços se aproximam do centro em retrato antes de calcular os gestos. A câmera abre o campo de visão gradualmente no embarque em primeira pessoa. O piloto agora tem braços completos e o mostrador funcional do PAC no pulso, mantendo o contato com as manoplas.
- `node tests/passos.cjs` verifica a projeção do PAC e das manoplas em cinco proporções de tela, com o leme centralizado e virado para ambos os lados. Passaram também abrigo, Lia, campanha, frota, braços e editor. Conferidos quadros com o personagem parado, em corrida com ferramenta equipada, mergulho e pilotagem em OpenGL ES por software. Falta verificar a sobreposição dos botões e o desempenho no POCO real.

### Apoio das botas no abrigo

- Na caminhada em primeira pessoa, a ponta, as laterais e o calcanhar respeitam as tábuas das duas escadas. A correção limita o deslocamento entre quadros, acompanha giros e alimenta o som do passo. Os ajustes são locais à animação e dispensam migração de saves.
- `node tests/abrigo.cjs` cobre os oito degraus, giros em 24 posições e travessias com teclado e toque simulado. Em quatro travessias a 60 Hz, 221 de 1.034 amostras por pé e quadro atravessavam a madeira em mais de 12 mm antes da correção e nenhuma depois. Passaram passos, Lia e simulações locais de campanha, frota, braços e editor. Subida e descida conferidas em OpenGL ES por software. Faltam salto junto às quinas e validação física no POCO.

### Colisão com as bordas do abrigo

- O corpo mantém distância de paredes altas e contorna quinas arredondadas. A colisão remove a velocidade contra o obstáculo e conserva o deslocamento lateral. Ao cair junto à borda, o afastamento é gradual. O desnível é conferido também no ponto de entrada para evitar passos falsos em declive.
- `node tests/abrigo.cjs` cobre bloqueio em encosta, movimento oblíquo, salto bem-sucedido, salto curto e saída da plataforma a 30, 60 e 120 Hz simulados, além de duas quinas. A colheita começa em período seco fixo para ficar independente da duração dos cenários de movimento. Passaram passos, Lia, campanha, frota, braços e editor. Ainda falta avaliar quinas em conjunto com mobiliário e medir no aparelho.

### Sombras de contato do traje

- A sombra de cada bota acompanha a rotação e a inclinação da sola em primeira pessoa. Suaviza na elevação e desaparece acima do piso. As posições acompanham a malha em cache, sem passes extras de renderização. A sombra ampla de contato também perde força no salto.
- `node tests/passos.cjs` compara os centros com vértices da sola e verifica a desativação quando as pernas estão ocultas. Passaram abrigo, Lia e simulações de campanha, frota, braços e editor. OpenGL ES por software renderizou cinco quadros de piso, escadas, caminhada e salto. O custo no POCO não foi medido. Encontrada interseção de bota em saltos nos degraus.

### Impulsão e aterrissagem

- A pose de salto agora entra no cálculo de contato antes de posicionar os pés contra os degraus. A correção acompanha a velocidade vertical e permanece ativa durante a aterrissagem.
- `node tests/abrigo.cjs` inclui 48 saltos nos oito degraus, em três orientações, parados ou em movimento. Na escada inclinada simulada a 60 Hz, as interseções superiores a 3 mm caíram de 117 para zero em 6.912 amostras de pés por quadro. Passaram passos, Lia e simulações de campanha, frota, braços e editor. Aterrissagem conferida em OpenGL ES por software. Faltam as demais superfícies e o desempenho real.

### Botas e apoio em terreno irregular

- Botas assimétricas com biqueira, sola, tiras e detalhes do traje. O tornozelo acompanha a inclinação nos dois eixos, limitando o giro e ajustando a altura ao contorno da sola. As sombras acompanham a rotação. O jogador e Lia usam o mesmo cálculo. O jogo reaproveita as malhas e 64 alturas de vértices do terreno, mantendo as construções dinâmicas.
- `node tests/passos.cjs` mede os vértices em 204 poses nas ilhas, caverna e Ártico. Na comparação local, as poses com penetração superior a 3 mm caíram de 118 para zero. Passaram abrigo, Lia e simulações de campanha, frota, braços e editor. Malha e encostas conferidas em OpenGL ES por software. Há perda de apoio em movimento em ladeiras íngremes. Falta medir no POCO real.

### Equilíbrio nas encostas

- Na ilha, o personagem antecipa a subida ou a descida na direção da marcha, encurta a passada e reduz a velocidade nos trechos íngremes. A perna de baixo ganha alcance, a câmera balança menos e as mãos livres se abrem na descida. O gesto respeita o PAC e o uso de objetos.
- `node tests/passos.cjs` cobre subida e descida com toque e teclado a 30, 60 e 120 Hz simulados, inclinação, distância, parada e projeção do PAC. Em 8.400 amostras locais de movimento, os apoios suspensos mais de 12 mm passaram de 120 para zero. Passaram as regressões de abrigo, Lia, campanha, frota, braços e editor. Imagens de subida e descida em OpenGL ES revelaram textura esticada em encostas.

### Relevo e materiais do ambiente

- A textura do solo e das rochas usa projeção triplanar para evitar riscos alongados nas encostas. Inclui relevo superficial na iluminação, estratos de pedra, areia ondulada com faixa úmida e neve com marcas de vento. O detalhe diminui com a distância e o ângulo de visão, sem mudar a colisão.
- `node tests/passos.cjs` compara a altura física com 5.184 pontos da malha em trocas de zona e verifica o piso do céu. Passaram também abrigo, Lia, campanha, frota, braços e editor. Shaders compilados e seis vistas conferidas em OpenGL ES por software. Medir custo do shader e estabilidade em movimento no POCO e em navegador de PC.

### Recursos da ilha e preensão

- A fibra ganhou folhas dobradas com pontas turquesa e vento no shader. A liga é um cartucho com carcaça danificada e núcleo removível. A mão gira, segura a peça entre os dedos e acompanha a orientação do pulso. A ferramenta mantém a amostra na pinça. O cenário usa um lote separado de 8.940 vértices quando completo, atualizado apenas quando muda a disponibilidade ou altura dos recursos. Mantidos IDs, créditos e formato de save.
- `node tests/coleta.cjs` verifica ação por toque e tecla E, amostras em retrato e paisagem, malhas finitas, recarga, regeneração e ausência de novos envios do lote em 120 atualizações sem mudanças. Passaram também passos, abrigo, Lia, campanha, frota, braços e editor. Imagens de coleta verificadas em OpenGL ES por software. Faltam multitoque e desempenho no aparelho.

### Mergulho e reserva de ar

- Braçadas com rotação do pulso e flexão dos dedos, pernadas conforme o esforço e bolhas que acompanham a correnteza. Corrigido o ganho de velocidade ao nadar e descer juntos. O PAC indica corrente, profundidade, autonomia e quando iniciar a subida. O consumo varia com esforço e profundidade. Formato dos saves preservado.
- `node tests/mergulho.cjs` passou com teclado e toque simulados a 30, 60 e 120 Hz, recarga, resgate e enquadramento do PAC em 16 fases nos dois formatos de tela. Passaram passos, abrigo, coleta, Lia e campanha local. Renderização em OpenGL ES por software.

### Pressão e frio no recife

- Pressão calculada pela profundidade e temperatura pela profundidade e pelo clima. O frio acumulado afeta dedos, consumo de O₂ e reserva de subida. O PAC indica a condição da água e o anel do pulso fica âmbar no alerta. Forro térmico opcional custa 2 fibras e 1 liga. A superfície aquece o mergulhador e o abrigo acelera a recuperação.
- `node tests/mergulho.cjs` verificou exposição com e sem forro a 30/60/120 Hz, fabricação única, saves sem campos térmicos, recarga e recuperação. Passaram também passos, abrigo, coleta, Lia, campanha local e renderização por software. Faltam validar o HUD e o desempenho em PC e POCO físicos e tratar pressão estrutural das bases submersas.

### Travessia do Ártico

- A intensidade da neve altera temperatura e exposição. O forro reduz o frio acumulado em 58%. O personagem recolhe os braços e treme, recupera fôlego mais devagar e perde vida no limite. Dois aquecedores com área âmbar permitem recuperação sem interromper os pulsos do Observador. O aviso de salto tem prioridade no PAC.
- `node tests/artico.cjs` passou com exposição a 30/60/120 Hz simulados, recarga, colisão, aquecimento, prioridade de salto, malhas e resgate. Passaram também mergulho, passos, abrigo, coleta, Lia e campanha local. Conferidos dois enquadramentos em OpenGL ES por software. Faltam medir desempenho e conferir leitura do HUD na nevasca em PC e POCO reais.

### Aurora e geleiras

- Aurora animada com intensidade ligada à noite e à nevasca. Geleiras estratificadas, fissuras próximas, flocos suaves e iluminação do traje pelo céu e pelos aquecedores. A geometria das geleiras entra no lote estático.
- `node tests/artico.cjs` verifica também o limite de vértices, normais, distância do percurso e preservação da sequência aleatória. Passaram mergulho, passos, abrigo, coleta, Lia e campanha local. Cena renderizada de dia, ao entardecer e à noite por software em OpenGL ES, incluindo captura 1920 × 1080 sem interface. Faltam medições de desempenho em dispositivos físicos.

### Mãos e antebraços

- Luvas de perto com superfícies contínuas nas falanges, palma assimétrica e flexão do polegar. Mangas com costuras e cores do traje na exploração e na pilotagem. PAC com aro e marcações. Transições graduais entre repouso, nado e uso de objetos. Sem mudanças nos saves.
- `node tests/luvas.cjs` verifica malhas, curvatura, retorno do alcance e limites de vértices em retrato e paisagem. As mãos e braços em repouso passaram de 7.944 para 8.520 vértices em paisagem. Passaram Ártico, mergulho, passos, abrigo, coleta, Lia e campanha local. Comparadas três poses em OpenGL ES por software. Falta medir custo real no POCO e PC e revisar contato dos dedos com objetos em movimento.

### Ilha das Marés

- Trilha de terra, casca das palmeiras, grama baixa e folhas com nervura e vento. As sombras das copas acompanham o sol por projeção aproximada em duas alturas na ilha inicial. Uma textura RGBA de 512 × 512 também guarda a sombra de contato. Removidos triângulos degenerados das copas. Cenário e vegetação juntos passaram de 465.837 para 496.275 vértices antes do descarte por câmera.
- `node tests/ilha.cjs` verificou posição das raízes, corte ao construir, retorno do Ártico e nenhum novo envio de textura em 120 atualizações. Passaram também luvas, Ártico, mergulho, passos, abrigo, coleta, Lia e campanha local. Conferidos ilha e recife em OpenGL ES por software. Faltam medir o custo da vegetação no POCO e PC e ampliar a cobertura das sombras para as outras ilhas.

### Visibilidade e simulação fora da câmera

- Descarte por planos da câmera no cenário, mar, vegetação, abrigos e recursos, com agrupamento de setores consecutivos. A câmera também filtra a geração de malhas de embarcações, fauna, Lia, bolhas e pulsos. A lógica de movimento, colisão e resgate segue independente. Peixes com nadadeiras, olhos e cauda animada de perto, modelo simplificado à distância e rota pelo relógio salvo com folga sobre o fundo.
- `node tests/visibilidade.cjs` cobre limites da câmera em dois formatos, giros, cardume, recarga, chamada de embarcação, Lia e pulsos fora de vista. Passaram também as demais suítes locais e a campanha. Quatro cenas 800 × 450 em OpenGL ES por software tiveram pixels idênticos com e sem descarte. Na ilha inicial, quatro direções em 960 × 540 e 390 × 844 simulados somaram 1.508.784 vértices em 204 chamadas contra 2.185.659 em 653 antes. Falta medir FPS em hardware real, testar oclusão por obstáculos e ampliar a simulação de populações.

### Oclusão pelo relevo

- O WebGL usa as alturas mínimas da malha das ilhas em seis escalas para descartar setores e objetos totalmente atrás do terreno. Mantém a simulação ativa e suspende o descarte junto ao chão quando a câmera pode atravessar a superfície.
- `node tests/visibilidade.cjs` verificou alturas, câmera, limites, embarcação visível e cardume oculto pela ilha. Seis cenas em OpenGL ES por software a 800 × 450 ficaram idênticas pixel a pixel com e sem oclusão. Na vista da baía, 346.764 vértices enviados contra 464.973. Faltam medir CPU e FPS reais no PC e POCO e estudar oclusão por edifícios.

### Painéis laterais do abrigo

- Após instalar o piso, o PAC permite aplicar 2 fibras e 1 liga em painéis retráteis. As laterais fechadas bloqueiam passagem, câmera e alcance de coleta. As duas escadas ficam livres. Estado salvo com o abrigo. Abrigos antigos permanecem abertos.
- Descarte conservador por uma cabine próxima, apenas para volumes totalmente atrás da lateral fechada. Três vistas renderizadas por software ficaram idênticas com e sem esse descarte. Passaram `node tests/paineis.cjs`, coleta, abrigo e visibilidade.

### Contato com as laterais do abrigo

- Os botões no alto das escadas respondem ao toque na ação ou à tecla E. O indicador aciona o botão ao alcançar a superfície. Desviar o olhar antes do contato cancela o gesto. Mãos livres se apoiam na lateral em primeira pessoa.
- As lâminas levam 1,12 s para percorrer o vão. O PAC inverte o movimento e a passagem ocupada interrompe o fechamento. A câmera e a colisão seguem a borda. Só as laterais em movimento entram na atualização do motor, mesmo fora da vista. A posição intermediária é retomada ao carregar um save feito durante o percurso.
- `node tests/paineis.cjs` cobre acionamento, alcance e apoio nas duas orientações, interrupção, inversão, passagem, movimento fora da câmera e recarga. Onze suítes locais passaram. Três cenas em OpenGL ES por software ficaram iguais com e sem descarte por painel. Faltam validar o toque e medir desempenho no POCO M7 Pro 5G e em PC com GPU real.

### Luz interior e adaptação da vegetação

- A luminária do abrigo emite luz quente sobre piso, materiais e personagem. O shader projeta sombras do telhado inclinado e das duas laterais de acordo com o sol, o clima e a posição real das lâminas. A contribuição adicional é limitada ao entorno do abrigo mais próximo e desativada no retrato e nos outros ambientes. Ainda faltam iluminação de vários abrigos simultâneos, circuitos de energia e medições em GPU móvel.
- Construções mantêm os obstáculos do terreno. As folhas das fibras junto às guias se dobram e têm limite de deformação pelo vento para não atravessar o painel. O ponto de coleta e o índice dos recursos nos saves não mudaram.
- `node tests/paineis.cjs` constrói o abrigo pelo fluxo normal, rejeita terreno ocupado, cobre a distância das folhas e o vento, acompanha a iluminação durante o movimento e verifica a restauração da iluminação após retrato e mudança de zona. Renderizações de dia e à noite em OpenGL ES por software conferiram sombras, iluminação do piso e mãos. Em três vistas, o resultado ficou idêntico com e sem oclusão por painel. As onze suítes de jogo locais e a campanha passaram. Falta medir FPS e validar visual e toque em aparelhos físicos.

### Primeiros circuitos de energia nos abrigos

- Os abrigos recebem um par de módulos solares modelados com lâminas, células, moldura, fixações e cabos, além de bateria, regulador e luminária com emissão ligada ao consumo. O primeiro circuito usa 72 Wh de reserva, até 24 W de geração solar efetiva e 7 W de consumo nominal da luminária. Esses valores são parâmetros de equilíbrio do jogo.
- O PAC mostra carga, geração e consumo e permite os modos automático, ligado e desligado. O modo automático responde ao horário e ao clima. Com o piso instalado, há um interruptor no corrimão com indicadores de carga; o dedo aciona o comando após 0,37 s de alcance. A proteção corta a saída quando a reserva termina e aguarda 3 Wh para religar. Sombras continuam presentes com a luminária apagada.
- A integração da energia atravessa o descanso, os saltos do calendário e mudanças de zona. O estado pertence ao abrigo, não à sua malha visível. Saves antigos inicializam o circuito sem perder construções ou recursos. O shader continua limitado à cabine próxima; os pequenos indicadores visíveis usam o lote de atores, sem reenviar telhado e piso a cada nível de carga.
- `node tests/energia.cjs` cobre migração, modos, geração, consumo, corte e recuperação de carga, descanso, zonas, recarga e acionamento por toque e teclado com distância do dedo verificada. Doze suítes locais e campanha passaram. Renderizações em OpenGL ES por software conferiram telhado, luminária ligada/desligada e os efeitos nas mãos e piso; três cenas com/sem oclusão idênticas. Faltam medir no POCO M7 Pro 5G e PC. Naquela etapa, a bateria atendia somente à luminária.

### Distribuição de energia, cozinha e segurança das laterais

- A cozinha de campo recebe aquecimento de 18 W, com preparo de 30 s de jogo (27 Wh nominais). Dois frutos são reservados uma única vez; a iluminação tem prioridade, seguida por uma reserva de 6 Wh. A cozinha pausa sem consumir os ingredientes quando a carga não basta e retoma após recuperar margem de energia. É possível cancelar e devolver os frutos antes do primeiro aquecimento. Lotes antigos com readyAt conservam o horário previsto.
- O motor das laterais desconta 1,1 Wh por percurso completo, proporcional à distância ainda necessária. Sem energia, o fechamento é recusado e o destravamento para abrir permanece disponível por mola, em até 2,3 s. A reversão por obstáculo reaproveita a energia mecânica acumulada. Os indicadores do motor deixam de emitir luz ao cair a alimentação. A animação já iniciada continua durante descanso e noutras zonas, inclusive após recarregar o save.
- Panela remodelada com anéis metálicos, tampa, alças e válvula. O elemento de aquecimento e o indicador da bancada correspondem ao estado real. O vapor usa sete partículas translúcidas por cozinha aquecida próxima e entra no lote de transparência existente; cozinhas pausadas não emitem vapor. A lista de cozinhas ativas é atualizada junto às malhas estáticas, sem remontar toda a cena por quadro.
- `node tests/energia.cjs` verificou consumo, pausa, conservação dos frutos, retomada, recarga, rejeição sem energia, abertura mecânica, movimento fora da zona, inversão, descanso e sinais de vapor. Doze suítes e a campanha local passaram. O fluxo de campanha espera a recuperação da bateria quando necessário. Os shaders foram conferidos em OpenGL ES por software, incluindo cozinha aquecida e pausada, mãos e três comparações de oclusão por lateral. Faltam validar toque e desempenho no POCO e no PC real. O purificador por chuva, redes elétricas compartilhadas, manutenção e suporte à vida ainda não integram esse circuito.


## 16 de dezembro de 2026

### Expansão navegável e carregamento de setores

- A área circular da superfície passou de 90 m para 240 m de raio (480 m de diâmetro, aproximadamente 7,1 vezes a área anterior). As sete ilhas originais, colisões do terreno dentro do limite anterior, coordenadas de missão e 12 índices de coleta antigos foram preservados. É uma ampliação finita, não um mundo infinito.
- Cinco ilhas originais novas: Ilha das Agulhas, Refúgio das Chuvas, Ponta do Farol, Arco do Silêncio e Baía das Cinzas. Contornos assimétricos, praias rasas, relevos, plataformas naturais para abrigos, palmeiras, blocos rochosos, vegetação localizada, mastros de orientação e ruínas científicas de dois tipos. São locais de exploração secundária; não alteram o enredo principal nem definem a origem da catástrofe.
- 30 depósitos adicionais de fibras e ligas, com identificação persistente de 12 a 41. O controle de coleta não depende mais de uma máscara limitada a 32 bits. O tutorial continua orientando para os pontos originais. Abrigos, navegação, desembarque e chamadas usam a nova extensão.
- PAC com mapa geral e ampliação local centrada no explorador, escala de 60 m ou 20 m, nomes das novas ilhas e marcação persistente por toque/clique. As estruturas construídas e os barcos aparecem nas duas escalas.
- O terreno periférico usa 84 setores possíveis de 54 m, com a mesma malha de 1,5 m e a mesma interpolação de colisão. Setores com terra permanecem disponíveis para o horizonte; os demais usam cache de vizinhança e buffers reutilizados. Durante movimento normal entra no máximo um novo setor por quadro. O limite de descarte do cache usa margem adicional para evitar alternância excessiva, e a mudança para outra zona libera os buffers periféricos de terreno. A água se estende além da região navegável, com redução gradual de tesselação e ondulação à distância. O frustum inclui também o plano distante. Os objetos e a simulação persistem independentemente do descarte visual.
- `node tests/exploracao.cjs` verifica a compatibilidade do relevo inicial e dos índices de coleta, a costura de setores, o cache (menos de 52 buffers de terreno periférico no percurso exercitado), o orçamento de um upload de setor por quadro, coleta do ID 34 sem afetar o lote antigo, regeneração, mapa nas duas escalas, pilotagem através do antigo limite e construção/save/recarga de abrigo em ilha nova. Também verifica retirada dos lotes periféricos ao mudar de zona. O percurso local da campanha e os dois finais passaram; na rotina de regressão local, a expectativa fixa de coordenada do mapa foi adaptada à nova escala. Passaram também as regressões de energia, painéis, relevo, ilha, Ártico, luvas, visibilidade, mergulho, passos, abrigo, coleta e Lia. A inspeção em OpenGL ES por software renderizou cinco vistas da região, de costa, terra, ruínas, oceano no limite e mergulho, sem erro de GL.
- Pendências próprias desta expansão: maior extensão e variedade biológica, oceanos profundos, atividade das novas estruturas, rotas comerciais secundárias, transição entre os quatro meios e descoberta persistente por região. A qualidade visual ainda é procedural e não alcança a referência de realismo pedida. Carga, tempo de entrada dos setores, FPS e consumo precisam de medições no aparelho e no PC reais.


### Ecossistemas costeiros e mergulho de profundidade

- Seis locais novos: Bosque das Fitas, Jardim de Nácar, Recife das Lanternas, Destroços do Arco, Campos de Leques e Garganta Azul. São habitats secundários originais no oceano da expansão, sem mudar as criaturas e eventos já definidos pelo cânone. Algas com flexão no shader, corais em placas e leques, rochas, módulos científicos submersos com colisão, peixes em cardumes e raias com ondulação de nadadeiras e cauda. A garganta local chega a aproximadamente 25 m de profundidade na superfície contínua; o terreno do setor foi ajustado ao novo fundo.
- Efeito de iluminação submersa progressivo: atenuação espectral pela distância, perda de luz direta e de cáusticas com a profundidade e tempestades, neblina com maior densidade nos mergulhos profundos. A lanterna ilumina os objetos próximos; a geometria, arte e iluminação seguem procedurais.
- Seis bancos de algas coletáveis (regeneram após 150 s de calendário do mundo) e seis depósitos submersos de duas ligas cada (recuperação única por save). Alcance, mira e linha de visão são exigidos; coleta por toque ou E usa gesto da mão integrado ao nado. O respirador reforçado custa 2 fibras e 3 ligas e reduz em 32% o consumo de oxigênio. As descobertas, regeneração, retirada de ligas, atualização do equipamento e marcação do PAC são salvas localmente sem alterar os 42 índices de recursos terrestres nem exigir migração de saves anteriores.
- Carta batimétrica do PAC com seis sinais, distância, profundidade, descoberta, estado dos recursos e marcação da rota. A aproximação durante o mergulho registra o local. Carregamento por lotes dos cenários submarinos; os cardumes e raias têm trajetórias dependentes do calendário mesmo fora da câmera, com reação local ao mergulhador quando próximos, LOD por distância e descarte de geometria fora do campo de visão. Isso não equivale a simulação de ecossistema com IA persistente.
- `node tests/oceano.cjs`: validou 12 pontos de coleta com acesso físico/linha de visão, profundidades, trajetórias de fauna sem atravessar o fundo, reação ao mergulhador independente da rotação da câmera, coleta por teclado e toque, animação em dois formatos, catálogo/rota, saves, regeneração, respirador, descarte de geometria distante e mergulho acima de 20 m com retorno à superfície pela locomoção real e reserva de oxigênio. Passaram também as regressões de exploração, energia, painéis, relevo, ilha, Ártico, luvas, visibilidade, mergulho, passos, abrigo, coleta e Lia, e o percurso local de barcos, campanha e sobrevivência. O render interno OpenGL ES por software passou em seis vistas dos habitats novos, mais recife e exalação, sem erro de GL.
- Ainda faltam oceanos de maior extensão e profundidade, IA ecológica completa, mais espécies, modelos e texturas de alta fidelidade, veículos submarinos modulares, física de danos, rede cooperativa e validação em aparelhos reais. Visão e controles em primeira pessoa permanecem como padrão do personagem. Nenhuma publicação na main.


### Submersível Nimbo: veículo pilotável de exploração

- Um submersível individual construível desde o estágio 3, lançado junto à água funda pelo PAC (4 fibras + 6 ligas). Novo modelo original com casco curvo e normais suavizadas, pintura metálica com microvariação, visor, escotilha, propulsores duplos, hidroplanos, LEDs, célula solar e reforços visíveis. A cabine possui painel físico com profundímetro decimal de sete segmentos, indicadores de casco/carga e mãos anatômicas presas aos dois manípulos, com movimento de giro. Material interno próprio evita cáusticas/nuvens de água na cabine; o visor é uma abertura óptica na visão interna, não vidro com refração física.
- Pilotagem em primeira pessoa (visão independente do rumo), terceira pessoa e órbita com encurtamento da câmera quando há obstáculos. WASD ou analógico controlam avanço/ré/giro; Espaço/C ou botões ↑/↓ controlam profundidade. Inércia, corrente, velocidades limitadas, checagens de casco em múltiplos pontos por subpasso, colisão com terreno, destroços e embarcações, dano real por impacto e sobrepressão. Entrar/sair por E ou botão contextual quando há espaço; pare antes de abrir a escotilha. O veículo não permite coletar sem sair da cabine. A entrada/saída ainda muda a câmera diretamente, sem animação completa de abertura e deslocamento corporal.
- Casco inicial nominal de 16 m, reforço instalável de 29 m (2 fibras + 4 ligas). Consumo elétrico proporcional à propulsão, recarga solar na superfície mesmo estacionado ou em outra zona, célula de reserva e reparo com materiais. Cabine recupera O₂ e calor; casco crítico causa perda de ar; bateria vazia/casco crítico acionam subida de emergência, que respeita o relevo. Ao pilotar, a descoberta de habitats marinhos do PAC funciona sem recorrer a teleporte.
- Mapa com marcador persistente verde-lima, localização, profundidade, carga e integridade do veículo; marcação, reparo, reforço e chamada. Dentro de 120 m pode ordenar subida à superfície, ou ponto de encontro fixo em água funda ao lado do jogador se tiver energia e casco suficientes. O comando desloca o veículo de fato, vira antes de avançar e para quando relevo, frota, tempestade ou manutenção bloqueiam o percurso; não há busca de rota global. A posição, estado, melhorias, piloto e chamada são persistidos no save existente. Nenhuma nova chave de save nem migração destrutiva. A malha externa é desenhada sob teste de frustum, com menos segmentos à distância.
- `node tests/submersivel.cjs` passou: fabricação e débito de materiais, toque e teclado, entrada/saída, câmeras em duas perspectivas, geometria finita em retrato/paisagem, avanço/giro/subida/descida com inércia, real colisão no fundo e perda de integridade, mergulho além de 19 m no cânion, pressão, subida de emergência, recarga, reparo, reforço e catálogo, chamada persistente com deslocamento físico, impedimento de sobreposição da frota e compatibilidade de saves. Passaram também as regressões de oceano, exploração, energia, painéis, relevo, ilha, Ártico, luvas, visibilidade, mergulho, passos, abrigo, coleta, Lia, e o percurso local da campanha/finais e sobrevivência/embarcações. Render interno em OpenGL ES por software: cabine de frente, olhando de lado, cabine retrato, terceira pessoa, garganta profunda e superfície, sem erro de GL (também recife e exalação na regressão).
- Limites desta entrega: um Nimbo por save, não é uma frota submarina livremente modular. Ainda faltam bases submersas com acoplamento e suporte de vida, veículos terrestres/aéreos dirigíveis, integração de comunidades e economia, animações completas de embarque, modelos/efeitos de maior fidelidade, simulação multiplayer e testes no POCO M7 Pro 5G e PC reais. Não houve alteração na main nem nos arquivos do antigo Godot.

### Atmosfera, iluminação marinha e ecossistemas

- Novo cálculo procedural do céu: névoa de horizonte, nuvens em camadas deslocadas pelo vento e reflexo simplificado na água. Superfície com inclinações analíticas, ondulações capilares filtradas pela distância, reflexo dependente do ângulo, água profunda escura e transparência rasa, espuma seguindo o fundo real. Janela de Snell aproximada debaixo da água, materiais de areia/rocha/vegetação, cáusticas mais suaves e espalhamento de luz aproximado em três amostras.
- Recifes com mais espécies visuais de algas, gorgônias ramificadas, colônias de esponjas com abertura, corais porosos e ervas marinhas. Somam aproximadamente 285 mil vértices estáticos distribuídos nos seis habitats, carregados e selecionados por visibilidade/LOD. 330 partículas suspensas animadas deterministicamente, desenhadas apenas submersas sem escrever profundidade. O alcance visual distante abaixo da água diminui com a profundidade sem interromper a simulação nem alterar os pontos de coleta.
- Nimbo com dois faróis de proa realmente orientados pelo casco e iluminando geometria e partículas, não pela câmera. Comando F na cabine e pelo PAC próximo ou a bordo; consumo adicional de 0,16% da bateria por segundo, inclusive estacionado, persistência e proteção quando a carga ou o casco são insuficientes.
- `node tests/ambiente.cjs` verificou geometria e shaders, consumo/persistência dos faróis, visibilidade, limites de malhas e redução superior a 25% dos vértices submetidos à GPU numa vista distante específica (não equivale a aumento medido de FPS). Regressões verificadas: submersível, oceano, exploração, energia, painéis, relevo, ilha, Ártico, luvas, visibilidade, mergulho, passos, abrigo, coleta e Lia. Render interno OpenGL ES por software em treze vistas (mar costeiro, recife, Nimbo em várias profundidades e costa ao pôr do sol), sem erros GL. As otimizações precisam ser medidas no POCO e PC reais.
- Ainda são modelos e materiais procedurais; não representam qualidade AAA nem uma simulação óptica completa. Faltam maior diversidade, embarque animado e demais lacunas da matriz do cânone. Nenhuma alteração do antigo Godot, da main ou de saves existentes.

### Embarque e desembarque animados no Nimbo

- Travessia da escotilha em primeira pessoa com percurso de 1,65 s: aproximação, alinhamento acima da abertura, descida e acomodação na cabine; percurso inverso para desembarcar. Acessos são verificados contra terreno/obstáculos; entrada continua exigindo casco íntegro e saída exige veículo parado, espaço livre e oxigênio suficiente. A câmera passa pela abertura real; a tampa e dobradiça giram, com aro vazado, alças e malha do casco ocultada localmente durante a abertura.
- Mãos com interpolação de alcance para as alças, dedos flexionados, transição dos braços para os manípulos físicos da cabine com os mesmos pontos articulares na pose final. Embarque começa em primeira pessoa, câmera de terceira fica disponível após a travessia. Ainda não é uma animação esquelética de captura de movimento do corpo inteiro nem um sistema de comportas simuladas sob pressão.
- A posição segura de destino é gravada no save desde o início, e a animação temporária não é serializada. Uma recarga não prende o explorador no casco. Comandos de deslocamento, interação, luz, chamada e troca de câmera ficam bloqueados durante o acesso; o calendário e serviços do mundo continuam. Botões de toque são ocultados temporariamente, sem alterações na chave do save ou arquivos antigos.
- `tests/submersivel.cjs` ampliado: trajetória contínua, geometria/posição finitas durante o acesso, abertura efetiva, bloqueio de comandos, veículo imóvel, persistência da saída e controles após a travessia; `tests/ambiente.cjs` adaptado para concluir o acesso antes de medir o consumo dos faróis. Ambos passaram na implementação final. Regressões de exploração, oceano, energia, painéis, relevo, ilha, Ártico, luvas, visibilidade, mergulho, passos, abrigo, coleta, Lia, campanha e sobrevivência passaram na mesma sessão. Render interno ES por software em sete posições da travessia, mais duas vistas de oceano/costa, sem erros de GL. Ainda falta inspeção contínua e validação de FPS/toque no POCO e PC reais.
- Continuam pendentes animação corporal externa de acesso e entrada/saída com módulos de acoplamento, além de todas as lacunas do mundo, rede e arte de alta fidelidade. Mantidos o histórico, a main e o antigo Godot.

### Contato físico do mergulhador com o Nimbo

- O antigo colisor cilíndrico do veículo estacionado foi substituído por volumes elipsoidais orientados conforme casco e dois propulsores. Amostras da cabeça e do tronco distinguem corpo em nado ou pé. Movimento lateral e vertical, inclusive flutuabilidade e deriva, são limitados ao aproximar-se do casco; a componente tangencial é preservada quando possível. Saves antigos com sobreposição podem afastar-se sem reposicionamento instantâneo. Não é colisão triangular com roupas, dedos e nadadeiras.
- O comando de retorno do PAC passa a verificar o mergulhador antes de girar, subir ou navegar, interrompendo o percurso se avançar significar aumentar a interpenetração. Simulação física independe da câmera.
- `node tests/submersivel.cjs` passou com aproximação pelo lado, tentativa de subida sob o casco, saída de sobreposição antiga e ascensão automática interrompida pelo mergulhador. Ambiente, oceano, exploração e mergulho passaram após a troca do colisor. Preservados saves e os testes anteriores; não foi aferido o desempenho em hardware móvel real.

### Populações persistentes, fauna terrestre e aérea

- Modelo ecológico local em 12 ilhas e seis habitats marinhos, com registros no save existente, sem alterar os IDs das coletas: biomassa/vegetação, herbívoros, aves, peixes, raias e perturbação por extração. Um passo a cada 20 s do calendário simula recuperação da vegetação, crescimento limitado pelo alimento, efeito do clima, predação aproximada e migração entre habitats próximos. A retirada de algas/fibras diminui a biomassa e causa estresse temporário; a visualização dos cardumes e grupos passa a depender do estado salvo, não só da câmera. A simulação continua nas outras zonas e durante avanço do calendário por descanso. Não é um ecossistema completo de indivíduos, nem simulação com servidor/tempo real fora da sessão.
- Duas espécies secundárias originais (não chefes nem fatos do cânone histórico): corredor das dunas, um herbívoro quadrúpede, e ave de maré. Circuitos terrestres amostrados na superfície real e próximos aos habitats, evitando obstáculos e abrigos existentes; percurso contínuo por calendário, alternância de caminhada/pastejo, alerta e afastamento acelerado quando o jogador se aproxima ou faz ruído de corrida. A resposta é independente da direção da câmera e guarda distância adicional no registro. Aves com trajetórias de voo e nadir limitado pelo relevo, asas, penas e flexão; ainda não escolhem pousos/ninhos nem possuem IA global de navegação.
- Modelos 3D procedurais: dorso com loft e normais suavizadas, pelagem fosca com microvariação, cabeça/muzzle, olhos, orelhas, cascos divididos, quatro membros com flexão, fases de passada em pares diagonais e sondagem da altura de cada casco, pescoço inclinando para pastar. A sombra de contato dos dois animais próximos é calculada no shader. LOD simples por distância; a malha animada continua limitada por frustum e região. Não há captura de movimento, colisão esquelética detalhada nem garantia de que todos os percursos permaneçam livres de cada prop ou construção futura.
- Observação contextual por E ou toque quando há alcance, mira e linha de visão; registro único de cada espécie por ilha, gesto da mão esquerda elevando o PAC, página Observatório natural no mapa com estimativas pelas descobertas. A carta batimétrica passa a mostrar também biomassa e população de peixes. Não são valores fictícios de interface sem ligação com a simulação.
- `node tests/ecologia.cjs` verificou todos os 12 circuitos iniciais, altura de voo nos habitats, geometria finita e orçamento das malhas, perturbação/recuperação e mudança populacional em outra zona, invariância à rotação de câmera, reação à aproximação, observação pelo botão contextual, contagem de cardumes e save/compatibilidade. Regressões passaram: ambiente, submersível, oceano, exploração, energia, painéis, relevo, ilha, Ártico, luvas, visibilidade, mergulho, passos, abrigo, coleta, Lia, campanha e sobrevivência. Render interno OpenGL ES por software de dez vistas de animais, com três ilhas e uma ave, sem erros GL. O POCO e PC físicos ainda precisam de medição.
- Mantidos a main, saves existentes e antigo Godot. Pendências: variedade biológica dos demais meios, cadeias alimentares mais completas, predadores/chefes conforme cânone, IA de grupos, navegação de obstáculos dinâmica, reprodução/gerações, agricultura e comunidades nos quatro meios, arte/modelos de alta fidelidade, cooperação e segunda moeda.

### Animação de apoio e voo

- Passada quadrúpede: cada casco mantém uma coordenada fixa no mundo durante a fase de apoio, inclusive quando o corpo gira no circuito. No balanço, interpola até o próximo ponto e ganha elevação; a altura usa o relevo interpolado real. As fases diagonais usam distância acumulada, evitando saltos na fase ao acelerar por alerta. Alternância de voo batido e planado das aves, inclinação do corpo nas curvas e pernas recolhidas.
- Teste de ecologia ampliado verificou apoio idêntico em dois instantes distintos e deslocamento com elevação no balanço. Passaram ecologia, passos e visibilidade após esta alteração. Ainda se trata de animação procedural aproximada (não captura de movimento ou solver de quatro membros com restrições físicas completas).

### Habitat subaquático Pelágia

- Instalação pelo PAC após obter respirador: 8 fibras e 10 ligas, até quatro habitats. A busca por local livre amostra a profundidade e irregularidade do leito, distância aos obstáculos, outros habitats, submersível, coletores marinhos e arco da campanha. O mapa indica habitats e permite marcar a escotilha. Extensão física de 2,90 m para o compartimento traseiro custa 4 fibras e 6 ligas, sujeita à verificação de espaço e solo.
- Interior caminhável em primeira pessoa, piso e teto próprios, colisões laterais e longitudinais, limites externos elipsoidais amostrados no mergulhador e na trajetória do Nimbo. Entrada e saída em 2,65 s com câmera em pontos do espaço real, duas escotilhas motorizadas e estado persistido no destino seguro. E/toque para entrar e sair, ou acessar o painel longe da porta; PAC abre o painel interno. Não é simulação completa de fluido/pressão ou animação esquelética de acesso.
- Casco procedural detalhado com liga, anéis de reforço, janelas curvas semitransparentes em passe separado, piso, trilhos, iluminação, indicadores de reserva atmosférica e energia, equipamentos, fundações e boia de geração. Energia depende de horário e clima, reserva atmosférica depende da alimentação elétrica; sem ar adequado o O₂ do jogador cai. Célula de emergência custa uma liga. Armazém persistente para 16 unidades de fibra/liga com transferência individual. A simulação funciona pelo calendário mesmo fora do campo de visão e em outras zonas. Modelo de geração e climatização aproximado.
- Teste `node tests/habitat.cjs`: custos, construção via botão PAC, interação contextual, transferência, geometria finita, colisões, locomoção, O₂/energia e reserva, armazenamento, extensão construída e realmente percorrida, save/restore e saída. Regressões de submersível, oceano, ecologia, mergulho, abrigo, energia, exploração e visibilidade aprovadas. Render de sete vistas em OpenGL ES por software, sem erro de GL; não houve medição física de FPS no POCO M7 Pro 5G ou PC. O motor ainda utiliza geometria procedural e não arte de fidelidade AAA.
- Continuam pendentes bases de outras regiões, conexões entre múltiplos módulos, simulação de água/pressurização avançada, acoplamentos de veículos, arquitetura com mobiliário/hidroponia/indústria, fauna que contorne todos os módulos, animações detalhadas de acesso, vida civil completa, Rede Global e cooperação real. Mantidos save existente, histórico e main; não alterado o Godot antigo.

### Berço do Nimbo, acoplamento assistido e refinamento visual

- A Pelágia aceita um berço lateral ancorado (3 fibras e 5 ligas), construído no painel interno somente após verificar leito, obstáculos, profundidade, outros habitats, objetivo da história, depósitos e espaço de aproximação. Cradle real com quatro apoios e braçadeiras que se fecham pela chegada do veículo, travessas, conexão estrutural, indicadores de estado e bobinas. O mapa indica o berço.
- Ao pilotar o Nimbo próximo e acima do berço, o PAC oferece autorização de manobra somente com velocidade baixa, casco e energia adequados. Planeja elevação, rotação, aproximação e descida; amostra colisões antes da aceitação e em cada subpasso. E/toque interrompe sem teleportar. Travamento bloqueia propulsão e deriva; o piloto pode sair pela escotilha normal, entrar novamente ou autorizar desacoplamento e elevação. Chamadas remotas não removem o travamento. Berço fixo e estado acoplado persistem no save; recarga recupera posição de modo seguro. Colisão dos apoios e travessas funciona também com o mergulhador, sem exigir renderização; braçadeiras articuladas ainda não têm contato volumétrico individual. Câmera externa reduz o braço ao encontrar a base.
- Transferência elétrica real a partir da bateria da base, com eficiência de 84%, limite de 0,92 unidade por segundo e proteção da reserva de 27%. Reparar casco a partir do painel interno custa uma liga e oito unidades de energia, restaura até 35% de integridade. A integração de energia/ar agora acompanha o avanço do calendário por descanso e narrativa, incluindo em outras regiões; não simula tempo real fora do jogo.
- Normais compartilhadas nos cascos curvos da Pelágia e vidros, além dos objetos cilíndricos de metal/tecido já existentes, sem aumentar a contagem de vértices desses cilindros. Microtextura dos tecidos com detalhe limitado pela dimensão do pixel. Duas luzes externas próximas da base iluminam superfícies e partículas do oceano quando energizadas; luz interior mais quente e mãos em primeiro plano sem absorção da água dentro da cabine Pelágia, respeitando a carga. A travessia das escotilhas da Pelágia ganha braços articulados que se aproximam fisicamente dos atuadores laterais. Iluminação aproximada com alcance limitado, sem sombras volumétricas nem captura de movimento.
- `node tests/acoplamento.cjs` passou com construção pela interface, custos, rota segura, detecção de travessa, interrupção, bloqueio contra comandos, saída/retorno, transferência e reserva de bateria, avanço do calendário, reparo e persistência. Regressões passaram em habitat, submersível, ambiente, oceano, ecologia, mergulho, abrigo, energia, exploração, visibilidade, luvas, passos, Lia, relevo, ilha, Ártico, coleta e painéis (19 conjuntos incluindo acoplamento). Cinco vistas de renderização OpenGL ES por software sem erro GL. Sem aferição de FPS, temperatura e controles nos aparelhos físicos.
- Ainda não há passagem seca entre veículo e habitat, doca para vários veículos, quebra das braçadeiras, outras classes de veículos e bases híbridas completas. A qualidade gráfica é procedural e permanece abaixo da meta de fidelidade. Mantidos saves, histórico, main e Godot antigo.

### Vértice e plataformas de voo (superfície e cidade aérea)

- Nova aeronave VTOL elétrica de exploração original: fuselagem curva de normais interpoladas, dois ventiladores carenados, superfícies de estabilização, trem de pouso retrátil, sinalização, escotilha articulada, cabine com indicadores de bateria, casco e altura sobre o piso, mãos articuladas no comando e câmera em 1ª/3ª pessoa. Modelo procedural, não uma aeronave orbital nem arte AAA.
- PAC: Hangar Vértice disponível no arquipélago a partir da etapa 3 e na cidade aérea a partir da etapa 7. Até quatro plataformas no save, uma aeronave por região, construção com materiais reais (6 fibras + 9 ligas para plataforma, 8 fibras + 15 ligas para aeronave). Busca local valida inclinação, obstáculos, recursos, objetivos, outras estruturas e suporte; plataforma tem fundações, acesso por rampa, marcações, travas associadas ao trem de pouso, iluminação e painéis solares. Fauna terrestre recalcula circuitos que evitem a plataforma. Posições e energia preservadas por região, mapa e bússola recebem marcadores.
- Voo manual com inércia horizontal/vertical, curva e inclinação progressivas, vento, colisões e perda de integridade e carga; pouso em terreno livre com velocidade horizontal baixa, descida de emergência em bateria crítica, resgate e recuperação onerosa de casco destruído. WASD/analógico para pilotar, Espaço/↑ para subir, C/↓ para descer; olhar por mouse/toque, câmera V. O PAC autoriza decolagem vertical e aproximação assistida em baixa velocidade, verificando trajeto em subpassos; abortar não teleporta, travas suspendem a propulsão. Embarque/desembarque pelo acesso lateral com trajetória e abertura animadas, não uma animação corporal completa.
- Transferência de energia das plataformas ao veículo com eficiência e reserva, recarga solar dependente de clima/horário, reparo com liga e energia. Simulação persiste quando fora de visão e em outra região pelo calendário do jogo.
- `node tests/aviacao.cjs` cobre custos, suporte, construção em duas zonas, embarque, voo manual, subida/descida, limites, rota, travamento, recarga, reparo, persistência e geração de geometria finita. Regressões dos 19 conjuntos existentes aprovadas (20 conjuntos incluindo aviação); cinco vistas de renderização interna com OpenGL ES por software sem erros de GL. Não medido em POCO M7 Pro 5G/PC físico.
- Pendentes: integração física de hangar fechado com base modular, transporte entre regiões com voo contínuo e naves orbitais, aeronaves maiores/carga e comportamento aerodinâmico avançado, aterrissagem com IK corporal completa, aprimoramento de modelos e iluminação, além das lacunas do documento mestre. Mantidos saves, histórico, main e Godot antigo.

### Hangar articulado da Vértice

- A plataforma Vértice aceita uma cobertura articulada original como módulo instalável (6 fibras + 12 ligas), construída pelo PAC após verificar espaço, obstáculos e ocupação. Estrutura octogonal percorrível, vidros semitransparentes em passe separado, montantes, portão de enrolar, duas folhas de teto com cilindros telescópicos, coletores, painel externo e luminárias. Os elementos articulados utilizam a mesma geometria para colisões, câmera e desenho; a geometria e a iluminação são aproximadas.
- Comandos no PAC e pelo controle contextual da entrada; abertura e fechamento graduais com gasto real de energia. Portão pode ser aberto por acionamento manual em bateria crítica; fechamento da porta reverte quando alguém ocupa a passagem e cobertura não fecha sobre aeronave na faixa de manobra. Iluminação tem consumo no calendário. O teto fechado fornece abrigo climático e reduz luz externa no shader; o sistema não simula pressão ou temperatura interna detalhada.
- Decolagem e acoplamento assistidos exigem teto completamente aberto. A aeronave não atravessa a cobertura, paredes ou vidraças, com verificações também na navegação manual. Após pousar, é possível fechar o hangar, caminhar, recarregar, reparar e embarcar novamente. A câmera externa encurta o braço e retorna à visão da cabine quando não há espaço. Corrigidas camadas coplanares em indicadores e acrescentadas molduras internas.
- Teste `node tests/hangar.cjs` cobre instalação via interface e custos reais, fechamento e energia, colisão de vidro/portão/câmera, reversão por presença, desbloqueio manual, trava da cobertura, saída e pouso, salvamento e geometria finita. Shaders de vértice/fragmento compilados e vinculados com OpenGL ES por software; não houve validação em hardware POCO/PC nem certificação gráfica comercial. Mantidos saves, main e arquivos do Godot antigo.
- Permanecem pendentes conexão seca entre módulos/base e hangar, docas compartilhadas para várias naves, viagens entre regiões, modelos de alta fidelidade e animações corporais de acesso, além de cooperação, simulação de comunidades e demais requisitos do mestre.

### Embarque físico do Vértice
- Embarque/desembarque reversível, caminho validado contra terreno, casco e paredes do hangar, com seleção do lado acessível; escotilha e degrau articulados conforme a fase. Mãos buscam os apoios e transitam para a pose do cockpit; câmera acompanha o percurso. Lado de embarque preservado ao salvar. Sem atravessar vidro ou porta fechada.
- Verificação: testes de aviação, hangar e novo `tests/embarque.cjs` aprovados localmente (dois lados, acesso bloqueado, câmera contínua, geometria finita e persistência). Animação procedural, ainda sem captura de movimentos nem validação em aparelho físico.

## 17 de dezembro de 2026

### Talude 6×6 — exploração terrestre

- Veículo terrestre elétrico original, montado pelo PAC após o respirador (5 fibras + 10 ligas), com busca de posição que amostra terreno, obstáculos, construções, recursos, pontos de missão, plataformas aéreas e espaço inicial de manobra. Um Talude persistente no arquipélago; marcável no mapa e localizado pelo PAC. Embarque/desembarque lateral com caminho de 1,65 s, acessos verificados, mãos aproximando-se de apoios e transição para o volante. A gravação mantém a posição segura ao trocar de modo. O volante tem mãos articuladas e a vista externa mostra o personagem personalizado sentado, pernas dobradas e equipamento; câmera normal/orbital só quando pilotando.
- Tração com aceleração, ré, freio, curva proporcional à distância percorrida, limitação por inclinação e chuva, consumo e danos por impacto. Seis pontos de contato no relevo real; ajuste da altura, inclinação, rolagem e curso das molas do chassi, rodas dianteiras e traseiras esterçáveis, pneus com sulcos rotativos. Bloqueia trajetos fundos, degraus/declives excessivos, obstáculos e outras estruturas; jogador a pé não passa pelo volume do veículo estacionado. As rampas e barcos ainda não transportam o Talude; não é simulação física completa de pneus, transmissão ou deformação do solo.
- Modelo procedural original de casco facetado com painéis inclinados, arcos das rodas, braços e molas de suspensão, gaiola de proteção, painel solar, para-brisa translúcido, faróis de alcance limitado, sombra de contato, ponteiro de velocidade e indicador real de bateria/integridade. Materiais e LOD adaptados à distância. Faróis alternáveis por F/PAC, com consumo. Regeneração solar dependente de clima/horário enquanto estacionado, inclusive em outra região pelo calendário. Reparos e células de emergência pagos com liga; módulo de carga encaixável (1 fibra + 2 ligas) de 24 unidades, transferências reais e persistentes.
- `node tests/talude.cjs`: montagem pela interface, custos, contato dos seis pneus, percurso de entrada contínuo, teclas e eixo de toque simulado, frenagem, curso limitado da suspensão, recusa de colisão/água, faróis, câmera externa, geometria finita e orçamento de vértices, reparo, capacidade e persistência. Regressões dos 21 conjuntos anteriores executadas. Shaders compilados e vinculados com OpenGL ES; render de três vistas reais da geometria da sessão (exterior, cockpit e piloto externo) por software, sem erros GL. Chromium local indisponível; não medido FPS, temperatura, multitoque físico em POCO M7 Pro 5G ou PC. Arte procedural ainda abaixo da fidelidade gráfica pretendida.
- Também corrigida a interpolação angular no acesso da Vértice para evitar inversão abrupta ao olhar em direções opostas. A chave do save, main, histórico e arquivos antigos permanecem intocados.
- Pendências específicas: garagem, transporte do Talude pelas embarcações, outros veículos e variantes modulares, integração de navegação automatizada terrestre, aplicação de captura de movimento, suspensão física mais avançada e arte com texturas/modelos detalhados. As lacunas gerais abaixo continuam relevantes.

## 19 de dezembro de 2026

### Vegetação tropical e superfície do mar

- Todas as 88 palmeiras do arquipélago e ilhas de fronteira receberam troncos contínuos curvos, redução gradual de diâmetro, normais partilhadas, folhas lanceoladas com nervuras e iluminação de duas faces, com vento ponderado que acompanha a curvatura. A distribuição, as sombras do dossel, a sequência pseudoaleatória e as colisões existentes foram mantidas. 
- Dois níveis estáticos de geometria por árvore (1.566 ou 4.332 vértices); seleção no entorno da câmera em vez de depender da origem do mapa, inclusive na fronteira. Histerese de 14–17 m e descarte individual por volume de visão/oclusão, sem interferência na simulação. Os dois buffers de palmeiras ocupam aproximadamente 20,8 MB de atributos não indexados; detalhe baixo da região inicial + cenário + gramado soma 489.663 vértices, preservando o orçamento de 500 mil. Custo de memória adicional e transição visual de LOD ainda necessitam avaliação em aparelhos.
- Ondulação superficial com atenuação de frequências dependente da derivada espacial do pixel, pequenas variações de fase movidas pelo vento e filtragem do reflexo e espuma no horizonte. Sem alterar a física de natação/navegação. Shader ainda é aproximação, sem reflexão planar completa ou simulação volumétrica.
- Verificação: `node tests/vegetacao.cjs` valida geometria finita, faces não degeneradas, pesos do vento, sementes, colisões, níveis de detalhe, orçamento local e seleção ao explorar ilhas remotas. Shaders compilados e vinculados com OpenGL ES por software; três reproduções internas de quadros reais (exterior, cockpit e piloto do Talude) sem erros GL, respectivamente 383.400, 363.255 e 393.090 vértices submetidos antes do ajuste conservador de margem de culling. Não equivalem a FPS medido em PC ou POCO M7 Pro 5G. A qualidade final de arte realista permanece pendente. Saves, main e Godot antigo preservados.

### Tripulante: rosto, traje e contato dos pés

- Reaproveitada a mesma solução cinemática da visão em primeira pessoa na terceira pessoa a pé: a pelve baixa e desloca-se conforme o apoio, os pés usam âncoras e ângulos reais de tornozelo, inclinação, giro e correção de escadas. A transição para a postura de natação é interpolada; embarque/veículos mantêm seus caminhos existentes. Sombras de contato das botas agora acompanham os dois modos e não persistem ao entrar em um veículo.
- Normais contínuas no perfil do tronco e cintura; face original com seções anatômicas revisadas, nariz e maçãs do rosto contínuos, orelhas côncavas, contornos dos olhos/lábios/sobrancelhas assentados na superfície. Pele e cabelo recebem variação discreta de material e luz; paletas e cortes existentes preservados. A geometria e as cores das pálpebras são compartilhadas com o editor, Lia e o tripulante durante o jogo. Aplicação procedural; não há fotogrametria, rig humano completo com captura de movimentos ou expressões com áudio sincronizado.
- Verificação `node tests/corpo.cjs`: compara todos os vértices das botas renderizadas com a pose de apoio em caminhada, declives, salto, agachamento e escadas; normais contínuas; 4 tons de pele, íris e cabelos, 3 cortes e 2 níveis de detalhe incluindo piscadas sem mudar tamanho do buffer. Regressões dos sistemas existentes, compilação/vinculação GLSL com OpenGL ES por software e renderização interna de quatro vistas (corpo, primeira pessoa olhando para baixo, rosto e traje). Não houve validação em Android/PC físico. A qualidade artística permanece estilizada, abaixo do realismo comercial pedido.

## Próximas lacunas

Priorizar expansão e diversidade do mundo, interações físicas com o ambiente, continuidade entre biomas, câmera de veículos, modelos animados e qualidade gráfica em movimento. Ampliar a sobrevivência, construção modular, fauna, missões, habilidades de VISÃO, simulação de colônias e produção. Persistência local ainda não cobre toda a simulação. Rede Global, partidas com segunda moeda, servidores cooperativos, sincronização e permissões continuam pendentes. Conferir sempre o documento mestre para os demais requisitos.
