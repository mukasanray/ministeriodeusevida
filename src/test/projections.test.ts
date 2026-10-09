import { describe,it,expect } from 'vitest';
import { projectCells } from '@/lib/projections';
describe('Projeções por células',() => {
  it('não confunde projeção com membresia real',() => { const a={members:100,cells:5,visitorsPerCell:4,integrationPercent:25,monthlyLossPercent:0,months:2}; expect(projectCells(a).map(x=>x.members)).toEqual([100,105,110]); expect(a.members).toBe(100); });
  it('desconta saídas antes das novas integrações',() => { expect(projectCells({members:100,cells:0,visitorsPerCell:0,integrationPercent:0,monthlyLossPercent:10,months:2}).map(x=>x.members)).toEqual([100,90,81]); });
});