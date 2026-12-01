import "./header.css"
import {Link, NavLink} from "react-router-dom"
import { useAuth } from "@/context/AuthContext";
 
/**
 * This page returns the header which contains the navbar to navigate through the different pages
 * accross the website, to be displayed on all pages except log in.
 * @returns The header to be used across all pages in Dokkan Alliance except log in.
 */
export default function Header(){
    const { isAdmin } = useAuth();

    return(
        <header className="siteHeader">
            <svg className="headerPaint" viewBox="0 0 1280 230" preserveAspectRatio="none" aria-hidden="true">
                <filter id="headerPaintFilter">
                    <feTurbulence type="fractalNoise" baseFrequency="0.02 0.09" numOctaves={3} seed={9} />
                    <feDisplacementMap in="SourceGraphic" scale={40} />
                </filter>
                <g filter="url(#headerPaintFilter)">
                    <path d="M330 -20 L950 250" stroke="#3a8ee6" strokeWidth={95} />
                    <path d="M250 -20 L830 250" stroke="#7fd6ff" strokeWidth={22} />
                    <path d="M330 250 L950 -20" stroke="#ff8a1e" strokeWidth={95} />
                    <path d="M450 250 L1030 -20" stroke="#ffc21e" strokeWidth={22} />
                </g>
            </svg>

            <Link to="/dashboard" className="headerLogo" aria-label="D-Alliance home">
                <span className="logoMain">D-ALLIANCE</span>
                <span className="logoSub">DOKKAN WIKI</span>
            </Link>

            <nav className="headerNav" aria-label="Main">
                <ul>
                    <li><NavLink to="/dashboard">Home</NavLink></li>
                    <li><NavLink to="/cards">Cards</NavLink></li>
                    <li><NavLink to="/teams">Teams</NavLink></li>
                    {isAdmin && <li><NavLink to="/users">Users</NavLink></li>}
                    <li className="profileTab"><NavLink to="/profile">Profile</NavLink></li>
                </ul>
            </nav>
        </header>
    )
}
