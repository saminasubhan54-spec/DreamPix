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

  return { favourites, toggleFavourite, isFavourited, loaded: true };
}
