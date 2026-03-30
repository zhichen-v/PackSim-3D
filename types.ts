export enum BucketShape {
    RECTANGULAR = 'RECTANGULAR',
    CYLINDRICAL = 'CYLINDRICAL',
}

export interface Dimensions {
    width: number;  // x
    height: number; // y
    depth: number;  // z
}

export interface CylinderDimensions {
    diameter: number;
    height: number;
}

export interface Config {
    cavity: Dimensions;
    shape: BucketShape;
    rectDims: Dimensions;
    cylDims: CylinderDimensions;
    constraints: {
        wallMargin: number;
        itemGap: number;
    };
    arrangement: {
        itemsPerLayer: number;
        layers: number;
        layerGap: number; // Gap between top of one layer and bottom of next (or baffle thickness)
    };
    visuals: {
        cavityOpacity: number;
    };
}

export interface PositionResult {
    positions: [number, number, number][]; // x, y, z
    totalFitPerLayer: number;
    fitStatus: 'ok' | 'overflow';
}