import {expect, it} from 'vitest';
import {readAllRows} from '../lib/pagination';
it('includes every record beyond the API page size', async () => {
  const source = Array.from({length: 1001}, (_, id) => ({id, cents: 100}));
  const result = await readAllRows(async (from, to) => ({data:source.slice(from,to+1),error:null}));
  expect(result.data.length).toBe(1001);
  expect(result.data.reduce((sum,x)=>sum+x.cents,0)).toBe(100100);
});
it('does not report incomplete metrics after a page failure', async () => {
  await expect(readAllRows(async () => ({data:null,error:{message:'unavailable'}}))).rejects.toThrow('unavailable');
});