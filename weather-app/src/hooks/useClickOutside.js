import { useEffect, useRef } from "react";

export default function useClickOutside({open, onClose}) {
    const dropdownRef = useRef(null)
    const buttonFocusRef = useRef(null)

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) onClose()
        }

        function handleKeyDown(event) {
            if (event.key === "Escape") {
                onClose()
                event.preventDefault()
                buttonFocusRef.current?.focus()
            }
        }

        if (open) {
            document.addEventListener('pointerdown', handleClickOutside);
            document.addEventListener('keydown', handleKeyDown)
        }

        return () => {
            document.removeEventListener('pointerdown', handleClickOutside)
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [open, onClose])
    
    return { dropdownRef, buttonFocusRef }
}