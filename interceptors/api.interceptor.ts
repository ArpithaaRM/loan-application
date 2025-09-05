import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { LoadingService } from '../services/loading.service';

@Injectable()
export class ApiInterceptor implements HttpInterceptor {

  constructor(private loadingService: LoadingService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Show loading indicator
    this.loadingService.setLoading(true);

    // Add common headers
    const apiReq = req.clone({
      setHeaders: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        // Add authorization header if available
        // 'Authorization': `Bearer ${this.getAuthToken()}`
      }
    });

    return next.handle(apiReq).pipe(
      catchError((error: HttpErrorResponse) => {
        // Handle HTTP errors globally
        console.error('HTTP Error:', error);
        
        let errorMessage = 'An unexpected error occurred';
        
        if (error.error instanceof ErrorEvent) {
          // Client-side error
          errorMessage = error.error.message;
        } else {
          // Server-side error
          switch (error.status) {
            case 400:
              errorMessage = 'Invalid request. Please check your input.';
              break;
            case 401:
              errorMessage = 'Unauthorized. Please login again.';
              break;
            case 403:
              errorMessage = 'Access forbidden.';
              break;
            case 404:
              errorMessage = 'Resource not found.';
              break;
            case 500:
              errorMessage = 'Internal server error. Please try again later.';
              break;
            default:
              errorMessage = `Error ${error.status}: ${error.message}`;
          }
        }

        // Could integrate with notification service here
        console.error('Error message:', errorMessage);
        
        return throwError(() => new Error(errorMessage));
      }),
      finalize(() => {
        // Hide loading indicator
        this.loadingService.setLoading(false);
      })
    );
  }

  private getAuthToken(): string | null {
    // Get token from localStorage or service
    return localStorage.getItem('authToken');
  }
}