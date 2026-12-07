"use client";

import { useId, useState } from "react";

type Props = { slug: string; className?: string };
type Topic = { title: string; hint: string; control: string; min: number; max: number; initial: number; step?: number };

const topics: Record<string, Topic> = {
  "populacao-e-amostra": { title: "Amostra e população", hint: "A população ilustrada tem 100 pessoas; cada ponto colorido representa uma pessoa incluída na amostra.", control: "Tamanho da amostra", min: 10, max: 100, initial: 40, step: 10 },
  "variaveis-e-tabelas": { title: "Distribuição de frequências", hint: "Ajuste a frequência da categoria A; a categoria B completa o total de 20 observações.", control: "Frequência de A", min: 0, max: 20, initial: 8 },
  "medidas-de-tendencia-central": { title: "Média, mediana e moda", hint: "Altere a última observação. A média reage ao valor extremo; mediana e moda podem permanecer estáveis.", control: "Último valor (x)", min: 1, max: 30, initial: 8 },
  "medidas-de-dispersao": { title: "Dispersão dos dados", hint: "Os dados são 2, 4, 4, 6 e x. Variância e desvio padrão são calculados como população (divisor n).", control: "Último valor (x)", min: 0, max: 20, initial: 4 },
  "graficos-e-leitura-de-dados": { title: "Barras e escalas", hint: "A barra representa 40 respostas. A escala do eixo inicia em zero para não exagerar diferenças.", control: "Respostas na categoria", min: 5, max: 40, initial: 24 },
  "analise-combinatoria": { title: "Princípio multiplicativo", hint: "Monte um código com 3 algarismos distintos, escolhidos entre 0 e 9. A ordem importa.", control: "Algarismos disponíveis", min: 3, max: 10, initial: 6 },
  "probabilidade-classica": { title: "Probabilidade em um dado", hint: "Considere um dado honesto de seis faces e o evento de sair um resultado até o valor escolhido.", control: "Faces favoráveis", min: 1, max: 6, initial: 2 },
  "probabilidade-condicional": { title: "Probabilidade condicional", hint: "Em um grupo de 20 pessoas, 12 estudam inglês e 8 estudam espanhol. Ajuste quantas estudam ambos (entre 0 e 8).", control: "Pessoas em ambos", min: 0, max: 8, initial: 5 },
  "distribuicoes-e-esperanca": { title: "Distribuição binomial", hint: "Número de acertos em 5 tentativas independentes, cada uma com chance de sucesso p.", control: "Chance de sucesso p (%)", min: 10, max: 90, initial: 50 },
  "amostragem-e-vies": { title: "Margem de erro amostral", hint: "Aproximação para proporção perto de 50%, confiança de 95% (z=1,96), amostra aleatória simples.", control: "Tamanho da amostra n", min: 25, max: 400, initial: 100, step: 25 },
  "intervalo-de-confianca": { title: "Intervalo de confiança", hint: "Estimativa de 52% com margem de erro aproximada de 8 pontos percentuais. Ajuste a margem.", control: "Margem de erro (p.p.)", min: 2, max: 20, initial: 8 },
  "correlacao-e-regressao": { title: "Correlação e reta de ajuste", hint: "Pontos didáticos com tendência positiva. Ajuste a força da associação; correlação não prova causalidade.", control: "Força da tendência (%)", min: 0, max: 100, initial: 70 },
  "interpretacao-critica-de-pesquisas": { title: "Percentual e denominador", hint: "A mesma taxa pode parecer diferente conforme o denominador. Compare a contagem com o percentual.", control: "Respostas favoráveis", min: 0, max: 100, initial: 32 },
};

const fmt = (n: number, digits = 1) => n.toLocaleString("pt-BR", { maximumFractionDigits: digits });

