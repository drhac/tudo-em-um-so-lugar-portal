const pages = [
`# Razões trigonométricas

## Medir o que não se alcança

Trigonometria relaciona ângulos e comprimentos. Em um triângulo retângulo, escolher um ângulo agudo fixa os papéis dos lados: a **hipotenusa** fica oposta ao ângulo reto; o **cateto oposto** fica diante do ângulo escolhido; e o **cateto adjacente** toca esse ângulo e não é a hipotenusa. Seno, cosseno e tangente são razões entre comprimentos, por isso não têm unidade e dependem do ângulo, não do tamanho do triângulo.

Triângulos retângulos com um mesmo ângulo agudo são semelhantes. Assim, suas razões correspondentes coincidem: é isso que permite usar uma tabela ou calculadora em figuras de escalas diferentes. Nomeie o ângulo antes de identificar os catetos; o lado oposto e o adjacente mudam quando se escolhe outro ângulo.

Fórmula: seno = cateto oposto/hipotenusa; cosseno = cateto adjacente/hipotenusa; tangente = cateto oposto/cateto adjacente.
Variáveis e aplicação: θ é um ângulo agudo do triângulo; os lados são comprimentos na mesma unidade. Use seno quando oposto e hipotenusa aparecem, cosseno quando adjacente e hipotenusa aparecem, e tangente quando os dois catetos aparecem. A tangente não existe em 90°, pois seu denominador, o cateto adjacente ao ângulo, seria zero.

## Ângulos notáveis e escolha da razão

Os valores de 30°, 45° e 60° podem ser obtidos em triângulos especiais. Ao dividir um equilátero de lado 2 pela altura, surgem hipotenusa 2, cateto menor 1 e altura √3; no triângulo isósceles retângulo de hipotenusa √2, os catetos medem 1.

Fórmula: para 30°, 45°, 60°, respectivamente, seno = 1/2, √2/2, √3/2; cosseno = √3/2, √2/2, 1/2; tangente = √3/3, 1, √3.
Variáveis e aplicação: os ângulos estão em graus. Para outro ângulo, use calculadora no modo angular adequado ou ciclo trigonométrico; confira se o resultado faz sentido (para agudo, seno e cosseno são positivos e menores que 1).

**Exemplo resolvido.** Uma rampa sobe 1,2 m ao longo de 5 m de comprimento. Seja θ a inclinação em relação ao chão. A rampa é a hipotenusa e a elevação é o cateto oposto: sen θ = 1,2/5 = 0,24, então θ ≈ 13,9°. Se a pergunta fosse o avanço horizontal, primeiro poderíamos calcular x = √(5² − 1,2²) = √23,56 ≈ 4,85 m. Não se deve confundir comprimento da rampa com distância horizontal.

**Exercício respondido.** Uma escada de 6 m faz 60° com o chão. Qual altura alcança? h = 6 sen 60° = 3√3 ≈ 5,20 m. A parede e a escada formam um triângulo retângulo, e a escada é a hipotenusa.

## Modelagem e limitações

Em problemas de altura e distância, o desenho precisa explicitar horizontal, vertical e linha de visada. Se o observador está acima do solo ou há um obstáculo, inclua essa altura na relação final. Em medições reais, arredondamento, terreno irregular e erro angular alteram a estimativa; apresente unidades e precisão compatível com os dados. A trigonometria fornece um modelo geométrico, não corrige dados de campo ruins.

**Exemplo resolvido.** De um ponto a 24 m da base de uma torre, o ângulo de elevação ao topo é 35°. Admitindo terreno plano e instrumento ao nível do solo, tan 35° = h/24; logo h = 24 tan 35° ≈ 16,8 m. Se o instrumento estivesse a 1,5 m do chão, a altura total seria aproximadamente 16,8 + 1,5 = 18,3 m.

**Exercício respondido.** Uma árvore projeta sombra de 8 m quando o Sol forma ângulo de elevação de 40°. Estime a altura. tan 40° = h/8, então h ≈ 8 × 0,8391 = 6,71 m. A resposta pressupõe terreno horizontal e raios solares paralelos.

## Obras e percurso histórico

OBRA: Almagesto — Cláudio Ptolomeu
Resumo: Tratado astronômico grego do século II que organiza modelos matemáticos para descrever movimentos celestes. A trigonometria aparece sobretudo por meio de cordas de arcos e tabelas, ferramenta para cálculos astronômicos; não se trata ainda da notação moderna de seno e cosseno. O contexto mostra por que tabelas de razões entre lados eram úteis para medir ângulos e posições no céu.

OBRA: Aryabhatiya — Aryabhata
Resumo: No Aryabhatiya, composto por versos matemáticos e astronômicos, Aryabhata apresenta procedimentos e tabela de meias-cordas, relacionada ao seno moderno. A transmissão e transformação de técnicas entre tradições indianas, persas, árabes e latinas foi gradual; não se deve atribuir a uma única pessoa a invenção de toda a trigonometria.

## Quadro de revisão

| Relação | Fórmula | Quando usar |
|---|---|---|
| Seno | oposto/hipotenusa | Conhece ou procura lado oposto e hipotenusa |
| Cosseno | adjacente/hipotenusa | Conhece ou procura lado adjacente e hipotenusa |
| Tangente | oposto/adjacente | Relaciona os dois catetos |
| Pitágoras | h² = o² + a² | Calcula um lado de triângulo retângulo |
| Altura por elevação | h = d tan θ | Visada e distância horizontal conhecidas |

Em todas as expressões, use lados na mesma unidade; converta graus/radianos corretamente na calculadora.`
];

const credits = "OpenStax, Precalculus 2e, seção 5.4 Right Triangle Trigonometry, https://openstax.org/books/precalculus-2e/pages/5-4-right-triangle-trigonometry (CC BY 4.0; consulta em 2026-11-10); MacTutor History of Mathematics, Trigonometric functions, https://mathshistory.st-andrews.ac.uk/HistTopics/Trigonometric_functions/ (consulta em 2026-11-10); Wikipédia, Trigonometria, https://pt.wikipedia.org/wiki/Trigonometria (consulta em 2026-11-10); Wikipédia, Seno e cosseno, https://pt.wikipedia.org/wiki/Seno_e_cosseno (consulta em 2026-11-10). Síntese autoral.";

export default { pages, credits };
