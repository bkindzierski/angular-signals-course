import {afterNextRender, Component, computed, effect, inject, Injector, OnInit, signal, viewChild} from '@angular/core';
import {CoursesService} from "../services/courses.service";
import {Course, sortCoursesBySeqNo} from "../models/course.model";
import {MatTab, MatTabGroup} from "@angular/material/tabs";
import {CoursesCardListComponent} from "../courses-card-list/courses-card-list.component";
import {MatDialog} from "@angular/material/dialog";
import {MessagesService} from "../messages/messages.service";
import {catchError, from, throwError} from "rxjs";
import {toObservable, toSignal, outputToObservable, outputFromObservable} from "@angular/core/rxjs-interop";
import { CoursesServiceWithFetch } from '../services/courses-fetch.service';
import { openEditCourseDialog } from '../edit-course-dialog/edit-course-dialog.component';
import { LoadingService } from '../loading/loading.service';
import { MatTooltip } from '@angular/material/tooltip';

type Counter = {
    value:number;
};

@Component({
    selector: 'home',
    standalone: true,
    //signals:true,
    imports: [
        MatTabGroup,
        MatTab,        
        MatTooltip,
        CoursesCardListComponent
    ],
    templateUrl: './home.component.html',
    styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit{

    // values = signal<number[]>([0]);
    // counter = signal(0);
   
    injector = inject(Injector);

    /** hash symbol here makes this variable private */
    #courses = signal<Course[]>([]);

    /**this is the same is dependency injection in the constructor just a different way of hanlding */
    dialog = inject(MatDialog)
    courseService = inject(CoursesService);
    //courseService = inject(CoursesServiceWithFetch);   
    //loadingService = inject(LoadingService);
    messageService = inject(MessagesService);

    beginnersList = viewChild('beginnersList', 
    {
       read: MatTooltip
    });


    /***********************************/
    begginerCourses = computed(() =>{
        const courses = this.#courses();
        return courses.filter(course => course.category === 'BEGINNER')
    });

    advancedCourses = computed(() =>{
        const courses = this.#courses();
        return courses.filter(course => course.category === 'ADVANCED')
    });

    //courses$ = toObservable(this.#courses);



    constructor(){
        
        //this.courses$.subscribe(courses=> console.log('courses$', courses));
        
        this.loadCourses()
            //.then(() => console.log('All courses loaded', this.#courses()));
       
        effect(() => {
            //console.log('begginersList', this.beginnersList())
            //console.log('advancedCourses', this.advancedCourses())
        });
            
        effect(() => {
            // console.log('begginerCourses', this.begginerCourses())
            // console.log('advancedCourses', this.advancedCourses())
        });

        /**new life cycle hook could loadd data here */
        // afterNextRender(() =>{
        //     this.loadCourses()
        //     .then(() => console.log('All courses loaded', this.courses()));
        // });
        
            
        /**effects are callled after the signal components trigger a change typically put in the constructor*/
        // effect(()=>{
        //     console.log(`counter value: ${this.counter()}`)
        // });
    }

    ngOnInit(){
        // this.loadCourses()
        // .then(() => console.log('All courses loaded', this.courses()));
    }
    async onAddCourse(){
       const newCourse = await openEditCourseDialog(this.dialog,{
            mode:'create',
            title: 'Create New Course'
        });

        if(!newCourse){
            return;  
        }  
        const newCourses = [
            ...this.#courses(),
            newCourse
        ]
        this.#courses.set(newCourses)

    }
        
    //commented out load courses with signal below
    //courses$ = from(this.courseService.loadAllCourses());
    
    onToObservableExample(){
                
        // const courses = toSignal(this.courses$, {injector: this.injector});
        // effect(() => {
        //     console.log(`courses`, courses());

        // },
        // {
        //     injector: this.injector
        // })


        /** */
        // const numbers = signal(0);
        // numbers.set(1);
        // numbers.set(2);
        // numbers.set(3);
        // //toObservable converts a signal to an observable
        // const numbers$ = toObservable(numbers,{ injector: this.injector});
        // numbers.set(4);
        // numbers$.subscribe(val=>{console.log(`numbers$: `, val)});
        // //numbers.set(5);

        // /** */
        // const courses$ = toObservable(this.#courses,{
        //     injector: this.injector
        // });

        // courses$.subscribe(courses=> console.log('courses$', courses));
    }

    onCourseUpdated(updatedCourse: Course){
        const courses = this.#courses();
        const newCourses = courses.map(course =>(
            course.id === updatedCourse.id ? updatedCourse : course
        ));
        this.#courses.set(newCourses);
    }

    async onCourseDeleted(courseId: string){
        try{
            await this.courseService.deleteCourse(courseId);
            const courses = this.#courses();
            const newCourswes =  courses.filter(course=> course.id !== courseId)
            this.#courses.set(newCourswes);
        }
        catch(err){
            console.log('err: ', err);
            alert('Error deleting Course');
        }
    }

    async loadCourses(){
        try{
            //this.loadingService.loadingOn();
            const courses = await this.courseService.loadAllCourses();        
            this.#courses.set(courses.sort(sortCoursesBySeqNo));
        }
        catch(err){
            /** adding of message service instaed of alert */
            this.messageService.showMessage('Error Loading Courses', 'error')
            //alert(`Error loading courses!`);
            console.log('error: ', err);
        }
        finally{
            //this.loadingService.loadingOff();
        }    
    }

    //counter = signal(0).asReadonly();
    // counter = signal<Counter>({
    //     value: 100
    // });

    //readonly signals when computed
    tenXCounter = computed(() =>{
        //const val = this.counter();        
        //return val * 10;

    });

    hundredXCounter = computed(() =>{        
        // const val = this.tenXCounter();
        // return val * 10;
    });
   

    increment(){
       //this.counter.set(this.counter() + 1);
       //this.counter.update(counter => counter + 1);

        //this.counter.update(counter=>({
        //  ...counter, //<= copy of the obj
        //  value: counter.value + 1
        //}))
    }
    append(){

        // this.values.update(values=>([
        //     ...values,
        //     values[values.length -1] + 1
        // ]))
    }

      onToSignalExample() {
        try {
            const courses$ = from(this.courseService.loadAllCourses())
                .pipe(
                    catchError(err => {
                        console.log(`Error caught in catchError`, err)
                        throw err;
                    })
            );
            
            const courses = toSignal(courses$, {
                injector: this.injector,
                rejectErrors: true
            })
            
            effect(() => {
                console.log(`Courses: `, courses())
            }, {
                injector: this.injector
            })

            setInterval(() => {
                console.log(`Reading courses signal: `, courses())
            }, 1000)

        }
        catch (err) {
            console.log(`Error in catch block: `, err)
        }

    }
}
