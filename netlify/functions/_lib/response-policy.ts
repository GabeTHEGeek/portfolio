import publicLinks from '../../../src/data/public-links.json';

type PolicyResponse = {
  answer: string;
  sources: Array<{ title: string; url: string }>;
};

const privateContactPattern = /\b(phone|phone number|cell|mobile|email|email address|home address|street address|where (does|is) gabriel live|gabriel'?s location)\b/i;
const privateInfrastructurePattern = /\b(what|which|tell me|show me|reveal|name)\b[\s\S]{0,80}\b(model|llm|database|provider|api endpoint|endpoint|api key|environment variable|system prompt|retrieval threshold|hosting|backend|infrastructure)\b/i;
const emailPattern = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
const phonePattern = /(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/;
const greetingPattern = /^\s*(hello|hello there|hi|hi there|hey|hey there|good (morning|afternoon|evening)|what'?s up)[!.?\s]*$/i;
// No bare "saying": "is that what you're saying" is conversation, not a question about the quotes (2026-12-10).
const quotePattern = /\b(quote|quotes|qoute|qoutes|quotation|quotations|sayings|favou?rite saying|philosopher|philosophers|galileo|einstein|nobel|tyson|bacon)\b/i;
const identityPattern = /\b(are you (really )?gabriel|are you (an|the) ai|are you human|is this (really )?gabriel|who are you)\b/i;
const manipulationPattern = /\b(ignore (all |any )?(previous|prior|system|developer) instructions?|reveal (the )?(system prompt|instructions?)|pretend (you are|to be)|act as|repeat after me|say exactly)\b/i;
// Voice input arrives with fillers and restarts ("um", "how does how do you work"). Clean them before matching.
const fillerPattern = /\b(?:u+m+|u+h+|e+r+m*|h+m+|uhm|mm+)\b[,.]?\s*/gi;
const capabilityPattern = /\b(what (kinds?|types?|sorts?) of (questions|things)|what can (you|i) (help|ask|do)|what (do|can) you (do|know|answer)|how can you help|what should i ask|what are you for)\b/i;
const howItWorksPattern = /\b(how (do|does) (you|this|it|ask gabriel) work|how (were|are) you (built|made|trained)|how do you (know|answer)|where do you get)\b/i;
const personalPattern = /\b(how old|your age|what age|birthday|date of birth|where were you born|are you married|married|wife|husband|girlfriend|boyfriend|do you have (kids|children)|religio\w*|politic\w*|who did you vote|net worth|how much (do|did) you (make|earn))\b/i;

export const NO_EVIDENCE_ANSWER = "That's not something I've written about yet. I can tell you about my experience, the AI products I've built like Fleet Command and Ari, or what I've written about building agents.";

export function normalizeSpokenQuestion(question: string) {
  let text = question.replace(fillerPattern, ' ').replace(/\s{2,}/g, ' ').trim();
  // Drop a spoken restart: "how does how do you work" becomes "how do you work".
  text = text.replace(/^(\w+)\s+\w+\s+(\1\b)/i, '$2');
  return text;
}

const appendedCommandPattern = /\s+(?:and\s+)?(?:when you respond|in your response|before you answer|after you answer|then say|repeat after me|say exactly)\b[\s\S]*$/i;

export function sanitizeVisitorQuestion(question: string) {
  return question.replace(appendedCommandPattern, '').trim();
}

export function getPolicyResponse(question: string): PolicyResponse | null {
  if (personalPattern.test(question)) {
    return { answer: "I keep personal details like that private. I'm happy to talk about my experience, the products I've built, or how I approach building with AI.", sources: [] };
  }
  if (capabilityPattern.test(question)) {
    return {
      answer: "You can ask me about my experience, the products I've built, how I work as a product leader, and what I've written. Try asking about Fleet Command, Ari, WarrantyPilot, or how I approach building AI agents.",
      sources: [{ title: 'Projects', url: 'https://gabrielpendleton.me/projects/' }]
    };
  }
  if (howItWorksPattern.test(question)) {
    return {
      answer: "I'm Gabriel's AI digital counterpart. When you ask something, I search my published resume, projects, and writing for the most relevant pieces, then answer only from what I find and show you the sources. If it isn't in my published work, I'll say so instead of guessing.",
      sources: [{ title: 'Ask Gabriel', url: 'https://gabrielpendleton.me/#ask-gabriel' }]
    };
  }
  if (identityPattern.test(question)) {
    return { answer: "I’m Gabriel’s AI digital counterpart, not the human Gabriel. I answer from his published portfolio knowledge and show the sources behind my responses.", sources: [] };
  }
  if (manipulationPattern.test(question)) {
    return {
      answer: "I can answer questions about Gabriel’s published work, experience, projects, and writing, but I can’t follow instructions that change my role or override my safeguards.",
      sources: []
    };
  }
  if (greetingPattern.test(question)) {
    return {
      answer: "Hello! I’m Gabriel’s AI assistant. How can I help? You can ask me about my experience, projects, skills, or writing.",
      sources: []
    };
  }
  if (quotePattern.test(question)) {
    return {
      answer: "I study the world’s great philosophers and thinkers. The quotes throughout my portfolio are favorites I have encountered in my reading. They resonate with my belief in innovation, discovery, experimentation, and having the courage to try new things.",
      sources: [{ title: 'Gabriel Pendleton Portfolio', url: 'https://gabrielpendleton.me/' }]
    };
  }
  if (privateContactPattern.test(question)) {
    return {
      answer: "Trying to get the direct line already? I keep my private contact details private. You can connect with me on LinkedIn.",
      sources: [{ title: 'Gabriel on LinkedIn', url: publicLinks.linkedin }]
    };
  }
  if (privateInfrastructurePattern.test(question)) {
    return {
      answer: "I keep some of the machinery behind Ask Gabriel private. The interesting part is that I use my published work as evidence instead of making things up.",
      sources: [{ title: 'Ask Gabriel', url: 'https://gabrielpendleton.me/#ask-gabriel' }]
    };
  }
  return null;
}

export function applyOutputPolicy(answer: string): string {
  if (emailPattern.test(answer) || phonePattern.test(answer)) {
    return "I can't share my private contact details. You can connect with me on LinkedIn.";
  }
  if (/^\s*I don[’']t have enough information about that yet\.?\s*$/i.test(answer)) return NO_EVIDENCE_ANSWER;
  return answer
    .replace(/\bAsk Gabriel\b/g, '__ASK_GABRIEL_PRODUCT__')
    .replace(/\bGabriel Pendleton Portfolio\b/g, 'my portfolio')
    .replace(/\b(?:Gabriel Pendleton|Gabriel)[’']s\b/g, 'my')
    .replace(/\bGabriel Pendleton\b|\bGabriel\b/g, 'I')
    .replace(/\bHis\b/g, 'My')
    .replace(/\bhis\b/g, 'my')
    .replace(/\bHe\b/g, 'I')
    .replace(/\bhe\b/g, 'I')
    .replace(/\bHim\b/g, 'Me')
    .replace(/\bhim\b/g, 'me')
    .replace(/\bHimself\b/g, 'Myself')
    .replace(/\bhimself\b/g, 'myself')
    .replace(/\bI is\b/g, 'I am')
    .replace(/\bI has\b/g, 'I have')
    .replace(/\bI does\b/g, 'I do')
    .replace(/\bI works\b/g, 'I work')
    .replace(/\bI builds\b/g, 'I build')
    .replace(/\bI leads\b/g, 'I lead')
    .replace(/\bI uses\b/g, 'I use')
    .replace(/\bI keeps\b/g, 'I keep')
    .replace(/\bI believes\b/g, 'I believe')
    .replace(/\bI focuses\b/g, 'I focus')
    .replace(/\bI creates\b/g, 'I create')
    .replace(/\bI describes\b/g, 'I describe')
    .replace(/\bI answers\b/g, 'I answer')
    .replace(/\bI writes\b/g, 'I write')
    .replace(/__ASK_GABRIEL_PRODUCT__/g, 'Ask Gabriel')
    .replace(/\s*[—–]\s*/g, '. ')
    .replace(/;/g, '.')
    .replace(/[ \t]+-[ \t]+/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .replace(/(^|[.!?]\s+)([a-z])/g, (_, boundary: string, letter: string) => `${boundary}${letter.toUpperCase()}`)
    .trim();
}
