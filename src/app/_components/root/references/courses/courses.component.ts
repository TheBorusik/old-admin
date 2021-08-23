import {Component, OnInit, ViewChild} from '@angular/core';
import {CoursesModel, CoursesService, ReferenceModel} from '../../../../_services/courses/courses.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {ReferencesService} from '../../../../_services/references/references.service';
import {MatTabGroup} from '@angular/material/tabs';

@Component({
  selector: 'app-courses',
  templateUrl: './courses.component.html',
  styleUrls: ['./courses.component.scss']
})
export class CoursesComponent implements OnInit {
  displayedCourseColumns: string[] = ['Id', 'StrongCurrencyISO', 'WeakCurrencyISO', 'CourseType', 'Multiplier', 'CourseOwner', 'Action'];
  displayedReferenceColumns: string[] = ['Id', 'CourseType', 'Action'];

  dataCourse = new MatTableDataSource<CoursesModel>(this.courses.AllCourses);
  dataReference = new MatTableDataSource<ReferenceModel>(this.courses.AllReferences);
  @ViewChild(MatSort, {static: true}) sort: MatSort;
  @ViewChild('TabGroup', {static: true}) TabGroup: MatTabGroup;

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
        this.dataCourse.sort = this.sort;
        clearInterval(interval);
      }
    }, 100);
  }

  selectTab(Type: string) {
    console.log(Type);
    switch (Type) {
      case 'courses': {
        this.getCourses();
        break;
      }
      case 'sources': {
        this.getReferences();
        break;
      }
      default : {
        break;
      }
    }
  }

  getCourses() {
    this.message = 'Getting Courses...';
    this.courses.GetAllCourses().then(result => {
      this.courses.AllCourses = result;
      this.dataCourse = new MatTableDataSource<CoursesModel>(this.courses.AllCourses);
      this.dataCourse.sort = this.sort;
      this.message = null;
    });
  }

  addOrUpdateCourse(Course?: CoursesModel, Update?: boolean) {
    this.references.getCurrencies().then(currencies => {
      this.courses.GetReferencesCourses().then(references => {
        // const dialog = this.app.dialogue('Templates', Update ? 'border_color' : 'add_circle',
        //   (Update ? 'Edit ' : 'Create ') + ' Course', Update ? Course.Id : null, null, {
        //     edit: Update,
        //     width: '40%',
        //     Submit: Update ? 'Save' : 'Create'
        //   });
        // dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        //   StrongCurrency: ['', Validators.required],
        //   WeakCurrency: ['', Validators.required],
        //   Multiplier: ['', Validators.required],
        //   CourseOwner: ['Manual', Validators.required],
        //   CourseType: ['IN', Validators.required],
        //   StrongCurrencyAccuracy: [1, Validators.required],
        // });
        // dialog.componentInstance.FormFields = [
        //   [
        //     {
        //       type: 'select',
        //       label: 'Group',
        //       control: 'Group',
        //       options: ['Processes', 'Commands']
        //     },
        //   ],
        //   [
        //     {
        //       type: 'input',
        //       label: 'Day of week',
        //       control: 'CronDayOfWeek',
        //       pattern: '[[1-7],\\-,\\*,\\?,\\/,L,\\#]'
        //     }
        //   ],
        //   [
        //     {
        //       type: 'date',
        //       label: 'Start Date',
        //       control: 'StartDate'
        //     }
        //   ]
        // ];
        // dialog.afterClosed().subscribe(() => {
        //   if (dialog.componentInstance.Submit) {
        //
        //   }
        // });

        const dialog = this.app.dialogue('Course', Update ? 'border_color' : 'add_circle',
          (Update ? 'Edit ' : 'Create ') + ' Course', Update ? Course.Id : null, null, {
            edit: Update,
            width: '40%',
            Submit: Update ? 'Save' : 'Create'
          });
        dialog.afterOpened().subscribe(() => {
          dialog.componentInstance.Currencies = currencies;
          dialog.componentInstance.References = references;
          if (Course) {
            currencies.forEach(item => {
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
            dialog.componentInstance.Course.get('StrongCurrencyAccuracy').setValue(Course.StrongCurrencyAccuracy);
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
              StrongCurrencyAccuracy: dialog.componentInstance.Course.get('StrongCurrencyAccuracy').value,
              StartTime: new Date().toJSON(),
              Initiator: this.app.Login,
              Enabled: true
            } as CoursesModel;
            if (!Update) {
              this.courses.AddCourses(NewCourse).then(result => {
                this.courses.AllCourses.push(result);
                this.dataCourse = new MatTableDataSource<CoursesModel>(this.courses.AllCourses);
                this.dataCourse.sort = this.sort;
              }).catch(() => {
                this.addOrUpdateCourse(NewCourse);
              });
            } else {
              NewCourse.Id = Course.Id;
              NewCourse.Name = Course.Name;
              NewCourse.Enabled = Course.Enabled;
              this.courses.UpdateCourses(NewCourse).then(result => {
                Object.assign(Course, result);
                this.dataCourse = new MatTableDataSource<CoursesModel>(this.courses.AllCourses);
                this.dataCourse.sort = this.sort;
              }).catch(() => {
                this.addOrUpdateCourse(NewCourse);
              });
            }
          }
        });
      });
    });
  }

  changeActivity(Course: CoursesModel) {
    const enabled = Course.Enabled;
    this.courses.ChangeActivity(Course.Id).then(resolve => {
      Course.Enabled = resolve.Enabled;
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
              this.dataCourse = new MatTableDataSource<CoursesModel>(this.courses.AllCourses);
              this.dataCourse.sort = this.sort;
            }
          });
        });
      }
    });

  }

  getReferences() {
    this.message = 'Getting Source...';
    this.courses.GetReferencesCourses().then(result => {
      result.forEach(item => {
        item.Settings = JSON.stringify(item.Settings, null, 2);
      });
      this.courses.AllReferences = result;
      this.dataReference = new MatTableDataSource<ReferenceModel>(this.courses.AllReferences);
      this.dataReference.sort = this.sort;
      this.message = null;
    });
  }

  addReference(Reference?: ReferenceModel) {
    const dialog = this.app.dialogue('CourseReference', 'add_circle',
      'Create ' + ' Source', null, null, {
        edit: false,
        width: '40%',
        Submit: 'Create'
      });
    dialog.afterOpened().subscribe(() => {
      if (Reference) {
        dialog.componentInstance.CourseReference.get('CourseType').setValue(Reference.CourseType);
        dialog.componentInstance.Setting = Reference.Settings;
      }
    });
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewReference = {
          CourseType: dialog.componentInstance.CourseReference.get('CourseType').value,
          Settings: JSON.parse(dialog.componentInstance.Setting ? dialog.componentInstance.Setting : '{}')
        } as ReferenceModel;
        this.courses.AddReferenceCourses(NewReference).then(result => {
          result.Settings = JSON.stringify(result.Settings, null, 2);
          this.courses.AllReferences.push(result);
          this.dataReference = new MatTableDataSource<ReferenceModel>(this.courses.AllReferences);
          this.dataReference.sort = this.sort;
        }).catch(() => {
          this.addReference(NewReference);
        });
      }
    });
  }

  changeRefActivity(Reference: ReferenceModel) {
    const enabled = Reference.Enabled;
    this.courses.ChangeRefActivity(Reference.Id).then(resolve => {
      Reference.Enabled = resolve.Enabled;
    }).catch(() => {
      Reference.Enabled = enabled;
    });
  }

  deleteReference(Id: number) {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Source Id ' + Id + ' ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.courses.DeleteReferenceCourses(Id).then(() => {
          this.courses.AllReferences.forEach((item, i) => {
            if (item.Id === Id) {
              this.courses.AllReferences.splice(i, 1);
              this.dataReference = new MatTableDataSource<ReferenceModel>(this.courses.AllReferences);
              this.dataReference.sort = this.sort;
            }
          });
        });
      }
    });

  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataCourse.filter = filterValue.trim().toLowerCase();
    this.dataReference.filter = filterValue.trim().toLowerCase();
    if (this.dataCourse.paginator) {
      this.dataCourse.paginator.firstPage();
    }
    if (this.dataReference.paginator) {
      this.dataReference.paginator.firstPage();
    }
  }
}
