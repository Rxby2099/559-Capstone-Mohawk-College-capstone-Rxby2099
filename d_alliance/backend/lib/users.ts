import supabase, { supabaseAdmin } from "../supabase-backend";

export type User = {
    id: number;
    username: string;
}

export async function getUsers(from: number, to: number): Promise<{users: User[]; total: number}>{
    const {data, count, error} = await supabaseAdmin
        .from('users')
        .select('id, username', { count: 'exact'})
        .order('username', {ascending: true})
        .range(from, to);

    if(error){
        console.error('Error reading list of users: ', error);
        return {users: [], total: 0};
    }

    return {users: data as User[], total: count ?? 0};
}