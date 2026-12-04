import './admin-page.css'
import Header from "@/components/header-&-footer/header"
import Footer from "@/components/header-&-footer/footer"
import { useEffect, useState } from "react"
import { API_URL } from "@/lib/api"
import { useAuth } from "@/context/AuthContext"
import { Trash2 } from 'lucide-react'
import DeleteUser from '@/components/forms/delete-forms/delete-user-form'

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
    const [deletingUserId, setDeletingUserId] = useState<string | null>(null)
    const deletingUser = users.find(u => u.id === deletingUserId);

    async function loadUsers() {
        setLoadnig(true);
        setError(null);
    
        try{
            const params = new URLSearchParams({ page: String(page) })
    
            const res = await fetch(`${API_URL}/api/users?${params}`, {
                headers: {Authorization: `Bearer ${session?.access_token}`}
            });
            if(!res.ok){
                throw new Error(`Request failed (${res.status})`)
            }
    
            const json: UserResp = await res.json();
            setUsers(json.users);
            setTotalPages(json.totalPages);
        }
        catch(err){
            setError(err instanceof Error ? err.message : 'Something went wrong')
        }
        finally{
            setLoadnig(false);
        }
    }
    
    useEffect(() => {
        loadUsers();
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
        <div className="adminPageContainer">
            <h1 className="title slantBanner"><span>Manage Users</span></h1>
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
                        <th>Delete</th>
                    </tr>
                    </thead>
                    <tbody>
                    {users.map(user => (
                        <tr key = {user.id} className="userItem">
                            <td data-label="Username">{user.username}</td>
                            <td data-label="Email">{user.email}</td>
                            <td data-label="Role"><span className={`roleTag role${user.role.toUpperCase()}`}>{user.role}</span></td>
                            <td data-label="Created">{new Date(user.created_at).toLocaleDateString()}</td>
                            <td data-label="Delete"><button type='button' aria-label = 'Delete user' onClick={() => setDeletingUserId(user.id)}><Trash2 size={16} /></button></td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                
            </div>
            
            <div className = "listButtons">
                <button onClick={handleBackButton} disabled = {page <= 1 || loading} className='backButton halftoneButton'><span>&lsaquo; Back</span></button>
                <span>Page {page} / {totalPages}</span>
                <button onClick={handleNextButton} disabled = {page >= totalPages || loading}className='nextButton halftoneButton'><span>NEXT</span></button>
            </div>
            
            {deletingUser && (
                <DeleteUser user = {deletingUser} onClose={() => setDeletingUserId(null)} onChanged={loadUsers} />
            )}
        </div>
        <Footer />
        </>
    )
}