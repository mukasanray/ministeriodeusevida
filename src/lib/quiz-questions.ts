// Banco de perguntas do Quiz Bíblico — Ministério Deus é Vida.
// Perguntas originais, organizadas em quatro blocos progressivos de 25:
//   1–25 Fácil (0,5 ponto) · 26–50 Comum (1 ponto) · 51–75 Médio (1,5 ponto) · 76–100 Difícil (2,5 pontos)
// A equipe pode adicionar, editar, revisar, ativar (active: true) ou desativar
// (active: false) perguntas aqui, sem alterar a interface.

export type QuizLevel = 'facil' | 'comum' | 'medio' | 'dificil';

export interface QuizQuestion {
  level: QuizLevel;
  question: string;
  options: string[];
  answer: number; // índice da alternativa correta
  explanation: string;
  active?: boolean; // padrão: true
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // ---------- Fácil (1–25) ----------
  { level: 'facil', question: 'Quem construiu uma arca para escapar do dilúvio?', options: ['Moisés', 'Noé', 'Abraão', 'Davi'], answer: 1, explanation: 'Noé obedeceu a Deus e construiu a arca, salvando sua família e os animais (Gênesis 6).' },
  { level: 'facil', question: 'Em quantos dias Deus criou o mundo, segundo Gênesis?', options: ['Três dias', 'Sete dias', 'Seis dias', 'Quarenta dias'], answer: 2, explanation: 'Deus criou tudo em seis dias e descansou no sétimo (Gênesis 1 e 2).' },
  { level: 'facil', question: 'Quem foi engolido por um grande peixe por fugir da missão que Deus lhe deu?', options: ['Jonas', 'Pedro', 'Paulo', 'Elias'], answer: 0, explanation: 'Jonas passou três dias no ventre do grande peixe e depois obedeceu a Deus (Jonas 1 e 2).' },
  { level: 'facil', question: 'Qual foi o primeiro milagre de Jesus registrado nos Evangelhos?', options: ['Andar sobre as águas', 'Multiplicar pães', 'Transformar água em vinho', 'Curar um cego'], answer: 2, explanation: 'Nas bodas de Caná, Jesus transformou água em vinho (João 2).' },
  { level: 'facil', question: 'Quem derrotou o gigante Golias com uma funda e uma pedra?', options: ['Sansão', 'Saul', 'Davi', 'Josué'], answer: 2, explanation: 'O jovem Davi confiou em Deus e venceu Golias (1 Samuel 17).' },
  { level: 'facil', question: 'Qual é o nome da mãe de Jesus?', options: ['Marta', 'Maria', 'Isabel', 'Ana'], answer: 1, explanation: 'Maria foi escolhida por Deus para ser a mãe de Jesus (Lucas 1).' },
  { level: 'facil', question: 'Em qual cidade Jesus nasceu?', options: ['Nazaré', 'Jerusalém', 'Belém', 'Cafarnaum'], answer: 2, explanation: 'Jesus nasceu em Belém, como o profeta havia anunciado (Mateus 2).' },
  { level: 'facil', question: 'Quem traiu Jesus por trinta moedas de prata?', options: ['Pedro', 'Tomé', 'Judas Iscariotes', 'Tiago'], answer: 2, explanation: 'Judas Iscariotes entregou Jesus às autoridades (Mateus 26).' },
  { level: 'facil', question: 'Qual é o primeiro livro da Bíblia?', options: ['Êxodo', 'Salmos', 'Mateus', 'Gênesis'], answer: 3, explanation: 'Gênesis conta o começo de tudo: a criação e as primeiras famílias.' },
  { level: 'facil', question: 'Quem liderou o povo de Israel na travessia do Mar Vermelho?', options: ['Moisés', 'Josué', 'Arão', 'Calebe'], answer: 0, explanation: 'Deus usou Moisés para abrir o mar e livrar o povo (Êxodo 14).' },
  { level: 'facil', question: 'Quantos discípulos Jesus escolheu para andar com ele?', options: ['Sete', 'Dez', 'Doze', 'Quarenta'], answer: 2, explanation: 'Jesus chamou doze apóstolos (Marcos 3).' },
  { level: 'facil', question: 'Quem foi vendido como escravo pelos próprios irmãos?', options: ['Benjamim', 'José', 'Esaú', 'Isaque'], answer: 1, explanation: 'José foi vendido, mas Deus o honrou no Egito (Gênesis 37).' },
  { level: 'facil', question: 'Em qual jardim Adão e Eva viviam?', options: ['Getsêmani', 'Éden', 'Carmelo', 'Oliveiras'], answer: 1, explanation: 'Deus colocou o primeiro casal no jardim do Éden (Gênesis 2).' },
  { level: 'facil', question: 'Quem batizou Jesus no rio Jordão?', options: ['Pedro', 'João Batista', 'André', 'Filipe'], answer: 1, explanation: 'João Batista batizou Jesus, e os céus se abriram (Mateus 3).' },
  { level: 'facil', question: 'Quantos dias e noites choveu durante o dilúvio?', options: ['Sete', 'Doze', 'Quarenta', 'Cem'], answer: 2, explanation: 'Choveu quarenta dias e quarenta noites (Gênesis 7).' },
  { level: 'facil', question: 'Quem foi o primeiro homem criado por Deus?', options: ['Abel', 'Noé', 'Adão', 'Abraão'], answer: 2, explanation: 'Deus formou Adão do pó da terra (Gênesis 2).' },
  { level: 'facil', question: 'O que Davi fazia antes de ser rei?', options: ['Era pescador', 'Era pastor de ovelhas', 'Era carpinteiro', 'Era soldado'], answer: 1, explanation: 'Davi cuidava das ovelhas do pai antes de ser ungido rei (1 Samuel 16).' },
  { level: 'facil', question: 'Em qual cidade Jesus cresceu?', options: ['Belém', 'Jerusalém', 'Nazaré', 'Jericó'], answer: 2, explanation: 'Jesus cresceu em Nazaré, por isso foi chamado de nazareno (Mateus 2:23).' },
  { level: 'facil', question: 'Qual discípulo negou Jesus três vezes antes do galo cantar?', options: ['João', 'Tiago', 'Tomé', 'Pedro'], answer: 3, explanation: 'Pedro negou Jesus três vezes, mas depois foi restaurado pelo Mestre (Lucas 22; João 21).' },
  { level: 'facil', question: 'O que Jesus multiplicou para alimentar a multidão?', options: ['Uvas e figos', 'Pães e peixes', 'Mel e leite', 'Trigo e azeite'], answer: 1, explanation: 'Com cinco pães e dois peixes, Jesus alimentou mais de cinco mil pessoas (Mateus 14).' },
  { level: 'facil', question: 'Quem foi lançado na cova dos leões por orar a Deus?', options: ['Daniel', 'Isaías', 'Jeremias', 'Ezequiel'], answer: 0, explanation: 'Daniel permaneceu fiel, e Deus fechou a boca dos leões (Daniel 6).' },
  { level: 'facil', question: 'Qual era o nome do irmão de Moisés que o ajudava a falar?', options: ['Josué', 'Arão', 'Calebe', 'Gideão'], answer: 1, explanation: 'Arão acompanhou Moisés diante do faraó (Êxodo 4).' },
  { level: 'facil', question: 'Onde Jesus morreu por nós?', options: ['Na cruz', 'No templo', 'No deserto', 'No barco'], answer: 0, explanation: 'Jesus deu a sua vida na cruz, por amor (João 19).' },
  { level: 'facil', question: 'Em quanto tempo Jesus ressuscitou?', options: ['No mesmo dia', 'No dia seguinte', 'No terceiro dia', 'Depois de quarenta dias'], answer: 2, explanation: 'Jesus ressuscitou ao terceiro dia, como havia prometido (Lucas 24).' },
  { level: 'facil', question: 'Quem era o gigante filisteu que desafiou Israel?', options: ['Og', 'Golias', 'Sisera', 'Holofernes'], answer: 1, explanation: 'Golias desafiou o exército de Israel até Davi enfrentá-lo (1 Samuel 17).' },

