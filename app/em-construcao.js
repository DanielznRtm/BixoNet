"use client";

import { motion, MotionConfig } from "motion/react";

const surgir = (atraso) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: atraso, duration: 0.6 },
});

export default function EmConstrucao({ cidades, republicas }) {
  return (
    <MotionConfig reducedMotion="user">
      <main>
        <motion.div
          className="foguete"
          aria-hidden="true"
          initial={{ y: "70vh", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 50, damping: 11 }}
        >
          <motion.span
            style={{ rotate: -45 }}
            animate={{ y: [0, -10, 0] }}
            transition={{ delay: 1.8, duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            🚀
          </motion.span>
        </motion.div>

        <motion.h1 {...surgir(0.8)}>Em construção</motion.h1>

        <motion.p className="frase" {...surgir(1.1)}>
          Estamos neste exato momento construindo o BixoNet, um lugar na internet para que calouros possam se apoiar em uma decisão tão importante que é a mudança de cidade e o ingresso na Universidade
        </motion.p>

        <motion.div className="numeros" {...surgir(1.4)}>
          <p>
            <strong>{cidades}</strong> {cidades === 1 ? "cidade" : "cidades"}
          </p>
          <p>
            <strong>{republicas}</strong> {republicas === 1 ? "república" : "repúblicas"}
          </p>
        </motion.div>
      </main>
    </MotionConfig>
  );
}
