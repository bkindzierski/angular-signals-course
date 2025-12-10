import {inject, Injectable} from "@angular/core";
import { HttpClient, HttpContext } from "@angular/common/http";
import {environment} from "../../environments/environment.development";
import {firstValueFrom} from "rxjs";
import {Course} from "../models/course.model";
import {GetCoursesResponse} from "../models/get-courses.response";
import { SkipLoading } from "../loading/skip-loading.component";


@Injectable({
  providedIn: "root"
})
export class CoursesService {
  
  env = environment;
  http = inject(HttpClient);
  
  async loadAllCourses():Promise<Course[]>{
    
    const courses$ = 
      this.http.get<GetCoursesResponse>(`${this.env.apiRoot}/courses`,
        {
          /**this is how we can skip the loading indicator */
          //context: new HttpContext().set(SkipLoading, true)
        });

    //** firstValueFrom converts to a promise return*/
    const response = await firstValueFrom(courses$)
    return response.courses;
    //async automatically returns this empty array as a promise 
    //return [];
  }

  //
  async getCourseById(courseId: string): Promise<Course>{
    const course$ =
          this.http.get<Course>(`${this.env.apiRoot}/courses/${courseId}`)
        return await firstValueFrom(course$)
       
  }

  //
  async createCourse(course: Partial<Course>) : Promise<Course>{
      const course$ = this.http.post<Course>(`${this.env.apiRoot}/courses`, course);
      //** firstValueFrom converts to a promise return*/
      return firstValueFrom(course$);
  }

  //
  async saveCourse (courseId: string, changes :Partial<Course>): Promise<Course>{
    const course$ = this.http.put<Course>(`${this.env.apiRoot}/courses/${courseId}`, changes);
    //** firstValueFrom converts to a promise return*/
    return firstValueFrom(course$);
  }

  async deleteCourse(courseId:string){
    const delete$ = this.http.delete<Course>(`${this.env.apiRoot}/courses/${courseId}`);
    //** firstValueFrom converts to a promise return*/
    return firstValueFrom(delete$);
  }
}
