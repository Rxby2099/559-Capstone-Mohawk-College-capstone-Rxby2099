import "../login-registration-form/log-reg-form.css"
import "./edit-profile-form.css"

import { useState } from "react";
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
    
    /**
     * Handles the submission of the edit profile form. Will update
     * the current user's username in the 'users' table to the value 
     * the user enters which is held in the newUsername state
     * 
     * TODO:
     * - add password changing
     * - add error handling so usernames and passwords still follow 
     * original registeration rules
     * 
     * @param e The event trigger which submits the edit profile form
     */
    async function handleUserSubmit(e: React.FormEvent){
        e.preventDefault();
        setUsernameMsg(null);

        if (!user) return;
        
        const name = newUsername.trim();
        if(name.length < 3 || name.length > 20){
            setUsernameMsg({type: 'error', text: 'Username must be 3-20 characters'});
            return;
        }

        const { data: taken, error: checkError } = await supabase
            .from('users')
            .select('id')
            .like('username', name)
            .neq('id', user.id)
            .limit(1);
        
        if(checkError) {
            setUsernameMsg({type: 'error', text: 'Could not check the username, please try again!'})
            return;
        }

        if(taken.length > 0){
            setUsernameMsg({type: 'error', text: 'Username already taken, please try a different one!'})
            return;
        }

        const { error } = await supabase
            .from('users')
            .update({username: name})
            .eq('id', user.id);
        
        if(error){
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
            <div id = "editProfileForm">
                <form onSubmit={handleUserSubmit}>
                    <div>
                        <h1 className = "titleText">Change Username</h1>
                    </div>

                    <div id = "usernameSection">
                        <label htmlFor ="username">New Username:</label>
                        <input 
                            type = "text" 
                            id = "username" 
                            name = "username" 
                            minLength={3}
                            maxLength={20}
                            autoComplete = "Enter Username" 
                            placeholder="Enter Username" 
                            spellCheck = "false" 
                            value={newUsername}
                            onChange={(e) => setNewUsername(e.target.value)}
                        />
                        {usernameMsg && (
                            <p role={usernameMsg.type === 'error' ? 'alert' : 'status'}
                            className={usernameMsg.type === 'success' ? 'successMsg' : undefined}>
                                {usernameMsg.text}
                            </p>
                        )}
                    </div>
                    <br></br>
                    <div id = "submitButton">
                        <button id = "submitButton" title = "subBtn" type="submit">Confirm</button>
                    </div>
                    
                </form>

                <form onSubmit={handlePasswordSubmit}>
                    <div>
                        <h1 className = "titleText">Change Password</h1>
                    </div>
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
                                    autoComplete = "Enter Old Password" 
                                    placeholder="Enter Old Password"  
                                    value={oldPass}   
                                    onChange={(e) => setOldPass(e.target.value)}         
                                />
                                <button id = "passwordToggle" type="button" onClick={() => setShowOldPassword(!showOldPassword)}>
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
                                    autoComplete = "Enter Password" 
                                    placeholder="Enter Password"  
                                    value={newPass1}   
                                    onChange={(e) => setNewPass1(e.target.value)}         
                                />
                                <button id = "passwordToggle" type="button" onClick={() => setShowPassword(!showPassword)}>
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
                                    autoComplete = "Re-Enter Password" 
                                    placeholder="Re-Enter Password"
                                    value={newPass2}
                                    onChange={(e) => setNewPass2(e.target.value)}
                                />
                                {passMsg && (
                                    <p role={passMsg.type === 'error' ? 'alert' : 'status'}
                                    className={passMsg.type === 'success' ? 'successMsg' : undefined}>
                                        {passMsg.text}
                                    </p>
                                )}
                                <button id = "passwordToggle" type="button" onClick={() => setShowPassword2(!showPassword2)}>
                                    {showPassword2 ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                    </div>
                    <div id = "submitButton">
                        <button id = "submitButton" title = "subBtn" type="submit">Confirm</button>
                    </div>
                    <button type="button" onClick={onClose} id="cancelButton">Cancel</button>
                </form>
            </div>
        </div>
    )
}