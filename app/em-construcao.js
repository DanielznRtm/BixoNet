"use client";

import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
// Com o "m" só entram no JavaScript os recursos de "domAnimation", em vez do Motion inteiro
import * as m from "motion/react-m";

const surgir = (atraso) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: atraso, duration: 0.6 },
});

export default function EmConstrucao({ cidades, republicas }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <main>
          <m.div
            className="foguete"
            aria-hidden="true"
            initial={{ y: "70vh", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 50, damping: 11 }}
          >
            <m.span
              style={{ rotate: -45 }}
              animate={{ y: [0, -10, 0] }}
              transition={{
                delay: 1.8,
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              🚀
            </m.span>
          </m.div>

          <m.h1 {...surgir(0.8)}>Em construção</m.h1>

          <m.p className="frase" {...surgir(1.1)}>
            Estamos neste exato momento construindo o BixoNet, um lugar na
            internet para que calouros possam se apoiar em uma decisão tão
            importante que é a mudança de cidade e o ingresso na Universidade
          </m.p>

          <m.div className="numeros" {...surgir(1.4)}>
            <p>
              <strong>{cidades}</strong> {cidades === 1 ? "cidade" : "cidades"}
            </p>
            <p>
              <strong>{republicas}</strong>{" "}
              {republicas === 1 ? "república" : "repúblicas"}
            </p>
          </m.div>
        </main>
      </LazyMotion>
    </MotionConfig>
  );
}
