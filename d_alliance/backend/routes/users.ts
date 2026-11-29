import { Router, Request } from "express";
import { getUsers, type User } from '../lib/users'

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

export default userRouter;