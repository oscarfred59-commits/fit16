export type ConditionId =
  | 'high-blood-pressure' | 'heart' | 'kidney' | 'kidney-stones' | 'liver' | 'diabetes' | 'reflux' | 'anxiety-sleep' | 'bleeding'
  | 'high-calcium' | 'milk-allergy' | 'lactose' | 'fish-allergy' | 'gout' | 'pregnant' | 'breastfeeding';

export type MedicineId =
  | 'blood-thinner' | 'blood-pressure' | 'diuretic' | 'anti-inflammatory' | 'stimulant' | 'antidepressant' | 'thyroid'
  | 'antibiotic' | 'lithium' | 'theophylline' | 'diabetes-medicine' | 'other';

export const conditions: Record<ConditionId, string> = {
  'high-blood-pressure': 'High blood pressure',
  heart: 'Heart disease or irregular heartbeat',
  kidney: 'Kidney disease',
  'kidney-stones': 'Kidney stones',
  liver: 'Liver disease',
  diabetes: 'Diabetes',
  reflux: 'Acid reflux or stomach ulcer',
  'anxiety-sleep': 'Anxiety or insomnia',
  bleeding: 'Bleeding disorder, or surgery soon',
  'high-calcium': 'High calcium or sarcoidosis',
  'milk-allergy': 'Milk allergy',
  lactose: 'Lactose intolerance',
  'fish-allergy': 'Fish or shellfish allergy',
  gout: 'Gout',
  pregnant: 'Pregnant',
  breastfeeding: 'Breastfeeding, or gave birth in the last 6 months',
};

/** Asked only when the answer to "man or woman" is woman */
export const womenOnly: ConditionId[] = ['pregnant', 'breastfeeding'];

export const medicines: Record<MedicineId, string> = {
  'blood-thinner': 'Blood thinner (warfarin, Sintrom, Xarelto, Eliquis, aspirin, Plavix)',
  'blood-pressure': 'Blood pressure medicine',
  diuretic: 'Water pill (diuretic)',
  'anti-inflammatory': 'Regular ibuprofen, diclofenac or similar',
  stimulant: 'ADHD medicine or another stimulant',
  antidepressant: 'Antidepressant',
  thyroid: 'Thyroid medicine (Levothyrox)',
  antibiotic: 'Antibiotic now',
  lithium: 'Lithium',
  theophylline: 'Theophylline (asthma)',
  'diabetes-medicine': 'Insulin or diabetes tablets',
  other: 'Another medicine',
};

export interface Conflict {
  when: ConditionId | MedicineId;
  /** stop = do not take it. doctor = only if a doctor agrees. care = possible, with the advice given. */
  level: 'stop' | 'doctor' | 'care';
  text: string;
}

export interface Supplement {
  id: 'whey' | 'creatine' | 'caffeine' | 'vitamin-d' | 'omega-3';
  name: string;
  status: 'needed' | 'optional';
  statusNote: string;
  does: string;
  dose: string;
  timing: string;
  avoid: string;
  note?: string;
  daily: string;
  /** Monthly quantity for normal use */
  monthly: string;
  conflicts: Conflict[];
}

