import React, { useRef } from 'react';
import { Camera, Upload, Sparkles, Trash2 } from 'lucide-react';
import useStore from '../store';

const BillCapture = () => {
    const fileInputRef = useRef(null);
    const addBill = useStore((state) => state.addBill);
    const setStep = useStore((state) => state.setStep);
    const bills = useStore((state) => state.bills);

    const handleFileUpload = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                addBill(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleContinue = () => {
        if (bills.length > 0) {
            setStep(1);
        }
    };

    return (
        <div className="flex flex-col h-full gap-6 animate-in fade-in duration-500">
            <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-stone-900">Add Receipt</h2>
                <p className="text-stone-500 text-sm">Snap a photo or upload your restaurant bill</p>
            </div>

            {bills.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-6 border-2 border-dashed border-stone-300 rounded-3xl bg-stone-50 p-8 hover:bg-stone-100 transition-colors">
                    <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center animate-pulse">
                        <Camera className="text-amber-500 w-10 h-10" />
                    </div>
                    <div className="flex flex-col gap-3 w-full max-w-xs">
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="btn-primary w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold shadow-lg shadow-stone-900/25 transition-all active:scale-95"
                        >
                            <Camera size={20} />
                            Take Photo
                        </button>
                        <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                        />
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex flex-col gap-4">
                    <div className="grid grid-cols-2 gap-4">
                        {bills.map((bill) => (
                            <div key={bill.id} className="relative aspect-[3/4] rounded-2xl overflow-hidden group shadow-md shadow-stone-900/10 border border-stone-200">
                                <img src={bill.image} alt="Receipt" className="w-full h-full object-cover" />
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                                    <p className="text-white text-xs font-medium truncate">{bill.name}</p>
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        useStore.getState().removeBill(bill.id);
                                    }}
                                    className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-rose-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ))}
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="aspect-[3/4] rounded-2xl border-2 border-dashed border-stone-300 flex flex-col items-center justify-center gap-2 text-stone-400 hover:text-amber-600 hover:border-amber-400 hover:bg-amber-50 transition-all"
                        >
                            <Upload size={24} />
                            <span className="text-xs font-medium">Add Another</span>
                        </button>
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                        />
                    </div>
                </div>
            )}

            {bills.length > 0 && (
                <button
                    onClick={handleContinue}
                    className="w-full py-4 rounded-xl bg-stone-900 text-white font-bold shadow-lg hover:bg-stone-800 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                    Digitize Bill <Sparkles size={18} className="text-amber-500" />
                </button>
            )}
        </div>
    );
};

export default BillCapture;
