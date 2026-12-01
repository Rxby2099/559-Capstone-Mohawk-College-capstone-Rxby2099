import './landing-page.css'
import { useEffect, useState } from 'react'
import { API_URL } from '@/lib/api';

import { type Card } from '../CardsPage/cards-page';
import Header from '@/components/header-&-footer/header'
import Footer from '@/components/header-&-footer/footer'
import CharacterCard from '@/components/character-card/character-card';
import { Link } from 'react-router-dom';
import PaintTitle from '@/components/paint-title/paint-title';

const QUICK_LINKS = [
    { to: '/cards',   title: 'View Cards',        text: 'Browse a catalogue of all the different cards in the game.' },
    { to: '/teams',   title: 'Build Teams',       text: 'Assemble a team of your strongest cards.' },
    { to: '/profile', title: 'Edit Your Profile', text: 'View your account data and your saved teams.' },
];

/**
 * The dasaboard of Dokkan alliance where the user will be greeted with:
 * information on the website and what is to be expected of it
 * TO BE ADDED:
 * display of recently added characters, currently showing as an array of character 
 * slots with a goku placeholder.
 * @returns The landing page/dashboard of Dokkan Alliance
 */
export default function LandingPage() {
    const [cards, setCards] = useState<Card[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState <string | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function loadCards(){
            setLoading(true);
            setError(null);

            try{
                const res = await fetch(`${API_URL}/api/cards/recent`);
                if(!res.ok){
                    throw new Error(`Request failed (${res.status})`)
                }

                const json: Card[] = await res.json();
                if(cancelled) return;

                setCards(json);
            }
            catch(err){
                if(!cancelled){
                    setError(err instanceof Error ? err.message : 'Something went wrong');
                }
            }
            finally{
                if(!cancelled){
                    setLoading(false);
                }
            }
        }

        loadCards();
        return () => { cancelled = true };
    }, []);

    return(
        <>
            <Header />
            <main className="landingPage">
                <section className="welcomeSection">
                    <span className="welcomeLabel">Welcome to Dokkan Alliance!</span>
                    <h1 className="welcomeTitle">Build the <span>ultimate</span> team.</h1>
                    <p>
                        Discover the ultimate Dragon Ball Z Dokkan Battle experience. Build your perfect team,
                        explore powerful characters, and discover new strategic combinations to dominate the battlefield.
                    </p>
                </section>

                <nav className="quickLinks" aria-label="Quick links">
                    {QUICK_LINKS.map(link => (
                        <Link key={link.to} to={link.to} className="halftoneButton quickLink">
                            <span>
                                <strong>{link.title}</strong>
                                <small>{link.text}</small>
                            </span>
                            <span aria-hidden="true">›</span>
                        </Link>
                    ))}
                </nav>

                <section className="recentUnitsSection">
                    <PaintTitle text="New" as="h2" />
                    <div className="recentUnitsContent">
                        <div className="recentUnitsHeader">
                            <div className="slantBanner"><span>Recent Units</span></div>
                            <Link to="/cards" className="seeAllLink">See all cards ›</Link>
                        </div>

                        {loading && <p className="pageStatus">Loading...</p>}
                        {error && <p role="alert" className="pageStatus">{error}</p>}

                        <div className="recents">
                            {cards.map(card => (
                                <CharacterCard key={card.id} id={card.id} name={card.name} title={card.title} />
                            ))}
                        </div>
                    </div>
                </section>

                <section className="aboutSection">
                    <h2>What is Dokkan Alliance?</h2>
                    <p>
                        Dokkan Alliance provides you all the tools you'll need to create the ideal team for yourself.
                        Allowing you to browse all the characters in the game, as well as assemble teams of said characters.
                    </p>
                </section>
            </main>
            <Footer />
        </>
    )}