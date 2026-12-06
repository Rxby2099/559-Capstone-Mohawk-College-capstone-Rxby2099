import { AuthProvider, useAuth } from "./AuthContext";
import { render, screen, act } from '@testing-library/react';
import supabase from "@/lib/supabase-frontend";

vi.mock('@/lib/supabase-frontend', () => ({
    default: {
        auth: {
            getSession: vi.fn(),
            onAuthStateChange: vi.fn()
        }
    }
}));

const unsubscribe = vi.fn();
// holds the callback AuthProvider gives to onAuthStateChange so tests can fake a login or logout
let authChange: (event: string, session: unknown) => void;

// fake sessions for a normal user and an admin
const userSession = { user: { id: "user-1", app_metadata: {} } };
const adminSession = { user: { id: "admin-1", app_metadata: { role: "admin" } } };

/**
 * small component that prints what useAuth() gives it, so the tests can read the auth state
 */
function ShowAuth() {
    const { user, loading, isAdmin } = useAuth();
    if (loading) return <p>loading</p>;
    if (!user) return <p>logged out</p>;
    return <p>{user.id} {isAdmin ? "admin" : "user"}</p>;
}

/**
 * sets what getSession returns, then renders ShowAuth inside the real AuthProvider
 */
function renderAuth(session: unknown) {
    (supabase.auth.getSession as ReturnType<typeof vi.fn>).mockResolvedValue({ data: { session } });
    return render(<AuthProvider><ShowAuth/></AuthProvider>);
}

/**
 * Tests for the auth context: UT-25 loading and logged out state, UT-26 logged in user,
 * UT-27 admin detection, UT-28 live login and logout updates, UT-29 cleanup on unmount
 */
describe("Auth Context Testing", () => {

    beforeEach(() => {
        (supabase.auth.onAuthStateChange as ReturnType<typeof vi.fn>).mockImplementation((callback) => {
            authChange = callback;
            return { data: { subscription: { unsubscribe } } };
        });
    });

    test("UT-25: shows loading first, then logged out when there is no session", async () => {
        renderAuth(null);

        expect(screen.getByText("loading")).toBeInTheDocument();
        expect(await screen.findByText("logged out")).toBeInTheDocument();
    });

    test("UT-26: a saved session gives the logged in user", async () => {
        renderAuth(userSession);

        expect(await screen.findByText("user-1 user")).toBeInTheDocument();
    });

    test("UT-27: a user with the admin role is marked as an admin", async () => {
        renderAuth(adminSession);

        expect(await screen.findByText("admin-1 admin")).toBeInTheDocument();
    });

    test("UT-28: logging in and out updates the auth state live", async () => {
        renderAuth(null);
        await screen.findByText("logged out");

        act(() => authChange("SIGNED_IN", userSession));
        expect(screen.getByText("user-1 user")).toBeInTheDocument();

        act(() => authChange("SIGNED_OUT", null));
        expect(screen.getByText("logged out")).toBeInTheDocument();
    });

    test("UT-29: the auth listener is removed when the app unmounts", async () => {
        const { unmount } = renderAuth(null);
        await screen.findByText("logged out");

        unmount();

        expect(unsubscribe).toHaveBeenCalled();
    });
});