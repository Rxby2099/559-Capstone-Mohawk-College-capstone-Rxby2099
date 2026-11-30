import { Router } from "express";
import { getUsers} from '../lib/users'
import { supabaseAdmin } from '../supabase-backend';

const userRouter = Router();

const PAGE_SIZE = 100;

userRouter.get('/', async (req, resp) => {
    const requested = parseInt(req.query.page as string, 10);
    const page = Number.isInteger(requested) && requested > 0 ? requested : 1;

    const from = (page - 1) * PAGE_SIZE;
    const {users, total} = await getUsers(from, from + PAGE_SIZE - 1);
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

    resp.json({users, page, pageSize: PAGE_SIZE, total, totalPages});
});

userRouter.delete('/:id', async (req, resp) =>{
    const id = req.params.id;
    if(id === resp.locals.userId){
        return resp.status(400).json({message: "You can't delete your own account"});
    }

    const { data: target, error: lookupError } = await supabaseAdmin.auth.admin.getUserById(id);
    if(lookupError || !target.user){
        return resp.status(404).json({message: 'User not found'});
    }

    if(target.user.app_metadata?.role === 'admin'){
        return resp.status(403).json({message: "Admin accounts can't be deleted"});
    }
})

export default userRouter;