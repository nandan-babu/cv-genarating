import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface User {
  id?: number;
  name: string;
  email: string;
  phone: string;
  professional_summary: string;
  work_experience: WorkExperience[];
  education: Education[];
  certifications?: Certification[];
  skills: string[];
  created_at?: string;
}

export interface WorkExperience {
  company: string;
  position: string;
  start_date: string;
  end_date: string;
  description: string;
}

export interface Education {
  institution: string;
  degree: string;
  start_date: string;
  end_date: string;
}

export interface Certification {
  name: string;
  issuing_organization: string;
  issue_date: string;
}

@Injectable({
  providedIn: 'root'
})
export class CvService {
  private apiUrl = 'http://localhost:3001/api';

  constructor(private http: HttpClient) { }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`);
  }

  getUser(id: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/${id}`);
  }

  createUser(user: User): Observable<any> {
    return this.http.post(`${this.apiUrl}/users`, user);
  }

  updateUser(id: number, user: User): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/${id}`, user);
  }

  generatePDF(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/users/${id}/pdf`, { responseType: 'blob' });
  }
}