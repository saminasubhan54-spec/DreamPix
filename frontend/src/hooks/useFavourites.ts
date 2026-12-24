import { useState, useCallback } from 'react';
import { appStorage } from '../utils/storage';

export function useFavourites() {
  const [favourites, setFavourites] = useState<number[]>(() =>
    appStorage.getFavouritesSync()
  );

  const toggleFavourite = useCallback(
    async (id: number) => {
      const isFav = favourites.includes(id);
      if (isFav) {
        setFavourites((prev) => prev.filter((f) => f !== id));
        await appStorage.removeFavourite(id);
      } else {
        setFavourites((prev) => [...prev, id]);
        await appStorage.addFavourite(id);
      }
      return !isFav;
    },
    [favourites]
  );

  const isFavourited = useCallback(
    (id: number) => favourites.includes(id),
    [favourites]
  );

  const removeFavourite = useCallback(
    async (id: number) => {
      setFavourites((prev) => prev.filter((f) => f !== id));
      await appStorage.removeFavourite(id);
    },
    []
  );

  const removeFavourites = useCallback(
    async (ids: number[]) => {
      if (ids.length === 0) return;
      const idsSet = new Set(ids);
      setFavourites((prev) => prev.filter((f) => !idsSet.has(f)));
      for (const id of ids) {
        await appStorage.removeFavourite(id);
      }
    },
    []
  );

  return { favourites, toggleFavourite, isFavourited, removeFavourite, removeFavourites, loaded: true };
}
