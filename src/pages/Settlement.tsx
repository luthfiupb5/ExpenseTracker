import { useEffect, useState } from 'react';
import { supabase, Member, Expense, Settlement } from '../lib/supabase';
import { calculateBalances, calculateSettlements, SettlementInstruction, exportToCSV } from '../utils/calculations';
import { ArrowRight, Download, CheckCircle } from 'lucide-react';

export default function SettlementPage() {
  const [settlements, setSettlements] = useState<SettlementInstruction[]>([]);
  const [dbSettlements, setDbSettlements] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    const [membersResult, expenseResult, settlementsResult] = await Promise.all([
      supabase.from('members').select('*').order('name'),
      supabase.from('expenses').select('*').single(),
      supabase.from('settlements').select('*'),
    ]);

    if (membersResult.data && expenseResult.data) {
      const withBalances = calculateBalances(
        membersResult.data,
        expenseResult.data.share_per_member
      );
      const calculatedSettlements = calculateSettlements(withBalances);
      setSettlements(calculatedSettlements);
    }

    if (settlementsResult.data) {
      setDbSettlements(settlementsResult.data);
    }

    setLoading(false);
  };

  const handleExport = () => {
    const exportData = settlements.map((s) => ({
      From: s.from,
      To: s.to,
      Amount: `₹${s.amount.toFixed(2)}`,
    }));
    exportToCSV(exportData, 'pp-virunn-settlements.csv');
  };

  const isSettled = (settlement: SettlementInstruction): boolean => {
    return dbSettlements.some(
      (db) =>
        db.from_member_id === settlement.fromId &&
        db.to_member_id === settlement.toId &&
        db.is_settled
    );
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settlement Plan</h1>
          <p className="text-gray-600 mt-2">Optimized payment instructions to settle all balances</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors shadow-md"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {settlements.map((settlement, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4 flex-1">
                <div className="flex items-center space-x-3 min-w-[140px]">
                  <div className="bg-red-100 px-4 py-2 rounded-lg">
                    <span className="font-semibold text-red-700">{settlement.from}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <ArrowRight className="w-5 h-5 text-gray-400" />
                  <span className="text-lg font-bold text-gray-900">
                    ₹{settlement.amount.toFixed(2)}
                  </span>
                  <ArrowRight className="w-5 h-5 text-gray-400" />
                </div>

                <div className="flex items-center space-x-3 min-w-[140px]">
                  <div className="bg-green-100 px-4 py-2 rounded-lg">
                    <span className="font-semibold text-green-700">{settlement.to}</span>
                  </div>
                </div>
              </div>

              {isSettled(settlement) && (
                <div className="flex items-center space-x-2 ml-4">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-sm text-green-600 font-medium">Settled</span>
                </div>
              )}
            </div>

            <div className="mt-3 text-sm text-gray-600">
              <span className="font-medium">{settlement.from}</span> pays{' '}
              <span className="font-medium">{settlement.to}</span>{' '}
              <span className="font-semibold text-gray-900">₹{settlement.amount.toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>

      {settlements.length === 0 && (
        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-12 text-center">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">All Settled!</h3>
          <p className="text-gray-600">No settlements required. Everyone's balanced.</p>
        </div>
      )}
    </div>
  );
}
