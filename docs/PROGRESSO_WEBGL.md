# RENASCER · Registro do desenvolvimento WebGL

O ponto de entrada é index.html na branch desenvolvimento-renascer. Os APKs e os testes Godot documentados em STATUS_E_TESTES.md são históricos.

## 15 de dezembro de 2026

- Campanha local com duas decisões finais, navegação livre após o desfecho, quatro entrepostos, estoques, contratos, estaleiro e hidroponia. Os salvamentos anteriores recebem valores iniciais para os novos campos.
- Em 090f2d6, um dia dura oito minutos de jogo. O PAC informa horário e previsão. A chuva agita o mar e reduz a velocidade das embarcações. No Ártico neva. A caverna fica protegida. O jogador pode descansar no abrigo ou na base móvel até as 7h e alternar a lanterna pelo relógio ou com F.
- Resolução adaptativa sobre o canvas 3D com opção de resolução fixa e contador de quadros. O tamanho da interface permanece independente da resolução interna.
- Verificações locais em JavaScript com DOM e chamadas WebGL substituídos para exercitar lógica de progressão, duas escolhas finais, contrato sem pagamento duplicado, clima, descanso e ajuste de resolução com tempos simulados. Compilação dos shaders e renderização de céu, ambiente e água em OpenGL ES via EGL. Falta verificar o aplicativo no navegador real, inclusive precipitação, multitoque, desempenho e consumo no POCO M7 Pro.

### Personagem · 59ad19e

- Traje com capacete, visor, reguladores, cilindros e luvas. Mãos em primeira pessoa, joelhos articulados, corrida, caminhada, salto, amortecimento, balanço e braçadas em terceira pessoa. Interpolação sobre os triângulos do terreno, inércia e velocidade em aclives.
- Conferências em JavaScript com entradas simuladas e renderização em OpenGL ES de sete poses, incluindo nado e alcance. Percurso da campanha, dois finais, entrega, clima e resolução adaptativa continuam passando no exercício local. Ainda falta testar num celular. O rosto fica oculto pelo capacete. A passada procedural ainda precisa de fixação do pé durante a fase de apoio, transições suaves em escadas e animações de interação específicas por objeto.

## Próximas lacunas

Priorizar colisões de terreno e estruturas, continuidade entre biomas, câmera de veículos, modelos animados e qualidade gráfica em movimento. Ampliar a sobrevivência, construção modular, fauna, missões, habilidades de VISÃO, simulação de colônias e produção. Persistência local ainda não cobre toda a simulação. Rede Global, partidas com segunda moeda, servidores cooperativos, sincronização e permissões continuam pendentes. Conferir sempre o documento mestre para os demais requisitos.
