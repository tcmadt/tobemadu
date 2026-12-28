import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asOf, database as d, cohort, pathways, dictionary, buildReport } from '../src/lib/healthcare-demo.mjs';

test('synthetic tables have stable keys, valid links, and no future records',()=>{
  assert.equal(d.facilities.length,20);
  for(const t of dictionary){
    const rows=d[t.table];
    assert.equal(t.rows,rows.length);
    assert.equal(new Set(rows.map(r=>r[t.key])).size,rows.length,t.table);
  }
  const visits=new Map(d.visits.map(v=>[v.visit_id,v]));
  const wounds=new Map(d.wounds.map(w=>[w.wound_id,w]));
  const sites=new Map(d.facilities.map(f=>[f.facility_id,f]));
  for(const a of [...d.assessments,...d.treatments,...d.costs]){
    const v=visits.get(a.visit_id),w=wounds.get(a.wound_id);
    assert.ok(v && w);
    assert.equal(v.patient_id,w.patient_id);
    assert.equal(v.date,a.date);
    assert.ok(a.date<=sites.get(v.facility_id).feed_through && a.date<=asOf);
  }
  assert.ok(d.assessments.length>d.visits.length,'multi-wound visits exist');
  assert.ok(d.treatments.some(t=>t.product_id===null),'unknown product exists');
  assert.ok(d.claims.length<d.patients.length,'claims incomplete');
});
test('clinical activity uses distinct visits and preserves stale feeds',()=>{
  const report=buildReport('clinical');
  assert.equal(report.metrics[0].value,'31');
  assert.equal(report.metrics[1].value,'72');
  assert.equal(report.metrics[2].value,'39');
  assert.equal(report.rows.length,20);
  assert.equal(buildReport('clinical','F05').rows[0][1],'2026-11-30');
  assert.equal(buildReport('clinical','F05').metrics[0].value,'0');
  assert.equal(report.checks[1].state,'Gap');
});
test('sales share excludes uncoded applications and orders',()=>{
  const r=buildReport('sales');
  const known=d.treatments.filter(t=>t.product_id!==null);
  const count=known.filter(t=>t.product_id==='A').length;
  assert.equal(r.metrics[0].value,'2,525');
  assert.equal(r.metrics[1].value,(100*count/known.length).toFixed(1)+'%');
  assert.equal(r.metrics[2].value,'234');
  assert.equal(buildReport('sales','F04').checks[0].state,'Gap');
});
test('RWE preserves unknown exposures and outcomes and displays denominator',()=>{
  const r=buildReport('rwe');
  assert.equal(r.metrics[0].value,'300');
  assert.equal(r.metrics[1].value,'39');
  assert.equal(r.metrics[2].value,'75');
  for(const row of r.rows) assert.equal(Number(row[1]),Number(row[4])+Number(row[5]));
  for(const w of cohort.filter(w=>!w.known)) assert.ok(!w.close && w.last.week<12);
  assert.notEqual(r.rows[0][2],r.rows[1][2],'baseline imbalance must remain visible');
  assert.ok(r.limit.includes('not an effectiveness estimate'));
});
test('HEOR excludes incomplete outcome/cost records and never allocates claims',()=>{
  const complete=cohort.filter(w=>w.costComplete);
  const healed=complete.filter(w=>w.close).length;
  const cost=complete.reduce((sum,w)=>sum+w.cost,0);
  const r=buildReport('heor');
  assert.equal(r.metrics[0].value,'141 / 300');
  assert.equal(r.metrics[1].value,'$'+Math.round(cost/healed).toLocaleString('en-US'));
  assert.equal(buildReport('heor','F03').metrics[1].value,'—');
  assert.ok(r.limit.includes('not total cost'));
});
test('every role and facility renders complete report rows, zero-safe metrics and checks',()=>{
  for(const {id} of pathways){
    for(const facility of ['all',...d.facilities.map(f=>f.facility_id)]){
      const r=buildReport(id,facility);
      assert.ok(r.question && r.plan && r.limit);
      assert.equal(r.metrics.length,3);
      assert.ok(r.rows.length && r.chart.length && r.checks.length);
      for(const row of r.rows) assert.equal(row.length,r.columns.length);
      for(const m of r.metrics)assert.ok(!/NaN|Infinity|undefined/.test(m.value));
      for(const b of r.chart)assert.ok(Number.isFinite(b.value)&&b.value>=0);
    }
  }
});