export const supplements: Supplement[] = [
  {
    id: 'whey', name: 'Whey protein', status: 'optional', statusNote: 'Only on days when your food does not reach {0} g of protein',
    does: 'A quick source of protein. It helps you keep muscle while losing weight, the same way chicken, eggs or fish do. It does not burn fat.',
    dose: '1 scoop (30 g) gives about 24 g of protein. Take 1 scoop, or 2 at most, to fill the gap up to {0} g.',
    timing: 'Any time of day. After training or as your snack is easiest.',
    avoid: 'People with a milk allergy. People with kidney disease should ask their doctor before eating more protein.',
    note: 'The menus already give about {0} g or more. Most weeks you will not need it.',
    daily: '1 scoop, only if short of protein', monthly: '0 to 300 g (up to 10 scoops). One 900 g tub lasts about 3 months.',
    conflicts: [
      { when: 'milk-allergy', level: 'stop', text: 'Whey is made from milk. Do not take it.' },
      { when: 'lactose', level: 'care', text: 'Choose whey isolate, which has very little lactose, or use egg protein.' },
      { when: 'kidney', level: 'doctor', text: 'Ask your doctor how much protein you may eat. This also applies to the {0} g target in this plan.' },
      { when: 'liver', level: 'doctor', text: 'Ask your doctor before adding protein powder.' },
      { when: 'pregnant', level: 'doctor', text: 'Ask your doctor or midwife before you take any supplement.' },
      { when: 'thyroid', level: 'care', text: 'Take your thyroid tablet first and wait 4 hours before whey or dairy.' },
      { when: 'antibiotic', level: 'care', text: 'Some antibiotics bind to the calcium in whey. Keep 2 to 4 hours between them and ask your pharmacist.' },
    ],
  },
  {
    id: 'creatine', name: 'Creatine monohydrate', status: 'optional', statusNote: 'Good evidence, but the plan works without it',
    does: 'Helps you do a little more work on heavy sets, which helps you keep strength and muscle.',
    dose: '3 to 5 g a day, every day. No loading phase needed.',
    timing: 'Any time, with water or food. Being regular matters more than the hour.',
    avoid: 'People with kidney disease, unless their doctor agrees.',
    note: 'It can add 1 to 2 kg of water inside your muscles in the first 2 to 4 weeks. This is not fat. The scale may stop moving even when you are losing fat, so look at your waist too. Tell your doctor you take it before a kidney blood test, because it can raise creatinine.',
    daily: '3 to 5 g', monthly: '90 to 150 g. One 300 g tub lasts 2 to 3 months.',
    conflicts: [
      { when: 'kidney', level: 'stop', text: 'Do not take creatine with kidney disease unless your doctor agrees.' },
      { when: 'diuretic', level: 'doctor', text: 'Water pills with creatine can stress your kidneys. Ask your doctor first.' },
      { when: 'anti-inflammatory', level: 'doctor', text: 'Regular anti-inflammatory tablets also load the kidneys. Ask your doctor first.' },
      { when: 'high-blood-pressure', level: 'care', text: 'Have your kidney function checked before you start, because high blood pressure can affect it.' },
      { when: 'diabetes', level: 'doctor', text: 'Have your kidney function checked and ask your doctor first.' },
      { when: 'pregnant', level: 'stop', text: 'There is not enough research in pregnancy. Do not take it unless your doctor agrees.' },
      { when: 'breastfeeding', level: 'doctor', text: 'There is not enough research while breastfeeding. Ask your doctor first.' },
      { when: 'lithium', level: 'doctor', text: 'Lithium depends on your kidneys and your water balance. Ask your doctor first.' },
    ],
  },
  {
    id: 'caffeine', name: 'Caffeine before training', status: 'optional', statusNote: 'Coffee works as well as tablets',
    does: 'Makes training feel a little easier and helps you focus.',
    dose: '100 to 200 mg before training. Never more than 200 mg at once, or 400 mg a day from all sources. One espresso has about 65 mg, one filter coffee about 95 mg, one glass of green tea about 30 mg.',
    timing: '30 to 45 minutes before training, so about 08:20. None after 14:00, to protect your sleep.',
    avoid: 'People with heart rhythm problems, uncontrolled high blood pressure, anxiety or insomnia.',
    note: 'Count your coffee, tea, cola and energy drinks. Do not combine caffeine tablets with energy drinks. In Ramadan, take it only if you train after iftar, and keep it small.',
    daily: '0 to 200 mg before training', monthly: 'Nothing to buy if you drink coffee. Tablets: at most 25 of 100 or 200 mg.',
    conflicts: [
      { when: 'heart', level: 'stop', text: 'Do not use caffeine before training unless your doctor agrees.' },
      { when: 'high-blood-pressure', level: 'doctor', text: 'Caffeine raises blood pressure for a few hours. Ask your doctor first.' },
      { when: 'anxiety-sleep', level: 'stop', text: 'It can make anxiety and insomnia worse. Skip it.' },
      { when: 'pregnant', level: 'stop', text: 'In pregnancy the limit is 200 mg a day from all sources, coffee and tea included. Do not take caffeine to train.' },
      { when: 'breastfeeding', level: 'care', text: 'Caffeine passes into breast milk. Stay under 200 mg a day from all sources.' },
      { when: 'reflux', level: 'care', text: 'It can make reflux worse. Take it with food, or skip it.' },
      { when: 'stimulant', level: 'stop', text: 'Do not add caffeine to a stimulant medicine without asking your doctor.' },
      { when: 'theophylline', level: 'stop', text: 'Caffeine and theophylline add up and can cause a racing heart. Avoid it.' },
      { when: 'antibiotic', level: 'care', text: 'Some antibiotics, such as ciprofloxacin, keep caffeine in your body longer. Avoid it during the treatment.' },
      { when: 'lithium', level: 'doctor', text: 'Changing your caffeine intake can change your lithium level. Ask your doctor.' },
      { when: 'antidepressant', level: 'care', text: 'Some antidepressants, such as fluvoxamine, make caffeine much stronger. Ask your pharmacist.' },
      { when: 'thyroid', level: 'care', text: 'Take your thyroid tablet with water and wait 60 minutes before coffee.' },
    ],
  },
  {
    id: 'vitamin-d', name: 'Vitamin D', status: 'optional', statusNote: 'Needed only if a blood test shows you are low',
    does: 'Corrects a lack of vitamin D, which matters for bones and muscles. It does nothing extra if your level is normal.',
    dose: 'The dose your doctor gives you from the blood test (25-OH vitamin D). A common daily dose is 800 to 2,000 IU. Never more than 4,000 IU a day without a doctor.',
    timing: 'With a meal that has some fat, such as breakfast or lunch.',
    avoid: 'People with high calcium, sarcoidosis, kidney stones or kidney disease, unless their doctor agrees.',
    daily: 'Dose from your doctor', monthly: '30 daily doses, or the ampoule your doctor writes on the prescription.',
    conflicts: [
      { when: 'high-calcium', level: 'stop', text: 'Vitamin D can raise calcium further. Do not take it unless your doctor agrees.' },
      { when: 'pregnant', level: 'doctor', text: 'Ask your doctor or midwife before you take any supplement.' },
      { when: 'kidney', level: 'doctor', text: 'Your kidneys control vitamin D. Ask your doctor.' },
      { when: 'kidney-stones', level: 'doctor', text: 'It can raise calcium in your urine. Ask your doctor.' },
      { when: 'diuretic', level: 'doctor', text: 'Thiazide water pills with vitamin D can raise calcium. Ask your doctor.' },
      { when: 'heart', level: 'doctor', text: 'If you take digoxin, high calcium is dangerous. Ask your doctor.' },
    ],
  },
  {
    id: 'omega-3', name: 'Omega-3 (fish oil)', status: 'optional', statusNote: 'Only if you rarely eat fish',
    does: 'Gives the fats found in oily fish. It is not needed if you eat sardines, salmon or other oily fish twice a week.',
    dose: '250 to 500 mg of EPA + DHA a day. Read the label for EPA + DHA, not total fish oil.',
    timing: 'With a meal.',
    avoid: 'People with a fish allergy, a bleeding disorder, irregular heartbeat, or who take blood thinners, unless their doctor agrees.',
    note: 'These menus include fish several times a week. If you follow them, you do not need it.',
    daily: '250 to 500 mg EPA + DHA', monthly: '30 capsules that give 250 to 500 mg EPA + DHA each.',
    conflicts: [
      { when: 'fish-allergy', level: 'stop', text: 'Do not take fish oil. Ask your doctor about algae oil.' },
      { when: 'pregnant', level: 'doctor', text: 'Ask your doctor or midwife before you take any supplement.' },
      { when: 'blood-thinner', level: 'doctor', text: 'It can increase bleeding with blood thinners. Ask your doctor first.' },
      { when: 'bleeding', level: 'stop', text: 'It can increase bleeding. Do not take it unless your doctor agrees.' },
      { when: 'heart', level: 'doctor', text: 'High doses are linked to irregular heartbeat. Ask your doctor.' },
    ],
  },
];

export const buyingGuide: string[] = [
  'Look for the “Informed Sport” or “NSF Certified for Sport” logo on the pack.',
  'Check the batch number on the certifier’s website (sport.wetestyoutrust.com or nsfsport.com). A logo alone can be copied.',
  'Choose products with one ingredient, such as “creatine monohydrate” and nothing else.',
  'Avoid “proprietary blend” on the label, because it hides the doses.',
  'Buy a sealed pack with an expiry date, from a pharmacy or a known shop. Avoid loose powder and resold tubs.',
];

export const notRecommended: string[] = [
  'Fat burners: little or no effect, and some contain hidden stimulants.',
  'Detox teas: you lose water, not fat. Many contain laxatives.',
  'Testosterone boosters: no useful effect in healthy men, and some are contaminated.',
  'BCAAs: useless when you already eat {0} g of protein.',
];
