"use client";

import { useId, useState } from "react";
import { BarChart3 } from "lucide-react";

type Props = { slug: string; className?: string };
type Topic = {
  title: string;
  hint: string;
  control: string;
  min: number;
  max: number;
  initial: number;
  step?: number;
};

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
  const accent = "#38bdf8";
  const axis = { stroke: "#475569", strokeWidth: 1.6 };

  if (["variaveis-e-tabelas", "graficos-e-leitura-de-dados", "interpretacao-critica-de-pesquisas"].includes(slug)) {
    const a = slug === "variaveis-e-tabelas" ? (value / 20) * 116 : slug === "graficos-e-leitura-de-dados" ? (value / 40) * 116 : (value / 100) * 116;
    const b = 116 - a;
    return (
      <svg viewBox="0 0 240 164" role="img" aria-label="Gráfico de barras comparativo" className="h-44 w-full max-w-sm">
        <rect width="240" height="164" rx="12" fill="#080e1a" />
        {[40, 72, 104].map((gy) => <line key={gy} x1="36" y1={gy} x2="216" y2={gy} stroke="#1e293b" strokeDasharray="3 3" />)}
        <path d="M36 20V136H216" fill="none" {...axis} />
        <rect x="68" y={136 - a} width="46" height={Math.max(2, a)} rx="6" fill={accent} className="transition-[y,height] duration-200 ease-out" />
        <rect x="142" y={136 - b} width="46" height={Math.max(2, b)} rx="6" fill="#64748b" fillOpacity="0.45" className="transition-[y,height] duration-200 ease-out" />
        <text x="91" y="152" textAnchor="middle" fontSize="11" fontWeight="600" fill="#bae6fd">{slug === "variaveis-e-tabelas" ? "A" : "Favorável"}</text>
        <text x="165" y="152" textAnchor="middle" fontSize="11" fontWeight="600" fill="#94a3b8">{slug === "variaveis-e-tabelas" ? "B" : "Demais"}</text>
      </svg>
    );
  }
  if (slug === "probabilidade-classica") {
    return (
      <svg viewBox="0 0 240 164" role="img" aria-label={`${value} de seis faces são favoráveis`} className="h-44 w-full max-w-sm">
        <rect width="240" height="164" rx="12" fill="#080e1a" />
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <rect
              x={34 + (i % 3) * 60}
              y={24 + Math.floor(i / 3) * 64}
              width="48"
              height="48"
              rx="10"
              fill={i < value ? "#0284c7" : "#111827"}
              stroke={i < value ? "#7dd3fc" : "#334155"}
              strokeWidth="2"
            />
            <text x={58 + (i % 3) * 60} y={54 + Math.floor(i / 3) * 64} textAnchor="middle" fontSize="18" fontWeight="700" fill={i < value ? "#ffffff" : "#64748b"}>
              {i + 1}
            </text>
          </g>
        ))}
      </svg>
    );
  }
  if (slug === "analise-combinatoria") {
    return (
      <svg viewBox="0 0 360 170" role="img" aria-label={`Três posições: ${value}, ${value - 1} e ${value - 2} opções`} className="h-44 w-full max-w-md">
        <rect width="360" height="170" rx="12" fill="#080e1a" />
        {[value, value - 1, value - 2].map((n, i) => {
          const x = 14 + i * 114;
          return (
            <g key={i}>
              <rect x={x} y="26" width="102" height="90" rx="12" fill="#111b2e" stroke={accent} strokeWidth="1.8" />
              <text x={x + 51} y="56" textAnchor="middle" fontSize="12" fontWeight="600" fill="#cbd5e1">Posição {i + 1}</text>
              <text x={x + 51} y="88" textAnchor="middle" fontSize="17" fontWeight="800" fill="#7dd3fc">{n} opções</text>
            </g>
          );
        })}
        <text x="180" y="148" textAnchor="middle" fontSize="12" fill="#94a3b8">ordem importa · sem repetição</text>
      </svg>
    );
  }
  if (slug === "probabilidade-condicional") {
    return (
      <svg viewBox="0 0 240 164" role="img" aria-label="Diagrama de Venn condicional" className="h-44 w-full max-w-sm">
        <rect width="240" height="164" rx="12" fill="#080e1a" />
        <circle cx="92" cy="76" r="46" fill="#0ea5e9" fillOpacity="0.22" stroke="#38bdf8" strokeWidth="2" />
        <circle cx="148" cy="76" r="46" fill="#a855f7" fillOpacity="0.22" stroke="#c084fc" strokeWidth="2" />
        <text x="58" y="72" textAnchor="middle" fontSize="10" fontWeight="600" fill="#bae6fd">Só inglês</text>
        <text x="58" y="88" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">{12 - value}</text>
        <text x="120" y="70" textAnchor="middle" fontSize="10" fontWeight="600" fill="#fde68a">Ambos</text>
        <text x="120" y="88" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fde047">{value}</text>
        <text x="182" y="72" textAnchor="middle" fontSize="10" fontWeight="600" fill="#e9d5ff">Só esp.</text>
        <text x="182" y="88" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">{8 - value}</text>
        <text x="120" y="146" textAnchor="middle" fontSize="10.5" fill="#94a3b8">Nenhum: {value} · Total: 20 pessoas</text>
      </svg>
    );
  }
  if (slug === "correlacao-e-regressao") {
    const rho = value / 100;
    const xValues = [-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5];
    const noise = [1, -1, -1, 1, 1, -1, -1, 1];
    const yValues = xValues.map((x, i) => rho * x + Math.sqrt(1 - rho * rho) * noise[i] * Math.sqrt(42 / 8));
    const meanY = yValues.reduce((a, b) => a + b, 0) / yValues.length;
    const meanX = xValues.reduce((a, b) => a + b, 0) / xValues.length;
    const slope = xValues.reduce((s, x, i) => s + (x - meanX) * (yValues[i] - meanY), 0) / xValues.reduce((s, x) => s + (x - meanX) ** 2, 0);
    const intercept = meanY - slope * meanX;
    const yCoord = (x: number) => 82 - (intercept + slope * x) * 13;
    const pts = xValues.map((x, i) => ({ x: 120 + x * 21, y: 82 - yValues[i] * 13 }));
    return (
      <svg viewBox="0 0 240 164" role="img" aria-label="Diagrama de dispersão com reta de regressão" className="h-44 w-full max-w-sm">
        <rect width="240" height="164" rx="12" fill="#080e1a" />
        <path d="M28 18V138H216" fill="none" {...axis} />
        <line x1="44" y1={yCoord(-3.5)} x2="196" y2={yCoord(3.5)} stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" />
        {pts.map((pt, i) => <circle key={i} cx={pt.x} cy={pt.y} r="4.5" fill={accent} stroke="#e0f2fe" strokeWidth="1" />)}
      </svg>
    );
  }
  if (slug === "distribuicoes-e-esperanca") {
    const p = value / 100;
    const choose = [1, 5, 10, 10, 5, 1];
    const heights = choose.map((c, k) => c * p ** k * (1 - p) ** (5 - k) * 112);
    return (
      <svg viewBox="0 0 240 164" role="img" aria-label="Distribuição binomial de cinco tentativas" className="h-44 w-full max-w-sm">
        <rect width="240" height="164" rx="12" fill="#080e1a" />
        {[40, 74, 108].map((gy) => <line key={gy} x1="28" y1={gy} x2="218" y2={gy} stroke="#1e293b" strokeDasharray="3 3" />)}
        <path d="M28 20V136H218" fill="none" {...axis} />
        {heights.map((h, k) => (
          <g key={k}>
            <rect x={42 + k * 29} y={136 - h} width="20" height={Math.max(2, h)} fill={accent} rx="4" className="transition-[y,height] duration-200 ease-out" />
            <text x={52 + k * 29} y="152" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#cbd5e1">{k}</text>
          </g>
        ))}
      </svg>
    );
  }
  if (slug === "intervalo-de-confianca") {
    const x1 = 36 + (52 - value) * 1.65;
    const x2 = 36 + (52 + value) * 1.65;
    return (
      <svg viewBox="0 0 240 110" role="img" aria-label="Intervalo de confiança em torno de 52%" className="h-36 w-full max-w-sm">
        <rect width="240" height="110" rx="12" fill="#080e1a" />
        <line x1="36" y1="54" x2="201" y2="54" stroke="#334155" strokeWidth="2" />
        <line x1={x1} y1="54" x2={x2} y2="54" stroke={accent} strokeWidth="6" strokeLinecap="round" />
        <line x1={x1} y1="40" x2={x1} y2="68" stroke="#7dd3fc" strokeWidth="2.4" />
        <line x1={x2} y1="40" x2={x2} y2="68" stroke="#7dd3fc" strokeWidth="2.4" />
        <circle cx={36 + 52 * 1.65} cy="54" r="7" fill="#fde047" stroke="#080e1a" strokeWidth="2" />
        <text x="36" y="92" fontSize="10.5" fill="#94a3b8">0%</text>
        <text x="201" y="92" textAnchor="end" fontSize="10.5" fill="#94a3b8">100%</text>
      </svg>
    );
  }
  if (slug === "populacao-e-amostra" || slug === "amostragem-e-vies") {
    const sampleCount = slug === "populacao-e-amostra" ? value : Math.min(100, value / 4);
    return (
      <svg viewBox="0 0 230 258" role="img" aria-label="Grade visual de 100 indivíduos destacando a amostra" className="h-56 w-full max-w-sm">
        <rect width="230" height="258" rx="12" fill="#080e1a" />
        {Array.from({ length: 100 }, (_, i) => {
          const selected = i < sampleCount;
          return (
            <circle
              key={i}
              cx={26 + (i % 10) * 19.5}
              cy={24 + Math.floor(i / 10) * 20}
              r="5"
              fill={selected ? accent : "#475569"}
              opacity={selected ? 1 : 0.35}
            />
          );
        })}
        <text x="115" y="242" textAnchor="middle" fontSize="10.5" fill="#bae6fd">
          {slug === "populacao-e-amostra" ? "Azul = amostra · Total = 100" : "Amostra proporcional"}
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 164" role="img" aria-label="Visualização dos valores e da medida" className="h-44 w-full max-w-sm">
      <rect width="240" height="164" rx="12" fill="#080e1a" />
      <path d="M28 20V136H216" fill="none" {...axis} />
      {Array.from({ length: 5 }, (_, i) => {
        const x = 54 + i * 36;
        const v = [2, 4, 4, 6, value][i];
        return (
          <g key={i}>
            <line x1={x} y1="136" x2={x} y2={136 - v * 3.4} stroke={i === 4 ? "#fde047" : accent} strokeWidth="9" strokeLinecap="round" />
            <circle cx={x} cy={136 - v * 3.4} r="3.5" fill="#ffffff" />
          </g>
        );
      })}
    </svg>
  );
}

