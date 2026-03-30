import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Grid, Center, Text3D } from '@react-three/drei';
import * as THREE from 'three';
import { Config, BucketShape } from '../types';

interface VisualizationProps {
    config: Config;
    positions: [number, number, number][];
}

const Bucket: React.FC<{ 
    position: [number, number, number]; 
    config: Config;
    color: string;
}> = ({ position, config, color }) => {
    const { shape, rectDims, cylDims } = config;

    return (
        <group position={position}>
            {shape === BucketShape.RECTANGULAR ? (
                <mesh castShadow receiveShadow>
                    <boxGeometry args={[rectDims.width, rectDims.height, rectDims.depth]} />
                    <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
                    {/* Outline for better visibility */}
                    <lineSegments>
                        <edgesGeometry args={[new THREE.BoxGeometry(rectDims.width, rectDims.height, rectDims.depth)]} />
                        <lineBasicMaterial color="black" linewidth={1} opacity={0.2} transparent />
                    </lineSegments>
                </mesh>
            ) : (
                <mesh castShadow receiveShadow>
                    {/* Cylinder args: radiusTop, radiusBottom, height, radialSegments */}
                    <cylinderGeometry args={[cylDims.diameter / 2, cylDims.diameter / 2, cylDims.height, 32]} />
                    <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
                </mesh>
            )}
        </group>
    );
};

