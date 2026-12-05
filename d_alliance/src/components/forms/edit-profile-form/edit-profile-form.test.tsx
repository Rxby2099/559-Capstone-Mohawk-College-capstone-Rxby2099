import EditProfile from "./edit-profile-form";
import { render, screen } from '@testing-library/react';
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

/**
 * Tests for the edit profile popup: UT-11 checks that mismatched new passwords are rejected
 */
describe("Edit Profile Testing", () => {

    test("UT-11: new passwords that don't match are rejected", async () => {
        render(<EditProfile onClose={vi.fn()} onUpdate={vi.fn()}/>);

        await userEvent.type(screen.getByLabelText("Old Password:"), "OldPass_123");
        await userEvent.type(screen.getByLabelText("New Password:"), "NewPass_123");
        await userEvent.type(screen.getByLabelText("Re-Enter New Password:"), "NewPass_456");
        await userEvent.click(screen.getAllByTitle("subBtn")[1]);

        expect(await screen.findByRole("alert")).toHaveTextContent("Passwords must match!");
        expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();
        expect(supabase.auth.updateUser).not.toHaveBeenCalled();
    });
});