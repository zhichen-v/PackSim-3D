import React, { useState, useMemo } from 'react';
import Controls from './components/Controls';
import Visualization from './components/Visualization';
import { Config, BucketShape, PositionResult } from './types';
import { calculatePositions } from './utils/packing';

const DEFAULT_CONFIG: Config = {
    cavity: { width: 800, height: 800, depth: 1000 },
    shape: BucketShape.CYLINDRICAL,
    rectDims: { width: 250, height: 150, depth: 250 },
    cylDims: { diameter: 250, height: 150 },
    constraints: {
        wallMargin: 50,
        itemGap: 50,
    },
    arrangement: {
        itemsPerLayer: 6,
        layers: 3,
        layerGap: 100,
    },
    visuals: {
        cavityOpacity: 0.3
    }
};

const App: React.FC = () => {
    const [config, setConfig] = useState<Config>(DEFAULT_CONFIG);

    // Recalculate positions whenever config changes
    const result: PositionResult = useMemo(() => calculatePositions(config), [config]);

    return (
        <div className="flex w-screen h-screen bg-gray-900 text-white overflow-hidden font-sans">
            {/* Sidebar Controls */}
            <div className="w-80 flex-shrink-0 h-full z-10 relative">
                <Controls 
                    config={config} 
                    setConfig={setConfig} 
                    fitStatus={result.fitStatus}
                    maxCapacity={result.totalFitPerLayer}
                />
            </div>

            {/* Main 3D Viewport */}
            <main className="flex-1 h-full relative p-0">
                <Visualization config={config} positions={result.positions} />
            </main>
        </div>
    );
};

export default App;