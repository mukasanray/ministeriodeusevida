export type CellAssumptions = { members: number; cells: number; visitorsPerCell: number; integrationPercent: number; monthlyLossPercent: number; months: number };
export function projectCells(a: CellAssumptions) {
  const rows = [{ month: 0, members: Math.max(0,a.members), joined: 0, left: 0 }];
  const months = Math.max(1,Math.min(36,Math.floor(a.months)));
  const monthlyJoined = Math.max(0,a.cells)*Math.max(0,a.visitorsPerCell)*Math.max(0,Math.min(100,a.integrationPercent))/100;
  const loss = Math.max(0,Math.min(100,a.monthlyLossPercent))/100;
  let members = Math.max(0,a.members);
  for (let m=1;m<=months;m++) { const left=members*loss; members=Math.max(0,members-left+monthlyJoined); rows.push({ month:m,members:Math.round(members),joined:Math.round(monthlyJoined),left:Math.round(left) }); }
  return rows;
}
export function currency(cents:number) { return (cents/100).toLocaleString('pt-BR',{ style:'currency',currency:'BRL' }); }