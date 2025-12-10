import React, { useEffect } from 'react';
import Layout from './components/Layout';
import BillCapture from './components/BillCapture';
import BillDigitizer from './components/BillDigitizer';
import ItemAssigner from './components/ItemAssigner';
import ResultsView from './components/ResultsView';
import useStore from './store';

function App() {
    const { activeStep } = useStore();

    const renderStep = () => {
        switch (activeStep) {
            case 0: return <BillCapture />;
            case 1: return <BillDigitizer />;
            case 2: return <ItemAssigner />;
            case 3: return <ResultsView />;
            default: return <BillCapture />;
        }
    };

    return (
        <Layout>
            {renderStep()}
        </Layout>
    );
}

export default App;