const Cavity: React.FC<{ config: Config }> = ({ config }) => {
    const { cavity, constraints, visuals } = config;
    const opacity = visuals?.cavityOpacity ?? 0.5;
    
    // Industrial Oven Look
    // We need 5 walls: Back, Top, Bottom, Left, Right. Front is open.
    // Dimensions are "Internal" dimensions. Walls go outside.
    
    const wallThickness = Math.max(2, Math.min(cavity.width, cavity.height) * 0.05); // Dynamic thickness roughly 5% or min 2cm
    const offset = wallThickness / 2;
    
    // Material
    // Re-create material when opacity changes
    const wallMaterial = (
        <meshStandardMaterial 
            color="#94a3b8" 
            roughness={0.4} 
            metalness={0.6}
            side={THREE.DoubleSide}
            transparent={opacity < 1}
            opacity={opacity}
        />
    );

    return (
        <group>
            {/* Back Wall (-Z) */}
            <mesh position={[0, 0, -(cavity.depth / 2 + offset)]} castShadow receiveShadow>
                <boxGeometry args={[cavity.width + wallThickness * 2, cavity.height + wallThickness * 2, wallThickness]} />
                {wallMaterial}
            </mesh>

            {/* Top Wall (+Y) */}
            <mesh position={[0, (cavity.height / 2 + offset), 0]} castShadow receiveShadow>
                <boxGeometry args={[cavity.width + wallThickness * 2, wallThickness, cavity.depth]} />
                {wallMaterial}
            </mesh>

            {/* Bottom Wall (-Y) */}
            <mesh position={[0, -(cavity.height / 2 + offset), 0]} castShadow receiveShadow>
                <boxGeometry args={[cavity.width + wallThickness * 2, wallThickness, cavity.depth]} />
                {wallMaterial}
            </mesh>

            {/* Left Wall (-X) */}
            <mesh position={[-(cavity.width / 2 + offset), 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[wallThickness, cavity.height, cavity.depth]} />
                {wallMaterial}
            </mesh>

             {/* Right Wall (+X) */}
             <mesh position={[(cavity.width / 2 + offset), 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[wallThickness, cavity.height, cavity.depth]} />
                {wallMaterial}
            </mesh>

            {/* Inner safety zone visualizer (Wall Margin) */}
            {constraints.wallMargin > 0 && (
                 <mesh position={[0, 0, 0]}>
                    <boxGeometry args={[
                        Math.max(0.1, cavity.width - constraints.wallMargin * 2), 
                        Math.max(0.1, cavity.height - constraints.wallMargin * 2), 
                        Math.max(0.1, cavity.depth - constraints.wallMargin * 2)
                    ]} />
                    <meshBasicMaterial color="#ef4444" wireframe opacity={0.3} transparent />
                </mesh>
            )}
        </group>
    );
};

const Baffles: React.FC<{ config: Config }> = ({ config }) => {
    const { cavity, arrangement, shape, rectDims, cylDims, constraints } = config;
    
    if (arrangement.layers <= 1 || arrangement.layerGap <= 0) return null;

    const bucketH = shape === BucketShape.RECTANGULAR ? rectDims.height : cylDims.height;
    const startY = -cavity.height / 2 + constraints.wallMargin;
    
    const baffles = [];
    
    for (let i = 0; i < arrangement.layers - 1; i++) {
        const centerLayerI = startY + bucketH/2 + i * (bucketH + arrangement.layerGap);
        const topOfLayerI = centerLayerI + bucketH/2;
        const baffleY = topOfLayerI + arrangement.layerGap / 2;

        if (baffleY > cavity.height / 2) break;

        baffles.push(
            <mesh key={`baffle-${i}`} position={[0, baffleY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[cavity.width - 0.5, cavity.depth - 0.5]} />
                <meshStandardMaterial color="#cbd5e1" side={THREE.DoubleSide} opacity={0.4} transparent metalness={0.5} roughness={0.5} />
            </mesh>
        );
    }
    
    return <group>{baffles}</group>;
};

const Visualization: React.FC<VisualizationProps> = ({ config, positions }) => {
    
    // Auto-adjust camera distance based on cavity size
    const maxDim = Math.max(config.cavity.width, config.cavity.height, config.cavity.depth);
    // Increase multiplier to ensure big objects fit, but OrbitControls handles zoom.
    // The critical part is 'far' clipping plane.
    const cameraDist = maxDim * 2.5; 

    return (
        <div className="w-full h-full bg-gray-900 rounded-lg overflow-hidden shadow-inner relative">
            <Canvas shadows>
                {/* 
                    Fixed: Increased 'far' to 100000 to prevent clipping on large scales.
                    Adjusted 'near' to 1 for better depth precision on large scenes, 
                    though 0.1 is standard, 1 helps with Z-fighting on massive scales.
                */}
                <PerspectiveCamera 
                    makeDefault 
                    position={[cameraDist * 0.6, cameraDist * 0.5, cameraDist * 0.8]} 
                    fov={45} 
                    near={1} 
                    far={100000} 
                />
                <OrbitControls 
                    makeDefault 
                    minPolarAngle={0} 
                    maxPolarAngle={Math.PI / 1.8} // Limit slightly to prevent going completely under the floor
                    maxDistance={100000}
                />
                
                {/* Lighting setup for enclosed space */}
                <ambientLight intensity={0.6} />
                {/* Main key light */}
                <directionalLight position={[maxDim, maxDim * 2, maxDim]} intensity={1.5} castShadow shadow-mapSize={[2048, 2048]} />
                {/* Fill light from the open front */}
                <spotLight position={[0, 0, maxDim * 2]} intensity={1} angle={0.5} penumbra={1} />
                {/* Rim light */}
                <pointLight position={[-maxDim, maxDim, -maxDim]} intensity={0.5} color="#blue" />

                <group position={[0, 0, 0]}>
                    <Center top>
                         {/* We don't lift the scene anymore, Center handles bounding box centering */}
                        <Cavity config={config} />
                        <Baffles config={config} />
                        
                        {positions.map((pos, idx) => (
                            <Bucket 
                                key={idx} 
                                position={pos} 
                                config={config} 
                                color={idx % 2 === 0 ? "#3b82f6" : "#60a5fa"} 
                            />
                        ))}
                    </Center>
                    
                    {/* Shadow catcher floor */}
                    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -config.cavity.height/2 - (Math.max(2, Math.min(config.cavity.width, config.cavity.height) * 0.05)) - 1, 0]} receiveShadow>
                        <planeGeometry args={[maxDim * 10, maxDim * 10]} />
                        <shadowMaterial transparent opacity={0.4} />
                    </mesh>
                </group>
            </Canvas>
            
            {/* Overlay Statistics */}
            <div className="absolute top-4 right-4 bg-black/80 text-white p-4 rounded backdrop-blur-md border border-gray-700 pointer-events-none select-none z-10 shadow-lg">
                <h3 className="font-bold text-sm mb-2 text-blue-400 border-b border-gray-600 pb-1">Simulation Stats</h3>
                <div className="text-xs space-y-1.5 text-gray-300 font-mono">
                    <div className="flex justify-between">
                        <span>Total Items:</span>
                        <span className="text-white font-bold">{positions.length}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Items/Layer:</span>
                        <span className="text-white font-bold">{positions.length > 0 ? Math.round(positions.length / config.arrangement.layers) : 0}</span>
                    </div>
                     <div className="flex justify-between">
                        <span>Layers:</span>
                        <span className="text-white font-bold">{config.arrangement.layers}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Visualization;