const pages = [
`# Lei dos senos e dos cossenos

## Triângulos sem ângulo reto

Considere um triângulo ABC e a convenção usual: a é o lado oposto ao ângulo A, b oposto a B e c oposto a C. Os ângulos internos somam 180°. As leis dos senos e dos cossenos resolvem triângulos oblíquos, mas não dispensam conferir se os dados determinam um triângulo possível.

A lei dos senos relaciona cada lado ao seno do ângulo oposto. Uma justificativa geométrica é traçar uma altura: a área pode ser escrita como metade de dois lados vezes o seno do ângulo compreendido; igualando as expressões, obtêm-se razões proporcionais. Também vale a relação com o diâmetro da circunferência circunscrita.

Fórmula: a/sen A = b/sen B = c/sen C = 2R.
Variáveis e aplicação: a,b,c são comprimentos; A,B,C são seus ângulos opostos; R é o raio da circunferência que passa pelos três vértices. Use sobretudo nos casos lado–ângulo oposto conhecido, com outro par lado/ângulo em falta. Ângulos podem ser graus ou radianos, desde que calculadora e cálculo usem a mesma unidade.

**Exemplo resolvido.** Em um triângulo, A=30°, B=45° e a=8 cm. Então C=180°−30°−45°=105°. Pela lei dos senos, b/sen45°=8/sen30°; logo b=8·(√2/2)/(1/2)=8√2≈11,31 cm. O lado maior oposto a 105° deve ser maior que b e a, conferindo a plausibilidade.

**Exercício respondido.** A=40°, C=75° e c=12 m. Determine B e a. B=65°. Pela lei dos senos, a=12·sen40°/sen75°≈7,96 m. O lado a é menor que c porque 40°<75°.

## Caso ambíguo SSA

Com dois lados e um ângulo não compreendido entre eles (SSA), a lei dos senos pode gerar duas soluções: se sen B=q, o ângulo pode ser B ou 180°−B. A segunda possibilidade só serve se A+B<180°. Em vez de escolher uma raiz sem pensar, desenhe ou verifique a soma angular e os comprimentos.

**Exemplo resolvido.** A=30°, a=7 e b=10. A lei dá sen B=(b sen A)/a=10·0,5/7=5/7. Portanto B≈45,6° ou 134,4°. Ambos cabem com A=30° (as somas são menores que 180°), então existem dois triângulos. Os terceiros ângulos são aproximadamente 104,4° e 15,6°.

**Exercício respondido.** A=30°, a=5 e b=12. sen B=12·sen30°/5=1,2, impossível pois seno não excede 1. Não existe triângulo com esses dados.

## Lei dos cossenos

A lei dos cossenos generaliza Pitágoras. Para calcular um lado, são úteis dois lados e o ângulo compreendido (SAS); para calcular um ângulo, são úteis os três lados (SSS). O ângulo isolado é determinado por seu cosseno entre −1 e 1 e, como ângulo interno, fica entre 0° e 180°.

Fórmula: c²=a²+b²−2ab cos C; analogamente a²=b²+c²−2bc cos A e b²=a²+c²−2ac cos B.
Variáveis e aplicação: cada ângulo aparece entre os lados que o formam; o lado calculado é oposto a esse ângulo. Se C=90°, cos C=0 e recupera-se Pitágoras. Medidas lineares devem estar na mesma unidade.

**Exemplo resolvido.** Dois lados medem 5 cm e 7 cm e o ângulo entre eles é 60°. O lado oposto a esse ângulo mede c²=25+49−70·cos60°=39; então c=√39≈6,24 cm. Como o ângulo é menor que 90°, o lado oposto fica abaixo do valor que teria com ângulo reto (√74).

**Exercício respondido.** Lados 6, 8 e 10 cm formam ângulo C oposto ao lado 10. cos C=(6²+8²−10²)/(2·6·8)=0; C=90°. É o caso pitagórico.

## Área, escolha da lei e checagem

As informações do enunciado orientam a escolha: ASA/AAS normalmente permite lei dos senos após achar o terceiro ângulo; SAS pede lei dos cossenos; SSS também começa pelos cossenos; SSA requer examinar ambiguidade. Em medições, uma pequena imprecisão angular pode repercutir bastante no lado calculado, especialmente perto de casos degenerados. Arredonde só no resultado final.

Fórmula: K=(1/2)ab sen C=(1/2)bc sen A=(1/2)ca sen B.
Variáveis e aplicação: K é a área; os lados a e b formam o ângulo incluído C. Use quando dois lados e o ângulo entre eles forem conhecidos. O seno é positivo para ângulos internos entre 0° e 180°.

**Exemplo resolvido.** Dois lados medem 9 m e 12 m e formam ângulo de 30°. K=(1/2)·9·12·sen30°=27 m². Verifique que foi usado o ângulo entre os lados dados.

**Exercício respondido.** a=10 cm, b=13 cm e C=120°. K=65·sen120°=65·√3/2≈56,3 cm². A área continua positiva porque sen120°>0.

## História e obras

OBRA: Almagesto — Cláudio Ptolomeu
Resumo: Tratado astronômico que organizou métodos de cordas e relações geométricas para calcular posições no céu. Sua tabela de cordas sustenta uma prática antiga de solução de problemas que hoje expressamos por funções trigonométricas. O texto é pertinente como marco da história das ferramentas usadas na astronomia, sem atribuir-lhe a notação moderna das leis escolares.

OBRA: Elementos — Euclides
Resumo: Os livros de geometria dos Elementos sistematizam propriedades de triângulos, círculos e proporções que formam o contexto geométrico das demonstrações trigonométricas. A apresentação axiomática e dedutiva não é um manual de trigonometria moderna; sua relevância está na estrutura de prova e nos resultados geométricos mobilizados para compreender relações entre lados e ângulos.

## Quadro de revisão

| Lei / ferramenta | Fórmula | Dados típicos |
|---|---|---|
| Senos | a/senA=b/senB=c/senC | ASA, AAS e SSA (examinar duas soluções) |
| Cossenos | c²=a²+b²−2ab cosC | SAS ou SSS |
| Ângulos internos | A+B+C=180° | Encontrar ângulo restante |
| Área | K=(1/2)ab senC | Dois lados e ângulo incluído |
| Circunferência circunscrita | a/senA=2R | Ligar lado oposto e raio circunscrito |

Antes de aceitar a resposta, confira desigualdade triangular, soma angular, domínio do seno/cosseno, unidade e coerência entre ângulo e lado oposto.`
];
const credits = "OpenStax, Precalculus 2e, seção 8.1 Non-right Triangles: Law of Sines, https://openstax.org/books/precalculus-2e/pages/8-1-non-right-triangles-law-of-sines e seção 8.2 Non-right Triangles: Law of Cosines, https://openstax.org/books/precalculus-2e/pages/8-2-non-right-triangles-law-of-cosines (CC BY 4.0; consulta em 2026-11-10); MacTutor History of Mathematics, Trigonometric functions, https://mathshistory.st-andrews.ac.uk/HistTopics/Trigonometric_functions/ (consulta em 2026-11-10); Wikipédia, Lei dos senos, https://pt.wikipedia.org/wiki/Lei_dos_senos (consulta em 2026-11-10); Wikipédia, Trigonometria, https://pt.wikipedia.org/wiki/Trigonometria (consulta em 2026-11-10). Síntese autoral.";
export default { pages, credits };
