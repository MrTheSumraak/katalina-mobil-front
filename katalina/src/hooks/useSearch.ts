"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDebouncedValue } from "./useDebouncedValue";
import { searchUsers } from "@/lib/api/search/search";

export function useSearch() {
    const [query, setQuery] = useState("");
    const debouncedQuery = useDebouncedValue(query, 300);

    const searchQuery = useQuery({
        queryKey: ["userSearch", debouncedQuery],
        queryFn: () => searchUsers(debouncedQuery),
        enabled: debouncedQuery.trim().length > 0,
        staleTime: 30 * 1000,
    });

    return {
        query,
        setQuery,
        results: searchQuery.data ?? [],
        isLoading: searchQuery.isLoading,
        error: searchQuery.error instanceof Error ? searchQuery.error.message : null,
    };
}