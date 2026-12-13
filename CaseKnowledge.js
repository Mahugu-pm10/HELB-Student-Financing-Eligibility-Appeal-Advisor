// CaseKnowledge.js - C6 (v2): HELB / HEF student-financing band, funding & appeal advisor (k-NN + backward chaining).
// Uses the HEF funding model: Band 1 (most vulnerable) to Band 5 (able households).
// NOTE: the band our rules suggest is an INDICATIVE ESTIMATE. HEF decides the real band on the HEF portal.
const BANDS = {   // scholarship / HELB loan / family contribution as % of course cost, plus yearly upkeep allowance (KSh)
  1: { n: 'Most vulnerable', sch: 70, loan: 25, fam: 5,  up: 60000 },
  2: { n: 'Extremely needy', sch: 60, loan: 30, fam: 10, up: 55000 },
  3: { n: 'Needy',           sch: 50, loan: 30, fam: 20, up: 50000 },
  4: { n: 'Less needy',      sch: 40, loan: 30, fam: 30, up: 45000 },
  5: { n: 'Able households', sch: 30, loan: 30, fam: 40, up: 40000 } };
const CASE = { id: 'C6', title: 'HELB / HEF Band, Funding & Appeal Advisor', ml: 'knn', k: 3, theme: { bg: '#0f1d17', accent: '#7bd88f' },
goals: ['band_1', 'band_2', 'band_3', 'band_4', 'band_5', 'appeal_strong', 'funding_estimate', 'need_death_cert', 'need_disability_card', 'need_chief_letter', 'need_affidavit', 'need_fee_structure'],
entities: { income: /(?:ksh|kes)\.?\s?[\d,]+/, dependants: /\b(\d+|one|two|three|four|five|six|seven)\s+(siblings|brothers|sisters|children|dependants|dependents)\b/, band: /\bband\s*[1-5]\b/, status: /orphan|widow|single parent|late (father|mother)/, disability: /disab|wheelchair|blind|deaf|ncpwd/ },
facts: { orphan: /orphan|late (father|mother)|both parents (died|passed)|lost both parents/, single_parent: /single parent|single mother|single father|widow/, disability: /disab|wheelchair|blind|deaf|ncpwd/,
  sibling_enrolled: /(sibling|brother|sister|children|dependant|dependent)[^.]*(university|college|school|fees)/, unemployed: /unemployed|jobless|casual|jua kali|peasant|small[- ]scale|\bfarm/,
  rural: /rural|village|upcountry|shamba/, informal: /slum|informal settlement|kibera|mathare|mukuru/, private_school: /private (school|academy|secondary|high school)|boarding school|international school/,
  death_cert: /death certificate/, chief_letter: /chief/, medical: /ncpwd|medical report|disability card/, fee_structure: /fee structure/, affidavit: /affidavit/, appeal: /appeal|review|reconsider|wrong band|band is (wrong|incorrect|not correct)|not correct/ },
training: {
 orphan: ["i lost both parents and live with my grandmother please review my band","my father died last year and mother is a widow i am an orphan","orphan student with no guardian income needs full support","late father mother unemployed i appeal for a better band","i am an orphan and need the most vulnerable band"],
 low_income: ["my parents earn ksh 8000 per month casual labour","family income is very low we depend on small scale farming","mother sells vegetables earns ksh 5000 monthly please reassess","parents are jobless and cannot pay fees","my guardian is a peasant farmer earning very little"],
 disability: ["i use a wheelchair and have extra transport costs","student with visual disability needs special support funding","i am deaf and need interpreter costs covered","ncpwd registered disability appeal for support"],
 sibling_burden: ["three siblings in university and fees are overwhelming","my two brothers are in college at the same time","four children in school parents cannot pay all fees","sister in university and brother in secondary fees too high"],
 funding_query: ["i got band 3 how much will my family pay","estimate my scholarship and loan for band 2","my course costs ksh 200000 how much is the loan","what is the upkeep allowance for my band"],
 other: ["how do i check my loan balance","when does the application portal open","i forgot my password for the portal","what is the repayment period after graduation"] },
rules: [
'R01|Orphan => vulnerable|orphan|vulnerable|.9|60','R02|Single parent/widow => vulnerable|single_parent|vulnerable|.6|50','R03|Disability => vulnerable|disability|vulnerable|.8|60','R04|Stated income low => low income|income_low|low_income|.9|60',
'R05|Unemployed/casual/farming => low income|unemployed|low_income|.6|50','R06|Informal settlement => low income|informal|low_income|.5|40','R07|Sibling in school => burdened household|sibling_enrolled|burdened|.6|50','R08|Many dependants => burdened household|dependants_many|burdened|.8|55',
'R09|Low income + vulnerable => Band 1|low_income,vulnerable|band_1|.9|80','R10|Income low + orphan => Band 1 (strong)|income_low,orphan|band_1|.95|80','R11|Vulnerable => Band 2|vulnerable|band_2|.7|60','R12|Low income + rural => Band 2|low_income,rural|band_2|.75|60',
'R13|Low income + burdened => Band 2|low_income,burdened|band_2|.7|60','R14|Low income => Band 3|low_income|band_3|.7|55','R15|Middle income + burdened => Band 3|income_mid,burdened|band_3|.65|55','R16|Middle income => Band 4|income_mid|band_4|.8|60',
'R17|High income => Band 5|income_high|band_5|.85|60','R18|Private school => Band 5 (weak)|private_school|band_5|.5|50','R19|Non-monotonic: high income cancels Band 1|income_high|band_1|-.9|90','R20|Non-monotonic: high income cancels Band 2|income_high|band_2|-.8|90',
'R21|Non-monotonic: high income cancels Band 3|income_high|band_3|-.7|90','R22|Appeal wording + vulnerable => strong appeal|appeal,vulnerable|appeal_strong|.8|40','R23|Appeal wording + low income => strong appeal|appeal,low_income|appeal_strong|.7|40','R24|Orphan => death certificate needed|orphan|need_death_cert|.95|50',
'R25|Disability => NCPWD/medical card needed|disability|need_disability_card|.95|50','R26|Low income => chief letter needed|low_income|need_chief_letter|.85|50','R27|Single parent/widow => affidavit needed|single_parent|need_affidavit|.8|50','R28|Sibling in school => fee structure needed|sibling_enrolled|need_fee_structure|.9|50',
'R29|ML orphan => vulnerable|ml_orphan|vulnerable|.5|40','R30|ML disability => vulnerable|ml_disability|vulnerable|.5|40','R31|ML low income => low income|ml_low_income|low_income|.5|40','R32|ML sibling burden => burdened household|ml_sibling_burden|burdened|.5|40','R33|ML funding question => estimate wanted|ml_funding_query|funding_estimate|.6|30' ],
// extra(): numbers regex cannot judge. Reads income (monthly unless "per year"), course cost, number of dependants and a band the student already holds.
extra(a, F) {
  const W = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 }, t = a.text, mo = a.money = { income: null, cost: null }, re = /(?:ksh|kes)\.?\s?([\d,]+)/gi; let m;
  while ((m = re.exec(t))) {
    const n = +m[1].replace(/,/g, ''), before = t.slice(Math.max(0, m.index - 30), m.index), after = t.slice(m.index + m[0].length, m.index + m[0].length + 25);
    if (!n) continue;
    if (!/earn|income|salary|wage|make/i.test(before) && /cost|fee|tuition|charge/i.test(before)) { if (mo.cost === null) mo.cost = n; }
    else if (mo.income === null) mo.income = /year|annum|annual/i.test(after) ? n / 12 : n;
  }
  if (mo.income !== null) { if (mo.income <= 20000) F.income_low = .9; else if (mo.income >= 80000) F.income_high = .9; else F.income_mid = .9; }
  let deps = 0, d; const dr = /\b(\d+|one|two|three|four|five|six|seven)\s+(?:siblings|brothers|sisters|children|dependants|dependents)\b/gi;
  while ((d = dr.exec(t))) deps += W[d[1].toLowerCase()] || +d[1];
  if (deps >= 3) F.dependants_many = .9;
  const b = t.match(/\bband\s*([1-5])\b/i); a.assigned = b ? +b[1] : 0;
},
nodes: [1, 2, 3, 4, 5].map((n, i) => ({ id: 'band_' + n, label: 'Band ' + n, x: -4.8 + i * 1.2, z: -3, shape: 'box' })).concat([['death_cert', 'Death cert'], ['disability_card', 'Disability card'], ['chief_letter', 'Chief letter'], ['affidavit', 'Affidavit'], ['fee_structure', 'Fee structure']].map(([id, label], i) => ({ id, label, x: 1.8 + i * 1.3, z: -3 }))),
decide(F, a, r) {
  const g = k => F[k] || 0, ids = [1, 2, 3, 4, 5], mo = a.money || {}, asg = a.assigned || 0, top = ids.slice().sort((x, y) => g('band_' + y) - g('band_' + x))[0], ok = g('band_' + top) >= .5, use = asg || (ok ? top : 0),
    levels = {}, values = {}, list = [], k = n => 'KSh ' + Math.round(n).toLocaleString('en-US'),
    have = { death_cert: a.facts.includes('death_cert'), disability_card: a.facts.includes('medical'), chief_letter: a.facts.includes('chief_letter'), affidavit: a.facts.includes('affidavit'), fee_structure: a.facts.includes('fee_structure') };
  ids.forEach(b => { values['band_' + b] = Math.max(.1, g('band_' + b)); levels['band_' + b] = ok && b === top ? 2 : asg === b ? 1 : 0; });
  for (const d in have) { const need = g('need_' + d) >= .5; levels[d] = need && !have[d] ? 3 : 0; if (need) list.push((have[d] ? '[x] ' : '[ ] ') + d.replace(/_/g, ' ')); }
  const L = [];
  if (use) { const B = BANDS[use], c = mo.cost || 200000, p = x => c * x / 100;
    L.push(`FUNDING ESTIMATE: Band ${use} (${B.n})`, `Course cost: ${k(c)}${mo.cost ? '' : ' (example)'}`, `Scholarship ${B.sch}%: ${k(p(B.sch))}`, `HELB loan ${B.loan}%: ${k(p(B.loan))}`, `Family pays ${B.fam}%: ${k(p(B.fam))}`, `Upkeep allowance: about ${k(B.up)} per year`, ''); }
  L.push('DOCUMENTS FOR AN APPEAL', ...(list.length ? list : ['None flagged yet']), '', `Appeal strength: ${g('appeal_strong').toFixed(2)}`);
  if (asg && ok && asg !== top) L.push(asg > top ? 'Your band gives less support than we estimate: an appeal may be worth it.' : 'Your band already gives more support than we estimate.');
  L.push('Indicative only. HEF sets your real band on the HEF portal.');
  return { verdict: ok ? `Estimated Band ${top} (${BANDS[top].n}), CF ${g('band_' + top).toFixed(2)}${asg && asg !== top ? '; you reported Band ' + asg : ''}` : asg ? `You reported Band ${asg}; not enough detail to re-estimate` : 'No clear band; add income, dependants, area and special circumstances', levels, values, note: L.join('\n') }; },
samples: ['I am an orphan, both parents died. My guardian earns KSh 6,000 per month and we live in a village. I appeal for a higher band.',
  'My two brothers are in university and my mother is a casual labourer earning KSh 9,000 per month. I think my band is wrong. Attached are fee structures.',
  'HELB placed me in Band 4. My course fees are KSh 200,000 per year. How much will my family pay?',
  'Our family income is KSh 150,000 per month and my school was a private academy. I got Band 2 and want to appeal.',
  'I use a wheelchair and have an NCPWD card. My mother is a widow earning KSh 12,000 a month in Kibera.'] };
