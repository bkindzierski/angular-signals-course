import {Component, effect, inject, signal} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialog, MatDialogConfig, MatDialogRef} from "@angular/material/dialog";
import {Course} from "../models/course.model";
import {EditCourseDialogData} from "./edit-course-dialog.data.model";
import {CoursesService} from "../services/courses.service";
import {LoadingIndicatorComponent} from "../loading/loading.component";
import {FormBuilder, ReactiveFormsModule} from '@angular/forms';
import {CourseCategoryComboboxComponent} from "../course-category-combobox/course-category-combobox.component";
import {CourseCategory} from "../models/course-category.model";
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'edit-course-dialog',
  standalone: true,
  imports: [
    LoadingIndicatorComponent,
    ReactiveFormsModule,
    CourseCategoryComboboxComponent
  ],
  templateUrl: './edit-course-dialog.component.html',
  styleUrl: './edit-course-dialog.component.scss'
})
export class EditCourseDialogComponent {

  fb = inject(FormBuilder);
  dialogRef= inject(MatDialogRef)

  data: EditCourseDialogData = inject (MAT_DIALOG_DATA);

  form = this.fb.group({
      title: [''],
      longDescription:[''],
      //category:[''],
      iconUrl:[''] 
    });
    courseServie = inject(CoursesService)

    category = signal<CourseCategory>("BEGINNER");

    constructor(){
      
      this.form.patchValue({
        
        title: this.data?.course?.title,
        longDescription:this.data?.course?.longDescription,
        //category: this.data?.course?.category,
        iconUrl: this.data?.course?.iconUrl
      });
      this.category.set(this.data?.course?.category ?? "BEGINNER");

      effect(()=>{
        console.log(`Course category bi-directional binding:  ${this.category()}`);
      });
    }
    
    onClose(){
      //this.dialogRef.close({title: 'see its working'});
      this.dialogRef.close();
    }

    async onSave(){
      const courseProps = this.form.value as Partial<Course>;
      courseProps.category = this.category();

      if(this.data?.mode === 'update'){
        await this.saveCourse(this.data?.course!.id, courseProps)
      }
      else if(this.data?.mode === 'create'){
        this.createCourse(courseProps);
      }
    }

    async createCourse(course: Partial<Course>){

      try{
        const newCourse = await this.courseServie.createCourse(course);
        this.dialogRef.close(newCourse);
      }
      catch(err){
        console.log(err);
        alert('Error creating the course');
      }
    }
    //
    async saveCourse(courseId:string, changes:Partial<Course>){
      try{
        const updatedCourse = this.courseServie.saveCourse(courseId, changes);
        this.dialogRef.close(updatedCourse);
      }
      catch(err){
        console.log(err);
        alert(`Failed to save the course`);
      }
    }
}

export async function openEditCourseDialog(dialog: MatDialog, data:EditCourseDialogData){

  const config = new MatDialogConfig();
  config.disableClose = true;
  config.autoFocus = true;
  config.width = '400px'  
  config.data = data;
  
  const close$ = dialog.open(    
      EditCourseDialogComponent, 
      config).afterClosed();

  return firstValueFrom(close$)
}