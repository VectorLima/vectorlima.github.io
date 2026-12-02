// Adaptado do componente Scroll Progress do registro Magic UI.
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, useScroll } from 'motion/react';

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return createElement(motion.div, {
    className: 'reading-progress',
    style: { scaleX: scrollYProgress }
  });
}

createRoot(document.getElementById('progress')).render(createElement(ScrollProgress));
