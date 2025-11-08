'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { db, Trade } from '../lib/db';
import { format } from 'date-fns';

const emotionIcons: Record<string, string> = {
  calm: '😌',
  fearful: '😨',
  confident: '😎',
  impulsive: '😬',
  excited: '😁',
};

export default function Home() {
  const [stats, setStats] = useState({
    totalTrades: 0,
    winRate: 0,
    totalProfit: 0,
    avgProfit: 0,
    recentTrades: [] as Trade[],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const allTrades = await db.trades.toArray();
        const wins = allTrades.filter(trade => trade.isWin);
        const losses = allTrades.length - wins.length;
        const totalProfit = allTrades.reduce((sum, trade) => sum + trade.amount, 0);
        
        setStats({
          totalTrades: allTrades.length,
          winRate: allTrades.length > 0 ? Math.round((wins.length / allTrades.length) * 100) : 0,
          totalProfit,
          avgProfit: allTrades.length > 0 ? totalProfit / allTrades.length : 0,
          recentTrades: allTrades
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, 5),
        });
      } catch (error) {
        console.error('Error loading stats:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Trade Journal</h1>
        <p className="text-gray-600">Track your trades and emotions</p>
      </header>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="stat-card">
          <div className="stat-value">{stats.totalTrades}</div>
          <div className="stat-label">Total Trades</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.winRate}%</div>
          <div className="stat-label">Win Rate</div>
        </div>
        <div className="stat-card">
          <div className={`stat-value ${stats.totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {stats.totalProfit >= 0 ? '+' : ''}{stats.totalProfit.toFixed(2)}
          </div>
          <div className="stat-label">Total P/L</div>
        </div>
        <div className="stat-card">
          <div className={`stat-value ${stats.avgProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {stats.avgProfit >= 0 ? '+' : ''}{stats.avgProfit.toFixed(2)}
          </div>
          <div className="stat-label">Avg. P/Trade</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-6">
        <Link href="/log-trade" className="btn btn-primary w-full flex items-center justify-center">
          <span className="mr-2">📝</span> Log a New Trade
        </Link>
      </div>

      {/* Recent Trades */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Recent Trades</h2>
          <Link href="/history" className="text-sm text-teal-500 hover:underline">
            View All
          </Link>
        </div>
        
        {stats.recentTrades.length > 0 ? (
          <div className="space-y-3">
            {stats.recentTrades.map((trade) => (
              <div key={trade.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <span className="mr-3 text-xl">{emotionIcons[trade.emotion] || '📊'}</span>
                  <div>
                    <div className="flex items-center">
                      <span className={`mr-2 text-xs font-medium px-2 py-0.5 rounded ${
                        trade.direction === 'LONG' ? 'trade-long' : 'trade-short'
                      }`}>
                        {trade.direction}
                      </span>
                      <span className={`text-sm font-medium ${
                        trade.isWin ? 'trade-win' : 'trade-loss'
                      }`}>
                        {trade.isWin ? 'Win' : 'Loss'}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      {format(new Date(trade.timestamp), 'MMM d, yyyy')}
                    </div>
                  </div>
                </div>
                <div className={`font-medium ${trade.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {trade.amount >= 0 ? '+' : ''}{trade.amount.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-gray-500">
            <p>No trades yet. Log your first trade to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}
