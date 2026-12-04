import { Star } from 'lucide-react';

const StarRating = ({ rating = 0, interactive = false, onChange, size = 'sm' }) => {
  const iconSize = size === 'lg' ? 'h-6 w-6' : size === 'md' ? 'h-5 w-5' : 'h-4 w-4';

  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`Rating: ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating);
        if (interactive) {
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange?.(star)}
              className="rounded p-0.5 transition hover:scale-110 focus:outline-none"
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            >
              <Star
                className={`${iconSize} ${
                  star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                }`}
              />
            </button>
          );
        }

        return (
          <Star
            key={star}
            className={`${iconSize} ${filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
          />
        );
      })}
    </div>
  );
};

export default StarRating;
