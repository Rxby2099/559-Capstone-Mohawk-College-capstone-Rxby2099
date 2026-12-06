import "./log-reg-form.css"
import { useState, type SubmitEvent } from "react"
import { Eye, EyeOff } from "lucide-react"
import supabase from '@/lib/supabase-frontend'
import { API_URL } from '@/lib/api';

/**
 * The function to export the registration form to be used on the LoginPage.
 * 
 * @returns The HTML for the registration form to be used on the LoginPage.
 */
export default function RegistrationForm() {

    const [registrationData, setRegistrationData] = useState({ email: '', username: '', password: ''});
    const [showPassword, setShowPassword] = useState(false);
    const [showPassword2, setShowPassword2] = useState(false);
    const [password2, setPassword2] = useState('');
    const [missingFields, setMissingFields] = useState('');
    const [noMatch, setNoMatch] = useState('');
    const [usernameToken, setUsernameToken] = useState('');
    const [emailToken, setEmailToken] = useState('');

    
    //Password Validation constants
    const digit = /[0-9]/
    const uppercase = /[A-Z]/
    const lowercase = /[a-z]/
    const nonAlphanumeric = /[^0-9A-Za-z]/
    


    /**
     * Handles the submission of the user registration form. It checks whether the password
     * entered by the user is valid or not (requiring a min of 8 and max of 64 characters,
     * a symbol, a lowercase and uppercase letter, and a number) and will check if the confirmed
     * password matches the original. 
     * 
     * On successful validation, it will send a POST request to the /signup endpoint
     * with the user's registration data
     * 
     * On failure, an appropriate error message will be displayed to the user, prompting them to
     * make adjustments to their passowrd(s).
     * 
     * Will make a call to the database to see if the username and email exist and if the user was 
     * granted a session, and if they pass will be sent to the dashboard, if not they'll be prompted that
     * the username or email they've tried has failed
     * @param e The event to submit the form.
     */
    async function handleRegistration(e: SubmitEvent<HTMLFormElement>) {
        // prevent page refresh
        e.preventDefault();
        // set states to default
        setUsernameToken('');
        setEmailToken('');
        setMissingFields('');
        let error = false;

        // Email checking logic
        if(!registrationData.email.trim()){
            setEmailToken('Email is required!');
            error = true;
        }

        // Password checking logic
        if(!digit.test(registrationData.password) ||
            !uppercase.test(registrationData.password) || 
            !lowercase.test(registrationData.password) ||
            !nonAlphanumeric.test(registrationData.password) || 
            registrationData.password.length < 8 ||
            registrationData.password.length > 64 ){
            
                setMissingFields("Password must contain 1: uppercase letter, lowercase letter, number and symbol!");
                error = true;
                
        }
        

        else{
            setMissingFields('');
        }

        // Password 2 comparison logic
        if (password2 != registrationData.password){
            setNoMatch("Passwords must match!");
            error = true;
        }

        else{
            setNoMatch('');
        }

        // return if there is an error
        if(error){
            return;
        }

        // send the registration data to the database and run the signup function
        const resp = await fetch(`${API_URL || 'http://localhost:8000'}/signup`, {
            method: "POST",
            headers: { 'Content-Type': 'application/json'},
            body: JSON.stringify(registrationData)
        });

        const data = await resp.json();
        console.log("Registration response:", data);
        console.log("status:", resp.status, "message:", data.message)
        // Checks if the response was okay and awaits
        if (resp.ok && data.session) {
            await supabase.auth.setSession({
                access_token: data.session.access_token,
                refresh_token: data.session.refresh_token
            });
        } 
        
        // Check if username is in use
        else if (data.message === 'Username taken'){
            setUsernameToken('Username is already taken!');
        }

        // Check if email is in use
        else if (data.message === 'Email already in use'){
            setEmailToken('Email is already taken!')
        }

        else {
            setMissingFields(data.error || data.message || 'Registration failed');
        }
        
    }
    
    return (
        <div id = "registrationForm">
            <form onSubmit={handleRegistration}>

                <div>
                    <h1 className = "titleText">Registration</h1>
                </div>

                <div id = "emailSection">
                    <label htmlFor ="email">Email:</label>

                    <input 
                        type = "email" 
                        id = "email" 
                        name = "email" 
                        maxLength={254}
                        autoComplete = "email" 
                        placeholder="Enter Email" 
                        spellCheck = "false"
                        value = {registrationData.email}
                        onChange={(e) => setRegistrationData({...registrationData, email: e.target.value})}
                    />
                    <p id = "emailErrorStr" title = "emailError">{emailToken}</p>
                </div>

                <div id = "usernameSection">
                    <label htmlFor ="username">Username:</label>
                    <input 
                        type = "text" 
                        id = "username" 
                        name = "username" 
                        minLength={3}
                        maxLength={20}
                        autoComplete = "username" 
                        placeholder="Enter Username" 
                        spellCheck = "false" 
                        value = {registrationData.username}
                        onChange={(e) => setRegistrationData({...registrationData, username: e.target.value})}/>
                    <p id = "usernameErrorStr" title = "usernameError">{usernameToken}</p>
                </div>

                <div id = "passwordSection">
                    <div>
                        <label htmlFor = "password1">Password:</label>
                        <div id = "passwordAndEye">
                            <input 
                                type={showPassword ? "text" : "password"}
                                id = "password1" 
                                name = "password1" 
                                minLength={8}
                                maxLength={64}
                                autoComplete = "new-password" placeholder="Enter Password"
                                value = {registrationData.password}
                                onChange={(e) => setRegistrationData({...registrationData, password: e.target.value})}
                                
                            />
                            <button id = "passwordToggle" type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        <p id = "passwordErrorStr" title = "errorMsg">{missingFields}</p>
                    </div>

                    <div>
                        <label htmlFor = "password2">Re-Enter Password:</label>
                        <div id = "passwordAndEye">
                            <input 
                                type={showPassword2 ? "text" : "password"}
                                id = "password2" 
                                name = "password2" 
                                minLength={8}
                                maxLength={64}
                                autoComplete = "Re-Enter Password" 
                                placeholder="new-password"
                                value={password2}
                                onChange={(e) => setPassword2(e.target.value)}
                            />
                            <button id = "passwordToggle" type="button" aria-label={showPassword2 ? "Hide password" : "Show password"} onClick={() => setShowPassword2(!showPassword2)}>
                                {showPassword2 ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        <p id = "passwordErrorStr" title = "errorMsgPass2">{noMatch}</p>
                    </div>
                </div>

                <div id = "registerButton">
                    <button 
                        id = "submitButton" 
                        title = "subBtn" 
                        type="submit"
                ><span>Register</span></button>
                </div>
                
            </form>

        </div>
    )
}