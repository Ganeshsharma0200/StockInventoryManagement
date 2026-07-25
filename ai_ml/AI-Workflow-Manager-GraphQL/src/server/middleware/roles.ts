import { AccessControl } from 'role-acl';
import { Request, Response, NextFunction } from 'express';

const ac = new AccessControl();

// Define roles and permissions
ac.grant('user')
    .execute('read').on('workflow')
    .execute('create').on('workflow')
    .execute('update').on('own_workflow')
    .execute('delete').on('own_workflow');

ac.grant('admin')
    .extend('user')
    .execute('update').on('workflow')
    .execute('delete').on('workflow')
    .execute('manage').on('users');

export const checkPermission = (action: string, resource: string) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const permission = ac.can(req.user.role)[action](resource);
            if (permission.granted) {
                next();
            } else {
                res.status(403).json({ error: 'Permission denied' });
            }
        } catch (error) {
            res.status(500).json({ error: 'Permission check failed' });
        }
    };
};
