// Demo data so you can build the UI without the back end running.
export const SAMPLE_TEXT = `MUTUAL NON-DISCLOSURE AGREEMENT

This Agreement is made between Northwind Labs Inc. ("Company") and the undersigned employee ("Employee").

1. Confidential Information. Employee agrees to keep confidential all information learned during employment, including business plans, customer lists, and any information not publicly available, for an indefinite period.

2. Non-Compete. For a period of 24 months after employment ends, Employee shall not work for, advise, or own any interest in any business that competes with the Company anywhere in the United States.

3. Term and Renewal. This Agreement begins on the signing date and renews automatically each year unless Employee gives written notice at least 90 days before the renewal date.

4. Liquidated Damages. If Employee breaches this Agreement, Employee shall pay the Company $50,000 for each breach, plus the Company's legal fees.

5. Intellectual Property. Employee assigns to the Company all inventions and ideas created during employment, including those made outside work hours using personal equipment.

6. Governing Law and Arbitration. Any dispute shall be resolved by binding arbitration in Delaware, and Employee waives the right to a jury trial or class action.

7. Work Authorization. This Agreement does not guarantee continued employment or sponsorship of any visa or work authorization.`;

const CLAUSES = [
  {
    quote: "shall not work for, advise, or own any interest in any business that competes with the Company anywhere in the United States",
    category: "non-compete", risk: "high",
    en: "For 2 years after you leave, you cannot work for any competing company anywhere in the US. This could block your next job. Ask whether it can be shorter or limited to a smaller area.",
    es: "Durante 2 años después de irte, no puedes trabajar para ninguna empresa competidora en todo EE. UU. Esto puede impedirte conseguir otro trabajo. Pregunta si se puede acortar o limitar a una zona más pequeña.",
  },
  {
    quote: "Employee shall pay the Company $50,000 for each breach, plus the Company's legal fees",
    category: "penalties-and-fees", risk: "high",
    en: "If you break any rule in this agreement, you owe $50,000 each time, plus their lawyer costs. This is a large fixed penalty. Ask for a lower cap.",
    es: "Si incumples cualquier regla de este acuerdo, debes pagar $50,000 cada vez, más los gastos de sus abogados. Es una multa fija muy alta. Pide un límite más bajo.",
  },
  {
    quote: "renews automatically each year unless Employee gives written notice at least 90 days before the renewal date",
    category: "term-and-renewal", risk: "medium",
    en: "The agreement renews by itself every year. To stop it, you must give written notice 90 days early, so it is easy to miss the deadline. Put the date in your calendar.",
    es: "El acuerdo se renueva solo cada año. Para evitarlo, debes avisar por escrito con 90 días de anticipación, así que es fácil perder la fecha. Anótala en tu calendario.",
  },
  {
    quote: "all inventions and ideas created during employment, including those made outside work hours using personal equipment",
    category: "ip-assignment", risk: "medium",
    en: "Anything you invent while employed belongs to the company, even side projects made at home on your own computer. Ask to exclude personal projects unrelated to your job.",
    es: "Todo lo que inventes mientras trabajas pertenece a la empresa, incluso proyectos personales hechos en casa con tu computadora. Pide excluir proyectos personales sin relación con tu trabajo.",
  },
  {
    quote: "binding arbitration in Delaware, and Employee waives the right to a jury trial or class action",
    category: "arbitration", risk: "medium",
    en: "Disputes go to a private arbitrator in Delaware instead of court, and you give up your right to a jury or to join a group lawsuit. Travel could be costly for you.",
    es: "Los conflictos se resuelven con un árbitro privado en Delaware, no en un tribunal, y renuncias a un jurado o a una demanda colectiva. Viajar podría costarte mucho.",
  },
  {
    quote: "keep confidential all information learned during employment, including business plans, customer lists, and any information not publicly available, for an indefinite period",
    category: "confidentiality-scope", risk: "medium",
    en: "You must keep almost everything you learn secret, with no end date. This is broader than most NDAs. Ask for a time limit, such as 2 to 3 years.",
    es: "Debes mantener en secreto casi todo lo que aprendas, sin fecha de fin. Es más amplio que la mayoría de los NDA. Pide un límite de tiempo, como 2 o 3 años.",
  },
  {
    quote: "does not guarantee continued employment or sponsorship of any visa or work authorization",
    category: "work-authorization", risk: "low",
    en: "The company does not promise to keep your job or sponsor your visa. If you rely on work authorization, ask HR in writing what support they offer.",
    es: "La empresa no promete mantener tu empleo ni patrocinar tu visa. Si dependes de una autorización de trabajo, pregunta por escrito a Recursos Humanos qué apoyo ofrecen.",
  },
];

export const DEMO_LANGUAGES = ["English", "Spanish"];

export function demoAnalyze(language) {
  const key = language === "Spanish" ? "es" : "en";
  return new Promise((resolve) =>
    setTimeout(
      () => resolve(CLAUSES.map((c) => ({
        quote: c.quote, category: c.category, risk: c.risk,
        explanation: c[key], quote_verified: true,
      }))),
      600
    )
  );
}
