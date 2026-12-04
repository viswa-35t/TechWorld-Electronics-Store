import { createContext, useContext, useEffect, useState } from 'react';
import { useToast } from './ToastContext';

const CompareContext = createContext(null);
const COMPARE_KEY = 'techworld_compare_products';

export const CompareProvider = ({ children }) => {
  const { showToast } = useToast();
  const [compareItems, setCompareItems] = useState(() => {
    try {
      const saved = localStorage.getItem(COMPARE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(COMPARE_KEY, JSON.stringify(compareItems));
  }, [compareItems]);

  const isInCompare = (productId) => compareItems.some((p) => p._id === productId);

  const addToCompare = (product) => {
    if (!product?._id) return false;

    if (isInCompare(product._id)) {
      showToast(`${product.name} is already in your comparison list`, 'info');
      return false;
    }

    if (compareItems.length >= 4) {
      showToast('You can compare up to 4 products at a time. Remove one first.', 'error');
      return false;
    }

    setCompareItems((prev) => [...prev, product]);
    showToast(`${product.name} added to comparison`, 'success');
    return true;
  };

  const removeFromCompare = (productId) => {
    setCompareItems((prev) => prev.filter((p) => p._id !== productId));
  };

  const toggleCompare = (product) => {
    if (isInCompare(product._id)) {
      removeFromCompare(product._id);
      showToast(`${product.name} removed from comparison`, 'info');
    } else {
      addToCompare(product);
    }
  };

  const clearCompare = () => {
    setCompareItems([]);
  };

  return (
    <CompareContext.Provider
      value={{
        compareItems,
        compareCount: compareItems.length,
        isInCompare,
        addToCompare,
        removeFromCompare,
        toggleCompare,
        clearCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
};

export const useCompare = () => {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used within CompareProvider');
  return ctx;
};
