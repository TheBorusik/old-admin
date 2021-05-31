import {Component, OnInit, ViewChild} from '@angular/core';
import {CoursesModel, CoursesService} from '../../../../_services/courses/courses.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';
import {AppService} from '../../../../_services/app/app.service';

@Component({
  selector: 'app-courses',
  templateUrl: './courses.component.html',
  styleUrls: ['./courses.component.scss']
})
export class CoursesComponent implements OnInit {
  displayedColumns: string[] = ['Module', 'Name', 'Scheme', 'Action'];
  dataSource = new MatTableDataSource<CoursesModel>(this.courses.AllCourses);
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  message: string;

  constructor(public app: AppService, private courses: CoursesService ) {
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
    this.courses.GetAllCourses().then(() => {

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
