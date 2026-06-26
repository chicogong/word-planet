import { useState, useEffect } from 'react';
import { fsrs, Card, Rating, createEmptyCard } from 'ts-fsrs';

// Define our internal card format
export interface WordCard {
  word: string;
  fsrsCard: Card;
  lastReview?: Date;
  nextReview?: Date;
}

export function useFSRS() {
  const [cards, setCards] = useState<Record<string, WordCard>>({});
  const f = fsrs();

  // Load from LocalStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('omnistar_fsrs_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Revive Date objects from JSON strings
        const revived: Record<string, WordCard> = {};
        for (const key in parsed) {
          const item = parsed[key];
          revived[key] = {
            ...item,
            fsrsCard: {
              ...item.fsrsCard,
              due: new Date(item.fsrsCard.due),
              last_review: item.fsrsCard.last_review ? new Date(item.fsrsCard.last_review) : undefined,
            },
            lastReview: item.lastReview ? new Date(item.lastReview) : undefined,
            nextReview: item.nextReview ? new Date(item.nextReview) : undefined,
          };
        }
        setCards(revived);
      } catch (e) {
        console.error("Failed to parse FSRS state", e);
      }
    }
  }, []);

  // Save to LocalStorage whenever cards change
  useEffect(() => {
    if (Object.keys(cards).length > 0) {
      localStorage.setItem('omnistar_fsrs_state', JSON.stringify(cards));
    }
  }, [cards]);

  // Get or initialize a card for a word
  const getCard = (word: string): WordCard => {
    if (cards[word]) return cards[word];
    return {
      word,
      fsrsCard: createEmptyCard(),
    };
  };

  // Review a word (assuming 'Good' rating for successful voice match)
  const reviewWord = (word: string, rating: Rating = Rating.Good) => {
    const currentCard = getCard(word);
    const now = new Date();
    
    // Calculate next state using FSRS algorithm
    const schedulingCards = f.repeat(currentCard.fsrsCard, now);
    const nextState = (schedulingCards as any)[rating].card;

    setCards(prev => ({
      ...prev,
      [word]: {
        word,
        fsrsCard: nextState,
        lastReview: now,
        nextReview: nextState.due,
      }
    }));
  };

  // Check if a word is due for review today
  const isDue = (word: string) => {
    const card = cards[word];
    if (!card) return true; // New words are always due
    return card.nextReview ? card.nextReview <= new Date() : true;
  };

  return {
    cards,
    getCard,
    reviewWord,
    isDue,
    Rating // Expose FSRS ratings (Again=1, Hard=2, Good=3, Easy=4)
  };
}
