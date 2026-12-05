// Self-check for the portfolio chatbot: real questions -> a fact the answer must contain.
// Run: node scripts/chatbot-check.mjs   (add a line here when you add data you expect people to ask about)
import assert from 'node:assert/strict';
import { askPortfolio } from '../utils/portfolioSearch.js';

const cases = [
  ['Tell me about NeuroHire', 'NeuroHire'],
  ['nuerohire', 'NeuroHire'], // typo
  ['What is his email?', 'methebilalashiq@gmail.com'],
  ['phone number', '308'],
  ['How can I contact Bilal?', 'methebilalashiq@gmail.com'],
  ['Where does he work now?', 'ELEVEX'],
  ['Where has he worked?', 'COLABS'],
  ['What did he do at entracloud?', 'entracloud'],
  ['Was he a teaching assistant?', 'Teaching Assistant'],
  ['What did he study?', 'Computer Science'],
  ['What is his GPA at Quaid-i-Azam?', '3.91'],
  ['matric marks', '96.6%'],
  ['What are his skills?', 'PyTorch'],
  ['Does he know Docker?', 'Yes, **Docker**'],
  ['does he know javascript', 'Yes, **JavaScript**'],
  ['Has he used Supabase?', 'Comfort Studio'],
  ['Which project used FAISS?', 'FAISS'],
  ['Show me his AI projects', 'NeuroHire'],
  ['how many projects has he built', 'projects:'],
  ['awards', '1st Position'],
  ['Did he qualify for ICPC?', 'ICPC'],
  ['certifications', 'Verified Freelancer'],
  ['volunteer work', 'Palestine'],
  ['career objective', 'Career objective'],
  ['github', 'github.com/thecallmeBilalAshiq'],
  ['Is he open to work?', 'Open to Work'],
  ['soft skills', 'Team Leadership'],
  ['Does he know Kubernetes?', "don't see **kubernetes**"], // not in the data: must not imply yes
  ['Where is he from?', 'Lahore'],
  ['which university', 'FAST National University'],
  ['hi', 'Ask me anything'],
  ['What is the capital of France?', "couldn't find"],
];

let failed = 0;
for (const [q, expected] of cases) {
  const { text } = askPortfolio(q);
  if (!text.includes(expected)) {
    failed++;
    console.log(`FAIL  ${q}\n      expected "${expected}" in: ${text.slice(0, 160).replace(/\n/g, ' | ')}`);
  }
}

// follow-up: "it" refers to the previous answer
const first = askPortfolio('Tell me about NeuroSecure');
const follow = askPortfolio('what stack does it use?', first.cardId);
if (!follow.text.includes('NeuroSecure')) { failed++; console.log(`FAIL  follow-up lost context: ${follow.text.slice(0, 120)}`); }

assert.equal(failed, 0, `${failed} chatbot answer(s) wrong`);
console.log(`OK  ${cases.length + 1} questions answered from the portfolio data`);
