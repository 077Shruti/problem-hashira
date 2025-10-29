const fs = require('fs');

/**
 * Convert a number from any base to decimal
 * @param {string} value - The number in string format
 * @param {number} base - The base of the number
 * @returns {bigint} - The decimal value as BigInt
 */
function decodeValue(value, base) {
    return BigInt(parseInt(value, base));
}

/**
 * Lagrange Interpolation to find f(0)
 * Formula: f(0) = Σ(yi * Li(0)) where Li(0) = Π((0-xj)/(xi-xj)) for all j≠i
 * @param {Array} points - Array of {x, y} objects
 * @returns {bigint} - The secret (constant term)
 */
function lagrangeInterpolation(points) {
    let secret = 0n;
    const k = points.length;
    
    for (let i = 0; i < k; i++) {
        let xi = BigInt(points[i].x);
        let yi = points[i].y;
        
        // Calculate Li(0)
        let numerator = 1n;
        let denominator = 1n;
        
        for (let j = 0; j < k; j++) {
            if (i !== j) {
                let xj = BigInt(points[j].x);
                numerator *= (0n - xj);  // (0 - xj)
                denominator *= (xi - xj); // (xi - xj)
            }
        }
        
        // Add yi * Li(0) to the secret
        secret += yi * numerator / denominator;
    }
    
    return secret;
}

/**
 * Main function to solve Shamir's Secret Sharing
 * @param {object} input - The JSON input
 * @returns {bigint} - The secret
 */
function findSecret(input) {
    const n = input.keys.n;
    const k = input.keys.k;
    
    // Collect and decode all points
    const points = [];
    
    for (let i = 1; i <= n; i++) {
        if (input[i.toString()]) {
            const point = input[i.toString()];
            const x = i;
            const y = decodeValue(point.value, parseInt(point.base));
            points.push({ x, y });
        }
    }
    
    // Use only the first k points (minimum required)
    const selectedPoints = points.slice(0, k);
    
    // Calculate secret using Lagrange Interpolation
    const secret = lagrangeInterpolation(selectedPoints);
    
    return secret;
}

// Read test case from file or use hardcoded
const testCase1 = {
    "keys": {
        "n": 4,
        "k": 3
    },
    "1": {
        "base": "10",
        "value": "4"
    },
    "2": {
        "base": "2",
        "value": "111"
    },
    "3": {
        "base": "10",
        "value": "12"
    },
    "6": {
        "base": "4",
        "value": "213"
    }
};

const testCase2 = {
    "keys": {
        "n": 10,
        "k": 7
    },
    "1": {
        "base": "6",
        "value": "13444211440455345511"
    },
    "2": {
        "base": "15",
        "value": "aed7015a346d635"
    },
    "3": {
        "base": "15",
        "value": "6aeeb69631c227c"
    },
    "4": {
        "base": "16",
        "value": "e1b5e05623d881f"
    },
    "5": {
        "base": "8",
        "value": "316034514573652620673"
    },
    "6": {
        "base": "3",
        "value": "2122212201122002221120200210011020220200"
    },
    "7": {
        "base": "3",
        "value": "20120221122211000100210021102001201112121"
    },
    "8": {
        "base": "6",
        "value": "20220554335330240002224253"
    },
    "9": {
        "base": "12",
        "value": "45153788322a1255483"
    },
    "10": {
        "base": "7",
        "value": "1101613130313526312514143"
    }
};

console.log("========================================");
console.log("Solution");
console.log("========================================\n");

console.log("Test Case 1:");
console.log("Input:", JSON.stringify(testCase1, null, 2));
const secret1 = findSecret(testCase1);
console.log("\n constant term c:", secret1.toString());

console.log("\n========================================\n");

console.log("Test Case 2:");
console.log("Input keys: n =", testCase2.keys.n, ", k =", testCase2.keys.k);
const secret2 = findSecret(testCase2);
console.log("\n constant term c:", secret2.toString());

console.log("\n========================================");
console.log("Verification:");
console.log("========================================");
console.log("Test Case 1 - Decoded Points:");
for (let i = 1; i <= 4; i++) {
    if (testCase1[i.toString()]) {
        const point = testCase1[i.toString()];
        const y = decodeValue(point.value, parseInt(point.base));
        console.log(`Point (${i}, ${y}) - from base ${point.base} value "${point.value}"`);
    }
}

console.log("\nTest Case 2 - First 7 Decoded Points (k=7):");
for (let i = 1; i <= 7; i++) {
    if (testCase2[i.toString()]) {
        const point = testCase2[i.toString()];
        const y = decodeValue(point.value, parseInt(point.base));
        console.log(`Point (${i}, ${y}) - from base ${point.base}`);
    }
}