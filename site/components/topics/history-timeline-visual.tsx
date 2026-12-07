"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Compass,
  Globe2,
  History,
  Landmark,
  MapPin,
} from "lucide-react";

type EraId =
  | "todas"
  | "antiguidade-medievo"
  | "moderna-colonia"
  | "seculo-xix-imperio"
  | "seculo-xx-xxi";

type TrackLink = {
  label: string;
  slug: string;
};

type TimelineTrack = {
  title: string;
  summary: string;
  links: TrackLink[];
};

type TimelineMilestone = {
  id: string;
  era: Exclude<EraId, "todas">;
  period: string;
  tag: string;
  geral: TimelineTrack;
  brasil: TimelineTrack;
  parana: TimelineTrack;
};

const ERAS: Array<{ id: EraId; label: string }> = [
  { id: "todas", label: "Todas" },
  { id: "antiguidade-medievo", label: "Antiguidade & Medievo" },
  { id: "moderna-colonia", label: "Idade Moderna & Colônia" },
  { id: "seculo-xix-imperio", label: "Século XIX & Império" },
  { id: "seculo-xx-xxi", label: "Século XX & XXI" },
];

const MILESTONES: TimelineMilestone[] = [
  {
    id: "primeiras-civilizacoes",
    era: "antiguidade-medievo",
    period: "3500 a.C. – 500 a.C.",
    tag: "Origens & Escrita",
    geral: {
      title: "Mesopotâmia e Egito Antigo",
      summary:
        "Revolução urbana no Crescente Fértil, escrita cuneiforme, códigos de leis e Estado teocrático às margens do Nilo.",
      links: [
        { label: "Mesopotâmia", slug: "mesopotamia" },
        { label: "Egito Antigo", slug: "egito-antigo" },
      ],
    },
    brasil: {
      title: "Sambaquis e ceramistas originários",
      summary:
        "Populações caçadoras-coletoras e pescadoras constroem sambaquis no litoral e desenvolvem agricultura na Amazônia.",
      links: [
        { label: "Pré-História", slug: "pre-historia" },
        { label: "Povos originários", slug: "povos-originarios" },
      ],
    },
    parana: {
      title: "Tradições Umbu, Humaitá e Litoral",
      summary:
        "Grupos pré-coloniais ocupam o Planalto Paranaense com pontas líticas e erguem grandes sambaquis em Paranaguá e Guaratuba.",
      links: [{ label: "Pré-História", slug: "pre-historia" }],
    },
  },
  {
    id: "antiguidade-classica",
    era: "antiguidade-medievo",
    period: "500 a.C. – 476 d.C.",
    tag: "Mundo Clássico",
    geral: {
      title: "Grécia Clássica e Império Romano",
      summary:
        "Pólis, democracia ateniense, filosofia, expansão mediterrânea, Direito Romano e crise do Império do Ocidente.",
      links: [
        { label: "Grécia Antiga", slug: "grecia-antiga" },
        { label: "Roma Antiga", slug: "roma-antiga" },
        { label: "Imperadores romanos", slug: "imperadores-romanos" },
      ],
    },
    brasil: {
      title: "Expansão Tupi-Guarani e povos Jê",
      summary:
        "Grandes deslocamentos migratórios estruturam redes de aldeias agrícolas, cerâmica policrômica e manejo florestal.",
      links: [{ label: "Povos originários", slug: "povos-originarios" }],
    },
    parana: {
      title: "Territórios Guarani e Kaingang",
      summary:
        "Povos Guarani (vales do Paraná, Iguaçu e Paranapanema) e Kaingang/Xokleng (planaltos de araucária) consolidam suas territorialidades.",
      links: [{ label: "Povos originários", slug: "povos-originarios" }],
    },
  },
  {
    id: "mundo-medieval",
    era: "antiguidade-medievo",
    period: "476 – 1453",
    tag: "Medievo & Rotas",
    geral: {
      title: "Feudalismo, Bizâncio, Islã e África",
      summary:
        "Sociedade estamental europeia, expansão islâmica, comércio transaariano nos impérios de Gana e Mali e queda de Constantinopla.",
      links: [
        { label: "Feudalismo", slug: "feudalismo" },
        { label: "Islã e Bizâncio", slug: "isla-e-bizancio" },
        { label: "Reinos africanos", slug: "reinos-africanos" },
      ],
    },
    brasil: {
      title: "Sociedades pré-colombianas e redes fluviais",
      summary:
        "América abriga impérios andinos e mesoamericanos, enquanto no território brasileiro florescem extensas rotas de troca indígena.",
      links: [
        { label: "América pré-colombiana", slug: "america-pre-colombiana" },
        { label: "Povos originários", slug: "povos-originarios" },
      ],
    },
    parana: {
      title: "Caminho do Peabiru",
      summary:
        "Rota transcontinental indígena conecta o litoral paranaense e catarinense ao interior do Paraná até o Império Inca nos Andes.",
      links: [{ label: "América pré-colombiana", slug: "america-pre-colombiana" }],
    },
  },
  {
    id: "expansao-maritima",
    era: "moderna-colonia",
    period: "1453 – 1550",
    tag: "Encontro de Mundos",
    geral: {
      title: "Renascimento, Reformas e Navegações",
      summary:
        "Humanismo, imprensa, ruptura protestante e expansão marítima ibérica inauguram a economia-mundo atlântica.",
      links: [
        { label: "Renascimento", slug: "renascimento" },
        { label: "Grandes Navegações", slug: "grandes-navegacoes" },
        { label: "Reformas religiosas", slug: "reformas-religiosas" },
      ],
    },
    brasil: {
      title: "Colonização portuguesa e Governo-Geral",
      summary:
        "Chegada em 1500, exploração do pau-brasil, Capitanias Hereditárias (1534) e fundação de Salvador (1549).",
      links: [{ label: "Colonização portuguesa", slug: "colonizacao-portuguesa" }],
    },
    parana: {
      title: "Espanhóis no Guairá e Cabeza de Vaca",
      summary:
        "Pelo Tratado de Tordesilhas, o interior paranaense pertence à Espanha: expedição de Cabeza de Vaca (1541) e missões jesuíticas no Guairá.",
      links: [{ label: "Espanhóis na América", slug: "espanhois-na-america" }],
    },
  },
  {
    id: "colonia-acucar",
    era: "moderna-colonia",
    period: "1550 – 1700",
    tag: "Sistema Colonial",
    geral: {
      title: "Mercantilismo e guerras religiosas",
      summary:
        "Absolutismo monárquico europeu, pacto colonial, Companhias das Índias e disputas entre potências pelo Atlântico.",
      links: [
        { label: "Reformas religiosas", slug: "reformas-religiosas" },
        { label: "Espanhóis na América", slug: "espanhois-na-america" },
      ],
    },
    brasil: {
      title: "Açúcar, escravidão e resistência",
      summary:
        "Engenhos no Nordeste, tráfico atlântico de africanos escravizados, invasões holandesas e Quilombo dos Palmares.",
      links: [{ label: "Açúcar e escravidão", slug: "acucar-e-escravidao" }],
    },
    parana: {
      title: "Ouro de aluvião, Paranaguá e Curitiba",
      summary:
        "Bandeirantes destroem as missões do Guairá; fundação das vilas de Paranaguá (1648) e Curitiba (1693) ligadas à faiscação de ouro.",
      links: [{ label: "Colonização portuguesa", slug: "colonizacao-portuguesa" }],
    },
  },
  {
    id: "iluminismo-ouro",
    era: "moderna-colonia",
    period: "1700 – 1789",
    tag: "Século das Luzes",
    geral: {
      title: "Iluminismo e 1ª Revolução Industrial",
      summary:
        "Crítica racionalista ao Antigo Regime, Enciclopédia, independência dos EUA (1776) e mecanização fabril na Inglaterra.",
      links: [
        { label: "Iluminismo", slug: "iluminismo" },
        { label: "Revolução Industrial", slug: "revolucao-industrial" },
      ],
    },
    brasil: {
      title: "Ciclo do Ouro e interiorização",
      summary:
        "Descoberta de ouro em Minas Gerais desloca o eixo econômico para o Sudeste, urbaniza a colônia e transfere a capital para o Rio (1763).",
      links: [{ label: "Mineração e interiorização", slug: "mineracao-e-interiorizacao" }],
    },
    parana: {
      title: "Tropeirismo nos Campos Gerais",
      summary:
        "O Caminho das Tropas (Viamão–Sorocaba) cruza Lapa, Palmeira, Ponta Grossa e Castro, estruturando fazendas de invernada e pousos.",
      links: [{ label: "Mineração e interiorização", slug: "mineracao-e-interiorizacao" }],
    },
  },
  {
    id: "era-revolucoes",
    era: "moderna-colonia",
    period: "1789 – 1815",
    tag: "Crise Colonial",
    geral: {
      title: "Revolução Francesa e Era Napoleônica",
      summary:
        "Queda da Bastilha, Declaração dos Direitos do Homem, Bloqueio Continental e invasão napoleônica da Península Ibérica.",
      links: [{ label: "Revolução Francesa", slug: "revolucao-francesa" }],
    },
    brasil: {
      title: "Conjurações e Corte no Rio (1808)",
      summary:
        "Inconfidência Mineira (1789), Conjuração Baiana (1798) e transferência da Família Real portuguesa abrem os portos brasileiros.",
      links: [{ label: "Revoltas coloniais", slug: "revoltas-coloniais" }],
    },
    parana: {
      title: "Comarca de Paranaguá e Curitiba (1812)",
      summary:
        "Elevação administrativa da 5ª Comarca de São Paulo e expansão da exportação de erva-mate para o mercado platino.",
      links: [{ label: "Revoltas coloniais", slug: "revoltas-coloniais" }],
    },
  },
  {
    id: "independencias-1822",
    era: "seculo-xix-imperio",
    period: "1815 – 1831",
    tag: "Ruptura Colonial",
    geral: {
      title: "Congresso de Viena e Independências",
      summary:
        "Tentativa de restauração absolutista na Europa em choque com ondas liberais e emancipação das colônias hispano-americanas.",
      links: [{ label: "Independências da América", slug: "independencias-da-america" }],
    },
    brasil: {
      title: "Independência e Primeiro Reinado",
      summary:
        "7 de setembro de 1822, Constituição outorgada de 1824 (Poder Moderador), Confederação do Equador e abdicação de D. Pedro I.",
      links: [
        { label: "Independência do Brasil", slug: "independencia-do-brasil" },
        { label: "Primeiro Reinado", slug: "primeiro-reinado" },
      ],
    },
    parana: {
      title: "Economia ervateira e projeto emancipacionista",
      summary:
        "Engenhos de erva-mate no litoral e planalto fortalecem elites locais que passam a reivindicar autonomia política frente a São Paulo.",
      links: [{ label: "Primeiro Reinado", slug: "primeiro-reinado" }],
    },
  },
  {
    id: "regencias-1831",
    era: "seculo-xix-imperio",
    period: "1831 – 1848",
    tag: "Instabilidade & Revoltas",
    geral: {
      title: "Revoluções liberais e Primavera dos Povos",
      summary:
        "Expansão ferroviária, surgimento do movimento operário e levantes nacionalistas e democráticos na Europa de 1830 e 1848.",
      links: [{ label: "Revolução Industrial", slug: "revolucao-industrial" }],
    },
    brasil: {
      title: "Período Regencial e revoltas provinciais",
      summary:
        "Cabanagem, Sabinada, Balaiada, Revolta dos Malês e Farroupilha ameaçam a unidade territorial até o Golpe da Maioridade (1840).",
      links: [{ label: "Período Regencial", slug: "periodo-regencial" }],
    },
    parana: {
      title: "Ecos da Farroupilha e segurança da fronteira",
      summary:
        "A proximidade com o conflito gaúcho e a necessidade estratégica do Império aceleram o debate sobre criar a Província do Paraná.",
      links: [{ label: "Período Regencial", slug: "periodo-regencial" }],
    },
  },
  {
    id: "segundo-reinado-1853",
    era: "seculo-xix-imperio",
    period: "1850 – 1870",
    tag: "Consolidação Imperial",
    geral: {
      title: "2ª Revolução Industrial e Neocolonialismo",
      summary:
        "Aço, eletricidade, unificações da Itália e Alemanha e pressão britânica pelo fim do tráfico negreiro atlântico.",
      links: [{ label: "Imperialismo", slug: "imperialismo" }],
    },
    brasil: {
      title: "Segundo Reinado, Café e Guerra do Paraguai",
      summary:
        "Lei Eusébio de Queirós (1850), Lei de Terras, ascensão cafeeira no Vale do Paraíba e conflito na Bacia do Prata (1864–1870).",
      links: [{ label: "Segundo Reinado", slug: "segundo-reinado" }],
    },
    parana: {
      title: "Emancipação do Paraná (1853) e Imigração",
      summary:
        "Instalação da Província do Paraná em 19/12/1853 (Zacarias de Góes) e formação de colônias agrícolas de alemães, poloneses e italianos.",
      links: [{ label: "Segundo Reinado", slug: "segundo-reinado" }],
    },
  },
  {
    id: "abolicao-republica-1888",
    era: "seculo-xix-imperio",
    period: "1870 – 1889",
    tag: "Fim da Escravidão",
    geral: {
      title: "Partilha da África e Ásia",
      summary:
        "Conferência de Berlim (1884–1885) consolida o imperialismo europeu e acirra rivalidades que levariam à Primeira Guerra.",
      links: [{ label: "Imperialismo", slug: "imperialismo" }],
    },
    brasil: {
      title: "Abolição, imigração e crise do Império",
      summary:
        "Campanha abolicionista popular, Lei Áurea (1888), trabalho assalariado imigrante e Proclamação da República (15/11/1889).",
      links: [{ label: "Abolição e imigração", slug: "abolicao-e-imigracao" }],
    },
    parana: {
      title: "Ferrovia Paranaguá–Curitiba (1885)",
      summary:
        "Inauguração da estrada de ferro na Serra do Mar — obra de engenharia dos irmãos Antônio e André Rebouças — integrando planalto e porto.",
      links: [{ label: "Abolição e imigração", slug: "abolicao-e-imigracao" }],
    },
  },
  {
    id: "primeira-republica",
    era: "seculo-xx-xxi",
    period: "1889 – 1929",
    tag: "Guerras & Oligarquias",
    geral: {
      title: "1ª Guerra, Revolução Russa e Crise de 1929",
      summary:
        "Guerra de trincheiras (1914–1918), formação da URSS (1917) e quebra da Bolsa de Nova York abalam o liberalismo clássico.",
      links: [
        { label: "Primeira Guerra Mundial", slug: "primeira-guerra-mundial" },
        { label: "Revolução Russa", slug: "revolucao-russa" },
      ],
    },
    brasil: {
      title: "República Velha e movimentos sociais",
      summary:
        "Coronelismo, política do café com leite, Canudos, Revolta da Vacina, tenentismo e Semana de Arte Moderna de 1922.",
      links: [{ label: "República Velha", slug: "republica-velha" }],
    },
    parana: {
      title: "Cerco da Lapa, Contestado e UFPR",
      summary:
        "Resistência legalista na Lapa (1894), Guerra do Contestado (1912–1916) na fronteira PR/SC e fundação da UFPR em 1912.",
      links: [{ label: "República Velha", slug: "republica-velha" }],
    },
  },
  {
    id: "era-vargas-ww2",
    era: "seculo-xx-xxi",
    period: "1930 – 1945",
    tag: "Totalitarismos & Estado",
    geral: {
      title: "Entreguerras, Nazifascismo e 2ª Guerra",
      summary:
        "Ascensão de Mussolini e Hitler, conflito global (1939–1945), Holocausto e criação da ONU no pós-guerra.",
      links: [
        { label: "Entreguerras e nazifascismo", slug: "entreguerras-e-nazifascismo" },
        { label: "Segunda Guerra Mundial", slug: "segunda-guerra-mundial" },
      ],
    },
    brasil: {
      title: "Era Vargas, CLT e industrialização",
      summary:
        "Revolução de 1930, voto feminino (1932), Estado Novo (1937–1945), CSN, legislação trabalhista e envio da FEB à Itália.",
      links: [{ label: "Era Vargas", slug: "era-vargas" }],
    },
    parana: {
      title: "Colonização do Norte do Paraná (CTNP)",
      summary:
        "Companhia de Terras Norte do Paraná funda Londrina (1934) e planeja Maringá, transformando a terra roxa em fronteira cafeeira.",
      links: [{ label: "Era Vargas", slug: "era-vargas" }],
    },
  },
  {
    id: "guerra-fria-jk",
    era: "seculo-xx-xxi",
    period: "1945 – 1964",
    tag: "Bipolaridade & Metas",
    geral: {
      title: "Guerra Fria e Descolonização Afro-Asiática",
      summary:
        "Disputa EUA × URSS, Corrida Espacial, Conferência de Bandung e independências na África e na Ásia.",
      links: [
        { label: "Guerra Fria", slug: "guerra-fria" },
        { label: "Descolonização", slug: "descolonizacao-da-africa-e-asia" },
      ],
    },
    brasil: {
      title: "Populismo, JK e Reformas de Base",
      summary:
        "Plano de Metas (50 anos em 5), indústria automobilística, inauguração de Brasília (1960) e polarização política sob João Goulart.",
      links: [
        { label: "Populismo e desenvolvimentismo", slug: "populismo-e-desenvolvimentismo" },
      ],
    },
    parana: {
      title: "Auge do café e Revolta dos Posseiros (1957)",
      summary:
        "Paraná torna-se o maior produtor brasileiro de café enquanto camponeses do Sudoeste (Pato Branco/Francisco Beltrão) resistem à grilagem.",
      links: [
        { label: "Populismo e desenvolvimentismo", slug: "populismo-e-desenvolvimentismo" },
      ],
    },
  },
  {
    id: "ditadura-redemocratizacao",
    era: "seculo-xx-xxi",
    period: "1964 – 1988",
    tag: "Autoritarismo & Abertura",
    geral: {
      title: "Ditaduras na América Latina e distensão",
      summary:
        "Operação Condor, crises do petróleo nos anos 1970, crise soviética e transição democrática no Cone Sul.",
      links: [{ label: "América Latina no século XX", slug: "america-latina-no-seculo-xx" }],
    },
    brasil: {
      title: "Ditadura Militar e Redemocratização",
      summary:
        "Golpe de 1964, AI-5, censura, Milagre Econômico, campanha das Diretas Já (1984) e Assembleia Constituinte.",
      links: [
        { label: "Ditadura Militar", slug: "ditadura-militar" },
        { label: "Redemocratização", slug: "redemocratizacao" },
      ],
    },
    parana: {
      title: "Geada Negra (1975), Itaipu e urbanização",
      summary:
        "Geada Negra dizima cafezais e acelera a mecanização da soja/trigo, êxodo rural para Curitiba e construção da Usina de Itaipu.",
      links: [
        { label: "Ditadura Militar", slug: "ditadura-militar" },
        { label: "Redemocratização", slug: "redemocratizacao" },
      ],
    },
  },
  {
    id: "mundo-contemporaneo-atual",
    era: "seculo-xx-xxi",
    period: "1988 – Atual",
    tag: "Democracia & Redes",
    geral: {
      title: "Globalização, multipolaridade e Era Digital",
      summary:
        "Queda do Muro de Berlim (1989), blocos econômicos, internet, transição energética e desafios climáticos globais.",
      links: [{ label: "Globalização e mundo atual", slug: "globalizacao-e-mundo-atual" }],
    },
    brasil: {
      title: "Constituição de 1988 e Nova República",
      summary:
        "Constituição Cidadã, Plano Real (1994), programas sociais, consolidação democrática e inserção econômica internacional.",
      links: [
        { label: "Nova República", slug: "nova-republica" },
        { label: "Presidentes do Brasil", slug: "presidentes-do-brasil" },
      ],
    },
    parana: {
      title: "Polo industrial, cooperativismo e inovação",
      summary:
        "Complexo automotivo na RMC, agronegócio cooperativista no Oeste/Norte, corredor de exportação em Paranaguá e hubs tecnológicos.",
      links: [{ label: "Nova República", slug: "nova-republica" }],
    },
  },
];

