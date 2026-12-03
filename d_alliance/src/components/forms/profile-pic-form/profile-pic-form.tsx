import './profile-pic-form.css'

import { useState, type SubmitEvent } from 'react'
import { useAuth } from '@/context/AuthContext'
import supabase from '@/lib/supabase-frontend'

const AVATARS = [
    'trunks',
    'ssj3',
    'piccolo',
    'vegito',
    'supervegito',
    'nameku',
    'frieza',
    'kidbuu',
    'cell',
    'gohanssj2',
    'gohanbeast',
    'majinvegeta',
    'gogeta4',
    'gogetablue',
    'vegetaevo',
    'rose',
    'zamasu',
    'gokuui',
    'jiren',
    'brolydbs',
];

type ChangePicProps = {
    currentPic: string;
    onClose: () => void;
    onUpdate: () => void;
}

type Msg = { type: 'error' | 'success'; text: string } | null;

export default function ChangePic({ currentPic, onClose, onUpdate}: ChangePicProps){
    const { user } = useAuth();
    const [selectedPic, setSelectedPic] = useState(currentPic);
    const [picMsg, setPicMsg] = useState<Msg>(null);

    async function handlePicSubmit(e: SubmitEvent<HTMLFormElement>){
        e.preventDefault();
        setPicMsg(null);
        
        if(!user) return;

        if(!AVATARS.includes(selectedPic)){
            setPicMsg({type: 'error', text: 'Please select an image from the list!'});
            return;
        }

        const { error } = await supabase
            .from('users')
            .update({profile_pic: selectedPic})
            .eq('id', user.id);

        if(error){
            console.error('Error updating profile picture: ');
            setPicMsg({type: 'error', text: 'Failed to udpate picture, please try again!'});
            return;
        }

        setPicMsg({type: 'success', text: 'Picture successfully updated!'});
        onUpdate();
    }

    return(
        <div className="modalOverlay">
            <div id="changePicForm" className="modalBox">
                <h1 id="changePicTitle" className="modalTitle">Change Picture</h1>
                <form onSubmit={handlePicSubmit}>
                    <div className="avatarGrid">
                        {AVATARS.map(pic => (
                            <button 
                                key = {pic}
                                type = "button"
                                className={pic === selectedPic ? "picOption selected" : "picOption"}
                                aria-label = {pic}
                                aria-pressed = {pic === selectedPic}
                                onClick={() => setSelectedPic(pic)}
                            >
                                <img src = {`/avatars/${pic}.png`} alt ="" loading = "lazy"/>
                            </button>
                        ))}
                    </div>

                    {picMsg && (
                        <p role = {picMsg.type === 'error' ? 'alert' : 'status'}
                        className= {picMsg.type === 'success' ? 'successMsg' : undefined}>
                            {picMsg.text}
                        </p>
                    )}

                    <div id="submitButton">
                        <button className="slantButton" type="submit"><span>Confirm</span></button>
                    </div>
                </form>

                <div className="modalButtons">
                    <button type="button" className="slantButton white" onClick={onClose} id="cancelButton"><span>Close</span></button>
                </div>
            </div>
        </div>
    )
}