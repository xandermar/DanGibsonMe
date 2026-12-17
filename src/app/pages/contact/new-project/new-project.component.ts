import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-new-project',
  templateUrl: './new-project.component.html',
  styleUrls: ['./new-project.component.scss'],
})
export class NewProjectComponent {
  hiringForm = {
    firstName: '',
    lastName: '',
    yourCompanyName: '',
    projectCompanyName: '',
    email: '',
    phone: '',
    jobDescription: '',
    rateRange: '',
    employmentType: '',
    workLocation: '',
    projectLocation: '',
  };

  submitting = false;
  submitSuccess = false;
  submitError = false;
  submitNotifications: string[] = [];

  constructor(private http: HttpClient) {}

  submitHiringForm(event: Event) {
    event.preventDefault();

    this.submitting = true;
    this.submitSuccess = false;
    this.submitError = false;
    this.submitNotifications = [];

    const formData = new FormData();
    formData.append('firstName', this.hiringForm.firstName);
    formData.append('lastName', this.hiringForm.lastName);
    formData.append('yourCompanyName', this.hiringForm.yourCompanyName);
    formData.append('projectCompanyName', this.hiringForm.projectCompanyName);
    formData.append('email', this.hiringForm.email);
    formData.append('phone', this.hiringForm.phone);
    formData.append('jobDescription', this.hiringForm.jobDescription);
    formData.append('rateRange', this.hiringForm.rateRange);
    formData.append('employmentType', this.hiringForm.employmentType);
    formData.append('workLocation', this.hiringForm.workLocation);
    if (this.hiringForm.projectLocation) {
      formData.append('projectLocation', this.hiringForm.projectLocation);
    }

    this.http
      .post<{ ok?: boolean; notifications?: unknown }>(
        'https://scripts.xdm.io/dangibson.php',
        formData,
        { headers: { Accept: 'application/json' } }
      )
      .subscribe({
        next: (response) => {
          this.submitting = false;
          const notifications = this.readNotifications(response);
          if (response?.ok === false) {
            this.submitError = true;
            this.submitNotifications = notifications;
            return;
          }
          this.submitSuccess = true;
          this.submitNotifications = notifications;
          this.hiringForm = {
            firstName: '',
            lastName: '',
            yourCompanyName: '',
            projectCompanyName: '',
            email: '',
            phone: '',
            jobDescription: '',
            rateRange: '',
            employmentType: '',
            workLocation: '',
            projectLocation: '',
          };
        },
        error: (error) => {
          this.submitting = false;
          this.submitError = true;
          this.submitNotifications = this.readNotifications(error?.error);
          console.error('Form submission error:', error);
          console.error('Error status:', error.status);
          console.error('Error message:', error.message);
          console.error('Error details:', error.error);
        },
      });
  }

  private readNotifications(body: unknown): string[] {
    let payload = body;
    if (typeof payload === 'string') {
      try {
        payload = JSON.parse(payload);
      } catch {
        return [];
      }
    }
    if (
      !payload ||
      typeof payload !== 'object' ||
      !('notifications' in payload)
    ) {
      return [];
    }
    const notifications = (payload as { notifications?: unknown }).notifications;
    if (!Array.isArray(notifications)) {
      return [];
    }
    return notifications.filter(
      (note): note is string => typeof note === 'string' && note.trim() !== ''
    );
  }
}
