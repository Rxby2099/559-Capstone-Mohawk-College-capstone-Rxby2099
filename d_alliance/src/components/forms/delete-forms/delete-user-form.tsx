import "./delete-forms.css"
import "../edit-profile-form/edit-profile-form.css"

import supabase from "@/lib/supabase-frontend";
import {useState} from "react";

type DeleteTeamProps = {
    user: { id: string; username: string };
    onClose: () => void;
    onChanged: () => Promise<void>; 
};

export default function DeleteUser({ user, onClose, onChanged }: DeleteTeamProps){
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    async function handleDelete(){
        setSaving(true);
        setError('');

        const { error: deleteError} = await supabase
            .from('users')
            .delete()
            .eq("id", user.id)
            
        setSaving(false);

        if(deleteError){
            console.error('Error deleting user: ', deleteError);
            setError('Could not delete that user, please try again!')
        }

        await onChanged();
        onClose();
    }

    return(
        <div className="modalOverlay">
            <div className = "deleteUserForm">
                <h3>Are you sure you want to delete this User?</h3>
                {error && <p role = "alert">{error}</p>} 
                <div className="buttonOptions">   
                    <button type = "button" onClick={handleDelete} disabled = {saving}>
                        Delete User
                    </button>
                    <button type = "button" onClick = {onClose}>
                        Cancel
                    </button>
                </div>
            </div>
            
        </div>
    )
}