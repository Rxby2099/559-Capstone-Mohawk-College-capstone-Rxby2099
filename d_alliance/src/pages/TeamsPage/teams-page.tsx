import './teams-page.css'

import TeamCard from '@/components/TeamCard/team-card'
import Header from '@/components/header-&-footer/header'
import Footer from '@/components/header-&-footer/footer'

import CreateTeam from '@/components/forms/team-creation-form/team-creation-form'
import EditTeam from '@/components/forms/edit-team-form/edit-team-form'
import DeleteTeam from '@/components/forms/delete-forms/delete-team-form'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { fetchTeamsAndCharacters, type Team } from '@/lib/teams'
import PaintTitle from '@/components/paint-title/paint-title'

export default function TeamsPage() {
    const {user} = useAuth();
    const [teams, setTeams] = useState<Team[]>([]);
    const [showCreateTeam, setShowCreateTeam] = useState(false);
    const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
    const editingTeam = teams.find(t => t.id === editingTeamId);
    const [deletingTeamId, setDeletingTeamId] = useState<string | null>(null)
    const deletingTeam = teams.find(t => t.id === deletingTeamId);

    async function loadTeams() {
        if(!user) return;
        try{
            setTeams(await fetchTeamsAndCharacters());
        }
        catch(error){
            console.error('Error fetching teams: ', error);
        }
    }

    useEffect(() =>{
        loadTeams();
    }, [user])

    return(
        <>
            <Header/>
            <div className='teamsPageContainer'>
                <PaintTitle text="Teams" />
                <div className='teamsContent'>
                    <div className='teamsHeader'>
                        <div className="slantBanner"><span>My Teams · {teams.length}</span></div>
                        <button type='button' className='createTeamButton slantButton' onClick={() => setShowCreateTeam(true)}>
                            <span>Create Team</span>
                        </button>
                    </div>
                    {showCreateTeam && (
                        <CreateTeam
                            onClose={() => setShowCreateTeam(false)}
                            onCreated={loadTeams} 
                        />
                    )}
                    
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
            <Footer/>
        </>
    )
}