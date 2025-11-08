'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { db } from '../../lib/db';
import { ArrowLeft } from 'lucide-react';

type TradeForm = {
  direction: 'LONG' | 'SHORT';
  amount: string;
  isWin: boolean;
  emotion: string;
  notes: string;
};

const emotions = [
  { value: 'calm', label: 'Calm 😌' },
  { value: 'fearful', label: 'Fearful 😨' },
  { value: 'confident', label: 'Confident 😎' },
  { value: 'impulsive', label: 'Impulsive 😬' },
  { value: 'excited', label: 'Excited 😁' },
];

export default function LogTrade() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<TradeForm>({
    direction: 'LONG',
    amount: '',
    isWin: true,
    emotion: 'calm',
    notes: '',
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await db.trades.add({
        direction: formData.direction,
        amount: parseFloat(formData.amount) * (formData.direction === 'SHORT' ? -1 : 1),
        isWin: formData.isWin,
        emotion: formData.emotion,
        notes: formData.notes,
        timestamp: Date.now(),
      });

      // Reset form
      setFormData({
        direction: 'LONG',
        amount: '',
        isWin: true,
        emotion: 'calm',
        notes: '',
      });

      // Show success message
      alert('Trade logged successfully!');
      
      // Redirect to home page
      router.push('/');
    } catch (error) {
      console.error('Error saving trade:', error);
      alert('Failed to save trade. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 max-w-md mx-auto min-h-screen bg-background text-foreground">
      <header className="mb-6">
        <button 
          onClick={() => router.back()}
          className="flex items-center text-sm text-muted-foreground mb-4 hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back
        </button>
        <h1 className="text-2xl font-bold">Log a Trade</h1>
        <p className="text-muted-foreground">Record your trade details</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Trade Direction */}
        <div className="space-y-2">
          <label className="block text-sm font-medium">
            Trade Direction
          </label>
          <div className="flex space-x-4">
            <label className="inline-flex items-center">
              <input
                type="radio"
                className="h-4 w-4 border-primary text-primary focus:ring-primary"
                checked={formData.direction === 'LONG'}
                onChange={() => setFormData({ ...formData, direction: 'LONG' })}
              />
              <span className="ml-2">Long</span>
            </label>
            <label className="inline-flex items-center">
              <input
                type="radio"
                className="h-4 w-4 border-primary text-primary focus:ring-primary"
                checked={formData.direction === 'SHORT'}
                onChange={() => setFormData({ ...formData, direction: 'SHORT' })}
              />
              <span className="ml-2">Short</span>
            </label>
          </div>
        </div>

        {/* Amount */}
        <div className="space-y-2">
          <label htmlFor="amount" className="block text-sm font-medium">
            {formData.direction === 'LONG' ? 'Profit' : 'Loss'} Amount ($)
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-muted-foreground">$</span>
            </div>
            <input
              type="number"
              id="amount"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 pl-7 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="0.00"
              step="0.01"
              min="0"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>
        </div>

        {/* Win/Loss */}
        <div className="space-y-2">
          <label className="block text-sm font-medium">
            Result
          </label>
          <div className="flex space-x-4">
            <label className="inline-flex items-center">
              <input
                type="radio"
                className="h-4 w-4 border-primary text-primary focus:ring-primary"
                checked={formData.isWin}
                onChange={() => setFormData({ ...formData, isWin: true })}
              />
              <span className="ml-2">Win</span>
            </label>
            <label className="inline-flex items-center">
              <input
                type="radio"
                className="h-4 w-4 border-primary text-primary focus:ring-primary"
                checked={!formData.isWin}
                onChange={() => setFormData({ ...formData, isWin: false })}
              />
              <span className="ml-2">Loss</span>
            </label>
          </div>
        </div>

        {/* Emotion */}
        <div className="space-y-2">
          <label className="block text-sm font-medium">
            Your Emotion
          </label>
          <div className="grid grid-cols-2 gap-2">
            {emotions.map((emotion) => (
              <button
                key={emotion.value}
                type="button"
                className={`inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background
                  ${formData.emotion === emotion.value 
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90' 
                    : 'border border-input hover:bg-accent hover:text-accent-foreground'}`}
                onClick={() => setFormData({ ...formData, emotion: emotion.value })}
              >
                {emotion.label}
              </button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <label htmlFor="notes" className="block text-sm font-medium">
            Notes (Optional)
          </label>
          <textarea
            id="notes"
            rows={3}
            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            placeholder="Add any notes about this trade..."
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />
        </div>

        {/* Form Actions */}
        <div className="flex space-x-3 pt-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 flex-1"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 flex-1"
            disabled={isSubmitting || !formData.amount}
          >
            {isSubmitting ? (
              <>
                <span className="spinner mr-2"></span>
                Saving...
              </>
            ) : (
              'Save Trade'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
