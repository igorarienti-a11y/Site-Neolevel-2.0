"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";

const HeroOrb = dynamic(() => import("./HeroOrb").then((m) => ({ default: m.HeroOrb })), {
  ssr: false,
});

const headline = "A próxima geração de líderes está sendo formada aqui";
const words = headline.split(" ");

// 17/12/2026 (velocidade no celular): a esfera 3D (Three.js) só existe no desktop.
// Antes o código dela baixava e rodava também no celular, escondido. Agora só carrega
// em tela >= 768 px, quando o topo está na tela e o navegador fica livre; e pausa
// a animação quando o topo sai da tela.
function HeroOrbLazy() {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia("(min-width: 768px)");
    let idle: number | undefined;
    let started = false;

    const io = new IntersectionObserver((entries) => {
      const visible = entries.some((e) => e.isIntersecting);
      setActive(visible);
      if (visible && mq.matches && !started) {
        started = true;
        const ric =
          window.requestIdleCallback ??
          ((cb: () => void) => window.setTimeout(cb, 300) as unknown as number);
        idle = ric(() => setShow(true), { timeout: 2500 });
      }
    });
    io.observe(el);

    // quem abre no celular e gira para uma tela larga também recebe a esfera
    const onChange = () => {
      if (mq.matches) {
        io.unobserve(el);
        io.observe(el);
      }
    };
    mq.addEventListener("change", onChange);

    return () => {
      io.disconnect();
      mq.removeEventListener("change", onChange);
      if (idle !== undefined) {
        if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
        else window.clearTimeout(idle);
      }
    };
  }, []);

  return (
    <div ref={ref} className="absolute inset-0 pointer-events-none hidden md:block">
      {show && <HeroOrb active={active} />}
    </div>
  );
}

export function HeroSection() {
  const chevronRef = useRef<HTMLDivElement>(null);
  const chevronInView = useInView(chevronRef, { once: false, amount: 0.5 });

  return (
    <section
      className="relative flex flex-col items-center justify-center overflow-hidden"
      style={{ background: "rgba(14,26,43,0.6)", height: "100dvh", paddingTop: "72px", paddingBottom: "40px" }}
    >
      <div className="absolute inset-0 grid-lines" />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% -5%, rgba(6,249,250,0.13) 0%, transparent 65%)",
        }}
      />

      <HeroOrbLazy />

      <div
        className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
        style={{ background: "linear-gradient(to top, #1E1E1E, transparent)" }}
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex flex-col items-start gap-3 lg:gap-4 xl:gap-5 w-full md:max-w-[52%]">

          {/* 17/12/2026: selo, título e parágrafo aparecem já na primeira pintura (antes nasciam
              com opacity:0 e só surgiam depois do JavaScript, o que segurava o LCP no celular) */}
          <div
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#06F9FA]/25 bg-[#06F9FA]/5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#06F9FA] animate-pulse shrink-0" />
            <span
              className="text-[#06F9FA] text-xs font-semibold tracking-[0.2em] uppercase"
              style={{ fontFamily: "Sora, sans-serif" }}
            >
              Business School · FIESC
            </span>
          </div>

          <h1
            className="text-[1.9rem] sm:text-[2.2rem] md:text-[2.5rem] lg:text-[2.9rem] xl:text-[3.4rem] 2xl:text-[3.8rem] font-bold leading-[1.15]"
            style={{ fontFamily: "Sora, sans-serif" }}
          >
            {words.map((word, i) => {
              const isHighlight = word === "líderes";
              return (
                <span
                  key={i}
                  className={`inline-block mr-[0.22em] ${isHighlight ? "neon-text-glow" : ""}`}
                  style={{ color: isHighlight ? "#06F9FA" : "#FFFFFF" }}
                >
                  {word}
                </span>
              );
            })}
          </h1>

          <p className="text-[#D9D9D9] text-sm sm:text-base leading-relaxed max-w-md">
            Business School exclusiva para jovens que querem empreender, liderar ou mesmo suceder a gestão familiar, em negócios de alta performance.
          </p>

          {/* Botões e números: entrada em CSS puro (hero-fade em globals.css), sem depender do JavaScript */}
          <div
            className="hero-fade flex flex-wrap items-center gap-3"
            style={{ animationDelay: "0.15s" }}
          >
            <a
              href="#inscricao"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-sm sm:text-base transition-all duration-200 hover:-translate-y-0.5"
              style={{ background: "#06F9FA", color: "#12203A" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.boxShadow =
                  "0 0 30px rgba(6,249,250,0.35), 0 8px 32px rgba(6,249,250,0.15)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.boxShadow = "none";
              }}
            >
              Inicie sua jornada agora
              <ArrowRight size={16} />
            </a>

            <a
              href="#diferenciais"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border font-semibold text-sm sm:text-base transition-all duration-200 hover:bg-white/5"
              style={{ borderColor: "rgba(255,255,255,0.15)", color: "#D9D9D9" }}
            >
              Conheça o NEOLEVEL
            </a>
          </div>

          <div
            className="flex items-center justify-start gap-6 sm:gap-16 flex-wrap mt-3 lg:mt-5 xl:mt-8 w-full"
          >
            {[
              { value: "17–30", label: "anos" },
              { value: "25", label: "vagas por turma" },
              { value: "1.200", label: "horas/aula" },
            ].map((stat, i) => (
              <div
                key={stat.label}
                className="hero-fade flex flex-col items-center text-center"
                style={{ animationDelay: `${0.3 + i * 0.1}s` }}
              >
                <div
                  className="text-2xl sm:text-3xl font-bold"
                  style={{ fontFamily: "Sora, sans-serif", color: "#06F9FA" }}
                >
                  {stat.value}
                </div>
                <div className="text-[10px] sm:text-xs text-[#D9D9D9]/55 uppercase tracking-widest mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>

      <motion.div
        ref={chevronRef}
        className="absolute bottom-6 left-1/2 -translate-x-1/2"
        animate={chevronInView ? { y: [0, 6, 0] } : { y: 0 }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <ChevronDown size={20} style={{ color: "rgba(6,249,250,0.5)" }} />
      </motion.div>
    </section>
  );
}
