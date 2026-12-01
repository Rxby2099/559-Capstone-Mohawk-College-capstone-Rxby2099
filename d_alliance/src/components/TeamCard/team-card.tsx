import './team-card.css'
import { Link } from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'
import CharacterCard from '@/components/character-card/character-card';

// To be added to as external db is connected to
type TeamMember = {
    id: number,
    name: string,
    title: string;
}

type TeamCardProps = {
    name: string;
    members?: (TeamMember | null)[];
    onEdit?: () => void;
    onDelete?: () => void;
}

const TEAM_SIZE = 6;

export default function TeamCard({name, members = [], onEdit, onDelete }: TeamCardProps) {
    return(
        <>
            <div className='teamCardWrapper'>
                <div className='teamCard'>
                    <h3>{name}</h3>
                    <button type='button' aria-label ='Edit team' onClick={onEdit}><Pencil size={16} /></button>
                    <button type='button' aria-label = 'Delete team' onClick={onDelete}><Trash2 size={16} /></button>
                </div>
                <div className='teamArray'>
                    {Array.from({ 
                        length: TEAM_SIZE }).map((_, i) =>  {
                            const member = members[i];
                            return member ? (
                                <CharacterCard key={member.id} id={member.id} name={member.name} title={member.title} size="mini" />
                            ) : (
                                <div key={`empty-${i}`} className="emptyTeamSlot">
                                    <span aria-hidden="true">+</span>
                                    Empty Slot
                                </div>
                            );
                        }
                        )}
                </div>
            </div>
        </>
    )
}