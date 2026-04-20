import {Component, OnInit, ViewChild} from '@angular/core';
import {CoursesModel, CoursesService, ReferenceModel} from '../../../../_services/courses/courses.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';
import {ReferencesService} from '../../../../_services/references/references.service';
import {MatTabGroup} from '@angular/material/tabs';
import {Validators} from '@angular/forms';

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
    this.courses.GetActualCourses().then(result => {
      result.forEach(item => {
        item.Created = new Date(item.Created).toLocaleString('RU');
        item.Updated = item.Updated ? new Date(item.Updated).toLocaleString('RU') : null;
        item.StartTime = item.StartTime ? new Date(item.StartTime).toLocaleString('RU') : null;
        item.NextTime = item.NextTime ? new Date(item.NextTime).toLocaleString('RU') : null;
        item.AddingTime = item.AddingTime ? new Date(item.AddingTime).toLocaleString('RU') : null;
      });
      this.courses.AllCourses = result;
      this.dataCourse = new MatTableDataSource<CoursesModel>(this.courses.AllCourses);
      this.dataCourse.sort = this.sort;
      this.message = null;
    });
  }

  addOrUpdateCourse(Course?: CoursesModel, Update?: boolean) {
    this.references.getCurrencies().then(currencies => {
      // this.courses.GetReferencesCourses().then(references => {
      const dialog = this.app.dialogue('Templates', Update ? 'edit_note' : 'add_circle',
        (Update ? 'Edit ' : 'Create ') + ' Course', Update ? Course.Id : null, null, {
          edit: Update,
          width: '40%',
          Submit: Update ? 'Save' : 'Create'
        });
      dialog.componentInstance.FormGroup = this.app.formBuilder.group({
        StrongCurrency: ['', Validators.required],
        WeakCurrency: ['', Validators.required],
        Multiplier: ['', Validators.required],
        CourseOwner: ['Manual', Validators.required],
        CourseType: ['IN', Validators.required],
        StrongCurrencyAccuracy: [1, Validators.required],
      });
      if (Course) {
        currencies.forEach(item => {
          if (item.Number === Course.StrongCurrencyCode) {
            dialog.componentInstance.FormGroup.get('StrongCurrency').setValue(item);
          }
          if (item.Number === Course.WeakCurrencyCode) {
            dialog.componentInstance.FormGroup.get('WeakCurrency').setValue(item);
          }
        });
        dialog.componentInstance.FormGroup.get('Multiplier').setValue(Course.Multiplier);
        dialog.componentInstance.FormGroup.get('CourseType').setValue(Course.CourseType);
        dialog.componentInstance.FormGroup.get('CourseOwner').setValue(Course.CourseOwner);
        dialog.componentInstance.FormGroup.get('StrongCurrencyAccuracy').setValue(Course.StrongCurrencyAccuracy);
      }
      dialog.componentInstance.FormFields = [
        [
          {
            type: 'select',
            label: 'Strong Currency',
            control: 'StrongCurrency',
            options: currencies,
            fullValue: true,
            prop: 'Code'
          },
          {
            type: 'select',
            label: 'Strong Currency Accuracy',
            control: 'StrongCurrencyAccuracy',
            options: [1, 10, 100, 1000]
          }
        ],
        [
          {
            type: 'select',
            label: 'Weak Currency',
            control: 'WeakCurrency',
            options: currencies,
            fullValue: true,
            prop: 'Code'
          },
          {
            type: 'select',
            label: 'Type',
            control: 'CourseType',
            options: ['IN', 'OUT']
          }
        ],
        [
          {
            type: 'number',
            label: 'Multiplier',
            control: 'Multiplier'
          }
        ]
      ];
      dialog.afterClosed().subscribe(() => {
        if (dialog.componentInstance.Submit) {
          const NewCourse = {
            StrongCurrencyISO: dialog.componentInstance.FormGroup.get('StrongCurrency').value.Code,
            StrongCurrencyCode: dialog.componentInstance.FormGroup.get('StrongCurrency').value.Number,
            WeakCurrencyISO: dialog.componentInstance.FormGroup.get('WeakCurrency').value.Code,
            WeakCurrencyCode: dialog.componentInstance.FormGroup.get('WeakCurrency').value.Number,
            Multiplier: Number(dialog.componentInstance.FormGroup.get('Multiplier').value),
            CourseType: dialog.componentInstance.FormGroup.get('CourseType').value,
            CourseOwner: dialog.componentInstance.FormGroup.get('CourseOwner').value,
            StrongCurrencyAccuracy: dialog.componentInstance.FormGroup.get('StrongCurrencyAccuracy').value,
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
    // });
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

  addReference(reference?: ReferenceModel) {
    const dialog = this.app.dialogue('Templates', reference ? 'edit_note' : 'add_circle',
      reference ? `Edit Source` : 'Create Source', null, null, {
        width: '40%',
        Theme: 'accent',
        Submit: reference ? 'Save' : 'Create'
      });
    dialog.componentInstance.FormGroup = this.app.formBuilder.group({
      CourseType: [reference?.CourseType ? reference.CourseType : '', Validators.required],
      Name: [reference?.Name ? reference.Name : '', Validators.required],
      Settings: [reference?.Settings ? reference.Settings : '{}', Validators.required]
    });
    dialog.componentInstance.FormFields = [
      [
        {
          type: 'input',
          label: 'Name',
          control: 'Name'
        },
        {
          type: 'input',
          label: 'CourseType',
          control: 'CourseType'
        }
      ],
      [
        {
          type: 'monaco',
          label: 'Settings:',
          control: 'Settings'
        }
      ],
    ];
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        const NewReference = {
          Name: dialog.componentInstance.FormGroup.get('Name').value,
          CourseType: dialog.componentInstance.FormGroup.get('CourseType').value,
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
