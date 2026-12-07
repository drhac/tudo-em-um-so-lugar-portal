const pages = [
`# Ciclo trigonométrico

## Do triângulo ao círculo

O triângulo retângulo define seno e cosseno apenas para ângulos agudos. Para tratar qualquer ângulo real, representa-se o ângulo orientado a partir do eixo x positivo no círculo unitário, de raio 1 e centro na origem. O ponto final do arco tem coordenadas (cos θ, sen θ): o cosseno é a coordenada horizontal e o seno, a vertical. A tangente é sen θ/cos θ, quando cos θ ≠ 0.

Fórmula: ponto associado a θ = (cos θ, sen θ); cos² θ + sen² θ = 1; tan θ = sen θ/cos θ.
Variáveis e aplicação: θ pode ser medido em graus ou radianos, mas deve-se manter uma unidade coerente. O raio unitário torna as coordenadas iguais às razões trigonométricas. Tangente não está definida para θ = 90° + k·180°.

Um giro anti-horário é positivo e horário, negativo. Ângulos que diferem por voltas completas terminam no mesmo ponto. Um radiano corresponde a um arco cujo comprimento é igual ao raio; uma volta mede 2π rad ou 360°.

Fórmula: θ(rad) = θ(graus)·π/180; θ(graus) = θ(rad)·180/π; s = rθ (θ em radianos).
Variáveis e aplicação: s é o comprimento do arco e r é o raio, nas mesmas unidades. A relação s=rθ só usa θ em radianos; para uma volta completa, s=2πr.

## Quadrantes, sinais e ângulos de referência

No primeiro quadrante, seno e cosseno são positivos; no segundo, seno positivo e cosseno negativo; no terceiro, ambos negativos; no quarto, seno negativo e cosseno positivo. A tangente, quociente, é positiva nos quadrantes I e III e negativa em II e IV. Isso permite identificar erros sem calculadora.

O ângulo de referência é o menor ângulo positivo entre o lado final e o eixo x. Para usar ângulos notáveis, conserve o valor absoluto da razão e recupere o sinal pelo quadrante. Por exemplo, 150° tem referência 30° e está no quadrante II; logo sen150°=1/2 e cos150°=−√3/2.

Fórmula: sen(θ+360°k)=sen θ; cos(θ+360°k)=cos θ; tan(θ+180°k)=tan θ, para k inteiro e tangente definida.
Variáveis e aplicação: k conta voltas inteiras. Seno e cosseno têm período 360° (2π); tangente tem período 180° (π). Use a periodicidade para reduzir arcos grandes sem alterar o valor.

**Exemplo resolvido.** Calcule cos(−210°). Somar 360° dá 150°. Como 150°=180°−30°, no quadrante II o cosseno é negativo: cos(−210°)=cos150°=−cos30°=−√3/2.

**Exercício respondido.** Determine sen(750°) e tan(750°). Subtraia 720°: ambas reduzem a 30°. Assim, sen750°=1/2 e tan750°=√3/3.

## Simetrias e navegação pelo círculo

Reflexões no eixo x trocam o sinal do seno, mas preservam o cosseno; reflexões no eixo y preservam o seno e trocam o sinal do cosseno. A simetria central muda o sinal das duas coordenadas. Essas relações são instrumentos de redução, mas não dispensam localizar o quadrante.

Fórmula: sen(−θ)=−sen θ; cos(−θ)=cos θ; sen(180°−θ)=sen θ; cos(180°−θ)=−cos θ.
Variáveis e aplicação: valem para todo θ. Use para converter um ângulo em outro equivalente ou simétrico e determinar sinais e valores.

**Exemplo resolvido.** Sabendo que sen θ=3/5 e θ está no quadrante II, ache cos θ e tan θ. Da identidade, cos²θ=1−9/25=16/25. No quadrante II o cosseno é negativo, então cosθ=−4/5. Logo tanθ=(3/5)/(−4/5)=−3/4.

**Exercício respondido.** Um arco de 5π/6 rad está em qual quadrante e quais os sinais? Como π/2<5π/6<π, está no II: seno positivo, cosseno negativo e tangente negativa. Sua referência é π/6.

## História e obras

OBRA: Almagesto — Cláudio Ptolomeu
Resumo: Compêndio astronômico que emprega uma tabela de cordas para relacionar arcos e segmentos de uma circunferência e calcular posições celestes. O método antecede a definição moderna no círculo unitário, mas evidencia a necessidade de sistematizar sinais, arcos e medidas angulares.

OBRA: Aryabhatiya — Aryabhata
Resumo: Texto conciso em versos sobre matemática e astronomia, com tabela de meias-cordas que se relaciona ao seno. A obra representa uma tradição de cálculo astronômico distinta e fundamental para a transmissão histórica de técnicas trigonométricas; não usa a linguagem cartesiana moderna.

## Quadro de revisão

| Item | Fórmula | Uso |
|---|---|---|
| Coordenadas | (cos θ, sen θ) | Ler seno e cosseno no círculo unitário |
| Identidade | cos²θ + sen²θ = 1 | Determinar uma razão conhecendo a outra |
| Conversão | rad = graus·π/180 | Alternar graus e radianos |
| Arco | s=rθ | Comprimento de arco com θ em radianos |
| Período | seno/cosseno: 2π; tangente: π | Reduzir ângulos coterminais |
| Tangente | tanθ=senθ/cosθ | Razão definida quando cosθ ≠ 0 |

Sinais: I (+,+), II (+,−), III (−,−), IV (−,+), na ordem (seno,cosseno).` 
];
const credits = "OpenStax, Precalculus 2e, seção 5.2 Unit Circle: Sine and Cosine Functions, https://openstax.org/books/precalculus-2e/pages/5-2-unit-circle-sine-and-cosine-functions (CC BY 4.0; consulta em 2026-11-10); MacTutor History of Mathematics, Trigonometric functions, https://mathshistory.st-andrews.ac.uk/HistTopics/Trigonometric_functions/ (consulta em 2026-11-10); Wikipédia, Trigonometria, https://pt.wikipedia.org/wiki/Trigonometria (consulta em 2026-11-10). Síntese autoral.";
export default { pages, credits };
