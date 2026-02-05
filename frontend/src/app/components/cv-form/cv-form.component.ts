import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CvService, User } from '../../services/cv.service';

@Component({
  selector: 'app-cv-form',
  templateUrl: './cv-form.component.html',
  styleUrls: ['./cv-form.component.css']
})
export class CvFormComponent implements OnInit {
  cvForm: FormGroup;
  isEditMode = false;
  userId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private cvService: CvService,
    public router: Router,
    private route: ActivatedRoute
  ) {
    this.cvForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      professional_summary: [''],
      work_experience: this.fb.array([]),
      education: this.fb.array([]),
      certifications: this.fb.array([]),
      skills: this.fb.array([])
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.userId = +params['id'];
        this.loadUser(this.userId);
      }
    });
  }

  loadUser(id: number): void {
    this.cvService.getUser(id).subscribe(user => {
      this.cvForm.patchValue({
        name: user.name,
        email: user.email,
        phone: user.phone,
        professional_summary: user.professional_summary
      });

      // Clear existing arrays
      while (this.work_experience.length !== 0) {
        this.work_experience.removeAt(0);
      }
      while (this.education.length !== 0) {
        this.education.removeAt(0);
      }
      while (this.certifications.length !== 0) {
        this.certifications.removeAt(0);
      }
      while (this.skills.length !== 0) {
        this.skills.removeAt(0);
      }

      user.work_experience?.forEach(work => this.addWorkExperience(work));
      user.education?.forEach(edu => this.addEducation(edu));
      user.certifications?.forEach(cert => this.addCertification(cert));
      user.skills?.forEach(skill => this.addSkill(skill));
    });
  }

  get work_experience(): FormArray {
    return this.cvForm.get('work_experience') as FormArray;
  }

  get education(): FormArray {
    return this.cvForm.get('education') as FormArray;
  }

  get certifications(): FormArray {
    return this.cvForm.get('certifications') as FormArray;
  }

  get skills(): FormArray {
    return this.cvForm.get('skills') as FormArray;
  }

  addWorkExperience(data?: any): void {
    const startDate = data?.start_date ? new Date(data.start_date).toISOString().split('T')[0] : '';
    const endDate = data?.end_date ? new Date(data.end_date).toISOString().split('T')[0] : '';

    this.work_experience.push(this.fb.group({
      company: [data?.company || '', Validators.required],
      position: [data?.position || '', Validators.required],
      start_date: [startDate, Validators.required],
      end_date: [endDate, Validators.required],
      description: [data?.description || '']
    }));
  }

  removeWorkExperience(index: number): void {
    this.work_experience.removeAt(index);
  }

  addEducation(data?: any): void {
    const startDate = data?.start_date ? new Date(data.start_date).toISOString().split('T')[0] : '';
    const endDate = data?.end_date ? new Date(data.end_date).toISOString().split('T')[0] : '';

    this.education.push(this.fb.group({
      institution: [data?.institution || '', Validators.required],
      degree: [data?.degree || '', Validators.required],
      start_date: [startDate, Validators.required],
      end_date: [endDate, Validators.required]
    }));
  }

  removeEducation(index: number): void {
    this.education.removeAt(index);
  }

  addCertification(data?: any): void {
    const issueDate = data?.issue_date ? new Date(data.issue_date).toISOString().split('T')[0] : '';

    this.certifications.push(this.fb.group({
      name: [data?.name || '', Validators.required],
      issuing_organization: [data?.issuing_organization || '', Validators.required],
      issue_date: [issueDate, Validators.required]
    }));
  }

  removeCertification(index: number): void {
    this.certifications.removeAt(index);
  }

  addSkill(skill?: string): void {
    this.skills.push(this.fb.control(skill || '', Validators.required));
  }

  removeSkill(index: number): void {
    this.skills.removeAt(index);
  }

  onSubmit(): void {
    if (this.cvForm.valid) {
      const formData: User = {
        ...this.cvForm.value,
        skills: this.cvForm.value.skills.filter((s: string) => s && s.trim())
      };

      if (this.isEditMode && this.userId) {
        this.cvService.updateUser(this.userId, formData).subscribe({
          next: () => this.router.navigate(['/']),
          error: (err) => console.error('Error updating user:', err)
        });
      } else {
        this.cvService.createUser(formData).subscribe({
          next: () => this.router.navigate(['/']),
          error: (err) => console.error('Error creating user:', err)
        });
      }
    }
  }
}