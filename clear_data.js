// Script to clear all data from the database
import { databaseSeeder } from './src/services/databaseSeeder.js';

async function clearAllData() {
  try {
    console.log('Clearing all data...');
    await databaseSeeder.clearAllData();
    console.log('All data cleared successfully!');
  } catch (error) {
    console.error('Error clearing data:', error);
  }
}

clearAllData();
