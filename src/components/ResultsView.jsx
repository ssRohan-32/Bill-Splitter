import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Share2, RefreshCw, Coins } from 'lucide-react';
import useStore from '../store';

const ResultsView = () => {
    const { bills, people, setStep, exchangeRate, setExchangeRate } = useStore();

    const formatCurrency = (amount) => {
        const val = amount * exchangeRate;
        return exchangeRate > 1
            ? `৳${val.toFixed(2)}`
            : `$${val.toFixed(2)}`;
    };

    // Calculation Logic
    const calculateSplits = () => {
        const consumption = {}; // What each person owes (consumed)
        const paid = {};        // What each person paid (out of pocket)

        people.forEach(p => {
            consumption[p.id] = 0;
            paid[p.id] = 0;
        });

        bills.forEach(bill => {
            // Track Consumption (Owed)
            bill.items.forEach(item => {
                const assignees = Object.keys(item.assignedTo);
                if (assignees.length > 0) {
                    const totalShares = assignees.reduce((sum, id) => sum + (item.assignedTo[id].value || 1), 0);
                    if (totalShares > 0) {
                        const costPerShare = item.price / totalShares;
                        assignees.forEach(personId => {
                            if (consumption[personId] !== undefined) {
                                consumption[personId] += (item.assignedTo[personId].value || 1) * costPerShare;
                            }
                        });
                    }
                }
            });

            // Track Payments (Paid)
            // If we have payers, we sum their amounts.
            if (bill.payers && bill.payers.length > 0) {
                bill.payers.forEach(p => {
                    if (paid[p.personId] !== undefined) {
                        paid[p.personId] += p.amount;
                    }
                });
            } else {
                // Fallback: First person pays full bill
                const billTotal = bill.items.reduce((sum, i) => sum + i.price, 0);
                const payerId = people[0]?.id;
                if (payerId) paid[payerId] += billTotal;
            }
        });

        return { consumption, paid };
    };

    const { consumption: totals, paid } = calculateSplits();

    // Settlement Algorithm
    const calculateMySettlements = () => {
        const balances = {};
        people.forEach(p => {
            balances[p.id] = paid[p.id] - totals[p.id];
        });

        const debtors = [];
        const creditors = [];

        people.forEach(p => {
            const bal = balances[p.id];
            if (bal < -0.01) debtors.push({ id: p.id, amount: -bal }); // Owes money
            if (bal > 0.01) creditors.push({ id: p.id, amount: bal }); // Is owed money
        });

        const transactions = [];
        let i = 0; // debtor index
        let j = 0; // creditor index

        while (i < debtors.length && j < creditors.length) {
            const debtor = debtors[i];
            const creditor = creditors[j];

            const amount = Math.min(debtor.amount, creditor.amount);

            if (amount > 0) {
                transactions.push({
                    from: people.find(p => p.id === debtor.id)?.name || 'Unknown',
                    to: people.find(p => p.id === creditor.id)?.name || 'Unknown',
                    amount: amount
                });
            }

            debtor.amount -= amount;
            creditor.amount -= amount;

            if (debtor.amount < 0.01) i++;
            if (creditor.amount < 0.01) j++;
        }

        return transactions;
    };


    const totalBillAmount = Object.values(totals).reduce((a, b) => a + b, 0);

    const chartData = people.map(p => ({
        name: p.name,
        value: parseFloat(totals[p.id]?.toFixed(2) || 0),
        color: p.color
    })).filter(d => d.value > 0);

    return (
        <div className="flex flex-col h-full animate-in slide-in-from-right duration-300">
            {/* Currency Control */}
            {/* Currency Control */}
            <div className="flex justify-end mb-2">
                <div className="flex items-center gap-2 bg-stone-900 rounded-full px-3 py-1 border border-stone-600">
                    <Coins size={14} className="text-yellow-500" />
                    <span className="text-xs text-stone-400">1 USD =</span>
                    <input
                        type="number"
                        value={exchangeRate}
                        onChange={(e) => setExchangeRate(Math.max(1, parseFloat(e.target.value) || 1))}
                        className="bg-transparent border-none p-0 w-12 text-sm text-center focus:ring-0 text-yellow-500 font-medium"
                    />
                    <span className="text-xs text-yellow-500 font-bold">BDT</span>
                </div>
            </div>

            <div className="text-center mb-6 bg-stone-900 p-6 rounded-2xl border-2 border-stone-600">
                <h2 className="text-3xl font-bold text-yellow-400">{formatCurrency(totalBillAmount)}</h2>
                <p className="text-stone-400 text-sm">Total Calculation</p>
            </div>

            {/* Chart */}
            <div className="h-64 w-full relative mb-6 bg-stone-900 rounded-2xl p-4 border-2 border-stone-600">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1c1917', borderColor: '#57534e', borderRadius: '12px', color: '#facc15', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            itemStyle={{ color: '#e7e5e4' }}
                            formatter={(value) => formatCurrency(value)}
                        />
                    </PieChart>
                </ResponsiveContainer>
                {/* Center Text overlay */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center">
                        <span className="text-xs text-stone-500 block">Split by</span>
                        <span className="text-xl font-bold text-stone-200">{people.length}</span>
                    </div>
                </div>
            </div>

            {/* Breakdown List */}
            <div className="flex-1 overflow-y-auto space-y-3 mt-4 bg-stone-900 p-4 rounded-2xl border-2 border-stone-600">
                <h3 className="text-sm font-bold text-yellow-500 uppercase tracking-wider mb-2">Breakdown</h3>
                {people.map(person => {
                    const amount = totals[person.id] || 0;
                    const percent = totalBillAmount > 0 ? (amount / totalBillAmount) * 100 : 0;

                    return (
                        <div key={person.id} className="flex items-center justify-between p-4 bg-stone-800 rounded-2xl border border-stone-700 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div
                                    className="w-3 h-10 rounded-full"
                                    style={{ backgroundColor: person.color }}
                                />
                                <div>
                                    <div className="font-bold text-stone-800">{person.name}</div>
                                    <div className="text-xs text-stone-500">{percent.toFixed(1)}% of total</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-xl font-bold text-stone-900">{formatCurrency(amount)}</div>
                            </div>
                        </div>
                    );
                })}

                {/* Settlements Section */}
                <div className="pt-4 p-4 bg-stone-900 rounded-2xl border-2 border-stone-600">
                    <h3 className="text-lg font-bold text-yellow-500 mb-2 uppercase tracking-wider">Settlements</h3>
                    {calculateMySettlements().length === 0 ? (
                        <p className="text-sm text-stone-500">No debts to settle.</p>
                    ) : (
                        <div className="space-y-2">
                            {calculateMySettlements().map((s, i) => (
                                <div key={i} className="flex items-center justify-between p-3 bg-stone-800 rounded-xl border-l-4 border-stone-700" style={{ borderLeftColor: people.find(p => p.name === s.from)?.color }}>
                                    <div className="text-sm text-stone-400">
                                        <span className="font-bold text-stone-200">{s.from}</span> pays <span className="font-bold text-stone-200">{s.to}</span>
                                    </div>
                                    <div className="font-bold text-emerald-400">{formatCurrency(s.amount)}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="pt-6 mt-auto flex gap-3">
                <button
                    onClick={() => setStep(0)}
                    className="flex-1 py-4 rounded-xl bg-stone-200 text-stone-600 font-bold hover:bg-stone-300 transition-all flex items-center justify-center gap-2"
                >
                    <RefreshCw size={18} /> Start Over
                </button>
                <button
                    className="flex-1 py-4 rounded-xl bg-stone-900 text-white font-bold hover:bg-stone-800 shadow-lg shadow-stone-900/20 transition-all flex items-center justify-center gap-2"
                >
                    <Share2 size={18} /> Share
                </button>
            </div>

        </div>
    );
};

export default ResultsView;
