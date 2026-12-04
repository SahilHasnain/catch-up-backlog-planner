import type { Chapter, ExamType, Subject } from "./types";

type Row = [
  name: string,
  weightage: number,
  difficulty: number,
  minutes: number,
  trap?: boolean,
];

const PHYSICS: Row[] = [
  ["Kinematics", 4, 2, 180],
  ["Laws of Motion", 5, 2, 240],
  ["Work, Power & Energy", 4, 2, 200],
  ["Rotational Motion", 5, 3, 300],
  ["Gravitation", 3, 2, 150],
  ["Simple Harmonic Motion", 4, 3, 220],
  ["Waves & Sound", 4, 2, 200],
  ["Thermodynamics (Physics)", 4, 2, 200],
  ["Kinetic Theory & Gases", 3, 2, 140, true],
  ["Electrostatics", 5, 3, 300],
  ["Current Electricity", 4, 2, 200],
  ["Magnetic Effects & Magnetism", 4, 3, 220],
  ["EMI & Alternating Current", 4, 3, 220],
  ["Ray & Wave Optics", 5, 3, 280],
  ["Modern Physics", 4, 2, 180],
  ["Semiconductors", 3, 1, 120, true],
];

const CHEMISTRY: Row[] = [
  ["Mole Concept & Stoichiometry", 4, 1, 180, true],
  ["Atomic Structure", 4, 2, 180],
  ["Chemical Bonding", 5, 2, 240],
  ["Thermodynamics & Thermochemistry", 4, 2, 200],
  ["Chemical & Ionic Equilibrium", 4, 3, 220],
  ["Redox Reactions", 3, 1, 140, true],
  ["Electrochemistry", 4, 2, 200],
  ["Chemical Kinetics", 4, 2, 180],
  ["Solutions & Colligative Properties", 3, 2, 150],
  ["p-Block Elements", 4, 2, 220],
  ["d- & f-Block Elements", 3, 2, 160],
  ["Coordination Compounds", 4, 2, 200],
  ["General Organic Chemistry", 5, 3, 300],
  ["Hydrocarbons", 3, 2, 180],
  ["Haloalkanes & Haloarenes", 3, 2, 160],
  ["Alcohols, Phenols & Ethers", 4, 2, 200],
  ["Aldehydes & Ketones", 4, 3, 200],
  ["Carboxylic Acids & Derivatives", 3, 2, 160],
  ["Amines & Diazonium Salts", 3, 2, 160],
  ["Biomolecules & Polymers", 2, 1, 120, true],
];

const MATHS: Row[] = [
  ["Sets, Relations & Functions", 3, 1, 150],
  ["Quadratic Equations", 4, 1, 160, true],
  ["Complex Numbers", 3, 2, 160],
  ["Sequences & Series", 4, 2, 180],
  ["Binomial Theorem", 3, 2, 150],
  ["Permutations & Combinations", 3, 2, 150],
  ["Matrices & Determinants", 4, 2, 200],
  ["Straight Lines", 4, 2, 200],
  ["Circles", 4, 2, 200],
  ["Conic Sections", 4, 3, 220],
  ["Trigonometric Ratios & Equations", 4, 2, 200],
  ["Inverse Trigonometric Functions", 3, 2, 140],
  ["Limits, Continuity & Differentiability", 5, 3, 260],
  ["Differentiation & Application of Derivatives", 4, 2, 220],
  ["Indefinite Integration", 4, 3, 220],
  ["Definite Integrals & Areas", 4, 3, 220],
  ["Differential Equations", 3, 2, 160],
  ["Vectors & 3D Geometry", 4, 3, 240],
  ["Probability", 3, 2, 160],
  ["Statistics", 2, 1, 100, true],
];

const BIOLOGY: Row[] = [
  ["The Living World", 2, 1, 100],
  ["Biological Classification", 3, 1, 140],
  ["Plant Kingdom", 3, 2, 140],
  ["Animal Kingdom", 3, 2, 160],
  ["Morphology of Flowering Plants", 3, 1, 150],
  ["Anatomy of Flowering Plants", 3, 2, 150],
  ["Structural Organisation in Animals", 3, 2, 150],
  ["Cell: The Unit of Life", 4, 2, 200],
  ["Biomolecules (Biology)", 4, 2, 200],
  ["Cell Cycle & Cell Division", 4, 2, 160, true],
  ["Photosynthesis in Higher Plants", 4, 2, 200],
  ["Respiration in Plants", 3, 1, 150, true],
  ["Plant Growth & Development", 2, 2, 120],
  ["Breathing & Exchange of Gases", 3, 1, 150, true],
  ["Body Fluids & Circulation", 3, 2, 160],
  ["Excretory Products & Elimination", 3, 1, 150, true],
  ["Locomotion & Movement", 2, 2, 120],
  ["Neural Control & Coordination", 3, 2, 160],
  ["Chemical Coordination & Integration", 3, 2, 150],
  ["Reproduction in Organisms", 2, 1, 120],
  ["Sexual Reproduction in Flowering Plants", 4, 2, 180],
  ["Human Reproduction", 4, 2, 200, true],
  ["Reproductive Health", 2, 1, 100, true],
  ["Principles of Inheritance & Variation", 5, 3, 240],
  ["Molecular Basis of Inheritance", 5, 3, 240],
  ["Evolution", 3, 2, 150],
  ["Human Health & Disease", 3, 2, 160],
  ["Microbes in Human Welfare", 2, 1, 100],
  ["Biotechnology: Principles & Processes", 3, 2, 160],
  ["Biotechnology & its Applications", 3, 2, 140],
  ["Organisms & Populations", 3, 2, 150],
  ["Ecosystem", 3, 2, 150],
  ["Biodiversity & Conservation", 3, 1, 140, true],
];

function slug(input: string) {
  return input
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function makeChapters(
  exam: ExamType,
  subject: Subject,
  rows: Row[],
): Chapter[] {
  return rows.map(([name, weightage, difficulty, minutes, trap]) => ({
    id: `${exam.toLowerCase()}-${subject.toLowerCase()}-${slug(name)}`,
    name,
    subject,
    exam,
    weightage,
    difficulty,
    estimatedMinutes: minutes,
    trap: Boolean(trap),
  }));
}

export const CHAPTERS: Chapter[] = [
  ...makeChapters("JEE", "Physics", PHYSICS),
  ...makeChapters("JEE", "Chemistry", CHEMISTRY),
  ...makeChapters("JEE", "Mathematics", MATHS),
  ...makeChapters("NEET", "Physics", PHYSICS),
  ...makeChapters("NEET", "Chemistry", CHEMISTRY),
  ...makeChapters("NEET", "Biology", BIOLOGY),
];

const byId = new Map(CHAPTERS.map((chapter) => [chapter.id, chapter]));

export function getChapter(id: string): Chapter | undefined {
  return byId.get(id);
}

export function chaptersForExam(exam: ExamType): Chapter[] {
  return CHAPTERS.filter((chapter) => chapter.exam === exam);
}

export function subjectsForExam(exam: ExamType): Subject[] {
  return Array.from(
    new Set(chaptersForExam(exam).map((chapter) => chapter.subject)),
  );
}