  // ---------- Comum (26–50) ----------
  { level: 'comum', question: 'Quem interpretou os sonhos do faraó no Egito?', options: ['Daniel', 'José', 'Moisés', 'Ezequiel'], answer: 1, explanation: 'José interpretou os sonhos e ajudou o Egito a se preparar para a fome (Gênesis 41).' },
  { level: 'comum', question: 'Com quantos pães e peixes Jesus alimentou cinco mil homens?', options: ['Sete pães e dois peixes', 'Cinco pães e dois peixes', 'Doze pães e cinco peixes', 'Três pães e sete peixes'], answer: 1, explanation: 'Com cinco pães e dois peixes, todos comeram e ainda sobraram doze cestos (Mateus 14).' },
  { level: 'comum', question: 'Em qual monte Moisés recebeu os Dez Mandamentos?', options: ['Monte Carmelo', 'Monte das Oliveiras', 'Monte Sinai', 'Monte Nebo'], answer: 2, explanation: 'Moisés recebeu as tábuas da lei no Monte Sinai (Êxodo 19 e 20).' },
  { level: 'comum', question: 'Quem sucedeu Moisés na condução do povo à terra prometida?', options: ['Calebe', 'Josué', 'Gideão', 'Samuel'], answer: 1, explanation: 'Josué conduziu Israel na conquista de Canaã (Josué 1).' },
  { level: 'comum', question: 'Qual profeta foi levado ao céu num redemoinho, sem passar pela morte?', options: ['Eliseu', 'Isaías', 'Elias', 'Jonas'], answer: 2, explanation: 'Elias foi arrebatado num redemoinho diante de Eliseu (2 Reis 2).' },
  { level: 'comum', question: 'Qual discípulo andou sobre as águas em direção a Jesus?', options: ['João', 'Pedro', 'André', 'Tomé'], answer: 1, explanation: 'Pedro andou sobre as águas enquanto manteve os olhos em Jesus (Mateus 14).' },
  { level: 'comum', question: 'Qual era o nome da esposa de Abraão?', options: ['Rebeca', 'Raquel', 'Sara', 'Lia'], answer: 2, explanation: 'Sara foi mãe de Isaque, o filho da promessa (Gênesis 17 e 21).' },
  { level: 'comum', question: 'Quantos livros tem o Novo Testamento?', options: ['27 livros', '39 livros', '66 livros', '12 livros'], answer: 0, explanation: 'O Novo Testamento tem 27 livros; a Bíblia inteira, 66.' },
  { level: 'comum', question: 'Quem escreveu a maior parte dos Salmos?', options: ['Salomão', 'Davi', 'Moisés', 'Asafe'], answer: 1, explanation: 'Davi, o rei pastor e músico, é o autor da maioria dos Salmos.' },
  { level: 'comum', question: 'Qual apóstolo era cobrador de impostos antes de seguir Jesus?', options: ['Mateus', 'Tiago', 'Filipe', 'Bartolomeu'], answer: 0, explanation: 'Jesus chamou Mateus na coletoria, e ele o seguiu (Mateus 9).' },
  { level: 'comum', question: 'Quem foi lançado na fornalha ardente por não se curvar à estátua?', options: ['Daniel e seus amigos', 'Sadraque, Mesaque e Abedenego', 'Moisés e Arão', 'Pedro e João'], answer: 1, explanation: 'Os três jovens saíram da fornalha sem nenhum dano (Daniel 3).' },
  { level: 'comum', question: 'Em qual rio Jesus foi batizado?', options: ['Rio Nilo', 'Rio Eufrates', 'Rio Jordão', 'Rio Tigre'], answer: 2, explanation: 'Jesus foi batizado por João no rio Jordão (Mateus 3).' },
  { level: 'comum', question: 'Qual foi o filho da promessa de Abraão e Sara?', options: ['Ismael', 'Isaque', 'Jacó', 'Esaú'], answer: 1, explanation: 'Isaque nasceu quando Abraão e Sara já eram idosos (Gênesis 21).' },
  { level: 'comum', question: 'Quem perguntou a Jesus: "Que é a verdade?"', options: ['Herodes', 'Caifás', 'Pilatos', 'Gamaliel'], answer: 2, explanation: 'Pilatos fez essa pergunta durante o julgamento de Jesus (João 18).' },
  { level: 'comum', question: 'Qual cidade teve suas muralhas derrubadas depois de sete voltas do povo de Israel?', options: ['Ai', 'Jericó', 'Betel', 'Hebrom'], answer: 1, explanation: 'As muralhas de Jericó caíram após as sete voltas com trombetas (Josué 6).' },
  { level: 'comum', question: 'Qual profeta viu a visão do vale de ossos secos?', options: ['Isaías', 'Jeremias', 'Ezequiel', 'Amós'], answer: 2, explanation: 'Ezequiel viu os ossos secos voltarem à vida (Ezequiel 37).' },
  { level: 'comum', question: 'Em qual jardim Jesus orou antes de ser preso?', options: ['Éden', 'Getsêmani', 'Carmelo', 'Salmon'], answer: 1, explanation: 'Jesus orou intensamente no Getsêmani (Mateus 26).' },
  { level: 'comum', question: 'Quem foi o primeiro rei de Israel?', options: ['Davi', 'Salomão', 'Saul', 'Samuel'], answer: 2, explanation: 'Saul foi ungido por Samuel como primeiro rei (1 Samuel 10).' },
  { level: 'comum', question: 'Qual discípulo é conhecido como "o discípulo a quem Jesus amava"?', options: ['Pedro', 'Tiago', 'João', 'André'], answer: 2, explanation: 'João, autor do quarto Evangelho, se descreve assim (João 13:23).' },
  { level: 'comum', question: 'Em qual ilha João recebeu a revelação do Apocalipse?', options: ['Chipre', 'Creta', 'Patmos', 'Malta'], answer: 2, explanation: 'João estava na ilha de Patmos quando recebeu a visão (Apocalipse 1).' },
  { level: 'comum', question: 'Quem matou o próprio irmão Abel por inveja?', options: ['Caim', 'Sete', 'Lameque', 'Enoque'], answer: 0, explanation: 'Caim matou Abel, e Deus o confrontou (Gênesis 4).' },
  { level: 'comum', question: 'Qual era o nome da sogra de Rute?', options: ['Orfa', 'Noemi', 'Ana', 'Ester'], answer: 1, explanation: 'Rute acompanhou Noemi de volta a Belém (Rute 1).' },
  { level: 'comum', question: 'Qual juiz de Israel ficou conhecido pela sua força extraordinária?', options: ['Gideão', 'Sansão', 'Jefté', 'Otniel'], answer: 1, explanation: 'A força de Sansão estava ligada ao seu voto com Deus (Juízes 13 a 16).' },
  { level: 'comum', question: 'Quem sonhou com uma escada que ligava a terra ao céu?', options: ['José', 'Jacó', 'Isaque', 'Davi'], answer: 1, explanation: 'Jacó sonhou com a escada em Betel (Gênesis 28).' },
  { level: 'comum', question: 'Qual mar os israelitas atravessaram a pé enxuto?', options: ['Mar Morto', 'Mar da Galileia', 'Mar Vermelho', 'Mar Mediterrâneo'], answer: 2, explanation: 'Deus abriu o Mar Vermelho para o seu povo passar (Êxodo 14).' },