function Plot({ slug, value }: { slug: string; value: number }) {
  const accent = "var(--accent, #0ea5e9)";
  const axis = { stroke: "currentColor", strokeOpacity: .5, strokeWidth: 1.5 };
  if (["variaveis-e-tabelas", "graficos-e-leitura-de-dados", "interpretacao-critica-de-pesquisas"].includes(slug)) {
    const a = slug === "variaveis-e-tabelas" ? value / 20 * 130 : slug === "graficos-e-leitura-de-dados" ? value / 40 * 130 : value / 100 * 130;
    const b = slug === "variaveis-e-tabelas" ? 130 - a : 130 - a;
    return <svg viewBox="0 0 220 160" role="img" aria-label="Gráfico de barras comparativo" className="h-44 w-full max-w-sm text-text"><title>Comparação de frequências</title><path d="M35 15V130H205" fill="none" {...axis}/><rect x="65" y={130-a} width="42" height={a} rx="3" fill={accent}/><rect x="135" y={130-b} width="42" height={b} rx="3" fill="currentColor" opacity=".32"/><text x="66" y="148" fontSize="11" fill="currentColor">{slug === "variaveis-e-tabelas" ? "A" : "Favorável"}</text><text x="136" y="148" fontSize="11" fill="currentColor">{slug === "variaveis-e-tabelas" ? "B" : "Demais"}</text></svg>;
  }
  if (slug === "probabilidade-classica") {
    return <svg viewBox="0 0 220 160" role="img" aria-label={`${value} de seis faces são favoráveis`} className="h-44 w-full max-w-sm"><title>Faces de um dado</title>{Array.from({ length: 6 }, (_, i) => <g key={i}><rect x={25 + (i % 3) * 58} y={20 + Math.floor(i / 3) * 65} width="46" height="46" rx="8" fill={i < value ? accent : "var(--surface, #fff)"} stroke={accent} strokeWidth="2"/><text x={48 + (i % 3) * 58} y={49 + Math.floor(i / 3) * 65} textAnchor="middle" fontSize="18" fill={i < value ? "white" : accent}>{i + 1}</text></g>)}</svg>;
  }
  if (slug === "analise-combinatoria") {
    return <svg viewBox="0 0 360 170" role="img" aria-label={`Três posições: ${value}, ${value - 1} e ${value - 2} opções`} className="h-48 w-full max-w-md"><title>Escolhas sucessivas sem repetição</title>{[value, value - 1, value - 2].map((n, i) => { const x = 8 + i * 116; return <g key={i}><rect x={x} y="25" width="108" height="92" rx="12" fill="var(--surface, #111827)" stroke={accent} strokeWidth="2"/><text x={x + 54} y="57" textAnchor="middle" fontSize="14" fontWeight="600" fill="currentColor">Posição {i + 1}</text><text x={x + 54} y="86" textAnchor="middle" fontSize="16" fontWeight="700" fill={accent}>{n} opções</text></g>; })}<text x="180" y="148" textAnchor="middle" fontSize="13" fill="currentColor">ordem importa · sem repetição</text></svg>;
  }
  if (slug === "probabilidade-condicional") {
    return <svg viewBox="0 0 220 160" role="img" aria-label={`Diagrama de conjuntos: ${12 - value} só inglês, ${value} ambos, ${8 - value} só espanhol e ${value} nenhum`} className="h-44 w-full max-w-sm"><title>Partição do grupo segundo estudo de idiomas</title><circle cx="83" cy="73" r="47" fill={accent} fillOpacity=".15" stroke={accent} strokeWidth="2"/><circle cx="137" cy="73" r="47" fill="currentColor" fillOpacity=".08" stroke="currentColor" strokeOpacity=".65" strokeWidth="2"/><text x="46" y="68" textAnchor="middle" fontSize="11" fill="currentColor">Só inglês</text><text x="110" y="68" textAnchor="middle" fontSize="11" fill="currentColor">Ambos</text><text x="110" y="84" textAnchor="middle" fontSize="14" fill={accent}>{value}</text><text x="174" y="68" textAnchor="middle" fontSize="11" fill="currentColor">Só espanhol</text><text x="110" y="145" textAnchor="middle" fontSize="11" fill="currentColor">Nenhum: {value} · Grupo: 20</text></svg>;
  }
  if (slug === "correlacao-e-regressao") {
    const rho = value / 100;
    const xValues = [-3.5, -2.5, -1.5, -.5, .5, 1.5, 2.5, 3.5];
    const noise = [1, -1, -1, 1, 1, -1, -1, 1];
    const yValues = xValues.map((x, i) => rho * x + Math.sqrt(1 - rho * rho) * noise[i] * Math.sqrt(42 / 8));
    const meanY = yValues.reduce((a, b) => a + b, 0) / yValues.length;
    const meanX = xValues.reduce((a, b) => a + b, 0) / xValues.length;
    const slope = xValues.reduce((s, x, i) => s + (x - meanX) * (yValues[i] - meanY), 0) / xValues.reduce((s, x) => s + (x - meanX) ** 2, 0);
    const intercept = meanY - slope * meanX;
    const yCoord = (x: number) => 78 - (intercept + slope * x) * 13;
    const pts = xValues.map((x, i) => ({ x: 110 + x * 20, y: 78 - yValues[i] * 13 }));
    return <svg viewBox="0 0 220 160" role="img" aria-label="Diagrama de dispersão com reta de regressão calculada pelos pontos" className="h-44 w-full max-w-sm"><title>Diagrama de dispersão e reta de mínimos quadrados</title><path d="M25 15V130H205" fill="none" {...axis}/><line x1="40" y1={yCoord(-3.5)} x2="180" y2={yCoord(3.5)} stroke={accent} strokeWidth="2"/>{pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="4" fill={accent}/>)}</svg>;
  }
  if (slug === "distribuicoes-e-esperanca") {
    const p = value / 100;
    const choose = [1, 5, 10, 10, 5, 1];
    const heights = choose.map((c, k) => c * p ** k * (1 - p) ** (5 - k) * 120);
    return <svg viewBox="0 0 220 160" role="img" aria-label="Probabilidade de cada quantidade de acertos" className="h-44 w-full max-w-sm"><title>Distribuição binomial de cinco tentativas</title><path d="M25 20V130H205" fill="none" {...axis}/>{heights.map((h, k) => <g key={k}><rect x={38 + k * 29} y={130 - h} width="19" height={h} fill={accent} rx="2"/><text x={42 + k * 29} y="147" fontSize="10" fill="currentColor">{k}</text></g>)}</svg>;
  }
  if (slug === "intervalo-de-confianca") return <svg viewBox="0 0 220 100" role="img" aria-label="Intervalo de confiança em torno da estimativa de 52 por cento" className="h-36 w-full max-w-sm"><title>Estimativa e intervalo</title><line x1={30 + (52 - value) * 1.6} y1="52" x2={30 + (52 + value) * 1.6} y2="52" stroke={accent} strokeWidth="6" strokeLinecap="round"/><line x1={30 + (52 - value) * 1.6} y1="40" x2={30 + (52 - value) * 1.6} y2="64" stroke={accent} strokeWidth="2"/><line x1={30 + (52 + value) * 1.6} y1="40" x2={30 + (52 + value) * 1.6} y2="64" stroke={accent} strokeWidth="2"/><circle cx="113.2" cy="52" r="7" fill="currentColor"/><text x="30" y="88" fontSize="11" fill="currentColor">0%</text><text x="190" y="88" fontSize="11" fill="currentColor">100%</text></svg>;
  if (slug === "populacao-e-amostra" || slug === "amostragem-e-vies") {
    const sampleCount = slug === "populacao-e-amostra" ? value : Math.min(100, value / 4);
    return <svg viewBox="0 0 220 270" role="img" aria-label={slug === "populacao-e-amostra" ? `População de 100 pessoas, ${sampleCount} selecionadas` : `Ilustração proporcional de 100 símbolos para amostra de tamanho ${value}`} className="h-56 w-full max-w-sm"><title>{slug === "populacao-e-amostra" ? "População de 100 pessoas e amostra destacada" : "Ilustração proporcional de uma amostra"}</title>{Array.from({ length: 100 }, (_, i) => { const selected = i < sampleCount; const x = 20 + (i % 10) * 19, y = 20 + Math.floor(i / 10) * 21; return <circle key={i} cx={x} cy={y} r="5" fill={selected ? accent : "currentColor"} opacity={selected ? 1 : .28}/>; })}<text x="20" y="246" fontSize="11" fill="currentColor">{slug === "populacao-e-amostra" ? "Coloridos = amostra · Total = 100" : "Amostra representada proporcionalmente"}</text></svg>;
  }
  return <svg viewBox="0 0 220 160" role="img" aria-label="Visualização dos valores e da medida" className="h-44 w-full max-w-sm"><title>Visualização estatística</title><path d="M25 20V130H205" fill="none" {...axis}/>{Array.from({ length: 5 }, (_, i) => { const x = 48 + i * 34; const v = [2, 4, 4, 6, value][i]; return <g key={i}><line x1={x} y1="130" x2={x} y2={130 - v * 3.3} stroke={accent} strokeWidth="8" strokeLinecap="round"/><circle cx={x} cy={130 - v * 3.3} r="3" fill="white"/></g>; })}</svg>;
}

