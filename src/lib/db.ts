import Dexie from 'dexie';

export interface Trade {
  id?: number;
  direction: 'LONG' | 'SHORT';
  amount: number;
  isWin: boolean;
  emotion: string;
  timestamp: number;
  notes?: string;
}

class TradeJournalDB extends Dexie {
  trades: Dexie.Table<Trade, number>;

  constructor() {
    super('TradeJournalDB');
    
    this.version(1).stores({
      trades: '++id, direction, isWin, emotion, timestamp'
    });

    this.trades = this.table('trades');
  }
}

export const db = new TradeJournalDB();

// Initialize with some sample data if empty
export async function initializeDB() {
  const count = await db.trades.count();
  if (count === 0) {
    const now = Date.now();
    const sampleTrades: Omit<Trade, 'id'>[] = [
      {
        direction: 'LONG',
        amount: 125.50,
        isWin: true,
        emotion: 'confident',
        timestamp: now - 86400000 * 2, // 2 days ago
        notes: 'Good entry, followed the trend'
      },
      {
        direction: 'SHORT',
        amount: -87.25,
        isWin: false,
        emotion: 'impulsive',
        timestamp: now - 86400000 * 5, // 5 days ago
        notes: 'Entered too early, should have waited for confirmation'
      }
    ];
    
    await db.trades.bulkAdd(sampleTrades);
  }
}

// Call initialize when this module is imported
initializeDB().catch(console.error);
