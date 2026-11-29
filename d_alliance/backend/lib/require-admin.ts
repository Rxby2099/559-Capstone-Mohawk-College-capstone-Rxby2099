import type { Request, Response, NextFunction } from 'express';
import supabase from '../supabase-backend';

export async function requireAdmin(req: Request, resp: Response, next: NextFunction){
    const header = req.headers.authorization ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';

    if(!token){
        return resp.status(401).json({message: 'Not logged in'});
    }

    const { data, error } = await supabase.auth.getUser(token);

    if(error || !data.user){
        return resp.status(401).json({message: 'Invalid session'});
    }

    if(data.user.app_metadata?.role !== 'admin'){
        return resp.status(403).json({message: 'Admins only'});
    }

    resp.locals.userId = data.user.id;
    next();
}