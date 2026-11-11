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

// ---------- Translation demo (Spanish only, sample NDA only) ----------
const SAMPLE_ES = `ACUERDO MUTUO DE CONFIDENCIALIDAD

Este Acuerdo se celebra entre Northwind Labs Inc. ("la Empresa") y el empleado que firma abajo ("el Empleado").

1. Información confidencial. El Empleado se compromete a mantener confidencial toda la información que conozca durante su empleo, incluidos planes de negocio, listas de clientes y cualquier información que no sea pública, por un período indefinido.

2. No competencia. Durante 24 meses después de terminar el empleo, el Empleado no trabajará para, asesorará ni tendrá participación en ningún negocio que compita con la Empresa en ninguna parte de los Estados Unidos.

3. Plazo y renovación. Este Acuerdo comienza en la fecha de la firma y se renueva automáticamente cada año, a menos que el Empleado avise por escrito con al menos 90 días de anticipación a la fecha de renovación.

4. Daños liquidados. Si el Empleado incumple este Acuerdo, deberá pagar a la Empresa $50,000 por cada incumplimiento, más los honorarios legales de la Empresa.

5. Propiedad intelectual. El Empleado cede a la Empresa todas las invenciones e ideas creadas durante el empleo, incluidas las realizadas fuera del horario de trabajo con equipo personal.

6. Ley aplicable y arbitraje. Cualquier disputa se resolverá mediante arbitraje vinculante en Delaware, y el Empleado renuncia al derecho a un juicio con jurado o a una demanda colectiva.

7. Autorización de trabajo. Este Acuerdo no garantiza la continuidad del empleo ni el patrocinio de ninguna visa o autorización de trabajo.`;

// Returns the translated text, or null when demo mode has no translation for this input.
export function demoTranslate(language, text) {
  return new Promise((resolve) =>
    setTimeout(() => resolve(language === "Spanish" && text === SAMPLE_TEXT ? SAMPLE_ES : null), 500)
  );
}

// ---------- Chat demo ----------
// These are SAMPLE answers to show the layout. The real back end should answer
// only from retrieved official sources and return the same shape.
const LEGAL_AID = [
  { title: "Immigration Advocates Network legal directory", url: "https://www.immigrationadvocates.org/nonprofit/legaldirectory/", date: "" },
  { title: "LawHelp.org", url: "https://www.lawhelp.org", date: "" },
];

const ANSWERS = [
  {
    match: /off.?campus|work|f-?1|cpt|opt/i,
    en: "In general, F-1 students need specific authorization to work, and the type of work and hours are limited. Rules differ for on-campus work, CPT, and OPT. Before accepting any job, ask your school's designated school official (DSO) what applies to you.",
    es: "En general, los estudiantes F-1 necesitan autorización específica para trabajar, y el tipo de trabajo y las horas son limitados. Las reglas cambian para trabajo en el campus, CPT y OPT. Antes de aceptar un empleo, pregunta a tu funcionario escolar designado (DSO) qué aplica a ti.",
    sources: [
      { title: "Study in the States (DHS): working in the U.S.", url: "https://studyinthestates.dhs.gov", date: "Demo data" },
      { title: "USCIS: students and employment", url: "https://www.uscis.gov", date: "Demo data" },
    ],
  },
  {
    match: /pressure|sign|forced|deadline|today/i,
    en: "You can ask for time to read the agreement, request a copy, and ask what each clause means before you sign. If someone insists you sign immediately, treat that as a reason to slow down. Talk to your school's international office or a legal aid organization first.",
    es: "Puedes pedir tiempo para leer el acuerdo, solicitar una copia y preguntar qué significa cada cláusula antes de firmar. Si alguien insiste en que firmes de inmediato, es una razón para ir más despacio. Habla primero con la oficina internacional de tu escuela o con una organización de ayuda legal.",
    sources: [{ title: "Immigration Advocates Network legal directory", url: "https://www.immigrationadvocates.org/nonprofit/legaldirectory/", date: "Demo data" }],
  },
];

export function demoChat(question, language) {
  const hit = ANSWERS.find((a) => a.match.test(question));
  const key = language === "Spanish" ? "es" : "en";
  const unsure = {
    answer: language === "Spanish"
      ? "No estoy seguro de esto. Las reglas pueden depender del estado y de los detalles de tu caso. Una organización de ayuda legal o un abogado con licencia puede revisarlo contigo."
      : "I'm not sure about this. The answer can depend on your state and the details of your case. A legal aid organization or a licensed attorney can review it with you.",
    sources: LEGAL_AID.map((s) => ({ ...s, date: "Demo data" })),
    confident: false,
  };
  return new Promise((resolve) =>
    setTimeout(() => resolve(hit ? { answer: hit[key], sources: hit.sources, confident: true } : unsure), 700)
  );
}
