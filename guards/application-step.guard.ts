import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { LoanApplicationService } from '../services/loan-application.service';

@Injectable({
  providedIn: 'root'
})
export class ApplicationStepGuard implements CanActivate {

  constructor(
    private loanApplicationService: LoanApplicationService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const targetPath = route.routeConfig?.path;
    const currentApplication = this.loanApplicationService.getCurrentApplication();

    // Define step validation logic
    switch (targetPath) {
      case 'personal':
        // Always allow access to first step
        return true;

      case 'loan-docs':
        // Check if personal info is complete
        if (this.loanApplicationService.validatePersonalInfo()) {
          return true;
        }
        this.router.navigate(['/user/loan-application/personal']);
        return false;

      case 'review':
        // Check if personal info and loan details are complete
        if (this.loanApplicationService.validatePersonalInfo() && 
            this.loanApplicationService.validateLoanDetails()) {
          return true;
        }
        // Navigate to the appropriate incomplete step
        if (!this.loanApplicationService.validatePersonalInfo()) {
          this.router.navigate(['/user/loan-application/personal']);
        } else {
          this.router.navigate(['/user/loan-application/loan-docs']);
        }
        return false;

      case 'submitted':
        // Only allow if application has been submitted
        if (currentApplication.status === 'submitted' || currentApplication.status === 'pending') {
          return true;
        }
        this.router.navigate(['/user/loan-application/review']);
        return false;

      case 'edit':
        // Allow edit if application exists but not yet submitted
        if (currentApplication.status !== 'submitted') {
          return true;
        }
        this.router.navigate(['/user/loan-application/review']);
        return false;

      default:
        return true;
    }
  }
}