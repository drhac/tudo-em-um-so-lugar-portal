const pages = [
`# Identidades e equações trigonométricas

## Igualdades que valem para todos os ângulos

Uma identidade é verdadeira em todo o domínio em que seus dois lados estão definidos. A identidade fundamental vem da equação do círculo unitário x²+y²=1. Tangente e secante exigem cos θ≠0; cotangente e cossecante exigem sen θ≠0. Ao manipular expressões, mantenha essas restrições: dividir por uma expressão que pode valer zero pode eliminar soluções ou introduzir valores inválidos.

Fórmula: sen²θ + cos²θ = 1; 1 + tan²θ = sec²θ; 1 + cot²θ = cossec²θ.
Variáveis e aplicação: θ é qualquer ângulo em que a expressão esteja definida; secθ=1/cosθ, cossecθ=1/senθ e cotθ=cosθ/senθ. A segunda e terceira relações resultam da primeira dividindo por cos²θ ou sen²θ, respectivamente, sob condição de denominador não nulo.

**Exemplo resolvido.** Simplifique (1−cos²x)/sen x. Pela identidade, 1−cos²x=sen²x. Se sen x≠0, o quociente é sen x. O domínio original excluía os múltiplos de π, portanto a simplificação não autoriza recolocá-los.

**Exercício respondido.** Se tan θ=3/4 e θ está no quadrante III, determine seno e cosseno. A razão 3/4 corresponde a catetos proporcionais 3 e 4, hipotenusa 5; no III ambos seno e cosseno são negativos: senθ=−3/5 e cosθ=−4/5. O quociente permanece positivo.

## Identidades de soma e ângulo duplo

As fórmulas de soma e diferença permitem calcular razões de ângulos compostos e transformar expressões. É essencial usar parênteses: sen(a+b) não é sen a + sen b. Ângulos podem estar em graus ou radianos se a unidade for usada consistentemente.

Fórmula: sen(a±b)=sen a cos b ± cos a sen b; cos(a±b)=cos a cos b ∓ sen a sen b.
Variáveis e aplicação: a e b são ângulos. Para o seno, o sinal interno acompanha o operador; para o cosseno, o sinal é invertido. Use-as para obter ângulos notáveis compostos e demonstrar identidades.

Fórmula: sen 2a=2 sen a cos a; cos 2a=cos²a−sen²a=1−2sen²a=2cos²a−1.
Variáveis e aplicação: a é um ângulo. As três formas do cosseno do dobro são equivalentes; escolha a que contém a razão conhecida.

**Exemplo resolvido.** Calcule sen75°=sen(45°+30°). Substituindo: (√2/2)(√3/2)+(√2/2)(1/2)=(√6+√2)/4.

**Exercício respondido.** Se cos a=3/5 e a está no primeiro quadrante, calcule cos2a. Pela forma 2cos²a−1, cos2a=2(9/25)−1=−7/25.

## Resolver equações no intervalo

Equação trigonométrica pede os ângulos que satisfazem uma igualdade, com um domínio especificado. A solução depende de periodicidade: a equação sen x=1/2 tem infinitas soluções reais, mas apenas duas em uma volta, salvo coincidência nos extremos. Comece isolando a função, determine o ângulo de referência, use sinais e quadrantes e aplique o período.

Fórmula: sen x=sen α ⇒ x=α+360°k ou x=180°−α+360°k; cos x=cos α ⇒ x=±α+360°k; tan x=tan α ⇒ x=α+180°k, k∈ℤ.
Variáveis e aplicação: formas em graus; em radianos troque 360° por 2π e 180° por π. As famílias pressupõem α como ângulo que satisfaz a razão e respeitam o domínio da função.

**Exemplo resolvido.** Resolva 2cos x−1=0 em 0°≤x<360°. Então cos x=1/2. O cosseno é positivo nos quadrantes I e IV, referência 60°; x=60° ou 300°.

**Exercício respondido.** Resolva sen x=−√2/2 em 0°≤x<360°. Referência 45°; seno negativo nos quadrantes III e IV, logo x=225° e 315°.

## Equações que viram polinômios

Quando seno e cosseno aparecem juntos, pode-se substituir uma razão usando a identidade ou fatorar. Verifique as soluções na equação original e no domínio. A substituição u=sen x, por exemplo, impõe −1≤u≤1; raízes fora desse intervalo não representam ângulos.

**Exemplo resolvido.** Resolva 2sen²x−sen x−1=0 em 0°≤x<360°. Fatorando (2sen x+1)(sen x−1)=0. Assim sen x=−1/2 ou sen x=1. No intervalo: x=210°, 330° ou 90°.

**Exercício respondido.** Resolva tan x=1 em 0°≤x<360°. A tangente é positiva nos quadrantes I e III, referência 45°; soluções: 45° e 225°. Os pontos 90° e 270° não pertencem ao domínio.

## Quadro de revisão

| Ferramenta | Fórmula | Uso / restrição |
|---|---|---|
| Fundamental | sen²x+cos²x=1 | Relacionar seno e cosseno |
| Tangente | tanx=senx/cosx | cosx≠0 |
| Soma | sen(a+b)=sen a cos b+cos a sen b | Ângulos compostos |
| Cosseno da soma | cos(a+b)=cos a cos b−sen a sen b | Ângulos compostos |
| Dobro | sen2a=2sen a cos a | Transformar produto |
| Períodos | seno/cosseno 360°; tangente 180° | Escrever famílias de soluções |
| Equação do seno | x=α ou 180°−α (mod 360°) | Filtrar pelos quadrantes e intervalo |

Confira domínio, intervalo pedido e unidade angular antes de encerrar.`
];
const credits = "OpenStax, Precalculus 2e, seção 7.2 Sum and Difference Identities e seção 7.5 Solving Trigonometric Equations, https://openstax.org/books/precalculus-2e/pages/7-2-sum-and-difference-identities e https://openstax.org/books/precalculus-2e/pages/7-5-solving-trigonometric-equations (CC BY 4.0; consulta em 2026-11-10); OpenStax, Basic Functions and Identities, https://openstax.org/books/precalculus-2e/pages/a-basic-functions-and-identities (CC BY 4.0; consulta em 2026-11-10); Wikipédia, Lista de identidades trigonométricas, https://pt.wikipedia.org/wiki/Lista_de_identidades_trigonom%C3%A9tricas (consulta em 2026-11-10). Síntese autoral.";
export default { pages, credits };
