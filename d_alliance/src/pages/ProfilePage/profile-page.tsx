import './profile-page.css'

import Header from '../../components/header-&-footer/header'
import Footer from '../../components/header-&-footer/footer'
import EditTeam from '@/components/forms/edit-team-form/edit-team-form'
import DeleteTeam from '@/components/forms/delete-forms/delete-team-form'
import TeamCard from '../../components/TeamCard/team-card'
import supabase from '@/lib/supabase-frontend'
import { useNavigate } from 'react-router-dom'
import { fetchTeamsAndCharacters, type Team } from '@/lib/teams'
import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import EditProfile from '@/components/forms/edit-profile-form/edit-profile-form'
import ChangePic from '@/components/forms/profile-pic-form/profile-pic-form'

export default function ProfilePage() {

    type UserProfile = {
        username: string;
        email: string;
        created_at: string;
        profile_pic: string;
    }

    const navigate = useNavigate();
    const { user} = useAuth();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [showEditProfile, setShowEditProfile] = useState(false);
    const [teams, setTeams] = useState<Team[]>([]);
    const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
    const editingTeam = teams.find(t => t.id === editingTeamId);
    const [deletingTeamId, setDeletingTeamId] = useState<string | null>(null)
    const deletingTeam = teams.find(t => t.id === deletingTeamId);
    const [showChangePic, setShowChangePic] = useState(false);

    /**
     * Queries the database to retrieve the users username, email and created_at time
     * 
     * @returns returns an object of the users username, email, and time created all unpacked from data
     */
    async function fetchProfile() {

        if (!user) return;

        const { data, error} = await supabase
            .from('users')
            .select('username, email, created_at, profile_pic')
            .eq('id', user.id)
            .single();

        if (error) {
            console.error('Error fetching profile:', error)
            return;
        }

        setProfile(data);
    }

    useEffect(() => {
        fetchProfile();
    }, [user])

    async function loadTeams() {
        if (!user) return;
        try {
            setTeams(await fetchTeamsAndCharacters());
        } catch (error) {
            console.error('Error fetching teams: ', error);
        }
    }
    
    useEffect(() => {
        loadTeams();
    }, [user])


    /**
     * handles the logging out functionality, calling supase's built in signout
     */
    async function handleLogout() {
        await supabase.auth.signOut();
        navigate('/login');
    }



    return(
        <>
            <Header/>
            <main id = "pageContentWrapper">
                <div id = "profileWrapper">
                <h1 className='visuallyHidden'>Your Profile Page</h1>
                    
                    <div className='profileSection'>
                        <div className="playerCard">
                            <div className='profilePicSection'>
                                <div className="profilePicCircle">
                                    <img src = {`/avatars/${profile?.profile_pic ?? 'nameku'}.png`} alt="profile picture" />
                                </div>
                                <button type = 'button' className = "changePicLink" onClick={() => setShowChangePic(true)}>Change Picture</button>
                                {showChangePic && (
                                    <ChangePic
                                        currentPic={profile?.profile_pic ?? 'nameku'}
                                        onClose={() => setShowChangePic(false)}
                                        onUpdate={fetchProfile} 
                                    />
                                )}                           
                            </div>
                            <div className='informationSection'>
                                <h2>Username: </h2>
                                <p>{profile?.username ?? 'Loading...'}</p>

                                <h2>Email: </h2>
                                <p>{profile?.email ?? 'Loading...'}</p>

                                <h2>Date Joined: </h2>
                                <p>{profile ? new Date(profile.created_at).toLocaleDateString() : 'Loading...'}</p>
                                <div className='profileButtons'>
                                    <button id='editProfile' className='slantButton blue' type='button' onClick={() => setShowEditProfile(true)}><span>Edit Profile</span></button>
                                    <button id='logoutButton' className='slantButton white' type='button' onClick={handleLogout}><span>Log Out</span></button>
                                </div>

                                {showEditProfile && (
                                    <EditProfile 
                                    onClose={() => setShowEditProfile(false)}
                                    onUpdate={fetchProfile} />
                                )}
                            </div>
                        </div>
                        <div className='teamsSection'>
                            <h3 id = "teamTitle" className='slantBanner'><span>Teams</span></h3>
                            {teams.map(team => (
                                <TeamCard key = {team.id} name = {team.name} members = {team.members} onEdit = {() => setEditingTeamId(team.id)} onDelete = {() => setDeletingTeamId(team.id)} />
                            ))}
                             {editingTeam && (
                                <EditTeam team = {editingTeam} onClose = {() => setEditingTeamId(null)} onChanged = {loadTeams} />
                            )}
                            {deletingTeam && (
                                <DeleteTeam team = {deletingTeam} onClose={() => setDeletingTeamId(null)} onChanged={loadTeams} />
                            )}
                        </div>
                    </div>
                </div>
            </main>
            <Footer/>
        </>
    )
}