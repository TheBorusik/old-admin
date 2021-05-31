import {Component, OnInit, ViewChild} from '@angular/core';
import {CoursesModel, CoursesService} from '../../../../_services/courses/courses.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {ReferencesService} from '../../../../_services/references/references.service';

@Component({
  selector: 'app-courses',
  templateUrl: './courses.component.html',
  styleUrls: ['./courses.component.scss']
})
export class CoursesComponent implements OnInit {
  displayedColumns: string[] = ['Id', 'StrongCurrencyISO', 'WeakCurrencyISO', 'Multiplier', 'CourseOwner', 'Action'];
  // StrongCurrencyISO: string;
  //   StrongCurrencyCode: string;
  //   WeakCurrencyISO: string;
  //   WeakCurrencyCode: string;
  //   Multiplier: number;
  //   CourseOwner: string;
  //   StartTime: string;
  //   Initiator: string;
  //   AddingTime: string;
  dataSource = new MatTableDataSource<CoursesModel>(this.courses.AllCourses);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, private courses: CoursesService, private references: ReferencesService) {
    this.app.MenuActive = 'references';
    this.app.MenuActiveItem = 'courses';
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.app.navigate('home/references/courses');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getCourses();
        this.dataSource.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  getCourses() {
    this.message = 'Getting Courses...';
    this.courses.GetAllCourses().then(result => {
      this.courses.AllCourses = result;
      this.dataSource = new MatTableDataSource<CoursesModel>(this.courses.AllCourses);
      this.dataSource.sort = this.sort;
      this.message = null;
    });
  }

  addOrUpdateCourse(Course?: CoursesModel, Update?: boolean) {
    this.references.getCurrencies().then(result => {
      const dialog = this.app.dialogue('Course', 'add_circle',
        'Create ' + ' Course', null, null, {
          edit: false,
          width: '40%',
          Submit: 'Create'
        });
      dialog.afterOpened().subscribe(() => {
        dialog.componentInstance.Currencies = result;
        if (Course) {
          result.forEach(item => {
            if (item.Number === Course.StrongCurrencyCode) {
              dialog.componentInstance.Course.get('StrongCurrency').setValue(item);
            }
            if (item.Number === Course.WeakCurrencyCode) {
              dialog.componentInstance.Course.get('WeakCurrency').setValue(item);
            }
          });
          dialog.componentInstance.Course.get('Multiplier').setValue(Course.Multiplier);
          dialog.componentInstance.Course.get('CourseType').setValue(Course.CourseType);
          dialog.componentInstance.Course.get('CourseOwner').setValue(Course.CourseOwner);
        }
      });
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const NewCourse = {
            StrongCurrencyISO: dialog.componentInstance.Course.get('StrongCurrency').value['Code'],
            StrongCurrencyCode: dialog.componentInstance.Course.get('StrongCurrency').value['Number'],
            WeakCurrencyISO: dialog.componentInstance.Course.get('WeakCurrency').value['Code'],
            WeakCurrencyCode: dialog.componentInstance.Course.get('WeakCurrency').value['Number'],
            Multiplier: dialog.componentInstance.Course.get('Multiplier').value,
            CourseType: dialog.componentInstance.Course.get('CourseType').value,
            CourseOwner: dialog.componentInstance.Course.get('CourseOwner').value,
            StartTime: new Date().toJSON(),
            Initiator: this.app.Login,
            Enabled: true
          } as CoursesModel;
          if (!Update) {
            this.courses.AddCourses(NewCourse).then(result => {
              this.courses.AllCourses.push(result);
              this.dataSource = new MatTableDataSource<CoursesModel>(this.courses.AllCourses);
              this.dataSource.sort = this.sort;
            }).catch(() => {
              this.addOrUpdateCourse(NewCourse);
            });
          } else {
            NewCourse.Id = Course.Id;
            NewCourse.Name = Course.Name;
            NewCourse.Enabled = Course.Enabled;
            this.courses.UpdateCourses(NewCourse).then(result => {
              Object.assign(Course, result);
              this.dataSource = new MatTableDataSource<CoursesModel>(this.courses.AllCourses);
              this.dataSource.sort = this.sort;
            }).catch(() => {
              this.addOrUpdateCourse(NewCourse);
            });
          }
        }
      });
    });
  }

  changeActivity(Course: CoursesModel) {
    const enabled = Course.Enabled;
    Course.Enabled = !Course.Enabled;
    console.log(Course.Enabled);
    this.courses.UpdateCourses(Course).then(result => {
      Object.assign(Course, result);
      this.dataSource = new MatTableDataSource<CoursesModel>(this.courses.AllCourses);
      this.dataSource.sort = this.sort;
    }).catch(() => {
      Course.Enabled = enabled;
    });
  }

  deleteCourse(Id: number) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Course Id ' + Id + ' ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.courses.DeleteCourses(Id).then(() => {
          this.courses.AllCourses.forEach((item, i) => {
            if (item.Id === Id) {
              this.courses.AllCourses.splice(i, 1);
              this.dataSource = new MatTableDataSource<CoursesModel>(this.courses.AllCourses);
              this.dataSource.sort = this.sort;
            }
          });
        });
      }
    });

  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }
}
