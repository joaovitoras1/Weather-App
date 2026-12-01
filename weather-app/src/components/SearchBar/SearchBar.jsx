import { useEffect, useRef, useState } from 'react'

import iconSearch from '@/assets/icons/icon-search.svg'
import iconLoading from '@/assets/icons/icon-loading.svg'

import Dropdown from '@/components/UI/Dropdown/Dropdown'

import useClickOutside from '@/hooks/useClickOutside'

function SearchBar({searchByCity, selectSuggestion}) {

    const [search, setSearch] = useState('')
    const [suggestions, setSuggestions] = useState([])
    const [isSearching, setIsSearching] = useState(false)

    const tokenRef = useRef(0)
    const timerRef = useRef(null)

    async function fetchSuggestions(cityName) {
        const suggestionsResult = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=10&language=en&format=json`)
        
        if(!suggestionsResult.ok) {
            return []
        }
        const suggestionsList = await suggestionsResult.json()
        return suggestionsList
    }
    
    function handleSearchInput(inputValue) {
        setSearch(inputValue)
        tokenRef.current += 1
        if(!inputValue.trim().length) {
            setIsSearching(false)
            setSuggestions([])
            return
        }
        setIsSearching(true)
        setSuggestions([])
    }
    
    useEffect(() => {
        const timer = setTimeout(async () => {
            if(!search.trim().length) {
                setSuggestions([])
                return
            }

            const myToken = tokenRef.current

            try {
                const suggestionsList = await fetchSuggestions(search)
                if(myToken !== tokenRef.current) return

                if(suggestionsList.results) {
                    setSuggestions(suggestionsList.results)
                }
            } catch(error) {
                console.error('Failed to fetch suggestions', error.message)
            }
            finally {
                if(myToken === tokenRef.current) setIsSearching(false)
            }
        }, 500);

        timerRef.current = timer

        return () => {
            clearTimeout(timer)
        }
    }, [search])

    const onClose = () => {
        setIsSearching(false)
        setSuggestions([])
        tokenRef.current += 1
        clearTimeout(timerRef.current)
    }

    const { dropdownRef } = useClickOutside({
        open: isSearching || suggestions.length > 0,
        onClose
    })

    return (
        <div ref={dropdownRef} className="relative">
            <form onSubmit={(e) => {
                if(!search.trim().length) return
                e.preventDefault();
                searchByCity(search)
                onClose()
                }} className="flex justify-evenly items-center font-dm-sans pb-5">
                <div className="bg-Neutral-800 flex gap-2 px-3.5 py-2 rounded-md hover:bg-Neutral-600 focus-within:outline-Neutral-0 focus-within:outline-2 focus-within:outline-offset-2">
                    <img src={iconSearch} alt="Search-Icon" />
                    <input type="search" value={search} onChange={(e) => handleSearchInput(e.target.value)} placeholder="Search for a place..." className="text-Neutral-0 font-medium outline-hidden" />
                </div>
                <button type="submit" className="bg-Blue-500 text-Neutral-200 hover:bg-Blue-700 font-medium py-2 px-3 rounded-md cursor-pointer focus-visible:outline-Blue-500">Search</button>
            </form>
            <div role="status" className="sr-only">{isSearching ? "Search in progress" : ""}</div>
            {(isSearching || suggestions.length > 0) && (isSearching ? <Dropdown aria-hidden="true" className="w-58.5 p-2 top-10 left-2 text-Neutral-0 font-dm-sans font-medium text-sm flex items-center gap-2"><img src={iconLoading} alt="" className="size-4" />Search in progress</Dropdown> : 
                <Dropdown className="w-58.5 p-2 top-10 left-2"><ul>
                    {suggestions.map((suggestion) => {
                    return <li key={suggestion.id}>
                            <button onClick={() => {
                            selectSuggestion(suggestion)
                            setSuggestions([])}} className="text-Neutral-0 cursor-pointer px-2 py-1 w-full flex hover:bg-Neutral-600 rounded-sm focus-visible:outline-1">{suggestion.name}</button>
                        </li>
                })}</ul></Dropdown>
            )}
        </div>
    )
}

export default SearchBar