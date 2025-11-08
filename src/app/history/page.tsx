'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { format, subDays, isWithinInterval } from 'date-fns';
import { db, Trade } from '../../lib/db';

const timeRanges = [
  { id: '7days', label: 'Last 7 days' },
  { id: '30days', label: 'Last 30 days' },
  { id: '90days', label: 'Last 90 days' },
  { id: 'all', label: 'All time' },
];

const emotions = [
  { value: 'all', label: 'All Emotions' },
  { value: 'calm', label: 'Calm 😌' },
  { value: 'fearful', label: 'Fearful 😨' },
  { value: 'confident', label: 'Confident 😎' },
  { value: 'impulsive', label: 'Impulsive 😬' },
  { value: 'excited', label: 'Excited 😁' },
];

export default function History() {
  const router = useRouter();
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30days');
  const [selectedEmotion, setSelectedEmotion] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const loadTrades = async () => {
      try {
        setLoading(true);
        const allTrades = await db.trades
          .orderBy('timestamp')
          .reverse()
          .toArray();

        // Apply filters
        const now = new Date();
        let startDate: Date;

        switch (timeRange) {
          case '7days':
            startDate = subDays(now, 7);
            break;
          case '30days':
            startDate = subDays(now, 30);
            break;
          case '90days':
            startDate = subDays(now, 90);
            break;
          default:
            startDate = new Date(0); // Beginning of time
        }

        const filteredTrades = allTrades.filter((trade) => {
          const tradeDate = new Date(trade.timestamp);
          const isInTimeRange = isWithinInterval(tradeDate, { start: startDate, end: now });
          const matchesEmotion = selectedEmotion === 'all' || trade.emotion === selectedEmotion;
          return isInTimeRange && matchesEmotion;
        });

        setTrades(filteredTrades);
      } catch (error) {
        console.error('Error loading trades:', error);
      } finally {
        setLoading(false);
      }
    };

    loadTrades();
  }, [timeRange, selectedEmotion]);

  const deleteTrade = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this trade?')) {
      try {
        await db.trades.delete(id);
        setTrades(trades.filter(trade => trade.id !== id));
      } catch (error) {
        console.error('Error deleting trade:', error);
        alert('Failed to delete trade. Please try again.');
      }
    }
  };

  const getEmotionIcon = (emotion: string) => {
    switch (emotion) {
      case 'calm': return '😌';
      case 'fearful': return '😨';
      case 'confident': return '😎';
      case 'impulsive': return '😬';
      case 'excited': return '😁';
      default: return '📊';
    }
  };

  return (
    <div className="p-4">
      <header className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Trade History</h1>
            <p className="text-gray-600">Review and analyze your trades</p>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="p-2 text-gray-500 hover:text-teal-500"
            aria-label="Filters"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
          </button>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Time Range
              </label>
              <div className="grid grid-cols-2 gap-2">
                {timeRanges.map((range) => (
                  <button
                    key={range.id}
                    type="button"
                    className={`text-sm px-3 py-2 rounded-md ${
                      timeRange === range.id
                        ? 'bg-teal-100 text-teal-800 font-medium'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                    onClick={() => setTimeRange(range.id)}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="emotion" className="block text-sm font-medium text-gray-700 mb-1">
                Emotion
              </label>
              <select
                id="emotion"
                className="input-field w-full"
                value={selectedEmotion}
                onChange={(e) => setSelectedEmotion(e.target.value)}
              >
                {emotions.map((emotion) => (
                  <option key={emotion.value} value={emotion.value}>
                    {emotion.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </header>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="spinner"></div>
        </div>
      ) : trades.length > 0 ? (
        <div className="space-y-3">
          {trades.map((trade) => (
            <div key={trade.id} className="bg-white rounded-lg shadow-sm p-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center">
                  <span className="text-2xl mr-3">{getEmotionIcon(trade.emotion)}</span>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                        trade.direction === 'LONG' ? 'trade-long' : 'trade-short'
                      }`}>
                        {trade.direction}
                      </span>
                      <span className={`text-sm font-medium ${
                        trade.isWin ? 'trade-win' : 'trade-loss'
                      }`}>
                        {trade.isWin ? 'Win' : 'Loss'}
                      </span>
                      <span className="text-sm text-gray-500">
                        {format(new Date(trade.timestamp), 'MMM d, yyyy')}
                      </span>
                    </div>
                    {trade.notes && (
                      <p className="text-sm text-gray-600 mt-1">{trade.notes}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center">
                  <span className={`text-lg font-semibold mr-4 ${
                    trade.amount >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {trade.amount >= 0 ? '+' : ''}{trade.amount.toFixed(2)}
                  </span>
                  <button
                    onClick={() => deleteTrade(trade.id!)}
                    className="text-gray-400 hover:text-red-500"
                    aria-label="Delete trade"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900">No trades found</h3>
          <p className="mt-1 text-gray-500">
            {selectedEmotion !== 'all' || timeRange !== 'all' 
              ? 'Try adjusting your filters or log a new trade.'
              : 'Get started by logging your first trade.'}
          </p>
          <div className="mt-6">
            <button
              onClick={() => router.push('/log-trade')}
              className="btn btn-primary inline-flex items-center"
            >
              <span className="mr-2">📝</span> Log a Trade
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
