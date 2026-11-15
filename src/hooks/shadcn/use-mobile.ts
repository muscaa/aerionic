import * as React from "react"

const MOBILE_BREAKPOINT = 768
const QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

// shadcn ships this with useState + useEffect; useSyncExternalStore reads the
// media query directly and avoids the extra render (and the React 19 lint error).
function subscribe(onChange: () => void) {
    const mql = window.matchMedia(QUERY)
    mql.addEventListener("change", onChange)
    return () => mql.removeEventListener("change", onChange)
}

export function useIsMobile() {
    return React.useSyncExternalStore(
        subscribe,
        () => window.matchMedia(QUERY).matches,
        // the server can't know the width; render the desktop sidebar first
        () => false
    )
}
