const pages = [
`# Demografia

## População como processo espacial

Demografia estuda o tamanho, a composição e a distribuição das populações, bem como as mudanças produzidas por nascimentos, mortes e deslocamentos. Geografia da população pergunta também onde esses processos ocorrem, como se relacionam com trabalho, políticas públicas, ambiente e desigualdades. Uma média nacional pode esconder diferenças entre regiões, campo e cidade, grupos sociais e gerações.

O crescimento absoluto é a diferença entre população final e inicial; a taxa de crescimento compara essa diferença ao tamanho inicial e ao intervalo. O crescimento vegetativo (ou natural) resulta de nascimentos menos óbitos; o saldo migratório, de imigrações menos emigrações. Em conjunto, explicam a variação demográfica. Não se deve confundir população numerosa com densidade elevada: densidade é população dividida pela área, e pode ocultar concentrações em poucos núcleos.

**Exemplo resolvido.** Um município passa de 80 mil para 84 mil habitantes em cinco anos. O acréscimo absoluto é 4 mil; a taxa acumulada é 4.000/80.000 = 5%. A média simples anual desse período seria 1%, mas a taxa composta é ligeiramente menor que 1% ao ano: não se deve tratar crescimento composto como adição linear.

**Exercício respondido.** Uma região tem 600 mil habitantes, 18 mil nascimentos e 6 mil mortes no ano. Sem considerar migração, qual a variação? Nascimentos menos mortes = 12 mil, ou crescimento vegetativo de 2% no ano (12.000/600.000). Se o saldo migratório for −3 mil, o crescimento total cai para 9 mil.

## Transição demográfica e estrutura etária

A transição demográfica descreve a passagem histórica de um regime de natalidade e mortalidade altas para outro de taxas baixas. Em uma etapa inicial, melhorias sanitárias e alimentares reduzem a mortalidade enquanto a natalidade permanece alta, acelerando o crescimento. Mais tarde, urbanização, escolarização, acesso a contraceptivos, mudanças no trabalho e decisões familiares reduzem a fecundidade. O ritmo e a sequência variam entre países e grupos; o modelo é uma ferramenta interpretativa, não uma lei que todas as sociedades repetem da mesma forma.

A pirâmide etária cruza faixas de idade e sexo. Base larga costuma indicar elevada proporção de crianças; estreitamento da base e alargamento do topo sinalizam envelhecimento, que exige adaptação de previdência, saúde, acessibilidade e cuidado. A razão de dependência compara grupos convencionalmente considerados dependentes aos grupos em idade ativa, mas não mede dependência econômica real: pessoas idosas podem trabalhar e jovens podem sustentar famílias.

No Censo 2022, o Brasil tinha 203.080.756 residentes; a idade mediana chegou a 35 anos, ante 29 em 2010. Pessoas com 65 anos ou mais eram 10,9% da população, comparadas a 7,4% em 2010. Esses dados descrevem a data de referência censitária, não uma contagem atualizada para 2026. A transição cria oportunidades quando cresce a parcela em idade ativa, mas o chamado bônus demográfico depende de emprego, educação e saúde; não é um ganho automático.

**Exercício respondido.** Uma pirâmide tem base estreita, faixas adultas numerosas e topo crescente. A interpretação mais adequada é envelhecimento e fecundidade reduzida. Não é possível deduzir, só pela forma, renda, qualidade de vida ou desigualdade: esses fatores exigem outros indicadores.

## Indicadores, limites e obras

Taxa de natalidade e mortalidade relacionam eventos a mil habitantes no período. Fecundidade total estima filhos por mulher ao longo da vida reprodutiva segundo taxas observadas; expectativa de vida ao nascer sintetiza condições de mortalidade, não prevê a vida de uma pessoa específica. Mortalidade infantil é sensível a saneamento, pré-natal, renda e acesso a serviços. Indicadores dependem de definições, cobertura e período; comparar localidades exige conferir se métodos e populações de referência são compatíveis.

OBRA: Ensaio sobre o princípio da população — Thomas Robert Malthus
Resumo: Ensaio de economia política que contrapõe tendências de crescimento populacional e oferta de alimentos e discute freios à população. É referência histórica para o debate, mas sua formulação não deve ser tomada como previsão inevitável: tecnologia, distribuição, consumo, políticas e limites ecológicos também moldam a produção e o acesso a alimentos.

OBRA: A bomba populacional (The Population Bomb) — Paul R. Ehrlich, com contribuição de Anne H. Ehrlich
Resumo: Livro de intervenção ambiental dos anos 1960 que popularizou preocupações neomalthusianas sobre crescimento rápido e recursos. Embora a edição tenha saído em nome de Paul R. Ehrlich, o casal escreveu o primeiro rascunho em conjunto; a decisão editorial atribuiu a autoria impressa apenas a Paul. Sua importância está no debate que provocou; projeções e previsões específicas devem ser lidas criticamente à luz de mudanças tecnológicas, demográficas e políticas posteriores.

**Exercício respondido.** A mortalidade infantil caiu, mas a expectativa de vida também caiu no mesmo ano? Pode acontecer se a mortalidade aumentar em outras idades ou se os indicadores se referirem a universos/períodos distintos. Não se infere causalidade de um indicador isolado: confira definições, cobertura e composição etária.
`
];
const credits = "IBGE, Censo Demográfico 2022: População por idade e sexo, https://www.ibge.gov.br/estatisticas/sociais/populacao/22827-censo-demografico-2022.html (consulta em 2026-11-10); IBGE Educa, Pirâmide etária, https://educa.ibge.gov.br/jovens/conheca-o-brasil/populacao/18318-piramide-etaria.html (consulta em 2026-11-10); Wikipédia, Demografia e Transição demográfica (visão introdutória dos conceitos), https://pt.wikipedia.org/wiki/Demografia e https://pt.wikipedia.org/wiki/Transi%C3%A7%C3%A3o_demogr%C3%A1fica (consulta em 2026-11-10); Malthus, An Essay on the Principle of Population (1798), primeira edição digital da Online Library of Liberty, https://oll.libertyfund.org/titles/malthus-an-essay-on-the-principle-of-population-1798-1st-ed (consulta em 2026-11-10); Ehrlich, The Population Bomb (1968), registro bibliográfico WorldCat, https://search.worldcat.org/title/population-bomb/oclc/745563276 (consulta em 2026-11-10); Smithsonian Magazine, The Book That Incited a Worldwide Fear of Overpopulation (contexto editorial e contribuição de Anne Ehrlich), https://www.smithsonianmag.com/innovation/book-incited-worldwide-fear-overpopulation-180967499/ (consulta em 2026-11-10). Síntese autoral.";
export default { pages, credits };
