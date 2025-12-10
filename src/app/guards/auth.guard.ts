import { ActivatedRouteSnapshot, CanActivateFn, RouterStateSnapshot } from "@angular/router";
import { inject } from "@angular/core";
import { AuthService } from "../services/auth.service";
import { Router } from "express";

export const isUserAuthenticated: CanActivateFn = 
    (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {

        const router = inject(Router)
        const authService = inject(AuthService);
        if(authService.isLoggedin()){
            return true;
        }
        else{
            return router.parseUrl('/login');
        }
}