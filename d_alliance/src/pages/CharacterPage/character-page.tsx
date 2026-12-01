import './character-page.css'
import { API_URL } from '@/lib/api';
import Header from '../../components/header-&-footer/header'
import Footer from '../../components/header-&-footer/footer'
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom';
import { type CharacterData } from '@/lib/character-form';
import { useAuth } from '@/context/AuthContext';

export default function CharacterPage() {
    const {id} = useParams();
    const [character, setCharacter] = useState<CharacterData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { isAdmin } = useAuth();

    useEffect(() => {
        let cancelled = false;

        async function loadCharacter() {
            setLoading(true)
            setError(null)
            try{
                const res = await fetch(`${API_URL}/api/character/${id}`);

                if(!res.ok){
                    throw new Error(res.status === 404 ? 'Character not found' : `Request failed (${res.status})`)
                }

                const json: CharacterData = await res.json();

                if(cancelled) return;
                setCharacter(json)
            }
            catch(err){
                if (!cancelled) setError(err instanceof Error ? err.message: 'Error loading charcter page')
            }
            finally{
                if(!cancelled){
                    setLoading(false);
                }
            }
        }

        loadCharacter()
        return function cleanup(){
            cancelled = true
        }
    }, [id])

    return(
        <>
            <Header/>
            <main className="characterPage">
                <Link to="/cards" className="halftoneButton backToCards"><span>‹ Back to cards</span></Link>

                {loading && <p className="pageStatus">Loading...</p>}
                {error && <p role="alert" className="pageStatus">{error}</p>}

                {character && (
                    <>
                        <section className="characterHero">
                            <div className="characterArtFrame">
                                <div className="characterArt artFocus" aria-hidden="true"></div>
                            </div>

                            <div className="characterInfo">
                                <div className="slantBanner"><span>{character.title}</span></div>

                                <div className="characterNamePanel">
                                    <h1 className="characterName">{character.name}</h1>
                                    <div className="characterTags">
                                        <span className={`typeTag type${character.type.toUpperCase()}`}>{character.type.toUpperCase()}</span>
                                        <span className="characterClassTag">{character.class.toUpperCase()}</span>
                                        {isAdmin && (
                                            <Link to={`/admin/characters/${character.id}/edit`} className="editCharacterLink">Edit Character</Link>
                                        )}
                                    </div>
                                </div>

                                <div className="statsPanel">
                                    <h2>Stats</h2>
                                    <div className="statsScroll">
                                        <table className="statsTable">
                                            <thead>
                                                <tr><td></td><th scope="col">HP</th><th scope="col">ATK</th><th scope="col">DEF</th></tr>
                                            </thead>
                                            <tbody>
                                                <tr>
                                                    <th scope="row">55%</th>
                                                    <td>{character.stats.fiftyFive.hp}</td>
                                                    <td>{character.stats.fiftyFive.atk}</td>
                                                    <td>{character.stats.fiftyFive.def}</td>
                                                </tr>
                                                <tr className="rainbowRow">
                                                    <th scope="row">Rainbow</th>
                                                    <td>{character.stats.rainbow.hp}</td>
                                                    <td>{character.stats.rainbow.atk}</td>
                                                    <td>{character.stats.rainbow.def}</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <div className="skillPanels">
                            <article className="skillPanel">
                                <div className="skillHeading"><h2>Leader Skill</h2></div>
                                <div className="skillBody"><p>{character.leaderSkill}</p></div>
                            </article>

                            {character.supers.map((s, i) => (
                                <article key={i} className="skillPanel">
                                    <div className="skillHeading">
                                        <h2>Super Attack</h2>
                                        <span className="kiTag">{s.kiNeeded} Ki</span>
                                    </div>
                                    <div className="skillBody">
                                        <h3>{s.name}</h3>
                                        <p>{s.description}</p>
                                    </div>
                                </article>
                            ))}

                            {character.passive && (
                                <article className="skillPanel">
                                    <div className="skillHeading"><h2>Passive Skill</h2></div>
                                    <div className="skillBody">
                                        <h3>{character.passive.name}</h3>
                                        <p>{character.passive.description}</p>
                                    </div>
                                </article>
                            )}
                        </div>
                    </>
                )}
            </main>
            <Footer/>
        </>
    )
}