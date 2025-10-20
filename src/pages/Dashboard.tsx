import { useEffect, useState } from 'react';
import { supabase, Member, Expense } from '../lib/supabase';
import { calculateBalances, MemberWithBalance } from '../utils/calculations';
import { Users, DollarSign } from 'lucide-react';

export default function Dashboard() {
  const [members, setMembers] = useState<Member[]>([]);
  const [expense, setExpense] = useState<Expense | null>(null);
  const [membersWithBalance, setMembersWithBalance] = useState<MemberWithBalance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    const [membersResult, expenseResult] = await Promise.all([
      supabase.from('members').select('*').order('name'),
      supabase.from('expenses').select('*').single(),
    ]);

    if (membersResult.data) {
      setMembers(membersResult.data);
      if (expenseResult.data) {
        setExpense(expenseResult.data);
        const withBalances = calculateBalances(
          membersResult.data,
          expenseResult.data.share_per_member
        );
        setMembersWithBalance(withBalances);
      }
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Expense</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                ₹{expense?.total_amount.toFixed(2) || '0.00'}
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <DollarSign className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Members</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {expense?.member_count || 0}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <Users className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Members Overview</h2>
          <p className="text-sm text-gray-600 mt-1">
            Share per member: ₹{expense?.share_per_member.toFixed(2) || '0.00'}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Paid
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Share
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Balance
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {membersWithBalance.map((member) => (
                <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-gray-900">{member.name}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-700">
                    ₹{member.paid_amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-700">
                    ₹{member.share.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold">
                    <span
                      className={
                        member.balance > 0
                          ? 'text-green-600'
                          : member.balance < 0
                          ? 'text-red-600'
                          : 'text-gray-600'
                      }
                    >
                      {member.balance > 0 ? '+' : ''}₹{member.balance.toFixed(2)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
