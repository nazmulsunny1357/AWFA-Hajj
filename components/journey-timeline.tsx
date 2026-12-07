"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef, useState } from "react";
import { journeySteps } from "@/data/journey";
import { BookingTrigger } from "@/components/inquiry-form";

const desktopNodes = journeySteps.map((_, index) => ({
  x: index % 2 === 0 ? 150 : 850,
  y: 38 + (index * 684) / (journeySteps.length - 1),
}));

const desktopPath = desktopNodes.reduce((path, node, index) => {
  if (index === 0) return `M ${node.x} ${node.y}`;

  const previous = desktopNodes[index - 1];
  const middleX = (previous.x + node.x) / 2;
  return `${path} C ${middleX} ${previous.y}, ${middleX} ${node.y}, ${node.x} ${node.y}`;
}, "");

const mobileNodes = journeySteps.map((_, index) => ({
  x: 80,
  y: 28 + (index * 620) / (journeySteps.length - 1),
}));

const revealEndProgress = 0.75;

function formatBengaliNumber(value: number) {
  return value.toLocaleString("bn-BD");
}

export default function JourneyTimeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const nextIndex = Math.min(
      Math.floor((progress / revealEndProgress) * journeySteps.length),
      journeySteps.length - 1,
    );
    setActiveStepIndex(nextIndex);
  });

  const activeStep = journeySteps[activeStepIndex];
  const routeProgress = useTransform(
    scrollYProgress,
    [0, revealEndProgress, 1],
    reducedMotion ? [1, 1, 1] : [0, 1, 1],
  );
  const activeCounter = `${formatBengaliNumber(activeStepIndex + 1)}/১১`;

  return (
    <section
      ref={sectionRef}
      id="journey"
      aria-labelledby="journey-title"
      className="relative min-h-[500svh] scroll-mt-16"
    >
      <div className="sticky top-0 h-svh">
        <div className="mx-auto flex h-full max-w-7xl flex-col px-5 pt-20 pb-5 sm:px-8 sm:pt-24 lg:px-8 lg:py-16">
          <div className="shrink-0">
            <p className="text-sm font-bold text-emerald-700">হজের যাত্রাপথ</p>
            <h2
              id="journey-title"
              className="mt-2 text-2xl font-bold text-emerald-950 sm:text-3xl"
            >
              ধাপে ধাপে হজের সফর
            </h2>
          </div>

          <div className="mt-4 grid min-h-0 flex-1 grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3 lg:mt-0 lg:grid-cols-[1.1fr_.9fr] lg:gap-14">
            <svg
              viewBox="0 0 160 676"
              role="img"
              aria-label="হজের ১১টি ধাপের উল্লম্ব যাত্রাপথ"
              className="h-full max-h-[34rem] w-full lg:hidden"
            >
              <path
                d="M 80 28 L 80 648"
                fill="none"
                stroke="#d6d3d1"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <motion.path
                d="M 80 28 L 80 648"
                fill="none"
                stroke="#059669"
                strokeWidth="4"
                strokeLinecap="round"
                style={{ pathLength: routeProgress }}
              />
              {mobileNodes.map((node, index) => (
                <motion.g
                  key={journeySteps[index].name}
                  initial={false}
                  animate={{
                    opacity: index <= activeStepIndex ? 1 : 0.38,
                  }}
                  transition={{ duration: reducedMotion ? 0 : 0.25 }}
                >
                  <motion.circle
                    cx={node.x}
                    cy={node.y}
                    r={index === activeStepIndex ? 17 : 14}
                    fill={index <= activeStepIndex ? "#047857" : "#a8a29e"}
                    animate={{
                      filter:
                        index === activeStepIndex
                          ? "drop-shadow(0 0 8px #fbbf24)"
                          : "drop-shadow(0 0 0px transparent)",
                    }}
                    transition={{ duration: reducedMotion ? 0 : 0.25 }}
                  />
                  <text
                    x={node.x}
                    y={node.y + 5}
                    textAnchor="middle"
                    className="fill-white text-[16px] font-bold"
                  >
                    {formatBengaliNumber(index + 1)}
                  </text>
                </motion.g>
              ))}
            </svg>

            <svg
              viewBox="0 0 1000 760"
              role="img"
              aria-label="হজের ১১টি ধাপের আঁকাবাঁকা যাত্রাপথ"
              className="hidden h-[72svh] max-h-[42rem] min-h-[28rem] w-full overflow-visible lg:block"
            >
              <path
                d={desktopPath}
                fill="none"
                stroke="#d6d3d1"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <motion.path
                d={desktopPath}
                fill="none"
                stroke="#059669"
                strokeWidth="6"
                strokeLinecap="round"
                style={{ pathLength: routeProgress }}
              />
              {desktopNodes.map((node, index) => {
                const isLeft = node.x < 500;
                return (
                  <motion.g
                    key={journeySteps[index].name}
                    initial={false}
                    animate={{
                      opacity: index <= activeStepIndex ? 1 : 0.35,
                    }}
                    transition={{ duration: reducedMotion ? 0 : 0.25 }}
                  >
                    <motion.circle
                      cx={node.x}
                      cy={node.y}
                      r={index === activeStepIndex ? 19 : 15}
                      fill={index <= activeStepIndex ? "#047857" : "#a8a29e"}
                      animate={{
                        filter:
                          index === activeStepIndex
                            ? "drop-shadow(0 0 10px #fbbf24)"
                            : "drop-shadow(0 0 0px transparent)",
                      }}
                      transition={{ duration: reducedMotion ? 0 : 0.25 }}
                    />
                    <text
                      x={node.x}
                      y={node.y + 5}
                      textAnchor="middle"
                      className="fill-white text-[16px] font-bold"
                    >
                      {formatBengaliNumber(index + 1)}
                    </text>
                    <text
                      x={node.x + (isLeft ? 32 : -32)}
                      y={node.y + 5}
                      textAnchor={isLeft ? "start" : "end"}
                      className="fill-emerald-950 text-[24px] font-semibold"
                    >
                      {journeySteps[index].name}
                    </text>
                  </motion.g>
                );
              })}
            </svg>

            <div className="min-w-0">
              <p
                aria-live="polite"
                aria-atomic="true"
                className="mb-4 inline-flex rounded-full bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-900"
              >
                {activeCounter}
              </p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={activeStep.name}
                  initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
                  transition={{ duration: reducedMotion ? 0 : 0.25 }}
                  aria-live="polite"
                  aria-atomic="true"
                >
                  <p className="text-sm font-semibold text-emerald-700">
                    ধাপ {formatBengaliNumber(activeStepIndex + 1)}
                  </p>
                  <h3 className="mt-2 text-2xl leading-snug font-bold text-emerald-950 sm:text-3xl lg:text-4xl">
                    {activeStep.name}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-stone-600 sm:text-base">
                    {activeStep.description}
                  </p>
                  {activeStepIndex === journeySteps.length - 1 ? (
                    <BookingTrigger className="mt-6 rounded-full bg-emerald-900 px-6 py-3 font-bold text-white transition-colors hover:bg-emerald-800">
                      বুকিং সম্পর্কে জানুন
                    </BookingTrigger>
                  ) : null}
                </motion.article>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
