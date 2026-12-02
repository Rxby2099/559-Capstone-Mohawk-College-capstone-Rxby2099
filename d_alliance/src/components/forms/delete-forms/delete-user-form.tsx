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
            <div className = "deleteUserForm modalBox danger" role="dialog" aria-modal="true">
                <h3 className="modalTitle">Delete User?</h3>
                <p>Are you sure you want to delete the user <strong>{user.username}</strong>? This can't be undone.</p>
                {error && <p role = "alert">{error}</p>} 
                <div className="buttonOptions modalButtons">   
                    <button type = "button" className="slantButton white" onClick = {onClose}>
                        <span>Cancel</span>
                    </button>
                    <button type = "button" className="slantButton red" onClick={handleDelete} disabled = {saving}>
                        <span>Delete User</span>
                    </button>
                </div>
            </div>
        </div>
    )
}