// Deterministic, entirely fictional wound-care EMR. No patient data or live calls.
export const asOf = '2026-12-21';
const day = (d, n = 0) => new Date(Date.parse(d + 'T00:00:00Z') + n * 86400000).toISOString().slice(0,10);
export const database = {
  facilities: [], clinicians: [], patients: [], visits: [], wounds: [], assessments: [],
  treatments: [], products: [
    { product_id: 'A', name: 'Dressing A', manufacturer: 'Manufacturer A' },
    { product_id: 'B', name: 'Dressing B', manufacturer: 'Manufacturer B' },
  ], orders: [], costs: [], claims: [],
};
const d = database;
for (let f = 1; f <= 20; f++) {
  const facility_id = 'F' + String(f).padStart(2,'0');
  const feed_through = f % 5 === 0 ? day(asOf,-21) : asOf;
  d.facilities.push({facility_id, name: 'Center ' + String(f).padStart(2,'0'), feed_through});
  const clinician_id = facility_id + '-C1';
  d.clinicians.push({clinician_id, facility_id, role: 'Wound clinician'});
  for (let p = 0; p < 12; p++) {
    const patient_id = facility_id + '-P' + (p+1);
    const onset = day('2026-09-14', 7 * (p % 3));
    d.patients.push({patient_id, age_band: ['40–59','60–79','80+'][(p+f)%3]});
    for (let w = 0; w < (p%5===0?2:1); w++) {
      const wound_id = patient_id + '-W' + (w+1);
      const severity = (p+f+w)%3===0 ? 'Complex' : 'Routine';
      // Product choice depends on severity. Raw differences are deliberately confounded.
      const product_id = severity==='Complex' ? (p%4===0?'A':'B') : (p%4===0?'B':'A');
      const closureWeek = (p+f+w)%7===0 ? null : severity==='Complex' ? 10+(p%3) : 5+(p%5);
      const observedWeeks = (p + f + w)%8===0 ? 6 : 12;
      const baseline_area = severity==='Complex' ? 12+(p%5) : 3+(p%4);
      d.wounds.push({wound_id,patient_id,facility_id,start_date:onset,severity,baseline_area_cm2:baseline_area,location:w===0?'Left heel':'Right foot'});
      d.orders.push({order_id:wound_id+'-O',wound_id,product_id,ordered_on:onset});
      for (let week=0;week<=observedWeeks;week++) {
        const date=day(onset,7*week);
        if(date>feed_through || date>asOf || (closureWeek!==null && week>closureWeek)) break;
        const visit_id=patient_id+'-V'+week;
        if (!d.visits.some(v=>v.visit_id===visit_id)) d.visits.push({visit_id,patient_id,facility_id,clinician_id,date});
        const closed=week===closureWeek;
        const area=closed?0:Number((baseline_area*(1-week/15)).toFixed(1));
        d.assessments.push({assessment_id:wound_id+'-A'+week,visit_id,wound_id,date,week,area_cm2:area,status:closed?'Closed':'Open'});
        if (!closed) {
          // Some centers record treatment but omit its product code; never treat this as zero use.
          const known=(f%4!==0 || week%3!==0);
          d.treatments.push({treatment_id:wound_id+'-T'+week,visit_id,wound_id,date,type:'Dressing',product_id:known?product_id:null,quantity:1});
        }
        // Wound-attributable direct clinic costs only, not total episode costs.
        if(f%3!==0 && (p+w)%11!==0) d.costs.push({cost_id:wound_id+'-K'+week,visit_id,wound_id,date,amount_usd:closed?60:(product_id==='A'?115:135)+(severity==='Complex'?40:0)});
      }
    }
    // Partial outside-care claims, linked only to patient. Not included in wound-attributable costs.
    if(f%4===1 && p%3===0) d.claims.push({claim_id:patient_id+'-CL1',patient_id,date:day(onset,14),allowed_usd:180+10*p,service:'Outpatient care'});
  }
}
const num = n => Number(n).toLocaleString('en-US',{maximumFractionDigits:0});
const pct = (n,den) => den ? (100*n/den).toFixed(1)+'%' : '—';
const money = n => '$'+num(n);
const count = (xs, fn) => xs.filter(fn).length;
const scope = id => d.facilities.filter(f=>id==='all'||f.facility_id===id);
const metric = (label,value,detail) => ({label,value:String(value),detail});
const chart = (label,value) => ({label,value});
const reports = {
  clinical: {
    title:'Run my clinics', audience:'Clinical operations',
    question:'Which wounds need attention, and which centers have falling or stale activity?',
    output:'Daily operations report · facility and wound level',
    plan:'Define daily census and follow-up logic with clinical leadership. Validate visit and wound records against the EMR, then automate the refresh and exception report.',
  },
  sales:{
    title:'Grow product sales', audience:'Commercial teams',
    question:'Where are products being used, and how does the observed mix vary across centers?',
    output:'Product adoption dashboard · facility and application level',
    plan:'Reconcile product codes across sites, validate applications versus orders or mentions, and build recurring facility-level adoption and mix reporting.',
  },
  rwe:{
    title:'Generate clinical evidence', audience:'Manufacturers / RWE',
    question:'Are 12-week wound outcomes different for patients starting on Dressing A versus B?',
    output:'Cohort feasibility report · wound level',
    plan:'Define eligibility, index date, exposure, outcomes and follow-up; investigate treatment selection and missingness, then write a study protocol and analysis plan.',
  },
  heor:{
    title:'Demonstrate economic value', audience:'Providers / HEOR',
    question:'What recorded wound-care resources and costs went into documented closures?',
    output:'Economic feasibility report · wound level',
    plan:'Agree on the costing perspective and time horizon; link resource use, claims and costs; validate allocation and coverage, and define a credible comparator.',
  },
};
export const pathways = Object.entries(reports).map(([id, r])=>({id,...r}));
const woundAssessments = new Map();
const woundTreatments = new Map();
const woundCosts = new Map();
for (const [key,rows] of [[woundAssessments,d.assessments],[woundTreatments,d.treatments],[woundCosts,d.costs]]) {
  for(const row of rows){ if(!key.has(row.wound_id))key.set(row.wound_id,[]);key.get(row.wound_id).push(row); }
}
function classify(w) {
  const assessments = woundAssessments.get(w.wound_id)??[];
  const close = assessments.find(a=>a.status==='Closed'&&a.week<=12);
  const last = assessments.at(-1);
  const known = Boolean(close||last?.week>=12);
  const treatments = woundTreatments.get(w.wound_id)??[];
  // Exposure is only an observed dressing application at index, never a product order.
  const first = treatments.find(t=>t.date===w.start_date);
  const costs = woundCosts.get(w.wound_id)??[];
  return {...w, assessments, close, last, known, product:first?.product_id??null,
    costComplete: known && costs.length===assessments.length && assessments.length>0,
    cost:costs.reduce((sum,c)=>sum+c.amount_usd,0)};
}
export const cohort = d.wounds.map(classify);
export function buildReport(id, facility='all') {
  const meta=reports[id];
  if(!meta) throw new Error('Unknown pathway');
  const facilities=scope(facility), keys=new Set(facilities.map(f=>f.facility_id));
  const wounds=cohort.filter(w=>keys.has(w.facility_id));
  const selected=wounds.map(w=>w.wound_id), selectedKeys=new Set(selected);
  const treatments=d.treatments.filter(t=>selectedKeys.has(t.wound_id));
  const visits=d.visits.filter(v=>keys.has(v.facility_id));
  const asOfVisits=visits.filter(v=>v.date===asOf);
  const stale=facilities.filter(f=>f.feed_through<asOf);
  const unknown= wounds.filter(w=>!w.known);
  const unclassified=treatments.filter(t=>!t.product_id);
  const group=(product)=>wounds.filter(w=>w.product===product);
  const closed=xs=>count(xs,w=>Boolean(w.close));
  const observed=xs=>count(xs,w=>w.known);
  const open=xs=>xs.filter(w=>w.last?.status==='Open');
  const elapsed = xs=>count(open(xs),w=>w.last.date<day(asOf,-14));
  if(id==='clinical'){
    const rows=facilities.map(f=>{
      const atSite=wounds.filter(w=>w.facility_id===f.facility_id);
      return [f.name,f.feed_through, num(count(asOfVisits,v=>v.facility_id===f.facility_id)),num(open(atSite).length),num(elapsed(atSite))];
    });
    return {...meta, metrics:[metric('Visits recorded on Dec 21',num(asOfVisits.length),'Distinct visits, not assessments'),metric('Last documented open wounds',num(open(wounds).length),'Latest observed status'),metric('Open wounds with no visit >14 days',num(elapsed(wounds)),'Review queue, not confirmed missed appointments')], columns:['Facility','Feed through','Visits on Dec 21','Last seen open','No visit >14d'],rows,
      chart:facilities.map(f=>chart(f.name,count(asOfVisits,v=>v.facility_id===f.facility_id))),
      chartTitle:'Recorded visits on Dec 21 (count)',
      checks:[{label:'Patient, wound and visit linkage',state:'Present',detail:'Multiple wounds can share a visit; counts use distinct visit IDs.'},{label:'Daily feed freshness',state:stale.length?'Gap':'Pilot check',detail:stale.length?stale.length+' selected center(s) have stale feeds. Zero records today does not imply zero visits.':'Feeds reach the reporting date in this fictional dataset.'},{label:'Scheduling and staffing data',state:'Missing',detail:'No appointment or clinician-hours roster. Cannot estimate attendance or capacity.'}],
      limit:'This report is an operational worklist based on recorded events. It does not make clinical recommendations or prove current wound status.'};
  }
  if(id==='sales'){
    const known=treatments.filter(t=>t.product_id);
    const rows=facilities.map(f=>{
      const ws=new Set(wounds.filter(w=>w.facility_id===f.facility_id).map(w=>w.wound_id));
      const ts=treatments.filter(t=>ws.has(t.wound_id));
      const a=count(ts,t=>t.product_id==='A'),b=count(ts,t=>t.product_id==='B');
      return [f.name,num(a),num(b),num(ts.length-a-b),pct(a,a+b)];
    });
    return {...meta, metrics:[metric('Documented dressing applications',num(treatments.length),'Includes uncoded applications'),metric('Dressing A share',pct(count(known,t=>t.product_id==='A'),known.length),'Of known A/B applications only'),metric('Uncoded applications',num(unclassified.length),'Unknown product; excluded from share')], columns:['Facility','A','B','Uncoded','A share (known)'],rows,
      chart:facilities.map((f,i)=>chart(f.name,Number(rows[i][1].replaceAll(',','')))),chartTitle:'Dressing A documented applications (count)',
      checks:[{label:'Product identification and application dates',state:unclassified.length?'Gap':'Present',detail:'Orders and references are not counted as applications. Uncoded applications cannot be attributed.'},{label:'Coverage across facilities',state:stale.length?'Gap':'Pilot check',detail:'Selection describes observed records; refresh and eligible-case mix affect comparisons.'},{label:'Purchases and financial sales',state:'Missing',detail:'No shipment, invoice or sales feed. Usage is not revenue, market share or sell-through.'}],
      limit:'Share is within this fictional EMR’s coded A/B applications, not market share or sales. Home applications and unrecorded products are outside the denominator.'};
  }
  if(id==='rwe'){
    const groups=['A','B',null].map(group);
    const rows=groups.map((xs,i)=>[i===2?'Unknown index product':'Dressing '+['A','B'][i],num(xs.length),pct(count(xs,w=>w.severity==='Complex'),xs.length),num(closed(xs)),num(observed(xs)),num(xs.length-observed(xs)),pct(closed(xs),observed(xs))]);
    return {...meta, metrics:[metric('Index wounds',num(wounds.length),'All fictional index wounds'),metric('Unknown week-12 status',num(unknown.length),'Neither closure nor week-12 observation'),metric('Unknown index product',num(groups[2].length),'No observed coded index application')],columns:['Index exposure','Wounds','Complex','Closed by W12','Known outcome','Unknown','Closed / known'],rows,chart:groups.slice(0,2).map((xs,i)=>chart('Dressing '+['A','B'][i],closed(xs))),chartTitle:'Documented closures by week 12 (count; denominators differ)',
      checks:[{label:'Baseline severity and treatment selection',state:'Gap',detail:'Product choice depends on severity here. Adjusted analysis and unmeasured confounding checks are required.'},{label:'Outcome and exposure completeness',state:unknown.length||groups[2].length?'Gap':'Pilot check',detail:'Report unknown outcomes and exposures separately; closure is not inferred from absence.'},{label:'Safety outcomes and source validation',state:'Missing',detail:'No adverse-event table or adjudication. Cannot establish safety, causal effectiveness or regulatory adequacy.'}],
      limit:'These are descriptive, observed-case closure rates from a fictional cohort. They are not an effectiveness estimate, clinical trial, or evidence about a real product.'};
  }
  const complete=wounds.filter(w=>w.costComplete);
  const rows=['A','B',null].map((prod,i)=>{
    const xs=group(prod), usable=xs.filter(w=>w.costComplete), healed=closed(usable);
    return [i===2?'Unknown index product':'Dressing '+prod,num(xs.length),num(usable.length),num(healed),healed?money(usable.reduce((s,w)=>s+w.cost,0)/healed):'—',usable.length?(usable.reduce((s,w)=>s+w.assessments.length,0)/usable.length).toFixed(1):'—'];
  });
  const costTotal=complete.reduce((s,w)=>s+w.cost,0);
  return {...meta,metrics:[metric('Wounds with complete observed costs',num(complete.length)+' / '+num(wounds.length),'Known W12 outcome and cost for every assessment'),metric('Recorded direct cost / closure',closed(complete)?money(costTotal/closed(complete)):'—','All complete-case clinic costs / documented closures'),metric('Assessment-visits per included wound',complete.length?(complete.reduce((s,w)=>s+w.assessments.length,0)/complete.length).toFixed(1):'—','Wound-level encounters, not unique patient visits')],columns:['Index exposure','Wounds','Complete cases','Closed','Cost / closure','Visits / wound'],rows,
    chart:['A','B'].map(prod=>chart('Dressing '+prod,group(prod).filter(w=>w.costComplete).length)),chartTitle:'Wounds eligible for recorded-cost analysis (count)',
    checks:[{label:'Wound-attributable costs',state:complete.length<wounds.length?'Gap':'Pilot check',detail:'Exclude wounds with missing costs or unknown outcome. This ratio may be affected by selection.'},{label:'Linked claims and outside care',state:'Gap',detail:'Only a subset has patient-level claims. No reliable wound-level allocation or complete payer cost.'},{label:'Comparative economic design',state:'Missing',detail:'No credible adjusted comparison or health utility data. Cannot estimate incremental cost-effectiveness.'}],
    limit:'Illustrative direct recorded clinic cost per documented closure among complete cases, not total cost of care, savings, reimbursement or a causal economic result.'};
}
export const dictionary = [
 ['facilities','One center','facility_id','feed_through'],
 ['clinicians','One clinician','clinician_id','facility_id'],
 ['patients','One patient','patient_id','age_band'],
 ['visits','One patient visit','visit_id','patient_id · facility_id · date'],
 ['wounds','One wound episode','wound_id','patient_id · facility_id · severity'],
 ['assessments','One wound assessment at a visit','assessment_id','visit_id · wound_id · area_cm2 · status'],
 ['treatments','One recorded intervention','treatment_id','visit_id · wound_id · product_id · quantity'],
 ['products','One product','product_id','manufacturer · name'],
 ['orders','One product order','order_id','wound_id · product_id · ordered_on'],
 ['costs','One direct wound-attributable clinic cost','cost_id','wound_id · visit_id · amount_usd'],
 ['claims','One partial patient-level claim','claim_id','patient_id · allowed_usd'],
].map(([table,grain,key,fields])=>({table,grain,key,fields,rows:d[table].length,sample:d[table][0]}));
