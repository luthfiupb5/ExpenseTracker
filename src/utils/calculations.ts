import { Member } from '../lib/supabase';

export interface MemberWithBalance extends Member {
  share: number;
  balance: number;
}

export interface SettlementInstruction {
  from: string;
  to: string;
  fromId: string;
  toId: string;
  amount: number;
}

export function calculateBalances(
  members: Member[],
  sharePerMember: number
): MemberWithBalance[] {
  return members.map((member) => ({
    ...member,
    share: sharePerMember,
    balance: member.paid_amount - sharePerMember,
  }));
}

export function calculateSettlements(
  membersWithBalance: MemberWithBalance[]
): SettlementInstruction[] {
  const debtors = membersWithBalance
    .filter((m) => m.balance < 0)
    .map((m) => ({ ...m, balance: Math.abs(m.balance) }))
    .sort((a, b) => b.balance - a.balance);

  const creditors = membersWithBalance
    .filter((m) => m.balance > 0)
    .sort((a, b) => b.balance - a.balance);

  const settlements: SettlementInstruction[] = [];

  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];

    const amount = Math.min(debtor.balance, creditor.balance);

    settlements.push({
      from: debtor.name,
      to: creditor.name,
      fromId: debtor.id,
      toId: creditor.id,
      amount: parseFloat(amount.toFixed(2)),
    });

    debtor.balance -= amount;
    creditor.balance -= amount;

    if (debtor.balance < 0.01) i++;
    if (creditor.balance < 0.01) j++;
  }

  return settlements;
}

export function exportToCSV(data: any[], filename: string) {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map((row) =>
      headers.map((header) => {
        const value = row[header];
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return value;
      }).join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
