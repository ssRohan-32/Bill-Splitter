import React, { useState } from 'react';
import { Plus, Trash2, Scan, Loader2 } from 'lucide-react';
import useStore from '../store';
import { scanReceipt } from '../utils/ocr';

const BillDigitizer = () => {
    const { bills, addItemToBill, removeItem, setStep } = useStore();
    const [activeBillIndex, setActiveBillIndex] = useState(0);

    // Local state for new item form
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');

    // OCR State
    const [isScanning, setIsScanning] = useState(false);
    const [scanProgress, setScanProgress] = useState(0);

    const activeBill = bills[activeBillIndex];

    const handleAddItem = (e) => {
        e.preventDefault();
        if (!name || !price) return;

        addItemToBill(activeBill.id, {
            name,
            price: parseFloat(price),
            quantity: 1,
        });

        setName('');
        setPrice('');
    };

    const handleScan = async () => {
        if (isScanning || !activeBill.image) return;

        setIsScanning(true);
        setScanProgress(0);

        try {
            const items = await scanReceipt(activeBill.image, (progress) => {
                setScanProgress(Math.round(progress * 100));
            });

            // Batch add items
            if (items.length > 0) {
                items.forEach(item => {
                    addItemToBill(activeBill.id, item);
                });
            } else {
                alert("Could not find any items. Try a clearer image.");
            }

        } catch (error) {
            console.error("Scan failed", error);
            alert("Failed to read receipt. Please try again or enter manually.");
        } finally {
            setIsScanning(false);
        }
    };

    if (!activeBill) return <div>No bills found</div>;

    return (
        <div className="flex flex-col h-full animate-in slide-in-from-right duration-300">
            {/* Bill Tabs if Multiple */}
            {bills.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
                    {bills.map((bill, idx) => (
                        <button
                            key={bill.id}
                            onClick={() => setActiveBillIndex(idx)}
                            className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${activeBillIndex === idx
                                ? 'bg-stone-800 text-yellow-400 shadow-lg shadow-stone-500/25'
                                : 'bg-stone-200 text-stone-500 border border-stone-300'
                                }`}
                        >
                            {bill.name}
                        </button>
                    ))}
                </div>
            )}

            <div className="flex-1 overflow-y-auto space-y-6">
                {/* Image Preview & Scan Button */}
                <div className="relative scrollbar-hide">
                    <div className="w-full h-48 rounded-xl overflow-hidden bg-slate-900 border border-slate-700 relative group shrink-0">
                        <img src={activeBill.image} alt="Bill" className="w-full h-full object-contain opacity-80" />
                    </div>

                    <button
                        onClick={handleScan}
                        disabled={isScanning}
                        className="absolute bottom-4 right-4 bg-stone-900 hover:bg-stone-800 text-yellow-400 px-4 py-2 rounded-full shadow-lg text-xs font-bold flex items-center gap-2 transition-all active:scale-95 disabled:opacity-75 disabled:cursor-wait"
                    >
                        {isScanning ? (
                            <>
                                <Loader2 size={14} className="animate-spin" />
                                Scanning {scanProgress}%
                            </>
                        ) : (
                            <>
                                <Scan size={14} />
                                Scan Receipt
                            </>
                        )}
                    </button>
                </div>

                {/* Item List */}
                <div className="bg-stone-900 rounded-2xl p-4 space-y-3 min-h-[200px] border-2 border-stone-600 shadow-sm">
                    <h3 className="text-sm font-bold text-yellow-500 uppercase tracking-wider flex justify-between items-center">
                        Items
                        <span className="text-xs normal-case bg-stone-800 px-2 py-0.5 rounded text-yellow-400 font-medium border border-stone-700">
                            {activeBill.items.length} items
                        </span>
                    </h3>

                    <div className="space-y-2">
                        {activeBill.items.map((item) => (
                            <div key={item.id} className="flex items-center justify-between p-3 bg-stone-800 rounded-xl border border-stone-700 group hover:border-yellow-500/50 transition-colors">
                                <div>
                                    <div className="font-bold text-stone-200">{item.name}</div>
                                    <div className="text-xs text-stone-400">Qty: {item.quantity}</div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-yellow-400">${item.price.toFixed(2)}</span>
                                    <button
                                        onClick={() => removeItem(activeBill.id, item.id)}
                                        className="p-1.5 text-stone-500 hover:text-rose-400 transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}

                        {activeBill.items.length === 0 && (
                            <div className="text-center py-8 text-stone-500 text-sm">
                                Manually add items below <br /> or click "Scan Receipt"
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Add Item Form - Sticky at bottom */}
            <div className="pt-4 mt-auto">
                <form onSubmit={handleAddItem} className="bg-stone-900 p-4 rounded-2xl border-2 border-stone-600 shadow-xl space-y-3">
                    <div className="flex gap-3">
                        <input
                            type="text"
                            placeholder="Item name (e.g. Burger)"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="flex-1 bg-stone-800 border border-stone-700 focus:border-yellow-500 rounded-xl px-4 py-3 text-sm focus:outline-none transition-all placeholder:text-stone-500 text-stone-200 font-medium"
                        />
                        <input
                            type="number"
                            placeholder="0.00"
                            step="0.01"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            className="w-24 bg-stone-800 border border-stone-700 focus:border-yellow-500 rounded-xl px-4 py-3 text-sm focus:outline-none transition-all placeholder:text-stone-500 text-right text-stone-200 font-bold"
                        />
                    </div>
                    <div className="flex gap-3">
                        <button
                            type="submit"
                            disabled={!name || !price}
                            className="flex-1 bg-yellow-400 hover:bg-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed text-stone-950 font-bold py-3 rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2"
                        >
                            <Plus size={18} /> Add Item
                        </button>
                        <button
                            type="button"
                            onClick={() => setStep(2)}
                            className="px-6 bg-stone-700 hover:bg-stone-600 text-stone-200 font-bold py-3 rounded-xl transition-all"
                        >
                            Next
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BillDigitizer;
