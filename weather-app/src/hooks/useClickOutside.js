import { useEffect, useRef } from "react";

export default function useClickOutside({open, onClose}) {
    const dropdownRef = useRef(null)

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) onClose()
        }

        if (open) {
            document.addEventListener('pointerdown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('pointerdown', handleClickOutside)
        }
    }, [open, onClose])
    
    return { dropdownRef }
}