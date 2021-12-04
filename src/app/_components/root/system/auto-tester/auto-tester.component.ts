import {AfterViewInit, Component, ViewChild} from '@angular/core';
import {AdminAreaService, Test} from '../../../../_services/admin-area/admin-area.service';
import {AppService} from '../../../../_services/app/app.service';
import {MatTableDataSource} from '@angular/material/table';
import {animate, state, style, transition, trigger} from '@angular/animations';
import {MatSort} from '@angular/material/sort';
import {MatPaginator} from '@angular/material/paginator';

// import jsf from 'json-schema-faker';
import {ObserverService} from '../../../../_services/observer/observer.service';

@Component({
  selector: 'app-auto-tester',
  templateUrl: './auto-tester.component.html',
  styleUrls: ['./auto-tester.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ]
})
export class AutoTesterComponent implements AfterViewInit {
  IncludeDisabledTest: boolean = true;

  Tests: Test[] = [];

  displayedColumns: string[] = ['Id', 'Name', 'Description', 'Action'];

  dataSource = new MatTableDataSource<Test>(this.Tests);

  expandedTest: Test | null;

  paginator: MatPaginator;
  paginatorPageIndex: number = 0;
  pageSize: number;
  @ViewChild(MatSort, {static: false}) sort: MatSort;

  message: string;

  constructor(public app: AppService, private admin: AdminAreaService, private observer: ObserverService) {
    this.app.MenuActive = 'system';
    this.app.MenuActiveItem = 'tester';
    this.app.getStorage('TesterPageSize').then(result => {
      this.pageSize = result ? Number(result) : 5;
    });
    this.app.getStorage('IncludeDisabledTest').then(result => {
      console.log(result);
      this.IncludeDisabledTest = result === 'true';
    });
  }

  @ViewChild('paginator', {static: false}) set Paginator(paginator: MatPaginator) {
    this.paginator = paginator;
    if (this.paginator) {
      this.pageSize = this.paginator.pageSize;
      this.app.setStorage('TesterPageSize', this.paginator.pageSize);
      if (this.paginator.pageIndex > 0) {
        this.paginatorPageIndex = this.paginator.pageIndex;
      }
      this.dataSource.paginator = this.paginator;
    }
  }

  ngAfterViewInit() {
    this.app.navigate('home/system/tester');
    const interval = setInterval(() => {
      if (this.app.Authorized) {
        this.getCommands();
        this.getTests();

        clearInterval(interval);
      }
    }, 100);
  }

  getCommands() {
    this.observer.getCommands(true).then(result => {
      // result.forEach(item => {
      //   console.group(item.Name);
      //   console.log('CommandSchema', item.CommandSchema);
      //   try {
      //     const sample = jsf.generate(item.CommandSchema);
      //     if (sample) {
      //       console.log('Command', sample);
      //     } else {
      //       console.warn('Command', 'Empty');
      //     }
      //   } catch (error) {
      //     console.error('Command', error);
      //   }
      //   console.log('ResultSchema', item.ResultSchema);
      //   try {
      //     const sample = jsf.generate(item.ResultSchema);
      //     if (sample) {
      //       console.log('Result', sample);
      //     } else {
      //       console.warn('Result', 'Empty');
      //     }
      //   } catch (error) {
      //     console.error('Result', error);
      //   }
      //   console.groupEnd();
      // });
      console.log(result);
    });
  }

  getTests() {
    this.message = 'Getting Test Configuration...';
    this.admin.getTests(this.IncludeDisabledTest)
      .then(result => {
        this.Tests = result;
        this.dataSource = new MatTableDataSource<Test>(this.Tests);
        this.message = null;
      })
      .catch(error => {
        this.message = error;
      });
  }

  addTest() {

  }

  expandTest(test: Test | null) {
    if (test && test.Id) {
      this.admin.getTestCases(test.Id, this.IncludeDisabledTest)
        .then(result => {
          result.forEach(item => {

          });
          test.Cases = result;
          this.expandedTest = test;
        })
        .catch(() => {
          this.expandedTest = null;
        });
    } else {
      this.expandedTest = null;
    }
  }

  upsertTest(test: Test) {
    const UpsertSection = {...test};
    this.admin.upsertTest(UpsertSection)
      .then(result => {
        Object.assign(test, result);
      })
      .catch(() => {
      });
  }

  changeActivityTest(test: Test) {
    const enabled = !test.Enabled;
    const UpsertSection = {...test, Enabled: enabled};
    this.admin.upsertTest(UpsertSection)
      .then(result => {
        Object.assign(test, result);
      })
      .catch(() => {
        test.Enabled = !enabled;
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
