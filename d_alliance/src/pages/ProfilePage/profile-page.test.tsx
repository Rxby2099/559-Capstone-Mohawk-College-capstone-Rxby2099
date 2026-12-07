import ProfilePage from "./profile-page";
import {render, screen, waitFor} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import supabase from "@/lib/supabase-frontend";
import { MemoryRouter } from "react-router-dom";
import { fetchTeamsAndCharacters } from "@/lib/teams";


vi.mock('@/lib/supabase-frontend', () => ({
    default: {
        from: vi.fn(),
        auth: {
            signOut: vi.fn(),
            onAuthStateChange: vi.fn()
        }
    }
}));

const { mockUser } = vi.hoisted(() => ({ mockUser: { id: 'user-1' } }));

vi.mock('@/context/AuthContext', () => ({
    useAuth: () => ({ user: mockUser })
}));

vi.mock('@/lib/teams', () => ({
    fetchTeamsAndCharacters: vi.fn().mockResolvedValue([])
}));

const { mockNavigate } = vi.hoisted(() => ({ mockNavigate: vi.fn() }));

vi.mock('react-router-dom', async (importOriginal) => ({
    ...(await importOriginal<typeof import('react-router-dom')>()),
    useNavigate: () => mockNavigate
}));

// Fake user that the mocked supabase returns and updates
let profile = { username: "OldName", 
    email: "email@email.com", 
    created_at: "2026-01-15T00:00:00Z", 
    profile_pic: "nameku" 
};

// fake saved team with Goku in the first slot
const team = {
    id: "team-1",
    name: "Test Team",
    members: [{ id: 1, name: "Goku", title: "Saiyan Raised on Earth" }, null, null, null, null, null]
};

/**
 * Tests for the profile page: FFT-5 checks the account details are displayed,
 * FFT-6 checks that updating the account details shows the new value.
 */
describe("Profile Page Testing", () => {

    beforeEach(() => {
        profile = { username: "OldName", email: "email@email.com", created_at: "2026-01-15T00:00:00Z", profile_pic: "nameku" };

        (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(() => ({
            select: () => ({
                eq: () => ({
                    single: () => Promise.resolve({ data: { ...profile }, error: null })
                })
            }),
            update: (values: object) => ({
                eq: () => {
                    profile = { ...profile, ...values };
                    return Promise.resolve({ error: null });
                }
            })
        }));
    });

    test("FFT-4: logging out ends the session and goes to the login page", async () => {
        render(<MemoryRouter><ProfilePage/></MemoryRouter>);
        await screen.findByText("OldName");
    
        await userEvent.click(screen.getByRole("button", { name: "Log Out" }));
    
        expect(supabase.auth.signOut).toHaveBeenCalled();
        expect(mockNavigate).toHaveBeenCalledWith("/login");
    });

    test("FFT-5: Testing if account details are displayed", async () => {
        render(<MemoryRouter><ProfilePage/></MemoryRouter>);

        expect(await screen.findByText("OldName")).toBeInTheDocument();
        expect(screen.getByText("email@email.com")).toBeInTheDocument();
        expect(screen.getByText("Date Joined:")).toBeInTheDocument();
    });


    test("FFT-6: Testing if account details updated successfully", async () => {
        render(<MemoryRouter><ProfilePage/></MemoryRouter>);
        await screen.findByText("OldName");

        await userEvent.click(screen.getByRole("button", { name: "Edit Profile" }));
        await userEvent.type(screen.getByLabelText("New Username:"), "NewName");
        await userEvent.click(screen.getAllByTitle("subBtn")[0]);

        expect(await screen.findByText("NewName")).toBeInTheDocument();
    });

    test("FFT-15.1: the profile picture is displayed", async () => {
        render(<MemoryRouter><ProfilePage/></MemoryRouter>);
        await screen.findByText("OldName");

        expect(screen.getByAltText("profile picture")).toHaveAttribute("src", "/avatars/nameku.png");
    });
    
    test("FFT-15.2: the profile picture updates successfully", async () => {
        render(<MemoryRouter><ProfilePage/></MemoryRouter>);
        await screen.findByText("OldName");
    
        await userEvent.click(screen.getByRole("button", { name: "Change Picture" }));
        await userEvent.click(screen.getByRole("button", { name: "piccolo" }));
        await userEvent.click(screen.getByRole("button", { name: "Confirm" }));
    
        expect(await screen.findByText("Picture successfully updated!")).toBeInTheDocument();
        await waitFor(() =>
            expect(screen.getByAltText("profile picture")).toHaveAttribute("src", "/avatars/piccolo.png")
        );
    });

    test("FFT-20: saved teams are displayed on the profile", async () => {
        (fetchTeamsAndCharacters as ReturnType<typeof vi.fn>).mockResolvedValueOnce([team]);
        render(<MemoryRouter><ProfilePage/></MemoryRouter>);
    
        expect(await screen.findByText("Test Team")).toBeInTheDocument();
        expect(screen.getByText("Goku")).toBeInTheDocument();
    });
    
    test("FFT-21: clicking edit opens the edit team popup", async () => {
        (fetchTeamsAndCharacters as ReturnType<typeof vi.fn>).mockResolvedValueOnce([team]);
        render(<MemoryRouter><ProfilePage/></MemoryRouter>);
        await screen.findByText("Test Team");
    
        await userEvent.click(screen.getByRole("button", { name: "Edit team" }));
    
        expect(await screen.findByRole("heading", { level: 1, name: "Test Team" })).toBeInTheDocument();
    });
    
    test("FFT-22: clicking delete opens the delete team popup", async () => {
        (fetchTeamsAndCharacters as ReturnType<typeof vi.fn>).mockResolvedValueOnce([team]);
        render(<MemoryRouter><ProfilePage/></MemoryRouter>);
        await screen.findByText("Test Team");
    
        await userEvent.click(screen.getByRole("button", { name: "Delete team" }));
    
        expect(await screen.findByRole("heading", { name: "Delete Team?" })).toBeInTheDocument();
    });

    test("FFT-30: each popup on the profile page closes", async () => {
        (fetchTeamsAndCharacters as ReturnType<typeof vi.fn>).mockResolvedValue([team]);
        render(<MemoryRouter><ProfilePage/></MemoryRouter>);
        await screen.findByText("Test Team");
    
        // change picture popup
        await userEvent.click(screen.getByRole("button", { name: "Change Picture" }));
        await userEvent.click(screen.getByRole("button", { name: "Close" }));
        expect(screen.queryByRole("heading", { name: "Change Picture" })).not.toBeInTheDocument();
    
        // edit profile popup
        await userEvent.click(screen.getByRole("button", { name: "Edit Profile" }));
        await userEvent.click(screen.getByRole("button", { name: "Close" }));
        expect(screen.queryByLabelText("New Username:")).not.toBeInTheDocument();
    
        // edit team popup
        await userEvent.click(screen.getByRole("button", { name: "Edit team" }));
        await userEvent.click(screen.getByRole("button", { name: "Close" }));
        expect(screen.queryByRole("heading", { level: 1, name: "Test Team" })).not.toBeInTheDocument();
    
        // delete team popup
        await userEvent.click(screen.getByRole("button", { name: "Delete team" }));
        await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
        expect(screen.queryByRole("heading", { name: "Delete Team?" })).not.toBeInTheDocument();
    
        (fetchTeamsAndCharacters as ReturnType<typeof vi.fn>).mockResolvedValue([]);
    });

    
});