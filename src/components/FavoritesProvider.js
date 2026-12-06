"use client";

import { createContext, useContext, useState } from "react";
import { MAX_TOP_GENRES } from "@/lib/genres";


// One shared Favorites list for entire app - any  component can call
// useFavorites() and modify the list
const FavoritesContext = createContext(null);

export default function FavoritesProvider({ children }) {
    const [favorites, setFavorites] = useState([]);
    // genres you picked: top = starred (up to 3), also = every other genre you like
    const [genres, setGenres] = useState({ top: [], also: [] });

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

    // pick a genre (as "also like"), or unpick it completely if it's already picked
    function toggleGenre(genre){
        setGenres(({ top, also }) =>
        top.includes(genre) || also.includes(genre)
        ? { top: top.filter((g) => g !== genre), also: also.filter((g) => g !== genre) }
        : { top, also: [...also, genre] });
    }

    // star or unstar a picked genre; once 3 are starred, unstar one to star another
    function toggleTopGenre(genre){
        setGenres(({ top, also }) => {
            if (top.includes(genre)) {
                return { top: top.filter((g) => g !== genre), also: [...also, genre] };
            }
            if (top.length >= MAX_TOP_GENRES) return { top, also };
            return { top: [...top, genre], also: also.filter((g) => g !== genre) };
        });
    }

    return (
        <FavoritesContext.Provider value={{ favorites, isFavorite, toggleFavorite, removeFavorite, genres, toggleGenre, toggleTopGenre }}>
            {children}
        </FavoritesContext.Provider>
    );
}

export function useFavorites(){
    return useContext(FavoritesContext);
}