  // ---------- Médio (51–75) ----------
  { level: 'medio', question: 'Qual profeta recebeu de Deus a ordem de se casar com Gômer?', options: ['Oséias', 'Amós', 'Miquéias', 'Sofonias'], answer: 0, explanation: 'A história de Oséias mostra o amor fiel de Deus (Oséias 1).' },
  { level: 'medio', question: 'Quem viu uma sarça que ardia sem se consumir?', options: ['Abraão', 'Moisés', 'Elias', 'Samuel'], answer: 1, explanation: 'Na sarça ardente, Deus chamou Moisés para libertar Israel (Êxodo 3).' },
  { level: 'medio', question: 'Em qual cidade o apóstolo Paulo nasceu?', options: ['Roma', 'Antioquia', 'Tarso', 'Corinto'], answer: 2, explanation: 'Paulo era de Tarso, cidade da Cilícia (Atos 21:39).' },
  { level: 'medio', question: 'Quantas pragas Deus enviou sobre o Egito?', options: ['Sete', 'Dez', 'Doze', 'Quarenta'], answer: 1, explanation: 'Foram dez pragas antes da saída de Israel (Êxodo 7 a 12).' },
  { level: 'medio', question: 'Quem foi a única mulher juíza de Israel?', options: ['Rute', 'Débora', 'Ester', 'Miriã'], answer: 1, explanation: 'Débora julgava Israel e liderou a vitória sobre Sísera (Juízes 4).' },
  { level: 'medio', question: 'Qual era o nome de Paulo antes do encontro com Jesus?', options: ['Silas', 'Saulo', 'Barnabé', 'Timóteo'], answer: 1, explanation: 'Saulo de Tarso se tornou o apóstolo Paulo (Atos 13:9).' },
  { level: 'medio', question: 'Quem cortou a orelha do servo do sumo sacerdote na prisão de Jesus?', options: ['João', 'Tiago', 'Pedro', 'Judas'], answer: 2, explanation: 'Pedro cortou a orelha de Malco, e Jesus o curou (João 18:10; Lucas 22:51).' },
  { level: 'medio', question: 'Qual profeta enfrentou os profetas de Baal no monte Carmelo?', options: ['Eliseu', 'Elias', 'Isaías', 'Jonas'], answer: 1, explanation: 'Elias desafiou os profetas de Baal, e Deus respondeu com fogo (1 Reis 18).' },
  { level: 'medio', question: 'Quem foi o pai de João Batista?', options: ['José', 'Zacarias', 'Simeão', 'Nicodemos'], answer: 1, explanation: 'Zacarias era sacerdote e pai de João Batista (Lucas 1).' },
  { level: 'medio', question: 'Quantas tribos formavam o povo de Israel?', options: ['Sete', 'Dez', 'Doze', 'Quarenta'], answer: 2, explanation: 'As doze tribos descendem dos doze filhos de Jacó (Gênesis 49).' },
  { level: 'medio', question: 'Quem ganhou do pai uma túnica de muitas cores?', options: ['Benjamim', 'José', 'Judá', 'Levi'], answer: 1, explanation: 'A túnica colorida mostrava o carinho de Jacó por José (Gênesis 37).' },
  { level: 'medio', question: 'Qual rei viu uma mão escrevendo na parede durante um banquete?', options: ['Nabucodonosor', 'Belsazar', 'Dario', 'Ciro'], answer: 1, explanation: 'Belsazar viu a escrita, e Daniel a interpretou (Daniel 5).' },
  { level: 'medio', question: 'Quem "andou com Deus" e foi levado sem ver a morte?', options: ['Noé', 'Enoque', 'Matusalém', 'Sete'], answer: 1, explanation: 'Enoque andou com Deus e Deus o tomou para si (Gênesis 5:24).' },
  { level: 'medio', question: 'Qual livro vem logo depois de Atos dos Apóstolos?', options: ['João', 'Romanos', 'Gálatas', 'Hebreus'], answer: 1, explanation: 'Romanos é a primeira carta depois de Atos, escrita por Paulo.' },
  { level: 'medio', question: 'Qual profeta orientou Naamã a se banhar sete vezes no Jordão?', options: ['Elias', 'Eliseu', 'Isaías', 'Jeremias'], answer: 1, explanation: 'Naamã foi curado da lepra ao obedecer a Eliseu (2 Reis 5).' },
  { level: 'medio', question: 'Quantos capítulos tem o livro de Salmos?', options: ['100', '119', '150', '66'], answer: 2, explanation: 'Salmos é o livro mais longo da Bíblia, com 150 capítulos.' },
  { level: 'medio', question: 'Qual era o nome da irmã de Moisés que vigiou o cesto no rio?', options: ['Miriã', 'Séfora', 'Joquebede', 'Elisabete'], answer: 0, explanation: 'Miriã vigiou o irmãozinho e chamou a própria mãe para amamentá-lo (Êxodo 2).' },
  { level: 'medio', question: 'Quem respondeu a Deus: "Eis-me aqui, envia-me a mim"?', options: ['Jeremias', 'Isaías', 'Ezequiel', 'Daniel'], answer: 1, explanation: 'Isaías se ofereceu ao chamado de Deus (Isaías 6:8).' },
  { level: 'medio', question: 'Quem foi o primeiro mártir da igreja cristã?', options: ['Tiago', 'Estêvão', 'Pedro', 'Paulo'], answer: 1, explanation: 'Estêvão foi apedrejado testemunhando de Jesus (Atos 7).' },
  { level: 'medio', question: 'Qual era o nome do pai de Davi?', options: ['Obede', 'Jessé', 'Boaz', 'Saul'], answer: 1, explanation: 'Jessé, de Belém, era o pai de Davi (1 Samuel 16).' },
  { level: 'medio', question: 'Em qual cidade Paulo pregou sobre o "Deus desconhecido"?', options: ['Corinto', 'Éfeso', 'Atenas', 'Filipos'], answer: 2, explanation: 'No Areópago de Atenas, Paulo anunciou o Deus verdadeiro (Atos 17).' },
  { level: 'medio', question: 'Quem pediu o corpo de Jesus e o colocou em um túmulo novo?', options: ['Nicodemos', 'José de Arimateia', 'Simão de Cirene', 'Gamaliel'], answer: 1, explanation: 'José de Arimateia sepultou Jesus (Mateus 27).' },
  { level: 'medio', question: 'Qual profeta é conhecido como "profeta chorão" por lamentar Jerusalém?', options: ['Isaías', 'Jeremias', 'Ezequiel', 'Ageu'], answer: 1, explanation: 'Jeremias chorou pela cidade e escreveu Lamentações.' },
  { level: 'medio', question: 'Quantos anos o povo de Israel peregrinou no deserto?', options: ['7 anos', '12 anos', '40 anos', '70 anos'], answer: 2, explanation: 'Foram quarenta anos até a entrada na terra prometida (Números 14).' },
  { level: 'medio', question: 'Quem era o sogro de Moisés, sacerdote de Midiã?', options: ['Jetro', 'Labão', 'Balaão', 'Balaque'], answer: 0, explanation: 'Jetro aconselhou Moisés a dividir a liderança (Êxodo 18).' },

