import "../login-registration-form/log-reg-form.css"
import "./edit-profile-form.css"

import { useState, type SubmitEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import supabase from "@/lib/supabase-frontend";
import { Eye, EyeOff } from "lucide-react"

type EditProfileProps = {
    onClose: () => void;
    onUpdate: () => void;
}

type Msg = { type: 'error' | 'success'; text: string } | null;

export default function EditProfile({ onClose, onUpdate }: EditProfileProps){

    const { user } = useAuth();
    const [newUsername, setNewUsername] = useState('');
    const [newPass1, setNewPass1] = useState('');
    const [newPass2, setNewPass2] = useState('');
    const [oldPass, setOldPass] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showPassword2, setShowPassword2] = useState(false);
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [usernameMsg, setUsernameMsg] = useState<Msg | null>(null);
    const [passMsg, setPassMsg] = useState<Msg | null>(null);

    const digit = /[0-9]/
    const uppercase = /[A-Z]/
    const lowercase = /[a-z]/
    const nonAlphanumeric = /[^0-9A-Za-z]/
    
    async function handleUserSubmit(e: SubmitEvent<HTMLFormElement>){
        e.preventDefault();
        setUsernameMsg(null);

        if (!user) return;
        
        const name = newUsername.trim();
        if(name.length < 3 || name.length > 20){
            setUsernameMsg({type: 'error', text: 'Username must be 3-20 characters'});
            return;
        }

        const { error } = await supabase
            .from('users')
            .update({username: name})
            .eq('id', user.id);
        
        if(error){
            if(error.code === '23505'){
                setUsernameMsg({type: 'error', text: 'Username already taken, please try a different one!'});
                return;
            }
            console.error('Error updating username: ', error);
            setUsernameMsg({ type: 'error', text: 'Failed to update username, please try again!'});
            return;
        }

        setUsernameMsg({type: 'success', text: 'Username succesfully updated!'});
        setNewUsername('');
        onUpdate();
    }

    async function handlePasswordSubmit(e: React.FormEvent){
        e.preventDefault();
        setPassMsg(null);

        if(!user?.email) return;

        if(!digit.test(newPass1) ||
            !uppercase.test(newPass1) ||
            !lowercase.test(newPass1) ||
            !nonAlphanumeric.test(newPass1) ||
            newPass1.length < 8 ||
            newPass1.length > 64) 
            {
                setPassMsg({ type: 'error', text: 'Password must contain 1: uppercase letter, lowercase letter, number and symbol!' });
                return;
        }

        if(newPass1 !== newPass2){
            setPassMsg({ type: 'error', text: 'Passwords must match!' });
            return;
        }

        if(newPass1 === oldPass){
            setPassMsg({ type: 'error', text: 'New password must be different from the old one!' });
            return;
        }

        const {error: signInError } = await supabase.auth.signInWithPassword({
            email: user.email,
            password: oldPass
        });

        if(signInError){
            setPassMsg({ type: 'error', text: 'Old password incorrect!'});
            return;
        }

        const { error } = await supabase.auth.updateUser({
            password: newPass1
        });
        if(error){
            console.error('Error updating password: ', error);
            setPassMsg({ type: 'error', text: 'Error updating password!'});
            return;
        }

        setPassMsg({type: 'success', text: 'Password successfully updated!'});
        setOldPass('');
        setNewPass1('');
        setNewPass2('');
    }

    return (
        <div className="modalOverlay">
           <div id = "editProfileForm" className="modalBox" role="dialog" aria-modal="true">
                <h1 className="modalTitle">Edit Profile</h1>

                <div className="profileForms">
                    <form onSubmit={handleUserSubmit}>
                        <h2 className="profileFormTitle">Change Username</h2>

                        <div id = "usernameSection">
                            <label htmlFor ="username">New Username:</label>
                            <input 
                                type = "text" 
                                id = "username" 
                                name = "username" 
                                minLength={3}
                                maxLength={20}
                                autoComplete = "username" 
                                placeholder="Enter Username" 
                                spellCheck = "false" 
                                value={newUsername}
                                onChange={(e) => setNewUsername(e.target.value)}
                            />
                        </div>
                        {usernameMsg && (
                            <p role={usernameMsg.type === 'error' ? 'alert' : 'status'}
                            className={usernameMsg.type === 'success' ? 'successMsg' : undefined}>
                                {usernameMsg.text}
                            </p>
                        )}
                        <div id = "submitButton">
                            <button id = "submitButton" className = "slantButton" title = "subBtn" type="submit"><span>Confirm</span></button>
                        </div>
                    </form>

                    <form onSubmit={handlePasswordSubmit}>
                        <h2 className = "profileFormTitle">Change Password</h2>
                        <div id = "passwordSection">
                            <div>
                                <label htmlFor = "oldPassword">Old Password:</label>
                                <div id = "passwordAndEye">
                                    <input 
                                        type={showOldPassword ? "text" : "password"}
                                        id = "oldPassword" 
                                        name = "oldPassword" 
                                        minLength={8}
                                        maxLength={64}
                                        autoComplete = "current-password" 
                                        placeholder="Enter Old Password"  
                                        value={oldPass}   
                                        onChange={(e) => setOldPass(e.target.value)}         
                                    />
                                    <button id = "passwordToggle" type="button" aria-label={showOldPassword ? "Hide password" : "Show password"} onClick={() => setShowOldPassword(!showOldPassword)}>
                                        {showOldPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label htmlFor = "password1">New Password:</label>
                                <div id = "passwordAndEye">
                                    <input 
                                        type={showPassword ? "text" : "password"}
                                        id = "password1" 
                                        name = "password1" 
                                        minLength={8}
                                        maxLength={64}
                                        autoComplete = "new-password" 
                                        placeholder="Enter Password"  
                                        value={newPass1}   
                                        onChange={(e) => setNewPass1(e.target.value)}         
                                    />
                                    <button id = "passwordToggle" type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label htmlFor = "password2">Re-Enter New Password:</label>
                                <div id = "passwordAndEye">
                                    <input 
                                        type={showPassword2 ? "text" : "password"}
                                        id = "password2" 
                                        name = "password2" 
                                        minLength={8}
                                        maxLength={64}
                                        autoComplete = "new-password" 
                                        placeholder="Re-Enter Password"
                                        value={newPass2}
                                        onChange={(e) => setNewPass2(e.target.value)}
                                    />
                                    <button id = "passwordToggle" type="button" aria-label={showPassword2 ? "Hide password" : "Show password"} onClick={() => setShowPassword2(!showPassword2)}>
                                        {showPassword2 ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>
                        </div>
                        {passMsg && (
                            <p role={passMsg.type === 'error' ? 'alert' : 'status'}
                            className={passMsg.type === 'success' ? 'successMsg' : undefined}>
                                {passMsg.text}
                            </p>
                        )}
                        <div id = "submitButton">
                            <button id = "submitButton" className="slantButton" title = "subBtn" type="submit"><span>Confirm</span></button>
                        </div>
                    </form>
                </div>
                <div className="modalButtons">
                    <button type="button" className="slantButton white" onClick={onClose} id="cancelButton"><span>Close</span></button>
                </div>
            </div>
        </div>
    )
}