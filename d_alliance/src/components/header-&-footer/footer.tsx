import "./footer.css"

/**
 * This page returns the footer which contains the navbar to navigate through the different pages
 * accross the website, to be displayed on all pages.
 * @returns The footer to be used across all pages in Dokkan Alliance
 */
export default function Footer(){
    return(
        <footer>
            <div id = "footerContainer">
                <div className="footerLogo">
                    <span className="footerLogoMain">D-ALLIANCE</span>
                    <span className="footerLogoSub">DOKKAN WIKI</span>
                </div>
            </div>
            <p className="footerCredit">
                Fan site, not affiliated with Bandai Namco. Dragon Ball © Bird Studio/Shueisha, Toei Animation.
            </p>
        </footer>
    )
}
