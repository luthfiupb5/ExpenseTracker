import { useEffect, useState } from 'react';
import { supabase, Member, Expense } from '../lib/supabase';
import { BarChart3, PieChart } from 'lucide-react';

export default function Statistics() {
  const [members, setMembers] = useState<Member[]>([]);
  const [expense, setExpense] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    const [membersResult, expenseResult] = await Promise.all([
      supabase.from('members').select('*').order('paid_amount', { ascending: false }),
      supabase.from('expenses').select('*').single(),
    ]);

    if (membersResult.data) {
      setMembers(membersResult.data);
    }
    if (expenseResult.data) {
      setExpense(expenseResult.data);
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

  const totalPaid = expense?.total_amount || 0;
  const maxPaid = Math.max(...members.map((m) => m.paid_amount));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Statistics</h1>
        <p className="text-gray-600 mt-2">Visual breakdown of contributions and expenses</p>
      </div>

      <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6">
        <div className="flex items-center space-x-2 mb-6">
          <BarChart3 className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">Contribution Breakdown</h2>
        </div>

        <div className="space-y-4">
          {members.map((member) => {
            const percentage = totalPaid > 0 ? (member.paid_amount / totalPaid) * 100 : 0;
            const barWidth = maxPaid > 0 ? (member.paid_amount / maxPaid) * 100 : 0;

            return (
              <div key={member.id} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-900">{member.name}</span>
                  <span className="text-gray-600">
                    ₹{member.paid_amount.toFixed(2)} ({percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6">
        <div className="flex items-center space-x-2 mb-6">
          <PieChart className="w-6 h-6 text-green-600" />
          <h2 className="text-xl font-semibold text-gray-900">Payment Distribution</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((member, index) => {
            const percentage = totalPaid > 0 ? (member.paid_amount / totalPaid) * 100 : 0;
            const colors = [
              'bg-blue-500',
              'bg-green-500',
              'bg-yellow-500',
              'bg-red-500',
              'bg-purple-500',
              'bg-pink-500',
              'bg-teal-500',
              'bg-orange-500',
              'bg-cyan-500',
            ];
            const color = colors[index % colors.length];

            return (
              <div
                key={member.id}
                className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center space-x-3 mb-2">
                  <div className={`w-3 h-3 rounded-full ${color}`} />
                  <span className="font-medium text-gray-900">{member.name}</span>
                </div>
                <div className="ml-6">
                  <p className="text-2xl font-bold text-gray-900">{percentage.toFixed(1)}%</p>
                  <p className="text-sm text-gray-600">₹{member.paid_amount.toFixed(2)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
            <p className="text-sm text-blue-700 font-medium">Highest Contributor</p>
            <p className="text-xl font-bold text-blue-900 mt-1">
              {members[0]?.name || 'N/A'}
            </p>
            <p className="text-sm text-blue-600 mt-1">
              ₹{members[0]?.paid_amount.toFixed(2) || '0.00'}
            </p>
          </div>

          <div className="bg-green-50 rounded-lg p-4 border border-green-100">
            <p className="text-sm text-green-700 font-medium">Average Contribution</p>
            <p className="text-xl font-bold text-green-900 mt-1">
              ₹{expense?.share_per_member.toFixed(2) || '0.00'}
            </p>
            <p className="text-sm text-green-600 mt-1">Per member</p>
          </div>

          <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-100">
            <p className="text-sm text-yellow-700 font-medium">Total Collected</p>
            <p className="text-xl font-bold text-yellow-900 mt-1">
              ₹{totalPaid.toFixed(2)}
            </p>
            <p className="text-sm text-yellow-600 mt-1">From {members.length} members</p>
          </div>
        </div>
      </div>
    </div>
  );
}
