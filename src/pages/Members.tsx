import { useEffect, useState } from 'react';
import { supabase, Member, Expense } from '../lib/supabase';
import { calculateBalances, MemberWithBalance } from '../utils/calculations';
import { UserCircle, TrendingUp, TrendingDown } from 'lucide-react';

export default function Members() {
  const [membersWithBalance, setMembersWithBalance] = useState<MemberWithBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentInputs, setPaymentInputs] = useState<{ [key: string]: number }>({});


  useEffect(() => {
    fetchData();
  }, []);

  const handlePaymentChange = (memberId: string, value: string) => {
  setPaymentInputs({
    ...paymentInputs,
    [memberId]: Number(value),
  });
};

const handlePaymentSubmit = async (memberId: string) => {
  const amount = paymentInputs[memberId];
  if (!amount || amount <= 0) return;

  // Update the member's paid_amount in Supabase
  const { error } = await supabase
    .from('members')
    .update({
      paid_amount: membersWithBalance.find(m => m.id === memberId)!.paid_amount + amount,
      updated_at: new Date().toISOString(),
    })
    .eq('id', memberId);

  if (error) {
    console.error(error);
    return;
  }

  // Clear input after submission
  setPaymentInputs({ ...paymentInputs, [memberId]: 0 });

  // Refresh the data to recalculate balances
  fetchData();
};

  const fetchData = async () => {
    setLoading(true);

    const [membersResult, expenseResult] = await Promise.all([
      supabase.from('members').select('*').order('name'),
      supabase.from('expenses').select('*').single(),
    ]);

    if (membersResult.data && expenseResult.data) {
      const withBalances = calculateBalances(
        membersResult.data,
        expenseResult.data.share_per_member
      );
      setMembersWithBalance(withBalances);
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
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Members</h1>
        <p className="text-gray-600 mt-2">Detailed breakdown of each member's contribution and balance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {membersWithBalance.map((member) => (
          <div
            key={member.id}
            className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-gray-100 p-2 rounded-full">
                  <UserCircle className="w-6 h-6 text-gray-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{member.name}</h3>
              </div>
              {member.balance > 0 ? (
                <TrendingUp className="w-5 h-5 text-green-600" />
              ) : member.balance < 0 ? (
                <TrendingDown className="w-5 h-5 text-red-600" />
              ) : null}
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Paid Amount</span>
                <span className="text-sm font-semibold text-gray-900">
                  ₹{member.paid_amount.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Owed Amount</span>
                <span className="text-sm font-semibold text-gray-900">
                  ₹{member.share.toFixed(2)}
                </span>
              </div>

              <div className="pt-3 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Balance</span>
                  <span
                    className={`text-lg font-bold ${
                      member.balance > 0
                        ? 'text-green-600'
                        : member.balance < 0
                        ? 'text-red-600'
                        : 'text-gray-600'
                    }`}
                  >
                    {member.balance > 0 ? '+' : ''}₹{member.balance.toFixed(2)}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1 text-right">
                  {member.balance > 0
                    ? 'Should receive'
                    : member.balance < 0
                    ? 'Should pay'
                    : 'Settled'}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-200 flex items-center space-x-2">
                <input
                 type="number"
                 min="0"
                 placeholder="Add Payment"
                 className="border rounded px-2 py-1 w-24 text-sm"
                value={paymentInputs[member.id] || ''}
                onChange={(e) => handlePaymentChange(member.id, e.target.value)}
                 />
                <button
                 className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                 onClick={() => handlePaymentSubmit(member.id)}
                  >
                 Submit
                 </button>
              </div>

            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
