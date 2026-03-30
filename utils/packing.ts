import { Config, BucketShape, PositionResult } from '../types';

/**
 * Calculates the 3D positions for the buckets based on the configuration.
 * Uses a naive grid filling algorithm (Row-Major), centered in the cavity.
 */
export const calculatePositions = (config: Config): PositionResult => {
    const { cavity, shape, rectDims, cylDims, constraints, arrangement } = config;

    // determine bucket footprint dimensions
    let bucketW = 0;
    let bucketD = 0;
    let bucketH = 0;

    if (shape === BucketShape.RECTANGULAR) {
        bucketW = rectDims.width;
        bucketH = rectDims.height;
        bucketD = rectDims.depth;
    } else {
        bucketW = cylDims.diameter;
        bucketH = cylDims.height;
        bucketD = cylDims.diameter;
    }

    const { wallMargin, itemGap } = constraints;
    
    // Effective usable area
    const availableW = cavity.width - (2 * wallMargin);
    const availableD = cavity.depth - (2 * wallMargin);
    
    // Check if even one fits
    if (availableW < bucketW || availableD < bucketD || cavity.height < bucketH) {
         return { positions: [], totalFitPerLayer: 0, fitStatus: 'overflow' };
    }

    // Calculate max columns and rows
    const maxCols = Math.floor((availableW + itemGap) / (bucketW + itemGap));
    const maxRows = Math.floor((availableD + itemGap) / (bucketD + itemGap));
    
    const maxPerLayer = maxCols * maxRows;
    const targetPerLayer = arrangement.itemsPerLayer;

    // Limit to max physical capacity if target is too high
    const actualPerLayer = Math.min(targetPerLayer, maxPerLayer);
    
    const positions: [number, number, number][] = [];

    if (actualPerLayer > 0) {
        // Calculate grid dimensions for centering
        // If items are fewer than one full row, width is determined by item count.
        // Otherwise, width is determined by maxCols.
        const effectiveCols = Math.min(actualPerLayer, maxCols);
        const effectiveRows = Math.ceil(actualPerLayer / maxCols);
        
        const groupWidth = effectiveCols * bucketW + (effectiveCols - 1) * itemGap;
        const groupDepth = effectiveRows * bucketD + (effectiveRows - 1) * itemGap;
        
        // Centered start coordinates
        // (0,0,0) is center of cavity
        const startX = -groupWidth / 2 + bucketW / 2;
        const startZ = -groupDepth / 2 + bucketD / 2;
        const startY = -cavity.height / 2 + wallMargin + bucketH / 2; // Floor-based + margin

        for (let l = 0; l < arrangement.layers; l++) {
            const currentLayerY = startY + l * (bucketH + arrangement.layerGap);
            
            // Stop if we exceed cavity height
            if (currentLayerY + bucketH/2 > cavity.height / 2) {
                break; 
            }

            let itemsPlacedInLayer = 0;

            for (let r = 0; r < maxRows; r++) {
                for (let c = 0; c < maxCols; c++) {
                    if (itemsPlacedInLayer >= actualPerLayer) break;

                    const x = startX + c * (bucketW + itemGap);
                    const z = startZ + r * (bucketD + itemGap);
                    
                    positions.push([x, currentLayerY, z]);
                    itemsPlacedInLayer++;
                }
                if (itemsPlacedInLayer >= actualPerLayer) break;
            }
        }
    }

    return {
        positions,
        totalFitPerLayer: maxPerLayer,
        fitStatus: targetPerLayer > maxPerLayer ? 'overflow' : 'ok'
    };
};