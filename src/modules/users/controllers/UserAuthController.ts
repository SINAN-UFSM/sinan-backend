import type { Request, Response, NextFunction } from 'express';
import type {
    UserAuthServicePort,
    LoginResponseDTO,
} from '#modules/users/ports/UserAuthServicePort';
import type { UserResponseDTO } from '#modules/users/ports/UserCrudServicePort';
import { UnauthorizedError } from '#shared/errors/HttpErrors';

import {
    loginSchema,
    refreshTokenSchema
} from '#modules/users/ports/UserAuthServicePort';

class UserAuthController {
    private userAuthService: UserAuthServicePort;

    constructor(userAuthService: UserAuthServicePort) {
        this.userAuthService = userAuthService;
    }

    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const requestData = loginSchema.parse(req.body);

            const response: LoginResponseDTO = await this.userAuthService.login(requestData);

            res.status(200).json(response);
            return;
        } catch (error: unknown) {
            next(error);
        }
    }

    async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { refresh } = refreshTokenSchema.parse(req.body);

            await this.userAuthService.logout(refresh);

            res.status(200).json({ message: 'Logged out successfully' });
            return;
        } catch (error: unknown) {
            next(error);
        }
    }

    async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { refresh } = refreshTokenSchema.parse(req.body);

            const response: LoginResponseDTO = await this.userAuthService.refresh(refresh);

            res.status(200).json(response);
            return;
        } catch (error: unknown) {
            next(error);
        }
    }

    async me(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            if (!req.user) {
                throw new UnauthorizedError('User is not authenticated');
            }

            const user: UserResponseDTO = await this.userAuthService.getAuthenticatedUser(req.user.id);

            res.status(200).json(user);
            return;
        } catch (error: unknown) {
            next(error);
        }
    }
}

export { UserAuthController };