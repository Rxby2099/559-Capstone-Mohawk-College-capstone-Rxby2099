import EditProfile from "./edit-profile-form";
import { render, screen, fireEvent } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import supabase from "@/lib/supabase-frontend";

vi.mock('@/lib/supabase-frontend', () => ({
    default: {
        from: vi.fn(),
        auth: {
            signInWithPassword: vi.fn(),
            updateUser: vi.fn()
        }
    }
}));

vi.mock('@/context/AuthContext', () => ({
    useAuth: () => ({ user: { id: 'user-1', email: 'email@email.com' } })
}));

const updateEq = vi.fn();

// types the three password fields and clicks the password form's confirm button
async function changePassword(oldPass: string, newPass: string, reEnter: string) {
    await userEvent.type(screen.getByLabelText("Old Password:"), oldPass);
    await userEvent.type(screen.getByLabelText("New Password:"), newPass);
    await userEvent.type(screen.getByLabelText("Re-Enter New Password:"), reEnter);
    await userEvent.click(screen.getAllByTitle("subBtn")[1]);
}

// types a username and clicks the username form's confirm button
async function changeUsername(name: string) {
    await userEvent.type(screen.getByLabelText("New Username:"), name);
    await userEvent.click(screen.getAllByTitle("subBtn")[0]);
}

/**
 * Tests for the edit profile popup: username rules (UT-18, UT-19), password rules (UT-11, UT-20 to UT-22),
 * a successful password change (FFT-19), and the show/hide password buttons (FFT-28)
 */
describe("Edit Profile Testing", () => {

    beforeEach(() => {
        updateEq.mockResolvedValue({ error: null });
        (supabase.from as ReturnType<typeof vi.fn>).mockReturnValue({ update: () => ({ eq: updateEq }) });
        (supabase.auth.signInWithPassword as ReturnType<typeof vi.fn>).mockResolvedValue({ error: null });
        (supabase.auth.updateUser as ReturnType<typeof vi.fn>).mockResolvedValue({ error: null });
        render(<EditProfile onClose={vi.fn()} onUpdate={vi.fn()}/>);
    });

    test("UT-11: new passwords that don't match are rejected", async () => {
        await changePassword("OldPass_123", "NewPass_123", "NewPass_456");

        expect(await screen.findByRole("alert")).toHaveTextContent("Passwords must match!");
        expect(supabase.auth.updateUser).not.toHaveBeenCalled();
    });

    test("UT-18: a username under 3 characters is rejected", async () => {
        await changeUsername("ab");

        expect(await screen.findByRole("alert")).toHaveTextContent("Username must be 3-20 characters");
        expect(updateEq).not.toHaveBeenCalled();
    });

    test("UT-19: a username that is already taken is rejected", async () => {
        updateEq.mockResolvedValueOnce({ error: { code: "23505" } });
        await changeUsername("TakenName");

        expect(await screen.findByRole("alert")).toHaveTextContent("Username already taken, please try a different one!");
    });

    test("UT-20: a weak new password is rejected", async () => {
        await changePassword("OldPass_123", "password", "password");

        expect(await screen.findByRole("alert")).toHaveTextContent("Password must contain 1: uppercase letter, lowercase letter, number and symbol!");
        expect(supabase.auth.updateUser).not.toHaveBeenCalled();
    });

    test("UT-21: a new password the same as the old one is rejected", async () => {
        await changePassword("OldPass_123", "OldPass_123", "OldPass_123");

        expect(await screen.findByRole("alert")).toHaveTextContent("New password must be different from the old one!");
    });

    test("UT-22: an incorrect old password is rejected", async () => {
        (supabase.auth.signInWithPassword as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ error: { message: "Invalid login credentials" } });
        await changePassword("WrongPass_1", "NewPass_123", "NewPass_123");

        expect(await screen.findByRole("alert")).toHaveTextContent("Old password incorrect!");
        expect(supabase.auth.updateUser).not.toHaveBeenCalled();
    });

    test("FFT-19: a valid password change succeeds", async () => {
        await changePassword("OldPass_123", "NewPass_123", "NewPass_123");

        expect(await screen.findByText("Password successfully updated!")).toBeInTheDocument();
        expect(supabase.auth.updateUser).toHaveBeenCalledWith({ password: "NewPass_123" });
    });

    test("FFT-28.3: the show password buttons reveal each password field", async () => {
        const buttons = screen.getAllByRole("button", { name: "Show password" });
        buttons.forEach(button => fireEvent.click(button));

        expect(screen.getByLabelText("Old Password:")).toHaveAttribute("type", "text");
        expect(screen.getByLabelText("New Password:")).toHaveAttribute("type", "text");
        expect(screen.getByLabelText("Re-Enter New Password:")).toHaveAttribute("type", "text");
    });
});