export type AccessType = "free" | "login_required" | "paid";

export const exams = [
  { id: "icar", name: "ICAR Exams", tests: 42, courses: 8 },
  { id: "ibps-afo", name: "IBPS AFO", tests: 36, courses: 5 },
  { id: "agri-supervisor", name: "Agriculture Supervisor", tests: 58, courses: 7 },
  { id: "state-agri", name: "State Agriculture Exams", tests: 74, courses: 12 },
  { id: "kvk-sau", name: "KVK and SAU Recruitments", tests: 24, courses: 4 },
  { id: "all-agri", name: "All Agriculture Practice", tests: 120, courses: 15 }
];

export const products = [
  {
    id: "foundation-batch",
    type: "Batch",
    title: "Agriculture Foundation Batch",
    exam: "All Agriculture Exams",
    price: 499,
    access: "paid" as AccessType,
    lessons: 120,
    tests: 35,
    notes: 85
  },
  {
    id: "ibps-afo-test-series",
    type: "Test Series",
    title: "IBPS AFO Bilingual Test Series",
    exam: "IBPS AFO",
    price: 199,
    access: "paid" as AccessType,
    lessons: 0,
    tests: 25,
    notes: 10
  },
  {
    id: "daily-free-quiz",
    type: "Free Quiz",
    title: "Daily Agriculture Free Quiz",
    exam: "All Exams",
    price: 0,
    access: "free" as AccessType,
    lessons: 0,
    tests: 1,
    notes: 0
  },
  {
    id: "soil-science-notes",
    type: "Notes",
    title: "Soil Science Bilingual Notes",
    exam: "All Exams",
    price: 49,
    access: "paid" as AccessType,
    lessons: 0,
    tests: 0,
    notes: 18
  }
];

export const demoQuestions = [
  {
    id: "q1",
    question_en: "Which nutrient is most associated with chlorophyll formation in crops?",
    question_hi: "फसलों में क्लोरोफिल निर्माण से सबसे अधिक संबंधित पोषक तत्व कौन सा है?",
    options_en: ["Nitrogen", "Potassium", "Calcium", "Sulphur"],
    options_hi: ["नाइट्रोजन", "पोटैशियम", "कैल्शियम", "सल्फर"],
    correct: 0,
    explanation_en: "Nitrogen is a major component of chlorophyll and amino acids.",
    explanation_hi: "नाइट्रोजन क्लोरोफिल और अमीनो अम्लों का प्रमुख घटक है।"
  },
  {
    id: "q2",
    question_en: "The ideal pH range for most field crops is generally considered:",
    question_hi: "अधिकांश खेत फसलों के लिए सामान्यतः उपयुक्त pH सीमा मानी जाती है:",
    options_en: ["3.5 to 4.5", "5.5 to 7.5", "8.5 to 10", "10 to 12"],
    options_hi: ["3.5 से 4.5", "5.5 से 7.5", "8.5 से 10", "10 से 12"],
    correct: 1,
    explanation_en: "Most crops perform best in slightly acidic to neutral soil.",
    explanation_hi: "अधिकांश फसलें हल्की अम्लीय से तटस्थ मिट्टी में बेहतर बढ़ती हैं।"
  },
  {
    id: "q3",
    question_en: "Drip irrigation is most useful for:",
    question_hi: "ड्रिप सिंचाई सबसे अधिक उपयोगी है:",
    options_en: ["Flooding fields", "Precise water application", "Harvesting", "Seed grading"],
    options_hi: ["खेतों में पानी भरने के लिए", "सटीक जल अनुप्रयोग के लिए", "कटाई के लिए", "बीज ग्रेडिंग के लिए"],
    correct: 1,
    explanation_en: "Drip irrigation applies water near the root zone with high efficiency.",
    explanation_hi: "ड्रिप सिंचाई जड़ क्षेत्र के पास अधिक दक्षता से पानी देती है।"
  }
];
