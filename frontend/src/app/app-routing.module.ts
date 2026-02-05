import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CvFormComponent } from './components/cv-form/cv-form.component';
import { UserListComponent } from './components/user-list/user-list.component';

const routes: Routes = [
  { path: '', component: UserListComponent },
  { path: 'add-user', component: CvFormComponent },
  { path: 'edit-user/:id', component: CvFormComponent },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }