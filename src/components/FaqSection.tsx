"use client";

import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";

const faqs = [
  {
    q: "Preciso já ter uma empresa?",
    a: "Não. O Programa NEOLEVEL foi especialmente desenvolvido para quem quer criar, assumir ou acelerar um negócio. Metodologia de excelência para herdeiros que ainda não assumiram a empresa, jovens com ideias de negócio e primeiros empreendedores começando do zero.",
  },
  {
    q: "Qual o diferencial da FIESC?",
    a: "Você terá acesso à inovação, conexões de alto nível e toda a estrutura da Academia FIESC de Negócios, referência em formação de lideranças para o setor produtivo em Santa Catarina.",
  },
  {
    q: "O curso é reconhecido?",
    a: "O NEOLEVEL é uma formação de elite focada em resultados práticos de aprendizagem. É um curso livre e seu valor está na metodologia hands-on, na expertise de seus mentores e nas conexões que você vai construir ao longo dos 2 anos convivendo com os melhores.",
  },
  {
    q: "Qual a duração do programa Neolevel?",
    a: "O Programa NEOLEVEL é estruturado para uma formação de 2 anos de ensino teórico e prático. Entre em contato para saber mais sobre o calendário atual.",
  },
  {
    q: "Quais os requisitos para inscrição?",
    a: "Não há exigência de formação anterior! O Neolevel é a porta de entrada ideal para jovens que estão concluindo o ensino médio ou já trilham os primeiros passos da carreira. O mais importante é ter sede de conhecimento e visão empreendedora.",
  },
  {
    q: "Onde acontecem as aulas e encontros?",
    a: "As atividades acontecem na sede da Academia FIESC de Negócios, localizada na Rod. Admar Gonzaga, 2765 - Itacorubi, Florianópolis/SC. Também há atividades práticas em empresas parceiras e possibilidade de missões nacionais e internacionais.",
  },
  {
    q: "Como funciona o processo de seleção para o Venture Capital?",
    a: "Ao final do programa, os melhores projetos desenvolvidos pelos Neoleaders são selecionados para receber um aporte de até US$5.000 em Venture Capital. A avaliação considera critérios como inovação, viabilidade e potencial de impacto no mercado.",
  },
  {
    q: "Há bolsas ou descontos disponíveis?",
    a: "O Programa NEOLEVEL oferece diferentes condições de pagamento e possibilidades para jovens talentos. Entre em contato com nosso time comercial para conhecer as opções disponíveis e encontre a melhor forma de investir no seu futuro.",
  },
  {
    q: "Como posso entrar em contato?",
    a: "Você pode entrar em contato pelo WhatsApp (48) 99669-0119, pelo e-mail oficialneolevel@gmail.com, ou preenchendo o formulário de inscrição aqui no site. Nossa equipe responderá o mais rápido possível!",
  },
];

function FaqItem({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="rounded-2xl border overflow-hidden"
      style={{
        background: open ? "rgba(6,249,250,0.04)" : "rgba(255,255,255,0.03)",
        borderColor: open ? "rgba(6,249,250,0.2)" : "rgba(255,255,255,0.07)",
        transition: "background 0.3s, border-color 0.3s",
      }}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 p-6 text-left"
      >
        <span
          className="font-semibold text-white text-base"
          style={{ fontFamily: "Sora, sans-serif" }}
        >
          {q}
        </span>
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200"
          style={{
            background: open ? "rgba(6,249,250,0.15)" : "rgba(255,255,255,0.05)",
          }}
        >
          {open ? (
            <Minus size={14} style={{ color: "#06F9FA" }} />
          ) : (
            <Plus size={14} style={{ color: "#D9D9D9" }} />
          )}
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <p className="px-6 pb-6 text-[#D9D9D9]/75 text-sm leading-relaxed">
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// 17/12/2026 (velocidade no celular): o player do YouTube (~1 MB) só carrega no clique.
// Antes disso fica só a capa do vídeo com o botão de play.
function YouTubeFacade({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        src={`https://www.youtube.com/embed/${id}?autoplay=1`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="w-full h-full"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Assistir ao vídeo: ${title}`}
      className="relative block w-full h-full cursor-pointer group"
    >
      <picture>
        <source type="image/webp" srcSet={`https://i.ytimg.com/vi_webp/${id}/maxresdefault.webp`} />
        <img
          src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </picture>
      <span className="absolute inset-0 flex items-center justify-center">
        <svg
          viewBox="0 0 68 48"
          width="68"
          height="48"
          aria-hidden="true"
          className="opacity-90 group-hover:opacity-100 transition-opacity duration-200"
        >
          <path
            d="M66.52,7.74c-0.78-2.93-2.49-5.41-5.42-6.19C55.79,.13,34,0,34,0S12.21,.13,6.9,1.55 C3.97,2.33,2.27,4.81,1.48,7.74C0.06,13.05,0,24,0,24s0.06,10.95,1.48,16.26c0.78,2.93,2.49,5.41,5.42,6.19 C12.21,47.87,34,48,34,48s21.79-0.13,27.1-1.55c2.93-0.78,4.64-3.26,5.42-6.19C67.94,34.95,68,24,68,24S67.94,13.05,66.52,7.74z"
            fill="#f00"
          />
          <path d="M 45,24 27,14 27,34" fill="#fff" />
        </svg>
      </span>
    </button>
  );
}

export function FaqSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section id="faq" className="py-20 md:py-28 px-4 sm:px-6 relative overflow-hidden" style={{ background: "rgba(18,32,58,0.88)" }}>
      <div className="max-w-3xl mx-auto" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span
            className="text-xs font-semibold tracking-[0.2em] uppercase"
            style={{ color: "#06F9FA", fontFamily: "Sora, sans-serif" }}
          >
            Dúvidas frequentes
          </span>
          <h2
            className="text-4xl md:text-5xl font-bold text-white mt-3"
            style={{ fontFamily: "Sora, sans-serif" }}
          >
            Perguntas Frequentes
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mb-10 rounded-xl overflow-hidden"
          style={{ aspectRatio: "16/9", background: "rgba(0,0,0,0.3)" }}
        >
          <YouTubeFacade id="pOw5la4MdDs" title="Neolevel" />
        </motion.div>

        <div className="flex flex-col gap-3">
          {faqs.map((faq, i) => (
            <FaqItem key={faq.q} q={faq.q} a={faq.a} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