export function StatisticsVisual({ slug, className = "" }: Props) {
  const topic = topics[slug];
  const id = useId();
  const [value, setValue] = useState(topic?.initial ?? 1);
  if (!topic) return null;
  let formula = "";
  switch (slug) {
    case "populacao-e-amostra": formula = `População ilustrada: 100 pessoas; amostra selecionada: ${value}/100 (${value}%). Uma amostra maior reduz a variabilidade esperada, mas não corrige viés de seleção.`; break;
    case "variaveis-e-tabelas": formula = `A: ${value}/20 = ${fmt(value / 20 * 100, 0)}%; B: ${20 - value}/20 = ${fmt((20 - value) / 20 * 100, 0)}%. Total = 20.`; break;
    case "medidas-de-tendencia-central": { const d = [2, 4, 4, 6, value]; const sorted = [...d].sort((a, b) => a - b); const modes = value === 2 ? "2 e 4 (empate)" : value === 6 ? "4 e 6 (empate)" : "4"; formula = `Dados: ${d.join(", ")}. Média = ${d.reduce((a, b) => a + b, 0)}/5 = ${fmt(d.reduce((a, b) => a + b, 0) / 5)}; mediana = ${sorted[2]}; moda = ${modes}.`; break; }
    case "medidas-de-dispersao": { const d = [2, 4, 4, 6, value], m = d.reduce((a, b) => a + b, 0) / 5, v = d.reduce((s, n) => s + (n - m) ** 2, 0) / 5; formula = `Amplitude = ${Math.max(...d) - Math.min(...d)}; variância populacional = Σ(xᵢ−μ)²/5 = ${fmt(v)}; desvio padrão = √${fmt(v)} = ${fmt(Math.sqrt(v))}.`; break; }
    case "graficos-e-leitura-de-dados": formula = `${value} de 40 respostas (${fmt(value / 40 * 100, 0)}%) na categoria; as demais são ${40 - value}. Eixo vertical iniciado em zero.`; break;
    case "analise-combinatoria": formula = `Códigos de 3 algarismos distintos: P(${value},3) = ${value} × ${value - 1} × ${value - 2} = ${value * (value - 1) * (value - 2)}.`; break;
    case "probabilidade-classica": formula = `P(evento) = casos favoráveis/casos possíveis = ${value}/6 = ${fmt(value / 6 * 100, 1)}%.`; break;
    case "probabilidade-condicional": formula = `P(Espanhol | Inglês) = P(ambos)/P(Inglês) = ${value}/12 = ${fmt(value / 12 * 100, 1)}%.`; break;
    case "distribuicoes-e-esperanca": { const p = value / 100; formula = `X ~ Binomial(5, ${fmt(p, 2)}); P(X=k)=C(5,k)pᵏ(1−p)⁽⁵⁻ᵏ⁾; E(X)=np=5×${fmt(p, 2)}=${fmt(5 * p, 2)} acertos.`; break; }
    case "amostragem-e-vies": { const e = 1.96 * Math.sqrt(.25 / value) * 100; formula = `Erro máximo aproximado = 1,96√[0,25/${value}] = ±${fmt(e, 1)} p.p. (95%); pressupõe amostra aleatória simples.`; break; }
    case "intervalo-de-confianca": formula = `Estimativa: 52%. Intervalo aproximado: 52% ± ${value} p.p. = [${Math.max(0, 52 - value)}%, ${Math.min(100, 52 + value)}%]. Em repetidas amostras, cerca de 95% dos intervalos construídos assim cobririam o parâmetro, sob as premissas do método.`; break;
    case "correlacao-e-regressao": formula = `Pontos construídos para correlação de Pearson r = ${fmt(value / 100, 2)}. Reta visual: y cresce com x; associação não demonstra causa.`; break;
    case "interpretacao-critica-de-pesquisas": formula = `${value} de 100 respostas = ${value}%. Com outro denominador, a contagem pode sugerir uma impressão diferente; sempre informe n e método de seleção.`; break;
  }
  return <section aria-labelledby={`${id}-title`} className={`rounded-2xl border border-line bg-surface-2 p-5 ${className}`}>
    <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(15rem,1fr)]">
      <div className="flex justify-center"><Plot slug={slug} value={value}/></div>
      <div className="space-y-3"><h3 id={`${id}-title`} className="text-base font-semibold">{topic.title}</h3><p className="text-sm text-text-muted">{topic.hint}</p>
        <label htmlFor={`${id}-range`} className="block text-sm">{topic.control}: <output htmlFor={`${id}-range`} className="font-semibold">{value}</output></label>
        <input id={`${id}-range`} type="range" min={topic.min} max={topic.max} step={topic.step ?? 1} value={value} onChange={e => setValue(Number(e.target.value))} aria-valuetext={`${value} ${topic.control.toLowerCase()}`} className="min-h-11 w-full accent-[var(--accent)]"/>
        <p aria-live="polite" className="rounded-md bg-surface p-3 text-sm font-medium">{formula}</p>
      </div>
    </div>
  </section>;
}

export const statisticsVisualSlugs = Object.keys(topics);
