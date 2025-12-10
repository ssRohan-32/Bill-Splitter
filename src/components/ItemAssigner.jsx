import React, { useState } from 'react';
import { UserPlus, X, CheckCircle, Circle } from 'lucide-react';
import useStore from '../store';

const ItemAssigner = () => {
    const { bills, people, addPerson, removePerson, toggleAssignment, updateItemAssignment, setBillPayers, updatePayerAmount, setStep } = useStore();
    const [newPersonName, setNewPersonName] = useState('');
    const [activeBillIndex, setActiveBillIndex] = useState(0);

    const activeBill = bills[activeBillIndex];

    const handleAddPerson = (e) => {
        e.preventDefault();
        if (newPersonName.trim()) {
            addPerson(newPersonName.trim());
            setNewPersonName('');
        }
    };

    if (!activeBill) return <div>No bills active</div>;

    return (
        <div className="flex flex-col h-full animate-in slide-in-from-right duration-300">

            {/* People Manager Section */}
            <div className="mb-6 space-y-3 bg-stone-900 p-4 rounded-2xl border-2 border-stone-600">
                <h3 className="text-sm font-bold text-yellow-500 uppercase tracking-wider">Who is spliting?</h3>

                <div className="flex flex-wrap gap-2">
                    {people.map(person => (
                        <div key={person.id} className="relative group">
                            <div
                                className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full border border-stone-700 bg-stone-800 shadow-sm"
                                style={{ borderColor: person.color }}
                            >
                                <span className="text-sm font-medium text-stone-200">{person.name}</span>
                                <button
                                    onClick={() => removePerson(person.id)}
                                    className="p-1 hover:bg-stone-100 rounded-full text-stone-400 hover:text-rose-500 transition-colors"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        </div>
                    ))}

                    <form onSubmit={handleAddPerson} className="relative">
                        <div className="flex items-center rounded-full border border-dashed border-stone-600 bg-stone-800/50 focus-within:border-yellow-500 focus-within:ring-1 focus-within:ring-yellow-500/50 transition-all">
                            <input
                                type="text"
                                placeholder="Add person..."
                                value={newPersonName}
                                onChange={(e) => setNewPersonName(e.target.value)}
                                className="bg-transparent border-none focus:ring-0 text-sm px-3 py-1.5 w-24 focus:w-32 transition-all placeholder:text-stone-500 text-stone-200"
                            />
                            <button
                                type="submit"
                                disabled={!newPersonName}
                                className="pr-2 text-stone-500 hover:text-yellow-400 disabled:opacity-50"
                            >
                                <UserPlus size={16} />
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <div className="h-px bg-slate-800 my-2" />

            {/* Payer Section */}
            <div className="mb-4 space-y-2 bg-stone-900 p-4 rounded-2xl border-2 border-stone-600">
                <h3 className="text-sm font-bold text-yellow-500 uppercase tracking-wider">Who Paid For This Bill?</h3>
                <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap gap-2">
                        {people.map(person => {
                            const currentPayers = activeBill.payers || [];
                            const payerInfo = currentPayers.find(p => p.personId === person.id);
                            const isPayer = !!payerInfo;

                            return (
                                <div key={person.id} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${isPayer
                                    ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-300'
                                    : 'bg-stone-800 border-stone-700 text-stone-400 shadow-sm'
                                    }`}>
                                    <button
                                        onClick={() => {
                                            let newPayers = [...currentPayers];
                                            if (isPayer) {
                                                if (newPayers.length > 1) { // Prevent removing last payer
                                                    newPayers = newPayers.filter(p => p.personId !== person.id);
                                                    setBillPayers(activeBill.id, newPayers);
                                                }
                                            } else {
                                                // When adding, initialize with 0 or remaining?
                                                // Simple: Init with 0, user sets amount.
                                                setBillPayers(activeBill.id, [...newPayers, { personId: person.id, amount: 0 }]);
                                            }
                                        }}
                                        className="flex items-center gap-1.5"
                                    >
                                        {isPayer ? <CheckCircle size={14} className="text-amber-500" /> : <Circle size={14} />}
                                        {person.name}
                                    </button>
                                    {isPayer && (
                                        <div className="flex items-center gap-1 border-l border-amber-200 pl-2 ml-1">
                                            <span className="text-amber-500/70">$</span>
                                            <input
                                                type="number"
                                                value={payerInfo.amount || ''}
                                                onChange={(e) => updatePayerAmount(activeBill.id, person.id, parseFloat(e.target.value) || 0)}
                                                className="bg-transparent border-none p-0 w-16 text-right focus:ring-0 text-amber-900 font-bold placeholder:text-amber-300"
                                                placeholder="0.00"
                                                min="0"
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    {/* Validation Message */}
                    {(() => {
                        const billTotal = activeBill.items.reduce((s, i) => s + i.price, 0);
                        const totalPaid = (activeBill.payers || []).reduce((s, p) => s + (p.amount || 0), 0);
                        const diff = totalPaid - billTotal;

                        if (Math.abs(diff) < 0.01) return <div className="text-xs text-emerald-400 flex items-center gap-1"><CheckCircle size={12} /> Bill fully covered.</div>;
                        if (diff < 0) return <div className="text-xs text-rose-400">Total paid is ${totalPaid.toFixed(2)}. Missing ${Math.abs(diff).toFixed(2)}.</div>;
                        return <div className="text-xs text-indigo-400">Total paid is ${totalPaid.toFixed(2)}. Overpaid by ${diff.toFixed(2)} (credited to payers).</div>;
                    })()}
                </div>
            </div>

            <div className="h-px bg-slate-800 my-2" />

            {/* Assignment Section */}
            <div className="flex-1 overflow-y-auto space-y-4 pt-2">
                {/* Bill Tabs if Multiple */}
                {bills.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
                        {bills.map((bill, idx) => (
                            <button
                                key={bill.id}
                                onClick={() => setActiveBillIndex(idx)}
                                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${activeBillIndex === idx
                                    ? 'bg-stone-800 text-yellow-400 shadow-lg border border-yellow-500/30'
                                    : 'bg-stone-200 text-stone-500 border border-stone-300'
                                    }`}
                            >
                                {bill.name}
                            </button>
                        ))}
                    </div>
                )}

                <div className="space-y-3">
                    {activeBill.items.map(item => (
                        <div key={item.id} className="bg-stone-900 rounded-xl p-4 border-2 border-stone-600 shadow-sm hover:border-yellow-500/50 transition-colors">
                            <div className="flex justify-between items-center mb-3">
                                <div>
                                    <div className="font-bold text-stone-200">{item.name}</div>
                                    <div className="text-yellow-400 font-bold text-sm">${item.price.toFixed(2)}</div>
                                </div>
                                <div className="text-xs text-stone-400">
                                    {Object.keys(item.assignedTo).length === 0 ? 'Unassigned' :
                                        Object.keys(item.assignedTo).length === people.length ? 'Everyone' :
                                            `${Object.keys(item.assignedTo).length} people`}
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {people.map(person => {
                                    const assignment = item.assignedTo[person.id];
                                    const isAssigned = !!assignment;
                                    return (
                                        <div key={person.id} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${isAssigned
                                            ? 'bg-yellow-500/20 border-yellow-500 text-yellow-200 shadow-sm'
                                            : 'bg-stone-800 border-stone-700 text-stone-500 hover:border-stone-600'
                                            }`}>
                                            <button
                                                onClick={() => toggleAssignment(activeBill.id, item.id, person.id)}
                                                className="flex items-center gap-1.5"
                                            >
                                                {isAssigned ? <CheckCircle size={12} className="text-amber-500" /> : <Circle size={12} />}
                                                {person.name}
                                            </button>
                                            {isAssigned && (
                                                <div className="flex items-center gap-1 border-l border-yellow-500/30 pl-2 ml-1">
                                                    <span className="text-[10px] text-yellow-500 uppercase tracking-wider">Shares</span>
                                                    <input
                                                        type="number"
                                                        value={assignment.value || 1}
                                                        onChange={(e) => {
                                                            const val = parseFloat(e.target.value);
                                                            if (val > 0) updateItemAssignment(activeBill.id, item.id, person.id, { value: val });
                                                        }}
                                                        className="bg-transparent border-none p-0 w-8 text-center focus:ring-0 text-yellow-200 font-bold"
                                                        min="0.1"
                                                        step="0.1"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="pt-4 mt-auto">
                <button
                    onClick={() => {
                        const billTotal = activeBill.items.reduce((s, i) => s + i.price, 0);
                        const totalPaid = (activeBill.payers || []).reduce((s, p) => s + (p.amount || 0), 0);
                        if (totalPaid < billTotal - 0.01) {
                            alert(`The bill is not fully covered. Short by $${(billTotal - totalPaid).toFixed(2)}`);
                            return;
                        }
                        setStep(3);
                    }}
                    className="w-full btn-primary py-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold shadow-lg shadow-stone-900/20 transition-all active:scale-95"
                >
                    Calculate Split
                </button>
            </div>

        </div>
    );
};

export default ItemAssigner;