  // ---------- Difícil (76–100) ----------
  { level: 'dificil', question: 'Qual é o livro mais curto do Novo Testamento?', options: ['Judas', '2 João', '3 João', 'Filemom'], answer: 1, explanation: '2 João tem apenas 13 versículos, o menor livro do Novo Testamento.' },
  { level: 'dificil', question: 'Quem foi Mefibosete?', options: ['Filho de Saul criado por Davi', 'Filho de Jônatas, acolhido por Davi', 'Irmão de Golias', 'Sacerdote de Siló'], answer: 1, explanation: 'Davi acolheu Mefibosete, filho de Jônatas, à sua mesa (2 Samuel 9).' },
  { level: 'dificil', question: 'Qual rei consultou a médium de En-Dor?', options: ['Davi', 'Salomão', 'Saul', 'Acabe'], answer: 2, explanation: 'Saul procurou a médium de En-Dor, desobedecendo a Deus (1 Samuel 28).' },
  { level: 'dificil', question: 'O que significa o nome "Emanuel"?', options: ['Deus salva', 'Deus conosco', 'Deus é força', 'Deus é luz'], answer: 1, explanation: 'Emanuel significa "Deus conosco" (Mateus 1:23).' },
  { level: 'dificil', question: 'Quem era o sumo sacerdote no julgamento de Jesus?', options: ['Anás', 'Caifás', 'Zacarias', 'Eli'], answer: 1, explanation: 'Caifás presidiu o julgamento de Jesus (Mateus 26).' },
  { level: 'dificil', question: 'Qual é o último livro do Antigo Testamento?', options: ['Zacarias', 'Ageu', 'Malaquias', 'Sofonias'], answer: 2, explanation: 'Malaquias encerra o Antigo Testamento anunciando o mensageiro do Senhor.' },
  { level: 'dificil', question: 'Quem foi levado jovem para a Babilônia junto com Daniel?', options: ['Ezequiel e seus filhos', 'Sadraque, Mesaque e Abedenego', 'Esdras e Neemias', 'Zorobabel e Josué'], answer: 1, explanation: 'Os três amigos de Daniel também foram levados cativos (Daniel 1).' },
  { level: 'dificil', question: 'Qual era o nome da serva que reconheceu a voz de Pedro na porta?', options: ['Roda', 'Dorcas', 'Lídia', 'Priscila'], answer: 0, explanation: 'Roda ficou tão alegre que esqueceu de abrir a porta (Atos 12).' },
  { level: 'dificil', question: 'Em qual cidade os discípulos foram chamados de cristãos pela primeira vez?', options: ['Jerusalém', 'Antioquia', 'Roma', 'Éfeso'], answer: 1, explanation: 'Em Antioquia surgiu o nome "cristãos" (Atos 11:26).' },
  { level: 'dificil', question: 'Quem escreveu o livro de Atos dos Apóstolos?', options: ['Paulo', 'Pedro', 'Lucas', 'Marcos'], answer: 2, explanation: 'Lucas, o médico, escreveu o Evangelho de Lucas e o livro de Atos.' },
  { level: 'dificil', question: 'Qual era o nome do rei, esposo de Ester?', options: ['Dario', 'Ciro', 'Assuero', 'Artaxerxes'], answer: 2, explanation: 'Ester foi rainha do rei Assuero (Ester 1 e 2).' },
  { level: 'dificil', question: 'Quem criou Ester e a aconselhou no palácio?', options: ['Seu pai Abigail', 'Seu tio Mardoqueu', 'O eunuco Hegai', 'Seu irmão Naftali'], answer: 1, explanation: 'Mardoqueu, primo e tutor de Ester, a orientou (Ester 2 e 4).' },
  { level: 'dificil', question: 'Quantos filhos e filhas Jó tinha antes de perder tudo?', options: ['Três', 'Sete', 'Dez', 'Doze'], answer: 2, explanation: 'Jó tinha sete filhos e três filhas (Jó 1).' },
  { level: 'dificil', question: 'Qual profeta anunciou que o Messias nasceria em Belém?', options: ['Isaías', 'Miquéias', 'Zacarias', 'Oséias'], answer: 1, explanation: 'Miquéias profetizou Belém como o lugar do nascimento (Miquéias 5:2).' },
  { level: 'dificil', question: 'Quem era Priscila?', options: ['Esposa de Áquila, amiga de Paulo', 'Irmã de Lázaro', 'Serva de Pilatos', 'Mãe de Timóteo'], answer: 0, explanation: 'Priscila e Áquila recebiam Paulo e ensinavam a Palavra (Atos 18).' },
  { level: 'dificil', question: 'Qual centurião romano foi batizado depois de ouvir Pedro?', options: ['Júlio', 'Cornélio', 'Lísias', 'Festo'], answer: 1, explanation: 'Cornélio e sua casa receberam o Espírito e foram batizados (Atos 10).' },
  { level: 'dificil', question: 'Segundo a carta de Judas, quem disputou com o arcanjo Miguel o corpo de Moisés?', options: ['O diabo', 'Baal', 'Lúcifer rei de Tiro', 'O acusador de Jó'], answer: 0, explanation: 'Judas 9 menciona essa disputa, na qual Miguel disse: "O Senhor te repreenda".' },
  { level: 'dificil', question: 'Qual é o primeiro livro dos Profetas Menores?', options: ['Amós', 'Oséias', 'Jonas', 'Miquéias'], answer: 1, explanation: 'Oséias abre a lista dos doze Profetas Menores.' },
  { level: 'dificil', question: 'Quem ajudou Jesus a carregar a cruz?', options: ['Simão Pedro', 'Simão de Cirene', 'José de Arimateia', 'Barrabás'], answer: 1, explanation: 'Simão de Cirene foi chamado a carregar a cruz (Marcos 15:21).' },
  { level: 'dificil', question: 'Qual era o nome do cobrador de impostos que subiu numa árvore para ver Jesus?', options: ['Mateus', 'Zaqueu', 'Levi', 'Nicodemos'], answer: 1, explanation: 'Zaqueu subiu num sicômoro e recebeu Jesus em casa (Lucas 19).' },
  { level: 'dificil', question: 'Quantas cartas do Novo Testamento são tradicionalmente atribuídas a Paulo?', options: ['Sete', 'Dez', 'Treze', 'Vinte e uma'], answer: 2, explanation: 'Treze cartas levam o nome de Paulo, de Romanos a Filemom.' },
  { level: 'dificil', question: 'Quem foi o primeiro rei de Judá depois da divisão do reino?', options: ['Jeroboão', 'Roboão', 'Acabe', 'Josias'], answer: 1, explanation: 'Roboão, filho de Salomão, reinou sobre Judá (1 Reis 12).' },
  { level: 'dificil', question: 'Em qual livro está o texto "o amor é paciente, o amor é bondoso"?', options: ['Romanos', '1 Coríntios', 'Gálatas', 'Efésios'], answer: 1, explanation: 'O hino ao amor está em 1 Coríntios 13.' },
  { level: 'dificil', question: 'Quem apareceu com Elias na Transfiguração de Jesus?', options: ['Abraão', 'Moisés', 'Enoque', 'Isaías'], answer: 1, explanation: 'Moisés e Elias conversaram com Jesus no monte (Mateus 17).' },
  { level: 'dificil', question: 'Qual é a última palavra do livro de Apocalipse?', options: ['Vem', 'Maranata', 'Amém', 'Aleluia'], answer: 2, explanation: 'O Apocalipse termina com "Amém" (Apocalipse 22:21).' },
];
