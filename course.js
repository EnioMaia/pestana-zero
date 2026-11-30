/* Palco Cifras — Curso "Método Palco": aprender violão do jeito mais simples possível.
   Blocos de aula:
   ['p', texto]                     parágrafo (aceita **negrito**)
   ['chords', [nomes], legenda]     desenhos dos acordes com botão de ouvir
   ['tip', texto]                   dica em destaque
   ['do', [passos]]                 exercício passo a passo
   ['beat', 'B B C C B C', nome]    batida (B = para baixo, C = para cima, - = pausa)
   ['swap', [[difícil, fácil, porquê], ...]]  troca de acordes
   ['table', [cabeçalho], [[linhas]]]
   ['go', rótulo, destino]           atalho para uma parte do app
   ['challenge', 'Em', 'Am', segundos]  desafio de troca cronometrado
*/
(function (root) {
'use strict';
const GLOSSARY = [
  ['Corda 6 … corda 1', 'A corda 6 é a mais grossa (fica em cima quando você segura o violão). A corda 1 é a mais fina.'],
  ['Casa', 'O espaço entre dois ferrinhos do braço. A casa 1 é a mais perto da cabeça do violão.'],
  ['Dedos 1, 2, 3, 4', 'Indicador = 1, médio = 2, anelar = 3, mindinho = 4. O polegar fica atrás do braço.'],
  ['○ e ×', '○ em cima da corda = toque ela solta, sem apertar. × = não toque essa corda.'],
  ['Acorde', 'Um "desenho" de dedos que faz várias notas soarem juntas. É o que você lê na cifra: C, G, Am…'],
  ['Alegre e triste', 'Acorde sem m é alegre (maior): C, G. Com m é triste (menor): Am, Em.'],
  ['Tempero', 'Tudo que vem depois da letra e do m: 7, 7M, 9, 4, (b5)… Dá cor, mas você pode tirar e a música continua.'],
  ['Baixo (/)', 'O que vem depois da barra (G/B) é só a nota mais grave. No começo, ignore: G/B vira G.'],
  ['Dedo-ponte', 'É a pestana: um dedo deitado apertando várias cordas. No Método Palco a gente troca por acordes fáceis.'],
  ['Elevador', 'É o capotraste (capo). Ele sobe o tom do violão para você tocar com desenhos fáceis.'],
  ['Família', 'Os 4 acordes que combinam num tom. Quase toda música popular usa só eles.'],
  ['Batida B e C', 'B = mão descendo (para baixo). C = mão subindo (para cima). - = pausa.'],
  ['Pulso', 'A "batida do coração" da música, que você marca com o pé.'],
  ['Tom', 'A "casa" da música, o acorde onde ela se sente em casa. Normalmente o primeiro e o último acorde.']
];

const MODULES = [
{ id: 1, title: 'Conhecendo o violão', short: 'Cordas, casas, dedos e como ler o desenho de um acorde.', lessons: [
  { title: 'Cordas, casas e dedos', blocks: [
    ['p', 'Para tocar no **Método Palco**, você só precisa de 3 palavras: **corda**, **casa** e **dedo**.'],
    ['p', 'As cordas são numeradas de **6 a 1**. A **corda 6** é a mais grossa (fica em cima quando você segura o violão). A **corda 1** é a mais fina (embaixo).'],
    ['p', '**Casa** é o espaço entre dois ferrinhos do braço. A casa 1 é a mais perto da cabeça do violão, e elas vão subindo em direção ao corpo.'],
    ['p', 'Os dedos da mão que aperta as cordas têm número: **1** indicador, **2** médio, **3** anelar, **4** mindinho.'],
    ['tip', 'Pense assim: "corda 5, casa 2, dedo 2". Essa é toda a linguagem que você vai usar.']
  ] },
  { title: 'Lendo o desenho do acorde', blocks: [
    ['p', 'O desenho do acorde é o violão **em pé, olhando de frente**. As linhas de cima para baixo são as **cordas** (a da esquerda é a corda 6, a grossa). As linhas deitadas são os **ferrinhos**.'],
    ['p', 'A **bolinha** mostra onde apertar. O **○** em cima quer dizer "toque a corda solta". O **×** quer dizer "não toque essa corda".'],
    ['chords', ['Em'], 'Exemplo: Em. Duas bolinhas na casa 2 (cordas 5 e 4) e o resto solto.'],
    ['do', ['Aperte a corda 5 na casa 2 com o dedo 2.', 'Aperte a corda 4 na casa 2 com o dedo 3.', 'Passe a mão por todas as cordas. Pronto: seu primeiro acorde!', 'Toque em "Ouvir" e compare com o seu som.']]
  ] },
  { title: 'Afinação e postura', blocks: [
    ['p', 'Violão desafinado deixa qualquer acorde feio. Afine sempre antes de tocar, pelo afinador do app.'],
    ['p', 'As cordas soltas, da 6 à 1, são: **E A D G B E**. Uma frase para lembrar: "**E**u **A**mo **D**ormir **G**ostoso **B**em **E**sticado".'],
    ['go', 'Abrir o afinador', 'tools:t-tuner'],
    ['tip', 'Postura que resolve 80% dos problemas: polegar atrás do braço, dedos "em pé" (só a pontinha encosta) e aperte **perto do ferrinho**, não no meio da casa.']
  ] }
], test: [
  { q: 'Qual é a corda 6?', o: ['A mais fina', 'A mais grossa', 'A do meio'], a: 1, e: 'A corda 6 é a mais grossa, a que fica em cima.' },
  { q: 'No desenho do acorde, o que significa o ○ em cima de uma corda?', o: ['Não toque essa corda', 'Toque a corda solta, sem apertar', 'Aperte com o dedo 1'], a: 1, e: '○ é corda solta. × é que não toca.' },
  { q: 'Qual é o dedo 3?', o: ['Indicador', 'Médio', 'Anelar'], a: 2, e: '1 indicador, 2 médio, 3 anelar, 4 mindinho.' },
  { q: 'Onde apertar dentro da casa para soar melhor?', o: ['Perto do ferrinho', 'No meio da casa', 'Em cima do ferrinho'], a: 0, e: 'Perto do ferrinho a corda soa limpa com menos força.' },
  { q: 'Quais são as cordas soltas, da 6 à 1?', o: ['E A D G B E', 'C D E F G A', 'A B C D E F'], a: 0, e: 'E A D G B E: "Eu Amo Dormir Gostoso Bem Esticado".' }
] },

{ id: 2, title: 'Seus 4 primeiros acordes', short: 'Em, Am, C e G: com eles você já toca centenas de músicas.', lessons: [
  { title: 'Em e Am: os tristes fáceis', blocks: [
    ['p', 'Começamos pelos acordes mais fáceis do violão. **Em** você já conhece. O **Am** é parecido: mesmo formato, uma corda abaixo.'],
    ['chords', ['Em', 'Am'], 'Toque cada um e escute.'],
    ['do', ['Faça o Em, toque 4 vezes.', 'Mova os dedos 2 e 3 uma corda para baixo e coloque o dedo 1 na corda 2, casa 1: isso é o Am.', 'No Am, não toque a corda 6 (tem ×).']],
    ['challenge', 'Em', 'Am', 30]
  ] },
  { title: 'C e G: os alegres', blocks: [
    ['p', 'Agora dois acordes alegres. O **C** parece uma escadinha. O **G** abre bem a mão.'],
    ['chords', ['C', 'G'], 'C: dedos 3, 2 e 1 em escada. G: dedo 2 na corda 6, dedo 1 na 5 e dedo 3 na corda 1.'],
    ['tip', 'No C, não toque a corda 6. Se ficar difícil, toque só as 4 cordas mais finas: ainda soa bonito.'],
    ['challenge', 'C', 'G', 30]
  ] },
  { title: 'Trocar sem travar', blocks: [
    ['p', 'O segredo não é a força, é a **troca**. Três truques do Método Palco:'],
    ['do', ['**Dedo âncora**: se um dedo está no mesmo lugar nos dois acordes, não tire ele. No Am → C, o dedo 1 e o 2 quase não mexem.', '**Forma no ar**: levante os dedos já com o formato do próximo acorde e "pouse" tudo junto.', '**Troca antes**: comece a trocar no último tempo, não espere o acorde acabar.']],
    ['chords', ['Am', 'C'], 'Veja como o dedo 1 e o 2 ficam no lugar.'],
    ['challenge', 'Am', 'C', 30]
  ] }
], test: [
  { q: 'Qual destes é um acorde triste?', o: ['C', 'G', 'Am'], a: 2, e: 'O m depois da letra indica acorde menor (triste).' },
  { q: 'No acorde Am, a corda 6…', o: ['É tocada solta', 'Não é tocada', 'É apertada na casa 3'], a: 1, e: 'O Am começa na corda 5; a corda 6 tem ×.' },
  { q: 'O que é o "dedo âncora"?', o: ['O dedo que fica parado na troca', 'O polegar', 'O dedo mais forte'], a: 0, e: 'Deixar fixo o dedo que se repete deixa a troca mais rápida.' },
  { q: 'Quando começar a trocar de acorde?', o: ['Depois que o acorde acabou', 'No último tempo do acorde', 'Só quando alguém mandar'], a: 1, e: 'Trocar no último tempo faz o próximo acorde chegar na hora.' },
  { q: 'Qual acorde parece uma "escadinha" de dedos 3, 2 e 1?', o: ['C', 'Em', 'G'], a: 0, e: 'O C tem os dedos 3, 2 e 1 em escada.' }
] },

{ id: 3, title: 'Ritmo sem mistério', short: 'Pulso, batidas B e C e como trocar acorde no ritmo.', lessons: [
  { title: 'O pulso da música', blocks: [
    ['p', 'Toda música tem um **pulso**, como um coração. Ponha uma música que você gosta e bata o pé no chão junto. Esse é o pulso.'],
    ['p', 'Conte **1 2 3 4** em voz alta junto com o pé. A maioria das músicas é assim: de 4 em 4.'],
    ['go', 'Abrir o metrônomo (comece em 70)', 'tools:t-metro'],
    ['tip', 'Se você erra o acorde mas mantém o pulso, ninguém percebe. Se acerta o acorde e para o pulso, todo mundo percebe. Pulso primeiro!']
  ] },
  { title: 'Batidas B e C', blocks: [
    ['p', 'No Método Palco a batida é escrita com duas letras: **B** = mão descendo (para baixo) e **C** = mão subindo (para cima).'],
    ['beat', 'B B B B', 'Reta: uma para baixo em cada tempo. Comece aqui.'],
    ['beat', 'B - B C - C B C', 'Balada: a batida mais usada no violão brasileiro.'],
    ['beat', 'B - B C B C B C', 'Animada: para músicas mais rápidas.'],
    ['tip', 'A mão nunca para: ela desce e sobe sempre no pulso. Na pausa (-), ela passa no ar sem encostar nas cordas.']
  ] },
  { title: 'Ritmo com troca', blocks: [
    ['p', 'Agora junte tudo: faça a batida **Reta** e troque de acorde a cada 4 tempos.'],
    ['do', ['Em (1 2 3 4) → Am (1 2 3 4) → C (1 2 3 4) → G (1 2 3 4).', 'Repita 4 vezes sem parar a mão direita.', 'Quando ficar fácil, use a batida Balada.']],
    ['chords', ['Em', 'Am', 'C', 'G'], 'A sequência do exercício.']
  ] }
], test: [
  { q: 'Na batida do Método Palco, o que é C?', o: ['Mão subindo', 'Mão descendo', 'Corda 6'], a: 0, e: 'B = para baixo, C = para cima.' },
  { q: 'O que fazer se errar um acorde no meio da música?', o: ['Parar e começar de novo', 'Manter o pulso e seguir', 'Tocar mais rápido'], a: 1, e: 'O pulso é mais importante que o acorde perfeito.' },
  { q: 'O que significa o "-" na batida?', o: ['Tocar mais forte', 'Pausa: a mão passa sem tocar', 'Trocar de acorde'], a: 1, e: 'Na pausa a mão continua o movimento, mas não encosta nas cordas.' },
  { q: 'Como se conta a maioria das músicas?', o: ['1 2 3', '1 2 3 4', '1 2 3 4 5 6 7'], a: 1, e: 'A maioria é de 4 em 4.' }
] },

{ id: 4, title: 'Lendo uma cifra', short: 'Onde o acorde entra, as partes da música e sua primeira música inteira.', lessons: [
  { title: 'O acorde mora em cima da sílaba', blocks: [
    ['p', 'Na cifra, o acorde fica **em cima da sílaba** onde você troca. Até aparecer outro acorde, continue tocando o mesmo.'],
    ['p', 'Exemplo: "Ciranda, cirandinha" começa em **D** e na palavra "cirandinha" continua em D. Em "vamos todos ci**ran**dar", o A7 entra na sílaba marcada.'],
    ['chords', ['D', 'A7'], 'Os dois acordes de Ciranda, Cirandinha.'],
    ['challenge', 'D', 'A7', 30]
  ] },
  { title: 'As partes da música', blocks: [
    ['p', 'As cifras são divididas em partes: **Intro** (começo só com violão), **Primeira parte**, **Refrão** (a parte que todo mundo canta) e às vezes **Ponte** e **Final**.'],
    ['p', '"(2x)" quer dizer "repita duas vezes". As linhas cheias de tracinhos e números (E|---2---) são **tablatura**: no começo, pode ignorar.'],
    ['tip', 'Ligue "Só a música" na cifra e o app tira tablaturas, afinação e anotações. Fica só acorde e letra.']
  ] },
  { title: 'Sua primeira música inteira', blocks: [
    ['p', 'Hora de tocar! Abra **Ciranda, Cirandinha**: só D e A7, batida Reta. Cante devagar e troque nas sílabas marcadas.'],
    ['go', 'Abrir Ciranda, Cirandinha', 'song:demo-3'],
    ['p', 'Depois tente **Peixe Vivo**. Ela tem acordes mais difíceis, então toque em **Facilitar › Fácil** e use o **Melhor capo**.'],
    ['go', 'Abrir Peixe Vivo', 'song:demo-2']
  ] }
], test: [
  { q: 'Onde fica o acorde na cifra?', o: ['No fim da linha', 'Em cima da sílaba onde você troca', 'Embaixo da letra'], a: 1, e: 'O acorde fica em cima da sílaba em que a troca acontece.' },
  { q: 'Se uma linha da letra não tem acorde em cima, você…', o: ['Para de tocar', 'Continua no último acorde', 'Toca o primeiro acorde da música'], a: 1, e: 'Continue no último acorde até aparecer outro.' },
  { q: 'O que quer dizer "(2x)"?', o: ['Tocar duas vezes mais rápido', 'Repetir duas vezes', 'Usar dois dedos'], a: 1, e: '(2x) é repetir a parte duas vezes.' },
  { q: 'O que fazer com as linhas "E|---2---" no começo?', o: ['Pode ignorar, é tablatura', 'São os acordes principais', 'É a letra'], a: 0, e: 'É tablatura (solo/dedilhado). Ligue "Só a música" para esconder.' },
  { q: 'Qual parte é a que todo mundo canta junto?', o: ['Intro', 'Refrão', 'Afinação'], a: 1, e: 'O refrão é a parte que se repete e todo mundo canta.' }
] },

{ id: 5, title: 'Alegre, triste e tempero', short: 'Entenda qualquer nome de acorde e simplifique na hora.', lessons: [
  { title: 'Alegre ou triste', blocks: [
    ['p', 'Todo acorde é **alegre** (maior) ou **triste** (menor). A diferença está na letra **m** depois do nome.'],
    ['chords', ['C', 'Cm', 'A', 'Am'], 'Ouça a diferença: C alegre, Cm triste. A alegre, Am triste.'],
    ['tip', 'Cuidado: "M" maiúsculo ou "7M" não é triste. Só o "m" minúsculo logo depois da letra.']
  ] },
  { title: 'A regra do tempero', blocks: [
    ['p', 'Números e símbolos depois do nome (7, 7M, 9, 4, 6, (b5)…) são **tempero**: deixam o som mais colorido, mas a base é a mesma.'],
    ['p', '**Regra do tempero:** mantenha a letra e o m (se tiver). Tire o resto. A música continua certa.'],
    ['swap', [['Am7(9)', 'Am', 'tira o 7 e o 9'], ['C7M', 'C', 'tira o 7M'], ['G7', 'G', 'tira o 7 (ou deixe, se for fácil)'], ['Dsus4', 'D', 'tira o sus4'], ['E7(9)', 'E7', 'tira só o 9']]],
    ['tip', 'O botão Facilitar do app faz isso sozinho em qualquer cifra.']
  ] },
  { title: 'A barra: o baixo', blocks: [
    ['p', 'Quando aparece uma **barra**, como **G/B**, o que vem depois é só a nota mais grave (o baixo). No começo, ignore: **G/B vira G**.'],
    ['swap', [['G/B', 'G', 'ignora o baixo'], ['D/F#', 'D', 'ignora o baixo'], ['C/E', 'C', 'ignora o baixo']]],
    ['tip', 'Mais tarde, alguns baixos são fáceis e bonitos (G/B, C/E). O app mostra quando dá para manter.']
  ] }
], test: [
  { q: 'Qual destes acordes é triste?', o: ['C7M', 'Em7', 'G7'], a: 1, e: 'O m minúsculo depois da letra (Em7) indica acorde triste.' },
  { q: 'Pela regra do tempero, Am7(9) vira…', o: ['A', 'Am', 'A7'], a: 1, e: 'Mantenha a letra e o m: Am.' },
  { q: 'Pela regra do tempero, C7M vira…', o: ['Cm', 'C', 'C7'], a: 1, e: '7M é tempero: tire e fica C (alegre).' },
  { q: 'Como tocar G/B no começo?', o: ['Como G', 'Como B', 'Não tocar'], a: 0, e: 'Depois da barra é só o baixo; ignore no começo.' },
  { q: 'D/F# vira…', o: ['F#', 'D', 'Dm'], a: 1, e: 'Ignorando o baixo, fica D.' }
] },

{ id: 6, title: 'Adeus, dedo-ponte', short: 'Troque acordes com pestana por versões fáceis e use o elevador.', lessons: [
  { title: 'O que é o dedo-ponte', blocks: [
    ['p', 'O **dedo-ponte** (pestana) é quando o dedo 1 deita e aperta várias cordas. É o que mais trava quem está começando, e na maioria das vezes **dá para evitar**.'],
    ['chords', ['F', 'Bm'], 'F e Bm completos: os dois usam dedo-ponte.']
  ] },
  { title: 'Trocas que salvam', blocks: [
    ['p', 'Estas trocas soam muito parecido com o original e não precisam de dedo-ponte:'],
    ['swap', [['F', 'Fmaj7', 'só 3 dedos, som bonito'], ['Bm', 'Bm7', 'deixa a corda 3 solta'], ['B', 'B7', 'forma aberta'], ['Dm7', 'Dm', 'mais simples'], ['Gm', 'use o elevador', 'veja a próxima aula']]],
    ['chords', ['Fmaj7', 'Bm7', 'B7'], 'As versões fáceis.'],
    ['challenge', 'C', 'Fmaj7', 30]
  ] },
  { title: 'O elevador (capo)', blocks: [
    ['p', 'O **elevador** (capotraste) prende todas as cordas numa casa. Com ele, você toca **desenhos fáceis** e a música soa no tom original.'],
    ['p', 'Exemplo: uma música em **F, Bb, Dm** (cheia de dedo-ponte) com o elevador na **casa 3** vira **D, G, Bm**. Mesmo som, dedos fáceis.'],
    ['tip', 'Na cifra, toque em **Melhor capo**: o app testa todas as casas e mostra a mais fácil.'],
    ['go', 'Testar com a música de exemplo', 'song:demo-1']
  ] }
], test: [
  { q: 'Uma troca fácil para F é…', o: ['Fmaj7', 'Fm', 'F7(9)'], a: 0, e: 'Fmaj7 usa só 3 dedos e soa parecido.' },
  { q: 'Uma troca fácil para Bm é…', o: ['B', 'Bm7', 'Bb'], a: 1, e: 'Bm7 aberto deixa uma corda solta e não precisa de dedo-ponte.' },
  { q: 'O que o elevador (capo) faz?', o: ['Muda a música para outro tom', 'Deixa tocar desenhos fáceis no mesmo tom', 'Afina o violão'], a: 1, e: 'O capo sobe o violão; você usa formas fáceis e o som fica no tom original.' },
  { q: 'Com o elevador na casa 3, a forma de D soa como…', o: ['D', 'F', 'C'], a: 1, e: 'D + 3 casas = F (D, D#, E, F).' }
] },

{ id: 7, title: 'A família dos 4 acordes', short: 'O segredo da maioria das músicas: 4 acordes que combinam.', lessons: [
  { title: 'Cada tom tem uma família', blocks: [
    ['p', 'Quase toda música popular usa **4 acordes** que combinam entre si: a **família** do tom. Se você sabe a família, toca a música.'],
    ['table', ['Tom', 'Família (fácil)'], [['G', 'G · D · Em · C'], ['C', 'C · G · Am · Fmaj7'], ['D', 'D · A · Bm7 · G'], ['A', 'A · E · F#m · D (ou elevador 2 + família de G)'], ['E', 'E · B7 · C#m · A (ou elevador 4 + família de C)']]],
    ['chords', ['G', 'D', 'Em', 'C'], 'A família de G: a mais fácil do violão.']
  ] },
  { title: 'Descobrindo o tom', blocks: [
    ['p', 'O tom normalmente é o **primeiro** ou o **último** acorde da música: é onde ela "se sente em casa".'],
    ['p', 'Achou o tom? Olhe a família na tabela da aula anterior: os acordes da música quase sempre estarão ali.'],
    ['tip', 'Se o tom da música for difícil para sua voz, use o **Tom − / +** na cifra. O app muda todos os acordes juntos.']
  ] },
  { title: 'O ciclo dos 4', blocks: [
    ['p', 'Toque a família de G em ciclo, 4 tempos cada, com a batida Balada: **G → D → Em → C**. Esse ciclo sozinho acompanha centenas de músicas.'],
    ['chords', ['G', 'D', 'Em', 'C'], ''],
    ['challenge', 'G', 'D', 30],
    ['challenge', 'Em', 'C', 30]
  ] }
], test: [
  { q: 'Qual é a família de G?', o: ['G · D · Em · C', 'G · A · B · C', 'G · Gm · G7 · G9'], a: 0, e: 'G, D, Em e C: a família mais fácil do violão.' },
  { q: 'Onde normalmente está o tom da música?', o: ['No primeiro ou último acorde', 'No acorde mais difícil', 'No meio do refrão'], a: 0, e: 'A música começa e termina "em casa".' },
  { q: 'Para cantar mais grave ou mais agudo, use…', o: ['Tom − / +', 'Só a música', '2 colunas'], a: 0, e: 'Tom − / + muda todos os acordes juntos.' },
  { q: 'Na família de C, a versão fácil do F é…', o: ['Fmaj7', 'F#', 'Fm'], a: 0, e: 'Fmaj7 substitui o F sem dedo-ponte.' }
] },

{ id: 8, title: 'No palco', short: 'Escolher, preparar, ensaiar e gravar suas músicas.', lessons: [
  { title: 'Prepare a música', blocks: [
    ['do', ['Importe a música pelo navegador de cifras ou pelo botão Salvar cifra.', 'Ligue **Só a música**.', 'Toque em **Facilitar › Fácil** e depois em **Melhor capo**.', 'Ajuste o **Tom** para a sua voz.', 'Toque em qualquer acorde estranho: o app mostra opções e o som de cada uma.']],
    ['go', 'Ir para a biblioteca', 'lib']
  ] },
  { title: 'Ensaie como profissional', blocks: [
    ['p', 'No **Modo palco** a cifra rola sozinha no andamento da música. Ajuste o BPM (ou use o Tap) até a rolagem acompanhar você.'],
    ['p', 'Use um pedal, o botão do fone ou toque na tela para virar meia página. Monte um **repertório** e passe de uma música para outra sem parar.'],
    ['tip', 'Ensaie com o metrônomo baixinho: em uma semana sua troca de acordes fica outra.']
  ] },
  { title: 'Grave e acompanhe sua evolução', blocks: [
    ['p', 'Use **Gravar cantando**: a cifra rola na tela enquanto a câmera grava. Ouvir a gravação é o jeito mais rápido de melhorar.'],
    ['p', 'Na tela **Evolução** você vê seu tempo de prática, as músicas mais tocadas e os acordes que mais travam. Treine esses primeiro.'],
    ['go', 'Ver minha evolução', 'insights']
  ] }
], test: [
  { q: 'Qual a ordem certa para preparar uma música difícil?', o: ['Só a música → Facilitar → Melhor capo', 'Gravar → Facilitar → Importar', 'Tom → Excluir → Importar'], a: 0, e: 'Limpe a cifra, facilite os acordes e procure a melhor casa.' },
  { q: 'Para a rolagem do modo palco acompanhar você, ajuste…', o: ['O BPM (ou Tap)', 'O tamanho da letra', 'O tema escuro'], a: 0, e: 'O BPM define a velocidade da rolagem.' },
  { q: 'Qual o jeito mais rápido de perceber o que melhorar?', o: ['Gravar e ouvir', 'Tocar mais forte', 'Trocar de violão'], a: 0, e: 'Ouvir a gravação mostra o que você não percebe tocando.' }
] }
];

root.COURSE = { GLOSSARY, MODULES };
})(typeof window !== 'undefined' ? window : globalThis);
