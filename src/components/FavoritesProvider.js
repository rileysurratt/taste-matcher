"use client";

import { createContext, useContext, useState } from "react";
import { MAX_TOP_GENRES } from "@/lib/genres";


// One shared Favorites list for entire app - any  component can call 
// useFavorites() and modify the list
const FavoritesContext = createContext(null);

export default function FavoritesProvider({ children }) {
    const [favorites, setFavorites] = useState([]);
    const [topGenres, setTopGenres] = useState([]); // up to 3, like ["scifi", "crime"]

    function isFavorite(id){
        return favorites.some((f) => f.id === id);
    }

    // add if not in list, remove if already in list
    function toggleFavorite(item){
        setFavorites((current) => 
        current.some((f) => f.id === item.id)
        ? current.filter((f) => f.id !== item.id)
        : [...current, item]);
    }

    function removeFavorite(id){
        setFavorites((current) => current.filter((f) => f.id !== id));
    }

    // pick or unpick a top genre; once 3 are picked, unpick one to choose another
    function toggleGenre(genre){
        setTopGenres((current) =>
        current.includes(genre)
        ? current.filter((g) => g !== genre)
        : current.length < MAX_TOP_GENRES ? [...current, genre] : current);
    }

    return (
        <FavoritesContext.Provider value={{ favorites, isFavorite, toggleFavorite, removeFavorite, topGenres, toggleGenre }}>
            {children}
        </FavoritesContext.Provider>
    );
}

export function useFavorites(){
    return useContext(FavoritesContext);
}

