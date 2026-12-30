// The library of teaching moves. Evidence labels are a first judgement and should be checked against the literature.
export type Move = { name: string; phase: "start" | "middle" | "end"; purpose: string; minutes: number; size: string; prep: "low" | "medium" | "high"; principle: string; evidence: "strong" | "moderate" | "emerging"; watch: string };
const m = (name: string, phase: Move["phase"], purpose: string, minutes: number, size: string, prep: Move["prep"], principle: string, evidence: Move["evidence"], watch: string): Move => ({ name, phase, purpose, minutes, size, prep, principle, evidence, watch });

export const MOVES: Move[] = [
  m("Predict, then reveal", "start", "Make students commit to a view before they learn", 5, "Any", "low", "Generating an answer first", "moderate", "Falls flat if you never return to the prediction"),
  m("Struggle before teaching", "start", "Groups attempt a problem before the method is taught", 15, "Up to 100", "high", "Productive failure", "moderate", "Frustrating without a clear consolidation afterwards"),
  m("Retrieval warm-up", "start", "Recall earlier ideas without notes", 5, "Any", "low", "Retrieval practice", "strong", "Keep it unmarked, or it feels like a test"),
  m("Story or case hook", "start", "Open with a real person facing the problem", 6, "Any", "medium", "Situated learning, curiosity", "moderate", "A vivid story can crowd out the idea"),
  m("Spot the misconception", "start", "Show a plausible wrong claim to pull apart", 7, "Any", "medium", "Conceptual change", "moderate", "Always resolve it clearly"),
  m("Worked example, then fade", "middle", "Model one, then remove steps gradually", 15, "Any", "medium", "Cognitive load theory", "strong", "Less useful for students who are already expert"),
  m("Peer instruction", "middle", "Vote, argue with a neighbour, vote again", 10, "Any", "medium", "Active and collaborative learning", "strong", "Needs a question that splits the room"),
  m("Think, pair, share", "middle", "A quick turn for everyone to speak", 7, "Any", "low", "Active learning", "moderate", "Weak if the question has one obvious answer"),
  m("Jigsaw", "middle", "Each student masters a part, then teaches it", 30, "Up to 60", "high", "Cooperative learning", "moderate", "One unprepared student leaves a gap"),
  m("Role play with evidence cards", "middle", "Argue from a position using evidence", 25, "Up to 60", "high", "Argumentation, perspective taking", "moderate", "Debrief, or students remember the acting only"),
  m("Contrasting cases", "middle", "Compare two cases to find what matters", 15, "Any", "medium", "Analogical comparison", "moderate", "Choose cases that differ in one key way"),
  m("Self-explanation prompts", "middle", "Students explain why each step works", 8, "Any", "low", "Self-explanation", "strong", "Prompts that are too broad get shallow answers"),
  m("Concept map in pairs", "middle", "Show how ideas connect", 12, "Any", "low", "Elaboration", "moderate", "Give the key terms to start"),
  m("Critique an AI answer", "middle", "Find errors and gaps in a generated response", 15, "Any", "medium", "Evaluative judgement", "emerging", "Students need criteria, or they skim"),
  m("Teach-back", "middle", "Explain the idea to a partner as if new", 8, "Any", "low", "Learning by teaching", "moderate", "Partner needs a role, such as asking one question"),
  m("Studio critique", "middle", "Peers give structured feedback on drafts", 25, "Up to 40", "medium", "Formative feedback", "moderate", "Without a rubric it turns into praise"),
  m("Exit ticket", "end", "One question to see what landed", 3, "Any", "low", "Formative assessment", "strong", "Act on it next time, or students stop trying"),
  m("Return to the prediction", "end", "Revisit the opening view and explain any change", 6, "Any", "low", "Metacognition", "moderate", "Needs the first answers to be recorded"),
  m("Transfer to a new case", "end", "Apply the idea somewhere unfamiliar", 10, "Any", "medium", "Transfer", "moderate", "Too big a jump discourages"),
  m("Muddiest point", "end", "Name what is still unclear", 3, "Any", "low", "Metacognition, feedback to teacher", "moderate", "Only useful if you answer it"),
  m("Brain dump", "end", "Write everything remembered, then check", 5, "Any", "low", "Retrieval practice", "strong", "Allow time to compare with notes"),
  m("One-minute verdict", "end", "Take and justify a position", 5, "Any", "low", "Argumentation", "emerging", "Ask for a reason, not just a side"),
];
