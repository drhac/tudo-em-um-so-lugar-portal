#!/usr/bin/env node
/**
 * Resolve e valida imagens reais (domínio público / CC) via API oficial da Wikimedia Commons
 * para todas as 44 aulas de História, 17 de Geografia e 14 de Artes (75 pranchas visuais).
 * Gera `site/components/topics/inline-visuals/verified-media-catalog.ts` apenas com URLs validadas.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, "..");
const OUT_FILE = path.join(
  SITE_ROOT,
  "components",
  "topics",
  "inline-visuals",
  "verified-media-catalog.ts",
);

const UA = "TudoEmUmEducacional/1.0 (https://tudo-em-um-so-lugar.pages.dev/; educational portal)";

const ENTRIES = [
  // ================= HISTÓRIA (44) =================
  {
    key: "history-plate:acucar-e-escravidao",
    kind: "historia",
    title: "Engenho de Açúcar Colonial, Casa-Grande e Senzala (Frans Post, c. 1664)",
    subtitle: "Pintura histórica do século XVII retratando a organização espacial do engenho açucareiro brasileiro (moenda, casa-grande, capela e senzalas).",
    file: "File:Frans_Post_-_Engenho_de_açúcar,_c._1664.jpg",
    fallbackQuery: "Frans Post Engenho de acucar",
    points: [
      "Tripé espacial colonial: Casa-Grande (senhor), Capela (Igreja) e Senzala (moradia coletiva dos escravizados).",
      "Moenda, casa das caldeiras e casa de purgar articulavam o trabalho intenso na produção de açúcar exportador.",
      "Baseado no latifúndio monocultor e no tráfico atlântico de africanos escravizados.",
    ],
  },
  {
    key: "history-plate:senzala-estrutura",
    kind: "historia",
    title: "Estrutura Arquitetônica de uma Senzala Histórica (Fazenda do Engenho do Meio)",
    subtitle: "Registro fotográfico das ruínas reais de uma senzala brasileira, evidenciando o espaço coletivo de habitação e vigilância.",
    file: "File:Ruínas_da_senzala_da_Fazenda_do_Engenho_do_Meio..JPG",
    fallbackQuery: "Ruinas da senzala Fazenda",
    points: [
      "Construção alongada em alvenaria/taipa com pequenas aberturas e alojamentos coletivos contíguos.",
      "Posicionada sob controle visual da casa-grande e do feitor, mas também espaço de sociabilidade, cultura e resistência.",
    ],
  },
  {
    key: "history-plate:pre-historia",
    kind: "historia",
    title: "Pintura Rupestre Paleolítica (Caverna de Lascaux)",
    subtitle: "Registro simbólico de caça e fauna no Paleolítico Superior com pigmentos minerais.",
    file: "File:Lascaux_painting.jpg",
    fallbackQuery: "Lascaux cave painting prehistoric",
    points: [
      "Uso de óxidos minerais (ocre, carvão) sobre paredes calcárias no Paleolítico.",
      "Expressão cognitiva complexa antes da invenção da escrita e da agricultura.",
    ],
  },
  {
    key: "history-plate:mesopotamia",
    kind: "historia",
    title: "Zigurate de Ur (Mesopotâmia · Suméria)",
    subtitle: "Templo escalonado de tijolos de barro que concentrava poder religioso, político e estocagem agrícola.",
    file: "File:Ancient_ziggurat_at_Ali_Air_Base_Iraq_2005.jpg",
    fallbackQuery: "Ziggurat of Ur Iraq Mesopotamia",
    points: [
      "Arquitetura monumental em plataformas sobrepostas típica das cidades-Estado sumérias.",
      "Centro administrativo da sociedade hidráulica entre os rios Tigre e Eufrates.",
    ],
  },
  {
    key: "history-plate:egito-antigo",
    kind: "historia",
    title: "Pirâmides de Gizé (Antigo Império Egípcio)",
    subtitle: "Complexo funerário monumental erguido sob coordenação estatal teocrática às margens do Nilo.",
    file: "File:All_Gizah_Pyramids.jpg",
    fallbackQuery: "Pyramids of Giza Egypt",
    points: [
      "Túmulos reais de Quéops, Quéfren e Miquerinos ligados à crença na imortalidade do faraó.",
      "Mobilização de trabalho estatal organizado (corveia camponesa na cheia do Nilo) e engenharia precisa.",
    ],
  },
  {
    key: "history-plate:grecia-antiga",
    kind: "historia",
    title: "Partenon na Acrópole de Atenas (Século V a.C.)",
    subtitle: "Templo dórico dedicado a Atena, símbolo da polis clássica e da arquitetura de proporção harmônica.",
    file: "File:The_Parthenon_in_Athens.jpg",
    fallbackQuery: "Parthenon Athens Acropolis",
    points: [
      "Colunas dóricas com correções ópticas (êntase) no topo fortificado da cidade (Acrópole).",
      "Financiado durante o apogeu da Liga de Delos e da democracia ateniense de Péricles.",
    ],
  },
  {
    key: "history-plate:roma-antiga",
    kind: "historia",
    title: "Coliseu (Anfiteatro Flaviano · Roma)",
    subtitle: "Estrutura monumental em arcos e concreto romano usada na política de pão e circo.",
    file: "File:Colosseo_2020.jpg",
    fallbackQuery: "Colosseum Rome Italy",
    points: [
      "Domínio da engenharia de arcos de volta perfeita, abóbadas e galerias subterrâneas (hipogeu).",
      "Espaço público de controle social e espetáculos de gladiadores para dezenas de milhares de espectadores.",
    ],
  },
  {
    key: "history-plate:imperadores-romanos",
    kind: "historia",
    title: "Estátua de Augusto de Prima Porta (Início do Império Romano)",
    subtitle: "Escultura de propaganda imperial celebrando a Pax Romana e a autoridade do Princeps.",
    file: "File:Statue-Augustus.jpg",
    fallbackQuery: "Augustus of Prima Porta statue",
    points: [
      "Couraça detalhada e gesto de comando militar (adlocutio) reforçando legitimidade política.",
      "Marca a transição da República para o Principado centralizado em 27 a.C.",
    ],
  },
  {
    key: "history-plate:isla-e-bizancio",
    kind: "historia",
    title: "Basílica de Santa Sofia (Hagia Sophia · Constantinopla)",
    subtitle: "Obra-prima arquitetônica bizantina de Justiniano (537 d.C.), depois convertida em mesquita otomana.",
    file: "File:Hagia_Sophia_Mars_2013.jpg",
    fallbackQuery: "Hagia Sophia Istanbul exterior",
    points: [
      "Cúpula monumental sobre pendentes simbolizando o poder cesaropapista bizantino.",
      "Minaretes otomanos adicionados após 1453 evidenciam o encontro histórico entre Bizâncio e o Islã.",
    ],
  },
  {
    key: "history-plate:feudalismo",
    kind: "historia",
    title: "Trabalho Camponês no Feudo (Les Très Riches Heures du Duc de Berry)",
    subtitle: "Iluminura medieval retratando o castelo senhorial ao fundo e os servos cultivando a terra.",
    file: "File:Les_Très_Riches_Heures_du_duc_de_Berry_juin.jpg",
    fallbackQuery: "Tres Riches Heures du Duc de Berry June castle",
    points: [
      "Contraste espacial entre o castelo fortificado da nobreza e as lavouras do manso senhorial/servil.",
      "Economia agrária autossuficiente regida por obrigações servis (corveia, talha, banalidades).",
    ],
  },
  {
    key: "history-plate:renascimento",
    kind: "historia",
    title: "A Escola de Atenas (Rafael Sanzio, 1509–1511)",
    subtitle: "Afresco renascentista aplicando perspectiva linear rigorosa e resgate da filosofia greco-romana.",
    file: "File:La_Scuola_di_Atene.jpg",
    fallbackQuery: "School of Athens Raphael",
    points: [
      "Ponto de fuga central destacando Platão (apontando ao mundo das ideias) e Aristóteles (à experiência).",
      "Síntese de humanismo, antropocentrismo, razão matemática e mecenas papais.",
    ],
  },
  {
    key: "history-plate:reformas-religiosas",
    kind: "historia",
    title: "Igreja do Castelo de Wittenberg (Onde Lutero divulgou as 95 Teses)",
    subtitle: "Marco arquitetônico do início da Reforma Protestante em 1517 contra a venda de indulgências.",
    file: "File:Schlosskirche_Wittenberg_2013.jpg",
    fallbackQuery: "All Saints Church Wittenberg Castle Church",
    points: [
      "A imprensa de tipos móveis de Gutenberg multiplicou rapidamente as críticas reformistas pela Europa.",
      "Ruptura da unidade cristã ocidental originando luteranismo, calvinismo, anglicanismo e Contrarreforma.",
    ],
  },
  {
    key: "history-plate:america-pre-colombiana",
    kind: "historia",
    title: "Machu Picchu (Cidadela Inca nos Andes · Peru)",
    subtitle: "Engenharia urbana e agrícola em terraços (andenes) adaptada à altitude andina.",
    file: "File:Machu_Picchu,_Peru.jpg",
    fallbackQuery: "Machu Picchu Peru citadel terraces",
    points: [
      "Muros de pedra encaixados sem argamassa resistentes a terremotos andinos.",
      "Terraços agrícolas escalonados permitiam cultivo diversificado e drenagem de água.",
    ],
  },
  {
    key: "history-plate:grandes-navegacoes",
    kind: "historia",
    title: "Caravela Portuguesa (Embarcação da Expansão Marítima)",
    subtitle: "Navio leve com velas latinas (triangulares) capaz de bolinar contra o vento no Atlântico.",
    file: "File:Caravela_Vera_Cruz.jpg",
    fallbackQuery: "Caravela Portuguese caravel ship",
    points: [
      "Vela latina e leme de cadaste permitiram vencer o Cabo Bojador e cruzar o Atlântico.",
      "Associada a astrolábio, bússola e portulanos na busca por especiarias orientais.",
    ],
  },
  {
    key: "history-plate:povos-originarios",
    kind: "historia",
    title: "Aldeia e Cultura Indígena no Brasil (Gravura Histórica / Debret)",
    subtitle: "Registro oitocentista de habitações coletivas (ocas) e práticas socioculturais de povos originários.",
    file: "File:Debret_-_Aldeia_de_Caboclos.jpg",
    fallbackQuery: "Jean-Baptiste Debret Indians Brazil",
    points: [
      "Organização comunitária da terra, divisão sexual do trabalho e rica diversidade linguística (Tupi, Macro-Jê).",
      "Resistência cultural e demográfica frente ao processo de conquista colonial.",
    ],
  },
  {
    key: "history-plate:reinos-africanos",
    kind: "historia",
    title: "Grande Mesquita de Djenné (Mali · Tradição Sudanesa)",
    subtitle: "Arquitetura monumental em adobe ligada às prósperas rotas transaarianas de ouro, sal e manuscritos (Mali/Songhai).",
    file: "File:Great_Mosque_of_Djenné_1.jpg",
    fallbackQuery: "Great Mosque of Djenne Mali",
    points: [
      "Arquitetura saheliana monumental evidenciando redes comerciais e centros eruditos (como Tombuctu).",
      "Reinos africanos possuíam Estados estruturados, metalurgia avançada e intensa vida urbana antes da chegada europeia.",
    ],
  },
  {
    key: "history-plate:colonizacao-portuguesa",
    kind: "historia",
    title: "Pelourinho e Centro Histórico de Salvador (1ª Capital Colonial)",
    subtitle: "Traçado urbano colonial português com igrejas barrocas, sobrados administrativos e porto atlântico.",
    file: "File:Pelourinho_Salvador_Bahia.jpg",
    fallbackQuery: "Pelourinho Salvador Bahia colonial architecture",
    points: [
      "Sede do Governo-Geral (1549), articulando administração da Coroa, Câmara Municipal e comércio atlântico.",
      "Arquitetura em dois níveis (Cidade Alta defensiva/administrativa e Cidade Baixa portuária).",
    ],
  },
  {
    key: "history-plate:espanhois-na-america",
    kind: "historia",
    title: "Cerro Rico de Potosí (Bolívia · Mineração de Prata Espanhola)",
    subtitle: "Montanha mineradora explorada sob o sistema de mita indígena no Vice-Reino do Peru.",
    file: "File:Cerro_Rico_Potosi.jpg",
    fallbackQuery: "Cerro Rico Potosi Bolivia",
    points: [
      "Extração massiva de prata financiou a Coroa espanhola e abasteceu o comércio global nos séculos XVI–XVII.",
      "Baseada na mita (trabalho compulsório indígena) e na estrutura centralizada dos Vice-Reinos.",
    ],
  },
  {
    key: "history-plate:mineracao-e-interiorizacao",
    kind: "historia",
    title: "Ouro Preto (Vila Rica · Ciclo do Ouro em Minas Gerais)",
    subtitle: "Urbanização colonial serrana impulsionada pela mineração aurífera, barroco mineiro e fiscalismo da Coroa.",
    file: "File:Ouro_Preto_-_Minas_Gerais_-_Brasil.jpg",
    fallbackQuery: "Ouro Preto Minas Gerais colonial churches",
    points: [
      "Deslocamento do eixo econômico do Nordeste açucareiro para o Sudeste minerador e Rio de Janeiro.",
      "Sociedade urbana mais complexa com artesãos, tropeiros, irmandades negras e forte cobrança do quinto/derrama.",
    ],
  },
  {
    key: "history-plate:revoltas-coloniais",
    kind: "historia",
    title: "Tiradentes Esquartejado (Pedro Américo, 1893 · Museu Mariano Procópio)",
    subtitle: "Representação simbólica da Inconfidência Mineira (1789), marco das revoltas emancipacionistas coloniais.",
    file: "File:Tiradentes_esquartejado_(Pedro_Américo).jpg",
    fallbackQuery: "Tiradentes Pedro Americo",
    points: [
      "Conflito contra a derrama e influência do Iluminismo e da Independência dos EUA.",
      "Diferença chave em prova: Inconfidência Mineira (elitista) × Conjuração Baiana (popular e abolicionista).",
    ],
  },
  {
    key: "history-plate:iluminismo",
    kind: "historia",
    title: "Frontispício da Enciclopédia de Diderot e D'Alembert (1772)",
    subtitle: "Símbolo do Século das Luzes: a Razão e a Filosofia desvelam a Verdade frente ao absolutismo.",
    file: "File:Encyclopedie_frontispice_full.jpg",
    fallbackQuery: "Encyclopedie Diderot frontispiece",
    points: [
      "Difusão sistemática do conhecimento científico, crítica ao absolutismo e defesa da separação dos poderes.",
      "Base filosófica das Revoluções Atlânticas (EUA, França e independências americanas).",
    ],
  },
  {
    key: "history-plate:revolucao-industrial",
    kind: "historia",
    title: "Máquina a Vapor de James Watt (Motor da 1ª Revolução Industrial)",
    subtitle: "Conversão de energia térmica do carvão em trabalho mecânico contínuo para fábricas, trens e navios.",
    file: "File:Maquina_vapor_Watt_ETSIIM.jpg",
    fallbackQuery: "Watt steam engine industrial revolution",
    points: [
      "Substituição da oficina artesanal pela fábrica mecanizada (maquinofatura) na Inglaterra do século XVIII.",
      "Impulsionou urbanização acelerada, trabalho assalariado fabril e novas relações entre burguesia e proletariado.",
    ],
  },
  {
    key: "history-plate:revolucao-francesa",
    kind: "historia",
    title: "A Tomada da Bastilha (Jean-Pierre Houël, 1789)",
    subtitle: "Queda da fortaleza-prisão real em Paris (14 de julho de 1789), símbolo do fim do Antigo Regime.",
    file: "File:Prise_de_la_Bastille.jpg",
    fallbackQuery: "Storming of the Bastille Houel 1789",
    points: [
      "Mobilização popular urbana (sans-culottes) abrindo caminho à Declaração dos Direitos do Homem e do Cidadão.",
      "Fim dos privilégios estamentais de clero e nobreza na França.",
    ],
  },
  {
    key: "history-plate:independencia-do-brasil",
    kind: "historia",
    title: "Independência ou Morte (Pedro Américo, 1888 · Museu do Ipiranga)",
    subtitle: "Construção visual oitocentista da emancipação política de 1822, negociada sob liderança monárquica.",
    file: "File:Pedro_Américo_-_Independência_ou_Morte_(1888).jpg",
    fallbackQuery: "Pedro Americo Independencia ou Morte",
    points: [
      "Pintura encomendada 66 anos depois para consagrar uma narrativa heroica e oficial da monarquia.",
      "Na prática, a emancipação manteve a unidade territorial, a monarquia (Bragança) e a escravidão.",
    ],
  },
  {
    key: "history-plate:primeiro-reinado",
    kind: "historia",
    title: "Retrato de D. Pedro I (Primeiro Reinado · 1822–1831)",
    subtitle: "Período marcado pela Constituição outorgada de 1824, Poder Moderador e crise política até a abdicação.",
    file: "File:Dom_Pedro_I_of_Brazil_by_Henrique_José_da_Silva.jpg",
    fallbackQuery: "Dom Pedro I Brasil retrato",
    points: [
      "Constituição de 1824 instituiu o voto censitário e o 4º poder (Poder Moderador) concentrado no imperador.",
      "Confederação do Equador (1824) e Guerra da Cisplatina desgastaram o governo.",
    ],
  },
  {
    key: "history-plate:periodo-regencial",
    kind: "historia",
    title: "Revoltas Regenciais · Combate da Revolução Farroupilha",
    subtitle: "Instabilidade política (1831–1840) com disputas entre centralistas e federalistas e revoltas provinciais.",
    file: "File:Batalha_do_Seival.jpg",
    fallbackQuery: "Ragamuffin War Farroupilha Brazil",
    points: [
      "Cabanagem (PA), Sabinada (BA), Balaiada (MA), Malês (BA) e Farroupilha (RS) desafiaram o poder central.",
      "Encerrado com o Golpe da Maioridade (1840), antecipando o trono de D. Pedro II.",
    ],
  },
  {
    key: "history-plate:segundo-reinado",
    kind: "historia",
    title: "Palácio Imperial de Petrópolis (Segundo Reinado · 1840–1889)",
    subtitle: "Arquitetura neoclássica imperial associada à estabilidade parlamentarista às avessas e ao auge cafeeiro.",
    file: "File:Museu_Imperial_Petropolis.jpg",
    fallbackQuery: "Museu Imperial Petropolis fachada",
    points: [
      "Expansão da cafeicultura no Vale do Paraíba e Oeste Paulista + primeiras ferrovias e telégrafos.",
      "Crise final impulsionada pela Guerra do Paraguai, Questão Militar, Questão Religiosa e Abolição.",
    ],
  },
  {
    key: "history-plate:abolicao-e-imigracao",
    kind: "historia",
    title: "Missa Campal pela Abolição da Escravatura (Rio de Janeiro, 1888)",
    subtitle: "Registro fotográfico histórico da assinatura da Lei Áurea após décadas de luta abolicionista e quilombola.",
    file: "File:Abolição_da_escravatura_-_Missa_campal.jpg",
    fallbackQuery: "Missa campal abolicao escravatura 1888",
    points: [
      "Pressão de quilombos, fugas em massa, movimento abolicionista e leis graduais (Eusébio, Ventre Livre, Sexagenários).",
      "Abolição sem reforma agrária nem indenização aos libertos, combinada à política de imigração europeia.",
    ],
  },
  {
    key: "history-plate:independencias-da-america",
    kind: "historia",
    title: "Batalha de Ayacucho (1824 · Independência da América Espanhola)",
    subtitle: "Vitória decisiva das tropas independentistas sul-americanas que selou o fim do domínio espanhol.",
    file: "File:Batalla_de_Ayacucho_-_Martín_Tovar_y_Tovar.jpg",
    fallbackQuery: "Batalla de Ayacucho pintura",
    points: [
      "Fragmentação dos Vice-Reinos espanhóis em diversas repúblicas lideradas pelas elites criollas.",
      "Contraste com o Brasil, que preservou unidade territorial sob regime monárquico.",
    ],
  },
  {
    key: "history-plate:imperialismo",
    kind: "historia",
    title: "Conferência de Berlim (1884–1885 · Partilha da África)",
    subtitle: "Gravura histórica das potências europeias traçando fronteiras artificiais sobre o continente africano.",
    file: "File:Kongokonferenz.jpg",
    fallbackQuery: "Berlin Conference 1884 Africa",
    points: [
      "Partilha neocolonial motivada por matérias-primas, mercados consumidores e expansão do capital industrial.",
      "Fronteiras arbitrárias desrespeitaram divisões étnicas africanas, gerando conflitos duradouros.",
    ],
  },
  {
    key: "history-plate:republica-velha",
    kind: "historia",
    title: "Proclamação da República (Benedito Calixto, 1893)",
    subtitle: "Instalação do regime republicano oligárquico marcado pelo coronelismo e pela política do café com leite.",
    file: "File:Proclamação_da_República_by_Benedito_Calixto_1893.jpg",
    fallbackQuery: "Proclamacao da Republica Benedito Calixto",
    points: [
      "Movimento cívico-militar sem ampla participação popular inicial ('povo assistiu bestializado').",
      "Domínio oligárquico com voto aberto (cabresto) desafiado por Canudos, Contestado, Vacina e Tenentismo.",
    ],
  },
  {
    key: "history-plate:primeira-guerra-mundial",
    kind: "historia",
    title: "Guerra de Trincheiras na Frente Ocidental (1914–1918)",
    subtitle: "Fotografia histórica da guerra de posição industrializada com metralhadoras, arame farpado e gases tóxicos.",
    file: "File:Cheshire_Regiment_trench_Somme_1916.jpg",
    fallbackQuery: "World War I trench Somme 1916",
    points: [
      "Uso massivo de tecnologia industrial bélica (tanques, artilharia pesada, aviação e armas químicas).",
      "Encerrada com o Tratado de Versalhes (1919) e redesenho geopolítico da Europa e Oriente Médio.",
    ],
  },
  {
    key: "history-plate:revolucao-russa",
    kind: "historia",
    title: "Palácio de Inverno em Petrogrado (Revolução Russa de 1917)",
    subtitle: "Sede do Governo Provisório tomada pelos bolcheviques em Outubro de 1917 sob o lema 'Paz, Terra e Pão'.",
    file: "File:Winter_Palace_in_Saint_Petersburg.jpg",
    fallbackQuery: "Winter Palace Saint Petersburg",
    points: [
      "Colapso do czarismo (Fevereiro) seguido pela tomada de poder pelos sovietes bolcheviques (Outubro).",
      "Origem da URSS (1922), primeiro Estado socialista planificado do século XX.",
    ],
  },
  {
    key: "history-plate:entreguerras-e-nazifascismo",
    kind: "historia",
    title: "Wall Street na Crise de 1929 (Grande Depressão)",
    subtitle: "Quebra da Bolsa de Nova York que gerou desemprego em massa e alimentou regimes totalitários na Europa.",
    file: "File:Crowd_outside_nyse.jpg",
    fallbackQuery: "Wall Street crash 1929 crowd NYSE",
    points: [
      "Crise de superprodução liberal respondida nos EUA com o New Deal (intervenção estatal keynesiana).",
      "Na Europa, crise econômica e revanchismo impulsionaram fascismo italiano e nazismo alemão.",
    ],
  },
  {
    key: "history-plate:era-vargas",
    kind: "historia",
    title: "Companhia Siderúrgica Nacional · Volta Redonda (Era Vargas)",
    subtitle: "Indústria de base estatal inaugurada como marco da industrialização por substituição de importações.",
    file: "File:CSN_Volta_Redonda.jpg",
    fallbackQuery: "CSN Volta Redonda siderurgica",
    points: [
      "Criação de estatais estratégicas (CSN, Vale do Rio Doce), CLT (1943) e trabalhismo.",
      "Três fases distintas: Governo Provisório (30–34), Constitucional (34–37) e Estado Novo ditatorial (37–45).",
    ],
  },
  {
    key: "history-plate:segunda-guerra-mundial",
    kind: "historia",
    title: "Desembarque na Normandia · Dia D (6 de junho de 1944)",
    subtitle: "Operação anfíbia dos Aliados que abriu a frente ocidental rumo à derrota do Eixo nazifascista.",
    file: "File:Into_the_Jaws_of_Death_23-0455M_edit.jpg",
    fallbackQuery: "Normandy landings D-Day 1944 Omaha Beach",
    points: [
      "Conflito total envolvendo Eixo (Alemanha, Itália, Japão) contra Aliados (URSS, EUA, Reino Unido, Brasil/FEB).",
      "Desfecho marcado pelo Holocausto, bombas atômicas (1945) e fundação da ONU.",
    ],
  },
  {
    key: "history-plate:guerra-fria",
    kind: "historia",
    title: "Muro de Berlim (Símbolo da Bipolaridade EUA × URSS)",
    subtitle: "Barreira física erguida em 1961 dividindo Berlim Ocidental (capitalista) e Oriental (socialista) até 1989.",
    file: "File:Berlinermauer.jpg",
    fallbackQuery: "Berlin Wall 1986 1989 Brandenburg",
    points: [
      "Disputa ideológica, corrida espacial/armamentista e guerras por procuração (Coreia, Vietnã, Cuba).",
      "Queda em 1989 precedeu a dissolução da URSS em 1991.",
    ],
  },
  {
    key: "history-plate:descolonizacao-da-africa-e-asia",
    kind: "historia",
    title: "Mahatma Gandhi na Marcha do Sal (Índia, 1930)",
    subtitle: "Desobediência civil pacífica que inspirou os processos de descolonização afro-asiáticos após 1945.",
    file: "File:Salt_March.jpg",
    fallbackQuery: "Mahatma Gandhi Salt March 1930",
    points: [
      "Enfraquecimento europeu pós-2ª Guerra acelerou independências por via pacífica (Índia) ou armada (Argélia, Angola).",
      "Conferência de Bandung (1955) articulou o Movimento dos Não Alinhados (Terceiro Mundo).",
    ],
  },
  {
    key: "history-plate:america-latina-no-seculo-xx",
    kind: "historia",
    title: "Plaza de Mayo em Buenos Aires (Política e Movimentos Sociais)",
    subtitle: "Palco histórico de mobilizações populistas, golpes militares e resistência por direitos humanos na América Latina.",
    file: "File:Casa_Rosada_and_Plaza_de_Mayo.jpg",
    fallbackQuery: "Plaza de Mayo Casa Rosada Buenos Aires",
    points: [
      "Alternância entre nacional-populismo, Revolução Cubana (1959) e ditaduras de Segurança Nacional (Operação Condor).",
      "Redemocratização nos anos 1980 e busca por integração regional.",
    ],
  },
  {
    key: "history-plate:populismo-e-desenvolvimentismo",
    kind: "historia",
    title: "Construção de Brasília (Plano Piloto · 1957–1960)",
    subtitle: "Símbolo do desenvolvimentismo de Juscelino Kubitschek ('50 anos em 5'), arquitetura modernista de Niemeyer e Lúcio Costa.",
    file: "File:Congresso_Nacional_em_construção_1959.jpg",
    fallbackQuery: "Brasilia construcao Congresso Nacional 1959",
    points: [
      "Interiorização da capital federal integrada à expansão rodoviária e atração de indústrias multinacionais.",
      "Crescimento acelerado acompanhado de aumento da dívida externa e inflação.",
    ],
  },
  {
    key: "history-plate:ditadura-militar",
    kind: "historia",
    title: "Congresso Nacional em Brasília (Regime Militar · 1964–1985)",
    subtitle: "Sede legislativa fechada em momentos críticos (como o AI-5 de 1968) durante os 21 anos de regime autoritário.",
    file: "File:Congresso_Nacional_do_Brasil_2022.jpg",
    fallbackQuery: "Congresso Nacional Brasilia Niemeyer",
    points: [
      "Atos Institucionais (AI-1 a AI-5) suspenderam eleições diretas para presidente, impuseram censura e repressão.",
      "'Milagre Econômico' (1969–1973) gerou alto crescimento do PIB com concentração de renda e endividamento.",
    ],
  },
  {
    key: "history-plate:redemocratizacao",
    kind: "historia",
    title: "Comício das Diretas Já (Candelária / Anhangabaú · 1984)",
    subtitle: "Mobilização cívica de milhões de brasileiros exigindo o retorno das eleições presidenciais diretas.",
    file: "File:Diretas_Já.jpg",
    fallbackQuery: "Diretas Ja",
    points: [
      "Campanha pluripartidária pressionou o fim do ciclo militar mesmo após a rejeição da Emenda Dante de Oliveira.",
      "Culminou na Assembleia Constituinte e na Constituição Cidadã de 1988.",
    ],
  },
  {
    key: "history-plate:nova-republica",
    kind: "historia",
    title: "Promulgação da Constituição de 1988 (Ulysses Guimarães)",
    subtitle: "Marco institucional da Nova República consolidando direitos civis, sociais, SUS e voto universal.",
    file: "File:Ulysses_Guimarães_segurando_a_Constituição_de_1988.jpg",
    fallbackQuery: "Ulysses Guimaraes Constituicao 1988",
    points: [
      "Garantia de eleições diretas, pluripartidarismo, liberdade de imprensa e direitos fundamentais.",
      "Estabilização monetária consolidada pelo Plano Real (1994).",
    ],
  },
  {
    key: "history-plate:presidentes-do-brasil",
    kind: "historia",
    title: "Palácio do Planalto (Sede do Poder Executivo Federal)",
    subtitle: "Símbolo da alternância democrática de governos republicanos e da organização institucional brasileira.",
    file: "File:Palacio_do_Planalto_Brasilia.jpg",
    fallbackQuery: "Palacio do Planalto Brasilia",
    points: [
      "Permite mapear a linha do tempo executiva: República Velha → Vargas → 1946 → Regime Militar → Nova República.",
      "Sede da Presidência da República projetada por Oscar Niemeyer na Praça dos Três Poderes.",
    ],
  },
  {
    key: "history-plate:globalizacao-e-mundo-atual",
    kind: "historia",
    title: "Terminal Portuário de Contêineres (Redes Globais de Comércio)",
    subtitle: "Infraestrutura logística intermodal que simboliza a integração produtiva, financeira e digital contemporânea.",
    file: "File:Container_ship_at_port.jpg",
    fallbackQuery: "Container terminal ship port logistics",
    points: [
      "Cadeias produtivas transnacionais integradas por cabos submarinos, satélites e transporte marítimo em contêineres.",
      "Aprofundamento de interdependências econômicas junto a novas tensões geopolíticas e ambientais.",
    ],
  },

  // ================= GEOGRAFIA (17) =================
  {
    key: "geo-plate:geomorfologia-e-relevo",
    kind: "geografia",
    title: "Fiorde Norueguês (Geirangerfjord · Erosão Glacial em Vale em U)",
    subtitle: "Relevo costeiro esculpido por antigas geleiras quaternárias e posteriormente inundado pelo mar.",
    file: "File:Geirangerfjord_.jpg",
    fallbackQuery: "Geirangerfjord Norway fjord",
    points: [
      "Paredões íngremes e perfil transversal em 'U' característico da erosão glacial.",
      "Contrasta com vales fluviais jovens em 'V' esculpidos por rios de planalto.",
    ],
  },
  {
    key: "geo-plate:climatologia",
    kind: "geografia",
    title: "Horizonte Terrestre e Camadas da Atmosfera (Vista Orbital NASA)",
    subtitle: "Faixa azulada delgada onde se concentram a Troposfera (nuvens/chuvas) e a Estratosfera (camada de ozônio).",
    file: "File:Top_of_Atmosphere.jpg",
    fallbackQuery: "Earth atmosphere horizon ISS NASA",
    points: [
      "Troposfera (0–12 km) concentra ~80% dos gases e todos os sistemas frontais e chuvas.",
      "Acima dela sucedem-se Estratosfera (O₃), Mesosfera, Termosfera e Exosfera (>600 km).",
    ],
  },
  {
    key: "geo-plate:hidrografia",
    kind: "geografia",
    title: "Encontro das Águas · Rios Negro e Solimões (Bacia Amazônica)",
    subtitle: "Fenômeno hidrográfico causado pelas diferenças de temperatura, velocidade, pH e carga de sedimentos.",
    file: "File:Encontro_das_Aguas_Manaus.jpg",
    fallbackQuery: "Encontro das Aguas Manaus Rio Negro Solimoes",
    points: [
      "Rio Solimões: águas barrentas ricas em sedimentos andinos (mais densas e velozes).",
      "Rio Negro: águas escuras ácidas ricas em matéria orgânica florestal; maior bacia hidrográfica do planeta.",
    ],
  },
  {
    key: "geo-plate:solos-e-degradacao",
    kind: "geografia",
    title: "Perfil de Solo com Horizontes (O · A · B · C · Rocha-Mãe)",
    subtitle: "Camadas horizontais formadas pelo intemperismo físico, químico e biológico ao longo de milhares de anos.",
    file: "File:Soil_profile.jpg",
    fallbackQuery: "Soil profile horizons podzol",
    points: [
      "Horizonte O/A (escuro): rico em matéria orgânica (húmus), essencial para a fertilidade agrícola.",
      "Sem cobertura vegetal, chuvas intensas aceleram lixiviação, ravinas e voçorocas.",
    ],
  },
  {
    key: "geo-plate:biomas-e-dominios",
    kind: "geografia",
    title: "Paisagem do Cerrado Brasileiro (Domínio Morfoclimático)",
    subtitle: "Savana tropical com árvores de casca grossa, troncos retorcidos e raízes profundas adaptadas à seca sazonal.",
    file: "File:Chapada_dos_Veadeiros_Cerrado.jpg",
    fallbackQuery: "Cerrado Brasil Chapada Veadeiros",
    points: [
      "Considerado o 'berço das águas' do Brasil por abrigar nascentes de grandes bacias hidrográficas.",
      "Solo antigo e ácido (latossolo), frequentemente corrigido por calagem na expansão agrícola.",
    ],
  },
  {
    key: "geo-plate:cartografia",
    kind: "geografia",
    title: "Projeção de Mercator × Distorção de Áreas em Altas Latitudes",
    subtitle: "Mapa conforme que preserva ângulos (navegação), mas exagera a área da Groenlândia e da Europa frente à África.",
    file: "File:Mercator_projection_Square.JPG",
    fallbackQuery: "Mercator projection world map",
    points: [
      "Projeção Conforme (Mercator): ângulos corretos, áreas distorcidas nos polos (visão eurocêntrica clássica).",
      "Projeção Equivalente (Gall-Peters): preserva proporção real das áreas, alongando continentes no eixo N–S.",
    ],
  },
  {
    key: "geo-plate:demografia",
    kind: "geografia",
    title: "Avenida Paulista · Alta Densidade Demográfica Urbana",
    subtitle: "Concentração populacional metropolitana no Sudeste brasileiro refletindo êxodo rural e transição demográfica.",
    file: "File:Avenida_Paulista_em_São_Paulo.jpg",
    fallbackQuery: "Avenida Paulista Sao Paulo skyline",
    points: [
      "Brasil vive fase avançada da transição demográfica: queda da fecundidade e rápido envelhecimento populacional.",
      "Redução da base e alargamento do topo da pirâmide etária impactam previdência e saúde pública.",
    ],
  },
  {
    key: "geo-plate:urbanizacao",
    kind: "geografia",
    title: "Contraste Socioespacial Urbano (Paraisópolis × Morumbi · São Paulo)",
    subtitle: "Expressão visual direta da macrocefalia urbana, especulação imobiliária e segregação socioespacial.",
    file: "File:Paraisopolis_favela_Sao_Paulo.jpg",
    fallbackQuery: "Paraisopolis Sao Paulo",
    points: [
      "Urbanização acelerada e desigual gerou déficits de infraestrutura, moradia e mobilidade.",
      "Verticalização, impermeabilização do solo e escassez de áreas verdes intensificam ilhas de calor e enchentes.",
    ],
  },
  {
    key: "geo-plate:migracoes",
    kind: "geografia",
    title: "Fluxos Migratórios e Fronteiras Contemporâneas",
    subtitle: "Deslocamentos populacionais motivados por fatores econômicos, conflitos armados e crises climáticas.",
    file: "File:Hospedaria_de_Imigrantes_SP.jpg",
    fallbackQuery: "Museu da Imigracao Sao Paulo Hospedaria",
    points: [
      "Diferença conceitual: migrante econômico × refugiado (perseguição/guerra) × deslocado ambiental.",
      "No Brasil, destaque para o histórico êxodo rural, migração de retorno ao Nordeste e fluxos intra-regionais.",
    ],
  },
  {
    key: "geo-plate:agricultura-e-agronegocio",
    kind: "geografia",
    title: "Agricultura Mecanizada de Larga Escala (Agronegócio Brasileiro)",
    subtitle: "Colheitadeiras sincronizadas em grandes propriedades voltadas à exportação de commodities (soja/milho).",
    file: "File:Combine_harvesters_soybean_field.jpg",
    fallbackQuery: "Combine harvester soybean field",
    points: [
      "Revolução Verde introduziu mecanização, fertilizantes químicos, defensivos e sementes geneticamente melhoradas.",
      "Convivência dual: agronegócio exportador em latifúndios × agricultura familiar que abastece a mesa interna.",
    ],
  },
  {
    key: "geo-plate:industria-e-energia",
    kind: "geografia",
    title: "Usina Hidrelétrica de Itaipu (Paraná · Matriz Elétrica Brasileira)",
    subtitle: "Infraestrutura binacional (Brasil–Paraguai) símbolo da matriz elétrica majoritariamente renovável.",
    file: "File:Itaipu_Dam_Parana.jpg",
    fallbackQuery: "Itaipu Dam Parana Brazil",
    points: [
      "Matriz elétrica brasileira é fortemente renovável (hidrelétrica + eólica/solar em rápida expansão).",
      "Matriz energética total ainda depende de derivados de petróleo devido ao predomínio do rodoviarismo.",
    ],
  },
  {
    key: "geo-plate:formacao-territorial-do-brasil",
    kind: "geografia",
    title: "Mapa Histórico da América do Sul e Tratados Coloniais",
    subtitle: "Expansão do território brasileiro além de Tordesilhas até a consolidação pelo Tratado de Madri (1750).",
    file: "File:Mapa_do_Brasil_1519_Terra_Brasilis.jpg",
    fallbackQuery: "Terra Brasilis map 1519 Miller Atlas",
    points: [
      "Entradas, bandeiras, pecuária sertaneja, missões jesuíticas e drogas do sertão expandiram as fronteiras.",
      "Princípio do uti possidetis ('quem ocupa de fato tem a posse') garantiu o desenho territorial atual.",
    ],
  },
  {
    key: "geo-plate:regioes-brasileiras",
    kind: "geografia",
    title: "Macrorregiões Oficiais do Brasil (IBGE)",
    subtitle: "Divisão político-estatística em 5 regiões comparada aos 3 Complexos Regionais (Geiger) e aos Quatro Brasis (Milton Santos).",
    file: "File:Brazil_Regions.svg",
    fallbackQuery: "Brazil regions map IBGE",
    points: [
      "IBGE (5 regiões) e Quatro Brasis (Milton Santos) respeitam divisas estaduais.",
      "Complexos Regionais (Pedro Pinchas Geiger: Amazônia, Nordeste, Centro-Sul) cortam fronteiras estaduais.",
    ],
  },
  {
    key: "geo-plate:america-latina",
    kind: "geografia",
    title: "Cordilheira dos Andes (Eixo Físico e Integração Sul-Americana)",
    subtitle: "Dobramentos modernos a oeste contrastando com planaltos antigos e grandes bacias sedimentares a leste.",
    file: "File:Cordillera_de_los_Andes_Chile.jpg",
    fallbackQuery: "Andes mountains South America",
    points: [
      "Inserção histórica agroexportadora/mineral na Divisão Internacional do Trabalho (DIT).",
      "Blocos regionais (Mercosul, Comunidade Andina) buscam ampliar o comércio intrarregional.",
    ],
  },
  {
    key: "geo-plate:globalizacao-e-comercio",
    kind: "geografia",
    title: "Cabos Submarinos, Portos e Fluxos Financeiros Globais",
    subtitle: "Comércio internacional interconectado por megacidades globais, empresas transnacionais e blocos econômicos.",
    file: "File:Port_of_Rotterdam_containers.jpg",
    fallbackQuery: "Port of Rotterdam container terminal",
    points: [
      "Fragmentação produtiva: design e P&D em países centrais, montagem em polos industriais de menor custo.",
      "Assimetria tecnológica e financeira entre Norte e Sul Global na Nova DIT.",
    ],
  },
  {
    key: "geo-plate:geopolitica-e-conflitos",
    kind: "geografia",
    title: "Assembleia Geral da ONU (Nova York · Ordem Multipolar)",
    subtitle: "Fórum diplomático criado em 1945 cuja reforma do Conselho de Segurança reflete disputas geopolíticas atuais.",
    file: "File:UN_General_Assembly_hall.jpg",
    fallbackQuery: "United Nations General Assembly hall",
    points: [
      "Transição da ordem bipolar (Guerra Fria) para um sistema multipolar (EUA, China, UE, BRICS).",
      "Disputas estratégicas por rotas marítimas, semicondutores, energia e fronteiras étnico-territoriais.",
    ],
  },
  {
    key: "geo-plate:questoes-ambientais",
    kind: "geografia",
    title: "Avanço do Desmatamento em Borda Florestal (Amazônia · Satélite)",
    subtitle: "Padrão 'espinha de peixe' ao longo de estradas no Arco do Desmatamento impactando clima e biodiversidade.",
    file: "File:Rondonia_deforestation_NASA.jpg",
    fallbackQuery: "Amazon deforestation Rondonia NASA satellite",
    points: [
      "Perda da cobertura amazônica enfraquece os 'rios voadores' que levam umidade ao Centro-Oeste, Sudeste e Sul.",
      "Agenda climática global (Acordo de Paris, COPs) busca conciliar conservação e desenvolvimento sustentável.",
    ],
  },

  // ================= ARTES (14) =================
  {
    key: "art-plate:elementos-das-artes-visuais",
    kind: "artes",
    title: "A Noite Estrelada — Vincent van Gogh (1889)",
    subtitle: "Uso expressivo de linha em espiral, contraste cromático complementar (azul × amarelo) e textura empastada.",
    file: "File:The_Starry_Night.jpg",
    fallbackQuery: "Van Gogh Starry Night",
    points: [
      "Ritmo visual dinâmico criado por pinceladas direcionais curtas e curvas.",
      "Contraste entre cores frias dominantes (céu) e quentes pontuais (estrelas e lua).",
    ],
  },
  {
    key: "art-plate:renascimento-e-barroco",
    kind: "artes",
    title: "Mona Lisa — Leonardo da Vinci (c. 1503 · Louvre)",
    subtitle: "Domínio renascentista do sfumato, perspectiva atmosférica e composição piramidal equilibrada.",
    file: "File:Mona_Lisa.jpg",
    fallbackQuery: "Mona Lisa Leonardo da Vinci",
    points: [
      "Sfumato suaviza contornos criando transições realistas de luz e sombra.",
      "Contraste com o Barroco posterior, marcado por dramaticidade teatral e claro-escuro extremo (tenebrismo).",
    ],
  },
  {
    key: "art-plate:leitura-de-obras",
    kind: "artes",
    title: "As Meninas — Diego Velázquez (1656 · Museu do Prado)",
    subtitle: "Obra-chave para leitura de imagem: jogo de olhares, espelho ao fundo e planos de profundidade.",
    file: "File:Las_Meninas,_by_Diego_Velázquez,_from_Prado_in_Google_Earth.jpg",
    fallbackQuery: "Las Meninas Diego Velazquez Prado",
    points: [
      "Análise formal (enquadramento, luz lateral, perspectiva) articulada ao contexto histórico barroco.",
      "O espectador ocupa o lugar dos reis refletidos no espelho ao fundo, integrando-se à cena.",
    ],
  },
  {
    key: "art-plate:arte-antiga-e-medieval",
    kind: "artes",
    title: "Vitrais da Catedral Gótica de Chartres (Idade Média)",
    subtitle: "Arquitetura gótica de arcos ogivais e paredes abertas à luz colorida para narrativa bíblica pedagógica.",
    file: "File:Rose_window_of_Notre-Dame_de_Paris.jpg",
    fallbackQuery: "Gothic cathedral rose window stained glass",
    points: [
      "Substituição das paredes espessas românicas por arcobotantes e grandes vitrais verticais.",
      "Função teocêntrica e didática da arte medieval voltada a um público majoritariamente iletrado.",
    ],
  },
  {
    key: "art-plate:modernismo-europeu",
    kind: "artes",
    title: "Impressão, Nascer do Sol — Claude Monet (1872)",
    subtitle: "Marco inaugural do Impressionismo: captura instantânea da luz natural ao ar livre e ruptura acadêmica.",
    file: "File:Monet_-_Impression,_Sunrise.jpg",
    fallbackQuery: "Monet Impression Sunrise 1872",
    points: [
      "Pinceladas soltas e ausência de contorno rígido priorizam a sensação óptica do momento.",
      "Abriu caminho para as vanguardas do século XX (Cubismo, Expressionismo, Futurismo, Surrealismo).",
    ],
  },
  {
    key: "art-plate:vanguardas-e-arte-contemporanea",
    kind: "artes",
    title: "Composição VIII — Wassily Kandinsky (1923 · Abstracionismo)",
    subtitle: "Ruptura definitiva com a figuração tradicional: formas geométricas, linhas e cores como linguagem autônoma.",
    file: "File:Vassily_Kandinsky,_1923_-_Composition_8.jpg",
    fallbackQuery: "Kandinsky Composition 8 1923",
    points: [
      "Analogia entre pintura abstrata e música (ritmo, tensão cromática e equilíbrio assimétrico).",
      "Prepara o terreno para a arte conceitual, instalações e intervenções contemporâneas.",
    ],
  },
  {
    key: "art-plate:arte-brasileira",
    kind: "artes",
    title: "Os Profetas de Aleijadinho (Congonhas · Barroco Brasileiro)",
    subtitle: "Conjunto escultórico em pedra-sabão sintetizando identidade colonial brasileira e expressividade barroca.",
    file: "File:Profetas_de_Aleijadinho_Congonhas.jpg",
    fallbackQuery: "Aleijadinho Profetas Congonhas Minas Gerais",
    points: [
      "Uso de pedra-sabão local e expressividade anatômica própria do barroco mineiro do século XVIII.",
      "Dialoga com a trajetória até o Modernismo de 1922 (Tarsila do Amaral, Anita Malfatti, Portinari).",
    ],
  },
  {
    key: "art-plate:teatro-e-performance",
    kind: "artes",
    title: "Teatro Antigo de Epidauro (Grécia · Acústica Clássica)",
    subtitle: "Arquibancada semicircular (theatron), orquestra central e palco (skené) que fundaram o espaço cênico ocidental.",
    file: "File:Epidaurus_Theater.jpg",
    fallbackQuery: "Ancient Theatre of Epidaurus Greece",
    points: [
      "Geometria acústica natural permite ouvir claramente a voz do ator até a última fileira.",
      "Origem da tragédia e comédia gregas ligadas aos festivais dionisíacos e à polis.",
    ],
  },
  {
    key: "art-plate:danca-e-corpo",
    kind: "artes",
    title: "A Aula de Dança — Edgar Degas (1874)",
    subtitle: "Estudo plástico do movimento corporal, eixo de equilíbrio, postura e ritmo cênico.",
    file: "File:Edgar_Degas_-_The_Ballet_Class_-_Google_Art_Project.jpg",
    fallbackQuery: "Edgar Degas Ballet Class painting",
    points: [
      "Enquadramento diagonal valoriza a profundidade espacial e a dinâmica dos gestos corporais.",
      "O corpo como suporte expressivo articulando peso, tempo, fluência e espaço.",
    ],
  },
  {
    key: "art-plate:musica-e-som",
    kind: "artes",
    title: "Orquestra Sinfônica e Famílias de Instrumentos",
    subtitle: "Organização espacial de cordas, madeiras, metais e percussão articulando altura, timbre, intensidade e duração.",
    file: "File:Orchestra_concert_hall.jpg",
    fallbackQuery: "Symphony orchestra concert hall",
    points: [
      "Os quatro parâmetros físicos do som: altura (frequência), intensidade (amplitude), duração e timbre (harmônicos).",
      "Texturas musicais: monofonia, polifonia e homofonia em diferentes tradições culturais.",
    ],
  },
  {
    key: "art-plate:fotografia-e-audiovisual",
    kind: "artes",
    title: "Boulevard du Temple — Louis Daguerre (1838 · 1º Daguerreótipo Urbano)",
    subtitle: "Marco histórico da fotografia química que revolucionou o enquadramento, a memória visual e o cinema.",
    file: "File:Boulevard_du_Temple_by_Daguerre.jpg",
    fallbackQuery: "Boulevard du Temple Daguerre 1838",
    points: [
      "Longa exposição apagou o tráfego em movimento, registrando apenas o homem parado engraxando o sapato.",
      "Gramática audiovisual: planos (geral, médio, close), ângulos de câmera, luz e montagem.",
    ],
  },
  {
    key: "art-plate:patrimonio-cultural",
    kind: "artes",
    title: "Igreja de São Francisco de Assis em Ouro Preto (Patrimônio UNESCO)",
    subtitle: "Patrimônio material brasileiro tombado que combina arquitetura, escultura e pintura ilusionista (Mestre Ataíde).",
    file: "File:Igreja_de_São_Francisco_de_Assis_Ouro_Preto.jpg",
    fallbackQuery: "Igreja Sao Francisco de Assis Ouro Preto",
    points: [
      "Patrimônio material (edifícios, acervos) × patrimônio imaterial (saberes, festas, capoeira, frevo, modos de fazer).",
      "Preservação coordenada pelo IPHAN e pela UNESCO como direito à memória coletiva.",
    ],
  },
  {
    key: "art-plate:arte-e-politica",
    kind: "artes",
    title: "A Liberdade Guiando o Povo — Eugène Delacroix (1830 · Louvre)",
    subtitle: "Pintura romântica engajada que transformou barricadas populares em alegoria política universal.",
    file: "File:Eugène_Delacroix_-_La_liberté_guidant_le_peuple.jpg",
    fallbackQuery: "Liberty Leading the People Delacroix",
    points: [
      "Arte como instrumento de denúncia, memória histórica e construção de identidade coletiva.",
      "No Brasil e América Latina, dialoga com muralismo mexicano, tropicalismo, teatro político e arte urbana.",
    ],
  },
  {
    key: "art-plate:artes-integradas-e-tecnologia",
    kind: "artes",
    title: "Instalação Interativa de Arte Digital e Projeção Mapeada",
    subtitle: "Convergência entre arquitetura, luz projetada, som espacial e participação ativa do espectador.",
    file: "File:Projection_mapping_Festival_of_Lights.jpg",
    fallbackQuery: "Projection mapping light installation architecture",
    points: [
      "Hibridismo de linguagens: artes visuais, música, cinema, design computacional e interatividade.",
      "O público deixa de ser observador passivo e passa a cocriar a experiência estética.",
    ],
  },
];

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function queryBatchTitles(titles) {
  const url =
    "https://commons.wikimedia.org/w/api.php?action=query&redirects=1&format=json&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=960&titles=" +
    encodeURIComponent(titles.join("|"));
  const data = await fetchJson(url);
  const byTitle = new Map();
  const normalized = new Map();
  for (const n of data.query?.normalized ?? []) normalized.set(n.from, n.to);
  const redirects = new Map();
  for (const r of data.query?.redirects ?? []) redirects.set(r.from, r.to);

  const pages = Object.values(data.query?.pages ?? {});
  const pageByTitle = new Map();
  for (const p of pages) {
    if (p.missing !== undefined || !p.imageinfo?.[0]) continue;
    const info = p.imageinfo[0];
    const mime = info.mime || "";
    if (!/^image\/(jpeg|png|webp|svg\+xml)$/i.test(mime)) continue;
    pageByTitle.set(p.title, {
      title: p.title,
      imageUrl: info.thumburl || info.url,
      sourceUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`,
      license: info.extmetadata?.LicenseShortName?.value || "Wikimedia Commons",
      artist: (info.extmetadata?.Artist?.value || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, 70),
    });
  }

  for (const orig of titles) {
    let cur = normalized.get(orig) || orig;
    cur = redirects.get(cur) || cur;
    if (pageByTitle.has(cur)) byTitle.set(orig, pageByTitle.get(cur));
  }
  return byTitle;
}

async function searchFallback(query) {
  const sUrl =
    "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=960&gsrsearch=" +
    encodeURIComponent(query);
  const data = await fetchJson(sUrl);
  const pages = Object.values(data.query?.pages ?? {}).sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
  for (const p of pages) {
    const info = p.imageinfo?.[0];
    if (!info) continue;
    const mime = info.mime || "";
    if (!/^image\/(jpeg|png|webp)$/i.test(mime)) continue;
    if (/\.pdf|\.tif|diagram|logo|icon|flag/i.test(p.title) && !/map|region/i.test(query)) continue;
    return {
      title: p.title,
      imageUrl: info.thumburl || info.url,
      sourceUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`,
      license: info.extmetadata?.LicenseShortName?.value || "Wikimedia Commons",
      artist: (info.extmetadata?.Artist?.value || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, 70),
    };
  }
  return null;
}

async function verifyHttp200(url) {
  try {
    const res = await fetch(url, {
      method: "HEAD",
      headers: { "User-Agent": UA },
    });
    if (res.ok) return true;
    // Alguns proxies de thumbnail recusam HEAD mas respondem GET
    const resGet = await fetch(url, {
      method: "GET",
      headers: { "User-Agent": UA, Range: "bytes=0-1023" },
    });
    return resGet.ok || resGet.status === 206;
  } catch {
    return false;
  }
}

async function main() {
  const resolved = new Map();
  // 1. Consulta em lotes de 25 títulos (apenas 3 requisições HTTP para 75 entradas!)
  const batchSize = 25;
  for (let i = 0; i < ENTRIES.length; i += batchSize) {
    const chunk = ENTRIES.slice(i, i + batchSize);
    const batchMap = await queryBatchTitles(chunk.map((e) => e.file));
    for (const entry of chunk) {
      const hit = batchMap.get(entry.file);
      if (hit) resolved.set(entry.key, hit);
    }
    await sleep(300);
  }
  console.log(`[media] Lote inicial resolveu ${resolved.size}/${ENTRIES.length} títulos diretos.`);

  // 2. Fallback por busca oficial Commons para quaisquer títulos que tenham outro nome exato
  for (const entry of ENTRIES) {
    if (resolved.has(entry.key)) continue;
    try {
      const hit = await searchFallback(entry.fallbackQuery);
      if (hit) {
        resolved.set(entry.key, hit);
        console.log(`  [fallback ok] ${entry.key} -> ${hit.title}`);
      } else {
        console.warn(`  [fallback MISS] ${entry.key}`);
      }
    } catch (err) {
      console.warn(`  [fallback ERR] ${entry.key}: ${err.message}`);
    }
    await sleep(220);
  }

  // 3. Verifica HTTP 200 em lote controlado (concorrência 4) para garantir ZERO imagens quebradas
  let verifiedCount = 0;
  const catalog = {};
  for (let i = 0; i < ENTRIES.length; i += 4) {
    const slice = ENTRIES.slice(i, i + 4);
    await Promise.all(
      slice.map(async (entry) => {
        const hit = resolved.get(entry.key);
        let ok = false;
        if (hit?.imageUrl) {
          ok = await verifyHttp200(hit.imageUrl);
          if (!ok) {
            // Tenta busca alternativa se o URL falhou
            const retry = await searchFallback(entry.fallbackQuery).catch(() => null);
            if (retry?.imageUrl && (await verifyHttp200(retry.imageUrl))) {
              resolved.set(entry.key, retry);
              ok = true;
            }
          }
        }
        const finalHit = resolved.get(entry.key);
        if (ok && finalHit) verifiedCount++;
        const creditParts = [finalHit?.artist, finalHit?.license || "Wikimedia Commons"].filter(Boolean);
        catalog[entry.key] = {
          kind: entry.kind,
          title: entry.title,
          subtitle: entry.subtitle,
          imageUrl: ok && finalHit ? finalHit.imageUrl : "",
          credit: creditParts.join(" · ") || "Wikimedia Commons",
          sourceUrl: finalHit?.sourceUrl || "https://commons.wikimedia.org/",
          visualKeyPoints: entry.points,
        };
      }),
    );
    await sleep(180);
  }

  const tsContent = `// Gerado automaticamente por site/scripts/verify-visual-media.mjs (URLs verificadas HTTP 200 na Wikimedia Commons)
export type VerifiedMediaPlate = {
  kind: "historia" | "geografia" | "artes";
  title: string;
  subtitle: string;
  imageUrl: string;
  credit: string;
  sourceUrl: string;
  visualKeyPoints: readonly string[];
};

export const VERIFIED_MEDIA_CATALOG: Record<string, VerifiedMediaPlate> = ${JSON.stringify(catalog, null, 2)};
`;

  fs.writeFileSync(OUT_FILE, tsContent, "utf8");
  console.log(
    `[media] Catálogo salvo em verified-media-catalog.ts: ${verifiedCount}/${ENTRIES.length} imagens verificadas HTTP 200!`,
  );
  const missing = Object.entries(catalog)
    .filter(([, v]) => !v.imageUrl)
    .map(([k]) => k);
  if (missing.length > 0) {
    console.warn(`[media] Faltantes (${missing.length}): ${missing.join(", ")}`);
  }
}

main().catch((err) => {
  console.error("[media] ERRO:", err);
  process.exit(1);
});