function TrackCard({
  columnLabel,
  accentHex,
  icon,
  track,
}: {
  columnLabel: string;
  accentHex: string;
  icon: "geral" | "brasil" | "parana";
  track: TimelineTrack;
}) {
  return (
    <div className="flex flex-col justify-between rounded-md border border-line bg-surface-2/80 p-4 transition-colors duration-base hover:border-line-strong motion-reduce:transition-none">
      <div>
        <div className="mb-2 flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-xs"
            style={{
              backgroundColor: `${accentHex}22`,
              color: accentHex,
            }}
          >
            {icon === "geral" && <Globe2 className="h-3.5 w-3.5" />}
            {icon === "brasil" && <Landmark className="h-3.5 w-3.5" />}
            {icon === "parana" && <MapPin className="h-3.5 w-3.5" />}
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
            {columnLabel}
          </span>
        </div>

        <h4 className="text-sm font-semibold leading-snug text-text">
          {track.title}
        </h4>
        <p className="mt-1.5 text-xs leading-relaxed text-text-soft">
          {track.summary}
        </p>
      </div>

      {track.links.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line/70 pt-2.5">
          {track.links.map((item) => (
            <Link
              key={`${columnLabel}-${item.slug}`}
              href={`/humanas/historia/${item.slug}/`}
              className="inline-flex items-center gap-1 rounded-xs border border-line bg-surface px-2 py-1 text-[11px] font-medium text-[var(--accent-text)] transition-colors duration-fast hover:border-[var(--accent)]/50 hover:bg-[var(--accent)]/15 focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none"
            >
              <span>{item.label}</span>
              <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function HistoryTimelineVisual() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedEra, setSelectedEra] = useState<EraId>("todas");
  const reduceMotion = useReducedMotion();

  const visibleMilestones = useMemo(() => {
    if (selectedEra === "todas") return MILESTONES;
    return MILESTONES.filter((m) => m.era === selectedEra);
  }, [selectedEra]);

  return (
    <section
      aria-labelledby="timeline-paralela-heading"
      className="overflow-hidden rounded-xl border border-[var(--accent)]/30 bg-surface shadow-card transition-colors"
    >
      {/* Barra-gatilho elegante (sempre visível; recolhida por padrão) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="timeline-paralela-body"
        className="group flex w-full flex-col gap-3 p-4 text-left transition-colors hover:bg-surface-2/80 focus-visible:outline-none focus-visible:shadow-focus sm:flex-row sm:items-center sm:justify-between sm:p-5"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-text)]">
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              Linha do Tempo Sincronizada
            </span>
            <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[11px] tabular-nums text-text-muted">
              {MILESTONES.length} marcos · Geral ↔ Brasil ↔ Paraná
            </span>
          </div>
          <h2
            id="timeline-paralela-heading"
            className="mt-2 font-display text-lg font-semibold tracking-tight text-text sm:text-xl"
          >
            Compare o que acontecia ao mesmo tempo no Mundo, no Brasil e no Paraná
          </h2>
          {!isOpen && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-text-muted">
              <span className="inline-flex items-center gap-1">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]" />
                Antiguidade
              </span>
              <span aria-hidden="true">→</span>
              <span className="inline-flex items-center gap-1">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                1500 Colônia
              </span>
              <span aria-hidden="true">→</span>
              <span className="inline-flex items-center gap-1">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
                1822 Império
              </span>
              <span aria-hidden="true">→</span>
              <span>1930 Era Vargas</span>
              <span aria-hidden="true">→</span>
              <span>1988 Contemporâneo</span>
            </div>
          )}
        </div>

        <span className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--accent)]/45 bg-[var(--accent)]/14 px-4 text-xs font-semibold text-[var(--accent-text)] transition-colors group-hover:bg-[var(--accent)]/22">
          {isOpen ? (
            <>
              Recolher linha do tempo
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            </>
          ) : (
            <>
              Expandir linha do tempo
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            key="timeline-body"
            id="timeline-paralela-body"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={reduceMotion ? { duration: 0.1 } : { duration: 0.34, ease: [0.23, 1, 0.32, 1] }}
            className="overflow-hidden border-t border-line"
          >
            <div className="p-5 pt-4 sm:p-6 sm:pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-2xl text-sm text-text-soft">
                  Filtre por era histórica e navegue diretamente para a aula correspondente —
                  essencial para questões interdisciplinares do ENEM, UFPR e UEM.
                </p>
                <div className="flex items-center gap-2 text-xs text-text-muted">
                  <Compass className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                  <span>
                    Exibindo <strong className="text-text">{visibleMilestones.length}</strong> de{" "}
                    {MILESTONES.length} marcos
                  </span>
                </div>
              </div>

              {/* Filtros por era com pill animado */}
              <div
                role="tablist"
                aria-label="Filtrar linha do tempo por era histórica"
                className="mt-4 flex flex-wrap gap-2"
              >
                {ERAS.map((era) => {
                  const isActive = selectedEra === era.id;
                  return (
                    <button
                      key={era.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedEra(era.id)}
                      className={`relative isolate rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97] motion-reduce:transition-none ${
                        isActive
                          ? "border-transparent text-[var(--accent-text)]"
                          : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
                      }`}
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="history-era-pill"
                          transition={reduceMotion ? { duration: 0 } : { type: "spring", duration: 0.42, bounce: 0.16 }}
                          aria-hidden="true"
                          className="absolute inset-0 -z-10 rounded-full border border-[var(--accent)]/55 bg-[var(--accent)]/18"
                        />
                      ) : null}
                      {era.label}
                    </button>
                  );
                })}
              </div>

              {/* Cabeçalho das 3 trilhas em desktop */}
              <div
                aria-hidden="true"
                className="mt-5 hidden grid-cols-3 gap-3 px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted lg:grid"
              >
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#8B5CF6]" />
                  <span>História Geral</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                  <span>História do Brasil</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                  <span>Paraná / Contexto Regional</span>
                </div>
              </div>

              {/* Lista de marcos sincronizados com haste em gradiente */}
              <ol className="relative mt-4 space-y-4 before:pointer-events-none before:absolute before:bottom-4 before:left-3 before:top-4 before:w-[2px] before:bg-gradient-to-b before:from-[#8B5CF6]/70 before:via-[#10B981]/60 before:to-[#F59E0B]/70 sm:pl-2">
                {visibleMilestones.map((milestone, idx) => (
                  <motion.li
                    key={milestone.id}
                    initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={reduceMotion ? { duration: 0 } : { duration: 0.24, delay: Math.min(idx * 0.035, 0.25), ease: [0.23, 1, 0.32, 1] }}
                    className="relative pl-7 sm:pl-8"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute left-[7px] top-5 h-2.5 w-2.5 rounded-full border-2 border-bg bg-[var(--accent-soft)] shadow-[0_0_0_3px_rgba(139,92,246,0.25)]"
                    />

                    <div className="rounded-lg border border-line bg-bg/60 p-4 transition-colors hover:border-line-strong">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-sm font-semibold text-[var(--accent-text)] sm:text-base">
                          {milestone.period}
                        </span>
                        <span className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 text-[11px] font-medium text-text-soft">
                          {milestone.tag}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                        <TrackCard
                          columnLabel="História Geral"
                          accentHex="#8B5CF6"
                          icon="geral"
                          track={milestone.geral}
                        />
                        <TrackCard
                          columnLabel="Brasil"
                          accentHex="#10B981"
                          icon="brasil"
                          track={milestone.brasil}
                        />
                        <TrackCard
                          columnLabel="Paraná / Regional"
                          accentHex="#F59E0B"
                          icon="parana"
                          track={milestone.parana}
                        />
                      </div>
                    </div>
                  </motion.li>
                ))}
              </ol>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
