import { useState, useEffect } from "react";

/**
 * Custom hook to track whether the current viewport matches mobile screen dimensions.
 * @param {number} breakpoint - The max-width pixel threshold (defaults to 768px for Tailwind 'md').
 * @returns {boolean} isMobile
 */

export default function useMobile(breakpoint = 768){
    const [isMobile, setIsMobile] = useState(false)

    useEffect(()=>{
        const handleWindowResize = ()=>{
          setIsMobile(window.innerWidth < breakpoint)
        }

        handleWindowResize()
        window.addEventListener('resize', handleWindowResize)

        return ()=> window.removeEventListener('resize', handleWindowResize)
  }, [breakpoint])
  return isMobile
}