// Test script to verify historical data aggregation
// Run with: node --loader ts-node/esm test_historical.mjs

import { getHistoricalData } from './src/lib/data-simulation.ts';

async function test() {
    console.log('Testing historical data aggregation...\n');

    const data = await getHistoricalData();

    console.log('Weekly data count:', data.weekly.length);
    console.log('Sample weekly:', data.weekly.slice(0, 3));
    console.log('\nMonthly data count:', data.monthly.length);
    console.log('Sample monthly:', data.monthly.slice(0, 3));
    console.log('\nYearly data count:', data.yearly.length);
    console.log('Yearly data:', data.yearly);
}

test().catch(console.error);