export function StatisticsVisual({ slug, className = "" }: Props) {
  const topic = topics[slug];
  const id = useId();
  const [value, setValue] = useState(topic?.initial ?? 1);
  if (!topic) return null;
  let formula = "";
  switch (slug) {
    case "populacao-e-amostra": formula = `População ilustrada: 100 pessoas; amostra selecionada: ${value}/100 (${value}%). Uma amostra maior reduz a variabilidade esperada, mas não corrige viés de seleção.`; break;
    case "variaveis-e-tabelas": formula = `A: ${value}/20 = ${fmt((value / 20) * 100, 0)}%; B: ${20 - value}/20 = ${fmt(((20 - value) / 20) * 100, 0)}%. Total = 20.`; break;
    case "medidas-de-tendencia-central": { const d = [2, 4, 4, 6, value]; const sorted = [...d].sort((a, b) => a - b); const modes = value === 2 ? "2 e 4 (empate)" : value === 6 ? "4 e 6 (empate)" : "4"; formula = `Dados: ${d.join(", ")}. Média = ${d.reduce((a, b) => a + b, 0)}/5 = ${fmt(d.reduce((a, b) => a + b, 0) / 5)}; mediana = ${sorted[2]}; moda = ${modes}.`; break; }
    case "medidas-de-dispersao": { const d = [2, 4, 4, 6, value], m = d.reduce((a, b) => a + b, 0) / 5, v = d.reduce((s, n) => s + (n - m) ** 2, 0) / 5; formula = `Amplitude = ${Math.max(...d) - Math.min(...d)}; variância populacional = Σ(xᵢ−μ)²/5 = ${fmt(v)}; desvio padrão = √${fmt(v)} = ${fmt(Math.sqrt(v))}.`; break; }
    case "graficos-e-leitura-de-dados": formula = `${value} de 40 respostas (${fmt((value / 40) * 100, 0)}%) na categoria; as demais são ${40 - value}. Eixo vertical iniciado em zero.`; break;
    case "analise-combinatoria": formula = `Códigos de 3 algarismos distintos: P(${value},3) = ${value} × ${value - 1} × ${value - 2} = ${value * (value - 1) * (value - 2)}.`; break;
    case "probabilidade-classica": formula = `P(evento) = casos favoráveis/casos possíveis = ${value}/6 = ${fmt((value / 6) * 100, 1)}%.`; break;
    case "probabilidade-condicional": formula = `P(Espanhol | Inglês) = P(ambos)/P(Inglês) = ${value}/12 = ${fmt((value / 12) * 100, 1)}%.`; break;
    case "distribuicoes-e-esperanca": { const p = value / 100; formula = `X ~ Binomial(5, ${fmt(p, 2)}); P(X=k)=C(5,k)pᵏ(1−p)⁽⁵⁻ᵏ⁾; E(X)=np=5×${fmt(p, 2)}=${fmt(5 * p, 2)} acertos.`; break; }
    case "amostragem-e-vies": { const e = 1.96 * Math.sqrt(0.25 / value) * 100; formula = `Erro máximo aproximado = 1,96√[0,25/${value}] = ±${fmt(e, 1)} p.p. (95%); pressupõe amostra aleatória simples.`; break; }
    case "intervalo-de-confianca": formula = `Estimativa: 52%. Intervalo aproximado: 52% ± ${value} p.p. = [${Math.max(0, 52 - value)}%, ${Math.min(100, 52 + value)}%].`; break;
    case "correlacao-e-regressao": formula = `Pontos construídos para correlação de Pearson r = ${fmt(value / 100, 2)}. Reta visual: y cresce com x; associação não demonstra causa.`; break;
    case "interpretacao-critica-de-pesquisas": formula = `${value} de 100 respostas = ${value}%. Sempre verifique o denominador (n) e o método de seleção.`; break;
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={`lab-dark-surface overflow-hidden rounded-2xl border border-line-strong bg-[#0A0E17] p-5 text-[#F2F4F8] shadow-card ${className}`}
    >
      <div className="mb-3 flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-exatas/35 bg-exatas/12 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#BAE6FD]">
          <BarChart3 size={11} aria-hidden="true" />
          Laboratório de Estatística
        </span>
      </div>
      <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(15rem,1fr)]">
        <div className="flex justify-center">
          <Plot slug={slug} value={value} />
        </div>
        <div className="space-y-3">
          <h3 id={`${id}-title`} className="font-display text-base font-semibold text-white">
            {topic.title}
          </h3>
          <p className="text-xs leading-relaxed text-slate-300">{topic.hint}</p>
          <label htmlFor={`${id}-range`} className="flex items-center justify-between text-xs text-slate-200">
            <span>{topic.control}</span>
            <output htmlFor={`${id}-range`} className="rounded-full border border-exatas/40 bg-exatas/15 px-2.5 py-0.5 font-mono font-semibold tabular-nums text-[#BAE6FD]">
              {value}
            </output>
          </label>
          <input
            id={`${id}-range`}
            type="range"
            min={topic.min}
            max={topic.max}
            step={topic.step ?? 1}
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            aria-valuetext={`${value} ${topic.control.toLowerCase()}`}
            className="min-h-10 w-full cursor-pointer accent-[#38bdf8]"
          />
          <p aria-live="polite" className="rounded-xl border border-white/10 bg-white/[0.04] p-3 font-mono text-xs leading-relaxed text-slate-200">
            {formula}
          </p>
        </div>
      </div>
    </section>
  );
}

export const statisticsVisualSlugs = Object.keys(topics);
