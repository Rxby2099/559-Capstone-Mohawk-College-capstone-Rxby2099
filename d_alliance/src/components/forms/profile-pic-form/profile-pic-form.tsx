import './profile-pic-form.css'

import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import supabase from '@/lib/supabase-frontend'

export const AVATARS = [
    'trunks',
    'gokussj3',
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
    'gokublackrose',
    'zamasu',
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

    return(
        <div className="modalOverlay">
            <div className="modalBox">
                <h1 className="modalTitle">Change Picture</h1>
                <form>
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
                        className= {picMsg.type === 'success' ? 'success<sg' : undefined}>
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