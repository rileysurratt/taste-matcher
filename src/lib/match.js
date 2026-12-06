// Compares 2 favorite lists 

// Titles that are on both lists
export function sharedTitles(listA, listB){
    const idsB = new Set(listB.map((item) => item.id));
    return listA.filter((item) => idsB.has(item.id));
}


// A starred top genre counts as much as 3 titles; an "also like" genre as much as 1
export const TOP_WEIGHT = 3;
export const ALSO_WEIGHT = 1;

// Count how often each genre shows up { scifi: 3, drama: 1 }
// plus the genres someone picked: { top: [...], also: [...] }
export function genreProfile(list, picked = {}){
    const { top = [], also = [] } = picked;
    const counts = {};

    for(const genre of top){
        counts[genre] = (counts[genre] ?? 0) + TOP_WEIGHT;
    }
    for(const genre of also){
        counts[genre] = (counts[genre] ?? 0) + ALSO_WEIGHT;
    }

    for(const item of list){
        for(const genre of item.genres){
            counts[genre] = (counts[genre] ?? 0) + 1;
        }
    }
    return counts;
}


// How alike 2 genre profiles are, from 0(nothing in common) to 1(same mix)
// consine similarity - compares mix of genres not totals
export function cosineSimilarity(profileA, profileB){
    const genres = new Set([...Object.keys(profileA), ...Object.keys(profileB)]);
    let dot = 0;
    let sizeA = 0;
    let sizeB = 0;

    for (const genre of genres){
        const a = profileA[genre] ?? 0;
        const b = profileB[genre] ?? 0;
        dot += a * b;
        sizeA += a * a;
        sizeB += b * b;
    }

    if(sizeA === 0 || sizeB === 0) return 0;
    return dot / (Math.sqrt(sizeA) * Math.sqrt(sizeB));
}

// Compatibility from 0 to 100 
// 40% = how many titles you share, 60% = how similar your genre taste is
// pickedA / pickedB = each person's picked genres { top, also } (optional)
export function compatibility(listA, listB, pickedA = {}, pickedB = {}){
    if(listA.length === 0 || listB.length === 0) return 0;

    const shared = sharedTitles(listA, listB).length;
    const titleOverlap = shared / Math.min(listA.length, listB.length);
    const genreMatch = cosineSimilarity(genreProfile(listA, pickedA), genreProfile(listB, pickedB));

    return Math.round(100 * (0.4 * titleOverlap + 0.6 * genreMatch));

}