import React from 'react';
import { Layers, Users, Receipt, CreditCard } from 'lucide-react';
import useStore from '../store';

const Layout = ({ children }) => {
    const { activeStep, setStep } = useStore();

    const tempSteps = [
        { title: 'Capture', icon: Layers },
        { title: 'Digitize', icon: Receipt },
        { title: 'Assign', icon: Users },
        { title: 'Split', icon: CreditCard },
    ];

    return (
        <div className="min-h-screen bg-stone-100 text-stone-900 font-sans selection:bg-amber-500/30">
            <div className="max-w-md mx-auto min-h-screen flex flex-col relative shadow-2xl shadow-stone-500/10 bg-white border-x border-stone-200">

                {/* Header */}
                <header className="p-6 border-b border-stone-100 backdrop-blur-xl sticky top-0 z-50 bg-white/80">
                    <div className="flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
                            Khoroch
                        </h1>
                        <div className="text-xs font-medium px-2 py-1 rounded-full bg-stone-100 text-stone-500 border border-stone-200">
                            Step {activeStep + 1} of {tempSteps.length}
                        </div>
                    </div>

                    {/* Progress Indicator */}
                    <div className="flex justify-between mt-6 relative">
                        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-stone-100 -z-10" />
                        <div
                            className="absolute top-1/2 left-0 h-0.5 bg-amber-600 -z-10 transition-all duration-500"
                            style={{ width: `${(activeStep / (tempSteps.length - 1)) * 100}%` }}
                        />

                        {tempSteps.map((s, i) => {
                            const Icon = s.icon;
                            const isActive = i <= activeStep;
                            const isCurrent = i === activeStep;

                            return (
                                <button
                                    key={s.title}
                                    onClick={() => setStep(i)}
                                    className={`flex flex-col items-center gap-2 group transition-all duration-300 ${isActive ? 'text-amber-700' : 'text-stone-400'
                                        }`}
                                    disabled={i > activeStep && i > 0 && false /* Allow jumping for dev, restrict in prod if needed */}
                                >
                                    <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300
                    ${isActive
                                            ? 'bg-white border-amber-600 shadow-md shadow-amber-500/20'
                                            : 'bg-white border-stone-200'
                                        }
                    ${isCurrent ? 'scale-110' : ''}
                  `}>
                                        <Icon size={14} strokeWidth={isActive ? 2.5 : 2} />
                                    </div>
                                    <span className={`text-[10px] font-medium tracking-wide transition-colors duration-300 ${isActive ? 'text-stone-800' : 'text-stone-400'
                                        }`}>
                                        {s.title}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </header>

                {/* content */}
                <main className="flex-1 p-6 overflow-y-auto pb-24">
                    {children}
                </main>

            </div>
        </div>
    );
};

export default Layout;
