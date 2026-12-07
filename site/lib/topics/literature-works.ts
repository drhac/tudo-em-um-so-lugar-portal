import { uemPoems } from "./literature-uem-poems";

export type LiteratureExam = "UEM" | "UEL" | "UFPR" | "UNIOESTE";

export const EXAM_FILTERS: readonly LiteratureExam[] = ["UEM", "UEL", "UFPR", "UNIOESTE"];

export type LiteratureWork = {
  id: string;
  title: string;
  author: string;
  school: string;
  genre: string;
  topicSlug: string;
  exams: readonly LiteratureExam[];
  editalNote: string;
  summary: string;
  charactersOrFocus?: string;
  reading?: string;
  form?: string;
  examTips: string;
  pending?: boolean;
  edition?: string;
};

const additionalWorks: readonly LiteratureWork[] = [
  // === CLASSICISMO E CAMÕES / QUINHENTISMO ===
  {
    id: "unioeste-carta-caminha",
    title: "A Carta",
    author: "Pero Vaz de Caminha",
    school: "Quinhentismo",
    genre: "Carta (Literatura de informação)",
    topicSlug: "classicismo-e-camoes",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (1º ano)",
    summary:
      "Relato escrito em 1º de maio de 1500 ao rei D. Manuel I descrevendo o achamento das terras brasileiras, a paisagem exuberante, a primeira missa e o encontro inicial com os povos indígenas.",
    charactersOrFocus:
      "Enunciador Pero Vaz de Caminha, destinatário D. Manuel I, Pedro Álvares Cabral, degredados e os indígenas tupiniquins observados sob olhar eurocêntrico.",
    examTips:
      "Reconheça o olhar etnocêntrico (inocência indígena associada à facilidade de catequese), o ufanismo natural e o diálogo posterior com a paródia modernista de Oswald de Andrade.",
  },

  // === BARROCO E ARCADISMO ===
  {
    id: "uel-cartas-chilenas",
    title: "Cartas Chilenas",
    author: "Tomás Antônio Gonzaga",
    school: "Arcadismo",
    genre: "Poema satírico epistolar",
    topicSlug: "barroco-e-arcadismo",
    exams: ["UEL"],
    editalNote: "UEL 2025–2027 (COPS)",
    summary:
      "Conjunto de treze cartas em versos decassílabos brancos atribuído ao pseudônimo Critilo e dirigido a Doroteu, satirizando os abusos administrativos, a corrupção e o despotismo de Fanfarrão Minésio (alegoria do governador Luís da Cunha Meneses em Vila Rica, disfarçada de Santiago do Chile).",
    charactersOrFocus:
      "Critilo (enunciador satírico), Doroteu (interlocutor) e Fanfarrão Minésio (governador tirânico e corrupto).",
    examTips:
      "Distinguir a face satírica e política pré-inconfidente de Gonzaga da face pastoril de Marília de Dirceu; observar a defesa iluminista da lei, da justiça e da razão contra o arbítrio colonial.",
  },
  {
    id: "unioeste-gregorio-verdade",
    title: "Que falta nesta cidade? … Verdade",
    author: "Gregório de Matos",
    school: "Barroco",
    genre: "Poema satírico",
    topicSlug: "barroco-e-arcadismo",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 e 2027 (1º ano)",
    summary:
      "Poema em estrutura de perguntas e respostas lacônicas (epífora/eco moral) que denuncia a decadência ética, a corrupção administrativa e a falta de honra, verdade e justiça na Bahia colonial.",
    charactersOrFocus:
      "Eu lírico satírico (“Boca do Inferno”) expondo os vícios da sociedade baiana seiscentista.",
    examTips:
      "Reconhecer o jogo engenhoso de perguntas curtas e respostas contundentes (conceptismo satírico) e a crítica moralizante aos costumes coloniais.",
  },
  {
    id: "unioeste-claudio-manuel",
    title: "Sonetos selecionados (“Pastores que levais ao monte o gado”, “Eu cantei, não o nego, eu algum dia”, “Este é o rio”)",
    author: "Cláudio Manuel da Costa",
    school: "Arcadismo",
    genre: "Poemas (Sonetos árcades)",
    topicSlug: "barroco-e-arcadismo",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (1º ano)",
    summary:
      "Três sonetos que articulam convenção pastoril, paisagem mineira pedregosa e consciência do tempo e da criação poética sob a persona Glauceste Satúrnio.",
    charactersOrFocus:
      "Eu lírico pastoril em diálogo com pastores e com a paisagem fluvial/montanhosa.",
    examTips:
      "Notar traços de transição barroco-árcade em Cláudio Manuel da Costa: clareza clássica e bucolismo convivendo com tensão interior e desengano.",
  },
  {
    id: "unioeste-gonzaga-liras",
    title: "Liras selecionadas (“Enquanto pasta, alegre, o manso gado”, “Já, já me vai Marília branquejando”)",
    author: "Tomás Antônio Gonzaga",
    school: "Arcadismo",
    genre: "Poemas (Liras árcades)",
    topicSlug: "barroco-e-arcadismo",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (1º ano)",
    summary:
      "Liras de Marília de Dirceu que condensam o bucolismo (locus amoenus), o ideal de vida equilibrada (aurea mediocritas) e a consciência da passagem do tempo (fugere urbem / carpe diem) associada ao envelhecimento de Dirceu.",
    charactersOrFocus:
      "Dirceu (pastor-poeta) dirigindo-se à amada Marília.",
    examTips:
      "Identificar os tópicos latinos clássicos e perceber que a poesia de Gonzaga funde convenção pastoral com biografia e melancolia pré-romântica.",
  },

  // === ROMANTISMO BRASILEIRO (PROSA E TEATRO) ===
  {
    id: "uel-o-seminarista",
    title: "O Seminarista",
    author: "Bernardo Guimarães",
    school: "Romantismo · Regionalista",
    genre: "Romance romântico de tese",
    topicSlug: "romantismo-brasileiro",
    exams: ["UEL"],
    editalNote: "UEL 2025–2027 (COPS)",
    summary:
      "Eugênio, apaixonado desde a infância por Margarida, é obrigado pelo pai autoritário (Capitão Antunes) a ingressar no seminário e fazer votos de celibato. A repressão afetiva culmina na morte de Margarida e no enlouquecimento de Eugênio durante a missa.",
    charactersOrFocus:
      "Eugênio (protagonista oprimido), Margarida (amor de infância), Capitão Antunes e Dona Umbelina (pais autoritários).",
    examTips:
      "Reconhecer o ataque romântico-liberal ao celibato clerical imposto e ao patriarcalismo familiar; atenção à transição entre idealização romântica e crítica social quase realista.",
  },
  {
    id: "ufpr-o-demonio-familiar",
    title: "O demônio familiar",
    author: "José de Alencar",
    school: "Romantismo · Teatro",
    genre: "Teatro (Comédia de costumes)",
    topicSlug: "romantismo-brasileiro",
    exams: ["UFPR"],
    editalNote: "UFPR 2026/2027 (NC-UFPR)",
    summary:
      "Comédia ambientada na Corte carioca em que o jovem escravizado Pedro manipula cartas e intrigas amorosas dos senhores (Eduardo, Carlotinha, Henriqueta e Azevedo) para tentar melhorar sua posição doméstica; ao final, Eduardo concede-lhe a alforria como forma de responsabilizá-lo moralmente.",
    charactersOrFocus:
      "Pedro (o “demônio familiar”, moleque escravizado ardiloso), Eduardo (médico patriarca), Carlotinha, Henriqueta, Alfredo e Azevedo.",
    examTips:
      "A UFPR cobra a ambiguidade ideológica da peça: Alencar critica a escravidão doméstica como corrosiva para a família burguesa branca, mas projeta sobre o escravizado a culpa pela desordem moral — leitura crítica indispensável.",
  },
  {
    id: "ufpr-unioeste-noite-na-taverna",
    title: "Noite na taverna",
    author: "Álvares de Azevedo",
    school: "Romantismo · 2ª geração",
    genre: "Contos / Narrativa ultrarromântica",
    topicSlug: "romantismo-brasileiro",
    exams: ["UFPR", "UNIOESTE"],
    editalNote: "UFPR 2026/2027 (NC-UFPR) · UNIOESTE 2026 (1º ano)",
    summary:
      "Narrativa em moldura na qual cinco jovens boêmios embriagados (Solfieri, Bertram, Gennaro, Claudius Hermann e Johann) reúnem-se numa taverna e narram relatos macabros de amor proibido, necrofilia, incesto, assassinato, traição e culpa.",
    charactersOrFocus:
      "Solfieri, Bertram, Gennaro, Claudius Hermann, Johann (narradores-personagens), além de figuras femininas trágicas (como Ângela, Laura, Nauza e Giorgia).",
    examTips:
      "Marco absoluto da 2ª geração romântica (mal do século / byronismo): ambiente noturno, gótico, ironia cínica, atração pela morte e ruptura com a moral burguesa.",
  },
  {
    id: "unioeste-as-vitimas-algozes",
    title: "As vítimas algozes",
    author: "Joaquim Manuel de Macedo",
    school: "Romantismo",
    genre: "Novelas românticas",
    topicSlug: "romantismo-brasileiro",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (1º ano)",
    summary:
      "Três narrativas (“Simeão, o crioulo”, “Pai-Raiol, o feiticeiro” e “Lucinda, a mucama”) que argumentam contra a escravidão sustentando que o regime degradaria moralmente tanto os escravizados quanto as famílias senhoriais.",
    charactersOrFocus:
      "Simeão, Pai-Raiol e Lucinda, retratados sob o olhar paternalista e temeroso da elite escravocrata oitocentista.",
    examTips:
      "Identificar o abolicionismo conservador e eurocêntrico de Macedo: condena a escravidão pelo medo da corrupção doméstica da família branca, reproduzindo estereótipos racistas da época.",
  },
  {
    id: "unioeste-mae-alencar",
    title: "Mãe",
    author: "José de Alencar",
    school: "Romantismo · Teatro",
    genre: "Teatro (Drama romântico)",
    topicSlug: "romantismo-brasileiro",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (2º ano)",
    summary:
      "Drama centrado em Joana, mulher escravizada que esconde ser a mãe biológica do jovem estudante Jorge para protegê-lo do estigma social; diante da ruína financeira da família e da revelação iminente, sacrifica a própria vida pelo filho.",
    charactersOrFocus:
      "Joana (mãe escravizada abnegada), Jorge (filho), Elisa (noiva) e Gomes (pai de Elisa).",
    examTips:
      "Confrontar o melodrama romântico de abnegação materna com os limites históricos da representação da mulher negra no século XIX.",
  },

  // === POESIA ROMÂNTICA ===
  {
    id: "unioeste-luis-gama-cativa",
    title: "A cativa",
    author: "Luís Gama",
    school: "Romantismo · 3ª geração (Abolicionista)",
    genre: "Poema romântico abolicionista",
    topicSlug: "poesia-romantica",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 e 2027 (1º ano)",
    summary:
      "Poema de Primeiras Trovas Burlescas que exalta a beleza e a dignidade de uma mulher negra escravizada, denunciando a brutalidade do cativeiro a partir de uma voz autoral negra abolicionista.",
    charactersOrFocus:
      "Eu lírico solidário contemplando a beleza e a dor da mulher cativa.",
    examTips:
      "Destacar o pioneirismo negro de Luís Gama no Romantismo brasileiro, rompendo o padrão eurocêntrico de beleza feminina e antecipando o lirismo abolicionista.",
  },
  {
    id: "unioeste-casimiro-abreu",
    title: "Poemas selecionados (“Na rede”, “Minha mãe”)",
    author: "Casimiro de Abreu",
    school: "Romantismo · 2ª geração",
    genre: "Poemas ultrarromânticos",
    topicSlug: "poesia-romantica",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 e 2027 (1º ano)",
    summary:
      "Poemas marcados pela sensualidade velada (“Na rede”) e pelo saudosismo familiar e infantil (“Minha mãe”), típicos da vertente sentimental da segunda geração romântica.",
    charactersOrFocus:
      "Eu lírico nostálgico voltado ao afeto materno, à infância perdida e ao erotismo tímido.",
    examTips:
      "Diferenciar o saudosismo lírico e acessível de Casimiro de Abreu do tom gótico e irônico de Álvares de Azevedo dentro da mesma 2ª geração.",
  },
  {
    id: "unioeste-castro-alves-cruz",
    title: "A cruz da estrada",
    author: "Castro Alves",
    school: "Romantismo · 3ª geração",
    genre: "Poema condoreiro",
    topicSlug: "poesia-romantica",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 e 2027 (1º ano)",
    summary:
      "O eu lírico interpela o caminhante diante de uma cruz solitária à beira da estrada, revelando tratar-se da sepultura sem nome de um escravizado que só encontrou descanso e liberdade na morte.",
    charactersOrFocus:
      "Eu lírico condoreiro dirigindo-se ao caminhante diante do túmulo anônimo.",
    examTips:
      "Reconhecer o tom oratório, o uso de apóstrofes e antíteses e a denúncia social abolicionista típica da 3ª geração romântica.",
  },
  {
    id: "unioeste-goncalves-dias-olhos",
    title: "Olhos verdes",
    author: "Gonçalves Dias",
    school: "Romantismo · 1ª geração",
    genre: "Poema romântico (1ª geração)",
    topicSlug: "poesia-romantica",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (1º ano)",
    summary:
      "Poema lírico-amoroso em redondilhas que celebra o fascínio pelos olhos verdes da amada, associando-os à natureza luminosa e ao mistério do sentimento.",
    charactersOrFocus:
      "Eu lírico contemplativo diante do olhar feminino idealizado.",
    examTips:
      "Lembrar que Gonçalves Dias não escreve apenas indianismo: sua lírica amorosa e musicalidade rítmica são igualmente centrais na 1ª geração.",
  },
  {
    id: "unioeste-narcisa-amalia",
    title: "O africano e o poeta",
    author: "Narcisa Amália",
    school: "Romantismo · 3ª geração",
    genre: "Poema abolicionista",
    topicSlug: "poesia-romantica",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (2º ano)",
    summary:
      "Poema dialogado de Nebulosas em que o sofrimento do homem africano escravizado contrapõe-se à missão ética do poeta de dar voz à liberdade e denunciar a opressão.",
    charactersOrFocus:
      "Voz do africano escravizado e voz do poeta solidário.",
    examTips:
      "Valorizar a autoria feminina oitocentista e o engajamento abolicionista e republicano de Narcisa Amália.",
  },

  // === REALISMO E NATURALISMO ===
  {
    id: "uem-memorias-postumas",
    title: "Memórias póstumas de Brás Cubas",
    author: "Machado de Assis",
    school: "Realismo",
    genre: "Romance realista",
    topicSlug: "realismo-e-naturalismo",
    exams: ["UEM"],
    editalNote: "UEM (ciclo vigente — CVU)",
    summary:
      "Narrado por um “defunto autor” sem amarras sociais, o romance (1881) inaugura o Realismo brasileiro ao expor com ironia corrosiva a futilidade, o parasitismo, o adultério e a hipocrisia da elite escravocrata carioca do Segundo Reinado.",
    charactersOrFocus:
      "Brás Cubas (narrador em 1ª pessoa não confiável), Virgília (amante adúltera), Lobo Neves, Quincas Borba (filósofo do Humanitismo), Marcela, Eugênia, Prudêncio (escravizado alforriado que reproduz a violência senhorial) e Dona Plácida.",
    examTips:
      "A UEM explora metalinguagem, digressões, capítulos curtíssimos, pessimismo irônico (“Não tive filhos, não transmiti a nenhuma criatura o legado da nossa miséria”) e a crítica social implícita no episódio de Prudêncio.",
  },
  {
    id: "uem-amor-por-anexins",
    title: "Amor por anexins",
    author: "Artur Azevedo",
    school: "Realismo · Teatro",
    genre: "Teatro (Comédia em 1 ato)",
    topicSlug: "realismo-e-naturalismo",
    exams: ["UEM"],
    editalNote: "UEM (ciclo vigente — CVU)",
    summary:
      "Comédia ágil em que Isaías, um solteirão obcecado por provérbios e ditados populares (“anexins”), corteja a jovem viúva Inês, que se aproveita da mania dele para despistá-lo e realizar seu próprio casamento com o namorado Fernando.",
    charactersOrFocus:
      "Isaías (pretendente pedante que só fala por provérbios), Inês (viúva astuta) e Fernando.",
    examTips:
      "Reconhecer a comicidade de linguagem (acumulação mecânica de provérbios que esvazia a comunicação real) e a sátira de costumes do teatro ligeiro do século XIX.",
  },
  {
    id: "ufpr-a-falencia",
    title: "A falência",
    author: "Júlia Lopes de Almeida",
    school: "Realismo / Naturalismo",
    genre: "Romance realista-naturalista",
    topicSlug: "realismo-e-naturalismo",
    exams: ["UFPR"],
    editalNote: "UFPR 2026/2027 (NC-UFPR)",
    summary:
      "Ambientado no Rio de Janeiro da crise do Encilhamento (1891), narra a ruína financeira e o suicídio do rico comerciante de café Francisco Teodoro, expondo a hipocrisia do casamento burguês, a condição de dependência da mulher (Camila) e a reconstrução digna liderada pela sobrinha agregada Nina.",
    charactersOrFocus:
      "Francisco Teodoro (patriarca), Camila (esposa adúltera com o Dr. Gervásio), Nina (sobrinha independente), Ruth (filha) e Noca (empregada leal).",
    examTips:
      "Na UFPR, atenção à dupla falência (econômica do Encilhamento e moral do patriarcado burguês), à voz crítica feminina de Júlia Lopes de Almeida e ao contraste entre Camila (dependente) e Nina (autônoma).",
  },
  {
    id: "unioeste-o-voto-feminino",
    title: "O voto feminino",
    author: "Josefina Álvares de Azevedo",
    school: "Realismo · Teatro",
    genre: "Teatro (Comédia em 1 ato)",
    topicSlug: "realismo-e-naturalismo",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 e 2027 (2º ano)",
    summary:
      "Peça pioneira (1890) que debate, por meio de humor e diálogo familiar, o direito das mulheres ao voto e à participação política no alvorecer da República brasileira.",
    charactersOrFocus:
      "Inês (defensora esclarecida do sufrágio feminino) debatendo com familiares conservadores que resistem à emancipação cívica das mulheres.",
    examTips:
      "Relacionar o texto ao contexto da Constituição de 1891 (que não garantiu o voto feminino, conquistado apenas em 1932) e à literatura de autoria feminina do século XIX.",
  },
  {
    id: "unioeste-conto-de-escola",
    title: "Conto de escola",
    author: "Machado de Assis",
    school: "Realismo",
    genre: "Conto realista",
    topicSlug: "realismo-e-naturalismo",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2027 (2º ano)",
    summary:
      "Pilar relembra um episódio de 1840 na escola do severo mestre Policarpo: ao aceitar uma moeda de Raimundo (filho do professor) em troca de ajudá-lo na lição de sintaxe, é delatado por Curvelo e castigado à palmatória, conhecendo na infância a corrupção e a delação.",
    charactersOrFocus:
      "Pilar (narrador adulto evocando a infância), Raimundo (colega subornador), Curvelo (delator) e mestre Policarpo (autoridade rígida).",
    examTips:
      "Observar como Machado desmonta a idealização romântica da infância pura, mostrando a escola como miniatura das relações de poder, interesse e traição da sociedade adulta.",
  },

  // === PARNASIANISMO E SIMBOLISMO ===
  {
    id: "unioeste-bilac-tercetos",
    title: "Poemas selecionados (“Tercetos”, “Noite ainda quando ela me pedia”)",
    author: "Olavo Bilac",
    school: "Parnasianismo",
    genre: "Poemas parnasianos",
    topicSlug: "parnasianismo-e-simbolismo",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (“Tercetos” e “Noite ainda...”) e 2027 (“Tercetos”)",
    summary:
      "Poemas que unem rigor métrico, musicalidade e erotismo contido ou sensualidade apaixonada, desmontando o clichê escolar de que o Parnasianismo de Bilac seria sempre frio ou impessoal.",
    charactersOrFocus:
      "Eu lírico voltado à paixão amorosa elaborada sob rígida disciplina formal.",
    examTips:
      "Reconhecer o sensualismo bilaquiano aliado ao apuro técnico (decassílabos, rimas ricas e encadeamentos).",
  },
  {
    id: "unioeste-raimundo-correia",
    title: "Plena nudez",
    author: "Raimundo Correia",
    school: "Parnasianismo",
    genre: "Poema parnasiano",
    topicSlug: "parnasianismo-e-simbolismo",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (2º ano)",
    summary:
      "Soneto que articula descritivismo escultórico e pessimismo existencial, refletindo sobre a vaidade, o tempo e o desencanto humano sob forma parnasiana rigorosa.",
    charactersOrFocus:
      "Eu lírico reflexivo e desencantado.",
    examTips:
      "Distinguir a vertente filosófico-pessimista de Raimundo Correia dentro da tríade parnasiana.",
  },
  {
    id: "unioeste-alphonsus",
    title: "Poemas selecionados (“O leito”, “Ismália”, “Catedral”)",
    author: "Alphonsus de Guimaraens",
    school: "Simbolismo",
    genre: "Poemas simbolistas",
    topicSlug: "parnasianismo-e-simbolismo",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (“O leito”, “Ismália”, “Catedral”) e 2027 (“O leito”, “Ismália”)",
    summary:
      "Poemas emblemáticos do Simbolismo mineiro marcados pela musicalidade litúrgica, pela obsessão pela morte da amada e pela cisão entre plano terreno e plano celestial (em “Ismália”, a loucura diante das duas luas — a do céu e a refletida no mar — leva a alma ao céu e o corpo ao mar).",
    charactersOrFocus:
      "Ismália (figura trágica dividida entre o alto e o abismo) e eu lírico místico-fúnebre.",
    examTips:
      "Identificar redondilhas musicais, repetições hipnóticas, sinestesia, misticismo católico e simbolismo da lua/torre/catedral.",
  },

  // === PRÉ-MODERNISMO ===
  {
    id: "uem-simoes-lopes-neto",
    title: "Contos Gauchescos (“Trezentas onças” e “O boi velho”)",
    author: "João Simões Lopes Neto",
    school: "Pré-modernismo",
    genre: "Contos regionalistas pré-modernistas",
    topicSlug: "pre-modernismo",
    exams: ["UEM"],
    editalNote: "UEM (ciclo vigente — CVU)",
    summary:
      "Narrados pelo vaqueiro idoso Blau Nunes em linguagem oral sul-rio-grandense: em “Trezentas onças”, Blau desespera-se ao achar que perdeu o dinheiro do patrão e pensa em suicídio por honra até recuperá-lo; em “O boi velho”, denuncia a ingratidão humana diante do sacrifício do boi Dourado, companheiro de trabalho envelhecido.",
    charactersOrFocus:
      "Blau Nunes (narrador-protagonista gaúcho), o patrão estancieiro e o boi Dourado.",
    examTips:
      "A UEM valoriza a oralidade regional elevada a arte literária (sem caricatura), o código de honra campeiro e a empatia ética diante da exploração do trabalho.",
  },
  {
    id: "ufpr-eu-augusto-dos-anjos",
    title: "Eu",
    author: "Augusto dos Anjos",
    school: "Pré-modernismo",
    genre: "Livro de poemas pré-modernista",
    topicSlug: "pre-modernismo",
    exams: ["UFPR"],
    editalNote: "UFPR 2026/2027 (NC-UFPR)",
    summary:
      "Único livro publicado em vida pelo poeta paraibano (1912), reunindo poemas como “Psicologia de um vencido”, “Versos íntimos” e “Monólogo de uma sombra”, que fundem vocabulário científico-materialista (carbono, vermes, protozoários), angústia metafísica e rigor sonetístico.",
    charactersOrFocus:
      "Eu lírico angustiado diante da decomposição orgânica, da morte cósmica e da pequenez humana.",
    examTips:
      "Reconhecer o sincretismo estético único (forma parnasiana + musicalidade simbolista + cientificismo naturalista + vocabulário antilírico que antecipa o Modernismo).",
  },
  {
    id: "unioeste-augusto-dos-anjos",
    title: "Poemas selecionados (“Versos íntimos”, “Psicologia de um vencido”)",
    author: "Augusto dos Anjos",
    school: "Pré-modernismo",
    genre: "Poemas pré-modernistas",
    topicSlug: "pre-modernismo",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 e 2027 (3º ano)",
    summary:
      "Dois sonetos-chave de Eu: “Psicologia de um vencido” define o homem como “filho do carbono e do amoníaco” destinado aos vermes; “Versos íntimos” expõe o pessimismo nas relações humanas (“A mão que afaga é a mesma que apedreja”).",
    charactersOrFocus:
      "Eu lírico materialista e desencantado em diálogo amargo com um interlocutor humano.",
    examTips:
      "Atenção ao choque lexical entre termos científicos/escatológicos e metros clássicos, marca inconfundível de Augusto dos Anjos.",
  },
  {
    id: "unioeste-nova-california",
    title: "A Nova Califórnia",
    author: "Lima Barreto",
    school: "Pré-modernismo",
    genre: "Conto pré-modernista",
    topicSlug: "pre-modernismo",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2027 (3º ano)",
    summary:
      "Na pacata cidade fictícia de Tubiacanga, o misterioso químico Raimundo Flamel convence os moradores de que consegue fabricar ouro a partir de ossos humanos; tomado pela ganância, o povoado profana o cemitério em fúria coletiva, revelando a hipocrisia sob a fachada de moralidade.",
    charactersOrFocus:
      "Raimundo Flamel (químico), o beberrão Belmiro (único lúcido fora da ganância) e os cidadãos respeitáveis de Tubiacanga.",
    examTips:
      "Sátira mordaz ao cientificismo ingênuo e à avidez burguesa da Primeira República, em prosa coloquial e irônica.",
  },

  // === MODERNISMO: PRIMEIRA FASE ===
  {
    id: "uel-o-rei-da-vela",
    title: "O Rei da Vela",
    author: "Oswald de Andrade",
    school: "Modernismo · 1ª fase",
    genre: "Teatro modernista (Peça em 3 atos)",
    topicSlug: "modernismo-primeira-fase",
    exams: ["UEL"],
    editalNote: "UEL 2025–2027 (COPS)",
    summary:
      "Escrita em 1933 e encenada historicamente em 1967 pelo Teatro Oficina (Zé Celso), satiriza a aliança entre a burguesia agiota (Abelardo I), a decadente aristocracia cafeeira paulista (família de Heloísa de Lesbos) e o imperialismo norte-americano (Mr. Jones) após a crise de 1929.",
    charactersOrFocus:
      "Abelardo I (o Rei da Vela, capitalista cínico), Abelardo II (seu sucessor traidor), Heloísa de Lesbos, Dona Poloca e Mr. Jones.",
    examTips:
      "Na UEL, ligar a peça à estética antropofágica, ao grotesco satírico, à crítica da dependência econômica brasileira e ao impacto tropicalista de sua montagem em 1967.",
  },
  {
    id: "uel-melhores-poemas-pessoa",
    title: "Melhores Poemas (seleção de Massaud Moisés)",
    author: "Fernando Pessoa",
    school: "Modernismo português",
    genre: "Poesia (Modernismo português)",
    topicSlug: "modernismo-primeira-fase",
    exams: ["UEL"],
    editalNote: "UEL 2025–2027 (COPS)",
    summary:
      "Antologia que percorre o ortônimo (dor de pensar, fingimento poético, saudosismo) e os três grandes heterônimos: Alberto Caeiro (mestre antimetafísico dos sentidos puros), Ricardo Reis (neoclássico epicurista-estoico) e Álvaro de Campos (futurista exaltado depois abatido pelo tédio existencial).",
    charactersOrFocus:
      "Fernando Pessoa ortônimo e as personalidades literárias autônomas Alberto Caeiro, Ricardo Reis e Álvaro de Campos.",
    examTips:
      "Não confundir heterônimo (biografia, estilo e filosofia próprios) com pseudônimo; dominar o contraste entre os quatro projetos estéticos.",
  },

  // === MODERNISMO: SEGUNDA E TERCEIRA FASES ===
  {
    id: "uem-menino-de-engenho",
    title: "Menino de engenho",
    author: "José Lins do Rego",
    school: "Modernismo · 2ª fase",
    genre: "Romance regionalista de 30",
    topicSlug: "modernismo-segunda-e-terceira-fases",
    exams: ["UEM"],
    editalNote: "UEM (ciclo vigente — CVU)",
    summary:
      "Primeiro volume do Ciclo da Cana-de-Açúcar (1932), narrado em 1ª pessoa por Carlinhos, que, após o pai assassinar a mãe, vai viver no engenho Santa Rosa sob a autoridade do avô José Paulino, retratando a memória da infância rural e a transição do engenho patriarcal para a usina.",
    charactersOrFocus:
      "Carlos de Melo / Carlinhos (narrador memorialista), Coronel José Paulino (avô patriarca), Tia Maria, Tio Juca e os trabalhadores/meninos da bagaceira.",
    examTips:
      "Destacar o tom memorialístico e oral, a desigualdade estrutural do patriarcado açucareiro nordestino e o contraste entre o mundo livre da infância e o colégio interno.",
  },
  {
    id: "uem-primeiras-estorias",
    title: "Contos selecionados de Primeiras Estórias (“A terceira margem do rio”, “Sorôco, sua mãe, sua filha”, “Famigerado”)",
    author: "João Guimarães Rosa",
    school: "Modernismo · 3ª fase",
    genre: "Contos (3ª fase modernista)",
    topicSlug: "modernismo-segunda-e-terceira-fases",
    exams: ["UEM"],
    editalNote: "UEM (ciclo vigente — CVU)",
    summary:
      "Três narrativas metafísicas e experimentais: o pai que se isola para sempre numa canoa no meio do rio (“A terceira margem do rio”); a cidade que adere solidariamente ao canto sem palavras das mulheres levadas ao hospício (“Sorôco...”); e o jagunço Damázio que questiona o sentido da palavra “famigerado” ao narrador letrado (“Famigerado”).",
    charactersOrFocus:
      "Pai e filho (Terceira margem), Sorôco e sua família, jagunço Damázio e narrador-médico (Famigerado).",
    examTips:
      "Foco máximo na linguagem inventiva (neologismos, oralidade sertaneja erudita), no poder ambíguo da palavra (“famigerado” = célebre/infame) e na fronteira entre loucura, silêncio e condição humana.",
  },
  {
    id: "ufpr-o-quinze",
    title: "O Quinze",
    author: "Rachel de Queiroz",
    school: "Modernismo · 2ª fase",
    genre: "Romance regionalista de 30",
    topicSlug: "modernismo-segunda-e-terceira-fases",
    exams: ["UFPR"],
    editalNote: "UFPR 2026/2027 (NC-UFPR)",
    summary:
      "Publicado em 1930, entrelaça dois núcleos durante a grande seca de 1915 no Ceará: a tragédia migratória da família do vaqueiro Chico Bento rumo ao campo de concentração de retirantes em Fortaleza e o drama afetivo e intelectual da professora independente Conceição em seu desencontro com o primo Vicente.",
    charactersOrFocus:
      "Conceição (mulher instruída e autônoma), Vicente (fazendeiro ligado à terra), Chico Bento, Cordulina, Josias e Duquinha (retirantes).",
    examTips:
      "Na UFPR, observar a prosa seca e cinematográfica, a denúncia social sem panfletarismo e o protagonismo feminino moderno de Conceição ao recusar o casamento convencional.",
  },
  {
    id: "unioeste-amor-clarice",
    title: "Amor",
    author: "Clarice Lispector",
    school: "Modernismo · 3ª fase",
    genre: "Conto intimista (3ª fase)",
    topicSlug: "modernismo-segunda-e-terceira-fases",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (3º ano)",
    summary:
      "De Laços de Família (1960), acompanha Ana, dona de casa cuja rotina meticulosamente controlada desmorona em uma epifania vertiginosa ao ver um homem cego mascando chicletes no bonde, levando-a ao Jardim Botânico antes do retorno sufocante ao lar.",
    charactersOrFocus:
      "Ana (protagonista em crise existencial), o cego no bonde e o marido.",
    examTips:
      "Conceito-chave: epifania clariceana, fluxo de consciência, discurso indireto livre e náusea diante da fragilidade da ordem doméstica burguesa.",
  },
  {
    id: "uem-clarice-desastres-sofia",
    title: "Os desastres de Sofia",
    author: "Clarice Lispector",
    school: "Modernismo · 3ª fase",
    genre: "Conto (A Legião Estrangeira)",
    topicSlug: "modernismo-segunda-e-terceira-fases",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — A Legião Estrangeira, ed. Rocco)",
    summary:
      "Narrado em tom memorialista, acompanha Sofia, menina de nove anos inquieta e provocadora que atormenta o professor na escola para disfarçar um afeto ambíguo por ele. Ao escrever uma redação que subverte a moral esperada e receber dele um elogio carinhoso em vez de punição, Sofia vive um choque emocional e existencial decisivo.",
    charactersOrFocus:
      "Sofia (narradora recordando a infância aos nove anos) e o professor.",
    reading:
      "Explora a ambivalência afetiva (amor misturado a desafio e raiva), a passagem dolorosa da infância para a consciência de si e o nascimento da escrita literária.",
    examTips:
      "Na UEM, atentar para o sentido irônico do título (“sophia” = sabedoria), o caráter epifânico da cena da redação e o foco introspectivo em 1ª pessoa.",
  },
  {
    id: "uem-clarice-reparticao-paes",
    title: "A repartição dos pães",
    author: "Clarice Lispector",
    school: "Modernismo · 3ª fase",
    genre: "Conto (A Legião Estrangeira)",
    topicSlug: "modernismo-segunda-e-terceira-fases",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — A Legião Estrangeira, ed. Rocco)",
    summary:
      "Um grupo de convidados vai contrariado e ressentido a um “almoço de obrigação” num sábado. Ao se depararem com a mesa farta de pães, frutas, legumes e trigo dispostos com solenidade silenciosa, o ato de comer em conjunto dissolve a hostilidade inicial e transforma o encontro numa comunhão quase sagrada.",
    charactersOrFocus:
      "Convidados inicialmente fechados no tédio e no ressentimento, reunidos diante da mesa da anfitriã.",
    reading:
      "Diálogo simbólico com a tradição bíblica da partilha do pão; o alimento concreto opera uma epifania que rompe o isolamento egoísta moderno.",
    examTips:
      "Observar a passagem do mal-estar mundano à comunhão afetiva e espiritual por meio da materialidade da mesa posta — marca típica da epifania em Clarice.",
  },
  {
    id: "uem-clarice-viagem-petropolis",
    title: "Viagem a Petrópolis",
    author: "Clarice Lispector",
    school: "Modernismo · 3ª fase",
    genre: "Conto (A Legião Estrangeira)",
    topicSlug: "modernismo-segunda-e-terceira-fases",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — A Legião Estrangeira, ed. Rocco)",
    summary:
      "Margarida (“Mocinha”), idosa solitária que vive de favor no quarto dos fundos de uma família em Botafogo, é despachada de trem para Petrópolis para aliviar o incômodo dos moradores da casa. Entre lembranças fragmentadas de filhos e do marido perdidos, a viagem espelha o abandono e a proximidade da morte.",
    charactersOrFocus:
      "Margarida / Mocinha (senhora idosa marginalizada) e os moradores da casa em Botafogo.",
    reading:
      "Crítica sutil e contundente ao etarismo, à indiferença burguesa e ao descarte social de pessoas idosas e empobrecidas.",
    examTips:
      "Na UEM, destacar o fluxo de consciência fragmentado de Mocinha, a oposição entre aparência de caridade e descarte afetivo e a metáfora da viagem final.",
  },
  {
    id: "uem-clarice-amizade-sincera",
    title: "Uma amizade sincera",
    author: "Clarice Lispector",
    school: "Modernismo · 3ª fase",
    genre: "Conto (A Legião Estrangeira)",
    topicSlug: "modernismo-segunda-e-terceira-fases",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — A Legião Estrangeira, ed. Rocco)",
    summary:
      "Dois amigos rapazes levam a intimidade ao extremo, compartilhando tudo até o esgotamento dos assuntos e o peso sufocante do silêncio. Mesmo morando juntos para tentar salvar o laço, percebem que o excesso de proximidade desgastou a relação e decidem se separar definitivamente, mantendo à distância uma “amizade sincera”.",
    charactersOrFocus:
      "Narrador em 1ª pessoa e seu amigo (dois rapazes desde o fim da escola).",
    reading:
      "Desconstrói o ideal romântico da amizade absoluta, expondo a incomunicabilidade, o silêncio e a solidão inerentes às relações humanas.",
    examTips:
      "Pegadinha clássica da UEM: são dois rapazes (não duas amigas) e o conto termina em separação definitiva e fria, sem reconciliação final.",
  },
  {
    id: "uem-clarice-tentacao",
    title: "Tentação",
    author: "Clarice Lispector",
    school: "Modernismo · 3ª fase",
    genre: "Conto (A Legião Estrangeira)",
    topicSlug: "modernismo-segunda-e-terceira-fases",
    exams: ["UEM"],
    editalNote: "UEM (PAS / Vestibular — A Legião Estrangeira, ed. Rocco)",
    summary:
      "Numa tarde escaldante no Grajaú (Rio de Janeiro), uma menina ruiva, deslocada e tomada por soluços, encontra um cão basset também ruivo que passa com sua dona. Os dois se reconhecem em silêncio intenso como “outra metade” um do outro, mas a dona segue caminho e o encontro se desfaz.",
    charactersOrFocus:
      "Menina ruiva solitária, o cão basset ruivo e a dona do animal.",
    reading:
      "Epifania breve de reconhecimento da alteridade e do pertencimento, interrompida pela rotina externa e devolvendo a criança à solidão.",
    examTips:
      "Associar o título “Tentação” ao impulso de comunhão absoluta com o outro (espelho de estranheza) e à sensibilidade psicológica da infância.",
  },
  {
    id: "uem-clarice-macacos",
    title: "Macacos",
    author: "Clarice Lispector",
    school: "Modernismo · 3ª fase",
    genre: "Conto / Crônica (A Legião Estrangeira)",
    topicSlug: "modernismo-segunda-e-terceira-fases",
    exams: ["UEM"],
    editalNote: "UEM (PAS / Vestibular — A Legião Estrangeira, ed. Rocco)",
    summary:
      "Narrado por uma mãe de dois meninos em apartamento, relata primeiro a convivência caótica com um mico macho presenteado à família e, um ano depois, a compra de uma macaquinha delicada em Copacabana (Lisette), que adoece em três dias e morre no pronto-socorro, revelando a fragilidade da vida.",
    charactersOrFocus:
      "Mãe narradora, os dois filhos, o primeiro mico e a macaquinha Lisette.",
    reading:
      "Borra a fronteira entre humano e animal (“Lisette era uma mulher”), meditando sobre responsabilidade materna, culpa, efemeridade e morte.",
    examTips:
      "Observar a frase-chave “Mas isso não é doçura. Isto é morte” e a fusão entre relato cotidiano e reflexão existencial típica de Clarice.",
  },
  {
    id: "unioeste-augusto-matraga",
    title: "A hora e a vez de Augusto Matraga",
    author: "João Guimarães Rosa",
    school: "Modernismo · 3ª fase",
    genre: "Novela / Conto (Sagarana)",
    topicSlug: "modernismo-segunda-e-terceira-fases",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (3º ano)",
    summary:
      "Nhô Augusto, fazendeiro violento e arrogante, perde tudo e quase morre numa emboscada; acolhido por um casal de pretos velhos, inicia longa penitência (“eu vou pro céu, nem que seja a porrete!”) até encontrar sua redenção final ao enfrentar o jagunço Joãozinho Bem-Bem para salvar uma família inocente.",
    charactersOrFocus:
      "Nhô Augusto Esteves (Matraga), Dionóra (esposa), Quim Recadeiro, Mãe Quitéria, Pai Serapião e Joãozinho Bem-Bem.",
    examTips:
      "Trajetória clássica de queda, penitência e redenção épico-religiosa no sertão rosiano.",
  },
  {
    id: "unioeste-quintana-contra",
    title: "Poeminho do contra",
    author: "Mário Quintana",
    school: "Modernismo · 2ª fase",
    genre: "Poema modernista",
    topicSlug: "modernismo-segunda-e-terceira-fases",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (3º ano)",
    summary:
      "Poema breve e epigramático que contrapõe a transitoriedade dos que tentam obstruir o caminho alheio à permanência livre da poesia e do voo (“Eles passarão... / Eu passarinho!”).",
    charactersOrFocus:
      "Eu lírico irônico jogando com a paronomásia entre o verbo “passarão” e o substantivo “passarinho”.",
    examTips:
      "Reconhecer concisão, humor lírico, neologismo/jogo sonoro e recusa ao autoritarismo.",
  },
  {
    id: "unioeste-helena-kolody",
    title: "Deus dá a todos uma estrela",
    author: "Helena Kolody",
    school: "Modernismo · 2ª fase (Paraná)",
    genre: "Poema (Poesia paranaense)",
    topicSlug: "modernismo-segunda-e-terceira-fases",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (3º ano)",
    summary:
      "Poema sintético e reflexivo da poetisa paranaense Helena Kolody que contrapõe os que transformam sua “estrela” (dom, destino ou luz interior) em guia de vida aos que a deixam apagar-se por acomodação.",
    charactersOrFocus:
      "Eu lírico aforístico e metafórico.",
    examTips:
      "Valorizar o nome de Helena Kolody (ícone da poesia do Paraná e pioneira do haicai brasileiro), sua concisão luminosa e o simbolismo da estrela.",
  },
  {
    id: "unioeste-natal-na-barca",
    title: "Natal na barca",
    author: "Lygia Fagundes Telles",
    school: "Modernismo · 3ª fase",
    genre: "Conto contemporâneo / intimista",
    topicSlug: "modernismo-segunda-e-terceira-fases",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2027 (3º ano)",
    summary:
      "Na noite de Natal, a narradora atravessa um rio de barca com uma mulher pobre que segura o filho doente no colo e narra suas tragédias com fé serena; quando a criança parece ter morrido, um instante ambíguo de esperança e ressurreição transforma o olhar cético da narradora.",
    charactersOrFocus:
      "Narradora observadora cética e a mãe sertaneja/humilde com o filho enfermo.",
    examTips:
      "Notar a atmosfera intimista, a ambiguidade entre milagre e desamparo social e o contraste entre o ceticismo burguês e a fé da mulher pobre.",
  },

  // === POESIA MARGINAL E CONCRETISMO ===
  {
    id: "ufpr-poema-sujo",
    title: "Poema sujo",
    author: "Ferreira Gullar",
    school: "Pós-neoconcretismo / Poesia social",
    genre: "Poema longo (Pós-neoconcretismo / Poesia social)",
    topicSlug: "poesia-marginal-e-concretismo",
    exams: ["UFPR"],
    editalNote: "UFPR 2026/2027 (NC-UFPR)",
    summary:
      "Escrito no exílio em Buenos Aires em 1975, durante a ditadura militar, o longo poema torrencial reconstrói a memória sensorial da infância pobre em São Luís do Maranhão, fundindo corpo, cidade, ritmo musical, tempo histórico e resistência política.",
    charactersOrFocus:
      "Eu lírico exilado evocando a paisagem popular maranhense, objetos cotidianos e o tempo (“o homem está na cidade como uma coisa está em outra”).",
    examTips:
      "Na UFPR, relacionar o percurso de Gullar (do concretismo/neoconcretismo à poesia engajada) ao ritmo vertiginoso, às colagens espaciais na página e à relação entre memória individual e história coletiva.",
  },
  {
    id: "unioeste-alice-ruiz",
    title: "O que é a que é",
    author: "Alice Ruiz",
    school: "Poesia marginal / Haicai (Paraná)",
    genre: "Poema (Poesia paranaense / concisa)",
    topicSlug: "poesia-marginal-e-concretismo",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 e 2027 (3º ano)",
    summary:
      "Poema da autora curitibana Alice Ruiz que explora jogos sonoros, concisão próxima ao haicai e à poesia marginal/concreta e problematização da identidade e da linguagem feminina.",
    charactersOrFocus:
      "Eu lírico lúdico e metalinguístico.",
    examTips:
      "Associar Alice Ruiz à cena poética de Curitiba (diálogo com Paulo Leminski), à economia verbal, às paronomásias e à síntese visual-sonora.",
  },

  // === LITERATURA CONTEMPORÂNEA ===
  {
    id: "uem-o-santo-inquerito",
    title: "O santo inquérito",
    author: "Dias Gomes",
    school: "Literatura contemporânea · Teatro",
    genre: "Teatro contemporâneo",
    topicSlug: "literatura-contemporanea",
    exams: ["UEM"],
    editalNote: "UEM (ciclo vigente — CVU)",
    summary:
      "Escrita em 1966 como alegoria contra a ditadura militar, dramatiza a história de Branca Dias na Paraíba do século XVIII: após salvar o padre Bernardo de um afogamento, a jovem sincera e livre é acusada de heresia pela Inquisição, julgada sob tortura psicológica e condenada à fogueira.",
    charactersOrFocus:
      "Branca Dias (protagonista mártir da liberdade), Augusto (noivo), Simão Dias (pai), Padre Bernardo e o Visitador do Santo Ofício.",
    examTips:
      "Na UEM, destacar o paralelismo histórico entre a Inquisição colonial e a perseguição ideológica do regime militar de 1964, além do conflito entre fé livre e dogma autoritário.",
  },
  {
    id: "uel-chove-sobre-minha-infancia",
    title: "Chove sobre minha infância",
    author: "Miguel Sanches Neto",
    school: "Literatura contemporânea (Paraná)",
    genre: "Romance contemporâneo (Paraná)",
    topicSlug: "literatura-contemporanea",
    exams: ["UEL"],
    editalNote: "UEL 2025–2027 (COPS)",
    summary:
      "Romance autobiográfico/autoficcional do escritor paranaense Miguel Sanches Neto que reconstitui a infância e a adolescência pobres no interior do Paraná (Peabiru), marcadas pela perda precoce do pai, pelo trabalho precoce e pela descoberta libertadora da leitura e da escrita.",
    charactersOrFocus:
      "Narrador-menino, a mãe viúva, o padrasto e o ambiente rural/interiorano paranaense.",
    examTips:
      "Na UEL, observar o diálogo com a memória do Norte/Centro-Oeste do Paraná, a autoficção contemporânea e a leitura como rito de passagem e emancipação.",
  },
  {
    id: "uel-cabeca-dinossauro",
    title: "Cabeça Dinossauro",
    author: "Titãs",
    school: "Literatura contemporânea · Canção",
    genre: "Álbum musical (Rock brasileiro, 1986)",
    topicSlug: "literatura-contemporanea",
    exams: ["UEL"],
    editalNote: "UEL 2025–2027 (COPS)",
    summary:
      "Terceiro álbum dos Titãs, lançado no início da Nova República (1986), composto por treze faixas de rock/punk direto que atacam frontalmente instituições autoritárias — polícia (“Polícia”), igreja (“Igreja”), Estado (“Estado Violência”), família (“Família”) e desigualdade (“Bichos Escrotos”, “Homem Primata”).",
    charactersOrFocus:
      "Vozes coletivas contestatórias em letras curtas, repetitivas e corrosivas.",
    examTips:
      "Na UEL, analisar as letras como poesia contemporânea de protesto pós-ditadura, com ironia, antítese, imperativo e crítica institucional.",
  },
  {
    id: "ufpr-o-drible",
    title: "O drible",
    author: "Sérgio Rodrigues",
    school: "Literatura contemporânea",
    genre: "Romance contemporâneo",
    topicSlug: "literatura-contemporanea",
    exams: ["UFPR"],
    editalNote: "UFPR 2026/2027 (NC-UFPR)",
    summary:
      "Murilo Filho, cronista esportivo idoso e doente, tenta reaproximar-se do filho distante, Neto, narrando-lhe a história mítica de Peralvo — craque negro misterioso dos anos 1960–1970 que teria descoberto um drible sobrenatural — entrelaçando futebol, memória paterna e história política do Brasil.",
    charactersOrFocus:
      "Murilo Filho (pai cronista), Neto (filho revisor editorial) e Peralvo (jogador lendário).",
    examTips:
      "Na UFPR, atentar para o futebol como metáfora da identidade brasileira, o conflito geracional pai-filho e a metalinguagem narrativa (o próprio livro como “drible” na morte).",
  },
  {
    id: "ufpr-o-sol-na-cabeca",
    title: "O sol na cabeça",
    author: "Geovani Martins",
    school: "Literatura contemporânea",
    genre: "Contos contemporâneos",
    topicSlug: "literatura-contemporanea",
    exams: ["UFPR"],
    editalNote: "UFPR 2026/2027 (NC-UFPR)",
    summary:
      "Coletânea de treze contos (2018) sobre a infância e a juventude nas favelas do Rio de Janeiro (“Rolézim”, “Espiral”, “O mistério da vila”, “A história do Periquito e do Macaco”), explorando oralidade periférica, racismo estrutural, violência policial e imaginação juvenil.",
    charactersOrFocus:
      "Jovens e crianças periféricos em narrativas de foco próximo e linguagem oral urbana.",
    examTips:
      "Destacar a variação linguística como potência estética (nunca estereótipo), a crítica à desigualdade espacial urbana e a tensão entre ludicidade infantil e violência cotidiana.",
  },
  {
    id: "unioeste-eles-eram-muitos-cavalos",
    title: "Eles eram muitos cavalos",
    author: "Luiz Ruffato",
    school: "Literatura contemporânea",
    genre: "Romance contemporâneo fragmentário",
    topicSlug: "literatura-contemporanea",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (3º ano)",
    summary:
      "Composto por 70 fragmentos autônomos ambientados em São Paulo no dia 9 de maio de 2000, o livro (2001) mescla gêneros diversos (classificados, cardápio, oração, horóscopo, fluxo de consciência) para compor um retrato polifônico e vertiginoso da metrópole desigual.",
    charactersOrFocus:
      "Personagens anônimos e fragmentados da periferia e do centro paulistano (ausência de protagonista único).",
    examTips:
      "Marco da prosa contemporânea brasileira: fragmentação formal, intergenericidade, ritmo urbano caótico e denúncia da precariedade trabalhista.",
  },
  {
    id: "unioeste-dalton-penelope",
    title: "Penélope",
    author: "Dalton Trevisan",
    school: "Literatura contemporânea (Paraná)",
    genre: "Conto contemporâneo (Paraná)",
    topicSlug: "literatura-contemporanea",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (3º ano)",
    summary:
      "Conto enxuto e ácido do escritor curitibano Dalton Trevisan que reescreve ironicamente o mito clássico de Penélope no cotidiano desencantado das relações conjugais urbanas.",
    charactersOrFocus:
      "Figura feminina contemporânea em contraste irônico com o arquétipo homérico da espera fiel.",
    examTips:
      "Reconhecer a marca de Dalton Trevisan (“o Vampiro de Curitiba”): economia verbal extrema, ironia ferina, intertextualidade mítica e crueza psicológica.",
  },
  {
    id: "uem-dalton-vela-dario",
    title: "Uma vela para Dario",
    author: "Dalton Trevisan",
    school: "Literatura contemporânea (Paraná)",
    genre: "Conto (Vozes do Retrato)",
    topicSlug: "literatura-contemporanea",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — Vozes do Retrato, ed. Ática)",
    summary:
      "Dario sofre um mal súbito numa rua movimentada de Curitiba e desaba na calçada. Em vez de socorro efetivo, os curiosos o revistam, furtam seus pertences (relógio, aliança, alfinete, sapatos) e o abandonam agonizando até a morte, quando enfim acendem um toco de vela que a chuva apaga.",
    charactersOrFocus:
      "Dario (transeunte anônimo) e a multidão urbana indiferente e oportunista.",
    reading:
      "Denúncia cortante da desumanização, da reificação do corpo e da hipocrisia social na cidade moderna.",
    examTips:
      "Na UEM, observar o laconismo narrativo, a frieza impessoal do narrador e o contraste irônico entre a falsa piedade final (a vela) e o saque ao moribundo.",
  },
  {
    id: "uem-dalton-maria-pintada-prata",
    title: "Maria pintada de prata",
    author: "Dalton Trevisan",
    school: "Literatura contemporânea (Paraná)",
    genre: "Conto (Vozes do Retrato)",
    topicSlug: "literatura-contemporanea",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — Vozes do Retrato, ed. Ática)",
    summary:
      "Retrata o desgaste conjugal entre João, trabalhador frustrado que se entrega ao alcoolismo, e Maria, que tenta escapar da pobreza e da asfixia doméstica investindo na carreira de cantora e abandonando o lar com outro homem.",
    charactersOrFocus:
      "João (marido ressentido e alcoólatra) e Maria (esposa em busca de ascensão e fuga).",
    reading:
      "Temática recorrente das “guerras conjugais” em Trevisan: o casamento provinciano como prisão de ressentimento e ilusão de mobilidade.",
    examTips:
      "Reconhecer a sintaxe seca, o retrato desencantado da vida conjugal e a crítica à hipocrisia da província curitibana.",
  },
  {
    id: "uem-dalton-cemiterio-elefantes",
    title: "Cemitério de elefantes",
    author: "Dalton Trevisan",
    school: "Literatura contemporânea (Paraná)",
    genre: "Conto (Vozes do Retrato)",
    topicSlug: "literatura-contemporanea",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — Vozes do Retrato, ed. Ática)",
    summary:
      "Descreve um grupo de alcoólatras e mendigos que se reúnem à beira do rio, nos fundos do mercado de peixe de Curitiba, sobrevivendo de sobras sob o olhar ambíguo da cidade até a morte resignada.",
    charactersOrFocus:
      "Grupo coletivo de marginais e bêbados urbanos comparados metaforicamente a elefantes velhos.",
    reading:
      "A metáfora do cemitério de elefantes condensa marginalidade, abandono estatal e trágica dignidade na aceitação do fim.",
    examTips:
      "Na UEM, relacionar o espaço degradado (lama, rio, mercado de peixe) à invisibilidade social e ao estilo minimalista de Trevisan.",
  },
  {
    id: "uem-rubem-braga-mar",
    title: "Mar",
    author: "Rubem Braga",
    school: "Modernismo / Crônica lírica brasileira",
    genre: "Crônica (50 Crônicas Escolhidas)",
    topicSlug: "literatura-contemporanea",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — 50 Crônicas Escolhidas, ed. Global)",
    summary:
      "Evoca a memória afetiva da primeira vez em que o narrador viu o oceano na infância, guiado por outro menino que distinguia “mar”, “maré” e “marola”, convertendo o mar em imagem permanente de liberdade, beleza e purificação emocional.",
    charactersOrFocus:
      "Cronista em 1ª pessoa rememorando a infância com outros meninos diante do mar.",
    reading:
      "Exemplar máximo da crônica lírica brasileira: prosa poética sensorial que eleva uma lembrança cotidiana à meditação existencial.",
    examTips:
      "Na UEM, destacar o hibridismo entre memória cotidiana e lirismo poético, bem como o papel simbólico da natureza em Rubem Braga.",
  },
  {
    id: "uem-rubem-braga-os-jornais",
    title: "Os jornais",
    author: "Rubem Braga",
    school: "Modernismo / Crônica lírica brasileira",
    genre: "Crônica (50 Crônicas Escolhidas)",
    topicSlug: "literatura-contemporanea",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — 50 Crônicas Escolhidas, ed. Global)",
    summary:
      "Parte da irritação de um amigo que joga o jornal fora por só encontrar guerras, crimes e desastres, refletindo sobre como a imprensa distorce a realidade ao privilegiar o sensacionalismo em detrimento do fluxo silencioso da vida comum.",
    charactersOrFocus:
      "Cronista-jornalista e seu amigo crítico do noticiário sensacionalista.",
    reading:
      "Crônica metalinguística que opõe a lógica da manchete trágica à vocação humanista da crônica para o cotidiano invisível.",
    examTips:
      "Observar a crítica à mídia e a metalinguagem sobre o próprio ofício do cronista no jornal.",
  },
  {
    id: "uem-rubem-braga-compra-passarinho",
    title: "Conversa de compra de passarinho",
    author: "Rubem Braga",
    school: "Modernismo / Crônica lírica brasileira",
    genre: "Crônica (50 Crônicas Escolhidas)",
    topicSlug: "literatura-contemporanea",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — 50 Crônicas Escolhidas, ed. Global)",
    summary:
      "Numa venda do interior, o cronista observa a exploração fria de um comerciante que paga uma miséria pela lenha trazida por um menino pobre e, em seguida, tenta vender cinicamente por preço inflacionado um coleiro do brejo engaiolado.",
    charactersOrFocus:
      "Narrador-cronista, comerciante ganancioso, menino da lenha e pescador observador.",
    reading:
      "Paralelo sutil entre a exploração do trabalho infantil rural e o aprisionamento mercantil da natureza.",
    examTips:
      "Atenção ao uso expressivo do discurso direto (diálogos), aos silêncios e à crítica social sem panfletarismo.",
  },

  // === LITERATURA AFRO-BRASILEIRA E INDÍGENA ===
  {
    id: "uem-quarto-de-despejo",
    title: "Quarto de despejo: diário de uma favelada",
    author: "Carolina Maria de Jesus",
    school: "Literatura afro-brasileira",
    genre: "Diário / Literatura testemunhal afro-brasileira",
    topicSlug: "literatura-afro-brasileira-e-indigena",
    exams: ["UEM"],
    editalNote: "UEM (ciclo vigente — CVU)",
    summary:
      "Publicado em 1960 a partir dos cadernos da catadora de papel Carolina Maria de Jesus na favela do Canindé (São Paulo), registra entre 1955 e 1960 a luta cotidiana contra a fome (“o quarto de despejo” da cidade em contraste com a “sala de visitas”), o racismo, a maternidade solo e o poder da escrita.",
    charactersOrFocus:
      "Carolina Maria de Jesus (autora-narradora), seus filhos João José, José Carlos e Vera Eunice, e os vizinhos da favela do Canindé.",
    examTips:
      "A UEM cobra a metáfora espacial “sala de visitas x quarto de despejo”, a legitimidade da linguagem híbrida de Carolina (oralidade + vocabulário erudito), a crítica aos políticos e o valor literário-documental da obra.",
  },
  {
    id: "uem-conceicao-olhos-dagua",
    title: "Olhos d’água",
    author: "Conceição Evaristo",
    school: "Literatura contemporânea · Afro-brasileira",
    genre: "Conto (Olhos d’Água)",
    topicSlug: "literatura-afro-brasileira-e-indigena",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — Olhos d’Água)",
    summary:
      "Conto de abertura do livro em que a narradora tenta recordar a cor dos olhos da mãe e, ao revisitar a infância marcada pela fome, pela resistência e pelos ritos afetivos familiares, descobre que eram “olhos d’água” (marejados de dor e ancestralidade), elo que se renova no olhar de sua própria filha.",
    charactersOrFocus:
      "Narradora em 1ª pessoa, sua mãe matriarca e sua filha pequena.",
    reading:
      "Síntese da escrevivência e da transmissão geracional da memória negra feminina (ligação simbólica com Oxum e as águas).",
    examTips:
      "Na UEM, destacar o conceito de escrevivência, o simbolismo das águas/lágrimas e a circularidade geracional entre mãe, filha e neta.",
  },
  {
    id: "uem-conceicao-duzu-querenca",
    title: "Duzu-Querença",
    author: "Conceição Evaristo",
    school: "Literatura contemporânea · Afro-brasileira",
    genre: "Conto (Olhos d’Água)",
    topicSlug: "literatura-afro-brasileira-e-indigena",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — Olhos d’Água)",
    summary:
      "Acompanha a trajetória de Duzu, mulher negra idosa submetida à extrema pobreza urbana e à errância nas ruas após uma vida de exploração, em contraponto à neta Querença, cujo nome traduz o desejo de afeto, liberdade e recusa da derrota.",
    charactersOrFocus:
      "Duzu (avó em vulnerabilidade extrema) e Querença (neta símbolo de continuidade e resistência).",
    reading:
      "Denuncia o abandono de corpos negros idosos e periféricos sem reduzir as personagens à passividade, afirmando o desejo de emancipação.",
    examTips:
      "Observar o simbolismo dos nomes (Querença = querer bem/desejo de voo) e a interseccionalidade entre raça, gênero, classe e envelhecimento.",
  },
  {
    id: "uem-conceicao-maria",
    title: "Maria",
    author: "Conceição Evaristo",
    school: "Literatura contemporânea · Afro-brasileira",
    genre: "Conto (Olhos d’Água)",
    topicSlug: "literatura-afro-brasileira-e-indigena",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — Olhos d’Água)",
    summary:
      "Maria, trabalhadora doméstica negra voltando para casa de ônibus com sobras de comida para os filhos, presencia um assalto no qual um dos assaltantes é seu ex-companheiro. Mesmo inocente, é acusada pelos passageiros e brutalmente linchada pela multidão.",
    charactersOrFocus:
      "Maria (trabalhadora doméstica e mãe), o ex-companheiro assaltante e os passageiros do ônibus.",
    reading:
      "Denúncia visceral do racismo estrutural, da criminalização sumária do corpo negro e da violência da chamada “justiça com as próprias mãos”.",
    examTips:
      "Na UEM, relacionar o linchamento de Maria ao preconceito racial/social e à vulnerabilidade cotidiana das trabalhadoras domésticas.",
  },
  {
    id: "uem-conceicao-ana-davenga",
    title: "Ana Davenga",
    author: "Conceição Evaristo",
    school: "Literatura contemporânea · Afro-brasileira",
    genre: "Conto (Olhos d’Água)",
    topicSlug: "literatura-afro-brasileira-e-indigena",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — Olhos d’Água)",
    summary:
      "Narra a paixão intensa e trágica de Ana por Davenga, líder do tráfico no morro. Durante a festa de aniversário de Ana, a polícia invade o barraco e executa ambos — fundindo amor, violência urbana e morte na fusão dos dois nomes do título.",
    charactersOrFocus:
      "Ana e Davenga (casal unido em vida e morte no contexto da violência periférica).",
    reading:
      "Humaniza sujeitos periféricos frequentemente reduzidos a estatísticas policiais, expondo a contradição entre afeto e brutalidade.",
    examTips:
      "Observar a fusão nominal do título (“Ana Davenga”) e a tensão entre ternura doméstica e violência armada.",
  },
  {
    id: "uem-conceicao-di-lixao",
    title: "Di Lixão",
    author: "Conceição Evaristo",
    school: "Literatura contemporânea · Afro-brasileira",
    genre: "Conto (Olhos d’Água)",
    topicSlug: "literatura-afro-brasileira-e-indigena",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — Olhos d’Água)",
    summary:
      "Retrata um jovem negro em situação de rua apelidado de “Di Lixão”, tomado por uma dor de dente insuportável e abandonado à própria sorte pela indiferença dos transeuntes até morrer só na calçada.",
    charactersOrFocus:
      "Di Lixão (jovem marginalizado em situação de rua).",
    reading:
      "A dor física ignorada e o apelido revelam a invisibilidade social e o descarte humano na metrópole desigual.",
    examTips:
      "Relacionar à invisibilidade social e comparar com a frieza urbana de “Uma vela para Dario” (Dalton Trevisan) — ótimo paralelo intertextual para a UEM!",
  },
  {
    id: "uem-conceicao-combinamos-nao-morrer",
    title: "A gente combinamos de não morrer",
    author: "Conceição Evaristo",
    school: "Literatura contemporânea · Afro-brasileira",
    genre: "Conto (Olhos d’Água)",
    topicSlug: "literatura-afro-brasileira-e-indigena",
    exams: ["UEM"],
    editalNote: "UEM (Vestibular e PAS — Olhos d’Água)",
    summary:
      "Alternando as perspectivas de Dorvi (jovem envolvido no tráfico), de sua companheira Bica e de Dona Esterlinda, acompanha o pacto coletivo de sobrevivência diante do fogo cruzado na favela, brutalmente desafiado pela morte precoce da juventude negra.",
    charactersOrFocus:
      "Dorvi (pai jovem), Bica (companheira resistente) e Dona Esterlinda (sogra que busca fuga nas novelas).",
    reading:
      "A concordância não padrão do título (“a gente combinamos”) é escolha estética e política que reforça o “nós” coletivo contra o extermínio da juventude negra.",
    examTips:
      "Na UEM, explicar o valor estilístico-político da variação linguística no título e o contraste entre a fuga alienante das novelas (Dona Esterlinda) e a lucidez resistente de Bica.",
  },
  {
    id: "uel-torto-arado",
    title: "Torto Arado",
    author: "Itamar Vieira Junior",
    school: "Literatura contemporânea · Afro-brasileira",
    genre: "Romance contemporâneo afro-brasileiro",
    topicSlug: "literatura-afro-brasileira-e-indigena",
    exams: ["UEL"],
    editalNote: "UEL 2025–2027 (COPS)",
    summary:
      "Ambientado na Chapada Diamantina (fazenda Água Negra), acompanha as irmãs Bibiana e Belonísia, cuja relação muda radicalmente após um acidente infantil com uma faca que decepa a língua de Belonísia; dividido em três vozes narrativas (Bibiana, Belonísia e a encantada Santa Rita Pescadeira), expõe o trabalho análogo à escravidão no campo, o jarê e a luta quilombola pela terra.",
    charactersOrFocus:
      "Bibiana, Belonísia, Zeca Chapéu Grande (pai e curador do jarê), Salustiana, Severo e Santa Rita Pescadeira.",
    examTips:
      "Na UEL, dominar a estrutura tripartite das três narradoras, a permanência da escravidão disfarçada no regime de morada rural, a espiritualidade afro-indígena do jarê e o simbolismo da fala/silêncio.",
  },
  {
    id: "uel-niketche",
    title: "Niketche: Uma História de Poligamia",
    author: "Paulina Chiziane",
    school: "Literatura africana (Moçambique)",
    genre: "Romance africano em língua portuguesa (Moçambique)",
    topicSlug: "literatura-afro-brasileira-e-indigena",
    exams: ["UEL"],
    editalNote: "UEL 2025–2027 (COPS)",
    summary:
      "Rami, casada há vinte anos com o chefe de polícia Tony em Maputo, descobre que o marido mantém quatro outras mulheres de diferentes regiões de Moçambique (Julieta, Luísa, Saly e Mauá Sualé). Em vez de rivalidade, Rami articula as cinco esposas em sororidade e emancipação econômica, tensionando tradição e modernidade.",
    charactersOrFocus:
      "Rami (narradora-protagonista), Tony (marido polígamo) e as coesposas Julieta, Luísa, Saly e Mauá Sualé.",
    examTips:
      "Na UEL, destacar o contraste cultural Norte (matrilinear, dança niketche) x Sul (patrilinear) de Moçambique, a crítica ao machismo hipócrita e a literatura africana de língua portuguesa.",
  },
  {
    id: "unioeste-o-avesso-da-pele",
    title: "O avesso da pele",
    author: "Jeferson Tenório",
    school: "Literatura contemporânea · Afro-brasileira",
    genre: "Romance contemporâneo afro-brasileiro",
    topicSlug: "literatura-afro-brasileira-e-indigena",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2027 (3º ano)",
    summary:
      "Em Porto Alegre, Pedro reconstrói em 2ª pessoa (“você”) a biografia de seu pai, o professor de literatura Henrique, assassinado por uma abordagem policial racista, resgatando memória familiar, afetividade negra e o papel emancipador dos livros.",
    charactersOrFocus:
      "Pedro (filho narrador), Henrique (pai professor) e Martha (mãe).",
    examTips:
      "Notar o foco narrativo em 2ª pessoa dirigido ao pai morto, a denúncia do racismo estrutural no Sul do Brasil e a metáfora de “preservar o avesso da pele” (a humanidade interior).",
  },
  {
    id: "unioeste-cidade-de-deus",
    title: "Cidade de Deus",
    author: "Paulo Lins",
    school: "Literatura contemporânea · Afro-brasileira",
    genre: "Romance contemporâneo / neorrealista",
    topicSlug: "literatura-afro-brasileira-e-indigena",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (3º ano)",
    summary:
      "Crônica épica e violenta da transformação do conjunto habitacional Cidade de Deus (Rio de Janeiro) entre os anos 1960 e 1980, da formação inicial ao domínio do narcotráfico e das guerras de facções.",
    charactersOrFocus:
      "Busca-Pé, Zé Pequeno (Dadinho), Bené, Mané Galinha e moradores da favela.",
    examTips:
      "Observar a oralidade periférica, o ritmo acelerado e a relação entre segregação urbana estatal, juventude negra e escalada da violência.",
  },
  {
    id: "unioeste-vozes-negras-indigenas",
    title: "Poemas e canções de resistência (“O negro Bonifácio”, “Protesto”, “Brasil”, “Diário de um detento”, “Dona Isabel”)",
    author: "Oliveira Silveira, Carlos de Assumpção, Eliane Potiguara, Racionais MC's e Mestre Toni Vargas",
    school: "Literatura afro-brasileira e indígena",
    genre: "Poesia afro-brasileira, indígena e canção",
    topicSlug: "literatura-afro-brasileira-e-indigena",
    exams: ["UNIOESTE"],
    editalNote: "UNIOESTE 2026 (Oliveira Silveira, Assumpção, Potiguara, Racionais) e 2027 (Mestre Toni Vargas)",
    summary:
      "Conjunto de poemas e canções que articulam memória negra, denúncia da falsa abolição (“Dona Isabel”, de Mestre Toni Vargas; “Protesto”, de Carlos de Assumpção), protagonismo gaúcho negro (“O negro Bonifácio”, de Oliveira Silveira), denúncia do genocídio e resistência indígena (“Brasil”, de Eliane Potiguara) e crônica carcerária do Massacre do Carandiru (“Diário de um detento”, Racionais MC's).",
    charactersOrFocus:
      "Vozes coletivas negras, indígenas e periféricas em diálogo com a Lei nº 11.645/2008.",
    examTips:
      "Na UNIOESTE, relacionar poesia oral, rap, capoeira e literatura indígena à crítica da narrativa histórica oficial eurocêntrica.",
  },
];

export const literatureWorks: readonly LiteratureWork[] = [
  ...uemPoems,
  ...additionalWorks,
];

export function getWorksByTopic(topicSlug: string): LiteratureWork[] {
  return literatureWorks.filter((work) => work.topicSlug === topicSlug);
}
