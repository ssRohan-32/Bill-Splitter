import { create } from 'zustand'

const useStore = create((set) => ({
    people: [
        { id: '1', name: 'Me', color: '#6366f1' }, // Default person
    ],
    bills: [],
    activeStep: 0, // 0: Capture, 1: Digitize, 2: Assign, 3: Results
    exchangeRate: 1, // 1 USD = ? BDT

    setExchangeRate: (rate) => set({ exchangeRate: rate }),

    addPerson: (name) => set((state) => ({
        people: [...state.people, {
            id: crypto.randomUUID(),
            name,
            color: `hsl(${Math.random() * 360}, 70%, 50%)`
        }]
    })),

    removePerson: (id) => set((state) => ({
        people: state.people.filter(p => p.id !== id)
    })),

    addBill: (image) => set((state) => ({
        bills: [...state.bills, {
            id: crypto.randomUUID(),
            image, // URL or base64
            name: `Bill #${state.bills.length + 1}`,
            items: [],
            payers: [] // [{ personId, amount }]
        }]
    })),

    updateBillName: (billId, name) => set((state) => ({
        bills: state.bills.map(b => b.id === billId ? { ...b, name } : b)
    })),

    removeBill: (billId) => set((state) => ({
        bills: state.bills.filter(b => b.id !== billId)
    })),

    addItemToBill: (billId, item) => set((state) => ({
        bills: state.bills.map(bill =>
            bill.id === billId
                ? { ...bill, items: [...bill.items, { ...item, id: crypto.randomUUID(), assignedTo: {} }] }
                : bill
        )
    })),

    updateItem: (billId, itemId, updates) => set((state) => ({
        bills: state.bills.map(bill =>
            bill.id === billId
                ? {
                    ...bill,
                    items: bill.items.map(item =>
                        item.id === itemId ? { ...item, ...updates } : item
                    )
                }
                : bill
        )
    })),

    removeItem: (billId, itemId) => set((state) => ({
        bills: state.bills.map(bill =>
            bill.id === billId
                ? { ...bill, items: bill.items.filter(i => i.id !== itemId) }
                : bill
        )
    })),

    toggleAssignment: (billId, itemId, personId) => set((state) => ({
        bills: state.bills.map(bill =>
            bill.id === billId
                ? {
                    ...bill,
                    items: bill.items.map(item => {
                        if (item.id !== itemId) return item;
                        const newAssignedTo = { ...item.assignedTo };
                        if (newAssignedTo[personId]) {
                            delete newAssignedTo[personId];
                        } else {
                            newAssignedTo[personId] = { type: 'share', value: 1 };
                        }
                        return {
                            ...item,
                            assignedTo: newAssignedTo
                        };
                    })
                }
                : bill
        )
    })),

    updateItemAssignment: (billId, itemId, personId, assignment) => set((state) => ({
        bills: state.bills.map(bill =>
            bill.id === billId
                ? {
                    ...bill,
                    items: bill.items.map(item =>
                        item.id === itemId
                            ? {
                                ...item,
                                assignedTo: {
                                    ...item.assignedTo,
                                    [personId]: { ...item.assignedTo[personId], ...assignment }
                                }
                            }
                            : item
                    )
                }
                : bill
        )
    })),

    setBillPayers: (billId, payers) => set((state) => ({
        bills: state.bills.map(bill =>
            bill.id === billId
                ? { ...bill, payers }
                : bill
        )
    })),

    updatePayerAmount: (billId, personId, amount) => set((state) => ({
        bills: state.bills.map(bill => {
            if (bill.id !== billId) return bill;
            const newPayers = bill.payers.map(p =>
                p.personId === personId ? { ...p, amount } : p
            );
            return { ...bill, payers: newPayers };
        })
    })),

    setStep: (step) => set({ activeStep: step }),
}))

export default useStore
