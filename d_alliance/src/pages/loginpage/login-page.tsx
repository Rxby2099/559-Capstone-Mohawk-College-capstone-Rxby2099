import "../../App.css"
import "./login-page.css"

import LoginForm from "@/components/forms/login-registration-form/login-form"
import RegistrationForm from "@/components/forms/login-registration-form/registration-form"
// import Header from "@/components/header-&-footer/header"
import Footer from "@/components/header-&-footer/footer"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs"

/**
 * Provides the HTML for the LoginPage and uses Tabs, TabsList, and TabsTrigger to allow the user to switch between the login and registration
 * forms.
 * 
 * @returns The HTML for the LoginPage, with both forms combined.
 */
export default function LoginPage(){
    
    return(
        <div id="loginPage">
            <div id = "authForm">
                <svg className="loginPaint" aria-hidden="true">
                    <filter id="loginPaintFilter" x="-20%" y="-20%" width="140%" height="140%">
                        <feTurbulence type="fractalNoise" baseFrequency="0.02 0.09" numOctaves={3} seed={9} result="noise" />
                        <feDisplacementMap in="SourceGraphic" in2="noise" scale={40} xChannelSelector="R" yChannelSelector="G" />
                    </filter>
                    <g filter="url(#loginPaintFilter)">
                        <line x1="15%" y1="0" x2="85%" y2="100%" stroke="#3a8ee6" strokeWidth={150} />
                        <line x1="6%" y1="0" x2="70%" y2="100%" stroke="#7fd6ff" strokeWidth={30} />
                        <line x1="85%" y1="0" x2="15%" y2="100%" stroke="#ff8a1e" strokeWidth={150} />
                        <line x1="96%" y1="0" x2="32%" y2="100%" stroke="#ffc21e" strokeWidth={30} />
                    </g>
                </svg>
                    <div className="loginLogo">
                    <span className="logoMain">D-ALLIANCE</span>
                    <span className="logoSub">DOKKAN WIKI</span>
                </div>
                <p className="loginTagline">Build and save your Dokkan teams.</p>
                <Tabs defaultValue = "login">
                    <TabsList>
                        <TabsTrigger value = "login"><span>Login</span></TabsTrigger>
                        <TabsTrigger value = "register"><span>Sign Up</span></TabsTrigger>
                    </TabsList>

                    <TabsContent value = "login">
                        <LoginForm />
                    </TabsContent>

                    <TabsContent value = "register">
                        <RegistrationForm />
                    </TabsContent>

                </Tabs>
            </div>
            <Footer />
        </div>
    )
}