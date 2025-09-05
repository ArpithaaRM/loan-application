import { Injectable } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LoanApplication } from '../../interfaces/loan-application.interface';
import { LoanApplicationService } from '../../services/loan-application.service';
import { CustomValidators } from '../../validators/form.validators';
import { FormUtils } from '../../utils/form.utils';

@Injectable()
export class EditFormService {

  constructor(private fb: FormBuilder) {}

  createEditForm(): FormGroup {
    return this.fb.group({
      // Personal Info
      firstName: ['', [Validators.required, Validators.minLength(2), CustomValidators.nameValidator]],
      lastName: ['', [Validators.required, Validators.minLength(2), CustomValidators.nameValidator]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, CustomValidators.indianPhoneValidator]],
      countryCode: ['+91', Validators.required],
      dateOfBirth: ['', [Validators.required, CustomValidators.ageValidator]],
      aadhaarNumber: ['', [Validators.required, CustomValidators.aadhaarValidator]],
      
      // Address
      address: this.fb.group({
        street: ['', Validators.required],
        city: ['', [Validators.required, CustomValidators.nameValidator]],
        state: ['', Validators.required],
        pinCode: ['', [Validators.required, CustomValidators.pinCodeValidator]]
      }),
      
      // Occupation
      occupationType: ['employed', Validators.required],
      
      // Conditional groups
      employment: this.fb.group({
        employer: [''],
        jobTitle: [''],
        annualIncome: [''],
        employmentType: ['full-time'],
        yearsEmployed: ['']
      }),
      
      education: this.fb.group({
        institution: [''],
        degree: [''],
        fieldOfStudy: [''],
        yearOfStudy: [''],
        expectedGraduation: [''],
        feeStructure: ['']
      }),
      
      otherOccupation: this.fb.group({
        occupationDescription: [''],
        sourceOfIncome: [''],
        monthlyIncome: ['']
      }),

      // Loan Details
      amount: ['', [
        Validators.required, 
        Validators.min(10000), 
        Validators.max(10000000), 
        CustomValidators.numericValidator
      ]],
      purpose: ['', Validators.required],
      duration: ['', Validators.required]
    });
  }

  populateForm(form: FormGroup, application: LoanApplication): void {
    form.patchValue({
      firstName: application.personalInfo.firstName,
      lastName: application.personalInfo.lastName,
      email: application.personalInfo.email,
      phone: application.personalInfo.phone,
      countryCode: application.personalInfo.countryCode,
      dateOfBirth: application.personalInfo.dateOfBirth,
      aadhaarNumber: application.personalInfo.aadhaarNumber,
      address: application.personalInfo.address,
      occupationType: application.personalInfo.occupationType,
      employment: application.personalInfo.employment,
      education: application.personalInfo.education,
      otherOccupation: application.personalInfo.otherOccupation,
      amount: application.amount,
      purpose: application.purpose,
      duration: application.duration
    });
  }

  updateOccupationValidators(form: FormGroup, occupationType: string): void {
    const employmentGroup = form.get('employment') as FormGroup;
    const educationGroup = form.get('education') as FormGroup;
    const otherGroup = form.get('otherOccupation') as FormGroup;

    // Clear all validators
    FormUtils.clearGroupValidators(employmentGroup);
    FormUtils.clearGroupValidators(educationGroup);
    FormUtils.clearGroupValidators(otherGroup);

    // Add appropriate validators
    switch (occupationType) {
      case 'employed':
        this.addEmploymentValidators(employmentGroup);
        break;
      case 'student':
        this.addEducationValidators(educationGroup);
        break;
      case 'other':
        this.addOtherOccupationValidators(otherGroup);
        break;
    }
  }

  private addEmploymentValidators(group: FormGroup): void {
    group.get('employer')?.setValidators([Validators.required]);
    group.get('jobTitle')?.setValidators([Validators.required]);
    group.get('annualIncome')?.setValidators([
      Validators.required, 
      Validators.min(1), 
      CustomValidators.numericValidator
    ]);
    group.get('yearsEmployed')?.setValidators([
      Validators.required, 
      Validators.min(0), 
      CustomValidators.decimalValidator
    ]);
    group.updateValueAndValidity();
  }

  private addEducationValidators(group: FormGroup): void {
    group.get('institution')?.setValidators([Validators.required]);
    group.get('degree')?.setValidators([Validators.required]);
    group.get('fieldOfStudy')?.setValidators([Validators.required]);
    group.get('yearOfStudy')?.setValidators([Validators.required]);
    group.get('expectedGraduation')?.setValidators([Validators.required]);
    group.get('feeStructure')?.setValidators([
      Validators.required, 
      Validators.min(1), 
      CustomValidators.numericValidator
    ]);
    group.updateValueAndValidity();
  }

  private addOtherOccupationValidators(group: FormGroup): void {
    group.get('occupationDescription')?.setValidators([Validators.required]);
    group.get('sourceOfIncome')?.setValidators([Validators.required]);
    group.get('monthlyIncome')?.setValidators([
      Validators.required, 
      Validators.min(1), 
      CustomValidators.numericValidator
    ]);
    group.updateValueAndValidity();
  }

  saveFormData(form: FormGroup, service: LoanApplicationService): void {
    const formValue = form.value;
    
    // Update personal info
    service.updatePersonalInfo({
      firstName: formValue.firstName,
      lastName: formValue.lastName,
      email: formValue.email,
      phone: formValue.phone,
      countryCode: formValue.countryCode,
      dateOfBirth: formValue.dateOfBirth,
      aadhaarNumber: formValue.aadhaarNumber,
      address: formValue.address,
      occupationType: formValue.occupationType,
      employment: formValue.employment,
      education: formValue.education,
      otherOccupation: formValue.otherOccupation
    });

    // Update loan details
    service.updateApplication({
      amount: formValue.amount,
      purpose: formValue.purpose,
      duration: formValue.duration
    });
  }

  isPersonalSectionValid(form: FormGroup): boolean {
    const personalFields = ['firstName', 'lastName', 'email', 'phone', 'dateOfBirth', 'aadhaarNumber'];
    const addressFields = ['address.street', 'address.city', 'address.state', 'address.pinCode'];
    
    const personalValid = personalFields.every(field => form.get(field)?.valid);
    const addressValid = addressFields.every(field => 
      FormUtils.getNestedControl(form, field)?.valid
    );

    return personalValid && addressValid;
  }

  isLoanSectionValid(form: FormGroup): boolean {
    const loanFields = ['amount', 'purpose', 'duration'];
    return loanFields.every(field => form.get(field)?.valid);
  }

  getPersonalErrorCount(form: FormGroup): number {
    const personalFields = ['firstName', 'lastName', 'email', 'phone', 'dateOfBirth', 'aadhaarNumber'];
    const addressFields = ['address.street', 'address.city', 'address.state', 'address.pinCode'];
    
    let errorCount = 0;
    
    personalFields.forEach(field => {
      const control = form.get(field);
      if (control?.invalid && control?.touched) errorCount++;
    });

    addressFields.forEach(field => {
      const control = FormUtils.getNestedControl(form, field);
      if (control?.invalid && control?.touched) errorCount++;
    });

    return errorCount;
  }

  getLoanErrorCount(form: FormGroup): number {
    const loanFields = ['amount', 'purpose', 'duration'];
    let errorCount = 0;
    
    loanFields.forEach(field => {
      const control = form.get(field);
      if (control?.invalid && control?.touched) errorCount++;
    });

    return errorCount;
  }
}