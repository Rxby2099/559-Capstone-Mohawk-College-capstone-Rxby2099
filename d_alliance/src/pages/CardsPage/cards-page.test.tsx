import CardsPage from "./cards-page";
import {render, screen, waitFor} from '@testing-library/react';
import { MemoryRouter } from "react-router-dom";
import {userEvent} from '@testing-library/user-event';

/**
 * Fake list of cards
 */
const cards = [
    { id: 1, name: "Goku", title: "Saiyan Raised on Earth" },
    { id: 2, name: "Vegeta", title: "Prince of All Saiyans" },
    { id: 3, name: "Gohan", title: "Hidden Power" }
];

/**
 * mocks the categories and cards api, cardsOk false makes the cards request fail
 */
function mockApi(totalPages = 1, cardsOk = true) {
    (globalThis.fetch as ReturnType<typeof vi.fn>).mockImplementation(async (url: string) => {
        if (url.includes("/categories")) {
            return { ok: true, json: async () => [] };
        }
        if (!cardsOk) {
            return { ok: false, status: 500, json: async () => ({}) };
        }
        return {
            ok: true,
            json: async () => ({ data: cards, page: 1, pageSize: 100, total: 3, totalPages })
        };
    });
}

/**
 * FFT-7: the cards page loads and the character list is displayed.
 */
describe("Cards Page Testing", () => {

    test("FFT-7: Testing if character list is displayed", async () => {
        (globalThis.fetch as ReturnType<typeof vi.fn>).mockImplementation(async (url: string) => {
            if (url.includes("/categories")) {
                return { ok: true, json: async () => [] };
            }
            return {
                ok: true,
                json: async () => ({ data: cards, page: 1, pageSize: 100, total: 3, totalPages: 1 })
            };
        });

        render(<MemoryRouter><CardsPage/></MemoryRouter>);

        expect(await screen.findByText("Goku")).toBeInTheDocument();
        expect(screen.getByText("Vegeta")).toBeInTheDocument();
        expect(screen.getByText("Gohan")).toBeInTheDocument();
    });

    test("FFT-23: unticking a type filter removes that type from the request", async () => {
        mockApi();
        render(<MemoryRouter><CardsPage/></MemoryRouter>);
        await screen.findByText("Goku");
    
        const strFilter = screen.getByRole("checkbox", { name: /^str$/i });
        expect(strFilter).toBeChecked();
    
        await userEvent.click(strFilter);
    
        expect(strFilter).not.toBeChecked();
        await waitFor(() => {
            const calls = (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls;
            const lastUrl = calls[calls.length - 1][0] as string;
            const types = new URLSearchParams(lastUrl.split("?")[1]).get("types");
            expect(types).toBe("agl,phy,int,teq");
        });
    });
    
    test("FFT-24: choosing oldest to newest requests the oldest sort", async () => {
        mockApi();
        render(<MemoryRouter><CardsPage/></MemoryRouter>);
        await screen.findByText("Goku");
    
        await userEvent.selectOptions(screen.getByDisplayValue("Newest to Oldest"), "oldest");
    
        await waitFor(() => expect(globalThis.fetch).toHaveBeenCalledWith(expect.stringContaining("sort=oldest")));
    });
    
    test("FFT-25: back is disabled on page 1 and next requests page 2", async () => {
        mockApi(3);
        render(<MemoryRouter><CardsPage/></MemoryRouter>);
        await screen.findByText("Goku");
    
        expect(screen.getByRole("button", { name: "‹ Back" })).toBeDisabled();
        await userEvent.click(screen.getByRole("button", { name: "Next ›" }));
    
        await waitFor(() => expect(globalThis.fetch).toHaveBeenCalledWith(expect.stringContaining("page=2")));
    });
    
    test("FFT-26: an error message shows when the cards fail to load", async () => {
        mockApi(1, false);
        render(<MemoryRouter><CardsPage/></MemoryRouter>);
    
        expect(await screen.findByRole("alert")).toHaveTextContent("Request failed (500)");
    });
});
