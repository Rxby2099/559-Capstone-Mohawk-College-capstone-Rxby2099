import Header from "@/components/header-&-footer/header"
import Footer from "@/components/header-&-footer/footer"
import { useEffect, useState } from "react"
import { API_URL } from "@/lib/api"
import { useAuth } from "@/context/AuthContext"

type User = {
    id: string;
    username: string;
    email: string;
    role: string;
    created_at: string;
}

type UserResp = {
    users: User[];
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
}

export default function AdminPage(){
    const { session } = useAuth();
    const [users, setUsers] = useState<User[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoadnig] = useState(true);
    const [error, setError] = useState <string | null>(null);

    useEffect(() =>{
        let cancelled = false;

        async function loadUsers() {
            setLoadnig(true);
            setError(null);

            try{
                const params = new URLSearchParams({
                    page: String(page)
                })

                const res = await fetch(`${API_URL}/api/users?${params}`,{
                    headers: {Authorization: `Bearer ${session?.access_token}`} }
                );
                if(!res.ok){
                    throw new Error(`Request failed (${res.status})`)
                }

                const json: UserResp = await res.json();
                if(cancelled) return;

                setUsers(json.users);
                setTotalPages(json.totalPages);
            }
            catch(err){
                if(!cancelled){
                    setError(err instanceof Error ? err.message : 'Something went wrong')
                }
            }
            finally{
                if(!cancelled){
                    setLoadnig(false);
                }
            }
        }

        loadUsers();

        return function cleanup(){
            cancelled = true
        }
    }, [page, session?.access_token])

    function handleBackButton(){
        setPage(page - 1)
    }

    function handleNextButton(){
        setPage(page + 1)
    }

    return ( 
        <>
        <Header />
        <h1>Manage Users</h1>
        {loading && <p>Loading...</p>}
        {error && <p>{error}</p>}
        
        <div className="usersList">
            {!loading && !error && users.length === 0 && <p> No users found.</p>}
            <table className="usersTable">
                <thead>
                <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Date Created</th>
                </tr>
                </thead>
                <tbody>
                {users.map(user => (
                    <div key = {user.id} className="userItem">
                        <span className="username">{user.username}</span>
                        <span className="email">{user.email}</span>
                        <span className="role">{user.role}</span>
                        <span className="createdAt">{new Date(user.created_at).toLocaleDateString()}</span>
                    </div>
                ))}
                </tbody>
            </table>
            
        </div>
        
        <div className = "listButtons">
            <button onClick={handleBackButton} disabled = {page <= 1 || loading} className='backButton'>BACK</button>
            <span>&nbsp;Page {page} / {totalPages}&nbsp;</span>
            <button onClick={handleNextButton} disabled = {page >= totalPages || loading}className='nextButton'>NEXT</button>
        </div>
        <Footer />
        </>
    )
}