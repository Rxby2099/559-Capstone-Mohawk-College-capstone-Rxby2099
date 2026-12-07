import LoginPage from "./login-page";
import {render, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import supabase from "@/lib/supabase-frontend";
import { MemoryRouter } from "react-router-dom";

vi.mock('@/lib/supabase-frontend', () => ({
    default: {
        auth: {
            signInWithPassword: vi.fn(),
            onAuthStateChange: vi.fn()
        }
    }
}));

const { mockNavigate } = vi.hoisted(() => ({ mockNavigate: vi.fn() }));

vi.mock('react-router-dom', async (importOriginal) => ({
    ...(await importOriginal<typeof import('react-router-dom')>()),
    useNavigate: () => mockNavigate
}));

/**
 * Tests for the login page, tests if values such as email and password are present on the forms,
 * tests entering valid and invalid credentials in the password, and tests a user properly registering and logging in.
 */
describe("Login Page Testing", () => {

    // Login Form specific tests
    describe("Login Form Testing", () => {
        
        test("FFT-17: the login form shows the email and password fields", () => {
            render(<MemoryRouter><LoginPage/></MemoryRouter>);
            expect(screen.getByLabelText("Password:")).toBeInTheDocument();
            expect(screen.getByLabelText("Email:")).toBeInTheDocument();
        })



        test("FFT-16: switching between the Login and Sign Up tabs shows the right form", async ()=> {
            render(<MemoryRouter><LoginPage/></MemoryRouter>);
        
            await userEvent.click(screen.getByRole("tab", { name: "Sign Up" }));
            expect(screen.getByLabelText("Username:")).toBeInTheDocument();
        
            await userEvent.click(screen.getByRole("tab", { name: "Login" }));
            expect(screen.queryByLabelText("Username:")).not.toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
        });

        test("FFT-28.1: the show password button reveals and hides the login password", async () => {
            render(<MemoryRouter><LoginPage/></MemoryRouter>);
            const password = screen.getByLabelText("Password:");
            expect(password).toHaveAttribute("type", "password");
        
            await userEvent.click(screen.getByRole("button", { name: "Show password" }));
            expect(password).toHaveAttribute("type", "text");
        
            await userEvent.click(screen.getByRole("button", { name: "Hide password" }));
            expect(password).toHaveAttribute("type", "password");
        });
    })



    // Registration Form specific tests
    describe("Registration Form Testing", () => {

        test("FFT-18: the registration form shows the email, username and password fields", async () => {
            render(<MemoryRouter><LoginPage/></MemoryRouter>);

            await userEvent.click(
                screen.getByRole("tab", {
                    name: "Sign Up"
                })
            ); 

            expect(screen.getByLabelText("Username:")).toBeInTheDocument();
            expect(screen.getByLabelText("Password:")).toBeInTheDocument();
            expect(screen.getByLabelText("Re-Enter Password:")).toBeInTheDocument();
            expect(screen.getByLabelText("Email:")).toBeInTheDocument();
        })

        

        test("UT-2: Testing a password that is meant to fail", async () => {
            render(<MemoryRouter><LoginPage/></MemoryRouter>);

            await userEvent.click(
                screen.getByRole("tab", {
                    name: "Sign Up"
                })
            ); 

            const input = screen.getByLabelText("Password:");
            await userEvent.type(input, 'Password123');

            const button = screen.getByTitle('subBtn');

            await button.click();

            expect(screen.getByTitle("errorMsg").textContent).toEqual("Password must contain 1: uppercase letter, lowercase letter, number and symbol!");

        });



        test("UT-1: Testing a password that is valid", async () => {
            render(<MemoryRouter><LoginPage/></MemoryRouter>);

            await userEvent.click(
                screen.getByRole("tab", {
                    name: "Sign Up"
                })
            ); 

            const input = screen.getByLabelText("Password:");
            await userEvent.type(input, 'Password_123');

            const button = screen.getByTitle('subBtn');

            await button.click();

            expect(screen.getByTitle("errorMsg").textContent).toEqual("");
        })



        test("UT-12: a re-entered password that doesn't match is rejected", async () => {
            render(<MemoryRouter><LoginPage/></MemoryRouter>);

            await userEvent.click(
                screen.getByRole("tab", {
                    name: "Sign Up"
                })
            ); 

            const input1 = screen.getByLabelText("Password:");
            await userEvent.type(input1, 'Password_123');

            const input2 = screen.getByLabelText("Re-Enter Password:");
            await userEvent.type(input2, 'Password123');

            const button = screen.getByTitle('subBtn');

            await button.click();

            expect(screen.getByTitle("errorMsgPass2").textContent).toEqual("Passwords must match!");
        })



        test("UT-13: a re-entered password that matches is accepted", async () => {
            render(<MemoryRouter><LoginPage/></MemoryRouter>);

            await userEvent.click(
                screen.getByRole("tab", {
                    name: "Sign Up"
                })
            ); 

            const input1 = screen.getByLabelText("Password:");
            await userEvent.type(input1, 'Password_123');

            const input2 = screen.getByLabelText("Re-Enter Password:");
            await userEvent.type(input2, 'Password_123');

            const button = screen.getByTitle('subBtn');

            await button.click();

            expect(screen.getByTitle("errorMsgPass2").textContent).toEqual("");
        });

        test("FFT-28.2: the show password buttons reveal both sign up passwords", async () => {
            render(<MemoryRouter><LoginPage/></MemoryRouter>);
            await userEvent.click(screen.getByRole("tab", { name: "Sign Up" }));
        
            for (const button of screen.getAllByRole("button", { name: "Show password" })) {
                await userEvent.click(button);
            }
        
            expect(screen.getByLabelText("Password:")).toHaveAttribute("type", "text");
            expect(screen.getByLabelText("Re-Enter Password:")).toHaveAttribute("type", "text");
        });
    })



    // Tests for the Login Page functions itself, both mocking a registration and login.
    describe("Mock user Registration and Login", () => {

        test("FFT-1: Mock a successful user registration", async () => {
            (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    message: "Successful registration", 
                    user:{
                        email: "email@email.com",
                        username: "User123" 
                    }
                })
    
            });

            render(<MemoryRouter><LoginPage/></MemoryRouter>);
    
            await userEvent.click(
                screen.getByRole("tab", {
                    name: "Sign Up"
                })
            ); 
    
            await userEvent.type(screen.getByLabelText("Email:"), "email@email.com");
            await userEvent.type(screen.getByLabelText("Username:"), "User123");
            await userEvent.type(screen.getByLabelText("Password:"), "Password_123");
            await userEvent.type(screen.getByLabelText("Re-Enter Password:"), "Password_123");
            await userEvent.click(screen.getByTitle("subBtn"));
    
            expect((globalThis.fetch as ReturnType<typeof vi.fn>)).toHaveBeenCalledWith("http://localhost:8000/signup", expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ 
                    email: "email@email.com",
                    username: "User123",
                    password: "Password_123"
                })
            }));
        });


        
        test("FFT-3: Mock a sucessful user sign in", async () => {
            (supabase.auth.signInWithPassword as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
                data: {
                    user: {
                        email: "email@email.com"
                    },
                    session: {}
                },
                error: null
            });
        
            render(<MemoryRouter><LoginPage/></MemoryRouter>);

            await userEvent.type(screen.getByLabelText("Email:"), "email@email.com");
            await userEvent.type(screen.getByLabelText("Password:"), "Password_123");
            await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

            expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
                email: "email@email.com",
                password: "Password_123"
            });
            expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
        });

        test("FFT-14: signing in with the wrong password shows an error", async () => {
            (supabase.auth.signInWithPassword as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
                data: { user: null, session: null },
                error: { message: "Invalid login credentials" }
            });
        
            render(<MemoryRouter><LoginPage/></MemoryRouter>);
        
            await userEvent.type(screen.getByLabelText("Email:"), "email@email.com");
            await userEvent.type(screen.getByLabelText("Password:"), "WrongPass_1");
            await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
        
            expect(await screen.findByText("Incorrect email or password, please try again!")).toBeInTheDocument();
            expect(mockNavigate).not.toHaveBeenCalled();
        });

        test("UT-3: registering with a taken username is rejected", async () => {
            (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
                ok: false,
                json: async () => ({ message: "Username taken" })
            });
        
            render(<MemoryRouter><LoginPage/></MemoryRouter>);
        
            await userEvent.click(screen.getByRole("tab", { name: "Sign Up" }));
            await userEvent.type(screen.getByLabelText("Email:"), "email@email.com");
            await userEvent.type(screen.getByLabelText("Username:"), "TakenName");
            await userEvent.type(screen.getByLabelText("Password:"), "Password_123");
            await userEvent.type(screen.getByLabelText("Re-Enter Password:"), "Password_123");
            await userEvent.click(screen.getByTitle("subBtn"));
        
            expect(await screen.findByText("Username is already taken!")).toBeInTheDocument();
        });

        test("FFT-2: registering without an email shows an error", async () => {
            render(<MemoryRouter><LoginPage/></MemoryRouter>);
        
            await userEvent.click(screen.getByRole("tab", { name: "Sign Up" }));
            await userEvent.type(screen.getByLabelText("Username:"), "User123");
            await userEvent.type(screen.getByLabelText("Password:"), "Password_123");
            await userEvent.type(screen.getByLabelText("Re-Enter Password:"), "Password_123");
            await userEvent.click(screen.getByTitle("subBtn"));
        
            expect(screen.getByTitle("emailError").textContent).toEqual("Email is required!");
            expect(globalThis.fetch).not.toHaveBeenCalled();
        });
    });
});