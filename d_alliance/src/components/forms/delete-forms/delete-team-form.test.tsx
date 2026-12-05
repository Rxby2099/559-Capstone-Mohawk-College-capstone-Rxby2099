import DeleteTeam from "./delete-team-form";
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import supabase from "@/lib/supabase-frontend";
import type { Team } from "@/lib/teams";

vi.mock('@/lib/supabase-frontend', () => ({
    default: { from: vi.fn() }
}));

const deleteEq = vi.fn();
const onClose = vi.fn();
const onChanged = vi.fn();

// Mock team
const team: Team = {
    id: 'team-1',
    name: 'Test Team',
    members: [null, null, null, null, null, null]
};

/**
 * Tests for the delete team popup: FFT-12 checks confirming deletes the team,
 * FFT-13 checks if cancelling deletion leaves it alone, UT-10 checking that a failed delete shows an error
 */
describe("Delete Team Testing", () => {

    beforeEach(() => {
        deleteEq.mockResolvedValue({ error: null });
        onChanged.mockResolvedValue(undefined);
        (supabase.from as ReturnType<typeof vi.fn>).mockReturnValue({
            delete: () => ({ eq: deleteEq })
        });
    });

    test("FFT-12: confirming deletes the team", async () => {
        render(<DeleteTeam team={team} onClose={onClose} onChanged={onChanged}/>);

        await userEvent.click(screen.getByRole("button", { name: "Delete Team" }));

        expect(supabase.from).toHaveBeenCalledWith('teams');
        expect(deleteEq).toHaveBeenCalledWith('id', 'team-1');
        expect(onChanged).toHaveBeenCalled();
        expect(onClose).toHaveBeenCalled();
    });

    test("FFT-13: cancelling does not delete the team", async () => {
        render(<DeleteTeam team={team} onClose={onClose} onChanged={onChanged}/>);

        await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(deleteEq).not.toHaveBeenCalled();
        expect(onClose).toHaveBeenCalled();
    });

    test("UT-10: a failed delete shows an error and keeps the popup open", async () => {
        deleteEq.mockResolvedValueOnce({ error: { message: 'Delete failed' } });

        render(<DeleteTeam team={team} onClose={onClose} onChanged={onChanged}/>);

        await userEvent.click(screen.getByRole("button", { name: "Delete Team" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("Could not delete that team, please try again!");
        expect(onClose).not.toHaveBeenCalled();
    });
});

