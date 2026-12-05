import "./delete-forms.css"
import "../edit-profile-form/edit-profile-form.css"

import supabase from "@/lib/supabase-frontend";
import {useState} from "react";
import type { Team } from "@/lib/teams";

type DeleteTeamProps = {
    team: Team;
    onClose: () => void;
    onChanged: () => Promise<void>; 
};

export default function DeleteTeam({ team, onClose, onChanged }: DeleteTeamProps){
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    async function handleDelete(){
        setSaving(true);
        setError('');

        const { error: deleteError} = await supabase
            .from('teams')
            .delete()
            .eq("id", team.id)
            
        setSaving(false);

        if(deleteError){
            console.error('Error deleting team: ', deleteError);
            setError('Could not delete that team, please try again!')
            return;
        }

        await onChanged();
        onClose();
    }

    return(
        <div className="modalOverlay">
            <div className = "deleteTeamForm modalBox danger" role="dialog" aria-modal="true">
                <h3 className="modalTitle">Delete Team?</h3>
                <p>Are you sure you want to delete the team <strong>{team.name}</strong>? This can't be undone.</p>
                {error && <p role = "alert">{error}</p>} 
                <div className="buttonOptions modalButtons">   
                    <button type = "button" className="slantButton white" onClick = {onClose}>
                        <span>Cancel</span>
                    </button>
                    <button type = "button" className="slantButton red" onClick={handleDelete} disabled = {saving}>
                        <span>Delete Team</span>
                    </button>
                </div>
            </div> 
        </div>
    )
}