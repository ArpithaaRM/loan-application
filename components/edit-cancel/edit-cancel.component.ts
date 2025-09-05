import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule, Save, X, ArrowLeft, Edit, AlertCircle, User, CreditCard } from 'lucide-angular';
import { LoanApplicationService } from '../../services/loan-application.service';
import { FormUtils } from '../../utils/form.utils';
import { CustomValidators, getValidationMessage } from '../../validators/form.validators';
import { OCCUPATION_TYPES, EMPLOYMENT_TYPES, INDIAN_STATES, LOAN_PURPOSES, LOAN_DURATIONS } from '../../constants/form-options.constants';
import { EditFormService } from './edit-form.service';

@Component({
  selector: 'app-edit-cancel',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideAngularModule
  ],
  templateUrl: './edit-cancel.component.html',
  styleUrls: ['./edit-cancel.component.css'],
  providers: [EditFormService]
})
export class EditCancelComponent implements OnInit {
  
  editForm: FormGroup;
  activeSection: 'personal' | 'loan' | 'documents' = 'personal';
  hasUnsavedChanges = false;
  
  // Icons
  readonly SaveIcon = Save;
  readonly XIcon = X;
  readonly ArrowLeftIcon = ArrowLeft;
  readonly EditIcon = Edit;
  readonly AlertCircleIcon = AlertCircle;
  readonly UserIcon = User;
  readonly CreditCardIcon = CreditCard;

  // Constants
  readonly occupationTypes = OCCUPATION_TYPES;
  readonly employmentTypes = EMPLOYMENT_TYPES;
  readonly indianStates = INDIAN_STATES;
  readonly loanPurposes = LOAN_PURPOSES;
  readonly loanDurations = LOAN_DURATIONS;

  constructor(
    private fb: FormBuilder,
    protected loanApplicationService: LoanApplicationService,
    private router: Router,
    private editFormService: EditFormService
  ) {
    this.editForm = this.editFormService.createEditForm();
  }

  ngOnInit(): void {
    this.initializeForm();
    this.setupFormWatchers();
  }

  private initializeForm(): void {
    const currentApplication = this.loanApplicationService.application();
    this.editFormService.populateForm(this.editForm, currentApplication);
  }

  private setupFormWatchers(): void {
    this.editForm.valueChanges.subscribe(() => {
      this.hasUnsavedChanges = true;
    });

    this.editForm.get('occupationType')?.valueChanges.subscribe(value => {
      this.editFormService.updateOccupationValidators(this.editForm, value);
    });

    // Initialize occupation fields
    this.editFormService.updateOccupationValidators(
      this.editForm, 
      this.editForm.get('occupationType')?.value || 'employed'
    );
  }

  // Navigation Methods
  onBack(): void {
    if (this.hasUnsavedChanges && !this.confirmUnsavedChanges()) return;
    this.navigateToReview();
  }

  onCancel(): void {
    if (this.hasUnsavedChanges) {
      const confirm = window.confirm('Are you sure you want to cancel all changes and start over?');
      if (!confirm) return;
      
      this.loanApplicationService.resetApplication();
      this.router.navigate(['/user/loan-application/personal']);
    } else {
      this.navigateToReview();
    }
  }

  onSave(): void {
    if (this.editForm.valid) {
      this.editFormService.saveFormData(this.editForm, this.loanApplicationService);
      this.hasUnsavedChanges = false;
      this.navigateToReview();
    } else {
      FormUtils.markFormGroupTouched(this.editForm);
    }
  }

  private confirmUnsavedChanges(): boolean {
    return window.confirm('You have unsaved changes. Are you sure you want to go back?');
  }

  private navigateToReview(): void {
    this.loanApplicationService.navigateTo('review');
    this.router.navigate(['/user/loan-application/review']);
  }

  // Form Validation Helpers
  getFieldError(fieldPath: string): string {
    const control = FormUtils.getNestedControl(this.editForm, fieldPath);
    if (control?.errors && control.touched) {
      return getValidationMessage(fieldPath, control.errors);
    }
    return '';
  }

  isFieldInvalid(fieldPath: string): boolean {
    return FormUtils.isFieldInvalid(this.editForm, fieldPath);
  }

  get currentOccupationType(): string {
    return this.editForm.get('occupationType')?.value || 'employed';
  }

  // Utility Methods
  formatCurrency(event: any, controlName: string): void {
    FormUtils.formatCurrencyInput(event, this.editForm, controlName);
  }

  // Section Validation
  isPersonalSectionValid(): boolean {
    return this.editFormService.isPersonalSectionValid(this.editForm);
  }

  isLoanSectionValid(): boolean {
    return this.editFormService.isLoanSectionValid(this.editForm);
  }

  getPersonalErrorCount(): number {
    return this.editFormService.getPersonalErrorCount(this.editForm);
  }

  getLoanErrorCount(): number {
    return this.editFormService.getLoanErrorCount(this.editForm);
  }
}