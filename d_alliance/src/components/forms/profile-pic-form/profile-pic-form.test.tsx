import ChangePic from "./profile-pic-form";
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import supabase from "@/lib/supabase-frontend";

vi.mock('@/lib/supabase-frontend', () => ({
    default: { from: vi.fn() }
}));

const { mockUser } = vi.hoisted(() => ({ mockUser: { id: 'user-1' } }));

vi.mock('@/context/AuthContext', () => ({
    useAuth: () => ({ user: mockUser })
}));

const updateEq = vi.fn();
const onClose = vi.fn();
const onUpdate = vi.fn();

/**
 * Tests for the change picture popup: UT-30 a picture not in the list is rejected,
 * UT-31 a failed save shows an error, FFT-29 the close button closes the popup
 */
describe("Change Picture Testing", () => {

    beforeEach(() => {
        updateEq.mockResolvedValue({ error: null });
        (supabase.from as ReturnType<typeof vi.fn>).mockReturnValue({ update: () => ({ eq: updateEq }) });
    });

    test("UT-30: a picture that isn't in the list is rejected", async () => {
        render(<ChangePic currentPic="notapicture" onClose={onClose} onUpdate={onUpdate}/>);

        await userEvent.click(screen.getByRole("button", { name: "Confirm" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("Please select an image from the list!");
        expect(updateEq).not.toHaveBeenCalled();
    });

    test("UT-31: an error shows when saving the picture fails", async () => {
        updateEq.mockResolvedValueOnce({ error: { message: "Update failed" } });
        render(<ChangePic currentPic="nameku" onClose={onClose} onUpdate={onUpdate}/>);

        await userEvent.click(screen.getByRole("button", { name: "piccolo" }));
        await userEvent.click(screen.getByRole("button", { name: "Confirm" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("Failed to udpate picture, please try again!");
        expect(onUpdate).not.toHaveBeenCalled();
    });

    test("FFT-29: the close button closes the popup", async () => {
        render(<ChangePic currentPic="nameku" onClose={onClose} onUpdate={onUpdate}/>);

        await userEvent.click(screen.getByRole("button", { name: "Close" }));

        expect(onClose).toHaveBeenCalled();
    });
});