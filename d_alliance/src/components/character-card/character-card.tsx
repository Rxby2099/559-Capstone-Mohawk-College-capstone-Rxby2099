import './character-card.css'
import { Link } from 'react-router-dom'

type CharacterCardProps = {
    id: number;
    name: string;
    title: string;
    size?: 'normal' | 'mini';
    rarity?: string;
    type?: string;
    cardClass?: string;
}

const ART_PATTERNS = ['artTone', 'artFocus', 'artSpeed'];

export default function CharacterCard({ id, name, title, size = 'normal', rarity, type, cardClass }: CharacterCardProps){
    const pattern = ART_PATTERNS[id % ART_PATTERNS.length];
    const sizeClass = size === 'mini' ? 'charCard charCardMini' : 'charCard';

    return(
        <Link to={`/characters/${id}`} className={sizeClass}>
            <div className={`charCardArt ${pattern}`} aria-hidden="true"></div>
            <span className="charCardTitle">{title}</span>
            <span className="charCardName">{name}</span>
            {(rarity || type || cardClass) && (
                <span className="charCardTags">
                    {rarity && <span className={`rarityTag rarity${rarity.toUpperCase()}`}>{rarity.toUpperCase()}</span>}
                    {type && <span className={`typeTag type${type.toUpperCase()}`}>{type.toUpperCase()}</span>}
                    {cardClass && <span className="classTag">{cardClass.toUpperCase()}</span>}
                </span>
            )}
        </Link>
    )
}