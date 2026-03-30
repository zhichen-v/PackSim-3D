import React from 'react';
import { Config, BucketShape } from '../types';
import { Box, Circle, Settings, Layers, Square, Cuboid, Eye } from 'lucide-react';

interface ControlsProps {
    config: Config;
    setConfig: React.Dispatch<React.SetStateAction<Config>>;
    fitStatus: 'ok' | 'overflow';
    maxCapacity: number;
}

const Controls: React.FC<ControlsProps> = ({ config, setConfig, fitStatus, maxCapacity }) => {
    
    const handleChange = (section: keyof Config, key: string, value: any) => {
        setConfig(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [key]: parseFloat(value) || 0
            }
        }));
    };

    const handleShapeChange = (shape: BucketShape) => {
        setConfig(prev => ({ ...prev, shape }));
    };

    return (
        <div className="w-full h-full bg-secondary text-white overflow-y-auto p-4 flex flex-col gap-6 shadow-xl border-r border-gray-700">
            <h1 className="text-2xl font-bold flex items-center gap-2 text-blue-400">
                <Cuboid className="w-8 h-8" />
                PackSim 3D
            </h1>

            {/* Cavity Settings */}
            <div className="space-y-3">
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <Box className="w-4 h-4" /> Cavity Size (cm)
                </h2>
                <div className="grid grid-cols-3 gap-2">
                    <label className="text-xs">
                        Width
                        <input 
                            type="number" 
                            value={config.cavity.width}
                            onChange={(e) => handleChange('cavity', 'width', e.target.value)}
                            className="w-full mt-1 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm focus:border-blue-500 focus:outline-none"
                        />
                    </label>
                    <label className="text-xs">
                        Height
                        <input 
                            type="number" 
                            value={config.cavity.height}
                            onChange={(e) => handleChange('cavity', 'height', e.target.value)}
                            className="w-full mt-1 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm focus:border-blue-500 focus:outline-none"
                        />
                    </label>
                    <label className="text-xs">
                        Depth
                        <input 
                            type="number" 
                            value={config.cavity.depth}
                            onChange={(e) => handleChange('cavity', 'depth', e.target.value)}
                            className="w-full mt-1 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm focus:border-blue-500 focus:outline-none"
                        />
                    </label>
                </div>
            </div>

            {/* Bucket Shape & Size */}
            <div className="space-y-3">
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <Square className="w-4 h-4" /> Bucket Config
                </h2>
                
                <div className="flex bg-gray-800 rounded p-1">
                    <button 
                        onClick={() => handleShapeChange(BucketShape.RECTANGULAR)}
                        className={`flex-1 text-sm py-1.5 rounded transition-colors ${config.shape === BucketShape.RECTANGULAR ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
                    >
                        Rectangular
                    </button>
                    <button 
                        onClick={() => handleShapeChange(BucketShape.CYLINDRICAL)}
                        className={`flex-1 text-sm py-1.5 rounded transition-colors ${config.shape === BucketShape.CYLINDRICAL ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
                    >
                        Cylinder
                    </button>
                </div>

                {config.shape === BucketShape.RECTANGULAR ? (
                    <div className="grid grid-cols-3 gap-2">
                        <label className="text-xs">
                            Length
                            <input 
                                type="number" 
                                value={config.rectDims.width}
                                onChange={(e) => handleChange('rectDims', 'width', e.target.value)}
                                className="w-full mt-1 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm"
                            />
                        </label>
                        <label className="text-xs">
                            Height
                            <input 
                                type="number" 
                                value={config.rectDims.height}
                                onChange={(e) => handleChange('rectDims', 'height', e.target.value)}
                                className="w-full mt-1 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm"
                            />
                        </label>
                        <label className="text-xs">
                            Width
                            <input 
                                type="number" 
                                value={config.rectDims.depth}
                                onChange={(e) => handleChange('rectDims', 'depth', e.target.value)}
                                className="w-full mt-1 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm"
                            />
                        </label>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-2">
                         <label className="text-xs">
                            Diameter
                            <input 
                                type="number" 
                                value={config.cylDims.diameter}
                                onChange={(e) => handleChange('cylDims', 'diameter', e.target.value)}
                                className="w-full mt-1 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm"
                            />
                        </label>
                        <label className="text-xs">
                            Height
                            <input 
                                type="number" 
                                value={config.cylDims.height}
                                onChange={(e) => handleChange('cylDims', 'height', e.target.value)}
                                className="w-full mt-1 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm"
                            />
                        </label>
                    </div>
                )}
            </div>

            {/* Constraints */}
            <div className="space-y-3">
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <Settings className="w-4 h-4" /> Spacing Rules
                </h2>
                <div className="grid grid-cols-2 gap-2">
                    <label className="text-xs">
                        Wall Margin
                        <input 
                            type="number" 
                            value={config.constraints.wallMargin}
                            onChange={(e) => handleChange('constraints', 'wallMargin', e.target.value)}
                            className="w-full mt-1 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm"
                        />
                    </label>
                    <label className="text-xs">
                        Item Gap
                        <input 
                            type="number" 
                            value={config.constraints.itemGap}
                            onChange={(e) => handleChange('constraints', 'itemGap', e.target.value)}
                            className="w-full mt-1 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm"
                        />
                    </label>
                </div>
            </div>

             {/* Arrangement */}
             <div className="space-y-3">
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <Layers className="w-4 h-4" /> Stacking
                </h2>
                <div className="space-y-2">
                    <label className="text-xs block">
                        Items Per Layer (Desired)
                        <input 
                            type="number" 
                            value={config.arrangement.itemsPerLayer}
                            onChange={(e) => handleChange('arrangement', 'itemsPerLayer', e.target.value)}
                            className={`w-full mt-1 bg-gray-800 border rounded px-2 py-1 text-sm ${fitStatus === 'overflow' ? 'border-red-500 text-red-100' : 'border-gray-600'}`}
                        />
                        {fitStatus === 'overflow' && (
                            <span className="text-red-400 text-[10px] mt-1 block">
                                Exceeds max physical capacity ({maxCapacity} per layer).
                            </span>
                        )}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                        <label className="text-xs">
                            Num Layers
                            <input 
                                type="number" 
                                value={config.arrangement.layers}
                                onChange={(e) => handleChange('arrangement', 'layers', e.target.value)}
                                className="w-full mt-1 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm"
                            />
                        </label>
                        <label className="text-xs">
                            Layer Gap
                            <input 
                                type="number" 
                                value={config.arrangement.layerGap}
                                onChange={(e) => handleChange('arrangement', 'layerGap', e.target.value)}
                                className="w-full mt-1 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm"
                            />
                        </label>
                    </div>
                </div>
            </div>
            
            {/* Visual Settings */}
            <div className="space-y-3 border-t border-gray-700 pt-3">
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <Eye className="w-4 h-4" /> Visuals
                </h2>
                <label className="text-xs block">
                    Cavity Opacity: {Math.round((config.visuals?.cavityOpacity ?? 0.5) * 100)}%
                    <input 
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={config.visuals?.cavityOpacity ?? 0.5}
                        onChange={(e) => handleChange('visuals', 'cavityOpacity', e.target.value)}
                        className="w-full mt-2 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                </label>
            </div>

            <div className="mt-auto pt-4 border-t border-gray-700 text-xs text-gray-500">
                <p>Rotate: Left Click + Drag</p>
                <p>Pan: Right Click + Drag</p>
                <p>Zoom: Scroll</p>
            </div>
        </div>
    );
};

export default Controls;