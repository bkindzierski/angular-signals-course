import {Injectable} from "@angular/core";
import {environment} from "../../environments/environment.development";
import {Course} from "../models/course.model";


@Injectable({
  providedIn: "root"
})
export class CoursesServiceWithFetch {

  env = environment;

  async loadAllCourses():Promise<Course[]> {
    
    const response = await fetch(`${this.env.apiRoot}/courses`);
    const payload = await response.json();
    return payload.courses;
    
    /**we do not need to do this when using async:
    //return Promise.resolve(payload.courses) **/
    //**async automatically returns this empty array as a promise 
    //return [];
  }

  //
  async createCOurse(course: Partial<Course>){
    const response = await fetch(`${this.env.apiRoot}/courses`, {
      method: "POST",
      headers: {
        'Content-Type:': "application/json"
      },
      body: JSON.stringify(course)
    })
    return response.json();
  }

  //
  async saveCourse(courseId:string, changes: Partial<Course>): Promise<Course>{

    const response = await fetch(`${this.env.apiRoot}/courses/${courseId}}`, {
      method: "PUT",
      headers: {
        'Content-Type:': "application/json"
      },
      body: JSON.stringify(changes)
    });
    return response.json();  
  }

  //
  async deleteCourse(courseId:string) :Promise<void>{

    const response = await fetch(`${this.env.apiRoot}/courses/${courseId}`, {
      method: "DELETE",
      headers: {
        'Content-Type:': "application/json"
      }      
    });
  }

}
