
import "./log-reg-form.css"
import { Eye, EyeOff } from "lucide-react"
import supabase from '@/lib/supabase-frontend'
import { useState, type SubmitEvent } from "react"
import {useNavigate} from "react-router-dom"

/**
 * The function to export the login form to be used on the LoginPage.
 * 
 * @returns The HTML for the login form to be used on the loginPage.
 */
export default function LoginForm() {
    const [loginData, setLoginData] = useState({email: '', password: ''});
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate()
    const [error, setError] = useState('');

    /**
     * Handles the submission of the user login form, authenticating the 
     * user against Supabase via their email and password. 
     * 
     * On success, the user is navigated to he dashboard.
     * On failure, the errors are logged and the function returns early.
     * 
     * @param e The event to submit the form.
     */
    async function handleUserLogin(e: SubmitEvent<HTMLFormElement>){    
        e.preventDefault();
        setError('');

        const {error} = await supabase.auth.signInWithPassword({
            email: loginData.email,
            password: loginData.password
        });

        if (error){
            console.error('Error signing in: ', error);
            setError('Incorrect email or password, please try again!')
            return;
        }

        navigate("/dashboard");
    }

    return (
        <div id = "loginForm">
            <form onSubmit={handleUserLogin}>

                <div>
                    <h1 className = "titleText">Login</h1>
                </div>

                <div id = "usernameSection">
                    <label htmlFor ="email">Email:</label>
                    <input 
                        type = "text" 
                        id = "email" 
                        name = "email" 
                        maxLength={254}
                        autoComplete = "email" 
                        placeholder="Enter Email" 
                        spellCheck = "false"
                        value = {loginData.email}
                        onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                    />
                </div>

                <div id = "passwordSection">
                    <label htmlFor = "password">Password:</label>
                    <div id = "passwordAndEye">
                        <input 
                            type={showPassword ? "text" : "password"}
                            id = "password" 
                            name = "password" 
                            autoComplete = "current-password" 
                            placeholder="Enter Password"
                            value = {loginData.password}
                            onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                        />
                        <button id = "passwordToggle" type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    {error && <p role = "alert">{error}</p>}
                </div>

                <div id = "loginButton">
                    <button type="submit"><span>Sign in</span></button>
                </div>
                
            </form>

        </div>
    )
}