import "./delete-forms.css"
import "../edit-profile-form/edit-profile-form.css"

import {useState} from "react";
import { API_URL } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

type DeleteTeamProps = {
    user: { id: string; username: string };
    onClose: () => void;
    onChanged: () => Promise<void>; 
};

export default function DeleteUser({ user, onClose, onChanged }: DeleteTeamProps){
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const { session } = useAuth();

    async function handleDelete(){
        setSaving(true);
        setError('');

        const res = await fetch(`${API_URL}/api/users/${user.id}`, {
            method: 'DELETE',
            headers: {Authorization: `Bearer ${session?.access_token}`}
        })
            
        setSaving(false);

        if(!res.ok){
            const body = await res.json().catch(() => null);
            setError(body?.message ?? 'Could not delete that user, please try again!');
            return;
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