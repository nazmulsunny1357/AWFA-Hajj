export type JourneyStep = {
  name: string;
  description: string;
};

export const journeySteps = [
  {
    name: "ইহরাম",
    description: "হজ সফরের সূচনাপর্ব।",
  },
  {
    name: "তাওয়াফে কুদুম",
    description: "মক্কায় আগমনের পরের সফরধাপ।",
  },
  {
    name: "সায়ী",
    description: "সায়ীর পর্যায়।",
  },
  {
    name: "মিনায় রাত্রিযাপন",
    description: "মিনায় অবস্থানের পর্যায়।",
  },
  {
    name: "আরাফায় অবস্থান",
    description: "আরাফায় অবস্থানের পর্যায়।",
  },
  {
    name: "মুজদালিফা",
    description: "মুজদালিফায় অবস্থানের পর্যায়।",
  },
  {
    name: "কংকর নিক্ষেপ",
    description: "কংকর নিক্ষেপের পর্যায়।",
  },
  {
    name: "কুরবানী",
    description: "কুরবানীর পর্যায়।",
  },
  {
    name: "মাথা মুণ্ডানো",
    description: "মাথা মুণ্ডানোর পর্যায়।",
  },
  {
    name: "তাওয়াফে ইফাদা",
    description: "তাওয়াফে ইফাদার পর্যায়।",
  },
  {
    name: "বিদায়ী তাওয়াফ",
    description: "বিদায়ী তাওয়াফের মাধ্যমে সফরের শেষ ধাপ।",
  },
] satisfies readonly JourneyStep[];
